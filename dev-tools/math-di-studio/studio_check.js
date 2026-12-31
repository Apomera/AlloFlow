// Standalone 5-item untimed offline check for non-whole-number Studio skills
// (fractions, decimals, mixed numbers, comparison signs). Zero answer keys live
// in this student file; scoring runs privately inside Start.html (MathEvidence).
document.body.className='pairs';
document.title=data.title+' · Independent check';
el('foot').textContent='Untimed check · Works offline · Nothing is sent automatically. Save your answers file for your teacher when finished.';
(function mountMathStyle(){
 if(document.getElementById('sc-math-css'))return;
 const st=document.createElement('style');
 st.id='sc-math-css';
 st.textContent=
  '.fraction-notation{display:inline-grid;grid-template-rows:auto auto;text-align:center;vertical-align:middle;font-variant-numeric:tabular-nums;line-height:1.12;letter-spacing:normal;white-space:nowrap;min-width:1.35em;margin:0 .12em}'+
  '.fraction-notation>span{display:block;padding:.06em .18em}'+
  '.fraction-notation>span:first-child{border-bottom:.09em solid currentColor}'+
  '.sc-sup{font-size:.68em;line-height:0;vertical-align:super;font-variant-numeric:tabular-nums;margin-left:.04em}'+
  '.sc-box{display:inline-block;padding:0 .12em;font-weight:500}';
 (document.head||document.documentElement).appendChild(st);
})();
const SC_NUM_WORDS=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const SC_DEN_NAMES={2:['half','halves'],3:['third','thirds'],4:['fourth','fourths'],5:['fifth','fifths'],6:['sixth','sixths'],7:['seventh','sevenths'],8:['eighth','eighths'],9:['ninth','ninths'],10:['tenth','tenths'],11:['eleventh','elevenths'],12:['twelfth','twelfths'],13:['thirteenth','thirteenths'],14:['fourteenth','fourteenths'],15:['fifteenth','fifteenths'],16:['sixteenth','sixteenths'],17:['seventeenth','seventeenths'],18:['eighteenth','eighteenths'],19:['nineteenth','nineteenths'],20:['twentieth','twentieths'],100:['hundredth','hundredths']};
function speakFraction(numStr,denStr){
 const d=Number(denStr),pair=SC_DEN_NAMES[d];
 if(numStr==='□'){
  return 'missing number '+(pair?pair[1]:denStr+'ths');
 }
 const n=Number(numStr);
 const nWord=Number.isInteger(n)&&n>=0&&n<SC_NUM_WORDS.length?SC_NUM_WORDS[n]:numStr;
 const dWord=pair?pair[n===1?0:1]:(denStr+'ths');
 return nWord+' '+dWord;
}
function spokenMath(raw,isCompare){
 let s=String(raw??'').replace(/\s+/g,' ').trim();
 if(!s)return '';
 if(isCompare){
  const cmp=s.match(/^(\d+)\/(\d+)\s*□\s*(\d+)\/(\d+)$/);
  if(cmp){
   return 'Compare '+speakFraction(cmp[1],cmp[2])+' with '+speakFraction(cmp[3],cmp[4])+'. Is it less than, equal to, or greater than?';
  }
 }
 // Mixed numbers first: "2 1/3" -> "2 and one third"
 s=s.replace(/(^|[^\d/])(\d+)\s+(\d+)\/(\d+)(?![\d/])/g,(_,lead,w,n,d)=>lead+w+' and '+speakFraction(n,d));
 // Fractions and missing-numerator fractions: "3/4", "□/6"
 s=s.replace(/(^|[^\d/])(\d+|□)\/(\d+)(?![\d/])/g,(_,lead,n,d)=>lead+speakFraction(n,d));
 // Decimals: "2.45" -> "2 point 4 5"
 s=s.replace(/\b(\d+)\.(\d+)\b/g,(_,w,f)=>w+' point '+f.split('').join(' '));
 // Exponents: "x^2", "2^3", "x²", "x³"
 s=s.replace(/([A-Za-z0-9)\]])\^(?:\{([^}]+)\}|(-?\d+))/g,(_,base,braced,plain)=>{
  const e=braced!==undefined?braced:plain;
  return base+(e==='2'?' squared':e==='3'?' cubed':' to the power of '+e);
 }).replace(/([A-Za-z0-9)\]])²/g,'$1 squared').replace(/([A-Za-z0-9)\]])³/g,'$1 cubed');
 // Operators & symbols
 s=s.replace(/□|__/g,' missing number ')
  .replace(/\+/g,' plus ').replace(/−/g,' minus ')
  .replace(/×/g,' times ').replace(/÷/g,' divided by ')
  .replace(/=/g,' equals ').replace(/%/g,' percent ')
  .replace(/≤/g,' less than or equal to ').replace(/≥/g,' greater than or equal to ')
  .replace(/</g,' less than ').replace(/>/g,' greater than ');
 return s.replace(/\s+/g,' ').replace(/ +([.,?])/g,'$1').trim();
}
function buildMathNode(raw,isCompare){
 const text=String(raw??'');
 const wrap=document.createElement('span');
 wrap.className='sc-math';
 wrap.setAttribute('role','text');
 wrap.setAttribute('aria-label',spokenMath(text,isCompare));
 const vis=document.createElement('span');
 vis.className='sc-math-vis';
 vis.setAttribute('aria-hidden','true');
 const tokenRe=/(\d+|□)\/(\d+)(?![\d/])|([A-Za-z0-9)\]])\^(?:\{([^}]+)\}|(-?\d+))|([A-Za-z0-9)\]])([²³])|(□)/g;
 let last=0,m;
 while((m=tokenRe.exec(text))!==null){
  const prevCh=m.index>0?text.charAt(m.index-1):'';
  // Avoid mangling dates like 12/25/2026
  if(m[1]!==undefined&&(prevCh==='/'||/\d/.test(prevCh)))continue;
  if(m.index>last)vis.appendChild(document.createTextNode(text.slice(last,m.index)));
  if(m[1]!==undefined){
   const frac=document.createElement('span');
   frac.className='fraction-notation';
   const top=document.createElement('span');top.textContent=m[1];
   const bot=document.createElement('span');bot.textContent=m[2];
   frac.append(top,bot);
   vis.appendChild(frac);
  }else if(m[3]!==undefined){
   vis.appendChild(document.createTextNode(m[3]));
   const sup=document.createElement('sup');sup.className='sc-sup';
   sup.textContent=m[4]!==undefined?m[4]:m[5];
   vis.appendChild(sup);
  }else if(m[6]!==undefined){
   vis.appendChild(document.createTextNode(m[6]));
   const sup=document.createElement('sup');sup.className='sc-sup';
   sup.textContent=m[7]==='²'?'2':'3';
   vis.appendChild(sup);
  }else{
   const box=document.createElement('span');box.className='sc-box';box.textContent='□';
   vis.appendChild(box);
  }
  last=m.index+m[0].length;
 }
 if(last<text.length)vis.appendChild(document.createTextNode(text.slice(last)));
 wrap.appendChild(vis);
 return wrap;
}
let idx=-1,code='',responses=data.items.map(()=>({value:'',skipped:false}));
let done=false,savedMsg='';
const todayIso=()=>{
 const d=new Date();
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
function randomHex(n){
 const b=crypto.getRandomValues(new Uint8Array(n));
 return Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
}
const sessionId=randomHex(16);
async function sha256Hex(str){
 const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str));
 return Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,'0')).join('');
}
function padForKind(){
 if(data.kind==='compareHalf'){
  return '<div class="row gap" role="group" aria-label="Comparison signs">'+
   ['<','=','>'].map(s=>button(s==='<'?'&lt; Less than':s==='>'?'&gt; Greater than':'= Equal to','sc-sign',false,s)).join('')+
   '</div>';
 }
 return StudioPad.html('sc-input');
}
function draw(){
 StudioAudio.stop();
 StudioBilingual.mount();
 el('live').textContent='';
 setSafeDom(el('top'),'<small>Math '+(data.form==='review'?'delayed review':'independent check')+' · Series '+data.formSet+'</small><h1>'+data.title+'</h1>');
 if(idx<0){
  setSafeDom(el('view'),'<section><h2 tabindex="-1">Ready to begin</h2>'+
   '<p>This short check has '+data.items.length+' problems. Take your time. You may skip a problem and return to it before finishing.</p>'+
   '<label for="sc-code">Your student code or first name</label>'+
   '<input id="sc-code" type="text" maxlength="40" autocomplete="off" value="'+escAttr(code)+'" placeholder="For example, Maya or A12">'+
   '<div class="gap">'+button('Start check','sc-start',true)+'</div></section>');
  focusTitle();return;
 }
 if(done){
  const answered=responses.filter(r=>!r.skipped&&r.value.trim()!=='').length;
  setSafeDom(el('view'),'<section><h2 tabindex="-1">Check complete</h2>'+
   '<p>You answered '+answered+' of '+data.items.length+' problems.</p>'+
   '<ol id="sc-summary" class="pair-summary"></ol>'+
   '<div class="row gap">'+button('Save answers file (.json)','sc-save',true)+button('Review or change answers','sc-edit')+'</div>'+
   '<p id="sc-saved" class="note" role="status"'+(savedMsg?'':' hidden')+'>'+escAttr(savedMsg)+'</p></section>');
  const list=el('sc-summary');
  if(list){
   data.items.forEach((q,i)=>{
    const li=document.createElement('li');
    const strong=document.createElement('strong');
    strong.appendChild(document.createTextNode((i+1)+'. '));
    strong.appendChild(buildMathNode(q,data.kind==='compareHalf'));
    const ans=responses[i].skipped||!responses[i].value.trim()?'Unanswered':responses[i].value;
    li.append(strong,document.createTextNode(' · '+ans));
    list.appendChild(li);
   });
  }
  focusTitle();return;
 }
 const cur=responses[idx],q=data.items[idx],isCmp=data.kind==='compareHalf';
 const spoken=spokenMath(q,isCmp);
 setSafeDom(el('view'),'<div class="grid pair-grid"><article class="pair-problem"><small>Item '+(idx+1)+' of '+data.items.length+'</small>'+
  '<h2 id="sc-q" class="pair-text" tabindex="-1"></h2></article><aside>'+
  '<div class="studio-audio-bar"><button type="button" class="studio-listen" data-act="sc-listen" data-idle="Listen" aria-pressed="false">Listen</button></div>'+
  '<label for="sc-input">'+(isCmp?'Enter <, =, or >':'Enter your answer')+'</label>'+
  row('<input id="sc-input" type="text" autocomplete="off" maxlength="16" value="'+escAttr(cur.value)+'" style="width:160px">',
   button(idx+1<data.items.length?'Next':'Finish','sc-next',true))+
  padForKind()+
  '<div class="row gap">'+(idx>0?button('Back','sc-back'):'')+button('Skip this item','sc-skip')+'</div></aside></div>');
 const qNode=el('sc-q');
 if(qNode){
  qNode.replaceChildren(buildMathNode(q,isCmp));
  qNode.setAttribute('data-spoken',spoken);
 }
 const field=el('sc-input');
 if(field){
  field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveCurrent(false);advance(1)}});
  field.focus();
 }
}
function saveCurrent(skip){
 const field=el('sc-input');
 const val=skip?'':(field?field.value.trim():responses[idx].value);
 responses[idx]={value:val,skipped:skip||val===''};
}
function advance(delta){
 const nextIdx=idx+delta;
 if(nextIdx<0)return;
 if(nextIdx>=data.items.length){done=true;draw();return}
 idx=nextIdx;draw();
}
async function downloadJson(){
 const payload={
  format:'alloflow-math-studio-check/1',
  packetId:data.packetId,
  packetVersion:data.packetVersion,
  skillId:data.skillId,
  form:data.form,
  formSet:data.formSet,
  date:todayIso(),
  learner:code||'student',
  sessionId,
  items:data.items.map((q,i)=>({word:q,response:responses[i].skipped?'':responses[i].value.trim(),skipped:responses[i].skipped||!responses[i].value.trim()}))
 };
 const digest=await sha256Hex(JSON.stringify(payload));
 const record={...payload,integrity:digest};
 const blob=new Blob([JSON.stringify(record,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');
 a.href=url;a.download=data.skillId+'-'+data.form+(data.formSet==='B'?'-b':'')+'-answers.json';
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
 savedMsg='Saved '+a.download+'. Give this file to your teacher to import in Start.html (Review results).';
 draw();
}
registerActions({
 'sc-start':()=>{
  const raw=(el('sc-code')?.value||'').trim();
  if(!raw){el('live').textContent='Enter your code or first name before starting.';el('sc-code')?.focus();return}
  code=raw;idx=0;done=false;draw();
 },
 'sc-listen':btn=>{if(idx>=0&&idx<data.items.length)StudioAudio.speak(spokenMath(data.items[idx],data.kind==='compareHalf'),btn)},
 'sc-sign':(_,arg)=>{if(el('sc-input')){el('sc-input').value=arg;el('sc-input').focus()}},
 'sc-next':()=>{saveCurrent(false);advance(1)},
 'sc-back':()=>{saveCurrent(false);advance(-1)},
 'sc-skip':()=>{saveCurrent(true);advance(1)},
 'sc-edit':()=>{done=false;idx=0;draw()},
 'sc-save':()=>{downloadJson()}
});
draw();
