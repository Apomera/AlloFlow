// Student-only controls. Keep a path as one data-save field, independent
// of jump size and other temporary choices. Only undos for the current path
// travel with saved work, never abandoned moves.
function enhanceJumpLines(progress,stopReading,restorers){
 for(const board of document.querySelectorAll('.jump-board')){
  const line=JumpLine.config(JSON.parse(board.dataset.line));
  const find=selector=>board.querySelector(selector);
  const state=find('.jump-state'),start=find('.jump-start'),size=find('.jump-size');
  const surface=find('.jump-plot'),status=find('.jump-status'),log=find('.jump-log');
  const undo=[],redo=[];
  let trail;
  function restore(){
   undo.length=redo.length=0;size.selectedIndex=0;
   trail=JumpLine.decode(line,state.value)||JumpLine.home(line);
   for(let len=JumpLine.home(line).length;len<trail.length;len++)undo.push(trail.slice(0,len));
   if(trail.length>1)size.value=String(Math.abs(trail.at(-1)-trail.at(-2)));
   log.open=false;paint();
  }
  const flag=(key,blocked)=>find('[data-jump="'+key+'"]').setAttribute('aria-disabled',String(blocked));
  function buttons(){
   flag('undo',!undo.length);flag('redo',!redo.length);flag('reset',!state.value);
   for(const [name,sign] of [['left',-1],['right',1]]){
    const amount=sign*Number(size.value);
    flag(name,!!JumpLine.hop(line,trail,amount).message);
   }
  }
  function say(message=''){
   const here=trail.at(-1);
   const current=document.createElement('strong');
   current.textContent=trail.length>1?'Now at '+JumpLine.words(here)+'. ':'';
   status.replaceChildren(current,document.createTextNode(JumpLine.summary(trail)));
   if(message){
    const note=document.createElement('span');note.className='place-message';
    note.textContent=message;status.append(note);
   }
  }
  function paint(message){
   state.value=JumpLine.encode(line,trail);
   if(start){
    start.value=trail.length?String(trail[0]):'';
    start.disabled=trail.length>1;
   }
   setSafeDom(surface,JumpLine.graphic(line,trail));
   const latest=find('.jump-last');
   latest.hidden=log.hidden=trail.length<2;
   latest.textContent=latest.hidden?'':JumpLine.describe(trail.at(-2),trail.at(-1));
   const list=log.querySelector('ol');
   list.replaceChildren();
   for(let j=1;j<trail.length;j++){
    const item=document.createElement('li'),symbol=document.createElement('span'),words=document.createElement('span');
    symbol.className='notation';symbol.setAttribute('aria-hidden','true');
    symbol.textContent=JumpLine.equation(trail[j-1],trail[j]);
    words.className='wording';words.textContent=JumpLine.describe(trail[j-1],trail[j]);
    item.append(symbol,words);list.append(item);
   }
   const more=find('.jump-latest');
   more.hidden=trail.length<=9;
   find('.jump-record').textContent=trail.length?'My path · '+trail.map(JumpLine.labels).join(' → '):'';
   say(message);buttons();
  }
  function set(next,message,history=undo){
   if(history===undo)redo.length=0;
   if(history)history.push(trail);
   if(undo.length>50)undo.shift();
   trail=next;
   board.closest('.aid')?.setAttribute('data-opened','');
   stopReading();paint(message);progress();
  }
  start?.addEventListener('change',()=>{
   if(trail.length<2)set(start.value===''?[]:[Number(start.value)]);
  });
  size.onchange=()=>{stopReading();buttons();say()};
  board.addEventListener('click',event=>{
   const action=event.target.closest('[data-jump]')?.dataset.jump;
   if(!action)return;
   if(action==='left'||action==='right'){
    const moved=JumpLine.hop(line,trail,Number(size.value)*(action==='left'?-1:1));
    if(moved.message){say(moved.message);return}
    set(moved.trail);
   }else if(action==='reset'&&state.value)set(JumpLine.home(line),'Start over. Undo brings your path back.');
   else if(action==='undo'&&undo.length)set(undo.pop(),'Undone.',redo);
   else if(action==='redo'&&redo.length){undo.push(trail);set(redo.pop(),'Redone.',null)}
  });
  restorers.push(restore);restore();
 }
}
