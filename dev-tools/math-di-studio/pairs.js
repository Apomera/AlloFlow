document.title=data.title+' · Paired practice';
document.body.className='pairs';
el('foot').textContent='Practice only · Nothing is submitted. You can point, write or use speech or AAC. A partner may enter your answer.';
let pathIndex=0,step=0,help='',ratings=[];
function pairMenu(){
 el('live').textContent='';
 setSafeDom(el('top'),'<small>Paired practice</small><h1>'+data.title+'</h1>');
 setSafeDom(el('view'),'<section><h2 tabindex="-1">Choose a focus</h2><p>Watch the first example. Look for what changes in the next one. You can ask for help at any time.</p><div class="grid">'+
  data.paths.map((path,i)=>'<button class="focus-choice" onclick="beginPair('+i+')"><small>Set '+(i+1)+'</small><b>'+path.title+'</b><br>'+path.ask+'</button>').join('')+
  '</div></section>');
 focusTitle();
}
function beginPair(i){
 pathIndex=i;step=0;help='';ratings=[];showPair();
}
function showPair(){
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
   row(button('Try the other set','beginPair(1-pathIndex)',true),button('Choose a focus','pairMenu()'))+'</section>');
  focusTitle();return;
 }
 let body;
 if(!step){
  body='<small>Watch</small><blockquote>'+path.model+'</blockquote><p>Build or draw this example. Tell a partner what the numbers mean.</p>'+
   row(button('Compare examples','step=1;showPair()',true),button('Change focus','pairMenu()'));
 }else if(help==='model'){
  body='<small>Work it out</small><p>'+(c.contrast||(step===3?c.hint:path.model))+'</p><p>Point to each part. Say or show how the parts fit together. Then try again with the picture hidden.</p>'+
    row(button('Try it again',"help='retry';showPair()",true),button('Leave unanswered',"finishCard('skip')"));
 }else{
  const hint=help==='hint'?'<p class="note" id="hint">'+c.hint+'</p>':'';
  body='<small>'+(step===1?'What changed?':step===3?'An earlier skill':'Show your thinking')+'</small>'+hint+
   '<label for="pair-answer">Enter a whole number</label>'+
   row('<input id="pair-answer" autocomplete="off" maxlength="6" inputmode="numeric" aria-describedby="question live'+(hint?' hint':'')+'">',button('Check','tryCard()',true))+
   '<div class="gap">'+row(help?button('Show the model',"help='model';showPair()"):button('Give me a hint',"help='hint';showPair()"),
     button('Leave unanswered',"finishCard('skip')"))+'</div>';
 }
 setSafeDom(el('view'),'<div class="grid pair-grid">'+pairProblem(path,step,!step||help==='model',help==='retry')+'<aside>'+body+'</aside></div>');
 if(el('pair-answer')){
  el('pair-answer').onkeydown=e=>{if(e.key==='Enter'&&!e.repeat){e.preventDefault();tryCard()}};
  el('pair-answer').focus();
 }else focusTitle();
}
function tryCard(){
 const value=el('pair-answer').value.trim();
 if(!/^\d+$/.test(value)){el('live').textContent='Enter a whole number. Zero is okay.';el('pair-answer').focus();return}
 if(Number(value)!==data.paths[pathIndex].cards[step].n){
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
if(location.hash==='#1'||location.hash==='#2')beginPair(Number(location.hash.slice(1))-1);
else pairMenu();
