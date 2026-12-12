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

  const source=process.argv[3]||process.argv[2];
  await p.goto(url('Worksheets.html',source)+'#sample/places');
  const original=await p.evaluate(()=>current.code);
  await p.click('#digital');
  await load(await save(p,'#backup-setup'));
  await t.waitForFunction(code=>current?.code===code,original);
  await p.goto(dataURL(await save(p,'#download-digital')));
  await p.click('#aid-mat-1 summary');
  const entered=['4','9','9','12','3','7','3','5'];
  for(const [i,v] of entered.entries())await p.fill('#digit-1-'+i,v);
  await p.fill('#answer-1','3,731');
  await p.click('#problem-1 .stepper .primary');await p.click('#aid-mat-2 summary');
  for(const [i,v] of ['6','0','2','5'].entries())await p.fill('#digit-2-'+(i+4),v);
  const saved=await save(p,'header .save');
  await p.click('#entries-jump');
  const record={...await save(p,'#entries-save'),mimeType:'application/json'};
  await open(saved);
  const rows=t.locator('.return-item'),one=rows.first(),two=rows.nth(1);
  const model=one.locator('.return-column-model');
  assert.match(await one.locator('.return-column-note').innerText(),/3735.+3731/);
  assert.match(await one.locator('.return-ask').innerText(),/ones column/);
  assert.match(await two.locator('.return-ask').innerText(),/tens column/);
  assert.ok(!await one.locator('.reteach-row input').isChecked());
  assert.deepEqual(await one.locator('.digit-written').allTextContents(),entered);
  await model.locator('summary').focus();await t.keyboard.press('Enter');
  assert.match(await model.innerText(),/Trade one thousand/);
  assert.match(await model.innerText(),/12 − 7 = 5/);
  assert.equal(await model.locator('table').count(),1);
  await inspect(t);
  await t.selectOption('#return-show','columnEntries');assert.equal(await t.locator('.return-item:visible').count(),2);
  await t.selectOption('#return-show','columnSplit');assert.equal(await t.locator('.return-item:visible').count(),1);
  await t.click('#return-clear');await t.click('#return-all');
  assert.match(await t.innerText('#return-count'),/^1 of 6/);
  await one.locator('.retry-hint summary').click();
  const input=one.locator('.retry-hint input'),use=one.locator('.return-column-cue button');
  await input.fill('Ask about the last digit.');
  await use.focus();await t.keyboard.press('Enter');
  const cue=await input.inputValue();
  assert.match(cue,/Read back/);assert.doesNotMatch(cue,/\d/);
  await use.click();assert.equal(await input.inputValue(),'Ask about the last digit.');
  await use.click();await inspect(t);
  await t.click('#teach-selected');
  assert.doesNotMatch(await t.innerText('#teach-preview'),/3731|3,731|answer box|Which number did you mean/);
  await t.click('#teach-close');assert.equal(await input.inputValue(),cue);
  await t.click('#make-retry');
  assert.equal(await t.evaluate(()=>current.cards.length),1);
  assert.equal(await t.evaluate(()=>current.cards[0].tip),cue);
  const follow=await download();
  for(const file of [follow.setup,follow.file]){
   assert.doesNotMatch(file.buffer.toString(),/The result row reads|Column model for problem|Use this hint|Which number did you mean|3,731|Ask about the last digit|PlaceReview/);
  }
  await p.goto(dataURL(follow.file));assert.equal(await p.inputValue('#answer-1'),'');
  assert.deepEqual(await p.locator('#problem-1 [data-digit]').evaluateAll(a=>a.map(x=>x.value)),Array(8).fill(''));
  await click('Undo');assert.equal(await t.evaluate(()=>current.code),original);
  await open(record);assert.match(await one.locator('.return-column-note').innerText(),/3735.+3731/);
  await t.click('#close-return');
  await click('Review student work');await t.click('#use-paper');
  assert.ok(await model.isVisible());assert.equal(await t.locator('.return-column-note').count(),0);
  assert.ok(await t.locator('#return-show option[value=columnSplit]').isDisabled());
  await model.locator('summary').click();await inspect(t);
  await t.click('#close-return');
  await open(record);await t.click('#return-clear');await t.selectOption('#return-show','columnSplit');await t.click('#return-all');
  await t.selectOption('#retry-mode','alone');
  assert.ok(!await one.locator('.retry-hint').isVisible());
  await t.click('#make-retry');assert.ok(await t.evaluate(()=>current.cards.every(c=>!c.tip&&!c.digits)));
  console.log('Saved HTML and JSON, separate answers, copy prompts, teacher-only columns, private teaching and paper comparison passed.');
  console.log('Keyboard, filters, reversible hint, clean independent practice and '+audits+' accessibility checks passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
