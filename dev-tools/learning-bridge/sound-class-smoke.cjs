// Export the whole Word Sounds class and a smaller language selection. No real learner data.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const qa=process.env.LAB_QA_DIR||fs.mkdtempSync(path.join(require('os').tmpdir(),'lab-sounds-'));
const kit=path.join(qa,'sound-class');
const zip=require(path.join(root,'packets_zip.js')),languages=require(path.join(root,'library-text.js'));
const codes=['en',...languages.codes];
const file=code=>'word_sounds'+(code==='en'?'':'_'+code)+'.html';
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
async function fit(p){
  assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll(
    'dialog[open],#soundClassKit,.soundLanguages,.soundLanguages label,main,section,.file'
  )].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>[n.id,n.clientWidth,n.scrollWidth])),[]);
}
async function audit(p){
  await p.evaluate(axe);
  assert.deepEqual(await p.evaluate(async()=>(await window.axe.run(document,{
    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}
  })).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary])),[]);
}
async function verify(p,requested,save=false){
  const [d]=await Promise.all([p.waitForEvent('download',{timeout:150000}),p.click('#soundClassDownload')]);
  const raw=fs.readFileSync(await d.path());
  const name=requested.length===codes.length?'Word-Sounds-all-languages.zip':'Word-Sounds-class.zip';
  assert.equal(d.suggestedFilename(),name);
  const entries=zip.readZip(raw);
  assert.deepEqual(entries.map(e=>e.name),['Start-here.html',...requested.map(file)]);
  assert(entries.every(e=>e.crcOk));
  const menu=Buffer.from(entries[0].bytes).toString();
  assert.doesNotMatch(menu,/<script|<form|<iframe|Worksheet-|Teacher setup|Answer key|labMathGuidance|https?:\/\//i);
  for(const code of codes)assert.equal(menu.includes('href="#lesson-'+code+'"'),requested.includes(code),code);
  for(const entry of entries.slice(1)){
    const original=fs.readFileSync(path.join(root,'practice',entry.name));
    assert(Buffer.from(entry.bytes).equals(original),entry.name);
  }
  if(save){
    fs.mkdirSync(kit,{recursive:true});
    fs.writeFileSync(path.join(qa,name),raw);
    for(const e of entries)if(['Start-here.html',file('uk'),file('ur')].includes(e.name))
      fs.writeFileSync(path.join(kit,e.name),e.bytes);
  }
  console.log('Verified',name,entries.length,'files',raw.length,'bytes');
}
async function menu(ctx){
  const p=await ctx.newPage();
  await p.goto(pathToFileURL(path.join(kit,'Start-here.html')).href);
  assert.equal(await p.locator('nav a').count(),23);
  await p.screenshot({path:path.join(qa,'sounds-menu.png'),fullPage:true});
  await audit(p);await p.setViewportSize({width:320,height:780});
  for(const code of codes){
    await p.click('nav a[href="#lesson-'+code+'"]');
    const section=p.locator('#lesson-'+code);
    assert.equal(await p.locator('section:visible').count(),1);
    assert.equal(await section.locator('.file').getAttribute('href'),'./'+file(code));
    await section.locator('.size').check();
    assert(await section.locator('article').evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=24));
    await fit(p);
    if(code!=='en'){
      assert.equal(await section.locator('.translation:visible').count(),4);
      assert.equal(await section.locator('strong').getAttribute('lang'),code);
      assert.equal(await section.locator('strong').getAttribute('dir'),['ar','fa','ps','ur'].includes(code)?'rtl':'ltr');
      await section.locator('.language').uncheck();
      assert.equal(await section.locator('.translation:visible').count(),0);
      await section.locator('.language').check();
    }
    if(code==='uk'||code==='ur'){
      assert(await section.locator('bdi[lang=en]').evaluateAll(items=>items.length&&items.every(item=>
        item.clientHeight<1.25*parseFloat(getComputedStyle(item).lineHeight))));
      await audit(p);
      await p.screenshot({path:path.join(qa,'class-voice-'+code+'.png'),fullPage:true});
      const [tab]=await Promise.all([ctx.waitForEvent('page'),section.locator('.file').click()]);
      await tab.waitForSelector('[data-bilingual-banner="start"][lang="'+code+'"]:visible');
      assert(await tab.evaluate(()=>window.opener===null));await tab.close();
    }
    await section.locator('.back').click();
  }
  await p.close();
}
async function test(browser,url,offline){
  const ctx=await browser.newContext({offline,viewport:{width:1120,height:850}});
  const errors=[];
  ctx.on('page',page=>{page.setDefaultTimeout(24000);page.on('pageerror',e=>errors.push(e.message))});
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)errors.push(r.url())});
  try{
    const p=await ctx.newPage();
    await p.goto(url);
    await p.click('#settings');await p.click('#hear');
    await p.selectOption('#language','uk');await p.click('#soundSend');
    assert.equal(await p.locator('#soundClassKit').count(),1);
    assert.equal(await p.inputValue('#guideLang'),'uk');
    assert.match(await p.innerText('#soundClassDownload'),/all 23 languages/);
    if(offline){await verify(p,codes,true);await menu(ctx)}
    await p.click('#guideClose');await p.waitForSelector('#soundClassKit',{state:'detached'});
    await p.locator('nav').getByText('Educators',{exact:true}).click();await p.click('#tabDirectory');
    await p.selectOption('#activityLocale','uk');
    await p.fill('#activityQuery','rhyming');await p.click('#activityList .activityGuide');
    await p.click('#soundClassKit summary');
    await p.setViewportSize({width:320,height:800});
    await fit(p);
    const selected=p.locator('#soundClassKit input:checked');
    await p.locator('#soundClassKit').getByText('Clear',{exact:true}).click();
    assert.equal(await selected.count(),0);assert(await p.isDisabled('#soundClassDownload'));
    for(const code of ['uk','ur'])await p.check('#soundClassKit input[value="'+code+'"]');
    assert.equal(await selected.count(),2);await fit(p);
    await verify(p,['uk','ur']);
    await p.locator('#soundClassKit').getByText('Select all',{exact:true}).click();
    assert.equal(await selected.count(),23);
    if(!offline){
      const downloads=[];
      p.on('download',f=>downloads.push(f));
      await p.route('**/practice/word_sounds.html',route=>route.fulfill({body:'Wrong file'}));
      await p.click('#soundClassDownload');
      await p.waitForFunction(()=>document.querySelector('#soundClassKit p').textContent.includes('Could not'));
      assert.equal(downloads.length,0);
      assert(await p.isEnabled('#soundClassDownload'));
    }
    await p.click('#guideClose');await p.waitForSelector('#soundClassKit',{state:'detached'});
    await p.locator('nav').getByText('Families',{exact:true}).click();
    await p.fill('#activityQuery','rhyming');await p.click('#activityList .activityGuide');
    assert.equal(await p.locator('#soundClassKit').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS',new URL(url).protocol,'teacher and family views, class menu, chosen recording and ZIP checks');
  }finally{await ctx.close()}
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    await test(b,pathToFileURL(path.join(root,'index.html')).href,true);
    if(process.argv[3])await test(b,process.argv[3],false);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
