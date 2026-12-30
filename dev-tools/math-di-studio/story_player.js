// Standalone, unscored practice. A reading aid does not mark a mathematical prompt.
document.body.className='story-player';
document.title='Story lab · Math practice';
el('foot').textContent='Take your time. You can ask someone to read or enter your answer. Use objects, drawing, speech, pointing or AAC. Nothing is sent or saved.';
let step,phase,hint,first,historyRows;
const phaseNames={goal:'Find the question',operation:'Choose a calculation',number:'Solve',verify:'Check the meaning'};
const noteNames={goal:'Question',operation:'Calculation choice',number:'Finding the answer',verify:'Checking the label and number'};
const verifyHint='Match the label to the question. Then compare the number with the answer you calculated.';
function beginStories(){
 step=0;phase='model';historyRows=[];first='';hint='';
 drawPractice();
}
function chooseStory(action){
 const c=data.cards[step];
 if(phase==='goal'){
  if(action!==c.target){helpStory('Read the last sentence again. What does it ask you to find?');return}
  phase='operation';
 }else if(phase==='operation'){
  if(c.expressions[action]!==c.expr){helpStory(c.hint);return}
  phase='number';
 }else if(phase==='number'){
  const value=el('story-number').value.trim();
  if(!parseMathAnswer(value)){el('live').textContent='Enter a number or choose another way to respond.';el('story-number').focus();return}
  if(!answersMatch(value,c.n)){helpStory('Use the model to work through '+c.expr+'. Check each part.');return}
  phase='verify';
 }else if(phase==='verify'){
  if(action!==c.proposal.issue){helpStory(verifyHint);return}
  phase='check';
 }
 hint='';drawPractice();
}
function helpStory(text){
 if(!Object.hasOwn(phaseNames,phase))return;
 first||=phase;
 if(hint){phase='model';hint=''}
 else hint=text?'Try again. '+text:({goal:'Point to the words that tell what to find.',operation:data.cards[step].hint,number:'Use the model. Count or draw each part, then check your calculation.',verify:verifyHint})[phase];
 drawPractice();
}
function againStory(){
 phase='goal';hint='';drawPractice();
}
function completeStory(skip=false){
 if(step)historyRows.push({first,skip});
 step++;first='';hint='';
 phase=step===4?'summary':step===3?'pause':'goal';
 drawPractice();
}
function practiceSummary(){
 const list=historyRows.map(({first,skip},i)=>{
  const c=data.cards[i+1];
  const mark=skip?'Left unanswered':first?'After help':'First try';
  return '<details class="reviewItem"><summary>'+storyPhases[i+1]+' · '+mark+'</summary>'+
   '<p>'+c.q+'</p>'+(first?'<p>First help · '+noteNames[first]+'</p>':'')+storyProof(c)+'</details>';
 }).join('');
 return '<section><h2 tabindex="-1">How did you decide what to do?</h2><p>Choose a story. Tell a partner what your answer counts and how you checked it.</p>'+
  list+storyContrast(data)+button('Try the stories again','sp-begin',true)+'</section>';
}
function practiceOptions(c){
 const skip=button('Leave unanswered','sp-complete',false,'skip');
 if(phase==='model'||phase==='check'){
  const model=phase==='model';
  return '<small>'+(step?(model?'One way to solve it':'You found it'):'Watch the thinking')+'</small>'+
   '<h2 tabindex="-1">'+(step&&!model?'You checked the story':'Find the missing amount')+'</h2>'+
   (step&&!model?'<p>'+storyVerdict(c)+'</p>':'<p>What do we need? <b>'+storyMissing(c)+'</b>.</p>')+storyProof(c)+
   (step===1&&!model?storyContrast(data):'')+
   (step&&model?row(button('Hide and retry','sp-again',true),skip):
    button(['Compare the next story','Try a new story','Take a short break','Review my work'][step],'sp-complete',true));
 }
 const goal=phase==='goal',op=phase==='operation',verify=phase==='verify';
 const title=goal?'What are you trying to find?':op?'Which calculation finds it?':verify?'Do the label and number answer the question?':'What is your answer?';
 const prompt=goal?'':op?'<p>Find <b>'+storyMissing(c)+'</b>.</p>':
  verify?'<div class="story-proposal"><small>Proposed answer</small><b>'+proposed(c)+'</b></div>':
  '<div class="story-relation" id="story-solve">'+c.expr+' = ?</div>';
 const choices=goal||op||verify?'<div class="story-choices">'+(verify?verdicts.map((s,i)=>button(s,'sp-choose',false,i)):
  goal?c.order.map(i=>button(c.labels[i],'sp-choose',false,i)):
  c.expressions.map((s,i)=>button(s,'sp-choose',false,i))).join('')+'</div>':
  '<label for="story-number">Enter your answer'+(c.unit==='%'?' before the percent sign':'')+'</label>'+
  row('<input id="story-number" aria-describedby="story-lines story-solve'+(hint?' story-hint':'')+'" inputmode="decimal" autocomplete="off" maxlength="10">',button('Check','sp-choose',true))+
  StudioPad.html('story-number');
 return '<small>'+phaseNames[phase]+'</small><h2 tabindex="-1" aria-describedby="story-lines">'+title+'</h2>'+prompt+
  (hint?'<p class="note" id="story-hint" role="status">'+hint+'</p>':'')+choices+
  '<div class="gap">'+row(button(hint?'Show a worked solution':'Give me a hint','sp-help'),skip)+'</div>';
}
function drawPractice(){
 StudioAudio.stop();
 StudioBilingual.mount();
 el('live').textContent='';
 setSafeDom(el('top'),'<small>Story lab · Practice</small><h1>'+ (phase==='summary'?'Look back':phase==='pause'?'Switch tasks':storyPhases[step])+'</h1>'+storyProgress(step));
 if(phase==='summary')setSafeDom(el('view'),practiceSummary());
 else if(phase==='pause')setSafeDom(el('view'),'<section><h2 tabindex="-1">'+storyGap+'</h2><p>Take your time. Then read a different story.</p>'+button('Ready for the last story','sp-again',true)+'</section>');
 else{
  const c=data.cards[step];
  const support=hint&&phase!=='goal'||step===1&&!first&&phase==='number';
  setSafeDom(el('view'),'<div class="grid story-grid"><article class="story-card"><div class="studio-audio-bar">'+StudioAudio.button('story-lines','Listen to story')+'</div><div id="story-prompt">'+storyText(c)+'</div>'+
   (support?storyDiagram(c):'')+'</article><aside>'+practiceOptions(c)+'</aside></div>');
 }
 const field=el('story-number');
 if(field){
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.repeat){e.preventDefault();chooseStory()}};
  field.focus();
 }else focusTitle();
}
registerActions({
 'sp-begin':()=>beginStories(),
 'sp-choose':(_,arg)=>chooseStory(arg!==undefined&&arg!==''?Number(arg):undefined),
 'sp-help':()=>helpStory(),
 'sp-again':()=>againStory(),
 'sp-complete':(_,arg)=>completeStory(arg==='skip')
});
beginStories();
