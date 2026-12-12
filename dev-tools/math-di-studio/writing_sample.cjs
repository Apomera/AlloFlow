'use strict';
// Move from a physical exchange to written columns, then have the learner
// explain the extra ten in a new example. The worked key stays private.
module.exports=function writingSample(sheets){
 const id='regroupAdd';
 const problem=(a,b,style,step,room,extra={})=>[a,b,style,true,
  {id,level:1,tip:'',mat:'none',prompts:'off',choiceCount:0,authored:true,step,room,...extra}];
 const items=[
  problem(36,17,0,'together',{kind:'open',rows:2},{
   mat:'blocks',tip:'Show the extra ten. Where will you put it?',prompts:'skill'
  }),
  problem(46,18,0,'together',{kind:'grid',rows:6},{prompts:'skill'}),
  problem(27,35,0,'turn',{kind:'grid',rows:4},{pageBefore:true,hideHelp:true}),
  problem(59,21,0,'turn',{kind:'open',rows:4},{hideHelp:true}),
  problem(47,36,1,'review',{kind:'grid',rows:6},{hideHelp:true}),
  [0,0,0,true,{id:'written',question:'Kai says 28 + 16 is 34. Explain the mistake in your work. Write the correct sum.',
    answer:'44',reason:'8 + 6 makes 14 ones. Kai kept the 4 loose ones and left out the new ten. 2 + 1 + 1 makes 4 tens.',
    step:'exit',mat:'none',tip:'',authored:true,room:{kind:'ruled',rows:6}}]
 ];
 return sheets.restore({...sheets.base(id),title:'Where does the new ten go?',
  directions:'Add the ones first. Show each new ten with blocks, numbers or words.',
  items,count:items.length,layout:'stack',support:'model',modelPair:[28,15],
  digital:{single:true,contrast:false,work:'open',aids:'ask',pad:true}});
};
