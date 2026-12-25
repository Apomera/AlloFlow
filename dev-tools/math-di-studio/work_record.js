// One format for the embedded snapshot and the smaller answers file.
// Use only the open worksheet's public field descriptions. A returned file
// never contributes an element, selector, question, label or active content.
const WorkRecord=(()=>{
 const strips=typeof module==='object'&&module.exports?require('./strip_model.js'):StripModel;
 const jump=typeof module==='object'&&module.exports?require('./jump_line.js'):JumpLine;
 const blocks=typeof module==='object'&&module.exports?require('./place_value.js'):PlaceValue;
 const limit=8*1024*1024;
 const invalid='The saved responses are incomplete or unreadable. Choose a copy made with Save my work or Save answers only.';
 const need=ok=>{if(!ok)throw Error(invalid)};
 const encode=data=>JSON.stringify(data).replace(/[<>&]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
 const text=(v,n=Infinity)=>typeof v==='string'&&v.length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(v);
 const line=(v,n)=>text(v,n)&&!/[\r\n]/.test(v);
 function choices(value,available){
  if(value===undefined&&!available.length)return []; // Earlier copies had no optional tools.
  need(Array.isArray(value)&&value.length<=available.length&&new Set(value).size===value.length&&value.every(x=>available.includes(x)));
  return value.slice();
 }
 function header(data){
  need(data?.format==='math-work/1'&&typeof data.code==='string'&&Number.isInteger(data.version)&&data.version>=1&&data.version<=6);
 }
 function parse(source){
  need(typeof source==='string'&&source.length<=limit);
  let raw=source.trim();
  if(!raw.startsWith('{')){
   // Split the marker here so adding this script cannot produce a second
   // snapshot marker in a downloaded document.
   const start='<template '+'id="math-work">',end='</tem'+'plate>';
   const at=raw.indexOf(start),until=raw.indexOf(end,at+start.length);
   if(at<0||until===at+start.length)throw Error('Choose a saved My-math HTML worksheet or an answers JSON file.');
   need(at===raw.lastIndexOf(start)&&until>at+start.length);
   raw=raw.slice(at+start.length,until);
  }
  let data;
  try{data=JSON.parse(raw)}catch{throw Error(invalid)}
  header(data);return data;
 }
 const MAT_KINDS=['fraction_bars','place_value','area_model','number_line','equal_groups','word_problem','balance_scale','ten_frame','digit_columns'];
 function checkMat(info,mat){
  need(Array.isArray(mat));
  if(info.strips){
   need(mat.length===1&&strips.decode(info.rows,mat[0])!==undefined);
  }else if(info.jumps){
   need(mat.length===1&&jump.decode(info,mat[0])!==undefined);
  }else if(info.blocks){
   const expectedPlaces=blocks.placesFor(info.start||0);
   need(mat.length===2&&mat.every(value=>{
    const decoded=blocks.decode(value);
    if(decoded===undefined)return false;
    return decoded===null||decoded.length===expectedPlaces;
   }));
   need(!mat[0]||mat[1]);
  }else if(info.counters){
   need(mat.length===info.count&&mat.every(x=>Number.isInteger(x)&&x>=0&&x<=info.limit));
   need(info.stock===null||mat.reduce((n,x)=>n+x,0)<=info.stock);
  }else if(info.digits){
   need(mat.length===info.parts.length&&mat.every((x,j)=>typeof x==='string'&&
    (j<info.digits.count?/^\d{0,2}$/:/^\d?$/).test(x)));
  }else if(info.parts)need(mat.length===info.parts.length&&mat.every(x=>line(x,6)));
  else need(mat.length===info.count&&mat.every(x=>typeof x==='boolean'));
 }
 function validate(data,shape,wrong='This file does not match this worksheet. Check the code, version and help settings.'){
  header(data);
  const {code,version,support,name,date}=data;
  if(!shape||code!==shape.code||version!==shape.version||support!==shape.support)throw Error(wrong);
  need(Array.isArray(data.rows)&&data.rows.length===shape.rows.length);
  need(line(name,36)&&line(date,36)&&(shape.nameLine||!name&&!date));
  const example=choices(data.example,shape.example);
  const rows=data.rows.map((row,i)=>{
   const spec=shape.rows[i];
   need(row&&(spec.write?text(row.answer):line(row.answer))&&text(row.steps)&&typeof row.help==='boolean');
   const {answer,steps,help,mat}=row;
   need(spec.notes||steps==='');
   const tools=choices(row.tools,spec.tools);
   const parts=row.parts===undefined&&!spec.parts.length?[]:row.parts;
   need(Array.isArray(parts)&&parts.length===spec.parts.length&&parts.every((x,j)=>
    line(x,48)&&(!spec.parts[j]||!x||spec.parts[j].includes(x))));
   if(spec.optional&&parts.some(x=>x.trim()))need(tools.includes('prompts'));
   checkMat(spec.info,mat);
   if(spec.options&&answer){
    need(answer.length<=7);
    const letters=answer.split(',');
    need((spec.multiple||letters.length===1)&&letters.length<=spec.options&&letters.every((letter,j)=>
     letter.length===1&&'ABCD'.slice(0,spec.options).includes(letter)&&(!j||letter>letters[j-1])));
   }
   if(spec.optional&&mat.some(Boolean))need(tools.includes('mat'));
   return {answer,steps,help,tools,parts:parts.slice(),mat:mat.slice()};
  });
  return {format:'math-work/1',code,version,support,name,date,example,rows};
 }
 return {parse,validate,encode,limit,invalid,MAT_KINDS};
})();
if(typeof module==='object'&&module.exports)module.exports=WorkRecord;
