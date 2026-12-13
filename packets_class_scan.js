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
  function paint(canvas,host,make,url) {
    // Link fragments contain mixed-case characters. Preserve every byte and
    // leave a four-module white border at every size and in every color scheme.
    function encode(version) {
      const code = make(version,'M');
      code.addData(url,'Byte');
      code.make();
      return code;
    }
    let qr = encode(0);
    // As in packets_qr_crypto, avoid version 23 (109 modules) for readers
    // with the jsQR 1.4.0 block table. Byte content and case stay unchanged.
    if (qr.getModuleCount() === 109) qr = encode(24);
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
  root.AlloPacketClassScan = {mount};
})(window);
