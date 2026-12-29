function resultCard(l,p,k){
 const r=p[k],label=k==='check'?'Independent check':'Delayed review';
 let detail='';
 if(r){
  detail='<p class="muted gap">'+origin(r)+' · '+(r.date||'Day unavailable')+'</p><p>'+r.feedback+'</p>';
  detail+=r.rows.map((it,i)=>{
   const x=l.items[i+(k==='review'?5:0)];
   const status=it.blank?'Unanswered':it.helped?'Prompted':it.correct?'Correct':'Revisit';
   const shown=it.blank?'No answer':it.number===null?'Response recorded':String(it.number);
   const coaching=it.blank?'Check access first. Offer pointing, objects or a familiar communication system.':
    it.correct?'Ask for an explanation before assuming a particular method.':cue(l.id,x,it.number);
   return '<details class="reviewItem '+(it.correct?'':'missing')+'"><summary>'+(i+1)+'. '+x.q+' · '+status+'</summary>'+
    '<p>Response · '+shown+'<br>Expected · '+x.n+'</p><p>'+coaching+'</p>'+
    (it.correct&&!it.helped?'':button('Open teaching example','cf-revisit',false,k+'|'+i))+
    '<div data-pattern="'+k+'" data-index="'+i+'">'+patternLink(l,p,k,i)+'</div></details>';
  }).join('')+button('Remove score','cf-remove',false,k);
 }
 return '<aside><small>'+label+' · Series '+p.formSet+'</small><h2>'+score(r)+'</h2><label for="'+k+'">Import '+k+' result</label><input type="file" id="'+k+'" accept=".csv,.json" data-chg="cf-read"><div class="gap">'+button('Enter '+k+' answers','cf-manual',false,k)+'</div>'+detail+'</aside>';
}
function revisit(k,i){
 const l=activeLesson(),it=progress[current][k].rows[i],x=l.items[i+(k==='review'?5:0)];
 const retry=x.q===l.retest.q?'solo':'retest';
 revision++;
 setSafeDom(el('view'),'<div class="grid"><article>'+equation(x.q)+workedPicture(x)+'</article><aside><small>After the check · Teacher copy</small><h2 tabindex="-1">'+(it.blank?'Check access first':'Ask before correcting')+'</h2>'+
 '<blockquote>'+(it.blank?'Show me what the question is asking. You can point or use objects.':cue(l.id,x,it.number))+'</blockquote>'+
 '<p>This is one possible starting point. Ask the learner to show their work.</p><details><summary>Model and guide this item</summary><p>'+x.model+'</p>'+workedSteps(x)+'</details>'+
 '<p>Have the learner repeat the whole problem. Switch to an easier example, then try another problem without a cue.</p>'+
 row(button('Practice a different item','cf-retry',true,retry),button('Reteach with a pair','t-tab',false,'6'),button('Back to results','t-tab',false,'3'))+'</aside></div>');
 focusTitle();
}
function openRetry(which){
 const l=activeLesson(),x=l[which];
 revision++;
 setSafeDom(el('view'),'<div class="grid"><article>'+equation(x.q)+'</article><aside><small>Teacher observation · Practice</small><h2 tabindex="-1">Try again without the picture</h2><p>Ask for the answer and an explanation. This example may be familiar from guided practice. Keep it outside the independent score.</p><details><summary>Show the model</summary>'+workedPicture(x)+'<p>'+x.model+'</p></details>'+row(button('Back to results','t-tab',false,'3'),button('Return to instruction','t-tab',false,'1'))+'</aside></div>');
 focusTitle();
}
function paperCheck(form,key){
 const l=activeLesson(),items=l.items.slice(form*5,form*5+5);
 const title=(form?'Review':'Check')+' '+progress[current].formSet;
 const sheet='<small>AlloFlow Packets · '+(key?'Teacher answer key':'Student copy')+'</small><h1>'+title+' · '+l.strand+'</h1>'+
  (key?'<p>Use this sheet after the check. Note prompted and skipped responses separately.</p>':'<p>Code _______________________ &nbsp; Date ______________</p><p>Take your time. Give one answer for each problem. You may skip a problem.</p>')+
  items.map((x,i)=>'<div class="paper-item"><b>'+(i+1)+'. '+x.q.replace('__','□')+'</b>'+(key?' &nbsp; Answer · '+x.n+'<p>'+x.model+'</p>':'<p>Answer ____________________</p>')+'</div>').join('');
 setSafeDom(el('paper'),sheet);
 window.print();
}
window.addEventListener('afterprint',()=>{setSafeDom(el('paper'),paper(activeLesson(),progress[current]))});
function printTools(){
 return '<section class="gap"><h2>Paper and partner access</h2><p>Use the same five problems with paper, AAC or a partner. Enter responses in Review results for Series '+progress[current].formSet+'. Keep the key separate from the student copy.</p>'+
 row(button('Create mixed practice','t-tab',false,'8'),button('Print check','cf-paper',true,'0|0'),button('Print review','cf-paper',true,'1|0'),
 button('Check key','cf-paper',false,'0|1'),button('Review key','cf-paper',false,'1|1'))+'</section>';
}
function conference(l,p){
 const earlier=[];
 let i=prior(l);
 while(i>=0&&earlier.length<2){earlier.push(data[i]);i=prior(data[i])}
 // Prefer the form that prompted reteaching. A later high score must not hide an earlier gap.
 const candidates=[p.check,p.review].filter(Boolean);
 const pick=candidates.find(a=>a.prompts)||candidates.find(a=>a.right<4&&a.rows.some(r=>!r.blank&&!r.correct))||
  candidates.reverse().find(a=>a.rows.some(r=>!r.blank&&!r.correct));
 const target=pick?.prompts?pick.rows.findIndex(r=>r.helped):pick?.rows.findIndex(r=>!r.correct&&!r.blank)??-1;
 const item=target>=0?l.items[target+(pick.form==='review'?5:0)]:l.guide;
 const response=pick?.rows[target];
 const prompt=!response?'Use a guided example. Wait for a response before prompting.':
  response.helped?'Try the prompted problem again. Wait for the first move before offering a clue.':
  'Ask how the learner started. If needed, try this prompt. '+cue(l.id,item,response.number);
 const cards=[
  ['Warm up',earlier[0]?.solo||l.model,'Ask for a familiar move. If this is hard, pause here.'],
  ['Focus',item,prompt],
  ['Mix in an older skill',earlier[1]?.retest||earlier[0]?.model||l.solo,'Change the task briefly before returning to the focus skill.'],
  ['Return to the focus',item.q===l.retest.q?l.solo:l.retest,'Ask without cues. This is practice, even when the answer is correct.']
 ];
 return '<h2 tabindex="-1">Small-group review</h2><div class="practice-report tools"><div><h3>Teach 2–6 learners</h3><p>Model together, check each learner privately and give different exit problems.</p></div>'+
  '<a class="link main" href="Groups.html#'+l.id+'" target="_blank" rel="noopener">Open group lesson ↗</a></div>'+
  '<h3>Quick review from this record</h3><p>Four teacher-led turns using the current lesson and earlier skills. Open the model only when you need it. These turns do not change scores.</p><div class="grid">'+
  cards.map(([name,x,note],i)=>'<aside><small>'+(i+1)+' · '+name+'</small><h2>'+x.q+'</h2><p>'+note+'</p><details><summary>Show model and prompts</summary>'+picture(x)+'<p>'+x.model+'</p>'+workedSteps(x)+'</details></aside>').join('')+
 '</div>'+guideNote(l,p)+'<div class="gap">'+row(button('Reteach with a pair','t-tab',false,'6'),button('Mix earlier skills','t-tab',false,'8'))+'</div><section class="gap"><h2>Across this session</h2><p>Review independent checks, later reviews and observations together. Select a lesson to inspect its evidence.</p>'+
 data.map((s,i)=>{
  const state=progress[i];
  if(!ev.started(state))return '';
  return '<div class="reviewItem">'+button(s.title,'t-lesson-tab',false,i+'|3')+'<p>Series '+state.formSet+' · Check · '+score(state.check)+'<br>Review · '+score(state.review)+'</p><p>'+recommend(s,state)+'</p></div>';
 }).join('')+'</section>';
}
registerActions({
 'cf-revisit':(_,arg)=>{const [k,i]=String(arg||'').split('|');revisit(k,Number(i))},
 'cf-remove':(_,arg)=>removeResult(arg),
 'cf-read':node=>readResult(node),
 'cf-manual':(_,arg)=>manualEntry(arg),
 'cf-retry':(_,arg)=>openRetry(arg),
 'cf-paper':(_,arg)=>{const [f,k]=String(arg||'').split('|');paperCheck(Number(f),k==='1')}
});

