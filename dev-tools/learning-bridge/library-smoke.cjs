// Run against a generated distribution. Only the generated samples are exercised.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]),manifest=require(path.join(root,'packets-site-manifest.json'));
const zip=require(path.join(root,'packets_zip.js')),verify=require(path.join(root,'packets_verify_core.js'));
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const total=manifest.practiceActivities;
assert(total>=47);
async function download(p,selector){
  const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
  return fs.readFileSync(await d.path());
}
async function audit(p){
  await p.evaluate(axe);
  const issues=await p.evaluate(async()=>{
    const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
    return r.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]);
  });
  assert.deepEqual(issues,[]);
}
async function run(browser,url){
  const context=await browser.newContext({offline:url.startsWith('file:'),viewport:{width:1280,height:870}});
  const errors=[];
  context.on('page',page=>{page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message))});
  context.on('request',req=>{if(/^https?:/.test(req.url())&&new URL(req.url()).origin!==new URL(url).origin)errors.push(req.url())});
  const p=await context.newPage();
  await p.goto(url);await p.waitForSelector('#activityList article');
  const role=name=>p.locator('nav').getByRole('button',{name,exact:true}).click();
  const capture=async name=>{
    if(process.env.LAB_QA_DIR&&url.startsWith('file:'))await p.screenshot({path:path.join(process.env.LAB_QA_DIR,name+'.png')});
  };
  const fit=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#library,#activityList article,dialog[open]')]
    .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.clientWidth,e.scrollWidth])),[]);
  const entries=await p.evaluate(()=>window.labActivities);
  assert.equal(entries.length,total);
  assert.equal(new Set(entries.map(a=>a.id)).size,total);
  assert.equal(await p.locator('#activityList article').count(),3);
  assert(!await p.isVisible('#workspace'));assert(!await p.isVisible('#activityBand'));
  await capture('library-home');await audit(p);
  await p.click('#browseLibrary');assert.equal(await p.evaluate(()=>document.activeElement.id),'libraryTitle');
  await p.fill('#activityQuery','buses');
  assert.equal(await p.locator('#activityList article').count(),1);
  await p.selectOption('#activityTopic','Math');assert.equal(await p.locator('#activityList article').count(),0);
  assert.match(await p.innerText('#libraryCount'),/clear the filters/);
  await p.click('#activityReset');assert.equal(await p.inputValue('#activityQuery'),'');
  await p.click('#activityMore');assert.equal(await p.locator('#activityList article').count(),9);
  assert.equal(await p.evaluate(()=>document.activeElement===document.querySelectorAll('#activityList a')[3]),true);
  while(await p.isVisible('#activityMore'))await p.click('#activityMore');
  const urls=await p.locator('#activityList a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
  assert.equal(urls.length,total);
  const probe=await context.newPage();
  for(const [i,a] of entries.entries()){
    const file='practice/'+a.id+'.html';
    assert.equal(urls[i],file);
    const source=fs.readFileSync(path.join(root,file));
    assert.equal(manifest.entries.find(e=>e.path===file).sha256,a.sha256);
    if(url.startsWith('file:')){
      const report=verify.verifyPacket(source),{lesson}=verify.readParts(source);
      assert(report.ok&&report.result==='closed'&&report.script.verdict==='agree',file);
      assert.equal(lesson.mode||lesson.helpPlan?.mode,'practice');assert(!lesson.submit);
      assert.equal(lesson.bilingual.codes.length,a.id==='word_sounds'?22:14);
      await probe.goto(new URL(file,url).href);
      await probe.waitForSelector('#app button:visible');
      assert((await probe.innerText('#app')).length>30,file);
    }
  }
  await probe.close();
  await p.fill('#activityQuery','one-step');
  const start='#activityList article:first-child a';
  const [launched]=await Promise.all([context.waitForEvent('page'),p.click(start)]);
  await launched.waitForSelector('#app button:visible');
  assert.match(launched.url(),/practice\/manip_balance_g68\.html$/);
  assert(await launched.evaluate(()=>window.opener===null));
  await launched.close();
  const disk=fs.readFileSync(path.join(root,'practice/manip_balance_g68.html'));
  assert(disk.equals(await download(p,'#activityList .activityActions button')));
  await role('Families');
  await p.click('#activityList article:first-child .activityGuide');
  await p.selectOption('#guideLang','ar');
  const parts=zip.readZip(await download(p,'#guideZip'));
  assert.deepEqual(parts.map(x=>x.name),['Start-here.html','manip_balance_g68.html']);
  assert(parts.every(file=>file.crcOk));assert(disk.equals(Buffer.from(parts[1].bytes)));
  assert.match(Buffer.from(parts[0].bytes).toString(),/lang="ar"/);
  await p.click('#guideClose');
  for(const width of [320,390,760,900,1280]){
    await p.setViewportSize({width,height:820});
    for(const view of ['Students','Families','Educators']){
      await role(view);await fit();
      if(view==='Educators')assert(await p.isVisible('#activityBand'));
      if(width===390&&view==='Students'){
        await p.evaluate(()=>scrollTo(0,0));await capture('library-mobile');
      }
    }
  }
  await p.selectOption('#activityBand','9-12');
  assert.equal(await p.locator('#activityList article').count()>0,true);
  assert((await p.locator('#activityList .activitySubject').allTextContents()).every(label=>label.includes('9–12')));
  await audit(p);
  await p.click('#tabPlan');assert(!await p.isVisible('#library'));
  await role('Students');assert(await p.isVisible('#library'));assert(!await p.isVisible('#activityBand'));
  assert.equal(await p.inputValue('#activityBand'),'');
  assert.deepEqual(errors,[]);await context.close();
  console.log('PASS',new URL(url).protocol,total,'native activities, filters, direct launch, family download, privacy, layout and accessibility');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const url of [pathToFileURL(path.join(root,'index.html')).href,process.argv[3]].filter(Boolean))await run(b,url)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
