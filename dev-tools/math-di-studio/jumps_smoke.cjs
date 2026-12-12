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
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/lesson');
   const prior=await save(p,'#save');
   assert.equal(JSON.parse(prior.buffer).version,'alloflow-math-worksheet/8');
   await load(prior);await t.waitForFunction(()=>current.s.skill==='groups'&&current.s.modelPair);
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   assert.equal(await t.inputValue('#jump-mode'),'off');
   await p.goto(url('Students/Math-lesson.html',process.argv[3]));await p.fill('#name','Practice');
   await open(await save(p,'header .save'));assert.match(await t.innerText('#return-name'),/Practice/);
   await t.click('#close-return');await t.reload();
   console.log('Edition 20 setup, limits, matching code and offline work accepted.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async area=>{await p.locator(area+' .listen').click();return p.evaluate(()=>window.lastUtterance)};
  const board=p.locator('#problem-1 .jump-board'),move=k=>board.locator('[data-jump="'+k+'"]');
  const now=()=>board.locator('.jump-state').inputValue(),status=()=>board.locator('.jump-status').innerText();
  const size=n=>board.locator('.jump-size').selectOption(String(n));
  const inspect=async()=>{
   await fit(p);
   assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll('.jump-board,.jump-bar,.jump-move,.jump-log,.jump-status,.jump-plot,.jump-example,.mat'))
    .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth])),[]);
   await audit(p);
  };
  await t.selectOption('#preset','jumps');
  assert.equal(await t.inputValue('#jump-mode'),'together');
  assert.equal(await t.locator('#preview .ws-jump.ws-mat').count(),2);
  const code=await t.evaluate(()=>current.code);
  for(const file of ['Students/Math-jumps-print.html','JumpKey.html']){
   await p.goto(url(file));await fit(p);
   assert((await p.innerText('.ws-band')).includes(code));
   assert.equal(await p.locator('.jump-line').count(),3);
   assert.equal(await p.locator('script').count(),0);
   for(const format of ['Letter','A4']){
    const pdf=await p.pdf({format});assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
   }
  }
  await p.goto(url('Students/Math-jumps.html'));await inspect();
  assert.equal(await p.getAttribute('body','data-code'),code);
  assert.equal(await p.locator('.jump-board').count(),2);
  assert.equal(await p.locator('#problem-3 .mat').count(),0);
  const example=p.locator('.example'),next=()=>example.locator('[data-demo=next]').click();
  assert.match(await listen('.example'),/Start at 6/);assert.doesNotMatch(await listen('.example'),/to 10|to 11/);
  await next();assert.match(await listen('.example'),/move 4 right to 10/);
  assert(!await example.locator('.place-result').isVisible());
  await next();assert.match(await listen('.example'),/move 1 right to 11/);
  assert(await example.locator('.place-result').isVisible());
  await next();assert(!await example.locator('.place-result').isVisible());
  await size(20);await move('right').press('Enter');assert.match(await status(),/past 20/);assert.equal(await now(),'');
  await size(4);await move('right').press('Space');assert.equal(await now(),'[6,10]');
  assert.match(await listen('#problem-1'),/Now at 10/);
  await size(2);await move('right').click();assert.equal(await now(),'[6,10,12]');
  assert.equal(await p.inputValue('#answer-1'),'');
  assert.match(await p.locator('#list button').first().innerText(),/Mat started.*No final/);
  await move('reset').click();assert.equal(await now(),'');await move('undo').click();assert.equal(await now(),'[6,10,12]');
  await move('undo').click();assert.equal(await now(),'[6,10]');await move('redo').click();
  await p.locator('#problem-1 .skip').first().press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'answer-1');
  await p.fill('#answer-1','12');await p.goto(dataURL(await save(p,'header .save')));
  assert.equal(await now(),'[6,10,12]');assert.equal(await board.locator('.jump-size').inputValue(),'2');
  await move('undo').click();await move('left').click();assert.equal(await move('redo').getAttribute('aria-disabled'),'true');
  await move('undo').click();await move('right').click();
  const saved=await save(p,'header .save');
  await open(saved);await t.selectOption('#return-show','usedMat');
  const row=t.locator('.return-item:visible');
  assert.equal(await row.count(),1);assert.match(await row.innerText(),/stopped at ten/);
  const caption=()=>row.locator('.return-jump-status').innerText();
  assert.match(await caption(),/Jump 2 of 2.*to 12/);
  await click('Start for problem 1');assert.match(await caption(),/Start at 6/);
  await click('Next jump for problem 1');assert.match(await caption(),/move 4 right to 10/);
  await click('End for problem 1');await click('Back one for problem 1');assert.match(await caption(),/to 10/);
  await row.locator('.return-mat summary').click();
  assert.equal(await row.locator('.return-mat ol li').count(),2);await fit(t);await audit(t);
  await click('Clear selection');await click('Select shown');await t.click('#retry-options summary');
  await t.selectOption('#retry-blocks','jumps');await t.selectOption('#retry-mode','coach');
  await click('Create follow-up');
  assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>[c.step,!!c.jumps])),[['together',true],['turn',false]]);
  await click('Digital HTML');const retry=await save(t,'#download-digital');await t.keyboard.press('Escape');
  assert.doesNotMatch(retry.buffer.toString(),/stopped at ten|\[6,10,12\]/);
  await p.goto(dataURL(retry));assert.equal(await now(),'');
  console.log('Worked example, speech, matched Letter and A4, keyboard movement, undo, resume, replay and clean follow-up passed.');

  await t.reload();await t.selectOption('#preset','blank');
  await t.fill('#written-q','Start at negative 4. Move 8 units to the right. Where are you now?');
  await t.fill('#written-a','PRIVATE ONLY');await t.click('#row-help summary');
  await t.selectOption('#row-mat','jumps');await t.selectOption('#jump-range','signed');
  await t.fill('#jump-by','3');assert(await t.locator('#apply-row').isDisabled());
  await t.fill('#jump-by','2');await t.fill('#jump-start','3');assert(await t.locator('#apply-row').isDisabled());
  await t.fill('#jump-start','');assert(await t.locator('#apply-row').isEnabled());
  assert.equal(await t.locator('#draft .jump-line').count(),1);
  await fit(t);await audit(t);await click('Create worksheet');
  await click('Edit problem 1');assert.equal(await t.inputValue('#jump-min'),'-10');assert.equal(await t.inputValue('#jump-by'),'2');
  await click('Save problem');await click('Digital HTML');await t.selectOption('#digital-aids','ask');
  const setup=await save(t,'#backup-setup'),custom=await save(t,'#download-digital');
  assert.doesNotMatch(custom.buffer.toString(),/PRIVATE ONLY/);await t.keyboard.press('Escape');
  await p.goto(dataURL(custom));assert.doesNotMatch(await listen('#problem-1'),/Choose a start/);
  const aid=()=>p.click('#aid-mat-1 summary');
  await aid();assert.match(await listen('#problem-1'),/Choose a start/);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');
  await p.check('#word-mode');await p.check('#spaced');
  await move('left').press('Space');assert.match(await status(),/starting/);
  await board.locator('.jump-start').selectOption('-4');await size(8);await move('right').click();
  assert.equal(await now(),'[-4,4]');assert.match(await status(),/Now at 4/);
  await size(2);await move('left').click();await board.locator('.jump-log summary').click();
  assert.match(await board.locator('.jump-log').innerText(),/From negative 4, move 8 right to 4/);await inspect();
  await aid();await p.goto(dataURL(await save(p,'header .save')));
  assert(!await board.isVisible());assert.equal(await now(),'[-4,4,2]');
  await p.evaluate(()=>window.addEventListener('beforeprint',()=>{
   const record=document.querySelector('.jump-record');
   window.printed=document.querySelector('#aid-mat-1').open&&record.textContent;
  }));
  const pdf=await p.pdf({format:'A4'});assert(pdf.length>10000);assert.match(await p.evaluate(()=>window.printed),/−4 → 4 → 2/);
  if(process.env.STUDIO_CHECK_PDF){
   const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
   const loading=getDocument({data:new Uint8Array(pdf),verbosity:0}),doc=await loading.promise;
   let contents='';
   for(let i=1;i<=doc.numPages;i++)contents+=(await(await doc.getPage(i)).getTextContent()).items.map(x=>x.str).join('');
   await loading.destroy();
   const text=contents.replace(/\s/g,'');
   assert.match(text,/Mypath·−4→4→2/);assert.doesNotMatch(text,/JumpSize|PRIVATEONLY|Startover/);
  }
  assert(!await board.isVisible());await aid();await move('undo').click();await size(4);await move('left').click();
  assert.equal(await now(),'[-4,4,0]');await p.emulateMedia({forcedColors:'active'});await fit(p);
  await p.emulateMedia({forcedColors:'none'});assert.equal(await p.inputValue('#theme'),'dark');
  await p.click('#display');await p.selectOption('#theme','contrast');
  await size(2);
  for(let k=0;k<22;k++)await move(k%2?'left':'right').click();
  await move('left').press('Enter');assert.match(await status(),/24 jumps/);
  assert.equal(await board.locator('.jump-log li').count(),24);await inspect();
  const returned=await save(p,'header .save');
  await t.reload();await load(setup);await t.waitForFunction(()=>current.cards[0].jumps?.min===-10);
  await open(returned);assert.match(await t.innerText('#return-list'),/PRIVATE ONLY/);
  assert.equal(await t.locator('.return-mat ol li').count(),24);
  await t.selectOption('#retry-mode','alone');await click('Create follow-up');
  assert.equal(await t.locator('#preview .jump-line').count(),0);
  await t.reload();await t.selectOption('#skill','line');await t.selectOption('#jump-mode','first');
  assert.equal(await t.locator('#preview .ws-jump.ws-mat').count(),1);
  await t.selectOption('#jump-mode','all');assert.equal(await t.locator('#preview .ws-jump.ws-mat').count(),4);
  await click('Edit problem 1');if(!await t.locator('#row-help').evaluate(x=>x.open))await t.click('#row-help summary');
  await t.selectOption('#row-mat','line');await click('Save problem');
  assert.equal(await t.locator('#preview .ws-jump.ws-mat').count(),3);
  await t.click('#open-lesson');await t.selectOption('#lesson-skill','back');
  if(!await t.locator('#lesson-guided').evaluate(x=>x.open))await t.click('#lesson-guided summary');
  await t.selectOption('#lesson-mat','jumps');await t.click('#lesson-apply');
  assert(await t.evaluate(()=>current.model.jumps&&current.cards.slice(0,2).every(c=>c.jumps)));
  const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:750},offline:true});
  await plain.goto(url('Students/Math-jumps.html'));
  assert.equal(await plain.locator('.ws-jump svg:visible').count(),2);
  await plain.getByLabel('My starting number and jumps for problem 1').fill('6 to 10 to 12');
  await fit(plain);await plain.close();
  assert.deepEqual(errors,[]);
  console.log('Signed teacher line, 24 moves, optional tool, closed mat printing, contrast, extra-large and script-free copies passed. '+audits+' automated accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
