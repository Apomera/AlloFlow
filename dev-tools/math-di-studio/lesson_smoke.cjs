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
  const format=await t.evaluate(()=>sheets.base('bridge').version);
  const field=id=>t.locator('#lesson-'+id),select=(id,v)=>field(id).selectOption(String(v));
  const fill=(id,v)=>field(id).fill(String(v));
  const layout=async()=>{
   await fit(t);
   assert.deepEqual(await t.evaluate(()=>Array.from(document.querySelectorAll('#lesson-inputs,#lesson-preview,#lesson-planner,.lesson-foot,.lesson-grid,.lesson-section'))
    .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth])),[]);
  };
  const newLesson=async()=>{
   await t.focus('#open-lesson');await t.keyboard.press('Enter');
   assert.equal(await t.evaluate(()=>document.activeElement.id),'lesson-title');
  };
  const load=async file=>{
   await t.setInputFiles('#open-file',{...file,mimeType:'application/json'});
   await t.waitForFunction(()=>!el('warning').textContent&&current.s.skill==='groups');
  };
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/blocks');
   const old=await save(p,'#save');
   assert.equal(JSON.parse(old.buffer).version,'alloflow-math-worksheet/7');
   await t.setInputFiles('#open-file',{...old,mimeType:'application/json'});
   await t.waitForFunction(()=>current.cards[0].blocks);
   assert.equal(await t.evaluate(()=>current.s.version),format);
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await p.goto(url('Students/Math-blocks.html',process.argv[3]));
   await p.fill('#answer-1','27');await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-info'),/1 of 4 answered/);
   await t.click('#close-return');await t.reload();
   console.log('The previous setup and a matching saved blocks worksheet reopened with their original codes.');
  }
  const oldCode=await t.evaluate(()=>current.code);
  await newLesson();await layout();await audit(t);
  assert.equal(await field('cards').locator('li').count(),5);
  await select('skill','groups');
  await field('limit-panel').locator('summary').click();
  await select('pattern-0','one');await fill('min-0',4);
  await select('pattern-2','range');await fill('max-2',32);
  assert.match(await field('available').innerText(),/7 distinct facts/);
  await field('pick').locator('summary').click();await select('second',6);
  assert.match(await field('model-card').innerText(),/4 × 6 = 24/);
  await fill('turn',12);assert.equal(await field('apply').isEnabled(),false);
  assert.match(await field('issue').innerText(),/7 distinct facts/);
  await layout();await audit(t);await field('shorten').click();
  assert.equal(await field('apply').isEnabled(),true);
  assert.equal(await field('cards').locator('li').count(),6);
  await fill('min-2',36);assert.equal(await field('apply').isDisabled(),true);
  await fill('min-2',4);await fill('turn',2);
  await fill('total-review',1);await select('review','share');
  await select('copies',3);await field('guided').locator('summary').click();
  await select('answers',3);await field('optional').check();
  await field('show').click();await select('version',1);await layout();
  const expected=await field('cards').locator('.lesson-question').allTextContents();
  assert.equal(expected.length,6);
  assert.equal(await t.evaluate(()=>current.code),oldCode);
  await t.setViewportSize({width:1280,height:800});await layout();await audit(t);
  await field('apply').click();
  assert.equal(await t.evaluate(()=>current.number),2);
  const active=await t.evaluate(()=>current);
  assert.deepEqual(active.cards.map(c=>c.q),expected);
  assert.deepEqual(active.cards.map(c=>c.step),['together','together','turn','turn','review','exit']);
  assert.equal(await t.isVisible('#lesson-in-use'),true);
  assert.equal(await t.isVisible('#lesson-append'),true);
  assert.equal(await t.isDisabled('#lesson-append'),true);
  assert.match(await t.innerText('#lesson-applied-limits'),/Groups = 4/);
  assert.equal(await t.locator('#preview .ws-item').count(),6);
  assert.equal(await t.locator('#preview .ws-item .ws-prompts').count(),2);
  assert.equal(await t.locator('#preview .ws-item .ws-count-board').count(),2);
  const setup=await save(t,'#save');
  assert.equal(JSON.parse(setup.buffer).version,format);
  await t.click('#digital');const publicCopy=await save(t,'#download-digital');await t.keyboard.press('Escape');
  assert.doesNotMatch(publicCopy.buffer.toString(),/lesson-planner|modelPair|createWorksheetLessons|lesson-bounds|Teacher key/);
  for(const key of ['student','key']){
   await t.click('#'+key);
   const pages=await t.locator('#paper .ws-page').count();
   for(const format of ['Letter','A4']){
    const bytes=await t.pdf({format});
    assert.equal(bytes.toString('latin1').match(/\/Type\s*\/Page\b/g).length,pages);
    if(process.env.STUDIO_CHECK_PDF){
     const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');
     const loading=pdfjs.getDocument({data:new Uint8Array(bytes),verbosity:0}),doc=await loading.promise;
     let contents='';
     for(let i=1;i<=doc.numPages;i++)contents+=(await(await doc.getPage(i)).getTextContent()).items.map(x=>x.str).join(' ');
     const tight=contents.replace(/\s/g,'');
     for(const name of ['Exitcheck','Together','Review','Yourturn',active.code])assert.ok(tight.includes(name),name);
     assert.equal(/Teacherkey/i.test(tight),key==='key');await loading.destroy();
    }
   }
  }
  await t.click('#student');await t.click('#undo');assert.equal(await t.evaluate(()=>current.code),oldCode);
  await t.click('#redo');await t.selectOption('#version','1');assert.equal(await t.evaluate(()=>current.code),active.code);
  await t.reload();await load(setup);await t.selectOption('#version','1');assert.equal(await t.evaluate(()=>current.code),active.code);
  await p.goto(dataURL(publicCopy));await fit(p);await audit(p);
  assert.deepEqual(await p.locator('.practice-step').allTextContents(),['Together','Together','Your turn','Your turn','Review','Exit check']);
  await p.uncheck('#single');
  assert.equal(await p.locator('.problem .aid').count(),6);
  await p.fill('#name','EXAMPLE-LEARNER');await p.fill('#answer-6','12');await p.check('#help-6');
  await open(await save(p,'header .save'));
  assert.match(await t.innerText('#return-info'),/Version 2/);
  await t.click('#return-clear');await t.locator('.return-item').last().locator('label.check input').check();
  await t.selectOption('#retry-mode','coach');await t.click('#teach-selected');
  assert.match(await t.innerText('#teach-code'),/Version 2/);await t.locator('#teach-panel [data-teach=next]').click();
  assert.match(await t.innerText('#teach-preview'),/Exit check/);
  await t.locator('#teach-panel [data-teach=model]').click();
  assert.equal(await t.locator('#teach-preview svg').count(),1);
  await t.click('#teach-close');await t.click('#make-retry');
  const follow=await t.evaluate(()=>current);
  assert.equal(follow.cards.length,2);
  assert.equal(follow.cards[0].q,active.cards[5].q);assert.equal(follow.cards[1].a,4);
  assert.notEqual(follow.cards[1].math,follow.cards[0].math);assert.ok(follow.cards[1].n<=32);
  assert.doesNotMatch(JSON.stringify(follow),/EXAMPLE-LEARNER/);
  console.log('Number limits, chosen model, three versions, review, four print layouts, transfer to student HTML, saved work and follow-up passed.');
  await t.reload();await load(setup);await t.setViewportSize({width:320,height:720});
  const start=await t.evaluate(()=>current);
  await t.getByRole('button',{name:'Edit problem 3',exact:true}).click();
  assert.ok(await t.isChecked('#row-limits'));assert.ok(await t.isDisabled('#row-a'));
  assert.equal(await t.inputValue('#row-a'),'4');await t.uncheck('#row-limits');
  assert.ok(await t.isEnabled('#row-a'));await t.check('#row-limits');
  await t.fill('#row-tip','Use equal rows.');await t.click('#apply-row');
  assert.deepEqual(await t.evaluate(()=>current.s.items[2][4].bounds),start.s.items[2][4].bounds);
  await t.click('#undo');
  await t.click('#lesson-append');assert.equal(await field('destination').inputValue(),'append');
  await select('skill','parts');await fill('turn',2);await field('apply').click();
  assert.deepEqual(await t.evaluate(()=>current.cards.slice(0,6)),start.cards);assert.equal(await t.evaluate(()=>current.cards.length),8);
  await t.click('#undo');assert.equal(await t.evaluate(()=>current.code),start.code);
  await t.click('#lesson-revise');await layout();
  assert.equal(await field('min-0').inputValue(),'4');
  assert.equal(await field('max-2').inputValue(),'32');
  await t.keyboard.press('Escape');assert.equal(await t.evaluate(()=>current.code),start.code);
  await t.click('#refresh');
  const changed=await t.evaluate(()=>current);
  assert.deepEqual(changed.cards.slice(0,2),start.cards.slice(0,2));
  assert.notEqual(changed.code,start.code);
  assert.ok(changed.cards.every(c=>c.id==='share'||c.a===4&&c.n<=32));
  await newLesson();await t.locator('[data-pattern=check]').click();await select('copies',1);
  await fill('exit',1);
  await select('pattern-1','one');await fill('min-1',7);
  await field('apply').click();
  assert.equal(await t.evaluate(()=>current.cards[0].n),28);
  await t.getByRole('button',{name:'Swap problem 1'}).click();
  assert.match(await t.innerText('#warning'),/no unused alternative/);
  assert.equal(await t.locator('#preview .ws-item').count(),1);
  await t.click('#review-work');await t.click('#use-paper');await t.click('#return-all');
  await t.selectOption('#retry-mode','fresh');
  assert.equal(await t.isDisabled('#make-retry'),true);assert.match(await t.innerText('#retry-description'),/clear Keep/);
  await t.uncheck('#retry-limits');assert.equal(await t.isEnabled('#make-retry'),true);
  await fit(t);await audit(t);await t.click('#make-retry');
  assert.notEqual(await t.evaluate(()=>current.cards[0].math),'4 × 7 = □');
  await t.reload();await newLesson();await t.setViewportSize({width:600,height:330});
  await layout();
  assert.equal(await field('apply').isEnabled(),true);await field('cancel').click();
  assert.deepEqual(errors,[]);
  console.log('Editing and releasing limits, appending, undo, constrained refresh, one-fact recovery and '+audits+' axe scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
