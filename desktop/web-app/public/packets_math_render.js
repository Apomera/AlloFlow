// AlloFlow Packets: Pure-DOM Semantic MathML, Spoken-Math Normalizer & Visual Model Table Disclosures.
// Pure DOM only (no HTML string sinks, no inline styles, connect-src 'none').
// Compatible with embedSource() compaction for self-contained offline student files.
(function (root) {
  'use strict';

  function createMathRenderRuntime(hostRoot) {
    var MATHML_NS = ['http:', '', 'www.w3.org', '1998', 'Math', 'MathML'].join('/');
    var INVISIBLE_TIMES = '\u2062';
    var INVISIBLE_PLUS = '\u2064';
    var MINUS_SIGN = '\u2212';
    var TIMES_SIGN = '\u00d7';
    var DIVIDE_SIGN = '\u00f7';

    var SUPERSCRIPT_MAP = {
      '\u2070': '0', '\u00b9': '1', '\u00b2': '2', '\u00b3': '3',
      '\u2074': '4', '\u2075': '5', '\u2076': '6', '\u2077': '7',
      '\u2078': '8', '\u2079': '9', '\u207a': '+', '\u207b': '-',
      '\u207d': '(', '\u207e': ')', '\u207f': 'n'
    };

    var ORDINALS = {
      1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th',
      6: '6th', 7: '7th', 8: '8th', 9: '9th', 10: '10th'
    };

    var DENOM_SINGULAR = {
      2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth',
      7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
      12: 'twelfth', 16: 'sixteenth', 20: 'twentieth', 100: 'hundredth'
    };

    var DENOM_PLURAL = {
      2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths',
      7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths',
      12: 'twelfths', 16: 'sixteenths', 20: 'twentieths', 100: 'hundredths'
    };

    function escXml(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function normalizeInput(raw) {
      var s = String(raw == null ? '' : raw).trim();
      if (!s) return '';
      s = s.replace(/^\$\$([\s\S]*)\$\$$/, '$1');
      s = s.replace(/^\$([\s\S]*)\$$/, '$1');
      s = s.replace(/^\\\[([\s\S]*)\\\]$/, '$1');
      s = s.replace(/^\\\(([\s\S]*)\\\)$/, '$1');
      s = s.replace(/\\times\b/g, TIMES_SIGN);
      s = s.replace(/\\div\b/g, DIVIDE_SIGN);
      s = s.replace(/\\cdot\b/g, '\u00b7');
      s = s.replace(/\\leq\b|\\le\b/g, '\u2264');
      s = s.replace(/\\geq\b|\\ge\b/g, '\u2265');
      s = s.replace(/\\neq\b|\\ne\b/g, '\u2260');
      s = s.replace(/\\approx\b/g, '\u2248');
      s = s.replace(/\\pm\b/g, '\u00b1');
      s = s.replace(/\\left\s*/g, '');
      s = s.replace(/\\right\s*/g, '');
      var out = '';
      var i = 0;
      while (i < s.length) {
        if (SUPERSCRIPT_MAP[s.charAt(i)]) {
          var sup = '';
          while (i < s.length && SUPERSCRIPT_MAP[s.charAt(i)]) {
            sup += SUPERSCRIPT_MAP[s.charAt(i)];
            i += 1;
          }
          out += '^{' + sup + '}';
        } else {
          out += s.charAt(i);
          i += 1;
        }
      }
      return out.trim();
    }

    function tokenize(src) {
      var tokens = [];
      var i = 0;
      var len = src.length;
      while (i < len) {
        var ch = src.charAt(i);
        if (/\s/.test(ch)) {
          i += 1;
          continue;
        }
        if (ch === '\\') {
          var cmd = '';
          i += 1;
          while (i < len && /[a-zA-Z]/.test(src.charAt(i))) {
            cmd += src.charAt(i);
            i += 1;
          }
          tokens.push({ type: 'cmd', value: cmd });
          continue;
        }
        if (ch === '\u221a') {
          tokens.push({ type: 'cmd', value: 'sqrt' });
          i += 1;
          continue;
        }
        if (ch === '\u221b') {
          tokens.push({ type: 'cmd', value: 'cbrt' });
          i += 1;
          continue;
        }
        if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < len && /[0-9]/.test(src.charAt(i + 1)))) {
          var num = '';
          var hasDot = false;
          while (i < len && (/[0-9]/.test(src.charAt(i)) || (!hasDot && src.charAt(i) === '.'))) {
            if (src.charAt(i) === '.') hasDot = true;
            num += src.charAt(i);
            i += 1;
          }
          tokens.push({ type: 'num', value: num });
          continue;
        }
        if (/[a-zA-Z]/.test(ch)) {
          var word = '';
          while (i < len && /[a-zA-Z]/.test(src.charAt(i))) {
            word += src.charAt(i);
            i += 1;
          }
          var lower = word.toLowerCase();
          if (lower === 'sqrt' || lower === 'cbrt') {
            tokens.push({ type: 'cmd', value: lower });
          } else if (word.length > 1 && /^(sin|cos|tan|log|ln|abs|mod|gcd|lcm)$/.test(lower)) {
            tokens.push({ type: 'func', value: lower });
          } else {
            for (var c = 0; c < word.length; c += 1) {
              tokens.push({ type: 'ident', value: word.charAt(c) });
            }
          }
          continue;
        }
        if (ch === '_' && src.slice(i, i + 2) === '__') {
          var blank = '';
          while (i < len && src.charAt(i) === '_') {
            blank += '_';
            i += 1;
          }
          tokens.push({ type: 'blank', value: blank });
          continue;
        }
        var two = src.slice(i, i + 2);
        if (two === '<=' || two === '>=' || two === '!=' || two === '+-' || two === '->') {
          var mapped = two === '<=' ? '\u2264' : two === '>=' ? '\u2265' : two === '!=' ? '\u2260' : two === '+-' ? '\u00b1' : '\u2192';
          tokens.push({ type: 'op', value: mapped });
          i += 2;
          continue;
        }
        if (ch === '(' || ch === ')' || ch === '[' || ch === ']' || ch === '{' || ch === '}') {
          tokens.push({ type: 'punct', value: ch });
          i += 1;
          continue;
        }
        if (ch === ',' || ch === ';' || ch === ':' || ch === '^' || ch === '_' || ch === '?') {
          tokens.push({ type: ch === '?' ? 'blank' : 'punct', value: ch });
          i += 1;
          continue;
        }
        if (ch === '-' || ch === MINUS_SIGN || ch === '\u2013' || ch === '\u2014') {
          tokens.push({ type: 'op', value: MINUS_SIGN });
          i += 1;
          continue;
        }
        if (ch === '*' || ch === TIMES_SIGN || ch === '\u00b7' || ch === '\u22c5') {
          tokens.push({ type: 'op', value: TIMES_SIGN });
          i += 1;
          continue;
        }
        if (ch === DIVIDE_SIGN) {
          tokens.push({ type: 'op', value: DIVIDE_SIGN });
          i += 1;
          continue;
        }
        if (ch === '/' || ch === '+' || ch === '=' || ch === '<' || ch === '>' ||
            ch === '\u2264' || ch === '\u2265' || ch === '\u2260' || ch === '\u2248' ||
            ch === '\u00b1' || ch === '%' || ch === '\u2192') {
          tokens.push({ type: 'op', value: ch });
          i += 1;
          continue;
        }
        tokens.push({ type: 'ident', value: ch });
        i += 1;
      }
      return tokens;
    }

    function isRelOp(tok) {
      return tok && tok.type === 'op' && (
        tok.value === '=' || tok.value === '<' || tok.value === '>' ||
        tok.value === '\u2264' || tok.value === '\u2265' || tok.value === '\u2260' ||
        tok.value === '\u2248' || tok.value === '\u2192'
      );
    }

    function isAddOp(tok) {
      return tok && tok.type === 'op' && (tok.value === '+' || tok.value === MINUS_SIGN || tok.value === '\u00b1');
    }

    function isMulOp(tok) {
      return tok && tok.type === 'op' && (tok.value === TIMES_SIGN || tok.value === DIVIDE_SIGN);
    }

    function canStartImplicitFactor(tok) {
      if (!tok) return false;
      if (tok.type === 'ident' || tok.type === 'func' || tok.type === 'cmd') return true;
      if (tok.type === 'punct' && tok.value === '(') return true;
      return false;
    }

    function parseMathExpr(raw) {
      var src = normalizeInput(raw);
      if (!src) return { type: 'empty' };
      var tokens = tokenize(src);
      var pos = 0;

      function peek(offset) {
        return tokens[pos + (offset || 0)] || null;
      }
      function next() {
        return tokens[pos++] || null;
      }
      function match(type, value) {
        var t = peek();
        if (t && t.type === type && (value == null || t.value === value)) {
          pos += 1;
          return t;
        }
        return null;
      }

      function parseSequence() {
        var items = [parseRelation()];
        while (peek() && peek().type === 'punct' && (peek().value === ';' || peek().value === ',')) {
          var sep = next().value;
          items.push({ type: 'sep', value: sep });
          if (peek() && !(peek().type === 'punct' && (peek().value === ')' || peek().value === ']' || peek().value === '}'))) {
            items.push(parseRelation());
          }
        }
        return items.length === 1 ? items[0] : { type: 'seq', items: items };
      }

      function parseRelation() {
        var left = parseAdditive();
        if (!isRelOp(peek())) return left;
        var parts = [left];
        while (isRelOp(peek())) {
          var op = next().value;
          parts.push({ type: 'op', value: op });
          if (peek() && !(peek().type === 'punct' && (peek().value === ')' || peek().value === ']' || peek().value === '}' || peek().value === ',' || peek().value === ';'))) {
            parts.push(parseAdditive());
          }
        }
        return { type: 'rel', parts: parts };
      }

      function parseAdditive() {
        var left = parseMultiplicative();
        while (isAddOp(peek())) {
          var op = next().value;
          var right = parseMultiplicative();
          left = { type: 'bin', op: op, left: left, right: right };
        }
        return left;
      }

      function parseMultiplicative() {
        var left = parseUnary();
        while (peek()) {
          if (isMulOp(peek())) {
            var op = next().value;
            var right = parseUnary();
            left = { type: 'bin', op: op, left: left, right: right };
          } else if (peek().type === 'op' && peek().value === '/') {
            next();
            var denom = parseUnary();
            left = { type: 'frac', num: left, den: denom };
          } else if (canStartImplicitFactor(peek()) && left.type !== 'empty') {
            var factor = parsePostfix();
            left = { type: 'implicit', left: left, right: factor };
          } else {
            break;
          }
        }
        return left;
      }

      function parseUnary() {
        if (peek() && peek().type === 'op' && (peek().value === MINUS_SIGN || peek().value === '+' || peek().value === '\u00b1')) {
          var op = next().value;
          var arg = parseUnary();
          return { type: 'unary', op: op, arg: arg };
        }
        return parsePostfix();
      }

      function parsePostfix() {
        var base = parsePrimary();
        while (peek()) {
          if (peek().type === 'punct' && peek().value === '^') {
            next();
            var exp = parseScriptArg();
            base = { type: 'sup', base: base, exp: exp };
          } else if (peek().type === 'punct' && peek().value === '_') {
            next();
            var sub = parseScriptArg();
            base = { type: 'sub', base: base, sub: sub };
          } else if (peek().type === 'op' && peek().value === '%') {
            next();
            base = { type: 'percent', value: base };
          } else {
            break;
          }
        }
        return base;
      }

      function parseScriptArg() {
        if (match('punct', '{')) {
          var inner = parseSequence();
          match('punct', '}');
          return inner;
        }
        if (peek() && peek().type === 'op' && (peek().value === MINUS_SIGN || peek().value === '+')) {
          var op = next().value;
          return { type: 'unary', op: op, arg: parsePrimary() };
        }
        return parsePrimary();
      }

      function parseGroupArg() {
        if (match('punct', '{')) {
          var inner = parseSequence();
          match('punct', '}');
          return inner;
        }
        if (match('punct', '(')) {
          var parenInner = parseSequence();
          match('punct', ')');
          return parenInner;
        }
        return parsePrimary();
      }

      function parsePrimary() {
        var t = peek();
        if (!t) return { type: 'empty' };

        if (t.type === 'cmd') {
          next();
          if (t.value === 'frac') {
            var num = parseGroupArg();
            var den = parseGroupArg();
            return { type: 'frac', num: num, den: den };
          }
          if (t.value === 'sqrt') {
            var rootIdx = null;
            if (match('punct', '[')) {
              rootIdx = parseRelation();
              match('punct', ']');
            }
            var rad = parseGroupArg();
            return rootIdx ? { type: 'root', index: rootIdx, body: rad } : { type: 'sqrt', body: rad };
          }
          if (t.value === 'cbrt') {
            var cBody = parseGroupArg();
            return { type: 'root', index: { type: 'num', value: '3' }, body: cBody };
          }
          return { type: 'ident', value: t.value };
        }

        if (t.type === 'num') {
          next();
          var wholeNode = { type: 'num', value: t.value };
          if (t.value.indexOf('.') < 0 &&
              peek() && peek().type === 'num' &&
              peek(1) && peek(1).type === 'op' && peek(1).value === '/' &&
              peek(2) && (peek(2).type === 'num' || peek(2).type === 'blank')) {
            var fn = next();
            next();
            var fd = next();
            var fdNode = fd.type === 'blank' ? { type: 'blank', value: fd.value } : { type: 'num', value: fd.value };
            return {
              type: 'mixed',
              whole: wholeNode,
              frac: { type: 'frac', num: { type: 'num', value: fn.value }, den: fdNode }
            };
          }
          return wholeNode;
        }

        if (t.type === 'ident') {
          next();
          return { type: 'ident', value: t.value };
        }

        if (t.type === 'func') {
          next();
          return { type: 'func', value: t.value };
        }

        if (t.type === 'blank') {
          next();
          return { type: 'blank', value: t.value };
        }

        if (t.type === 'punct' && (t.value === '(' || t.value === '[')) {
          var open = next().value;
          var close = open === '(' ? ')' : ']';
          var args = [];
          if (peek() && !(peek().type === 'punct' && peek().value === close)) {
            args.push(parseRelation());
            while (match('punct', ',')) {
              args.push(parseRelation());
            }
          }
          match('punct', close);
          if (open === '(' && args.length >= 2) {
            return { type: 'coord', open: open, close: close, items: args };
          }
          return { type: 'fence', open: open, close: close, body: args[0] || { type: 'empty' } };
        }

        if (t.type === 'punct' && t.value === '{') {
          next();
          var braced = parseSequence();
          match('punct', '}');
          return braced;
        }

        next();
        return { type: 'op', value: t.value };
      }

      var ast = parseSequence();
      if (pos < tokens.length) {
        var rest = [ast];
        while (pos < tokens.length) {
          var before = pos;
          rest.push(parseSequence());
          if (pos === before) pos += 1;
        }
        return { type: 'seq', items: rest };
      }
      return ast;
    }

    function renderNodeDom(doc, node) {
      function mEl(tag, text, attrs) {
        var el = doc.createElementNS(MATHML_NS, tag);
        if (attrs) {
          var keys = Object.keys(attrs);
          for (var i = 0; i < keys.length; i += 1) {
            el.setAttribute(keys[i], String(attrs[keys[i]]));
          }
        }
        if (text != null) el.textContent = String(text);
        return el;
      }

      function wrapRow(children) {
        var row = mEl('mrow');
        for (var i = 0; i < children.length; i += 1) {
          if (children[i]) row.appendChild(children[i]);
        }
        return row;
      }

      if (!node || node.type === 'empty') return mEl('mrow');
      if (node.type === 'num') return mEl('mn', node.value);
      if (node.type === 'ident') return mEl('mi', node.value);
      if (node.type === 'func') return mEl('mi', node.value, { mathvariant: 'normal' });
      if (node.type === 'blank') return mEl('mo', node.value);
      if (node.type === 'op') return mEl('mo', node.value);
      if (node.type === 'sep') return mEl('mo', node.value, { separator: 'true' });

      if (node.type === 'unary') {
        return wrapRow([
          mEl('mo', node.op, { form: 'prefix' }),
          renderNodeDom(doc, node.arg)
        ]);
      }

      if (node.type === 'percent') {
        return wrapRow([
          renderNodeDom(doc, node.value),
          mEl('mo', '%')
        ]);
      }

      if (node.type === 'frac') {
        var frac = mEl('mfrac');
        frac.appendChild(renderNodeDom(doc, node.num));
        frac.appendChild(renderNodeDom(doc, node.den));
        return frac;
      }

      if (node.type === 'mixed') {
        return wrapRow([
          renderNodeDom(doc, node.whole),
          mEl('mo', INVISIBLE_PLUS),
          renderNodeDom(doc, node.frac)
        ]);
      }

      if (node.type === 'sup') {
        var sup = mEl('msup');
        sup.appendChild(renderNodeDom(doc, node.base));
        sup.appendChild(renderNodeDom(doc, node.exp));
        return sup;
      }

      if (node.type === 'sub') {
        var sub = mEl('msub');
        sub.appendChild(renderNodeDom(doc, node.base));
        sub.appendChild(renderNodeDom(doc, node.sub));
        return sub;
      }

      if (node.type === 'sqrt') {
        var sq = mEl('msqrt');
        sq.appendChild(renderNodeDom(doc, node.body));
        return sq;
      }

      if (node.type === 'root') {
        var rt = mEl('mroot');
        rt.appendChild(renderNodeDom(doc, node.body));
        rt.appendChild(renderNodeDom(doc, node.index));
        return rt;
      }

      if (node.type === 'fence') {
        return wrapRow([
          mEl('mo', node.open, { fence: 'true' }),
          renderNodeDom(doc, node.body),
          mEl('mo', node.close, { fence: 'true' })
        ]);
      }

      if (node.type === 'coord') {
        var kids = [mEl('mo', node.open, { fence: 'true' })];
        for (var c = 0; c < node.items.length; c += 1) {
          if (c > 0) kids.push(mEl('mo', ',', { separator: 'true' }));
          kids.push(renderNodeDom(doc, node.items[c]));
        }
        kids.push(mEl('mo', node.close, { fence: 'true' }));
        return wrapRow(kids);
      }

      if (node.type === 'implicit') {
        return wrapRow([
          renderNodeDom(doc, node.left),
          mEl('mo', INVISIBLE_TIMES),
          renderNodeDom(doc, node.right)
        ]);
      }

      if (node.type === 'bin') {
        return wrapRow([
          renderNodeDom(doc, node.left),
          mEl('mo', node.op),
          renderNodeDom(doc, node.right)
        ]);
      }

      if (node.type === 'rel') {
        var relKids = [];
        for (var r = 0; r < node.parts.length; r += 1) {
          relKids.push(renderNodeDom(doc, node.parts[r]));
        }
        return wrapRow(relKids);
      }

      if (node.type === 'seq') {
        var seqKids = [];
        for (var s = 0; s < node.items.length; s += 1) {
          seqKids.push(renderNodeDom(doc, node.items[s]));
        }
        return wrapRow(seqKids);
      }

      return mEl('mrow');
    }

    function renderNodeStr(node, opts) {
      var sp = !!(opts && opts.preserveTextSpaces);
      var binSep = sp ? ' ' : '';
      if (!node || node.type === 'empty') return '<mrow></mrow>';
      if (node.type === 'num') return '<mn>' + escXml(node.value) + '</mn>';
      if (node.type === 'ident') return '<mi>' + escXml(node.value) + '</mi>';
      if (node.type === 'func') return '<mi mathvariant="normal">' + escXml(node.value) + '</mi>';
      if (node.type === 'blank') return '<mo>' + escXml(node.value) + '</mo>';
      if (node.type === 'op') return '<mo>' + escXml(node.value) + '</mo>';
      if (node.type === 'sep') return '<mo separator="true">' + escXml(node.value) + '</mo>';
      if (node.type === 'unary') return '<mrow><mo form="prefix">' + escXml(node.op) + '</mo>' + renderNodeStr(node.arg, opts) + '</mrow>';
      if (node.type === 'percent') return '<mrow>' + renderNodeStr(node.value, opts) + '<mo>%</mo></mrow>';
      if (node.type === 'frac') return '<mfrac>' + renderNodeStr(node.num, opts) + renderNodeStr(node.den, opts) + '</mfrac>';
      if (node.type === 'mixed') return '<mrow>' + renderNodeStr(node.whole, opts) + '<mo>' + INVISIBLE_PLUS + '</mo>' + renderNodeStr(node.frac, opts) + '</mrow>';
      if (node.type === 'sup') return '<msup>' + renderNodeStr(node.base, opts) + renderNodeStr(node.exp, opts) + '</msup>';
      if (node.type === 'sub') return '<msub>' + renderNodeStr(node.base, opts) + renderNodeStr(node.sub, opts) + '</msub>';
      if (node.type === 'sqrt') return '<msqrt>' + renderNodeStr(node.body, opts) + '</msqrt>';
      if (node.type === 'root') return '<mroot>' + renderNodeStr(node.body, opts) + renderNodeStr(node.index, opts) + '</mroot>';
      if (node.type === 'fence') return '<mrow><mo fence="true">' + escXml(node.open) + '</mo>' + renderNodeStr(node.body, opts) + '<mo fence="true">' + escXml(node.close) + '</mo></mrow>';
      if (node.type === 'coord') {
        var cParts = ['<mo fence="true">' + escXml(node.open) + '</mo>'];
        for (var c = 0; c < node.items.length; c += 1) {
          if (c > 0) cParts.push('<mo separator="true">,</mo>' + binSep);
          cParts.push(renderNodeStr(node.items[c], opts));
        }
        cParts.push('<mo fence="true">' + escXml(node.close) + '</mo>');
        return '<mrow>' + cParts.join('') + '</mrow>';
      }
      if (node.type === 'implicit') return '<mrow>' + renderNodeStr(node.left, opts) + '<mo>' + INVISIBLE_TIMES + '</mo>' + renderNodeStr(node.right, opts) + '</mrow>';
      if (node.type === 'bin') return '<mrow>' + renderNodeStr(node.left, opts) + binSep + '<mo>' + escXml(node.op) + '</mo>' + binSep + renderNodeStr(node.right, opts) + '</mrow>';
      if (node.type === 'rel') {
        var rOut = [];
        for (var r = 0; r < node.parts.length; r += 1) {
          var p = node.parts[r];
          if (p.type === 'op') rOut.push(binSep + '<mo>' + escXml(p.value) + '</mo>' + binSep);
          else rOut.push(renderNodeStr(p, opts));
        }
        return '<mrow>' + rOut.join('') + '</mrow>';
      }
      if (node.type === 'seq') {
        var sOut = [];
        for (var s = 0; s < node.items.length; s += 1) sOut.push(renderNodeStr(node.items[s], opts));
        return '<mrow>' + sOut.join('') + '</mrow>';
      }
      return '<mrow></mrow>';
    }

    function createMathMLElement(expr, opts) {
      var o = opts || {};
      var doc = o.doc || (typeof document === 'object' ? document : null);
      if (!doc || typeof doc.createElementNS !== 'function') {
        throw new Error('createMathMLElement requires a DOM document');
      }
      var display = (o.display === 'block' || o.displayMode === true) ? 'block' : 'inline';
      var math = doc.createElementNS(MATHML_NS, 'math');
      math.setAttribute('xmlns', MATHML_NS);
      math.setAttribute('display', display);
      if (o.className) math.setAttribute('class', String(o.className));
      if (o.lang) math.setAttribute('lang', String(o.lang));
      var ast = parseMathExpr(expr);
      if (ast.type !== 'empty') {
        var rendered = renderNodeDom(doc, ast);
        if (rendered.localName === 'mrow' && rendered.childNodes.length > 0) {
          while (rendered.firstChild) math.appendChild(rendered.firstChild);
        } else {
          math.appendChild(rendered);
        }
      }
      return math;
    }

    function createMathMLString(expr, opts) {
      var o = opts || {};
      var display = (o.display === 'block' || o.displayMode === true) ? 'block' : 'inline';
      var attrs = ' xmlns="' + MATHML_NS + '" display="' + display + '"';
      if (o.className) attrs += ' class="' + escXml(o.className) + '"';
      if (o.lang) attrs += ' lang="' + escXml(o.lang) + '"';
      var ast = parseMathExpr(expr);
      if (ast.type === 'empty') return '<math' + attrs + '></math>';
      var inner = renderNodeStr(ast, o);
      if (inner.indexOf('<mrow>') === 0 && inner.slice(-7) === '</mrow>') {
        var body = inner.slice(6, -7);
        var depth = 0;
        var flat = true;
        var idx = 0;
        while (idx < body.length) {
          if (body.slice(idx, idx + 6) === '<mrow>') { depth += 1; idx += 6; }
          else if (body.slice(idx, idx + 7) === '</mrow>') {
            depth -= 1;
            if (depth < 0) { flat = false; break; }
            idx += 7;
          } else { idx += 1; }
        }
        if (flat && depth === 0) inner = body;
      }
      return '<math' + attrs + '>' + inner + '</math>';
    }

    function spokenOp(op) {
      if (op === '+') return 'plus';
      if (op === MINUS_SIGN || op === '-') return 'minus';
      if (op === TIMES_SIGN || op === '*') return 'times';
      if (op === DIVIDE_SIGN || op === '/') return 'divided by';
      if (op === '=') return 'equals';
      if (op === '<') return 'is less than';
      if (op === '>') return 'is greater than';
      if (op === '\u2264') return 'is less than or equal to';
      if (op === '\u2265') return 'is greater than or equal to';
      if (op === '\u2260') return 'is not equal to';
      if (op === '\u2248') return 'is approximately equal to';
      if (op === '\u00b1') return 'plus or minus';
      if (op === '\u2192') return 'gives';
      return op;
    }

    function speakAst(node) {
      if (!node || node.type === 'empty') return '';
      if (node.type === 'num') return node.value;
      if (node.type === 'ident' || node.type === 'func') return node.value;
      if (node.type === 'blank') return 'blank';
      if (node.type === 'op') return spokenOp(node.value);
      if (node.type === 'sep') return node.value === ',' ? 'comma' : '';
      if (node.type === 'unary') {
        var prefix = node.op === MINUS_SIGN ? 'negative' : node.op === '+' ? 'positive' : 'plus or minus';
        return prefix + ' ' + speakAst(node.arg);
      }
      if (node.type === 'percent') return speakAst(node.value) + ' percent';
      if (node.type === 'frac') {
        if (node.num.type === 'num' && node.den.type === 'num') {
          var nVal = Number(node.num.value);
          var dVal = Number(node.den.value);
          if (Number.isInteger(nVal) && Number.isInteger(dVal)) {
            if (nVal === 1 && DENOM_SINGULAR[dVal]) return '1 ' + DENOM_SINGULAR[dVal];
            if (nVal !== 1 && DENOM_PLURAL[dVal]) return node.num.value + ' ' + DENOM_PLURAL[dVal];
          }
        }
        return speakAst(node.num) + ' over ' + speakAst(node.den);
      }
      if (node.type === 'mixed') {
        return speakAst(node.whole) + ' and ' + speakAst(node.frac);
      }
      if (node.type === 'sup') {
        var bTxt = speakAst(node.base);
        if (node.exp.type === 'num') {
          if (node.exp.value === '2') return bTxt + ' squared';
          if (node.exp.value === '3') return bTxt + ' cubed';
          var eInt = Number(node.exp.value);
          if (ORDINALS[eInt]) return bTxt + ' to the ' + ORDINALS[eInt] + ' power';
        }
        return bTxt + ' to the power of ' + speakAst(node.exp);
      }
      if (node.type === 'sub') {
        return speakAst(node.base) + ' sub ' + speakAst(node.sub);
      }
      if (node.type === 'sqrt') {
        return 'square root of ' + speakAst(node.body);
      }
      if (node.type === 'root') {
        if (node.index && node.index.type === 'num' && node.index.value === '3') {
          return 'cube root of ' + speakAst(node.body);
        }
        return speakAst(node.index) + ' root of ' + speakAst(node.body);
      }
      if (node.type === 'coord') {
        var parts = [];
        for (var i = 0; i < node.items.length; i += 1) parts.push(speakAst(node.items[i]));
        return 'point ' + parts.join(' comma ');
      }
      if (node.type === 'fence') {
        return 'open paren ' + speakAst(node.body) + ' close paren';
      }
      if (node.type === 'implicit') {
        return speakAst(node.left) + ' ' + speakAst(node.right);
      }
      if (node.type === 'bin') {
        return speakAst(node.left) + ' ' + spokenOp(node.op) + ' ' + speakAst(node.right);
      }
      if (node.type === 'rel') {
        var rParts = [];
        for (var r = 0; r < node.parts.length; r += 1) rParts.push(speakAst(node.parts[r]));
        return rParts.join(' ');
      }
      if (node.type === 'seq') {
        var sParts = [];
        for (var s = 0; s < node.items.length; s += 1) {
          var piece = speakAst(node.items[s]);
          if (piece) sParts.push(piece);
        }
        return sParts.join(' ');
      }
      return '';
    }

    function toSpokenMath(expr) {
      var ast = parseMathExpr(expr);
      return speakAst(ast).replace(/\s+/g, ' ').trim();
    }

    function toSpokenMathAsync(expr, opts) {
      var o = opts || {};
      var fallback = toSpokenMath(expr);
      var w = hostRoot || (typeof window === 'object' ? window : null);
      var sre = w && w.AlloMathSpeech;
      if (sre && typeof sre.toSpeech === 'function' && (o.useSre === true || (typeof sre.ready === 'function' && sre.ready()))) {
        var mml = createMathMLString(expr, { display: o.display || 'inline' });
        return Promise.resolve()
          .then(function () {
            return sre.toSpeech(mml, {
              lang: o.lang || 'en',
              domain: o.domain || 'clearspeak',
              allowRemoteFallback: false
            });
          })
          .then(function (spoken) {
            return (spoken && String(spoken).trim()) ? String(spoken).trim() : fallback;
          })
          .catch(function () {
            return fallback;
          });
      }
      return Promise.resolve(fallback);
    }

    function renderMathInto(container, expr, opts) {
      if (!container) return null;
      var o = opts || {};
      var doc = o.doc || container.ownerDocument || (typeof document === 'object' ? document : null);
      var mathEl = createMathMLElement(expr, Object.assign({}, o, { doc: doc }));
      var spoken = toSpokenMath(expr);
      if (typeof container.setAttribute === 'function') {
        container.setAttribute('data-math-spoken', spoken);
      }
      if (typeof container.replaceChildren === 'function') {
        container.replaceChildren(mathEl);
      } else {
        while (container.firstChild) container.removeChild(container.firstChild);
        container.appendChild(mathEl);
      }
      return mathEl;
    }

    function hasDoubleReadDuplicate(container) {
      if (!container || typeof container.querySelector !== 'function') return false;
      var mathEl = container.querySelector('math');
      if (!mathEl) return false;
      var mathHidden = mathEl.getAttribute('aria-hidden') === 'true';
      if (mathHidden) return false;
      var srDupes = container.querySelectorAll('.sr-only, .visually-hidden');
      for (var i = 0; i < srDupes.length; i += 1) {
        var node = srDupes[i];
        if (node.getAttribute('aria-hidden') === 'true' || node.hidden) continue;
        if (String(node.textContent || '').trim()) return true;
      }
      return false;
    }

    function normalizeModelSpec(modelSpec) {
      var m = modelSpec && typeof modelSpec === 'object' ? modelSpec : {};
      if (Array.isArray(m.headers) && Array.isArray(m.rows) && m.headers.length && m.rows.length) {
        return {
          kind: String(m.kind || 'visual-model'),
          caption: String(m.caption || 'Visual math model data table'),
          summary: String(m.summary || ''),
          headers: m.headers.map(function (h) { return String(h); }),
          rows: m.rows.map(function (r) { return Array.isArray(r) ? r.map(function (c) { return String(c); }) : [String(r)]; })
        };
      }

      var kind = String(m.kind || '').toLowerCase();
      if (kind === 'number-line' || kind === 'line') {
        var start = m.start != null ? String(m.start) : '0';
        var jumps = Array.isArray(m.jumps) ? m.jumps : [];
        var nlRows = [['Start', start, m.direction || 'Starting point']];
        for (var j = 0; j < jumps.length; j += 1) {
          var jp = jumps[j];
          nlRows.push([
            'Jump ' + (j + 1),
            jp.delta != null ? String(jp.delta) : String(jp.label || ''),
            jp.to != null ? ('Land on ' + jp.to) : String(jp.note || '')
          ]);
        }
        if (m.landing != null) {
          nlRows.push(['Current position', String(m.landing), m.note || 'Current point on number line']);
        }
        return {
          kind: 'number-line',
          caption: m.caption || 'Number line model table',
          summary: m.summary || ('Number line starting at ' + start + (m.direction ? ', moving ' + m.direction : '') + '.'),
          headers: ['Step', 'Value / Jump', 'Position'],
          rows: nlRows
        };
      }

      if (kind === 'area-model' || kind === 'grid') {
        var rParts = Array.isArray(m.rows) ? m.rows : [];
        var cParts = Array.isArray(m.cols) ? m.cols : [];
        if (rParts.length && cParts.length) {
          var amHeaders = ['Row \\ Column'].concat(cParts.map(String));
          var amRows = [];
          for (var ri = 0; ri < rParts.length; ri += 1) {
            var rCells = [String(rParts[ri])];
            for (var ci = 0; ci < cParts.length; ci += 1) {
              var cellVal = m.showPartials ? String(Number(rParts[ri]) * Number(cParts[ci])) : (rParts[ri] + ' ' + TIMES_SIGN + ' ' + cParts[ci]);
              rCells.push(cellVal);
            }
            amRows.push(rCells);
          }
          return {
            kind: 'area-model',
            caption: m.caption || 'Area model partial-product table',
            summary: m.summary || ('Area model with rows (' + rParts.join(', ') + ') and columns (' + cParts.join(', ') + ').'),
            headers: amHeaders,
            rows: amRows
          };
        }
        var shaded = Number(m.shaded) || 0;
        var total = Number(m.total) || 100;
        return {
          kind: 'area-model',
          caption: m.caption || 'Hundredths grid area model table',
          summary: m.summary || ('Grid of ' + total + ' equal squares with ' + shaded + ' shaded.'),
          headers: ['Part', 'Count'],
          rows: [
            ['Shaded squares', String(shaded)],
            ['Unshaded squares', String(Math.max(0, total - shaded))],
            ['Total squares', String(total)]
          ]
        };
      }

      if (kind === 'fraction-bars' || kind === 'bars') {
        var barList = Array.isArray(m.bars) ? m.bars : [];
        var fbRows = [];
        for (var b = 0; b < barList.length; b += 1) {
          var br = barList[b];
          fbRows.push([
            String(br.label || ('Bar ' + (b + 1))),
            String(br.shaded != null ? br.shaded : br.numerator != null ? br.numerator : 0),
            String(br.parts != null ? br.parts : br.denominator != null ? br.denominator : 1)
          ]);
        }
        return {
          kind: 'fraction-bars',
          caption: m.caption || 'Fraction bars model table',
          summary: m.summary || 'Equal-whole fraction strips compared by shaded pieces and equal parts.',
          headers: ['Strip', 'Shaded pieces', 'Total equal pieces'],
          rows: fbRows.length ? fbRows : [['Whole', '0', '1']]
        };
      }

      if (kind === 'balance-scale' || kind === 'balance') {
        var bsRows = [
          ['Left pan', String(m.leftPan || ''), String(m.leftInverse || 'Keep balanced')],
          ['Right pan', String(m.rightPan || ''), String(m.rightInverse || 'Keep balanced')]
        ];
        return {
          kind: 'balance-scale',
          caption: m.caption || 'Balance scale equation table',
          summary: m.summary || ('Level balance scale comparing left pan (' + (m.leftPan || '') + ') and right pan (' + (m.rightPan || '') + ').'),
          headers: ['Pan', 'Expression', 'Action on pan'],
          rows: bsRows
        };
      }

      return {
        kind: kind || 'visual-model',
        caption: m.caption || 'Visual model description',
        summary: m.summary || String(m.text || 'Visual math model summary.'),
        headers: ['Feature', 'Value'],
        rows: [['Summary', m.summary || String(m.text || 'Visual model')]]
      };
    }

    function createVisualModelDisclosure(doc, modelSpec, opts) {
      var d = doc || (typeof document === 'object' ? document : null);
      if (!d || typeof d.createElement !== 'function') {
        throw new Error('createVisualModelDisclosure requires a DOM document');
      }
      var o = opts || {};
      var data = normalizeModelSpec(modelSpec);
      var details = d.createElement('details');
      details.className = 'math-model-table-disclosure';
      details.setAttribute('data-model-kind', data.kind);
      if (o.open === true) details.open = true;

      var summary = d.createElement('summary');
      summary.textContent = o.summaryLabel || 'Show visual model as text and table';
      details.appendChild(summary);

      var body = d.createElement('div');
      body.className = 'math-model-table-body';

      if (data.summary) {
        var p = d.createElement('p');
        p.className = 'math-model-text-summary';
        p.textContent = data.summary;
        body.appendChild(p);
      }

      var table = d.createElement('table');
      table.className = 'math-model-data-table';
      var caption = d.createElement('caption');
      caption.textContent = data.caption;
      table.appendChild(caption);

      var thead = d.createElement('thead');
      var headTr = d.createElement('tr');
      for (var h = 0; h < data.headers.length; h += 1) {
        var th = d.createElement('th');
        th.setAttribute('scope', 'col');
        th.textContent = data.headers[h];
        headTr.appendChild(th);
      }
      thead.appendChild(headTr);
      table.appendChild(thead);

      var tbody = d.createElement('tbody');
      for (var r = 0; r < data.rows.length; r += 1) {
        var row = data.rows[r];
        var tr = d.createElement('tr');
        for (var c = 0; c < row.length; c += 1) {
          var cell = d.createElement(c === 0 ? 'th' : 'td');
          if (c === 0) cell.setAttribute('scope', 'row');
          cell.textContent = row[c];
          tr.appendChild(cell);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      body.appendChild(table);
      details.appendChild(body);
      return details;
    }

    function visualModelDisclosureHtml(modelSpec, opts) {
      var o = opts || {};
      var data = normalizeModelSpec(modelSpec);
      var label = escXml(o.summaryLabel || 'Show visual model as text and table');
      var out = ['<details class="math-model-table-disclosure" data-model-kind="' + escXml(data.kind) + '"' + (o.open === true ? ' open' : '') + '>'];
      out.push('<summary>' + label + '</summary>');
      out.push('<div class="math-model-table-body">');
      if (data.summary) {
        out.push('<p class="math-model-text-summary">' + escXml(data.summary) + '</p>');
      }
      out.push('<table class="math-model-data-table"><caption>' + escXml(data.caption) + '</caption><thead><tr>');
      for (var h = 0; h < data.headers.length; h += 1) {
        out.push('<th scope="col">' + escXml(data.headers[h]) + '</th>');
      }
      out.push('</tr></thead><tbody>');
      for (var r = 0; r < data.rows.length; r += 1) {
        var row = data.rows[r];
        out.push('<tr>');
        for (var c = 0; c < row.length; c += 1) {
          if (c === 0) out.push('<th scope="row">' + escXml(row[c]) + '</th>');
          else out.push('<td>' + escXml(row[c]) + '</td>');
        }
        out.push('</tr>');
      }
      out.push('</tbody></table></div></details>');
      return out.join('');
    }

    var api = {
      MATHML_NS: MATHML_NS,
      parseMathExpr: parseMathExpr,
      createMathMLElement: createMathMLElement,
      createMathMLString: createMathMLString,
      toSpokenMath: toSpokenMath,
      toSpokenMathAsync: toSpokenMathAsync,
      renderMathInto: renderMathInto,
      hasDoubleReadDuplicate: hasDoubleReadDuplicate,
      normalizeModelSpec: normalizeModelSpec,
      createVisualModelDisclosure: createVisualModelDisclosure,
      visualModelDisclosureHtml: visualModelDisclosureHtml
    };

    if (hostRoot && typeof hostRoot === 'object') {
      hostRoot.AlloPacketMathRender = api;
    }
    return api;
  }

  function embedSource() {
    var runtime = createMathRenderRuntime.toString()
      .replace(/^[ \t]*\/\/[^\n]*\n/gm, '')
      .replace(/\n +/g, '\n');
    return '(function(w){return(' + runtime + ')(w)})(typeof window==="object"?window:globalThis)';
  }

  var exported = createMathRenderRuntime(root);
  exported.embedSource = embedSource;

  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  } else if (root && typeof root === 'object') {
    root.AlloPacketMathRender = exported;
  }
})(typeof window === 'object' ? window : globalThis);
