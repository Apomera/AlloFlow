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
  await p.addInitScript(()=>{
   const mock=new EventTarget();window.said=[];
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.said.push(u.text);u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const student=id=>url('Students/Math-'+id+'.html');
  const board=p.locator('#problem-1 .group-board');
  const say=()=>p.evaluate(()=>window.said.at(-1));
  const clickBoard=name=>board.getByRole('button',{name,exact:true}).click();
  const entry=i=>board.locator('#part-1-'+i);
  const marks=async()=>board.locator('[data-try-x]').evaluateAll(roots=>roots.map(g=>g.children.length));
  const active=()=>board.locator('.group-focus [aria-pressed=true]').innerText();
  await t.goto(url('Worksheets.html')+'#sample/shares');
  const sample=await download('ask');
  await p.goto(dataURL(sample.file));await p.click('#aid-solution-0 > summary');
  const model=p.locator('#model'),next=model.getByRole('button',{name:'Next step'});
  await p.click('.example .listen');assert.match(await say(),/7 tens and 2 ones/);
  assert.doesNotMatch(await say(),/24|12 ones|2 tens/);
  await next.focus();await p.keyboard.press('Space');
  const enlarge=model.getByRole('button',{name:'Larger picture'});
  await enlarge.focus();await p.keyboard.press('Space');assert.equal(await enlarge.getAttribute('aria-pressed'),'true');
  const zoom=model.locator('.place-slide:visible .group-lens');
  assert.equal(await zoom.locator('svg').count(),3);assert.equal(await zoom.locator('svg circle').count(),2);
  assert.match(await zoom.innerText(),/Left to share/);assert.doesNotMatch(await zoom.innerText(),/24|All groups filled/);
  await inspect(p);
  await p.click('.example .listen');assert.match(await say(),/Each group gets 2 tens/);assert.doesNotMatch(await say(),/24/);
  await next.click();await p.click('.example .listen');assert.match(await say(),/12/);assert.doesNotMatch(await say(),/24/);
  await next.click();assert.match(await model.innerText(),/24/);
  await model.getByRole('button',{name:'Previous step'}).click();
  assert.equal(await model.locator('.place-result:visible').count(),0);
  await p.click('#aid-solution-0 > summary');await p.click('#aid-mat-1 > summary');
  await inspect(p);
  assert.deepEqual(await marks(),[0,0,0,0,0,0]);
  await clickBoard('Tens');assert.equal(await active(),'Tens');
  const enlarged=board.locator('.group-lens');
  const lens=()=>enlarged.locator('svg').last();
  assert.equal(await enlarged.locator('svg').count(),2);
  assert.equal(await enlarged.locator('svg').first().locator('circle').count(),5);
  assert.equal(await enlarged.locator('svg').first().locator('rect').count(),7);
  assert.ok((await lens().boundingBox()).width>=215);
  const addTen=board.getByRole('button',{name:'Add one ten in every group'});
  await addTen.focus();await p.keyboard.press('Enter');await p.keyboard.press('Space');
  assert.equal(await entry(0).inputValue(),'2');assert.deepEqual(await marks(),[2,2,2,0,0,0]);
  await entry(1).fill('5');assert.equal(await active(),'Ones');
  assert.deepEqual(await marks(),[2,2,2,5,5,5]);
  assert.match(await board.locator('.group-art').getAttribute('aria-label'),/Ones per group, 5/);
  assert.equal(await lens().locator('circle').count(),15);
  assert.equal(await enlarged.getAttribute('aria-hidden'),'true');
  assert.doesNotMatch(await board.innerText(),/25|15 ones/);
  await clickBoard('Remove one unit from every group');assert.equal(await entry(1).inputValue(),'4');
  await clickBoard('Undo entry');assert.equal(await active(),'All');
  await p.fill('#answer-1','25');
  await clickBoard('Clear model');assert.deepEqual(await marks(),[0,0,0,0,0,0]);assert.equal(await p.inputValue('#answer-1'),'25');
  await clickBoard('Undo entry');assert.deepEqual(await marks(),[2,2,2,5,5,5]);
  await entry(1).fill('19');await clickBoard('Add one unit in every group');
  assert.equal(await entry(1).inputValue(),'19');assert.match(await board.innerText(),/0 to 9/);
  await clickBoard('Undo entry');assert.equal(await entry(1).inputValue(),'5');
  await p.click('#problem-1 > .row .listen');
  assert.match(await say(),/Share the bars/);assert.doesNotMatch(await say(),/25|19|per group,|All groups filled/);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');await p.check('#spaced');
  await clickBoard('Ones');await inspect(p);await p.emulateMedia({forcedColors:'active'});await fit(p);
  await p.emulateMedia({forcedColors:'none'});
  await p.click('#aid-prompts-1 > summary');
  const tray=p.locator('#problem-1 .trade-step');
  const step=p.locator('#step-1-1'),second=p.locator('#step-1-2');
  const trade=tray.getByRole('button',{name:'Trade a ten'}),undoTrade=tray.getByRole('button',{name:'Undo step'});
  const bundle=tray.getByRole('button',{name:'Bundle ten ones'});
  assert.equal(await step.inputValue(),'');assert.ok(await bundle.isDisabled());
  await trade.focus();await p.keyboard.press('Enter');assert.equal(await step.inputValue(),'1');
  assert.match(await tray.innerText(),/6 tens, 1 row of ten ones and 5 loose ones/);
  assert.equal(await tray.locator('.trade-ten i').count(),10);
  assert.equal(await second.inputValue(),'');assert.equal(await p.inputValue('#answer-1'),'25');
  await bundle.click();assert.equal(await step.inputValue(),'0');await undoTrade.click();await undoTrade.click();
  assert.equal(await step.inputValue(),'');await step.fill('8');assert.ok(await trade.isDisabled());
  assert.equal(await step.inputValue(),'8');assert.match(await tray.innerText(),/0 to 7/);
  await step.fill('7');assert.ok(await trade.isDisabled());assert.ok(!await bundle.isDisabled());
  assert.equal(await tray.locator('.trade-ten i').count(),70);
  await step.fill('1');await second.fill('15');await inspect(p);
  await p.click('#problem-1 > .row .listen');assert.doesNotMatch(await say(),/After trading|15|25/);
  await p.click('#entries-jump');const json={...await save(p,'#entries-save'),mimeType:'application/json'};
  const work=JSON.parse(json.buffer);
  assert.deepEqual(work.rows[0].mat,['2','5']);assert.equal(work.rows[0].answer,'25');
  assert.deepEqual(work.rows[0].tools,['mat','prompts']);
  assert.deepEqual(work.rows[0].parts,['1','15']);
  const saved=await save(p,'header .save');
  await trade.click();await clickBoard('Clear model');await p.click('#entries-jump');await p.setInputFiles('#entries-file',json);await p.click('#entries-use');
  assert.equal(await active(),'All');assert.deepEqual(await marks(),[2,2,2,5,5,5]);
  assert.ok(await board.getByRole('button',{name:'Undo entry'}).isDisabled());
  assert.ok(await undoTrade.isDisabled());assert.equal(await step.inputValue(),'1');
  await p.goto(dataURL(saved));assert.deepEqual(await marks(),[2,2,2,5,5,5]);assert.equal(await p.inputValue('#answer-1'),'25');
  assert.equal(await board.locator('.group-focus').count(),1);await clickBoard('Ones');
  await p.emulateMedia({media:'print'});
  assert.equal(await board.locator('.group-cover').evaluate(e=>getComputedStyle(e).visibility),'visible');
  assert.equal(await enlarged.isVisible(),false);assert.ok((await board.locator('.group-art').boundingBox()).width>120);
  assert.equal(await board.locator('button:visible').count(),0);
  assert.ok(await tray.isVisible());assert.equal(await tray.locator('button:visible').count(),0);
  for(const fmt of ['Letter','A4']){
   const page=await printed(p,fmt);
   if(page.words){assert.match(page.words,/25/);assert.doesNotMatch(page.words,/Clearmodel|Undoentry|Otherentriesstay/)}
  }
  await p.emulateMedia({media:null});
  for(const f of [json,saved]){
   await open(f);assert.match(await t.locator('#return-list .return-ask').first().innerText(),/multiplication/);
   assert.match(await t.locator('.return-trade').first().innerText(),/6 tens, 1 row of ten ones/);
   await t.click('#close-return');
  }
  console.log('Covered examples, speech stand-in, keyboard entry, focus, clear, Undo, print, restored HTML, portable answers and teacher review passed.');
  for(const [id,left,right,focus,answer,question] of [
   ['arrays','20','12','Other rows','24',/remaining 1 row/],
   ['products','8','4','Tens','84',/bars or the units/],
   ['shares','2','1','Ones','25',/Open the tens/]
  ]){
   await t.goto('about:blank');await t.goto(url('Worksheets.html')+'#sample/'+id);
   const code=await t.evaluate(()=>current.code);
   await p.goto(student(id));await p.click('#aid-mat-1 > summary');
   await entry(0).fill(left);await entry(1).fill(right);await clickBoard(focus);
   assert.equal(await active(),focus);await p.fill('#answer-1',answer);
   if(id==='arrays')assert.equal(await lens().locator('rect').count(),5);
   if(id==='products')assert.equal(await lens().locator('rect').count(),9);
   assert.ok((await lens().boundingBox()).width>=215);
   await inspect(p);await open(await save(p,'header .save'));
   assert.match(await t.locator('#return-list .return-ask').first().innerText(),question);
   assert.equal(await t.evaluate(()=>current.code),code);await inspect(t);
   await t.click('#return-all');await t.selectOption('#retry-mode','alone');await t.click('#make-retry');
   assert.ok(await t.evaluate(()=>current.cards.every(c=>!c.prompts&&!c.tip)));await click('Undo');
   assert.equal(await t.evaluate(()=>current.code),code);
  }
  const plain=await browser.newPage({javaScriptEnabled:false,offline:true,viewport:{width:320,height:720}});
  await plain.goto(student('shares'));await plain.click('#aid-mat-1 > summary');
  await plain.fill('#part-1-1','5');assert.equal(await plain.inputValue('#part-1-1'),'5');
  assert.ok(await plain.locator('#problem-1 .group-art').isVisible());await fit(plain);await plain.close();
  console.log('Three private follow-up questions, independent retry, script-free fields, narrow screen and '+audits+' automated accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
