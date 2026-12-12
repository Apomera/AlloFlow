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
  const Zip=require('jszip'),unzip=file=>Zip.loadAsync(file.buffer,{checkCRC32:true});
  const get=async(zip,name)=>({name,mimeType:'text/html',buffer:await zip.file(name).async('nodebuffer')});
  const keys=zip=>Object.keys(zip.files);
  const codes=()=>t.evaluate(()=>[current.number,versions.map(p=>p.code)]);
  if(process.argv[3]){
   await p.goto(url('Worksheets.html',process.argv[3])+'#sample/compare');
   const earlier=await save(p,'#save'),prior=await p.evaluate(()=>current.code);
   await load(earlier);await t.waitForFunction(value=>current.code===value,prior);
   await p.goto(url('Students/Math-compare.html',process.argv[3]));
   await p.locator('#problem-1 .step-picks input').first().check();
   await p.fill('#answer-1','20');await open(await save(p,'header .save'));
   assert.match(await t.innerText('#return-list'),/20/);await t.click('#close-return');
   console.log('Earlier comparison setup, code, first move and saved work opened.');
  }
  await t.goto(url('Worksheets.html')+'#sample/compare');await t.reload();
  await t.click('#lesson-revise');await t.selectOption('#lesson-copies','6');
  await t.selectOption('#lesson-version','4');await t.click('#lesson-apply');
  const initial=await codes(),list=initial[1];assert.equal(initial[0],5);assert.equal(new Set(list).size,6);
  await t.click('#key');await t.focus('#export-open');await t.keyboard.press('Enter');
  assert.equal(await t.evaluate(()=>document.activeElement.id),'export-title');
  await inspect(t);
  await t.click('#export-choose summary');await t.click('#export-current');
  const choices=t.locator('#export-list input');
  assert.equal(await choices.count(),6);assert.ok(await choices.nth(4).isChecked());
  await choices.nth(4).uncheck();assert.ok(await t.isDisabled('#export-student-zip'));
  assert.ok(await t.isEnabled('#export-teacher-zip'));
  await choices.nth(4).check();await choices.nth(1).check();await t.selectOption('#export-format','digital');
  await t.click('#export-names summary');await t.fill('#export-label',' ../ Week 2 / ');
  assert.match(await t.innerText('#export-example'),/Math-Week-2-V2-/);
  await inspect(t);
  const stem=i=>'Math-Week-2-V'+(i+1)+'-'+list[i]+'-';
  const small=await unzip(await save(t,'#export-student-zip'));
  assert.deepEqual(keys(small),[stem(1)+'digital.html',stem(4)+'digital.html']);
  await t.selectOption('#export-format','print');
  const simple=await unzip(await save(t,'#export-student-zip'));
  assert.deepEqual(keys(simple),[stem(1)+'print.html',stem(4)+'print.html']);
  const backup=await unzip(await save(t,'#export-teacher-zip'));
  assert.equal(keys(backup).length,8);
  const setup=await get(backup,'Worksheet-'+list[0]+'.json');
  const master=await get(backup,'PRIVATE-Open-worksheet.html');
  assert.ok((await save(t,'#export-editor')).buffer.equals(master.buffer));
  await t.click('#export-all');await t.selectOption('#export-format','both');
  const pack=await unzip(await save(t,'#export-student-zip'));assert.equal(keys(pack).length,12);
  const file=(i,which)=>(which==='key'?'PRIVATE-':'')+stem(i)+which+'.html';
  for(const [i] of list.entries()){
   for(const which of ['digital','print','key']){
    const name=file(i,which),entry=await get(which==='key'?backup:pack,name);
    const correct=await t.evaluate(([i,type])=>type==='digital'?DigitalSheet.file(versions[i],SheetView,digitalAssets):
     SheetView.file(versions[i],type==='key',copyCSS),[i,which]);
    assert.ok(entry.buffer.equals(Buffer.from(correct)),name);
    if(which==='print')assert.doesNotMatch(correct,/<script/);
   }
  }
  console.log('Offline selective exports and complete sets exactly matched each student and teacher document from the editor, even with a key in the preview.');
  const assignment=await get(pack,file(4,'digital'));
  await p.goto(dataURL(assignment));
  assert.equal(await p.evaluate(()=>document.body.dataset.code),list[4]);await inspect(p);
  await p.click('#aid-demo-start-1 summary');await p.locator('#problem-1 .step-picks input').first().check();
  await p.selectOption('#group-1-1','4');await p.fill('#answer-1','20');
  const privateNote='Synthetic learner note 743';
  if(!await p.isVisible('#steps-1'))await p.locator('#problem-1 summary').filter({hasText:'Show my work'}).click();
  await p.fill('#steps-1',privateNote);
  const filled=await save(p,'header .save');
  await t.goto(dataURL(master));await fit(t);assert.deepEqual(await codes(),initial);
  assert.ok(!await t.isVisible('#studio-home'));assert.match(await t.innerText('#teacher-label'),/Private/i);
  await open(filled);assert.match(await t.innerText('#return-list'),new RegExp(privateNote));await inspect(t);
  await t.click('#close-return');await t.click('#export-open');
  const second=await save(t,'#export-editor');
  assert.ok(second.buffer.equals(master.buffer));assert.ok(!second.buffer.includes(privateNote));
  await t.keyboard.press('Escape');assert.equal(await t.evaluate(()=>document.activeElement.id),'export-open');
  if(!await t.isVisible('#title'))await t.click('#customize summary');
  const custom='M &amp; </template><script>oops</script>';
  await t.fill('#title',custom);await t.click('#export-open');
  const newer=await save(t,'#export-editor');assert.ok(!newer.buffer.includes(custom));
  await t.goto(dataURL(newer));assert.equal(await t.inputValue('#title'),custom);await fit(t);
  await load(setup);await t.waitForFunction(()=>current.number===1);
  assert.deepEqual((await codes())[1],list);
  await t.goto(url('Worksheets.html'));await t.click('#export-open');assert.ok(!await t.isVisible('#export-choose'));
  assert.ok(!await t.isVisible('#export-duplicates'));
  const stale=await t.evaluate(async()=>{
   let sent=0,finish;
   const complete=JSZip.prototype.generateAsync,send=download;
   JSZip.prototype.generateAsync=()=>new Promise(resolve=>{finish=resolve});
   download=()=>sent++;
   try{
    const first=el('export-student-zip').onclick();
    const label=el('export-done').textContent;
    el('export-done').click();el('export-open').click();finish(new Uint8Array());await first;
    const next=el('export-teacher-zip').onclick();revision++;finish(new Uint8Array());await next;
    return [sent,label,el('export-status').textContent];
   }finally{JSZip.prototype.generateAsync=complete;download=send}
  });
  assert.deepEqual(stale.slice(0,2),[0,'Cancel']);assert.match(stale[2],/Worksheet changed/);
  await t.click('#export-close');
  await t.evaluate(()=>{
   const s=sheets.editable(sheets.generate({...sheets.base('columns'),copies:6}));
   s.items.forEach(q=>q[3]=true);applySetup(s);
  });
  await t.click('#export-open');assert.ok(await t.isVisible('#export-duplicates'));
  await t.click('#export-choose summary');await t.click('#export-current');assert.ok(!await t.isVisible('#export-duplicates'));
  const changed=master.buffer.toString().replace('id="local-worksheet">{"format":"math-teacher/1"','id="local-worksheet">{"format":"other"');
  assert.ok(changed.includes('id="local-worksheet">{"format":"other"'));
  await t.goto(dataURL({buffer:Buffer.from(changed)}));assert.ok(await t.isVisible('#teacher-fault'));
  assert.equal(await t.locator('#export-open').count(),0);await fit(t);
  console.log('Portable editor, private review, fresh backup, safe text, JSON, cancellation, stale request, duplicate and damaged setup checks passed. '+audits+' automated accessibility scans passed.');

  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
