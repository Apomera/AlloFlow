// The "Look inside a file" page (packets-verify.html).
// A file is read in this tab with the browser's file reader and handed, as bytes, to packets_verify_core.js,
// which reads it as text and gives back a report. This script draws the report.
// Nothing is sent: the page's rule (connect-src 'none') has the browser refuse every connection, and this
// script calls nothing that could make one. Nothing is kept on the device.
// Everything from a file is shown as text (textContent). The file is never run, and no markup is ever
// built from it: every element on the page is made here, one at a time, with a fixed tag name.
(function () {
  'use strict';

  var win = typeof window === 'object' && window !== null ? window : null;
  var doc = typeof document === 'object' && document !== null ? document : (win && typeof win.document === 'object' ? win.document : null);
  if (!win || !doc || typeof doc.getElementById !== 'function') return;

  var MAX_FILES = 10;
  var PARTS = [
    { key: 'about', title: 'What this file says about itself' },
    { key: 'reach', title: 'What its code can reach' },
    { key: 'keeps', title: 'What it keeps on the device' },
    { key: 'saves', title: 'What it saves' },
  ];
  var LOOK_TITLE = 'Things a person should look at';
  var NOTHING = 'Nothing was found that a person needs to look at.';
  var NOT_CHECKED = 'This file was not checked.';
  var KINDS = { practice: 'Practice file', check: 'Check', older: 'Older practice file' };
  var HOME_LANG_NAMES = {
    es: 'Spanish',
    fr: 'French',
    zh: 'Simplified Chinese',
    ar: 'Arabic',
    vi: 'Vietnamese',
    pt: 'Portuguese',
    so: 'Somali',
    ht: 'Haitian Creole',
    sw: 'Swahili',
    fa: 'Farsi / Dari',
    ln: 'Lingala',
    rw: 'Kinyarwanda',
    rn: 'Kirundi',
    ps: 'Pashto',
    uk: 'Ukrainian',
    ru: 'Russian',
    hi: 'Hindi',
    bn: 'Bengali',
    ur: 'Urdu',
    ne: 'Nepali',
    ko: 'Korean',
    tl: 'Tagalog',
  };

  var core = win.AlloPacketVerify;
  var samples = win.AlloPacketSamples || {};
  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  var add = function (parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  };
  var button = function (className, text) { var node = el('button', className, text); node.type = 'button'; return node; };
  var setText = function (id, text) { var node = $(id); if (node) node.textContent = text; };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var productName = function () { var node = $('product-name'); return node ? String(node.textContent || '').trim() : ''; };
  function ensureSrStatus() {
    var node = $('said');
    if (!node && doc && doc.body) {
      node = el('p');
      node.id = 'said';
      node.classList.add('sr-only');
      doc.body.appendChild(node);
    }
    if (node) {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.ariaLive = 'polite';
      node.ariaAtomic = 'true';
    }
    return node;
  }
  var say = function (text) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(text == null ? '' : text);
  };
  function prefersReducedMotion() {
    try {
      return !!(win && typeof win.matchMedia === 'function'
        && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'start';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  function wireRovingButtons(container, selector) {
    if (!container || container.dataset.rovingWired === '1') return;
    container.dataset.rovingWired = '1';
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
      if (items.length < 2) return;
      var idx = items.indexOf(doc.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      var next = idx;
      if (k === 'ArrowRight') next = (idx + 1) % items.length;
      else if (k === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = items.length - 1;
      if (items[next] && typeof items[next].focus === 'function') items[next].focus();
    });
  }
  var VERIFY_RESULT_CUES = {
    closed: { cue: 'verified', label: '\u2713 Verified: no network' },
    mailbox: { cue: 'mailbox', label: '\u25C6 Class mailbox: one host' },
    look: { cue: 'tampered', label: '\u26A0 Changed or needs review' },
    unknown: { cue: 'unknown', label: '? Not checked / unknown' },
  };
  function verifyCueFor(result) {
    var key = String(result || '');
    return Object.prototype.hasOwnProperty.call(VERIFY_RESULT_CUES, key) ? VERIFY_RESULT_CUES[key] : VERIFY_RESULT_CUES.unknown;
  }
  var cvdOn = false;
  function applyCvdPalette(on) {
    cvdOn = !!on;
    if (doc && doc.documentElement) {
      if (cvdOn) doc.documentElement.dataset.cvdPalette = 'okabe-ito';
      else delete doc.documentElement.dataset.cvdPalette;
    }
    var btn = $('verify-cvd-toggle');
    if (btn) {
      btn.ariaPressed = cvdOn ? 'true' : 'false';
      btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }
  function toggleCvdPalette() {
    applyCvdPalette(!cvdOn);
    say(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function mountCvdPaletteToggle() {
    if ($('verify-cvd-toggle')) return $('verify-cvd-toggle');
    var pick = $('pick');
    var hostParent = (pick && pick.parentNode) || $('main');
    if (!hostParent) return null;
    var bar = el('div', 'actions no-print');
    bar.id = 'verify-a11y-bar';
    var btn = button('btn', 'Colorblind palette');
    btn.id = 'verify-cvd-toggle';
    btn.dataset.cvdToggle = '1';
    btn.ariaPressed = 'false';
    btn.addEventListener('click', toggleCvdPalette);
    bar.appendChild(btn);
    if (pick && pick.parentNode === hostParent) hostParent.insertBefore(bar, pick);
    else hostParent.appendChild(bar);
    applyCvdPalette(cvdOn);
    return btn;
  }

  var checked = [];      // { name, when, report }, in the order the files were read
  var busy = false;

  function two(n) { return (n < 10 ? '0' : '') + n; }
  function now() { var d = new Date(); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); }

  // ---------------------------------------------------------------------------
  // Reading files
  // ---------------------------------------------------------------------------
  function readBytes(file) {
    if (file && typeof file.arrayBuffer === 'function' && (typeof win.Blob !== 'function' || !(file instanceof win.Blob))) {
      return Promise.resolve(file.arrayBuffer()).then(function (buf) { return new Uint8Array(buf); });
    }
    return new Promise(function (done, fail) {
      var fileReader = new FileReader();
      fileReader.onload = function () { done(new Uint8Array(fileReader.result)); };
      fileReader.onerror = function () { fail(new Error('unreadable')); };
      if (typeof fileReader.addEventListener === 'function') {
        fileReader.addEventListener('abort', function () { fail(new Error('unreadable')); });
      }
      fileReader.readAsArrayBuffer(file);
    });
  }
  function keep(name, report) {
    if (checked.length >= 50) checked.shift();
    checked.push({ name: String(name || 'file'), when: now(), report: report });
  }
  function finish(read, leftOut, capUsed) {
    busy = false;
    draw();
    var last = checked[checked.length - 1];
    var first = checked[checked.length - read];
    var said = [count(read, 'file') + ' read.'];
    if (read === 1 && last) said.push(last.report.headline || NOT_CHECKED + ' ' + last.report.why);
    if (leftOut) said.push(count(leftOut, 'more file was', 'more files were') + ' not read: ' + (capUsed || MAX_FILES) + ' at a time.');
    say(said.join(' '));
    var heading = first ? $('verdict-' + checked.indexOf(first)) : null;
    if (heading) { heading.focus(); scrollIntoViewRespectingMotion(heading, { block: 'start' }); }
  }
  async function takeFiles(list, maxBatch) {
    var all = Array.prototype.slice.call(list || []);
    if (!all.length) return;
    if (busy) { say('Still reading the last file.'); return; }
    busy = true;
    var limit = maxBatch && maxBatch > 0 ? maxBatch : MAX_FILES;
    var files = all.slice(0, limit);
    var readCount = 0;
    try {
      say('Reading ' + count(files.length, 'file') + '.');
      for (var i = 0; i < files.length; i++) {
        var file = files[i], report;
        if (!file) continue;
        var size = Number(file.size);
        if (!isFinite(size) || size < 0) report = core.refusal('unreadable', 0);
        else if (size > core.MAX_BYTES) report = core.refusal('too_big', size);
        else {
          try {
            var rawBytes = await readBytes(file);
            report = rawBytes.byteLength > core.MAX_BYTES ? core.refusal('too_big', rawBytes.byteLength) : core.verifyPacket(rawBytes);
          } catch (_) { report = core.refusal('unreadable', size); }
        }
        keep(file.name, report);
        readCount++;
      }
      finish(readCount, all.length - files.length, limit);
    } finally {
      busy = false;
    }
  }
  function takeSample(key) {
    if (busy) return;
    busy = true;
    try {
      var entry = Object.prototype.hasOwnProperty.call(samples, key) ? samples[key] : null;
      var sample = typeof entry === 'function' ? entry() : entry;
      if (!sample || typeof sample.text !== 'string') { say('The sample file did not load. Load the page again.'); return; }
      keep(sample.name, core.verifyPacket(sample.text));
      checked[checked.length - 1].sample = true;
      finish(1, 0);
    } catch (_) {
      say('The sample file did not load. Load the page again.');
    } finally {
      busy = false;
    }
  }
  function clearPage() {
    if (busy) { say('Still reading the last file.'); return; }
    checked = [];
    var filesEl = $('files');
    if (filesEl) filesEl.value = '';
    draw();
    say('The page is clear.');
    var chooseEl = $('choose');
    if (chooseEl) chooseEl.focus();
  }

  // ---------------------------------------------------------------------------
  // Drawing a report
  // ---------------------------------------------------------------------------
  function listOf(items) {
    var list = el('ul', 'plain-list');
    items.forEach(function (item) { add(list, el('li', '', item)); });
    return list;
  }
  // Ensure read-only packet metadata rows from report.about appear calmly in the "about" section.
  function aboutItems(r) {
    var items = Array.isArray(r && r.plain && r.plain.about) ? r.plain.about.slice() : [];
    var meta = r && r.about;
    if (!meta || typeof meta !== 'object') return items;
    var hasRow = function (pattern) { return items.some(function (line) { return pattern.test(String(line || '')); }); };
    var extra = [];
    if (Array.isArray(meta.homeLanguages) && meta.homeLanguages.length && !hasRow(/^Offline home-language directions:/i)) {
      var names = meta.homeLanguages.map(function (code) {
        var key = String(code || '').trim().toLowerCase();
        return Object.prototype.hasOwnProperty.call(HOME_LANG_NAMES, key) ? HOME_LANG_NAMES[key] : '';
      }).filter(Boolean);
      if (names.length) extra.push('Offline home-language directions: ' + names.join(', ') + '.');
    }
    if (typeof meta.bilingualGlossaryCount === 'number' && meta.bilingualGlossaryCount > 0 && !hasRow(/^Offline bilingual glossary:/i)) {
      var glossLangs = Array.isArray(meta.bilingualGlossaryLanguages)
        ? meta.bilingualGlossaryLanguages.map(function (code) {
          var key = String(code || '').trim().toLowerCase();
          return Object.prototype.hasOwnProperty.call(HOME_LANG_NAMES, key) ? HOME_LANG_NAMES[key] : '';
        }).filter(Boolean)
        : [];
      extra.push('Offline bilingual glossary: ' + count(meta.bilingualGlossaryCount, 'term') + ' embedded inside the file.'
        + (glossLangs.length ? ' Languages: ' + glossLangs.join(', ') + '.' : ''));
    }
    if (typeof meta.workedExampleCount === 'number' && meta.workedExampleCount > 0 && !hasRow(/^Practice worked examples:/i)) {
      extra.push('Practice worked examples: ' + count(meta.workedExampleCount, 'item') + ' with an optional worked example toggle.');
    } else if (meta.checkIntegrityClean === true) {
      if (!hasRow(/^Check integrity:/i)) extra.push('Check integrity: hints and worked examples omitted in Check mode.');
      if (!hasRow(/^Practice-only bilingual glossary:/i)) extra.push('Practice-only bilingual glossary: omitted in Check mode.');
    }
    if (meta.stationMode === true && !hasRow(/^Shared-device station mode:/i)) {
      extra.push('Shared-device station mode: on (up to 15 encrypted QR codes in tab memory only, never saved to browser storage).');
    }
    if (meta.readAloudAccommodation === true && !hasRow(/^Check accommodation: Read Aloud/i)) {
      extra.push('Check accommodation: Read Aloud enabled (logged in Check results).');
    }
    if (meta.discontinueAfter3Errors === true && !hasRow(/^Ceiling rule: 3 consecutive errors/i)) {
      extra.push('Ceiling rule: 3 consecutive errors flagged (non-blocking).');
    }
    if (meta.switchScanAvailable === true && !hasRow(/^Accessibility: Switch auto-scan/i)) {
      extra.push('Accessibility: Switch auto-scan available in Reading tools (Aa).');
    }
    if (!extra.length) return items;
    var last = items.length ? String(items[items.length - 1] || '') : '';
    if (/^Inside the file:/.test(last)) {
      return items.slice(0, -1).concat(extra, [last]);
    }
    return items.concat(extra);
  }
  // The things to look at: the same words as the plain list of the report, with the name of each thing set strong.
  function lookList(r) {
    if (!r.look.length) return listOf([NOTHING]);
    var list = el('ul', 'plain-list look-list');
    r.look.forEach(function (f) {
      add(list, add(el('li'), el('span', 'look-line', f.line ? 'Line ' + f.line + ': ' : ''), el('strong', '', f.name), el('span', '', ' (' + f.cls + '). '), el('span', '', f.why)));
    });
    if (r.lookMore) add(list, el('li', '', r.lookMore));
    return list;
  }
  function part(title, body, extra) {
    var box = el('details', 'part');
    var summary = el('summary');
    add(summary, el('span', 'part-title', title), extra);
    add(box, summary, add(el('div', 'part-body'), body));
    return box;
  }
  function fact(list, name, value, mono) {
    var row = el('div');
    add(row, el('dt', '', name), mono ? add(el('dd'), el('code', '', value)) : el('dd', '', value));
    add(list, row);
  }
  // A table whose rows fold into labelled blocks on a narrow screen.
  function table(className, heads, rows, label) {
    var grid = el('table', 'grid ' + className);
    grid.setAttribute('aria-label', label || (String(className || '').replace(/^grid-/, '').replace(/-/g, ' ') + ' verification table').trim());
    var head = el('tr');
    heads.forEach(function (text) { var cell = el('th', '', text); cell.scope = 'col'; add(head, cell); });
    add(grid, add(el('thead'), head));
    var body = el('tbody');
    rows.forEach(function (cells) {
      var row = el('tr');
      cells.forEach(function (cell, i) {
        var node = el('td', cell && cell.className ? cell.className : '');
        node.setAttribute('data-label', heads[i]);
        if (cell && cell.cvdCue) node.dataset.cvdCue = cell.cvdCue;
        if (cell && cell.code) add(node, el('code', '', cell.code)); else node.textContent = cell && cell.text != null ? cell.text : String(cell == null ? '' : cell);
        add(row, node);
      });
      add(body, row);
    });
    add(grid, body);
    return grid;
  }
  function verdictClass(text) { return text === core.VERDICTS[0] ? 'is-agree' : text === core.VERDICTS[1] ? 'is-differs' : 'is-cannot'; }
  function findingClass(text) { return text === core.CLASSES[0] ? 'is-expected' : text === core.CLASSES[1] ? 'is-unexpected' : 'is-look'; }

  function drawForIt(item, index) {
    var r = item.report, body = el('div');
    add(body, el('h4', '', 'The policy line'));
    add(body, el('p', 'hint', 'The Content-Security-Policy line near the top of the file, word for word. The browser refuses anything it does not allow.'));
    add(body, el('code', 'rule-text', r.policy.found ? r.policy.text : 'This file has no policy line.'));
    add(body, table('grid-policy', ['Question', 'Answer', 'The part of the policy that says so'], r.policy.facts.map(function (row) {
      return [row.question, { text: row.answer, className: row.open ? 'is-open' : '', cvdCue: row.open ? 'open' : 'closed' }, row.basis ? { code: row.basis } : ''];
    })));

    add(body, el('h4', '', 'The script and its hashes'));
    var hashes = el('dl', 'hashes');
    fact(hashes, 'Worked out from the file', r.script.sha256 || 'There is no script.', true);
    fact(hashes, 'In the policy', r.script.inPolicy || 'None.', true);
    fact(hashes, 'In the manifest', r.script.inManifest || 'None.', true);
    fact(hashes, 'Do the three agree?', r.script.verdict + '. ' + r.script.note);
    if (r.script.codeSha256) fact(hashes, 'The code without its data block', r.script.codeSha256, true);
    fact(hashes, 'The whole file', r.fingerprint.sha256, true);
    add(body, hashes);
    add(body, el('p', 'hint', 'Each value is a SHA-256. The script is hashed as a browser reads it, with every line end as one line feed (this file: ' + r.script.lineEnds + '). '
      + 'The whole-file value is of ' + r.fingerprint.of + ' (' + r.bytes + ' bytes): compare it with the value your own tools give.'
      + (r.script.codeSha256 ? ' The code without its data block is the script with its words, sounds and settings taken out: two files that show the same value here run the same code.' : '')));
    add(body, el('p', 'hint', r.hashLimit));
    if (r.mailbox.address) {
      add(body, el('h4', '', 'The class mailbox address in the file'));
      add(body, el('code', 'rule-text', r.mailbox.address));
    }

    add(body, el('h4', '', 'What the file says, beside what its code shows'));
    if (r.claims.length) {
      add(body, table('grid-claims', ['About', 'The file says', 'Its code shows', 'Result'], r.claims.map(function (row) {
        var vCls = verdictClass(row.verdict);
        var vCue = vCls === 'is-agree' ? 'verified' : vCls === 'is-differs' ? 'tampered' : 'unknown';
        return [row.label, row.says, row.shows, { text: row.verdict, className: 'outcome ' + vCls, cvdCue: vCue }];
      })));
    } else add(body, el('p', '', 'This file has no manifest block, so it says nothing to compare.'));

    add(body, el('h4', '', 'Everything the scan found'));
    var c = r.counts;
    add(body, el('p', '', count(c.places, 'place') + ': ' + c.notExpected + ' not expected, ' + c.look + ' for a person to look at, ' + c.expected + ' expected in this kind of file.'
      + (c.places > r.findings.length ? ' The first ' + r.findings.length + ' are listed.' : '')));
    if (r.findings.length) {
      add(body, table('grid-found', ['Line', 'Found', 'Kind', 'Why', 'In the file'], r.findings.map(function (f) {
        var fCls = findingClass(f.cls);
        var fCue = fCls === 'is-expected' ? 'verified' : fCls === 'is-unexpected' ? 'tampered' : 'unknown';
        return [f.line ? f.line + ' (character ' + f.col + ')' : 'The whole file', f.name + (f.where && f.where !== 'the file' ? ', in ' + f.where : ''),
          { text: f.cls, className: 'outcome ' + fCls, cvdCue: fCue }, f.why, f.excerpt ? { code: f.excerpt } : ''];
      })));
    }
    add(body, el('p', 'hint', r.limits));

    var box2 = part('For IT staff', body);
    box2.className += ' part-it';
    return box2;
  }

  function drawReport(item, index) {
    var r = item.report;
    var cueInfo = verifyCueFor(r.result);
    var card = el('article', 'report');
    card.setAttribute('data-result', r.result);
    card.dataset.cvdCue = cueInfo.cue;
    card.dataset.verifyStatusCue = cueInfo.cue;
    var top = el('div', 'verdict');
    var line = el('h3', 'verdict-line', r.headline || NOT_CHECKED);
    line.id = 'verdict-' + index;
    line.tabIndex = -1;
    var sub = el('p', 'verdict-sub');
    if (r.headline) sub.textContent = r.kindLine;
    else {
      var why = String(r.why || ''), resultsLabel = 'Add up results', at = why.indexOf(resultsLabel);
      if (at >= 0) {
        var link = el('a', '', resultsLabel);
        link.setAttribute('href', 'packets-results.html');
        if (at > 0) sub.appendChild(doc.createTextNode(why.slice(0, at)));
        sub.appendChild(link);
        if (at + resultsLabel.length < why.length) sub.appendChild(doc.createTextNode(why.slice(at + resultsLabel.length)));
      } else sub.textContent = why;
    }
    var badge = el('p', 'hint');
    var badgeSpan = el('span', '', cueInfo.label);
    badgeSpan.dataset.cvdCue = cueInfo.cue;
    badgeSpan.dataset.verifyBadge = '1';
    badge.appendChild(badgeSpan);
    add(top, el('p', 'kicker', (item.sample ? 'Sample file: ' : 'File: ') + item.name), line, sub, badge);
    var facts = el('dl', 'facts-row');
    var mode = r.identity && r.identity.mode;
    if (r.headline) fact(facts, 'Kind', r.kind === 'older' ? KINDS.older : (mode && Object.prototype.hasOwnProperty.call(KINDS, mode) ? KINDS[mode] : KINDS.practice));
    fact(facts, 'Size', r.sizeText);
    if (r.headline) { fact(facts, 'Recorded sounds', String(r.counts.sounds)); fact(facts, 'Pictures', String(r.counts.pictures)); }
    add(top, facts);
    if (r.fingerprint && r.fingerprint.sha256) add(top, add(el('p', 'fingerprint'), el('span', '', 'File fingerprint (SHA-256): '), el('code', '', r.fingerprint.sha256)));
    add(card, top);
    card.setAttribute('aria-labelledby', line.id);
    if (!r.headline) return card;

    var status = el('p', 'copy-said');
    status.setAttribute('role', 'status');
    var box = el('div', 'copy-box');
    box.hidden = true;
    var copy = button('btn', 'Copy this report');
    copy.setAttribute('data-copy', String(index));
    copy.addEventListener('click', function () { copyReport(item, status, box, copy); });
    var print = button('btn', 'Print');
    print.setAttribute('data-print', String(index));
    print.addEventListener('click', printPage);
    add(top, add(el('div', 'actions no-print'), copy, print), status, box);

    PARTS.forEach(function (p) { add(card, part(p.title, listOf(p.key === 'about' ? aboutItems(r) : r.plain[p.key]))); });
    var n = r.counts.notExpected + r.counts.look;
    var look = part(LOOK_TITLE, lookList(r), el('span', 'part-count', String(n)));
    // The one part that opens by itself: when the result says a person needs to look, here is what at.
    if (n) look.open = true;
    add(card, look, drawForIt(item, index));
    return card;
  }

  function csvGuard(val) {
    var s = val == null ? '' : String(val);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function batchAuditCsv() {
    var header = ['file', 'checked_at', 'kind', 'result', 'script_hash_verdict', 'script_sha256', 'not_expected', 'needs_look', 'headline'].map(csvGuard).join(',');
    var lines = [header];
    checked.forEach(function (item) {
      var r = item.report || {};
      var kind = r.kind || '';
      var res = r.result || (r.ok === false ? 'not_checked' : '');
      var verdict = (r.script && r.script.verdict) || '';
      var hash = (r.script && r.script.sha256) || '';
      var ne = r.counts && typeof r.counts.notExpected === 'number' ? String(r.counts.notExpected) : '';
      var lk = r.counts && typeof r.counts.look === 'number' ? String(r.counts.look) : '';
      var head = r.headline || r.why || '';
      lines.push([item.name, item.when, kind, res, verdict, hash, ne, lk, head].map(csvGuard).join(','));
    });
    return lines.join('\r\n') + '\r\n';
  }
  function copyBatchSummary() {
    if (!checked.length) return;
    var text = batchAuditCsv();
    var box = $('batch-copy-box');
    var clearEl = $('clear');
    if (!box && clearEl && clearEl.parentElement && clearEl.parentElement.parentElement) {
      box = el('div', 'copy-box');
      box.id = 'batch-copy-box';
      box.hidden = true;
      var reportsEl = $('reports');
      var reportListEl = $('report-list');
      if (reportsEl && reportListEl) reportsEl.insertBefore(box, reportListEl);
    }
    var manual = function () {
      if (!box) return;
      var area = el('textarea', 'copy-text');
      area.readOnly = true;
      area.rows = 8;
      area.setAttribute('aria-label', 'Batch summary as CSV');
      area.value = text;
      area.addEventListener('keydown', function (ev) {
        if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (ev.key === 'Escape') {
          ev.preventDefault();
          box.hidden = true;
          var cb = $('copy-batch-csv');
          if (cb && typeof cb.focus === 'function') cb.focus();
        }
      });
      while (box.firstChild) box.removeChild(box.firstChild);
      add(box, area);
      box.hidden = false;
      say('This browser did not let the page copy. Select all of the CSV text below and copy it.');
      area.focus();
      area.select();
    };
    var ok = function () {
      if (box) box.hidden = true;
      say('Copied batch CSV summary for ' + count(checked.length, 'file') + '.');
    };
    var viaTextarea = function () {
      try {
        if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
        var prev = doc.activeElement;
        var ta = el('textarea', 'copy-text');
        ta.value = String(text);
        ta.readOnly = true;
        ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
        doc.body.appendChild(ta);
        ta.focus();
        ta.select();
        var copied = false;
        try { copied = !!doc.execCommand('copy'); } catch (_) { copied = false; }
        doc.body.removeChild(ta);
        if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
        return copied;
      } catch (_) { return false; }
    };
    var fallback = function () { if (viaTextarea()) ok(); else manual(); };
    try {
      var clip = win.navigator && win.navigator.clipboard;
      if (!clip || typeof clip.writeText !== 'function') { fallback(); return; }
      var writing = clip.writeText(text);
      if (!writing || typeof writing.then !== 'function') { fallback(); return; }
      writing.then(ok, fallback);
    } catch (_) { fallback(); }
  }
  function syncBatchCopyButton() {
    var clearEl = $('clear');
    if (!clearEl || !clearEl.parentElement) return;
    var copyBtn = $('copy-batch-csv');
    if (checked.length && !copyBtn) {
      copyBtn = button('btn', 'Copy batch summary (CSV)');
      copyBtn.id = 'copy-batch-csv';
      copyBtn.addEventListener('click', copyBatchSummary);
      clearEl.parentElement.insertBefore(copyBtn, clearEl);
      clearEl.parentElement.insertBefore(doc.createTextNode(' '), clearEl);
    }
    if (copyBtn) copyBtn.hidden = !checked.length;
    var box = $('batch-copy-box');
    if (box && !checked.length) box.hidden = true;
  }

  function draw() {
    var list = $('report-list');
    if (!list) return;
    reopened = [];
    while (list.firstChild) list.removeChild(list.firstChild);
    checked.forEach(function (item, index) { add(list, drawReport(item, index)); });
    show('reports', checked.length > 0);
    setText('reports-line', checked.length ? count(checked.length, 'file') + ' on this page. Nothing here is kept: closing the tab clears it.' : '');
    syncBatchCopyButton();
  }

  // ---------------------------------------------------------------------------
  // Copy and print
  // ---------------------------------------------------------------------------
  function copyReport(item, status, box, triggerBtn) {
    var repForCopy = item.report && item.report.plain
      ? Object.assign({}, item.report, { plain: Object.assign({}, item.report.plain, { about: aboutItems(item.report) }) })
      : item.report;
    var text = core.reportText(repForCopy, { product: productName(), file: item.name, when: item.when });
    var manual = function () {
      var area = el('textarea', 'copy-text');
      area.readOnly = true;
      area.rows = 10;
      area.setAttribute('aria-label', 'The report as text');
      area.value = text;
      area.addEventListener('keydown', function (ev) {
        if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (ev.key === 'Escape') {
          ev.preventDefault();
          box.hidden = true;
          if (triggerBtn && typeof triggerBtn.focus === 'function') triggerBtn.focus();
        }
      });
      while (box.firstChild) box.removeChild(box.firstChild);
      add(box, area);
      box.hidden = false;
      status.textContent = 'This browser did not let the page copy. Select all of the text below and copy it.';
      area.focus();
      area.select();
    };
    var ok = function () { box.hidden = true; status.textContent = 'Copied. The report is on the clipboard as plain text.'; };
    var viaTextarea = function () {
      try {
        if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
        var prev = doc.activeElement;
        var ta = el('textarea', 'copy-text');
        ta.value = String(text);
        ta.readOnly = true;
        ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
        doc.body.appendChild(ta);
        ta.focus();
        ta.select();
        var copied = false;
        try { copied = !!doc.execCommand('copy'); } catch (_) { copied = false; }
        doc.body.removeChild(ta);
        if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
        return copied;
      } catch (_) { return false; }
    };
    var fallback = function () { if (viaTextarea()) ok(); else manual(); };
    try {
      var clip = win.navigator && win.navigator.clipboard;
      if (!clip || typeof clip.writeText !== 'function') { fallback(); return; }
      var writing = clip.writeText(text);
      if (!writing || typeof writing.then !== 'function') { fallback(); return; }
      writing.then(ok, fallback);
    } catch (_) { fallback(); }
  }
  // On paper every part is open. What was closed on the screen is closed again when the browser says printing is over
  // (some browsers come back from print() before the page is on paper, so the parts are not closed here).
  var reopened = [];
  function openAll() {
    Array.prototype.forEach.call(doc.querySelectorAll('#report-list details'), function (box) { if (!box.open) { box.open = true; reopened.push(box); } });
  }
  function closeAgain() { reopened.forEach(function (box) { box.open = false; }); reopened = []; }
  function printPage() {
    openAll();
    say('Opening print view for ' + count(checked.length, 'report') + '.');
    if (typeof win.print === 'function') win.print();
  }

  // ---------------------------------------------------------------------------
  // Wiring
  // ---------------------------------------------------------------------------
  function hasFiles(event) {
    var types = event.dataTransfer && event.dataTransfer.types;
    return !!types && Array.prototype.indexOf.call(types, 'Files') >= 0;
  }
  function start() {
    ensureSrStatus();
    mountCvdPaletteToggle();
    var dropEl = $('drop');
    if (!dropEl) return;
    if (!core) {
      setText('drop-title', 'The page could not load all of its parts');
      setText('drop-sub', 'Check the connection, then load the page again.');
      show('choose', false);
      show('samples', false);
      return;
    }
    wireRovingButtons($('samples'), 'button[data-sample]');
    doc.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        var dismissed = false;
        var batchBox = $('batch-copy-box');
        if (batchBox && !batchBox.hidden) {
          batchBox.hidden = true;
          dismissed = true;
        }
        Array.prototype.forEach.call(doc.querySelectorAll('.copy-box'), function (box) {
          if (box && !box.hidden) {
            box.hidden = true;
            dismissed = true;
          }
        });
        if (dismissed) {
          ev.preventDefault();
          say('Dismissed copy box.');
          return;
        }
        var proof = doc.querySelector('details.proof[open]');
        if (proof) {
          ev.preventDefault();
          proof.open = false;
          say('Closed page details.');
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
    var chooseEl = $('choose');
    var filesEl = $('files');
    var clearEl = $('clear');
    if (chooseEl && filesEl) chooseEl.addEventListener('click', function () { filesEl.click(); });
    if (chooseEl && chooseEl.parentElement && typeof win.showDirectoryPicker === 'function' && !$('choose-folder')) {
      var folderBtn = button('btn', 'Audit a folder');
      folderBtn.id = 'choose-folder';
      folderBtn.addEventListener('click', function () {
        if (busy || folderBtn.disabled) { say('Still reading the last file.'); return; }
        var pickP;
        try { pickP = win.showDirectoryPicker({ mode: 'read' }); }
        catch (_) { say('Could not open that folder. Use Choose a file instead.'); return; }
        folderBtn.disabled = true;
        Promise.resolve(pickP).then(async function (dir) {
          var found = [];
          var walk = async function (handle, depth) {
            if (busy || !handle || depth > 3 || found.length >= 50) return;
            var iter = typeof handle.values === 'function' ? handle.values() : (typeof handle.entries === 'function' ? handle.entries() : null);
            if (!iter) return;
            for await (var entry of iter) {
              if (busy || found.length >= 50) break;
              var item = Array.isArray(entry) ? entry[1] : entry;
              if (!item || !item.name || item.name.charAt(0) === '.') continue;
              if (item.kind === 'file' && /\.html?$/i.test(item.name)) {
                try { found.push(await item.getFile()); } catch (_) {}
              } else if (item.kind === 'directory' && depth < 3) {
                try { await walk(item, depth + 1); } catch (_) {}
              }
            }
          };
          await walk(dir, 0);
          if (busy) return;
          if (!found.length) {
            say('No HTML files were found in that folder.');
            return;
          }
          return takeFiles(found, 50);
        }, function (err) {
          if (err && err.name === 'AbortError') return;
          say('Could not open that folder. Use Choose a file instead.');
        }).then(function () {
          folderBtn.disabled = false;
        });
      });
      chooseEl.parentElement.appendChild(doc.createTextNode(' '));
      chooseEl.parentElement.appendChild(folderBtn);
    }
    if (filesEl) {
      filesEl.addEventListener('change', function () {
        var chosen = Array.prototype.slice.call(filesEl.files || []);
        filesEl.value = '';
        takeFiles(chosen);
      });
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-sample]'), function (node) {
      node.addEventListener('click', function () { takeSample(node.getAttribute('data-sample')); });
    });
    if (clearEl) clearEl.addEventListener('click', clearPage);
    // A file dropped anywhere on the page is read here; without this the browser would leave the page to open it.
    var depth = 0;
    var over = function (on) { show('drop-over', on && checked.length > 0); dropEl.classList.toggle('is-over', on); };
    doc.addEventListener('dragenter', function (event) { if (!hasFiles(event)) return; event.preventDefault(); depth++; over(true); });
    doc.addEventListener('dragover', function (event) { if (!hasFiles(event)) return; event.preventDefault(); if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'; });
    doc.addEventListener('dragleave', function (event) { if (!hasFiles(event)) return; depth = Math.max(0, depth - 1); if (!depth) over(false); });
    doc.addEventListener('drop', function (event) {
      if (!hasFiles(event)) return;
      event.preventDefault();
      depth = 0;
      over(false);
      takeFiles(event.dataTransfer.files);
    });
    win.addEventListener('blur', function () { if (depth) { depth = 0; over(false); } });
    win.addEventListener('beforeprint', openAll);
    win.addEventListener('afterprint', closeAgain);
  }

  start();
})();
