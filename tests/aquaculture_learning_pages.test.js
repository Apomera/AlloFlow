// Search, page endings, classroom assignments, calculators and pictures: what they state must be true, and answers stay hidden until earned.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { act, createLab, saved, source } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
let H;
beforeAll(async () => { H = await lab.mount('home'); lab.unmount(); });
afterEach(() => lab.unmount());
const list = (name, end = '\n  ];') => { const at = source.indexOf(name); const from = source.indexOf('[', at); return Function('return ' + source.slice(from, source.indexOf(end, from)) + ']')(); };
const $ = (selector) => lab.host.querySelector(selector);
const $$ = (selector) => [...lab.host.querySelectorAll(selector)];
const choose = (select, value) => act(async () => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, String(value)); select.dispatchEvent(new Event('change', { bubbles: true })); });
const top = (query, count = 5) => H.searchTopics(query).matches.slice(0, count).map((item) => item.topic ? item.topic.id : item.id);

describe('Search', () => {
  it('finds pages with the words learners use', async () => {
    H = await lab.mount('home');
    const wanted = { mussels: 'musseldeep', jobs: 'careers', 'red tide': 'closuredesk', nitrogen: 'carbonmath', 'right of way': 'rightofway' };
    for (const [query, id] of Object.entries(wanted)) expect(top(query, 8), query).toContain(id);
  });
  it('does not match a short word inside another word', async () => {
    H = await lab.mount('home');
    expect(H.searchTopics('lice').matches.length).toBeLessThan(H.searchTopics('license').matches.length);
    expect(top('lice', 3)).not.toContain('lease');
  });
  it('does not send learners to the teacher answers', async () => {
    H = await lab.mount('home');
    expect(top('months with warning signals rise', 20)).not.toContain('teacherstudio'); expect(top('teacher', 8)).toContain('teacherstudio');
    for (const words of ['months with warning signals', 'lowest oxygen', 'crop biomass']) expect(top(words, 8), words).toContain('ecosystem');
  });
  it('corrects a spelling slip and says so, and admits when nothing fits', async () => {
    H = await lab.mount('home');
    expect(H.searchTopics('hatchary').corrected).toBeTruthy();
    expect(top('hatchary', 8)).toContain('hatchery');
    expect(H.searchTopics('qqzzxx').matches).toHaveLength(0);
  });
});

describe('Page endings', () => {
  const questions = list('var QUIZ_QUESTIONS = [');
  it('ties every quiz question to pages that exist', () => {
    const ids = new Set([...source.slice(source.indexOf('var TAB_GROUPS = ['), source.indexOf('function getTopicLocation')).matchAll(/\{ id: '([^']+)', label:/g)].map((match) => match[1]));
    expect(questions).toHaveLength(70);
    questions.forEach((item) => { expect(item.pages.length, item.q).toBeGreaterThan(0); item.pages.forEach((id) => expect(ids.has(id), id).toBe(true)); });
    Object.entries(H.topicLab).forEach(([id, target]) => { expect(ids.has(id), id).toBe(true); expect(ids.has(target), target).toBe(true); });
  });
  it('does not give the answer away after a wrong pick, and saves a right one', async () => {
    await lab.mount('foodsafety');
    const question = questions.find((item) => item.q === $('#aq-check-question').textContent);
    const pick = (text) => lab.click($$('.aq-check-option').find((item) => item.textContent.includes(text)));
    const wrong = question.a.find((_, index) => index !== question.correct);
    await pick(wrong);
    expect($('.aq-topic-end').textContent).not.toContain(question.explain);
    expect(saved().checkedTopics?.foodsafety).toBeUndefined();
    await pick(question.a[question.correct]);
    expect($('.aq-topic-end').textContent).toContain(question.explain);
    expect(saved().checkedTopics.foodsafety).toBeTypeOf('number');
  });
  it('says something new after every wrong pick, and keeps the keyboard on the page', async () => {
    const wait = () => act(async () => { await new Promise((done) => setTimeout(done, 20)); });
    await lab.mount('colregs');
    const question = questions.find((item) => item.q === $('#aq-check-question').textContent), said = new Set();
    const pick = (text) => lab.click($$('.aq-check-option').find((item) => item.textContent.includes(text)));
    for (const [index, answer] of question.a.entries()) if (index !== question.correct) { await pick(answer); said.add($('.aq-topic-end [role="status"]').textContent); }
    expect(said.size).toBe(question.a.length - 1);
    await pick(question.a[question.correct]); await lab.click('Another question'); await wait();
    expect(document.activeElement.id).toBe('aq-check-question');
    await lab.click('Mark this topic complete'); await wait();
    expect(document.activeElement.id).toBe('aq-end-done');
  });
  it('leaves no empty box at the end of the quiz page', async () => {
    await lab.mount('quiz'); expect($('.aq-topic-end')).toBeNull();
  });
  it('leads from a page to its lab', async () => {
    await lab.mount('foodsafety');
    await lab.click($('.aq-open-lab'));
    expect(saved().lastTopic).toBe(H.topicLab.foodsafety);
  });
});

describe('Teacher Studio', () => {
  it('has a full assignment for each length and audience, and opens a page with something to do', () => {
    expect(H.teacherTemplates).toHaveLength(8);
    H.teacherTemplates.forEach((item) => {
      ['30', '45', '90'].forEach((time) => expect(item.steps[time].length, item.id).toBeGreaterThan(2));
      expect(item.steps[30]).not.toEqual(item.steps[90]);
      expect(item.middle).not.toBe(item.question);
      expect(item.cols.length).toBeGreaterThan(3); expect(item.expect.length).toBeGreaterThan(1);
    });
    expect(H.teacherTemplates.map((item) => item.route)).not.toContain('water');
  });
  it('states results that the farm model really gives', () => {
    const text = H.teacherTemplates.find((item) => item.id === 'farm').expect.join(' ');
    const run = (plan) => H.growOutHarvest(H.runGrowOut({ siteId: 'cove', droppers: 400, density: 600, startMonth: 9, code: 'TIDE', ...plan }, [], 16));
    const near = (value, stated, slack) => expect(Math.abs(value - stated), String(stated)).toBeLessThanOrEqual(slack);
    [[200, 3455, -5200], [500, 6850, -2300], [800, 6890, -12700]].forEach(([droppers, kg, money]) => {
      const result = run({ droppers });
      near(result.marketKg, kg, 10); near(result.revenue - result.cost, money, 60);
      expect(text).toContain(kg.toLocaleString('en-US')); expect(text).toContain(Math.abs(money).toLocaleString('en-US'));
    });
    const narrows = run({ siteId: 'narrows' }); near(narrows.revenue - narrows.cost, 3400, 60); expect(text).toContain('$3,400');
  });
  it('states tank readings that the tank model really gives', () => {
    const text = H.teacherTemplates.find((item) => item.id === 'tank').expect.join(' ');
    [[10, 20, 1, 6.3, 'healthy'], [15, 20, 1, 4.9, 'stressed'], [20, 60, 1, 6, 'healthy'], [25, 60, 1, 5.2, 'stressed'], [25, 100, 1, 6.4, 'healthy'], [20, 60, 2, 5.6, 'stressed']].forEach(([fish, flow, feed, oxygen, state]) => expect(H.stockingOxygen(fish, flow, feed)).toMatchObject({ oxygen, state }));
    ['6.3', '4.9', '6.0', '6.4', '5.6'].forEach((value) => expect(text).toContain(value));
  });
  it('states closure days that the closure seasons really give', () => {
    const text = H.teacherTemplates.find((item) => item.id === 'closure').expect.join(' '), D = H.closureDesk;
    const days = (method, kind) => [0, 1, 2].map((n) => { const season = D.season(n); return D.score(season, D.robot(season, method))[kind]; });
    expect(text).toContain('left 10, 13 and 12 unsafe days in seasons 1, 2 and 3'); expect(days('meat', 'unsafeDays')).toEqual([10, 13, 12]);
    expect(text).toContain('to 0, 0 and 4, at a cost of 14, 0 and 6 days closed without need'); expect(days('both', 'unsafeDays')).toEqual([0, 0, 4]); expect(days('both', 'needlessDays')).toEqual([14, 0, 6]);
    const shut = [0, 1, 2].map((n) => { const season = D.season(n); return D.score(season, season.weeks.map(() => 7)).needlessDays; });
    expect([Math.min(...shut), Math.max(...shut)]).toEqual([113, 188]); expect(text).toContain('113 to 188');
  });
  it('names the priority the mussel model gives for every lease', async () => {
    const key = H.teacherTemplates.find((item) => item.id === 'water').expect[0].toLowerCase();
    const presets = list('var MUSSEL_HEALTH_PRESETS = ['), names = { none: 'none', temperature: 'temperature', salinity: 'salinity', oxygen: 'dissolved oxygen', pH: 'ph', chlorophyll: 'chlorophyll-a', fouling: 'biofouling', attachment: 'attachment' };
    expect(presets).toHaveLength(7);
    presets.forEach((preset) => { const model = H.assessMusselHealth(preset.values); const id = model.priorityFactor && model.priorityFactor.level !== 'good' && model.priorityFactor.state !== 'good' ? model.priorityFactor.id : 'none'; const letter = preset.lease.slice(-1).toLowerCase(); expect(key, preset.lease + ' ' + id).toContain(`${letter} ${names[id]}`); });
  });
  it('can be followed button by button in the ecosystem lab', async () => {
    const steps = H.teacherTemplates.find((item) => item.id === 'ecosystem').steps[90].join(' '), named = [...steps.matchAll(/“([^”]+)”/g)].map((match) => match[1]);
    expect(named).toEqual(['Stocking trade-off', 'Restore inputs from A', 'Return to my draft', 'Choose a guided question', 'Flow without a crash']);
    const card = (title) => $$('.aq-question-card').find((item) => item.textContent.includes(title)), button = (text) => $$('button').find((item) => item.textContent.trim() === text);
    await lab.mount('ecosystem');
    await lab.click(card('Stocking trade-off')); await lab.click(button('Begin comparison with this design'));
    await lab.click($('.aq-loop-actions .aq-loop-primary')); await lab.click(button('Restore inputs from A'));
    await lab.click(button('Return to my draft'));
    expect(card('Flow without a crash').disabled).toBe(false); await lab.click(card('Flow without a crash'));
    expect(saved().ecosystemWorkspace.investigationId).toBe('flow-response');
  });
  it('prints a student page and a separate teacher page, and treats notes as text', () => {
    const html = H.teacherPlanToHtml({ templateId: 'farm', audience: 'middle', duration: 90, includeReflection: true, includeCheckpoint: true, teacherNote: '<img src=x onerror=alert(1)>' });
    const page = new DOMParser().parseFromString(html, 'text/html'), farm = H.teacherTemplates.find((item) => item.id === 'farm');
    expect(page.body.textContent).toContain('Name ____'); expect(page.body.textContent).toContain(farm.middle); expect(page.querySelector('img')).toBeNull();
    const student = html.slice(0, html.indexOf('class="teacher"', html.indexOf('<body>')));
    farm.expect.forEach((line) => { expect(page.querySelector('.teacher').textContent).toContain(line); expect(student).not.toContain(line.slice(0, 40)); });
    expect(page.querySelectorAll('table')[0].querySelectorAll('tbody tr')).toHaveLength(farm.rows);
  });
  it('changes the steps with the time, and opens the lab', async () => {
    await lab.mount('teacherstudio');
    const [template, , time] = $$('.aq-teacher-studio select');
    await choose(template, 'farm'); await choose(time, 30);
    const short = $$('.aq-teacher-studio ol li').length; await choose(time, 90);
    expect($$('.aq-teacher-studio ol li').length).toBeGreaterThan(short);
    await lab.click($$('button').find((item) => item.textContent.includes('Open student workspace')));
    expect(saved().lastTopic).toBe('growout');
  });
});

describe('Decision missions', () => {
  const at = source.indexOf('var MISSION_SCENARIOS = {'), missions = Function('return ' + source.slice(source.indexOf('{', at), source.indexOf('\n  };', at)) + '}')();
  const n = (text) => Number(String(text).replace(/[^\d.]/g, '')), rows = (id) => missions[id].data.rows, row = (id, name) => rows(id).find((line) => line[0].startsWith(name));
  const minutes = (text) => { if (text === 'Noon') return 720; const [, hour, minute, half] = text.match(/(\d+)(?::(\d+))? ([ap])\.m\./); return (Number(hour) % 12 + (half === 'p' ? 12 : 0)) * 60 + Number(minute || 0); };
  it('gives every mission a table, a prompt and three different choices', () => {
    expect(Object.keys(missions)).toEqual(Array.from({ length: 12 }, (_, index) => 'mission-' + (index + 2)));
    Object.values(missions).forEach((item) => {
      item.data.rows.forEach((line) => expect(line, item.data.title).toHaveLength(item.data.cols.length));
      expect(item.data.shows.length).toBeGreaterThan(40); expect(item.prompt).toBeTruthy(); expect(item.choices).toHaveLength(3);
      expect(new Set(item.choices.map((choice) => choice.consequence)).size).toBe(3);
    });
  });
  it('has tables whose numbers add up to what the text says', () => {
    const shows = (id, ...texts) => texts.forEach((text) => expect(missions[id].data.shows, id).toContain(String(text)));
    const sample = rows('mission-3').slice(0, 4).map((line) => n(line[1]));
    expect(sample.reduce((a, b) => a + b)).toBe(100); shows('mission-3', sample[2] + sample[3] + ' of 100', sample[0] + sample[1] + ' small');
    shows('mission-2', row('mission-2', 'Bottom')[2]);
    const toxin = rows('mission-5'); expect(n(toxin[2][1])).toBeGreaterThan(80); expect(n(toxin[2][2])).toBeLessThan(80); shows('mission-5', n(toxin[2][2]));
    [1, 2].forEach((side) => [1, 2].forEach((test) => expect(n(toxin[test][side]) / n(toxin[test - 1][side])).toBeGreaterThan(1.85)));
    const wind = rows('mission-6').slice(0, 4).map((line) => n(line[1])); expect(wind.filter((value) => value <= 15)).toHaveLength(2);
    expect(minutes('6 a.m.') + 210).toBeLessThan(minutes('Noon')); expect(minutes('9 a.m.') + 210).toBeGreaterThan(minutes('Noon'));
    const night = rows('mission-7'); expect(night.reduce((low, line) => n(line[1]) < n(low[1]) ? line : low)[0]).toBe('4 a.m.'); night.forEach((line) => expect(n(line[2])).toBeLessThan(n(line[1])));
    const trip = rows('mission-8').map((line) => minutes(line[0]) - minutes(rows('mission-8')[0][0])); expect(trip[3]).toBe(8 * 60 + 40); expect(8 * 60 - trip[2]).toBe(30);
    const jobs = rows('mission-9').map((line) => [line[1], n(line[3])]); expect(jobs.reduce((sum, line) => sum + line[1], 0)).toBe(12); expect(jobs.filter((line) => line[0] === 'High').reduce((sum, line) => sum + line[1], 0)).toBe(8);
    rows('mission-10').slice(0, 3).forEach((line) => { expect(n(line[1]) - n(line[2])).toBe(n(line[3])); expect(n(line[1]) / n(line[0])).toBe(15); });
    rows('mission-11').forEach((line) => (line[0].startsWith('Good') ? expect(n(line[2][0])).toBeLessThan(n(line[1][0])) : expect(n(line[2])).toBeGreaterThan(n(line[1]))));
    expect(row('mission-12', 'Choose').slice(1).map((text) => text.slice(0, 6))).toEqual(['4 of 5', '1 of 5']);
    const week = rows('mission-13'), work = week[5][1].match(/\d+(?= hours)/g).map(Number), safe = week.slice(0, 5).reduce((sum, line) => sum + (line[1] === 'None' ? 0 : n(line[1])), 0);
    expect(safe).toBe(12.5); expect(work.reduce((a, b) => a + b)).toBe(13); shows('mission-13', '12.5 safe hours', '13 hours');
  });
  it('shows the table first and explains it only after a choice', async () => {
    await lab.mount('home');
    await lab.click($$('button').find((item) => item.textContent.includes('Open decision lab')));
    const shows = missions['mission-2'].data.shows;
    expect($('.aq-mission-data table')).toBeTruthy(); expect(lab.host.textContent).not.toContain(shows);
    await lab.click($('.aq-scenario-choice'));
    expect(lab.host.textContent).toContain(shows);
  });
  it('explains the choice that was pressed, although the choices are mixed', async () => {
    await lab.mount('home');
    await lab.click($$('button').find((item) => item.textContent.includes('Open decision lab')));
    const pressed = $('.aq-scenario-choice'), choice = missions['mission-2'].choices.find((item) => pressed.textContent.includes(item.label));
    await lab.click(pressed);
    expect($('.aq-scenario-consequence').textContent).toContain(choice.consequence);
  });
});

describe('Calculators and pictures', () => {
  it('works out the farm sums correctly', async () => {
    const m = H.farmMath({ pounds: 5000, price: 2, yearly: 4900, startup: 25150, hours: 600 });
    expect(m.income).toBe(10000); expect(m.left).toBe(5100); expect(m.hourly).toBeCloseTo(8.5, 6); expect(m.payback).toBeCloseTo(25150 / 5100, 6); expect(m.breakEven).toBeCloseTo(.98, 6); expect(m.nitrogen).toBeCloseTo(25, 6);
    expect(H.farmMath({ pounds: 500, price: .5, yearly: 40000 }).payback).toBeNull();
    expect(H.farmMath({ pounds: 'x', price: NaN, hours: 0 }).hourly).toBeTypeOf('number');
  });
  it('starts from the same costs as the table on the page, and shares the harvest with the nitrogen page', async () => {
    const start = list('startup: [', '\n    ],').reduce((sum, item) => sum + item.cost, 0);
    await lab.mount('econ');
    expect($('#aq-farm-money-startup').value).toBe(String(start));
    await lab.type($('#aq-farm-money-pounds'), 10000);
    expect($('.aq-farm-calculator dl').textContent).toContain('$20,000');
    expect(saved().farmNumbers.pounds).toBe(10000);
    const farmNumbers = saved().farmNumbers; lab.unmount();
    await lab.mount('carbonmath', { farmNumbers });
    expect($('.aq-farm-calculator dl').textContent).toContain('50.0 lb a year');
  });
  it('says so when the farm can never earn back its start', async () => {
    await lab.mount('econ', { farmNumbers: { pounds: 500, price: 1, yearly: 5000, startup: 20000, hours: 500 } });
    expect($('.aq-farm-calculator dl').textContent).toContain('Never at these numbers');
  });
  it('gives the working time that the tide curve really allows', async () => {
    await lab.mount('tidestations');
    const hours = (range, need) => { let count = 0; for (let t = 0; t < 12.42; t += .001) if (H.tideHeight(range, t) < need) count++; return count / 1000; };
    const stated = () => Number($('.aq-tide-result').textContent.match(/about ([\d.]+) hours/)[1]);
    expect(H.tideHeight(18.4, 0)).toBe(0); expect(H.tideHeight(18.4, 6.21)).toBeCloseTo(18.4, 6);
    expect(Math.abs(stated() - hours(18.4, 3))).toBeLessThan(.06);
    await choose($('#aq-tide-station'), 5);
    expect(Math.abs(stated() - hours(6.8, 3))).toBeLessThan(.06);
    await lab.type($('#aq-tide-need'), 5); expect($('#aq-tide-need').getAttribute('aria-valuetext')).toBe('5.0 ft, about ' + stated().toFixed(1) + ' hours at each low tide');
    await lab.type($('#aq-tide-need'), 10);
    expect(stated()).toBeCloseTo(12.4, 1);
  });
  it('puts green cans on the left with odd numbers and red nuns on the right with even numbers', async () => {
    await lab.mount('buoyage');
    const label = $('[aria-label="Buoy picture"] svg').getAttribute('aria-label'), texts = $$('[aria-label="Buoy picture"] text').map((item) => [item.textContent, Number(item.getAttribute('x'))]);
    const x = (text) => texts.find((item) => item[0].includes(text))[1];
    expect(x('Can')).toBeLessThan(x('Harbor')); expect(x('Nun')).toBeGreaterThan(x('Harbor')); expect(x('3')).toBe(x('odd')); expect(x('4')).toBe(x('even')); expect(label).toMatch(/green can.*left.*red nun.*right/);
  });
  it('gives a number for every place on the tide chart', async () => {
    await lab.mount('tidestations');
    const places = $$('#aq-tide-station option'); expect(places.map((item) => item.textContent).join()).toMatch(/Damariscotta River.*Bagaduce River/); expect(places).toHaveLength(12);
    for (let index = 0; index < places.length; index++) { await choose($('#aq-tide-station'), index); expect($('.aq-tide-curve').innerHTML, places[index].textContent).not.toContain('NaN'); }
  });
  it('starts the glossary fresh after a crop was chosen in the disease atlas', async () => {
    await lab.mount('diseaseatlas'); await lab.click('Oysters'); await lab.type($('#aq-filter-atlas'), 'dermo');
    await lab.click($$('button').find((item) => item.textContent.replace(/[^A-Za-z ]/g, '').trim() === 'Glossary'));
    expect(saved().lastTopic).toBe('glossary'); expect($('#aq-filter-glossary').value).toBe('');
    const [, shown, total] = $('.aq-filter-list [role="status"]').textContent.match(/Showing (\d+) of (\d+)/); expect(shown).toBe(total);
  });
  it('carries the farm numbers in a backup, and this device wins', () => {
    const mine = { pounds: 9000 }, backup = H.buildLearningPortfolio({ farmNumbers: mine }, [], []);
    expect(H.mergeLearningPortfolio({}, backup, []).farmNumbers.pounds).toBe(9000);
    expect(H.mergeLearningPortfolio({ farmNumbers: { pounds: 2000 } }, backup, []).farmNumbers.pounds).toBe(2000);
  });
  it('filters long lists by word and by crop', async () => {
    await lab.mount('diseaseatlas');
    const status = () => $('.aq-filter-list [role="status"]').textContent, total = Number(status().match(/of (\d+)/)[1]);
    await lab.click('Kelp');
    const kelp = Number(status().match(/Showing (\d+)/)[1]); expect(kelp).toBeGreaterThan(0); expect(kelp).toBeLessThan(total);
    await lab.type($('#aq-filter-atlas'), 'zzzz'); expect(status()).toContain('Nothing matches');
    await lab.click('All'); await lab.type($('#aq-filter-atlas'), 'dermo'); expect($('.aq-filter-list').textContent).toContain('Perkinsus'); expect($('.aq-filter-list').textContent).not.toContain('Salmo salar');
  });
});

describe('Boat page and builder', () => {
  it('starts the guided trip from the button under the field days', async () => {
    await lab.mount('sim');
    await lab.click($$('.aq-boat-start button').find((item) => item.textContent.includes('2D')));
    expect($('.aq-guided-steps [aria-current="step"]')).toBeTruthy(); expect($('.aq-boat-start')).toBeNull();
  });
  it('numbers the chart buoys upward from the sea', async () => {
    await lab.mount('chart');
    const texts = $$('svg text').filter((item) => /^[RG]\d$/.test(item.textContent.trim())).map((item) => [item.textContent.trim(), Number(item.getAttribute('y'))]);
    expect(texts).toHaveLength(6);
    ['R', 'G'].forEach((side) => { const rows = texts.filter((item) => item[0][0] === side).sort((a, b) => b[1] - a[1]).map((item) => Number(item[0][1])); expect(rows).toEqual([...rows].sort((a, b) => a - b)); rows.forEach((n) => expect(n % 2).toBe(side === 'R' ? 0 : 1)); });
  });
  it('keeps the main results in view and compares them with design A', async () => {
    await lab.mount('ecosystem');
    expect($('.aq-eco-live').textContent).toMatch(/Oxygen .*mg\/L.*Ammonia .*Pressure .*%/); expect($('.aq-eco-live').textContent).not.toContain('design A');
  });
});

describe('Names and descriptions', () => {
  const menu = source.slice(source.indexOf('var TAB_GROUPS = ['), source.indexOf('\n    ];\n', source.indexOf('var TAB_GROUPS = [')));
  const pages = [...menu.matchAll(/^        \{ id: '([a-zA-Z0-9]+)', label: '((?:[^'\\]|\\.)*)'/gm)].map((match) => ({ id: match[1], label: match[2] }));
  const start = source.indexOf('var TOPIC_SEARCH_META = {'), meta = source.slice(start, source.indexOf('\n    };\n', start));
  it('gives every page its own name and its own description', () => {
    expect(pages.length).toBeGreaterThan(140);
    expect(new Set(pages.map((page) => page.label.replace(/[^A-Za-z ]/g, '').trim())).size).toBe(pages.length);
    const texts = pages.filter((page) => page.id !== 'home').map((page) => { const found = new RegExp('\\n      ' + page.id + ": \\{ summary: '((?:[^'\\\\]|\\\\.)*)'").exec(meta); expect(found, page.id).toBeTruthy(); return found[1]; });
    expect(new Set(texts).size).toBe(texts.length);
  });
  it('shows the name from the menu at the top of the page', () => {
    let checked = 0;
    pages.forEach((page) => {
      const call = new RegExp("tab === '" + page.id + "' \\? ([a-zA-Z0-9]+)\\(").exec(source), from = call ? source.indexOf('\n    function ' + call[1] + '() {') : -1; if (from < 0) return;
      const heading = /headerStyle \}, '((?:[^'\\]|\\.)*)'/.exec(source.slice(from, source.indexOf('\n    }\n', from))); if (!heading || !/aq-section-kicker/.test(source.slice(from, from + 700))) return;
      if (['musseldeep', 'ecosystem', 'sim', 'chart', 'quiz', 'teacherstudio', 'achievements'].includes(page.id)) return;
      expect(heading[1], page.id).toBe(page.label); checked++;
    });
    expect(checked).toBeGreaterThan(120);
  });
  it('puts one scroll box, not two, around a wide table on a phone', () => {
    expect(source).toContain('.aq-topic-content table{display:block;overflow-x:auto}.aq-topic-content [role="region"]>table{display:table;overflow:visible;max-width:none}');
  });
});
