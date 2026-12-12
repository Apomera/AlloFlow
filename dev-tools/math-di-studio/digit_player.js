// The inputs are the record. Display preferences and Undo stay on this page.
// No solution or checking logic is needed to run the student chart.
function enhanceDigitRows(stopReading,restorers){
 const node=(tag,text='')=>{
  const el=document.createElement(tag);el.textContent=text;return el;
 };
 const digitsOnly=value=>value.replace(/[０-９٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace(/\D/g,'');
 for(const board of document.querySelectorAll('.digit-board')){
  const table=board.querySelector('table'),status=board.querySelector('.digit-status');
  const fields=Array.from(board.querySelectorAll('input[data-digit]'));
  const places=Array.from(table.querySelectorAll('thead th'),th=>th.getAttribute('aria-label'));
  const view=board.querySelector('.digit-view'),actions=board.querySelector('.digit-actions');
  const label=node('label','Show '),choose=node('select');
  choose.append(new Option('All places',''));
  places.forEach((name,col)=>choose.append(new Option(name+' only',String(col))));
  label.append(choose);view.append(label);
  const hint=node('p','Use ↑ or ↓ to move within a column.');hint.className='small';view.append(hint);
  const undo=node('button','Undo entry'),clear=node('button','Clear columns');
  undo.type=clear.type='button';
  actions.append(undo,clear);
  let restoring=false;
  const history=[];
  const read=()=>fields.map(field=>field.value);
  let before=read();
  function refresh(message){
   undo.setAttribute('aria-disabled',String(!history.length));
   clear.setAttribute('aria-disabled',String(!before.some(Boolean)));
   status.textContent=message;
  }
  function remember(){
   history.push(before);
   if(history.length>80)history.shift();
   before=read();
  }
  function filter(){
   stopReading();
   const at=choose.value;
   table.classList.toggle('digit-one',at!=='');
   Array.from(table.rows).forEach(row=>Array.from(row.cells).forEach((cell,i)=>{
    cell.classList.toggle('digit-out',i>0&&at!==''&&i!==Number(at)+1);
   }));
   // Filtering changes the view only. Keep the other places in every
   // printed copy, return file and accessible full chart.
   board.dispatchEvent(new Event('digitchange'));
   refresh(at===''?'Showing all places.':'Showing '+places[at].toLowerCase()+'. Other places are kept.');
  }
  choose.onchange=filter;
  function replace(values,message){
   restoring=true;
   try{
    board.dispatchEvent(new Event('digitchange'));
    fields.forEach((field,i)=>{
     if(field.value===values[i])return;
     field.value=values[i];
     field.dispatchEvent(new Event('input',{bubbles:true}));
    });
   }finally{restoring=false}
   before=read();refresh(message);
  }
  undo.onclick=()=>{
   if(!history.length)return refresh('No entry to undo.');
   const prior=history.pop(),i=before.findIndex((v,j)=>v!==prior[j]);
   const detail=i>=0&&before.filter((v,j)=>v!==prior[j]).length===1?
    ' '+fields[i].dataset.digit+' is '+(prior[i]||'blank')+'.':'';
   replace(prior,'Undone.'+detail);
  };
  clear.onclick=()=>{
   if(!before.some(Boolean))return refresh('These columns are already clear.');
   remember();
   replace(fields.map(()=>''),'Cleared all places in this chart. Undo can restore them.');
  };
  fields.forEach(field=>{
   const capture=()=>{
    if(restoring)return;
    const raw=field.value,clean=digitsOnly(raw).slice(0,field.maxLength);
    if(raw!==clean)field.value=clean;
    if(fields.some((f,i)=>before[i]!==f.value))remember();
    refresh(digitsOnly(raw).length!==raw.length?'Use digits from 0 to 9.':'');
   };
   field.addEventListener('input',event=>{if(!event.isComposing)capture()});
   field.addEventListener('compositionend',()=>{
    capture();field.dispatchEvent(new Event('input',{bubbles:true}));
   });
   field.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing)return;
    const step=event.key==='ArrowUp'?-1:event.key==='ArrowDown'?1:0;
    if(!step)return;
    const column=fields.filter(f=>f.dataset.col===field.dataset.col);
    const next=column[column.indexOf(field)+step];
    if(next){event.preventDefault();next.focus()}
   });
  });
  restorers.push(()=>{history.length=0;before=read();choose.value='';filter();refresh('')});
  DigitReadback.attach({board,table,places,choose,stopReading,restorers});
  refresh('');
 }
}
