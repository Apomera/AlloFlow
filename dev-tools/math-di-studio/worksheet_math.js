// Teaching material for the worksheet builder. No test questions, results or
// learner information enter this catalog. The number limits preserve the skill.
const SheetMath=(()=>{
 const missing=typeof module==='object'&&module.exports?require('./missing_amounts.js'):MissingAmounts;
 const doubles=typeof module==='object'&&module.exports?require('./doubles_tasks.js'):DoubleTasks;
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const wide=typeof module==='object'&&module.exports?require('./wide_tasks.js'):WideTasks;
 const columns=typeof module==='object'&&module.exports?require('./column_tasks.js'):ColumnTasks;
 const fractions=typeof module==='object'&&module.exports?require('./fraction_tasks.js'):FractionTasks;
 const extraMathSkills=[
  {id:'decimalAdd',title:'Add decimals (tenths & hundredths)'},
  {id:'decimalSubtract',title:'Subtract decimals (tenths & hundredths)'},
  {id:'signedOps',title:'Signed integer operations'},
  {id:'ratioRate',title:'Ratios & unit rates'},
  {id:'linearEq',title:'1-step & 2-step linear equations'}
 ];
 const extendedSkills=[...fractions.extendedSkills,...chunks.extendedSkills,...extraMathSkills];
 const extendedIds=extendedSkills.map(s=>s.id);
 const allSkills=(list,opts)=>{
  const core=list.concat([...fractions.skills,...columns.skills,...doubles.skills,...missing.skills,...wide.skills,...chunks.skills].filter(s=>!list.some(other=>other.id===s.id)));
  if(opts&&opts.extended)return core.concat(extendedSkills.filter(s=>!core.some(other=>other.id===s.id)));
  return core;
 };
 const catalogSkills=list=>allSkills(list,{extended:true});
 const ranges={
  ...fractions.ranges,...columns.ranges,...doubles.ranges,...missing.ranges,...wide.ranges,...chunks.ranges,
  decimalAdd:['Tenths (to 9.9)','Hundredths (to 9.99)'],
  decimalSubtract:['Tenths (to 9.9)','Hundredths (to 9.99)'],
  signedOps:['Within −10 to 10 (number line)','Including subtracting negatives (−10 to 10)'],
  ratioRate:['Unit rates','Equivalent ratios'],
  linearEq:['1-step linear equations','2-step linear equations (including negatives)'],
  parts:['Up to 8 objects','Up to 10 objects'],ten:['Start with 2–8','Start with 0–10'],
  teen:['11 to 16','11 to 19'],bridge:['Sums of 11–14','Sums of 11–18'],
  back:['Start at 11–14','Start at 11–18'],trade:['Totals up to 49','Totals up to 99'],
  groups:['Factors 2–5','Factors 2–10'],share:['Groups of 2–5','Groups of 2–10'],
  half:['Sets of 4–16','Sets of 4–40'],tenths:['2 to 8 tenths','0 to 10 tenths'],
  story:['Totals up to 12','Totals up to 30'],box:['Totals up to 12','Totals up to 30'],
  line:['Land by 8','Land by 10'],columns:['Sums up to 49','Sums up to 99'],
  unbundle:['Start below 40','Start below 100'],quarters:['Sets of 8–32','Sets of 8–80'],
  fraction:['Sets of 8–24','Sets of 8–48'],factor:['Factors 2–5','Factors 2–10']
 };
 function pool(id,level){
  if(chunks.allIds.includes(id))return chunks.pool(id,level);
  if(wide.ids.includes(id))return wide.pool(id,level);
  if(missing.ids.includes(id))return missing.pool(id,level);
  if(doubles.ids.includes(id))return doubles.pool(id,level);
  if(columns.ids.includes(id))return columns.pool(id,level);
  if(fractions.allIds.includes(id))return fractions.pool(id,level);
  const out=[];
  function add(a,b){out.push([a,b])}
  function table(lo,hi,y,z,fn){
   for(let a=lo;a<=hi;a++)for(let b=y;b<=z;b++)fn(a,b);
  }
  const max=level?10:5;
  switch(id){
   case 'decimalAdd':{
    if(!level){
     for(let a=12;a<=68;a+=7)for(let b=13;b<=49;b+=6)if(a%10&&b%10&&a+b<=99)add(a,b);
    }else{
     for(let a=115;a<=585;a+=47)for(let b=126;b<=448;b+=53)if(a%10&&b%10&&a+b<=999)add(a,b);
    }
    break;
   }
   case 'decimalSubtract':{
    if(!level){
     for(let a=32;a<=94;a+=7)for(let b=14;b<=58;b+=6)if(a%10&&b%10&&a-b>=6)add(a,b);
    }else{
     for(let a=305;a<=924;a+=57)for(let b=118;b<=547;b+=61)if(a%10&&b%10&&a-b>=45)add(a,b);
    }
    break;
   }
   case 'signedOps':{
    if(!level){
     for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++){
      if(!a||!b)continue;
      if(a<0&&b<0&&a+b>=-10)add(a,b);
      else if(a<0&&b>0&&a+b<=10&&a+b>=-10)add(a,b);
      else if(a>0&&b<0&&a+b<0&&a+b>=-10)add(a,b);
     }
    }else{
     for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++){
      if(!a||!b)continue;
      const diff=a-b;
      if(diff>=-10&&diff<=10&&(a<0||b<0||diff<0))add(a,b);
     }
    }
    break;
   }
   case 'ratioRate':{
    if(!level){
     for(let units=2;units<=8;units++)for(let rate=3;rate<=15;rate+=2)add(rate*units,units);
    }else{
     for(let a=2;a<=7;a++)for(let scale=2;scale<=6;scale++)add(a,scale);
    }
    break;
   }
   case 'linearEq':{
    if(!level){
     // 1-step: [a, b] where a===1 -> x + b = c (or x - b), a>1 -> a*x = c
     for(let x=2;x<=12;x++){
      for(let b=3;b<=9;b+=3)add(1,x*100+b);
      for(let a=2;a<=6;a++)add(a,x);
     }
    }else{
     // 2-step: a*x + b = c (a in 2..6, x in -4..9 excluding 0, b in -7..9 non-zero)
     for(let a=2;a<=5;a++)for(let x=-4;x<=8;x++){
      if(!x)continue;
      for(const b of [3,5,-4,-6])add(a,(x+10)*100+(b+10));
     }
    }
    break;
   }
   case 'parts':table(4,level?10:8,2,9,(a,b)=>{if(a>b)add(a,b)});break;
   case 'ten':table(10,10,level?0:2,level?10:8,add);break;
   case 'teen':table(10,10,1,level?9:6,add);break;
   case 'bridge':table(2,9,2,9,(a,b)=>{if(a+b>10&&a+b<=(level?18:14))add(a,b)});break;
   case 'back':table(11,level?18:14,2,9,(a,b)=>{if(a-b<10)add(a,b)});break;
   case 'trade':table(11,level?89:39,2,9,(a,b)=>{if(a%10+b>=10)add(a,b)});break;
   case 'groups':table(2,max,2,max,add);break;
   case 'share':case 'factor':table(2,max,2,max,(a,b)=>add(a*b,b));break;
   case 'half':table(2,level?20:8,2,2,(a,b)=>add(a*b,b));break;
   case 'tenths':table(level?0:2,level?10:8,10,10,add);break;
   case 'story':case 'box':table(5,level?30:12,2,28,(a,b)=>{if(a-b>=2)add(a,b)});break;
   case 'line':table(1,8,2,9,(a,b)=>{if(a+b<=(level?10:8))add(a,b)});break;
   case 'columns':table(11,level?88:38,11,level?88:38,(a,b)=>{
    if(a%10+b%10<10&&a+b<=(level?99:49))add(a,b);
   });break;
   case 'unbundle':table(20,level?99:39,2,9,(a,b)=>{if(a%10<b)add(a,b)});break;
   case 'quarters':table(2,level?20:8,4,4,(a,b)=>add(a*b,b));break;
   case 'fraction':table(2,level?12:6,2,3,(a,b)=>add(a*4,b));break;
   default:throw Error('Choose a Studio skill.');
  }
  return out;
 }
 // Use the same objects across skills. The quantities and the question
 // should tell the learner what to find, without a change of setting.
 function tiles(card){
  const {id,a,b,n}=card;
  const color=(v,name)=>v+' '+name+(v===1?' tile':' tiles');
  function story(){
   switch(id){
    case 'wideAdd':case 'carryPlaces':case 'doubles':case 'nearDoubles':case 'columns':case 'regroupAdd':case 'trade':case 'teen':case 'bridge':
     return 'I have '+color(a,'blue')+' and '+color(b,'green')+'. How many tiles do I have in all?';
    case 'wideSubtract':case 'tradePlaces':case 'crossZeros':case 'unbundle':case 'regroupSubtract':case 'columnSubtract':case 'back':case 'parts':
     return 'I have '+a+' tiles. I use '+b+' of them. How many tiles are left?';
    case 'line':
     return 'Start on tile '+a+' of a number line. Jump '+b+' spaces right. Which tile do you land on?';
    case 'ten':
     return 'My tray holds 10 tiles. It has '+b+' now. How many more tiles will fit?';
    case 'box':
     return 'I have '+a+' tiles. '+b+' are loose. All the others are in a bag. How many are in the bag?';
    case 'story':
     return 'I had '+b+' tiles. I got more. Now I have '+a+' tiles. How many tiles did I get?';
    case 'groups':
     return 'I fill '+a+' trays with '+b+' tiles on each tray. How many tiles are there in all?';
    case 'factor':case 'share':
     return 'I fill '+b+' trays equally with '+a+' tiles in all. How many tiles are on each tray?';
    case 'half':case 'quarters':case 'fraction':{
     const size=id==='half'?'Half':id==='quarters'?'One fourth':b+'/4';
     return size+' of the '+a+' tiles are blue. How many tiles are blue?';
    }
    case 'tenths':
     return 'Of 10 tiles, '+a+(a===1?' is':' are')+' blue. What percent of the tiles are blue?';
    case 'decimalAdd':case 'decimalSubtract':case 'signedOps':case 'ratioRate':case 'linearEq':
     return card.q;
    default:throw Error('Choose a skill with a tile story.');
   }
  }
  return {...card,q:story(),unit:id==='line'||extendedIds.includes(id)?card.unit||'':id==='tenths'?'%':n===1?'tile':'tiles'};
 }
 function fmtDec(v,places){return (v/(places===2?100:10)).toFixed(places).replace(/(\.\d*[1-9])0+$/,'$1').replace(/\.0+$/,'')}
 function fmtSigned(v){return v<0?'−'+Math.abs(v):String(v)}
 // All versions of a question, including its coaching cue and worked key,
 // come from the same operands. A story includes the unit on the teacher key.
 function make(id,[a,b],style=0){
  if(chunks.allIds.includes(id))return chunks.make(id,[a,b],style);
  if(missing.ids.includes(id))return missing.make(id,[a,b],style);
  if(style===3&&!fractions.allIds.includes(id))return tiles(make(id,[a,b],1));
  if(wide.ids.includes(id))return wide.make(id,[a,b],style);
  if(doubles.ids.includes(id))return doubles.make(id,[a,b],style);
  if(columns.ids.includes(id))return columns.make(id,[a,b],style);
  if(fractions.allIds.includes(id))return fractions.make(id,[a,b],style);
  const sum=a+b,diff=a-b,prod=a*b,div=a/b,ones=a%10+b%10;
  function item(n,math,proof,method,cue,stories,unit='',op='',extra={}){
   const q=style?stories[(style-1)%stories.length]:math;
   return {id,a,b,n,math,q,proof,method,cue,unit:style?unit:id==='tenths'?'%':'',op:style?'':op,...extra};
  }
  switch(id){
   case 'decimalAdd':{
    const places=a>=100||b>=100?2:1;
    const sa=fmtDec(a,places),sb=fmtDec(b,places),sn=fmtDec(a+b,places);
    return item(sn,sa+' + '+sb+' = □',sa+' + '+sb+' = '+sn,
     'Line up the decimal points. Add '+sa+' and '+sb+' place by place to get '+sn+'.',
     'Line up decimal points, then add by place.',
     ['A ribbon is '+sa+' m long and another is '+sb+' m long. What is the total length in meters?',
      'Sam ran '+sa+' km on Monday and '+sb+' km on Tuesday. How many km in all?'],'m','',{nonWhole:true});
   }
   case 'decimalSubtract':{
    const places=a>=100||b>=100?2:1;
    const sa=fmtDec(a,places),sb=fmtDec(b,places),sn=fmtDec(a-b,places);
    return item(sn,sa+' − '+sb+' = □',sa+' − '+sb+' = '+sn,
     'Line up the decimal points. Subtract '+sb+' from '+sa+' place by place to get '+sn+'. Check: '+sn+' + '+sb+' = '+sa+'.',
     'Line up decimal points. Trade left if needed.',
     ['A rope is '+sa+' m long. Cut off '+sb+' m. How many meters remain?',
      'A bottle holds '+sa+' L of water. Pour out '+sb+' L. How many liters are left?'],'L','',{nonWhole:true});
   }
   case 'signedOps':{
    const subMode=(Math.abs(a-b)<=10)&&(a+b>10||a+b<-10||(b<0&&a>0));
    if(subMode){
     const ans=a-b,sa=fmtSigned(a),sb=b<0?'('+fmtSigned(b)+')':fmtSigned(b),sn=fmtSigned(ans);
     return item(ans,sa+' − '+sb+' = □',sa+' − '+sb+' = '+sn,
      'Start at '+sa+' on the number line. '+(b<0?'Subtracting a negative moves right '+Math.abs(b)+' spaces':'Move left '+b+' spaces')+' to land on '+sn+'.',
      'Start at '+sa+'. Subtracting a negative moves right.',
      ['The temperature was '+sa+'°C and changed by subtracting '+sb+'°C. What is the new temperature?',
       'An elevator started at floor '+sa+' and shifted by −'+sb+'. Which floor is it on?'],'°C','',{nonWhole:true,signedOp:'−'});
    }
    const ans=a+b,sa=fmtSigned(a),sb=b<0?'('+fmtSigned(b)+')':fmtSigned(b),sn=fmtSigned(ans);
    return item(ans,sa+' + '+sb+' = □',sa+' + '+sb+' = '+sn,
     'Start at '+sa+' on the number line. Move '+(b>0?'right ':'left ')+Math.abs(b)+' space'+(Math.abs(b)===1?'':'s')+' to land on '+sn+'.',
     'Start at '+sa+'. Move right for +, left for −.',
     ['The temperature was '+sa+'°C and changed by '+fmtSigned(b)+'°C. What is the temperature now?',
      'A diver started at '+sa+' meters and moved '+fmtSigned(b)+' meters. What is the new elevation?'],'m','',{nonWhole:true,signedOp:'+'});
   }
   case 'ratioRate':{
    if(a>=b&&a%b===0&&b<=8&&a/b>=3){
     const rate=a/b;
     return item(rate,a+' in '+b+' = □ per 1',a+' ÷ '+b+' = '+rate+' per 1',
      'Divide the total ('+a+') by the number of units ('+b+') to find the unit rate: '+rate+' per 1.',
      'Find how many go with 1 unit by dividing equally.',
      ['A cyclist rides '+a+' miles in '+b+' hours. How many miles per hour is that?',
       'A pack of '+b+' notebooks costs $'+a+'. How much does 1 notebook cost?'],'per unit');
    }
    const r2=a+1,scaledA=a*b,scaledB=r2*b;
    return item(scaledA,a+' : '+r2+' = □ : '+scaledB,a+' : '+r2+' = '+scaledA+' : '+scaledB,
     'Multiply both parts of the ratio by '+b+'. '+r2+' × '+b+' = '+scaledB+', so '+a+' × '+b+' = '+scaledA+'.',
     'Find the scale factor, then multiply both terms.',
     ['Mix paint in the ratio '+a+' blue to '+r2+' yellow. For '+scaledB+' yellow parts, how many blue parts?',
      'A recipe uses '+a+' cups oats to '+r2+' cups milk. With '+scaledB+' cups milk, how many cups oats?'],'parts');
   }
   case 'linearEq':{
    if(a===1){
     const x=Math.floor(b/100),k=b%100,sub=x%2===0;
     const rhs=sub?x-k:x+k;
     const eq=sub?'x − '+k+' = '+fmtSigned(rhs):'x + '+k+' = '+rhs;
     return item(x,eq+' → x = □',eq+' ⇒ x = '+x,
      (sub?'Add '+k+' to both sides: ':'Subtract '+k+' from both sides: ')+'x = '+x+'. Check: '+x+(sub?' − ':' + ')+k+' = '+fmtSigned(rhs)+'.',
      'Use the inverse operation on both sides to isolate x.',
      ['A number '+(sub?'minus ':'plus ')+k+' equals '+fmtSigned(rhs)+'. Find x.',
       'Solve the balance equation: '+eq+'. What is x?'],'', '',{nonWhole:true,eqA:1,eqB:sub?-k:k,eqC:rhs});
    }
    if(b<=20){
     // 1-step multiplication a*x = c
     const x=b,rhs=a*x,eq=a+'x = '+rhs;
     return item(x,eq+' → x = □',eq+' ⇒ x = '+x,
      'Divide both sides by '+a+'. '+rhs+' ÷ '+a+' = '+x+'. Check: '+a+' × '+x+' = '+rhs+'.',
      'Divide both sides equally by '+a+' to find one x.',
      [a+' identical bags weigh '+rhs+' lb in all. How much does 1 bag (x) weigh?',
       'Solve the balance equation: '+eq+'. What is x?'],'', '',{nonWhole:true,eqA:a,eqB:0,eqC:rhs});
    }
    const x=Math.floor(b/100)-10,k=(b%100)-10,rhs=a*x+k;
    const eq=a+'x '+(k>=0?'+ '+k:'− '+Math.abs(k))+' = '+fmtSigned(rhs);
    const step1=rhs-k;
    return item(x,eq+' → x = □',eq+' ⇒ '+a+'x = '+fmtSigned(step1)+' ⇒ x = '+fmtSigned(x),
     'Step 1: '+(k>=0?'Subtract '+k:'Add '+Math.abs(k))+' on both sides to get '+a+'x = '+fmtSigned(step1)+'. Step 2: Divide both sides by '+a+' to get x = '+fmtSigned(x)+'.',
     'Undo '+(k>=0?'+ '+k:'− '+Math.abs(k))+' first, then divide both sides by '+a+'.',
     ['Solve the 2-step equation: '+eq+'. What value of x balances both sides?',
      'Find x so that '+eq+'.'],'','',{nonWhole:true,eqA:a,eqB:k,eqC:rhs});
   }
   case 'parts':return item(diff,a+' − '+b+' = □',a+' − '+b+' = '+diff,
    'Count what stays. Check '+b+' + '+diff+' = '+a+'.','Cover the part that moves away.',
    ['Of '+a+' tiles, '+b+' go in a bag. How many stay out?', 'I move '+b+' of my '+a+' tiles. How many stay in place?'],'tiles','−');
   case 'ten':return item(diff,b+' + □ = 10',b+' + '+diff+' = 10',
    'Count the empty spaces. 10 − '+b+' = '+diff+'.','Fill a frame of ten. Count the empty spaces.',
    ['A sheet holds 10 stars. It has '+b+' now. How many more will fit?', 'I need 10 stars. I have '+b+'. How many more do I need?'],'stars');
   case 'teen':return item(sum,'10 + '+b+' = □','10 + '+b+' = '+sum,
    'Keep the ten. Count on '+b+' from 10 to reach '+sum+'.','Keep the full ten together.',
    ['One pack has 10 pens. Add '+b+' more. How many pens in all?', 'I have 10 pens. I buy '+b+' more. How many do I have now?'],'pens','+');
   case 'bridge':return item(sum,a+' + '+b+' = □',a+' + '+b+' = 10 + '+(sum-10)+' = '+sum,
    'Take '+(10-a)+' from '+b+' to fill ten. Count on '+(sum-10)+' more.','Make ten first. What is left to add?',
    ['Join '+a+' green beads and '+b+' red beads. How many beads in all?', 'A string has '+a+' beads. Add '+b+' more. How many beads now?'],'beads','+');
   case 'back':return item(diff,a+' − '+b+' = □',a+' − '+b+' = 10 − '+(10-diff)+' = '+diff,
    'Take away '+(a-10)+' to reach ten. Then take away '+(10-diff)+' more.','Subtract to ten. What is left to take away?',
    ['I have '+a+' clips. I lend '+b+'. How many clips do I keep?', 'A box has '+a+' clips. I use '+b+'. How many clips remain?'],'clips','−');
   case 'trade':return item(sum,a+' + '+b+' = □',a+' + '+b+' = '+sum,
    a%10+' + '+b+' = '+ones+'. Trade 10 ones for a ten. Keep '+ones%10+' loose.','Can you bundle ten ones?',
    ['A basket has '+a+' pears. Add '+b+'. How many pears now?', 'We pick '+a+' pears, then '+b+' more. How many pears in all?'],'pears','+');
   case 'groups':return item(prod,a+' × '+b+' = □',a+' × '+b+' = '+prod,
    'Make '+a+' rows of '+b+'. Check '+prod+' ÷ '+a+' = '+b+'.','Draw one row for each group.',
    ['Pack '+a+' bags with '+b+' rolls each. How many rolls in all?', 'Each tray holds '+b+' rolls. How many rolls fill '+a+' trays?'],'rolls','×');
   case 'share':return item(div,a+' ÷ '+b+' = □',a+' ÷ '+b+' = '+div,
    'Share into '+b+' equal sets. Check '+b+' × '+div+' = '+a+'.','Deal one to each set until none remain.',
    ['Share '+a+' stamps equally among '+b+' friends. How many per friend?', 'Place '+a+' stamps in '+b+' equal rows. How many in each row?'],'stamps','÷');
   case 'half':return item(div,'1/2 of '+a+' = □',a+' ÷ 2 = '+div,
    'Check both halves. '+div+' + '+div+' = '+a+'.','Make two equal parts. Count one.',
    ['Half of '+a+' seats are empty. How many seats are empty?', 'A room has '+a+' seats. Half are blue. How many seats are blue?'],'seats');
   case 'tenths':return item(a*10,(a/10).toFixed(1)+' = □%',a+'/10 = '+(a*10)+'/100 = '+(a*10)+'%',
    'Each tenth is ten hundredths. '+a+' × 10 = '+(a*10)+'.','How many hundredths are in each tenth?',
    [a+' of 10 equal strips are red. What percent is red?', 'A tank is '+a+'/10 full. What percent is full?'],'%');
   case 'story':return item(diff,b+' + □ = '+a,a+' − '+b+' = '+diff,
    'Start + change = end. '+b+' + '+diff+' = '+a+'.','Mark the start and the end. Find the change.',
    ['There were '+b+' cats. More arrived. Now there are '+a+'. How many arrived?', 'I saw '+b+' cats. Some joined them. I now see '+a+'. How many joined?'],'cats');
   case 'box':return item(diff,'□ + '+b+' = '+a,a+' − '+b+' = '+diff,
    'Put it back. '+diff+' + '+b+' = '+a+'.','Which number is the whole?',
    ['A bag and '+b+' loose coins make '+a+' coins. How many are in the bag?', 'I have '+a+' coins. I see '+b+'. How many coins are hidden?'],'coins');
   case 'line':return item(sum,a+' + '+b+' = □',a+' + '+b+' = '+sum,
    'First land on '+(a+1)+'. After '+b+' jumps land on '+sum+'.','Count spaces after the start.',
    ['Start on '+a+'. Jump '+b+' spaces right. Where do you land?', 'A piece starts at '+a+' and moves '+b+' spaces right. Which number is it on?'],'','+');
   case 'columns':return item(sum,a+' + '+b+' = □',a+' + '+b+' = '+sum,
    'Ones add to '+ones+'. Tens add to '+Math.floor(sum/10)+'. Read both places.','Add ones to ones and tens to tens.',
    ['Count '+a+' big bags and '+b+' small bags. How many bags in all?', 'We pack '+a+' bags, then '+b+' more. How many bags in all?'],'bags','+');
   case 'unbundle':return item(diff,a+' − '+b+' = □',a+' − '+b+' = '+diff,
    'Open one ten. '+(a%10+10)+' − '+b+' = '+diff%10+'. Keep '+Math.floor(diff/10)+(Math.floor(diff/10)===1?' ten.':' tens.'),'Exchange one ten for ten ones.',
    ['I sell '+b+' of my '+a+' plants. How many plants remain?', 'A row has '+a+' plants. Move '+b+' away. How many plants remain?'],'plants','−');
   case 'quarters':return item(div,'1/4 of '+a+' = □',a+' ÷ 4 = '+div,
    'Make four equal parts. Check 4 × '+div+' = '+a+'.','Count one of four equal groups.',
    ['A quarter of '+a+' kites are red. How many are red?', 'We sell a quarter of '+a+' kites. How many kites do we sell?'],'kites');
   case 'fraction':return item(a/4*b,b+'/4 of '+a+' = □',a+' ÷ 4 = '+a/4+'     ·     '+a/4+' × '+b+' = '+(a/4*b),
    'One quarter is '+a/4+'. Count '+b+' of those parts.','Find one quarter first.',
    [b+'/4 of '+a+' flags are striped. How many are striped?', 'We hang '+b+'/4 of '+a+' flags. How many flags do we hang?'],'flags');
   case 'factor':return item(div,b+' × □ = '+a,a+' ÷ '+b+' = '+div,
    'Put the factor back. '+b+' × '+div+' = '+a+'.','Share the product into equal rows.',
    ['There are '+a+' seats in '+b+' equal rows. How many seats per row?', b+' equal sections hold '+a+' seats in all. How many in each section?'],'seats');
   default:throw Error('Unknown skill.');
  }
 }
 // These questions elicit intermediate quantities. Derive their private
 // answers from the actual card so changes of version or numbers stay in sync.
 // Keep the spoken routine, the step prompts and the chosen representation
 // together. Preserve any teacher-authored cue or hint.
 function onLine(c){
  const {a,b,n}=c;
  const script={
   parts:['Start at the whole. Jump left by the part taken away.',
    'Start at '+a+'. Move '+b+' left to '+n+'. Check by adding '+b+' back.'],
   ten:['Count spaces from the given number to ten.',
    b===10?'Start at ten. It takes zero jumps to reach ten.':'Start at '+b+'. Count '+n+' space'+(n===1?'':'s')+' right to reach ten.'],
   teen:['Start at ten. Count on to the right.',
    'Start at ten. Jump '+b+' right to reach '+n+'.'],
   bridge:['Jump to ten. How much farther will you go?',
    'Jump '+(10-a)+' right to ten. Move '+(n-10)+' more to reach '+n+'.'],
   back:['Jump back to ten. How much farther will you go?',
    'Jump '+(a-10)+' left to ten. Move '+(10-n)+' more to reach '+n+'.'],
   line:['Start at the first number. Count each space you cross.',c.method]
  }[c.id];
  if(!script)return;
  c.baseCue??=c.cue;
  if(c.tip&&c.tip===c.cue)c.tip=script[0];
  [c.cue,c.method]=script;
 }
 function prompts({id,a,b,jumps}){
  if(chunks.allIds.includes(id))return chunks.prompts({id,a,b});
  if(wide.ids.includes(id))return wide.prompts({id,a,b});
  if(missing.ids.includes(id))return missing.prompts({id,a,b});
  if(doubles.ids.includes(id))return doubles.prompts({id,a,b});
  if(columns.ids.includes(id))return columns.prompts({id,a,b});
  if(fractions.allIds.includes(id))return fractions.prompts({id,a,b});
  const pair=(q,x,r,y)=>[{q,answer:String(x)},{q:r,answer:String(y)}];
  const ones=a%10+b%10;
  if(id==='decimalAdd'||id==='decimalSubtract'){
   const places=a>=100||b>=100?2:1,sa=fmtDec(a,places),sb=fmtDec(b,places);
   return pair('Which place is farthest to the right?',places===2?'hundredths':'tenths',
    'Estimate the whole-number part of '+sa+(id==='decimalAdd'?' + ':' − ')+sb+'.',
    id==='decimalAdd'?Math.floor(a/(places===2?100:10))+Math.floor(b/(places===2?100:10)):Math.floor((a-b)/(places===2?100:10)));
  }
  if(id==='signedOps'){
   const c=make(id,[a,b]);
   const dir=(c.signedOp==='−'?(b<0?'right':'left'):(b>0?'right':'left'));
   return pair('Where do you start on the number line?',a,'Which direction do you move (left or right)?',dir);
  }
  if(id==='ratioRate'){
   const c=make(id,[a,b]);
   return a>=b&&a%b===0&&b<=8&&a/b>=3?
    pair('How many total units are given?',b,'What is '+a+' ÷ '+b+'?',c.n):
    pair('What scale factor multiplies '+(a+1)+' to make '+((a+1)*b)+'?',b,'Multiply '+a+' by '+b+'.',c.n);
  }
  if(id==='linearEq'){
   const c=make(id,[a,b]);
   if(c.eqB)return pair('Step 1: After undoing '+(c.eqB>0?'+ '+c.eqB:'− '+Math.abs(c.eqB))+' on both sides, what does '+(c.eqA===1?'x':c.eqA+'x')+' equal?',c.eqC-c.eqB,
    c.eqA===1?'Check by substituting x back into the equation. What is x?':'Step 2: Divide both sides by '+c.eqA+'. What is x?',c.n);
   return pair('Which number multiplies x?',c.eqA,'Divide '+c.eqC+' by '+c.eqA+'. What is x?',c.n);
  }
  if(jumps){
   if(id==='parts')return pair('Where do you start?',a,'How far left will you move?',b);
   if(id==='ten')return pair('Where do you start?',b,'Where should you end?',10);
   if(id==='teen')return pair('Where do you start?',10,'How far right will you move?',b);
  }
  switch(id){
   case 'parts':return pair('How many did you start with?',a,'How many move away?',b);
   case 'ten':return pair('How many spaces are in a full frame?',10,'How many are already filled?',b);
   case 'teen':return pair('How many full tens are there?',1,'How many extra ones?',b);
   case 'bridge':return pair('How many more does '+a+' need to make ten?',10-a,'How many of the '+b+' are left to add?',a+b-10);
   case 'back':return pair('How many do you take away to reach ten?',a-10,'How many more must you take away?',b-(a-10));
   case 'trade':return pair('Add the ones. How many in all?',ones,'Trade ten ones. How many loose ones remain?',ones-10);
   case 'groups':return pair('How many in each group?',b,'How many in the first two groups?',2*b);
   case 'share':return pair('How many groups share the set?',b,'Give each group one. How many are left?',a-b);
   case 'half':return pair('How many in the whole set?',a,'To find half, how many equal groups do you need?',2);
   case 'tenths':return pair('How many tenths are shown?',a,'How many hundredths are in each tenth?',10);
   case 'story':return pair('How many at the start?',b,'How many at the end?',a);
   case 'box':return pair('What is the whole?',a,'Which part do you know?',b);
   case 'line':return pair('Where do you land after one jump?',a+1,'How many jumps are left?',b-1);
   case 'columns':return pair('How many ones in all?',ones,'How many tens in all?',Math.floor(a/10)+Math.floor(b/10));
   case 'unbundle':return pair('Open one ten. How many ones now?',10+a%10,'How many tens are still bundled?',Math.floor(a/10)-1);
   case 'quarters':return pair('How many in the whole set?',a,'To find a quarter, how many equal groups do you need?',4);
   case 'fraction':return pair('How many are in one fourth?',a/4,'How many fourths will you use?',b);
   case 'factor':return pair('What is the product?',a,'How many equal rows will you make?',b);
   default:throw Error('Choose a Studio skill for automatic steps.');
  }
 }
 return {groups:chunks,wide,missing,doubles,columns,fractions,extendedSkills,extendedIds,allSkills,catalogSkills,ranges,pool,make,prompts,onLine};
})();
if(typeof module==='object'&&module.exports)module.exports=SheetMath;
