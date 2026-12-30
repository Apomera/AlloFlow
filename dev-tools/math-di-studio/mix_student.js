// A teacher can share this standalone file. Its data is an array of practice
// cards, with no student or teacher state and no link back to a record.
document.title='Mixed review · Math practice';
document.body.className='pairs mix-solo';
el('foot').textContent='Use speech, drawing, objects, pointing or AAC. A partner can enter your answer. Practice stays in this tab. Nothing is sent or saved.';
let run;
function restart(){
 run=MathMix.fresh(Array(data.length/3).fill(''));
 showTurn();
}
function respond(choice){
 MathMix.advance(run,choice,true);
 showTurn();
}
function tryNumber(){
 const value=el('response-number').value.trim(),state=MathMix.state(run);
 if(!parseMathAnswer(value)){
  el('live').textContent='Enter a number (whole number, decimal, negative, or fraction).';
  el('response-number').focus();return;
 }
 if(answersMatch(value,data[state.index].n)){
  respond(run.stage==='retry'?'after':run.stage==='hint'?'withHint':'alone');
  el('live').textContent='That’s right.';
 }else{
  respond(run.stage==='ask'?'hint':'model');
  el('live').textContent=run.stage==='hint'?'Try again with the hint.':'Look at the example. Show how the parts fit together.';
 }
}
function showTurn(){
 StudioAudio.stop();
 StudioBilingual.mount();
 const {done,list,n,index,base}=MathMix.state(run);
 const phase=run.stage;
 el('live').textContent='';
 const label=done?'Finished':phase==='pause'?'A short break':index>=base?'Another try · '+(n-base+1):'Question '+(n+1)+' of '+base;
 setSafeDom(el('top'),'<small>Mixed review · Practice</small><h1>'+label+'</h1>');
 const act=(label,key,main=false)=>button(label,'mx-respond',main,key);
 if(done){
  setSafeDom(el('view'),'<section><h2 tabindex="-1">What helped you decide what to do?</h2>'+
   '<p>Choose a problem. Explain your first step to a partner. You can open a picture to help.</p>'+
   list.map((j,i)=>'<details class="reviewItem"><summary>'+ (i+1)+'. '+data[j].q+' · '+pairLabels[run.ratings[i]]+'</summary>'+pairProof(data[j])+'</details>').join('')+
   button('Practice again','mx-restart',true)+'</section>');
  focusTitle();return;
 }
 if(phase==='pause'){
  setSafeDom(el('view'),'<article><h2 tabindex="-1">'+MathMix.spacer+'</h2>'+act('Ready for another problem','continue',true)+'</article>');
  focusTitle();return;
 }
 const c=data[index],model=phase==='model',hint=phase==='hint',retry=phase==='retry';
 const skip=act('Leave unanswered','skip');
 const body=model?'<div class="studio-audio-bar">'+StudioAudio.button('question,mx-model-say','Listen')+'</div>'+
   '<small>See one way</small><p id="mx-model-say">'+c.hint+' Point to each part. Then try the whole problem with the picture hidden.</p>'+
   row(act('Hide and try again','retry',true),skip):
  '<div class="studio-audio-bar">'+StudioAudio.button('question'+(hint?',hint':''),'Listen')+'</div>'+
  '<small>'+(retry?'Try the whole problem again':'Show how you know')+'</small>'+
  (hint?'<p class="note" id="hint">'+c.hint+'</p>':'')+
  '<label for="response-number">Enter your answer'+(c.proof.includes('%')?' before the percent sign':'')+'</label>'+
  row('<input id="response-number" inputmode="decimal" autocomplete="off" maxlength="10" aria-describedby="question live'+(hint?' hint':'')+'">',button('Check','mx-try',true))+
  StudioPad.html('response-number')+
  '<div class="gap">'+row(phase==='ask'?act('Give me a hint','hint'):act('Show the model','model'),skip)+'</div>';
 setSafeDom(el('view'),'<div class="grid pair-grid"><article class="pair-problem"><h2 class="pair-text" id="question" tabindex="-1">'+
  c.q.replace('□','<span role="img" aria-label="missing number">□</span>')+'</h2>'+(model?pairProof(c):'')+'</article><aside>'+body+'</aside></div>');
 const field=el('response-number');
 if(field){
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.repeat){e.preventDefault();tryNumber()}};
  field.focus();
 }else focusTitle();
}
registerActions({
 'mx-respond':(_,arg)=>respond(arg),
 'mx-restart':()=>restart(),
 'mx-try':()=>tryNumber()
});
restart();
