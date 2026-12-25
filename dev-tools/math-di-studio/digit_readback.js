// Read only the numbers a learner entered or can see in this chart.
// Never infer the missing number from the other entries.
const DigitReadback=(()=>{
 const labels=['Marks','First number','Second number','Result'];
 const digits=v=>/^\d{1,2}$/.test(v)?v:'';
 function describe(places,lines,selected,sign,editable){
  const value=(j,k)=>digits(lines[j][k])||'blank';
  if(selected[0]==='c'){
   const k=Number(selected.slice(1));
   return {text:places[k]+' column. Mark '+value(0,k)+'. First number, '+value(1,k)+'. '+
    (sign==='+'?'Add':'Take away')+' '+value(2,k)+'. Result, '+value(3,k)+'.'};
  }
  const j=Number(selected.slice(1)),cells=lines[j];
  const text=labels[j]+'. '+places.map((p,k)=>p+', '+value(j,k)+'.').join(' ');
  if(!j||!editable[j])return {text};
  const row=cells.map(x=>digits(x)||' ').join('').trimStart();
  // Preserve intentional zeros. Never join across a gap or fill a blank.
  if(!row)return {text,notice:'Write in this row to use it as your answer.'};
  if(!/^\d+$/.test(row)||cells.some(x=>x.length>1))return {text,notice:'Check for an empty place between digits or at the right end.'};
  return {text:text+' The row reads '+[...row].join(', ')+'.',row};
 }
 function attach({board,table,places,choose,stopReading,restorers}){
  const problem=board.closest('.problem'),answer=problem.querySelector('input.response');
  const base=problem.id+'-readback',number=problem.id.split('-').pop();
  const node=(tag,text='',cls='')=>{
   const n=document.createElement(tag);n.className=cls;n.textContent=text;
   if(tag==='button')n.type='button';
   return n;
  };
  const cells=Array.from(table.tBodies[0].rows,r=>Array.from(r.cells).slice(1));
  const sign=table.tBodies[0].rows[2].cells[0].textContent;
  const editable=cells.map(r=>r.some(td=>td.querySelector('input')));
  const read=()=>cells.map(r=>r.map(td=>(td.querySelector('input')?.value??td.textContent).trim()));
  const next=node('button','','digit-next');
  const nameNext=()=>{
   const k=choose.value===''?places.length-1:Number(choose.value)-1;
   next.textContent=k<0?'Show all places':'Show '+places[k].toLowerCase();
  };
  next.onclick=()=>{
   const k=choose.value===''?places.length-1:Number(choose.value)-1;
   choose.value=k<0?'':String(k);choose.dispatchEvent(new Event('change',{bubbles:true}));
  };
  nameNext();board.querySelector('.digit-view').append(next);
  const panel=node('details','','digit-readback js'),summary=node('summary','Read back my work');
  summary.append(node('span',' on problem '+number,'sr'));
  const label=node('label','Place or row'),pick=node('select');
  for(let k=places.length-1;k>=0;k--)pick.append(new Option(places[k]+' column','c'+k));
  for(const j of [1,2,3,0])pick.append(new Option(labels[j]+' row','r'+j));
  label.append(pick);
  const words=node('p','','digit-said'),listen=node('button','Read my digits aloud','digit-speak');
  words.id=base;words.setAttribute('aria-live','polite');words.setAttribute('aria-atomic','true');
  listen.hidden=true;listen.dataset.read=base;listen.dataset.idle=listen.textContent;
  listen.setAttribute('aria-label','Read my digits aloud on problem '+number);
  const notice=node('p','','small digit-notice'),copy=node('button','','digit-copy');
  const confirm=node('div','','digit-confirm');
  const accept=node('button','Replace answer'),cancel=node('button','Keep my answer');
  confirm.append(node('p','There is already an answer. Replace it with this row?'),accept,cancel);
  const undo=node('button','Undo answer copy','digit-back');
  const status=node('p','','small digit-copy-status');
  status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
  const liveDiag=node('p','','small digit-live-diag');
  liveDiag.setAttribute('role','status');liveDiag.setAttribute('aria-atomic','true');liveDiag.hidden=true;
  panel.append(summary,label,words,listen,notice,copy,confirm,undo,status);board.append(liveDiag,panel);
  let prior,pending,self=false;
  const spec=()=>describe(places,read(),pick.value,sign,editable);
  function paintLiveDiag(){
   const lines=read(),markCols=lines[0].flatMap((v,k)=>v?[places[k].toLowerCase()]:[]);
   const resDesc=describe(places,lines,'r3',sign,editable);
   const ansClean=(answer?.value||'').replace(/,/g,'').trim();
   let msg='';
   if(resDesc.row&&ansClean&&/^\d+$/.test(ansClean)&&resDesc.row.replace(/^0+(?=\d)/,'')!==ansClean.replace(/^0+(?=\d)/,'')){
    msg='Column check: your Result row reads '+resDesc.row+', while your Answer box shows '+ansClean+'. Read each place to check they match.';
   }else if(markCols.length){
    msg='Regrouping mark entered in '+markCols.join(' and ')+'. Read each column from ones to the left to check your trade.';
   }
   liveDiag.textContent=msg;liveDiag.hidden=!msg;
  }
  function paint(message=''){
   const result=spec();
   if(words.textContent!==result.text)words.textContent=result.text;
   notice.textContent=answer?result.notice||'':'';
   notice.hidden=!notice.textContent;
   copy.hidden=!answer||!result.row;
   copy.textContent=copy.hidden?'Use this row':'Use '+result.row+' as my answer';
   copy.setAttribute('aria-disabled',String(!!answer&&answer.value===result.row));
   pending=undefined;confirm.hidden=true;
   undo.hidden=prior===undefined;
   status.textContent=message;
   paintLiveDiag();
  }
  function refresh(){
   // Keep the words current before a disclosure opens. The native
   // toggle event can arrive after the first paint or the next key.
   if(panel.open)stopReading();
   paint();
  }
  const choosePlace=()=>{
   pick.value='c'+(choose.value===''?places.length-1:choose.value);
  };
  choosePlace();paint();
  board.addEventListener('digitchange',()=>{
   nameNext();
   if(choose.value!=='')choosePlace();
   refresh();
  });
  board.addEventListener('input',e=>{if(e.target.matches('input[data-digit]'))refresh()});
  pick.onchange=refresh;
  panel.ontoggle=()=>{
   if(!panel.open){stopReading();pending=undefined;confirm.hidden=true;status.textContent=''}

  };
  function write(value){
   self=true;
   try{
    answer.value=value;
    answer.dispatchEvent(new Event('input',{bubbles:true}));
   }finally{self=false}
  }
  function apply(value){
   prior=answer.value;write(value);
   paint('Copied '+value+' to the answer for problem '+number+'. Check that it is the number you meant.');
   undo.focus({preventScroll:true});undo.scrollIntoView({block:'nearest'});
  }
  copy.onclick=()=>{
   stopReading();
   const {row}=spec();if(!answer||!row)return;
   if(answer.value===row)return paint('This number is already in your answer.');
   if(!answer.value)return apply(row);
   pending={row,original:answer.value};confirm.hidden=false;
   accept.textContent='Replace with '+row;cancel.focus();
  };
  accept.onclick=()=>{
   const {row}=spec();
   if(!answer||!row||pending?.row!==row||answer.value!==pending.original){
    paint('The row or answer changed. Check it before copying.');pick.focus();return;
   }
   apply(row);
  };
  cancel.onclick=()=>{paint('Your answer stayed the same.');copy.focus()};
  undo.onclick=()=>{
   if(!answer||prior===undefined)return;
   stopReading();write(prior);prior=undefined;
   paint('Previous answer restored.');(copy.hidden?pick:copy).focus();
  };
  answer?.addEventListener('input',()=>{
   if(!self){prior=undefined;paint()}
  });
  restorers.push(()=>{prior=undefined;panel.open=false;choosePlace();paint()});
 }
 return {describe,attach};
})();
if(typeof module==='object'&&module.exports)module.exports=DigitReadback;
