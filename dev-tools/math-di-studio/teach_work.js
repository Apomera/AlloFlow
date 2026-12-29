// Teacher-only controls. A projection has no scripts, no opener and no
// access to the editor. It receives one public frame at a time.
const worksheetTeach=(()=>{
 const teach=createWorksheetTeaching(SheetMath,SheetView,DigitalSheet,ClassVisual);
 const dialog=el('teach-dialog'),full=el('teach-here-view'),body=dialog.querySelector('.teach-body');
 const panel=el('teach-panel'),publicPanel=el('teach-here-panel'),paper=el('teach-paper');
 const preview=el('teach-preview'),slide=el('teach-here-slide'),jump=el('teach-jump'),list=el('teach-list');
 const guide=el('teach-key'),mark=el('teach-repeat');
 let s=null,plan=null,finish=null,summary=false,mirror=null,projectPoll=0,printing=false;
 const node=(tag,text,style)=>{
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(style)n.className=style;
  return n;
 };
 const version=()=>plan.title+(plan.number?' · Version '+plan.number:'')+' · '+plan.code;
 const status=(message,issue=false)=>{
  el('teach-status').textContent=message;el('teach-status').classList.toggle('issue',issue);
 };
 const currentFrame=()=>teach.board(summary?{paused:true}:teach.frame(s,plan));
 function focusFirst(where){
  const target=where.querySelector('button:not([disabled]):not([hidden])');
  if(target)target.focus({preventScroll:true});
 }
 // Private marks and cursor menus should not re-announce a class question.
 const lastFrame=new WeakMap();
 function paint(root,html){
  if(root.firstChild&&lastFrame.get(root)===html)return false;
  setSafeDom(root,html);lastFrame.set(root,html);return true;
 }
 function setScreen(html){
  paint(preview,html);
  if(full.open)paint(slide,html);
  if(mirror&&connected()&&paint(mirror.root,html)){
   // A new step starts at the top. A private rating leaves the scroll alone.
   mirror.win.scrollTo(0,0);
  }
 }
 function connected(){
  try{
   return !!(mirror&&!mirror.win.closed&&mirror.win.document===mirror.doc&&mirror.root.isConnected);
  }catch{return false}
 }
 function disconnect(close){
  clearInterval(projectPoll);
  if(close&&connected()){
   try{
    mirror.root.replaceChildren();mirror.win.close();
   }catch{}
  }
  mirror=null;
  el('teach-project').textContent='Open class window ↗';
  el('teach-here').disabled=false;
  el('teach-print').disabled=false;
 }
 function project(){
  if(mirror){
   disconnect(true);status('Class window disconnected. You can teach here or open it again.');return;
  }
  let win,doc;
  try{
   win=window.open('about:blank','_blank','popup=yes,width=1160,height=760,resizable=yes,scrollbars=yes');
   if(!win)throw Error();
   win.opener=null;
   doc=win.document;
   const policy=doc.createElement('meta');
   policy.httpEquiv='Content-Security-Policy';
   policy.content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'";
   const meta=doc.createElement('meta');meta.name='viewport';meta.content='width=device-width,initial-scale=1';
   const css=doc.createElement('style');css.textContent=el('class-style').textContent;
   doc.documentElement.lang='en';doc.title='Class view · Math practice';
   doc.head.append(policy,meta,css);
   doc.body.className='class-screen';
   const root=doc.createElement('main');root.className='class-space';
   root.setAttribute('aria-label','Class question');root.setAttribute('aria-live','polite');root.setAttribute('aria-atomic','true');
   const header=doc.createElement('header'),title=doc.createElement('h1');
   title.textContent='Math practice';header.className='class-sr';header.append(title);
   doc.body.replaceChildren(header,root);
   mirror={win,doc,root};
   win.addEventListener('keydown',shortcut);
   projectPoll=setInterval(()=>{
    if(connected())return;
    disconnect(false);status('Class window closed. Continue here or reopen it.');
   },700);
   el('teach-project').textContent='Close class window';
   el('teach-here').disabled=el('teach-print').disabled=true;
   s.paused=true;render();
   status('Share only the class window. Move it to the class display, then select Resume here. Esc blanks the class screen.');
  }catch{
   if(mirror)disconnect(true);
   else if(win&&doc){try{if(win.document===doc)win.close()}catch{}}
   status('A separate window was unavailable. Use this screen to teach without a pop-up.',true);
  }
 }
 function openHere(){
  if(!s||summary||mirror)return;
  s.paused=true;
  full.showModal();render();
  publicPanel.querySelector('[data-teach="pause"]').focus({preventScroll:true});
  full.scrollTop=0;
 }
 function leaveHere(){
  if(!full.open)return;
  s.paused=true;slide.replaceChildren();full.close();
  render();status('Back at the private controls. Select Resume to continue.');
  el('teach-here').focus({preventScroll:true});
 }
 function keyboardTarget(event){
  return !event.defaultPrevented&&!event.repeat&&!event.altKey&&!event.ctrlKey&&!event.shiftKey&&!event.metaKey&&
   !/^(INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(event.target.tagName);
 }
 function shortcut(e){
  if(!s||summary||e.key!=='Escape'&&!keyboardTarget(e))return;
  if(e.key==='Escape'){
   e.preventDefault();blank();return;
  }
  if(s.paused)return;
  const name={ArrowRight:'next',ArrowLeft:'previous'}[e.key];
  if(name){e.preventDefault();run(name)}
 }
 function blank(){
  if(!s)return;
  s.paused=true;render();
  const host=full.open?publicPanel:panel;
  if(document.hasFocus())host.querySelector('[data-teach="pause"]').focus({preventScroll:true});
 }
 function controls(host,entry,moves,order){
  const isBreak=entry.kind==='break',last=s.cursor===order.length-1;
  const button=name=>host.querySelector('[data-teach="'+name+'"]');
  const pause=button('pause');
  pause.textContent=s.paused?'Resume':'Blank screen';
  const nav=host.querySelector('.teach-progress');
  nav.hidden=s.paused;
  host.querySelector('.teach-practice').hidden=s.paused||isBreak;
  button('previous').disabled=!s.cursor;
  button('next').textContent=last?(full.open?'Finish':'Review lesson'):
   order[s.cursor+1].kind==='break'?'Take a pause':order[s.cursor+1].kind==='example'?'Next example':'Next problem';
  const signal=button('signal');
  signal.hidden=isBreak||entry.kind==='example';
  signal.textContent=s.signal?'Think again':'Signal to respond';
  signal.setAttribute('aria-pressed',String(s.signal));
  const more=button('more');
  more.hidden=isBreak||moves.length<2;
  more.textContent=moves[s.part+1]?.button||'Hide steps';
  button('less').disabled=!s.part;
  button('model').hidden=!moves.some(m=>m.kind==='solution');
  button('model').disabled=moves[s.part]?.kind==='solution';
  for(const name of ['words','large','pictures'])button(name).setAttribute('aria-pressed',String(s[name]));
 }
 function keyLines(card,entry){
  const {cue,steps,repair,check}=teach.script(card);
  const lines=[['Model the move',repair]];
  const pair=entry?.kind==='example'&&entry.index>=0?plan.cards[entry.index]:card;
  if(pair.demo?.id===pair.id){
   const guidance=ContrastNotes.pair(pair);
   if(guidance){
    lines.unshift(card.demonstration?['Ask first',guidance.ask]:['Compare',guidance.compare]);
    lines.push(['Look for',card.demonstration?guidance.example:guidance.practice]);
   }
  }
  if(cue)lines.push(['Cue',cue]);
  steps.forEach((p,i)=>lines.push(['Step '+(i+1),p.q+(p.options?' · '+p.options.join(' / '):'')+' · '+(p.answer||'Discuss together')]));
  if(teach.charted(card))for(const step of DigitRows.stages(card).slice(1))lines.push([step.title,step.words]);
  lines.push(['Key',SheetView.keyAnswer(card)]);
  if(card.proof)lines.push(['Show',card.proof]);
  if(card.explain)lines.push(['Explain the move',card.explain]);
  if(card.method)lines.push(['Explain',card.method]);
  if(card.written||card.customPrompts)lines.push(['Keep private','Read your own response aloud if appropriate. Authored step keys and free-text answers stay off the class screen.']);
  lines.push(['Check',check]);
  return lines;
 }
 function privatePanel(entry,card,order){
  const assess=teach.question(entry);
  el('teach-coach').textContent=teach.coaching(s,plan);
  guide.hidden=!card;
  el('teach-lines').replaceChildren();
  if(card)for(const [title,text] of keyLines(card,entry)){
   const p=node('p');p.append(node('strong',title),text);el('teach-lines').append(p);
  }
  el('teach-record').hidden=!assess;
  if(!assess)return;
  const note=s.notes[entry.index],first=entry.kind==='first';
  el('teach-note-label').textContent=first?'First try':'Later try';
  for(const b of el('teach-ratings').children)b.setAttribute('aria-pressed',String(note[entry.kind]===b.dataset.rating));
  el('teach-clear').disabled=!note[entry.kind];
  el('teach-repeat-label').hidden=!first;
  mark.checked=note.repeat;mark.disabled=note.reached;
  const later=order.findIndex(x=>x.kind==='later'&&x.index===entry.index);
  const where=order.slice(s.cursor+1,later).filter(x=>x.kind==='first').length>=2?
   'after two other problems':'after a short break';
  el('teach-later').textContent=first?
   (note.reached?'Later try · '+(teach.ratings[note.later]||'Unmarked'):
    note.repeat?'Returns '+where+'.':'With help or Try again will schedule a return.'):
   'First try · '+(teach.ratings[note.first]||'Unmarked');
 }
 function render(){
  if(!s)return;
  const order=teach.sequence(s),entry=order[s.cursor],card=teach.getCard(plan,entry);
  const moves=card?teach.moves(card):[];
  jump.replaceChildren(...order.map((entry,i)=>{
   const part=teach.getCard(plan,entry)?.section;
   return new Option((i+1)+' · '+teach.label(entry)+(part?' · '+part.title:''),String(i));
  }));
  jump.value=String(s.cursor);
  controls(panel,entry,moves,order);
  if(full.open)controls(publicPanel,entry,moves,order);
  el('teach-here-exit').hidden=!s.paused;
  privatePanel(entry,card,order);
  setScreen(currentFrame());
 }
 function run(action){
  if(!s||summary)return;
  const here=full.open,host=here?publicPanel:panel;
  const focused=document.activeElement;
  if(action==='next'&&s.cursor===teach.sequence(s).length-1){
   if(here)blank();else review();
   return;
  }
  if(action==='more'&&s.part===teach.moves(teach.getCard(plan,teach.current(s))).length-1)action='clean';
  const before=s.cursor;
  teach.event(s,plan,action);
  render();
  if(here)full.scrollTop=0;
  else if(before!==s.cursor)body.scrollTop=0;
  if(focused&&host.contains(focused)&&(focused.disabled||focused.closest('[hidden]'))){
   const fallback=host.querySelector(s.paused?'[data-teach="pause"]':'[data-teach="next"]');
   fallback.focus({preventScroll:true});
  }
 }

 const chosen=()=>Array.from(list.querySelectorAll('input:checked'),input=>Number(input.value));
 function count(){
  const n=chosen().length;
  el('teach-total').textContent=n+' of '+s.order.length+' selected';
  el('teach-follow').disabled=!n;
 }
 function pick(indices){
  for(const input of list.querySelectorAll('input'))input.checked=indices.includes(Number(input.value));
  count();
 }
 function observation(i){
  const note=s.notes[i];
  return 'First try · '+(teach.ratings[note.first]||'Unmarked')+(note.repeat?
   '     Later try · '+(teach.ratings[note.later]||(note.reached?'Unmarked':'Still to come')):'');
 }
 function review(){
  if(!s||full.open)return;
  summary=true;s.paused=true;
  setScreen(currentFrame());
  el('teach-here').disabled=el('teach-project').disabled=true;
  if(mirror){disconnect(true);el('teach-here').disabled=true}
  el('teach-run').hidden=true;el('teach-end').hidden=false;
  list.replaceChildren(...s.order.map(i=>{
   const c=plan.cards[i],item=node('li'),check=node('input'),label=node('label',undefined,'check');
   check.type='checkbox';check.value=String(i);
   label.append(check,node('span','Problem '+(i+1)+(c.section?' · '+c.section.title:'')+' · '+c.q));
   item.append(label,node('div',observation(i)));
   return item;
  }));
  pick(teach.targets(s));
  status('Only the questions you select go to follow-up planning. Teaching marks stay here.');
  el('teach-end-title').focus({preventScroll:true});body.scrollTop=0;
 }
 function back(){
  summary=false;el('teach-end').hidden=true;el('teach-run').hidden=false;
  el('teach-here').disabled=el('teach-project').disabled=false;
  status('Select Resume to continue. Reopening the lesson review uses your teaching marks.');
  render();panel.querySelector('[data-teach="pause"]').focus({preventScroll:true});
  body.scrollTop=0;
 }
 function teacherGuide(){
  const header=node('div');
  header.append(node('small','AlloFlow Packets · Teacher guide · Private'),node('h1',version()),
   node('p','Model one move. Ask the question, pause and signal together. Accept a spoken, written, pointed or AAC response.'),
   node('p','If needed, show the move, repeat it together and ask again without the cue. Return to the problem after two others or a short break.'));
  paper.append(header);
  for(const entry of teach.sequence(s)){
   const section=node('section',undefined,'teach-row');
   if(entry.kind==='break'){
    section.append(node('strong','Pause · Take a short break before asking again.'));
    paper.append(section);continue;
   }
   const card=teach.getCard(plan,entry);
   const use=entry.kind==='first'&&card.step&&card.section?.title!==SheetView.stepLabel(card)?' · '+SheetView.stepLabel(card):'';
   section.append(node('small',teach.label(entry)+use+' · Private · '+plan.code));
   if(card.section)section.append(node('p',[card.section.title,card.section.directions].filter(Boolean).join(' · ')));
   section.append(node('h2',card.q.replaceAll('□','[   ]')));
   if(card.options)section.append(node('p',card.options.map((value,i)=>'ABCD'[i]+'. '+value).join('    ')));
   const rows=keyLines(card,entry);
   for(const [title,line] of rows){
    if(title==='Keep private'||entry.kind==='later'&&!['Key','Check'].includes(title))continue;
    const p=node('p');p.append(node('strong',title+' · '),line);section.append(p);
   }
   if(teach.question(entry)){
    const mark=s.notes[entry.index][entry.kind];
    const text=Object.entries(teach.ratings).map(([id,value])=>(id===mark?'[X] ':'[   ] ')+value).join('      ');
    section.append(node('p',text+'     Observation ____________________','teach-checks'));
   }
   paper.append(section);
  }
 }
 function printable(){
  if(!s)return;
  paper.replaceChildren();
  if(printing&&!full.open&&!mirror)teacherGuide();
  else{
   const surface=node('div',undefined,'class-space');
   setSafeDom(surface,currentFrame());paper.append(surface);
  }
 }
 function close(){
  if(!s)return;
  disconnect(true);
  if(full.open)full.close();
  s=plan=finish=null;
  printing=summary=false;
  dialog.close();delete document.body.dataset.teaching;
  for(const elem of [paper,preview,slide,list,jump,el('teach-lines')])elem.replaceChildren();
  for(const id of ['teach-coach','teach-status','teach-code','teach-later','teach-total'])el(id).textContent='';
  for(const b of el('teach-ratings').children)b.setAttribute('aria-pressed','false');
  mark.checked=false;
 }
 function start(versionPlan,selection,callback){
  if(!versionPlan||!versions.includes(versionPlan)||dialog.open)return;
  plan=versionPlan;s=teach.begin(plan,selection);finish=callback;
  guide.open=false;summary=false;
  el('teach-here').disabled=el('teach-project').disabled=el('teach-print').disabled=false;
  el('teach-end').hidden=true;el('teach-run').hidden=false;
  el('teach-code').textContent=version()+' · '+s.order.length+(s.order.length===1?' question':' questions');
  document.body.dataset.teaching='true';
  status('Show a question, wait and signal together. Use the arrows to move. Esc blanks the screen.');
  render();dialog.showModal();body.scrollTop=0;el('teach-heading').focus({preventScroll:true});
 }
 for(const host of [panel,publicPanel]){
  host.append(el('teach-controls').content.cloneNode(true));
  host.addEventListener('click',e=>{
   const b=e.target.closest('[data-teach]');
   if(b&&!b.disabled&&!b.closest('[hidden]'))run(b.dataset.teach);
  });
 }
 jump.onchange=()=>{teach.jump(s,+jump.value);render()};
 mark.onchange=()=>{teach.repeat(s,mark.checked);render()};
 el('teach-ratings').onclick=e=>{
  const b=e.target.closest('[data-rating]');
  if(b){teach.rate(s,b.dataset.rating);render()}
 };
 el('teach-clear').onclick=()=>{teach.rate(s,'');render();focusFirst(el('teach-ratings'))};
 el('teach-project').onclick=project;el('teach-here').onclick=openHere;
 el('teach-here-return').onclick=leaveHere;
 el('teach-close').onclick=close;el('teach-summary').onclick=review;
 el('teach-back').onclick=back;
 list.onchange=count;
 el('teach-choose-all').onclick=()=>pick(s.order);
 el('teach-choose-none').onclick=()=>pick([]);
 el('teach-choose-marked').onclick=()=>pick(teach.targets(s));
 el('teach-follow').onclick=()=>{
  const selection=chosen(),fn=finish,activePlan=plan;
  if(!selection.length||!versions.includes(plan))return;
  close();fn(activePlan,selection);
 };
 el('teach-print').onclick=()=>{
  if(full.open||mirror||!s)return;
  printing=true;
  try{window.print()}finally{printing=false}
 };
 window.addEventListener('beforeprint',printable);
 window.addEventListener('afterprint',()=>{printing=false;paper.replaceChildren()});
 window.addEventListener('pagehide',close);
 window.addEventListener('keydown',shortcut);
 for(const host of [full,dialog])host.addEventListener('cancel',e=>{e.preventDefault();if(summary)back();else blank()});
 return {start};
})();
