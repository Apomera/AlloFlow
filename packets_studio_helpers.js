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
var api={escHtml:escHtml,safeJsonParse:safeJsonParse,isFileWithinLimit:isFileWithinLimit,utf8ByteLength:utf8ByteLength,copyTextSafe:copyTextSafe,downloadBlob:downloadBlob,safeLocalStorage:safeLocalStorage,readStorageItem:readStorageItem,writeStorageItem:writeStorageItem};
if(typeof module==='object'&&module.exports)module.exports=api;else root.AlloPacketStudioHelpers=api;
})(typeof window!=='undefined'?window:globalThis);
