// Keep the operation fixed. Move only one digit across the point at
// which a new group, a trade, or a longer chain of trades is needed.
function createWideComparisons(wide){
 const common={mat:'digits',ranges:['3 digits · to 999','4 digits · to 9,999']};
 const topics={
  hundred:{...common,name:'Add · make a new hundred?',ids:['wideAdd','carryPlaces'],
   start:[[342,153],[2542,1353]],title:'Where does a new group go?',section:'Compare the tens',
   focus:'Keep the first number. Add one more ten to the second number. Do the tens reach ten?',
   cue:'Which place, if any, gets a new group?',
   listen:'Ask which digit stays when ten tens become one hundred. Then compare all the places in a new sum.',
   order:['Nine tens first','Ten tens first']},
  through:{...common,name:'Subtract · trade through a zero?',ids:['wideSubtract','crossZeros'],
   start:[[503,103],[4003,1003]],title:'Do I need to trade?',section:'Compare the ones',
   focus:'Keep the starting number. Take away one more unit. Where could another ten come from?',
   cue:'Which place, if any, can supply the first trade?',
   listen:'Ask what makes the second number possible to subtract. Listen for a trade through each zero.',
   order:['No trade first','Trade through zero first']},
  path:{...common,name:'Subtract · where does the trade start?',ids:['tradePlaces','crossZeros'],
   start:[[513,107],[4013,1007]],title:'Where does the trade start?',section:'Trace the trade',
   focus:'Keep the amount taken. Change one ten in the starting number. Trace each trade to the ones.',
   cue:'Find the first group you can trade.',
   listen:'Let the learner point to the place that gives a group. Ask what stays in each place along the way.',
   order:['Trade a ten first','Trade through zero first']}
 };
 const other=(kind,a,b)=>kind==='path'?[a-10,b]:kind==='hundred'?[a,b+10]:[a,b+1];
 function anchors(kind,level){
  const {ids,start}=topics[kind],found=new Map();
  const collect=pair=>{
   if(wide.valid(ids[0],pair,level)&&wide.valid(ids[1],other(kind,...pair),level))
    found.set(pair.join('/'),pair);
  };
  collect(start[level]);
  for(const [a,b] of wide.pool(ids[0],level)){
   if(kind==='hundred'){
    const tens=x=>Math.floor(x/10)%10;
    if(tens(a))collect([a,b+10*(9-tens(a)-tens(b))]);
   }else{
    const u=a%9;
    const first=a-a%100+u,second=b-b%100+u;
    collect(kind==='path'?[first+10,second+1+b%(9-u)]:[first,second]);
   }
  }
  return [...found.values()].sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
 }
 function explanation(c){
  if(c.id==='wideAdd')return 'Nine tens fit in the tens place. I do not need a new hundred.';
  if(c.id==='carryPlaces')return 'I make ten tens. I write 0 tens and add 1 new hundred in the next place.';
  if(c.id==='wideSubtract')return 'The ones match. I can take all the ones away without opening a ten.';
  if(c.id==='tradePlaces')return 'I have one ten to open. I now have '+(10+c.a%10)+' ones before I subtract.';
  const move=wide.trace(c).find(m=>m.across);
  return move.from===3?'I trade 1 thousand for 10 hundreds, 1 hundred for 10 tens, then 1 ten for 10 ones.':
   'I have no tens. I trade 1 hundred for 10 tens, then 1 ten for 10 ones.';
 }
 return {topics,anchors,other,explanation};
}
if(typeof module==='object'&&module.exports)module.exports=createWideComparisons;
