const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
(async()=>{const b=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
try{const p=await b.newPage({viewport:{width:375,height:800}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,130))});p.setDefaultTimeout(5000);
const click=(s)=>p.getByRole('button',{name:s,exact:true}).click();
await p.goto(url('Board.html')+'#bridge');
assert.equal(await p.locator('select').inputValue(),'3');
await click('Next');await p.locator('#move').focus();await p.keyboard.press('Enter');
assert.doesNotMatch(await p.innerText('#objects-status'),/6 outside/);
await click('Show counts');
assert.match(await p.innerText('#objects-status'),/6 outside/);
await click('Signal to respond');await click('Show answer');
assert(await p.locator('#board-answer').innerText());await click('Next');
assert(!(await p.locator('#board-answer').innerText()));
assert.equal(await p.getAttribute('#count','aria-expanded'),'false');
assert.doesNotMatch(await p.innerText('#objects-status'),/6 outside/);
await click('Blank screen');assert(!await p.locator('main').isVisible());await p.keyboard.press('Escape');
await p.keyboard.press('ArrowLeft');assert.equal(await p.evaluate(()=>slide),1);
await p.keyboard.press('ArrowRight');assert.equal(await p.evaluate(()=>slide),2);
await p.setViewportSize({width:360,height:780});
const observations=await p.evaluate(()=>{
 let slidesSeen=0,moves=0;const issues=[];
 for(let j=0;j<data.length;j++){
  lesson=j;
  const l=data[j];if(l.items||l.check||l.review||typeof progress!=='undefined')throw Error('board data');
  for(let k=0;k<slides(l).length;k++){
   drawSlide(k);slidesSeen++;
   if(document.documentElement.scrollWidth>innerWidth)issues.push(l.id+' slide '+k);
   if(el('board-answer').textContent)throw Error('answer');
   if(k===1){
    const count=workspace.states.length;
    if(count<2)throw Error('No actions '+l.id);
    for(let t=1;t<count;t++){
     moveObject(1);moves++;
     if(!el('objects-status').textContent||/undefined|NaN/.test(el('math-objects').innerHTML))throw Error(l.id);
     if(document.documentElement.scrollWidth>innerWidth)issues.push(l.id+' step '+t);
    }
    moveObject(-1);if(workspace.pos!==count-2)throw Error('undo')
   }
   toggleAnswer();
   if(!el('board-answer').innerText.trim())throw Error('no reveal');
   if(document.documentElement.scrollWidth>innerWidth)issues.push(l.id+' answer '+k);
  }
 }
 return {moves,slidesSeen,issues};
});
console.log(observations);assert.deepEqual(observations.issues,[]);
await p.goto(url('Start.html'));
await p.selectOption('#pick','3');await click('Reteach');await click('Teach set 1');await click('Compare examples');
const boardLink=()=>p.getByRole('link',{name:'Class board ↗'}).getAttribute('href');
assert.equal(await boardLink(),'Board.html#bridge/1/1');
await click('Model this step');await click('Hide and retry');
const link=await boardLink();
assert.equal(link,'Board.html#bridge/1/1/single');
await p.goto(new URL(link,p.url()).href);
assert.equal(await p.innerText('#phase'),'Try again');
assert.equal(await p.innerText('.board-model'),'');
await click('Show answer');
assert.equal(await p.locator('.frame .dot').count(),8);
assert.equal(await p.locator('.frame .sq').count(),2);
assert.equal(await p.locator('.pool .sq').count(),4);
await click('Try again');assert.equal(await p.innerText('.board-model'),'');
await click('Set 2');assert.equal(await p.innerText('#phase'),'Watch');
for(const [width,height] of [[1366,768],[1280,720],[1024,768],[360,760]]){
 await p.setViewportSize({width,height});
 const issues=await p.evaluate(()=>{
  const issues=[];
  for(setNumber of [0,1,2,3])for(let i=0;i<data.length;i++){
   lesson=i;
   const pair=setNumber===1||setNumber===2;
   if(data[i].follow.items||data[i].follow.check||data[i].follow.predictions||data[i].paths.some(x=>x.match||x.values)||window.AlloPacketResults||typeof profile!=='undefined')throw Error('private board data');
   for(let j=0;j<slides(data[i]).length;j++){
    drawSlide(j);
    const measure=state=>{
     const bottom=document.querySelector('.board-tools').getBoundingClientRect().bottom+scrollY;
     if((innerWidth>=960&&bottom>innerHeight)||document.documentElement.scrollWidth>innerWidth)issues.push([data[i].id,setNumber,j,state]);
    };
    if(el('board-answer').textContent||document.querySelector('.worked-pair'))throw Error('early answer');
    measure('question');toggleAnswer();
    if(pair&&!document.querySelector('.worked-pair'))throw Error('missing practice model');
    if(el('count'))toggleCount();
    if(el('after'))el('after').nextElementSibling.click();
    measure('answer');
    if(pair&&j){
     drawSlide(j,true);measure('retry');
     if(document.querySelector('.board-model').textContent||el('board-answer').textContent)throw Error('stale model');
    }
   }
  }
  return issues;
 });
 assert.deepEqual(issues,[],'Board controls at '+width+' × '+height);
}
await p.setViewportSize({width:360,height:780});
const activate=async(i)=>p.selectOption('#pick',String(i));
await p.goto(url('Start.html'));
await activate(3);
await p.locator('#probe-1-2').click();await click('Try Split a set');assert.equal(await p.inputValue('#pick'),'0');
await click('← Return to Make ten to add');
for(const i of [0,1,2])await p.locator('#probe-'+i+'-1').click();
await click('Teach');await click('We do');await click('Model this step');await click('Retry the whole example');
await click('Fresh try');await click('Showed strategy alone');await click('Applied alone');
await click('Review results');
const paper=async(form,taken,numbers,prompt=-1)=>{
 await click('Enter '+form+' answers');await p.fill('#taken',taken);
 for(const [i,n] of numbers.entries()){
  if(n===null)await p.selectOption('#support'+i,'skip');
  else await p.fill('#number'+i,''+n);
  if(i===prompt)await p.selectOption('#support'+i,'help');
 }
 await p.check('#same');await click('Record answers');
};
const days=await p.evaluate(()=>[-9,-8,-7].map(i=>ev.plusDays(ev.day(),i)));
const answers=[15,14,12,12,11];
await paper('check',days[0],answers,0);
assert.equal(await p.evaluate(()=>progress[3].check.right),4);assert.match(await p.innerText('#advice'),/teaching help/);
await paper('check',days[1],answers);
const downloaded=p.waitForEvent('download');await click('Save record');
const dl=await downloaded;
const record={name:dl.suggestedFilename(),mimeType:'application/json',buffer:fs.readFileSync(await dl.path())};
await p.reload();await p.setInputFiles('#resume',record);await p.waitForFunction(()=>tab===5);
assert.equal(await p.evaluate(()=>progress[3].attempts.length),2);
assert.match(await p.innerText('.plan-focus'),/Give the review/);
await click('Review results');await paper('review',days[2],[16,14,13,12,11]);
await p.getByLabel(/Same learner/).check();await click('Next steps');
assert.match(await p.innerText('.plan-focus'),/Try a later example/);await click('Independent');
assert.equal(await p.evaluate(()=>progress[3].later),'alone');
const bad=JSON.parse(record.buffer);bad.lessons[0].attempts[0][4][0]='<img src=x>';
await p.setInputFiles('#resume',{...record,buffer:Buffer.from(JSON.stringify(bad))});await p.waitForFunction(()=>el('live').textContent.includes('unchanged'));
assert.equal(await p.evaluate(()=>progress[3].later),'alone');

// Reclassifying help invalidates the prior confirmation and follow-up, but the record still saves.
await click('Review results');await p.getByLabel(/Teaching help was given/).check();
assert(!await p.getByLabel(/Same learner/).isChecked());
assert.equal(await p.evaluate(()=>progress[3].later),'');
const saving=p.waitForEvent('download');await click('Save record');
const saved=await saving;
await p.reload();
await p.setInputFiles('#resume',{name:saved.suggestedFilename(),mimeType:'application/json',buffer:fs.readFileSync(await saved.path())});
await p.waitForFunction(()=>tab===5);
assert.match(await p.innerText('.plan-focus'),/Fade the prompt/);
assert.equal(await p.evaluate(()=>progress[3].attempts.length),3);

console.log('errors',errors);assert(!errors.length)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
