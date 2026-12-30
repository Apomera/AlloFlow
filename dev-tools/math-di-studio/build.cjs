'use strict';
// Build in a new output directory. No Packets site files are modified.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8');
const coreLessons=require('./lessons.cjs');
const lessons=coreLessons.allLessons();
const probes=require('./probes.cjs');
const compilePaths=require('./paths.cjs');
const followup=require('./followup.cjs');
const {createHash}=require('node:crypto');
const w={};w.window=w;
new Function('window',read('../../word_sounds_take_home_loader.js')).call(w,w);
const loader=w.AlloWordSoundsTakeHome;
const check=require(path.join(root,'packet_check_builder.js'));
const practice=require(path.join(root,'packet_math_practice_builder.js'));
const verify=require(path.join(root,'packets_verify_core.js'));
const out=process.argv[2];
if(!out||fs.existsSync(out))throw Error('Provide a new output folder.');
const files=new Map(),seen=new Set();
const buildWorksheets=require('./build_worksheets.cjs');
const bilingualJson=JSON.stringify(buildWorksheets.bilingualPack()).replace(/</g,'\\u003c');
const studentPlayers=new Set(['student.js','pairs.js','story_player.js','mix_student.js','group_card.js','studio_check.js']);
const shell=read('shell.html');
const inline=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const sha256B64=text=>createHash('sha256').update(text).digest('base64');
function page(data,program,prelude='',extraReader=''){
 const text=inline(data);
 const scripts=['visual.js'];
 if(program==='example.js')scripts.push('evidence.js','progress.js');
 else if(program.startsWith('mix_'))scripts.push('mixed.js');
 else if(program.startsWith('story_'))scripts.push('story_view.js');
 else if(program==='group_teacher.js')scripts.push('evidence.js','mixed.js','mix_plan.js','story_record.js','group_engine.js','group_session.js','group_print.js');
 else if(program!=='group_card.js'&&program!=='studio_check.js')scripts.push('coaching.js','workbench.js');
 if(program==='teacher.js')scripts.push('evidence.js','records.js','planner.js','conference.js','reteach.js','progress.js','mixed.js','mix_plan.js','mix_teacher.js');
 if(program==='teacher.js')scripts.push('story_view.js','story_record.js','story_teacher.js');
 if(program!=='student.js'&&program!=='studio_check.js'&&!program.startsWith('story_'))scripts.push('pair_view.js');
 scripts.push(program);
 const css=(scripts.includes('mixed.js')?read('mixed.css')+'\n':'')+(scripts.includes('story_view.js')?read('stories.css')+'\n':'');
 const dataTags='<template id="studio-data">'+text+'</template>'+
  (studentPlayers.has(program)?'\n<template id="studio-bilingual">'+bilingualJson+'</template>':'');
 const appBody=('const data=JSON.parse(document.getElementById(\'studio-data\').content.textContent);\n'+prelude+scripts.map(read).join('\n')+'\n').replace(/\r\n?/g,'\n');
 assert.ok(!/<\/script/i.test(appBody),'Closing script tag in '+program);
 const hashes=[];
 let readerTag='';
 if(extraReader){
  const readerBody=(extraReader+'\n').replace(/\r\n?/g,'\n');
  hashes.push("'sha256-"+sha256B64(readerBody)+"'");
  readerTag='<script>'+readerBody+'</script>';
 }
 hashes.push("'sha256-"+sha256B64(appBody)+"'");
 return shell
  .replace('<!--CSP-SCRIPT-->',()=>hashes.join(' '))
  .replace('</style>',()=>css+(program.startsWith('group_')?read('groups.css'):'')+'</style>')
  .replace('<!--DATA-->',()=>dataTags)
  .replace('<!--READER-->',()=>readerTag)
  .replace('<!--APP-->',()=>'<script>'+appBody+'</script>');
}
function packet(l,name,form){
 const report=verify.verifyPacket(form.html);
 assert(report.ok&&report.result==='closed'&&report.script.verdict==='agree',name);
 const {id,version}=form.manifest.packet;
 assert(!seen.has(id),id);seen.add(id);
 files.set(l.id+'-'+name+'.html',form.html);
 return {id,version};
}
function checkPrerequisites(l,path=[]){
 assert(l&&!path.includes(l.id),'Unknown or circular prerequisite: '+path.join(' → '));
 for(const probe of l.probes)if(probe.skill)checkPrerequisites(lessons.find(x=>x.id===probe.skill),[...path,l.id]);
}
for(const l of lessons)Object.assign(l,probes(l.id));
for(const l of lessons){
 checkPrerequisites(l);
 assert(l.probes.length>=2&&l.probes.every(x=>x.ask&&x.expected&&x.repair));
 l.key=createHash('sha256').update(JSON.stringify(l)).digest('hex');
 assert(!l.prior||lessons.some(x=>x.id===l.prior));
 assert.equal(l.items.length,10);
 assert.equal(new Set(l.items.map(x=>x.q)).size,10);
 const taught=[l.model,l.guide,l.solo,l.retest];
 assert.equal(new Set([...taught,...l.items.slice(0,5)].map(x=>x.q)).size,9,l.id);
 for(const it of [...taught,...l.items]){
  assert.equal(it.steps.at(-1).answer,it.n,l.id+' last step answer');
  if(l.nonWhole)assert(it.steps.every(s=>s.answer!==undefined&&s.answer!==''),l.id);
  else assert(it.steps.every(s=>Number.isSafeInteger(s.answer)&&s.answer>=0),l.id);
 }
 const {id,title,model,guide,solo,retest}=l;
 files.set(l.id+'-learn.html',page({id,title,model,guide,solo,retest},'student.js'));
 // Preserve the original lesson key for earlier teacher files. Version practice separately.
 l.paths=compilePaths(l,lessons);
 l.pathKey=createHash('sha256').update(JSON.stringify(l.paths)).digest('hex');
 for(const path of l.paths){
  assert.equal(path.cards.length,5);
  assert.equal(new Set(path.cards.map(x=>x.q)).size,5);
  for(const c of path.cards){
   assert(c.q&&c.hint&&c.proof&&(c.n!==undefined&&c.n!==''),id+' path card');
   if(!l.nonWhole)assert(Number.isSafeInteger(c.n)&&c.n>=0,id+' path card whole');
   assert(!l.items.some(it=>it.q.replace('__','□')===c.q),id+' practice reused a check item');
  }
 }
 const paths=l.paths.map(({title,ask,model,cards})=>({title,ask,model,cards}));
 files.set(l.id+'-pairs.html',page({id,title,paths},'pairs.js'));
 l.follow=followup(l,lessons);
 l.followKey=createHash('sha256').update(JSON.stringify(l.follow)).digest('hex');
 for(const set of [l,l.follow])for(const [i,key] of ['check','review'].entries()){
  const slice=set.items.slice(5*i,5*i+5);
  const seriesLabel=set===l?'A':'B';
  const formName=key+(set===l?'':'-b');
  const title='Math '+key+(set===l?'':' B')+' · '+l.strand;
  if(slice.some(x=>x.checkSpec&&x.checkSpec.studioCheck)){
   const packetId='math-studio-'+l.id+'-'+formName;
   assert(!seen.has(packetId),packetId);seen.add(packetId);
   files.set(l.id+'-'+formName+'.html',page({
    title:l.title+' · '+title,skillId:l.id,form:key,formSet:seriesLabel,kind:l.id,
    packetId,packetVersion:1,items:slice.map(x=>x.q)
   },'studio_check.js'));
   set[key]={id:packetId,version:1};
  }else if(slice.some(x=>x.checkSpec&&x.checkSpec.allowRemainders)){
   const problems=slice.map(x=>({a:x.checkSpec.a,b:x.checkSpec.b,op:'÷'}));
   const lesson=check.lessonFromMathProblems({title,problems,allowRemainders:true,practice:false,allowSkip:true,timeLimitS:null});
   assert.equal(lesson.blocks[0].items.length,5);
   const form=check.buildCheckPacket({loader,lesson});
   set[key]=packet(l,formName,form);
  }else{
   const problems=slice.map(x=>({display:x.checkSpec?x.checkSpec.display:x.q,answer:x.n}));
   const lesson=check.lessonFromMathProblems({title,problems,practice:false,allowSkip:true,timeLimitS:null});
   assert.equal(lesson.blocks[0].items.length,5);
   const form=check.buildCheckPacket({loader,lesson});
   // Compare the actual student display (including adapter substitutions) with the paper form.
   const embedded=JSON.parse(form.html.match(/var lesson=(.*);\nvar labels=/)[1]);
   assert.deepEqual(embedded.blocks[0].items.map(x=>x.shown||x.display),problems.map(x=>x.display),l.id+' '+key);
   set[key]=packet(l,formName,form);
  }
 }
 if(['parts','teen','bridge','back','trade','groups','share','line','columns','unbundle'].includes(l.id)){
  const facts=[model,guide,solo].map(c=>c.q.replace('−','-').replace('×','x').replace('÷','/')).join(',');
  const lesson=practice.lessonFromMathPractice({loader,mode:'ccc',title:title+' · Recall',facts});
  packet(l,'recall',practice.buildMathPracticePacket({loader,lesson}));l.recall=true;
 }
}
const reader=read('../../packets_results_reader.js').replace(/<\/script/gi,'<\\/script');
const board=lessons.map(({id,title,prior,model,guide,solo,story,answer,paths,follow})=>({
 id,title,model,guide,solo,story,answer,
 follow:{solo:follow.solo,story:follow.story,answer:follow.answer},
 paths:paths.map(({model,cards})=>({model,cards})),
 warm:lessons.find(l=>l.id===prior)?.solo||{q:'Count five objects. Add one more. How many?',n:6}
}));
files.set('Board.html',page(board,'board.js'));
files.set('Example.html',page(lessons.find(l=>l.id==='bridge'),'example.js'));
buildWorksheets(files,coreLessons);
const mixBank=require('./mix_bank.cjs')(lessons);
files.set('MixBoard.html',page(mixBank.skills,'mix_board.js'));
const mix=require('./mixed.js');
const sample=mix.deck(mixBank.skills,mix.sample()).map(t=>t.card);
files.set('Mixed-practice.html',page(sample,'mix_student.js'));
// Only the blank student shell is embedded, never a copy of the open teacher page.
const template=page(null,'mix_student.js');
assert.equal(template.split('<template id="studio-data">null</template>').length,2);
const storyBank=require('./story_bank.cjs')(lessons);
const groupBank=require('./group_bank.cjs')(lessons);
// Load the record validators on the private guide only. The projector and
// standalone exit files need neither a student record nor any check keys.
const storyIndex={key:storyBank.key,packs:Object.fromEntries(Object.keys(storyBank.packs).map(id=>[id,true]))};
files.set('Groups.html',page(lessons,'group_teacher.js','const groupBank='+inline(groupBank)+',mixBank='+inline(mixBank)+',storyIndex='+inline(storyIndex)+';\n'));
for(const l of lessons)files.set(l.id+'-exit.html',page({title:l.title,cards:groupBank[l.id].cards},'group_card.js'));
files.set('StoryBoard.html',page(storyBank.packs,'story_board.js'));
for(const pack of Object.values(storyBank.packs))files.set(pack.id+'-stories.html',page(pack,'story_player.js'));
const prelude='const mixBank='+inline(mixBank)+',mixBlank='+inline(template)+',storyBank='+inline(storyBank)+';\n';
files.set('Start.html',page(lessons,'teacher.js',prelude,reader));
files.set('Read-me.txt',read('README.md').split('## Developer notes')[0].trimEnd()+'\n');
// Verify strict CSP parity on every generated Studio HTML file.
for(const [file,html] of files){
 if(!file.endsWith('.html'))continue;
 assert.ok(!/script-src[^;]*'unsafe-inline'/i.test(html),'unsafe-inline script-src in '+file);
}
fs.mkdirSync(path.join(out,'Students'),{recursive:true});
for(const [file,html] of files)fs.writeFileSync(path.join(out,file.includes('-')&&file.endsWith('.html')?'Students':'',file),html,{flag:'wx'});
console.log(lessons.length+' lessons, '+seen.size+' verified native files, '+files.size+' total files');

