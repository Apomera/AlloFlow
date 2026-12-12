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
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/writing');
   await p.click('#digital');const backup=await save(p,'#backup-setup');
   const code=await p.evaluate(()=>current.code);
   assert.equal(JSON.parse(backup.buffer).version,'alloflow-math-worksheet/15');
   await p.goto(dataURL(await save(p,'#download-digital')));
   await p.click('#aid-prompts-1 summary');await p.fill('#step-1-1','13');
   await load(backup);await t.waitForFunction(s=>current.code===s,code);
   await open(await save(p,'header .save'));
   assert.match(await t.locator('.return-step').first().innerText(),/Student · 13/);
   await t.click('#close-return');
   console.log('Opened the previous edition’s typed steps, saved student work and teacher setup.');
  }
  await t.goto(url('Worksheets.html')+'#sample/decision');await t.reload();
  assert.equal(await t.locator('#preview .ws-step-picks').count(),6);
  await inspect(t);
  for(const [src,key] of [['Students/Math-decision-print.html',false],['DecisionKey.html',true]]){
   await p.goto(url(src));
   for(const format of ['Letter','A4']){
    const {words,pages}=await printed(p,format);
    assert.equal(pages,4);
    if(words)for(const proof of ['64+16=80','41+28=69','27+36=63'])assert.equal(words.includes(proof),key,proof);
   }
   if(!key){
    await p.locator('.ws-step-picks input').nth(1).check();await p.locator('.ws-step-picks input').nth(2).check();
    assert.equal(await p.locator('.ws-step-picks input:checked').count(),2);
    await audit(p);
   }
  }
  console.log('Matching sample, four pages on Letter and A4, separate keys and independent print controls passed.');
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async selector=>{await p.click(selector);return p.evaluate(()=>window.lastUtterance)};
  await p.goto(url('Students/Math-decision.html'));
  const speech='#problem-1 .practice-title .listen';
  const read=await listen(speech);assert.match(read,/A\. Yes.*B\. No/);
  assert.ok(read.indexOf('A. Yes')<read.indexOf('Start at 64'));
  assert.doesNotMatch(read,/seventy.nine|79|25 plus 14/);
  await inspect(p);
  const checkBefore=async (id,target)=>{
   const values=await p.evaluate(id=>{
    const d=document.getElementById(id),r=[d.open];
    window.dispatchEvent(new Event('beforeprint'));r.push(d.open);
    window.dispatchEvent(new Event('afterprint'));return r.concat(d.open);
   },id);
   assert.deepEqual(values,[false,target,false]);
  };
  const {file,setup}=await download('ask');
  await p.goto(dataURL(file));
  await checkBefore('aid-prompts-1',false);
  assert.doesNotMatch(await listen(speech),/A\. Yes|B\. No/);
  await p.click('#aid-prompts-1 summary');
  await p.focus('#step-1-1');await p.keyboard.press('Space');await p.keyboard.press('ArrowRight');
  const radio=p.locator('#problem-1 .step-picks input:checked');
  assert.equal(await radio.inputValue(),'No');
  assert.match(await p.locator('#list button').first().innerText(),/Steps started.*No final answer/);
  await p.click('#problem-1 .clear-step');
  assert.equal(await radio.count(),0);assert.equal(await p.evaluate(()=>document.activeElement.id),'step-1-1');
  assert.match(await p.locator('#list button').first().innerText(),/Blank/);
  await p.keyboard.press('ArrowRight');assert.equal(await radio.inputValue(),'No');
  await p.click('#display');await p.selectOption('#theme','dark');await p.selectOption('#size','xl');
  await p.check('#spaced');await inspect(p);
  await p.click('#aid-prompts-1 summary');await checkBefore('aid-prompts-1',true);
  await p.click('#problem-1 .stepper .primary');await p.fill('#answer-2','80');
  const work=await save(p,'header .save');await p.goto(dataURL(work));
  await p.click('#problem-2 [data-move="0"]');await p.click('#aid-prompts-1 summary');
  assert.equal(await radio.inputValue(),'No');assert.equal(await p.inputValue('#answer-2'),'80');
  await open(work);await t.selectOption('#return-show','partial');
  const row=t.locator('.return-item:visible');assert.equal(await row.count(),1);
  assert.match(await row.innerText(),/No final answer/);assert.match(await row.innerText(),/Student · No/);
  assert.match(await row.innerText(),/Key · No/);await inspect(t);
  await click('Clear selection');await click('Select shown');await t.selectOption('#retry-mode','guided');
  await click('Create follow-up');
  assert.ok(await t.evaluate(()=>current.cards.length===1&&current.cards[0].decision));
  await p.goto(dataURL((await download()).file));
  assert.equal(await radio.count(),0);assert.equal(await p.inputValue('#answer-1'),'');
  console.log('Keyboard, read-aloud stand-in, optional step printing, clear, save, reopen, partial review and clean guided retry passed.');

  t.once('dialog',d=>d.accept());
  await load(setup);
  await t.waitForFunction(()=>current.cards.length===8);
  await click('Edit problem 3');
  assert.equal(await t.inputValue('#prompt-type'),'decision');
  await t.selectOption('#prompt-type','custom');
  assert.equal(await t.inputValue('#prompt-format-1'),'yes');
  assert.equal(await t.inputValue('#prompt-expected-1'),'Yes');
  assert.ok(await t.isDisabled('#row-hold'));
  await t.selectOption('#prompt-format-1','custom');
  assert.equal(await t.inputValue('#prompt-list-1'),'Yes\nNo');
  await t.fill('#prompt-list-1','Yes\nyes');
  assert.ok(await t.isDisabled('#apply-row'));assert.match(await t.innerText('#draft-error'),/different choices/);
  await t.fill('#prompt-q-1','What do you do with 15 loose ones?');
  await t.fill('#prompt-list-1','Leave them loose\nMake one ten\nMake two tens');
  assert.equal(await t.inputValue('#prompt-expected-1'),'');
  await t.selectOption('#prompt-expected-1','Make one ten');
  await t.fill('#prompt-q-2','How many ones stay loose?');
  await t.fill('#prompt-key-2','5 · PRIVATE STEP');
  await t.selectOption('#row-count','3');
  await inspect(t);
  await click('Save problem');
  assert.deepEqual(await t.evaluate(()=>current.cards[2].prompts.map(x=>x.answer)),['Make one ten','5 · PRIVATE STEP']);
  const mixed=await download();
  assert.doesNotMatch(mixed.file.buffer.toString(),/PRIVATE STEP/);
  await p.goto(dataURL(mixed.file));
  await p.selectOption('#part-menu','2');await p.click('#part-go');
  await p.locator('#problem-3 .step-picks input').nth(1).check();
  await p.fill('#step-3-2','5');
  await p.locator('#answer-3 input').last().check();await inspect(p);
  await p.click('#problem-3 .clear-step');assert.equal(await p.locator('#answer-3 input:checked').count(),1);
  await p.locator('#problem-3 .step-picks input').first().check();
  await p.click('#problem-3 .clear-pick');assert.equal(await p.locator('#problem-3 .step-picks input:checked').count(),1);
  await p.locator('#answer-3 input').last().check();
  const result=await save(p,'header .save');await p.goto(dataURL(result));
  assert.equal(await p.locator('#problem-3 .step-picks input:checked').inputValue(),'Leave them loose');
  assert.equal(await p.locator('#answer-3 input:checked').inputValue(),'C');
  assert.equal(await p.inputValue('#step-3-2'),'5');
  await open(result);await t.selectOption('#return-show','partial');
  assert.equal(await row.count(),1);
  const summary=await row.innerText();
  for(const phrase of ['Student · Leave them loose','Key · Make one ten','Student · 5','Key · 5 · PRIVATE STEP'])assert.ok(summary.includes(phrase),phrase);
  await t.click('#close-return');
  console.log('Choice editing, validation, separate typed and final responses, teacher privacy and round trip passed.');
  await t.goto(url('Worksheets.html'));await t.reload();
  await t.click('#open-lesson');await t.selectOption('#lesson-skill','regroupSubtract');
  if(!await t.isVisible('#lesson-prompts'))await t.click('#lesson-guided summary');
  await t.selectOption('#lesson-prompts','decision');await inspect(t);
  await t.click('#lesson-apply');
  assert.ok(await t.evaluate(()=>current.cards[0].decision&&current.cards[0].tip==='Compare the ones first.'&&!current.cards[2].decision));
  await click('Edit several');await t.selectOption('#batch-filter','turn');await t.click('#batch-all');
  await t.selectOption('#batch-action','adjust');await t.selectOption('#batch-steps','decision');
  await t.click('#batch-apply');assert.ok(await t.evaluate(()=>current.cards[2].decision));
  await t.click('#undo');assert.ok(await t.evaluate(()=>!current.cards[2].decision));
  console.log('Planner, multiple question edits and Undo passed.');
  await t.setViewportSize({width:686,height:970});await t.emulateMedia({media:'print'});
  const stats=await t.evaluate(()=>{
   const word=n=>'W'.repeat(n),item=[0,0,0,true,{
    id:'written',question:word(110),tip:word(58),mat:'blocks',blockStart:98,reason:word(96),step:'together',
    section:{title:word(42),directions:word(88)},room:{kind:'grid',rows:8},multiple:true,
    options:[1,2,3,4].map(n=>word(35)+n),correct:[0,1,2,3],prompts:[1,2].map(()=>({q:word(56),answer:word(19)+'1',options:[1,2,3,4].map(n=>word(19)+n)}))
   }];
   const plan=sheets.plan({...sheets.base('parts'),items:[item],size:'large',count:1,support:'plain',title:word(42),directions:word(88)});
   fitPrint([plan]);el('paper').innerHTML=SheetView.pages(plan)+SheetView.pages(plan,true);
   const pages=Array.from(el('paper').querySelectorAll('.ws-page'));
   return [pages.length,pages.every(pg=>pg.offsetHeight<959&&pg.scrollWidth<=687),el('paper').querySelector('.ws-notes').rows];
  });
  assert.deepEqual(stats,[4,true,8]);
  for(const fmt of ['Letter','A4'])assert.equal((await printed(t,fmt)).pages,4);
  const ctx2=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:720}});
  const plain=await ctx2.newPage();await plain.goto(url('Students/Math-decision.html'));
  await plain.locator('#problem-2 .step-picks input').first().check();
  await plain.fill('#answer-2','80');await fit(plain);
  assert.equal(await plain.locator('#problem-2 .step-picks input:checked').inputValue(),'Yes');
  await ctx2.close();
  console.log('Continued pages, script-free digital and '+audits+' accessibility checks passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
