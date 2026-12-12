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
  const send=async file=>{
   await p.setInputFiles('#entries-file',file);
   await p.waitForFunction(()=>document.getElementById('entry-error').textContent||!document.getElementById('entry-choice').hidden);
   return p.innerText('#entry-error');
  };
  const small=async()=>({...await save(p,'#entries-save'),mimeType:'application/json'});
  const use=async file=>{
   assert.equal(await send(file),'');assert.equal(await p.evaluate(()=>document.activeElement.id),'entry-summary');
   await p.click('#entries-use');
   assert.ok(await p.isVisible('#entry-resume'));
  };
  const mock=values=>({name:'My-math-answers.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(values))});
  const getWork=async file=>JSON.parse(file.buffer.toString('utf8').split('<template id="math-work">')[1].split('</template>')[0]);
  await t.goto(url('Worksheets.html')+'#groups/plan');
  await t.waitForSelector('#lesson-planner[open]');const prior=await t.evaluate(()=>current.code);
  await t.goto(url('Worksheets.html')+'#sample/writing');
  assert.ok(await t.isVisible('#lesson-planner'));assert.equal(await t.evaluate(()=>current.code),prior);
  await t.keyboard.press('Escape');await t.waitForSelector('#linked-sheet');
  await t.click('#linked-stay');assert.match(t.url(),/#groups\/plan$/);assert.equal(await t.evaluate(()=>current.code),prior);
  await t.click('#customize summary');await t.fill('#title','Keep this title');
  await t.goto(url('Worksheets.html')+'#sample/doubles');
  await t.waitForSelector('#linked-sheet');assert.equal(await t.inputValue('#title'),'Keep this title');await inspect(t);
  await t.click('#linked-open');await t.waitForFunction(()=>current?.s.skill==='doubles');
  await t.click('#undo');assert.equal(await t.inputValue('#title'),'Keep this title');
  await t.click('#redo');assert.equal(await t.evaluate(()=>current.s.skill),'doubles');
  console.log('Same-tab links kept a live planning dialog, protected teacher edits and allowed Undo and Redo.');
  assert.equal(await t.evaluate(()=>current.code),await t.evaluate(()=>sampleSets.find(s=>s.id==='doubles').code));
  const old=process.argv[3];
  if(old){
   await p.goto(url('Students/Math-doubles.html',old));
   await p.fill('#name','Example learner');await p.fill('#answer-1','12');await p.check('#mark-1-16');await p.check('#help-1');
   const earlier=await save(p,'header .save');
   await p.goto(url('Students/Math-doubles.html'));await p.click('#work-files summary');
   await use(earlier);assert.equal(await p.inputValue('#answer-1'),'12');assert.ok(await p.isChecked('#mark-1-16'));
   assert.deepEqual(JSON.parse((await small()).buffer),await getWork(earlier));
   console.log('Opened a saved Edition 34 file from a blank student copy and verified every entry.');
  }
  await p.goto(url('Students/Math-doubles.html'));
  await p.fill('#name','EXAMPLE_829');
  await p.check('#mark-1-1');await p.check('#mark-1-8');await p.locator('#problem-1 .step-picks input').first().check();
  await p.fill('#answer-1','12');
  await p.click('#problem-1 .stepper .primary');await p.check('#help-2');await p.check('#mark-2-0');
  await p.click('#problem-2 .working summary');
  const note='\n </template><img src=x onerror="window.untrusted=true"> & ③\n  34\n+ 12';
  await p.fill('#steps-2',note);
  assert.ok(await p.isVisible('header .save-reminder'));
  await p.click('#entries-jump');assert.equal(await p.evaluate(()=>document.activeElement.id),'entries-open');
  const saved=await small(),json=JSON.parse(saved.buffer);
  assert.match(saved.name,/^My-math-[A-Z0-9]{7}-V1-answers\.json$/);
  assert.doesNotMatch(saved.buffer.toString(),/EXAMPLE_828|<img|<script|teacher|5 \+ 5|question|prompt.*answer.*proof/);
  assert.ok(await p.isHidden('header .save-reminder'));
  const web=await save(p,'header .save');
  assert.deepEqual(await getWork(web),json);assert.ok(saved.buffer.length<web.buffer.length/20);
  assert.equal(json.rows[1].steps,note);assert.ok(json.rows[1].help);assert.deepEqual(json.rows[0].parts,['None']);
  await inspect(p);
  await open(saved);assert.match(await t.innerText('#return-info'),/1 of 8 answered · 1 marked for help/);
  assert.ok((await t.innerText('#return-list')).includes('window.untrusted'));
  assert.equal(await t.locator('#return-list img').count(),0);
  await inspect(t);await t.click('#close-return');
  console.log('JSON matches the inert HTML record. Reopening and teacher review preserved text and ignored markup.');
  await p.fill('#answer-2','KEEP_UNTIL_READY');await p.check('#mark-2-7');
  assert.equal(await send(saved),'');await inspect(p);
  assert.match(await p.innerText('#entry-summary'),/EXAMPLE_829.+1 of 8 answered/);
  await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'entries-cancel');
  await p.keyboard.press('Enter');assert.equal(await p.inputValue('#answer-2'),'KEEP_UNTIL_READY');
  await send(saved);await p.fill('#answer-2','CHANGED_AGAIN');await p.click('#entries-use');
  assert.match(await p.innerText('#entry-error'),/made changes/);assert.equal(await p.inputValue('#answer-2'),'CHANGED_AGAIN');
  await p.click('#display');await p.selectOption('#theme','dark');await p.selectOption('#size','xl');await p.check('#spaced');
  for(const bad of [{support:'other'},{version:2},{rows:json.rows.slice(1)},{rows:[...json.rows.slice(0,-1),{...json.rows.at(-1),answer:42}]}]){
   assert.match(await send(mock({...json,...bad})),/has not changed/);
   assert.equal(await p.inputValue('#answer-2'),'CHANGED_AGAIN');assert.ok(await p.isChecked('#mark-2-7'));
  }
  await inspect(p);await use(saved);
  assert.ok(await p.isChecked('#spaced'));assert.equal(await p.inputValue('#theme'),'dark');
  assert.equal(await p.inputValue('#answer-2'),'');assert.ok(!await p.isChecked('#mark-2-7'));
  assert.equal(await p.getAttribute('#problem-2 [data-pair=undo]','aria-disabled'),'true');
  assert.equal(await p.inputValue('#steps-2'),note);assert.ok(await p.isVisible('#steps-2'));
  assert.equal(await p.locator('#problems img').count(),0);assert.ok(!await p.evaluate(()=>window.untrusted));
  await p.click('#entry-resume');assert.equal(await p.evaluate(()=>document.activeElement.id),'title-2');
  assert.ok(await p.isHidden('header .save-reminder'));
  const web2=await save(p,'header .save');assert.deepEqual(await getWork(web2),json);
  assert.doesNotMatch(web2.buffer.toString(),/CHANGED_AGAIN|KEEP_UNTIL_READY/);
  await p.check('#warn-leave');
  const warning=()=>p.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true})));
  assert.equal(await warning(),false);await p.uncheck('#help-2');assert.ok(await warning());
  await small();assert.equal(await warning(),false);
  await p.uncheck('#warn-leave');await inspect(p);
  console.log('Cancel, stale selections, wrong version, changed supports, damaged last row, no old Undo moves, display preferences and optional leave reminder passed.');
  for(const [file,move,extra] of [
   ['Math-writing','[data-place=add-one]','[data-place=keep]'],['Math-jumps','[data-jump=right]'],
   ['Math-strips','[data-strip=add][aria-disabled=false]'],['Math-counters','[data-counter=more]']
  ]){
   await p.goto(url('Students/'+file+'.html'));await p.click('#work-files summary');
   const blank=await small();
   const tool=p.locator('.problem').filter({has:p.locator(move)}).first();
   if(await tool.locator('details[data-aid=mat]:not([open])').count())await tool.locator('details[data-aid=mat] summary').click();
   await tool.locator(move).first().click();
   if(extra)await tool.locator(extra).click();
   const sample=await small();assert.ok(!sample.buffer.equals(blank.buffer));
   assert.ok(JSON.parse(sample.buffer).rows.some(row=>row.mat.some(Boolean)));
   await use(blank);assert.ok((await small()).buffer.equals(blank.buffer));
   await use(sample);assert.ok((await small()).buffer.equals(sample.buffer));
   await fit(p);
  }
  console.log('Kept blocks, jumps, strips and counters restored from empty copies. '+audits+' automated accessibility checks passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
