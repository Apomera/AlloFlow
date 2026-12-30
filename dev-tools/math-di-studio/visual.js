const el=id=>document.getElementById(id);
const escAttr=s=>String(s??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const StudioActions=Object.create(null);
function registerActions(map){Object.assign(StudioActions,map)}
document.addEventListener('click',e=>{
 const t=e.target&&e.target.closest?e.target.closest('[data-act]'):null;
 if(!t||t.disabled)return;
 const fn=StudioActions[t.dataset.act];
 if(typeof fn==='function')fn(t,t.dataset.arg,e);
});
document.addEventListener('change',e=>{
 const t=e.target&&e.target.closest?e.target.closest('[data-chg]'):null;
 if(!t)return;
 const fn=StudioActions[t.dataset.chg];
 if(typeof fn==='function')fn(t,t.dataset.arg,e);
});
const button=(label,act,main=false,arg)=>{
 const a=arg!==undefined&&arg!==null&&arg!==''?' data-arg="'+escAttr(arg)+'"':'';
 return '<button type="button" '+(main?'class="main" ':'')+'data-act="'+escAttr(act)+'"'+a+'>'+label+'</button>';
};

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
const row=(...buttons)=>'<div class="row">'+buttons.join('')+'</div>';
const equation=text=>'<div class="eq">'+text.replace('__','<span role="img" aria-label="missing number">□</span>')+'</div>';
function parseMathAnswer(raw){
 const s=String(raw??'').trim().replace(/,/g,'').replace(/−/g,'-');
 if(!s)return null;
 if(/^[<=>]$/.test(s))return {kind:'rel',v:s};
 const low=s.toLowerCase();
 if(low==='less'||low==='less than')return {kind:'rel',v:'<'};
 if(low==='equal'||low==='equals'||low==='equal to')return {kind:'rel',v:'='};
 if(low==='greater'||low==='greater than'||low==='more')return {kind:'rel',v:'>'};
 const rem=s.match(/^(-?\d+)\s*[rR]\s*(\d+)$/);
 if(rem)return {kind:'rem',q:Number(rem[1]),r:Number(rem[2])};
 const mix=s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
 if(mix){
  const den=Number(mix[3]);if(!den)return null;
  const whole=Number(mix[1]),sign=whole<0?-1:1;
  return {kind:'num',v:whole+sign*(Number(mix[2])/den)};
 }
 const frac=s.match(/^(-?\d+)\s*\/\s*(\d+)$/);
 if(frac){
  const den=Number(frac[2]);if(!den)return null;
  return {kind:'num',v:Number(frac[1])/den};
 }
 if(/^-?(?:\d+\.?\d*|\.\d+)$/.test(s))return {kind:'num',v:Number(s)};
 return null;
}
function answersMatch(raw,expected){
 const got=parseMathAnswer(raw);
 if(!got)return false;
 const exp=typeof expected==='number'?{kind:'num',v:expected}:parseMathAnswer(expected);
 if(!exp||got.kind!==exp.kind)return false;
 if(got.kind==='rel')return got.v===exp.v;
 if(got.kind==='rem')return got.q===exp.q&&got.r===exp.r;
 return Math.abs(got.v-exp.v)<1e-9;
}
const StudioBilingual=(()=>{
 let pack=null,lang='',glossOpen=false;
 function loadPack(){
  if(pack!==null)return pack;
  const tpl=document.getElementById('studio-bilingual');
  if(!tpl){pack=false;return false}
  try{pack=JSON.parse(tpl.content.textContent)}catch{pack=false}
  return pack;
 }
 function paint(){
  const host=el('bi-host'),p=loadPack();
  if(!host||!p||!p.langs)return;
  if(!host.dataset.built){
   host.dataset.built='1';
   const bar=document.createElement('div');bar.className='bi-studio-bar';
   const lbl=document.createElement('label');lbl.htmlFor='bi-lang';lbl.textContent='Home language';
   const sel=document.createElement('select');sel.id='bi-lang';sel.dataset.chg='bi-lang';sel.autocomplete='off';
   const en=document.createElement('option');en.value='';en.textContent='English only';sel.append(en);
   for(const code of Object.keys(p.langs)){
    const info=p.langs[code],opt=document.createElement('option');
    opt.value=code;opt.textContent=(info.nativeName||code)+' ('+(info.name||code)+')';
    sel.append(opt);
   }
   const gBtn=document.createElement('button');gBtn.type='button';gBtn.id='bi-gloss-btn';
   gBtn.dataset.act='bi-gloss';gBtn.hidden=true;gBtn.setAttribute('aria-expanded','false');
   gBtn.setAttribute('aria-controls','bi-gloss-panel');gBtn.textContent='Math glossary';
   bar.append(lbl,sel,gBtn);
   const banner=document.createElement('div');banner.id='bi-banner';banner.className='bi-studio-banner';banner.hidden=true;
   const gloss=document.createElement('div');gloss.id='bi-gloss-panel';gloss.className='bi-studio-gloss';gloss.hidden=true;
   host.replaceChildren(bar,banner,gloss);
  }
  const sel=el('bi-lang'),banner=el('bi-banner'),gBtn=el('bi-gloss-btn'),gloss=el('bi-gloss-panel');
  if(sel)sel.value=lang;
  banner.replaceChildren();gloss.replaceChildren();
  const info=lang&&p.langs[lang];
  if(!info){
   banner.hidden=true;gBtn.hidden=true;gloss.hidden=true;glossOpen=false;
   gBtn.setAttribute('aria-expanded','false');return;
  }
  banner.dir=info.dir||'ltr';banner.lang=lang;
  const h=document.createElement('strong');h.textContent=info.heading||'Directions';
  const body=document.createElement('p');body.textContent=info.intro||'';
  banner.append(h,body);banner.hidden=false;
  const terms=info.terms||[];
  gBtn.hidden=!terms.length;
  gBtn.textContent=(info.glossaryHeading||'Math glossary')+' ('+terms.length+')';
  gBtn.setAttribute('aria-expanded',String(glossOpen&&terms.length>0));
  gloss.hidden=!glossOpen||!terms.length;
  if(terms.length){
   gloss.dir=info.dir||'ltr';gloss.lang=lang;
   const ul=document.createElement('ul');ul.className='bi-gloss-list';
   for(const pair of terms){
    const li=document.createElement('li');
    const enTerm=document.createElement('strong');enTerm.textContent=pair[0];
    const tr=document.createElement('span');tr.textContent=pair[1];
    li.append(enTerm,document.createTextNode(' — '),tr);ul.append(li);
   }
   gloss.append(ul);
  }
 }
 registerActions({
  'bi-lang':(node)=>{lang=node.value||'';glossOpen=false;paint()},
  'bi-gloss':()=>{glossOpen=!glossOpen;paint()}
 });
 return {mount:paint,lang:()=>lang};
})();
const StudioAudio=(()=>{
 let activeBtn=null;
 const synth=()=>typeof window!=='undefined'&&'speechSynthesis'in window?window.speechSynthesis:null;
 function pickVoice(langCode){
  const s=synth();if(!s)return null;
  const local=(s.getVoices()||[]).filter(v=>v&&v.localService===true);
  if(!local.length)return null;
  const want=String(langCode||'').toLowerCase().split('-')[0];
  if(want){
   const m=local.find(v=>String(v.lang||'').toLowerCase().startsWith(want));
   if(m)return m;
  }
  return local.find(v=>/^en\b/i.test(String(v.lang||'')))||local[0];
 }
 function mathSpeech(text){
  return String(text||'').replace(/\s+/g,' ').trim()
   .replace(/□|__/g,' what number ')
   .replace(/\+/g,' plus ').replace(/−/g,' minus ')
   .replace(/×/g,' times ').replace(/÷/g,' divided by ')
   .replace(/=/g,' equals ').replace(/\s+/g,' ').trim();
 }
 function stop(){
  const s=synth();
  if(s)try{s.cancel()}catch{}
  if(activeBtn){activeBtn.textContent=activeBtn.dataset.idle||'Listen';activeBtn.setAttribute('aria-pressed','false');activeBtn=null}
 }
 function speak(text,btn){
  const s=synth();
  if(!s){if(el('live'))el('live').textContent='Read aloud is not available in this browser.';return}
  if(activeBtn&&activeBtn===btn){stop();return}
  stop();
  const v=pickVoice(StudioBilingual.lang());
  if(!v){if(el('live'))el('live').textContent='No local device voice is available for read aloud.';return}
  const spoken=mathSpeech(text);
  if(!spoken)return;
  const u=new SpeechSynthesisUtterance(spoken);
  u.voice=v;u.lang=v.lang;u.rate=0.95;
  activeBtn=btn||null;
  if(activeBtn){activeBtn.textContent='Stop audio';activeBtn.setAttribute('aria-pressed','true')}
  u.onend=u.onerror=()=>{if(activeBtn===btn)stop()};
  s.speak(u);
 }
 function readTarget(btn,arg){
  const parts=String(arg||'').split(',').map(id=>el(id.trim())?.textContent||'').filter(Boolean);
  speak(parts.join('. '),btn);
 }
 window.addEventListener('pagehide',stop);
 window.addEventListener('beforeunload',stop);
 registerActions({'studio-speak':(btn,arg)=>readTarget(btn,arg)});
 return {
  stop,speak,
  button:(ids,label='Listen')=>'<button type="button" class="studio-listen" data-act="studio-speak" data-arg="'+escAttr(ids)+'" data-idle="'+escAttr(label)+'" aria-pressed="false">'+label+'</button>'
 };
})();
const StudioPad=(()=>{
 const keys=['1','2','3','4','5','6','7','8','9','0','−','.','/','⌫','Clear'];
 function html(inputId){
  return '<details class="studio-pad"><summary>Math pad</summary><div class="studio-pad-grid" role="group" aria-label="Math keypad">'+
   keys.map(k=>'<button type="button" data-act="pad-key" data-arg="'+escAttr(inputId+'|'+k)+'">'+k+'</button>').join('')+
   '</div></details>';
 }
 registerActions({
  'pad-key':(_,arg)=>{
   const [id,k]=String(arg||'').split('|');
   const input=el(id);if(!input||input.disabled)return;
   if(k==='Clear')input.value='';
   else if(k==='⌫')input.value=input.value.slice(0,-1);
   else if(k==='−')input.value=input.value.startsWith('-')?input.value.slice(1):'-'+input.value;
   else if(input.value.length<(input.maxLength>0?input.maxLength:12))input.value+=k;
   input.focus();
  }
 });
 return {html};
})();
function picture(item){
 if(!item||!item.visual)return '';
 const [kind,a,b]=item.visual;
 if(kind==='svg'){
  if(item.moved)return '<div class="pic">'+a+'</div>';
  const q=escAttr((item.q||'').replace(' = □',''));
  const cue=escAttr((item.cue||'Use the model to show each quantity.').slice(0,72));
  return '<div class="pic"><svg class="ws-art" role="img" aria-label="Setup for '+q+'" viewBox="0 0 360 104" xmlns="http://www.w3.org/2000/svg">'+
   '<rect x="8" y="8" width="344" height="88" rx="12" fill="#f6faf7" stroke="#698b81" stroke-width="2" stroke-dasharray="6 4"/>'+
   '<text x="180" y="44" text-anchor="middle" font-family="Georgia,serif" font-size="22" font-weight="700" fill="#123e36">'+q+'</text>'+
   '<text x="180" y="74" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#326456">'+cue+'</text></svg></div>';
 }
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
 if(!item||!item.visual)return '';
 const [kind,a,b]=item.visual;
 if(kind==='svg'){
  const cap=item.proof||item.model||'';
  return '<div id="before">'+picture({...item,moved:false})+'</div><div id="after" hidden><div class="pic">'+a+'</div>'+(cap?'<p>'+cap+'</p>':'')+'</div>'+
   '<button type="button" aria-pressed="false" data-act="flip-model">Show the change</button>';
 }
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
  '<button type="button" aria-pressed="false" data-act="flip-model">Show the change</button>';
}
function flipModel(btn){
 const changed=el('after').hidden;
 el('before').hidden=changed;el('after').hidden=!changed;
 btn.setAttribute('aria-pressed',String(changed));
 btn.textContent=changed?'Show the start':'Show the change';
}
registerActions({'flip-model':btn=>flipModel(btn)});

