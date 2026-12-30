// Shared zero-dependency offline helpers for AlloFlow Packets (no AI, no network, no side effects).
// Exported standalone student HTMLs must inline helpers they need; never link this file externally.
(function(root){
'use strict';
var REVOKE_MS=15000;
var isFn=function(x){return typeof x==='function';},isObj=function(x){return!!x&&typeof x==='object';};
var fin=function(x){return typeof x==='number'&&Number.isFinite(x);};
var rm=function(el){try{if(isFn(el.remove))el.remove();else if(el.parentNode)el.parentNode.removeChild(el);}catch(_){}};
var rev=function(u,url){if(url){try{u.revokeObjectURL(url);}catch(_){}}};
function escHtml(v){
return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function safeJsonParse(raw,opts){
var o=isObj(opts)?opts:null,fb=o&&Object.prototype.hasOwnProperty.call(o,'fallback')?o.fallback:null,te=!!(o&&o.throwOnError);
if(typeof raw!=='string'){if(te)throw new SyntaxError('Expected JSON string');return fb;}
var t=raw.charCodeAt(0)===0xFEFF?raw.slice(1):raw;
if(!t){if(te)throw new SyntaxError('Empty JSON input');return fb;}
try{return JSON.parse(t,function(k,v){return(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;});}catch(e){if(te)throw e;return fb;}
}
function isFileWithinLimit(file,maxBytes){
return!!(file&&fin(file.size)&&file.size>=0&&fin(maxBytes)&&maxBytes>0&&file.size<=maxBytes);
}
function utf8ByteLength(text){
var s=String(text==null?'':text);
if(typeof TextEncoder==='function')return new TextEncoder().encode(s).length;
if(typeof Buffer==='function'&&isFn(Buffer.byteLength))return Buffer.byteLength(s,'utf8');
var n=0,i=0,c;for(;i<s.length;i++){c=s.charCodeAt(i);if(c<0x80)n+=1;else if(c<0x800)n+=2;else if(c>=0xD800&&c<=0xDBFF){n+=4;i+=1;}else n+=3;}
return n;
}
function fbCopy(text,doc){
if(!doc||!doc.body||!isFn(doc.createElement)||!isFn(doc.execCommand))return false;
var prev=doc.activeElement||null,ta=doc.createElement('textarea'),ok=false;
ta.value=text;ta.setAttribute('readonly','');
ta.style.position='fixed';ta.style.top='0';ta.style.left='-9999px';ta.style.opacity='0';
try{
doc.body.appendChild(ta);if(isFn(ta.focus))ta.focus();if(isFn(ta.select))ta.select();
try{if(isFn(ta.setSelectionRange))ta.setSelectionRange(0,ta.value.length);}catch(_){}
ok=!!doc.execCommand('copy');
}catch(_){ok=false;}finally{rm(ta);if(prev&&isFn(prev.focus)){try{prev.focus();}catch(_){}}}
return ok;
}
function copyTextSafe(text,doc,win,opts){
var p=String(text==null?'':text),d=doc||(typeof document!=='undefined'?document:null);
var w=win||(d&&d.defaultView)||(typeof window!=='undefined'?window:null),o=isObj(opts)?opts:null;
var onOk=o&&isFn(o.onOk)?o.onOk:null,onFail=o&&isFn(o.onFail)?o.onFail:null;
var run=function(){var ok=fbCopy(p,d);if(ok){if(onOk)onOk();}else if(onFail)onFail();return ok;};
var cb=w&&w.navigator&&w.navigator.clipboard;
if(cb&&isFn(cb.writeText)){try{var pr=cb.writeText(p);if(pr&&isFn(pr.then))return pr.then(function(){if(onOk)onOk();return true;},run);}catch(_){}}
return run();
}
function downloadBlob(doc,win,filename,data,mime,opts){
var d=doc||(typeof document!=='undefined'?document:null);
var w=win||(d&&d.defaultView)||(typeof window!=='undefined'?window:null),u=w&&w.URL;
if(!d||!d.body||!u||!isFn(u.createObjectURL))return false;
var o=isObj(opts)?opts:null,ms=o&&fin(o.revokeMs)&&o.revokeMs>=0?o.revokeMs:REVOKE_MS;
var B=w&&isFn(w.Blob)?w.Blob:(typeof Blob==='function'?Blob:null);
var b=(B&&data instanceof B)?data:(typeof Blob==='function'&&data instanceof Blob)?data:(B?new B([data],{type:mime||'text/plain;charset=utf-8'}):null);
if(!b)return false;var url='';
try{
url=u.createObjectURL(b);if(!url)return false;
var a=d.createElement('a');a.href=url;a.download=String(filename||'download');a.hidden=true;
d.body.appendChild(a);try{a.click();}finally{rm(a);}
(w&&isFn(w.setTimeout)?w.setTimeout:setTimeout)(function(){rev(u,url);},ms);
return true;
}catch(_){rev(u,url);return false;}
}
function safeLocalStorage(win){try{return win&&win.localStorage?win.localStorage:null;}catch(_){return null;}}
function readStorageItem(win,k,fb){
var f=arguments.length>=3?fb:null,st=safeLocalStorage(win);
if(!st||!isFn(st.getItem))return f;try{var v=st.getItem(String(k));return v==null?f:v;}catch(_){return f;}
}
function writeStorageItem(win,k,v){
var st=safeLocalStorage(win);if(!st||!isFn(st.setItem))return false;
try{st.setItem(String(k),String(v));return true;}catch(_){return false;}
}
function cleanText(v,max){return String(v==null?'':v).replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,max||120);}
function sumWeekly(log){
if(!isObj(log)||Array.isArray(log))return 0;
var total=0,keys=Object.keys(log);
for(var i=0;i<keys.length;i++){var n=Number(log[keys[i]]);if(fin(n)&&n>0)total+=n;}
return Math.max(0,Math.round(total/60));
}
function normalizeBackpack(obj){
if(!isObj(obj)||Array.isArray(obj))return null;
var schema=cleanText(obj.kind,80);
if(schema!=='alloflow-reading-pathway-backpack'&&schema!=='alloflow-math-pathway-backpack'&&schema!=='alloflow-story-trail-cottage-save'&&schema!=='alloflow-packet-progress')return null;
var nowIso=cleanText(obj.updatedAt||obj.exportedAt||obj.savedAt||new Date().toISOString(),40);
if(schema==='alloflow-reading-pathway-backpack'||schema==='alloflow-math-pathway-backpack'){
var isMath=schema==='alloflow-math-pathway-backpack';
var totalSteps=isMath?20:16;
var learner=cleanText(obj.learnerCode||obj.learner||(isMath?'MathExplorer1':'Reader1'),40)||(isMath?'MathExplorer1':'Reader1');
var step=Math.max(1,Math.min(totalSteps,Math.round(Number(obj.currentStep)||1)));
var activeSec=Math.max(0,Math.round(Number(obj.activeSeconds)||0));
var hist=Array.isArray(obj.attemptHistory)?obj.attemptHistory:[];
var items=[];
for(var i=0;i<hist.length&&items.length<400;i++){
var h=hist[i];if(!isObj(h))continue;
var hStep=Math.max(1,Math.min(totalSteps,Math.round(Number(h.step)||step)));
var sups={};
if(Array.isArray(h.supports)){for(var si=0;si<h.supports.length&&si<12;si++){var sk=cleanText(h.supports[si],32);if(/^[a-z][a-z0-9_]*$/i.test(sk))sups[sk]=1;}}
else if(isObj(h.supports)&&!Array.isArray(h.supports)){Object.keys(h.supports).slice(0,12).forEach(function(sk){if(/^[a-z][a-z0-9_]*$/i.test(sk))sups[sk]=h.supports[sk];});}
if(h.standard&&/^[A-Z0-9._:-]+$/i.test(String(h.standard)))sups.std=String(h.standard);
var tries=Math.max(1,Math.round(Number(h.attempts||h.attemptNo||1)));
var ok=!!h.correct;
var ft=typeof h.firstTry==='boolean'?h.firstTry:(ok&&tries<=1&&!h.usedHint&&h.phase!=='guided'&&h.phase!=='micro_lesson');
items.push({n:items.length+1,itemId:cleanText(h.itemId||((isMath?'mp-s':'pw-s')+hStep+'-'+(i+1)),80),activity:cleanText(h.activity||(isMath?'guided_math_pathway':'pathway_step'),48),word:cleanText(h.expression||h.word||h.prompt||('Step '+hStep),120),target:cleanText(h.target||('step_'+hStep+':'+cleanText(h.strand||'skill',40)),80),step:hStep,responses:[cleanText(h.firstResponse,60),cleanText(h.response,60)].filter(Boolean),attempts:tries,firstTry:ft,correct:ok,done:true,scored:true,practice:false,supports:sups});
}
var queue=Array.isArray(obj.needsTeacherQueue)?obj.needsTeacherQueue:[];
for(var qi=0;qi<queue.length&&items.length<440;qi++){
var al=queue[qi];if(!isObj(al)||al.resolved)continue;
var aStep=Math.max(1,Math.min(totalSteps,Math.round(Number(al.step)||step)));
var aCode=cleanText(al.skillCode||al.strand||al.milestoneName||'skill',60).replace(/\s+/g,'_').toLowerCase();
items.push({n:items.length+1,itemId:cleanText(al.itemId||al.id||('nt-s'+aStep+'-'+(qi+1)),80),activity:'pathway_needs_teacher',teachKind:'needs_teacher',word:cleanText(al.word||al.milestoneName||('Step '+aStep),80),target:'step_'+aStep+':'+aCode,missedSound:'step_'+aStep+':'+aCode,step:aStep,responses:[],attempts:2,firstTry:false,correct:false,done:true,scored:false,practice:false,supports:{}});
}
var sid=(isMath?'math-bp-':'reading-bp-')+learner.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,24)+'-s'+step+'-'+(nowIso.slice(0,10)||'saved');
var sess={kind:'alloflow-take-home-result',schemaVersion:3,domain:isMath?'math':'reading',sessionId:sid,packet:{id:(isMath?'guided-math-pathway-step-':'guided-pathway-step-')+step,version:'v1',mode:'practice',engine:'alloflow-packet/1',pathwayStep:step,domain:isMath?'math':'reading'},lessonId:isMath?'guided-math-pathway':'guided-reading-pathway',lessonTitle:(isMath?'Guided Math Pathway':'Guided Reading Pathway')+' (Step '+step+')',activity:isMath?'guided_math_pathway':'pathway_step',learner:learner,currentStep:step,startedLocal:nowIso,finishedLocal:nowIso,durationMs:activeSec*1000,activeMs:activeSec*1000,items:items};
return{schema:schema,domain:isMath?'math':'reading',learner:learner,step:step,totalSteps:totalSteps,activeSeconds:activeSec,weeklyMinutes:sumWeekly(obj.weeklyLog),sessions:[sess],raw:obj};
}
if(schema==='alloflow-story-trail-cottage-save'){
var cot=isObj(obj.cottage)?obj.cottage:obj;
var stLearner=cleanText(cot.learnerCode||obj.learnerCode||cot.learner||obj.learner||'StoryTrailReader',40)||'StoryTrailReader';
var day=Math.max(1,Math.min(365,Math.round(Number(cot.day)||1)));
var stSec=Math.max(0,Math.round(Number(cot.activeSeconds)||0));
var doneStories=Array.isArray(cot.completedStories)?cot.completedStories:[];
var stItems=doneStories.slice(0,120).map(function(st,idx){
var lbl=isObj(st)?cleanText(st.title||st.id||('Story '+(idx+1)),80):cleanText(st,80);
return{n:idx+1,itemId:'st-story-'+(idx+1),activity:'read_passage',word:lbl||('Story '+(idx+1)),target:lbl||('Story '+(idx+1)),responses:[lbl||'done'],attempts:1,firstTry:true,correct:true,done:true,scored:true,practice:false,supports:{}};
});
var stSess={kind:'alloflow-take-home-result',schemaVersion:3,domain:'reading',player:'alloflow-story-trail/1',sessionId:'story-trail-bp-'+stLearner.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,24)+'-d'+day,packet:{id:'story-trail-phonics-day-'+day,version:'v1',mode:'practice',engine:'alloflow-packet/1',domain:'reading'},lessonId:'story-trail-phonics',lessonTitle:"Wordwright's Cottage (Day "+day+')',trailMeta:{step:day},learner:stLearner,startedLocal:nowIso,finishedLocal:nowIso,durationMs:stSec*1000,activeMs:stSec*1000,items:stItems};
return{schema:schema,domain:'reading',learner:stLearner,step:day,totalSteps:12,activeSeconds:stSec,weeklyMinutes:sumWeekly(cot.weeklyLog),sessions:[stSess],raw:obj};
}
var entries=Array.isArray(obj.entries)?obj.entries:(Array.isArray(obj.items)?obj.items:(Array.isArray(obj.sessions)?obj.sessions:[]));
var pLearner=cleanText(obj.learner||obj.learnerCode||'Learner',40)||'Learner';
var pSessions=[];
for(var pi=0;pi<entries.length&&pSessions.length<200;pi++){
var e=entries[pi];if(!isObj(e))continue;
if(e.kind==='alloflow-take-home-result'&&Array.isArray(e.items)){pSessions.push(e);continue;}
var eTitle=cleanText(e.title||e.lessonTitle||e.packetId||'Practice file',80);
var eId=cleanText(e.sessionId||e.id||('prog-'+(pi+1)),64);
var eDate=cleanText(e.at||e.finishedLocal||e.date||nowIso,40);
var eItems=Array.isArray(e.items)?e.items:[];
pSessions.push({kind:'alloflow-take-home-result',schemaVersion:3,domain:cleanText(e.domain,16)||'mixed',sessionId:eId,packet:{id:cleanText(e.packetId||'packet-progress',64),version:'v1',mode:'practice'},lessonTitle:eTitle,learner:cleanText(e.learner||pLearner,40)||pLearner,startedLocal:eDate,finishedLocal:eDate,durationMs:Math.max(0,Math.round(Number(e.durationMs)||0)),items:eItems});
}
return{schema:schema,domain:'mixed',learner:pLearner,step:pSessions.length,totalSteps:0,activeSeconds:0,weeklyMinutes:0,sessions:pSessions,raw:obj};
}
function parseLearnersHash(rawHash){
var h=String(rawHash==null?'':rawHash).replace(/^[#?]+/,'');
if(!h)return[];
var raw='';
var parts=h.split('&');
for(var i=0;i<parts.length;i++){
var eq=parts[i].indexOf('=');
if(eq<0)continue;
var k=parts[i].slice(0,eq).trim().toLowerCase();
if(k==='learners'||k==='students'||k==='roster'){
try{raw=decodeURIComponent(parts[i].slice(eq+1).replace(/\+/g,' '));}catch(_){raw=parts[i].slice(eq+1);}
break;
}
}
if(!raw)return[];
var out=[],seen=Object.create(null);
raw.split(/[\n,;|]+/).forEach(function(item){
var code=cleanText(item,40);
if(!code)return;
var key=code.toLowerCase();
if(seen[key]||out.length>=40)return;
seen[key]=true;
out.push(code);
});
return out;
}
function mountLearnersRibbon(doc,opts){
var d=doc||(typeof document!=='undefined'?document:null);
if(!d||!isFn(d.createElement))return null;
var o=isObj(opts)?opts:{};
var w=o.win||(d.defaultView)||(typeof window!=='undefined'?window:null);
var hashStr=o.hash!=null?String(o.hash):((w&&w.location&&w.location.hash)||'');
var learners=Array.isArray(o.learners)?o.learners:parseLearnersHash(hashStr);
var rid=cleanText(o.id||'allo-learners-ribbon',48)||'allo-learners-ribbon';
var existing=d.getElementById?d.getElementById(rid):null;
if(!learners.length){if(existing)rm(existing);return null;}
if(!existing){
existing=d.createElement('section');
existing.id=rid;
existing.className=cleanText(o.className||'note learners-ribbon no-print',80);
existing.setAttribute('data-learners-ribbon','1');
existing.setAttribute('aria-label',cleanText(o.label||'Small-group learners',80)||'Small-group learners');
var anchor=o.anchor||(d.querySelector&&d.querySelector('main h1, #main h1'));
if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(existing,anchor.nextSibling);
else if(d.body)d.body.insertBefore(existing,d.body.firstChild);
}
existing.textContent='';
var head=d.createElement('strong');
head.textContent=(cleanText(o.label||'Small-group learners',80)||'Small-group learners')+' ('+learners.length+'): ';
existing.appendChild(head);
var row=d.createElement('span');
row.className='learners-ribbon-chips';
learners.forEach(function(code,idx){
if(idx>0)row.appendChild(d.createTextNode(' '));
var chip=d.createElement('span');
chip.className='pill';
chip.setAttribute('data-learner-chip',code);
chip.textContent=code;
row.appendChild(chip);
});
existing.appendChild(row);
var clearBtn=d.createElement('button');
clearBtn.type='button';
clearBtn.className='btn btn-text btn-small';
clearBtn.setAttribute('data-learners-dismiss','1');
clearBtn.textContent='Clear group';
clearBtn.addEventListener('click',function(){rm(existing);});
existing.appendChild(d.createTextNode(' '));
existing.appendChild(clearBtn);
return existing;
}
var api={escHtml:escHtml,safeJsonParse:safeJsonParse,isFileWithinLimit:isFileWithinLimit,utf8ByteLength:utf8ByteLength,copyTextSafe:copyTextSafe,downloadBlob:downloadBlob,safeLocalStorage:safeLocalStorage,readStorageItem:readStorageItem,writeStorageItem:writeStorageItem,normalizeBackpack:normalizeBackpack,parseLearnersHash:parseLearnersHash,mountLearnersRibbon:mountLearnersRibbon};
if(typeof module==='object'&&module.exports)module.exports=api;else{root.AlloPacketStudioHelpers=api;root.AlloStudioHelpers=api;}
})(typeof window!=='undefined'?window:globalThis);
