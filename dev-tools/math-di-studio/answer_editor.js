// This panel is a draft inside Edit problem. The only data it contributes to
// the setup is an ordered answer list, with null for the calculated value.
function createAnswerEditor(){
 const api=sheets.choices,letters='ABCD';
 const toggle=el('tune-choices'),box=el('choice-tuner'),count=el('row-count');
 const position=el('answer-position'),fields=el('tuner-fields'),note=el('tuner-update');
 let card,picks,custom,expanded,kind;
 const active=()=>editKind!=='written'&&custom&&+count.value>=2;
 function visible(){
  const open=active()&&expanded;
  toggle.textContent=open?'Hide choice settings':active()?'Edit my choices':'Customize answer choices';
  toggle.setAttribute('aria-expanded',String(open));
  box.hidden=!open;
 }
 function load(m){
  picks=m?.picks?.slice();custom=expanded=!!picks;
  card=null;kind=null;
  note.textContent='';el('tuner-talk').open=false;
  fields.replaceChildren();position.replaceChildren();
  visible();
 }
 function refresh(){
  promptFields(false);visible();showDraft();
 }
 function build(){
  fields.replaceChildren();position.replaceChildren();
  for(const [i,n] of picks.entries()){
   const letter=letters[i],item=document.createElement('div'),label=document.createElement('label');
   const key=n===null;
   const entry=document.createElement(kind==='relation'&&!key?'select':'input');
   entry.id='pick-value-'+letter;label.htmlFor=entry.id;
   label.textContent='Choice '+letter+(key?' · Key':card.unit==='%'?' · %':'');
   if(key){
    entry.readOnly=true;item.className='calculated-choice';
   }else{
    if(kind==='relation'){
     for(const sign of api.relations)option(entry,sign+' · '+DigitalSheet.words(sign),sign);
     entry.value=n;
     entry.addEventListener('change',()=>{picks[i]=entry.value;showDraft()});
    }else{
     entry.type='text';entry.inputMode='numeric';entry.maxLength=card.unit==='%'?5:4;
     entry.autocomplete='off';entry.value=String(n);
     // The dialog updates the preview on bubbling input. Retain unfinished
     // text locally and validate against the new answer on every edit.
     entry.addEventListener('input',()=>{picks[i]=api.parse(card,entry.value);note.textContent=''});
    }
   }
   item.append(label,entry);fields.append(item);
   option(position,letter,i);
  }
  position.value=String(picks.indexOf(null));
 }
 function key(){
  const index=picks.indexOf(null),value=api.text(card,card.n);
  const answer=el('pick-value-'+letters[index]);answer.value=value;
  answer.setAttribute('aria-label','Choice '+letters[index]+' · Key, calculated answer '+DigitalSheet.words(value));
  for(const [i,option] of [...position.options].entries())option.textContent=letters[i]+' · '+(card.rank?DigitalSheet.words(value):value);
  el('tuner-questions').replaceChildren();el('tuner-talk').hidden=true;
  const seen=new Set([card.n]);
  for(const [i,n] of picks.entries()){
   const input=el('pick-value-'+letters[i]);
   const error=n!==null&&(!api.allowed(card,n)||seen.has(n));
   if(error){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby','draft-error')}
   else{input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby')}
   seen.add(n);
  }
 }
 function preview(c){
  if(!active())return;
  el('tuner-talk').hidden=false;
  for(const [i,n] of picks.entries()){
   const p=document.createElement('p'),b=document.createElement('b');
   b.textContent=letters[i]+'. '+c.options[i]+'  ';
   p.append(b,api.question(c,n??card.n));el('tuner-questions').append(p);
  }
 }
 function attach(token){
  visible();
  const [a,b,style,,m]=token;
  if(m.id==='written')return token;
  if(!active())return token;
  card=m.id==='own'?{...sheets.ownFact(m.line,'Equation'),unit:m.unit}:SheetMath.make(m.id,[a,b],style);
  const type=card.rank?'relation':card.unit==='%'?'percent':'number';
  const size=+count.value;
  if(kind&&kind!==type){
   picks=null;note.textContent='New answer type. Check the suggested choices.';
  }
  if(!picks||picks.length!==size||kind!==type){
   picks=api.resize(card,picks,size);kind=type;build();
  }
  key();m.picks=picks.slice();
  return token;
 }
 function reset(){
  custom=expanded=false;picks=kind=null;
  note.textContent='';refresh();
 }
 function configure(){
  // A new choice count keeps the edited alternatives that still fit.
  // Follow worksheet or Write in explicitly returns to the standard rules.
  if(+count.value<2)reset();else refresh();
 }
 toggle.addEventListener('click',()=>{
  if(active()){expanded=!expanded;visible()}
  else{
   if(+count.value<2)count.value=String(Math.min(editBase.choiceCount||3,editKind==='skill'&&el('row-skill').value==='compareHalf'?3:4));
   custom=expanded=true;note.textContent='';refresh();
  }
  if(expanded&&position.options.length)position.focus();
 });
 position.addEventListener('change',()=>{
  if(!picks)return;
  picks=api.move(picks,+position.value);build();showDraft();
  note.textContent='The calculated answer is now choice '+letters[picks.indexOf(null)]+'.';
 });
 el('auto-choices').addEventListener('click',()=>{reset();toggle.focus()});
 el('tuner-rotate').addEventListener('click',()=>{
  if(!picks)return;
  picks.push(picks.shift());build();showDraft();
  note.textContent='Rotated. The answer is choice '+letters[picks.indexOf(null)]+'.';
 });
 el('tuner-suggest').addEventListener('click',()=>{
  if(!picks||!card)return;
  picks=api.suggested(card,picks.length,picks.indexOf(null));build();showDraft();
  note.textContent='Check the new alternatives. Open Questions to ask for a prompt about each choice.';
 });
 return {load,active,attach,configure,preview};
}
