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
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/jumps');
   const prior=await save(p,'#save');
   assert.equal(JSON.parse(prior.buffer).version,'alloflow-math-worksheet/9');
   await load(prior);await t.waitForFunction(()=>current.cards[0].jumps);
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await p.goto(url('Students/Math-jumps.html',process.argv[3]));
   await p.selectOption('#problem-1 .jump-size','4');await p.click('#problem-1 [data-jump=right]');
   await open(await save(p,'header .save'));assert.match(await t.innerText('#return-list'),/move 4 right to 10/);
   await t.click('#close-return');await t.reload();
   console.log('Edition 21 jump setup and work matched and replayed.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};
  const field=p.locator('#problem-1 .strip-board'),act=k=>field.locator('[data-strip="'+k+'"]');
  const state=()=>field.locator('.strip-state').inputValue(),status=()=>field.locator('.strip-status').innerText();
  const inspect=async q=>{
   await fit(q);
   assert.deepEqual(await q.evaluate(()=>Array.from(document.querySelectorAll('.strip-board,.strip-status,.strip-inputs,.strip-keys,.strip-picture,.strip-example,.mat,.return-pair,.strip-settings,.question'))
    .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth])),[]);
   await audit(q);
  };
  await t.selectOption('#preset','strips');
  assert.equal(await t.locator('#preview .ws-strips.ws-mat').count(),2);
  assert.equal(await t.locator('#preview .ws-page').count(),2);
  const code=await t.evaluate(()=>current.code);
  for(const file of ['Students/Math-strips-print.html','StripKey.html']){
   const key=file==='StripKey.html';
   await p.goto(url(file));await fit(p);
   assert.equal(await p.locator('script').count(),0);
   assert.equal(await p.locator('.ws-page').count(),2);
   assert.equal(await p.locator('.ws-strips svg').count(),key?6:3);
   for(const format of ['A4','Letter']){
    const {pages,words}=await printed(p,format);assert.equal(pages,2);
    if(words){
     assert(words.includes(code));assert(words.includes('Exitcheck'));assert(words.includes('Together'));
     assert.equal(words.includes('TEACHERKEY'),key);assert.equal(words.includes('Ifstuck'),key);
    }
   }
  }
  await p.goto(url('Students/Math-strips.html'));await inspect(p);
  assert.equal(await p.getAttribute('body','data-code'),code);
  const demo=p.locator('.example'),next=()=>demo.locator('[data-demo=next]').press('Enter');
  assert.equal(await p.locator('.strip-board').count(),2);assert.equal(await p.locator('#problem-3 .mat').count(),0);
  assert.match(await listen('.example'),/1 third equals how many sixths/);
  assert.doesNotMatch(await listen('.example'),/2 sixths|lengths match/);
  await next();await next();assert.match(await listen('.example'),/6 smaller parts/);
  assert(!await demo.locator('.place-result').isVisible());
  await next();assert.match(await listen('.example'),/2 sixths/);assert(await demo.locator('.place-result').isVisible());
  await next();assert(!await demo.locator('.place-result').isVisible());
  assert.match(await listen('#problem-1'),/3 fourths equals how many eighths/);
  assert.equal(await state(),'');await p.selectOption('#strip-1-B','0');assert.equal(await state(),'[0,0]');
  assert.match(await p.locator('#list button').first().innerText(),/Mat started/);
  await act('add').press('Space');assert.equal(await state(),'[0,1]');
  await act('remove').press('Enter');await act('remove').press('Enter');assert.match(await status(),/Only your striped/);
  await p.selectOption('#strip-1-B','6');await act('edges').click();assert.match(await status(),/same point/);
  await act('undo').click();assert.equal(await state(),'[0,0]');
  await act('redo').click();assert.equal(await state(),'[0,6]');
  await act('clear').click();assert.equal(await state(),'');await act('undo').click();
  assert.equal(await p.inputValue('#answer-1'),'');assert.match(await status(),/same point/);
  await p.fill('#answer-1','6');await p.check('#help-1');
  await p.goto(dataURL(await save(p,'header .save')));
  assert.equal(await state(),'[0,6]');assert.equal(await p.inputValue('#strip-1-B'),'6');
  assert.equal(await p.inputValue('#answer-1'),'6');assert.equal(await act('edges').getAttribute('aria-pressed'),'false');
  await open(await save(p,'header .save'));await t.selectOption('#return-show','usedMat');
  const item=t.locator('.return-item:visible');
  assert.equal(await item.count(),1);assert.match(await item.innerText(),/6 of 8 equal parts/);
  assert.match(await item.innerText(),/twice as many/);assert.equal(await item.locator('.return-plot svg').count(),2);
  await inspect(t);
  await click('Clear selection');await click('Select shown');await t.selectOption('#retry-mode','coach');await click('Create follow-up');
  assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>[c.step,!!c.strips])),[['together',true],['turn',false]]);
  const retry=await download();assert.doesNotMatch(retry.file.buffer.toString(),/value="\[0,6\]"|twice as many|PRIVATE/);
  await p.goto(dataURL(retry.file));assert.equal(await state(),'');
  console.log('Two-page key and practice, guided reveal, keyboard edits, deliberate zero, undo, file resume and teacher follow-up passed.');

  await t.reload();await t.selectOption('#preset','blank');
  await t.fill('#written-q','Shade an amount equal to two thirds using sixths.');await t.fill('#written-a','PRIVATE STRIP KEY');
  await t.click('#row-help summary');await t.selectOption('#row-mat','strips');
  await t.selectOption('#strip-set','thirds');await t.selectOption('#strip-A-given','2');
  await t.check('#strip-A-lock');await t.check('#strip-B-lock');
  assert(await t.locator('#apply-row').isDisabled());assert.match(await t.innerText('#draft-error'),/open/);
  await t.uncheck('#strip-B-lock');await t.selectOption('#strip-B-given','6');
  assert(await t.locator('#apply-row').isDisabled());await t.selectOption('#strip-B-given','0');
  assert(await t.locator('#apply-row').isEnabled());await inspect(t);
  await click('Create worksheet');await click('Edit problem 1');
  assert.equal(await t.inputValue('#strip-A-given'),'2');assert(await t.isChecked('#strip-A-lock'));
  await click('Save problem');const custom=await download('ask');assert.doesNotMatch(custom.file.buffer.toString(),/PRIVATE STRIP KEY/);
  await p.goto(dataURL(custom.file));assert.doesNotMatch(await listen('#problem-1'),/Strip A/);
  const aid=()=>p.click('#aid-mat-1 summary');await aid();assert.match(await listen('#problem-1'),/2 of 3 equal parts/);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');
  await p.check('#word-mode');await p.check('#spaced');
  await p.selectOption('#strip-1-B','6');await act('add').press('Enter');assert.match(await status(),/full/);
  await act('remove').click();await act('remove').click();await act('edges').click();await inspect(p);
  assert.match(await status(),/same point/);await aid();await p.goto(dataURL(await save(p,'header .save')));
  assert(!await field.isVisible());assert.equal(await state(),'[0,4]');
  const {words}=await printed(p,'Letter');
  if(words){assert.match(words,/StripB·4of6equalpartsshaded/);assert.doesNotMatch(words,/PRIVATE|Startover/)}
  assert(!await field.isVisible());await aid();await p.emulateMedia({forcedColors:'active'});await fit(p);
  await p.emulateMedia({forcedColors:'none'});const returned=await save(p,'header .save');
  await t.reload();await load(custom.setup);await t.waitForFunction(()=>current.cards[0].strips?.[0].given===2);
  await open(returned);assert.match(await t.innerText('#return-list'),/PRIVATE STRIP KEY/);
  assert.match(await t.innerText('#return-list'),/4 of 6 equal parts/);
  await t.selectOption('#retry-mode','alone');await click('Create follow-up');
  assert.equal(await t.locator('#preview .fraction-strip').count(),0);
  console.log('Custom strips, guided hint, fixed portions, extra large text, optional aid, closed-mat print and independent practice passed.');
  await t.reload();await t.click('#open-lesson');await t.selectOption('#lesson-skill','compareHalf');
  await t.selectOption('#lesson-level','1');await t.click('#lesson-limit-panel summary');
  await t.selectOption('#lesson-pattern-2','2');assert.match(await t.innerText('#lesson-available'),/6 distinct facts/);
  await t.click('#lesson-guided summary');await t.selectOption('#lesson-answers','3');
  assert(await t.locator('#lesson-answers option[value="4"]').isDisabled());
  await t.selectOption('#lesson-pattern-2','any');await t.selectOption('#lesson-pattern-1','one');await t.fill('#lesson-min-1','10');
  await inspect(t);await t.click('#lesson-apply');assert(await t.evaluate(()=>current.cards.every(c=>c.b===10)));
  const cmp=await download('ask');await p.goto(dataURL(cmp.file));
  await p.click('#display');await p.selectOption('#size','xl');await p.check('#spaced');
  await p.selectOption('#theme','contrast');await p.check('#word-mode');
  assert.match(await listen('#problem-1'),/less than, equal to, or greater than/);
  assert.equal(await p.locator('#problem-1 .picks input').count(),3);await inspect(p);
  await p.locator('#problem-1 .picks input').first().check();
  await p.uncheck('#single');assert.equal(await p.locator('#answer-3').getAttribute('inputmode'),null);
  await p.fill('#answer-3','less than');await open(await save(p,'header .save'));
  assert.match(await t.innerText('#return-list'),/less than/);await t.click('#close-return');
  await t.reload();await t.selectOption('#skill','makeWhole');await t.selectOption('#strip-mode','all');
  assert.equal(await t.locator('#preview .ws-mat.ws-strips').count(),4);
  await t.selectOption('#strip-mode','never');assert.equal(await t.locator('#preview .ws-mat.ws-strips').count(),0);
  await t.selectOption('#strip-mode','first');await t.selectOption('#prompt-mode','first');
  const last=await download();await p.goto(dataURL(last.file));
  await act('add').press('Space');assert.match(await status(),/1 added/);await inspect(p);
  const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:768},offline:true});
  await plain.goto(url('Students/Math-strips.html'));assert.equal(await plain.locator('.ws-strips svg:visible').count(),2);
  await plain.getByLabel('My shaded parts for problem 1').fill('6 of 8');await fit(plain);await plain.close();
  assert.deepEqual(errors,[]);
  console.log('Comparison limits, spoken and written symbols, optional help, complete a whole, script-free content and '+audits+' accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
