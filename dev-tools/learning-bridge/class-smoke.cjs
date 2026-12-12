// Extract the real district download in a separate QA folder. Only open
// files created in this test. Do not require student accounts or uploads.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),JSZip=require('jszip'),{chromium}=require('playwright');
const qa=process.env.LAB_QA_DIR||fs.mkdtempSync(path.join(require('node:os').tmpdir(),'lab-class-'));
const root=path.resolve(process.argv[2]),codes=['en',...require('./library-text.js').codes];
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const read=f=>fs.readFileSync(path.join(root,f));
async function fit(p){
  assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('section,main,article,a,.translation')]
    .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>[n.id,n.textContent.slice(0,28)])),[]);
}
async function audit(p){
  await p.evaluate(axe);
  const issues=await p.evaluate(async()=>(await window.axe.run(document,{
    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}
  })).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]));
  assert.deepEqual(issues,[]);
}
async function inspect(ctx,guide){
  const p=await ctx.newPage();
  await p.goto(pathToFileURL(guide).href);
  assert.equal(codes.length,23);
  assert.equal(await p.locator('nav a').count(),codes.length);
  assert.equal(await p.locator('script,iframe,embed,object,form').count(),0);
  assert.equal(await p.locator('section:visible').count(),0);
  await p.screenshot({path:path.join(qa,'class-menu.png')});
  await audit(p);
  await p.setViewportSize({width:320,height:750});
  for(const code of codes){
    await fit(p);
    await p.click('nav [href="#lesson-'+code+'"]');
    const panel=p.locator('#lesson-'+code);
    assert(await panel.isVisible());
    assert.equal(await p.locator('section:visible').count(),1);
    assert.equal(await p.locator('.file:visible').count(),3);
    assert.deepEqual(await panel.locator('.file').evaluateAll(xs=>xs.map(a=>a.getAttribute('href'))),
      ['./M15-learn.html','./M15-work.html','./M15-print.html']);
    await panel.locator('.size').check();
    assert(await panel.locator('article').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=24));
    await fit(p);
    if(code!=='en'){
      assert.equal(await panel.locator('.translation:visible').count(),6);
      assert.equal(await panel.locator('article>strong').getAttribute('lang'),code);
      assert.equal(await panel.locator('article>strong').getAttribute('dir'),['ar','fa','ps','ur'].includes(code)?'rtl':'ltr');
      await panel.locator('.language').uncheck();
      assert.equal(await panel.locator('.translation:visible').count(),0);
      await panel.locator('.language').check();
    }
    assert.match(await panel.innerText(),/Save my work/);
    if(code==='ps'){
      await p.screenshot({path:path.join(qa,'class-phone.png'),fullPage:true});
      await audit(p);
      for(const a of await panel.locator('.file').all()){
        const [tab]=await Promise.all([ctx.waitForEvent('page'),a.click()]);
        await tab.waitForLoadState();
        assert(await tab.evaluate(()=>!window.opener));
        assert((await tab.innerText('body')).length>90);
        await tab.close();
      }
    }
    await panel.locator('.size').uncheck();
    const pdf=await p.pdf({format:'Letter',printBackground:true});
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1,code);
    if(['ar','ur','bn','hi','ko','tl','ne','ru','uk'].includes(code))fs.writeFileSync(path.join(qa,'class-'+code.toUpperCase()+'.pdf'),pdf);
    await panel.locator('.back').click();
    await p.waitForSelector('#languages:visible');
  }
  await p.close();
}
async function check(browser,url){
  const offline=url.startsWith('file:'),errors=[];
  const ctx=await browser.newContext({offline,viewport:{width:1140,height:850}});
  ctx.on('page',tab=>{tab.setDefaultTimeout(16000);tab.on('pageerror',e=>errors.push(e.message))});
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)errors.push(r.url())});
  try{
    const p=await ctx.newPage();
    await p.goto(url);await p.click('#settings');await p.click('#tourMath');
    const ids=offline?require('./math-lessons.cjs').ids:['groups','unbundle'];
    for(const id of ids){
      await p.selectOption('#teachPick',id);
      const code=(await p.innerText('#teachName')).slice(0,3);
      await p.click('#mathSend');await p.selectOption('#guideLang','uk');
      assert.equal(await p.locator('#lessonClassDownload').count(),1);
      const [d]=await Promise.all([p.waitForEvent('download'),p.click('#lessonClassDownload')]);
      const buffer=fs.readFileSync(await d.path());
      assert.equal(d.suggestedFilename(),'Math-'+code+'-all-languages.zip');
      const zip=await JSZip.loadAsync(buffer,{checkCRC32:true});
      const names=['Start-here.html',code+'-learn.html',code+'-work.html',code+'-print.html'];
      assert.deepEqual(Object.keys(zip.files),names);
      const menu=await zip.file(names[0]).async('string');
      assert.doesNotMatch(menu,/<script|Answer key|Teacher setup|worksheet\/19|Fictional example|labMathGuidance/i);
      for(const lang of codes)assert(menu.includes('href="#lesson-'+lang+'"'));
      for(const [i,file] of ['math-studio/Students/'+id+'-learn.html','math-lessons/Students/'+code+'.html',
        'math-lessons/Students/'+code+'-print.html'].entries())assert((await zip.file(names[i+1]).async('nodebuffer')).equals(read(file)));
      if(offline&&id==='unbundle'){
        fs.writeFileSync(path.join(qa,d.suggestedFilename()),buffer);
        const dir=path.join(qa,'class-sample');
        fs.mkdirSync(dir,{recursive:true});
        for(const f of names)fs.writeFileSync(path.join(dir,f),await zip.file(f).async('nodebuffer'));
        await inspect(ctx,path.join(dir,names[0]));
      }
      await p.click('#guideClose');await p.waitForSelector('#lessonClassKit',{state:'detached'});
    }
    await p.click('#tabDirectory');await p.locator('nav').getByText('Students').click();
    await p.click('#openGuide');assert.equal(await p.locator('#lessonClassKit').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS',new URL(url).protocol,ids.length,'class ZIPs, 23 languages, three original files per ZIP and no teacher materials');
  }finally{await ctx.close();}
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    for(const url of [pathToFileURL(path.join(root,'index.html')).href,process.argv[3]].filter(Boolean))await check(b,url);
  }finally{await b.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
