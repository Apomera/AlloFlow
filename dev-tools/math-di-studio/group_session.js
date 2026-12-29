const stages=['Model','Together','Private try','Switch','Return','Exit'];
const observations={alone:'Solved and explained',teach:'Needs a model',access:'Check access',missed:'Unobserved'};
const followLabels={clear:'Clear with access',unclear:'Still unclear',after:'Solved after model',help:'Needs more teaching',unclearAfter:'Unclear after model'};
const plans={
 access:['Check access privately','Offer a familiar way to answer. Read the same words again. Verify what the learner can show before giving a math cue.','exit','Open exit cards'],
 observe:['Collect the missing response','Give another turn on a different slip. Allow a full explanation before offering help.','exit','Open exit cards'],
 reteach:['Model the difficult step again','Ask what the learner did first. Model just that step with objects, guide one example and fade the picture on a new try.','pairs','Open paired practice'],
 story:['Revisit the return story','Read it together. Ask what each quantity means and what the answer counts. Act it out, then change the context.','stories','Open student stories'],
 return:['Check again after a break','The learner solved later examples after support. Mix in a familiar task, then ask for a different problem without a clue.','exit','Open exit cards'],
 keep:['Keep the response option','Keep the same access support available. Give another example later and listen for the method.','learn','Open guided practice'],
 extend:['Vary the example','Ask for a new context or a second representation. Plan a separate independent check when ready.','stories','Open student stories']
};
function badge(i){return '<span class="g-badge" aria-hidden="true">'+letters[i]+'</span>'}
function readProblem(c){return c.q.replace('□','<span role="img" aria-label="missing number">□</span>')}
function turnCard(s,i){
 return s.step===5?groupBank[s.id].cards[groups.slip(s,i)]:lesson(s.id).paths[s.path].cards[s.step];
}
function summaryLabel([first,follow]){
 if(!first)return '';
 return (follow?followLabels[follow]:observations[first])+(first==='access'&&['after','help','unclearAfter'].includes(follow)?' (access tried)':'');
}
function advance(choice){
 groups.act(session,choice);drawGroup();
}
function action(label,choice,primary=false){return button(label,'gs-adv',primary,choice)}
function boardLink(s){
 return openLink('Board.html#'+s.id+'/'+(s.path+1)+'/'+s.step,'Project this problem');
}
function teachTogether(s,path){
 const watch=s.step===0,compare=s.step===1,c=path.cards[s.step];
 const prompt=watch?'Watch how I start. Then tell me what I did first.':
  compare?'What stayed the same? What changed? Think first. Show your answer on my signal.':
  'Here is a different skill. Think of a method you know. Show me on my signal.';
 const coaching=watch?'Build the example with objects. Say each move as you show it.':compare?
  'Wait. Give one clear signal. Listen for the group response, then ask one learner to explain.':
  'Pause, signal, then ask how this problem differs from the last one. Guide it if needed.';
 return '<div class="grid pair-grid">'+pairProblem(path,s.step,true)+'<aside><small>Teacher script</small><h2>'+
  (watch?'Show the first move':compare?'Compare the two examples':'Switch to a familiar skill')+'</h2><p>'+coaching+'</p>'+
  '<blockquote>'+prompt+(watch?' '+path.model:'')+'</blockquote>'+
  (compare?'<p><b>Ask</b> · '+path.ask+'</p><p><b>Listen for</b> · '+c.contrast+'</p>':watch?
   '<p><b>Ask</b> · '+path.ask+'</p>':'<p><b>If needed</b> · '+c.hint+'</p>')+
  '<p class="muted">Share only the class board tab. Advance it separately. A group response stays unscored.</p>'+
  row(boardLink(s),action(['Compare together','Begin private try','','Return to the skill'][s.step],'next',true))+'</aside></div>';
}
function gatherView(s,path){
 const exit=s.step===5;
 const guide=exit?'<div class="tools"><div><small>Individual exit · No projection</small>'+title2('Give each learner a different slip')+'</div>'+
  openLink('Students/'+s.id+'-exit.html','Open exit cards')+'</div>'+
  '<p>Blank the projector. Use the seat → slip assignments below. On a device, ask learners to stop at “Show your teacher” until you have heard everyone.</p>':
  '<div class="tools"><div><small>'+stages[s.step]+' · Ask each learner</small>'+title2(readProblem(path.cards[s.step]))+'</div>'+boardLink(s)+'</div>'+
  '<p><b>Say</b> · '+(s.step===2?'Solve it on your own. Show me how you know.':'What does the question ask? Solve it, then tell me what the answer counts.')+'</p>'+
  '<details><summary>Teacher key</summary>'+pairProof(path.cards[s.step])+'</details>';
 return '<section>'+guide+'<p class="g-rule">Collect every first response before giving a clue or showing a model. Accept pointing, objects, speech or AAC. If you gave math help, choose <b>Needs a model</b>. Choose <b>Unobserved</b> for a missed turn.</p>'+
  groups.rowAt(s).map(([v],i)=>'<fieldset class="g-rate"><legend>'+seatName(i)+(exit?' → Slip '+slipName(s,i):'')+'</legend>'+
   (exit?'<div class="g-question">'+readProblem(turnCard(s,i))+' <b>· '+turnCard(s,i).n+(s.id==='tenths'?'%':'')+'</b></div>':'')+
   '<div class="g-options">'+Object.entries(observations).map(([value,label])=>
    '<label><input type="radio" name="seat-'+i+'" value="'+value+'" '+(v===value?'checked':'')+' data-chg="gs-seat" data-arg="'+i+'">'+label+'</label>').join('')+'</div></fieldset>').join('')+
  '<div class="tools gap"><span id="g-count" role="status"></span><button type="button" id="g-lock" class="main" data-act="gs-adv" data-arg="lock" disabled>Lock first responses</button></div></section>';
}
function markSeat(i,value){
 groups.rate(session,i,value);countMarks();
 setSafeDom(el('paper'),groupGuide(session));
}
function countMarks(){
 const rows=groups.rowAt(session),count=rows.filter(([f])=>f).length;
 const support=rows.filter(([f])=>f==='teach'||f==='access').length;
 el('g-count').textContent=count+' of '+rows.length+' observed or marked · '+support+' private follow-ups';
 el('g-lock').disabled=count!==rows.length;
}
function followSeat(s,path){
 const i=groups.seat(s),c=turnCard(s,i),model=s.phase==='model',access=s.phase==='access';
 const label=seatName(i)+(s.step===5?' · Slip '+slipName(s,i):'');
 const prompt=access?'Read the same problem without a clue. Allow pointing, more time, objects, drawing or AAC. Ask what the learner intended.':
  model?'Use objects or the picture. Show the first difficult move, say how it works, then guide the whole problem.':
  'Ask for the whole problem again. Give time to show the method. This response stays separate from the first try.';
 const words=access?'Show me your answer in a way that works for you.':model?path.model:'Show me how you solved it. What does the answer mean?';
 const decisions=access?row(action('Solved with access','clear',true),action('Needs math help','model'),action('Still unclear','unclear')):
  model?action('Hide and retry','retry',true):
  row(action('Solved after model','after',true),action('Needs more teaching','help'),action('Unclear after model','unclearAfter'));
 return '<div class="grid"><article class="pair-problem"><small>'+label+'</small><h2 class="pair-text" tabindex="-1">'+readProblem(c)+'</h2>'+
  (model?pairProof(c):'')+'</article><aside><small>Private follow-up · '+label+'</small><h2>'+
  (access?'Check access first':model?'Model the step':'Retry without the model')+'</h2><p>'+prompt+'</p><blockquote>'+words+'</blockquote>'+
  (model?'<p><b>Ask</b> · '+c.hint+'</p>':'')+decisions+
  '<p class="muted gap">Keep the board blank. Others can draw a second way to show their answer.</p></aside></div>';
}
function nextPrivateTry(s,i){
 const n=(groups.slip(s,i)+1)%6,c=groupBank[s.id].cards[n];
 return '<details><summary>Next private try · Slip '+letters[n]+'</summary><p>On another day, ask without a cue. Keep the usual access supports.</p>'+
  '<blockquote>'+readProblem(c)+'</blockquote><details><summary>After the response</summary>'+pairProof(c)+'<p>'+c.hint+'</p></details></details>';
}
function editPanel(s,i){
 const fields=s.rows.map((r,j)=>{
  const allowed=groups.revisions(s,i,j);
  if(!allowed.length)return '';
  const id='note-'+i+'-'+j;
  return '<label for="'+id+'">'+seatName(i)+' · '+stages[groups.turns[j]]+'</label><select id="'+id+'" data-chg="gs-revise" data-arg="'+i+'|'+j+'">'+
   choices(allowed.map(k=>[k,followLabels[k]]),r[i][1])+'</select>';
 }).join('');
 return fields?'<details id="edit-'+i+'"><summary>Correct a follow-up note</summary><p class="muted">Only change a recording error. First tries and support stay fixed. Save the group again after editing.</p>'+fields+'</details>':'';
}
function reviseNote(i,j,value){
 groups.revise(session,i,j,value);
 setSafeDom(el('edit-'+i).closest('aside'),seatPlan(session,i));
 el('edit-'+i).open=true;el('note-'+i+'-'+j).focus();
 setSafeDom(el('paper'),groupGuide(session));
 el('live').textContent=seatName(i)+' updated. '+plans[groups.advice(session,i)][0]+'. Save group to keep this change.';
}
function seatPlan(s,i){
 const [label,note,file,link]=plans[groups.advice(s,i)];
 const history=s.rows.map((r,j)=>'<div><dt>'+stages[groups.turns[j]]+'</dt><dd>'+summaryLabel(r[i])+'</dd></div>').join('');
 return '<div class="row">'+badge(i)+'<b>'+seatName(i)+' · Slip '+slipName(s,i)+'</b></div><dl class="g-history">'+history+'</dl>'+
  '<h3>'+label+'</h3><p>'+note+'</p>'+nextPrivateTry(s,i)+
  row(openLink('Students/'+s.id+'-'+file+'.html'+(file==='pairs'?'#'+(s.path+1):''),link),
   openLink('Worksheets.html#'+s.id+'/'+(file==='pairs'?'guide':file==='stories'?'model':'plain'),'Build a worksheet'))+editPanel(s,i);
}
function finishView(s){
 return '<section><div class="tools"><div><small>'+s.date+' · Unscored practice</small>'+title2('Plan the next turn for each student')+'</div>'+
  row(openLink('Worksheets.html#'+s.id+'/guide/'+s.seats,'Build group worksheets'),button('Print observations','gt-print',false,'0'))+'</div>'+
  '<p>Use the individual responses to guide the next conversation. Confirm the choice privately. These observations never change assessment scores.</p>'+
  '<div class="grid">'+s.rows[0].map((_,i)=>'<aside>'+seatPlan(s,i)+'</aside>').join('')+'</div></section>';
}
function drawGroup(){
 const s=session,path=skill.paths[s.path];
 header();say('');
 setSafeDom(el('top'),'<div class="tools"><div><small>'+(s.demo?'Fictional sample · ':'')+'Private group · '+s.seats+' seats · Set '+(s.path+1)+'</small>'+
  '<h1 tabindex="-1">'+skill.title+'</h1></div>'+row(button('Print guide','gt-print',false,'0'),button('Print exit slips','gt-print',false,'1'))+'</div>'+
  '<div class="trail pair-trail">'+[...stages,'Next steps'].map((name,i)=>'<span '+(i===s.step?'class="now" aria-current="step"':'')+'>'+(i+1)+' · '+name+'</span>').join('')+'</div>');
 setSafeDom(el('view'),s.phase==='teach'?teachTogether(s,path):s.phase==='gather'?gatherView(s,path):s.phase==='done'?finishView(s):followSeat(s,path));
 if(s.phase==='gather')countMarks();
 setSafeDom(el('paper'),groupGuide(s));
 el('top').querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0);
}
registerActions({
 'gs-adv':(_,arg)=>advance(arg),
 'gs-seat':(node,arg)=>markSeat(Number(arg),node.value),
 'gs-revise':(node,arg)=>{const [i,j]=String(arg||'').split('|');reviseNote(Number(i),Number(j),node.value)}
});
