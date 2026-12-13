// Use a local build with or without Math Studio. No real learner work is needed.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const review=fs.existsSync(path.join(root,'studio-review.html'));
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
async function examine(browser,url){
  const local=url.startsWith('file:');
  const ctx=await browser.newContext({offline:local,viewport:{width:1280,height:900}});
  const save=name=>local&&process.env.LAB_QA_DIR?path.join(process.env.LAB_QA_DIR,name):undefined;
  const errors=[];
  ctx.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
  const p=await ctx.newPage();
  p.setDefaultTimeout(18000);
  await p.goto(new URL('#district-tour',url).href);
  if(await p.evaluate(()=>document.documentElement.dataset.pilot)!=='on'){
    // A public build has no pilot pages. School setup opens on Branding and the tour link does nothing.
    assert(await p.isVisible('#settings'));
    assert(await p.isHidden('#panel'));
    assert.equal(await p.locator('#team').textContent(),'');
    assert.equal(await p.evaluate(()=>window.labPilot),null);
    assert(await p.isHidden('#tour'));
    await p.click('#settings');
    assert(await p.isVisible('#panel[open] #branding'));
    assert(await p.getByRole('dialog',{name:'Set up a student site'}).isVisible());
    assert(await p.isHidden('#sections button:first-child'));
    for(const id of ['#staffPrint','#pilotPrint','#tour','#team'])assert(await p.isHidden(id));
    await p.locator('#sections button').last().click();
    assert(await p.isVisible('#updates'));
    assert(await p.isHidden('#tour'));
    assert.deepEqual(errors,[]);
    console.log('PASS',new URL(url).protocol,'public build without pilot pages');
    await ctx.close();
    return;
  }
  assert(await p.isVisible('#panel[open] #tour'));
  assert.equal(await p.isVisible('#tourReview'),review);
  await p.evaluate(()=>{window.print=()=>{}});
  for(const width of [1280,768,390,320]){
    await p.setViewportSize({width,height:width>400?900:720});
    const fits=await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.offsetWidth<=innerWidth);
    assert(fits,'District tour overflow at '+width);
    if(save('tour.png')&&[1280,390].includes(width))await p.screenshot({path:save('tour-'+width+'.png')});
  }
  for(const format of ['Letter','A4']){
    await p.click('#pilotPrint');
    await p.evaluate(()=>Promise.all([...document.querySelectorAll('#sheet img')].map(i=>i.decode())));
    const text=await p.innerText('#sheet');
    const names=await p.evaluate(()=>window.labPilot.team.map(person=>person.name));
    assert.deepEqual(await p.locator('#sheet .pilotCredits strong').allTextContents(),names);
    assert.match(text,/22 home languages/);
    if(await p.isVisible('#tourMath'))assert.match(text,/W07 with blocks/);
    assert.match(text,review?/32 − 5/:/Make ten to add/);
    assert.equal(await p.textContent('#sheet .pilotLabel'),await p.textContent('#product-name'));
    const data=await p.pdf({format,printBackground:true,path:save('pilot-'+format.toLowerCase()+'.pdf')});
    assert.equal(data.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1,format+' overview page count');
    assert(await p.isHidden('#sheet'));
    await p.click('#staffPrint');
    await p.evaluate(()=>Promise.all([...document.querySelectorAll('#sheet img')].map(i=>i.decode())));
    assert.equal(await p.locator('#sheet .pilotPage').count(),3);
    const name=await p.textContent('#product-name');
    assert.deepEqual(await p.locator('#sheet .pilotLabel').allTextContents(),[name,name,name]);
    assert.equal(await p.locator('#sheet .staffCounts td:empty').count(),24);
    const hosting=await p.locator('#sheet .staffPage').last().textContent();
    assert.match(hosting,/featured\.json/);
    assert.match(hosting,/Student-library\.zip/);
    assert.equal(hosting.includes('index.html#math/M15'),await p.isVisible('#tourMath'));
    assert.equal(hosting.includes('index.html#math/W07'),await p.isVisible('#tourMath'));
    const packet=await p.pdf({format,printBackground:true,path:save('staff-'+format.toLowerCase()+'.pdf')});
    assert.equal(packet.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,3,format+' staff page count');
    assert(await p.isHidden('#sheet'));
  }
  await p.setViewportSize({width:1280,height:900});
  await p.evaluate(axe);
  const failures=await p.evaluate(async()=>{
    const result=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    return result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
  });
  assert.deepEqual(failures,[]);
  // The packet should also work when a second school applies its own design.
  const school='Harbor School for Arts & Applied Learning';
  const organization='Regional Schools · Office of Multilingual Student Services';
  await p.getByRole('button',{name:'Branding',exact:true}).click();
  await p.fill('#titleInput',school);
  await p.fill('#orgInput',organization);
  await p.selectOption('#palette','#1d4582');
  await p.click('#apply');
  await p.getByRole('button',{name:'Tour',exact:true}).click();
  await p.click('#staffPrint');
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('#sheet img')].map(i=>i.decode())));
  for(const [selector,expected] of [['.pilotLabel',school],['.pilotOrg',organization]])
    assert.deepEqual(await p.locator('#sheet '+selector).allTextContents(),Array(3).fill(expected));
  const custom=await p.pdf({format:'Letter',printBackground:true,path:save('staff-custom.pdf')});
  assert.equal(custom.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,3,'custom staff page count');
  assert(await p.isHidden('#sheet'));
  const [activity]=await Promise.all([ctx.waitForEvent('page'),p.click('#tourTransit')]);
  await activity.waitForSelector('#app button:visible');
  assert.match(activity.url(),/practice\/life_skills_transit_g912\.html$/);
  assert(await activity.evaluate(()=>window.opener===null));
  await activity.close();
  await p.click('#hear');
  await p.selectOption('#language','ar');
  assert.equal(await p.getAttribute('#soundFull','href'),'practice/word_sounds_ar.html');
  assert(await p.isVisible('#translation'));
  await p.click('#toggle');
  assert(await p.isHidden('#translation'));
  await p.keyboard.press('Escape');
  await p.click('#settings');
  await p.click('#tourWeek');
  assert(await p.isVisible('#directory #featurePlan[open] #feature1'));
  assert.equal(await p.evaluate(()=>document.activeElement.id),'feature1');
  await p.goto(url);
  await p.goto(new URL('#educators',url).href);
  await p.reload();
  assert(await p.isVisible('#directory #library'));
  assert.deepEqual(errors,[]);
  console.log('PASS',new URL(url).protocol,'district tour, transit and language links, weekly picker, Letter and A4 overview and staff packet');
  await ctx.close();
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    for(const url of [pathToFileURL(path.join(root,'index.html')).href,process.argv[3]].filter(Boolean))
      await examine(b,url);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
