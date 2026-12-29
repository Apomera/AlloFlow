// This page is built with teaching examples only. Never load the teacher record or the check keys.
document.body.className='board';
document.title='Class board · AlloFlow Math';
const [targetSkill,targetSet,targetSlide,displayMode]=location.hash.slice(1).split('/');
const start=data.findIndex(l=>l.id===targetSkill);
let lesson=start<0?0:start,slide=0,presented;
let setNumber=start<0?0:targetSet==='b'?3:['1','2'].includes(targetSet)?Number(targetSet):0;
function chooseSequence(i){
 setNumber=i;workspace=null;drawSlide(0);
}
function practiceSlides(l){
 const path=l.paths[setNumber-1];
 return path.cards.map((item,i)=>({
  label:pairSteps[i],item,paired:true,model:i===0,answer:i===0?path.model:item.contrast||'Answer · '+item.n,
  prompt:['Watch the first example.','What changed?','Show how you know.','Try a familiar method.','What do the quantities mean?'][i],
  anchor:i===1?'<small>First example</small><h2>'+path.cards[0].q+'</h2><strong>'+path.cards[0].proof+'</strong>':''
 }));
}
const slides=l=>setNumber===1||setNumber===2?practiceSlides(l):lessonSlides(setNumber===3?{...l,...l.follow}:l);
const lessonSlides=l=>[
 {label:'Watch',item:l.model,prompt:'Follow the moves. What changes? What stays the same?',answer:l.model.model,model:true},
 ...l.guide.steps.map((s,i)=>({label:'Together · '+(i+1),item:l.guide,prompt:s.question,answer:String(s.answer),guided:true,repair:s.repair})),
 {label:'Warm-up',item:l.warm,prompt:'Show a method you know.',answer:String(l.warm.n)},
 {label:'Your turn',item:l.solo,prompt:'Solve it, then show how you know.',answer:l.solo.model},
 {label:'Apply',item:{q:l.story},prompt:'What do the numbers mean? Explain your answer.',answer:String(l.answer)}
];
function drawSlide(n,single=false){
 const l=data[lesson],list=slides(l),s=list[n];
 if(!s)return;
 if(single&&s.paired&&!s.model){
  s.label='Try again';s.prompt='Solve it again. Show how you know.';s.anchor='';
 }
 presented=s;
 if(!s.guided||!list[slide]?.guided||n<=slide)workspace=null;
 slide=n;
 setSafeDom(el('actions'),button('Blank screen','bd-pause'));
 setSafeDom(el('top'),'<div class="tools"><div><small>Class board · '+(n+1)+' of '+list.length+'</small>'+
  '<h1 id="phase" tabindex="-1">'+s.label+'</h1></div><div class="sequence" role="group" aria-label="Choose a sequence">'+
  [0,3,1,2].map(i=>'<button type="button" aria-pressed="'+(i===setNumber)+'" data-act="bd-seq" data-arg="'+i+'">'+['Lesson A','Set 1','Set 2','Lesson B'][i]+'</button>').join('')+
  '</div><select aria-label="Choose a lesson" data-chg="bd-lesson">'+
  data.map((x,i)=>'<option value="'+i+'" '+(i===lesson?'selected':'')+'>'+(s.paired&&(n>=2||single)&&i===lesson?'Skill '+(i+1):x.title)+'</option>').join('')+'</select></div>');
 const material=s.paired?s.anchor:s.model?workedPicture(s.item):s.guided?workbench(l.id,s.item):'';
 setSafeDom(el('view'),'<article class="board-surface'+(material?' with-model':'')+(s.paired?' paired-board':'')+'">'+
  '<div class="board-question'+(s.item.q.length>16?' word-question':'')+'">'+equation(s.item.q)+'<h2>'+s.prompt+'</h2></div>'+
  (material||s.paired?'<div class="board-model">'+material+'</div>':'')+
  '<div class="board-feedback">'+
  '<div class="response" id="signal" role="status">'+(s.model?'Watch the model':'Think quietly')+'</div>'+
  '<div id="board-answer" role="status"></div></div></article>'+
  '<div class="row board-tools">'+(n?button('Back','bd-slide',false,slide-1):'')+
  (s.model?'':button('Signal to respond','bd-signal',true))+
  '<button type="button" id="reveal" aria-expanded="false" aria-controls="board-answer" data-act="bd-toggle">Show '+(s.model?'model':'answer')+'</button>'+
  (s.paired&&!s.model?button('Try again','bd-slide',false,slide+'|1'):'')+
  (n+1<list.length?button('Next','bd-slide',s.model,slide+1):button('Start again','bd-slide',false,0))+'</div>');
 el('foot').textContent='Use words, writing, objects, pointing or AAC. Take the time you need. · Use ← or → to change slides and Esc to blank or resume.';
 el('phase').focus();
}
function signalGroup(){
 if(el('reveal').getAttribute('aria-expanded')==='true')toggleAnswer();
 const signal=el('signal');
 signal.classList.toggle('show');
 signal.textContent=signal.classList.contains('show')?'Show your response':'Think quietly';
}
function toggleAnswer(){
 const s=presented,control=el('reveal');
 const open=control.getAttribute('aria-expanded')!=='true';
 control.setAttribute('aria-expanded',String(open));
 control.textContent=(open?'Hide ':'Show ')+(s.model?'model':'answer');
 el('signal').hidden=open;
 el('signal').classList.remove('show');
 el('signal').textContent=s.model?'Watch the model':'Think quietly';
 if(s.paired){
  const material=open?pairProof(s.item):s.anchor;
  setSafeDom(document.querySelector('.board-model'),material);
  document.querySelector('.board-surface').classList.toggle('with-model',Boolean(material));
 }
 setSafeDom(el('board-answer'),open?'<b>'+s.answer+'</b>'+(s.repair?'<p>'+s.repair+'</p>':''):'');
}
function pauseBoard(){
 const paused=document.querySelector('main').hidden=!document.querySelector('main').hidden;
 el('actions').querySelector('button').textContent=paused?'Resume board':'Blank screen';
}
registerActions({
 'bd-pause':()=>pauseBoard(),
 'bd-seq':(_,arg)=>chooseSequence(Number(arg)),
 'bd-lesson':node=>{lesson=Number(node.value);workspace=null;drawSlide(0)},
 'bd-slide':(_,arg)=>{const [n,s]=String(arg||'0').split('|');drawSlide(Number(n),s==='1')},
 'bd-signal':()=>signalGroup(),
 'bd-toggle':()=>toggleAnswer()
});
window.addEventListener('keydown',e=>{
 if(e.repeat||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.target.tagName==='SELECT')return;
 if(e.key==='Escape'){pauseBoard();return}
 if(document.querySelector('main').hidden)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();
  drawSlide(slide+(e.key==='ArrowRight'?1:-1));
 }
});
drawSlide(setNumber&&/^[0-4]$/.test(targetSlide)?Number(targetSlide):0,displayMode==='single');
