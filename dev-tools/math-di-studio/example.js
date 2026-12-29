// Read-only rehearsal. This page has no student result reader, record controls or storage.
const ev=MathEvidence;
document.title='Teacher example · Make ten to add';
const sample=ev.fresh(data),samplePath=data.paths[0];
function enterExample(form,date,answers,mask=0){
 ev.add(sample,ev.decodeAttempt(ev.lessonFor(data,sample),[form,'paper',date,'',answers,mask]));
}
enterExample('check','2026-09-14',[10,10,10,12,11]);
enterExample('review','2026-09-16',[10,10,13,12,11]);
sample.demo='help';sample.transfer='unclear';
ev.changeSeries(sample,'B');
enterExample('check','2026-09-21',[13,17,14,16,11],2);
enterExample('review','2026-09-23',[14,15,13,12,11]);
sample.demo='alone';sample.transfer='alone';
const stages=['Read the work','Teach the difference','Check again'];
const advanceExample=(text,i)=>button(text,'ex-step',true,i);
function exampleStep(i){
 setSafeDom(el('top'),'<small>Teacher example · Fictional responses · Contains answers</small><h1>Make ten to add</h1>'+
  '<nav aria-label="Worked example">'+stages.map((name,j)=>'<button type="button" '+(i===j?'aria-current="page"':'')+' data-act="ex-step" data-arg="'+j+'">'+(j+1)+' · '+name+'</button>').join('')+'</nav>');
 let body='';
 if(i===0){
  const a=ev.series(sample,'A'),hits=ev.patterns(data,a).hits[0].length;
  body='<h2 tabindex="-1">Why might a learner keep answering ten?</h2>'+stripLegend+'<div class="grid series-grid">'+seriesPanel(data,sample,'A',false,true)+
   '<aside><small>Listen before correcting</small><h3>'+hits+' of 10 answers were ten</h3>'+
   '<p>Look at the first check item. The learner wrote 10 for 9 + 6. The number alone cannot tell us which step was hard.</p>'+
   '<blockquote>Show me how you got ten. Where did the six counters go?</blockquote>'+
   '<details><summary>Read the learner’s explanation</summary><p>“I moved one into the empty space. Now the frame is full, so I stopped.”</p>'+
   '<p>One counter moved. Five still sit outside. Try a pair where the first sum ends at ten and the second goes beyond ten.</p></details>'+
   advanceExample('See the teaching pair',1)+'</aside></div>';
 }else if(i===1){
  const second=samplePath.cards[1];
  body='<h2 tabindex="-1">Keep the eight. Change how many join it.</h2>'+
   '<p>Model the first example. Pause before the second, give a response signal and ask what changed.</p><div class="grid">'+
   pairProblem(samplePath,0,true,false,true)+'<article><small>Second example</small><h3 class="pair-text">'+second.q+'</h3>'+
   '<details><summary>Reveal the counters</summary>'+pairProof(second)+'</details></article></div>'+
   '<section class="gap"><blockquote>'+second.contrast+'</blockquote><p>Hide the model. Ask for the whole problem again. Switch briefly to 10 + 6, then try a story with different numbers. Keep this practice separate from the scores.</p>'+
   row('<a class="link" href="Board.html#bridge/1/1" target="_blank" rel="noopener">Project this pair ↗</a>',advanceExample('Review the follow-up',2))+'</section>';
 }else{
  body='<h2 tabindex="-1">What still needs an independent check?</h2>'+stripLegend+'<div class="grid series-grid">'+
   seriesPanel(data,sample,'A',false,true)+seriesPanel(data,sample,'B',false,true)+'</div>'+
   '<section class="gap"><h3>Look at item 2 in the Series B check</h3>'+
   '<p>The learner gave the correct total for 8 + 9 after a hint. P records the prompt. Four answers earned independent credit.</p>'+
   '<details><summary>Does the 5 out of 5 on the review settle it?</summary><p>The review is encouraging. The earlier check still needed a hint. Try a different example without a model. Ask how the learner kept track of the extra ones before deciding what to teach next.</p></details>'+
   '<p>These forms differ in content. The scores alone cannot measure how much the learner has grown.</p>'+
   '<p>Try a six-turn review with making ten, completing a ten and building teen numbers. It opens in a fresh teacher session without these fictional responses.</p>'+
   row(button('Start the example again','ex-step',false,0),'<a class="link main" href="Start.html#mixed" target="_blank" rel="noopener">Try mixed review ↗</a>',
    '<a class="link" href="Students/Mixed-practice.html" target="_blank" rel="noopener">Try as a student ↗</a>','<a class="link" href="Start.html">Open Studio</a>')+'</section>';
 }
 setSafeDom(el('view'),body);
 el('foot').textContent='This example is separate from teacher records. The numbers and responses are fictional. Keep this page with the teacher.';
 focusTitle();
}
registerActions({'ex-step':(_,arg)=>exampleStep(Number(arg))});
exampleStep(0);
