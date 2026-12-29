document.title=data.title+' · Paired practice';
document.body.className='pairs';
el('foot').textContent='Practice only · Nothing is submitted. You can point, write or use speech or AAC. A partner may enter your answer.';
let pathIndex=0,step=0,help='',ratings=[];
function pairMenu(){
 StudioAudio.stop();
 StudioBilingual.mount();
 el('live').textContent='';
 setSafeDom(el('top'),'<small>Paired practice</small><h1>'+data.title+'</h1>');
 setSafeDom(el('view'),'<section><h2 tabindex="-1">Choose a focus</h2><p>Watch the first example. Look for what changes in the next one. You can ask for help at any time.</p><div class="grid">'+
  data.paths.map((path,i)=>'<button type="button" class="focus-choice" data-act="pr-begin" data-arg="'+i+'"><small>Set '+(i+1)+'</small><b>'+path.title+'</b><br>'+path.ask+'</button>').join('')+
  '</div></section>');
 focusTitle();
}
function beginPair(i){
 pathIndex=i;step=0;help='';ratings=[];showPair();
}
function showPair(){
 StudioAudio.stop();
 StudioBilingual.mount();
 const path=data.paths[pathIndex],c=path.cards[step];
 el('live').textContent='';
 const fade=step>=2&&step<=4||help==='retry';
 document.title=fade?'Paired practice':data.title+' · Paired practice';
 setSafeDom(el('top'),'<h1>'+(fade?['','Try again','Your turn','Short review','A new story'][step]:data.title)+'</h1>'+
  pairProgress(fade?{title:'Set '+(pathIndex+1)}:path,step));
 if(step===5){
  setSafeDom(el('view'),'<section><h2 tabindex="-1">What changed between the first two examples?</h2>'+
   '<p>Explain one step to a partner. Use objects, a drawing or words. This list is for practice only.</p>'+
   '<details><summary>Compare the pair again</summary><div class="grid">'+pairProblem(path,0,true,false,true)+pairProblem(path,1,true,false,true)+'</div><p class="note">'+path.cards[1].contrast+'</p></details>'+
   pairSummary(path,ratings)+
   row(button('Try the other set','pr-begin',true,1-pathIndex),button('Choose a focus','pr-menu'))+'</section>');
  focusTitle();return;
 }
 let body;
 if(!step){
  body='<div class="studio-audio-bar">'+StudioAudio.button('question,pair-model-say','Listen')+'</div>'+
   '<small>Watch</small><blockquote id="pair-model-say">'+path.model+'</blockquote><p>Build or draw this example. Tell a partner what the numbers mean.</p>'+
   row(button('Compare examples','pr-step',true,1),button('Change focus','pr-menu'));
 }else if(help==='model'){
  body='<div class="studio-audio-bar">'+StudioAudio.button('question,pair-work-say','Listen')+'</div>'+
   '<small>Work it out</small><p id="pair-work-say">'+(c.contrast||(step===3?c.hint:path.model))+'</p><p>Point to each part. Say or show how the parts fit together. Then try again with the picture hidden.</p>'+
    row(button('Try it again','pr-help',true,'retry'),button('Leave unanswered','pr-finish',false,'skip'));
 }else{
  const hint=help==='hint'?'<p class="note" id="hint">'+c.hint+'</p>':'';
  body='<div class="studio-audio-bar">'+StudioAudio.button('question'+(hint?',hint':''),'Listen')+'</div>'+
   '<small>'+(step===1?'What changed?':step===3?'An earlier skill':'Show your thinking')+'</small>'+hint+
   '<label for="pair-answer">Enter your answer</label>'+
   row('<input id="pair-answer" autocomplete="off" maxlength="10" inputmode="decimal" aria-describedby="question live'+(hint?' hint':'')+'">',button('Check','pr-try',true))+
   StudioPad.html('pair-answer')+
   '<div class="gap">'+row(help?button('Show the model','pr-help',false,'model'):button('Give me a hint','pr-help',false,'hint'),
     button('Leave unanswered','pr-finish',false,'skip'))+'</div>';
 }
 setSafeDom(el('view'),'<div class="grid pair-grid">'+pairProblem(path,step,!step||help==='model',help==='retry')+'<aside>'+body+'</aside></div>');
 if(el('pair-answer')){
  el('pair-answer').onkeydown=e=>{if(e.key==='Enter'&&!e.repeat){e.preventDefault();tryCard()}};
  el('pair-answer').focus();
 }else focusTitle();
}
function tryCard(){
 const value=el('pair-answer').value.trim();
 if(!parseMathAnswer(value)){el('live').textContent='Enter a number (whole number, decimal, negative, or fraction).';el('pair-answer').focus();return}
 if(!answersMatch(value,data.paths[pathIndex].cards[step].n)){
  help=help?'model':'hint';showPair();
  el('live').textContent=help==='hint'?'Try again with the question in the hint.':'Look at the worked example, then try the whole problem again.';
  return;
 }
 finishCard(help==='retry'?'after':help==='hint'?'hint':'alone');
}
function finishCard(outcome){
 ratings.push(outcome);
 step++;help='';showPair();
 el('live').textContent=outcome==='skip'?'Left unanswered.':'That’s right.';
}
registerActions({
 'pr-begin':(_,arg)=>beginPair(Number(arg)),
 'pr-menu':()=>pairMenu(),
 'pr-step':(_,arg)=>{step=Number(arg);showPair()},
 'pr-help':(_,arg)=>{help=arg;showPair()},
 'pr-try':()=>tryCard(),
 'pr-finish':(_,arg)=>finishCard(arg)
});
if(location.hash==='#1'||location.hash==='#2')beginPair(Number(location.hash.slice(1))-1);
else pairMenu();
