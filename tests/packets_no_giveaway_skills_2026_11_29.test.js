// @vitest-environment jsdom
// 2026-11-29: answer giveaways in the skill builders (review C:/tmp/answer_giveaway_review_1129, High 3 to 6,
// Medium 11 and 14), run on REAL built student files in jsdom.
// The rule: in a CHECK nothing on screen (text, a live readout, an icon, the order of choices or cards, a label, an
// aria-label, or what Read aloud says) states or works out the answer before the student commits it. In PRACTICE a
// readout that IS the answer shows from the first press of Check on.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const sortWriteAdapters = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const choice = require(path.join(ROOT, 'packet_choice_builder.js'));
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));

// Opens a built file with its script running: a device voice stand-in (what Read aloud says lands in spoken), saved
// files are kept (result() reads the results file), and bump() moves the file's clock on between check items.
function boot(html) {
  const spoken = [];
  const saved = [];
  let shift = 0;
  const dom = new JSDOM(html, { url: 'https://packets.local/student.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(win) {
    win.speechSynthesis = { speaking: false, pending: false, getVoices: () => [{ name: 'Local English', lang: 'en-US', localService: true }],
      speak(u) { spoken.push(u.text); }, cancel() {}, addEventListener() {}, removeEventListener() {} };
    win.SpeechSynthesisUtterance = class { constructor(text) { this.text = String(text || ''); } };
    const blobs = new Map();
    let n = 0;
    win.URL.createObjectURL = (blob) => { const u = 'blob:t-' + (++n); blobs.set(u, blob); return u; };
    win.URL.revokeObjectURL = () => {};
    const click = win.HTMLAnchorElement.prototype.click;
    win.HTMLAnchorElement.prototype.click = function () {
      const dl = this.getAttribute('download'), href = this.getAttribute('href');
      if (dl && href && blobs.has(href)) { saved.push({ name: dl, blob: blobs.get(href) }); return undefined; }
      return click.apply(this, arguments);
    };
    const now = win.Date.now.bind(win.Date), perf = win.performance.now.bind(win.performance);
    win.Date.now = () => now() + shift;
    win.performance.now = () => perf() + shift;
  } });
  const win = dom.window, doc = win.document;
  const q = (sel) => doc.querySelector(sel);
  const qa = (sel) => [...doc.querySelectorAll(sel)];
  const bump = (ms = 700) => { shift += ms; };
  const start = (name = 'Tester') => {
    doc.getElementById('learner-name').value = name;
    q('#app button.primary').click();
    const begin = q('[data-check-begin]');
    if (begin) begin.click();
    bump();
  };
  // Read aloud is a toggle and the stand-in voice never ends, so a press that only stops the last reading is pressed again.
  const read = () => { const b = q('[data-read-aloud-btn]'), had = spoken.length; b.click(); if (spoken.length === had) b.click(); expect(spoken.length).toBe(had + 1); return spoken[had]; };
  const next = () => { const b = q('[data-next]'); if (b && !b.hidden) b.click(); };
  const result = async () => {
    q('[data-save-json]').click();
    const hit = saved.filter((s) => s.name.endsWith('.json')).pop();
    const parsed = loader.parseResult(await hit.blob.text());
    expect(parsed.ok).toBe(true);
    return parsed.result;
  };
  const pick = (sel, value) => { const node = q(sel); node.value = value; node.dispatchEvent(new win.Event('change', { bubbles: true })); };
  // What is on the page: the body's text without the file's own script and style source.
  const text = () => { const copy = doc.body.cloneNode(true); copy.querySelectorAll('script, style, template').forEach((n) => n.remove()); return copy.textContent; };
  return { dom, win, doc, q, qa, bump, start, read, next, result, pick, text, spoken };
}

const lifePacket = (activity, items, extra) => life.buildLifeSkillsPacket(Object.assign({ loader, activity, items }, extra || {})).html;
const lifeSet = (starterId) => life.findStarter(starterId);
const stemPacket = (starterId, indexes, extra) => {
  const st = stem.starterById(starterId);
  const items = indexes.map((i) => st.items[i]);
  return { items, html: stem.buildStemLabPacket(Object.assign({ loader, activity: st.activity, title: st.title, items, datasetCsv: st.datasetCsv, unit: st.unit }, extra || {})).html };
};
const choicePacket = (templateId, extra, item) => {
  const tpl = choice.templateById(templateId);
  return { tpl, html: choice.buildChoicePacket(Object.assign({ loader, adapters: sortWriteAdapters, activity: tpl.activity, title: tpl.title, item: item || tpl.item }, extra || {})).html };
};
const CHECK = { mode: 'probe', form: 'Form A' };

// ---------------------------------------------------------------------------------------------------------------------
// High 4: Life Skills money tray
// ---------------------------------------------------------------------------------------------------------------------
describe('Life Skills money tray: the total is the answer, so it is not live (High 4)', () => {
  const money = lifeSet('ls_money_change');
  const tray = money.items.slice(0, 3).concat(money.stretchItems);
  const build = { m1: [['b1', 2], ['c25', 3]], m2: [['b1', 3], ['c25', 2], ['c10', 1], ['c5', 1]], m3: [['b5', 1], ['b1', 1], ['c25', 2], ['c10', 1]], 'm-st1': [['b5', 1], ['b1', 3], ['c10', 1], ['c5', 1], ['c1', 2]] };

  it('a check never shows or says the tray total (m1, m2, m3, m-st1), and still scores the amount', async () => {
    expect(tray.map((it) => it.id)).toEqual(['m1', 'm2', 'm3', 'm-st1']);
    const t = boot(lifePacket('life_money', tray, CHECK));
    t.start();
    for (const item of tray) {
      expect(t.q('[data-ls-prompt]').textContent).toBe(item.prompt);
      const said = t.read();
      for (const [denom, times] of build[item.id]) {
        for (let i = 0; i < times; i++) {
          t.q('[data-lm-inc="' + denom + '"]').click();
          expect(t.q('[data-lm-readout]').textContent).not.toMatch(/[$\d]/);
          expect(t.text()).not.toMatch(/Tray total|cents\)/);
        }
      }
      // The count of each bill and coin is what the student adds up.
      expect(t.q('[data-lm-count="' + build[item.id][0][0] + '"]').textContent).toBe(String(build[item.id][0][1]));
      // The amount to count out is in the prompt of m1 only; for the change items it is nowhere on the page.
      if (item.id !== 'm1') expect(t.text()).not.toContain(item.target.replace('$', ''));
      expect(said).not.toMatch(/Tray total/);
      expect(t.read()).not.toMatch(/Tray total|cents\)/);
      t.q('[data-ls-submit]').click();
      t.bump();
    }
    const res = await t.result();
    expect(res.score.itemsCorrect).toBe(4);
    t.win.close();
  });

  it('practice shows the total from the first press of Check amount on, and live after that', () => {
    const t = boot(lifePacket('life_money', [money.items[1]]));
    t.start();
    t.q('[data-lm-inc="b1"]').click();
    expect(t.q('[data-lm-readout]').textContent).not.toMatch(/[$\d]/);
    expect(t.q('[data-lm-readout]').textContent).toContain('after you press Check amount');
    expect(t.text()).not.toMatch(/Tray total/);
    t.q('[data-ls-submit]').click();
    expect(t.q('[data-lm-readout]').textContent).toBe('Tray total: $1.00 (100 cents)');
    t.q('[data-lm-inc="b1"]').click();
    expect(t.q('[data-lm-readout]').textContent).toBe('Tray total: $2.00 (200 cents)');
    t.win.close();
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// High 5: Life Skills answer buttons
// ---------------------------------------------------------------------------------------------------------------------
describe('Life Skills answer buttons come out in a mixed order (High 5)', () => {
  const SETS = ['ls_transit_routes', 'ls_kitchen_safety', 'ls_laundry_care', 'ls_community_signs', 'ls_calendar_planning'];
  const withChoices = (list) => (list || []).filter((it) => Array.isArray(it.choices) && it.choices.length);
  const rightOf = (it) => String(it.targetId || it.target);
  const ordersIn = (html, items, check) => {
    const t = boot(html);
    t.start();
    const orders = [];
    items.forEach((it) => {
      orders.push(t.qa('[data-ls-choice]').map((b) => b.getAttribute('data-ls-choice')));
      t.q('[data-ls-choice="' + rightOf(it) + '"]').click();
      t.q('[data-ls-submit]').click();
      if (check) t.bump(); else t.next();
    });
    return { t, orders };
  };

  it('the right answer is spread over the places, the same file gives the same order twice, and a check still scores it', async () => {
    const mainPlace = [0, 0, 0], allPlace = [0, 0, 0];
    let mainCount = 0;
    for (const id of SETS) {
      const set = lifeSet(id);
      const main = withChoices(set.items), items = main.concat(withChoices(set.stretchItems));
      const html = lifePacket(set.activity, items);
      expect(lifePacket(set.activity, items)).toBe(html);
      const first = ordersIn(html, items, false);
      const again = ordersIn(html, items, false);
      first.t.win.close();
      again.t.win.close();
      expect(again.orders).toEqual(first.orders);
      const setPlace = [0, 0, 0];
      items.forEach((it, i) => {
        expect(first.orders[i].slice().sort()).toEqual(it.choices.map((c) => String(c.id)).sort());
        const at = first.orders[i].indexOf(rightOf(it));
        allPlace[at]++;
        if (i < main.length) { mainPlace[at]++; setPlace[at]++; mainCount++; }
      });
      // Within one starter set no place holds the right answer more than twice.
      expect(Math.max(...setPlace)).toBeLessThanOrEqual(2);

      // The same questions as a check: the same order, and the answer stored in the file follows the choice, not its place.
      const check = ordersIn(lifePacket(set.activity, items, CHECK), items, true);
      expect(check.orders).toEqual(first.orders);
      const res = await check.t.result();
      expect(res.score.itemsCorrect).toBe(items.length);
      expect(res.items.map((r) => r.responses[r.responses.length - 1])).toEqual(items.map(rightOf));
      check.t.win.close();
    }
    expect(mainCount).toBe(16);
    // Before: 5 / 11 / 0 (second in 11 of 16, never third).
    expect(Math.max(...mainPlace) / mainCount).toBeLessThanOrEqual(0.45);
    expect(Math.min(...mainPlace)).toBeGreaterThanOrEqual(4);
    expect(Math.max(...allPlace) / allPlace.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(0.45);
  });

  it('Read aloud reads the choices in the order on screen', () => {
    const item = lifeSet('ls_transit_routes').items[0];
    const t = boot(lifePacket('life_transit', [item]));
    t.start();
    const shown = t.qa('[data-ls-choice]').map((b) => b.textContent);
    expect(shown).not.toEqual(item.choices.map((c) => c.label));
    const said = t.read();
    shown.forEach((label, i) => expect(said).toContain('Choice ' + (i + 1) + ' of 3: ' + label));
    t.win.close();
  });

  it('a choice that points at the others by place keeps the list as written', () => {
    const item = { id: 'k-all', task: 'decision', prompt: 'Which is safe?', targetId: 'c', target: 'c',
      choices: [{ id: 'a', label: 'Wash your hands.' }, { id: 'b', label: 'Dry your hands.' }, { id: 'c', label: 'Both A and B' }, { id: 'd', label: 'Wipe the counter.' }] };
    const t = boot(lifePacket('life_kitchen', [item]));
    t.start();
    expect(t.qa('[data-ls-choice]').map((b) => b.getAttribute('data-ls-choice'))).toEqual(['a', 'b', 'c', 'd']);
    t.win.close();
  });

  it('no label works the answer out (tr1, tr2, tr-st1, cal3, cal4, cal-st1), and length no longer marks the right answer', () => {
    const byId = {};
    life.STARTER_SETS.forEach((set) => (set.items || []).concat(set.stretchItems || []).forEach((it) => { byId[it.id] = it; }));
    ['tr1', 'tr2', 'tr-st1', 'cal3', 'cal4', 'cal-st1'].forEach((id) => {
      byId[id].choices.forEach((c) => expect(c.label).not.toMatch(/arrives|minutes|days away|before closing|before 2:00/i));
    });
    // cal4 asked for the day count that the labels gave ("2 days away" is the smallest number): the labels name the event only.
    expect(byId.cal4.choices.map((c) => c.label)).toEqual(['Library Books Due', 'Medication Refill Pickup', 'Electric Bill Due']);
    expect(byId.cal4.prompt).not.toMatch(/how many days/i);
    const main = [];
    ['ls_transit_routes', 'ls_kitchen_safety', 'ls_laundry_care', 'ls_community_signs', 'ls_calendar_planning'].forEach((id) => withChoices(lifeSet(id).items).forEach((it) => main.push(it)));
    const longest = main.filter((it) => {
      const right = it.choices.find((c) => String(c.id) === rightOf(it)).label.length;
      return it.choices.every((c) => String(c.id) === rightOf(it) || c.label.length < right);
    });
    // Before: the only longest choice in 10 of 16.
    expect(longest.length).toBeLessThanOrEqual(4);
    const shortest = main.filter((it) => {
      const right = it.choices.find((c) => String(c.id) === rightOf(it)).label.length;
      return it.choices.every((c) => String(c.id) === rightOf(it) || c.label.length > right);
    });
    expect(shortest.length).toBeLessThanOrEqual(4);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Medium 14: Life Skills content
// ---------------------------------------------------------------------------------------------------------------------
describe('Life Skills content no longer hands over the answer (Medium 14)', () => {
  const byId = {};
  life.STARTER_SETS.forEach((set) => (set.items || []).concat(set.stretchItems || []).forEach((it) => { byId[it.id] = it; }));

  it('cal2 has no "Overlap Alert" note, and k2 steps do not say first or last', () => {
    byId.cal2.events.forEach((ev) => expect(ev.note + ' ' + ev.title).not.toMatch(/overlap|double|alert/i));
    byId.k2.steps.concat(byId.k4.steps).forEach((st) => expect(st.text).not.toMatch(/\b(?:first|second|third|last|next|finally)\b/i));
    const t = boot(lifePacket('life_calendar', [byId.cal2], CHECK));
    t.start();
    expect(t.q('[data-lc-calendar]').textContent).not.toMatch(/overlap|alert/i);
    t.win.close();
  });

  it('a laundry sort care tag does not name a load', () => {
    [byId.l1, byId.l3].forEach((item) => {
      // "Cold" is left out: Cold Wash is on the dark clothes, so it does not point at Delicates (Cold).
      const loadWords = item.baskets.map((b) => b.label.toLowerCase().match(/[a-z]+/g)).flat().filter((w) => w.length > 3 && w !== 'cold').map((w) => w.replace(/s$/, ''));
      expect(loadWords.slice().sort()).toEqual(['color', 'dark', 'delicate', 'light', 'white']);
      item.garments.forEach((g) => g.badges.forEach((badge) => loadWords.forEach((w) => expect(badge.toLowerCase()).not.toContain(w))));
    });
    const t = boot(lifePacket('life_laundry', [byId.l1], CHECK));
    t.start();
    expect(t.qa('.ll-badge').map((b) => b.textContent).join(' | ')).not.toMatch(/dark|delicate|white|light|color/i);
    t.win.close();
  });

  it('a worked example is not one of the starter questions', () => {
    const ex = {};
    life.STARTER_SETS.forEach((set) => Object.assign(ex, set.adaptiveExamples || {}));
    expect(ex.calendar).not.toMatch(/1:20|2:00 PM|25 min/);
    expect(ex.money).not.toMatch(/3\.65|6\.35|6\.60|2\.75|8\.17/);
    expect(ex.transit).not.toMatch(/9:05|9:15|9:35/);
    const garments = byId.l1.garments.concat(byId.l3.garments).map((g) => g.name.toLowerCase());
    ['jeans', 'socks', 'sweater', 'cardigan', 'hoodie', 't-shirt', 'silk'].forEach((w) => {
      expect(garments.some((g) => g.includes(w)) && ex.laundry.toLowerCase().includes(w)).toBe(false);
    });
  });

  it('a kitchen step typed with its own number does not show it', () => {
    const item = { id: 'k-num', task: 'sequence', area: 'Food Prep', prompt: 'Put the steps in order.',
      steps: [{ id: 's1', text: 'Step 1: Wash your hands.' }, { id: 's2', text: '2. Chop the lettuce.' }, { id: 's3', text: '3) Cook the chicken.' }, { id: 's4', text: '4 cups of water go in last.' }] };
    const t = boot(lifePacket('life_kitchen', [item], CHECK));
    t.start();
    expect(t.qa('[data-lk-step] .lk-seq-text').map((n) => n.textContent).sort()).toEqual(['4 cups of water go in last.', 'Chop the lettuce.', 'Cook the chicken.', 'Wash your hands.']);
    t.qa('[data-lk-step], [data-lk-up], [data-lk-down]').forEach((n) => expect(n.getAttribute('aria-label')).not.toMatch(/Step 1: Wash|2\. Chop|3\) Cook/));
    t.win.close();
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// High 3: STEM angle builder
// ---------------------------------------------------------------------------------------------------------------------
describe('STEM angle builder: the measured angle is the answer, so it is not live (High 3)', () => {
  const NO_MEASURE = /\d+\s*(?:deg\b|degrees)/;

  it('a check never shows or says the measured angle (geo-a3), and still scores the angle', async () => {
    const { items, html } = stemPacket('geom_angles_triangles', [2], CHECK);
    expect(items[0].id).toBe('geo-a3');
    const t = boot(html);
    t.start();
    const seen = () => {
      expect(t.q('[data-geo-deg]').hidden).toBe(true);
      expect(t.q('[data-geo-deg]').textContent).toBe('');
      expect(t.q('[data-geo-readout]').textContent).not.toMatch(/\d/);
      expect(t.q('[data-geo-angle-stage]').getAttribute('aria-label')).not.toMatch(/showing \d+ degrees/);
      expect(t.read()).not.toMatch(/Current angle|\b(?:30|45|60|75) deg/);
    };
    seen();
    for (let k = 0; k < 4; k++) { t.q('[data-geo-angle-inc]').click(); seen(); }
    expect(t.q('.geo-ray-top').style.transform).toBe('rotate(-90deg)');
    t.q('[data-geo-submit]').click();
    const res = await t.result();
    expect(res.score.itemsCorrect).toBe(1);
    t.win.close();
  });

  it('practice shows the angle from the first press of Check work on, and live after that', () => {
    const { items, html } = stemPacket('geom_angles_triangles', [2]);
    const t = boot(html);
    t.start();
    expect(t.q('[data-geo-deg]').hidden).toBe(true);
    expect(t.q('[data-geo-readout]').textContent).not.toMatch(NO_MEASURE);
    expect(t.q('[data-geo-readout]').textContent).toContain('after you press Check work');
    t.q('[data-geo-angle-inc]').click();
    expect(t.q('[data-geo-deg]').hidden).toBe(true);
    expect(t.q('[data-geo-angle-stage]').getAttribute('aria-label')).not.toMatch(/showing \d+ degrees/);
    t.q('[data-geo-submit]').click();
    expect(t.q('[data-geo-deg]').hidden).toBe(false);
    expect(t.q('[data-geo-deg]').textContent).toBe('45 deg');
    expect(t.q('[data-geo-readout]').textContent).toBe('Current angle: 45 degrees');
    t.q('[data-geo-angle-inc]').click();
    expect(t.q('[data-geo-deg]').textContent).toBe('60 deg');
    // The hint no longer points at a live readout.
    expect(items[0].hint).not.toMatch(/readout|shows 90/i);
    t.win.close();
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Medium 11: STEM Data Explorer stats strip and lever readout
// ---------------------------------------------------------------------------------------------------------------------
describe('STEM Data Explorer: the statistic a typed question asks for waits for Check (Medium 11)', () => {
  const stat = (t, key) => t.q('[data-dat-stat="' + key + '"]');
  const held = (t) => t.qa('[data-dat-stat-held]').map((n) => n.getAttribute('data-dat-stat')).sort();

  it('practice: mean, range (with min and max), median and highest are held until the first Check; a choice question holds nothing', () => {
    const plant = stemPacket('data_plant_growth', [0, 1, 2]);
    const t = boot(plant.html);
    t.start();
    // dat-p1: the mean of Full Sun (16 cm)
    t.q('[data-dat-filter="Full Sun"]').click();
    expect(held(t)).toEqual(['mean']);
    expect(stat(t, 'mean').textContent).not.toMatch(/\d/);
    expect(stat(t, 'median').textContent).toBe('16 cm');
    t.q('[data-dat-input]').value = '99';
    t.q('[data-dat-submit]').click();
    expect(held(t)).toEqual([]);
    expect(stat(t, 'mean').textContent).toBe('16 cm');
    t.q('[data-dat-input]').value = '16';
    t.q('[data-dat-submit]').click();
    t.next();
    // dat-p2: the range of Partial Shade (5 cm): min and max would give it away with one subtraction
    t.q('[data-dat-filter="Partial Shade"]').click();
    expect(held(t)).toEqual(['max', 'min', 'range']);
    expect(t.q('[data-dat-stats]').textContent).not.toMatch(/(?<![\d.])(?:5|10|15) cm/);
    expect(stat(t, 'mean').textContent).toBe('12 cm');
    t.q('[data-dat-input]').value = '5';
    t.q('[data-dat-submit]').click();
    expect(stat(t, 'range').textContent).toBe('5 cm');
    t.next();
    // dat-p3: a choice question reads the numbers as evidence
    expect(t.q('[data-dat-choice="0"]')).toBeTruthy();
    expect(held(t)).toEqual([]);
    expect(stat(t, 'mean').textContent).toMatch(/\d/);
    t.win.close();

    const ramp = stemPacket('data_ramp_speed', [0, 1]);
    const r = boot(ramp.html);
    r.start();
    // dat-r1: the median of 20 deg (40 cm/s), also on the dot plot
    r.q('[data-dat-filter="20 deg"]').click();
    r.q('[data-dat-chart="dot"]').click();
    expect(held(r)).toEqual(['median']);
    expect(r.q('.dat-med-mark')).toBeNull();
    expect(r.q('.dat-axis').textContent).not.toContain('Median');
    r.q('[data-dat-input]').value = '1';
    r.q('[data-dat-submit]').click();
    expect(stat(r, 'median').textContent).toBe('40 cm/s');
    expect(r.q('.dat-med-mark')).toBeTruthy();
    expect(r.q('.dat-axis').textContent).toContain('Median: 40 cm/s');
    r.q('[data-dat-input]').value = '40';
    r.q('[data-dat-submit]').click();
    r.next();
    // dat-r2: the highest speed (60 cm/s); the range is held with it (min + range = max)
    expect(held(r)).toEqual(['max', 'range']);
    expect(r.q('[data-dat-stats]').textContent).not.toMatch(/(?<![\d.])(?:60|38) cm/);
    r.win.close();
    // The hints no longer point at the strip.
    plant.items.concat(ramp.items).forEach((it) => expect(it.hint).not.toMatch(/Mean box|Median readout|stats strip/));
  });

  it('a check shows the count alone, and not the statistic asked for', () => {
    const { html } = stemPacket('data_plant_growth', [0], CHECK);
    const t = boot(html);
    t.start();
    t.q('[data-dat-filter="Full Sun"]').click();
    expect(t.qa('[data-dat-stat]').map((n) => n.getAttribute('data-dat-stat'))).toEqual(['count']);
    t.q('[data-dat-chart="dot"]').click();
    expect(t.q('.dat-med-mark')).toBeNull();
    expect(t.q('.dat-axis').textContent).not.toContain('Median');
    t.win.close();
  });
});

describe('STEM lever: the verdict waits for Check in practice (Medium 11)', () => {
  it('practice: no torque products, no "Balanced!" and no green beam until the first press of Check work', () => {
    const { html } = stemPacket('forces_simple_machines', [0, 1]);
    const t = boot(html);
    t.start();
    // frc-l1: left 6 x 2 = 12. Right 4 at notch 3 balances it.
    t.q('[data-frc-mass-inc="R"]').click();
    t.q('[data-frc-mass-inc="R"]').click();
    t.q('[data-frc-notch="R-3"]').click();
    expect(t.q('[data-frc-readout]').textContent).not.toMatch(/Balanced|heavier|L = |R = /);
    expect(t.q('[data-frc-readout]').textContent).toContain('Right: weight 4 at notch 3');
    expect(t.q('[data-frc-beam]').className).not.toContain('is-balanced');
    t.q('[data-frc-submit]').click();
    expect(t.q('[data-frc-readout]').textContent).toContain('L = 12, R = 12');
    expect(t.q('[data-frc-readout]').textContent).toContain('Balanced!');
    expect(t.q('[data-frc-beam]').className).toContain('is-balanced');
    t.next();
    // frc-l2: a first Check that is wrong opens the readout, and it is live after that.
    expect(t.q('[data-frc-readout]').textContent).not.toMatch(/Balanced|heavier|L = /);
    t.q('[data-frc-submit]').click();
    expect(t.q('[data-frc-readout]').textContent).toContain('L = 8, R = 2');
    t.q('[data-frc-notch="R-4"]').click();
    expect(t.q('[data-frc-readout]').textContent).toContain('Balanced!');
    t.win.close();
  });

  it('a check shows neither the verdict nor the tilt', () => {
    const { html } = stemPacket('forces_simple_machines', [0], CHECK);
    const t = boot(html);
    t.start();
    t.q('[data-frc-mass-inc="R"]').click();
    t.q('[data-frc-mass-inc="R"]').click();
    t.q('[data-frc-notch="R-3"]').click();
    expect(t.q('[data-frc-readout]').textContent).not.toMatch(/Balanced|heavier|L = |R = |after you press/);
    expect(t.q('[data-frc-beam]').getAttribute('data-frc-tilt')).toBe('hidden');
    expect(t.q('[data-frc-visual]').getAttribute('aria-label')).not.toMatch(/balanced|tilts/i);
    t.win.close();
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// High 6: Concept sort and Sequence
// ---------------------------------------------------------------------------------------------------------------------
describe('Concept sort: cards are mixed, and in a check a card does not wear its group (High 6)', () => {
  const trayIds = (t) => t.qa('[data-cs-tray] [data-cs-card]').map((n) => n.getAttribute('data-cs-card'));
  const runs = (ids, cards) => {
    // How often two cards in a row belong to the same group (5 of 5 when the cards are listed group by group).
    const group = {};
    cards.forEach((c) => { group[c.id] = c.category; });
    return ids.filter((id, i) => i > 0 && group[id] === group[ids[i - 1]]).length;
  };

  it('practice: the cards are not listed group by group, the same file gives the same order twice, and a card keeps its picture and detail', () => {
    const { tpl, html } = choicePacket('sci_states_matter_sort');
    expect(choicePacket('sci_states_matter_sort').html).toBe(html);
    const t = boot(html);
    t.start();
    const order = trayIds(t);
    expect(order.slice().sort()).toEqual(tpl.item.cards.map((c) => c.id).sort());
    expect(order).not.toEqual(tpl.item.cards.map((c) => c.id));
    expect(runs(tpl.item.cards.map((c) => c.id), tpl.item.cards)).toBe(3);
    expect(runs(order, tpl.item.cards)).toBeLessThanOrEqual(1);
    expect(t.qa('[data-cs-card] .cs-icon-img')).toHaveLength(3);
    expect(t.qa('.cs-card-detail')).toHaveLength(6);
    const again = boot(html);
    again.start();
    expect(trayIds(again)).toEqual(order);
    again.win.close();
    t.win.close();
  });

  it('a check: mixed cards, opaque card IDs, no group marker on a card, no detail line that restates a group, in sight or read aloud; the sort still scores', async () => {
    const { tpl, html } = choicePacket('sci_states_matter_sort', Object.assign({ allowReadAloudInCheck: true }, CHECK));
    const t = boot(html);
    t.start();
    const order = trayIds(t);
    expect(order).not.toEqual(tpl.item.cards.map((c) => c.id));
    order.forEach((id) => expect(id).toMatch(/^k[a-z0-9]{3,6}$/));
    const catByText = {};
    tpl.item.cards.forEach((c) => { catByText[c.text] = c.category; });
    const trayEls = t.qa('[data-cs-tray] [data-cs-card]');
    const idByText = {};
    const catsInOrder = trayEls.map((n) => {
      const txt = n.querySelector('.cs-card-text').textContent.trim();
      idByText[txt] = n.getAttribute('data-cs-card');
      return catByText[txt];
    });
    const adjacentSame = catsInOrder.filter((cat, i) => i > 0 && cat === catsInOrder[i - 1]).length;
    expect(adjacentSame).toBeLessThanOrEqual(1);
    // The groups keep their marker and description: they say what the group is.
    expect(t.qa('[data-cs-bin] .cs-bin-head .cs-icon-img')).toHaveLength(3);
    expect(t.qa('.cs-bin-desc')).toHaveLength(3);
    expect(t.qa('[data-cs-card] .cs-icon-img')).toHaveLength(0);
    expect(t.qa('.cs-card-detail')).toHaveLength(0);
    const said = t.read();
    tpl.item.cards.forEach((c) => { expect(said).toContain(c.text); expect(said).not.toContain(c.detail); });
    expect(t.text()).not.toMatch(/Hard frozen water|Pours into a cup|Fills the whole balloon/);
    // Nor in the file: a check keeps no card detail or group marker that the sealed answer could be read from.
    expect(html).not.toMatch(/Hard frozen water|Pours into a cup|Fills the whole balloon/);
    expect(html).not.toMatch(/"detail":/);
    tpl.item.cards.forEach((c) => t.pick('[data-cs-select="' + idByText[c.text] + '"]', c.category));
    expect(t.qa('[data-cs-bin] [data-cs-card] .cs-icon-img')).toHaveLength(0);
    t.q('[data-cs-check]').click();
    const res = await t.result();
    expect(res.score.itemsCorrect).toBe(1);
    t.win.close();
  });

  it('a check keeps a card picture that is no group marker, and details that restate no group', () => {
    const item = { id: 'cs-animals', word: 'Animals', prompt: 'Sort each animal.',
      categories: [{ id: 'mammal', label: 'Mammal', description: 'Has fur and feeds milk', icon: 'M' }, { id: 'bird', label: 'Bird', description: 'Has feathers and lays eggs', icon: 'B' }],
      cards: [{ id: 'c1', text: 'Bat', detail: 'Sleeps upside down', icon: 'x1', category: 'mammal' }, { id: 'c2', text: 'Whale', detail: 'Lives in the ocean', icon: 'M', category: 'mammal' },
        { id: 'c3', text: 'Penguin', detail: 'Swims very well', icon: 'x3', category: 'bird' }, { id: 'c4', text: 'Owl', detail: 'Hunts at night', category: 'bird' }] };
    const t = boot(choicePacket('sci_states_matter_sort', CHECK, item).html);
    t.start();
    expect(t.qa('[data-cs-card] .cs-icon').map((n) => n.textContent).sort()).toEqual(['x1', 'x3']);
    expect(t.qa('.cs-card-detail').map((n) => n.textContent).sort()).toEqual(['Hunts at night', 'Lives in the ocean', 'Sleeps upside down', 'Swims very well']);
    t.win.close();
    // One detail that repeats a group's word hides every detail (all or none, so a missing line tells nothing).
    const leaky = JSON.parse(JSON.stringify(item));
    leaky.cards[3].detail = 'Has soft feathers';
    const u = boot(choicePacket('sci_states_matter_sort', CHECK, leaky).html);
    u.start();
    expect(u.qa('.cs-card-detail')).toHaveLength(0);
    u.win.close();
  });

  it('a choice board sort path mixes its cards too', () => {
    const { tpl, html } = choicePacket('sci_ecosystems_choice');
    const cards = tpl.item.pathways[0].data.cards;
    const t = boot(html);
    t.start();
    t.q('[data-cb-pick="concept_sort"]').click();
    const order = trayIds(t);
    expect(order.slice().sort()).toEqual(cards.map((c) => c.id).sort());
    expect(order).not.toEqual(cards.map((c) => c.id));
    expect(runs(order, cards)).toBeLessThanOrEqual(2);
    t.win.close();
  });
});

describe('Sequence: a step does not print its own place (High 6)', () => {
  const ORDINAL = /\bstep\s*\d|\bfirst\b|\bsecond\b|^\s*\d+[.):]/i;
  const names = (t) => t.qa('[data-sq-list] [aria-label]').map((n) => n.getAttribute('aria-label'));

  it('ss_bill_to_law_seq: no "Step 1:" on a card, in a control name or read aloud, in practice and in a check; the order still scores', async () => {
    for (const extra of [null, Object.assign({ allowReadAloudInCheck: true }, CHECK)]) {
      const { tpl, html } = choicePacket('ss_bill_to_law_seq', extra);
      tpl.item.steps.forEach((s) => expect(s.label + ' ' + s.text).not.toMatch(ORDINAL));
      const t = boot(html);
      t.start();
      const shown = t.qa('[data-sq-step]').map((row) => row.getAttribute('data-sq-step'));
      expect(shown).toHaveLength(5);
      expect(shown).not.toEqual(['s1', 's2', 's3', 's4', 's5']);
      t.qa('[data-sq-step] .sq-label, [data-sq-step] .sq-text').forEach((n) => expect(n.textContent).not.toMatch(ORDINAL));
      expect(names(t).length).toBeGreaterThan(10);
      names(t).forEach((name) => expect(name).not.toMatch(/step\s*\d\s*:|first chamber|second chamber/i));
      expect(t.read()).not.toMatch(/Step \d:|First Chamber|Second Chamber/);
      if (extra) {
        shown.forEach((id) => expect(id).toMatch(/^k[a-z0-9]{3,6}$/));
        const idByText = {};
        t.qa('[data-sq-step]').forEach((row) => { idByText[row.querySelector('.sq-text').textContent.trim()] = row.getAttribute('data-sq-step'); });
        tpl.item.steps.forEach((s, i) => t.pick('[data-sq-slot="' + idByText[s.text.trim()] + '"]', String(i)));
        t.q('[data-sq-check]').click();
        const res = await t.result();
        expect(res.score.itemsCorrect).toBe(1);
      }
      t.win.close();
    }
  });

  it('a step a teacher typed as "Step 1: ..." or "1. ..." loses that lead-in on screen; other numbers stay', async () => {
    const item = { id: 'sq-cake', word: 'Bake a cake', prompt: 'Put the steps in order.',
      steps: [{ id: 's1', label: 'Step 1: Mix', text: '1. Stir 2 cups of flour into the bowl.' }, { id: 's2', label: 'Step 2 - Pour', text: 'Step 2: Pour the batter into the pan.' },
        { id: 's3', label: 'Third', text: '350 degrees is the oven heat for baking.' }, { id: 's4', label: '4.', text: '4) Cool the cake for 10 minutes.' }] };
    const expectedByText = {
      'Stir 2 cups of flour into the bowl.': 'Mix',
      'Pour the batter into the pan.': 'Pour',
      '350 degrees is the oven heat for baking.': '',
      'Cool the cake for 10 minutes.': '',
    };
    for (const extra of [null, Object.assign({ allowReadAloudInCheck: true }, CHECK)]) {
      const t = boot(choicePacket('sci_water_cycle_seq', extra, item).html);
      t.start();
      const byText = {};
      const idByText = {};
      t.qa('[data-sq-step]').forEach((row) => {
        const sid = row.getAttribute('data-sq-step');
        const lbl = row.querySelector('.sq-label') ? row.querySelector('.sq-label').textContent : '';
        const txt = row.querySelector('.sq-text').textContent;
        if (extra) expect(sid).toMatch(/^k[a-z0-9]{3,6}$/);
        byText[txt] = lbl;
        idByText[txt] = sid;
      });
      expect(byText).toEqual(expectedByText);
      names(t).forEach((name) => expect(name).not.toMatch(/Step \d|Third|\b4\.|\b1\. Stir/));
      expect(t.read()).not.toMatch(/Step \d|Third\./);
      if (extra) {
        Object.keys(expectedByText).forEach((txt, i) => t.pick('[data-sq-slot="' + idByText[txt] + '"]', String(i)));
        t.q('[data-sq-check]').click();
        expect((await t.result()).score.itemsCorrect).toBe(1);
      }
      t.win.close();
    }
  });

  it('a choice board order path strips the lead-in too', () => {
    const tpl = choice.templateById('sci_ecosystems_choice');
    const item = JSON.parse(JSON.stringify(tpl.item));
    item.pathways[1].data.steps.forEach((s, i) => { s.label = 'Step ' + (i + 1) + ': ' + s.label; });
    const t = boot(choicePacket('sci_ecosystems_choice', null, item).html);
    t.start();
    t.q('[data-cb-pick="sequence_order"]').click();
    expect(t.qa('[data-sq-step] .sq-label').map((n) => n.textContent).sort()).toEqual(['Consumer', 'Decomposer', 'Producer', 'Sunlight']);
    names(t).forEach((name) => expect(name).not.toMatch(/Step \d/));
    t.win.close();
  });
});
