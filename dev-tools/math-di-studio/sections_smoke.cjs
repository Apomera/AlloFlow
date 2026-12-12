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
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/lesson');
   await p.click('#batch');await p.selectOption('#batch-filter','together');await p.click('#batch-all');
   await p.selectOption('#batch-action','hide');await p.click('#batch-apply');
   const prior=await save(p,'#save');
   assert.equal(JSON.parse(prior.buffer).version,'alloflow-math-worksheet/11');
   await load(prior);await t.waitForFunction(()=>current.cards[0].hideHelp);
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await p.click('#digital');const html=await save(p,'#download-digital');
   await p.goto(dataURL(html));await p.fill('#answer-1','24');
   await open(await save(p,'header .save'));assert.match(await t.innerText('#return-list'),/24/);
   await t.click('#close-return');console.log('Edition 23 hidden-help setup and saved work retained their code.');
  }
  const inspect=async page=>{
   await fit(page);
   assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('.part-view,.section-links,.part-note,.ws-section,.class-face,.return-item,.problem,.tools'))
    .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth])),[]);
   await audit(page);
  };
  await t.goto(url('Worksheets.html')+'#sample/sections');await t.reload();
  await t.waitForFunction(()=>current?.parts?.length===3);
  await inspect(t);const code=await t.evaluate(()=>current.code);
  const counts=async page=>page.locator('.ws-page:visible').evaluateAll(nodes=>nodes.map(n=>n.querySelectorAll('.ws-item').length));
  assert.deepEqual(await counts(t),[2,2,4]);
  for(const file of ['Students/Math-sections-print.html','SectionKey.html']){
   const key=file==='SectionKey.html';
   await p.goto(url(file));assert.equal(await p.locator('script').count(),0);await fit(p);
   assert.deepEqual(await counts(p),[2,2,4]);
   for(const format of ['Letter','A4']){
    const {pages,words}=await printed(p,format);
    assert.equal(pages,3);
    if(!words)continue;
    assert.ok(words.includes(code));assert.match(words,/Findoneshare/);
    assert.match(words,/Whatismissing\?/);assert.equal(words.includes('35tiles'),key);
   }
  }
  await t.click('#digital');assert.equal(await t.inputValue('#digital-scope'),'part');
  const before=await save(t,'#backup-setup');await t.selectOption('#digital-scope','one');
  const [demo]=await Promise.all([ctx.waitForEvent('page'),t.click('#try-digital')]);
  await demo.locator('#part-view').waitFor();
  assert.equal(await demo.inputValue('#part-view'),'one');assert.equal(await demo.locator('.problem:visible').count(),1);
  await demo.close();await t.selectOption('#digital-scope','part');
  const latest=await save(t,'#backup-setup'),copy=await save(t,'#download-digital');
  assert.deepEqual(JSON.parse(before.buffer),JSON.parse(latest.buffer));
  assert.ok(!copy.buffer.toString().includes('35 tiles'));
  await t.keyboard.press('Escape');
  console.log('Matching print files and private keys on Letter and A4, three sections, opening mode and in-app preview passed.');
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};
  await p.goto(dataURL(copy));await inspect(p);
  const visible=()=>p.locator('.problem:visible').evaluateAll(nodes=>nodes.map(n=>Number(n.id.slice(8))));
  const focus=async name=>assert.equal(await p.evaluate(()=>document.activeElement.id),name);
  assert.deepEqual(await visible(),[1,2]);
  assert.match(await listen('#problem-1'),/Find the total.*Find how many trays/);
  assert.doesNotMatch(await listen('#problem-1'),/12 tiles/);
  await p.fill('#answer-1','12');await p.fill('#step-1-1','3');await p.fill('#step-1-2','8');
  await p.focus('#problem-2 .part-nav .primary');await p.keyboard.press('Enter');
  await focus('title-3');assert.deepEqual(await visible(),[3,4]);
  await p.selectOption('#part-view','one');await p.click('#problem-3 .stepper .primary');
  await focus('title-4');assert.deepEqual(await visible(),[4]);
  await p.locator('#part-note-4').waitFor({state:'visible'});
  await p.check('#help-4');await p.fill('#answer-4','2');await p.click('#display');await p.selectOption('#size','xl');
  await p.selectOption('#theme','dark');await p.check('#word-mode');await p.check('#spaced');await inspect(p);
  const saved=await save(p,'header .save');
  await p.goto(dataURL(saved));assert.deepEqual(await visible(),[4]);
  assert.equal(await p.inputValue('#part-menu'),'2');assert.equal(await p.inputValue('#part-view'),'one');
  assert.equal(await p.inputValue('#answer-1'),'12');assert.equal(await p.inputValue('#answer-4'),'2');assert.ok(await p.isChecked('#help-4'));
  await p.selectOption('#part-menu','4');await p.click('#part-go');await focus('title-5');
  await p.selectOption('#part-view','part');assert.deepEqual(await visible(),[5,6,7,8]);
  await p.fill('#answer-6','35');await p.click('#problem-8 .part-nav [data-review]');await focus('review-title');
  assert.deepEqual(await p.locator('#list h3').allTextContents(),['Find the total','Find one share','What is missing?']);
  await p.locator('#list button').nth(1).click();await focus('title-2');assert.deepEqual(await visible(),[1,2]);
  await p.selectOption('#part-view','all');assert.equal((await visible()).length,8);
  const returned=await save(p,'header .save');await t.reload();await load(latest);
  await t.waitForFunction(()=>current?.parts?.length===3);
  await open(returned);assert.match(await t.innerText('#return-list'),/35/);
  await t.click('#return-clear');await t.selectOption('#return-part','2');await t.click('#return-all');
  assert.equal(await t.locator('.return-item:visible').count(),2);assert.match(await t.innerText('#return-count'),/2 of 8 selected/);
  await inspect(t);await t.click('#teach-selected');await t.locator('#teach-preview .class-section').waitFor();
  assert.match(await t.innerText('#teach-preview'),/Find one share/);
  assert.doesNotMatch(await t.innerText('#teach-preview'),/18 ÷ 3 = 6|\b6 tiles|\b2 tiles/);
  await inspect(t);await t.click('#teach-close');await t.selectOption('#retry-mode','guided');await click('Create follow-up');
  assert.ok(await t.evaluate(()=>current.cards.length===2&&!current.parts&&!current.s.digital?.bySection));
  console.log('Keyboard navigation, speech stand-in, extra-large view, resume, section review, selected teaching and clean follow-up passed.');
  await t.goto(url('Worksheets.html')+'#sample/lesson');await t.reload();
  await t.click('#page-options summary');await t.click('#edit-sections');
  await t.click('#batch-all');await t.selectOption('#batch-section','labels');
  await t.selectOption('#batch-page','each');await inspect(t);await t.click('#batch-apply');
  assert.deepEqual(await counts(t),[2,2,1,1]);
  const stage=await t.evaluate(()=>current.code);
  await t.click('#arrange');await t.uncheck('#order-list li:nth-child(5) input');await inspect(t);
  await t.click('#apply-order');assert.equal(await t.evaluate(()=>current.code),stage);
  assert.ok(await t.evaluate(()=>!current.cards[4].pageBefore));
  await t.click('#undo');assert.deepEqual(await counts(t),[2,2,1,1]);
  await t.click('#batch');await t.selectOption('#batch-filter','part/0');await t.click('#batch-all');
  await t.selectOption('#batch-action','sections');await t.fill('#batch-directions','Say 3 × 4 in words.');
  assert.ok(await t.isDisabled('#batch-apply'));await t.fill('#batch-heading','Compare <groups> & "shares"');
  await t.click('#batch-apply');assert.ok(await t.evaluate(()=>current.parts[0].title.includes('<groups>')));
  await t.click('#preview .edit-row');await t.fill('#row-section-title','Model together');await t.click('#apply-row');
  assert.equal(await t.evaluate(()=>current.parts.length),5);await t.click('#undo');
  const updated=await download();
  await p.goto(dataURL(updated.file));assert.equal(await p.locator('groups').count(),0);
  assert.match(await p.innerText('#part-note-1'),/Compare <groups> & "shares"/);
  await p.click('#display');await p.check('#word-mode');assert.match(await p.innerText('#part-note-1'),/3 times 4|3 multiplied by 4/);
  const silent=await browser.newContext({javaScriptEnabled:false,offline:true,viewport:{width:320,height:740}});
  const plain=await silent.newPage();await plain.goto(url('Students/Math-sections.html'));
  assert.equal(await plain.locator('.part-note:visible').count(),3);assert.equal(await plain.locator('.problem:visible').count(),8);
  assert.equal(await plain.locator('.part-nav:visible').count(),0);await silent.close();
  assert.deepEqual(errors,[]);
  console.log('Label groups, manual breaks, editing, escaped text, math in words, no-script fallback and '+audits+' accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
