// Standalone student controls. No answer key, score, network or persistent store.
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),all=sel=>Array.from(document.querySelectorAll(sel));
 const body=document.body,items=all('.problem'),answers=all('.response');
 const restorers=[];
 let files;
 // Snapshot the pristine student markup before enhancing it. Each save starts
 // from this same shell and copies only the whitelisted native form states.
 const blank=document.documentElement.cloneNode(true);
 const saved=all('[data-save]'),single=$('single'),pace=$('part-view'),menu=$('part-menu');
 let position=Number(body.dataset.position)||0;
 if(!Number.isInteger(position)||!items[position])position=0;
 const announce=(message,top=false)=>{
  $('top-note').textContent=top?message:'';
  $('notice').textContent=top?'':message;
 };
 const openAt=heading=>{
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'start'});
 };
 function appearance(){
  body.dataset.theme=$('theme').value;
  body.dataset.size=$('size').value;
  body.classList.toggle('words',$('word-mode').checked);
  body.classList.toggle('spaced',$('spaced').checked);
 }
 $('display').onclick=()=>{
  $('options').hidden=!$('options').hidden;
  $('display').setAttribute('aria-expanded',String(!$('options').hidden));
 };
 $('options').addEventListener('change',appearance);
 const reviewButtons=items.map((item,i)=>{
  if(item.hasAttribute('data-heading')){
   const title=document.createElement('h3');title.textContent=item.dataset.heading;$('list').append(title);
  }
  const button=document.createElement('button');
  button.type='button';button.onclick=()=>go(i,true);
  $('list').append(button);
  return button;
 });
 function responseValue(input){
  if(!input.matches('.picks'))return input.value;
  return Array.from(input.querySelectorAll('input:checked'),x=>x.value).join(',');
 }
 all('.clear-pick,.clear-step').forEach(button=>button.onclick=()=>{
  const group=button.closest('.picks,.step-picks');
  group.querySelectorAll('input').forEach(x=>x.checked=false);
  progress();group.querySelector('input').focus();
 });
 const hasEntry=input=>input.type==='checkbox'||input.type==='radio'?input.checked:
  input.tagName==='SELECT'?+input.value>0:input.value.trim()!=='';
 function progress(){
  let done=0,help=0;
  answers.forEach((input,i)=>{
   const filled=Boolean(responseValue(input).trim());
   const marked=$('help-'+(i+1)).checked;
   if(marked)help++;
   if(filled)done++;
   const started=Array.from(items[i].querySelectorAll('.step-fields input')).some(hasEntry);
   const onMat=Array.from(items[i].querySelectorAll('.mat [data-save]')).some(hasEntry);
   const notes=$('steps-'+(i+1))?.value.trim();
   const kept=!!items[i].querySelector('.place-kept')?.value;
   const partial=kept?'Step kept':started?'Steps started':onMat?'Mat started':notes?'Written work':'';
   const label=(i+1)+' · '+(filled?'Answered':partial?partial+' · No final answer':'Blank')+(marked?' · Help':'');
   const button=reviewButtons[i];
   if(button.textContent!==label){
    button.textContent=label;button.setAttribute('aria-label','Problem '+label);button.classList.toggle('filled',filled);
   }
  });
  const count=done+' of '+items.length+' answered'+(help?' · '+help+' marked for help':'');
  if($('count').textContent!==count)$('count').textContent=count;
  const summary=(done===items.length?'Every problem has an answer. ':count+'. ')+
   'Choose a problem to revisit it. Answers are not graded.';
  if($('summary').textContent!==summary)$('summary').textContent=summary;
  files?.update();
 }
 function go(i,focus=false){
  if(!Number.isInteger(i)||!items[i])return;
  stopReading();
  dismissPad?.();position=i;
  $('start').textContent='Go to problem '+(i+1);
  const one=pace?pace.value==='one':single.checked,part=pace?.value==='part';
  const group=items[i].dataset.part;
  if(menu)menu.value=group;
  items.forEach((item,j)=>item.hidden=one?i!==j:part&&item.dataset.part!==group);
  body.classList.toggle('one',one);
  body.classList.toggle('by-part',part);
  if(focus)openAt($('title-'+(i+1)));
 }
 (pace||single).onchange=()=>go(position);
 if(menu)$('part-go').onclick=()=>go(Number(menu.value),true);
 all('[data-move]').forEach(button=>button.onclick=()=>go(Number(button.dataset.move),true));
 all('[data-review]').forEach(button=>button.onclick=()=>{stopReading();openAt($('review-title'))});
 $('skip').onclick=e=>{e.preventDefault();go(position,true)};
 all('.problem .skip').forEach(link=>link.onclick=e=>{
  e.preventDefault();
  if(link.matches('.to-practice')){stopReading();openAt($(link.hash.slice(1)));return}
  const problem=link.closest('.problem'),group=problem.querySelector('.response');
  const input=link.matches('.to-steps')?problem.querySelector('.aid[data-aid="prompts"]:not([open]) summary,.step-fields input'):
   group.querySelector('input:checked')||group.querySelector('input')||group;
  input.focus({preventScroll:true});input.scrollIntoView({block:'center'});
 });
 $('start').onclick=()=>go(position,true);
 // Keep native Tab and Space behavior. Offer spatial navigation in the
 // ten-frames as well as a skip link before every mat.
 all('.mat').forEach(mat=>mat.addEventListener('keydown',event=>{
  if(event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||event.target.type!=='checkbox')return;
  const cells=Array.from(mat.querySelectorAll('input')),i=cells.indexOf(event.target);
  if(event.target.closest('.pair-board')){
   const next=PairedRows.move(i,event.key);
   if(next!==null){event.preventDefault();cells[next].focus()}
   return;
  }
  const row=event.target.closest('.frame')?5:1;
  const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:row,ArrowUp:-row}[event.key];
  if(!delta)return;
  event.preventDefault();cells[i+delta]?.focus();
 }));
 // Selections are the saved state. Dots, totals and the local undo history
 // are rebuilt here, separate from the final answer and the return record.
 for(const board of all('.counter-board')){
  const fields=Array.from(board.querySelectorAll('select')),history=[];
  const stock=board.dataset.stock===''?null:+board.dataset.stock,limit=+board.dataset.limit;
  const used=values=>values.reduce((sum,n)=>sum+n,0);
  const read=()=>fields.map(field=>+field.value);
  const status=board.querySelector('.counter-tally'),undo=board.querySelector('[data-counter=undo]');
  let counts=read();
  function paint(message='',visible=true){
   counts.forEach((n,j)=>{
    const field=fields[j],dots=field.closest('.counter-row').querySelector('.counter-dots');
    field.value=String(n);
    while(dots.childElementCount>n)dots.lastChild.remove();
    while(dots.childElementCount<n)dots.append(document.createElement('i'));
   });
   undo.setAttribute('aria-disabled',String(!history.length));
   const total=used(counts);
   status.replaceChildren(document.createTextNode(total+' placed'+(stock===null?'':' · '+(stock-total)+' left')));
   if(message){
    const update=document.createElement('span');update.className=visible?'counter-message':'sr';
    update.textContent=message;status.append(update);
   }
  }
  function move(next,j=-1){
   const index=next.findIndex(n=>n<0||n>limit);
   if(index>=0)return paint('Group '+(index+1)+(next[index]<0?' is empty.':' holds up to '+limit+'.'));
   if(stock!==null&&used(next)>stock){
    const left=stock-used(counts);
    return paint(left?'There are too few left for that move.':'Remove a counter to use it again.');
   }
   if(next.every((n,k)=>n===counts[k]))return;
   history.push(counts);if(history.length>50)history.shift();
   counts=next;
   board.closest('.aid')?.setAttribute('data-opened','');
   paint(j===-1?'':'Group '+(j+1)+' has '+counts[j]+'.',false);
   progress();
  }
  fields.forEach((field,j)=>field.addEventListener('change',()=>move(read(),j)));
  board.addEventListener('click',event=>{
   const action=event.target.closest('[data-counter]')?.dataset.counter;
   if(!action)return;
   if(action==='undo'){
    if(history.length){counts=history.pop();paint('Last move undone.');progress()}
   }else if(action==='clear')move(counts.map(()=>0));
   else if(action==='round')move(counts.map(n=>n+1));
   else{
    const j=fields.indexOf(event.target.closest('.counter-row').querySelector('select'));
    const next=counts.slice();next[j]+=action==='more'?1:-1;
    move(next,j);
   }
  });
  restorers.push(()=>{history.length=0;counts=read();paint()});
  paint();
 }
 // The worked example is separate from the student's mat. It is never saved
 // as a response, and a closed example remains silent.
 const demos=all('.place-example');
 for(const demo of demos){
  const steps=Array.from(demo.querySelectorAll('.place-slide'));
  const back=demo.querySelector('[data-demo=back]'),next=demo.querySelector('[data-demo=next]');
  const savedStep=Number(demo.dataset.exampleStep);
  let index=Number.isInteger(savedStep)&&steps[savedStep]?savedStep:0;
  function show(){
   demo.dataset.exampleStep=String(index);
   demo.parentElement.querySelector('.place-result').hidden=index!==steps.length-1;
   steps.forEach((step,i)=>step.hidden=i!==index);
   back.setAttribute('aria-disabled',String(!index));
   next.textContent=index===steps.length-1?'Start again':'Next step';
  }
  back.onclick=()=>{if(index){stopReading();index--;show()}};
  next.onclick=()=>{stopReading();index=(index+1)%steps.length;show()};
  restorers.push(()=>{index=0;show()});
  show();
 }
 // Only the student's chosen step and the current arrangement travel with
 // the file. The starting number alone is never counted as student work.
 for(const board of all('.place-board')){
  const find=selector=>board.querySelector(selector);
  const start=+board.dataset.start,places=+board.dataset.places||PlaceValue.placesFor(start),initial=PlaceValue.split(start,places);
  const step=find('.place-kept'),current=find('.place-now'),note=find('.place-note'),status=find('.place-status');
  const undo=find('[data-place=undo]'),keep=find('[data-place=keep]'),history=[];
  let now=PlaceValue.decode(current.value)||null;
  let kept=now?PlaceValue.decode(step.value)||null:null;
  function pieces(box,count,kind){
   if(!box)return;
   while(box.childElementCount>count)box.lastChild.remove();
   while(box.childElementCount<count){
    if(kind==='cube'||kind==='flat'){
     const span=document.createElement('span');
     span.className=kind==='cube'?'pv-cube':'pv-flat';
     span.textContent=kind==='cube'?'1000':'100';
     box.append(span);
    }else{
     const item=document.createElement(kind==='rod'?'i':'b');
     if(kind==='rod')for(let n=0;n<10;n++)item.append(document.createElement('b'));
     box.append(item);
    }
   }
  }
  function paint(message=''){
   const pair=now||initial;
   current.value=PlaceValue.encode(now);step.value=PlaceValue.encode(kept);
   board.querySelectorAll('.place-labels span').forEach((span,i)=>span.textContent=pair[i]);
   if(places===4){
    pieces(find('.thousands'),pair[0],'cube');pieces(find('.hundreds'),pair[1],'flat');
    pieces(find('.rods'),pair[2],'rod');pieces(find('.units'),pair[3],'unit');
   }else if(places===3){
    pieces(find('.hundreds'),pair[0],'flat');pieces(find('.rods'),pair[1],'rod');pieces(find('.units'),pair[2],'unit');
   }else{
    pieces(find('.rods'),pair[0],'rod');pieces(find('.units'),pair[1],'unit');
   }
   undo.setAttribute('aria-disabled',String(!history.length));
   note.hidden=!kept;
   note.querySelector('span').textContent=kept?'My step · '+PlaceValue.describe(kept):'';
   keep.textContent=kept?'Replace step':'Keep step';
   keep.setAttribute('aria-label',keep.textContent+', problem '+board.closest('.problem').id.split('-')[1]);
   const count=document.createElement('strong');
   count.textContent='Now · '+PlaceValue.describe(pair)+'. ';
   status.replaceChildren(count,document.createTextNode(PlaceValue.change(start,pair)));
   if(message){
    const update=document.createElement('span');update.className='place-message';
    update.textContent=message;status.append(update);
   }
  }
  function set(value,snapshot,message){
   history.push([now,kept]);if(history.length>50)history.shift();
   now=value;kept=snapshot;
   board.closest('.aid')?.setAttribute('data-opened','');
   paint(message);progress();
  }
  board.addEventListener('click',event=>{
   const action=event.target.closest('[data-place]')?.dataset.place;
   if(!action)return;
   const pair=now||initial;
   if(action==='undo'){
    if(history.length){[now,kept]=history.pop();paint('Undone.');progress()}
   }else if(action==='reset'){
    if(now)set(null,null,'Back at the start.');
   }else if(action==='keep')set(pair,pair,'Step kept. You can keep moving blocks.');
   else if(action==='drop'){set(now,null,'Step removed.');keep.focus()}
   else{
    const result=PlaceValue.move(pair,action);
    if(result.pair===pair)paint(result.message);
    else set(result.pair,kept,result.message);
   }
  });
  restorers.push(()=>{
   history.length=0;
   now=PlaceValue.decode(current.value)||null;
   kept=now?PlaceValue.decode(step.value)||null:null;
   paint();
  });
  paint();
 }
 if(document.querySelector('.group-board,.group-example'))enhanceGroupBoards(stopReading,restorers);
 if(document.querySelector('.trade-step'))enhanceTradeSteps(stopReading,restorers);
 if(document.querySelector('.digit-board'))enhanceDigitRows(stopReading,restorers);
 if(document.querySelector('.pair-board'))enhancePairedRows(progress,restorers);
 if(document.querySelector('.strip-board'))enhanceStripBoards(progress,stopReading,restorers);
 if(document.querySelector('.jump-board'))enhanceJumpLines(progress,stopReading,restorers);
 $('problems').addEventListener('focusin',e=>{
  const i=items.indexOf(e.target.closest('.problem'));
  if(i>=0){position=i;if(menu)menu.value=items[i].dataset.part;$('start').textContent='Go to problem '+(i+1)}
 });
 [...answers,...all('.step-fields input,.working textarea,.mat input[type=checkbox],.mat input[type=text]')].forEach(answer=>answer.addEventListener('input',progress));
 all('.help input').forEach(input=>input.addEventListener('change',progress));
 // Opening an optional support and explicitly asking for help are separate
 // choices. Only save which disclosures opened, without timing or key presses.
 const aids=all('details.aid');
 const opened=part=>part.open||part.hasAttribute('data-opened');
 const toolsIn=group=>group?Array.from(group.querySelectorAll('.aid')).filter(opened).map(part=>part.dataset.aid):[];
 function syncAid(part){
  if(part.open)part.setAttribute('data-opened','');
  const section=part.closest('section'),listen=section.querySelector(':scope > .row .listen');
  if(part.dataset.aid==='hint'){
   const ids=section.querySelector('.question').id+(part.open?' '+part.querySelector('.hint').id:'');
   listen.dataset.read=ids;
   section.querySelector('.response').setAttribute('aria-describedby',ids);
  }
  if(section.classList.contains('example')){
   const names=['model-question'];
   if($('aid-strategy-0')?.open)names.push('model-cue');
   if($('aid-solution-0').open)names.push('model');
   listen.dataset.read=names.join(' ');
  }
 }
 for(const part of aids){
  syncAid(part);
  part.addEventListener('toggle',()=>{stopReading();syncAid(part);files?.update()});
 }
 // In the print layout display full text, including line breaks in long
 // explanations. Reopen collapsed writing areas only while printing.
 let closed=[];
 const printFields=all('textarea, input[type=text], .counter-row select').map(input=>{
  const copy=document.createElement('span');copy.className='on-paper';
  if(input.closest('.working'))copy.style.setProperty('--rows',input.rows);
  input.after(copy);
  const sync=()=>{copy.textContent=input.value};
  sync();input.addEventListener('input',sync);
  return sync;
 });
 const dismissPad=attachMathPad(stopReading);
 window.addEventListener('beforeprint',()=>{
  stopReading();
  const usedTools=all('.problem .aid:not([open])').filter(d=>
   Array.from(d.querySelectorAll('[data-save]')).some(hasEntry));

  closed=all('.working:not([open])').concat(usedTools);
  closed.forEach(d=>d.open=true);
  printFields.forEach(sync=>sync());
 });
 window.addEventListener('afterprint',()=>{closed.forEach(d=>d.open=false);closed=[]});
 all('.print').forEach(button=>button.onclick=()=>window.print());
 // Inert data only. The teacher can read a saved copy as text without
 // opening it as a webpage. Replace this snapshot on every save.
 // Includes non-key metadata fields coordinated with packets_results_reader.js.
 function columnDiagFor(item,answerText){
  const board=item.querySelector('.digit-board');
  if(!board)return '';
  const marks=Array.from(board.querySelectorAll('input[data-line="0"]'),x=>x.value.trim()).filter(Boolean);
  const resCells=Array.from(board.querySelectorAll('input[data-line="3"]'),x=>x.value.trim());
  const rawRes=resCells.map(x=>x||' ').join('').trimStart();
  const cleanAns=String(answerText||'').replace(/,/g,'').trim();
  if(rawRes&&!/^\d+$/.test(rawRes))return 'incomplete_column_row';
  if(rawRes&&cleanAns&&/^\d+$/.test(cleanAns)&&rawRes.replace(/^0+(?=\d)/,'')!==cleanAns.replace(/^0+(?=\d)/,''))return 'column_answer_mismatch';
  if(marks.length)return 'regroup_mark_used';
  return '';
 }
 function returnedWork(){
  const rows=items.map((item,i)=>{
   const answer=responseValue(answers[i]);
   const parts=Array.from(item.querySelectorAll('[data-step-entry]'),field=>
    field.matches('.step-picks')?field.querySelector('input:checked')?.value||'':field.value);
   const mat=Array.from(item.querySelectorAll('.mat [data-save]'),input=>input.type==='checkbox'?input.checked:
    input.tagName==='SELECT'?Number(input.value):input.value);
   const matUsed=mat.some(v=>typeof v==='string'?v.trim()!=='':Boolean(v));
   const partsFilled=parts.filter(x=>typeof x==='string'&&x.trim()!=='').length;
   const prompt=(item.querySelector('.question')?.dataset.prompt||item.dataset.prompt||'').slice(0,180);
   const rowMatKind=item.dataset.matKind||body.dataset.matKind||'';
   const columnDiag=columnDiagFor(item,answer);
   return {
    answer,steps:$('steps-'+(i+1))?.value||'',help:$('help-'+(i+1)).checked,
    tools:toolsIn(item),parts,mat,prompt,matUsed,partsFilled,
    ...(rowMatKind?{matKind:rowMatKind}:{}),
    ...(columnDiag?{columnDiag}:{})
   };
  });
  return {
   format:'math-work/1',code:body.dataset.code,version:+body.dataset.version,support:body.dataset.support,
   name:$('name')?.value||'',date:$('date')?.value||'',example:toolsIn(document.querySelector('.example')),
   skillId:body.dataset.skillId||'',skillTitle:body.dataset.skillTitle||'',matKind:body.dataset.matKind||'',
   rows
  };
 }
 function applyRecord(data){
  stopReading();dismissPad(true);
  if($('name')){$('name').value=data.name;$('date').value=data.date}
  function disclosures(group,tools){
   group?.querySelectorAll('.aid').forEach(part=>{
    const used=tools.includes(part.dataset.aid);
    part.open=used&&Array.from(part.querySelectorAll('[data-save]')).some(hasEntry);
    part.toggleAttribute('data-opened',used);syncAid(part);
   });
  }
  disclosures(document.querySelector('.example'),data.example);
  items.forEach((item,i)=>{
   const {answer,steps,help,mat,parts,tools}=data.rows[i],input=answers[i];
   if(input.matches('.picks')){
    const selected=answer.split(',');
    input.querySelectorAll('input').forEach(field=>field.checked=selected.includes(field.value));
   }else input.value=answer;
   $('help-'+(i+1)).checked=help;
   const notes=$('steps-'+(i+1));
   if(notes){
    notes.value=steps;
    const panel=notes.closest('.working');
    panel.open=!!steps||panel.hasAttribute('data-start-open');
   }
   item.querySelectorAll('[data-step-entry]').forEach((field,j)=>{
    if(field.matches('.step-picks'))field.querySelectorAll('input').forEach(radio=>radio.checked=parts[j]===radio.value);
    else field.value=parts[j];
   });
   item.querySelectorAll('.mat [data-save]').forEach((field,j)=>{
    if(field.type==='checkbox')field.checked=mat[j];
    else field.value=String(mat[j]);
   });
   disclosures(item,tools);
  });
  // Rebuild each picture from the same fields used to reopen a saved page.
  // Clear abandoned moves so Undo cannot restore work replaced by the file.
  for(const refresh of restorers)refresh();
  for(const sync of printFields)sync();
  progress();
 }
 function download(blob,name){
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=name;
  body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function save(event){
  const copy=blank.cloneNode(true);
  copy.querySelector('#math-work').content.textContent=WorkRecord.encode(returnedWork());
  const cover=copy.querySelector('body');
  cover.dataset.position=String(position);
  // Keep print and script-free reopenings consistent with the controls.
  cover.dataset.theme=body.dataset.theme;cover.dataset.size=body.dataset.size;
  for(const mode of ['words','spaced'])cover.classList.toggle(mode,body.classList.contains(mode));
  const targets=copy.querySelectorAll('[data-save]');
  saved.forEach((input,i)=>{
   const target=targets[i];
   if(input.type==='checkbox'||input.type==='radio')target.toggleAttribute('checked',input.checked);
   else if(input.tagName==='SELECT')Array.from(target.options).forEach((opt,j)=>opt.toggleAttribute('selected',j===input.selectedIndex));
   else if(input.tagName==='TEXTAREA')target.textContent=(input.value.startsWith('\n')?'\n':'')+input.value;
   else target.setAttribute('value',input.value);
  });
  // Preserve only the current position in the learner's copy. A teacher
  // sees the disclosure choice, never a history of viewed steps.
  copy.querySelectorAll('.place-example').forEach((demo,i)=>demo.dataset.exampleStep=demos[i].dataset.exampleStep);
  const work=all('.working');
  copy.querySelectorAll('details.aid').forEach((part,i)=>{
   part.toggleAttribute('open',aids[i].open);
   part.toggleAttribute('data-opened',opened(aids[i]));
  });
  copy.querySelectorAll('.working').forEach((d,i)=>d.toggleAttribute('open',work[i].open||Boolean(work[i].querySelector('textarea').value)));
  const file=new Blob(['<!doctype html>\n',copy.outerHTML],{type:'text/html;charset=utf-8'});
  const name='My-math-'+body.dataset.code+'.html';
  const top=!!event.currentTarget.closest('header');
  try{download(file,name);files.kept()}
  catch{announce('Could not start the download. Try Save answers only or Print / PDF before leaving.',top);return}
  const message=file.size>WorkRecord.limit?'This copy is too large for teacher review. Try Save answers only or Print / PDF.':
   'Open it to continue. Save again after changes.';
  announce('Check Downloads for '+name+'. '+message,top);
 }
 all('.save').forEach(button=>button.onclick=save);
 all('.save-json').forEach(button=>button.onclick=()=>$('entries-save')?.click());
 // Optional local-only read-aloud (`localService === true`). Honors selected home language
 // voice when installed locally, otherwise falls back to a local English voice.
 let voice=null,reading=null,synth=null,speaking=null,selectedLang='';
 const listen=all('.listen,.digit-speak');
 function stopReading(){
  if(!reading)return;
  const button=reading;
  reading=speaking=null;
  button.textContent=button.dataset.idle||'Listen';button.setAttribute('aria-label',button.dataset.label);
  synth.cancel();
 }
 function read(button){
  if(button===reading){stopReading();return}
  stopReading();
  if(!voice)return;
  const fragments=button.dataset.read.split(' ').map($).filter(x=>!x.closest('details:not([open])'));
  const problem=button.closest('.worked-demo,.digit-readback')?null:button.closest('.problem'),step=problem?.querySelector('.practice-step');
  if(step)fragments.unshift(step);
  if(problem)fragments.unshift(...problem.querySelectorAll('.part-title,.part-instruction'));
  if(problem)for(const label of problem.querySelectorAll('.strip-instruction,.strip-status,.jump-instruction,.jump-status,.place-instruction,.counter-instruction,.pair-instruction,.amount-instruction,.group-instruction,.digit-instructions,.part-label,.part-option')){
   if(!label.closest('details:not([open])'))fragments.push(label);
  }
  const choices=problem?.querySelector('.picks');
  if(choices)fragments.push(...choices.querySelectorAll('legend,.pick-text'));
  const message=fragments.map(part=>{
   const fragment=part.cloneNode(true);
   fragment.querySelectorAll('[aria-hidden=true],.fraction-strip,.jump-line,.amount-map,.group-art,.digit-model,.place-controls,.place-slide[hidden],.place-result[hidden]').forEach(e=>e.remove());
   // Block boundaries have no spaces in textContent. Pause between
   // equations, proof lines and prompts instead of running them together.
   for(const node of fragment.querySelectorAll('p,li,.demo-compare strong,.demo-compare b,.place-slide')){
    if(node.textContent.trim())node.after(/[.?!]$/.test(node.textContent.trim())?' ':'. ');
   }
   return fragment.textContent.replace(/\s+/g,' ').trim();
  }).filter(Boolean).reduce((s,t)=>s+(s?/[.?!]$/.test(s)?' ':'. ':'')+t,'');
  const slowVoiceOn=()=>{
   try{
    if(document.documentElement&&document.documentElement.dataset&&document.documentElement.dataset.udlSlow==='1')return true;
    const raw=window.localStorage&&window.localStorage.getItem('alloflow-packets-udl/1');
    if(!raw)return false;
    const p=JSON.parse(raw,(k,v)=>(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v);
    return !!(p&&p.slow===true);
   }catch{return false}
  };
  const u=new SpeechSynthesisUtterance(message);
  u.voice=voice;u.lang=voice.lang;u.rate=slowVoiceOn()?0.85:.9;
  speaking=u;reading=button;button.textContent='Stop';button.setAttribute('aria-label','Stop reading');
  const finish=()=>{
   if(reading!==button||speaking!==u)return;
   reading=speaking=null;button.textContent=button.dataset.idle||'Listen';button.setAttribute('aria-label',button.dataset.label);
  };
  u.onend=finish;u.onerror=()=>{
   if(reading===button&&speaking===u){finish();announce('Read aloud is unavailable. Try Math in words under Display options.')}
  };
  try{synth.speak(u)}catch{u.onerror()}
 }
 function voices(){
  if(!synth)return;
  const local=synth.getVoices().filter(v=>v.localService===true);
  const langMatch=selectedLang?local.find(v=>new RegExp('^'+selectedLang+'(-|_|$)','i').test(v.lang)):null;
  voice=langMatch||local.find(v=>/^en(-|_|$)/i.test(v.lang))||null;
  listen.forEach(button=>button.hidden=!voice);
 }
 // 14-language bilingual student direction banner + math glossary toggle (static offline pack, zero AI)
 (function initBilingual(){
  const pack=typeof STUDIO_BILINGUAL==='object'&&STUDIO_BILINGUAL?STUDIO_BILINGUAL:null;
  const sel=$('bi-lang'),banner=$('bi-banner'),glossBtn=$('bi-gloss-btn'),glossPanel=$('bi-gloss-panel');
  if(!sel||!pack||!pack.langs){
   sel?.closest('.bi-studio-bar')?.setAttribute('hidden','');
   return;
  }
  Object.keys(pack.langs).forEach(code=>{
   const info=pack.langs[code];
   const opt=document.createElement('option');
   opt.value=code;opt.textContent=info.nativeName+' ('+info.name+')';
   sel.append(opt);
  });
  function paintBi(){
   const code=sel.value;
   selectedLang=code;
   voices();
   banner.replaceChildren();glossPanel.replaceChildren();
   if(!code||!pack.langs[code]){
    banner.hidden=true;glossBtn.hidden=true;glossPanel.hidden=true;
    glossBtn.setAttribute('aria-expanded','false');return;
   }
   const info=pack.langs[code];
   banner.dir=info.dir||'ltr';banner.lang=code;
   const h=document.createElement('strong');h.textContent=info.heading||'Directions';
   const p=document.createElement('p');p.textContent=info.intro||'';
   banner.append(h,p);banner.hidden=false;
   const terms=info.terms||[];
   glossBtn.hidden=!terms.length;
   glossBtn.textContent=(info.glossaryHeading||'Math glossary')+' ('+terms.length+')';
   if(terms.length){
    glossPanel.dir=info.dir||'ltr';glossPanel.lang=code;
    const ul=document.createElement('ul');ul.className='bi-gloss-list';
    terms.forEach(pair=>{
     const li=document.createElement('li');
     const en=document.createElement('strong');en.textContent=pair[0];
     const tr=document.createElement('span');tr.textContent=pair[1];
     li.append(en,document.createTextNode(' — '),tr);ul.append(li);
    });
    glossPanel.append(ul);
   }
  }
  sel.addEventListener('change',paintBi);
  glossBtn.onclick=()=>{
   const open=glossPanel.hidden;
   glossPanel.hidden=!open;glossBtn.setAttribute('aria-expanded',String(open));
  };
  paintBi();
 })();
 // Optional sealed QR return when teacher configured an AFPK1 public key.
 (function initQrReturn(){
  const btn=$('qr-seal-btn'),slot=$('qr-seal-slot'),status=$('qr-seal-status'),pk=body.dataset.qrPk;
  const qr=typeof STUDIO_QR==='object'&&STUDIO_QR?STUDIO_QR:(typeof AlloPacketQrCrypto==='object'?AlloPacketQrCrypto:null);
  if(!btn||!pk||!qr||!qr.sealResult)return;
  btn.onclick=()=>{
   try{
    const rec=returnedWork();
    const compact={format:rec.format,code:rec.code,version:rec.version,support:rec.support,name:rec.name,date:rec.date,
     skillId:rec.skillId,skillTitle:rec.skillTitle,matKind:rec.matKind,
     rows:rec.rows.map(r=>({answer:r.answer,help:r.help,matUsed:r.matUsed,partsFilled:r.partsFilled}))};
    const sealed=qr.sealResult(compact,pk);
    const token=typeof sealed==='string'?sealed:(sealed&&sealed.qrCode)||'';
    if(!token)throw Error('Could not seal work.');
    slot.replaceChildren();
    if(qr.qrImgEl){
     slot.append(qr.qrImgEl(token,{size:220,alt:'Sealed QR code for teacher review'}));
    }else{
     const pre=document.createElement('p');pre.className='small';pre.textContent='QR token ready: '+token.slice(0,28)+'…';
     slot.append(pre);
    }
    status.textContent='Sealed QR ready. Show this screen to your teacher to scan in Collect results by QR code.';
   }catch(e){
    status.textContent='Could not create sealed QR: '+(e&&e.message?e.message:'check key');
   }
  };
 })();
 files=attachWorkFiles({read:returnedWork,apply:applyRecord,download,visit:i=>i<0?openAt($('review-title')):go(i,true)});
 all('.identity input').forEach(field=>field.addEventListener('input',files.update));
 appearance();progress();go(position);
 body.classList.add('ready');
 window.addEventListener('pagehide',stopReading);
 try{
  if('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window){
   synth=window.speechSynthesis;
   listen.forEach(button=>{button.dataset.label=button.getAttribute('aria-label');button.onclick=()=>read(button)});
   voices();synth.addEventListener('voiceschanged',voices);
  }
 }catch{listen.forEach(button=>button.hidden=true)}
})();
