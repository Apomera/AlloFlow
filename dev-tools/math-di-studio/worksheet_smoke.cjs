'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
 try{
  const ctx=await browser.newContext({viewport:{width:320,height:760},offline:true}),errors=[];
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const p=await ctx.newPage();p.setDefaultTimeout(5000);
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const save=async id=>{
   const simple=id==='#file'&&await p.isHidden('#file');
   if(simple){await click('Digital HTML');await p.locator('#simple-format summary').click()}
   const wait=p.waitForEvent('download');await p.locator(simple?'#simple':id).click();
   const d=await wait,buffer=fs.readFileSync(await d.path());
   if(simple){await p.locator('#simple-format summary').click();await p.keyboard.press('Escape')}
   return {name:d.suggestedFilename(),mimeType:id==='#save'?'application/json':'text/html',buffer};
  };
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const pages=async(page,n,format)=>{
   const bytes=await page.pdf({format});
   assert.equal(bytes.toString('latin1').match(/\/Type\s*\/Page\b/g).length,n,format+' print pages');
  };
  await p.goto(url('Start.html'));await p.selectOption('#pick','3');
  assert.equal(await p.locator('a[href="Worksheets.html#bridge"]').count(),1);
  const [planner]=await Promise.all([ctx.waitForEvent('page'),p.getByRole('link',{name:/Plan a lesson/}).click()]);
  await planner.locator('#lesson-planner[open]').waitFor();
  assert.equal(await planner.inputValue('#lesson-skill'),'bridge');assert.equal(await planner.evaluate(()=>window.opener),null);
  await planner.close();
  await click('Student files');await fit();
  const open=p.getByRole('link',{name:/Build a worksheet/});
  const [lesson]=await Promise.all([ctx.waitForEvent('page'),open.click()]);
  await lesson.waitForLoadState();
  assert.equal(await lesson.evaluate(()=>window.opener),null);
  assert.equal(await lesson.inputValue('#skill'),'bridge');
  await lesson.close();
  await p.goto(url('Groups.html'));
  await p.evaluate(()=>{
   const s=groups.start('bridge',0,6);
   while(s.phase!=='done'){
    if(s.phase==='teach')groups.act(s,'next');
    else{for(let i=0;i<6;i++)groups.rate(s,i,'alone');groups.act(s,'lock')}
   }
   startGroup(s);
  });
  const link=p.getByRole('link',{name:/Build group worksheets/});
  const href=await link.getAttribute('href');
  assert.equal(href,'Worksheets.html#bridge/guide/6');
  await p.goto(new URL(href,p.url()).href);await fit();
  assert.equal(await p.locator('#paper .ws-page').count(),6);
  await click('Keep problem 1');
  const seq=()=>p.evaluate(()=>versions.map(v=>v.cards.map(c=>c.q)));
  const old=await seq();assert.equal(new Set(old.map(v=>v[0])).size,1);
  assert.equal(new Set(old.map(v=>v[1])).size,6);
  await click('Swap problem 2');
  const swapped=await seq();assert.notEqual(swapped[0][1],old[0][1]);assert.equal(swapped[0][2],old[0][2]);
  await click('New numbers');const changed=await seq();
  assert.equal(changed[0][0],old[0][0]);assert.notEqual(changed[0][1],swapped[0][1]);
  await p.selectOption('#support','plain');assert.deepEqual(await seq(),changed);
  assert.equal(await p.locator('#preview .ws-art,#preview .ws-hint,#preview .ws-mat').count(),0);
  await p.selectOption('#support','guide');await p.selectOption('#version','3');
  const code=await p.evaluate(()=>current.code);
  const setup=await save('#save'),sheet=await save('#file');
  assert(sheet.name.includes(code));
  assert.doesNotMatch(sheet.buffer.toString(),/<script|class="ws-solution"|Private|Version 1|alloflow-math-worksheet|groups\.html/i);
  await click('Worked key');const key=await save('#file');assert(key.name.includes(code));
  assert.match(key.buffer.toString(),/Version 4/);
  await p.reload();await p.setInputFiles('#open-file',setup);
  await p.waitForFunction(q=>versions[0].cards[0].q===q&&generated.items[0][3],changed[0][0]);
  assert.deepEqual(await seq(),changed);
  await p.setInputFiles('#open-file',{...setup,buffer:Buffer.from('{"version":"alloflow-math-group/1"}')});
  await p.waitForFunction(()=>el('warning').innerText.includes('not changed'));
  assert.deepEqual(await seq(),changed);
  await p.selectOption('#copies','1');await click('Paste a list');
  await p.fill('#lines','8 + 5\n7 / 2');assert(await p.isDisabled('#print'));assert(await p.isDisabled('#file'));
  assert.equal(await p.locator('#paper .ws-page').count(),0);
  assert.match(await p.innerText('#warning'),/Line 2/);
  await p.fill('#lines','? + 8 = 13\n24 / 4 | Share 24 pens among 4 friends. How many pens for each?');
  await p.fill('#example','6 + 7');await p.locator('#customize summary').click();
  await p.fill('#title','Review & <practice>');await p.fill('#directions','Draw or explain.');await fit();
  const manual=await save('#save'),manualSheet=await save('#file');
  assert.doesNotMatch(manualSheet.buffer.toString(),/24 ÷ 4|5 \+ 8 = 13|<practice>/);
  await p.reload();await p.setInputFiles('#open-file',manual);await p.waitForFunction(()=>own);
  await click('Worked key');assert.match(await p.innerText('#preview'),/24 ÷ 4 = 6/);await fit();
  console.log('Studio and group entry, mixed versions, holds, setup round trips, invalid equations and manual keys passed.');
  // Use actual downloaded bytes in a fresh offline context via a data URL.
  const q=await ctx.newPage();
  await q.goto('data:text/html;base64,'+sheet.buffer.toString('base64'));
  assert.match(await q.innerText('body'),/Version 4/i);
  assert.equal(await q.locator('.ws-response').count(),4);
  assert.equal(await q.locator('.ws-solution,script,form,a').count(),0);
  const first=q.locator('.ws-response input').first();
  await first.fill('14');assert.equal(await first.inputValue(),'14');
  await pages(q,1,'Letter');await q.reload();assert.equal(await first.inputValue(),'');
  await q.goto('data:text/html;base64,'+key.buffer.toString('base64'));
  assert.equal(await q.locator('.ws-solution').count(),4);assert.equal(await q.locator('input').count(),0);
  await pages(q,1,'A4');
  await q.goto(url('Students/Math-worksheet.html'));await pages(q,1,'A4');
  const sample=await q.innerText('.ws-band span:last-child');
  await q.goto(url('WorksheetKey.html'));assert.equal(await q.innerText('.ws-band span:last-child'),sample);
  await q.close();
  await p.goto(url('Worksheets.html'));await p.reload();
  const fits=await p.evaluate(()=>{
   let count=0;
   for(const l of skills)for(const support of ['guide','tools','plain','model']){
    applySetup(sheets.generate({...sheets.base(l.id),review:l.id==='parts'?'groups':'parts',support,format:'both',layout:'stack',size:'large'}));
    for(const key of [true,false]){
     displayCopy(key);
     if(document.documentElement.scrollWidth>innerWidth||/NaN|undefined/.test(el('preview').innerText))throw Error('Width '+l.id+' '+support);
     count++;
    }
   }
   return count;
  });
  const catalog=require('./worksheet_math.js').allSkills(require('./lessons.cjs'));
  assert.deepEqual(await p.evaluate(()=>skills.map(s=>s.id)),catalog.map(s=>s.id));
  assert.equal(fits,8*catalog.length);console.log('Downloaded student sheet, typing, separate key, sample pair and '+fits+' mobile layouts passed.');
  await p.emulateMedia({media:'print'});await p.setViewportSize({width:700,height:970});
  const checked=await p.evaluate(()=>{
   let pages=0;
   function fit(plan){
    for(const key of [true,false]){
     el('paper').innerHTML=SheetView.pages(plan,key);
     for(const pg of el('paper').querySelectorAll('.ws-page')){
      if(pg.offsetHeight>960||pg.scrollWidth>701)throw Error('Print overflow '+[plan.title,key,plan.s.size,plan.s.support,plan.s.format,pg.offsetHeight,pg.scrollWidth]);
      pages++;
     }
    }
   }
   for(const size of ['standard','large']){
    for(const l of skills)for(const format of ['stories','math'])for(const support of ['guide','tools','plain','model']){
     fit(sheets.plan(sheets.generate({...sheets.base(l.id),size,format,support,count:10,layout:'stack'})));
    }
    fit(sheets.plan({...sheets.base('bridge'),size,source:'own',example:'7 + 5',title:'W'.repeat(42),directions:'W'.repeat(88),
     lines:Array(12).fill('9999 - 9911 | '+'W'.repeat(86)).join('\n')}));
   }
   return pages;
  });
  for(const [id,size,support,count,copies] of [['bridge','standard','guide',4,6],['trade','large','tools',8,2],['tenths','large','plain',11,1]]){
   for(const key of [true,false]){
    const n=await p.evaluate(config=>{
     applySetup(sheets.generate({...sheets.base(config.id),...config,layout:'stack'}));displayCopy(config.key);
     return versions.reduce((n,v)=>n+v.pages.length,0);
    },{id,size,support,count,copies,key});
    assert.equal(await p.locator('#paper .ws-page').count(),n);
    for(const format of ['Letter','A4'])await pages(p,n,format);
   }
  }
  console.log(checked+' print layouts, 12 complete PDF page counts and offline requests checked.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
