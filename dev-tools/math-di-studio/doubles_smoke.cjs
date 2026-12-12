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
  const code=()=>t.evaluate(()=>current.code);
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/writing');await p.click('#digital');
   const setup=await save(p,'#backup-setup'),old=await p.evaluate(()=>current.code);
   assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/18');
   await p.goto(dataURL(await save(p,'#download-digital')));
   await p.fill('#answer-1','MATCH_PRIOR');
   await load(setup);await t.waitForFunction(c=>current.code===c,old);
   assert.equal(await t.locator('#preview .ws-compare').count(),0);
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/MATCH_PRIOR/);
   await t.click('#close-return');
   console.log('Edition 33 writing setup, original code and native return passed.');
  }
  await t.selectOption('#preset','doubles');
  const original=await code();
  assert.equal(await t.locator('#preview .paired-picture').count(),4);
  await t.click('#lesson-revise');
  assert.equal(await t.inputValue('#lesson-topic'),'doubles');assert.match(await t.innerText('#lesson-tools-name'),/Paired rows/);
  await t.click('#lesson-twin summary');await t.selectOption('#lesson-anchor','0');
  assert.match(await t.innerText('#lesson-model-card'),/0 \+ 0 = □[\s\S]*0 \+ 1 = □/);
  await t.selectOption('#lesson-sequence','1');await t.selectOption('#lesson-copies','6');await inspect(t);
  await t.click('#lesson-apply');assert.equal(await t.evaluate(()=>new Set(versions.map(v=>v.code)).size),6);
  await t.click('#undo');assert.equal(await code(),original);
  await t.click('#teach-sheet');await click('Next problem');await click('Next example');
  await click('Show hint');await click('Compare examples');
  const projection=t.locator('#teach-preview');
  assert.match(await projection.innerText(),/Which double/);assert.doesNotMatch(await projection.innerText(),/5 \+ 6 = 11|6 \+ 7 = 13/);
  await click('Model it');assert.equal(await projection.locator('.paired-picture [stroke-dasharray]').count(),1);
  await inspect(t);await t.click('#teach-close');
  for(const [src,key] of [['Students/Math-doubles-print.html',false],['DoublesKey.html',true]]){
   await p.goto(url(src));
   assert.equal(await p.locator('.ws-compare').count(),1);
   for(const format of ['Letter','A4']){
    const {words,pages}=await printed(p,format);assert.equal(pages,4);
    if(words){
     assert.ok(words.includes('Whichdoublecanyouusebothtimes?'));
     assert.equal(words.includes('6+7=13'),key);
    }
   }
  }
  console.log('Quick start, doubling zero, reversing the examples, six versions and Undo passed. Public comparison, closed solution, Letter and A4 passed.');
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async selector=>{await p.click(selector);return p.evaluate(()=>window.lastUtterance)};
  await p.goto(url('Students/Math-doubles.html'));
  await p.click('#problem-1 .stepper .primary');
  const speaker='#problem-2 .worked-demo .listen',q='#problem-2 ',board=q+'.pair-board ';
  assert.doesNotMatch(await listen(speaker),/extra|partner|equals 11/);
  await p.click('#aid-demo-start-2 summary');assert.match(await listen(speaker),/Which double/);
  await p.click('#aid-demo-solution-2 summary');
  assert.match(await listen(speaker),/put 5 in the top row/);
  await p.focus(q+'[data-demo=next]');await p.keyboard.press('Enter');
  const speech=await listen(speaker);
  assert.match(speech,/cover the extra dot/);assert.doesNotMatch(speech,/Uncover|equals 11/);
  await inspect(p);
  await p.click(q+'[data-demo=next]');
  assert.match(await listen(speaker),/5 plus 6 equals 11/);
  await p.click(q+'[data-demo=back]');
  const cells=p.locator(board+'input');
  assert.equal(await cells.count(),20);
  const space=i=>'#mark-2-'+i,press=key=>p.keyboard.press(key);
  const at=async i=>assert.equal(await p.evaluate(()=>document.activeElement.id),space(i).slice(1));
  await p.focus(space(4));await press('ArrowRight');await at(10);await press('ArrowDown');await at(15);
  await press('ArrowLeft');await at(9);await press('ArrowUp');await at(4);await press('Space');
  for(const j of [0,1,2,3,14,5,6,7,8,9,15,16])await cells.nth(j).check();
  const tally=()=>p.innerText(board+'.pair-status');
  assert.match(await tally(),/Top row 6. Bottom row 7. 5 pairs. 3 without a partner/);
  await p.click(board+'[data-pair=align]');assert.match(await tally(),/6 pairs. 1 without/);
  await p.click(board+'[data-pair=empty]');assert.equal(await p.locator(board+'input:checked').count(),0);
  for(const n of [6,5]){await p.click(board+'[data-pair=undo]');assert.ok((await tally()).includes(n+' pairs'))}
  assert.equal(await p.inputValue('#answer-2'),'');
  await p.locator(q+'.step-picks input').nth(1).check();await p.fill('#answer-2','13');
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');await p.check('#spaced');
  await inspect(p);
  await p.emulateMedia({forcedColors:'active'});await fit(p);
  assert.ok((await cells.nth(0).boundingBox()).width>=24);await p.emulateMedia({forcedColors:'none'});
  const work=await save(p,'header .save');
  await p.goto(dataURL(work));assert.match(await tally(),/5 pairs. 3 without/);
  assert.ok(await cells.nth(14).isChecked());assert.ok(!await cells.nth(10).isChecked());
  assert.equal(await p.getAttribute(board+'[data-pair=undo]','aria-disabled'),'true');
  assert.equal(await p.getAttribute(q+'.paired-example','data-example-step'),'1');
  assert.doesNotMatch(await listen(speaker),/equals 11/);
  await open(work);
  const item=t.locator('.return-item').nth(1);
  assert.match(await item.innerText(),/Student · One/);assert.match(await item.innerText(),/5 pairs. 3 without/);
  assert.match(await item.locator('.return-ask').textContent(),/slide/);
  assert.equal(await item.locator('.paired-picture [stroke-dasharray]').count(),3);await inspect(t);
  await t.click('#mark-toggle');assert.ok(await t.isVisible('#observation-2-1'));await t.click('#close-return');
  console.log('Speech stand-in, hidden result, arrow navigation, alignment, clearing, Undo, reloaded progress and exact private review passed.');
  await t.selectOption('#preset','blank');
  await t.fill('#written-q','Show five counters above and three below. How many more do you need below?');
  await t.fill('#written-a','PRIVATE_KEY');await t.click('#row-help summary');await t.selectOption('#row-mat','pairs');
  await click('Create worksheet');
  const {file,setup}=await download('ask');
  assert.equal(JSON.parse(setup.buffer).version,await t.evaluate(()=>sheets.base('bridge').version));
  assert.doesNotMatch(file.buffer.toString(),/PRIVATE_KEY/);
  await p.goto(dataURL(file));await p.click('#aid-mat-1 summary');
  assert.match(await p.innerText('.pair-instruction'),/Show your thinking/);await p.check('#mark-1-0');await inspect(p);
  await open(await save(p,'header .save'));
  assert.match(await t.locator('.return-ask').first().textContent(),/each row stand for/);
  await t.click('#close-return');
  const ctx2=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:710}});
  const plain=await ctx2.newPage();await plain.goto(url('Students/Math-doubles.html'));
  await plain.click('#aid-demo-solution-2 summary');assert.ok(await plain.isVisible(q+'.place-result'));
  await plain.check(space(12));assert.ok(await plain.isChecked(space(12)));await fit(plain);await ctx2.close();
  console.log('Teacher-written paired task, script-free use and '+audits+' automated accessibility checks passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
