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
  const move=(name,host='#teach-panel')=>t.locator(host+' [data-teach="'+name+'"]').click();
  const here=name=>move(name,'#teach-here-panel');
  const confirmFit=async()=>{
   await fit(t);assert.deepEqual(await t.evaluate(()=>Array.from(document.querySelectorAll('.teach-body,.teach-left,.teach-right,#teach-end,#teach-here-slide,#teach-here-panel,.class-space,.class-face,.class-content'))
    .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth])),[]);
  };
  const project=async()=>{
   const [screen]=await Promise.all([ctx.waitForEvent('page'),t.click('#teach-project')]);
   await screen.locator('.class-blank').waitFor();
   assert.equal(await screen.evaluate(()=>window.opener),null);
   assert.equal(await screen.locator('script,input,form,details,template,textarea,button').count(),0);
   assert.equal(await screen.title(),'Class view · Math practice');
   assert.equal(await t.isDisabled('#teach-print'),true);assert.equal(await t.isDisabled('#teach-here'),true);
   return screen;
  };
  // Teach a different version from the default. Check the public and private
  // screens after each disclosure and after the return to independent work.
  await t.selectOption('#copies','3');
  await t.selectOption('#version','2');
  const before=await t.evaluate(()=>JSON.stringify(versions));
  const plan=await t.evaluate(()=>current);
  await t.click('#key');await click('Teach this sheet');
  assert.match(await t.innerText('#teach-code'),/Version 3/);assert.ok((await t.innerText('#teach-code')).includes(plan.code));
  assert.match(await t.innerText('#teach-preview'),/Worked example/);
  await confirmFit();await audit(t);
  await move('next');await t.locator('#teach-key summary').click();
  await t.click('[data-rating=guided]');
  assert.equal(await t.isChecked('#teach-repeat'),true);
  assert.match(await t.innerText('#teach-later'),/after two other/);
  assert.ok((await t.innerText('#teach-key')).includes(plan.cards[0].proof));
  await confirmFit();await audit(t);
  const q=await project();
  await q.setViewportSize({width:320,height:720});
  await move('pause');
  assert.equal(await q.innerText('.class-q [aria-hidden=true]'),plan.cards[0].q);
  assert.ok(!(await q.content()).includes(plan.cards[0].proof));
  await move('more');await move('more');
  assert.equal(await q.locator('.class-answer').count(),0);
  await move('more');assert.equal(await q.innerText('.class-answer'),await t.evaluate(()=>SheetMath.prompts(current.cards[0])[0].answer));
  await move('signal');assert.equal(await q.locator('.class-answer').count(),0);
  assert.equal(await q.innerText('.class-signal'),'Show your response');
  await q.evaluate(()=>{window.firstView=document.querySelector('.class-face')});
  await t.click('[data-rating=again]');await t.click('[data-rating=guided]');
  assert.equal(await q.evaluate(()=>window.firstView===document.querySelector('.class-face')),true);
  await move('model');
  assert.equal(await q.innerText('.class-proof'),plan.cards[0].proof);
  await move('words');await move('large');
  await fit(q);await audit(q);
  await move('together');assert.equal(await q.locator('.class-proof').count(),0);
  await move('pictures');assert.equal(await q.locator('svg').count(),0);
  await move('retry');assert.equal(await q.locator('.class-proof,.class-cue,svg').count(),0);
  await q.keyboard.press('Escape');assert.equal((await q.innerText('.class-space')).trim(),'Paused');
  await audit(q);
  await q.close();await t.waitForFunction(()=>!el('teach-here').disabled);
  await t.click('#teach-here');await here('pause');await here('model');await confirmFit();await audit(t);
  assert.equal(await t.locator('#teach-here-view #teach-key').count(),0);
  await t.keyboard.press('ArrowRight');assert.equal(await t.inputValue('#teach-jump'),'2');
  await t.keyboard.press('ArrowRight');await t.keyboard.press('ArrowRight');
  assert.match(await t.innerText('#teach-here-slide'),/Return to Problem 1/);
  await t.keyboard.press('Escape');
  assert.ok(await t.isVisible('#teach-here-return'));
  assert.match(await t.innerText('#teach-here-slide'),/Paused/);
  await t.click('#teach-here-return');await move('pause');
  assert.equal(await t.innerText('#teach-note-label'),'Later try');await t.click('[data-rating=ready]');
  await t.click('#teach-summary');
  assert.match(await t.innerText('#teach-list'),/First try · With help\s+Later try · Ready/);
  assert.equal(await t.innerText('#teach-total'),'1 of 4 selected');
  await confirmFit();await audit(t);
  await t.click('#teach-choose-none');assert.equal(await t.isDisabled('#teach-follow'),true);
  await t.click('#teach-choose-all');assert.match(await t.innerText('#teach-total'),/4 of 4/);
  await t.click('#teach-choose-marked');await t.click('#teach-follow');
  assert.equal(await t.isVisible('#return-dialog'),true);
  assert.equal(await t.innerText('#return-name'),'Paper or oral work');
  assert.ok((await t.innerText('#return-info')).includes(plan.code));
  assert.equal(await t.locator('.return-item:visible').count(),1);
  assert.equal(await t.locator('.return-item:visible .return-question').innerText(),plan.cards[0].q);
  assert.equal(await t.evaluate(()=>JSON.stringify(versions)),before);
  await t.click('#close-return');
  // Synthetic learner work never enters the projected DOM, even when opening
  // the teaching view from a review with selected rows and a custom retry hint.
  await t.reload();
  const sample=await t.evaluate(()=>{
   const custom={id:'written',question:'What is another way to make 15?',answer:'SECRET-KEY',reason:'PRIVATE-METHOD',
    mat:'blocks',blockStart:15,tip:'Use blocks to make two groups.',prompts:[{q:'How many ones?',answer:'PROTECTED-STEP'}]};
   const second={id:'written',question:'Which expressions show ten?',mat:'none',tip:'',reason:'PRIVATE-CHOICE',
    options:['3 + 7','5 + 5','12 + 1','<img onerror=alert(1)>'],correct:[0,1],multiple:true};
   const items=[custom,second].map(m=>[0,0,0,true,m]);
   return {...sheets.base('bridge'),support:'plain',count:2,title:'PRIVATE-TITLE',items};
  });
  await t.setInputFiles('#open-file',{name:'example.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});
  await t.waitForFunction(()=>current.title==='PRIVATE-TITLE');
  await t.click('#digital');const file=await save(t,'#download-digital');await t.keyboard.press('Escape');
  assert.doesNotMatch(file.buffer.toString(),/worksheetTeach|teach-project|SECRET-KEY|PROTECTED-STEP|PRIVATE-METHOD/);
  await p.goto(dataURL(file));await p.fill('#name','EXAMPLE-LEARNER');
  await p.fill('#answer-1','PRIVATE-REPLY');await p.check('#help-1');
  const returned=await save(p,'header .save');
  await open(returned);
  const first=t.locator('.return-item').first();
  assert.match(await first.innerText(),/PRIVATE-REPLY/);assert.match(await t.innerText('#return-name'),/EXAMPLE-LEARNER/);
  await first.locator('.retry-hint summary').click();await first.locator('.retry-hint input').fill('RETRY-ONLY');
  await t.click('#teach-selected');
  const forbidden=/EXAMPLE-LEARNER|PRIVATE-|SECRET-KEY|PROTECTED-STEP|RETRY-ONLY|Teacher cue|Teacher controls|teach-key/i;
  assert.doesNotMatch(await t.innerHTML('#teach-dialog'),/EXAMPLE-LEARNER|PRIVATE-REPLY|RETRY-ONLY/);
  assert.match(await t.innerHTML('#teach-key'),/SECRET-KEY/);
  assert.equal(await t.isVisible('#teach-panel [data-teach=model]'),false);
  const screen=await project();
  for(const action of ['pause','more','more','signal','more','more','next','retry','words']){
   await move(action);
   assert.doesNotMatch(await screen.content(),forbidden);
   assert.equal(await screen.locator('img,script,form,template,.class-proof,.class-answer').count(),0);
   assert.doesNotMatch(await t.innerHTML('#teach-preview'),forbidden);
  }
  assert.equal(await screen.locator('.class-options li').count(),4);
  assert.equal(await screen.innerText('.class-choice'),'Select all that apply');
  await t.click('#teach-project');await t.waitForFunction(()=>!el('teach-print').disabled);
  assert.equal(screen.isClosed(),true);
  await t.click('#teach-here');await here('pause');await confirmFit();
  assert.doesNotMatch(await t.innerHTML('#teach-here-view'),forbidden);
  await t.keyboard.press('Escape');await t.click('#teach-here-return');
  await t.selectOption('#teach-jump','0');await move('pause');
  await t.click('[data-rating=again]');await t.click('#teach-summary');
  await t.click('#teach-follow');
  assert.equal(await first.locator('.retry-hint input').inputValue(),'RETRY-ONLY');
  assert.match(await first.innerText(),/PRIVATE-REPLY/);
  await t.click('#make-retry');
  assert.equal(await t.evaluate(()=>current.cards.length),1);
  assert.equal(await t.evaluate(()=>current.cards[0].tip),'RETRY-ONLY');
  assert.doesNotMatch(await t.evaluate(()=>JSON.stringify(current)),/PRIVATE-REPLY|EXAMPLE-LEARNER/);
  // A blocked popup leaves the teaching controls usable. Preview and print
  // of the public display never include the private guide.
  await t.click('#key');await t.click('#teach-sheet');
  await t.evaluate(()=>{window.open=()=>null});
  await t.click('#teach-project');
  assert.match(await t.innerText('#teach-status'),/unavailable/);
  assert.equal(await t.isDisabled('#teach-here'),false);
  await t.evaluate(()=>{
   window.print=()=>{
    window.dispatchEvent(new Event('beforeprint'));
    window.printed=el('teach-paper').innerText;
    window.dispatchEvent(new Event('afterprint'));
   };
  });
  await t.emulateMedia({media:'print'});
  const printed=await t.evaluate(()=>{
   window.print();const data=window.printed;
   el('teach-print').click();return [data,window.printed];
  });
  assert.doesNotMatch(printed[0],forbidden);assert.match(printed[0],/What is another way/);
  assert.match(printed[1],/Teacher guide/i);assert.match(printed[1],/SECRET-KEY/);
  assert.doesNotMatch(printed[1],/PRIVATE-REPLY|EXAMPLE-LEARNER/);
  await t.emulateMedia({media:'screen'});await t.click('#teach-close');
  assert.equal(await t.locator('#teach-paper *,#teach-preview *,#teach-lines *,#teach-list *').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Three versions, two class modes, guided recheck, hidden authored keys, digital review, guide printing and '+audits+' axe scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
