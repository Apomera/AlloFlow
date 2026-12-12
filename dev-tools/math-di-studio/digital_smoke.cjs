'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const asFile=bytes=>'data:text/html;base64,'+bytes.toString('base64');
const download=async(page,id)=>{
 const [d]=await Promise.all([page.waitForEvent('download'),page.locator(id).first().click()]);
 return {name:d.suggestedFilename(),buffer:fs.readFileSync(await d.path())};
};
const fit=async p=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .dialog-body')]
 .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.clientWidth,e.scrollWidth])),[]);
let checks=0;
async function audit(p){
 await p.evaluate(axe);
 const result=await p.evaluate(async()=>{
  const result=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
  return result.violations.map(r=>[r.id,r.nodes.slice(0,3).map(n=>n.target),r.nodes[0].failureSummary]);
 });
 assert.deepEqual(result,[]);checks++;
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
 const errors=[];
 const context=async options=>{
  const ctx=await browser.newContext({offline:true,viewport:{width:320,height:720},...options});
  ctx.on('page',p=>{
   p.setDefaultTimeout(4600);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error'&&/Content Security Policy/i.test(m.text()))errors.push(m.text().slice(0,175))});
  });
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  return ctx;
 };
 try{
  const ctx=await context(),t=await ctx.newPage();
  const click=name=>t.getByRole('button',{name,exact:true}).click();
  await t.goto(url('Worksheets.html'));
  await click('+ Add problem');await click('Free text');
  await t.fill('#written-q','Which is greater, 3/4 or 2/3? Explain.');
  await t.fill('#written-a','3/4 is greater.');await t.fill('#written-reason','PRIVATE-KEY · compare 9/12 with 8/12');
  const spoken='Which is greater, three quarters or two thirds? Explain.';
  await t.locator('#row-reading summary').click();await t.fill('#reading',spoken);await click('Add to sheet');
  await t.selectOption('#copies','3');await t.selectOption('#version','1');
  const stamp=await t.evaluate(()=>current.code);
  await click('Digital HTML');await fit(t);
  await t.check('#digital-single');await t.check('#digital-contrast');await t.selectOption('#digital-work','open');
  await fit(t);assert.match(await t.innerText('#digital-info'),/Version 2/);
  const [sample]=await Promise.all([ctx.waitForEvent('page'),t.locator('#try-digital').click()]);
  await sample.waitForLoadState();assert.equal(await sample.evaluate(()=>window.opener),null);
  await sample.fill('#answer-1','PREVIEWONLY');await sample.close();
  const sheet=await download(t,'#download-digital');
  assert(sheet.name.includes(stamp));
  const html=sheet.buffer.toString();
  assert(html.includes(spoken)&&html.includes('Version 2')&&html.includes(stamp));
  assert.equal((html.match(/\.json/gi)||[]).length,2);
  const publicPage=html.replace('id="entries-file" accept=".json,.html','').replace("'-answers.json'",'');
  assert.doesNotMatch(publicPage,/PRIVATE-KEY|3\/4 is greater|9\/12|8\/12|PREVIEWONLY|\.json|Version 1|alloflow-math-worksheet|teacher key|localStorage|sessionStorage|fetch\(/i);
  await t.keyboard.press('Escape');await click('Worked key');
  assert.match(await t.innerText('#preview'),/PRIVATE-KEY/);assert(await t.isHidden('#digital'));
  const setup=await download(t,'#save');
  await t.reload();await t.setInputFiles('#open-file',{...setup,mimeType:'application/json'});
  await t.waitForFunction(()=>generated.count===5);
  await click('Digital HTML');assert(await t.isChecked('#digital-single'));assert(await t.isChecked('#digital-contrast'));
  assert.equal(await t.inputValue('#digital-work'),'open');
  await t.close();console.log('Editor preview, chosen version, saved options and private key isolation passed.');
  const p=await ctx.newPage();
  await p.goto(asFile(sheet.buffer));await fit(p);await audit(p);
  assert.equal(await p.locator('.problem:visible').count(),1);
  assert.equal(await p.locator('body').getAttribute('data-theme'),'contrast');
  assert(await p.isVisible('#steps-1'));
  const ax=await ctx.newCDPSession(p);
  const {nodes}=await ax.send('Accessibility.getFullAXTree');
  const response=nodes.find(n=>n.role.value==='textbox'&&n.name.value==='Answer for problem 1');
  assert.match(response.description.value,/plus .* equals missing number.*Make ten first/);
  const active=()=>p.evaluate(()=>document.activeElement.id);
  await p.keyboard.press('Tab');assert.equal(await active(),'skip');
  await p.keyboard.press('Enter');assert.equal(await active(),'title-1');
  await p.locator('#problem-1 .skip').focus();await p.keyboard.press('Enter');assert.equal(await active(),'answer-1');
  await p.fill('#answer-1','0');assert.equal(await p.innerText('#count'),'1 of 5 answered');
  await p.focus('#mark-1-0');await p.keyboard.press('Space');await p.keyboard.press('ArrowDown');
  assert.equal(await active(),'mark-1-5');await p.keyboard.press('Space');
  await p.fill('#steps-1','FIRSTNOTES\nSecond line');await p.locator('#problem-1 .working summary').click();
  await p.locator('#problem-1 [data-move="1"]').click();
  assert.equal(await active(),'title-2');assert(await p.isHidden('#problem-1'));
  await p.fill('#answer-2','22');await p.locator('.tools [data-review]').click();
  assert.equal(await active(),'review-title');await p.locator('#list button').last().click();assert.equal(await active(),'title-5');
  assert.match(await p.locator('#problem-5').ariaSnapshot(),/three quarters or two thirds/);
  await p.locator('#display').click();await p.selectOption('#theme','dark');await p.selectOption('#size','xl');
  await p.check('#spaced');await p.check('#word-mode');await fit(p);await audit(p);
  assert.equal(await p.innerText('#prompt-5'),spoken);
  const answer='LASTANSWER\n</textarea><img src=x onerror=alert(1)> & "draw"';
  await p.fill('#answer-5',answer);
  await p.fill('#steps-5','\nA line of work.');
  await p.fill('#name','Student "A" & <test>');
  await p.fill('#date','Day 1');
  assert.equal(await p.innerText('#count'),'3 of 5 answered');
  const saved=await download(p,'header .save');
  assert(saved.name.includes(stamp));assert.doesNotMatch(saved.buffer.toString(),/PRIVATE-KEY|<img src=x|axe-core/);
  await p.goto(asFile(saved.buffer));
  assert.equal(await p.locator('script').count(),1);assert.equal(await p.locator('img').count(),0);
  assert.equal(await p.inputValue('#name'),'Student "A" & <test>');
  assert.equal(await p.inputValue('#answer-1'),'0');assert.equal(await p.inputValue('#answer-5'),answer);
  assert.equal(await p.inputValue('#steps-5'),'\nA line of work.');
  assert(await p.isChecked('#mark-1-5')&&await p.isChecked('#mark-1-0'));
  assert(await p.isVisible('#problem-5')&&await p.isHidden('#problem-2'));
  assert.equal(await p.inputValue('#theme'),'dark');assert.equal(await p.inputValue('#size'),'xl');
  assert.equal(await p.innerText('#count'),'3 of 5 answered');await fit(p);
  console.log('Accessible math description, keyboard, work mats, review and offline save / resume passed.');
  await p.locator('.tools #single').uncheck();await p.locator('#problem-1 .working summary').click();
  await p.check('#single');
  for(const format of ['Letter','A4']){
   const bytes=await p.pdf({format});
   assert(bytes.length>10000);
   if(process.env.STUDIO_CHECK_PDF){
    const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');
    const loading=pdfjs.getDocument({data:new Uint8Array(bytes),verbosity:0});
    const doc=await loading.promise;
    const text=[];
    for(let i=1;i<=doc.numPages;i++)text.push((await(await doc.getPage(i)).getTextContent()).items.map(x=>x.str).join(' '));
    const content=text.join('\n').replace(/\s/g,'');
    for(const snippet of ['FIRSTNOTES','LASTANSWER','Problem1of5','Problem2of5','Problem3of5','Problem4of5','Problem5of5']){
     assert(content.includes(snippet),format+' missing '+snippet);
    }
    await loading.destroy();
   }
  }
  assert.equal(await p.locator('.problem:visible').count(),1);
  await p.locator('#list button').last().click();
  await p.fill('#answer-5','Updated answer');
  const second=await download(p,'#review .save');await p.goto(asFile(second.buffer));
  assert.equal(await p.inputValue('#answer-5'),'Updated answer');assert.equal(await p.locator('script').count(),1);
  assert.equal(await p.locator('.on-paper').count(),await p.locator('textarea,input[type=text]').count());
  const simple=await context({javaScriptEnabled:false}),fallback=await simple.newPage();
  await fallback.goto(asFile(second.buffer));assert.equal(await fallback.locator('.problem:visible').count(),5);
  assert.equal(await fallback.inputValue('#answer-5'),'Updated answer');assert(await fallback.isHidden('#display'));
  await fallback.fill('#answer-1','7');await fit(fallback);await simple.close();
  await p.goto(url('Students/Math-digital.html'));await p.locator('#display').click();
  await p.check('#spaced');await p.selectOption('#size','xl');await fit(p);await audit(p);
  await p.emulateMedia({forcedColors:'active'});await fit(p);
  await p.emulateMedia({forcedColors:'none'});await p.setViewportSize({width:1280,height:900});await audit(p);
  await p.close();
  console.log('Repeat save, Letter/A4, no-script fallback and '+checks+' axe scans passed.');
  // Supply deterministic fake OS voices. The browser must never pick the
  // simulated cloud voice, and reading must not include a typed response.
  const voices=await context();
  await voices.addInitScript(()=>{
   const mock=new EventTarget();
   window.said=[];window.local=false;
   mock.getVoices=()=>[{lang:'en-US',localService:false},...(window.local?[{lang:'en-US',localService:true}]:[])];
   mock.speak=u=>window.said.push([u.text,u.voice.localService]);mock.cancel=()=>{};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const v=await voices.newPage();await v.goto(asFile(sheet.buffer));
  assert.equal(await v.locator('.listen:visible').count(),0);
  await v.evaluate(()=>{window.local=true;speechSynthesis.dispatchEvent(new Event('voiceschanged'))});
  await v.locator('#list button').last().click();await v.fill('#answer-5','PERSONAL');
  await v.locator('#problem-5 .listen').click();assert.deepEqual(await v.evaluate(()=>window.said),[[spoken,true]]);
  await v.locator('#problem-5 .listen').click();assert.equal(await v.innerText('#problem-5 .listen'),'Listen');
  await fit(v);await voices.close();
  assert.deepEqual(errors,[]);console.log('Mocked local-only speech, unspoken responses and offline request checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
