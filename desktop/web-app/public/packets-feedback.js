// "Send feedback" (packets-feedback.html), 2026-11-23. Reaches only AlloFlow's feedback inbox (the page's connect-src).
// Aaron's rule: no personal information about anyone may reach us. So:
// - the message is cleaned here before it is shown, and what is shown in "What will be sent" is exactly what is sent;
// - there is no name or email box, nothing can be attached, and nothing kept by other Packets pages is read;
// - the inbox refuses a message that still looks personal (catalog/cloudflare-worker/src/index.js, /packetsFeedback).
// clean() is a fixed set of rules (no AI). It errs toward replacing too much: a teacher can rephrase, a name cannot be unsent.
(function (root) {
  'use strict';

  var ENDPOINT = 'https://api.alloflow.dev/packetsFeedback';
  var MAX = 600;
  var PAGES = ['packets', 'packets-make', 'packets-vocab', 'packets-math-practice', 'packets-check', 'packets-symbol-runner', 'packets-read-along', 'packets-voice',
    'packets-choice', 'packets-maze', 'packets-manipulatives', 'packets-stem-lab', 'packets-life-skills', 'packets-aac', 'packets-sel', 'packets-playlist', 'packets-packs', 'packets-compile',
    'packets-pictures', 'packets-present-export', 'packets-qr', 'packets-open', 'packets-try', 'packets-results', 'packets-verify', 'packets-vocab-lookup',
    'packets-sound-check', 'packets-sound-skills-guide', 'packets-cat', 'packets-literacy-cbm', 'packets-rti', 'packets-class', 'packets-lesson',
    'packets-about', 'packets-it', 'packets-feedback', 'app', 'other'];
  var KINDS = ['broken', 'confusing', 'idea', 'worked'];

  // Capitalized words that are never a person's name here: Packets' own words, devices, browsers, days, months, languages.
  var KEEP = ('I I\'m I\'ve I\'d I\'ll OK ID Mr Mrs Ms Mx Dr Miss AlloFlow Packets Packet Word Words Sounds Sound Symbol Runner Read Along Read-along Vocabulary Math Check Checks Practice ' +
    'Fluency Quantity Discrimination Missing Number Present Print Cards QR Sealed Collect Add Results Open Try Preview Look Inside File Files Pictures Picture Find ' +
    'Recordings Voice Device Teacher Reading Tools Letter Trace Break Down Blend Spelling Bee Rhyme Elkonin Kokoro Gemini Mulberry OpenMoji About IT Guide Save My ' +
    'Chrome Chromebook Chromebooks Safari Edge Firefox Windows Mac MacBook iPad iPads iPhone Android Google Classroom Drive Microsoft Teams Canvas Schoology Seesaw ' +
    'PDF CSV HTML JSON URL USB Wi-Fi WiFi Bluetooth AI English Spanish French Arabic Somali Portuguese Chinese Vietnamese ESL ELL K Kindergarten Pre-K PreK ' +
    'Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December ' +
    'Grade Grades Tier MTSS RTI CBM SLP OT PT UDL ELA CVC CVCe Phonics CAT LNF PSF NWF WRF ORF RAN CER SEL AAC STEM Maze Playlist Playlists Manipulatives Frayer Cornell').split(' ');
  var KEEP_SET = Object.create(null);
  KEEP.forEach(function (w) { KEEP_SET[w.toLowerCase()] = true; });
  // Words that point at a person's condition or plan: replaced, and the inbox refuses them too.
  // Short acronyms that collide with ordinary English words ("odd", "bip") stay case-sensitive; unambiguous diagnoses and plans match any case.
  var CONDITION_UPPER = /\b(?:ASD|ODD|OCD|TBI|SLD|EBD|OHI|BIP|FBA|504)\b/g;
  var CONDITION_ANY = /\b(?:adhd|ptsd|ieps?|504\s+plan|autis(?:m|tic)|dyslexi[ac]|dysgraphi[ac]|dyscalculi[ac])\b/gi;

  // At the start of a sentence a capitalized word is kept only when it is a usual way to begin one, or one of the most
  // frequent English words (zipf 5.3 and up: "The", "Will", but not "Jordan", "Maya" or "Grace", which are frequent as
  // words too). A first name that is also a very common word ("Will") can still pass: the teacher reads the box before sending.
  var STARTERS = ('the a an this that these those it it\'s its we we\'re our my your you they they\'re their he she his her him them when where what which who why how ' +
    'if could can would should will please also but and so then after before during some most all many one two three there here thanks thank great love ' +
    'on in at for from with without by to of or as about around between testing ' +
    'case student students kids children teachers parents is are was were do does did has have had maybe just not no yes only every each any sometimes today yesterday ' +
    'overall however since because while once instead unfortunately hopefully another other using opening clicking pressing making trying nothing everything ' +
    'something none both first next last also overall i\'m i\'ve hi hello dear right wrong good bad nice cool wow oh ok okay sure really very much more less').split(' ');
  var STARTER_SET = Object.create(null);
  STARTERS.forEach(function (w) { STARTER_SET[w] = true; });
  function common(word) {
    var lower = word.toLowerCase();
    if (STARTER_SET[lower]) return true;
    var list = root && root.AlloModules && root.AlloModules.WordSoundsWordlist;
    if (!list || typeof list.get !== 'function') return false;
    var row = list.get(lower);
    return !!row && !row.notInDictionary && row.zipf >= 5.3;
  }

  // The message as it will be sent, and how many of each kind of thing were replaced.
  function clean(input) {
    var counts = {};
    var put = function (kind, mark) { return function () { counts[kind] = (counts[kind] || 0) + 1; return mark; }; };
    var t = String(input == null ? '' : input).normalize ? String(input == null ? '' : input).normalize('NFC') : String(input == null ? '' : input);
    t = t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    t = t.replace(/\b(?:https?:\/\/|www\.)[^\s<>"]+/gi, put('link', '[link]'));
    t = t.replace(/\b(?:facebook|instagram|tiktok|linkedin)\.com\/[A-Za-z0-9._/?&#=-]+/gi, put('link', '[link]'));
    t = t.replace(/\b[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+\.[A-Za-z]{2,}(?:\/[^\s<>"]*)?[?#][^\s<>"]+/gi, put('link', '[link]'));
    t = t.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, put('email', '[email]'));
    t = t.replace(/(^|[^\w@])@[A-Za-z0-9_.]{2,}/g, function (m, lead) { counts.handle = (counts.handle || 0) + 1; return lead + '[handle]'; });
    t = t.replace(/\b(student|district|state|case|medicaid|lunch|locker)(\s*(?:id|number|no\.?|#)?\s*(?:is|was|=|:|#|-)?\s*)([A-Z0-9][A-Z0-9\/.-]{2,})/gi, function (m, a, b, c) {
      if (!/\d/.test(c)) return m;
      counts.id = (counts.id || 0) + 1; return a + b + '[id]';
    });
    t = t.replace(/\b(id\s*(?:number|no\.?|#)\s*(?:is|was|=|:|#|-)?\s*)([A-Z0-9][A-Z0-9\/.-]{2,})/gi, function (m, a, c) {
      if (!/\d/.test(c)) return m;
      counts.id = (counts.id || 0) + 1; return a + '[id]';
    });
    t = t.replace(/\b\d{1,2}[\/.-]\d{1,2}[\/.-](?:\d{4}|\d{2})\b|\b\d{4}-\d{1,2}-\d{1,2}\b/g, put('date', '[date]'));
    t = t.replace(/\b\d{3}-\d{2}-\d{4}\b/g, put('number', '[number]'));
    t = t.replace(/(?:\+?1[\s.-]?)?(?:\(\d{3}\)\s?|\b\d{3}[\s.-])\d{3}[\s.-]\d{4}\b/g, put('phone', '[phone]'));
    t = t.replace(/\d[\d\s.-]{5,}\d/g, function (m) { if (m.replace(/\D/g, '').length < 7) return m; counts.number = (counts.number || 0) + 1; return '[number]'; });
    t = t.replace(/\b\d{1,5}\s+(?:[A-Za-z][A-Za-z0-9'.-]*\s+){1,4}(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Boulevard|Blvd|Court|Ct|Way|Place|Pl|Terrace|Ter|Circle|Cir)\b\.?/gi, put('address', '[address]'));
    var titleNameRe, capRunRe;
    try {
      titleNameRe = new RegExp("(^|[^\\p{L}\\p{N}_])(Mr|Mrs|Ms|Mx|Dr|Miss)\\.?\\s+\\p{Lu}[\\p{L}\\p{M}'-]*(?:\\s+\\p{Lu}[\\p{L}\\p{M}'-]*)?", 'gu');
      capRunRe = new RegExp("(^|[^\\p{L}\\p{N}_])(\\p{Lu}[\\p{L}\\p{M}'-]*(?:[ \\t]+\\p{Lu}[\\p{L}\\p{M}'-]*)*)", 'gu');
    } catch (_) {
      titleNameRe = /(^|[^A-Za-z0-9_\u00C0-\u024F])(Mr|Mrs|Ms|Mx|Dr|Miss)\.?\s+[A-Z\u00C0-\u00D6\u00D8-\u00DE][A-Za-z\u00C0-\u024F'-]*(?:\s+[A-Z\u00C0-\u00D6\u00D8-\u00DE][A-Za-z\u00C0-\u024F'-]*)?/g;
      capRunRe = /(^|[^A-Za-z0-9_\u00C0-\u024F])([A-Z\u00C0-\u00D6\u00D8-\u00DE][A-Za-z\u00C0-\u024F'-]*(?:[ \t]+[A-Z\u00C0-\u00D6\u00D8-\u00DE][A-Za-z\u00C0-\u024F'-]*)*)/g;
    }
    t = t.replace(titleNameRe, function (m, lead, title) { counts.name = (counts.name || 0) + 1; return lead + title + '. [name]'; });
    t = t.replace(CONDITION_ANY, put('condition', '[condition]'));
    t = t.replace(CONDITION_UPPER, put('condition', '[condition]'));
    // Possible names: a capitalized (or all-capital) word that is not one of Packets' words, unless it starts a sentence and is an
    // ordinary English word. "[name]" once for a run of them ("Jordan Lee" or "Ángel Álvarez" is one name).
    t = t.replace(capRunRe, function (m, lead, run, offset, whole) {
      // The start of the message, of a line, or of a sentence (after . ! ? and maybe a closing quote or bracket).
      var atStart = /(?:^|[.!?]["'”’)\]]?\s+|\n\s*)$/.test(whole.slice(0, offset + lead.length));
      var words = run.split(/[ \t]+/), out = [], masked = false;
      words.forEach(function (w, i) {
        var bare = w.replace(/['’]s$/, '');
        var keep = KEEP_SET[bare.toLowerCase()] || (i === 0 && atStart && common(bare));
        if (keep) { out.push(w); masked = false; return; }
        if (!masked) { out.push('[name]' + (bare !== w ? w.slice(bare.length) : '')); counts.name = (counts.name || 0) + 1; masked = true; }
      });
      return lead + out.join(' ');
    });
    return { text: t, counts: counts };
  }

  var KIND_WORDS = { link: 'web link', email: 'email address', handle: '@ handle', id: 'ID number', date: 'date', number: 'long number', phone: 'phone number', address: 'street address', name: 'possible name', condition: 'diagnosis or plan' };
  function cleanedLine(counts) {
    var ORDER = ['name', 'email', 'phone', 'address', 'id', 'date', 'number', 'link', 'handle', 'condition'];
    var parts = ORDER.filter(function (k) { return counts[k]; }).map(function (k) { return counts[k] + ' ' + (KIND_WORDS[k] || k) + (counts[k] === 1 ? '' : 's'); });
    return parts.length ? 'Replaced before sending: ' + parts.join(', ') + '. If a replaced word was not personal (a book title, say), you can rephrase it.' : '';
  }

  // Two words about the device, worked out here; the browser's own description is never sent.
  function deviceOf(nav) {
    var ua = String(nav && nav.userAgent || '');
    var browser = /Edg\//.test(ua) ? 'edge' : /Firefox\//.test(ua) ? 'firefox' : /(?:Chrome|CriOS)\//.test(ua) ? 'chrome' : /Safari\//.test(ua) ? 'safari' : 'other';
    var tablet = /iPad|Tablet/.test(ua) || (/Macintosh/.test(ua) && Number(nav && nav.maxTouchPoints) > 1) || (/Android/.test(ua) && !/Mobile/.test(ua));
    var device = tablet ? 'tablet' : /Mobi|iPhone|Android/.test(ua) ? 'phone' : ua ? 'computer' : 'unknown';
    return { browser: browser, device: device };
  }

  // The body the inbox receives (the route's contract): nothing else, ever.
  function payload(page, kind, message, dev) {
    return { v: 1, page: PAGES.indexOf(page) >= 0 ? page : 'other', kind: kind, message: message, browser: dev.browser, device: dev.device };
  }

  var api = { ENDPOINT: ENDPOINT, MAX: MAX, PAGES: PAGES, KINDS: KINDS, clean: clean, cleanedLine: cleanedLine, deviceOf: deviceOf, payload: payload };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloPacketsFeedback = api;

  var doc = root && root.document;
  if (!doc || !doc.getElementById('fb-message')) return;

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    var $ = function (id) { return doc.getElementById(id); };
    var pageSel = $('fb-page'), msg = $('fb-message'), read = $('fb-read'), send = $('fb-send'), said = $('fb-said');
    var cvdOn = false;
    function ensureSrStatus() {
      var node = $('fb-sr-status') || $('packets-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'fb-sr-status';
        node.className = 'sr-only';
        doc.body.appendChild(node);
      }
      if (node) {
        if (!node.classList.contains('sr-only')) node.classList.add('sr-only');
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
      }
      return node;
    }
    function announce(text) {
      var sr = ensureSrStatus();
      if (sr) sr.textContent = text == null ? '' : String(text);
    }
    function prefersReducedMotion() {
      try {
        return !!(root && typeof root.matchMedia === 'function'
          && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) { return false; }
    }
    function scrollIntoViewRespectingMotion(node, opts) {
      if (!node || typeof node.scrollIntoView !== 'function') return;
      var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
      var block = (opts && opts.block) || 'nearest';
      try { node.scrollIntoView({ behavior: behavior, block: block }); }
      catch (_) { try { node.scrollIntoView(); } catch (__) {} }
    }
    function isEditableTarget(target) {
      if (!target) return false;
      var tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
    }
    function applyCvdPalette(on) {
      cvdOn = !!on;
      if (doc && doc.documentElement) {
        if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('fb-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
        btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
        btn.setAttribute('data-cvd-cue', cvdOn ? 'cvd-on' : 'cvd-off');
      }
    }
    function toggleCvdPalette() {
      applyCvdPalette(!cvdOn);
      announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }
    function mountCvdToggle() {
      if ($('fb-cvd-toggle')) return $('fb-cvd-toggle');
      var host = doc.querySelector('.actions') || doc.querySelector('main .wrap');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.id = 'fb-cvd-toggle';
      btn.className = 'btn btn-small';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('data-cvd-cue', 'cvd-off');
      btn.textContent = 'Colorblind palette';
      btn.addEventListener('click', toggleCvdPalette);
      host.appendChild(btn);
      return btn;
    }
    var dev = deviceOf(root.navigator);
    var BROWSER_WORDS = { chrome: 'Chrome', edge: 'Edge', safari: 'Safari', firefox: 'Firefox', other: 'another browser' };
    var KIND_LABELS = { broken: 'Something is broken', confusing: 'Something is confusing', idea: 'An idea', worked: 'Something worked well' };
    var sending = false, current = { text: '', counts: {} }, activeControl = null, activeTimer = null, sendRun = 0;
    var abortSend = function () {
      if (activeTimer !== null) { root.clearTimeout(activeTimer); activeTimer = null; }
      if (activeControl) { try { activeControl.abort(); } catch (_) {} activeControl = null; }
    };
    // Opened from a page's footer: that page is chosen (packets-feedback.html#from-packets-make).
    var from = /^#from-([a-z-]+)$/.exec(String(root.location && root.location.hash || ''));
    if (from && PAGES.indexOf(from[1]) >= 0) pageSel.value = from[1];
    var kind = function () { var on = doc.querySelector('input[name="fb-kind"]:checked'); return on ? on.value : ''; };
    var draw = function () {
      current = clean(msg.value);
      var n = current.text.length;
      $('fb-count').textContent = n > MAX ? 'Too long: ' + n + ' of ' + MAX + ' characters after cleaning.' : n + ' of ' + MAX + ' characters.';
      $('fb-count').setAttribute('data-cvd-cue', n > MAX ? 'over-limit' : 'within-limit');
      var opt = pageSel.options[pageSel.selectedIndex];
      $('fb-sent-page').textContent = opt ? opt.textContent : '';
      var chosenKind = kind();
      $('fb-sent-kind').textContent = chosenKind ? KIND_LABELS[chosenKind] : '(choose one above)';
      $('fb-sent-kind').setAttribute('data-cvd-cue', chosenKind || 'unset');
      $('fb-sent-device').textContent = BROWSER_WORDS[dev.browser] + ', ' + (dev.device === 'unknown' ? 'device not known' : dev.device);
      $('fb-sent-message').textContent = current.text || '(write your message above)';
      var line = cleanedLine(current.counts);
      $('fb-cleaned').hidden = !line;
      $('fb-cleaned').textContent = line;
      $('fb-cleaned').setAttribute('data-cvd-cue', line ? 'cleaned' : 'clean');
      // Any change after the box was checked asks for a new look.
      read.checked = false;
      said.textContent = '';
      said.setAttribute('data-cvd-cue', 'idle');
    };
    var KIND_REFUSED = {
      email: 'an email address',
      'phone (US)': 'a phone number',
      SSN: 'an ID number',
      'social URL': 'a social media link',
      'street address': 'a street address',
      'titled name': 'a name',
      'diagnostic acronym': 'a diagnosis or plan',
      'link with query or fragment': 'a web link',
      'long number': 'a long number',
      date: 'a date',
      'ID number': 'an ID number',
      '@handle': 'an @ handle',
    };
    send.addEventListener('click', function () {
      if (sending) return;
      if (!kind()) {
        said.textContent = 'Choose what kind of feedback it is.';
        said.setAttribute('data-cvd-cue', 'error');
        announce(said.textContent);
        var firstKind = doc.querySelector('input[name="fb-kind"]');
        if (firstKind) { scrollIntoViewRespectingMotion(firstKind, { block: 'nearest' }); firstKind.focus(); }
        return;
      }
      if (!current.text) {
        said.textContent = 'Write your message first.';
        said.setAttribute('data-cvd-cue', 'error');
        announce(said.textContent);
        scrollIntoViewRespectingMotion(msg, { block: 'nearest' });
        msg.focus();
        return;
      }
      if (current.text.length > MAX) {
        said.textContent = 'The message is too long. Shorten it to ' + MAX + ' characters.';
        said.setAttribute('data-cvd-cue', 'error');
        announce(said.textContent);
        scrollIntoViewRespectingMotion(msg, { block: 'nearest' });
        msg.focus();
        return;
      }
      if (!read.checked) {
        said.textContent = 'Read what will be sent, then check the box above Send.';
        said.setAttribute('data-cvd-cue', 'error');
        announce(said.textContent);
        scrollIntoViewRespectingMotion(read, { block: 'nearest' });
        read.focus();
        return;
      }
      if (typeof root.fetch !== 'function') {
        said.textContent = 'This browser cannot send. Nothing was sent.';
        said.setAttribute('data-cvd-cue', 'error');
        announce(said.textContent);
        return;
      }
      sending = true;
      send.disabled = true;
      said.textContent = 'Sending.';
      said.setAttribute('data-cvd-cue', 'sending');
      announce('Sending feedback.');
      abortSend();
      var run = ++sendRun;
      var control = typeof root.AbortController === 'function' ? new root.AbortController() : null;
      activeControl = control;
      var timer = root.setTimeout(function () { if (control) { try { control.abort(); } catch (_) {} } }, 15000);
      activeTimer = timer;
      var body = JSON.stringify(payload(pageSel.value, kind(), current.text, dev));
      var opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', mode: 'cors' };
      if (control) opts.signal = control.signal;
      var done = function (text, cue) {
        root.clearTimeout(timer);
        if (activeTimer === timer) activeTimer = null;
        if (activeControl === control) activeControl = null;
        if (run !== sendRun) return;
        sending = false;
        send.disabled = false;
        said.textContent = text;
        said.setAttribute('data-cvd-cue', cue || 'idle');
        announce(text);
      };
      root.fetch(ENDPOINT, opts).then(function (reply) {
        return reply.json().then(function (data) { return { status: reply.status, data: data }; }, function () { return { status: reply.status, data: null }; });
      }).then(function (r) {
        if (run !== sendRun) return;
        if (r.status === 201 && r.data && r.data.ok) {
          msg.value = '';
          draw();
          done('Sent. Thank you. The message will be deleted from the inbox after 14 days.', 'sent');
          return;
        }
        if (r.status === 422 && r.data && r.data.error === 'personal_info') {
          var rawKinds = Array.isArray(r.data.kinds) ? r.data.kinds : [];
          var what = rawKinds.map(function (k) {
            var key = String(k || '');
            return Object.prototype.hasOwnProperty.call(KIND_REFUSED, key) ? KIND_REFUSED[key] : key;
          }).filter(Boolean);
          done('Not sent: the inbox found what looks like ' + (what.length ? what.join(' and ') : 'personal information') + '. Change that part of your message, then send again.', 'error');
          return;
        }
        done('Could not send (the inbox answered ' + r.status + '). Nothing was kept. Please try again later.', 'error');
      }, function () {
        done('Could not reach the inbox. Nothing was sent. Check the connection, or try again later.', 'error');
      });
    });
    doc.addEventListener('keydown', function (e) {
      if (!e || e.repeat || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') {
        if (sending) {
          e.preventDefault();
          sendRun++;
          abortSend();
          sending = false;
          send.disabled = false;
          said.textContent = 'Cancelled. Nothing was sent.';
          said.setAttribute('data-cvd-cue', 'cancelled');
          announce('Cancelled. Nothing was sent.');
          return;
        }
        var openProof = doc.querySelector('details.proof[open]');
        if (openProof) {
          e.preventDefault();
          openProof.open = false;
          var pSum = openProof.querySelector('summary');
          if (pSum && typeof pSum.focus === 'function') pSum.focus();
          announce('Closed details.');
          return;
        }
        if (said && said.textContent) {
          e.preventDefault();
          said.textContent = '';
          said.setAttribute('data-cvd-cue', 'idle');
          announce('Dismissed status notice.');
        }
        return;
      }
      if ((e.key === 'c' || e.key === 'C') && !isEditableTarget(e.target)) {
        e.preventDefault();
        toggleCvdPalette();
      }
    });
    if (typeof root.addEventListener === 'function') root.addEventListener('pagehide', function () {
      if (!sending) return;
      sendRun++;
      abortSend();
      sending = false;
      send.disabled = false;
    });
    [pageSel, msg].forEach(function (n) { n.addEventListener('input', draw); n.addEventListener('change', draw); });
    var kindInputs = doc.querySelectorAll('input[name="fb-kind"]');
    Array.prototype.forEach.call(kindInputs, function (r, idx) {
      if (r.parentNode) r.parentNode.setAttribute('data-cvd-cue', r.value || 'kind');
      r.addEventListener('change', function () {
        draw();
        announce('Feedback kind: ' + (KIND_LABELS[r.value] || r.value) + '.');
      });
      r.addEventListener('keydown', function (ev) {
        if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (ev.key !== 'Home' && ev.key !== 'End' && ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
        ev.preventDefault();
        var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? kindInputs.length - 1
          : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + kindInputs.length) % kindInputs.length;
        var next = kindInputs[nextIdx];
        if (next) {
          next.checked = true;
          if (typeof next.focus === 'function') next.focus();
          next.dispatchEvent(new root.Event('change', { bubbles: true }));
        }
      });
    });
    read.addEventListener('change', function () { said.textContent = ''; said.setAttribute('data-cvd-cue', 'idle'); });
    ensureSrStatus();
    mountCvdToggle();
    var actionsBar = doc.querySelector('.actions');
    if (actionsBar) {
      actionsBar.addEventListener('keydown', function (ev) {
        if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
        var btns = Array.prototype.filter.call(actionsBar.querySelectorAll('button'), function (b) { return !b.hidden && !b.disabled; });
        if (btns.length < 2) return;
        var i = btns.indexOf(doc.activeElement);
        if (i < 0) return;
        ev.preventDefault();
        var ni = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1
          : (i + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        if (btns[ni] && typeof btns[ni].focus === 'function') btns[ni].focus();
      });
    }
    draw();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
