// Only fictional entries. Open the real lesson files, not a mock player.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright'),JSZip=require('jszip');
const root=path.resolve(process.argv[2]),qa=process.env.LAB_QA_DIR;
const local=pathToFileURL(path.join(root,'index.html')).href;
const studentRoot=process.argv[3]&&process.argv[3]!=='-'?path.resolve(process.argv[3]):null;
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const read=name=>fs.readFileSync(path.join(root,name));
const ids=require('./math-lessons.cjs').ids;
const codes=require('./library-text.js').codes;
const snap=async(p,name)=>{if(qa)await p.screenshot({path:path.join(qa,'math-'+name+'.png')})};
async function audit(p){
  const duplicates=await p.evaluate(()=>{
    const all=[...document.querySelectorAll('[id]')].map(n=>n.id);
    return all.filter((id,i)=>all.indexOf(id)!==i);
  });
  assert.deepEqual(duplicates,[]);
  await p.evaluate(axe);
  const issues=await p.evaluate(async()=>{
    const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
    return r.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]);
  });
  assert.deepEqual(issues,[]);
}
async function fit(p){
  const overflow=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll(
    '.mathLab,.mathStudy,.mathPicture,.mathSequence,.mathT,.mathActions,.featureLesson,#lessonMatches,#desk[open],#desk-body,#desk-trends,#homeGuide[open]')]
    .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>[n.id,n.className,n.clientWidth,n.scrollWidth]));
  assert.deepEqual(overflow,[]);
}
async function download(p,selector){
  const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
  const name=d.suggestedFilename();
  return {name,buffer:fs.readFileSync(await d.path()),mimeType:name.endsWith('.json')?'application/json':'text/html'};
}
async function choose(p,items,id='#desk-files'){
  await p.setInputFiles(id,items);
  await p.waitForFunction(()=>document.getElementById('desk-results').getAttribute('aria-busy')==='false');
}
async function exercise(b,home,isStudent=false){
  const offline=home.startsWith('file:'),errors=[];
  const ctx=await b.newContext({offline,viewport:{width:1240,height:900}});
  try{
    ctx.on('page',p=>{p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message))});
    ctx.on('request',r=>{
      const u=new URL(r.url());
      if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(home).origin)errors.push(u.origin);
    });
    const p=await ctx.newPage(),s=await ctx.newPage(),review=await ctx.newPage();
    const url=file=>new URL(file,home).href;
    const go=async(selector,tab=s)=>{
      const target=await p.getAttribute(selector,'href');
      assert.equal(await p.getAttribute(selector,'target'),'_blank');
      assert.equal(await p.getAttribute(selector,'rel'),'noopener');
      await tab.goto(url(target));
    };
    await p.goto(url('#math/M15'));
    await p.waitForSelector('#mathLessons[open]');
    assert.equal(await p.inputValue('#mathPick'),'unbundle');
    assert.equal(await p.locator('#mathPick option').count(),18);
    await fit(p);await audit(p);
    if(offline)await snap(p,isStudent?'student-site':'student');
    await p.fill('#activityQuery','M04');
    assert.equal(await p.locator('#lessonMatches button').count(),1);
    await p.click('#lessonMatches button');
    assert.equal(await p.inputValue('#mathPick'),'bridge');
    await p.click('#activityReset');
    await p.selectOption('#mathPick','unbundle');
    await p.setViewportSize({width:320,height:760});
    await p.click('#activitySize');
    for(const code of codes){
      await p.selectOption('#activityLocale',code);
      assert.equal(await p.getAttribute('#mathTranslation','lang'),code);
      assert.equal(await p.getAttribute('#mathTranslation','dir'),['fa','ps','ar','ur'].includes(code)?'rtl':'ltr');
      const texts=await p.evaluate(()=>window.labMathLessons.map(l=>window.labMathText.title(l,document.getElementById('activityLocale').value)));
      assert.equal(texts.filter(Boolean).length,ids.length);
      assert.equal(new Set(texts).size,ids.length);
      const lines=await p.locator('#mathLessons .mathT:visible').evaluateAll(xs=>xs.map(e=>[e.lang,e.textContent,parseFloat(getComputedStyle(e).fontSize)]));
      assert(lines.length>=12&&lines.every(([lang,text,n])=>lang===code&&text&&n>=21),code);
      assert.match(await p.innerText('[data-math=save]'),/Save my work/);
      assert.match(await p.innerText('[data-math=save]'),/My-math/);
      await fit(p);
      if(offline&&!isStudent&&['fa','ur','ne','ko'].includes(code))await snap(p.locator('#mathLessons'),code==='fa'?'persian':code);
    }
    await p.fill('#activityQuery',await p.innerText('#mathTranslation'));
    await p.click('#lessonMatches button');
    assert.equal(await p.inputValue('#mathPick'),'unbundle');
    await p.click('#activityReset');
    await p.click('#activityToggle');
    assert.equal(await p.locator('#mathLessons .mathT:visible').count(),0);
    await p.click('#mathHelp');
    assert.equal(await p.inputValue('#guideKind'),'studio');
    assert(!await p.isVisible('#guideZip'));
    assert.match(await p.innerText('#guideTitle'),/M15/);
    assert.match(await p.innerText('#guideSteps'),/Nothing to send back/);
    assert.equal(await p.getAttribute('#guideToggle','aria-expanded'),'false');
    await p.click('#guideClose');
    await p.click('#activitySize');await p.selectOption('#activityLocale','en');
    await p.setViewportSize({width:1240,height:900});
    if(isStudent){
      assert.equal(await p.locator('#teacherMath,#studio,#featureMath,#mathSetup,#worksheetPlan,#worksheetSteps').count(),0);
      assert.equal(await p.evaluate(()=>typeof window.labMathGuidance),'undefined');
      for(const id of ids){
        await p.selectOption('#mathPick',id);
        for(const href of await p.locator('#mathLessons a').evaluateAll(xs=>xs.map(x=>x.getAttribute('href')))){
          assert.match(href,/^(?:math-studio\/Students\/[a-z]+-(?:learn|pairs|stories)|math-lessons\/Students\/M\d\d(?:-print)?)\.html$/);
          assert(fs.existsSync(path.join(studentRoot,href)));
        }
      }
      await go('#mathLearn');assert.match(await s.innerText('body'),/Find a missing factor/);
      await go('#mathWork');await s.waitForSelector('#answer-1');
      assert.deepEqual(errors,[]);console.log('PASS student-only math library, all lesson links and optional translations');return;
    }
    const returned=[];
    for(const [i,id] of ids.entries()){
      const label='M'+String(i+1).padStart(2,'0');
      await p.selectOption('#mathPick',id);
      assert((await p.innerText('#mathName')).startsWith(label+' · '));
      assert(await p.getAttribute('#mathDrawing svg','aria-label'));
      const title=(await p.innerText('#mathName')).split(' · ')[1];
      for(const [key,type] of [['mathLearn','learn'],['mathPairs','pairs'],['mathStories','stories']]){
        assert.equal(await p.getAttribute('#'+key,'href'),'math-studio/Students/'+id+'-'+type+'.html');
        if(!offline&&id!=='unbundle')continue;
        await go('#'+key);
        const body=await s.innerText('body');
        if(type!=='stories')assert(body.includes(title),id);
        assert.match(body,/practice/i);
        assert.equal(await s.locator('a[href]').count(),0);
      }
      await go('#mathWork');
      const shape=await s.evaluate(()=>JSON.parse(document.body.dataset.entries));
      assert.equal(shape.rows.length,5);
      assert((await s.innerText('body')).includes(label+' · '+title));
      await s.fill('#answer-1','4');
      await s.click('#work-files summary');
      const json=await download(s,'#entries-save');
      const data=JSON.parse(json.buffer);
      assert.equal(data.rows[0].answer,'4');assert.equal(data.code,shape.code);
      returned.push(json);
      await go('#lessonPaperLink');
      const paper=await s.innerText('body');
      assert(paper.includes(data.code)&&paper.includes(label));
      assert.doesNotMatch(paper,/Teacher key|Worked solutions/i);
      const key=read('math-lessons/Teacher/'+label+'-key.html').toString();
      assert(key.includes(data.code));
      assert.equal(JSON.parse(read('math-lessons/Teacher/Worksheet-'+label+'.json')).skill,id);
    }
    await review.goto(url('studio-review.html'));
    await choose(review,returned);
    assert.deepEqual(await review.locator('#desk-counts strong').allTextContents(),['18','0','18','0']);
    const names=await review.locator('#desk-list strong').allTextContents();
    for(const [i,file] of returned.entries()){
      assert(names[i].includes('M'+String(i+1).padStart(2,'0')+' · '));
      assert(names[i].includes(JSON.parse(file.buffer).code));
    }
    await review.click('#desk-clear');
    await p.click('#settings');await p.click('#tourMath');
    assert.equal(await p.inputValue('#teachPick'),'unbundle');
    assert(await p.isHidden('#mathJump'));
    await p.click('#mathNotes>summary');await p.click('#mathPrivate>summary');
    await p.click('#worksheetPlan>summary');
    assert.equal(await p.locator('#worksheetSteps details[open]').count(),0);
    assert.match(await p.innerText('#mathGuided'),/41 − 6/);
    assert.match(await p.innerText('#mathTell'),/31 − 8/);
    await p.locator('#worksheetSteps summary').first().click();
    assert.match(await p.locator('#worksheetSteps li').first().innerText(),/23/);
    await p.locator('#worksheetSteps summary').first().click();
    await fit(p);await audit(p);
    if(offline){
      await p.evaluate(()=>window.print=()=>{});
      for(const size of ['Letter','A4']){
        await p.click('#printTeachingSet');
        assert.equal(await p.locator('#sheet .lessonNotes').count(),18);
        assert.equal(await p.locator('#sheet .lessonNotes svg').count(),18);
        assert.doesNotMatch(await p.innerText('#sheet'),/undefined|NaN/);
        const pdf=await p.pdf({format:size,printBackground:true});
        assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,18,size);
        if(qa)fs.writeFileSync(path.join(qa,'Teaching-guides-'+size+'.pdf'),pdf);
      }
      await p.click('#printTeachingGuide');
      assert.equal(await p.locator('#sheet .lessonNotes').count(),1);
      assert.match(await p.innerText('#sheet'),/Private teaching guide · M15/);
      const pdf=await p.pdf({format:'Letter',printBackground:true});
      if(qa)fs.writeFileSync(path.join(qa,'Teaching-M15.pdf'),pdf);
    }
    if(offline)await snap(p.locator('#teacherMath'),'teacher');
    for(const width of [320,390,768,1240]){await p.setViewportSize({width,height:840});await fit(p);}
    for(const [i,id] of ids.entries()){
      await p.selectOption('#teachPick',id);
      const active=JSON.parse(returned[i].buffer);
      const sheet=await p.locator('#worksheetSteps li').evaluateAll(rows=>rows.map(r=>({
        stage:r.querySelector(':scope > div > strong').textContent,question:r.querySelector(':scope > div > p').textContent,
        answer:r.querySelector(':scope > details > p > strong').textContent,
        feedback:r.querySelector(':scope > details > p').textContent
      })));
      const key=read('math-lessons/Teacher/M'+String(i+1).padStart(2,'0')+'-key.html');
      assert.deepEqual(sheet,require('./math-lessons.cjs').worksheetOutline(key).map(({stage,question,answer,explain})=>({
        stage,question,answer,feedback:answer+' · '+explain
      })));
      assert.equal(await p.locator('#worksheetSteps details[open]').count(),0);
      assert((await p.locator('#mathPrompts summary').count())>0);
      assert.equal(await p.getAttribute('#lessonProject','href'),'math-studio/Board.html#'+id);
      assert.equal(await p.getAttribute('#mathGroup','href'),'math-studio/Groups.html#'+id);
      if(offline||id==='unbundle'){
        await go('#lessonProject');
        assert.equal(await s.locator('select').first().inputValue(),String(i));
        await go('#mathGroup');assert.equal(await s.inputValue('#g-skill'),id);
        await go('#mathEdit');
        assert.equal(await s.evaluate(()=>current.code),active.code);
        assert.equal(await s.evaluate(()=>DigitalSheet.supportId(current,SheetView)),active.support);
        assert.deepEqual(await s.evaluate(()=>current.s),JSON.parse(read(await p.getAttribute('#mathSetup','href'))));
        assert(!await s.isVisible('#desk'));
        await go('#mathPlan');await s.waitForSelector('#lesson-planner[open]');
      }
    }
    await p.selectOption('#teachPick','unbundle');
    await teacherFlow({p,s,review,home,offline,go,ctx});
    assert.deepEqual(errors,[]);
    console.log('PASS',new URL(home).protocol,'18 lessons, native teaching, all saved worksheet matches, JSON and HTML, family ZIP, privacy and access');
  }finally{await ctx.close();}
}
async function teacherFlow({p,s,review,home,offline,go,ctx}){
  // Save the same work two ways. A single help request cannot start a group.
  await go('#teachPreview');
  await s.click('#problem-1 [data-place="open"]');await s.click('#problem-1 [data-place="keep"]');
  await s.check('#help-1');
  await s.click('#problem-1 .working summary');
  await s.fill('#steps-1','Fictional text <b>for review</b>');
  const html=await download(s,'header .save');
  await s.click('#work-files summary');
  const json=await download(s,'#entries-save');
  await choose(review,[html,json]);
  assert(await review.isVisible('#desk-copies'));
  assert(!await review.isVisible('#desk-trends'));
  assert.doesNotMatch(await review.innerText('#desk'),/Fictional text|My-math-0/);
  await review.selectOption('#desk-filter','started');
  assert.equal(await review.locator('#desk-list li').count(),2);
  await review.selectOption('#desk-filter','copies');
  assert.equal(await review.locator('#desk-list li').count(),2);
  await review.setViewportSize({width:320,height:760});await fit(review);
  await review.getByRole('button',{name:/Count files/}).click();
  assert(await review.isVisible('#desk-trends'));
  await review.click('#desk-remove-1');
  assert(!await review.isVisible('#desk-trends'));
  await review.click('#desk-review-2');
  await review.waitForSelector('#return-list li');
  assert.match(await review.innerText('#return-list'),/Fictional text <b>for review/);
  assert.equal(await review.locator('#return-list b').filter({hasText:'for review'}).count(),0);
  await review.click('#desk-back');await review.waitForSelector('#desk[open]');
  await review.click('#desk-clear');
  const setup=await download(p,'#mathSetup');
  assert(setup.buffer.equals(read('math-lessons/Teacher/Worksheet-M15.json')));
  await choose(review,[setup]);
  assert.match(await review.innerText('#desk-list'),/private teacher setup/);
  await choose(review,[json],'#desk-json');
  assert.match(await review.innerText('#desk-message'),/Use Choose saved work/);
  await review.click('#desk-clear');
  await s.reload();
  await s.click('#work-files summary');await s.setInputFiles('#entries-file',json);
  await s.click('#entries-use');assert(await s.isChecked('#help-1'));
  assert.equal(await s.inputValue('#steps-1'),'Fictional text <b>for review</b>');
  await s.uncheck('#help-1');await s.fill('#steps-1','A different fictional response');
  if(!await s.isVisible('#entries-save'))await s.click('#work-files summary');
  const first=await download(s,'#entries-save');
  await s.click('#problem-1 [data-place="take-one"]');
  await s.fill('#steps-1','');
  const second=await download(s,'#entries-save');
  await choose(review,[first,second]);
  assert.match(await review.innerText('#desk-trends'),/2 showed work without an answer/);
  await review.click('#desk-trends .desk-related');
  assert.equal(await review.locator('#desk-list li').count(),2);
  await review.click('#desk-clear');await review.setViewportSize({width:1240,height:860});
  await choose(review,[json,html]);await review.click('#desk-remove-1');
  assert(!await review.isVisible('#desk-copies'));
  await review.click('#desk-clear');
  assert.equal(await review.locator('#desk-list li').count(),0);
  await p.click('#mathSend');
  await p.evaluate(()=>window.print=()=>{});
  for(const code of (offline?['en',...codes]:['ps','uk'])){
    await p.selectOption('#guideLang',code);
    const pack=await download(p,'#guideZip');
    assert.equal(pack.name,'Math-M15-family-'+code+'.zip');
    const zip=await JSZip.loadAsync(pack.buffer,{checkCRC32:true});
    assert.deepEqual(Object.keys(zip.files),['Start-here.html','M15-learn.html','M15-work.html','M15-print.html']);
    for(const [file,original] of [['M15-learn.html','math-studio/Students/unbundle-learn.html'],
      ['M15-work.html','math-lessons/Students/M15.html'],['M15-print.html','math-lessons/Students/M15-print.html']]){
      assert((await zip.file(file).async('nodebuffer')).equals(read(original)),file);
    }
    const guide=await zip.file('Start-here.html').async('string');
    assert.doesNotMatch(guide,/Teacher|answer key|<script|Fictional|Worksheet-M15|PRIVATE/);
    assert(guide.includes('Save my work')&&guide.includes('My-math'));
    if(code!=='en')assert(guide.includes('lang="'+code+'"'));
    if(!offline||!['en','ps','ar','uk'].includes(code))continue;
    await p.click('#printHomeDirections');
    const pdf=await p.pdf({format:'Letter',printBackground:true});
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1,'Family directions '+code);
    if(qa){
      fs.writeFileSync(path.join(qa,'Math-M15-'+code+'.pdf'),pdf);
      fs.writeFileSync(path.join(qa,pack.name),pack.buffer);
    }
    if(code==='ps'&&qa){
      const folder=path.join(qa,'M15-export-check');
      fs.mkdirSync(folder,{recursive:true});
      for(const file of Object.keys(zip.files))fs.writeFileSync(path.join(folder,file),await zip.file(file).async('nodebuffer'));
      await s.goto(pathToFileURL(path.join(folder,'Start-here.html')).href);
      assert.equal(await s.locator('a').count(),3);
      assert.equal(await s.locator('script').count(),0);
      await s.setViewportSize({width:320,height:750});
      await s.check('#large');await s.uncheck('#translated');
      assert.equal(await s.locator('article [lang=ps]:visible').count(),0);
      await s.check('#translated');
      assert((await s.locator('article [lang=ps]:visible').count())>=6);
      assert(await s.locator('article').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=24));
      await fit(s);
      await s.uncheck('#large');
      await s.setViewportSize({width:980,height:890});
      await snap(s,'family-menu');
      await audit(s);
      for(const a of await s.locator('a').all()){
        const [tab]=await Promise.all([ctx.waitForEvent('page'),a.click()]);
        await tab.waitForLoadState();
        assert(await tab.evaluate(()=>window.opener===null));assert((await tab.innerText('body')).length>120);
        await tab.close();
      }
    }
  }
  await p.click('#guideToggle');
  const hidden=await download(p,'#guideZip');
  assert.equal(hidden.name,'Math-M15-family-en.zip');
  const zip=await JSZip.loadAsync(hidden.buffer);
  assert.doesNotMatch(await zip.file('Start-here.html').async('string'),/lang="uk"/);
  await p.click('#guideClose');
  await p.click('#lessonFeature');
  assert.equal(await p.inputValue('#featureMath'),'unbundle');
  await p.click('#featurePreview');await p.locator('nav').getByText('Students').click();
  await p.click('#mathJump');assert.equal(await p.inputValue('#mathPick'),'unbundle');
  await p.locator('nav').getByText('Educators').click();
  await p.click('#featurePlan details summary');
  const picks=JSON.parse((await download(p,'#featureExport')).buffer);
  assert.equal(picks.mathLesson,'unbundle');
  if(!offline){
    let next='groups';
    await p.route('**/featured.json',route=>route.fulfill({json:{...picks,mathLesson:next}}));
    await p.reload();await p.waitForFunction(()=>document.querySelector('#featureSource').textContent.includes('loaded'));
    assert.equal(await p.inputValue('#mathPick'),'groups');
    await p.locator('nav').getByText('Educators').click();
    await p.click('#tabDirectory');await p.click('#featurePlan summary');await p.click('#featurePlan details summary');
    next='../Teacher/key';await p.click('#featureCheck');
    await p.waitForFunction(()=>document.querySelector('#featureSource').textContent.includes('current activities'));
    assert.equal(await p.inputValue('#featureMath'),'groups');
  }
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    await exercise(browser,local);
    if(studentRoot)await exercise(browser,pathToFileURL(path.join(studentRoot,'index.html')).href,true);
    if(process.argv[4])await exercise(browser,process.argv[4]);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
