'use strict';
// Keep the start and the tens to remove constant in each pair. Ask which
// ones can come straight off and when the learner would exchange one ten.
module.exports=function openTenSample(sheets){
 const intro={title:'Compare the ones',directions:'Before solving, show whether you need to open a ten. Explain how you know.'};
 const tryIt={title:'Decide and solve',directions:'Compare the ones first. Show or tell how you checked each answer.'};
 function question(a,b,step,pair,style=0){
  const id=a%10>=b%10?'columnSubtract':'regroupSubtract';
  const m={id,level:1,step,tip:'',mat:'none',choiceCount:0,authored:true,section:pair?intro:tryIt};
  if(pair){
   m.mat='blocks';m.prompts='skill';m.tip='Check the ones before moving any blocks.';
   m.demo={id,pair,level:1,style:0,display:'ask',picture:true,
    cue:'Point to the loose ones. Will they be enough?',
    explain:id==='columnSubtract'?'I have 2 loose ones and need just 1. I can leave the bundles closed until I take away the tens.':
     'I need 7 ones. I can open one ten and still have the same amount.'};
  }else m.hideHelp=true;
  return [a,b,style,true,m];
 }
 const items=[question(64,32,'together',[52,21]),question(64,38,'together',[52,27]),
  question(73,16,'turn'),question(73,12,'turn'),question(80,36,'review'),question(49,25,'exit',null,1)];
 items[1][4].pageBefore=items[2][4].pageBefore=true;
 return sheets.restore({...sheets.base('columnSubtract'),count:items.length,items,support:'plain',layout:'stack',
  title:'Do I need to open a ten?',directions:'Read each problem. Show your thinking with blocks, a drawing or words.',
  digital:{single:true,contrast:false,work:'optional',aids:'ask'}});
};
