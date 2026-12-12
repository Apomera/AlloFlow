// The board reads only its checkboxes. It has no equation or target.
function enhancePairedRows(progress,restorers){
 for(const board of document.querySelectorAll('.pair-board')){
  const fields=Array.from(board.querySelectorAll('input[type=checkbox]'));
  const history=[],undo=board.querySelector('[data-pair=undo]'),status=board.querySelector('.pair-status');
  const read=()=>fields.map(f=>f.checked);
  let marks=read();
  function show(note=''){
   const {top,bottom}=PairedRows.counts(marks);
   status.textContent=note+PairedRows.describe(marks);
   undo.setAttribute('aria-disabled',String(!history.length));
   board.querySelector('[data-pair=empty]').setAttribute('aria-disabled',String(!top&&!bottom));
   board.querySelector('[data-pair=align]').setAttribute('aria-disabled',String(PairedRows.aligned(top,bottom).every((v,i)=>v===marks[i])));
   fields.forEach((field,j)=>{
    field.checked=marks[j];
    const other=PairedRows.index(1-PairedRows.row(j),PairedRows.col(j));
    field.parentElement.classList.toggle('partner',marks[j]&&marks[other]);
   });
  }
  function move(next,note){
   if(next.every((v,i)=>v===marks[i]))return;
   history.push(marks);
   if(history.length>80)history.shift();
   marks=next;show(note);progress();
  }
  for(const field of fields)field.addEventListener('change',()=>move(read()));
  board.addEventListener('click',event=>{
   const button=event.target.closest('[data-pair]');
   if(!button||button.getAttribute('aria-disabled')==='true')return;
   const action=button.dataset.pair;
   if(action==='undo'&&history.length){marks=history.pop();show('Undone. ');progress()}
   if(action==='empty')move(PairedRows.aligned(0,0),'Rows cleared. ');
   if(action==='align'){
    const {top,bottom}=PairedRows.counts(marks);
    move(PairedRows.aligned(top,bottom),'Lined up from the left. ');
   }
  });
  restorers.push(()=>{history.length=0;marks=read();show()});
  show();
 }
}
