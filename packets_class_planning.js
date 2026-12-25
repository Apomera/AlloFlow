// Optional teaching tools inside Review progress. All actions open drafts or select a proposal.
(function (w) {
  'use strict';
  const kit = w.AlloPacketClass;
  // These are related activities a teacher can try, not a placement sequence.
  const paths = {
    syllable_counting: [['rhyming', 'Listen for shared endings.'], ['isolation', 'Listen for one sound in a whole word.']],
    rhyming: [['syllable_counting', 'Clap out the parts of a word.'], ['isolation', 'Compare one sound at a time.']],
    isolation: [['rhyming', 'Listen for a familiar ending.'], ['blending', 'Put separate sounds together to hear a word.']],
    blending: [['isolation', 'Pick out individual sounds first.'], ['segmentation', 'Try the reverse and break a word into sounds.']],
    segmentation: [['blending', 'Practice putting the sounds back together.'], ['missing_letter', 'Connect a sound to its written letter.']],
    missing_letter: [['segmentation', 'Listen for the missing sound before writing it.'], ['read_along', 'Read a passage using these words.']],
    vocab_meaning: [['read_along', 'Read the words in context.'], ['missing_letter', 'Work on how familiar words are spelled.']],
    read_along: [['vocab_meaning', 'Preview unfamiliar words from the passage.'], ['missing_letter', 'Practice spelling key words.']]
  };

  const PHONICS_FOCUSES = {
    isolation: 1, blending: 1, segmentation: 1, rhyming: 1,
    syllable_counting: 1, missing_letter: 1, mapping: 1, spelling_bee: 1
  };
  const isMathFocus = f => (kit && typeof kit.isMathFocus === 'function')
    ? kit.isMathFocus(f)
    : (f === 'math_ccc' || f === 'math_rehearsal' || f === 'math_comp_practice' || f === 'missing_number' || f === 'math_visual_routine' || f === 'math_secondary');
  function mathDiLinks(focus, items) {
    const f = String(focus || '').trim();
    if (!isMathFocus(f)) return [];
    const cleanItems = [];
    const seen = Object.create(null);
    for (const raw of (Array.isArray(items) ? items : [])) {
      const s = String(raw || '').trim().replace(/\s+/g, ' ');
      const low = s.toLowerCase();
      if (!s || seen[low] || cleanItems.length >= 12) continue;
      seen[low] = true;
      cleanItems.push(s);
    }
    const links = [];
    if (f === 'math_secondary') {
      links.push({
        kind: 'math_secondary',
        attr: 'data-class-di-math-secondary',
        label: 'Open Grades 6\u201312 Interactive Math Studio',
        href: cleanItems.length
          ? 'packets-math-secondary.html#problems=' + encodeURIComponent(cleanItems.join('\n'))
          : 'packets-math-secondary.html'
      });
      links.push({
        kind: 'balance',
        attr: 'data-class-di-math-balance',
        label: 'Open Balance-Scale Equations Studio',
        href: cleanItems.length
          ? 'packets-balance-teach.html#problems=' + encodeURIComponent(cleanItems.join('\n'))
          : 'packets-balance-teach.html'
      });
      links.push({
        kind: 'number_line',
        attr: 'data-class-di-math-numline',
        label: 'Open Number-Line & Integers Studio',
        href: cleanItems.length
          ? 'packets-number-line-teach.html#problems=' + encodeURIComponent(cleanItems.join('\n'))
          : 'packets-number-line-teach.html'
      });
      links.push({
        kind: 'math_placement',
        attr: 'data-class-di-math-placement',
        label: 'Open 6\u201312 Math Placement Check',
        href: 'packets-math-placement.html'
      });
      return links;
    }
    if (f === 'math_visual_routine') {
      links.push({
        kind: 'visual_math',
        attr: 'data-class-di-visual-math',
        label: 'Open Visual Math Lessons',
        href: cleanItems.length
          ? 'packets-math-routines.html#problems=' + encodeURIComponent(cleanItems.join('\n'))
          : 'packets-math-routines.html'
      });
      links.push({
        kind: 'math_studio',
        attr: 'data-class-di-math-intervention-studio',
        label: 'Open Math Intervention Studio',
        href: 'packets-math-studio.html'
      });
      links.push({
        kind: 'math_facts',
        attr: 'data-class-di-math-facts',
        label: 'Open Math Facts Studio',
        href: cleanItems.length
          ? 'packets-math-teach.html#rehearse=' + encodeURIComponent(cleanItems.join(','))
          : 'packets-math-teach.html'
      });
      links.push({
        kind: 'math_check',
        attr: 'data-class-di-math-check',
        label: 'Open Math Check',
        href: cleanItems.length
          ? 'packets-check.html#own=' + encodeURIComponent(cleanItems.join('\n'))
          : 'packets-check.html'
      });
      return links;
    }
    if (f === 'missing_number') {
      links.push({
        kind: 'balance',
        attr: 'data-class-di-math-balance',
        label: 'Open Balance-Scale Equations Studio',
        href: cleanItems.length
          ? 'packets-balance-teach.html#problems=' + encodeURIComponent(cleanItems.join('\n'))
          : 'packets-balance-teach.html'
      });
    }
    links.push({
      kind: 'math_facts',
      attr: 'data-class-di-math-facts',
      label: 'Open Math Facts Studio',
      href: cleanItems.length
        ? 'packets-math-teach.html#rehearse=' + encodeURIComponent(cleanItems.join(','))
        : 'packets-math-teach.html'
    });
    if (f === 'math_comp_practice') {
      const hasMul = cleanItems.some(x => /[×xX*]/.test(x) && /\d{2}/.test(x));
      links.push({
        kind: 'math_visual_studio',
        attr: 'data-class-di-math-studio-live',
        label: hasMul ? 'Open Area-Model Studio' : 'Open Place Value Studio',
        href: (hasMul ? 'packets-area-model-teach.html' : 'packets-place-value-teach.html')
          + (cleanItems.length ? ('#problems=' + encodeURIComponent(cleanItems.join('\n'))) : '')
      });
    }
    links.push({
      kind: 'visual_math',
      attr: 'data-class-di-visual-math',
      label: 'Open Visual Math Lessons',
      href: 'packets-math-routines.html'
    });
    links.push({
      kind: 'math_check',
      attr: 'data-class-di-math-check',
      label: 'Open Math Check',
      href: cleanItems.length
        ? 'packets-check.html#own=' + encodeURIComponent(cleanItems.join('\n'))
        : 'packets-check.html'
    });
    return links;
  }
  function literacyDiLinks(focus, items, opts) {
    const f = String(focus || '').trim();
    if (!f) return [];
    if (isMathFocus(f)) return mathDiLinks(f, items);
    const rawLang = opts && typeof opts.lang === 'string' ? opts.lang.trim().toLowerCase() : '';
    const l1Param = rawLang && rawLang !== 'en' && /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(rawLang)
      ? '&l1=' + encodeURIComponent(rawLang)
      : '';
    if (f === 'read_along') {
      return [{
        kind: 'script',
        attr: 'data-class-di-script',
        label: 'Open Read-Along Teacher script',
        href: 'packets-read-along.html#practice-mode&script=1'
      }];
    }
    const cleanWords = [];
    const seen = Object.create(null);
    for (const raw of (Array.isArray(items) ? items : [])) {
      const wTxt = String(raw || '').trim().replace(/\s+/g, ' ');
      const low = wTxt.toLowerCase();
      if (!wTxt || seen[low] || cleanWords.length >= 20) continue;
      seen[low] = true;
      cleanWords.push(wTxt);
    }
    if (!cleanWords.length) return [];
    const singleWords = cleanWords.filter(wTxt => /^[A-Za-z][A-Za-z'-]{0,23}$/.test(wTxt)).slice(0, 12);
    const links = [];
    if (f === 'vocab_meaning') {
      links.push({
        kind: 'script',
        attr: 'data-class-di-script',
        label: 'Open Vocabulary Teacher script',
        href: 'packets-vocab.html#rehearse=' + encodeURIComponent(cleanWords.join(',')) + '&script=1'
      });
    } else if (PHONICS_FOCUSES[f]) {
      links.push({
        kind: 'script',
        attr: 'data-class-di-script',
        label: 'Open Phonics Teacher script',
        href: 'packets-make.html#rehearse=' + encodeURIComponent(cleanWords.join(',')) + '&activities=' + encodeURIComponent(f) + l1Param + '&script=1'
      });
    } else {
      return [];
    }
    links.push({
      kind: 'cards',
      attr: 'data-class-di-cards',
      label: 'Word-Card DI drill',
      href: 'packets-present-export.html#words=' + encodeURIComponent(cleanWords.slice(0, 16).join(',')) + '&script=1'
    });
    if (singleWords.length) {
      links.push({
        kind: 'blend',
        attr: 'data-class-di-blend',
        label: 'Teach & blend words',
        href: 'packets-make.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + l1Param + '&teach=words'
      });
    }
    return links;
  }
  function appendDiLinks(add, parent, links, scopeAttr, scopeLabel) {
    if (!links || !links.length) return null;
    const bar = add(parent, 'div', '', 'actions');
    if (scopeAttr) bar.setAttribute(scopeAttr, '1');
    for (const item of links) {
      const a = add(bar, 'a', item.label, 'bare');
      a.href = item.href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute(item.attr, '1');
      a.setAttribute('aria-label', item.label + (scopeLabel ? ' for ' + scopeLabel : '') + ' (opens in a new tab)');
    }
    return bar;
  }

  function create({add, button, many, label, followup, preparePersonal}) {
    function pathways(parent, current, choose) {
      const box = add(parent, 'details', '', 'pathways');
      add(box, 'summary', 'Explore related practice');
      const options = paths[current.focus];
      if (options) {
        for (const [focus, reason] of options) {
          button(box, kit.focus[focus], () => choose(focus, current.difficulty)).className = 'bare';
          add(box, 'p', reason, 'small');
        }
      } else {
        button(box, 'Study before recall', () => choose('math_ccc', 'medium')).className = 'bare';
        add(box, 'p', 'See the answer, then cover it and try from memory.', 'small');
        button(box, 'Try recall first', () => choose('math_ccc', 'all')).className = 'bare';
        add(box, 'p', 'Try each fact before seeing the answer.', 'small');
        button(box, 'Rehearse math facts (Incremental Rehearsal)', () => choose('math_rehearsal', 'medium')).className = 'bare';
        add(box, 'p', 'Mix 1 to 3 new facts with already-known facts for spaced retrieval.', 'small');
        button(box, 'Solve math computation (multi-digit & secondary)', () => choose('math_comp_practice', 'medium')).className = 'bare';
        add(box, 'p', 'Practice multi-digit, signed, or secondary computation with immediate feedback.', 'small');
        button(box, 'Solve missing-number & algebra equations', () => choose('missing_number', 'medium')).className = 'bare';
        add(box, 'p', 'Find the missing operand in equations like __ + 8 = 14 or 7 × __ = 56.', 'small');
        button(box, 'Practice visual math lessons', () => choose('math_visual_routine', 'medium')).className = 'bare';
        add(box, 'p', 'Guided visual models with worked step cues and retrieval practice.', 'small');
        button(box, 'Practice Grades 6\u201312 math (3 strands)', () => choose('math_secondary', 'medium')).className = 'bare';
        add(box, 'p', 'Rational numbers, linear equations, and geometry/data with Bridge, Builder, and Stretch tracks.', 'small');
      }
      return box;
    }
    function comparison(parent, row) {
      const c = row.checkIn, result = row.followUp;
      const box = add(parent, 'div', '', 'change-review');
      const when = new Date(c.since).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'});
      add(box, 'p', 'Practice changed ' + when, 'small');
      const grid = add(box, 'div', '', 'comparison');
      for (const [title, setting, totals] of [['Before', c.before, result.before], ['Since the change', c.after, result.after]]) {
        const stat = add(grid, 'div');
        add(stat, 'strong', title);
        add(stat, 'p', label(setting));
        if (setting.focus === 'read_along') {
          const reading = title === 'Since the change' && row.readings.find(e=>e.checked);
          add(stat, 'p', reading ? 'Passage completed · ' + new Date(reading.start).toLocaleDateString() : 'Teacher observation', 'small');
        } else if (!totals) add(stat, 'p', title === 'Before' ? 'Open earlier results to compare.' : 'Waiting for practice.', 'small');
        else {
          add(stat, 'strong', totals.right + ' of ' + totals.count + ' on first try');
          add(stat, 'p', many(totals.days, 'day') + ' · ' + Math.round(100 * totals.right / totals.count) + '%', 'small');
        }
      }
      const prompts = {
        waiting: 'Give this change more time. Check again after at least two practice days and eight scored items.',
        due: 'It has been a week or more. Check for missing work or use your observations.',
        observation: 'How did the student manage the passage? Use your observations to choose what comes next.',
        ready: c.before.focus !== c.after.focus ?
          'These activities ask for different skills. Decide how the new practice fits using the work below.' :
          'The level changed. Check the words or facts and consider how much help the student needed.'
      };
      add(box, 'p', prompts[result.status], 'small');
    }
    function trialComparison(parent, row) {
      const { latest, prior, sameActivity, repeated, changed, retried } = row.trial;
      const box = add(parent, 'div', '', 'change-review trial-review');
      add(box, 'p', 'One-lesson trial' + (sameActivity ? ' · ' + kit.focus[row.profile.focus] : ''), 'small');
      const grid = add(box, 'div', '', 'comparison');
      for (const [title, setting, data] of [['Usual practice',row.profile,prior],['Latest trial',latest.trial,latest]]) {
        const stat = add(grid, 'div');
        add(stat, 'strong', title);
        add(stat, 'p', sameActivity && !latest.unscored ? kit.difficulty[w.AlloPacketClassLevels.effective(setting.focus, setting.difficulty)] || label(setting) : label(setting));
        if (!data) {
          add(stat, 'p', setting.focus === 'read_along' ? 'Teacher observation' : 'Open an earlier regular result to compare.', 'small');
          continue;
        }
        add(stat, 'strong', data.unscored ? 'Passage completed · No score' : data.correct + ' of ' + data.count + ' on first try');
        add(stat, 'p', new Date(data.start).toLocaleDateString(undefined, {month:'short',day:'numeric'}), 'small');
      }
      if (latest.unscored) add(box, 'p', 'Use what you observed while the student read.', 'small');
      else if (!sameActivity) add(box, 'p', 'These activities practice different skills. Use the results for each separately.', 'small');
      else if (prior) {
        const noun = isMathFocus(row.profile.focus) ? 'fact' : 'word';
        add(box, 'p', (repeated.length ? many(repeated.length, noun) + ' in both lessons.' :
          'The two lessons used different ' + noun + 's.') + ' The level and amount of support can affect the result.', 'small');
        for (const [title,items] of [['Retried before, first try in the trial',changed], ['First try before, retried in the trial',retried]]) {
          if (!items.length) continue;
          const list = add(box, items.length > 5 ? 'details' : 'div', '', 'trial-items');
          add(list, items.length > 5 ? 'summary' : 'strong', title + (items.length > 5 ? ' (' + items.length + ')' : ''));
          const view = add(list, 'ul');
          for (const item of items) add(view, 'li', item);
        }
      }
      if (w.AlloPacketClassReview.equal(row.profile, latest.trial)) {
        add(box, 'p', 'This trial matches the usual activity and level.', 'small');
      }
    }
    function groupPicker(parent, idea) {
      const panel = add(parent, 'details', '', 'practice-group');
      const head = add(panel, 'summary', kit.focus[idea.focus] + ' · ' + many(idea.codes.length, 'student'));
      const brief = idea.items.slice(0,4).join(', ') + (idea.items.length > 4 ? '…' : '');
      add(head, 'span', brief, 'small');
      add(panel, 'p', 'Everyone here retried ' + (idea.items.length === 1 ? 'this item' : 'these items') +
        '. Each student keeps their own level, language, item limit and supports.', 'small');
      const tools = add(panel, 'fieldset');
      add(tools, 'legend', 'Choose students for this lesson');
      const checkboxes = idea.codes.map(code => {
        const label = add(tools, 'label', '', 'ack');
        const input = add(label, 'input');
        input.type = 'checkbox'; input.value = code; input.checked = true;
        add(label, 'span', code);
        return input;
      });
      const chosen = () => checkboxes.filter(b => b.checked).map(b => b.value);
      if (idea.focus === 'vocab_meaning' && idea.items.length < 4)
        add(panel, 'p', 'The word bank can supply possible answers. Only the practice words become questions.', 'small');
      const draft = button(panel, 'Review group in a new tab', () => followup(idea, idea.items, chosen()));
      tools.onchange = () => { draft.disabled = !chosen().length; };
      const diBar = appendDiLinks(add, panel, literacyDiLinks(idea.focus, idea.items), 'data-class-group-di', kit.focus[idea.focus] || idea.focus);
      if ((idea.focus === 'math_visual_routine' || idea.focus === 'math_secondary')
        && w.AlloPacketClassBuild && typeof w.AlloPacketClassBuild.classMathCompanionDocxAsync === 'function') {
        const docxHost = diBar || add(panel, 'div', '', 'actions');
        const docxBtn = button(docxHost, 'Download companion handout (.docx)', async () => {
          docxBtn.disabled = true;
          try {
            const docs = await w.AlloPacketClassBuild.classMathCompanionDocxAsync([{
              profile: { focus: idea.focus, difficulty: 'medium', language: 'en' },
              codes: chosen(),
              items: idea.items
            }], { zip: w.AlloPacketZip });
            if (docs && docs[0] && w.AlloPacketDocx && typeof w.AlloPacketDocx.downloadDocx === 'function') {
              w.AlloPacketDocx.downloadDocx(docs[0]);
            }
          } finally {
            docxBtn.disabled = false;
          }
        });
        docxBtn.className = 'bare';
        docxBtn.setAttribute('data-class-math-plan-docx', '1');
      }
      add(panel, 'p', 'Edit the items in the new tab. Your class stays the same.', 'small');
    }
    function overview(parent, week, rows, reveal) {
      const {attention, groups, practiced, personal, readers} = week;
      const box = add(parent, 'details', '', 'weekly');
      const head = add(box, 'summary', 'Weekly review' +
        (personal.length ? ' · ' + many(personal.length, 'practice list') : ''));
      head.id = 'weekly-overview';
      const date = day => new Date(day).toLocaleDateString(undefined, { month:'short', day:'numeric', timeZone:'UTC' });
      add(box, 'p', date(week.from) + ' – ' + date(week.to) + ' · Matching practice for ' + practiced.length + ' of ' +
        many(rows.length,'student') + '.', 'small');
      add(box, 'p', 'Includes follow-ups due from earlier weeks. Suggestions consider up to 30 days of the results you opened.', 'small');
      if (readers.length) {
        const reading = add(box, 'details', '', 'weekly-reading');
        add(reading, 'summary', 'Completed reading (' + readers.length + ')');
        add(reading, 'p', 'Latest completion this week. Use your observations to plan the next lesson.', 'small');
        for (const row of readers) {
          const line = add(reading, 'div', '', 'weekly-row');
          button(line, row.code, () => reveal(row.code)).className = 'bare';
          add(line, 'span', date(row.date) + ' · No score', 'small');
        }
        appendDiLinks(add, reading, literacyDiLinks('read_along', []), 'data-class-reading-di', 'completed readers');
      }
      if (personal.length) {
        const panel = add(box, 'div', '', 'weekly-practice');
        add(panel, 'h3', 'Individual practice');
        add(panel, 'p', many(personal.length, 'student') + ' with items to revisit. Check each list in a new tab before sharing.', 'small');
        const rest = rows.length - personal.length;
        let include;
        if (rest) {
          const label = add(panel,'label','','ack');
          include = add(label,'input');
          include.type = 'checkbox';
          include.id = 'weekly-include-class';
          add(label,'span',rest === 1 ? 'Include the other student with regular practice' :
            'Include the other ' + rest + ' students with regular practice');
        }
        const open = button(panel, 'Review individual lists', () => preparePersonal(personal,!!include?.checked));
        open.id = 'weekly-lists';
        if (include) {
          const help = add(panel,'p','Enter class materials once for the others. Each student gets one lesson at their own settings.','small');
          help.id = 'weekly-class-help';
          help.hidden = true;
          include.onchange = () => {
            help.hidden = !include.checked;
            open.textContent = include.checked ? 'Review class lesson' : 'Review individual lists';
            if (include.checked) open.setAttribute('aria-describedby',help.id);
            else open.removeAttribute('aria-describedby');
          };
        }
      }
      let remaining;
      if (attention.length) add(box, 'h3', 'Students to check (' + attention.length + ')');
      for (const [i,item] of attention.entries()) {
        if (i === 5) {
          remaining = add(box, 'details');
          add(remaining, 'summary', 'See ' + many(attention.length-i,'more student','more students'));
        }
        const line = add(remaining || box, 'div', '', 'weekly-row');
        button(line, item.code, () => reveal(item.code)).className = 'bare';
        add(line, 'span', item.reason, 'small');
      }
      const other = rows.filter(row => !practiced.includes(row.code));
      if (other.length) {
        const missing = add(box, 'details', '', 'weekly-other');
        add(missing, 'summary', 'Without matching practice this week (' + other.length + ')');
        add(missing, 'p', 'Check for other results or open a student to review. A missing match does not tell you how the student performed.', 'small');
        for (const row of other) {
          const line = add(missing, 'div', '', 'weekly-row');
          button(line, row.code, () => reveal(row.code)).className = 'bare';
          add(line, 'span', row.trial ? 'Trial recorded separately' : readers.some(r=>r.code === row.code) ? 'Read a passage instead' : row.otherCount ? 'See other practice' : row.profile.focus === 'read_along' ? 'Review by observation' :
            row.days.length ? 'Earlier practice only' : row.excluded ? 'Check the file or level' :
              row.checkIn ? 'Waiting for new practice' : 'Check for results', 'small');
        }
      }
      if (groups.length) {
        add(box, 'h3', 'Practice together');
        let offset = 0;
        const list = add(box, 'div');
        const more = button(box, 'Show more groups', next);
        more.className = 'bare';
        function next() {
          for (const idea of groups.slice(offset, offset + 3)) groupPicker(list, idea);
          offset += 3;
          more.hidden = offset >= groups.length;
        }
        next();
      }
    }
    return { pathways, comparison, trialComparison, overview };
  }
  w.AlloPacketClassPlanning = { create, literacyDiLinks, mathDiLinks, appendDiLinks };
})(window);
