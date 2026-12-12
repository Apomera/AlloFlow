'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
 try{
  const ctx=await b.newContext({viewport:{width:360,height:780},offline:true});
  const errors=[];
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const p=await ctx.newPage();p.setDefaultTimeout(5500);
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const save=async()=>{
   const wait=p.waitForEvent('download');
   await p.locator('#actions').getByRole('button',{name:'Save record'}).click();
   const f=await wait;
   return {name:f.suggestedFilename(),mimeType:'application/json',buffer:fs.readFileSync(await f.path())};
  };
  const resume=async file=>{await p.setInputFiles('#resume',file);await p.waitForFunction(()=>tab===5)};
  let original;
  if(process.argv[3]){
   await p.goto(pathToFileURL(path.resolve(process.argv[3],'Start.html')).href);
   await p.evaluate(()=>{
    for(const [i,s] of progress.entries()){
     for(const set of ['A','B']){
      ev.changeSeries(s,set);
      const v=activeLesson(i);
      ev.add(s,ev.decodeAttempt(v,['check','paper',ev.plusDays(ev.day(),-20+i),'',v.items.slice(0,5).map(c=>c.n),0]));
     }
    }
    selectLesson(3,8);startMix();for(let i=0;i<4;i++)markMix('alone');
    selectLesson(3,8);startMix();markMix('model');
   });
   original=await save();
   await p.goto(url('Start.html'));await resume(original);
   assert.deepEqual(JSON.parse((await save()).buffer),JSON.parse(original.buffer));
   await click('Story lab');
  }else await p.goto(url('Start.html')+'#stories');
  const ids=await p.evaluate(()=>data.map(l=>l.id));
  await click('Teach these stories');await click('Guide the second story');
  await click('Choose the calculation');
  const file=await save();
  if(original){
   const old=JSON.parse(original.buffer),next=JSON.parse(file.buffer);
   assert.deepEqual(next.lessons,old.lessons);assert.deepEqual(next.mixed,old.mixed);
   assert.equal(next.stories.active.help,'operation');
  }
  await p.reload();await resume(file);await click('Resume story lab');
  assert.match(await p.innerText('.story-relation'),/□ \+ 5 = 8/);
  assert.equal(await p.locator('.story-answer').count(),0);
  await click('Hide and retry');
  assert.equal(await p.locator('.story-card .story-diagram').count(),0);
  await click('Explained after model');
  await click('Check access');await click('Still unclear');
  assert.equal(await p.locator('#actions a').getAttribute('href'),'StoryBoard.html#bridge/pause');
  await click('Give the return story');
  await click('Check the meaning');await click('Hide and retry');await click('Explained after model');
  await click('Undo last story observation');
  assert.equal(await p.getByRole('button',{name:'Explained without help'}).count(),0);
  await click('Explained after model');
  const done=await save();await p.reload();await resume(done);
  assert.match(await p.innerText('.plan-focus'),/Check how the learner/);
  const wrong=JSON.parse(done.buffer);
  wrong.stories.history[0].responses[0][1]='alone';
  await p.setInputFiles('#resume',{...done,buffer:Buffer.from(JSON.stringify(wrong))});
  await p.waitForFunction(()=>el('live').textContent.includes('unchanged'));
  await click('Progress');assert.match(await p.innerText('#view'),/Story lab/i);
  assert.deepEqual(JSON.parse((await save()).buffer),JSON.parse(done.buffer));
  console.log('Saved a model, resumed a retry, kept support on undo and rejected a forged first response. Original work unchanged.');
  await p.goto(url('Start.html'));await p.reload();
  await click('Story lab');await p.selectOption('#pick','7');
  assert.equal(await p.evaluate(()=>tab),9);
  assert.match(await p.innerText('#view'),/Size or number of groups/);
  await p.setViewportSize({width:320,height:760});
  const checks=await p.evaluate(()=>{
   let n=0;
   const fit=()=>{if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test(el('view').innerText))throw Error('Teacher layout '+current)};
   for(const [i,l] of data.entries()){
    selectLesson(i,2);
    if(!el('view').querySelector('a[download][href="Students/'+l.id+'-stories.html"]'))throw Error('Missing file');
    selectLesson(i,9);fit();
    startStories();fit();markStory('continue');
    for(let step=1;step<=3;step++){
     const url='StoryBoard.html#'+l.id+'/'+step;
     if(document.querySelector('#actions a').getAttribute('href')!==url)throw Error('Board mismatch '+l.id);
     markStory(storyRecords.barriers[n%4]);fit();markStory('retry');fit();markStory('after');
     if(step===2)markStory('continue');
     n++;
    }
    fit();
   }
   return n;
  });
  assert.equal(checks,54);
  console.log('54 teacher correction cycles. All lesson links and layouts at 320 pixels.');
  await p.setViewportSize({width:1100,height:780});
  const splits=[];
  for(const [i,id] of ids.entries())for(const key of [true,false]){
   await p.evaluate(({i,key})=>{
    selectLesson(i,9);window.print=()=>{};printStories(key);
    const pack=storyBank.packs[data[i].id],rows=el('paper').querySelectorAll('.paper-item');
    if(rows.length!==4||el('paper').querySelectorAll('.story-claim').length!==3)throw Error('Missing stories');
    for(const [j,c] of pack.cards.entries()){
     const text=rows[j].textContent;
     if(!text.includes(c.q)||text.includes(c.expr+' = '+c.n)!==(key||j===0))throw Error('Wrong key');
     if(j&&!key&&(text.includes(proposed(c))||!document.querySelector('.story-fold').textContent.includes(proposed(c))))throw Error('Early reveal');
    }
   },{i,key});
   for(const format of ['Letter','A4']){
    const pdf=await p.pdf({format,margin:{top:'.5in',bottom:'.5in',left:'.5in',right:'.5in'}});
    const pages=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
    if(pages!==1)splits.push([id,format,key,pages]);
   }
  }
  assert.deepEqual(splits,[]);
  console.log('All 36 worksheets and keys on Letter and A4 fit one page each.');
  await p.goto(url('StoryBoard.html')+'#bridge/1');
  await click('Read in parts');
  assert.equal(await p.locator('.story-words span:visible').count(),1);
  await click('Next line');await click('Next line');
  assert.match(await p.innerText('.story-words'),/How many shells/);
  await click('Full story');assert.equal(await p.getByRole('button',{name:'Next line'}).count(),0);
  await click('Signal to respond');assert.match(await p.innerText('#signal'),/Show your response/);
  await click('Check a proposal');await click('Show solution');
  assert.equal(await p.innerText('.story-answer'),'8 − 5 = 3');
  await p.keyboard.press('Escape');assert(await p.locator('main').isHidden());
  await p.keyboard.press('Escape');await click('Try again');assert.equal(await p.locator('.story-answer').count(),0);
  await click('Next');await click('Next');await click('Ready to continue');
  assert.equal(await p.innerText('#slide-name'),'Return');
  let slides=0;
  for(const id of ids){
   await p.goto(url('StoryBoard.html')+'#'+id+'/0');await p.reload();
   for(const [width,height] of [[360,740],[1024,768],[1280,720]]){
    await p.setViewportSize({width,height});
    slides+=await p.evaluate(id=>{
     if(pack.id!==id||typeof profile!=='undefined'||window.AlloPacketResults||pack.items||pack.key)throw Error('Private board data');
     for(let j=0;j<4;j++){
      boardStory(j);
      if(el('story-reveal').querySelector('.story-proof'))throw Error('Early reveal');
      for(let k=1;k<=3;k++){
       revealStory(k);
       if(Boolean(document.querySelector('.story-answer'))!==(k===3))throw Error('Answer reveal level');
       const bottom=document.querySelector('.board-tools').getBoundingClientRect().bottom;
       if(innerWidth<document.documentElement.scrollWidth||innerWidth>=960&&bottom>innerHeight+1)throw Error('Slide overflow '+[id,j,k,innerWidth,bottom]);
      }
     }
     return 4;
    },id);
   }
  }
  console.log('Projected',slides,'story views across three sizes with staged answers.');
  await p.setViewportSize({width:360,height:780});
  await p.goto(url('Students/share-stories.html'));
  await click('Compare the next story');await click('Baskets');await click('24 ÷ 4');
  await p.fill('#story-number','6');await p.keyboard.press('Enter');
  assert.match(await p.innerText('.story-proposal'),/Pears per basket · 6/);
  await click('Both fit');assert.match(await p.innerText('#story-hint'),/Try again/);
  await click('Show a worked solution');await click('Hide and retry');
  await click('Baskets');await click('24 ÷ 4');
  assert.equal(await p.locator('.story-diagram').count(),0);
  await p.fill('#story-number','6');
  await click('Check');await click('Change the label');await click('Try a new story');
  assert.equal(await p.evaluate(()=>historyRows[0].first),'verify');
  await click('Leave unanswered');await click('Ready for the last story');await click('Leave unanswered');
  assert.match(await p.innerText('#view'),/Left unanswered/);
  let student=0;
  for(const id of ids){
   await p.goto(url('Students/'+id+'-stories.html'));
   student+=await p.evaluate(id=>{
    if(typeof profile!=='undefined'||typeof progress!=='undefined'||data.items||data.check||data.id!==id||window.AlloPacketResults)throw Error('Private student data');
    const fit=()=>{if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test(el('view').innerText))throw Error('Student layout '+[id,step,phase])};
    fit();completeStory();
    for(let i=1;i<=3;i++){
     const c=data.cards[i];fit();
     if(step!==i||phase!=='goal'||el('view').querySelector('.story-proof'))throw Error('Early solution');
     if(i===1){chooseStory((c.target+1)%3);fit()}
     chooseStory(c.target);
     if(i===2){chooseStory((c.expressions.indexOf(c.expr)+1)%3);fit()}
     chooseStory(c.expressions.indexOf(c.expr));
     if(i===3){el('story-number').value='999';chooseStory();fit()}
     el('story-number').value=String(c.n);chooseStory();fit();
     chooseStory(c.proposal.issue);fit();
     if(phase!=='check'||!el('view').innerText.includes(c.expr+' = '+c.n))throw Error('Wrong solution');
     completeStory();
     if(i===2){if(phase!=='pause')throw Error('Missing break');againStory()}
    }
    if(phase!=='summary'||historyRows.map(r=>r.first).join('/')!=='goal/operation/number')throw Error('Practice labels');
    return 3;
   },id);
  }
  console.log(student,'student stories. Checked all four types of help. Errors',errors);assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
