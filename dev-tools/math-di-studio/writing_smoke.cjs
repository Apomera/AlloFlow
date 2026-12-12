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
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/regroup');
   await p.click('#page-options summary');await p.selectOption('#space','grid');
   const code=await p.evaluate(()=>current.code);
   await p.click('#digital');const setup=await save(p,'#backup-setup');
   assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/14');
   const f=await save(p,'#download-digital');await p.goto(dataURL(f));
   await p.click('#problem-1 .working summary');await p.fill('#steps-1',' 64\n−32\n 32');
   await load(setup);await t.waitForFunction(()=>current?.s.space==='grid'&&current.cards.length===6);
   assert.equal(await t.evaluate(()=>current.code),code);await open(await save(p,'header .save'));
   assert.equal(await t.textContent('.return-grid'),' 64\n−32\n 32');
   await t.click('#close-return');
   console.log('A grid and its matching saved student notes from the previous edition passed.');
  }
  await t.goto(url('Worksheets.html')+'#sample/writing');await t.reload();
  const rooms=()=>t.evaluate(()=>current.cards.map(c=>c.room?.kind));
  const kinds=['open','grid','grid','open','grid','ruled'];
  assert.deepEqual(await rooms(),kinds);
  const initial=await t.evaluate(()=>current.code);
  await t.click('#page-options summary');await t.click('#edit-room');assert.equal(await t.inputValue('#batch-action'),'room');
  await t.selectOption('#batch-filter','together');await t.click('#batch-all');
  await t.selectOption('#batch-space','ruled');await t.selectOption('#batch-work-rows','8');
  await inspect(t);await t.click('#batch-cancel');assert.deepEqual(await rooms(),kinds);
  await click('Edit several');await t.selectOption('#batch-filter','together');await t.click('#batch-all');
  await t.selectOption('#batch-action','room');await t.selectOption('#batch-space','none');
  assert.ok(!await t.locator('#batch-work-rows').isVisible());await t.click('#batch-apply');
  assert.deepEqual(await rooms(),['none','none',...kinds.slice(2)]);
  assert.equal(await t.locator('#preview .ws-pad').count(),4);
  await t.click('#digital');assert.match(await t.innerText('#digital-room'),/4 of 6/);
  const reduced=await save(t,'#download-digital');await t.keyboard.press('Escape');
  await p.goto(dataURL(reduced));assert.equal(await p.locator('.working').count(),4);
  assert.equal(await p.locator('#steps-1,#steps-2').count(),0);
  assert.equal(await p.locator('#answer-1,#answer-2').count(),2);
  await t.click('#undo');assert.deepEqual(await rooms(),kinds);await t.click('#redo');
  assert.equal(await t.locator('#preview .ws-pad').count(),4);await t.click('#undo');
  await click('Edit problem 2');assert.equal(await t.inputValue('#row-space'),'grid');
  await t.selectOption('#row-space','ruled');await t.selectOption('#row-work-rows','8');
  await t.click('#desk-view');assert.match(await t.innerText('#draft-room'),/Writing lines · 8 rows/);await inspect(t);
  await click('Save problem');assert.equal(await t.evaluate(()=>current.cards[1].room.rows),8);
  await t.click('#undo');assert.deepEqual(await rooms(),kinds);
  const setup=await save(t,'#save');await t.click('#digital');await t.selectOption('#digital-work','off');
  assert.match(await t.innerText('#digital-room'),/Digital notes are off/);
  const off=await save(t,'#download-digital');await t.keyboard.press('Escape');
  await p.goto(dataURL(off));assert.equal(await p.locator('.working').count(),0);
  t.once('dialog',dialog=>{
   assert.equal(dialog.type(),'confirm');assert.match(dialog.message(),/Replace these worksheet settings/);return dialog.accept();
  });
  await load(setup);await t.waitForFunction(()=>current.s.digital.work==='open');
  assert.equal(await t.evaluate(()=>current.code),initial);await inspect(t);
  console.log('Selected space, overrides, cancellation, Undo and Redo, digital switch and setup round trip passed.');
  for(const key of [false,true]){
   await p.goto(url(key?'WritingKey.html':'Students/Math-writing-print.html'));
   assert.equal(await p.locator('.ws-page').count(),2);
   assert.equal(await p.locator('.ws-notes').count(),key?0:6);
   for(const format of ['Letter','A4']){
    const pdf=await printed(p,format);assert.equal(pdf.pages,2);
    if(process.env.STUDIO_CHECK_PDF){assert.match(pdf.words,/Kaisays28\+16/);assert.equal(pdf.words.includes('Kaikept'),key)}
   }
   if(!key){
    assert.ok(await p.getByRole('textbox',{name:'Problem 2 · My steps · Square grid'}).isEditable());
    await p.focus('.ws-pad-grid textarea');await p.keyboard.type(' 46');await fit(p);
   }
  }
  await p.goto(url('Students/Math-writing.html'));await inspect(p);
  await p.click('#problem-1 .stepper .primary');await inspect(p);
  const field=p.locator('#steps-2'),toggle=p.locator('#plain-2');
  const text=' 46\n+18\n 64';
  await field.fill(text);
  assert.match(await p.innerText('#list'),/2 · Written work · No final answer/);
  assert.equal(await p.innerText('#count'),'0 of 6 answered');
  await p.click('#display');await p.selectOption('#size','xl');await p.check('#spaced');
  const metrics=async()=>field.evaluate(e=>{
   const style=getComputedStyle(e),test=document.createElement('canvas').getContext('2d');
   test.font=style.fontSize+' '+style.fontFamily;
   const width=test.measureText('0').width+parseFloat(style.letterSpacing);
   return [Math.abs(width-parseFloat(style.lineHeight)),e.scrollWidth<=e.clientWidth+1,e.scrollHeight<=e.clientHeight+1];
  });
  for(const theme of ['dark','contrast']){
   await p.selectOption('#theme',theme);const [delta,w,h]=await metrics();
   assert.ok(delta<.35&&w&&h);await inspect(p);
  }
  await toggle.press('Space');assert.equal(await field.inputValue(),text);
  assert.ok(!(await p.locator('#grid-tip-2').isVisible()));assert.ok((await metrics())[0]>1);
  await field.fill('   ');assert.match(await p.innerText('#list'),/2 · Blank/);
  await field.fill(text);const saved=await save(p,'header .save');await p.goto(dataURL(saved));
  assert.equal(await field.inputValue(),text);assert.ok(await toggle.isChecked());
  await toggle.press('Space');assert.ok((await metrics())[0]<.35);
  await p.click('#problem-2 .stepper .primary');await p.fill('#steps-3',' 27\n+35');
  await p.fill('#answer-3','62');await p.click('#problem-3 .working summary');
  const pdf=await printed(p,'A4');if(process.env.STUDIO_CHECK_PDF)assert.match(pdf.words,/27\+35/);
  assert.ok(!await p.locator('#steps-3').isVisible());
  const work=await save(p,'header .save');
  await open(work);assert.match(await t.innerText('#return-info'),/1 of 6 answered.*2 with written work/);
  await t.selectOption('#return-show','writing');
  assert.equal(await t.locator('.return-item:visible').count(),2);
  const first=t.locator('.return-item:visible').first();assert.match(await first.innerText(),/No final answer/);
  assert.equal(await first.locator('.return-grid').textContent(),text);
  await inspect(t);await click('Clear selection');await click('Select shown');
  await t.selectOption('#retry-mode','alone');await click('Create follow-up');
  assert.deepEqual(await rooms(),['grid','grid']);
  const retry=await download();
  await p.goto(dataURL(retry.file));assert.equal(await p.inputValue('#steps-1'),'');
  assert.equal(await p.inputValue('#answer-2'),'');assert.equal(await p.locator('.plain-notes').count(),2);
  console.log('Grid sizing, large text, dark and high contrast colors, plain text, separate notes filter, re-opening and clean follow-up passed.');

  // Long written choices and a full mat once forced a second paper page
  // under a one-page footer. Neither copy may drop or shrink the 8 rows.
  await t.setViewportSize({width:686,height:970});await t.emulateMedia({media:'print'});
  const stats=await t.evaluate(()=>{
   const word=n=>'W'.repeat(n),item=[0,0,0,true,{
    id:'written',question:word(110),tip:word(58),mat:'blocks',blockStart:98,reason:word(96),step:'together',
    section:{title:word(42),directions:word(88)},room:{kind:'grid',rows:8},multiple:true,
    options:[1,2,3,4].map(n=>word(35)+n),correct:[0,1,2,3],prompts:[1,2].map(()=>({q:word(56),answer:word(32)}))
   }];
   const plan=sheets.plan({...sheets.base('parts'),items:[item],size:'large',count:1,support:'plain',title:word(42),directions:word(88)});
   fitPrint([plan]);el('paper').innerHTML=SheetView.pages(plan)+SheetView.pages(plan,true);
   const pages=Array.from(el('paper').querySelectorAll('.ws-page'));
   return [pages.length,pages.every(pg=>pg.offsetHeight<959&&pg.scrollWidth<=687),el('paper').querySelector('.ws-notes').rows];
  });
  assert.deepEqual(stats,[2,true,8]);
  for(const fmt of ['Letter','A4'])assert.equal((await printed(t,fmt)).pages,2);
  const ctx2=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:720}});
  const plain=await ctx2.newPage();await plain.goto(url('Students/Math-writing.html'));
  await plain.fill('#steps-2',text);await plain.check('#plain-2');assert.equal(await plain.inputValue('#steps-2'),text);
  await plain.fill('#answer-6','44');await fit(plain);await ctx2.close();
  console.log('Print, script-free HTML and '+audits+' accessibility checks passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
