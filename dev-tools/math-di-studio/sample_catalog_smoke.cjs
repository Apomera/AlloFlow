'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const url=(file,root=process.argv[2])=>pathToFileURL(path.resolve(root,file)).href;
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const dataURL=file=>'data:text/html;base64,'+file.buffer.toString('base64');
async function save(p,id){
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator(id).click()]);
 return {name:d.suggestedFilename(),buffer:fs.readFileSync(await d.path()),mimeType:id==='#backup-setup'?'application/json':'text/html'};
}
const fit=async p=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .dialog-body, .aid[open]')]
 .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.clientWidth,e.scrollWidth])),[]);
let audits=0;
async function audit(p){
 await p.evaluate(axe);
 const issues=await p.evaluate(async()=>{
  const report=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
  return report.violations.map(r=>[r.id,r.nodes[0].target,r.nodes[0].failureSummary]);
 });
 assert.deepEqual(issues,[]);audits++;
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
 const errors=[];
 try{
  const ctx=await browser.newContext({viewport:{width:320,height:740},offline:true});
  ctx.on('page',page=>{page.setDefaultTimeout(9500);page.on('pageerror',e=>errors.push(e.message))});
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const t=await ctx.newPage(),p=await ctx.newPage();
  const click=name=>t.getByRole('button',{name,exact:true}).click();
  const open=async file=>{
   await click('Review student work');await t.setInputFiles('#work-file',file);
   await t.waitForFunction(()=>!el('return-content').hidden||el('return-error').textContent);
   assert.equal(await t.innerText('#return-error'),'');
  };
  await t.goto(url('Worksheets.html'));

  const inspect=async page=>{await fit(page);await audit(page)};
  const catalog=t.locator('#samples');
  const cards=t.locator('#sample-list section:visible');
  const code=()=>t.evaluate(()=>current.code);
  const openSamples=async()=>{
   await t.click('#show-samples');
   assert.ok(await catalog.isVisible());
   assert.equal(await t.evaluate(()=>document.activeElement.id),'sample-heading');
  };
  const search=what=>t.fill('#sample-search',what);
  const choose=which=>t.selectOption('#sample-filter',which);
  const cancel=()=>t.getByRole('button',{name:'Close sample sets'}).click();
  const close=()=>t.click('#close-return');
  const wait=()=>t.waitForFunction(()=>!el('return-content').hidden||!el('return-sample').hidden||el('return-error').textContent);
  const sendFile=async file=>{await t.setInputFiles('#work-file',file);await wait()};
  const offer=async file=>{await t.click('#review-work');await sendFile(file);assert.ok(await t.isVisible('#return-sample'))};
  const restore=async original=>{
   await t.click('#undo');assert.equal(await code(),original);
  };
  await t.click('#own');const draft='45 + 19\n4 x 7';
  await t.fill('#lines',draft);const initial=await code();await t.click('#key');
  await openSamples();await inspect(t);
  assert.ok(await cards.count()>=16);assert.ok(await t.isDisabled('#sample-clear'));
  await search('1dycfjf');assert.equal(await cards.count(),2);
  assert.ok(await t.isVisible('#sample-dupe'));assert.match(await cards.first().innerText(),/Open help on request/);
  assert.match(await cards.last().innerText(),/First hint shown/);
  await choose('request');assert.equal(await cards.count(),1);assert.ok(!await t.isVisible('#sample-dupe'));
  await choose('divide');assert.equal(await cards.count(),0);assert.ok(await t.isVisible('#sample-none'));
  await inspect(t);await t.click('#sample-clear');assert.equal(await t.evaluate(()=>document.activeElement.id),'sample-search');
  for(const id of await t.locator('#sample-filter option').evaluateAll(list=>list.map(e=>e.value))){
   await choose(id);assert.ok(await cards.count());await fit(t);
  }
  await choose('compare');assert.equal(await cards.first().getAttribute('data-sample'),'compare');
  await choose('pad');await search('grid');const grids=await cards.evaluateAll(nodes=>nodes.map(n=>n.dataset.sample));
  assert.ok(grids.includes('digits')&&grids.includes('writing'));
  const writing=t.locator('[data-sample="writing"]');assert.equal(await writing.count(),1);
  await writing.locator('summary').focus();await t.keyboard.press('Enter');
  assert.equal(await writing.locator('ol li').count(),6);await inspect(t);
  assert.match(await writing.innerText(),/36 \+ 17 = □/);
  await writing.locator('.sample-use').click();assert.ok(!await catalog.isVisible());
  const sample=await code();assert.notEqual(sample,initial);assert.equal(await t.getAttribute('#student','aria-pressed'),'true');
  assert.equal(await t.evaluate(()=>document.activeElement.id),'student');
  await restore(initial);assert.equal(await t.inputValue('#lines'),draft);assert.ok(await t.isVisible('#lines'));
  await t.click('#redo');assert.equal(await code(),sample);await restore(initial);
  await t.fill('#lines','7 +');await openSamples();await cards.first().locator('summary').click();
  assert.ok(await cards.first().locator('.sample-use').isDisabled());await cancel();
  assert.equal(await t.inputValue('#lines'),'7 +');await t.fill('#lines',draft);
  console.log('Keyboard, all filters, same codes, empty results, student preview, Undo and Redo, and invalid drafts passed.');
  const previous=process.argv[3]||process.argv[2];
  await p.goto(url('Students/Math-try-first.html',previous));
  const note='Fictional sample 731';
  await p.fill('#answer-1',note);await p.check('#help-1');
  const work=await save(p,'header .save');
  const safe={...work,buffer:Buffer.concat([work.buffer,Buffer.from('<script>throw Error("do not run me")</script>')])};
  await offer(safe);
  assert.match(await t.innerText('#return-match'),/Try first/);assert.equal(await code(),initial);
  assert.ok(!(await t.innerText('#return-dialog')).includes(note));await inspect(t);
  assert.equal(await t.evaluate(()=>document.activeElement.id),'return-sample-use');
  await close();assert.equal(await code(),initial);
  await t.waitForFunction(()=>!el('return-sample-use').onclick);
  await offer(safe);await t.click('#return-sample-use');assert.ok(await t.isVisible('#return-content'));
  assert.equal(await code(),'1DYCFJF');assert.equal(await t.evaluate(()=>current.s.digital.aids),'ask');
  assert.ok((await t.innerText('#return-list')).includes(note));await inspect(t);
  await t.click('#teach-selected');await t.click('#teach-close');
  assert.ok(await t.isVisible('#return-content'));await close();
  assert.ok(!(await save(t,'#save')).buffer.includes(note));
  assert.ok(!await t.evaluate(n=>JSON.stringify(undoStack).includes(n),note));
  await restore(initial);assert.equal(await t.inputValue('#lines'),draft);
  await t.click('#review-work');await t.setInputFiles('#work-file',{...work,buffer:Buffer.from(work.buffer.toString().replace('"rows":[','"rows":[{},'))});
  await wait();assert.ok(!await t.isVisible('#return-sample'));assert.ok((await t.innerText('#return-error')).length);
  await close();assert.equal(await code(),initial);
  console.log('Previous saved file, untrusted markup ignored, explicit choice, private work, teaching and restoration passed.');
  await t.goto(url('Worksheets.html')+'#sample/teach');await t.reload();
  assert.equal(await code(),'1DYCFJF');assert.ok(!await t.evaluate(()=>current.s.digital?.aids));
  await offer(work);
  await t.evaluate(()=>revision++);await t.click('#return-sample-use');
  assert.ok(await t.isHidden('#return-sample'));assert.match(await t.innerText('#return-error'),/changed/);
  await close();await offer(work);await t.click('#return-sample-use');await close();
  assert.equal(await t.evaluate(()=>current.s.digital.aids),'ask');
  await t.click('#export-open');const editor=await save(t,'#export-editor');assert.ok(!editor.buffer.includes(note));
  await t.goto(dataURL(editor));await open(work);await close();await openSamples();
  await search('3/4');await choose('fractions');assert.ok(await cards.count());
  const [student]=await Promise.all([ctx.waitForEvent('page'),cards.first().getByRole('link',{name:/Digital HTML/}).click()]);
  await student.waitForLoadState();assert.equal(await student.evaluate(()=>document.body.dataset.code),await cards.first().locator('h3 span').innerText());
  await student.close();await cancel();await openSamples();assert.ok(await cards.count()>=16);
  await t.setViewportSize({width:780,height:334});await fit(t);await search('Math pad');await fit(t);await cancel();
  console.log('Stale offers, matched setup, standalone editor, fresh links and '+audits+' automated accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
