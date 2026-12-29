// Each lesson has two series of assessments. Views read one series at a time from the same learner.
const formName=k=>k==='check'?'Independent check':'Delayed review';
const origin=a=>a.kind==='paper'?'Teacher entry':'Student packet';
function outcomeLabel(v){return ({alone:'Independent',help:'Needed help',unclear:'Unclear'})[v]||'Not observed'}
const stripLegend='<p class="muted score-legend">✓ Correct &nbsp; × Incorrect &nbsp; P Prompted &nbsp; — Unanswered</p>';
function activeLesson(i=current){return ev.lessonFor(data[i],progress[i])}
function chooseSeries(set,page=tab,freshTry=false){
 const p=progress[current];
 if(el('taken')&&p.formSet!==set&&!confirm('Leave the unfinished entry and switch series? Only recorded answers are kept.'))return;
 ev.changeSeries(p,set);
 selectLesson(current,page);
 if(freshTry)stage(2);
}
function seriesPicker(p){
 return '<div class="series-switch"><small>Check series</small><div role="group" aria-label="Check series">'+
  ['A','B'].map(set=>'<button type="button" aria-pressed="'+(p.formSet===set)+'" data-act="pg-series" data-arg="'+set+'" '+
   (p.formSet===set?'disabled':'')+'>Series '+set+'</button>').join('')+'</div></div>';
}
function followAction(p){
 if(p.formSet==='A'&&!ev.hasEvidence(p.other))return button('Try a Series B example','pg-series',false,'B|1|1');
 return button('Compare both series','t-tab',false,'7');
}
function availability(s){
 if(s.assisted)return 'Teaching help reported. Treat the scores as supported.';
 if(!s.check&&!s.review)return 'No results yet.';
 if(s.check?.skips||s.review?.skips)return 'Check access for unanswered items.';
 if(s.check?.prompts||s.review?.prompts)return 'Prompted answers are excluded from credit.';
 if(!s.check)return 'Awaiting a matching check.';
 if(!s.review)return s.check.date?'Review from '+ev.plusDays(s.check.date,1)+'.':'Give the review on a later day.';
 if(!ev.canConfirm(s))return 'The review must follow the check date.';
 return s.confirmed?'Same learner and independent conditions confirmed.':'Confirm the learner, dates and independence.';
}
function itemStrip(a){
 if(!a)return '<div class="no-result">Awaiting results</div>';
 return '<div class="item-strip">'+a.rows.map((r,i)=>{
  const [state,label,mark]=r.blank?['blank','Unanswered','—']:r.helped?['hint','Prompted','P']:
   r.correct?['right','Correct','✓']:['miss','Incorrect','×'];
  return '<div class="mark mark-'+state+'" role="img" aria-label="Item '+(i+1)+' · '+label+'" title="Item '+(i+1)+' · '+label+'">'+
   '<span>'+(i+1)+'</span> '+mark+'</div>';
 }).join('')+'</div>';
}
function seriesPanel(l,p,set,print=false,readOnly=false){
 const s=ev.series(p,set),view=ev.lessonFor(l,s),active=p.formSet===set;
 const forms=['check','review'].map(k=>{
  const a=s[k],offset=k==='review'?5:0;
  const info=a&&!print?'<details><summary>Read the five responses</summary><ol>'+a.rows.map((r,i)=>{
   const c=view.items[offset+i];
   return '<li>'+c.q.replace('__','□')+'<br><span class="muted">'+(r.blank?'Unanswered':'Response '+r.number+(r.helped?' with a prompt':''))+' · Expected '+c.n+'</span></li>';
  }).join('')+'</ol></details>':'';
  return '<div class="series-form"><div class="score-head"><b>'+formName(k)+'</b>'+
    (a?'<strong>'+a.right+' / 5</strong>':'')+'</div>'+itemStrip(a)+
    (a?'<div class="muted">'+(a.date||'Day unavailable')+' · '+origin(a)+'</div>':'')+info+'</div>';
 }).join('');
 const count=s.attempts.length;
 let actions='';
 if(!print&&!readOnly){
  const go=(label,page,fresh=false)=>button(label,'pg-series',page===3&&!!count,set+'|'+page+(fresh?'|1':''));
  actions='<div class="row gap">'+go('Files '+set,2)+go('Results '+set,3)+go('Fresh try '+set,1,true)+'</div>'+historyList(s);
 }
 return '<section class="series-panel'+(active?' active-series':'')+'"><small>'+(set==='A'?'Original':'Follow-up')+(active?' · Selected':'')+'</small>'+
  '<h3>Series '+set+'</h3>'+forms+'<p class="conditions">'+availability(s)+'</p>'+
  '<div class="observation-list">'+[['Strategy',s.demo],['Story',s.transfer],['Later story',s.later]].map(([label,v])=>
   '<div><span>'+label+'</span><strong>'+outcomeLabel(v)+'</strong></div>').join('')+'</div>'+actions+'</section>';
}
function patternComparison(l,p){
 const comparisons=['A','B'].map(set=>{
  const s=ev.series(p,set);
  return {...ev.patterns(l,s),assisted:s.assisted};
 });
 const questions=l.paths.map((path,i)=>{
  if(!comparisons.some(a=>a.hits[i].length))return '';
  const details=comparisons.map((a,j)=>{
   const label=j===0?'A':'B';
   return '<span><b>'+label+'</b> · '+(a.assisted?'Help reported':!a.observed?'No independent responses':a.hits[i].length+' of '+a.observed+' matched')+'</span>';
  }).join('');
  return '<div class="contrast-note"><div class="row">'+details+'</div><h3>'+path.ask+'</h3><p>Look for responses matching '+path.match+'. Ask how the learner arrived at the number.</p></div>';
 }).join('');
 if(!questions)return '';
 return '<section class="gap"><h3>Questions to investigate</h3><p>Counts use the current forms in each series. Prompted, skipped and ambiguous answers cannot create a match.</p>'+questions+'</section>';
}
function comparison(print=false){
 const l=data[current],p=progress[current];
 const intro='The forms sample the same skill with different questions. Some number facts recur. Difficulty can differ, so use the responses and explanations to plan instruction.';
 const legend=stripLegend;
 const grid='<div class="grid series-grid">'+['A','B'].map(set=>seriesPanel(l,p,set,print)).join('')+'</div>';
 if(print)return '<div class="comparison-print"><small>Teacher copy · Record '+profile.series.slice(0,6)+' · '+ev.day()+'</small>'+
  '<h1>'+l.title+'</h1><p>'+l.goal+'</p>'+legend+grid+
  '<p>'+intro+'</p><h2>Series '+p.formSet+' · Next step</h2><p>'+ev.plan(l,p,data).note+'</p>'+
  (p.rounds.length?'<p>Practice · '+p.rounds.at(-1).date+' · '+roundAdvice(p.rounds.at(-1))+'</p>':'')+
  '<p>Observation ______________________________________________________</p></div>';
 return '<div class="tools"><h2 tabindex="-1">Compare the two check series</h2>'+row('<a href="Example.html" target="_blank" rel="noopener">See a worked example ↗</a>',button('Print progress','pg-print'))+'</div>'+
  '<p>'+intro+'</p>'+legend+grid+patternComparison(l,p)+
  '<section class="gap"><h3>Shared teaching history</h3><p>Starting skills, guided steps and paired practice stay with the lesson. Each series has separate checks, observations and review dates.</p>'+
  (p.round?button('Resume reteaching','t-tab',false,'6'):'')+guideNote(l,p)+pathHistory(l,p)+storyPlan(l.id)+mixPlanNote(l.id)+
  row(button('Open next steps','t-tab',true,'5'),button('Reteach a step','t-tab',false,'6'))+'</section>';
}
function progressView(){return comparison()}
function printProgress(){setSafeDom(el('paper'),comparison(true));window.print()}
registerActions({
 'pg-series':(_,arg)=>{const [set,page,fresh]=String(arg||'').split('|');chooseSeries(set,page!==undefined&&page!==''?Number(page):tab,fresh==='1')},
 'pg-print':()=>printProgress()
});
