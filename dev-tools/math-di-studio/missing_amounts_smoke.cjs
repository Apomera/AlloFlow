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
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/doubles');await p.click('#digital');
   const setup=await save(p,'#backup-setup'),old=await p.evaluate(()=>current.code);
   assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/19');
   await p.goto(dataURL(await save(p,'#download-digital')));
   await p.fill('#answer-1','MATCH_PRIOR');
   await load(setup);await t.waitForFunction(c=>current.code===c,old);
   assert.equal(await t.locator('#preview .ws-compare').count(),1);
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/MATCH_PRIOR/);
   await t.click('#close-return');
   console.log('Edition 37 doubles setup, original code and native return passed.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async selector=>{await p.click(selector);return p.evaluate(()=>window.lastUtterance)};
  async function layout(){
   const positions=await p.locator('#problem-1 .amount-parts input').evaluateAll(list=>list.map(el=>el.getBoundingClientRect().top));
   assert.equal(positions.length,3);
   assert.ok(positions[0]<positions[1]);assert.equal(positions[1],positions[2]);
  }
  for(const kind of ['difference','quotient']){
   const groups=kind==='quotient';
   const key=groups?'QuotientKey':'DifferenceKey';
   const ask=groups?/Which box is the total/:/Which box is the start/;
   await t.selectOption('#preset',kind);
   const original=await code();
   assert.equal(await t.locator('#preview .ws-unknown').count(),4);
   await t.click('#lesson-revise');
   assert.equal(await t.inputValue('#lesson-topic'),kind);
   assert.match(await t.innerText('#lesson-tools-name'),groups?/group size/:/taken/);
   await t.click('#lesson-twin summary');
   await t.selectOption('#lesson-anchor',groups?'6':'3');await t.selectOption('#lesson-match',groups?'6':'5');
   const model=t.locator('#lesson-model-card');
   assert.match(await model.innerText(),groups?/□ ÷ 6 = 6[\s\S]*36 ÷ □ = 6/:/□ − 3 = 5[\s\S]*8 − □ = 5/);
   await t.selectOption('#lesson-sequence','1');await t.selectOption('#lesson-copies','6');
   assert.match(await model.innerText(),groups?/36 ÷ □ = 6[\s\S]*□ ÷ 6 = 6/:/8 − □ = 5[\s\S]*□ − 3 = 5/);
   await inspect(t);await t.click('#lesson-apply');
   assert.equal(await t.evaluate(()=>new Set(versions.map(v=>v.code)).size),6);
   await t.click('#undo');assert.equal(await code(),original);
   await t.click('#teach-sheet');await click('Next problem');await click('Next example');
   await click('Show hint');await click('Compare examples');
   const live=t.locator('#teach-preview');
   assert.match(await live.innerText(),ask);
   assert.equal(await live.locator('svg').count(),0);
   await click('Model it');assert.match(await live.innerText(),groups?/12 ÷ 3 = 4/:/12 − 5 = 7/);
   await fit(t);await t.click('#teach-close');
   for(const [src,teacher] of [['Students/Math-'+kind+'-print.html',false],[key+'.html',true]]){
    await p.goto(url(src));
    assert.equal(await p.locator('.ws-mat.ws-unknown').count(),teacher?0:2);
    assert.equal(await p.locator('.ws-compare').count(),1);
    for(const format of ['Letter','A4']){
     const {words,pages}=await printed(p,format);assert.equal(pages,4);
     if(words){
      assert.ok(words.includes(groups?'Whichboxisthetotal':'Whichboxisthestart'));
      assert.equal(words.includes(groups?'20÷4=5':'9−4=5'),teacher);
     }
    }
   }
   console.log(kind+' reversed pair, six versions, undo, teaching and four printed layouts passed.');
   await p.goto(url('Students/Math-'+kind+'.html'));await layout();
   await p.click('#display');await p.uncheck('#pad-mode');await layout();await p.check('#pad-mode');await p.click('#display');
   const speaker='#problem-1 .worked-demo .listen';
   const proof=groups?/12 divided by 3 equals 4/:/12 minus 5 equals 7/;
   const first=p.locator('#problem-1');
   assert.doesNotMatch(await listen(speaker),proof);
   await p.focus('#aid-demo-solution-1 summary');await p.keyboard.press('Enter');
   for(const [index,word] of ['Step 1 of 3','Step 2 of 3','Step 3 of 3'].entries()){
    const speech=await listen(speaker);
    assert.ok(speech.includes(word));
    assert.equal(proof.test(speech),index===2);
    assert.equal(await first.locator('.place-result').isVisible(),index===2);
    const text=await first.locator('.place-slide:visible svg').getAttribute('aria-label');
    assert.equal((text.match(/blank/g)||[]).length,2-index);
    if(index===1)await inspect(p);
    if(index!==2){await first.locator('[data-demo=next]').focus();await p.keyboard.press('Space')}
   }
   await first.locator('[data-demo=back]').click();assert.doesNotMatch(await listen(speaker),proof);
   const parts=groups?['20','4','5']:['9','4','5'];
   for(const [j,value] of parts.entries())await p.fill('#part-1-'+j,value);
   assert.equal(await p.inputValue('#answer-1'),'');
   await first.locator('.step-picks input').first().check();await p.fill('#answer-1',parts[0]);
   await first.locator('.stepper .primary').click();
   await p.click('#aid-demo-start-2 summary');assert.match(await listen('#problem-2 .worked-demo .listen'),ask);
   await p.fill('#part-2-1','4');await p.check('#help-2');
   await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');await p.check('#spaced');
   await inspect(p);await p.emulateMedia({forcedColors:'active'});await fit(p);await p.emulateMedia({forcedColors:'none'});
   await p.click('#entries-jump');
   const work={...await save(p,'#entries-save'),mimeType:'application/json'};
   assert.deepEqual(JSON.parse(work.buffer).rows[0].mat,parts);
   const saved=await save(p,'header .save');await p.goto(dataURL(saved));
   assert.equal(await p.inputValue('#part-2-1'),'4');assert.ok(await p.isChecked('#help-2'));
   assert.equal(await first.locator('.amount-example').getAttribute('data-example-step'),'1');
   assert.deepEqual(await first.locator('.amount-parts input').evaluateAll(es=>es.map(e=>e.value)),parts);
   await open(work);const item=t.locator('.return-item').first();
   assert.match(await item.innerText(),groups?/Total · 20/:/Start · 9/);
   assert.match(await item.innerText(),groups?/In each · 5/:/Left · 5/);
   assert.match(await item.locator('.return-ask').innerText(),groups?/how many groups/:/which two parts/i);
   await inspect(t);await t.click('#close-return');
   await open(saved);assert.match(await item.innerText(),groups?/Groups · 4/:/Taken · 4/);await t.click('#close-return');
   console.log(kind+' step visibility, local speech stand-in, mat geometry, keyboard, JSON and saved HTML review passed.');
  }
  console.log(audits+' automated accessibility scans, high contrast and narrow screens passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
