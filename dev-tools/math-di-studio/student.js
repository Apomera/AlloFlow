let stage=0,index=0,level=0,feedback='';
let viewedCounts=false;
function countSupport(){viewedCounts=true}
const attempts=[];
document.title=data.title+' · Guided practice';
el('foot').textContent='Practice only • Nothing is submitted. You may point, write or tell a partner. A partner can enter your answer.';
const labels=['Watch','Work together','Try it','Finish','Short review','Another try'];
const order=[0,1,2,4,5,3];
function next(s){
 stage=s;index=0;level=0;feedback='';workspace=null;viewedCounts=false;
 render();focusTitle();
}
function active(){return [data.model,data.guide,data.solo,data.retest,null,data.retest][stage]}
function render(){
 el('live').textContent='';
 const item=active();
 setSafeDom(el('top'),'<small>Math practice</small><h1>'+data.title+'</h1><div class="trail">'+
  order.map(i=>'<span '+(stage===i?'class="now" aria-current="step"':'')+'>'+labels[i]+'</span>').join('')+'</div>');
 let body='',visual=item?equation(item.q):'';
 if(stage===0){
  visual+=workedPicture(item);
  body='<blockquote>'+item.model+'</blockquote>'+button('Work together','next(1)',true);
 }else if(stage===3){
  const summary=attempts.map(x=>'<li>'+x.label+' · '+['First try','After a hint','After a visual prompt','After a model'][x.level]+(x.viewedCounts?' · Counts shown':'')+'</li>').join('');
  body='<p>Explain one move to a partner. Which part helped you solve it?</p><ul>'+summary+'</ul>'+
   '<p class="muted">Show this list to your teacher before closing. This is practice only.</p>'+
   button('Practice again','attempts.length=0;next(0)');
  visual='<small>Last example</small>'+visual+'<p>'+item.model+'</p>';
 }else{
  if(stage===4)visual='<div class="pic" role="img" aria-label="Three groups of dots. Two, one and two."><div class="pool"><i class="dot"></i><i class="dot"></i></div><div class="pool"><i class="dot"></i></div><div class="pool"><i class="dot"></i><i class="dot"></i></div></div>';
  else if(stage===1||level)visual+=level===3?workedPicture(item):workbench(data.id,item);
  const prompt=stage===1?item.steps[index].question:stage===4?'How many dots are there in all?':'What is the answer?';
  body=(stage===1?'<small>Step '+(index+1)+' of '+item.steps.length+'</small>':'')+
   '<p class="task" id="task">'+prompt+'</p><div role="status" id="feedback">'+feedback+'</div>'+
   '<label for="answer">Type a whole number</label>'+
   row('<input id="answer" inputmode="numeric" autocomplete="off" maxlength="4" aria-describedby="task feedback" style="width:105px">',button('Check','respond()',true),
    level<3?button(['Give me a hint','Help me start','Show the model'][level],'support()'):button('Ask a partner','partner()'));
 }
 setSafeDom(el('view'),'<div class="grid"><article>'+visual+'</article><aside><h2 tabindex="-1">'+labels[stage]+'</h2>'+body+'</aside></div>');
 if(el('answer'))el('answer').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();respond()}};
}
function partner(){
 setSafeDom(el('feedback'),'<div class="note">Ask a partner to read the question slowly. Point to your answer or show it with objects. Your partner can type it for you.</div>'+feedback);
 el('answer').focus();
}
function support(value){
 if(!el('answer'))return;
 const item=active(),step=item?.steps[index];
 level=Math.min(3,level+1);
 let hint;
 if(stage===4)hint=['','Count each dot once.','Join two dots, one dot and two more dots.','Two plus one plus two is five.'][level];
 else if(level===1)hint=stage===1?step.repair:cue(data.id,item,value);
 else if(level===2)hint=stage===1?
  'Point to the part you are counting. '+item.steps.slice(0,index).map(s=>s.question+' '+s.answer+'.').join(' ')+' '+step.question:
  item.steps.slice(0,-1).map(s=>s.question).join(' ');
 else hint=stage===1?step.repair+' This step gives '+step.answer+'.':item.model;
 feedback='<div class="note"><b>'+['','Hint','Work it out','Model'][level]+'</b> · '+hint+' Try again.</div>';
 render();el('answer').focus();
}
function respond(){
 const field=el('answer');if(!field)return;
 const raw=field.value.trim();
 if(!/^\d+$/.test(raw)){el('live').textContent='Enter a number, including zero.';field.focus();return}
 const item=active();
 const n=stage===4?5:stage===1?item.steps[index].answer:item.n;
 if(Number(raw)!==n){support(Number(raw));return}
 attempts.push({label:stage===1?'Guided step '+(index+1):stage===4?'Dot count':item.q,level,viewedCounts});
 viewedCounts=false;
 if(stage===1&&++index<item.steps.length){
  level=0;feedback='';render();el('answer').focus();
 }else next(order[order.indexOf(stage)+1]);
 el('live').textContent='That’s right. '+n+'.';
}
render();
