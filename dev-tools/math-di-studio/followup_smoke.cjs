const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
(async()=>{const b=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
try{const p=await b.newPage({viewport:{width:375,height:800}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,130))});p.setDefaultTimeout(6000);
const click=(s)=>p.getByRole('button',{name:s,exact:true}).click();
const download=async()=>{
 const wait=p.waitForEvent('download');
 await p.locator('#actions').getByRole('button',{name:'Save record'}).click();
 const file=await wait;
 return {name:file.suggestedFilename(),mimeType:'application/json',buffer:fs.readFileSync(await file.path())};
};
const resume=async rec=>{await p.setInputFiles('#resume',rec);await p.waitForFunction(()=>tab===5)};
if(process.argv[3]){
 await p.goto(pathToFileURL(path.resolve(process.argv[3],'Start.html')).href);
 await p.evaluate(()=>{
  for(const [i,s] of progress.entries()){
   const l=data[i];s.probes.fill(1);s.demo='alone';s.transfer='alone';
   ev.add(s,ev.decodeAttempt(l,['check','paper','2026-01-01','',l.items.slice(0,5).map(x=>x.n),0]));
   ev.startRound(l,s,0);
   for(const outcome of ['begin','alone','model','retry','after','alone','alone'])ev.advance(s,outcome);
   ev.startRound(l,s,1);ev.advance(s,'begin');ev.advance(s,'model');
  }
  selectLesson(3,3);
 });
 const old=await download();
 await p.goto(url('Start.html'));await resume(old);
 assert(await p.evaluate(()=>progress.every(s=>s.formSet==='A'&&s.check.right===5&&s.round.support==='model'&&s.rounds[0].ratings[1]==='after'&&!s.other.check)));
 console.log('Reopened 18 Edition 4 lessons with completed and unfinished practice');
}
await p.goto(url('Start.html'));
await p.selectOption('#pick','3');
await click('Review results');
const enter=async(form,offset,values)=>{
 await click('Enter '+form+' answers');
 const date=await p.evaluate(n=>ev.plusDays(ev.day(),n),offset);
 await p.fill('#taken',date);
 for(const [i,v] of values.entries())await p.fill('#number'+i,String(v));
 await p.check('#same');await click('Record answers');
};
await enter('check',-16,[10,10,2,12,11]);
await click('Reteach');await click('Teach set 1');await click('Compare examples');
for(let j=0;j<4;j++)await click('Solved independently');
await click('Try a Series B example');
assert.equal(await p.innerText('.eq'),'6 + 9');
await click('Showed strategy alone');await click('Applied alone');
await click('Student files');assert.equal(await p.locator('a[download]').last().getAttribute('href'),'Students/bridge-review-b.html');
await click('Review results');await enter('check',-11,[13,17,14,16,11]);await enter('review',-8,[14,15,13,12,11]);
await p.getByLabel(/Same learner/).check();
await click('Next steps');
assert.match(await p.innerText('.plan-focus'),/oranges/);
await click('Independent');
await click('Progress');
assert.equal(await p.locator('.mark-right').count(),12);
assert.equal(await p.locator('.mark-miss').count(),3);
assert.equal(await p.locator('.contrast-note').count(),2);
const fresh=await download();
await p.reload();await resume(fresh);
assert(await p.evaluate(()=>progress[3].later==='alone'&&progress[3].formSet==='B'&&progress[3].other.check.right===2));
await click('Series A');
assert(await p.evaluate(()=>!progress[3].confirmed&&!progress[3].later&&!progress[3].review&&progress[3].rounds.length===1));
await click('Series B');
const board=await p.locator('#actions a').getAttribute('href');
assert.equal(board,'Board.html#bridge/b');
await p.goto(new URL(board,p.url()).href);
await p.evaluate(()=>drawSlide(slides(data[lesson]).length-2));
assert.equal(await p.innerText('.eq'),'6 + 9');await click('Next');assert.match(await p.innerText('.eq'),/kites/);
await p.goto(url('Start.html'));
const viewport=await p.evaluate(()=>{
 const missing=[];
 window.print=()=>{};
 for(const [i,l] of data.entries()){
  const s=progress[i];
  for(const set of ['A','B']){
   ev.changeSeries(s,set);const view=activeLesson(i);
   for(const form of ['check','review']){
    const start=form==='review'?5:0;
    const answers=view.items.slice(start,start+5).map(x=>x.n);
    answers[0]=null;answers[1]+=1;
    ev.add(s,ev.decodeAttempt(view,[form,'paper',start?'2026-03-05':'2026-03-01','',answers,4]));
   }
   s.demo='alone';s.transfer='alone';
  }
  for(let j=0;j<=7;j++){
   selectLesson(i,j);
   if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test(el('view').innerText))missing.push([l.id,j]);
   if(j===2){
    const files=Array.from(el('view').querySelectorAll('a[download]')).map(x=>x.getAttribute('href'));
    if(!files.includes('Students/'+l.id+'-check-b.html')||!files.includes('Students/'+l.id+'-review-b.html'))throw Error(l.id+' B files');
   }
   if(j===3){
    manualEntry('review');
    if(!document.querySelector('.answer-line label').textContent.includes(l.follow.items[5].q.replace('__','□')))throw Error(l.id+' B paper');
    selectLesson(i,3);revisit('check',1);
    if(document.querySelector('.eq').textContent!==l.follow.items[1].q.replace('__','□'))throw Error(l.id+' B correction');
   }
  }
 }
 return missing;
});
assert.deepEqual(viewport,[]);
await p.setViewportSize({width:1150,height:780});
const ids=await p.evaluate(()=>data.map(l=>l.id)),splits=[];
let printed=0;
for(const [i,id] of ids.entries()){
 for(const target of ['check','check key','review','review key','progress','guide']){
  await p.evaluate(({i,target})=>{
   selectLesson(i,7);
   if(target==='progress'){
    printProgress();
    if(el('paper').querySelectorAll('.mark').length!==20)throw Error('incorrect report');
   }else if(target!=='guide'){
    const key=target.includes('key'),form=target.includes('review')?1:0;
    paperCheck(form,key);
    const rows=Array.from(el('paper').querySelectorAll('.paper-item'));
    if(rows.length!==5||!el('paper').querySelector('h1').textContent.includes(' B'))throw Error('unlabeled form');
    for(const [j,row] of rows.entries()){
     const c=data[i].follow.items[5*form+j];
     if(!row.textContent.includes(c.q.replace('__','□'))||row.textContent.includes('Answer ·')!==key||key&&!row.textContent.includes(c.model))throw Error('paper mismatch');
    }
   }
  },{i,target});
  const pdf=await p.pdf({format:'Letter',margin:{top:'.5in',left:'.5in',bottom:'.5in',right:'.5in'}});
  const pages=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
  if(pages!==1)splits.push([id,target,pages]);
  printed++;
 }
}
console.log('Follow-up displays and print checks',ids.length,printed,splits);
assert.deepEqual(splits,[]);
await p.setViewportSize({width:360,height:760});
await p.goto(url('Example.html'));
assert.match(await p.innerText('#view'),/5 of 10 answers were ten/);
assert.equal(await p.locator('input').count(),0);
assert(await p.evaluate(()=>typeof progress==='undefined'&&!window.AlloPacketResults));
await click('See the teaching pair');
await p.getByText('Reveal the counters',{exact:true}).click();
assert.match(await p.innerText('#view'),/8 \+ 6 = 14/);
await click('Review the follow-up');
assert.equal(await p.locator('.mark-hint').count(),1);
assert.equal(await p.locator('.mark-right').count(),14);
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await click('Start the example again');
console.log('errors',errors);assert(!errors.length)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
