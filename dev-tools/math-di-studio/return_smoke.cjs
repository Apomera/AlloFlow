'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.argv[2],'Worksheets.html')).href;
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const download=async(p,selector)=>{
 const [file]=await Promise.all([p.waitForEvent('download'),p.locator(selector).click()]);
 return {name:file.suggestedFilename(),buffer:fs.readFileSync(await file.path()),mimeType:selector==='#backup-setup'?'application/json':'text/html'};
};
const fit=async p=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .dialog-body,dialog[open] .dialog-foot')]
 .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.clientWidth,e.scrollWidth])),[]);
async function audit(p){
 await p.evaluate(axe);
 const issues=await p.evaluate(async()=>{
  const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
  return r.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]);
 });
 assert.deepEqual(issues,[]);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined}),errors=[];
 try{
  const ctx=await browser.newContext({viewport:{width:320,height:720},offline:true});
  ctx.on('page',p=>{p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4800)});
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const t=await ctx.newPage(),p=await ctx.newPage();
  const click=name=>t.getByRole('button',{name,exact:true}).click();
  const questions=()=>t.evaluate(()=>current.cards.map(c=>c.q));
  await t.goto(url);await t.selectOption('#copies','3');await t.selectOption('#version','2');
  const original=await questions(),code=await t.evaluate(()=>current.code);
  await click('Digital HTML');
  const setup=await download(t,'#backup-setup'),sheet=await download(t,'#download-digital');
  await t.keyboard.press('Escape');assert(sheet.name.includes(code));
  await p.goto('data:text/html;base64,'+sheet.buffer.toString('base64'));
  await p.fill('#name','Fictional Sample');await p.fill('#date','Day 8');
  await p.fill('#answer-1','0');await p.fill('#answer-2','44');await p.fill('#answer-4','17');
  await p.locator('#problem-1 summary').click();
  const note='A private note\n</template><em>student text & symbols</em>';
  await p.fill('#steps-1',note);await p.check('#mark-1-5');
  await p.focus('#help-1');await p.keyboard.press('Space');
  await p.check('#help-2');
  assert.match(await p.innerText('#count'),/2 marked for help/);
  const prior=await download(p,'header .save');
  await p.goto('data:text/html;base64,'+prior.buffer.toString('base64'));
  assert(await p.isChecked('#help-1'));assert.equal(await p.inputValue('#steps-1'),note);
  await p.uncheck('#help-2');await fit(p);await audit(p);
  const saved=await download(p,'header .save');
  assert.equal(saved.buffer.toString().split('<template id="math-work">').length,2);
  await p.close();
  await t.reload();await click('Review student work');await fit(t);await audit(t);
  await t.setInputFiles('#work-file',saved);
  await t.waitForFunction(()=>el('return-error').textContent.includes('does not match'));
  assert.equal(await t.locator('#return-list li').count(),0);
  await t.keyboard.press('Escape');await t.setInputFiles('#open-file',setup);
  await t.waitForFunction(()=>versions.length===3);
  const before=await t.evaluate(()=>JSON.stringify(versions));
  const load=async()=>{
   await click('Review student work');
   await t.setInputFiles('#work-file',saved);
   await t.waitForFunction(()=>!el('return-content').hidden);
  };
  await load();await fit(t);await audit(t);
  assert.match(await t.innerText('#return-info'),/Version 3.*3 of 4 answered.*1 marked/);
  assert.equal(await t.innerText('#return-count'),'2 of 4 selected');
  assert.equal(await t.locator('.return-response .return-value').first().innerText(),'0');
  assert.equal(await t.locator('.return-steps').textContent(),note);
  assert.equal(await t.locator('.return-steps em').count(),0);
  assert.equal(await t.locator('.return-frames').textContent(),'●');
  await t.setInputFiles('#work-file',sheet);
  await t.waitForFunction(()=>el('return-error').textContent.includes('previous review'));
  assert.equal(await t.locator('.return-steps').textContent(),note);
  await t.selectOption('#return-show','help');assert.equal(await t.locator('.return-item:visible').count(),1);
  await click('Clear selection');assert(await t.isDisabled('#make-retry'));
  await click('Select shown');await t.selectOption('#return-show','blank');await click('Select shown');
  await t.selectOption('#return-show','selected');assert.equal(await t.locator('.return-item:visible').count(),2);
  await t.locator('.return-item .retry-hint summary').first().click();
  await t.locator('.retry-hint input').first().fill('Fill a ten first.');
  await t.setViewportSize({width:1250,height:810});await fit(t);await audit(t);
  await click('Create follow-up');
  await t.waitForFunction(()=>!el('return-list').children.length);
  assert.deepEqual(await questions(),[original[0],original[2]]);
  assert.match(await t.innerText('#preview'),/Fill a ten first/);
  assert.equal(await t.locator('#preview .ws-mat').count(),2);
  assert.equal(await t.inputValue('#copies'),'1');
  await click('Digital HTML');
  const newFile=await download(t,'#download-digital'),newSetup=await download(t,'#backup-setup');
  for(const f of [newSetup,newFile])assert.doesNotMatch(f.buffer.toString(),/Fictional Sample|Day 8|A private note|student text/);
  await t.keyboard.press('Escape');await click('Undo');
  assert.equal(await t.evaluate(()=>JSON.stringify(versions)),before);
  for(const mode of ['alone','fresh']){
   await load();await t.selectOption('#retry-mode',mode);await click('Create follow-up');
   const qs=await questions();assert.equal(qs.length,2);
   assert.equal(qs[0]===original[0],mode==='alone');assert.equal(qs[1]===original[2],mode==='alone');
   assert.equal(await t.locator('#preview .ws-hint,#preview .ws-mat,#preview .ws-example').count(),0);
   await click('Undo');assert.equal(await t.evaluate(()=>JSON.stringify(versions)),before);
  }
  await load();await t.keyboard.press('Escape');await t.waitForFunction(()=>!el('return-list').children.length);
  assert.doesNotMatch(await t.locator('body').textContent(),/Fictional Sample|A private note/);
  assert.deepEqual(errors,[]);
  console.log('Repeated save, version 3 matching, untrusted text, mismatches, 4 axe scans and mobile layout passed.');
  console.log('Selection, teacher hint, guided, independent and fresh retries, Undo and privacy checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
