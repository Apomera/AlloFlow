// Use with the same local distribution over file: and optionally a loopback server.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const zip=require(path.join(root,'packets_zip.js'));
const studio=fs.existsSync(path.join(root,'math-studio/Start.html'));
const verify=require(path.join(root,'packets_verify_core.js'));
async function examine(browser,url){
  const context=await browser.newContext({viewport:{width:1280,height:840}});
  const errors=[];
  context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
  const p=await context.newPage();
  p.setDefaultTimeout(15000);
  await p.goto(url);
  const ids=await p.locator('[id]').evaluateAll(nodes=>nodes.map(node=>node.id));
  assert.equal(new Set(ids).size,ids.length,'Duplicate IDs on landing page');
  const role=name=>p.locator('nav').getByRole('button',{name,exact:true}).click();
  const fit=async selector=>{
    const sizes=await p.locator(selector).evaluate(el=>[el.clientWidth,el.scrollWidth]);
    assert(sizes[0]>0&&sizes[1]<=sizes[0]+1,selector+' '+sizes);
  };
  const download=async selector=>{
    const [file]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
    return fs.readFileSync(await file.path());
  };
  await p.evaluate(()=>{window.print=()=>{};});
  for(const width of [320,390,768,1024,1280]){
    await p.setViewportSize({width,height:800});
    for(const view of ['Students','Families','Educators']){
      await role(view);
      await fit('body');
      assert.equal(await p.isVisible('#teacherTabs'),view==='Educators');
      assert.equal(await p.isVisible('#openGuide'),view!=='Educators');
      if(view==='Educators'){
        const tabs=await p.locator('#teacherTabs button').all();
        assert.equal(tabs.length,studio?4:3);
        for(const tab of tabs){
          await tab.click();
          const id=await tab.getAttribute('aria-controls');
          assert(await p.isVisible('#'+id));
          if(id==='studio'&&await p.isVisible('#worksheetShelf')){
            await p.click('#worksheetShelf summary');
            await fit('#studio');
            await p.click('#worksheetShelf summary');
          }
          await fit('body');
          assert.equal(await p.locator('[role=tabpanel]:visible').count(),1);
        }
      }
    }
  }
  await p.focus('#tabReturns');
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.getAttribute('#tabDirectory','aria-selected'),'true');
  await p.keyboard.press('End');
  assert.equal(await p.getAttribute('#tabReturns','aria-selected'),'true');
  await p.click('#reviewPlan');
  assert(await p.isVisible('#lessonGoal'));
  await role('Families');
  await p.setViewportSize({width:320,height:740});
  await p.click('#openGuide');
  await p.selectOption('#guideKind','studio');
  assert(await p.isHidden('#guideOpen'));
  const codes=await p.locator('#guideLang option').evaluateAll(opts=>opts.map(o=>o.value));
  assert.deepEqual(codes,['en',...require('./library-text.js').codes]);
  for(const code of codes){
    await p.selectOption('#guideLang',code);
    await fit('#homeGuide');
    assert.equal(await p.locator('#guideSteps li').count(),3);
    if(code!=='en'){
      const translated=p.locator('#guideSteps p[lang="'+code+'"]');
      assert.equal(await translated.count(),3);
      assert.equal(await translated.first().getAttribute('dir'),['ar','fa','ps','ur'].includes(code)?'rtl':'ltr');
      assert((await translated.first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)))>=18);
      await p.click('#guideToggle');
      assert.equal(await translated.count(),0);
      await p.click('#guideToggle');
    }
    await p.click('#printHomeDirections');
    assert.equal(await p.locator('#sheet .guideList li').count(),3);
    assert.equal(await p.locator('#sheet p[lang="'+code+'"]').count(),3);
    await p.evaluate(()=>dispatchEvent(new Event('afterprint')));
  }
  await p.keyboard.press('Escape');
  await role('Educators');
  await p.setViewportSize({width:1024,height:860});
  async function bundle(button,code,expected){
    await p.click(button);
    await p.selectOption('#guideLang',code);
    const entries=zip.readZip(await download('#guideZip'));
    assert.equal(entries.length,2);
    assert(entries.every(e=>e.crcOk));
    assert.equal(entries[0].name,'Start-here.html');
    const guide=Buffer.from(entries[0].bytes).toString();
    assert(guide.includes('href="./'+entries[1].name+'"'));
    assert(guide.includes('lang="'+code+'"'));
    assert.doesNotMatch(guide,/<script|teacher key|answer key|worksheet setup/i);
    if(expected)assert(Buffer.from(entries[1].bytes).equals(fs.readFileSync(path.join(root,'math-studio','Students',expected))));
    else assert(verify.verifyPacket(Buffer.from(entries[1].bytes).toString()).ok);
    await p.click('#guideClose');
  }
  if(studio){
    await p.click('#tabStudio');
    await p.click('#worksheetShelf summary');
    for(const [id,name] of await p.locator('#studioSet option').evaluateAll(opts=>opts.map(o=>[o.value,o.dataset.student]))){
      await p.selectOption('#studioSet',id);
      await bundle('#sendWorksheet','ar',name);
    }
  }
  await p.click('#tabPlan');
  for(const goal of ['tens','balance','context','evidence']){
    await p.selectOption('#lessonGoal',goal);
    for(const level of ['core','support','extend']){
      await p.check('#practiceOptions input[value="'+level+'"]');
      await bundle('#sendPractice','uk');
    }
  }
  await p.reload();
  if(url.startsWith('http'))assert(await p.isVisible('#planner'));
  assert.deepEqual(errors,[]);
  console.log('PASS',new URL(url).protocol,'role navigation, 23 direction choices, student-only ZIPs');
  await context.close();
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    for(const url of [pathToFileURL(path.join(root,'index.html')).href,process.argv[3]].filter(Boolean))
      await examine(b,url);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
