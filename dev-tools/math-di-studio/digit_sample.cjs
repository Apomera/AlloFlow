'use strict';
// Model a trade through zero. Reduce scaffolding from aligned numbers to
// a blank chart, then leave the organization and the method to the learner.
module.exports=function digitSample(sheets){
 const together={title:'Trade across a zero',directions:'Name the place you need to change. Record the new amounts in the Marks row.'};
 const alone={title:'Try it on your own',directions:'Look for places that need a trade. Check by adding back.'};
 const row=(line,step,mode,tip='',unit='')=>{
  const meta={id:'own',line,unit,step,tip,authored:true,mat:mode?'digits':'none',section:mode?together:alone};
  if(mode)meta.digits={mode,width:0};
  else Object.assign(meta,{hideHelp:true,room:{kind:'grid',rows:4}});
  return [0,0,0,true,meta];
 };
 const items=[
  row('403 − 158','together','aligned','What can you do when there are no tens to open?'),
  row('601 − 234','together','copy','Line up the ones. Which place can give you ten tens?'),
  row('705 − 328','turn'),
  row('864 − 231','review'),
  row('900 − 452 | A school had 900 tickets. The students sold 452. How many were left?','exit',null,'','tickets')
 ];
 items[2][4].pageBefore=true;
 return sheets.restore({...sheets.base('regroupSubtract'),title:'When there are no tens',directions:'Subtract. Use place value to explain each trade.',
  support:'model',starter:'502 − 176',count:items.length,items,layout:'row',
  digital:{single:true,contrast:false,work:'optional',aids:'ask',pad:true}});
};
