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
  await t.goto(url('Worksheets.html')+'#sample/digits');
  await t.setViewportSize({width:1280,height:820});
  const selected=()=>t.evaluate(()=>[current.code,DigitalSheet.supportId(current,SheetView)]);
  const identity=await selected();
  const frame=t.frameLocator('#test-slot iframe');
  const ready=()=>frame.locator('body.ready').waitFor();
  const prefs=body=>body.evaluate(e=>[e.dataset.size,e.dataset.theme,e.classList.contains('words'),e.classList.contains('spaced')]);
  const evaluateLayout=loc=>loc.evaluate(e=>[e.ownerDocument.documentElement.scrollWidth,e.ownerDocument.documentElement.clientWidth]);
  const checkScreen=async expected=>{
   await ready();
   assert.deepEqual(await prefs(frame.locator('body')),expected);
   const [width,screen]=await evaluateLayout(frame.locator('body'));
   assert.ok(width<=screen+1,String([width,screen,expected]));
  };
  const toggled=()=>t.getAttribute('#test-digital','aria-expanded');
  await click('Digital HTML');await inspect(t);
  assert.equal(await toggled(),'false');assert.equal(await t.locator('iframe').count(),0);
  await click('Preview here');await checkScreen(['normal','paper',false,false]);
  const host=t.locator('#test-slot iframe');
  assert.equal(await host.getAttribute('sandbox'),'allow-scripts');
  assert.ok((await host.getAttribute('src')).startsWith('blob:'));
  assert.equal(await frame.locator('#work-files:visible,.print:visible,.save:visible,#entries-jump:visible').count(),0);
  await frame.locator('#answer-1').fill('ONLY_FOR_PREVIEW');
  await t.selectOption('#test-width','small');
  assert.equal(await frame.locator('#answer-1').inputValue(),'ONLY_FOR_PREVIEW');
  // Frame resizing crosses the sandbox boundary asynchronously.
  await t.waitForFunction(()=>document.querySelector('#test-slot iframe')?.clientWidth===320);
  const child=t.frames().find(f=>f.parentFrame()===t.mainFrame());
  await child.waitForFunction(()=>innerWidth===320);
  assert.equal(await frame.locator('body').evaluate(()=>innerWidth),320);
  await t.selectOption('#digital-size','xl');await checkScreen(['xl','paper',false,false]);
  assert.equal(await frame.locator('#answer-1').inputValue(),'');
  await t.check('#digital-contrast');await checkScreen(['xl','contrast',false,false]);
  await t.check('#digital-dark');await checkScreen(['xl','dark',false,false]);
  await t.check('#digital-words');await checkScreen(['xl','dark',true,false]);
  await t.check('#digital-spaced');const custom=['xl','dark',true,true];
  await checkScreen(custom);
  assert.deepEqual(await selected(),identity);
  assert.match(await frame.locator('#prompt-1').innerText(),/403 minus 158 equals missing number/);
  await frame.locator('#aid-mat-1 > summary').click();
  await frame.locator('#digit-1-2').fill('13');
  await frame.locator('#answer-1').fill('ONLY_FOR_PREVIEW');await inspect(t);
  const setup=await save(t,'#backup-setup'),student=await save(t,'#download-digital');
  assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/25');
  for(const file of [setup,student])assert.ok(!file.buffer.includes('ONLY_FOR_PREVIEW'));
  assert.doesNotMatch(student.buffer.toString(),/worksheet-preview-exit|window\.parent|test-slot|#test-digital|403 − 158 = 245/);
  await t.click('#test-reset');await checkScreen(custom);assert.equal(await frame.locator('#answer-1').inputValue(),'');
  await frame.locator('#answer-1').press('Escape');await host.waitFor({state:'detached'});
  assert.equal(await toggled(),'false');assert.equal(await t.evaluate(()=>document.activeElement.id),'test-digital');
  assert.ok(await t.isVisible('#digital-dialog'));
  await t.setViewportSize({width:320,height:740});await inspect(t);
  await click('Preview here');await checkScreen(custom);await fit(t);
  await frame.locator('#start').click();await frame.locator('#aid-mat-1 > summary').click();
  await checkScreen(custom);
  await t.setViewportSize({width:812,height:375});await fit(t);
  await click('Close preview');await fit(t);
  await t.click('#reset-display');assert.ok(await t.isChecked('#digital-paper'));assert.ok(await t.isChecked('#digital-pad'));
  assert.equal(await t.inputValue('#digital-size'),'auto');
  assert.deepEqual(await selected(),identity);
  await t.keyboard.press('Escape');await click('Undo');await click('Digital HTML');
  assert.ok(await t.isChecked('#digital-spaced'));assert.ok(await t.isChecked('#digital-words'));
  assert.ok(await t.isChecked('#digital-dark'));assert.equal(await t.inputValue('#digital-size'),'xl');
  await t.keyboard.press('Escape');
  console.log('Paper, contrast and dark previews, 320 px, typed entries, preview isolation, reset, keyboard exit and Undo passed.');
  await p.goto(dataURL(student));assert.deepEqual(await prefs(p.locator('body')),custom);
  assert.ok(await p.isVisible('header .save'));assert.ok(await p.isVisible('#work-files'));
  await p.click('#aid-mat-1 > summary');await p.fill('#digit-1-2','13');await p.fill('#answer-1','TEST_ONLY');
  await inspect(p);
  await p.emulateMedia({media:'print'});
  assert.deepEqual(await p.evaluate(()=>{
   const rule=getComputedStyle(document.body);
   return [rule.color,rule.backgroundColor,rule.getPropertyValue('--ink').trim(),rule.getPropertyValue('--paper').trim()];
  }),['rgb(0, 0, 0)','rgb(255, 255, 255)','#000','#fff']);
  for(const size of ['Letter','A4']){
   const {pages,words}=await printed(p,size);assert.ok(pages>=1);
   if(words){
    for(let n=1;n<=pages;n++)assert.ok(words.includes('Page'+n+'of'+pages));
    assert.equal(words.split('AlloFlowPackets·'+identity[0]).length-1,pages);
    assert.match(words,/TEST_ONLY/);assert.match(words,/13/);assert.match(words,/Solutionclosed/);assert.doesNotMatch(words,/ONLY_FOR_PREVIEW|Workedexample/)}
  }
  assert.equal(await p.locator('#aid-solution-0').evaluate(n=>n.open||n.hasAttribute('data-opened')),false);
  await p.emulateMedia({media:null});
  await p.click('#aid-solution-0 summary');
  const openPDF=await printed(p,'Letter');
  if(openPDF.words){
   assert.match(openPDF.words,/Workedexample/);assert.doesNotMatch(openPDF.words,/Solutionclosed/);
   assert.match(openPDF.words,/326/);
  }
  await p.click('#aid-solution-0 summary');
  assert.deepEqual(await prefs(p.locator('body')),custom);
  await p.click('#display');await p.selectOption('#size','large');await p.selectOption('#theme','contrast');await p.uncheck('#spaced');
  const learner=['large','contrast',true,false];
  const saved=await save(p,'header .save');
  await p.goto(dataURL(saved));assert.deepEqual(await prefs(p.locator('body')),learner);
  assert.equal(await p.inputValue('#answer-1'),'TEST_ONLY');assert.equal(await p.inputValue('#digit-1-2'),'13');
  await t.goto(url('Worksheets.html'));await t.reload();await load(setup);
  await t.waitForFunction(c=>current.code===c,identity[0]);
  await open(saved);assert.match(await t.innerText('#return-list'),/TEST_ONLY/);
  await t.click('#close-return');await click('Digital HTML');await click('Preview here');
  await checkScreen(custom);assert.equal(await frame.locator('#answer-1').inputValue(),'');
  await t.keyboard.press('Escape');
  const alt=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:720}});
  const page=await alt.newPage();await page.goto(dataURL(saved));
  assert.deepEqual(await prefs(page.locator('body')),learner);
  assert.equal(await page.inputValue('#answer-1'),'TEST_ONLY');await fit(page);
  await alt.close();
  console.log('Actual export, restored student settings, dark print ink, Letter and A4, reviewed record, reopened template and '+audits+' accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
