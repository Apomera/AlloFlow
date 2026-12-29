// Shared rendering for one or two equal-length fraction strips. The only
// inputs are public partitions, givens and the counts the learner added.
function setSafeDom(target,markup){
 if(!target)return target;
 const doc=target.ownerDocument||document;
 const text=String(markup==null?'':markup);
 if(!text){target.replaceChildren();return target;}
 const win=doc.defaultView||(typeof window!=='undefined'?window:null);
 const Parser=win&&win.DOMParser?win.DOMParser:(typeof DOMParser==='function'?DOMParser:null);
 if(!Parser){target.textContent=text;return target;}
 const parsed=new Parser().parseFromString(text,'text/html');
 const BLOCKED=new Set(['script','iframe','object','embed','applet','base','meta','link','style']);
 const URL_ATTRS=new Set(['href','src','xlink:href','action','formaction']);
 function cloneSafe(node){
  if(node.nodeType===3)return doc.createTextNode(node.nodeValue||'');
  if(node.nodeType!==1)return null;
  const tag=String(node.localName||node.tagName||'').toLowerCase();
  if(!tag||BLOCKED.has(tag))return null;
  const ns=node.namespaceURI;
  const out=(ns&&ns!=='http://www.w3.org/1999/xhtml')?doc.createElementNS(ns,node.localName):doc.createElement(tag);
  for(let i=0;i<node.attributes.length;i++){
   const attr=node.attributes[i];
   const name=attr.name.toLowerCase();
   const val=String(attr.value||'');
   if(URL_ATTRS.has(name)&&/^\s*(?:javascript|vbscript|data\s*:\s*text\/html)/i.test(val))continue;
   if(attr.namespaceURI)out.setAttributeNS(attr.namespaceURI,attr.name,val);
   else out.setAttribute(attr.name,val);
  }
  for(let c=node.firstChild;c;c=c.nextSibling){
   const copy=cloneSafe(c);
   if(copy)out.appendChild(copy);
  }
  return out;
 }
 const nodes=[];
 for(let c=parsed.body.firstChild;c;c=c.nextSibling){
  const copy=cloneSafe(c);
  if(copy)nodes.push(copy);
 }
 target.replaceChildren(...nodes);
 return target;
}
const StripModel=(()=>{
 const limit=12;
 function config(raw){
  const valid=n=>Number.isInteger(n)&&n>=0;
  if(!Array.isArray(raw)||raw.length<1||raw.length>2)throw Error('Choose one or two strips.');
  const rows=raw.map(item=>{
   const {parts,given,locked}=item||{};
   if(!valid(parts)||parts<2||parts>limit)throw Error('Divide each strip into 2 to 12 equal parts.');
   if(!valid(given)||given>parts)throw Error('Give a whole number of parts that fits each strip.');
   if(typeof locked!=='boolean')throw Error('Choose a fixed example or a strip the learner can shade.');
   return {parts,given,locked:locked||given===parts};
  });
  if(rows.every(r=>r.locked))throw Error('Leave at least one strip open with space for the student to shade.');
  return rows;
 }
 const home=rows=>rows.map(()=>0);
 const capacity=row=>row.locked?0:row.parts-row.given;
 const encode=state=>state===null?'':JSON.stringify(state);
 function decode(rows,raw){
  if(raw==='')return null;
  if(typeof raw!=='string'||raw.length>7)return;
  let state;
  try{state=JSON.parse(raw)}catch{return}
  if(!Array.isArray(state)||state.length!==rows.length||encode(state)!==raw)return;
  if(!state.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=capacity(rows[i])))return;
  return state;
 }
 const label=i=>i?'B':'A';
 const count=n=>n+' part'+(n===1?'':'s');
 const title=rows=>rows.length===1?'Fraction strip':'Fraction strips of the same length';
 const covered=(row,added)=>row.given+added;
 const ratio=(row,added)=>covered(row,added)+'/'+row.parts;
 const status=(row,added,i)=>{
  const lead='Strip '+label(i)+' · '+covered(row,added)+' of '+row.parts+' equal parts shaded.';
  return lead+(row.locked?' Given.':row.given?' '+row.given+' given and '+added+' added.':'');
 };
 const describe=(rows,state)=>rows.map((row,i)=>status(row,state[i],i)).join(' ');
 function align(rows,state){
  if(rows.length!==2)return '';
  // Cross products compare exact endpoints, even for thirds and sixths.
  const [a,b]=rows,diff=covered(a,state[0])*b.parts-covered(b,state[1])*a.parts;
  if(!diff)return state[0]+state[1]+a.given+b.given?'The shaded parts end at the same point.':'Both strips are empty.';
  return 'The shading on strip '+(diff>0?'A':'B')+' reaches farther to the right.';
 }
 function graphic(rows,state=home(rows),guide=false){
  // Identical baselines, integer subdivisions rounded only for drawing.
  // Solid and striped fills also distinguish the two amounts in grayscale.
  const left=34,length=504,h=46,spacing=68,height=rows.length===1?76:144;
  const edge=(row,n)=>left+Math.round(length*n/row.parts);
  const ink='#123e37',rust='#803912';
  let svg='<svg class="fraction-strip" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 '+height+
   '" font-family="system-ui,sans-serif" role="img" aria-label="'+describe(rows,state)+'">';
  rows.forEach((row,i)=>{
   const y=15+spacing*i,end=edge(row,covered(row,state[i])),start=edge(row,row.given);
   const rect=(x,w,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
   svg+='<text x="3" y="'+(y+32)+'" font-size="25" font-weight="700" fill="'+ink+'">'+label(i)+'</text>';
   svg+=rect(left,length,'white');
   if(row.given)svg+=rect(left,start-left,ink);
   if(end>start){
    svg+=rect(start,end-start,'#ffe9c4');
    let stripes='';
    for(let x=start+10;x<end+h;x+=13){
     const x0=Math.max(start,x-h),x1=Math.min(x,end);
     if(x1>x0)stripes+='M'+x0+' '+(y+x-x0)+'L'+x1+' '+(y+x-x1);
    }
    svg+='<path d="'+stripes+'" fill="none" stroke="'+rust+'" stroke-width="4"/>';
   }
   for(let p=1;p<row.parts;p++){
    const x=edge(row,p);
    svg+='<path d="M'+x+' '+y+'v'+h+'" stroke="'+(p<row.given?'white':ink)+'" stroke-width="2.7"/>';
   }
   svg+='<rect x="'+left+'" y="'+y+'" width="'+length+'" height="'+h+'" fill="none" stroke="'+ink+'" stroke-width="3"/>';
  });
  if(guide&&rows.length===2){
   const x=rows.map((r,i)=>edge(r,covered(r,state[i])));
   for(const pos of new Set(x)){
    svg+='<path d="M'+pos+' 6V138" stroke="white" stroke-width="8"/>'+
     '<path d="M'+pos+' 6V138" stroke="#121b28" stroke-width="4" stroke-dasharray="6 4"/>';
   }
  }
  return svg+'</svg>';
 }
 return {config,home,capacity,encode,decode,label,count,title,covered,ratio,status,describe,align,graphic};
})();
if(typeof module==='object'&&module.exports)module.exports=StripModel;
