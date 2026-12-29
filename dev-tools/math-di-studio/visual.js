const el=id=>document.getElementById(id);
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
const button=(label,action,main=false)=>'<button '+(main?'class="main" ':'')+'onclick="'+action+'">'+label+'</button>';
const row=(...buttons)=>'<div class="row">'+buttons.join('')+'</div>';
const equation=text=>'<div class="eq">'+text.replace('__','<span role="img" aria-label="missing number">□</span>')+'</div>';
function picture(item){
 const [kind,a,b]=item.visual;
 const tiles=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const squares=n=>'<div class="pool">'+'<i class="sq"></i>'.repeat(n)+'</div>';
 const dots=n=>'<div class="pool">'+'<i class="dot"></i>'.repeat(n)+'</div>';
 let desc,fig;
 if(kind==='line'){
  const end=item.moved?a+b:a;
  desc='Number line from zero to ten. Start at '+a+'. '+(item.moved?'Jump right '+b+' to '+end+'.':'Move right '+b+' spaces.');
  fig='<div class="numberline">'+tiles(11,i=>'<b class="'+(i===a?'origin ':'' )+(i>a&&i<=end?'jump':'')+'">'+i+'</b>')+'</div>';
 }else if(kind==='columns'){
  desc=Math.floor(a/10)+' tens and '+a%10+' ones, plus '+Math.floor(b/10)+' tens and '+b%10+' ones';
  fig='<table class="places"><tr><th>Tens</th><th>Ones</th></tr>'+[a,b].map(v=>'<tr><td>'+Math.floor(v/10)+'</td><td>'+v%10+'</td></tr>').join('')+(item.moved?'<tr><td>'+Math.floor((a+b)/10)+'</td><td>'+(a+b)%10+'</td></tr>':'')+'</table>';
  if(item.moved)desc+=' equals '+(a+b);
 }else if(kind==='fraction'){
  const take=item.visual[3];
  desc='Four equal rows of '+b+'. Select '+take+' rows.';
  fig='<b>'+take+'/4</b><div class="array" style="--cols:'+b+'">'+tiles(4*b,i=>'<div class="cell"><i class="'+(i<take*b?'sq':'dot')+'"></i></div>')+'</div><p>Count the squares.</p>';
 }else if(kind==='frame'){
  const original=item.visual[3]??a;
  desc=(original===a?a:original+' original and '+(a-original)+' moved')+' in a ten-frame and '+b+' outside';
  fig='<div class="frame">'+tiles(10,i=>'<div class="cell">'+(i<a?'<i class="'+(i<original?'dot':'sq')+'"></i>':'')+'</div>')+'</div>'+squares(b);
 }else if(kind==='array'){
  desc=a+' rows with '+b+' in each';
  fig='<div class="array" style="--cols:'+b+'">'+tiles(a*b,i=>'<div class="cell"><i class="dot"></i></div>')+'</div>';
 }else if(kind==='grid'){
  desc=a+' of ten columns shaded. Ten cells in each column.';
  fig='<div class="array hundred" style="--cols:10">'+tiles(100,i=>'<div class="cell '+(i%10<a?'fill':'')+'"></div>')+'</div>';
 }else if(kind==='trade'||kind==='unbundle'){
  desc=a+' bundles of ten and '+b+' loose ones';
  fig='<div class="pool">'+'<i class="stick"></i>'.repeat(a)+'</div>'+squares(b);
 }else if(kind==='bar'){
  desc='Whole '+(a+b)+', known part '+a+', other part unknown';
  fig='<b>'+(a+b)+'</b><div class="bar"><b style="flex:'+a+'">'+a+'</b><b style="flex:'+b+'">?</b></div>';
 }else{
  desc=a+' circles and '+b+' squares';
  fig=dots(a)+squares(b);
 }
 return '<div class="pic" role="img" aria-label="'+desc+'">'+fig+'</div>';
}
function focusTitle(){document.querySelector('#view h2')?.focus()}
function workedPicture(item){
 const [kind,a,b]=item.visual;
 let after,caption,i=0;
 if(kind==='unbundle'){
  after=picture({visual:['trade',a-1,b+10]});
  caption=(a-1)+' tens and '+(b+10)+' ones. Now subtract.';
 }else if(kind==='line'||kind==='columns'){
  after=picture({...item,moved:true});
  caption=item.q+' = '+item.n;
 }else if(kind==='frame'&&a<10&&b>0){
  const moved=10-a;
  after=picture({visual:['frame',10,b-moved]})
   .replace('10 in a ten-frame',a+' original and '+moved+' moved into the frame')
   .replace(/class="dot"/g,()=>++i>a?'class="sq"':'class="dot"');
  caption=a+' + '+moved+' + '+(b-moved)+' = 10 + '+(b-moved)+' = '+item.n;
 }else if(kind==='frame'&&a===10&&item.n<10){
  after=picture({visual:['frame',item.n,0]});
  caption=(10+b)+' − '+b+' − '+(10-item.n)+' = '+item.n;
 }else if(kind==='trade'){
  after=picture({visual:['trade',a+1,b-10]});
  caption=(a+1)+' tens and '+(b-10)+' ones = '+item.n;
 }else if(kind==='frame'&&a<10&&!b){
  after=picture({visual:['frame',10,0]}).replace(/class="dot"/g,()=>++i>a?'class="sq"':'class="dot"');
  caption=a+' + '+(10-a)+' = 10';
 }else return picture(item);
 return '<div id="before">'+picture(item)+'</div><div id="after" hidden>'+after+'<p>'+caption+'</p></div>'+
  '<button aria-pressed="false" onclick="flipModel(this)">Show the change</button>';
}
function flipModel(btn){
 const changed=el('after').hidden;
 el('before').hidden=changed;el('after').hidden=!changed;
 btn.setAttribute('aria-pressed',String(changed));
 btn.textContent=changed?'Show the start':'Show the change';
}

