// Interactive Private Class Review panel for Add up results (packets-results.html).
// Connects confirmed learners across lessons, separates access tools from answer clues,
// records teacher observations and decisions, and compares/merges divergent offline copies.
// Pure DOM textContent only, zero network calls, zero localStorage writes.
(function (root) {
  'use strict';

  function el(doc, tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function add(parent) {
    for (var i = 1; i < arguments.length; i++) {
      if (arguments[i]) parent.appendChild(arguments[i]);
    }
    return parent;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
    return node;
  }

  function option(doc, value, label, selected) {
    var opt = el(doc, 'option', '', label);
    opt.value = value;
    if (selected) opt.selected = true;
    return opt;
  }

  function todayIso() {
    var d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function mount(host, opts) {
    if (!host) return null;
    var doc = host.ownerDocument || root.document;
    var review = (opts && opts.review) || root.AlloPacketLearningReview;
    if (!review) {
      clear(host);
      host.appendChild(el(doc, 'p', 'hint', 'Private class review could not load in this tab.'));
      return null;
    }

    var state = {
      book: review.create(),
      lockedSource: false,
      vaultSession: null,
      pendingVerify: null,
      verifiedRevisionId: '',
      selectedClass: '',
      selectedLearner: '',
      selectedSubject: 'reading',
      selectedSkill: '',
      returnFilter: 'all',
      returnSearch: '',
      exportScope: 'all',
      showBatchMatches: false,
      mergeIncoming: null,
      mergeDiff: null,
      passphrasePrompt: null,
      recoveryCode: '',
      status: 'Start a private class record, sync loaded returns, or open a saved class file.'
    };

    var statusEl = el(doc, 'p', 'hint', state.status);
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.tabIndex = -1;
    var bodyEl = el(doc, 'div', 'class-review-root');

    function say(msg) {
      state.status = String(msg || '');
      statusEl.textContent = state.status;
      if (opts && typeof opts.say === 'function') opts.say(state.status);
    }

    function currentSessions() {
      return (opts && typeof opts.getSessions === 'function' ? opts.getSessions() : []) || [];
    }

    function downloadFile(name, text) {
      if (opts && typeof opts.saveFile === 'function') return opts.saveFile(name, text, 'application/json');
      var helpers = root.AlloPacketStudioHelpers;
      if (helpers && typeof helpers.downloadBlob === 'function') return helpers.downloadBlob(doc, root, name, text, 'application/json');
      var blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url;
      a.download = name;
      doc.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      return true;
    }

    function readPickedFile(file, onText) {
      if (!file) return;
      if (file.size > review.LIMIT) {
        say('This file exceeds 16 MiB. Keep the original and open a smaller class file.');
        return;
      }
      if (typeof file.text === 'function') {
        file.text().then(onText, function () { say('Could not read the selected file.'); });
        return;
      }
      var fr = new FileReader();
      fr.onload = function () { onText(String(fr.result || '')); };
      fr.onerror = function () { say('Could not read the selected file.'); };
      fr.readAsText(file);
    }

    function skillsFor(learnerId, subject) {
      if (!learnerId) return [];
      var rows = review.evidence(state.book, learnerId, subject, '');
      var seen = Object.create(null);
      var out = [];
      rows.forEach(function (r) {
        if (!r.skill) return;
        var k = r.skill.toLowerCase();
        if (!seen[k]) { seen[k] = true; out.push(r.skill); }
      });
      return out;
    }

    function requestSecret(mode, title, hint, onSubmit) {
      state.passphrasePrompt = {
        mode: mode,
        title: title,
        hint: hint,
        error: '',
        show: false,
        onSubmit: onSubmit
      };
      render('[data-cr-pass-input]');
    }

    function openFileText(rawText, forMerge, openOpts) {
      var trimmed = String(rawText || '').trim();
      var isLocked = trimmed.indexOf('"packets-rti-locked/1"') >= 0;
      if (isLocked) {
        var vaultPromise = opts && typeof opts.ensureVault === 'function'
          ? opts.ensureVault()
          : Promise.resolve(root.AlloRTIVault || null);
        vaultPromise.then(function (vault) {
          if (!vault) { say('Passphrase vault is unavailable in this tab.'); return; }
          function runUnlock(secret) {
            if (!secret) { say('Unlock cancelled. Current record unchanged.'); return Promise.resolve(); }
            return review.unlockRecord(trimmed, vault, secret, state.vaultSession).then(function (opened) {
              state.passphrasePrompt = null;
              if (forMerge) {
                state.mergeIncoming = opened.book;
                state.mergeDiff = review.compareCopies(state.book, opened.book);
                say('Compared locked copy (revision ' + opened.book.revision + '). Review differences below.');
              } else {
                state.book = opened.book;
                state.lockedSource = true;
                state.vaultSession = opened.session;
                state.recoveryCode = '';
                state.mergeIncoming = null;
                state.mergeDiff = null;
                say('Opened locked class record (revision ' + opened.book.revision + ').');
              }
              render();
            }).catch(function (err) {
              var msg = (err && err.message) || 'Could not unlock this class file. Current record unchanged.';
              if (state.passphrasePrompt) {
                state.passphrasePrompt.error = msg;
                render('[data-cr-pass-input]');
              }
              say(msg);
            });
          }
          if (opts && typeof opts.askPassphrase === 'function') {
            return Promise.resolve(opts.askPassphrase(forMerge ? 'Unlock second class file to compare' : 'Unlock private class file')).then(runUnlock);
          }
          requestSecret(
            'unlock',
            forMerge ? 'Unlock second class file to compare' : 'Unlock private class file',
            'Enter the passphrase or recovery code for this locked class file. Input stays hidden unless you choose Show.',
            runUnlock
          );
          return null;
        }).catch(function (err) {
          say((err && err.message) || 'Could not unlock this class file. Current record unchanged.');
        });
        return;
      }
      try {
        var res = review.openAny(trimmed);
        if (forMerge) {
          state.mergeIncoming = res.book;
          state.mergeDiff = review.compareCopies(state.book, res.book);
          say('Compared copy (revision ' + res.book.revision + ', ' + state.mergeDiff.relation + ').');
        } else {
          state.book = res.book;
          state.lockedSource = !!(openOpts && openOpts.locked);
          state.vaultSession = (openOpts && openOpts.locked && openOpts.vaultSession) ? openOpts.vaultSession : null;
          state.recoveryCode = '';
          state.passphrasePrompt = null;
          state.mergeIncoming = null;
          state.mergeDiff = null;
          say(res.migrated
            ? 'Upgraded legacy results file into a private class record. Confirm classes and learners below.'
            : (state.lockedSource
                ? 'Opened locked class record (revision ' + res.book.revision + ').'
                : 'Opened private class record (revision ' + res.book.revision + ').'));
        }
        render();
      } catch (err) {
        say((err && err.message) || 'Could not open this class file. Current record unchanged.');
      }
    }

    function finishLockedSave(fname, vault, created) {
      if (!created || !created.session) { say('Save cancelled. Locked record was not downgraded.'); return; }
      state.vaultSession = created.session;
      state.lockedSource = true;
      state.passphrasePrompt = null;
      var locked = review.lockRecord(state.book, vault, created.session);
      if (downloadFile(fname, locked.text) === false) {
        say('The download could not start. Your class record is still open here.');
        return;
      }
      state.pendingVerify = { name: fname, raw: locked.text, revisionId: state.book.revisionId };
      var note = 'Download requested for locked class record (' + fname + ', revision ' + state.book.revision + '). Choose Verify saved copy before clearing.';
      if (created.recoveryCode) {
        state.recoveryCode = String(created.recoveryCode);
        note += ' Copy and store the recovery code shown below.';
      }
      say(note);
      render();
    }

    function saveRecord(lockChecked) {
      var wantLock = !!lockChecked || state.lockedSource;
      var fname = 'Teacher-class-review-' + todayIso() + (wantLock ? '-locked.json' : '.json');
      if (!wantLock) {
        try {
          var plain = review.serialize(state.book);
          if (downloadFile(fname, plain) === false) {
            say('The download could not start. Your class record is still open here.');
            return;
          }
          state.pendingVerify = { name: fname, raw: plain, revisionId: state.book.revisionId };
          say('Download requested for ' + fname + ' (revision ' + state.book.revision + '). Choose Verify saved copy to confirm it reached disk.');
          render();
        } catch (err) {
          say((err && err.message) || 'Could not save the class record.');
        }
        return;
      }
      var vaultPromise = opts && typeof opts.ensureVault === 'function'
        ? opts.ensureVault()
        : Promise.resolve(root.AlloRTIVault || null);
      vaultPromise.then(function (vault) {
        if (!vault) { say('Passphrase vault is unavailable. Locked record was not downgraded.'); return; }
        if (state.vaultSession) {
          finishLockedSave(fname, vault, { session: state.vaultSession, recoveryCode: '' });
          return;
        }
        if (opts && typeof opts.askNewPassphrase === 'function') {
          return Promise.resolve(opts.askNewPassphrase()).then(function (created) {
            finishLockedSave(fname, vault, created);
          });
        }
        requestSecret(
          'lock',
          'Lock private class record with a passphrase',
          'Choose a passphrase of at least 10 characters. Keep the recovery code separately in case you forget it.',
          function (pass) {
            if (!pass || String(pass).length < 10) {
              if (state.passphrasePrompt) {
                state.passphrasePrompt.error = 'Use at least 10 characters for the passphrase.';
                render('[data-cr-pass-input]');
              }
              return Promise.resolve();
            }
            return Promise.resolve(vault.create(pass)).then(function (created) {
              finishLockedSave(fname, vault, created);
            }).catch(function (err) {
              var msg = (err && err.message) || 'Could not lock class record.';
              if (state.passphrasePrompt) {
                state.passphrasePrompt.error = msg;
                render('[data-cr-pass-input]');
              }
              say(msg);
            });
          }
        );
      }).catch(function (err) {
        say((err && err.message) || 'Could not save locked class record.');
      });
    }

    function csvCell(val) {
      var s = String(val == null ? '' : val).replace(/\r\n|\r|\n/g, ' ');
      if (/^[\s\u00A0\uFEFF]*[=+\-@|\t\r]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }

    function whyUnlinked(s) {
      if (state.book.conflicts.some(function (c) { return c.sid === s.sessionId && c.resolution === 'pending'; })) {
        return 'Conflicting copies — resolve above before linking';
      }
      var existing = state.book.links.find(function (l) { return l.sid === s.sessionId; });
      if (existing && existing.via === 'hold') return 'Held unlinked by earlier undo';
      if (s.qrShort) return 'Shortened QR summary — import full return file to auto-link';
      if (s.integrity !== 'ok') return 'File integrity unconfirmed — review before linking';
      var matchingAssign = state.book.assignments.filter(function (a) {
        return a.packetId === s.packetId && a.revision === s.packetVersion;
      });
      if (!matchingAssign.length) return 'Activity/version not registered for this class';
      return 'Student code not confirmed in the matching class';
    }

    function scopedLearnerIds() {
      if (state.exportScope !== 'class' || !state.selectedClass) return null;
      var ids = Object.create(null);
      state.book.learners.forEach(function (p) { if (p.group === state.selectedClass) ids[p.id] = true; });
      return ids;
    }

    function scopedClassLabel() {
      if (state.exportScope !== 'class' || !state.selectedClass) return 'All classes';
      var cls = state.book.classes.find(function (c) { return c.id === state.selectedClass; });
      return cls ? cls.name : 'Selected class';
    }

    function printSummary() {
      var hostEl = bodyEl.querySelector('[data-cr-print-sheet]');
      if (hostEl) hostEl.remove();
      var sheet = el(doc, 'section', 'sheet');
      sheet.setAttribute('data-cr-print-sheet', '1');
      var scopeIds = scopedLearnerIds();
      var scopeName = scopedClassLabel();
      var decisions = scopeIds ? state.book.decisions.filter(function (d) { return !!scopeIds[d.learner]; }) : state.book.decisions;
      var activeObs = state.book.observations.filter(function (n) { return !n.archived && (!scopeIds || !!scopeIds[n.learner]); });
      var learnerCount = scopeIds ? Object.keys(scopeIds).length : state.book.learners.length;
      var linkedCount = state.book.links.filter(function (l) { return !!l.learner && (!scopeIds || !!scopeIds[l.learner]); }).length;
      add(sheet,
        el(doc, 'h3', '', 'Private Class Review Summary — ' + scopeName + ' (' + todayIso() + ', revision ' + state.book.revision + ')'),
        el(doc, 'p', 'hint', 'Code names only. ' + (scopeIds ? '1 class, ' : (state.book.classes.length + ' class(es), ')) +
          learnerCount + ' student record(s), ' + linkedCount + ' linked return(s), ' +
          activeObs.length + ' teacher observation(s). ' +
          'Unconfirmed suggestions are labeled separately from teacher-confirmed decisions.')
      );
      add(sheet, el(doc, 'h4', '', 'Teacher decisions'));
      if (!decisions.length) {
        sheet.appendChild(el(doc, 'p', '', 'No decisions recorded yet.'));
      } else {
        var ul = el(doc, 'ul', '');
        decisions.forEach(function (d) {
          var p = state.book.learners.find(function (x) { return x.id === d.learner; });
          var who = p ? review.caption(state.book, p) : 'Student';
          var badge = d.status === 'confirmed' ? 'Teacher confirmed (' + d.conclusion + ')' : d.status + ' (unconfirmed suggestion)';
          var notePart = d.note ? ' — Rationale: ' + d.note : '';
          ul.appendChild(el(doc, 'li', '', d.date + ' · ' + who + ' · ' + d.subject + ' / ' + d.skill + ' · ' + badge + ': ' + d.next + notePart));
        });
        sheet.appendChild(ul);
      }
      if (activeObs.length) {
        add(sheet, el(doc, 'h4', '', 'Teacher observations'));
        var obsUl = el(doc, 'ul', '');
        activeObs.forEach(function (n) {
          var p = state.book.learners.find(function (x) { return x.id === n.learner; });
          var who = p ? review.caption(state.book, p) : 'Student';
          var notePart = n.note ? ' — Note: ' + n.note : '';
          obsUl.appendChild(el(doc, 'li', '', (n.date || 'undated') + ' · ' + who + ' · ' + n.subject + ' / ' + n.skill +
            ' · Material: ' + n.seen + ' · Help: ' + n.help + ' · Rating: ' + n.rating + notePart));
        });
        sheet.appendChild(obsUl);
      }
      bodyEl.appendChild(sheet);
      say('Prepared printable review summary (code names only, unconfirmed suggestions labeled separately).');
      var win = (doc && doc.defaultView) || root;
      if (doc && doc.body) {
        doc.body.classList.add('print-class-review');
        var cleanup = function () {
          try { doc.body.classList.remove('print-class-review'); } catch (_) {}
          if (win && typeof win.removeEventListener === 'function') {
            try { win.removeEventListener('afterprint', cleanup); } catch (_) {}
          }
        };
        if (win && typeof win.addEventListener === 'function') {
          win.addEventListener('afterprint', cleanup);
        }
        if (win && typeof win.print === 'function') {
          try { win.print(); } catch (_) {}
        }
        setTimeout(cleanup, 1000);
      } else if (win && typeof win.print === 'function') {
        try { win.print(); } catch (_) {}
      }
    }

    function exportDecisionsCsv() {
      var scopeIds = scopedLearnerIds();
      var list = scopeIds ? state.book.decisions.filter(function (d) { return !!scopeIds[d.learner]; }) : state.book.decisions;
      if (!list.length) {
        say('No teacher decisions or pending suggestions to export for ' + scopedClassLabel() + '.');
        return;
      }
      var cols = ['date', 'class', 'student_code', 'owner_status', 'subject', 'skill', 'decision_status', 'teacher_conclusion', 'next_step', 'note'];
      var lines = [cols.map(csvCell).join(',')];
      list.forEach(function (d) {
        var person = state.book.learners.find(function (p) { return p.id === d.learner; });
        var cls = person ? state.book.classes.find(function (c) { return c.id === person.group; }) : null;
        var statusLabel = d.status === 'confirmed' ? 'confirmed' : (d.status + ' (unconfirmed)');
        lines.push([
          d.date,
          cls ? cls.name : '',
          person ? person.code : '',
          person && person.retired ? 'earlier owner' : 'current',
          d.subject,
          d.skill,
          statusLabel,
          d.status === 'confirmed' ? d.conclusion : 'undecided',
          d.next,
          d.note || ''
        ].map(csvCell).join(','));
      });
      var slug = scopeIds ? ('-' + scopedClassLabel().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32)) : '';
      var name = 'Teacher-class-decisions' + slug + '-' + todayIso() + '.csv';
      var body = '\uFEFF' + lines.join('\r\n') + '\r\n';
      if (opts && typeof opts.saveFile === 'function') opts.saveFile(name, body, 'text/csv;charset=utf-8');
      else downloadFile(name, body);
      say('Exported ' + list.length + ' decision record(s) for ' + scopedClassLabel() + ' to ' + name + ' (unconfirmed suggestions labeled separately).');
    }

    function exportObservationsCsv() {
      var scopeIds = scopedLearnerIds();
      var activeObs = state.book.observations.filter(function (n) { return !n.archived && (!scopeIds || !!scopeIds[n.learner]); });
      if (!activeObs.length) {
        say('No teacher observations to export for ' + scopedClassLabel() + '.');
        return;
      }
      var cols = ['date', 'class', 'student_code', 'owner_status', 'subject', 'skill', 'session_id', 'item_index', 'material_familiarity', 'help_used', 'teacher_rating', 'note'];
      var lines = [cols.map(csvCell).join(',')];
      activeObs.forEach(function (n) {
        var person = state.book.learners.find(function (p) { return p.id === n.learner; });
        var cls = person ? state.book.classes.find(function (c) { return c.id === person.group; }) : null;
        lines.push([
          n.date || '',
          cls ? cls.name : '',
          person ? person.code : '',
          person && person.retired ? 'earlier owner' : 'current',
          n.subject,
          n.skill,
          n.sid,
          n.index,
          n.seen,
          n.help,
          n.rating,
          n.note || ''
        ].map(csvCell).join(','));
      });
      var slug = scopeIds ? ('-' + scopedClassLabel().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32)) : '';
      var name = 'Teacher-class-observations' + slug + '-' + todayIso() + '.csv';
      var body = '\uFEFF' + lines.join('\r\n') + '\r\n';
      if (opts && typeof opts.saveFile === 'function') opts.saveFile(name, body, 'text/csv;charset=utf-8');
      else downloadFile(name, body);
      say('Exported ' + activeObs.length + ' teacher observation(s) for ' + scopedClassLabel() + ' to ' + name + '.');
    }

    function renderToolbar(parent) {
      var box = el(doc, 'div', 'take-row');
      var syncBtn = el(doc, 'button', 'btn btn-small btn-primary', 'Sync loaded returns');
      syncBtn.type = 'button';
      syncBtn.setAttribute('data-cr-action', 'sync');
      syncBtn.addEventListener('click', function () {
        var sessions = currentSessions();
        if (!sessions.length) { say('Load student results on this page first, then sync them into your class record.'); return; }
        try {
          var counts = review.addResults(state.book, sessions);
          say('Synced returns: ' + counts.added + ' added, ' + counts.fuller + ' upgraded to full text, ' +
            counts.duplicate + ' duplicates skipped, ' + counts.conflict + ' conflicts held, ' + counts.linked + ' auto-linked.');
          render();
        } catch (err) {
          say((err && err.message) || 'Could not sync loaded returns.');
        }
      });

      var openBtn = el(doc, 'button', 'btn btn-small', 'Open class record');
      openBtn.type = 'button';
      var openInput = el(doc, 'input', '');
      openInput.type = 'file';
      openInput.accept = '.json,application/json';
      openInput.hidden = true;
      openInput.setAttribute('aria-label', 'Open private class record');
      openInput.setAttribute('data-cr-file', 'open');
      openBtn.addEventListener('click', function () { openInput.click(); });
      openInput.addEventListener('change', function () {
        var f = openInput.files && openInput.files[0];
        openInput.value = '';
        readPickedFile(f, function (txt) { openFileText(txt, false); });
      });

      var mergeBtn = el(doc, 'button', 'btn btn-small', 'Compare / merge copy');
      mergeBtn.type = 'button';
      var mergeInput = el(doc, 'input', '');
      mergeInput.type = 'file';
      mergeInput.accept = '.json,application/json';
      mergeInput.hidden = true;
      mergeInput.setAttribute('aria-label', 'Compare another private class record');
      mergeInput.setAttribute('data-cr-file', 'merge');
      mergeBtn.addEventListener('click', function () { mergeInput.click(); });
      mergeInput.addEventListener('change', function () {
        var f = mergeInput.files && mergeInput.files[0];
        mergeInput.value = '';
        readPickedFile(f, function (txt) { openFileText(txt, true); });
      });

      var lockWrap = el(doc, 'label', 'radio');
      var lockCheck = el(doc, 'input', '');
      lockCheck.type = 'checkbox';
      lockCheck.checked = state.lockedSource;
      lockCheck.disabled = state.lockedSource;
      lockCheck.setAttribute('data-cr-lock', '1');
      add(lockWrap, lockCheck, el(doc, 'span', '', state.lockedSource ? 'Locked record (passphrase required)' : 'Lock with passphrase'));

      var saveBtn = el(doc, 'button', 'btn btn-small', 'Save class record');
      saveBtn.type = 'button';
      saveBtn.setAttribute('data-cr-action', 'save');
      saveBtn.addEventListener('click', function () { saveRecord(lockCheck.checked); });

      var csvBtn = el(doc, 'button', 'btn btn-small', 'Export decisions (CSV)');
      csvBtn.type = 'button';
      csvBtn.setAttribute('data-cr-action', 'export-csv');
      csvBtn.addEventListener('click', exportDecisionsCsv);

      var obsCsvBtn = el(doc, 'button', 'btn btn-small', 'Export observations (CSV)');
      obsCsvBtn.type = 'button';
      obsCsvBtn.setAttribute('data-cr-action', 'export-obs-csv');
      obsCsvBtn.addEventListener('click', exportObservationsCsv);

      var printBtn = el(doc, 'button', 'btn btn-small', 'Print review summary');
      printBtn.type = 'button';
      printBtn.setAttribute('data-cr-action', 'print-summary');
      printBtn.addEventListener('click', printSummary);

      add(box, syncBtn, openBtn, openInput, mergeBtn, mergeInput, saveBtn);
      if (state.book.classes.length > 1) {
        var scopeSel = el(doc, 'select', '');
        scopeSel.setAttribute('aria-label', 'Export and print scope');
        scopeSel.setAttribute('data-cr-export-scope', '1');
        var curCls = state.book.classes.find(function (c) { return c.id === state.selectedClass; });
        scopeSel.appendChild(option(doc, 'all', 'Export/Print: All classes', state.exportScope !== 'class'));
        scopeSel.appendChild(option(doc, 'class', 'Export/Print: ' + (curCls ? curCls.name : 'Selected class'), state.exportScope === 'class'));
        scopeSel.addEventListener('change', function () { state.exportScope = scopeSel.value; });
        box.appendChild(scopeSel);
      }
      add(box, csvBtn, obsCsvBtn, printBtn);

      if (state.pendingVerify) {
        var verBtn = el(doc, 'button', 'btn btn-small', 'Verify saved copy');
        verBtn.type = 'button';
        verBtn.setAttribute('data-cr-action', 'verify-save');
        var verInput = el(doc, 'input', '');
        verInput.type = 'file';
        verInput.accept = '.json,application/json';
        verInput.hidden = true;
        verInput.setAttribute('aria-label', 'Verify downloaded class record');
        verInput.setAttribute('data-cr-file', 'verify');
        verBtn.addEventListener('click', function () { verInput.click(); });
        verInput.addEventListener('change', function () {
          var f = verInput.files && verInput.files[0];
          verInput.value = '';
          readPickedFile(f, function (txt) {
            if (!state.pendingVerify) return;
            if (txt !== state.pendingVerify.raw) {
              say('That file does not match the latest saved copy (it may be an older or different file). Current edits are unchanged.');
              return;
            }
            if (state.book.revisionId !== state.pendingVerify.revisionId) {
              say('That file matches your earlier download, but you have newer unsaved edits on screen. Save again before clearing.');
              return;
            }
            state.verifiedRevisionId = state.book.revisionId;
            state.pendingVerify = null;
            say('Verified saved copy (revision ' + state.book.revision + ' matches exact bytes).');
            render();
          });
        });
        add(box, verBtn, verInput);
      }

      add(box, lockWrap);
      var saveState = state.verifiedRevisionId === state.book.revisionId
        ? ' · Verified saved copy'
        : (state.pendingVerify ? ' · Download pending verification' : (state.book.revision > 1 ? ' · Unsaved changes' : ''));
      var bytesNow = typeof review.estimateBytes === 'function' ? review.estimateBytes(state.book) : 0;
      var sizeMb = (bytesNow / (1024 * 1024)).toFixed(2);
      var sizeNote = ' · Size: ' + sizeMb + ' / 16 MiB' + (bytesNow > review.LIMIT * 0.8 ? ' (nearing limit — split a class into its own file)' : '');
      var meta = el(doc, 'p', 'hint',
        'Revision ' + state.book.revision + ' · ' + state.book.classes.length + ' classes · ' +
        state.book.learners.length + ' students · ' + state.book.results.sessions.length + ' returns · ' +
        state.book.decisions.length + ' teacher decisions' + sizeNote + saveState + '.');
      add(parent, box, meta);
    }

    function renderMergePanel(parent) {
      if (!state.mergeDiff || !state.mergeIncoming) return;
      var diff = state.mergeDiff;
      var sec = el(doc, 'section', 'sheet');
      sec.setAttribute('data-cr-merge', '1');
      add(sec, el(doc, 'h3', '', 'Compare offline copies (' + diff.relation + ')'));
      add(sec, el(doc, 'p', 'hint',
        'Current: rev ' + diff.current.revision + ' (' + diff.current.returns + ' returns) · ' +
        'Incoming: rev ' + diff.incoming.revision + ' (' + diff.incoming.returns + ' returns). ' +
        'New returns: ' + diff.newReturns.length + ', new decisions: ' + diff.newDecisions.length + '. ' +
        'Both original files stay unchanged; merging creates a new copy.'));

      if (diff.classNameConflicts && diff.classNameConflicts.length) {
        diff.classNameConflicts.forEach(function (c) {
          var wrap = el(doc, 'div', 'take-row');
          var cWarn = el(doc, 'p', '', 'Class name collision: both copies created a separate class named ' + c.name + '.');
          cWarn.setAttribute('role', 'alert');
          cWarn.setAttribute('data-cr-merge-blocker', 'class-name');
          var fixBtn = el(doc, 'button', 'btn btn-small', 'Rename mine to "' + c.name + ' (local)" & re-compare');
          fixBtn.type = 'button';
          fixBtn.setAttribute('data-cr-action', 'resolve-class-collision');
          fixBtn.addEventListener('click', function () {
            try {
              var suffix = ' (local)';
              var candidate = c.name.slice(0, 60 - suffix.length) + suffix;
              review.renameClass(state.book, c.currentId, candidate);
              state.mergeDiff = review.compareCopies(state.book, state.mergeIncoming);
              say('Renamed your class to ' + candidate + ' and refreshed comparison.');
              render('[data-cr-action="apply-merge"]');
            } catch (err) {
              say((err && err.message) || 'Could not rename class automatically. Rename it in section 1.');
            }
          });
          add(wrap, cWarn, fixBtn);
          sec.appendChild(wrap);
        });
      }
      if (diff.learnerCodeConflicts && diff.learnerCodeConflicts.length) {
        var lWarn = el(doc, 'p', '', 'Student code collision: both copies created a separate student for ' +
          diff.learnerCodeConflicts.map(function (l) { return l.code; }).join(', ') + '. Resolve before merging.');
        lWarn.setAttribute('role', 'alert');
        lWarn.setAttribute('data-cr-merge-blocker', 'learner-code');
        sec.appendChild(lWarn);
      }

      var picks = { links: Object.create(null), observations: Object.create(null), decisions: Object.create(null) };

      function addPickGroup(title, list, bucket, keyFn, curTextFn, incTextFn) {
        if (!list.length) return;
        add(sec, el(doc, 'h4', '', title + ' (' + list.length + ')'));
        list.forEach(function (c, idx) {
          var key = keyFn(c);
          var fs = el(doc, 'fieldset', '');
          add(fs, el(doc, 'legend', '', 'Conflict ' + (idx + 1)));
          var name = 'cr-merge-' + bucket + '-' + idx;
          var r1 = el(doc, 'input', ''); r1.type = 'radio'; r1.name = name; r1.value = 'current';
          r1.addEventListener('change', function () { picks[bucket][key] = 'current'; });
          var r2 = el(doc, 'input', ''); r2.type = 'radio'; r2.name = name; r2.value = 'incoming';
          r2.addEventListener('change', function () { picks[bucket][key] = 'incoming'; });
          var l1 = el(doc, 'label', 'radio'); add(l1, r1, el(doc, 'span', '', 'Keep current: ' + curTextFn(c)));
          var l2 = el(doc, 'label', 'radio'); add(l2, r2, el(doc, 'span', '', 'Use incoming: ' + incTextFn(c)));
          add(fs, l1, l2);
          sec.appendChild(fs);
        });
      }

      addPickGroup('Conflicting learner links', diff.linkConflicts, 'links',
        function (c) { return c.sid; },
        function (c) { return c.current.learner || 'unlinked'; },
        function (c) { return c.incoming.learner || 'unlinked'; });
      addPickGroup('Conflicting observations', diff.obsConflicts, 'observations',
        function (c) { return c.key; },
        function (c) { return c.current.seen + ' / ' + c.current.help + ' / ' + c.current.rating; },
        function (c) { return c.incoming.seen + ' / ' + c.incoming.help + ' / ' + c.incoming.rating; });
      addPickGroup('Conflicting teaching decisions', diff.decisionConflicts, 'decisions',
        function (c) { return c.key; },
        function (c) { return c.current.status + ' (' + c.current.conclusion + '): ' + c.current.next; },
        function (c) { return c.incoming.status + ' (' + c.incoming.conclusion + '): ' + c.incoming.next; });

      var row = el(doc, 'div', 'take-row');
      var applyBtn = el(doc, 'button', 'btn btn-small btn-primary', 'Create merged copy');
      applyBtn.type = 'button';
      applyBtn.setAttribute('data-cr-action', 'apply-merge');
      applyBtn.addEventListener('click', function () {
        try {
          state.book = review.mergeCopies(state.book, state.mergeIncoming, picks);
          state.mergeIncoming = null;
          state.mergeDiff = null;
          say('Created merged copy (revision ' + state.book.revision + '). Save the new class record to keep it.');
          render();
        } catch (err) {
          say((err && err.message) || 'Choose how to resolve each conflict before merging.');
        }
      });
      var cancelBtn = el(doc, 'button', 'btn btn-small btn-text', 'Cancel compare');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', function () {
        state.mergeIncoming = null;
        state.mergeDiff = null;
        say('Comparison closed. Both copies remain unchanged.');
        render();
      });
      add(row, applyBtn, cancelBtn);
      sec.appendChild(row);
      parent.appendChild(sec);
    }

    function renderRoster(parent) {
      var sec = el(doc, 'section', '');
      var h = el(doc, 'h3', '', '1. Classes and confirmed students');
      h.id = 'cr-sec-roster';
      sec.setAttribute('aria-labelledby', h.id);
      sec.appendChild(h);
      var classRow = el(doc, 'div', 'take-row');
      var classInput = el(doc, 'input', '');
      classInput.type = 'text';
      classInput.placeholder = 'Class label (e.g., Room 101)';
      classInput.setAttribute('aria-label', 'New class label');
      classInput.setAttribute('data-cr-input', 'class-name');
      var addClassBtn = el(doc, 'button', 'btn btn-small', 'Add class');
      addClassBtn.type = 'button';
      addClassBtn.setAttribute('data-cr-action', 'add-class');
      addClassBtn.addEventListener('click', function () {
        try {
          var cls = review.addClass(state.book, classInput.value);
          state.selectedClass = cls.id;
          say('Added class ' + cls.name + '.');
          render('[data-cr-input="learner-code"]');
        } catch (err) {
          say((err && err.message) || 'Could not add class.');
        }
      });
      add(classRow, classInput, addClassBtn);
      sec.appendChild(classRow);

      if (state.book.classes.length) {
        if (!state.selectedClass || !state.book.classes.some(function (c) { return c.id === state.selectedClass; })) {
          state.selectedClass = state.book.classes[0].id;
        }
        var learnerRow = el(doc, 'div', 'take-row');
        var classSel = el(doc, 'select', '');
        classSel.setAttribute('aria-label', 'Select class');
        state.book.classes.forEach(function (c) { classSel.appendChild(option(doc, c.id, c.name, c.id === state.selectedClass)); });
        classSel.addEventListener('change', function () { state.selectedClass = classSel.value; render(); });

        var codeInput = el(doc, 'input', '');
        codeInput.type = 'text';
        codeInput.placeholder = 'Student code (no names)';
        codeInput.setAttribute('aria-label', 'Confirm student code');
        codeInput.setAttribute('data-cr-input', 'learner-code');

        var confirmBtn = el(doc, 'button', 'btn btn-small', 'Confirm student');
        confirmBtn.type = 'button';
        confirmBtn.setAttribute('data-cr-action', 'confirm-learner');
        confirmBtn.addEventListener('click', function () {
          try {
            var person = review.confirmLearner(state.book, classSel.value, codeInput.value);
            state.selectedLearner = person.id;
            say('Confirmed student ' + review.caption(state.book, person) + '.');
            render('[data-cr-input="learner-code"]');
          } catch (err) {
            say((err && err.message) || 'Could not confirm student.');
          }
        });
        add(learnerRow, classSel, codeInput, confirmBtn);
        sec.appendChild(learnerRow);

        var classManageRow = el(doc, 'div', 'take-row');
        var renameIn = el(doc, 'input', '');
        renameIn.type = 'text';
        var selectedCls = state.book.classes.find(function (c) { return c.id === state.selectedClass; });
        renameIn.value = selectedCls ? selectedCls.name : '';
        renameIn.setAttribute('aria-label', 'Rename selected class');
        renameIn.setAttribute('data-cr-input', 'rename-class');
        var renameBtn = el(doc, 'button', 'btn btn-small', 'Rename class');
        renameBtn.type = 'button';
        renameBtn.setAttribute('data-cr-action', 'rename-class');
        renameBtn.addEventListener('click', function () {
          try {
            var updated = review.renameClass(state.book, state.selectedClass, renameIn.value);
            say('Renamed class to ' + updated.name + '.');
            render();
          } catch (err) {
            say((err && err.message) || 'Could not rename class.');
          }
        });
        var splitBtn = el(doc, 'button', 'btn btn-small', 'Split class to new file');
        splitBtn.type = 'button';
        splitBtn.setAttribute('data-cr-action', 'split-class');
        splitBtn.addEventListener('click', function () {
          try {
            var sub = review.extractClass(state.book, state.selectedClass);
            var safeName = (selectedCls ? selectedCls.name : 'class').replace(/[^a-z0-9_-]+/gi, '-').slice(0, 40) || 'class';
            var fname = 'Teacher-class-' + safeName + '-' + todayIso() + '.json';
            var serialized = review.serialize(sub);
            downloadFile(fname, serialized);
            say('Exported standalone class file ' + fname + ' (' + sub.learners.length + ' students, ' + sub.results.sessions.length + ' linked returns). Original multi-class record is unchanged.');
          } catch (err) {
            say((err && err.message) || 'Could not split this class.');
          }
        });
        add(classManageRow, renameIn, renameBtn, splitBtn);
        var hasStudentsInClass = state.book.learners.some(function (p) { return p.group === state.selectedClass; });
        if (!hasStudentsInClass && typeof review.removeEmptyClass === 'function') {
          var removeBtn = el(doc, 'button', 'btn btn-small btn-text', 'Remove empty class');
          removeBtn.type = 'button';
          removeBtn.setAttribute('data-cr-action', 'remove-empty-class');
          removeBtn.addEventListener('click', function () {
            try {
              var removed = review.removeEmptyClass(state.book, state.selectedClass);
              state.selectedClass = state.book.classes.length ? state.book.classes[0].id : '';
              say('Removed empty class ' + removed.name + '.');
              render('[data-cr-input="class-name"]');
            } catch (err) {
              say((err && err.message) || 'Could not remove class.');
            }
          });
          classManageRow.appendChild(removeBtn);
        }
        sec.appendChild(classManageRow);

        var classStudents = state.book.learners.filter(function (p) { return p.group === state.selectedClass; });
        if (classStudents.length) {
          var rosterList = el(doc, 'ul', '');
          rosterList.setAttribute('data-cr-roster', '1');
          classStudents.forEach(function (p) {
            var li = el(doc, 'li', '');
            add(li, el(doc, 'span', '', review.caption(state.book, p) + ' '));
            if (!p.retired) {
              var reassignBtn = el(doc, 'button', 'btn btn-small btn-text', 'Reassign code');
              reassignBtn.type = 'button';
              reassignBtn.setAttribute('data-cr-reassign', p.id);
              reassignBtn.addEventListener('click', function () {
                try {
                  var fresh = review.confirmLearner(state.book, p.group, p.code, p.id);
                  state.selectedLearner = fresh.id;
                  say('Reassigned ' + p.code + ' to a new student. Earlier owner history was preserved.');
                  render();
                } catch (err) {
                  say((err && err.message) || 'Could not reassign code.');
                }
              });
              li.appendChild(reassignBtn);
            }
            rosterList.appendChild(li);
          });
          sec.appendChild(rosterList);
        }

        var assignRow = el(doc, 'div', 'take-row');
        var regBtn = el(doc, 'button', 'btn btn-small', 'Register class checklist (.json)');
        regBtn.type = 'button';
        var regInput = el(doc, 'input', '');
        regInput.type = 'file';
        regInput.accept = '.json,application/json';
        regInput.hidden = true;
        regInput.setAttribute('aria-label', 'Register Packets Class checklist');
        regInput.setAttribute('data-cr-file', 'checklist');
        regBtn.addEventListener('click', function () { regInput.click(); });
        regInput.addEventListener('change', function () {
          var f = regInput.files && regInput.files[0];
          regInput.value = '';
          readPickedFile(f, function (txt) {
            try {
              var parsed = JSON.parse(txt, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
              var rows = review.fromChecklist(parsed, state.book, state.selectedClass);
              var confirmedRows = rows.filter(function (r) { return !!r.learner; });
              if (!confirmedRows.length) {
                say('Confirm the matching student codes in this class first, then register the checklist again.');
                return;
              }
              var res = review.register(state.book, confirmedRows);
              say('Registered ' + res.assignments + ' assignment(s) and auto-linked ' + res.linked + ' return(s).');
              render();
            } catch (err) {
              say((err && err.message) || 'Could not register that class checklist.');
            }
          });
        });
        var actBtn = el(doc, 'button', 'btn btn-small', 'Register activity file (.html)');
        actBtn.type = 'button';
        var actInput = el(doc, 'input', '');
        actInput.type = 'file';
        actInput.accept = '.html,text/html';
        actInput.hidden = true;
        actInput.setAttribute('aria-label', 'Register offline activity HTML file');
        actInput.setAttribute('data-cr-file', 'activity');
        actBtn.addEventListener('click', function () { actInput.click(); });
        actInput.addEventListener('change', function () {
          var f = actInput.files && actInput.files[0];
          actInput.value = '';
          if (!f) return;
          var activeInClass = state.book.learners.filter(function (p) { return p.group === state.selectedClass && !p.retired; });
          if (!activeInClass.length) {
            say('Confirm at least one student in this class before registering an activity file.');
            return;
          }
          var verifierPromise = opts && typeof opts.ensureVerifier === 'function'
            ? opts.ensureVerifier()
            : Promise.resolve(root.AlloPacketVerify || null);
          readPickedFile(f, function (txt) {
            verifierPromise.then(function (verifier) {
              if (!verifier) { say('File checker is unavailable in this tab.'); return; }
              var meta = review.fromActivity(txt, verifier);
              var rows = activeInClass.map(function (p) {
                return { learner: p.id, code: p.code, packetId: meta.packetId, revision: meta.revision, focus: meta.focus, total: meta.total };
              });
              var res = review.register(state.book, rows);
              say('Registered activity for ' + res.assignments + ' student(s) and auto-linked ' + res.linked + ' return(s).');
              render();
            }).catch(function (err) {
              say((err && err.message) || 'Could not register that activity file.');
            });
          });
        });
        add(assignRow, regBtn, regInput, actBtn, actInput);
        sec.appendChild(assignRow);
      }
      parent.appendChild(sec);
    }

    function renderLinksAndConflicts(parent) {
      var sec = el(doc, 'section', '');
      var h = el(doc, 'h3', '', '2. Connect returns and resolve conflicts');
      h.id = 'cr-sec-links';
      sec.setAttribute('aria-labelledby', h.id);
      sec.appendChild(h);
      var pendingConflicts = state.book.conflicts.filter(function (c) { return c.resolution === 'pending'; });
      if (pendingConflicts.length) {
        var summaryOfSession = function (sess) {
          if (!sess || !Array.isArray(sess.items)) return '(empty)';
          return sess.items.map(function (it, idx) {
            var resp = Array.isArray(it.responses) && it.responses.length ? it.responses.join(' / ') : '(no response)';
            return (idx + 1) + '. ' + (it.word || it.activity || 'Item') + ': ' + resp;
          }).join('\n');
        };
        pendingConflicts.forEach(function (c) {
          var first = state.book.results.sessions.find(function (s) { return s.sessionId === c.sid; });
          var card = el(doc, 'div', 'sheet');
          card.setAttribute('data-cr-conflict-diff', c.id);
          add(card, el(doc, 'p', '', 'Conflicting copies for attempt ' + c.sid + ' (' + (first ? first.learner : '') + '):'));
          var diffGrid = el(doc, 'div', 'take-row');
          var leftBox = el(doc, 'div', 'sheet');
          add(leftBox, el(doc, 'strong', '', 'Current copy'), el(doc, 'p', '', summaryOfSession(first)));
          var rightBox = el(doc, 'div', 'sheet');
          add(rightBox, el(doc, 'strong', '', 'Incoming copy'), el(doc, 'p', '', summaryOfSession(c.other)));
          add(diffGrid, leftBox, rightBox);
          card.appendChild(diffGrid);
          var row = el(doc, 'div', 'take-row');
          var keepBtn = el(doc, 'button', 'btn btn-small', 'Keep current copy');
          keepBtn.type = 'button';
          keepBtn.addEventListener('click', function () {
            review.selectCopy(state.book, c.id, false);
            say('Kept current copy for ' + c.sid + '.');
            render();
          });
          var useBtn = el(doc, 'button', 'btn btn-small', 'Use incoming copy');
          useBtn.type = 'button';
          useBtn.addEventListener('click', function () {
            review.selectCopy(state.book, c.id, true);
            say('Switched to incoming copy for ' + c.sid + '. Link the learner again after review.');
            render();
          });
          add(row, keepBtn, useBtn);
          card.appendChild(row);
          sec.appendChild(card);
        });
      }

      if (!state.book.results.sessions.length) {
        sec.appendChild(el(doc, 'p', 'hint', 'No returns in this class record yet. Use Sync loaded returns above.'));
      } else {
        var unlinkedCount = state.book.results.sessions.filter(function (s) {
          var l = state.book.links.find(function (x) { return x.sid === s.sessionId; });
          return !(l && l.learner);
        }).length;
        var filterRow = el(doc, 'div', 'take-row');
        var filterSel = el(doc, 'select', '');
        filterSel.setAttribute('aria-label', 'Filter returns');
        filterSel.setAttribute('data-cr-filter', 'returns');
        filterSel.appendChild(option(doc, 'all', 'All returns (' + state.book.results.sessions.length + ')', state.returnFilter === 'all'));
        filterSel.appendChild(option(doc, 'unlinked', 'Unlinked only (' + unlinkedCount + ')', state.returnFilter === 'unlinked'));
        filterSel.appendChild(option(doc, 'linked', 'Linked only (' + (state.book.results.sessions.length - unlinkedCount) + ')', state.returnFilter === 'linked'));
        filterSel.addEventListener('change', function () { state.returnFilter = filterSel.value; render(); });
        filterRow.appendChild(filterSel);

        var searchIn = el(doc, 'input', '');
        searchIn.type = 'search';
        searchIn.value = state.returnSearch;
        searchIn.placeholder = 'Filter by student code or date';
        searchIn.setAttribute('aria-label', 'Filter returns by student code or date');
        searchIn.setAttribute('data-cr-filter', 'search');
        searchIn.addEventListener('input', function () {
          state.returnSearch = String(searchIn.value || '');
          render('[data-cr-filter="search"]');
          var cur = bodyEl.querySelector('[data-cr-filter="search"]');
          if (cur && typeof cur.setSelectionRange === 'function') {
            var len = cur.value.length;
            try { cur.setSelectionRange(len, len); } catch (_) {}
          }
        });
        filterRow.appendChild(searchIn);

        var batchCandidates = state.book.results.sessions.map(function (s) {
          var existing = state.book.links.find(function (x) { return x.sid === s.sessionId; });
          if (existing) return null; // already linked OR held by earlier undo
          if (s.qrShort || state.book.conflicts.some(function (c) { return c.sid === s.sessionId && c.resolution === 'pending'; })) return null;
          var hits = state.book.learners.filter(function (p) { return !p.retired && p.code === s.learner; });
          return hits.length === 1 ? { session: s, student: hits[0] } : null;
        }).filter(Boolean);

        if (batchCandidates.length) {
          var reviewBatchBtn = el(doc, 'button', 'btn btn-small', 'Review ' + batchCandidates.length + ' unique label match(es)');
          reviewBatchBtn.type = 'button';
          reviewBatchBtn.setAttribute('data-cr-action', 'review-batch');
          reviewBatchBtn.addEventListener('click', function () {
            state.showBatchMatches = !state.showBatchMatches;
            render();
          });
          filterRow.appendChild(reviewBatchBtn);
        }
        sec.appendChild(filterRow);

        if (state.showBatchMatches && batchCandidates.length) {
          var bCard = el(doc, 'div', 'sheet');
          bCard.setAttribute('data-cr-batch-preview', '1');
          add(bCard, el(doc, 'p', '', 'These unlinked returns match one unique active student code (no conflicts, no prior undo-hold). Confirm to link them:'));
          var bList = el(doc, 'ul', '');
          batchCandidates.forEach(function (pair) {
            bList.appendChild(el(doc, 'li', '', pair.session.sessionId + ' (' + pair.session.date + ') -> ' + review.caption(state.book, pair.student)));
          });
          bCard.appendChild(bList);
          var bRow = el(doc, 'div', 'take-row');
          var confirmBatchBtn = el(doc, 'button', 'btn btn-small btn-primary', 'Confirm these ' + batchCandidates.length + ' link(s)');
          confirmBatchBtn.type = 'button';
          confirmBatchBtn.setAttribute('data-cr-action', 'confirm-batch-links');
          confirmBatchBtn.addEventListener('click', function () {
            var linkedNow = 0;
            batchCandidates.forEach(function (pair) {
              try { review.link(state.book, pair.session.sessionId, pair.student.id); linkedNow++; } catch (_) {}
            });
            state.showBatchMatches = false;
            say('Confirmed ' + linkedNow + ' student link(s).');
            render();
          });
          var cancelBatchBtn = el(doc, 'button', 'btn btn-small btn-text', 'Cancel');
          cancelBatchBtn.type = 'button';
          cancelBatchBtn.addEventListener('click', function () { state.showBatchMatches = false; render(); });
          add(bRow, confirmBatchBtn, cancelBatchBtn);
          bCard.appendChild(bRow);
          sec.appendChild(bCard);
        }

        var query = String(state.returnSearch || '').trim().toLowerCase();
        var visibleSessions = state.book.results.sessions.filter(function (s) {
          var l = state.book.links.find(function (x) { return x.sid === s.sessionId; });
          var isLinked = !!(l && l.learner);
          if (state.returnFilter === 'unlinked' && isLinked) return false;
          if (state.returnFilter === 'linked' && !isLinked) return false;
          if (query) {
            var ownerObj = isLinked ? state.book.learners.find(function (p) { return p.id === l.learner; }) : null;
            var hay = [s.learner || '', s.date || '', ownerObj ? review.caption(state.book, ownerObj) : ''].join(' ').toLowerCase();
            if (hay.indexOf(query) < 0) return false;
          }
          return true;
        });
        var list = el(doc, 'ul', '');
        list.setAttribute('data-cr-return-list', '1');
        if (!visibleSessions.length) {
          var emptyRow = el(doc, 'div', 'take-row');
          var resetFilterBtn = el(doc, 'button', 'btn btn-small btn-text', 'Show all returns');
          resetFilterBtn.type = 'button';
          resetFilterBtn.setAttribute('data-cr-action', 'reset-filter');
          resetFilterBtn.addEventListener('click', function () { state.returnFilter = 'all'; state.returnSearch = ''; render(); });
          add(emptyRow, el(doc, 'span', 'hint', 'No returns match this filter.'), resetFilterBtn);
          sec.appendChild(emptyRow);
        }
        visibleSessions.forEach(function (s) {
          var li = el(doc, 'li', '');
          var link = state.book.links.find(function (l) { return l.sid === s.sessionId; });
          var owner = link && link.learner ? state.book.learners.find(function (p) { return p.id === link.learner; }) : null;
          add(li, el(doc, 'span', '', (s.learner || 'Unnamed') + ' · ' + (s.date || 'undated') + ' · ' + s.items.length + ' items '));
          if (owner) {
            add(li, el(doc, 'strong', '', 'Linked: ' + review.caption(state.book, owner) + ' '));
            var undoBtn = el(doc, 'button', 'btn btn-small btn-text', 'Undo link');
            undoBtn.type = 'button';
            undoBtn.setAttribute('data-cr-unlink', s.sessionId);
            undoBtn.addEventListener('click', function () {
              review.link(state.book, s.sessionId, '');
              say('Unlinked ' + s.sessionId + '. It will stay unlinked until you link it again.');
              render('[data-cr-link="' + s.sessionId + '"]');
            });
            li.appendChild(undoBtn);
          } else if (state.book.learners.length) {
            var sel = el(doc, 'select', '');
            sel.setAttribute('aria-label', 'Choose learner for ' + s.sessionId);
            state.book.learners.forEach(function (p) { sel.appendChild(option(doc, p.id, review.caption(state.book, p), p.id === state.selectedLearner)); });
            var linkBtn = el(doc, 'button', 'btn btn-small', 'Link');
            linkBtn.type = 'button';
            linkBtn.setAttribute('data-cr-link', s.sessionId);
            linkBtn.addEventListener('click', function () {
              try {
                review.link(state.book, s.sessionId, sel.value);
                state.selectedLearner = sel.value;
                say('Linked return ' + s.sessionId + '.');
                render('[data-cr-unlink="' + s.sessionId + '"]');
              } catch (err) {
                say((err && err.message) || 'Could not link return.');
              }
            });
            add(li, sel, linkBtn);
            li.appendChild(el(doc, 'span', 'hint', ' — ' + whyUnlinked(s)));
          } else {
            li.appendChild(el(doc, 'span', 'hint', '(Confirm a student above to link — ' + whyUnlinked(s) + ')'));
          }
          list.appendChild(li);
        });
        sec.appendChild(list);
      }
      parent.appendChild(sec);
    }

    function renderEvidenceAndDecisions(parent) {
      var sec = el(doc, 'section', '');
      var h = el(doc, 'h3', '', '3. Reading & math evidence and teacher decisions');
      h.id = 'cr-sec-evidence';
      sec.setAttribute('aria-labelledby', h.id);
      sec.appendChild(h);
      var confirmedDecCount = state.book.decisions.filter(function (d) { return d.status === 'confirmed'; }).length;
      var pendingDecCount = state.book.decisions.length - confirmedDecCount;
      var linkedCount = state.book.links.filter(function (l) { return !!l.learner; }).length;
      var openConflicts = state.book.conflicts.filter(function (c) { return c.resolution === 'pending'; }).length;
      var strip = el(doc, 'p', 'hint',
        'Summary: ' + linkedCount + ' linked return(s) · ' + openConflicts + ' open conflict(s) · ' +
        confirmedDecCount + ' teacher-confirmed decision(s) · ' + pendingDecCount + ' unconfirmed suggestion(s).');
      strip.setAttribute('data-cr-summary-strip', '1');
      sec.appendChild(strip);
      if (!state.book.learners.length) {
        sec.appendChild(el(doc, 'p', 'hint', 'Confirm a student and link returns to compare reading and math evidence.'));
        parent.appendChild(sec);
        return;
      }
      if (!state.selectedLearner || !state.book.learners.some(function (p) { return p.id === state.selectedLearner; })) {
        state.selectedLearner = state.book.learners[0].id;
      }
      var skills = skillsFor(state.selectedLearner, state.selectedSubject);
      if (skills.length && skills.indexOf(state.selectedSkill) < 0) state.selectedSkill = skills[0];
      if (!skills.length) state.selectedSkill = '';

      var pickRow = el(doc, 'div', 'take-row');
      var learnerSel = el(doc, 'select', '');
      learnerSel.setAttribute('aria-label', 'Review learner');
      learnerSel.setAttribute('data-cr-select', 'learner');
      state.book.learners.forEach(function (p) {
        var todo = unreviewedForLearner(p.id);
        var label = review.caption(state.book, p) + (todo > 0 ? (' (' + todo + ' to review)') : '');
        learnerSel.appendChild(option(doc, p.id, label, p.id === state.selectedLearner));
      });
      learnerSel.addEventListener('change', function () { state.selectedLearner = learnerSel.value; render(); });

      var subjSel = el(doc, 'select', '');
      subjSel.setAttribute('aria-label', 'Review subject');
      subjSel.setAttribute('data-cr-select', 'subject');
      subjSel.appendChild(option(doc, 'reading', 'Reading', state.selectedSubject === 'reading'));
      subjSel.appendChild(option(doc, 'math', 'Math', state.selectedSubject === 'math'));
      subjSel.addEventListener('change', function () { state.selectedSubject = subjSel.value; state.selectedSkill = ''; render(); });

      var skillSel = el(doc, 'select', '');
      skillSel.setAttribute('aria-label', 'Review skill');
      skillSel.setAttribute('data-cr-select', 'skill');
      if (!skills.length) skillSel.appendChild(option(doc, '', 'No linked skills yet', true));
      skills.forEach(function (sk) {
        var skRows = review.evidence(state.book, state.selectedLearner, state.selectedSubject, sk);
        var skTodo = skRows.filter(function (r) { return r.missing && r.missing.indexOf('teacher review') >= 0; }).length;
        skillSel.appendChild(option(doc, sk, sk + (skTodo > 0 ? (' (' + skTodo + ' to review)') : ''), sk === state.selectedSkill));
      });
      skillSel.addEventListener('change', function () { state.selectedSkill = skillSel.value; render(); });

      add(pickRow, learnerSel, subjSel, skillSel);
      sec.appendChild(pickRow);

      var rec = review.recommend(state.book, state.selectedLearner, state.selectedSubject, state.selectedSkill);
      var summary = el(doc, 'div', 'sheet');
      summary.setAttribute('data-cr-recommendation', '1');
      add(summary, el(doc, 'p', '', rec.explanation));
      add(summary, el(doc, 'p', 'hint', 'Suggested next step: ' + rec.next));
      if (rec.rows.length >= 2) {
        var firstRow = rec.rows[0];
        var lastRow = rec.rows[rec.rows.length - 1];
        var describeAttempt = function (r) {
          var status = r.written
            ? (r.reviewed ? ('teacher-rated ' + r.note.rating) : 'written response awaiting teacher review')
            : (r.correct ? (r.corrected ? 'corrected' : 'correct first try') : 'not yet correct');
          var clue = r.helped ? 'with answer clues' : (r.known ? 'no answer clues' : 'help unknown');
          return (r.date || 'undated') + ' (' + status + ', material: ' + r.seen + ', ' + clue + ')';
        };
        var accessSet = [];
        rec.rows.forEach(function (r) {
          if (r.tools && Array.isArray(r.tools.access)) {
            r.tools.access.forEach(function (t) { if (accessSet.indexOf(t) < 0) accessSet.push(t); });
          }
        });
        var changeText = 'Change across ' + rec.rows.length + ' attempts: First ' + describeAttempt(firstRow) +
          ' -> Latest ' + describeAttempt(lastRow) + '.';
        if (accessSet.length) changeText += ' Usual access tools kept separate from clues: ' + accessSet.join(', ') + '.';
        var changeP = el(doc, 'p', 'hint', changeText);
        changeP.setAttribute('data-cr-change-summary', '1');
        summary.appendChild(changeP);
      }
      sec.appendChild(summary);

      if (rec.rows.length) {
        if (state.selectedSubject === 'math' && !rec.rows.some(function (r) { return !!r.fact; })) {
          sec.appendChild(el(doc, 'p', 'hint',
            'A group math record cannot establish one student’s earlier response. Record an individual dated fact attempt before comparing retention or transfer.'));
        }
        var evList = el(doc, 'ul', '');
        rec.rows.forEach(function (r) {
          var li = el(doc, 'li', '');
          var accessTxt = r.tools.access.length ? ' · Access tools (always preserved): ' + r.tools.access.join(', ') : '';
          var helpTxt = r.helped ? ' · Answer clues/help used' : (r.known ? ' · No answer clues' : ' · Help unknown');
          add(li, el(doc, 'span', '', (r.date || 'undated') + ' · ' + (r.fact || r.item.word || r.skill) +
            ' · Seen: ' + r.seen + helpTxt + accessTxt + (r.missing.length ? ' · Missing: ' + r.missing.join(', ') : '')));

          if (r.written && Array.isArray(r.item.responses) && r.item.responses.length) {
            var writingText = String(r.item.responses[0] || '');
            if (writingText) {
              var quote = el(doc, 'blockquote', 'sheet');
              quote.setAttribute('data-cr-writing', r.sid + ':' + r.index);
              writingText.split(/\r?\n/).forEach(function (line) {
                quote.appendChild(el(doc, 'p', '', line));
              });
              li.appendChild(quote);
            }
          }

          var obsFold = el(doc, 'details', '');
          obsFold.setAttribute('data-cr-observe', r.sid + ':' + r.index);
          obsFold.appendChild(el(doc, 'summary', '', 'Record observation'));
          var obsRow = el(doc, 'div', 'take-row');

          var seenSel = el(doc, 'select', '');
          seenSel.setAttribute('aria-label', 'Material familiarity');
          seenSel.setAttribute('data-cr-obs-field', 'seen');
          review.SEEN.forEach(function (v) { seenSel.appendChild(option(doc, v, 'Material: ' + v, v === r.seen)); });

          var helpSel = el(doc, 'select', '');
          helpSel.setAttribute('aria-label', 'Help used');
          helpSel.setAttribute('data-cr-obs-field', 'help');
          review.HELP.forEach(function (v) { helpSel.appendChild(option(doc, v, 'Help: ' + v, v === (r.note.help || 'unknown'))); });

          var rateSel = el(doc, 'select', '');
          rateSel.setAttribute('aria-label', 'Teacher rating');
          rateSel.setAttribute('data-cr-obs-field', 'rating');
          review.RATING.forEach(function (v) { rateSel.appendChild(option(doc, v, 'Rating: ' + v, v === (r.note.rating || 'pending'))); });

          var dateIn = el(doc, 'input', '');
          dateIn.type = 'date';
          dateIn.value = r.date || '';
          dateIn.setAttribute('aria-label', 'Work date');
          dateIn.setAttribute('data-cr-obs-field', 'date');

          var noteIn = el(doc, 'input', '');
          noteIn.type = 'text';
          noteIn.value = r.note.note || '';
          noteIn.placeholder = 'Optional teacher note';
          noteIn.setAttribute('aria-label', 'Observation note');
          noteIn.setAttribute('data-cr-obs-field', 'note');

          var obsSaveBtn = el(doc, 'button', 'btn btn-small', 'Save observation');
          obsSaveBtn.type = 'button';
          obsSaveBtn.setAttribute('data-cr-obs-save', r.sid + ':' + r.index);
          obsSaveBtn.addEventListener('click', function () {
            try {
              review.observe(state.book, r.sid, r.index, {
                subject: r.subject || state.selectedSubject,
                skill: r.skill || state.selectedSkill,
                date: dateIn.value || r.date || '',
                seen: seenSel.value,
                help: helpSel.value,
                rating: rateSel.value,
                note: noteIn.value
              });
              say('Saved teacher observation for ' + (r.fact || r.item.word || r.skill) + '.');
              render();
            } catch (err) {
              say((err && err.message) || 'Could not save observation.');
            }
          });
          add(obsRow, seenSel, helpSel, rateSel, dateIn, noteIn, obsSaveBtn);
          if (r.note && r.note.id && typeof review.removeObservation === 'function') {
            var obsClearBtn = el(doc, 'button', 'btn btn-small btn-text', 'Clear observation');
            obsClearBtn.type = 'button';
            obsClearBtn.setAttribute('data-cr-obs-clear', r.sid + ':' + r.index);
            obsClearBtn.addEventListener('click', function () {
              if (review.removeObservation(state.book, r.sid, r.index)) {
                say('Cleared teacher observation.');
                render();
              }
            });
            obsRow.appendChild(obsClearBtn);
          }
          obsFold.appendChild(obsRow);
          li.appendChild(obsFold);
          evList.appendChild(li);
        });
        sec.appendChild(evList);

        var decRow = el(doc, 'div', 'take-row');
        var statusSel = el(doc, 'select', '');
        statusSel.setAttribute('aria-label', 'Decision status');
        statusSel.setAttribute('data-cr-decision', 'status');
        statusSel.appendChild(option(doc, 'pending', 'Save as pending suggestion', true));
        statusSel.appendChild(option(doc, 'another', 'Request another sample', false));
        statusSel.appendChild(option(doc, 'confirmed', 'Confirm teacher decision', false));

        var conclSel = el(doc, 'select', '');
        conclSel.setAttribute('aria-label', 'Teacher conclusion');
        conclSel.setAttribute('data-cr-decision', 'conclusion');
        review.CONCLUSIONS.forEach(function (c) { conclSel.appendChild(option(doc, c, c, c === 'undecided')); });

        var nextInput = el(doc, 'input', '');
        nextInput.type = 'text';
        nextInput.value = rec.next;
        nextInput.setAttribute('aria-label', 'Next instructional step');
        nextInput.setAttribute('data-cr-decision', 'next');

        var noteInput = el(doc, 'input', '');
        noteInput.type = 'text';
        noteInput.placeholder = 'Optional teacher rationale';
        noteInput.setAttribute('aria-label', 'Teacher rationale note');
        noteInput.setAttribute('data-cr-decision', 'note');

        var saveDecBtn = el(doc, 'button', 'btn btn-small btn-primary', 'Record decision');
        saveDecBtn.type = 'button';
        saveDecBtn.setAttribute('data-cr-action', 'decide');
        saveDecBtn.addEventListener('click', function () {
          try {
            var d = review.decide(state.book, state.selectedLearner, state.selectedSubject, state.selectedSkill, {
              status: statusSel.value, conclusion: conclSel.value, next: nextInput.value, note: noteInput.value
            });
            say('Recorded ' + d.status + ' decision (' + d.conclusion + ').');
            render();
          } catch (err) {
            say((err && err.message) || 'Could not record decision.');
          }
        });
        add(decRow, statusSel, conclSel, nextInput, noteInput, saveDecBtn);
        sec.appendChild(decRow);

        var ho = (opts && opts.handoff) || root.AlloPacketHandoff;
        if (ho && ho.followup && typeof ho.followup.offer === 'function') {
          var fSpec = null;
          if (state.selectedSubject === 'math') {
            var factsList = [];
            rec.rows.forEach(function (r) { if (r.fact && factsList.indexOf(r.fact) < 0) factsList.push(r.fact); });
            if (factsList.length) fSpec = { draft: { kind: 'math_practice', facts: factsList.slice(0, 15) } };
          } else if (state.selectedSubject === 'reading') {
            fSpec = { draft: { kind: 'comprehension', mode: 'practice' } };
          }
          if (fSpec && ho.followup.supports(fSpec)) {
            var fBox = el(doc, 'div', 'sheet');
            fBox.setAttribute('data-cr-followup-offer', fSpec.draft.kind);
            add(fBox, el(doc, 'p', 'hint', 'Prepare next activity offline (excludes student codes and class history):'));
            ho.followup.offer(doc, fBox, fSpec, say);
            sec.appendChild(fBox);
          }
        }
      }

      var learnerDecisions = state.book.decisions.filter(function (d) { return d.learner === state.selectedLearner; });
      if (learnerDecisions.length) {
        var dList = el(doc, 'ul', '');
        dList.setAttribute('data-cr-decisions', '1');
        learnerDecisions.forEach(function (d) {
          var badge = d.status === 'confirmed' ? '[Teacher confirmed: ' + d.conclusion + ']' : '[' + d.status + ' — unconfirmed]';
          var noteTxt = d.note ? ' — Note: ' + d.note : '';
          dList.appendChild(el(doc, 'li', '', d.date + ' · ' + d.subject + ' · ' + d.skill + ' · ' + badge + ' ' + d.next + noteTxt));
        });
        sec.appendChild(dList);
      }
      parent.appendChild(sec);
    }

    function renderPassphrasePrompt(parent) {
      var p = state.passphrasePrompt;
      if (!p) return;
      var sec = el(doc, 'section', 'sheet');
      sec.setAttribute('data-cr-passphrase-box', p.mode);
      var h = el(doc, 'h3', '', p.title);
      h.id = 'cr-passphrase-title';
      sec.setAttribute('aria-labelledby', h.id);
      add(sec, h, el(doc, 'p', 'hint', p.hint));
      if (p.error) {
        var errP = el(doc, 'p', 'hint', p.error);
        errP.setAttribute('role', 'alert');
        errP.setAttribute('data-cr-pass-error', '1');
        sec.appendChild(errP);
      }
      var row = el(doc, 'div', 'take-row');
      var inp = el(doc, 'input', '');
      inp.type = p.show ? 'text' : 'password';
      inp.autocomplete = 'off';
      inp.placeholder = p.mode === 'lock' ? 'Passphrase (10+ characters)' : 'Passphrase or recovery code';
      inp.setAttribute('aria-label', p.mode === 'lock' ? 'New passphrase for locked class record' : 'Passphrase or recovery code');
      inp.setAttribute('data-cr-pass-input', '1');

      var toggleBtn = el(doc, 'button', 'btn btn-small', p.show ? 'Hide' : 'Show');
      toggleBtn.type = 'button';
      toggleBtn.setAttribute('aria-pressed', p.show ? 'true' : 'false');
      toggleBtn.setAttribute('data-cr-pass-toggle', '1');
      toggleBtn.addEventListener('click', function () {
        p.show = !p.show;
        inp.type = p.show ? 'text' : 'password';
        toggleBtn.textContent = p.show ? 'Hide' : 'Show';
        toggleBtn.setAttribute('aria-pressed', p.show ? 'true' : 'false');
        inp.focus();
      });

      function doSubmit() {
        var val = String(inp.value || '').trim();
        if (!val) {
          p.error = 'Enter a passphrase or choose Cancel.';
          render('[data-cr-pass-input]');
          return;
        }
        p.onSubmit(val);
      }

      var okBtn = el(doc, 'button', 'btn btn-small btn-primary', p.mode === 'lock' ? 'Lock and save' : 'Unlock');
      okBtn.type = 'button';
      okBtn.setAttribute('data-cr-pass-submit', '1');
      okBtn.addEventListener('click', doSubmit);

      var cancelBtn = el(doc, 'button', 'btn btn-small', 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.setAttribute('data-cr-pass-cancel', '1');
      cancelBtn.addEventListener('click', function () {
        var wasLock = p.mode === 'lock';
        state.passphrasePrompt = null;
        say(wasLock ? 'Save cancelled. Locked record was not downgraded.' : 'Unlock cancelled. Current record unchanged.');
        render();
      });

      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); doSubmit(); }
        else if (ev.key === 'Escape') { ev.preventDefault(); cancelBtn.click(); }
      });

      add(row, inp, toggleBtn, okBtn, cancelBtn);
      sec.appendChild(row);
      parent.appendChild(sec);
    }

    function renderRecoveryBanner(parent) {
      if (!state.recoveryCode) return;
      var card = el(doc, 'section', 'vault-recovery-card');
      card.setAttribute('data-cr-recovery-card', '1');
      card.setAttribute('aria-label', 'Private class record recovery code');
      add(card,
        el(doc, 'p', 'vault-recovery-title', 'Save your recovery code separately'),
        el(doc, 'p', 'hint', 'Store this code in a safe place away from student devices. It can unlock this class record if you forget the passphrase.')
      );
      var codeRow = el(doc, 'div', 'vault-recovery-code-row');
      var codeEl = el(doc, 'code', 'vault-recovery-code', state.recoveryCode);
      codeEl.setAttribute('data-cr-recovery-code', '1');
      codeRow.appendChild(codeEl);
      var dismissBtn = el(doc, 'button', 'btn btn-small', 'I saved this code');
      dismissBtn.type = 'button';
      dismissBtn.setAttribute('data-cr-recovery-dismiss', '1');
      dismissBtn.addEventListener('click', function () {
        state.recoveryCode = '';
        say('Recovery code hidden from this screen.');
        render();
      });
      add(card, codeRow, dismissBtn);
      parent.appendChild(card);
    }

    function collectUnreviewed() {
      var byLearner = Object.create(null);
      var first = null;
      var total = 0;
      state.book.learners.forEach(function (p) {
        var rows = review.evidence(state.book, p.id, '', '');
        var count = 0;
        rows.forEach(function (r) {
          if (r.missing && r.missing.indexOf('teacher review') >= 0) {
            count++;
            total++;
            if (!first) first = { learner: p.id, subject: r.subject || 'reading', skill: r.skill || '' };
          }
        });
        if (count) byLearner[p.id] = count;
      });
      return { total: total, byLearner: byLearner, first: first };
    }

    function unreviewedForLearner(learnerId) {
      var rows = review.evidence(state.book, learnerId, '', '');
      var count = 0;
      rows.forEach(function (r) {
        if (r.missing && r.missing.indexOf('teacher review') >= 0) count++;
      });
      return count;
    }

    function renderOverviewBar(parent) {
      if (!state.book.classes.length && !state.book.results.sessions.length) return;
      var linkedCount = state.book.links.filter(function (l) { return !!l.learner; }).length;
      var unlinkedCount = state.book.results.sessions.filter(function (s) {
        var l = state.book.links.find(function (x) { return x.sid === s.sessionId; });
        return !(l && l.learner);
      }).length;
      var openConflicts = state.book.conflicts.filter(function (c) { return c.resolution === 'pending'; }).length;
      var rev = collectUnreviewed();
      var bar = el(doc, 'div', 'take-row');
      bar.setAttribute('data-cr-overview', '1');
      add(bar, el(doc, 'span', 'hint',
        'Overview: ' + state.book.classes.length + ' class(es) · ' + state.book.learners.length + ' student(s) · ' +
        linkedCount + ' linked · ' + unlinkedCount + ' unlinked · ' + openConflicts + ' conflict(s) · ' +
        rev.total + ' awaiting teacher review'));
      if (unlinkedCount > 0) {
        var jumpUnlinked = el(doc, 'button', 'btn btn-small btn-text', 'Show unlinked (' + unlinkedCount + ')');
        jumpUnlinked.type = 'button';
        jumpUnlinked.setAttribute('data-cr-action', 'jump-unlinked');
        jumpUnlinked.addEventListener('click', function () {
          state.returnFilter = 'unlinked';
          state.returnSearch = '';
          say('Showing ' + unlinkedCount + ' unlinked return(s).');
          render('[data-cr-filter="returns"]');
        });
        bar.appendChild(jumpUnlinked);
      }
      if (rev.total > 0 && rev.first) {
        var jumpRev = el(doc, 'button', 'btn btn-small btn-text', 'Next to review (' + rev.total + ')');
        jumpRev.type = 'button';
        jumpRev.setAttribute('data-cr-action', 'jump-unreviewed');
        jumpRev.addEventListener('click', function () {
          state.selectedLearner = rev.first.learner;
          state.selectedSubject = rev.first.subject;
          state.selectedSkill = rev.first.skill;
          say('Jumped to next student item awaiting teacher review.');
          render('[data-cr-select="learner"]');
        });
        bar.appendChild(jumpRev);
      }
      parent.appendChild(bar);
    }

    function render(focusSelector) {
      clear(bodyEl);
      renderToolbar(bodyEl);
      renderOverviewBar(bodyEl);
      renderPassphrasePrompt(bodyEl);
      renderRecoveryBanner(bodyEl);
      renderMergePanel(bodyEl);
      renderRoster(bodyEl);
      renderLinksAndConflicts(bodyEl);
      renderEvidenceAndDecisions(bodyEl);
      if (focusSelector) {
        var target = bodyEl.querySelector(focusSelector) || statusEl;
        if (target && typeof target.focus === 'function') {
          try { target.focus(); } catch (_) {}
        }
      }
    }

    clear(host);
    add(host, statusEl, bodyEl);
    render();

    return {
      getBook: function () { return state.book; },
      hasUnsavedChanges: function () {
        return state.book.revision > 1 && state.verifiedRevisionId !== state.book.revisionId;
      },
      openFileText: openFileText,
      refresh: render
    };
  }

  var api = { mount: mount };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketLearningReviewUi = api;
})(typeof window === 'undefined' ? globalThis : window);
