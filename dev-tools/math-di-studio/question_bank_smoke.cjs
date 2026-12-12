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

  const start=async (hash='')=>{await t.goto('about:blank');await t.goto(url('Worksheets.html')+hash)};
  const code=()=>t.evaluate(()=>current?.code);
  const set=(name,value)=>t.selectOption('#bank-'+name,value);
  const importFile=file=>t.setInputFiles('#bank-file',{...file,mimeType:'application/json'});
  const raw=text=>importFile({name:'Synthetic.json',buffer:Buffer.from(text)});
  const initial=await code();
  await click('Add from a set');await inspect(t);
  assert.ok(await t.locator('#bank-open').evaluate(e=>document.activeElement===e));
  await raw('{"format":"math-work/1","name":"Leave this out"}');
  await t.waitForFunction(()=>el('bank-error').textContent.includes('student work'));
  assert.doesNotMatch(await t.innerText('#bank-dialog'),/Leave this out/);
  assert.ok(await t.isDisabled('#bank-apply'));
  await raw('<html>unrelated content</html>');await t.waitForFunction(()=>el('bank-error').textContent.includes('Save setup'));
  await raw('x'.repeat(262145));assert.match(await t.innerText('#bank-error'),/256/);
  await set('sample','places');
  await t.fill('#bank-query','5,002-1267');
  assert.equal(await t.locator('#bank-list label:visible').count(),1);
  await t.click('#bank-next');assert.ok(await t.locator('#bank-destination').evaluate(e=>e===document.activeElement));
  assert.ok(await t.locator('#bank-dialog').evaluate(d=>{
   const top=d.getBoundingClientRect(),head=d.querySelector('.dialog-head').getBoundingClientRect(),end=d.querySelector('.dialog-foot').getBoundingClientRect();
   const view=d.querySelector('#bank-destination').getBoundingClientRect();
   return !d.scrollTop&&head.top>=top.top-1&&end.bottom<=top.bottom+1&&view.top>head.bottom&&view.bottom<end.top;
  }));
  await t.click('#bank-previous');assert.ok(await t.locator('#bank-query').evaluate(e=>e===document.activeElement));
  await t.fill('#bank-query','');await set('show','phase-together');
  await t.click('#bank-select');assert.match(await t.innerText('#bank-status'),/^2 selected/);
  assert.equal(await t.locator('#bank-list label:visible').count(),2);
  await set('show','phase-exit');assert.match(await t.innerText('#bank-status'),/2 hidden/);
  await set('mode','review');assert.ok(!await t.isVisible('#bank-demo'));await inspect(t);
  await t.click('#bank-look summary');assert.match(await t.innerText('#bank-result'),/Review/);
  await set('show','all');await set('mode','keep');await set('at','1');await t.check('#bank-demo');
  await t.click('#bank-section summary');await t.check('#bank-page');
  await t.fill('#bank-heading','Trade in columns');
  await t.fill('#bank-directions','Tell a partner how many are left after the first trade.');
  await t.waitForFunction(()=>!el('bank-apply').disabled);
  assert.match(await t.innerText('#bank-result'),/5002 − 1267/);
  for(const size of [[880,670],[660,360],[320,740]]){
   await t.setViewportSize({width:size[0],height:size[1]});await inspect(t);
  }
  assert.equal(await code(),initial);await t.focus('#bank-apply');await t.keyboard.press('Enter');
  const assembled=await code();assert.notEqual(assembled,initial);
  assert.ok(await t.evaluate(()=>current.cards.length===6&&current.cards[1].section.title==='Trade in columns'&&
   current.cards[1].pageBefore&&current.cards[1].demo.proof==='4003 − 1578 = 2425'&&
   current.cards[1].digits.given[0]==='5002'&&current.cards[2].digits.given.every(x=>x===null)));
  await click('Undo');assert.equal(await code(),initial);await click('Redo');assert.equal(await code(),assembled);
  const {setup,file}=await download('ask');
  assert.doesNotMatch(file.buffer.toString(),/question_bank|Add from a set|3735|Teacher key|id="bank-|Leave this out/);
  await p.goto(dataURL(file));
  assert.equal(await p.locator('.problem').count(),6);
  if(await p.locator('#part-view').count())await p.selectOption('#part-view','all');
  else if(await p.isChecked('#single'))await p.uncheck('#single');
  await p.fill('#answer-2','3735');const saved=await save(p,'header .save');
  await open(saved);assert.match(await t.innerText('#return-list'),/3735/);await t.click('#close-return');
  const pages=await t.evaluate(()=>current.pages.length);
  for(const label of ['Student copy','Worked key']){
   await click(label);
   for(const fmt of ['A4','Letter']){
    const q=await printed(t,fmt);assert.equal(q.pages,pages);
    if(q.words)assert.equal(q.words.includes('3735'),label==='Worked key');
   }
  }
  await start();await load(setup);await t.waitForFunction(old=>current.code===old,assembled);
  assert.match(await t.innerText('#preview'),/Trade in columns/);
  await click('Add from a set');await set('sample','places');
  assert.match(await t.innerText('#bank-list'),/Repeated problem/);
  await set('show','new');assert.equal(await t.locator('#bank-list label:visible').count(),4);
  await t.keyboard.press('Escape');assert.equal(await code(),assembled);
  console.log('Sample, shared and blank columns, inserted model, page break, both print sizes, teaching key, setup and matched return passed.');
  const prev=process.argv[3]||process.argv[2];
  await p.goto(url('Worksheets.html',prev)+'#sample/places');
  await p.selectOption('#copies','3');await p.selectOption('#version','2');
  const chosen=await p.evaluate(()=>current.cards.slice(0,2).map(c=>c.proof));
  const teacher=await save(p,'#save');
  await start();await t.selectOption('#copies','3');await t.selectOption('#version','1');
  assert.ok(await t.isDisabled('#open-bank'));await t.selectOption('#version','0');
  const unchanged=await code();await click('Add from a set');await importFile(teacher);
  await t.waitForSelector('#bank-version');await set('version','2');await set('show','phase-together');
  await t.click('#bank-select');await set('mode','review');await inspect(t);
  await t.click('#bank-apply');
  assert.deepEqual(await t.evaluate(()=>versions.map(p=>p.cards.slice(-2).map(c=>c.proof))),Array(3).fill(chosen));
  assert.ok(await t.evaluate(()=>versions.every(p=>p.cards.slice(-2).every(c=>!c.tip&&!c.prompts&&!c.digits&&!c.demo&&c.step==='review'))));
  await click('Undo');assert.equal(await code(),unchanged);
  await t.fill('#count','23');await t.waitForFunction(()=>current.cards.length===23);
  const full=await code();await click('Add from a set');await set('sample','places');await t.click('#bank-select');
  assert.match(await t.innerText('#bank-issue'),/1 more/);assert.ok(await t.isDisabled('#bank-apply'));
  await t.click('#bank-clear');await t.locator('#bank-list input').first().check();
  assert.ok(await t.isEnabled('#bank-apply'));
  await t.click('#bank-cancel');assert.equal(await code(),full);
  await click('Add from a set');assert.equal(await t.locator('#bank-list input').count(),0);
  assert.ok(await t.isDisabled('#bank-apply'));
  await t.click('#bank-close');
  console.log('Prior setup, version selection, retained numbers in three copies, keyboard use, independent review, capacity and '+audits+' accessibility checks passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
