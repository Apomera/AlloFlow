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
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/sections');
   const prior=await save(p,'#save'),code=await p.evaluate(()=>current.code);
   assert.equal(JSON.parse(prior.buffer).version,'alloflow-math-worksheet/12');
   await load(prior);await t.waitForFunction(()=>current?.parts?.length===3);
   assert.equal(await t.evaluate(()=>current.code),code);
   await p.goto(url('Students/Math-sections.html',process.argv[3]));
   await p.fill('#answer-2','20');await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/20/);await t.click('#close-return');
   assert.equal(await t.locator('#preview .ws-demo').count(),0);
   console.log('Edition 24 sections, original matching code and saved work opened.');
  }
  await t.goto(url('Worksheets.html')+'#sample/sections');await t.reload();
  await t.waitForFunction(()=>current?.parts?.length===3);
  const code=()=>t.evaluate(()=>current.code),before=await code();
  await t.locator('#worked-examples').focus();await t.keyboard.press('Enter');
  assert.equal(await t.inputValue('#demo-position'),'2');
  assert.equal(await t.evaluate(()=>document.activeElement.id),'demo-position');
  await inspect(t);
  const change=(key,text)=>t.fill('#demo-'+key,text);
  await change('equation','12/3');
  assert.match(await t.innerText('#demo-info'),/gives away a fact in problem 1/);assert.ok(await t.isDisabled('#demo-apply'));
  assert.equal(await code(),before);await t.keyboard.press('Escape');assert.equal(await code(),before);
  await t.click('#preview .edit-demo');await t.click('#demo-remove');
  assert.equal(await t.locator('#preview .ws-demo').count(),0);
  await t.click('#undo');assert.equal(await code(),before);
  await t.click('#worked-examples');await change('explain','Place <one> tile on each tray & repeat.');
  await t.click('#demo-apply');const revised=await code();
  assert.notEqual(revised,before);assert.equal(await t.locator('#preview one').count(),0);
  assert.match(await t.innerText('#preview'),/<one> tile/);
  await t.click('#undo');assert.equal(await code(),before);await t.click('#redo');assert.equal(await code(),revised);
  await t.click('#undo');
  const {file,setup}=await download();
  assert.equal(JSON.parse(setup.buffer).items[2][4].demo.line.split('|')[0].trim(),'24 ÷ 3');
  assert.ok(!file.buffer.toString().includes('18 ÷ 3 = 6'));
  for(const key of [false,true]){
   if(key)await t.click('#key');
   for(const format of ['Letter','A4']){
    const {pages,words}=await printed(t,format);
    assert.equal(pages,3);
    if(words){
     assert.equal(words.split('24÷3=8').length,2);assert.equal(words.includes('18÷3=6'),key);
     assert.ok(words.includes('Eight rounds'.replace(' ','')));
    }
   }
  }
  await t.click('#student');
  console.log('Draft cancellation, guarded numbers, removal, Undo, Redo and paired Letter and A4 pages passed.');
  await p.addInitScript(()=>{
   const mock=new EventTarget();
   mock.getVoices=()=>[{lang:'en-US',localService:true}];mock.cancel=()=>{};
   mock.speak=u=>{window.lastUtterance=u.text;u.onend()};
   Object.defineProperty(window,'speechSynthesis',{value:mock,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
  });
  const listen=async selector=>{await p.click(selector);return p.evaluate(()=>window.lastUtterance)};
  await p.goto(dataURL(file));
  await p.selectOption('#part-menu','2');await p.click('#part-go');
  const example='#problem-3 .worked-demo .listen',problem='#problem-3 .practice-title .listen';
  assert.match(await listen(example),/Share 24 tiles/);
  assert.doesNotMatch(await listen(example),/Eight rounds|Set out|Share 18|divided by/);
  assert.match(await listen(problem),/Find one share.*Share 18 tiles/);
  assert.doesNotMatch(await listen(problem),/Share 24|Eight rounds|Set out|divided by/);
  await p.focus('#problem-3 .to-practice');await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'try-3');
  await p.focus('#aid-demo-start-3 summary');await p.keyboard.press('Space');
  const start=await listen(example);assert.match(start,/Set out 3/);assert.doesNotMatch(start,/Eight rounds|divided by/);
  await p.click('#aid-demo-solution-3 summary');await inspect(p);
  assert.match(await listen(example),/Eight rounds.*24 divided by 3 equals 8/);
  assert.doesNotMatch(await listen(problem),/24 divided by|Eight rounds/);
  await p.click('#aid-demo-solution-3 summary');
  assert.doesNotMatch(await listen(example),/Eight rounds|divided by/);
  await p.fill('#answer-3','6');await p.check('#help-4');
  await p.click('#display');await p.selectOption('#theme','dark');await p.selectOption('#size','xl');
  await p.check('#word-mode');await p.check('#spaced');await inspect(p);
  const saved=await save(p,'header .save');await p.goto(dataURL(saved));
  assert.ok(await p.locator('#demo-start-3').isVisible());assert.ok(!await p.locator('#demo-proof-3').isVisible());
  assert.equal(await p.inputValue('#answer-3'),'6');await p.click('#aid-demo-solution-3 summary');
  await fit(p);assert.match(await p.innerText('#demo-proof-3'),/24 divided by 3 equals 8/);
  await t.reload();await load(setup);await t.waitForFunction(()=>current?.cards[2].demo);
  await open(saved);
  const third=t.locator('.return-item').nth(2);
  assert.match(await third.innerText(),/Opened example first move and example solution/);
  assert.doesNotMatch(await third.innerText(),/Help requested/);
  await third.locator('details summary').first().click();await inspect(t);
  await t.click('#return-clear');await t.selectOption('#return-part','2');await t.click('#return-all');await t.click('#teach-selected');
  const screen=()=>t.innerText('#teach-preview');
  assert.match(await screen(),/Share 24 tiles/);assert.doesNotMatch(await screen(),/Eight rounds|24 ÷ 3 = 8|18 ÷ 3 = 6/);
  assert.ok(!await t.isVisible('#teach-record'));
  await t.click('[data-teach="more"]:visible');assert.match(await screen(),/Set out 3/);assert.doesNotMatch(await screen(),/Eight rounds/);
  await t.click('[data-teach="model"]:visible');assert.match(await screen(),/Eight rounds/);await inspect(t);
  await t.click('[data-teach="next"]:visible');assert.ok(await t.isVisible('#teach-record'));
  assert.match(await screen(),/Share 18 tiles/);assert.doesNotMatch(await screen(),/24 ÷ 3 = 8/);
  await t.click('#teach-close');await t.selectOption('#retry-mode','guided');await click('Create follow-up');
  assert.ok(!await t.evaluate(()=>current.cards.some(c=>c.demo)));
  console.log('Open and closed speech, keyboard skip, resume, optional evidence, selected teaching and clean follow-up passed.');
  await t.goto(url('Worksheets.html')+'#bridge/guide/6');await t.reload();
  await t.waitForFunction(()=>versions.length===6);
  await t.click('#worked-examples');await t.selectOption('#demo-position','1');
  await t.selectOption('#demo-skill','equivalent');await t.selectOption('#demo-style','2');
  await t.selectOption('#demo-display','open');await inspect(t);await t.click('#demo-apply');
  assert.ok(await t.evaluate(()=>versions.every(v=>v.cards[1].demo?.id==='equivalent'&&!v.cards[1].demo.onRequest)));
  await t.selectOption('#version',{index:5});assert.ok(await t.isDisabled('#worked-examples'));
  const variant=await download('ask');await p.goto(dataURL(variant.file));
  assert.equal(await p.locator('#problem-2 .worked-demo details').count(),0);
  assert.ok(await p.locator('#demo-proof-2').isVisible());
  await p.click('#display');await p.selectOption('#size','xl');await p.check('#spaced');await fit(p);
  await p.click('#aid-hint-1 summary');
  assert.ok(!(await p.getAttribute('#problem-1 .listen','data-read')).includes('demo'));
  await t.selectOption('#version',{index:0});await t.click('#preview .edit-demo');
  await t.selectOption('#demo-source','own');await change('equation','18 × 14');
  await t.fill('#demo-story','');await change('cue','Use place value.');
  await t.waitForFunction(()=>!el('demo-apply').disabled);
  assert.match(await t.innerText('#demo-note'),/No picture/);
  await t.click('#demo-apply');await t.click('#preview .edit-demo');assert.equal(await t.inputValue('#demo-equation'),'18 × 14');
  await t.keyboard.press('Escape');
  await t.evaluate(()=>{
   const d=sheets.lessons.defaults('groups');d.bounds[0]=[4,4];d.bounds[1]=[2,7];applySetup(sheets.lessons.build(d));
  });
  await t.click('#worked-examples');await t.selectOption('#demo-position','1');
  assert.ok(await t.isChecked('#demo-limits'));assert.ok(await t.isDisabled('#demo-apply'));
  assert.match(await t.innerText('#demo-info'),/No other facts fit/);await inspect(t);
  await t.uncheck('#demo-limits');assert.ok(await t.isEnabled('#demo-apply'));
  await t.click('#demo-apply');assert.ok(await t.evaluate(()=>current.cards.every(c=>c.a===4&&c.b>=2&&c.b<=7)));
  const fallback=await browser.newContext({javaScriptEnabled:false,offline:true,viewport:{width:320,height:740}});
  const plain=await fallback.newPage();await plain.goto(url('Students/Math-sections.html'));
  await plain.click('#aid-demo-solution-3 summary');assert.ok(await plain.locator('#demo-proof-3').isVisible());
  assert.ok(await plain.locator('#answer-3').isEditable());await fit(plain);await fallback.close();
  console.log('Six versions, editable Studio and authored examples, script-free use and '+audits+' accessibility scans passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
