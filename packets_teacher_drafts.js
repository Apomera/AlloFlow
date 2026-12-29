// Teacher-authored, unfinished Packets lessons only. No student player or network dependency.
(function (root) {
  'use strict';

  var KIND = 'alloflow-packets-editor-draft';
  var VERSION = 1;
  var MAX_FILE = 64 * 1024 * 1024, MAX_LOCAL = 256 * 1024;
  var own = function (obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); };
  var object = function (obj) { return !!obj && typeof obj === 'object' && !Array.isArray(obj); };
  var list = function (s) { return Array.isArray(s) ? s : String(s || '').trim().split(/\s+/).filter(Boolean); };
  var badKey = /^(?:__proto__|prototype|constructor)$/;
  var sensitive = /^(?:teacherCode|teacherPass(?:word)?|teacherPin|teacherKey|roster|codeName|learner(?:Ids?|Codes?|Names?|s)?|student(?:Ids?|Codes?|Names?|s)?|batchNames|mailbox|endpoint|accessToken|password|secretKey|qrPublicKey|qrPrivateKey|rawWriting|returns|results|sessions)$/i;

  function check(ok, message) {
    if (!ok) throw new Error(message || 'This draft is damaged or incomplete. Keep the original and try another copy.');
  }
  function pick(source, keys) {
    var out = {};
    list(keys).forEach(function (k) {
      check(!badKey.test(k) && !sensitive.test(k));
      if (own(source, k) && source[k] !== undefined) out[k] = source[k];
    });
    return out;
  }
  function exact(obj, keys) {
    var allowed = list(keys);
    return object(obj) && Object.keys(obj).length === allowed.length && allowed.every(function (k) { return own(obj, k); });
  }
  // The caller supplies an example made by the editor, never a schema from a file.
  function shape(obj, example) {
    if (Array.isArray(example)) return Array.isArray(obj) && obj.length <= 5000;
    if (!object(example)) return example === null ? obj === null || Array.isArray(obj) : typeof obj === typeof example;
    if (!Object.keys(example).length) return object(obj);
    return exact(obj, Object.keys(example)) && Object.keys(obj).every(function (k) { return shape(obj[k], example[k]); });
  }
  function checkTree(value, depth, size) {
    check(depth < 32 && ++size.nodes < 250000);
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return;
    if (typeof value === 'number') { check(Number.isFinite(value)); return; }
    check(Array.isArray(value) || object(value));
    Object.keys(value).forEach(function (k) {
      check(!badKey.test(k) && !sensitive.test(k), 'This lesson includes private fields. Remove codes and private records, then try again.');
      checkTree(value[k], depth + 1, size);
    });
  }
  function bytes(s) {
    if (root.AlloPacketStudioHelpers) return root.AlloPacketStudioHelpers.utf8ByteLength(s);
    return new root.Blob([s]).size;
  }
  function sizeText(n) {
    return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MiB' : n >= 1024 ? Math.ceil(n / 1024) + ' KiB' : n + ' bytes';
  }
  // Detect accidental edits or truncation. Authorship cannot be established by a file check.
  function stamp(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return (h >>> 0).toString(16);
  }
  function checkMedia(item, picture) {
    check(exact(item, 'kind label data') && typeof item.label === 'string' && item.label.length <= 300);
    check(/^(?:picture|recording|activity)$/.test(item.kind));
    var s = item.data;
    if (s === null) return;
    check(typeof s === 'string' && s.length && s.length <= MAX_FILE);
    if (item.kind === 'activity') return; // The Playlist adapter validates and quarantines each import.
    if (item.kind === 'picture' && /^data:image\/svg\+xml/i.test(s)) {
      if (picture && picture(s)) return;
      var aac = root.AlloPacketAac;
      if (aac && aac.validateMediaDataUri && aac.validateMediaDataUri(s, 'image') === s) return;
      check(false, 'Choose a safe local picture. This editor cannot verify that SVG.');
    }
    var split = s.indexOf(',');
    check(split > 0 && split < 128 && !/[^A-Za-z0-9+/=]/.test(s.slice(split + 1)) && s.length > split + 1);
    var type = s.slice(0, split);
    check(item.kind === 'picture' ? /^data:image\/(?:png|jpe?g|gif|webp|avif);base64$/i.test(type)
      : /^data:audio\/(?:mpeg|mp3|wav|x-wav|wave|webm|ogg|mp4|aac|m4a|x-m4a|opus|flac)(?:;codecs=[a-z0-9.,_-]+)?;base64$/i.test(type),
      'A picture or recording has an unsupported format. Use a local raster picture or audio recording, then try again.');
  }
  function attachmentReader(items) {
    var touched = new Set();
    return {
      get: function (index, kind) {
        check(Number.isInteger(index) && index >= 0 && index < items.length && items[index].kind === kind);
        touched.add(index);
        return items[index].data;
      },
      finish: function () { check(touched.size === items.length); }
    };
  }
  function readFile(file) {
    check(file && file.size > 0 && file.size <= MAX_FILE, 'Choose a nonempty teacher draft of 64 MiB or less.');
    if (typeof file.text === 'function') return file.text();
    return new Promise(function (resolve, reject) {
      var reader = new root.FileReader();
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.onerror = reader.onabort = function () { reject(new Error('The file could not be read. Keep this tab open and choose it again.')); };
      reader.readAsText(file);
    });
  }

  function mount(config) {
    var doc = root.document, editor = config.editor, local = !!config.local;
    var storageKey = 'alloflow-packets-teacher-draft/' + VERSION + '/' + editor;
    var ids = list(config.fields), tabFields = list(config.tabFields);
    var current = null, restoring = false, damaged = false, fileStamp = '', revision = 0, seen = null, editedHere = false;
    var $ = function (id) { return doc.getElementById(id); };
    var host = (config.host && $(config.host)) || $('main') || doc.querySelector('main');
    if (!host || $('teacher-draft')) return null;

    function controls() {
      var out = {};
      ids.forEach(function (id) {
        var input = $(id);
        if (!input) return;
        check(!/^(?:file|password|hidden|button|submit)$/i.test(input.type));
        out[id] = input.type === 'checkbox' || input.type === 'radio' ? input.checked : input.value;
      });
      return out;
    }
    function checkControls(fields) {
      check(exact(fields, ids.filter(function (id) { return !!$(id); })));
      Object.keys(fields).forEach(function (id) {
        var input = $(id);
        check(ids.indexOf(id) !== -1 && input && !/^(?:file|password|hidden|button|submit)$/i.test(input.type));
        if (input.type === 'checkbox' || input.type === 'radio') check(typeof fields[id] === 'boolean');
        else {
          check(typeof fields[id] === 'string');
          if (input.options && fields[id]) check(Array.prototype.some.call(input.options, function (op) { return op.value === fields[id]; }),
            'A lesson choice is unavailable here. Use the editor version that saved this draft.');
        }
      });
    }
    function putControls(fields) {
      Object.keys(fields).forEach(function (id) {
        if (typeof fields[id] === 'boolean') $(id).checked = fields[id];
        else $(id).value = fields[id];
      });
    }
    function capture(auto) {
      var attachments = [], omitted = [];
      var collector = {
        local: auto,
        add: function (kind, label, data) {
          check(attachments.length < 4096, 'Too many attachments in this lesson. Split it into smaller lessons.');
          return attachments.push({ kind: kind, label: String(label).slice(0, 300), data: auto || !data ? null : data }) - 1;
        },
        omit: function (label) { omitted.push(String(label).slice(0, 300)); }
      };
      var state = config.capture ? config.capture(collector) : {};
      if (auto && tabFields.length && !optIn.checked) {
        state = Object.assign({}, state);
        var missing = false;
        tabFields.forEach(function (k) { if (state[k]) missing = true; state[k] = ''; });
        if (missing) omitted.push(config.tabLabel);
      }
      var value = { kind: KIND, version: VERSION, editor: editor, saved: Date.now(),
        lesson: state, fields: controls(), attachments: attachments, omitted: omitted };
      return value;
    }
    function validate(value, auto) {
      check(object(value) && value.kind === KIND, 'Choose an editable teacher draft. Keep class, student and results files separate.');
      check(value.version === VERSION, 'Use a version of Packets that supports this teacher draft. Keep the original file.');
      check(value.editor === editor, 'This draft belongs to another editor. Open it on the page that saved it.');
      check(exact(value, 'kind version editor saved lesson fields attachments omitted') && Number.isSafeInteger(value.saved) && value.saved > 0);
      checkTree(value, 0, { nodes: 0 });
      checkControls(value.fields);
      check(object(value.lesson) && Array.isArray(value.attachments) && value.attachments.length <= 4096);
      check(Array.isArray(value.omitted) && value.omitted.every(function (s) { return typeof s === 'string' && s.length <= 300; }));
      value.attachments.forEach(function (item) { checkMedia(item, config.picture); if (auto) check(item.data === null); });
      var refs = attachmentReader(value.attachments);
      if (config.validate) check(config.validate(value.lesson, refs, auto));
      else check(exact(value.lesson, []));
      refs.finish();
      return value;
    }
    function encode(value, included) {
      var copy = Object.assign({}, value);
      if (included) copy.attachments = value.attachments.map(function (a, i) {
        return included[i] ? a : { kind: a.kind, label: a.label, data: null };
      });
      var body = JSON.stringify(copy);
      var result = body.slice(0, -1) + ',"check":"' + stamp(body) + '"}';
      return { text: result, size: bytes(result), missing: omissions(copy) };
    }
    function decode(text, auto) {
      check(typeof text === 'string' && text.length <= MAX_FILE && bytes(text) <= MAX_FILE, 'This draft exceeds 64 MiB. Keep the original file.');
      var obj;
      try { obj = JSON.parse(text.replace(/^\uFEFF/, '')); }
      catch (_) { check(false, 'This file is unreadable. Keep this tab open and choose an undamaged draft.'); }
      check(object(obj));
      var code = obj.check;
      delete obj.check;
      validate(obj, auto);
      check(typeof code === 'string' && stamp(JSON.stringify(obj)) === code);
      return obj;
    }
    function omissions(value) {
      return value.omitted.concat(value.attachments.filter(function (a) { return a.data === null; }).map(function (a) { return a.label; }));
    }
    function restore(value, startup) {
      var previous = startup ? null : capture(false);
      function replace(snapshot) {
        putControls(snapshot.fields);
        if (config.apply) config.apply(snapshot.lesson, attachmentReader(snapshot.attachments), startup);
        if (config.after) config.after(startup);
      }
      restoring = true;
      try { replace(value); }
      catch (err) {
        if (previous) replace(previous);
        throw err;
      } finally { restoring = false; }
    }
    function when(value) { return new Date(value.saved).toLocaleString(); }
    function localMessage(message, missing, failed) {
      if (status.textContent !== message) status.textContent = message;
      box.classList.toggle('teacher-draft-warning', !!failed || !!missing.length);
      retry.hidden = !local || (!failed && !missing.length);
      missingList.hidden = !missing.length;
      if (missing.length) {
        var text = missing.join(' \u00b7 ');
        if (missingText.textContent !== text) missingText.textContent = text;
      }
    }
    function describe(value, opened) {
      var missing = omissions(value);
      var text = (opened ? 'Opened draft from ' : 'Saved in this browser') + (opened ? when(value) : '') + '.';
      if (missing.length) text = (opened ? 'Opened a partial draft. ' : 'Partly saved in this browser. ') + missing.length + ' omitted.';
      if (opened && local) text += ' The previous browser copy stays until your next edit.';
      localMessage(text, missing, false);
    }
    function loadLocal() {
      if (!local) return false;
      try { seen = root.localStorage.getItem(storageKey); }
      catch (_) { localMessage('Unsaved. Browser storage is unavailable. Keep this tab open or save a draft file.', [], true); return false; }
      if (!seen) return false;
      try {
        var value = decode(seen, true);
        restore(value, true);
        if (optIn) optIn.checked = tabFields.some(function (k) { return !!value.lesson[k]; });
        current = value;
        describe(value, false);
        return true;
      } catch (_) {
        damaged = true;
        localMessage('Unsaved. The stored draft could not be read. It has been kept. Save your edits to a separate file.', [], true);
        return false;
      }
    }
    function changed() {
      revision++;
      if (!panel.hidden) {
        closePanel();
        announce('The lesson changed. Choose Save Complete Draft again to include your latest edits.');
      }
    }
    function saveLocal() {
      if (restoring) return false;
      changed();
      editedHere = true;
      if (!local || (config.tabOnly && config.tabOnly())) {
        localMessage('This lesson stays in this tab until you save a draft file.', [], false);
        return false;
      }
      try {
        check(!damaged, 'The unreadable browser copy has been kept. Save a separate draft file.');
        var value = validate(capture(true), true);
        var encoded = encode(value);
        check(encoded.size <= MAX_LOCAL, 'This lesson is too large for automatic saving. Use Save Complete Draft.');
        var store = root.localStorage;
        check(store.getItem(storageKey) === seen, 'Another tab changed the saved draft. Save a separate file before reloading.');
        store.setItem(storageKey, encoded.text);
        check(store.getItem(storageKey) === encoded.text);
        seen = encoded.text;
        current = value;
        describe(value, false);
        return true;
      } catch (err) {
        var why = err.name === 'Error' ? err.message : 'Browser storage is full or unavailable.';
        localMessage('Unsaved. ' + why + (current ? ' Last browser save ' + when(current) + '.' : '') + ' Keep this tab open.', [], true);
        return false;
      }
    }
    function forget() {
      if (!local) return true;
      try {
        root.localStorage.removeItem(storageKey);
        current = null;
        seen = null;
        editedHere = false;
        damaged = false;
        if (optIn) optIn.checked = false;
        localMessage('Browser draft removed. This tab still has your edits.', [], false);
        return true;
      } catch (_) {
        localMessage('Could not remove the browser draft. Check this device’s storage settings.', [], true);
        return false;
      }
    }

    function el(parent, tag, cls, text) {
      var node = doc.createElement(tag);
      if (cls) node.className = cls;
      if (text) node.textContent = text;
      if (parent) parent.appendChild(node);
      return node;
    }
    function button(parent, label, fn) {
      var node = el(parent, 'button', 'btn btn-small', label);
      node.type = 'button';
      node.addEventListener('click', fn);
      return node;
    }
    function checkbox(parent, text, checked) {
      var label = el(parent, 'label');
      var node = el(label, 'input');
      node.type = 'checkbox';
      node.checked = checked;
      label.appendChild(doc.createTextNode(' ' + text));
      return node;
    }
    var box = el(null, 'section', 'teacher-draft');
    box.id = 'teacher-draft';
    box.setAttribute('aria-label', 'Private teacher draft');
    var anchor = host.tagName === 'DETAILS' ? host.querySelector('summary') : $('reopen') || host.querySelector('h1');
    if (anchor && host.contains(anchor)) anchor.parentNode.insertBefore(box, anchor.id === 'reopen' ? anchor : anchor.nextSibling);
    else host.insertBefore(box, host.firstChild);
    var bar = el(box, 'div', 'teacher-draft-bar');
    var status = el(bar, 'span', 'teacher-draft-status', local ? 'Private teacher draft' : 'Draft stays in this tab unless you save a file.');
    status.setAttribute('role', 'status');
    var retry = button(bar, 'Retry', saveLocal);
    retry.hidden = true;
    var save = button(bar, 'Save Complete Draft', review);
    save.setAttribute('aria-controls', 'teacher-draft-review');
    save.setAttribute('aria-expanded', 'false');
    var openButton = button(bar, 'Open draft', function () { choose(false); });
    var verify = button(bar, 'Verify downloaded copy', function () { choose(true); });
    verify.hidden = true;
    var missingList = el(box, 'details');
    el(missingList, 'summary', '', 'What was left out');
    var missingText = el(missingList, 'p');
    missingList.hidden = true;
    var optIn = tabFields.length ? checkbox(box, 'Also keep ' + config.tabLabel + ' in this browser on this device', false) : null;
    if (optIn) optIn.addEventListener('change', saveLocal);
    var output = el(box, 'p', 'teacher-draft-output');
    output.setAttribute('role', 'status');
    output.hidden = true;
    var panel = el(box, 'div', 'teacher-draft-review');
    panel.id = 'teacher-draft-review';
    panel.hidden = true;
    var pickFile = el(box, 'input');
    pickFile.type = 'file';
    pickFile.accept = '.json,application/json';
    pickFile.setAttribute('aria-label', 'Choose a private teacher draft');
    pickFile.hidden = true;
    var checking = false;
    function announce(text) {
      output.hidden = !text;
      output.textContent = text;
    }
    function closePanel() {
      panel.hidden = true;
      panel.textContent = '';
      save.setAttribute('aria-expanded', 'false');
    }
    function prepare(included) {
      var value = validate(capture(false), false);
      return encode(value, included);
    }
    function prepareReady(included) {
      return Promise.resolve().then(function () { if (config.beforeReview) return config.beforeReview(); })
        .then(function () { return prepare(included); });
    }
    function review() {
      if (!config.beforeReview) return showReview();
      var start = revision;
      announce('Checking the selected materials…');
      save.disabled = true;
      return Promise.resolve().then(config.beforeReview).then(function () {
        if (start !== revision) { announce('The lesson changed. Choose Save Complete Draft again.'); return; }
        announce('');
        showReview();
      }, function () {
        announce('Unsaved. Could not read the selected materials. Keep this tab open and retry.');
      }).then(function () { save.disabled = false; });
    }
    function showReview() {
      var value;
      try { value = validate(capture(false), false); }
      catch (err) { announce('Unsaved. ' + err.message + ' The lesson is still here. Try again.'); return; }
      closePanel();
      panel.hidden = false;
      save.setAttribute('aria-expanded', 'true');
      var title = el(panel, 'strong', '', 'Save an editable teacher file');
      title.tabIndex = -1;
      el(panel, 'p', '', 'Use a private folder. This file is unencrypted. Anyone with access can read it. Leave personal details out of the lesson.');
      if (config.note) el(panel, 'p', '', config.note);
      var choices = [];
      if (value.attachments.length) {
        var group = el(panel, 'fieldset');
        el(group, 'legend', '', 'Choose attachments (' + value.attachments.length + ')');
        var all = button(group, 'Include available', function () { select(true); });
        button(group, 'Leave out all', function () { select(false); });
        var options = el(group, 'div', 'teacher-draft-options');
        value.attachments.forEach(function (item) {
          var opt = checkbox(options, item.label + (item.data === null ? ' (missing)' : ' · ' + sizeText(bytes(item.data))), item.data !== null);
          opt.disabled = item.data === null;
          opt.addEventListener('change', refresh);
          choices.push(opt);
        });
        all.disabled = choices.every(function (c) { return c.disabled; });
      }
      var info = el(panel, 'p');
      info.setAttribute('role', 'status');
      var row = el(panel, 'div', 'teacher-draft-bar');
      var download = button(row, 'Download draft', requestDownload);
      button(row, 'Cancel', function () { closePanel(); save.focus(); });
      var prepared, atRevision = revision;
      function select(on) {
        choices.forEach(function (c) { c.checked = !c.disabled && on; });
        refresh();
      }
      function refresh() {
        try {
          prepared = encode(value, choices.map(function (c) { return c.checked; }));
          var large = prepared.size > MAX_FILE;
          var n = prepared.missing.length;
          info.textContent = sizeText(prepared.size) + (n ? ' · Partial copy. Left out ' + prepared.missing.join(' · ') + '.' : ' · All draft materials included.')
            + (large ? ' Over the 64 MiB limit. Select fewer attachments or split the lesson.' : '');
          download.disabled = large;
          download.textContent = n ? 'Download smaller draft' : 'Download draft';
        } catch (_) {
          info.textContent = 'Could not prepare the file. Try selecting fewer attachments.';
          download.disabled = true;
        }
      }
      function requestDownload() {
        if (!prepared || prepared.size > MAX_FILE || atRevision !== revision) return;
        // Some editors redraw dynamically. Never download a snapshot of a previous lesson.
        try {
          var latest = capture(false);
          latest.saved = value.saved;
          check(JSON.stringify(latest) === JSON.stringify(value));
        } catch (_) {
          changed();
          return;
        }
        var filename = 'teacher-draft-' + editor + '-' + value.saved + (prepared.missing.length ? '-partial' : '') + '.json';
        var ok = false;
        try {
          var h = root.AlloPacketStudioHelpers;
          if (h && h.downloadBlob) ok = h.downloadBlob(doc, root, filename, prepared.text, 'application/json;charset=utf-8');
          else {
            var u = root.URL.createObjectURL(new root.Blob([prepared.text], { type: 'application/json' }));
            var link = el(box, 'a');
            try { link.download = filename; link.href = u; link.hidden = true; link.click(); ok = true; }
            finally { link.remove(); root.setTimeout(function () { root.URL.revokeObjectURL(u); }, 15000); }
          }
        } catch (_) {}
        if (ok) {
          fileStamp = stamp(prepared.text);
          verify.hidden = false;
          announce((prepared.missing.length ? 'Partial draft requested. ' : 'Download requested. ') +
            'Choose Verify downloaded copy to check the file before closing or replacing an older copy.');
        } else announce('Unsaved. The download could not start. Keep this tab open and retry.');
        download.textContent = 'Retry download';
      }
      refresh();
      title.focus();
    }
    function open(text, ask) {
      var value = decode(text, false);
      if (config.beforeOpen) config.beforeOpen();
      if (ask && !root.confirm('Open this teacher draft from ' + when(value) + '? This replaces the lesson on screen. Save current edits first.')) return false;
      var privateFields = list(config.clear || 'f-qr-key f-batch-names f-teacher-code f-code f-check-code').map($).filter(Boolean);
      var previous = privateFields.map(function (node) { return node.value; });
      privateFields.forEach(function (node) { node.value = ''; });
      try { restore(value, false); }
      catch (err) {
        privateFields.forEach(function (node, i) { node.value = previous[i]; });
        throw err;
      }
      editedHere = false;
      closePanel();
      revision++;
      if (optIn) optIn.checked = false;
      describe(value, true);
      announce('Draft opened. Review the materials before making a student file.');
      return true;
    }
    function choose(verifyOnly) {
      checking = verifyOnly;
      pickFile.value = '';
      try { pickFile.click(); } catch (_) { announce('File selection could not start. Keep this tab open and try again.'); }
    }
    pickFile.addEventListener('change', function () {
      var file = pickFile.files && pickFile.files[0];
      if (!file) return;
      var verifyOnly = checking, atRevision = revision;
      Promise.resolve().then(function () { return readFile(file); }).then(function (text) {
        check(revision === atRevision, 'The lesson changed. Select the file again.');
        if (!verifyOnly) { open(text, true); return; }
        var value = decode(text, false);
        check(fileStamp && fileStamp === stamp(text), 'This file does not match the last download request. Select the new file.');
        announce(omissions(value).length ? 'Verified the requested partial copy. It still omits materials.' : 'Verified the file from your last download request.');
      }).catch(function (err) { announce(err.message + ' Your current lesson is still here.'); });
    });
    ids.forEach(function (id) {
      var field = $(id);
      if (!field) return;
      var update = function () {
        if (restoring) return;
        if (local) saveLocal();
        else changed();
      };
      field.addEventListener(field.type === 'checkbox' || field.type === 'radio' || field.options ? 'change' : 'input', update);
    });
    if (local && $('forget')) $('forget').addEventListener('click', forget);
    function resetSession() {
      closePanel();
      fileStamp = '';
      verify.hidden = true;
      missingText.textContent = '';
      pickFile.value = '';
      announce('');
      localMessage('Draft stays in this tab unless you save a file.', [], false);
    }
    var controller = { editor: editor, storageKey: storageKey, resetSession: resetSession, saveLocal: saveLocal, loadLocal: loadLocal,
      forget: forget, refreshLocal: function () { if (editedHere) saveLocal(); }, review: review, prepare: prepare, prepareReady: prepareReady, open: open, changed: changed, decode: decode };
    api.active = controller;
    return controller;
  }

  // Each state-based editor supplies its own initial model and redraw function.
  // Project only the model fields, excluding codes even if present in an old browser save.
  function stateEditor(options) {
    var initial = options.initial;
    var keys = Object.keys(initial).filter(function (key) { return !sensitive.test(key); });
    var sample = pick(initial, keys);
    var controller = mount({
      editor: options.editor, local: options.local !== false, fields: options.fields,
      tabFields: options.tabFields, tabLabel: options.tabLabel, note: options.note,
      capture: function (media) {
        var data = pick(options.get(), keys);
        if (options.capture) options.capture(data, media);
        return data;
      },
      validate: function (data, media, auto) {
        if (!shape(data, sample)) return false;
        if (own(data, 'mode') && !/^(practice|probe|check)$/.test(data.mode)) return false;
        if (data.homeLanguages && !data.homeLanguages.every(function (s) { return typeof s === 'string' && s.length < 20; })) return false;
        return !options.validate || options.validate(data, media, auto);
      },
      apply: function (data, media, startup) {
        var next = Object.assign({}, initial, data);
        Object.keys(initial).forEach(function (key) { if (sensitive.test(key)) next[key] = ''; });
        options.apply(next, startup, media);
      }
    });
    return controller;
  }

  // Word files contain a projection of selected entries, never the whole shared library.
  var creditFields = 'own title author license licenseUrl source sourceUrl resized';
  function wordAsset(media, word, entry) {
    entry = entry || {};
    var pic = entry.picture || {}, sound = entry.clip || {};
    var image = pic.dataUri || '', clip = typeof sound === 'string' ? sound : sound.dataUri;
    return {
      word: word, none: !!pic.none,
      sounds: entry.sounds && Array.isArray(entry.sounds.sounds) ? entry.sounds.sounds : [],
      picture: !pic.none && (image || entry.missingPicture) ? media.add('picture', word + ' — picture', image) : -1,
      credit: pick(pic.credit || { own: true }, creditFields),
      clip: clip || entry.missingClip ? media.add('recording', word + ' — recording', clip) : -1
    };
  }
  function readWordAsset(media, row) {
    check(exact(row, 'word none sounds picture credit clip') && typeof row.word === 'string' &&
      row.word.length > 0 && row.word.length <= 300 && !badKey.test(row.word) && typeof row.none === 'boolean');
    check(Array.isArray(row.sounds) && row.sounds.length <= 100 &&
      row.sounds.every(function (s) { return typeof s === 'string' && s.length < 100; }));
    check(object(row.credit) && Object.keys(row.credit).every(function (k) {
      var v = row.credit[k];
      return list(creditFields).indexOf(k) >= 0 && (k === 'own' || k === 'resized'
        ? typeof v === 'boolean' : typeof v === 'string' && v.length <= 2048);
    }));
    var entry = { word: row.word };
    if (row.sounds.length) entry.sounds = { sounds: row.sounds.slice() };
    if (row.none) { check(row.picture === -1); entry.picture = { none: true }; }
    if (row.picture !== -1) {
      var picture = media.get(row.picture, 'picture');
      if (picture) entry.picture = { dataUri: picture, credit: row.credit };
      else entry.missingPicture = true;
    }
    if (row.clip !== -1) {
      var clip = media.get(row.clip, 'recording');
      if (clip) entry.clip = { dataUri: clip };
      else entry.missingClip = true;
    }
    return entry;
  }

  // Existing Word Cards shortcuts read only the selected word list and its edits.
  function selectedList(editor) {
    if (editor !== 'make' && editor !== 'vocab') return null;
    try {
      var raw = root.localStorage.getItem('alloflow-packets-teacher-draft/' + VERSION + '/' + editor);
      if (!raw || raw.length > MAX_LOCAL) return null;
      var obj = JSON.parse(raw), code = obj.check;
      delete obj.check;
      checkData(obj);
      if (obj.kind !== KIND || obj.version !== VERSION || obj.editor !== editor || stamp(JSON.stringify(obj)) !== code) return null;
      var lesson = obj.lesson, options = pick(lesson.options, 'words title mode helpMode bilingualGlossary homeLanguages');
      if (editor === 'make') {
        check(lesson.words.every(function (word) { return typeof word === 'string'; }));
        options.words = lesson.words;
        options.title = lesson.title;
      } else {
        var edits = { words: Object.create(null), senses: Object.create(null) };
        lesson.words.forEach(function (row) {
          edits.words[row.asset.word] = pick(row.change, 'sense def example');
          row.senses.forEach(function (s) { edits.senses[s.id] = pick(s.edit, 'def example'); });
        });
        options.edits = edits;
      }
      return options;
    } catch (_) { return null; }
  }

  function checkData(data) { checkTree(data, 0, { nodes: 0 }); }
  var api = { mount: mount, selectedList: selectedList, wordAsset: wordAsset, readWordAsset: readWordAsset, stateEditor: stateEditor, checkData: checkData, checkMedia: checkMedia, check: check, pick: pick, shape: shape, exact: exact, object: object, active: null };
  // Reading plans keep class evidence in a separate teacher file. Only the draft plan controls belong here.
  function bindSetup() {
    var d = root.document;
    if (api.active || !d) return;
    var $ = function (id) { return d.getElementById(id); };
    function refresh(id, event) { if ($(id)) $(id).dispatchEvent(new root.Event(event || 'input', { bubbles: true })); }
    // Teach studios already build from these controls. Keep live runs, learners,
    // observer markings and private firm-up databases outside the lesson data.
    var studios = [
      ['area-model-teach', 'am-problems', 'am-include-firmup am-move-days am-preset am-problems am-gen-mode am-gen-count am-home-lang'],
      ['balance-teach', 'bs-equations', 'bs-include-firmup bs-move-days bs-preset bs-equations bs-gen-mode bs-gen-count bs-home-lang'],
      ['chain-teach', 'wc-words', 'wc-preset wc-words wc-gen-start wc-gen-targets wc-gen-focus wc-gen-mode wc-gen-length wc-home-lang wc-build-first'],
      ['fluency-teach', 'ft-passage', 'ft-preset ft-title ft-passage ft-preview-words ft-gen-band ft-gen-focus ft-home-lang'],
      ['fraction-teach', 'fr-pairs', 'fr-include-firmup fr-move-days fr-preset fr-pairs fr-gen-strategy fr-gen-max-denom fr-gen-count fr-home-lang'],
      ['math-teach', 'mt-facts', 'mt-include-firmup mt-move-days mt-family mt-family-count mt-facts mft-gen-family mft-gen-target mft-gen-count mt-home-lang mt-wait-seconds mt-pace-minutes mt-include-turnarounds mt-include-inverses mt-shuffle-facts mt-ask-only mt-include-transfer mt-auto-speak'],
      ['morphology-teach', 'mt-words', 'mt-preset mt-words mt-gen-family mt-gen-target mt-gen-count mt-home-lang'],
      ['number-line-teach', 'nl-problems', 'nl-include-firmup nl-move-days nl-preset nl-problems nl-gen-domain nl-gen-count nl-home-lang'],
      ['place-value-teach', 'pv-problems', 'pv-include-firmup pv-move-days pv-preset pv-problems pv-gen-op pv-gen-digits pv-gen-mode pv-gen-count pv-home-lang'],
      ['sentence-teach', 'se-stems', 'se-include-firmup se-move-days se-preset se-stems se-gen-mode se-gen-topic se-gen-count se-home-lang'],
      ['spelling-teach', 'st-words', 'st-include-firmup st-move-days st-preset st-words st-gen-pattern st-gen-targets st-gen-count st-home-lang'],
      ['time-teach', 'tm-problems', 'tm-include-firmup tm-move-days tm-preset tm-problems tm-gen-mode tm-gen-count tm-home-lang'],
      ['vocab-teach', 'vt-words', 'vt-include-firmup vt-move-days vt-preset vt-words vt-gen-domain vt-gen-count vt-home-lang'],
      ['word-problem-teach', 'wp-problems', 'wp-include-firmup wp-move-days wp-preset wp-problems wp-gen-schema wp-gen-count wp-home-lang']
    ];
    var studio = studios.find(function (row) { return $(row[1]) && $(row[1].split('-')[0] + '-setup'); });
    if (studio) {
      var prefix = studio[1].split('-')[0];
      mount({ editor: studio[0], fields: studio[2], host: prefix + '-setup', clear: [prefix + '-learner', prefix + '-learners'],
        note: 'This saves the lesson setup. Learner codes, live scores and firm-up records stay separate.',
        after: function () { refresh(studio[1]); } });
      return;
    }
    if ($('qe-items') || $('form-items')) {
      var drive = !!$('form-items'), tag = drive ? 'form-' : 'qe-';
      function tags(keys) { return list(keys).map(function (key) { return tag + key; }); }
      mount({ editor: drive ? 'drive' : 'quiz-export', host: drive ? 'drive-form-section' : 'main',
        fields: tags('title items template home-lang is-quiz shuffle teacher-review check-mode read-aloud alternate-forms'),
        clear: tags('roster-codes qr-pass qr-pub'),
        note: 'The question text can be unfinished. Leave private details out. Roster codes, QR keys, account information and upload settings stay out.',
        after: function () { refresh(tag + 'items'); refresh(tag + 'roster-codes'); } });
      return;
    }
    if ($('lb-steps')) {
      mount({ editor: 'lesson-block', host: 'lb-setup', fields: 'lb-preset lb-title lb-words lb-steps lb-sound-chime lb-family-lang',
        clear: 'lb-learners', note: 'This saves the lesson steps. Learners, a running timer and firm-up records stay separate.',
        after: function () { refresh('lb-steps'); refresh('lb-learners'); } });
      return;
    }
    if ($('wk-rows')) {
      // Preserve unfinished rows, including whitespace. Column three is the learner list.
      function publicRows(raw) {
        return raw.split('\n').map(function (line) {
          var cols = line.split('|');
          if (cols.length > 2) cols[2] = '';
          return cols.join('|');
        }).join('\n');
      }
      mount({ editor: 'week-planner', host: 'wk-setup', clear: 'wk-add-codes',
        fields: 'wk-preset wk-title wk-add-label wk-add-time wk-add-words wk-add-d0 wk-add-d1 wk-add-d2 wk-add-d3 wk-add-d4 wk-family-lang wk-day-filter',
        note: 'The schedule keeps group labels and activity text. Learner codes and rosters stay out. Use anonymous group labels.',
        capture: function () { return { rows: publicRows($('wk-rows').value) }; },
        validate: function (s) { return exact(s, 'rows') && typeof s.rows === 'string' && publicRows(s.rows) === s.rows; },
        apply: function (s) { $('wk-rows').value = s.rows; },
        after: function () { refresh('wk-title'); } });
      return;
    }

    var plan = d.getElementById('rp-form');
    if (plan) {
      var ids = ['rp-band', 'rp-start', 'rp-due', 'rp-week', 'rp-lang', 'rp-set'];
      Array.prototype.forEach.call(plan.querySelectorAll('select[id^="rp-level-"], select[id^="rp-why-"]'), function (el) { ids.push(el.id); });
      mount({ editor: 'reading-plan', fields: ids, host: 'rp-form',
        note: 'Group and learner codes, evidence and returns stay in your separate teacher file.',
        after: function () { d.getElementById('rp-set').dispatchEvent(new root.Event('change', { bubbles: true })); } });
    }
  }
  root.AlloPacketTeacherDrafts = api;
  if (root.document) root.document.addEventListener('DOMContentLoaded', bindSetup);
})(typeof window === 'object' ? window : globalThis);
