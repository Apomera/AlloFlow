// A private editor is made from the original build template, its unmodified
// program and the normalized setup only. Never serialize the open page,
// draft tabs, teaching marks, file inputs or returned student work.
function createWorksheetFiles({sheets,view,digital,assets,css,Zip,shell,program}){
 const teacher='math-teacher/1';
 const check=(ok,message='Check the worksheet and try again.')=>{if(!ok)throw Error(message)};
 const safeJSON=x=>JSON.stringify(x).replaceAll('&','\\u0026').replaceAll('<','\\u003c').replaceAll('>','\\u003e');
 function label(text=''){
  const words=String(text).normalize('NFKC').replace(/[^\p{L}\p{N}\p{M}]+/gu,'-').replace(/^-+|-+$/g,'');
  const part=Array.from(words).slice(0,30).join('').replace(/-+$/,'');
  return part?'Math-'+part:'Math';
 }
 const signature=plans=>plans.map(plan=>[plan.number||1,plan.code,digital.supportId(plan,view)]);
 function encode(plans,selected){
  check(Array.isArray(plans)&&plans.length<=6&&Number.isInteger(selected)&&plans[selected]);
  return safeJSON({format:teacher,selected,versions:signature(plans),setup:sheets.restore(plans[0].s)});
 }
 function decode(text){
  const data=JSON.parse(text);
  check(data?.format===teacher&&Number.isInteger(data.selected));
  const setup=sheets.restore(data.setup),plans=sheets.versions(setup);
  check(plans[data.selected]&&JSON.stringify(signature(plans))===JSON.stringify(data.versions));
  return {setup,selected:data.selected};
 }
 function editor(plans,selected=0){
  const record=encode(plans,selected);
  check(shell.length===2&&program&&typeof program==='string');
  // Preserve strict SHA-256 CSP on reopened private teacher HTML copies.
  const cspHash=typeof document==='object'&&document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content.match(/sha256-([A-Za-z0-9+/=]+)/)?.[1]||'';
  const head=cspHash?shell[0].replace('__CSP__',cspHash):shell[0];
  // Only a template parser sees the JSON, not a script parser. Escaping
  // both < and & protects end tags and literal entity-like teacher text.
  return head+'<template id="local-worksheet">'+record+'</template>\n'+
   '<script>'+program+'<'+'/script>'+shell[1];
 }
 function item(plan,which){
  if(which==='digital')return digital.file(plan,view,assets);
  check(which==='print'||which==='key');
  return view.file(plan,which==='key',css);
 }
 function describe(plans,{who,format,indices,prefix=''}){
  check(Array.isArray(plans)&&plans.length>0&&plans.length<=6);
  check(plans.every((p,i)=>/^[A-Z0-9]{7}$/.test(p.code)&&(p.number??1)===i+1));
  check(['students','teacher'].includes(who));
  const base=label(prefix)+'-'+plans[0].code;
  const selected=who==='students'?indices:plans.map((p,i)=>i);
  check(Array.isArray(selected)&&selected.length>0&&selected.every((i,j)=>
   Number.isInteger(i)&&plans[i]&&(j===0||selected[j-1]<i)),'Choose at least one version.');
  const targets=[];
  if(who==='teacher'){
   targets.push({name:'PRIVATE-Open-worksheet.html',type:'editor'},{name:'Worksheet-'+plans[0].code+'.json',type:'setup'});
  }else check(['digital','print','both'].includes(format));
  for(const index of selected){
   const p=plans[index],stem=label(prefix)+'-V'+(index+1)+'-'+p.code;
   const formats=who==='teacher'?['key']:format==='both'?['digital','print']:[format];
   for(const type of formats)targets.push({name:(type==='key'?'PRIVATE-':'')+stem+'-'+type+'.html',index,type});
  }
  const name=who==='teacher'?'PRIVATE-'+base+'-teacher.zip':base+'-students.zip';
  return {name,targets};
 }
 async function archive(plans,options){
  const {name,targets}=describe(plans,options);
  const zip=new Zip();
  for(const t of targets){
   const content=t.type==='editor'?editor(plans,options.selected):t.type==='setup'?
    JSON.stringify(sheets.restore(plans[0].s)):item(plans[t.index],t.type);
   zip.file(t.name,content,{date:new Date(Date.UTC(2000,0,1)),createFolders:false});
  }
  const data=await zip.generateAsync({type:'uint8array',compression:'DEFLATE',compressionOptions:{level:4}});
  return {name,data};
 }
 return {label,decode,editor,item,describe,archive};
}
if(typeof module==='object'&&module.exports)module.exports=createWorksheetFiles;
