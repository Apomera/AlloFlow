// Teacher-side only. A number in a working row can be a draft or the
// result of another method. Keep it separate from the final response.
const PlaceReview=(()=>{
 const grid=typeof module==='object'&&module.exports?require('./digit_rows.js'):DigitRows;
 const nouns=['first number','second number','result'];
 const plain=n=>n.replace(/^0+(?=\d)/,'');
 function asNumber(raw){
  const answer=String(raw??'').trim();
  return /^(?:\d{1,4}|[1-9],\d{3})$/.test(answer)?plain(answer.replace(',','')):'';
 }
 function readLine(line,width){
  const value=line.map(t=>t||' ').join('').trimStart();
  // An internal gap or a short ending may be a place still in progress.
  return value.length>=width&&/^\d+$/.test(value)?asNumber(value):'';
 }
 function difference(a,b){
  let k=0;
  for(;k<Math.max(a.length,b.length);k++)if((a.at(-1-k)||'0')!==(b.at(-1-k)||'0'))return k;
  return -1;
 }
 function inspect(card,row={}){
  // Digital coaching can add a grid even when the paper question had none.
  const spec=row.info?.digits||card.digits;
  if(!spec)return null;
  const c={...card,digits:spec};
  const {op,values}=grid.equation(c);
  const where=values.indexOf(null),missing=nouns[where];
  const blank=spec.given.every(x=>x===null),count=spec.count;
  const lines=grid.rows(spec),stages=grid.stages(c),completed=stages.at(-1).spec;
  const names=lines[0].cells.map(t=>t.place.toLowerCase());
  const model=grid.rows(completed).map(r=>r.cells.map(t=>t.value));
  const work=lines.map(r=>r.cells.map(t=>t.id===null?t.value:(row.mat?.[t.id]||'')));
  const used=!!row.usedMat&&work.some((r,j)=>r.some((x,i)=>x&&lines[j].cells[i].id!==null));
  const selected=Number.isInteger(row.choiceIndex);
  const answer=asNumber(selected?c.options?.[row.choiceIndex]:row.answer);
  const entered=used?readLine(work[where+1],String(c.n).length):'';
  const at=answer&&entered&&answer.length<=count?difference(entered,answer):-1;
  const split=at>=0&&at<entered.length;
  const book={used,split,entered,answer,model:completed,
   steps:stages.map(({title,words})=>({title,words}))};
  const focus=(kind,i,note,question,hint)=>({...book,kind,place:names[i]||'',note,question,hint});
  if(split){
   const i=count-1-at,place=names[i],target=selected?'chosen answer':'answer box';
   return focus('compare',i,'The '+missing+' row reads '+entered+'. The '+target+' shows '+answer+'.',
    'Read the '+place+' column. Compare that digit with the '+target+'. Which number did you mean to keep?',
    'Read back your row. Check it against your answer.');
  }
  if(!used)return focus('model',-1,'','',blank?'Line up the ones first. Read each row back.':
   'Start on the right. Tell what each mark means.');
  if(blank){
   for(let i=count-1;i>=0;i--)for(let j=1;j<=3;j++){
    const x=work[j][i],place=names[i];
    if(j===where+1||!x||x===(model[j][i]||'0'))continue;
    return focus('copy',i,'There is a '+x+' in the '+place+' column of the '+nouns[j-1]+' row.',
     'Point to that number in the problem. Which digit belongs in the '+place+' column? Tell how you lined it up.',
     'Line up the ones. Check each number as you copy it.');
   }
  }
  if(where!==2)return focus('missing',-1,'The box stands for the '+missing+'.',
   'Point to the missing number in the equation. Put your number back. Do the two sides have the same value?',
   'Put the number back in the box. Read both sides.');
  const changed=completed.marks||[];
  function exchange(i,kind,note){
   const place=names[i],x=changed[i],top=Number(model[1][i]||'0');
   if(op==='+'&&x==='1')return focus(kind,i,note,
    'Point to the '+place+' column. Where did the new group come from? How many times did you count it?',
    'Point to each new group. Count it just once.');
   if(op==='−'&&Number(x)>=10)return focus(kind,i,note,
    'Show how you got more '+place+'. How many did you have before you subtracted?',
    'Trade first. Say the new amount before you subtract.');
   if(op==='−'&&x==='9'&&top===0)return focus(kind,i,note,
    'Show the ten '+place+' you made. If you pass one group on, how many stay in the '+place+' column?',
    'Trace each trade. Say how many stay in each place.');
   if(op==='−'&&x)return focus(kind,i,note,
    'When you trade one group from the '+place+' column, how many stay? Which amount will you use now?',
    'Check how many groups stay after each trade.');
   if(op==='+'&&i&&changed[i-1]==='1')return focus(kind,i,note,
    'Count the '+place+' together. What digit stays here and what moves left?',
    'Find a group of ten. What stays? What moves left?');
   return focus(kind,i,note,'Read the '+place+' column from top to bottom. What does each number mean?',
    'Take one place at a time. Read each column back.');
  }
  for(let i=count-1;i>=0;i--){
   const digit=work[3][i],mark=work[0][i],place=names[i];
   if(digit&&digit!==(model[3][i]||'0'))return exchange(i,'digit','The result row shows '+digit+' in the '+place+' column.');
   if(mark&&plain(mark)!==changed[i]){
    const note='The mark above the '+place+' column reads '+mark+'.';
    if(changed[i])return exchange(i,'mark',note);
    return focus('mark',i,note,'What does your mark above the '+place+' column tell you? Show the move it records.',
     'Point to each mark. Say what it stands for.');
   }
  }
  // A mark is optional. An absent mark is never evidence of an error.
  for(let i=count-1;i>=0;i--)if(changed[i])return exchange(i,'explain','');
  return focus('explain',count-1,'',grid.follow(spec),'Read each place and check with the opposite operation.');
 }
 // Only the completed teacher model is rendered as a chart here. The
 // returned values stay text, and no student detail enters a suggested cue.
 function panel(info,i,node){
  const box=node('details','return-choice-talk return-column-model');
  box.append(node('summary','','Column model for problem '+(i+1)));
  const art=node('div','');
  setSafeDom(art,grid.chart(info.model,i,'model'));
  const guide=node('ol','');
  for(const {title,words} of info.steps){
   const item=node('li','');item.append(node('strong','',title+' · '),words);
   guide.append(item);
  }
  box.append(art,node('p','','One way to record the work. Ask what the student’s marks mean.'),guide);
  return box;
 }
 function suggest(info,entry,field,i,node){
  const holder=node('div','return-column-cue'),prompt=node('p','',info.hint);
  prompt.id='column-cue-'+i;
  const use=node('button',''),live=node('div','return-sr');
  live.setAttribute('role','status');use.type='button';
  use.setAttribute('aria-describedby',prompt.id);
  let backup;
  const label=()=>{
   use.textContent=backup===undefined?'Use this hint':'Undo hint change';
   use.setAttribute('aria-label',use.textContent+' for problem '+(i+1));
   use.disabled=backup===undefined&&field.value===info.hint;
  };
  field.addEventListener('input',()=>{backup=undefined;label()});
  use.onclick=()=>{
   if(backup===undefined){
    backup=field.value;field.value=info.hint;live.textContent='Hint added. You can change the wording above.';
   }else{
    field.value=backup;backup=undefined;live.textContent='Previous hint restored.';
   }
   field.setCustomValidity('');label();
  };
  label();holder.append(node('strong','','Column hint'),prompt,use,live);entry.append(holder);
 }
 return {inspect,panel,suggest};
})();
if(typeof module==='object'&&module.exports)module.exports=PlaceReview;
