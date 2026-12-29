// Student adjustments change the displayed parts only. Re-entered work is
// reconstructed from one checked value. Neither shading nor the edge guide
// fills in the answer, moves the learner forward or assigns a score.
function enhanceStripBoards(progress,stopReading,restorers){
 for(const board of document.querySelectorAll('.strip-board')){
  const rows=StripModel.config(JSON.parse(board.dataset.strips)),find=key=>board.querySelector(key);
  const state=find('.strip-state'),surface=find('.strip-picture'),status=find('.strip-status');
  const buttons=name=>find('[data-strip="'+name+'"]'),edges=buttons('edges');
  const fields=Array.from(board.querySelectorAll('[data-strip-row]'));
  const undo=[],redo=[];
  let marked,aligned;
  function restore(){
   undo.length=redo.length=0;aligned=false;
   marked=StripModel.decode(rows,state.value)??null;
   if(marked)undo.push(null);
   paint();
  }
  const flag=(button,off)=>button.setAttribute('aria-disabled',String(off));
  const values=()=>marked||StripModel.home(rows);
  function paint(message=''){
   state.value=StripModel.encode(marked);
   const current=values();
   setSafeDom(surface,StripModel.graphic(rows,current,aligned));
   if(edges)edges.setAttribute('aria-pressed',String(aligned));
   flag(buttons('undo'),!undo.length);flag(buttons('redo'),!redo.length);flag(buttons('clear'),!marked);
   fields.forEach(el=>{
    const j=Number(el.dataset.stripRow);
    el.querySelector('select').value=marked?String(marked[j]):'';
    flag(el.querySelector('[data-strip=remove]'),!current[j]);
    flag(el.querySelector('[data-strip=add]'),current[j]===StripModel.capacity(rows[j]));
   });
   status.replaceChildren();
   rows.forEach((row,j)=>{
    const line=document.createElement('div');
    line.textContent=StripModel.status(row,current[j],j);status.append(line);
   });
   if(aligned){
    const comparison=document.createElement('strong');
    comparison.textContent=StripModel.align(rows,current);status.append(comparison);
   }
   if(message){
    const note=document.createElement('span');note.className='place-message';note.textContent=message;status.append(note);
   }
  }
  function apply(next,message='',remember=true){
   if(remember){
    undo.push(marked);if(undo.length>50)undo.shift();
    redo.length=0;
   }
   board.closest('.aid')?.setAttribute('data-opened','');
   marked=next;
   stopReading();paint(message);progress();
  }
  function adjust(j,n){
   if(n<0){paint('Only your striped parts can be removed.');return}
   if(n>StripModel.capacity(rows[j])){paint('That strip is full.');return}
   const next=values().slice();next[j]=n;
   apply(next);
  }
  for(const field of fields){
   const j=Number(field.dataset.stripRow),select=field.querySelector('select');
   select.onchange=()=>{
    if(select.value===''){paint();return}
    adjust(j,Number(select.value));
   };
  }
  board.addEventListener('click',event=>{
   const action=event.target.closest('[data-strip]')?.dataset.strip;
   if(!action)return;
   const field=event.target.closest('[data-strip-row]');
   if(field){
    const j=Number(field.dataset.stripRow);
    adjust(j,values()[j]+(action==='add'?1:-1));return;
   }
   if(action==='edges'){aligned=!aligned;stopReading();paint(aligned?'':'Edge guides off.')}
   else if(action==='clear'&&marked)apply(null,'Back to the given parts.');
   else if(action==='undo'&&undo.length){redo.push(marked);apply(undo.pop(),'Undone.',false)}
   else if(action==='redo'&&redo.length){undo.push(marked);apply(redo.pop(),'Redone.',false)}
  });
  restorers.push(restore);restore();
 }
}
