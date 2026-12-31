// Aggregate evaluation of three seasonal benchmark windows. Staff-side only.
// No raw identifier, free text, packet name or per-student score enters an export.
(function (root) {
  'use strict';
  const MIN = 10;
  const WINDOWS = ['Fall', 'Winter', 'Spring'];
  const PAIRS = [[0, 1], [1, 2], [0, 2]];
  const MEASURES = {
    orf: ['Oral reading fluency', 'words correct/min', 'wcpm'],
    maze: ['Maze reading', 'correct choices', 'items_correct'],
    math: ['Math computation', 'digits correct/min', 'digits_correct_per_minute'],
    arithmetic: ['Foundational arithmetic', 'digits correct/min', 'digits_correct_per_minute'],
    missing: ['Missing number', 'items correct', 'items_correct'],
    quantity: ['Quantity discrimination', 'items correct', 'items_correct'],
    nwf: ['Nonsense word fluency', 'letter sounds correct/min', 'cls_per_min'],
    lnf: ['Letter naming fluency', 'letters correct/min', 'lpm'],
    ran: ['Rapid naming', 'seconds', 'seconds'],
    ranRate: ['Rapid naming', 'items/min', 'items_per_min'],
    percent: ['Comparable assessment', 'percent correct', 'percent']
  };
  const PROBES = {
    orf: 'orf', cbm_orf_wcpm: 'orf', maze_correct_3m: 'maze', math_dcpm: 'math',
    missing_number: 'missing', quantity_discrimination: 'quantity', nwf: 'nwf',
    nwf_cls: 'nwf', cbm_nwf_cls: 'nwf', lnf: 'lnf', cbm_lnf_lpm: 'lnf',
    ran: 'ran', cbm_ran_sec: 'ran', cbm_ran_ipm: 'ranRate'
  };
  const SOURCES = {
    study: 'RTI · audited benchmark forms A, B and C',
    probes: 'Local results · dated probes in standard windows',
    sheet: 'Staff input · matched seasonal scores',
    example: 'SAMPLE ONLY · fictional comparison',
    practice: 'TRAINING ONLY · practice study'
  };
  const WARNING = 'Descriptive change only. A one-group comparison cannot establish impact, WWC review status or ESSA Tier III evidence. Check missing data, form comparability, access and other instruction with an evaluator.';
  const METHOD = 'Each interval uses learners with both scores. Blank scores are missing. Change is post minus pre. Hedges’ g uses the paired group’s sample pretest SD and J ≈ 1 − 3/(4n − 5). Positive g favors improvement, including shorter naming times. The WWC-style improvement index is 100 × (Φ(g) − 0.5) percentile points under a normal model. A flat baseline leaves both indices undefined.';
  const PRIVACY = 'Cells need at least 10 matched learners. One small cohort hides all cohort rows for that interval. Keep the local code key separate and review disclosure risk across releases.';
  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const score = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1000000;
  const need = (value, msg) => { if (!value) throw new Error(msg); };
  const neutral = group => /^G\d{1,4}$/.test(group) ? group : 'Uncoded';
  const validYear = y => Number.isInteger(y) && y >= 2000 && y <= 2098;
  const validGrade = g => /^(K|[1-9]|1[0-2])$/.test(g) ? String(g) : '';
  const firstOfYear = date => date.getFullYear() - (date.getMonth() < 7 ? 1 : 0);
  function defaults(y) {
    return [[y + '-09-01', y + '-10-15'], [(y + 1) + '-01-01', (y + 1) + '-02-15'],
      [(y + 1) + '-04-15', (y + 1) + '-06-15']];
  }
  // Approximation to the standard normal CDF, maximum absolute error < 8e-8.
  function improvement(g) {
    if (!g) return 0;
    const x = Math.abs(g), t = 1 / (1 + 0.2316419 * x);
    const tail = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * t *
      (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return Math.sign(g) * 100 * Math.max(0, 0.5 - tail);
  }
  function compare(rows, a, b, lower) {
    let n = 0, pre = 0, post = 0, sumSquares = 0;
    for (const row of rows) {
      const u = row.scores[a], v = row.scores[b];
      if (!score(u) || !score(v)) continue;
      n++;
      const d = u - pre;
      pre += d / n;
      post += (v - post) / n;
      sumSquares += d * (u - pre);
    }
    if (n < MIN) return null;
    const sd = Math.sqrt(sumSquares / (n - 1));
    const change = post - pre;
    const g = sd > 0 ? (lower ? -1 : 1) * (1 - 3 / (4 * n - 5)) * change / sd : null;
    return { n, pre, post, change, sd, g, index: g == null ? null : improvement(g) };
  }
  function report(input) {
    const { rows, measure, source, year } = input;
    need(has(MEASURES, measure) && has(SOURCES, source) && validYear(year), 'Check the measure and starting year.');
    const [name, unit] = MEASURES[measure], lower = measure === 'ran';
    const groups = new Map(), codes = new Set();
    for (const row of rows) {
      need(typeof row.code === 'string' && row.code.trim() && !codes.has(row.code), 'Use one row per distinct study code.');
      codes.add(row.code);
      const cohort = neutral(row.group);
      if (!groups.has(cohort)) groups.set(cohort, []);
      groups.get(cohort).push(row);
    }
    const cells = [], withheld = [], hiddenSplits = [];
    for (const [a, b] of PAIRS) {
      const from = WINDOWS[a], to = WINDOWS[b], period = from + ' → ' + to;
      const overall = compare(rows, a, b, lower);
      if (!overall) { withheld.push(period); continue; }
      cells.push({ from, to, cohort: 'All', ...overall });
      if (groups.size < 2) continue;
      const splits = [];
      for (const [cohort, members] of groups) {
        const stats = compare(members, a, b, lower);
        if (!stats) { hiddenSplits.push(period); break; }
        splits.push({ from, to, cohort, ...stats });
      }
      if (splits.length === groups.size) cells.push(...splits.sort((x, y) => x.cohort.localeCompare(y.cohort, 'en', { numeric: true })));
    }
    return { source: SOURCES[source], grade: validGrade(input.grade), schoolYear: year + '–' + (year + 1),
      name, unit, lower, cells, withheld, hiddenSplits };
  }
  function fromStudy(db, checked) {
    // The caller supplies T.audit(db).good so exposure, duplicates, flag and
    // administration rules stay identical to the current RTI study.
    const records = new Map(db.roster.map(r => [r.code, { code: r.code, group: r.group, scores: [null, null, null] }]));
    checked.good.forEach((season, i) => {
      for (const r of season) {
        const found = records.get(r.code);
        if (found) found.scores[i] = r.score;
      }
    });
    return report({ source: db.demo || db.config.rehearsal ? 'practice' : 'study',
      measure: db.config.measure, grade: db.config.grade, year: db.config.year, rows: [...records.values()] });
  }
  // Keep units, grades, assessment series, timing and school years separate.
  // Hold a learner/window if more than one return competes for that slot.
  function fromSessions(sessions, cohorts) {
    const sets = new Map();
    for (const s of sessions) {
      if (!s || s.mode !== 'probe' || !has(PROBES, s.measure) || !score(s.value) || !s.packetId || !s.score ||
        s.untimed || s.dateFromFile || s.integrity === 'changed' || s.form === 'custom' || /^math-custom-/.test(s.packetId) || s.qrShort >= 2 ||
        s.attempt > 1 || s.score.attempt > 1 || s.score.noScore || s.score.recounted || s.score.untimed ||
        s.score.pauses > 0 || s.score.hiddenS > 0 || (s.score.completion && !['time', 'complete'].includes(s.score.completion)) ||
        !/^20\d\d-\d\d-\d\d$/.test(s.date) || typeof s.learner !== 'string' || !s.learner.trim()) continue;
      // The Results reader supplies review flags separately from provenance
      // notes. Paper examiner is a mode, so keep it in a separate series.
      const flags = Array.isArray(s.score.flags) ? s.score.flags : [];
      if (flags.some(flag => flag && flag !== 'paper_examiner')) continue;
      const date = new Date(s.date + 'T00:00:00Z');
      if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== s.date) continue;
      const year = date.getUTCFullYear() - (date.getUTCMonth() < 7 ? 1 : 0);
      const m = PROBES[s.measure], grade = validGrade(s.grade);
      if (!validYear(year) || s.unit !== MEASURES[m][2]) continue;
      const i = defaults(year).findIndex(w => w[0] <= s.date && w[1] >= s.date);
      if (i < 0) continue;
      const key = JSON.stringify([year, s.measure, s.packetId, s.grade || '', s.score.timeLimitS,
        s.score.scoringVersion, s.score.deliveryMode, flags.includes('paper_examiner')]);
      if (!sets.has(key)) sets.set(key, { year, grade, measure: m, members: new Map() });
      const members = sets.get(key).members, code = s.learner.trim();
      if (!members.has(code)) members.set(code, { code, group: cohorts && cohorts.get(code), scores: [null, null, null] });
      const slots = members.get(code).scores;
      slots[i] = slots[i] === null ? s.value : undefined;
    }
    return [...sets.values()].map(s => report({ ...s, rows: [...s.members.values()], source: 'probes' }));
  }
  const HEADER = 'code,cohort,fall,winter,spring';
  function fromCsv(text, measure, year) {
    need(typeof text === 'string' && text.length <= 512000, 'Use a CSV of at most 500 KiB.');
    const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    need(lines.shift().trim().toLowerCase() === HEADER, 'Use the five column headings shown, in order.');
    need(lines.length > 0 && lines.length <= 4998, 'Use 1 to 4,998 rows in this local study.');
    const rows = lines.map((line, i) => {
      const values = line.split(',').map(v => v.trim());
      const [code, group] = values;
      const where = 'Row ' + (i + 2) + ' needs ';
      need(values.length === 5 && /^[A-Za-z]\d{3,8}$/.test(code), where + 'five columns and a study code like P014.');
      need(!group || /^G\d{1,4}$/.test(group), where + 'a neutral tag like G1 or a blank cohort.');
      const scores = values.slice(2).map(v => {
        if (!v) return null;
        need(/^\d{1,7}(?:\.\d{1,6})?$/.test(v) && score(Number(v)) && (measure !== 'percent' || Number(v) <= 100),
          where + 'a score within range or an empty cell.');
        return Number(v);
      });
      return { code: code.toUpperCase(), group, scores };
    });
    return report({ source: 'sheet', rows, measure, year });
  }
  function example() {
    const rows = Array.from({ length: 32 }, (_, i) => {
      const start = 56 + i * 7 % 25;
      return { code: 'X' + i, group: i % 2 ? 'G1' : 'G2', scores: [start, i === 3 ? null : start + i % 11 - 2, start + i % 13] };
    });
    return report({ source: 'example', year: 2026, rows, measure: 'orf', grade: '3' });
  }
  const fmt = (v, places = 2) => v == null ? '—' : String(Number(v.toFixed(places)));
  function gaps(r) {
    return [r.withheld.length ? 'Fewer than 10 pairs or no results for ' + r.withheld.join(', ') + '.' : '',
      r.hiddenSplits.length ? 'Cohorts withheld for ' + r.hiddenSplits.join(', ') + '.' : ''].filter(Boolean).join(' ');
  }
  function label(r) {
    return [r.schoolYear, r.grade ? 'Grade ' + r.grade : '', r.name + ' (' + r.unit + ')', r.lower ? 'Lower is better' : 'Higher is better'].filter(Boolean).join(' · ');
  }
  const columns = ['Window', 'Cohort', 'Pairs', 'Pre', 'Post', 'Change', 'Pre SD', 'g', 'Index (pp)'];
  const fields = c => [c.from + ' → ' + c.to, c.cohort, c.n, fmt(c.pre), fmt(c.post), fmt(c.change), fmt(c.sd), fmt(c.g, 3), fmt(c.index, 1)];
  function csv(r) {
    need(r.cells.length, 'At least 10 pairs are required for an export.');
    // All string fields come from closed enumerations. No import text or IDs.
    const rows = [['source', 'school_year', 'grade', 'measure', 'unit', 'better', 'from', 'to', 'cohort',
      'matched_n', 'mean_pre', 'mean_post', 'mean_change_post_minus_pre', 'pre_sample_sd', 'hedges_g_pre_sd_improvement',
      'wwc_style_index_percentile_points', 'index_status', 'design', 'suppression']];
    for (const c of r.cells) rows.push([r.source, r.schoolYear, r.grade, r.name, r.unit, r.lower ? 'lower' : 'higher',
      c.from, c.to, c.cohort, c.n, ...[c.pre, c.post, c.change, c.sd, c.g, c.index].map(v => v == null ? '' : fmt(v, 6)),
      c.g == null ? 'undefined: zero baseline variance' : 'J = 1 - 3/(4n - 5)', 'paired descriptive only, no causal or tier finding', gaps(r)]);
    return rows.map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n') + '\r\n';
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function brief(r) {
    need(r.cells.length, 'At least 10 pairs are required for an export.');
    const headRow = '<tr>' + columns.map(v => '<th scope="col">' + esc(v) + '</th>').join('') + '</tr>';
    const bodyRow = values => '<tr>' + values.map((v, j) => j === 0 ? '<th scope="row">' + esc(v) + '</th>' : '<td>' + esc(v) + '</td>').join('') + '</tr>';
    return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'">' +
      '<title>Seasonal growth | Pilot brief</title><style>:root{color-scheme:light}@page{margin:14mm}body{font:16px/1.45 system-ui,sans-serif;color:#172f42;background:#fff;margin:3% auto;padding:0 3%;max-width:60rem}h1,h2{line-height:1.15}h1{margin:.3em 0}h2{font-size:1.12em}strong{color:#11635c}table{border-collapse:collapse;white-space:nowrap;width:100%;font-variant-numeric:tabular-nums}caption{text-align:left;font-weight:600;padding:.35em 0}div{overflow:auto}th,td{padding:.55em .35em;text-align:right;border-bottom:1px solid #a9bcc4}th:first-child,td:first-child{text-align:left}thead th{background:#e4f1f0}tbody th{font-weight:600}tr{break-inside:avoid}aside{border-left:4px solid #16706d;padding:.4em 1em}footer{border-top:1px solid #a9bcc4;padding-top:1em;margin-top:1.2em;font-size:.9em}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,th,td,aside,footer{background:Canvas;color:CanvasText;border-color:CanvasText}}@media print{body{font-size:10pt;margin:0;padding:0;color:#000;background:#fff}strong{color:#000}table{font-size:9pt}thead th{background:#eee;color:#000}div{overflow:visible}thead{display:table-header-group}}</style><body><main>' +
      '<strong>' + esc(r.source) + '</strong><h1>Seasonal growth</h1><p>' + esc(label(r)) + '</p><div><table><caption>Paired means and improvement index in percentile points</caption><thead>' + headRow +
      '</thead><tbody>' + r.cells.map(c => bodyRow(fields(c))).join('') + '</tbody></table></div><p>' + esc(gaps(r)) + '</p>' +
      '<h2>Reading the comparison</h2><p>' + esc(METHOD) + '</p><aside>' + esc(WARNING) + '</aside>' +
      '<h2>Discuss before the next window</h2><p>Who missed a check? What changed in instruction or testing? Which independent outcome and comparison would test the same claim?</p></main>' +
      '<footer>' + esc(PRIVACY) + '</footer></body></html>';
  }
  function mount(host, options) {
    if (!host) return;
    const doc = host.ownerDocument;
    function add(parent, tag, text, cls) {
      const node = doc.createElement(tag);
      if (text) node.textContent = text;
      if (cls) node.className = cls;
      parent.appendChild(node);
      return node;
    }
    function button(parent, title, fn, primary) {
      const b = add(parent, 'button', title, primary ? 'btn btn-primary' : 'btn');
      b.type = 'button';
      b.addEventListener('click', fn);
      return b;
    }
    function select(parent, title, items) {
      const s = add(add(parent, 'label', title), 'select');
      items.forEach(([v, label]) => { add(s, 'option', label).value = v; });
      return s;
    }
    function save(file, data, type) {
      const link = add(host, 'a');
      const url = URL.createObjectURL(new Blob([data], { type: type + ';charset=utf-8' }));
      link.href = url;
      link.download = file;
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
    host.replaceChildren();
    const box = add(host, 'section', '', 'af-pilot');
    add(box, 'h3', 'Pilot evaluation · Fall → Winter → Spring');
    const local = !options.study;
    add(box, 'p', local
      ? 'Use comparable benchmark scores for one school year. Weekly usage, instructional steps and six-week charts cannot substitute for seasonal checks.'
      : 'These comparisons use all three windows of the open study. Held records, alternate forms and monitoring checks stay out. Set neutral cohort tags such as G1 and G2 on the roster.', 'hint');
    const reports = local ? fromSessions(options.sessions || [], options.cohorts) : [options.study];
    if (local && reports.length) {
      if (options.cohorts) add(box, 'p', 'To compare groups, open each learner in Classroom View and assign a pilot cohort. Tags clear when you replace these results or leave the page.', 'hint');
      add(box, 'p', 'Use the same assessment series, grade, unit, delivery mode and timing. Fall runs Sep 1–Oct 15, winter Jan 1–Feb 15 and spring Apr 15–Jun 15. Missing dates, changed files, repeated attempts, interruptions, flagged administrations and competing scores for a window are excluded.', 'hint');
    }
    if (options.demo) reports.push(example());
    const controls = add(box, 'div');
    const notice = add(box, 'p', '', 'hint');
    notice.setAttribute('role', 'status');
    const result = add(box, 'div');
    const methods = add(box, 'details');
    add(methods, 'summary', 'How are the change and effect size calculated?');
    add(methods, 'p', METHOD);
    add(methods, 'p', PRIVACY);
    add(box, 'p', WARNING, 'hint');
    function draw(r) {
      result.replaceChildren();
      if (!r) {
        notice.textContent = 'No matching seasonal series yet. Load comparable results or use the five-column file above.';
        return;
      }
      notice.textContent = r.source + ' · ' + label(r);
      if (r.cells.length) {
        const wrap = add(result, 'div', '', 'af-pilot-scroll');
        wrap.tabIndex = 0;
        wrap.setAttribute('role', 'region');
        wrap.setAttribute('aria-label', 'Paired results. Scroll for effect sizes.');
        const table = add(wrap, 'table');
        add(table, 'caption', 'Paired means and improvement index in percentile points');
        const header = add(add(table, 'thead'), 'tr');
        columns.forEach(v => { add(header, 'th', v).scope = 'col'; });
        const body = add(table, 'tbody');
        r.cells.forEach(c => {
          const row = add(body, 'tr');
          fields(c).forEach((v, j) => {
            if (!j) add(row, 'th', String(v)).scope = 'row';
            else add(row, 'td', String(v));
          });
        });
        if (r.cells.some(c => c.g == null)) add(result, 'p', 'A dash means the baseline has no variation.', 'hint');
        const actions = add(result, 'div', '', 'af-pilot-actions');
        const base = (r.source === SOURCES.example || r.source === SOURCES.practice ? 'SAMPLE-' : '') +
          'pilot-growth-' + r.schoolYear.slice(0, 4);
        button(actions, 'Save summary CSV', () => save(base + '.csv', csv(r), 'text/csv'), true);
        button(actions, 'Save printable brief', () => save(base + '.html', brief(r), 'text/html'));
        add(result, 'p', 'Open the saved brief offline and choose Print. Both files contain only group results.', 'hint');
      }
      if (gaps(r)) add(result, 'p', gaps(r), 'hint');
    }
    if (!local) {
      if (options.demo) {
        const sample = select(controls, 'Training view', [['0', 'Open sample study'], ['1', 'Separate fictional three-window example']]);
        sample.addEventListener('change', () => draw(reports[Number(sample.value)]));
      }
      draw(options.study);
      return;
    }
    const chooser = reports.length ? select(controls, 'Results to compare', reports.map((r, i) =>
      [String(i), (i + 1) + ' · ' + r.source + ' · ' + label(r)]).concat([['sheet', 'Separate local CSV']])) : null;
    const details = add(controls, 'details');
    details.open = !reports.length;
    add(details, 'summary', 'Use a separate cohort CSV');
    add(details, 'p', 'Use one row per learner, one measure and the same eligible group across windows. Use random study codes like P014 and optional G1 or G2 tags. Leave a missing score blank. Keep names and school IDs out. This file stays in this tab and replaces the preview only.', 'hint');
    add(details, 'code', HEADER);
    const optionsRow = add(details, 'div', '', 'af-pilot-options');
    const metric = select(optionsRow, 'Measure in the file', Object.entries(MEASURES).map(([k, m]) => [k, m[0] + ' (' + m[1] + ')']));
    const year = add(add(optionsRow, 'label', 'Starting year'), 'input');
    year.type = 'number';
    year.min = '2000';
    year.max = '2098';
    year.value = String(firstOfYear(new Date()));
    const file = add(add(details, 'label', 'Local seasonal scores (.csv)'), 'input');
    file.type = 'file';
    file.accept = '.csv,text/csv';
    const row = add(details, 'div', '', 'af-pilot-actions');
    let revision = 0;
    const reset = () => {
      revision++;
      year.removeAttribute('aria-invalid');
      file.removeAttribute('aria-invalid');
      if (chooser) chooser.value = 'sheet';
      result.replaceChildren();
      notice.textContent = 'Check the measure and year, then preview the file.';
    };
    metric.addEventListener('change', reset);
    year.addEventListener('input', reset);
    file.addEventListener('change', reset);
    if (chooser) chooser.addEventListener('change', () => {
      revision++;
      if (chooser.value === 'sheet') { details.open = true; reset(); return; }
      details.open = false;
      file.value = '';
      draw(reports[Number(chooser.value)]);
    });
    button(row, 'Preview CSV', async () => {
      reset();
      const before = revision, f = file.files[0];
      if (!f || f.size > 512000) { file.setAttribute('aria-invalid', 'true'); notice.textContent = 'Choose a CSV up to 500 KiB.'; return; }
      let text;
      try { text = await f.text(); }
      catch (_) { if (revision === before) { file.setAttribute('aria-invalid', 'true'); notice.textContent = 'Could not read this local file.'; } return; }
      if (before !== revision || !host.contains(box)) return;
      try { draw(fromCsv(text, metric.value, Number(year.value))); }
      catch (error) {
        if (!validYear(Number(year.value))) year.setAttribute('aria-invalid', 'true');
        else file.setAttribute('aria-invalid', 'true');
        notice.textContent = error.message;
      }
    }, true);
    button(row, 'Download blank template', () => save('pilot-template.csv', HEADER + '\r\n', 'text/csv'));
    draw(reports[0]);
    if (!options.cohorts || !reports.length) return;
    return function mountCohortEditor(drawer, code) {
      const panel = add(drawer, 'details', '', 'af-pilot');
      const caption = add(panel, 'summary');
      const tags = options.cohorts;
      const labelTag = () => { caption.textContent = 'Pilot cohort' + (tags.has(code) ? ' · ' + tags.get(code) : ' · Optional'); };
      labelTag();
      add(panel, 'p', 'Use neutral tags such as G1 and G2. Leave blank to remove a tag. Keep the meaning of each group private. Tags apply only to the loaded scores in this tab.', 'hint');
      const actions = add(panel, 'div', '', 'af-pilot-actions');
      const input = add(add(actions, 'label', 'Cohort tag'), 'input');
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.value = tags.get(code) || '';
      const status = add(panel, 'p', '', 'hint');
      status.setAttribute('role', 'status');
      const applyBtn = button(actions, 'Apply tag', () => {
        if (!host.contains(box) || !drawer.contains(panel)) return;
        const value = input.value.trim().toUpperCase();
        if (value && !/^G\d{1,4}$/.test(value)) {
          input.setAttribute('aria-invalid', 'true');
          status.textContent = 'Use G and one to four digits. The saved tag has not changed.';
          input.focus();
          return;
        }
        input.removeAttribute('aria-invalid');
        input.value = value;
        if (value) tags.set(code, value);
        else tags.delete(code);
        labelTag();
        fromSessions(options.sessions, tags).forEach((r, i) => { reports[i] = r; });
        if (chooser.value !== 'sheet') draw(reports[Number(chooser.value)]);
        status.textContent = (value ? 'Tag applied.' : 'Tag cleared.') + ' Review the loaded scores in Growth & RTI Export. Groups need at least ten matched learners each.';
      });
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); applyBtn.click(); } });
    };
  }
  const api = { fromStudy, fromSessions, fromCsv, example, csv, brief, mount };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloPilot = api;
})(typeof window !== 'undefined' ? window : null);
