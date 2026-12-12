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

  const code=()=>t.evaluate(()=>current?.code);
  const start=async hash=>{await t.goto('about:blank');await t.goto(url('Worksheets.html')+hash)};
  const field=async id=>{const n=t.locator('#'+id);if(!await n.evaluate(x=>x.open))await n.locator('summary').first().click()};
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/digits');
   const old=await p.evaluate(()=>current.code);await p.click('#digital');
   await p.check('#digital-dark');await p.selectOption('#digital-size','large');await p.check('#digital-words');
   await load(await save(p,'#backup-setup'));await t.waitForFunction(c=>current?.code===c,old);
   await p.goto(dataURL(await save(p,'#download-digital')));
   await p.fill('#answer-1','245');await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/245/);await t.click('#close-return');
   await t.click('#digital');assert.equal(await t.inputValue('#digital-size'),'large');
   assert.ok(await t.isChecked('#digital-dark')&&await t.isChecked('#digital-words'));
   await start('');
   console.log('Previous example kept its matching code, display choices and student return.');
  }
  const original=await code();
  await click('Find a skill');await t.fill('#guide-query','502 - 176');
  await t.press('#guide-query','Enter');assert.equal(await t.innerText('#guide-math'),'502 − 176 = □');
  assert.match(await t.innerText('#guide-proof'),/326/);await inspect(t);
  await click('Preview lesson');assert.equal(await t.inputValue('#lesson-skill'),'crossZeros');
  assert.equal(await t.inputValue('#lesson-level'),'0');
  assert.match(await t.innerText('#lesson-model-card'),/502 − 176 = 326/);
  await field('lesson-limit-panel');
  await t.selectOption('#lesson-pattern-0','one');await t.fill('#lesson-min-0','502');
  await t.selectOption('#lesson-pattern-1','range');
  await t.fill('#lesson-min-1','150');await t.fill('#lesson-max-1','200');
  assert.match(await t.innerText('#lesson-available'),/^35 /);
  await field('lesson-pick');
  await t.fill('#lesson-first','502');await t.fill('#lesson-second','172');
  assert.ok(await t.isDisabled('#lesson-apply'));assert.match(await t.innerText('#lesson-issue'),/through a zero/);
  assert.equal(await t.inputValue('#lesson-second'),'172');
  await t.fill('#lesson-second','176');assert.ok(await t.isEnabled('#lesson-apply'));
  await field('lesson-guided');assert.equal(await t.inputValue('#lesson-digit-start'),'fade');
  await t.selectOption('#lesson-digit-start','copy');await t.selectOption('#lesson-digit-start','fade');
  await t.check('#lesson-optional');await t.selectOption('#lesson-copies','3');await inspect(t);
  assert.equal(await code(),original);
  await t.click('#lesson-apply');
  const id=await code();
  assert.ok(await t.evaluate(()=>versions.length===3&&versions.every(p=>
   p.cards.every(c=>c.a===502&&c.b>=150&&c.b<=200&&c.b!==176&&c.id==='crossZeros')&&
   p.cards.slice(2).every(c=>!c.digits&&!c.prompts)&&p.cards[0].digits.given[0]==='502'&&p.cards[1].digits.given.every(x=>x===null))));
  await click('Edit problem 1');await t.fill('#row-b','172');assert.ok(await t.isDisabled('#apply-row'));
  await t.fill('#row-b','176');assert.ok(await t.isDisabled('#apply-row'));
  await t.click('#wide-fresh');assert.ok(await t.isEnabled('#apply-row'));
  assert.equal(await t.inputValue('#row-a'),'502');
  await t.fill('#row-b','179');assert.match(await t.textContent('#draft-answer'),/323/);await inspect(t);
  await t.click('#apply-row');assert.equal(await t.evaluate(()=>current.cards[0].n),323);
  await click('Undo');assert.equal(await code(),id);
  await t.click('#worked-examples');await t.selectOption('#demo-position','0');
  assert.equal(await t.inputValue('#demo-b'),'176');
  await t.fill('#demo-b','249');
  await t.waitForFunction(()=>/number limits/.test(el('demo-info').textContent));
  assert.ok(await t.isDisabled('#demo-apply'));await t.click('#demo-wide');
  assert.equal(await t.inputValue('#demo-a'),'502');await t.click('#demo-cancel');
  await t.click('#lesson-revise');await field('lesson-pick');
  assert.equal(await t.inputValue('#lesson-second'),'176');
  await t.selectOption('#lesson-skill','groups');assert.equal(await t.locator('#lesson-first').evaluate(e=>e.tagName),'SELECT');
  await t.selectOption('#lesson-skill','crossZeros');await t.selectOption('#lesson-level','1');
  await field('lesson-pick');await t.fill('#lesson-first','4,003');await t.fill('#lesson-second','1,578');
  assert.match(await t.innerText('#lesson-model-card'),/4003 − 1578 = 2425/);await t.click('#lesson-cancel');
  assert.equal(await code(),id);
  console.log('Exact lesson, range count, error recovery, typed model, three versions, fading, manual edit, Undo and Cancel passed.');

  await start('#sample/path');await t.click('#lesson-revise');
  assert.equal(await t.inputValue('#lesson-topic'),'path');
  assert.match(await t.innerText('#lesson-model-card'),/513 − 107 = □[\s\S]*503 − 107 = □/);
  await t.selectOption('#lesson-sequence','1');
  assert.match(await t.innerText('#lesson-model-card'),/503 − 107 = □[\s\S]*513 − 107 = □/);
  await t.selectOption('#lesson-topic','through');await t.selectOption('#lesson-band','1');
  assert.match(await t.innerText('#lesson-model-card'),/4003 − 1003/);
  await t.selectOption('#lesson-topic','hundred');await t.selectOption('#lesson-sequence','0');
  await t.selectOption('#lesson-copies','6');await t.selectOption('#lesson-version','5');
  assert.match(await t.innerText('#lesson-model-card'),/2542 \+ 1353 = □[\s\S]*2542 \+ 1363 = □/);
  assert.match(await t.innerText('#lesson-tools-name'),/Place-value columns/);await inspect(t);
  await t.click('#lesson-apply');assert.equal(await t.evaluate(()=>current.number),6);
  assert.equal(await t.evaluate(()=>new Set(versions.map(p=>p.code)).size),6);
  const mixed=await download('ask');
  assert.doesNotMatch(mixed.file.buffer.toString(),/WideNumbers|WideTasks|Try another pair|Show hundreds|Teacher notes/);
  await p.goto(dataURL(mixed.file));await inspect(p);
  assert.ok(await p.isVisible('.worked-demo .aid[data-aid=demo-solution]'));
  assert.equal(await p.locator('#problem-1 .place-result:visible').count(),0);
  assert.equal(await p.locator('#problem-1 .step-buttons label').count(),4);
  await p.click('#problem-1 details[data-aid=demo-solution] summary');
  const printedSteps=await printed(p,'Letter');if(printedSteps.words)assert.match(printedSteps.words,/3895/);
  console.log('Three comparisons, reverse order, 6 versions, hidden solutions and exported first decisions passed.');
  await start('#sample/places');
  const initial=await code();
  await t.click('#worked-examples');await t.selectOption('#demo-position','0');
  assert.equal(await t.inputValue('#demo-a'),'4003');
  await t.selectOption('#demo-skill','groups');
  assert.equal(await t.locator('#demo-b').evaluate(e=>e.tagName),'SELECT');
  await t.selectOption('#demo-skill','crossZeros');await t.fill('#demo-a','5,002');await t.fill('#demo-b','1,267');
  assert.match(await t.innerText('#demo-info'),/gives away/);assert.ok(await t.isDisabled('#demo-apply'));
  await t.fill('#demo-a','5,004');await t.fill('#demo-b','2,547');
  assert.match(await t.innerText('#demo-preview'),/5004 − 2547 = 2457/);await inspect(t);
  await t.click('#demo-apply');
  assert.equal(await t.evaluate(()=>current.cards[0].demo.proof),'5004 − 2547 = 2457');
  await t.click('#worked-examples');assert.equal(await t.inputValue('#demo-b'),'2547');await t.click('#demo-cancel');
  await click('Undo');assert.equal(await code(),initial);
  console.log('Worked examples kept exact choices, prevented practice answers from appearing and respected lesson limits.');
  await t.click('#teach-sheet');
  for(const name of ['Show hint','Ask step 1','Show step 1','Ask step 2','Show step 2','Show ones'])await click(name);
  const board=t.locator('#teach-preview');
  assert.match(await board.innerText(),/Trade one thousand/);assert.doesNotMatch(await board.innerText(),/2425/);
  await click('Show tens');await click('Show hundreds');assert.equal(await board.locator('.class-proof').count(),0);
  await click('Show solution');assert.match(await board.innerText(),/4003 − 1578 = 2425/);
  await inspect(t);await t.click('#teach-close');
  const {setup,file}=await download('ask');
  assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/25');
  assert.doesNotMatch(file.buffer.toString(),/3735|5002 − 1267 = 3735|WideTasks|WideNumbers/);
  await p.goto(dataURL(file));
  await p.click('#aid-mat-1 summary');
  const first=['4','9','9','12','3','7','3','5'];
  for(const [i,v] of first.entries())await p.fill('#digit-1-'+i,v);
  await p.fill('#answer-1','3735');
  await p.click('#problem-1 .stepper .primary');await p.click('#aid-mat-2 summary');
  assert.equal(await p.locator('#problem-2 .digit-empty input').count(),16);
  await p.fill('#digit-2-4','6');await p.fill('#digit-2-5','0');await p.fill('#digit-2-6','3');await p.fill('#digit-2-7','5');
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');await p.check('#spaced');
  await inspect(p);
  const saved=await save(p,'header .save');
  await p.goto(dataURL(saved));assert.equal(await p.inputValue('#digit-2-4'),'6');assert.equal(await p.inputValue('#answer-1'),'3735');
  await open(saved);assert.equal(await code(),initial);
  const review=t.locator('#return-list .digit-record');
  assert.deepEqual(await review.first().locator('.digit-written').allTextContents(),first);
  assert.equal(await review.nth(1).locator('.digit-written').count(),16);
  await inspect(t);await t.click('#return-all');await t.selectOption('#retry-mode','alone');await t.click('#make-retry');
  assert.ok(await t.evaluate(()=>current.cards.every(c=>!c.digits&&!c.prompts&&!c.tip)));
  await click('Undo');assert.equal(await code(),initial);
  await p.emulateMedia({media:'print'});await p.setViewportSize({width:700,height:960});
  for(const kind of ['places','path'])for(const teacher of [false,true]){
   const fileName=teacher?kind[0].toUpperCase()+kind.slice(1)+'Key.html':'Students/Math-'+kind+'-print.html';
   await p.goto(url(fileName));const expected=await p.locator('.ws-page').count();assert.equal(expected,kind==='path'?4:2);
   const headings=await p.locator('.digit-table thead th').evaluateAll(ths=>ths.map(th=>
    [...th.children].filter(el=>el.getBoundingClientRect().width>2&&el.getBoundingClientRect().height>2&&
     getComputedStyle(el).clipPath==='none').map(el=>el.textContent)));
   assert.ok(headings.length>=6&&headings.every(parts=>parts.length===1),fileName+' '+JSON.stringify(headings));
   for(const fmt of ['A4','Letter']){
    const q=await printed(p,fmt);assert.equal(q.pages,expected,fileName+' · '+fmt);
    if(q.words&&kind==='places'){
     if(teacher)assert.match(q.words,/3735/);else assert.doesNotMatch(q.words,/3735/);
    }
   }
  }
  console.log('Progressive teaching, aligned and blank charts, 320 px, XL, save and resume, teacher review, independent practice, 8 print layouts and '+audits+' accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
