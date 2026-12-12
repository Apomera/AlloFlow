// A text entry aid. Values flow through the original fields and their input
// events, so printing, saving, switching views and reviewing use the same text.
const MathPad=(()=>{
 const rows=['123+','456−','789×','.0/÷','<=>%'];
 const names={'+':'Plus','−':'Minus','×':'Times','÷':'Divide','.':'Point','/':'Fraction slash','<':'Less than',
  '=':'Equals','>':'Greater than','%':'Percent',' ':'Space','\n':'New line'};
 const keys=rows.join('');
 // A learner can mix keyboard input with pad buttons. Keep graphemes together
 // when deleting or moving even when text was pasted from another application.
 const breaker=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('en',{granularity:'grapheme'}):null;
 function bounds(value,i){
  if(i<0||i>=value.length)return [Math.max(i,0),Math.max(i,0)];
  const span=breaker?.segment(value).containing(i);
  if(span)return [span.index,span.index+span.segment.length];
  const low=/[\udc00-\udfff]/.test(value[i])&&i&&/[\ud800-\udbff]/.test(value[i-1])?i-1:i;
  return [low,low+(value.codePointAt(low)>65535?2:1)];
 }
 const caret=(value,at)=>({value,start:at,end:at});
 function edit({value,start,end},key,limit=-1){
  const range=start!==end;
  const [a,b]=bounds(value,start);
  const first=range?a:a<start?b:start;
  const last=range?bounds(value,end-1)[1]:first;
  if(key==='left')return caret(value,range?first:bounds(value,start-1)[0]);
  if(key==='right')return caret(value,range?last:bounds(value,end)[1]);
  const erase=key==='back';
  if(!erase&&!(key.length===1&&(keys.includes(key)||key===' '||key==='\n')))return {value,start,end};
  const from=erase&&!range?bounds(value,start-1)[0]:first;
  const put=erase?'':key;
  const result=value.slice(0,from)+put+value.slice(last);
  if(!erase&&limit>=0&&result.length>limit)return {value,start,end,full:true};
  return caret(result,from+put.length);
 }
 return {rows,names,keys,edit};
})();
if(typeof module==='object'&&module.exports)module.exports=MathPad;
function attachMathPad(stopReading){
 const toggle=document.getElementById('pad-mode');
 const area=document.getElementById('problems');
 const inputs=Array.from(area.querySelectorAll('input[type=text][data-save],textarea[data-save]'));
 if(!toggle)return;
 if(!inputs.length){toggle.closest('label').hidden=true;return}
 const {rows,names,keys,edit}=MathPad;
 const records=[];
 function make(tag,style,text=''){
  const el=document.createElement(tag);el.className=style;el.textContent=text;return el;
 }
 const button=(text,style='')=>{
  const b=make('button',style,text);b.type='button';return b;
 };
 const pad=make('div','math-pad js'),title=make('strong','pad-title'),bar=make('div','pad-head');
 const box=make('div','pad-line'),caret=make('span','pad-caret'),mark=make('span','pad-selection');
 const readout=make('span','sr'),notice=make('p','small pad-note');
 const toolbar=make('div','pad-keys'),controls=make('div','pad-controls');
 const guide=make('p','small pad-guide','Use the arrow keys to move between keys. Press Enter or Space to type. Esc closes the pad.');
 pad.id='math-pad';pad.hidden=true;pad.setAttribute('role','group');
 title.id='pad-title';pad.setAttribute('aria-labelledby',title.id);
 guide.id='pad-guide';toolbar.setAttribute('role','toolbar');toolbar.setAttribute('aria-label','Numbers and signs');
 toolbar.setAttribute('aria-describedby',guide.id);
 box.setAttribute('aria-hidden','true');
 readout.setAttribute('role','status');readout.setAttribute('aria-atomic','true');
 const done=button('Done');bar.append(title,done);
 pad.append(bar,box,readout,toolbar,controls,notice,guide);area.append(pad);
 let owner=null,history=[],writing=false;
 // Chromium can reset a textarea's selection asynchronously when focus
 // moves to a button after replacing selected text. Retain only the two
 // offsets while the pad is in control. Native edits replace them.
 const rangeFor=input=>({start:input.selectionStart,end:input.selectionEnd});
 const snapshot=()=>{
  const {input,range}=owner;
  const selected=range&&document.activeElement!==input?range:rangeFor(input);
  return {value:input.value,...selected};
 };
 function paint(message='',visible=false){
  const {value,start,end}=snapshot();
  mark.textContent=value.slice(start,end);
  box.replaceChildren(value.slice(0,start),caret,mark,value.slice(end));
  // Keep the insertion point visible without scrolling the page or input.
  box.scrollTop=caret.offsetTop-box.clientHeight/2;
  notice.hidden=!visible;notice.textContent=visible?message:'';
  undo.setAttribute('aria-disabled',String(!history.length));
  const say=value.length<=36?(value.replace(/[+−×÷./<=>%]/g,c=>' '+names[c]+' ').trim()||'Empty'):
   value.length+' characters';
  if(message)readout.textContent=message+' '+say+'.';
 }
 function close(back=false){
  if(!owner)return;
  const {input,launch}=owner;
  launch.setAttribute('aria-expanded','false');input.classList.remove('pad-target');
  pad.hidden=true;owner=null;history=[];
  box.replaceChildren();mark.textContent=readout.textContent='';
  if(back)launch.focus();
 }
 function press(key){
  if(!owner)return;
  const input=owner.input,old=snapshot(),isUndo=key==='undo';
  if(input.dataset.digit&&key.length===1&&!/[0-9]/.test(key))return paint('Use a number key for this cell.',true);
  if(isUndo&&!history.length)return paint('No pad entry to undo.',true);
  const next=isUndo?history.pop():edit(old,key,input.maxLength);
  if(next.full)return paint('This field holds '+input.maxLength+(input.maxLength===1?' digit.':' characters.')+' Delete a character first.',true);
  const changed=old.value!==next.value;
  if(changed&&!isUndo){
   history.push(old);if(history.length>48)history.shift();
  }
  if(changed)input.value=next.value;
  owner.range={start:next.start,end:next.end};
  input.setSelectionRange(next.start,next.end);
  if(changed){
   writing=true;
   try{input.dispatchEvent(new Event('input',{bubbles:true}))}finally{writing=false}
  }
  const position=next.start===0?'At the start.':next.end===next.value.length?'At the end.':'After character '+next.start+'.';
  const message=isUndo?'Undone.':key==='left'||key==='right'?position:key==='back'?
   changed?'Deleted.':'At the start.':(names[key]||key)+' entered.';
  paint(message,key==='back'&&!changed);
 }
 const action=(text,key,label)=>{
  const b=button(text);b.dataset.padAction=key;
  if(label)b.setAttribute('aria-label',label);
  controls.append(b);b.onclick=()=>press(key);
  return b;
 };
 action('←','left','Move cursor left');action('→','right','Move cursor right');
 action('Delete','back','Delete previous character');
 const undo=action('Undo','undo','Undo last pad entry');
 const space=action('Space',' ');const line=action('New line','\n');
 const grid=[];
 const visibleKeys=()=>grid.filter(b=>!b.hidden);
 function focusKey(k){
  visibleKeys().forEach((b,i)=>b.tabIndex=i===k?0:-1);
  visibleKeys()[k].focus();
 }
 for(const symbol of keys){
  const b=button(symbol);b.dataset.padKey=symbol;
  if(names[symbol]){
   b.setAttribute('aria-label',symbol==='/'?'Over, fraction slash':names[symbol]);
   b.title=names[symbol];b.append(make('span','pad-caption',symbol==='/'?'Over':names[symbol]));
  }
  b.tabIndex=grid.length?-1:0;
  b.onfocus=()=>grid.forEach(k=>k.tabIndex=k===b?0:-1);
  b.onclick=()=>press(symbol);toolbar.append(b);grid.push(b);
 }
 // Sticky entry text must never obscure a focused key at high zoom.
 function revealKey(){
  const target=document.activeElement;
  if(!owner||target===done||!pad.contains(target))return;
  const r=target.getBoundingClientRect();
  if(r.top<Math.max(0,box.getBoundingClientRect().bottom)+6||r.bottom>innerHeight-6){
   target.scrollIntoView({block:'center'});
  }
 }
 // Scrolling between pointer down and pointer up can lose a tap.
 pad.addEventListener('focusin',event=>{if(event.target.matches(':focus-visible'))revealKey()});
 window.addEventListener('resize',()=>{if(document.activeElement?.matches(':focus-visible'))revealKey()});
 toolbar.addEventListener('keydown',event=>{
  if(event.altKey||event.metaKey||event.ctrlKey)return;
  const visible=visibleKeys(),i=visible.indexOf(event.target),n=visible.length;
  const columns=getComputedStyle(toolbar).gridTemplateColumns.split(' ').length||rows[0].length;
  const at={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,ArrowUp:i<columns?i:i-columns,
   ArrowDown:i+columns>=n?i:i+columns,Home:0,End:n-1};
  if(n===10&&columns===3){
    if(i===9)at.ArrowUp=7;
    else if(i>=6)at.ArrowDown=9;
   }
   if(Object.hasOwn(at,event.key)){event.preventDefault();focusKey(at[event.key]);revealKey();return}
  const value=event.key==='-'?'−':event.key==='*'?'×':event.key;
  if(value==='Backspace'||value.length===1&&keys.includes(value)){
   event.preventDefault();press(value==='Backspace'?'back':value);
  }
 });
 pad.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();close(true)}
 });
 done.onclick=()=>close(true);
 function show(record){
  if(owner===record)return close(true);
  stopReading();close();
  owner=record;
  const {input,launch,name,anchor}=owner;
  if(!record.visited){
   record.range={start:input.value.length,end:input.value.length};
   input.setSelectionRange(input.value.length,input.value.length);
  }
  record.visited=true;
  launch.setAttribute('aria-expanded','true');
  input.classList.add('pad-target');
  const numeric=!!input.dataset.digit;
  for(const key of grid)key.hidden=numeric&&!/^\d$/.test(key.dataset.padKey);
  space.hidden=numeric;
  toolbar.setAttribute('aria-label',numeric?'Digits':'Numbers and signs');
  toolbar.classList.toggle('digits-only',numeric);
  title.textContent=name;line.hidden=input.tagName!=='TEXTAREA';
  anchor.after(pad);pad.hidden=false;paint('Math pad. '+name+'.');
  focusKey(0);
  pad.scrollIntoView({block:pad.offsetHeight<window.innerHeight?'nearest':'start'});
  revealKey();
 }
 // A chart has a single launch button following the table. Focusing a
 // cell retargets the button without adding a stop alongside every digit.
 const tables=new Map();
 function chartLaunch(input){
  const chart=input.closest('.digit-board');
  if(tables.has(chart))return tables.get(chart);
  const launch=button('Math pad','pad-launch js');
  chart.querySelector('.digit-sheet').after(launch);
  const group={chart,launch,active:null};
  tables.set(chart,group);
  launch.onclick=()=>show(group.active);
  chart.addEventListener('digitchange',()=>{
   if(owner?.group===group)close();
   const active=records.find(r=>r.group===group&&!r.input.closest('.digit-out'));
   if(active)setTarget(active);
  });
  return group;
 }
 function setTarget(record){
  const {group,input,name,launch}=record;
  if(owner&&owner!==record)close();
  group.active=record;
  launch.dataset.for=input.id;
  launch.setAttribute('aria-label','Math pad for '+name);
  launch.textContent='Math pad · '+input.dataset.digit;
 }
 function create(input){
  const group=input.dataset.digit?chartLaunch(input):null;
  const launch=group?.launch||button('Math pad','pad-launch js'),label=input.closest('label'),parts=input.closest('.parts');
  const [,i,j]=input.id.split('-');
  const field=input.dataset.digit|| (parts?label.firstChild.textContent:input.closest('.step-fields')?'Step '+j:
   input.closest('.working')?'My steps':'Answer');
  const name=field+' · Problem '+i;
  // Keep the button outside the label and preserve the print-only copy
  // immediately after its input. A mat uses a single full-width keypad.
  if(parts){
   const holder=make('div','pad-part');label.before(holder);holder.append(label);
  }
  const after=label||input.nextElementSibling;
  if(!group)after.after(launch);
  if(!group)launch.dataset.for=input.id;
  launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls',pad.id);
  if(!group)launch.setAttribute('aria-label','Math pad for '+name);
  const record={input,group,name,launch,anchor:parts||launch,visited:document.activeElement===input};
  if(group){
   if(!group.active&&!input.closest('.digit-out'))setTarget(record);
   input.addEventListener('focus',()=>setTarget(record));
  }else launch.onclick=()=>show(record);
  input.addEventListener('focus',()=>{record.visited=true;record.range=null});
  input.addEventListener('blur',()=>{record.range=rangeFor(input)});
  input.addEventListener('input',()=>{
   record.visited=true;
   if(!writing){
    record.range=rangeFor(input);
    if(owner===record){history=[];paint()}
   }
  });
  input.addEventListener('select',()=>{if(owner===record&&input===document.activeElement)paint()});
  input.addEventListener('keyup',()=>{if(owner===record)paint()});
  input.addEventListener('click',()=>{if(owner===record)paint()});
  input.closest('details')?.addEventListener('toggle',event=>{
   if(owner===record&&!event.currentTarget.open)close();
  });
  records.push(record);
 }
 function refresh(){
  close();
  if(toggle.checked&&!records.length)inputs.forEach(create);
  for(const {launch} of records)launch.hidden=!toggle.checked;
 }
 toggle.addEventListener('change',refresh);refresh();
 return reset=>{
  close();
  if(reset)for(const record of records){record.visited=false;record.range=null}
 };
}
