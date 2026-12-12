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
   await p.selectOption('#preset','counters');
   const old=await save(p,'#save');
   assert.equal(JSON.parse(old.buffer).version,'alloflow-math-worksheet/6');
   await t.setInputFiles('#open-file',{...old,mimeType:'application/json'});
   await t.waitForFunction(()=>current.cards[0].step==='together');
   assert.equal(await t.inputValue('#counter-mode'),'together');
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await p.goto(url('Students/Math-counters.html',process.argv[3]));
   await p.selectOption('#group-1-1','2');await p.fill('#answer-1','4');
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-info'),/1 of 4 answered/);
   assert.match(await t.innerText('#return-list'),/2 placed/);
   await t.keyboard.press('Escape');await t.reload();
   await p.goto(url('Worksheets.html',process.argv[3]));
   await p.selectOption('#skill','unbundle');await p.selectOption('#level','0');
   await p.selectOption('#choice-count','3');
   const prior=await save(p,'#save');
   await t.setInputFiles('#open-file',{...prior,mimeType:'application/json'});
   await t.waitForFunction(()=>current.s.skill==='unbundle');assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await t.reload();
   console.log('Loaded and reviewed the prior edition counters worksheet and matching setup.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};

  await t.selectOption('#skill','unbundle');await t.selectOption('#preset','blocks');
  assert.equal(await t.inputValue('#block-mode'),'together');
  assert.equal(await t.locator('#preview .ws-place.ws-mat').count(),2);
  const code=await t.evaluate(()=>current.code);
  for(const file of ['Students/Math-blocks-print.html','BlockKey.html']){
   await p.goto(url(file));await fit(p);
   assert((await p.innerText('.ws-band')).includes(code));
   const isKey=file==='BlockKey.html';
   assert.equal(await p.locator('.ws-place-model').count(),isKey?3:1);
   assert.equal(await p.locator('.ws-place input').count(),isKey?0:8);
   if(!isKey){
    await p.getByLabel('Problem 1 · My step · Ones').fill('12');
    assert.equal(await p.locator('script').count(),0);
   }
   for(const format of ['Letter','A4']){
    const pdf=await p.pdf({format});assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
   }
  }
  await p.goto(url('Students/Math-blocks.html'));await fit(p);await audit(p);
  assert.equal(await p.getAttribute('body','data-code'),code);
  const board=p.locator('#problem-1 .place-board'),demo=p.locator('.example');
  const move=action=>board.locator('[data-place="'+action+'"]').click();
  const now=()=>board.locator('.place-now').inputValue();
  const status=()=>board.locator('.place-status').innerText();
  const next=()=>demo.locator('[data-demo=next]').click();
  assert.equal(await p.locator('.place-board').count(),2);
  assert.equal(await p.locator('#problem-3 .mat').count(),0);
  assert.equal(await now(),'');assert.equal(await board.locator('.rods i').count(),3);
  assert.equal(await board.locator('.units b').count(),2);
  assert.match(await listen('.example'),/2 tens and 5 ones/);
  assert.doesNotMatch(await listen('.example'),/18|15 ones/);
  await next();assert.match(await listen('.example'),/1 ten and 15 ones/);
  assert(!await demo.locator('.place-result').isVisible());
  await next();assert.match(await listen('.example'),/18/);assert(await demo.locator('.place-result').isVisible());
  await next();assert(!await demo.locator('.place-result').isVisible());
  await demo.locator('[data-demo=next]').press('Enter');await demo.locator('[data-demo=back]').press('Space');
  assert.match(await listen('.example'),/2 tens and 5 ones/);
  await move('bundle');assert.match(await status(),/need ten/);assert.equal(await now(),'');
  assert.equal(await p.innerText('#count'),'0 of 4 answered');
  await board.locator('[data-place=open]').press('Space');assert.equal(await now(),'2,12');
  assert.match(await status(),/Same amount/);assert.equal(await board.locator('.rods b').count(),20);
  assert.equal(await board.locator('.units b').count(),12);
  await move('keep');await move('bundle');assert.equal(await now(),'3,2');await move('undo');
  await move('take-one');await move('keep');await move('drop');await move('undo');await move('undo');
  assert.equal(await board.locator('.place-kept').inputValue(),'2,12');
  for(let i=0;i<4;i++)await board.locator('[data-place=take-one]').press('Enter');
  assert.equal(await now(),'2,7');assert.match(await status(),/5 less/);
  await move('reset');assert.equal(await now(),'');await move('undo');assert.equal(await now(),'2,7');
  assert.match(await p.innerText('#list'),/Step kept/);
  assert.equal(await p.inputValue('#answer-1'),'');assert.equal(await p.innerText('#count'),'0 of 4 answered');
  await p.focus('#problem-1 .skip');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'answer-1');
  await p.uncheck('#single');await p.locator('#problem-2 [data-place=take-one]').click();
  assert.match(await p.innerText('#problem-2 .place-status'),/Open a ten/);
  await p.fill('#answer-2','13');assert.equal(await p.innerText('#count'),'1 of 4 answered');
  await p.goto(dataURL(await save(p,'header .save')));
  assert.equal(await now(),'2,7');assert.equal(await board.locator('.place-kept').inputValue(),'2,12');
  assert.equal(await board.locator('[data-place=undo]').getAttribute('aria-disabled'),'true');
  const saved=await save(p,'header .save');
  await open(saved);await t.selectOption('#return-show','usedMat');
  assert.equal(await t.locator('.return-item:visible').count(),1);
  await t.selectOption('#return-show','keptBlock');
  const row=t.locator('.return-item:visible');
  assert.equal(await row.count(),1);assert.match(await row.innerText(),/No final answer/);
  assert.match(await row.innerText(),/My step · 2 tens and 12 ones/);
  assert.match(await row.innerText(),/Now · 2 tens and 7 ones/);
  assert.match(await row.innerText(),/How many did you take away/);
  await fit(t);await audit(t);
  await click('Clear selection');await click('Select shown');await t.click('#retry-options summary');
  await t.selectOption('#retry-blocks','blocks');await t.selectOption('#retry-mode','coach');
  await click('Create follow-up');
  assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>[c.step,!!c.blocks])),[['together',true],['turn',false]]);
  await click('Digital HTML');const retry=await save(t,'#download-digital');await t.keyboard.press('Escape');
  assert.doesNotMatch(retry.buffer.toString(),/How many did you take away|value="2,12"|value="2,7"/);
  await p.goto(dataURL(retry));assert.equal(await now(),'');
  console.log('Matched sample, print, keyboard, model reveal, speech, exchange, optional step, re-open and teacher review passed.');

  await t.reload();await t.selectOption('#preset','blank');
  await t.fill('#written-q','Show a way to make ninety nine.');
  await t.fill('#written-a','PRIVATE EXPLANATION');await t.click('#row-help summary');
  await t.selectOption('#row-mat','blocks');await t.fill('#block-start','-1');
  assert(await t.locator('#apply-row').isDisabled());
  await t.fill('#block-start','99');assert.equal(await t.locator('#draft .ws-place').count(),1);
  await fit(t);await audit(t);await click('Create worksheet');
  await click('Edit problem 1');assert.equal(await t.inputValue('#block-start'),'99');await click('Save problem');
  await click('Digital HTML');await t.selectOption('#digital-aids','ask');
  const setup=await save(t,'#backup-setup'),digital=await save(t,'#download-digital');
  assert.doesNotMatch(digital.buffer.toString(),/PRIVATE EXPLANATION/);
  await t.keyboard.press('Escape');await p.goto(dataURL(digital));
  assert.doesNotMatch(await listen('#problem-1'),/Start at 99/);
  await p.click('#aid-mat-1 summary');assert.match(await listen('#problem-1'),/Start at 99/);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');
  await p.check('#spaced');await p.check('#word-mode');await move('add-one');
  assert.match(await status(),/up to 99/);await move('open');await move('keep');
  assert.equal(await now(),'8,19');assert.equal(await board.locator('.units b').count(),19);
  await move('open');assert.equal(await now(),'8,19');await move('take-ten');await move('take-one');
  assert.equal(await now(),'7,18');await fit(p);await audit(p);
  assert(await board.locator('.place-art,.place-pairs,.place-controls').evaluateAll(xs=>xs.every(x=>x.scrollWidth<=x.clientWidth+1)));
  assert.doesNotMatch(await listen('#problem-1'),/7 tens|8 tens|PRIVATE/);
  await p.click('#aid-mat-1 summary');await p.goto(dataURL(await save(p,'header .save')));
  assert(!await board.isVisible());assert.equal(await now(),'7,18');
  await p.evaluate(()=>window.addEventListener('beforeprint',()=>{
   window.hadBlocks=document.querySelector('#aid-mat-1').open&&document.querySelector('.place-board').getBoundingClientRect().height>0;
  }));
  assert((await p.pdf({format:'Letter'})).length>10000);assert(await p.evaluate(()=>window.hadBlocks));
  assert(!await board.isVisible());await p.click('#aid-mat-1 summary');
  await p.emulateMedia({media:'print'});assert(await board.isVisible());
  assert.match(await board.innerText(),/8 tens and 19 ones/);assert.match(await board.innerText(),/7 tens and 18 ones/);
  await p.emulateMedia({media:'screen',forcedColors:'active'});await fit(p);
  await p.emulateMedia({forcedColors:'none'});
  const work=await save(p,'header .save');
  await t.reload();await t.setInputFiles('#open-file',setup);await t.waitForFunction(()=>current.cards[0].blocks?.start===99);
  await open(work);assert.match(await t.innerText('#return-list'),/PRIVATE EXPLANATION/);
  assert.match(await t.innerText('#return-list'),/8 tens and 19 ones/);
  await t.selectOption('#retry-mode','alone');await click('Create follow-up');
  assert.equal(await t.locator('#preview .ws-place').count(),0);
  console.log('Teacher-defined start, 99 limit, maximum loose ones, extra-large dark text, optional tools, print and independent retry passed.');
  await t.reload();await t.selectOption('#skill','trade');await t.selectOption('#block-mode','first');
  assert.equal(await t.locator('#preview .ws-place.ws-mat').count(),1);
  await t.selectOption('#block-mode','all');await t.selectOption('#prompt-mode','all');
  assert.equal(await t.locator('#preview .ws-place.ws-mat').count(),4);
  await click('Edit problem 1');if(!await t.locator('#row-help').evaluate(x=>x.open))await t.click('#row-help summary');
  await t.selectOption('#row-mat','none');await click('Save problem');
  assert.equal(await t.locator('#preview .ws-place.ws-mat').count(),3);
  await t.selectOption('#preset','blocks');await click('Digital HTML');await t.selectOption('#digital-aids','ask');
  const trade=await save(t,'#download-digital');await t.keyboard.press('Escape');await p.goto(dataURL(trade));
  assert.doesNotMatch(await listen('.example'),/32|12 ones/);
  await p.click('#aid-solution-0 summary');await next();assert.match(await listen('.example'),/12 ones/);
  await p.click('#aid-mat-1 summary');
  for(let i=0;i<6;i++)await move('add-one');
  assert.equal(await now(),'3,11');await move('keep');await move('bundle');
  assert.equal(await now(),'4,1');assert.match(await status(),/6 more/);
  await p.setViewportSize({width:1100,height:830});await fit(p);await audit(p);
  await open(await save(p,'header .save'));assert.match(await t.innerText('#return-list'),/Why is the amount the same/);
  const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:750},offline:true});
  await plain.goto(url('Students/Math-blocks.html'));assert.equal(await plain.locator('.ws-place input:visible').count(),8);
  await plain.getByLabel('Problem 1 · Now · Tens').fill('2');await fit(plain);await plain.close();
  assert.deepEqual(errors,[]);
  console.log('Addition, staged example, individual mat override and JavaScript-disabled fallback passed offline. '+audits+' automated accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
