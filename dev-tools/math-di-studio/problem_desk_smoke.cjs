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

  const load=async file=>t.setInputFiles('#open-file',{...file,mimeType:'application/json'});
  const download=async (mode='same')=>{
   await click('Digital HTML');await t.selectOption('#digital-aids',mode);
   const setup=await save(t,'#backup-setup'),file=await save(t,'#download-digital');
   await t.keyboard.press('Escape');return {setup,file};
  };
  async function printed(page,format){
   const bytes=await page.pdf({format});
   let words='';
   if(process.env.STUDIO_CHECK_PDF){
    const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
    const job=getDocument({data:new Uint8Array(bytes),verbosity:0}),doc=await job.promise;
    for(let i=1;i<=doc.numPages;i++)words+=(await(await doc.getPage(i)).getTextContent()).items.map(x=>x.str).join('');
    await job.destroy();words=words.replace(/\s/g,'');
   }
   return {pages:bytes.toString('latin1').match(/\/Type\s*\/Page\b/g).length,words};
  }
  const inspect=async page=>{await fit(page);await audit(page)};

  const codes=()=>t.evaluate(()=>versions.map(p=>p.code));
  const state=()=>t.evaluate(()=>JSON.stringify([current.s,undoStack,redoStack]));
  const active=()=>t.evaluate(()=>document.activeElement.id);
  const turn=()=>t.evaluate(()=>deskIndex());
  const quick=async hash=>{
   await t.goto('about:blank');await t.goto(url('Worksheets.html')+hash);
  };
  if(process.argv[3]){
   await t.goto(url('Worksheets.html',process.argv[3])+'#sample/doubles');
   const ids=await codes(),setup=await save(t,'#save');
   await quick('');await load(setup);
   await t.waitForFunction(code=>current.code===code,ids[0]);
   assert.deepEqual(await codes(),ids);
   console.log('Opened a prior edition setup without changing the worksheet code.');
  }
  await quick('');
  await t.setViewportSize({width:1180,height:695});
  await t.selectOption('#copies','3');
  const base=await state(),before=await codes();
  await click('Edit problem 1');
  assert.equal(await active(),'type-skill');
  assert(await t.isVisible('#desk-preview'));assert(await t.isHidden('#desk-view'));
  assert(await t.isDisabled('#desk-prev'));assert(await t.isDisabled('#desk-reset'));
  const question=await t.innerText('#draft-q');
  assert.equal(question,await t.locator('#preview .ws-q').first().innerText());
  assert.match(await t.innerText('#draft-reading'),/plus.*equals missing number/);
  assert.equal(await t.locator('#draft input:not(:disabled),#draft [name],#draft button').count(),0);
  await inspect(t);
  await t.focus('#desk-next');await t.keyboard.press('Enter');assert.equal(await turn(),1);
  await t.selectOption('#desk-go','3');assert(await t.isDisabled('#desk-next'));
  await click('Save problem');assert.deepEqual(await codes(),before);assert.equal(await state(),base);
  console.log('Keyboard movement, real print preview and browsing all versions without changes passed.');

  await quick('#sample/doubles');
  const original=await state(),content=await t.evaluate(()=>current.cards.map(c=>c.q));
  await click('Edit problem 1');
  await t.selectOption('#row-style','3');
  const first=await t.innerText('#draft-q');assert.match(first,/tiles/);
  await t.click('#desk-key summary');assert.match(await t.innerText('#draft-answer'),/12 tiles/);
  await click('Add similar');
  assert.equal(await turn(),1);assert(await t.isHidden('#draft-answer'));
  assert.equal(await t.inputValue('#row-style'),'3');
  assert.equal(await t.inputValue('#prompt-type'),'decision');
  assert.equal(await t.inputValue('#row-section-title'),'Match the rows');
  assert.equal(await t.inputValue('#row-step'),'together');
  assert.equal(await t.locator('#draft .ws-step-picks input').count(),2);
  const newQuestion=await t.innerText('#draft-q');
  assert.notEqual(newQuestion,first);
  assert.equal(await t.evaluate(()=>rowResult.items[1][4].demo),undefined);
  assert.equal(await t.innerText('#desk-repeat'),'');
  await t.selectOption('#row-a','6');assert.match(await t.innerText('#desk-repeat'),/problem 1/);
  await click('Skip new');assert.equal(await turn(),0);
  await click('Add similar');assert.equal(await t.innerText('#draft-q'),newQuestion);
  await click('Next problem');assert.equal(await turn(),2);
  assert.equal(await t.innerText('#draft-q'),content[1]);
  await t.selectOption('#row-style','2');assert.equal(await t.innerText('#apply-row'),'Save 3 changes');
  await click('Reset');assert.equal(await t.innerText('#draft-q'),content[1]);
  assert.equal(await state(),original);
  await t.keyboard.press('Escape');assert.equal(await active(),'desk-resume');await inspect(t);
  await t.keyboard.press('Tab');assert.equal(await t.evaluate(()=>document.activeElement.textContent),'Discard changes');
  await t.keyboard.press('Escape');assert(await t.isHidden('#desk-confirm'));
  await click('Cancel');
  await click('Keep editing');await click('Save 2 changes');
  assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>c.q)),[first,newQuestion,...content.slice(1)]);
  assert.equal(await t.evaluate(()=>current.cards.at(-1).step),'exit');
  assert.equal(await t.evaluate(()=>current.cards.filter(c=>c.demo).length),2);
  const after=await codes();await click('Undo');
  assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>c.q)),content);
  await click('Redo');assert.deepEqual(await codes(),after);
  await click('Edit problem 1');await t.selectOption('#row-style','1');
  await click('Next problem');await t.selectOption('#row-style','1');await click('Cancel');
  await click('Discard changes');assert.deepEqual(await codes(),after);
  console.log('Section placement, changed positions, reset, repeated fact, private key, discard, save, Undo and Redo passed.');

  await t.setViewportSize({width:320,height:640});
  await quick('');await t.selectOption('#preset','blank');
  await t.fill('#written-q','Which is one half?');await t.fill('#written-a','2/4');
  await t.fill('#written-reason','PRIVATE SOLUTION');
  await t.click('#row-room summary');await t.selectOption('#row-space','grid');await t.selectOption('#row-work-rows','6');
  await t.click('#row-reading summary');await t.fill('#reading','Which is one half of the strip?');
  await t.click('#row-help summary');await t.fill('#row-tip','Check the equal parts.');
  await t.focus('#row-mat');await t.selectOption('#row-mat','pairs');
  await t.focus('#desk-view');await t.keyboard.press('Enter');
  assert.equal(await active(),'desk-preview');assert(await t.isHidden('#desk-fields'));
  assert.equal(await t.locator('#draft .ws-pad-grid').count(),1);
  assert.match(await t.innerText('#draft-reading'),/Which is one half of the strip/);
  await t.click('#desk-key summary');assert.match(await t.innerText('#draft-method'),/PRIVATE SOLUTION/);
  await inspect(t);
  await t.click('#desk-view');assert.equal(await active(),'row-mat');
  await t.click('#desk-add');
  assert.equal(await t.inputValue('#row-mat'),'pairs');
  assert.equal(await t.inputValue('#row-work-rows'),'6');
  for(const id of ['written-q','written-a','written-reason','row-tip','reading'])assert.equal(await t.inputValue('#'+id),'');
  for(const id of ['desk-go','apply-row','desk-prev','desk-add'])assert(await t.isDisabled('#'+id));
  await inspect(t);await click('Skip new');assert.equal(await t.inputValue('#written-a'),'2/4');
  await click('Add similar');await t.fill('#written-q','Which is one fourth?');
  await t.selectOption('#written-mode','many');
  for(const [i,value] of ['1/4','2/8','2/6'].entries())await t.fill('#option-'+'ABC'[i],value);
  await t.check('#correct-A');await t.check('#correct-B');await click('Add similar');
  assert.equal(await t.inputValue('#written-mode'),'many');assert.equal(await t.inputValue('#written-count'),'3');
  for(const l of 'ABC'){
   assert.equal(await t.inputValue('#option-'+l),'');
   assert(!(await t.isChecked('#correct-'+l)));
  }
  await click('Skip new');await click('Create worksheet');
  assert.equal(await t.evaluate(()=>current.cards.length),2);
  const custom=await codes();
  await click('Digital HTML');await t.click('#simple-format summary');
  const printedFile=await save(t,'#simple');await t.keyboard.press('Escape');
  const {file,setup}=await download('same');
  for(const saved of [file,printedFile]){
   const html=saved.buffer.toString();
   assert.doesNotMatch(html,/PRIVATE SOLUTION|desk-key|problem-dialog|2\/4/);
   assert.match(html,/Which is one half\?/);assert.match(html,/Which is one fourth\?/);
   await p.goto(dataURL(saved));await fit(p);
  }
  await p.goto(dataURL(printedFile));assert.equal(await p.locator('.ws-pad-grid').count(),2);
  for(const format of ['Letter','A4']){
   const result=await printed(p,format);assert.equal(result.pages,1);
   if(process.env.STUDIO_CHECK_PDF)assert.match(result.words,/Whichisonefourth/);
  }
  await quick('');await load(setup);await t.waitForFunction(code=>current.code===code,custom[0]);
  await click('Edit problem 1');await click('Next problem');await click('Save problem');
  assert.deepEqual(await codes(),custom);
  console.log('Narrow keyboard preview, private method, choice reset, no data carried into new questions, print, digital and setup reload passed.');

  await t.selectOption('#preset','blank');await click('Equation');
  await t.fill('#fact-a','24');await t.selectOption('#fact-op','÷');await t.fill('#fact-b','6');
  await t.selectOption('#blank','1');await t.fill('#fact-unit','apples');
  await click('Add similar');
  assert.equal(await t.inputValue('#fact-op'),'÷');assert.equal(await t.inputValue('#blank'),'1');
  for(const id of ['fact-a','fact-b','fact-unit'])assert.equal(await t.inputValue('#'+id),'');
  await t.fill('#fact-a','28');await t.fill('#fact-b','0');
  assert.match(await t.innerText('#draft-error'),/nonzero/);assert(await t.isDisabled('#apply-row'));
  await t.fill('#fact-b','4');await t.click('#desk-view');
  assert.match(await t.innerText('#draft-reading'),/28 divided by missing number equals 7/);
  await t.setViewportSize({width:660,height:320});await inspect(t);
  await t.click('#apply-row');assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>c.n)),[6,4]);
  await quick('#sample/doubles');await t.setViewportSize({width:320,height:640});
  await click('Edit problem 1');await click('Add similar');await click('Next problem');
  await click('Previous problem');assert.equal(await turn(),1);
  await click('Remove new');assert.equal(await t.locator('#desk-go option').count(),8);
  await click('Save problem');
  await quick('');await t.setViewportSize({width:1260,height:800});
  await t.fill('#count','24');await t.locator('#count').blur();await t.waitForFunction(()=>current?.cards.length===24);
  await click('Edit problem 1');assert(await t.isDisabled('#desk-add'));await t.selectOption('#desk-go','23');
  assert(await t.isDisabled('#desk-next'));await inspect(t);
  console.log('Fresh operands, unknown placement, zero guard, short screens, removal, 24-question limit and '+audits+' accessibility scans passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
