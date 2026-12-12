// Run against a fresh local Lab release, using only the built-in fictional examples.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const manifest=JSON.parse(fs.readFileSync(path.join(root,'packets-site-manifest.json')));
const studio=require('./studio.cjs').readStudio(path.join(root,'math-studio'));
assert.deepEqual(manifest.mathStudio,{edition:studio.edition,files:studio.files.size});
const verify=require(path.join(root,'packets_verify_core.js'));
const packets=[];
for(const [file,bytes] of studio.files){
  const row=manifest.entries.find(e=>e.path==='math-studio/'+file);
  assert(row&&row.bytes===bytes.length&&row.sha256===createHash('sha256').update(bytes).digest('hex'),file);
  if(file.startsWith('Students/')&&bytes.includes('id="packet-manifest"')){
    const result=verify.verifyPacket(bytes.toString());
    assert(result.ok&&result.result==='closed'&&result.script.verdict==='agree',file);
    packets.push(file);
  }
}
assert(packets.length);
console.log('Studio edition',studio.edition,studio.files.size,'files,',packets.length,'verified native packets');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const url of [pathToFileURL(path.join(root,'index.html')).href,process.argv[3]].filter(Boolean)){
      const context=await browser.newContext();
      context.setDefaultTimeout(15000);
      const errors=[];
      context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
      const p=await context.newPage();
      await p.goto(url);
      assert(await p.isHidden('.studioLinks'));
      await p.getByText('Educators',{exact:true}).click();
      await p.click('#tabPlan');
      await p.selectOption('#lessonGoal','balance');
      await p.click('#tabStudio');
      if(studio.edition>=17){
        await p.click('#worksheetShelf summary');
        const names=await p.locator('#studioSet option').evaluateAll(opts=>opts.map(o=>o.value));
        assert.equal(names.length,Object.keys(studio.downloads).length);
        assert(names.length>=6);
        if(studio.edition>=18)assert(names.includes('blocks'));
        if([40,42].includes(studio.edition)){
          const extended=studio.edition===42;
          assert.equal(studio.files.size,extended?232:226);
          assert.equal(names.length,extended?23:21);
          for(const key of ['quotient','difference','explain','digits'])assert(names.includes(key),key);
          if(extended)assert.deepEqual(names.slice(-2),['path','places']);
        }
        const open=async id=>{
          const [tab]=await Promise.all([context.waitForEvent('page'),p.click('#'+id)]);
          await tab.waitForLoadState();
          return tab;
        };
        for(const name of names){
          await p.selectOption('#studioSet',name);
          const [download]=await Promise.all([p.waitForEvent('download'),p.click('#studioDownload')]);
          assert(fs.readFileSync(await download.path()).equals(studio.files.get('Students/'+download.suggestedFilename())));
          const student=await open('studioPreview');
          const code=await student.getAttribute('body','data-code');
          assert(code&&(await p.innerText('#studioInfo')).includes(code));
          let work;
          if(name==='counters'){
            await student.fill('#answer-1','4');
            const [saved]=await Promise.all([student.waitForEvent('download'),student.click('header .save')]);
            work={name:saved.suggestedFilename(),mimeType:'text/html',buffer:fs.readFileSync(await saved.path())};
          }
          await student.close();
          for(const id of ['studioPaper','studioKey']){
            const tab=await open(id);
            assert((await tab.innerText('.ws-band')).includes(code));
            assert.equal(tab.url().includes('/Students/'),id==='studioPaper');
            await tab.close();
          }
          const editor=await open('studioEdit');
          assert(editor.url().endsWith('#sample/'+name));
          assert((await editor.textContent('#paper')).includes(code));
          if(work){
            await editor.getByRole('button',{name:'Review student work',exact:true}).click();
            await editor.setInputFiles('#work-file',work);
            await editor.waitForSelector('#return-content:visible');
            assert.match(await editor.innerText('#return-info'),/1 of \d+ answered/);
          }
          await editor.close();
        }
        await p.click('#worksheetShelf summary');
      }
      for(const [file,ready] of [['Start.html','#pick'],['Worksheets.html','#skill']]){
        const [tab]=await Promise.all([context.waitForEvent('page'),p.click('.studioLinks a[href="math-studio/'+file+'"]')]);
        await tab.waitForSelector(ready);
        assert.equal(await tab.evaluate(()=>window.opener===null),true);
        if(file==='Start.html'){
          assert(await tab.locator('#pick option').count()>=18);
          await tab.getByRole('button',{name:'Student files',exact:true}).click();
          assert(await tab.locator('a[href^="Worksheets.html#"]').count());
        }else{
          const before=await tab.textContent('#paper');
          await tab.getByRole('button',{name:'New numbers',exact:true}).click();
          assert.notEqual(await tab.textContent('#paper'),before);
          if(studio.edition>=17){
            await tab.selectOption('#preset','counters');
            assert.equal(await tab.inputValue('#counter-mode'),'together');
            assert(!studio.files.has('Students/CounterKey.html'));
            for(const file of ['Students/Math-counters-print.html','CounterKey.html']){
              await tab.goto(new URL('math-studio/'+file,url).href);
              assert.equal(await tab.locator('.ws-group-boxes').count(),file==='CounterKey.html'?0:2);
              assert.equal((await tab.innerText('main')).includes('3 groups of 4.'),file==='CounterKey.html');
            }
            await tab.goto(new URL('math-studio/Students/Math-counters.html',url).href);
            const board=tab.locator('#problem-1 .counter-board');
            await board.locator('[data-counter="round"]').first().click();
            assert.deepEqual(await board.locator('select').evaluateAll(xs=>xs.map(x=>+x.value)),[1,1,1]);
          }
        }
        await tab.close();
        assert.equal(await p.inputValue('#lessonGoal'),'balance');
      }
      await p.getByText('Families',{exact:true}).click();
      assert(await p.isHidden('.studioLinks'));
      await p.getByText('Students',{exact:true}).click();
      await p.click('#action');
      await p.waitForURL('**/packets-open.html',{waitUntil:'load'});
      await p.setInputFiles('#file',path.join(root,'math-studio',packets[0]));
      await p.getByRole('button',{name:'Start',exact:true}).click();
      await p.waitForSelector('iframe:visible');
      await p.frameLocator('iframe:visible').getByRole('button',{name:/^(Start|Next)$/}).first().waitFor();
      assert.deepEqual(errors,[]);
      console.log('PASS',new URL(url).protocol,packets[0]);
      await context.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1;});
