const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
(async()=>{const b=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
try{const p=await b.newPage({viewport:{width:375,height:800}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,130))});p.setDefaultTimeout(2500);
const click=(s)=>p.getByRole('button',{name:s,exact:true}).click();
const skills=require('./lessons.cjs');
const fit=async label=>{const size=await p.evaluate(()=>document.documentElement.scrollWidth);assert(size<=375,label)};
await p.goto(url('Start.html'));await fit('Home');
for(const [i,l] of skills.entries()){
 await p.evaluate(i=>selectLesson(i,1),i);await fit(l.id);const bytes=await p.pdf({format:'Letter',margin:{top:'.5in',left:'.5in',bottom:'.5in',right:'.5in'}});const pages=bytes.toString('latin1').match(/\/Type\s*\/Page\b/g).length;assert.equal(pages,1,l.id);if(await p.locator('#after').count()){await click('Show the change');assert(await p.locator('#after').isVisible());await click('Show the start')}
 await p.evaluate(()=>{stage(1,0,true);stage(1);stage(2);stage(3);stage(4);selectLesson(current,2)});await fit(l.id+' files');
 const forms=await p.evaluate(()=>{
  const print=window.print;window.print=()=>{};
  const outcomes=[];
  for(const f of [0,1])for(const key of [false,true]){
   paperCheck(f,key);
   outcomes.push([document.querySelectorAll('.paper-item').length,el('paper').textContent.includes('Answer ·')]);
  }
  window.print=print;selectLesson(current,4);return outcomes;
 });
 assert.deepEqual(forms,[[5,false],[5,true],[5,false],[5,true]]);
 await fit(l.id+' group');
}
for(const l of skills){
 await p.goto(url('Students/'+l.id+'-learn.html'));await fit(l.id+' student');
 await click('Work together');await p.evaluate(()=>{el('answer').value='999';respond()});assert((await p.locator('#feedback').innerText()).includes('Try again'));
 await p.evaluate(()=>{for(const step of data.guide.steps){el('answer').value=step.answer;respond()}});
 assert(await p.evaluate(()=>stage===2&&!el('view').querySelector('.pic')));
 await p.fill('#answer',l.id==='bridge'?'10':'999');await click('Check');
 if(l.id==='bridge')assert.match(await p.locator('#feedback').innerText(),/outside/);
 assert(await p.evaluate(()=>level===1&&!el('feedback').textContent.includes(active().model)));
 await click('Help me start');await click('Show the model');
 assert((await p.locator('#feedback').innerText()).includes(l.solo.model));
 await p.fill('#answer',String(l.solo.n));await click('Check');
 await p.fill('#answer','5');await click('Check');
 assert(await p.evaluate(()=>stage===5&&level===0&&!el('view').querySelector('.pic')));
 await p.fill('#answer',String(l.retest.n));await click('Check');
 assert(await p.evaluate(()=>stage===3&&attempts.at(-1).level===0&&attempts.at(-3).level===3));
}
console.log('checked',skills.length);
// The player remembers a completed packet in its own browser context.
async function run(file,answers,learner='Demo',json=false){
 const student=await b.newPage();
 student.setDefaultTimeout(5000);
 const tap=name=>student.getByRole('button',{name,exact:true}).click();
 try{
  await student.goto(url('Students/'+file+'.html'));
  await tap('Type a name instead');
  await student.locator('input:visible').first().fill(learner);
  await tap('Next');await tap('Start');
  for(const [i,n] of answers.entries()){
   await student.getByText('Question '+(i+1)+' of 5',{exact:true}).waitFor();
   await student.waitForTimeout(380);
   if(n===null){await tap('Skip');continue}
   for(const d of String(n))await tap(d);
   await tap('Next');
  }
  const wait=student.waitForEvent('download');
  if(json){
   const save=student.locator('[data-save-json]');
   if(!await save.isVisible())await student.locator('[data-more-saves] summary').click();
   await save.click();
  }else await tap('Save results as a spreadsheet file (CSV)');
  const dl=await wait;
  return {name:dl.suggestedFilename(),mimeType:json?'application/json':'text/csv',buffer:fs.readFileSync(await dl.path())};
 }finally{await student.close()}
}
const a=await run('bridge-check',[15,14,12,12,11]),d=await run('bridge-review',[16,14,13,12,11]);
const missed=await run('bridge-check',[10,null,12,12,11]);
await p.goto(url('Start.html'));await p.selectOption('#pick','3');await click('Review results');
const upload=async(k,f)=>{await p.locator('#'+k).setInputFiles(f);await p.waitForFunction(()=>document.querySelector('#live').textContent);console.log(await p.locator('#live').innerText(),await p.locator('#advice').innerText());await p.evaluate(()=>document.querySelector('#live').textContent='')};
await upload('review',a);assert(await p.evaluate(()=>!progress[3].review));await upload('check',a);await upload('review',d);

assert(await p.evaluate(()=>progress[3].check.right===5&&progress[3].review.right===5));
assert.match(await p.locator('#advice').innerText(),/later day/);
const decision=await p.evaluate(()=>{
 const sample=structuredClone(progress[3]);
 sample.confirmed=true;sample.demo='alone';sample.review.date=ev.day();sample.check.date=ev.plusDays(ev.day(),-1);
 const decide=()=>recommend(data[3],sample);
 const ready=decide();sample.check.skips=1;sample.check.right=4;
 const skipped=decide();sample.check.skips=0;sample.assisted=true;
 return [ready,skipped,decide()]
});
assert.match(decision[0],/Consider a readiness check/);
assert.match(decision[1],/unanswered/);
assert.match(decision[2],/teaching help/);
await upload('check',missed);
assert.match(await p.locator('#advice').innerText(),/unanswered/);
await p.locator('details.reviewItem').first().locator('summary').click();
await click('Open teaching example');
assert.match(await p.locator('blockquote').innerText(),/outside/);
await click('Practice a different item');
assert.equal(await p.locator('.eq').innerText(),skills[3].retest.q);

const saving=p.waitForEvent('download');await click('Save record');
const saved=await saving,buffer=fs.readFileSync(await saved.path());
assert(!buffer.toString().includes('Demo'));
await p.reload();
await p.setInputFiles('#resume',{name:saved.suggestedFilename(),mimeType:'application/json',buffer});
await p.waitForFunction(()=>tab===5);
assert.equal(await p.evaluate(()=>progress[3].attempts.length),3);
await click('Review results');await upload('check',missed);
assert.equal(await p.evaluate(()=>progress[3].attempts.length),3);
const ten=skills.find(l=>l.id==='ten'),answers=ten.items.slice(5).map(x=>x.n);
assert(answers.includes(0));
await p.selectOption('#pick',String(skills.indexOf(ten)));await click('Review results');
await upload('review',await run('ten-review',answers,'Other',true));
assert(await p.evaluate(()=>!progress[current].review));
await upload('review',await run('ten-review',answers,'Demo',true));
assert.equal(await p.evaluate(()=>progress[current].review?.right),5);
const checkB=await run('ten-check-b',[4,8,2,0,7]);
await upload('check',checkB);
assert.equal(await p.evaluate(()=>progress[current].check),null);
await click('Series B');await upload('check',checkB);
assert.equal(await p.evaluate(()=>progress[current].check?.right),5);
assert.equal(await p.evaluate(()=>progress[current].review),null);
await upload('review',await run('ten-review-b',[9,3,10,5,1],'Demo',true));
assert.equal(await p.evaluate(()=>progress[current].review?.right),5);
await click('Series A');
assert(await p.evaluate(()=>!progress[current].check&&progress[current].review.right===5));
await click('Progress');assert.equal(await p.locator('.mark-right').count(),15);
console.log('errors',errors);assert(!errors.length)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
