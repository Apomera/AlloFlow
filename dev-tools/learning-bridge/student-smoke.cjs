// Compare the separate, student-only distribution with its trusted Lab inputs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const lab=path.resolve(process.argv[2]),root=path.resolve(process.argv[3]);
const manifest=require(path.join(lab,'packets-site-manifest.json'));
const all=fs.readdirSync(root,{recursive:true,withFileTypes:true});
const names=all.filter(e=>e.isFile()).map(e=>path.relative(root,path.join(e.parentPath,e.name)).replaceAll('\\','/'));
const assets=['Read-me.txt','index.html','school.css','lab.css','mark.svg','coast.svg','practice-catalog.js','featured.json',
  'library.js','home-guide.js','library-text.js','packets_station_bilingual.js'];
const expectedMath=new Set();
if(manifest.mathLessons){
  assert.equal(manifest.mathLessons,18);
  assets.push('math-catalog.js','math-text.js','math-lessons.js','math.css');
  for(const [i,id] of require('./math-lessons.cjs').ids.entries()){
    for(const type of ['learn','pairs','stories'])expectedMath.add('math-studio/Students/'+id+'-'+type+'.html');
    for(const suffix of ['','-print'])expectedMath.add('math-lessons/Students/M'+String(i+1).padStart(2,'0')+suffix+'.html');
  }
}
const lessonFiles=expectedMath.size;
for(const f of assets)assert(names.includes(f),'Missing public asset '+f);
for(const f of names){
  if(assets.includes(f))continue;
  if(!expectedMath.delete(f))assert.match(f,/^(?:practice\/[a-z0-9_]+|math-studio\/Students\/Math-[a-z0-9-]+)\.html$/);
  assert(fs.readFileSync(path.join(lab,f)).equals(fs.readFileSync(path.join(root,f))),f);
  assert(!/key|setup|worksheet[s]\.html|review\.html/i.test(f),f);
}
assert.equal(expectedMath.size,0);
assert.equal(names.filter(f=>f.startsWith('practice/')).length,manifest.practiceFiles);
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const labels=require(path.join(root,'library-text.js'));
async function readingControls(p,local){
  const fit=async code=>{
    const overflow=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll(
      '.libraryTools,#studentOptions,header,#library,article,.hero,.intro,.launch,dialog[open],.libraryLabel'
    )].filter(e=>!e.closest('.visuallyHidden')&&e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth]));
    assert.deepEqual(overflow,[],code+' '+JSON.stringify(overflow));
  };
  const font=selector=>p.locator(selector).first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  const normal=await font('#activityList article p');
  await p.click('#activitySize');
  assert.equal(await p.getAttribute('#activitySize','aria-pressed'),'true');
  assert(await font('#activityList article p')>normal+3);
  for(const code of labels.codes){
    await p.selectOption('#activityLocale',code);
    assert.equal(await p.getAttribute('#activityQuery','placeholder'),labels.labels(code).search);
    assert.equal(await p.innerText('#libraryHint'),local?labels.labels(code).offline:labels.controls[code][4]);
    assert.equal(await p.innerText('#openGuide .libraryLabel'),labels.labels(code).guide);
    assert(await font('.activityTranslation')>=22);
    await fit(code);
    await p.click('#openGuide');
    assert.equal(await p.getAttribute('#guideHeading .libraryLabel','lang'),code);
    assert.equal(await p.innerText('#printHomeDirections .libraryLabel'),labels.labels(code).print);
    assert.equal(await p.isVisible('#guideSource'),!!manifest.mathStudio);
    assert(await font('#guideSteps p[lang="'+code+'"]')>=22);
    await fit(code);
    if(code==='ar'&&process.env.LAB_QA_DIR&&local)await p.screenshot({path:path.join(process.env.LAB_QA_DIR,'directions-large.png')});
    await p.click('#guideClose');
  }
  await p.selectOption('#activityLocale','uk');
  await p.click('#activityToggle');
  assert(!await p.locator('#openGuide .libraryLabel,.activityTranslation').count());
  await p.click('#openGuide');
  assert.equal(await p.getAttribute('#guideToggle','aria-expanded'),'false');
  assert(!await p.locator('#guideSteps [lang=uk]').count());
  await p.click('#guideToggle');
  assert.equal(await p.locator('#guideSteps [lang=uk]').count(),3);
  await p.click('#guideClose');
  await p.click('#activitySize');
  assert.equal(await font('#activityList article p'),normal);
}
async function run(browser,url){
  const errors=[],ctx=await browser.newContext({offline:url.startsWith('file:'),viewport:{width:1280,height:860}});
  ctx.on('page',p=>{p.setDefaultTimeout(14000);p.on('pageerror',e=>errors.push(e.message))});
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)errors.push(r.url())});
  const p=await ctx.newPage(),test=await ctx.newPage();
  let scanning=false;
  p.on('requestfailed',r=>{
    // After normal stylesheet loading, axe tries a second CSSOM read via XHR.
    // Chrome blocks that read on file: pages. Still require all actual stylesheets.
    if(scanning&&r.resourceType()==='xhr'&&r.url().startsWith('file:')&&r.url().endsWith('.css'))return;
    errors.push([r.url(),r.resourceType(),r.failure()?.errorText]);
  });
  p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
  const checkActions=async()=>{
    const sizes=await p.locator('.activityActions :is(a,button):visible').evaluateAll(nodes=>nodes.map(el=>{
      const {width,height}=el.getBoundingClientRect();
      return [el.getAttribute('aria-label'),width,height];
    }));
    assert.equal(sizes.length,url.startsWith('file:')?3:6);
    for(const [label,w,h] of sizes)assert(w>=44&&h>=44,label+' is '+w+' by '+h);
  };
  await p.goto(url);await p.waitForSelector('#activityList article');
  assert.deepEqual(errors,[]);
  assert.deepEqual(await p.locator('link[rel=stylesheet]').evaluateAll(ls=>ls.filter(l=>!l.sheet).map(l=>l.href)),[]);
  await checkActions();
  assert.equal(await p.textContent('#product-name'),manifest.edition);
  assert.equal(await p.locator('#admin,#teacherTabs,#studio,#returns,#planner,.activityGuide').count(),0);
  for(const href of await p.locator('[href],[src]').evaluateAll(xs=>xs.map(x=>x.getAttribute('href')||x.getAttribute('src'))))
    assert(href.startsWith('#')||names.includes(href),href);
  if(process.env.LAB_QA_DIR&&url.startsWith('file:'))await p.screenshot({path:path.join(process.env.LAB_QA_DIR,'students-home.png')});
  await p.evaluate(axe);
  scanning=true;
  assert.deepEqual(await p.evaluate(async()=>{
    const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
    return r.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]);
  }),[]);
  scanning=false;
  if(url.startsWith('http')){
    // Same-site canonicalization must work for downloaded copies as well as Start.
    let redirected=false;
    await p.route('**/practice/*.html',route=>{
      redirected=true;
      return route.fulfill({status:308,headers:{location:route.request().url()+'?canonical=1'}});
    },{times:1});
    const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#activityList button').first().click()]);
    assert(redirected);
    assert(fs.readFileSync(await d.path()).equals(fs.readFileSync(path.join(root,'practice',d.suggestedFilename()))));
  }else assert(!await p.locator('#activityList button').first().isVisible());
  await p.setViewportSize({width:320,height:720});
  await checkActions();
  await readingControls(p,url.startsWith('file:'));
  await p.selectOption('#activityLocale','ar');await p.fill('#activityQuery','rhyming');
  const [a]=await Promise.all([ctx.waitForEvent('page'),p.click('#activityList a')]);
  await a.waitForSelector('[data-bilingual-banner][lang=ar]');assert(await a.evaluate(()=>window.opener===null));await a.close();
  await p.click('#openGuide');
  assert.equal(await p.inputValue('#guideLang'),'ar');
  assert(!await p.isVisible('#guideOpen'));assert(!await p.isVisible('#guideZip'));await p.click('#guideClose');
  const opts=await p.locator('#studentSet option').evaluateAll(nodes=>nodes.map(n=>n.value));
  if(manifest.mathStudio){
    const studio=require('./studio.cjs').readStudio(path.join(lab,'math-studio'));
    assert.equal(opts.length,Object.keys(studio.downloads).length);await p.click('#studentStudioOpen');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'studentSet');
    for(const id of opts){
      await p.selectOption('#studentSet',id);
      for(const target of ['#studentDigital','#studentPrintable']){
        const file=await p.getAttribute(target,'href');
        assert(names.includes(file)&&file.startsWith('math-studio/Students/'));
        await test.goto(new URL(file,url).href);
        if(target==='#studentDigital')await test.waitForSelector('header .save');
        else assert(!/teacher key|worked solutions/i.test(await test.innerText('body')));
      }
    }
    await p.click('#studentHelp');
    assert.equal(await p.inputValue('#guideKind'),'studio');
    assert.match(await p.innerText('#guideReturn'),/My-math/);
    await p.click('#guideClose');
  }else{
    assert.equal(opts.length,0);assert.equal(await p.locator('#studentStudioOpen').count(),0);
  }
  assert.equal(names.length,assets.length+manifest.practiceFiles+opts.length*2+lessonFiles);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  await ctx.close();console.log('PASS',new URL(url).protocol,'student-only library, no teacher files, independent practice, worksheets, language support, accessibility');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const url of [pathToFileURL(path.join(root,'index.html')).href,process.argv[4]].filter(Boolean))await run(b,url)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
