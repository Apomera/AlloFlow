// A trial represents a new way to make the given total. It needs no
// divisor, answer, or record of the student's earlier moves.
const TradeTray=(()=>{
 const say=(n,s)=>n+' '+s+(n===1?'':'s');
 function position(total,raw){
  if(!Number.isInteger(total)||total<10||total>99||typeof raw!=='string')return null;
  const text=raw.trim(),whole=Math.floor(total/10),loose=total%10;
  if(text&&(!/^0*\d$/.test(text)||Number(text)>whole))return null;
  const split=Number(text);
  return {total,bars:whole-split,split,loose,blank:!text};
 }
 function describe(v){
  const tens=say(v.bars,'ten'),ones=say(v.loose,'loose one');
  const rows=v.split?say(v.split,'row')+' of ten ones and ':'';
  return (v.blank?'Start. ':v.split?'After trading. ':'No tens traded. ')+tens+', '+rows+ones+'.';
 }
 function draw(target,v){
  target.replaceChildren();
  if(!v)return;
  const piece=(tag,cls='')=>{
   const el=document.createElement(tag);el.className=cls;return el;
  };
  const line=(kind,n)=>{
   if(!n)return;
   const row=piece('div','trade-line '+kind);
   for(let i=0;i<n;i++)row.append(piece('i'));
   target.append(row);
  };
  line('trade-bars',v.bars);
  for(let i=0;i<v.split;i++)line('trade-ten',10);
  line('trade-ones',v.loose);
 }
 return {position,describe,draw};
})();
if(typeof module==='object'&&module.exports)module.exports=TradeTray;
