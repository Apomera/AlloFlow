// Use the signed-off editor's own lesson planner, student writer and answer key.
// The sibling Studio source is a moving target. Never run a supplied editor in Node.
'use strict';
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
// Each entry is a tested, immutable Studio release. New versions keep their
// native links until the planner, worksheet reader and saved-work tests pass.
const releases=new Map([
  [37,{version:19,sets:17,
    start:'31c6491617dfe46fdd5e1c070aaeb81a60cbc09beac27d8dae5547169707b3cc',
    editor:'cdc6311480abba407789d63da83fe7b3ab92acffeebad06e755f7da244663da6'}],
  [40,{version:22,sets:21,
    start:'b5bc6b93e3c71705cf98a7866a1ab2782d206684b7498daf1747a3edd549285b',
    editor:'fdf6d6b96f4a5d119436f2e380ba58df45d89eadf5d7eb70c05df00e4def1703'}],
  [42,{version:24,sets:23,
    start:'f9672288ccef0a2c4f6d57918404312692d968e2df945e97e0b98b6d2425cda3',
    editor:'b325f6a02678b9a30264ad64097d51313db6163e7683605a0cda5e3b3adc12a1'}]
]);
function linkedRelease(edition,files){
  const release=releases.get(edition);
  if(!release)return null;
  assert.equal(sha(files.get('Start.html')),release.start,'Check the lesson library before using a revised Studio release.');
  assert.equal(sha(files.get('Worksheets.html')),release.editor,'This editor needs a compatibility check before building lesson worksheets.');
  return release;
}
// The order fixes the short lesson numbers on take-home copies. Each pair
// uses Studio's worksheet notation for the model on the corresponding board.
const pairs={
  parts:[7,5],ten:[10,8],teen:[10,3],bridge:[8,5],back:[13,7],trade:[27,5],
  groups:[3,4],share:[12,3],half:[12,2],tenths:[3,10],story:[13,8],box:[13,7],
  line:[5,2],columns:[23,14],unbundle:[32,5],quarters:[12,4],fraction:[16,3],factor:[12,3]
};
const practice=['learn','pairs','stories'];
function publicFiles(id,number){
  const label='M'+String(number).padStart(2,'0');
  return [...practice.map(kind=>'math-studio/Students/'+id+'-'+kind+'.html'),
    'math-lessons/Students/'+label+'.html','math-lessons/Students/'+label+'-print.html'];
}
async function planWorksheets(editor,lessons){
  const browser=await require('playwright').chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({offline:true,serviceWorkers:'block',acceptDownloads:false});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    // about:blank, no file URL, no external requests or live browser profile.
    await page.route('**/*',route=>route.abort());
    await page.setContent(editor.toString('utf8'));
    const plans=await page.evaluate(lessons=>{
      const codes=new Set(sampleSets.map(s=>s.code));
      return lessons.map(({id,label,title,modelPair,expected})=>{
        const c=sheets.lessons.defaults(id);
        c.modelPair=modelPair;
        // Keep the first set small. The two missing-part models use a total of 13.
        if(id==='story'||id==='box')c.bounds=[[5,18],[2,12],[2,12]];
        else{c.level=0;c.bounds=sheets.lessons.limits(id,0);}
        const s=sheets.lessons.build(c);
        s.title=label+' · '+title;
        const plan=sheets.plan(sheets.restore(s));
        if(plan.model?.n!==expected||plan.s.modelPair.join()!==modelPair.join()||
           plan.s.items.map(row=>row[4].step).join()!=='together,together,turn,turn,exit'||
           plan.s.items.some(row=>row[4].id!==id)||codes.has(plan.code))throw Error('Check lesson '+id);
        codes.add(plan.code);
        return {id,label,code:plan.code,name:plan.title,setup:plan.s,
          digital:worksheetFiles.item(plan,'digital'),paper:worksheetFiles.item(plan,'print'),
          key:worksheetFiles.item(plan,'key')};
      });
    },lessons);
    assert.deepEqual(errors,[]);
    return plans;
  }finally{await browser.close();}
}
// The board examples and the five worksheet questions follow different
// sequences. Read the exact questions and answers from the native private key.
function worksheetOutline(key){
  const page=require('jsdom').JSDOM.fragment(key.toString());
  const titles=['1 Together','2 Together','3 Your turn','4 Your turn','5 Exit check'];
  const rows=[...page.querySelectorAll('.ws-item')].map((item,i)=>{
    const text=selector=>item.querySelector(selector)?.textContent.replace(/\s+/g,' ').trim();
    assert.equal(text('.ws-step'),titles[i],'Check worksheet order');
    const question=text('.ws-q'),answer=text('.ws-solution b'),explain=text('.ws-solution>span');
    assert(question&&answer&&explain,'Check the native worksheet key');
    return {stage:titles[i],question,answer,explain};
  });
  assert.equal(rows.length,titles.length);
  return rows;
}
async function buildLessons(studio){
  if(!studio)return null;
  const release=linkedRelease(studio.edition,studio.files);
  if(!release)return null;
  const start=studio.files.get('Start.html');
  const data=JSON.parse(start.toString().match(/<script>const data=(\[.*?\]);\s*const mixBank=/s)[1]);
  assert.deepEqual(data.map(x=>x.id),Object.keys(pairs));
  const catalog=[],teacher=[],requests=[],files=new Map(),sets=[];
  for(const [i,d] of data.entries()){
    const {id,title,model,goal,guide,solo,prior,retest}=d;
    const label='M'+String(i+1).padStart(2,'0');
    requests.push({id,label,title,expected:model.n,modelPair:pairs[id]});
    // Public data is deliberately limited to the lesson title and opening prompt.
    // Keep solutions, probes, monitoring notes and original setups out of it.
    catalog.push({id,title,label,question:model.q,prompt:model.steps[0].question});
    const answer=n=>String(n)+(id==='tenths'?'%':'');
    teacher.push({id,goal,prior,script:model.model.replace('1 tens','1 ten'),guide:guide.q,
      steps:guide.steps,solo:solo.q,check:answer(solo.n),later:retest.q,laterAnswer:answer(retest.n)});
    for(const name of publicFiles(id,i+1).slice(0,3)){
      assert(studio.files.get(name.slice('math-studio/'.length))?.length,'Missing '+name);
    }
  }
  const plans=await planWorksheets(studio.files.get('Worksheets.html'),requests);
  for(const {digital,paper,key,...set} of plans){
    const {label,setup}=set;
    assert.equal(setup.version,'alloflow-math-worksheet/'+release.version);
    sets.push(set);
    files.set('math-lessons/Students/'+label+'.html',digital);
    files.set('math-lessons/Students/'+label+'-print.html',paper);
    files.set('math-lessons/Teacher/'+label+'-key.html',key);
    files.set('math-lessons/Teacher/Worksheet-'+label+'.json',JSON.stringify(setup));
  }
  files.set('math-catalog.js','window.labMathLessons='+JSON.stringify(catalog)+';');
  const notes=teacher.map(d=>{
    const set=sets.find(s=>s.id===d.id);
    return {...d,setup:set.setup,worksheet:worksheetOutline(files.get('math-lessons/Teacher/'+set.label+'-key.html'))};
  });
  files.set('math-guidance.js','window.labMathGuidance='+JSON.stringify(notes)+';');
  return {files,sets,catalog};
}
module.exports={buildLessons,publicFiles,linkedRelease,worksheetOutline,ids:Object.keys(pairs)};
