// Synthetic returns only. Exercise the real save, match, review and follow-up paths.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
async function download(p,selector){
  const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
  const name=d.suggestedFilename();
  return {name,buffer:fs.readFileSync(await d.path()),mimeType:name.endsWith('.json')?'application/json':'text/html'};
}
async function fit(p){
  assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],dialog[open] .dialog-body,dialog[open] .dialog-foot')]
    .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.clientWidth,e.scrollWidth])),[]);
}
async function audit(p){
  await p.evaluate(axe);
  const issues=await p.evaluate(async()=>{
    const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
    return r.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]);
  });
  assert.deepEqual(issues,[]);
}
async function exercise(browser,home){
  const origin=new URL(home).origin,errors=[];
  const ctx=await browser.newContext({viewport:{width:1280,height:830},offline:home.startsWith('file:')});
  ctx.on('page',p=>{p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message))});
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==origin)errors.push(r.url())});
  const lab=await ctx.newPage(),s=await ctx.newPage(),editor=await ctx.newPage();
  await lab.goto(home);
  await lab.locator('nav').getByText('Educators',{exact:true}).click();
  await lab.click('#tabReturns');
  const [p]=await Promise.all([ctx.waitForEvent('page'),lab.click('#reviewStudio')]);
  await p.waitForSelector('#desk[open]');
  assert.match(p.url(),/\/studio-review\.html$/);
  assert(await p.evaluate(()=>window.opener===null));
  const capture=async name=>{
    if(process.env.LAB_QA_DIR&&home.startsWith('file:'))await p.screenshot({path:path.join(process.env.LAB_QA_DIR,name+'.png')});
  };
  await fit(p);await capture('review-open');await audit(p);
  const student=async id=>{
    const file=await lab.getAttribute('#studioSet option[value="'+id+'"]','data-student');
    await s.goto(new URL('math-studio/Students/'+file,home).href);
    await s.check('#help-1');
    if(id==='blocks'){
      await s.fill('#answer-1','24');
      for(const action of ['open','keep','take-one'])await s.click('#problem-1 [data-place="'+action+'"]');
    }
    return download(s,'header .save');
  };
  const blocks=await student('blocks'),first=await student('try'),fade=await student('teach');
  await editor.goto(new URL('math-studio/Worksheets.html',home).href);
  await editor.selectOption('#copies','3');await editor.selectOption('#version','2');
  await editor.getByRole('button',{name:'Digital HTML',exact:true}).click();
  const setup=await download(editor,'#backup-setup'),sheet=await download(editor,'#download-digital');
  await s.goto('data:text/html;base64,'+sheet.buffer.toString('base64'));
  await s.fill('#name','Fictional Sample');await s.fill('#answer-1','0');await s.check('#help-2');
  const custom=await download(s,'header .save');
  const edited=(f,change)=>{
    const text=f.buffer.toString().replace(/(<template id="math-work">)(.*?)(<\/template>)/s,(_,open,record,close)=>{
      const data=JSON.parse(record);change(data);return open+JSON.stringify(data)+close;
    });
    return {...f,buffer:Buffer.from(text)};
  };
  const bad=edited(blocks,d=>{d.rows[0].mat=['2,12','']});
  const wrong=edited(blocks,d=>{d.support='wrong'});
  const copy=edited(blocks,d=>{d.rows[0].answer='23'});
  copy.name='Fictional return <em>.html';
  copy.buffer=Buffer.concat([Buffer.from('<script>window.shouldNotRun=true</script>'),copy.buffer]);
  const select=async (selector,files)=>{
    await p.setInputFiles(selector,files);
    await p.waitForFunction(()=>document.getElementById('desk-results').getAttribute('aria-busy')==='false');
  };
  await select('#desk-files',[blocks,first,fade,custom,bad,wrong,copy,sheet]);
  assert.equal(await p.locator('#desk-list li').count(),8);
  const labels=await p.locator('#desk-list strong').allTextContents();
  assert.match(labels[0],/Trade a ten/);assert.match(labels[1],/Try first/);assert.match(labels[2],/Teach and fade/);
  assert.match(labels[3],/Need setup/);assert.match(labels[4],/Could not read/);assert.match(labels[5],/Need setup/);
  assert.match(labels[7],/Could not read/);
  assert.match(await p.innerText('#desk-trends'),/Trade a ten.*Problem 1.*2 files/);
  assert.equal(await p.evaluate(()=>window.shouldNotRun),undefined);
  assert.doesNotMatch(await p.innerText('#desk'),/Fictional/);
  await p.check('#desk-names');
  assert.match(await p.innerText('#desk-list'),/Fictional return <em>/);
  assert.equal(await p.locator('#desk-list em').count(),0);await p.uncheck('#desk-names');
  await select('#desk-json',[{name:'wrong.json',buffer:Buffer.from('{}'),mimeType:'application/json'}]);
  assert.match(await p.innerText('#desk-message'),/unreadable/);
  await select('#desk-json',[setup]);
  assert.match(await p.locator('#desk-list strong').nth(2).innerText(),/Teach and fade/);
  assert.match(await p.innerText('#desk-review-4'),/Review/);
  assert.match(await p.locator('#desk-list strong').nth(3).innerText(),/Version 3/);
  assert.doesNotMatch(await p.innerText('#desk'),/Fictional/);
  assert.deepEqual(await p.locator('#desk-counts strong').allTextContents(),['5','5','5','3']);
  await p.evaluate(()=>document.getElementById('desk-body').scrollTop=0);
  await capture('review-results');await audit(p);
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:750});await fit(p);
    if(width===390)await capture('review-mobile');
  }
  for(const [choice,n] of [['invalid',2],['ready',5],['help',5],['blank',5],['setup',1],['all',8]]){
    await p.selectOption('#desk-filter',choice);assert.equal(await p.locator('#desk-list li').count(),n);
  }
  const open=async n=>{
    await p.click('#desk-review-'+n);await p.waitForSelector('#return-content');
    assert.equal(await p.textContent('#return-error'),'');
    await fit(p);
  };
  for(const n of [2,3,7,1]){
    await open(n);
    if(n===1)assert.match(await p.innerText('#return-list'),/2 tens and 12 ones/);
    await p.click('#desk-back');await p.waitForSelector('#desk[open]');
    assert.equal(await p.locator('#return-list li').count(),0);
    assert(!await p.isChecked('#desk-names'));
  }
  await select('#desk-files',[blocks,first]);
  assert.match(await p.innerText('#desk-message'),/Skipped 2 identical copies/);
  assert.equal(await p.locator('#desk-list li').count(),8);
  await p.selectOption('#desk-filter','help');
  await p.click('#desk-remove-7');
  assert(!await p.isVisible('#desk-trends'));
  assert.deepEqual(await p.locator('#desk-counts strong').allTextContents(),['4','4','4','3']);
  await p.selectOption('#desk-filter','all');
  assert.match(await p.locator('#desk-list strong').last().innerText(),/^File 8/);
  await select('#desk-files',[{...copy,name:blocks.name}]);
  assert(await p.isVisible('#desk-review-9'));
  assert(await p.isVisible('#desk-trends'));
  await open(4);
  assert.match(await p.innerText('#return-name'),/Fictional Sample/);
  assert.match(await p.innerText('#return-info'),/Version 3.*1 of 4 answered/);
  await p.click('#make-retry');
  await p.waitForSelector('#return-dialog',{state:'hidden'});
  assert(!/Fictional/.test(await p.innerText('#paper')));
  await p.click('#desk-open');
  const confirm=p.waitForEvent('dialog').then(async box=>{assert.match(box.message(),/unsaved/);await box.dismiss()});
  await Promise.all([confirm,p.click('#desk-review-1')]);
  assert(await p.isVisible('#desk'));
  await p.click('#desk-clear');assert.equal(await p.locator('#desk-list li').count(),0);
  assert.equal(await p.innerText('#desk-custom'),'');
  await p.keyboard.press('Escape');await p.click('#show-samples');
  assert.equal(await p.locator('#sample-list a:not([href^="math-studio/"])').count(),0);
  assert.equal(await p.locator('#sample-list a').count(),4*await lab.locator('#studioSet option').count());
  await p.keyboard.press('Escape');await p.click('#desk-open');
  await select('#desk-files',[blocks]);await p.reload();await p.waitForSelector('#desk[open]');
  assert.equal(await p.locator('#desk-list li').count(),0);
  await lab.click('#settings');
  const [demo]=await Promise.all([ctx.waitForEvent('page'),lab.click('#tourReview')]);
  await demo.waitForSelector('#desk-trends button');
  assert.deepEqual(await demo.locator('#desk-counts strong').allTextContents(),['3','2','1','0']);
  assert(!await demo.isVisible('#desk-choose'));
  await demo.click('#desk-review-1');
  await demo.waitForSelector('#return-list li');
  const linked=await lab.locator('#tourMath').count();
  assert.match(await demo.innerText('#return-list'),linked?/Do I still have 31/:/Do I still have 32/);
  await demo.click('#desk-back');
  await demo.click('#desk-trends button');
  await demo.waitForSelector('#return-content');
  assert.equal(await demo.innerText('#return-name'),'Paper or oral work');
  assert.match(await demo.innerText('#return-count'),linked?/^1 of 5 selected/:/^1 of 4 selected/);
  if(linked)assert.match(await demo.innerText('#return-list'),/31 − 8/);
  assert.equal(await demo.locator('#return-list li:visible').count(),1);
  assert.doesNotMatch(await demo.innerText('#return-dialog'),/Fictional|Do I still|mixed up|File 1/);
  if(await demo.locator('#teach-selected').count()){
    await demo.waitForSelector('#teach-dialog[open]');
    const jumps=await demo.locator('#teach-jump option').allTextContents();
    assert(jumps.some(t=>t.includes('Problem 1'))&&!jumps.some(t=>t.includes('Problem 2')));
    await demo.click('#teach-here');
    await demo.click('#teach-here-panel [data-teach=pause]');
    assert.doesNotMatch(await demo.innerText('#teach-here-view'),/Fictional|Do I still|mixed up|Teacher key|File 1/);
    await demo.click('#teach-here-panel [data-teach=pause]');
    await demo.click('#teach-here-return');await demo.click('#teach-close');
  }
  await demo.click('#make-retry');
  await demo.waitForSelector('#return-dialog',{state:'hidden'});
  assert.equal(await demo.evaluate(()=>current.cards.length),1);
  await demo.getByRole('button',{name:'Digital HTML',exact:true}).click();
  const retry=await download(demo,'#download-digital');
  assert.doesNotMatch(retry.buffer.toString(),/Fictional example|Do I still|mixed up|I traded one ten/);
  await demo.keyboard.press('Escape');await demo.click('#desk-open');
  await demo.click('#desk-clear');
  assert(await demo.isVisible('#desk-choose'));assert.equal(await demo.locator('#desk-list li').count(),0);
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('PASS',new URL(home).protocol,'Studio review, validation, help counts, privacy, follow-up, layout and accessibility');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const home of [pathToFileURL(path.join(root,'index.html')).href,process.argv[3]].filter(Boolean))await exercise(b,home)}
  finally{await b.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
