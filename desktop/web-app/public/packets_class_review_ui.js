// A deliberate teacher decision between reviewing results and changing the next lesson.
(function (w) {
  'use strict';
  const kit = w.AlloPacketClass, levels = w.AlloPacketClassLevels, review = w.AlloPacketClassReview;
  const describe = p => levels.describe(p.focus, p.difficulty);
  const label = p => [kit.focus[p.focus], kit.difficulty[levels.effective(p.focus, p.difficulty)]].filter(Boolean).join(' · ');
  const difference = (before, after) => before.focus !== after.focus ? label(before) + ' → ' + label(after)
    : kit.focus[before.focus] + ' · ' + kit.difficulty[levels.effective(before.focus, before.difficulty)] +
      ' → ' + kit.difficulty[levels.effective(after.focus, after.difficulty)];

  // Fictional practice is only available from the sample class. Never mix it into file or mailbox results.
  function example() {
    const items = 'cat hat bat mat sun run fish dish'.split(' ');
    return [
      ['BlueFox', 'blending', 'medium', 8, 7, 8],
      ['RedPanda', 'isolation', 'easy', 4, 2, 1],
      ['GreenOwl', 'rhyming', 'medium', 8, 5, 6],
      ['GreenOwl', 'blending', 'guided', 4, 3],
      ['GoldFinch', 'isolation', 'medium', 4, 3, 3]
    ].flatMap(([learner, activity, level, total, ...scores]) => scores.map((n, i) => {
      const start = Date.now() - (scores.length === 1 ? 2 : 3 - 2 * i) * 86400000;
      return { learner, sessionId: 'example-' + learner + '-' + activity + i, mode: 'practice', integrity: 'ok',
        packetVersion: 'example-p' + w.AlloWordSoundsTakeHome.sha256(activity + '|' + level).hex.slice(0, 8),
        start, finishedLocal: new Date(start + 90000).toISOString(),
        items: items.slice(0, total).map((word, j) => ({ word, activity, correct: true, attempted: true, firstTry: j < n })) };
    }));
  }

  function mount({ $, add, button, many, focuses, levelOptions, task, save, go, openFile, renderClass, getClass, saveClass, followup, nextLesson, preparePersonal, onReturns, differentList }) {
    const host = $('progress-content'), title = $('progress-title'), input = $('progress-files');
    const selected = new Map(), paused = new Map();
    let shown = [], updateNotice;
    function resetChoices() {
      shown = [];
      updateNotice = null;
      selected.clear();
      paused.clear();
    }
    const plan = w.AlloPacketClassPlanning.create({add, button, many, label, followup, preparePersonal});
    let imported = [], mail = [], demo = [], skipped = 0, back, confirmButton, counter, checkReturns;
    const sessionsForReview = () => demo.length ? demo : imported.concat(mail);
    function clear() {
      imported = []; mail = []; demo = []; skipped = 0;
      checkReturns = null;
      resetChoices();
      host.replaceChildren();
      input.value = '';
    }
    function prime(work) {
      imported = work.sessions;
      skipped = work.skipped;
    }
    function screen(text) {
      title.textContent = text;
      host.replaceChildren();
      go('progress');
      // Also focus the heading after a local file picker releases the previous view.
      w.requestAnimationFrame(() => { if (!$('progress').hidden && title.textContent === text) title.focus(); });
    }
    function action(parent, text, fn, id, style) {
      const b = button(parent, text, fn);
      b.id = id;
      if (style) b.className = style;
      return b;
    }
    const cluster = parent => add(parent, 'div', '', 'actions');
    function exit(parent) {
      action(parent, back === 'class' ? 'Back to class' : 'Back to class returns', () => {
        if (selected.size && !w.confirm('Leave without applying your selections?')) return;
        resetChoices();
        host.replaceChildren();
        mail = []; demo = []; checkReturns = null;
        go(back);
        if (back === 'dashboard') onReturns();
      }, 'progress-back', 'bare');
    }
    function open(origin, sessions, sample, connectedCheck) {
      back = origin;
      checkReturns = origin === 'dashboard' && !sample ? connectedCheck : null;
      resetChoices();
      mail = sessions;
      demo = sample ? example() : [];
      if (getClass()) return draw();
      screen('Match returns to your class');
      add(host, 'p', 'Open the teacher class settings file for this assignment. It tells Packets which practice and level each student uses.');
      const actions = cluster(host);
      action(actions, 'Open class settings', () => openFile('progress-class', text => {
        if (!/^\s*\{/.test(text)) throw Error('Choose the class settings file ending in .json.');
        const next = kit.parse(text);
        if (!next.students.some(s => sessionsForReview().some(m => m.learner === s.code))) {
          throw Error('These results have no matching code names. Try the class file for this assignment.');
        }
        renderClass(next);
        draw();
      }), 'match-class', 'btn btn-primary');
      exit(actions);
    }
    async function addFiles(files) {
      const result = await w.AlloPacketClassImport.readFiles(files, w.AlloPacketResults);
      if (!result.sessions.length) throw Error('No usable practice results found. Open original student results or a class results ZIP.');
      const all = imported.concat(result.sessions);
      if (all.length > 400 || all.reduce((n, s) => n + s.items.length, 0) > 12000)
        throw Error('Too many results for one review. Clear the added results and open a smaller group.');
      imported = all;
      skipped += result.skipped;
    }
    input.onchange = () => {
      const files = Array.from(input.files);
      input.value = '';
      if (!files.length || demo.length) return;
      task(async () => {
        await addFiles(files);
        draw(true);
      });
    };
    function importButtons(parent, first, received) {
      if (demo.length) return;
      if (checkReturns) {
        const report = add(host,'p',received || '','small');
        report.id = 'review-receipt';
        report.setAttribute('role','status');
        report.hidden = !received;
        action(parent, 'Check for new returns', () => task(async () => {
          report.hidden = true;
          const {sessions,warning} = await checkReturns();
          const count = sessions.length - mail.length;
          if (count <= 0) {
            // Do not recreate the cards, search or a partially edited choice.
            report.hidden = false;
            report.textContent = warning || 'No new returns since the last check.';
            return;
          }
          mail = sessions;
          draw(true,null,many(count,'new return') + ' added.' + (warning ? ' ' + warning : ''));
        }), 'review-check-returns', 'bare');
      }
      action(parent, first ? 'Open results' : checkReturns ? 'Add result files' : 'Add results', () => input.click(),
        'progress-import', first ? 'btn btn-primary' : 'bare');
      if (imported.length) {
        const tools = add(parent, 'details');
        tools.id = 'progress-options';
        add(tools, 'summary', 'More options');
        add(tools, 'p', 'Clear ' + many(imported.length, 'added result') +
          ' from this tab. Your saved files, saved checkmarks and mailbox returns stay in place.', 'small');
        action(tools, 'Clear added results', () => {
          if ((selected.size || paused.size) && !w.confirm('Clear added results and your selections?')) return;
          imported = []; skipped = 0; resetChoices();
          draw();
        }, 'progress-remove', 'bare');
      }
    }
    function rules(omissions) {
      const box = add(host, 'details');
      add(box, 'summary', 'How suggestions work');
      add(box, 'p', 'Packets looks at the latest completed practice on up to three different days in the last 30 days. It needs at least two days, three scored items per day and eight in total.');
      add(box, 'p', 'Lessons made from past retries help track individual words and facts. They stay out of level suggestions and before-and-after totals. For each item, the latest result that day counts.');
      add(box, 'p', 'A one-lesson trial is separate. Compare it with the last regular lesson at the usual setting before the trial. Only regular practice contributes to suggestions and follow-up totals.');
      add(box, 'p', 'Keep current practice clears the current suggestion or trial after you confirm. The results stay available. New regular practice can prompt another suggestion. A new trial opens a new review.');
      add(box, 'p', '85% or more first-try accuracy each day (more challenge) and 50% or less (more support) are sensible starting defaults, not tested cutoffs. Your live teaching observations and informal checks matter more than any single threshold.');
      add(box, 'p', 'Only checked results matching the code name, practice and level count. Older formats and summaries can help with manual review. Reading passages, tests, modeled answers and unfinished work cannot trigger a suggestion.');
      const causes = [['unmatched', 'other code names'], ['wrongActivity', 'different or mixed practice'],
        ['unusable', 'ineligible results'], ['duplicate', 'duplicates'], ['old', 'outside the date range'],
        ['previous', 'from an earlier review']];
      add(box, 'p', 'After you approve a change, only work started afterward counts toward a new suggestion. Follow-ups compare the latest practice at each setting. Different tasks, levels and supports can affect scores.');
      const counts = causes.filter(([k]) => omissions[k]).map(([k, why]) => omissions[k] + ' ' + why);
      if (skipped) counts.push(skipped + ' skipped files or entries');
      if (counts.length) add(box, 'p', 'Left out · ' + counts.join(' · '), 'small');
    }
    function morePractice(row) {
      const rules = review.criteria;
      if (row.profile.count < rules.perDay)
        return 'The current limit is ' + many(row.profile.count,'item') + '. Level suggestions need at least ' + rules.perDay + ' scored items per day. Use your observations to decide what comes next.';
      if (row.basis.short)
        return 'A recent day had fewer than ' + rules.perDay + ' scored items. Check the results below or use your observations.';
      if (row.days.length < rules.days)
        return 'Open regular practice from another day at this level. Suggestions need at least ' + rules.total + ' scored items in all.';
      return 'These days include ' + row.basis.count + ' scored items. Open another day of regular practice to reach at least ' + rules.total + '.';
    }
    function dailyResults(parent,row) {
      if (!row.days.length) return;
      const box = add(parent,'div','','practice-days');
      add(box,'strong',row.proposed ? 'Why this suggestion?' : 'First tries at the usual level');
      const list = add(box,'ol');
      list.setAttribute('aria-label','Correct on the first try, earliest day first');
      for (const day of [...row.days].reverse()) {
        const item = add(list,'li');
        add(item,'span',new Date(day.start).toLocaleDateString(undefined,{month:'short',day:'numeric'}),'small');
        add(item,'strong',day.correct + ' of ' + day.count);
      }
      const rules = review.criteria;
      const text = row.decision === 'up' ? 'At least ' + rules.high + '% correct on the first try each day.' :
        row.decision === 'down' ? rules.low + '% or less correct on the first try each day.' :
        row.decision === 'steady' ? 'The daily results show no clear reason to change the level.' :
        (row.followUp || row.trial) ? morePractice(row) : 'Only the latest matching lesson on a day counts.';
      add(box,'p',text,'small');
      if (row.basis.repeated || row.decision === 'more') {
        const noun = (kit.isMathFocus ? kit.isMathFocus(row.profile.focus) : (row.profile.focus === 'math_ccc' || row.profile.focus === 'math_rehearsal')) ? 'facts' : 'words';
        const next = button(box,'Try different ' + noun,() => differentList(row));
        next.className = 'bare';
        next.setAttribute('aria-label',next.textContent + ' for ' + row.code + ' in a new tab');
        add(box,'p','Opens a new list at the current level. Your review stays here.','small');
      }
    }
    function evidence(parent, row, edit, inline = false) {
      if (!row.attempts.length) return;
      const box = add(parent, inline ? 'div' : 'details', '', 'work-samples');
      if (!inline) add(box, 'summary', row.otherCount ? 'See results including other practice' : 'See practice results');
      const focus = row.profile.focus;
      dailyResults(box,row);
      if (row.trial && row.days.length) {
        const count = row.days.reduce((n,d) => n + d.count, 0);
        const right = row.days.reduce((n,d) => n + d.correct, 0);
        add(box, 'p', 'Usual practice · ' + right + ' of ' + count + ' correct on the first try over ' + many(row.days.length, 'day') + '.');
        if (row.proposed) {
          const same = review.equal(row.proposed, row.trial.latest.trial);
          add(box, 'p', same ? 'Regular practice also suggests the trial setting.' :
            'Suggestion from regular practice · ' + label(row.proposed), 'small');
          if (!same) button(box, 'Review this suggestion', () => edit(row.proposed)).className = 'bare';
        }
      }
      const {items, choices, recovered} = review.practiceItems(row.itemDays, focus);
      if (recovered.length) {
        const gains = add(box, 'div', '', 'practice-gains');
        add(gains, 'strong', 'Now correct on the first try');
        add(gains, 'p', recovered.join(', '));
        if (!items.length && focus !== 'vocab_meaning')
          button(gains, 'Practice these again in a new tab', () =>
            followup({code:row.code,focus}, recovered.slice(0,40))).className = 'bare';
      }
      if (items.length) {
        add(box, 'p', 'Still to practice · ' + items.join(', '));
        button(box, 'Practice ' + many(items.length, (kit.isMathFocus ? kit.isMathFocus(focus) : (focus === 'math_ccc' || focus === 'math_rehearsal')) ? 'fact' : 'word') + ' again in a new tab',
          () => focus === 'vocab_meaning' ? preparePersonal([{code:row.code,focus,items,choices}]) :
            followup({code:row.code,focus}, items)).className = 'bare';
        if (w.AlloPacketClassPlanning && typeof w.AlloPacketClassPlanning.literacyDiLinks === 'function' && typeof w.AlloPacketClassPlanning.appendDiLinks === 'function') {
          const diLinks = w.AlloPacketClassPlanning.literacyDiLinks(focus, items, { lang: row.profile && row.profile.language });
          w.AlloPacketClassPlanning.appendDiLinks(add, box, diLinks, 'data-class-student-di', row.code);
        }
      } else if (focus === 'read_along' && row.readings && row.readings.length && w.AlloPacketClassPlanning && typeof w.AlloPacketClassPlanning.literacyDiLinks === 'function' && typeof w.AlloPacketClassPlanning.appendDiLinks === 'function') {
        w.AlloPacketClassPlanning.appendDiLinks(add, box, w.AlloPacketClassPlanning.literacyDiLinks('read_along', []), 'data-class-student-di', row.code);
      }
      for (const e of row.attempts) {
        const line = add(box, 'div', '', 'day-result');
        const used = row.days.includes(e);
        const date = new Date(e.start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        add(line, 'strong', date + ' · ' + (e.conflict ? 'Check the original result' : e.unscored ?
          'Passage completed · No score' : e.correct + ' of ' + e.count + ' correct on the first try'));
        if (e.trial && !e.conflict) {
          add(line, 'p', 'One-lesson trial · ' + label(e.trial), 'small');
          if (row.trial?.latest !== e && !review.equal(e.trial, row.profile))
            button(line, 'Review these settings', () => edit(e.trial)).className = 'bare';
        } else if (e.other && !e.conflict) {
          add(line, 'p', label(e.other));
          add(line, 'p', 'Different practice. This result stays separate from suggestions.', 'small');
        } else if (!used && (!e.unscored || e.conflict)) add(line, 'p', e.conflict ? 'Conflicting copies · excluded' : !e.checked ?
          'The result or level could not be matched · manual review only' : e.targeted ?
            'Targeted practice · item review only' : 'Earlier practice · excluded from level suggestions', 'small');
        if (!e.conflict && e.words.length) add(line, 'p', 'Retried · ' + e.words.join(', '));
        if (!e.conflict && e.first.length) add(line, 'p', 'First try · ' + e.first.join(', '), 'small');
        if (e.other && !e.conflict)
          button(line, 'Review these settings', () => edit(e.other)).className = 'bare';
      }
    }
    function update() {
      const changed = [...selected.values()].filter(review.settingChange).length;
      const kept = selected.size - changed;
      confirmButton.hidden = !selected.size;
      confirmButton.textContent = kept ? 'Review decisions' : 'Review changes';
      counter.textContent = kept ? [changed && many(changed,'change'), 'Keep practice for ' + many(kept,'student')].filter(Boolean).join(' · ') :
        changed ? many(changed, 'change') + ' selected' : 'No changes selected';
    }
    function keepNote(c) {
      return c.keepSince ? 'Finish this follow-up. Review again after new practice.' :
        'Check again after new practice. These results stay available and any earlier follow-up stays open.';
    }
    function reviewLabel(row) {
      if (row.trial) return 'One-lesson trial';
      if (row.followUp) return row.followUp.status === 'waiting' ? 'Follow-up in progress' : 'Check the change';
      if (row.proposed) return difference(row.profile,row.proposed);
      if (row.kept) return 'Kept current practice';
      if (!row.attempts.length) return 'No recent results here';
      if (row.readings.length && !row.days.length) return 'Passage completed · No score';
      if (row.otherCount) return 'Other practice to review';
      if (!row.days.length) return row.itemDays.length ? 'Retry practice only' : 'Check the results';
      if (row.decision === 'more') return (row.basis.short ? 'Short practice' : many(row.days.length,'day')) +
        ' · ' + many(row.basis.count,'scored item');
      return row.decision === 'down' ? 'Review support' : 'Keep practicing';
    }
    function card(parent, row, compact = false, singleReading = false) {
      const p = row.profile, code = row.code;
      const expanded = singleReading || ((row.proposed || row.trial) && !compact);
      const card = add(parent, expanded ? 'article' : 'details', '', 'progress-card');
      card.dataset.code = code;
      const head = add(card, expanded ? 'h3' : 'summary');
      add(head, 'strong', code);
      if (!expanded) add(head, 'span', reviewLabel(row), 'small');
      const summary = head.querySelector('span');
      const originalSummary = summary?.textContent;
      const earlier = paused.get(code);
      let reminder;
      if (earlier) {
        reminder = add(card, 'div', '', 'earlier-choice');
        add(reminder, 'strong', 'Results changed. Choose again to include this student.');
        add(reminder, 'p', 'Earlier choice · ' + (review.settingChange(earlier)
          ? difference(earlier.before, earlier.after) : 'Keep current practice'), 'small');
        const options = cluster(reminder);
        if (review.settingChange(earlier)) {
          const revisit = button(options, 'Review earlier choice', () => edit(earlier.after));
          revisit.className = 'bare';
          revisit.setAttribute('aria-label', 'Review earlier choice for ' + code);
        }
        // A suggestion can disappear after a late result. The teacher may
        // dismiss the old choice without marking the new work reviewed.
        const skip = button(options, 'Skip for now', () => {
          paused.delete(code);
          reminder.hidden = true;
          refresh();
          if (head.tagName === 'H3') head.tabIndex = -1;
          head.focus();
        });
        skip.className = 'bare';
        skip.setAttribute('aria-label', 'Skip for now · ' + code);
      }
      if (row.trial) plan.trialComparison(card, row);
      if (row.followUp && row.trial) {
        const history = add(card, 'details');
        add(history, 'summary', 'Check the earlier change');
        plan.comparison(history, row);
      } else if (row.followUp) plan.comparison(card, row);
      const current = add(card, 'p', (row.otherCount ? 'Usual practice · ' : '') + label(p), 'small');
      const n = row.days.length, count = row.days.reduce((v, d) => v + d.count, 0);
      const right = row.days.reduce((v, d) => v + d.correct, 0);
      if (count && !row.followUp && !row.trial)
        add(card, 'p', right + ' of ' + count + ' correct on the first try over ' + many(n, 'day') + '.');
      if (row.basis.repeated && !row.trial) {
        const noun = (kit.isMathFocus ? kit.isMathFocus(p.focus) : (p.focus === 'math_ccc' || p.focus === 'math_rehearsal')) ? 'fact' : 'word';
        const repeated = row.basis.repeated === 1 ? noun : many(row.basis.repeated,noun);
        add(card,'p','The same ' + repeated + ' appeared on ' + (n === 2 ? 'both days.' : 'all three days.'),'small list-repeat');
      }
      if (singleReading) evidence(card, row, edit, true);
      else if (!row.proposed && !row.followUp && !row.trial) {
        const reason = row.kept ? 'You chose to keep this practice. Add new results to check again.'
          : row.readings.length && !n ? 'Use your observations to choose what comes next. Reading leaves the difficulty unchanged.'
          : p.focus === 'read_along' ? 'Passage reading has no scored difficulty. Choose a next activity based on what you observed.'
          : row.decision !== 'more' ? 'No clear next step from these results. Keep practicing or choose another activity.'
          : row.itemDays.length && !n ? 'Review the items below. Add regular practice for a level suggestion.'
          : row.otherCount && !n ? 'See results to review another activity or level this student tried.'
          : row.excluded && !n ? 'These results could not be verified at this level. You can still review the work.'
          : n ? morePractice(row)
          : 'Add a result for this code name or use Adjust to choose practice yourself.';
        add(card, 'p', reason, 'small');
      }
      const proposal = add(card, 'div', '', 'next-step');
      const changeText = add(proposal, 'strong');
      const explain = add(proposal, 'p');
      const actions = cluster(card);
      const pick = button(actions, '', () => {
        if (selected.has(code)) selected.delete(code);
        else if (row.proposed) selected.set(code, review.change(row, row.proposed));
        refresh();
        if (pick.hidden) adjust.focus();
      });
      const adjust = button(actions, 'Adjust', () => {
        if (editor.hidden) edit(selected.get(code)?.after || row.trial?.latest.trial || p);
        else {
          editor.hidden = true;
          adjust.setAttribute('aria-expanded', 'false');
        }
      });
      const stay = review.keep(row);
      const keep = stay && button(actions, 'Keep current practice', () => {
        selected.set(code, stay);
        refresh();
        pick.focus();
      });
      if (stay?.keepThrough) {
        keep.className = 'bare';
        keep.setAttribute('aria-label', 'Keep current practice for ' + code);
      }
      function edit(initial) {
        editor.hidden = false;
        adjust.setAttribute('aria-expanded', 'true');
        focus.value = initial.focus;
        chosen = initial.difficulty;
        paths.open = false;
        adapt();
        focus.focus();
      }
      adjust.className = 'bare';
      adjust.setAttribute('aria-expanded', 'false');
      const editor = add(card, 'div', '', 'adjust-practice');
      editor.hidden = true;
      const grid = add(editor, 'div', '', 'setting-grid');
      const focus = add(add(grid, 'label', 'Practice'), 'select');
      focuses(focus);
      const difficulty = add(add(grid, 'label', 'Difficulty'), 'select');
      const hint = add(editor, 'p', '', 'small');
      hint.setAttribute('role', 'status');
      let chosen;
      const paths = plan.pathways(editor, p, (id, level) => {
        focus.value = id;
        chosen = level;
        paths.open = false;
        adapt();
        focus.focus();
      });
      const use = button(editor, 'Select this change', () => {
        const change = review.change(row, { focus: focus.value, difficulty: chosen });
        if (!change) return;
        selected.set(code, change);
        refresh();
        pick.focus();
      });
      function adapt() {
        levelOptions(difficulty, focus.value, chosen);
        hint.textContent = levels.describe(focus.value, chosen);
        use.disabled = focus.value === p.focus && levels.effective(p.focus, chosen) === levels.effective(p.focus, p.difficulty);
      }
      focus.onchange = () => { chosen = p.difficulty; adapt(); };
      difficulty.onchange = () => { chosen = difficulty.value; adapt(); };
      function refresh(changed = true) {
        const selectedHere = selected.get(code);
        if (selectedHere && paused.delete(code)) reminder.hidden = true;
        if (changed && updateNotice) updateNotice();
        const after = selectedHere?.after || (!row.trial && row.proposed);
        if (summary) summary.textContent = paused.has(code) ? 'Review again · ' + originalSummary : !selectedHere ? originalSummary :
          !review.settingChange(selectedHere) ? 'Keep current practice' : difference(p, after);
        card.classList.toggle('chosen', !!selectedHere);
        current.hidden = singleReading || !!after || !!row.followUp || !!row.trial;
        proposal.hidden = pick.hidden = !after;
        if (keep) keep.hidden = !!selectedHere;
        if (selectedHere && !review.settingChange(selectedHere)) {
          changeText.textContent = 'Keep current practice\n' + label(p);
          explain.textContent = keepNote(selectedHere);
        } else if (after) {
          changeText.textContent = p.focus === after.focus ? difference(p, after).replace(' · ', '\n') : difference(p, after);
          explain.textContent = describe(after);
        }
        pick.textContent = selectedHere ? 'Remove selection' : 'Select suggestion';
        pick.setAttribute('aria-label', pick.textContent + ' for ' + code);
        const trialAction = row.trial && !selectedHere && !review.equal(row.profile,row.trial.latest.trial);
        const next = singleReading && !selectedHere;
        adjust.textContent = trialAction ? 'Review trial settings' : next ? 'Choose next practice' : 'Adjust';
        adjust.className = trialAction || next ? 'btn' : 'bare';
        adjust.setAttribute('aria-label', (trialAction || next ? adjust.textContent : 'Adjust practice') + ' for ' + code);
        adjust.setAttribute('aria-expanded', 'false');
        editor.hidden = true;
        update();
      }
      if (!singleReading) evidence(card, row, edit);
      informalChecks(card, row);
      refresh(false);
    }
    function informalChecks(parent, row) {
      const cls = getClass();
      const packetChecks = Array.isArray(row.checks) ? row.checks : [];
      const outside = Array.isArray(row.outsideChecks) ? row.outsideChecks : [];
      const combined = [
        ...packetChecks.map(c => ({ at: c.start, date: c.date, label: c.measureName, score: c.value != null ? String(c.value) + (c.unit ? ' ' + c.unit : '') : (c.correct + ' of ' + c.given), source: 'Packets informal check' })),
        ...outside.map(oc => {
          const meta = kit.outsideMeasures && kit.outsideMeasures[oc.measure];
          return { at: oc.at, date: oc.date, label: meta ? meta.label : oc.measure, score: String(oc.score) + (meta ? ' ' + meta.unit : ''), source: 'Outside check' };
        })
      ].sort((a, b) => b.at - a.at);
      const hasLog = (row.decisions && row.decisions.length) || outside.length ||
        (cls && Array.isArray(cls.teachingLog) && cls.teachingLog.some(t => t.codes.includes(row.code)));
      const box = add(parent, 'details', '', 'informal-checks');
      const countTxt = combined.length ? ' (' + combined.length + ')' : '';
      const dueTxt = row.checkDue && row.checkDue.status === 'due' ? ' · Check due' : '';
      add(box, 'summary', 'Informal checks (separate from practice)' + countTxt + dueTxt);
      add(box, 'p', 'These are informal checks. Do not use them alone for placement or eligibility. They stay separate from practice level suggestions.', 'small');
      if (row.checkDue) {
        const meta = kit.outsideMeasures && kit.outsideMeasures[row.checkDue.measure];
        const mLabel = meta ? meta.label : row.checkDue.measure;
        add(box, 'p', row.checkDue.status === 'due'
          ? 'Reminder: ' + mLabel + ' is due (last check ' + row.checkDue.daysSince + ' days ago; plan is every ' + row.checkDue.everyWeeks + ' weeks).'
          : row.checkDue.status === 'none'
            ? 'Plan: ' + mLabel + ' every ' + row.checkDue.everyWeeks + ' weeks (no check recorded yet).'
            : 'Plan: ' + mLabel + ' every ' + row.checkDue.everyWeeks + ' weeks (last check ' + row.checkDue.daysSince + ' days ago).', 'small');
      }
      if (combined.length) {
        const ul = add(box, 'ul', '', 'check-list');
        for (const item of combined.slice(0, 3)) {
          add(ul, 'li', item.date + ' · ' + item.label + ': ' + item.score + ' (' + item.source + ')');
        }
      } else {
        add(box, 'p', 'No informal checks loaded for ' + row.code + ' yet. You can open check files here, view full charts on Add up results, or log a numeric outside check below.', 'small');
      }
      const links = add(box, 'p', '', 'small');
      const resLink = add(links, 'a', 'Open Add up results');
      resLink.href = 'packets-results.html';
      resLink.target = '_blank';
      resLink.rel = 'noopener';
      if (!demo.length && kit.outsideMeasures) {
        const form = add(box, 'details', '', 'outside-check-form');
        add(form, 'summary', 'Record an outside check (number only)');
        const mLabel = add(form, 'label', 'Measure');
        const mSel = add(mLabel, 'select');
        Object.entries(kit.outsideMeasures).forEach(([k, v]) => mSel.add(new Option(v.label, k)));
        const sLabel = add(form, 'label', 'Score');
        const sInp = add(sLabel, 'input');
        sInp.type = 'number'; sInp.min = 0; sInp.max = 10000; sInp.step = '0.01';
        const dLabel = add(form, 'label', 'Date');
        const dInp = add(dLabel, 'input');
        dInp.type = 'date'; dInp.value = new Date().toISOString().slice(0, 10);
        const status = add(form, 'p', '', 'small');
        status.setAttribute('role', 'status');
        button(form, 'Add check score', () => {
          const scoreVal = Number(sInp.value);
          const dateVal = dInp.value;
          if (!Number.isFinite(scoreVal) || scoreVal < 0 || scoreVal > 10000 || !/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
            status.textContent = 'Enter a valid non-negative number and date.';
            return;
          }
          const copy = kit.roster(getClass());
          const list = Array.isArray(copy.outsideChecks) ? copy.outsideChecks.slice() : [];
          list.push({ at: Date.now(), date: dateVal, code: row.code, measure: mSel.value, score: Math.round(scoreVal * 100) / 100 });
          copy.outsideChecks = list.slice(-200);
          renderClass(kit.roster(copy));
          draw(false, row.code);
        }).className = 'btn';
      }
      if (hasLog && typeof kit.decisionRecordCsv === 'function') {
        button(box, 'Save decision record for ' + row.code + ' (.csv)', () => {
          save('Packets-decisions-' + row.code + '.csv', kit.decisionRecordCsv(getClass(), row.code), 'text/csv;charset=utf-8');
        }).className = 'bare';
      }
    }
    // Keep the same cards and editors when moving between students. Navigation
    // alone never chooses a change or completes a follow-up.
    function guidedReview(list, search, others, queue, place) {
      const cards = Array.from(list.querySelectorAll('.progress-card'));
      const steps = cards.filter(el => queue.has(el.dataset.code));
      const head = add(list, 'div', '', 'review-position');
      list.prepend(head);
      const count = add(head, 'span', '', 'small');
      count.setAttribute('role','status');
      const toggle = action(head, '', () => display(!guided, index, true), 'review-mode', 'bare');
      const nav = add(list,'div','','review-navigation');
      const previous = action(nav, 'Previous', () => display(true,index-1,true), 'review-previous', 'bare');
      const next = action(nav, '', () => {
        if (index + 1 < steps.length) display(true,index+1,true);
        else display(false,index,true);
      }, 'review-next', 'btn');
      let index = 0, guided = false;
      function display(single, i, focus) {
        if (i < 0 || i >= steps.length) return;
        if (search) {
          search.parentElement.hidden = single;
          if (search.value) { search.value = ''; search.oninput(); }
        }
        guided = single;
        index = i;
        nav.hidden = !guided;
        if (others) others.hidden = guided;
        for (const el of cards) {
          el.hidden = guided && el !== steps[index];
          if (el.tagName === 'DETAILS' && queue.has(el.dataset.code)) el.open = guided && el === steps[index];
        }
        count.textContent = guided ? 'Student ' + (index+1) + ' of ' + steps.length : many(steps.length,'student') + ' to review';
        toggle.textContent = guided ? 'See all students' : 'Review one at a time';
        previous.disabled = index === 0;
        next.textContent = index+1 === steps.length ? 'Return to list' : 'Next student';
        list.classList.toggle('one-student', guided);
        if (focus) {
          (guided ? steps[index].firstElementChild : toggle).focus({preventScroll:true});
          (guided ? head : search || head).scrollIntoView({block:'start'});
        }
      }
      const at = steps.findIndex(el=>el.dataset.code === place.code);
      display(!place.all, Math.max(0,at), false);
      return target => {
        if (!guided) return false;
        const i = steps.indexOf(target);
        if (i >= 0) { display(true,i,true); return true; }
        display(false,index,false);
        return false;
      };
    }
    function draw(added = false, resumeCode, received) {
      // Late results may reorder suggestions. Restore the code name, never
      // its old position in that order. Reopen only the teacher's own view.
      const prior = added && host.querySelector('.suggestions');
      const place = prior ? {
        code: prior.querySelector('.one-student > .progress-card:not([hidden])')?.dataset.code,
        all: !!host.querySelector('#review-mode') && !prior.classList.contains('one-student'),
        query: host.querySelector('input[type=search]')?.value,
        open: new Set(Array.from(prior.querySelectorAll('details.progress-card[open]'),el=>el.dataset.code)),
        others: prior.querySelector('.other-students')?.open
      } : {code:resumeCode};
      const sessions = sessionsForReview();
      const { rows, omissions, week } = review.analyze(getClass(), sessions);
      updateNotice = null;
      if (added && selected.size) {
        for (const code of review.changedSelections(selected.keys(), shown, rows)) {
          paused.set(code, selected.get(code));
          selected.delete(code);
        }
      }
      shown = rows;
      const pending = rows.filter(row => row.followUp);
      screen('Review progress');
      if (!sessions.length && !pending.length) {
        add(host, 'p', 'Open student results from two or more practice days to look for a next step. You decide what changes.');
        const actions = cluster(host);
        importButtons(actions, true);
        exit(actions);
        add(host, 'p', 'Choose CSV, JSON or ZIP files from the same class. Check that each code name still belongs to the same student. Results stay in this tab.', 'small');
        rules(omissions);
        return;
      }
      const trials = rows.filter(row => row.trial);
      const suggested = rows.filter(row => row.proposed && !row.trial);
      const rest = rows.filter(row => !row.trial && !row.proposed && !row.followUp);
      // Preserve roster order within each group. Put work the teacher can
      // inspect before empty rows without hiding anyone from search.
      const seen = rest.filter(row => row.attempts.length);
      const unseen = rest.filter(row => !row.attempts.length);
      const heading = (suggested.length ? 'Other students' : 'Review students') + ' (' + rest.length + ')' +
        (seen.length && unseen.length ? ' · ' + seen.length + ' with results' : '');
      if (demo.length) add(host, 'p', 'Sample class · Fictional results', 'sample-label');
      const matched = rows.filter(r => r.itemDays.length || r.readings.some(e=>e.checked)).length;
      const readers = rows.filter(r=>r.readings.length);
      const readingOnly = readers.length > 0 && rows.every(r=>!r.itemDays.length && !r.attempts.some(e=>e.other && !e.unscored));
      const singleReading = rows.length === 1 && readingOnly && matched === 1 && !pending.length && rows[0].attempts.length === 1;
      function introduction() {
        if (singleReading) return 'Use your observations to decide what this student practices next.';
        if (trials.length) return many(trials.length, 'trial') + ' to review. You decide what changes.';
        if (pending.length) return many(pending.length, 'follow-up') + (suggested.length ? ' · ' + many(suggested.length, 'suggestion') : '') +
          '. Check what happened after each change.';
        if (suggested.length) return many(suggested.length, 'suggestion') + ' for ' + many(rows.length, 'student') +
          '. Choose only the changes you want.';
        if (readingOnly) return many(readers.length,'student') + ' completed reading. Passages have no score. See practice results for dates.';
        if (rows.some(r => r.kept && r.attempts.length)) return 'No new suggestions. Open a student to review earlier results or adjust practice.';
        if (!matched && rows.some(r => r.otherCount)) return 'These results are for other practice. Open a student to review the activity and level. Your class stays unchanged.';
        if (!matched) return 'No results match the current practice and level. Check the code names and files, or review students yourself.';
        if (rows.every(r => !r.days.length)) return 'Review individual items below. Add regular scored practice for level suggestions.';
        const regular = rows.filter(r=>r.days.length);
        if (regular.every(r=>r.basis.short && r.profile.count < review.criteria.perDay))
          return 'These short lessons show which items to revisit. Use your observations to choose a level.';
        if (regular.every(r => r.days.length < 2)) return 'One day of regular practice so far. Add another day or adjust practice yourself.';
        return 'No suggestions yet. You can still review each student and adjust practice.';
      }
      add(host, 'p', introduction(), 'progress-intro');
      const toolbar = add(host, 'div', '', 'class-tools');
      importButtons(toolbar, !sessions.length, received);
      const clsNow = getClass();
      const hasRecords = clsNow && ((clsNow.teachingLog && clsNow.teachingLog.length) || (clsNow.decisions && clsNow.decisions.length) || (clsNow.outsideChecks && clsNow.outsideChecks.length));
      function handoffDecisionCsv() {
        const csv = kit.decisionRecordCsv(getClass());
        const name = 'Packets-class-decisions-' + new Date().toISOString().slice(0, 10) + '.csv';
        const handoff = w.AlloPacketHandoff;
        if (!handoff || typeof handoff.redirect !== 'function') {
          save(name, csv, 'text/csv;charset=utf-8');
          return;
        }
        const enc = typeof w.TextEncoder === 'function' ? new w.TextEncoder() : new TextEncoder();
        const bytes = enc.encode(csv);
        handoff.redirect(
          { name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html',
          '#deliver-file'
        ).catch(() => save(name, csv, 'text/csv;charset=utf-8'));
      }
      if (hasRecords && typeof kit.decisionRecordCsv === 'function') {
        action(toolbar, 'Save decision record (.csv)', () => {
          save('Packets-class-decisions-' + new Date().toISOString().slice(0, 10) + '.csv', kit.decisionRecordCsv(getClass()), 'text/csv;charset=utf-8');
        }, 'save-decision-csv', 'bare');
        if (w.AlloPacketHandoff && typeof w.AlloPacketHandoff.redirect === 'function') {
          action(toolbar, 'Send decisions to Google Sheets', handoffDecisionCsv, 'send-decision-drive', 'bare');
        }
      }
      if (!demo.length && kit.outsideMeasures) {
        const planFold = add(toolbar, 'details', '', 'check-plan-fold');
        add(planFold, 'summary', clsNow && clsNow.checkPlan ? 'Check plan · every ' + clsNow.checkPlan.everyWeeks + ' weeks' : 'Informal check reminder');
        const mLab = add(planFold, 'label', 'Measure to remind on');
        const mSel = add(mLab, 'select');
        Object.entries(kit.outsideMeasures).forEach(([k, v]) => mSel.add(new Option(v.label, k)));
        const wLab = add(planFold, 'label', 'Reminder interval');
        const wSel = add(wLab, 'select');
        wSel.add(new Option('Off', '0'));
        [2, 3, 4].forEach(n => wSel.add(new Option('Every ' + n + ' weeks', String(n))));
        if (clsNow && clsNow.checkPlan) { mSel.value = clsNow.checkPlan.measure; wSel.value = String(clsNow.checkPlan.everyWeeks); }
        button(planFold, 'Save reminder', () => {
          const copy = kit.roster(getClass());
          const wks = Number(wSel.value);
          if ([2, 3, 4].includes(wks)) copy.checkPlan = { measure: mSel.value, everyWeeks: wks };
          else delete copy.checkPlan;
          renderClass(kit.roster(copy));
          draw();
        }).className = 'btn';
      }
      if (!demo.length && !readingOnly && matched !== rows.length) {
        add(toolbar, 'span', matched + ' of ' + rows.length + ' with matching practice', 'small');
      }
      if (skipped) add(host, 'p', many(skipped, 'file or result', 'files or results') + ' skipped. Check the original files.', 'small');
      let navigate;
      function reveal(code) {
        if (search) { search.value = ''; search.oninput(); }
        const target = Array.from(list.querySelectorAll('.progress-card')).find(el => el.dataset.code === code);
        if (!target) return;
        if (navigate && navigate(target)) return;
        if (target.parentElement.tagName === 'DETAILS') target.parentElement.open = true;
        if (target.tagName === 'DETAILS') target.open = true;
        const heading = target.firstElementChild;
        if (heading.tagName === 'H3') heading.tabIndex = -1;
        heading.focus();
        target.scrollIntoView({block:'start'});
      }
      if (paused.size || (added && selected.size)) {
        const notice = add(host, 'div', '', 'review-update');
        notice.id = 'review-update';
        const message = add(notice, 'span');
        message.setAttribute('role', 'status');
        const jump = button(notice, '', () => reveal(paused.keys().next().value));
        jump.className = 'bare';
        function showUpdate() {
          const next = paused.keys().next().value;
          const count = paused.size;
          message.textContent = count ? (count === 1 ? 'One choice is on hold because results changed.' :
            count + ' choices are on hold because results changed.') :
            'Kept ' + many(selected.size, 'selection') + '. Those results stayed the same.';
          jump.hidden = !count;
          if (count) jump.textContent = 'Review ' + next;
        }
        showUpdate();
        updateNotice = () => {
          if (!paused.size) notice.hidden = true;
          else showUpdate();
        };
      }
      if (sessions.length || week.attention.length) plan.overview(host, week, rows, reveal);
      const search = rows.length > 7 ? add(add(host, 'label', 'Find a code name'), 'input') : null;
      const list = add(host, 'div', '', 'suggestions');
      const footer = add(host, 'div', '', 'progress-actions');
      counter = add(footer, 'span', '', 'small');
      counter.setAttribute('role', 'status');
      confirmButton = action(footer, 'Review changes', () => confirm(reveal), 'review-selected', 'btn btn-primary');
      exit(footer);
      const due = pending.filter(r => !r.trial && !r.proposed && r.followUp.status !== 'waiting');
      const queue = new Set([...trials,...due,...suggested].map(r => r.code));
      for (const row of trials) card(list, row, queue.size > 4);
      for (const row of due) card(list, row);
      for (const row of suggested) card(list, row, queue.size > 4);
      for (const row of pending.filter(r => !r.trial && !r.proposed && r.followUp.status === 'waiting')) card(list, row);
      let others;
      if (singleReading) card(list, rest[0], false, true);
      else if (rest.length) {
        others = add(list, 'details', '', 'other-students');
        add(others, 'summary', heading);
        for (const row of seen.concat(unseen)) card(others, row);
        if (!pending.length && ((!matched && rest.some(row => row.otherCount)) || readingOnly)) {
          others.open = true;
          if (rest.length === 1 && rest[0].attempts.length) {
            others.querySelector('.progress-card').open = true;
            others.querySelector('.work-samples').open = true;
          }
        }
      }
      if (search) {
        const foldCodeSearch = (s) => {
          let t = String(s == null ? '' : s).trim().toLowerCase();
          if (t.normalize) {
            t = t.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC');
          }
          return t.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A');
        };
        search.type = 'search'; search.spellcheck = false; search.autocomplete = 'off';
        const empty = add(list, 'p', 'No matching code name.', 'small');
        empty.hidden = true;
        search.oninput = () => {
          const query = foldCodeSearch(search.value);
          for (const el of list.querySelectorAll('.progress-card')) el.hidden = !foldCodeSearch(el.dataset.code).includes(query);
          empty.hidden = !!list.querySelector('.progress-card:not([hidden])');
          if (others) {
            const count = others.querySelectorAll('.progress-card:not([hidden])').length;
            others.hidden = !count;
            others.querySelector('summary').textContent = query ? many(count,'matching student') : heading;
            others.open = !!query;
          }
        };
        search.addEventListener('keydown', (ev) => {
          if (ev.key === 'Escape' && !ev.repeat && !ev.isComposing && ev.keyCode !== 229 && !ev.ctrlKey && !ev.metaKey && !ev.altKey && search.value) {
            ev.preventDefault();
            search.value = '';
            search.oninput();
          }
        });
      }
      if (queue.size > 4) navigate = guidedReview(list,search,others,queue,place);
      if (prior && !list.classList.contains('one-student')) {
        if (search && place.query) { search.value = place.query; search.oninput(); }
        if (others && place.others) others.open = true;
        for (const el of list.querySelectorAll('details.progress-card')) {
          if (place.open.has(el.dataset.code)) el.open = true;
        }
      }
      update();
      rules(omissions);
      host.appendChild(footer);
      if (resumeCode) w.requestAnimationFrame(() => { if (list.isConnected) reveal(resumeCode); });
    }
    function confirm(reveal) {
      const previous = Array.from(host.childNodes);
      function resume(code) {
        host.replaceChildren(...previous);
        title.textContent = 'Review progress';
        go('progress');
        if (code) reveal(code);
        else confirmButton.focus();
      }
      const changes = [...selected.values()].filter(review.settingChange);
      const someKept = changes.length !== selected.size;
      screen(someKept ? 'Check your decisions' : 'Check the changes');
      add(host, 'p', changes.length && someKept ? 'A trial includes only students whose practice would change. You can confirm all decisions together.' :
        changes.length ? 'Try a lesson first or apply the changes to future practice. Shared lessons and student supports stay the same.' :
        'Keep current practice for the selected students. Their learning settings will stay the same.');
      if (paused.size) {
        const hold = add(host, 'div', '', 'review-update');
        const next = paused.keys().next().value;
        add(hold, 'span', paused.size === 1 ? 'The choice on hold is excluded.' :
          paused.size + ' choices on hold are excluded.');
        button(hold, 'Review ' + next, () => resume(next)).className = 'bare';
      }
      for (const c of selected.values()) {
        const row = add(host, 'article', '', 'version');
        const line = add(row, 'div', '', 'edit-selection');
        add(line, 'h3', c.code);
        const edit = button(line, 'Edit', () => resume(c.code));
        edit.className = 'bare';
        edit.setAttribute('aria-label', 'Edit selection for ' + c.code);
        const changing = review.settingChange(c);
        if (someKept) add(row, 'strong', changing ? 'Change practice' : 'Keep current practice', 'small');
        add(row, 'p', changing ? difference(c.before, c.after) : label(c.after));
        add(row, 'p', changing ? describe(c.after) : keepNote(c), 'small');
        if (kit.decisionReasons) {
          const rWrap = add(row, 'label', 'Reason for this decision', 'decision-reason');
          const rSel = add(rWrap, 'select');
          rSel.setAttribute('data-decision-reason', c.code);
          Object.entries(kit.decisionReasons).forEach(([k, v]) => rSel.add(new Option(v, k)));
          const initial = c.reason || (changing ? 'practice_results' : 'kept_steady');
          c.reason = initial;
          rSel.value = initial;
          rSel.onchange = () => { c.reason = rSel.value; };
        }
      }
      if (changes.length) {
        const trial = add(host, 'div', '', 'trial-choice');
        const tryLesson = action(trial, 'Try for one lesson', () => {
          const rows = review.analyze(getClass(), sessionsForReview()).rows;
          nextLesson(changes.map(c => c.code), rows, changes);
        }, 'try-changes');
        const help = add(trial, 'p', 'Opens a draft for ' + many(changes.length, 'student') +
          (someKept && changes.length <= 4 ? ' (' + changes.map(c=>c.code).join(', ') + ')' : '') +
          ' in a new tab. Your class and follow-ups stay unchanged.', 'small');
        help.id = 'trial-description';
        tryLesson.setAttribute('aria-describedby', help.id);
      }
      const actions = cluster(host);
      action(actions, 'Apply to this class', () => task(() => {
        const original = getClass();
        const { group, file } = review.apply(original, [...selected.values()], sessionsForReview());
        const finished = [...selected.values()].filter(c => c.keepSince).length;
        const kept = selected.size - file.changes.length - finished;
        renderClass(group);
        selected.clear();
        shown = [];
        updateNotice = null;
        screen([file.changes.length && 'Updated ' + many(file.changes.length, 'student'),
          finished && 'Finished ' + many(finished, 'follow-up'),
          kept && 'Kept current practice for ' + many(kept, 'student')].filter(Boolean).join(' · '));
        add(host, 'p', demo.length ? 'This is a sample. You can save the settings without the fictional results.' :
          'Save your teacher file to keep these settings and review dates. Open it with new results next time.', 'brief');
        if (!demo.length && !$('class-totals-option').hidden) {
          const choice = add(host, 'label', '', 'ack');
          const include = add(choice, 'input');
          include.id = 'include-totals'; include.type = 'checkbox';
          include.onchange = () => { $('class-totals').checked = include.checked; };
          add(choice, 'span', 'Include earlier first-try totals for follow-up');
          add(host, 'p', 'Optional. Compare without reopening older results. Individual answers stay out of the file.', 'small');
        }
        const tools = cluster(host);
        action(tools, 'Save updated class', saveClass, 'save-updated', 'btn btn-primary');
        if (typeof kit.decisionRecordCsv === 'function') {
          action(tools, 'Save decision record (.csv)', () => {
            save('Packets-class-decisions-' + new Date().toISOString().slice(0, 10) + '.csv', kit.decisionRecordCsv(getClass()), 'text/csv;charset=utf-8');
          }, 'save-decisions-post', 'btn');
          if (w.AlloPacketHandoff && typeof w.AlloPacketHandoff.redirect === 'function') {
            action(tools, 'Send to Google Sheets', () => {
              const csv = kit.decisionRecordCsv(getClass());
              const name = 'Packets-class-decisions-' + new Date().toISOString().slice(0, 10) + '.csv';
              const enc = typeof w.TextEncoder === 'function' ? new w.TextEncoder() : new TextEncoder();
              const bytes = enc.encode(csv);
              w.AlloPacketHandoff.redirect(
                { name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
                'packets-drive.html',
                '#deliver-file'
              ).catch(() => save(name, csv, 'text/csv;charset=utf-8'));
            }, 'send-decisions-post-drive', 'bare');
          }
        }
        if (paused.size) action(tools, 'Review ' + many(paused.size,'choice') + ' on hold',
          () => draw(false,paused.keys().next().value), 'review-held');
        if (file.changes.length) {
          const codes = file.changes.map(c => c.code);
          action(tools, 'Prepare practice for ' + many(codes.length, 'student'), () =>
            nextLesson(codes, review.analyze(original, sessionsForReview()).rows), 'prepare-next');
          add(host, 'p', 'Practice opens in a new tab for the students whose settings changed. Check or replace the materials before sharing.', 'small');
        }
        exit(tools);
        if (!demo.length && file.changes.length) {
          const transfer = add(host, 'details');
          add(transfer, 'summary', 'Use these changes in AlloFlow');
          add(transfer, 'p', 'Save just the code names and the old and new settings. In Roster, open the Packets class list, then Learning settings and Review changes from Packets.');
          action(transfer, 'Save changes for AlloFlow', () => save('Packets-changes.json', JSON.stringify(file, null, 2)), 'save-changes');
        }
        action(host, 'Undo changes in this tab', () => {
          renderClass(original);
          draw();
        }, 'undo-changes', 'bare');
      }), 'apply-changes', 'btn btn-primary');
      action(actions, 'Edit selections', () => resume(), 'edit-selected', 'bare');
    }
    return { open, clear, prime, addFiles, work: () => ({sessions:imported, skipped}), hasResults: () => !!imported.length };
  }
  w.AlloPacketClassReviewUI = { mount };
})(window);
