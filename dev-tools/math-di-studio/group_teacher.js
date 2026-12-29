document.body.className='teacher groups';
document.title='Small group · AlloFlow Math';
const ev=MathEvidence,groups=createGroupEngine(data,groupBank,ev);
const mixed=createMixPlanner(mixBank,MathMix,ev),stories=createStoryRecords(storyIndex,ev);
const letters='ABCDEF';
const lesson=id=>data.find(l=>l.id===id);
const hashParts=String(location.hash||'').replace(/^#/,'').split('&').filter(Boolean);
let hashSkill='',hashLearners=[];
for(const part of hashParts){
 const eq=part.indexOf('=');
 if(eq<0){if(!hashSkill)hashSkill=decodeURIComponent(part);}
 else{
  const k=part.slice(0,eq).toLowerCase(),v=decodeURIComponent(part.slice(eq+1));
  if((k==='skill'||k==='id')&&!hashSkill)hashSkill=v;
  else if(k==='learners'||k==='students'){
   hashLearners=v.split(',').map(s=>s.replace(/[<>&"'`]/g,'').trim().slice(0,32)).filter(Boolean).slice(0,6);
  }
 }
}
if(hashLearners.length&&typeof history!=='undefined'&&typeof history.replaceState==='function'){
 try{history.replaceState(null,'',location.pathname+location.search+(hashSkill?'#'+encodeURIComponent(hashSkill):''));}catch(_){}
}
const seatName=i=>'Seat '+letters[i]+(hashLearners[i]?' ('+hashLearners[i]+')':''),slipName=(s,i)=>letters[groups.slip(s,i)];
const opening=lesson(hashSkill)||lesson('bridge');
const openLink=(href,label,primary=false)=>'<a class="link'+(primary?' main':'')+'" href="'+href+'" target="_blank" rel="noopener">'+label+' ↗</a>';
const title2=text=>'<h2 tabindex="-1">'+text+'</h2>';
const fileInput=(id,chg,arg='')=>'<input hidden id="'+id+'" type="file" accept=".json" data-chg="'+chg+'"'+(arg!==''?' data-arg="'+arg+'"':'')+'>';
const fileButton=(id,label)=>button(label,'gt-file',false,id);
const choices=(items,current)=>items.map(([id,label])=>'<option value="'+id+'" '+(id===current?'selected':'')+'>'+label+'</option>').join('');
let skill=opening,focusPath=0,records=Array(Math.max(3,Math.min(6,hashLearners.length||3))).fill(null),offset=0,demo=false,session=null,stamp=0;
function say(text){
 el('live').textContent=text;
 if(text)el('live').scrollIntoView({block:'nearest'});
}
function header(){
 setSafeDom(el('actions'),row(
  session?button('Save group','gt-save'):fileButton('resumeGroup','Resume group'),
  session?button('New group','gt-new'):button(demo?'Leave sample':'Try a sample group',demo?'gt-new':'gt-sample'),
  openLink('Start.html','Studio'),
  !session?fileInput('resumeGroup','gt-load-group'):''));
 el('foot').textContent='Private teacher copy · Keep this tab off the projector. Group practice leaves check scores unchanged. Only downloaded files survive a reload. Files are unencrypted.';
}
function signal(record){
 const result=record.signals[data.indexOf(skill)];
 if(typeof result==='number')return 'Ask about set '+(result+1)+' · '+skill.paths[result].title;
 return {access:'Check response access first',prior:'Check the earlier skill first',resume:'Finish individual reteaching',observe:'Observe a fresh example',none:'No current pattern to group'}[result];
}
function recordPanel(open){
 const matches=groups.shared(records);
 const rows=records.map((r,i)=>'<div class="g-seat">'+badge(i)+'<div><b>'+seatName(i)+'</b><div class="muted">'+
  (r?signal(r):'No record needed')+'</div></div>'+(demo?'':r?button('Remove '+letters[i],'gt-forget',false,i):
  fileButton('seat'+i,'Load '+letters[i])+fileInput('seat'+i,'gt-load-seat',String(i)))+'</div>').join('');
 return '<details class="g-records" '+(open?'open':'')+'><summary>'+(demo?'Fictional records':'Compare individual records · Optional')+'</summary>'+
  '<p>Use one Studio teacher JSON per person. Confirm that they are different students. Only temporary suggestions and duplicate checks stay in memory until the lesson starts.</p>'+
  '<div class="g-register">'+rows+'</div>'+
  (matches.length?'<h3>Possible shared focus</h3>'+row(...matches.map(m=>button(
   m.seats.map(i=>letters[i]).join(' + ')+' · '+lesson(m.id).title+' · '+lesson(m.id).paths[m.path].title,
   'gt-focus',false,m.id+'|'+m.path))):
   '<p class="muted">No shared pattern yet. You can still choose either set.</p>')+
  '<p class="muted">A suggestion needs at least two records. In each selected series, two or more responses on checks below 4 of 5 must fit one pattern with no competing match on those forms. Ask how each learner thought before deciding. No one is assigned automatically.</p></details>';
}
function assignments(){return records.map((_,i)=>'<span>'+letters[i]+' → '+letters[(offset+i)%6]+'</span>').join('')}
function setup(open=false,target=''){
 stamp++;say('');header();
 const path=skill.paths[focusPath];
 setSafeDom(el('top'),'<small>Private teacher guide · 2–6 learners</small><h1>Teach a small group</h1>'+
  '<p>Teach one move together. Listen to each learner privately, then return to the skill with a different problem for everyone.</p>');
 const select=(id,label,options,chg)=>'<div><label for="'+id+'">'+label+'</label><select id="'+id+'" data-chg="'+chg+'">'+options+'</select></div>';
 const readiness=skill.probes.map(p=>'<li>'+p.ask+'<br><span class="muted">Look for '+p.expected+'</span></li>').join('');
 setSafeDom(el('view'),(demo?'<div class="note"><b>Fictional group</b> · '+(skill.id==='bridge'?'A and B may stop at ten. Check how C is answering before you offer a math clue. Try the first set.':'Choose Make ten to add to see the example pattern.')+'</div>':'')+
  '<div class="g-grid"><section>'+title2('Choose the teaching focus')+
  '<div class="g-picks">'+select('g-skill','Skill',choices(data.map(l=>[l.id,l.title]),skill.id),'gt-skill')+
  (demo?'<div><label>Seats</label>3 students</div>':select('g-size','Seats',choices([2,3,4,5,6].map(n=>[n,n+' students']),records.length),'gt-size'))+'</div>'+
  '<div class="g-focus" role="group" aria-label="Choose a teaching set">'+skill.paths.map((p,i)=>
   '<button type="button" id="set'+i+'" aria-pressed="'+(i===focusPath)+'" data-act="gt-focus" data-arg="'+skill.id+'|'+i+'|set'+i+'"><span>Set '+(i+1)+'</span><b>'+p.title+'</b>'+p.ask+'</button>').join('')+'</div>'+
  '<details><summary>Check readiness before grouping</summary><p>Ask privately. Use familiar response tools. Pause for an earlier skill if needed.</p><ol>'+readiness+'</ol></details>'+
  recordPanel(open)+'<div class="g-assign"><div class="tools"><strong>Seat → exit slip</strong>'+button('Rotate slips','gt-rotate')+'</div>'+
  '<div id="g-map" role="status">'+assignments()+'</div><p class="muted">Use letters only. Give out slips face down. Keep your seating key private.</p></div></section>'+
  '<aside class="g-preview"><small>Lesson preview · Set '+(focusPath+1)+'</small><h2>'+path.title+'</h2><p>'+path.model+'</p>'+
  '<div class="g-sample"><small>First model</small>'+path.cards[0].q+'<b>'+path.cards[0].proof+'</b></div>'+
  button(demo?'Start sample lesson':'Start group lesson','gt-start',true)+
  '<div class="row pair-tools">'+button('Print guide','gt-print',false,'0')+button('Print exit slips','gt-print',false,'1')+'</div></aside></div>');
 setSafeDom(el('paper'),groupGuide(draft()));
 if(target)el(target)?.focus();
}
function recordsOpen(){return document.querySelector('.g-records')?.open}
function pickFocus(id,path,target){
 skill=lesson(id);focusPath=path;setup(recordsOpen(),target||'set'+path);
}
function resizeGroup(n){
 if(records.slice(n).some(Boolean)&&!confirm('Remove the extra seats and forget their suggestions?')){el('g-size').value=records.length;return}
 records=Array.from({length:n},(_,i)=>records[i]||null);
 setup(recordsOpen(),'g-size');
}
function rotateSlips(){
 offset=(offset+1)%6;
 setSafeDom(el('g-map'),assignments());
 setSafeDom(el('paper'),groupGuide(draft()));
}
function forget(i){records[i]=null;setup(true);say(seatName(i)+' cleared.')}
function replaceSetup(){
 return !(records.some(Boolean)&&!demo)||confirm('Clear the current suggestions and replace this group? The original files stay unchanged.');
}
async function readFile(input,limit,accept){
 const file=input.files[0];input.value='';
 if(!file)return;
 const current=++stamp;
 try{
  if(file.size>limit)throw Error();
  const raw=JSON.parse(await file.text());
  if(current===stamp)accept(raw);
 }catch{
  if(current===stamp)say('Could not open that file. '+(input.id==='resumeGroup'?'Choose a saved group session.':'Choose an individual Studio teacher record from Editions 3 through 44.')+' The current group is unchanged.');
 }
}
function loadSeat(input,i){
 return readFile(input,524288,raw=>{
  const record=ev.restore(data,raw,mixed.restore,stories.restore);
  let summary;
  try{summary=groups.summarize(record,records)}
  catch{say('That record or learner is already at another seat. Choose a different record.');return}
  records[i]=summary;setup(true);say(seatName(i)+' loaded. Review the suggestions for this skill.');
 });
}
function sampleGroup(){
 if(!replaceSetup())return;
 demo=true;skill=lesson('bridge');focusPath=0;offset=0;
 records=[[10,10,10,12,11],[10,10,14,16,11],[null,10,12,12,11]].map((numbers,i)=>{
  const progress=data.map(ev.fresh),p=progress[data.indexOf(skill)];
  if(i===1)ev.changeSeries(p,'B');
  ev.add(p,ev.decodeAttempt(ev.lessonFor(skill,p),['check','paper',ev.day(),'',numbers,0]));
  return groups.summarize({profile:{series:'sample'+i,match:''},progress},[]);
 });
 setup(true);focusTitle();
}
function draft(){return groups.start(skill.id,focusPath,records.length,offset,demo)}
function startGroup(s=draft()){
 stamp++;session=s;records=[];skill=lesson(s.id);focusPath=s.path;offset=s.offset;demo=s.demo;
 drawGroup();
}
function newGroup(){
 if(session&&!confirm('Leave this group? Save a group file first to keep observations.'))return;
 const size=session?.seats||3;
 offset=session?(session.offset+1)%6:0;
 demo=false;session=null;records=Array(size).fill(null);setup();focusTitle();
}
function loadGroup(input){
 return readFile(input,8192,raw=>{
  const s=groups.restore(raw);
  if(replaceSetup())startGroup(s);
 });
}
function saveGroup(){
 const clean=groups.restore(session);
 const url=URL.createObjectURL(new Blob([JSON.stringify(clean)],{type:'application/json'}));
 const a=document.createElement('a');
 a.download='Math-group-'+(clean.demo?'sample-':'')+clean.id+'-'+clean.date+'.json';
 a.href=url;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
 say('Keep this unencrypted file private. Use Resume group in this guide to continue on another day.');
}
registerActions({
 'gt-file':(_,arg)=>el(arg)?.click(),
 'gt-save':()=>saveGroup(),
 'gt-new':()=>newGroup(),
 'gt-sample':()=>sampleGroup(),
 'gt-load-group':node=>loadGroup(node),
 'gt-load-seat':(node,arg)=>loadSeat(node,Number(arg)),
 'gt-forget':(_,arg)=>forget(Number(arg)),
 'gt-focus':(_,arg)=>{const [id,p,t]=String(arg||'').split('|');pickFocus(id,Number(p),t||undefined)},
 'gt-skill':node=>pickFocus(node.value,0,'g-skill'),
 'gt-size':node=>resizeGroup(+node.value),
 'gt-rotate':()=>rotateSlips(),
 'gt-start':()=>startGroup(),
 'gt-print':(_,arg)=>printGroup(arg==='1')
});
setup();
