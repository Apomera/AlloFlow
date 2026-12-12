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
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/strips');
   const old=await save(p,'#save');
   assert.equal(JSON.parse(old.buffer).version,'alloflow-math-worksheet/10');
   await load(old);await t.waitForFunction(()=>current.cards[0].strips);
   assert.equal(await t.evaluate(()=>current.code),await p.evaluate(()=>current.code));
   await p.goto(url('Students/Math-strips.html',process.argv[3]));
   await p.fill('#answer-1','6');await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/Student/);await t.click('#close-return');
   console.log('Edition 22 fraction setup and matching saved work opened offline.');
  }
  const batch=async()=>{
   await click('Edit several');await t.waitForFunction(()=>el('batch-dialog').open);
   assert.equal(await t.evaluate(()=>document.activeElement.id),'batch-filter');
  };
  const choose=(name,value)=>t.selectOption('#batch-'+name,String(value));
  const apply=async()=>{
   assert.equal(await t.innerText('#warning'),'');
   assert.ok(await t.isEnabled('#batch-apply'),await t.innerText('#batch-impact'));
   await t.click('#batch-apply');
   assert.equal(await t.innerText('#warning'),'');
   assert.equal(await t.evaluate(()=>document.activeElement.id),'batch');
  };
  const snap=()=>t.evaluate(()=>JSON.stringify(versions.map(v=>[v.s,v.code])));
  await t.goto(url('Worksheets.html')+'#sample/strips');await t.reload();
  const first=await snap();await batch();
  await choose('filter','together');await t.click('#batch-all');
  assert.equal(await t.innerText('#batch-count'),'2 selected · 2 shown');
  await choose('filter','turn');await t.focus('#batch-pick-2');await t.keyboard.press('Space');
  assert.match(await t.innerText('#batch-count'),/3 selected · 2 outside this filter/);
  await t.click('#batch-next');assert.equal(await t.evaluate(()=>document.activeElement.id),'batch-action');
  await choose('action','turn');
  assert.match(await t.innerText('#batch-impact'),/Change 3 problems/);
  await fit(t);await audit(t);await t.keyboard.press('Escape');assert.equal(await snap(),first);
  await batch();await choose('filter','together');await t.click('#batch-all');await choose('action','turn');
  await apply();await fit(t);const hidden=await snap();assert.notEqual(hidden,first);
  assert.equal(await t.locator('.ws-hidden-help').count(),2);
  await t.keyboard.press('Control+z');assert.equal(await snap(),first);
  await t.keyboard.press('Control+y');assert.equal(await snap(),hidden);
  await batch();await choose('filter','hidden');await t.click('#batch-all');await choose('action','show');
  await apply();assert.ok(await t.evaluate(()=>current.cards[0].prompts&&current.cards[0].strips));
  await t.click('#undo');assert.equal(await snap(),hidden);await t.click('#undo');assert.equal(await snap(),first);
  await batch();await choose('filter','turn');await t.click('#batch-all');await choose('action','adjust');
  for(const [key,v] of Object.entries({phase:'together',choices:3,style:2,steps:'skill',help:'guide'}))await choose(key,v);
  await fit(t);await audit(t);await apply();
  assert.ok(await t.evaluate(()=>current.cards.slice(2,4).every(c=>c.step==='together'&&c.prompts&&c.options.length===3&&c.strips)));
  await t.click('#undo');assert.equal(await snap(),first);
  console.log('Keyboard, filters, grouped help, custom settings, Cancel, Undo and Redo passed at 320 px.');
  await t.setViewportSize({width:1260,height:800});
  await t.evaluate(()=>{
   const one=[0,0,0,true,{id:'written',question:'Which labels show the shaded amount?',reading:'Which labels show the shaded amount?',
    mat:'strips',strips:[{parts:4,given:2,locked:true},{parts:8,given:0,locked:false}],tip:'HIDDEN NOTE',
    prompts:[{q:'HIDDEN STEP',answer:'PRIVATE ANSWER'}],reason:'PRIVATE KEY',options:['one half','two thirds','four eighths'],multiple:true,correct:[0,2]}];
   const two=[0,0,0,true,{id:'own',line:'2 + 3',unit:'',tip:'HIDDEN CLUE',mat:'jumps',jumps:{min:0,max:10,start:2,by:1}}];
   applySetup(sheets.restore({...sheets.base('bridge'),count:2,support:'plain',items:[one,two],choiceCount:3}));
  });
  const original=await snap();
  await batch();await t.check('#batch-pick-1');await choose('action','share');
  await audit(t);await apply();assert.ok(await t.evaluate(()=>current.cards[1].strips&&!current.cards[1].jumps));
  await t.click('#undo');assert.equal(await snap(),original);
  await batch();await t.click('#batch-all');await choose('action','hide');await apply();
  assert.doesNotMatch(await t.innerText('#preview'),/HIDDEN|PRIVATE/);
  await t.click('#preview .edit-row');assert.ok(await t.isChecked('#row-hide'));
  await t.uncheck('#row-hide');assert.match(await t.innerText('#draft-tip'),/HIDDEN NOTE/);
  await t.keyboard.press('Escape');
  const {setup,file}=await download('fade');
  assert.equal(JSON.parse(setup.buffer).version,await t.evaluate(()=>sheets.base('bridge').version));
  assert.match(setup.buffer.toString(),/HIDDEN NOTE/);
  assert.doesNotMatch(file.buffer.toString(),/HIDDEN|PRIVATE/);
  for(const size of ['Letter','A4']){
   const {pages,words}=await printed(t,size);
   assert.equal(pages,await t.evaluate(()=>current.pages.length));
   if(words){assert.doesNotMatch(words,/PRIVATE|HIDDEN/);assert.match(words,/onehalf/)}
  }
  await t.reload();await load(setup);await t.waitForFunction(()=>current.cards[0].hideHelp);
  await p.goto(dataURL(file));await fit(p);await audit(p);
  assert.equal(await p.locator('.mat,.step-fields,.hint').count(),0);
  await p.locator('#problem-1 input[type=checkbox][name="pick-1"]').first().check();await p.check('#help-1');
  await p.fill('#answer-2','5');await p.check('#help-2');
  const saved=await save(p,'header .save');assert.doesNotMatch(saved.buffer.toString(),/HIDDEN|PRIVATE/);
  await open(saved);assert.match(await t.innerText('#return-list'),/PRIVATE KEY/);
  assert.equal(await t.locator('#return-list .retry-hint input').first().inputValue(),'HIDDEN NOTE');
  await t.selectOption('#retry-mode','guided');await click('Create follow-up');
  assert.ok(await t.evaluate(()=>!!current.cards[0].strips&&!!current.cards[1].jumps&&current.cards[0].prompts[0].answer==='PRIVATE ANSWER'));
  await t.click('#undo');await open(saved);await t.selectOption('#retry-mode','alone');await click('Create follow-up');
  assert.ok(await t.evaluate(()=>!current.cards[1].options&&!current.cards[1].jumps&&current.cards[0].options.length===3));
  console.log('Custom mat copy, private help, scripted student work, Letter/A4, matching saved setup, guided and independent retries passed.');
  await t.evaluate(()=>applySetup(sheets.generate({...sheets.base('bridge'),review:'parts',count:20,copies:3})));
  const originalVersions=await snap();
  await t.selectOption('#version','1');assert.ok(await t.isDisabled('#batch'));
  await t.selectOption('#version','0');
  await batch();await t.click('#batch-range');await choose('from',2);await choose('to',8);
  await t.click('#batch-add-range');await choose('action','copy');
  assert.ok(await t.isDisabled('#batch-apply'));assert.match(await t.innerText('#batch-impact'),/27 problems/);
  await choose('action','keep');await t.click('#batch-all');await fit(t);await audit(t);
  await t.setViewportSize({width:320,height:690});await fit(t);await audit(t);
  const review=t.locator('#batch-after ul');await review.focus();await t.keyboard.press('End');
  await t.waitForFunction(()=>el('batch-after').querySelector('ul').scrollTop>0);
  await apply();assert.ok(await t.evaluate(()=>versions.every(v=>v.code===versions[0].code)));
  await t.click('#undo');assert.equal(await snap(),originalVersions);
  await t.evaluate(()=>applySetup(sheets.generate({...sheets.base('bridge'),count:5})));
  const old=await t.evaluate(()=>current.cards.map(c=>c.math));
  await batch();await t.check('#batch-pick-0');await t.check('#batch-pick-2');
  await choose('action','parallel');await choose('before','2');await apply();
  assert.ok(await t.evaluate(()=>current.cards.length===7&&current.cards[2].step==='turn'&&current.cards[3].step==='turn'));
  const extra=await t.evaluate(()=>current.cards.slice(2,4).map(c=>c.math));
  assert.ok(extra.every(q=>!old.includes(q)));
  await batch();await choose('filter','turn');await t.click('#batch-all');await choose('action','remove');
  await t.click('#batch-cancel');assert.equal(await t.evaluate(()=>current.cards.length),7);
  await t.click('#undo');assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>c.math)),old);
  await t.click('#own');await t.fill('#lines','2 * 3\n3 + 7\n5 - 1');const pasted=await snap();
  await batch();await t.check('#batch-pick-1');await choose('action','move');await choose('before',0);
  await apply();assert.equal(await t.evaluate(()=>current.cards[0].n),10);
  await t.click('#undo');assert.equal(await snap(),pasted);assert.ok(await t.evaluate(()=>own));
  assert.deepEqual(errors,[]);
  console.log('Whole-group limits, three versions, new practice, pasted questions, group moves and '+audits+' accessibility scans passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
