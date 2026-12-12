// Simulate a school changing only featured.json. No upload or student accounts.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]),zip=require(path.join(root,'packets_zip.js'));
const defaults=require(path.join(root,'featured.json'));
const chosen=['word_sounds','life_skills_money_g912','manip_fractions_g45'];
const second=['choice_story_elements_g35','stem_parallel_g912','sel_chunk_it'];
const download=async(p,selector)=>{
  const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
  return fs.readFileSync(await d.path());
};
async function test(browser,home){
  const http=home.startsWith('http'),errors=[];
  const ctx=await browser.newContext({offline:!http,viewport:{width:1150,height:840}});
  const p=await ctx.newPage();p.setDefaultTimeout(13000);
  p.on('pageerror',e=>errors.push(e.message));
  const shown=()=>p.locator('#activityList h3').evaluateAll(h=>h.map(el=>el.id.slice(9)));
  let update=second;
  if(http)await p.route('**/featured.json',r=>{
    assert.equal(r.request().method(),'GET');
    return update?r.fulfill({json:{format:'alloflow-featured/1',activities:update}}):r.fulfill({status:404});
  });
  await p.goto(home);
  if(http)await p.waitForFunction(()=>document.getElementById('featureSource').textContent.includes('loaded'));
  assert.deepEqual(await shown(),http?second:defaults.activities);
  await p.click('#settings');await p.getByRole('button',{name:'Updates',exact:true}).click();
  await p.click('#featureShortcut');assert(await p.isVisible('#feature1'));
  const select=async ids=>{for(const [i,key] of ids.entries())await p.selectOption('#feature'+(i+1),key)};
  await select([chosen[0],chosen[0],chosen[1]]);
  assert(await p.isDisabled('#featurePreview'));assert(await p.isDisabled('#featureExport'));
  await select(chosen);await p.click('#featurePreview');assert.deepEqual(await shown(),chosen);
  await p.locator('nav').getByText('Students').click();assert.deepEqual(await shown(),chosen);
  await p.locator('nav').getByText('Educators').click();
  await p.click('#featurePlan details summary');
  const config=JSON.parse(await download(p,'#featureExport'));
  assert.deepEqual(config,{format:'alloflow-featured/1',activities:chosen});
  if(http){
    const check=async value=>{
      update=value;
      await Promise.all([p.waitForResponse('**/featured.json'),p.click('#featureCheck')]);
      await p.waitForFunction(()=>document.getElementById('featureSource').textContent.includes('current activities'));
      assert.deepEqual(await shown(),chosen);
    };
    for(const invalid of [null,['https://invalid.example/',chosen[0],chosen[1]],[chosen[0],chosen[0],chosen[1]]])await check(invalid);
    update=defaults.activities;
    await p.click('#featureCheck');
    await p.waitForFunction(()=>document.getElementById('featureSource').textContent.includes('loaded'));
    assert.deepEqual(await shown(),chosen);
    assert.equal(await p.inputValue('#feature1'),chosen[0]);
  }
  await p.click('#featureBundle');await p.selectOption('#guideLang','ar');
  const data=await download(p,'#guideZip');
  const files=zip.readZip(data);
  assert.deepEqual(files.map(f=>f.name),['Start-here.html','word_sounds_ar.html',...chosen.slice(1).map(id=>id+'.html')]);
  assert(files.every(f=>f.crcOk));
  const menu=Buffer.from(files[0].bytes).toString();
  assert.doesNotMatch(menu,/<script|Answer key|Teacher setup/i);
  for(const f of files.slice(1)){
    assert(menu.includes('href="./'+f.name+'"'));
    assert(fs.readFileSync(path.join(root,'practice',f.name)).equals(Buffer.from(f.bytes)));
  }
  await p.evaluate(()=>{window.print=()=>{}});
  for(const [code,format] of [['ar','Letter'],['ps','A4'],['zh','Letter'],['rw','A4'],['uk','Letter']]){
    await p.selectOption('#guideLang',code);await p.click('#printHomeDirections');
    const pdf=await p.pdf({format,printBackground:true});
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1,code+' '+format);
    if(process.env.LAB_QA_DIR&&!http)fs.writeFileSync(path.join(process.env.LAB_QA_DIR,'weekly-'+code+'.pdf'),pdf);
  }
  await p.click('#guideClose');
  await p.click('#settings');await p.getByRole('button',{name:'Branding',exact:true}).click();
  await p.fill('#titleInput','Harbor Academy');await p.fill('#orgInput','Example School');
  await p.fill('#placeInput','Harbor campus');await p.selectOption('#palette','#1d4582');await p.click('#apply');
  const design=JSON.parse(await download(p,'#export'));
  assert.equal(design.name,'Harbor Academy');assert.equal(design.place,'Harbor campus');
  assert.deepEqual(design.featured,chosen);
  if(process.env.LAB_QA_DIR&&!http)fs.writeFileSync(path.join(process.env.LAB_QA_DIR,'test-design.json'),JSON.stringify(design));
  await p.keyboard.press('Escape');await p.click('#featureReset');
  assert.deepEqual(await shown(),defaults.activities);
  assert.equal(await p.textContent('#locality span'),'Harbor campus');
  await p.setViewportSize({width:320,height:720});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);await ctx.close();
  console.log('PASS',new URL(home).protocol,'featured activities, teacher preview, weekly ZIP with recorded language, single-page guides and school design');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const home of [pathToFileURL(path.join(root,'index.html')).href,process.argv[3]].filter(Boolean))await test(b,home)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
