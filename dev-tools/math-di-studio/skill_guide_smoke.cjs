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
  const state=()=>t.evaluate(()=>JSON.stringify([current?.s,undoStack,redoStack,keyShown,changed]));
  const active=()=>t.evaluate(()=>document.activeElement.id);
  const finder='#guide-dialog[open]';
  const startAt=async (hash='')=>{await t.goto('about:blank');await t.goto(url('Worksheets.html')+hash)};
  const search=q=>t.fill('#guide-query',q);
  const text=id=>t.innerText('#guide-'+id);
  if(process.argv[3]){
   await t.goto(url('Worksheets.html',process.argv[3])+'#sample/doubles');
   await click('Edit problem 1');await click('Add similar');await t.click('#apply-row');
   const backup=await save(t,'#save'),saved=await code();
   await startAt();await load(backup);
   await t.waitForFunction(value=>current?.code===value,saved);
   assert.equal(await t.evaluate(()=>current.cards.length),9);
   console.log('Loaded the previous edition’s edited multi-problem setup with its original code.');
  }
  await startAt('#regroupSubtract/find');
  assert.equal(await active(),'guide-name');
  assert.equal(await text('math'),'42 − 17 = □');
  assert.match(await t.getAttribute('#guide-math span','aria-label'),/minus 17 equals missing number/);
  assert.match(await text('proof'),/42 − 17 = 25/);
  await t.click('#guide-look summary');assert.match(await text('answer'),/ones/);await inspect(t);
  await t.click('#guide-prior');assert.match(await text('name'),/Exchange a ten/);
  await t.click('#guide-next');assert.match(await text('name'),/open a ten/);
  await t.keyboard.press('Escape');assert(await t.isVisible('#guide-query'));
  await t.click('#guide-close');
  const original=await state();
  await click('Find a skill');assert.equal(await active(),'guide-query');
  await inspect(t);
  await search('counts the starting point as a jump');
  assert.equal(await text('count'),'1 skill');
  await t.keyboard.press('ArrowDown');await t.keyboard.press('Enter');
  assert.equal(await active(),'guide-name');assert.match(await text('name'),/number line/);
  await click('Back to results');await click('Clear');
  await t.selectOption('#guide-topic','1');await search('42-17');
  assert.ok(await t.isVisible('#guide-all'));await t.click('#guide-all');
  assert.equal(await text('count'),'1 exact match');
  await t.keyboard.press('Enter');
  const expected=await text('task');
  assert.equal(await text('math'),'42 − 17 = □');await click('Preview lesson');
  assert.equal(await t.inputValue('#lesson-skill'),'regroupSubtract');
  assert.match(await t.innerText('#lesson-model-card'),/42 − 17 = 25/);
  assert.ok((await t.innerText('#lesson-cards')).includes(expected));
  assert.equal(await state(),original);
  await t.click('#lesson-apply');
  const ready=await code();
  const cards=await t.evaluate(()=>current.cards.map(c=>[c.q,c.step,!!c.prompts,!!c.blocks]));
  assert.equal(cards[0][0],expected);
  assert.deepEqual(cards.map(c=>c.slice(1)),[['together',true,true],['together',true,true],
   ['turn',false,false],['turn',false,false],['exit',false,false]]);
  const {setup,file}=await download();
  const content=file.buffer.toString();
  assert.doesNotMatch(content,/guide-query|guide-dialog|Look for a learner who|Smaller digit|Teacher notes/);
  await p.goto(dataURL(file));await fit(p);
  await t.click('#undo');assert.notEqual(await code(),ready);
  await t.click('#redo');assert.equal(await code(),ready);
  await startAt();await load(setup);await t.waitForFunction(id=>current?.code===id,ready);
  console.log('Phone and keyboard search, topic recovery, linked skills, planner, five questions, digital copy, Undo and setup passed.');

  await startAt();
  await t.setViewportSize({width:1170,height:720});
  const home=await state();
  await click('Find a skill');await search('8+8');
  assert.equal(await text('count'),'2 exact matches');await inspect(t);
  await t.click('[data-guide="bridge"]');assert.match(await text('name'),/Make ten/);
  await search('15 - 9');assert.match(await text('action-note'),/already shows/);
  const suggested=await text('action-note');
  await click('Add fresh problem');
  const fresh=await t.innerText('#draft-q');assert.ok(suggested.includes(fresh));assert.notEqual(fresh,'15 − 9 = □');
  await click('Cancel');assert.equal(await state(),home);
  await click('Find a skill');await search('3/4');
  assert.equal(await text('count'),'4 fraction skills');
  await t.click('[data-guide="equivalent"]');await inspect(t);
  assert.equal(await text('math'),'3/4 = □/8');
  await t.click('#guide-add');assert.equal(await t.inputValue('#row-skill'),'equivalent');
  assert.equal(await t.inputValue('#row-a'),'3');assert.equal(await t.inputValue('#row-b'),'4');
  await click('Add to sheet');assert.equal(await t.evaluate(()=>current.cards.at(-1).math),'3/4 = □/8');
  await click('Undo');
  await click('Find a skill');await search('42 - 17 = 24');
  assert.match(await text('reason'),/balance/);assert(await t.isHidden('#guide-custom'));
  await search('<img src=x onerror=alert(1)>');assert.equal(await t.locator('#guide-dialog img').count(),0);
  await search('225 + ? = 470');await inspect(t);
  await click('Edit this equation');
  assert.equal(await t.inputValue('#blank'),'1');assert.equal(await t.innerText('#draft-q'),'225 + □ = 470');
  await t.click('#desk-key summary');assert.match(await t.innerText('#draft-answer'),/245/);
  await click('Add to sheet');
  assert.equal(await t.evaluate(()=>current.cards.at(-1).n),245);
  console.log('Several strategies, protected inverse fact, fraction matching, individual additions, invalid result and missing part passed.');

  const authored=await state();
  await t.goto(url('Worksheets.html')+'#equivalent/find');
  await t.waitForSelector(finder);assert.match(await text('name'),/equivalent/);
  assert.equal(await state(),authored);await t.click('#guide-close');
  await click('Edit problem 1');
  await t.goto(url('Worksheets.html')+'#line/find');
  assert(await t.isVisible('#problem-dialog'));assert(await t.isHidden('#guide-dialog'));
  await click('Cancel');await t.waitForSelector('#linked-sheet');
  await click('Open skill finder');assert.match(await text('name'),/number line/);
  assert.equal(await state(),authored);
  await t.click('#guide-close');
  await t.goto(url('Worksheets.html')+'#sample/doubles');
  await t.waitForSelector('#linked-sheet');await click('Keep current worksheet');
  assert.equal(await state(),authored);
  await t.selectOption('#copies','3');await t.selectOption('#version','1');
  await click('Find a skill');assert(await t.isDisabled('#guide-add'));
  assert.match(await text('action-note'),/version 1/);
  await t.click('#guide-close');
  await t.selectOption('#version','0');await t.fill('#count','24');
  await t.waitForFunction(()=>current?.cards.length===24);
  await click('Find a skill');assert(await t.isDisabled('#guide-add'));
  await search('25+445');assert(await t.isDisabled('#guide-custom'));assert.match(await text('block'),/24/);
  await t.click('#guide-close');await t.fill('#count','');
  await t.waitForFunction(()=>!current);await click('Find a skill');
  assert(await t.isDisabled('#guide-plan'));assert(await t.isDisabled('#guide-add'));
  await inspect(t);await t.click('#guide-close');
  assert.equal(await t.inputValue('#count'),'');
  console.log('Same-tab links preserved teacher edits and deferred open dialogs. Version, capacity and incomplete setup checks passed.');
  await startAt();
  for(const viewport of [{width:320,height:650},{width:840,height:670},{width:660,height:360}]){
   await t.setViewportSize(viewport);await click('Find a skill');
   const checks=await t.evaluate(()=>{
    const failures=[],guide=createSkillGuide(sheets,SheetMath,skills,ContrastNotes);
    for(const row of guide.records){
     document.querySelector('[data-guide="'+row.id+'"]').click();
     el('guide-look').open=true;
     const bad=['detail','card','dialog','art','actions','search-panel','list'].filter(id=>{
      const n=el('guide-'+id);return n.scrollWidth>n.clientWidth+1;
     });
     const c=guide.lesson(row).model;
     if(bad.length||el('guide-proof').textContent!==c.proof||!el('guide-art').children.length)failures.push([row.id,bad]);
     if(el('guide-back').offsetWidth)el('guide-back').click();
    }
    return failures;
   });
   assert.deepEqual(checks,[]);await t.click('#guide-close');
  }
  console.log('All skills at three sizes, correct model visual and '+audits+' accessibility scans passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
