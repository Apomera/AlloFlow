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
  const inspect=async page=>{
   await fit(page);
   assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('#contrast-model,#contrast-body section,#contrast-status,.ws-pair-notes,.return-item,.reteach-row'))
    .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className||e.id,e.scrollWidth,e.clientWidth])),[]);
   await audit(page);
  };
  const code=()=>t.evaluate(()=>current.code);
  const sourceRoot=process.argv[3]||process.argv[2];
  await p.goto(url('Worksheets.html',sourceRoot)+'#sample/sections');
  const prior=await save(p,'#save'),oldCode=await p.evaluate(()=>current.code);
  await load(prior);await t.waitForFunction(()=>current?.parts?.length===3);
  assert.equal(await code(),oldCode);
  await p.goto(url('Students/Math-sections.html',sourceRoot));
  await p.fill('#name','Private fixture');await p.selectOption('#part-menu','2');await p.click('#part-go');
  await p.click('#aid-demo-start-3 summary');await p.fill('#answer-3','PRIVATE-RESPONSE');await p.check('#help-3');
  await open(await save(p,'header .save'));
  const row=t.locator('.return-item').nth(2);
  assert.match(await row.innerText(),/PRIVATE-RESPONSE/);
  assert.match(await row.innerText(),/example first move/);
  await t.click('#return-clear');await row.locator('label.check input').check();
  const again=row.getByRole('button',{name:'Reteach one step from problem 3'});
  await again.focus();await t.keyboard.press('Enter');
  assert.equal(await t.evaluate(()=>document.activeElement.id),'contrast-pick');
  assert.equal(await t.inputValue('#contrast-pick'),'2');
  assert.equal(await t.inputValue('#contrast-skill'),'share');
  assert.equal(await t.inputValue('#contrast-focus'),'b');
  assert.match(await t.innerText('#contrast-list'),/18 ÷ 3/);
  assert.doesNotMatch(await t.innerText('#contrast-dialog'),/Private fixture|PRIVATE-RESPONSE/);
  await inspect(t);await t.keyboard.press('Escape');
  assert.equal(await code(),oldCode);assert.ok(await row.locator('label.check input').isChecked());
  assert.ok(await again.evaluate(e=>e===document.activeElement));
  await again.click();await t.selectOption('#contrast-focus','a');
  assert.match(await t.innerText('#contrast-model'),/18 ÷/);
  const initial=await t.innerText('#contrast-model');
  await t.click('#contrast-next');assert.notEqual(await t.innerText('#contrast-model'),initial);
  await t.click('#contrast-adjust summary');await t.selectOption('#contrast-review','half');
  await t.uncheck('#contrast-steps');await t.uncheck('#contrast-story');await t.selectOption('#contrast-display','open');
  await inspect(t);await t.click('#contrast-apply');
  assert.equal(await t.locator('dialog[open]').count(),0);
  assert.ok(await t.evaluate(()=>current.cards[0].demo.a===18&&!current.cards[0].prompts&&current.cards[0].counters&&
   current.cards[2].id==='half'&&current.cards[3].math===current.cards[3].q));
  const picked=await download();
  for(const file of [picked.setup,picked.file])assert.doesNotMatch(file.buffer.toString(),/Private fixture|PRIVATE-RESPONSE|Share 18 tiles/);
  await p.goto(dataURL(picked.file));assert.equal(await p.locator('.help input:checked').count(),0);
  await t.click('#undo');assert.equal(await code(),oldCode);
  console.log('Prior example return, keyboard selection, Cancel, alternate focus and model, review choice, privacy and Undo passed.');
  await t.goto(url('Worksheets.html')+'#sample/contrast');await t.reload();
  await t.waitForFunction(()=>current?.cards[0].demo);
  const sampleCode=await code();
  await t.click('#open-contrast');await t.selectOption('#contrast-count','2');
  await t.selectOption('#contrast-focus','b');await inspect(t);
  await t.click('#contrast-apply');assert.equal(await t.evaluate(()=>current.cards.length),2);
  await t.click('#undo');assert.equal(await code(),sampleCode);
  for(const key of [false,true]){
   if(key)await t.click('#key');
   assert.equal(await t.locator('#preview .ws-pair-notes').count(),+key);
   if(key)await inspect(t);
   for(const format of ['A4','Letter']){
    const {pages,words}=await printed(t,format);assert.equal(pages,2);
    if(words){
     assert.ok(words.includes(sampleCode));assert.match(words,/8\+5=10\+3=13/);
     assert.equal(words.includes('Addtheremaining4.'),key);
     assert.equal(words.includes('8+6=10+4=14'),key);
     assert.equal(words.includes('Askfirst'),key);
    }
   }
  }
  await t.click('#student');await t.click('#teach-sheet');
  const screen=()=>t.innerText('#teach-preview');
  assert.match(await t.textContent('#teach-lines'),/Ask first/);
  assert.doesNotMatch(await screen(),/Ask first|Add the remaining|10 \+ 3/);
  await t.click('[data-teach="model"]:visible');assert.match(await screen(),/10 \+ 3/);
  await t.click('[data-teach="next"]:visible');assert.match(await t.textContent('#teach-lines'),/Add the remaining 4/);
  assert.doesNotMatch(await screen(),/Add the remaining|8 \+ 6 = 10|Ask first/);
  await t.click('#teach-close');
  console.log('Two- and four-question plans, paired prompts, Letter and A4, private key and classroom stages passed.');
  const next=await download('ask');
  await p.goto(dataURL(next.file));await p.click('#aid-demo-start-1 summary');await p.click('#aid-demo-solution-1 summary');
  assert.match(await p.innerText('#demo-proof-1'),/10 \+ 3 = 13/);assert.ok(!next.file.buffer.toString().includes('Add the remaining 4'));
  await p.click('#aid-prompts-1 summary');await p.fill('#step-1-1','2');await p.fill('#step-1-2','4');
  await p.fill('#answer-1','14');await p.click('#problem-1 .stepper .primary');
  assert.equal(await p.locator('#problem-2 .aid,#problem-2 .mat,#problem-2 .picks').count(),0);
  await p.fill('#answer-2','15');await p.click('#problem-2 .stepper .primary');await p.click('#problem-3 .stepper .primary');
  assert.match(await p.innerText('#prompt-4'),/beads/);await p.click('#display');await p.selectOption('#theme','dark');
  await p.selectOption('#size','xl');await p.check('#spaced');await inspect(p);
  const submitted=await save(p,'header .save');await t.reload();await load(next.setup);await t.waitForFunction(()=>current.cards[0].demo);
  await open(submitted);await t.locator('.reteach-one').nth(3).click();
  assert.equal(await t.inputValue('#contrast-pick'),'3');
  assert.match(await t.innerText('#contrast-list'),/Join 9 green beads/);await t.click('#contrast-cancel');await t.click('#close-return');
  await t.evaluate(()=>{
   const a=sheets.editable(current.s);
   a.items[0]=[0,0,0,true,{id:'written',question:'Explain a way to sort the shapes.',answer:'Secret key',reason:'Secret method',mat:'none',tip:''}];
   applySetup(a);
  });
  await t.click('#open-contrast');assert.ok(await t.isDisabled('#contrast-apply'));
  assert.equal(await t.inputValue('#contrast-skill'),'');
  await t.selectOption('#contrast-skill','compareHalf');await inspect(t);
  assert.doesNotMatch(await t.innerText('#contrast-dialog'),/Secret/);
  await t.click('#contrast-apply');assert.doesNotMatch(JSON.stringify(await t.evaluate(()=>current.s)),/Secret/);
  await t.evaluate(()=>{
   const d=sheets.lessons.defaults('groups');d.bounds=[[4,4],[3,3],[12,12]];
   d.model=false;d.together=1;d.turn=0;d.exit=0;
   applySetup(sheets.lessons.build(d));
  });
  await t.click('#review-work');await t.click('#use-paper');await t.click('.reteach-one');
  assert.match(await t.innerText('#contrast-status'),/lesson limits/);
  assert.ok(await t.isDisabled('#contrast-apply'));
  await t.uncheck('#contrast-keep');await t.selectOption('#contrast-count','1');await inspect(t);
  await t.click('#contrast-apply');assert.equal(await t.evaluate(()=>current.cards.length),1);
  assert.equal(await t.evaluate(()=>current.cards[0].math),'4 × 3 = □');
  assert.deepEqual(errors,[]);
  console.log('Offline guided return, independent practice, paper review, free-text skill choice, bounds and '+audits+' accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
