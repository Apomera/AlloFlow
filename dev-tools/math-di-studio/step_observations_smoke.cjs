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
  const close=()=>t.click('#close-return'),mark=(i,j,value)=>t.selectOption('#observation-'+i+'-'+j,value);
  const paper=async i=>{
   await t.click('#review-work');if(i!==undefined)await t.selectOption('#paper-version',String(i));
   await t.click('#use-paper');await t.click('#mark-toggle');
  };
  const loadMarks=async file=>{
   await t.setInputFiles('#mark-file',file);
   await t.waitForFunction(()=>el('mark-status').textContent&&!el('mark-status').textContent.includes('Checking'));
   return t.innerText('#mark-status');
  };
  const previous=process.argv[3]||process.argv[2];
  await p.goto(url('Worksheets.html',previous)+'#sample/writing');
  const setup=await save(p,'#save'),code=await p.evaluate(()=>current.code);
  await load(setup);await t.waitForFunction(value=>current.code===value,code);
  await paper();await inspect(t);
  const values=()=>t.locator('.observation-grid select').evaluateAll(inputs=>inputs.map(e=>e.value));
  assert.equal((await values()).length,14);assert.ok((await values()).every(x=>!x));
  assert.ok(await t.isHidden('#mark-plan'));
  const empty=await save(t,'#mark-save');
  await p.goto(dataURL(empty));await inspect(p);assert.equal(await p.locator('script').count(),0);
  assert.equal(await p.locator('.entry').count(),14);
  for(const format of ['A4','Letter']){
   const {pages,words}=await printed(p,format);assert.equal(pages,2);
   if(words){assert.match(words,/Independent·Cue/);assert.match(words,/Problem6/);assert.match(words,/Lookfor·44/)}
  }
  await mark(1,1,'independent');await mark(1,2,'again');await mark(2,1,'access');
  await mark(3,1,'again');await mark(3,2,'independent');await mark(4,1,'independent');await mark(4,2,'independent');
  await mark(5,1,'cue');await mark(6,2,'independent');
  const recorded=await values();assert.match(await t.innerText('#mark-progress'),/6 of 6 problems marked/);
  await t.click('#mark-toggle');assert.ok(!await t.isVisible('#observation-2-1'));
  await t.focus('#mark-plan');await t.keyboard.press('Enter');await inspect(t);
  const categories=await t.locator('.mark-route').evaluateAll(rows=>rows.map(row=>row.dataset.route));
  assert.deepEqual(categories,['access','start','step','fade','try','partial']);
  assert.equal(await t.locator('[data-route=access] .mark-choose,[data-route=partial] .mark-choose').count(),0);
  const saved=await save(t,'#mark-download');assert.match(saved.name,/^PRIVATE-Steps-/);
  await t.click('[data-route=step] li button');
  assert.equal(await t.evaluate(()=>document.activeElement.id),'observation-1-2');
  await inspect(t);assert.deepEqual(await values(),recorded);
  await t.click('#mark-clear');assert.ok((await values()).every(x=>!x));
  await t.click('#mark-undo');assert.deepEqual(await values(),recorded);
  assert.match(await loadMarks(empty),/opened/);assert.ok((await values()).every(x=>!x));
  await t.click('#mark-undo');assert.deepEqual(await values(),recorded);
  await t.click('#mark-clear');
  assert.match(await loadMarks(saved),/opened/);assert.deepEqual(await values(),recorded);
  const altered={...saved,buffer:Buffer.from(saved.buffer.toString().replace('"marks":[["independent"','"marks":[["wrong"'))};
  assert.match(await loadMarks(altered),/Current marks kept/);assert.deepEqual(await values(),recorded);
  console.log('Earlier setup, paper entry, keyboard, guide printing, complete and partial marks, restoration and damaged record handling passed.');
  await p.goto(dataURL(saved));await inspect(p);
  await p.setViewportSize({width:1040,height:810});await fit(p);
  const privateCopy=await printed(p,'Letter');
  if(privateCopy.words)assert.ok(privateCopy.words.includes('Nextteachingmoves'));
  await t.click('#mark-bottom');await t.setViewportSize({width:720,height:345});await fit(t);
  await t.setViewportSize({width:320,height:740});await t.click('[data-route=start] .mark-choose');
  assert.match(await t.innerText('#return-count'),/1 of 6/);assert.equal(await t.inputValue('#retry-prompts'),'first');
  await t.click('#make-retry');assert.deepEqual(await t.evaluate(()=>[current.cards[0].q,current.cards[0].decision]),['27 + 35 = □',true]);
  const next=await save(t,'#save');assert.doesNotMatch(next.buffer.toString(),/observations|independent|Not yet|check access/i);
  await t.click('#undo');assert.equal(await t.evaluate(()=>current.code),code);
  await p.goto(url('Students/Math-writing.html',previous));
  const note='DEMO_PRIVATE_NOTE_714';
  await p.fill('#steps-1',note);await p.fill('#answer-1','RETURN_4567');
  if(await p.isVisible('#name'))await p.fill('#name','PERSON_742');
  await p.check('#help-1');await p.click('#aid-prompts-1 summary');await p.fill('#step-1-1','13');
  const work=await save(p,'header .save');await open(work);
  assert.ok((await t.innerText('#return-list')).includes(note));assert.ok(!await t.isVisible('#mark-plan'));
  await t.click('#mark-toggle');assert.ok((await values()).every(x=>!x));
  assert.match(await loadMarks({...saved,buffer:Buffer.concat([saved.buffer,Buffer.from('<script>window.injected=true</script>')])}),/opened/);
  assert.ok(!await t.evaluate(()=>window.injected));
  assert.deepEqual(await values(),recorded);await inspect(t);
  const digital=await save(t,'#mark-save');assert.ok(saved.buffer.equals(digital.buffer));
  assert.doesNotMatch(digital.buffer.toString(),/DEMO_PRIVATE_NOTE|RETURN_4567|PERSON_742/);
  await t.click('#mark-plan');await t.click('[data-route=fade] .mark-choose');
  assert.equal(await t.inputValue('#retry-mode'),'request');await t.click('#teach-selected');
  assert.doesNotMatch(await t.innerText('#teach-preview'),/DEMO_PRIVATE_NOTE|RETURN_4567|PERSON_742|Not observed/);
  await t.click('#teach-close');assert.deepEqual(await values(),recorded);
  await t.click('#mark-plan');await t.click('[data-route=try] .mark-choose');
  assert.equal(await t.inputValue('#retry-mode'),'fresh');await t.click('#make-retry');
  const follow=await download();assert.doesNotMatch(follow.file.buffer.toString(),/DEMO_PRIVATE_NOTE|RETURN_4567|PERSON_742|math-step-observations|Not observed/);
  await t.click('#undo');await paper();assert.ok((await values()).every(x=>!x));
  await mark(3,1,'independent');await t.click('#change-work');await t.click('#use-paper');
  await t.click('#mark-toggle');assert.ok((await values()).every(x=>!x));await close();
  console.log('Private teacher record identical across paper and digital modes. New practice, class view, previous work, undo and review isolation passed.');
  await t.goto(url('Worksheets.html')+'#sample/compare');await t.reload();
  await t.click('#lesson-revise');await t.selectOption('#lesson-copies','3');await t.click('#lesson-apply');
  await paper(1);await mark(1,1,'cue');const second=await save(t,'#mark-save');await close();
  await paper(0);await mark(2,1,'again');
  assert.match(await loadMarks(second),/another setup or version/);assert.equal(await t.inputValue('#observation-2-1'),'again');
  await close();await paper(1);assert.match(await loadMarks(second),/opened/);
  assert.equal(await t.inputValue('#observation-1-1'),'cue');await close();
  console.log('Version mismatch refused without clearing current marks. Matching version restored. '+audits+' automated accessibility checks passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
