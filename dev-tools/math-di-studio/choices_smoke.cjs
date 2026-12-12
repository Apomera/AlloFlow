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
  ctx.on('page',page=>{page.setDefaultTimeout(4800);page.on('pageerror',e=>errors.push(e.message))});
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const t=await ctx.newPage(),p=await ctx.newPage();
  const click=name=>t.getByRole('button',{name,exact:true}).click();
  const open=async file=>{
   await click('Review student work');await t.setInputFiles('#work-file',file);
   await t.waitForFunction(()=>!el('return-content').hidden||el('return-error').textContent);
   assert.equal(await t.innerText('#return-error'),'');
  };
  await t.goto(url('Worksheets.html'));
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3]));
   await p.selectOption('#preset','try');
   const old=await save(p,'#save');
   assert.equal(JSON.parse(old.buffer).version,'alloflow-math-worksheet/2');
   await t.setInputFiles('#open-file',{...old,mimeType:'application/json'});
   await t.waitForFunction(()=>current.s.digital?.aids==='ask');
   assert.equal(await t.inputValue('#choice-count'),'0');
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   console.log('Loaded the prior edition teacher setup with the same code.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};
  const counts=()=>t.evaluate(()=>current.cards.map(c=>c.options?.length||0));
  await t.selectOption('#preset','pick');await p.goto(url('Students/Math-choices.html'));
  assert.deepEqual(await counts(),[2,3,4,0]);
  assert.equal(await p.getAttribute('body','data-code'),await t.evaluate(()=>current.code));
  await p.check('#answer-1 input[value=B]');await open(await save(p,'header .save'));
  assert.match(await t.innerText('#return-info'),/1 of 4 answered/);await t.keyboard.press('Escape');
  for(const file of ['Students/Math-choices-print.html','ChoiceKey.html']){
   await p.goto(url(file));await fit(p);
   assert((await p.innerText('.ws-band')).includes(await t.evaluate(()=>current.code)));
   assert.equal(await p.locator('.ws-page').count(),1);
   if(file==='ChoiceKey.html'){
    const labels=await t.evaluate(()=>current.cards.map(c=>SheetView.keyAnswer(c)));
    assert.deepEqual(await p.locator('.ws-solution b').allTextContents(),labels);
   }else assert.equal(await p.locator('.ws-pick').count(),3);
   for(const format of ['Letter','A4']){
    const pdf=await p.pdf({format});
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
   }
  }
  await t.selectOption('#choice-count','4');assert.deepEqual(await counts(),[2,4,4,0]);
  await t.click('#apply-choices');assert.deepEqual(await counts(),[4,4,4,4]);
  assert.equal(await t.evaluate(()=>document.activeElement.id),'choice-count');
  await click('Undo');assert.deepEqual(await counts(),[2,4,4,0]);
  await click('Edit problem 2');await t.selectOption('#row-count','0');await click('Save problem');
  assert.deepEqual(await counts(),[2,0,4,0]);
  await t.selectOption('#preset','pick');
  await click('+ Add problem');await click('Free text');
  await t.fill('#written-q','Which fractions equal one half?');
  await t.selectOption('#written-mode','many');
  await t.fill('#written-reason','PRIVATE SOLUTION');
  await t.fill('#option-A','2/4');await t.fill('#option-B','1/4');await t.fill('#option-C','2/4');
  assert(await t.isDisabled('#apply-row'));assert.match(await t.innerText('#draft-error'),/different/);
  await t.fill('#option-C','3/6');assert(await t.isDisabled('#apply-row'));
  await t.check('#correct-A');await t.check('#correct-C');
  await t.click('#desk-view');assert(await t.isHidden('#draft-answer'));await t.click('#desk-key summary');
  assert.match(await t.innerText('#draft-answer'),/A · 2\/4 \/ C · 3\/6/);
  await fit(t);await audit(t);await click('Add to sheet');
  await click('Edit problem 5');assert(await t.isChecked('#correct-C'));
  await t.selectOption('#written-mode','one');assert(await t.isChecked('#correct-A'));
  await t.check('#correct-B');assert(!(await t.isChecked('#correct-A')));
  await t.keyboard.press('Escape');await t.click('#key');
  assert.match(await t.innerText('#preview'),/A · 2\/4 \/ C · 3\/6/);
  assert.match(await t.innerText('#preview'),/PRIVATE SOLUTION/);
  await t.click('#student');await fit(t);
  assert.equal(await t.locator('#preview .ws-pick').count(),4);
  for(const format of ['Letter','A4'])assert((await t.pdf({format})).length>10000);
  await click('Digital HTML');const setup=await save(t,'#backup-setup');
  const sheet=await save(t,'#download-digital');await t.click('#simple-format summary');
  const simple=await save(t,'#simple');await t.keyboard.press('Escape');
  for(const f of [simple,sheet])assert.doesNotMatch(f.buffer.toString(),/PRIVATE SOLUTION|"correct":/);
  await p.goto(dataURL(simple));await fit(p);
  assert.equal(await p.locator('script').count(),0);
  assert.equal(await p.locator('.ws-pick input[type=radio]').count(),9);
  await p.locator('.ws-pick input[type=checkbox]').first().check();
  console.log('Override, undo, authoring, validation, matching answers and print exports passed.');
  await p.goto(dataURL(sheet));await fit(p);await audit(p);
  const a='#answer-1 input[value=A]',b='#answer-1 input[value=B]';
  await p.focus(a);await p.keyboard.press('Space');assert(await p.isChecked(a));
  await p.keyboard.press('ArrowDown');assert(await p.isChecked(b));assert(!(await p.isChecked(a)));
  assert.equal(await p.innerText('#count'),'1 of 5 answered');
  await p.click('#answer-1 .clear-pick');
  assert.equal(await p.innerText('#count'),'0 of 5 answered');
  assert(await p.locator(a).evaluate(input=>input===document.activeElement));
  await p.keyboard.press('Space');
  await p.uncheck('#single');await p.fill('#answer-4','12');
  await p.focus('#answer-5 input[value=C]');await p.keyboard.press('Space');
  await p.check('#answer-5 input[value=B]');await p.check('#help-5');
  assert.match(await p.innerText('#count'),/3 of 5 answered/);
  const spoken=await listen('#problem-5');
  assert.match(spoken,/Select all that apply.*A\. 2 fourths.*B\. 1 fourth.*C\. 3 sixths/);
  assert.doesNotMatch(spoken,/PRIVATE/);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');
  await p.check('#word-mode');await p.check('#spaced');await fit(p);await audit(p);
  const first=await save(p,'header .save');await p.goto(dataURL(first));
  assert(await p.isChecked(a));assert(!(await p.isChecked(b)));
  assert.deepEqual(await p.locator('#answer-5 input:checked').evaluateAll(nodes=>nodes.map(x=>x.value)),['B','C']);
  await p.check(b);
  await p.click('#problem-5 .working summary');await p.fill('#steps-5','I drew equal parts.');
  const final=await save(p,'header .save');await p.goto(dataURL(final));
  assert(await p.isChecked(b));assert(!(await p.isChecked(a)));
  assert((await p.pdf({format:'Letter'})).length>10000);
  await t.reload();await t.setInputFiles('#open-file',setup);await t.waitForFunction(()=>current.cards.length===5);
  await open(final);await fit(t);await audit(t);
  const last=t.locator('.return-item').last();
  assert.equal(await last.locator('.return-response .return-value').textContent(),'B · 1/4\nC · 3/6');
  assert.match(await last.locator('.return-key').innerText(),/A · 2\/4 \/ C · 3\/6/);
  assert.match(await last.innerText(),/I drew equal parts/);
  await click('Create follow-up');await click('Digital HTML');
  await p.goto(dataURL(await save(t,'#download-digital')));
  assert.equal(await p.locator('.picks input:checked').count(),0);
  assert.equal(await p.locator('.picks input[type=checkbox]').count(),3);
  assert.doesNotMatch(await p.content(),/I drew equal parts|PRIVATE SOLUTION/);
  assert.deepEqual(errors,[]);
  console.log('Offline keyboard, speech stand-in, reflow, repeated saves, review, follow-up and '+audits+' accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
