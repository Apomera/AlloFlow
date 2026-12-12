// Both formats carry the same answers. Read a file as text and apply only
// the checked response fields to this document. Never open imported HTML.
function attachWorkFiles({read,apply,download,visit}){
 const $=id=>document.getElementById(id);
 const shape=JSON.parse(document.body.dataset.entries);
 const section=$('work-files'),file=$('entries-file'),open=$('entries-open');
 const choice=$('entry-choice'),message=$('entry-note'),failure=$('entry-error'),resume=$('entry-resume');
 const reminders=Array.from(document.querySelectorAll('.save-reminder'));
 const snapshot=()=>WorkRecord.encode(read());
 let last=snapshot(),pending=null,request=0,dirty=false;
 function update(){
  const changed=snapshot()!==last;
  if(dirty===changed)return;
  dirty=changed;
  for(const notice of reminders)notice.hidden=!dirty;
  if(dirty){
   $('top-note').textContent=$('notice').textContent='';
   message.textContent='';
  }
 }
 function kept(){
  last=snapshot();update();
 }
 const focus=element=>{element.focus({preventScroll:true});element.scrollIntoView({block:'nearest'})};
 function discard(){
  request++;pending=null;file.value='';
  choice.hidden=true;$('entry-summary').textContent='';
  open.removeAttribute('aria-busy');
 }
 function fail(reason){
  discard();failure.textContent=reason+' Your work here has not changed.';
 }
 function choose(){
  if(!section.open)section.open=true;
  focus(open);
 }
 $('entries-jump').onclick=choose;
 $('entries-save').onclick=()=>{
  failure.textContent='';
  const raw=snapshot();
  const name='My-math-'+shape.code+'-V'+shape.version+'-answers.json';
  try{
   const blob=new Blob([raw],{type:'application/json;charset=utf-8'});
   if(blob.size>WorkRecord.limit)throw Error('This file is too large. Print a copy of your work before leaving.');
   download(blob,name);kept();
   message.textContent='Check Downloads for '+name+'. Reopen it here with Open saved work. Save again after changes.';
  }catch(error){failure.textContent=error instanceof DOMException?'Could not download the file. Try printing your work.':error.message}
 };
 open.onclick=()=>{file.value='';file.click()};
 file.onchange=async()=>{
  const incoming=file.files[0];if(!incoming)return;
  discard();const stamp=request,prior=snapshot();
  message.textContent=failure.textContent='';resume.hidden=true;
  open.setAttribute('aria-busy','true');
  try{
   if(incoming.size>WorkRecord.limit)throw Error('Choose a saved file up to 8 MB.');
   const source=await incoming.text();
   if(request!==stamp)return;
   if(prior!==snapshot())return fail('You made changes while this file was opening. Choose it again.');
   const data=WorkRecord.validate(WorkRecord.parse(source),shape);
   const count=data.rows.filter(row=>row.answer.trim()).length;
   const help=data.rows.filter(row=>row.help).length;
   const heading=[data.name.trim(),data.date.trim(),shape.code+' · Version '+shape.version].filter(Boolean).join(' · ');
   $('entry-summary').textContent=heading+'. '+count+' of '+data.rows.length+' answered. '+help+' marked for help.';
   pending={data,prior};
   open.removeAttribute('aria-busy');choice.hidden=false;focus($('entry-summary'));
  }catch(error){
   if(request!==stamp)return;
   fail(error instanceof DOMException?'Could not read that file.':error.message);
  }
 };
 $('entries-cancel').onclick=()=>{discard();message.textContent='Your work here has not changed.';focus(open)};
 $('entries-use').onclick=()=>{
  if(!pending)return;
  const {data,prior}=pending;
  if(prior!==snapshot()){fail('You made changes. Choose the file again to replace them.');focus(open);return}
  discard();apply(data);kept();
  failure.textContent=$('top-note').textContent=$('notice').textContent='';
  const active=row=>row.help||row.steps.trim()||row.mat.some(Boolean)||row.parts.some(s=>s.trim());
  const next=data.rows.findIndex(row=>!row.answer.trim()&&active(row));
  const i=next<0?data.rows.findIndex(row=>!row.answer.trim()):next;
  message.textContent='Your entries are here. Check your work and save a new copy after changes.';
  resume.textContent=i<0?'Review work':'Go to problem '+(i+1);
  resume.hidden=false;resume.onclick=()=>visit(i);focus(resume);
 };
 section.addEventListener('toggle',()=>{
  if(!section.open){discard();failure.textContent='';message.textContent='';resume.hidden=true}
 });
 // No background saving. A browser may suppress its standard leave warning.
 // The embedded teacher preview never blocks closing the preview.
 if(window.top===window)window.addEventListener('beforeunload',event=>{
  if(!$('warn-leave').checked||snapshot()===last)return;
  event.preventDefault();event.returnValue=true;
 });
 return {kept,update};
}
