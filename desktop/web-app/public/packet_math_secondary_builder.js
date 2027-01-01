// Grades 6-12 Interactive 3-Strand Secondary Math Builder for AlloFlow Packets.
// Plain UMD script for browser pages (window.AlloPacketMathSecondary) and Node (module.exports).
// 24 developmental units (8 per strand across Rational Numbers & Integers, Proportions & Algebra,
// and Linear Relationships, Geometry & Data), interactive step-by-step equation & order-of-operations
// solvers, ratio tables, area-model distributive boxes, inequality ray plotters, slope triangles,
// dot/box-plot visualizers, 3-stage in-packet adaptive rescue + fresh isomorphic transfer reset,
// custom Tier 1 problem-set auto-solver, and 1-click 3-Strand Tier 1 Bundle (.zip).
// Zero AI, zero accounts, zero network (connect-src 'none'), pure DOM creation only.
(function (root) {
  'use strict';

  var VERSION = 1;
  var ACTIVITY_IDS = ['math_sec_rational', 'math_sec_algebra', 'math_sec_geometry'];
  var MEASURE = 'math_secondary_items';
  var RESCUE_TOKENS = ['step_down_rescue', 'guided_rescue_pass', 'rescue_transfer_pass'];

  var STRANDS = {
    rational: {
      id: 'rational',
      activity: 'math_sec_rational',
      label: 'Rational Numbers & Integer Operations',
      shortLabel: 'Rational & Integers',
      unitPrefix: 'ms_rat_u',
      teachHref: 'packets-number-line-teach.html',
      teachLabel: 'Teach Open Number Lines & Integers',
    },
    algebra: {
      id: 'algebra',
      activity: 'math_sec_algebra',
      label: 'Proportional Reasoning, Expressions & Equations',
      shortLabel: 'Proportions & Algebra',
      unitPrefix: 'ms_alg_u',
      teachHref: 'packets-balance-teach.html',
      teachLabel: 'Teach Balance-Scale Equations',
    },
    geometry: {
      id: 'geometry',
      activity: 'math_sec_geometry',
      label: 'Linear Relationships, Geometry & Data Reasoning',
      shortLabel: 'Linear, Geometry & Data',
      unitPrefix: 'ms_geo_u',
      teachHref: 'packets-stem-lab.html',
      teachLabel: 'Open STEM Geometry & Data Labs',
    },
  };

  var DIAG_CODES = {
    diag_order_ops_ltr: 'Evaluated left-to-right instead of following grouping, exponents, multiplication/division, then addition/subtraction.',
    diag_one_side_only: 'Applied an operation to only one side of the equation instead of keeping both sides balanced.',
    diag_wrong_inverse: 'Chose the same operation instead of its inverse when isolating the variable.',
    diag_distribute_second_term: 'Multiplied the first term inside parentheses but forgot to distribute to the second term.',
    diag_inequality_flip_sign: 'Forgot to reverse the inequality direction after multiplying or dividing both sides by a negative number.',
    diag_slope_inverted_run_rise: 'Computed horizontal run over vertical rise instead of rise over run (delta y / delta x).',
    diag_area_perimeter_swap: 'Computed perimeter instead of area (or area instead of perimeter).',
    diag_median_unsorted: 'Picked the middle value before sorting the data set from least to greatest.',
  };

  function str(v, max) {
    var s = v == null ? '' : String(v);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 280);
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v), function (k, val) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : val;
    });
  }

  function fnv1a(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  function slug(text, max) {
    var s = str(text, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return (s || 'secondary-math').slice(0, max || 44).replace(/-+$/, '') || 'secondary-math';
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function gcd(a, b) {
    var x = Math.abs(Math.round(a));
    var y = Math.abs(Math.round(b));
    while (y) { var t = x % y; x = y; y = t; }
    return x || 1;
  }

  function formatFraction(num, den) {
    if (!den) return '0';
    var sign = (num < 0) !== (den < 0) ? -1 : 1;
    var n = Math.abs(num);
    var d = Math.abs(den);
    var g = gcd(n, d);
    n = Math.round(n / g);
    d = Math.round(d / g);
    if (n === 0) return '0';
    if (d === 1) return (sign < 0 ? '-' : '') + String(n);
    return (sign < 0 ? '-' : '') + n + '/' + d;
  }

  function parseNumericValue(raw) {
    var s = String(raw == null ? '' : raw).trim()
      .replace(/\u2212|\u2013|\u2014/g, '-')
      .replace(/^\$\s*/, '')
      .replace(/\s*%$/, '')
      .replace(/\s*\u00b0$/, '')
      .replace(/,/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) return null;
    // Mixed number: -2 1/4 or 1 3/4
    var mix = /^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (mix) {
      var whole = Number(mix[1]);
      var mn = Number(mix[2]);
      var md = Number(mix[3]);
      if (!md) return null;
      var sign = s.charAt(0) === '-' ? -1 : 1;
      return sign * (Math.abs(whole) + mn / md);
    }
    var frac = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(s);
    if (frac) {
      var fn = Number(frac[1]);
      var fd = Number(frac[2]);
      if (!fd) return null;
      return fn / fd;
    }
    if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(s)) {
      var v = Number(s);
      return isFinite(v) ? v : null;
    }
    return null;
  }

  function normalizeAlgebraStr(raw) {
    return String(raw == null ? '' : raw)
      .toLowerCase()
      .replace(/\u2212|\u2013|\u2014/g, '-')
      .replace(/\u2264/g, '<=')
      .replace(/\u2265/g, '>=')
      .replace(/\u2260/g, '!=')
      .replace(/\u00d7|\u00b7/g, '*')
      .replace(/\u00f7/g, '/')
      .replace(/\u00b2/g, '^2')
      .replace(/\u00b3/g, '^3')
      .replace(/\s+/g, '')
      .trim();
  }

  function areEquivalent(actual, expected, kind, acceptedList) {
    var renderer = root && root.AlloPacketMathRender;
    var candidates = [expected].concat(Array.isArray(acceptedList) ? acceptedList : []).filter(function (x) {
      return x != null && String(x).trim() !== '';
    });
    for (var i = 0; i < candidates.length; i++) {
      var exp = String(candidates[i]);
      if (renderer && typeof renderer.areEquivalent === 'function') {
        try {
          if (renderer.areEquivalent(actual, exp, kind || 'auto')) return true;
        } catch (_) {}
      }
      var aNorm = normalizeAlgebraStr(actual);
      var eNorm = normalizeAlgebraStr(exp);
      if (!aNorm) return false;
      if (aNorm === eNorm) return true;
      // Strip leading "x=" or "m=" when expected is numeric
      var strippedActual = aNorm.replace(/^[a-z]=/, '');
      if (strippedActual && strippedActual === eNorm) return true;
      var aNum = parseNumericValue(actual);
      var eNum = parseNumericValue(exp);
      var aPct = /%\s*$/.test(String(actual || ''));
      var ePct = /%\s*$/.test(exp);
      if (aNum !== null && eNum !== null) {
        if (aPct === ePct && Math.abs(aNum - eNum) < 1e-6) return true;
      }
      var aStripNum = parseNumericValue(strippedActual);
      if (aStripNum !== null && eNum !== null && aPct === ePct && Math.abs(aStripNum - eNum) < 1e-6) return true;
      // Simple commutative linear expression check: ax+b == b+ax
      if (kind === 'expression' || kind === 'equation') {
        var canonExpr = function (expr) {
          var clean = normalizeAlgebraStr(expr).replace(/\+-/g, '-');
          var parts = clean.split(/(?=[+-])/).filter(Boolean).map(function (t) {
            return t.charAt(0) === '+' ? t.slice(1) : t;
          });
          parts.sort();
          return parts.join('+');
        };
        if (aNorm.indexOf('=') >= 0 && eNorm.indexOf('=') >= 0) {
          var ap = aNorm.split('=');
          var ep = eNorm.split('=');
          if (ap.length === 2 && ep.length === 2) {
            if ((canonExpr(ap[0]) === canonExpr(ep[0]) && canonExpr(ap[1]) === canonExpr(ep[1]))
              || (canonExpr(ap[0]) === canonExpr(ep[1]) && canonExpr(ap[1]) === canonExpr(ep[0]))) {
              return true;
            }
          }
        } else if (canonExpr(aNorm) === canonExpr(eNorm)) {
          return true;
        }
      }
    }
    return false;
  }

  // Deterministic seeded PRNG for parametric isomorphic rescue transfer problems (guaranteed fresh numbers).
  function seededRng(seedText) {
    var s = parseInt(fnv1a(seedText), 16) >>> 0;
    return function () {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function generateTransferProblem(templateKey, originalItem, seedSalt) {
    var rng = seededRng(String(templateKey || 'gen') + ':' + String((originalItem && originalItem.id) || '1') + ':' + String(seedSalt || 'v1'));
    var pick = function (arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; };
    var avoid = String((originalItem && originalItem.target) || '');

    function mk(prompt, target, steps, answerKind) {
      return {
        prompt: prompt,
        target: String(target),
        answerKind: answerKind || 'number',
        steps: steps,
      };
    }

    var key = String(templateKey || '');
    if (key === 'signed_add_sub') {
      var pairs = [[-9, 14], [-6, -7], [5, -13], [-11, 8], [4, -11]];
      for (var i = 0; i < pairs.length; i++) {
        var p = pairs[(Math.floor(rng() * pairs.length) + i) % pairs.length];
        var ans = p[0] + p[1];
        if (String(ans) !== avoid) {
          return mk(
            'Transfer check: Evaluate ' + p[0] + (p[1] < 0 ? (' + (' + p[1] + ')') : (' + ' + p[1])) + '.',
            ans,
            ['Start at ' + p[0] + ' on the number line.', 'Move ' + Math.abs(p[1]) + (p[1] < 0 ? ' units left.' : ' units right.'), 'You land at ' + ans + '.']
          );
        }
      }
    }
    if (key === 'signed_mul_div') {
      var md = [[-5, 6, -30], [-4, -9, 36], [-48, 6, -8], [-63, -7, 9]];
      var m = pick(md);
      if (String(m[2]) === avoid) m = md[(md.indexOf(m) + 1) % md.length];
      var isDiv = Math.abs(m[0]) > 12;
      return mk(
        isDiv ? ('Transfer check: Evaluate ' + m[0] + ' \u00f7 (' + m[1] + ').') : ('Transfer check: Evaluate (' + m[0] + ') \u00d7 (' + m[1] + ').'),
        m[2],
        ['Compute the unsigned magnitude first.', 'Same signs give positive; different signs give negative.', 'Result: ' + m[2] + '.']
      );
    }
    if (key === 'fdp_equiv') {
      var fdp = [
        ['Transfer check: Write 3/5 as a percent (number only, e.g. 60).', '60', ['3/5 = 6/10 = 60/100', 'So 3/5 = 60%.']],
        ['Transfer check: Write 1/4 as a decimal.', '0.25', ['1 \u00f7 4 = 0.25.']],
        ['Transfer check: Write 7/20 as a percent (number only).', '35', ['7/20 \u00d7 5/5 = 35/100 = 35%.']],
      ];
      var f = pick(fdp);
      if (f[1] === avoid) f = fdp[(fdp.indexOf(f) + 1) % fdp.length];
      return mk(f[0], f[1], f[2], 'number');
    }
    if (key === 'unlike_fracs') {
      var uf = [
        ['Transfer check: Compute 1/3 + 1/6 (reduced fraction).', '1/2', ['Common denominator is 6: 2/6 + 1/6 = 3/6.', 'Simplify 3/6 = 1/2.']],
        ['Transfer check: Compute 3/4 - 1/8 (reduced fraction).', '5/8', ['Convert 3/4 = 6/8.', '6/8 - 1/8 = 5/8.']],
        ['Transfer check: Compute 2/5 + 3/10 (reduced fraction).', '7/10', ['Convert 2/5 = 4/10.', '4/10 + 3/10 = 7/10.']],
      ];
      var u = pick(uf);
      if (u[1] === avoid) u = uf[(uf.indexOf(u) + 1) % uf.length];
      return mk(u[0], u[1], u[2], 'fraction');
    }
    if (key === 'signed_frac_mul_div') {
      var sf = [
        ['Transfer check: Compute (-2/3) \u00d7 (3/5) (reduced fraction).', '-2/5', ['Multiply numerators and denominators: -6/15.', 'Reduce by 3: -2/5.']],
        ['Transfer check: Compute (3/4) \u00f7 (3/8).', '2', ['Multiply by reciprocal: (3/4) \u00d7 (8/3) = 24/12 = 2.']],
        ['Transfer check: Compute (-4/5) \u00d7 (-5/8) (reduced fraction).', '1/2', ['Negative times negative is positive: 20/40 = 1/2.']],
      ];
      var sItem = pick(sf);
      if (sItem[1] === avoid) sItem = sf[(sf.indexOf(sItem) + 1) % sf.length];
      return mk(sItem[0], sItem[1], sItem[2], 'fraction');
    }
    if (key === 'order_ops') {
      var oo = [
        ['Transfer check: Evaluate 22 - 4 \u00d7 3.', '10', ['Multiply first: 4 \u00d7 3 = 12.', 'Subtract: 22 - 12 = 10.']],
        ['Transfer check: Evaluate 5 + 18 \u00f7 3 \u00d7 2.', '17', ['Divide left to right: 18 \u00f7 3 = 6.', 'Multiply: 6 \u00d7 2 = 12.', 'Add: 5 + 12 = 17.']],
        ['Transfer check: Evaluate 3 \u00d7 (2 + 4)\u00b2 - 8.', '100', ['Parentheses first: 2 + 4 = 6.', 'Exponent: 6\u00b2 = 36.', 'Multiply: 3 \u00d7 36 = 108; subtract 8 = 100.']],
      ];
      var o = pick(oo);
      if (o[1] === avoid) o = oo[(oo.indexOf(o) + 1) % oo.length];
      return mk(o[0], o[1], o[2], 'number');
    }
    if (key === 'percent_basic' || key === 'percent_multistep') {
      var pc = [
        ['Transfer check: What is 25% of 160?', '40', ['25% = 1/4.', '160 \u00f7 4 = 40.']],
        ['Transfer check: A $50 backpack is 20% off. What is the sale price ($)?', '40', ['20% of $50 = $10 discount.', '$50 - $10 = $40.']],
        ['Transfer check: A $40 item increases by 15%. What is the new price ($)?', '46', ['10% is $4 and 5% is $2, so 15% is $6.', '$40 + $6 = $46.']],
      ];
      var pItem = pick(pc);
      if (pItem[1] === avoid) pItem = pc[(pc.indexOf(pItem) + 1) % pc.length];
      return mk(pItem[0], pItem[1], pItem[2], 'number');
    }
    if (key === 'ratio_table' || key === 'prop_const') {
      var rt = [
        ['Transfer check: 3 notebooks cost $12. How much do 7 notebooks cost ($)?', '28', ['Unit rate: $12 \u00f7 3 = $4 per notebook.', '7 \u00d7 $4 = $28.']],
        ['Transfer check: A car travels 180 miles in 3 hours. At the same rate, how many miles in 5 hours?', '300', ['Unit rate: 180 \u00f7 3 = 60 mph.', '60 \u00d7 5 = 300 miles.']],
        ['Transfer check: If y is proportional to x and y = 24 when x = 4, what is k = y/x?', '6', ['k = 24 / 4 = 6.']],
      ];
      var rItem = pick(rt);
      if (rItem[1] === avoid) rItem = rt[(rt.indexOf(rItem) + 1) % rt.length];
      return mk(rItem[0], rItem[1], rItem[2], 'number');
    }
    if (key === 'like_terms') {
      var lt = [
        ['Transfer check: Combine like terms: 5x + 3 + 2x + 4.', '7x + 7', ['Combine x-terms: 5x + 2x = 7x.', 'Combine constants: 3 + 4 = 7.']],
        ['Transfer check: Evaluate 3n - 5 when n = 7.', '16', ['Substitute n = 7: 3(7) - 5 = 21 - 5 = 16.']],
      ];
      var lItem = pick(lt);
      if (lItem[1] === avoid) lItem = lt[(lt.indexOf(lItem) + 1) % lt.length];
      return mk(lItem[0], lItem[1], lItem[2], lItem[1].indexOf('x') >= 0 ? 'expression' : 'number');
    }
    if (key === 'distribute_box') {
      var db = [
        ['Transfer check: Expand 4(2x + 3).', '8x + 12', ['Multiply 4 \u00d7 2x = 8x.', 'Multiply 4 \u00d7 3 = 12.', 'Combine: 8x + 12.']],
        ['Transfer check: Expand 5(x - 4).', '5x - 20', ['Multiply 5 \u00d7 x = 5x.', 'Multiply 5 \u00d7 (-4) = -20.', 'Combine: 5x - 20.']],
      ];
      var dItem = pick(db);
      if (dItem[1] === avoid) dItem = db[(db.indexOf(dItem) + 1) % db.length];
      return mk(dItem[0], dItem[1], dItem[2], 'expression');
    }
    if (key === 'eq_two_step' || key === 'eq_both_sides' || key === 'literal_eq') {
      var eqs = [
        ['Transfer check: Solve 3x + 4 = 19 for x.', '5', ['Subtract 4 from both sides: 3x = 15.', 'Divide both sides by 3: x = 5.']],
        ['Transfer check: Solve 4x - 5 = 2x + 9 for x.', '7', ['Subtract 2x from both sides: 2x - 5 = 9.', 'Add 5 to both sides: 2x = 14.', 'Divide by 2: x = 7.']],
        ['Transfer check: Solve 2(x + 5) = 24 for x.', '7', ['Divide both sides by 2: x + 5 = 12.', 'Subtract 5 from both sides: x = 7.']],
      ];
      var eItem = pick(eqs);
      if (eItem[1] === avoid) eItem = eqs[(eqs.indexOf(eItem) + 1) % eqs.length];
      return mk(eItem[0], eItem[1], eItem[2], 'number');
    }
    if (key === 'inequality_ray') {
      var ineq = [
        ['Transfer check: Solve -2x \u2264 10 for x (e.g. x >= -5).', 'x >= -5', ['Divide both sides by -2.', 'Flip the inequality sign because you divided by a negative: x \u2265 -5.']],
        ['Transfer check: Solve 3x - 4 > 11 for x (e.g. x > 5).', 'x > 5', ['Add 4 to both sides: 3x > 15.', 'Divide by 3 (positive, sign stays): x > 5.']],
      ];
      var qItem = pick(ineq);
      if (qItem[1] === avoid) qItem = ineq[(ineq.indexOf(qItem) + 1) % ineq.length];
      return mk(qItem[0], qItem[1], qItem[2], 'inequality');
    }
    if (key === 'coord_dist' || key === 'slope_tri' || key === 'slope_intercept') {
      var sl = [
        ['Transfer check: Find the slope between (1, 2) and (4, 11).', '3', ['Rise = 11 - 2 = 9.', 'Run = 4 - 1 = 3.', 'Slope m = 9 / 3 = 3.']],
        ['Transfer check: Find the slope between (0, 5) and (4, 3) (reduced fraction).', '-1/2', ['Rise = 3 - 5 = -2.', 'Run = 4 - 0 = 4.', 'Slope m = -2 / 4 = -1/2.']],
        ['Transfer check: A line has slope 3 and y-intercept 4. What is y when x = 5?', '19', ['Use y = 3x + 4.', 'y = 3(5) + 4 = 19.']],
      ];
      var slItem = pick(sl);
      if (slItem[1] === avoid) slItem = sl[(sl.indexOf(slItem) + 1) % sl.length];
      return mk(slItem[0], slItem[1], slItem[2], 'fraction');
    }
    if (key === 'angles_geo' || key === 'area_2d' || key === 'volume_3d' || key === 'pythagorean') {
      var ge = [
        ['Transfer check: Two supplementary angles sum to 180\u00b0. One angle is 65\u00b0. What is the other angle?', '115', ['180 - 65 = 115 degrees.']],
        ['Transfer check: A rectangle is 9 cm by 4 cm. What is its area (sq cm)?', '36', ['Area = length \u00d7 width = 9 \u00d7 4 = 36 sq cm.']],
        ['Transfer check: A right triangle has legs 6 and 8. What is the hypotenuse?', '10', ['6\u00b2 + 8\u00b2 = 36 + 64 = 100.', 'Square root of 100 = 10.']],
      ];
      var gItem = pick(ge);
      if (gItem[1] === avoid) gItem = ge[(ge.indexOf(gItem) + 1) % ge.length];
      return mk(gItem[0], gItem[1], gItem[2], 'number');
    }
    if (key === 'exp_sci') {
      var exs = [
        ['Transfer check: What exponent n makes 3^4 \u00d7 3^2 = 3^n true?', '6', ['When multiplying matching bases, add exponents: 4 + 2 = 6.']],
        ['Transfer check: Write 5.4 \u00d7 10^3 in standard form.', '5400', ['Move the decimal point 3 places right: 5400.']],
      ];
      var exIt = pick(exs);
      if (exIt[1] === avoid) exIt = exs[(exs.indexOf(exIt) + 1) % exs.length];
      return mk(exIt[0], exIt[1], exIt[2], 'number');
    }
    if (key === 'radicals_exp') {
      var rds = [
        ['Transfer check: Simplify \u221a(32) in simplest radical form.', '4\u221a2', ['Factor out largest perfect square: \u221a(16 \u00d7 2) = 4\u221a2.']],
        ['Transfer check: Evaluate 64^(1/3).', '4', ['Cube root of 64 is 4 because 4 \u00d7 4 \u00d7 4 = 64.']],
      ];
      var rdIt = pick(rds);
      if (rdIt[1] === avoid) rdIt = rds[(rds.indexOf(rdIt) + 1) % rds.length];
      return mk(rdIt[0], rdIt[1], rdIt[2], rdIt[1].indexOf('\u221a') >= 0 ? 'expression' : 'number');
    }
    if (key === 'systems_linear') {
      var sys = [
        ['Transfer check: Solve x + y = 16 and x - y = 2. Enter (x, y).', '(9, 7)', ['Add equations: 2x = 18 -> x = 9.', 'Substitute: 9 + y = 16 -> y = 7.']],
        ['Transfer check: Given y = 2x and 3x + y = 25, find x.', '5', ['Substitute 2x for y: 5x = 25 -> x = 5.']],
      ];
      var syIt = pick(sys);
      if (syIt[1] === avoid) syIt = sys[(sys.indexOf(syIt) + 1) % sys.length];
      return mk(syIt[0], syIt[1], syIt[2], syIt[1].indexOf(',') >= 0 ? 'ordered_pair' : 'number');
    }
    if (key === 'quadratics_fn') {
      var qds = [
        ['Transfer check: Given f(x) = x\u00b2 + 4x - 2, evaluate f(3).', '19', ['Substitute x = 3: 3\u00b2 + 4(3) - 2 = 9 + 12 - 2 = 19.']],
        ['Transfer check: Factor completely: x\u00b2 + 6x + 8.', '(x + 2)(x + 4)', ['Find two numbers multiplying to 8 and adding to 6: 2 and 4 -> (x + 2)(x + 4).']],
      ];
      var qdIt = pick(qds);
      if (qdIt[1] === avoid) qdIt = qds[(qds.indexOf(qdIt) + 1) % qds.length];
      return mk(qdIt[0], qdIt[1], qdIt[2], qdIt[1].indexOf('(') >= 0 ? 'binomial' : 'number');
    }
    if (key === 'similarity_trig') {
      var trg = [
        ['Transfer check: Two similar figures have scale factor 2:5. If the shorter side is 6 cm, find the matching side (cm).', '15', ['Multiply by 5/2: 6 \u00d7 5 / 2 = 15 cm.']],
        ['Transfer check: In a right triangle with opposite = 9, adjacent = 12, hypotenuse = 15, find sin(\u03b8) as a reduced fraction.', '3/5', ['sin(\u03b8) = opposite / hypotenuse = 9/15 = 3/5.']],
      ];
      var trIt = pick(trg);
      if (trIt[1] === avoid) trIt = trg[(trg.indexOf(trIt) + 1) % trg.length];
      return mk(trIt[0], trIt[1], trIt[2], trIt[1].indexOf('/') >= 0 ? 'fraction' : 'number');
    }
    if (key === 'circles_vol_twoway') {
      var cv = [
        ['Transfer check: A circle has radius r = 4 cm. Using \u03c0 \u2248 3.14, find its area (sq cm).', '50.24', ['Area = \u03c0r\u00b2 = 3.14 \u00d7 16 = 50.24 sq cm.']],
        ['Transfer check: In a survey, 15 of 50 students chose music. What percent chose music (%)?', '30', ['15 \u00f7 50 = 0.30 = 30%.']],
      ];
      var cvIt = pick(cv);
      if (cvIt[1] === avoid) cvIt = cv[(cv.indexOf(cvIt) + 1) % cv.length];
      return mk(cvIt[0], cvIt[1], cvIt[2], 'number');
    }
    if (key === 'exp_log_growth') {
      var elg = [
        ['Transfer check: Evaluate log\u2082(32).', '5', ['Ask: 2 to what power equals 32?', 'Since 2^5 = 32, log\u2082(32) = 5.']],
        ['Transfer check: A savings account of $200 doubles each year: f(t) = 200 \u00d7 2^t. Find f(3).', '1600', ['2^3 = 8.', '200 \u00d7 8 = 1600.']],
      ];
      var elgIt = pick(elg);
      if (elgIt[1] === avoid) elgIt = elg[(elg.indexOf(elgIt) + 1) % elg.length];
      return mk(elgIt[0], elgIt[1], elgIt[2], 'number');
    }
    if (key === 'poly_rational_domain') {
      var prd = [
        ['Transfer check: For f(x) = (x + 2) / (x \u2212 6), what value of x is excluded from the domain?', '6', ['Set denominator equal to 0: x \u2212 6 = 0.', 'x = 6 is excluded.']],
        ['Transfer check: Multiply (x + 2)(x \u2212 5) and enter the constant term.', '-10', ['Multiply the constants: 2 \u00d7 (-5) = -10.']],
      ];
      var prdIt = pick(prd);
      if (prdIt[1] === avoid) prdIt = prd[(prd.indexOf(prdIt) + 1) % prd.length];
      return mk(prdIt[0], prdIt[1], prdIt[2], 'number');
    }
    if (key === 'normal_zscore_prob') {
      var nzp = [
        ['Transfer check: A normal distribution has mean \u03bc = 50 and SD \u03c3 = 10. Find the z-score for x = 70.', '2', ['z = (x \u2212 \u03bc) / \u03c3 = (70 \u2212 50) / 10.', 'z = 20 / 10 = 2.']],
        ['Transfer check: By the 68\u201395\u201399.7% rule, about what percent of normal data lies within \u00b12 standard deviations of the mean (%)?', '95', ['Empirical Rule: \u00b11\u03c3 = 68%, \u00b12\u03c3 = 95%, \u00b13\u03c3 = 99.7%.']],
      ];
      var nzpIt = pick(nzp);
      if (nzpIt[1] === avoid) nzpIt = nzp[(nzp.indexOf(nzpIt) + 1) % nzp.length];
      return mk(nzpIt[0], nzpIt[1], nzpIt[2], 'number');
    }
    // data_plot fallback
    var dp = [
      ['Transfer check: Find the median of: 14, 6, 10, 8, 12.', '10', ['Sort least to greatest: 6, 8, 10, 12, 14.', 'Middle value is 10.']],
      ['Transfer check: Find the mean of: 6, 8, 10, 16.', '10', ['Sum = 40; count = 4.', 'Mean = 40 \u00f7 4 = 10.']],
    ];
    var dpItem = pick(dp);
    if (dpItem[1] === avoid) dpItem = dp[(dp.indexOf(dpItem) + 1) % dp.length];
    return mk(dpItem[0], dpItem[1], dpItem[2], 'number');
  }

  // 24 Developmental Units (8 per strand, Zones 1-3: Bridge, Builder, Stretch).
  var UNITS = [
    // =========================================================================
    // STRAND 1: RATIONAL NUMBERS & INTEGER OPERATIONS (ms_rat_u1..u8)
    // =========================================================================
    {
      id: 'ms_rat_u1', strand: 'rational', activity: 'math_sec_rational', zone: 1, zoneKey: 'bridge',
      title: 'Signed Integer Sums & Differences on an Open Number Line',
      standards: 'CCSS 6.NS.C.6 · 7.NS.A.1',
      focus: 'Add and subtract positive and negative integers using open number-line jumps and zero pairs.',
      workedModel: {
        heading: 'Worked Model: Subtracting a Negative & Combining Signs',
        problem: 'Evaluate -4 - (-9)',
        steps: [
          'Subtracting a negative moves in the positive direction: -4 - (-9) = -4 + 9.',
          'Start at -4 on the number line, jump +4 to reach 0, then jump +5 more.',
          'You land on 5.',
        ],
        tip: 'Adding a negative moves left; subtracting a negative moves right.',
      },
      microCheck: {
        prompt: 'Quick step check: Which direction do you move on a number line for -6 + 10?',
        choices: ['10 units right (toward positive)', '10 units left (more negative)', 'Stay at -6'],
        answer: '10 units right (toward positive)',
        feedback: 'Adding a positive number always moves right on the number line.',
      },
      transferTemplate: 'signed_add_sub',
      items: [
        {
          id: 'ms_rat_u1_1', kind: 'number_line_signed', word: 'ms_rat_u1_add',
          prompt: 'Evaluate -7 + 12 using the open number line.',
          target: '5', acceptedAnswers: ['+5'], answerKind: 'number',
          nl: { min: -10, max: 10, start: -7, jump: 12, label: 'Start at -7, jump +12' },
          hint: 'Jump +7 from -7 to reach 0, then jump the remaining +5.',
          solutionSteps: ['Start at -7.', 'Jump +7 to reach 0.', 'Jump +5 more to land on 5.'],
        },
        {
          id: 'ms_rat_u1_2', kind: 'number_line_signed', word: 'ms_rat_u1_subneg',
          prompt: 'Evaluate -3 - (-8).',
          target: '5', acceptedAnswers: ['+5'], answerKind: 'number',
          nl: { min: -10, max: 10, start: -3, jump: 8, label: '-3 - (-8) = -3 + 8' },
          hint: 'Rewrite subtracting a negative as adding the opposite: -3 + 8.',
          solutionSteps: ['Rewrite -3 - (-8) as -3 + 8.', 'Start at -3 and move 8 units right to land on 5.'],
        },
        {
          id: 'ms_rat_u1_3', kind: 'number_line_signed', word: 'ms_rat_u1_negsum',
          prompt: 'The temperature was -4\u00b0C at dusk and dropped 7\u00b0C overnight. What was the new temperature (\u00b0C)?',
          target: '-11', answerKind: 'number',
          nl: { min: -14, max: 4, start: -4, jump: -7, label: 'Start at -4, drop 7' },
          hint: 'Dropping 7 degrees means -4 - 7, moving 7 units left from -4.',
          solutionSteps: ['Start at -4.', 'Move 7 units left: -4 - 7 = -11\u00b0C.'],
        },
      ],
    },
    {
      id: 'ms_rat_u2', strand: 'rational', activity: 'math_sec_rational', zone: 1, zoneKey: 'bridge',
      title: 'Integer Multiplication & Division Sign Rules',
      standards: 'CCSS 7.NS.A.2',
      focus: 'Multiply and divide positive and negative integers with sign reasoning.',
      workedModel: {
        heading: 'Worked Model: Sign Rules for Products & Quotients',
        problem: 'Evaluate (-6) \u00d7 (-4) and (-36) \u00f7 9',
        steps: [
          'Multiply or divide the absolute values first: 6 \u00d7 4 = 24 and 36 \u00f7 9 = 4.',
          'Same signs (both positive or both negative) give a positive result: (-6) \u00d7 (-4) = 24.',
          'Opposite signs give a negative result: (-36) \u00f7 9 = -4.',
        ],
        tip: 'Two negatives cancel to a positive; one negative keeps the result negative.',
      },
      microCheck: {
        prompt: 'Quick step check: Is the product (-8) \u00d7 (-3) positive or negative?',
        choices: ['Positive', 'Negative', 'Zero'],
        answer: 'Positive',
        feedback: 'Same signs (negative times negative) always produce a positive product.',
      },
      transferTemplate: 'signed_mul_div',
      items: [
        {
          id: 'ms_rat_u2_1', kind: 'constructed', word: 'ms_rat_u2_mul1',
          prompt: 'Evaluate (-7) \u00d7 6.',
          target: '-42', answerKind: 'number',
          hint: '7 \u00d7 6 = 42, and different signs give a negative product.',
          solutionSteps: ['7 \u00d7 6 = 42.', 'Negative times positive is negative: -42.'],
        },
        {
          id: 'ms_rat_u2_2', kind: 'constructed', word: 'ms_rat_u2_mul2',
          prompt: 'Evaluate (-8) \u00d7 (-5).',
          target: '40', answerKind: 'number',
          hint: '8 \u00d7 5 = 40, and negative times negative is positive.',
          solutionSteps: ['8 \u00d7 5 = 40.', 'Same signs give positive: 40.'],
        },
        {
          id: 'ms_rat_u2_3', kind: 'constructed', word: 'ms_rat_u2_div1',
          prompt: 'Evaluate (-54) \u00f7 (-9).',
          target: '6', answerKind: 'number',
          hint: '54 \u00f7 9 = 6, and dividing two negative numbers gives a positive quotient.',
          solutionSteps: ['54 \u00f7 9 = 6.', 'Negative divided by negative is positive: 6.'],
        },
      ],
    },
    {
      id: 'ms_rat_u3', strand: 'rational', activity: 'math_sec_rational', zone: 1, zoneKey: 'bridge',
      title: 'Fraction, Decimal & Percent Equivalence Table',
      standards: 'CCSS 6.RP.A.3c · 7.NS.A.2d',
      focus: 'Convert fluidly among benchmark fractions, terminating decimals, and percents.',
      workedModel: {
        heading: 'Worked Model: Converting 3/8 and 3/4',
        problem: 'Write 3/4 as a decimal and as a percent.',
        steps: [
          'Scale to hundredths: (3 \u00d7 25) / (4 \u00d7 25) = 75/100.',
          'As a decimal: 0.75. As a percent: 75%.',
        ],
        tip: 'Percent literally means per 100. Divide numerator by denominator for decimals.',
      },
      microCheck: {
        prompt: 'Quick step check: Which fraction equals 0.4?',
        choices: ['2/5', '1/4', '4/100'],
        answer: '2/5',
        feedback: '0.4 = 4/10, which reduces to 2/5.',
      },
      transferTemplate: 'fdp_equiv',
      items: [
        {
          id: 'ms_rat_u3_1', kind: 'constructed', word: 'ms_rat_u3_pct',
          prompt: 'Write 3/8 as a decimal.',
          target: '0.375', acceptedAnswers: ['.375'], answerKind: 'decimal',
          hint: 'Since 1/8 = 0.125, multiply 0.125 \u00d7 3.',
          solutionSteps: ['1/8 = 0.125.', '3 \u00d7 0.125 = 0.375.'],
        },
        {
          id: 'ms_rat_u3_2', kind: 'constructed', word: 'ms_rat_u3_frac',
          prompt: 'Write 65% as a simplified fraction.',
          target: '13/20', answerKind: 'fraction',
          hint: 'Write 65/100 and divide numerator and denominator by 5.',
          solutionSteps: ['65% = 65/100.', 'Divide top and bottom by 5: 13/20.'],
        },
        {
          id: 'ms_rat_u3_3', kind: 'ratio_table', word: 'ms_rat_u3_tbl',
          prompt: 'Complete the missing percent in the Fraction-Percent table for 4/5.',
          target: '80', acceptedAnswers: ['80%'], answerKind: 'number',
          table: { headers: ['Fraction', 'Decimal', 'Percent (%)'], rows: [['1/5', '0.20', '20'], ['2/5', '0.40', '40'], ['4/5', '0.80', '?']] },
          hint: 'Each fifth is 20%, so four fifths is 4 \u00d7 20%.',
          solutionSteps: ['1/5 = 20%.', '4/5 = 4 \u00d7 20% = 80%.'],
        },
      ],
    },
    {
      id: 'ms_rat_u4', strand: 'rational', activity: 'math_sec_rational', zone: 2, zoneKey: 'builder',
      title: 'Adding & Subtracting Unlike & Mixed Rational Numbers',
      standards: 'CCSS 5.NF.A.1 · 7.NS.A.1',
      focus: 'Find common denominators and combine signed fractions and mixed numbers.',
      workedModel: {
        heading: 'Worked Model: Unlike Denominators with Signs',
        problem: 'Compute -2/3 + 1/4',
        steps: [
          'Find a common denominator (12): -2/3 = -8/12 and 1/4 = 3/12.',
          'Add numerators: (-8 + 3) / 12 = -5/12.',
        ],
        tip: 'Keep the sign attached to the numerator once denominators match.',
      },
      microCheck: {
        prompt: 'Quick step check: What is the least common denominator for 5/6 and 3/8?',
        choices: ['24', '14', '48'],
        answer: '24',
        feedback: 'Multiples of 8 are 8, 16, 24 — and 6 divides evenly into 24.',
      },
      transferTemplate: 'unlike_fracs',
      items: [
        {
          id: 'ms_rat_u4_1', kind: 'constructed', word: 'ms_rat_u4_add',
          prompt: 'Compute 5/6 - 1/4. Give your answer as a reduced fraction.',
          target: '7/12', answerKind: 'fraction',
          hint: 'Rewrite both fractions with denominator 12: 10/12 - 3/12.',
          solutionSteps: ['5/6 = 10/12 and 1/4 = 3/12.', '10/12 - 3/12 = 7/12.'],
        },
        {
          id: 'ms_rat_u4_2', kind: 'constructed', word: 'ms_rat_u4_signed',
          prompt: 'Compute -3/4 + 1/2. Give your answer as a reduced fraction or decimal.',
          target: '-1/4', acceptedAnswers: ['-0.25'], answerKind: 'fraction',
          hint: 'Rewrite 1/2 as 2/4, then add -3/4 + 2/4.',
          solutionSteps: ['1/2 = 2/4.', '-3/4 + 2/4 = -1/4 (or -0.25).'],
        },
        {
          id: 'ms_rat_u4_3', kind: 'constructed', word: 'ms_rat_u4_mixed',
          prompt: 'Compute 2 1/3 - 5/6. Give your answer as a mixed number or reduced fraction.',
          target: '3/2', acceptedAnswers: ['1 1/2', '1.5'], answerKind: 'fraction',
          hint: 'Convert 2 1/3 = 7/3 = 14/6, then subtract 5/6.',
          solutionSteps: ['2 1/3 = 14/6.', '14/6 - 5/6 = 9/6 = 3/2 (or 1 1/2).'],
        },
      ],
    },
    {
      id: 'ms_rat_u5', strand: 'rational', activity: 'math_sec_rational', zone: 2, zoneKey: 'builder',
      title: 'Multiplying & Dividing Signed Fractions & Decimals',
      standards: 'CCSS 7.NS.A.2a-c',
      focus: 'Multiply across, divide by multiplying by the reciprocal, and track decimal signs.',
      workedModel: {
        heading: 'Worked Model: Dividing Signed Fractions',
        problem: 'Compute (-3/5) \u00f7 (9/10)',
        steps: [
          'Keep the first fraction, change to multiply, flip the second: (-3/5) \u00d7 (10/9).',
          'Cross-simplify: 3/9 = 1/3 and 10/5 = 2/1 -> -2/3.',
        ],
        tip: 'Always check the sign first: different signs -> negative; same signs -> positive.',
      },
      microCheck: {
        prompt: 'Quick step check: To divide by 2/7, what should you multiply by?',
        choices: ['7/2', '2/7', '-2/7'],
        answer: '7/2',
        feedback: 'Dividing by a fraction is equivalent to multiplying by its reciprocal, 7/2.',
      },
      transferTemplate: 'signed_frac_mul_div',
      items: [
        {
          id: 'ms_rat_u5_1', kind: 'constructed', word: 'ms_rat_u5_mul',
          prompt: 'Compute (-3/4) \u00d7 (8/9). Give your answer as a reduced fraction.',
          target: '-2/3', answerKind: 'fraction',
          hint: 'Multiply numerators and denominators (-24/36), then divide both by 12.',
          solutionSteps: ['(-3 \u00d7 8) / (4 \u00d7 9) = -24/36.', 'Divide top and bottom by 12: -2/3.'],
        },
        {
          id: 'ms_rat_u5_2', kind: 'constructed', word: 'ms_rat_u5_div',
          prompt: 'Compute (-2/5) \u00f7 (-4/15). Give your answer as a reduced fraction or decimal.',
          target: '3/2', acceptedAnswers: ['1.5', '1 1/2'], answerKind: 'fraction',
          hint: 'Negative divided by negative is positive: (2/5) \u00d7 (15/4).',
          solutionSteps: ['(-2/5) \u00d7 (-15/4) = 30/20.', 'Reduce by 10: 3/2 (or 1.5).'],
        },
        {
          id: 'ms_rat_u5_3', kind: 'constructed', word: 'ms_rat_u5_dec',
          prompt: 'Compute (-1.5) \u00d7 0.4.',
          target: '-0.6', acceptedAnswers: ['-.6', '-3/5'], answerKind: 'decimal',
          hint: '15 \u00d7 4 = 60; place two decimal digits -> 0.60, with a negative sign.',
          solutionSteps: ['1.5 \u00d7 0.4 = 0.6.', 'Negative times positive gives -0.6.'],
        },
      ],
    },
    {
      id: 'ms_rat_u6', strand: 'rational', activity: 'math_sec_rational', zone: 2, zoneKey: 'builder',
      title: 'Step-by-Step Order of Operations Evaluator',
      standards: 'CCSS 6.EE.A.1 · 7.NS.A.3',
      focus: 'Pick the next valid sub-expression, verify the intermediate line, and avoid left-to-right traps.',
      workedModel: {
        heading: 'Worked Model: Grouping, Exponents, Multiply/Divide, Add/Subtract',
        problem: 'Evaluate 20 - 12 \u00f7 3 \u00d7 2',
        steps: [
          'Do NOT subtract 20 - 12 first. Multiply and divide go before subtract, working left to right.',
          'First divide: 12 \u00f7 3 = 4 -> expression becomes 20 - 4 \u00d7 2.',
          'Next multiply: 4 \u00d7 2 = 8 -> expression becomes 20 - 8 = 12.',
        ],
        tip: 'Multiplication and division tie from left to right; addition and subtraction tie from left to right.',
      },
      microCheck: {
        prompt: 'Quick step check: In 18 - 3 \u00d7 4, which operation happens FIRST?',
        choices: ['3 \u00d7 4', '18 - 3'],
        answer: '3 \u00d7 4',
        feedback: 'Multiplication happens before subtraction, so compute 3 \u00d7 4 = 12 first.',
      },
      transferTemplate: 'order_ops',
      items: [
        {
          id: 'ms_rat_u6_1', kind: 'order_ops', word: 'ms_rat_u6_mul_sub',
          prompt: 'Evaluate step by step: 24 - 6 \u00d7 3',
          target: '6', answerKind: 'number',
          orderOps: {
            expression: '24 - 6 \u00d7 3',
            firstChoices: [
              { label: '6 \u00d7 3', correct: true },
              { label: '24 - 6', correct: false, diag: 'diag_order_ops_ltr', why: 'Multiply before subtracting. Do not evaluate strictly left to right.' },
            ],
            midPrompt: 'Enter the value of 6 \u00d7 3:',
            midAnswer: '18',
            afterLine: '24 - 18',
          },
          diagChecks: [{ value: '54', code: 'diag_order_ops_ltr', feedback: '54 comes from doing 24 - 6 = 18 first. Multiply 6 \u00d7 3 = 18 before subtracting.' }],
          hint: 'Compute 6 \u00d7 3 = 18 first, then subtract 24 - 18.',
          solutionSteps: ['Multiply first: 6 \u00d7 3 = 18.', 'Subtract: 24 - 18 = 6.'],
        },
        {
          id: 'ms_rat_u6_2', kind: 'order_ops', word: 'ms_rat_u6_div_mul',
          prompt: 'Evaluate step by step: 30 - 16 \u00f7 4 \u00d7 2',
          target: '22', answerKind: 'number',
          orderOps: {
            expression: '30 - 16 \u00f7 4 \u00d7 2',
            firstChoices: [
              { label: '16 \u00f7 4', correct: true },
              { label: '30 - 16', correct: false, diag: 'diag_order_ops_ltr', why: 'Division and multiplication come before subtraction.' },
              { label: '4 \u00d7 2', correct: false, diag: 'diag_order_ops_ltr', why: 'Division and multiplication tie from left to right, so do 16 \u00f7 4 before \u00d7 2.' },
            ],
            midPrompt: 'Enter the value of 16 \u00f7 4:',
            midAnswer: '4',
            afterLine: '30 - 4 \u00d7 2',
          },
          diagChecks: [{ value: '28', code: 'diag_order_ops_ltr', feedback: 'Do 16 \u00f7 4 = 4 first, then 4 \u00d7 2 = 8, then 30 - 8 = 22.' }],
          hint: 'Divide left to right (16 \u00f7 4 = 4), multiply (4 \u00d7 2 = 8), then subtract from 30.',
          solutionSteps: ['16 \u00f7 4 = 4.', '4 \u00d7 2 = 8.', '30 - 8 = 22.'],
        },
        {
          id: 'ms_rat_u6_3', kind: 'order_ops', word: 'ms_rat_u6_paren_exp',
          prompt: 'Evaluate step by step: 2 \u00d7 (5 - 2)\u00b2 + 4',
          target: '22', answerKind: 'number',
          orderOps: {
            expression: '2 \u00d7 (5 - 2)\u00b2 + 4',
            firstChoices: [
              { label: '(5 - 2)', correct: true },
              { label: '2 \u00d7 5', correct: false, diag: 'diag_order_ops_ltr', why: 'Evaluate inside parentheses before multiplying.' },
              { label: '2 + 4', correct: false, diag: 'diag_order_ops_ltr', why: 'Addition is last after parentheses, exponents, and multiplication.' },
            ],
            midPrompt: 'Compute (5 - 2)\u00b2:',
            midAnswer: '9',
            afterLine: '2 \u00d7 9 + 4',
          },
          hint: 'Parentheses give 3, exponent gives 3\u00b2 = 9, then 2 \u00d7 9 + 4.',
          solutionSteps: ['Parentheses: 5 - 2 = 3.', 'Exponent: 3\u00b2 = 9.', 'Multiply & add: 2 \u00d7 9 + 4 = 22.'],
        },
      ],
    },
    {
      id: 'ms_rat_u7', strand: 'rational', activity: 'math_sec_rational', zone: 2, zoneKey: 'builder',
      title: 'Benchmark Percents & Percent of a Number',
      standards: 'CCSS 6.RP.A.3c · 7.RP.A.3',
      focus: 'Use 10%, 5%, 25%, and 1% anchors to find percents mentally and precisely.',
      workedModel: {
        heading: 'Worked Model: Building 35% from 10% and 5%',
        problem: 'Find 35% of 80.',
        steps: [
          'Find 10% of 80: 80 \u00f7 10 = 8.',
          '30% is 3 \u00d7 8 = 24; 5% is half of 8 = 4.',
          '35% = 24 + 4 = 28.',
        ],
        tip: 'Anchor on 10% (divide by 10) and 5% (half of 10%) to build any multiple of 5%.',
      },
      microCheck: {
        prompt: 'Quick step check: What is 10% of 240?',
        choices: ['24', '2.4', '2400'],
        answer: '24',
        feedback: 'Divide by 10 to find 10%: 240 \u00f7 10 = 24.',
      },
      transferTemplate: 'percent_basic',
      items: [
        {
          id: 'ms_rat_u7_1', kind: 'constructed', word: 'ms_rat_u7_15',
          prompt: 'Find 15% of 80.',
          target: '12', answerKind: 'number',
          hint: '10% of 80 is 8, and 5% is half of 8 (which is 4). Add 8 + 4.',
          solutionSteps: ['10% of 80 = 8.', '5% of 80 = 4.', '15% = 8 + 4 = 12.'],
        },
        {
          id: 'ms_rat_u7_2', kind: 'constructed', word: 'ms_rat_u7_30',
          prompt: 'Find 30% of 150.',
          target: '45', answerKind: 'number',
          hint: '10% of 150 is 15; multiply by 3 for 30%.',
          solutionSteps: ['10% of 150 = 15.', '30% = 3 \u00d7 15 = 45.'],
        },
        {
          id: 'ms_rat_u7_3', kind: 'constructed', word: 'ms_rat_u7_whole',
          prompt: '18 students represent 25% of the band. How many total students are in the band?',
          target: '72', answerKind: 'number',
          hint: '25% is 1/4 of the whole, so multiply 18 by 4.',
          solutionSteps: ['25% = 1/4 of total.', 'Total = 18 \u00d7 4 = 72 students.'],
        },
      ],
    },
    {
      id: 'ms_rat_u8', strand: 'rational', activity: 'math_sec_rational', zone: 3, zoneKey: 'stretch',
      title: 'Multi-Step Discounts, Sales Tax & Percent Change',
      standards: 'CCSS 7.RP.A.3',
      focus: 'Apply sequential discounts, tax multipliers, and percent increase/decrease formulas.',
      workedModel: {
        heading: 'Worked Model: Discount Then Tax',
        problem: 'A $50 hoodie is 20% off, then 8% tax is added.',
        steps: [
          'Discount: 20% of $50 = $10 -> sale price = $40 (or $50 \u00d7 0.80 = $40).',
          'Tax on the SALE price: 8% of $40 = $3.20.',
          'Final price: $40 + $3.20 = $43.20.',
        ],
        tip: 'Always apply tax to the discounted price, not the original price.',
      },
      microCheck: {
        prompt: 'Quick step check: After a 25% discount, what percent of the original price do you pay?',
        choices: ['75%', '25%', '125%'],
        answer: '75%',
        feedback: '100% - 25% = 75% (multiplier 0.75).',
      },
      transferTemplate: 'percent_multistep',
      items: [
        {
          id: 'ms_rat_u8_1', kind: 'constructed', word: 'ms_rat_u8_disctax',
          prompt: 'A $60 jacket is discounted 20%. Then 10% sales tax is added to the sale price. What is the final price ($)?',
          target: '52.8', acceptedAnswers: ['52.80', '$52.80', '$52.8'], answerKind: 'decimal',
          hint: 'Sale price = 80% of $60 = $48. Then add 10% of $48 ($4.80).',
          solutionSteps: ['20% off $60 -> $60 - $12 = $48.', '10% tax on $48 = $4.80.', '$48 + $4.80 = $52.80.'],
        },
        {
          id: 'ms_rat_u8_2', kind: 'constructed', word: 'ms_rat_u8_pctchg',
          prompt: 'Monthly bus pass cost rose from $40 to $46. What is the percent increase (%)?',
          target: '15', acceptedAnswers: ['15%'], answerKind: 'number',
          hint: 'Percent change = (change \u00f7 original) \u00d7 100 = (6 \u00f7 40) \u00d7 100.',
          solutionSteps: ['Change = 46 - 40 = $6.', '6 \u00f7 40 = 0.15 = 15% increase.'],
        },
        {
          id: 'ms_rat_u8_3', kind: 'constructed', word: 'ms_rat_u8_markup',
          prompt: 'A bike shop buys a helmet for $30 and adds a 40% markup. What is the selling price ($)?',
          target: '42', acceptedAnswers: ['$42', '42.00'], answerKind: 'number',
          hint: 'Find 40% of $30 ($12) and add it to $30.',
          solutionSteps: ['40% of $30 = $12.', '$30 + $12 = $42.'],
        },
      ],
    },
    {
      id: 'ms_rat_u9', strand: 'rational', activity: 'math_sec_rational', zone: 3, zoneKey: 'stretch', hsLevel: true,
      title: 'Exponents & Scientific Notation (HS 9\u201312)',
      standards: 'CCSS 8.EE.A.1 \u00b7 8.EE.A.3 \u00b7 HSN-RN.A',
      focus: 'Apply product/quotient exponent laws and convert between standard form and scientific notation.',
      workedModel: {
        heading: 'Worked Model: Exponent Laws & Scientific Notation',
        problem: 'Simplify 2^3 \u00d7 2^5 and write 0.0036 in scientific notation.',
        steps: [
          'Product rule (same base): keep base 2 and add exponents -> 2^(3+5) = 2^8.',
          'Move decimal in 0.0036 right 3 places to get 3.6 (between 1 and 10) -> 3.6 \u00d7 10^-3.',
        ],
        tip: 'Small numbers (< 1) get negative powers of 10; large numbers (\u2265 10) get positive powers of 10.',
      },
      microCheck: {
        prompt: 'Quick step check: When multiplying 5^4 \u00d7 5^3, what do you do with the exponents?',
        choices: ['Add them (4 + 3 = 7)', 'Multiply them (4 \u00d7 3 = 12)', 'Multiply the bases (25^7)'],
        answer: 'Add them (4 + 3 = 7)',
        feedback: 'Same-base multiplication adds exponents: 5^4 \u00d7 5^3 = 5^7.',
      },
      transferTemplate: 'exp_sci',
      hsVisual: { kind: 'exp_scale', minExp: -4, maxExp: 4, fromExp: 0, toExp: 3, shiftLabel: '\u00d7 10^3', caption: 'Powers of 10 \u00b7 Place-Value Shift' },
      items: [
        {
          id: 'ms_rat_u9_1', kind: 'constructed', word: 'ms_rat_u9_prod',
          prompt: 'What exponent n makes the equation 2^3 \u00d7 2^4 = 2^n true?',
          target: '7', answerKind: 'number',
          hsVisual: { kind: 'exp_scale', minExp: 0, maxExp: 8, fromExp: 3, toExp: 7, shiftLabel: '+4 factors of 2', caption: 'Same-Base Exponent Scale (Base 2)', subLabel: '2^3 \u00d7 2^4 = 2^?' },
          diagChecks: [{ value: '12', code: 'diag_add_not_mul', feedback: 'When multiplying powers with the same base, ADD exponents (3 + 4 = 7), do not multiply them.' }],
          hint: 'Keep the base 2 and add the exponents 3 and 4.',
          solutionSteps: ['2^3 \u00d7 2^4 = 2^(3 + 4) = 2^7.', 'So n = 7.'],
        },
        {
          id: 'ms_rat_u9_2', kind: 'constructed', word: 'ms_rat_u9_std',
          prompt: 'Write 4.8 \u00d7 10^3 in standard decimal form.',
          target: '4800', acceptedAnswers: ['4,800'], answerKind: 'number',
          hsVisual: { kind: 'exp_scale', minExp: -2, maxExp: 4, fromExp: 0, toExp: 3, shiftLabel: 'Shift decimal right 3 places', caption: 'Powers of 10 \u00b7 4.8 \u00d7 10^3' },
          diagChecks: [{ value: '480', code: 'diag_decimal_place', feedback: 'Shift the decimal 3 places to the right (4.8 -> 48 -> 480 -> 4800).' }],
          hint: 'Multiply 4.8 by 1,000 by moving the decimal point 3 places right.',
          solutionSteps: ['10^3 = 1,000.', '4.8 \u00d7 1,000 = 4800.'],
        },
        {
          id: 'ms_rat_u9_3', kind: 'constructed', word: 'ms_rat_u9_sci',
          prompt: 'Write 0.00045 in scientific notation (e.g., 4.5 \u00d7 10^-4 or 4.5e-4).',
          target: '4.5 \u00d7 10^-4', acceptedAnswers: ['4.5*10^-4', '4.5e-4', '4.5x10^-4'], answerKind: 'scientific',
          hsVisual: { kind: 'exp_scale', minExp: -5, maxExp: 2, fromExp: 0, toExp: -4, shiftLabel: 'Small (< 1) \u2192 negative exponent', caption: 'Powers of 10 \u00b7 0.00045' },
          diagChecks: [{ value: '4.5e4', code: 'diag_sign_error', feedback: '0.00045 is less than 1, so the power of 10 must be negative (-4).' }],
          hint: 'Move the decimal 4 places right to get 4.5, so use exponent -4.',
          solutionSteps: ['Move decimal 4 places right: 0.00045 -> 4.5.', 'Because 0.00045 < 1, exponent is -4: 4.5 \u00d7 10^-4.'],
        },
      ],
    },
    {
      id: 'ms_rat_u10', strand: 'rational', activity: 'math_sec_rational', zone: 3, zoneKey: 'stretch', hsLevel: true,
      title: 'Radicals & Rational Exponents (HS 9\u201312)',
      standards: 'CCSS HSN-RN.A.1 \u00b7 HSN-RN.A.2',
      focus: 'Simplify square roots by factoring perfect squares, combine like radicals, and evaluate rational exponents.',
      workedModel: {
        heading: 'Worked Model: Simplifying Radicals & Rational Exponents',
        problem: 'Simplify \u221a(48) and evaluate 8^(1/3).',
        steps: [
          'Factor out the largest perfect square from 48: 48 = 16 \u00d7 3 -> \u221a16 \u00d7 \u221a3 = 4\u221a3.',
          'An exponent of 1/3 means cube root: 8^(1/3) = \u221b8 = 2 because 2^3 = 8.',
        ],
        tip: 'Only add coefficients of LIKE radicals (same number inside the root), just like combining like terms.',
      },
      microCheck: {
        prompt: 'Quick step check: What is the largest perfect-square factor of 50?',
        choices: ['25', '10', '5'],
        answer: '25',
        feedback: '50 = 25 \u00d7 2, and \u221a25 = 5, so \u221a50 = 5\u221a2.',
      },
      transferTemplate: 'radicals_exp',
      hsVisual: { kind: 'radical_square', topLabel: '\u221a(50)', squareLabel: 'Perfect Square', rootLabel: 'a \u00d7 a', leftoverLabel: 'Leftover', leftoverVal: '\u221ab', caption: 'Factor out largest perfect square' },
      items: [
        {
          id: 'ms_rat_u10_1', kind: 'constructed', word: 'ms_rat_u10_simp',
          prompt: 'Simplify \u221a(50) in simplest radical form (e.g., 5\u221a2 or 5sqrt(2)).',
          target: '5\u221a2', acceptedAnswers: ['5sqrt(2)', '5\u221a(2)'], answerKind: 'expression',
          hsVisual: { kind: 'radical_square', topLabel: '\u221a(50)', squareLabel: 'Largest Square ?', rootLabel: 'a \u00d7 a', leftoverLabel: 'Leftover', leftoverVal: '\u221ab', caption: 'Split 50 into (perfect square) \u00d7 (leftover)' },
          diagChecks: [{ value: '25\u221a2', code: 'diag_forgot_divide', feedback: 'Take the square root of 25 (\u221a25 = 5), leaving 5\u221a2.' }],
          hint: 'Rewrite 50 as 25 \u00d7 2, then take \u221a25 = 5 outside the radical.',
          solutionSteps: ['\u221a50 = \u221a(25 \u00d7 2) = \u221a25 \u00d7 \u221a2.', '= 5\u221a2.'],
        },
        {
          id: 'ms_rat_u10_2', kind: 'constructed', word: 'ms_rat_u10_ratexp',
          prompt: 'Evaluate the rational exponent: 27^(1/3).',
          target: '3', answerKind: 'number',
          hsVisual: { kind: 'radical_square', topLabel: '27^(1/3) = \u221b27', squareLabel: 'Equal Factors', rootLabel: '? \u00d7 ? \u00d7 ? = 27', leftoverLabel: 'Cube Root', leftoverVal: '?', caption: 'Denominator 3 means cube root' },
          diagChecks: [{ value: '9', code: 'diag_wrong_operation', feedback: '27^(1/3) is the cube root of 27 (what number cubed is 27?), not 27 \u00f7 3.' }],
          hint: 'Exponent 1/3 means cube root: which number multiplied by itself 3 times equals 27?',
          solutionSteps: ['27^(1/3) = \u221b27.', 'Since 3 \u00d7 3 \u00d7 3 = 27, the value is 3.'],
        },
        {
          id: 'ms_rat_u10_3', kind: 'constructed', word: 'ms_rat_u10_add',
          prompt: 'Combine like radicals: 2\u221a3 + 5\u221a3.',
          target: '7\u221a3', acceptedAnswers: ['7sqrt(3)', '7\u221a(3)'], answerKind: 'expression',
          hsVisual: { kind: 'radical_square', topLabel: '2\u221a3 + 5\u221a3', squareLabel: 'Coefficients', rootLabel: '2 + 5', leftoverLabel: 'Shared Radical', leftoverVal: '\u221a3', caption: 'Combine outer coefficients of like radicals' },
          diagChecks: [{ value: '7\u221a6', code: 'diag_like_terms', feedback: 'Keep the radical \u221a3 unchanged and add only the outer coefficients: (2 + 5)\u221a3 = 7\u221a3.' }],
          hint: 'Add the coefficients 2 + 5 and keep \u221a3 unchanged.',
          solutionSteps: ['(2 + 5)\u221a3 = 7\u221a3.'],
        },
      ],
    },
    {
      id: 'ms_rat_u11', strand: 'rational', activity: 'math_sec_rational', zone: 3, zoneKey: 'stretch', hsLevel: true, capstone: true,
      title: 'Exponentials, Logarithms & Growth/Decay (Alg 2 / PreCalc Capstone)',
      standards: 'CCSS HSF-LE.A.2 \u00b7 HSF-LE.A.4 \u00b7 HSF-BF.B.5',
      focus: 'Model exponential growth and decay y = a \u00b7 b^x and convert between exponential equations and logarithms log_b(x).',
      workedModel: {
        heading: 'Worked Model: Exponential Growth & Logarithm Inverse',
        problem: 'Evaluate log\u2082(16) and find f(3) for f(t) = 100 \u00d7 2^t.',
        steps: [
          'Rewrite log\u2082(16) = y as 2^y = 16 -> since 2^4 = 16, log\u2082(16) = 4.',
          'For f(3) = 100 \u00d7 2^3, compute 2^3 = 8 first, then multiply: 100 \u00d7 8 = 800.',
        ],
        tip: 'A logarithm answers "what exponent?" — b^y = x is equivalent to log_b(x) = y.',
      },
      microCheck: {
        prompt: 'Quick step check: Which exponential equation matches log\u2083(81) = x?',
        choices: ['3^x = 81', 'x^3 = 81', '3 \u00d7 x = 81'],
        answer: '3^x = 81',
        feedback: 'Base 3 raised to exponent x equals 81: 3^4 = 81, so x = 4.',
      },
      transferTemplate: 'exp_log_growth',
      hsVisual: { kind: 'exp_growth_curve', caption: 'Exponential Growth / Decay \u00b7 y = a \u00b7 b^x', yIntLabel: '(0, a)', subLabel: 'b^y = x \u21d4 log_b(x) = y' },
      items: [
        {
          id: 'ms_rat_u11_1', kind: 'constructed', word: 'ms_rat_u11_log',
          prompt: 'Evaluate the logarithm: log\u2083(81).',
          target: '4', answerKind: 'number',
          hsVisual: { kind: 'exp_growth_curve', caption: 'Logarithm as Inverse Exponent', yIntLabel: '(0, 1)', subLabel: '3^? = 81  \u21d4  log\u2083(81) = ?' },
          diagChecks: [{ value: '27', code: 'diag_wrong_operation', feedback: 'log\u2083(81) asks what exponent on base 3 gives 81 (3^4 = 81), not 81 \u00f7 3.' }],
          hint: 'Rewrite as 3^x = 81 and count how many factors of 3 multiply to 81.',
          solutionSteps: ['3^1 = 3, 3^2 = 9, 3^3 = 27, 3^4 = 81.', 'So log\u2083(81) = 4.'],
        },
        {
          id: 'ms_rat_u11_2', kind: 'constructed', word: 'ms_rat_u11_grow',
          prompt: 'A lab culture starts at 50 cells and triples every hour: N(t) = 50 \u00d7 3^t. How many cells are present after t = 3 hours?',
          target: '1350', acceptedAnswers: ['1,350'], answerKind: 'number',
          hsVisual: { kind: 'exp_growth_curve', caption: 'Exponential Growth \u00b7 N(t) = 50 \u00b7 3^t', yIntLabel: '(0, 50)', subLabel: 'Growth factor b = 3 (> 1)' },
          diagChecks: [{ value: '450', code: 'diag_add_not_mul', feedback: 'Compute 3^3 = 27 (not 3 \u00d7 3 = 9): 50 \u00d7 27 = 1350.' }],
          hint: 'Evaluate 3^3 = 27 first, then multiply by the initial value 50.',
          solutionSteps: ['3^3 = 27.', 'N(3) = 50 \u00d7 27 = 1350 cells.'],
        },
        {
          id: 'ms_rat_u11_3', kind: 'constructed', word: 'ms_rat_u11_decay',
          prompt: 'A substance decays by half every day: M(t) = 160 \u00d7 (1/2)^t. How many grams remain after t = 4 days?',
          target: '10', answerKind: 'number',
          hsVisual: { kind: 'exp_growth_curve', decay: true, caption: 'Exponential Decay \u00b7 M(t) = 160 \u00b7 (1/2)^t', yIntLabel: '(0, 160)', subLabel: 'Decay factor b = 1/2 (0 < b < 1)' },
          diagChecks: [{ value: '20', code: 'diag_wrong_quantity', feedback: 'Halve 4 times: 160 -> 80 -> 40 -> 20 -> 10.' }],
          hint: 'Multiply by 1/2 four times: (1/2)^4 = 1/16, then 160 \u00f7 16.',
          solutionSteps: ['(1/2)^4 = 1/16.', '160 \u00d7 (1/16) = 10 grams.'],
        },
      ],
    },

    // =========================================================================
    // STRAND 2: PROPORTIONAL REASONING, EXPRESSIONS & EQUATIONS (ms_alg_u1..u10)
    // =========================================================================
    {
      id: 'ms_alg_u1', strand: 'algebra', activity: 'math_sec_algebra', zone: 1, zoneKey: 'bridge',
      title: 'Unit Rates & Interactive Ratio Table / Double Number Line',
      standards: 'CCSS 6.RP.A.2 · 6.RP.A.3',
      focus: 'Find the unit rate (per 1) and scale ratio tables and double number lines accurately.',
      workedModel: {
        heading: 'Worked Model: Scaling with a Ratio Table',
        problem: '4 bags of mulch cover 60 sq ft. How much do 6 bags cover?',
        steps: [
          'Find the unit rate for 1 bag: 60 \u00f7 4 = 15 sq ft per bag.',
          'Scale to 6 bags: 6 \u00d7 15 = 90 sq ft.',
        ],
        tip: 'Dividing down to 1 (unit rate) unlocks any target row in a ratio table.',
      },
      microCheck: {
        prompt: 'Quick step check: If 5 tickets cost $45, what is the cost of 1 ticket?',
        choices: ['$9', '$40', '$225'],
        answer: '$9',
        feedback: 'Divide total cost by number of tickets: $45 \u00f7 5 = $9 per ticket.',
      },
      transferTemplate: 'ratio_table',
      items: [
        {
          id: 'ms_alg_u1_1', kind: 'ratio_table', word: 'ms_alg_u1_tbl1',
          prompt: 'Use the ratio table: 4 bottles of juice cost $10. How much do 6 bottles cost ($)?',
          target: '15', acceptedAnswers: ['$15', '15.00'], answerKind: 'number',
          table: { headers: ['Bottles', 'Cost ($)'], rows: [['1', '2.50'], ['4', '10.00'], ['6', '?']] },
          hint: 'Each bottle costs $2.50. Multiply $2.50 \u00d7 6.',
          solutionSteps: ['Unit rate: $10 \u00f7 4 = $2.50 per bottle.', '6 \u00d7 $2.50 = $15.'],
        },
        {
          id: 'ms_alg_u1_2', kind: 'ratio_table', word: 'ms_alg_u1_tbl2',
          prompt: 'A printer prints 36 pages in 3 minutes. At this constant rate, how many pages in 8 minutes?',
          target: '96', answerKind: 'number',
          table: { headers: ['Minutes', 'Pages'], rows: [['1', '12'], ['3', '36'], ['8', '?']] },
          hint: 'Unit rate = 36 \u00f7 3 = 12 pages per minute. Multiply 12 \u00d7 8.',
          solutionSteps: ['36 \u00f7 3 = 12 pages/min.', '12 \u00d7 8 = 96 pages.'],
        },
        {
          id: 'ms_alg_u1_3', kind: 'ratio_table', word: 'ms_alg_u1_scale',
          prompt: 'On a map, 2 inches represent 35 miles. How many miles do 5 inches represent?',
          target: '87.5', answerKind: 'decimal',
          table: { headers: ['Map (in)', 'Real (mi)'], rows: [['1', '17.5'], ['2', '35'], ['5', '?']] },
          hint: '1 inch = 17.5 miles, so 5 inches = 5 \u00d7 17.5 miles.',
          solutionSteps: ['35 \u00f7 2 = 17.5 miles per inch.', '5 \u00d7 17.5 = 87.5 miles.'],
        },
      ],
    },
    {
      id: 'ms_alg_u2', strand: 'algebra', activity: 'math_sec_algebra', zone: 1, zoneKey: 'bridge',
      title: 'Proportional Graphs & Constant of Proportionality (k = y/x)',
      standards: 'CCSS 7.RP.A.2',
      focus: 'Identify proportional relationships through the origin and write y = kx equations.',
      workedModel: {
        heading: 'Worked Model: Finding k = y/x',
        problem: 'A proportional graph passes through (0, 0) and (4, 14). Find k.',
        steps: [
          'Every point on a proportional line (except the origin) shares the same ratio k = y/x.',
          'k = 14 / 4 = 3.5 (or 7/2), so the equation is y = 3.5x.',
        ],
        tip: 'Always divide y by x (never x by y) to find k.',
      },
      microCheck: {
        prompt: 'Quick step check: Which point MUST lie on every proportional graph?',
        choices: ['(0, 0)', '(0, 1)', '(1, 0)'],
        answer: '(0, 0)',
        feedback: 'Proportional equations y = kx always pass through the origin (0, 0).',
      },
      transferTemplate: 'prop_const',
      items: [
        {
          id: 'ms_alg_u2_1', kind: 'slope_triangle', word: 'ms_alg_u2_k1',
          prompt: 'A proportional graph passes through (0, 0) and (3, 12). What is the constant of proportionality k?',
          target: '4', answerKind: 'number',
          graph: { x1: 0, y1: 0, x2: 3, y2: 12, maxX: 6, maxY: 16 },
          diagChecks: [{ value: '1/4', code: 'diag_slope_inverted_run_rise', feedback: 'Compute k = y/x = 12/3 = 4 (not x/y = 3/12).' }],
          hint: 'Divide y by x: k = 12 \u00f7 3.',
          solutionSteps: ['k = y / x = 12 / 3 = 4.'],
        },
        {
          id: 'ms_alg_u2_2', kind: 'ratio_table', word: 'ms_alg_u2_eq',
          prompt: 'Write the proportional equation for this table in the form y = kx.',
          target: 'y = 6x', acceptedAnswers: ['y=6x'], answerKind: 'equation',
          table: { headers: ['x', 'y'], rows: [['2', '12'], ['5', '30'], ['7', '42']] },
          hint: 'Find k = y/x = 12/2 = 6, then write y = 6x.',
          solutionSteps: ['Check ratio: 12/2 = 6, 30/5 = 6, 42/7 = 6.', 'Equation: y = 6x.'],
        },
        {
          id: 'ms_alg_u2_3', kind: 'constructed', word: 'ms_alg_u2_eval',
          prompt: 'For the proportional equation y = 2.5x, what is y when x = 12?',
          target: '30', answerKind: 'number',
          hint: 'Multiply 2.5 \u00d7 12.',
          solutionSteps: ['y = 2.5 \u00d7 12 = 30.'],
        },
      ],
    },
    {
      id: 'ms_alg_u3', strand: 'algebra', activity: 'math_sec_algebra', zone: 1, zoneKey: 'bridge',
      title: 'Evaluating Expressions & Combining Like Terms',
      standards: 'CCSS 6.EE.A.2 · 7.EE.A.1',
      focus: 'Substitute signed values cleanly and group matching variable terms and constants.',
      workedModel: {
        heading: 'Worked Model: Combining Like Terms',
        problem: 'Simplify 4x - 7 + 3x + 12',
        steps: [
          'Group x-terms together: 4x + 3x = 7x.',
          'Group constants together (keeping the minus sign with 7): -7 + 12 = +5.',
          'Simplified expression: 7x + 5.',
        ],
        tip: 'Only terms with the exact same variable and exponent can combine.',
      },
      microCheck: {
        prompt: 'Quick step check: In 6x + 5 - 2x, which terms are like terms?',
        choices: ['6x and -2x', '6x and 5', '5 and -2x'],
        answer: '6x and -2x',
        feedback: 'Both 6x and -2x have the variable x to the first power.',
      },
      transferTemplate: 'like_terms',
      items: [
        {
          id: 'ms_alg_u3_1', kind: 'constructed', word: 'ms_alg_u3_comb1',
          prompt: 'Combine like terms: 7x + 4 - 2x + 9',
          target: '5x + 13', acceptedAnswers: ['5x+13', '13+5x'], answerKind: 'expression',
          hint: 'Combine 7x - 2x = 5x, and combine 4 + 9 = 13.',
          solutionSteps: ['x-terms: 7x - 2x = 5x.', 'Constants: 4 + 9 = 13.', 'Result: 5x + 13.'],
        },
        {
          id: 'ms_alg_u3_2', kind: 'constructed', word: 'ms_alg_u3_eval1',
          prompt: 'Evaluate 4n - 9 when n = -3.',
          target: '-21', answerKind: 'number',
          hint: 'Substitute n = -3: 4(-3) - 9 = -12 - 9.',
          solutionSteps: ['4(-3) = -12.', '-12 - 9 = -21.'],
        },
        {
          id: 'ms_alg_u3_3', kind: 'constructed', word: 'ms_alg_u3_comb2',
          prompt: 'Combine like terms: 3a + 5b - a + 2b',
          target: '2a + 7b', acceptedAnswers: ['2a+7b', '7b+2a'], answerKind: 'expression',
          hint: 'Remember -a means -1a: 3a - 1a = 2a, and 5b + 2b = 7b.',
          solutionSteps: ['3a - a = 2a.', '5b + 2b = 7b.', 'Result: 2a + 7b.'],
        },
      ],
    },
    {
      id: 'ms_alg_u4', strand: 'algebra', activity: 'math_sec_algebra', zone: 2, zoneKey: 'builder',
      title: 'Distributive Property with Interactive Area-Model Box',
      standards: 'CCSS 6.EE.A.3 · 7.EE.A.1',
      focus: 'Multiply the outside factor by EVERY term inside parentheses using an area-model box.',
      workedModel: {
        heading: 'Worked Model: Area-Model Box for 3(2x + 5)',
        problem: 'Expand 3(2x + 5)',
        steps: [
          'Put 3 on the left side of the rectangle; put 2x and +5 across the top.',
          'First box: 3 \u00d7 2x = 6x. Second box: 3 \u00d7 5 = 15.',
          'Add both boxes: 6x + 15.',
        ],
        tip: 'Watch out for the second box: multiply the outside factor by BOTH terms.',
      },
      microCheck: {
        prompt: 'Quick step check: When expanding 4(x + 6), what goes in the second box?',
        choices: ['24 (from 4 \u00d7 6)', '6 (unchanged)', '10 (from 4 + 6)'],
        answer: '24 (from 4 \u00d7 6)',
        feedback: 'Distribute 4 to BOTH x and 6: 4 \u00d7 6 = 24.',
      },
      transferTemplate: 'distribute_box',
      items: [
        {
          id: 'ms_alg_u4_1', kind: 'area_box', word: 'ms_alg_u4_box1',
          prompt: 'Use the area-model box to expand 3(2x + 5).',
          target: '6x + 15', acceptedAnswers: ['6x+15'], answerKind: 'expression',
          areaBox: { outer: '3', top1: '2x', top2: '+5', box1: '6x', box2: '15', forgotBox2: '5' },
          diagChecks: [{ value: '6x+5', code: 'diag_distribute_second_term', feedback: 'Multiply 3 by the second term too: 3 \u00d7 5 = 15 (giving 6x + 15).' }],
          hint: 'Box 1 = 3 \u00d7 2x = 6x. Box 2 = 3 \u00d7 5 = 15.',
          solutionSteps: ['3 \u00d7 2x = 6x.', '3 \u00d7 5 = 15.', 'Combine: 6x + 15.'],
        },
        {
          id: 'ms_alg_u4_2', kind: 'area_box', word: 'ms_alg_u4_box2',
          prompt: 'Use the area-model box to expand 5(x - 4).',
          target: '5x - 20', acceptedAnswers: ['5x-20', '5x+-20'], answerKind: 'expression',
          areaBox: { outer: '5', top1: 'x', top2: '-4', box1: '5x', box2: '-20', forgotBox2: '-4' },
          diagChecks: [{ value: '5x-4', code: 'diag_distribute_second_term', feedback: 'Distribute 5 to -4 as well: 5 \u00d7 (-4) = -20.' }],
          hint: 'Box 1 = 5 \u00d7 x = 5x. Box 2 = 5 \u00d7 (-4) = -20.',
          solutionSteps: ['5 \u00d7 x = 5x.', '5 \u00d7 (-4) = -20.', 'Combine: 5x - 20.'],
        },
        {
          id: 'ms_alg_u4_3', kind: 'area_box', word: 'ms_alg_u4_neg',
          prompt: 'Use the area-model box to expand -2(3x - 7).',
          target: '-6x + 14', acceptedAnswers: ['-6x+14'], answerKind: 'expression',
          areaBox: { outer: '-2', top1: '3x', top2: '-7', box1: '-6x', box2: '14', forgotBox2: '-7' },
          diagChecks: [{ value: '-6x-7', code: 'diag_distribute_second_term', feedback: 'Multiply -2 by -7 too: (-2) \u00d7 (-7) = +14.' }],
          hint: 'Watch the signs: (-2) \u00d7 (3x) = -6x, and (-2) \u00d7 (-7) = +14.',
          solutionSteps: ['(-2) \u00d7 3x = -6x.', '(-2) \u00d7 (-7) = +14.', 'Combine: -6x + 14.'],
        },
      ],
    },
    {
      id: 'ms_alg_u5', strand: 'algebra', activity: 'math_sec_algebra', zone: 2, zoneKey: 'builder',
      title: 'Line-by-Line 1- & 2-Step Equation Solver',
      standards: 'CCSS 6.EE.B.7 · 7.EE.B.4a',
      focus: 'Choose the inverse operation on BOTH sides, verify the intermediate line, then solve and check.',
      workedModel: {
        heading: 'Worked Model: Solving 3x - 7 = 14 Line by Line',
        problem: 'Solve 3x - 7 = 14 for x.',
        steps: [
          'Step 1 (Inverse of -7): Add 7 to BOTH sides -> 3x = 21.',
          'Step 2 (Inverse of \u00d7 3): Divide BOTH sides by 3 -> x = 7.',
          'Check by substitution: 3(7) - 7 = 21 - 7 = 14.',
        ],
        tip: 'Undo addition or subtraction first, then undo multiplication or division on BOTH sides.',
      },
      microCheck: {
        prompt: 'Quick step check: To isolate 2x in 2x + 5 = 17, what is the first inverse step?',
        choices: ['Subtract 5 from both sides', 'Add 5 to both sides', 'Subtract 5 from the left side only'],
        answer: 'Subtract 5 from both sides',
        feedback: 'Subtracting 5 from BOTH sides keeps the equation balanced: 2x = 12.',
      },
      transferTemplate: 'eq_two_step',
      items: [
        {
          id: 'ms_alg_u5_1', kind: 'equation_steps', word: 'ms_alg_u5_eq1',
          prompt: 'Solve line by line: 2x + 5 = 17',
          target: '6', answerKind: 'number',
          eqSteps: {
            equation: '2x + 5 = 17',
            stepChoices: [
              { label: 'Subtract 5 from both sides', correct: true },
              { label: 'Add 5 to both sides', correct: false, diag: 'diag_wrong_inverse', why: 'To undo +5, use the inverse operation: subtract 5.' },
              { label: 'Subtract 5 from the left side only', correct: false, diag: 'diag_one_side_only', why: 'Whatever you do to one side, do to the other side to stay balanced.' },
            ],
            midPrompt: 'After subtracting 5 from both sides, 2x equals:',
            midAnswer: '12',
            midDisplay: '2x = 12',
            checkTemplate: '2({x}) + 5 = 17',
          },
          diagChecks: [{ value: '11', code: 'diag_wrong_inverse', feedback: '11 comes from adding 5 (2x = 22). Subtract 5 from both sides to get 2x = 12, then x = 6.' }],
          hint: 'Subtract 5 from both sides (2x = 12), then divide both sides by 2.',
          solutionSteps: ['Subtract 5 from both sides: 2x = 12.', 'Divide both sides by 2: x = 6.', 'Check: 2(6) + 5 = 17.'],
        },
        {
          id: 'ms_alg_u5_2', kind: 'equation_steps', word: 'ms_alg_u5_eq2',
          prompt: 'Solve line by line: 3x - 7 = 14',
          target: '7', answerKind: 'number',
          eqSteps: {
            equation: '3x - 7 = 14',
            stepChoices: [
              { label: 'Add 7 to both sides', correct: true },
              { label: 'Subtract 7 from both sides', correct: false, diag: 'diag_wrong_inverse', why: 'To undo -7, use its inverse: add 7 to both sides.' },
              { label: 'Add 7 to the left side only', correct: false, diag: 'diag_one_side_only', why: 'Add 7 to BOTH sides to keep equality.' },
            ],
            midPrompt: 'After adding 7 to both sides, 3x equals:',
            midAnswer: '21',
            midDisplay: '3x = 21',
            checkTemplate: '3({x}) - 7 = 14',
          },
          hint: 'Add 7 to both sides (3x = 21), then divide both sides by 3.',
          solutionSteps: ['Add 7 to both sides: 3x = 21.', 'Divide both sides by 3: x = 7.', 'Check: 3(7) - 7 = 14.'],
        },
        {
          id: 'ms_alg_u5_3', kind: 'equation_steps', word: 'ms_alg_u5_eq3',
          prompt: 'Solve line by line: x/4 + 3 = 8',
          target: '20', answerKind: 'number',
          eqSteps: {
            equation: 'x/4 + 3 = 8',
            stepChoices: [
              { label: 'Subtract 3 from both sides', correct: true },
              { label: 'Add 3 to both sides', correct: false, diag: 'diag_wrong_inverse', why: 'Undo +3 by subtracting 3 from both sides.' },
              { label: 'Subtract 3 from the left side only', correct: false, diag: 'diag_one_side_only', why: 'Keep both sides balanced by subtracting 3 on both sides.' },
            ],
            midPrompt: 'After subtracting 3 from both sides, x/4 equals:',
            midAnswer: '5',
            midDisplay: 'x/4 = 5',
            checkTemplate: '{x}/4 + 3 = 8',
          },
          hint: 'Subtract 3 (x/4 = 5), then multiply both sides by 4.',
          solutionSteps: ['Subtract 3: x/4 = 5.', 'Multiply both sides by 4: x = 20.'],
        },
      ],
    },
    {
      id: 'ms_alg_u6', strand: 'algebra', activity: 'math_sec_algebra', zone: 3, zoneKey: 'stretch',
      title: 'Variables on Both Sides & Distributive Equations',
      standards: 'CCSS 8.EE.C.7 · HSA-REI.B.3',
      focus: 'Collect variable terms on one side and expand distributive parentheses accurately.',
      workedModel: {
        heading: 'Worked Model: Variables on Both Sides',
        problem: 'Solve 3x + 2 = x + 10 for x.',
        steps: [
          'Subtract x from BOTH sides: 2x + 2 = 10.',
          'Subtract 2 from BOTH sides: 2x = 8.',
          'Divide BOTH sides by 2: x = 4. Check: 3(4)+2 = 14 and 4+10 = 14.',
        ],
        tip: 'Move the smaller variable term first so the remaining coefficient stays positive.',
      },
      microCheck: {
        prompt: 'Quick step check: In 5x - 3 = 2x + 9, what do you get after subtracting 2x from both sides?',
        choices: ['3x - 3 = 9', '7x - 3 = 9', '3x - 3 = 2x + 9'],
        answer: '3x - 3 = 9',
        feedback: '5x - 2x = 3x on the left, and 2x - 2x = 0 on the right, leaving 3x - 3 = 9.',
      },
      transferTemplate: 'eq_both_sides',
      items: [
        {
          id: 'ms_alg_u6_1', kind: 'equation_steps', word: 'ms_alg_u6_both1',
          prompt: 'Solve line by line: 3x + 2 = x + 10',
          target: '4', answerKind: 'number',
          eqSteps: {
            equation: '3x + 2 = x + 10',
            stepChoices: [
              { label: 'Subtract x from both sides', correct: true },
              { label: 'Add x to both sides', correct: false, diag: 'diag_wrong_inverse', why: 'To eliminate +x on the right side, subtract x from both sides.' },
              { label: 'Subtract x from the right side only', correct: false, diag: 'diag_one_side_only', why: 'Subtract x from BOTH sides to preserve balance.' },
            ],
            midPrompt: 'After subtracting x and then subtracting 2 from both sides, 2x equals:',
            midAnswer: '8',
            midDisplay: '2x = 8',
            checkTemplate: '3({x}) + 2 = {x} + 10',
          },
          hint: 'Subtract x (2x + 2 = 10), subtract 2 (2x = 8), divide by 2.',
          solutionSteps: ['Subtract x from both sides: 2x + 2 = 10.', 'Subtract 2: 2x = 8.', 'Divide by 2: x = 4.'],
        },
        {
          id: 'ms_alg_u6_2', kind: 'equation_steps', word: 'ms_alg_u6_dist1',
          prompt: 'Solve line by line: 2(x - 3) = 14',
          target: '10', answerKind: 'number',
          eqSteps: {
            equation: '2(x - 3) = 14',
            stepChoices: [
              { label: 'Distribute 2 to BOTH terms: 2x - 6 = 14', correct: true },
              { label: 'Write 2x - 3 = 14', correct: false, diag: 'diag_distribute_second_term', why: 'You must multiply 2 by -3 too: 2 \u00d7 (-3) = -6.' },
              { label: 'Add 3 to the right side first', correct: false, diag: 'diag_wrong_inverse', why: 'The -3 is inside parentheses multiplied by 2. Distribute (or divide by 2) first.' },
            ],
            midPrompt: 'After distributing (2x - 6 = 14) and adding 6 to both sides, 2x equals:',
            midAnswer: '20',
            midDisplay: '2x = 20',
            checkTemplate: '2({x} - 3) = 14',
          },
          diagChecks: [{ value: '8.5', code: 'diag_distribute_second_term', feedback: 'Distribute 2 to BOTH x and -3: 2x - 6 = 14 -> 2x = 20 -> x = 10.' }],
          hint: 'Distribute: 2x - 6 = 14 (or divide both sides by 2: x - 3 = 7). Then solve.',
          solutionSteps: ['Distribute: 2x - 6 = 14.', 'Add 6 to both sides: 2x = 20.', 'Divide by 2: x = 10.'],
        },
        {
          id: 'ms_alg_u6_3', kind: 'equation_steps', word: 'ms_alg_u6_both2',
          prompt: 'Solve line by line: 5x - 4 = 2x + 11',
          target: '5', answerKind: 'number',
          eqSteps: {
            equation: '5x - 4 = 2x + 11',
            stepChoices: [
              { label: 'Subtract 2x from both sides', correct: true },
              { label: 'Add 2x to both sides', correct: false, diag: 'diag_wrong_inverse', why: 'Subtract 2x from both sides to collect x terms on the left.' },
              { label: 'Subtract 2x from the left side only', correct: false, diag: 'diag_one_side_only', why: 'Subtract 2x from BOTH sides.' },
            ],
            midPrompt: 'After subtracting 2x and adding 4 to both sides, 3x equals:',
            midAnswer: '15',
            midDisplay: '3x = 15',
            checkTemplate: '5({x}) - 4 = 2({x}) + 11',
          },
          hint: 'Subtract 2x (3x - 4 = 11), add 4 (3x = 15), divide by 3.',
          solutionSteps: ['Subtract 2x: 3x - 4 = 11.', 'Add 4: 3x = 15.', 'Divide by 3: x = 5.'],
        },
      ],
    },
    {
      id: 'ms_alg_u7', strand: 'algebra', activity: 'math_sec_algebra', zone: 3, zoneKey: 'stretch',
      title: 'Linear Inequalities with Open/Closed Ray Plotter',
      standards: 'CCSS 7.EE.B.4b · HSA-REI.B.3',
      focus: 'Solve 1- and 2-step inequalities, reverse the sign when dividing by a negative, and plot the solution ray.',
      workedModel: {
        heading: 'Worked Model: Solving & Plotting -3x \u2265 12',
        problem: 'Solve -3x \u2265 12 and graph on a number line.',
        steps: [
          'Divide both sides by -3. Because you divided by a NEGATIVE, flip \u2265 to \u2264.',
          'Result: x \u2264 -4.',
          'Plot a CLOSED dot at -4 (because \u2264 includes -4) and shade LEFT.',
        ],
        tip: 'Open circle for < or >; Closed dot for \u2264 or \u2265. Flip the sign when dividing by a negative.',
      },
      microCheck: {
        prompt: 'Quick step check: When solving -4x < 20 by dividing both sides by -4, what happens to < ?',
        choices: ['It flips to > (giving x > -5)', 'It stays < (giving x < -5)', 'It becomes ='],
        answer: 'It flips to > (giving x > -5)',
        feedback: 'Multiplying or dividing both sides of an inequality by a negative number reverses the sign.',
      },
      transferTemplate: 'inequality_ray',
      items: [
        {
          id: 'ms_alg_u7_1', kind: 'inequality_ray', word: 'ms_alg_u7_ray1',
          prompt: 'Solve 2x - 3 > 5, then plot the boundary, circle type, and ray direction.',
          target: 'x > 4', answerKind: 'inequality',
          ray: { min: -8, max: 8, boundary: 4, circle: 'open', dir: 'right', dividesNegative: false },
          hint: 'Add 3 (2x > 8), divide by 2 (x > 4). Strict > uses an OPEN circle shaded RIGHT.',
          solutionSteps: ['Add 3: 2x > 8.', 'Divide by 2: x > 4.', 'Open circle at 4, shade right.'],
        },
        {
          id: 'ms_alg_u7_2', kind: 'inequality_ray', word: 'ms_alg_u7_negflip',
          prompt: 'Solve -3x \u2264 9, then plot the boundary, circle type, and ray direction.',
          target: 'x >= -3', acceptedAnswers: ['x \u2265 -3'], answerKind: 'inequality',
          ray: { min: -8, max: 8, boundary: -3, circle: 'closed', dir: 'right', dividesNegative: true },
          hint: 'Divide both sides by -3 and FLIP the sign: x \u2265 -3. Closed dot at -3, shaded RIGHT.',
          solutionSteps: ['Divide by -3 and flip \u2264 to \u2265: x \u2265 -3.', 'Closed dot at -3, shade right.'],
        },
        {
          id: 'ms_alg_u7_3', kind: 'inequality_ray', word: 'ms_alg_u7_neg2step',
          prompt: 'Solve -2x + 4 > 10, then plot the solution ray.',
          target: 'x < -3', answerKind: 'inequality',
          ray: { min: -8, max: 8, boundary: -3, circle: 'open', dir: 'left', dividesNegative: true },
          hint: 'Subtract 4 (-2x > 6), divide by -2 and flip to x < -3. Open circle at -3, shaded LEFT.',
          solutionSteps: ['Subtract 4: -2x > 6.', 'Divide by -2 and flip > to <: x < -3.', 'Open circle at -3, shade left.'],
        },
      ],
    },
    {
      id: 'ms_alg_u8', strand: 'algebra', activity: 'math_sec_algebra', zone: 3, zoneKey: 'stretch',
      title: 'Literal Equations & Systems by Substitution Preview',
      standards: 'CCSS 8.EE.C.8 · HSA-CED.A.4',
      focus: 'Rearrange formulas for a target variable and solve simple two-equation systems by substitution.',
      workedModel: {
        heading: 'Worked Model: Substitution Preview',
        problem: 'Solve the system: y = 2x and x + y = 18.',
        steps: [
          'Substitute 2x in place of y in the second equation: x + 2x = 18.',
          'Combine like terms: 3x = 18 -> x = 6.',
          'Then y = 2(6) = 12.',
        ],
        tip: 'Replace the isolated variable inside parentheses so signs stay clear.',
      },
      microCheck: {
        prompt: 'Quick step check: In d = r \u00d7 t, how do you solve for time t?',
        choices: ['t = d / r', 't = d \u00d7 r', 't = d - r'],
        answer: 't = d / r',
        feedback: 'Divide both sides by r to undo multiplication: t = d / r.',
      },
      transferTemplate: 'literal_eq',
      items: [
        {
          id: 'ms_alg_u8_1', kind: 'constructed', word: 'ms_alg_u8_sub1',
          prompt: 'Given y = 3x and x + y = 24, find the value of x.',
          target: '6', answerKind: 'number',
          hint: 'Substitute 3x for y: x + 3x = 24 -> 4x = 24.',
          solutionSteps: ['x + 3x = 24.', '4x = 24 -> x = 6.'],
        },
        {
          id: 'ms_alg_u8_2', kind: 'constructed', word: 'ms_alg_u8_sub2',
          prompt: 'Given y = x + 4 and 2x + y = 19, find the value of x.',
          target: '5', answerKind: 'number',
          hint: 'Substitute (x + 4) for y: 2x + x + 4 = 19 -> 3x + 4 = 19.',
          solutionSteps: ['2x + (x + 4) = 19 -> 3x + 4 = 19.', '3x = 15 -> x = 5.'],
        },
        {
          id: 'ms_alg_u8_3', kind: 'constructed', word: 'ms_alg_u8_lit',
          prompt: 'Using P = 2L + 2W, if perimeter P = 34 and width W = 7, find length L.',
          target: '10', answerKind: 'number',
          hint: 'Substitute P = 34 and W = 7: 34 = 2L + 14.',
          solutionSteps: ['34 = 2L + 2(7) -> 34 = 2L + 14.', '20 = 2L -> L = 10.'],
        },
      ],
    },
    {
      id: 'ms_alg_u9', strand: 'algebra', activity: 'math_sec_algebra', zone: 3, zoneKey: 'stretch', hsLevel: true,
      title: 'Systems of Linear Equations (HS 9\u201312)',
      standards: 'CCSS HSA-REI.C.6',
      focus: 'Solve 2-variable linear systems by elimination, substitution, and real-world modeling.',
      workedModel: {
        heading: 'Worked Model: Solving a System by Elimination',
        problem: 'Solve x + y = 10 and x - y = 2.',
        steps: [
          'Add the two equations so +y and -y cancel: (x + x) + (y - y) = 12 -> 2x = 12 -> x = 6.',
          'Substitute x = 6 into x + y = 10 -> 6 + y = 10 -> y = 4.',
          'Check in both equations: 6 + 4 = 10 and 6 - 4 = 2. Solution: (6, 4).',
        ],
        tip: 'Always check your (x, y) ordered pair in BOTH original equations.',
      },
      microCheck: {
        prompt: 'Quick step check: Adding (x + y = 12) and (x - y = 4) eliminates which variable?',
        choices: ['y (because +y + (-y) = 0)', 'x (because x + x = 0)', 'Neither variable'],
        answer: 'y (because +y + (-y) = 0)',
        feedback: 'Opposite coefficients (+y and -y) sum to 0, leaving 2x = 16.',
      },
      transferTemplate: 'systems_linear',
      hsVisual: { kind: 'systems_graph', minX: -2, maxX: 12, minY: -2, maxY: 12, line1: [0, 12, 12, 0], line2: [4, 0, 12, 8], ix: 8, iy: 4, label1: 'x + y = 12', label2: 'x \u2212 y = 4', intersectionLabel: '(x, y) = ?' },
      items: [
        {
          id: 'ms_alg_u9_1', kind: 'constructed', word: 'ms_alg_u9_elim',
          prompt: 'Solve the system: x + y = 12 and x \u2212 y = 4. Write the solution as an ordered pair (x, y).',
          target: '(8, 4)', answerKind: 'point',
          hsVisual: { kind: 'systems_graph', minX: -2, maxX: 12, minY: -2, maxY: 12, line1: [0, 12, 12, 0], line2: [4, 0, 12, 8], ix: 8, iy: 4, label1: 'x + y = 12', label2: 'x \u2212 y = 4', intersectionLabel: '(x, y) = ?' },
          diagChecks: [{ value: '(4, 8)', code: 'diag_digit_swap', feedback: 'Write x first and y second: x = 8 and y = 4 -> (8, 4).' }],
          hint: 'Add both equations to get 2x = 16, solve for x, then find y.',
          solutionSteps: ['Add equations: 2x = 16 -> x = 8.', 'Substitute into x + y = 12: 8 + y = 12 -> y = 4.', 'Solution: (8, 4).'],
        },
        {
          id: 'ms_alg_u9_2', kind: 'constructed', word: 'ms_alg_u9_sub',
          prompt: 'Solve by substitution: y = 2x + 1 and 3x + y = 16. What is the value of x?',
          target: '3', answerKind: 'number',
          hsVisual: { kind: 'systems_graph', minX: -2, maxX: 8, minY: -2, maxY: 16, line1: [0, 1, 7, 15], line2: [0, 16, 6, -2], ix: 3, iy: 7, label1: 'y = 2x + 1', label2: '3x + y = 16', intersectionLabel: 'x = ?' },
          diagChecks: [{ value: '5', code: 'diag_wrong_inverse', feedback: 'After 5x + 1 = 16, subtract 1 to get 5x = 15, then divide by 5 -> x = 3.' }],
          hint: 'Replace y with (2x + 1): 3x + (2x + 1) = 16.',
          solutionSteps: ['3x + 2x + 1 = 16 -> 5x + 1 = 16.', '5x = 15 -> x = 3.'],
        },
        {
          id: 'ms_alg_u9_3', kind: 'constructed', word: 'ms_alg_u9_word',
          prompt: 'Two movie tickets and 1 popcorn cost $26. One ticket and 1 popcorn cost $16. What is the price of 1 ticket ($)?',
          target: '10', acceptedAnswers: ['$10'], answerKind: 'number',
          hsVisual: { kind: 'systems_graph', minX: 0, maxX: 16, minY: 0, maxY: 20, line1: [3, 20, 13, 0], line2: [0, 16, 16, 0], ix: 10, iy: 6, label1: '2t + p = 26', label2: 't + p = 16', intersectionLabel: '(t, p) = ?' },
          diagChecks: [{ value: '6', code: 'diag_wrong_quantity', feedback: '$6 is the popcorn price; subtracting the two totals gives 1 ticket = $26 - $16 = $10.' }],
          hint: 'Subtract the second equation (t + p = 16) from the first (2t + p = 26).',
          solutionSteps: ['(2t + p) - (t + p) = 26 - 16.', 't = 10 ($10 per ticket).'],
        },
      ],
    },
    {
      id: 'ms_alg_u10', strand: 'algebra', activity: 'math_sec_algebra', zone: 3, zoneKey: 'stretch', hsLevel: true,
      title: 'Quadratics, Factoring & Function Notation f(x) (HS 9\u201312)',
      standards: 'CCSS HSF-IF.A.2 \u00b7 HSA-SSE.B.3a \u00b7 HSA-REI.B.4',
      focus: 'Evaluate function notation f(x), factor quadratic trinomials, and solve quadratics using the Zero-Product Property.',
      workedModel: {
        heading: 'Worked Model: Factoring & Zero-Product Property',
        problem: 'Factor x\u00b2 + 5x + 6 and solve x\u00b2 + 5x + 6 = 0.',
        steps: [
          'Find two integers whose product is 6 and sum is 5: 2 and 3.',
          'Write factored form: (x + 2)(x + 3).',
          'Set each factor equal to 0: x + 2 = 0 -> x = -2; x + 3 = 0 -> x = -3.',
        ],
        tip: 'Check factoring by expanding with an area model box: (x + 2)(x + 3) = x\u00b2 + 5x + 6.',
      },
      microCheck: {
        prompt: 'Quick step check: To factor x\u00b2 + 7x + 12, which two numbers multiply to 12 and add to 7?',
        choices: ['3 and 4', '2 and 6', '1 and 12'],
        answer: '3 and 4',
        feedback: '3 \u00d7 4 = 12 and 3 + 4 = 7, so x\u00b2 + 7x + 12 = (x + 3)(x + 4).',
      },
      transferTemplate: 'quadratics_fn',
      hsVisual: { kind: 'quadratic_box', mode: 'box', caption: 'Factoring Area Box \u00b7 x\u00b2 + bx + c', top1: 'x', top2: '?', left1: 'x', left2: '?', tl: 'x\u00b2', tr: '?x', bl: '?x', br: '+12', subLabel: 'Product = 12 \u00b7 Sum = 7' },
      items: [
        {
          id: 'ms_alg_u10_1', kind: 'constructed', word: 'ms_alg_u10_fn',
          prompt: 'Given f(x) = 2x\u00b2 \u2212 3x + 4, evaluate f(3).',
          target: '13', answerKind: 'number',
          hsVisual: { kind: 'quadratic_box', mode: 'parabola', caption: 'f(x) = 2x\u00b2 \u2212 3x + 4', root1Label: 'x = 0', root2Label: 'x = 3', subLabel: 'Substitute x = 3 into f(x)' },
          diagChecks: [{ value: '31', code: 'diag_order_ops_ltr', feedback: 'Square 3 FIRST (3\u00b2 = 9), then multiply by 2 (18), before subtracting 9 and adding 4.' }],
          hint: 'Substitute x = 3: compute 2(3\u00b2) - 3(3) + 4 using order of operations.',
          solutionSteps: ['f(3) = 2(9) - 9 + 4 = 18 - 9 + 4.', '= 13.'],
        },
        {
          id: 'ms_alg_u10_2', kind: 'constructed', word: 'ms_alg_u10_fact',
          prompt: 'Factor completely: x\u00b2 + 7x + 12.',
          target: '(x + 3)(x + 4)', answerKind: 'binomial',
          hsVisual: { kind: 'quadratic_box', mode: 'box', caption: 'Factoring Box \u00b7 x\u00b2 + 7x + 12', top1: 'x', top2: '+?', left1: 'x', left2: '+?', tl: 'x\u00b2', tr: '?x', bl: '?x', br: '+12', subLabel: 'Find p \u00d7 q = 12 and p + q = 7' },
          diagChecks: [{ value: '(x + 2)(x + 6)', code: 'diag_like_terms', feedback: '2 + 6 = 8 (not 7). Use 3 and 4 because 3 \u00d7 4 = 12 and 3 + 4 = 7.' }],
          hint: 'Find two numbers that multiply to 12 and add to 7.',
          solutionSteps: ['3 \u00d7 4 = 12 and 3 + 4 = 7.', 'Factored form: (x + 3)(x + 4).'],
        },
        {
          id: 'ms_alg_u10_3', kind: 'constructed', word: 'ms_alg_u10_root',
          prompt: 'Solve x\u00b2 \u2212 5x \u2212 14 = 0. Enter the POSITIVE solution for x.',
          target: '7', answerKind: 'number',
          hsVisual: { kind: 'quadratic_box', mode: 'parabola', caption: 'y = x\u00b2 \u2212 5x \u2212 14 (x-intercepts)', root1Label: 'r\u2081 < 0', root2Label: 'r\u2082 > 0', subLabel: 'Zero-Product Property: y = 0' },
          diagChecks: [{ value: '-7', code: 'diag_sign_error', feedback: 'Factor as (x - 7)(x + 2) = 0 -> x - 7 = 0 gives positive x = 7.' }],
          hint: 'Factor into (x - 7)(x + 2) = 0, then set each factor equal to 0.',
          solutionSteps: ['x\u00b2 - 5x - 14 = (x - 7)(x + 2) = 0.', 'x = 7 or x = -2. Positive root = 7.'],
        },
      ],
    },
    {
      id: 'ms_alg_u11', strand: 'algebra', activity: 'math_sec_algebra', zone: 3, zoneKey: 'stretch', hsLevel: true, capstone: true,
      title: 'Polynomials, Rational Expressions & Domain (Alg 2 / PreCalc Capstone)',
      standards: 'CCSS HSA-APR.A.1 \u00b7 HSA-APR.D.6 \u00b7 HSF-IF.B.5',
      focus: 'Identify domain restrictions (vertical asymptotes), simplify factored rational expressions, and expand/analyze polynomials.',
      workedModel: {
        heading: 'Worked Model: Rational Domain Restrictions & Simplification',
        problem: 'Find the excluded value for f(x) = (x\u00b2 \u2212 9) / (x \u2212 3) and simplify for x \u2260 3.',
        steps: [
          'Set denominator equal to 0: x \u2212 3 = 0 -> x = 3 is excluded from the domain.',
          'Factor numerator as difference of squares: (x \u2212 3)(x + 3) / (x \u2212 3).',
          'Cancel (x \u2212 3) for x \u2260 3 -> simplified expression is x + 3.',
        ],
        tip: 'Always check where the original denominator equals zero BEFORE canceling common factors.',
      },
      microCheck: {
        prompt: 'Quick step check: Which value of x makes the denominator of 5 / (x + 4) equal to 0?',
        choices: ['x = -4', 'x = 4', 'x = 0'],
        answer: 'x = -4',
        feedback: 'Solve x + 4 = 0 -> x = -4, so x = -4 is excluded from the domain.',
      },
      transferTemplate: 'poly_rational_domain',
      hsVisual: { kind: 'rational_asymptote', caption: 'Rational Function \u00b7 Domain & Vertical Asymptote', asymptoteLabel: 'denom = 0', subLabel: 'Exclude denominator zeros before canceling' },
      items: [
        {
          id: 'ms_alg_u11_1', kind: 'constructed', word: 'ms_alg_u11_dom',
          prompt: 'For the rational function f(x) = (x + 5) / (x \u2212 4), what value of x is excluded from the domain?',
          target: '4', answerKind: 'number',
          hsVisual: { kind: 'rational_asymptote', caption: 'f(x) = (x + 5) / (x \u2212 4)', asymptoteLabel: 'x \u2212 4 = 0', subLabel: 'Vertical asymptote where denominator = 0' },
          diagChecks: [{ value: '-4', code: 'diag_sign_error', feedback: 'Solve x - 4 = 0 by adding 4 to both sides -> x = 4 (not -4).' }],
          hint: 'Set the denominator (x - 4) equal to 0 and solve for x.',
          solutionSteps: ['Denominator = 0: x \u2212 4 = 0.', 'x = 4 is excluded from the domain.'],
        },
        {
          id: 'ms_alg_u11_2', kind: 'constructed', word: 'ms_alg_u11_simp',
          prompt: 'Simplify the rational expression (x\u00b2 \u2212 16) / (x \u2212 4) for x \u2260 4.',
          target: 'x + 4', answerKind: 'expression',
          hsVisual: { kind: 'rational_asymptote', caption: 'Factor & Cancel: (x\u00b2 \u2212 16) / (x \u2212 4)', asymptoteLabel: 'x \u2260 4', subLabel: 'Difference of squares: a\u00b2 \u2212 b\u00b2 = (a \u2212 b)(a + b)' },
          diagChecks: [{ value: 'x - 4', code: 'diag_sign_error', feedback: 'x\u00b2 - 16 factors into (x - 4)(x + 4); canceling (x - 4) leaves x + 4.' }],
          hint: 'Factor x\u00b2 - 16 as (x - 4)(x + 4), then cancel (x - 4).',
          solutionSteps: ['(x\u00b2 \u2212 16) / (x \u2212 4) = (x \u2212 4)(x + 4) / (x \u2212 4).', 'Cancel (x \u2212 4) -> x + 4.'],
        },
        {
          id: 'ms_alg_u11_3', kind: 'constructed', word: 'ms_alg_u11_poly',
          prompt: 'What is the degree of the polynomial P(x) = 4x\u00b3 \u2212 2x\u00b2 + 7x \u2212 9?',
          target: '3', answerKind: 'number',
          hsVisual: { kind: 'rational_asymptote', caption: 'Polynomial Leading Term \u00b7 P(x) = 4x\u00b3 \u2212 2x\u00b2 + 7x \u2212 9', asymptoteLabel: 'Highest power', subLabel: 'Degree = largest exponent on x' },
          diagChecks: [{ value: '4', code: 'diag_wrong_quantity', feedback: '4 is the leading coefficient; the degree is the highest exponent on x (3).' }],
          hint: 'The degree of a polynomial is the largest exponent on the variable x.',
          solutionSteps: ['Inspect exponents on x: 3, 2, 1, 0.', 'Highest exponent is 3 -> degree 3.'],
        },
      ],
    },

    // =========================================================================
    // STRAND 3: LINEAR RELATIONSHIPS, GEOMETRY & DATA REASONING (ms_geo_u1..u10)
    // =========================================================================
    {
      id: 'ms_geo_u1', strand: 'geometry', activity: 'math_sec_geometry', zone: 1, zoneKey: 'bridge',
      title: 'Coordinate Plane Plotting & Grid Distance',
      standards: 'CCSS 6.NS.C.6c · 6.NS.C.8',
      focus: 'Read four-quadrant coordinates (x, y) and find horizontal or vertical distances across axes.',
      workedModel: {
        heading: 'Worked Model: Distance Across an Axis',
        problem: 'Find the distance between (-3, 4) and (5, 4).',
        steps: [
          'Both points share y = 4, so they lie on the same horizontal line.',
          'From x = -3 to 0 is 3 units; from 0 to 5 is 5 units.',
          'Total distance = |5 - (-3)| = 8 units.',
        ],
        tip: 'Read x (left/right) first, then y (up/down). Distance is always positive.',
      },
      microCheck: {
        prompt: 'Quick step check: Which quadrant holds (-4, 3)?',
        choices: ['Quadrant II (left, up)', 'Quadrant I (right, up)', 'Quadrant IV (right, down)'],
        answer: 'Quadrant II (left, up)',
        feedback: 'Negative x goes left and positive y goes up -> Quadrant II.',
      },
      transferTemplate: 'coord_dist',
      items: [
        {
          id: 'ms_geo_u1_1', kind: 'slope_triangle', word: 'ms_geo_u1_hdist',
          prompt: 'Find the horizontal distance between (-4, 2) and (3, 2).',
          target: '7', answerKind: 'number',
          graph: { x1: -4, y1: 2, x2: 3, y2: 2, minX: -6, maxX: 6, minY: -4, maxY: 6 },
          hint: 'Count from -4 to 0 (4 units) plus 0 to 3 (3 units).',
          solutionSteps: ['|3 - (-4)| = 7 units.'],
        },
        {
          id: 'ms_geo_u1_2', kind: 'slope_triangle', word: 'ms_geo_u1_vdist',
          prompt: 'Find the vertical distance between (2, -5) and (2, 4).',
          target: '9', answerKind: 'number',
          graph: { x1: 2, y1: -5, x2: 2, y2: 4, minX: -4, maxX: 6, minY: -6, maxY: 6 },
          hint: 'Count 5 units up to the x-axis plus 4 more units up to 4.',
          solutionSteps: ['|4 - (-5)| = 9 units.'],
        },
        {
          id: 'ms_geo_u1_3', kind: 'constructed', word: 'ms_geo_u1_reflect',
          prompt: 'Reflect the point (3, -2) across the x-axis. Write the new ordered pair as (x, y).',
          target: '(3, 2)', acceptedAnswers: ['(3,2)'], answerKind: 'ordered_pair',
          hint: 'Reflecting across the x-axis keeps x the same and flips the sign of y.',
          solutionSteps: ['Keep x = 3; negate y = -(-2) = 2 -> (3, 2).'],
        },
      ],
    },
    {
      id: 'ms_geo_u2', strand: 'geometry', activity: 'math_sec_geometry', zone: 2, zoneKey: 'builder',
      title: 'Interactive Rise/Run Slope Triangle (m = \u0394y/\u0394x)',
      standards: 'CCSS 8.EE.B.5 · 8.EE.B.6',
      focus: 'Use rise-over-run triangles on coordinate grids to calculate positive, negative, and fractional slopes.',
      workedModel: {
        heading: 'Worked Model: Rise Over Run Slope Triangle',
        problem: 'Find the slope between (1, 2) and (5, 10).',
        steps: [
          'Vertical Rise (\u0394y) = 10 - 2 = 8.',
          'Horizontal Run (\u0394x) = 5 - 1 = 4.',
          'Slope m = Rise / Run = 8 / 4 = 2.',
        ],
        tip: 'Rise goes on TOP (vertical y-change); Run goes on BOTTOM (horizontal x-change).',
      },
      microCheck: {
        prompt: 'Quick step check: If Rise = 6 and Run = 2, what is the slope m?',
        choices: ['3 (from 6 / 2)', '1/3 (from 2 / 6)', '8 (from 6 + 2)'],
        answer: '3 (from 6 / 2)',
        feedback: 'Slope is Rise divided by Run: 6 / 2 = 3.',
      },
      transferTemplate: 'slope_tri',
      items: [
        {
          id: 'ms_geo_u2_1', kind: 'slope_triangle', word: 'ms_geo_u2_pos',
          prompt: 'Use the slope triangle between (1, 1) and (3, 7). What is the slope m?',
          target: '3', answerKind: 'fraction',
          graph: { x1: 1, y1: 1, x2: 3, y2: 7, minX: 0, maxX: 6, minY: 0, maxY: 8 },
          diagChecks: [{ value: '1/3', code: 'diag_slope_inverted_run_rise', feedback: 'Slope is Rise/Run = (7-1)/(3-1) = 6/2 = 3, not Run/Rise (2/6).' }],
          hint: 'Rise = 7 - 1 = 6; Run = 3 - 1 = 2. Divide Rise \u00f7 Run.',
          solutionSteps: ['Rise = 7 - 1 = 6.', 'Run = 3 - 1 = 2.', 'm = 6 / 2 = 3.'],
        },
        {
          id: 'ms_geo_u2_2', kind: 'slope_triangle', word: 'ms_geo_u2_frac',
          prompt: 'Find the slope between (0, 2) and (4, 5) as a reduced fraction or decimal.',
          target: '3/4', acceptedAnswers: ['0.75'], answerKind: 'fraction',
          graph: { x1: 0, y1: 2, x2: 4, y2: 5, minX: 0, maxX: 6, minY: 0, maxY: 8 },
          diagChecks: [{ value: '4/3', code: 'diag_slope_inverted_run_rise', feedback: 'Put vertical Rise (3) on top and horizontal Run (4) on bottom: 3/4.' }],
          hint: 'Rise = 5 - 2 = 3; Run = 4 - 0 = 4.',
          solutionSteps: ['Rise = 3, Run = 4.', 'm = 3/4 (or 0.75).'],
        },
        {
          id: 'ms_geo_u2_3', kind: 'slope_triangle', word: 'ms_geo_u2_neg',
          prompt: 'Find the slope of the downward line through (1, 6) and (4, 0).',
          target: '-2', answerKind: 'fraction',
          graph: { x1: 1, y1: 6, x2: 4, y2: 0, minX: 0, maxX: 6, minY: 0, maxY: 8 },
          diagChecks: [{ value: '-1/2', code: 'diag_slope_inverted_run_rise', feedback: 'Rise is -6 and Run is 3, so m = -6/3 = -2 (not -3/6).' }],
          hint: 'Going from (1, 6) to (4, 0) drops 6 units (Rise = -6) across Run = 3.',
          solutionSteps: ['Rise = 0 - 6 = -6.', 'Run = 4 - 1 = 3.', 'm = -6 / 3 = -2.'],
        },
      ],
    },
    {
      id: 'ms_geo_u3', strand: 'geometry', activity: 'math_sec_geometry', zone: 2, zoneKey: 'builder',
      title: 'Slope-Intercept (y = mx + b) Table, Graph & Equation',
      standards: 'CCSS 8.F.B.4 · HSF-LE.A.2',
      focus: 'Connect rate of change (m) and starting value (b) across tables, graphs, and equations.',
      workedModel: {
        heading: 'Worked Model: Writing y = mx + b from a Table',
        problem: 'x: 0, 1, 2, 3 | y: 5, 8, 11, 14',
        steps: [
          'The y-intercept b is the y-value when x = 0: b = 5.',
          'Every time x increases by 1, y increases by 3: slope m = 3.',
          'Equation: y = 3x + 5.',
        ],
        tip: 'm = rate of change per +1 in x; b = starting value at x = 0.',
      },
      microCheck: {
        prompt: 'Quick step check: In y = 4x - 7, what is the y-intercept b?',
        choices: ['-7', '4', '7'],
        answer: '-7',
        feedback: 'The constant term including its sign is the y-intercept: b = -7.',
      },
      transferTemplate: 'slope_intercept',
      items: [
        {
          id: 'ms_geo_u3_1', kind: 'ratio_table', word: 'ms_geo_u3_tbl',
          prompt: 'Write the linear equation y = mx + b for the table below.',
          target: 'y = 2x + 3', acceptedAnswers: ['y=2x+3', 'y=3+2x'], answerKind: 'equation',
          table: { headers: ['x', 'y'], rows: [['0', '3'], ['1', '5'], ['2', '7'], ['3', '9']] },
          hint: 'At x = 0, y = 3 (so b = 3). Each +1 in x adds +2 to y (so m = 2).',
          solutionSteps: ['b = 3 (value at x = 0).', 'm = (5 - 3)/(1 - 0) = 2.', 'Equation: y = 2x + 3.'],
        },
        {
          id: 'ms_geo_u3_2', kind: 'constructed', word: 'ms_geo_u3_word',
          prompt: 'A bike rental charges $8 flat fee plus $3 per hour (y = 3x + 8). What is the total cost ($) for 5 hours?',
          target: '23', acceptedAnswers: ['$23'], answerKind: 'number',
          hint: 'Substitute x = 5 into y = 3(5) + 8.',
          solutionSteps: ['y = 3(5) + 8 = 15 + 8 = $23.'],
        },
        {
          id: 'ms_geo_u3_3', kind: 'slope_triangle', word: 'ms_geo_u3_b',
          prompt: 'A line with slope m = 2 passes through (2, 7). What is its y-intercept b?',
          target: '3', answerKind: 'number',
          graph: { x1: 0, y1: 3, x2: 2, y2: 7, minX: 0, maxX: 6, minY: 0, maxY: 8 },
          hint: 'Plug (2, 7) and m = 2 into y = mx + b: 7 = 2(2) + b.',
          solutionSteps: ['7 = 2(2) + b -> 7 = 4 + b.', 'b = 3.'],
        },
      ],
    },
    {
      id: 'ms_geo_u4', strand: 'geometry', activity: 'math_sec_geometry', zone: 1, zoneKey: 'bridge',
      title: 'Angle Relationships (Complementary, Supplementary & Triangles)',
      standards: 'CCSS 7.G.B.5 · 8.G.A.5',
      focus: 'Solve unknown angle measures using 90\u00b0, 180\u00b0, vertical angles, and triangle angle sums.',
      workedModel: {
        heading: 'Worked Model: Triangle Interior Angle Sum',
        problem: 'A triangle has angles 55\u00b0 and 72\u00b0. Find the third angle.',
        steps: [
          'Interior angles of every triangle sum to 180\u00b0.',
          'Add the known angles: 55 + 72 = 127\u00b0.',
          'Subtract from 180\u00b0: 180 - 127 = 53\u00b0.',
        ],
        tip: 'Complementary = 90\u00b0 (corner), Supplementary = 180\u00b0 (straight line), Triangle = 180\u00b0.',
      },
      microCheck: {
        prompt: 'Quick step check: Two angles form a straight line. What do they add up to?',
        choices: ['180\u00b0', '90\u00b0', '360\u00b0'],
        answer: '180\u00b0',
        feedback: 'Angles along a straight line are supplementary and sum to 180\u00b0.',
      },
      transferTemplate: 'angles_geo',
      items: [
        {
          id: 'ms_geo_u4_1', kind: 'geometry_visual', word: 'ms_geo_u4_supp',
          prompt: 'Two supplementary angles form a straight line. One measures 128\u00b0. Find the other angle (degrees).',
          target: '52', answerKind: 'number',
          geo: { shape: 'angle_line', a: '128\u00b0', b: 'x\u00b0' },
          hint: 'Subtract 128 from 180.',
          solutionSteps: ['180 - 128 = 52\u00b0.'],
        },
        {
          id: 'ms_geo_u4_2', kind: 'geometry_visual', word: 'ms_geo_u4_comp',
          prompt: 'Two complementary angles form a 90\u00b0 right angle. One measures 34\u00b0. Find the other angle (degrees).',
          target: '56', answerKind: 'number',
          geo: { shape: 'angle_right', a: '34\u00b0', b: 'x\u00b0' },
          hint: 'Subtract 34 from 90.',
          solutionSteps: ['90 - 34 = 56\u00b0.'],
        },
        {
          id: 'ms_geo_u4_3', kind: 'geometry_visual', word: 'ms_geo_u4_tri',
          prompt: 'A triangle has interior angles 48\u00b0 and 67\u00b0. Find the third angle (degrees).',
          target: '65', answerKind: 'number',
          geo: { shape: 'triangle_angles', a: '48\u00b0', b: '67\u00b0', c: 'x\u00b0' },
          hint: 'Add 48 + 67 = 115, then subtract from 180.',
          solutionSteps: ['48 + 67 = 115\u00b0.', '180 - 115 = 65\u00b0.'],
        },
      ],
    },
    {
      id: 'ms_geo_u5', strand: 'geometry', activity: 'math_sec_geometry', zone: 2, zoneKey: 'builder',
      title: 'Composite 2D Area, Perimeter & Circles',
      standards: 'CCSS 6.G.A.1 · 7.G.B.4',
      focus: 'Distinguish area from perimeter, decompose composite figures, and compute circle measurements.',
      workedModel: {
        heading: 'Worked Model: Area vs. Perimeter & Triangles',
        problem: 'Find the area of a triangle with base 10 cm and height 6 cm.',
        steps: [
          'Area measures square units inside; perimeter measures distance around.',
          'Triangle area = (1/2) \u00d7 base \u00d7 height = (1/2) \u00d7 10 \u00d7 6 = 30 sq cm.',
        ],
        tip: 'Area is inside (multiply dimensions); Perimeter is outside (add all side lengths).',
      },
      microCheck: {
        prompt: 'Quick step check: Which formula finds the AREA of a rectangle?',
        choices: ['length \u00d7 width', '2 \u00d7 length + 2 \u00d7 width', 'length + width'],
        answer: 'length \u00d7 width',
        feedback: 'Area = length \u00d7 width; 2L + 2W is perimeter.',
      },
      transferTemplate: 'area_2d',
      items: [
        {
          id: 'ms_geo_u5_1', kind: 'geometry_visual', word: 'ms_geo_u5_rect',
          prompt: 'Find the AREA of a rectangle that is 11 m long and 4 m wide (sq m).',
          target: '44', answerKind: 'number',
          geo: { shape: 'rect', w: '11 m', h: '4 m' },
          diagChecks: [{ value: '30', code: 'diag_area_perimeter_swap', feedback: '30 m is the perimeter (2\u00d711 + 2\u00d74). Area multiplies length \u00d7 width = 11 \u00d7 4 = 44 sq m.' }],
          hint: 'Area = length \u00d7 width = 11 \u00d7 4.',
          solutionSteps: ['Area = 11 \u00d7 4 = 44 sq m.'],
        },
        {
          id: 'ms_geo_u5_2', kind: 'geometry_visual', word: 'ms_geo_u5_tri',
          prompt: 'Find the AREA of a triangle with base 12 cm and height 7 cm (sq cm).',
          target: '42', answerKind: 'number',
          geo: { shape: 'triangle_area', base: '12 cm', height: '7 cm' },
          hint: 'Area = (1/2) \u00d7 base \u00d7 height = (1/2) \u00d7 12 \u00d7 7.',
          solutionSteps: ['(1/2) \u00d7 12 = 6.', '6 \u00d7 7 = 42 sq cm.'],
        },
        {
          id: 'ms_geo_u5_3', kind: 'geometry_visual', word: 'ms_geo_u5_circ',
          prompt: 'Use \u03c0 \u2248 3.14 to find the AREA of a circle with radius r = 5 in (sq in).',
          target: '78.5', answerKind: 'decimal',
          geo: { shape: 'circle', r: 'r = 5 in' },
          diagChecks: [{ value: '31.4', code: 'diag_area_perimeter_swap', feedback: '31.4 in is circumference (2\u03c0r). Circle area is \u03c0r\u00b2 = 3.14 \u00d7 25 = 78.5 sq in.' }],
          hint: 'Circle area = \u03c0 \u00d7 r\u00b2 = 3.14 \u00d7 5\u00b2 = 3.14 \u00d7 25.',
          solutionSteps: ['r\u00b2 = 5\u00b2 = 25.', '3.14 \u00d7 25 = 78.5 sq in.'],
        },
      ],
    },
    {
      id: 'ms_geo_u6', strand: 'geometry', activity: 'math_sec_geometry', zone: 2, zoneKey: 'builder',
      title: '3D Prism & Cylinder Volume and Surface Area',
      standards: 'CCSS 7.G.B.6 · 8.G.C.9',
      focus: 'Compute volume (Base area \u00d7 height) and total surface area for prisms and cylinders.',
      workedModel: {
        heading: 'Worked Model: Rectangular Prism Volume & Surface Area',
        problem: 'Box dimensions: L = 5 cm, W = 3 cm, H = 4 cm.',
        steps: [
          'Volume = L \u00d7 W \u00d7 H = 5 \u00d7 3 \u00d7 4 = 60 cubic cm.',
          'Surface Area = 2(LW + LH + WH) = 2(15 + 20 + 12) = 2(47) = 94 sq cm.',
        ],
        tip: 'Volume = Base area \u00d7 height (cubic units). Surface Area = sum of all outer faces (square units).',
      },
      microCheck: {
        prompt: 'Quick step check: How do you find the volume of ANY prism or cylinder?',
        choices: ['Area of the base \u00d7 height', 'Perimeter of the base \u00d7 height', 'Add length + width + height'],
        answer: 'Area of the base \u00d7 height',
        feedback: 'Volume stacks layers of the base area: V = B \u00d7 h.',
      },
      transferTemplate: 'volume_3d',
      items: [
        {
          id: 'ms_geo_u6_1', kind: 'geometry_visual', word: 'ms_geo_u6_vprism',
          prompt: 'Find the VOLUME of a rectangular prism measuring 6 cm by 4 cm by 5 cm (cubic cm).',
          target: '120', answerKind: 'number',
          geo: { shape: 'prism', l: '6 cm', w: '4 cm', h: '5 cm' },
          hint: 'Volume = length \u00d7 width \u00d7 height = 6 \u00d7 4 \u00d7 5.',
          solutionSteps: ['Base area = 6 \u00d7 4 = 24 sq cm.', 'Volume = 24 \u00d7 5 = 120 cubic cm.'],
        },
        {
          id: 'ms_geo_u6_2', kind: 'geometry_visual', word: 'ms_geo_u6_saprism',
          prompt: 'Find the total SURFACE AREA of a cube with edge length 4 in (sq in).',
          target: '96', answerKind: 'number',
          geo: { shape: 'prism', l: '4 in', w: '4 in', h: '4 in' },
          diagChecks: [{ value: '64', code: 'diag_area_perimeter_swap', feedback: '64 is the cube volume (4\u00b3). Surface area adds all 6 faces: 6 \u00d7 16 = 96 sq in.' }],
          hint: 'Each square face has area 4 \u00d7 4 = 16 sq in. A cube has 6 equal faces.',
          solutionSteps: ['One face = 4 \u00d7 4 = 16 sq in.', '6 faces = 6 \u00d7 16 = 96 sq in.'],
        },
        {
          id: 'ms_geo_u6_3', kind: 'geometry_visual', word: 'ms_geo_u6_vcyl',
          prompt: 'Use \u03c0 \u2248 3.14 to find the VOLUME of a cylinder with radius 2 cm and height 10 cm (cubic cm).',
          target: '125.6', answerKind: 'decimal',
          geo: { shape: 'cylinder', r: 'r = 2 cm', h: 'h = 10 cm' },
          hint: 'V = \u03c0r\u00b2h = 3.14 \u00d7 2\u00b2 \u00d7 10 = 3.14 \u00d7 4 \u00d7 10.',
          solutionSteps: ['Base area = 3.14 \u00d7 4 = 12.56.', 'Volume = 12.56 \u00d7 10 = 125.6 cubic cm.'],
        },
      ],
    },
    {
      id: 'ms_geo_u7', strand: 'geometry', activity: 'math_sec_geometry', zone: 3, zoneKey: 'stretch',
      title: 'Pythagorean Theorem Visual Right-Triangle Solver',
      standards: 'CCSS 8.G.B.7 · HSG-SRT.C.8',
      focus: 'Solve for the hypotenuse or a missing leg in right triangles using a\u00b2 + b\u00b2 = c\u00b2.',
      workedModel: {
        heading: 'Worked Model: Missing Hypotenuse & Missing Leg',
        problem: 'Right triangle with legs 3 and 4. Find hypotenuse c.',
        steps: [
          'Square both legs: 3\u00b2 = 9 and 4\u00b2 = 16.',
          'Add: 9 + 16 = 25 = c\u00b2.',
          'Take the square root: c = 5.',
        ],
        tip: 'c is ALWAYS the longest side opposite the 90\u00b0 right angle. Subtract to find a missing leg.',
      },
      microCheck: {
        prompt: 'Quick step check: To find a missing LEG b when you know leg a and hypotenuse c, what do you compute?',
        choices: ['b\u00b2 = c\u00b2 - a\u00b2', 'b\u00b2 = c\u00b2 + a\u00b2', 'b = c - a'],
        answer: 'b\u00b2 = c\u00b2 - a\u00b2',
        feedback: 'Subtract the known leg squared from the hypotenuse squared, then take the square root.',
      },
      transferTemplate: 'pythagorean',
      items: [
        {
          id: 'ms_geo_u7_1', kind: 'geometry_visual', word: 'ms_geo_u7_hyp1',
          prompt: 'A right triangle has legs a = 5 and b = 12. Find hypotenuse c.',
          target: '13', answerKind: 'number',
          geo: { shape: 'pythagorean', a: '5', b: '12', c: 'c = ?' },
          hint: '5\u00b2 + 12\u00b2 = 25 + 144 = 169. What number squared equals 169?',
          solutionSteps: ['5\u00b2 + 12\u00b2 = 25 + 144 = 169.', 'c = \u221a169 = 13.'],
        },
        {
          id: 'ms_geo_u7_2', kind: 'geometry_visual', word: 'ms_geo_u7_leg',
          prompt: 'A right triangle has hypotenuse c = 10 and leg a = 6. Find the missing leg b.',
          target: '8', answerKind: 'number',
          geo: { shape: 'pythagorean', a: '6', b: 'b = ?', c: '10' },
          hint: 'Subtract squares: b\u00b2 = 10\u00b2 - 6\u00b2 = 100 - 36 = 64.',
          solutionSteps: ['b\u00b2 = 100 - 36 = 64.', 'b = \u221a64 = 8.'],
        },
        {
          id: 'ms_geo_u7_3', kind: 'geometry_visual', word: 'ms_geo_u7_hyp2',
          prompt: 'A ladder leans 9 ft up a wall with its base 12 ft from the wall. How long is the ladder (ft)?',
          target: '15', answerKind: 'number',
          geo: { shape: 'pythagorean', a: '9 ft', b: '12 ft', c: 'c = ?' },
          hint: '9\u00b2 + 12\u00b2 = 81 + 144 = 225.',
          solutionSteps: ['81 + 144 = 225.', 'c = \u221a225 = 15 ft.'],
        },
      ],
    },
    {
      id: 'ms_geo_u8', strand: 'geometry', activity: 'math_sec_geometry', zone: 3, zoneKey: 'stretch',
      title: 'Interactive Dot-Plot & Box-Plot (Mean, Median, IQR & Outliers)',
      standards: 'CCSS 6.SP.B.5 · HSS-ID.A.1-3',
      focus: 'Sort data sets, interpret dot-plots and box-plots, and compute mean, median, and interquartile range.',
      workedModel: {
        heading: 'Worked Model: Median & IQR from an Unsorted List',
        problem: 'Data: 12, 4, 18, 8, 10',
        steps: [
          'FIRST sort from least to greatest: 4, 8, 10, 12, 18.',
          'Median is the middle value: 10.',
          'Q1 = median of lower half (4, 8) = 6; Q3 = median of upper half (12, 18) = 15; IQR = 15 - 6 = 9.',
        ],
        tip: 'ALWAYS sort the data from least to greatest before finding the median or quartiles.',
      },
      microCheck: {
        prompt: 'Quick step check: What must you do FIRST before finding the median of 15, 7, 19, 9, 11?',
        choices: ['Sort the numbers least to greatest', 'Pick 19 because it is in the middle', 'Add all numbers and divide by 5'],
        answer: 'Sort the numbers least to greatest',
        feedback: 'Sorting gives 7, 9, 11, 15, 19, revealing that the true median is 11 (not 19).',
      },
      transferTemplate: 'data_plot',
      items: [
        {
          id: 'ms_geo_u8_1', kind: 'data_plot', word: 'ms_geo_u8_med',
          prompt: 'Find the MEDIAN of the quiz scores: 19, 12, 24, 15, 17.',
          target: '17', answerKind: 'number',
          plot: { values: [12, 15, 17, 19, 24], rawOrder: [19, 12, 24, 15, 17], showBox: false },
          diagChecks: [{ value: '24', code: 'diag_median_unsorted', feedback: '24 was in the middle before sorting. Sort first: 12, 15, 17, 19, 24 -> median is 17.' }],
          hint: 'Sort the 5 scores from least to greatest first, then take the 3rd value.',
          solutionSteps: ['Sort: 12, 15, 17, 19, 24.', 'Middle value = 17.'],
        },
        {
          id: 'ms_geo_u8_2', kind: 'data_plot', word: 'ms_geo_u8_iqr',
          prompt: 'Use the box-plot for {4, 6, 8, 10, 12, 14, 16}. What is the Interquartile Range (IQR = Q3 - Q1)?',
          target: '8', answerKind: 'number',
          plot: { values: [4, 6, 8, 10, 12, 14, 16], showBox: true, min: 4, q1: 6, med: 10, q3: 14, max: 16 },
          hint: 'Read Q1 = 6 and Q3 = 14 from the box edges, then subtract Q3 - Q1.',
          solutionSteps: ['Lower half (4, 6, 8) -> Q1 = 6.', 'Upper half (12, 14, 16) -> Q3 = 14.', 'IQR = 14 - 6 = 8.'],
        },
        {
          id: 'ms_geo_u8_3', kind: 'data_plot', word: 'ms_geo_u8_mean',
          prompt: 'Find the MEAN of the data set: 8, 10, 12, 14, 16.',
          target: '12', answerKind: 'number',
          plot: { values: [8, 10, 12, 14, 16], showBox: false },
          hint: 'Add all 5 values (60) and divide by 5.',
          solutionSteps: ['Sum = 8 + 10 + 12 + 14 + 16 = 60.', 'Mean = 60 \u00f7 5 = 12.'],
        },
      ],
    },
    {
      id: 'ms_geo_u9', strand: 'geometry', activity: 'math_sec_geometry', zone: 3, zoneKey: 'stretch', hsLevel: true,
      title: 'Similarity & Right-Triangle Trigonometry (sin / cos / tan) (HS 9\u201312)',
      standards: 'CCSS HSG-SRT.A.2 \u00b7 HSG-SRT.C.6',
      focus: 'Scale similar figures proportionally and compute sine, cosine, and tangent ratios in right triangles.',
      workedModel: {
        heading: 'Worked Model: SOH-CAH-TOA Right-Triangle Ratios',
        problem: 'In a 3-4-5 right triangle, find sin(\u03b8) and tan(\u03b8) for the angle opposite side 3.',
        steps: [
          'Label sides relative to \u03b8: Opposite = 3, Adjacent = 4, Hypotenuse = 5.',
          'sin(\u03b8) = Opposite / Hypotenuse = 3/5.',
          'tan(\u03b8) = Opposite / Adjacent = 3/4.',
        ],
        tip: 'Always identify the hypotenuse (across from the 90\u00b0 angle) first, then label Opposite and Adjacent relative to \u03b8.',
      },
      microCheck: {
        prompt: 'Quick step check: Which ratio defines sin(\u03b8) in a right triangle?',
        choices: ['Opposite / Hypotenuse', 'Adjacent / Hypotenuse', 'Opposite / Adjacent'],
        answer: 'Opposite / Hypotenuse',
        feedback: 'SOH: Sine = Opposite / Hypotenuse.',
      },
      transferTemplate: 'similarity_trig',
      hsVisual: { kind: 'trig_triangle', opp: 'Opp = 6', adj: 'Adj = 8', hyp: 'Hyp = 10', caption: 'Right-Triangle Trig \u00b7 SOH-CAH-TOA' },
      items: [
        {
          id: 'ms_geo_u9_1', kind: 'constructed', word: 'ms_geo_u9_sim',
          prompt: 'Two similar triangles have scale factor 3:5. If the shorter base is 9 cm, find the corresponding base (cm).',
          target: '15', answerKind: 'number',
          hsVisual: { kind: 'trig_triangle', opp: 'Scale 3 : 5', adj: 'Base 9 cm \u2192 ?', hyp: 'Similar \u25b3', caption: 'Similar Right Triangles (Scale Factor 3:5)' },
          diagChecks: [{ value: '11', code: 'diag_additive_equiv', feedback: 'Scale similar figures by multiplying (9 \u00d7 5/3 = 15), not by adding 2.' }],
          hint: 'Set up the proportion 3/5 = 9/x and multiply 9 by 5/3.',
          solutionSteps: ['3 / 5 = 9 / x.', '3x = 45 -> x = 15 cm.'],
        },
        {
          id: 'ms_geo_u9_2', kind: 'constructed', word: 'ms_geo_u9_sin',
          prompt: 'In the right triangle (opposite = 6, adjacent = 8, hypotenuse = 10), write sin(\u03b8) as a reduced fraction.',
          target: '3/5', answerKind: 'fraction',
          hsVisual: { kind: 'trig_triangle', opp: 'Opp = 6', adj: 'Adj = 8', hyp: 'Hyp = 10', caption: 'Find sin(\u03b8) = Opp / Hyp' },
          diagChecks: [{ value: '4/5', code: 'diag_wrong_quantity', feedback: '4/5 is cos(\u03b8) = adj/hyp. Use opposite/hypotenuse = 6/10 = 3/5 for sin(\u03b8).' }],
          hint: 'sin(\u03b8) = opposite / hypotenuse = 6/10, then reduce to lowest terms.',
          solutionSteps: ['sin(\u03b8) = 6 / 10.', 'Divide numerator and denominator by 2: 3/5.'],
        },
        {
          id: 'ms_geo_u9_3', kind: 'constructed', word: 'ms_geo_u9_tan',
          prompt: 'In the right triangle (opposite = 5, adjacent = 12, hypotenuse = 13), write tan(\u03b8) as a fraction.',
          target: '5/12', answerKind: 'fraction',
          hsVisual: { kind: 'trig_triangle', opp: 'Opp = 5', adj: 'Adj = 12', hyp: 'Hyp = 13', caption: 'Find tan(\u03b8) = Opp / Adj' },
          diagChecks: [{ value: '12/5', code: 'diag_slope_inverted_run_rise', feedback: 'tan(\u03b8) = opposite / adjacent (5/12), not adjacent / opposite.' }],
          hint: 'TOA: tan(\u03b8) = opposite / adjacent.',
          solutionSteps: ['tan(\u03b8) = opposite / adjacent = 5/12.'],
        },
      ],
    },
    {
      id: 'ms_geo_u10', strand: 'geometry', activity: 'math_sec_geometry', zone: 3, zoneKey: 'stretch', hsLevel: true,
      title: 'Circles, 3D Volume & Two-Way / Spread Data (HS 9\u201312)',
      standards: 'CCSS HSG-GMD.A.3 \u00b7 HSS-ID.B.5',
      focus: 'Apply circle area and cylinder volume formulas and compute conditional relative frequencies from two-way tables.',
      workedModel: {
        heading: 'Worked Model: Cylinder Volume & Two-Way Tables',
        problem: 'Find the volume of a cylinder (r = 2 cm, h = 5 cm, \u03c0 \u2248 3.14) and conditional percent (12 of 30).',
        steps: [
          'Base area = \u03c0r\u00b2 = 3.14 \u00d7 2\u00b2 = 12.56 sq cm.',
          'Multiply base area by height: V = 12.56 \u00d7 5 = 62.8 cubic cm.',
          'Conditional percent: 12 \u00f7 30 = 0.40 = 40%.',
        ],
        tip: 'Square the radius BEFORE multiplying by \u03c0; in two-way tables, divide by the row or column total named in the question.',
      },
      microCheck: {
        prompt: 'Quick step check: What is the base area formula for a cylinder of radius r?',
        choices: ['\u03c0r\u00b2', '2\u03c0r', 'r \u00d7 h'],
        answer: '\u03c0r\u00b2',
        feedback: 'The circular base has area \u03c0r\u00b2, and cylinder volume multiplies base area by height h (\u03c0r\u00b2h).',
      },
      transferTemplate: 'circles_vol_twoway',
      hsVisual: { kind: 'solid_3d', shape: 'cylinder', r: 'r = 3 cm', h: 'h = 10 cm', caption: '3D Cylinder \u00b7 V = \u03c0r\u00b2h' },
      items: [
        {
          id: 'ms_geo_u10_1', kind: 'geometry_visual', word: 'ms_geo_u10_circ',
          prompt: 'A circle has radius r = 6 cm. Using \u03c0 \u2248 3.14, find its area (sq cm).',
          target: '113.04', acceptedAnswers: ['36\u03c0', '36pi'], answerKind: 'decimal',
          geo: { shape: 'circle', r: 'r = 6 cm' },
          hsVisual: { kind: 'solid_3d', shape: 'circle', r: 'r = 6 cm', caption: 'Circle \u00b7 Area = \u03c0r\u00b2' },
          diagChecks: [{ value: '37.68', code: 'diag_area_perimeter_swap', feedback: '37.68 is circumference (2\u03c0r). For area, use \u03c0r\u00b2 = 3.14 \u00d7 36 = 113.04.' }],
          hint: 'Area = \u03c0 \u00d7 r\u00b2 = 3.14 \u00d7 6\u00b2 = 3.14 \u00d7 36.',
          solutionSteps: ['r\u00b2 = 6 \u00d7 6 = 36.', 'Area = 3.14 \u00d7 36 = 113.04 sq cm.'],
        },
        {
          id: 'ms_geo_u10_2', kind: 'geometry_visual', word: 'ms_geo_u10_cyl',
          prompt: 'A cylinder has radius r = 3 cm and height h = 10 cm. Using \u03c0 \u2248 3.14, find its volume (cubic cm).',
          target: '282.6', acceptedAnswers: ['282.60', '90\u03c0', '90pi'], answerKind: 'decimal',
          geo: { shape: 'cylinder', r: 'r = 3 cm', h: 'h = 10 cm' },
          hsVisual: { kind: 'solid_3d', shape: 'cylinder', r: 'r = 3 cm', h: 'h = 10 cm', caption: '3D Cylinder \u00b7 V = \u03c0r\u00b2h' },
          diagChecks: [{ value: '188.4', code: 'diag_add_not_mul', feedback: 'Square r first (3\u00b2 = 9, not 2 \u00d7 3 = 6): V = 3.14 \u00d7 9 \u00d7 10 = 282.6.' }],
          hint: 'Volume = \u03c0r\u00b2h = 3.14 \u00d7 3\u00b2 \u00d7 10.',
          solutionSteps: ['Base area = 3.14 \u00d7 9 = 28.26.', 'Volume = 28.26 \u00d7 10 = 282.6 cubic cm.'],
        },
        {
          id: 'ms_geo_u10_3', kind: 'ratio_table', word: 'ms_geo_u10_twoway',
          prompt: 'In the two-way survey table, 18 of 40 ninth graders prefer morning study. What percent of ninth graders prefer morning study (%)?',
          target: '45', acceptedAnswers: ['45%'], answerKind: 'number',
          table: { headers: ['Group', 'Morning', 'Evening', 'Total'], rows: [['9th Grade', '18', '22', '40'], ['10th Grade', '24', '16', '40']] },
          diagChecks: [{ value: '22.5', code: 'diag_pct_base', feedback: 'Divide by the 9th-grade row total (40), not the grand total (80): 18 \u00f7 40 = 45%.' }],
          hint: 'Divide 18 by the 9th-grade row total (40) and convert to a percent.',
          solutionSteps: ['18 \u00f7 40 = 0.45.', '0.45 = 45%.'],
        },
      ],
    },
    {
      id: 'ms_geo_u11', strand: 'geometry', activity: 'math_sec_geometry', zone: 3, zoneKey: 'stretch', hsLevel: true, capstone: true,
      title: 'Normal Distribution, Z-Scores & Conditional Probability (Statistics Capstone)',
      standards: 'CCSS HSS-ID.A.4 \u00b7 HSS-CP.A.3 \u00b7 HSS-CP.B.6',
      focus: 'Compute z-scores z = (x \u2212 \u03bc) / \u03c3, apply the 68\u201395\u201399.7% Empirical Rule, and calculate conditional probabilities P(A | B).',
      workedModel: {
        heading: 'Worked Model: Z-Scores & the 68\u201395\u201399.7% Normal Curve',
        problem: 'Test scores are normally distributed with \u03bc = 75 and \u03c3 = 5. Find the z-score for x = 85.',
        steps: [
          'Subtract the mean: x \u2212 \u03bc = 85 \u2212 75 = 10.',
          'Divide by standard deviation: z = 10 / 5 = 2 (2 standard deviations above the mean).',
        ],
        tip: 'Positive z-scores sit above the mean \u03bc; negative z-scores sit below \u03bc.',
      },
      microCheck: {
        prompt: 'Quick step check: By the Empirical Rule, about what percent of normal data falls within \u00b11 standard deviation of the mean?',
        choices: ['68%', '95%', '50%'],
        answer: '68%',
        feedback: 'The 68\u201395\u201399.7% rule gives 68% within \u00b11\u03c3, 95% within \u00b12\u03c3, and 99.7% within \u00b13\u03c3.',
      },
      transferTemplate: 'normal_zscore_prob',
      hsVisual: { kind: 'normal_curve', caption: 'Normal Distribution \u00b7 68\u201395\u201399.7% Empirical Rule', subLabel: 'z = (x \u2212 \u03bc) / \u03c3' },
      items: [
        {
          id: 'ms_geo_u11_1', kind: 'constructed', word: 'ms_geo_u11_zscore',
          prompt: 'Scores follow a normal distribution with mean \u03bc = 80 and standard deviation \u03c3 = 6. What is the z-score for x = 92?',
          target: '2', answerKind: 'number',
          hsVisual: { kind: 'normal_curve', caption: 'Normal Curve \u00b7 \u03bc = 80, \u03c3 = 6', subLabel: 'Find z = (92 \u2212 80) / 6' },
          diagChecks: [{ value: '-2', code: 'diag_sign_error', feedback: '92 is ABOVE the mean 80, so z = (92 - 80)/6 = +2 (positive).' }],
          hint: 'Use z = (x - \u03bc) / \u03c3 = (92 - 80) / 6.',
          solutionSteps: ['92 \u2212 80 = 12.', 'z = 12 / 6 = 2.'],
        },
        {
          id: 'ms_geo_u11_2', kind: 'constructed', word: 'ms_geo_u11_emp',
          prompt: 'Heights are normally distributed with \u03bc = 65 in and \u03c3 = 3 in. Using the 68\u201395\u201399.7% rule, about what percent fall between 62 in and 68 in (%)?',
          target: '68', acceptedAnswers: ['68%'], answerKind: 'number',
          hsVisual: { kind: 'normal_curve', caption: 'Empirical Rule \u00b7 \u03bc = 65, \u03c3 = 3', subLabel: '62 = \u03bc \u2212 1\u03c3   \u00b7   68 = \u03bc + 1\u03c3' },
          diagChecks: [{ value: '95', code: 'diag_wrong_quantity', feedback: '62 to 68 is \u00b11 standard deviation (65 \u00b1 3), which captures 68% (95% is \u00b12\u03c3).' }],
          hint: '62 is 1 SD below 65 and 68 is 1 SD above 65 -> \u00b11\u03c3 band.',
          solutionSteps: ['65 \u2212 3 = 62 and 65 + 3 = 68 (\u00b11\u03c3).', 'By the Empirical Rule, about 68% of data lies within \u00b11\u03c3.'],
        },
        {
          id: 'ms_geo_u11_3', kind: 'constructed', word: 'ms_geo_u11_cond',
          prompt: 'In a class of 30 students, 12 play soccer and 8 of those soccer players also play basketball. Find P(Basketball | Soccer) as a reduced fraction.',
          target: '2/3', answerKind: 'fraction',
          hsVisual: { kind: 'normal_curve', caption: 'Conditional Probability \u00b7 P(A | B) = P(A \u2229 B) / P(B)', subLabel: 'Given Soccer (12 total), 8 also play Basketball' },
          diagChecks: [{ value: '4/15', code: 'diag_pct_base', feedback: 'Divide by the GIVEN group (12 soccer players), not all 30 students: 8/12 = 2/3.' }],
          hint: 'Restrict the denominator to the 12 soccer players: 8 / 12, then reduce.',
          solutionSteps: ['P(Basketball | Soccer) = 8 / 12.', 'Reduce by 4: 2/3.'],
        },
      ],
    },
  ];

  // ===========================================================================
  // Wave 6: Deterministic Parallel Form B across all 24 units (72 items).
  // Guaranteed disjoint numbers & disjoint answers from Form A; Form A UNITS
  // and allBuiltInPrompts() remain 100% byte-identical for 438/438 audio clips.
  // ===========================================================================
  var FORM_B_UNITS = {
    ms_rat_u1: {
      workedModel: {
        heading: 'Worked Model: Combining Signed Integers on an Open Number Line',
        problem: 'Evaluate -6 + 10 and 2 - (-5)',
        steps: [
          'For -6 + 10, start at -6 and hop +6 to reach 0, then hop +4 more to land at +4.',
          'For 2 - (-5), subtracting a negative adds the opposite: 2 + 5 = 7.',
        ],
        tip: 'Pair each +1 and -1 chip as a zero pair; remaining chips give the sum.',
      },
      items: [
        {
          id: 'ms_rat_u1_1_b', kind: 'number_line_signed', word: 'ms_rat_u1_sum_b',
          prompt: 'Evaluate -9 + 15 using the open number line.',
          target: '6', acceptedAnswers: ['+6'], answerKind: 'number',
          nl: { min: -10, max: 10, start: -9, jump: 15, label: 'Start at -9, jump +15' },
          diagChecks: [{ value: '-24', code: 'diag_sign_error', feedback: 'Adding +15 moves RIGHT toward positive numbers: -9 + 9 = 0, then +6 more = 6.' }],
          hint: 'Start at -9. Hop +9 to reach 0, then hop +6 more.',
          solutionSteps: ['Start at -9 on the number line.', 'Hop +9 right to reach 0.', 'Hop +6 more to land on 6.'],
        },
        {
          id: 'ms_rat_u1_2_b', kind: 'number_line_signed', word: 'ms_rat_u1_subneg_b',
          prompt: 'Evaluate -4 - (-11).',
          target: '7', acceptedAnswers: ['+7'], answerKind: 'number',
          nl: { min: -10, max: 10, start: -4, jump: 11, label: 'Start at -4, add +11' },
          diagChecks: [{ value: '-15', code: 'diag_sign_error', feedback: 'Subtracting -11 adds +11: -4 + 11 = 7.' }],
          hint: 'Rewrite -4 - (-11) as -4 + 11.',
          solutionSteps: ['Rewrite subtracting a negative as adding: -4 + 11.', 'Hop +4 to 0, then +7 more to reach 7.'],
        },
        {
          id: 'ms_rat_u1_3_b', kind: 'number_line_signed', word: 'ms_rat_u1_temp_b',
          prompt: 'The temperature was -6\u00b0C at dusk and dropped 8\u00b0C overnight. What was the new temperature (\u00b0C)?',
          target: '-14', answerKind: 'number',
          nl: { min: -16, max: 4, start: -6, jump: -8, label: 'Start at -6, drop -8' },
          diagChecks: [{ value: '2', code: 'diag_sign_error', feedback: 'Dropping 8 degrees moves LEFT from -6 to -14.' }],
          hint: 'Dropping 8 degrees means -6 - 8 (move 8 units left from -6).',
          solutionSteps: ['Start at -6.', 'Move 8 units left: -6 - 8 = -14\u00b0C.'],
        },
      ],
    },
    ms_rat_u2: {
      items: [
        { id: 'ms_rat_u2_1_b', kind: 'constructed', word: 'ms_rat_u2_mul1_b', prompt: 'Evaluate (-8) \u00d7 7.', target: '-56', answerKind: 'number', diagChecks: [{ value: '56', code: 'diag_sign_error', feedback: 'A negative times a positive gives a negative product: -56.' }], hint: '8 \u00d7 7 = 56, and opposite signs give a negative product.', solutionSteps: ['8 \u00d7 7 = 56.', 'Opposite signs -> -56.'] },
        { id: 'ms_rat_u2_2_b', kind: 'constructed', word: 'ms_rat_u2_mul2_b', prompt: 'Evaluate (-9) \u00d7 (-6).', target: '54', acceptedAnswers: ['+54'], answerKind: 'number', diagChecks: [{ value: '-54', code: 'diag_sign_error', feedback: 'Two negatives multiply to a positive: +54.' }], hint: '9 \u00d7 6 = 54, and same signs give a positive product.', solutionSteps: ['9 \u00d7 6 = 54.', 'Same signs -> +54.'] },
        { id: 'ms_rat_u2_3_b', kind: 'constructed', word: 'ms_rat_u2_div_b', prompt: 'Evaluate (-63) \u00f7 (-7).', target: '9', acceptedAnswers: ['+9'], answerKind: 'number', diagChecks: [{ value: '-9', code: 'diag_sign_error', feedback: 'Dividing a negative by a negative gives a positive quotient: 9.' }], hint: '63 \u00f7 7 = 9, and same signs give a positive quotient.', solutionSteps: ['63 \u00f7 7 = 9.', 'Same signs -> +9.'] },
      ],
    },
    ms_rat_u3: {
      items: [
        { id: 'ms_rat_u3_1_b', kind: 'constructed', word: 'ms_rat_u3_dec_b', prompt: 'Write 5/8 as a decimal.', target: '0.625', acceptedAnswers: ['.625'], answerKind: 'decimal', hint: 'Divide 5 by 8 (or multiply 0.125 \u00d7 5).', solutionSteps: ['1/8 = 0.125.', '5 \u00d7 0.125 = 0.625.'] },
        { id: 'ms_rat_u3_2_b', kind: 'constructed', word: 'ms_rat_u3_frac_b', prompt: 'Write 45% as a simplified fraction.', target: '9/20', answerKind: 'fraction', hint: 'Write 45/100 and divide numerator and denominator by 5.', solutionSteps: ['45% = 45/100.', 'Divide by 5: 9/20.'] },
        { id: 'ms_rat_u3_3_b', kind: 'ratio_table', word: 'ms_rat_u3_tbl_b', prompt: 'Complete the missing percent in the Fraction-Percent table for 3/5.', target: '60', acceptedAnswers: ['60%'], answerKind: 'number', table: { headers: ['Fraction', 'Decimal', 'Percent (%)'], rows: [['1/5', '0.20', '20'], ['2/5', '0.40', '40'], ['3/5', '0.60', '?']] }, hint: 'Multiply 0.60 by 100 to convert to percent.', solutionSteps: ['3/5 = 60/100 = 0.60.', '0.60 = 60%.'] },
      ],
    },
    ms_rat_u4: {
      items: [
        { id: 'ms_rat_u4_1_b', kind: 'constructed', word: 'ms_rat_u4_sub_b', prompt: 'Compute 5/8 - 1/6. Give your answer as a reduced fraction.', target: '11/24', answerKind: 'fraction', diagChecks: [{ value: '2', code: 'diag_frac_add_den', feedback: 'Use common denominator 24: 15/24 - 4/24 = 11/24.' }], hint: 'Use common denominator 24: 5/8 = 15/24 and 1/6 = 4/24.', solutionSteps: ['5/8 = 15/24 and 1/6 = 4/24.', '15/24 - 4/24 = 11/24.'] },
        { id: 'ms_rat_u4_2_b', kind: 'constructed', word: 'ms_rat_u4_signed_b', prompt: 'Compute -5/6 + 1/3. Give your answer as a reduced fraction or decimal.', target: '-1/2', acceptedAnswers: ['-0.5', '-3/6'], answerKind: 'fraction', hint: 'Rewrite 1/3 as 2/6, then compute -5/6 + 2/6 = -3/6.', solutionSteps: ['-5/6 + 2/6 = -3/6.', 'Simplify -3/6 to -1/2.'] },
        { id: 'ms_rat_u4_3_b', kind: 'constructed', word: 'ms_rat_u4_mixed_b', prompt: 'Compute 2 1/4 - 5/8. Give your answer as a mixed number or reduced fraction.', target: '13/8', acceptedAnswers: ['1 5/8', '1.625'], answerKind: 'fraction', hint: 'Rewrite 2 1/4 = 9/4 = 18/8, then subtract 5/8.', solutionSteps: ['2 1/4 = 18/8.', '18/8 - 5/8 = 13/8 = 1 5/8.'] },
      ],
    },
    ms_rat_u5: {
      items: [
        { id: 'ms_rat_u5_1_b', kind: 'constructed', word: 'ms_rat_u5_mul_b', prompt: 'Compute (-2/3) \u00d7 (9/10). Give your answer as a reduced fraction.', target: '-3/5', acceptedAnswers: ['-0.6'], answerKind: 'fraction', hint: 'Multiply (-2 \u00d7 9)/(3 \u00d7 10) = -18/30, then simplify by dividing by 6.', solutionSteps: ['(-2 \u00d7 9)/(3 \u00d7 10) = -18/30.', 'Divide by 6: -3/5.'] },
        { id: 'ms_rat_u5_2_b', kind: 'constructed', word: 'ms_rat_u5_div_b', prompt: 'Compute (-3/4) \u00f7 (-9/8). Give your answer as a reduced fraction.', target: '2/3', answerKind: 'fraction', hint: 'Multiply by the reciprocal: (-3/4) \u00d7 (-8/9) = 24/36.', solutionSteps: ['(-3/4) \u00d7 (-8/9) = 24/36.', 'Divide by 12: 2/3.'] },
        { id: 'ms_rat_u5_3_b', kind: 'constructed', word: 'ms_rat_u5_dec_b', prompt: 'Compute (-2.5) \u00d7 0.3.', target: '-0.75', acceptedAnswers: ['-.75', '-3/4'], answerKind: 'decimal', hint: '25 \u00d7 3 = 75 with 2 decimal places and opposite signs -> -0.75.', solutionSteps: ['2.5 \u00d7 0.3 = 0.75.', 'Opposite signs -> -0.75.'] },
      ],
    },
    ms_rat_u6: {
      items: [
        {
          id: 'ms_rat_u6_1_b', kind: 'order_ops', word: 'ms_rat_u6_ooo1_b',
          prompt: 'Evaluate step by step: 28 - 4 \u00d7 5',
          target: '8', answerKind: 'number',
          orderOps: {
            expression: '28 - 4 \u00d7 5',
            firstChoices: [
              { label: '4 \u00d7 5 (multiply first)', correct: true },
              { label: '28 - 4 (subtract left to right)', correct: false, diag: 'diag_order_ops_ltr', why: 'Multiply before subtracting: evaluate 4 \u00d7 5 first.' },
            ],
            midPrompt: 'What is 4 \u00d7 5?',
            midAnswer: '20',
            afterLine: '28 - 20',
          },
          diagChecks: [{ value: '120', code: 'diag_order_ops_ltr', feedback: '120 comes from (28 - 4) \u00d7 5. Multiply first: 28 - 20 = 8.' }],
          hint: 'Multiply 4 \u00d7 5 = 20 first, then compute 28 - 20.',
          solutionSteps: ['4 \u00d7 5 = 20.', '28 - 20 = 8.'],
        },
        {
          id: 'ms_rat_u6_2_b', kind: 'order_ops', word: 'ms_rat_u6_ooo2_b',
          prompt: 'Evaluate step by step: 36 - 24 \u00f7 6 \u00d7 3',
          target: '24', answerKind: 'number',
          orderOps: {
            expression: '36 - 24 \u00f7 6 \u00d7 3',
            firstChoices: [
              { label: '24 \u00f7 6 (divide/multiply left to right)', correct: true },
              { label: '6 \u00d7 3 (multiply before divide)', correct: false, diag: 'diag_order_ops_ltr', why: 'Division and multiplication have equal priority — go left to right: 24 \u00f7 6 first.' },
              { label: '36 - 24 (subtract first)', correct: false, diag: 'diag_order_ops_ltr', why: 'Evaluate division and multiplication before subtraction.' },
            ],
            midPrompt: 'What is 24 \u00f7 6?',
            midAnswer: '4',
            afterLine: '36 - 4 \u00d7 3 = 36 - 12',
          },
          hint: 'Evaluate 24 \u00f7 6 = 4, then 4 \u00d7 3 = 12, then 36 - 12 = 24.',
          solutionSteps: ['24 \u00f7 6 = 4.', '4 \u00d7 3 = 12.', '36 - 12 = 24.'],
        },
        {
          id: 'ms_rat_u6_3_b', kind: 'order_ops', word: 'ms_rat_u6_ooo3_b',
          prompt: 'Evaluate step by step: 3 \u00d7 (6 - 2)\u00b2 + 5',
          target: '53', answerKind: 'number',
          orderOps: {
            expression: '3 \u00d7 (6 - 2)\u00b2 + 5',
            firstChoices: [
              { label: '(6 - 2) inside parentheses', correct: true },
              { label: '3 \u00d7 6 before parentheses', correct: false, diag: 'diag_order_ops_ltr', why: 'Evaluate inside grouping parentheses first.' },
            ],
            midPrompt: 'What is 6 - 2?',
            midAnswer: '4',
            afterLine: '3 \u00d7 4\u00b2 + 5 = 3 \u00d7 16 + 5',
          },
          hint: 'Parentheses: 6 - 2 = 4. Exponent: 4\u00b2 = 16. Multiply: 3 \u00d7 16 = 48. Add 5.',
          solutionSteps: ['6 - 2 = 4.', '4\u00b2 = 16.', '3 \u00d7 16 + 5 = 48 + 5 = 53.'],
        },
      ],
    },
    ms_rat_u7: {
      items: [
        { id: 'ms_rat_u7_1_b', kind: 'constructed', word: 'ms_rat_u7_pct1_b', prompt: 'Find 15% of 60.', target: '9', answerKind: 'number', hint: '10% of 60 is 6 and 5% of 60 is 3; 6 + 3 = 9.', solutionSteps: ['10% of 60 = 6.', '5% of 60 = 3.', '6 + 3 = 9.'] },
        { id: 'ms_rat_u7_2_b', kind: 'constructed', word: 'ms_rat_u7_pct2_b', prompt: 'Find 40% of 120.', target: '48', answerKind: 'number', hint: '10% of 120 is 12; multiply 12 \u00d7 4.', solutionSteps: ['10% of 120 = 12.', '4 \u00d7 12 = 48.'] },
        { id: 'ms_rat_u7_3_b', kind: 'constructed', word: 'ms_rat_u7_whole_b', prompt: '14 students represent 20% of the choir. How many total students are in the choir?', target: '70', answerKind: 'number', hint: '20% is 1/5 of the whole, so multiply 14 \u00d7 5.', solutionSteps: ['20% = 1/5.', 'Total = 14 \u00d7 5 = 70 students.'] },
      ],
    },
    ms_rat_u8: {
      items: [
        { id: 'ms_rat_u8_1_b', kind: 'constructed', word: 'ms_rat_u8_disc_b', prompt: 'An $80 coat is discounted 25%. Then 10% sales tax is added to the sale price. What is the final price ($)?', target: '66', acceptedAnswers: ['66.00', '$66'], answerKind: 'number', hint: '25% off $80 leaves $60; add 10% tax ($6) to get $66.', solutionSteps: ['Sale price = 80 \u00d7 0.75 = $60.', 'With 10% tax: 60 \u00d7 1.10 = $66.'] },
        { id: 'ms_rat_u8_2_b', kind: 'constructed', word: 'ms_rat_u8_inc_b', prompt: 'Monthly gym dues rose from $50 to $62. What is the percent increase (%)?', target: '24', acceptedAnswers: ['24%'], answerKind: 'number', hint: 'Change is $12. Divide 12 by the original $50: 12/50 = 0.24 = 24%.', solutionSteps: ['Change = 62 - 50 = 12.', '12 \u00f7 50 = 0.24 = 24%.'] },
        { id: 'ms_rat_u8_3_b', kind: 'constructed', word: 'ms_rat_u8_mark_b', prompt: 'A bookstore buys a backpack for $40 and adds a 35% markup. What is the selling price ($)?', target: '54', acceptedAnswers: ['$54', '54.00'], answerKind: 'number', hint: '35% of $40 is $14; $40 + $14 = $54.', solutionSteps: ['Markup = 40 \u00d7 0.35 = $14.', 'Selling price = 40 + 14 = $54.'] },
      ],
    },
    ms_alg_u1: {
      items: [
        { id: 'ms_alg_u1_1_b', kind: 'ratio_table', word: 'ms_alg_u1_r1_b', prompt: 'Use the ratio table: 5 notebooks cost $15. How much do 8 notebooks cost ($)?', target: '24', acceptedAnswers: ['$24'], answerKind: 'number', table: { headers: ['Notebooks', 'Cost ($)'], rows: [['1', '3'], ['5', '15'], ['8', '?']] }, hint: 'Unit rate = $15 \u00f7 5 = $3 per notebook. Multiply 8 \u00d7 $3.', solutionSteps: ['Unit rate = 15 \u00f7 5 = $3.', '8 \u00d7 3 = $24.'] },
        { id: 'ms_alg_u1_2_b', kind: 'ratio_table', word: 'ms_alg_u1_r2_b', prompt: 'A machine packs 45 boxes in 5 minutes. At this constant rate, how many boxes in 9 minutes?', target: '81', answerKind: 'number', table: { headers: ['Minutes', 'Boxes'], rows: [['1', '9'], ['5', '45'], ['9', '?']] }, hint: '45 \u00f7 5 = 9 boxes per minute; 9 \u00d7 9 = 81.', solutionSteps: ['Unit rate = 45 \u00f7 5 = 9 boxes/min.', '9 \u00d7 9 = 81 boxes.'] },
        { id: 'ms_alg_u1_3_b', kind: 'ratio_table', word: 'ms_alg_u1_r3_b', prompt: 'On a map, 3 inches represent 48 miles. How many miles do 5 inches represent?', target: '80', answerKind: 'number', table: { headers: ['Inches', 'Miles'], rows: [['1', '16'], ['3', '48'], ['5', '?']] }, hint: '1 inch = 48 \u00f7 3 = 16 miles; 5 \u00d7 16 = 80.', solutionSteps: ['Unit rate = 48 \u00f7 3 = 16 miles/in.', '5 \u00d7 16 = 80 miles.'] },
      ],
    },
    ms_alg_u2: {
      items: [
        { id: 'ms_alg_u2_1_b', kind: 'slope_triangle', word: 'ms_alg_u2_k1_b', prompt: 'A proportional graph passes through (0, 0) and (4, 20). What is the constant of proportionality k?', target: '5', answerKind: 'number', graph: { x1: 0, y1: 0, x2: 4, y2: 20, maxX: 6, maxY: 24 }, hint: 'Divide y by x: k = 20 \u00f7 4.', solutionSteps: ['k = y / x = 20 / 4 = 5.'] },
        { id: 'ms_alg_u2_2_b', kind: 'ratio_table', word: 'ms_alg_u2_eq_b', prompt: 'Use the proportional table (starting with x = 2, y = 14) to write the equation in the form y = kx.', target: 'y = 7x', acceptedAnswers: ['y=7x', '7x=y'], answerKind: 'equation', table: { headers: ['x', 'y'], rows: [['2', '14'], ['4', '28'], ['6', '42']] }, hint: 'Divide each y by x: 14 \u00f7 2 = 7, so y = 7x.', solutionSteps: ['k = 14 \u00f7 2 = 7.', 'Equation: y = 7x.'] },
        { id: 'ms_alg_u2_3_b', kind: 'constructed', word: 'ms_alg_u2_eval_b', prompt: 'For the proportional equation y = 3.5x, what is y when x = 8?', target: '28', answerKind: 'number', hint: 'Multiply 3.5 \u00d7 8.', solutionSteps: ['y = 3.5 \u00d7 8 = 28.'] },
      ],
    },
    ms_alg_u3: {
      items: [
        { id: 'ms_alg_u3_1_b', kind: 'constructed', word: 'ms_alg_u3_comb1_b', prompt: 'Combine like terms: 9x + 6 - 3x + 5', target: '6x + 11', acceptedAnswers: ['6x+11', '11+6x'], answerKind: 'expression', hint: 'Combine 9x - 3x = 6x and 6 + 5 = 11.', solutionSteps: ['9x - 3x = 6x.', '6 + 5 = 11.', 'Result: 6x + 11.'] },
        { id: 'ms_alg_u3_2_b', kind: 'constructed', word: 'ms_alg_u3_eval1_b', prompt: 'Evaluate 5n - 8 when n = -4.', target: '-28', answerKind: 'number', hint: 'Substitute n = -4: 5(-4) - 8 = -20 - 8.', solutionSteps: ['5(-4) = -20.', '-20 - 8 = -28.'] },
        { id: 'ms_alg_u3_3_b', kind: 'constructed', word: 'ms_alg_u3_comb2_b', prompt: 'Combine like terms: 5a + 4b - 2a + 5b', target: '3a + 9b', acceptedAnswers: ['3a+9b', '9b+3a'], answerKind: 'expression', hint: 'Combine 5a - 2a = 3a and 4b + 5b = 9b.', solutionSteps: ['5a - 2a = 3a.', '4b + 5b = 9b.', 'Result: 3a + 9b.'] },
      ],
    },
    ms_alg_u4: {
      items: [
        { id: 'ms_alg_u4_1_b', kind: 'area_box', word: 'ms_alg_u4_box1_b', prompt: 'Use the area-model box to expand 4(2x + 3).', target: '8x + 12', acceptedAnswers: ['8x+12'], answerKind: 'expression', areaBox: { outer: '4', top1: '2x', top2: '+3', box1: '8x', box2: '12', forgotBox2: '3' }, diagChecks: [{ value: '8x+3', code: 'diag_distribute_second_term', feedback: 'Multiply 4 by the second term too: 4 \u00d7 3 = 12 (giving 8x + 12).' }], hint: 'Box 1 = 4 \u00d7 2x = 8x. Box 2 = 4 \u00d7 3 = 12.', solutionSteps: ['4 \u00d7 2x = 8x.', '4 \u00d7 3 = 12.', 'Combine: 8x + 12.'] },
        { id: 'ms_alg_u4_2_b', kind: 'area_box', word: 'ms_alg_u4_box2_b', prompt: 'Use the area-model box to expand 6(x - 5).', target: '6x - 30', acceptedAnswers: ['6x-30', '6x+-30'], answerKind: 'expression', areaBox: { outer: '6', top1: 'x', top2: '-5', box1: '6x', box2: '-30', forgotBox2: '-5' }, diagChecks: [{ value: '6x-5', code: 'diag_distribute_second_term', feedback: 'Distribute 6 to -5 as well: 6 \u00d7 (-5) = -30.' }], hint: 'Box 1 = 6 \u00d7 x = 6x. Box 2 = 6 \u00d7 (-5) = -30.', solutionSteps: ['6 \u00d7 x = 6x.', '6 \u00d7 (-5) = -30.', 'Combine: 6x - 30.'] },
        { id: 'ms_alg_u4_3_b', kind: 'area_box', word: 'ms_alg_u4_neg_b', prompt: 'Use the area-model box to expand -3(2x - 6).', target: '-6x + 18', acceptedAnswers: ['-6x+18'], answerKind: 'expression', areaBox: { outer: '-3', top1: '2x', top2: '-6', box1: '-6x', box2: '18', forgotBox2: '-6' }, diagChecks: [{ value: '-6x-6', code: 'diag_distribute_second_term', feedback: 'Multiply -3 by -6 too: (-3) \u00d7 (-6) = +18.' }], hint: '(-3) \u00d7 (2x) = -6x, and (-3) \u00d7 (-6) = +18.', solutionSteps: ['(-3) \u00d7 2x = -6x.', '(-3) \u00d7 (-6) = +18.', 'Combine: -6x + 18.'] },
      ],
    },
    ms_alg_u5: {
      items: [
        {
          id: 'ms_alg_u5_1_b', kind: 'equation_steps', word: 'ms_alg_u5_eq1_b', prompt: 'Solve line by line: 3x + 4 = 28', target: '8', answerKind: 'number',
          eqSteps: {
            equation: '3x + 4 = 28',
            stepChoices: [
              { label: 'Subtract 4 from both sides', correct: true },
              { label: 'Add 4 to both sides', correct: false, diag: 'diag_wrong_inverse', why: 'Undo +4 by subtracting 4 from both sides.' },
              { label: 'Subtract 4 from the left side only', correct: false, diag: 'diag_one_side_only', why: 'Apply the same operation to BOTH sides.' },
            ],
            midPrompt: 'After subtracting 4 from both sides, 3x equals:',
            midAnswer: '24', midDisplay: '3x = 24', checkTemplate: '3({x}) + 4 = 28',
          },
          hint: 'Subtract 4 from both sides (3x = 24), then divide both sides by 3.',
          solutionSteps: ['Subtract 4 from both sides: 3x = 24.', 'Divide by 3: x = 8.', 'Check: 3(8) + 4 = 28.'],
        },
        {
          id: 'ms_alg_u5_2_b', kind: 'equation_steps', word: 'ms_alg_u5_eq2_b', prompt: 'Solve line by line: 4x - 5 = 31', target: '9', answerKind: 'number',
          eqSteps: {
            equation: '4x - 5 = 31',
            stepChoices: [
              { label: 'Add 5 to both sides', correct: true },
              { label: 'Subtract 5 from both sides', correct: false, diag: 'diag_wrong_inverse', why: 'Undo -5 by adding 5 to both sides.' },
              { label: 'Add 5 to the left side only', correct: false, diag: 'diag_one_side_only', why: 'Keep both sides balanced by adding 5 to both sides.' },
            ],
            midPrompt: 'After adding 5 to both sides, 4x equals:',
            midAnswer: '36', midDisplay: '4x = 36', checkTemplate: '4({x}) - 5 = 31',
          },
          hint: 'Add 5 to both sides (4x = 36), then divide by 4.',
          solutionSteps: ['Add 5 to both sides: 4x = 36.', 'Divide by 4: x = 9.', 'Check: 4(9) - 5 = 31.'],
        },
        {
          id: 'ms_alg_u5_3_b', kind: 'equation_steps', word: 'ms_alg_u5_eq3_b', prompt: 'Solve line by line: x/5 + 2 = 7', target: '25', answerKind: 'number',
          eqSteps: {
            equation: 'x/5 + 2 = 7',
            stepChoices: [
              { label: 'Subtract 2 from both sides', correct: true },
              { label: 'Add 2 to both sides', correct: false, diag: 'diag_wrong_inverse', why: 'Undo +2 by subtracting 2 from both sides.' },
              { label: 'Divide both sides by 5', correct: false, diag: 'diag_wrong_inverse', why: 'Subtract 2 first, then multiply by 5 to undo division by 5.' },
            ],
            midPrompt: 'After subtracting 2 from both sides, x/5 equals:',
            midAnswer: '5', midDisplay: 'x/5 = 5', checkTemplate: '{x}/5 + 2 = 7',
          },
          hint: 'Subtract 2 from both sides (x/5 = 5), then multiply both sides by 5.',
          solutionSteps: ['Subtract 2: x/5 = 5.', 'Multiply by 5: x = 25.'],
        },
      ],
    },
    ms_alg_u6: {
      items: [
        {
          id: 'ms_alg_u6_1_b', kind: 'equation_steps', word: 'ms_alg_u6_bs1_b', prompt: 'Solve line by line: 4x + 3 = x + 21', target: '6', answerKind: 'number',
          eqSteps: {
            equation: '4x + 3 = x + 21',
            stepChoices: [
              { label: 'Subtract x from both sides (3x + 3 = 21)', correct: true },
              { label: 'Add x to both sides (5x + 3 = 21)', correct: false, diag: 'diag_wrong_inverse', why: 'Subtract x from both sides to collect variable terms.' },
            ],
            midPrompt: 'After subtracting x and then subtracting 3, 3x equals:',
            midAnswer: '18', midDisplay: '3x = 18', checkTemplate: '4({x}) + 3 = {x} + 21',
          },
          hint: 'Subtract x (3x + 3 = 21), subtract 3 (3x = 18), divide by 3.',
          solutionSteps: ['Subtract x: 3x + 3 = 21.', 'Subtract 3: 3x = 18.', 'Divide by 3: x = 6.'],
        },
        {
          id: 'ms_alg_u6_2_b', kind: 'equation_steps', word: 'ms_alg_u6_dist_b', prompt: 'Solve line by line: 3(x - 4) = 24', target: '12', answerKind: 'number',
          eqSteps: {
            equation: '3(x - 4) = 24',
            stepChoices: [
              { label: 'Divide both sides by 3 (or distribute 3x - 12 = 24)', correct: true },
              { label: 'Write 3x - 4 = 24', correct: false, diag: 'diag_distribute_second_term', why: 'Distribute 3 to BOTH x and -4: 3x - 12 = 24.' },
            ],
            midPrompt: 'After dividing both sides by 3, x - 4 equals:',
            midAnswer: '8', midDisplay: 'x - 4 = 8', checkTemplate: '3({x} - 4) = 24',
          },
          hint: 'Divide by 3 to get x - 4 = 8, then add 4 to both sides.',
          solutionSteps: ['Divide both sides by 3: x - 4 = 8.', 'Add 4: x = 12.'],
        },
        {
          id: 'ms_alg_u6_3_b', kind: 'equation_steps', word: 'ms_alg_u6_bs2_b', prompt: 'Solve line by line: 6x - 5 = 2x + 23', target: '7', answerKind: 'number',
          eqSteps: {
            equation: '6x - 5 = 2x + 23',
            stepChoices: [
              { label: 'Subtract 2x from both sides (4x - 5 = 23)', correct: true },
              { label: 'Add 2x to both sides (8x - 5 = 23)', correct: false, diag: 'diag_wrong_inverse', why: 'Undo +2x by subtracting 2x from both sides.' },
            ],
            midPrompt: 'After subtracting 2x and adding 5, 4x equals:',
            midAnswer: '28', midDisplay: '4x = 28', checkTemplate: '6({x}) - 5 = 2({x}) + 23',
          },
          hint: 'Subtract 2x (4x - 5 = 23), add 5 (4x = 28), divide by 4.',
          solutionSteps: ['Subtract 2x: 4x - 5 = 23.', 'Add 5: 4x = 28.', 'Divide by 4: x = 7.'],
        },
      ],
    },
    ms_alg_u7: {
      items: [
        { id: 'ms_alg_u7_1_b', kind: 'inequality_ray', word: 'ms_alg_u7_in1_b', prompt: 'Solve 3x - 4 > 11, then plot the boundary, circle type, and ray direction.', target: 'x > 5', acceptedAnswers: ['5 < x'], answerKind: 'inequality', ray: { min: -8, max: 8, boundary: 5, circle: 'open', dir: 'right', dividesNegative: false }, hint: 'Add 4 (3x > 15), divide by 3 (x > 5). Open circle at 5, shade right.', solutionSteps: ['3x > 15.', 'x > 5 (open circle at 5, shade right).'] },
        { id: 'ms_alg_u7_2_b', kind: 'inequality_ray', word: 'ms_alg_u7_in2_b', prompt: 'Solve -4x \u2264 8, then plot the boundary, circle type, and ray direction.', target: 'x >= -2', acceptedAnswers: ['x \u2265 -2', '-2 <= x'], answerKind: 'inequality', ray: { min: -8, max: 8, boundary: -2, circle: 'closed', dir: 'right', dividesNegative: true }, diagChecks: [{ value: 'x <= -2', code: 'diag_inequality_flip_sign', feedback: 'Dividing by -4 flips \u2264 to \u2265, giving x \u2265 -2.' }], hint: 'Divide by -4 and flip the sign: x \u2265 -2 (closed dot at -2, shade right).', solutionSteps: ['Divide by -4 and flip \u2264 to \u2265.', 'x \u2265 -2 (closed dot at -2, shade right).'] },
        { id: 'ms_alg_u7_3_b', kind: 'inequality_ray', word: 'ms_alg_u7_in3_b', prompt: 'Solve -3x + 5 > 17, then plot the solution ray.', target: 'x < -4', acceptedAnswers: ['-4 > x'], answerKind: 'inequality', ray: { min: -8, max: 8, boundary: -4, circle: 'open', dir: 'left', dividesNegative: true }, diagChecks: [{ value: 'x > -4', code: 'diag_inequality_flip_sign', feedback: 'Dividing -3x > 12 by -3 flips > to <, giving x < -4.' }], hint: 'Subtract 5 (-3x > 12), divide by -3 and flip sign: x < -4.', solutionSteps: ['-3x > 12.', 'Divide by -3 and flip: x < -4 (open circle at -4, shade left).'] },
      ],
    },
    ms_alg_u8: {
      items: [
        { id: 'ms_alg_u8_1_b', kind: 'constructed', word: 'ms_alg_u8_sys1_b', prompt: 'Given y = 4x and x + y = 35, find the value of x.', target: '7', answerKind: 'number', hint: 'Substitute y = 4x into x + y = 35 to get 5x = 35.', solutionSteps: ['x + 4x = 35 -> 5x = 35.', 'x = 7.'] },
        { id: 'ms_alg_u8_2_b', kind: 'constructed', word: 'ms_alg_u8_sys2_b', prompt: 'Given y = x + 5 and 2x + y = 29, find the value of x.', target: '8', answerKind: 'number', hint: 'Substitute y = x + 5: 2x + (x + 5) = 29 -> 3x + 5 = 29.', solutionSteps: ['3x + 5 = 29 -> 3x = 24.', 'x = 8.'] },
        { id: 'ms_alg_u8_3_b', kind: 'constructed', word: 'ms_alg_u8_lit_b', prompt: 'Using P = 2L + 2W, if perimeter P = 42 and width W = 9, find length L.', target: '12', answerKind: 'number', hint: 'Substitute P = 42 and W = 9: 42 = 2L + 18 -> 2L = 24.', solutionSteps: ['42 = 2L + 2(9) = 2L + 18.', '2L = 24 -> L = 12.'] },
      ],
    },
    ms_geo_u1: {
      items: [
        { id: 'ms_geo_u1_1_b', kind: 'slope_triangle', word: 'ms_geo_u1_hdist_b', prompt: 'Find the horizontal distance between (-5, 3) and (4, 3).', target: '9', answerKind: 'number', graph: { x1: -5, y1: 3, x2: 4, y2: 3, minX: -6, maxX: 6, minY: -2, maxY: 6 }, hint: 'Count from -5 to 0 (5 units) plus 0 to 4 (4 units) = 9.', solutionSteps: ['|4 - (-5)| = 9 units.'] },
        { id: 'ms_geo_u1_2_b', kind: 'slope_triangle', word: 'ms_geo_u1_vdist_b', prompt: 'Find the vertical distance between (3, -4) and (3, 6).', target: '10', answerKind: 'number', graph: { x1: 3, y1: -4, x2: 3, y2: 6, minX: -2, maxX: 6, minY: -6, maxY: 8 }, hint: 'Count from -4 to 0 (4 units) plus 0 to 6 (6 units) = 10.', solutionSteps: ['|6 - (-4)| = 10 units.'] },
        { id: 'ms_geo_u1_3_b', kind: 'constructed', word: 'ms_geo_u1_ref_b', prompt: 'Reflect the point (5, -4) across the x-axis. Write the new ordered pair as (x, y).', target: '(5, 4)', acceptedAnswers: ['(5,4)'], answerKind: 'ordered_pair', hint: 'Across the x-axis, x stays 5 and y flips sign from -4 to +4.', solutionSteps: ['Keep x = 5; flip y from -4 to 4 -> (5, 4).'] },
      ],
    },
    ms_geo_u2: {
      items: [
        { id: 'ms_geo_u2_1_b', kind: 'slope_triangle', word: 'ms_geo_u2_m1_b', prompt: 'Use the slope triangle between (1, 2) and (3, 10). What is the slope m?', target: '4', answerKind: 'number', graph: { x1: 1, y1: 2, x2: 3, y2: 10, minX: 0, maxX: 6, minY: 0, maxY: 12 }, diagChecks: [{ value: '1/4', code: 'diag_slope_inverted_run_rise', feedback: 'Slope is rise over run: (10 - 2) / (3 - 1) = 8 / 2 = 4.' }], hint: 'Rise = 10 - 2 = 8; Run = 3 - 1 = 2; m = 8/2 = 4.', solutionSteps: ['Rise = 10 - 2 = 8.', 'Run = 3 - 1 = 2.', 'Slope m = 8/2 = 4.'] },
        { id: 'ms_geo_u2_2_b', kind: 'slope_triangle', word: 'ms_geo_u2_m2_b', prompt: 'Find the slope between (0, 1) and (5, 3) as a reduced fraction or decimal.', target: '2/5', acceptedAnswers: ['0.4'], answerKind: 'fraction', graph: { x1: 0, y1: 1, x2: 5, y2: 3, minX: 0, maxX: 6, minY: 0, maxY: 6 }, diagChecks: [{ value: '5/2', code: 'diag_slope_inverted_run_rise', feedback: 'Slope puts rise (2) on top of run (5): 2/5.' }], hint: 'Rise = 3 - 1 = 2; Run = 5 - 0 = 5; m = 2/5.', solutionSteps: ['Rise = 2, Run = 5.', 'Slope m = 2/5.'] },
        { id: 'ms_geo_u2_3_b', kind: 'slope_triangle', word: 'ms_geo_u2_m3_b', prompt: 'Find the slope of the downward line through (1, 9) and (4, 0).', target: '-3', answerKind: 'number', graph: { x1: 1, y1: 9, x2: 4, y2: 0, minX: 0, maxX: 6, minY: 0, maxY: 10 }, diagChecks: [{ value: '3', code: 'diag_sign_error', feedback: 'The line falls from y = 9 to y = 0, so rise is -9 and slope is -9/3 = -3.' }], hint: 'Rise = 0 - 9 = -9; Run = 4 - 1 = 3; m = -9/3.', solutionSteps: ['Rise = 0 - 9 = -9.', 'Run = 4 - 1 = 3.', 'Slope m = -3.'] },
      ],
    },
    ms_geo_u3: {
      items: [
        { id: 'ms_geo_u3_1_b', kind: 'ratio_table', word: 'ms_geo_u3_tbl_b', prompt: 'Use the table below (starting at x = 0, y = 2) to write the linear equation y = mx + b.', target: 'y = 3x + 2', acceptedAnswers: ['y=3x+2', 'y=2+3x', '3x+2=y'], answerKind: 'equation', table: { headers: ['x', 'y'], rows: [['0', '2'], ['1', '5'], ['2', '8'], ['3', '11']] }, hint: 'When x = 0, y = 2 (so b = 2); y rises by 3 for each +1 in x (so m = 3).', solutionSteps: ['b = 2 at x = 0.', 'm = (5 - 2)/(1 - 0) = 3.', 'Equation: y = 3x + 2.'] },
        { id: 'ms_geo_u3_2_b', kind: 'constructed', word: 'ms_geo_u3_ctx_b', prompt: 'A kayak rental charges $10 flat fee plus $4 per hour (y = 4x + 10). What is the total cost ($) for 6 hours?', target: '34', acceptedAnswers: ['$34'], answerKind: 'number', hint: 'Substitute x = 6: y = 4(6) + 10 = 24 + 10.', solutionSteps: ['4(6) = 24.', '24 + 10 = $34.'] },
        { id: 'ms_geo_u3_3_b', kind: 'slope_triangle', word: 'ms_geo_u3_b_b', prompt: 'A line with slope m = 3 passes through (2, 10). What is its y-intercept b?', target: '4', answerKind: 'number', graph: { x1: 0, y1: 4, x2: 2, y2: 10, minX: 0, maxX: 5, minY: 0, maxY: 12 }, hint: 'Substitute (2, 10) into y = 3x + b: 10 = 3(2) + b -> b = 4.', solutionSteps: ['10 = 3(2) + b = 6 + b.', 'b = 4.'] },
      ],
    },
    ms_geo_u4: {
      items: [
        { id: 'ms_geo_u4_1_b', kind: 'geometry_visual', word: 'ms_geo_u4_sup_b', prompt: 'Two supplementary angles form a straight line. One measures 114\u00b0. Find the other angle (degrees).', target: '66', answerKind: 'number', geo: { shape: 'angle_line', a: '114\u00b0', b: 'x\u00b0' }, hint: 'Supplementary angles sum to 180\u00b0: 180 - 114 = 66.', solutionSteps: ['180 - 114 = 66\u00b0.'] },
        { id: 'ms_geo_u4_2_b', kind: 'geometry_visual', word: 'ms_geo_u4_cmp_b', prompt: 'Two complementary angles form a 90\u00b0 right angle. One measures 27\u00b0. Find the other angle (degrees).', target: '63', answerKind: 'number', geo: { shape: 'angle_right', a: '27\u00b0', b: 'x\u00b0' }, hint: 'Complementary angles sum to 90\u00b0: 90 - 27 = 63.', solutionSteps: ['90 - 27 = 63\u00b0.'] },
        { id: 'ms_geo_u4_3_b', kind: 'geometry_visual', word: 'ms_geo_u4_tri_b', prompt: 'A triangle has interior angles 54\u00b0 and 71\u00b0. Find the third angle (degrees).', target: '55', answerKind: 'number', geo: { shape: 'triangle_angles', a: '54\u00b0', b: '71\u00b0', c: 'x\u00b0' }, hint: '54 + 71 = 125; subtract from 180: 180 - 125 = 55.', solutionSteps: ['54 + 71 = 125.', '180 - 125 = 55\u00b0.'] },
      ],
    },
    ms_geo_u5: {
      items: [
        { id: 'ms_geo_u5_1_b', kind: 'geometry_visual', word: 'ms_geo_u5_rect_b', prompt: 'Find the AREA of a rectangle that is 13 m long and 5 m wide (sq m).', target: '65', answerKind: 'number', geo: { shape: 'rect', w: '13 m', h: '5 m' }, diagChecks: [{ value: '36', code: 'diag_area_perimeter_swap', feedback: '36 m is perimeter. Area multiplies 13 \u00d7 5 = 65 sq m.' }], hint: 'Area = length \u00d7 width = 13 \u00d7 5.', solutionSteps: ['Area = 13 \u00d7 5 = 65 sq m.'] },
        { id: 'ms_geo_u5_2_b', kind: 'geometry_visual', word: 'ms_geo_u5_tri_b', prompt: 'Find the AREA of a triangle with base 14 cm and height 9 cm (sq cm).', target: '63', answerKind: 'number', geo: { shape: 'triangle_area', base: '14 cm', height: '9 cm' }, hint: 'Area = (1/2) \u00d7 14 \u00d7 9 = 7 \u00d7 9.', solutionSteps: ['(1/2) \u00d7 14 = 7.', '7 \u00d7 9 = 63 sq cm.'] },
        { id: 'ms_geo_u5_3_b', kind: 'geometry_visual', word: 'ms_geo_u5_circ_b', prompt: 'Use \u03c0 \u2248 3.14 to find the AREA of a circle with radius r = 6 in (sq in).', target: '113.04', answerKind: 'decimal', geo: { shape: 'circle', r: 'r = 6 in' }, hint: 'Area = 3.14 \u00d7 6\u00b2 = 3.14 \u00d7 36.', solutionSteps: ['6\u00b2 = 36.', '3.14 \u00d7 36 = 113.04 sq in.'] },
      ],
    },
    ms_geo_u6: {
      items: [
        { id: 'ms_geo_u6_1_b', kind: 'geometry_visual', word: 'ms_geo_u6_vprism_b', prompt: 'Find the VOLUME of a rectangular prism measuring 7 cm by 5 cm by 4 cm (cubic cm).', target: '140', answerKind: 'number', geo: { shape: 'prism', l: '7 cm', w: '5 cm', h: '4 cm' }, hint: 'Volume = 7 \u00d7 5 \u00d7 4 = 35 \u00d7 4.', solutionSteps: ['7 \u00d7 5 = 35.', '35 \u00d7 4 = 140 cubic cm.'] },
        { id: 'ms_geo_u6_2_b', kind: 'geometry_visual', word: 'ms_geo_u6_saprism_b', prompt: 'Find the total SURFACE AREA of a cube with edge length 5 in (sq in).', target: '150', answerKind: 'number', geo: { shape: 'prism', l: '5 in', w: '5 in', h: '5 in' }, diagChecks: [{ value: '125', code: 'diag_area_perimeter_swap', feedback: '125 is cube volume (5\u00b3). Surface area is 6 faces \u00d7 25 = 150 sq in.' }], hint: 'One face = 5 \u00d7 5 = 25; 6 faces = 6 \u00d7 25.', solutionSteps: ['One face = 25 sq in.', '6 \u00d7 25 = 150 sq in.'] },
        { id: 'ms_geo_u6_3_b', kind: 'geometry_visual', word: 'ms_geo_u6_vcyl_b', prompt: 'Use \u03c0 \u2248 3.14 to find the VOLUME of a cylinder with radius 3 cm and height 10 cm (cubic cm).', target: '282.6', answerKind: 'decimal', geo: { shape: 'cylinder', r: 'r = 3 cm', h: 'h = 10 cm' }, hint: 'V = 3.14 \u00d7 3\u00b2 \u00d7 10 = 3.14 \u00d7 9 \u00d7 10.', solutionSteps: ['3.14 \u00d7 9 = 28.26.', '28.26 \u00d7 10 = 282.6 cubic cm.'] },
      ],
    },
    ms_geo_u7: {
      items: [
        { id: 'ms_geo_u7_1_b', kind: 'geometry_visual', word: 'ms_geo_u7_hyp1_b', prompt: 'A right triangle has legs a = 8 and b = 15. Find hypotenuse c.', target: '17', answerKind: 'number', geo: { shape: 'pythagorean', a: '8', b: '15', c: 'c = ?' }, hint: '8\u00b2 + 15\u00b2 = 64 + 225 = 289. Find \u221a289.', solutionSteps: ['64 + 225 = 289.', 'c = \u221a289 = 17.'] },
        { id: 'ms_geo_u7_2_b', kind: 'geometry_visual', word: 'ms_geo_u7_leg_b', prompt: 'A right triangle has hypotenuse c = 15 and leg a = 9. Find the missing leg b.', target: '12', answerKind: 'number', geo: { shape: 'pythagorean', a: '9', b: 'b = ?', c: '15' }, hint: 'b\u00b2 = 15\u00b2 - 9\u00b2 = 225 - 81 = 144.', solutionSteps: ['b\u00b2 = 225 - 81 = 144.', 'b = \u221a144 = 12.'] },
        { id: 'ms_geo_u7_3_b', kind: 'geometry_visual', word: 'ms_geo_u7_hyp2_b', prompt: 'A ramp rises 6 ft vertically with a horizontal base of 8 ft. How long is the ramp (ft)?', target: '10', answerKind: 'number', geo: { shape: 'pythagorean', a: '6 ft', b: '8 ft', c: 'c = ?' }, hint: '6\u00b2 + 8\u00b2 = 36 + 64 = 100.', solutionSteps: ['36 + 64 = 100.', 'c = \u221a100 = 10 ft.'] },
      ],
    },
    ms_geo_u8: {
      items: [
        { id: 'ms_geo_u8_1_b', kind: 'data_plot', word: 'ms_geo_u8_med_b', prompt: 'Find the MEDIAN of the quiz scores: 22, 14, 29, 18, 25.', target: '22', answerKind: 'number', plot: { values: [14, 18, 22, 25, 29], rawOrder: [22, 14, 29, 18, 25], showBox: false }, diagChecks: [{ value: '29', code: 'diag_median_unsorted', feedback: 'Sort least to greatest first: 14, 18, 22, 25, 29 -> median is 22.' }], hint: 'Sort least to greatest first (14, 18, 22, 25, 29), then take the middle value.', solutionSteps: ['Sort: 14, 18, 22, 25, 29.', 'Middle value = 22.'] },
        { id: 'ms_geo_u8_2_b', kind: 'data_plot', word: 'ms_geo_u8_iqr_b', prompt: 'Use the box-plot for {5, 8, 11, 14, 17, 20, 23}. What is the Interquartile Range (IQR = Q3 - Q1)?', target: '12', answerKind: 'number', plot: { values: [5, 8, 11, 14, 17, 20, 23], showBox: true, min: 5, q1: 8, med: 14, q3: 20, max: 23 }, hint: 'Read Q1 = 8 and Q3 = 20 from the box edges, then compute 20 - 8.', solutionSteps: ['Q1 = 8 and Q3 = 20.', 'IQR = 20 - 8 = 12.'] },
        { id: 'ms_geo_u8_3_b', kind: 'data_plot', word: 'ms_geo_u8_mean_b', prompt: 'Find the MEAN of the data set: 10, 12, 16, 18, 24.', target: '16', answerKind: 'number', plot: { values: [10, 12, 16, 18, 24], showBox: false }, hint: 'Add all 5 values (80) and divide by 5.', solutionSteps: ['Sum = 80.', 'Mean = 80 \u00f7 5 = 16.'] },
      ],
    },
    ms_rat_u9: {
      items: [
        { id: 'ms_rat_u9_1_b', kind: 'constructed', word: 'ms_rat_u9_prod_b', prompt: 'What exponent n makes the equation 3^4 \u00d7 3^5 = 3^n true?', target: '9', answerKind: 'number', hsVisual: { kind: 'exp_scale', minExp: 0, maxExp: 10, fromExp: 4, toExp: 9, shiftLabel: '+5 factors of 3', caption: 'Same-Base Exponent Scale (Base 3)', subLabel: '3^4 \u00d7 3^5 = 3^?' }, diagChecks: [{ value: '20', code: 'diag_add_not_mul', feedback: 'Add exponents for matching bases: 4 + 5 = 9.' }], hint: 'Keep base 3 and add exponents 4 + 5.', solutionSteps: ['3^4 \u00d7 3^5 = 3^9 -> n = 9.'] },
        { id: 'ms_rat_u9_2_b', kind: 'constructed', word: 'ms_rat_u9_std_b', prompt: 'Write 6.2 \u00d7 10^3 in standard decimal form.', target: '6200', acceptedAnswers: ['6,200'], answerKind: 'number', hsVisual: { kind: 'exp_scale', minExp: -2, maxExp: 4, fromExp: 0, toExp: 3, shiftLabel: 'Shift decimal right 3 places', caption: 'Powers of 10 \u00b7 6.2 \u00d7 10^3' }, hint: 'Shift decimal 3 places right.', solutionSteps: ['6.2 \u00d7 1,000 = 6200.'] },
        { id: 'ms_rat_u9_3_b', kind: 'constructed', word: 'ms_rat_u9_sci_b', prompt: 'Write 0.00072 in scientific notation (e.g., 7.2 \u00d7 10^-4 or 7.2e-4).', target: '7.2 \u00d7 10^-4', acceptedAnswers: ['7.2*10^-4', '7.2e-4'], answerKind: 'scientific', hsVisual: { kind: 'exp_scale', minExp: -5, maxExp: 2, fromExp: 0, toExp: -4, shiftLabel: 'Small (< 1) \u2192 negative exponent', caption: 'Powers of 10 \u00b7 0.00072' }, hint: 'Move decimal 4 places right to get 7.2 -> exponent -4.', solutionSteps: ['0.00072 = 7.2 \u00d7 10^-4.'] },
      ],
    },
    ms_rat_u10: {
      items: [
        { id: 'ms_rat_u10_1_b', kind: 'constructed', word: 'ms_rat_u10_simp_b', prompt: 'Simplify \u221a(72) in simplest radical form (e.g., 6\u221a2 or 6sqrt(2)).', target: '6\u221a2', acceptedAnswers: ['6sqrt(2)', '6\u221a(2)'], answerKind: 'expression', hsVisual: { kind: 'radical_square', topLabel: '\u221a(72)', squareLabel: 'Largest Square ?', rootLabel: 'a \u00d7 a', leftoverLabel: 'Leftover', leftoverVal: '\u221ab', caption: 'Split 72 into (perfect square) \u00d7 (leftover)' }, hint: '72 = 36 \u00d7 2 and \u221a36 = 6.', solutionSteps: ['\u221a72 = \u221a(36 \u00d7 2) = 6\u221a2.'] },
        { id: 'ms_rat_u10_2_b', kind: 'constructed', word: 'ms_rat_u10_ratexp_b', prompt: 'Evaluate: 16^(1/2) + 8^(1/3).', target: '6', answerKind: 'number', hsVisual: { kind: 'radical_square', topLabel: '16^(1/2) + 8^(1/3)', squareLabel: 'Square Root', rootLabel: '\u221a16 = ?', leftoverLabel: 'Cube Root', leftoverVal: '\u221b8 = ?', caption: 'Evaluate each root, then add' }, hint: '16^(1/2) = 4 and 8^(1/3) = 2.', solutionSteps: ['4 + 2 = 6.'] },
        { id: 'ms_rat_u10_3_b', kind: 'constructed', word: 'ms_rat_u10_add_b', prompt: 'Combine like radicals: 4\u221a5 + 3\u221a5.', target: '7\u221a5', acceptedAnswers: ['7sqrt(5)', '7\u221a(5)'], answerKind: 'expression', hsVisual: { kind: 'radical_square', topLabel: '4\u221a5 + 3\u221a5', squareLabel: 'Coefficients', rootLabel: '4 + 3', leftoverLabel: 'Shared Radical', leftoverVal: '\u221a5', caption: 'Combine outer coefficients of like radicals' }, hint: 'Add 4 + 3 and keep \u221a5.', solutionSteps: ['(4 + 3)\u221a5 = 7\u221a5.'] },
      ],
    },
    ms_alg_u9: {
      items: [
        { id: 'ms_alg_u9_1_b', kind: 'constructed', word: 'ms_alg_u9_elim_b', prompt: 'Solve the system: x + y = 14 and x \u2212 y = 6. Write the solution as (x, y).', target: '(10, 4)', answerKind: 'point', hsVisual: { kind: 'systems_graph', minX: -2, maxX: 14, minY: -2, maxY: 14, line1: [0, 14, 14, 0], line2: [6, 0, 14, 8], ix: 10, iy: 4, label1: 'x + y = 14', label2: 'x \u2212 y = 6', intersectionLabel: '(x, y) = ?' }, hint: 'Add both equations: 2x = 20 -> x = 10, then find y.', solutionSteps: ['2x = 20 -> x = 10.', '10 + y = 14 -> y = 4 -> (10, 4).'] },
        { id: 'ms_alg_u9_2_b', kind: 'constructed', word: 'ms_alg_u9_sub_b', prompt: 'Solve by substitution: y = 3x \u2212 2 and 2x + y = 23. Find x.', target: '5', answerKind: 'number', hsVisual: { kind: 'systems_graph', minX: -2, maxX: 10, minY: -2, maxY: 22, line1: [0, -2, 8, 22], line2: [1, 21, 10, 3], ix: 5, iy: 13, label1: 'y = 3x \u2212 2', label2: '2x + y = 23', intersectionLabel: 'x = ?' }, hint: '2x + (3x - 2) = 23 -> 5x - 2 = 23.', solutionSteps: ['5x = 25 -> x = 5.'] },
        { id: 'ms_alg_u9_3_b', kind: 'constructed', word: 'ms_alg_u9_word_b', prompt: 'Three notebooks and 1 pen cost $17. One notebook and 1 pen cost $7. What is the price of 1 notebook ($)?', target: '5', acceptedAnswers: ['$5'], answerKind: 'number', hsVisual: { kind: 'systems_graph', minX: 0, maxX: 10, minY: 0, maxY: 18, line1: [0, 17, 6, -1], line2: [0, 7, 7, 0], ix: 5, iy: 2, label1: '3n + p = 17', label2: 'n + p = 7', intersectionLabel: '(n, p) = ?' }, hint: 'Subtract equations: 2n = 10 -> n = 5.', solutionSteps: ['(3n + p) - (n + p) = 17 - 7 -> 2n = 10 -> n = 5.'] },
      ],
    },
    ms_alg_u10: {
      items: [
        { id: 'ms_alg_u10_1_b', kind: 'constructed', word: 'ms_alg_u10_fn_b', prompt: 'Given g(x) = 3x\u00b2 \u2212 2x + 1, evaluate g(4).', target: '41', answerKind: 'number', hsVisual: { kind: 'quadratic_box', mode: 'parabola', caption: 'g(x) = 3x\u00b2 \u2212 2x + 1', root1Label: 'x = 0', root2Label: 'x = 4', subLabel: 'Substitute x = 4 into g(x)' }, hint: 'g(4) = 3(16) - 8 + 1.', solutionSteps: ['48 - 8 + 1 = 41.'] },
        { id: 'ms_alg_u10_2_b', kind: 'constructed', word: 'ms_alg_u10_fact_b', prompt: 'Factor completely: x\u00b2 + 9x + 20.', target: '(x + 4)(x + 5)', answerKind: 'binomial', hsVisual: { kind: 'quadratic_box', mode: 'box', caption: 'Factoring Box \u00b7 x\u00b2 + 9x + 20', top1: 'x', top2: '+?', left1: 'x', left2: '+?', tl: 'x\u00b2', tr: '?x', bl: '?x', br: '+20', subLabel: 'Find p \u00d7 q = 20 and p + q = 9' }, hint: '4 \u00d7 5 = 20 and 4 + 5 = 9.', solutionSteps: ['(x + 4)(x + 5).'] },
        { id: 'ms_alg_u10_3_b', kind: 'constructed', word: 'ms_alg_u10_root_b', prompt: 'Solve x\u00b2 \u2212 3x \u2212 18 = 0. Enter the POSITIVE solution for x.', target: '6', answerKind: 'number', hsVisual: { kind: 'quadratic_box', mode: 'parabola', caption: 'y = x\u00b2 \u2212 3x \u2212 18 (x-intercepts)', root1Label: 'r\u2081 < 0', root2Label: 'r\u2082 > 0', subLabel: 'Zero-Product Property: y = 0' }, hint: 'Factor (x - 6)(x + 3) = 0.', solutionSteps: ['x = 6 or x = -3 -> positive root = 6.'] },
      ],
    },
    ms_geo_u9: {
      items: [
        { id: 'ms_geo_u9_1_b', kind: 'constructed', word: 'ms_geo_u9_sim_b', prompt: 'Two similar triangles have scale factor 2:7. If the shorter base is 8 cm, find the matching base (cm).', target: '28', answerKind: 'number', hsVisual: { kind: 'trig_triangle', opp: 'Scale 2 : 7', adj: 'Base 8 cm \u2192 ?', hyp: 'Similar \u25b3', caption: 'Similar Right Triangles (Scale Factor 2:7)' }, hint: '2/7 = 8/x -> x = 8 \u00d7 7 / 2.', solutionSteps: ['x = 28 cm.'] },
        { id: 'ms_geo_u9_2_b', kind: 'constructed', word: 'ms_geo_u9_cos_b', prompt: 'In the right triangle (opposite = 9, adjacent = 12, hypotenuse = 15), write cos(\u03b8) as a reduced fraction.', target: '4/5', answerKind: 'fraction', hsVisual: { kind: 'trig_triangle', opp: 'Opp = 9', adj: 'Adj = 12', hyp: 'Hyp = 15', caption: 'Find cos(\u03b8) = Adj / Hyp' }, hint: 'cos(\u03b8) = adjacent / hypotenuse = 12/15 = 4/5.', solutionSteps: ['12/15 = 4/5.'] },
        { id: 'ms_geo_u9_3_b', kind: 'constructed', word: 'ms_geo_u9_tan_b', prompt: 'In the right triangle (opposite = 8, adjacent = 15, hypotenuse = 17), write tan(\u03b8) as a fraction.', target: '8/15', answerKind: 'fraction', hsVisual: { kind: 'trig_triangle', opp: 'Opp = 8', adj: 'Adj = 15', hyp: 'Hyp = 17', caption: 'Find tan(\u03b8) = Opp / Adj' }, hint: 'tan(\u03b8) = opposite / adjacent.', solutionSteps: ['8/15.'] },
      ],
    },
    ms_geo_u10: {
      items: [
        { id: 'ms_geo_u10_1_b', kind: 'geometry_visual', word: 'ms_geo_u10_circ_b', prompt: 'A circle has radius r = 5 cm. Using \u03c0 \u2248 3.14, find its area (sq cm).', target: '78.5', acceptedAnswers: ['78.50', '25\u03c0', '25pi'], answerKind: 'decimal', geo: { shape: 'circle', r: 'r = 5 cm' }, hsVisual: { kind: 'solid_3d', shape: 'circle', r: 'r = 5 cm', caption: 'Circle \u00b7 Area = \u03c0r\u00b2' }, hint: 'Area = 3.14 \u00d7 5\u00b2 = 3.14 \u00d7 25.', solutionSteps: ['3.14 \u00d7 25 = 78.5 sq cm.'] },
        { id: 'ms_geo_u10_2_b', kind: 'geometry_visual', word: 'ms_geo_u10_cyl_b', prompt: 'A cylinder has radius r = 4 cm and height h = 5 cm. Using \u03c0 \u2248 3.14, find its volume (cubic cm).', target: '251.2', acceptedAnswers: ['251.20', '80\u03c0', '80pi'], answerKind: 'decimal', geo: { shape: 'cylinder', r: 'r = 4 cm', h: 'h = 5 cm' }, hsVisual: { kind: 'solid_3d', shape: 'cylinder', r: 'r = 4 cm', h: 'h = 5 cm', caption: '3D Cylinder \u00b7 V = \u03c0r\u00b2h' }, hint: 'Volume = 3.14 \u00d7 4\u00b2 \u00d7 5 = 3.14 \u00d7 80.', solutionSteps: ['3.14 \u00d7 16 \u00d7 5 = 251.2 cubic cm.'] },
        { id: 'ms_geo_u10_3_b', kind: 'ratio_table', word: 'ms_geo_u10_twoway_b', prompt: 'In the two-way survey table, 12 of 30 tenth graders ride the bus. What percent of tenth graders ride the bus (%)?', target: '40', acceptedAnswers: ['40%'], answerKind: 'number', table: { headers: ['Group', 'Bus', 'Walk/Car', 'Total'], rows: [['9th Grade', '15', '15', '30'], ['10th Grade', '12', '18', '30']] }, hint: 'Divide 12 by 30: 12/30 = 0.40 = 40%.', solutionSteps: ['12 \u00f7 30 = 0.40 = 40%.'] },
      ],
    },
    ms_rat_u11: {
      items: [
        { id: 'ms_rat_u11_1_b', kind: 'constructed', word: 'ms_rat_u11_log_b', prompt: 'Evaluate the logarithm: log\u2085(125).', target: '3', answerKind: 'number', hsVisual: { kind: 'exp_growth_curve', caption: 'Logarithm as Inverse Exponent', yIntLabel: '(0, 1)', subLabel: '5^? = 125  \u21d4  log\u2085(125) = ?' }, diagChecks: [{ value: '25', code: 'diag_wrong_operation', feedback: '5^3 = 125, so log\u2085(125) = 3 (not 125 \u00f7 5).' }], hint: 'Solve 5^x = 125.', solutionSteps: ['5^3 = 125 -> log\u2085(125) = 3.'] },
        { id: 'ms_rat_u11_2_b', kind: 'constructed', word: 'ms_rat_u11_grow_b', prompt: 'A population starts at 40 and doubles each hour: P(t) = 40 \u00d7 2^t. Find P(4).', target: '640', answerKind: 'number', hsVisual: { kind: 'exp_growth_curve', caption: 'Exponential Growth \u00b7 P(t) = 40 \u00b7 2^t', yIntLabel: '(0, 40)', subLabel: 'Growth factor b = 2' }, hint: '2^4 = 16, then multiply 40 \u00d7 16.', solutionSteps: ['40 \u00d7 16 = 640.'] },
        { id: 'ms_rat_u11_3_b', kind: 'constructed', word: 'ms_rat_u11_decay_b', prompt: 'A sample decays by half daily: M(t) = 240 \u00d7 (1/2)^t. How many grams remain after t = 3 days?', target: '30', answerKind: 'number', hsVisual: { kind: 'exp_growth_curve', decay: true, caption: 'Exponential Decay \u00b7 M(t) = 240 \u00b7 (1/2)^t', yIntLabel: '(0, 240)', subLabel: 'Decay factor b = 1/2' }, hint: '240 \u00f7 8 = 30.', solutionSteps: ['(1/2)^3 = 1/8 -> 240 \u00f7 8 = 30 grams.'] },
      ],
    },
    ms_alg_u11: {
      items: [
        { id: 'ms_alg_u11_1_b', kind: 'constructed', word: 'ms_alg_u11_dom_b', prompt: 'For g(x) = (x \u2212 2) / (x + 7), what value of x is excluded from the domain?', target: '-7', answerKind: 'number', hsVisual: { kind: 'rational_asymptote', caption: 'g(x) = (x \u2212 2) / (x + 7)', asymptoteLabel: 'x + 7 = 0', subLabel: 'Vertical asymptote where denominator = 0' }, diagChecks: [{ value: '7', code: 'diag_sign_error', feedback: 'Solve x + 7 = 0 -> x = -7.' }], hint: 'Set denominator x + 7 = 0.', solutionSteps: ['x + 7 = 0 -> x = -7.'] },
        { id: 'ms_alg_u11_2_b', kind: 'constructed', word: 'ms_alg_u11_simp_b', prompt: 'Simplify (x\u00b2 \u2212 25) / (x + 5) for x \u2260 -5.', target: 'x - 5', answerKind: 'expression', hsVisual: { kind: 'rational_asymptote', caption: 'Factor & Cancel: (x\u00b2 \u2212 25) / (x + 5)', asymptoteLabel: 'x \u2260 \u22125', subLabel: 'Difference of squares' }, hint: 'Factor (x - 5)(x + 5) and cancel (x + 5).', solutionSteps: ['(x - 5)(x + 5) / (x + 5) = x - 5.'] },
        { id: 'ms_alg_u11_3_b', kind: 'constructed', word: 'ms_alg_u11_poly_b', prompt: 'What is the degree of Q(x) = 2x\u2074 \u2212 5x\u00b2 + x \u2212 3?', target: '4', answerKind: 'number', hsVisual: { kind: 'rational_asymptote', caption: 'Polynomial Degree \u00b7 Q(x) = 2x\u2074 \u2212 5x\u00b2 + x \u2212 3', asymptoteLabel: 'Highest power', subLabel: 'Degree = largest exponent' }, hint: 'Read the largest exponent on x.', solutionSteps: ['Highest exponent is 4 -> degree 4.'] },
      ],
    },
    ms_geo_u11: {
      items: [
        { id: 'ms_geo_u11_1_b', kind: 'constructed', word: 'ms_geo_u11_zscore_b', prompt: 'A normal distribution has mean \u03bc = 70 and SD \u03c3 = 4. Find the z-score for x = 62.', target: '-2', answerKind: 'number', hsVisual: { kind: 'normal_curve', caption: 'Normal Curve \u00b7 \u03bc = 70, \u03c3 = 4', subLabel: 'Find z = (62 \u2212 70) / 4' }, diagChecks: [{ value: '2', code: 'diag_sign_error', feedback: '62 is BELOW mean 70, so z = (62 - 70)/4 = -2.' }], hint: 'z = (62 - 70) / 4.', solutionSteps: ['-8 / 4 = -2.'] },
        { id: 'ms_geo_u11_2_b', kind: 'constructed', word: 'ms_geo_u11_emp_b', prompt: 'Scores are normal with \u03bc = 100 and \u03c3 = 15. About what percent fall between 70 and 130 (%)?', target: '95', acceptedAnswers: ['95%'], answerKind: 'number', hsVisual: { kind: 'normal_curve', caption: 'Empirical Rule \u00b7 \u03bc = 100, \u03c3 = 15', subLabel: '70 = \u03bc \u2212 2\u03c3   \u00b7   130 = \u03bc + 2\u03c3' }, hint: '70 to 130 is \u00b12 standard deviations around 100.', solutionSteps: ['100 \u00b1 2(15) = [70, 130] -> 95%.'] },
        { id: 'ms_geo_u11_3_b', kind: 'constructed', word: 'ms_geo_u11_cond_b', prompt: 'Of 20 club members, 15 study coding and 9 of those coders also study robotics. Find P(Robotics | Coding) as a reduced fraction.', target: '3/5', answerKind: 'fraction', hsVisual: { kind: 'normal_curve', caption: 'Conditional Probability \u00b7 P(R | C)', subLabel: '9 of 15 coders also study robotics' }, hint: 'Divide 9 by 15 and reduce.', solutionSteps: ['9 / 15 = 3/5.'] },
      ],
    },
  };

  var SECONDARY_GLOSSARY_DEFS = {
    slope: 'Rate of change of a line: vertical rise divided by horizontal run (m = \u0394y / \u0394x).',
    'y-intercept': 'The y-value where a line crosses the vertical y-axis (when x = 0).',
    inequality: 'A statement comparing two values with <, >, \u2264, or \u2265.',
    'rational number': 'Any number that can be written as a fraction a/b where b is not 0.',
    proportion: 'An equation stating that two ratios or rates are equal.',
    'Pythagorean theorem': 'In a right triangle, the squares of the legs sum to the square of the hypotenuse (a\u00b2 + b\u00b2 = c\u00b2).',
    median: 'The middle value when a data set is sorted from least to greatest.',
    'interquartile range': 'The spread of the middle half of a data set (IQR = Q3 - Q1).',
    'scientific notation': 'A compact form a \u00d7 10^n where 1 \u2264 a < 10.',
    'absolute value': 'The distance of a number from zero on a number line (always nonnegative).',
    'distributive property': 'Multiplying a sum by multiplying each term inside parentheses: a(b + c) = ab + ac.',
    'inverse operation': 'An operation that undoes another operation (add/subtract, multiply/divide).',
    'unit rate': 'A rate comparing a quantity to 1 unit of another quantity.',
    'order of operations': 'The agreed sequence for evaluating expressions: grouping, exponents, multiply/divide left to right, add/subtract left to right.',
    variable: 'A letter or symbol that stands for an unknown or changing number.',
    exponent: 'A raised number telling how many times to multiply the base by itself.',
  };

  function buildSecondaryGlossaryEntries(homeLangs, sb) {
    var langs = Array.isArray(homeLangs) ? homeLangs : [];
    var rawBi = (sb && typeof sb.getMathGlossary === 'function' && langs.length)
      ? sb.getMathGlossary('secondary', langs)
      : null;
    var biMap = (rawBi && rawBi.glossary && typeof rawBi.glossary === 'object')
      ? rawBi.glossary
      : (rawBi && !rawBi.topic ? rawBi : null);
    var entries = [];
    var seen = Object.create(null);
    var addEntry = function (term, defText, transObj) {
      var k = String(term || '').trim().toLowerCase();
      if (!k || seen[k]) return;
      seen[k] = true;
      var translations = {};
      if (transObj && typeof transObj === 'object') {
        Object.keys(transObj).forEach(function (lc) {
          if (transObj[lc] && typeof transObj[lc] === 'string') translations[lc] = transObj[lc];
        });
      }
      entries.push({
        term: String(term).trim(),
        definition: defText || SECONDARY_GLOSSARY_DEFS[term] || SECONDARY_GLOSSARY_DEFS[k] || '',
        translations: translations,
      });
    };
    Object.keys(SECONDARY_GLOSSARY_DEFS).forEach(function (t) {
      var tr = (biMap && (biMap[t] || biMap[t.toLowerCase()])) || null;
      addEntry(t, SECONDARY_GLOSSARY_DEFS[t], tr);
    });
    if (biMap && typeof biMap === 'object') {
      Object.keys(biMap).forEach(function (t) {
        var def = SECONDARY_GLOSSARY_DEFS[t] || SECONDARY_GLOSSARY_DEFS[t.toLowerCase()] || '';
        addEntry(t, def, biMap[t]);
      });
    }
    return entries.slice(0, 25);
  }

  function getUnitItems(unitId, form) {
    var u = unitById(unitId);
    if (!u) return [];
    var f = String(form || 'A').trim().toUpperCase() === 'B' ? 'B' : 'A';
    if (f === 'B' && FORM_B_UNITS[u.id] && Array.isArray(FORM_B_UNITS[u.id].items)) {
      return clone(FORM_B_UNITS[u.id].items);
    }
    return clone(u.items || []);
  }

  // ===========================================================================
  // Offline Auto-Solver & Custom Tier 1 Problem-Set Parser (Grades 6-12)
  // ===========================================================================
  function evalArithSafe(exprRaw) {
    var s = String(exprRaw || '')
      .replace(/\u2212|\u2013/g, '-')
      .replace(/\u00d7|\u00b7/g, '*')
      .replace(/\u00f7/g, '/')
      .replace(/\u00b2/g, '^2')
      .replace(/\u00b3/g, '^3')
      .replace(/\s+/g, '');
    if (!s) return null;
    // Resolve innermost |...| absolute value segments cleanly (max 6 passes)
    for (var ap = 0; ap < 6 && s.indexOf('|') >= 0; ap++) {
      var replacedAbs = s.replace(/\|([^|]+)\|/g, function (_, inner) {
        var iv = evalArithSafe(inner);
        return iv === null ? '@' : String(Math.abs(iv));
      });
      if (replacedAbs === s) return null;
      s = replacedAbs;
    }
    // Resolve sqrt(...) and Unicode √(...) / √num cleanly
    for (var sp = 0; sp < 6 && /(?:sqrt\s*\(|\u221a)/i.test(s); sp++) {
      var replacedSq = s
        .replace(/(?:sqrt|\u221a)\(([^()]+)\)/gi, function (_, inner) {
          var iv = evalArithSafe(inner);
          return (iv === null || iv < 0) ? '@' : String(Math.sqrt(iv));
        })
        .replace(/\u221a([0-9.]+)/g, function (_, numStr) {
          var iv = Number(numStr);
          return (!isFinite(iv) || iv < 0) ? '@' : String(Math.sqrt(iv));
        });
      if (replacedSq === s) return null;
      s = replacedSq;
    }
    if (!/^[0-9.+\-*/^()]+$/.test(s)) return null;
    var pos = 0;
    function peek() { return s.charAt(pos); }
    function parseExpr() {
      var left = parseTerm();
      if (left === null) return null;
      while (peek() === '+' || peek() === '-') {
        var op = s.charAt(pos++);
        var right = parseTerm();
        if (right === null) return null;
        left = op === '+' ? (left + right) : (left - right);
      }
      return left;
    }
    function parseTerm() {
      var left = parsePower();
      if (left === null) return null;
      while (peek() === '*' || peek() === '/') {
        var op = s.charAt(pos++);
        var right = parsePower();
        if (right === null) return null;
        if (op === '/' && right === 0) return null;
        left = op === '*' ? (left * right) : (left / right);
      }
      return left;
    }
    function parsePower() {
      var base = parseUnary();
      if (base === null) return null;
      if (peek() === '^') {
        pos++;
        var exp = parseUnary();
        if (exp === null) return null;
        return Math.pow(base, exp);
      }
      return base;
    }
    function parseUnary() {
      if (peek() === '-') { pos++; var v = parseUnary(); return v === null ? null : -v; }
      if (peek() === '+') { pos++; return parseUnary(); }
      if (peek() === '(') {
        pos++;
        var inner = parseExpr();
        if (inner === null || peek() !== ')') return null;
        pos++;
        return inner;
      }
      var start = pos;
      while (pos < s.length && /[0-9.]/.test(s.charAt(pos))) pos++;
      if (pos === start) return null;
      var num = Number(s.slice(start, pos));
      return isFinite(num) ? num : null;
    }
    var val = parseExpr();
    if (val === null || pos !== s.length || !isFinite(val)) return null;
    return Math.round(val * 1e6) / 1e6;
  }

  function formatCleanNum(n) {
    var r = Math.round(n * 1e6) / 1e6;
    if (Math.abs(r) < 1e-9) return '0';
    return Number.isInteger(r) ? String(r) : String(r);
  }

  // Parse general 2-variable linear equation: returns { ax, by, c } for ax*x + by*y = c
  function parseTwoVarLinearEq(eqRaw) {
    var parts = String(eqRaw || '').replace(/\u2212|\u2013/g, '-').split('=');
    if (parts.length !== 2) return null;
    function parseSide(sideStr) {
      var s = sideStr.toLowerCase().replace(/\s+/g, '');
      if (!s) return null;
      var terms = s.replace(/(?!^)-/g, '+-').split('+').filter(Boolean);
      var ax = 0, by = 0, k = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i];
        var xm = /^(-?\d*(?:\.\d+)?)x$/.exec(t);
        var ym = /^(-?\d*(?:\.\d+)?)y$/.exec(t);
        if (xm) {
          ax += (xm[1] === '' || xm[1] === '+') ? 1 : (xm[1] === '-' ? -1 : Number(xm[1]));
        } else if (ym) {
          by += (ym[1] === '' || ym[1] === '+') ? 1 : (ym[1] === '-' ? -1 : Number(ym[1]));
        } else {
          var nv = parseNumericValue(t);
          if (nv === null) return null;
          k += nv;
        }
      }
      return { ax: ax, by: by, k: k };
    }
    var L = parseSide(parts[0]);
    var R = parseSide(parts[1]);
    if (!L || !R) return null;
    return { ax: L.ax - R.ax, by: L.by - R.by, c: R.k - L.k };
  }

  // Recursive-descent linear side parser: returns { a, b, distributed } for a*v + b
  // Handles fractional coefficients (1/2)x + 3, (-2)(x + 3), 5 + 2(x - 3), x/2 + 3, 3x/4, etc.
  function parseLinearSide(raw, varName) {
    var v = String(varName || 'x').toLowerCase();
    var s = String(raw || '').toLowerCase()
      .replace(/[\u2212\u2013\u2014]/g, '-')
      .replace(/[\u00d7\u00b7]/g, '*')
      .replace(/\u00f7/g, '/')
      .replace(/\s+/g, '');
    if (!s || s.length > 160) return null;
    var pos = 0;
    var usedDist = false;
    var depth = 0;

    function pExpr() {
      var lhs = pTerm();
      if (!lhs) return null;
      while (pos < s.length && (s.charAt(pos) === '+' || s.charAt(pos) === '-')) {
        var op = s.charAt(pos++);
        var rhs = pTerm();
        if (!rhs) return null;
        lhs = op === '+'
          ? { a: lhs.a + rhs.a, b: lhs.b + rhs.b }
          : { a: lhs.a - rhs.a, b: lhs.b - rhs.b };
      }
      return lhs;
    }

    function mulLin(x, y) {
      if (Math.abs(x.a) > 1e-12 && Math.abs(y.a) > 1e-12) return null; // degree >= 2 not linear
      return { a: x.a * y.b + x.b * y.a, b: x.b * y.b };
    }

    function pTerm() {
      var lhs = pUnary();
      if (!lhs) return null;
      while (pos < s.length) {
        var ch = s.charAt(pos);
        if (ch === '*' || ch === '/') {
          pos++;
          var rhs = pUnary();
          if (!rhs) return null;
          if (ch === '*') {
            var prod = mulLin(lhs, rhs);
            if (!prod) return null;
            if ((lhs.paren && Math.abs(lhs.a) > 1e-12 && Math.abs(lhs.b) > 1e-12) || (rhs.paren && Math.abs(rhs.a) > 1e-12 && Math.abs(rhs.b) > 1e-12)) usedDist = true;
            lhs = prod;
          } else {
            if (Math.abs(rhs.a) > 1e-12 || Math.abs(rhs.b) < 1e-12) return null;
            lhs = { a: lhs.a / rhs.b, b: lhs.b / rhs.b };
          }
        } else if (ch === '(' || ch === v) {
          var irhs = pUnary();
          if (!irhs) return null;
          var iprod = mulLin(lhs, irhs);
          if (!iprod) return null;
          if ((lhs.paren && Math.abs(lhs.a) > 1e-12 && Math.abs(lhs.b) > 1e-12) || (irhs.paren && Math.abs(irhs.a) > 1e-12 && Math.abs(irhs.b) > 1e-12)) usedDist = true;
          lhs = iprod;
        } else {
          break;
        }
      }
      return lhs;
    }

    function pUnary() {
      if (pos < s.length && (s.charAt(pos) === '+' || s.charAt(pos) === '-')) {
        var op = s.charAt(pos++);
        var u = pUnary();
        if (!u) return null;
        return op === '-' ? { a: -u.a, b: -u.b, paren: u.paren } : u;
      }
      return pPrimary();
    }

    function pPrimary() {
      if (pos >= s.length) return null;
      var ch = s.charAt(pos);
      if (ch === '(') {
        depth++;
        if (depth > 8) return null;
        pos++;
        var inn = pExpr();
        depth--;
        if (!inn || s.charAt(pos) !== ')') return null;
        pos++;
        return { a: inn.a, b: inn.b, paren: true };
      }
      if (ch === v) {
        pos++;
        return { a: 1, b: 0 };
      }
      if (/[0-9.]/.test(ch)) {
        var st = pos;
        var seenDot = false;
        while (pos < s.length) {
          var c = s.charAt(pos);
          if (c === '.') {
            if (seenDot) return null;
            seenDot = true;
            pos++;
          } else if (/[0-9]/.test(c)) {
            pos++;
          } else {
            break;
          }
        }
        var nStr = s.slice(st, pos);
        if (nStr === '.') return null;
        var nVal = Number(nStr);
        if (!isFinite(nVal)) return null;
        return { a: 0, b: nVal };
      }
      return null;
    }

    var out = pExpr();
    if (!out || pos !== s.length || !isFinite(out.a) || !isFinite(out.b)) return null;
    return { a: out.a, b: out.b, distributed: usedDist };
  }

  function autoSolveMathLine(promptRaw) {
    var clean = str(promptRaw, 220);
    var body = clean.replace(/^(?:solve|evaluate|simplify|compute|find)\s*:?\s*/i, '').replace(/\s*for\s+[a-z]\s*$/i, '').replace(/[.?!]\s*$/, '').trim();

    // 0a. Percent-of: "25% of 80" or "12.5% of $200"
    var pctM = /^(\d+(?:\.\d+)?)\s*%\s*of\s*\$?\s*(\d+(?:\.\d+)?)$/i.exec(body);
    if (pctM) {
      var pctVal = Number(pctM[1]);
      var baseVal = Number(pctM[2]);
      var decPct = Math.round((pctVal / 100) * 1e6) / 1e6;
      var prod = Math.round(decPct * baseVal * 1e6) / 1e6;
      return {
        kind: 'constructed',
        answerKind: 'number',
        target: formatCleanNum(prod),
        steps: [
          'Convert ' + pctVal + '% to decimal: ' + decPct + '.',
          'Multiply ' + decPct + ' \u00d7 ' + baseVal + ' = ' + formatCleanNum(prod) + '.',
        ],
        strand: 'rational',
      };
    }

    // 0b. 2x2 Linear Systems: "y = 2x + 1; y = x + 4" or "x + y = 10; x - y = 2"
    var sysSplit = body.indexOf(';') >= 0 ? body.split(';') : (/\s+and\s+/i.test(body) ? body.split(/\s+and\s+/i) : null);
    if (sysSplit && sysSplit.length === 2 && sysSplit[0].indexOf('=') >= 0 && sysSplit[1].indexOf('=') >= 0) {
      var e1 = parseTwoVarLinearEq(sysSplit[0]);
      var e2 = parseTwoVarLinearEq(sysSplit[1]);
      if (e1 && e2) {
        var det = e1.ax * e2.by - e2.ax * e1.by;
        if (Math.abs(det) > 1e-9) {
          var sx = (e1.c * e2.by - e2.c * e1.by) / det;
          var sy = (e1.ax * e2.c - e2.ax * e1.c) / det;
          var xStr = formatCleanNum(sx);
          var yStr = formatCleanNum(sy);
          var pairStr = '(' + xStr + ', ' + yStr + ')';
          return {
            kind: 'constructed',
            answerKind: 'ordered_pair',
            target: pairStr,
            acceptedAnswers: ['(' + xStr + ',' + yStr + ')'],
            steps: [
              'System: ' + sysSplit[0].trim() + ' and ' + sysSplit[1].trim() + '.',
              'Solve for x using substitution or elimination: x = ' + xStr + '.',
              'Substitute x = ' + xStr + ' back into the first equation: y = ' + yStr + '.',
              'Ordered-pair solution: ' + pairStr + '.',
            ],
            strand: 'algebra',
          };
        }
      }
    }

    // 0c. Absolute-Value Equations: "|x - 3| = 5" or "|2x + 1| = 7"
    var absEqM = /^\|\s*([^|]+?)\s*\|\s*=\s*([+-]?\d+(?:\.\d+)?)$/.exec(body);
    if (absEqM) {
      var absInner = absEqM[1].trim();
      var absRhs = Number(absEqM[2]);
      var absVarM = /[a-z]/i.exec(absInner);
      if (absVarM && isFinite(absRhs) && absRhs >= 0) {
        var av = absVarM[0].toLowerCase();
        var linIn = parseLinearSide(absInner.toLowerCase(), av);
        if (linIn && Math.abs(linIn.a) > 1e-9) {
          var r1 = (absRhs - linIn.b) / linIn.a;
          var r2 = (-absRhs - linIn.b) / linIn.a;
          var s1 = formatCleanNum(r1);
          var s2 = formatCleanNum(r2);
          if (Math.abs(r1 - r2) < 1e-9) {
            return {
              kind: 'constructed',
              answerKind: 'number',
              target: s1,
              steps: ['Set ' + absInner + ' = 0.', av + ' = ' + s1 + '.'],
              strand: 'algebra',
            };
          }
          var hi = r1 >= r2 ? s1 : s2;
          var lo = r1 >= r2 ? s2 : s1;
          return {
            kind: 'constructed',
            answerKind: 'expression',
            target: hi + ', ' + lo,
            acceptedAnswers: [
              lo + ', ' + hi,
              hi + ',' + lo,
              lo + ',' + hi,
              hi + ' or ' + lo,
              lo + ' or ' + hi,
              av + ' = ' + hi + ' or ' + av + ' = ' + lo,
              av + ' = ' + lo + ' or ' + av + ' = ' + hi,
            ],
            steps: [
              'Split |' + absInner + '| = ' + absRhs + ' into two cases: ' + absInner + ' = ' + absRhs + ' and ' + absInner + ' = -' + absRhs + '.',
              'Case 1: ' + av + ' = ' + s1 + '.',
              'Case 2: ' + av + ' = ' + s2 + '.',
              'Solutions: ' + av + ' = ' + hi + ' or ' + av + ' = ' + lo + '.',
            ],
            strand: 'algebra',
          };
        }
      }
    }

    // 0d. Proportions: "x/4 = 3/6", "3/x = 6/10", "4/5 = x/15"
    var propM = /^([a-z0-9.-]+)\s*\/\s*([a-z0-9.-]+)\s*=\s*([a-z0-9.-]+)\s*\/\s*([a-z0-9.-]+)$/i.exec(body.replace(/\s+/g, ''));
    if (propM) {
      var pToks = [propM[1], propM[2], propM[3], propM[4]];
      var varIdx = -1;
      var varCnt = 0;
      for (var pi = 0; pi < 4; pi++) {
        if (/^[a-z]$/i.test(pToks[pi])) { varIdx = pi; varCnt++; }
      }
      if (varCnt === 1) {
        var pv = pToks[varIdx].toLowerCase();
        var n0 = parseNumericValue(pToks[0]);
        var n1 = parseNumericValue(pToks[1]);
        var n2 = parseNumericValue(pToks[2]);
        var n3 = parseNumericValue(pToks[3]);
        var numP = null, denP = null;
        if (varIdx === 0 && n1 !== null && n2 !== null && n3 !== null && n3 !== 0) { numP = n1 * n2; denP = n3; }
        else if (varIdx === 1 && n0 !== null && n2 !== null && n3 !== null && n2 !== 0) { numP = n0 * n3; denP = n2; }
        else if (varIdx === 2 && n0 !== null && n1 !== null && n3 !== null && n1 !== 0) { numP = n0 * n3; denP = n1; }
        else if (varIdx === 3 && n0 !== null && n1 !== null && n2 !== null && n0 !== 0) { numP = n1 * n2; denP = n0; }
        if (numP !== null && denP !== null) {
          var pVal = Math.round((numP / denP) * 1e6) / 1e6;
          var pAns = Number.isInteger(pVal) ? String(pVal) : formatFraction(Math.round(numP * 100), Math.round(denP * 100));
          return {
            kind: 'constructed',
            answerKind: 'number',
            target: pAns,
            acceptedAnswers: [formatCleanNum(pVal)],
            steps: [
              'Cross-multiply the proportion: ' + formatCleanNum(denP) + pv + ' = ' + formatCleanNum(numP) + '.',
              'Divide both sides by ' + formatCleanNum(denP) + ': ' + pv + ' = ' + pAns + '.',
            ],
            strand: 'algebra',
          };
        }
      }
    }

    // 0e. Simple Quadratics: "x^2 = 49", "x^2 - 9 = 16", "2x^2 + 1 = 51"
    var quadCompact = body.replace(/\u2212|\u2013/g, '-').replace(/\u00b2/g, '^2').replace(/\s+/g, '');
    var quadM = /^(-?\d*(?:\.\d+)?)([a-z])\^2([+-]\d+(?:\.\d+)?)?=(-?\d+(?:\.\d+)?)$/i.exec(quadCompact);
    if (quadM) {
      var qa = (quadM[1] === '' || quadM[1] === '+') ? 1 : (quadM[1] === '-' ? -1 : Number(quadM[1]));
      var qv = quadM[2].toLowerCase();
      var qb = quadM[3] ? Number(quadM[3]) : 0;
      var qc = Number(quadM[4]);
      if (isFinite(qa) && qa !== 0 && isFinite(qb) && isFinite(qc)) {
        var rhsSq = (qc - qb) / qa;
        if (rhsSq >= 0) {
          var rootVal = Math.round(Math.sqrt(rhsSq) * 1e6) / 1e6;
          var rStr = formatCleanNum(rootVal);
          var qSteps = [];
          if (qb !== 0) qSteps.push((qb < 0 ? 'Add ' + Math.abs(qb) : 'Subtract ' + qb) + ' on both sides: ' + (qa === 1 ? '' : qa) + qv + '\u00b2 = ' + formatCleanNum(qc - qb) + '.');
          if (qa !== 1) qSteps.push('Divide both sides by ' + qa + ': ' + qv + '\u00b2 = ' + formatCleanNum(rhsSq) + '.');
          qSteps.push('Take the square root of both sides: ' + qv + ' = ' + (rootVal === 0 ? '0' : ('\u00b1' + rStr + ' (principal root ' + rStr + ')')) + '.');
          return {
            kind: 'constructed',
            answerKind: 'number',
            target: rStr,
            acceptedAnswers: rootVal === 0 ? ['0'] : ['\u00b1' + rStr, '+/-' + rStr, rStr + ', -' + rStr, '-' + rStr + ', ' + rStr, qv + ' = ' + rStr, qv + ' = \u00b1' + rStr],
            steps: qSteps,
            strand: 'algebra',
          };
        }
      }
    }

    // 0f. Ordered pair quadrant / axis identification: "(-3, 4)" or "plot (-3, 4)"
    var pairClean = body.replace(/\u2212|\u2013/g, '-');
    var ordPairM = /^(?:plot\s+)?\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)$/i.exec(pairClean);
    if (ordPairM) {
      var ox = Number(ordPairM[1]);
      var oy = Number(ordPairM[2]);
      if (isFinite(ox) && isFinite(oy)) {
        var qTarget, qAccepted, qExplain;
        if (ox === 0 && oy === 0) {
          qTarget = 'Origin';
          qAccepted = ['Origin', 'origin', '(0, 0)'];
          qExplain = 'Both coordinates are 0, so the point lies at the Origin (0, 0).';
        } else if (ox === 0) {
          qTarget = 'y-axis';
          qAccepted = ['y-axis', 'y axis'];
          qExplain = 'Because x = 0 and y \u2260 0, the point lies on the y-axis.';
        } else if (oy === 0) {
          qTarget = 'x-axis';
          qAccepted = ['x-axis', 'x axis'];
          qExplain = 'Because y = 0 and x \u2260 0, the point lies on the x-axis.';
        } else if (ox > 0 && oy > 0) {
          qTarget = 'Quadrant I';
          qAccepted = ['Quadrant I', 'Quadrant 1', 'QI', 'Q1', 'I', '1'];
          qExplain = 'x > 0 (right) and y > 0 (up) places the point in Quadrant I (+, +).';
        } else if (ox < 0 && oy > 0) {
          qTarget = 'Quadrant II';
          qAccepted = ['Quadrant II', 'Quadrant 2', 'QII', 'Q2', 'II', '2'];
          qExplain = 'x < 0 (left) and y > 0 (up) places the point in Quadrant II (-, +).';
        } else if (ox < 0 && oy < 0) {
          qTarget = 'Quadrant III';
          qAccepted = ['Quadrant III', 'Quadrant 3', 'QIII', 'Q3', 'III', '3'];
          qExplain = 'x < 0 (left) and y < 0 (down) places the point in Quadrant III (-, -).';
        } else {
          qTarget = 'Quadrant IV';
          qAccepted = ['Quadrant IV', 'Quadrant 4', 'QIV', 'Q4', 'IV', '4'];
          qExplain = 'x > 0 (right) and y < 0 (down) places the point in Quadrant IV (+, -).';
        }
        return {
          kind: 'constructed',
          answerKind: 'expression',
          target: qTarget,
          acceptedAnswers: qAccepted,
          steps: [
            'Start at (0, 0): move horizontally to x = ' + formatCleanNum(ox) + ', then vertically to y = ' + formatCleanNum(oy) + '.',
            qExplain,
          ],
          strand: 'geometry',
        };
      }
    }

    // 0g. Two-variable linear function: "y = 2x + 3", "f(x) = -1/2x + 4" -> slope & y-intercept
    var linFnCompact = body.replace(/\u2212|\u2013/g, '-').replace(/\s+/g, '').replace(/^[a-z]\(x\)=/i, 'y=');
    var linFnM = /^y=([+-]?(?:\d+\/\d+|\d+(?:\.\d+)?)?)x([+-]\d+(?:\/\d+|\.\d+)?)?$/i.exec(linFnCompact);
    if (linFnM) {
      var mRaw = linFnM[1];
      var mDisp = (!mRaw || mRaw === '+') ? '1' : (mRaw === '-' ? '-1' : mRaw.replace(/^\+/, ''));
      var bRaw = linFnM[2] ? linFnM[2].replace(/^\+/, '') : '0';
      var bNum = parseNumericValue(bRaw);
      var bDisp = bNum !== null && !/\//.test(bRaw) ? formatCleanNum(bNum) : bRaw;
      var targetMB = 'm = ' + mDisp + ', b = ' + bDisp;
      return {
        kind: 'constructed',
        answerKind: 'expression',
        target: targetMB,
        acceptedAnswers: [
          targetMB,
          'm=' + mDisp + ', b=' + bDisp,
          'm=' + mDisp + ',b=' + bDisp,
          'slope ' + mDisp + ', y-intercept ' + bDisp,
          mDisp + ', ' + bDisp,
          mDisp,
        ],
        steps: [
          'Compare with slope-intercept form y = mx + b.',
          'The coefficient of x is the slope: m = ' + mDisp + '.',
          'The constant term is the y-intercept: b = ' + bDisp + ' at (0, ' + bDisp + ').',
        ],
        strand: 'algebra',
      };
    }

    // 0h. Bare ratio: "2:3" or "ratio 4:6" -> equivalent ratio
    var bareRatioM = /^(?:ratio\s+)?(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/i.exec(body);
    if (bareRatioM) {
      var ra = Number(bareRatioM[1]);
      var rb = Number(bareRatioM[2]);
      if (isFinite(ra) && isFinite(rb) && ra > 0 && rb > 0) {
        var r2 = formatCleanNum(ra * 2) + ':' + formatCleanNum(rb * 2);
        var r3 = formatCleanNum(ra * 3) + ':' + formatCleanNum(rb * 3);
        var r4 = formatCleanNum(ra * 4) + ':' + formatCleanNum(rb * 4);
        var rAccepted = [r2, r3, r4, formatCleanNum(ra * 2) + ' : ' + formatCleanNum(rb * 2), formatCleanNum(ra * 3) + ' : ' + formatCleanNum(rb * 3)];
        if (Number.isInteger(ra) && Number.isInteger(rb)) {
          var rg = gcd(ra, rb);
          if (rg > 1) {
            var rSimp = (ra / rg) + ':' + (rb / rg);
            rAccepted.push(rSimp);
          }
        }
        return {
          kind: 'constructed',
          answerKind: 'expression',
          target: r2,
          acceptedAnswers: rAccepted,
          steps: [
            'Multiply both terms of ' + formatCleanNum(ra) + ':' + formatCleanNum(rb) + ' by the same nonzero factor.',
            'Scaling by \u00d72 gives ' + r2 + ' (and \u00d73 gives ' + r3 + ').',
          ],
          strand: 'algebra',
        };
      }
    }

    // 0i. Bare percent: "45%" -> decimal / fraction equivalent
    var barePctM = /^(\d+(?:\.\d+)?)\s*%$/.exec(body);
    if (barePctM) {
      var bpVal = Number(barePctM[1]);
      if (isFinite(bpVal) && bpVal >= 0) {
        var bpDec = Math.round((bpVal / 100) * 1e6) / 1e6;
        var bpDecStr = formatCleanNum(bpDec);
        var bpFrac = formatFraction(Math.round(bpVal * 100), 10000);
        return {
          kind: 'constructed',
          answerKind: 'decimal',
          target: bpDecStr,
          acceptedAnswers: [bpDecStr, bpDecStr.replace(/^0\./, '.'), bpFrac, formatCleanNum(bpVal) + '/100'],
          steps: [
            'Divide by 100 to convert ' + formatCleanNum(bpVal) + '% to a decimal: ' + formatCleanNum(bpVal) + ' \u00f7 100 = ' + bpDecStr + '.',
            'As a simplified fraction: ' + formatCleanNum(bpVal) + '/100 = ' + bpFrac + '.',
          ],
          strand: 'algebra',
        };
      }
    }

    // 1. Check linear inequality: lhs (<=|>=|<|>) rhs
    var ineqM = /^(.+?)(<=|>=|\u2264|\u2265|<|>)(.+)$/.exec(body);
    if (ineqM) {
      var varMatch = /[a-z]/i.exec(body);
      var vName = varMatch ? varMatch[0].toLowerCase() : 'x';
      var L = parseLinearSide(ineqM[1].toLowerCase(), vName);
      var R = parseLinearSide(ineqM[3].toLowerCase(), vName);
      if (L && R && Math.abs(L.a - R.a) > 1e-9) {
        var aNet = L.a - R.a;
        var cNet = R.b - L.b;
        var rawOp = ineqM[2].replace('\u2264', '<=').replace('\u2265', '>=');
        var flipMap = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
        var finalOp = aNet < 0 ? flipMap[rawOp] : rawOp;
        var sol = Math.round((cNet / aNet) * 1e4) / 1e4;
        var solStr = Number.isInteger(sol) ? String(sol) : formatFraction(Math.round(cNet * 100), Math.round(aNet * 100));
        var steps = [];
        if (L.distributed) steps.push('Distribute on the left side.');
        steps.push('Collect ' + vName + ' terms and constants: ' + aNet + vName + ' ' + rawOp + ' ' + cNet + '.');
        steps.push('Divide both sides by ' + aNet + (aNet < 0 ? ' and flip the inequality sign' : '') + ': ' + vName + ' ' + finalOp + ' ' + solStr + '.');
        return {
          kind: 'constructed',
          answerKind: 'inequality',
          target: vName + ' ' + finalOp + ' ' + solStr,
          steps: steps,
          strand: 'algebra',
        };
      }
    }
    // 2. Check linear equation: lhs = rhs
    var eqM = /^([^=]+)=([^=]+)$/.exec(body);
    if (eqM) {
      var eqVar = /[a-z]/i.exec(body);
      if (eqVar) {
        var vn = eqVar[0].toLowerCase();
        var Ls = parseLinearSide(eqM[1].toLowerCase(), vn);
        var Rs = parseLinearSide(eqM[2].toLowerCase(), vn);
        if (Ls && Rs && Math.abs(Ls.a - Rs.a) > 1e-9) {
          var netA = Ls.a - Rs.a;
          var netB = Rs.b - Ls.b;
          var xVal = Math.round((netB / netA) * 1e6) / 1e6;
          var ansStr = Number.isInteger(xVal) ? String(xVal) : formatFraction(Math.round(netB * 100), Math.round(netA * 100));
          var eqSteps = [];
          if (Ls.distributed) eqSteps.push('Distribute: ' + Ls.a + vn + (Ls.b >= 0 ? ' + ' + Ls.b : ' - ' + Math.abs(Ls.b)) + ' = ' + eqM[2].trim() + '.');
          if (Rs.a !== 0) eqSteps.push('Collect variable terms on one side: ' + netA + vn + (Ls.b >= 0 ? ' + ' + Ls.b : ' - ' + Math.abs(Ls.b)) + ' = ' + Rs.b + '.');
          if (Ls.b !== 0) eqSteps.push((Ls.b > 0 ? 'Subtract ' + Ls.b : 'Add ' + Math.abs(Ls.b)) + ' on both sides: ' + netA + vn + ' = ' + netB + '.');
          if (netA !== 1) eqSteps.push('Divide both sides by ' + netA + ': ' + vn + ' = ' + ansStr + '.');
          return {
            kind: 'constructed',
            answerKind: 'number',
            target: ansStr,
            steps: eqSteps,
            strand: 'algebra',
          };
        }
      }
    }
    // 3. Check arithmetic expression
    var arithVal = evalArithSafe(body);
    if (arithVal !== null) {
      return {
        kind: 'constructed',
        answerKind: 'number',
        target: String(arithVal),
        steps: ['Follow order of operations (grouping, multiply/divide left to right, add/subtract left to right).', body + ' = ' + arithVal + '.'],
        strand: 'rational',
      };
    }
    return null;
  }

  function parseCustomProblemSet(rawText, defaultStrand) {
    var lines = String(rawText || '').replace(/\r\n?/g, '\n').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 24);
    var items = [];
    var errors = [];
    lines.forEach(function (line, idx) {
      var segs = /\s*\|\s*(?:ans|answer|target|steps?|hint)\s*:/i.test(line)
        ? line.split(/\s*\|\s*(?=(?:ans|answer|target|steps?|hint)\s*:)/i).map(function (p) { return p.trim(); }).filter(Boolean)
        : (/\|[^|]+\|/.test(line) ? [line.trim()] : line.split('|').map(function (p) { return p.trim(); }).filter(Boolean));
      var prompt = segs[0] || '';
      var steps = [];
      var ans = '';
      var hint = '';
      segs.slice(1).forEach(function (seg) {
        if (/^steps?\s*:/i.test(seg)) {
          steps = seg.replace(/^steps?\s*:/i, '').split(';').map(function (s) { return s.trim(); }).filter(Boolean);
        } else if (/^(?:ans|answer|target)\s*:/i.test(seg)) {
          ans = seg.replace(/^(?:ans|answer|target)\s*:/i, '').trim();
        } else if (/^hint\s*:/i.test(seg)) {
          hint = seg.replace(/^hint\s*:/i, '').trim();
        } else if (!ans) {
          ans = seg;
        }
      });
      var solved = (!ans || !steps.length) ? autoSolveMathLine(prompt) : null;
      if (!ans && solved) ans = solved.target;
      if (!steps.length && solved && solved.steps.length) steps = solved.steps;
      if (!prompt || !ans) {
        errors.push('Line ' + (idx + 1) + ': Add "| ans: <answer>" or paste a standard linear equation / arithmetic expression.');
        return;
      }
      var strandKey = (solved && solved.strand) || (STRANDS[defaultStrand] ? defaultStrand : 'algebra');
      var builtCustom = {
        id: 'custom_t1_' + (idx + 1),
        kind: 'constructed',
        word: 'custom_t1_' + (idx + 1),
        prompt: prompt,
        target: ans,
        answerKind: (solved && solved.answerKind) || 'number',
        hint: hint || (steps[0] || 'Check each operation step carefully on both sides.'),
        solutionSteps: steps.length ? steps : ['Check your calculation: answer is ' + ans + '.'],
        strand: strandKey,
      };
      if (solved && Array.isArray(solved.acceptedAnswers) && solved.acceptedAnswers.length) {
        builtCustom.acceptedAnswers = solved.acceptedAnswers.slice();
      }
      items.push(builtCustom);
    });
    return { items: items, errors: errors };
  }

  // ===========================================================================
  // Wave 9: IES Worked-Example Error Analysis ("Spot the Mistake")
  // Covers all 8 secondary math misconceptions (Practice mode ONLY; strictly
  // omitted in Check mode).
  // ===========================================================================
  var ERROR_ANALYSIS_CASES = {
    diag_order_ops_ltr: {
      code: 'diag_order_ops_ltr',
      title: 'Order of Operations (Left-to-Right Trap)',
      studentName: 'Alex',
      problem: 'Evaluate 24 - 6 \u00d7 3',
      sampleWork: 'Alex evaluated 24 - 6 \u00d7 3: Step 1: 24 - 6 = 18 -> Step 2: 18 \u00d7 3 = 54',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Alex subtracted before multiplying', correct: true, feedback: 'Correctly spotted. Multiplication must be evaluated before subtraction.' },
        { label: 'Step 2: 18 \u00d7 3 does not equal 54', correct: false, feedback: '18 \u00d7 3 is 54. Look back at Step 1 to check the order of operations.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Evaluating strictly left to right skips order of operations.' },
      ],
      correction: 'Multiply first: 6 \u00d7 3 = 18, then subtract: 24 - 18 = 6.',
      units: ['ms_rat_u1', 'ms_rat_u2', 'ms_rat_u3', 'ms_rat_u4', 'ms_rat_u5', 'ms_rat_u6', 'ms_rat_u7', 'ms_rat_u8'],
    },
    diag_one_side_only: {
      code: 'diag_one_side_only',
      title: 'Balanced Equation Moves (One-Side-Only Error)',
      studentName: 'Jordan',
      problem: 'Solve 3x - 7 = 14',
      sampleWork: 'Jordan solved 3x - 7 = 14: Step 1: Add 7 on the left -> 3x = 14 -> Step 2: Divide by 3 -> x = 14/3',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Jordan added 7 on the left side but not on the right side', correct: true, feedback: 'Correctly spotted. An equation stays balanced only when the same operation is applied to both sides.' },
        { label: 'Step 1: Jordan should have subtracted 7 instead of adding 7', correct: false, feedback: 'Adding 7 is the right inverse of - 7, but it must happen on both sides.' },
        { label: 'Step 2: Dividing by 3 is the wrong inverse of 3x', correct: false, feedback: 'Dividing by 3 undoes multiplication by 3; the mistake happened earlier in Step 1.' },
      ],
      correction: 'Add 7 to BOTH sides: 3x = 14 + 7 = 21, then divide both sides by 3: x = 7.',
      units: ['ms_alg_u6', 'ms_alg_u8'],
    },
    diag_wrong_inverse: {
      code: 'diag_wrong_inverse',
      title: 'Inverse Operation Error',
      studentName: 'Alex',
      problem: 'Solve 2x + 5 = 17',
      sampleWork: 'Alex solved 2x + 5 = 17: Step 1: 2x = 22 -> Step 2: x = 11',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Alex added 5 to 17 instead of subtracting 5', correct: true, feedback: 'Correctly spotted. To undo + 5, subtract 5 from both sides.' },
        { label: 'Step 2: 22 divided by 2 is not 11', correct: false, feedback: '22 divided by 2 is 11. Check how Alex got 22 in Step 1.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Substitute x = 11 back in: 2(11) + 5 = 27, not 17.' },
      ],
      correction: 'Subtract 5 from both sides: 2x = 12, then divide by 2: x = 6.',
      units: ['ms_alg_u1', 'ms_alg_u2', 'ms_alg_u3', 'ms_alg_u5'],
    },
    diag_distribute_second_term: {
      code: 'diag_distribute_second_term',
      title: 'Distributive Property (Missed Second Term)',
      studentName: 'Maya',
      problem: 'Expand 3(2x + 5)',
      sampleWork: 'Maya expanded 3(2x + 5): Step 1: 3 \u00d7 2x = 6x -> Step 2: Write 6x + 5',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Maya did not multiply 3 by the second term (+5)', correct: true, feedback: 'Correctly spotted. The outside factor multiplies every term inside the parentheses.' },
        { label: 'Step 1: 3 \u00d7 2x should be 5x', correct: false, feedback: '3 \u00d7 2x = 6x is right. Check what happened to the +5 term.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Three groups of (2x + 5) include three groups of 5, not just one 5.' },
      ],
      correction: 'Multiply 3 by both terms: 3(2x) + 3(5) = 6x + 15.',
      units: ['ms_alg_u4'],
    },
    diag_inequality_flip_sign: {
      code: 'diag_inequality_flip_sign',
      title: 'Negative Inequality Direction Flip',
      studentName: 'Sam',
      problem: 'Solve -2x \u2264 10',
      sampleWork: 'Sam solved -2x \u2264 10: Step 1: Divide both sides by -2 -> Step 2: x \u2264 -5',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Sam kept \u2264 instead of flipping to \u2265 after dividing by -2', correct: true, feedback: 'Correctly spotted. Dividing or multiplying an inequality by a negative number reverses the sign.' },
        { label: 'Step 1: 10 divided by -2 should be +5', correct: false, feedback: 'Positive divided by negative is negative (-5). Check the inequality symbol.' },
        { label: 'Step 1: Sam should have added 2 to both sides', correct: false, feedback: '-2x means -2 times x, so dividing by -2 is the right inverse move.' },
      ],
      correction: 'Divide by -2 and flip the symbol: x \u2265 -5 (test x = 0: 0 \u2264 10 is true).',
      units: ['ms_alg_u7'],
    },
    diag_slope_inverted_run_rise: {
      code: 'diag_slope_inverted_run_rise',
      title: 'Slope Ratio Inverted (Run over Rise)',
      studentName: 'Priya',
      problem: 'Find the slope between (1, 1) and (3, 7)',
      sampleWork: 'Priya found slope between (1, 1) and (3, 7): Step 1: Run = 3 - 1 = 2, Rise = 7 - 1 = 6 -> Step 2: m = 2/6 = 1/3',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Priya put Run over Rise instead of Rise over Run', correct: true, feedback: 'Correctly spotted. Slope m is vertical change (Rise) divided by horizontal change (Run).' },
        { label: 'Step 1: Rise should be 7 + 1 = 8', correct: false, feedback: 'Rise is the difference 7 - 1 = 6. Look at which number went on top in Step 2.' },
        { label: 'Step 2: 2/6 simplifies to 1/2', correct: false, feedback: '2/6 equals 1/3, but the fraction itself is upside down.' },
      ],
      correction: 'Put Rise on top and Run on bottom: m = 6 / 2 = 3.',
      units: ['ms_geo_u1', 'ms_geo_u2', 'ms_geo_u3'],
    },
    diag_area_perimeter_swap: {
      code: 'diag_area_perimeter_swap',
      title: 'Area vs. Perimeter Formula Swap',
      studentName: 'Devon',
      problem: 'Find the area of a 9 m by 4 m rectangle',
      sampleWork: 'Devon found the area of a 9 m by 4 m rectangle: Step 1: 9 + 4 + 9 + 4 = 26 -> Step 2: Area = 26 sq m',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Devon added all four edges (perimeter) instead of multiplying length by width (area)', correct: true, feedback: 'Correctly spotted. Perimeter adds outer edges; area multiplies base by height to cover the inside.' },
        { label: 'Step 1: 9 + 4 + 9 + 4 equals 24', correct: false, feedback: '9 + 4 + 9 + 4 is 26, which is the perimeter, not the area.' },
        { label: 'Step 2: Area should use cubic meters', correct: false, feedback: 'Area uses square units, while volume uses cubic units. Check the formula used in Step 1.' },
      ],
      correction: 'Multiply length by width: Area = 9 \u00d7 4 = 36 sq m.',
      units: ['ms_geo_u4', 'ms_geo_u5', 'ms_geo_u6', 'ms_geo_u7'],
    },
    diag_median_unsorted: {
      code: 'diag_median_unsorted',
      title: 'Unsorted Median Trap',
      studentName: 'Tessa',
      problem: 'Find the median of 19, 12, 24, 15, 17',
      sampleWork: 'Tessa found the median of 19, 12, 24, 15, 17: Step 1: Pick the middle number in the list -> Step 2: Median = 24',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Tessa picked the middle number before sorting least to greatest', correct: true, feedback: 'Correctly spotted. Median is the middle value only after ordering the data least to greatest.' },
        { label: 'Step 1: Tessa should have added all 5 values and divided by 5', correct: false, feedback: 'Adding and dividing gives the mean, not the median.' },
        { label: 'Step 2: 24 is not the third number listed', correct: false, feedback: '24 is third in the unsorted list, which is why sorting first is required.' },
      ],
      correction: 'Sort least to greatest first: 12, 15, 17, 19, 24 -> middle value (median) = 17.',
      units: ['ms_geo_u8'],
    },
  };

  // Unit-specific IES Error Analysis cases ensuring ALL 30 units (24 core + 6 HS) have tailored cards.
  var UNIT_ERROR_ANALYSIS = {
    ms_rat_u1: {
      code: 'diag_sign_error',
      title: 'Signed Integer Addition (Direction vs. Magnitude)',
      studentName: 'Elena',
      problem: 'Evaluate -8 + 13',
      sampleWork: 'Elena evaluated -8 + 13: Step 1: Add 8 + 13 = 21 -> Step 2: Keep the minus sign -> -21',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Starting at -8 and moving +13 right crosses zero toward positive numbers', correct: true, feedback: 'Correctly spotted. Opposite signs cancel on the number line: -8 + 13 = +5.' },
        { label: 'Step 1: 8 + 13 equals 19', correct: false, feedback: '8 + 13 is 21, but -8 and +13 move in opposite directions.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Rising 13 degrees from -8 lands above zero at +5, not -21.' },
      ],
      correction: 'Move 8 right to reach 0, then 5 more right -> -8 + 13 = 5.',
      units: ['ms_rat_u1'],
    },
    ms_rat_u2: {
      code: 'diag_sign_error',
      title: 'Signed Multiplication (Two Negatives Rule)',
      studentName: 'Marcus',
      problem: 'Evaluate (-4) \u00d7 (-7)',
      sampleWork: 'Marcus evaluated (-4) \u00d7 (-7): Step 1: 4 \u00d7 7 = 28 -> Step 2: Both factors are negative, so answer is -28',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Multiplying two negative numbers produces a POSITIVE product (+28)', correct: true, feedback: 'Correctly spotted. Same signs in multiplication or division always give a positive result.' },
        { label: 'Step 1: 4 \u00d7 7 equals 24', correct: false, feedback: '4 \u00d7 7 = 28 is right; check the sign rule in Step 2.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Taking the opposite of a negative product gives a positive value (+28).' },
      ],
      correction: 'Same signs yield positive: (-4) \u00d7 (-7) = 28.',
      units: ['ms_rat_u2'],
    },
    ms_rat_u3: {
      code: 'diag_whole_num_bias',
      title: 'Fraction-to-Decimal Conversion (Digit Gluing)',
      studentName: 'Nadia',
      problem: 'Convert 3/4 to a decimal',
      sampleWork: 'Nadia converted 3/4: Step 1: Put 3 and 4 after a decimal point -> Step 2: Write 0.34',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: A fraction bar means division (3 \u00f7 4), not gluing numerator and denominator digits', correct: true, feedback: 'Correctly spotted. Divide numerator by denominator: 3 \u00f7 4 = 0.75.' },
        { label: 'Step 2: It should be 0.43 instead of 0.34', correct: false, feedback: 'Swapping the digits still ignores division; 3/4 = 75/100 = 0.75.' },
        { label: 'Both steps are correct', correct: false, feedback: '3/4 is greater than 1/2 (0.50), whereas 0.34 is less than 0.50.' },
      ],
      correction: 'Scale to hundredths or divide: 3/4 = 75/100 = 0.75.',
      units: ['ms_rat_u3'],
    },
    ms_rat_u4: {
      code: 'diag_frac_add_den',
      title: 'Adding Unlike Fractions (Added Denominators)',
      studentName: 'Leo',
      problem: 'Compute 1/2 + 1/3',
      sampleWork: 'Leo computed 1/2 + 1/3: Step 1: Add tops 1 + 1 = 2 -> Step 2: Add bottoms 2 + 3 = 5 -> Answer 2/5',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Leo added the denominators instead of rewriting both fractions with common denominator 6', correct: true, feedback: 'Correctly spotted. Convert to equal-size pieces (3/6 + 2/6) before adding numerators.' },
        { label: 'Step 1: 1 + 1 should be 3', correct: false, feedback: 'Check how Leo combined different-sized fraction pieces without a common denominator.' },
        { label: 'Both steps are correct', correct: false, feedback: '2/5 is smaller than 1/2 alone, so 1/2 + 1/3 cannot be 2/5.' },
      ],
      correction: 'Use common denominator 6: 3/6 + 2/6 = 5/6.',
      units: ['ms_rat_u4'],
    },
    ms_rat_u5: {
      code: 'diag_wrong_inverse',
      title: 'Dividing Signed Fractions (Forgot Reciprocal)',
      studentName: 'Sofia',
      problem: 'Compute (-2/3) \u00f7 (4/5)',
      sampleWork: 'Sofia computed (-2/3) \u00f7 (4/5): Step 1: Multiply straight across (-2 \u00d7 4)/(3 \u00d7 5) -> Step 2: -8/15',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Sofia multiplied by 4/5 instead of multiplying by its reciprocal (5/4)', correct: true, feedback: 'Correctly spotted. Dividing by a fraction multiplies by its reciprocal: (-2/3) \u00d7 (5/4) = -10/12 = -5/6.' },
        { label: 'Step 2: The answer should be positive +8/15', correct: false, feedback: 'Negative divided by positive is negative; the error is not inverting the divisor.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Multiplying straight across solves multiplication, not division.' },
      ],
      correction: 'Multiply by the reciprocal: (-2/3) \u00d7 (5/4) = -10/12 = -5/6.',
      units: ['ms_rat_u5'],
    },
    ms_rat_u6: ERROR_ANALYSIS_CASES.diag_order_ops_ltr,
    ms_rat_u7: {
      code: 'diag_pct_base',
      title: 'Benchmark Percents (Misreading 15% of 80)',
      studentName: 'Hana',
      problem: 'Find 15% of 80',
      sampleWork: 'Hana computed 15% of 80: Step 1: 10% of 80 = 8 -> Step 2: Add 5 to get 8 + 5 = 13',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: 5% of 80 is half of 8 (4), not the raw number 5', correct: true, feedback: 'Correctly spotted. 10% of 80 = 8 and 5% of 80 = 4, so 15% of 80 = 8 + 4 = 12.' },
        { label: 'Step 1: 10% of 80 equals 10', correct: false, feedback: '10% of 80 is 8 (80 \u00f7 10). Check how Hana found the remaining 5%.' },
        { label: 'Both steps are correct', correct: false, feedback: '0.15 \u00d7 80 = 12, not 13.' },
      ],
      correction: '10% of 80 = 8; 5% of 80 = 4; total 15% = 8 + 4 = 12.',
      units: ['ms_rat_u7'],
    },
    ms_rat_u8: {
      code: 'diag_pct_base',
      title: 'Multi-Step Discount Then Tax (Netting Percents)',
      studentName: 'Omar',
      problem: 'A $60 jacket is 20% off, then 10% tax is added.',
      sampleWork: 'Omar calculated: Step 1: -20% + 10% = -10% overall -> Step 2: $60 - $6 = $54.00',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: The 10% tax applies to the discounted $48 sale price, not the original $60', correct: true, feedback: 'Correctly spotted. Successive percents use the new base: 10% of $48 is $4.80 -> $52.80.' },
        { label: 'Step 2: 10% of $60 is $10', correct: false, feedback: '10% of $60 is $6, but tax is computed on the sale price ($48), not $60.' },
        { label: 'Both steps are correct', correct: false, feedback: '0.80 \u00d7 1.10 = 0.88 (a 12% net reduction, not 10%).' },
      ],
      correction: 'Discount first: $60 \u00d7 0.80 = $48. Add 10% tax: $48 + $4.80 = $52.80.',
      units: ['ms_rat_u8'],
    },
    ms_rat_u9: {
      code: 'diag_add_not_mul',
      title: 'Exponent Product Rule (Multiplied Exponents)',
      studentName: 'Kai',
      problem: 'Simplify 2^3 \u00d7 2^4',
      sampleWork: 'Kai simplified 2^3 \u00d7 2^4: Step 1: Keep base 2 -> Step 2: Multiply exponents 3 \u00d7 4 = 12 -> 2^12',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Multiplying matching bases ADDS exponents (3 + 4 = 7), not multiplies them', correct: true, feedback: 'Correctly spotted. (2\u00b72\u00b72)\u00d7(2\u00b72\u00b72\u00b72) has 7 factors of 2 -> 2^7.' },
        { label: 'Step 1: Kai should have multiplied 2 \u00d7 2 = 4 to get 4^7', correct: false, feedback: 'Keep the shared base 2 unchanged and add exponents.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Multiply exponents only for power-of-a-power like (2^3)^4.' },
      ],
      correction: 'Add exponents with matching bases: 2^3 \u00d7 2^4 = 2^(3+4) = 2^7.',
      units: ['ms_rat_u9'],
    },
    ms_rat_u10: {
      code: 'diag_like_terms',
      title: 'Combining Radicals (Added Under the Root)',
      studentName: 'Avery',
      problem: 'Simplify 2\u221a3 + 5\u221a3',
      sampleWork: 'Avery simplified 2\u221a3 + 5\u221a3: Step 1: Add outer numbers 2 + 5 = 7 -> Step 2: Add radicands 3 + 3 = 6 -> 7\u221a6',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Like radicals keep the same radicand (\u221a3) unchanged when adding coefficients', correct: true, feedback: 'Correctly spotted. Just like 2x + 5x = 7x, 2\u221a3 + 5\u221a3 = 7\u221a3.' },
        { label: 'Step 1: Outer numbers should be multiplied (2 \u00d7 5 = 10)', correct: false, feedback: 'Adding outer coefficients (2 + 5 = 7) is right; only the radicand must stay \u221a3.' },
        { label: 'Both steps are correct', correct: false, feedback: '2\u221a3 + 5\u221a3 \u2248 12.12, whereas 7\u221a6 \u2248 17.15.' },
      ],
      correction: 'Keep the shared radical \u221a3: (2 + 5)\u221a3 = 7\u221a3.',
      units: ['ms_rat_u10'],
    },
    ms_alg_u1: {
      code: 'diag_additive_equiv',
      title: 'Unit Rates & Ratio Tables (Additive Scaling)',
      studentName: 'Chloe',
      problem: '3 notebooks cost $12. Find the cost of 5 notebooks.',
      sampleWork: 'Chloe reasoned: Step 1: 5 is 2 more than 3 -> Step 2: Add $2 to $12 -> $14',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Ratios scale multiplicatively by the unit rate ($4 each), not by adding 2', correct: true, feedback: 'Correctly spotted. Unit rate is $12 \u00f7 3 = $4 per notebook, so 5 notebooks cost 5 \u00d7 $4 = $20.' },
        { label: 'Step 1: 5 is 3 more than 3', correct: false, feedback: '5 - 3 = 2 is fine, but you must multiply 2 extra notebooks by $4 each ($8), not add $2.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Each notebook costs $4, so 2 more notebooks add $8 ($20 total).' },
      ],
      correction: 'Find unit rate ($12 \u00f7 3 = $4/notebook), then multiply: 5 \u00d7 $4 = $20.',
      units: ['ms_alg_u1'],
    },
    ms_alg_u2: {
      code: 'diag_ratio_scale',
      title: 'Constant of Proportionality (Inverted x/y)',
      studentName: 'Diego',
      problem: 'If y = kx and y = 24 when x = 6, find k.',
      sampleWork: 'Diego computed: Step 1: k = x / y -> Step 2: k = 6 / 24 = 1/4',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Constant of proportionality is k = y / x (output divided by input), not x / y', correct: true, feedback: 'Correctly spotted. Solve 24 = k(6) by dividing 24 by 6 -> k = 4.' },
        { label: 'Step 2: 6 / 24 simplifies to 1/3', correct: false, feedback: '6/24 = 1/4 is simplified right, but the ratio itself is inverted.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Check: if k = 1/4, then y = (1/4)(6) = 1.5, not 24.' },
      ],
      correction: 'Divide y by x: k = 24 / 6 = 4 (so y = 4x).',
      units: ['ms_alg_u2'],
    },
    ms_alg_u3: {
      code: 'diag_like_terms',
      title: 'Combining Like Terms (Mixing Variable & Constant)',
      studentName: 'Zoe',
      problem: 'Simplify 4x + 5 + 2x',
      sampleWork: 'Zoe simplified 4x + 5 + 2x: Step 1: Add 4x + 5 = 9x -> Step 2: 9x + 2x = 11x',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: 5 is a constant without x and cannot be combined with 4x', correct: true, feedback: 'Correctly spotted. Combine only like terms: (4x + 2x) + 5 = 6x + 5.' },
        { label: 'Step 2: 9x + 2x equals 11x\u00b2', correct: false, feedback: 'Adding x-terms keeps x (not x\u00b2); the mistake is adding 4x + 5 in Step 1.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Test x = 1: 4(1) + 5 + 2(1) = 11, but for x = 2: 4(2)+5+2(2)=17 while 11(2)=22.' },
      ],
      correction: 'Group like terms: (4x + 2x) + 5 = 6x + 5.',
      units: ['ms_alg_u3'],
    },
    ms_alg_u4: ERROR_ANALYSIS_CASES.diag_distribute_second_term,
    ms_alg_u5: ERROR_ANALYSIS_CASES.diag_wrong_inverse,
    ms_alg_u6: ERROR_ANALYSIS_CASES.diag_one_side_only,
    ms_alg_u7: ERROR_ANALYSIS_CASES.diag_inequality_flip_sign,
    ms_alg_u8: {
      code: 'diag_wrong_inverse',
      title: 'Literal Equations & Substitution (Wrong Inverse)',
      studentName: 'Liam',
      problem: 'Solve d = r \u00d7 t for t',
      sampleWork: 'Liam solved d = r \u00d7 t for t: Step 1: Subtract r from both sides -> Step 2: t = d - r',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Because r multiplies t, undo multiplication by DIVIDING both sides by r', correct: true, feedback: 'Correctly spotted. Dividing by r isolates t: t = d / r.' },
        { label: 'Step 2: It should be t = r - d', correct: false, feedback: 'Neither subtraction undoes multiplication r \u00d7 t.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Test d = 120, r = 60: t = 120 / 60 = 2 hours, not 120 - 60 = 60.' },
      ],
      correction: 'Divide both sides by r: t = d / r.',
      units: ['ms_alg_u8'],
    },
    ms_alg_u9: {
      code: 'diag_one_side_only',
      title: 'Systems Elimination (Dropped Right-Side Sum)',
      studentName: 'Mia',
      problem: 'Solve x + y = 12 and x - y = 4',
      sampleWork: 'Mia added the equations: Step 1: 2x = 12 -> Step 2: x = 6, y = 6',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Mia added the left sides (2x) but forgot to add the right sides (12 + 4 = 16)', correct: true, feedback: 'Correctly spotted. Adding both sides gives 2x = 16 -> x = 8, y = 4.' },
        { label: 'Step 1: Adding +y and -y leaves 2y', correct: false, feedback: '+y + (-y) = 0 cancels cleanly; the right side must also be summed.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Check x = 6, y = 6 in x - y = 4: 6 - 6 = 0 \u2260 4.' },
      ],
      correction: 'Add both sides: 2x = 16 -> x = 8, then 8 + y = 12 -> y = 4.',
      units: ['ms_alg_u9'],
    },
    ms_alg_u10: {
      code: 'diag_sign_error',
      title: 'Quadratic Roots (Sign of Zero-Product Root)',
      studentName: 'Noah',
      problem: 'Solve (x - 7)(x + 2) = 0',
      sampleWork: 'Noah solved (x - 7)(x + 2) = 0: Step 1: Read the constants inside parentheses -> Step 2: x = -7 or x = 2',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Setting x - 7 = 0 gives x = +7 and x + 2 = 0 gives x = -2 (opposite signs)', correct: true, feedback: 'Correctly spotted. Solve each linear factor equal to zero: x - 7 = 0 -> x = 7.' },
        { label: 'Step 1: You must multiply (x - 7)(x + 2) before solving', correct: false, feedback: 'Factored form is already ready for the Zero-Product Property.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Check x = -7: (-7 - 7)(-7 + 2) = (-14)(-5) = 70 \u2260 0.' },
      ],
      correction: 'Set each factor to 0: x - 7 = 0 -> x = 7; x + 2 = 0 -> x = -2.',
      units: ['ms_alg_u10'],
    },
    ms_geo_u1: {
      code: 'diag_sign_error',
      title: 'Coordinate Distance Across Zero (Subtracted Magnitudes)',
      studentName: 'Aria',
      problem: 'Find the distance between (2, -3) and (2, 5)',
      sampleWork: 'Aria computed distance: Step 1: Ignore negative sign -> Step 2: 5 - 3 = 2 units',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Because -3 and +5 are on opposite sides of zero, total distance is |5 - (-3)| = 5 + 3 = 8', correct: true, feedback: 'Correctly spotted. Crossing the axis adds the distances to zero: 3 + 5 = 8 units.' },
        { label: 'Step 2: You should subtract the x-coordinates 2 - 2 = 0', correct: false, feedback: 'The points share x = 2, so the segment is vertical along y.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Counting grid units from y = -3 up to y = 5 gives 8 units, not 2.' },
      ],
      correction: 'Count 3 units from -3 to 0 plus 5 units from 0 to 5 = 8 units.',
      units: ['ms_geo_u1'],
    },
    ms_geo_u2: ERROR_ANALYSIS_CASES.diag_slope_inverted_run_rise,
    ms_geo_u3: {
      code: 'diag_slope_inverted_run_rise',
      title: 'Slope-Intercept Model (Swapped Slope & y-Intercept)',
      studentName: 'Ethan',
      problem: 'A club charges a $25 sign-up fee plus $15 per month.',
      sampleWork: 'Ethan wrote: Step 1: Put $25 with m -> Step 2: C = 25m + 15',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: The recurring rate ($15/month) multiplies m, while the one-time $25 fee is the y-intercept b', correct: true, feedback: 'Correctly spotted. Rate of change is slope (15m) and starting value is b (+ 25): C = 15m + 25.' },
        { label: 'Step 2: Combine 25m + 15 = 40m', correct: false, feedback: '25m and 15 are not like terms; fix which number is the monthly rate.' },
        { label: 'Both steps are correct', correct: false, feedback: 'At m = 0 months, C = 25(0) + 15 = $15 instead of the $25 sign-up fee.' },
      ],
      correction: 'Slope = $15/month, y-intercept = $25 -> C = 15m + 25.',
      units: ['ms_geo_u3'],
    },
    ms_geo_u4: {
      code: 'diag_wrong_quantity',
      title: 'Triangle Angle Sum (Stopped Before Subtracting from 180\u00b0)',
      studentName: 'Grace',
      problem: 'A triangle has angles 48\u00b0 and 67\u00b0. Find the third angle.',
      sampleWork: 'Grace computed: Step 1: Add the known angles 48\u00b0 + 67\u00b0 = 115\u00b0 -> Step 2: Third angle = 115\u00b0',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: 115\u00b0 is the sum of the first two angles; subtract from 180\u00b0 to find the third angle (65\u00b0)', correct: true, feedback: 'Correctly spotted. Triangle angles total 180\u00b0, so 180\u00b0 - 115\u00b0 = 65\u00b0.' },
        { label: 'Step 1: 48 + 67 equals 105', correct: false, feedback: '48 + 67 = 115 is accurate; the missing step is subtracting from 180\u00b0.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Check sum: 48 + 67 + 115 = 230\u00b0, which exceeds 180\u00b0.' },
      ],
      correction: 'Subtract the sum from 180\u00b0: 180\u00b0 - (48\u00b0 + 67\u00b0) = 180\u00b0 - 115\u00b0 = 65\u00b0.',
      units: ['ms_geo_u4'],
    },
    ms_geo_u5: ERROR_ANALYSIS_CASES.diag_area_perimeter_swap,
    ms_geo_u6: {
      code: 'diag_area_partial',
      title: 'Prism Surface Area (Counted Only 3 Visible Faces)',
      studentName: 'Lucas',
      problem: 'Find total surface area of a 5 in \u00d7 4 in \u00d7 3 in rectangular prism.',
      sampleWork: 'Lucas calculated: Step 1: Front 5\u00d73=15, Top 5\u00d74=20, Side 4\u00d73=12 -> Step 2: Total SA = 15 + 20 + 12 = 47 sq in',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: A rectangular prism has 6 faces (2 of each pair), so double 47 to get 94 sq in', correct: true, feedback: 'Correctly spotted. Include top+bottom, front+back, and left+right: 2(20 + 15 + 12) = 94 sq in.' },
        { label: 'Step 1: Multiply 5 \u00d7 4 \u00d7 3 = 60 instead', correct: false, feedback: '5 \u00d7 4 \u00d7 3 = 60 gives volume, not surface area.' },
        { label: 'Both steps are correct', correct: false, feedback: '47 sq in only covers 3 of the 6 faces of the box.' },
      ],
      correction: 'Double the three face pairs: SA = 2(20 + 15 + 12) = 94 sq in.',
      units: ['ms_geo_u6'],
    },
    ms_geo_u7: {
      code: 'diag_forgot_divide',
      title: 'Pythagorean Theorem (Forgot Final Square Root)',
      studentName: 'Maya',
      problem: 'A right triangle has legs a = 6 and b = 8. Find hypotenuse c.',
      sampleWork: 'Maya solved: Step 1: 6\u00b2 + 8\u00b2 = 36 + 64 = 100 -> Step 2: Hypotenuse c = 100',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: 100 equals c\u00b2, not c; take the square root \u221a100 = 10 to find c', correct: true, feedback: 'Correctly spotted. a\u00b2 + b\u00b2 gives c\u00b2, so take \u221a100 = 10.' },
        { label: 'Step 1: Compute 6 + 8 = 14 instead of squaring', correct: false, feedback: 'Squaring the legs first (6\u00b2 + 8\u00b2 = 100) is required by a\u00b2 + b\u00b2 = c\u00b2.' },
        { label: 'Both steps are correct', correct: false, feedback: 'A triangle with legs 6 and 8 cannot have a third side of length 100.' },
      ],
      correction: 'c\u00b2 = 36 + 64 = 100 -> c = \u221a100 = 10.',
      units: ['ms_geo_u7'],
    },
    ms_geo_u8: ERROR_ANALYSIS_CASES.diag_median_unsorted,
    ms_geo_u9: {
      code: 'diag_wrong_quantity',
      title: 'Right-Triangle Trig (Swapped Sine & Cosine)',
      studentName: 'Owen',
      problem: 'In a right triangle with opposite = 6, adjacent = 8, hypotenuse = 10, find sin(\u03b8).',
      sampleWork: 'Owen wrote: Step 1: Use adjacent / hypotenuse -> Step 2: sin(\u03b8) = 8/10 = 4/5',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Adjacent/Hypotenuse is cos(\u03b8); sin(\u03b8) is Opposite/Hypotenuse = 6/10 = 3/5', correct: true, feedback: 'Correctly spotted. Remember SOH-CAH-TOA: Sine uses Opposite over Hypotenuse.' },
        { label: 'Step 2: 8/10 reduces to 3/4', correct: false, feedback: '8/10 reduces to 4/5, which is cosine, not sine.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Opposite side is 6, so sin(\u03b8) = 6/10 = 3/5.' },
      ],
      correction: 'SOH: sin(\u03b8) = Opposite / Hypotenuse = 6/10 = 3/5.',
      units: ['ms_geo_u9'],
    },
    ms_geo_u10: {
      code: 'diag_area_perimeter_swap',
      title: 'Circle Area vs. Circumference (2\u03c0r Instead of \u03c0r\u00b2)',
      studentName: 'Zara',
      problem: 'Find the area of a circle with radius r = 6 cm (\u03c0 \u2248 3.14).',
      sampleWork: 'Zara computed: Step 1: Multiply 2 \u00d7 3.14 \u00d7 6 -> Step 2: Area = 37.68 sq cm',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: 2\u03c0r finds circumference; circle area squares the radius (\u03c0r\u00b2 = 3.14 \u00d7 36 = 113.04)', correct: true, feedback: 'Correctly spotted. Square the radius (6\u00b2 = 36) before multiplying by \u03c0.' },
        { label: 'Step 2: 2 \u00d7 3.14 \u00d7 6 equals 18.84', correct: false, feedback: '2 \u00d7 3.14 \u00d7 6 is 37.68, which is circumference, not area.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Area measures square units inside the circle using \u03c0r\u00b2.' },
      ],
      correction: 'Use A = \u03c0r\u00b2: 3.14 \u00d7 6\u00b2 = 3.14 \u00d7 36 = 113.04 sq cm.',
      units: ['ms_geo_u10'],
    },
    ms_rat_u11: {
      code: 'diag_wrong_operation',
      title: 'Logarithm as Exponent vs. Division (log\u2083(81))',
      studentName: 'Nadia',
      problem: 'Evaluate log\u2083(81).',
      sampleWork: 'Nadia divided: Step 1: Compute 81 \u00f7 3 -> Step 2: log\u2083(81) = 27',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: log\u2083(81) asks what exponent on 3 equals 81 (3^4 = 81 -> 4), not 81 \u00f7 3', correct: true, feedback: 'Correctly spotted. Logarithms find the exponent: 3^4 = 81, so log\u2083(81) = 4.' },
        { label: 'Step 2: 81 \u00f7 3 equals 29', correct: false, feedback: '81 \u00f7 3 is 27, but division is the wrong operation for a logarithm.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Check: 3^27 is huge, whereas 3^4 = 81.' },
      ],
      correction: 'Rewrite as 3^x = 81 -> 3^4 = 81, so log\u2083(81) = 4.',
      units: ['ms_rat_u11'],
    },
    ms_alg_u11: {
      code: 'diag_sign_error',
      title: 'Rational Domain Restriction Sign Flip',
      studentName: 'Tariq',
      problem: 'Find the excluded x-value for f(x) = (x + 5) / (x \u2212 4).',
      sampleWork: 'Tariq wrote: Step 1: Read \u22124 from denominator -> Step 2: Excluded value is x = \u22124',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 2: Setting x \u2212 4 = 0 gives x = +4 (plugging in \u22124 gives denominator \u22128, not 0)', correct: true, feedback: 'Correctly spotted. Solve denom = 0: x \u2212 4 = 0 -> x = 4.' },
        { label: 'Step 1: The numerator x + 5 determines the excluded value', correct: false, feedback: 'Only zeros of the denominator are excluded from the domain.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Check: (\u22124) \u2212 4 = \u22128 \u2260 0, whereas 4 \u2212 4 = 0.' },
      ],
      correction: 'Set denominator equal to zero: x \u2212 4 = 0 -> x = 4 is excluded.',
      units: ['ms_alg_u11'],
    },
    ms_geo_u11: {
      code: 'diag_pct_base',
      title: 'Conditional Probability Denominator (Full Total vs. Given Group)',
      studentName: 'Elena',
      problem: 'Of 30 students, 12 play soccer and 8 of those also play basketball. Find P(Basketball | Soccer).',
      sampleWork: 'Elena computed: Step 1: Divide 8 by all 30 students -> Step 2: P(B | S) = 8/30 = 4/15',
      question: 'Which step has the mistake?',
      choices: [
        { label: 'Step 1: Given Soccer restricts the denominator to the 12 soccer players (8/12 = 2/3)', correct: true, feedback: 'Correctly spotted. P(A | B) divides by the size of the given condition B.' },
        { label: 'Step 2: 8/30 reduces to 2/3', correct: false, feedback: '8/30 reduces to 4/15; the denominator should be 12, not 30.' },
        { label: 'Both steps are correct', correct: false, feedback: 'Conditional probability P(B | S) uses only the 12 students in group S.' },
      ],
      correction: 'Divide by the given condition total (12): P(Basketball | Soccer) = 8/12 = 2/3.',
      units: ['ms_geo_u11'],
    },
  };
  Object.keys(UNIT_ERROR_ANALYSIS).forEach(function (uid) {
    if (!Object.prototype.hasOwnProperty.call(ERROR_ANALYSIS_CASES, uid)) {
      ERROR_ANALYSIS_CASES[uid] = UNIT_ERROR_ANALYSIS[uid];
    }
  });

  function errorAnalysisForUnit(unitId, strandKey) {
    var uid = String(unitId || '').trim();
    if (uid && Object.prototype.hasOwnProperty.call(UNIT_ERROR_ANALYSIS, uid)) {
      return clone(UNIT_ERROR_ANALYSIS[uid]);
    }
    var keys = Object.keys(ERROR_ANALYSIS_CASES);
    if (uid) {
      for (var i = 0; i < keys.length; i++) {
        var c = ERROR_ANALYSIS_CASES[keys[i]];
        if (Array.isArray(c.units) && c.units.indexOf(uid) >= 0) return clone(c);
      }
    }
    if (strandKey === 'rational') return clone(ERROR_ANALYSIS_CASES.diag_order_ops_ltr);
    if (strandKey === 'geometry') return clone(ERROR_ANALYSIS_CASES.diag_slope_inverted_run_rise);
    return clone(ERROR_ANALYSIS_CASES.diag_wrong_inverse);
  }

  function errorAnalysisForItem(it, unitId, strandKey) {
    if (it && Array.isArray(it.diagChecks)) {
      for (var i = 0; i < it.diagChecks.length; i++) {
        var dc = it.diagChecks[i] && it.diagChecks[i].code;
        if (dc && ERROR_ANALYSIS_CASES[dc]) return clone(ERROR_ANALYSIS_CASES[dc]);
      }
    }
    return errorAnalysisForUnit(unitId, strandKey);
  }

  // ===========================================================================
  // Wave 18A: 3-Part Connected Performance Tasks (Model -> Equation -> Evaluate)
  // Covers all 3 strands (rational, algebra, geometry) + HS capstones
  // (exp_log, systems, normal_data, quadratics). Strictly opt-in (default OFF).
  // ===========================================================================
  var PERFORMANCE_TASKS = {
    rational: {
      id: 'ms_perf_rational',
      key: 'rational',
      strand: 'rational',
      title: '3-Part Performance Task: High-Altitude Weather Balloon',
      scenario: 'A weather balloon launches at sea level where the air temperature is -12\u00b0C. As the balloon rises, the temperature drops steadily by 18\u00b0C over 3 kilometers.',
      parts: [
        {
          part: 'a',
          role: 'Identify Rate',
          prompt: 'Part A (Identify Rate): What is the constant rate of temperature change per kilometer (in \u00b0C/km, include sign)?',
          target: '-6',
          answerKind: 'number',
          placeholder: 'e.g. -6',
          hint: 'Divide the temperature change (-18\u00b0C) by the 3 km rise.',
        },
        {
          part: 'b',
          role: 'Write Equation',
          prompt: 'Part B (Write Equation): Write a linear equation giving temperature y (\u00b0C) at altitude x km.',
          target: 'y = -6x - 12',
          acceptedAnswers: ['-6x - 12', 'y = -12 - 6x', '-12 - 6x'],
          answerKind: 'equation',
          placeholder: 'e.g. y = -6x - 12',
          hint: 'Use y = (rate)x + (starting temperature) with starting value -12.',
        },
        {
          part: 'c',
          role: 'Evaluate & Interpret',
          prompt: 'Part C (Evaluate in Context): Use your equation to find the temperature (\u00b0C) at altitude x = 5 km.',
          target: '-42',
          answerKind: 'number',
          placeholder: 'e.g. -42',
          hint: 'Substitute x = 5 into your equation: (-6)(5) - 12.',
        },
      ],
      carryRule: { kind: 'linear_slope', b: -12, evalX: 5 },
      solutionSteps: [
        'Part A: Rate = -18 \u00f7 3 = -6\u00b0C per km.',
        'Part B: Start at -12 with rate -6 -> y = -6x - 12.',
        'Part C: At x = 5 km, y = -6(5) - 12 = -30 - 12 = -42\u00b0C.',
      ],
    },
    algebra: {
      id: 'ms_perf_algebra',
      key: 'algebra',
      strand: 'algebra',
      title: '3-Part Performance Task: City Bike-Share Pricing Model',
      scenario: 'A city bike-share charges a fixed $5 unlock fee plus a constant hourly rate. A 3-hour ride costs $14 in total.',
      parts: [
        {
          part: 'a',
          role: 'Identify Unit Rate',
          prompt: 'Part A (Identify Rate): What is the hourly rental rate ($ per hour)?',
          target: '3',
          acceptedAnswers: ['$3'],
          answerKind: 'number',
          placeholder: 'e.g. 3',
          hint: 'Subtract the $5 unlock fee from $14 ($9), then divide by 3 hours.',
        },
        {
          part: 'b',
          role: 'Write Equation',
          prompt: 'Part B (Write Equation): Write an equation for total cost y ($) after x hours.',
          target: 'y = 3x + 5',
          acceptedAnswers: ['3x + 5', 'y = 5 + 3x', '5 + 3x'],
          answerKind: 'equation',
          placeholder: 'e.g. y = 3x + 5',
          hint: 'Combine your hourly rate times x with the $5 unlock fee: y = mx + 5.',
        },
        {
          part: 'c',
          role: 'Evaluate in Context',
          prompt: 'Part C (Evaluate in Context): What is the total cost ($) for a 6-hour ride?',
          target: '23',
          acceptedAnswers: ['$23'],
          answerKind: 'number',
          placeholder: 'e.g. 23',
          hint: 'Substitute x = 6 into your equation: 3(6) + 5.',
        },
      ],
      carryRule: { kind: 'linear_slope', b: 5, evalX: 6 },
      solutionSteps: [
        'Part A: (14 - 5) \u00f7 3 = 9 \u00f7 3 = $3 per hour.',
        'Part B: Total cost equation: y = 3x + 5.',
        'Part C: For x = 6 hours, y = 3(6) + 5 = 18 + 5 = $23.',
      ],
    },
    geometry: {
      id: 'ms_perf_geometry',
      key: 'geometry',
      strand: 'geometry',
      title: '3-Part Performance Task: Community Garden & Patio Layout',
      scenario: 'A rectangular community garden is 8 meters wide and x meters long, attached to a fixed 16 sq m stone patio.',
      parts: [
        {
          part: 'a',
          role: 'Identify Rate of Area',
          prompt: 'Part A (Identify Rate): How many square meters of area are added for each 1-meter increase in garden length?',
          target: '8',
          answerKind: 'number',
          placeholder: 'e.g. 8',
          hint: 'Each 1-meter strip of an 8-meter-wide rectangle adds 8 sq m.',
        },
        {
          part: 'b',
          role: 'Write Area Equation',
          prompt: 'Part B (Write Equation): Write an equation for total area y (garden + 16 sq m patio) in terms of length x.',
          target: 'y = 8x + 16',
          acceptedAnswers: ['8x + 16', 'y = 16 + 8x', '16 + 8x'],
          answerKind: 'equation',
          placeholder: 'e.g. y = 8x + 16',
          hint: 'Total area = (width \u00d7 length) + patio area = 8x + 16.',
        },
        {
          part: 'c',
          role: 'Evaluate in Context',
          prompt: 'Part C (Evaluate in Context): What is the total area (sq m) when the garden length is x = 10 meters?',
          target: '96',
          answerKind: 'number',
          placeholder: 'e.g. 96',
          hint: 'Substitute x = 10 into your equation: 8(10) + 16.',
        },
      ],
      carryRule: { kind: 'linear_slope', b: 16, evalX: 10 },
      solutionSteps: [
        'Part A: Width is 8 m, so each extra meter of length adds 8 sq m.',
        'Part B: Total area y = 8x + 16.',
        'Part C: When x = 10 m, y = 8(10) + 16 = 80 + 16 = 96 sq m.',
      ],
    },
    exp_log: {
      id: 'ms_perf_exp_log',
      key: 'exp_log',
      strand: 'rational',
      title: '3-Part Performance Task: Bioreactor Exponential Growth & Scientific Scale',
      scenario: 'A lab bioreactor begins with 250 cells at hour 0 and reaches 500 cells after 1 hour under constant exponential growth y = a \u00b7 b^x.',
      hsVisual: { kind: 'exp_growth_curve', caption: 'Bioreactor Growth \u00b7 y = 250 \u00b7 b^x', yIntLabel: '(0, 250)', subLabel: 'Part A: b \u00b7 Part B: y = a\u00b7b^x \u00b7 Part C: Scientific notation at x = 4' },
      parts: [
        {
          part: 'a',
          role: 'Identify Growth Factor',
          prompt: 'Part A (Identify Growth Factor): What is the hourly growth factor b?',
          target: '2',
          answerKind: 'number',
          placeholder: 'e.g. 2',
          hint: 'Divide the hour-1 population (500) by the starting population (250).',
        },
        {
          part: 'b',
          role: 'Write Exponential Model',
          prompt: 'Part B (Write Rule): Write the exponential model for cell count y after x hours (e.g., y = 250 * 2^x).',
          target: 'y = 250 * 2^x',
          acceptedAnswers: ['250 * 2^x', 'y = 250(2)^x', '250(2)^x', 'y = 250*2^x', '250*2^x'],
          answerKind: 'expression',
          placeholder: 'e.g. y = 250 * 2^x',
          hint: 'Use y = initial \u00d7 (growth factor)^x with initial = 250.',
        },
        {
          part: 'c',
          role: 'Evaluate in Scientific Notation',
          prompt: 'Part C (Evaluate in Scientific Notation): Find the cell count at x = 4 hours and write your answer in scientific notation (e.g., 4 \u00d7 10^3 or 4e3).',
          target: '4 \u00d7 10^3',
          acceptedAnswers: ['4.0 \u00d7 10^3', '4*10^3', '4e3'],
          answerKind: 'scientific',
          placeholder: 'e.g. 4 x 10^3',
          hint: 'Compute 250 \u00d7 2^4 = 250 \u00d7 16 = 4000, then write 4000 in scientific notation.',
        },
      ],
      carryRule: { kind: 'exponential', init: 250, evalT: 4 },
      solutionSteps: [
        'Part A: Growth factor b = 500 \u00f7 250 = 2.',
        'Part B: Exponential model: y = 250 \u00d7 2^x.',
        'Part C: At x = 4, y = 250 \u00d7 16 = 4,000 = 4 \u00d7 10^3 cells.',
      ],
    },
    systems: {
      id: 'ms_perf_systems',
      key: 'systems',
      strand: 'algebra',
      title: '3-Part Performance Task: Robotics Club Supply System',
      scenario: 'A robotics club buys kits (x dollars each) and sensors (y dollars each). Order 1 follows x + y = 14 and Order 2 follows x \u2212 y = 6.',
      hsVisual: { kind: 'systems_graph', minX: -2, maxX: 14, minY: -2, maxY: 14, line1: [0, 14, 14, 0], line2: [6, 0, 14, 8], ix: 10, iy: 4, label1: 'x + y = 14', label2: 'x \u2212 y = 6', intersectionLabel: '(x, y) = ?' },
      parts: [
        {
          part: 'a',
          role: 'Solve for Kit Price',
          prompt: 'Part A (Identify Kit Price): Add the two equations to find the cost x ($) of 1 kit.',
          target: '10',
          acceptedAnswers: ['$10'],
          answerKind: 'number',
          placeholder: 'e.g. 10',
          hint: 'Adding (x + y = 14) and (x - y = 6) gives 2x = 20.',
        },
        {
          part: 'b',
          role: 'Write Solution Point',
          prompt: 'Part B (Write Solution Point): Write the full system solution as an ordered pair (x, y) or x = ..., y = ....',
          target: '(10, 4)',
          answerKind: 'point',
          placeholder: 'e.g. (10, 4)',
          hint: 'Substitute x = 10 into x + y = 14 to find y = 4, then write (10, 4).',
        },
        {
          part: 'c',
          role: 'Evaluate Combined Order',
          prompt: 'Part C (Evaluate in Context): What is the total cost ($) of 3 kits and 2 sensors (3x + 2y)?',
          target: '38',
          acceptedAnswers: ['$38'],
          answerKind: 'number',
          placeholder: 'e.g. 38',
          hint: 'Substitute x = 10 and y = 4 into 3x + 2y: 3(10) + 2(4).',
        },
      ],
      carryRule: { kind: 'system_x', sumXY: 14, cx: 3, cy: 2 },
      solutionSteps: [
        'Part A: Add equations: 2x = 20 -> x = $10 per kit.',
        'Part B: 10 + y = 14 -> y = 4, so the solution point is (10, 4).',
        'Part C: 3(10) + 2(4) = 30 + 8 = $38.',
      ],
    },
    quadratics: {
      id: 'ms_perf_quadratics',
      key: 'quadratics',
      strand: 'algebra',
      title: '3-Part Performance Task: Quadratic Roots & Rocket Height Offset',
      scenario: 'A model rocket test curve is modeled by h(x) = x\u00b2 \u2212 5x \u2212 14, where one root is x = -2.',
      hsVisual: { kind: 'quadratic_box', mode: 'parabola', caption: 'h(x) = x\u00b2 \u2212 5x \u2212 14', root1Label: 'r\u2081 = \u22122', root2Label: 'r\u2082 = ?', subLabel: 'Part A: Positive root \u00b7 Part B: Solution set \u00b7 Part C: h(10)' },
      parts: [
        {
          part: 'a',
          role: 'Identify Positive Root',
          prompt: 'Part A (Identify Positive Root): Factor x\u00b2 \u2212 5x \u2212 14 = 0 and enter the positive solution for x.',
          target: '7',
          answerKind: 'number',
          placeholder: 'e.g. 7',
          hint: 'Find two integers that multiply to -14 and add to -5: -7 and +2 -> (x - 7)(x + 2) = 0.',
        },
        {
          part: 'b',
          role: 'Write Full Solution Set',
          prompt: 'Part B (Write Solution Set): Write BOTH solutions of x\u00b2 \u2212 5x \u2212 14 = 0 as a solution set (e.g., x = -2, 7 or {-2, 7}).',
          target: '{-2, 7}',
          acceptedAnswers: ['x = -2, 7', '-2, 7'],
          answerKind: 'solution_set',
          placeholder: 'e.g. {-2, 7} or x = -2, 7',
          hint: 'Include both roots from (x + 2)(x - 7) = 0: -2 and 7.',
        },
        {
          part: 'c',
          role: 'Evaluate Function',
          prompt: 'Part C (Evaluate in Context): Evaluate h(10) = (10 \u2212 r\u2082)(10 + 2) at x = 10.',
          target: '36',
          answerKind: 'number',
          placeholder: 'e.g. 36',
          hint: 'Compute 10\u00b2 - 5(10) - 14 = 100 - 50 - 14 (or (10 - 7)(10 + 2)).',
        },
      ],
      carryRule: { kind: 'quadratic_root', otherRoot: -2, evalX: 10 },
      solutionSteps: [
        'Part A: (x - 7)(x + 2) = 0 -> positive root is x = 7.',
        'Part B: Full solution set is {-2, 7} (or x = -2, 7).',
        'Part C: h(10) = (10 - 7)(10 + 2) = 3 \u00d7 12 = 36.',
      ],
    },
    normal_data: {
      id: 'ms_perf_normal_data',
      key: 'normal_data',
      strand: 'geometry',
      title: '3-Part Performance Task: Precision Bolt Quality-Control Range',
      scenario: 'Manufactured bolt lengths follow a normal distribution with mean \u03bc = 50 mm. A bolt measuring 56 mm has z-score z = 3.',
      hsVisual: { kind: 'normal_curve', caption: 'Quality Control \u00b7 \u03bc = 50 mm, z(56) = 3', subLabel: 'Part A: \u03c3 \u00b7 Part B: \u00b11\u03c3 interval \u00b7 Part C: \u03bc + 2\u03c3' },
      parts: [
        {
          part: 'a',
          role: 'Identify Standard Deviation',
          prompt: 'Part A (Identify Spread): Using z = (x \u2212 \u03bc) / \u03c3, find the standard deviation \u03c3 (mm).',
          target: '2',
          answerKind: 'number',
          placeholder: 'e.g. 2',
          hint: 'Solve 3 = (56 - 50) / \u03c3 -> 3 = 6 / \u03c3.',
        },
        {
          part: 'b',
          role: 'Write Passing Interval',
          prompt: 'Part B (Write Acceptance Interval): Bolts within \u00b11\u03c3 of the mean (inclusive) pass inspection. Write the passing compound inequality or interval for length x (e.g., 48 <= x <= 52 or [48, 52]).',
          target: '48 <= x <= 52',
          acceptedAnswers: ['[48, 52]', '48 \u2264 x \u2264 52'],
          answerKind: 'compound_inequality',
          placeholder: 'e.g. 48 <= x <= 52 or [48, 52]',
          hint: 'Subtract \u03c3 from 50 for the lower bound and add \u03c3 to 50 for the upper bound.',
        },
        {
          part: 'c',
          role: 'Evaluate Upper Threshold',
          prompt: 'Part C (Evaluate z = +2 Bound): What bolt length (mm) sits at z = +2 standard deviations above the mean (\u03bc + 2\u03c3)?',
          target: '54',
          answerKind: 'number',
          placeholder: 'e.g. 54',
          hint: 'Compute 50 + 2(\u03c3).',
        },
      ],
      carryRule: { kind: 'normal_sd', mean: 50, zEval: 2 },
      solutionSteps: [
        'Part A: 3 = (56 - 50) / \u03c3 -> 6 / 3 = 2 mm.',
        'Part B: 50 \u00b1 2 gives 48 <= x <= 52 (or [48, 52]).',
        'Part C: \u03bc + 2\u03c3 = 50 + 2(2) = 54 mm.',
      ],
    },
  };

  function performanceTaskForUnit(unitId, strandKey) {
    var uid = String(unitId || '').trim();
    if (uid === 'ms_rat_u9' || uid === 'ms_rat_u10' || uid === 'ms_rat_u11') return clone(PERFORMANCE_TASKS.exp_log);
    if (uid === 'ms_alg_u9' || uid === 'ms_alg_u11') return clone(PERFORMANCE_TASKS.systems);
    if (uid === 'ms_alg_u10') return clone(PERFORMANCE_TASKS.quadratics);
    if (uid === 'ms_geo_u9' || uid === 'ms_geo_u10' || uid === 'ms_geo_u11') return clone(PERFORMANCE_TASKS.normal_data);
    if (strandKey === 'rational') return clone(PERFORMANCE_TASKS.rational);
    if (strandKey === 'geometry') return clone(PERFORMANCE_TASKS.geometry);
    return clone(PERFORMANCE_TASKS.algebra);
  }

  // ===========================================================================
  // Embedded CSS for Offline Secondary Math Student Packets
  // ===========================================================================
  var EXTRA_CSS = [
    '.ms-wrap{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;min-width:0;max-width:100%;overflow-wrap:anywhere}',
    '.ms-wrap>*{min-width:0}',
    '.ms-helper{border:1px solid var(--line);border-radius:10px;padding:0 12px;min-width:0}',
    '.ms-helper>summary{padding:10px 0;min-height:44px;box-sizing:border-box;font-weight:700;cursor:pointer}',
    '.ms-helper[open]{padding-bottom:12px}',
    '.ms-coaching{display:grid;gap:8px}.ms-coaching>.ms-widget-bar{margin-top:0}.ms-coaching button{flex:1 1 auto}',
    '.ms-wrap[data-ms-finished]>details:not([open]),.ms-wrap[data-ms-finished]>.ms-coaching,.ms-wrap[data-ms-finished]>.ms-rescue,.ms-rescue[hidden]{display:none}',
    '.ms-final{display:grid;gap:5px;min-width:0}',
    '.ms-final-label{font-weight:700}',
    '.ms-final .ms-input{box-sizing:border-box;min-width:0;width:100%;flex:1 1 8rem}',
    '.ms-final button{flex:1 1 auto;min-height:46px}',
    '.ms-input[aria-invalid=true]{border-color:#b45309}',
    '@media(max-width:35rem){.ms-wrap{gap:10px}.ms-wrap .ms-visual{padding:7px}.ms-visual .math-model-table-disclosure{margin-top:4px}.ms-wrap .ms-prompt{font-size:1.08rem}}',
    '.ms-meta-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}',
    '.ms-tag{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.84rem;font-weight:700}',
    '.ms-speak-btn{min-height:44px;padding:6px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:.9rem;font-weight:700;cursor:pointer}',
    '.ms-prompt{margin:0;font-size:1.14rem;font-weight:700;line-height:1.45}',
    '.ms-math{display:inline-flex;align-items:center;gap:2px;font-variant-numeric:tabular-nums}',
    '.ms-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 2px;font-size:.92em}',
    '.ms-frac-num{border-bottom:1.5px solid currentColor;padding:0 3px}',
    '.ms-frac-den{padding:1px 3px 0}',
    '.ms-sqrt{display:inline-flex;align-items:baseline;white-space:nowrap;margin:0 2px}',
    '.ms-sqrt-rad{display:inline-block;border-top:1.5px solid currentColor;padding:0 3px}',
    '.ms-visual{padding:10px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);overflow-x:auto;min-width:0;max-width:100%;box-sizing:border-box}',
    '.ms-chips-mat svg,.ms-visual svg,.ms-area-svg-wrap svg{display:block;max-width:100%;height:auto;margin:0 auto}',
    '.ms-table{width:100%;border-collapse:collapse;font-size:.96rem;background:var(--card)}',
    '.ms-table th,.ms-table td{padding:8px 10px;border:1.5px solid var(--line);text-align:center}',
    '.ms-table th{background:var(--soft);font-weight:700}',
    '.ms-step-box{padding:12px;border:1.5px solid var(--accent);border-radius:12px;background:var(--soft);display:grid;gap:10px}',
    '.ms-step-title{margin:0;font-weight:800;font-size:.94rem}',
    '.ms-choices{display:grid;gap:8px}',
    '.ms-choice{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:10px 14px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;text-align:start;cursor:pointer}',
    '.ms-choice.is-right{border-color:#065f46;background:#ecfdf5;color:#064e3b;font-weight:700}',
    '.ms-choice.is-wrong{border-color:#991b1b;background:#fef2f2;color:#7f1d1d}',
    '.ms-area-grid{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center;max-width:100%;min-width:0}',
    '.ms-area-hdr{font-weight:800;text-align:center;padding:6px}',
    '.ms-area-cell{padding:8px;border:2px solid var(--accent);border-radius:8px;background:var(--card);display:grid;gap:4px;min-width:0}',
    '.ms-area-cell .ms-input{min-width:0;width:100%;box-sizing:border-box}',
    '.ms-ray-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ms-ray-btn{min-height:44px;padding:6px 12px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}',
    '.ms-ray-btn[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.ms-input-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ms-input{flex:1 1 160px;min-width:0;max-width:100%;box-sizing:border-box;min-height:46px;padding:8px 12px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:1.05rem}',
    '.ms-keypad{display:flex;flex-wrap:wrap;gap:6px}',
    '.ms-pad-btn{min-width:44px;min-height:44px;padding:6px 10px;border:1.5px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}',
    '.ms-hint-box{padding:10px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-size:.92rem;line-height:1.45}',
    '.ms-diag-note{margin:0;padding:8px 12px;border-radius:8px;border:1.5px solid #b45309;background:#fffbeb;color:#451a03;font-size:.9rem;font-weight:600}',
    '.ms-rescue{padding:14px;border:2px solid var(--accent);border-radius:14px;background:var(--soft);display:grid;gap:12px}',
    '.ms-rescue-head{margin:0;font-size:1.02rem;font-weight:800}',
    '.ms-rescue-steps{margin:0;padding-left:20px;display:grid;gap:4px;font-size:.93rem}',
    '.ms-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ms-actions button{min-height:46px}',
    '.ms-widget-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}',
    '.ms-widget-btn{min-height:44px;min-width:44px;padding:6px 12px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:.9rem;font-weight:700;cursor:pointer}',
    '.ms-widget-btn[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.ms-widget-readout{margin:6px 0 0;font-size:.9rem;font-weight:700;color:var(--ink)}',
    '.ms-chips-mat{padding:10px;border:1.5px solid var(--line);border-radius:12px;background:var(--soft);display:grid;gap:8px;min-width:0;max-width:100%;box-sizing:border-box}',
    '.ms-area-svg-wrap{margin-bottom:8px;overflow-x:auto;min-width:0;max-width:100%}',
    '.ms-scratch-fold,.ms-sketch-fold,.ms-glossary-drawer,.ms-error-analysis,.ms-faded-example{border:1.5px solid var(--line);border-radius:12px;background:var(--card);padding:8px 12px;min-width:0;max-width:100%;box-sizing:border-box}',
    '.ms-faded-example{border-color:var(--accent);background:var(--soft)}',
    '.ms-scratch-fold summary,.ms-sketch-fold summary,.ms-glossary-drawer summary,.ms-error-analysis summary,.ms-faded-example summary{cursor:pointer;font-weight:700;min-height:44px;display:list-item;padding-block:9px;box-sizing:border-box}',
    '.ms-sketch-body{display:grid;gap:8px;padding-top:8px}.ms-sketch-canvas{display:block;width:100%;max-width:520px;height:auto;border:1.5px solid var(--line);border-radius:8px;background:#fff;touch-action:none;cursor:crosshair}',
    '.ms-faded-body{display:grid;gap:8px;padding-top:8px;min-width:0}',
    '.ms-faded-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ms-hs-visual{padding:10px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);overflow-x:auto;min-width:0;max-width:100%;box-sizing:border-box}',
    '.ms-hs-visual svg{display:block;max-width:100%;height:auto;margin:0 auto}',
    '.ms-ea-body{display:grid;gap:8px;padding-top:8px;min-width:0}',
    '.ms-ea-work{margin:0;padding:10px 12px;border-radius:8px;border:1.5px solid var(--line);background:var(--soft);font-size:.94rem;line-height:1.45;overflow-wrap:anywhere}',
    '.ms-ea-feedback{margin:0;padding:8px 12px;border-radius:8px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.92rem;font-weight:600;line-height:1.45}',
    '.ms-scratch-body{display:grid;gap:8px;padding-top:8px}',
    '.ms-scratch-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ms-scratch-status{margin:0;font-size:.88rem;font-weight:600}',
    '.ms-scratch-ok{color:#065f46}',
    '.ms-scratch-bad{color:#991b1b}',
    '.ms-worked-panel{padding:12px;border:1.5px solid var(--accent);border-radius:12px;background:var(--soft);display:grid;gap:6px}',
    '.ms-gloss-list{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}',
    '.ms-gloss-item{padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--soft);display:grid;gap:4px}',
    '.ms-gloss-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}',
    '.ms-gloss-trans{font-size:.9rem;color:var(--ink)}',
    '.ms-perf-task{padding:12px;border:2px solid var(--accent);border-radius:12px;background:var(--card);display:grid;gap:12px;min-width:0;max-width:100%;box-sizing:border-box}',
    '.ms-perf-scenario{margin:0;padding:10px 12px;border-radius:8px;border:1.5px solid var(--line);background:var(--soft);font-size:.96rem;line-height:1.45}',
    '.ms-perf-part{padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);display:grid;gap:6px}',
    '.ms-perf-part.is-right{border-color:#065f46;background:#ecfdf5;color:#064e3b}',
    '.ms-perf-part.is-wrong{border-color:#991b1b;background:#fef2f2;color:#7f1d1d}',
    '.math-model-table-disclosure{margin-top:10px;text-align:start;border:1.5px solid var(--line);border-radius:10px;background:var(--card);padding:6px 10px;color:var(--ink)}',
    '.math-model-table-disclosure summary{cursor:pointer;font-weight:700;font-size:.9rem;min-height:44px;display:list-item;padding:10px 0;box-sizing:border-box;color:var(--ink)}',
    '.math-model-table-disclosure summary:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.math-model-table-body{padding:6px 0 4px;display:grid;gap:8px}',
    '.math-model-text-summary{margin:0;font-size:.9rem;line-height:1.45;color:var(--ink)}',
    '.math-model-data-table{width:100%;border-collapse:collapse;font-size:.88rem;background:var(--card);color:var(--ink)}',
    '.math-model-data-table caption{text-align:start;font-weight:700;padding:0 0 6px;color:var(--ink)}',
    '.math-model-data-table th,.math-model-data-table td{padding:6px 8px;border:1px solid var(--line);text-align:start}',
    '.math-model-data-table thead th{background:var(--soft);font-weight:700}',
    '.ms-perf-part-label{margin:0;font-weight:700;font-size:.95rem;line-height:1.4}',
    '.ms-perf-part-status{margin:0;font-size:.88rem;font-weight:700}',
    '.ms-perf-score{margin:0;font-size:.96rem;font-weight:800;color:var(--ink)}',
    '.ms-svg-hit{cursor:pointer}',
    '.ms-svg-hit:focus{outline:2px solid var(--accent)}',
    '@media (forced-colors:active){.ms-step-box,.ms-rescue,.ms-choice,.ms-ray-btn[aria-pressed="true"],.ms-widget-btn[aria-pressed="true"],.ms-area-cell,.ms-worked-panel,.ms-error-analysis,.ms-ea-feedback,.math-model-table-disclosure{forced-color-adjust:none;border:2px solid Highlight}}',
    '@media print{.ms-actions,.ms-keypad,.ms-speak-btn,.ms-widget-bar,.ms-scratch-fold,.ms-helper{display:none!important}.ms-visual,.ms-rescue,.ms-worked-panel{break-inside:avoid}}',
  ].join('\n');

  // ===========================================================================
  // Self-Contained Pure-DOM Offline Adapter (serialized into student HTML)
  // ===========================================================================
  function renderSecondaryMathItem(item, ctx) {
    var el = ctx.el;
    var doc = ctx.root && ctx.root.ownerDocument ? ctx.root.ownerDocument : document;
    var winRef = doc && doc.defaultView;
    var SVG_NS = ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');
    var isCheck = !!(item.checkMode || (ctx.lesson && ctx.lesson.mode === 'probe'));
    var locked = false;
    var missCount = 0;
    var rescueOpen = false;
    var rescueDone = false;
    var stepControls = [];

    function svgNode(tag, attrs, textVal) {
      var n = doc.createElementNS(SVG_NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      }
      if (textVal != null) n.textContent = String(textVal);
      return n;
    }

    function spokenMath(raw) {
      if (winRef && winRef.AlloPacketMathRender && typeof winRef.AlloPacketMathRender.toSpokenMath === 'function') {
        try { return winRef.AlloPacketMathRender.toSpokenMath(raw, 'en'); } catch (_) {}
      }
      return String(raw || '')
        .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 over $2')
        .replace(/\u2212(\d)/g, 'negative $1')
        .replace(/(^|[\s(=])-(\d)/g, '$1negative $2')
        .replace(/\u2212/g, ' minus ')
        .replace(/\u00d7/g, ' times ')
        .replace(/\u00f7/g, ' divided by ')
        .replace(/\u2264|<=/g, ' is less than or equal to ')
        .replace(/\u2265|>=/g, ' is greater than or equal to ')
        .replace(/\u00b2|\^2/g, ' squared')
        .replace(/\u00b3|\^3/g, ' cubed')
        .replace(/\u00b0/g, ' degrees')
        .replace(/=/g, ' equals ')
        .replace(/\+/g, ' plus ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function appendMathText(parent, rawText) {
      if (winRef && winRef.AlloPacketMathRender && typeof winRef.AlloPacketMathRender.renderMathNodes === 'function') {
        try {
          var mNode = winRef.AlloPacketMathRender.renderMathNodes(doc, rawText);
          if (mNode) {
            if (parent.tagName === 'BUTTON' && !parent.getAttribute('aria-label')) {
              var srSpan = mNode.querySelector && mNode.querySelector('.sr-only');
              var spokenLbl = srSpan ? String(srSpan.textContent || '').trim() : '';
              if (spokenLbl) { parent.setAttribute('aria-label', spokenLbl); srSpan.setAttribute('aria-hidden', 'true'); }
            }
            parent.appendChild(mNode);
            return;
          }
        } catch (_) {}
      }
      var s = String(rawText || '');
      var re = /(\b\d+\/\d+\b|\b[a-z0-9]+\^[0-9]+\b|\u221a[a-z0-9.]+)/gi;
      var last = 0;
      var m;
      while ((m = re.exec(s)) !== null) {
        if (m.index > last) parent.appendChild(doc.createTextNode(s.slice(last, m.index)));
        var tok = m[0];
        if (tok.indexOf('/') > 0) {
          var parts = tok.split('/');
          var wrapSpan = el('span', { class: 'am-math ms-math', dir: 'ltr' });
          var frac = el('span', { class: 'am-math-vis am-vis ms-frac', 'aria-hidden': 'true' }, [
            el('span', { class: 'ms-frac-num', text: parts[0] }),
            el('span', { class: 'ms-frac-den', text: parts[1] }),
          ]);
          wrapSpan.appendChild(frac);
          wrapSpan.appendChild(el('span', { class: 'sr-only', text: parts[0] + ' over ' + parts[1] }));
          parent.appendChild(wrapSpan);
        } else if (tok.indexOf('^') > 0) {
          var ep = tok.split('^');
          var eSpan = el('span', { class: 'am-math ms-math', dir: 'ltr' });
          var vis = el('span', { class: 'am-math-vis am-vis', 'aria-hidden': 'true' }, [doc.createTextNode(ep[0]), el('sup', { text: ep[1] })]);
          eSpan.appendChild(vis);
          eSpan.appendChild(el('span', { class: 'sr-only', text: ep[0] + ' to the power of ' + ep[1] }));
          parent.appendChild(eSpan);
        } else if (tok.charAt(0) === '\u221a') {
          var rad = tok.slice(1);
          var rSpan = el('span', { class: 'am-math ms-math', dir: 'ltr' });
          var rVis = el('span', { class: 'am-math-vis am-vis ms-sqrt', 'aria-hidden': 'true' }, [
            doc.createTextNode('\u221a'),
            el('span', { class: 'ms-sqrt-rad', text: rad }),
          ]);
          rSpan.appendChild(rVis);
          rSpan.appendChild(el('span', { class: 'sr-only', text: 'square root of ' + rad }));
          parent.appendChild(rSpan);
        }
        last = re.lastIndex;
      }
      if (last < s.length) parent.appendChild(doc.createTextNode(s.slice(last)));
    }

    function speakPrompt(textToSpeak, btnEl) {
      try {
        if (item.promptAudio && typeof ctx.play === 'function') {
          ctx.play(item.promptAudio);
          return true;
        }
        var speechStr = item.spokenPrompt || spokenMath(textToSpeak);
        if (typeof ctx.speakText === 'function') {
          ctx.speakText(speechStr, btnEl || null);
          return true;
        }
        var synth = winRef && winRef.speechSynthesis;
        var Utt = winRef && winRef.SpeechSynthesisUtterance;
        if (!synth || !Utt || typeof synth.speak !== 'function') return false;
        var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        var local = (voices || []).filter(function (v) { return v && v.localService === true; });
        var pickV = local.filter(function (v) { return /^en\b/i.test(String(v.lang || '')); })[0] || local[0] || null;
        if (!pickV) return false;
        if (typeof synth.cancel === 'function') synth.cancel();
        var u = new Utt(speechStr);
        u.voice = pickV;
        u.lang = pickV.lang || 'en-US';
        u.rate = 0.94;
        synth.speak(u);
        return true;
      } catch (_) { return false; }
    }

    function parseNum(raw) {
      var s = String(raw == null ? '' : raw).trim()
        .replace(/\u2212|\u2013|\u2014/g, '-')
        .replace(/^\$\s*/, '').replace(/\s*%$/, '').replace(/\s*\u00b0$/, '').replace(/,/g, '').replace(/\s+/g, ' ').trim();
      if (!s) return null;
      var absM = /^\|([^|]+)\|$/.exec(s);
      if (absM) {
        var avIn = parseNum(absM[1]);
        return avIn === null ? null : Math.abs(avIn);
      }
      var sciM = /^(-?(?:\d+\.?\d*|\.\d+))\s*(?:[\u00d7*x]\s*10\s*\^\s*\{?\s*(-?\d+)\s*\}?|e\s*([+-]?\d+))$/i.exec(s);
      if (sciM) {
        var sv = Number(sciM[1]) * Math.pow(10, Number(sciM[2] != null ? sciM[2] : sciM[3]));
        return isFinite(sv) ? sv : null;
      }
      var mx = /^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
      if (mx) {
        var md = Number(mx[3]);
        if (!md) return null;
        return (s.charAt(0) === '-' ? -1 : 1) * (Math.abs(Number(mx[1])) + Number(mx[2]) / md);
      }
      var fr = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(s);
      if (fr) {
        var fd = Number(fr[2]);
        return fd ? (Number(fr[1]) / fd) : null;
      }
      if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(s)) {
        var n = Number(s);
        return isFinite(n) ? n : null;
      }
      return null;
    }

    function evalLinearSideOffline(raw, v) {
      var vr = String(v || 'x').toLowerCase();
      var s = String(raw || '').toLowerCase()
        .replace(/[\u2212\u2013\u2014]/g, '-')
        .replace(/[\u00d7\u00b7]/g, '*')
        .replace(/\u00f7/g, '/')
        .replace(/\s+/g, '');
      if (!s || s.length > 160) return null;
      var pos = 0, depth = 0;
      function mulL(x, y) {
        if (Math.abs(x.a) > 1e-12 && Math.abs(y.a) > 1e-12) return null;
        return { a: x.a * y.b + x.b * y.a, b: x.b * y.b };
      }
      function pE() {
        var l = pT();
        if (!l) return null;
        while (pos < s.length && (s.charAt(pos) === '+' || s.charAt(pos) === '-')) {
          var op = s.charAt(pos++);
          var r = pT();
          if (!r) return null;
          l = op === '+' ? { a: l.a + r.a, b: l.b + r.b } : { a: l.a - r.a, b: l.b - r.b };
        }
        return l;
      }
      function pT() {
        var l = pU();
        if (!l) return null;
        while (pos < s.length) {
          var ch = s.charAt(pos);
          if (ch === '*' || ch === '/') {
            pos++;
            var r = pU();
            if (!r) return null;
            if (ch === '*') {
              l = mulL(l, r);
              if (!l) return null;
            } else {
              if (Math.abs(r.a) > 1e-12 || Math.abs(r.b) < 1e-12) return null;
              l = { a: l.a / r.b, b: l.b / r.b };
            }
          } else if (ch === '(' || ch === vr) {
            var ir = pU();
            if (!ir) return null;
            l = mulL(l, ir);
            if (!l) return null;
          } else {
            break;
          }
        }
        return l;
      }
      function pU() {
        if (pos < s.length && (s.charAt(pos) === '+' || s.charAt(pos) === '-')) {
          var op = s.charAt(pos++);
          var u = pU();
          if (!u) return null;
          return op === '-' ? { a: -u.a, b: -u.b } : u;
        }
        return pP();
      }
      function pP() {
        if (pos >= s.length) return null;
        var ch = s.charAt(pos);
        if (ch === '(') {
          depth++;
          if (depth > 8) return null;
          pos++;
          var inn = pE();
          depth--;
          if (!inn || s.charAt(pos) !== ')') return null;
          pos++;
          return inn;
        }
        if (ch === vr) { pos++; return { a: 1, b: 0 }; }
        if (/[0-9.]/.test(ch)) {
          var st = pos, dot = false;
          while (pos < s.length) {
            var c = s.charAt(pos);
            if (c === '.') { if (dot) return null; dot = true; pos++; }
            else if (/[0-9]/.test(c)) pos++;
            else break;
          }
          var ns = s.slice(st, pos);
          if (ns === '.') return null;
          var nv = Number(ns);
          return isFinite(nv) ? { a: 0, b: nv } : null;
        }
        return null;
      }
      var res = pE();
      return (res && pos === s.length && isFinite(res.a) && isFinite(res.b)) ? res : null;
    }

    function solveLinearValOffline(eqRaw) {
      var parts = String(eqRaw || '').split('=');
      if (parts.length !== 2) return null;
      var vm = /[a-z]/i.exec(eqRaw);
      if (!vm) return null;
      var v = vm[0].toLowerCase();
      var L = evalLinearSideOffline(parts[0], v);
      var R = evalLinearSideOffline(parts[1], v);
      if (!L || !R || Math.abs(L.a - R.a) < 1e-9) return null;
      return (R.b - L.b) / (L.a - R.a);
    }

    function evalSimpleArithOffline(raw) {
      var s = String(raw || '').replace(/\u2212|\u2013/g, '-').replace(/\u00d7|\u00b7/g, '*').replace(/\u00f7/g, '/').replace(/\s+/g, '');
      if (!s || !/^[0-9.+\-*/()]+$/.test(s)) return null;
      var pos = 0;
      function pExpr() {
        var l = pTerm();
        if (l === null) return null;
        while (s.charAt(pos) === '+' || s.charAt(pos) === '-') {
          var op = s.charAt(pos++);
          var r = pTerm();
          if (r === null) return null;
          l = op === '+' ? l + r : l - r;
        }
        return l;
      }
      function pTerm() {
        var l = pUn();
        if (l === null) return null;
        while (s.charAt(pos) === '*' || s.charAt(pos) === '/') {
          var op = s.charAt(pos++);
          var r = pUn();
          if (r === null || (op === '/' && r === 0)) return null;
          l = op === '*' ? l * r : l / r;
        }
        return l;
      }
      function pUn() {
        if (s.charAt(pos) === '-') { pos++; var v = pUn(); return v === null ? null : -v; }
        if (s.charAt(pos) === '+') { pos++; return pUn(); }
        if (s.charAt(pos) === '(') { pos++; var inn = pExpr(); if (inn === null || s.charAt(pos) !== ')') return null; pos++; return inn; }
        var st = pos;
        while (pos < s.length && /[0-9.]/.test(s.charAt(pos))) pos++;
        if (pos === st) return null;
        var n = Number(s.slice(st, pos));
        return isFinite(n) ? n : null;
      }
      var out = pExpr();
      return (out !== null && pos === s.length && isFinite(out)) ? out : null;
    }

    function normAlg(raw) {
      return String(raw == null ? '' : raw).toLowerCase()
        .replace(/\u2212|\u2013|\u2014/g, '-')
        .replace(/\u2264/g, '<=').replace(/\u2265/g, '>=').replace(/\u2260/g, '!=')
        .replace(/\u00d7|\u00b7/g, '*').replace(/\u00f7/g, '/').replace(/\s+/g, '').trim();
    }

    function matchVal(actual, expected, accepted, kind) {
      var list = [expected].concat(Array.isArray(accepted) ? accepted : []);
      var aN = normAlg(actual);
      if (!aN) return false;
      var aStrip = aN.replace(/^[a-z]=/, '');
      var aPct = /%\s*$/.test(String(actual || ''));
      for (var i = 0; i < list.length; i++) {
        var exp = String(list[i] == null ? '' : list[i]);
        if (!exp) continue;
        if (winRef && winRef.AlloPacketMathRender && typeof winRef.AlloPacketMathRender.areEquivalent === 'function') {
          try { if (winRef.AlloPacketMathRender.areEquivalent(actual, exp, kind || 'auto')) return true; } catch (_) {}
        }
        var eN = normAlg(exp);
        if (kind === 'scientific') {
          var sciOk = /(?:\*|x|\u00d7)\s*10\s*\^|e[+-]?\d+/i.test(String(actual || ''));
          if (!sciOk) continue;
        }
        if (aN === eN || (aStrip && aStrip === eN)) return true;
        if (kind !== 'scientific' && kind !== 'point' && kind !== 'ordered_pair' && kind !== 'solution_set' && kind !== 'compound_inequality') {
          var ePct = /%\s*$/.test(exp);
          var av = parseNum(actual);
          var ev = parseNum(exp);
          if (av !== null && ev !== null && aPct === ePct && Math.abs(av - ev) < 1e-6) return true;
          var asv = parseNum(aStrip);
          if (asv !== null && ev !== null && aPct === ePct && Math.abs(asv - ev) < 1e-6) return true;
        }
        if (kind === 'inequality' || /[<>]/.test(aN) && /[<>]/.test(eN)) {
          var flip = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
          var am = /^([a-z0-9.-]+)(<=|>=|<|>)([a-z0-9.-]+)$/.exec(aN);
          var em = /^([a-z0-9.-]+)(<=|>=|<|>)([a-z0-9.-]+)$/.exec(eN);
          if (am && em && am[1] === em[3] && am[3] === em[1] && flip[am[2]] === em[2]) return true;
        }
        if (kind === 'expression' || kind === 'equation') {
          var canon = function (ex) {
            var ps = normAlg(ex).replace(/\+-/g, '-').split(/(?=[+-])/).filter(Boolean).map(function (t) { return t.charAt(0) === '+' ? t.slice(1) : t; });
            ps.sort();
            return ps.join('+');
          };
          if (aN.indexOf('=') >= 0 && eN.indexOf('=') >= 0) {
            var ap = aN.split('=');
            var ep = eN.split('=');
            if (ap.length === 2 && ep.length === 2 && ((canon(ap[0]) === canon(ep[0]) && canon(ap[1]) === canon(ep[1])) || (canon(ap[0]) === canon(ep[1]) && canon(ap[1]) === canon(ep[0])))) return true;
          } else if (canon(aN) === canon(eN)) return true;
        }
      }
      return false;
    }

    var wrap = el('div', { class: 'ms-wrap', 'data-sec-math-item': item.id || '', 'data-sec-kind': item.kind || 'constructed' });

    // The player header already names the unit. Keep the attempt rule by the question.
    function helperFold(label, body) {
      var fold = el('details', { class: 'ms-helper' });
      fold.appendChild(el('summary', { text: label }));
      fold.appendChild(body);
      return fold;
    }
    var speakBtn = el('button', {
      type: 'button',
      class: 'ms-speak-btn',
      text: 'Read aloud',
      on: { click: function () { ctx.support('readaloud'); speakPrompt(item.prompt || '', speakBtn); } },
    });
    wrap.appendChild(el('div', { class: 'ms-meta-row' }, [
      el('span', { class: 'ms-tag', text: isCheck ? 'Check · One try' : 'Practice' }),
      speakBtn,
    ]));

    // Prompt heading with pure-DOM math typography
    var promptP = el('p', { class: 'ms-prompt' });
    appendMathText(promptP, item.prompt || '');
    wrap.appendChild(promptP);

    var diagBox = el('p', { class: 'ms-diag-note', role: 'status', hidden: '' });
    function appendVisualModelDisclosure(parent, spec) {
      if (!parent || !spec || typeof spec !== 'object') return null;
      var disc = el('details', { class: 'math-model-table-disclosure', 'data-math-model-disclosure': String(spec.kind || 'visual') });
      disc.appendChild(el('summary', { text: 'View as text and table' }));
      var body = el('div', { class: 'math-model-table-body' });
      if (spec.summary) body.appendChild(el('p', { class: 'math-model-text-summary', text: String(spec.summary) }));
      var rows = Array.isArray(spec.rows) ? spec.rows : [];
      if (rows.length) {
        var hdrs = Array.isArray(spec.headers) && spec.headers.length ? spec.headers : ['Feature', 'Shown value'];
        var tbl = el('table', { class: 'math-model-data-table' });
        tbl.appendChild(el('caption', { text: String(spec.caption || 'Visual model data table') }));
        var thead = el('thead', {});
        var htr = el('tr', {});
        hdrs.forEach(function (hTxt) { htr.appendChild(el('th', { scope: 'col', text: String(hTxt == null ? '' : hTxt) })); });
        thead.appendChild(htr);
        tbl.appendChild(thead);
        var tbody = el('tbody', {});
        rows.forEach(function (rArr) {
          var tr = el('tr', {});
          (Array.isArray(rArr) ? rArr : [rArr]).forEach(function (cellTxt, ci) {
            tr.appendChild(el(ci === 0 ? 'th' : 'td', ci === 0 ? { scope: 'row', text: String(cellTxt == null ? '' : cellTxt) } : { text: String(cellTxt == null ? '' : cellTxt) }));
          });
          tbody.appendChild(tr);
        });
        tbl.appendChild(tbody);
        body.appendChild(tbl);
      }
      disc.appendChild(body);
      parent.appendChild(disc);
      return disc;
    }
    function showDiag(code, msg) {
      if (code) ctx.support(code);
      if (!isCheck && msg) {
        diagBox.textContent = msg;
        diagBox.hidden = false;
      }
    }

    // Visual renders per kind — Wave 6 Interactive Click-to-Manipulate Pure-DOM SVG Widgets
    if (item.kind === 'number_line_signed' && item.nl) {
      var nl = item.nl;
      var vBox = el('div', { class: 'ms-visual' });
      var jump = Number(nl.jump);
      var lineCue = 'Start at ' + nl.start + '.';
      if (!isCheck && jump) lineCue += ' Move ' + Math.abs(jump) + (jump > 0 ? ' right.' : ' left.');
      var svg = svgNode('svg', { viewBox: '0 0 380 86', width: '380', height: '86', role: 'img', focusable: 'false', 'aria-label': 'Number line from ' + nl.min + ' to ' + nl.max + '. ' + lineCue });
      svg.appendChild(svgNode('line', { x1: '24', y1: '40', x2: '356', y2: '40', stroke: 'currentColor', 'stroke-width': '2.5' }));
      var span = Math.max(1, (nl.max - nl.min));
      var xOf = function (v) { return 28 + ((v - nl.min) / span) * 324; };
      // Mark every integer on the unit's lines, including odd starting values.
      var step = Math.max(1, Math.ceil(span / 32));
      for (var t = nl.min; t <= nl.max; t += step) {
        var tx = xOf(t);
        var major = t === 0 || t === nl.min || t === nl.max;
        svg.appendChild(svgNode('line', { x1: tx.toFixed(1), y1: major ? '29' : '34', x2: tx.toFixed(1), y2: major ? '51' : '46', stroke: 'currentColor', 'stroke-width': major ? '2.5' : '1.6' }));
        if (major) {
          svg.appendChild(svgNode('text', { x: tx.toFixed(1), y: '76', 'text-anchor': 'middle', 'font-size': '21', fill: 'currentColor', 'font-weight': t === 0 ? '700' : '500' }, String(t)));
        }
      }
      var sx = xOf(nl.start);
      svg.appendChild(svgNode('circle', { cx: sx.toFixed(1), cy: '40', r: '8', fill: 'currentColor' }));
      svg.appendChild(svgNode('text', { x: sx.toFixed(1), y: '21', 'text-anchor': 'middle', 'font-size': '22', 'font-weight': '700', fill: 'currentColor' }, String(nl.start)));
      vBox.appendChild(el('p', { class: 'ms-widget-readout', text: lineCue }));
      vBox.appendChild(svg);
      appendVisualModelDisclosure(vBox, {
        kind: 'number-line',
        caption: 'Number line',
        summary: 'The dot marks the start. Each tick is ' + step + (step === 1 ? ' unit.' : ' units.'),
        headers: ['Feature', 'Shown value'],
        rows: [['Scale range', nl.min + ' to ' + nl.max], ['Starting mark', String(nl.start)], ['Directions', lineCue]],
      });
      wrap.appendChild(vBox);

      // Clickable Two-Color Zero-Pair Chips Mat (+1 yellow, -1 red, zero-pair cancellation)
      var chipPos = 0;
      var chipNeg = 0;
      var chipCancelled = 0;
      var chipsMat = el('div', { class: 'ms-chips-mat', 'data-ms-chips-mat': '1' });
      var chipsSvg = svgNode('svg', { viewBox: '0 0 380 94', width: '380', height: '94', role: 'group', focusable: 'false', 'aria-label': 'Interactive two-color integer chips mat' });
      var chipsReadout = el('p', { class: 'ms-widget-readout', role: 'status', 'aria-live': 'polite', 'data-ms-chips-readout': '1', text: 'Chips mat: 0 positive (+1), 0 negative (-1), net value 0.' });
      function drawChips() {
        while (chipsSvg.firstChild) chipsSvg.removeChild(chipsSvg.firstChild);
        chipsSvg.appendChild(svgNode('rect', { x: '4', y: '4', width: '372', height: '86', rx: '8', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.2', 'stroke-dasharray': '4 3' }));
        if (chipPos === 0 && chipNeg === 0) {
          chipsSvg.appendChild(svgNode('text', { x: '190', y: '52', 'text-anchor': 'middle', 'font-size': '13', fill: 'currentColor' }, 'Tap +1 or -1 below to place integer chips'));
        }
        var maxShow = 12;
        for (var pi = 0; pi < Math.min(chipPos, maxShow); pi++) {
          (function (idx) {
            var cx = 24 + idx * 28;
            var gP = svgNode('g', { class: 'ms-svg-hit', role: 'button', tabindex: '0', 'aria-label': 'Remove positive one chip' });
            gP.appendChild(svgNode('circle', { cx: String(cx), cy: '28', r: '12', fill: '#facc15', stroke: '#0f172a', 'stroke-width': '2' }));
            gP.appendChild(svgNode('text', { x: String(cx), y: '33', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '800', fill: '#0f172a' }, '+'));
            var rmPos = function () { if (locked || chipPos <= 0) return; chipPos--; drawChips(); };
            gP.addEventListener('click', rmPos);
            gP.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); rmPos(); } });
            chipsSvg.appendChild(gP);
          })(pi);
        }
        for (var ni = 0; ni < Math.min(chipNeg, maxShow); ni++) {
          (function (idx) {
            var cx = 24 + idx * 28;
            var gN = svgNode('g', { class: 'ms-svg-hit', role: 'button', tabindex: '0', 'aria-label': 'Remove negative one chip' });
            gN.appendChild(svgNode('circle', { cx: String(cx), cy: '66', r: '12', fill: '#dc2626', stroke: '#0f172a', 'stroke-width': '2' }));
            gN.appendChild(svgNode('text', { x: String(cx), y: '71', 'text-anchor': 'middle', 'font-size': '14', 'font-weight': '800', fill: '#ffffff' }, '\u2212'));
            var rmNeg = function () { if (locked || chipNeg <= 0) return; chipNeg--; drawChips(); };
            gN.addEventListener('click', rmNeg);
            gN.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); rmNeg(); } });
            chipsSvg.appendChild(gN);
          })(ni);
        }
        var net = chipPos - chipNeg;
        chipsReadout.textContent = 'Chips mat: ' + chipPos + ' positive (+1), ' + chipNeg + ' negative (-1), net value ' + net + (chipCancelled ? ' (' + chipCancelled + ' zero pair' + (chipCancelled === 1 ? '' : 's') + ' canceled).' : '.');
        zeroBtn.disabled = locked || !(chipPos > 0 && chipNeg > 0);
      }
      var addPosBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-chip-act': 'add-pos', 'aria-label': 'Add one positive chip', text: 'Add +1 chip', on: { click: function () { if (locked || chipPos >= 20) return; chipPos++; drawChips(); } } });
      var addNegBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-chip-act': 'add-neg', 'aria-label': 'Add one negative chip', text: 'Add \u22121 chip', on: { click: function () { if (locked || chipNeg >= 20) return; chipNeg++; drawChips(); } } });
      var zeroBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-chip-act': 'zero-pair', 'aria-label': 'Cancel one zero pair of positive one and negative one', text: 'Cancel zero pair', on: { click: function () { if (locked || chipPos <= 0 || chipNeg <= 0) return; chipPos--; chipNeg--; chipCancelled++; drawChips(); } } });
      var resetChipsBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-chip-act': 'reset', 'aria-label': 'Reset chips mat', text: 'Reset chips', on: { click: function () { if (locked) return; chipPos = 0; chipNeg = 0; chipCancelled = 0; drawChips(); } } });
      drawChips();
      stepControls.push(addPosBtn, addNegBtn, zeroBtn, resetChipsBtn);
      chipsMat.appendChild(chipsSvg);
      chipsMat.appendChild(el('div', { class: 'ms-widget-bar' }, [addPosBtn, addNegBtn, zeroBtn, resetChipsBtn]));
      chipsMat.appendChild(chipsReadout);
      wrap.appendChild(helperFold('Use positive and negative chips', chipsMat));
    }

    if (item.kind === 'ratio_table' && item.table) {
      var tblWrap = el('div', { class: 'ms-visual', 'data-ms-ratio-mult': isCheck ? '0' : '1' });
      var tbl = el('table', { class: 'ms-table', 'aria-label': 'Ratio table' });
      var thead = el('thead');
      var htr = el('tr');
      (item.table.headers || []).forEach(function (h) { htr.appendChild(el('th', { scope: 'col', text: h })); });
      thead.appendChild(htr);
      tbl.appendChild(thead);
      var tbody = el('tbody');
      var basePair = null;
      (item.table.rows || []).forEach(function (r) {
        var tr = el('tr');
        r.forEach(function (c) { tr.appendChild(el('td', { text: String(c) })); });
        tbody.appendChild(tr);
        if (!basePair && Array.isArray(r) && r.length >= 2) {
          var v0 = parseNum(r[0]);
          var v1 = parseNum(r[1]);
          if (v0 !== null && v1 !== null && v0 > 0) basePair = [v0, v1];
        }
      });
      var scaledRowEl = null;
      if (!isCheck && basePair) {
        scaledRowEl = el('tr', { 'data-ratio-scaled-row': '1' });
        var hdrCount = (item.table.headers || []).length || 2;
        for (var rc = 0; rc < hdrCount; rc++) {
          scaledRowEl.appendChild(el('td', { text: rc === 0 ? String(basePair[0]) : (rc === 1 ? String(basePair[1]) : '\u2014') }));
        }
        tbody.appendChild(scaledRowEl);
      }
      tbl.appendChild(tbody);
      tblWrap.appendChild(tbl);

      if (!isCheck && basePair) {
        var curScale = 1;
        var ratioSvg = svgNode('svg', { viewBox: '0 0 360 76', width: '360', height: '76', role: 'group', focusable: 'false', 'aria-label': 'Proportional double number line for ratio scaling' });
        var ratioReadout = el('p', { class: 'ms-widget-readout', role: 'status', 'aria-live': 'polite', 'data-ratio-readout': '1', text: 'Tap a multiplier or unit-rate button to scale the base pair (' + basePair[0] + ', ' + basePair[1] + ').' });
        var fmtRatioNum = function (x) { var r = Math.round(x * 1000) / 1000; return Number.isInteger(r) ? String(r) : String(r); };
        function drawRatioScale(labelText) {
          var s0 = basePair[0] * curScale;
          var s1 = basePair[1] * curScale;
          if (scaledRowEl && scaledRowEl.children.length >= 2) {
            scaledRowEl.children[0].textContent = fmtRatioNum(s0) + ' (scaled)';
            scaledRowEl.children[1].textContent = fmtRatioNum(s1);
          }
          while (ratioSvg.firstChild) ratioSvg.removeChild(ratioSvg.firstChild);
          ratioSvg.appendChild(svgNode('line', { x1: '24', y1: '24', x2: '336', y2: '24', stroke: 'currentColor', 'stroke-width': '2' }));
          ratioSvg.appendChild(svgNode('line', { x1: '24', y1: '54', x2: '336', y2: '54', stroke: 'var(--accent, #1d4ed8)', 'stroke-width': '2' }));
          ratioSvg.appendChild(svgNode('circle', { cx: '32', cy: '24', r: '4', fill: 'currentColor' }));
          ratioSvg.appendChild(svgNode('circle', { cx: '32', cy: '54', r: '4', fill: 'var(--accent, #1d4ed8)' }));
          ratioSvg.appendChild(svgNode('text', { x: '32', y: '14', 'text-anchor': 'middle', 'font-size': '11', fill: 'currentColor' }, '0'));
          ratioSvg.appendChild(svgNode('text', { x: '32', y: '71', 'text-anchor': 'middle', 'font-size': '11', fill: 'var(--accent, #1d4ed8)' }, '0'));
          ratioSvg.appendChild(svgNode('circle', { cx: '160', cy: '24', r: '5', fill: 'currentColor' }));
          ratioSvg.appendChild(svgNode('circle', { cx: '160', cy: '54', r: '5', fill: 'var(--accent, #1d4ed8)' }));
          ratioSvg.appendChild(svgNode('text', { x: '160', y: '14', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: 'currentColor' }, fmtRatioNum(basePair[0])));
          ratioSvg.appendChild(svgNode('text', { x: '160', y: '71', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: 'var(--accent, #1d4ed8)' }, fmtRatioNum(basePair[1])));
          var sxPos = curScale < 1 ? 96 : (curScale === 1 ? 160 : Math.min(316, 160 + curScale * 36));
          ratioSvg.appendChild(svgNode('circle', { cx: String(sxPos), cy: '24', r: '6', fill: 'var(--ok, #0f766e)' }));
          ratioSvg.appendChild(svgNode('circle', { cx: String(sxPos), cy: '54', r: '6', fill: 'var(--warn, #b45309)' }));
          ratioSvg.appendChild(svgNode('text', { x: String(sxPos), y: '14', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '800', fill: 'var(--ok, #0f766e)' }, fmtRatioNum(s0)));
          ratioSvg.appendChild(svgNode('text', { x: String(sxPos), y: '71', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '800', fill: 'var(--warn, #b45309)' }, fmtRatioNum(s1)));
          if (labelText) {
            ratioReadout.textContent = labelText + ': (' + fmtRatioNum(s0) + ', ' + fmtRatioNum(s1) + ').';
          }
        }
        var mkScaleBtn = function (id, txt, aria, multFn) {
          var b = el('button', {
            type: 'button', class: 'ms-widget-btn', 'data-ratio-scale': id, 'aria-label': aria, text: txt,
            on: { click: function () { if (locked) return; curScale = multFn(); drawRatioScale(txt); } },
          });
          stepControls.push(b);
          return b;
        };
        var rBtns = [
          mkScaleBtn('x2', '\u00d72', 'Multiply both ratio values by 2', function () { return 2; }),
          mkScaleBtn('x3', '\u00d73', 'Multiply both ratio values by 3', function () { return 3; }),
          mkScaleBtn('x4', '\u00d74', 'Multiply both ratio values by 4', function () { return 4; }),
          mkScaleBtn('d2', '\u00f72', 'Divide both ratio values by 2', function () { return 0.5; }),
          mkScaleBtn('unit', 'Unit rate (\u00f7' + fmtRatioNum(basePair[0]) + ')', 'Divide both values to find unit rate for 1', function () { return 1 / basePair[0]; }),
          mkScaleBtn('reset', 'Reset', 'Reset ratio table multiplier', function () { return 1; }),
        ];
        drawRatioScale('');
        tblWrap.appendChild(ratioSvg);
        tblWrap.appendChild(el('div', { class: 'ms-widget-bar' }, rBtns));
        tblWrap.appendChild(ratioReadout);
      }
      wrap.appendChild(tblWrap);
    }

    if (item.kind === 'slope_triangle' && item.graph) {
      var g = item.graph;
      var minX = g.minX != null ? g.minX : 0;
      var maxX = g.maxX != null ? g.maxX : 6;
      var minY = g.minY != null ? g.minY : 0;
      var maxY = g.maxY != null ? g.maxY : 8;
      var showTri = true;
      var plotX = g.x1;
      var plotY = g.y1;
      var hasCustomPt = false;
      var gBox = el('div', { class: 'ms-visual', 'data-coord-plane': '1' });
      var gSvg = svgNode('svg', { viewBox: '0 0 320 220', width: '320', height: '220', role: 'group', focusable: 'false', 'aria-label': 'Interactive coordinate plane showing points (' + g.x1 + ',' + g.y1 + ') and (' + g.x2 + ',' + g.y2 + ')' });
      var gx = function (v) { return 36 + ((v - minX) / Math.max(1, maxX - minX)) * 256; };
      var gy = function (v) { return 190 - ((v - minY) / Math.max(1, maxY - minY)) * 164; };
      var yStep = (maxY - minY) > 12 ? 2 : 1;
      var coordReadout = el('p', { class: 'ms-widget-readout', role: 'status', 'aria-live': 'polite', 'data-coord-readout': '1', text: 'Tap any grid point to plot a marker, or toggle the rise and run triangle.' });
      function drawCoordPlane() {
        while (gSvg.firstChild) gSvg.removeChild(gSvg.firstChild);
        for (var xi = minX; xi <= maxX; xi++) {
          var xPos = gx(xi);
          gSvg.appendChild(svgNode('line', { x1: xPos.toFixed(1), y1: '26', x2: xPos.toFixed(1), y2: '190', stroke: xi === 0 ? 'currentColor' : '#cbd5e1', 'stroke-width': xi === 0 ? '2' : '1' }));
          if ((maxX - minX) <= 10 || xi % 2 === 0 || xi === minX || xi === maxX) {
            gSvg.appendChild(svgNode('text', { x: xPos.toFixed(1), y: '206', 'text-anchor': 'middle', 'font-size': '11', fill: 'currentColor' }, String(xi)));
          }
        }
        for (var yi = minY; yi <= maxY; yi += yStep) {
          var yPos = gy(yi);
          gSvg.appendChild(svgNode('line', { x1: '36', y1: yPos.toFixed(1), x2: '292', y2: yPos.toFixed(1), stroke: yi === 0 ? 'currentColor' : '#cbd5e1', 'stroke-width': yi === 0 ? '2' : '1' }));
          if ((maxY - minY) <= 10 || yi % (yStep * 2) === 0 || yi === minY || yi === maxY) {
            gSvg.appendChild(svgNode('text', { x: '28', y: (yPos + 4).toFixed(1), 'text-anchor': 'end', 'font-size': '11', fill: 'currentColor' }, String(yi)));
          }
        }
        var p1x = gx(g.x1), p1y = gy(g.y1), p2x = gx(g.x2), p2y = gy(g.y2);
        if (showTri) {
          gSvg.appendChild(svgNode('line', { 'data-coord-tri': 'run', x1: p1x.toFixed(1), y1: p1y.toFixed(1), x2: p2x.toFixed(1), y2: p1y.toFixed(1), stroke: '#0f766e', 'stroke-width': '2.5', 'stroke-dasharray': '5 4' }));
          gSvg.appendChild(svgNode('line', { 'data-coord-tri': 'rise', x1: p2x.toFixed(1), y1: p1y.toFixed(1), x2: p2x.toFixed(1), y2: p2y.toFixed(1), stroke: '#b45309', 'stroke-width': '2.5', 'stroke-dasharray': '5 4' }));
        }
        gSvg.appendChild(svgNode('line', { x1: p1x.toFixed(1), y1: p1y.toFixed(1), x2: p2x.toFixed(1), y2: p2y.toFixed(1), stroke: '#1d4ed8', 'stroke-width': '3' }));
        // Clickable grid intersection targets (kept compact for clean keyboard/mouse plotting)
        var hitXStep = (maxX - minX) > 10 ? 2 : 1;
        for (var hx = minX; hx <= maxX; hx += hitXStep) {
          for (var hy = minY; hy <= maxY; hy += yStep) {
            (function (cxVal, cyVal) {
              var hit = svgNode('circle', {
                class: 'ms-svg-hit',
                cx: gx(cxVal).toFixed(1), cy: gy(cyVal).toFixed(1), r: '7',
                fill: 'transparent', stroke: 'none',
                role: 'button', tabindex: '0',
                'data-coord-pt': cxVal + ',' + cyVal,
                'aria-label': 'Plot point (' + cxVal + ', ' + cyVal + ')',
              });
              var selectPt = function () {
                if (locked) return;
                plotX = cxVal; plotY = cyVal; hasCustomPt = true;
                drawCoordPlane();
                coordReadout.textContent = 'Plotted marker at (' + plotX + ', ' + plotY + ').';
              };
              hit.addEventListener('click', selectPt);
              hit.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectPt(); } });
              gSvg.appendChild(hit);
            })(hx, hy);
          }
        }
        gSvg.appendChild(svgNode('circle', { cx: p1x.toFixed(1), cy: p1y.toFixed(1), r: '5.5', fill: '#1d4ed8' }));
        gSvg.appendChild(svgNode('circle', { cx: p2x.toFixed(1), cy: p2y.toFixed(1), r: '5.5', fill: '#1d4ed8' }));
        gSvg.appendChild(svgNode('text', { x: (p1x + 6).toFixed(1), y: (p1y - 8).toFixed(1), 'font-size': '12', 'font-weight': '700', fill: 'currentColor' }, '(' + g.x1 + ',' + g.y1 + ')'));
        gSvg.appendChild(svgNode('text', { x: Math.min(248, p2x + 6).toFixed(1), y: Math.max(18, p2y - 8).toFixed(1), 'font-size': '12', 'font-weight': '700', fill: 'currentColor' }, '(' + g.x2 + ',' + g.y2 + ')'));
        if (hasCustomPt) {
          var mx = gx(plotX), my = gy(plotY);
          gSvg.appendChild(svgNode('circle', { 'data-coord-marker': '1', cx: mx.toFixed(1), cy: my.toFixed(1), r: '6', fill: '#facc15', stroke: '#0f172a', 'stroke-width': '2' }));
          gSvg.appendChild(svgNode('text', { x: Math.min(246, mx + 8).toFixed(1), y: Math.min(188, my + 14).toFixed(1), 'font-size': '11', 'font-weight': '700', fill: '#b45309' }, '(' + plotX + ',' + plotY + ')'));
        }
      }
      var triToggleBtn = el('button', {
        type: 'button', class: 'ms-widget-btn', 'data-coord-toggle-tri': '1', 'aria-pressed': 'true',
        text: 'Rise/run triangle: On',
        on: {
          click: function () {
            if (locked) return;
            showTri = !showTri;
            triToggleBtn.setAttribute('aria-pressed', showTri ? 'true' : 'false');
            triToggleBtn.textContent = showTri ? 'Rise/run triangle: On' : 'Rise/run triangle: Off';
            drawCoordPlane();
          },
        },
      });
      var stepPt = function (dx, dy) {
        if (locked) return;
        plotX = Math.max(minX, Math.min(maxX, plotX + dx));
        plotY = Math.max(minY, Math.min(maxY, plotY + dy));
        hasCustomPt = true;
        drawCoordPlane();
        coordReadout.textContent = 'Plotted marker at (' + plotX + ', ' + plotY + ').';
      };
      var xDecBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'aria-label': 'Move marker left on x-axis', text: 'X \u2212', on: { click: function () { stepPt(-1, 0); } } });
      var xIncBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'aria-label': 'Move marker right on x-axis', text: 'X +', on: { click: function () { stepPt(1, 0); } } });
      var yDecBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'aria-label': 'Move marker down on y-axis', text: 'Y \u2212', on: { click: function () { stepPt(0, -yStep); } } });
      var yIncBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'aria-label': 'Move marker up on y-axis', text: 'Y +', on: { click: function () { stepPt(0, yStep); } } });
      var clearPtBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'aria-label': 'Clear plotted marker', text: 'Clear marker', on: { click: function () { if (locked) return; hasCustomPt = false; drawCoordPlane(); coordReadout.textContent = 'Cleared marker.'; } } });
      drawCoordPlane();
      stepControls.push(triToggleBtn, xDecBtn, xIncBtn, yDecBtn, yIncBtn, clearPtBtn);
      gBox.appendChild(gSvg);
      gBox.appendChild(el('div', { class: 'ms-widget-bar' }, [triToggleBtn, xDecBtn, xIncBtn, yDecBtn, yIncBtn, clearPtBtn]));
      gBox.appendChild(coordReadout);
      appendVisualModelDisclosure(gBox, {
        kind: 'coordinate-plane',
        caption: 'Coordinate plane given points',
        summary: 'Coordinate plane from x = ' + minX + '..' + maxX + ', y = ' + minY + '..' + maxY + ' showing a line through (' + g.x1 + ', ' + g.y1 + ') and (' + g.x2 + ', ' + g.y2 + ').',
        headers: ['Point', 'x', 'y'],
        rows: [['Point 1', String(g.x1), String(g.y1)], ['Point 2', String(g.x2), String(g.y2)]],
      });
      wrap.appendChild(gBox);
    }

    if (item.hsVisual && item.hsVisual.kind && !(item.kind === 'geometry_visual' && item.geo)) {
      var hv = item.hsVisual;
      var hk = String(hv.kind || '');
      var hvBox = el('div', { class: 'ms-visual ms-hs-visual', 'data-ms-hs-visual': hk });
      var hvSvg = null;
      if (hk === 'exp_scale') {
        hvSvg = svgNode('svg', { viewBox: '0 0 340 128', width: '340', height: '128', role: 'img', focusable: 'false', 'aria-label': hv.caption || 'Powers of 10 place-shift visual' });
        var loE = Number.isFinite(Number(hv.minExp)) ? Number(hv.minExp) : -4;
        var hiE = Number.isFinite(Number(hv.maxExp)) ? Number(hv.maxExp) : 4;
        if (hiE <= loE) { loE = -4; hiE = 4; }
        var xExp = function (ev) { return 28 + ((ev - loE) / (hiE - loE)) * 284; };
        hvSvg.appendChild(svgNode('text', { x: '170', y: '20', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: 'currentColor' }, hv.caption || 'Powers of 10 Place-Value Shift'));
        hvSvg.appendChild(svgNode('line', { x1: '24', y1: '72', x2: '316', y2: '72', stroke: 'currentColor', 'stroke-width': '2' }));
        for (var ei = loE; ei <= hiE; ei++) {
          var ex = xExp(ei).toFixed(1);
          hvSvg.appendChild(svgNode('line', { x1: ex, y1: ei === 0 ? '60' : '65', x2: ex, y2: ei === 0 ? '84' : '79', stroke: 'currentColor', 'stroke-width': ei === 0 ? '3' : '1.5' }));
          hvSvg.appendChild(svgNode('text', { x: ex, y: '100', 'text-anchor': 'middle', 'font-size': '10', 'font-weight': '600', fill: 'currentColor' }, (hiE > 5 && loE >= 0) ? String(ei) : ('10^' + (ei < 0 ? ('\u2212' + Math.abs(ei)) : String(ei)))));
        }
        var fe = Number.isFinite(Number(hv.fromExp)) ? Math.max(loE, Math.min(hiE, Number(hv.fromExp))) : loE;
        var te = Number.isFinite(Number(hv.toExp)) ? Math.max(loE, Math.min(hiE, Number(hv.toExp))) : hiE;
        var fx = xExp(fe).toFixed(1), tx = xExp(te).toFixed(1);
        hvSvg.appendChild(svgNode('circle', { cx: fx, cy: '72', r: '4.5', fill: '#ffffff', stroke: 'currentColor', 'stroke-width': '2' }));
        hvSvg.appendChild(svgNode('circle', { cx: tx, cy: '72', r: '5', fill: '#1d4ed8', stroke: '#1d4ed8', 'stroke-width': '1.5' }));
        if (fx !== tx) {
          hvSvg.appendChild(svgNode('path', { d: 'M' + fx + ' 62 Q' + ((Number(fx) + Number(tx)) / 2).toFixed(1) + ' 28 ' + tx + ' 62', fill: 'none', stroke: '#1d4ed8', 'stroke-width': '2.2' }));
          hvSvg.appendChild(svgNode('text', { x: ((Number(fx) + Number(tx)) / 2).toFixed(1), y: '40', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1d4ed8' }, hv.shiftLabel || 'Shift'));
        }
        if (hv.subLabel) hvSvg.appendChild(svgNode('text', { x: '170', y: '119', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '600', fill: 'currentColor' }, hv.subLabel));
      } else if (hk === 'radical_square') {
        hvSvg = svgNode('svg', { viewBox: '0 0 320 152', width: '320', height: '152', role: 'img', focusable: 'false', 'aria-label': hv.caption || 'Radical factor-tree and perfect-square model' });
        hvSvg.appendChild(svgNode('rect', { x: '96', y: '10', width: '128', height: '32', rx: '6', fill: '#f8fafc', stroke: 'currentColor', 'stroke-width': '1.8' }));
        hvSvg.appendChild(svgNode('text', { x: '160', y: '31', 'text-anchor': 'middle', 'font-size': '13.5', 'font-weight': '700', fill: 'currentColor' }, hv.topLabel || '\u221a(n)'));
        hvSvg.appendChild(svgNode('line', { x1: '138', y1: '42', x2: '86', y2: '68', stroke: 'currentColor', 'stroke-width': '1.8' }));
        hvSvg.appendChild(svgNode('line', { x1: '182', y1: '42', x2: '234', y2: '68', stroke: 'currentColor', 'stroke-width': '1.8' }));
        hvSvg.appendChild(svgNode('rect', { x: '30', y: '68', width: '112', height: '62', rx: '6', fill: 'rgba(15,118,110,0.14)', stroke: '#0f766e', 'stroke-width': '2' }));
        hvSvg.appendChild(svgNode('text', { x: '86', y: '92', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#0f766e' }, hv.squareLabel || 'Perfect Square'));
        hvSvg.appendChild(svgNode('text', { x: '86', y: '116', 'text-anchor': 'middle', 'font-size': '12.5', 'font-weight': '700', fill: 'currentColor' }, hv.rootLabel || 'a \u00d7 a'));
        hvSvg.appendChild(svgNode('rect', { x: '178', y: '68', width: '112', height: '62', rx: '6', fill: 'rgba(29,78,216,0.1)', stroke: '#1d4ed8', 'stroke-width': '1.8' }));
        hvSvg.appendChild(svgNode('text', { x: '234', y: '92', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1d4ed8' }, hv.leftoverLabel || 'Leftover'));
        hvSvg.appendChild(svgNode('text', { x: '234', y: '116', 'text-anchor': 'middle', 'font-size': '12.5', 'font-weight': '700', fill: 'currentColor' }, hv.leftoverVal || '\u221ab'));
        if (hv.caption) hvSvg.appendChild(svgNode('text', { x: '160', y: '146', 'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '600', fill: 'currentColor' }, hv.caption));
      } else if (hk === 'systems_graph') {
        hvSvg = svgNode('svg', { viewBox: '0 0 300 190', width: '300', height: '190', role: 'img', focusable: 'false', 'aria-label': 'Two-line systems intersection graph' });
        var sxLo = Number.isFinite(Number(hv.minX)) ? Number(hv.minX) : -2;
        var sxHi = Number.isFinite(Number(hv.maxX)) ? Number(hv.maxX) : 12;
        var syLo = Number.isFinite(Number(hv.minY)) ? Number(hv.minY) : -2;
        var syHi = Number.isFinite(Number(hv.maxY)) ? Number(hv.maxY) : 12;
        var sgx = function (v) { return 42 + ((v - sxLo) / (sxHi - sxLo)) * 214; };
        var sgy = function (v) { return 158 - ((v - syLo) / (syHi - syLo)) * 126; };
        var sxSt = (sxHi - sxLo) <= 10 ? 2 : 4;
        var sySt = (syHi - syLo) <= 10 ? 2 : 4;
        for (var sxi = Math.ceil(sxLo / sxSt) * sxSt; sxi <= sxHi; sxi += sxSt) {
          var spx = sgx(sxi).toFixed(1);
          hvSvg.appendChild(svgNode('line', { x1: spx, y1: '32', x2: spx, y2: '158', stroke: sxi === 0 ? 'currentColor' : '#cbd5e1', 'stroke-width': sxi === 0 ? '2' : '1' }));
          hvSvg.appendChild(svgNode('text', { x: spx, y: '174', 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor' }, sxi < 0 ? ('\u2212' + Math.abs(sxi)) : String(sxi)));
        }
        for (var syi = Math.ceil(syLo / sySt) * sySt; syi <= syHi; syi += sySt) {
          var spy = sgy(syi).toFixed(1);
          hvSvg.appendChild(svgNode('line', { x1: '42', y1: spy, x2: '256', y2: spy, stroke: syi === 0 ? 'currentColor' : '#cbd5e1', 'stroke-width': syi === 0 ? '2' : '1' }));
          hvSvg.appendChild(svgNode('text', { x: '34', y: (Number(spy) + 4).toFixed(1), 'text-anchor': 'end', 'font-size': '10', fill: 'currentColor' }, syi < 0 ? ('\u2212' + Math.abs(syi)) : String(syi)));
        }
        var sl1 = Array.isArray(hv.line1) ? hv.line1 : [0, 10, 10, 0];
        var sl2 = Array.isArray(hv.line2) ? hv.line2 : [4, 0, 10, 6];
        hvSvg.appendChild(svgNode('line', { x1: sgx(sl1[0]).toFixed(1), y1: sgy(sl1[1]).toFixed(1), x2: sgx(sl1[2]).toFixed(1), y2: sgy(sl1[3]).toFixed(1), stroke: '#1d4ed8', 'stroke-width': '2.3' }));
        hvSvg.appendChild(svgNode('line', { x1: sgx(sl2[0]).toFixed(1), y1: sgy(sl2[1]).toFixed(1), x2: sgx(sl2[2]).toFixed(1), y2: sgy(sl2[3]).toFixed(1), stroke: '#0f766e', 'stroke-width': '2.3', 'stroke-dasharray': '5 3' }));
        if (Number.isFinite(Number(hv.ix)) && Number.isFinite(Number(hv.iy))) {
          var ixp = sgx(Number(hv.ix)), iyp = sgy(Number(hv.iy));
          hvSvg.appendChild(svgNode('circle', { cx: ixp.toFixed(1), cy: iyp.toFixed(1), r: '5.5', fill: '#ffffff', stroke: 'currentColor', 'stroke-width': '2.2' }));
          hvSvg.appendChild(svgNode('text', { x: Math.min(242, ixp + 28).toFixed(1), y: Math.max(46, iyp - 8).toFixed(1), 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1d4ed8' }, hv.intersectionLabel || '(x, y) = ?'));
        }
        if (hv.label1) hvSvg.appendChild(svgNode('text', { x: '98', y: '20', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1d4ed8' }, hv.label1));
        if (hv.label2) hvSvg.appendChild(svgNode('text', { x: '214', y: '20', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#0f766e' }, hv.label2));
      } else if (hk === 'quadratic_box') {
        hvSvg = svgNode('svg', { viewBox: '0 0 320 156', width: '320', height: '156', role: 'img', focusable: 'false', 'aria-label': hv.caption || 'Quadratic factoring box or parabola graph' });
        if (hv.mode === 'parabola') {
          hvSvg.appendChild(svgNode('text', { x: '160', y: '16', 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700', fill: 'currentColor' }, hv.caption || 'y = ax\u00b2 + bx + c'));
          hvSvg.appendChild(svgNode('line', { x1: '36', y1: '108', x2: '284', y2: '108', stroke: 'currentColor', 'stroke-width': '2' }));
          hvSvg.appendChild(svgNode('line', { x1: '160', y1: '24', x2: '160', y2: '138', stroke: 'currentColor', 'stroke-width': '2' }));
          hvSvg.appendChild(svgNode('path', { d: 'M74 30 Q160 194 246 30', fill: 'none', stroke: '#1d4ed8', 'stroke-width': '2.5' }));
          hvSvg.appendChild(svgNode('circle', { cx: '112', cy: '108', r: '4.5', fill: '#ffffff', stroke: '#1d4ed8', 'stroke-width': '2' }));
          hvSvg.appendChild(svgNode('circle', { cx: '208', cy: '108', r: '4.5', fill: '#ffffff', stroke: '#1d4ed8', 'stroke-width': '2' }));
          hvSvg.appendChild(svgNode('text', { x: '112', y: '126', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1d4ed8' }, hv.root1Label || 'r\u2081'));
          hvSvg.appendChild(svgNode('text', { x: '208', y: '126', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1d4ed8' }, hv.root2Label || 'r\u2082'));
          if (hv.subLabel) hvSvg.appendChild(svgNode('text', { x: '160', y: '150', 'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '600', fill: 'currentColor' }, hv.subLabel));
        } else {
          hvSvg.appendChild(svgNode('text', { x: '160', y: '16', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: 'currentColor' }, hv.caption || 'Factoring Area Box'));
          hvSvg.appendChild(svgNode('text', { x: '124', y: '34', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#1d4ed8' }, hv.top1 || 'x'));
          hvSvg.appendChild(svgNode('text', { x: '204', y: '34', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#1d4ed8' }, hv.top2 || '?'));
          hvSvg.appendChild(svgNode('text', { x: '66', y: '68', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#1d4ed8' }, hv.left1 || 'x'));
          hvSvg.appendChild(svgNode('text', { x: '66', y: '112', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#1d4ed8' }, hv.left2 || '?'));
          hvSvg.appendChild(svgNode('rect', { x: '84', y: '42', width: '80', height: '44', fill: 'rgba(15,118,110,0.14)', stroke: 'currentColor', 'stroke-width': '1.8' }));
          hvSvg.appendChild(svgNode('text', { x: '124', y: '69', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: 'currentColor' }, hv.tl || 'x\u00b2'));
          hvSvg.appendChild(svgNode('rect', { x: '164', y: '42', width: '80', height: '44', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }));
          hvSvg.appendChild(svgNode('text', { x: '204', y: '69', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '600', fill: 'currentColor' }, hv.tr || '?x'));
          hvSvg.appendChild(svgNode('rect', { x: '84', y: '86', width: '80', height: '44', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8' }));
          hvSvg.appendChild(svgNode('text', { x: '124', y: '113', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '600', fill: 'currentColor' }, hv.bl || '?x'));
          hvSvg.appendChild(svgNode('rect', { x: '164', y: '86', width: '80', height: '44', fill: 'rgba(29,78,216,0.1)', stroke: 'currentColor', 'stroke-width': '1.8' }));
          hvSvg.appendChild(svgNode('text', { x: '204', y: '113', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: 'currentColor' }, hv.br || 'c'));
          if (hv.subLabel) hvSvg.appendChild(svgNode('text', { x: '160', y: '148', 'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '600', fill: 'currentColor' }, hv.subLabel));
        }
      } else if (hk === 'trig_triangle') {
        hvSvg = svgNode('svg', { viewBox: '0 0 290 156', width: '290', height: '156', role: 'img', focusable: 'false', 'aria-label': hv.caption || 'Labeled right triangle with Opp, Adj, Hyp, and angle theta' });
        if (hv.caption) hvSvg.appendChild(svgNode('text', { x: '145', y: '16', 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700', fill: 'currentColor' }, hv.caption));
        hvSvg.appendChild(svgNode('polygon', { points: '68,124 68,30 232,124', fill: 'rgba(29,78,216,0.06)', stroke: 'currentColor', 'stroke-width': '2.2' }));
        hvSvg.appendChild(svgNode('rect', { x: '68', y: '110', width: '14', height: '14', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6' }));
        hvSvg.appendChild(svgNode('path', { d: 'M196 124 A36 36 0 0 1 202 106', fill: 'none', stroke: '#1d4ed8', 'stroke-width': '2' }));
        hvSvg.appendChild(svgNode('text', { x: '185', y: '118', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: '#1d4ed8' }, '\u03b8'));
        hvSvg.appendChild(svgNode('text', { x: '36', y: '80', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#0f766e' }, hv.opp || 'Opp'));
        hvSvg.appendChild(svgNode('text', { x: '150', y: '144', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: 'currentColor' }, hv.adj || 'Adj'));
        hvSvg.appendChild(svgNode('text', { x: '168', y: '68', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#1d4ed8' }, hv.hyp || 'Hyp'));
      } else if (hk === 'solid_3d') {
        hvSvg = svgNode('svg', { viewBox: '0 0 270 152', width: '270', height: '152', role: 'img', focusable: 'false', 'aria-label': hv.caption || 'Labeled 3D cylinder or circle diagram' });
        if (hv.shape === 'circle') {
          hvSvg.appendChild(svgNode('circle', { cx: '135', cy: '72', r: '48', fill: 'rgba(29,78,216,0.08)', stroke: 'currentColor', 'stroke-width': '2.2' }));
          hvSvg.appendChild(svgNode('circle', { cx: '135', cy: '72', r: '3', fill: 'currentColor' }));
          hvSvg.appendChild(svgNode('line', { x1: '135', y1: '72', x2: '183', y2: '72', stroke: '#1d4ed8', 'stroke-width': '2.2' }));
          hvSvg.appendChild(svgNode('text', { x: '159', y: '64', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#1d4ed8' }, hv.r || 'r'));
          hvSvg.appendChild(svgNode('text', { x: '135', y: '140', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: 'currentColor' }, hv.caption || 'Circle \u00b7 A = \u03c0r\u00b2'));
        } else {
          hvSvg.appendChild(svgNode('ellipse', { cx: '118', cy: '36', rx: '50', ry: '14', fill: 'rgba(15,118,110,0.14)', stroke: 'currentColor', 'stroke-width': '2' }));
          hvSvg.appendChild(svgNode('line', { x1: '68', y1: '36', x2: '68', y2: '112', stroke: 'currentColor', 'stroke-width': '2' }));
          hvSvg.appendChild(svgNode('line', { x1: '168', y1: '36', x2: '168', y2: '112', stroke: 'currentColor', 'stroke-width': '2' }));
          hvSvg.appendChild(svgNode('ellipse', { cx: '118', cy: '112', rx: '50', ry: '14', fill: 'rgba(29,78,216,0.06)', stroke: 'currentColor', 'stroke-width': '2' }));
          hvSvg.appendChild(svgNode('line', { x1: '118', y1: '36', x2: '168', y2: '36', stroke: '#1d4ed8', 'stroke-width': '2.2' }));
          hvSvg.appendChild(svgNode('circle', { cx: '118', cy: '36', r: '3', fill: 'currentColor' }));
          hvSvg.appendChild(svgNode('text', { x: '143', y: '28', 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700', fill: '#1d4ed8' }, hv.r || 'r'));
          hvSvg.appendChild(svgNode('text', { x: '202', y: '78', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: 'currentColor' }, hv.h || 'h'));
          hvSvg.appendChild(svgNode('text', { x: '135', y: '144', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: 'currentColor' }, hv.caption || 'Cylinder \u00b7 V = \u03c0r\u00b2h'));
        }
      } else if (hk === 'exp_growth_curve') {
        hvSvg = svgNode('svg', { viewBox: '0 0 320 158', width: '320', height: '158', role: 'img', focusable: 'false', 'aria-label': hv.caption || 'Exponential growth or decay curve' });
        hvSvg.appendChild(svgNode('text', { x: '160', y: '16', 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700', fill: 'currentColor' }, hv.caption || 'Exponential Growth / Decay'));
        hvSvg.appendChild(svgNode('line', { x1: '36', y1: '124', x2: '286', y2: '124', stroke: 'currentColor', 'stroke-width': '2' }));
        hvSvg.appendChild(svgNode('line', { x1: '86', y1: '26', x2: '86', y2: '140', stroke: 'currentColor', 'stroke-width': '2' }));
        hvSvg.appendChild(svgNode('path', { d: hv.decay ? 'M52 34 Q130 116 276 121' : 'M46 121 Q158 118 214 78 T276 32', fill: 'none', stroke: '#1d4ed8', 'stroke-width': '2.5' }));
        hvSvg.appendChild(svgNode('circle', { cx: '86', cy: hv.decay ? '58' : '112', r: '4.5', fill: '#0f766e' }));
        hvSvg.appendChild(svgNode('text', { x: '122', y: hv.decay ? '54' : '106', 'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '700', fill: '#0f766e' }, hv.yIntLabel || '(0, a)'));
        if (hv.subLabel) hvSvg.appendChild(svgNode('text', { x: '160', y: '148', 'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '600', fill: 'currentColor' }, hv.subLabel));
      } else if (hk === 'rational_asymptote') {
        hvSvg = svgNode('svg', { viewBox: '0 0 320 160', width: '320', height: '160', role: 'img', focusable: 'false', 'aria-label': hv.caption || 'Rational function and asymptote diagram' });
        hvSvg.appendChild(svgNode('text', { x: '160', y: '16', 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700', fill: 'currentColor' }, hv.caption || 'Rational Function & Domain'));
        hvSvg.appendChild(svgNode('line', { x1: '32', y1: '92', x2: '288', y2: '92', stroke: 'currentColor', 'stroke-width': '1.8' }));
        hvSvg.appendChild(svgNode('line', { x1: '146', y1: '24', x2: '146', y2: '142', stroke: 'currentColor', 'stroke-width': '1.8' }));
        hvSvg.appendChild(svgNode('line', { x1: '186', y1: '26', x2: '186', y2: '140', stroke: '#0f766e', 'stroke-width': '2', 'stroke-dasharray': '5 3' }));
        hvSvg.appendChild(svgNode('line', { x1: '36', y1: '74', x2: '284', y2: '74', stroke: '#0f766e', 'stroke-width': '1.6', 'stroke-dasharray': '5 3' }));
        hvSvg.appendChild(svgNode('path', { d: 'M44 82 Q150 86 176 138', fill: 'none', stroke: '#1d4ed8', 'stroke-width': '2.3' }));
        hvSvg.appendChild(svgNode('path', { d: 'M196 30 Q212 68 278 71', fill: 'none', stroke: '#1d4ed8', 'stroke-width': '2.3' }));
        hvSvg.appendChild(svgNode('text', { x: '234', y: '42', 'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '700', fill: '#0f766e' }, hv.asymptoteLabel || 'denom = 0'));
        if (hv.subLabel) hvSvg.appendChild(svgNode('text', { x: '160', y: '152', 'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '600', fill: 'currentColor' }, hv.subLabel));
      } else if (hk === 'normal_curve') {
        hvSvg = svgNode('svg', { viewBox: '0 0 340 158', width: '340', height: '158', role: 'img', focusable: 'false', 'aria-label': hv.caption || 'Normal distribution 68-95-99.7 empirical bell curve' });
        hvSvg.appendChild(svgNode('text', { x: '170', y: '16', 'text-anchor': 'middle', 'font-size': '11.5', 'font-weight': '700', fill: 'currentColor' }, hv.caption || 'Normal Distribution (68\u201395\u201399.7%)'));
        hvSvg.appendChild(svgNode('line', { x1: '24', y1: '114', x2: '316', y2: '114', stroke: 'currentColor', 'stroke-width': '2' }));
        hvSvg.appendChild(svgNode('path', { d: 'M32 113 C86 112 116 90 140 54 C152 36 161 28 170 28 C179 28 188 36 200 54 C224 90 254 112 308 113', fill: 'rgba(15,118,110,0.16)', stroke: '#1d4ed8', 'stroke-width': '2.3' }));
        [-3, -2, -1, 0, 1, 2, 3].forEach(function (z) {
          var zx = String(170 + z * 42);
          hvSvg.appendChild(svgNode('line', { x1: zx, y1: '108', x2: zx, y2: '120', stroke: 'currentColor', 'stroke-width': z === 0 ? '2.8' : '1.3' }));
          hvSvg.appendChild(svgNode('text', { x: zx, y: '134', 'text-anchor': 'middle', 'font-size': '9.5', 'font-weight': z === 0 ? '700' : '600', fill: 'currentColor' }, z === 0 ? '\u03bc' : ((z > 0 ? '+' : '\u2212') + Math.abs(z) + '\u03c3')));
        });
        hvSvg.appendChild(svgNode('text', { x: '170', y: '86', 'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '700', fill: '#0f766e' }, '68% (\u00b11\u03c3)'));
        hvSvg.appendChild(svgNode('text', { x: '170', y: '104', 'text-anchor': 'middle', 'font-size': '9.5', 'font-weight': '600', fill: 'currentColor' }, '95% (\u00b12\u03c3) \u00b7 99.7% (\u00b13\u03c3)'));
        if (hv.subLabel) hvSvg.appendChild(svgNode('text', { x: '170', y: '150', 'text-anchor': 'middle', 'font-size': '10', 'font-weight': '600', fill: 'currentColor' }, hv.subLabel));
      }
      if (hvSvg) {
        hvBox.appendChild(hvSvg);
        var hvRows = [];
        if (hv.caption) hvRows.push(['Diagram', String(hv.caption)]);
        if (hk === 'exp_scale') {
          hvRows.push(['Exponent range', String(hv.minExp != null ? hv.minExp : -4) + ' to ' + String(hv.maxExp != null ? hv.maxExp : 4)]);
          if (hv.fromExp != null || hv.toExp != null) hvRows.push(['Marked shift', String(hv.fromExp) + ' to ' + String(hv.toExp) + (hv.shiftLabel ? ' (' + hv.shiftLabel + ')' : '')]);
        } else if (hk === 'radical_square') {
          if (hv.topLabel) hvRows.push(['Expression', String(hv.topLabel)]);
          hvRows.push([String(hv.squareLabel || 'Perfect Square'), String(hv.rootLabel || 'a x a')]);
          hvRows.push([String(hv.leftoverLabel || 'Leftover'), String(hv.leftoverVal || 'sqrt(b)')]);
        } else if (hk === 'systems_graph') {
          if (hv.label1) hvRows.push(['Line 1 (solid)', String(hv.label1)]);
          if (hv.label2) hvRows.push(['Line 2 (dashed)', String(hv.label2)]);
          hvRows.push(['Intersection marker', String(hv.intersectionLabel || '(x, y) = ?')]);
        } else if (hk === 'quadratic_box') {
          if (hv.mode === 'parabola') {
            hvRows.push(['Root labels', String(hv.root1Label || 'r1') + ', ' + String(hv.root2Label || 'r2')]);
          } else {
            hvRows.push(['Top factors', String(hv.top1 || 'x') + ', ' + String(hv.top2 || '?')]);
            hvRows.push(['Left factors', String(hv.left1 || 'x') + ', ' + String(hv.left2 || '?')]);
            hvRows.push(['Box cells', String(hv.tl || 'x^2') + ', ' + String(hv.tr || '?x') + ', ' + String(hv.bl || '?x') + ', ' + String(hv.br || 'c')]);
          }
        } else if (hk === 'trig_triangle') {
          hvRows.push(['Opposite', String(hv.opp || 'Opp')]);
          hvRows.push(['Adjacent', String(hv.adj || 'Adj')]);
          hvRows.push(['Hypotenuse', String(hv.hyp || 'Hyp')]);
        } else if (hk === 'solid_3d') {
          hvRows.push(['Shape', hv.shape === 'circle' ? 'Circle' : 'Cylinder']);
          hvRows.push(['Radius', String(hv.r || 'r')]);
          if (hv.shape !== 'circle') hvRows.push(['Height', String(hv.h || 'h')]);
        } else if (hk === 'exp_growth_curve') {
          hvRows.push(['Behavior', hv.decay ? 'Exponential decay' : 'Exponential growth']);
          hvRows.push(['y-intercept', String(hv.yIntLabel || '(0, a)')]);
        } else if (hk === 'rational_asymptote') {
          hvRows.push(['Asymptote / exclusion', String(hv.asymptoteLabel || 'denom = 0')]);
        } else if (hk === 'normal_curve') {
          hvRows.push(['Empirical rule', '68% (+/-1 SD), 95% (+/-2 SD), 99.7% (+/-3 SD)']);
        }
        if (hv.subLabel) hvRows.push(['Note', String(hv.subLabel)]);
        appendVisualModelDisclosure(hvBox, {
          kind: 'hs-' + hk,
          caption: String(hv.caption || 'Secondary math visual model'),
          summary: String(hv.caption || 'Visual diagram') + (hv.subLabel ? ' — ' + String(hv.subLabel) : ''),
          headers: ['Feature', 'Shown label'],
          rows: hvRows,
        });
        wrap.appendChild(hvBox);
      }
    }

    // Wave 18A: 3-Part Connected Performance Task (Part A -> Part B -> Part C)
    if (item.kind === 'performance_task' && item.perfTask && Array.isArray(item.perfTask.parts) && item.perfTask.parts.length === 3) {
      var pt = item.perfTask;
      var perfBox = el('div', { class: 'ms-perf-task', 'data-ms-perf-task': '1' });
      if (pt.scenario) {
        var scenP = el('p', { class: 'ms-perf-scenario', 'data-perf-scenario': '1' });
        appendMathText(scenP, pt.scenario);
        perfBox.appendChild(scenP);
      }
      var partCards = [];
      var partInputs = [];
      var partStatuses = [];
      pt.parts.forEach(function (partSpec, pIdx) {
        var pk = String(partSpec.part || (pIdx === 0 ? 'a' : (pIdx === 1 ? 'b' : 'c')));
        var card = el('div', { class: 'ms-perf-part', 'data-perf-part': pk });
        var lbl = el('label', { class: 'ms-perf-part-label' });
        appendMathText(lbl, partSpec.prompt || ('Part ' + pk.toUpperCase()));
        var inp = el('input', {
          type: 'text',
          class: 'ms-input',
          'data-perf-input': pk,
          'aria-label': partSpec.prompt || ('Part ' + pk.toUpperCase() + ' answer'),
          placeholder: partSpec.placeholder || 'Enter your answer',
        });
        var stP = el('p', { class: 'ms-perf-part-status', 'data-perf-status': pk, role: 'status', hidden: '' });
        card.appendChild(lbl);
        card.appendChild(inp);
        card.appendChild(stP);
        perfBox.appendChild(card);
        partCards.push(card);
        partInputs.push(inp);
        partStatuses.push(stP);
      });

      var perfScoreP = el('p', { class: 'ms-perf-score', 'data-perf-score': '', role: 'status', 'aria-live': 'polite', hidden: '' });
      var perfCarryP = el('p', { class: 'ms-diag-note', 'data-perf-carry': '1', role: 'status', 'aria-live': 'polite', hidden: '' });
      var perfSubmit = el('button', { type: 'button', class: 'primary', 'data-perf-submit': '1', text: isCheck ? 'Submit 3-Part Task' : 'Check 3-Part Task' });
      var perfHintBtn = null;
      var perfHintBox = null;
      var perfActionKids = [perfSubmit];
      if (!isCheck) {
        var hintLines = pt.parts.map(function (p) { return p.hint || ''; }).filter(Boolean);
        if (hintLines.length) {
          perfHintBox = el('div', { class: 'ms-hint-box', hidden: '' });
          hintLines.forEach(function (hl, hi) {
            var hp = el('p');
            hp.textContent = 'Part ' + (hi === 0 ? 'A' : (hi === 1 ? 'B' : 'C')) + ' hint: ' + hl;
            perfHintBox.appendChild(hp);
          });
          perfHintBtn = el('button', {
            type: 'button',
            class: 'ms-speak-btn',
            'data-perf-hint-btn': '1',
            text: 'Show strategy hints',
            on: { click: function () { ctx.support('hint'); perfHintBox.hidden = false; perfHintBtn.disabled = true; } },
          });
          perfActionKids.push(perfHintBtn);
        }
      }
      perfBox.appendChild(el('div', { class: 'ms-actions' }, perfActionKids));
      perfBox.appendChild(perfScoreP);
      perfBox.appendChild(perfCarryP);
      if (perfHintBox) perfBox.appendChild(perfHintBox);
      wrap.appendChild(perfBox);

      function checkPerfCarryThrough(sA, valB, valC, okB, okC) {
        var cr = pt.carryRule;
        if (!cr || sA === null || !isFinite(sA)) return { bFollows: false, cFollows: false };
        var bFollows = false;
        var cFollows = false;
        var fmtN = function (n) { return Number.isInteger(n) ? String(n) : String(Math.round(n * 1e6) / 1e6); };
        if (cr.kind === 'linear_slope') {
          var bConst = Number(cr.b) || 0;
          var bSign = bConst < 0 ? (' - ' + Math.abs(bConst)) : (bConst > 0 ? (' + ' + bConst) : '');
          var expB = 'y = ' + fmtN(sA) + 'x' + bSign;
          var expBShort = fmtN(sA) + 'x' + bSign;
          var expC = fmtN(sA * Number(cr.evalX) + bConst);
          if (!okB && valB) bFollows = matchVal(valB, expB, [expBShort], 'equation');
          if (!okC && valC) cFollows = matchVal(valC, expC, [], 'number');
        } else if (cr.kind === 'exponential') {
          var initV = Number(cr.init) || 1;
          var expBExp = 'y = ' + fmtN(initV) + ' * ' + fmtN(sA) + '^x';
          var expBAlt = [fmtN(initV) + '*' + fmtN(sA) + '^x', 'y=' + fmtN(initV) + '(' + fmtN(sA) + ')^x', fmtN(initV) + '(' + fmtN(sA) + ')^x'];
          var cNum = initV * Math.pow(sA, Number(cr.evalT) || 1);
          if (!okB && valB) bFollows = matchVal(valB, expBExp, expBAlt, 'expression');
          if (!okC && valC && isFinite(cNum)) {
            var vCN = parseNum(valC);
            cFollows = (vCN !== null && Math.abs(vCN - cNum) < Math.max(1e-4, Math.abs(cNum) * 1e-6));
          }
        } else if (cr.kind === 'system_x') {
          var sY = (Number(cr.sumXY) || 0) - sA;
          var expPt = '(' + fmtN(sA) + ', ' + fmtN(sY) + ')';
          var expTot = fmtN((Number(cr.cx) || 0) * sA + (Number(cr.cy) || 0) * sY);
          if (!okB && valB) bFollows = matchVal(valB, expPt, [], 'point');
          if (!okC && valC) cFollows = matchVal(valC, expTot, [], 'number');
        } else if (cr.kind === 'quadratic_root') {
          var otherR = Number(cr.otherRoot);
          var expSet = '{' + fmtN(otherR) + ', ' + fmtN(sA) + '}';
          var evalV = (Number(cr.evalX) - sA) * (Number(cr.evalX) - otherR);
          if (!okB && valB) bFollows = matchVal(valB, expSet, [], 'solution_set');
          if (!okC && valC) cFollows = matchVal(valC, fmtN(evalV), [], 'number');
        } else if (cr.kind === 'normal_sd' && sA > 0) {
          var muV = Number(cr.mean) || 0;
          var loV = fmtN(muV - sA);
          var hiV = fmtN(muV + sA);
          var expInt = loV + ' <= x <= ' + hiV;
          var expUp = fmtN(muV + (Number(cr.zEval) || 2) * sA);
          if (!okB && valB) bFollows = matchVal(valB, expInt, ['[' + loV + ', ' + hiV + ']'], 'compound_inequality');
          if (!okC && valC) cFollows = matchVal(valC, expUp, [], 'number');
        }
        return { bFollows: bFollows, cFollows: cFollows };
      }

      function lockPerf() {
        locked = true;
        perfSubmit.disabled = true;
        if (perfHintBtn) perfHintBtn.disabled = true;
        partInputs.forEach(function (inp) { inp.disabled = true; });
      }

      function submitPerfTask() {
        if (locked || ctx.isDone()) return;
        var vals = partInputs.map(function (inp) { return String(inp.value || '').trim(); });
        if (!vals[0] && !vals[1] && !vals[2]) {
          partInputs[0].focus();
          return;
        }
        var combined = 'A: ' + (vals[0] || '-') + ' | B: ' + (vals[1] || '-') + ' | C: ' + (vals[2] || '-');
        if (isCheck) {
          lockPerf();
          ctx.answer(combined);
          return;
        }
        var wRefP = (ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView) || (typeof window !== 'undefined' ? window : null);
        var mrP = (wRefP && wRefP.AlloPacketMathRender) || (typeof globalThis !== 'undefined' ? globalThis.AlloPacketMathRender : null);
        var oks = [false, false, false];
        var formMsgs = ['', '', ''];
        for (var pi = 0; pi < 3; pi++) {
          var pSpec = pt.parts[pi];
          var rawV = vals[pi];
          var fm = (rawV && mrP && typeof mrP.checkAnswerFormMismatch === 'function')
            ? mrP.checkAnswerFormMismatch(rawV, pSpec.target, pSpec.prompt)
            : null;
          if (fm && fm.mismatch) {
            oks[pi] = false;
            formMsgs[pi] = fm.message || 'Equivalent value \u2014 check the requested form!';
          } else {
            oks[pi] = rawV ? matchVal(rawV, pSpec.target, pSpec.acceptedAnswers, pSpec.answerKind || 'number') : false;
          }
          partCards[pi].className = 'ms-perf-part ' + (oks[pi] ? 'is-right' : 'is-wrong');
          partStatuses[pi].textContent = oks[pi]
            ? ('Part ' + (pi === 0 ? 'A' : (pi === 1 ? 'B' : 'C')) + ': Correct!')
            : (formMsgs[pi] || ('Part ' + (pi === 0 ? 'A' : (pi === 1 ? 'B' : 'C')) + ': Check this part and try again.'));
          partStatuses[pi].hidden = false;
        }
        var rightCount = (oks[0] ? 1 : 0) + (oks[1] ? 1 : 0) + (oks[2] ? 1 : 0);
        if (oks[0]) ctx.support('perf_part_a_ok');
        if (oks[1]) ctx.support('perf_part_b_ok');
        if (oks[2]) ctx.support('perf_part_c_ok');
        ctx.support('perf_score_' + rightCount + '_of_3');

        perfScoreP.setAttribute('data-perf-score', rightCount + '/3');
        perfScoreP.textContent = rightCount === 3
          ? 'Score: 3/3 \u2014 All three connected parts mastered!'
          : ('Partial credit: ' + rightCount + '/3 parts correct.');
        perfScoreP.hidden = false;

        perfCarryP.hidden = true;
        perfCarryP.textContent = '';
        if (!oks[0] && vals[0]) {
          var sA = parseNum(vals[0]);
          var carry = checkPerfCarryThrough(sA, vals[1], vals[2], oks[1], oks[2]);
          if (carry.bFollows || carry.cFollows) {
            ctx.support('perf_carry_consistent');
            perfCarryP.textContent = (carry.bFollows && carry.cFollows)
              ? ('Your setup in Part B and calculation in Part C follow your Part A value (' + vals[0] + ') \u2014 check Part A first!')
              : (carry.bFollows
                ? ('Your setup in Part B follows your Part A value (' + vals[0] + ') \u2014 check Part A first!')
                : ('Your calculation in Part C follows your Part A value (' + vals[0] + ') \u2014 check Part A first!'));
            perfCarryP.hidden = false;
          }
        }

        if (rightCount === 3) {
          lockPerf();
          ctx.answer(combined, true, { correctText: '3/3 parts mastered! Model, equation, and real-world evaluation all match.' });
          return;
        }
        var outcome = ctx.answer(combined, false, {
          retryText: rightCount + '/3 parts correct. Revise the highlighted part(s) and check again.',
          missedText: 'Targets \u2014 Part A: ' + pt.parts[0].target + ' | Part B: ' + pt.parts[1].target + ' | Part C: ' + pt.parts[2].target + '.',
        });
        if (outcome === 'missed') lockPerf();
      }

      perfSubmit.addEventListener('click', submitPerfTask);
      partInputs.forEach(function (inp) {
        inp.addEventListener('keydown', function (ev) {
          if (ev && ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); submitPerfTask(); }
        });
      });
      ctx.root.appendChild(wrap);
      return {
        stop: function (lock) { if (lock !== false) lockPerf(); },
        reveal: lockPerf,
      };
    }

    if (item.kind === 'geometry_visual' && item.geo) {
      var geo = item.geo;
      var geoBox = el('div', { class: 'ms-visual', 'data-ms-geo-explorer': '1' });
      var geoSvg = svgNode('svg', { viewBox: '0 0 320 186', width: '320', height: '186', role: 'group', focusable: 'false', 'aria-label': 'Interactive geometry explorer for ' + (geo.shape || 'shape') });
      var geoFocus = 'none';
      var pythHighlight = 'all';
      var pythMode = 'hyp';
      var geoReadout = el('p', { class: 'ms-widget-readout', role: 'status', 'aria-live': 'polite', 'data-geo-readout': '1', text: '' });

      function drawGeoExplorer() {
        while (geoSvg.firstChild) geoSvg.removeChild(geoSvg.firstChild);
        var isArea = geoFocus === 'area' || geoFocus === 'vol';
        var isPerim = geoFocus === 'perim' || geoFocus === 'sa';
        var fillShade = isArea ? 'rgba(29,78,216,0.16)' : 'none';
        var edgeStroke = isPerim ? 'var(--ok, #0f766e)' : 'currentColor';
        var edgeWidth = isPerim ? '4' : '2.5';

        if (geo.shape === 'angle_line') {
          geoSvg.appendChild(svgNode('line', { x1: '30', y1: '126', x2: '290', y2: '126', stroke: 'currentColor', 'stroke-width': '2.5' }));
          geoSvg.appendChild(svgNode('line', { x1: '160', y1: '126', x2: '235', y2: '44', stroke: '#1d4ed8', 'stroke-width': '2.5' }));
          geoSvg.appendChild(svgNode('text', { x: '100', y: '104', 'font-size': '14', 'font-weight': '700', fill: 'currentColor' }, geo.a || ''));
          geoSvg.appendChild(svgNode('text', { x: '205', y: '104', 'font-size': '14', 'font-weight': '700', fill: '#1d4ed8' }, geo.b || 'x\u00b0'));
        } else if (geo.shape === 'angle_right') {
          geoSvg.appendChild(svgNode('line', { x1: '90', y1: '134', x2: '250', y2: '134', stroke: 'currentColor', 'stroke-width': '2.5' }));
          geoSvg.appendChild(svgNode('line', { x1: '90', y1: '134', x2: '90', y2: '34', stroke: 'currentColor', 'stroke-width': '2.5' }));
          geoSvg.appendChild(svgNode('rect', { x: '90', y: '116', width: '18', height: '18', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }));
          geoSvg.appendChild(svgNode('line', { x1: '90', y1: '134', x2: '220', y2: '54', stroke: '#1d4ed8', 'stroke-width': '2.5' }));
          geoSvg.appendChild(svgNode('text', { x: '118', y: '74', 'font-size': '14', 'font-weight': '700', fill: 'currentColor' }, geo.a || ''));
          geoSvg.appendChild(svgNode('text', { x: '165', y: '118', 'font-size': '14', 'font-weight': '700', fill: '#1d4ed8' }, geo.b || 'x\u00b0'));
        } else if (geo.shape === 'triangle_angles' || geo.shape === 'triangle_area') {
          geoSvg.appendChild(svgNode('polygon', { points: '55,134 265,134 145,34', fill: geo.shape === 'triangle_area' ? fillShade : 'none', stroke: geo.shape === 'triangle_area' ? edgeStroke : 'currentColor', 'stroke-width': geo.shape === 'triangle_area' ? edgeWidth : '2.5' }));
          if (geo.shape === 'triangle_angles') {
            geoSvg.appendChild(svgNode('text', { x: '84', y: '124', 'font-size': '13', 'font-weight': '700', fill: 'currentColor' }, geo.a || ''));
            geoSvg.appendChild(svgNode('text', { x: '210', y: '124', 'font-size': '13', 'font-weight': '700', fill: 'currentColor' }, geo.b || ''));
            geoSvg.appendChild(svgNode('text', { x: '136', y: '66', 'font-size': '13', 'font-weight': '700', fill: '#1d4ed8' }, geo.c || 'x\u00b0'));
          } else {
            geoSvg.appendChild(svgNode('line', { x1: '145', y1: '34', x2: '145', y2: '134', stroke: '#1d4ed8', 'stroke-width': '2', 'stroke-dasharray': '4 3' }));
            geoSvg.appendChild(svgNode('text', { x: '154', y: '92', 'font-size': '13', 'font-weight': '700', fill: '#1d4ed8' }, 'h = ' + (geo.height || '')));
            geoSvg.appendChild(svgNode('text', { x: '145', y: '154', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: 'currentColor' }, 'base = ' + (geo.base || '')));
          }
        } else if (geo.shape === 'rect') {
          geoSvg.appendChild(svgNode('rect', { x: '60', y: '36', width: '200', height: '90', fill: fillShade, stroke: edgeStroke, 'stroke-width': edgeWidth }));
          if (isArea) {
            for (var rxG = 100; rxG < 260; rxG += 40) geoSvg.appendChild(svgNode('line', { x1: String(rxG), y1: '36', x2: String(rxG), y2: '126', stroke: '#1d4ed8', 'stroke-width': '1', 'stroke-dasharray': '3 3' }));
            geoSvg.appendChild(svgNode('line', { x1: '60', y1: '81', x2: '260', y2: '81', stroke: '#1d4ed8', 'stroke-width': '1', 'stroke-dasharray': '3 3' }));
          }
          geoSvg.appendChild(svgNode('text', { x: '160', y: '26', 'text-anchor': 'middle', 'font-size': '14', 'font-weight': '700', fill: 'currentColor' }, geo.w || ''));
          geoSvg.appendChild(svgNode('text', { x: '272', y: '86', 'font-size': '14', 'font-weight': '700', fill: 'currentColor' }, geo.h || ''));
        } else if (geo.shape === 'circle') {
          geoSvg.appendChild(svgNode('circle', { cx: '160', cy: '86', r: '56', fill: fillShade, stroke: edgeStroke, 'stroke-width': edgeWidth }));
          geoSvg.appendChild(svgNode('line', { x1: '160', y1: '86', x2: '216', y2: '86', stroke: '#1d4ed8', 'stroke-width': '2.5' }));
          geoSvg.appendChild(svgNode('circle', { cx: '160', cy: '86', r: '3.5', fill: 'currentColor' }));
          geoSvg.appendChild(svgNode('text', { x: '185', y: '78', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: '#1d4ed8' }, geo.r || ''));
        } else if (geo.shape === 'prism') {
          var pFill = isArea ? 'rgba(29,78,216,0.14)' : (isPerim ? 'rgba(15,118,110,0.12)' : 'none');
          geoSvg.appendChild(svgNode('rect', { x: '70', y: '56', width: '130', height: '74', fill: pFill, stroke: edgeStroke, 'stroke-width': edgeWidth }));
          geoSvg.appendChild(svgNode('polygon', { points: '70,56 110,28 240,28 200,56', fill: pFill, stroke: edgeStroke, 'stroke-width': isPerim ? '3' : '2' }));
          geoSvg.appendChild(svgNode('polygon', { points: '200,56 240,28 240,102 200,130', fill: pFill, stroke: edgeStroke, 'stroke-width': isPerim ? '3' : '2' }));
          geoSvg.appendChild(svgNode('text', { x: '135', y: '150', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '700', fill: 'currentColor' }, geo.l || ''));
          geoSvg.appendChild(svgNode('text', { x: '250', y: '72', 'font-size': '13', 'font-weight': '700', fill: 'currentColor' }, geo.h || ''));
          geoSvg.appendChild(svgNode('text', { x: '225', y: '126', 'font-size': '13', 'font-weight': '700', fill: '#1d4ed8' }, geo.w || ''));
        } else if (geo.shape === 'cylinder') {
          var cFill = isArea ? 'rgba(29,78,216,0.14)' : (isPerim ? 'rgba(15,118,110,0.12)' : 'none');
          geoSvg.appendChild(svgNode('ellipse', { cx: '160', cy: '38', rx: '54', ry: '14', fill: cFill, stroke: edgeStroke, 'stroke-width': edgeWidth }));
          geoSvg.appendChild(svgNode('line', { x1: '106', y1: '38', x2: '106', y2: '126', stroke: edgeStroke, 'stroke-width': edgeWidth }));
          geoSvg.appendChild(svgNode('line', { x1: '214', y1: '38', x2: '214', y2: '126', stroke: edgeStroke, 'stroke-width': edgeWidth }));
          geoSvg.appendChild(svgNode('ellipse', { cx: '160', cy: '126', rx: '54', ry: '14', fill: cFill, stroke: edgeStroke, 'stroke-width': edgeWidth }));
          geoSvg.appendChild(svgNode('line', { x1: '160', y1: '38', x2: '214', y2: '38', stroke: '#1d4ed8', 'stroke-width': '2' }));
          geoSvg.appendChild(svgNode('text', { x: '186', y: '32', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: '#1d4ed8' }, geo.r || ''));
          geoSvg.appendChild(svgNode('text', { x: '224', y: '86', 'font-size': '13', 'font-weight': '700', fill: 'currentColor' }, geo.h || ''));
        } else if (geo.shape === 'pythagorean') {
          // Attached a^2, b^2, c^2 visual area squares on the right triangle!
          var showA = pythHighlight === 'a' || pythHighlight === 'all';
          var showB = pythHighlight === 'b' || pythHighlight === 'all';
          var showC = pythHighlight === 'c' || pythHighlight === 'all';
          if (showA) {
            geoSvg.appendChild(svgNode('rect', { 'data-pyth-box': 'a', x: '62', y: '56', width: '54', height: '54', fill: 'rgba(15,118,110,0.18)', stroke: 'var(--ok, #0f766e)', 'stroke-width': '2' }));
            geoSvg.appendChild(svgNode('text', { x: '89', y: '88', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '800', fill: 'var(--ok, #0f766e)' }, 'a\u00b2'));
          }
          if (showB) {
            geoSvg.appendChild(svgNode('rect', { 'data-pyth-box': 'b', x: '116', y: '110', width: '76', height: '54', fill: 'rgba(180,83,9,0.16)', stroke: 'var(--warn, #b45309)', 'stroke-width': '2' }));
            geoSvg.appendChild(svgNode('text', { x: '154', y: '142', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '800', fill: 'var(--warn, #b45309)' }, 'b\u00b2'));
          }
          if (showC) {
            geoSvg.appendChild(svgNode('polygon', { 'data-pyth-box': 'c', points: '116,56 192,110 234,50 158,6', fill: 'rgba(29,78,216,0.16)', stroke: 'var(--accent, #1d4ed8)', 'stroke-width': '2' }));
            geoSvg.appendChild(svgNode('text', { x: '176', y: '52', 'text-anchor': 'middle', 'font-size': '13', 'font-weight': '800', fill: 'var(--accent, #1d4ed8)' }, 'c\u00b2'));
          }
          geoSvg.appendChild(svgNode('polygon', { points: '116,110 192,110 116,56', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.5' }));
          geoSvg.appendChild(svgNode('rect', { x: '116', y: '98', width: '12', height: '12', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }));
          geoSvg.appendChild(svgNode('text', { x: '48', y: '86', 'text-anchor': 'end', 'font-size': '12', 'font-weight': '700', fill: 'currentColor' }, 'a: ' + (geo.a || '')));
          geoSvg.appendChild(svgNode('text', { x: '154', y: '179', 'text-anchor': 'middle', 'font-size': '12', 'font-weight': '700', fill: 'currentColor' }, 'b: ' + (geo.b || '')));
          geoSvg.appendChild(svgNode('text', { x: '246', y: '88', 'font-size': '12', 'font-weight': '700', fill: 'var(--accent, #1d4ed8)' }, 'c: ' + (geo.c || '')));
        }
      }
      drawGeoExplorer();
      geoBox.appendChild(geoSvg);

      if (!isCheck && geo.shape === 'pythagorean') {
        var pythSqBtns = [];
        var pythModeBtns = [];
        var syncPyth = function (msg) {
          pythSqBtns.forEach(function (pair) { pair[0].setAttribute('aria-pressed', pythHighlight === pair[1] ? 'true' : 'false'); });
          pythModeBtns.forEach(function (pair) { pair[0].setAttribute('aria-pressed', pythMode === pair[1] ? 'true' : 'false'); });
          drawGeoExplorer();
          geoReadout.textContent = msg;
        };
        [
          ['a', 'Highlight a\u00b2', 'Highlight leg a area square', 'Leg square a\u00b2 represents leg a multiplied by itself.'],
          ['b', 'Highlight b\u00b2', 'Highlight leg b area square', 'Leg square b\u00b2 represents leg b multiplied by itself.'],
          ['c', 'Highlight c\u00b2', 'Highlight hypotenuse c area square', 'Hypotenuse square c\u00b2 is opposite the 90\u00b0 right angle (longest side).'],
          ['all', 'Show all squares', 'Show all three area squares', 'Area relation: leg square a\u00b2 + leg square b\u00b2 = hypotenuse square c\u00b2.'],
        ].forEach(function (sp) {
          var b = el('button', { type: 'button', class: 'ms-widget-btn', 'data-pyth-sq': sp[0], 'aria-label': sp[2], 'aria-pressed': sp[0] === 'all' ? 'true' : 'false', text: sp[1], on: { click: function () { if (locked) return; pythHighlight = sp[0]; syncPyth(sp[3]); } } });
          pythSqBtns.push([b, sp[0]]);
          stepControls.push(b);
        });
        [
          ['hyp', 'Find hypotenuse: a\u00b2 + b\u00b2 = c\u00b2', 'Formula to find hypotenuse c: add a squared plus b squared, then take square root.'],
          ['leg', 'Find missing leg: c\u00b2 \u2212 a\u00b2 = b\u00b2', 'Formula to find a missing leg: subtract the known leg squared from c squared, then take square root.'],
        ].forEach(function (sp) {
          var b = el('button', { type: 'button', class: 'ms-widget-btn', 'data-pyth-mode': sp[0], 'aria-pressed': sp[0] === 'hyp' ? 'true' : 'false', text: sp[1], on: { click: function () { if (locked) return; pythMode = sp[0]; syncPyth(sp[2]); } } });
          pythModeBtns.push([b, sp[0]]);
          stepControls.push(b);
        });
        geoReadout.textContent = 'Tap a square or formula mode to compare a\u00b2 + b\u00b2 = c\u00b2 vs c\u00b2 \u2212 a\u00b2 = b\u00b2.';
        geoBox.appendChild(el('div', { class: 'ms-widget-bar' }, pythSqBtns.map(function (p) { return p[0]; })));
        geoBox.appendChild(el('div', { class: 'ms-widget-bar' }, pythModeBtns.map(function (p) { return p[0]; })));
        geoBox.appendChild(geoReadout);
      } else if (!isCheck && (geo.shape === 'rect' || geo.shape === 'triangle_area' || geo.shape === 'circle')) {
        var fAreaBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-geo-focus': 'area', 'aria-pressed': 'false', text: 'Shade Inside (Area)' });
        var fPerimBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-geo-focus': 'perim', 'aria-pressed': 'false', text: geo.shape === 'circle' ? 'Trace Outside (Circumference)' : 'Trace Outside (Perimeter)' });
        var sync2d = function (modeKey, msg) {
          geoFocus = modeKey;
          fAreaBtn.setAttribute('aria-pressed', geoFocus === 'area' ? 'true' : 'false');
          fPerimBtn.setAttribute('aria-pressed', geoFocus === 'perim' ? 'true' : 'false');
          drawGeoExplorer();
          geoReadout.textContent = msg;
        };
        fAreaBtn.addEventListener('click', function () { if (!locked) sync2d('area', geo.shape === 'circle' ? 'Area covers the inside space: A = \u03c0r\u00b2 (square units).' : (geo.shape === 'triangle_area' ? 'Area covers the inside space: A = (1/2) \u00d7 base \u00d7 height (square units).' : 'Area covers the inside space: A = length \u00d7 width (square units).')); });
        fPerimBtn.addEventListener('click', function () { if (!locked) sync2d('perim', geo.shape === 'circle' ? 'Circumference traces the outer edge: C = 2\u03c0r (linear units).' : 'Perimeter traces all outer edges by adding side lengths (linear units).'); });
        geoReadout.textContent = 'Compare Area (inside square units) vs. Perimeter/Circumference (outer edge).';
        stepControls.push(fAreaBtn, fPerimBtn);
        geoBox.appendChild(el('div', { class: 'ms-widget-bar' }, [fAreaBtn, fPerimBtn]));
        geoBox.appendChild(geoReadout);
      } else if (!isCheck && (geo.shape === 'prism' || geo.shape === 'cylinder')) {
        var fVolBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-geo-focus': 'vol', 'aria-pressed': 'false', text: 'Inside Space (Volume)' });
        var fSaBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-geo-focus': 'sa', 'aria-pressed': 'false', text: 'Outer Faces (Surface Area)' });
        var sync3d = function (modeKey, msg) {
          geoFocus = modeKey;
          fVolBtn.setAttribute('aria-pressed', geoFocus === 'vol' ? 'true' : 'false');
          fSaBtn.setAttribute('aria-pressed', geoFocus === 'sa' ? 'true' : 'false');
          drawGeoExplorer();
          geoReadout.textContent = msg;
        };
        fVolBtn.addEventListener('click', function () { if (!locked) sync3d('vol', geo.shape === 'cylinder' ? 'Volume fills the inside space: V = \u03c0r\u00b2h (cubic units).' : 'Volume fills the inside space: V = length \u00d7 width \u00d7 height (cubic units).'); });
        fSaBtn.addEventListener('click', function () { if (!locked) sync3d('sa', 'Surface Area sums the area of all outer faces covering the 3D solid (square units).'); });
        geoReadout.textContent = 'Compare Volume (3D inside space, cubic units) vs. Surface Area (outer faces, square units).';
        stepControls.push(fVolBtn, fSaBtn);
        geoBox.appendChild(el('div', { class: 'ms-widget-bar' }, [fVolBtn, fSaBtn]));
        geoBox.appendChild(geoReadout);
      }
      var geoRows = [['Shape', String(geo.shape || 'figure').replace(/_/g, ' ')]];
      if (geo.a) geoRows.push(['Label a', String(geo.a)]);
      if (geo.b) geoRows.push(['Label b', String(geo.b)]);
      if (geo.c) geoRows.push(['Label c', String(geo.c)]);
      if (geo.base) geoRows.push(['Base', String(geo.base)]);
      if (geo.height) geoRows.push(['Height', String(geo.height)]);
      if (geo.l) geoRows.push(['Length', String(geo.l)]);
      if (geo.w) geoRows.push(['Width', String(geo.w)]);
      if (geo.h) geoRows.push(['Height', String(geo.h)]);
      if (geo.r) geoRows.push(['Radius', String(geo.r)]);
      appendVisualModelDisclosure(geoBox, {
        kind: 'geometry-' + String(geo.shape || 'shape'),
        caption: 'Geometry diagram measurements',
        summary: 'Geometry figure (' + String(geo.shape || 'shape').replace(/_/g, ' ') + ') showing only the given stimulus labels.',
        headers: ['Part', 'Shown measure'],
        rows: geoRows,
      });
      wrap.appendChild(geoBox);
    }

    if (item.kind === 'data_plot' && item.plot) {
      var pl = item.plot;
      var sortedVals = (Array.isArray(pl.values) ? pl.values : []).slice().sort(function (a, b) { return a - b; });
      var rawVals = (Array.isArray(pl.rawOrder) && pl.rawOrder.length) ? pl.rawOrder.slice() : sortedVals.slice();
      var isSorted = !(Array.isArray(pl.rawOrder) && pl.rawOrder.length);
      var statHighlight = 'none';
      var dMin = Math.min.apply(null, sortedVals);
      var dMax = Math.max.apply(null, sortedVals);
      var dSpan = Math.max(1, dMax - dMin);
      var nVals = sortedVals.length;
      var qMin = sortedVals[0];
      var qMax = sortedVals[nVals - 1];
      var qMed = pl.med != null ? pl.med : (nVals % 2 === 1 ? sortedVals[Math.floor(nVals / 2)] : (sortedVals[nVals / 2 - 1] + sortedVals[nVals / 2]) / 2);
      var lowHalf = sortedVals.slice(0, Math.floor(nVals / 2));
      var highHalf = sortedVals.slice(Math.ceil(nVals / 2));
      var q1Val = pl.q1 != null ? pl.q1 : (lowHalf.length ? (lowHalf.length % 2 === 1 ? lowHalf[Math.floor(lowHalf.length / 2)] : (lowHalf[lowHalf.length / 2 - 1] + lowHalf[lowHalf.length / 2]) / 2) : qMin);
      var q3Val = pl.q3 != null ? pl.q3 : (highHalf.length ? (highHalf.length % 2 === 1 ? highHalf[Math.floor(highHalf.length / 2)] : (highHalf[highHalf.length / 2 - 1] + highHalf[highHalf.length / 2]) / 2) : qMax);

      var dBox = el('div', { class: 'ms-visual', 'data-ms-data-sorter': '1' });
      var orderStrip = el('p', { class: 'ms-widget-readout', 'data-data-order-list': '1', text: (isSorted ? 'Sorted data (least to greatest): ' : 'Unsorted data: ') + (isSorted ? sortedVals : rawVals).join(', ') });
      var dSvg = svgNode('svg', { viewBox: '0 0 360 124', width: '360', height: '124', role: 'group', focusable: 'false', 'aria-label': pl.showBox ? 'Interactive box-plot and dot-plot of data set' : 'Interactive dot-plot of data set' });
      var dx = function (v) { return 30 + ((v - dMin) / dSpan) * 300; };
      var dataReadout = el('p', {
        class: 'ms-widget-readout',
        role: 'status',
        'aria-live': 'polite',
        'data-data-readout': '1',
        text: isCheck
          ? (isSorted ? 'Data shown in ascending order on the dot-plot.' : 'Tap Sort data least to greatest to organize the numbers.')
          : (isSorted ? 'Tap Min, Q1, Median, Q3, or Max to highlight the five-number summary.' : 'Tap Sort data least to greatest before finding the median.'),
      });

      function drawDataPlot() {
        while (dSvg.firstChild) dSvg.removeChild(dSvg.firstChild);
        dSvg.appendChild(svgNode('line', { x1: '24', y1: '92', x2: '336', y2: '92', stroke: 'currentColor', 'stroke-width': '2' }));
        var counts = Object.create(null);
        sortedVals.forEach(function (v) {
          counts[v] = (counts[v] || 0) + 1;
          var cx = dx(v);
          var dotColor = 'var(--ok, #124e45)';
          if (statHighlight === 'min' && v === qMin) dotColor = 'var(--warn, #b45309)';
          else if (statHighlight === 'max' && v === qMax) dotColor = 'var(--warn, #b45309)';
          else if (statHighlight === 'med' && v === qMed) dotColor = 'var(--accent, #1d4ed8)';
          else if ((statHighlight === 'q1' && v === q1Val) || (statHighlight === 'q3' && v === q3Val)) dotColor = 'var(--accent, #1d4ed8)';
          dSvg.appendChild(svgNode('circle', { cx: cx.toFixed(1), cy: String(84 - counts[v] * 12), r: dotColor === 'var(--ok, #124e45)' ? '5' : '6.5', fill: dotColor }));
          if (counts[v] === 1) {
            dSvg.appendChild(svgNode('text', { x: cx.toFixed(1), y: '110', 'text-anchor': 'middle', 'font-size': '12', fill: 'currentColor' }, String(v)));
          }
        });
        if (pl.showBox || statHighlight !== 'none') {
          var bxMin = dx(qMin), bxQ1 = dx(q1Val), bxMed = dx(qMed), bxQ3 = dx(q3Val), bxMax = dx(qMax);
          dSvg.appendChild(svgNode('line', { x1: bxMin.toFixed(1), y1: '32', x2: bxQ1.toFixed(1), y2: '32', stroke: 'var(--accent, #1d4ed8)', 'stroke-width': '2' }));
          dSvg.appendChild(svgNode('line', { x1: bxQ3.toFixed(1), y1: '32', x2: bxMax.toFixed(1), y2: '32', stroke: 'var(--accent, #1d4ed8)', 'stroke-width': '2' }));
          dSvg.appendChild(svgNode('rect', { x: bxQ1.toFixed(1), y: '20', width: Math.max(4, bxQ3 - bxQ1).toFixed(1), height: '24', fill: (statHighlight === 'q1' || statHighlight === 'q3') ? 'rgba(29,78,216,0.28)' : 'rgba(29,78,216,0.14)', stroke: 'var(--accent, #1d4ed8)', 'stroke-width': '2' }));
          dSvg.appendChild(svgNode('line', { x1: bxMed.toFixed(1), y1: '18', x2: bxMed.toFixed(1), y2: '46', stroke: statHighlight === 'med' ? 'var(--warn, #dc2626)' : 'var(--warn, #b45309)', 'stroke-width': statHighlight === 'med' ? '4' : '3' }));
          if (statHighlight !== 'none') {
            var hlMap = { min: [bxMin, 'Min'], q1: [bxQ1, 'Q1'], med: [bxMed, 'Median'], q3: [bxQ3, 'Q3'], max: [bxMax, 'Max'] };
            var hl = hlMap[statHighlight];
            if (hl) {
              dSvg.appendChild(svgNode('line', { 'data-data-marker': statHighlight, x1: hl[0].toFixed(1), y1: '14', x2: hl[0].toFixed(1), y2: '92', stroke: 'var(--warn, #b45309)', 'stroke-width': '2', 'stroke-dasharray': '4 3' }));
              dSvg.appendChild(svgNode('text', { x: hl[0].toFixed(1), y: '12', 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '800', fill: 'var(--warn, #b45309)' }, hl[1]));
            }
          }
        }
        orderStrip.textContent = (isSorted ? 'Sorted data (least to greatest): ' : 'Unsorted data: ') + (isSorted ? sortedVals : rawVals).join(', ');
      }

      var sortBtn = el('button', {
        type: 'button', class: 'ms-widget-btn', 'data-data-sort-toggle': '1', 'aria-pressed': isSorted ? 'true' : 'false',
        text: isSorted ? 'Data sorted (least \u2192 greatest)' : 'Sort data least \u2192 greatest',
        on: {
          click: function () {
            if (locked) return;
            isSorted = !isSorted;
            sortBtn.setAttribute('aria-pressed', isSorted ? 'true' : 'false');
            sortBtn.textContent = isSorted ? 'Data sorted (least \u2192 greatest)' : 'Sort data least \u2192 greatest';
            drawDataPlot();
            dataReadout.textContent = isSorted
              ? 'Sorted least to greatest: ' + sortedVals.join(', ') + '.'
              : 'Showing original unsorted order: ' + rawVals.join(', ') + '.';
          },
        },
      });
      stepControls.push(sortBtn);
      drawDataPlot();
      dBox.appendChild(orderStrip);
      dBox.appendChild(dSvg);
      var dataBtns = [sortBtn];
      if (!isCheck) {
        var statBtnRefs = [];
        [
          ['min', 'Min', 'Minimum is the smallest value in the sorted data set.'],
          ['q1', 'Q1', 'First quartile (Q1) is the median of the lower half of the sorted data.'],
          ['med', 'Median', 'Median is the middle value of the sorted data set.'],
          ['q3', 'Q3', 'Third quartile (Q3) is the median of the upper half (IQR = Q3 \u2212 Q1).'],
          ['max', 'Max', 'Maximum is the largest value in the sorted data set.'],
          ['none', 'Clear', 'Cleared five-number summary highlight.'],
        ].forEach(function (sp) {
          var sbBtn = el('button', {
            type: 'button', class: 'ms-widget-btn', 'data-data-stat': sp[0], 'aria-pressed': 'false', text: sp[1],
            on: {
              click: function () {
                if (locked) return;
                statHighlight = sp[0];
                if (sp[0] !== 'none' && !isSorted) {
                  isSorted = true;
                  sortBtn.setAttribute('aria-pressed', 'true');
                  sortBtn.textContent = 'Data sorted (least \u2192 greatest)';
                }
                statBtnRefs.forEach(function (pair) { pair[0].setAttribute('aria-pressed', statHighlight === pair[1] && pair[1] !== 'none' ? 'true' : 'false'); });
                drawDataPlot();
                dataReadout.textContent = sp[2];
              },
            },
          });
          statBtnRefs.push([sbBtn, sp[0]]);
          stepControls.push(sbBtn);
          dataBtns.push(sbBtn);
        });
      }
      dBox.appendChild(el('div', { class: 'ms-widget-bar' }, dataBtns));
      dBox.appendChild(dataReadout);
      appendVisualModelDisclosure(dBox, {
        kind: pl.showBox ? 'box-and-dot-plot' : 'dot-plot',
        caption: 'Data plot values table',
        summary: 'Data plot with ' + nVals + ' values ranging from ' + dMin + ' to ' + dMax + '.',
        headers: ['Feature', 'Shown value'],
        rows: [
          ['Values (' + nVals + ')', (isSorted ? sortedVals : rawVals).join(', ')],
          ['Plot range', dMin + ' to ' + dMax],
          ['Summary statistics', isCheck ? 'Not shown in check visual' : 'Use Min/Q1/Median/Q3/Max buttons above to explore'],
        ],
      });
      wrap.appendChild(dBox);
    }

    // Interactive Multi-Step Panels: Order of Operations OR Equation Steps
    var stepGateComplete = true;
    if (item.kind === 'order_ops' && item.orderOps) {
      stepGateComplete = false;
      var oo = item.orderOps;
      var ooBox = el('div', { class: 'ms-step-box', 'data-order-ops-box': '1' });
      var ooStatus = el('p', { class: 'ms-step-title', text: 'Step 1: Tap the part of "' + oo.expression + '" to evaluate FIRST.' });
      ooBox.appendChild(ooStatus);
      var midWrap = el('div', { class: 'ms-input-row', hidden: '' });
      var midInp = el('input', { type: 'text', class: 'ms-input', 'aria-label': oo.midPrompt || 'Intermediate value', placeholder: oo.midPrompt || 'Intermediate value' });
      var midBtn = el('button', { type: 'button', text: 'Check Step 2' });
      var midDone = false;
      midBtn.addEventListener('click', function () {
        if (locked || midDone) return;
        if (matchVal(midInp.value, oo.midAnswer, [], 'number')) {
          midDone = true;
          midInp.disabled = true;
          midBtn.disabled = true;
          stepGateComplete = true;
          ooStatus.textContent = 'Step 2 complete. Now finish evaluating: ' + oo.afterLine;
          diagBox.hidden = true;
          if (ansInput && typeof ansInput.focus === 'function') ansInput.focus();
        } else {
          showDiag('diag_order_ops_ltr', 'Check that step carefully: ' + oo.midPrompt);
        }
      });
      midWrap.appendChild(midInp);
      midWrap.appendChild(midBtn);
      stepControls.push(midInp, midBtn);

      var chList = el('div', { class: 'ms-choices', role: 'group', 'aria-label': 'First operation choices' });
      (oo.firstChoices || []).forEach(function (ch) {
        var b = el('button', {
          type: 'button',
          class: 'ms-choice',
          text: ch.label,
          on: {
            click: function () {
              if (locked) return;
              if (ch.correct) {
                b.className = 'ms-choice is-right';
                stepControls.forEach(function (c) { if (c.className && c.className.indexOf('ms-choice') >= 0) c.disabled = true; });
                ooStatus.textContent = 'Step 2: ' + (oo.midPrompt || 'Enter the result of that step.');
                midWrap.hidden = false;
                diagBox.hidden = true;
                if (typeof midInp.focus === 'function') midInp.focus();
              } else {
                b.className = 'ms-choice is-wrong';
                showDiag(ch.diag || 'diag_order_ops_ltr', ch.why || 'Check order of operations before evaluating left to right.');
              }
            },
          },
        });
        stepControls.push(b);
        chList.appendChild(b);
      });
      ooBox.appendChild(chList);
      ooBox.appendChild(midWrap);
      wrap.appendChild(ooBox);
    }

    if (item.kind === 'equation_steps' && item.eqSteps) {
      stepGateComplete = false;
      var eq = item.eqSteps;
      var eqBox = el('div', { class: 'ms-step-box', 'data-eq-steps-box': '1' });
      var eqStatus = el('p', { class: 'ms-step-title', text: 'Step 1: Choose the valid algebra move for ' + eq.equation });
      eqBox.appendChild(eqStatus);
      var eqMidWrap = el('div', { class: 'ms-input-row', hidden: '' });
      var eqMidInp = el('input', { type: 'text', class: 'ms-input', 'aria-label': eq.midPrompt || 'Intermediate value', placeholder: eq.midPrompt || 'Intermediate line' });
      var eqMidBtn = el('button', { type: 'button', text: 'Check Step 2' });
      var eqMidDone = false;
      eqMidBtn.addEventListener('click', function () {
        if (locked || eqMidDone) return;
        if (matchVal(eqMidInp.value, eq.midAnswer, [eq.midDisplay], 'number')) {
          eqMidDone = true;
          eqMidInp.disabled = true;
          eqMidBtn.disabled = true;
          stepGateComplete = true;
          eqStatus.textContent = 'Step 3: Now solve ' + eq.midDisplay + ' for the final value below.';
          diagBox.hidden = true;
          if (ansInput && typeof ansInput.focus === 'function') ansInput.focus();
        } else {
          showDiag('diag_one_side_only', 'Check the arithmetic on both sides: ' + eq.midPrompt);
        }
      });
      eqMidWrap.appendChild(eqMidInp);
      eqMidWrap.appendChild(eqMidBtn);
      stepControls.push(eqMidInp, eqMidBtn);

      var eqChList = el('div', { class: 'ms-choices', role: 'group', 'aria-label': 'Algebra step choices' });
      (eq.stepChoices || []).forEach(function (ch) {
        var b = el('button', {
          type: 'button',
          class: 'ms-choice',
          text: ch.label,
          on: {
            click: function () {
              if (locked) return;
              if (ch.correct) {
                b.className = 'ms-choice is-right';
                stepControls.forEach(function (c) { if (c.className && c.className.indexOf('ms-choice') >= 0) c.disabled = true; });
                eqStatus.textContent = 'Step 2: ' + eq.midPrompt;
                eqMidWrap.hidden = false;
                diagBox.hidden = true;
                if (typeof eqMidInp.focus === 'function') eqMidInp.focus();
              } else {
                b.className = 'ms-choice is-wrong';
                showDiag(ch.diag || 'diag_wrong_inverse', ch.why || 'Check inverse operations on both sides.');
              }
            },
          },
        });
        stepControls.push(b);
        eqChList.appendChild(b);
      });
      eqBox.appendChild(eqChList);
      eqBox.appendChild(eqMidWrap);
      wrap.appendChild(eqBox);
    }

    // Area-Model Distributive Box interactive SVG + partial-product inputs
    var areaBoxInp1 = null;
    var areaBoxInp2 = null;
    if (item.kind === 'area_box' && item.areaBox) {
      var ab = item.areaBox;
      var areaWrap = el('div', { class: 'ms-visual', 'data-area-box': '1' });
      var aSvg = svgNode('svg', { viewBox: '0 0 320 120', width: '320', height: '120', role: 'group', focusable: 'false', 'aria-label': 'Interactive distributive area-model box for ' + ab.outer + ' times ' + ab.top1 + ' and ' + ab.top2 });
      aSvg.appendChild(svgNode('text', { x: '32', y: '74', 'text-anchor': 'middle', 'font-size': '14', 'font-weight': '800', fill: 'currentColor' }, ab.outer));
      aSvg.appendChild(svgNode('text', { x: '122', y: '24', 'text-anchor': 'middle', 'font-size': '14', 'font-weight': '800', fill: 'currentColor' }, ab.top1));
      aSvg.appendChild(svgNode('text', { x: '242', y: '24', 'text-anchor': 'middle', 'font-size': '14', 'font-weight': '800', fill: 'currentColor' }, ab.top2));
      var r1 = svgNode('rect', { class: 'ms-svg-hit', x: '62', y: '34', width: '120', height: '72', fill: 'rgba(29,78,216,0.08)', stroke: 'currentColor', 'stroke-width': '2', role: 'button', tabindex: '0', 'aria-label': 'Focus first partial product box' });
      var r2 = svgNode('rect', { class: 'ms-svg-hit', x: '182', y: '34', width: '120', height: '72', fill: 'rgba(15,118,110,0.08)', stroke: 'currentColor', 'stroke-width': '2', role: 'button', tabindex: '0', 'aria-label': 'Focus second partial product box' });
      var t1 = svgNode('text', { x: '122', y: '75', 'text-anchor': 'middle', 'font-size': '14', 'font-weight': '700', fill: 'currentColor' }, '?');
      var t2 = svgNode('text', { x: '242', y: '75', 'text-anchor': 'middle', 'font-size': '14', 'font-weight': '700', fill: 'currentColor' }, '?');
      aSvg.appendChild(r1); aSvg.appendChild(r2); aSvg.appendChild(t1); aSvg.appendChild(t2);
      areaWrap.appendChild(el('div', { class: 'ms-area-svg-wrap' }, [aSvg]));

      var aGrid = el('div', { class: 'ms-area-grid' });
      aGrid.appendChild(el('span', { class: 'ms-area-hdr', text: '\u00d7' }));
      aGrid.appendChild(el('span', { class: 'ms-area-hdr', text: ab.top1 }));
      aGrid.appendChild(el('span', { class: 'ms-area-hdr', text: ab.top2 }));
      aGrid.appendChild(el('span', { class: 'ms-area-hdr', text: ab.outer }));
      areaBoxInp1 = el('input', { type: 'text', class: 'ms-input', 'data-area-inp': '1', 'aria-label': 'First box (' + ab.outer + ' times ' + ab.top1 + ')', placeholder: 'Box 1' });
      areaBoxInp2 = el('input', { type: 'text', class: 'ms-input', 'data-area-inp': '2', 'aria-label': 'Second box (' + ab.outer + ' times ' + ab.top2 + ')', placeholder: 'Box 2' });
      var syncAreaSvg = function () {
        t1.textContent = (areaBoxInp1.value || '').trim() || '?';
        t2.textContent = (areaBoxInp2.value || '').trim() || '?';
      };
      areaBoxInp1.addEventListener('input', syncAreaSvg);
      areaBoxInp2.addEventListener('input', syncAreaSvg);
      r1.addEventListener('click', function () { if (areaBoxInp1 && !areaBoxInp1.disabled) areaBoxInp1.focus(); });
      r2.addEventListener('click', function () { if (areaBoxInp2 && !areaBoxInp2.disabled) areaBoxInp2.focus(); });
      r1.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); areaBoxInp1.focus(); } });
      r2.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); areaBoxInp2.focus(); } });
      aGrid.appendChild(el('div', { class: 'ms-area-cell' }, [areaBoxInp1]));
      aGrid.appendChild(el('div', { class: 'ms-area-cell' }, [areaBoxInp2]));
      areaWrap.appendChild(aGrid);
      stepControls.push(areaBoxInp1, areaBoxInp2);
      if (!isCheck) {
        var areaNote = el('p', { class: 'ms-widget-readout', role: 'status', 'aria-live': 'polite', hidden: '' });
        var areaCheckBtn = el('button', {
          type: 'button', class: 'ms-widget-btn', 'data-area-check': '1', text: 'Check partial boxes',
          on: {
            click: function () {
              if (locked) return;
              var ok1 = matchVal(areaBoxInp1.value, ab.box1, [], 'expression');
              var ok2 = matchVal(areaBoxInp2.value, ab.box2, [], 'expression');
              areaNote.hidden = false;
              if (ok1 && ok2) {
                areaNote.textContent = 'Both partial products match. Combine them into your final expanded expression below.';
                diagBox.hidden = true;
              } else if (!ok2 && normAlg(areaBoxInp2.value) === normAlg(ab.forgotBox2)) {
                showDiag('diag_distribute_second_term', 'Remember to multiply ' + ab.outer + ' by ' + ab.top2 + ' in Box 2.');
                areaNote.textContent = 'Check Box 2: distribute ' + ab.outer + ' to ' + ab.top2 + '.';
              } else {
                areaNote.textContent = 'Check your partial products: Box 1 is ' + ab.outer + ' \u00d7 ' + ab.top1 + ', Box 2 is ' + ab.outer + ' \u00d7 ' + ab.top2 + '.';
              }
            },
          },
        });
        stepControls.push(areaCheckBtn);
        areaWrap.appendChild(el('div', { class: 'ms-widget-bar' }, [areaCheckBtn]));
        areaWrap.appendChild(areaNote);
      }
      appendVisualModelDisclosure(areaWrap, {
        kind: 'area-box',
        caption: 'Distributive area box stimulus',
        summary: 'Area model multiplying outer factor ' + ab.outer + ' by ' + ab.top1 + ' and ' + ab.top2 + '.',
        headers: ['Part', 'Shown label'],
        rows: [['Outer factor', String(ab.outer)], ['Top term 1', String(ab.top1)], ['Top term 2', String(ab.top2)], ['Partial boxes', 'Entered by student']],
      });
      wrap.appendChild(areaWrap);
    }

    // Interactive Clickable Inequality Open/Closed Ray Plotter
    var rayState = null;
    if (item.kind === 'inequality_ray' && item.ray) {
      var ray = item.ray;
      rayState = { circle: 'open', dir: 'right', val: 0 };
      var rBox = el('div', { class: 'ms-visual', 'data-inequality-plotter': '1' });
      var rSvg = svgNode('svg', { viewBox: '0 0 380 86', width: '380', height: '86', role: 'group', focusable: 'false', 'aria-label': 'Interactive inequality ray plotter — tap any tick to place boundary' });
      var rSpan = Math.max(1, ray.max - ray.min);
      var rxOf = function (v) { return 28 + ((v - ray.min) / rSpan) * 324; };
      var syncRayBtns = null;
      function drawRay() {
        while (rSvg.firstChild) rSvg.removeChild(rSvg.firstChild);
        rSvg.appendChild(svgNode('line', { x1: '24', y1: '46', x2: '356', y2: '46', stroke: 'currentColor', 'stroke-width': '2' }));
        for (var v = ray.min; v <= ray.max; v += 1) {
          (function (tickVal) {
            var rx = rxOf(tickVal);
            rSvg.appendChild(svgNode('line', { x1: rx.toFixed(1), y1: '40', x2: rx.toFixed(1), y2: '52', stroke: 'currentColor', 'stroke-width': tickVal === 0 ? '2.2' : '1.2' }));
            if (tickVal % 2 === 0 || tickVal === ray.min || tickVal === ray.max) {
              rSvg.appendChild(svgNode('text', { x: rx.toFixed(1), y: '72', 'text-anchor': 'middle', 'font-size': '11', fill: 'currentColor' }, String(tickVal)));
            }
            var hit = svgNode('rect', {
              class: 'ms-svg-hit',
              x: (rx - 9).toFixed(1), y: '24', width: '18', height: '42',
              fill: 'transparent', role: 'button', tabindex: '0',
              'data-ray-tick': String(tickVal),
              'aria-label': 'Set inequality boundary to ' + tickVal,
            });
            var pickTick = function () {
              if (locked) return;
              rayState.val = tickVal;
              if (valInp) valInp.value = String(tickVal);
              if (syncRayBtns) syncRayBtns();
            };
            hit.addEventListener('click', pickTick);
            hit.addEventListener('keydown', function (ev) {
              if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickTick(); }
              else if (ev.key === 'ArrowLeft') { ev.preventDefault(); rayState.val = Math.max(ray.min, rayState.val - 1); if (valInp) valInp.value = String(rayState.val); if (syncRayBtns) syncRayBtns(); }
              else if (ev.key === 'ArrowRight') { ev.preventDefault(); rayState.val = Math.min(ray.max, rayState.val + 1); if (valInp) valInp.value = String(rayState.val); if (syncRayBtns) syncRayBtns(); }
            });
            rSvg.appendChild(hit);
          })(v);
        }
        var bx = rxOf(Math.max(ray.min, Math.min(ray.max, rayState.val)));
        var endX = rayState.dir === 'right' ? 356 : 24;
        rSvg.appendChild(svgNode('line', { x1: bx.toFixed(1), y1: '46', x2: String(endX), y2: '46', stroke: '#1d4ed8', 'stroke-width': '5' }));
        rSvg.appendChild(svgNode('circle', {
          cx: bx.toFixed(1), cy: '46', r: '7',
          fill: rayState.circle === 'closed' ? '#1d4ed8' : '#ffffff',
          stroke: '#1d4ed8', 'stroke-width': '3',
        }));
      }
      rBox.appendChild(rSvg);

      var openBtn = el('button', { type: 'button', class: 'ms-ray-btn', 'aria-pressed': 'true', text: 'Open circle (< or >)' });
      var closedBtn = el('button', { type: 'button', class: 'ms-ray-btn', 'aria-pressed': 'false', text: 'Closed dot (\u2264 or \u2265)' });
      var leftBtn = el('button', { type: 'button', class: 'ms-ray-btn', 'aria-pressed': 'false', text: 'Shade Left \u2190' });
      var rightBtn = el('button', { type: 'button', class: 'ms-ray-btn', 'aria-pressed': 'true', text: 'Shade Right \u2192' });
      var stepLeftBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'aria-label': 'Move boundary left by 1', text: '\u22121' });
      var stepRightBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'aria-label': 'Move boundary right by 1', text: '+1' });
      var valInp = el('input', { type: 'number', class: 'ms-input', value: '0', min: String(ray.min), max: String(ray.max), 'aria-label': 'Boundary value on number line' });
      syncRayBtns = function () {
        openBtn.setAttribute('aria-pressed', rayState.circle === 'open' ? 'true' : 'false');
        closedBtn.setAttribute('aria-pressed', rayState.circle === 'closed' ? 'true' : 'false');
        leftBtn.setAttribute('aria-pressed', rayState.dir === 'left' ? 'true' : 'false');
        rightBtn.setAttribute('aria-pressed', rayState.dir === 'right' ? 'true' : 'false');
        drawRay();
        var sym = rayState.dir === 'right'
          ? (rayState.circle === 'closed' ? '>=' : '>')
          : (rayState.circle === 'closed' ? '<=' : '<');
        if (ansInput) ansInput.value = 'x ' + sym + ' ' + rayState.val;
      };
      drawRay();
      openBtn.addEventListener('click', function () { rayState.circle = 'open'; syncRayBtns(); });
      closedBtn.addEventListener('click', function () { rayState.circle = 'closed'; syncRayBtns(); });
      leftBtn.addEventListener('click', function () { rayState.dir = 'left'; syncRayBtns(); });
      rightBtn.addEventListener('click', function () { rayState.dir = 'right'; syncRayBtns(); });
      stepLeftBtn.addEventListener('click', function () { if (locked) return; rayState.val = Math.max(ray.min, rayState.val - 1); valInp.value = String(rayState.val); syncRayBtns(); });
      stepRightBtn.addEventListener('click', function () { if (locked) return; rayState.val = Math.min(ray.max, rayState.val + 1); valInp.value = String(rayState.val); syncRayBtns(); });
      valInp.addEventListener('input', function () { var n = Number(valInp.value); if (isFinite(n)) { rayState.val = n; syncRayBtns(); } });
      stepControls.push(openBtn, closedBtn, leftBtn, rightBtn, stepLeftBtn, stepRightBtn, valInp);
      rBox.appendChild(el('div', { class: 'ms-ray-controls' }, [openBtn, closedBtn, leftBtn, rightBtn, stepLeftBtn, stepRightBtn, valInp]));
      appendVisualModelDisclosure(rBox, {
        kind: 'inequality-ray',
        caption: 'Inequality number line range',
        summary: 'Interactive inequality number line spanning from ' + ray.min + ' to ' + ray.max + '. Use the boundary and direction buttons above to plot your ray.',
        headers: ['Feature', 'Shown value'],
        rows: [['Scale range', ray.min + ' to ' + ray.max], ['Controls', 'Open/closed circle, Shade left/right, Boundary value']],
      });
      wrap.appendChild(rBox);
    }

    // Answer input + Math Helper Keypad
    var ansInput = el('input', {
      type: 'text',
      class: 'ms-input',
      'data-sec-answer-input': '1',
      'aria-label': 'Your final math answer',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      placeholder: item.kind === 'inequality_ray' ? 'e.g. x > 4' : '',
    });
    var submitBtn = el('button', { type: 'button', class: 'primary', 'data-sec-submit': '1', text: isCheck ? 'Submit answer' : 'Check answer' });
    var keypad = el('div', { class: 'ms-keypad', role: 'group', 'aria-label': 'Math helper keypad' });
    var insertAtCaret = function (inpEl, token, caretBack) {
      var v = String(inpEl.value || '');
      var st = typeof inpEl.selectionStart === 'number' ? inpEl.selectionStart : v.length;
      var en = typeof inpEl.selectionEnd === 'number' ? inpEl.selectionEnd : v.length;
      if (token === '__BS__') {
        if (en > st) {
          inpEl.value = v.slice(0, st) + v.slice(en);
          if (typeof inpEl.setSelectionRange === 'function') inpEl.setSelectionRange(st, st);
        } else if (st > 0) {
          inpEl.value = v.slice(0, st - 1) + v.slice(en);
          if (typeof inpEl.setSelectionRange === 'function') inpEl.setSelectionRange(st - 1, st - 1);
        }
      } else {
        inpEl.value = v.slice(0, st) + token + v.slice(en);
        var pos = st + token.length - (caretBack || 0);
        if (typeof inpEl.setSelectionRange === 'function') inpEl.setSelectionRange(pos, pos);
      }
      if (typeof inpEl.focus === 'function') inpEl.focus();
    };
    [
      ['\u25a1/\u25a1', '()/()', 'Insert fraction template', 4],
      ['\u25a1^\u25a1', '^', 'Insert exponent caret', 0],
      ['\u221a\u25a1', '\u221a()', 'Insert square root template', 1],
      ['\u00b1', '\u00b1', 'Insert plus or minus symbol', 0],
      ['\u2212', '-', 'Insert minus sign', 0],
      ['/', '/', 'Insert fraction slash', 0],
      ['.', '.', 'Insert decimal point', 0],
      ['<', '<', 'Insert less than symbol', 0],
      ['>', '>', 'Insert greater than symbol', 0],
      ['\u2264', '<=', 'Insert less than or equal to symbol', 0],
      ['\u2265', '>=', 'Insert greater than or equal to symbol', 0],
      ['\u2260', '!=', 'Insert not equal symbol', 0],
      ['\u03c0', '\u03c0', 'Insert pi symbol', 0],
      ['(', '(', 'Insert open parenthesis', 0],
      [')', ')', 'Insert close parenthesis', 0],
      ['\u232b', '__BS__', 'Backspace', 0],
    ].forEach(function (spec) {
      var kb = el('button', {
        type: 'button',
        class: 'ms-pad-btn',
        'data-ms-key': spec[0],
        'aria-label': spec[2],
        text: spec[0],
        on: {
          click: function () {
            if (locked || ansInput.disabled) return;
            insertAtCaret(ansInput, spec[1], spec[3]);
            if (ansInput.value.trim()) clearEmptyAnswer();
          },
        },
      });
      stepControls.push(kb);
      keypad.appendChild(kb);
    });

    var finalRow = el('div', { class: 'ms-final' });
    var answerLabel = el('label', { class: 'ms-final-label', text: 'Your final math answer' });
    ansInput.id = 'ms-final-answer';
    answerLabel.setAttribute('for', ansInput.id);
    finalRow.appendChild(answerLabel);
    finalRow.appendChild(el('div', { class: 'ms-input-row' }, [ansInput, submitBtn]));
    wrap.appendChild(finalRow);
    wrap.appendChild(diagBox);
    var rescueHost = el('div', { class: 'ms-rescue', 'data-sec-rescue': '1', hidden: '' });
    var coaching = el('div', { class: 'ms-coaching' });
    if (!isCheck && item.rescue) wrap.appendChild(rescueHost);
    if (!isCheck && (item.hint || (item.parallelExample && item.parallelExample.problem))) wrap.appendChild(coaching);
    wrap.appendChild(helperFold('Math symbols and fractions', keypad));
    function clearEmptyAnswer() {
      if (ansInput.getAttribute('aria-invalid') !== 'true') return;
      ansInput.removeAttribute('aria-invalid');
      ansInput.removeAttribute('aria-describedby');
      diagBox.hidden = true;
    }
    ansInput.addEventListener('input', clearEmptyAnswer);

    // Offline Interactive Scratch Canvas (strictly local, zero network, never persisted/exported as PII)
    (function mountScratchCanvas() {
      var skFold = el('details', { class: 'ms-sketch-fold', 'data-ms-sketch': '1' });
      skFold.appendChild(el('summary', { text: 'Draw on a grid' }));
      var skBody = el('div', { class: 'ms-sketch-body' });
      var skTool = 'pen', skGrid = true, skStrokes = [], skDrawing = false, skCur = null;
      var penBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-sketch-tool': 'pen', 'aria-pressed': 'true', text: 'Pen' });
      var erBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-sketch-tool': 'eraser', 'aria-pressed': 'false', text: 'Eraser' });
      var grBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-sketch-grid': '1', 'aria-pressed': 'true', text: 'Dot Grid' });
      var unBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-sketch-undo': '1', text: 'Undo' });
      var clBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-sketch-clear': '1', text: 'Clear' });
      var skBar = el('div', { class: 'ms-widget-bar', role: 'toolbar', 'aria-label': 'Scratch pad drawing tools' }, [penBtn, erBtn, grBtn, unBtn, clBtn]);
      var skCanvas = el('canvas', { class: 'ms-sketch-canvas', width: '520', height: '220', 'data-ms-sketch-canvas': '1', 'aria-label': 'Local offline scratch drawing canvas (not saved)' });
      var skCtx = null;
      try { skCtx = skCanvas.getContext('2d'); } catch (_) { skCtx = null; }
      function skRedraw() {
        if (!skCtx) return;
        skCtx.clearRect(0, 0, skCanvas.width, skCanvas.height);
        skCtx.fillStyle = '#ffffff';
        skCtx.fillRect(0, 0, skCanvas.width, skCanvas.height);
        if (skGrid) {
          skCtx.fillStyle = '#cbd5e1';
          for (var gx = 20; gx < skCanvas.width; gx += 20) {
            for (var gy = 20; gy < skCanvas.height; gy += 20) skCtx.fillRect(gx - 1, gy - 1, 2, 2);
          }
        }
        skStrokes.forEach(function (st) {
          if (!st.pts.length) return;
          skCtx.save();
          skCtx.lineCap = 'round';
          skCtx.lineJoin = 'round';
          skCtx.strokeStyle = st.eraser ? '#ffffff' : '#0f172a';
          skCtx.lineWidth = st.eraser ? 16 : 2.6;
          skCtx.beginPath();
          skCtx.moveTo(st.pts[0][0], st.pts[0][1]);
          for (var pi = 1; pi < st.pts.length; pi++) skCtx.lineTo(st.pts[pi][0], st.pts[pi][1]);
          if (st.pts.length === 1) skCtx.lineTo(st.pts[0][0] + 0.1, st.pts[0][1] + 0.1);
          skCtx.stroke();
          skCtx.restore();
        });
      }
      function skPt(ev) {
        var r = skCanvas.getBoundingClientRect();
        var sx = r.width ? skCanvas.width / r.width : 1;
        var sy = r.height ? skCanvas.height / r.height : 1;
        var cx = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
        var cy = ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY;
        return [(cx - r.left) * sx, (cy - r.top) * sy];
      }
      skCanvas.addEventListener('pointerdown', function (ev) {
        if (!skCtx) return;
        skDrawing = true;
        skCur = { eraser: skTool === 'eraser', pts: [skPt(ev)] };
        skStrokes.push(skCur);
        if (skStrokes.length > 120) skStrokes.shift();
        skRedraw();
      });
      skCanvas.addEventListener('pointermove', function (ev) {
        if (!skDrawing || !skCur) return;
        if (ev.cancelable) ev.preventDefault();
        skCur.pts.push(skPt(ev));
        skRedraw();
      });
      var skEnd = function () { skDrawing = false; skCur = null; };
      skCanvas.addEventListener('pointerup', skEnd);
      skCanvas.addEventListener('pointercancel', skEnd);
      penBtn.addEventListener('click', function () { skTool = 'pen'; penBtn.setAttribute('aria-pressed', 'true'); erBtn.setAttribute('aria-pressed', 'false'); });
      erBtn.addEventListener('click', function () { skTool = 'eraser'; erBtn.setAttribute('aria-pressed', 'true'); penBtn.setAttribute('aria-pressed', 'false'); });
      grBtn.addEventListener('click', function () { skGrid = !skGrid; grBtn.setAttribute('aria-pressed', String(skGrid)); skRedraw(); });
      unBtn.addEventListener('click', function () { if (skStrokes.length) { skStrokes.pop(); skRedraw(); } });
      clBtn.addEventListener('click', function () { skStrokes = []; skRedraw(); });
      skRedraw();
      skBody.appendChild(skBar);
      skBody.appendChild(skCanvas);
      skFold.appendChild(skBody);
      wrap.appendChild(skFold);
    })();

    // Practice-only supports: Multi-Line Equation Scratchpad, Non-Spoiling Parallel Worked Example, Strategy Hint, 14-Lang Glossary Drawer
    var hintBox = null;
    var hintBtn = null;
    if (!isCheck) {
      // 1. Multi-Line Equation Scratchpad (step equivalence checker + Wave 17A diagnostic step error coach, Practice mode only)
      var scratchFold = el('details', { class: 'ms-scratch-fold', 'data-ms-scratchpad': '1' });
      scratchFold.appendChild(el('summary', { text: 'Write out my steps' }));
      var scratchBody = el('div', { class: 'ms-scratch-body' });
      var scratchRows = el('div', { class: 'ms-scratch-body' });
      var scratchLineCount = 0;
      var scratchInputList = [];

      function diagnoseStepErrorLocal(prevRaw, currRaw) {
        var pEq = String(prevRaw || '').trim();
        var cEq = String(currRaw || '').trim();
        if (!pEq || !cEq || pEq.indexOf('=') < 0 || cEq.indexOf('=') < 0) return null;
        var pParts = pEq.split('=');
        var cParts = cEq.split('=');
        if (pParts.length !== 2 || cParts.length !== 2) return null;
        var varM = /[a-z]/i.exec(pEq + ' ' + cEq);
        var v = varM ? varM[0].toLowerCase() : 'x';
        var pL = evalLinearSideOffline(pParts[0], v), pR = evalLinearSideOffline(pParts[1], v);
        var cL = evalLinearSideOffline(cParts[0], v), cR = evalLinearSideOffline(cParts[1], v);
        if (!pL || !pR || !cL || !cR) return null;
        var eqSide = function (s1, s2) { return Math.abs(s1.a - s2.a) < 1e-6 && Math.abs(s1.b - s2.b) < 1e-6; };
        // 1) Distributive second-term error: a(kx + b) expanded to a*k*x + b
        var normP = pEq.replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s+/g, '');
        var distRe = new RegExp('(-?\\d+(?:\\.\\d+)?)\\((-?\\d*(?:\\.\\d+)?)' + v + '([+-]\\d+(?:\\.\\d+)?)\\)', 'i');
        var dm = distRe.exec(normP);
        if (dm) {
          var outA = Number(dm[1]), inK = dm[2] === '' ? 1 : (dm[2] === '-' ? -1 : Number(dm[2])), inB = Number(dm[3]);
          if (Math.abs(outA) > 1 && isFinite(inK) && isFinite(inB)) {
            var badCoef = outA * inK;
            var leftForgot = Math.abs(cL.a - badCoef) < 1e-6 && Math.abs(cL.b - inB) < 1e-6;
            var rightForgot = Math.abs(cR.a - badCoef) < 1e-6 && Math.abs(cR.b - inB) < 1e-6;
            if (leftForgot || rightForgot) {
              return { diag: 'diag_distribute_second_term', msg: 'Distributive check: multiply ' + outA + ' by BOTH terms inside the parentheses (including ' + inB + ').' };
            }
          }
        }
        // 2) One-side-only error: exactly one side unchanged while the other side changed
        var sameL = eqSide(pL, cL), sameR = eqSide(pR, cR);
        if ((sameL && !sameR) || (!sameL && sameR)) {
          return { diag: 'diag_one_side_only', msg: 'Balance check: only one side of the equation changed — apply the same operation to BOTH sides of =.' };
        }
        // 3) Wrong inverse operation: added instead of subtracted constant, or multiplied instead of divided
        if (Math.abs(pL.a - cL.a) < 1e-6 && Math.abs(pR.a - cR.a) < 1e-6 && Math.abs(pL.a) > 1e-6) {
          if (Math.abs(pL.b) > 1e-6 && Math.abs(cL.b) < 1e-6 && Math.abs((cR.b - pR.b) - pL.b) < 1e-6) {
            return { diag: 'diag_wrong_inverse', msg: 'Inverse operation check: use the OPPOSITE operation on both sides (undo + with \u2212, and undo \u2212 with +).' };
          }
        }
        if (Math.abs(pL.b) < 1e-6 && Math.abs(pR.a) < 1e-6 && Math.abs(pL.a) > 1 + 1e-6 && Math.abs(cL.a - 1) < 1e-6 && Math.abs(cL.b) < 1e-6 && Math.abs(cR.a) < 1e-6) {
          if (Math.abs(cR.b - (pR.b * pL.a)) < 1e-6 || Math.abs(cR.b - (pR.b - pL.a)) < 1e-6 || Math.abs(cR.b - (pR.b + pL.a)) < 1e-6) {
            return { diag: 'diag_wrong_inverse', msg: 'Inverse operation check: divide both sides by the coefficient ' + pL.a + ' instead of multiplying or adding/subtracting.' };
          }
        }
        // 4) Sign error: solution or moved constant/coefficient has flipped sign
        var pSol = solveLinearValOffline(pEq), cSol = solveLinearValOffline(cEq);
        if (pSol !== null && cSol !== null && Math.abs(pSol) > 1e-6 && Math.abs(cSol + pSol) < 1e-6) {
          return { diag: 'diag_sign_error', msg: 'Sign check: your value has the opposite +/\u2212 sign — recheck signs when moving terms or dividing by a negative.' };
        }
        if ((Math.abs(cR.b + pR.b) < 1e-6 && Math.abs(pR.b) > 1e-6) || (Math.abs(cL.a + pL.a) < 1e-6 && Math.abs(pL.a) > 1e-6)) {
          return { diag: 'diag_sign_error', msg: 'Sign check: watch the +/\u2212 sign on constants and coefficients when moving across =.' };
        }
        return null;
      }

      function baseEquationFromItem() {
        if (item.eqSteps && item.eqSteps.equation) return String(item.eqSteps.equation);
        var pm = String(item.prompt || '');
        var em = /([-\u2212]?\d*\s*(?:\([^)]+\)|[a-z])[^.?!,;]*=\s*[^.?!,;]+)/i.exec(pm);
        return em ? em[1].trim() : '';
      }

      function evaluateScratchStep(stepRaw, prevLine) {
        var raw = String(stepRaw || '').trim();
        if (!raw) return { ok: false, msg: 'Enter an equation or expression step first.' };
        if (matchVal(raw, item.target, item.acceptedAnswers, item.answerKind || 'number')) {
          return { ok: true, msg: 'Equivalent step — matches the target value or form.' };
        }
        if (item.eqSteps && item.eqSteps.midDisplay && matchVal(raw, item.eqSteps.midDisplay, [item.eqSteps.midAnswer], 'equation')) {
          return { ok: true, msg: 'Equivalent intermediate equation step — keep solving.' };
        }
        if (raw.indexOf('=') >= 0) {
          var targetNum = parseNum(item.target);
          var solvedVal = solveLinearValOffline(raw);
          if (targetNum !== null && solvedVal !== null && Math.abs(solvedVal - targetNum) < 1e-6) {
            return { ok: true, msg: 'Equivalent equation step — both sides stay balanced. Keep isolating the variable.' };
          }
          if (item.eqSteps && item.eqSteps.equation && winRef && winRef.AlloPacketMathRender && typeof winRef.AlloPacketMathRender.areEquivalent === 'function') {
            try {
              if (winRef.AlloPacketMathRender.areEquivalent(raw, item.eqSteps.equation, 'equation')) {
                return { ok: true, msg: 'Equivalent equation step — both sides stay balanced.' };
              }
            } catch (_) {}
          }
          var cmpBase = prevLine || baseEquationFromItem();
          var coached = cmpBase ? diagnoseStepErrorLocal(cmpBase, raw) : null;
          if (coached) return { ok: false, diag: coached.diag, msg: coached.msg };
          return { ok: false, msg: 'Not equivalent yet — check that you applied the same operation to both sides.' };
        }
        var arithStep = evalSimpleArithOffline(raw);
        var tNum = parseNum(item.target);
        if (arithStep !== null && tNum !== null && Math.abs(arithStep - tNum) < 1e-6) {
          return { ok: true, msg: 'Equivalent intermediate calculation — keep simplifying.' };
        }
        return { ok: false, msg: 'Check signs, grouping, or operations — this step is not equivalent yet.' };
      }

      function addScratchRow() {
        if (scratchLineCount >= 8) return;
        scratchLineCount++;
        var lineN = scratchLineCount;
        var sInp = el('input', { type: 'text', class: 'ms-input', 'data-ms-scratch-input': String(lineN), 'aria-label': 'Step ' + lineN + ' expression or equation', placeholder: 'e.g. 2x = 12 or 24 - 18' });
        var sStat = el('p', { class: 'ms-scratch-status', role: 'status', 'aria-live': 'polite', hidden: '' });
        scratchInputList.push(sInp);
        var doCheck = function () {
          if (locked) return;
          ctx.support('scratchpad_step');
          var prevVal = '';
          for (var pi = lineN - 2; pi >= 0; pi--) {
            var cand = scratchInputList[pi] && String(scratchInputList[pi].value || '').trim();
            if (cand && cand.indexOf('=') >= 0) { prevVal = cand; break; }
          }
          var res = evaluateScratchStep(sInp.value, prevVal);
          sStat.textContent = res.msg;
          sStat.className = 'ms-scratch-status ' + (res.ok ? 'ms-scratch-ok' : 'ms-scratch-bad');
          if (res.diag) {
            sStat.setAttribute('data-ms-scratch-diag', res.diag);
            ctx.support(res.diag);
          } else {
            sStat.removeAttribute('data-ms-scratch-diag');
          }
          sStat.hidden = false;
        };
        var sBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-scratch-check': String(lineN), text: 'Check step', on: { click: doCheck } });
        sInp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); doCheck(); } });
        stepControls.push(sInp, sBtn);
        scratchRows.appendChild(el('div', { class: 'ms-scratch-row' }, [sInp, sBtn]));
        scratchRows.appendChild(sStat);
      }
      addScratchRow();
      var addLineBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-scratch-add': '1', text: '+ Add step line', on: { click: function () { if (!locked) addScratchRow(); } } });
      var clearStepsBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-scratch-clear': '1', text: 'Clear steps', on: { click: function () { if (locked) return; scratchRows.textContent = ''; scratchLineCount = 0; scratchInputList = []; addScratchRow(); } } });
      stepControls.push(addLineBtn, clearStepsBtn);
      scratchBody.appendChild(scratchRows);
      scratchBody.appendChild(el('div', { class: 'ms-widget-bar' }, [addLineBtn, clearStepsBtn]));
      scratchFold.appendChild(scratchBody);
      wrap.appendChild(scratchFold);

      // 2. Non-Spoiling Isomorphic Parallel Worked-Example Reveal + Strategy Hint
      var supportRow = [];
      if (item.hint) {
        hintBox = el('div', { class: 'ms-hint-box', id: 'ms-hint', hidden: '', text: item.hint });
        hintBtn = el('button', {
          type: 'button',
          class: 'ms-speak-btn',
          text: 'Show hint',
          'aria-expanded': 'false',
          'aria-controls': 'ms-hint',
          on: {
            click: function () {
              hintBox.hidden = !hintBox.hidden;
              hintBtn.setAttribute('aria-expanded', String(!hintBox.hidden));
              hintBtn.textContent = hintBox.hidden ? 'Show hint' : 'Hide hint';
              if (!hintBox.hidden) ctx.support('hint');
            },
          },
        });
        supportRow.push(hintBtn);
      }
      var workedPanel = null;
      if (item.parallelExample && item.parallelExample.problem) {
        var pe = item.parallelExample;
        workedPanel = el('div', { class: 'ms-worked-panel', id: 'ms-example', 'data-ms-worked-panel': '1', hidden: '' });
        workedPanel.appendChild(el('p', { class: 'ms-step-title', text: 'Example with different numbers' }));
        var peProb = el('p');
        appendMathText(peProb, pe.problem);
        workedPanel.appendChild(peProb);
        var peOl = el('ol', { class: 'ms-rescue-steps' });
        (pe.steps || []).forEach(function (st) {
          var li = el('li');
          appendMathText(li, st);
          peOl.appendChild(li);
        });
        workedPanel.appendChild(peOl);
        if (pe.tip) workedPanel.appendChild(el('p', { class: 'ms-widget-readout', text: 'Strategy note: ' + pe.tip }));
        var workedBtn = el('button', {
          type: 'button',
          class: 'ms-speak-btn',
          'data-ms-worked-toggle': '1',
          'aria-expanded': 'false',
          'aria-controls': 'ms-example',
          text: 'See an example',
          on: {
            click: function () {
              var openNow = workedPanel.hidden;
              workedPanel.hidden = !openNow;
              workedBtn.setAttribute('aria-expanded', openNow ? 'true' : 'false');
              workedBtn.textContent = openNow ? 'Hide example' : 'See an example';
              if (openNow) ctx.support('worked_example');
            },
          },
        });
        stepControls.push(workedBtn);
        supportRow.push(workedBtn);
      }
      if (supportRow.length) coaching.appendChild(el('div', { class: 'ms-widget-bar' }, supportRow));
      if (hintBox) coaching.appendChild(hintBox);
      if (workedPanel) coaching.appendChild(workedPanel);

      // 2a. Wave 16A: IES Worked-Example Fading (Item 1 Practice ONLY; strictly OFF in Check mode)
      if (item.fadedExample && Array.isArray(item.fadedExample.workedSteps) && item.fadedExample.workedSteps.length) {
        var fe = item.fadedExample;
        var fePassed = false;
        var feFold = el('details', { class: 'ms-faded-example', 'data-ms-faded-example': '1' });
        feFold.appendChild(el('summary', { text: 'Finish the last step of an example' }));
        var feBody = el('div', { class: 'ms-faded-body' });
        if (fe.problem) {
          var feProb = el('p', { class: 'ms-step-title' });
          feProb.appendChild(doc.createTextNode('Warm-up example: '));
          appendMathText(feProb, fe.problem);
          feBody.appendChild(feProb);
        }
        var feOl = el('ol', { class: 'ms-rescue-steps', 'data-ms-faded-steps': '1' });
        fe.workedSteps.forEach(function (st) {
          var li = el('li');
          appendMathText(li, st);
          feOl.appendChild(li);
        });
        feBody.appendChild(feOl);
        feBody.appendChild(el('p', { class: 'ms-widget-readout', text: fe.lastStepPrompt || 'Finish the final step of the warm-up example before solving your problem below.' }));
        var feRowKids = [];
        var feInp = null;
        if (fe.lastStepAnswer) {
          feInp = el('input', { type: 'text', class: 'ms-input', 'data-ms-faded-input': '1', 'aria-label': 'Finish the final step of the faded example', placeholder: 'Final step result' });
          feRowKids.push(feInp);
        }
        var feFb = el('p', { class: 'ms-ea-feedback', 'data-ms-faded-feedback': '1', role: 'status', 'aria-live': 'polite', hidden: '' });
        var checkFadedStep = function () {
          if (locked || fePassed) return;
          if (!fe.lastStepAnswer) {
            fePassed = true;
            feCheckBtn.disabled = true;
            ctx.support('faded_example_pass');
            feFb.textContent = 'Great warm-up! Now solve Problem 1 independently below.';
            feFb.hidden = false;
            return;
          }
          var val = String(feInp.value || '').trim();
          if (!val) {
            feFb.textContent = 'Enter your final-step answer first.';
            feFb.hidden = false;
            return;
          }
          if (matchVal(val, fe.lastStepAnswer, fe.acceptedAnswers || [], fe.answerKind || item.answerKind || 'number')) {
            fePassed = true;
            feInp.disabled = true;
            feCheckBtn.disabled = true;
            ctx.support('faded_example_pass');
            feFb.textContent = 'Nice work! ' + (fe.fullLastStep ? (fe.fullLastStep + ' ') : '') + 'Now solve Problem 1 independently below.';
            feFb.hidden = false;
          } else {
            feFb.textContent = fe.lastStepHint ? ('Try again: ' + fe.lastStepHint) : 'Check the worked steps above and try the final step once more.';
            feFb.hidden = false;
          }
        };
        var feCheckBtn = el('button', { type: 'button', class: 'ms-widget-btn', 'data-ms-faded-check': '1', text: fe.lastStepAnswer ? 'Check final step' : 'I finished the last step', on: { click: checkFadedStep } });
        if (feInp) {
          feInp.addEventListener('keydown', function (ev) { if (ev && ev.key === 'Enter') { ev.preventDefault(); checkFadedStep(); } });
          stepControls.push(feInp);
        }
        stepControls.push(feCheckBtn);
        feRowKids.push(feCheckBtn);
        feBody.appendChild(el('div', { class: 'ms-faded-row' }, feRowKids));
        feBody.appendChild(feFb);
        feFold.appendChild(feBody);
        wrap.appendChild(feFold);
      }

      // 2b. Wave 9: IES Worked-Example Error Analysis ("Spot the Mistake", Practice mode ONLY)
      if (item.errorAnalysis && Array.isArray(item.errorAnalysis.choices) && item.errorAnalysis.choices.length) {
        var ea = item.errorAnalysis;
        var eaPassed = false;
        var eaFold = el('details', { class: 'ms-error-analysis', 'data-ms-error-analysis': '1', 'data-ea-code': ea.code || '' });
        eaFold.appendChild(el('summary', { text: 'Spot the mistake' }));
        var eaBody = el('div', { class: 'ms-ea-body' });
        if (ea.title) eaBody.appendChild(el('p', { class: 'ms-step-title', text: ea.title }));
        var eaWorkP = el('p', { class: 'ms-ea-work', 'data-ea-work': '1' });
        appendMathText(eaWorkP, ea.sampleWork || '');
        eaBody.appendChild(eaWorkP);
        eaBody.appendChild(el('p', { class: 'ms-widget-readout', text: ea.question || 'Which step has the mistake?' }));
        var eaFb = el('p', { class: 'ms-ea-feedback', 'data-ea-feedback': '1', role: 'status', 'aria-live': 'polite', hidden: '' });
        var eaBtnList = [];
        var eaChoicesBox = el('div', { class: 'ms-choices', role: 'group', 'aria-label': 'Spot the mistake choices' });
        ea.choices.forEach(function (ch, cIdx) {
          var eb = el('button', {
            type: 'button',
            class: 'ms-choice',
            'data-ea-choice': String(cIdx),
            'data-ea-correct': ch.correct ? '1' : '0',
            text: ch.label || '',
            on: {
              click: function () {
                if (locked || eaPassed) return;
                if (ch.correct) {
                  eaPassed = true;
                  eb.className = 'ms-choice is-right';
                  eaBtnList.forEach(function (b) { b.disabled = true; });
                  ctx.support('error_analysis_pass');
                  eaFb.textContent = (ch.feedback ? ch.feedback + ' ' : '') + (ea.correction ? ('Correction: ' + ea.correction) : '');
                  eaFb.hidden = false;
                } else {
                  eb.className = 'ms-choice is-wrong';
                  eaFb.textContent = ch.feedback || 'Look closely at how each step changed the problem.';
                  eaFb.hidden = false;
                }
              },
            },
          });
          eaBtnList.push(eb);
          stepControls.push(eb);
          eaChoicesBox.appendChild(eb);
        });
        eaBody.appendChild(eaChoicesBox);
        eaBody.appendChild(eaFb);
        eaFold.appendChild(eaBody);
        wrap.appendChild(eaFold);
      }

      // 3. 14-Language Student Math Glossary Drawer (Practice mode only)
      var glossaryEntries = (ctx.lesson && Array.isArray(ctx.lesson.mathGlossary) && ctx.lesson.mathGlossary.length)
        ? ctx.lesson.mathGlossary
        : (Array.isArray(item.mathGlossary) ? item.mathGlossary : []);
      if (glossaryEntries.length) {
        var glossFold = el('details', { class: 'ms-glossary-drawer', 'data-ms-glossary-drawer': '1' });
        glossFold.appendChild(el('summary', { text: 'Math glossary (' + glossaryEntries.length + ' key terms)' }));
        var gList = el('ul', { class: 'ms-gloss-list' });
        glossaryEntries.forEach(function (entry) {
          var li = el('li', { class: 'ms-gloss-item' });
          var hearTermBtn = el('button', {
            type: 'button', class: 'ms-widget-btn', 'aria-label': 'Hear math term ' + entry.term, text: 'Hear term',
            on: { click: function () { speakPrompt(entry.term + '. ' + (entry.definition || ''), hearTermBtn); } },
          });
          li.appendChild(el('div', { class: 'ms-gloss-head' }, [el('strong', { text: entry.term }), hearTermBtn]));
          if (entry.definition) li.appendChild(el('span', { text: entry.definition }));
          var trans = entry.translations && typeof entry.translations === 'object' ? entry.translations : {};
          Object.keys(trans).forEach(function (lc) {
            var isRtl = lc === 'ar' || lc === 'fa' || lc === 'ps';
            var tSpan = el('span', { class: 'ms-gloss-trans', lang: lc, text: lc.toUpperCase() + ': ' + trans[lc] });
            if (isRtl) tSpan.setAttribute('dir', 'rtl');
            li.appendChild(tSpan);
          });
          gList.appendChild(li);
        });
        glossFold.appendChild(gList);
        wrap.appendChild(glossFold);
      }
    }

    function openAdaptiveRescue() {
      if (isCheck || rescueOpen || rescueDone || !item.rescue) return;
      rescueOpen = true;
      ctx.support('step_down_rescue');
      rescueHost.textContent = '';
      rescueHost.hidden = false;

      var r = item.rescue;
      var firstStep = el('h3', { class: 'ms-rescue-head', tabindex: '-1', text: '1 of 3 · Look at the steps' });
      rescueHost.appendChild(firstStep);
      if (r.modelProblem) rescueHost.appendChild(el('p', { text: r.modelProblem }));
      var ol = el('ol', { class: 'ms-rescue-steps' });
      (r.workedSteps || []).forEach(function (st) { ol.appendChild(el('li', { text: st })); });
      rescueHost.appendChild(ol);

      // Stage 2: Guided 1-Step Micro-Check
      var mcBox = el('div', { 'data-rescue-stage': '2' });
      mcBox.appendChild(el('h3', { class: 'ms-rescue-head', text: '2 of 3 · Try one step' }));
      mcBox.appendChild(el('p', { text: String(r.microCheck.prompt).replace(/^Quick step check:\s*/i, '') }));
      var mcNote = el('p', { class: 'ms-diag-note', role: 'status', hidden: '' });
      var mcBtns = [];
      var trBox = el('div', { 'data-rescue-stage': '3', hidden: '' });

      var mcList = el('div', { class: 'ms-choices' });
      (r.microCheck.choices || []).forEach(function (ch) {
        var mb = el('button', {
          type: 'button',
          class: 'ms-choice',
          text: ch,
          on: {
            click: function () {
              if (locked || ctx.isDone()) return;
              if (ch === r.microCheck.answer) {
                mb.className = 'ms-choice is-right';
                mcBtns.forEach(function (x) { x.disabled = true; });
                mcNote.hidden = true;
                ctx.support('guided_rescue_pass');
                trBox.hidden = false;
                if (trInput && typeof trInput.focus === 'function') trInput.focus();
              } else {
                mb.className = 'ms-choice is-wrong';
                mcNote.textContent = r.microCheck.feedback || 'Check the worked model above and try again.';
                mcNote.hidden = false;
              }
            },
          },
        });
        mcBtns.push(mb);
        stepControls.push(mb);
        mcList.appendChild(mb);
      });
      mcBox.appendChild(mcList);
      mcBox.appendChild(mcNote);
      rescueHost.appendChild(mcBox);

      // Stage 3: Fresh Parametric Isomorphic Transfer Reset (new numbers!)
      trBox.appendChild(el('h3', { class: 'ms-rescue-head', text: '3 of 3 · Try a new problem' }));
      var trPromptP = el('p', { class: 'ms-prompt', id: 'ms-new-prompt', 'data-rescue-transfer-prompt': '1' });
      appendMathText(trPromptP, String(r.transfer.prompt).replace(/^Transfer check:\s*/i, ''));
      trBox.appendChild(trPromptP);
      var trInput = el('input', { type: 'text', class: 'ms-input', 'data-rescue-transfer-input': '1', 'aria-label': 'Answer to the new problem', 'aria-describedby': 'ms-new-prompt', placeholder: 'Your answer' });
      var trNote = el('p', { class: 'ms-diag-note', role: 'status', hidden: '' });
      var trSubmit = el('button', {
        type: 'button',
        class: 'primary',
        'data-rescue-transfer-submit': '1',
        text: 'Check this answer',
        on: {
          click: function () {
            if (locked || rescueDone || ctx.isDone()) return;
            if (!String(trInput.value || '').trim()) {
              trNote.textContent = 'Type an answer for the new problem.';
              trNote.hidden = false;
              trInput.focus();
              return;
            }
            if (matchVal(trInput.value, r.transfer.target, [], r.transfer.answerKind || 'number')) {
              rescueDone = true;
              trInput.disabled = true;
              trSubmit.disabled = true;
              ctx.support('rescue_transfer_pass');
              // Only answers to the original problem belong in its scored response history.
              rescueHost.hidden = true;
              diagBox.textContent = 'You solved the new problem. Now try the original one again.';
              diagBox.hidden = false;
              ansInput.focus();
              ansInput.select();
              if (typeof promptP.scrollIntoView === 'function') promptP.scrollIntoView({ block: 'start' });
            } else {
              trNote.textContent = (r.transfer.steps && r.transfer.steps[0]) ? ('Hint: ' + r.transfer.steps[0]) : 'Check your steps and try again.';
              trNote.hidden = false;
              trInput.focus();
              trInput.select();
            }
          },
        },
      });
      trInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); trSubmit.click(); }
      });
      stepControls.push(trInput, trSubmit);
      trBox.appendChild(el('div', { class: 'ms-input-row' }, [trInput, trSubmit]));
      trBox.appendChild(trNote);
      rescueHost.appendChild(trBox);
      firstStep.focus();
    }

    function diagnoseWrong(rawVal) {
      var norm = normAlg(rawVal);
      if (item.kind === 'area_box' && item.areaBox && areaBoxInp2) {
        if (normAlg(areaBoxInp2.value) === normAlg(item.areaBox.forgotBox2)) {
          showDiag('diag_distribute_second_term', 'Remember to multiply ' + item.areaBox.outer + ' by ' + item.areaBox.top2 + ' in Box 2.');
          return;
        }
      }
      if (item.kind === 'inequality_ray' && item.ray && rayState && item.ray.dividesNegative) {
        if (rayState.dir !== item.ray.dir && rayState.val === item.ray.boundary) {
          showDiag('diag_inequality_flip_sign', 'Dividing by a negative number flips the inequality direction.');
          return;
        }
      }
      var checks = Array.isArray(item.diagChecks) ? item.diagChecks : [];
      for (var i = 0; i < checks.length; i++) {
        if (matchVal(norm, checks[i].value, [], item.answerKind || 'number')) {
          showDiag(checks[i].code, checks[i].feedback);
          return;
        }
      }
    }

    function checkSubmission() {
      if (locked || ctx.isDone()) return;
      var raw = String(ansInput.value || '').trim();
      if (!raw) {
        diagBox.id = 'ms-answer-note';
        diagBox.textContent = 'Type your answer before you submit it.';
        diagBox.hidden = false;
        ansInput.setAttribute('aria-invalid', 'true');
        ansInput.setAttribute('aria-describedby', diagBox.id);
        ansInput.focus();
        return;
      }
      clearEmptyAnswer();
      if (isCheck) {
        lockAll();
        ctx.answer(raw);
        return;
      }
      var isRight = matchVal(raw, item.target, item.acceptedAnswers, item.answerKind || 'number');
      var wRefForm = (ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView) || (typeof window !== 'undefined' ? window : null);
      var mrForm = (wRefForm && wRefForm.AlloPacketMathRender) || (typeof globalThis !== 'undefined' ? globalThis.AlloPacketMathRender : null);
      var formMismatch = (mrForm && typeof mrForm.checkAnswerFormMismatch === 'function')
        ? mrForm.checkAnswerFormMismatch(raw, item.target, item.prompt)
        : null;
      if (formMismatch && formMismatch.mismatch) {
        diagBox.textContent = formMismatch.message || 'Equivalent value \u2014 simplify to lowest terms!';
        diagBox.hidden = false;
        if (typeof ctx.announce === 'function') ctx.announce(diagBox.textContent);
        if (typeof ansInput.select === 'function') ansInput.select();
        if (typeof ansInput.focus === 'function') ansInput.focus();
        return;
      }
      var rayNotPlotted = false;
      if (isRight && item.kind === 'inequality_ray' && item.ray && rayState) {
        if (rayState.circle !== item.ray.circle || rayState.dir !== item.ray.dir || Number(rayState.val) !== Number(item.ray.boundary)) {
          isRight = false;
          rayNotPlotted = true;
        }
      }
      if (!isRight) {
        missCount += 1;
        diagBox.hidden = true;
        if (rayNotPlotted) {
          diagBox.textContent = 'Your inequality text is right, but plot the matching ray on the number line too (set the boundary value, open/closed circle, and left/right arrow).';
          diagBox.hidden = false;
          if (typeof ctx.announce === 'function') ctx.announce(diagBox.textContent);
        } else {
          diagnoseWrong(raw);
          if (!stepGateComplete && diagBox.hidden && (item.kind === 'order_ops' || item.kind === 'equation_steps')) {
            diagBox.textContent = 'Try Step 1 and Step 2 above to check your first move before entering the final value.';
            diagBox.hidden = false;
          }
        }
      }
      if (isRight) {
        lockAll();
        diagBox.hidden = true;
        if ((item.kind === 'order_ops' || item.kind === 'equation_steps') && stepGateComplete && typeof ctx.support === 'function') {
          ctx.support('step_scaffold_completed');
        }
        var extraCheck = (item.eqSteps && item.eqSteps.checkTemplate)
          ? (' Check: ' + item.eqSteps.checkTemplate.replace(/\{x\}/g, String(item.target)) + '.')
          : '';
        ctx.answer(raw, true, { correctText: 'Correct (' + item.target + ').' + extraCheck });
        return;
      }
      // Record the second attempt before offering guided practice. Keep retry feedback by the field.
      var retryText = !diagBox.hidden ? diagBox.textContent : item.hint
        ? 'Try again. You can use a hint below.' : 'Check your steps and try again.';
      var outcome = ctx.answer(raw, false, {
        retryText: retryText,
        missedText: 'The answer is ' + item.target + '. Review the steps and continue.',
      });
      if (outcome === 'missed') {
        diagBox.hidden = true;
        lockAll();
        return;
      }
      if (typeof ctx.feedback === 'function') ctx.feedback('');
      if (missCount >= 2 && item.rescue && !rescueOpen) {
        openAdaptiveRescue();
      } else {
        diagBox.textContent = retryText;
        diagBox.hidden = false;
        ansInput.focus();
        ansInput.select();
      }
    }

    submitBtn.addEventListener('click', checkSubmission);
    ansInput.addEventListener('keydown', function (ev) {
      if (ev && ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
        ev.preventDefault();
        checkSubmission();
      }
    });

    ctx.root.appendChild(wrap);
    var lockAll = function () {
      locked = true;
      wrap.setAttribute('data-ms-finished', '1');
      ansInput.disabled = true;
      submitBtn.disabled = true;
      if (hintBtn) hintBtn.disabled = true;
      stepControls.forEach(function (c) { c.disabled = true; });
    };
    return {
      stop: function (lock) { if (lock !== false) lockAll(); },
      reveal: lockAll,
    };
  }

  function prepareSecondaryMathCheck(raw) {
    var target = String(raw && (raw.target || raw.answer) || '').trim();
    var prompt = String(raw && raw.prompt || '').trim();
    if (!target || !prompt) return { missing: ['target', 'prompt'] };
    var cleanKind = raw.kind === 'order_ops' || raw.kind === 'equation_steps' || raw.kind === 'area_box' || raw.kind === 'inequality_ray'
      ? 'constructed'
      : (raw.kind || 'constructed');
    var out = {
      word: raw.word || raw.id || 'item',
      unitTitle: raw.unitTitle || 'Secondary Math Check',
      kind: cleanKind,
      prompt: prompt,
      answerKind: raw.answerKind || 'number',
      checkMode: true,
      answer: target,
    };
    if (Array.isArray(raw.acceptedAnswers) && raw.acceptedAnswers.length) out.acceptedAnswers = raw.acceptedAnswers.slice();
    if (raw.spokenPrompt) out.spokenPrompt = raw.spokenPrompt;
    if (raw.nl && cleanKind === 'number_line_signed') out.nl = raw.nl;
    if (raw.table && cleanKind === 'ratio_table') out.table = raw.table;
    if (raw.graph && cleanKind === 'slope_triangle') out.graph = raw.graph;
    if (raw.geo && cleanKind === 'geometry_visual') out.geo = raw.geo;
    if (raw.hsVisual && raw.hsVisual.kind) out.hsVisual = raw.hsVisual;
    if (raw.plot && cleanKind === 'data_plot') out.plot = raw.plot;
    if (raw.kind === 'performance_task' && raw.perfTask && Array.isArray(raw.perfTask.parts)) {
      out.kind = 'performance_task';
      out.perfTask = {
        id: raw.perfTask.id || '',
        key: raw.perfTask.key || '',
        title: raw.perfTask.title || '',
        scenario: raw.perfTask.scenario || '',
        parts: raw.perfTask.parts.map(function (p) {
          return { part: p.part, role: p.role, prompt: p.prompt, answerKind: p.answerKind || 'number', placeholder: p.placeholder || '' };
        }),
      };
      out.perfAnswerSpecs = raw.perfTask.parts.map(function (p) {
        return { answerKind: p.answerKind || 'number', acceptedAnswers: Array.isArray(p.acceptedAnswers) ? p.acceptedAnswers.slice() : [] };
      });
    }
    return { item: out };
  }

  function scoreSecondaryMathCheck(response, answer, item) {
    if (item && item.kind === 'performance_task') {
      var splitParts = function (txt) {
        var segs = String(txt == null ? '' : txt).split('|');
        return segs.map(function (seg) { return seg.replace(/^\s*[ABC]\s*:\s*/i, '').trim(); });
      };
      var rParts = splitParts(response);
      var aParts = splitParts(answer);
      if (rParts.length !== 3 || aParts.length !== 3) return false;
      var specs = Array.isArray(item.perfAnswerSpecs) ? item.perfAnswerSpecs : [];
      for (var pi = 0; pi < 3; pi++) {
        var sp = specs[pi] || {};
        if (!scoreSecondaryMathCheck(rParts[pi], aParts[pi], { answerKind: sp.answerKind || 'number', acceptedAnswers: sp.acceptedAnswers || [] })) {
          return false;
        }
      }
      return true;
    }
    var parseN = function (raw) {
      var s = String(raw == null ? '' : raw).trim()
        .replace(/\u2212|\u2013|\u2014/g, '-')
        .replace(/^\$\s*/, '').replace(/\s*%$/, '').replace(/\s*\u00b0$/, '').replace(/,/g, '').replace(/\s+/g, ' ').trim();
      if (!s) return null;
      var mx = /^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
      if (mx) {
        var md = Number(mx[3]);
        return md ? ((s.charAt(0) === '-' ? -1 : 1) * (Math.abs(Number(mx[1])) + Number(mx[2]) / md)) : null;
      }
      var fr = /^(-?\d+)\s*\/\s*(-?\d+)$/.exec(s);
      if (fr) {
        var fd = Number(fr[2]);
        return fd ? (Number(fr[1]) / fd) : null;
      }
      if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(s)) {
        var n = Number(s);
        return isFinite(n) ? n : null;
      }
      return null;
    };
    var normA = function (raw) {
      return String(raw == null ? '' : raw).toLowerCase()
        .replace(/\u2212|\u2013|\u2014/g, '-')
        .replace(/\u2264/g, '<=').replace(/\u2265/g, '>=').replace(/\u2260/g, '!=')
        .replace(/\u00d7|\u00b7/g, '*').replace(/\u00f7/g, '/').replace(/\s+/g, '').trim();
    };
    var aN = normA(response);
    if (!aN) return false;
    var aStrip = aN.replace(/^[a-z]=/, '');
    var aPct = /%\s*$/.test(String(response == null ? '' : response));
    var kind = item && item.answerKind ? item.answerKind : 'number';
    var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender && typeof window.AlloPacketMathRender.areEquivalent === 'function')
      ? window.AlloPacketMathRender
      : ((typeof globalThis !== 'undefined' && globalThis.AlloPacketMathRender && typeof globalThis.AlloPacketMathRender.areEquivalent === 'function') ? globalThis.AlloPacketMathRender : null);
    var candidates = [answer].concat(item && Array.isArray(item.acceptedAnswers) ? item.acceptedAnswers : []);
    for (var ci = 0; ci < candidates.length; ci++) {
      var cand = candidates[ci];
      var eN = normA(cand);
      if (!eN) continue;
      if (mr) {
        try { if (mr.areEquivalent(response, cand, kind || 'auto')) return true; } catch (_) {}
      }
      if (kind === 'scientific') {
        var sciPat = /(?:\*|x|\u00d7)\s*10\s*\^|e[+-]?\d+/i;
        if (!sciPat.test(String(response == null ? '' : response))) continue;
      }
      if (aN === eN || (aStrip && aStrip === eN)) return true;
      var aNoPar = aN.replace(/^\(|\)$/g, '');
      var eNoPar = eN.replace(/^\(|\)$/g, '');
      if (kind !== 'scientific' && kind !== 'point' && kind !== 'ordered_pair' && kind !== 'solution_set' && kind !== 'compound_inequality') {
        if (aNoPar && aNoPar === eNoPar) return true;
        if (aNoPar.indexOf(',') > 0 && eNoPar.indexOf(',') > 0 && aN.charAt(0) !== '(' && eN.charAt(0) !== '(') {
          var aNums = aNoPar.split(',').map(parseN);
          var eNums = eNoPar.split(',').map(parseN);
          if (aNums.length === eNums.length && aNums.every(function (v) { return v !== null; }) && eNums.every(function (v) { return v !== null; })) {
            aNums.sort(function (x, y) { return x - y; });
            eNums.sort(function (x, y) { return x - y; });
            if (aNums.every(function (v, idx) { return Math.abs(v - eNums[idx]) < 1e-6; })) return true;
          }
        }
        var ePct = /%\s*$/.test(String(cand == null ? '' : cand));
        var av = parseN(response);
        var ev = parseN(cand);
        if (av !== null && ev !== null && aPct === ePct && Math.abs(av - ev) < 1e-6) return true;
        var asv = parseN(aStrip);
        if (asv !== null && ev !== null && aPct === ePct && Math.abs(asv - ev) < 1e-6) return true;
      }
      if (kind === 'expression' || kind === 'equation') {
        var canon = function (ex) {
          var ps = normA(ex).replace(/\+-/g, '-').split(/(?=[+-])/).filter(Boolean).map(function (t) { return t.charAt(0) === '+' ? t.slice(1) : t; });
          ps.sort();
          return ps.join('+');
        };
        if (aN.indexOf('=') >= 0 && eN.indexOf('=') >= 0) {
          var ap = aN.split('=');
          var ep = eN.split('=');
          if (ap.length === 2 && ep.length === 2 && ((canon(ap[0]) === canon(ep[0]) && canon(ap[1]) === canon(ep[1])) || (canon(ap[0]) === canon(ep[1]) && canon(ap[1]) === canon(ep[0])))) return true;
        } else if (canon(aN) === canon(eN)) return true;
      }
      if (kind === 'inequality') {
        var flip = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
        var am = /^([a-z0-9.-]+)(<=|>=|<|>)([a-z0-9.-]+)$/.exec(aN);
        var em = /^([a-z0-9.-]+)(<=|>=|<|>)([a-z0-9.-]+)$/.exec(eN);
        if (am && em && am[1] === em[3] && am[3] === em[1] && flip[am[2]] === em[2]) return true;
      }
    }
    return false;
  }

  var ADAPTERS = {
    math_sec_rational: {
      title: 'Rational Numbers & Integer Operations',
      labels: { math_sec_rational_title: 'Rational Numbers & Integers' },
      render: renderSecondaryMathItem,
      prepare: prepareSecondaryMathCheck,
      score: scoreSecondaryMathCheck,
    },
    math_sec_algebra: {
      title: 'Proportional Reasoning, Expressions & Equations',
      labels: { math_sec_algebra_title: 'Proportions & Algebra' },
      render: renderSecondaryMathItem,
      prepare: prepareSecondaryMathCheck,
      score: scoreSecondaryMathCheck,
    },
    math_sec_geometry: {
      title: 'Linear Relationships, Geometry & Data Reasoning',
      labels: { math_sec_geometry_title: 'Linear, Geometry & Data' },
      render: renderSecondaryMathItem,
      prepare: prepareSecondaryMathCheck,
      score: scoreSecondaryMathCheck,
    },
  };

  function unitById(id) {
    var key = String(id || '').trim();
    for (var i = 0; i < UNITS.length; i++) {
      if (UNITS[i].id === key) return UNITS[i];
    }
    return null;
  }

  function unitsForStrand(strandId) {
    var key = String(strandId || '').trim().toLowerCase();
    return UNITS.filter(function (u) { return !key || u.strand === key; });
  }

  function allBuiltInPrompts() {
    var seen = Object.create(null);
    var out = [];
    UNITS.forEach(function (u) {
      (u.items || []).forEach(function (it) {
        var p = str(it.prompt, 260);
        if (p && !seen[p]) { seen[p] = true; out.push(p); }
      });
    });
    out.sort();
    return out;
  }

  function withSpeechManifest(html) {
    if (typeof html !== 'string' || html.indexOf('speechSynthesis') < 0) return html;
    var tag = '<script type="application/json" id="packet-manifest">';
    var start = html.indexOf(tag);
    if (start < 0) return html;
    var bodyStart = start + tag.length;
    var end = html.indexOf('</script>', bodyStart);
    if (end < 0) return html;
    try {
      var obj = JSON.parse(html.slice(bodyStart, end), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return html;
      if (!obj.speech) {
        obj.speech = {
          engine: 'speechSynthesis',
          localOnly: true,
          when: 'only when the learner presses Read aloud',
        };
      }
      var json = JSON.stringify(obj)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      return html.slice(0, bodyStart) + json + html.slice(end);
    } catch (_) {
      return html;
    }
  }

  function resolveLoader(opts) {
    if (opts && opts.loader && typeof opts.loader.buildHtml === 'function') return opts.loader;
    if (root && root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') return root.AlloWordSoundsTakeHome;
    throw new Error('AlloPacketMathSecondary requires AlloWordSoundsTakeHome.buildHtml');
  }

  function buildLesson(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var isCheck = opts.mode === 'probe' || opts.mode === 'check';
    var unit = opts.unitId ? unitById(opts.unitId) : null;
    var customParsed = opts.customText ? parseCustomProblemSet(opts.customText, opts.strand || (unit && unit.strand) || 'algebra') : null;
    var customItems = (customParsed && customParsed.items.length) ? customParsed.items : (Array.isArray(opts.customItems) ? opts.customItems : null);

    var strandKey = (opts.strand && STRANDS[opts.strand])
      ? opts.strand
      : ((unit && unit.strand) || (customItems && customItems[0] && customItems[0].strand) || 'algebra');
    var strandMeta = STRANDS[strandKey] || STRANDS.algebra;
    if (!unit && !customItems) unit = unitsForStrand(strandKey)[0] || UNITS[0];

    var formCode = String(opts.form || 'A').trim().toUpperCase() === 'B' ? 'B' : 'A';
    var formBUnit = (unit && formCode === 'B' && FORM_B_UNITS[unit.id]) ? FORM_B_UNITS[unit.id] : null;
    var rawItems = customItems ? clone(customItems) : clone((formBUnit && formBUnit.items) || (unit && unit.items) || []);
    var maxN = opts.maxItems > 0 ? Math.min(rawItems.length, Math.floor(Number(opts.maxItems))) : rawItems.length;
    var baseTitle = str(opts.title || (customItems ? 'Tier 1 Custom Math Practice' : (unit && unit.title) || strandMeta.label), 72);
    var title = (formCode === 'B' && !/form\s*b/i.test(baseTitle)) ? str(baseTitle + ' (Form B)', 80) : str(baseTitle, 80);
    var activeWorkedModel = (formBUnit && formBUnit.workedModel) || (unit && unit.workedModel) || null;
    var sbRef = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var homeLangs = Array.isArray(opts.homeLanguages) ? opts.homeLanguages.slice() : [];
    var sharedGlossary = isCheck ? null : buildSecondaryGlossaryEntries(homeLangs, sbRef);

    var items = rawItems.slice(0, maxN).map(function (it, idx) {
      var clean = clone(it);
      clean.unitTitle = title;
      clean.checkMode = isCheck;
      clean.maxAttempts = isCheck ? 1 : 4;
      if (isCheck) {
        delete clean.hint;
        delete clean.rescue;
        delete clean.workedExample;
        delete clean.parallelExample;
        delete clean.fadedExample;
        delete clean.solutionSteps;
        delete clean.mathGlossary;
        delete clean.errorAnalysis;
      } else {
        if (sharedGlossary && sharedGlossary.length) clean.mathGlossary = sharedGlossary;
        clean.errorAnalysis = errorAnalysisForItem(clean, unit ? unit.id : '', strandKey);
        var tplKey = (unit && unit.transferTemplate) || (strandKey === 'rational' ? 'order_ops' : (strandKey === 'geometry' ? 'slope_tri' : 'eq_two_step'));
        var transfer = generateTransferProblem(tplKey, clean, (opts.seed || 'w4') + ':' + formCode + ':' + idx);
        // Non-spoiling isomorphic worked example (strictly disjoint numbers from the active item!)
        var parEx = null;
        if (activeWorkedModel && activeWorkedModel.problem && String(activeWorkedModel.problem).trim() !== String(clean.prompt || '').trim()) {
          parEx = {
            heading: activeWorkedModel.heading || 'Parallel Worked Example (Different Numbers)',
            problem: activeWorkedModel.problem,
            steps: Array.isArray(activeWorkedModel.steps) ? activeWorkedModel.steps.slice() : [],
            tip: activeWorkedModel.tip || '',
          };
        } else {
          var iso = generateTransferProblem(tplKey, clean, 'worked:' + formCode + ':' + idx);
          parEx = {
            heading: 'Parallel Worked Example (Different Numbers)',
            problem: iso.prompt,
            steps: Array.isArray(iso.steps) && iso.steps.length ? iso.steps.slice() : ['Follow each step carefully to reach ' + iso.target + '.'],
            tip: 'Use the exact same structure with your problem numbers above.',
          };
        }
        clean.parallelExample = parEx;
        // Wave 16A: IES Worked-Example Fading on Item 1 ONLY (fades away automatically on Items 2-3; never in Check mode)
        if (idx === 0) {
          var fadeSrc = generateTransferProblem(tplKey, clean, 'faded:' + formCode + ':' + (unit ? unit.id : strandKey));
          var fadeStepsRaw = (fadeSrc && Array.isArray(fadeSrc.steps) && fadeSrc.steps.length >= 2)
            ? fadeSrc.steps.slice(0, fadeSrc.steps.length - 1)
            : (Array.isArray(parEx.steps) && parEx.steps.length >= 2
              ? parEx.steps.slice(0, parEx.steps.length - 1)
              : (Array.isArray(parEx.steps) && parEx.steps.length ? [parEx.steps[0]] : ['Set up the equation or expression using the same strategy as the worked model.']));
          var fadeAns = (fadeSrc && fadeSrc.target != null && String(fadeSrc.target).trim()) ? String(fadeSrc.target).trim() : '';
          var fadeFullLast = (fadeSrc && Array.isArray(fadeSrc.steps) && fadeSrc.steps.length) ? fadeSrc.steps[fadeSrc.steps.length - 1] : '';
          clean.fadedExample = {
            heading: 'Faded Example (Finish the Last Step)',
            problem: (fadeSrc && fadeSrc.prompt) ? String(fadeSrc.prompt).replace(/^Transfer check:\s*/i, '') : parEx.problem,
            workedSteps: fadeStepsRaw,
            lastStepPrompt: fadeAns
              ? 'Finish the last step: enter the final result of the warm-up example above.'
              : 'Finish the last step on your own, then check off to solve Problem 1.',
            lastStepAnswer: fadeAns,
            answerKind: (fadeSrc && fadeSrc.answerKind) || clean.answerKind || 'number',
            lastStepHint: parEx.tip || '',
            fullLastStep: fadeFullLast,
          };
        } else {
          delete clean.fadedExample;
        }
        clean.rescue = {
          modelProblem: (activeWorkedModel && activeWorkedModel.problem) || parEx.problem,
          workedSteps: (activeWorkedModel && activeWorkedModel.steps) || parEx.steps || ['Review each step carefully.'],
          microCheck: (unit && unit.microCheck) || {
            prompt: 'Quick step check: Ready to try a fresh problem with new numbers?',
            choices: ['Yes, show the fresh transfer problem', 'Review the worked steps again'],
            answer: 'Yes, show the fresh transfer problem',
            feedback: 'Take your time reviewing the worked steps, then tap Yes when ready.',
          },
          transfer: transfer,
        };
      }
      return clean;
    });

    if (opts.includePerformanceTask === true) {
      var perf = performanceTaskForUnit(unit ? unit.id : '', strandKey);
      if (perf && Array.isArray(perf.parts) && perf.parts.length === 3) {
        var perfItem = {
          id: perf.id,
          word: perf.id,
          kind: 'performance_task',
          unitTitle: title,
          prompt: perf.title,
          target: 'A: ' + perf.parts[0].target + ' | B: ' + perf.parts[1].target + ' | C: ' + perf.parts[2].target,
          answerKind: 'performance_task',
          checkMode: isCheck,
          maxAttempts: isCheck ? 1 : 4,
          perfTask: perf,
        };
        if (perf.hsVisual) perfItem.hsVisual = clone(perf.hsVisual);
        if (!isCheck) {
          perfItem.solutionSteps = Array.isArray(perf.solutionSteps) ? perf.solutionSteps.slice() : [];
        }
        items.push(perfItem);
      }
    }

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: 'sec-math-' + slug((unit && unit.id) || baseTitle, 28) + (formCode === 'B' ? '-form-b' : ''),
      revision: 'sm' + fnv1a(title + ':' + formCode + ':' + items.length + ':' + (isCheck ? 'chk' : 'prac')),
      title: title,
      mode: isCheck ? 'probe' : 'practice',
      measure: isCheck ? MEASURE : undefined,
      form: formCode,
      learner: str(opts.learner || opts.codeName || '', 40) || undefined,
      mathGlossary: isCheck ? undefined : buildSecondaryGlossaryEntries(homeLangs, sbRef),
      blocks: [
        { activity: strandMeta.activity, title: title, items: items },
      ],
      meta: {
        kind: 'math_secondary',
        strand: strandKey,
        unitId: unit ? unit.id : 'custom',
        form: formCode,
        version: VERSION,
      },
    };
    if (!lesson.learner) delete lesson.learner;
    if (!lesson.measure) delete lesson.measure;
    if (!lesson.mathGlossary) delete lesson.mathGlossary;
    return lesson;
  }

  function buildHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = resolveLoader(opts);
    var lesson = opts.lesson || buildLesson(opts);
    var isCheck = lesson.mode === 'probe';
    var actId = (lesson.blocks && lesson.blocks[0] && lesson.blocks[0].activity) || 'math_sec_algebra';
    var sb = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var homeLangs = Array.isArray(opts.homeLanguages) ? opts.homeLanguages.slice() : [];
    var gloss = isCheck ? undefined : opts.bilingualGlossary;
    if (!isCheck && !gloss && homeLangs.length && sb && typeof sb.getMathGlossary === 'function') {
      var autoRaw = sb.getMathGlossary('secondary', homeLangs);
      var autoG = (autoRaw && autoRaw.glossary && typeof autoRaw.glossary === 'object') ? autoRaw.glossary : autoRaw;
      if (autoG && Object.keys(autoG).length) gloss = autoG;
    }
    var extraAdapters = {};
    extraAdapters[actId] = ADAPTERS[actId] || ADAPTERS.math_sec_algebra;
    var audioStore = opts.readAloudClips || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || undefined;
    var mathRender = opts.mathRender || (root && root.AlloPacketMathRender) || null;
    if (lesson && Array.isArray(lesson.blocks) && (mathRender || (audioStore && audioStore.spoken))) {
      var spLang = homeLangs.length === 1 ? homeLangs[0] : 'en';
      var clipKeyFn = loader && typeof loader.readAloudClipKey === 'function' ? loader.readAloudClipKey : null;
      lesson = clone(lesson);
      lesson.blocks.forEach(function (blk) {
        (blk.items || []).forEach(function (it) {
          if (it && it.prompt && !it.spokenPrompt) {
            if (spLang === 'en' && audioStore && audioStore.spoken && clipKeyFn) {
              var k = clipKeyFn(it.prompt);
              if (k && audioStore.spoken[k]) { it.spokenPrompt = audioStore.spoken[k]; return; }
            }
            if (mathRender && typeof mathRender.toSpokenMath === 'function') {
              try { it.spokenPrompt = mathRender.toSpokenMath(it.prompt, spLang, sb); } catch (_) {}
            }
          }
        });
      });
    }
    var mathRenderCss = (mathRender && typeof mathRender.MATH_RENDER_CSS === 'string')
      ? ('\n' + mathRender.MATH_RENDER_CSS)
      : '';
    if (mathRender && typeof mathRender.embedSource === 'function' && extraAdapters[actId] && typeof extraAdapters[actId].render === 'function') {
      var embedLang = homeLangs.length === 1 ? homeLangs[0] : 'en';
      var spokenOps = null;
      if (embedLang && embedLang !== 'en' && sb && typeof sb.getMathSpokenOperators === 'function') {
        try { spokenOps = sb.getMathSpokenOperators(embedLang); } catch (_) { spokenOps = null; }
      }
      var mrCode = mathRender.embedSource({ varName: 'AlloPacketMathRender', ops: spokenOps, compact: true, lang: embedLang });
      var origSecRender = extraAdapters[actId].render;
      var wrappedSecRender = function (item, ctx) { return origSecRender(item, ctx); };
      var wrappedSecSrc = 'function(item,ctx){if(typeof window!=="undefined"&&!window.AlloPacketMathRender){' + mrCode + 'window.AlloPacketMathRender=AlloPacketMathRender;}return (' + origSecRender.toString() + ')(item,ctx);}';
      wrappedSecRender.toString = function () { return wrappedSecSrc; };
      extraAdapters[actId] = Object.assign({}, extraAdapters[actId], { render: wrappedSecRender });
    }

    var html = withSpeechManifest(loader.buildHtml(lesson, {
      extraAdapters: isCheck ? undefined : extraAdapters,
      adapters: isCheck ? extraAdapters : undefined,
      core: isCheck ? { soundAnswerMatches: function () { return false; } } : undefined,
      extraCss: EXTRA_CSS + mathRenderCss,
      teacherCode: opts.teacherCode || '',
      homeLanguages: homeLangs.length ? homeLangs : undefined,
      bilingualGlossary: gloss,
      stationBilingual: sb,
      stationMode: !!opts.stationMode,
      readAloud: opts.readAloud !== false,
      readAloudClips: audioStore,
      qrPublicKey: opts.qrPublicKey || '',
      qrCrypto: opts.qrCrypto || (root && root.AlloPacketQrCrypto) || undefined,
      builderMeta: Object.assign({}, lesson.meta),
      credits: ['AlloFlow Packets Secondary Math Interactive Practice (Zero AI, Offline)'],
    }));
    var baseSlug = slug(String(lesson.title || '').replace(/\s*\(Form\s*B\)\s*$/i, ''), lesson.form === 'B' ? 37 : 44);
    var name = baseSlug + (lesson.form === 'B' ? '-form-b' : '') + (lesson.learner ? '__' + slug(lesson.learner, 24) : '') + '.html';
    var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(html).length : html.length;
    return {
      html: html,
      lesson: lesson,
      name: name,
      fileName: name,
      bytes: bytes,
      itemCount: lesson.blocks[0].items.length,
    };
  }

  function buildTeacherKeyHtml(lessons, title, opts) {
    var list = Array.isArray(lessons) ? lessons : [lessons];
    var mr = (opts && opts.mathRender) || (root && root.AlloPacketMathRender) || null;
    var renderPrompt = function (txt) {
      if (mr && typeof mr.renderMathHtml === 'function') {
        try { return mr.renderMathHtml(txt || ''); } catch (_) {}
      }
      return escHtml(txt || '');
    };
    var extraMrCss = (mr && typeof mr.MATH_RENDER_CSS === 'string') ? mr.MATH_RENDER_CSS : '';
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var sections = list.map(function (les) {
      var items = (les && les.blocks && les.blocks[0] && les.blocks[0].items) || [];
      var rows = items.map(function (it, idx) {
        var stList = (Array.isArray(it.solutionSteps) && it.solutionSteps.length)
          ? ('<ol class="steps">' + it.solutionSteps.map(function (s) { return '<li>' + renderPrompt(s) + '</li>'; }).join('') + '</ol>')
          : '';
        return '<li class="item"><p class="q"><strong>' + (idx + 1) + '.</strong> ' + renderPrompt(it.prompt || '') + ' &mdash; <span class="ans">Answer: ' + renderPrompt(it.target || '') + '</span></p>' + stList + '</li>';
      }).join('');
      var uid = les && les.meta && les.meta.unitId;
      var strandKey = (les && les.meta && les.meta.strand) || 'algebra';
      var ea = errorAnalysisForUnit(uid && uid !== 'custom' ? uid : '', strandKey);
      var eaBlock = ea
        ? ('<div class="ea-watch"><h3>Error Analysis Watch-For (<code>' + escHtml(ea.code) + '</code> &mdash; ' + escHtml(ea.title) + ')</h3>'
          + '<p class="q"><strong>Common student mistake:</strong> ' + renderPrompt(ea.sampleWork) + '</p>'
          + '<p class="q"><strong>Corrective prompt:</strong> ' + renderPrompt(ea.correction) + '</p></div>')
        : '';
      var abBlock = '';
      var builtInUnit = uid && uid !== 'custom' ? unitById(uid) : null;
      var formB = builtInUnit && FORM_B_UNITS[builtInUnit.id] ? FORM_B_UNITS[builtInUnit.id] : null;
      if (builtInUnit && formB && Array.isArray(builtInUnit.items) && Array.isArray(formB.items)) {
        var abRows = builtInUnit.items.map(function (aIt, i) {
          var bIt = formB.items[i] || {};
          return '<tr><td>' + (i + 1) + '</td><td>' + renderPrompt(aIt.prompt || '') + ' &mdash; <strong>' + renderPrompt(aIt.target || '') + '</strong></td><td>' + renderPrompt(bIt.prompt || '') + ' &mdash; <strong>' + renderPrompt(bIt.target || '') + '</strong></td></tr>';
        }).join('');
        abBlock = '<div class="ab-ref"><h3>Parallel Form A / Form B Quick-Reference Targets</h3>'
          + '<div class="tbl-wrap"><table class="ab-tbl" aria-label="Form A and Form B target comparison"><thead><tr><th scope="col">#</th><th scope="col">Form A Target</th><th scope="col">Form B Target</th></tr></thead><tbody>' + abRows + '</tbody></table></div></div>';
      }
      return '<section class="sec"><h2>' + escHtml((les && les.title) || 'Math Practice') + '</h2><ol class="list">' + rows + '</ol>' + eaBlock + abBlock + '</section>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">'
      + '<title>' + escHtml(title || 'Secondary Math Teacher Answer Key') + '</title>'
      + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;background:#fff;margin:0;padding:24px;line-height:1.45}'
      + '.wrap{max-width:820px;margin:0 auto}h1{margin:0 0 6px;font-size:21px;border-bottom:2px solid #000;padding-bottom:6px}'
      + '.note{margin:0 0 14px;font-size:13px;color:#333}.sec{margin-top:16px;break-inside:avoid}h2{margin:0 0 8px;font-size:16px}h3{margin:0 0 6px;font-size:14px}'
      + '.list{list-style:none;margin:0;padding:0;display:grid;gap:10px}.item{padding:8px 10px;border:1px solid #000;break-inside:avoid}'
      + '.q{margin:0 0 4px}.ans{font-weight:700}.steps{margin:4px 0 0;padding-left:20px;font-size:13px}'
      + '.ea-watch,.ab-ref{margin-top:10px;padding:10px 12px;border:1px solid #333;border-radius:6px;background:#f8fafc;break-inside:avoid}'
      + '.tbl-wrap{overflow-x:auto;max-width:100%}.ab-tbl{width:100%;border-collapse:collapse;font-size:12.5px;background:#fff}'
      + '.ab-tbl th,.ab-tbl td{border:1px solid #333;padding:5px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}.ab-tbl th{background:#e2e8f0}'
      + extraMrCss
      + '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.item,.ea-watch,.ab-ref,.ab-tbl,.ab-tbl th,.ab-tbl td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}'
      + '@media print{body{padding:0}}</style></head><body><main class="wrap" tabindex="-1">'
      + '<h1>' + escHtml(title || 'Secondary Math Teacher Answer Key') + '</h1>'
      + '<p class="note">For educator use &mdash; keep separate from student copies. Informal practice key (zero AI, offline).</p>'
      + sections
      + '</main></body></html>';
  }

  function buildHsVisualSvg(spec) {
    if (!spec || typeof spec !== 'object' || !spec.kind) return '';
    var SVG_NS = ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');
    var escS = function (v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var frame = function (w, h, body, ariaLabel) {
      var lbl = ariaLabel || spec.ariaLabel || spec.alt || spec.caption || ('High school math diagram: ' + String(spec.kind || 'visual').replace(/_/g, ' '));
      return '<svg xmlns="' + SVG_NS + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="' + escS(lbl) + '">'
        + '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>'
        + body + '</svg>';
    };
    var k = String(spec.kind || '');
    if (k === 'exp_scale') {
      var lo = Number.isFinite(Number(spec.minExp)) ? Number(spec.minExp) : -4;
      var hi = Number.isFinite(Number(spec.maxExp)) ? Number(spec.maxExp) : 4;
      if (hi <= lo) { lo = -4; hi = 4; }
      var xOf = function (e) { return 28 + ((e - lo) / (hi - lo)) * 284; };
      var b = '<text x="170" y="20" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption || 'Powers of 10 Place-Value Shift') + '</text>'
        + '<line x1="24" y1="72" x2="316" y2="72" stroke="#0f172a" stroke-width="2"/>';
      for (var e = lo; e <= hi; e++) {
        var px = xOf(e).toFixed(1);
        b += '<line x1="' + px + '" y1="' + (e === 0 ? 60 : 65) + '" x2="' + px + '" y2="' + (e === 0 ? 84 : 79) + '" stroke="#0f172a" stroke-width="' + (e === 0 ? 3 : 1.4) + '"/>';
        b += '<text x="' + px + '" y="99" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + ((hi > 5 && lo >= 0) ? String(e) : ('10^' + (e < 0 ? ('\u2212' + Math.abs(e)) : String(e)))) + '</text>';
      }
      var fe = Number.isFinite(Number(spec.fromExp)) ? Math.max(lo, Math.min(hi, Number(spec.fromExp))) : lo;
      var te = Number.isFinite(Number(spec.toExp)) ? Math.max(lo, Math.min(hi, Number(spec.toExp))) : hi;
      var fx = xOf(fe).toFixed(1), tx = xOf(te).toFixed(1);
      b += '<circle cx="' + fx + '" cy="72" r="4.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>'
        + '<circle cx="' + tx + '" cy="72" r="5" fill="#1d4ed8"/>';
      if (fx !== tx) {
        b += '<path d="M' + fx + ' 62 Q' + ((Number(fx) + Number(tx)) / 2).toFixed(1) + ' 28 ' + tx + ' 62" fill="none" stroke="#1d4ed8" stroke-width="2.2"/>'
          + '<text x="' + ((Number(fx) + Number(tx)) / 2).toFixed(1) + '" y="40" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.shiftLabel || 'Shift') + '</text>';
      }
      if (spec.subLabel) b += '<text x="170" y="119" font-family="Arial,sans-serif" font-size="10.5" text-anchor="middle" fill="#0f172a">' + escS(spec.subLabel) + '</text>';
      return frame(340, 128, b);
    }
    if (k === 'radical_square') {
      return frame(320, 152,
        '<rect x="96" y="10" width="128" height="32" rx="6" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>'
        + '<text x="160" y="31" font-family="Arial,sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.topLabel || '\u221a(n)') + '</text>'
        + '<line x1="138" y1="42" x2="86" y2="68" stroke="#0f172a" stroke-width="1.8"/>'
        + '<line x1="182" y1="42" x2="234" y2="68" stroke="#0f172a" stroke-width="1.8"/>'
        + '<rect x="30" y="68" width="112" height="62" rx="6" fill="#ecfdf5" stroke="#0f766e" stroke-width="2"/>'
        + '<text x="86" y="92" font-family="Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#0f766e">' + escS(spec.squareLabel || 'Perfect Square') + '</text>'
        + '<text x="86" y="116" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.rootLabel || 'a \u00d7 a') + '</text>'
        + '<rect x="178" y="68" width="112" height="62" rx="6" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.8"/>'
        + '<text x="234" y="92" font-family="Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.leftoverLabel || 'Leftover') + '</text>'
        + '<text x="234" y="116" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.leftoverVal || '\u221ab') + '</text>'
        + (spec.caption ? '<text x="160" y="146" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + escS(spec.caption) + '</text>' : ''));
    }
    if (k === 'systems_graph') {
      var sxLo = Number.isFinite(Number(spec.minX)) ? Number(spec.minX) : -2;
      var sxHi = Number.isFinite(Number(spec.maxX)) ? Number(spec.maxX) : 12;
      var syLo = Number.isFinite(Number(spec.minY)) ? Number(spec.minY) : -2;
      var syHi = Number.isFinite(Number(spec.maxY)) ? Number(spec.maxY) : 12;
      var gx = function (v) { return 42 + ((v - sxLo) / (sxHi - sxLo)) * 214; };
      var gy = function (v) { return 158 - ((v - syLo) / (syHi - syLo)) * 126; };
      var xStep = (sxHi - sxLo) <= 10 ? 2 : 4;
      var yStep = (syHi - syLo) <= 10 ? 2 : 4;
      var sg = '';
      for (var xi = Math.ceil(sxLo / xStep) * xStep; xi <= sxHi; xi += xStep) {
        var px2 = gx(xi).toFixed(1);
        sg += '<line x1="' + px2 + '" y1="32" x2="' + px2 + '" y2="158" stroke="' + (xi === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (xi === 0 ? 2 : 1) + '"/>';
        sg += '<text x="' + px2 + '" y="174" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + (xi < 0 ? ('\u2212' + Math.abs(xi)) : xi) + '</text>';
      }
      for (var yi = Math.ceil(syLo / yStep) * yStep; yi <= syHi; yi += yStep) {
        var py2 = gy(yi).toFixed(1);
        sg += '<line x1="42" y1="' + py2 + '" x2="256" y2="' + py2 + '" stroke="' + (yi === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (yi === 0 ? 2 : 1) + '"/>';
        sg += '<text x="34" y="' + (Number(py2) + 4).toFixed(1) + '" font-family="Arial,sans-serif" font-size="10" text-anchor="end" fill="#0f172a">' + (yi < 0 ? ('\u2212' + Math.abs(yi)) : yi) + '</text>';
      }
      var l1 = Array.isArray(spec.line1) ? spec.line1 : [0, 10, 10, 0];
      var l2 = Array.isArray(spec.line2) ? spec.line2 : [4, 0, 10, 6];
      sg += '<line x1="' + gx(l1[0]).toFixed(1) + '" y1="' + gy(l1[1]).toFixed(1) + '" x2="' + gx(l1[2]).toFixed(1) + '" y2="' + gy(l1[3]).toFixed(1) + '" stroke="#1d4ed8" stroke-width="2.2"/>';
      sg += '<line x1="' + gx(l2[0]).toFixed(1) + '" y1="' + gy(l2[1]).toFixed(1) + '" x2="' + gx(l2[2]).toFixed(1) + '" y2="' + gy(l2[3]).toFixed(1) + '" stroke="#0f766e" stroke-width="2.2" stroke-dasharray="5 3"/>';
      if (Number.isFinite(Number(spec.ix)) && Number.isFinite(Number(spec.iy))) {
        var ixp2 = gx(Number(spec.ix)), iyp2 = gy(Number(spec.iy));
        sg += '<circle cx="' + ixp2.toFixed(1) + '" cy="' + iyp2.toFixed(1) + '" r="5" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>';
        sg += '<text x="' + Math.min(244, ixp2 + 28).toFixed(1) + '" y="' + Math.max(46, iyp2 - 8).toFixed(1) + '" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.intersectionLabel || '(x, y) = ?') + '</text>';
      }
      if (spec.label1) sg += '<text x="98" y="20" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.label1) + '</text>';
      if (spec.label2) sg += '<text x="214" y="20" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f766e">' + escS(spec.label2) + '</text>';
      return frame(300, 190, sg);
    }
    if (k === 'quadratic_box') {
      if (spec.mode === 'parabola') {
        return frame(320, 156,
          '<text x="160" y="16" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption || 'y = ax\u00b2 + bx + c') + '</text>'
          + '<line x1="36" y1="108" x2="284" y2="108" stroke="#0f172a" stroke-width="2"/>'
          + '<line x1="160" y1="24" x2="160" y2="138" stroke="#0f172a" stroke-width="2"/>'
          + '<path d="M74 30 Q160 194 246 30" fill="none" stroke="#1d4ed8" stroke-width="2.4"/>'
          + '<circle cx="112" cy="108" r="4.5" fill="#ffffff" stroke="#1d4ed8" stroke-width="2"/>'
          + '<circle cx="208" cy="108" r="4.5" fill="#ffffff" stroke="#1d4ed8" stroke-width="2"/>'
          + '<text x="112" y="126" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.root1Label || 'r\u2081') + '</text>'
          + '<text x="208" y="126" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.root2Label || 'r\u2082') + '</text>'
          + (spec.subLabel ? '<text x="160" y="150" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + escS(spec.subLabel) + '</text>' : ''));
      }
      return frame(320, 156,
        '<text x="160" y="16" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption || 'Factoring Area Box') + '</text>'
        + '<text x="124" y="34" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.top1 || 'x') + '</text>'
        + '<text x="204" y="34" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.top2 || '?') + '</text>'
        + '<text x="66" y="68" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.left1 || 'x') + '</text>'
        + '<text x="66" y="112" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.left2 || '?') + '</text>'
        + '<rect x="84" y="42" width="80" height="44" fill="#ecfdf5" stroke="#0f172a" stroke-width="1.8"/>'
        + '<text x="124" y="69" font-family="Arial,sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.tl || 'x\u00b2') + '</text>'
        + '<rect x="164" y="42" width="80" height="44" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>'
        + '<text x="204" y="69" font-family="Arial,sans-serif" font-size="12" text-anchor="middle" fill="#0f172a">' + escS(spec.tr || '?x') + '</text>'
        + '<rect x="84" y="86" width="80" height="44" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>'
        + '<text x="124" y="113" font-family="Arial,sans-serif" font-size="12" text-anchor="middle" fill="#0f172a">' + escS(spec.bl || '?x') + '</text>'
        + '<rect x="164" y="86" width="80" height="44" fill="#eff6ff" stroke="#0f172a" stroke-width="1.8"/>'
        + '<text x="204" y="113" font-family="Arial,sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.br || 'c') + '</text>'
        + (spec.subLabel ? '<text x="160" y="148" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + escS(spec.subLabel) + '</text>' : ''));
    }
    if (k === 'trig_triangle') {
      return frame(290, 156,
        (spec.caption ? '<text x="145" y="16" font-family="Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption) + '</text>' : '')
        + '<polygon points="68,124 68,30 232,124" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
        + '<rect x="68" y="110" width="14" height="14" fill="none" stroke="#0f172a" stroke-width="1.5"/>'
        + '<path d="M196 124 A36 36 0 0 1 202 106" fill="none" stroke="#1d4ed8" stroke-width="2"/>'
        + '<text x="185" y="118" font-family="Arial,sans-serif" font-size="12.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">\u03b8</text>'
        + '<text x="36" y="80" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f766e">' + escS(spec.opp || 'Opp') + '</text>'
        + '<text x="150" y="144" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.adj || 'Adj') + '</text>'
        + '<text x="168" y="68" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.hyp || 'Hyp') + '</text>');
    }
    if (k === 'solid_3d') {
      if (spec.shape === 'circle') {
        return frame(270, 152,
          '<circle cx="135" cy="72" r="48" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
          + '<circle cx="135" cy="72" r="3" fill="#0f172a"/>'
          + '<line x1="135" y1="72" x2="183" y2="72" stroke="#1d4ed8" stroke-width="2"/>'
          + '<text x="159" y="64" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.r || 'r') + '</text>'
          + '<text x="135" y="140" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption || 'Circle \u00b7 A = \u03c0r\u00b2') + '</text>');
      }
      return frame(270, 152,
        '<ellipse cx="118" cy="36" rx="50" ry="14" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>'
        + '<line x1="68" y1="36" x2="68" y2="112" stroke="#0f172a" stroke-width="2"/>'
        + '<line x1="168" y1="36" x2="168" y2="112" stroke="#0f172a" stroke-width="2"/>'
        + '<ellipse cx="118" cy="112" rx="50" ry="14" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
        + '<line x1="118" y1="36" x2="168" y2="36" stroke="#1d4ed8" stroke-width="2"/>'
        + '<circle cx="118" cy="36" r="3" fill="#0f172a"/>'
        + '<text x="143" y="28" font-family="Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escS(spec.r || 'r') + '</text>'
        + '<text x="202" y="78" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.h || 'h') + '</text>'
        + '<text x="135" y="144" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption || 'Cylinder \u00b7 V = \u03c0r\u00b2h') + '</text>');
    }
    if (k === 'exp_growth_curve') {
      return frame(320, 158,
        '<text x="160" y="16" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption || 'Exponential Growth / Decay') + '</text>'
        + '<line x1="36" y1="124" x2="286" y2="124" stroke="#0f172a" stroke-width="2"/>'
        + '<line x1="86" y1="26" x2="86" y2="140" stroke="#0f172a" stroke-width="2"/>'
        + '<path d="' + (spec.decay ? 'M52 34 Q130 116 276 121' : 'M46 121 Q158 118 214 78 T276 32') + '" fill="none" stroke="#1d4ed8" stroke-width="2.4"/>'
        + '<circle cx="86" cy="' + (spec.decay ? '58' : '112') + '" r="4.5" fill="#0f766e"/>'
        + '<text x="122" y="' + (spec.decay ? '54' : '106') + '" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f766e">' + escS(spec.yIntLabel || '(0, a)') + '</text>'
        + (spec.subLabel ? '<text x="160" y="148" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + escS(spec.subLabel) + '</text>' : ''));
    }
    if (k === 'rational_asymptote') {
      return frame(320, 160,
        '<text x="160" y="16" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption || 'Rational Function & Domain') + '</text>'
        + '<line x1="32" y1="92" x2="288" y2="92" stroke="#0f172a" stroke-width="1.8"/>'
        + '<line x1="146" y1="24" x2="146" y2="142" stroke="#0f172a" stroke-width="1.8"/>'
        + '<line x1="186" y1="26" x2="186" y2="140" stroke="#0f766e" stroke-width="2" stroke-dasharray="5 3"/>'
        + '<line x1="36" y1="74" x2="284" y2="74" stroke="#0f766e" stroke-width="1.6" stroke-dasharray="5 3"/>'
        + '<path d="M44 82 Q150 86 176 138" fill="none" stroke="#1d4ed8" stroke-width="2.2"/>'
        + '<path d="M196 30 Q212 68 278 71" fill="none" stroke="#1d4ed8" stroke-width="2.2"/>'
        + '<text x="234" y="42" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f766e">' + escS(spec.asymptoteLabel || 'denom = 0') + '</text>'
        + (spec.subLabel ? '<text x="160" y="152" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + escS(spec.subLabel) + '</text>' : ''));
    }
    if (k === 'normal_curve') {
      var nb = '<text x="170" y="16" font-family="Arial,sans-serif" font-size="11.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + escS(spec.caption || 'Normal Distribution (68\u201395\u201399.7%)') + '</text>'
        + '<line x1="24" y1="114" x2="316" y2="114" stroke="#0f172a" stroke-width="2"/>'
        + '<path d="M32 113 C86 112 116 90 140 54 C152 36 161 28 170 28 C179 28 188 36 200 54 C224 90 254 112 308 113" fill="#ecfdf5" stroke="#1d4ed8" stroke-width="2.2"/>';
      [-3, -2, -1, 0, 1, 2, 3].forEach(function (z) {
        var zx = 170 + z * 42;
        nb += '<line x1="' + zx + '" y1="108" x2="' + zx + '" y2="120" stroke="#0f172a" stroke-width="' + (z === 0 ? 2.6 : 1.3) + '"/>';
        nb += '<text x="' + zx + '" y="134" font-family="Arial,sans-serif" font-size="9.5" text-anchor="middle" fill="#0f172a">' + (z === 0 ? '\u03bc' : ((z > 0 ? '+' : '\u2212') + Math.abs(z) + '\u03c3')) + '</text>';
      });
      nb += '<text x="170" y="86" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" text-anchor="middle" fill="#0f766e">68% (\u00b11\u03c3)</text>'
        + '<text x="170" y="104" font-family="Arial,sans-serif" font-size="9.5" text-anchor="middle" fill="#0f172a">95% (\u00b12\u03c3) \u00b7 99.7% (\u00b13\u03c3)</text>'
        + (spec.subLabel ? '<text x="170" y="150" font-family="Arial,sans-serif" font-size="10" text-anchor="middle" fill="#0f172a">' + escS(spec.subLabel) + '</text>' : '');
      return frame(340, 158, nb);
    }
    return '';
  }

  // Host-side exported Wave 17A Diagnostic Step-by-Step Equation Error Coach
  function diagnoseEquationStepError(prevLine, currLine) {
    var pEq = String(prevLine || '').trim();
    var cEq = String(currLine || '').trim();
    if (!pEq || !cEq || pEq.indexOf('=') < 0 || cEq.indexOf('=') < 0) return { equivalent: false, diag: null, message: '' };
    var pParts = pEq.split('=');
    var cParts = cEq.split('=');
    if (pParts.length !== 2 || cParts.length !== 2) return { equivalent: false, diag: null, message: '' };
    var varM = /[a-z]/i.exec(pEq + ' ' + cEq);
    var v = varM ? varM[0].toLowerCase() : 'x';

    function evalSide(raw) {
      var s = String(raw || '').toLowerCase()
        .replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\u00d7\u00b7]/g, '*').replace(/\u00f7/g, '/').replace(/\s+/g, '');
      if (!s) return null;
      s = s.replace(new RegExp('(\\d)(' + v + '|\\()', 'g'), '$1*$2')
        .replace(new RegExp('(' + v + '|\\))(\\d|' + v + '|\\()', 'g'), '$1*$2');
      var pos = 0;
      var mulL = function (x, y) {
        if (Math.abs(x.a) > 1e-9 && Math.abs(y.a) > 1e-9) return null;
        return { a: x.a * y.b + y.a * x.b, b: x.b * y.b };
      };
      function pE() {
        var left = pT();
        if (!left) return null;
        while (pos < s.length && (s.charAt(pos) === '+' || s.charAt(pos) === '-')) {
          var op = s.charAt(pos++);
          var right = pT();
          if (!right) return null;
          left = op === '+' ? { a: left.a + right.a, b: left.b + right.b } : { a: left.a - right.a, b: left.b - right.b };
        }
        return left;
      }
      function pT() {
        var left = pU();
        if (!left) return null;
        while (pos < s.length && (s.charAt(pos) === '*' || s.charAt(pos) === '/')) {
          var op = s.charAt(pos++);
          var right = pU();
          if (!right) return null;
          if (op === '*') { left = mulL(left, right); if (!left) return null; }
          else { if (Math.abs(right.a) > 1e-9 || Math.abs(right.b) < 1e-9) return null; left = { a: left.a / right.b, b: left.b / right.b }; }
        }
        return left;
      }
      function pU() {
        if (s.charAt(pos) === '+') { pos++; return pU(); }
        if (s.charAt(pos) === '-') { pos++; var r = pU(); return r ? { a: -r.a, b: -r.b } : null; }
        return pP();
      }
      function pP() {
        if (s.charAt(pos) === '(') {
          pos++;
          var inner = pE();
          if (!inner || s.charAt(pos) !== ')') return null;
          pos++;
          return inner;
        }
        if (s.charAt(pos) === v) { pos++; return { a: 1, b: 0 }; }
        var nm = /^(?:\d+\.?\d*|\.\d+)/.exec(s.slice(pos));
        if (!nm) return null;
        pos += nm[0].length;
        return { a: 0, b: Number(nm[0]) };
      }
      var res = pE();
      return (res && pos === s.length && isFinite(res.a) && isFinite(res.b)) ? res : null;
    }

    var pL = evalSide(pParts[0]), pR = evalSide(pParts[1]);
    var cL = evalSide(cParts[0]), cR = evalSide(cParts[1]);
    if (!pL || !pR || !cL || !cR) return { equivalent: false, diag: null, message: '' };
    var pDa = pL.a - pR.a, pDb = pR.b - pL.b;
    var cDa = cL.a - cR.a, cDb = cR.b - cL.b;
    var pSol = Math.abs(pDa) > 1e-9 ? (pDb / pDa) : null;
    var cSol = Math.abs(cDa) > 1e-9 ? (cDb / cDa) : null;
    if (pSol !== null && cSol !== null && Math.abs(pSol - cSol) < 1e-6) {
      return { equivalent: true, diag: null, message: 'Equivalent equation step — both sides stay balanced.' };
    }
    var eqSide = function (s1, s2) { return Math.abs(s1.a - s2.a) < 1e-6 && Math.abs(s1.b - s2.b) < 1e-6; };
    var normP = pEq.replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s+/g, '');
    var distRe = new RegExp('(-?\\d+(?:\\.\\d+)?)\\((-?\\d*(?:\\.\\d+)?)' + v + '([+-]\\d+(?:\\.\\d+)?)\\)', 'i');
    var dm = distRe.exec(normP);
    if (dm) {
      var outA = Number(dm[1]), inK = dm[2] === '' ? 1 : (dm[2] === '-' ? -1 : Number(dm[2])), inB = Number(dm[3]);
      if (Math.abs(outA) > 1 && isFinite(inK) && isFinite(inB)) {
        var badCoef = outA * inK;
        if ((Math.abs(cL.a - badCoef) < 1e-6 && Math.abs(cL.b - inB) < 1e-6) || (Math.abs(cR.a - badCoef) < 1e-6 && Math.abs(cR.b - inB) < 1e-6)) {
          return { equivalent: false, diag: 'diag_distribute_second_term', message: 'Distributive check: multiply ' + outA + ' by BOTH terms inside the parentheses (including ' + inB + ').' };
        }
      }
    }
    var sameL = eqSide(pL, cL), sameR = eqSide(pR, cR);
    if ((sameL && !sameR) || (!sameL && sameR)) {
      return { equivalent: false, diag: 'diag_one_side_only', message: 'Balance check: only one side of the equation changed — apply the same operation to BOTH sides of =.' };
    }
    if (Math.abs(pL.a - cL.a) < 1e-6 && Math.abs(pR.a - cR.a) < 1e-6 && Math.abs(pL.a) > 1e-6) {
      if (Math.abs(pL.b) > 1e-6 && Math.abs(cL.b) < 1e-6 && Math.abs((cR.b - pR.b) - pL.b) < 1e-6) {
        return { equivalent: false, diag: 'diag_wrong_inverse', message: 'Inverse operation check: use the OPPOSITE operation on both sides (undo + with \u2212, and undo \u2212 with +).' };
      }
    }
    if (Math.abs(pL.b) < 1e-6 && Math.abs(pR.a) < 1e-6 && Math.abs(pL.a) > 1 + 1e-6 && Math.abs(cL.a - 1) < 1e-6 && Math.abs(cL.b) < 1e-6 && Math.abs(cR.a) < 1e-6) {
      if (Math.abs(cR.b - (pR.b * pL.a)) < 1e-6 || Math.abs(cR.b - (pR.b - pL.a)) < 1e-6 || Math.abs(cR.b - (pR.b + pL.a)) < 1e-6) {
        return { equivalent: false, diag: 'diag_wrong_inverse', message: 'Inverse operation check: divide both sides by the coefficient ' + pL.a + ' instead of multiplying or adding/subtracting.' };
      }
    }
    if (pSol !== null && cSol !== null && Math.abs(pSol) > 1e-6 && Math.abs(cSol + pSol) < 1e-6) {
      return { equivalent: false, diag: 'diag_sign_error', message: 'Sign check: your value has the opposite +/\u2212 sign — recheck signs when moving terms or dividing by a negative.' };
    }
    if ((Math.abs(cR.b + pR.b) < 1e-6 && Math.abs(pR.b) > 1e-6) || (Math.abs(cL.a + pL.a) < 1e-6 && Math.abs(pL.a) > 1e-6)) {
      return { equivalent: false, diag: 'diag_sign_error', message: 'Sign check: watch the +/\u2212 sign on constants and coefficients when moving across =.' };
    }
    return { equivalent: false, diag: null, message: 'Not equivalent yet — check that you applied the same operation to both sides.' };
  }

  function buildVisualMathDocxModel(lessons, title, homeLangs, sb, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var list = Array.isArray(lessons) ? lessons : [lessons];
    var steps = [];
    var items = [];
    var includeWorked = o.includeWorkedSteps !== false && o.workedSolutions !== false;
    list.forEach(function (les) {
      var blkItems = (les && les.blocks && les.blocks[0] && les.blocks[0].items) || [];
      blkItems.forEach(function (it) {
        var isPerf = it.kind === 'performance_task' && it.perfTask && Array.isArray(it.perfTask.parts);
        var promptText = it.prompt || '';
        if (isPerf) {
          var partLines = it.perfTask.parts.map(function (p) { return p.prompt || ''; }).filter(Boolean);
          promptText = (it.perfTask.title || promptText) + '\n' + (it.perfTask.scenario ? (it.perfTask.scenario + '\n') : '') + partLines.join('\n');
        }
        var entry = {
          prompt: promptText,
          answer: it.target || '',
          steps: includeWorked && Array.isArray(it.solutionSteps) ? it.solutionSteps : [],
          workspace: isPerf ? 'equation_steps' : (it.kind === 'area_box' ? 'area_model' : (it.kind === 'number_line_signed' || it.kind === 'inequality_ray' ? 'number_line' : 'box')),
        };
        if (it.hsVisual && it.hsVisual.kind) {
          var hsSvg = buildHsVisualSvg(it.hsVisual);
          if (hsSvg) {
            entry.diagramSvg = hsSvg;
            entry.essentialVisual = true;
          }
        }
        items.push(entry);
        if (steps.length < 4 && Array.isArray(it.solutionSteps) && it.solutionSteps.length) {
          steps.push({ heading: it.prompt || '', text: it.solutionSteps.join(' -> ') });
        }
      });
    });
    var rawGloss = (homeLangs && homeLangs.length && sb && typeof sb.getMathGlossary === 'function')
      ? sb.getMathGlossary('secondary', homeLangs)
      : undefined;
    var gloss = (rawGloss && rawGloss.glossary && typeof rawGloss.glossary === 'object') ? rawGloss.glossary : rawGloss;
    var model = {
      title: str(title || 'Secondary Math Worked-Steps Handout', 80),
      subtitle: 'Offline Practice & Worked Steps',
      mode: 'practice',
      homeLanguages: homeLangs,
      bilingualGlossary: gloss,
      steps: steps,
      items: items,
      includeWorkedSteps: includeWorked,
      workedSolutions: includeWorked,
    };
    if (o.density) model.density = String(o.density);
    return model;
  }

  function buildTier1BundleZip(options, zipApi) {
    var opts = options && typeof options === 'object' ? options : {};
    var zApi = zipApi || (root && root.AlloPacketZip) || null;
    if (!zApi || typeof zApi.create !== 'function') {
      throw new Error('ZIP bundler (AlloPacketZip) is required.');
    }
    var loader = resolveLoader(opts);
    var sb = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var docxLib = opts.docx || (root && root.AlloPacketDocx) || null;
    var homeLangs = Array.isArray(opts.homeLanguages) ? opts.homeLanguages.slice() : [];
    var bundleTitle = str(opts.title || '3-Strand Tier 1 Secondary Math Bundle', 80);

    var ratUnit = unitById(opts.rationalUnitId) || unitById('ms_rat_u6');
    var algUnit = unitById(opts.algebraUnitId) || unitById('ms_alg_u5');
    var geoUnit = unitById(opts.geometryUnitId) || unitById('ms_geo_u2');

    var common = {
      loader: loader,
      mode: opts.mode === 'probe' || opts.mode === 'check' ? 'probe' : 'practice',
      homeLanguages: homeLangs,
      stationBilingual: sb,
      stationMode: !!opts.stationMode,
      qrPublicKey: opts.qrPublicKey || '',
      qrCrypto: opts.qrCrypto,
      learner: opts.learner || '',
      readAloudClips: opts.readAloudClips,
    };

    var builtList = [];
    var zip = zApi.create();
    var files = [];

    if (opts.customText && String(opts.customText).trim()) {
      var customParsed = parseCustomProblemSet(opts.customText, opts.strand || 'algebra');
      if (customParsed.items.length) {
        var cBuilt = buildHtml(Object.assign({}, common, {
          title: opts.customTitle || 'Tier 1 Custom Problem Set',
          customItems: customParsed.items,
          strand: opts.strand || customParsed.items[0].strand || 'algebra',
        }));
        zip.add('01-Tier1-Custom-Practice.html', cBuilt.html);
        files.push({ name: '01-Tier1-Custom-Practice.html', title: cBuilt.lesson.title });
        builtList.push(cBuilt.lesson);
      }
    }

    var strandSpecs = [
      { prefix: '01-Rational-Integers-', unit: ratUnit },
      { prefix: '02-Proportions-Algebra-', unit: algUnit },
      { prefix: '03-Linear-Geometry-Data-', unit: geoUnit },
    ];
    var rawBundleForms = String(opts.bundleForms || opts.form || 'A').trim().toUpperCase();
    var formsList = rawBundleForms === 'AB' || rawBundleForms === 'BOTH' ? ['A', 'B'] : (rawBundleForms === 'B' ? ['B'] : ['A']);
    formsList.forEach(function (fCode) {
      strandSpecs.forEach(function (sp) {
        var b = buildHtml(Object.assign({}, common, { unitId: sp.unit.id, form: fCode }));
        var num = files.length + 1;
        var fSuffix = formsList.length > 1 || fCode === 'B' ? ('-form-' + fCode.toLowerCase()) : '';
        var fname = (num < 10 ? '0' : '') + num + '-' + sp.prefix.replace(/^\d+-/, '') + sp.unit.id + fSuffix + '.html';
        zip.add(fname, b.html);
        files.push({ name: fname, title: b.lesson.title });
        builtList.push(b.lesson);
      });
    });

    if (docxLib && typeof docxLib.buildVisualMathDocx === 'function') {
      try {
        var docxModel = buildVisualMathDocxModel(builtList, bundleTitle, homeLangs, sb);
        var docxOut = docxLib.buildVisualMathDocx(docxModel, { zip: zApi, mode: common.mode });
        var docxBytes = docxOut instanceof Uint8Array ? docxOut : (docxOut && docxOut.bytes ? docxOut.bytes : null);
        if (docxBytes) {
          var dName = '0' + (files.length + 1) + '-Worked-Steps-Handout.docx';
          zip.add(dName, docxBytes);
          files.push({ name: dName, title: 'Editable Word Worked-Steps Handout (.docx)' });
        }
      } catch (_) {}
    }

    var keyHtml = buildTeacherKeyHtml(builtList, bundleTitle + ' \u2014 Teacher Answer Key');
    var keyName = '0' + (files.length + 1) + '-Teacher-Answer-Key.html';
    zip.add(keyName, keyHtml);
    files.push({ name: keyName, title: 'Detached Teacher Answer Key (.html)' });

    var readme = [
      'AlloFlow Packets - ' + bundleTitle,
      '======================================================',
      '',
      'Offline, zero-AI, zero-account secondary math bundle.',
      'Open any student .html file directly in Chrome, Edge, Safari, or Firefox.',
      'Drop saved student .csv results files onto packets-results.html or packets-my-progress.html.',
      '',
      'Included files:',
    ].concat(files.map(function (f, i) { return (i + 1) + '. ' + f.name + ' - ' + f.title; })).join('\r\n') + '\r\n';
    zip.add('00-README.txt', readme);

    var parts = zip.finish();
    return {
      zipName: slug(bundleTitle, 44) + '.zip',
      parts: parts,
      bytes: zip.bytes,
      files: files,
      lessons: builtList,
      readme: readme,
    };
  }

  // ===========================================================================
  // Wave 7: Calm Printable Student Study Guide & Formula Reference (.html + .docx)
  // Zero grade labels, strict connect-src 'none', 3 strands + 14-lang glossary.
  // ===========================================================================
  var STUDY_GUIDE_FORMULAS = [
    {
      strand: 'rational',
      heading: 'Rational Numbers & Integer Operations',
      formulas: [
        { name: 'Subtracting a Negative', expr: 'a - (-b) = a + b', note: 'Subtracting a negative moves right on the number line (adds the opposite).' },
        { name: 'Sign Rules (Multiply / Divide)', expr: '(+)(+) = +, (-)(-) = +, (+)(-) = -', note: 'Same signs give a positive result; opposite signs give a negative result.' },
        { name: 'Order of Operations', expr: 'Grouping -> Exponents -> (\u00d7, \u00f7 left to right) -> (+, - left to right)', note: 'Multiply and divide share equal priority from left to right.' },
        { name: 'Percent Change', expr: '% change = (|new - original| / original) \u00d7 100', note: 'Always divide by the ORIGINAL starting value.' },
        { name: 'Absolute Value & Scientific Notation', expr: '|-a| = a ; a \u00d7 10^n (1 \u2264 a < 10)', note: 'Absolute value measures nonnegative distance from zero.' },
      ],
      workedUnitIds: ['ms_rat_u1', 'ms_rat_u6'],
    },
    {
      strand: 'algebra',
      heading: 'Proportional Reasoning, Expressions & Equations',
      formulas: [
        { name: 'Unit Rate & Constant of Proportionality', expr: 'k = y / x ; y = kx', note: 'Scale both quantities in a ratio table by the same nonzero factor.' },
        { name: 'Distributive Property', expr: 'a(b + c) = ab + ac', note: 'Multiply the outside factor by EVERY term inside parentheses.' },
        { name: 'Balanced Equation Moves', expr: 'Undo + / - first, then \u00d7 / \u00f7 on BOTH sides', note: 'Always substitute your final value back into the original equation to check.' },
        { name: 'Negative Inequality Rule', expr: 'If -a \u00b7 x \u2264 b, divide by -a and FLIP the sign', note: 'Open circle (\u25cb) for < or >; closed dot (\u25cf) for \u2264 or \u2265.' },
      ],
      workedUnitIds: ['ms_alg_u4', 'ms_alg_u5', 'ms_alg_u7'],
    },
    {
      strand: 'geometry',
      heading: 'Linear Relationships, Geometry & Data Reasoning',
      formulas: [
        { name: 'Slope & Slope-Intercept Form', expr: 'm = (y2 - y1) / (x2 - x1) ; y = mx + b', note: 'Slope is vertical rise over horizontal run; b is the y-intercept at x = 0.' },
        { name: 'Angle Relationships', expr: 'Complementary = 90\u00b0 ; Supplementary = 180\u00b0 ; Triangle = 180\u00b0', note: 'Right angle forms 90\u00b0; straight line forms 180\u00b0.' },
        { name: '2D Area & Circles', expr: 'Rect: A = l \u00d7 w ; Triangle: A = (1/2)bh ; Circle: A = \u03c0r\u00b2, C = 2\u03c0r', note: 'Area covers the inside (square units); perimeter/circumference traces the outside.' },
        { name: '3D Volume & Surface Area', expr: 'Prism: V = l \u00d7 w \u00d7 h ; Cylinder: V = \u03c0r\u00b2h ; Cube SA = 6s\u00b2', note: 'Volume fills 3D space (cubic units); surface area sums all outer faces.' },
        { name: 'Pythagorean Theorem', expr: 'a\u00b2 + b\u00b2 = c\u00b2 ; Missing leg: b\u00b2 = c\u00b2 - a\u00b2', note: 'Side c is always the longest side opposite the 90\u00b0 right angle.' },
        { name: 'Data Center & Spread', expr: 'Mean = sum / count ; Median = sorted middle ; IQR = Q3 - Q1', note: 'Always sort data least to greatest before finding median, Q1, or Q3.' },
      ],
      workedUnitIds: ['ms_geo_u2', 'ms_geo_u7', 'ms_geo_u8'],
    },
  ];

  function buildStudyGuideHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var title = str(opts.title || 'Student Math Study Guide & Formula Reference', 90);
    var homeLangs = Array.isArray(opts.homeLanguages) ? opts.homeLanguages.slice() : [];
    var sb = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var mr = opts.mathRender || (root && root.AlloPacketMathRender) || null;
    var fmtMath = function (txt) {
      if (mr && typeof mr.renderMathHtml === 'function') {
        try { return mr.renderMathHtml(txt || ''); } catch (_) {}
      }
      return escHtml(txt || '');
    };
    var extraMrCss = (mr && typeof mr.MATH_RENDER_CSS === 'string') ? mr.MATH_RENDER_CSS : '';
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var glossaryEntries = buildSecondaryGlossaryEntries(homeLangs, sb);

    var strandHtml = STUDY_GUIDE_FORMULAS.map(function (sec) {
      var rows = sec.formulas.map(function (f) {
        return '<tr><td><strong>' + escHtml(f.name) + '</strong></td><td>' + fmtMath(f.expr) + '</td><td>' + escHtml(f.note) + '</td></tr>';
      }).join('');
      var models = sec.workedUnitIds.map(function (uid) {
        var u = unitById(uid);
        if (!u || !u.workedModel) return '';
        var wm = u.workedModel;
        var stLi = (wm.steps || []).map(function (s) { return '<li>' + fmtMath(s) + '</li>'; }).join('');
        return '<div class="wm"><h3>' + escHtml(wm.heading) + '</h3><p class="prob">' + fmtMath(wm.problem || '') + '</p><ol>' + stLi + '</ol>'
          + (wm.tip ? '<p class="tip">' + escHtml(wm.tip) + '</p>' : '') + '</div>';
      }).join('');
      return '<section class="sec"><h2>' + escHtml(sec.heading) + '</h2>'
        + '<div class="tbl-wrap"><table class="ftbl" aria-label="' + escHtml(sec.heading) + ' formulas"><thead><tr><th scope="col">Concept</th><th scope="col">Formula / Rule</th><th scope="col">Key Reminder</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        + models + '</section>';
    }).join('');

    var glossRows = glossaryEntries.map(function (g) {
      var trParts = Object.keys(g.translations || {}).map(function (lc) {
        var rtlAttr = (lc === 'ar' || lc === 'fa' || lc === 'ps') ? ' dir="rtl"' : '';
        return '<span class="tr-tag" lang="' + escHtml(lc) + '"' + rtlAttr + '><strong>' + escHtml(lc.toUpperCase()) + ':</strong> ' + escHtml(g.translations[lc]) + '</span>';
      }).join(' ');
      return '<tr><td><strong>' + escHtml(g.term) + '</strong></td><td>' + escHtml(g.definition || '') + (trParts ? '<div class="tr-row">' + trParts + '</div>' : '') + '</td></tr>';
    }).join('');

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>' + escHtml(title) + '</title>'
      + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;background:#fff;margin:0;padding:16px;line-height:1.45;box-sizing:border-box}'
      + '.wrap{max-width:840px;margin:0 auto}h1{margin:0 0 6px;font-size:22px;border-bottom:2px solid #000;padding-bottom:6px}'
      + '.sub{margin:0 0 16px;font-size:13px;color:#333}.sec{margin-top:20px;break-inside:avoid}'
      + 'h2{margin:0 0 8px;font-size:17px;border-bottom:1.5px solid #333;padding-bottom:3px}'
      + '.tbl-wrap{overflow-x:auto;max-width:100%}.ftbl{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:12px}'
      + '.ftbl th,.ftbl td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top;overflow-wrap:anywhere}'
      + '.ftbl th{background:#f1f5f9}.wm{border:1px solid #444;border-radius:8px;padding:10px 12px;margin:8px 0;break-inside:avoid}'
      + '.wm h3{margin:0 0 4px;font-size:14px}.prob{margin:0 0 6px;font-weight:700;overflow-wrap:anywhere}.wm ol{margin:0;padding-left:20px;font-size:13px}'
      + '.tip{margin:6px 0 0;font-size:12.5px;color:#222;font-style:italic}'
      + '.tr-row{margin-top:4px;display:flex;flex-wrap:wrap;gap:6px}.tr-tag{display:inline-block;padding:2px 6px;border:1px solid #666;border-radius:4px;font-size:12px}'
      + extraMrCss
      + '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.ftbl,.ftbl th,.ftbl td,.wm,.tr-tag{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}'
      + '@media print{body{padding:0}.sec,.wm{break-inside:avoid}}</style></head><body><main class="wrap" tabindex="-1">'
      + '<h1>' + escHtml(title) + '</h1>'
      + '<p class="sub">Calm offline reference for student study and review. Formulas, worked models, and key vocabulary across all three math strands (zero AI, zero network).</p>'
      + strandHtml
      + '<section class="sec"><h2>Key Math Vocabulary &amp; Home-Language Glossary</h2>'
      + '<div class="tbl-wrap"><table class="ftbl" aria-label="Key math vocabulary and home-language glossary"><thead><tr><th scope="col">Term</th><th scope="col">Meaning &amp; Home-Language Words</th></tr></thead><tbody>' + glossRows + '</tbody></table></div></section>'
      + '</main></body></html>';
  }

  function buildStudyGuideDocxModel(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var title = str(opts.title || 'Student Math Study Guide & Formula Reference', 80);
    var homeLangs = Array.isArray(opts.homeLanguages) ? opts.homeLanguages.slice() : [];
    var sb = opts.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var rawGloss = (homeLangs.length && sb && typeof sb.getMathGlossary === 'function')
      ? sb.getMathGlossary('secondary', homeLangs)
      : undefined;
    var gloss = (rawGloss && rawGloss.glossary && typeof rawGloss.glossary === 'object') ? rawGloss.glossary : rawGloss;
    var workedExamples = [];
    var items = [];
    STUDY_GUIDE_FORMULAS.forEach(function (sec) {
      sec.formulas.forEach(function (f) {
        items.push({
          prompt: sec.heading + ' \u2014 ' + f.name + ': ' + f.expr,
          answer: f.note,
          steps: [f.expr, f.note],
          workspaceType: sec.strand === 'geometry' ? 'coordinate_grid' : (sec.strand === 'algebra' ? 'equation_steps' : 'box'),
        });
      });
      sec.workedUnitIds.forEach(function (uid) {
        var u = unitById(uid);
        if (u && u.workedModel) {
          workedExamples.push({
            title: u.workedModel.heading,
            prompt: u.workedModel.problem || '',
            steps: Array.isArray(u.workedModel.steps) ? u.workedModel.steps : [],
          });
        }
      });
    });
    return {
      title: title,
      subtitle: 'Formulas, Worked Models & Key Math Vocabulary',
      mode: 'practice',
      homeLanguages: homeLangs,
      bilingualGlossary: gloss,
      workedExamples: workedExamples,
      items: items,
    };
  }

  var api = {
    version: VERSION,
    ACTIVITY_IDS: ACTIVITY_IDS,
    MEASURE: MEASURE,
    RESCUE_TOKENS: RESCUE_TOKENS,
    STRANDS: STRANDS,
    DIAG_CODES: DIAG_CODES,
    ERROR_ANALYSIS_CASES: ERROR_ANALYSIS_CASES,
    PERFORMANCE_TASKS: PERFORMANCE_TASKS,
    UNITS: UNITS,
    FORM_B_UNITS: FORM_B_UNITS,
    SECONDARY_GLOSSARY_DEFS: SECONDARY_GLOSSARY_DEFS,
    STUDY_GUIDE_FORMULAS: STUDY_GUIDE_FORMULAS,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    areEquivalent: areEquivalent,
    unitById: unitById,
    unitsForStrand: unitsForStrand,
    getUnitItems: getUnitItems,
    errorAnalysisForUnit: errorAnalysisForUnit,
    performanceTaskForUnit: performanceTaskForUnit,
    buildSecondaryGlossaryEntries: buildSecondaryGlossaryEntries,
    allBuiltInPrompts: allBuiltInPrompts,
    generateTransferProblem: generateTransferProblem,
    autoSolveMathLine: autoSolveMathLine,
    parseCustomProblemSet: parseCustomProblemSet,
    buildLesson: buildLesson,
    buildHtml: buildHtml,
    buildTeacherKeyHtml: buildTeacherKeyHtml,
    buildTeacherAnswerKeyHtml: buildTeacherKeyHtml,
    buildStudyGuideHtml: buildStudyGuideHtml,
    buildStudyGuideDocxModel: buildStudyGuideDocxModel,
    buildVisualMathDocxModel: buildVisualMathDocxModel,
    buildHsVisualSvg: buildHsVisualSvg,
    diagnoseEquationStepError: diagnoseEquationStepError,
    buildTier1BundleZip: buildTier1BundleZip,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketMathSecondary = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
