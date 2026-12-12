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
  const code=()=>t.evaluate(()=>current.code);
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/explain');await p.click('#digital');
   const setup=await save(p,'#backup-setup'),old=await p.evaluate(()=>current.code);
   assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/21');
   await p.goto(dataURL(await save(p,'#download-digital')));
   await p.check('#answer-1 input[value=B]');
   await load(setup);await t.waitForFunction(c=>current.code===c,old);
   assert.equal(await t.locator('#preview .ws-pick').count(),2);
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/B · 25/);
   await t.click('#close-return');
   await t.goto(url('Worksheets.html'));
   console.log('Prior hand-picked choices setup, original code and native return passed.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async selector=>{await p.click(selector);return p.evaluate(()=>window.lastUtterance)};
  await t.goto(url('Worksheets.html')+'#sample/digits');
  const initial=await code();
  assert.equal(await t.locator('#preview .ws-mat.ws-digits').count(),2);
  await click('Edit problem 1');await t.selectOption('#digit-width','2');
  assert.match(await t.innerText('#draft-error'),/more columns/);
  assert.ok(await t.isDisabled('#apply-row'));
  await t.selectOption('#digit-width','4');await t.selectOption('#digit-start','copy');
  assert.equal(await t.locator('#draft-mat .digit-empty').count(),16);
  await inspect(t);await t.click('#apply-row');
  assert.notEqual(await code(),initial);
  await click('Undo');assert.equal(await code(),initial);
  await t.click('#teach-sheet');
  const board=t.locator('#teach-preview');
  await click('Show ones');
  assert.match(await board.innerText(),/Trade one hundred/);
  assert.ok(!await board.locator('.class-proof').count());
  await click('Show tens');await click('Show solution');
  assert.match(await board.innerText(),/502 − 176 = 326/);
  await click('Next problem');await click('Show hint');await click('Show ones');
  assert.match(await board.locator('svg').getAttribute('aria-label'),/Result Hundreds blank, Tens blank, Ones 5/);
  await click('Signal to respond');assert.equal(await board.locator('svg').count(),0);
  await inspect(t);await t.click('#teach-close');
  console.log('Chart controls, rejected narrow chart, Undo, private script and class solution hiding passed.');
  const {setup,file}=await download('ask');
  assert.equal(JSON.parse(setup.buffer).version,await t.evaluate(()=>sheets.base('bridge').version));
  assert.doesNotMatch(file.buffer.toString(),/403 − 158 = 245|245 \+ 158|Show ones|digit_rows\.js|class="ws-digit-start"/);
  for(const key of [false,true]){
   await p.goto(url(key?'DigitsKey.html':'Students/Math-digits-print.html'));
   assert.equal(await p.locator('.ws-page').count(),2);
   assert.equal(await p.locator('.digit-table input').count(),key?0:18);
   if(!key)await inspect(p);
   for(const size of ['Letter','A4']){
    const {pages,words}=await printed(p,size);assert.equal(pages,2);
    if(words){assert.equal(words.includes('403−158=245'),key);assert.match(words,/Tradeonehundredfortentens/)}
   }
  }
  await p.goto(dataURL(file));
  const press=key=>p.keyboard.press(key),q='#problem-1 ',area=q+'.digit-board ',cell=n=>'#digit-1-'+n;
  const entries=()=>p.locator(area+'[data-digit]').evaluateAll(nodes=>nodes.map(x=>x.value));
  const listenModel=()=>listen('.example .listen');
  assert.doesNotMatch(await listenModel(),/trade one hundred|326/i);
  await p.click('#aid-solution-0 summary');
  assert.match(await listenModel(),/Keep ones/);
  await p.focus('.example [data-demo=next]');await press('Enter');
  const heard=await listenModel();
  assert.match(heard,/Trade one hundred.*12 minus 6 equals 6/);
  assert.doesNotMatch(heard,/326|Result|Marks|7 minus/);
  assert.equal(await p.locator('.example .place-slide:visible .digit-table').count(),1);
  await p.click('#aid-mat-1 summary');await inspect(p);
  assert.match(await listen(q+'.listen'),/Fill the empty row/);
  console.log('Student chart, matching Letter and A4 copies, model steps and local speech stand-in passed.');
  await p.fill(cell(0),'３');await p.fill(cell(1),'٩');await p.fill(cell(2),'13');
  await press('ArrowDown');assert.equal(await p.evaluate(()=>document.activeElement.id),'digit-1-5');
  await p.keyboard.type('5');await press('ArrowUp');
  assert.deepEqual(await entries(),['3','9','13','','','5']);
  await p.fill(cell(4),'X');assert.equal(await p.inputValue(cell(4)),'');
  await p.focus(cell(4));await p.click(area+'.pad-launch');
  assert.equal(await p.locator('#math-pad [data-pad-key]:visible').count(),10);
  await press('ArrowDown');await press('Enter');await press('Escape');
  assert.equal(await p.inputValue(cell(4)),'4');
  await p.fill(cell(3),'2');await p.fill('#answer-1','241');
  const places=area+'.digit-view select';
  await p.selectOption(places,'2');
  assert.equal(await p.locator(area+'input:visible').count(),2);
  await p.click(area+'.digit-actions button:last-child');
  assert.deepEqual(await entries(),Array(6).fill(''));assert.equal(await p.inputValue('#answer-1'),'241');
  await p.click(area+'.digit-actions button:first-child');
  const target=['3','9','13','2','4','5'];
  assert.deepEqual(await entries(),target);
  await p.emulateMedia({media:'print'});
  assert.equal(await p.locator(area+'.digit-empty:visible').count(),6);
  assert.deepEqual(await p.locator(area+'.on-paper:visible').allTextContents(),target);
  await p.emulateMedia({media:'screen'});
  assert.equal(await p.locator(area+'input:visible').count(),2);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');await p.check('#spaced');
  await inspect(p);await p.selectOption(places,'');await inspect(p);
  await p.click('#entries-jump');
  const record={...await save(p,'#entries-save'),mimeType:'application/json'};
  const saved=await save(p,'header .save'),data=JSON.parse(record.buffer);
  assert.deepEqual(data.rows[0].mat,target);assert.equal(data.rows[0].answer,'241');
  await p.goto(dataURL(saved));assert.deepEqual(await entries(),target);
  assert.equal(await p.inputValue('#answer-1'),'241');
  await p.fill(cell(4),'8');await p.click('#entries-jump');await p.setInputFiles('#entries-file',record);
  await p.click('#entries-use');assert.deepEqual(await entries(),target);
  assert.equal(await p.locator(area+'.digit-actions button:first-child').getAttribute('aria-disabled'),'true');
  await p.click('#problem-1 .stepper .primary');await p.click('#aid-mat-2 summary');
  assert.equal(await p.locator('#problem-2 [data-digit]').count(),12);
  await p.focus('#digit-2-0');await p.keyboard.press('ArrowDown');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'digit-2-3');
  await p.fill('#digit-2-3','6');await p.fill('#digit-2-4','0');await p.fill('#digit-2-5','1');
  const again=await save(p,'header .save');
  console.log('Focus mode, print with hidden places, keyboard, zero, numeric pad, undo, save twice, JSON and clean resume passed.');
  await open(again);
  const chart=t.locator('#return-list .digit-record');
  assert.deepEqual(await chart.first().locator('.digit-written').allTextContents(),target);
  assert.match(await t.locator('.return-item').first().innerText(),/241/);
  assert.match(await t.locator('.return-ask').first().innerText(),/ones column/);
  assert.deepEqual((await chart.nth(1).locator('.digit-written').allTextContents()).slice(3,6),['6','0','1']);
  await inspect(t);
  await t.click('#return-all');await t.selectOption('#retry-mode','alone');await t.click('#make-retry');
  await t.waitForFunction(()=>!current.cards.some(c=>c.digits));
  await click('Undo');assert.equal(await code(),initial);
  await open(record);await t.click('#return-all');await t.selectOption('#retry-mode','guided');
  await t.locator('#retry-blocks').evaluate(n=>{n.value='digits';n.dispatchEvent(new Event('change',{bubbles:true}))});
  await t.click('#make-retry');await t.waitForFunction(()=>current.cards.every(c=>c.digits));
  const fresh=await download('same');
  await p.goto(dataURL(fresh.file));
  assert.deepEqual(await entries(),Array(6).fill(''));assert.equal(await p.inputValue('#answer-1'),'');
  const alt=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:710}});
  const page=await alt.newPage();await page.goto(url('Students/Math-digits.html'));
  await page.click('#aid-mat-1 summary');await page.fill('#digit-1-0','3');await fit(page);
  assert.equal(await page.inputValue('#digit-1-0'),'3');await alt.close();
  console.log('Private review, mismatched final answer, independent and guided follow-ups, no-script input and '+audits+' accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
