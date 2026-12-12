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
   await p.selectOption('#preset','pick');
   const old=await save(p,'#save');
   assert.equal(JSON.parse(old.buffer).version,'alloflow-math-worksheet/3');
   await t.setInputFiles('#open-file',{...old,mimeType:'application/json'});
   await t.waitForFunction(()=>current.s.digital?.aids==='ask');
   assert.equal(await t.inputValue('#choice-count'),'3');
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await p.goto(url('Students/Math-choices.html',process.argv[3]));
   await p.check('#answer-1 input[value=B]');
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-info'),/1 of 4 answered/);
   await t.keyboard.press('Escape');await t.reload();
   console.log('Loaded and reviewed the prior edition choice worksheet and matching setup.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};
  const steps=()=>t.evaluate(()=>current.cards.map(c=>c.step));
  const openPaper=async index=>{
   await click('Review student work');
   if(index!==undefined)await t.selectOption('#paper-version',String(index));
   await click('Review a paper copy');
  };
  await click('Sample sets');await fit(t);await audit(t);
  const samples=t.locator('#sample-list section');
  assert.equal(await samples.count(),27);
  for(const tile of await samples.all()){
   const code=await tile.locator('h3 span').innerText();
   const [page]=await Promise.all([ctx.waitForEvent('page'),tile.getByRole('link',{name:/Edit a copy/}).click()]);
   await page.waitForLoadState('load');
   assert.equal(await page.evaluate(()=>current.code),code);
   const output=await page.evaluate(()=>[
    DigitalSheet.file(current,SheetView,digitalAssets),SheetView.file(current,false,copyCSS),SheetView.file(current,true,copyCSS)
   ]);
   for(const [i,html] of output.entries()){
    const path=await tile.locator('a').nth(i+1).getAttribute('href');
    const stored=fs.readFileSync(new URL(url(path)),'utf8').replaceAll('\r\n','\n');
    assert.equal(html.replaceAll('\r\n','\n')===stored,true,'Sample mismatch for '+path);
   }
   await page.close();
  }
  await t.keyboard.press('Escape');
  console.log('All sample links opened matching editable setups and recreated their student and teacher files.');
  await t.selectOption('#review','groups');await t.selectOption('#copies','3');
  const before=await t.evaluate(()=>JSON.stringify(versions));
  const third=JSON.parse(before)[2];
  await openPaper(2);await fit(t);await audit(t);
  assert.equal(await t.evaluate(()=>document.activeElement.id),'return-name');
  assert((await t.innerText('#return-info')).includes('Version 3 · '+third.code));
  assert.equal(await t.locator('.return-response').count(),0);
  assert.equal(await t.innerText('#return-count'),'0 of 4 selected');
  assert.deepEqual(await t.locator('.return-question').allTextContents(),third.cards.map(c=>c.q));
  await click('Change copy');assert.equal(await t.inputValue('#paper-version'),'2');
  await click('Review a paper copy');
  await t.selectOption('#return-skill','bridge');await click('Select shown');
  assert.equal(await t.innerText('#return-count'),'3 of 4 selected');
  await t.selectOption('#return-skill','groups');assert.match(await t.innerText('#return-count'),/3 hidden/);
  await t.selectOption('#return-skill','bridge');await t.selectOption('#retry-mode','coach');
  await t.click('#retry-options summary');await t.selectOption('#retry-answers','2');
  await t.locator('.retry-hint summary').first().click();
  await t.locator('.retry-hint input').first().fill('Start from ten.');
  assert.match(await t.innerText('#retry-description'),/3 together and 3/);
  await fit(t);await click('Create follow-up');
  assert.deepEqual(await steps(),['together','together','together','turn','turn','turn']);
  const next=await t.evaluate(()=>current.cards);
  assert.deepEqual(next.slice(0,3).map(c=>c.q),third.cards.filter(c=>c.id==='bridge').map(c=>c.q));
  assert.equal(next[0].tip,'Start from ten.');
  assert.deepEqual(next.map(c=>c.options?.length||0),[2,2,2,0,0,0]);
  await click('Undo');assert.equal(await t.evaluate(()=>JSON.stringify(versions)),before);
  await t.reload();await t.fill('#count','13');await openPaper();await click('Select shown');
  await t.selectOption('#retry-mode','coach');assert(await t.isDisabled('#make-retry'));
  assert.match(await t.innerText('#retry-description'),/26 problems/);
  await t.locator('.return-item input[type=checkbox]').last().uncheck();assert(await t.isEnabled('#make-retry'));
  await t.keyboard.press('Escape');await t.reload();
  console.log('Paper matching, version 3, skill filters, cue, answer overrides, Undo and capacity checks passed.');
  await t.selectOption('#preset','coach');
  const code=await t.evaluate(()=>current.code);
  await click('Edit problem 3');assert.equal(await t.inputValue('#row-step'),'turn');
  await t.selectOption('#row-step','together');await click('Save problem');
  assert.equal((await steps())[2],'together');await click('Undo');assert.equal((await steps())[2],'turn');
  for(const file of ['Students/Math-guide-print.html','GuideKey.html']){
   await p.goto(url(file));await fit(p);
   assert((await p.innerText('.ws-band')).includes(code));
   assert.equal(await p.locator('.ws-step').count(),4);
   assert.equal(await p.locator('.ws-teach').count(),file==='GuideKey.html'?4:0);
   for(const format of ['Letter','A4']){
    const pdf=await p.pdf({format});
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
   }
  }
  await p.goto(url('Students/Math-guide.html'));await fit(p);await audit(p);
  assert.equal(await p.getAttribute('body','data-code'),code);
  assert.match(await listen('#problem-1'),/^Together.*plus.*Make ten/);
  await p.fill('#name','Fictional Learner');await p.check('#answer-1 input[value=B]');
  await p.check('#help-1');await p.click('#problem-1 .working summary');await p.fill('#steps-1','Private learner notes');
  await p.click('#problem-1 [data-move="1"]');await p.check('#answer-2 input[value=A]');
  await p.click('#problem-2 [data-move="2"]');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'title-3');
  assert.match(await listen('#problem-3'),/^Your turn.*plus/);
  assert.equal(await p.locator('#problem-3 .hint,#problem-3 .mat,#problem-3 .picks').count(),0);
  await p.fill('#answer-3','11');await p.click('#display');await p.selectOption('#size','xl');await p.check('#spaced');
  await p.selectOption('#theme','contrast');await fit(p);await audit(p);
  await p.goto(dataURL(await save(p,'header .save')));
  assert(await p.isVisible('#answer-3'));assert.equal(await p.inputValue('#answer-3'),'11');
  await open(await save(p,'header .save'));
  assert.equal(await t.innerText('#return-count'),'2 of 4 selected');
  assert.match(await t.innerText('#return-name'),/Fictional Learner/);
  await t.selectOption('#retry-mode','coach');await fit(t);await audit(t);
  await click('Create follow-up');await click('Digital HTML');
  const setup=await save(t,'#backup-setup'),newFile=await save(t,'#download-digital');
  for(const f of [setup,newFile])assert.doesNotMatch(f.buffer.toString(),/Fictional Learner|Private learner notes/);
  await p.goto(dataURL(newFile));assert.equal(await p.innerText('#count'),'0 of 4 answered');
  assert.equal(await p.locator('.practice-step').count(),4);
  const saved=await save(p,'header .save');
  await t.reload();await t.setInputFiles('#open-file',setup);await t.waitForFunction(()=>current.cards[2].step==='turn');
  await open(saved);assert.equal(await t.innerText('#return-count'),'4 of 4 selected');
  assert.deepEqual(errors,[]);
  console.log('Step edits, matching key, Letter/A4, offline speech stand-in, save and review, clean transfer and '+audits+' accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
