// Before changing the staff shortcut, check saved work from a previous Lab release.
// Use locally built educator editions and the included blank worksheets only.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const {readStudio}=require('./studio.cjs');
const read=(root,name)=>fs.readFileSync(path.join(root,name),'utf8');
function inventory(root){
  const studio=readStudio(path.join(root,'math-studio'));
  assert(studio.linked,'Expected a Lab with a verified lesson planner');
  const rows=new Map();
  function add(label,id,file){
    assert(/^[MW]\d{2}$/.test(label)&&!rows.has(label),label);
    const body=read(root,file).match(/<body[^>]*>/)[0];
    const data=JSON.parse(body.match(/data-entries="([^"]+)"/)[1].replaceAll('&quot;','"').replaceAll('&amp;','&'));
    assert(data.code&&data.version&&data.support,file);
    rows.set(label,{id,data,url:pathToFileURL(path.join(root,file)).href});
  }
  const editor=studio.files.get('Worksheets.html').toString();
  const samples=JSON.parse(editor.match(/,sampleSets=(\[.*?\]),digitalAssets=/s)[1]);
  for(const s of samples)add(studio.worksheetNumbers[s.id],s.id,'math-studio/Students/'+s.html);
  const lessons=JSON.parse(read(root,'math-catalog.js').match(/^window\.labMathLessons=(\[.*\]);\s*$/s)[1]);
  assert.equal(lessons.length,18);
  for(const d of lessons)add(d.label,d.id,'math-lessons/Students/'+d.label+'.html');
  return {edition:studio.edition,rows};
}
async function run(){
  assert(process.argv[2]&&process.argv[3],'Pass the previous and candidate educator folders');
  const [oldRoot,nextRoot]=process.argv.slice(2,4).map(p=>path.resolve(p));
  const before=inventory(oldRoot),after=inventory(nextRoot);
  assert(before.edition<after.edition,'Expected a newer candidate');
  for(const [label,source] of before.rows){
    const target=after.rows.get(label);
    assert.equal(target?.id,source.id,'Changed classroom label '+label);
    assert.deepEqual(target.data,source.data,'Changed worksheet identity or structure '+label);
  }
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const ctx=await browser.newContext({offline:true}),errors=[];
    ctx.setDefaultTimeout(45000);
    ctx.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
    const sheet=await ctx.newPage(),review=await ctx.newPage();
    const entries=[...before.rows];
    // The desk accepts 40 files per batch. Alternate the two supported return formats.
    for(let offset=0;offset<entries.length;offset+=40){
      const batch=entries.slice(offset,offset+40),files=[];
      for(const [,row] of batch){
        await sheet.goto(row.url);
        await sheet.check('#help-1');
        const json=files.length%2===0;
        if(json)await sheet.click('#work-files summary');
        const [d]=await Promise.all([sheet.waitForEvent('download'),sheet.click(json?'#entries-save':'header .save')]);
        files.push({name:d.suggestedFilename(),mimeType:json?'application/json':'text/html',buffer:fs.readFileSync(await d.path())});
      }
      await review.goto(pathToFileURL(path.join(nextRoot,'studio-review.html')).href);
      await review.setInputFiles('#desk-files',files);
      await review.waitForFunction(()=>document.getElementById('desk-results').getAttribute('aria-busy')==='false');
      const names=await review.locator('#desk-list strong').allTextContents();
      assert.equal(names.length,batch.length);
      for(const [i,[label,row]] of batch.entries()){
        assert(names[i].includes(label+' ')&&names[i].includes(row.data.code),names[i]);
      }
      assert.equal(await review.locator('#desk-list [id^=desk-review-]').count(),batch.length);
      const n=String(batch.length);
      assert.deepEqual(await review.locator('#desk-counts strong').allTextContents(),[n,n,n,'0']);
      await review.click('#desk-clear');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS Studio',before.edition,'to',after.edition,entries.length,'prior worksheets, classroom labels, support and saved-work matches');
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
