// Trading reuses step one's answer field. A blank is distinct from an
// explicit zero. The tray never fills in the second step or a final answer.
function enhanceTradeSteps(stopReading,restorers){
 for(const panel of document.querySelectorAll('.trade-step')){
  const input=panel.closest('.step-fields').querySelector('[data-step-entry]');
  const total=Number(panel.dataset.total),max=Math.floor(total/10);
  const attempt=()=>TradeTray.position(total,input.value);
  const picture=panel.querySelector('.trade-picture'),status=panel.querySelector('.trade-state');
  const [open,bundle,back]=panel.querySelectorAll('button');
  let previous=input.value;
  const moves=[];
  const locked=(button,state)=>button.setAttribute('aria-disabled',String(state));
  function paint(){
   const v=attempt();
   locked(open,!v?.bars);locked(bundle,!v?.split);locked(back,!moves.length);
   panel.toggleAttribute('data-empty',!v||v.blank);
   TradeTray.draw(picture,v);
   status.textContent=v?TradeTray.describe(v):'Enter 0 to '+max+' tens to use the picture. Your step stays as written.';
  }
  function put(result){
   stopReading();
   previous=String(result);input.value=previous;
   input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function remember(){
   moves.push(previous);if(moves.length>50)moves.shift();
  }
  function move(change){
   const v=attempt();
   if(!v||v.split+change<0||v.split+change>max)return;
   remember();put(v.split+change);
  }
  open.onclick=()=>move(1);bundle.onclick=()=>move(-1);
  back.onclick=()=>{if(moves.length)put(moves.pop())};
  input.addEventListener('input',e=>{
   if(e.isComposing)return;
   if(previous!==input.value){remember();previous=input.value}
   paint();
  });
  paint();
  restorers.push(()=>{previous=input.value;moves.length=0;paint()});
 }
}

// A working diagram for the student's own entries. It receives no key.
// The paper chart and the two saved fields also work without a script.
function enhanceGroupBoards(stopReading,restorers){
 const node=(tag,name,cls='')=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=name;return el;
 };
 // Magnify just the marks in each part. Keep labels in the reader's
 // chosen type size and the original image description and print layout.
 function magnify(picture,side){
  if(picture.nextElementSibling?.classList.contains('group-lens'))picture.nextElementSibling.remove();
  picture.classList.toggle('group-magnified',!!side);
  if(!side)return;
  const view=node('div','','group-lens');
  view.setAttribute('aria-hidden','true');
  const panel=(box,shapes)=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox',box.join(' '));
   for(const item of shapes)svg.append(item.cloneNode(true));
   view.append(svg);
  };
  // Preserve the starting or remaining amount before the equal groups.
  const title=[...picture.querySelectorAll(':scope > text')].map(t=>t.textContent);
  if(title.length){
   view.append(node('strong',title.join(' · ')));
   const initial=[...picture.querySelectorAll(':scope > rect,:scope > circle')];
   if(initial.length){
    const x=Math.min(...initial.map(e=>Number(e.getAttribute('x')??e.getAttribute('cx'))));
    panel([x-9,1,Math.max(138,(208-x)*2+18),22],initial);
   }
  }
  for(const part of picture.querySelectorAll('[data-piece]')){
   if(side!==3&&side!==Number(part.dataset.piece)+1)continue;
   const rect=part.querySelector('rect');
   const [x,y,w,h]=['x','y','width','height'].map(key=>Number(rect.getAttribute(key)));
   const marks=[],words=[];
   for(const item of part.querySelectorAll('text,rect,circle,path')){
    const at=Number(item.getAttribute('y')??item.getAttribute('cy'));
    if(item.tagName==='path'||at>=y&&at<=y+h&&Number(item.getAttribute('x')??item.getAttribute('cx'))<=x+w)marks.push(item);
    else if(item.tagName==='text'&&item.textContent)words.push(item.textContent);
   }
   view.append(node('strong',words.join(' · ')));
   panel([x-2,y-2,w+4,h+4],marks);
  }
  picture.after(view);
 }
 for(const example of document.querySelectorAll('.group-example')){
  const zoom=node('button','Larger picture');
  zoom.type='button';zoom.setAttribute('aria-pressed','false');
  zoom.onclick=()=>{
   const expand=zoom.getAttribute('aria-pressed')==='false';
   zoom.setAttribute('aria-pressed',String(expand));
   for(const image of example.querySelectorAll('.group-art'))magnify(image,expand?3:0);
  };
  example.querySelector('.place-controls').append(zoom);
 }
 for(const board of document.querySelectorAll('.group-board')){
  const sharing=board.hasAttribute('data-sharing');
  const labels=board.hasAttribute('data-five')?['Five rows','Other rows']:['Tens','Ones'];
  const fields=[...board.querySelectorAll('.parts input[data-save]')];
  const picture=board.querySelector('.group-art'),layers=[...picture.querySelectorAll('[data-piece]')];
  const base=picture.getAttribute('aria-label');
  const controls=node('div','','group-focus js');
  controls.setAttribute('role','group');controls.setAttribute('aria-label','Show part of the model');
  const label=node('p','','group-said small');
  label.setAttribute('role','status');label.setAttribute('aria-atomic','true');
  const read=()=>fields.map(x=>x.value),undo=node('button','Undo entry');
  const reset=node('button','Clear model');
  let side=0,previous=read(),writing=false;
  const history=[];
  const options=['All',...labels].map((name,k)=>{
   const button=node('button',name);button.type='button';
   button.onclick=()=>{stopReading();side=k;paint()};
   controls.append(button);return button;
  });
  picture.before(controls);
  board.append(label);
  function draw(el,i,count){
   const x=Number(el.dataset.tryX),y=Number(el.dataset.tryY);
   el.replaceChildren();
   for(let n=0;n<count;n++){
    const mark=document.createElementNS('http://www.w3.org/2000/svg',i?'circle':'rect');
    const at=x+15*(n-(count-1)/2);
    const attrs=i?{cx:at,cy:y,r:3.9,fill:'#823813'}:{x:at-6,y:y-3.7,width:12,height:7.4,fill:'#124f48'};
    for(const [name,value] of Object.entries(attrs))mark.setAttribute(name,String(value));
    el.append(mark);
   }
  }
  const digit=s=>/^0*([0-9])$/.test(s.trim())?Number(s.trim()):null;
  function paint(notice=''){
   const descriptions=[];
   options.forEach((button,k)=>button.setAttribute('aria-pressed',String(k===side)));
   layers.forEach((layer,i)=>{
    layer.classList.toggle('group-cover',!!side&&side!==i+1);
    if(!sharing)return;
    const text=fields[i].value.trim(),n=digit(text);
    for(const origin of layer.querySelectorAll('[data-try-x]'))draw(origin,i,n||0);
    descriptions.push(labels[i]+' per group, '+(!text?'blank':n===null?'enter 0 to 9 to draw':n)+'.');
   });
   undo.setAttribute('aria-disabled',String(!history.length));
   reset.setAttribute('aria-disabled',String(!read().some(Boolean)));
   const visible=side?labels[side-1]+' shown. Other entries stay in place.':'Both parts shown.';
   const detail=descriptions.join(' ');
   picture.setAttribute('aria-label',base+(detail?' '+detail:'')+(side?' '+visible:''));
   magnify(picture,side);
   label.textContent=[notice,side?visible:'',detail].filter(Boolean).join(' ');
  }
  function remember(){
   history.push(previous);
   if(history.length>60)history.shift();
  }
  function put(values,notice){
   stopReading();writing=true;
   try{
    fields.forEach((field,i)=>{
     if(field.value===values[i])return;
     field.value=values[i];
     field.dispatchEvent(new Event('input',{bubbles:true}));
    });
   }finally{writing=false}
   previous=read();paint(notice);
  }
  if(sharing){
   fields.forEach((field,i)=>{
    const changes=node('div','','group-change js');
    const buttons=[-1,1].map(delta=>{
     const button=node('button',delta===1?'+1':'−1');button.type='button';
     button.setAttribute('aria-label',(delta>0?'Add':'Remove')+' one '+(i?'unit':'ten')+(delta>0?' in':' from')+' every group');
     button.onclick=()=>{
      const values=read(),n=values[i].trim()?digit(values[i]):0;
      if(n===null)return paint('Keep your entry or type a number from 0 to 9 to use the picture.');
      if(n+delta<0||n+delta>9)return paint('The picture can show 0 to 9 in each place.');
      remember();values[i]=String(n+delta);
      if(side)side=i+1;
      put(values);
     };
     return button;
    });
    changes.append(...buttons);field.closest('label').after(changes);
    field.addEventListener('input',event=>{
     if(writing||event.isComposing)return;
     stopReading();
     const values=read();
     if(values.some((v,j)=>v!==previous[j]))remember();
     previous=values;if(side)side=i+1;
     paint();
    });
   });
   const actions=node('div','','group-change js');
   undo.type=reset.type='button';
   undo.onclick=()=>{
    if(!history.length)return paint('No entry to undo.');
    side=0;put(history.pop(),'Previous entries restored.');
   };
   reset.onclick=()=>{
    if(!read().some(Boolean))return paint('Both entries are blank.');
    remember();side=0;put(['',''],'Both entries cleared.');
   };
   actions.append(undo,reset);board.append(actions);
  }
  paint();
  restorers.push(()=>{previous=read();history.length=0;side=0;paint()});
 }
}
