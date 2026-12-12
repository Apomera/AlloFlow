'use strict';
// Change one of the loose ones across the boundary. Keep the language,
// response order and visual model steady so the numbers decide the move.
module.exports=function decisionSample(sheets){
 const start={title:'Compare the ones',directions:'Watch an example. Decide about a new ten, then add. Tell how you knew.'};
 const next={title:'Decide and solve',directions:'Decide before you add. Use the squares for your work.'};
 const story={title:'Use it in a story',directions:'Solve each story. Show or tell how you used the ones.'};
 function add(a,b,pair){
  const id=a%10+b%10<10?'columns':'regroupAdd';
  const m={id,level:1,step:pair?'together':'turn',tip:'',mat:pair?'blocks':'none',choiceCount:0,
   authored:true,section:pair?start:next,prompts:'decision',room:{kind:'grid',rows:4}};
  if(pair)m.demo={id,pair,level:1,style:0,display:'ask',picture:true,
   cue:'Look at the loose ones. Do they make a new ten?',
   explain:id==='columns'?'5 ones and 4 ones make 9 ones. I have fewer than 10, so I leave them loose.':
    '5 ones and 5 ones make 10 ones. I bundle them into 1 new ten. I have 0 loose ones.'};
  return [a,b,0,true,m];
 }
 function tiles(a,b,step){
  const line=a+' + '+b+' | Kai has '+a+' blue tiles and '+b+' green tiles. How many tiles are there in all?';
  return [0,0,0,true,{id:'own',line,unit:'tiles',tip:'',step,mat:'none',authored:true,section:story,
   room:{kind:'grid',rows:4},hideHelp:true}];
 }
 const items=[add(64,15,[25,14]),add(64,16,[25,15]),add(28,37),add(36,41),add(27,32),add(27,36),
  tiles(41,28,'review'),tiles(44,39,'exit')];
 for(const i of [1,2,6])items[i][4].pageBefore=true;
 return sheets.restore({...sheets.base('columns'),items,count:items.length,support:'plain',layout:'stack',
  title:'Do the ones make a new ten?',directions:'Look at the ones first. Show your thinking with blocks, numbers or words.',
  digital:{single:true,contrast:false,work:'open'}});
};
