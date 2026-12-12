// Let a teacher use any legal three- or four-digit pair. Keep the original
// linked menus intact for smaller skills, including their event handlers.
const WideEntry=(()=>{
 const menus=new Map();
 function fields(first,second,wide,onInput){
  for(const field of [first,second]){
   if(wide&&!menus.has(field)){
    const select=el(field),input=document.createElement('input');
    input.id=field;input.type='text';input.inputMode='numeric';input.autocomplete='off';
    input.maxLength=5;input.spellcheck=false;
    input.addEventListener('input',()=>{
     const plain=SheetMath.wide.ungroup(input.value.trim());
     if(plain!==input.value)input.value=plain;
     onInput?.();
    });
    menus.set(field,select);select.replaceWith(input);
   }else if(!wide&&menus.has(field)){
    el(field).replaceWith(menus.get(field));menus.delete(field);
   }
  }
 }
 function read(first,second){
  return [first,second].map(field=>/^\d{1,4}$/.test(el(field).value)?+el(field).value:NaN);
 }
 function message(id,pair,level){
  const wide=SheetMath.wide,[a,b]=pair;
  if(!pair.every(Number.isInteger))return 'Enter a whole number in each place.';
  if(a<(level?1000:100)||a>(level?9999:999))return 'Use a '+(level?4:3)+'-digit first number or change the range.';
  if(!b)return 'Use at least 1 as the second number.';
  const add=wide.plus(id);
  if(add&&a+b>(level?9999:999))return 'Keep the sum at or below '+(level?'9,999':'999')+'.';
  if(!add&&b>=a)return 'Subtract a number smaller than the starting amount.';
  if(wide.valid(id,pair,level))return '';
  const advice={
   wideAdd:'Choose digits that add to 9 or less in each place.',
   carryPlaces:'Choose at least one column that makes a group of ten.',
   wideSubtract:'Use a smaller or equal lower digit in every place.',
   tradePlaces:'Choose a trade from the next place without crossing a zero.',
   crossZeros:'Use a trade that has to pass through a zero, as in '+(level?'4,003 − 76.':'403 − 76.')
  };
  return advice[id];
 }
 return {fields,read,message};
})();
