/**
 * Animal Migration Lab — the learning path inside the real STEM Lab shell.
 *
 * The app's own stylesheet reaches into every tool: at 360 px and below it lets
 * every block shrink and break inside words, and in forced colors it paints every
 * layer solid. Unit tests cannot see either, so these checks load the real host.
 */
import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

const TABS = ['why', 'world', 'routes', 'flight3d', 'aero', 'wind', 'vformation', 'navigate', 'inquiry', 'journey'];
const harness = new GlHarness({
  toolId: 'migration',
  toolFile: 'stem_lab/stem_tool_migration.js',
  preScripts: ['stem_lab/stem_lab_module.js'],
  width: 1100,
  height: 900,
  appStyles: true,
  layout: 'document',
});

test.describe.configure({ timeout: 150_000, retries: 0 });
test.beforeAll(async () => { await harness.start(); });
test.afterAll(async () => { await harness.stop(); });
test.afterEach(async ({ page }) => { await harness.destroy(page); });

async function open(page: Page, width: number, height: number, migration: Record<string, unknown> = {}) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${(harness as any).base}/__harness`);
  await page.waitForFunction(() => !!(window as any).StemLab?._registry?.migration, null, { timeout: 30_000 });
  await page.evaluate(data => {
    const view = document.createElement('meta'); view.name = 'viewport'; view.content = 'width=device-width,initial-scale=1';
    document.head.appendChild(view);
    const wrap = document.querySelector('#wrap') as HTMLElement;
    wrap.style.width = 'min(100vw,1100px)'; wrap.setAttribute('data-stem-lab', ''); document.body.style.margin = '0';
    (window as any).__mount({ migration: data });
  }, migration);
  await page.locator('.migration-tool-shell').waitFor();
}
const ANSWERED = Object.fromEntries(TABS.map((id, i) => [id, { pick: 0, first: 0, saw: i ? 0 : 2, seen: true, open: true, words: '' }]));
// The app leaves the lab less than the window: 48 px less on a phone, 80 to 90 px less on a tablet or laptop.
// It also has its own Back button, so the lab leaves its own one out there.
const asInApp = async (page: Page, width: number) => {
  await page.addStyleTag({ content: '.migration-command>button{display:none!important;}' });
  await page.evaluate(left => { (document.querySelector('#wrap') as HTMLElement).style.width = left + 'px'; }, width - (width < 641 ? 48 : 90));
};
const paint = (page: Page) => page.evaluate(() => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));

// Words of other languages in some of the tightest places. They are the reason for these checks: English often just fits.
const LONGER = { wg_lift: 'Підйомна сила', rt_map_summer: 'Residencia de verano', rt_map_winter: 'Residencia de invierno', continues_to: 'se poursuit vers', rt_to_south_america: 'Amérique du Sud', rt_to_new_zealand: 'Nouvelle-Zélande', rt_out: 'Паливо скінчилося', stage_way: 'Welcher Weg?' };
const speak = (page: Page, words: Record<string, string>) => page.evaluate(own => { const w = window as any, t = w.__plain = w.__plain || w.__ctx.t; w.__ctx.t = (key: string, text: unknown) => own[String(key).replace('stem.migration.', '')] ?? t(key, text); w.__rerender(); }, words);

for (const width of [360, 320]) test(`every activity fits a ${width} px phone and keeps its words whole`, async ({ page }) => {
  await open(page, width, 740);
  for (const tab of TABS) {
    await page.locator(`[data-migration-tab="${tab}"]`).click();
    await expect(page.locator(`[data-migration-tab="${tab}"]`)).toHaveAttribute('aria-selected', 'true');
    await paint(page);
    const found = await page.evaluate(() => {
      const shell = document.querySelector('.migration-tool-shell')!, problems: string[] = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) problems.push('The page scrolls sideways');
      // A short word that sits on two lines was broken inside, not between words.
      const walker = document.createTreeWalker(shell, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement!;
        if (!node.textContent?.trim() || parent.closest('.sr-only,[aria-hidden="true"],details:not([open])>:not(summary),svg,option')) continue;
        for (const match of node.textContent.matchAll(/[A-Za-z]{3,12}/g)) {
          const range = document.createRange(); range.setStart(node, match.index!); range.setEnd(node, match.index! + match[0].length);
          const lines = new Set([...range.getClientRects()].filter(r => r.width && r.height).map(r => Math.round(r.top)));
          if (lines.size > 1) problems.push('Broken word: ' + match[0] + ' in "' + node.textContent.trim().slice(0, 50) + '"');
        }
      }
      return problems;
    });
    expect(found, tab).toEqual([]);
  }
});

test('the ten tab labels stay whole and apart on laptops and upright tablets', async ({ page }) => {
  for (const width of [1366, 1280, 1180, 1100, 1061, 1000, 980, 820, 768]) {
    await open(page, width, 900);
    await asInApp(page, width);
    // German asks “Welcher Weg?” where English asks “Which way?”.
    for (const words of [{}, LONGER]) { await speak(page, words); await paint(page); const found = await page.evaluate(() => {
      const linesOf = (node: Node, start: number, end: number) => { const range = document.createRange(); range.setStart(node, start); range.setEnd(node, end); return [...range.getClientRects()].filter(r => r.width && r.height); };
      const board = document.querySelector('.migration-route-board')!, problems: string[] = [], labels: { text: string; left: number; right: number }[] = [];
      const walker = document.createTreeWalker(board, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent!; if (!text.trim()) continue;
        for (const match of text.matchAll(/[A-Za-z]{2,}/g)) if (new Set(linesOf(node, match.index!, match.index! + match[0].length).map(r => Math.round(r.top))).size > 1) problems.push('Broken word: ' + match[0]);
        if (node.parentElement!.closest('.mg-stage-label') && !node.parentElement!.closest('b')) { const rects = linesOf(node, 0, text.length); labels.push({ text, left: node.parentElement!.closest('.mg-stage-label')!.querySelector('b')!.getBoundingClientRect().left, right: Math.max(...rects.map(r => r.right)) }); }
      }
      if (labels.length !== 5 || labels.some(label => !Number.isFinite(label.right))) problems.push('Not all five questions above the tabs are shown: ' + labels.map(label => label.text).join(', '));
      labels.forEach((label, i) => { if (i && label.left < labels[i - 1].right + 2) problems.push('"' + labels[i - 1].text + '" runs into "' + label.text + '"'); });
      return problems;
    });
    expect(found, width + ' px').toEqual([]); }
  }
});

test('the Tab key meets World in Motion in the order it is drawn and skips nothing', async ({ page }) => {
  for (const width of [1100, 820, 390]) {
    await open(page, width, 900, { tab: 'world' });
    // Up to 1040 px the animals are drawn above the map. Browsers without reading-flow keep the order of the code.
    if (width < 1040 && !(await page.evaluate(() => CSS.supports('reading-flow', 'grid-rows')))) continue;
    const all = await page.evaluate(() => {
      const shell = document.querySelector('.migration-tool-shell')!, row = shell.querySelector('[role="tablist"]')!;
      const stops = [...shell.querySelectorAll<HTMLElement>('button,summary,input,select,a[href],[tabindex="0"]')].filter(node => !row.contains(node)
        && (row.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) && node.tabIndex >= 0 && !(node as HTMLButtonElement).disabled && node.checkVisibility());
      stops.forEach((node, index) => { node.dataset.tabStop = String(index); });
      (row.querySelector('[aria-selected="true"]') as HTMLElement).focus(); return stops.length;
    });
    const met: { id: string; name: string; top: number; bottom: number; left: number; right: number }[] = [];
    for (let i = 0; i <= all; i++) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(() => {
        const node = document.activeElement as HTMLElement, r = node.getBoundingClientRect();
        return node.dataset.tabStop === undefined ? null : { id: node.dataset.tabStop, name: (node.textContent || node.tagName).trim().slice(0, 30), top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left, right: r.right };
      });
      if (!stop) break; met.push(stop);
    }
    expect(new Set(met.map(stop => stop.id)).size, width + ' px: controls reached').toBe(all);
    expect(met.filter((stop, i) => i > 0 && stop.bottom <= met[i - 1].top + 4 && stop.left < met[i - 1].right - 4).map(stop => stop.name), width + ' px: jumps back up').toEqual([]);
  }
});

test('a learner on a phone goes from the question to the test and back to the answer', async ({ page }) => {
  await open(page, 390, 780, { tab: 'why' });
  const option = page.locator('[data-poe-option]').first(); await option.click();
  await page.locator('[data-station-test]').click();
  const bar = page.locator('[data-station-task]'); await expect(bar).toBeVisible();
  const lab = page.locator('[data-station-lab]'); await expect(lab).toBeInViewport();
  // The bar stays in reach while the experiment scrolls under it.
  await page.mouse.move(195, 500); await page.mouse.wheel(0, 260); await paint(page);
  await expect(bar).toBeInViewport();
  await page.locator('[data-station-answer]').click(); await paint(page);
  await expect(page.locator('[data-poe-see]').first()).toBeInViewport();
});

test('forced colors keep the pictures visible under their labels', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await open(page, 1100, 900); await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  for (const tab of ['why', 'flight3d', 'inquiry', 'journey']) {
    await page.locator(`[data-migration-tab="${tab}"]`).click(); await paint(page);
    const covered = await page.evaluate(() => [...document.querySelectorAll('.migration-tool-shell canvas,.migration-tool-shell svg')].flatMap(picture => {
      const box = picture.getBoundingClientRect(); if (box.width < 200 || box.height < 120) return [];
      return [...picture.parentElement!.querySelectorAll('*')].filter(layer => {
        if (layer === picture || layer.closest('svg') || getComputedStyle(layer).position !== 'absolute') return false;
        const r = layer.getBoundingClientRect(), paint = getComputedStyle(layer).backgroundColor;
        const alpha = Number((paint.match(/[\d.]+/g) || [])[3] ?? 1);
        return alpha > 0 && r.width * r.height > box.width * box.height * .5;
      }).map(layer => layer.className || layer.tagName);
    }));
    expect(covered, tab).toEqual([]);
  }
});

test('the energy picture never covers the list of flights', async ({ page }) => {
  await open(page, 1100, 720, { tab: 'inquiry' });
  for (let i = 0; i < 3; i++) { await page.locator('[data-energy-fly]').click(); await paint(page); }
  const runs = page.locator('[data-energy-runs]'); await runs.scrollIntoViewIfNeeded(); await paint(page);
  const overlap = await page.evaluate(() => {
    const picture = document.querySelector('[data-energy-picture]')!.closest('.mg-card')!.getBoundingClientRect(), list = document.querySelector('[data-energy-runs]')!.getBoundingClientRect();
    return Math.min(picture.right, list.right) - Math.max(picture.left, list.left) > 1 && Math.min(picture.bottom, list.bottom) - Math.max(picture.top, list.top) > 1;
  });
  expect(overlap).toBe(false);
});

test('boxes with numbers, month names and folded lists stay whole between phone and laptop', async ({ page }) => {
  for (const [width, tab] of [[660, 'journey'], [768, 'journey'], [680, 'world'], [900, 'routes'], [320, 'aero'], [320, 'wind'], [320, 'inquiry'], [390, 'inquiry']] as const) {
    await open(page, width, 900, { tab, poe: ANSWERED }); await asInApp(page, width);
    await page.evaluate(() => { (document.querySelector('[data-journey-start],[data-energy-fly]') as HTMLElement | null)?.click(); document.querySelectorAll('.migration-tool-shell details').forEach(fold => { (fold as HTMLDetailsElement).open = true; }); }); await paint(page);
    // The longest trip puts the most numbers under the chart.
    if (tab === 'inquiry') { await page.locator('[data-energy-control="distance"] input').evaluate((node: HTMLInputElement) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(node, node.max); node.dispatchEvent(new Event('input', { bubbles: true })); }); await paint(page); }
    if (tab === 'journey') expect(await page.locator('.mg-fx').count(), 'boxes with numbers').toBeGreaterThan(2);
    const found = await page.evaluate(() => {
      const shell = document.querySelector('.migration-tool-shell')!, problems: string[] = [], range = document.createRange();
      const seen = (node: Node, a: number, b: number) => { range.setStart(node, a); range.setEnd(node, b); return [...range.getClientRects()].filter(r => r.width && r.height); };
      const walker = document.createTreeWalker(shell, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement!; if (!node.textContent!.trim() || parent.closest('.sr-only,svg,option') || !parent.checkVisibility({ visibilityProperty: true })) continue;
        for (const word of node.textContent!.matchAll(/[A-Za-z]{3,12}/g)) if (new Set(seen(node, word.index!, word.index! + word[0].length).map(r => Math.round(r.top))).size > 1) problems.push('Broken word: ' + word[0] + ' in "' + node.textContent!.trim().slice(0, 50) + '"');
        const fold = parent.closest('details'), frame = fold?.getBoundingClientRect();
        if (frame && !parent.closest('table,.mg-fuel-scroll') && seen(node, 0, node.textContent!.length).some(r => r.right > frame.right + 1)) problems.push('Runs out of its fold: ' + node.textContent!.trim().slice(0, 40));
      }
      // Names in one row never touch: the months under the slider, the numbers under a chart.
      for (const [row, least] of [['.mg-world-ticks i', 5], ['.mg-fuel-graph .mg-lift-x', 3]] as const) { let last: DOMRect | null = null; const all = shell.querySelectorAll(row), names = [...all].filter(one => one.checkVisibility({ visibilityProperty: true })); if (all.length && names.length < least) problems.push('Only ' + names.length + ' names in ' + row);
        for (const name of names) { range.selectNodeContents(name); const r = range.getBoundingClientRect(); if (last && r.left < last.right && Math.abs(r.top - last.top) < 4) problems.push('Touches the name before it: ' + name.textContent); last = r; } }
      if (shell.querySelectorAll('.mg-world-ticks i,.mg-fuel-graph .mg-lift-x').length < 4 && /world|inquiry/.test(shell.querySelector('[data-migration-workspace]')!.getAttribute('data-migration-workspace')!)) problems.push('No row of names found');
      return problems;
    });
    expect(found, width + ' px, ' + tab).toEqual([]);
  }
});

test('the list of worked-out answers has room beside the two buttons, open and closed', async ({ page }) => {
  for (const width of [861, 900, 1000, 1100]) {
    await open(page, width, 900, { tab: 'world', poe: ANSWERED }); await asInApp(page, width); const fold = page.locator('[data-station-known]'), wide = () => fold.evaluate(node => [node.getBoundingClientRect().width, node.parentElement!.parentElement!.getBoundingClientRect().width]);
    expect(await fold.getAttribute('data-station-known')).toBe('10'); expect((await wide())[0], width + ' px, closed').toBeGreaterThan(330);
    await fold.locator('summary').click(); await paint(page); const [list, row] = await wide(); expect(list, width + ' px, open').toBeGreaterThan(row - 2);
  }
});

test('names painted into the pictures stay inside them on a phone, also when the words are longer', async ({ page }) => {
  // Text in a canvas cannot wrap, and no check of the page text sees it.
  await page.addInitScript(() => {
    const kind = CanvasRenderingContext2D.prototype, fill = kind.fillText, w = window as any; w.__painted = 0; w.__cut = new Set();
    kind.fillText = function(this: CanvasRenderingContext2D, text: string, x: number, y: number, room?: number) {
      const size = this.measureText(text), m = this.getTransform(), left = m.transformPoint({ x: x - size.actualBoundingBoxLeft, y }).x, right = m.transformPoint({ x: x + size.actualBoundingBoxRight, y }).x;
      w.__painted++; if (left < -1 || right > this.canvas.width + 1) w.__cut.add(text);
      return room === undefined ? fill.call(this, text, x, y) : fill.call(this, text, x, y, room);
    };
  });
  for (const [width, words] of [[390, {}], [390, LONGER], [320, {}], [320, LONGER]] as const) for (const tab of ['aero', 'routes']) {
    await open(page, width, 860, { tab }); await asInApp(page, width);
    await speak(page, words); await paint(page);
    const picks = page.locator(tab === 'aero' ? '[data-wing-card]' : '[data-route-species]'), all = await picks.count(); expect(all).toBeGreaterThan(2);
    for (let i = 0; i < all; i++) {
      await picks.nth(i).evaluate(node => (node as HTMLElement).click()); await paint(page);
      if (tab === 'routes') { await page.evaluate(() => (document.querySelector('[data-route-fly]') as HTMLElement | null)?.click()); await paint(page); }
      // The hovering wing has no tilt to set.
      else if (await page.locator('[data-wing-tilt]').count()) for (const tilt of ['3', '11', '17', '20']) {
        await page.locator('[data-wing-tilt]').evaluate((node, value) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(node, value); node.dispatchEvent(new Event('input', { bubbles: true })); }, tilt); await paint(page);
      }
    }
    expect(await page.evaluate(() => (window as any).__painted), tab).toBeGreaterThan(20);
    expect(await page.evaluate(() => [...(window as any).__cut]), width + ' px, ' + tab).toEqual([]);
  }
});

test('the route map names every country in view, and no words lie on each other', async ({ page }) => {
  // The map leaves out a name that has no room. Countries must always find some: "Mexico" went missing for the monarch, whose winter home is there.
  await page.addInitScript(() => {
    const kind = CanvasRenderingContext2D.prototype, fill = kind.fillText, bar = kind.fillRect, w = window as any; let turn = 0; w.__words = []; w.__bars = [];
    const fresh = () => { if (!turn) { turn = 1; w.__words = []; w.__bars = []; Promise.resolve().then(() => { turn = 0; }); } };
    kind.fillText = function(this: CanvasRenderingContext2D, text: string, x: number, y: number) {
      if (this.canvas.closest('.mg-routes')) { fresh(); const size = this.measureText(text), a = this.getTransform().transformPoint({ x: x - size.actualBoundingBoxLeft, y: y - size.actualBoundingBoxAscent }), b = this.getTransform().transformPoint({ x: x + size.actualBoundingBoxRight, y: y + size.actualBoundingBoxDescent }); w.__words.push([text, a.x, a.y, b.x, b.y]); }
      return fill.apply(this, arguments as any);
    };
    kind.fillRect = function(this: CanvasRenderingContext2D, x: number, y: number, wide: number, high: number) {
      if (wide === 54 && high === 11 && this.canvas.closest('.mg-routes')) { const a = this.getTransform().transformPoint({ x, y }); w.__bars.push([a.x - 3, a.y - 3, a.x + 57, a.y + 14]); }
      return bar.apply(this, arguments as any);
    };
  });
  const look = () => page.evaluate(() => { const w = window as any, words = w.__words as [string, number, number, number, number][], bad: string[] = [];
    const meet = (a: number[], b: number[]) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 2 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 3;
    // A name with a pale edge is painted twice in one place.
    words.forEach((one, i) => { words.slice(i + 1).forEach(two => { if (!(one[0] === two[0] && Math.abs(one[1] - two[1]) < 2) && meet(one.slice(1) as number[], two.slice(1) as number[])) bad.push(one[0] + ' / ' + two[0]); }); (w.__bars as number[][]).forEach(bar => { if (meet(one.slice(1) as number[], bar)) bad.push('energy bar / ' + one[0]); }); });
    return { words: words.map(one => one[0]), bars: w.__bars.length as number, bad }; });
  for (const width of [320, 390, 768, 1180]) {
    await open(page, width, 900, { tab: 'routes' }); await asInApp(page, width); await paint(page);
    const animals = await page.locator('[data-route-species]').evaluateAll(all => all.map(one => one.getAttribute('data-route-species')!)); expect(animals.length).toBe(8);
    for (const animal of [...animals.slice(1), animals[0]]) {
      await page.locator(`[data-route-species="${animal}"]`).evaluate(node => (node as HTMLElement).click()); await paint(page); await paint(page);
      const trip = await page.locator('[data-route-fly]').count() > 0, at = `${animal}, ${width} px`, waits = await look();
      // The hummingbird's map ends south of Canada; the crane's trip ends in Texas.
      const want = ['CANADA', 'UNITED STATES', 'MEXICO'].filter(name => !(name === 'CANADA' && animal === 'ruby_hummingbird') && !(name === 'MEXICO' && animal === 'sandhill_crane'));
      expect(want.filter(name => !waits.words.includes(name)), at + ': names missing').toEqual([]); expect(waits.bad, at).toEqual([]); expect(waits.bars > 0, at + ': energy bar').toBe(trip);
      if (!trip) continue;
      // Out of fuel with every stop dried up, in English and with a longer sign.
      for (const words of [{}, LONGER]) {
        await speak(page, words); await page.evaluate(() => document.querySelectorAll('[data-route-dry]').forEach(node => { if (node.getAttribute('aria-pressed') !== 'true' && node.getAttribute('aria-checked') !== 'true' && !(node as HTMLInputElement).checked) (node as HTMLElement).click(); })); await paint(page);
        await page.evaluate(() => (document.querySelector('[data-route-fly]') as HTMLElement).click()); await paint(page); await paint(page); const lands = await look(); expect(lands.bad, at + ', landed').toEqual([]); expect(lands.bars, at).toBeGreaterThan(0);
      }
      await speak(page, {});
    }
  }
});

test('the key in 3D Flight covers neither the name plate nor the birds nor the speed arrows', async ({ page }) => {
  test.setTimeout(180_000);
  // Ukrainian words: the buttons take two lines, one name is a single long word, and the key grows to five or six lines.
  const words = { study_view: 'Ракурс дослідження', airflow_view: 'Потік повітря', species_canada_goose_name: 'Рубіновогорлий колібрі', wake_key: 'Вихровий слід кінчика крила', upwash_key: 'Зовнішній висхідний потік', schematic_layer: 'Схематичний потік повітря', speed_vector_air: 'Повітряна швидкість', stat_ground_speed: 'Шляхова швидкість', mph_unit: 'миль/год', mph_over_ground: 'миль/год відносно землі' };
  await open(page, 390, 860, { tab: 'flight3d', flightShowAirflow: true });
  await page.waitForFunction(() => { const rec = (window as any).__glCanvas?.()?.rec; if (!rec?.scene?.getObjectByName('migration-flock')) return false; if (!rec.__seen) { rec.__seen = true; const before = rec.scene.onBeforeRender; rec.scene.onBeforeRender = function (r: any, sc: any, camera: any, ...rest: any[]) { const at = [...camera.position.toArray(), camera.aspect].map((v: number) => v.toFixed(2)).join(); rec.still = at === rec.at ? rec.still + 1 : 0; rec.at = at; rec.camera = camera; if (before) before.call(this, r, sc, camera, ...rest); }; } return !!rec.camera; }, null, { timeout: 45_000 });
  // Airflow alone, then speed arrows in calm air, then a headwind seen from above: there the wind arrow reaches furthest down.
  for (const [speed, view, blows] of [[false, 'chase', 0], [true, 'chase', 0], [true, 'aerial', -15]] as [boolean, string, number][]) {
    await page.evaluate(([flightShowSpeedVectors, flightCamera, flightWind]) => { Object.assign((window as any).__toolData.migration, { flightShowSpeedVectors, flightCamera, flightWind }); (window as any).__rerender(); (window as any).__glCanvas().rec.still = 0; }, [speed, view, blows]);
    await page.waitForFunction(() => (window as any).__glCanvas().rec.still > 3); // The camera glides to its new place.
    for (const own of blows ? [words] : [{}, words]) {
      await speak(page, own);
      for (const width of own === words ? [390, 320, 560, 740, 780, 1180] : [390, 1180]) {
        await page.setViewportSize({ width, height: 860 }); await asInApp(page, width); await paint(page);
        await page.waitForFunction(() => { const box = document.querySelector('.migration-flight-stage canvas')!.getBoundingClientRect(), rec = (window as any).__glCanvas().rec; return rec.still > 1 && Math.abs(rec.camera.aspect - Math.max(320, box.width) / box.height) < 0.03; }); await paint(page); // The picture is never drawn narrower than 320 px.
        const found = await page.evaluate(speedOn => {
          const w = window as any, stage = document.querySelector('.migration-flight-stage')!, key = stage.querySelector('.migration-flight-layer-key')!, plate = stage.querySelector('.migration-flight-badge')!, k = key.getBoundingClientRect(), b = plate.getBoundingClientRect(), frame = stage.getBoundingClientRect(), problems: string[] = [];
          const meet = (x: DOMRect, y: DOMRect) => x.width > 0 && y.width > 0 && Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1;
          if (!k.width) problems.push('There is no key'); if (k.left < frame.left + 4 || k.right > frame.right - 4) problems.push('The key touches the edge of the picture'); if (meet(k, b)) problems.push('The key covers the name plate');
          const route = stage.querySelector('.migration-flight-route'); if (route && meet(route.getBoundingClientRect(), k)) problems.push('The key covers the route box');
          stage.querySelectorAll('.migration-scene-tools button').forEach(one => { const box = one.getBoundingClientRect(); if (meet(box, b)) problems.push('The name plate touches: ' + one.textContent); if (meet(box, k)) problems.push('The key touches: ' + one.textContent); });
          const range = document.createRange(), walker = document.createTreeWalker(plate, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) { range.selectNodeContents(node); if ([...range.getClientRects()].some(r => r.width && (r.right > b.right || r.left < b.left))) problems.push('Sticks out of the name plate: ' + node.textContent); }
          // The birds and the arrows themselves: every third corner of their bodies, seen through the camera.
          const { scene, camera } = w.__glCanvas().rec, view = stage.querySelector('canvas')!.getBoundingClientRect(), point = new w.THREE.Vector3(); scene.updateMatrixWorld(true);
          const under = (name: string) => { let all = 0, hidden = 0; scene.getObjectByName(name)?.traverse((part: any) => { for (let up = part; up; up = up.parent) if (!up.visible) return; const spots = part.isMesh && part.geometry?.attributes?.position; if (!spots) return;
            for (let i = 0; i < spots.count; i += 3) { point.fromBufferAttribute(spots, i).applyMatrix4(part.matrixWorld).project(camera); if (Math.abs(point.x) > 1 || Math.abs(point.y) > 1 || point.z > 1) continue; all++; const x = view.left + (point.x + 1) * view.width / 2, y = view.top + (1 - point.y) * view.height / 2; if (x > k.left && x < k.right && y > k.top && y < k.bottom) hidden++; } }); return { all, share: all ? hidden / all : 0 }; };
          const birds = under('migration-flock'), arrows = ['air', 'wind', 'ground'].map(id => under('migration-speed-' + id)).filter(one => one.all); if (birds.all < 200) problems.push('The birds were not found'); if (birds.share > 0.03) problems.push('The key hides ' + Math.round(birds.share * 100) + ' % of the birds');
          if (speedOn && arrows.length < 2) problems.push('The speed arrows were not found'); if (speedOn && arrows.some(one => one.share > 0)) problems.push('The key hides a speed arrow');
          return problems;
        }, speed);
        expect(found, width + ' px, speed arrows ' + speed + ', wind ' + blows + (own === words ? ', longer words' : '')).toEqual([]);
      }
    }
  }
  // In the study view the numbers on the body parts stay in sight as well.
  await page.evaluate(() => { Object.assign((window as any).__toolData.migration, { flightShowSpeedVectors: false, flightCamera: 'study', flightShowAnatomy: true }); (window as any).__rerender(); });
  for (const width of [1180, 780, 390]) {
    await page.setViewportSize({ width, height: 860 }); await asInApp(page, width); await paint(page);
    await page.waitForFunction(() => { const box = document.querySelector('.migration-flight-stage canvas')!.getBoundingClientRect(), rec = (window as any).__glCanvas().rec; return !!rec.scene.getObjectByName('migration-anatomy-marker-4') && Math.abs(rec.camera.aspect - box.width / box.height) < 0.03; }); await paint(page);
    const covered = await page.evaluate(() => {
      const w = window as any, { scene, camera } = w.__glCanvas().rec, stage = document.querySelector('.migration-flight-stage')!, view = stage.querySelector('canvas')!.getBoundingClientRect(), k = stage.querySelector('.migration-flight-layer-key')!.getBoundingClientRect(), point = new w.THREE.Vector3(), room = 14; scene.updateMatrixWorld(true);
      return [1, 2, 3, 4].filter(n => { scene.getObjectByName('migration-anatomy-marker-' + n).getWorldPosition(point).project(camera); const x = view.left + (point.x + 1) * view.width / 2, y = view.top + (1 - point.y) * view.height / 2; return x > k.left - room && x < k.right + room && y > k.top - room && y < k.bottom + room; });
    });
    expect(covered, width + ' px, numbers behind the key').toEqual([]);
  }
});

test('a page that runs from right to left keeps the room of the lists and turns the travel arrow', async ({ page }) => {
  const read = () => page.evaluate(() => [...document.querySelectorAll('.migration-tool-shell :is(ul,ol)')].map(list => list.className + ' ' + getComputedStyle(list).paddingInlineStart));
  for (const tab of ['why', 'world', 'wind', 'vformation', 'navigate', 'inquiry']) {
    await open(page, 1100, 900, { tab, sky: { pick: 'c', watched: true } });
    // The rule of the app that this is about (app_styles_module.js). The test page has no app around the lab.
    await page.addStyleTag({ content: '[dir="rtl"] ul,[dir="rtl"] ol{padding-left:0;padding-inline-start:1.5rem;}' });
    const before = await read(); expect(before.length, tab).toBeGreaterThan(0);
    const arrow = () => page.evaluate(() => { const cell = document.querySelector('.migration-tool-shell [data-do="t"]'); return cell && getComputedStyle(cell).getPropertyValue('--mg-glyph').trim(); });
    const first = await arrow();
    // A list outside the lab shows that the rule is at work.
    expect(await page.evaluate(() => { document.documentElement.dir = 'rtl'; const list = document.body.appendChild(document.createElement('ul')), room = getComputedStyle(list).paddingInlineStart; list.remove(); return room; })).toBe('24px');
    expect(await read(), tab).toEqual(before);
    if (tab === 'world') { expect(first).toMatch(/2192|\u2192/); expect(await arrow()).toMatch(/2190|\u2190/); }
  }
});
