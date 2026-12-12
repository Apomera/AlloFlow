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

  const code=()=>t.evaluate(()=>current?.code),active=()=>t.evaluate(()=>document.activeElement.id);
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/digits');await p.click('#digital');
   const setup=await save(p,'#backup-setup'),old=await p.evaluate(()=>current.code);
   await p.goto(dataURL(await save(p,'#download-digital')));
   await p.click('#aid-mat-1 summary');await p.fill('#digit-1-2','13');
   await load(setup);await t.waitForFunction(c=>current.code===c,old);
   assert.equal(await active(),'student');
   assert.ok(await t.evaluate(()=>el('student').getBoundingClientRect().top>=el('mobile-jump').getBoundingClientRect().bottom));
   await open(await save(p,'header .save'));
   assert.equal(await t.locator('.return-item').first().locator('.digit-written').nth(2).innerText(),'13');
   await t.click('#close-return');await t.goto(url('Worksheets.html'));
   console.log('Previous setup, column entries, original code and teacher review passed.');
  }
  const go=async (query='',area='all')=>{
   await t.locator('#jump-search:visible,#mobile-find:visible').click();
   assert.equal(await active(),'find-query');
   await t.selectOption('#find-area',area);await t.fill('#find-query',query);
  };
  const press=key=>t.keyboard.press(key),search=()=>t.locator('#find-list .find-result');
  const visible=async target=>{
   const metrics=await t.evaluate(selector=>{
    const e=(selector?document.querySelector(selector):document.activeElement),r=e.getBoundingClientRect();
    const top=['#mobile-jump','#sheet-nav'].reduce((cap,id)=>{
     const n=document.querySelector(id),bounds=n.getBoundingClientRect();
     return Math.max(cap,getComputedStyle(n).position==='sticky'&&bounds.top<4?bounds.bottom:0);
    },0);
    return [Math.round(r.top),Math.round(top),innerHeight,document.documentElement.scrollWidth,innerWidth];
   },target);
   assert.ok(metrics[0]>=metrics[1]-1&&metrics[0]<metrics[2]-4&&metrics[3]<=metrics[4]+1,String(metrics));
  };
  await t.selectOption('#preset','digits');const initial=await code();
  await go();assert.equal(await search().count(),5);await inspect(t);
  await t.fill('#find-query','403 - 158');assert.equal(await search().count(),1);
  assert.doesNotMatch(await t.innerText('#find-list'),/245|367|326/);
  await press('ArrowDown');await press('Enter');await visible();
  assert.match(await t.evaluate(()=>document.activeElement.getAttribute('aria-label')),/Problem 1/);
  await go('school');assert.equal(await search().count(),1);
  await t.locator('.find-edit').click();assert.equal(await t.innerText('#editor-title'),'Edit problem 5');
  await t.fill('#fact-b','462');await t.click('#apply-row');assert.notEqual(await code(),initial);
  await click('Undo');assert.equal(await code(),initial);
  await go('grid','settings');await press('Enter');assert.equal(await active(),'space');await visible();
  assert.ok(await t.locator('#page-options').evaluate(n=>n.open));
  await go('directions');await press('Enter');assert.equal(await active(),'directions');await visible();
  await t.evaluate(()=>window.scrollBy(0,el('title').getBoundingClientRect().top-12));
  await press('Shift+Tab');
  await t.waitForFunction(()=>document.activeElement===el('title')&&el('title').getBoundingClientRect().top>=el('mobile-jump').getBoundingClientRect().bottom);
  await visible();
  await go('page 2');assert.equal(await search().count(),3);await press('Enter');await visible();
  assert.match(await t.evaluate(()=>document.activeElement.getAttribute('aria-label')),/Page 2/);
  await go('no match possible');assert.equal(await t.locator('#find-list button').count(),0);
  await press('Escape');assert.equal(await active(),'mobile-find');
  await t.click('#key');await go('#1');
  assert.doesNotMatch(await t.innerText('#find-list'),/245|367/);await press('Enter');
  assert.match(await t.evaluate(()=>document.activeElement.getAttribute('aria-label')),/Private key/);
  assert.equal(await code(),initial);
  await t.click('#student');await t.click('#own');await t.fill('#lines','7 +');
  await go('pasted');await press('Enter');assert.equal(await active(),'lines');assert.equal(await t.inputValue('#lines'),'7 +');
  await t.fill('#lines','4+5 | <b>Practice</b>\n6*9\n8/2');
  await go('<b>Practice');assert.equal(await search().count(),1);
  assert.equal(await search().locator('b').count(),0);await inspect(t);await press('Escape');
  await go('6 x 9');assert.equal(await search().count(),1);await press('Escape');
  await t.click('#studio');assert.equal(await code(),initial);
  console.log('Mobile navigation, keyboard, equation, story, page, key isolation, editing, Undo, settings and incomplete draft passed.');
  await t.reload();await t.setViewportSize({width:1280,height:800});
  await t.selectOption('#preset','facts');await t.fill('#count','24');
  const max=await t.locator('#sheet-page option').count();assert.ok(max>=4);
  const a=await code();
  await t.click('#page-forward');await t.waitForFunction(()=>el('sheet-page').selectedIndex===1);
  await t.selectOption('#sheet-page',String(max-1));await t.waitForFunction(()=>el('page-forward').getAttribute('aria-disabled')==='true');
  await t.click('#page-back');
  assert.equal(await t.inputValue('#sheet-page'),String(max-2));
  await inspect(t);await go('#19');
  assert.equal(await search().count(),1);await press('Enter');await visible();
  assert.equal(await code(),a);
  await t.click('#jump-tools');assert.equal(await active(),'student');await visible();
  await t.selectOption('#copies','3');await t.selectOption('#version','2');
  await go('','questions');
  assert.equal(await search().count(),24);assert.equal(await t.locator('.find-edit').count(),0);
  assert.match(await t.innerText('#find-help'),/version 1/);
  assert.equal(await search().last().locator('.find-title').textContent(),await t.evaluate(()=>current.cards.at(-1).q));
  await inspect(t);await press('Escape');
  for(const [width,height] of [[320,640],[390,844],[812,375],[930,620],[960,720],[1040,760],[1560,950]]){
   await t.setViewportSize({width,height});await fit(t);
   await go('#21');await press('Enter');await visible();
   await go('font','settings');await press('Enter');assert.equal(await active(),'font');await visible();
  }
  const {file}=await download('same');assert.doesNotMatch(file.buffer.toString(),/find-on-sheet|WorksheetIndex|jump-search|find-list/);
  await p.goto(dataURL(file));assert.equal(await p.locator('.problem').count(),24);
  console.log('Long worksheet, page controls, version 3 numbers, seven screen sizes, correct digital copy and '+audits+' accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
