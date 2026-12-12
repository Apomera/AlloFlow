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
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/decision');await p.click('#digital');
   const setup=await save(p,'#backup-setup'),old=await p.evaluate(()=>current.code);
   assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/16');
   await p.goto(dataURL(await save(p,'#download-digital')));
   await p.locator('#problem-1 .step-picks input').nth(1).check();
   await load(setup);await t.waitForFunction(c=>current.code===c,old);
   assert.equal(await t.locator('#preview .ws-compare').count(),0);
   await open(await save(p,'header .save'));
   assert.match(await t.locator('.return-step').first().innerText(),/Student · No/);
   await t.click('#close-return');
   console.log('Edition 29 first-move setup, original code and native return passed.');
  }
  await t.goto(url('Worksheets.html')+'#sample/compare');await t.reload();
  const original=await code();
  const initial=await t.evaluate(()=>JSON.stringify(current.s));
  assert.equal(await t.locator('#preview .ws-compare').count(),1);
  await t.focus('#lesson-revise');await t.keyboard.press('Enter');
  const compare=t.locator('#lesson-compare');
  assert.equal(await compare.getAttribute('aria-pressed'),'true');
  assert.ok(!await t.isVisible('#lesson-together'));assert.ok(!await t.isVisible('#lesson-skill'));
  assert.ok(await t.isVisible('#lesson-mixed')&&await t.isVisible('#lesson-copies'));
  assert.equal(await t.inputValue('#lesson-topic'),'groups');
  assert.equal(await t.inputValue('#lesson-anchor'),'3');
  assert.equal(await t.inputValue('#lesson-match'),'4');
  assert.equal(await t.inputValue('#lesson-stories'),'tiles');await inspect(t);
  await t.click('#lesson-show');
  assert.match(await t.innerText('#lesson-preview'),/3 × □ = 12/);
  await t.click('#lesson-settings');assert.equal(await t.evaluate(()=>document.activeElement.id),'lesson-topic');
  await t.click('#lesson-apply');assert.equal(await code(),original);
  assert.equal(await t.evaluate(()=>JSON.stringify(current.s)),initial);
  await t.click('#lesson-revise');await t.selectOption('#lesson-topic','subtract');
  await t.selectOption('#lesson-band','1');await t.click('#lesson-twin summary');
  await t.selectOption('#lesson-anchor','52');await t.selectOption('#lesson-match','22');
  assert.match(await t.innerText('#lesson-model-card'),/52 − 22 = □[\s\S]*52 − 23 = □/);
  await t.selectOption('#lesson-sequence','1');assert.match(await t.innerText('#lesson-model-card'),/52 − 23 = □[\s\S]*52 − 22 = □/);
  await t.selectOption('#lesson-fade','all');await t.selectOption('#lesson-mixed','8');
  await t.selectOption('#lesson-copies','6');await t.click('#lesson-deal');
  const preview=await t.locator('.lesson-question').allTextContents();
  assert.equal(preview.length,12);
  await t.locator('[data-pattern=teach]').click();await t.selectOption('#lesson-skill','quarters');
  await compare.click();assert.deepEqual(await t.locator('.lesson-question').allTextContents(),preview);
  await t.selectOption('#lesson-version','5');
  assert.notDeepEqual(await t.locator('.lesson-question').allTextContents(),preview);
  assert.deepEqual((await t.locator('.lesson-question').allTextContents()).slice(0,2),preview.slice(0,2));
  await inspect(t);await t.click('#lesson-cancel');
  assert.equal(await code(),original);
  await t.click('#lesson-revise');await t.selectOption('#lesson-topic','parts');
  await t.selectOption('#lesson-mixed','6');await t.selectOption('#lesson-copies','3');
  await t.selectOption('#lesson-version','2');await t.selectOption('#lesson-stories','finish');
  await t.click('#lesson-apply');
  assert.equal(await t.evaluate(()=>current.number),3);
  assert.deepEqual(await t.evaluate(()=>current.cards.map(c=>!!c.decision)),[true,true,true,true,true,false,false,false,false,false]);
  assert.equal(await t.evaluate(()=>new Set(versions.map(p=>p.code)).size),3);
  await t.selectOption('#version','0');await t.click('#undo');assert.equal(await code(),original);
  await t.click('#redo');assert.equal(await t.evaluate(()=>current.cards.length),10);
  await t.click('#lesson-append');await compare.click();await t.selectOption('#lesson-topic','add');
  await t.selectOption('#lesson-mixed','8');await t.selectOption('#lesson-stories','math');
  await t.click('#lesson-apply');assert.equal(await t.evaluate(()=>current.cards.length),20);
  await t.click('#lesson-append');await compare.click();await t.selectOption('#lesson-topic','subtract');
  assert.ok(await t.isDisabled('#lesson-apply'));assert.match(await t.innerText('#lesson-shorten'),/4 problems without stories/);
  await t.click('#lesson-shorten');assert.ok(await t.isEnabled('#lesson-apply'));
  await t.click('#lesson-apply');assert.equal(await t.evaluate(()=>current.cards.length),24);
  await t.click('#undo');assert.equal(await t.evaluate(()=>current.cards.length),20);
  console.log('Planner drafts, chosen numbers, reverse order, 6 versions, Cancel, three-version apply, Undo, append and capacity repair passed.');

  await t.reload();assert.equal(await code(),original);
  await t.click('#worked-examples');await t.selectOption('#demo-position','1');
  assert.equal(await t.inputValue('#demo-style'),'3');assert.equal(await t.isChecked('#demo-compare'),true);
  assert.match(await t.innerText('#demo-preview'),/Which box stands/);
  await t.uncheck('#demo-compare');await inspect(t);
  assert.doesNotMatch(await t.innerText('#demo-preview'),/Which box stands/);
  await t.click('#demo-apply');assert.notEqual(await code(),original);await t.click('#undo');
  assert.equal(await code(),original);
  await click('Edit problem 1');assert.equal(await t.inputValue('#row-style'),'3');await t.keyboard.press('Escape');
  await t.click('#teach-sheet');await click('Next problem');await click('Next example');
  await click('Show hint');await click('Compare examples');
  const projection=t.locator('#teach-preview');assert.equal(await projection.locator('.class-options li').count(),2);
  assert.doesNotMatch(await projection.innerText(),/PRIVATE|Teacher|12 ÷ 3|3 × 4 = 12|20 ÷ 4/);
  await click('Math in words');assert.match(await projection.innerText(),/3 times missing number equals 12/);
  await inspect(t);await t.click('#teach-close');
  console.log('Tile question, editable comparison, classroom reveal, spoken form and teacher separation passed.');
  for(const [src,key] of [['Students/Math-compare-print.html',false],['CompareKey.html',true]]){
   await p.goto(url(src));
   assert.equal(await p.locator('.ws-compare').count(),1);
   for(const format of ['Letter','A4']){
    const {words,pages}=await printed(p,format);assert.equal(pages,4);
    if(words){
     assert.ok(words.includes('Whichboxstandsforallthegroups?'));
     assert.equal(words.includes('20÷4=5'),key);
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
  await p.goto(url('Students/Math-compare.html'));
  await p.click('#problem-1 .stepper .primary');
  const speaker='#problem-2 .worked-demo .listen';
  assert.doesNotMatch(await listen(speaker),/Which box|divided|times/);
  await p.focus('#aid-demo-start-2 summary');await p.keyboard.press('Enter');
  const speech=await listen(speaker);assert.match(speech,/Compare\. A\. 3 times 4 equals missing number\. B\. 3 times missing number equals 12\. Which box/);
  assert.doesNotMatch(speech,/12 divided by 3 equals 4/);await inspect(p);
  await p.click('#display');await p.selectOption('#theme','dark');await p.selectOption('#size','xl');await p.check('#spaced');
  await inspect(p);
  await p.locator('#problem-2 .step-picks input').first().check();
  const work=await save(p,'header .save');await p.goto(dataURL(work));
  assert.ok(await p.isVisible('.demo-compare'));assert.ok(!await p.isVisible('#demo-proof-2'));
  await p.click('#aid-demo-solution-2 summary');assert.match(await listen(speaker),/12 divided by 3 equals 4/);
  await open(work);
  const item=t.locator('.return-item').nth(1);
  assert.match(await item.innerText(),/example first move/);assert.doesNotMatch(await item.innerText(),/example solution/);
  assert.match(await item.innerText(),/Student · One group/);await t.click('#close-return');
  const ctx2=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:710}});
  const plain=await ctx2.newPage();await plain.goto(url('Students/Math-compare.html'));
  await plain.click('#aid-demo-start-2 summary');assert.ok(await plain.isVisible('.demo-compare'));
  await plain.fill('#answer-2','5');await fit(plain);await ctx2.close();
  console.log('Letter and A4, keyboard, speech stand-in with pauses, high magnification, closed proof, save, reopen and script-free use passed. '+audits+' automated accessibility scans passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
