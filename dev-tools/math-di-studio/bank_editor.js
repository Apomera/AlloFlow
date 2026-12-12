// Teacher-only picker. Build the preview from normalized worksheet cards,
// never from markup or scripts in the file selected by the user.
(()=>{
 const bank=createQuestionBank(sheets,SheetView),f=id=>el('bank-'+id),dialog=f('dialog');
 let request=0,target,stamp,plans=[],source,rows=[],index=[],proposal,timer;
 const part=(tag,text,cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
 const selected=()=>rows.flatMap(({i,box})=>box.checked?[i]:[]);
 const count=(n,label='problem')=>n+' '+label+(n===1?'':'s');
 function prompt(host,i,card,description){
  const line=part('span',''),visible=part('span',(i+1)+'. '+card.q,'bank-prompt');
  const words=card.reading||DigitalSheet.words(card.q);
  if(words!==card.q){
   visible.setAttribute('aria-hidden','true');
   line.append(part('span','Problem '+(i+1)+' · '+words,'return-sr'));
  }
  line.append(visible);
  if(description)line.append(part('span',description,'bank-meta'));
  host.append(line);
 }
 function status(){
  const n=selected().length,hidden=rows.filter(r=>r.box.checked&&r.label.hidden).length;
  const visible=rows.filter(r=>!r.label.hidden).length;
  f('status').textContent=target?n+' selected'+(hidden?' · '+hidden+' hidden':'')+
   (source&&visible<rows.length?' · '+visible+' shown':'')+' · Room for '+(24-target.cards.length):'';
  f('apply').textContent=n?'Add '+count(n):'Add questions';
  f('clear').disabled=!n;
  f('select').disabled=!rows.some(r=>!r.label.hidden&&!r.box.disabled&&!r.box.checked);
 }
 function busy(flag){
  f('editor').inert=flag;
  f('version').disabled=flag;
  f('editor').setAttribute('aria-busy',String(flag));
  if(flag)f('status').textContent='Reading teacher setup…';
 }
 function reset(){
  clearTimeout(timer);proposal=null;f('apply').disabled=true;
  f('issue').textContent=f('update').textContent='';f('result').replaceChildren();f('look').hidden=true;
 }
 function preview(){
  reset();if(!source||!target)return;
  const indices=selected(),mode=f('mode').value,review=mode==='review',at=+f('at').value;
  const heading=f('heading').value.trim();
  f('demo-box').hidden=review||!rows.some(r=>r.example);
  f('keep-box').hidden=review||!!heading||!source.cards.some(c=>c.section||c.pageBefore);
  f('page-box').hidden=!at;
  f('about').textContent=review?'Mark as Review. Hide examples, help and automatic choices. Choices written by a teacher stay visible.':
   mode==='keep'?'Keep each problem’s printed hints, charts, steps and answer choices.':'Use this sheet’s defaults in place of incoming hints, mats and steps. Teacher-written choices stay.';
  status();
  if(!indices.length)return;
  try{
   const opts={mode,at,title:heading,writing:f('room').checked,directions:f('directions').value.trim(),held:f('lock').checked,
    sections:!review&&!heading&&f('keep').checked,page:!!at&&f('page').checked,examples:!review&&f('demo').checked};
   const draft=bank.build(target,source,indices,opts);
   const {counts,setup}=draft;
   const text=[count(setup.count)+' after adding.'];
   if(setup.copies>1)text.push(count(counts.fixed)+' fixed across versions. Check later versions.');
   if(counts.examples)text.push(count(counts.examples,'worked example')+' included.');
   if(counts.repeats)text.push(count(counts.repeats)+' repeated. Check that the repetition is intentional.');
   if(at===0)text.push('Automatic first-problem help follows the new order.');
   f('update').textContent=text.join(' ');
   for(const [j,c] of draft.cards.entries()){
    const notes=[c.section?.title,SheetView.stepLabel(c),c.demo&&'Worked example',c.digits&&'Place-value columns',
     c.room&&SheetView.writing.label(c.room),c.options&&count(c.options.length,'choice'),c.prompts&&count(c.prompts.length,'step')];
    const item=part('div','');prompt(item,at+j,c,notes.filter(Boolean).join(' · '));f('result').append(item);
   }
   f('look').hidden=false;
   proposal=draft;f('apply').disabled=false;
  }catch(error){
   const omit=!review&&f('demo').checked&&/example/i.test(error.message);
   f('issue').textContent=error.message+(omit?' Try leaving out worked examples.':'');
  }
 }
 function filter(){
  const value=f('show').value;
  const hits=new Set(WorksheetIndex.find(index,f('query').value).map(r=>r.number));
  for(const r of rows){
   const match=value==='all'||value==='new'&&!r.conflict&&!r.repeated||
    value==='examples'&&r.example||value==='phase-'+r.step||value==='section-'+source.cards[r.i].section?.start;
   r.label.hidden=!match||!hits.has(r.i+1);
  }
  f('empty').hidden=rows.some(r=>!r.label.hidden);status();
 }
 function loadVersion(){
  source=plans[+f('version').value];if(!source)return;
  const shape=bank.entries(target,source);
  f('query').value='';
  index=WorksheetIndex.rows(source,SheetView,DigitalSheet);
  f('room-box').hidden=source.s.space==='blank'&&!source.cards.some(c=>c.room);
  f('name').textContent=source.title;
  f('info').textContent=count(source.cards.length)+' · '+source.code;
  const show=f('show');show.replaceChildren();option(show,'All questions','all');
  option(show,'New to this sheet','new');
  for(const phase of ['together','turn','review','exit']){
   const match=source.cards.find(c=>c.step===phase);
   if(match)option(show,SheetView.stepLabel(match),'phase-'+phase);
  }
  for(const section of source.parts||[])option(show,'Section · '+section.title,'section-'+section.start);
  if(shape.some(r=>r.example))option(show,'With an example','examples');
  rows=shape.map(entry=>{
   const label=part('label','','check'),box=document.createElement('input'),card=source.cards[entry.i];
   box.type='checkbox';box.disabled=entry.conflict;box.onchange=preview;
   label.append(box);
   const tags=[entry.section,SheetView.stepLabel(card),entry.example&&'Has example',
    entry.conflict?'Already solved in this worksheet’s example':entry.repeated?'Repeated problem':''];
   prompt(label,entry.i,card,[...new Set(tags.filter(Boolean))].join(' · '));
   return {...entry,box,label};
  });
  f('list').replaceChildren(...rows.map(r=>r.label));
  f('look').open=false;f('source').hidden=f('editor').hidden=false;
  filter();preview();
 }
 function choose(next){
  plans=next;f('version').replaceChildren();
  for(const [i,p] of plans.entries())option(f('version'),'Version '+(i+1)+' · '+p.code,i);
  f('copies').hidden=plans.length===1;f('error').textContent='';f('demo').checked=false;
  loadVersion();
 }
 function open(){
  if(!current||current.number>1||current.cards.length>=24)return;
  ++request;busy(false);target=current;stamp=revision;plans=[];source=null;rows=[];index=[];
  f('sample').value=f('file').value=f('error').textContent='';
  f('target').textContent=current.title+' · '+count(current.cards.length);
  const at=f('at');at.replaceChildren();option(at,'At the end',current.cards.length);
  for(const [i,c] of current.cards.entries())option(at,'Before '+(i+1)+' · '+(SheetView.stepLabel(c)||c.q),i);
  f('heading').value=f('directions').value='';f('section').open=f('page').checked=false;
  f('mode').value='keep';f('lock').checked=f('keep').checked=f('room').checked=true;
  f('lock-box').hidden=current.s.copies<2||!current.s.copies;
  f('source').hidden=f('editor').hidden=true;
  reset();status();dialog.showModal();f('body').scrollTop=0;
 }
 el('open-bank').onclick=open;
 for(const set of sampleSets)option(f('sample'),set.name,set.id);
 f('open').onclick=()=>f('file').click();
 f('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  const serial=++request;f('error').textContent='';reset();busy(true);
  try{
   if(file.size>262144)throw Error('Choose a teacher setup JSON, up to 256 KB.');
   const text=await file.text();
   if(!dialog.open||serial!==request)return;
   const imported=bank.parse(text);busy(false);choose(imported);f('sample').value='';
  }catch(error){
   if(!dialog.open||serial!==request)return;
   f('error').textContent=error instanceof DOMException?'Could not read that setup. Try another file.':error.message;
   busy(false);status();preview();
  }
 };
 f('sample').onchange=()=>{
  ++request;busy(false);
  const set=sampleSets.find(x=>x.id===f('sample').value);
  if(set)choose(sheets.versions(set.setup));
  else{
   plans=[];source=null;rows=[];index=[];f('list').replaceChildren();
   f('source').hidden=f('editor').hidden=true;reset();status();
  }
 };
 f('version').onchange=loadVersion;f('show').onchange=filter;
 f('query').oninput=filter;
 function go(id){
  const field=f(id);
  const body=f('body');
  field.focus({preventScroll:true});
  if(body.scrollHeight>body.clientHeight)body.scrollTop+=field.getBoundingClientRect().top-body.getBoundingClientRect().top-20;
  else field.scrollIntoView({block:'nearest'});
 }
 f('next').onclick=()=>go('destination');
 f('previous').onclick=()=>go('query');
 f('select').onclick=()=>{for(const r of rows)if(!r.label.hidden&&!r.box.disabled)r.box.checked=true;preview()};
 f('clear').onclick=()=>{for(const r of rows)r.box.checked=false;preview()};
 for(const id of ['at','mode','demo','keep','page','lock','room'])f(id).onchange=preview;
 for(const id of ['heading','directions'])f(id).oninput=()=>{reset();timer=setTimeout(preview,130)};
 for(const id of ['close','cancel'])f(id).onclick=()=>dialog.close();
 dialog.onclose=()=>{
  if(dialog.open)return;
  ++request;target=source=null;plans=[];rows=[];index=[];f('query').value='';reset();
  f('list').replaceChildren();f('show').replaceChildren();f('at').replaceChildren();f('version').replaceChildren();
  f('info').textContent=f('name').textContent=f('target').textContent='';
  f('heading').value=f('directions').value='';
 };
 f('apply').onclick=()=>{
  if(!proposal)return;
  if(current!==target||stamp!==revision){reset();f('issue').textContent='This worksheet changed. Reopen Add from a set.';return}
  const {setup,cards,at}=proposal;dialog.close();keyShown=false;commitSheet(setup,at);
  el('status').textContent+=' · Added '+count(cards.length)+' starting at '+(at+1)+'. Undo restores the previous worksheet.';
 };
})();
