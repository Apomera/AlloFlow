'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const url=dir=>pathToFileURL(path.resolve(dir,'Worksheets.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
 try{
  const ctx=await browser.newContext({viewport:{width:1280,height:814},offline:true}),errors=[];
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const p=await ctx.newPage();p.setDefaultTimeout(4200);
  p.on('pageerror',e=>errors.push(e.message));
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const save=async id=>{
   const simple=id==='#file'&&await p.isHidden('#file');
   if(simple){await click('Digital HTML');await p.locator('#simple-format summary').click()}
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator(simple?'#simple':id).click()]);
   if(simple)await p.keyboard.press('Escape');
   return {name:d.suggestedFilename(),mimeType:id==='#save'?'application/json':'text/html',buffer:fs.readFileSync(await d.path())};
  };
  const fit=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .dialog-body')]
   .filter(e=>e.scrollWidth>e.clientWidth).map(e=>[e.id,e.clientWidth,e.scrollWidth])),[]);
  const seq=()=>p.evaluate(()=>current.cards.map(c=>c.q));
  const code=()=>p.evaluate(()=>current.code);
  const here=url(process.argv[2]);
  if(process.argv[3]){
   await p.goto(url(process.argv[3]));
   await p.fill('#count','7');await p.selectOption('#review','teen');await click('Keep problem 1');
   const file=await save('#save'),original=await seq(),stamp=await code();
   await p.goto(here);await p.setInputFiles('#open-file',file);
   await p.waitForFunction(()=>generated.count===7&&generated.items[0][3]);
   assert.equal(await code(),stamp);assert.deepEqual(await seq(),original);
   console.log('Opened an actual Edition 9 setup with its code, review questions and hold intact.');
  }
  await p.goto(here);await p.reload();
  const base=await seq();
  await p.selectOption('#preset','blank');await p.keyboard.press('Escape');
  assert.deepEqual(await seq(),base);assert(await p.isDisabled('#undo'));
  await p.selectOption('#preset','blank');
  await p.fill('#written-q','Which is greater,\n3/4 or 2/3?');assert(await p.isDisabled('#apply-row'));
  await p.fill('#written-a','3/4 is greater');await p.fill('#written-reason','Private explanation\n9/12 exceeds 8/12.');
  await p.locator('#row-help summary').click();await p.fill('#row-tip','Use equal parts.');await p.selectOption('#row-mat','quarters');
  await click('Create worksheet');
  const q='Which is greater, 3/4 or 2/3?';
  assert.deepEqual(await seq(),[q]);assert(await p.isHidden('#defaults'));
  await click('Generation settings');assert(await p.isVisible('#defaults'));await click('Generation settings');
  await p.keyboard.press('Control+z');assert.deepEqual(await seq(),base);
  await p.keyboard.press('Control+Shift+z');assert.deepEqual(await seq(),[q]);
  await click('+ Add problem');await click('Equation');
  await p.selectOption('#fact-op','÷');await p.fill('#fact-b','0');
  assert(await p.isDisabled('#apply-row'));assert.match(await p.innerText('#draft-error'),/nonzero/);
  await p.selectOption('#fact-op','+');await p.fill('#fact-a','23');await p.fill('#fact-b','18');
  await p.selectOption('#blank','0');await p.fill('#fact-unit','tiles');
  assert(await p.isHidden('#draft-answer'));await p.click('#desk-key summary');
  assert.match(await p.innerText('#draft-answer'),/23 tiles/);await click('Add to sheet');
  const eq='□ + 18 = 41';assert.deepEqual(await seq(),[q,eq]);
  await click('Edit problem 2');assert.equal(await p.inputValue('#blank'),'0');
  assert.equal(await p.inputValue('#fact-a'),'23');await p.fill('#fact-a','20');await click('Cancel');
  assert.deepEqual(await seq(),[q,eq]);
  await p.setViewportSize({width:320,height:680});await fit();
  await click('+ Problem');await click('Studio skill');await fit();
  await p.selectOption('#row-skill','groups');await p.selectOption('#row-level','0');
  await p.selectOption('#row-style','2');await p.uncheck('#row-hold');
  await p.click('#desk-view');const story=await p.innerText('#draft-q');
  await click('Add to sheet');await fit();assert.deepEqual(await seq(),[q,eq,story]);
  assert(await p.isVisible('#defaults'));
  await click('Preview');await click('Arrange');await fit();
  await click('Move down problem 1');await click('Duplicate problem 2');await click('Remove problem 4');
  await click('Cancel');assert.deepEqual(await seq(),[q,eq,story]);
  await click('Arrange');await click('Move down problem 1');await click('Apply order');
  assert.deepEqual(await seq(),[eq,q,story]);await click('Undo');assert.deepEqual(await seq(),[q,eq,story]);
  await click('Redo');assert.deepEqual(await seq(),[eq,q,story]);
  await p.setViewportSize({width:1270,height:812});await click('Arrange');
  await p.dragAndDrop('#order-list li:nth-child(2)','#order-list li:nth-child(1)');
  await click('Apply order');assert.deepEqual(await seq(),[q,eq,story]);
  console.log('Blank start, validated edits, phone controls, keyboard undo, redo, cancel and drag passed.');

  await p.fill('#count','12');assert.deepEqual((await seq()).slice(0,3),[q,eq,story]);
  await p.fill('#count','3');await p.selectOption('#format','math');
  assert.deepEqual(await seq(),[q,eq,story]);
  await p.selectOption('#copies','3');
  await p.selectOption('#version','1');assert(await p.isDisabled('#add'));
  assert.deepEqual((await seq()).slice(0,2),[q,eq]);assert.notEqual((await seq())[2],story);
  await p.selectOption('#version','0');await p.locator('#page-options summary').click();
  await p.selectOption('#space','grid');await p.selectOption('#columns','single');
  await p.selectOption('#font','mono');await p.uncheck('#nameLine');
  const setup=await save('#save'),student=await save('#file'),stamp=await code();
  assert.match(setup.buffer.toString(),/Private explanation/);
  assert.doesNotMatch(student.buffer.toString(),/Private explanation|3\/4 is greater|9\/12|23 tiles|23 \+ 18 = 41|<script|onclick=/);
  await click('Worked key');const key=await save('#file');
  assert.match(key.buffer.toString(),/Private explanation 9\/12 exceeds 8\/12/);
  assert.match(key.buffer.toString(),/23 tiles/);
  await p.reload();await p.setInputFiles('#open-file',setup);
  await p.waitForFunction(s=>current.code===s,stamp);
  assert.deepEqual(await seq(),[q,eq,story]);assert.equal(await p.inputValue('#space'),'grid');
  assert.equal(await p.locator('#preview .ws-name').count(),0);
  assert.equal(await p.locator('#preview .ws-mat').count(),1);
  const pages=await p.locator('#preview .ws-page').count();
  for(const copy of [student,key]){
   await p.goto('data:text/html;base64,'+copy.buffer.toString('base64'));
   assert.equal(await p.locator('.ws-page').count(),pages);
   if(copy===student)await p.locator('.ws-response input').first().fill('3/4');
   for(const format of ['Letter','A4']){
    const pdf=await p.pdf({format});
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length,pages);
   }
  }
  await p.goto(here);const previous=await seq();await click('Paste a list');await p.fill('#lines','? + 8 = 13\n20 / 4');
  await p.selectOption('#size','large');await p.selectOption('#layout','stack');
  const manual=await seq();await click('Add to existing sheet');
  assert.deepEqual(await seq(),previous.concat(manual));
  await click('Undo');assert.deepEqual(await seq(),manual);
  await click('Edit sheet');assert.deepEqual(await seq(),previous);
  await click('Paste a list');assert.deepEqual(await seq(),manual);
  await click('Use as new sheet');
  assert.deepEqual(await seq(),manual);assert.equal(await p.inputValue('#size'),'large');
  assert.equal(await p.inputValue('#layout'),'stack');
  await click('Undo');assert(await p.isVisible('#lines'));assert.deepEqual(await seq(),manual);
  await click('Redo');assert(await p.isHidden('#lines'));
  assert.deepEqual(errors,[]);
  console.log('Version locks, saved setup, private key separation, 4 PDF page counts and pasted list edits passed offline.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
