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

  const jump=async id=>{await t.goto('about:blank');await t.goto(url('Worksheets.html')+'#sample/'+id)};
  const code=()=>t.evaluate(()=>current.code);
  const questions=()=>t.evaluate(()=>current.cards.map(c=>c.q));
  const preview=()=>t.locator('#lesson-cards .lesson-question').allInnerTexts();
  const row=field=>t.locator('#lesson-'+field);
  const revise=()=>t.click('#lesson-revise');
  const apply=()=>t.click('#lesson-apply');
  const details=()=>t.click('#lesson-changes summary');
  await jump('places');
  const prior=await code(),math=await questions();
  await revise();
  assert.equal(await row('reuse').isChecked(),true);
  assert.deepEqual(await preview(),math);
  assert.match(await row('delta').innerText(),/6 of 6/);
  await details();
  assert.match(await row('wording').innerText(),/Trade through zeros/);
  await row('heading').uncheck();
  assert.doesNotMatch(await row('wording').innerText(),/Trade through zeros/);
  await row('heading').check();
  await row('deal').click();
  assert.ok(!await row('reuse').isChecked());
  assert.notDeepEqual(await preview(),math);
  await row('reuse').focus();await t.keyboard.press('Space');
  assert.deepEqual(await preview(),math);
  await t.click('#lesson-guided summary');
  await row('answers').selectOption('3');
  await row('prompts').selectOption('decision');await row('digit-start').selectOption('copy');
  assert.deepEqual(await preview(),math);
  assert.match(await row('effect').innerText(),/settings changed · 1, 2/);
  await row('copies').selectOption('3');
  await row('version').selectOption('2');
  assert.match(await row('delta').innerText(),/New version/);
  await row('version').selectOption('0');
  await inspect(t);
  for(const [width,height] of [[900,650],[640,360],[1350,850]]){
   await t.setViewportSize({width,height});await inspect(t);
  }
  assert.equal(await code(),prior);
  await apply();
  assert.deepEqual(await questions(),math);
  assert.ok(await t.evaluate(()=>versions.length===3&&versions.every(p=>p.cards.slice(0,2).every(c=>
   c.options.length===3&&c.decision&&c.digits.given.every(x=>x===null)))&&current.title==='Trade through zeros'));
  const revised=await code();assert.notEqual(revised,prior);
  await click('Undo');assert.equal(await code(),prior);
  await click('Redo');assert.equal(await code(),revised);
  const {setup,file}=await download('ask');
  await p.goto(dataURL(file));
  assert.equal(await p.locator('.problem').count(),6);
  const html=file.buffer.toString();
  assert.equal((html.match(/3735/g)||[]).length,1);
  assert.equal(await p.locator('#problem-1 .pick-text').filter({hasText:'3735'}).count(),1);
  assert.equal(await p.locator('.picks input:checked').count(),0);
  assert.doesNotMatch(html,/Keep numbers that still fit|5002 − 1267 = 3735|Teacher key|id="lesson-retain"|data-correct/);
  await jump('places');await load(setup);
  await t.waitForFunction(code=>current.code===code,revised);
  await revise();assert.deepEqual(await preview(),math);
  await row('turn').fill('4');assert.match(await row('delta').innerText(),/6 of 6.+2 new/);
  assert.equal(await t.locator('#lesson-cards .lesson-origin').count(),4);
  await row('cancel').click();assert.equal(await code(),revised);
  console.log('Exact questions, no unstated reroll, typed model and title, changed supports, new version preview, Undo and re-open passed.');
  await jump('writing');
  await t.setViewportSize({width:320,height:740});
  const original=await code(),custom=await questions();
  await revise();assert.deepEqual(await preview(),custom);
  assert.ok(await row('extra').isChecked());assert.match(await row('extra-text').innerText(),/5, 6/);
  await row('turn').fill('1');
  assert.deepEqual(await preview(),custom.filter((_,i)=>i!==3));
  assert.match(await row('removed').innerText(),/4/);
  await row('extra').uncheck();
  assert.equal((await preview()).length,3);
  assert.match(await row('removed').innerText(),/4, 5, 6/);
  await row('extra').check();await row('turn').fill('24');
  assert.ok(await row('apply').isDisabled());await row('shorten').click();
  assert.equal((await preview()).length,24);await inspect(t);
  await row('turn').fill('1');
  await apply();
  assert.ok(await t.evaluate(()=>current.cards.at(-1).written&&current.cards.at(-1).n==='44'&&
   current.cards.at(-1).room.kind==='ruled'&&current.cards[1].room.kind==='grid'));
  await click('Undo');assert.equal(await code(),original);
  await jump('path');await revise();
  assert.ok(!await row('reuse').isVisible());assert.match(await row('delta').innerText(),/8 of 8/);
  await row('sequence').selectOption('1');
  await inspect(t);await row('cancel').click();
  await jump('places');await t.click('#lesson-append');
  assert.ok(!await row('retain').isVisible());await row('cancel').click();
  console.log('Added reflections, writing spaces, fixed number warnings, capacity, pair comparison and append controls passed with '+audits+' accessibility scans.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
