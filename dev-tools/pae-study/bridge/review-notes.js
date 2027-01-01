// Each language has a separate working copy. The same UI item in the
// priority and full lists always has one review. No browser storage or upload.
const verdicts = new Map([['', 'Not yet checked'], ['clear', 'Clear'], ['words', 'Check wording'],
  ['sound', 'Check audio'], ['both', 'Check wording and audio']]);
const draft = new Map(languages.map(item => [item.code, new Map()]));
const rowInfo = new WeakMap();
const format = 'pae-language-review-v1';
let edits = 0;
function knownItems(code) {
  const lang = languages.find(item => item.code === code);
  const keys = [...Object.keys(ui[code]), ...['libraryNote','voiceNote'].filter(key => lang[key])];
  return new Set([
    ...keys.map(id => 'text.' + id), ...words.map(([id]) => 'word.' + id), ...replies.map(([id]) => 'choice.' + id),
    ...recordingSections.flatMap(group => group.items.map(item => item.id))
  ]);
}
function updateReview(row) {
  const { code, id } = rowInfo.get(row);
  const marked = draft.get(code).get(id);
  const needs = marked && marked.result !== 'clear';
  row.classList.toggle('flagged', !!needs);
  row.classList.toggle('checked', marked?.result === 'clear');
  row.querySelector('.printed-note').textContent = marked ?
    verdicts.get(marked.result) + (marked.note ? '\n' + marked.note : '') : '';
  const note = row.querySelector('.note-tools textarea');
  if (note) note.hidden = !needs;
}
function addFields(row) {
  if (row.querySelector('.note-tools')) return;
  const { code, id, key } = rowInfo.get(row);
  const fields = make('div', '');
  fields.className = 'note-tools';
  const select = make('select', '');
  select.setAttribute('aria-label', 'Review result for ' + key);
  for (const [value, label] of verdicts) select.add(new Option(label, value));
  const note = make('textarea', '');
  note.maxLength = 400;
  note.rows = 2;
  note.dir = 'auto';
  note.setAttribute('aria-label', 'Suggested correction for ' + key);
  note.placeholder = 'Suggested correction, no names';
  const entries = draft.get(code);
  select.value = entries.get(id)?.result || '';
  note.value = entries.get(id)?.note || '';
  function remember() {
    edits++;
    el('note-notice').textContent = '';
    el('script-notice').textContent = '';
    if (select.value) entries.set(id, { result: select.value, note: note.hidden ? '' : note.value });
    else entries.delete(id);
    updateReview(row);
  }
  select.onchange = () => {
    note.hidden = !select.value || select.value === 'clear';
    remember();
    // Keep the active item in view while a reviewer is typing a correction.
    filterRows(row);
  };
  note.oninput = remember;
  fields.append(select, note);
  row.querySelector('.key').append(fields);
  updateReview(row);
}
function attachReview(row, label, id, code, key, english, local) {
  rowInfo.set(row, { code, id, key, match: [key, english, local].join(' ').normalize().toLowerCase() });
  const note = make('span', '');
  note.className = 'printed-note';
  note.dir = 'auto';
  label.append(note);
}
function filterRows(keep) {
  const filter = el('filter').value;
  const query = el('find-item').value.trim().normalize().toLowerCase();
  const items = draft.get(el('language').value);
  const recording = selectedRecordings();
  const rows = Array.from(el(recording ? recording.panel + '-rows' : 'rows').children);
  let clear = 0, flagged = 0, shown = 0;
  for (const row of rows) {
    const info = rowInfo.get(row);
    const result = items.get(info.id)?.result;
    const needs = result && result !== 'clear';
    if (needs) flagged++;
    if (result === 'clear') clear++;
    row.hidden = row !== keep && (!info.match.includes(query) || (filter === 'pending' && !!result) || (filter === 'flagged' && !needs));
    if (!row.hidden) {
      shown++;
      if (!recording && el('review-notes').open) addFields(row);
      if (row !== keep) updateReview(row);
    }
  }
  el('no-rows').hidden = !!shown;
  el('review-status').textContent = shown + ' shown · ' + clear + ' clear · ' + flagged + ' flagged · ' +
    (rows.length - flagged - clear) + ' unchecked in this section · ' + items.size + ' marked for ' + el('language').selectedOptions[0].text;
}
el('review-notes').ontoggle = () => {
  document.body.classList.toggle('taking-notes', el('review-notes').open);
  filterRows();
};
el('find-item').oninput = el('filter').onchange = () => { stop(); filterRows(); };
el('save-notes').onclick = () => {
  stop();
  const language = el('language').value;
  const items = [...draft.get(language)].map(([id, value]) => ({ id, result:value.result, note:value.note.trim() }));
  if (!items.length) { el('note-notice').textContent = 'Mark at least one item in this language before saving.'; return; }
  const link = make('a', '');
  const body = JSON.stringify({ format, edition, language, items }, null, 2);
  const url = URL.createObjectURL(new Blob([body], {type: 'application/json'}));
  link.href = url;
  link.download = 'PAE-language-review-' + language + '.json';
  document.body.append(link);
  try {
    link.click();
    el('note-notice').textContent = 'Check your downloads for ' + link.download + ' with ' + items.length + ' marked items.';
  } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
};
// The first prompts and the paper cards are subsets, not separate reviews.
// Build the counts and next action from the same IDs as the current edition.
function reviewProgress(message = '') {
  stop();
  clearFlaggedScript();
  const list = el('progress-list');
  list.replaceChildren();
  for (const lang of languages) {
    const { code, englishName, name } = lang;
    const entries = draft.get(code);
    const all = [...knownItems(code)];
    const priority = [...first, 'voiceNote', 'libraryNote'].map(key => 'text.' + key).filter(id => all.includes(id));
    const flagged = id => entries.has(id) && entries.get(id).result !== 'clear';
    const unchecked = id => !entries.has(id);
    const row = make('tr', '');
    const label = make('th', englishName);
    label.scope = 'row';
    if (name !== englishName) {
      const native = make('bdi', name);
      native.lang = code;
      native.dir = lang.dir;
      label.append(native);
    }
    function counts(title, ids) {
      const cell = make('td', '');
      const mobile = make('span', title);
      mobile.className = 'column-name';
      mobile.setAttribute('aria-hidden', 'true');
      const pending = ids.filter(unchecked).length;
      const issues = ids.filter(flagged).length;
      const remaining = make('span', pending + ' unchecked');
      const needsWork = make('span', issues + ' flagged');
      if (issues) needsWork.className = 'attention';
      cell.append(mobile, remaining, needsWork);
      return cell;
    }
    const action = make('td', '');
    action.className = 'next';
    const id = priority.find(flagged) || all.find(flagged) || priority.find(unchecked) || all.find(unchecked);
    const issue = id && flagged(id);
    const button = make('button', !id ? 'View items' : issue ? 'Check flags' : 'Keep checking');
    button.type = 'button';
    button.setAttribute('aria-label', button.textContent + ' · ' + englishName);
    button.onclick = () => {
      el('language').value = code;
      const recording = recordingSections.find(group => id?.startsWith(group.key + '.'));
      el('section').value = recording ? recording.key : priority.includes(id) ? 'first' :
        id?.startsWith('word.') ? 'words' : id?.startsWith('choice.') ? 'replies' : 'all';
      el('filter').value = !id ? 'all' : issue ? 'flagged' : 'pending';
      el('overview').hidden = true;
      el('individual').hidden = false;
      el('review-notes').open = true;
      render();
      // The notes controls can fill a phone screen. Put the selected recordings within reach.
      if (recording) {
        const summary = el(recording.panel + '-summary');
        summary.focus();
        summary.scrollIntoView?.({ block:'start' });
      } else el('heading').focus();
    };
    action.append(button);
    row.append(label, counts('Start and safety', priority), counts('All items', all), action);
    list.append(row);
  }
  el('batch-notice').textContent = message;
  el('individual').hidden = true;
  el('overview').hidden = false;
  el('progress-title').focus();
}
el('show-progress').onclick = () => reviewProgress();
el('back-to-review').onclick = () => {
  el('overview').hidden = true;
  el('individual').hidden = false;
  el('show-progress').focus();
};
function clearFlaggedScript() {
  document.body.classList.remove('printing-flagged-script');
  const sheet = el('flagged-script-sheet');
  if (sheet) {
    sheet.hidden = true;
    sheet.replaceChildren();
  }
}
function flaggedRecordingItems(code) {
  const entries = draft.get(code);
  const langObj = languages.find(item => item.code === code);
  if (!entries || !langObj) return [];
  const usesExtraAudio = typeof langObj.extraAudio === 'boolean'
    ? langObj.extraAudio
    : (typeof langObj.libraryRecorded === 'boolean' ? !langObj.libraryRecorded : !langObj.recorded);
  const localPrompts = localRecordings[code] || {};
  const firstSet = new Set(first);
  const items = [];
  const pushIfFlagged = (id, section, english, local, localLang, localDir, audioFile) => {
    const marked = entries.get(id);
    if (!marked || (marked.result !== 'sound' && marked.result !== 'both')) return;
    items.push({
      id,
      section,
      verdict: marked.result,
      english: english || '',
      local: local || '',
      localLang,
      localDir,
      note: (marked.note || '').trim(),
      audioFile: audioFile || ''
    });
  };
  for (const key of first) {
    const file = code === 'en' ? (recordings[key] || '') : (localPrompts[key] || '');
    pushIfFlagged('text.' + key, 'Start and safety', ui.en[key], ui[code]?.[key], code, langObj.dir, file);
  }
  if (langObj.voiceNote) {
    pushIfFlagged('text.voiceNote', 'Start and safety',
      'Guided phrases and core instructions include recorded English and home-language audio (draft synthetic speech awaiting fluent review). Additional prompts use voices installed on this device.',
      langObj.voiceNote, code, langObj.dir, '');
  }
  if (langObj.libraryNote) {
    pushIfFlagged('text.libraryNote', 'Start and safety', 'The full study library opens in English.', langObj.libraryNote, code, langObj.dir, '');
  }
  for (const key of Object.keys(ui.en)) {
    if (firstSet.has(key)) continue;
    const file = code === 'en' ? (recordings[key] || '') : (localPrompts[key] || '');
    pushIfFlagged('text.' + key, 'All interface text', ui.en[key], ui[code]?.[key], code, langObj.dir, file);
  }
  for (const [id, word] of words) {
    const nativePattern = usesExtraAudio ? word.extraNative : word.native;
    const file = code === 'en'
      ? (word.audio || '')
      : (langObj.recorded && nativePattern ? nativePattern.replace('@', code) : '');
    const localText = code === 'en' ? (word.example || word.en) : (word.meaning?.[code] || '');
    pushIfFlagged('word.' + id, 'Words and phrases', word.en, localText, code, langObj.dir, file);
  }
  for (const [key, label, spokenText, source] of replies) {
    pushIfFlagged('choice.' + key, 'Spoken answer choices', label, spokenText, 'en', 'ltr', source || '');
  }
  for (const item of recordingSections[0].items) {
    pushIfFlagged(item.id, 'Library audio guides', item.en, item.local?.[code] || '', code, langObj.dir, item.audio?.[code] || '');
  }
  for (const item of recordingSections[1].items) {
    pushIfFlagged(item.id, 'Everyday math prompts', item.en, item.local?.[code] || '', code, langObj.dir, item.audio?.[code] || '');
  }
  return items;
}
function printFlaggedScript() {
  stop();
  clearFlaggedScript();
  const code = el('language').value;
  const langObj = languages.find(item => item.code === code);
  const items = flaggedRecordingItems(code);
  const notice = el('script-notice');
  if (!items.length) {
    notice.textContent = 'No items are flagged for re-recording in ' + langObj.englishName +
      '. Mark items as Check audio or Check wording and audio first.';
    return;
  }
  notice.textContent = '';
  const sheet = el('flagged-script-sheet');
  sheet.replaceChildren();
  const eyebrow = make('p', 'AlloFlow · Learning Lab · Recording Script Only');
  eyebrow.className = 'script-eyebrow';
  const title = make('h2', 'Recording script · ' + langObj.englishName);
  title.id = 'flagged-script-title';
  if (langObj.name !== langObj.englishName) {
    const native = make('bdi', langObj.name);
    native.lang = langObj.code;
    native.dir = langObj.dir;
    title.append(native);
  }
  title.append(document.createTextNode(' · ' + items.length + (items.length === 1 ? ' flagged item' : ' flagged items')));
  const lead = make('p', 'Items flagged for re-recording only (Check audio / Check wording and audio). Unchecked, clear, and wording-only items are omitted. Leave out learner names.');
  lead.className = 'script-lead';
  const table = make('table', '');
  table.className = 'script-table';
  table.setAttribute('aria-label', 'Flagged items for re-recording');
  const thead = make('thead', '');
  const headRow = make('tr', '');
  for (const [colIdx, colTitle] of ['Done', 'Item ID & section', 'English text', (code === 'en' ? 'English' : langObj.englishName) + ' script & note'].entries()) {
    const th = make('th', colTitle);
    th.scope = 'col';
    if (colIdx === 0) th.className = 'script-check';
    headRow.append(th);
  }
  thead.append(headRow);
  const tbody = make('tbody', '');
  tbody.id = 'flagged-script-rows';
  for (const item of items) {
    const tr = make('tr', '');
    tr.dataset.scriptId = item.id;
    tr.dataset.scriptSection = item.section;
    const checkCell = make('td', '');
    checkCell.className = 'script-check';
    const box = make('span', '');
    box.className = 'check-box';
    box.setAttribute('aria-hidden', 'true');
    checkCell.append(box);

    const metaCell = make('td', '');
    metaCell.className = 'script-meta';
    const idCode = make('code', item.id);
    idCode.className = 'script-id';
    const secSpan = make('span', item.section);
    secSpan.className = 'script-section';
    const verdictSpan = make('span', verdicts.get(item.verdict));
    verdictSpan.className = 'script-verdict';
    metaCell.append(idCode, secSpan, verdictSpan);
    if (item.audioFile) {
      const audioSpan = make('span', item.audioFile);
      audioSpan.className = 'script-audio';
      metaCell.append(audioSpan);
    }

    const enCell = make('td', '');
    enCell.className = 'script-en';
    const enSpan = make('span', item.english);
    enSpan.className = 'script-text';
    enSpan.lang = 'en';
    enSpan.dir = 'ltr';
    enCell.append(enSpan);

    const localCell = make('td', '');
    localCell.className = 'script-local';
    const localSpan = make('span', item.local);
    localSpan.className = 'script-text';
    localSpan.lang = item.localLang;
    localSpan.dir = item.localDir;
    localCell.append(localSpan);
    if (item.note) {
      const noteEl = make('p', (item.verdict === 'both' ? 'Suggested wording / note: ' : 'Audio note: ') + item.note);
      noteEl.className = 'script-note';
      noteEl.dir = 'auto';
      localCell.append(noteEl);
    }
    tr.append(checkCell, metaCell, enCell, localCell);
    tbody.append(tr);
  }
  table.append(thead, tbody);
  sheet.append(eyebrow, title, lead, table);
  sheet.hidden = false;
  document.body.classList.add('printing-flagged-script');
  window.print();
}
el('print-overview').onclick = () => { clearFlaggedScript(); window.print(); };
el('print-flagged-script').onclick = printFlaggedScript;
window.addEventListener('afterprint', clearFlaggedScript);
el('load-notes').onclick = () => { stop(); el('file-notes').click(); };
el('file-notes').onchange = async event => {
  const files = Array.from(event.target.files);
  event.target.value = '';
  if (!files.length || el('load-notes').disabled) return;
  const notice = el('note-notice');
  if (files.length > languages.length) {
    notice.textContent = 'Choose up to ' + languages.length + ' files at once. No notes changed.';
    return;
  }
  el('load-notes').disabled = el('show-progress').disabled = true;
  const before = edits;
  try {
    // Read the whole batch before working on the open reviews. Validation
    // and merging below run in one turn, so any conflict leaves all intact.
    const batch = [];
    for (const file of files) {
      if (file.size > 1000000) throw Error('Large file');
      batch.push(JSON.parse(await file.text()));
    }
    if (before !== edits) {
      notice.textContent = 'The open review changed while reading files. Your edits are here. Please open the files again.';
      return;
    }
    const pending = new Map();
    for (const data of batch) {
      if (data.format !== format || !draft.has(data.language) || !Array.isArray(data.items) || !data.items.length) throw Error('Wrong file');
      if (data.edition !== edition) {
        notice.textContent = 'Different wording or recordings. Open this review with its original kit. No notes changed.';
        return;
      }
      const allowed = knownItems(data.language);
      const next = pending.get(data.language) || new Map(draft.get(data.language));
      for (const item of data.items) {
        if (!allowed.delete(item.id) || !item.result || !verdicts.has(item.result) || typeof item.note !== 'string' ||
            item.note.length > 400 || (item.result === 'clear' && item.note)) throw Error('Invalid review');
        const prior = next.get(item.id);
        if (prior && (prior.result !== item.result || prior.note.trim() !== item.note.trim())) {
          notice.textContent = 'Reviews disagree on ' + data.language + ' · ' + item.id + '. No notes changed. Use a separate tab to compare.';
          return;
        }
        next.set(item.id, { result:item.result, note:item.note });
      }
      pending.set(data.language, next);
    }
    for (const [code, items] of pending) draft.set(code, items);
    const [data] = batch;
    if (batch.length > 1) {
      // Refresh the existing section as well, for a return via Back.
      render();
      reviewProgress('Opened ' + batch.length + ' files. Identical marks count once.');
    } else {
      el('language').value = data.language;
      el('filter').value = 'all';
      render();
      notice.textContent = 'Opened ' + data.items.length + ' marked items. Choose a section to continue.';
    }
  } catch (_) {
    notice.textContent = 'Use a valid PAE language review file. No notes changed.';
  } finally {
    el('load-notes').disabled = el('show-progress').disabled = false;
  }
};
