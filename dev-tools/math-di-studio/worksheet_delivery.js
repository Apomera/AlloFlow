// Export while the teacher's setup is still open. No returned documents,
// teaching observations or user-entered responses are export inputs.
(()=>{
 const f=n=>el('export-'+n),dialog=f('dialog');
 let ticket=0,busy=false;
 const choices=()=>Array.from(f('list').querySelectorAll('input'));
 const selected=()=>choices().flatMap((field,i)=>field.checked?[i]:[]);
 const format=()=>f('format').value,label=()=>f('label').value;
 const qty=(n,word)=>n+' '+word+(n===1?'':'s');
 function status(text='',error=false){
  f('status').classList.toggle('error',error);f('status').textContent=text;
 }
 function updateExport(){
  const picks=selected(),n=picks.length,both=format()==='both';
  f('count').textContent=n+' of '+versions.length;
  f('description').textContent=both?'Digital HTML lets students save work. Print HTML is a separate, script-free copy.':
   format()==='digital'?'Students can save their work and reopen it. Start options match Digital HTML.':
    'Students can type and print. Entries clear on reload. This file has no scripts.';
  f('total').textContent=n?qty(n,'version')+' · '+qty(n*(both?2:1),'student file'):'Choose at least one version.';
  const selectedCodes=picks.map(i=>versions[i].code);
  f('duplicates').hidden=new Set(selectedCodes).size===n;
  f('duplicates').textContent='Some versions match. Each has its own version number. Share the one you assigned.';
  f('student-zip').disabled=!n;
  const first=picks[0]??0;
  const {targets}=worksheetFiles.describe(versions,{who:'students',format:format(),indices:[first],prefix:label()});
  f('example').textContent='Example · '+targets[0].name;
 }
 function choose(all){
  choices().forEach((input,i)=>input.checked=all||versions[i]===current);
  updateExport();
 }
 function working(flag){
  busy=flag;
  for(const field of dialog.querySelectorAll('.export-action')){
   if(flag)field.setAttribute('aria-disabled','true');else field.removeAttribute('aria-disabled');
  }
  for(const field of f('body').querySelectorAll('input,select,.line button'))field.disabled=flag;
  f('done').textContent=flag?'Cancel':'Done';
 }
 function open(){
  if(!current||dialog.open)return;
  ticket++;working(false);status();
  f('info').textContent=current.title+' · '+qty(versions.length,'version')+' · '+qty(current.cards.length,'problem')+
   (versions.length>1?' each':'');
  f('list').replaceChildren();
  versions.forEach((plan,i)=>{
   const line=document.createElement('label'),box=document.createElement('input'),name=document.createElement('span');
   box.type='checkbox';box.checked=true;box.value=String(i);box.autocomplete='off';
   name.textContent='Version '+(i+1)+' · '+plan.code+(plan===current?' · Preview':'');
   line.append(box,name);f('list').append(line);
  });
  f('choose').hidden=versions.length===1;
  f('choose').open=f('names').open=false;f('format').value='both';f('label').value='';
  updateExport();dialog.showModal();f('body').scrollTop=dialog.scrollTop=0;f('title').focus({preventScroll:true});
 }
 async function save(who){
  if(busy||!current||!dialog.open)return;
  const list=versions,stamp=revision,request=++ticket,selectedIndex=list.indexOf(current);
  const options={who,format:format(),indices:selected(),prefix:label(),selected:selectedIndex};
  working(true);
  const active=()=>dialog.open&&ticket===request;
  try{
   status(who==='students'?'Preparing student files…':'Preparing private teacher files…');
   let name,data,mime='application/zip';
   if(who==='editor'){
    data=worksheetFiles.editor(list,selectedIndex);mime='text/html;charset=utf-8';
    name='PRIVATE-'+worksheetFiles.label(label())+'-'+list[0].code+'-teacher.html';
   }else ({name,data}=await worksheetFiles.archive(list,options));
   if(!active())return;
   if(stamp!==revision||versions!==list||current!==list[selectedIndex]){
    status('Worksheet changed. Close Export set and open it again.',true);return;
   }
   download(data,mime,name);
   if(who!=='students')changed=false;
   status(who==='students'?'Student ZIP download started. Keep a teacher copy for later review.':
    'Private download started. Keep this file with the teacher.');
  }catch(e){
   if(active())status('Could not prepare the download. Try again or save the setup and individual files.',true);
  }finally{
   if(active())working(false);
  }
 }
 if(privateCopy&&!snapshot){
  const fault=document.createElement('main');fault.id='teacher-fault';fault.setAttribute('role','alert');
  fault.textContent='This teacher copy did not match its saved worksheet. Open the separate setup JSON in a fresh worksheet builder or use another backup.';
  document.body.replaceChildren(fault);return;
 }
 f('open').onclick=open;
 f('close').onclick=f('done').onclick=()=>dialog.close();
 f('all').onclick=()=>choose(true);
 f('current').onclick=()=>choose(false);
 f('list').onchange=f('format').onchange=f('label').oninput=()=>{status();updateExport()};
 f('student-zip').onclick=()=>save('students');
 f('teacher-zip').onclick=()=>save('teacher');
 f('editor').onclick=()=>save('editor');
 dialog.addEventListener('close',()=>{if(!dialog.open){ticket++;f('list').replaceChildren();f('label').value=''}});
})();
