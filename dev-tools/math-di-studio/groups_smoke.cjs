'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]),url=file=>pathToFileURL(path.join(dir,file)).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROMIUM||undefined});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:780},offline:true}),errors=[];
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  ctx.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const p=await ctx.newPage();p.setDefaultTimeout(5000);
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const file=raw=>({name:'private-fictional-name.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(raw))});
  const save=async()=>{
   const wait=p.waitForEvent('download');await click('Save group');
   return JSON.parse(fs.readFileSync(await (await wait).path(),'utf8'));
  };
  const rate=(i,v)=>p.locator('input[name="seat-'+i+'"][value="'+v+'"]').check();
  const waitFor=phase=>p.waitForFunction(phase=>session?.phase===phase,phase);
  const resume=async raw=>{await p.reload();await p.setInputFiles('#resumeGroup',file(raw));await waitFor(raw.phase)};
  // Synthesize records with the actual prior edition's serializer, including
  // mixed and story state. Do not use any learner files.
  await p.goto(pathToFileURL(path.resolve(process.argv[3]||dir,'Start.html')).href);
  const [a,b,c]=await p.evaluate(()=>{
   const i=data.findIndex(x=>x.id==='bridge');
   return [[10,10,10,12,11],[10,10,14,16,11],[null,10,12,12,11]].map((values,j)=>{
    const progress=data.map(ev.fresh),r=progress[i];
    if(j===1)ev.changeSeries(r,'B');
    ev.add(r,ev.decodeAttempt(ev.lessonFor(data[i],r),['check','paper',ev.day(),'',values,0]));
    const profile={series:String(j+1).repeat(32),match:String(j+3).repeat(64),mixed:mixPlan.blank(),stories:storyRecords.fresh()};
    mixPlan.start(profile.mixed,['bridge0','count1']);storyRecords.start(profile.stories,'bridge');
    return ev.serialize(data,progress,profile,i);
   });
  });
  await p.goto(url('Start.html'));await p.selectOption('#pick','3');await click('Small group');
  const open=p.locator('a[href="Groups.html#bridge"]');assert.equal(await open.getAttribute('rel'),'noopener');
  const entry=await open.getAttribute('href');
  await p.goto(url('Groups.html')+'#bridge');
  await click('Try a sample group');
  assert.match(await p.innerText('.g-records'),/A \+ B · Make ten to add/);
  assert.equal(await p.locator('.g-records input').count(),0);
  await click('Leave sample');await p.locator('.g-records summary').click();
  const load=async(i,raw,msg)=>{
   await p.setInputFiles('#seat'+i,file(raw));
   await p.waitForFunction(msg=>el('live').textContent.includes(msg),msg);
  };
  await load(0,a,'Seat A loaded');await load(1,a,'already');
  await load(1,{...b,match:a.match},'already');
  await load(1,{...b,stories:{...b.stories,key:'old'}},'unchanged');
  await load(1,b,'Seat B loaded');await load(2,c,'Seat C loaded');
  await click('A + B · Make ten to add · Finish the addition');
  assert.match(await p.innerText('.g-register'),/Check response access first/);
  assert.doesNotMatch(await p.innerText('body'),/private-fictional|111111111|333333333/);
  await click('Rotate slips');assert.match(await p.innerText('#g-map'),/A → B/);
  await click('Start group lesson');
  assert.equal(await p.evaluate(()=>records.length),0);
  await click('Compare together');await click('Begin private try');
  const [board]=await Promise.all([ctx.waitForEvent('page'),p.getByRole('link',{name:/Project this problem/}).click()]);
  await board.waitForLoadState();
  assert(board.url().endsWith('/Board.html#bridge/1/2'));
  assert.equal(await board.evaluate(()=>window.opener),null);
  assert.match(await board.innerText('main'),/7 blue tiles/);
  assert.equal(await board.locator('input[type="file"],.worked-pair').count(),0);
  await board.keyboard.press('Escape');assert(await board.locator('main').isHidden());await board.close();
  await rate(0,'access');await rate(1,'teach');assert(await p.locator('#g-lock').isDisabled());
  const partial=await save();assert.equal(partial.rows[0][2][0],'');
  assert.equal(partial.demo,false);
  assert.deepEqual(Object.keys(partial).sort(),'date demo id key offset path phase rows seats step version'.split(' '));
  assert(![a.series,b.series,c.series,a.match,b.match,c.match].some(v=>JSON.stringify(partial).includes(v)));
  await resume(partial);assert.equal(await p.locator('input:checked').count(),2);
  await rate(2,'alone');await click('Lock first responses');
  await click('Solved with access');await waitFor('model');assert.equal(await p.locator('#view .worked-pair').count(),1);
  const model=await save();await resume(model);
  assert.equal(await p.locator('#view a').count(),0);await click('Hide and retry');
  const retry=await save();await resume(retry);assert.equal(await p.locator('#view .worked-pair').count(),0);
  await click('Solved after model');await click('Return to the skill');
  for(const turn of [['alone','teach','alone'],['alone','alone','access']]){
   for(const [i,v] of turn.entries())await rate(i,v);
   if(turn[2]==='access'){
    assert.equal(await p.locator('a[href^="Board"]').count(),0);
    assert.match(await p.innerText('fieldset:first-of-type'),/Slip B/);
    assert.match(await p.innerText('fieldset:first-of-type'),/6 red loops/);
   }
   await click('Lock first responses');
   if(turn[2]==='access')await click('Needs math help');
   await click('Hide and retry');await click('Solved after model');
  }
  const done=await save();await resume(done);
  assert.deepEqual(await p.evaluate(()=>[0,1,2].map(i=>groups.advice(session,i))),['keep','story','reteach']);
  assert.match(await p.innerText('#view'),/Next private try · Slip C/);
  assert.equal(await p.locator('a[href="Students/bridge-pairs.html#1"]').count(),1);
  await p.locator('#edit-2 summary').click();
  assert.deepEqual(await p.locator('#note-2-2 option').evaluateAll(list=>list.map(o=>o.value)),['after','help','unclearAfter']);
  await p.selectOption('#note-2-2','unclearAfter');
  assert.equal(await p.evaluate(()=>groups.advice(session,2)),'access');
  const corrected=await save();assert.deepEqual(corrected.rows[2][2],['access','unclearAfter']);await resume(corrected);
  assert.match(await p.innerText('#view'),/Check access privately/);
  await p.reload();await p.setInputFiles('#resumeGroup',file({...done,step:4}));
  await p.waitForFunction(()=>el('live').innerText.includes('unchanged'));
  assert(await p.evaluate(()=>!session));
  await p.goto(url('Start.html'));await p.setInputFiles('#resume',file(done));
  await p.waitForFunction(()=>el('live').innerText.includes('unchanged'));assert(await p.evaluate(()=>!hasWork()));
  assert.equal(entry,'Groups.html#bridge');
  console.log('Fictional records, duplicate detection, projector isolation, support, save, resume and invalid records passed.');
  await p.goto(url('Groups.html'));await p.setViewportSize({width:320,height:760});
  const ids=await p.evaluate(()=>{
   const fit=()=>{
    if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test(el('view').innerText))
     throw Error('Teacher layout '+skill.id+' '+session?.step+' '+session?.phase+' width '+document.documentElement.scrollWidth);
   };
   const gather=()=>{
    for(let i=0;i<6;i++)markSeat(i,i===3?'access':'alone');
    advance('lock');fit();advance('model');fit();advance('retry');fit();advance('after');fit();
   };
   for(const l of data)for(let j=0;j<2;j++){
    session=null;skill=l;focusPath=j;records=Array(6).fill(null);setup(true);fit();
    startGroup();fit();advance('next');fit();advance('next');fit();
    gather();advance('next');fit();gather();gather();
    if(session.phase!=='done'||el('view').querySelectorAll('aside').length!==6)throw Error('Incomplete '+l.id);
    for(const d of el('view').querySelectorAll('details'))d.open=true;
    fit();
   }
   return data.map(l=>l.id);
  });
  assert.equal(ids.length,18);
  console.log('All 36 teaching sets, 108 private follow-ups, 6 seats at 320 px.');
  await p.emulateMedia({media:'print'});
  const longest=await p.evaluate(()=>{
   window.print=()=>{};
   const sizes=[];
   el('paper').style.width='690px';
   for(const l of data)for(let j=0;j<2;j++){
    const s=groups.start(l.id,j,6);
    for(const r of s.rows)for(let i=0;i<6;i++)r[i]=['access','unclearAfter'];
    s.step=6;s.phase='done';session=s;
    printGroup(false);sizes.push([l.id,j,el('paper').offsetHeight]);
    printGroup(true);
    const slips=document.querySelectorAll('.g-slips>div');
    if(slips.length!==6||/Teacher|private|Exit key|Seat | = [0-9]+%/i.test(el('paper').innerText))throw Error('Wrong print copy');
    for(const [i,t] of slips.entries()){
     if(t.scrollHeight>t.offsetHeight||!t.innerText.includes(groupBank[l.id].cards[i].q)||t.querySelector('.worked-pair'))throw Error('Invalid slip '+l.id);
    }
   }
   const [id,j,height]=sizes.sort((a,b)=>b[2]-a[2])[0];
   session={...session,id,path:j};el('paper').style.width='';
   return {id,height};
  });
  assert(longest.height<953);
  for(const slips of [false,true]){
   await p.evaluate(slips=>printGroup(slips),slips);
   for(const format of ['Letter','A4']){
    const bytes=await p.pdf({format,printBackground:true});
    assert.equal(bytes.toString('latin1').match(/\/Type\s*\/Page\b/g).length,1);
   }
  }
  console.log('Print copies and cut lines checked for all skills. Longest guide and exit sheet fit Letter and A4.');
  await p.emulateMedia({media:'screen'});
  for(const id of ids){
   const rel='Students/'+id+'-exit.html';
   const source=fs.readFileSync(path.resolve(dir,rel),'utf8');
   assert.doesNotMatch(source,/MathEvidence|createGroupEngine|alloflow-math-group|groupBank|type="file"|localStorage|sessionStorage|Start\.html|Board\.html/);
   await p.goto(url(rel));
   await p.evaluate(()=>{
    const fit=()=>{
     if(document.documentElement.scrollWidth>innerWidth||/undefined|NaN/.test(el('view').innerText))throw Error(data.title+' '+stage);
    };
    fit();
    for(let i=0;i<6;i++){
     chooseCard(i);fit();const c=data.cards[i];
     if(el('view').querySelector('.worked-pair'))throw Error('Early solution');
     el('g-answer').value='999';ready();fit();
     if(el('view').innerText.includes(c.proof)||el('view').innerText.includes('matches'))throw Error('Early feedback');
     stage='model';drawCard();fit();
     if(!el('view').querySelector('.pic')||!el('view').innerText.includes(c.proof))throw Error('Missing model');
     el('view').querySelector('button.main').click();fit();
     if(el('view').querySelector('.pic')||el('g-answer').value)throw Error('Unhidden model');
     el('g-answer').value=c.n;ready();el('view').querySelector('button.main').click();
     if(!el('view').innerText.includes('matches')||stage!=='review')throw Error('Wrong answer');
     chooseCard();if(answer!==null)throw Error('Not cleared');
    }
   });
  }
  await click('F');await p.fill('#g-answer','-3');await p.locator('#g-answer').press('Enter');
  assert.match(await p.innerText('#live'),/whole number/);
  await click('Answer another way');await click('Check with my teacher');await click('See the model');await click('Hide and try again');
  await click('Skip this card');assert.equal(await p.locator('.g-letters button').count(),6);
  console.log('All 108 standalone cards modeled, hidden, retried and cleared. Partner and keyboard routes passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
