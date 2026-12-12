'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
 try{
  const ctx=await b.newContext({viewport:{width:360,height:760},offline:true});
  const errors=[];
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const p=await ctx.newPage();
  ctx.setDefaultTimeout(4500);
  const click=(name,page=p)=>page.getByRole('button',{name,exact:true}).click();
  const save=async teacher=>{
   const wait=p.waitForEvent('download');
   if(teacher)await p.locator('#actions').getByRole('button',{name:'Save record'}).click();
   else await click('Save student practice');
   const f=await wait;
   return {name:f.suggestedFilename(),mimeType:teacher?'application/json':'text/html',buffer:fs.readFileSync(await f.path())};
  };
  const resume=async file=>{await p.setInputFiles('#resume',file);await p.waitForFunction(()=>tab===5)};
  if(process.argv[3]){
   await p.goto(pathToFileURL(path.resolve(process.argv[3],'Start.html')).href);
   await p.evaluate(()=>{
    for(const [i,s] of progress.entries()){
     for(const set of ['A','B']){
      ev.changeSeries(s,set);
      const v=activeLesson(i);
      for(const [k,form] of ['check','review'].entries()){
       ev.add(s,ev.decodeAttempt(v,[form,'paper',ev.plusDays(ev.day(),-23+i+k),'',v.items.slice(5*k,5*k+5).map(c=>c.n),0]));
      }
      s.demo='alone';s.confirmed=true;
     }
    }
    selectLesson(3,5);
   });
   const original=await save(true);
   await p.goto(url('Start.html'));await resume(original);
   const copy=await save(true);
   assert.deepEqual(JSON.parse(copy.buffer),JSON.parse(original.buffer));
   await click('Mixed review');
   assert.deepEqual(await p.evaluate(()=>mixPicks()),['bridge0','parts0','ten0']);
   console.log('Reopened Edition 5 across 18 lessons and both series. Matched all original record fields.');
  }
  await p.goto(url('Example.html'));await click('3 · Check again');
  const sample=await p.getByRole('link',{name:/Try mixed review/}).getAttribute('href');
  await p.goto(new URL(sample,p.url()).href);
  assert.equal(await p.evaluate(()=>hasWork()),false);
  assert.deepEqual(await p.evaluate(()=>mixPicks()),['bridge0','ten0','teen0']);
  const sampleFile=await save(false);
  assert(sampleFile.buffer.equals(fs.readFileSync(path.join(dir,'Students',sampleFile.name))));
  const direct=await ctx.newPage();
  await direct.goto(url('Students/Mixed-practice.html'));
  assert.equal(await direct.innerText('#question'),'10 − 4 = □');
  await direct.close();
  await p.selectOption('#mix-skill-2','');assert.equal(await p.locator('.mix-order li').count(),4);
  await p.selectOption('#mix-skill-2','teen');
  await p.locator('#mix-form-0').click();
  assert.deepEqual(await p.evaluate(()=>mixPicks()),['bridge1','ten0','teen0']);
  const cards=await p.evaluate(()=>MathMix.deck(mixBank.skills,mixPicks()).map(t=>t.card));
  await click('Start 6 turns');
  await click('Check access');await click('Still unclear');
  await click('Model this step');
  assert.equal(await p.innerText('.worked-pair strong'),cards[1].proof);
  const record=await save(true),raw=JSON.parse(record.buffer);
  assert.equal(raw.lessons.length,0);assert.equal(raw.mixed.active.stage,'model');
  await p.reload();await resume(record);await click('Resume mixed review');
  assert.equal(await p.innerText('.worked-pair strong'),cards[1].proof);
  await click('Hide and retry');assert.equal(await p.locator('#view .pic').count(),0);
  await click('Solved after model');
  for(let i=0;i<3;i++)await click('Solved independently');
  await click('Model this step');await click('Hide and retry');await click('Still needs help');
  assert.match(await p.innerText('#view'),/Switch tasks briefly/);
  await click('Give the return problem');
  const link=await p.locator('#actions a').getAttribute('href');
  assert.equal(link,'MixBoard.html#bridge1,ten0,teen0/8');
  assert.equal(await p.locator('.mix-tools a').getAttribute('href'),link);
  assert.equal(await p.innerText('#view h2'),cards[8].q);
  await click('Solved independently');await click('Undo last observation');
  await click('Give the return problem');await click('Solved independently');
  const completed=await save(true);
  const student=await save(false);
  assert.equal(student.name,'Mixed-practice.html');
  const text=student.buffer.toString();
  for(const s of ['profile',raw.series,'MathEvidence','AlloPacketResults','localStorage','indexedDB','mixBank','Start.html'])assert(!text.includes(s),s);
  await p.reload();await resume(completed);
  assert.equal(await p.locator('.plan-entry').count(),3);
  assert(await p.evaluate(()=>progress.every(q=>!ev.started(q))&&profile.mixed.history[0].ratings.length===7));
  await p.evaluate(()=>{window.print=()=>{};printPlan()});
  assert.match(await p.locator('#paper').textContent(),/Mixed practice/);
  const invalid=JSON.parse(completed.buffer);invalid.mixed.history[0].picks[0]='private';
  await p.setInputFiles('#resume',{...completed,buffer:Buffer.from(JSON.stringify(invalid))});
  await p.waitForFunction(()=>el('live').textContent.includes('unchanged'));
  assert.equal(await p.evaluate(()=>profile.mixed.history.length),1);
  await click('Choose a mix');assert.equal(await p.evaluate(()=>mixPicks()[0]),'bridge2');
  await click('Start 4 turns');await p.selectOption('#pick','2');await click('Mixed review');
  await click('Resume mixed review');assert.equal(await p.locator('#pick').inputValue(),'3');
  p.once('dialog',d=>d.accept());await click('Discard unfinished review');
  assert(await p.evaluate(()=>!profile.mixed.active&&profile.mixed.history.length===1));
  console.log('Mixed-only save, reopen, undo, history, invalid record, discard and set rotation passed.');
  const learner=await ctx.newPage();
  await learner.setContent(text);
  assert.deepEqual(await learner.evaluate(()=>data),cards);
  const enter=async n=>{
   await learner.fill('#response-number',String(n));
   await learner.press('#response-number','Enter');
  };
  await enter('');assert.match(await learner.innerText('#live'),/Enter a whole/);
  await enter(99);assert.equal(await learner.innerText('#hint'),cards[0].hint);
  await enter(99);assert.equal(await learner.innerText('.worked-pair strong'),cards[0].proof);
  await click('Hide and try again',learner);await enter(cards[0].n);
  await click('Leave unanswered',learner);
  for(let i=2;i<5;i++)await enter(cards[i].n);
  await click('Give me a hint',learner);await enter(cards[5].n);
  await click('Ready for another problem',learner);
  assert.equal(await learner.innerText('#question'),cards[8].q);
  await enter(cards[8].n);
  assert.deepEqual(await learner.evaluate(()=>run.ratings),['after','skip','alone','alone','alone','hint','alone']);
  await click('Practice again',learner);
  assert.equal(await learner.evaluate(()=>run.ratings.length),0);
  await learner.close();
  await p.goto(new URL(link,url('Start.html')).href);
  assert.equal(await p.innerText('.eq'),cards[8].q);
  assert(await p.evaluate(()=>!window.AlloPacketResults&&typeof profile==='undefined'&&typeof progress==='undefined'&&
    Object.values(data).every(s=>!s.items&&!s.follow&&!s.probes&&!s.check)));
  await click('Signal to respond');assert.match(await p.innerText('#signal'),/Show your response/);
  await click('Show the model');assert.equal(await p.innerText('.worked-pair strong'),cards[8].proof);
  await click('Try again');assert.equal(await p.locator('.worked-pair').count(),0);
  await p.keyboard.press('Escape');assert(await p.locator('main').isHidden());
  await p.keyboard.press('Escape');await click('Start again');await p.keyboard.press('ArrowRight');
  assert.equal(await p.innerText('.eq'),cards[1].q);
  await click('Short break');await click('Like 2 & 5');assert.equal(await p.innerText('.eq'),cards[6].q);
  console.log('Student file and board agree with teacher selection. Checked hints, retries and private data separation.');
  for(const [width,height] of [[360,740],[1024,768],[1280,720]]){
   await p.setViewportSize({width,height});
   const checked=await p.evaluate(()=>{
    let n=0;
    for(const [id,s] of Object.entries(data))for(const i of s.sets.keys()){
     deck=MathMix.deck(data,id==='count'?['bridge0',id+i]:[id+i,'count0']);
     for(const [j,t] of deck.entries())if(t.id===id){
      slide(j);if(el('board-answer').textContent)throw Error('Early reveal');
      showWork();n++;
      const y=document.querySelector('.mix-more').getBoundingClientRect().bottom;
      if(document.documentElement.scrollWidth>innerWidth||innerWidth>=960&&y>innerHeight+1||
        document.querySelector('.worked-pair strong').innerText!==t.card.proof||
        /NaN|undefined/.test(el('view').innerText))throw Error(id+' '+i+' '+j+' '+y);
     }
    }
    return n;
   });
   assert.equal(checked,171);
  }
  await p.goto(url('Start.html'));
  await p.setViewportSize({width:360,height:740});
  const check=await p.evaluate(()=>{
   let count=0;
   const fits=()=>{if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test(el('view').innerText))throw Error('Mobile '+current)};
   for(const [i,l] of data.entries()){
    selectLesson(i,8);fits();
    mixDraft.picks=[l.id+'0',data[(i+4)%18].id+'1',data[(i+11)%18].id+'2'];
    startMix();
    while(profile.mixed.active){
     const r=profile.mixed.active;
     if(r.stage==='pause'){markMix('continue');continue}
     markMix('model');fits();count++;
     markMix('retry');fits();markMix('after');
    }
    fits();
   }
   return count;
  });
  assert.equal(check,162);
  console.log('171 models at each of three board sizes. 162 teacher correction cycles at phone width.');
  await p.setViewportSize({width:1160,height:780});
  let printed=0;
  for(let i=0;i<18;i++)for(let set=0;set<3;set++)for(const key of [true,false]){
   await p.evaluate(({i,set,key})=>{
    window.print=()=>{};selectLesson(i,8);
    const picks=[data[i].id+set,data[(i+4)%18].id+set,data[(i+11)%18].id+set];
    mixDraft.picks=picks;printMix(key);
    const deck=MathMix.deck(mixBank.skills,picks),rows=[...el('paper').querySelectorAll('.paper-item')];
    if(rows.length!==(key?9:6))throw Error('Print count');
    for(const [j,row] of rows.entries()){
     const c=j<6?deck[j].card:deck.find(t=>t.kind===2&&t.id===deck[j-6].id).card;
     if(!row.textContent.includes(c.q)||row.textContent.includes(c.proof)!==key)throw Error('Worksheet mismatch');
    }
   },{i,set,key});
   const pdf=await p.pdf({format:'Letter',margin:{top:'.5in',left:'.5in',bottom:'.5in',right:'.5in'}});
   assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length,1,'Page split '+[i,set,key]);
   printed++;
  }
  console.log(printed,'mixed worksheets and keys fit one page. Errors',errors);assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
