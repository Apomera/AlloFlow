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
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/difference');await p.click('#digital');
   const setup=await save(p,'#backup-setup'),old=await p.evaluate(()=>current.code);
   assert.equal(JSON.parse(setup.buffer).version,'alloflow-math-worksheet/20');
   await p.goto(dataURL(await save(p,'#download-digital')));
   await p.fill('#answer-1','MATCH_PRIOR');
   await load(setup);await t.waitForFunction(c=>current.code===c,old);
   assert.equal(await t.locator('#preview .ws-compare').count(),1);
   await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/MATCH_PRIOR/);
   await t.click('#close-return');
   await t.goto(url('Worksheets.html'));
   console.log('Prior missing-amount setup, original code and native return passed.');
  }
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async selector=>{await p.click(selector);return p.evaluate(()=>window.lastUtterance)};
  const edit=()=>click('Edit problem 1'),apply=()=>t.click('#apply-row');
  const currentChoices=()=>t.evaluate(()=>current.cards[0].options);
  const pick=value=>t.selectOption('#answer-position',String(value));
  const active=()=>t.evaluate(()=>document.activeElement.id);
  const original=await code();await edit();
  await t.selectOption('#row-skill','regroupSubtract');await t.selectOption('#row-level','1');
  await t.selectOption('#row-a','42');await t.selectOption('#row-b','17');await t.selectOption('#row-style','0');
  await t.focus('#tune-choices');await t.keyboard.press('Enter');assert.equal(await active(),'answer-position');
  await t.selectOption('#row-count','3');await pick(1);await click('Suggest alternatives');
  const values=()=>t.locator('#tuner-fields :is(select,input)').evaluateAll(list=>list.map(e=>e.value));
  const expected=['35','25','24'];
  assert.deepEqual(await values(),expected);assert.ok(await t.isDisabled('#row-hold'));assert.ok(await t.isChecked('#row-hold'));
  assert.ok(await t.locator('#pick-value-B').evaluate(e=>e.readOnly));
  await t.click('#tuner-talk summary');assert.match(await t.innerText('#tuner-questions'),/still bundled/);
  await inspect(t);
  await t.selectOption('#row-b','18');assert.ok(await t.isDisabled('#apply-row'));
  assert.match(await t.innerText('#draft-error'),/Choice C matches the calculated/);
  assert.equal(await t.inputValue('#pick-value-B'),'24');
  await t.fill('#pick-value-C','035');assert.ok(await t.isDisabled('#apply-row'));
  assert.equal(await t.getAttribute('#pick-value-C','aria-invalid'),'true');
  await t.fill('#pick-value-C','1e2');assert.match(await t.innerText('#draft-error'),/whole number/);
  await t.fill('#pick-value-C','24');await t.selectOption('#row-b','17');
  assert.equal(await t.innerText('#draft-error'),'');
  await click('Rotate choices');assert.deepEqual(await values(),['25','24','35']);
  await t.selectOption('#row-count','4');assert.equal((await values()).length,4);
  await t.selectOption('#row-count','3');await pick(1);await click('Suggest alternatives');
  assert.deepEqual(await values(),expected);
  await t.click('#desk-view');assert.ok(await t.isHidden('#draft-answer'));
  await t.click('#desk-key summary');assert.match(await t.innerText('#draft-answer'),/B · 25/);
  await t.click('#desk-view');await apply();const changed=await code();
  assert.deepEqual(await currentChoices(),expected);assert.notEqual(changed,original);
  await t.click('#undo');assert.equal(await code(),original);await t.click('#redo');assert.equal(await code(),changed);
  await edit();assert.deepEqual(await values(),expected);
  await click('Add similar');assert.equal(await t.inputValue('#row-count'),'3');
  assert.ok(await t.isHidden('#choice-tuner'));await click('Skip new');assert.deepEqual(await values(),expected);
  await click('Use automatic choices');assert.ok(await t.isEnabled('#row-hold'));
  await t.keyboard.press('Escape');assert.ok(await t.isHidden('#problem-dialog'));assert.equal(await code(),changed);
  console.log('Calculated key, keyboard, position, invalid and duplicate values, private prompt, similar problem, order and Undo passed.');
  await t.selectOption('#copies','6');
  const all=await t.evaluate(()=>versions.map(p=>p.cards[0].options));
  assert.equal(all.length,6);for(const row of all)assert.deepEqual(row,expected);
  await t.selectOption('#copies','1');await t.click('#digital');await t.click('#simple-format summary');
  const plain=await save(t,'#simple'),setup=await save(t,'#backup-setup'),digital=await save(t,'#download-digital');
  assert.deepEqual(JSON.parse(setup.buffer).items[0][4].picks,[35,null,24]);
  await t.keyboard.press('Escape');await t.click('#key');const key=await save(t,'#file');
  await t.click('#student');
  for(const student of [plain,digital])assert.doesNotMatch(student.buffer.toString(),/42 − 17 = 25|still bundled|pick-value|customChoices|choiceIndex|calculated answer/);
  for(const [file,isKey] of [[plain,false],[key,true]]){
   await p.goto(dataURL(file));const n=await p.locator('.ws-page').count();
   assert.ok(n>=1);
   for(const format of ['A4','Letter']){
    const {pages,words}=await printed(p,format);assert.equal(pages,n);
    if(words)assert.equal(words.includes('42−17=25'),isKey);
   }
  }
  await p.goto(dataURL(digital));const first=p.locator('#answer-1 input[value=A]');
  await first.focus();await p.keyboard.press('Space');assert.ok(await first.isChecked());
  const reading=await listen('#problem-1 .listen');
  assert.match(reading,/42 minus 17.*A\. 35.*B\. 25.*C\. 24/);
  assert.doesNotMatch(reading,/bundled|key|correct/i);
  await p.click('#display');await p.selectOption('#size','xl');await p.selectOption('#theme','dark');await p.check('#spaced');
  await inspect(p);await p.click('#entries-jump');
  const record={...await save(p,'#entries-save'),mimeType:'application/json'};
  const saved=await save(p,'header .save');
  await p.goto(dataURL(saved));assert.ok(await first.isChecked());
  assert.equal(JSON.parse(record.buffer).rows[0].answer,'A');
  await t.reload();await load(setup);await t.waitForFunction(c=>current.code===c,changed);
  const firstItem=t.locator('.return-item').first();
  await open(record);await firstItem.locator('.return-choice-talk summary').click();
  assert.match(await firstItem.innerText(),/A · 35/);assert.match(await firstItem.innerText(),/B · 25/);
  assert.match(await firstItem.innerText(),/still bundled/);await inspect(t);await t.click('#close-return');
  await open(saved);assert.equal(await firstItem.locator('.return-choice-talk p').count(),1);
  await t.click('#close-return');await click('Review student work');await click('Review a paper copy');
  await firstItem.locator('.return-choice-talk summary').click();assert.equal(await firstItem.locator('.return-choice-talk p').count(),3);
  await inspect(t);await t.click('#close-return');
  console.log('Six copies, student separation, spoken choices, teacher setup, printed copies, private paper and digital questions passed.');
  await edit();await t.selectOption('#row-skill','compareHalf');await t.selectOption('#row-count','3');
  await click('Suggest alternatives');assert.equal(await t.locator('#tuner-fields select').count(),2);
  await pick(0);const sign=await t.inputValue('#pick-value-A');await t.selectOption('#pick-value-B',sign);
  assert.ok(await t.isDisabled('#apply-row'));await click('Suggest alternatives');await inspect(t);
  await t.selectOption('#row-skill','tenths');await t.selectOption('#row-a','4');await pick(2);
  await t.fill('#pick-value-A','4%');await t.fill('#pick-value-B','60');
  assert.equal(await t.inputValue('#pick-value-C'),'40%');await apply();
  assert.deepEqual(await currentChoices(),['4%','60%','40%']);
  await edit();await click('Equation');await t.fill('#fact-a','18');await t.selectOption('#fact-op','÷');
  await t.fill('#fact-b','3');await t.selectOption('#blank','1');await pick(1);
  await t.fill('#pick-value-A','6');await t.fill('#pick-value-C','9');assert.deepEqual(await values(),['6','3','9']);
  await t.setViewportSize({width:1250,height:790});await inspect(t);await apply();
  assert.deepEqual(await currentChoices(),['6','3','9']);
  console.log('Comparison signs, percentages, typed missing operand and '+audits+' accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
