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
 function xmlEsc(s){
  return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 }
 function wPara(text,opts={}){
  const pPr=opts.style?'<w:pPr><w:pStyle w:val="'+opts.style+'"/></w:pPr>':opts.breakBefore?'<w:pPr><w:pageBreakBefore/></w:pPr>':'';
  const rPr=(opts.bold?'<w:b/>':'')+(opts.italic?'<w:i/>':'')+(opts.size?'<w:sz w:val="'+opts.size+'"/><w:szCs w:val="'+opts.size+'"/>':'');
  return '<w:p>'+pPr+'<w:r>'+(rPr?'<w:rPr>'+rPr+'</w:rPr>':'')+'<w:t xml:space="preserve">'+xmlEsc(text)+'</w:t></w:r></w:p>';
 }
 async function buildStudioDocx(plan){
  const lesson={
   title:plan.title,
   subtitle:'Math practice'+(plan.number?' · Version '+plan.number:'')+' · '+plan.code,
   skillId:plan.s.source==='own'?'own':plan.s.skill,
   directions:plan.directions,
   mode:'practice',
   answerKeyOn:true,
   pageSize:plan.s.size==='a4'?'a4':'letter',
   workedExamples:plan.model?[{
    label:'Worked example',
    prompt:plan.model.q,
    expression:plan.model.math,
    steps:[plan.model.proof,plan.model.method].filter(Boolean),
    answer:SheetView.keyAnswer(plan.model)
   }]:[],
   items:plan.cards.map(c=>({
    prompt:c.q,
    expression:c.math,
    answer:SheetView.keyAnswer(c),
    hint:c.tip||c.cue||'',
    choices:c.options||null,
    steps:(c.prompts||[]).map(p=>p.q),
    writeLines:c.room?Math.max(2,c.room.rows||2):2
   }))
  };
  if(globalThis.AlloPacketDocx&&typeof globalThis.AlloPacketDocx.buildVisualMathDocx==='function'){
   const out=await globalThis.AlloPacketDocx.buildVisualMathDocx(lesson,{zip:globalThis.JSZip,answerKeyOn:true,mode:'practice',pageSize:lesson.pageSize});
   if(out instanceof Blob)return out;
   if(out&&out.blob instanceof Blob)return out.blob;
  }
  const zip=new globalThis.JSZip();
  const paras=[
   wPara(plan.title,{bold:true,size:32}),
   wPara(lesson.subtitle,{italic:true,size:20}),
   ...(plan.s.nameLine?[wPara('Name: ______________________________    Date: ________________',{size:22})]:[]),
   wPara(plan.directions||'',{size:22}),
   wPara('')
  ];
  if(plan.model){
   paras.push(wPara('Worked Example',{bold:true,size:24}));
   paras.push(wPara(plan.model.q,{bold:true,size:22}));
   if(plan.model.proof)paras.push(wPara(plan.model.proof,{size:20}));
   if(plan.model.method)paras.push(wPara(plan.model.method,{italic:true,size:20}));
   paras.push(wPara(''));
  }
  plan.cards.forEach((c,i)=>{
   if(c.section?.title)paras.push(wPara(c.section.title,{bold:true,size:24}));
   paras.push(wPara((i+1)+'. '+c.q,{bold:true,size:22}));
   if(c.tip)paras.push(wPara('Hint: '+c.tip,{italic:true,size:18}));
   if(c.prompts&&c.prompts.length){
    c.prompts.forEach((p,j)=>paras.push(wPara('   Step '+(j+1)+': '+p.q+' ________________',{size:20})));
   }
   if(c.options&&c.options.length){
    const letters='ABCD';
    paras.push(wPara('   '+c.options.map((o,j)=>letters[j]+'. '+o).join('    '),{size:20}));
   }else{
    paras.push(wPara('   Answer: ________________________',{size:20}));
   }
   paras.push(wPara(''));
  });
  paras.push(wPara('PRIVATE TEACHER ANSWER KEY · '+plan.title+' · '+plan.code,{bold:true,size:26,breakBefore:true}));
  plan.cards.forEach((c,i)=>{
   const ans=SheetView.keyAnswer(c);
   const line=(i+1)+'. '+ans+(c.proof?' — '+c.proof:'');
   paras.push(wPara(line,{size:20}));
  });
  const docXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
   '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+
   paras.join('')+'<w:sectPr><w:pgSz w:w="'+(lesson.pageSize==='a4'?'11906':'12240')+'" w:h="'+(lesson.pageSize==='a4'?'16838':'15840')+'"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr></w:body></w:document>';
  const ctXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
   '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
   '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
   '<Default Extension="xml" ContentType="application/xml"/>'+
   '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
  const relsXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
   '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
   '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  zip.file('[Content_Types].xml',ctXml);
  zip.file('_rels/.rels',relsXml);
  zip.file('word/document.xml',docXml);
  return await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 }
 async function save(who){
  if(busy||!current||!dialog.open)return;
  const list=versions,stamp=revision,request=++ticket,selectedIndex=list.indexOf(current);
  const options={who,format:format(),indices:selected(),prefix:label(),selected:selectedIndex};
  working(true);
  const active=()=>dialog.open&&ticket===request;
  try{
   status(who==='docx'?'Preparing editable Word (.docx) worksheet…':who==='students'?'Preparing student files…':'Preparing private teacher files…');
   let name,data,mime='application/zip';
   if(who==='docx'){
    data=await buildStudioDocx(current);
    mime='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const prefix=worksheetFiles.label(label());
    name=(prefix?prefix+'-':'')+'Math-'+current.code+(current.number?'-v'+current.number:'')+'.docx';
   }else if(who==='editor'){
    data=worksheetFiles.editor(list,selectedIndex);mime='text/html;charset=utf-8';
    name='PRIVATE-'+worksheetFiles.label(label())+'-'+list[0].code+'-teacher.html';
   }else ({name,data}=await worksheetFiles.archive(list,options));
   if(!active())return;
   if(stamp!==revision||versions!==list||current!==list[selectedIndex]){
    status('Worksheet changed. Close Export set and open it again.',true);return;
   }
   download(data,mime,name);
   if(who!=='students'&&who!=='docx')changed=false;
   status(who==='docx'?'Editable Word (.docx) download started. Keep the last page (teacher key) separate before sharing.':
    who==='students'?'Student ZIP download started. Keep a teacher copy for later review.':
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
 if(f('docx'))f('docx').onclick=()=>save('docx');
 f('teacher-zip').onclick=()=>save('teacher');
 f('editor').onclick=()=>save('editor');
 dialog.addEventListener('close',()=>{if(!dialog.open){ticket++;f('list').replaceChildren();f('label').value=''}});
})();
