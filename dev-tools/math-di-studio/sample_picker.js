// Keep all four links usable from a private editor without its Studio folder.
// The only setup that can be applied here is a built-in sample.
(()=>{
 const dialog=el('samples'),list=el('sample-list'),query=el('sample-search'),filter=el('sample-filter');
 const rows=[],urls=[];
 const node=(tag,text='',cls='')=>{
  const value=document.createElement(tag);value.textContent=text;if(cls)value.className=cls;return value;
 };
 function portable(plan,name){
  const html=name==='Edit a copy'?worksheetFiles.editor([plan]):worksheetFiles.item(plan,
   name==='Digital HTML'?'digital':name==='Print'?'print':'key');
  const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  urls.push(url);return url;
 }
 function entry(set){
  const plan=sheets.plan(set.setup);
  const record=SampleCatalog.describe(set,plan,skills,SheetView,DigitalSheet);
  const section=node('section'),heading=node('h3',set.name);
  section.dataset.sample=set.id;heading.append(node('span',set.code));
  const caption=node('p',record.skill+' · '+record.mode,'sample-mode');
  const details=node('details'),summary=node('summary','Preview '+record.questions.length+' questions');
  summary.setAttribute('aria-label',summary.textContent+' · '+set.name);
  const questions=node('ol');
  for(const {q,stage} of record.questions){
   const li=node('li');
   if(stage)li.append(node('b',stage+' · '));
   li.append(q);questions.append(li);
  }
  const use=node('button','Use in this tab','sample-use');
  use.setAttribute('aria-label','Use in this tab · '+set.name);
  use.onclick=()=>{
   if(!current||!dialog.open)return;
   dialog.close();keyShown=false;commitSheet(set.setup);
   el('status').textContent+=' · '+set.name+' opened. Undo returns to the previous worksheet.';
   el('student').focus({preventScroll:true});el('work').scrollIntoView({block:'start'});
  };
  const note=node('p');
  details.append(summary,questions,use,note);
  const links=node('div','','examples');
  for(const [name,href] of [['Edit a copy','Worksheets.html#sample/'+set.id],['Digital HTML','Students/'+set.html],['Print','Students/'+set.print],['Private key',set.key]]){
   const a=node('a',name+' ↗');
   a.href=privateCopy?portable(plan,name):href;a.target='_blank';a.rel='noopener';
   a.setAttribute('aria-label',name+' · '+set.name+' · New tab');links.append(a);
  }
  section.append(heading,caption,node('p',set.description),details,links);
  list.append(section);rows.push({set,record,section,details,use,note});
 }
 function search(){
  const codes=[];
  for(const {set,record,section} of rows){
   section.hidden=!SampleCatalog.matches(record,query.value,filter.value);
   if(!section.hidden)codes.push(set.code);
  }
  const count=codes.length;
  el('sample-count').textContent=count+' of '+rows.length+' sets';
  el('sample-none').hidden=count!==0;
  el('sample-dupe').hidden=count<2||new Set(codes).size!==1;
  el('sample-clear').disabled=!filter.value&&!query.value;
 }
 function clear(){query.value=filter.value='';search()}
 function options(){
  for(const [name,group] of SampleCatalog.groups){
   const opt=node('optgroup');opt.label=name;
   for(const [key,title] of Object.entries(group)){
    const n=rows.filter(row=>row.record.tags.includes(key)).length;
    if(n)opt.append(new Option(title+' ('+n+')',key));
   }
   if(opt.childElementCount)filter.append(opt);
  }
 }
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  query.value=filter.value='';
  if(!privateCopy)return;
  list.replaceChildren();rows.length=0;
  const stale=urls.splice(0);
  setTimeout(()=>stale.forEach(url=>URL.revokeObjectURL(url)),2000);
 });
 el('show-samples').onclick=()=>{
  if(dialog.open)return;
  if(!rows.length)sampleSets.forEach(entry);
  if(filter.options.length===1)options();
  for(const {details,use,note} of rows){
   details.open=false;use.disabled=!current;
   note.textContent=current?'Undo returns to your previous worksheet.':'Finish the current edit or open a new tab with Edit a copy.';
  }
  clear();dialog.showModal();dialog.querySelector('.dialog-body').scrollTop=0;
  el('sample-heading').focus({preventScroll:true});
 };
 query.oninput=filter.onchange=search;
 el('sample-clear').onclick=()=>{clear();query.focus()};
})();
