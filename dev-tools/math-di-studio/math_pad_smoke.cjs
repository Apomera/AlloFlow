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
  const pad=p.locator('#math-pad');
  const show=field=>p.locator('.pad-launch[data-for="'+field+'"]');
  const symbol=c=>pad.locator('[data-pad-key="'+c+'"]');
  const action=c=>pad.locator('[data-pad-action="'+c+'"]').click();
  const done=()=>pad.getByRole('button',{name:'Done'}).click();
  const repeat=async chars=>{
   for(const c of chars)await (c===' '?action(' '):c==='\n'?pad.getByRole('button',{name:'New line'}).click():symbol(c).click());
  };
  const hasFocus=()=>p.evaluate(()=>document.activeElement.dataset.padKey||document.activeElement.dataset.for);
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/writing');
   const setup=await save(p,'#save'),code=await p.evaluate(()=>current.code);
   assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/17');
   await load(setup);await t.waitForFunction(id=>current.code===id,code);
   assert.ok(!await t.isChecked('#digital-pad'));
   await p.goto(url('Students/Math-writing.html',process.argv[3]));await p.fill('#answer-1','53');
   await open(await save(p,'header .save'));assert.match(await t.innerText('#return-list'),/53/);await t.click('#close-return');
   console.log('Previous setup and saved digital work opened with their original code.');
  }
  await t.goto(url('Worksheets.html')+'#sample/writing');await t.reload();
  const code=await t.evaluate(()=>current.code);
  const {setup,file}=await download('ask');assert.equal(JSON.parse(setup.buffer).digital.pad,true);
  await click('Digital HTML');await inspect(t);
  await t.uncheck('#digital-pad');const off=await save(t,'#download-digital');
  await t.keyboard.press('Escape');assert.equal(await t.evaluate(()=>current.code),code);
  await p.goto(dataURL(off));assert.ok(!await p.isChecked('#pad-mode'));
  assert.equal(await p.locator('.pad-launch').count(),0);
  await p.click('#display');await p.check('#pad-mode');assert.ok(await show('answer-1').isVisible());
  await p.uncheck('#pad-mode');assert.ok(!await show('answer-1').isVisible());
  await p.goto(dataURL(file));assert.ok(await p.isChecked('#pad-mode'));await inspect(p);
  assert.equal(await p.locator('.identity .pad-launch').count(),0);
  await p.click('#aid-prompts-1 summary');const first=show('step-1-1');
  await first.focus();await p.keyboard.press('Enter');assert.equal(await hasFocus(),'1');
  await p.keyboard.press('ArrowRight');assert.equal(await hasFocus(),'2');await p.keyboard.press('Space');
  await p.keyboard.press('Home');await p.keyboard.press('1');await p.keyboard.press('Backspace');
  assert.equal(await p.inputValue('#step-1-1'),'2');await inspect(p);
  await p.keyboard.press('Escape');assert.equal(await hasFocus(),'step-1-1');assert.ok(!await pad.isVisible());
  await show('steps-1').click();await repeat(' 36\n+17');await action('left');await action('back');
  assert.equal(await p.inputValue('#steps-1'),' 36\n+7');await action('undo');
  assert.equal(await p.inputValue('#steps-1'),' 36\n+17');await action('right');await repeat('=53');
  await p.focus('#steps-1');await p.locator('#steps-1').evaluate(e=>e.setSelectionRange(1,3));await repeat('33');
  assert.equal(await p.inputValue('#steps-1'),' 33\n+17=53');await action('undo');await action('undo');
  assert.equal(await p.inputValue('#steps-1'),' 36\n+17=53');await done();
  await show('answer-1').click();await repeat('53');
  assert.equal(await p.inputValue('#answer-1'),'53');assert.match(await p.innerText('#count'),/1 of 6 answered/);
  await p.fill('#answer-1','44');assert.ok(await pad.locator('[data-pad-action=undo]').isDisabled());assert.equal(await p.inputValue('#answer-1'),'44');
  await p.focus('#answer-1');await p.keyboard.press('Control+a');await repeat('53');
  await p.click('#display');await p.selectOption('#size','xl');await p.check('#word-mode');
  await p.selectOption('#theme','dark');await p.check('#spaced');await first.click();
  await inspect(p);assert.equal(await pad.locator('.pad-caption').first().isVisible(),true);
  for(const height of [675,390,300]){
   await p.setViewportSize({width:320,height});await p.keyboard.press('End');
   for(let i=0;i<20;i++){
    const [top,bottom,text]=await p.evaluate(()=>{
     const a=document.activeElement.getBoundingClientRect(),b=document.querySelector('.pad-line').getBoundingClientRect();
     return [a.top,a.bottom,b.bottom];
    });
    assert.ok(top>=Math.max(0,text)+4&&bottom<height-3,[height,i,top,bottom,text].join(', '));
    await p.keyboard.press('ArrowLeft');
   }
  }
  await p.setViewportSize({width:320,height:740});await p.keyboard.press('Escape');
  await p.uncheck('#word-mode');await p.uncheck('#spaced');await p.selectOption('#size','normal');
  await p.selectOption('#theme','contrast');await p.click('#aid-prompts-1 summary');
  await show('answer-1').click();await inspect(p);
  const work=await save(p,'header .save');const raw=work.buffer.toString();
  assert.doesNotMatch(raw,/<div class="math-pad js"|class="pad-launch js"|class="pad-caret"/);
  const row=JSON.parse(raw.split('<template id="math-work">')[1].split('</template>')[0]).rows[0];
  assert.equal(row.parts[0],'2');assert.equal(row.answer,'53');assert.equal(row.steps,' 36\n+17=53');
  await p.goto(dataURL(work));assert.equal(await p.inputValue('#answer-1'),'53');
  assert.ok(await show('answer-1').isVisible());assert.ok(!await pad.isVisible());
  await show('answer-1').click();await repeat('.0');assert.equal(await p.inputValue('#answer-1'),'53.0');
  await action('undo');await action('undo');await done();
  for(const format of ['A4','Letter']){
   const {words}=await printed(p,format);
   if(words){assert.match(words,/36\+17=53/);assert.doesNotMatch(words,/Mathpad|Undolastpad/)}
  }
  await open(work);const review=await t.innerText('#return-list');
  assert.ok(review.includes('53')&&review.includes('+17=53'));await t.click('#close-return');
  t.once('dialog',prompt=>prompt.accept());await load(setup);await t.waitForFunction(()=>current.s.digital?.pad);
  console.log('Display setting, keyboard and focus, selection, undo, manual edits, print, closed steps, review and save passed.');
  await p.goto(url('Students/Math-strips.html'));await p.click('#display');await p.check('#pad-mode');
  await p.click('#problem-1 .working summary');await show('steps-1').click();await repeat('3/4 = 6/8');
  await action('left');await action('back');await action('undo');assert.equal(await p.inputValue('#steps-1'),'3/4 = 6/8');
  await p.click('#problem-1 .stepper .primary');assert.ok(!await pad.isVisible());
  await t.evaluate(()=>applySetup(sheets.generate({...sheets.base('box'),support:'tools',count:2,
   digital:{single:false,contrast:false,pad:true,work:'off'}})));
  const boxes=await download();await p.goto(dataURL(boxes.file));await show('part-1-0').click();await repeat('1234567');
  assert.match(await pad.innerText(),/holds 6/);assert.equal(await p.inputValue('#part-1-0'),'123456');
  await action('back');await action('undo');await inspect(p);
  await show('part-1-1').click();await repeat('15');await show('part-1-2').click();await repeat('5');
  await open(await save(p,'header .save'));assert.match(await t.innerText('#return-list'),/123456/);
  await t.click('#close-return');
  await t.evaluate(()=>applySetup(sheets.generate({...sheets.base('bridge'),support:'plain',choiceCount:3,
   digital:{single:true,contrast:false,pad:true,work:'off'}})));
  const picks=await download();await p.goto(dataURL(picks.file));await p.click('#display');
  assert.equal(await p.locator('.pad-launch').count(),0);assert.ok(!await p.isVisible('#pad-mode'));
  const nojs=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:700}});
  const q=await nojs.newPage();await q.goto(dataURL(file));await q.fill('#steps-1','36 + 17');await q.fill('#answer-1','53');
  await fit(q);assert.equal(await q.locator('.pad-launch').count(),0);await nojs.close();
  console.log('Fractions, movement, place on a mat, limit, choices, no-script entry and '+audits+' automated accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
