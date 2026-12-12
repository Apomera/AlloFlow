// This navigator lives only in the teacher shell. Read the current page
// and visible controls on demand, including when a setup is incomplete.
function createWorksheetNavigation(){
 const list=el('find-list'),filter=el('find-query'),scope=el('find-area'),dialog=el('find-on-sheet');
 const bar=el('sheet-nav'),pick=el('sheet-page'),back=el('page-back'),next=el('page-forward');
 const strip=el('mobile-jump'),preview=el('preview');
 let pages=[],rows=[],locations=[],frame=0;
 const node=(tag,cls,text='')=>{
  const item=document.createElement(tag);item.className=cls;item.textContent=text;return item;
 };
 const move=(target,block='center')=>{
  if(!target)return;
  target.focus({preventScroll:true});
  target.scrollIntoView({block,inline:'nearest'});
 };
 function updateButtons(page){
  back.setAttribute('aria-disabled',String(page<=0));
  next.setAttribute('aria-disabled',String(page>=pages.length-1));
 }
 function atTop(){
  frame=0;
  if(!pages.length||document.querySelector('dialog[open]'))return;
  const top=Math.max(0,strip.getBoundingClientRect().bottom,bar.getBoundingClientRect().bottom);
  let page=0;
  for(let i=1;i<pages.length;i++){
   if(pages[i].getBoundingClientRect().top>top+60)break;
   page=i;
  }
  const last=pages.at(-1).getBoundingClientRect(),bottom=document.documentElement.scrollHeight-window.scrollY;
  if(bottom<=innerHeight+5&&last.top<innerHeight&&last.bottom<=innerHeight+8)page=pages.length-1;
  if(pick.selectedIndex!==page){pick.selectedIndex=page;updateButtons(page)}
 }
 function measure(){if(!frame)frame=requestAnimationFrame(atTop)}
 function showPage(i){
  if(!pages[i])return;
  pick.selectedIndex=i;updateButtons(i);
  pages[i].scrollIntoView({block:'start',inline:'nearest'});
 }
 pick.onchange=()=>showPage(pick.selectedIndex);
 back.onclick=()=>showPage(pick.selectedIndex-1);
 next.onclick=()=>showPage(pick.selectedIndex+1);
 el('jump-tools').onclick=()=>{(keyShown?el('key'):el('student')).focus({preventScroll:true});el('work').scrollIntoView({block:'start'})};
 const describe=()=>keyShown?'Private key':'Student copy';
 function update(){
  pages=Array.from(preview.querySelectorAll('.ws-page'));
  const descriptions=WorksheetIndex.pages(current);
  pick.replaceChildren();
  for(const [i,page] of pages.entries()){
   const name=descriptions[i]?.title||('Page '+(i+1));
   option(pick,name,i);
   page.tabIndex=-1;page.setAttribute('role','group');page.setAttribute('aria-label',describe()+' · '+name);
  }
  bar.classList.toggle('private',!!keyShown);
  bar.classList.toggle('short',pages.length<=1);
  el('sheet-mode').textContent=describe()+(current?.number?' · V'+current.number:'');
  bar.querySelector('.sheet-progress').hidden=pages.length<2;
  updateButtons(0);measure();
 }
 window.addEventListener('scroll',measure,{passive:true});
 window.addEventListener('resize',measure);
 // When tabbing backwards a browser may consider the next field visible
 // even when a sticky toolbar covers it. Keep the whole focus ring clear.
 document.addEventListener('focusin',event=>{
  const target=event.target;
  if(!target.closest('#settings,#work')||bar.contains(target))return;
  requestAnimationFrame(()=>{
   if(target!==document.activeElement||!target.matches(':focus-visible'))return;
   let top=0;
   for(const tool of [strip,bar]){
    const r=tool.getBoundingClientRect();
    if(getComputedStyle(tool).position==='sticky'&&r.height&&r.top<=1&&r.bottom>top)top=r.bottom;
   }
   const box=target.getBoundingClientRect();
   if(top&&box.top<top+7&&box.bottom>0&&box.height<innerHeight-top-14)
    window.scrollBy(0,Math.floor(box.top-top-7));
  });
 });
 // These are pointers to the existing controls. A jump must never
 // generate, edit, switch copies, write a file or start printing.
 const shortcuts=[
  ['title','Worksheet title','name header rename'],
  ['directions','Directions','instructions heading'],
  ['choice-count','Number answers','answers multiple choice options write in'],
  ['space','Writing space','graph paper ruled lined grid square blank height work rows'],
  ['size','Print size','large small text'],
  ['layout','Equation layout','horizontal vertical stacked'],
  ['edit-sections','Sections and page breaks','group headings'],
  ['skill','Main skill','math topic operation'],
  ['review','Review skill','mix in cumulative'],
  ['count','Number of problems','count add length quantity'],
  ['level','Number range','level difficulty'],
  ['format','Problem type','stories tiles equations'],
  ['support','Teaching support','automatic model hints guide fade'],
  ['prompt-mode','Step prompts','hint decision first move'],
  ['digit-mode','Place-value columns','vertical regroup carry borrow align chart'],
  ['jump-mode','Number line jumps','model count'],
  ['block-mode','Tens and ones blocks','model place value'],
  ['strip-mode','Fraction strips','shading'],
  ['counter-mode','Counter groups','model sharing'],
  ['columns','Page columns','layout single one two'],
  ['font','Text style','font monospaced serif'],
  ['nameLine','Name and date fields','header remove'],
  ['copies','Number of versions','copies print'],
  ['version','Preview a version','copies'],
  ['preset','Quick start','templates blank start over scratch'],
  ['lines','Pasted problems','list equations'],
  ['own','Paste a list','type my own problems equations'],
  ['lesson-revise','Adjust plan','range limits'],
  ['open-guide','Find a skill','observations browse'],
  ['open-lesson','Plan a lesson','together review exit limits'],
  ['open-contrast','Reteach one step','contrast compare'],
  ['show-samples','Sample sets','ready made examples'],
  ['open-bank','Add from a set','import insert merge saved setup question bank add sample existing worksheet review'],
  ['add','Add a problem','new write own custom equation story'],
  ['worked-examples','Worked examples','teacher model'],
  ['batch','Edit several','change selected hide help bulk'],
  ['arrange','Arrange problems','move copy delete reorder'],
  ['teach-sheet','Teach this sheet','project board class'],
  ['student','Student copy','preview return'],
  ['key','Worked key','private teacher solution answers'],
  ['digital','Digital HTML','save interactive student math pad high contrast download'],
  ['export-open','Export set','download zip files'],
  ['print','Print or PDF','download'],
  ['save','Save setup','teacher backup json'],
  ['review-work','Review student work','open answers returns practice retry']
 ];
 function close(target){
  dialog.close();
  list.replaceChildren();filter.value='';rows=[];locations=[];
  if(target){
   const panel=target.closest('details');
   if(panel)panel.open=true;
   target.classList.add('find-landed');
   target.addEventListener('blur',()=>target.classList.remove('find-landed'),{once:true});
   const anchor=target.classList.contains('ws-page')||target.getBoundingClientRect().height>innerHeight-160;
   move(target,anchor?'start':'center');
  }
 }
 function editAt(i){
  const trigger=locations[i]?.querySelector('.edit-row');
  if(!trigger)return;
  close(trigger);trigger.click();
 }
 function problemButton(host,row){
  const location=locations[row.number-1];
  if(!location)return;
  const item=node('li','find-result'),view=node('button','find-view'),label=node('strong','',String(row.number));
  const text=node('span','find-title',row.title);
  const tags=node('span','find-tags',[row.where,...row.tags].join(' · '));
  const detail=node('span','find-desc');detail.append(text,tags);
  view.type='button';
  view.setAttribute('aria-label','Show problem '+row.number+' · '+row.title+' · '+tags.textContent);
  view.onclick=()=>close(location);
  view.append(label,detail);item.append(view);
  if(location.querySelector('.edit-row')){
   const edit=node('button','find-edit','Edit');
   edit.type='button';edit.setAttribute('aria-label','Edit from list · Problem '+row.number);edit.setAttribute('aria-haspopup','dialog');
   edit.onclick=()=>editAt(row.number-1);item.append(edit);
  }
  host.append(item);
 }
 function controlButton(host,[id,name]){
  const button=node('button','find-tool'),control=el(id);
  button.type='button';button.append(node('span','',name));
  const value=control.id==='preset'?'':
   control.tagName==='SELECT'?control.selectedOptions[0]?.textContent:
   control.type==='checkbox'?control.checked?'On':'Off':
   control.type==='number'?control.value:'';
  if(value)button.append(node('span','find-tags',value));
  button.onclick=()=>close(control);
  const item=node('li','');item.append(button);host.append(item);
 }
 function render(){
  list.replaceChildren();
  const range=scope.value,term=WorksheetIndex.fold(filter.value);
  const found=range==='settings'?[]:WorksheetIndex.find(rows,term);
  const tools=range==='questions'?[]:shortcuts.filter(([id,label,aliases])=>{
   const target=el(id);
   if(!target||target.disabled||target.closest('[hidden]'))return false;
   const terms=WorksheetIndex.fold(label+' '+aliases);
   return !term||term.split(' ').every(w=>terms.includes(w));
  });
  const count=(n,what)=>n+' '+what+(n===1?'':'s');
  const pageNumber=term.match(/^page\s*(\d+)$/);
  const matches=range==='settings'||!pageNumber?[]:WorksheetIndex.pages(current).filter(x=>x.page===Number(pageNumber[1]));
  el('find-count').textContent=!matches.length&&!found.length&&!tools.length?'No matches. Try a different word or look in Everything.':
   [matches.length&&'1 page',range!=='settings'&&count(found.length,'problem'),range!=='questions'&&count(tools.length,'control')].filter(Boolean).join(' · ');
  const section=(title,kind,source,write)=>{
   if(!source.length)return;
   const heading=node('h3','',title),host=node('ul',kind);
   source.forEach(entry=>write(host,entry));list.append(heading,host);
  };
  section('Preview','find-tools',matches,(host,record)=>{
   const entry=node('li',''),button=node('button','find-tool',record.title);
   button.onclick=()=>close(pages[record.page-1]);entry.append(button);host.append(entry);
  });
  const toolsList=()=>section('Settings and tools','find-tools',tools,controlButton);
  const problemList=()=>section('Problems'+(current?.number?' · Version '+current.number:''),'find-rows',found,problemButton);
  // Prefer a named control when searching for a setting shared by many
  // questions. An empty search opens on the actual questions.
  if(term&&tools.length&&found.length&&tools.some(t=>WorksheetIndex.fold(t[1]).startsWith(term))){
   toolsList();problemList();
  }else{problemList();toolsList()}
  dialog.querySelector('.dialog-body').scrollTop=0;
 }
 function open(){
  el('find-help').textContent=current?.number>1?'Viewing version '+current.number+'. Edit on version 1. Enter opens the first match.':
   !current?'The current sheet needs attention. Jump to a setting to fix it.':'Try #3, 8 + 5, page 2 or a setting like grid. Enter opens the first match.';
  scope.value='all';filter.value='';
  rows=WorksheetIndex.rows(current,SheetView,DigitalSheet);
  locations=[];
  for(const card of preview.querySelectorAll('.ws-item')){
   const number=Number(card.querySelector('.ws-num')?.textContent);
   // Two pages can share a question when its steps need a page of their own.
   if(number&&!locations[number-1]){
    card.tabIndex=-1;card.setAttribute('role','group');
    card.setAttribute('aria-label',describe()+' · Problem '+number);
    locations[number-1]=card;
   }
  }
  render();dialog.showModal();filter.focus();
 }
 el('jump-search').onclick=el('mobile-find').onclick=open;
 el('find-close').onclick=()=>close();
 filter.oninput=scope.onchange=render;
 filter.onkeydown=event=>{
  if(event.isComposing)return;
  if(event.key==='Escape'){event.preventDefault();close();return}
  if(!['Enter','ArrowDown'].includes(event.key))return;
  const first=list.querySelector('button');
  if(!first)return;
  event.preventDefault();
  if(event.key==='Enter')first.click();else first.focus();
 };
 dialog.addEventListener('close',()=>{
  if(!dialog.open){list.replaceChildren();filter.value='';locations=[];rows=[];measure()}
 });
 return {update};
}
