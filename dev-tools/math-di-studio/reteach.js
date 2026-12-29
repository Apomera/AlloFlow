// Reteaching lives in the teacher file. Only teacher observations enter the private record.
function patternNote(l,p,path,i,analysis){
 const hits=analysis.hits[i];
 if(!hits.length)return '';
 return '<details class="pattern-note"><summary>'+hits.length+' of '+analysis.observed+' independent responses matched '+path.match+'</summary><ul>'+
  hits.map(h=>'<li>'+formName(h.form)+' · Item '+(h.i+1)+'<br>'+l.items[h.index].q.replace('__','□')+' · Response '+h.number+'</li>').join('')+
  '</ul>Ask the learner to show the method before choosing this focus.</details>';
}
function patternLink(l,p,form,index){
 const a=ev.patterns(l,p),match=a.hits.findIndex(items=>items.some(h=>h.form===form&&h.i===index));
 if(match<0)return '';
 return '<div class="pattern-note"><b>Ask about the response</b><p>'+l.paths[match].ask+'</p>'+
   button('Explore '+l.paths[match].title,'rt-path',false,match)+'</div>';
}
function showPath(i){
 selectLesson(current,6);
 const target=el('focus-'+i);
 if(target){target.focus();target.scrollIntoView({block:'center'})}
}
function projectPair(l,i){
 const r=progress[current].round;
 return 'Board.html#'+l.id+'/'+(i+1)+'/'+(r?.step||0)+(r?.support==='retry'?'/single':'');
}
function pairTools(l,i){
 const file='Students/'+l.id+'-pairs.html';
 return '<div class="row pair-tools"><a class="link" href="'+projectPair(l,i)+'" target="_blank" rel="noopener">Project set '+(i+1)+' ↗</a>'+
  '<a class="link" href="'+file+'#'+(i+1)+'" target="_blank" rel="noopener">Open student set '+(i+1)+' ↗</a>'+
  button('Print practice','rt-print',false,i+'|0')+button('Print key','rt-print',false,i+'|1')+'</div>';
}
function pathHistory(l,p){
 if(!p.rounds.length)return '';
 return '<details><summary>Reteaching history ('+p.rounds.length+')</summary>'+
  p.rounds.slice().reverse().map(r=>'<h3>'+r.date+' · '+l.paths[r.path].title+'</h3>'+pairSummary(l.paths[r.path],r.ratings)).join('')+
  '<p>These are observations from practice. No scored response was replaced.</p></details>';
}
function roundAdvice(r){
 const v=r.ratings[3];
 if(v==='unclear')return 'Try the story with a different response method. Check that the learner could access each quantity.';
 if(v==='help')return 'Return to the starting questions. Model one missing step with physical objects before trying another example.';
 if(v==='after')return 'The learner solved the story after a model. Ask for a different example later with the model hidden.';
 if(r.ratings[1]!=='alone')return 'The story was independent. Ask for another explanation later to see whether the earlier step still needs support.';
 return 'The learner tried both new problems independently. Check the explanation, then collect separate evidence on a later task.';
}
function roundReport(l,p){
 const r=p.rounds.at(-1);
 if(!r)return '';
 return '<div class="practice-report"><small>Latest practice · '+r.date+' · '+l.paths[r.path].title+'</small>'+
  '<h3>New story · '+pairLabels[r.ratings[3]]+'</h3><p>'+roundAdvice(r)+'</p>'+
  '<details><summary>Review all four observations</summary>'+pairSummary(l.paths[r.path],r.ratings)+'</details>'+
  row(button('See next steps','t-tab',true,'5'),button('Review starting skills','t-tab',false,'0'),followAction(p))+'</div>';
}
function reteach(l,p){
 if(p.round)return activeRound(l,p);
 const a=ev.patterns(l,p);
 const intro=p.assisted?'Teaching help was reported. Choose a focus by observing a fresh example.':
  !a.observed?'Start with either question. You can use both sets without a score.':
  'Only independent responses from the two current forms are compared. A matching number can have several explanations.'+
    (a.other?' '+a.other+(a.other===1?' missed item has':' missed items have')+' no unique match. Ask how the learner began.':'');
 return '<h2 tabindex="-1">Choose a step to reteach</h2>'+roundReport(l,p)+'<p>'+intro+'</p>'+
  '<div class="grid">'+l.paths.map((path,i)=>
   '<section class="focus-card"><small>Set '+(i+1)+' · '+l.title+'</small><h3 id="focus-'+i+'" tabindex="-1">'+path.title+'</h3>'+
   '<blockquote>'+path.ask+'</blockquote>'+patternNote(l,p,path,i,a)+
   '<details><summary>Preview the example pair</summary><p>'+path.model+'</p>'+path.cards.slice(0,2).map(c=>'<p>'+c.q+' <b>'+c.proof+'</b></p>').join('')+'<p>'+path.cards[1].contrast+'</p></details>'+
   (p.rounds.length<40?button('Teach set '+(i+1),'rt-start',true,i):'<p>Save this record before beginning a new series.</p>')+
   pairTools(l,i)+'</section>').join('')+
  '</div><p class="gap muted">Show the student set on a separate screen. The teacher view contains answers. Paired practice leaves check scores unchanged.</p>'+pathHistory(l,p);
}
function startPath(i){
 ev.startRound(data[current],progress[current],i);
 render();focusTitle();
}
function markPair(choice){
 ev.advance(progress[current],choice);
 render();focusTitle();
}
function endPath(){
 if(!confirm('Discard this unfinished set? Earlier observations and check results will stay in the record.'))return;
 progress[current].round=null;
 render();focusTitle();
}
function activeRound(l,p){
 const r=p.round,path=l.paths[r.path],step=r.step,c=path.cards[step];
 const marking=(text,value,primary=false)=>button(text,'rt-mark',primary,value);
 let title,script,actions;
 if(!step){
  title='Model the first example';
  script=path.model+' Show each quantity and explain how you checked the answer.';
  actions=marking('Compare examples','begin',true);
 }else if(r.support==='model'){
  title='Model the difficult step';
  script=(c.contrast||(step===3?c.hint:path.model))+' Read the equation together. Point to each quantity. Then hide the model and ask for the entire problem again.';
  actions=marking('Hide and retry','retry',true);
 }else if(r.support==='retry'){
  title='Repeat without the model';
  script='Ask for the whole example, then an explanation. A correct retry is recorded separately from a first response.';
  actions=row(marking('Solved after model','after',true),marking('Still needs help','help'),marking('Unclear','unclear'));
 }else{
  const access=r.support==='access';
  title=access?'Check the response method':['','What changed?','Remove the cue','Mix in an earlier skill','Try a new story'][step];
  script=access?'Offer objects, a drawing, pointing, speech or AAC. Read the question again without supplying a math step.':
    ['','Compare the first and second examples. Ask what stayed the same and what changed. Wait, signal, then ask for an explanation.',
     'Put away the example pair. Ask for the answer and one way to check it.',
     'Pause the target skill. Ask for a familiar method. Then return to a new context.',
     'Read the story exactly as written. Ask the learner to show the quantities and solve it in a way that makes sense.'][step];
  actions=row(marking('Solved independently','alone',true),marking('Model this step','model'),
    access?marking('Still unclear','unclear'):marking('Check access','access'));
 }
 return pairProgress(path,step)+'<div class="grid pair-grid">'+pairProblem(path,step,!step||r.support==='model',r.support==='retry')+
  '<aside><small>Teacher only</small><h3>'+title+'</h3><p>'+script+'</p>'+
  (step&&r.support!=='model'?'<details><summary>Teacher answer</summary>'+pairProof(c)+(c.contrast?'<p>'+c.contrast+'</p>':'')+'</details>':'')+
  actions+'</aside></div><div class="row gap">'+button('Pause and view plan','t-tab',false,'5')+button('Discard unfinished set','rt-end')+
  '</div><p class="muted gap">Save record to keep this step between sessions. Observations from practice stay separate from scored checks.</p>'+
  pairTools(l,r.path);
}
function printPair(i,key){
 const l=data[current],path=l.paths[i];
 setSafeDom(el('paper'),'<small>Paired practice · Set '+(i+1)+' · '+(key?'Teacher key':'Student copy')+'</small><h1>'+path.title+'</h1>'+
  '<p>'+(key?'Ask first. '+path.ask:'Watch the first example. You can write, draw, point or tell a partner.')+'</p>'+
  path.cards.map((c,j)=>'<div class="paper-item'+(!key&&!j?' paper-model':'')+'"><div><small>'+pairSteps[j]+'</small><b>'+c.q+'</b>'+
   (j===0?'<p>'+path.model+'</p>':'')+
   (key||j===0?'<p>'+c.proof+((c.contrast||c.caption)?' · '+(c.contrast||c.caption):'')+'</p>':'<p>My answer ___________________________</p>')+'</div>'+
   (!key&&!j?pairImage(c):'')+'</div>').join('')+
  '<p>'+(key?'Model one difficult step, retry the whole example, switch skills and return. Record help separately.':'What changed between the first two examples? Show how you know.')+'</p>');
 window.print();
}
registerActions({
 'rt-path':(_,arg)=>showPath(Number(arg)),
 'rt-print':(_,arg)=>{const [i,k]=String(arg||'').split('|');printPair(Number(i),k==='1')},
 'rt-start':(_,arg)=>startPath(Number(arg)),
 'rt-mark':(_,arg)=>markPair(arg),
 'rt-end':()=>endPath()
});
