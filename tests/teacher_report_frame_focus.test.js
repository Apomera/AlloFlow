// Tab enters a report's child window. Chromium can leave the surrounding
// dialog scrolled to the controls even as End moves the document inside it.
import { afterAll, beforeAll, expect, it } from 'vitest';
import { chromium } from 'playwright';
import { resolve } from 'node:path';

let browser;
beforeAll(async () => { browser = await chromium.launch({ headless: true }); }, 40000);
afterAll(async () => { await browser?.close(); });

async function loadDashboard(page) {
  const url = 'http://127.0.0.1/teacher-test';
  // A local origin for the dashboard's storage, with no network requests.
  await page.route('**/*', route => route.request().url() === url
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><main id="app"></main>' })
    : route.abort());
  await page.goto(url);
  // Reproduce a wrapped header without depending on the optional CRA build.
  await page.addStyleTag({ content: `
    html {font-size:200%}
    [data-report-preview] {position:fixed; inset:0}
    [data-report-preview] > div {height:100%; overflow:auto; display:flex; flex-direction:column}
    [data-report-preview] > div > div {flex:none; min-height:100vh}
    [data-report-preview] iframe {width:100%; border:0}
  ` });
  for (const lib of ['react/umd/react.production.min.js', 'react-dom/umd/react-dom.production.min.js']) {
    await page.addScriptTag({ path: resolve('desktop/web-app/node_modules', lib) });
  }
  await page.evaluate(() => {
    window.AlloModules = {};
    window.AlloIcons = {};
    window.X = () => null;
    window.warnLog = window.debugLog = () => {};
    window.__alloT = key => key;
    window.AlloLanguageContext = React.createContext({ t: window.__alloT });
  });
  for (const file of ['quiz_live_aggregators.js', 'resource_content_fingerprint_module.js', 'teacher_module.js']) {
    await page.addScriptTag({ path: resolve('desktop/web-app/public', file) });
  }
}

async function openReport(page) {
  await loadDashboard(page);
  await page.evaluate(() => {
    const learner = {
      id: 'sample', studentNickname: 'Robin', responses: {},
      history: [{ type: 'note-taking', title: 'Shadows', id: 'book', data: { text: 'Morning shade. '.repeat(120) } }]
    };
    const view = React.createElement(AlloModules.TeacherDashboard, {
      dashboardData: [learner], setDashboardData() {}, onClose() {}, addToast() {},
      generateResourceHTML: item => '<p>' + item.data.text + '</p>'
    });
    ReactDOM.createRoot(document.getElementById('app')).render(view);
  });
  await page.locator('[data-report-trigger="notebook"]').press('Enter');
  await page.locator('[data-report-print]:enabled').waitFor();
}

it.each([[320, 700], [844, 390]])('keeps the report visible when tabbing into it at %i × %i', async (width, height) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  try {
    await openReport(page);
    const frame = page.locator('[data-report-preview] iframe');
    const last = page.locator('[data-report-html]');
    const visible = () => frame.evaluate(el => {
      const pane = el.getBoundingClientRect();
      const wrapper = el.parentElement.getBoundingClientRect();
      return pane.height > 0 && pane.top >= wrapper.top - 1 && pane.bottom <= wrapper.bottom + 1;
    });
    const atEnd = () => frame.evaluate(el => {
      const scroller = el.contentDocument.scrollingElement;
      return scroller.scrollTop > 0 && scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= 1;
    });
    const checkView = () => expect.poll(visible, { timeout: 4000 }).toBe(true);

    await last.focus();
    await last.evaluate(button => button.scrollIntoView({ block: 'end' }));
    expect(await visible()).toBe(false);
    await page.keyboard.press('Tab');
    expect(await frame.evaluate(el => el === document.activeElement)).toBe(true);
    await checkView();

    // Stay on the same focused report when the controls wrap after Tab.
    await frame.evaluate(el => { el.previousElementSibling.style.paddingBottom = '10rem'; });
    await checkView();
    await page.setViewportSize({ width: height, height: width });
    await checkView();
    expect(await frame.evaluate(el => el === document.activeElement)).toBe(true);
    await page.keyboard.press('End');
    await expect.poll(atEnd, { timeout: 4000 }).toBe(true);
    await page.keyboard.press('Shift+Tab');
    expect(await last.evaluate(el => el === document.activeElement)).toBe(true);
    await page.keyboard.press('Tab');
    await checkView();
    expect(await atEnd()).toBe(true);
    await page.keyboard.press('Escape');
    await frame.waitFor({ state: 'detached' });
  } finally { await page.close(); }
}, 30000);

it.each(['layout', 'visual'])('keeps the family topic and selection visible when the keyboard shrinks the %s viewport', async mode => {
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, hasTouch: true, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  try {
    await loadDashboard(page);
    await page.addStyleTag({ content: `
      [data-td-scroll] {position:fixed; inset:80px 0 0; overflow:auto; overflow-anchor:none}
      [data-td-family-topic] {font-size:1rem; height:64px; width:95%; box-sizing:border-box}
      [data-td-family-preview] {margin-bottom:420px}
    ` });
    await page.evaluate(() => {
      const question = { type: 'mcq', question: 'Which can form a cloud?', options: ['Drops', 'Stars'], correctAnswer: 'Drops' };
      const version = AlloModules.QuizLiveAggregators.assessmentItemSignature(question);
      const item = {
        number: 1, answered: true, hasResponse: true, questionSignature: version,
        answer: { optionIdx: 0, optionText: 'Drops' }, practice: [{ response: 'Stars' }, { response: 'Drops' }]
      };
      const learner = {
        id: 'example', studentNickname: 'Robin', studentFileId: 'file-example',
        history: [{ id: 'sky', type: 'quiz', title: 'Weather', data: { questions: [question] } }],
        responses: { sky: { assessmentDraft: { items: [item], assessmentIdentity: { resourceId: 'sky' }, attemptId: 'attempt1' } } }
      };
      ReactDOM.createRoot(document.getElementById('app')).render(React.createElement(AlloModules.TeacherDashboard, {
        dashboardData: [learner], setDashboardData() {}, onClose() {}, addToast() {}
      }));
    });
    await page.locator('#teacher-dashboard-tab-students').press('Enter');
    await page.locator('[data-help-key="dashboard_review_btn"]').press('Enter');
    const review = page.locator('[data-td-learning-item]');
    if (!await review.evaluate(el => el.open)) await review.locator('summary').press('Enter');
    await review.locator('[data-td-verdict="practice"]').check();
    const field = review.locator('[data-td-family-topic]');
    await field.fill('How clouds form');
    await field.evaluate(el => {
      el.scrollIntoView({ block: 'center' });
      el.setSelectionRange(4, 10);
    });
    const inView = () => field.evaluate(el => {
      const rect = el.getBoundingClientRect();
      const pane = el.closest('[data-td-scroll]').getBoundingClientRect();
      return rect.top >= pane.top && rect.bottom <= Math.min(pane.bottom, visualViewport.height);
    });
    expect(await inView()).toBe(true);
    expect(await field.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan(360);
    if (mode === 'layout') await page.setViewportSize({ width: 320, height: 360 });
    else await page.evaluate(() => {
      // A keyboard can cover the page without changing the layout viewport.
      Object.defineProperty(visualViewport, 'height', { value: 360 });
      visualViewport.dispatchEvent(new Event('resize'));
    });
    await expect.poll(inView, { timeout: 3000 }).toBe(true);
    expect(await field.evaluate(el => [el === document.activeElement, el.selectionStart, el.selectionEnd])).toEqual([true, 4, 10]);
    await page.keyboard.insertText('raindrops');
    expect(await field.inputValue()).toBe('How raindrops form');
  } finally { await page.close(); }
}, 30000);

it('labels unopened resources as file contents and wraps the translated count', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
  page.setDefaultTimeout(6000);
  try {
    await loadDashboard(page);
    await page.addStyleTag({ content: `
      [data-help-key="dashboard_all_tool_activity"] h4 {font-size:1rem; width:250px}
      h4.flex {display:flex}
      h4.flex-wrap {flex-wrap:wrap}
    ` });
    await page.evaluate(() => {
      const labels = {
        'teacher.grade_review.file_inventory': 'Recursos de este archivo',
        'teacher.grade_review.resource_types': 'Tipos de recursos · {count}',
        'teacher.grade_review.inventory_hint': 'La lista puede incluir recursos sin abrir.',
        'teacher.grade_review.resource_labels.quiz': 'Cuestionarios',
        'teacher.grade_review.resource_labels.glossary': 'Glosarios'
      };
      const t = key => labels[key] || key;
      const learner = { id: 'sample', studentNickname: 'Robin', responses: {}, history: [
        { id: 'first', type: 'glossary', data: [] }, { id: 'second', type: 'glossary', data: [] },
        { id: 'untouched', type: 'quiz', data: { questions: [] } }
      ] };
      // Keep CSV names and externally registered labels independent of the UI language.
      AlloModules.TeacherMetricRegistry.push({ id: 'extra', label: 'Custom tool', count: () => 1, color: 'blue' });
      ReactDOM.createRoot(document.getElementById('app')).render(
        React.createElement(AlloLanguageContext.Provider, { value: { t } },
          React.createElement(AlloModules.TeacherDashboard, {
            dashboardData: [learner], dashboardView: 'detail', selectedStudentId: learner.id,
            setDashboardData() {}, onClose() {}, addToast() {}
          })));
    });
    const panel = page.locator('[data-help-key="dashboard_all_tool_activity"]');
    const heading = panel.locator('h4');
    expect(await heading.locator('span').innerText()).toBe('Tipos de recursos · 3');
    expect(await heading.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    expect(await panel.locator('p').textContent()).toContain('recursos sin abrir');
    expect(await panel.locator('.grid > div > div:first-child').allTextContents()).toEqual(['2', '1', '1']);
    const tiles = await panel.locator('.grid').textContent();
    for (const label of ['Glosarios', 'Cuestionarios', 'Custom tool']) expect(tiles).toContain(label);
    expect(await page.locator('[data-td-learning-item]').count()).toBe(0);
    expect(await page.evaluate(() => AlloModules.TeacherMetricRegistry.find(tool => tool.id === 'quiz').label)).toBe('Quizzes');
  } finally { await page.close(); }
}, 30000);
