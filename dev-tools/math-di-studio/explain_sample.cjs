'use strict';
// Ask for a reason before showing any solution. The two guided cards use
// alternatives that invite a specific check, then the choices disappear.
module.exports=function explainChoice(sheets){
 const start={title:'Choose and explain',directions:'Show the ones and tens. Choose an answer. Tell or show how you checked it.'};
 const later={title:'Try without choices',directions:'Decide whether the ones are enough. Solve, then check your answer.'};
 const row=(a,b,step,picks,style=0)=>{
  const id=a%10<b%10?'regroupSubtract':'columnSubtract';
  const m={id,level:1,bounds:sheets.lessons.limits(id,1),section:picks?start:later,step,authored:true,tip:'',mat:'none',choiceCount:0};
  if(picks)Object.assign(m,{picks,choiceCount:picks.length,mat:'blocks',prompts:'decision'});
  else m.hideHelp=true;
  return [a,b,style,true,m];
 };
 const items=[row(42,17,'together',[35,null,24]),row(54,28,'together',[34,27,null]),
  row(71,33,'turn'),row(67,25,'review'),row(63,27,'exit',null,1)];
 items[2][4].pageBefore=true;
 return sheets.restore({...sheets.base('regroupSubtract'),support:'model',modelPair:[62,18],format:'both',count:items.length,items,
  title:'How did you check?',directions:'Compare the ones. Subtract, then add back to check.',
  layout:'stack',digital:{single:true,contrast:false,work:'optional',aids:'ask'}});
};
