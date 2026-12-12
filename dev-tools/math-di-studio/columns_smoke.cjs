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
   await p.goto(url('Worksheets.html',process.argv[3]));
   await p.evaluate(()=>{
    const d=sheets.lessons.defaults('parts');d.copies=6;d.bounds[0]=[8,8];applySetup(sheets.lessons.build(d));
   });
   const codes=await p.evaluate(()=>versions.map(v=>v.code));
   assert.equal(new Set(codes).size,4);
   await load(await save(p,'#save'));await t.waitForFunction(()=>versions.length===6);
   assert.deepEqual(await t.evaluate(()=>versions.map(v=>v.code)),codes);
   await t.selectOption('#version','4');const old=await download();
   await load(old.setup);assert.deepEqual(await t.evaluate(()=>versions.map(v=>v.code)),codes);
   await p.evaluate(()=>applySetup(sheets.generate({...sheets.base('bridge'),support:'plain'})));
   await p.click('#worked-examples');await p.selectOption('#demo-position','1');
   await p.selectOption('#demo-source','own');await p.fill('#demo-equation','52 - 27');await p.fill('#demo-story','');
   await p.fill('#demo-cue','Compare the ones.');await p.click('#demo-apply');
   const code=await p.evaluate(()=>current.code);
   await p.getByRole('button',{name:'Digital HTML',exact:true}).click();const prior=await save(p,'#backup-setup');
   assert.equal(JSON.parse(prior.buffer).version,'alloflow-math-worksheet/13');
   const sheet=await save(p,'#download-digital');
   await p.goto(dataURL(sheet));await p.fill('#answer-1','15');
   const work=await save(p,'header .save');
   await load(prior);await t.waitForFunction(()=>current?.cards[1].demo?.a===52);
   assert.equal(await t.evaluate(()=>current.code),code);assert.equal(await t.evaluate(()=>current.cards[1].demo.pictureId),'');
   await open(work);assert.match(await t.innerText('#return-list'),/15/);await t.click('#close-return');
   console.log('Original six version codes and old custom example with matching work passed.');
  }
  await t.goto(url('Worksheets.html')+'#sample/regroup');await t.reload();
  const code=await t.evaluate(()=>current.code);assert.equal(await t.locator('#preview .ws-column-example').count(),2);
  assert.equal(await t.locator('#skill option').count(),39);await audit(t);await fit(t);
  for(const key of [false,true]){
   await p.goto(url(key?'RegroupKey.html':'Students/Math-regroup-print.html'));
   assert.equal(await p.locator('.ws-page').count(),3);assert.equal(await p.locator('.ws-column-example').count(),2);
   for(const fmt of ['Letter','A4']){
    const {pages,words}=await printed(p,fmt);assert.equal(pages,3);
    if(process.env.STUDIO_CHECK_PDF){
     assert.match(words,/52−27=25/);assert.match(words,/Open1ten412/);
     assert.equal(words.includes('64−38=26'),key);assert.equal(words.includes('Lookfor'),key);
    }
   }
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async selector=>{await p.click(selector);return p.evaluate(()=>window.lastUtterance)};
  await p.goto(url('Students/Math-regroup.html'));await fit(p);await audit(p);
  assert.equal(await p.getAttribute('body','data-code'),code);
  const demo=p.locator('#problem-2 .worked-demo'),next=()=>demo.locator('[data-demo=next]').press('Enter');
  const example='#problem-2 .worked-demo .listen',practice='#problem-2 .practice-title .listen';
  const visible=()=>demo.locator('.place-slide:visible').innerText();
  const proof=demo.locator('.place-result');
  await p.click('#aid-demo-solution-1 summary');assert.equal(await p.locator('#problem-1 .place-slide').count(),3);
  await p.locator('#problem-1 [data-demo=next]').press('Space');
  await p.click('#problem-1 .stepper .primary');
  assert.doesNotMatch(await listen(example),/12 ones|equals 25/);
  await p.focus('#aid-demo-solution-2 summary');await p.keyboard.press('Space');
  assert.match(await visible(),/5 tens and 2 ones/);assert.ok(!await proof.isVisible());
  await next();assert.match(await visible(),/4 tens and 12 ones/);
  const spoken=await listen(example);
  assert.match(spoken,/4 tens and 12 ones/);assert.doesNotMatch(spoken,/equals 25|2 tens and 5 ones|64 minus/);
  assert.doesNotMatch(await listen(practice),/52 minus|12 ones/);
  await fit(p);await audit(p);
  await p.goto(dataURL(await save(p,'header .save')));
  assert.match(await visible(),/4 tens and 12 ones/);assert.ok(!await proof.isVisible());
  assert.equal(await p.inputValue('#answer-2'),'');assert.equal(await p.innerText('#count'),'0 of 6 answered');
  const record=()=>p.evaluate(()=>JSON.parse(document.querySelector('#math-work').content.textContent));
  assert.doesNotMatch(JSON.stringify(await record()),/exampleStep|12 ones|52 − 27|5 tens/);
  await next();assert.match(await visible(),/4 tens and 5 ones/);
  await next();assert.match(await visible(),/2 tens and 5 ones/);
  assert.match(await listen(example),/52 minus 27 equals 25/);
  await demo.locator('[data-demo=back]').press('Space');assert.ok(!await proof.isVisible());
  await p.click('#aid-demo-solution-2 summary');assert.doesNotMatch(await listen(example),/4 tens and 5 ones/);
  const board=p.locator('#problem-2 .place-board'),move=key=>board.locator('[data-place="'+key+'"]').press('Space');
  const now=()=>board.locator('.place-now').inputValue();
  await p.click('#aid-mat-2 summary');await move('open');await move('keep');assert.equal(await now(),'5,14');
  for(let i=0;i<8;i++)await move('take-one');
  for(let i=0;i<3;i++)await move('take-ten');
  assert.equal(await now(),'2,6');assert.equal(await p.inputValue('#answer-2'),'');
  await p.fill('#answer-2','26');await p.click('#display');await p.selectOption('#size','xl');
  await p.selectOption('#theme','dark');await p.check('#spaced');await p.click('#aid-demo-solution-2 summary');
  await fit(p);await audit(p);
  const saved=await save(p,'header .save');await p.goto(dataURL(saved));
  assert.match(await visible(),/4 tens and 5 ones/);
  assert.equal(await now(),'2,6');assert.equal(await p.inputValue('#answer-2'),'26');
  await p.click('#problem-2 .stepper [data-move="0"]');
  assert.match(await p.innerText('#problem-1 .place-slide:visible'),/5 tens and 1 one/);
  await p.selectOption('#part-view','all');assert.equal(await p.locator('#problem-3 .place-board,#problem-3 .aid').count(),0);
  await open(saved);await t.selectOption('#return-show','keptBlock');
  const row=t.locator('.return-item:visible');assert.equal(await row.count(),1);
  assert.match(await row.innerText(),/My step · 5 tens and 14 ones/);
  assert.match(await row.innerText(),/Now · 2 tens and 6 ones/);
  assert.match(await row.innerText(),/Which ones and tens have you removed/);
  await audit(t);await fit(t);await t.click('#close-return');
  console.log('Student and key Letter and A4, keyboard, private example progress, speech, dark theme and saved step review passed.');

  await t.evaluate(()=>{
   const d=sheets.lessons.defaults('regroupAdd');d.copies=6;d.bounds[0]=[52,52];applySetup(sheets.lessons.build(d));
  });
  assert.match(await t.innerText('#status'),/same facts/);
  assert.equal(await t.evaluate(()=>new Set(versions.map(p=>p.code)).size),6);
  await t.selectOption('#version',{index:5});
  const variant=await download('ask');await p.goto(dataURL(variant.file));await p.click('#aid-solution-0 summary');
  assert.equal(await p.locator('.example .place-slide').count(),4);await fit(p);await audit(p);
  const fallback=await browser.newContext({javaScriptEnabled:false,offline:true,viewport:{width:320,height:740}});
  const plain=await fallback.newPage();await plain.goto(url('Students/Math-regroup.html'));
  await plain.click('#aid-demo-solution-2 summary');assert.equal(await plain.locator('#problem-2 .place-slide:visible').count(),4);
  assert.ok(await plain.locator('#answer-2').isEditable());await fit(plain);await fallback.close();
  console.log('Six distinct versions, addition, script-free use and '+audits+' automated accessibility scans passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
