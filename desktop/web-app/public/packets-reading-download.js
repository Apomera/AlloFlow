// The Packets site build supplies the archive it wrote next to this page.
// The standalone sources have no archive. Do not probe the network or read the workspace.
(function (d) {
  'use strict';
  var kit = null;
  if (!kit || !d || d.documentElement.hasAttribute('data-reading-kit')) return;

  function ensureSrStatus() {
    var node = d.getElementById('packets-sr-status') || d.getElementById('rd-sr-status');
    if (!node && d.body) {
      node = d.createElement('div');
      node.id = 'rd-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      d.body.appendChild(node);
    } else if (node) {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      if (!node.getAttribute('aria-atomic')) node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announce(msg) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(msg == null ? '' : msg);
  }

  function prefersReducedMotion(w) {
    try {
      return !!(w && typeof w.matchMedia === 'function'
        && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, opts, w) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion(w || d.defaultView) ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'start';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName ? String(target.tagName).toUpperCase() : '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  function isCvdActive() {
    return !!(d.documentElement && d.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function applyCvdPalette(on) {
    var active = !!on;
    if (d.documentElement) {
      if (active) d.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else d.documentElement.removeAttribute('data-cvd-palette');
    }
    Array.prototype.forEach.call(d.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    });
  }

  function toggleCvdPalette() {
    var next = !isCvdActive();
    applyCvdPalette(next);
    announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdToggle(container, className) {
    var existing = d.getElementById('rd-cvd-toggle') || d.querySelector('[data-cvd-toggle="1"]');
    if (existing) {
      applyCvdPalette(isCvdActive());
      return existing;
    }
    var active = isCvdActive();
    var btn = d.createElement('button');
    btn.type = 'button';
    btn.id = 'rd-cvd-toggle';
    btn.className = className || 'btn btn-text btn-small';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    btn.addEventListener('click', toggleCvdPalette);
    if (container) container.appendChild(btn);
    return btn;
  }

  function wireShortcuts(onEscape) {
    if (!d.documentElement || d.documentElement.getAttribute('data-rd-keys-wired') === '1') return;
    d.documentElement.setAttribute('data-rd-keys-wired', '1');
    d.addEventListener('keydown', function (ev) {
      if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        if (typeof onEscape === 'function' && onEscape(ev)) return;
        var openDetails = d.querySelectorAll('details[open]');
        if (openDetails && openDetails.length) {
          var lastDet = openDetails[openDetails.length - 1];
          ev.preventDefault();
          lastDet.open = false;
          var sum = lastDet.querySelector('summary');
          if (sum && typeof sum.focus === 'function') {
            try { sum.focus(); } catch (_) {}
          }
          announce('Closed details panel.');
        }
        return;
      }
      if (!isEditableTarget(ev.target) && String(ev.key || '').toLowerCase() === 'c') {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
  }

  var audioHost = d.getElementById('pw-teacher-kit');
  if (audioHost) return offerAudio(audioHost);
  var column = d.querySelector('#rp-build .rp-before-assigning');
  if (!column || d.getElementById('rp-kit-download')) return;

  ensureSrStatus();
  var box = d.createElement('div');
  box.className = 'rp-paper';
  box.setAttribute('data-cvd-cue', 'reading-kit-box');
  var title = d.createElement('h2');
  title.textContent = 'Work offline';
  var link = d.createElement('a');
  link.id = 'rp-kit-download';
  link.href = kit.file;
  link.download = 'Packets-Reading-Pilot-v' + kit.version + '.zip';
  link.setAttribute('data-cvd-cue', 'kit-download');
  link.textContent = 'Download the teacher kit ' + kit.version + ' (ZIP, ' + (kit.bytes / 1000000).toFixed(1) + ' MB)';
  link.addEventListener('click', function () {
    announce('Starting offline teacher kit download.');
  });
  var note = d.createElement('p');
  note.className = 'rp-note';
  note.textContent = 'Extract the whole folder and open Start here.html. The kit includes the blank planner, school guide and scoring notes. Keep it with staff. Choose Save teacher file separately to keep your group and observations.';
  box.append(title, link, note);
  if (kit.audio && d.location && /^https?:$/.test(d.location.protocol)) {
    var withAudio = d.createElement('a');
    withAudio.id = 'rp-kit-recordings';
    withAudio.href = 'packets-pathway.html#pw-teacher-kit';
    withAudio.target = '_blank';
    withAudio.rel = 'noopener noreferrer';
    withAudio.setAttribute('data-cvd-cue', 'kit-audio-link');
    withAudio.textContent = 'Prepare a teacher kit with recordings for all 16 steps (' + (kit.audio.bytes / 1000000).toFixed(1) + ' MB, opens Guided Reading)';
    var more = d.createElement('p');
    more.className = 'rp-note';
    more.textContent = 'The smaller ZIP has no recordings. For a school drive, choose this option. ';
    more.appendChild(withAudio);
    box.appendChild(more);
  }
  mountCvdToggle(box, 'btn btn-text btn-small');
  wireShortcuts(null);
  column.prepend(box);

  // Reading plans has no network access. Its link goes to the teacher
  // section of Guided Reading, which can read this site's static files.
  // Start from the verified, blank ZIP. Never serialize an open planner,
  // the current page, learner state, return data or microphone recordings.
  function offerAudio(host) {
    var w = d.defaultView;
    if (!kit.audio || !w || !w.AlloPacketZip || !w.fetch || !w.AbortController ||
        !w.TextDecoder || !w.URL.createObjectURL || !/^https?:$/.test(w.location.protocol)) return;
    if (host.dataset.ready) return;
    host.dataset.ready = 'yes';
    ensureSrStatus();
    var prepare = d.getElementById('pw-kit-build');
    var cancel = d.getElementById('pw-kit-cancel');
    var save = d.getElementById('pw-kit-save');
    var status = d.getElementById('pw-kit-status');
    var zip = w.AlloPacketZip;
    var size = (kit.audio.bytes / 1000000).toFixed(1) + ' MB';
    var pending = null, url = '';
    host.setAttribute('data-cvd-cue', 'audio-kit-panel');
    if (prepare) prepare.setAttribute('data-cvd-cue', 'kit-prepare');
    if (cancel) cancel.setAttribute('data-cvd-cue', 'kit-cancel');
    if (save) save.setAttribute('data-cvd-cue', 'kit-save');
    if (status) {
      status.setAttribute('data-cvd-cue', 'kit-status');
      status.setAttribute('aria-live', 'polite');
      status.setAttribute('aria-atomic', 'true');
    }
    var actionBar = host.querySelector('.pw-alert-actions') || host;
    mountCvdToggle(actionBar, 'pw-btn pw-btn-quiet');
    prepare.textContent = 'Prepare audio kit (' + size + ')';
    host.hidden = false;

    function setKitStatus(message) {
      status.textContent = message;
      if (message) announce(message);
    }

    function reset(message) {
      if (pending) pending.abort();
      pending = null;
      if (url) w.URL.revokeObjectURL(url);
      url = '';
      save.removeAttribute('href');
      save.hidden = cancel.hidden = true;
      prepare.disabled = prepare.hidden = false;
      setKitStatus(message);
    }
    async function load(entry, request) {
      var response = await w.fetch(entry.file, {
        mode: 'same-origin', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
        integrity: entry.integrity, signal: request.signal
      });
      if (!response.ok || request !== pending) throw Error('Download interrupted.');
      var bytes = new Uint8Array(await response.arrayBuffer());
      if (entry.bytes !== bytes.length || request !== pending) throw Error('Incomplete download.');
      return bytes;
    }
    prepare.addEventListener('click', async function () {
      if (pending || url) return;
      var request = pending = new w.AbortController();
      prepare.disabled = true;
      cancel.textContent = 'Cancel';
      cancel.hidden = false;
      setKitStatus('Preparing the blank planner…');
      try {
        var pack = zip.create();
        var records = zip.readZip(await load(kit, request));
        var start = false;
        records.forEach(function (r) {
          if (!r.crcOk) throw Error('Incomplete planner.');
          var data = r.bytes;
          if (r.name === 'Start here.html') {
            var mark = '<html lang="en" data-reading-kit>';
            var html = new w.TextDecoder('utf-8', { fatal: true }).decode(data);
            if (start || html.split(mark).length !== 2) throw Error('Unexpected planner version.');
            start = true;
            data = html.replace(mark, '<html lang="en" data-reading-kit data-reading-audio>');
          }
          pack.add(r.name, data);
        });
        if (!start) throw Error('Missing planner.');
        var files = kit.audio.files;
        for (var n = 0; n < files.length; n += 1) {
          if (request !== pending) return;
          setKitStatus('Preparing recording file ' + (n + 1) + ' of ' + files.length + '…');
          pack.add('program/' + files[n].file, await load(files[n], request));
        }
        if (request !== pending) return;
        var blob = new w.Blob(pack.finish(), { type: 'application/zip' });
        if (blob.size !== kit.audio.bytes) throw Error('Unexpected archive size.');
        url = w.URL.createObjectURL(blob);
        save.href = url;
        save.download = 'Packets-Reading-Audio-v' + kit.version + '.zip';
        save.textContent = 'Save audio kit (ZIP, ' + size + ')';
        var focus = d.activeElement === cancel || d.activeElement === prepare || d.activeElement === d.body;
        pending = null;
        prepare.hidden = true;
        save.hidden = false;
        cancel.textContent = 'Discard prepared copy';
        setKitStatus('Ready to save. Extract the whole ZIP and open Start here.html. Keep the kit with staff and give each reader only their own step file.');
        if (focus) save.focus();
      } catch (_) {
        if (request === pending) reset('The full kit could not be prepared. Check your connection and try again. You can still make a smaller practice file below.');
      }
    });
    cancel.addEventListener('click', function () {
      reset(url ? 'Prepared copy discarded. Saved files are unchanged.' : 'Download canceled.');
      prepare.focus();
    });
    wireShortcuts(function (ev) {
      if (pending || url) {
        ev.preventDefault();
        reset(url ? 'Prepared copy discarded. Saved files are unchanged.' : 'Download canceled.');
        try { prepare.focus(); } catch (_) {}
        return true;
      }
      return false;
    });
    w.addEventListener('pagehide', function () { reset(''); });
    if (w.location.hash === '#pw-teacher-kit') {
      var heading = d.getElementById('pw-kit-heading');
      if (heading) {
        scrollIntoViewRespectingMotion(heading, { block: 'start' }, w);
        heading.focus();
      }
    }
  }
})(typeof document === 'object' ? document : null);
