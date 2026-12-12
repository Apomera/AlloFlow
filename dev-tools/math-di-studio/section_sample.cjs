'use strict';
// Contrast two unknowns in the same setting. Both operations use the same
// objects, and the final four problems include both uses of the word "each".
module.exports=function sectionSample(sheets){
 const parts=[
  {title:'Find the total',directions:'Find how many trays there are and how many tiles go on each tray.'},
  {title:'Find one share',directions:'Point to the total. Share the tiles so every tray gets the same number.'},
  {title:'What is missing?',directions:'Say what you need to find. Then solve the problem and check your answer.'}
 ];
 const problem=(a,op,b,question,i)=>{
  const section=parts[i],product=op==='×',guided=i!==2;
  const row={id:'own',line:a+' '+op+' '+b+' | '+question,unit:'tiles',authored:true,section,
   mat:guided?'counters':'none',tip:'',step:guided?'together':'turn',choiceCount:0};
  if(guided){
   const count=product?a:b;
   row.counterGroups=count;
   if(!product)row.counterStock=a;
   row.tip=product?'Use one group for each tray.':'Give each tray one tile. Repeat until none are left.';
   row.prompts=[{q:'How many trays are there?',answer:String(count)},product?
    {q:'How many tiles are on the first two trays?',answer:String(2*b)}:
    {q:'After one tile per tray, how many tiles are left?',answer:String(a-count)}];
  }
  return [0,0,0,true,row];
 };
 const items=[
  problem(3,'×',4,'There are 3 trays. Each holds 4 tiles. How many tiles are there in all?',0),
  problem(4,'×',5,'Put 5 tiles on each of 4 trays. How many tiles do you need?',0),
  problem(18,'÷',3,'Share 18 tiles equally among 3 trays. How many tiles go on each tray?',1),
  problem(8,'÷',4,'Put 8 tiles on 4 trays in equal groups. How many tiles are on one tray?',1),
  problem(15,'÷',5,'Share 15 tiles equally among 5 trays. How many tiles go on each tray?',2),
  problem(5,'×',7,'Put 7 tiles on each of 5 trays. How many tiles do you need?',2),
  problem(3,'×',7,'There are 3 boxes with 7 tiles in each box. How many tiles are there in all?',2),
  problem(28,'÷',4,'Pack 28 tiles equally into 4 boxes. How many tiles go in each box?',2)
 ];
 items[2][4].pageBefore=items[4][4].pageBefore=true;
 items[2][4].demo={id:'own',line:'24 ÷ 3 | Share 24 tiles equally among 3 trays. How many tiles go on each tray?',
  cue:'Set out 3 trays. Give one tile to each tray, then pause.',
  explain:'One round uses 3 tiles. Eight rounds use all 24 tiles. Each tray gets 8 tiles.',display:'ask'};
 return sheets.restore({...sheets.base('groups'),items,count:items.length,support:'model',
  starter:'2 × 5 | Each of 2 trays holds 5 tiles. How many tiles are there in all?',
  title:'Trays of tiles',directions:'Read each story. Show or tell how you know.',
  digital:{single:false,bySection:true,contrast:false,work:'optional'}});
};
