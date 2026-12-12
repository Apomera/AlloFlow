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

  const start=async hash=>{await t.goto('about:blank');await t.goto(url('Worksheets.html')+hash)};
  const code=()=>t.evaluate(()=>current.code);
  const field=async id=>{const n=t.locator('#'+id);if(!await n.evaluate(x=>x.open))await n.locator('summary').first().click()};
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/places');
   const old=await p.evaluate(()=>current.code);await p.click('#digital');await p.selectOption('#digital-aids','ask');
   await load(await save(p,'#backup-setup'));await t.waitForFunction(c=>current?.code===c,old);
   await p.goto(dataURL(await save(p,'#download-digital')));await p.click('#aid-mat-1 > summary');
   await p.fill('#digit-1-3','12');await p.fill('#answer-1','3735');await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/3735/);await t.click('#close-return');
   console.log('Restored the earlier worksheet, matching code, place entries and teacher review.');
   await start('');
  }
  const old=await code();
  await click('Find a skill');await t.fill('#guide-query','23 x 4');await t.press('#guide-query','Enter');
  assert.match(await t.innerText('#guide-proof'),/92/);await inspect(t);await click('Preview lesson');
  assert.equal(await t.inputValue('#lesson-skill'),'splitTimes');
  assert.match(await t.innerText('#lesson-model-card'),/23 × 4 = 92/);
  await field('lesson-limit-panel');
  await t.selectOption('#lesson-pattern-1','one');assert.equal(await t.inputValue('#lesson-min-1'),'4');
  await t.fill('#lesson-min-1','3');assert.ok(await t.isVisible('#lesson-sample-note'));
  assert.match(await t.innerText('#lesson-sample-note'),/23 × 4 = □/);
  await t.fill('#lesson-min-1','4');assert.ok(!await t.isVisible('#lesson-sample-note'));
  assert.match(await t.innerText('#lesson-model-card'),/23 × 4 = 92/);
  assert.ok(await t.isEnabled('#lesson-apply'));await t.selectOption('#lesson-copies','3');
  await field('lesson-guided');await t.check('#lesson-optional');await inspect(t);
  assert.equal(await code(),old);await t.click('#lesson-apply');
  assert.ok(await t.evaluate(()=>versions.length===3&&versions.every(p=>
   p.model.a===23&&p.cards.every(c=>c.id==='splitTimes'&&c.b===4&&c.a!==23&&c.a!==20)&&
   p.cards[0].prompts&&!p.cards.at(-1).prompts)));
  const changed=await code();await click('Undo');assert.equal(await code(),old);
  await click('Redo');assert.equal(await code(),changed);
  const {setup,file}=await download('ask');
  assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/25');
  assert.doesNotMatch(file.buffer.toString(),/GroupTasks|GroupArt|groupQuestion|Show solution|Teacher notes/);
  await p.goto(dataURL(file));await p.click('#aid-solution-0 > summary');
  assert.match(await p.innerText('#model'),/turn the array/);
  assert.equal(await p.locator('#model .place-slide:visible').count(),1);await inspect(p);
  console.log('Exact search, reversed factors, guided tools, three versions with number limits, Undo, Redo and export passed.');

  const samples=[
   ['arrays','fiveGroups','7 × 4 = 28',/5 × 4 = 20/],
   ['products','splitTimes','4 × 23 = 92',/4 × 20 = 80/],
   ['shares','shareTrade','72 ÷ 3 = 24',/12 ÷ 3 = 4/]
  ];
  for(const [id,skill,example,method] of samples){
   await start('#sample/'+id);
   assert.equal(await t.evaluate(()=>current.model.id),skill);
   await t.click('#teach-sheet');
   const stage=t.locator('#teach-preview');
   assert.equal(await stage.locator('.class-proof').count(),0);
   for(const name of ['Show hint','Ask step 1','Show step 1','Ask step 2','Show step 2']){
    await click(name);
    assert.equal(await stage.locator('.class-proof').count(),0);
    assert.ok(!(await stage.innerText()).includes(example));
    assert.ok(await stage.locator('svg.group-art').isVisible());
   }
   await click('Show solution');assert.ok((await stage.innerText()).includes(example));
   assert.match(await stage.innerText(),method);await inspect(t);await t.click('#teach-close');
  }
  await start('#sample/exchange');const original=await code();await t.click('#lesson-revise');
  assert.equal(await t.inputValue('#lesson-topic'),'exchange');
  assert.match(await t.innerText('#lesson-model-card'),/69 ÷ 3 = □[\s\S]*72 ÷ 3 = □/);
  await t.selectOption('#lesson-sequence','1');
  assert.match(await t.innerText('#lesson-model-card'),/72 ÷ 3 = □[\s\S]*69 ÷ 3 = □/);
  await t.selectOption('#lesson-copies','6');await t.selectOption('#lesson-version','5');
  await inspect(t);await t.click('#lesson-apply');
  assert.equal(await t.evaluate(()=>new Set(versions.map(p=>p.code)).size),6);
  assert.ok(await t.evaluate(()=>current.cards[0].demo.id==='shareTrade'&&current.cards[1].demo.id==='shareTens'));
  const sixth=await code();assert.equal(await t.inputValue('#version'),'5');
  assert.notEqual(sixth,await t.evaluate(()=>versions[0].code));
  const both=await download('ask');
  await p.goto(dataURL(both.file));
  assert.equal(await p.locator('#problem-1 .place-result:visible').count(),0);
  assert.equal(await p.locator('#problem-1 .step-buttons label').count(),2);
  await p.click('#problem-1 details[data-aid=demo-solution] > summary');await inspect(p);
  // Choosing on-demand aids is a separate setting. Undo it without
  // moving a teacher who is looking at Version 6 to Version 1.
  await click('Undo');assert.equal(await code(),sixth);assert.equal(await t.inputValue('#version'),'5');
  assert.equal(await t.inputValue('#digital-aids'),'same');
  await click('Undo');assert.equal(await code(),original);
  await click('Redo');assert.equal(await code(),sixth);
  await click('Redo');assert.equal(await code(),sixth);assert.equal(await t.inputValue('#digital-aids'),'ask');
  await t.selectOption('#version','3');const fourth=await code();
  await click('Undo');assert.equal(await code(),sixth);
  await click('Redo');assert.equal(await code(),fourth);
  console.log('Three classroom models, no early solution, exchange comparison, reverse order, six versions and covered examples passed.');

  await p.emulateMedia({media:'print'});await p.setViewportSize({width:700,height:960});
  let pages=0;
  for(const id of ['arrays','products','shares','exchange'])for(const key of [false,true]){
   const path=key?id[0].toUpperCase()+id.slice(1)+'Key.html':'Students/Math-'+id+'-print.html';
   await p.goto(url(path));const expected=await p.locator('.ws-page').count();
   assert.ok(expected>0);assert.ok(await p.locator('.group-art').count()>0);
   assert.equal(await p.locator('.group-fields input').count(),key?0:4);
   for(const format of ['A4','Letter']){
    const q=await printed(p,format);assert.equal(q.pages,expected,path+' '+format);pages+=q.pages;
    if(q.words&&id==='shares'){
     if(key)assert.match(q.words,/75÷3=25/);else assert.doesNotMatch(q.words,/75÷3=25/);
    }
   }
  }
  console.log(pages+' printed pages checked across 16 PDFs, 320 pixel layout and '+audits+' automated accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
