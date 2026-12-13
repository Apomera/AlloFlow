// Offline browser smoke test. All site assets come from disk, and Google services are in memory.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const Zip = require('jszip');
const root = path.resolve(__dirname, '..');
const text = name => fs.readFileSync(path.join(root, name), 'utf8');
const fixture = text('tests/class_mailbox_submission_pickup.test.js');
const mocks = fixture.slice(fixture.indexOf('function makeSandbox('), fixture.indexOf('const PACK = '));
const mailbox = new Function('gsSource', 'expect', mocks + ';return makeSandbox();')(
  text('apps_script/session_mailbox/Code.gs'), value => ({ toContain: sub => assert(value.includes(sub)) }));
const site = 'https://packets.example.test/';
const endpoint = 'https://script.google.com/macros/s/synthetic-assignment/exec';
const capture = async (page, name) => {
  if (process.env.PACKETS_RETURNS_DIR) await page.screenshot({
    path:path.join(process.env.PACKETS_RETURNS_DIR,name+'.png'), fullPage:true
  });
};
const board = { kind: 'alloflow-packets-class', version: 1, defaults: { count: 4 }, students: [
  { code: 'Orchid', profile: { focus: 'math_ccc', count: 1, difficulty: 'all' } },
  { code: 'Moss', profile: { focus: 'math_ccc', count: 1, difficulty: 'all' } },
  { code: 'Pine', profile: { focus: 'read_along', language: 'es', spacing: true } },
  { code: 'Birch', profile: { focus: 'vocab_meaning', language: 'fr', largeText: true } },
  { code: 'Meadow', profile: { focus: 'segmentation', difficulty: 'easy' } },
  { code: 'Willow', profile: { focus: 'missing_letter', difficulty: 'all' } },
  { code: 'River', profile: { focus: 'syllable_counting', language: 'vi' } },
  { code: 'Rain', profile: { focus: 'isolation', language: 'es', contrast: true } }
] };
// Finish the same offline lesson on two different practice days in isolated, fictional student contexts.
async function practiceDay(browser, html, day, retry = false, study = false) {
  const pupil = await browser.newPage({ acceptDownloads: true });
  pupil.setDefaultTimeout(7000);
  try {
    const url = site + 'practice.html';
    await pupil.route('**/*', r => r.request().url() === url ? r.fulfill({contentType:'text/html',body:html}) : r.abort());
    await pupil.clock.install({time: new Date(Date.now() - day * 86400000)});
    await pupil.goto(url);
    await pupil.locator('button.primary:visible').first().click();
    const pad = pupil.locator('[data-pad-input]');
    for (let i = 0; i < (retry ? 1 : 4); ++i) {
      // Miss the first recall, copy the correct answer and then recall it independently.
      if (study) {
        await pupil.clock.runFor(350); // allow the player’s post-navigation tap guard
        await pupil.locator('[data-cover]').click();
      }
      for (const key of (retry || study ? ['5','Enter'] : ['4','Enter','5','Enter','5','Enter'])) await pad.press(key);
      await pupil.locator('button[data-next]').click();
    }
    const [download] = await Promise.all([pupil.waitForEvent('download'), pupil.click('[data-save-csv]')]);
    return {name:'work-' + day + '.csv', mimeType:'text/csv', buffer:fs.readFileSync(await download.path())};
  } catch (e) { console.error((await pupil.locator('body').innerText()).slice(0, 350)); throw e; }
  finally { await pupil.close(); }
}
async function checkTrialReturn(context,oneOff,original,days) {
  await oneOff.click('#share');
  const [file] = await Promise.all([oneOff.waitForEvent('download'),oneOff.click('#download-one')]);
  const html = fs.readFileSync(await file.path(),'utf8');
  assert.match(require(path.join(root,'packets_verify_core.js')).readParts(html).lesson.revision, /-x1-p[a-f0-9]{8}$/);
  const trial = await practiceDay(context.browser(),html,0,false,true);
  const p = await context.newPage();
  try {
    await p.setViewportSize({width:320,height:660});
    await p.goto(site+'packets-class.html');
    const [chooser] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await chooser.setFiles([{name:'original.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(original))}, ...days,trial]);
    const row = p.locator('[data-code="Luna"]');
    await row.locator('.trial-review').waitFor({timeout:8000});
    const comparison = await row.locator('.trial-review').innerText();
    assert.match(comparison,/Full challenge[\s\S]*0 of 4[\s\S]*Standard[\s\S]*4 of 4/);
    assert.match(comparison,/4 facts in both lessons/);
    assert.match(comparison,/Retried before, first try in the trial/);
    assert.equal(await row.getByRole('button',{name:/Select suggestion/}).count(),0);
    await row.locator('.work-samples > summary').click();
    assert.match(await row.innerText(), /0 of 8 correct on the first try/);
    await row.locator('.work-samples > summary').click();
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await capture(p,'class-trial');
    await row.getByRole('button',{name:'Keep current practice for Luna'}).click();
    assert.equal(await p.innerText('#review-selected'),'Review decisions');
    assert.match(await p.innerText('.progress-actions'),/Keep practice for 1 student/);
    await p.click('#review-selected');
    assert.match(await p.innerText('#progress article.version'), /Keep current practice\s+Practice math facts · Full challenge/);
    assert.equal(await p.locator('#try-changes').count(),0);
    await p.click('#apply-changes');
    await p.getByText('Kept current practice for 1 student',{exact:true}).waitFor();
    assert.equal(await p.locator('#save-changes, #prepare-next').count(),0);
    const [fileKept] = await Promise.all([p.waitForEvent('download'),p.click('#save-updated')]);
    const kept = fs.readFileSync(await fileKept.path());
    const learner = JSON.parse(kept.toString()).students[0];
    assert.equal(learner.profile.difficulty,'all');
    assert.deepEqual(Object.keys(learner.kept).sort(),['difficulty','focus','through']);
    const again = await context.newPage();
    try {
      await again.goto(site+'packets-class.html');
      const [open] = await Promise.all([again.waitForEvent('filechooser'),again.click('#open')]);
      await open.setFiles([{name:'kept.json',mimeType:'application/json',buffer:kept},...days,trial]);
      await again.getByText(/No new suggestions/).waitFor();
      assert.equal(await again.locator('.trial-review').count(),0);
      await again.getByText(/Review students \(1\)/).click();
      await again.locator('.progress-card > summary').click();
      await again.locator('.work-samples > summary').click();
      assert.match(await again.innerText('#progress'),/0 of 8 correct on the first try/);
      assert.match(await again.innerText('#progress'),/One-lesson trial · Practice math facts · Standard/);
      assert(await again.locator('#review-selected').isHidden());
    } finally { await again.close(); }
    await p.click('#undo-changes');
    await row.getByRole('button',{name:'Review trial settings for Luna'}).click();
    assert.equal(await row.locator('.adjust-practice select').last().inputValue(),'medium');
    assert(await p.locator('#review-selected').isHidden());
    await row.getByText('Select this change').click();
    await p.click('#review-selected');
    assert.match(await p.innerText('#progress'), /Full challenge → Standard/);
    await p.click('#apply-changes');
    const [updated] = await Promise.all([p.waitForEvent('download'), p.click('#save-updated')]);
    const saved = JSON.parse(fs.readFileSync(await updated.path(),'utf8')).students[0];
    assert.equal(saved.profile.difficulty,'medium');
    assert.equal(saved.profile.readingGuide,true);
    assert(!saved.kept);
  } catch(e) { console.error((await p.innerText('body')).slice(0,850)); throw e; }
  finally { await p.close(); }
  await oneOff.click('#return');
}
async function checkOfflineReturns(context, teacher, days) {
  const p = await context.newPage();
  const click = id => p.click('#' + id);
  const reopen = async (file, files = []) => {
    await p.goto(site + 'packets-class.html');
    const [chooser] = await Promise.all([p.waitForEvent('filechooser'), click('reopen')]);
    await chooser.setFiles([{name:'teacher.json', mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))}, ...files]);
    await p.waitForSelector('#dashboard:not([hidden])');
  };
  try {
    await reopen(teacher);
    assert.match(await p.innerText('#received'),/0 of 1/);
    const [add] = await Promise.all([p.waitForEvent('filechooser'),click('add-returns')]);
    await add.setFiles([days[0],days[0],days[1]]);
    await p.getByText('1 of 1 received',{exact:true}).waitFor();
    assert.match(await p.innerText('#file-report'), /1 duplicate/);
    assert.match(await p.innerText('#returns'), /0 of 4 correct/);
    assert(await p.locator('#connected').isHidden());
    assert(await p.locator('#refresh').isHidden());
    const [file] = await Promise.all([p.waitForEvent('download'), click('track')]);
    const checked = JSON.parse(fs.readFileSync(await file.path(),'utf8'));
    assert(checked.fileReturns.rows[0].received);
    assert(!/2 \+ 3|firstTry|sessionId|admin|contents|takeHomeResult|answers/.test(JSON.stringify(checked)));
    await click('progress-returns');
    assert.match(await p.innerText('#progress'), /Full challenge → Standard/);
    await click('weekly-overview');
    const [draft] = await Promise.all([context.waitForEvent('page'), click('weekly-lists')]);
    await draft.click('.personal-list summary');
    assert.match(await draft.inputValue('#personal-input-0'),/2 \+ 3/);
    await draft.fill('#personal-input-0','2 + 3');
    await draft.click('#make');
    await draft.click('#share');
    const [focused] = await Promise.all([draft.waitForEvent('download'),draft.click('#download-one')]);
    const retry = await practiceDay(context.browser(),fs.readFileSync(await focused.path(),'utf8'),1,true);
    await draft.close();
    assert.match(retry.buffer.toString('utf8'),/-t1-p[a-f0-9]{8}/);
    const [append] = await Promise.all([p.waitForEvent('filechooser'),click('progress-import')]);
    await append.setFiles(retry);
    await p.getByText('Targeted practice · item review only',{exact:true}).waitFor({state:'attached'});
    const student = p.locator('article.progress-card');
    assert.match(await student.innerText(),/Full challenge → Standard/);
    assert.match(await student.innerText(),/0 of 8 correct on the first try over 2 days/);
    await student.locator('.work-samples summary').click();
    assert.match(await student.locator('.practice-gains').innerText(),/2 \+ 3/);
    const pending = await student.getByText(/Still to practice/).innerText();
    assert(!pending.includes('2 + 3') && pending.includes('1 + 4'));
    await click('progress-back');
    await reopen(checked);
    assert.match(await p.innerText('#received'),/1 of 1/);
    assert.match(await p.innerText('#returns'),/original result/);
    assert(await p.locator('#progress-returns').isHidden());
    await click('disconnect');
    await click('class-checklist');
    await p.setInputFiles('#return-files', days[0]);
    await p.getByText(/0 of 4 correct/).waitFor();
    await click('disconnect');
    await click('next');
    // The same materials on a new assignment must not inherit an earlier return.
    await p.fill('#facts', '2 + 3, 1 + 4, 7 - 2, 10 - 5');
    await click('make');
    await click('share');
    await p.click('#file-tracking > summary');
    await click('file-dashboard');
    assert.match(await p.innerText('#received'),/0 of 1/);
    assert.match(await p.innerText('#file-report'),/did not match this assignment/);
    await click('disconnect');
    assert(await p.locator('#share-panel').isVisible());
    // Test a large shared version. Only the code name on the result should match.
    const big = JSON.parse(JSON.stringify(teacher));
    for (let n=1;n<40;n++) {
      const code = 'Sun' + String(n).padStart(2,'0');
      big.students.push({...teacher.students[0],code});
      big.fileReturns.rows.push({...teacher.fileReturns.rows[0],code});
    }
    await reopen(big,[days[0]]);
    assert.match(await p.innerText('#received'),/1 of 40/);
    assert.equal(await p.locator('.return-card:visible').count(),8);
    await click('more-returns');
    assert.equal(await p.locator('.return-card:visible').count(),16);
    await click('view-waiting');
    assert(!/Luna/.test(await p.innerText('#returns')));
    await p.fill('#return-find','sun39');
    assert.equal(await p.locator('.return-card:visible').count(),1);
    await click('view-received');
    assert(await p.locator('#no-returns').isVisible());
    await click('return-show-all');
    await click('view-received');
    assert.equal(await p.locator('.return-card:visible').count(),1);
    await p.click('#returns .returned summary');
    await p.setViewportSize({width:320,height:680});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.setViewportSize({width:390,height:780});
    await capture(p,'file-returns');
  } finally { await p.close(); }
}
async function saveEditorDraft(p,name='') {
  if (!await p.$('#draft-tools[open]')) await p.click('#draft-summary');
  if (name) await p.fill('#draft-name',name);
  const [file] = await Promise.all([p.waitForEvent('download'),p.click('#save-draft')]);
  const buffer = fs.readFileSync(await file.path());
  assert.match(file.suggestedFilename(),/^Packets-lesson-draft-.*\.json$/);
  assert(!/packetId|private-token|approval|sessionId|fileReturns|firstTry|mailboxHash|packId|https:\/\//.test(buffer.toString()));
  assert.match(await p.innerText('#draft-status'),/Open class file/);
  return {name:file.suggestedFilename(),mimeType:'application/json',buffer};
}
async function openEditorDraft(context,file,width=375) {
  const p = await context.newPage();
  await p.setViewportSize({width,height:740});
  await p.goto(site+'packets-class.html');
  const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
  await pick.setFiles(file);
  await p.waitForSelector('#draft-resumed:visible, #problem:not(:empty)');
  assert.equal(await p.innerText('#problem'),'');
  assert(await p.locator('#materials-title').evaluate(el=>el===document.activeElement));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth + 1));
  return p;
}
async function checkDrafts(context) {
  const p = await context.newPage();
  try {
    await p.goto(site+'packets-class.html');
    await p.getByText('Start with code names',{exact:true}).click();
    await p.fill('#codes','Lily\nAcorn\nBerry');
    await p.click('#use');
    await p.selectOption('#first-practice select','blending');
    await p.click('#next');
    await p.selectOption('#today','math_ccc');
    await p.click('#lesson-summary');
    await p.getByRole('checkbox',{name:'Include Acorn'}).uncheck();
    const lily = p.locator('.lesson-person').filter({hasText:'Lily'});
    await lily.locator('summary').first().click();
    await lily.locator('[data-setting=focus]').selectOption('missing_letter');
    await p.click('#pick-done');
    await p.fill('#words','cat, hat, mat');
    await p.fill('#facts','3 + ');
    const file = await saveEditorDraft(p,'Lesson / 4');
    assert.match(file.name,/Lesson-4-/);
    await p.click('#back');
    await p.click('#clear');
    await p.locator('#empty:visible').waitFor();
    const q = await openEditorDraft(context,file,320);
    try {
      assert.equal(await q.inputValue('#facts'),'3 + ');
      assert.equal(await q.inputValue('#today'),'math_ccc');
      assert.match(await q.innerText('#lesson-summary'),/2 of 3/);
      assert.match(await q.innerText('#mix'),/Fill in missing letters/);
      await q.click('#make');
      assert(await q.locator('#facts').evaluate(el=>el===document.activeElement));
      await q.fill('#facts','3 + 4, 6 - 3');
      await q.click('#back');
      q.once('dialog',d=>d.dismiss());
      await q.click('#clear');
      assert(await q.locator('#students').isVisible());
      await q.click('#next');
      assert.equal(await q.inputValue('#facts'),'3 + 4, 6 - 3');
      await q.click('#make');
      await q.waitForSelector('#review:visible');
      assert.match(await q.innerText('#summary'),/2 of 2 ready/);
      const next = await saveEditorDraft(q);
      assert.equal(JSON.parse(next.buffer).title,'Lesson / 4');
      assert.equal(await q.locator('#reuse-draft:visible').count(),0);
      await q.click('#share');
      assert.match(await q.innerText('#not-included'),/Acorn/);
      const [zipFile] = await Promise.all([q.waitForEvent('download'),q.click('#download')]);
      const zip = await Zip.loadAsync(fs.readFileSync(await zipFile.path()));
      assert.equal(Object.keys(zip.files).length,2);
      for (const [name,entry] of Object.entries(zip.files)) {
        const contents = await entry.async('string');
        assert(!contents.includes('Acorn') && !contents.includes('Lesson / 4'));
        assert(!contents.includes(name.includes('Lily') ? 'Berry' : 'Lily'));
        assert(!contents.includes('alloflow-packets-lesson-draft'));
      }
    } finally { await q.close(); }
    // The second class keeps its settings and requires affirmative replacement
    // of existing materials, even when only one compatible list is available.
    await p.getByText('Start with code names',{exact:true}).click();
    await p.fill('#codes','Gull');
    await p.click('#use');
    await p.click('#next');
    await p.fill('#words','dog, log');
    await p.click('#draft-summary');
    await p.setInputFiles('#draft-file',file);
    const reuse = p.getByRole('button',{name:'Use selected materials'});
    await reuse.waitFor();
    assert(await reuse.isDisabled());
    assert(!/Lily|Acorn|3 \+/.test(await p.innerText('#reuse-preview')));
    assert.equal(await p.inputValue('#words'),'dog, log');
    await p.getByRole('checkbox',{name:/Replace English words/}).check();
    await capture(p,'class-reuse');
    await reuse.click();
    assert.equal(await p.inputValue('#words'),'cat, hat, mat');
    assert.equal(await p.inputValue('#facts'),'');
    await p.getByText('Undo material changes',{exact:true}).click();
    assert.equal(await p.inputValue('#words'),'dog, log');
    await p.setInputFiles('#draft-file',file);
    await reuse.waitFor();
    await p.fill('#words','sun, fun');
    assert(await p.locator('#reuse-preview').isHidden());
    assert.equal(await p.inputValue('#words'),'sun, fun');
    const saved = JSON.parse((await saveEditorDraft(p)).buffer);
    assert.deepEqual(saved.group.students,[{code:'Gull',profile:{}}]);
    assert.equal(saved.lesson.today,'');
    assert(!JSON.stringify(saved).includes('Acorn'));
    assert(await p.evaluate(()=>[localStorage,sessionStorage].every(store=>!JSON.stringify(store).includes('Acorn'))));
    // Editing settings during a progress review must preserve a temporary group.
    await p.click('#back');
    await p.click('#clear');
    await p.click('#sample');
    await p.click('#next');
    await p.click('#lesson-summary');
    await p.getByRole('checkbox',{name:'Include GreenOwl'}).uncheck();
    await p.click('#pick-done');
    await p.fill('#words','cat, fresh, hat, list');
    await p.click('#back');
    await p.click('#progress-open');
    const first = p.locator('[data-code=BlueFox]');
    assert.match(await first.innerText(),/same 8 words appeared on both days/);
    await first.locator('.work-samples > summary').click();
    assert.deepEqual(await first.locator('.practice-days li strong').allTextContents(),['7 of 8','8 of 8']);
    assert.match(await first.locator('.practice-days').innerText(),/85%/);
    await first.locator('.practice-days').screenshot({path:process.env.PACKETS_RETURNS_DIR ?
      path.join(process.env.PACKETS_RETURNS_DIR,'class-daily.png') : undefined});
    const [different] = await Promise.all([context.waitForEvent('page'),first.getByRole('button',{name:/Try different words/}).click()]);
    try {
      await different.waitForSelector('#draft-resumed');
      assert.equal(await different.inputValue('#words'),'fresh, list');
      assert(await different.locator('#targeted-note').isHidden());
      const data = JSON.parse((await saveEditorDraft(different)).buffer);
      assert.equal(data.lesson.mode,'regular');
      assert.deepEqual(data.group.students.map(s=>s.code),['BlueFox']);
      const profile = data.group.students[0].profile;
      assert.equal(profile.focus,'blending');
      assert.equal(profile.language,'es');
      assert.equal(profile.difficulty,'medium');
      assert.equal(profile.largeText,true);
      assert(!JSON.stringify(data).includes('RedPanda'));
    } finally { await different.close(); }
    await p.getByRole('button',{name:/Select suggestion/}).first().click();
    await p.click('#review-selected');
    await p.click('#apply-changes');
    await p.click('#progress-back');
    await p.click('#next');
    assert.equal(await p.inputValue('#words'),'cat, fresh, hat, list');
    assert.match(await p.innerText('#lesson-summary'),/3 of 4/);
  } catch (e) { console.error((await p.innerText('body')).slice(-650)); throw e; }
  finally { await p.close(); }
}
async function checkLateReturns(context) {
  const p = await context.newPage();
  const files = require(path.join(root,'dev-tools/packets_class_examples.cjs')).classFiles(8,true);
  const csv = (id, day) => files.find(f => f.name === 'Cedar0'+id+'-'+day+'.csv');
  const pick = async (button, selected) => {
    const [picker] = await Promise.all([p.waitForEvent('filechooser'),p.click('#'+button)]);
    await picker.setFiles(selected);
  };
  const student = code => p.locator('.progress-card[data-code="'+code+'"]');
  const chosen = () => p.locator('.progress-card.chosen').evaluateAll(nodes=>nodes.map(n=>n.dataset.code).sort());
  const held = p.locator('#review-update');
  try {
    await p.setViewportSize({width:360,height:760});
    await p.goto(site+'packets-class.html');
    await pick('open',files.filter(f=>!f.name.endsWith('-1.csv')));
    await p.getByRole('button',{name:'Select suggestion for Cedar01'}).click();
    assert.equal(await p.locator('#review-check-returns').count(),0);
    await p.click('#review-next');
    await p.getByRole('button',{name:'Keep current practice for Cedar02'}).click();
    await p.click('#review-next');
    await p.getByRole('button',{name:'Select suggestion for Cedar03'}).click();
    const all = ['Cedar01','Cedar02','Cedar03'];
    assert.deepEqual(await chosen(),all);
    await pick('progress-import',[{name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('invalid')}]);
    await p.waitForSelector('#problem:not(:empty)');
    assert.deepEqual(await chosen(),all);
    await pick('progress-import',[csv(1,2),csv(2,3),csv(8,1)]);
    await held.getByText(/Kept 3 selections/).waitFor();
    assert.deepEqual(await chosen(),all);
    assert(await student('Cedar03').isVisible());
    await pick('progress-import',[csv(1,1),csv(2,1)]);
    await held.getByText(/2 choices are on hold/).waitFor();
    assert.deepEqual(await chosen(),['Cedar03']);
    assert(await student('Cedar03').isVisible());
    assert(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    if (process.env.PACKETS_RETURNS_DIR) await p.screenshot({
      path:path.join(process.env.PACKETS_RETURNS_DIR,'class-late.png')
    });
    await p.click('#review-selected');
    assert.deepEqual(await p.locator('#progress article.version h3').allTextContents(),['Cedar03']);
    await p.locator('.review-update button').click();
    assert(await student('Cedar01').locator('summary').first().evaluate(el=>el===document.activeElement));
    await p.getByRole('button',{name:'Review earlier choice for Cedar01'}).click();
    assert.deepEqual(await chosen(),['Cedar03']);
    assert.equal(await student('Cedar01').locator('.adjust-practice select').last().inputValue(),'easy');
    await student('Cedar01').getByRole('button',{name:'Select this change'}).click();
    assert.deepEqual(await chosen(),['Cedar01','Cedar03']);
    await p.click('#review-mode');
    const search = p.getByRole('searchbox',{name:'Find a code name'});
    await search.fill('Cedar04');
    await student('Cedar04').locator('summary').first().click();
    await pick('progress-import',[csv(5,1)]);
    await p.getByText(/4 trials to review/).waitFor();
    assert.equal(await search.inputValue(),'Cedar04');
    assert(await student('Cedar04').evaluate(el=>el.open));
    assert.deepEqual(await chosen(),['Cedar01','Cedar03']);
    await p.click('#review-selected');
    await p.click('#apply-changes');
    await p.waitForSelector('#review-held');
    assert.match(await p.innerText('#progress-title'),/Updated 2 students/);
    await p.click('#review-held');
    await student('Cedar02').locator('.earlier-choice').waitFor();
    assert.deepEqual(await chosen(),[]);
    assert.match(await student('Cedar02').locator('.earlier-choice').innerText(),/Keep current practice/);
    await student('Cedar02').getByRole('button',{name:/Keep current practice/}).click();
    assert(await held.isHidden());
    assert.deepEqual(await chosen(),['Cedar02']);
    await p.click('#review-selected');
    await p.click('#apply-changes');
    await p.waitForSelector('#undo-changes');
    assert.match(await p.innerText('#progress-title'),/Kept current practice for 1 student/);
    assert.equal(await p.locator('#review-held').count(),0);
    const [saved] = await Promise.all([p.waitForEvent('download'),p.click('#save-updated')]);
    const out = JSON.parse(fs.readFileSync(await saved.path(),'utf8'));
    assert.equal(out.students[0].profile.difficulty,'easy');
    assert.equal(out.students[2].profile.difficulty,'easy');
    assert(out.students[1].kept);
    assert(!/sessionId|firstTry|paused|attempts|earlier-choice/.test(JSON.stringify(out)));
    console.log('Late returns preserved unchanged choices and held only affected decisions for teacher review.');
  } finally { await p.close(); }
}
async function checkShortVocabulary(context) {
  const kit = require(path.join(root,'packets_class.js'));
  const review = require(path.join(root,'packets_class_review.js'));
  const drafts = require(path.join(root,'packets_class_draft.js'));
  const group = kit.roster({kind:kit.kind,version:1,defaults:{focus:'vocab_meaning',count:8},
    students:[{code:'FirTree',profile:{difficulty:'guided',language:'es',largeText:true}},{code:'OakLeaf'},{code:'SnowOwl',profile:{focus:'isolation'}}]});
  const draft = drafts.practice(review.mixedDraft(group,[{code:'FirTree',focus:'vocab_meaning',items:['cat'],choices:[]}],
    {words:'dog, fish, sun'}));
  const file = {name:'example.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(draft))};
  const p = await openEditorDraft(context,file,320);
  let copy;
  try {
    await p.click('#weekly-retry-heading');
    await p.click('.personal-list summary');
    const list = p.locator('.personal-list');
    assert.match(await list.innerText('.material-status'),/word bank/);
    await list.getByRole('button',{name:'Use 3 words from the class list'}).click();
    assert.equal(await list.getByLabel('Extra words for answer choices only').inputValue(),'dog, fish, sun');
    await list.getByRole('button',{name:'Restore saved list'}).click();
    await p.fill('#words','dog');
    assert(await list.getByRole('button',{name:/from the class list/}).isHidden());
    await p.click('#weekly-retry-heading');
    await p.click('#class-choice-tools summary');
    await p.fill('#class-choices','dog');
    await p.click('#make');
    assert(await p.locator('#class-choices').evaluate(e=>e===document.activeElement));
    assert.match(await p.innerText('#words-status'),/outside the practice list/);
    await p.fill('#class-choices','fish, b4d');
    await p.click('#class-choice-tools summary');
    await p.click('#make');
    assert.equal(await p.locator('#class-choices').evaluate(e=>e===document.activeElement && e.value.slice(e.selectionStart,e.selectionEnd)),'b4d');
    await p.fill('#class-choices','fish, sun');
    assert.match(await p.innerText('#words-status'),/1 word for 2 students.*2 for answer choices only/);
    await p.fill('#words','dog, cat, moon, sky');
    assert(await p.locator('#class-choice-tools').isHidden());
    await p.fill('#words','dog');
    await capture(p,'class-short-vocabulary');
    copy = await saveEditorDraft(p);
    assert.equal(JSON.parse(copy.buffer).input.choices,'fish, sun');
  } finally { await p.close(); }
  const q = await openEditorDraft(context,copy);
  try {
    assert.equal(await q.inputValue('#class-choices'),'fish, sun');
    await q.click('#make');
    await q.waitForSelector('#review:visible',{timeout:90000});
    assert.match(await q.innerText('#summary'),/3 of 3 ready · 3 versions · 1 retry list · 2 regular/);
    const card = q.locator('#versions > details').filter({hasText:'FirTree'});
    assert.equal(await card.locator('.version-students strong').innerText(),'FirTree');
    assert.equal(await card.locator('.retry-kind').innerText(),'Retry list');
    assert.equal(await q.locator('#versions .regular-kind').count(),2);
    for (const width of [320,1024]) {
      await q.setViewportSize({width,height:740});
      assert(await q.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    }
    await q.getByRole('button',{name:'Edit words for FirTree'}).click();
    assert(await q.locator('#personal-input-0').evaluate(e=>e===document.activeElement));
    await q.click('#make');
    await q.getByRole('button',{name:'Edit class words'}).click();
    assert(await q.locator('#words').evaluate(e=>e===document.activeElement));
    await q.click('#make');
    await card.locator('summary').first().click();
    await card.getByText('Check answer choices').click();
    assert.equal(await card.locator('li:visible').count(),1);
    assert.match(await card.innerText('details'),/Our pet cat/);
    const [preview] = await Promise.all([context.waitForEvent('page'),card.getByRole('link',{name:'Try this lesson'}).click()]);
    try {
      const player = preview.frameLocator('iframe');
      await player.locator('[data-assigned-code]').waitFor({timeout:20000});
      assert.equal(await player.locator('[data-assigned-code]').innerText(),'Teacher preview');
      assert(!/FirTree|OakLeaf|SnowOwl/.test(await player.locator('#app').innerText()));
      assert.equal(await player.locator('[data-name-mode],[data-auto-return]').count(),0);
      assert.equal(await player.locator('[data-class-start]').getAttribute('data-bi-label'),'Comenzar');
    } finally { await preview.close(); }
    await q.check('#approve');
    await q.click('#share');
    const [download] = await Promise.all([q.waitForEvent('download'),q.click('#download')]);
    const zip = await Zip.loadAsync(fs.readFileSync(await download.path()));
    assert.equal(Object.keys(zip.files).length,3);
    for (const [name,entry] of Object.entries(zip.files)) {
      const html = await entry.async('string'), retry = name.includes('FirTree');
      const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
      assert.equal(/-t1-p/.test(lesson.revision),retry);
      assert.deepEqual(lesson.blocks[0].items.map(i=>i.word),[retry?'cat':'dog']);
      if (lesson.blocks[0].activity === 'vocab_meaning')
        assert.equal(lesson.blocks[0].items[0].choices.length,retry ? 2 : 4);
      if (retry) {
        const pupil = await context.newPage();
        try {
          await pupil.setViewportSize({width:320,height:700});
          await pupil.route(site+'practice.html',r=>r.fulfill({contentType:'text/html',body:html}));
          await pupil.goto(site+'practice.html#learner=SomeoneElse');
          assert.match(await pupil.innerText('[data-assigned-code]'),/FirTree/);
          assert.equal(await pupil.locator('[data-name-mode], .bi-chips, [data-auto-return]').count(),0);
          const visible = sel => pupil.locator(sel).evaluate(el => el.getBoundingClientRect().bottom<=innerHeight && document.documentElement.scrollWidth<=innerWidth+1);
          assert(await visible('[data-class-start]'));
          await pupil.click('[data-class-start]');
          await pupil.waitForTimeout(300);
          assert.equal(await pupil.locator('[data-vocab-hint]').getAttribute('data-bi-label'),'Pista');
          await pupil.click('[data-vocab-hint]');
          assert.match(await pupil.innerText('[data-vocab-hint-box]'),/Our pet cat/);
          await pupil.click('[data-vocab-example-btn]');
          assert(await pupil.locator('[data-vocab-hint-box]').isHidden());
          assert.match(await pupil.innerText('[data-vocab-example]'),/kite/);
          await pupil.click('[data-vocab-example-btn]');
          await pupil.getByRole('button',{name:'English',exact:true}).click();
          assert.equal(await pupil.locator('[data-vocab-hint]').getAttribute('data-bi-label'),null);
          await pupil.getByRole('button',{name:/whiskers/}).click();
          await pupil.click('button[data-next]');
          assert(await visible('[data-save-csv]'));
          assert.match(await pupil.innerText('[data-done-words]'),/cat/);
        } finally { await pupil.close(); }
      }
    }
    console.log('Short vocabulary lists kept extra choices out of retry, shared vocabulary and sound targets.');
  } finally { await q.close(); }
}
async function checkPracticeBackup(context) {
  const files = require(path.join(root,'dev-tools/packets_class_examples.cjs')).classFiles(2);
  const group = JSON.parse(files.shift().buffer);
  group.students.push({code:'MapleTree',profile:{focus:'read_along',language:'es',largeText:true}});
  const read = require(path.join(root,'packet_read_along_builder.js'));
  const sentence = 'El sol es amarillo.', key = read.clipKey(sentence), second = read.clipKey('El gato duerme.');
  const data = {kind:'alloflow-packets-lesson-draft',version:1,saved:Date.now(),title:'Example',sample:false,group,
    lesson:{today:'',mode:'regular',people:group.students.map(({code})=>({code,profile:{},included:true}))},
    input:{words:'tree, rain, sun, hat',facts:'',lang:'es',passage:sentence+' El gato duerme.'},
    recording:{voice:'piper_es',clips:{[key]:testWav(),[second]:testWav()},clipSources:{[key]:'computer',[second]:'computer'}}};
  const p = await openEditorDraft(context,{name:'draft.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))},320);
  const backup = async () => {
    const [file] = await Promise.all([p.waitForEvent('download'),p.click('#backup-save')]);
    const buffer = fs.readFileSync(await file.path());
    assert(!/sessionId|firstTry|correct|approval|accessKey|mailboxHash|checkIn|packetVersion/.test(buffer.toString()));
    assert.match(await p.innerText('#backup-status'),/Keep this teacher file private/);
    return {name:file.suggestedFilename(),mimeType:'application/json',buffer};
  };
  try {
    await p.fill('#passage',sentence+' Una frase nueva.');
    await p.click('#back');
    await p.click('#progress-open');
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#progress-import')]);
    await pick.setFiles(files);
    await p.locator('[data-code=Cedar01]').getByRole('button',{name:/Select suggestion/}).click();
    await p.click('#weekly-overview');
    await p.check('#weekly-include-class');
    const [linked] = await Promise.all([context.waitForEvent('page'),p.click('#weekly-lists')]);
    try {
      await linked.waitForSelector('#weekly-retry-heading:visible');
      assert.match(await linked.innerText('#recording-status'),/Piper.*1 of 2/);
      assert.equal(await linked.inputValue('#words'),data.input.words);
      assert.equal(await linked.inputValue('#lang'),'es');
      assert.equal(await linked.evaluate(()=>sessionStorage.getItem('packets-class-followup/2')),null);
      const copy = JSON.parse((await saveEditorDraft(linked)).buffer);
      assert.equal(copy.lesson.lists[0].code,'Cedar01');
      assert.deepEqual(Object.keys(copy.recording.clips),[key]);
      assert.equal(copy.group.students[0].profile.difficulty,'medium');
      await linked.click('#make');
      await linked.waitForSelector('#review:visible');
      assert.match(await linked.innerText('#checks'),/Check the recording/);
      assert(await linked.locator('#share').isDisabled());
    } finally { await linked.close(); }
    await p.evaluate(()=>{window.open=()=>null;});
    await p.click('#weekly-lists');
    await p.waitForSelector('#practice-backup:visible');
    assert(await p.locator('#backup-title').evaluate(el=>el===document.activeElement));
    for (const id of ['backup-clips','backup-save','backup-close']) {
      await p.keyboard.press('Tab');
      assert(await p.locator('#'+id).evaluate(el=>el===document.activeElement));
    }
    assert(await p.locator('#progress').isHidden());
    assert(await p.isChecked('#backup-clips'));
    assert(await p.locator('#practice-backup').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    if (process.env.PACKETS_RETURNS_DIR) await p.locator('#practice-backup').screenshot({
      path:path.join(process.env.PACKETS_RETURNS_DIR,'class-backup.png')});
    const saved = await backup();
    assert.deepEqual(Object.keys(JSON.parse(saved.buffer).recording.clips),[key]);
    await p.uncheck('#backup-clips');
    assert.equal(JSON.parse((await backup()).buffer).recording,undefined);
    await p.keyboard.press('Escape');
    assert(await p.locator('#weekly-lists').evaluate(el=>el===document.activeElement));
    assert.equal(await p.locator('.progress-card.chosen').count(),1);
    const reopened = await openEditorDraft(context,saved);
    try {
      assert.match(await reopened.innerText('#recording-status'),/Piper.*1 of 2/);
      assert.match(await reopened.innerText('#mix'),/1 retry list.*2 students/);
      assert.equal(await reopened.inputValue('#words'),data.input.words);
    } finally { await reopened.close(); }
    await p.evaluate(()=>{window.open=()=>({sessionStorage:{setItem(){throw Error('Full');}},close(){window.closedBlank=true;}});});
    await p.click('#review-selected');
    await p.click('#try-changes');
    assert(await p.evaluate(()=>window.closedBlank));
    assert(await p.locator('#backup-audio').isHidden());
    const trial = JSON.parse((await backup()).buffer);
    assert.equal(trial.lesson.mode,'trial');
    assert.equal(trial.group.students.length,1);
    assert.equal(trial.group.students[0].profile.difficulty,'medium');
    assert.equal(trial.lesson.people[0].profile.difficulty,'easy');
    assert(!/MapleTree|CloverBee|Cedar02|piper_es|amarillo/.test(JSON.stringify(trial)));
    await p.click('#backup-close');
    assert(await p.locator('#try-changes').isVisible());
  } finally { await p.close(); }
}
async function checkMixedPractice(context) {
  const p = await context.newPage(), url = site+'packets-class.html';
  const roster = {kind:'alloflow-packets-class',version:1,defaults:{count:4,focus:'math_ccc',difficulty:'all',spacing:true},
    students:[{code:'RockRose'},{code:'CloverBee'}]};
  const file = {name:'gardens.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(roster))};
  const open = async files => {
    await p.goto(url);
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles(files);
  };
  const together = '2 + 3, 1 + 4, 7 - 2, 10 - 5';
  try {
    await open(file);
    await p.click('#next');
    await p.fill('#facts',together);
    await p.click('#lesson-summary');
    await p.getByRole('checkbox',{name:'Include CloverBee'}).uncheck();
    await p.click('#pick-done');
    await p.click('#make');
    await p.click('#share');
    const [created] = await Promise.all([p.waitForEvent('download'),p.click('#download-one')]);
    const old = await practiceDay(context.browser(),fs.readFileSync(await created.path(),'utf8'),2);
    await open([file,old]);
    await p.click('#weekly-overview');
    assert(!await p.isChecked('#weekly-include-class'));
    await p.check('#weekly-include-class');
    assert.equal(await p.innerText('#weekly-lists'),'Review class lesson');
    const [draft] = await Promise.all([context.waitForEvent('page'),p.click('#weekly-lists')]);
    let saved;
    try {
      await draft.setViewportSize({width:320,height:710});
      await draft.waitForSelector('#weekly-retry-heading:visible');
      assert.match(await draft.innerText('#mix'),/1 retry list.*Regular practice for 1 student/);
      assert.equal(await draft.inputValue('#facts'),'');
      assert(!await draft.locator('#weekly-retries').evaluate(e=>e.open));
      await draft.fill('#facts',together);
      await draft.click('#weekly-retry-heading');
      await draft.click('.personal-list summary');
      const list = draft.locator('#personal-input-0');
      assert.match(await list.inputValue(),/2 \+ 3/);
      await list.fill('2 + 3, 4 / 0');
      await draft.click('#weekly-retry-heading');
      await draft.click('#make');
      assert.equal(await list.evaluate(e=>e===document.activeElement && e.value.slice(e.selectionStart,e.selectionEnd).trim()),'4 / 0');
      await list.fill(together);
      const useClass = draft.getByRole('checkbox',{name:'Use class materials for RockRose instead'});
      await useClass.check();
      assert.match(await draft.innerText('#mix'),/0 retry lists.*2 students/);
      assert(await list.isHidden());
      await draft.click('#make');
      await draft.waitForSelector('#review:visible');
      assert.match(await draft.innerText('#summary'),/2 of 2 ready · 1 version/);
      await draft.click('#revise');
      await useClass.uncheck();
      assert.equal(await list.inputValue(),together);
      await draft.click('#lesson-summary');
      const row = code=>draft.locator('.lesson-person').filter({hasText:code});
      await row('RockRose').locator('summary').first().click();
      const focus = row('RockRose').locator('[data-setting=focus]');
      await focus.selectOption('read_along');
      assert(await draft.locator('#weekly-retries').isHidden());
      assert(await draft.locator('#passage-box').isVisible());
      await focus.selectOption('');
      assert.equal(await list.inputValue(),together);
      await draft.getByRole('checkbox',{name:'Include RockRose'}).uncheck();
      assert(await draft.locator('#weekly-retries').isHidden());
      await draft.getByRole('checkbox',{name:'Include RockRose'}).check();
      await row('CloverBee').locator('summary').first().click();
      await row('CloverBee').getByRole('checkbox',{name:'Use different math facts for CloverBee'}).check();
      assert.equal(await row('CloverBee').locator('.lesson-targets').inputValue(),together);
      await draft.click('#pick-done');
      assert(await draft.locator('#fact-box').isHidden());
      assert(await draft.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await capture(draft,'class-mixed');
      saved = await saveEditorDraft(draft);
      const data = JSON.parse(saved.buffer);
      assert.equal(data.lesson.mode,'mixed');
      assert.deepEqual(data.lesson.lists.map(r=>r.code),['RockRose']);
      assert.equal(data.lesson.people[1].materials.facts,together);
      assert.equal(data.lesson.people[0].materials,undefined);
      assert.equal(data.input.facts,together);
    } finally { await draft.close(); }
    const q = await openEditorDraft(context,saved);
    const returned = [];
    try {
      await q.click('#make');
      await q.waitForSelector('#review:visible');
      assert.match(await q.innerText('#summary'),/2 of 2 ready · 2 versions · 1 retry list · 1 regular/);
      assert.match(await q.innerText('#versions'),/Retry list/);
      await q.click('#share');
      const [download] = await Promise.all([q.waitForEvent('download'),q.click('#download')]);
      const zip = await Zip.loadAsync(fs.readFileSync(await download.path()));
      assert.equal(Object.keys(zip.files).length,2);
      for (const [name,entry] of Object.entries(zip.files)) {
        const html = await entry.async('string'), retry = name.includes('RockRose');
        assert(!html.includes(retry ? 'CloverBee' : 'RockRose'));
        const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
        assert.equal(lesson.defaultTools.spacing,1);
        assert.equal(/-t1-p/.test(lesson.revision),retry);
        const result = await practiceDay(context.browser(),html,1);
        assert.equal(/-t1-p/.test(result.buffer.toString()),retry);
        returned.push({...result,name:(retry?'retry':'regular')+'.csv'});
      }
    } finally { await q.close(); }
    await open([file,...returned]);
    await p.waitForSelector('#weekly-overview');
    await p.locator('.other-students > summary').click();
    const rose = p.locator('[data-code=RockRose]'), bee = p.locator('[data-code=CloverBee]');
    await rose.locator('summary').first().click();
    await rose.locator('.work-samples > summary').click();
    assert.match(await rose.innerText(),/Targeted practice · item review only/);
    assert.equal(await rose.locator('.practice-days').count(),0);
    await bee.locator('summary').first().click();
    await bee.locator('.work-samples > summary').click();
    assert.deepEqual(await bee.locator('.practice-days li strong').allTextContents(),['0 of 4']);
    assert(!/Targeted practice/.test(await bee.innerText()));
  } finally { await p.close(); }
}
async function checkSeparateLists(context) {
  const p = await context.newPage();
  const student = (page,code) => page.locator('.lesson-person').filter({hasText:code});
  const facts = '2 + 3, 3 + 4', incomplete = '6 + 2, 5 / 0', own = '8 + 1, 4 + 1';
  try {
    await p.goto(site+'packets-class.html');
    await p.getByText('Start with code names',{exact:true}).click();
    await p.fill('#codes','FirTree\nSnowOwl');
    await p.click('#use');
    await p.selectOption('#first-practice select','math_ccc');
    await p.click('#next');
    await p.fill('#facts',facts);
    await p.click('#lesson-summary');
    const tree = student(p,'FirTree'), owl = student(p,'SnowOwl');
    await tree.locator('summary').first().click();
    const toggle = tree.getByRole('checkbox',{name:'Use different math facts for FirTree'});
    const list = tree.locator('.lesson-targets'), focus = tree.locator('[data-setting=focus]');
    await toggle.check();
    assert.equal(await list.inputValue(),facts);
    await list.fill(incomplete);
    await toggle.uncheck();
    assert(await list.isHidden());
    assert(!JSON.parse((await saveEditorDraft(p)).buffer).lesson.people[0].materials);
    await toggle.check();
    assert.equal(await list.inputValue(),incomplete);
    await focus.selectOption('vocab_meaning');
    await tree.getByRole('checkbox',{name:'Use different words for FirTree'}).check();
    assert.equal(await list.inputValue(),'');
    await list.fill('cat, dog');
    assert.match(await tree.innerText('.material-status'),/Possible answers come from the word bank/);
    assert(await p.locator('#word-box').isHidden());
    await focus.selectOption('read_along');
    assert(await list.isHidden());
    assert(await p.locator('#passage-box').isVisible());
    await focus.selectOption('');
    assert.equal(await list.inputValue(),incomplete);
    await owl.locator('summary').first().click();
    await owl.getByRole('checkbox',{name:'Use different math facts for SnowOwl'}).check();
    assert.equal(await owl.locator('.lesson-targets').inputValue(),facts);
    assert(await p.locator('#fact-box').isHidden());
    assert.match(await p.innerText('#mix'),/2 individual lists/);
    await owl.getByRole('button',{name:'Undo changes for SnowOwl'}).click();
    assert.equal(await p.inputValue('#facts'),facts);
    await tree.getByRole('checkbox',{name:'Include FirTree'}).uncheck();
    await p.click('#pick-done');
    await p.click('#make');
    await p.waitForSelector('#review:not([hidden])');
    assert.match(await p.innerText('#summary'),/1 of 1 ready/);
    await p.click('#revise');
    await p.click('#lesson-summary');
    await tree.getByRole('checkbox',{name:'Include FirTree'}).check();
    await p.click('#pick-done');
    const file = await saveEditorDraft(p);
    const data = JSON.parse(file.buffer);
    assert.deepEqual(data.lesson.people[0].materials,{facts:incomplete,words:'cat, dog'});
    assert.equal(data.lesson.people[1].materials,undefined);
    assert.deepEqual(data.group.students.map(s=>s.profile),[{},{}]);
    assert.equal(data.input.facts,facts);
    await p.click('#lesson-summary');
    p.once('dialog',d=>d.dismiss());
    await p.click('#pick-reset');
    assert.match(await p.innerText('#mix'),/1 individual list/);
    p.once('dialog',d=>d.accept());
    await p.click('#pick-reset');
    assert(!/individual list/.test(await p.innerText('#mix')));
    assert.equal(await p.inputValue('#facts'),facts);
    const q = await openEditorDraft(context,file,320);
    try {
      await q.click('#make');
      const field = student(q,'FirTree').locator('.lesson-targets');
      await field.waitFor();
      assert.equal(await field.getAttribute('aria-invalid'),'true');
      assert.equal(await field.evaluate(e=>e===document.activeElement && e.value.slice(e.selectionStart,e.selectionEnd).trim()),'5 / 0');
      assert(await q.evaluate(()=>document.documentElement.scrollWidth <= innerWidth + 1));
      await capture(q,'class-separate');
      await field.fill(own);
      await q.click('#make');
      await q.waitForSelector('#review:not([hidden])');
      assert.match(await q.innerText('#summary'),/2 of 2 ready · 2 versions/);
      await q.locator('#versions > details').filter({hasText:'FirTree'}).locator('summary').first().click();
      await q.getByRole('button',{name:'Edit list for FirTree'}).click();
      assert(await field.evaluate(e=>e===document.activeElement));
      assert.equal(await field.inputValue(),own);
      await q.click('#make');
      await q.click('#share');
      const [out] = await Promise.all([q.waitForEvent('download'),q.click('#download')]);
      const zip = await Zip.loadAsync(fs.readFileSync(await out.path()));
      assert.equal(Object.keys(zip.files).length,2);
      for (const [name,entry] of Object.entries(zip.files)) {
        const html = await entry.async('string');
        const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
        const isTree = name.includes('FirTree');
        assert(!html.includes(isTree ? 'SnowOwl' : 'FirTree'));
        assert(!/-[tx]1-p/.test(lesson.revision));
        assert.deepEqual(lesson.blocks[0].items.map(i=>i.word).sort(),(isTree ? own : facts).split(', ').sort());
      }
    } finally { await q.close(); }
    await p.selectOption('#today','vocab_meaning');
    await p.fill('#words','cat, dog, fish, sun');
    await tree.locator('summary').first().click();
    const separate = tree.getByRole('checkbox',{name:'Use different words for FirTree'});
    await separate.check();
    await list.fill('cat, dog');
    const options = tree.getByLabel('Extra words for answer choices only');
    assert.equal(await options.getAttribute('aria-invalid'),null);
    await options.pressSequentially('fish, b4d');
    assert.equal(await options.inputValue(),'fish, b4d');
    await p.click('#make');
    assert.equal(await options.evaluate(e=>e===document.activeElement && e.value.slice(e.selectionStart,e.selectionEnd)),'b4d');
    await options.fill('');
    await tree.getByRole('button',{name:'Use 2 words from the class list'}).click();
    assert.equal(await options.inputValue(),'fish, sun');
    await separate.uncheck();
    await separate.check();
    assert.equal(await options.inputValue(),'fish, sun');
    assert.match(await tree.innerText('.material-status'),/2 words for practice.*2 for answer choices only/);
    await p.fill('#words','dog, sun, rain, moon');
    assert.equal(await options.inputValue(),'fish, sun');
    await p.click('#pick-done');
    const vocabFile = await saveEditorDraft(p);
    assert.deepEqual(JSON.parse(vocabFile.buffer).lesson.people[0].materials,{words:'cat, dog',choices:'fish, sun'});
    const vocab = await openEditorDraft(context,vocabFile);
    try {
      await vocab.click('#make');
      await vocab.waitForSelector('#review:not([hidden])',{timeout:60000});
      assert.match(await vocab.innerText('#summary'),/2 of 2 ready · 2 versions/);
      const version = vocab.locator('#versions > details').filter({hasText:'FirTree'});
      await version.locator('summary').first().click();
      await version.getByText('Check answer choices',{exact:true}).click();
      assert.match(await version.innerText('details'),/sun — /);
      assert(await vocab.locator('#share').isDisabled());
      await vocab.check('#approve');
      await vocab.click('#share');
      const [out] = await Promise.all([vocab.waitForEvent('download'),vocab.click('#download')]);
      const zip = await Zip.loadAsync(fs.readFileSync(await out.path()));
      assert.equal(Object.keys(zip.files).length,2);
      for (const [name,entry] of Object.entries(zip.files)) {
        const html = await entry.async('string');
        const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
        const targets = name.includes('FirTree') ? ['cat','dog'] : ['dog','moon','rain','sun'];
        assert.deepEqual(lesson.blocks[0].items.map(i=>i.word).sort(),targets);
      }
    } finally { await vocab.close(); }
  } finally { await p.close(); }
}
async function checkStartingClass(context) {
  const p=await context.newPage();
  const feedback = async name => {
    const [form] = await Promise.all([context.waitForEvent('page'), p.locator('footer a[href^="packets-feedback.html"]').click()]);
    try {
      await form.waitForURL(site+'packets-feedback.html#from-'+name);
      await form.waitForFunction(want => document.getElementById('fb-page')?.value === want, name);
      assert(await form.evaluate(()=>window.opener === null && document.referrer === ''));
      assert.equal(await form.inputValue('#fb-message'),'');
    } finally { await form.close(); }
  };
  try {
    await p.goto(site+'packets-lesson.html#practice=incomplete');
    await p.waitForSelector('#again:visible');
    await feedback('packets-lesson');
    await p.goto(site+'packets-class.html');
    assert.equal(await p.innerText('#class-title'),'Choose your class');
    await p.click('#sample');
    assert.equal(await p.innerText('#class-title'),'Sample class');
    assert(await p.locator('#sample-start').isVisible());
    assert(await p.locator('#first-practice').isHidden());
    await capture(p,'class-sample');
    await p.click('#clear');
    await p.getByText('Start with code names',{exact:true}).click();
    await p.fill('#codes','Brook\nRidge\nSun');
    await p.locator('#use').press('Enter');
    await p.locator('#class-title:focus').waitFor();
    assert.equal(await p.innerText('#class-title'),'Your class');
    assert(await p.locator('#sample-start').isHidden());
    assert.equal(await p.locator('#class select:visible').count(),1);
    assert(await p.locator('#next').evaluate(el=>el.getBoundingClientRect().bottom <= innerHeight));
    const focus = p.getByRole('combobox',{name:'What will most students practice?'});
    assert.equal(await focus.inputValue(),'isolation');
    assert.match(await p.innerText('#default-summary'),/Standard · Up to 5 items · English directions/);
    await capture(p,'class-new');
    await focus.selectOption('read_along');
    assert.equal(await p.innerText('#default-summary'),'English directions');
    await focus.selectOption('math_ccc');
    await feedback('packets-class');
    assert.equal(await focus.inputValue(),'math_ccc');
    await p.click('#defaults > summary');
    assert.equal(await p.locator('#common [data-setting=focus]').count(),0);
    await p.locator('#common [data-setting=language]').selectOption('es');
    await p.click('#defaults > summary');
    assert.match(await p.innerText('#default-summary'),/Spanish help/);
    await p.click('#next');
    assert(await p.locator('#facts').isVisible());
    assert(await p.locator('#passage, #words').evaluateAll(nodes=>nodes.every(el=>!el.getClientRects().length)));
    await p.click('#back');
    await p.click('#setting-edits-title');
    await p.getByRole('button',{name:'Undo class defaults'}).click();
    assert.equal(await focus.inputValue(),'isolation');
    assert(await p.locator('#setting-edits').isHidden());
    await p.click('#clear');
    const [pick] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await pick.setFiles({name:'code.txt',mimeType:'text/plain',buffer:Buffer.from('Sage')});
    await p.getByRole('combobox',{name:'What will this student practice?'}).waitFor();
    assert.equal(await p.locator('#first-practice select').count(),1);
  } finally { await p.close(); }
}
async function checkClassEdits(context) {
  const p=await context.newPage();
  try {
    await p.setViewportSize({width:320,height:670});
    const pair = {focus:'blending',difficulty:'medium'};
    const teacher = { kind:'alloflow-packets-class',version:1,defaults:pair,students:[
      {code:'Otter',profile:{language:'es'},checkIn:{since:Date.now()-3600000,
        before:{focus:'blending',difficulty:'easy'},after:pair}},
      {code:'Robin',profile:{focus:'rhyming',difficulty:'all',spacing:true}}
    ]};
    await p.goto(site+'packets-class.html');
    const [chooser] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await chooser.setFiles({name:'two.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(teacher))});
    await p.click('#next');
    await p.fill('#words','cat hat sun');
    await p.click('#back');
    assert(await p.locator('#setting-edits').isHidden());
    assert.match(await p.innerText('#roll'),/1 follow-up/);
    await p.click('#defaults > summary');
    const level = p.locator('#common [data-setting=difficulty]');
    await level.selectOption('easy');
    assert(!/follow-up/.test(await p.innerText('#roll')));
    await p.click('#setting-edits-title');
    assert.match(await p.innerText('#setting-edits-list'),/ends the previous follow-up for Otter/);
    assert(await level.isHidden());
    await p.click('#defaults > summary');
    await level.selectOption('medium');
    assert.match(await p.innerText('#roll'),/1 follow-up/);
    assert(await p.locator('#setting-edits').isHidden());
    await level.selectOption('stretch');
    await p.click('#personal > summary');
    const robin = p.locator('#individuals > details').filter({hasText:'Robin'});
    await robin.locator('summary').first().click();
    await robin.locator('[data-setting=language]').selectOption('vi');
    if(!await p.locator('#setting-edits').evaluate(el=>el.open)) await p.click('#setting-edits-title');
    assert.match(await p.innerText('#setting-edits-title'),/2 students/);
    await capture(p,'class-edits');
    await p.getByRole('button',{name:'Undo edits for Robin'}).click();
    assert.match(await p.innerText('#setting-edits-title'),/1 student/);
    assert(!/Vietnamese/.test(await robin.innerText()));
    p.once('dialog',d=>d.dismiss());
    await p.click('#clear');
    assert(await p.locator('#students').isVisible());
    await p.getByRole('button',{name:'Undo class defaults'}).click();
    assert(await p.locator('#setting-edits').isHidden());
    assert.match(await p.innerText('#roll'),/1 follow-up/);
    await p.click('#next');
    assert.equal(await p.inputValue('#words'),'cat hat sun');
    await p.click('#back');
    await p.click('#defaults > summary');
    await level.selectOption('easy');
    const [file] = await Promise.all([p.waitForEvent('download'),p.click('#save-class')]);
    const saved = JSON.parse(fs.readFileSync(await file.path(),'utf8'));
    assert.equal(saved.defaults.difficulty,'easy');
    assert(!saved.students[0].checkIn);
    assert.deepEqual(saved.students[1],teacher.students[1]);
    assert(!JSON.stringify(saved).includes('cat hat sun'));
    assert(await p.locator('#setting-edits').isHidden());
    p.once('dialog',async d=>{ assert.match(d.message(),/unfinished lesson/); await d.accept(); });
    await p.click('#clear');
    assert(await p.locator('#empty').isVisible());
    const [many] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await many.setFiles(require(path.join(root,'dev-tools/packets_class_examples.cjs')).classFiles()[0]);
    await p.click('#personal > summary');
    const visible = p.locator('#individuals > details:visible');
    assert.equal(await visible.count(),8);
    await visible.last().locator('summary').first().click();
    await p.locator('#individuals').getByRole('button',{name:'Next student'}).press('Enter');
    assert.equal(await visible.count(),16);
    assert.equal(await p.locator('#individuals > details[open] > summary strong').innerText(),'Cedar09');
    assert(await p.locator('#individuals > details[open] > summary').evaluate(el=>el === document.activeElement));
    await p.fill('#find','otter');
    assert.equal(await visible.count(),0);
    assert.match(await p.innerText('#find-count'),/No matching/);
    await p.fill('#find','Cedar40');
    assert.equal(await visible.count(),1);
    await visible.locator('summary').first().click();
    await p.locator('#individuals [data-setting=language]:visible').selectOption('fr');
    assert(!await p.locator('#individuals').getByRole('button',{name:'Next student'}).count());
    await p.locator('#individuals').getByRole('button',{name:'Done'}).click();
    await p.click('#setting-edits-title');
    assert.match(await p.innerText('#setting-edits-list'),/Cedar40/);
    assert(!/Cedar09/.test(await p.innerText('#setting-edits-list')));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await capture(p,'class-one-edit');
  } finally {await p.close();}
}
async function checkSplitDownload(context) {
  const p = await context.newPage();
  const codes = ['SkyOne','SkyTwo','SkyThree','SkyFour','SkyFive','SkySix'];
  const roster = { ...board, defaults:{ focus:'math_ccc',count:4,difficulty:'all' },
    students:codes.map((code,i)=>({code,profile:i === 5 ? {readingGuide:true} : {}})) };
  const save = async target => {
    const [file] = await Promise.all([p.waitForEvent('download'),target.click()]);
    return {name:file.suggestedFilename(),buffer:fs.readFileSync(await file.path())};
  };
  try {
    await p.setViewportSize({width:320,height:670});
    await p.goto(site+'packets-class.html');
    const [open] = await Promise.all([p.waitForEvent('filechooser'),p.click('#open')]);
    await open.setFiles({name:'group.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(roster))});
    await p.click('#next');
    await p.fill('#facts','2 + 3, 1 + 4, 7 - 2, 10 - 5');
    await p.click('#make');
    await p.locator('#share:visible').waitFor();
    // Exercise the real grouping, file generation and downloads with a smaller byte budget.
    await p.evaluate(() => {
      const kit = window.AlloPacketClassBuild, original = kit.downloads;
      kit.downloads = vs => original(vs, (new Blob([vs[0].ready.html]).size + 1024) * 2 + 10000);
    });
    await p.click('#share');
    assert.match(await p.innerText('#file-count'),/6 personalized practice files ready · about [0-9.]+ [KM]B/);
    const complete = await save(p.locator('#download'));
    const all = await Zip.loadAsync(complete.buffer,{checkCRC32:true});
    assert.equal(Object.keys(all.files).length,codes.length);
    await p.click('#file-tracking > summary');
    const teacher = JSON.parse((await save(p.locator('#save-checklist'))).buffer.toString());
    assert.deepEqual(teacher.fileReturns.rows.map(r=>r.code),codes);
    await p.click('#file-tracking > summary');
    await p.click('#zip-groups > summary');
    const buttons = p.locator('.zip-option button');
    assert.equal(await buttons.count(),3);
    const work = new Map();
    for (let i = 0; i < 3; ++i) {
      const part = await save(buttons.nth(i));
      assert.equal(part.name,'Packets-student-files-0'+(i+1)+'.zip');
      assert.match(await buttons.nth(i).innerText(),/again/);
      const zip = await Zip.loadAsync(part.buffer,{checkCRC32:true});
      assert.equal(Object.keys(zip.files).length,2);
      for (const [name,file] of Object.entries(zip.files)) {
        assert(all.files[name] && !work.has(name));
        const html = await file.async('string');
        assert.equal(html,await all.files[name].async('string'));
        const row = teacher.fileReturns.rows.find(r=>name.endsWith('-'+r.code+'.html'));
        assert(row && html.includes(row.packetId) && html.includes(row.code));
        assert(!html.includes('fileReturns') && codes.every(c=>c === row.code || !html.includes(c)));
        work.set(name,html);
      }
      if (!i) await capture(p,'class-group-files');
    }
    assert.deepEqual([...work.keys()],Object.keys(all.files));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth));
    const lessons = [...work.values()];
    const first = await practiceDay(context.browser(),lessons[0],1);
    const last = await practiceDay(context.browser(),lessons[lessons.length-1],1);
    await p.click('#file-tracking > summary');
    await p.click('#file-dashboard');
    await p.setInputFiles('#return-files',[{...first,name:'first.csv'},{...last,name:'last.csv'}]);
    await p.getByText('2 of 6 received',{exact:true}).waitFor();
    const checked = JSON.parse((await save(p.locator('#track'))).buffer.toString());
    assert.deepEqual(checked.fileReturns.rows.filter(r=>r.received).map(r=>r.code),[codes[0],codes[5]]);
  } finally { await p.close(); }
}
async function checkLargeReview(context) {
  const p = await context.newPage(), click = id => p.click('#'+id);
  const student = code => p.locator('[data-code="'+code+'"]');
  const files = require(path.join(root,'dev-tools/packets_class_examples.cjs')).classFiles();
  try {
    await p.goto(site+'packets-class.html');
    const [open] = await Promise.all([p.waitForEvent('filechooser'),click('open')]);
    await open.setFiles(files);
    await p.waitForSelector('#review-mode');
    assert.equal(await p.locator('.progress-card:visible').count(),1);
    await capture(p,'class-sequence');
    await p.setViewportSize({width:320,height:680});
    const choose = code => student(code).getByRole('button',{name:/Select suggestion/});
    assert.match(await student('Cedar01').innerText(),/Standard\s*→\s*More support/);
    await choose('Cedar01').click();
    await student('Cedar01').locator('.work-samples > summary').click();
    await p.locator('#review-next').press('Enter');
    assert(await student('Cedar02').locator('summary').first().evaluate(el=>el===document.activeElement));
    assert.match(await student('Cedar02').innerText(),/Standard\s*→\s*Stretch/);
    await click('review-next');
    assert.equal(await p.locator('.progress-card.chosen').count(),1);
    await click('review-previous');
    await click('review-previous');
    assert(await student('Cedar01').locator('.work-samples').evaluate(el=>el.open));
    await click('review-mode');
    assert.equal(await p.locator('.progress-card:visible').count(),40);
    const find = p.getByRole('searchbox',{name:/Find a code name/});
    await find.fill('Cedar40');
    assert.equal(await p.locator('.progress-card:visible').count(),1);
    await student('Cedar40').locator('summary').first().click();
    await choose('Cedar40').click();
    await click('review-selected');
    assert.equal(await p.locator('#progress article.version').count(),2);
    await p.getByRole('button',{name:'Edit selection for Cedar01'}).click();
    assert(await student('Cedar01').getByRole('button',{name:/Remove selection/}).isVisible());
    await student('Cedar01').getByRole('button',{name:/Remove selection/}).click();
    await student('Cedar01').getByRole('button',{name:/Keep current practice/}).click();
    assert.match(await p.innerText('.progress-actions'),/1 change · Keep practice for 1 student/);
    await click('review-mode');
    await click('weekly-overview');
    await p.locator('.weekly').getByText(/See 35 more students/).click();
    await p.locator('.weekly').getByRole('button',{name:'Cedar40'}).click();
    assert.equal(await p.locator('.progress-card:visible').count(),1);
    assert.match(await p.innerText('.review-position'),/40 of 40/);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await click('review-selected');
    await click('edit-selected');
    assert.match(await p.innerText('.review-position'),/40 of 40/);
    await click('review-selected');
    assert.match(await p.innerText('#trial-description'),/draft for 1 student \(Cedar40\)/);
    await capture(p,'class-decisions');
    await click('apply-changes');
    const [file] = await Promise.all([p.waitForEvent('download'),click('save-updated')]);
    const updated = JSON.parse(fs.readFileSync(await file.path(),'utf8'));
    assert.deepEqual(updated.students.filter(s=>s.checkIn).map(s=>s.code),['Cedar40']);
    assert.deepEqual(updated.students.filter(s=>s.kept).map(s=>s.code),['Cedar01']);
    assert.match(await p.innerText('#prepare-next'),/for 1 student$/);
    await p.getByText('Use these changes in AlloFlow',{exact:true}).click();
    const [transfer] = await Promise.all([p.waitForEvent('download'),click('save-changes')]);
    const changes = JSON.parse(fs.readFileSync(await transfer.path(),'utf8'));
    assert.deepEqual(changes.changes.map(s=>s.code),['Cedar40']);
    assert(!/kept|through|firstTry|sessionId/.test(JSON.stringify(changes)));
    assert.equal(updated.students[39].profile.difficulty,'stretch');
    assert(updated.students.slice(0,39).every(s=>!s.profile.difficulty));
    await click('undo-changes');
    await click('weekly-overview');
    const [personal] = await Promise.all([context.waitForEvent('page'),click('weekly-lists')]);
    await personal.waitForSelector('#personal-lists');
    assert.equal(await personal.locator('.personal-list:visible').count(),8);
    await personal.click('#personal-more');
    assert.equal(await personal.locator('.personal-list:visible').count(),16);
    await personal.fill('#personal-find','Cedar39');
    assert.equal(await personal.locator('.personal-list:visible').count(),1);
    await personal.click('.personal-list:visible summary');
    await personal.fill('.personal-list:visible textarea:visible','bad3');
    await personal.fill('#personal-find','Cedar01');
    await personal.click('#make');
    assert.equal(await personal.inputValue('#personal-find'),'');
    assert(await personal.locator('textarea[aria-invalid=true]').evaluate(el=>el===document.activeElement && el.value==='bad3'));
    await personal.close();
    await p.click('#progress-options > summary');
    await click('progress-remove');
    assert(await p.locator('#review-mode').count()===0);
    assert(await p.locator('#progress-import').isVisible());
  } finally { await p.close(); }
}
async function checkPersonalDraft(context, page) {
  const [draft] = await Promise.all([context.waitForEvent('page'),page.click('#weekly-lists')]);
  try {
    await draft.locator('#personal-lists').waitFor();
    const cards = draft.locator('.personal-list');
    assert.deepEqual(await cards.locator('bdi').allTextContents(),['RedPanda','GreenOwl','GoldFinch']);
    assert.deepEqual(await cards.locator('summary .small').allTextContents(),['bat, mat, hat','fish, dish','mat']);
    assert(await draft.locator('#words').isHidden());
    assert.equal(await draft.evaluate(()=>sessionStorage.getItem('packets-class-followup/2')),null);
    await capture(draft,'personal-lists');
    await cards.first().locator('summary').click();
    await draft.fill('#personal-input-0','cat, 1hat, sun');
    await draft.click('#make');
    assert.equal(await draft.evaluate(()=>document.activeElement.value.slice(document.activeElement.selectionStart,
      document.activeElement.selectionEnd)), '1hat');
    await cards.first().getByRole('button',{name:'Restore suggested items'}).click();
    assert.equal(await draft.inputValue('#personal-input-0'),'bat, mat, hat');
    await draft.fill('#personal-input-0','sun, bat');
    await draft.click('#lesson-summary');
    const owl = draft.locator('.lesson-person').filter({hasText:'GreenOwl'});
    await owl.locator('summary').first().click();
    await owl.locator('[data-setting=focus]').selectOption('math_ccc');
    await draft.click('#pick-done');
    await draft.click('#make');
    assert(await draft.locator('#personal-input-1').evaluate(el => el === document.activeElement && el.value === ''));
    await draft.fill('#personal-input-1','5 + 4');
    await draft.click('#lesson-summary');
    await draft.click('#pick-reset');
    assert.equal(await draft.inputValue('#personal-input-0'),'sun, bat');
    assert.equal(await draft.inputValue('#personal-input-1'),'fish, dish');
    await owl.locator('summary').first().click();
    await owl.locator('[data-setting=focus]').selectOption('math_ccc');
    await draft.click('#pick-done');
    assert.equal(await draft.inputValue('#personal-input-1'),'5 + 4');
    const again = await openEditorDraft(context,await saveEditorDraft(draft));
    try {
      assert.equal(await again.inputValue('#personal-input-0'),'sun, bat');
      assert.equal(await again.inputValue('#personal-input-1'),'5 + 4');
      assert.equal(await again.locator('#words:visible').count(),0);
      await again.click('.personal-list:first-child > summary');
      await again.fill('#personal-input-0','changed');
      await again.getByRole('button',{name:'Restore saved list'}).click();
      assert.equal(await again.inputValue('#personal-input-0'),'sun, bat');
      await again.click('#lesson-summary');
      await again.click('#pick-reset');
      assert.equal(await again.inputValue('#personal-input-1'),'fish, dish');
      assert(await again.locator('#targeted-note').isVisible());
    } finally { await again.close(); }
    await draft.click('#make');
    await draft.waitForSelector('#review:not([hidden])',{timeout:60000});
    assert.match(await draft.innerText('#summary'), /3 of 3 ready/);
    await draft.locator('#versions > details > summary').last().click();
    await draft.getByRole('button',{name:'Edit list for GoldFinch'}).click();
    assert(await draft.locator('#personal-input-2').evaluate(el=>el===document.activeElement));
    await draft.fill('#personal-input-2','cat');
    await draft.click('#make');
    await draft.click('#share');
    const [file] = await Promise.all([draft.waitForEvent('download'),draft.click('#download')]);
    const zip = await Zip.loadAsync(fs.readFileSync(await file.path()));
    const expected = {RedPanda:['sun','bat'],GreenOwl:null,GoldFinch:['cat']};
    assert.equal(Object.keys(zip.files).length,3);
    for (const [name, entry] of Object.entries(zip.files)) {
      const code = Object.keys(expected).find(c => name.includes(c));
      const html = await entry.async('string');
      const embedded = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
      for (const other of Object.keys(expected)) assert.equal(html.includes(other),other === code);
      assert(!/BlueFox|checkIn|fileReturns|weekly-lists|example-RedPanda/.test(html));
      if (expected[code]) {
        assert.deepEqual(embedded.blocks[0].items.map(item=>item.word).sort(),expected[code].slice().sort());
      } else {
        assert.equal(embedded.blocks[0].activity,'math_ccc');
        assert.equal(embedded.defaultTools.spacing,1);
      }
      if (code === 'GoldFinch') assert.equal(embedded.defaultTools.focus,3);
    }
  } finally { await draft.close(); }
  assert(await page.locator('.weekly[open]').isVisible());
  assert(await page.locator('#review-selected').isHidden());
}
// Keep voice downloads and microphone permission out of the browser check.
// This short tone is playable by the real student player and saved-file importer.
function testWav() {
  const wav = Buffer.alloc(44 + 3200);
  wav.write('RIFF',0); wav.writeUInt32LE(wav.length - 8,4);
  wav.write('WAVEfmt ',8); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20);
  wav.writeUInt16LE(1,22); wav.writeUInt32LE(8000,24); wav.writeUInt32LE(16000,28);
  wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write('data',36);
  wav.writeUInt32LE(wav.length - 44,40);
  for (let i = 44; i < wav.length; i += 2) wav.writeInt16LE(Math.round(4200 * Math.sin(i / 6)),i);
  return 'data:audio/wav;base64,' + wav.toString('base64');
}
async function recordPassage(context,p) {
  const passage = await p.inputValue('#passage');
  await p.click('#recording-label');
  const [maker] = await Promise.all([context.waitForEvent('page'),p.click('#recording-make')]);
  try {
    await maker.waitForSelector('#class-passage-title');
    assert.equal(await maker.inputValue('#f-lang'),'es');
    await maker.click('#class-passage-title');
    assert.equal(await maker.innerText('#class-passage-text'),passage);
    await maker.click('#class-passage-title');
    assert.equal(await maker.evaluate(()=>sessionStorage.getItem('packets-class-passage/1')),null);
    assert(!maker.url().includes('gato'));
    assert.match(await maker.innerText('#passage-voice'),/Spanish.*Piper/);
    assert(await maker.locator('#batch').isHidden());
    assert(await maker.locator('#class-use').isHidden());
    await maker.evaluate(uri=>{
      window.voicesUsed = [];
      Object.assign(window.AlloPacketVoiceEngine,{
        get:async(cb,lang)=>{window.voicesUsed.push(lang);},
        getMp3:async()=>false,
        speak:async(sentence,voice)=>{window.voicesUsed.push(voice);return Uint8Array.from(atob(uri.split(',')[1]), c=>c.charCodeAt(0));},
        wavMs:()=>200,toDataUri:()=>uri
      });
    },testWav());
    await maker.click('#class-mic');
    assert(await maker.locator('#get-voice').isHidden());
    assert(await maker.locator('[data-record="1"]').isVisible());
    await maker.click('#class-computer');
    await maker.click('#get-voice');
    await maker.click('#make-all');
    await maker.waitForSelector('#class-use:enabled');
    assert.deepEqual(await maker.evaluate(()=>window.voicesUsed),['es','piper_es','piper_es']);
    assert(await maker.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await capture(maker,'recorded-passage');
    const [copy] = await Promise.all([maker.waitForEvent('download'),maker.click('#class-save')]);
    const buffer = fs.readFileSync(await copy.path());
    // Do not let a recording tab replace a passage changed in the meantime.
    await p.fill('#passage','Una frase nueva.');
    await maker.click('#class-use');
    await maker.locator('#class-reply').getByText(/class lesson changed/).waitFor();
    assert.equal(await p.inputValue('#passage'),'Una frase nueva.');
    await p.fill('#passage',passage);
    await Promise.all([maker.waitForEvent('close'),maker.click('#class-use')]);
    assert.match(await p.innerText('#recording-status'),/Piper.*2 of 2/);
    return buffer;
  } finally { if (!maker.isClosed()) await maker.close(); }
}
async function checkReadingReturn(context) {
  const p = await context.newPage(), pupil = await context.newPage();
  const click = id => p.click('#' + id);
  try {
    await p.goto(site + 'packets-class.html');
    await click('sample');
    await click('next');
    await click('lesson-summary');
    await p.selectOption('#pick-group','blending');
    await click('pick-done');
    await p.selectOption('#today','read_along');
    await p.selectOption('#lang','es');
    await p.fill('#passage', 'El gato mira el sol. El sol es amarillo.');
    const copy = await recordPassage(context,p);
    await p.fill('#passage','El gato mira el sol. Un cambio.');
    assert.match(await p.innerText('#recording-status'), /1 of 2/);
    await click('make');
    await p.waitForSelector('#review:not([hidden])');
    assert.match(await p.innerText('#checks'),/Check the recording/);
    assert.match(await p.innerText('#acknowledge'),/sentences without a recording/);
    assert(await p.locator('#share').isDisabled());
    const audioDraft = await saveEditorDraft(p,'Spanish passage');
    assert.equal(Object.keys(JSON.parse(audioDraft.buffer).recording.clips).length,1);
    const broken = {...audioDraft,buffer:Buffer.from(audioDraft.buffer.toString().replace(testWav(),'data:audio/wav;base64,UklGRg=='))};
    const rescue = await context.newPage();
    try {
      await rescue.goto(site + 'packets-class.html');
      for (const accept of [false,true]) {
        const [pick] = await Promise.all([rescue.waitForEvent('filechooser'),rescue.click('#open')]);
        const dialog = rescue.waitForEvent('dialog');
        const upload = pick.setFiles(broken);
        const prompt = await dialog;
        const message = prompt.message();
        if (accept) await prompt.accept();
        else await prompt.dismiss();
        await upload;
        assert.match(message,/without recordings/);
        if (!accept) assert(await rescue.locator('#empty').isVisible());
      }
      await rescue.waitForSelector('#draft-resumed');
      assert.match(await rescue.innerText('#draft-instructions'),/Opened without recordings/);
      assert.equal(await rescue.inputValue('#passage'),'El gato mira el sol. Un cambio.');
      assert.equal(await rescue.inputValue('#lang'),'es');
      assert.equal(JSON.parse((await saveEditorDraft(rescue)).buffer).recording,undefined);
    } finally { await rescue.close(); }
    await p.uncheck('#draft-clips');
    assert.equal(JSON.parse((await saveEditorDraft(p)).buffer).recording,undefined);
    const reopened = await openEditorDraft(context,audioDraft,1280);
    try {
      assert.equal(await reopened.inputValue('#lang'),'es');
      assert.match(await reopened.innerText('#recording-status'),/Piper.*1 of 2/);
      await reopened.click('#make');
      await reopened.waitForSelector('#review:visible');
      assert(await reopened.locator('#share').isDisabled());
      assert(!await reopened.isChecked('#approve'));
      await reopened.click('#revise');
      await reopened.click('#draft-summary');
      await reopened.setInputFiles('#draft-file',broken);
      await reopened.getByRole('checkbox',{name:/Replace Passage/}).check();
      const apply = reopened.getByRole('button',{name:'Use selected materials'});
      reopened.once('dialog',d=>d.dismiss());
      await apply.click();
      await reopened.waitForSelector('#materials:not([inert])');
      assert.match(await reopened.innerText('#recording-status'),/Piper.*1 of 2/);
      reopened.once('dialog',d=>d.accept());
      await apply.click();
      const undo = reopened.getByRole('button',{name:'Undo material changes'});
      await undo.waitFor();
      assert.match(await reopened.innerText('#draft-status'),/without recordings/);
      assert(await reopened.locator('#draft-clips-label').isHidden());
      await undo.click();
      assert.match(await reopened.innerText('#recording-status'),/Piper.*1 of 2/);
    } finally { await reopened.close(); }
    await click('revise');
    await p.selectOption('#lang','fr');
    assert.match(await p.innerText('#recording-status'),/paused/);
    await click('recording-label');
    await click('recording-remove');
    await click('recording-label');
    await p.setInputFiles('#recording-file',{name:'other.html',mimeType:'text/html',buffer:Buffer.from('<html>other</html>')});
    await p.getByText(/Choose an HTML file saved by Read-Along/).waitFor();
    assert.equal(await p.inputValue('#passage'),'El gato mira el sol. Un cambio.');
    const damaged = Buffer.from(copy.toString().replace(testWav(),'data:audio/wav;base64,UklGRg=='));
    await p.setInputFiles('#recording-file',{name:'damaged.html',mimeType:'text/html',buffer:damaged});
    await p.getByText(/recording for sentence 1 could not play/).waitFor();
    assert.equal(await p.inputValue('#lang'),'fr');
    assert.equal(await p.inputValue('#passage'),'El gato mira el sol. Un cambio.');
    p.once('dialog',d=>d.accept());
    await p.setInputFiles('#recording-file',{name:'saved.html',mimeType:'text/html',buffer:copy});
    await p.getByText(/Piper.*2 of 2 recorded/).waitFor();
    assert.equal(await p.inputValue('#lang'),'es');
    assert.equal(await p.inputValue('#passage'),'El gato mira el sol. El sol es amarillo.');
    await click('make');
    await click('share');
    const [file] = await Promise.all([p.waitForEvent('download'),click('download-one')]);
    await p.click('#file-tracking > summary');
    await click('file-dashboard');
    assert.match(await p.innerText('#received'),/0 of 1/);
    const url = site + 'reading.html';
    const html = fs.readFileSync(await file.path(),'utf8');
    const parts = require(path.join(root,'packets_verify_core.js')).readParts(html);
    assert.equal(parts.manifest.readAlong.recordings,2);
    assert.match(parts.manifest.speech.recordings.made,/Piper.*piper_es/);
    assert.equal(parts.lesson.audio.s1,testWav());
    await pupil.addInitScript(()=>{
      // Count completed playback in Chromium, without replacing the player or skipping audio.
      const ended = window.sentencesHeard = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        if (this.src.startsWith('data:audio/wav;base64,')) {
          let seconds = 0;
          this.addEventListener('playing',()=>{ seconds = this.duration; },{once:true});
          this.addEventListener('ended',()=>ended.push(seconds),{once:true});
        }
        return play.apply(this,args);
      };
    });
    await pupil.route('**/*', route => route.request().url() === url ?
      route.fulfill({contentType:'text/html',body:html}) : route.abort());
    await pupil.goto(url);
    await pupil.locator('button.primary:visible').first().click();
    assert.match(await pupil.innerText('#app'),/El gato/);
    const directions = await pupil.innerText('[data-bilingual-banner=item]');
    assert.match(directions,/Lee el texto a tu ritmo/);
    assert(!/Casi|Siguiente/.test(directions));
    await capture(pupil,'read-directions');
    await pupil.click('[data-bilingual-lang=""]');
    assert(await pupil.locator('[data-bilingual-region=item]').isHidden());
    assert.match(await pupil.innerText('#app'),/El gato/);
    await pupil.click('[data-bilingual-lang=es]');
    assert.equal(await pupil.innerText('[data-bilingual-banner=item]'), directions);
    // The player ignores a second tap for 250 ms after the page changes.
    await pupil.waitForTimeout(300);
    await pupil.click('[data-read-along-play]');
    await pupil.waitForFunction(()=>window.sentencesHeard.length >= 2,undefined,{timeout:8000});
    assert(await pupil.evaluate(()=>window.sentencesHeard.every(seconds=>seconds>0)));
    await pupil.click('[data-read-along-done]');
    const [csv] = await Promise.all([pupil.waitForEvent('download'),pupil.click('[data-save-csv]')]);
    const reading = {name:'read.csv',mimeType:'text/csv',buffer:fs.readFileSync(await csv.path())};
    await p.setInputFiles('#return-files',reading);
    await p.getByText('1 of 1 received',{exact:true}).waitFor({timeout:5000});
    assert.match(await p.innerText('#returns'), /Passage completed · No score/);
    assert(!await p.locator('.return-work button').count());
    await click('progress-returns');
    assert.equal(await p.locator('#progress').getByRole('button',{name:/Select suggestion/}).count(),0);
    assert.match(await p.innerText('.progress-intro'),/1 student completed reading/);
    await click('weekly-overview');
    await p.click('.weekly-reading > summary');
    assert.match(await p.innerText('.weekly-reading'),/BlueFox[\s\S]*No score/);
    await p.locator('.weekly-reading button').click();
    await p.locator('[data-code=BlueFox] .work-samples > summary').click();
    assert.match(await p.innerText('[data-code=BlueFox] .work-samples'),/Passage completed · No score/);
    assert(!/0 of 0|level could not be matched|No results match/.test(await p.innerText('#progress')));
    // The very same student file can also be opened with reading as the usual focus.
    const reader = {...board,students:[{code:'BlueFox',profile:{focus:'read_along',language:'es'}}]};
    await p.goto(site+'packets-class.html');
    const [open] = await Promise.all([p.waitForEvent('filechooser'),click('open')]);
    await open.setFiles([{name:'reader.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(reader))},reading]);
    await p.locator('.work-samples:visible').waitFor();
    await click('weekly-overview');
    assert.match(await p.innerText('.weekly'),/Matching practice for 1 of 1 student/);
    assert.equal(await p.locator('.weekly-other, #weekly-lists').count(),0);
    assert.match(await p.innerText('.work-samples'),/Passage completed · No score/);
    assert(!/0 of 0|excluded|first try|[0-9]%/.test(await p.innerText('.work-samples')));
    await click('weekly-overview');
    assert.equal(await p.locator('.other-students, .work-samples summary').count(),0);
    await capture(p,'class-reading-progress');
    await p.getByRole('button',{name:'Choose next practice for BlueFox'}).click();
    assert.equal(await p.locator('.adjust-practice select').first().inputValue(),'read_along');
    assert(await p.locator('.adjust-practice select').last().isHidden());
    assert(await p.locator('#review-selected').isHidden());
  } catch(e) {
    console.error((await p.innerText('body')).slice(0,450),(await pupil.innerText('body')).slice(0,380));
    throw e;
  } finally { await pupil.close(); await p.close(); }
}
async function checkPrivateCode(page, expected, encoder) {
  const button = page.getByRole('button',{name:'Show QR for Rain'});
  const dialog = page.locator('#scan'), image = dialog.locator('canvas');
  const decoder = require(path.join(root,'vendor/jsqr-1.4.0.js'));
  const { PNG } = require('playwright-core/lib/utilsBundle');
  const scan = async () => {
    await image.waitFor();
    const snap = PNG.sync.read(await image.screenshot());
    const hit = decoder(new Uint8ClampedArray(snap.data),snap.width,snap.height);
    assert(hit && hit.data===expected,'The QR image must decode to the exact private link at width ' + snap.width);
    return hit.data;
  };
  assert.equal(await page.locator('script[src="qrcode.js"]').count(),0);
  // If the optional renderer is unavailable, sharing a link must still work.
  encoder.missing = true;
  await button.click();
  await page.getByText(/Hide this panel and choose Copy link/).waitFor();
  assert.equal(await image.count(),0);
  await page.keyboard.press('Escape');
  assert(await button.evaluate(el=>el===document.activeElement));
  // A late renderer must not reveal a code after the teacher dismissed it.
  let release;
  const gate = new Promise(resolve=>{release=resolve;});
  const pending = page.waitForRequest('**/qrcode.js');
  encoder.missing = false;
  encoder.delay = () => gate;
  await button.click();
  await pending;
  await page.click('#scan-close');
  release();
  encoder.delay = null;
  await page.waitForFunction(()=>typeof window.qrcode === 'function');
  assert.equal(await image.count(),0);
  assert.equal(await dialog.locator('#scan-code').textContent(),'');
  await page.setViewportSize({width:320,height:660});
  await button.click();
  const url = await scan();
  assert(await dialog.evaluate(el => el.matches(':modal') && el.scrollWidth <= el.clientWidth + 1 &&
    getComputedStyle(el,'::backdrop').backgroundColor.startsWith('rgb(')));
  const content = await dialog.innerText();
  assert(content.includes('Rain') && !content.includes('River') && !content.includes('#practice='));
  assert(await page.locator('#dashboard').isHidden());
  assert(await page.locator('header.top').isHidden());
  assert(!(await dialog.innerHTML()).includes('#practice='));
  for (const size of [[360,720],[390,780],[740,360],[768,1024]]) {
    await page.setViewportSize({width:size[0],height:size[1]});
    await scan();
  }
  const previous = await image.elementHandle();
  await page.keyboard.press('Escape');
  assert(await previous.evaluate(c=>!c.isConnected && c.width===0 && c.height===0));
  assert(await button.evaluate(el=>el===document.activeElement));
  assert(await page.locator('#dashboard').isVisible());
  assert.equal(await image.count(),0);
  assert.match(await page.innerText('#view-copy'),/8/);
  await page.setViewportSize({width:1280,height:800});
  await button.click();
  await scan();
  await page.emulateMedia({media:'print'});
  assert(!await image.isVisible());
  await page.emulateMedia({media:'screen'});
  await page.evaluate(() => {
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
  });
  assert(!await dialog.isVisible());
  assert.equal(await image.count(),0);
  await page.setViewportSize({width:390,height:780});
  await page.click('#view-copy');
  await button.click();
  await page.click('#scan-shared');
  assert.match(await page.innerText('#view-copy'),/To share 7/);
  assert.match(await page.innerText('#received'),/0 of 8/);
  assert.match(await page.innerText('#copy-status'),/1 of 8 copied or shared/);
  assert.equal(await image.count(),0);
  assert(!await page.evaluate(()=>JSON.stringify([sessionStorage,localStorage]).includes('#practice=')));
  await page.click('#view-all');
  return url;
}
async function smoke() {
  // Serve only assets the Packets site actually ships. A lazy classroom
  // dependency can exist in the checkout and still be missing in the build.
  const shipped = require(path.join(root,'dev-tools/build_packets_site.cjs')).plan({}).files;
  const browser = await chromium.launch({ headless: true });
  const calls = [], errors = [], encoder = {};
  let pendingPack, busyMailbox = false;
  const context = await browser.newContext({ viewport: { width: 390, height: 780 }, acceptDownloads: true });
  context.setDefaultTimeout(20000);
  context.on('page', page => {
    page.on('pageerror', e => { errors.push(e.message); console.error('page error', e.message.slice(0, 160)); });
    page.on('console', m => { if (m.type() === 'error') console.error('browser', m.text().slice(0, 148)); });
  });
  await context.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    if (req.url() === endpoint && req.method() === 'POST') {
      const payload = JSON.parse(req.postData());
      calls.push(payload.a);
      const checking = payload.a === 'listsubmissions';
      const reply = checking && busyMailbox ? {ok:false,e:'rate-limited'} : mailbox.call(payload);
      if (checking && reply.ok && pendingPack) reply.items = reply.items.filter(item=>item.src !== pendingPack);
      if (!reply.ok && !busyMailbox) console.log('Mail', payload.a, reply.e);
      return route.fulfill({ json: reply, headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    if (url.origin !== new URL(site).origin) return route.abort();
    const file = path.resolve(root, url.pathname.slice(1));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
    if (!shipped.has(url.pathname.slice(1))) {
      errors.push('Missing from Packets site build: ' + url.pathname);
      return route.abort();
    }
    if (url.pathname === '/qrcode.js') {
      if (encoder.missing) return route.fulfill({contentType:'text/javascript',body:'/* no encoder */'});
      if (encoder.delay) await encoder.delay();
    }
    return route.fulfill({ path: file });
  });
  const page = await context.newPage();
  const dictionaries = [];
  page.on('request', req => {
    const file = new URL(req.url()).pathname.split('/').pop();
    if (/^word_sounds_(phonemes_en|pronunciations|wordlist_en)\.js$/.test(file)) dictionaries.push(file);
  });
  const click = id => page.locator('#' + id).click();
  const input = (id, txt) => page.locator('#' + id).fill(txt);
  const checkWidth = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const review = async () => {
    await click('make');
    await page.waitForSelector('#review:not([hidden]), #problem:not(:empty)', { timeout: 60000 });
    console.log(await page.locator('#summary').innerText());
    await checkWidth();
    assert(await page.locator('#share').isVisible(), (await page.locator('#review .warning').allTextContents()).join(' · '));
    if (await page.locator('#approve').isVisible()) await page.check('#approve');
  };
  try {
    await checkShortVocabulary(context);
    await checkLateReturns(context);
    await checkPracticeBackup(context);
    await checkMixedPractice(context);
    if (process.argv.includes('--mixed')) {
      assert.deepEqual(errors,[]);
      assert.deepEqual(calls,[]);
      console.log('Regular practice and retries passed from weekly review to separate student returns.');
      return;
    }
    await checkDrafts(context);
    await checkSeparateLists(context);
    if (process.argv.includes('--drafts')) {
      assert.equal(errors.length,0);
      assert.equal(calls.length,0);
      console.log('Lesson drafts, separate lists, student files, selection, review and safe reuse passed.');
      return;
    }
    await page.goto(site + 'packets.html');
    await page.click('.guide-links a[href="packets-class.html"]');
    await page.locator('#sample').waitFor();
    assert(await page.locator('#class-boot').isHidden());
    await checkWidth();
    if (process.env.PACKETS_CHECK_SCREEN) await page.screenshot({ path: process.env.PACKETS_CHECK_SCREEN, fullPage: true });
    await click('sample');
    await click('progress-open');
    await checkWidth();
    assert.equal(await page.locator('article.progress-card').count(), 2);
    assert(await page.locator('#review-selected').isHidden());
    const blue = page.locator('[data-code="BlueFox"]');
    const red = page.locator('[data-code="RedPanda"]');
    if (process.env.PACKETS_REVIEW_SCREEN) await page.screenshot({ path: process.env.PACKETS_REVIEW_SCREEN, fullPage: true });
    await click('weekly-overview');
    assert.match(await page.locator('.weekly').innerText(), /4 of 4 students/);
    await checkPersonalDraft(context,page);
    const groupPanel = page.locator('.practice-group').first();
    await groupPanel.locator('summary').click();
    await checkWidth();
    const picks = groupPanel.getByRole('checkbox');
    assert.deepEqual(await picks.evaluateAll(nodes => nodes.map(n => n.value)), ['RedPanda','GoldFinch']);
    await picks.first().uncheck();
    await picks.last().uncheck();
    assert(await groupPanel.getByRole('button').isDisabled());
    await picks.first().check();
    await picks.last().check();
    const [subset] = await Promise.all([context.waitForEvent('page'), groupPanel.getByRole('button').click()]);
    await subset.locator('#words').waitFor();
    assert.equal(await subset.inputValue('#words'), 'mat');
    assert.equal(await subset.locator('#roll').textContent(), '2 students · 2 practice versions');
    assert.equal(await subset.evaluate(() => sessionStorage.getItem('packets-class-followup/2')), null);
    await subset.close();
    await page.locator('.weekly').getByRole('button', {name:'GoldFinch'}).click();
    const finch = page.locator('[data-code="GoldFinch"]');
    assert.match(await finch.innerText(), /3 of 8 on first try/);
    assert.match(await finch.innerText(), /6 of 8 on first try/);
    await click('weekly-overview');
    await checkWidth();
    if (process.env.PACKETS_FOLLOWUP_SCREEN) await page.screenshot({path:process.env.PACKETS_FOLLOWUP_SCREEN,fullPage:true});
    await finch.getByRole('button', {name:'Keep current practice'}).click();
    await click('review-selected');
    assert.match(await page.locator('#progress').innerText(), /Finish this follow-up/);
    assert.equal(await page.locator('#try-changes').count(), 0);
    await click('apply-changes');
    await click('undo-changes');
    await blue.locator('.work-samples > summary').click();
    assert.match(await blue.innerText(), /Retried · dish/);
    assert.match(await blue.locator('.practice-gains').innerText(), /Now correct on the first try\s+dish/);
    assert(!/Still to practice/.test(await blue.innerText()));
    const [focused] = await Promise.all([context.waitForEvent('page'), blue.getByText(/Practice these again/).click()]);
    await focused.locator('#words').waitFor();
    assert.equal(await focused.inputValue('#words'), 'dish');
    await focused.close();
    await blue.getByRole('button', { name: /Select suggestion/ }).click();
    await red.getByRole('button', { name: /Adjust practice/ }).click();
    await red.locator('.pathways > summary').click();
    await red.getByRole('button', {name:'Blend sounds'}).click();
    assert.equal(await red.locator('select').first().inputValue(), 'blending');
    await red.locator('select').first().selectOption('read_along');
    assert(await red.locator('select').last().isHidden());
    await red.locator('select').first().selectOption('rhyming');
    assert.equal(await red.locator('select').last().locator('option').count(), 4);
    await red.getByText('Select this change').click();
    await click('review-selected');
    if (process.env.PACKETS_TRIAL_SCREEN) await page.screenshot({path:process.env.PACKETS_TRIAL_SCREEN,fullPage:true});
    const [trial] = await Promise.all([context.waitForEvent('page'), click('try-changes')]);
    await trial.locator('#words').waitFor();
    assert.match(await trial.locator('#mix').innerText(), /Blend sounds.*Find rhymes/);
    assert.match(await trial.locator('#pick-status').innerText(), /2 students.*original review tab/);
    assert.equal(await trial.evaluate(()=>sessionStorage.getItem('packets-class-followup/2')),null);
    assert(!/GoldFinch|GreenOwl/.test(await trial.locator('body').innerText()));
    await trial.click('#lesson-summary');
    await trial.click('#pick-reset');
    assert.match(await trial.locator('#mix').innerText(), /Blend sounds.*Find individual sounds/);
    assert(await trial.locator('#pick-status').isHidden());
    await trial.close();
    await click('edit-selected');
    assert.equal(await page.locator('.progress-card.chosen').count(), 2);
    await click('review-selected');
    await click('apply-changes');
    const [updated] = await Promise.all([page.waitForEvent('download'), click('save-updated')]);
    const changed = JSON.parse(fs.readFileSync(await updated.path(), 'utf8'));
    assert.deepEqual(changed.students[0].profile, { focus: 'blending', language: 'es', largeText: true, difficulty: 'stretch' });
    assert.equal(changed.students[1].profile.focus, 'rhyming');
    assert.equal(changed.students[1].profile.count, 4);
    assert(!JSON.stringify(changed).includes('firstTry'));
    const [nextPractice] = await Promise.all([context.waitForEvent('page'), click('prepare-next')]);
    await nextPractice.locator('#words').waitFor();
    assert.equal(await nextPractice.locator('#roll').textContent(), '2 students · 2 practice versions');
    assert.match(await nextPractice.locator('#mix').innerText(), /Blend sounds.*Find rhymes/);
    assert.match(await nextPractice.inputValue('#words'), /cat, hat/);
    assert(!/GoldFinch|GreenOwl/.test(await nextPractice.locator('body').innerText()));
    const [draftFile] = await Promise.all([nextPractice.waitForEvent('download'),
      nextPractice.locator('#back').click().then(() => nextPractice.locator('#save-class').click())]);
    const draftData = JSON.parse(fs.readFileSync(await draftFile.path(), 'utf8'));
    assert.equal(draftData.students[0].profile.language, 'es');
    assert.equal(draftData.students[0].profile.difficulty, 'stretch');
    assert(draftData.students.every(s=> !s.checkIn));
    await nextPractice.close();
    await click('undo-changes');
    await click('progress-back');
    const [original] = await Promise.all([page.waitForEvent('download'), click('save-class')]);
    assert.equal(JSON.parse(fs.readFileSync(await original.path(), 'utf8')).students[0].profile.difficulty, undefined);
    await click('next');
    // Try one different lesson without changing the roster or losing typed materials.
    await click('lesson-summary');
    await click('pick-none');
    await click('make');
    assert(await page.locator('#materials').isVisible());
    assert.match(await page.locator('#pick-status').innerText(), /Choose at least one student/);
    await page.selectOption('#pick-group','isolation');
    await page.getByRole('checkbox',{name:'Include GoldFinch'}).uncheck();
    const person = page.locator('.lesson-person').filter({hasText:'RedPanda'});
    await person.locator('summary').first().click();
    await person.locator('[data-setting="focus"]').selectOption('math_ccc');
    await person.locator('[data-setting="difficulty"]').selectOption('all');
    await person.locator('[data-setting="count"]').fill('2');
    await person.locator('[data-setting="count"]').press('Tab');
    await checkWidth();
    await click('pick-done');
    assert(await page.locator('#word-box').isHidden());
    await input('facts', '3 + 4, 7 / 0');
    await click('make');
    assert(await page.locator('#facts').evaluate(el=>el === document.activeElement));
    assert.equal(await page.locator('#facts').evaluate(el=>el.value.slice(el.selectionStart,el.selectionEnd).trim()), '7 / 0');
    await input('facts','3 + 4, 7 - 4, 1 + 2');
    assert.match(await page.locator('#facts-status').innerText(), /first 2/);
    await review();
    assert.match(await page.locator('#summary').innerText(), /1 of 1 ready/);
    assert.match(await page.locator('#versions').innerText(), /Full challenge · 2 facts/);
    assert.deepEqual(dictionaries, []);
    await click('share');
    assert.match(await page.locator('#file-count').innerText(), /1 personalized/);
    assert.equal(await page.locator('#recipient-names').innerText(),'RedPanda');
    assert.match(await page.locator('#not-included').innerText(), /BlueFox/);
    const [solo] = await Promise.all([page.waitForEvent('download'), click('download-one')]);
    const soloHtml = fs.readFileSync(await solo.path(),'utf8');
    assert.match(soloHtml,/RedPanda/);
    assert(!/BlueFox|GreenOwl|GoldFinch/.test(soloHtml));
    const [oneZip] = await Promise.all([page.waitForEvent('download'),click('download')]);
    const singleArchive = await Zip.loadAsync(fs.readFileSync(await oneZip.path()));
    assert.equal(Object.keys(singleArchive.files).length,1);
    assert.equal(await Object.values(singleArchive.files)[0].async('string'),soloHtml);
    await click('return');
    await page.getByRole('button',{name:'Adjust for RedPanda today'}).click();
    assert.equal(await person.locator('[data-setting="count"]').inputValue(),'2');
    await click('back');
    const [usual] = await Promise.all([page.waitForEvent('download'),click('save-class')]);
    assert.equal(fs.readFileSync(await usual.path(),'utf8'),fs.readFileSync(await original.path(),'utf8'));
    await click('next');
    await click('lesson-summary');
    await click('pick-reset');
    await click('pick-done');
    assert.match(await page.inputValue('#words'), /cat, hat, bat/);
    await review();
    assert.deepEqual(dictionaries.slice().sort(),['word_sounds_phonemes_en.js','word_sounds_pronunciations.js','word_sounds_wordlist_en.js']);
    await page.locator('#versions details').first().locator('summary').first().click();
    const [preview] = await Promise.all([context.waitForEvent('page'), page.locator('#versions a').first().click()]);
    await preview.frameLocator('iframe').first().locator('#app > *').first().waitFor();
    await preview.close();
    await click('share');
    await page.locator('#one-file > summary').click();
    assert(await page.locator('#download-one').isDisabled());
    await page.selectOption('#one-code','BlueFox');
    const [justBlue] = await Promise.all([page.waitForEvent('download'),click('download-one')]);
    const [zip] = await Promise.all([page.waitForEvent('download'), click('download')]);
    const files = await Zip.loadAsync(fs.readFileSync(await zip.path()));
    const codes = ['BlueFox', 'RedPanda', 'GreenOwl', 'GoldFinch'];
    assert.equal(Object.keys(files.files).length, codes.length);
    for (const code of codes) {
      const file = Object.values(files.files).find(f => f.name.endsWith(code + '.html'));
      const html = await file.async('string');
      if (code === 'BlueFox') assert.equal(html,fs.readFileSync(await justBlue.path(),'utf8'));
      const manifest = JSON.parse(html.match(/<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/)[1]);
      assert.equal(manifest.learner, code);
      assert(manifest.csp.includes("connect-src 'none'"));
      for (const other of codes) if (other !== code) assert(!html.includes(other));
    }
    assert.equal(calls.length, 0);
    await page.reload();
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), click('open')]);
    await chooser.setFiles({ name: 'class.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(board)) });
    await click('next');
    await click('make');
    assert(await page.locator('#passage').evaluate(el=>el === document.activeElement));
    assert.equal(await page.locator('#materials [aria-invalid=true]').count(),3);
    await input('passage', 'Cat, dog, fish, sun. Cat, rain, moon.');
    await click('from-passage');
    assert.equal(await page.inputValue('#words'), 'cat, dog, fish, sun, rain, moon');
    await input('passage', '');
    const recorded = await page.evaluate(uri => {
      const read = window.AlloPacketReadAlong, loader = window.AlloWordSoundsTakeHome;
      const made = read.lessonFromReadAlong({loader, text:'A cat sits. The sun is warm.', lang:'en', voice:'af_heart',
        clips:{'A cat sits.':uri,'The sun is warm.':uri},clipSources:{'A cat sits.':'teacher'},title:'OriginalPrivateTitle'});
      return read.buildReadAlongPacket({loader,made,learner:'OldName'}).html;
    },testWav());
    await click('recording-label');
    await page.setInputFiles('#recording-file',{name:'mixed.html',mimeType:'text/html',buffer:Buffer.from(recorded)});
    await page.getByText(/Teacher voice and Kokoro.*2 of 2 recorded/).waitFor();
    assert.equal(await page.inputValue('#passage'),'A cat sits. The sun is warm.');
    await input('facts', '2 + 3');
    if (process.env.PACKETS_MATERIALS_SCREEN) await page.screenshot({path:process.env.PACKETS_MATERIALS_SCREEN,fullPage:true});
    await review();
    assert.match(await page.locator('#summary').innerText(), /8 of 8 ready · 7 versions/);
    await input('version-find','moss');
    assert.equal(await page.locator('#versions > details:visible').count(),1);
    assert.match(await page.locator('#version-status').innerText(), /Showing 1 of 8.*all 8 selected/);
    await page.locator('#versions > details:visible > summary').click();
    assert(await page.getByRole('button',{name:'Adjust for Moss today'}).isVisible());
    assert(!/Orchid/.test(await page.locator('#versions').innerText()));
    assert(await page.locator('#checks').isVisible());
    await input('version-find','');
    assert(await page.locator('#version-status').isHidden());
    assert.equal(await page.locator('#versions > details[open] option').count(), 2);
    await click('share');
    await page.click('#connected > summary');
    assert(await page.locator('#recording-link').isVisible());
    await input('endpoint', endpoint);
    await input('owner', mailbox.admin);
    await click('connect');
    await click('publish');
    await page.waitForSelector('#dashboard:not([hidden]), #problem:not(:empty)', { timeout: 30000 });
    assert.equal(await page.locator('#problem').innerText(), '');
    const [tracking] = await Promise.all([page.waitForEvent('download'), click('track')]);
    const track = fs.readFileSync(await tracking.path(), 'utf8');
    assert(!track.includes(mailbox.admin) && !track.includes('#practice='));
    assert(!track.includes('A cat sits') && !track.includes('audio/wav') && !track.includes('OriginalPrivateTitle'));
    assert.equal(new Set(JSON.parse(track).rows.map(r => r.packId)).size, board.students.length);
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
      configurable:true, value:{writeText:async()=>{ throw Error('manual copy'); }}
    }));
    await page.getByText('Copy link for Rain', {exact:true}).click();
    const manual = page.locator('.manual-copy input');
    assert((await manual.inputValue()).includes('#practice='));
    const rainLink = await manual.inputValue();
    await page.getByText('Hide link',{exact:true}).click();
    assert.equal(await manual.count(),0);
    assert.match(await page.innerText('#view-copy'),/8/);
    const beforeScan = calls.length;
    const scanned = await checkPrivateCode(page,rainLink,encoder);
    assert.equal(calls.length,beforeScan);
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.lastLink = text; } } }));
    await click('view-copy');
    await checkWidth();
    for (const {code} of board.students.slice().reverse()) {
      if (code !== 'Rain') await page.getByText('Copy link for ' + code, { exact: true }).click();
      const href = code === 'Rain' ? scanned : await page.evaluate(() => window.lastLink);
      assert(!href.includes(mailbox.admin) && !href.includes(code));
      const pupil = await context.newPage();
      await pupil.goto(href);
      await pupil.waitForSelector('iframe, #again:not([hidden])');
      assert(await pupil.locator('footer').isHidden());
      assert.equal(await pupil.locator('#again').isVisible(), false, await pupil.locator('#status').innerText());
      const frame = pupil.frameLocator('iframe');
      await frame.locator('#app > *').first().waitFor();
      const screen = await frame.locator('body').innerText();
      console.log('Opened', code);
      assert(screen.includes(code));
      assert(await frame.locator('[data-auto-return]').isVisible());
      assert.equal(await frame.locator('[data-name-mode], .bi-chips').count(),0);
      assert((await frame.locator('[data-assigned-code]').innerText()).includes(code));
      if (code === 'Birch') {
        await pupil.setViewportSize({width:390,height:795});
        assert(await frame.locator('[data-class-start]').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
      }
      const state = await frame.locator('#packet-store-snapshot').textContent();
      assert(!state.includes(mailbox.admin));
      if (code === 'Rain') {
        assert(screen.includes('Español'));
        assert.equal(await frame.locator('html').getAttribute('data-lt-colors'), '1');
        await frame.getByRole('button', { name: 'English', exact: true }).click();
        assert(!(await frame.locator('body').innerText()).includes('Instrucciones (Español)'));
      }
      if (code === 'Birch') assert.equal(await frame.locator('html').getAttribute('data-lt-size'), '2');
      if (code === 'Pine') {
        assert.equal(await frame.locator('html').getAttribute('data-lt-spacing'), '1');
        const manifest = JSON.parse(await frame.locator('#packet-manifest').textContent());
        assert.equal(manifest.readAlong.recordings,2);
        assert.deepEqual(manifest.readAlong.teacherClips,['s1']);
        assert.match(manifest.speech.recordings.made,/teacher.*Kokoro.*af_heart/i);
        const src = await pupil.locator('iframe').getAttribute('srcdoc');
        assert(src.includes(testWav()) && !src.includes('OldName') && !src.includes('OriginalPrivateTitle'));
      }
      for (const s of board.students) if (s.code !== code) assert(!screen.includes(s.code));
      if (code === 'Orchid' || code === 'Moss') {
        const before = calls.filter(c => c === 'putsubmission').length;
        await frame.locator('button.primary:visible').first().click();
        const pad = frame.locator('[data-pad-input]');
        if (code === 'Moss') {
          // The shared player ignores trusted clicks for 250 ms on a new card to prevent double taps.
          await pad.waitFor();
          await pupil.waitForTimeout(300);
          await frame.locator('[data-key="4"]').click();
          assert.equal(await pad.inputValue(), '4');
          await frame.locator('[data-key="next"]').click();
          for (const key of ['5','Enter','5','Enter']) await pad.press(key);
        } else {
          await pad.press('5');
          assert.equal(await pad.inputValue(), '5');
          await pad.press('Enter');
        }
        await frame.locator('button[data-next]').click();
        try { await frame.getByText(/mailbox received|teacher received/i).first().waitFor(); }
        catch (e) { console.log((await frame.locator('body').innerText()).slice(0, 550),calls.slice(-5)); throw e; }
        assert.equal(calls.filter(c => c === 'putsubmission').length, before + 1);
        await pupil.reload();
        await pupil.frameLocator('iframe').locator('#app > *').first().waitFor();
        assert.equal(calls.filter(c => c === 'putsubmission').length, before + 1);
      }
      await pupil.close();
    }
    assert.match(await page.innerText('#copy-status'),/8 of 8 copied/);
    assert(await page.locator('#no-returns').isVisible());
    await click('return-show-all');
    await click('refresh');
    await page.waitForFunction(() => !document.getElementById('refresh').disabled);
    console.log(await page.locator('#received').innerText(), await page.locator('#receipt').innerText());
    assert.match(await page.locator('#returns').innerText(), /Orchid · Received/);
    await page.locator('#returns summary').first().click();
    assert.match(await page.locator('#returns').innerText(), /2 \+ 3/);
    await click('view-received');
    assert.equal(await page.locator('.return-card:visible').count(), 2);
    await page.fill('#return-find','orchid');
    await click('refresh');
    await page.waitForFunction(() => !document.getElementById('refresh').disabled);
    assert.equal(await page.inputValue('#return-find'),'orchid');
    assert.equal(await page.locator('.return-card:visible details[open]').count(),1);
    await page.fill('#return-find','');
    await capture(page,'class-returns');
    await click('view-all');
    await page.click('#return-more > summary');
    const [resultZip] = await Promise.all([page.waitForEvent('download'), click('results')]);
    const results = await Zip.loadAsync(fs.readFileSync(await resultZip.path()));
    const answers = await Promise.all(Object.values(results.files).map(async f => JSON.parse(await f.async('string'))));
    assert.equal(answers.find(a => a.learner === 'Orchid').items[0].firstTry, true);
    assert.equal(answers.find(a => a.learner === 'Moss').items[0].firstTry, false);
    const mailCount = calls.length;
    await click('progress-returns');
    assert.match(await page.locator('#progress').innerText(), /2 of 8 with matching practice/);
    await click('weekly-overview');
    const unmatched = page.locator('.weekly-other');
    assert.match(await unmatched.innerText(), /Without matching practice this week \(6\)/);
    await unmatched.locator('summary').click();
    await unmatched.getByRole('button', {name:'Pine'}).click();
    assert.match(await page.locator('[data-code="Pine"]').innerText(), /Passage reading has no scored difficulty/);
    await page.setInputFiles('#progress-files', { name: 'results.zip', mimeType: 'application/zip', buffer: fs.readFileSync(await resultZip.path()) });
    await page.locator('#progress-options').waitFor();
    assert.match(await page.locator('#progress').textContent(), /2 duplicates/);
    assert.equal(await page.locator('article.progress-card').count(), 0);
    await page.locator('#progress input[type=search]').fill('moss');
    assert.equal(await page.locator('#progress .progress-card:visible').count(), 1);
    const saw = page.locator('[data-code="Moss"]');
    await saw.locator('summary').first().click();
    await saw.getByRole('button', { name: /Adjust practice/ }).click();
    await saw.locator('select').last().selectOption('medium');
    await saw.getByText('Select this change').click();
    await click('review-selected');
    await click('apply-changes');
    await page.locator('#progress summary').click();
    const [transfer] = await Promise.all([page.waitForEvent('download'), click('save-changes')]);
    assert.deepEqual(JSON.parse(fs.readFileSync(await transfer.path(), 'utf8')), { kind: 'alloflow-packets-changes', version: 1,
      changes: [{code:'Moss', before:{focus:'math_ccc', difficulty:'all'}, after:{focus:'math_ccc', difficulty:'medium'}}] });
    await click('progress-back');
    assert.equal(calls.length, mailCount);
    const [practice] = await Promise.all([context.waitForEvent('page'), page.getByText('Review follow-up in a new tab').click()]);
    await practice.locator('#facts').waitFor();
    assert.equal(await practice.inputValue('#facts'), '2 + 3');
    await practice.close();
    assert(await page.locator('#dashboard').isVisible());
    await page.reload();
    const [restore] = await Promise.all([page.waitForEvent('filechooser'), click('reopen')]);
    pendingPack = JSON.parse(track).rows.find(r=>r.code === 'Moss').packId;
    await restore.setFiles({ name: 'tracker.json', mimeType: 'application/json', buffer: Buffer.from(track) });
    await input('endpoint', endpoint);
    await input('owner', mailbox.admin);
    await click('connect');
    await page.getByText('Orchid · Received', { exact: true }).waitFor();
    await click('progress-returns');
    const [match] = await Promise.all([page.waitForEvent('filechooser'), click('match-class')]);
    const reversed = {...board,students:[...board.students].reverse()};
    await match.setFiles({ name:'class.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(reversed)) });
    await page.getByText('1 of 8 with matching practice').waitFor();
    assert.match(await page.innerText('.progress-intro'),/short lessons/);
    assert.equal(await page.locator('.other-students .progress-card').first().getAttribute('data-code'),'Orchid');
    assert.match(await page.locator('[data-code=Orchid] > summary').textContent(),/Short practice · 1 scored item/);
    assert.match(await page.locator('[data-code=Moss] > summary').textContent(),/No recent results/);
    const setChoice = async code => {
      await inputForSearch.fill(code);
      const student = page.locator('.progress-card[data-code="'+code+'"]');
      await student.locator('summary').first().click();
      await student.getByRole('button',{name:/Adjust practice/}).click();
      await student.locator('.adjust-practice select').last().selectOption('medium');
      await student.getByText('Select this change').click();
    };
    const inputForSearch = page.getByRole('searchbox',{name:'Find a code name'});
    await setChoice('Orchid');
    await setChoice('Moss');
    assert.equal(await page.locator('.progress-card.chosen').count(),2);
    const beforeCheck = calls.length;
    await click('review-check-returns');
    await page.getByText(/No new returns/).waitFor();
    assert.equal(await page.locator('.progress-card.chosen').count(),2);
    busyMailbox = true;
    await click('review-check-returns');
    await page.locator('#problem').getByText(/busy/).waitFor();
    assert.equal(await page.locator('.progress-card.chosen').count(),2);
    busyMailbox = false;
    pendingPack = null;
    await click('review-check-returns');
    await page.getByText('2 of 8 with matching practice').waitFor();
    assert.match(await page.innerText('#review-receipt'),/1 new return added/);
    assert.equal(await inputForSearch.inputValue(),'Moss');
    assert.match(await page.locator('[data-code=Moss] > summary').textContent(),/Review again · Short practice/);
    assert.equal(await page.locator('.progress-card.chosen').count(),1);
    assert.equal(await page.locator('.progress-card.chosen').getAttribute('data-code'),'Orchid');
    assert.equal(await page.locator('#problem').innerText(),'');
    await page.locator('#review-update').getByRole('button',{name:'Review Moss'}).click();
    assert(await page.locator('[data-code=Moss] .earlier-choice').isVisible());
    assert.deepEqual(calls.slice(beforeCheck),['listsubmissions','listsubmissions','listsubmissions','getsubmission']);
    await click('review-check-returns');
    await page.getByText(/No new returns/).waitFor();
    assert(await page.locator('[data-code=Moss] .earlier-choice').isVisible());
    await capture(page,'class-mail-review');
    await page.getByRole('button',{name:'Skip for now · Moss'}).click();
    assert(await page.locator('#review-update').isHidden());
    assert(await page.locator('[data-code=Moss] > summary').evaluate(el=>el===document.activeElement));
    assert.equal(await page.locator('.progress-card.chosen').count(),1);
    await click('review-selected');
    assert.deepEqual(await page.locator('#progress article.version h3').allTextContents(),['Orchid']);
    await click('edit-selected');
    page.once('dialog',dialog=>dialog.accept());
    await click('progress-back');
    assert.match(await page.innerText('#received'),/2 of 8/);
    console.log('Mailbox review handled no change, a busy mailbox and a late submission without losing other selections.');
    await checkWidth();
    await page.reload();
    const beforeOpen = calls.length;
    const trackerData = JSON.parse(track);
    const trackingFile = (name, rows) => ({name, mimeType:'application/json', buffer:Buffer.from(JSON.stringify({...trackerData,rows}))});
    const [combined] = await Promise.all([page.waitForEvent('filechooser'), click('open')]);
    await combined.setFiles([trackingFile('first.json',trackerData.rows.slice(0,1)),
      {name:'settings.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(board))},
      trackingFile('second.json',trackerData.rows.slice(1))]);
    await page.locator('#reconnect-note').waitFor();
    assert.match(await page.locator('#reconnect-note').innerText(), /2 assignments · 8 student lessons/);
    assert.equal(calls.length, beforeOpen);
    await input('endpoint',endpoint);
    await input('owner',mailbox.admin);
    await click('connect');
    await page.getByText('2 of 8 lessons returned across 2 assignments').waitFor();
    assert.equal(await page.getByRole('button',{name:/Show QR/}).count(),0);
    assert(await page.locator('#track').isHidden());
    await click('progress-returns');
    await page.getByText('2 of 8 with matching practice').waitFor();
    await checkWidth();
    await page.reload();
    const [openClass] = await Promise.all([page.waitForEvent('filechooser'), click('open')]);
    const single = { ...board, students:[{code:'Luna',profile:{focus:'math_ccc',difficulty:'all',readingGuide:true}}] };
    await openClass.setFiles({ name:'settings.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(single)) });
    await click('next');
    await input('facts', '2 + 3, 1 + 4, 7 - 2, 10 - 5');
    await review();
    await click('share');
    assert(await page.locator('#zip-groups').isHidden());
    const [packet] = await Promise.all([page.waitForEvent('download'), click('download')]);
    const packed = await Zip.loadAsync(fs.readFileSync(await packet.path()));
    const lesson = await Object.values(packed.files)[0].async('string');
    await page.click('#file-tracking > summary');
    const [teacherFile] = await Promise.all([page.waitForEvent('download'),click('save-checklist')]);
    const teacher = JSON.parse(fs.readFileSync(await teacherFile.path(),'utf8'));
    assert(lesson.includes(teacher.fileReturns.rows[0].packetId));
    assert(!lesson.includes('fileReturns'));
    await click('file-dashboard');
    assert.match(await page.innerText('#received'),/0 of 1/);
    await click('disconnect');
    const days = [];
    for (const day of [1,3]) days.push(await practiceDay(browser, lesson, day));
    const beforeLocal = calls.length;
    await checkOfflineReturns(context,teacher,days);
    await checkReadingReturn(context);
    await checkStartingClass(context);
    await checkClassEdits(context);
    await checkSplitDownload(context);
    await checkLargeReview(context);
    assert.equal(calls.length,beforeLocal);
    await click('return');
    await click('revise-students');
    await click('next');
    await input('facts','2 + 3, 1 + 4, 7 - 2, 10 - 5, 4 x 2, 8 + 1');
    await click('back');
    await click('progress-open');
    const [openResults] = await Promise.all([page.waitForEvent('filechooser'), click('progress-import')]);
    await openResults.setFiles(days);
    await page.locator('#progress-options').waitFor();
    assert.match(await page.locator('#progress').innerText(), /Full challenge → Standard/);
    const practiceCard = page.locator('[data-code=Luna]');
    assert.match(await practiceCard.innerText(),/same 4 facts appeared on both days/);
    await practiceCard.locator('.work-samples > summary').click();
    const [other] = await Promise.all([context.waitForEvent('page'),practiceCard.getByRole('button',{name:/Try different facts/}).click()]);
    try {
      await other.waitForSelector('#draft-resumed');
      assert.equal(await other.inputValue('#facts'),'4 × 2, 8 + 1');
      await other.click('#make');
      await other.waitForSelector('#review:visible');
      assert.match(await other.innerText('#versions'),/Full challenge · 2 facts/);
      assert.match(await other.innerText('#versions'),/Reading ruler/);
    } finally { await other.close(); }
    await click('progress-back');
    await click('next');
    await input('facts','2 + 3, 1 + 4, 7 - 2, 10 - 5');
    await click('back');
    await click('progress-open');
    await page.locator('article.progress-card').getByRole('button',{name:/Select suggestion/}).click();
    await click('review-selected');
    const [oneOff] = await Promise.all([context.waitForEvent('page'), click('try-changes')]);
    await oneOff.locator('#facts').waitFor();
    const resumed = await openEditorDraft(context,await saveEditorDraft(oneOff));
    try {
      await resumed.click('#make');
      await resumed.waitForSelector('#review:visible');
      assert.match(await resumed.innerText('#summary'),/One-lesson trial/);
      assert.match(await resumed.innerText('#versions'),/Standard · 4 facts/);
    } finally { await resumed.close(); }
    await oneOff.click('#make');
    await oneOff.locator('#review:not([hidden])').waitFor();
    assert.match(await oneOff.locator('#versions').innerText(), /Standard · 4 facts/);
    assert.match(await oneOff.locator('#versions').innerText(), /Reading ruler/);
    await checkTrialReturn(context,oneOff,single,days);
    await oneOff.click('#revise-students');
    const [baseline] = await Promise.all([oneOff.waitForEvent('download'), oneOff.click('#save-class')]);
    const usualStudent = JSON.parse(fs.readFileSync(await baseline.path(),'utf8')).students[0];
    assert.equal(usualStudent.profile.difficulty, 'all');
    assert.equal(usualStudent.checkIn, undefined);
    await oneOff.close();
    await click('apply-changes');
    const [minimal] = await Promise.all([page.waitForEvent('download'), click('save-updated')]);
    if (process.env.PACKETS_RESTART_SCREEN) await page.screenshot({path:process.env.PACKETS_RESTART_SCREEN,fullPage:true});
    const minimalData = JSON.parse(fs.readFileSync(await minimal.path(), 'utf8'));
    assert.equal(minimalData.students[0].checkIn.totals, undefined);
    await page.check('#include-totals');
    const [withHistory] = await Promise.all([page.waitForEvent('download'), click('save-updated')]);
    const saved = fs.readFileSync(await withHistory.path());
    assert.deepEqual(JSON.parse(saved).students[0].checkIn.totals, {days:2,count:8,right:0});
    assert(!saved.toString().includes('2 + 3'));
    await click('progress-back');
    await click('next');
    assert.equal(await page.inputValue('#facts'), '2 + 3, 1 + 4, 7 - 2, 10 - 5');
    await review();
    assert.match(await page.locator('#versions').innerText(), /Study the answer before trying it from memory/);
    await page.reload();
    const [restoreSettings] = await Promise.all([page.waitForEvent('filechooser'), click('open')]);
    await restoreSettings.setFiles({name:'class.json',mimeType:'application/json',buffer:saved});
    await click('progress-open');
    await page.locator('.progress-card > summary').click();
    assert.match(await page.locator('.comparison').innerText(), /0 of 8 on first try/);
    assert.match(await page.locator('.comparison').innerText(), /Waiting for practice/);
    await page.locator('.progress-card').getByText('Keep current practice').click();
    await click('review-selected');
    await click('apply-changes');
    assert.equal(await page.locator('#save-changes').count(), 0);
    await click('progress-back');
    assert(!/follow-up/.test(await page.locator('#roll').innerText()));
    await page.reload();
    const [inOne] = await Promise.all([page.waitForEvent('filechooser'), click('open')]);
    await inOne.setFiles([days[0], {name:'settings.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(single))}, days[1]]);
    await page.locator('article.progress-card').waitFor();
    assert.match(await page.locator('#progress').innerText(), /Full challenge → Standard/);
    await page.locator('article.progress-card').getByRole('button',{name:/Select suggestion/}).click();
    await click('review-selected');
    await click('apply-changes');
    const [retryLesson] = await Promise.all([context.waitForEvent('page'), click('prepare-next')]);
    await retryLesson.locator('#facts').waitFor();
    assert.equal((await retryLesson.inputValue('#facts')).split(', ').length,4);
    assert.equal(await retryLesson.locator('#roll').textContent(),'1 student · 1 practice version');
    await retryLesson.locator('#make').click();
    await retryLesson.locator('#review:not([hidden])').waitFor();
    assert.match(await retryLesson.locator('#versions').innerText(), /Study the answer before trying it from memory/);
    await retryLesson.close();
    // Real offline returns from a different level can be reviewed but cannot set a level on their own.
    await page.reload();
    const [compare] = await Promise.all([page.waitForEvent('filechooser'), click('open')]);
    const standard = {...single, students:[{code:'Luna', profile:{focus:'math_ccc',difficulty:'medium'}}]};
    await compare.setFiles([...days, {name:'standard.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(standard))}]);
    const history = page.locator('[data-code="Luna"]');
    await history.locator('.day-result').first().waitFor();
    assert.match(await history.innerText(), /Full challenge/);
    assert.match(await history.innerText(), /separate from suggestions/);
    assert.equal(await history.getByRole('button',{name:/Select suggestion/}).count(),0);
    await history.getByRole('button',{name:'Review these settings'}).first().click();
    assert.equal(await history.locator('select').last().inputValue(), 'all');
    assert(await page.locator('#review-selected').isHidden());
    await history.getByText('Select this change').click();
    await click('review-selected');
    assert.match(await page.locator('#progress').innerText(), /Standard → Full challenge/);
    await checkWidth();
    // The private-link path must honor exactly the same selection as the file download.
    const publishedBefore = calls.filter(a => a === 'putpack').length;
    await page.reload();
    await click('sample');
    await click('next');
    await page.selectOption('#today', 'math_ccc');
    await click('lesson-summary');
    await page.selectOption('#pick-group', 'isolation');
    await page.getByRole('checkbox', {name:'Include GoldFinch'}).uncheck();
    await click('pick-done');
    await input('facts', '5 + 4');
    await review();
    await click('share');
    await page.click('#connected > summary');
    await input('endpoint', endpoint);
    await input('owner', mailbox.admin);
    await click('connect');
    await click('publish');
    await page.locator('#dashboard').waitFor();
    const [only] = await Promise.all([page.waitForEvent('download'), click('track')]);
    const assigned = JSON.parse(fs.readFileSync(await only.path(), 'utf8')).rows;
    assert.deepEqual(assigned.map(r => [r.code, r.focus, r.total]), [['RedPanda', 'math_ccc', 1]]);
    assert.equal(calls.filter(a => a === 'putpack').length, publishedBefore + 1);
    assert.deepEqual(errors, []);
    console.log('Local class workflow passed', [...new Set(calls)]);
  } finally { await browser.close(); }
}
smoke().catch(e => { console.error(String(e.stack || e).replace(/#practice=[\w-]+/g, '#practice=...').slice(0, 850)); process.exitCode = 1; });
