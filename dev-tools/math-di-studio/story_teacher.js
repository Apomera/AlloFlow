const storyRecords=createStoryRecords(storyBank,ev);
const storySteps={goal:'Identify the unknown',operation:'Choose the calculation',number:'Work out the answer',check:'Check the meaning'};
const storyChoice=(name,key,main=false)=>button(name,'st-mark',main,key);
const storyLesson=id=>data.findIndex(l=>l.id===id);
function storyLink(id){
 const run=profile.stories?.active;
 const slide=run?.id!==id||run.phase==='watch'?0:run.phase==='pause'?'pause':run.responses.length+1;
 return 'StoryBoard.html#'+id+'/'+slide;
}
function storyTools(id){
 return '<div class="row gap story-tools">'+
  '<a class="link" href="'+storyLink(id)+'" target="_blank" rel="noopener">Project story ↗</a>'+
  '<a class="link" href="Students/'+id+'-stories.html" download>Save student stories</a>'+
  button('Print stories','st-print',false,'0')+button('Print story key','st-print',false,'1')+'</div>';
}
function storyAdvice(r){
 const focus=storyRecords.focus(r);
 const tips={
  access:'Check how the learner can respond. Read one sentence at a time and invite pointing, drawing or AAC before offering a math step.',
  goal:'Cover the numbers. Ask what an answer would count. Then uncover the numbers and name the quantity each describes.',
  operation:'Draw the relationship with an empty box. Ask the learner to point to each amount and explain which calculation would fill the box.',
  number:'Keep the learner’s equation in view. Model only the calculation, then return to the story and ask for the whole solution.',
  check:'Ask the learner to put the answer back into the story. Check the unit and show how the numbers fit together.',
  returned:'The learner explained the last story without another model after earlier help. Ask for a different story on a later day.',
  explain:'Ask the learner to invent a new story with the same relationship and explain what the answer counts.'
 };
 return tips[focus];
}
function storyHistoryRow(run){
 const pack=storyBank.packs[run.id];
 return '<ol class="story-log">'+run.responses.map(([help,result],j)=>{
  const c=pack.cards[j+1];
  return '<li><b>'+storyPhases[j+1]+' · '+pairLabels[result]+'</b><br>'+c.q+
   (help?'<p>First modeled step · '+storySteps[help]+'</p>':'')+'</li>';
 }).join('')+'</ol>';
}
function storyPlan(id,urgent=false){
 const r=profile.stories?.active,last=storyRecords.latest(profile.stories,id);
 if(!r&&!last&&!urgent)return '';
 const lesson=r?r.id:id;
 return '<div class="practice-report"><small>Story lab · Unscored</small>'+
  (last?'<p>'+last.date+' · '+storyAdvice(last)+'</p><details><summary>Story observations</summary>'+storyHistoryRow(last)+'</details>':'')+
  (r?'<p>Paused · '+data[storyLesson(r.id)].title+' · '+r.responses.length+' of 3 observations</p>':
    '<p>Compare two stories and check how the learner chooses a calculation.</p>')+
  button(r?'Resume story lab':'Open story lab','t-lesson-tab',false,storyLesson(lesson)+'|9')+'</div>';
}
function storyOverview(print=false){
 const state=profile.stories;
 if(!state)return '';
 const last=state.history.at(-1),r=state.active;
 const pending=r?'<p>Paused · '+storyBank.packs[r.id].title+' · '+r.responses.length+' observations</p>':'';
 return '<div class="gap"><h2>Story lab</h2>'+pending+
  (last?'<p>'+storyBank.packs[last.id].title+' · '+last.date+'</p>'+(print?'<p>'+storyAdvice(last)+'</p>':
   button('View story observations','t-lesson-tab',false,storyLesson(last.id)+'|9')):'')+'</div>';
}
function startStories(){
 profile.stories??=storyRecords.fresh();
 storyRecords.start(profile.stories,data[current].id);
 render();focusTitle();
}
function markStory(choice){
 storyRecords.act(profile.stories,choice);
 render();focusTitle();
}
function undoStory(){storyRecords.undo(profile.stories);render();focusTitle()}
function discardStories(){
 if(!confirm('Discard this unfinished story practice? Completed work and assessment results will stay unchanged.'))return;
 profile.stories.active=null;
 if(!profile.stories.history.length)delete profile.stories;
 render();focusTitle();
}
function storyIntro(pack){
 const state=profile.stories,last=storyRecords.latest(state,pack.id);
 const recent=last?'<section class="gap"><small>Unscored practice · '+last.date+'</small><h2 tabindex="-1">What to revisit</h2>'+
  '<p>'+storyAdvice(last)+'</p>'+storyHistoryRow(last)+
  row(button('Next steps for this skill','t-tab',true,'5'),button('Revisit a calculation','t-tab',false,'6'),
   last===state.history.at(-1)?button('Undo last story observation','st-undo'):'')+
  '<details><summary>Earlier practice for this skill</summary>'+
  (state.history.filter(r=>r!==last&&r.id===pack.id).reverse().map(r=>'<p><b>'+r.date+'</b></p>'+storyHistoryRow(r)).join('')||'No earlier observations.')+
  '</details></section>':'';
 return recent+'<section class="gap"><small>Teach · Story lab</small><h2 tabindex="-1">'+pack.title+'</h2>'+
  '<p>Read the first story aloud. Show how to find the unknown, choose a calculation, solve and check. Then change the question and listen for the student’s reasoning.</p>'+
  '<div class="grid story-pair">'+pack.cards.slice(0,2).map((c,i)=>'<div><small>'+(i?'Compare':'Model')+'</small>'+c.q+'</div>').join('')+'</div>'+
  '<p class="note">'+pack.contrast+'</p>'+
  row(state?.history.length>=storyRecords.limit?'Save this record before beginning more practice.':
    button(last?'Teach the stories again':'Teach these stories','st-start',true),
    button('Back to Apply','t-lesson-tab',false,current+'|1|3'))+
  storyTools(pack.id)+'<p class="muted gap">Use one record per learner. The student file and board have no access to the record. Practice leaves both assessment series unchanged.</p></section>';
}
function storySession(pack,run){
 const {phase,help,responses}=run;
 const watch=phase==='watch',model=phase==='model',retry=phase==='retry',access=phase==='access';
 const index=watch?0:responses.length+1;
 const c=pack.cards[index];
 let body='';
 if(phase==='pause'){
  body='<section><h2 tabindex="-1">Switch tasks before returning</h2><blockquote>'+storyGap+'</blockquote>'+
   '<p>Hide the models. Ask for the last story in a different context.</p>'+storyChoice('Give the return story','continue',true)+'</section>';
 }else{
  let title,script,actions;
  if(watch){
   title='Model the whole solution';
   script='I read the question first. I need to find “'+storyMissing(c)+'.” I match the numbers to the picture. '+c.why;
   actions=storyChoice('Guide the second story','continue',true);
  }else if(model){
   title=storySteps[help];
   script={goal:'Point to the last sentence. We need “'+storyMissing(c)+'.” Name what each number tells us.',
    operation:c.hint+' '+c.why,number:'Keep the relationship in view. '+c.work,
    check:'Put “'+c.result+'” back in the story. '+c.check+'. Show what each number counts.'}[help];
   actions=storyChoice('Hide and retry','retry',true);
  }else if(retry){
   title='Retry the entire story';
   script='Ask for the unknown, a calculation, the answer and a way to check. Keep the retry separate from a first response.';
   actions=row(storyChoice('Explained after model','after',true),storyChoice('Still needs help','help'),storyChoice('Unclear','unclear'));
  }else{
   title=access?'Check the response method':index===1?'What changed?':'Listen before helping';
   script=access?'Read one sentence at a time. Offer speech, pointing, drawing, writing or AAC. Leave the response unclear if needed.':
    index===1?'Which quantity are we looking for this time? Show how the amounts fit together. Solve and check.':
    'Show me what you need to find. How did you decide? What does your answer count? How can you check?';
   actions=row(storyChoice('Explained without help','alone',true),access?storyChoice('Still unclear','unclear'):storyChoice('Check access','access'))+
    '<div class="story-corrections"><small>Model the first difficult step</small>'+
    row(...storyRecords.barriers.map(k=>storyChoice(storySteps[k],k)))+'</div>';
  }
  const key=watch||model?'':'<details><summary>Check a proposed answer</summary><p>After the learner solves, ask if the label and number fit.</p>'+
    '<div class="story-proposal">'+proposed(c)+'</div><p>'+storyVerdict(c)+'</p></details>'+
    '<details><summary>Teacher solution</summary>'+storyProof(c)+(index===1?'<p>'+pack.contrast+'</p>':'')+'</details>';
  body=storyProgress(index)+'<div class="grid story-grid"><article class="story-card">'+storyText(c)+
    (watch||model?storyProof(c,help==='goal'?1:help==='operation'?2:3):'')+'</article>'+
    '<aside><small>Teacher · '+storyPhases[index]+'</small><h2 tabindex="-1">'+title+'</h2><blockquote>'+script+'</blockquote>'+
    (watch?'<p>Trace the model, solve aloud and check with the last line. Ask the group to repeat the relationship.</p>':
     model?'<p>Model only that step. Say it together, then hide the model and ask for the whole story.</p>':
     retry?'':'<p>Pause, signal, then listen to one learner. Accept another valid method.</p>')+
    key+actions+'</aside></div>';
 }
 return body+storyTools(pack.id)+'<div class="row gap">'+
  (responses.length&&!help?button('Undo last story observation','st-undo'):'')+
  button('Pause and view plan','t-tab',false,'5')+button('Discard unfinished stories','st-discard')+'</div>'+
  '<p class="muted gap">Share only the board tab. It advances separately. Save record before closing to keep your place.</p>';
}
function storyLab(l){
 const pack=storyBank.packs[l.id],run=profile.stories?.active;
 if(!run)return storyIntro(pack);
 if(run.id!==l.id)return '<section><h2 tabindex="-1">Story lab in progress · '+storyBank.packs[run.id].title+'</h2>'+
  '<p>Finish the current stories before starting another set. Save record to keep your place.</p>'+
  row(button('Resume story lab','t-lesson-tab',true,storyLesson(run.id)+'|9'),button('Discard unfinished stories','st-discard'))+'</section>';
 return storySession(pack,run);
}
function printStories(key){
 const pack=storyBank.packs[data[current].id];
 const fold='<div class="story-fold"><small>Fold under · Check these proposals after solving</small>'+
  pack.cards.slice(1).map((c,i)=>'<div class="story-claim"><span>'+storyPhases[i+1]+' · '+proposed(c)+'</span><span>□ Both fit &nbsp; □ Change label &nbsp; □ Change number</span></div>').join('')+'</div>';
 setSafeDom(el('paper'),'<div class="story-paper"><small>Story lab · '+(key?'Teacher key':'Student copy')+'</small><h1>'+pack.title+'</h1>'+
  '<p>'+(key?'Wait for an explanation. Model the first difficult step. Hide it and retry the whole story.':'Fold the bottom strip under first. Read or listen. You may draw, write, point or tell a partner.')+'</p>'+
  pack.cards.map((c,i)=>(i===3?'<p>Short break · '+storyGap+'</p>':'')+
    '<div class="paper-item"><small>'+storyPhases[i]+'</small><b>'+c.q+'</b>'+
    (i===0||key?'<p>'+storyMissing(c)+' · '+c.expr+' = '+c.n+' · '+c.result+'</p>'+
     (key?'<p>'+c.why+' Check · '+c.check+'</p>':storyDiagram(c,true)):
     '<p>Find _________________________ &nbsp; Calculation ____________________</p><p>Answer and unit ____________________ &nbsp; Check ____________________</p>')+
    (i&&key?'<p class="story-claim">Proposed answer · '+proposed(c)+' &nbsp; '+verdicts[c.proposal.issue]+'</p>':'')+
    '</div>').join('')+(key?'<p>'+pack.contrast+'</p>':fold)+'</div>');
 window.print();
}
registerActions({
 'st-mark':(_,arg)=>markStory(arg),
 'st-print':(_,arg)=>printStories(arg==='1'),
 'st-start':()=>startStories(),
 'st-undo':()=>undoStory(),
 'st-discard':()=>discardStories()
});
