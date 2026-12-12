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
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3]));
   await p.selectOption('#preset','steps');
   const old=await save(p,'#save');
   assert.equal(JSON.parse(old.buffer).version,'alloflow-math-worksheet/5');
   await t.setInputFiles('#open-file',{...old,mimeType:'application/json'});
   await t.waitForFunction(()=>current.cards[0].step==='together');
   assert.equal(await t.inputValue('#prompt-mode'),'together');
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await p.goto(url('Students/Math-steps.html',process.argv[3]));
   await p.fill('#step-1-1','old response');await p.fill('#answer-1','14');
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-info'),/1 of 4 answered/);
   await t.keyboard.press('Escape');await t.reload();
   console.log('Loaded and reviewed the prior edition step worksheet and matching setup.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};

  await t.selectOption('#preset','counters');
  const code=await t.evaluate(()=>current.code);
  assert.equal(await t.inputValue('#skill'),'share');
  assert.equal(await t.inputValue('#counter-mode'),'together');
  assert.equal(await t.locator('#preview .ws-group-boxes span').count(),5);
  for(const file of ['Students/Math-counters-print.html','CounterKey.html']){
   await p.goto(url(file));await fit(p);
   assert((await p.innerText('.ws-band')).includes(code));
   assert.equal(await p.locator('.ws-group-boxes').count(),file==='CounterKey.html'?0:2);
   assert.equal((await p.innerText('main')).includes('3 groups of 4.'),file==='CounterKey.html');
   for(const format of ['Letter','A4']){
    const pdf=await p.pdf({format});assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
   }
  }
  await p.goto(url('Students/Math-counters.html'));await fit(p);await audit(p);
  const board=p.locator('#problem-1 .counter-board');
  const values=()=>board.locator('select').evaluateAll(xs=>xs.map(x=>+x.value));
  const control=name=>board.locator('[data-counter="'+name+'"]').first();
  const change=name=>control(name).click();
  const tally=()=>board.locator('.counter-tally').innerText();
  assert.equal(await p.getAttribute('body','data-code'),code);
  assert.match(await listen('#problem-1'),/Use 12 counters/);
  assert.equal(await p.locator('.counter-board').count(),2);
  assert.equal(await p.locator('#problem-3 .mat').count(),0);
  assert.deepEqual(await values(),[0,0,0]);
  await control('round').focus();await p.keyboard.press('Space');await p.keyboard.press('Enter');
  assert.deepEqual(await values(),[2,2,2]);
  await p.locator('#group-1-1').press('ArrowDown');await change('more');
  assert.deepEqual(await values(),[4,2,2]);assert.match(await tally(),/8 placed · 4 left/);
  await change('less');await change('undo');assert.deepEqual(await values(),[4,2,2]);
  await change('clear');assert.deepEqual(await values(),[0,0,0]);
  await change('less');assert.match(await tally(),/empty/);await change('undo');
  await p.selectOption('#group-1-3','11');assert.deepEqual(await values(),[4,2,2]);assert.match(await tally(),/too few/);
  await p.selectOption('#group-1-3','6');assert.deepEqual(await values(),[4,2,6]);
  await change('round');assert.match(await tally(),/0 left/);assert.deepEqual(await values(),[4,2,6]);
  assert.equal(await board.locator('.counter-dots i').count(),12);
  assert.equal(await p.innerText('#count'),'0 of 4 answered');assert.match(await p.innerText('#list'),/Mat started/);
  await p.focus('#problem-1 .skip');await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'answer-1');
  await p.uncheck('#single');await p.locator('#problem-2 [data-counter=round]').click();
  await p.locator('#problem-2 [data-counter=undo]').click();
  assert.deepEqual(await values(),[4,2,6]);await p.fill('#answer-2','5');
  assert.equal(await p.innerText('#count'),'1 of 4 answered');
  const restore=await save(p,'header .save');
  await p.goto(dataURL(restore));assert.deepEqual(await values(),[4,2,6]);
  assert.equal(await control('undo').getAttribute('aria-disabled'),'true');
  assert.equal(await board.locator('.counter-dots i').count(),12);
  await open(restore);await t.selectOption('#return-show','usedMat');
  assert.equal(await t.locator('.return-item:visible').count(),1);
  const row=t.locator('.return-item:visible');
  assert.match(await row.innerText(),/No final answer/);
  assert.match(await row.innerText(),/Move one counter from group 3 to group 2/);
  assert.equal(await row.locator('.return-group i').count(),12);
  assert.deepEqual(await row.locator('.return-group span:first-child').allTextContents(),['Group 1 · 4','Group 2 · 2','Group 3 · 6']);
  await fit(t);await audit(t);
  await click('Clear selection');await click('Select shown');await click('Create follow-up');
  assert.equal(await t.locator('#preview .ws-group-boxes').count(),1);
  await click('Digital HTML');const retry=await save(t,'#download-digital');await t.keyboard.press('Escape');
  assert.doesNotMatch(retry.buffer.toString(),/Move one counter from group 3|12 placed/);
  await p.goto(dataURL(retry));assert.deepEqual(await values(),[0,0,0]);
  console.log('Keyboard, counts, limits, undo and two paper sizes passed. Uneven work survived saving and private review. Retry started empty.');

  await t.reload();await t.selectOption('#preset','counters');
  await click('Review student work');await click('Review a paper copy');
  await t.locator('.return-item').nth(2).locator('input[type=checkbox]').check();
  await t.click('#retry-options summary');await t.selectOption('#retry-groups','counters');
  await t.selectOption('#retry-mode','alone');assert(await t.locator('#retry-groups').isDisabled());
  await t.selectOption('#retry-mode','coach');await fit(t);await click('Create follow-up');
  assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>[c.step,!!c.counters])),[['together',true],['turn',false]]);
  assert.equal(await t.evaluate(()=>current.cards[0].q),'8 ÷ 4 = □');
  await t.reload();await t.selectOption('#preset','blank');
  await t.fill('#written-q','Show thirteen beads on four strings. What do you notice?');
  await t.fill('#written-a','PRIVATE REMAINDER');await t.click('#row-help summary');
  await t.selectOption('#row-mat','counters');await t.selectOption('#counter-groups','4');
  await t.fill('#counter-stock','81');assert(await t.locator('#apply-row').isDisabled());
  assert.match(await t.innerText('#draft-error'),/1 to 80/);
  await t.fill('#counter-stock','13');assert.equal(await t.locator('#draft-mat .ws-group-boxes span').count(),4);
  await fit(t);await audit(t);await click('Create worksheet');
  await click('Edit problem 1');assert.equal(await t.inputValue('#counter-stock'),'13');
  assert.equal(await t.inputValue('#counter-groups'),'4');await click('Save problem');
  await click('Digital HTML');await t.selectOption('#digital-aids','ask');
  const setup=await save(t,'#backup-setup'),digital=await save(t,'#download-digital');
  assert.doesNotMatch(digital.buffer.toString(),/PRIVATE REMAINDER/);
  await t.keyboard.press('Escape');await p.goto(dataURL(digital));
  assert.doesNotMatch(await listen('#problem-1'),/Use 13 counters/);
  await p.click('#aid-mat-1 summary');assert.match(await listen('#problem-1'),/Use 13 counters/);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');
  await p.check('#spaced');await p.check('#word-mode');await p.selectOption('#group-1-1','10');
  await p.selectOption('#group-1-2','1');await change('round');
  assert.deepEqual(await values(),[10,1,0,0]);await fit(p);await audit(p);
  assert.equal(await board.locator('.counter-row').evaluateAll(rows=>rows.every(r=>r.scrollWidth<=r.clientWidth+1)),true);
  assert.doesNotMatch(await listen('#problem-1'),/11 placed|Group 2 has|PRIVATE/);
  await p.click('#aid-mat-1 summary');await p.goto(dataURL(await save(p,'header .save')));
  assert(await p.isHidden('#group-1-1'));assert.deepEqual(await values(),[10,1,0,0]);
  await p.evaluate(()=>window.addEventListener('beforeprint',()=>{
   window.printCounts=[document.querySelector('#aid-mat-1').open,...Array.from(document.querySelectorAll('.counter-row .on-paper'),n=>n.textContent)];
  }));
  assert((await p.pdf({format:'Letter'})).length>10000);
  assert.deepEqual(await p.evaluate(()=>window.printCounts),[true,'10','1','0','0']);assert(await p.isHidden('#group-1-1'));
  const work=await save(p,'header .save');
  await t.reload();await t.setInputFiles('#open-file',setup);
  await t.waitForFunction(()=>current.cards[0].counters?.stock===13);await open(work);
  assert.match(await t.innerText('#return-list'),/11 placed · 2 left/);
  assert.match(await t.innerText('#return-list'),/PRIVATE REMAINDER/);
  assert.match(await t.innerText('#return-list'),/each group represent/);
  await t.selectOption('#retry-mode','alone');await click('Create follow-up');
  assert.equal(await t.locator('#preview .ws-count-board').count(),0);
  console.log('Teacher-defined groups, invalid stock, optional tools, read aloud, 320 px extra-large text, closed mat print and setup reload passed.');
  await t.reload();await t.selectOption('#skill','groups');await t.selectOption('#counter-mode','first');
  assert.equal(await t.locator('#preview .ws-count-board').count(),1);
  await t.selectOption('#counter-mode','all');assert.equal(await t.locator('#preview .ws-count-board').count(),4);
  await click('Edit problem 1');if(!(await t.locator('#row-help').evaluate(x=>x.open)))await t.click('#row-help summary');
  await t.selectOption('#row-mat','none');await click('Save problem');
  assert.equal(await t.locator('#preview .ws-count-board').count(),3);
  await t.selectOption('#preset','counters');await click('Digital HTML');
  const groups=await save(t,'#download-digital');
  await p.goto(dataURL(groups));assert.equal(await board.getAttribute('data-stock'),'');
  await p.selectOption('#group-1-1','20');await change('more');assert.match(await tally(),/up to 20/);
  assert.equal(await board.locator('.counter-dots i').count(),20);
  await p.emulateMedia({forcedColors:'active'});await fit(p);
  await p.setViewportSize({width:1100,height:850});await fit(p);
  const positions=await board.locator('.counter-dots i').evaluateAll(xs=>xs.map(x=>[x.offsetLeft,x.offsetTop]));
  assert.equal(new Set(positions.map(pt=>pt[1])).size,2);
  assert.equal(new Set(positions.map(pt=>pt[0])).size,10);
  await change('clear');assert.match(await tally(),/^0 placed/);
  await change('round');assert.equal(await p.inputValue('#answer-1'),'');
  await p.emulateMedia({forcedColors:'none'});await audit(p);
  const plain=await ctx.newPage();await plain.goto(url('Students/Math-counters-print.html'));
  assert.equal(await plain.locator('script').count(),0);await plain.close();
  assert.deepEqual(errors,[]);
  console.log('Open multiplication, manual overrides, accessible controls, dot layout and print fallback passed offline. '+audits+' automated accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
