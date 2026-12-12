// Transient teacher marks. Only a teacher-selected group of question indices
// and the requested practice controls reach the worksheet editor.
function createStepReview({node,parent,jumpTo,selectPractice}){
 const model=StepObservations;
 const get=id=>el('mark-'+id),dialog=get('dialog');
 let book=null,controls=[],revision=0,prior=null,enabled=false;
 function say(message='',error=false){
  get('status').textContent=message;get('status').classList.toggle('issue',error);
 }
 function reset(){
  revision++;book=null;controls=[];prior=null;enabled=false;
  if(dialog.open)dialog.close();
  get('groups').replaceChildren();get('title-info').textContent=get('download-state').textContent='';
  get('undo').hidden=true;get('file').value='';get('tools').hidden=true;
  get('toggle').setAttribute('aria-expanded','false');get('toggle').textContent='Mark steps';
  get('progress').textContent='';get('plan').hidden=get('bottom').hidden=true;say();
 }
 function start(plan){
  reset();book=model.create(plan,sheets.decisions,SheetView,DigitalSheet);update();
 }
 function update(){
  const {n,m,total}=model.count(book);
  get('progress').textContent=n||enabled?n+' of '+total+' problems marked · '+m+' with all steps marked':'';
  get('save').textContent=n?'Save private record':'Download blank checklist';
  get('plan').hidden=!n;get('bottom').hidden=!enabled||!n;
  get('undo').hidden=!prior;get('clear').hidden=!n;
 }
 function show(value){
  enabled=value;
  get('toggle').setAttribute('aria-expanded',String(enabled));
  get('toggle').textContent=enabled?'Hide step marks':'Mark steps';
  get('tools').hidden=!enabled;
  controls.forEach(c=>c.group.hidden=!enabled);update();
 }
 function sync(index){
  const row=book.marks[index],{group,fields,summary}=controls[index];
  group.dataset.marked=String(row.some(Boolean));
  fields.forEach((field,k)=>{field.value=row[k];field.dataset.mark=field.value});
  const {route,at}=model.focus(row);
  summary.hidden=route==='unseen';
  summary.textContent=model.routes[route][0]+(route==='try'||route==='unseen'?'':' · '+book.items[index].fields[at].name);
 }
 function changed(){
  revision++;prior=null;say();update();
 }
 function entry(i){
  const item=book.items[i],group=node('div','observation-entry');
  group.hidden=!enabled;group.setAttribute('role','group');
  group.setAttribute('aria-label','Teacher observations for problem '+(i+1));
  const start=item.fields[0];
  if(start.interview){
   const prompt=node('div','observation-ask');
   prompt.append(node('strong','','Ask aloud · '),start.question);
   if(start.choices.length)prompt.append(' ('+start.choices.join(' / ')+')');
   prompt.append(node('div','','Look for · '+start.target));group.append(prompt);
  }
  const grid=node('div','observation-grid');
  const fields=item.fields.map((point,j)=>{
   const label=node('label','',point.name),field=node('select');
   field.id='observation-'+(i+1)+'-'+(j+1);label.htmlFor=field.id;
   field.setAttribute('aria-label',point.name+' · Problem '+(i+1));
   for(const [key,text] of Object.entries(model.ratings))option(field,text,key);
   field.onchange=()=>{
    book.marks[i][j]=field.value;sync(i);changed();
   };
   label.append(field);grid.append(label);return field;
  });
  const summary=node('div','observation-summary');
  group.append(grid,summary);
  controls.push({group,fields,summary});sync(i);return group;
 }
 function save(){
  if(!book)return;
  download(stepReport(book,SheetView),'text/html;charset=utf-8','PRIVATE-Steps-'+book.code+'-V'+book.version+'.html');
  const text='Private download started. Print it in a browser or use Open marks in this review.';
  say(text);if(dialog.open)get('download-state').textContent=text;
 }
 function replace(rows,message){
  book.marks=rows;revision++;
  controls.forEach((_,i)=>sync(i));update();say(message);
 }
 get('file').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';
  if(!file||!book)return;
  const stamp=++revision;
  say('Checking saved marks…');
  try{
   if(file.size>512*1024)throw Error('Choose a smaller Step observations HTML file.');
   const text=await file.text();
   if(stamp!==revision||!parent.open)return;
   const rows=model.read(text,book);
   prior=book.marks;get('undo').textContent='Undo open';
   replace(rows,'Saved marks opened. Check the learner and version. Undo open restores the previous marks until you make another change.');
  }catch(error){
   if(stamp===revision&&parent.open)say((error instanceof DOMException?'Could not read this file.':error.message)+' Current marks kept.',true);
  }
 };
 get('clear').onclick=()=>{
  if(!book)return;
  get('undo').textContent='Undo clear';prior=book.marks;
  replace(prior.map(row=>row.map(()=>'')),'Marks cleared. Undo clear restores them until you make another mark.');
  get('undo').focus();
 };
 get('undo').onclick=()=>{
  if(!prior)return;
  const before=prior;prior=null;
  replace(before,'Previous marks restored.');get('load').focus();
 };
 function route(group){
  const section=node('section','mark-route');
  section.dataset.route=group.id;
  section.append(node('h3','',group.title+' · '+group.items.length),node('p','',group.tip));
  const entries=node('ul','mark-examples');
  for(const {i,at} of group.items){
   const row=node('li'),item=book.items[i],field=item.fields[at];
   const button=node('button','','Problem '+(i+1));
   button.setAttribute('aria-label',button.textContent+' · Review '+field.name);
   button.onclick=()=>{
    dialog.close();show(true);jumpTo(i);
    const target=controls[i].fields[at];
    target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
   };
   const text=node('div');
   const description=item.fields.map((f,k)=>f.name+' · '+model.ratings[book.marks[i][k]]).join(' / ');
   if(item.reading===item.question)text.append(item.question);
   else{
    const math=node('span','',item.question);math.setAttribute('aria-hidden','true');
    text.append(math,node('span','return-sr',item.reading));
   }
   text.append(node('p','',description));
   row.append(button,text);entries.append(row);
  }
  section.append(entries);
  const preset=model.suggestion(book,group);
  if(preset){
   const {mode,prompts}=preset;
   const name={guided:'guided retry',fresh:'new numbers',alone:'independent retry',request:'hints on request'}[mode];
   const button=node('button','mark-choose','Select for '+name);
   button.setAttribute('aria-label',button.textContent+' · '+group.title);
   button.onclick=()=>{dialog.close();selectPractice(preset)};
   if(prompts==='first')section.append(node('p','','Keep existing steps. Ask for a first move on Studio problems without steps.'));
   if(mode==='fresh')section.append(node('p','','Custom questions keep their original wording and numbers. Check the number limits before creating the sheet.'));
   section.append(button);
  }
  return section;
 }
 function plan(){
  if(!book||dialog.open)return;
  revision++;say();
  get('title-info').textContent=book.title+' · '+book.code+' · Version '+book.version;
  get('download-state').textContent='';
  get('groups').replaceChildren(...model.groups(book).map(route));
  dialog.showModal();get('title').focus({preventScroll:true});
  dialog.scrollTop=dialog.querySelector('.dialog-body').scrollTop=0;
 }
 get('toggle').onclick=()=>show(!enabled);
 get('save').onclick=get('download').onclick=save;
 get('load').onclick=()=>get('file').click();
 get('plan').onclick=get('bottom').onclick=plan;
 get('close').onclick=get('back').onclick=()=>dialog.close();
 return {start,entry,reset};
}
