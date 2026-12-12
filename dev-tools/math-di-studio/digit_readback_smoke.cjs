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
  await t.goto(url('Worksheets.html')+'#sample/places');
  const sample=await download('ask');
  await p.goto(dataURL(sample.file));await p.click('#aid-mat-1 summary');
  const board=p.locator('#problem-1 .digit-board'),next=board.locator('.digit-next'),panel=board.locator('.digit-readback');
  const row=panel.locator('select'),copy=panel.locator('.digit-copy'),back=panel.locator('.digit-back');
  const answer=p.locator('#answer-1'),said=()=>p.evaluate(()=>window.said.at(-1));
  const put=async (j,v)=>p.fill('#digit-1-'+j,v);
  await next.focus();await p.keyboard.press('Enter');
  assert.equal(await board.locator('.digit-view select').inputValue(),'3');
  assert.match(await next.innerText(),/tens/);
  await put(3,'12');await put(7,'5');
  await panel.locator('summary').click();
  assert.match(await panel.innerText(),/Ones column. Mark 12.+Result, 5/);
  assert.ok(!await copy.isVisible());
  await panel.locator('.digit-speak').click();
  assert.match(await said(),/Ones column. Mark 12. First number, 2. Take away 7. Result, 5/);
  assert.doesNotMatch(await said(),/5002|3735|class|12 minus 7/);
  await p.click('#problem-1 > .row .listen');
  assert.doesNotMatch(await said(),/Mark 12|Result, 5|3735/);
  assert.equal(await panel.locator('.digit-speak').innerText(),'Read my digits aloud');
  await next.click();assert.equal(await row.inputValue(),'c2');
  await put(2,'9');await put(6,'3');
  await next.click();await put(1,'9');
  await next.click();await put(0,'4');await put(4,'3');
  await row.selectOption('r3');assert.ok(!await copy.isVisible());
  assert.match(await panel.innerText(),/empty place/);
  await next.click();await put(5,'7');
  assert.equal(await answer.inputValue(),'');
  assert.equal(await copy.innerText(),'Use 3735 as my answer');await inspect(p);
  await copy.focus();await p.keyboard.press('Enter');
  assert.equal(await answer.inputValue(),'3735');
  assert.match(await p.innerText('#count'),/1 of 6/);
  assert.equal(await p.evaluate(()=>document.activeElement.className),'digit-back');
  await back.click();assert.equal(await answer.inputValue(),'');
  await answer.fill('3795');await copy.click();
  const cancel=panel.getByRole('button',{name:'Keep my answer'});
  assert.ok(await cancel.evaluate(e=>e===document.activeElement));await cancel.click();
  assert.equal(await answer.inputValue(),'3795');
  await copy.click();await put(6,'0');
  assert.ok(!await panel.locator('.digit-confirm').isVisible());
  assert.equal(await answer.inputValue(),'3795');
  await copy.click();await panel.getByRole('button',{name:'Replace with 3705'}).click();
  assert.equal(await answer.inputValue(),'3705');
  await p.click('#display');await p.selectOption('#theme','dark');await p.check('#spaced');await p.selectOption('#size','xl');
  await inspect(p);await back.click();assert.equal(await answer.inputValue(),'3795');
  await copy.click();await panel.getByRole('button',{name:'Replace with 3705'}).click();
  await answer.fill('3790');assert.ok(!await back.isVisible());
  await p.click('#entries-jump');const record={...await save(p,'#entries-save'),mimeType:'application/json'};
  const data=JSON.parse(record.buffer);assert.equal(data.rows[0].answer,'3790');
  assert.equal(data.rows[0].mat.length,8);assert.deepEqual(data.rows[0].tools,['mat']);
  const saved=await save(p,'header .save');
  assert.doesNotMatch(saved.buffer.toString(),/Use 3705 as my answer|Replace with 3705|id="problem-1-readback"/);
  await copy.click();await panel.getByRole('button',{name:'Replace with 3705'}).click();
  await p.click('#entries-jump');await p.setInputFiles('#entries-file',record);await p.click('#entries-use');
  assert.equal(await answer.inputValue(),'3790');
  assert.ok(!await panel.evaluate(e=>e.open));assert.ok(await back.evaluate(e=>e.hidden));
  await p.goto(dataURL(saved));assert.equal(await answer.inputValue(),'3790');
  await panel.locator('summary').click();await row.selectOption('r3');
  assert.equal(await copy.innerText(),'Use 3705 as my answer');assert.ok(!await back.isVisible());
  await p.emulateMedia({media:'print'});assert.ok(!await panel.isVisible());
  assert.equal(await board.locator('.digit-empty:visible').count(),8);
  for(const format of ['Letter','A4']){
   const page=await printed(p,format);if(page.words){
    assert.doesNotMatch(page.words,/Readmydigits|Readbackmywork|Usethisrow|Undoentry/);
    assert.match(page.words,/3790/);
   }
  }
  await p.emulateMedia({media:null});
  await open(record);assert.match(await t.locator('.return-column-note').first().innerText(),/3705.+3790/);
  await t.click('#close-return');
  const noVoice=await ctx.newPage();
  await noVoice.addInitScript(()=>Object.defineProperty(window,'speechSynthesis',{value:Object.assign(new EventTarget(),{getVoices:()=>[{lang:'en',localService:false}]})}));
  await noVoice.goto(url('Students/Math-places.html'));await noVoice.click('#aid-mat-1 summary');
  await noVoice.click('#problem-1 .digit-readback summary');
  assert.equal(await noVoice.locator('.digit-speak:visible').count(),0);
  await noVoice.selectOption('#problem-1 .digit-readback select','r3');
  await noVoice.fill('#digit-1-7','0');assert.equal(await noVoice.innerText('#problem-1 .digit-copy'),'Use 0 as my answer');
  await inspect(noVoice);await noVoice.close();
  console.log('Local speech stand-in, public prompt separation, column cycle, keyboard copy, confirmation and exact Undo passed.');
  console.log('JSON restore, private record, saved HTML, printing, dark, extra-large and offline readback passed with '+audits+' accessibility checks.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
