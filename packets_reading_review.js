// Local, independent staff review of published stimuli. Keep scoring keys on
// the teacher side. Never serialize a teacher plan or lesson into a review form.
(function (root, make) {
  'use strict';
  var api = make(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingReview = api;
})(typeof window === 'object' ? window : globalThis, function (w) {
  'use strict';
  var format = 'packets-staff-review/1';
  function need(condition, message) { if (!condition) throw new Error(message); }

  function list(plan) {
    var sets = { 'starter-A': 'Reading starter A', 'starter-B': 'Reading starter B', quick: 'Guided Reading · quick check' };
    if (plan) {
      sets.week = 'Current group · weekly practice';
      w.AlloReadingLessons.phases.forEach(function (phase) {
        sets['sample-' + phase] = 'Current group · ' + w.AlloReadingLessons.phaseNames[phase];
      });
    }
    w.AlloReadingLessons.transferIds.forEach(function (id) {
      sets['listen-' + id] = 'Fresh reading · ' + id + ' · ' + w.AlloReadingLessons.transferCheck(id).title;
    });
    for (var n = 1; n <= 16; n++) sets['step-' + n] = 'Guided Reading · Step ' + n + ' and Story Checks';
    w.AlloCompPassages.PASSAGES.forEach(function (p) { sets[p.id] = 'Passage · ' + p.title; });
    return sets;
  }

  function reviewSet(id, plan) {
    var sets = list(plan);
    need(Object.prototype.hasOwnProperty.call(sets, id), 'Choose a current set. For group materials, open its teacher plan first.');
    var rows = [], version = '', title = sets[id];
    function item(key, skill, prompt, text, choices, answers, expected) {
      var options = choices || [];
      var accepted = answers || [];
      need(key && prompt && !rows.some(function (q) { return q.key === key; }), 'The item needs a unique reference.');
      need(options.length ? options.length >= 2 && accepted.length && accepted.every(function (a) {
        return Number.isInteger(a) && a >= 0 && a < options.length;
      }) : expected, 'Incomplete review key for ' + key);
      // Only these three learner-facing fields can cross into the staff copy.
      var display = { prompt: prompt, text: text || '', options: options };
      rows.push({ key: key, skill: skill, display: display, accepted: accepted, expected: expected || '' });
    }
    function choice(q, skill, text, options, valid) {
      item(q.id, skill, q.prompt, text, options, valid.map(function (s) { return options.indexOf(s); }));
    }
    function paragraphs(q) {
      return q.paragraphs.map(function (p, i) {
        var head = q.textSplitIndex && (i === 0 || i === q.textSplitIndex) ?
          ((i === 0 ? 'Text A · ' + q.titleA : 'Text B · ' + q.titleB) + '\n') : '';
        return head + (i + 1) + '. ' + p.join(' ');
      }).join('\n\n');
    }
    function comprehension(q) {
      var subject = q.passageTitle || title;
      if (q.choices) choice(q, q.skillLabel, subject + '\n' + paragraphs(q), q.choices, [q.target]);
      else {
        var lines = [], coords = [];
        q.paragraphs.forEach(function (p, i) {
          p.forEach(function (s, j) {
            coords.push(i + ':' + j);
            lines.push('Paragraph ' + (i + 1) + ' · ' + (j + 1) + '. ' + s);
          });
        });
        item(q.id, q.skillLabel, q.prompt, subject, lines,
          [q.target].concat(q.altTargets || []).map(function (at) { return coords.indexOf(at); }));
      }
    }
    function fromBlocks(blocks) {
      var passage = '';
      blocks.forEach(function (b) {
        var k = b.activity;
        if (/^(?:playlist_roadmap|.*_model|comp_reflect)$/.test(k)) return;
        b.items.forEach(function (q) {
          if (k === 'comp_passage_item' || k === 'comp_evidence_click') {
            passage = paragraphs(q);
            comprehension(q);
          } else if (k === 'comp_organizer') {
            var chips = q.chips.map(function (c) { return c.text; });
            q.slots.forEach(function (s) {
              item(q.id + '-' + s.id, 'Organizer', q.prompt + ' · ' + s.label, passage, chips,
                [q.chips.findIndex(function (c) { return c.id === s.correctId; })]);
            });
          } else if (k === 'morph_meaning') {
            item(q.id, 'Word meaning', 'What does “' + q.word + '” mean here?', q.sentence, q.choices, [q.choices.indexOf(q.target)]);
          } else if (k === 'morph_peel') {
            item(q.id, 'Word parts', 'Divide into ' + q.splitKind + '. Explain where the breaks belong.', q.word,
              null, null, [q.target, q.altTarget].filter(Boolean).join(' or '));
          } else if (k === 'morph_build') {
            item(q.id, 'Build a word', 'Build a word to complete the sentence.', q.sentenceBlank + '\n' + q.meaning +
              '\n' + q.tiles.map(function (tile) { return tile.text; }).join(' · '), null, null, q.target);
          } else if (k === 'gram_spot') {
            item(q.id, q.skillLabel, (q.prompt ? q.prompt + ' ' : '') + 'Give the replacement and explain it.', q.segments.join(' ') +
              '\nPossible replacements · ' + q.fixChoices.join(' / '), null, null, q.segments[q.errorIndex] + ' → ' + q.targetFix);
          } else if (k === 'gram_clause_build') {
            choice(q, q.skillLabel, q.sentenceBefore + ' ___ ' + q.sentenceAfter, q.options, q.validAnswers.length ? q.validAnswers : [q.target]);
          } else if (k === 'gram_choice') {
            choice(q, q.skillLabel, q.original, q.choices, [q.target]);
          } else if (k === 'gram_clause_tag') {
            item(q.id, q.skillLabel, q.prompt, q.chunks.map(function (part) { return part.text; }).join(' / ') +
              '\n' + q.roles.join(' · '), null, null, q.chunks.map(function (part) { return part.text + ' → ' + part.role; }).join('\n'));
          } else if (k === 'gram_paragraph_edit') {
            item(q.id, q.skillLabel, q.prompt, q.sentences.join(' '), null, null, q.errors.map(function (err) {
              return err.wrong + ' → ' + err.targetFix;
            }).join('\n'));
          } else if (k === 'gram_sort') {
            item(q.id, q.skillLabel, q.prompt, q.cards.map(function (card) { return card.text; }).join('\n') + '\n' +
              q.buckets.map(function (bucket) { return bucket.label; }).join(' / '), null, null,
              q.cards.map(function (card) { return card.text + ' → ' + card.bucket; }).join('\n'));
          } else throw new Error('Review this activity on the teacher copy before assigning it. Activity ' + k);
        });
      });
    }
    if (id === 'starter-A' || id === 'starter-B') {
      var starter = w.AlloPacketHsPlacement.buildLesson({ form: id.slice(-1) });
      version = starter.lessonId;
      starter.blocks[0].items.forEach(function (q) { choice(q, q.strandLabel, '', q.choices, [q.target]); });
    } else if (id === 'quick') {
      w.AlloReadingPathwayBank.PLACEMENT_ITEMS.forEach(function (q) {
        item(q.id, q.strand, q.prompt, q.stimulus, q.choices, [q.answer]);
      });
    } else if (id.indexOf('step-') === 0) {
      var step = Number(id.slice(5));
      var payload = w.AlloPacketPathwayBuilder.buildPayload({ currentStep: step, radius: 0, schoolMode: true });
      version = payload.contentVersion;
      payload.items.forEach(function (q) {
        var text = q.guidedPreview ? '' : q.stimulus || '';
        if (q.pictureChoices || q.audioFirst) text += '\nText labels only. Check the actual pictures and audio on the student device.';
        item(q.id, q.skillName || q.strand, q.prompt, text, q.choices, [q.answer]);
      });
      payload.warmUpCards[step].forEach(function (q) {
        item(q.id, 'Warm-up · practice', q.prompt, q.stimulus, q.choices, [q.answer]);
      });
      payload.storyForms[step].forEach(function (s) {
        s.questions.forEach(function (q, i) {
          var point = q.kind === 'evidence_click';
          item(id + '-' + s.form + '-' + (i + 1), 'Story Check ' + s.form, q.prompt,
            s.title + '\n' + s.passage, point ? s.sentences : q.choices, [point ? q.evidenceIndex : q.answer]);
        });
      });
    } else if (id.indexOf('listen-') === 0) {
      var t = w.AlloReadingLessons.transferCheck(id.slice(7));
      version = t.version;
      item('retell', 'Retell and evidence', t.question, t.title + '\n' + t.text, null, null, t.key);
      if (t.sound) {
        item('sound', 'Spoken sounds', t.sound, '', null, null, t.soundKey);
        item('read', 'Reading the strip', 'Read both items. Identify any prerequisites or pronunciation variants.', t.read, null, null,
          t.patterns + ' Review these taught words separately · ' + t.exception + '.');
        item('dictate', 'Spelling', 'Ask the coordinator to say the word. Spell it and identify the pattern.', '', null, null, t.dictate);
      } else {
        item('edit', 'Editing', t.editPrompt, t.edit, null, null, t.example);
        item('word', 'Use in context', t.apply, t.text, null, null,
          t.meaning || 'Check for a meaningful use of ' + t.term + ' in this context. Accept an equivalent explanation.');
      }
    } else if (id.indexOf('sample-') === 0) {
      var cycle = w.AlloReadingLessons, lesson = cycle.lesson(plan, id.slice(7)), l = lesson.learner;
      version = (plan.version || cycle.VERSION) + ' · ' + cycle.topics[plan.set - 1];
      title = l.title + ' · ' + l.phase;
      item('word', lesson.skill.word, l.readPrompt, [l.word, l.invented, l.line].join('\n'), null, null, lesson.keys.word);
      item('spell', 'Spelling', 'Ask the coordinator to say the dictated word. Write the spelling and the pattern to check.',
        '', null, null, lesson.keys.spell);
      item('sentence', lesson.skill.sentence, l.sentencePrompt, l.sentence, null, null, lesson.keys.sentence);
      item('meaning', lesson.skill.meaning, l.question, l.passage + (l.second ? '\nSecond source\n' + l.second : ''), null, null, lesson.keys.meaning);
    } else if (id === 'week') {
      var config = w.AlloReadingPlan.unitConfig(plan);
      // The group code appears only in the teacher's delivery title.
      config.title = 'Weekly practice';
      var weekly = w.AlloPacketPlaylist.lessonFromPlaylist(config);
      version = config.sources.join(' · ') + ' · ' + weekly.revision;
      fromBlocks(weekly.blocks);
      // Review the optional questions as well. Their wording and order are
      // part of what the teacher can give the learner in this week.
      Object.keys(weekly.stretchItems || {}).forEach(function (kind) {
        fromBlocks([{ activity: kind, items: weekly.stretchItems[kind] }]);
      });
    } else {
      var check = w.AlloPacketComprehension.buildLesson({ passageId: id, mode: 'check' });
      version = check.revision;
      fromBlocks(check.blocks);
    }
    need(rows.length, 'No items to review in this set.');
    // A content change detector, without any information identifying the group.
    var signature = JSON.stringify([format, id, title, version, rows]);
    var stamp = w.AlloPacketZip.crc32(new TextEncoder().encode(signature)).toString(16).padStart(8, '0');
    return { id: id, title: title, source: version, stamp: stamp, rows: rows };
  }

  function compare(set, files) {
    var byRole = {};
    need(files.length && files.length <= 2, 'Select one or two staff returns for this set.');
    files.forEach(function (f) {
      need(f && f.kind === format && f.id === set.id && f.stamp === set.stamp,
        'Different set or version. Download both forms again for the current questions.');
      need((f.role === 1 || f.role === 2) && !byRole[f.role], 'Select one file per reviewer. Duplicate copies do not count.');
      need(Array.isArray(f.rows) && f.rows.length === set.rows.length, 'The response list is incomplete. Save the original form again.');
      f.rows.forEach(function (a, i) {
        var n = set.rows[i].display.options.length;
        need(a && a.index === i && (a.pick === null || Number.isInteger(a.pick) && a.pick >= 0 && a.pick < n) &&
          typeof a.note === 'string' && a.note.length <= 1000 && typeof a.flag === 'boolean', 'Invalid response to question ' + (i + 1));
      });
      byRole[f.role] = f;
    });
    var counts = { agree: 0, missing: 0, flagged: 0, discuss: 0, manual: 0 };
    var entries = set.rows.map(function (q, i) {
      var choices = q.display.options;
      var pair = [1, 2].map(function (n) { return byRole[n] && byRole[n].rows[i]; });
      var missing = pair.some(function (a) { return !a || !a.note.trim() || (choices.length && a.pick === null); });
      var status = missing ? 'missing' : pair.some(function (a) { return a.flag; }) ? 'flagged' :
        !choices.length ? 'manual' : pair[0].pick === pair[1].pick && q.accepted.indexOf(pair[0].pick) >= 0 ? 'agree' : 'discuss';
      counts[status]++;
      return { key: q.key, skill: q.skill, prompt: q.display.prompt, status: status,
        expected: missing ? '' : q.expected || q.accepted.map(function (x) { return choices[x]; }).join(' / '),
        responses: pair.map(function (a) {
          return a ? { text: a.pick === null ? '' : choices[a.pick], note: a.note.trim(), flag: a.flag } : null;
        }) };
    });
    return { title: set.title, set: set.id, stamp: set.stamp, source: set.source, counts: counts, entries: entries };
  }

  // This function runs inside the downloaded file. Keep it self-contained.
  function staffForm(header) {
    var form = document.getElementById('responses');
    var groups = Array.from(form.querySelectorAll('fieldset'));
    var status = document.getElementById('status');
    function read() {
      var missing = 0;
      var rows = groups.map(function (fieldset, i) {
        var pick = fieldset.querySelector('input[type="radio"]:checked');
        var note = fieldset.querySelector('textarea').value.trim();
        var incomplete = (!pick && fieldset.querySelector('input[type="radio"]')) || !note;
        if (incomplete) missing++;
        return { index: i, pick: pick ? Number(pick.value) : null, note: note, flag: fieldset.querySelector('input[type="checkbox"]').checked };
      });
      status.textContent = (rows.length - missing) + ' of ' + rows.length + ' answered with reasons. ' +
        (missing ? 'Unfinished responses will stay open.' : 'Send the saved review to your coordinator.');
      return rows;
    }
    form.addEventListener('input', read);
    function save() {
      var data = Object.assign({}, header, { rows: read() });
      var file = new Blob([JSON.stringify(data)], { type: 'application/json' });
      var link = document.createElement('a');
      link.download = 'Review-' + header.id + '-' + header.stamp + '-' + header.role + '.json';
      link.href = URL.createObjectURL(file);
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(function () { URL.revokeObjectURL(link.href); }, 5000);
      status.textContent += ' Check your downloads before closing.';
      status.focus();
    }
    document.getElementById('save').addEventListener('click', save);
    document.getElementById('print').addEventListener('click', function () { window.print(); });
    var open;
    window.addEventListener('beforeprint', function () {
      open = Array.from(form.querySelectorAll('details:not([open])'));
      open.forEach(function (node) { node.open = true; });
    });
    window.addEventListener('afterprint', function () { (open || []).forEach(function (node) { node.open = false; }); });
    read();
  }
  function escape(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function formHtml(set, role) {
    need(role === 1 || role === 2, 'Choose staff reviewer 1 or 2.');
    var header = { kind: format, id: set.id, role: role, stamp: set.stamp };
    var previous = '', anchor = 0;
    var entries = set.rows.map(function (q, i) {
      var d = q.display, n = i + 1, passage = '';
      if (d.text && d.text.length > 600 && d.text === previous) {
        passage = '<a href="#text-' + anchor + '">Read the same passage again</a>';
      } else if (d.text) {
        if (d.text.length > 600) { previous = d.text; anchor = n; }
        passage = '<p class="text" tabindex="-1" id="text-' + n + '">' + escape(d.text) + '</p>';
      }
      var options = d.options.map(function (opt, j) {
        return '<label><input type="radio" autocomplete="off" name="q' + n + '" value="' + j + '"> ' + escape(opt) + '</label>';
      }).join('');
      return '<fieldset><legend>' + n + '. ' + escape(d.prompt) + '</legend>' + passage +
        (options ? '<details' + (d.options.length > 6 ? ' open' : '') + '><summary>Show choices for ' + n + '</summary>' + options + '</details>' : '') +
        '<label class="reason">' + (options ? 'Why this answer? Consider alternatives.' : 'Give your response and the reason.') +
        '<textarea autocomplete="off" rows="3" maxlength="1000" spellcheck="false"></textarea></label>' +
        '<label><input type="checkbox" autocomplete="off"> Flag unclear wording, another valid answer, a clue or an access issue</label></fieldset>';
    }).join('');
    var docTitle = escape(set.title) + ' · Reviewer ' + role;
    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">',
      '<title>' + docTitle + '</title><style>',
      'body{margin:auto;padding:1rem;max-width:46rem;background:#f0f7f6;color:#172d3b;font:1.08rem/1.55 system-ui;overflow-wrap:anywhere}h1{font-size:1.65rem;line-height:1.2}',
      'fieldset{background:white;border:1px solid #71978f;border-radius:10px;margin:2rem 0;min-width:0;padding:1rem}legend{font-weight:700;padding:.4em;background:#fff;max-width:95%}',
      'summary,label,button{padding:.65rem .4rem;display:block;cursor:pointer}details label{border-bottom:1px solid #ccd6de}summary,a{color:#075858;font-weight:700}',
      '.text{white-space:pre-line}.reason{cursor:text}textarea{display:block;box-sizing:border-box;width:100%;font:inherit}input{height:1.25rem;width:1.25rem;vertical-align:middle}',
      'button{font:inherit;color:#fff;background:#075858;display:inline-block;border-radius:8px;padding:.55rem 1rem}*:focus-visible{outline:3px solid #953600;outline-offset:3px}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,fieldset,legend,button,textarea{background:Canvas;color:CanvasText;border-color:CanvasText}*:focus-visible{outline:3px solid Highlight}}',
      '@media print{body{background:white;font-size:11pt}button,summary,a,footer{display:none}label,legend{break-inside:avoid}fieldset{border:0;padding:0}textarea{min-height:5em}}',
      '</style></head><body><main><header><p>Packets · Independent staff review · ' + escape(set.stamp) + '</p><h1>' + docTitle + '</h1>',
      '<p>Work alone. First consider your own response. Where there are choices, open them and select one. Explain your reasoning and flag concerns. Omit names and student information. Inspect actual audio, pictures and response controls separately.</p>',
      '<p>Save at the end of this page. Nothing is automatically kept when you close the file.</p><button id="print" type="button">Print questions</button></header>',
      '<div id="responses">' + entries + '</div>',
      '<footer><p role="status" id="status" tabindex="-1"></p><button id="save" type="button">Save review</button></footer></main>',
      '<script>(' + staffForm.toString() + ')(' + JSON.stringify(header).replace(/</g, '\\u003c') + ');<\/script></body></html>'
    ].join('');
  }
  return { format: format, list: list, reviewSet: reviewSet, compare: compare, formHtml: formHtml };
});

