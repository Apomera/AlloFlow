// Draw one private link at a time. The tracking file cannot recreate a code.
// Use the same local, byte-mode QR library as the main app, only on demand.
(function (root) {
  'use strict';
  let loading;
  function encoder(doc) {
    if (typeof root.qrcode === 'function') return Promise.resolve(root.qrcode);
    if (!loading) loading = new Promise((resolve,reject) => {
      const script = doc.createElement('script');
      script.src = 'qrcode.js';
      script.onerror = () => { loading = null; script.remove(); reject(Error('QR unavailable')); };
      script.onload = () => typeof root.qrcode === 'function' ? resolve(root.qrcode) : script.onerror();
      doc.head.appendChild(script);
    });
    return loading;
  }
  function encodeByteQr(make, url) {
    function build(version) {
      const code = make(version, 'M');
      code.addData(url, 'Byte');
      code.make();
      return code;
    }
    let qr = build(0);
    // As in packets_qr_crypto, avoid version 23 (109 modules) for readers
    // with the jsQR 1.4.0 block table. Byte content and case stay unchanged.
    if (qr.getModuleCount() === 109) qr = build(24);
    return qr;
  }
  const escHtml = v => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  function svgForUrl(make, url, label) {
    const qr = encodeByteQr(make, String(url || ''));
    const n = qr.getModuleCount();
    const tiles = n + 8;
    const parts = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.isDark(r, c)) parts.push('M' + (c + 4) + ',' + (r + 4) + 'h1v1h-1z');
      }
    }
    const aria = label ? (' aria-label="' + escHtml(label) + '"') : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + tiles + ' ' + tiles +
      '" width="136" height="136" shape-rendering="crispEdges" role="img" focusable="false"' + aria + '>' +
      '<rect width="' + tiles + '" height="' + tiles + '" fill="#ffffff"/>' +
      '<path fill="#000000" d="' + parts.join('') + '"/></svg>';
  }
  function csvCell(v) {
    let s = String(v == null ? '' : v).replace(/\r?\n/g, ' ');
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function openLinksCsv(entries) {
    const list = Array.isArray(entries) ? entries.filter(e => e && e.code && e.url) : [];
    const lines = ['"code_name","focus","expires_iso","private_link"'];
    for (const e of list) {
      lines.push([csvCell(e.code), csvCell(e.focusLabel || e.focus || ''), csvCell(e.expiresAt || ''), csvCell(e.url)].join(','));
    }
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }
  async function privateLinkSlipsHtml(doc, entries, opts) {
    const list = (Array.isArray(entries) ? entries : []).filter(e => e && e.code && typeof e.url === 'string' && /^https?:\/\//i.test(e.url));
    if (!list.length) return '';
    const make = (opts && typeof opts.make === 'function') ? opts.make : await encoder(doc);
    const bi = root.AlloPacketStationBilingual;
    const langPackFor = code => {
      if (!code || code === 'en' || !bi) return null;
      if (typeof bi.getLanguagePack === 'function') {
        const got = bi.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (bi.LANGUAGES && bi.LANGUAGES[code]) || (bi.WORD_SOUND_TEXT_PACKS && bi.WORD_SOUND_TEXT_PACKS[code]) || null;
    };
    const csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    const css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.4;color:#111;background:#fff}',
      '.head{margin:0 0 6mm;padding:7px 10px;border:1.5px solid #222;border-radius:6px}',
      '.head h1{margin:0 0 3px;font-size:1.2em}',
      '.head p{margin:0;font-size:.9em}',
      '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6mm}',
      '.slip{border:1.5px dashed #222;border-radius:8px;padding:8px 10px;page-break-inside:avoid;break-inside:avoid;display:flex;gap:10px;align-items:flex-start}',
      '.qr{flex:0 0 136px;line-height:0;border:1px solid #bbb;border-radius:4px;overflow:hidden}',
      '.info{flex:1;min-width:0}',
      '.code{margin:0 0 3px;font-size:1.35em;font-weight:700}',
      '.meta{margin:0 0 5px;color:#333;font-size:.88em}',
      '.tip{margin:0 0 4px}',
      '.home{margin:5px 0 0;padding:4px 6px;border-left:2.5px solid #333;background:#fafafa;font-size:.86em}',
      '.home[dir=rtl]{border-left:0;border-right:2.5px solid #333;text-align:right}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,.head,.slip,.qr,.home{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}',
      '@media print{body{padding:0}.head{margin-bottom:4mm}}',
      '@media (max-width:640px){.grid{grid-template-columns:1fr}}'
    ].join('\n');
    const slips = list.map(e => {
      const svg = svgForUrl(make, e.url, 'Private lesson QR code for ' + e.code);
      const expLabel = e.expiresAt && Number.isFinite(Date.parse(e.expiresAt))
        ? new Date(e.expiresAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
        : '';
      const pack = langPackFor(String(e.language || 'en').toLowerCase());
      const homeBlock = pack && pack.strings
        ? ('<p class="home" lang="' + escHtml(pack.code || e.language) + '" dir="' + (pack.dir === 'rtl' ? 'rtl' : 'ltr') + '"><strong>' +
          escHtml(pack.nativeName || '') + ':</strong> ' + escHtml(pack.strings.intro || pack.strings.done_last_step || '') + '</p>')
        : '';
      return [
        '<article class="slip" data-code="' + escHtml(e.code) + '">',
        '<div class="qr">' + svg + '</div>',
        '<div class="info">',
        '<p class="code"><bdi>' + escHtml(e.code) + '</bdi></p>',
        '<p class="meta">' + escHtml(e.focusLabel || e.focus || 'Practice') + (expLabel ? (' · Open until ' + escHtml(expLabel)) : '') + '</p>',
        '<p class="tip">1. Scan this QR code with your camera.<br>2. Open the link and tap <strong>Start</strong>.<br>3. Finish to turn in automatically.</p>',
        homeBlock,
        '</div>',
        '</article>'
      ].join('\n');
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Private Student QR Link Slips — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<header class="head">',
      '<h1>Private Student QR Link Slips (' + list.length + ')</h1>',
      '<p><strong>Keep private:</strong> Cut along dashed lines and hand each student only their own slip. Anyone who scans a slip can open that student’s practice until it closes.</p>',
      '</header>',
      '<main class="grid">',
      slips,
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }
  function paint(canvas,host,make,url) {
    // Link fragments contain mixed-case characters. Preserve every byte and
    // leave a four-module white border at every size and in every color scheme.
    const qr = encodeByteQr(make, url);
    const n = qr.getModuleCount(), tiles = n+8;
    // Arbitrary CSS scaling can turn adjacent three-pixel squares into
    // alternating two- and four-pixel bars. Fit whole squares to the screen.
    function draw() {
      if (!host.contains(canvas)) return;
      const step = Math.max(2,Math.floor(host.clientWidth/tiles));
      if (canvas.width === tiles*step && canvas.height === canvas.width) return;
      canvas.width = canvas.height = tiles*step;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle = '#000';
      for (let row=0; row<n; row++) for (let col=0; col<n; col++) {
        if (qr.isDark(row,col)) ctx.fillRect((col+4)*step,(row+4)*step,step,step);
      }
    }
    host.appendChild(canvas);
    draw();
    if (!root.ResizeObserver) return null;
    const watcher = new root.ResizeObserver(draw);
    watcher.observe(host);
    return watcher;
  }
  function mount({$, say, show, linkFor, shared}) {
    const dialog = $('scan'), host = $('scan-image'), doc = dialog.ownerDocument;
    let active, timer, watcher;
    function close() {
      active = null;
      root.clearTimeout(timer);
      watcher?.disconnect();
      watcher = null;
      // Erase the bitmap even if something else retains the canvas object.
      for (const c of host.querySelectorAll('canvas')) c.width = c.height = 0;
      host.replaceChildren();
      say('scan-code','');
      say('scan-message','');
      show('scan-shared',false);
      if (dialog.open) dialog.close();
    }
    function valid(card) {
      if (!card || !card.openLink || card.expires <= Date.now() || !Number.isFinite(card.expires) ||
          card.row.closest('[hidden]') || !card.row.isConnected || doc.hidden) return false;
      const url = linkFor(card);
      const path = new URL('packets-lesson.html',root.location.href).href;
      return typeof url === 'string' && url.startsWith(path) && /^#practice(?:_lite|_class)?=[A-Za-z0-9_-]{1,2048}$/.test(url.slice(path.length));
    }
    function check() {
      if (active && !valid(active.card)) close();
    }
    async function open(card) {
      if (active || dialog.open) return;
      if (!valid(card)) {
        say('receipt','This link is no longer available. Check returns or make a new lesson.');
        return;
      }
      const current = {card};
      active = current;
      card.manual.replaceChildren();
      say('scan-code',card.code);
      say('scan-message','Preparing a private QR code…');
      show('scan-instructions',true);
      dialog.showModal();
      timer = root.setTimeout(close,Math.max(0,card.expires-Date.now()));
      try {
        const make = await encoder(doc);
        if (active !== current) return;
        if (!dialog.open || !valid(card)) return close();
        const canvas = doc.createElement('canvas');
        canvas.setAttribute('role','img');
        canvas.setAttribute('aria-label', card.isClassQr ? 'Class practice QR code' : ('Private lesson QR code for ' + card.code));
        watcher = paint(canvas,host,make,linkFor(card));
        say('scan-message', card.isClassQr
          ? 'Show this code on the board. Each student picks their code name to open their own lesson.'
          : ('Only show this code to ' + card.code + '. Anyone who scans it can open this lesson.'));
        show('scan-shared', !card.isClassQr);
      } catch (_) {
        if (active !== current) return;
        host.replaceChildren();
        show('scan-instructions',false);
        say('scan-message','The QR code could not open. Hide this panel and choose Copy link instead.');
      }
    }
    $('scan-shared').onclick = () => {
      const card = active?.card;
      const done = valid(card) && !!host.querySelector('canvas');
      close();
      if (done) shared(card);
    };
    $('scan-close').onclick = close;
    dialog.oncancel = event => { event.preventDefault(); close(); };
    dialog.onclose = () => { if (!dialog.open && active) close(); };
    doc.addEventListener('visibilitychange',check);
    root.addEventListener('pagehide',close);
    return {open,check,close,available:typeof dialog.showModal === 'function'};
  }
  root.AlloPacketClassScan = { mount, svgForUrl, privateLinkSlipsHtml, openLinksCsv };
})(window);
