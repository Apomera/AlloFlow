// The sheet, the undo stack and version previews stay untouched until Apply.
(()=>{
 const batch=createWorksheetBatch(sheets,SheetMath);
 const field=name=>el('batch-'+name),dialog=field('dialog'),action=field('action');
 const area=(name,show)=>{field(name).hidden=!show};
 const node=(tag,text,cls)=>{
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
 };
 const quick={
  guide:{phase:'together',help:'guide'},turn:{phase:'turn',help:'hide'},
  review:{phase:'review'},exit:{phase:'exit',help:'hide'},hide:{help:'hide'},show:{help:'show'}
 };
 const hideText='Hide hints, mats, steps and generated choices. Written choices, section directions and the example stay visible.';
 const guidance={
  room:'Choose a writing area for paper and digital notes. Use page settings removes any separate choice. Answer fields and work mats stay as they are.',
  sections:'Adjacent problems with matching headings and directions form one section. Students see these directions in print and digital HTML.',
  guide:'Label Together and restore help. Studio questions get a hint, a mat and steps. Keep custom guidance.',
  turn:'Label Your turn. '+hideText,
  exit:'Label Exit check. '+hideText,
  review:'Change the label. Help set to Together only follows the new label.',
  hide:hideText,show:'Use the saved settings and current worksheet defaults again.',
  adjust:'Combine changes. Hide help keeps your settings for later. Add guided help supplies hints, mats and steps on Studio questions.',
  fresh:'Find different facts within each range. Keep written questions, locked numbers and the worked example.',
  keep:'Keep the current numbers on every version and when you choose New numbers.',
  release:'Allow the numbers to vary on other versions and future sets. Written questions and custom steps stay fixed.',
  move:'Move the group in worksheet order. Automatic first-problem help follows the new order.',
  copy:'Repeat these questions in worksheet order with their settings. Automatic help can vary by position.',
  parallel:'Add a Your turn problem for each selected Studio question. Use the same skill, number limits and story style with new numbers and no help.',
  remove:'Remove the selected questions from every version. This includes kept problems. Undo restores them together.',
  share:'Copy the layout and starting values to selected teacher equations and written questions. Check that the starting values fit each question.'
 };
 const custom=['phase','help','choices','steps','style'];
 let original,base,proposal,boxes,stamp;
 const selected=()=>boxes.flatMap((b,i)=>b.checked?[i]:[]);
 const shown=()=>boxes.flatMap((b,i)=>!b.parentNode.hidden?[i]:[]);
 const short=q=>q.length<=38?q:q.slice(0,36)+'…';
 const name=id=>id==='written'?'Written questions':id==='own'?'My equations':skills.find(s=>s.id===id).title;
 const numbers=(n,label)=>n+' '+label+(n===1?'':'s');
 const meta=i=>base.items[i][4];
 function describe(plan,i){
  const c=plan.cards[i],m=plan.s.items[i][4],help=DigitalSheet.aids(plan,i,SheetView);
  const info=[m.section?.title,i&&m.pageBefore?'New page':'',m.section?.title!==SheetView.stepLabel(c)?SheetView.stepLabel(c):'',batch.fixed(m)?'Teacher question':plan.s.items[i][3]?'Kept':'Flexible'];
  if(c.demo)info.push('Worked example');
  if(c.hideHelp)info.push('Help hidden');
  else{
   if(help.tip)info.push('Hint');
   if(help.tool!=='none')info.push(({pairs:'Paired rows',doubles:'Paired rows',nearDoubles:'Paired rows',strips:'Strips',blocks:'Blocks',jumps:'Jumps',counters:'Counters'})[help.tool]||'Work mat');
   if(c.prompts)info.push(numbers(c.prompts.length,'step'));
   if(help.optional)info.push('On request');
  }
  if(c.room)info.push(WritingSpace.label(c.room));
  if(c.options)info.push(numbers(c.options.length,'choice'));
  return info.filter(Boolean).join(' · ');
 }
 function optionList(){
  const menu=field('filter');menu.replaceChildren();
  option(menu,'All problems','all');
  const groups=new Map([['Section',[]],['Practice label',[]],['Settings',[]],['Question type',[]]]);
  const add=(group,key,title,test)=>{
   const count=base.items.filter(test).length;
   if(count)groups.get(group).push(new Option(title+' ('+count+')',key));
  };
  for(const part of original.parts||[]){
   add('Section','part/'+part.start,(part.start+1)+' · '+part.title,(_,i)=>i>=part.start&&i<=part.end);
  }
  for(const [value,label] of Object.entries(sheets.lessons.phases))add('Practice label',value,label,t=>t[4].step===value);
  add('Practice label','plain','No label',t=>!t[4].step);
  add('Settings','example','With worked example',t=>t[4].demo);
  add('Settings','hidden','Help hidden',t=>t[4].hideHelp);
  add('Settings','flexible','Flexible numbers',t=>!t[3]);
  add('Settings','kept','Kept Studio numbers',t=>t[3]&&!batch.fixed(t[4]));
  add('Settings','fixed','Teacher questions',t=>batch.fixed(t[4]));
  for(const id of new Set(base.items.map(t=>t[4].id)))add('Question type','id/'+id,name(id),t=>t[4].id===id);
  for(const [label,options] of groups){
   if(!options.length)continue;
   const g=node('optgroup');g.label=label;g.append(...options);menu.append(g);
  }
 }
 function matches(i,key){
  const m=meta(i);
  if(key==='all')return true;
  if(key.startsWith('part/'))return 'part/'+original.cards[i].section?.start===key;
  if(key==='example')return !!m.demo;
  if(key==='hidden')return !!m.hideHelp;
  if(key==='flexible')return !base.items[i][3];
  if(key==='kept')return base.items[i][3]&&!batch.fixed(m);
  if(key==='fixed')return batch.fixed(m);
  if(key==='plain')return !m.step;
  return key===m.step||key==='id/'+m.id;
 }
 function filter(){
  const key=field('filter').value;
  const from=field('from'),to=field('to');
  from.replaceChildren();to.replaceChildren();
  boxes.forEach((box,i)=>{
   box.parentNode.hidden=!matches(i,key);
   if(!box.parentNode.hidden)for(const list of [from,to])option(list,String(i+1),i);
  });
  to.selectedIndex=to.options.length-1;
  field('list').scrollTop=0;
  preview();
 }
 function problemList(){
  const pos=field('before'),src=field('source'),list=field('list');
  list.replaceChildren();pos.replaceChildren();src.replaceChildren();
  boxes=original.cards.map((c,i)=>{
   const box=node('input'),label=node('label',undefined,'check'),copy=node('span');
   box.type='checkbox';box.id='batch-pick-'+i;
   const id=(i+1)+' · '+short(c.q);
   copy.append(node('strong',(i+1)+'. '+c.q),node('small',describe(original,i)));
   label.append(box,copy);list.append(label);
   option(pos,'Before '+id,i);
   if(batch.shared(meta(i)))option(src,id,i);
   return box;
  });
  option(pos,'At the end',boxes.length);pos.value=String(boxes.length);
  const share=action.querySelector('[value="share"]');
  share.disabled=!src.options.length;
  share.textContent=share.disabled?'Reuse mat · add a custom mat first':'Reuse a work mat…';
 }
 const value=k=>/^\d+$/.test(field(k).value)?Number(field(k).value):field(k).value;
 function settings(){
  const key=action.value;
  if(quick[key])return {action:'adjust',...quick[key]};
  const config={action:key};
  if(key==='room')config.room=value('space')==='default'?'default':WritingSpace.config(value('space'),+value('work-rows'));
  if(key==='sections'){
   const source=field('section').value;
   config.section=source==='new'?{title:field('heading').value,directions:field('directions').value.replace(/\s*\n\s*/g,' ')}:
    source.startsWith('reuse/')?meta(+source.slice(6)).section:source;
   config.page=value('page');
  }
  if(key==='adjust')for(const k of custom)config[k]=value(k);
  if(key==='share')config.source=value('source');
  if(['copy','move','parallel'].includes(key))config.before=value('before');
  return config;
 }
 function preview(){
  const picks=selected(),outside=picks.filter(i=>boxes[i].parentNode.hidden).length;
  field('count').textContent=picks.length+' selected'+(outside?' · '+outside+' outside this filter':'')+' · '+shown().length+' shown';
  const summary=field('summary'),impact=field('impact'),notes=field('notes'),after=field('after'),apply=field('apply');
  const key=action.value,remove=key==='remove';
  apply.disabled=true;apply.classList.toggle('remove',remove);
  apply.textContent=remove?'Remove selected':'Apply changes';
  area('room',key==='room');area('work-size',!['default','none'].includes(field('space').value));
  area('sections',key==='sections');area('writing',field('section').value==='new');
  area('options',key==='adjust');area('mat',key==='share');area('place',['move','copy','parallel'].includes(key));
  field('explain').textContent=guidance[key]||'Choose one change or combine several settings under Customize.';
  notes.replaceChildren();after.replaceChildren();summary.textContent='Undo restores the whole edit.';
  impact.classList.remove('error');proposal=null;
  if(!picks.length||!key){
   impact.textContent=!picks.length?'Select the problems to change.':numbers(picks.length,'problem')+' selected. Choose a change for a preview.';
   return;
  }
  try{
   const result=batch.build(base,picks,settings());
   const {setup,skipped,changes}=result;
   const count=changes.length;
   const skip=new Map();
   for(const {i,why} of skipped){
    if(!skip.has(why))skip.set(why,[]);
    skip.get(why).push(i+1);
   }
   for(const [reason,which] of skip)notes.append(node('p',reason+' · '+which.join(', ')));
   if(base.directions&&(quick[key]?.phase||key==='adjust'&&value('phase')!=='same'||['move','remove','parallel'].includes(key)))
    notes.append(node('p','Directions stay as written. Check that they still fit the new sequence.'));
   for(const text of result.notes)notes.append(node('p',text));
   const verb=remove?'Remove':key==='move'?'Move':['copy','parallel'].includes(key)?'Add':'Change';
   if(!setup){
    impact.textContent=key==='adjust'&&custom.every(k=>field(k).value==='same')?'Choose at least one setting.':'No changes for this selection.';
    return;
   }
   const [next]=sheets.versions(setup);
   impact.textContent=verb+' '+numbers(count,'problem')+(skipped.length?' · '+skipped.length+' unchanged':'')+
    (base.count!==setup.count?' · '+setup.count+' total':'');
   const list=node('ul');list.tabIndex=0;
   list.setAttribute('aria-label',remove?'Problems to remove':'Problems after applying changes');
   after.append(node('strong',remove?'To remove':'After applying'),list);
   for(const {from,to} of changes){
    const row=node('li'),c=remove?original.cards[from]:next.cards[to];
    const marker=remove||from===to?String(from+1):key==='move'?(from+1)+' → '+(to+1):String(to+1);
    row.append(node('span',marker+'. '+c.q));
    if(!remove){
     row.append(node('small',describe(next,to)));
     const part=next.cards[to].section;
     if(key==='sections'&&part?.directions)row.append(node('small',part.directions));
     if(c.q!==original.cards[from].q)row.append(node('small','From '+(from+1)+' · '+original.cards[from].q,'batch-prior'));
    }
    list.append(row);
   }
   if(next.repeated&&next.repeated>original.repeated)notes.append(node('p','The preview includes repeated questions.'));
   proposal=setup;
   apply.disabled=false;
   summary.textContent=verb+' '+numbers(count,'problem')+'. Undo restores the group.';
  }catch(e){impact.textContent=e.message;impact.classList.add('error')}
 }
 function range(open){
  area('range-box',open);
  field('range').setAttribute('aria-expanded',String(open));
  if(open)field('from').focus();
 }
 function open(mode=''){
  if(!current||current.number>1)return;
  stamp=revision;
  base=sheets.editable(current.s);original=sheets.plan(base);
  const choices=field('section');
  while(choices.options.length>4)choices.remove(4);
  const seen=[];
  base.items.forEach((t,i)=>{
   const part=t[4].section;
   if(!part||seen.some(p=>sheets.sections.same(p,part)))return;
   seen.push(part);option(choices,'Use '+(i+1)+' · '+part.title,'reuse/'+i);
  });
  choices.value='new';field('page').value='same';field('heading').value=field('directions').value='';
  field('space').value='grid';field('work-rows').value=String(base.workRows||4);
  action.value=mode;for(const k of custom)field(k).value='same';
  field('versions').textContent=own?'Applying creates an editable sheet and keeps your pasted list. Undo returns to the list.':
   base.copies>1?'Showing version 1. Changes apply to all '+base.copies+' versions. Flexible numbers can change on later versions.':
    'Changes apply to print and digital HTML. Save your setup to keep editing later.';
  optionList();problemList();range(false);filter();
  dialog.showModal();field('body').scrollTop=0;
 }
 field('apply').onclick=()=>{
  if(!proposal||!dialog.open)return;
  if(revision!==stamp||!current||current.number>1){
   field('impact').textContent='The worksheet changed. Close and reopen Edit several.';
   field('apply').disabled=true;return;
  }
  const result=proposal;
  dialog.close();commitSheet(result);
  el('batch').focus({preventScroll:true});
  el('status').textContent+=' · Changes applied. Undo restores the group.';
 };
 for(const k of ['close','cancel'])field(k).onclick=()=>dialog.close();
 dialog.onclose=()=>{if(dialog.open)return;proposal=original=base=boxes=null;field('list').replaceChildren();field('after').replaceChildren()};
 field('filter').onchange=filter;
 field('range').onclick=()=>range(field('range-box').hidden);
 field('add-range').onclick=()=>{
  const a=value('from'),b=value('to');
  for(const i of shown())if(i>=Math.min(a,b)&&i<=Math.max(a,b))boxes[i].checked=true;
  preview();
 };
 field('all').onclick=()=>{for(const i of shown())boxes[i].checked=true;preview()};
 field('clear').onclick=()=>{for(const b of boxes)b.checked=false;preview()};
 field('next').onclick=()=>action.focus();
 field('back').onclick=()=>field('filter').focus();
 field('list').onchange=preview;
 for(const name of ['action','space','work-rows','section','page','source','before',...custom])field(name).onchange=preview;
 for(const name of ['heading','directions'])field(name).oninput=preview;
 el('batch').onclick=()=>open();
 el('edit-sections').onclick=()=>open('sections');
 el('edit-room').onclick=()=>open('room');
})();
