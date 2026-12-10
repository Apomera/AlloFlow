/**
 * Formulas and raised or lowered text as plain text, for the full-text importers
 * (Pressbooks and Wikibooks). Formulas: LaTeX and MathML ("\\frac{1}{5}" -> "1/5").
 * Raised text: "10<sup>-10</sup>" -> "10⁻¹⁰".
 */
'use strict';
// Simple LaTeX as readable text ("\frac{1}{5}" -> "1/5"). Pages hold it as [latex] shortcodes,
// \( \) delimiters, or the alt text of formula images; unknown commands stay as written.
const LATEX_SYMBOLS = {
  times: '×', div: '÷', cdot: '·', mid: '|', sim: '~', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', pm: '±',
  approx: '≈', ldots: '…', dots: '…', cdots: '…', propto: '∝', infty: '∞', rightarrow: '→', to: '→', leftarrow: '←',
  Rightarrow: '⇒', leftrightarrow: '↔', degree: '°', cap: '∩', cup: '∪', neg: '¬', lnot: '¬', wedge: '∧', land: '∧', vee: '∨',
  lor: '∨', supset: '⊃', subset: '⊂', equiv: '≡', therefore: '∴', in: '∈', sum: 'Σ', prod: 'Π', partial: '∂', Delta: 'Δ',
  delta: 'δ', alpha: 'α', beta: 'β', gamma: 'γ', Gamma: 'Γ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ',
  pi: 'π', rho: 'ρ', sigma: 'σ', Sigma: 'Σ', tau: 'τ', phi: 'φ', Phi: 'Φ', omega: 'ω', Omega: 'Ω', eta: 'η', kappa: 'κ',
  chi: 'χ', psi: 'ψ', nu: 'ν', xi: 'ξ', zeta: 'ζ', circ: '°', prime: '′', succ: '≻', prec: '≺', succsim: '≿', precsim: '≾',
  succeq: '⪰', preceq: '⪯', ast: '*', forall: '∀', exists: '∃', emptyset: '∅', notin: '∉', subseteq: '⊆', supseteq: '⊇',
  Leftrightarrow: '⇔', Longleftrightarrow: '⟺', iff: '⟺', Longrightarrow: '⟹', implies: '⟹', Leftarrow: '⇐', longrightarrow: '⟶',
  mapsto: '↦', between: '≬', cdotp: '·', bullet: '•', vert: '|', lvert: '|', rvert: '|', langle: '⟨', rangle: '⟩',
  gt: '>', lt: '<', int: '∫', iint: '∬', oint: '∮', angle: '∠', triangle: '△', simeq: '≃', cong: '≅', checkmark: '✓',
  perp: '⊥', parallel: '∥', nabla: '∇', ll: '≪', gg: '≫', leqslant: '≤', geqslant: '≥', ell: 'ℓ', hbar: 'ħ',
  uparrow: '↑', downarrow: '↓', flat: '♭', natural: '♮', sharp: '♯', textgreater: '>', textless: '<', surd: '√',
};
// Signs that sit against the next term as in print ("\int r" -> "∫r", "\Delta G" -> "ΔG"); other signs get spaces.
const LATEX_JOINS = /^[Ͱ-Ͽ∞∂°′*∫∬∮∠△∇ℓħ↑↓♭♮♯√]$/;
const ZERO_WIDTH = new RegExp('[' + String.fromCharCode(0x200b) + '-' + String.fromCharCode(0x200d) + String.fromCharCode(0xfeff) + ']', 'g');
const MARK_OVER = { '^': 0x302, 'ˆ': 0x302, '¯': 0x304, '-': 0x304, '→': 0x20d7 };
// A label over or under a term: a hat or bar is an accent ("ŷ"), a sum's limits are its index ("Σ_(i = 1)^n"),
// anything else follows the term: "0, (zero)".
function stacked(kind, label, term) {
  const a = label.trim();
  const b = term.trim();
  if (!a) return b;
  if (kind !== 'underset' && MARK_OVER[a] && /^[A-Za-zͰ-Ͽ]$/.test(b)) return b + String.fromCharCode(MARK_OVER[a]);
  if (/^(?:[ΣΠ]|\\?(?:lim|max|min))(?:[_^]\S*(?: = \S+)?)?$/.test(b)) return b + (kind === 'underset' ? '_' : '^') + '{' + a.replace(/\s+/g, ' ') + '} ';
  return b + ' (' + a + ')';
}
function latexToText(src) {
  let s = String(src || '').replace(ZERO_WIDTH, '');
  // An index of nothing but spaces prints nothing.
  s = s.replace(/[\^_]\s*\{\s*(?:\\text\s*\{\s*\})?\s*\}/g, '');
  // One term stays bare in a fraction ("6.9%", "2,900", "2π", "x_1", "P(E)", "sin(θ)", "(a+b)"); anything longer
  // gets brackets, "n(1-n)" too (a product, where "f(x)" with a function's name is not).
  const ONE_TERM = /^(?:[0-9A-Za-zͰ-Ͽ.%$′∂]|\\[%$]|\d,(?=\d{3}))+$|^[A-Za-zͰ-Ͽ∂]+(?=[_^])(?:_[A-Za-z0-9.]+)?(?:\^[A-Za-z0-9.*′]+)?$|^(?:[A-Za-z]{2,}|[fghFGHPUVEL])\([^()]*\)$|^\([^()]*\)$/;
  const group = (x) => (!x.trim() || ONE_TERM.test(x.trim()) ? x.trim() : '(' + x.trim() + ')');
  const root = (n, x) => (n ? (n.trim() === '3' ? '∛' : n.trim() === '4' ? '∜' : n.trim() + '√') : '√') +
    (/^([A-Za-z]|\d+(\.\d+)?)$/.test(x.trim()) ? x.trim() : '(' + x.trim() + ')');
  // Alt text can hold HTML tags and its own \( \); "vii^{o}" is "vii°".
  s = s.replace(/<\/?(?:em|i|b|strong|sub|sup|span)>/gi, '').replace(/(^|[^\\])\\[()]/g, '$1').replace(/\^\s*(?:\{\s*o\s*(\d*)\s*\}|o(?![A-Za-z]))/g, '°$1');
  // "~" is a space in LaTeX ("1.609~km"); a literal tilde is written \sim.
  s = s.replace(/(^|[^\\])~/g, '$1 ').replace(/(^|[^\\])~/g, '$1 ');
  s = s.replace(/\^\s*\{?\s*(?:\\circ|∘)\s*\}?/g, '°');
  s = s.replace(/\\(left|right|displaystyle|textstyle|scriptstyle|tiny|scriptsize|footnotesize|small|normalsize|large|Large|LARGE|huge|Huge|[bB]igg?[lr]?|hline|hfill|nonumber|notag|nolimits|limits)(?![a-zA-Z])/g, '');
  // Spacers and labels print nothing (a spacer still separates "10^12" from "Ω"); an equation number prints after it.
  s = s.replace(/\\(phantom|hphantom|vphantom|hspace\*?|vspace\*?)\s*\{(?:[^{}]|\{[^{}]*\})*\}/g, ' ').replace(/\\(rule|label)\s*(\{[^{}]*\}\s*)+/g, ' ')
    .replace(/\\tag\*?\s*\{([^{}]*)\}/g, '   ($1)');
  // Aligned rows ("A & B \\ C & D") become "A = B; C = D" when the column spec puts "=" between columns. A grid in
  // brackets is a matrix: "(a, b; c, d)". Innermost first, so a matrix inside an equation keeps its own rows.
  const ROWS = /\\begin\{(array|aligned|align\*?|eqnarray\*?|equation\*?|gather\*?|gathered|multline\*?|alignat\*?|split|cases|smallmatrix|[pbvV]?matrix)\}(?:\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\})?((?:(?!\\begin\{)[\s\S])*?)\\end\{\1\}/g;
  for (let i = 0, before = ''; i < 6 && before !== s; i++) {
    before = s;
    s = s.replace(ROWS, (m, env, spec, body, at, all) => {
      const grid = /matrix$/.test(env) || (env === 'array' && /[([|]\s*$/.test(all.slice(0, at)));
      const sep = spec && /@\{\{\}([^{}]*)\{\}\}/.exec(spec);
      const amp = grid ? ', ' : sep ? ' ' + sep[1] + ' ' : env === 'array' || env === 'cases' ? ' ' : '';
      const rows = body.split(/\\\\(?:\[[^\]]*\])?/).filter((row) => row.trim()).map((row) => {
        // A row with an empty left column continues the one above: "= 200/2,900", not "= = 6.9".
        const lead = /^\s*&/.test(row);
        const out = row.replace(/^\s*&/, '').replace(/(^|[^\\])&/g, '$1' + amp).trim();
        return lead && amp.trim() && !out.startsWith(amp.trim()) ? amp.trim() + ' ' + out : out;
      }).join('; ');
      if (env === 'smallmatrix' && !/&/.test(body)) return rows.replace(/; /g, '/');
      const fence = { pmatrix: '()', bmatrix: '[]', vmatrix: '||', Vmatrix: '‖‖' }[env];
      return fence ? fence[0] + rows + fence[1] : rows;
    });
  }
  // A line break outside any grid is a space; "\sin{A}" is "\sin A", so its braces do not block a fraction.
  s = s.replace(/\\\\(?:\[[^\]]*\])?/g, ' ')
    .replace(/\\(sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|log|ln|exp)\s*\{([^{}]*)\}/g, (m, fn, x) => '\\' + fn + ' ' + x);
  // "I _ { 1 }" is "I_{1}".
  s = s.replace(/\s*([\^_])\s*/g, '$1');
  // Accents become combining marks on each letter ("\bar{u}" -> "ū"); again after symbols, for "\bar{\rho}".
  const ACCENT = { bar: 0x304, overline: 0x305, hat: 0x302, widehat: 0x302, tilde: 0x303, widetilde: 0x303, vec: 0x20d7, dot: 0x307, ddot: 0x308 };
  const accents = (t) => t.replace(/\\(bar|overline|hat|widehat|tilde|widetilde|vec|dot|ddot)(?![a-zA-Z])\s*(?:\{\s*([A-Za-z0-9Ͱ-Ͽ]+)([_^][A-Za-z0-9]+)?\s*\}|([A-Za-z0-9Ͱ-Ͽ]))/g,
    (m, name, group, index, one) => (group || one).split('').map((ch) => ch + String.fromCharCode(ACCENT[name])).join('') + (index || ''));
  s = accents(s);
  // Letters (Greek, infinity) join the next symbol as in print ("\Delta G" -> "ΔG"); operators get spaces.
  // Done first, so a group after a symbol ("\delta{L}") is a plain group, not a command's argument.
  s = accents(s.replace(/\\([a-zA-Z]+)\s*/g, (m, name) => {
    if (!Object.prototype.hasOwnProperty.call(LATEX_SYMBOLS, name)) return m;
    const sign = LATEX_SYMBOLS[name];
    return LATEX_JOINS.test(sign) ? sign : ' ' + sign + ' ';
  }).replace(/\^′/g, '′'));
  for (let i = 0, before = ''; i < 20 && before !== s; i++) {
    before = s;
    s = accents(s).replace(/\\(text|mathrm|textrm|mathit|textit|mathbf|textbf|mathsf|textsf|texttt|emph|mathcal|mathscr|mathbb|boldsymbol|bm|operatorname|mbox|mathrel|mathbin|mathop|mathord)\s*\{([^{}]*)\}/g, '$2')
      .replace(/\\[dt]?binom\s*(?:\{([^{}]*)\}|([A-Za-z0-9]))\s*(?:\{([^{}]*)\}|([A-Za-z0-9]))/g, (m, a, b, c, d) => '(' + (a || b).trim() + ' choose ' + (c || d).trim() + ')')
      .replace(/\\(stackrel|overset|underset)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (m, kind, a, b) => stacked(kind, a, b))
      .replace(/\\(?:over|under)brace\s*\{([^{}]*)\}(?:[\^_]\{([^{}]*)\})?/g, (m, b, a) => b.trim() + (a && a.trim() ? ' (' + a.trim() + ')' : ''))
      .replace(/\\sqrt\s*(?:\[([^\]]*)\])?\s*\{([^{}]*)\}/g, (m, n, x) => root(n, x))
      // A product on top needs no brackets ("2(a-b)/ρ"); underneath it does ("dn/(n(1-n))").
      .replace(/\\(?:[dts]?frac)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (m, a, b) => (/^[0-9A-Za-zͰ-Ͽ_]*\([^()]*\)$/.test(a.trim()) ? a.trim() : group(a)) + '/' + group(b))
      .replace(/\\(?:[dts]?frac)\s*(\d)(\d)/g, '$1/$2')
      .replace(/([\^_])\{([^{}]*)\}/g, (m, mark, x) => mark + (/^[A-Za-z0-9Ͱ-Ͽ∞∅.*′']*$|^\([^()]*\)$/.test(x.trim()) ? x.trim() : '(' + x.trim() + ')'))
      // A bare group ("{ Q }_2") that is no command's argument: drop its braces so \frac can match.
      .replace(/(?<!(?:\\[A-Za-z]+|[}\]^_@\\])\s*)\{([^{}]*)\}/g, (m, x) => x.trim());
  }
  // A style command with no braces ("\mathrm d") prints nothing itself.
  s = s.replace(/\\(?:text|mathrm|textrm|mathit|textit|mathbf|textbf|mathsf|mathcal|mathbb|boldsymbol)(?![a-zA-Z])\s*/g, '').replace(/\\(?:q?quad|enspace|thinspace|enskip)(?![a-zA-Z])|\\[;,: ]/g, ' ').replace(/\\!/g, '').replace(/\\([%$&#_{}])/g, '$1');
  // Function names print as words; a \sqrt left without braces (broken source) is still a root.
  s = s.replace(/\\(sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|log|ln|exp|min|max|lim|det|gcd)(?![a-zA-Z])\s*/g, ' $1 ').replace(/\\sqrt(?![a-zA-Z])\s*/g, '√')
    .replace(/\b(sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|log|ln|exp) \(/g, '$1(').replace(/\b(lim|max|min) (?=[_^])/g, '$1');
  s = s.replace(/(^|[^\\])[{}]/g, '$1').replace(/(^|[^\\])[{}]/g, '$1').replace(/\^\((′+)\)|\^(′+)/g, '$1$2');
  s = s.replace(/\s*([=<>≤≥≠≈∝→⇒↔≡×÷⇔⟺⟹⇐⟶≿≾≻≺])\s*/g, ' $1 ').replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
    .replace(/\s+([.,;:!?°])/g, '$1').replace(/([~¬])\s+/g, '$1');
  s = s.trim();
  // Stacked digits alone are a time signature or figures in music: "^4_4" is "4/4".
  const STACK = /\^\(?(\d+)\)?_\(?(\d+)\)?/g;
  return /\d/.test(s) && !s.replace(STACK, '').replace(/[\s.,;)]/g, '') ? s.replace(STACK, '$1/$2') : s;
}
const LATEX_IN_TEXT = /\[latex\]([\s\S]*?)\[\/latex\]|\\\(([\s\S]*?)\\\)/g;
function latexInText(text) {
  // Rendered math has space around it even when the source has none ("fraction[latex]..[/latex]to").
  return String(text).replace(LATEX_IN_TEXT, (m, a, b, at, all) => {
    const out = latexToText(a !== undefined ? a : b);
    return (/[\p{L}\p{N}]/u.test(all.charAt(at - 1)) ? ' ' : '') + out + (/[\p{L}\p{N}]/u.test(all.charAt(at + m.length)) ? ' ' : '');
  });
}

// MathML (<math>) as LaTeX, for latexToText. Its raw text runs together ("P+12ρV2=P0" for P + ½ρV² = P₀).
const MATHML_INVISIBLE = new RegExp('[' + String.fromCharCode(0x2061) + '-' + String.fromCharCode(0x2064) + String.fromCharCode(0x200b) + ']', 'g');
const MATHML_ACCENT = { '¯': 'bar', '‾': 'bar', '_': 'bar', '^': 'hat', 'ˆ': 'hat', '~': 'tilde', '˜': 'tilde', '→': 'vec', '⃗': 'vec', '˙': 'dot', '.': 'dot', '¨': 'ddot' };
function mathmlToLatex(node) {
  if (!node || node.nodeType !== 1) return node && node.nodeType === 3 ? node.textContent.trim() : '';
  const kids = Array.from(node.children);
  const tex = (el) => (el ? mathmlToLatex(el) : '');
  const chars = (t) => String(t).replace(MATHML_INVISIBLE, '').replace(/[\\{}&%#$]/g, (c) => (c === '\\' ? ' ' : '\\' + c));
  // A base of several terms keeps its brackets under an exponent: "(a+b)^2", not "a+b^2".
  const base = (el) => {
    const t = tex(el).trim();
    return el && el.children.length > 1 && !/^(\(.*\)|\[.*\]|\\\{.*\\\}|\|.*\|)$/.test(t) ? '(' + t + ')' : '{' + t + '}';
  };
  switch (node.localName) {
    case 'annotation': case 'annotation-xml': case 'mphantom': case 'none': case 'mprescripts': return '';
    case 'semantics': return tex(kids[0]);
    case 'mi': case 'mn': case 'ms': return chars(node.textContent);
    case 'mo': {
      // Operators are spaced as in print ("P_0 − P"); a comma is followed by a space.
      const t = chars(node.textContent).trim();
      return /^[+−\-=<>≤≥≠≈±×÷·]$/.test(t) ? ' ' + t + ' ' : /^[,;]$/.test(t) ? t + ' ' : t;
    }
    case 'mtext': return ' \\text{' + chars(node.textContent) + '} ';
    case 'mspace': return ' ';
    case 'mfrac': return '\\frac{' + tex(kids[0]) + '}{' + tex(kids[1]) + '}';
    case 'msup': return base(kids[0]) + '^{' + tex(kids[1]) + '}';
    case 'msub': return base(kids[0]) + '_{' + tex(kids[1]) + '}';
    case 'msubsup': return base(kids[0]) + '_{' + tex(kids[1]) + '}^{' + tex(kids[2]) + '}';
    // Limits under and over a sign ("∑ from i = 1 to n") end before the next term: "Σ_(i = 1)^n x_i".
    case 'munderover': return base(kids[0]) + '_{' + tex(kids[1]) + '}^{' + tex(kids[2]) + '} ';
    case 'munder': return base(kids[0]) + '_{' + tex(kids[1]) + '} ';
    case 'mover': {
      const over = (kids[1] && kids[1].textContent || '').trim();
      return MATHML_ACCENT[over] ? '\\' + MATHML_ACCENT[over] + '{' + tex(kids[0]) + '}' : '\\stackrel{' + tex(kids[1]) + '}{' + tex(kids[0]) + '}';
    }
    case 'msqrt': return '\\sqrt{' + kids.map(tex).join('') + '}';
    case 'mroot': return '\\sqrt[' + tex(kids[1]) + ']{' + tex(kids[0]) + '}';
    case 'mfenced': {
      const seps = (node.getAttribute('separators') || ',').replace(/\s/g, '');
      return chars(node.getAttribute('open') || '(') + kids.map((k, i) => (i ? (seps[Math.min(i - 1, seps.length - 1)] || '') + ' ' : '') + tex(k)).join('') +
        chars(node.getAttribute('close') || ')');
    }
    case 'mtable': {
      const rows = kids.filter((r) => /^m(labeled)?tr$/.test(r.localName))
        .map((r) => Array.from(r.children).slice(r.localName === 'mlabeledtr' ? 1 : 0).map(tex).join(' & '));
      const cols = Math.max(1, ...rows.map((r) => r.split(' & ').length));
      return '\\begin{array}{' + 'c'.repeat(cols) + '}' + rows.join(' \\\\ ') + '\\end{array}';
    }
    // A unit after a number is a word apart ("100 m/s"); a single italic letter is a factor ("2x").
    default: return kids.length ? kids.map((k, i) => (i && kids[i - 1].localName === 'mn' && k.localName === 'mi' &&
      (k.textContent.trim().length > 1 || k.getAttribute('mathvariant') === 'normal') ? ' ' : '') + tex(k)).join('') : chars(node.textContent);
  }
}
// Raised and lowered text keeps its meaning: "10<sup>-10</sup>" is "10⁻¹⁰", not "10-10"; "C<sub>6</sub>" is "C₆";
// "T<sub>alt</sub>" is "T_alt", as in formulas. (Footnote marks, ordinals and ™ stay plain text.)
const RAISED = { sup: '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁼⁽⁾', sub: '₀₁₂₃₄₅₆₇₈₉₊₋₋₌₍₎' };
// One raised small letter in a phonetic spelling or after a number is a modifier letter ("[pʰ]", "2ⁿ"); elsewhere
// it is written "^" like other indexes, so allele names stay alike ("k^br", "k^y"). Code points, so an editor cannot
// swap the letters.
const MODIFIER = { a: 0x1d43, b: 0x1d47, c: 0x1d9c, d: 0x1d48, e: 0x1d49, f: 0x1da0, g: 0x1d4d, h: 0x2b0, i: 0x2071, j: 0x2b2,
  k: 0x1d4f, l: 0x2e1, m: 0x1d50, n: 0x207f, o: 0x1d52, p: 0x1d56, r: 0x2b3, s: 0x2e2, t: 0x1d57, u: 0x1d58, v: 0x1d5b, w: 0x2b7,
  x: 0x2e3, y: 0x2b8, z: 0x1dbb };
// Returns '' to leave the text plain: words ("SMITH" marking pitch), notes ("Notes:"), marks ("<w>"), and an index
// with no term before it ("(<sub>RT</sub>)").
function raisedText(t, up, before) {
  const map = up ? RAISED.sup : RAISED.sub;
  // A mark after the index stays outside it: "O<sub>2 →</sub>" is "O₂ →", "<sup>16,</sup>" is "¹⁶,".
  const tail = /[\s,.;:→⟶–-]*$/.exec(t)[0].replace(/^[–-]$/, '');
  const core = t.slice(0, t.length - tail.length);
  // An en dash after a charge is a minus sign ("SO₄<sup>2–</sup>").
  const at = (ch) => '0123456789+-−=()–'.indexOf(ch);
  if (core && Array.from(core).every((ch) => at(ch) >= 0)) return Array.from(core).map((ch) => map[ch === '–' ? 11 : at(ch)]).join('') + tail;
  const term = /[\p{L}\p{N})\]]$/u.test(before);
  if (up && MODIFIER[t] && (/\d$/.test(before) || /[[/][^\s\]/]*$/.test(before))) return String.fromCharCode(MODIFIER[t]);
  if (!term || /[<>:;!?]/.test(t) || t.length > 25 || t.split(' ').length > 3) return '';
  // Raised letters read as an exponent only with a digit or sign ("-kt", "2x"), or as a short index ("K^B", "k^br");
  // two raised capitals mark pitch ("CHI<sup>CA</sup>GO").
  if (up && !/[\d+\-−=]/.test(t) && !(t.length === 1 || (t.length === 2 && /[a-z]/.test(t)))) return '';
  return (up ? '^' : '_') + (/^[\p{L}\p{N}.′*]+$/u.test(t) ? t : '(' + t + ')');
}
// The text just before or after a node, across inline wrappers ("<em>C</em><em><sup>W</sup>").
// Before: up to 40 characters of the paragraph, so a phonetic bracket a few nodes back still counts ("[g<em>o</em><sup>w</sup>").
function textBeside(node, after) {
  const block = (n) => !n || /^(p|li|td|th|div|section|blockquote|figcaption|h\d)$/i.test(n.localName || '');
  if (!after) {
    let s = '';
    for (let n = node; n && !block(n); n = n.parentNode) {
      for (let p = n.previousSibling; p; p = p.previousSibling) { s = p.textContent + s; if (s.length > 40) return s; }
    }
    return s;
  }
  let n = node;
  while (n && !n.nextSibling && !block(n.parentNode)) n = n.parentNode;
  return n && n.nextSibling ? n.nextSibling.textContent : '';
}
function mathmlToText(math) {
  const note = Array.from(math.querySelectorAll('annotation')).find((a) => /tex/i.test(a.getAttribute('encoding') || ''));
  return latexToText(note ? note.textContent : mathmlToLatex(math));
}

// Raised and lowered text inside `root`, replaced in place. Footnote marks keep their text.
function raiseScripts(root, doc) {
  root.querySelectorAll('sup, sub').forEach((el) => {
    if (el.querySelector('a') || el.closest('a') || /footnote|reference/i.test(el.className)) return;
    const t = el.textContent.replace(/\s+/g, ' ').trim();
    const before = textBeside(el, false);
    const after = textBeside(el, true);
    // A raised "o" (or Greek omicron, or º) before a temperature scale is a degree sign ("288 <sup>o</sup>K").
    if (el.localName === 'sup' && /^[oOοº°]$/.test(t) && /^\s?[CFKR]\b/.test(after)) { el.replaceWith(doc.createTextNode('°')); return; }
    if (!/[\p{L}\p{N}]/u.test(t) || /^(st|nd|rd|th)$/i.test(t) || (/\d$/.test(before) && /^(e|er|re|ère|ème|eme|ième|ieme|o|a)$/i.test(t)) || /^(TM|SM)$/.test(t)) return;
    const raised = raisedText(t, el.localName === 'sup', before);
    if (raised) el.replaceWith(doc.createTextNode(raised));
  });
}

module.exports = { latexToText, latexInText, mathmlToLatex, mathmlToText, raisedText, textBeside, raiseScripts };
