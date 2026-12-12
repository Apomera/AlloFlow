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
   await p.goto(url('Students/Math-digital.html',process.argv[3]));
   await p.fill('#answer-1','0');await p.check('#help-2');
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-info'),/1 of 4 answered.*1 marked/);
   assert(await t.isHidden('#return-tools-opened'));
   await t.keyboard.press('Escape');
   console.log('Reviewed a saved Edition 12 worksheet in the new editor.');
  }
  await t.selectOption('#preset','try');
  await p.goto(url('Students/Math-try-first.html'));
  assert.equal(await p.locator('.problem:visible').count(),1);
  assert.equal(await p.locator('details[data-aid=hint]').count(),4);
  assert.equal(await p.locator('details[data-aid=mat]').count(),4);
  await p.fill('#answer-1','0');
  await open(await save(p,'header .save'));
  assert.match(await t.innerText('#return-info'),/1 of 4 answered/);
  await t.keyboard.press('Escape');await t.reload();
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};
  const toggle=async(id,show)=>{
   const summary=p.locator('#'+id+' summary');await summary.focus();await p.keyboard.press('Enter');
   await p.waitForFunction(([id,show])=>{const panel=document.getElementById(id);return panel.open===show&&(!show||panel.hasAttribute('data-opened'))},[id,show]);
  };
  const description=async()=>{
   const session=await ctx.newCDPSession(p),{nodes}=await session.send('Accessibility.getFullAXTree');
   await session.detach();
   return nodes.find(n=>n.role.value==='textbox'&&n.name.value==='Answer for problem 1').description.value;
  };
  await click('Digital HTML');await t.selectOption('#digital-aids','ask');
  await fit(t);await audit(t);
  assert.match(await t.innerText('#aid-info'),/1 problem/);
  const sheet=await save(t,'#download-digital'),setup=await save(t,'#backup-setup');
  await t.keyboard.press('Escape');
  await p.goto(dataURL(sheet));await fit(p);await audit(p);
  assert.equal(await p.locator('details.aid[open]').count(),0);
  assert.equal(await listen('.example'),'6 plus 9 equals missing number');
  assert.doesNotMatch(await description(),/Make ten first/);
  assert.doesNotMatch(await listen('#problem-1'),/Make ten first/);
  await toggle('aid-strategy-0',true);
  assert.match(await listen('.example'),/Make ten first/);assert.doesNotMatch(await listen('.example'),/equals 15/);
  await toggle('aid-solution-0',true);assert.match(await listen('.example'),/equals 15/);
  await toggle('aid-solution-0',false);
  await toggle('aid-hint-1',true);
  assert.match(await description(),/Make ten first/);assert.match(await listen('#problem-1'),/Make ten first/);
  await toggle('aid-mat-1',true);await p.check('#mark-1-6');
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');
  await p.check('#word-mode');await p.check('#spaced');await fit(p);await audit(p);
  await toggle('aid-mat-1',false);await toggle('aid-hint-1',false);
  assert.doesNotMatch(await description(),/Make ten first/);
  assert.doesNotMatch(await listen('#problem-1'),/Make ten first/);
  await p.fill('#answer-1','0');await p.check('#help-2');
  const first=await save(p,'header .save');
  await p.goto(dataURL(first));assert(await p.isChecked('#mark-1-6'));assert(await p.isHidden('#mark-1-6'));
  assert.equal(await p.locator('details.aid[open]').count(),1);
  assert.match(await listen('.example'),/Make ten first/);assert.doesNotMatch(await listen('.example'),/equals 15/);
  console.log('Keyboard disclosure, speech stand-in, accessible answer description, reflow and resume passed.');
  await p.evaluate(()=>window.addEventListener('beforeprint',()=>{
   window.printState=[document.querySelector('#aid-mat-1').open,document.querySelector('#mark-1-6').checked,document.querySelector('#aid-hint-1').open];
  }));
  const pdf=await p.pdf({format:'Letter'});assert(pdf.length>10000);
  assert.deepEqual(await p.evaluate(()=>window.printState),[true,true,false]);
  assert(await p.isHidden('#mark-1-6'));
  const result=await save(p,'header .save');
  await t.reload();await t.setInputFiles('#open-file',setup);
  await t.waitForFunction(()=>current.s.digital?.aids==='ask');
  await open(result);await fit(t);await audit(t);
  assert.match(await t.innerText('#return-tools-opened'),/1 problem.*strategy and solution/);
  assert.match(await t.locator('.return-item').first().innerText(),/Opened hint and work mat/);
  assert.equal(await t.innerText('#return-count'),'3 of 4 selected');
  await t.selectOption('#return-show','opened');
  assert.equal(await t.locator('.return-item:visible').count(),1);
  assert.match(await t.locator('.return-item:visible').innerText(),/Problem 1/);
  await click('Clear selection');await click('Select shown');
  await t.selectOption('#retry-mode','request');await click('Create follow-up');
  await click('Digital HTML');assert.equal(await t.inputValue('#digital-aids'),'ask');
  const retry=await save(t,'#download-digital');await p.goto(dataURL(retry));
  assert.equal(await p.locator('.problem').count(),1);assert.equal(await p.inputValue('#answer-1'),'');
  assert.equal(await p.locator('[data-opened]').count(),0);assert(await p.isHidden('#hint-1'));
  assert(!(await p.isChecked('#mark-1-6')));
  await t.keyboard.press('Escape');await click('Undo');await click('Digital HTML');
  await t.selectOption('#digital-aids','fade');assert.match(await t.innerText('#aid-info'),/3 problems/);
  const faded=await save(t,'#download-digital');await p.goto(dataURL(faded));
  assert(await p.isVisible('#hint-1'));assert(await p.isVisible('#problem-1 .mat'));
  assert(await p.isHidden('#hint-2'));await toggle('aid-hint-2',true);assert(await p.isVisible('#hint-2'));
  await t.keyboard.press('Escape');await open(await save(p,'header .save'));
  assert.match(await t.innerText('#return-tools-opened'),/1 problem/);
  await t.selectOption('#retry-mode','alone');await click('Create follow-up');
  await click('Digital HTML');
  const independent=await save(t,'#download-digital');await p.goto(dataURL(independent));
  assert.equal(await p.locator('.aid,.mat,.hint,.example').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Print, help versus tool use, filter, retries, fading, offline checks and '+audits+' accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
