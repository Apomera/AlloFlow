const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
(async()=>{const b=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
try{const p=await b.newPage({viewport:{width:375,height:800}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,130))});p.setDefaultTimeout(5000);
const click=(s)=>p.getByRole('button',{name:s,exact:true}).click();
const pageFor=folder=>pathToFileURL(path.resolve(folder,'Start.html')).href;
const record=async()=>{const wait=p.waitForEvent('download');await click('Save record');
 const dl=await wait;return {name:dl.suggestedFilename(),mimeType:'application/json',buffer:fs.readFileSync(await dl.path())}
};
const restore=async file=>{await p.setInputFiles('#resume',file);await p.waitForFunction(()=>tab===5)};
if(process.argv[3]){
 await p.goto(pageFor(process.argv[3]));
 await p.evaluate(()=>{
  for(const state of progress)state.probes[0]=1;
  ev.add(progress[3],ev.decodeAttempt(data[3],['check','paper','2026-01-11','',[10,10,2,12,11],0]));
  selectLesson(3,3);
 });
 const original=await record();
 await p.goto(url('Start.html'));await restore(original);
 assert.equal(await p.evaluate(()=>progress.filter(ev.started).length),18);
 assert.equal(await p.evaluate(()=>progress[3].check.right),2);
 console.log('Restored 18 original lesson records');
}else{
 await p.goto(url('Start.html'));
 await p.evaluate(()=>{
  ev.add(progress[3],ev.decodeAttempt(data[3],['check','paper','2026-01-11','',[10,10,2,12,11],0]));
  selectLesson(3);
 });
}
await click('Review results');
await p.locator('.reviewItem summary').first().click();
const assisted=p.getByLabel(/Teaching help was given/);
assert.equal(await p.locator('[data-pattern] .pattern-note').count(),3);
await assisted.check();assert.equal(await p.locator('[data-pattern] .pattern-note').count(),0);
await assisted.uncheck();
await p.locator('[data-pattern] button').first().click();
assert.equal(await p.evaluate(()=>tab),6);
assert.match(await p.innerText('.focus-card:first-child .pattern-note'),/2 of 5/);
await click('Teach set 1');await click('Compare examples');await click('Model this step');await click('Hide and retry');
const file=await record();
await p.reload();await restore(file);await click('Open Reteach');
assert.equal(await p.evaluate(()=>progress[3].round.support),'retry');
assert.equal(await p.locator('.pair-problem .pic,.anchor').count(),0);
await click('Solved after model');await click('Check access');await click('Still unclear');
await click('Solved independently');await click('Solved independently');
assert.deepEqual(await p.evaluate(()=>progress[3].rounds.at(-1).ratings),['after','unclear','alone','alone']);
assert.equal(await p.evaluate(()=>progress[3].check.right),2);
await click('See next steps');assert.match(await p.innerText('.plan-focus'),/Reteach a step/);
await p.setViewportSize({width:360,height:760});
const teacher=await p.evaluate(()=>{
 let sets=0,states=0;const issues=[];
 window.print=()=>{};
 for(let i=0;i<data.length;i++){
  const l=data[i];selectLesson(i,6);
  for(let j=0;j<2;j++){
   const fit=phase=>{
    states++;
    if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test(el('view').innerText))issues.push([l.id,j,phase]);
   };
   fit('preview');startPath(j);fit('model');markPair('begin');
   for(let step=1;step<=4;step++){
    if(el('question').textContent!==l.paths[j].cards[step].q)throw Error(l.id+' incorrect prompt');
    if(document.querySelector('.pair-problem .worked-pair'))throw Error('answer exposed');
    fit('question '+step);
    markPair('model');fit('show '+step);
    if(!document.querySelector('.pair-problem .worked-pair'))throw Error('missing explanation');
    markPair('retry');fit('retry '+step);
    if(document.querySelector('.anchor,.pair-problem .worked-pair'))throw Error('stale response');
    markPair('after');
   }
   fit('report');sets++;
  }
 }
 return {sets,states,issues};
});
console.log('Teacher',teacher);assert.deepEqual(teacher.issues,[]);
await p.setViewportSize({width:1150,height:770});
const ids=await p.evaluate(()=>data.map(l=>l.id));
let sheets=0;const splits=[];
for(const [i,id] of ids.entries())for(const j of [0,1])for(const key of [false,true]){
 await p.evaluate(({i,j,key})=>{
  selectLesson(i,6);printPair(j,key);
  const items=Array.from(el('paper').querySelectorAll('.paper-item'));
  if(items.length!==5)throw Error('paper count');
  if(!key&&(!items[0].querySelector('.pic')||items.slice(1).some(it=>it.querySelector('.pic'))))throw Error('student model placement');
  for(const [n,item] of items.entries()){
   const card=data[i].paths[j].cards[n];
   if(!item.innerText.includes(card.q)||item.innerText.includes(card.proof)!==Boolean(key||n===0))throw Error('key mismatch');
  }
 },{i,j,key});
 const bytes=await p.pdf({format:'Letter',margin:{top:'.5in',left:'.5in',bottom:'.5in',right:'.5in'}});
 if(bytes.toString('latin1').match(/\/Type\s*\/Page\b/g).length!==1)splits.push([id,j,key]);
 sheets++;
}
console.log('Sheets',sheets,'splits',splits);assert.deepEqual(splits,[]);
await p.setViewportSize({width:360,height:760});
let attempts=0;
for(const id of ids){
 await p.goto(url('Students/'+id+'-pairs.html'));
 const outcomes=await p.evaluate(()=>{
  if(data.paths.some(s=>s.values||s.match)||data.items||typeof progress!=='undefined'||window.AlloPacketResults)throw Error('teacher content');
  const issues=[];
  for(let j=0;j<2;j++){
   const fit=()=>{
    if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test(el('view').innerText))issues.push([data.id,j,step,help]);
   };
   fit();beginPair(j);fit();
   el('view').querySelector('.main').click();
   for(let index=1;index<=4;index++){
    const send=n=>{el('pair-answer').value=n;tryCard()};
    if(step!==index||help||document.querySelector('.worked-pair'))throw Error('cue not removed');
    if(index>=2&&(el('top').textContent.includes(data.paths[j].title)||document.querySelector('.anchor')))throw Error('title');
    fit();send('999');fit();if(help!=='hint')throw Error('hint');
    send('999');fit();if(help!=='model'||!document.querySelector('.worked-pair'))throw Error('model');
    el('view').querySelector('.main').click();fit();
    if(help!=='retry'||document.querySelector('.worked-pair,.anchor'))throw Error('retry');
    send(String(data.paths[j].cards[index].n));
   }
   if(step!==5||!ratings.every(x=>x==='after'))throw Error('practice label');
   document.querySelector('details').open=true;fit();
   pairMenu();
  }
  return issues;
 });
 assert.deepEqual(outcomes,[]);attempts+=8;
}
await p.goto(url('Students/ten-pairs.html')+'#2');
await click('Compare examples');
await p.fill('#pair-answer','0');await p.keyboard.press('Enter');
await click('Give me a hint');await p.fill('#pair-answer','4');await click('Check');
await click('Leave unanswered');await p.fill('#pair-answer','5');await click('Check');
assert.deepEqual(await p.evaluate(()=>ratings),['alone','hint','skip','alone']);
console.log('Student practice attempts',attempts);
console.log('errors',errors);assert(!errors.length)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
