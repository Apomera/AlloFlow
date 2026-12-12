// Missing starts, amounts removed, dividends and divisors. The stored
// operands are always the two givens, in the order the learner sees them.
const MissingAmounts=(()=>{
 const skills=[
  {id:'startMinus',title:'Find the start before subtraction'},
  {id:'missingTake',title:'Find what was taken away'},
  {id:'startDivide',title:'Find the total before sharing'},
  {id:'missingGroups',title:'Find the number of groups'}
 ];
 const ids=skills.map(s=>s.id);
 const division=id=>id==='startDivide'||id==='missingGroups';
 const initial=id=>id==='startDivide'||id==='startMinus';
 const ranges=Object.fromEntries(ids.map(id=>[id,division(id)?['Factors 2–6','Factors 2–10']:['Totals up to 12','Totals up to 30']]));
 function pool(id,level){
  const out=[];
  if(division(id)){
   const max=level?10:6;
   for(let groups=2;groups<=max;groups++)for(let each=2;each<=max;each++)
    out.push([initial(id)?groups:groups*each,each]);
  }else{
   for(let start=5;start<=(level?30:12);start++)for(let left=2;left<=start-2;left++)
    out.push([initial(id)?start-left:start,left]);
  }
  return out;
 }
 function values({id,a,b}){
  const start=initial(id);
  const total=start?(division(id)?a*b:a+b):a;
  const part=start?a:division(id)?a/b:a-b;
  return {total,part,other:b,missing:start?0:1};
 }
 function make(id,[a,b],style=0){
  const {total,part,missing}=values({id,a,b});
  const start=missing===0,groups=division(id),op=groups?'÷':'−';
  const n=start?total:part;
  const math=(start?'□':total)+' '+op+' '+(start?part:'□')+' = '+b;
  const proof=total+' '+op+' '+part+' = '+b;
  const ask={
   startMinus:['I give away '+a+' shells. I have '+b+' left. How many shells did I have at first?',
    'After '+a+' birds fly away, '+b+' stay. How many birds were there before?',
    'I take away '+a+' tiles. I have '+b+' left. How many tiles did I start with?'],
   missingTake:['I have '+a+' shells. I give some away and have '+b+' left. How many shells did I give away?',
    'There are '+a+' birds. Some fly away and '+b+' stay. How many birds flew away?',
    'I start with '+a+' tiles and take some away. I have '+b+' left. How many tiles did I take away?'],
   startDivide:['I share my cards among '+a+' players. Each gets '+b+' cards. How many cards did I share?',
    'I fill '+a+' bags equally. Each holds '+b+' beads. How many beads were there in all?',
    'I fill '+a+' trays with '+b+' tiles each. How many tiles do I use in all?'],
   missingGroups:['I share '+a+' cards equally. Each player gets '+b+'. How many players get cards?',
    'I pack all '+a+' beads in bags of '+b+' beads each. How many bags do I fill?',
    'I put all '+a+' tiles on trays with '+b+' tiles on each tray. How many trays do I fill?']
  };
  const units={
   startMinus:['shells','birds','tiles'],missingTake:['shells','birds','tiles'],
   startDivide:['cards','beads','tiles'],missingGroups:['players','bags','trays']
  };
  const method={
   startMinus:'Join both parts to find the start. '+a+' + '+b+' = '+total+'.',
   missingTake:'Take what remains from the start. '+total+' − '+b+' = '+part+'.',
   startDivide:'Combine '+a+' groups of '+b+'. '+a+' × '+b+' = '+total+'.',
   missingGroups:'Make groups of '+b+'. '+total+' ÷ '+b+' = '+part+'. Check '+part+' × '+b+' = '+total+'.'
  }[id];
  const cue=groups?'Point to the total, the groups and the size of one group.':'Point to the start, the amount taken and what is left.';
  return {id,a,b,n,math,q:style?ask[id][style-1]:math,proof,method,cue,unit:style?units[id][style-1]:'',op:''};
 }
 function prompts({id,a,b}){
  const first={startMinus:'How many were taken away?',missingTake:'How many were there at the start?',
   startDivide:'How many equal groups?',missingGroups:'How many objects in all?'};
  return [{q:first[id],answer:String(a)},
   {q:division(id)?'How many in each group?':'How many are left?',answer:String(b)}];
 }
 const labels=id=>division(id)?['Total','Groups','In each']:['Start','Taken','Left'];
 // Every mat has the same three spaces. Never use the answer to size
 // the spaces or to decide how many groups to show before the last step.
 function diagram(c,step=0,cls=''){
  const {total,part,other,missing}=values(c),times=division(c.id);
  const visible=[total,part,other].map((n,i)=>step===3||i!==missing&&step>=(i===2?2:1)?n:null);
  const names=labels(c.id);
  const alt=names.map((name,i)=>name+' '+(visible[i]??'blank')).join('. ')+'.';
  const box=(index,x,w,y)=>{
   const given=visible[index]!==null;
   const bg=step===3&&index===missing?'#ffe6af':given?'#e5f3ed':'#fff';
   const center=x+w/2;
   return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="71" rx="7" fill="'+bg+'" stroke="#205d50" stroke-width="2"/>'+
    '<text x="'+center+'" y="'+(y+26)+'" font-size="24">'+names[index]+'</text>'+
    (step===3&&index===missing?'<rect x="'+(x+4)+'" y="'+(y+4)+'" width="'+(w-8)+'" height="63" rx="5" fill="none" stroke="#205d50" stroke-width="2"/>':'')+
    (given?'<text x="'+center+'" y="'+(y+59)+'" font-weight="700" font-size="31">'+visible[index]+'</text>':
     '<path d="M'+(center-37)+' '+(y+56)+'h74" stroke="#315f53" stroke-width="1.6"/>');
  };
  return '<svg class="'+cls+'" role="img" aria-label="'+alt+'" viewBox="0 0 352 166" xmlns="http://www.w3.org/2000/svg">'+
   '<g text-anchor="middle" font-family="Arial,sans-serif" fill="#173e36">'+box(0,5,342,5)+
   box(1,5,151,90)+box(2,196,151,90)+
   (step===3?'<text x="176" y="135" font-size="30">'+(times?'×':'+')+'</text>':'')+'</g></svg>';
 }
 return {ids,skills,ranges,pool,make,values,prompts,labels,diagram,initial,division};
})();
if(typeof module==='object'&&module.exports)module.exports=MissingAmounts;
