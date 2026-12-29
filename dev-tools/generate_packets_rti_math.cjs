'use strict';
// Fixed candidates for the RTI study. Reuses Core A-C slot blueprints (locking one shared
// slotSequence across A-X per grade) while excluding Core A-C items where pool size permits,
// constraining borrow-across-zero counts, capping QD same-side streaks <= 3, and upgrading
// secondary (Grades 6-8+) forms to genuine middle-grades computation (signed integers,
// exponents/order of operations, rational percents/fractions of quantities, and multi-digit ops).
const fs = require('node:fs');
const path = require('node:path');
const { build: buildCore, blueprints, buildGrade, mulberry32 } = require('./generate_fixed_math_probe_forms.cjs');
const target = path.resolve(__dirname, '../packets_rti_math.js');
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWX';
const MINUS = '\u2212';
const TIMES = '\u00d7';
const DIV = '\u00f7';

function foundations(seed) {
  // Grades 6-8 computation probe (30 items = 5 parallel 6-slot cycles, 90 answer digits total;
  // fixed answer-width signature '333243'.repeat(5) across all 24 forms A-X, strictly more
  // rigorous than Grade 5's 82-digit whole-number probe while keeping integer answers for
  // standardized CBM digits-correct-per-minute scoring).
  const rand = mulberry32(seed);
  const pick = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const choose = (arr) => arr[Math.floor(rand() * arr.length)];
  const expr = (display, answer, tag) => ({ display, answer, _tag: tag });
  const comp = (a, op, b) => ({
    a, op, b, symbol: { add: '+', sub: MINUS, mul: TIMES, div: DIV }[op],
    answer: { add: a + b, sub: a - b, mul: a * b, div: a / b }[op]
  });
  const problems = [], seen = new Set(), answers = new Map();
  // Five identical 6-slot cycles with fixed answer widths: [3, 3, 3, 2, 4, 3] = 18 digits/cycle -> 90 digits/form.
  for (let cycle = 0; cycle < 5; cycle++) {
    const slots = [
      // Slot 0 (3 answer digits): Signed integer addition/subtraction — cycles 0,2,4 positive (100..999),
      // cycles 1,3 genuinely negative (-999..-100) so negative-answer & sign-flip fluency is tested on every form.
      () => {
        if (cycle % 2 === 1) {
          if (cycle === 1) {
            const neg = pick(165, 345), pos = pick(25, 118);
            const ans = pos - neg;
            return ans <= -100 && ans >= -999 ? expr(MINUS + neg + ' + ' + pos, ans, 'sint_add_neg') : null;
          }
          const a = pick(24, 118), b = pick(165, 345);
          const ans = a - b;
          return ans <= -100 && ans >= -999 ? expr(a + ' ' + MINUS + ' ' + b, ans, 'sint_sub_neg') : null;
        }
        if (cycle === 0) {
          const neg = pick(16, 89), pos = pick(125, 295);
          const ans = pos - neg;
          return ans >= 100 && ans <= 999 ? expr(MINUS + neg + ' + ' + pos, ans, 'sint_add') : null;
        }
        const a = pick(45, 185), b = pick(24, 96);
        const ans = a + b;
        return ans >= 100 && ans <= 999 ? expr(a + ' ' + MINUS + ' (' + MINUS + b + ')', ans, 'sint_sub') : null;
      },
      // Slot 1 (3 answer digits): Signed integer multiplication — cycles 0,2 negative (-999..-100),
      // cycles 1,3,4 positive (100..999), giving 4/10 (40%) genuinely negative answers in Slots 0-1 per form.
      () => {
        const a = pick(11, 29), b = pick(11, 29);
        if (a % 10 === 0 || b % 10 === 0) return null;
        if (cycle === 0 || cycle === 2) {
          const ans = -(a * b);
          if (ans > -100 || ans < -999) return null;
          return cycle === 0
            ? expr('(' + MINUS + a + ') ' + TIMES + ' ' + b, ans, 'sint_mul_neg')
            : expr(a + ' ' + TIMES + ' (' + MINUS + b + ')', ans, 'sint_mul_neg');
        }
        const ans = a * b;
        return ans >= 100 && ans <= 999 ? expr('(' + MINUS + a + ') ' + TIMES + ' (' + MINUS + b + ')', ans, 'sint_mul') : null;
      },
      // Slot 2 (3 digits): Exponents & order of operations (6.EE.A.1)
      () => {
        if (cycle % 2 === 0) {
          const base = pick(6, 12), f1 = pick(4, 9), f2 = pick(6, 15);
          const ans = base * base + f1 * f2;
          return ans >= 100 && ans <= 999 ? expr(base + '\u00b2 + ' + f1 + ' ' + TIMES + ' ' + f2, ans, 'ooo_exp') : null;
        }
        const k = pick(3, 8), hi = pick(24, 49), lo = pick(6, 17), addend = pick(15, 65);
        const ans = k * (hi - lo) + addend;
        return ans >= 100 && ans <= 999 ? expr(k + ' ' + TIMES + ' (' + hi + ' ' + MINUS + ' ' + lo + ') + ' + addend, ans, 'ooo_par') : null;
      },
      // Slot 3 (2 digits): Fraction or benchmark percent of a whole number (6.RP.A.3 / 7.NS.A.2)
      () => {
        if (cycle % 2 === 0) {
          const [num, den] = choose([[3, 4], [2, 3], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8], [7, 8]]);
          const whole = den * pick(4, 15);
          const ans = (whole / den) * num;
          return ans >= 10 && ans <= 99 ? expr(num + '/' + den + ' of ' + whole, ans, 'rat_frac') : null;
        }
        const pct = choose([15, 20, 25, 30, 35, 40, 45, 60, 75, 80]);
        const base = pick(2, 16) * 20;
        const ans = (pct * base) / 100;
        return Number.isInteger(ans) && ans >= 10 && ans <= 99 ? expr(pct + '% of ' + base, ans, 'rat_pct') : null;
      },
      // Slot 4 (4 digits): Multi-digit multiplication (3-digit x 2-digit, 6.NS.B.2)
      () => {
        const a = pick(112, 389), b = pick(12, 29);
        if (a % 10 === 0 || b % 10 === 0) return null;
        const ans = a * b;
        return ans >= 1000 && ans <= 9999 ? comp(a, 'mul', b) : null;
      },
      // Slot 5 (3 digits): Multi-digit exact division or linear evaluation (4-digit / 2-digit -> 3-digit quotient)
      () => {
        const d = pick(12, 36), q = pick(102, 249);
        if (d % 10 === 0 || q % 10 === 0) return null;
        const n = d * q;
        return n >= 1000 && n <= 9999 ? comp(n, 'div', d) : null;
      }
    ];
    for (const make of slots) {
      let accepted = false;
      for (let i = 0; i < 1200; i++) {
        const raw = make();
        if (!raw) continue;
        const p = raw._tag ? { display: raw.display, answer: raw.answer } : raw;
        const key = p.display ? p.display : [p.op, p.op === 'div' ? p.a : Math.max(p.a, p.b), p.op === 'div' ? p.b : Math.min(p.a, p.b)].join('/');
        const count = answers.get(p.answer) || 0;
        if (seen.has(key) || count >= 2 || problems.at(-1)?.answer === p.answer) continue;
        seen.add(key);
        answers.set(p.answer, count + 1);
        problems.push(p);
        accepted = true;
        break;
      }
      if (!accepted) throw new Error('Check the secondary form pool');
    }
  }
  return { version: 2, timeLimit: 120, problems };
}

function make() {
  const core = buildCore();
  const banks = {};
  for (const [i, bp] of blueprints().entries()) {
    const group = banks[bp.bank] ||= {};
    const forms = group[bp.grade] = {};
    const coreSeq = core.sequences[bp.bank][bp.grade];
    const coreForms = core.data[bp.bank][bp.grade];
    const excludeKeys = new Set();
    const excludeTwins = new Set();
    const globalUsage = new Map();
    for (const fKey of ['A', 'B', 'C']) {
      for (const item of coreForms[fKey].problems) {
        const norm = item.left !== undefined ? { lo: Math.min(item.left, item.right), hi: Math.max(item.left, item.right) } : item;
        excludeKeys.add(bp.key(norm));
        if (bp.twin) excludeTwins.add(bp.twin(norm));
      }
    }
    let next = 3;
    for (let seed = 50000 + i * 1000; next < letters.length; seed++) {
      if (seed >= 52000 + i * 1000) throw new Error('Insufficient candidate forms for ' + bp.bank + ' ' + bp.grade);
      const trio = buildGrade(bp, seed, { slotSeq: coreSeq, excludeKeys, excludeTwins, globalUsage });
      if (!trio) continue;
      for (const { problems, timeLimit, version } of Object.values(trio.forms)) {
        forms[letters[next++]] = { version, timeLimit, problems };
        for (const item of problems) {
          const norm = item.left !== undefined ? { lo: Math.min(item.left, item.right), hi: Math.max(item.left, item.right) } : item;
          const k = bp.key(norm);
          globalUsage.set(k, (globalUsage.get(k) || 0) + 1);
        }
      }
    }
  }
  banks.MATH_PROBE_BANKS.secondary = Object.fromEntries([...letters].map((f, i) => [f, foundations(28700 + i)]));
  return banks;
}

function source() {
  const rows = ['// Generated by dev-tools/generate_packets_rti_math.cjs. Fixed pilot forms only.',
    '(function (root) {', '  root.AlloRTIMath = {'];
  for (const [bank, levels] of Object.entries(make())) {
    rows.push('    ' + bank + ': {');
    for (const [grade, forms] of Object.entries(levels)) {
      rows.push('      "' + grade + '": {');
      for (const [letter, form] of Object.entries(forms)) rows.push('        ' + letter + ': ' + JSON.stringify(form) + ',');
      rows.push('      },');
    }
    rows.push('    },');
  }
  return rows.concat('  };', "})(typeof window === 'object' ? window : globalThis);", '').join('\n');
}
if (require.main === module) {
  const js = source();
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== js) throw new Error('Regenerate packets_rti_math.js');
  } else fs.writeFileSync(target, js);
  console.log('Packets RTI math bank OK');
}
module.exports = { make, source, foundations };
