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
   await p.selectOption('#preset','coach');
   const old=await save(p,'#save');
   assert.equal(JSON.parse(old.buffer).version,'alloflow-math-worksheet/4');
   await t.setInputFiles('#open-file',{...old,mimeType:'application/json'});
   await t.waitForFunction(()=>current.cards[0].step==='together');
   assert.equal(await t.inputValue('#choice-count'),'3');
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await p.goto(url('Students/Math-guide.html',process.argv[3]));
   await p.check('#answer-1 input[value=B]');
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-info'),/1 of 4 answered/);
   await t.keyboard.press('Escape');await t.reload();
   console.log('Loaded and reviewed the prior edition guided worksheet and matching setup.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};
  await t.selectOption('#preset','steps');
  const code=await t.evaluate(()=>current.code);
  assert.equal(await t.inputValue('#prompt-mode'),'together');
  assert.equal(await t.locator('#preview .ws-item .ws-prompts').count(),2);
  for(const file of ['Students/Math-steps-print.html','StepKey.html']){
   await p.goto(url(file));await fit(p);
   assert((await p.innerText('.ws-band')).includes(code));
   assert.equal(await p.locator('.ws-item .ws-prompts input').count(),file==='StepKey.html'?0:4);
   assert.equal(await p.locator('.ws-item .ws-solved strong').count(),file==='StepKey.html'?4:0);
   for(const format of ['Letter','A4']){
    const pdf=await p.pdf({format});assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
   }
  }
  await p.goto(url('Students/Math-steps.html'));await fit(p);await audit(p);
  assert.equal(await p.getAttribute('body','data-code'),code);
  assert.match(await listen('.example'),/Step 1.*Step 2/);
  assert.match(await listen('#problem-1'),/Step 1.*make ten.*Step 2/);
  await p.focus('#problem-1 .to-steps');await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'step-1-1');
  await p.keyboard.type('4');await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'step-1-2');
  await p.keyboard.type('4');
  assert.equal(await p.innerText('#count'),'0 of 4 answered');
  assert.match(await p.innerText('#list'),/Steps started/);
  await p.fill('#answer-1','14');assert.equal(await p.innerText('#count'),'1 of 4 answered');
  assert.doesNotMatch(await p.innerText('#list'),/Steps started/);
  console.log('Letter/A4 matching copies, worked example, keyboard skip, Tab order and final answer count passed.');
  await t.selectOption('#prompt-mode','all');assert.equal(await t.locator('#preview .ws-item .ws-prompts').count(),4);
  await t.selectOption('#prompt-mode','first');
  await click('Edit problem 1');await t.click('#row-prompts summary');await t.selectOption('#prompt-type','custom');
  assert(await t.isDisabled('#row-hold'));assert(await t.isChecked('#row-hold'));
  assert.equal(await t.inputValue('#prompt-key-1'),'4');
  await t.fill('#prompt-q-1','');assert(await t.isDisabled('#apply-row'));
  await t.fill('#prompt-q-1','Which numbers can you join?');await t.fill('#prompt-key-1','PRIVATE STEP VALUE');
  await t.fill('#prompt-key-2','');await t.fill('#prompt-q-2','How did you make ten?');
  await fit(t);await audit(t);await click('Save problem');
  await t.click('#key');assert.match(await t.innerText('#preview'),/PRIVATE STEP VALUE/);await t.click('#student');
  assert.doesNotMatch(await t.innerText('#preview'),/PRIVATE STEP VALUE/);
  await click('Digital HTML');await t.selectOption('#digital-aids','ask');
  const setup=await save(t,'#backup-setup'),digital=await save(t,'#download-digital');
  await t.click('#simple-format summary');const simple=await save(t,'#simple');await t.keyboard.press('Escape');
  for(const file of [simple,digital])assert.doesNotMatch(file.buffer.toString(),/PRIVATE STEP VALUE/);
  await p.goto(dataURL(simple));await p.fill('.ws-item .ws-prompts li:first-child input','Student response');await fit(p);
  await p.goto(dataURL(digital));
  assert.doesNotMatch(await listen('#problem-1'),/Which numbers/);
  await p.click('#aid-mat-1 summary');await p.focus('#problem-1 .to-steps');await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.closest('details').id),'aid-prompts-1');
  await p.keyboard.press('Enter');await p.waitForSelector('#step-1-1');
  await p.fill('#step-1-1','Work <b>only</b>');await p.fill('#step-1-2','First I moved four.');
  const heard=await listen('#problem-1');assert.match(heard,/Which numbers/);
  assert.doesNotMatch(heard,/PRIVATE|only|First I moved/);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');
  await p.check('#spaced');await p.check('#word-mode');await fit(p);await audit(p);
  await p.click('#aid-prompts-1 summary');assert.doesNotMatch(await listen('#problem-1'),/Which numbers/);
  await p.goto(dataURL(await save(p,'header .save')));
  assert(await p.isHidden('#step-1-1'));assert.equal(await p.inputValue('#step-1-2'),'First I moved four.');
  await p.evaluate(()=>window.addEventListener('beforeprint',()=>{window.promptsShown=document.querySelector('#aid-prompts-1').open}));
  assert((await p.pdf({format:'Letter'})).length>10000);
  assert(await p.evaluate(()=>window.promptsShown));assert(await p.isHidden('#step-1-1'));
  const saved=await save(p,'header .save');
  await t.reload();await t.setInputFiles('#open-file',setup);
  await t.waitForFunction(()=>current.cards[0].customPrompts);await open(saved);
  assert.match(await t.innerText('#return-info'),/0 of 4 answered/);
  await t.selectOption('#return-show','partial');assert.equal(await t.locator('.return-item:visible').count(),1);
  const first=t.locator('.return-item:visible');
  assert.match(await first.innerText(),/No final answer/);assert.match(await first.innerText(),/PRIVATE STEP VALUE/);
  assert.match(await first.innerText(),/Work <b>only<\/b>/);assert.equal(await first.locator('.return-step b').count(),0);
  await fit(t);await audit(t);
  await click('Clear selection');await click('Select shown');await t.selectOption('#retry-mode','alone');
  await click('Create follow-up');assert.equal(await t.locator('#preview .ws-prompts').count(),0);
  await click('Digital HTML');
  for(const file of [await save(t,'#backup-setup'),await save(t,'#download-digital')]){
   assert.doesNotMatch(file.buffer.toString(),/PRIVATE STEP VALUE|Which numbers can you join|First I moved four/);
  }
  await t.keyboard.press('Escape');await click('Review student work');await click('Review a paper copy');
  await click('Select shown');await t.click('#retry-options summary');await t.selectOption('#retry-prompts','add');
  await t.selectOption('#retry-mode','coach');await click('Create follow-up');
  assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>!!c.prompts)),[true,false]);
  assert.deepEqual(errors,[]);
  console.log('Authoring, speech stand-in, closed prompts, print, repeated save, review, private data isolation, retries and '+audits+' accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
