// Search uses only the built-in skill library and the local search field.
// Neither the query nor these teaching notes belong in a student export.
const SkillFinder=(()=>{
 const guide=createSkillGuide(sheets,SheetMath,skills,ContrastNotes);
 const $=id=>el('guide-'+id),dialog=$('dialog'),panel=$('detail');
 const query=$('query'),topic=$('topic'),list=$('list');
 const compact=matchMedia('(max-width:830px)');
 let focusRow=null,active=null,hit=null;
 const addIssue=()=>!current?'Finish or undo the current worksheet edit first.':
  current.number>1?'Switch to version 1 to add a problem.':
  current.cards.length>=24?'This worksheet has 24 problems. Remove one to add a problem.':'';
 const statement=(key,text)=>$(key).textContent=text;
 function mathLabel(id,text,words){
  const node=document.createElement('span');
  node.textContent=text;node.setAttribute('role','img');
  node.setAttribute('aria-label',words||DigitalSheet.words(text));
  $(id).replaceChildren(node);
 }
 function linked(key,label,row){
  const button=$(key),tag=document.createElement('span');
  tag.textContent=label;
  button.replaceChildren(tag,row.label);
  button.onclick=()=>{
   query.value='';topic.value='';refresh(row.id);
   seeDetail();
  };
 }
 function details(row){
  focusRow=row;
  active=guide.lesson(row);
  const {first,model,ask,correct,expected,show,review,next}=active;
  statement('name',row.label);statement('domain',guide.topics[row.topic]+' · Teacher notes');
  statement('notice','Look for a learner who '+row.notice[0].toLowerCase()+row.notice.slice(1));
  mathLabel('math',model.math,model.reading);
  statement('show',show);
  mathLabel('proof',model.proof);
  setSafeDom($('art'),SheetView.visual(model));
  mathLabel('task',first.q,first.reading);
  statement('ask',ask);
  $('look').open=false;
  statement('answer',expected);statement('correct',correct);
  linked('prior','Review',review);linked('next','Explore next',next);
  const why=addIssue(),spot=guide.placement(current,model,row);
  focusRow=spot.row;
  statement('add',spot.message&&spot.row?'Add fresh problem':'Add this problem');
  $('add').disabled=!!why||!focusRow;$('plan').disabled=!current;
  statement('action-note',why||spot.message||'Preview a five-problem lesson or add the model as a new question.');
  const activeButton=list.querySelector('[aria-pressed="true"]');
  activeButton?.setAttribute('aria-pressed','false');
  list.querySelector('[data-guide="'+row.id+'"]').setAttribute('aria-pressed','true');
  panel.scrollTop=0;
 }
 function seeDetail(){
  if(!active)return;
  dialog.classList.add('see-skill');
  panel.scrollTop=dialog.scrollTop=0;
  $('name').focus({preventScroll:true});
  if(!compact.matches&&dialog.scrollHeight>dialog.clientHeight)$('name').scrollIntoView({block:'nearest'});
 }
 function leaveDetail(){
  dialog.classList.remove('see-skill');
  dialog.scrollTop=0;
  const button=list.querySelector('[aria-pressed="true"]');
  (button||query).focus();
 }
 function buttonFor(row){
  const button=document.createElement('button'),small=document.createElement('span');
  button.dataset.guide=row.id;
  button.setAttribute('aria-pressed','false');button.setAttribute('aria-controls','guide-detail');
  small.textContent=row.notice;button.append(row.label,small);
  button.onclick=()=>{details(row);seeDetail()};
  return button;
 }
 function refresh(preferred){
  dialog.classList.remove('see-skill');
  const result=guide.search(query.value,topic.value),rows=result.rows;
  const n=rows.length;
  list.replaceChildren(...rows.map(buttonFor));
  list.hidden=$('jump').hidden=panel.hidden=!n;
  $('none').hidden=!!n;
  focusRow=active=hit=null;
  statement('count',n+(result.fraction?' fraction skill'+(n===1?'':'s'):result.exact?' exact match'+(n===1?'':'es'):' skill'+(n===1?'':'s')));
  if(!n){
   hit=result.fact||null;
   $('all').hidden=!result.total;
   $('custom').hidden=!hit;
   const block=addIssue()||(hit?guide.placement(current,hit).message:'');
   $('custom').disabled=!!block;
   statement('block',hit?block:'');
   statement('reason',result.total?'Try this search across all topics.':result.issue||
    (hit?hit.math+' is outside these skill ranges. You can write it as an individual equation.':
     'Try fewer words, a skill such as doubles, or a problem like 8 + ? = 10.'));
   return;
  }
  const row=rows.find(r=>r.id===preferred)||rows[0];
  details(row);
  list.scrollTop=0;
  if(preferred&&list.offsetWidth)list.querySelector('[aria-pressed="true"]').scrollIntoView({block:'nearest'});
 }
 function open(id=el('skill').value,show=false){
  if(dialog.open)return;
  query.value='';topic.value='';
  dialog.showModal();refresh(id);
  query.focus({preventScroll:true});dialog.scrollTop=0;
  if(show)seeDetail();
 }
 function clear(){
  query.value='';topic.value='';refresh();query.focus();
 }
 function add(row,fact){
  if(addIssue())return;
  dialog.close();
  editRow(-1);
  if(row){
   el('row-skill').value=row.id;chooseType('skill');
   chooseRange(guide.levelOf(row.id,row.pair),row.pair);
   el('type-skill').focus();
  }else{
   el('fact-a').value=fact.a;el('fact-b').value=fact.b;
   el('fact-op').value=fact.proof.split(' ')[1];
   el('blank').value=String(fact.math.split(' ').indexOf('□')/2);
   chooseType('own');el('type-own').focus();
  }
 }
 guide.topics.forEach((text,i)=>option(topic,text,i));
 el('open-guide').onclick=()=>open();
 $('back').onclick=leaveDetail;
 $('close').onclick=()=>dialog.close();
 $('clear').onclick=clear;
 $('jump').onclick=seeDetail;
 $('all').onclick=()=>{topic.value='';refresh();query.focus()};
 $('custom').onclick=()=>{if(hit)add(null,hit)};
 $('add').onclick=()=>{if(focusRow)add(focusRow)};
 $('plan').onclick=()=>{
  if(!active||!current)return;
  const d=active.settings;
  dialog.close();WorksheetPlanner.open(d);
 };
 query.oninput=topic.onchange=()=>refresh();
 query.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='ArrowDown'&&active){e.preventDefault();list.firstElementChild.focus()}
  if(e.key==='Enter'&&active){e.preventDefault();seeDetail()}
 };
 list.onkeydown=e=>{
  const b=e.target;
  const next=e.key==='ArrowDown'?b.nextElementSibling:e.key==='ArrowUp'?b.previousElementSibling||query:
   e.key==='Home'?list.firstElementChild:e.key==='End'?list.lastElementChild:null;
  if(next){e.preventDefault();next.focus()}
 };
 dialog.addEventListener('cancel',e=>{
  if(compact.matches&&dialog.classList.contains('see-skill')){
   e.preventDefault();leaveDetail();
  }
 });
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  query.value='';list.replaceChildren();focusRow=active=hit=null;
 });
 if(help==='find'&&start===target&&location.hash.slice(1).split('/').length===2)open(start,true);
 return {open};
})();
