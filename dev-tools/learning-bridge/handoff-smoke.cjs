// Real saved HTML and answers JSON from the sealed Studio. Fictional work only.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]),studentRoot=path.resolve(process.argv[3]);
const studio=require('./studio.cjs').readStudio(path.join(root,'math-studio'));
assert(studio.linked);
const url=(folder,index='index.html')=>pathToFileURL(path.join(folder,index)).href;
const qa=process.env.LAB_QA_DIR;
async function download(tab,selector){
  const [d]=await Promise.all([tab.waitForEvent('download'),tab.click(selector)]);
  const name=d.suggestedFilename(),buffer=fs.readFileSync(await d.path());
  return {name,buffer,mimeType:name.endsWith('.json')?'application/json':'text/html'};
}
async function fit(p){
  assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll(
    '#mathFollow,#mathFollowList li,#worksheetShelf,#studioSet,#studentSet,#studentWorksheets,#sheetMatches'
  )].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.id,e.clientWidth,e.scrollWidth])),[]);
}
async function check(browser,home,deep){
  const ctx=await browser.newContext({offline:deep,viewport:{width:1220,height:860}});
  const errors=[];
  ctx.on('page',page=>{page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message))});
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(home).origin)errors.push(r.url())});
  try{
    const p=await ctx.newPage(),student=await ctx.newPage(),sheet=await ctx.newPage(),review=await ctx.newPage();
    await p.goto(home);
    await p.locator('nav').getByText('Educators',{exact:true}).click();
    await p.click('#tabDirectory');
    await p.fill('#activityQuery','w7');
    await p.click('#sheetMatches button');
    assert.equal(await p.inputValue('#studioSet'),'blocks');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'studioSet');
    assert.match(await p.innerText('#studioInfo'),/search for W07/);
    const sets=await p.locator('#studioSet option').evaluateAll(nodes=>nodes.map(o=>({
      value:o.value,name:o.textContent,number:o.dataset.number,code:o.dataset.code,file:o.dataset.student,paper:o.dataset.paper
    })));
    const count={37:17,40:21,42:23}[studio.edition];
    assert.equal(sets.length,count);
    assert.equal(sets[0].code,sets[1].code);
    assert.notEqual(sets[0].number,sets[1].number);
    assert.equal(sets.at(-1).value,{37:'lesson',40:'digits',42:'places'}[studio.edition]);
    if(studio.edition===42)assert.equal(sets[21].value,'path');
    await p.selectOption('#teachPick','unbundle');
    await p.click('#mathFollow summary');
    const follow=p.locator('#mathFollowList button');
    assert.deepEqual((await follow.allTextContents()).map(t=>t.slice(0,3)),
      ['W07','W14','W20','W21','W22','W23'].filter(label=>Number(label.slice(1))<=count));
    if(qa&&deep)await p.locator('#mathFollow').screenshot({path:path.join(qa,'follow-up.png')});
    await p.setViewportSize({width:320,height:830});
    await fit(p);
    await follow.last().click();
    assert.equal(await p.inputValue('#studioSet'),{37:'regroup',40:'digits',42:'places'}[studio.edition]);
    assert.equal(await p.getAttribute('#studioEdit','href'),'math-studio/Worksheets.html#sample/'+await p.inputValue('#studioSet'));
    await fit(p);
    for(const id of await p.locator('#teachPick option').evaluateAll(nodes=>nodes.map(n=>n.value))){
      await p.selectOption('#teachPick',id);
      assert.equal(await p.getAttribute('#newProblems','href'),'math-studio/Worksheets.html#'+id+'/plan');
      assert.equal(await p.getAttribute('#repeatLesson','href'),'math-studio/Groups.html#'+id);
      for(const text of await follow.allTextContents())assert(sets.some(s=>text===s.name+' →'));
    }
    await p.selectOption('#teachPick','tenths');assert(!await follow.count());
    await student.goto((deep?url(studentRoot):home)+'#math/w07');
    await student.waitForSelector('#studentWorksheets[open]');
    assert.equal(await student.inputValue('#studentSet'),'blocks');
    assert.equal(await student.locator('#studentSet option[data-code],#studentSet option[data-key]').count(),0);
    assert.equal(await student.locator('#studentSet option').count(),sets.length);
    await student.setViewportSize({width:320,height:830});
    await student.selectOption('#activityLocale','ur');
    await student.fill('#activityQuery','Trade a ten');
    await student.locator('#sheetMatches button').filter({hasText:'W07'}).click();
    assert.equal(await student.inputValue('#studentSet'),'blocks');
    await fit(student);
    const typed=await student.textContent('#studentSetInfo .libraryLabel');
    await student.fill('#activityQuery',typed);
    assert(await student.locator('#sheetMatches').getByText(typed,{exact:true}).isVisible());
    await student.click('#activityToggle');
    assert.equal(await student.locator('#studentSetInfo .libraryLabel').count(),0);
    assert.equal(await student.locator('#studentSet option:checked').textContent(),sets[6].name);
    await student.click('#activityToggle');
    const saved=[];
    const columns={
      digits:{marks:['3','9','13','2','4','5'],next:12},
      path:{marks:['6','0','17','5','0','9'],next:6},
      places:{marks:['4','9','9','12','3','7','3','5'],next:16}
    };
    const originals=[];
    for(const [i,set] of sets.entries()){
      assert.equal(set.number,'W'+String(i+1).padStart(2,'0'));
      await student.fill('#activityQuery',set.number);
      assert.equal(await student.locator('#sheetMatches button').count(),1);
      assert.doesNotMatch(await student.innerText('#libraryCount'),/No activities/);
      await student.click('#sheetMatches button');
      assert.equal(await student.inputValue('#studentSet'),set.value);
      assert((await student.innerText('#studentSetInfo')).includes(set.name));
      assert.equal(await student.getAttribute('#studentSetInfo .libraryLabel','dir'),'rtl');
      assert.equal(await student.locator('#studentSet option:checked').textContent(),set.number+' · '+await student.textContent('#studentSetInfo .libraryLabel'));
      const target=await student.getAttribute('#studentDigital','href');
      assert.equal(target,'math-studio/Students/'+set.file);
      assert.equal(await student.getAttribute('#studentPrintable','href'),'math-studio/Students/'+set.paper);
      if(!deep&&!['try','teach'].includes(set.value)&&!columns[set.value])continue;
      await sheet.goto(new URL(target,student.url()).href);
      await sheet.check('#help-1');
      if(columns[set.value]){
        const {marks,next}=columns[set.value];
        if(!await sheet.isVisible('#digit-1-0'))await sheet.click('#aid-mat-1>summary');
        for(const [j,n] of marks.entries())await sheet.fill('#digit-1-'+j,n);
        originals.push({html:await download(sheet,'header .save'),index:saved.length,mark:marks.find(n=>n.length===2)});
        await sheet.click('#work-files summary');
        const json=await download(sheet,'#entries-save');
        const data=JSON.parse(json.buffer);
        assert.deepEqual(data.rows[0].mat,marks);
        assert.equal(data.rows[1].mat.length,next);
        assert.equal(data.rows[0].answer,'');
        saved.push({set,work:json});
      }else if(i%2){
        await sheet.click('#work-files summary');
        saved.push({set,work:await download(sheet,'#entries-save')});
      }else saved.push({set,work:await download(sheet,'header .save')});
    }
    const choose=async files=>{
      await review.setInputFiles('#desk-files',files);
      await review.waitForFunction(()=>document.getElementById('desk-results').getAttribute('aria-busy')==='false');
    };
    await review.goto(new URL('studio-review.html',home).href);
    await choose(saved.map(record=>record.work));
    const labels=await review.locator('#desk-list strong').allTextContents();
    assert.equal(labels.length,saved.length);
    for(const [i,{set}] of saved.entries())assert(labels[i].includes(set.name)&&labels[i].includes(set.code),labels[i]);
    assert.equal(await review.locator('#desk-list [id^=desk-review-]').count(),saved.length);
    if(originals.length){
      assert.equal(originals.length,studio.edition===42?3:1);
      await choose(originals.map(o=>o.html));
      assert(await review.isVisible('#desk-copies'));
      for(const [i,{index,mark}] of originals.entries()){
        for(const n of [index+1,saved.length+i+1]){
          await review.click('#desk-review-'+n);
          await review.waitForSelector('#return-list li');
          assert.match(await review.innerText('#return-list'),/Student columns/);
          assert.match(await review.innerText('#return-list'),/No final answer/);
          assert((await review.innerText('#return-list .digit-record')).includes(mark),mark);
          await review.click('#desk-back');
        }
      }
      await review.click('#desk-clear');
      const original=JSON.parse(saved.at(-1).work.buffer);
      const changed=(name,mutate)=>{
        const x=structuredClone(original);mutate(x);
        return {name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(x))};
      };
      await choose([changed('wrong-shape.json',x=>x.rows[0].mat.pop()),
        changed('wrong-support.json',x=>x.support='wrong'),changed('wrong-version.json',x=>x.version=2)]);
      const invalid=await review.locator('#desk-list strong').allTextContents();
      assert.match(invalid[0],/Could not read/);
      assert.match(invalid[1],/Need setup/);assert.match(invalid[2],/Need setup/);
      assert.equal(await review.locator('#desk-list [id^=desk-review-]').count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',new URL(home).protocol,sets.length,'classroom numbers, all lesson follow-ups,',saved.length,'native returns, worksheet support checks');
  }finally{await ctx.close()}
}
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    await check(b,url(root),true);
    if(process.argv[4])await check(b,process.argv[4],false);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
