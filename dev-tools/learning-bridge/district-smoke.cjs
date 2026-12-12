// Compare the one-click school export against the CLI student edition, byte for byte.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const {JSDOM}=require('jsdom');
const lab=path.resolve(process.argv[2]),student=path.resolve(process.argv[3]);
const zip=require(path.join(lab,'packets_zip.js'));
const base=fs.readdirSync(student,{recursive:true,withFileTypes:true}).filter(e=>e.isFile())
  .map(e=>path.relative(student,path.join(e.parentPath,e.name)).replaceAll('\\','/')).sort();
const picks=['word_sounds','life_skills_money_g912','manip_fractions_g45'];
const name='North & West <Lab> $&',org='Riverside District',place='North campus';
async function examine(browser,url){
  const offline=url.startsWith('file:'),errors=[];
  const ctx=await browser.newContext({offline,viewport:{width:1050,height:860}});
  const p=await ctx.newPage();
  p.setDefaultTimeout(18000);
  const downloads=[];
  p.on('download',d=>downloads.push(d));
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{
    if(r.method()!=='GET'||new URL(r.url()).origin!==new URL(url).origin)errors.push(r.url());
  });
  await p.goto(url);
  assert.equal(await p.evaluate(()=>!!window.labSchoolKit),false);
  await p.evaluate(()=>{document.getElementById('library').append('PRIVATE-DEMO-NEVER-COPY-ME')});
  const open=async()=>{
    await p.click('#settings');await p.getByRole('button',{name:'Branding',exact:true}).click();
  };
  await open();
  await p.setViewportSize({width:320,height:730});
  assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await p.fill('#titleInput','');
  assert(await p.isDisabled('#downloadStudents'));
  await p.reload();await open();
  if(!offline){
    await p.route('**/practice/*.html',r=>r.fulfill({body:'Incomplete practice file',contentType:'text/html'}));
    await p.click('#downloadStudents');
    await p.waitForFunction(()=>document.getElementById('schoolStatus').textContent.includes('Could not'));
    await p.unroute('**/practice/*.html');
  }
  await p.evaluate(()=>{
    document.getElementById('downloadStudents').click();
    document.getElementById('cancelStudents').click();
  });
  assert.match(await p.innerText('#schoolStatus'),/Canceled/);
  assert.equal(downloads.length,0);
  async function read(custom){
    const [d]=await Promise.all([p.waitForEvent('download',{timeout:120000}),p.click('#downloadStudents')]);
    assert.equal(d.suggestedFilename(),'Student-library.zip');
    const entries=zip.readZip(fs.readFileSync(await d.path()));
    // Release the temporary browser download before building the second full school archive.
    await d.delete();
    assert.deepEqual(entries.map(f=>f.name).sort(),base);
    const changed=['school.css','index.html','Read-me.txt','featured.json','practice-catalog.js'];
    for(const entry of entries){
      const data=Buffer.from(entry.bytes);
      assert(entry.crcOk,entry.name);
      if(!custom||!changed.includes(entry.name))assert(data.equals(fs.readFileSync(path.join(student,entry.name))),entry.name);
      assert(!data.includes('PRIVATE-DEMO-NEVER-COPY-ME'));
    }
    if(custom){
      const get=id=>Buffer.from(entries.find(f=>f.name===id).bytes).toString();
      const doc=new JSDOM(get('index.html')).window.document;
      assert.equal(doc.querySelector('#product-name').textContent,name);
      assert.equal(doc.querySelector('#organization').textContent,org);
      assert.equal(doc.querySelector('.eyebrow span').textContent,place);
      assert(!doc.querySelector('lab,#admin,#workspace,#studentExport,#teacherTabs,#panel'));
      assert.match(get('school.css'),/--sea:#1d4582/);
      assert.deepEqual(JSON.parse(get('featured.json')).activities,picks);
      if(await p.locator('#featureMath').count()){
        assert.equal(JSON.parse(get('featured.json')).mathLesson,'fraction');
        assert.equal(doc.getElementById('mathLessons').dataset.featured,'fraction');
        assert(!doc.getElementById('teacherMath'));
      }
      const catalog=JSON.parse(get('practice-catalog.js').slice('window.labActivities='.length,-1));
      assert.deepEqual(catalog.slice(0,3).map(a=>a.id),picks);
    }
  }
  await read(false);
  await p.setViewportSize({width:1100,height:880});
  await p.keyboard.press('Escape');await p.locator('nav').getByText('Educators',{exact:true}).click();
  await p.click('#tabDirectory');await p.click('#featurePlan summary');
  for(const [i,id] of picks.entries())await p.selectOption('#feature'+(i+1),id);
  if(await p.locator('#featureMath').count())await p.selectOption('#featureMath','fraction');
  await open();await p.fill('#titleInput',name);await p.fill('#orgInput',org);
  await p.fill('#placeInput',place);await p.selectOption('#palette','#1d4582');
  if(process.env.LAB_QA_DIR&&offline)await p.screenshot({path:path.join(process.env.LAB_QA_DIR,'school-export.png')});
  await read(true);
  assert.equal(downloads.length,2);
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('PASS',new URL(url).protocol,'district export, cancellation, default and custom school site,',base.length,'student files');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const url of [pathToFileURL(path.join(lab,'index.html')).href,process.argv[4]].filter(Boolean))await examine(b,url)}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
