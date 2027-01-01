// Controller for packets-math-secondary.html (Grades 6-12 Secondary Math Practice Maker).
// Runs entirely in this browser tab. Zero AI, zero network, zero cookies, pure DOM creation only.
(function (root) {
  'use strict';

  var TRY_PAGE = 'packets-try.html';
  var MAX_BATCH = 40;
  var MAX_LANGS = 4;

  var HOME_LANGUAGES = [
    { code: 'es', label: 'Spanish (Espa\u00f1ol)' },
    { code: 'pt', label: 'Portuguese (Portugu\u00eas)' },
    { code: 'fr', label: 'French (Fran\u00e7ais)' },
    { code: 'ar', label: 'Arabic (\u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u00b7 RTL)' },
    { code: 'vi', label: 'Vietnamese (Ti\u1ebfng Vi\u1ec7t)' },
    { code: 'zh', label: 'Chinese (\u4e2d\u6587)' },
    { code: 'so', label: 'Somali (Soomaali)' },
    { code: 'ht', label: 'Haitian Creole (Krey\u00f2l Ayisyen)' },
    { code: 'sw', label: 'Swahili (Kiswahili)' },
    { code: 'fa', label: 'Farsi / Dari (\u0641\u0627\u0631\u0633\u06cc \u00b7 RTL)' },
    { code: 'ln', label: 'Lingala (Ling\u00e1la)' },
    { code: 'rw', label: 'Kinyarwanda (Ikinyarwanda)' },
    { code: 'rn', label: 'Kirundi (Ikirundi)' },
    { code: 'ps', label: 'Pashto (\u067e\u069a\u062a\u0648 \u00b7 RTL)' },
  ];

  var SAMPLES = {
    equations: [
      'Solve 3x - 7 = 14',
      'Solve 2(x + 4) = 18',
      'Solve 5x - 3 = 2x + 12',
      'Solve 4x + 9 = 2x - 5',
    ].join('\n'),
    inequalities: [
      'Solve 3x + 5 > 17',
      'Solve -2x <= 10',
      'Solve -4x + 3 > 19',
      'Solve 2x - 7 >= 5',
    ].join('\n'),
    rational: [
      'Evaluate 24 - 6 * 3',
      'Evaluate (12 - 4) * 3 + 5',
      'Evaluate -8 + 15 - 4',
      'Evaluate 30 - 16 / 4 * 2',
    ].join('\n'),
    hs_algebra: [
      'Solve x/4 = 3/6',
      'Solve 3/x = 6/10',
      'Solve y = 2x + 1; y = x + 4',
      'Solve x^2 - 9 = 16',
      'Find 25% of 80',
      'Evaluate |-7| + 4',
      'Solve |x - 3| = 5',
    ].join('\n'),
  };

  function escSvg(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var SVG_NS = ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');

  function svgFrame(w, h, body, ariaLabel) {
    return '<svg xmlns="' + SVG_NS + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="' + escSvg(ariaLabel || 'Math visual diagram') + '">'
      + '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>'
      + body + '</svg>';
  }

  function buildSecondaryItemSvg(it) {
    if (!it || typeof it !== 'object') return null;
    if (it.hsVisual && it.hsVisual.kind) {
      var bRef = (root && root.AlloPacketMathSecondary) || null;
      if (!bRef && typeof require === 'function') {
        try { bRef = require('./packet_math_secondary_builder.js'); } catch (_) {}
      }
      if (bRef && typeof bRef.buildHsVisualSvg === 'function') {
        var hsSvg = bRef.buildHsVisualSvg(it.hsVisual);
        if (hsSvg) return { essential: true, svg: hsSvg };
      }
    }
    if (it.areaBox) {
      var ab = it.areaBox;
      return {
        essential: true,
        svg: svgFrame(300, 128,
          '<text x="34" y="76" font-family="Arial,sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(ab.outer || '') + '</text>'
          + '<text x="115" y="28" font-family="Arial,sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(ab.top1 || '') + '</text>'
          + '<text x="225" y="28" font-family="Arial,sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(ab.top2 || '') + '</text>'
          + '<rect x="60" y="38" width="110" height="68" fill="#f8fafc" stroke="#1e293b" stroke-width="2"/>'
          + '<rect x="170" y="38" width="110" height="68" fill="#f8fafc" stroke="#1e293b" stroke-width="2"/>'
          + '<text x="115" y="77" font-family="Arial,sans-serif" font-size="13" text-anchor="middle" fill="#64748b">?</text>'
          + '<text x="225" y="77" font-family="Arial,sans-serif" font-size="13" text-anchor="middle" fill="#64748b">?</text>',
          'Distributive area box for ' + String(ab.outer || '') + ' across ' + String(ab.top1 || '') + ' and ' + String(ab.top2 || '')),
      };
    }
    if (it.nl) {
      var nl = it.nl;
      var minN = Number.isFinite(Number(nl.min)) ? Number(nl.min) : -10;
      var maxN = Number.isFinite(Number(nl.max)) ? Number(nl.max) : 10;
      if (maxN <= minN) maxN = minN + 10;
      var stepN = (maxN - minN) <= 12 ? 1 : 2;
      var xOf = function (v) { return 24 + ((v - minN) / (maxN - minN)) * 292; };
      var ticks = '<line x1="20" y1="54" x2="320" y2="54" stroke="#0f172a" stroke-width="2"/>';
      for (var t = minN; t <= maxN; t += stepN) {
        var tx = xOf(t).toFixed(1);
        var isZ = t === 0;
        ticks += '<line x1="' + tx + '" y1="' + (isZ ? 44 : 48) + '" x2="' + tx + '" y2="' + (isZ ? 64 : 60) + '" stroke="#0f172a" stroke-width="' + (isZ ? 2 : 1.2) + '"/>';
        ticks += '<text x="' + tx + '" y="79" font-family="Arial,sans-serif" font-size="11" text-anchor="middle" fill="#0f172a">' + t + '</text>';
      }
      if (Number.isFinite(Number(nl.start))) {
        var sx = xOf(Number(nl.start)).toFixed(1);
        ticks += '<circle cx="' + sx + '" cy="54" r="5" fill="#1d4ed8"/>';
        ticks += '<text x="' + sx + '" y="36" font-family="Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">Start ' + nl.start + '</text>';
      }
      return { essential: false, svg: svgFrame(340, 96, ticks, 'Number line from ' + minN + ' to ' + maxN + (Number.isFinite(Number(nl.start)) ? (' starting at ' + nl.start) : '')) };
    }
    if (it.ray) {
      var ry = it.ray;
      var rMin = Number.isFinite(Number(ry.min)) ? Number(ry.min) : -8;
      var rMax = Number.isFinite(Number(ry.max)) ? Number(ry.max) : 8;
      if (rMax <= rMin) rMax = rMin + 10;
      var rStep = (rMax - rMin) <= 12 ? 1 : 2;
      var rxOf = function (v) { return 24 + ((v - rMin) / (rMax - rMin)) * 292; };
      var rOut = '<line x1="20" y1="46" x2="320" y2="46" stroke="#0f172a" stroke-width="2"/>';
      for (var rv = rMin; rv <= rMax; rv += rStep) {
        var rx = rxOf(rv).toFixed(1);
        rOut += '<line x1="' + rx + '" y1="40" x2="' + rx + '" y2="52" stroke="#0f172a" stroke-width="1.3"/>';
        rOut += '<text x="' + rx + '" y="69" font-family="Arial,sans-serif" font-size="11" text-anchor="middle" fill="#0f172a">' + rv + '</text>';
      }
      return { essential: true, svg: svgFrame(340, 84, rOut, 'Number line from ' + rMin + ' to ' + rMax) };
    }
    if (it.graph) {
      var g = it.graph;
      var x1v = Number(g.x1) || 0, y1v = Number(g.y1) || 0;
      var x2v = Number(g.x2) || 0, y2v = Number(g.y2) || 0;
      var minX = Number.isFinite(Number(g.minX)) ? Number(g.minX) : Math.min(0, x1v, x2v);
      var maxX = Number.isFinite(Number(g.maxX)) ? Number(g.maxX) : Math.max(6, x1v, x2v);
      var minY = Number.isFinite(Number(g.minY)) ? Number(g.minY) : Math.min(0, y1v, y2v);
      var maxY = Number.isFinite(Number(g.maxY)) ? Number(g.maxY) : Math.max(12, y1v, y2v);
      if (maxX <= minX) maxX = minX + 6;
      if (maxY <= minY) maxY = minY + 6;
      var spanX = maxX - minX;
      var spanY = maxY - minY;
      var gx = function (v) { return 44 + ((v - minX) / spanX) * 204; };
      var gy = function (v) { return 156 - ((v - minY) / spanY) * 124; };
      var fmtAxis = function (n) { return n < 0 ? ('\u2212' + Math.abs(n)) : String(n); };
      var gOut = '';
      var xStep = spanX <= 8 ? 1 : (spanX <= 16 ? 2 : 4);
      var yStep = spanY <= 8 ? 1 : (spanY <= 16 ? 2 : 4);
      var xStart = Math.ceil(minX / xStep) * xStep;
      var yStart = Math.ceil(minY / yStep) * yStep;
      for (var xi = xStart; xi <= maxX; xi += xStep) {
        var px = gx(xi).toFixed(1);
        gOut += '<line x1="' + px + '" y1="32" x2="' + px + '" y2="156" stroke="' + (xi === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (xi === 0 ? 2 : 1) + '"/>';
        gOut += '<text x="' + px + '" y="172" font-family="Arial,sans-serif" font-size="10.5" text-anchor="middle" fill="#0f172a">' + fmtAxis(xi) + '</text>';
      }
      for (var yi = yStart; yi <= maxY; yi += yStep) {
        var py = gy(yi).toFixed(1);
        gOut += '<line x1="44" y1="' + py + '" x2="248" y2="' + py + '" stroke="' + (yi === 0 ? '#0f172a' : '#cbd5e1') + '" stroke-width="' + (yi === 0 ? 2 : 1) + '"/>';
        gOut += '<text x="36" y="' + (Number(py) + 4).toFixed(1) + '" font-family="Arial,sans-serif" font-size="10.5" text-anchor="end" fill="#0f172a">' + fmtAxis(yi) + '</text>';
      }
      if (minX < 0 && maxX > 0 && (xStart % xStep !== 0 || 0 < xStart)) {
        var x0p = gx(0).toFixed(1);
        gOut += '<line x1="' + x0p + '" y1="32" x2="' + x0p + '" y2="156" stroke="#0f172a" stroke-width="2"/>';
      }
      if (minY < 0 && maxY > 0 && (yStart % yStep !== 0 || 0 < yStart)) {
        var y0p = gy(0).toFixed(1);
        gOut += '<line x1="44" y1="' + y0p + '" x2="248" y2="' + y0p + '" stroke="#0f172a" stroke-width="2"/>';
      }
      var p1x = gx(x1v), p1y = gy(y1v);
      var p2x = gx(x2v), p2y = gy(y2v);
      gOut += '<line x1="' + p1x.toFixed(1) + '" y1="' + p1y.toFixed(1) + '" x2="' + p2x.toFixed(1) + '" y2="' + p2y.toFixed(1) + '" stroke="#1d4ed8" stroke-width="2.2"/>';
      gOut += '<circle cx="' + p1x.toFixed(1) + '" cy="' + p1y.toFixed(1) + '" r="4.5" fill="#1d4ed8"/>';
      gOut += '<circle cx="' + p2x.toFixed(1) + '" cy="' + p2y.toFixed(1) + '" r="4.5" fill="#1d4ed8"/>';
      var lbl1X = Math.max(48, Math.min(234, p1x + 8));
      var lbl1Y = Math.max(24, Math.min(150, p1y + 13));
      var lbl2X = Math.max(48, Math.min(234, p2x + 8));
      var lbl2Y = Math.max(24, Math.min(150, p2y - 6));
      if (x1v !== 0 || y1v !== 0) {
        gOut += '<text x="' + lbl1X.toFixed(1) + '" y="' + lbl1Y.toFixed(1) + '" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" fill="#1d4ed8">(' + fmtAxis(x1v) + ', ' + fmtAxis(y1v) + ')</text>';
      }
      gOut += '<text x="' + lbl2X.toFixed(1) + '" y="' + lbl2Y.toFixed(1) + '" font-family="Arial,sans-serif" font-size="10.5" font-weight="700" fill="#1d4ed8">(' + fmtAxis(x2v) + ', ' + fmtAxis(y2v) + ')</text>';
      return { essential: true, svg: svgFrame(286, 186, gOut, 'Coordinate graph with line through (' + x1v + ', ' + y1v + ') and (' + x2v + ', ' + y2v + ')') };
    }
    if (it.table && Array.isArray(it.table.headers) && Array.isArray(it.table.rows)) {
      var hdrs = it.table.headers;
      var rows = it.table.rows;
      var cols = Math.max(2, hdrs.length);
      var colW = Math.floor(296 / cols);
      var rowH = 26;
      var hTot = 18 + (rows.length + 1) * rowH;
      var tOut = '';
      for (var ci = 0; ci < cols; ci++) {
        var cx = 12 + ci * colW;
        tOut += '<rect x="' + cx + '" y="10" width="' + colW + '" height="' + rowH + '" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>';
        tOut += '<text x="' + (cx + colW / 2) + '" y="27" font-family="Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(hdrs[ci] || '') + '</text>';
      }
      rows.forEach(function (r, ri) {
        var ryPos = 10 + (ri + 1) * rowH;
        for (var cj = 0; cj < cols; cj++) {
          var cx2 = 12 + cj * colW;
          var val = Array.isArray(r) ? (r[cj] != null ? r[cj] : '') : '';
          tOut += '<rect x="' + cx2 + '" y="' + ryPos + '" width="' + colW + '" height="' + rowH + '" fill="#ffffff" stroke="#334155" stroke-width="1"/>';
          tOut += '<text x="' + (cx2 + colW / 2) + '" y="' + (ryPos + 17) + '" font-family="Arial,sans-serif" font-size="11" text-anchor="middle" fill="#0f172a">' + escSvg(val) + '</text>';
        }
      });
      return { essential: true, svg: svgFrame(320, hTot, tOut, 'Data table with columns ' + hdrs.join(', ')) };
    }
    if (it.plot && Array.isArray(it.plot.values) && it.plot.values.length) {
      var vals = it.plot.values.slice().map(Number).filter(Number.isFinite).sort(function (a, b) { return a - b; });
      if (!vals.length) return null;
      var pMin = vals[0], pMax = vals[vals.length - 1];
      var span = Math.max(1, pMax - pMin);
      var pxOf = function (v) { return 28 + ((v - pMin) / span) * 264; };
      var counts = Object.create(null);
      var dOut = '<line x1="20" y1="76" x2="300" y2="76" stroke="#0f172a" stroke-width="2"/>';
      vals.forEach(function (v) {
        var k = String(v);
        counts[k] = (counts[k] || 0) + 1;
        var dx = pxOf(v).toFixed(1);
        var dy = (76 - counts[k] * 14).toFixed(1);
        dOut += '<circle cx="' + dx + '" cy="' + dy + '" r="4.5" fill="#1d4ed8"/>';
      });
      Object.keys(counts).forEach(function (k) {
        var dx2 = pxOf(Number(k)).toFixed(1);
        dOut += '<line x1="' + dx2 + '" y1="72" x2="' + dx2 + '" y2="80" stroke="#0f172a" stroke-width="1.4"/>';
        dOut += '<text x="' + dx2 + '" y="95" font-family="Arial,sans-serif" font-size="11" text-anchor="middle" fill="#0f172a">' + escSvg(k) + '</text>';
      });
      return { essential: true, svg: svgFrame(320, 108, dOut, 'Dot plot of values ' + vals.join(', ')) };
    }
    if (it.geo && it.geo.shape) {
      var geo = it.geo;
      var sh = geo.shape;
      if (sh === 'pythagorean') {
        return {
          essential: true,
          svg: svgFrame(250, 148,
            '<polygon points="48,120 48,30 198,120" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
            + '<rect x="48" y="106" width="14" height="14" fill="none" stroke="#0f172a" stroke-width="1.5"/>'
            + '<text x="32" y="80" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(geo.a || 'a') + '</text>'
            + '<text x="124" y="138" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(geo.b || 'b') + '</text>'
            + '<text x="138" y="68" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#1d4ed8">' + escSvg(geo.c || 'c') + '</text>',
            'Right triangle with sides ' + String(geo.a || 'a') + ', ' + String(geo.b || 'b') + ', and hypotenuse ' + String(geo.c || 'c')),
        };
      }
      if (sh === 'angle_line') {
        return {
          essential: true,
          svg: svgFrame(260, 114,
            '<line x1="24" y1="88" x2="236" y2="88" stroke="#0f172a" stroke-width="2.2"/>'
            + '<line x1="130" y1="88" x2="188" y2="24" stroke="#1d4ed8" stroke-width="2.2"/>'
            + '<text x="86" y="72" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(geo.a || '') + '</text>'
            + '<text x="172" y="74" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escSvg(geo.b || 'x°') + '</text>',
            'Straight-line supplementary angle pair with ' + String(geo.a || '') + ' and ' + String(geo.b || 'x')),
        };
      }
      if (sh === 'angle_right') {
        return {
          essential: true,
          svg: svgFrame(220, 126,
            '<line x1="48" y1="100" x2="184" y2="100" stroke="#0f172a" stroke-width="2.2"/>'
            + '<line x1="48" y1="100" x2="48" y2="22" stroke="#0f172a" stroke-width="2.2"/>'
            + '<rect x="48" y="86" width="14" height="14" fill="none" stroke="#0f172a" stroke-width="1.5"/>'
            + '<line x1="48" y1="100" x2="150" y2="38" stroke="#1d4ed8" stroke-width="2"/>'
            + '<text x="82" y="54" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">' + escSvg(geo.a || '') + '</text>'
            + '<text x="128" y="88" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#1d4ed8">' + escSvg(geo.b || 'x°') + '</text>',
            'Right-angle complementary pair with ' + String(geo.a || '') + ' and ' + String(geo.b || 'x')),
        };
      }
      if (sh === 'triangle_angles' || sh === 'triangle_area') {
        var tBody = '<polygon points="36,118 124,24 214,118" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>';
        if (sh === 'triangle_angles') {
          tBody += '<text x="64" y="108" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">' + escSvg(geo.a || '') + '</text>'
            + '<text x="168" y="108" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">' + escSvg(geo.b || '') + '</text>'
            + '<text x="124" y="52" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escSvg(geo.c || 'x°') + '</text>';
        } else {
          tBody += '<line x1="124" y1="24" x2="124" y2="118" stroke="#1d4ed8" stroke-width="1.6" stroke-dasharray="4 3"/>'
            + '<text x="132" y="78" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#1d4ed8">' + escSvg(geo.height || '') + '</text>'
            + '<text x="124" y="136" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(geo.base || '') + '</text>';
        }
        return { essential: true, svg: svgFrame(250, 146, tBody, sh === 'triangle_angles' ? ('Triangle with angles ' + String(geo.a || '') + ', ' + String(geo.b || '') + ', and ' + String(geo.c || 'x')) : ('Triangle with base ' + String(geo.base || '') + ' and height ' + String(geo.height || ''))) };
      }
      if (sh === 'rect') {
        return {
          essential: true,
          svg: svgFrame(250, 126,
            '<rect x="44" y="28" width="150" height="72" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
            + '<text x="119" y="20" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(geo.w || '') + '</text>'
            + '<text x="206" y="68" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">' + escSvg(geo.h || '') + '</text>',
            'Rectangle with width ' + String(geo.w || '') + ' and height ' + String(geo.h || '')),
        };
      }
      if (sh === 'circle') {
        return {
          essential: true,
          svg: svgFrame(220, 134,
            '<circle cx="110" cy="67" r="46" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
            + '<circle cx="110" cy="67" r="3" fill="#0f172a"/>'
            + '<line x1="110" y1="67" x2="156" y2="67" stroke="#1d4ed8" stroke-width="2"/>'
            + '<text x="133" y="58" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escSvg(geo.r || '') + '</text>',
            'Circle with radius ' + String(geo.r || '')),
        };
      }
      if (sh === 'prism') {
        return {
          essential: true,
          svg: svgFrame(250, 140,
            '<rect x="40" y="48" width="120" height="68" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
            + '<polygon points="40,48 76,22 196,22 160,48" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.8"/>'
            + '<polygon points="160,48 196,22 196,90 160,116" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.8"/>'
            + '<text x="100" y="132" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0f172a">' + escSvg(geo.l || '') + '</text>'
            + '<text x="192" y="114" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">' + escSvg(geo.w || '') + '</text>'
            + '<text x="204" y="62" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#1d4ed8">' + escSvg(geo.h || '') + '</text>',
            'Rectangular prism with length ' + String(geo.l || '') + ', width ' + String(geo.w || '') + ', and height ' + String(geo.h || '')),
        };
      }
      if (sh === 'cylinder') {
        return {
          essential: true,
          svg: svgFrame(230, 144,
            '<ellipse cx="104" cy="34" rx="46" ry="14" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>'
            + '<line x1="58" y1="34" x2="58" y2="108" stroke="#0f172a" stroke-width="2"/>'
            + '<line x1="150" y1="34" x2="150" y2="108" stroke="#0f172a" stroke-width="2"/>'
            + '<ellipse cx="104" cy="108" rx="46" ry="14" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>'
            + '<line x1="104" y1="34" x2="150" y2="34" stroke="#1d4ed8" stroke-width="2"/>'
            + '<text x="127" y="26" font-family="Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#1d4ed8">' + escSvg(geo.r || '') + '</text>'
            + '<text x="160" y="76" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#0f172a">' + escSvg(geo.h || '') + '</text>',
            'Cylinder with radius ' + String(geo.r || '') + ' and height ' + String(geo.h || '')),
        };
      }
    }
    return null;
  }

  function workspaceTypeForSecondaryItem(it, strand) {
    if (!it || typeof it !== 'object') return 'box';
    var k = String(it.kind || '');
    var p = String(it.prompt || '').toLowerCase();
    if (k === 'slope_triangle' || /\bslope\b|coordinate|\by\s*=|graph\b/.test(p)) return 'coordinate_grid';
    if (k === 'ratio_table' || /\bratio\b|unit rate|proportion|percent/.test(p)) return 'ratio_table';
    if (k === 'data_plot' || /\bmedian\b|\bmean\b|\biqr\b|box plot|quartile/.test(p)) return 'data_plot';
    if (k === 'area_box') return 'area_model';
    if (k === 'number_line_signed' || k === 'inequality_ray') return 'number_line';
    if (k === 'equation_steps' || k === 'order_ops' || k === 'geometry_visual' || /\bsolve\b|equation|=/.test(p) || strand === 'algebra') return 'equation_steps';
    return 'box';
  }

  function enrichSecondaryDocxModel(model, lessons) {
    if (!model || !Array.isArray(model.items)) return model;
    var list = Array.isArray(lessons) ? lessons : [lessons];
    var rawItems = [];
    var workedExamples = [];
    list.forEach(function (les) {
      var strand = (les && les.meta && les.meta.strand) || '';
      var blkItems = (les && les.blocks && les.blocks[0] && les.blocks[0].items) || [];
      blkItems.forEach(function (it) { rawItems.push({ item: it, strand: strand }); });
      if (les && les.workedModel && les.workedModel.problem) {
        workedExamples.push({
          title: les.workedModel.heading || 'Worked Model',
          prompt: les.workedModel.problem,
          steps: Array.isArray(les.workedModel.steps) ? les.workedModel.steps : [],
        });
      }
    });
    model.items.forEach(function (mItem, idx) {
      var pair = rawItems[idx];
      if (!pair || !pair.item) return;
      var raw = pair.item;
      var ws = workspaceTypeForSecondaryItem(raw, pair.strand);
      mItem.workspaceType = ws;
      mItem.workspace = ws;
      if (ws === 'ratio_table' && raw.table && Array.isArray(raw.table.headers) && raw.table.headers.length >= 2) {
        mItem.workspaceLabels = [String(raw.table.headers[0]), String(raw.table.headers[1])];
      }
      var vis = buildSecondaryItemSvg(raw);
      if (vis && vis.svg) {
        if (vis.essential) mItem.diagramSvg = vis.svg;
        else mItem.svg = vis.svg;
      }
    });
    if (workedExamples.length && !model.workedExamples) {
      model.workedExamples = workedExamples;
    }
    return model;
  }

  function buildSecondaryDocxBytes(docxApi, zipApi, model, mode, win, doc, extraOpts) {
    if (!docxApi || !zipApi) return Promise.reject(new Error('Word handout builder is not loaded.'));
    var ex = extraOpts && typeof extraOpts === 'object' ? extraOpts : {};
    var density = ex.density || (model && model.density) || undefined;
    var incSteps = ex.includeWorkedSteps !== undefined ? !!ex.includeWorkedSteps
      : (ex.workedSolutions !== undefined ? !!ex.workedSolutions
        : (model && model.includeWorkedSteps !== undefined ? !!model.includeWorkedSteps : true));
    var opts = { zip: zipApi, mode: mode, win: win, doc: doc, workedSolutions: incSteps, includeWorkedSteps: incSteps };
    if (density) opts.density = density;
    if (model && typeof model === 'object') {
      if (density) model.density = density;
      model.workedSolutions = incSteps;
      model.includeWorkedSteps = incSteps;
    }
    var p = typeof docxApi.buildVisualMathDocxAsync === 'function'
      ? Promise.resolve(docxApi.buildVisualMathDocxAsync(model, opts))
      : (typeof docxApi.buildVisualMathDocx === 'function'
        ? Promise.resolve(docxApi.buildVisualMathDocx(model, opts))
        : Promise.reject(new Error('Word handout builder is not loaded.')));
    return p.then(function (out) {
      var bytes = out instanceof Uint8Array ? out : (out && out.bytes ? out.bytes : null);
      if (!bytes) throw new Error('Could not package Word document.');
      return bytes;
    });
  }

  function slug(s, maxLen) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, maxLen || 40) || 'packet';
  }

  function triggerDownload(doc, win, content, fileName, mimeType) {
    var blob = content instanceof Blob ? content : new win.Blob(Array.isArray(content) ? content : [content], { type: mimeType || 'text/html;charset=utf-8' });
    var url = win.URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    doc.body.appendChild(a);
    a.click();
    a.remove();
    win.setTimeout(function () {
      try { win.URL.revokeObjectURL(url); } catch (_) {}
    }, 1500);
  }

  function parseHashParams(hashStr) {
    var out = Object.create(null);
    var raw = String(hashStr || '').replace(/^#/, '').trim();
    if (!raw) return out;
    raw.split('&').forEach(function (part) {
      var idx = part.indexOf('=');
      if (idx <= 0) return;
      var k = part.slice(0, idx).trim().toLowerCase();
      var v = part.slice(idx + 1).trim();
      try { out[k] = decodeURIComponent(v); } catch (_) { out[k] = v; }
    });
    return out;
  }

  function initPage(doc, win) {
    if (!doc || !win) return null;
    var unitGrid = doc.getElementById('ms-unit-grid');
    if (!unitGrid) return null;
    if (unitGrid.getAttribute('data-ms-bound') === '1') return api._controller || null;
    unitGrid.setAttribute('data-ms-bound', '1');

    var builder = win.AlloPacketMathSecondary || (root && root.AlloPacketMathSecondary) || null;
    var loader = win.AlloWordSoundsTakeHome || (root && root.AlloWordSoundsTakeHome) || null;
    var sb = win.AlloPacketStationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var mr = win.AlloPacketMathRender || (root && root.AlloPacketMathRender) || null;
    var zipApi = win.AlloPacketZip || (root && root.AlloPacketZip) || null;
    var docxApi = win.AlloPacketDocx || (root && root.AlloPacketDocx) || null;
    var qrCrypto = win.AlloPacketQrCrypto || (root && root.AlloPacketQrCrypto) || null;
    var handoff = win.AlloPacketHandoff || (root && root.AlloPacketHandoff) || null;

    var $ = function (id) { return doc.getElementById(id); };
    var el = function (tag, cls, txt) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (txt != null) n.textContent = String(txt);
      return n;
    };
    var announce = function (msg) {
      var live = $('ms-live');
      if (live) live.textContent = String(msg || '');
    };
    var appendMath = function (parent, text) {
      if (mr && typeof mr.renderMathNodes === 'function') {
        try {
          var node = mr.renderMathNodes(doc, text);
          if (node) {
            if (parent.tagName === 'BUTTON' && !parent.getAttribute('aria-label')) {
              var srSpan = node.querySelector && node.querySelector('.sr-only');
              var spokenLbl = srSpan ? String(srSpan.textContent || '').trim() : '';
              if (spokenLbl) { parent.setAttribute('aria-label', spokenLbl); srSpan.setAttribute('aria-hidden', 'true'); }
            }
            parent.appendChild(node);
            return;
          }
        } catch (_) {}
      }
      parent.appendChild(doc.createTextNode(String(text || '')));
    };

    var state = {
      strand: 'rational',
      zone: 'all',
      unitId: 'ms_rat_u1',
      selectedLangs: [],
    };
    var boardState = {
      open: false,
      unitId: '',
      title: '',
      form: 'A',
      items: [],
      idx: 0,
      stepsShown: 0,
      answerShown: false,
      sizeIdx: 1,
      audioEl: null,
    };
    var previewSession = null;

    function stopBoardAudio() {
      if (boardState.audioEl) {
        try { boardState.audioEl.pause(); } catch (_) {}
        boardState.audioEl = null;
      }
      try {
        if (win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
          win.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function mountSvgVisual(host, svgStr, ariaLabel) {
      if (!host) return false;
      host.textContent = '';
      if (!svgStr || typeof win.DOMParser !== 'function') return false;
      try {
        var parsed = new win.DOMParser().parseFromString(svgStr, 'image/svg+xml');
        var svgEl = parsed && parsed.documentElement;
        if (!svgEl || String(svgEl.tagName || '').toLowerCase() !== 'svg' || parsed.querySelector('parsererror')) return false;
        var imported = doc.importNode(svgEl, true);
        imported.setAttribute('role', 'img');
        if (!String(imported.getAttribute('aria-label') || '').trim()) {
          imported.setAttribute('aria-label', ariaLabel || 'Math visual diagram');
        }
        imported.setAttribute('focusable', 'false');
        host.appendChild(imported);
        return true;
      } catch (_) {
        return false;
      }
    }

    function applyBoardSize(nextIdx) {
      var clamped = Math.max(0, Math.min(3, Number(nextIdx)));
      boardState.sizeIdx = clamped;
      var panel = $('ms-board-panel');
      if (panel) {
        panel.className = 'ms-board-panel ms-board-size-' + clamped;
      }
      var zOut = $('ms-board-zoom-out');
      var zIn = $('ms-board-zoom-in');
      if (zOut) zOut.disabled = clamped <= 0;
      if (zIn) zIn.disabled = clamped >= 3;
    }

    function buildSecondaryVisualDisclosure(it, idx, answerShown, svgNode) {
      if (!it || typeof it !== 'object') return null;
      var spec = null;
      if (it.areaBox) {
        var ab = it.areaBox;
        spec = {
          kind: 'secondary-area-box',
          caption: 'Distributive area box for item ' + (idx + 1),
          summary: 'Two-part area model with outer factor ' + String(ab.outer || '') + ' across top terms ' + String(ab.top1 || '') + ' and ' + String(ab.top2 || '') + '.',
          headers: ['Region', 'Factor / Term', 'Product'],
          rows: [
            ['Outer factor', String(ab.outer || ''), 'Multiplies each column'],
            ['Left box', String(ab.top1 || ''), answerShown && it.target ? String(it.target) : '?'],
            ['Right box', String(ab.top2 || ''), answerShown && it.target ? 'See combined answer' : '?']
          ]
        };
      } else if (it.nl) {
        var nl = it.nl;
        var minN = Number.isFinite(Number(nl.min)) ? Number(nl.min) : -10;
        var maxN = Number.isFinite(Number(nl.max)) ? Number(nl.max) : 10;
        spec = {
          kind: 'secondary-number-line',
          caption: 'Number line for item ' + (idx + 1),
          summary: 'Number line spanning ' + minN + ' to ' + maxN + (Number.isFinite(Number(nl.start)) ? (' with starting point at ' + nl.start + '.') : '.'),
          headers: ['Feature', 'Value'],
          rows: [
            ['Minimum tick', String(minN)],
            ['Maximum tick', String(maxN)],
            ['Marked start', Number.isFinite(Number(nl.start)) ? String(nl.start) : 'None']
          ]
        };
      } else if (it.ray) {
        var ry = it.ray;
        var rMin = Number.isFinite(Number(ry.min)) ? Number(ry.min) : -8;
        var rMax = Number.isFinite(Number(ry.max)) ? Number(ry.max) : 8;
        spec = {
          kind: 'secondary-inequality-ray',
          caption: 'Inequality number line for item ' + (idx + 1),
          summary: 'Number line from ' + rMin + ' to ' + rMax + ' for graphing the inequality solution set.',
          headers: ['Feature', 'Value'],
          rows: [
            ['Minimum tick', String(rMin)],
            ['Maximum tick', String(rMax)],
            ['Boundary', answerShown && it.target ? String(it.target) : 'Hidden until answer shown']
          ]
        };
      } else if (it.graph) {
        var g = it.graph;
        spec = {
          kind: 'secondary-coordinate-graph',
          caption: 'Coordinate plane for item ' + (idx + 1),
          summary: 'Coordinate grid displaying plotted points (' + String(g.x1 != null ? g.x1 : 0) + ', ' + String(g.y1 != null ? g.y1 : 0) + ') and (' + String(g.x2 != null ? g.x2 : 0) + ', ' + String(g.y2 != null ? g.y2 : 0) + ').',
          headers: ['Point', 'x', 'y'],
          rows: [
            ['Point 1', String(g.x1 != null ? g.x1 : 0), String(g.y1 != null ? g.y1 : 0)],
            ['Point 2', String(g.x2 != null ? g.x2 : 0), String(g.y2 != null ? g.y2 : 0)]
          ]
        };
      } else if (it.table && Array.isArray(it.table.headers) && Array.isArray(it.table.rows)) {
        spec = {
          kind: 'secondary-data-table',
          caption: 'Data table for item ' + (idx + 1),
          summary: 'Table with columns ' + it.table.headers.map(String).join(', ') + ' (' + it.table.rows.length + ' rows).',
          headers: it.table.headers.map(String),
          rows: it.table.rows.map(function (r) {
            return Array.isArray(r) ? r.map(function (v) { return v == null ? '' : String(v); }) : [String(r || '')];
          })
        };
      } else if (it.plot && Array.isArray(it.plot.values) && it.plot.values.length) {
        var pVals = it.plot.values.slice().map(Number).filter(Number.isFinite).sort(function (a, b) { return a - b; });
        var freq = Object.create(null);
        pVals.forEach(function (v) { freq[String(v)] = (freq[String(v)] || 0) + 1; });
        spec = {
          kind: 'secondary-dot-plot',
          caption: 'Dot plot values for item ' + (idx + 1),
          summary: 'Dot plot showing ' + pVals.length + ' values in ascending order: ' + pVals.join(', ') + '.',
          headers: ['Value', 'Count'],
          rows: Object.keys(freq).sort(function (a, b) { return Number(a) - Number(b); }).map(function (k) {
            return [k, String(freq[k])];
          })
        };
      } else if (it.geo && it.geo.shape) {
        var geo = it.geo;
        var gRows = [['Shape', String(geo.shape).replace(/_/g, ' ')]];
        Object.keys(geo).forEach(function (k) {
          if (k !== 'shape' && geo[k] != null && geo[k] !== '') {
            gRows.push([k, String(geo[k])]);
          }
        });
        gRows.push(['Answer', answerShown && it.target ? String(it.target) : 'Hidden until answer shown']);
        spec = {
          kind: 'secondary-geometry-diagram',
          caption: 'Geometry diagram for item ' + (idx + 1),
          summary: 'Geometry figure (' + String(geo.shape).replace(/_/g, ' ') + ') with given measurements listed in the table.',
          headers: ['Dimension / Angle', 'Label'],
          rows: gRows
        };
      } else if (it.hsVisual && it.hsVisual.kind) {
        var hv = it.hsVisual;
        var hvRows = [['Visual type', String(hv.kind).replace(/_/g, ' ')]];
        if (hv.label) hvRows.push(['Label', String(hv.label)]);
        if (hv.caption) hvRows.push(['Caption', String(hv.caption)]);
        if (hv.subLabel) hvRows.push(['Detail', String(hv.subLabel)]);
        if (hv.prompt) hvRows.push(['Context', String(hv.prompt)]);
        spec = {
          kind: 'secondary-hs-visual',
          caption: 'High school math diagram for item ' + (idx + 1),
          summary: String(hv.alt || hv.ariaLabel || hv.caption || ('Visual diagram (' + hv.kind + ') for item ' + (idx + 1) + '.')),
          headers: ['Feature', 'Detail'],
          rows: hvRows
        };
      } else if (svgNode) {
        var svgLabels = [];
        var tNodes = svgNode.querySelectorAll('text');
        for (var ti = 0; ti < tNodes.length; ti++) {
          var tv = String(tNodes[ti].textContent || '').replace(/\s+/g, ' ').trim();
          if (tv && svgLabels.indexOf(tv) < 0) svgLabels.push(tv);
        }
        spec = {
          kind: 'secondary-visual-diagram',
          caption: 'Diagram labels for item ' + (idx + 1),
          summary: String(svgNode.getAttribute('aria-label') || ('Math visual diagram for item ' + (idx + 1) + '.')),
          headers: ['Feature', 'Value'],
          rows: [
            ['Visible labels', svgLabels.length ? svgLabels.join(', ') : 'Unlabeled diagram'],
            ['Answer', answerShown && it.target ? String(it.target) : 'Hidden until answer shown']
          ]
        };
      }
      if (!spec) return null;
      var mathApi = mr || (win && win.AlloPacketMathRender) || (root && root.AlloPacketMathRender) || null;
      if (mathApi && typeof mathApi.createVisualModelDisclosure === 'function') {
        return mathApi.createVisualModelDisclosure(doc, spec);
      }
      var det = doc.createElement('details');
      det.className = 'math-model-table-disclosure';
      det.setAttribute('data-model-kind', spec.kind);
      var sum = doc.createElement('summary');
      sum.textContent = 'Show visual model as text and table';
      det.appendChild(sum);
      var body = doc.createElement('div');
      body.className = 'math-model-table-body';
      var p = doc.createElement('p');
      p.className = 'math-model-text-summary';
      p.textContent = spec.summary;
      body.appendChild(p);
      var tbl = doc.createElement('table');
      tbl.className = 'math-model-data-table';
      var cap = doc.createElement('caption');
      cap.textContent = spec.caption;
      tbl.appendChild(cap);
      var thead = doc.createElement('thead');
      var htr = doc.createElement('tr');
      spec.headers.forEach(function (hTxt) {
        var th = doc.createElement('th');
        th.setAttribute('scope', 'col');
        th.textContent = hTxt;
        htr.appendChild(th);
      });
      thead.appendChild(htr);
      tbl.appendChild(thead);
      var tbody = doc.createElement('tbody');
      spec.rows.forEach(function (rArr) {
        var tr = doc.createElement('tr');
        rArr.forEach(function (cellTxt, ci) {
          var cell = doc.createElement(ci === 0 ? 'th' : 'td');
          if (ci === 0) cell.setAttribute('scope', 'row');
          cell.textContent = cellTxt;
          tr.appendChild(cell);
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      body.appendChild(tbl);
      det.appendChild(body);
      return det;
    }

    function renderBoardItem() {
      var panel = $('ms-board-panel');
      if (!panel || !boardState.open) return;
      var items = boardState.items || [];
      var total = items.length;
      if (!total) return;
      if (boardState.idx < 0) boardState.idx = 0;
      if (boardState.idx >= total) boardState.idx = total - 1;
      var it = items[boardState.idx];
      var steps = Array.isArray(it.solutionSteps) ? it.solutionSteps : [];

      var titleEl = $('ms-board-title');
      var badgeEl = $('ms-board-form-badge');
      var cntEl = $('ms-board-counter');
      var promptEl = $('ms-board-prompt');
      var visEl = $('ms-board-visual');
      var stepsWrap = $('ms-board-steps-wrap');
      var stepsOl = $('ms-board-steps');
      var ansEl = $('ms-board-answer');
      var prevBtn = $('ms-board-prev');
      var nextBtn = $('ms-board-next');
      var stepBtn = $('ms-board-step');
      var ansToggle = $('ms-board-answer-toggle');

      if (titleEl) titleEl.textContent = boardState.title || 'Classroom Board';
      if (badgeEl) badgeEl.textContent = 'Form ' + boardState.form;
      if (cntEl) cntEl.textContent = (boardState.idx + 1) + ' of ' + total;
      if (promptEl) {
        promptEl.textContent = '';
        appendMath(promptEl, it.prompt || '');
      }
      if (visEl) {
        var wasOpen = !!visEl.querySelector('details.math-model-table-disclosure[open]');
        var visObj = buildSecondaryItemSvg(it);
        var mounted = visObj && visObj.svg ? mountSvgVisual(visEl, visObj.svg, 'Diagram for item ' + (boardState.idx + 1)) : false;
        if (mounted) {
          var disc = buildSecondaryVisualDisclosure(it, boardState.idx, !!boardState.answerShown, visEl.querySelector('svg'));
          if (disc) {
            if (wasOpen) disc.open = true;
            visEl.appendChild(disc);
          }
        }
        visEl.hidden = !mounted;
      }
      if (stepsWrap && stepsOl) {
        stepsOl.textContent = '';
        var shown = Math.min(boardState.stepsShown, steps.length);
        for (var si = 0; si < shown; si++) {
          var li = el('li');
          appendMath(li, steps[si]);
          stepsOl.appendChild(li);
        }
        stepsWrap.hidden = shown === 0;
      }
      if (stepBtn) {
        if (!steps.length) {
          stepBtn.textContent = 'No worked steps';
          stepBtn.disabled = true;
        } else if (boardState.stepsShown >= steps.length) {
          stepBtn.textContent = 'All worked steps shown (' + steps.length + '/' + steps.length + ')';
          stepBtn.disabled = true;
        } else {
          stepBtn.textContent = 'Show worked step (' + boardState.stepsShown + '/' + steps.length + ')';
          stepBtn.disabled = false;
        }
      }
      if (ansEl) {
        ansEl.textContent = '';
        if (boardState.answerShown) {
          ansEl.appendChild(el('strong', null, 'Answer: '));
          appendMath(ansEl, it.target || '');
          ansEl.hidden = false;
        } else {
          ansEl.hidden = true;
        }
      }
      if (ansToggle) {
        ansToggle.textContent = boardState.answerShown ? 'Hide answer' : 'Show answer';
        ansToggle.setAttribute('aria-pressed', boardState.answerShown ? 'true' : 'false');
      }
      if (prevBtn) prevBtn.disabled = boardState.idx <= 0;
      if (nextBtn) nextBtn.disabled = boardState.idx >= total - 1;
      applyBoardSize(boardState.sizeIdx);
    }

    function openBoard() {
      if (!builder) return false;
      var unit = builder.unitById(state.unitId) || builder.unitsForStrand(state.strand)[0];
      if (!unit) return false;
      var fCode = selectedForm();
      var items = typeof builder.getUnitItems === 'function' ? builder.getUnitItems(unit.id, fCode) : (unit.items || []);
      if (!items || !items.length) return false;
      stopBoardAudio();
      boardState.open = true;
      boardState.unitId = unit.id;
      boardState.title = unit.title;
      boardState.form = fCode;
      boardState.items = items.slice();
      boardState.idx = 0;
      boardState.stepsShown = 0;
      boardState.answerShown = false;
      var panel = $('ms-board-panel');
      if (panel) panel.hidden = false;
      var st = $('ms-board-status');
      if (st) st.textContent = 'Board mode active. Answer starts hidden.';
      renderBoardItem();
      var heading = $('ms-board-title');
      if (heading && typeof heading.focus === 'function') heading.focus();
      announce('Opened classroom board for ' + unit.title + ', Form ' + fCode + '.');
      return true;
    }

    function closeBoard() {
      stopBoardAudio();
      boardState.open = false;
      var panel = $('ms-board-panel');
      if (panel) panel.hidden = true;
      var btn = $('ms-present-board');
      if (btn && typeof btn.focus === 'function') btn.focus();
      announce('Closed classroom board.');
    }

    function revealNextBoardStep() {
      if (!boardState.open) return;
      var it = boardState.items[boardState.idx];
      var steps = (it && Array.isArray(it.solutionSteps)) ? it.solutionSteps : [];
      if (boardState.stepsShown < steps.length) {
        boardState.stepsShown += 1;
        renderBoardItem();
        var st = $('ms-board-status');
        if (st) st.textContent = 'Revealed worked step ' + boardState.stepsShown + ' of ' + steps.length + '.';
      }
    }

    function toggleBoardAnswer() {
      if (!boardState.open) return;
      boardState.answerShown = !boardState.answerShown;
      renderBoardItem();
      var st = $('ms-board-status');
      if (st) st.textContent = boardState.answerShown ? 'Answer shown on board.' : 'Answer hidden.';
    }

    function stepBoardItem(delta) {
      if (!boardState.open) return;
      var targetIdx = boardState.idx + delta;
      if (targetIdx < 0 || targetIdx >= boardState.items.length) return;
      stopBoardAudio();
      boardState.idx = targetIdx;
      boardState.stepsShown = 0;
      boardState.answerShown = false;
      renderBoardItem();
      var st = $('ms-board-status');
      if (st) st.textContent = 'Showing item ' + (boardState.idx + 1) + ' of ' + boardState.items.length + '. Answer hidden.';
    }

    function withSecondaryAudio(strandOrAll, runFn) {
      var ldr = (win && win.AlloPacketReadAloudMathSecondaryLoader) || (root && root.AlloPacketReadAloudMathSecondaryLoader) || null;
      if (!ldr) { runFn(); return; }
      var curStore = typeof ldr.getStore === 'function' ? ldr.getStore() : null;
      var sids = (strandOrAll === 'all')
        ? (Array.isArray(ldr.shards) ? ldr.shards.map(function (s) { return s.id; }) : [])
        : (typeof ldr.shardsForStrand === 'function' ? ldr.shardsForStrand(strandOrAll) : []);
      var missing = sids.filter(function (sid) { return !(curStore && curStore.loadedShards && curStore.loadedShards[sid]); });
      if (!missing.length || typeof ldr.ensureShard !== 'function') { runFn(); return; }
      Promise.all(missing.map(function (sid) { return ldr.ensureShard(sid); })).then(runFn, runFn);
    }

    function speakBoardItem() {
      if (!boardState.open) return false;
      var it = boardState.items[boardState.idx];
      if (!it || !it.prompt) return false;
      stopBoardAudio();
      var st = $('ms-board-status');
      var doSpeak = function () {
        var audioStore = win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary;
        var clips = audioStore && audioStore.clips;
        if (clips && typeof clips === 'object') {
          var clipKey = (loader && typeof loader.readAloudClipKey === 'function') ? loader.readAloudClipKey(it.prompt) : '';
          var uri = clips[it.prompt] || (clipKey && clips[clipKey]) || '';
          if (uri && typeof win.Audio === 'function') {
            try {
              var a = new win.Audio(uri);
              boardState.audioEl = a;
              var p = a.play();
              if (p && typeof p.catch === 'function') p.catch(function () {});
              if (st) st.textContent = 'Playing recorded read-aloud for item ' + (boardState.idx + 1) + '.';
              return true;
            } catch (_) {}
          }
        }
        var spokenText = (mr && typeof mr.toSpokenMath === 'function')
          ? mr.toSpokenMath(it.prompt, 'en', sb)
          : String(it.prompt);
        try {
          var synth = win.speechSynthesis;
          var Utt = win.SpeechSynthesisUtterance;
          if (synth && Utt && typeof synth.speak === 'function') {
            var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
            var local = (voices || []).filter(function (v) { return v && v.localService === true; });
            var pick = local.filter(function (v) { return /^en\b/i.test(String(v.lang || '')); })[0] || local[0] || null;
            if (pick) {
              var u = new Utt(spokenText);
              u.voice = pick;
              u.lang = pick.lang || 'en-US';
              u.rate = 0.94;
              synth.speak(u);
              if (st) st.textContent = 'Reading item ' + (boardState.idx + 1) + ' aloud with on-device voice.';
              return true;
            }
          }
        } catch (_) {}
        if (st) st.textContent = 'No local read-aloud voice available in this browser.';
        return false;
      };
      var ldr = (win && win.AlloPacketReadAloudMathSecondaryLoader) || (root && root.AlloPacketReadAloudMathSecondaryLoader) || null;
      var curStore = (ldr && typeof ldr.getStore === 'function') ? ldr.getStore() : null;
      var needSid = (ldr && typeof ldr.shardForText === 'function') ? ldr.shardForText(it.prompt) : '';
      if (needSid && !(curStore && curStore.loadedShards && curStore.loadedShards[needSid]) && typeof ldr.ensureShard === 'function') {
        if (st) st.textContent = 'Loading recorded read-aloud for item ' + (boardState.idx + 1) + '...';
        ldr.ensureShard(needSid).then(doSpeak, doSpeak);
        return true;
      }
      return doSpeak();
    }

    function clearPreview() {
      if (previewSession && typeof previewSession.stop === 'function') {
        try { previewSession.stop(); } catch (_) {}
      }
      previewSession = null;
    }

    function openPreview(built) {
      clearPreview();
      if (handoff && typeof handoff.openPreview === 'function') {
        previewSession = handoff.openPreview(win, TRY_PAGE, built.html, built.name || built.fileName);
        if (previewSession) return true;
      }
      try {
        var blob = new win.Blob([built.html], { type: 'text/html;charset=utf-8' });
        var url = win.URL.createObjectURL(blob);
        win.open(url, '_blank', 'noopener');
        return true;
      } catch (_) {
        return false;
      }
    }

    function selectedMode() {
      var m = $('ms-mode');
      return m && m.value === 'probe' ? 'probe' : 'practice';
    }

    function selectedForm() {
      var f = $('ms-form');
      return f && String(f.value || '').toUpperCase() === 'B' ? 'B' : 'A';
    }

    function sharedBuildOpts() {
      var learnerEl = $('ms-learner');
      var stationEl = $('ms-station-mode');
      var qrEl = $('ms-qr-key');
      var perfEl = $('ms-include-perf-task');
      var audioStore = (win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary) || undefined;
      return {
        loader: loader,
        mode: selectedMode(),
        form: selectedForm(),
        learner: learnerEl ? learnerEl.value.trim().slice(0, 40) : '',
        homeLanguages: state.selectedLangs.slice(),
        stationBilingual: sb,
        mathRender: mr,
        stationMode: !!(stationEl && stationEl.checked),
        includePerformanceTask: !!(perfEl && perfEl.checked),
        qrPublicKey: qrEl ? qrEl.value.trim() : '',
        qrCrypto: qrCrypto,
        readAloudClips: audioStore,
      };
    }

    function renderGlossaryPreview() {
      var box = $('ms-glossary-preview');
      if (!box) return;
      box.textContent = '';
      if (!state.selectedLangs.length || !sb || typeof sb.getMathGlossary !== 'function') {
        box.hidden = true;
        return;
      }
      var mode = selectedMode();
      if (mode === 'probe') {
        box.textContent = 'Check mode keeps the home-language directions banner and omits the vocabulary glossary.';
        box.hidden = false;
        return;
      }
      var rawGloss = sb.getMathGlossary('secondary', state.selectedLangs);
      var gloss = (rawGloss && rawGloss.glossary && typeof rawGloss.glossary === 'object') ? rawGloss.glossary : rawGloss;
      var keys = gloss ? Object.keys(gloss).slice(0, 8) : [];
      if (!keys.length) {
        box.hidden = true;
        return;
      }
      var titleP = el('p', null, 'Included secondary math glossary preview (' + state.selectedLangs.join(', ') + '):');
      box.appendChild(titleP);
      var ul = el('ul');
      keys.forEach(function (term) {
        var row = gloss[term];
        var parts = state.selectedLangs.map(function (code) {
          var v = row && row[code];
          return v ? (code.toUpperCase() + ': ' + v) : '';
        }).filter(Boolean);
        ul.appendChild(el('li', null, term + (parts.length ? ' \u2014 ' + parts.join(' \u00b7 ') : '')));
      });
      box.appendChild(ul);
      box.hidden = false;
    }

    function buildLangCheckboxes() {
      var grid = $('ms-lang-grid');
      if (!grid) return;
      grid.textContent = '';
      HOME_LANGUAGES.forEach(function (lang) {
        var lbl = el('label', 'ms-lang-opt');
        var cb = doc.createElement('input');
        cb.type = 'checkbox';
        cb.value = lang.code;
        cb.setAttribute('data-ms-lang', lang.code);
        cb.addEventListener('change', function () {
          var checked = [];
          var all = grid.querySelectorAll('input[type="checkbox"]');
          for (var i = 0; i < all.length; i++) {
            if (all[i].checked) checked.push(all[i].value);
          }
          if (checked.length > MAX_LANGS) {
            cb.checked = false;
            checked = checked.filter(function (c) { return c !== lang.code; });
            announce('You can select up to ' + MAX_LANGS + ' home languages at a time.');
          }
          state.selectedLangs = checked;
          renderGlossaryPreview();
        });
        lbl.appendChild(cb);
        lbl.appendChild(el('span', null, lang.label));
        grid.appendChild(lbl);
      });
    }

    function populateBundleSelects() {
      if (!builder) return;
      var specs = [
        { id: 'ms-bundle-rat', strand: 'rational', def: 'ms_rat_u6' },
        { id: 'ms-bundle-alg', strand: 'algebra', def: 'ms_alg_u5' },
        { id: 'ms-bundle-geo', strand: 'geometry', def: 'ms_geo_u2' },
      ];
      specs.forEach(function (sp) {
        var sel = $(sp.id);
        if (!sel) return;
        sel.textContent = '';
        builder.unitsForStrand(sp.strand).forEach(function (u) {
          var opt = doc.createElement('option');
          opt.value = u.id;
          opt.textContent = 'Zone ' + u.zone + ' \u00b7 ' + u.title;
          if (u.id === sp.def) opt.selected = true;
          sel.appendChild(opt);
        });
      });
    }

    function syncBundleSelection(unit) {
      if (!unit) return;
      var map = { rational: 'ms-bundle-rat', algebra: 'ms-bundle-alg', geometry: 'ms-bundle-geo' };
      var sel = $(map[unit.strand]);
      if (sel) sel.value = unit.id;
    }

    function renderUnitPreview() {
      var box = $('ms-unit-preview');
      if (!box || !builder) return;
      var oldPreview = box.querySelector('.ms-preview-detail');
      var expanded = oldPreview && oldPreview.open && oldPreview.getAttribute('data-preview-for') === state.unitId;
      box.textContent = '';
      var unit = builder.unitById(state.unitId) || builder.unitsForStrand(state.strand)[0];
      if (!unit) return;
      state.unitId = unit.id;
      syncBundleSelection(unit);

      var fCode = selectedForm();
      var previewItems = typeof builder.getUnitItems === 'function' ? builder.getUnitItems(unit.id, fCode) : (unit.items || []);
      var perfEl = $('ms-include-perf-task');
      var perfTaskOn = !!(perfEl && perfEl.checked && typeof builder.performanceTaskForUnit === 'function');
      var perfPreview = perfTaskOn ? builder.performanceTaskForUnit(unit.id, unit.strand) : null;
      var check = selectedMode() === 'probe';
      var modeNote = $('ms-mode-note');
      if (modeNote) modeNote.textContent = check ? 'One answer per question. No hints or retries.' : 'Students can use hints, examples and retries.';
      var formNote = $('ms-form-note');
      if (formNote) formNote.textContent = fCode === 'B' ? 'New numbers for a second attempt.' : 'Start here for the first assignment.';
      var h3 = el('h3', null, unit.title);
      h3.id = 'ms-selection-title';
      h3.tabIndex = -1;
      var meta = el('p', 'ms-selection-meta', (check ? 'One-try check' : 'Practice') + ' · Form ' + fCode + ' · ' +
        previewItems.length + (previewItems.length === 1 ? ' question' : ' questions') + (perfPreview ? ' + one three-part task' : ''));
      box.appendChild(h3);
      box.appendChild(meta);
      if (previewItems.length) {
        var first = el('p', 'ms-first-question');
        first.appendChild(el('strong', '', 'First question'));
        appendMath(first, previewItems[0].prompt || '');
        box.appendChild(first);
      }
      var detail = el('details', 'ms-preview-detail');
      detail.setAttribute('data-preview-for', unit.id);
      if (expanded) detail.open = true;
      detail.appendChild(el('summary', '', 'All questions and teacher notes'));
      detail.appendChild(el('p', 'hint', 'Zone ' + unit.zone + ' (' + unit.zoneKey + ')' + (unit.standards ? ' · ' + unit.standards : '')));
      var prompts = el('ol', 'ms-preview-items');
      previewItems.forEach(function (it) {
        var li = el('li');
        appendMath(li, it.prompt || '');
        prompts.appendChild(li);
      });
      if (perfPreview) {
        var task = el('li', '', perfPreview.title);
        var parts = el('ol', 'ms-preview-items');
        (perfPreview.parts || []).forEach(function (part) {
          var li = el('li');
          appendMath(li, part.prompt || '');
          parts.appendChild(li);
        });
        task.appendChild(parts);
        prompts.appendChild(task);
      }
      detail.appendChild(prompts);
      box.appendChild(detail);

      if (unit.workedModel) {
        var wmTitle = el('p', null);
        wmTitle.appendChild(el('strong', null, 'Teacher example · '));
        appendMath(wmTitle, unit.workedModel.problem || '');
        detail.appendChild(wmTitle);
        var ol = el('ol', 'ms-preview-steps');
        (unit.workedModel.steps || []).forEach(function (st) {
          var li = el('li');
          appendMath(li, st);
          ol.appendChild(li);
        });
        detail.appendChild(ol);
      }
    }

    function matchingTerms(value) {
      return String(value || '').toLowerCase().replace(/%/g, ' percent ').replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
    }

    function renderUnitGrid(browsing) {
      if (!builder) return;
      unitGrid.textContent = '';
      var search = $('ms-unit-search');
      var terms = matchingTerms(search && search.value);
      var searching = terms.length > 0;
      var filters = $('ms-unit-filters');
      if (filters) filters.hidden = searching;
      var panel = $('ms-unit-panel');
      if (panel) {
        panel.setAttribute('role', searching ? 'region' : 'tabpanel');
        panel.setAttribute('aria-labelledby', searching ? 'ms-unit-search' : 'ms-tab-' + state.strand);
      }
      unitGrid.setAttribute('aria-label', searching ? 'Matching units' : 'Units in selected strand');
      var units = searching ? builder.unitsForStrand('').filter(function (u) {
        var words = matchingTerms([u.title, u.focus, u.strand, u.standards, u.zoneKey].join(' ')).join(' ');
        return terms.every(function (term) { return words.indexOf(term) >= 0; });
      }) : builder.unitsForStrand(state.strand).filter(function (u) {
        return state.zone === 'all' || u.zoneKey === state.zone;
      });
      if (!searching && !units.length) units = builder.unitsForStrand(state.strand);
      var count = $('ms-unit-count');
      if (count) count.textContent = units.length ?
        units.length + (units.length === 1 ? ' unit' : ' units') + (searching ? ' across all strands. Clear the search to browse.' : '. Choose a unit to preview it.') :
        'No matching units. Try a shorter term or clear the search. Your packet is unchanged.';
      var foundCurrent = units.some(function (u) { return u.id === state.unitId; });
      if (!browsing && !searching && !foundCurrent && units[0]) state.unitId = units[0].id;

      units.forEach(function (u) {
        var selected = u.id === state.unitId;
        var btn = el('button', 'ms-unit-card');
        btn.type = 'button';
        btn.setAttribute('data-unit-id', u.id);
        btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
        var zoneLabel = 'Zone ' + u.zone + ' \u00b7 ' + u.zoneKey.charAt(0).toUpperCase() + u.zoneKey.slice(1) + (u.hsLevel ? ' \u00b7 HS 9\u201312' : '');
        btn.appendChild(el('span', 'ms-unit-badge', zoneLabel));
        btn.appendChild(el('span', 'ms-unit-title', u.title));
        btn.appendChild(el('span', 'ms-unit-focus', u.focus));
        btn.addEventListener('click', function () {
          state.unitId = u.id;
          if (search) search.value = '';
          if (searching && state.zone !== 'all' && state.zone !== u.zoneKey) {
            state.strand = u.strand;
            setActiveZone('all', true);
          }
          setActiveStrand(u.strand, false);
          var picker = $('ms-unit-picker');
          if (picker) picker.open = false;
          var title = $('ms-selection-title');
          if (title) title.focus();
          announce('Selected ' + u.title + '.');
        });
        unitGrid.appendChild(btn);
      });
      if (!browsing && !searching) renderUnitPreview();
    }

    function setActiveStrand(strandKey, focusTab, browsing) {
      if (!builder || !builder.STRANDS[strandKey]) return;
      state.strand = strandKey;
      var tabs = doc.querySelectorAll('.ms-tab');
      var panel = $('ms-unit-panel');
      for (var i = 0; i < tabs.length; i++) {
        var t = tabs[i];
        var on = t.getAttribute('data-strand') === strandKey;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && panel) panel.setAttribute('aria-labelledby', t.id);
        if (on && focusTab && typeof t.focus === 'function') t.focus();
      }
      var units = builder.unitsForStrand(strandKey);
      if (!browsing && !units.some(function (u) { return u.id === state.unitId; }) && units[0]) {
        state.unitId = units[0].id;
      }
      renderUnitGrid(browsing);
    }

    function setActiveZone(zoneKey, browsing) {
      state.zone = zoneKey || 'all';
      var btns = doc.querySelectorAll('.ms-zone-btn');
      for (var i = 0; i < btns.length; i++) {
        btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-zone') === state.zone ? 'true' : 'false');
      }
      renderUnitGrid(browsing);
    }

    // Wire strand tabs + keyboard navigation
    var tabEls = Array.prototype.slice.call(doc.querySelectorAll('.ms-tab'));
    tabEls.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        setActiveStrand(tab.getAttribute('data-strand'), false, true);
      });
      tab.addEventListener('keydown', function (ev) {
        var nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabEls.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabEls.length) % tabEls.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = tabEls.length - 1;
        if (nextIdx >= 0) {
          ev.preventDefault();
          setActiveStrand(tabEls[nextIdx].getAttribute('data-strand'), true, true);
        }
      });
    });

    // Wire zone buttons
    Array.prototype.slice.call(doc.querySelectorAll('.ms-zone-btn')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        setActiveZone(btn.getAttribute('data-zone'), true);
      });
    });

    var unitSearch = $('ms-unit-search');
    if (unitSearch) unitSearch.addEventListener('input', function () { renderUnitGrid(true); });
    var modeEl = $('ms-mode');
    if (modeEl) modeEl.addEventListener('change', function () {
      renderGlossaryPreview();
      renderUnitPreview();
      announce($('ms-mode-note') ? $('ms-mode-note').textContent : selectedMode());
    });
    var formEl = $('ms-form');
    if (formEl) {
      formEl.addEventListener('change', function () {
        renderUnitPreview();
        announce('Switched to Form ' + selectedForm() + '.');
      });
    }
    var perfTaskEl = $('ms-include-perf-task');
    if (perfTaskEl) {
      perfTaskEl.addEventListener('change', function () {
        renderUnitPreview();
        announce(perfTaskEl.checked ? 'Included 3-Part Performance Task.' : 'Removed 3-Part Performance Task.');
      });
    }

    // Custom Tier 1 auto-solver preview
    function renderCustomPreview() {
      var box = $('ms-custom-preview');
      var ta = $('ms-custom-text');
      var strandSel = $('ms-custom-strand');
      if (!box || !ta || !builder) return;
      box.textContent = '';
      var raw = ta.value.trim();
      if (!raw) return;
      var parsed = builder.parseCustomProblemSet(raw, strandSel ? strandSel.value : 'algebra');
      if (parsed.items.length) {
        box.appendChild(el('p', 'hint', 'Auto-solved ' + parsed.items.length + ' custom problem' + (parsed.items.length === 1 ? '' : 's') + ' ready to build:'));
        parsed.items.forEach(function (it, idx) {
          var card = el('div', 'ms-custom-item');
          var qP = el('p');
          qP.appendChild(el('strong', null, (idx + 1) + '. '));
          appendMath(qP, it.prompt);
          qP.appendChild(doc.createTextNode(' \u2192 Answer: '));
          var ansEl = el('strong');
          appendMath(ansEl, it.target);
          qP.appendChild(ansEl);
          card.appendChild(qP);
          if (it.solutionSteps && it.solutionSteps.length) {
            var sP = el('p', 'hint');
            appendMath(sP, it.solutionSteps.join(' \u00b7 '));
            card.appendChild(sP);
          }
          box.appendChild(card);
        });
      }
      if (parsed.errors.length) {
        var errBox = el('div', 'note note-problem');
        parsed.errors.forEach(function (msg) { errBox.appendChild(el('p', null, msg)); });
        box.appendChild(errBox);
      }
    }

    var customTa = $('ms-custom-text');
    if (customTa) customTa.addEventListener('input', renderCustomPreview);
    Array.prototype.slice.call(doc.querySelectorAll('.ms-sample-btn')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-sample');
        if (!customTa) return;
        customTa.value = key === 'clear' ? '' : (SAMPLES[key] || '');
        if ($('ms-custom-strand') && key === 'rational') $('ms-custom-strand').value = 'rational';
        else if ($('ms-custom-strand') && (key === 'equations' || key === 'inequalities' || key === 'hs_algebra')) $('ms-custom-strand').value = 'algebra';
        renderCustomPreview();
        announce(key === 'clear' ? 'Cleared custom problems.' : 'Loaded sample problem set.');
      });
    });

    // Unit download, preview, DOCX, Teacher Key, and Class Batch ZIP
    var unitStatus = $('ms-unit-status');
    function buildSelectedUnit() {
      return builder.buildHtml(Object.assign({}, sharedBuildOpts(), { unitId: state.unitId }));
    }

    var dlUnitBtn = $('ms-download-unit');
    if (dlUnitBtn) {
      dlUnitBtn.addEventListener('click', function () {
        withSecondaryAudio(state.unitId || state.strand, function () {
          try {
            var built = buildSelectedUnit();
            triggerDownload(doc, win, built.html, built.name, 'text/html;charset=utf-8');
            if (unitStatus) unitStatus.textContent = 'Downloaded ' + built.name + ' (' + Math.round(built.bytes / 1024) + ' KB).';
            announce('Downloaded ' + built.name);
          } catch (err) {
            if (unitStatus) unitStatus.textContent = 'Could not build packet: ' + (err && err.message ? err.message : 'check inputs.');
          }
        });
      });
    }

    var tryUnitBtn = $('ms-try-unit');
    if (tryUnitBtn) {
      tryUnitBtn.addEventListener('click', function () {
        withSecondaryAudio(state.unitId || state.strand, function () {
          try {
            var built = buildSelectedUnit();
            openPreview(built);
            if (unitStatus) unitStatus.textContent = 'Opened preview for ' + built.lesson.title + '.';
          } catch (err) {
            if (unitStatus) unitStatus.textContent = 'Preview unavailable: ' + (err && err.message ? err.message : 'check inputs.');
          }
        });
      });
    }

    // Wave 9: Live Classroom Board / Projector Mode controls & keyboard shortcuts
    var presentBoardBtn = $('ms-present-board');
    if (presentBoardBtn) presentBoardBtn.addEventListener('click', openBoard);
    var boardExitBtn = $('ms-board-exit');
    if (boardExitBtn) boardExitBtn.addEventListener('click', closeBoard);
    var boardPrevBtn = $('ms-board-prev');
    if (boardPrevBtn) boardPrevBtn.addEventListener('click', function () { stepBoardItem(-1); });
    var boardNextBtn = $('ms-board-next');
    if (boardNextBtn) boardNextBtn.addEventListener('click', function () { stepBoardItem(1); });
    var boardStepBtn = $('ms-board-step');
    if (boardStepBtn) boardStepBtn.addEventListener('click', revealNextBoardStep);
    var boardAnsToggle = $('ms-board-answer-toggle');
    if (boardAnsToggle) boardAnsToggle.addEventListener('click', toggleBoardAnswer);
    var boardSpeakBtn = $('ms-board-speak');
    if (boardSpeakBtn) boardSpeakBtn.addEventListener('click', speakBoardItem);
    var boardZoomIn = $('ms-board-zoom-in');
    if (boardZoomIn) boardZoomIn.addEventListener('click', function () { applyBoardSize(boardState.sizeIdx + 1); });
    var boardZoomOut = $('ms-board-zoom-out');
    if (boardZoomOut) boardZoomOut.addEventListener('click', function () { applyBoardSize(boardState.sizeIdx - 1); });

    doc.addEventListener('keydown', function (ev) {
      if (!boardState.open || !ev) return;
      var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeBoard();
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        stepBoardItem(1);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        stepBoardItem(-1);
      } else if (ev.key === ' ' || ev.code === 'Space') {
        if (tag === 'BUTTON') return;
        ev.preventDefault();
        revealNextBoardStep();
      } else if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        toggleBoardAnswer();
      }
    });

    function selectedDocxOpts() {
      var lpEl = $('ms-docx-large-print');
      var wsEl = $('ms-docx-worked-steps');
      var incSteps = wsEl ? !!wsEl.checked : true;
      return {
        density: (lpEl && lpEl.checked) ? 'large_print' : 'standard',
        includeWorkedSteps: incSteps,
        workedSolutions: incSteps,
      };
    }

    var unitDocxBtn = $('ms-download-unit-docx');
    if (unitDocxBtn) {
      unitDocxBtn.addEventListener('click', function () {
        if (!docxApi || (typeof docxApi.buildVisualMathDocxAsync !== 'function' && typeof docxApi.buildVisualMathDocx !== 'function') || !zipApi) {
          if (unitStatus) unitStatus.textContent = 'Word handout error: Word handout builder is not loaded.';
          return;
        }
        try {
          var dOpts = selectedDocxOpts();
          var les = builder.buildLesson(Object.assign({}, sharedBuildOpts(), { unitId: state.unitId }));
          var model = enrichSecondaryDocxModel(builder.buildVisualMathDocxModel([les], les.title, state.selectedLangs, sb, dOpts), [les]);
          var fname = slug(les.title, 44) + (dOpts.density === 'large_print' ? '-large-print-handout.docx' : '-handout.docx');
          if (unitStatus) unitStatus.textContent = 'Building Word handout with math equations and diagrams...';
          buildSecondaryDocxBytes(docxApi, zipApi, model, selectedMode(), win, doc, dOpts).then(function (bytes) {
            triggerDownload(doc, win, [bytes], fname, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
            if (unitStatus) unitStatus.textContent = 'Downloaded editable Word handout: ' + fname + '.';
          }).catch(function (err) {
            if (unitStatus) unitStatus.textContent = 'Word handout error: ' + (err && err.message ? err.message : 'unable to export.');
          });
        } catch (err) {
          if (unitStatus) unitStatus.textContent = 'Word handout error: ' + (err && err.message ? err.message : 'unable to export.');
        }
      });
    }

    var unitKeyBtn = $('ms-download-unit-key');
    if (unitKeyBtn) {
      unitKeyBtn.addEventListener('click', function () {
        try {
          var les = builder.buildLesson(Object.assign({}, sharedBuildOpts(), { unitId: state.unitId, mode: 'practice' }));
          var keyHtml = builder.buildTeacherKeyHtml([les], les.title + ' \u2014 Teacher Answer Key', { mathRender: mr });
          var fname = slug(les.title, 40) + '-teacher-key.html';
          triggerDownload(doc, win, keyHtml, fname, 'text/html;charset=utf-8');
          if (unitStatus) unitStatus.textContent = 'Downloaded detached Teacher Answer Key: ' + fname + '.';
        } catch (err) {
          if (unitStatus) unitStatus.textContent = 'Teacher key error: ' + (err && err.message ? err.message : 'unable to export.');
        }
      });
    }

    var batchZipBtn = $('ms-batch-zip');
    if (batchZipBtn) {
      batchZipBtn.addEventListener('click', function () {
        var bStatus = $('ms-batch-status');
        var ta = $('ms-batch-names');
        if (!ta || !zipApi || typeof zipApi.create !== 'function') return;
        var names = ta.value.replace(/\r\n?/g, '\n').split('\n').map(function (n) { return n.trim().slice(0, 40); }).filter(Boolean);
        if (names.length < 2 || names.length > MAX_BATCH) {
          if (bStatus) bStatus.textContent = 'Enter between 2 and ' + MAX_BATCH + ' student code names (one per line).';
          return;
        }
        withSecondaryAudio(state.unitId || state.strand, function () {
          try {
            var zip = zipApi.create();
            var baseOpts = sharedBuildOpts();
            names.forEach(function (nm, idx) {
              var built = builder.buildHtml(Object.assign({}, baseOpts, { unitId: state.unitId, learner: nm }));
              var prefix = (idx + 1 < 10 ? '0' : '') + (idx + 1) + '-';
              zip.add(prefix + built.name, built.html);
            });
            var parts = zip.finish();
            var zName = slug(state.unitId, 32) + '-class-batch.zip';
            triggerDownload(doc, win, parts, zName, 'application/zip');
            if (bStatus) bStatus.textContent = 'Downloaded class batch (' + names.length + ' student files) as ' + zName + '.';
          } catch (err) {
            if (bStatus) bStatus.textContent = 'Class batch failed: ' + (err && err.message ? err.message : 'check inputs.');
          }
        });
      });
    }

    // Custom Tier 1 packet actions
    var customStatus = $('ms-custom-status');
    function buildCustomPacket() {
      var ta = $('ms-custom-text');
      var titleEl = $('ms-custom-title');
      var strandEl = $('ms-custom-strand');
      var raw = ta ? ta.value.trim() : '';
      var parsed = builder.parseCustomProblemSet(raw, strandEl ? strandEl.value : 'algebra');
      if (!parsed.items.length) {
        throw new Error('Paste at least one problem above (or tap a sample button).');
      }
      return builder.buildHtml(Object.assign({}, sharedBuildOpts(), {
        title: (titleEl && titleEl.value.trim()) || 'Tier 1 Custom Math Practice',
        strand: strandEl ? strandEl.value : 'algebra',
        customItems: parsed.items,
      }));
    }

    var dlCustomBtn = $('ms-download-custom');
    if (dlCustomBtn) {
      dlCustomBtn.addEventListener('click', function () {
        try {
          var built = buildCustomPacket();
          triggerDownload(doc, win, built.html, built.name, 'text/html;charset=utf-8');
          if (customStatus) customStatus.textContent = 'Downloaded custom packet: ' + built.name + ' (' + built.itemCount + ' items).';
        } catch (err) {
          if (customStatus) customStatus.textContent = err && err.message ? err.message : 'Could not build custom packet.';
        }
      });
    }

    var tryCustomBtn = $('ms-try-custom');
    if (tryCustomBtn) {
      tryCustomBtn.addEventListener('click', function () {
        try {
          var built = buildCustomPacket();
          openPreview(built);
          if (customStatus) customStatus.textContent = 'Opened preview for ' + built.lesson.title + '.';
        } catch (err) {
          if (customStatus) customStatus.textContent = err && err.message ? err.message : 'Preview unavailable.';
        }
      });
    }

    var customDocxBtn = $('ms-download-custom-docx');
    if (customDocxBtn) {
      customDocxBtn.addEventListener('click', function () {
        if (!docxApi || (typeof docxApi.buildVisualMathDocxAsync !== 'function' && typeof docxApi.buildVisualMathDocx !== 'function') || !zipApi) {
          if (customStatus) customStatus.textContent = 'Word handout builder is not loaded.';
          return;
        }
        try {
          var dOpts = selectedDocxOpts();
          var built = buildCustomPacket();
          var model = enrichSecondaryDocxModel(builder.buildVisualMathDocxModel([built.lesson], built.lesson.title, state.selectedLangs, sb, dOpts), [built.lesson]);
          var fname = slug(built.lesson.title, 44) + (dOpts.density === 'large_print' ? '-large-print-handout.docx' : '-handout.docx');
          if (customStatus) customStatus.textContent = 'Building custom Word handout with math equations and workspaces...';
          buildSecondaryDocxBytes(docxApi, zipApi, model, selectedMode(), win, doc, dOpts).then(function (bytes) {
            triggerDownload(doc, win, [bytes], fname, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
            if (customStatus) customStatus.textContent = 'Downloaded custom Word handout: ' + fname + '.';
          }).catch(function (err) {
            if (customStatus) customStatus.textContent = err && err.message ? err.message : 'Word handout failed.';
          });
        } catch (err) {
          if (customStatus) customStatus.textContent = err && err.message ? err.message : 'Word handout failed.';
        }
      });
    }

    var customKeyBtn = $('ms-download-custom-key');
    if (customKeyBtn) {
      customKeyBtn.addEventListener('click', function () {
        try {
          var built = buildCustomPacket();
          var keyHtml = builder.buildTeacherKeyHtml([built.lesson], built.lesson.title + ' \u2014 Teacher Answer Key', { mathRender: mr });
          var fname = slug(built.lesson.title, 40) + '-teacher-key.html';
          triggerDownload(doc, win, keyHtml, fname, 'text/html;charset=utf-8');
          if (customStatus) customStatus.textContent = 'Downloaded custom Teacher Answer Key: ' + fname + '.';
        } catch (err) {
          if (customStatus) customStatus.textContent = err && err.message ? err.message : 'Teacher key failed.';
        }
      });
    }

    // 1-Click 3-Strand Tier 1 Math Bundle (.zip)
    var bundleBtn = $('ms-download-bundle');
    if (bundleBtn) {
      bundleBtn.addEventListener('click', function () {
        var bStatus = $('ms-bundle-status');
        withSecondaryAudio('all', function () {
          try {
            var ratSel = $('ms-bundle-rat');
            var algSel = $('ms-bundle-alg');
            var geoSel = $('ms-bundle-geo');
            var formSel = $('ms-bundle-form');
            var customText = customTa ? customTa.value.trim() : '';
            var customTitle = $('ms-custom-title') ? $('ms-custom-title').value.trim() : '';
            var out = builder.buildTier1BundleZip(Object.assign({}, sharedBuildOpts(), {
              rationalUnitId: ratSel ? ratSel.value : 'ms_rat_u6',
              algebraUnitId: algSel ? algSel.value : 'ms_alg_u5',
              geometryUnitId: geoSel ? geoSel.value : 'ms_geo_u2',
              bundleForms: formSel ? formSel.value : selectedForm(),
              customText: customText,
              customTitle: customTitle || 'Tier 1 Custom Problem Set',
              docx: docxApi,
            }), zipApi);
            triggerDownload(doc, win, out.parts, out.zipName, 'application/zip');
            if (bStatus) bStatus.textContent = 'Downloaded ' + out.zipName + ' with ' + out.files.length + ' files + 00-README.txt (' + Math.round(out.bytes / 1024) + ' KB).';
            announce('Downloaded 3-Strand Tier 1 Math Bundle.');
          } catch (err) {
            if (bStatus) bStatus.textContent = 'Bundle failed: ' + (err && err.message ? err.message : 'check inputs.');
          }
        });
      });
    }

    // Wave 7: Calm Printable Student Study Guide & Formula Reference (.html + .docx)
    var studyStatus = $('ms-study-status');
    var studyHtmlBtn = $('ms-download-study-guide-html');
    if (studyHtmlBtn) {
      studyHtmlBtn.addEventListener('click', function () {
        try {
          if (!builder || typeof builder.buildStudyGuideHtml !== 'function') {
            throw new Error('Study guide builder is not loaded.');
          }
          var sgHtml = builder.buildStudyGuideHtml({
            homeLanguages: state.selectedLangs.slice(),
            stationBilingual: sb,
            mathRender: mr,
          });
          var fname = 'student-math-study-guide.html';
          triggerDownload(doc, win, sgHtml, fname, 'text/html;charset=utf-8');
          if (studyStatus) studyStatus.textContent = 'Downloaded printable Student Study Guide: ' + fname + '.';
          announce('Downloaded Student Study Guide HTML.');
        } catch (err) {
          if (studyStatus) studyStatus.textContent = 'Study guide error: ' + (err && err.message ? err.message : 'unable to export.');
        }
      });
    }

    var studyDocxBtn = $('ms-download-study-guide-docx');
    if (studyDocxBtn) {
      studyDocxBtn.addEventListener('click', function () {
        if (!docxApi || (typeof docxApi.buildVisualMathDocxAsync !== 'function' && typeof docxApi.buildVisualMathDocx !== 'function') || !zipApi) {
          if (studyStatus) studyStatus.textContent = 'Word study guide error: Word handout builder is not loaded.';
          return;
        }
        try {
          if (!builder || typeof builder.buildStudyGuideDocxModel !== 'function') {
            throw new Error('Study guide model builder is not loaded.');
          }
          var dOpts = selectedDocxOpts();
          var model = builder.buildStudyGuideDocxModel({
            homeLanguages: state.selectedLangs.slice(),
            stationBilingual: sb,
          });
          var fname = dOpts.density === 'large_print' ? 'student-math-study-guide-large-print.docx' : 'student-math-study-guide.docx';
          if (studyStatus) studyStatus.textContent = 'Building editable Word study guide with formulas and worked models...';
          buildSecondaryDocxBytes(docxApi, zipApi, model, 'practice', win, doc, dOpts).then(function (bytes) {
            triggerDownload(doc, win, [bytes], fname, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
            if (studyStatus) studyStatus.textContent = 'Downloaded editable Word study guide: ' + fname + '.';
            announce('Downloaded editable Word study guide.');
          }).catch(function (err) {
            if (studyStatus) studyStatus.textContent = 'Word study guide error: ' + (err && err.message ? err.message : 'unable to export.');
          });
        } catch (err) {
          if (studyStatus) studyStatus.textContent = 'Word study guide error: ' + (err && err.message ? err.message : 'unable to export.');
        }
      });
    }

    function normalizeStrandAlias(raw) {
      var k = String(raw || '').trim().toLowerCase();
      if (k === 'rational' || k === 'rational_ops' || k === 'math_rational_ops' || k === 'math_sec_rational' || k === 'integers' || k === 'fractions') return 'rational';
      if (k === 'algebra' || k === 'proportions_algebra' || k === 'math_proportions_algebra' || k === 'math_sec_algebra'
        || k === 'ratios' || k === 'ratio' || k === 'coord' || k === 'coordinate' || k === 'slope' || k === 'linear' || k === 'equations') return 'algebra';
      if (k === 'geometry' || k === 'geometry_data' || k === 'math_geometry_data' || k === 'math_sec_geometry'
        || k === 'geom' || k === 'stats' || k === 'statistics' || k === 'data') return 'geometry';
      return '';
    }

    var SEC_FROM_MAP = {
      console: { label: 'Class progress', href: 'packets-district-console.html' },
      'district-console': { label: 'Class progress', href: 'packets-district-console.html' },
      'week-planner': { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
      week: { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
      'lesson-block': { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
      block: { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
      results: { label: 'Add up results', href: 'packets-results.html' }
    };

    // Apply deep-link hash params (#strand=..., #unit=..., #zone=..., #track=..., #learners=..., #problems=..., #from=...)
    function applyHashRoute() {
      var route = String(win.location && win.location.hash || '');
      var params = parseHashParams(route);
      var intent = /(?:^#|&)(check|practice)-mode(?:&|$)/.exec(route);
      var requested = intent ? intent[1] : params.mode;
      var mappedStrand = normalizeStrandAlias(params.strand);
      if (params.unit && builder && builder.unitById(params.unit)) {
        var u = builder.unitById(params.unit);
        state.unitId = u.id;
        setActiveStrand(u.strand, false);
      } else if (mappedStrand && builder && builder.STRANDS[mappedStrand]) {
        setActiveStrand(mappedStrand, false);
      }
      var zoneParam = params.zone || params.track || '';
      if (zoneParam && (zoneParam === 'bridge' || zoneParam === 'builder' || zoneParam === 'stretch')) {
        setActiveZone(zoneParam);
      }
      if (params.form && $('ms-form')) {
        var fNorm = String(params.form).trim().toUpperCase();
        if (fNorm === 'A' || fNorm === 'B') {
          $('ms-form').value = fNorm;
          renderUnitPreview();
        }
      }
      if (modeEl && (requested === 'check' || requested === 'probe' || requested === 'practice')) {
        modeEl.value = requested === 'practice' ? 'practice' : 'probe';
        renderGlossaryPreview();
        renderUnitPreview();
      }
      var shouldScrubHash = false;
      if (params.problems && $('ms-custom-text')) {
        shouldScrubHash = true;
        var rawProbs = String(params.problems || '').replace(/\r\n?/g, '\n').trim();
        var probLines;
        if (rawProbs.indexOf('\n') >= 0) {
          probLines = rawProbs.split('\n');
        } else if (rawProbs.indexOf(';') >= 0) {
          var semiParts = rawProbs.split(';').map(function (s) { return s.trim(); }).filter(Boolean);
          var isSystem = semiParts.length === 2 && semiParts[0].indexOf('=') >= 0 && semiParts[1].indexOf('=') >= 0;
          probLines = isSystem ? [rawProbs] : semiParts;
        } else {
          probLines = [rawProbs];
        }
        var cleanProbs = probLines.map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 20);
        if (cleanProbs.length) {
          $('ms-custom-text').value = cleanProbs.join('\n');
          if ($('ms-custom-strand')) $('ms-custom-strand').value = state.strand;
          renderCustomPreview();
        }
      }
      var learnerList = [];
      if (params.learners) {
        shouldScrubHash = true;
        learnerList = params.learners.split(',').map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean);
        if (learnerList.length === 1 && $('ms-learner')) {
          $('ms-learner').value = learnerList[0];
        } else if (learnerList.length >= 2 && $('ms-batch-names')) {
          $('ms-batch-names').value = learnerList.join('\n');
          if ($('ms-bilingual-fold')) $('ms-bilingual-fold').open = true;
        }
      }
      var fromKey = params.from ? String(params.from).trim().toLowerCase() : '';
      var fromCtx = fromKey && Object.prototype.hasOwnProperty.call(SEC_FROM_MAP, fromKey) ? SEC_FROM_MAP[fromKey] : null;
      if (fromKey) shouldScrubHash = true;
      var banner = $('from-results-banner');
      if (banner && (learnerList.length || fromCtx)) {
        banner.textContent = '';
        var headingTxt = fromCtx
          ? ('Launched from ' + fromCtx.label + (learnerList.length ? (' for ' + learnerList.join(', ')) : ''))
          : ('Pre-filled from Add up results (' + learnerList.length + ' student' + (learnerList.length === 1 ? '' : 's') + ')');
        banner.appendChild(el('strong', null, headingTxt));
        banner.appendChild(el('p', 'hint', 'Carried inputs were loaded locally into this form and removed from the browser address bar.'));
        if (fromCtx) {
          var retLink = el('a', 'btn btn-small', 'Return to ' + fromCtx.label);
          retLink.setAttribute('href', fromCtx.href);
          retLink.setAttribute('data-return-context-link', fromKey);
          banner.appendChild(retLink);
        }
        banner.hidden = false;
      }
      if (shouldScrubHash) {
        try {
          if (win.history && typeof win.history.replaceState === 'function') {
            win.history.replaceState(null, '', win.location.pathname + (win.location.search || '') + '#strand=' + state.strand +
              (selectedMode() === 'probe' ? '&mode=check' : ''));
          }
        } catch (_) {}
      }
    }

    buildLangCheckboxes();
    populateBundleSelects();
    setActiveStrand('rational', false);
    applyHashRoute();

    var controller = {
      state: state,
      boardState: boardState,
      setActiveStrand: setActiveStrand,
      setActiveZone: setActiveZone,
      buildSelectedUnit: buildSelectedUnit,
      buildCustomPacket: buildCustomPacket,
      selectedDocxOpts: selectedDocxOpts,
      renderCustomPreview: renderCustomPreview,
      openBoard: openBoard,
      closeBoard: closeBoard,
      revealNextBoardStep: revealNextBoardStep,
      toggleBoardAnswer: toggleBoardAnswer,
      stepBoardItem: stepBoardItem,
      speakBoardItem: speakBoardItem,
    };
    api._controller = controller;
    return controller;
  }

  var api = {
    initPage: initPage,
    parseHashParams: parseHashParams,
    buildSecondaryItemSvg: buildSecondaryItemSvg,
    workspaceTypeForSecondaryItem: workspaceTypeForSecondaryItem,
    enrichSecondaryDocxModel: enrichSecondaryDocxModel,
    buildSecondaryDocxBytes: buildSecondaryDocxBytes,
    HOME_LANGUAGES: HOME_LANGUAGES,
    SAMPLES: SAMPLES,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketMathSecondaryPage = api;

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { initPage(document, window); });
    } else {
      initPage(document, window);
    }
  }
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis : null));
