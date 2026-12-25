function createSheets(nativeSkills,math){
 const skills=math.allSkills(nativeSkills),allCatalogSkills=math.catalogSkills?math.catalogSkills(nativeSkills):skills,stripSkills=math.fractions.ids;
 const strips=typeof module==='object'&&module.exports?require('./strip_model.js'):StripModel;
 const sections=typeof module==='object'&&module.exports?require('./worksheet_sections.js'):SheetSections;
 const writing=typeof module==='object'&&module.exports?require('./writing_space.js'):WritingSpace;
 const decisions=typeof module==='object'&&module.exports?require('./decision_steps.js'):DecisionSteps;
 const formatIds=Array.from({length:25},(_,i)=>'alloflow-math-worksheet/'+(i+1));
 const version=formatIds.at(-1),revision=s=>formatIds.indexOf(s?.version)+1;
 const digits=typeof module==='object'&&module.exports?require('./digit_rows.js'):DigitRows;
 const digitMatch=c=>(c.id==='own'||digits.skills.includes(c.id))&&!!digits.equation(c);
 const jumps=typeof module==='object'&&module.exports?require('./jump_line.js'):JumpLine;
 const valid=(ok,message='Choose a valid Studio worksheet setup.')=>{if(!ok)throw Error(message)};
 const text=(value,max)=>typeof value==='string'&&value.length<=max&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value);
 const lesson=id=>skills.find(l=>l.id===id)||allCatalogSkills.find(l=>l.id===id);
 const base=skill=>({version,source:'studio',skill,review:'',level:1,format:'both',count:4,support:'guide',seed:1,copies:1,
  title:'',directions:'',size:'standard',layout:'row',items:[]});
 function gcd(x,y){let a=Math.abs(x),b=Math.abs(y);while(b)[a,b]=[b,a%b];return a||1}
 function ownFactExtended(line,name){
  const error=message=>valid(false,name+' · '+message);
  const [expr,custom,...extra]=line.split('|').map(x=>x.trim());
  if(extra.length||custom!==undefined&&(!custom||!text(custom,86)))error('Write up to 86 characters after a single | for your story.');
  const raw=math.wide.ungroup(expr).replaceAll(/[_□]+/g,'?').replace(/[*xX](?=\s*[\d(-])/g,'×').replace(/–/g,'−');
  // 1) 1- or 2-step linear equation: ax + b = c, ax - b = c, x + b = c, ax = c
  const eqM=raw.replace(/−/g,'-').match(/^(-?\d+)?\s*([a-wyz])\s*(?:([+-])\s*(\d+))?\s*=\s*(-?\d+)$/i);
  if(eqM){
   const a=eqM[1]===undefined?1:eqM[1]==='-'?-1:Number(eqM[1]),v=eqM[2],op=eqM[3]||'',b=eqM[4]?Number(eqM[4]):0,c=Number(eqM[5]);
   if(!a)error('Coefficient cannot be zero.');
   const rhs=op==='+'?c-b:op==='-'?c+b:c;
   const x=rhs/a;
   if(!Number.isFinite(x)||Math.abs(x)>9999)error('Equation solution is out of range.');
   const ans=Number.isInteger(x)?String(x):Number(x.toFixed(4)).toString();
   const cleanEq=(a===1?'':a===-1?'−':a)+v+(op?' '+(op==='-'?'−':'+')+' '+b:'')+' = '+(c<0?'−'+Math.abs(c):c);
   return {id:'own',a,b,n:ans,q:custom||(cleanEq+' → '+v+' = □'),math:cleanEq+' → '+v+' = □',proof:cleanEq+' ⇒ '+v+' = '+ans,
    method:'Use inverse operations on both sides to isolate '+v+'.',op:'',unit:'',cue:'',custom:Boolean(custom),nonWhole:true};
  }
  // 2) Fraction arithmetic: a/b op c/d
  const frM=raw.match(/^(\d{1,2})\/(\d{1,2})\s*([+−\-×÷])\s*(\d{1,2})\/(\d{1,2})(?:\s*=\s*\?)?$/);
  if(frM){
   const [n1,d1,n2,d2]=[+frM[1],+frM[2],+frM[4],+frM[5]],op=frM[3]==='-'?'−':frM[3];
   if(!d1||!d2||(op==='÷'&&!n2))error('Denominators and divisors must be nonzero.');
   let rn,rd;
   if(op==='+'){rn=n1*d2+n2*d1;rd=d1*d2}
   else if(op==='−'){rn=n1*d2-n2*d1;rd=d1*d2}
   else if(op==='×'){rn=n1*n2;rd=d1*d2}
   else{rn=n1*d2;rd=d1*n2}
   const g=gcd(rn,rd),sn=rn/g,sd=rd/g,ans=sd===1?String(sn):sn+'/'+sd;
   const eq=n1+'/'+d1+' '+op+' '+n2+'/'+d2+' = □';
   return {id:'own',a:n1,b:d1,n:ans,q:custom||eq,math:eq,proof:n1+'/'+d1+' '+op+' '+n2+'/'+d2+' = '+ans,
    method:'Compute with exact fractions and simplify to '+ans+'.',op:'',unit:'',cue:'',custom:Boolean(custom),nonWhole:true};
  }
  // 3) Signed integers, decimals, and division with remainders
  const numM=raw.replace(/−/g,'-').replace(/\//g,'÷').match(/^(-?\d+(?:\.\d{1,3})?)\s*([+\-×÷])\s*\(?(-?\d+(?:\.\d{1,3})?)\)?(?:\s*=\s*\?)?$/);
  if(numM){
   const a=Number(numM[1]),b=Number(numM[3]),op=numM[2]==='-'?'−':numM[2];
   if(op==='÷'&&b===0)error('Division needs a nonzero divisor.');
   const fmt=v=>v<0?'−'+Math.abs(v):String(v);
   if(op==='÷'&&Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>0&&a%b!==0){
    const q=Math.floor(a/b),r=a%b,ans=q+' R '+r,eq=a+' ÷ '+b+' = □';
    return {id:'own',a,b,n:ans,q:custom||eq,math:eq,proof:a+' ÷ '+b+' = '+ans,
     method:'Check · '+b+' × '+q+' + '+r+' = '+a,op:'',unit:'',cue:'',custom:Boolean(custom),nonWhole:true};
   }
   const rawRes={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
   if(!Number.isFinite(rawRes)||Math.abs(rawRes)>999999)error('Result out of range.');
   const rounded=Math.round(rawRes*10000)/10000;
   const ans=Number.isInteger(rounded)?String(rounded):String(rounded);
   const sb=b<0?'('+fmt(b)+')':fmt(b),eq=fmt(a)+' '+op+' '+sb+' = □';
   return {id:'own',a,b,n:ans,q:custom||eq,math:eq,proof:fmt(a)+' '+op+' '+sb+' = '+fmt(rounded),
    method:'Check with the inverse operation.',op:'',unit:'',cue:'',custom:Boolean(custom),nonWhole:!Number.isInteger(rounded)||rounded<0};
  }
  return ownFact(line,name);
 }
 function ownFact(line,name,opts){
  if(opts&&opts.extended)return ownFactExtended(line,name);
  const error=message=>valid(false,name+' · '+message);
  const [expr,custom,...extra]=line.split('|').map(x=>x.trim());
  if(extra.length||custom!==undefined&&(!custom||!text(custom,86)))error('Write up to 86 characters after a single | for your story.');
  const raw=math.wide.ungroup(expr).replaceAll(/[_□]+/g,'?').replace(/[*xX]/g,'×').replace(/[-–]/g,'−').replace(/\//g,'÷');
  const m=raw.match(/^(\d{1,4}|\?)\s*([+−×÷])\s*(\d{1,4}|\?)(?:\s*=\s*(\d{1,4}|\?))?$/);
  if(!m)error('Use two whole numbers and +, −, × or ÷. Try 8 + 5 or ? + 5 = 13.');
  const op=m[2],parts=[m[1],m[3],m[4]??'?'],index=parts.indexOf('?');
  if(parts.filter(v=>v==='?').length>1)error('Use one unknown. Add a total after = for a missing part.');
  let [a,b,n]=parts.map(Number);
  if(index===0)a={'+':n-b,'−':n+b,'×':n/b,'÷':n*b}[op];
  if(index===1)b={'+':n-a,'−':a-n,'×':n/a,'÷':a/n}[op];
  if(op==='÷'&&b===0)error('Division needs a nonzero divisor.');
  const result={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
  if(index===2)n=result;
  if(![a,b,n].every(v=>Number.isInteger(v)&&v>=0&&v<=9999))error('Use whole numbers from 0 to 9999, an exact quotient and one possible answer.');
  if(result!==n)error('That equation does not balance. Check the numbers or leave off the answer.');
  const show=parts.map((_,i)=>i===(index<0?2:index)?'□':[a,b,n][i]);
  const eq=show[0]+' '+op+' '+show[1]+' = '+show[2];
  const proof=a+' '+op+' '+b+' = '+n;
  const test={'+':n+' − '+b+' = '+a,'−':n+' + '+b+' = '+a,'×':b?n+' ÷ '+b+' = '+a:a?n+' ÷ '+a+' = '+b:'Zero groups give zero.','÷':n+' × '+b+' = '+a}[op];
  return {id:'own',a,b,n:index===0?a:index===1?b:n,q:custom||eq,math:eq,proof,method:'Check · '+test,
   op:!custom&&index!==0&&index!==1?op:'',unit:'',cue:'',custom:Boolean(custom)};
 }
 function parseOwn(s){
  valid(typeof s.lines==='string'&&s.lines.length<=3400&&text(s.example,120),'Use up to 24 problems and a short optional example.');
  const cards=s.lines.split(/\r?\n/).flatMap((line,i)=>line.trim()?[ownFact(line.trim(),'Line '+(i+1))]:[]);
  valid(cards.length>=1&&cards.length<=24,'Enter 1 to 24 problems, one per line.');
  const model=s.example.trim()?ownFact(s.example.trim(),'Example'):null;
  valid(!model||!cards.some(c=>c.proof===model.proof||c.q===model.q),'Use a different worked example. It should not give away a practice problem.');
  return {cards,model};
 }
 // Deterministic sets let a teacher change spacing or fade help while keeping
 // exactly the same numbers. Only explicit new sets or edits change the facts.
 function order(pool,seed){
  const result=pool.slice();
  let x=seed>>>0;
  for(let i=result.length-1;i>0;i--){
   x=(Math.imul(1664525,x)+1013904223)>>>0;
   const j=Math.floor(x/4294967296*(i+1));
   [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
 }
 const defaultId=(s,i)=>s.review&&i%3===1?s.review:s.skill;
 const itemId=(s,i)=>s.items?.[i]?.[4]?.id||defaultId(s,i);
 const story=(s,i)=>s.format==='stories'||s.format==='both'&&(i===s.count-1||i%3===1&&i<s.count-2)&&s.count>1;
 function schema(s){
  valid(revision(s)>0&&['own','studio'].includes(s.source)&&text(s.title,42)&&text(s.directions,88));
  valid(['standard','large'].includes(s.size)&&['row','stack'].includes(s.layout));
  if(s.source==='own')return;
  valid(lesson(s.skill)&&(s.review===''||lesson(s.review)&&s.skill!==s.review));
  valid(Number.isInteger(s.count)&&s.count>0&&s.count<=24&&(!s.review||s.count>1),'Use 2 to 24 problems with a review skill, or 1 to 24 with one skill.');
  valid([0,1].includes(s.level)&&['math','stories','both','tiles'].includes(s.format)&&['tools','guide','model','plain'].includes(s.support));
  valid(Number.isInteger(s.seed)&&s.seed>=1&&s.seed<=999999);
  valid(Number.isInteger(s.copies)&&s.copies>=1&&s.copies<=6);
 }
 const pools=new Map();
 function pool(id,level){
  valid(lesson(id)&&[0,1].includes(level));
  const key=id+level;
  if(!pools.has(key))pools.set(key,math.pool(id,level));
  return pools.get(key);
 }
 function example(s){
  if(s.starter)return ownFact(s.starter,'Example');
  if(s.modelPair)return math.make(s.skill,s.modelPair);
  const list=pool(s.skill,s.level);
  return math.make(s.skill,list[Math.floor(list.length*0.4)]);
 }
 // Reserve both directions of a worked fact when the task explicitly
 // asks for an inverse operation or a matched pair.
 const partition=id=>math.groups.ids.includes(id);
 const wide=id=>math.wide.ids.includes(id);
 const related=id=>partition(id)||wide(id)||math.missing.ids.includes(id)||math.doubles.ids.includes(id);
 function available(s,id,level,bounds){
  if(bounds||partition(id)||partition(s.skill)||wide(id)||wide(s.skill)||examples.has(s)||math.missing.ids.includes(id)||math.missing.ids.includes(s.skill))return lessons.options(s,id,level,bounds);
  const model=example(s),list=pool(id,level);
  if(s.support==='plain'&&related(id))return list;
  if(s.support!=='plain'&&(related(model.id)||related(id)))
   return list.filter(pair=>!examples.conflict(math.make(id,pair),model));
  if(s.starter)return list.filter(pair=>{
   const card=math.make(id,pair);
   return card.proof!==model.proof&&card.math!==model.math;
  });
  return s.skill===id?list.filter(pair=>pair[0]!==model.a||pair[1]!==model.b):list;
 }
 // A numeric choice set belongs to the question. Moving a row or changing
 // supports never shuffles its labels. Fresh numbers regenerate the options.
 function numericChoices(c,count){
  if(!count||c.written)return c;
  let seed=2166136261;
  for(const ch of c.id+'|'+c.math+'|'+c.q)seed=Math.imul(seed^ch.codePointAt(0),16777619);
  if(c.rank){
   const signs=math.fractions.signs;
   const omit=signs.filter(sign=>sign!==c.n)[seed&1];
   const options=count===2?signs.filter(sign=>sign!==omit):signs.slice();
   return {...c,options,correct:[options.indexOf(c.n)],multiple:false};
  }
  // Support non-whole-number extended skills (decimals, signed integers, fractions, mixed numbers, remainders)
  if(c.nonWhole||typeof c.n==='string'||c.n<0){
   const correct=String(c.n);
   const alts=[];
   const remM=correct.match(/^(\d+)\s+R\s+(\d+)$/);
   if(remM){
    const q=+remM[1],r=+remM[2];
    alts.push((q+1)+' R '+r,Math.max(0,q-1)+' R '+r,q+' R '+(r+1),q+' R '+Math.max(0,r-1));
   }else if(/^-?\d+(?:\.\d+)?$/.test(correct)){
    const v=Number(correct),dec=correct.includes('.')?correct.split('.')[1].length:0,step=dec===2?0.1:dec===1?0.1:1;
    const fmt=x=>dec?x.toFixed(dec).replace(/(\.\d*[1-9])0+$/,'$1').replace(/\.0+$/,''):String(Math.round(x));
    for(const d of [step,-step,1,-1,2,-2,-2*v])if(fmt(v+d)!==correct)alts.push(fmt(v+d));
   }else if(/^\d+\s+\d+\/\d+$/.test(correct)){
    const [w,fr]=correct.split(' '),[nu,de]=fr.split('/').map(Number);
    alts.push((+w+1)+' '+nu+'/'+de,w+' '+((nu%de)+1)+'/'+de,w+' '+Math.max(1,nu-1)+'/'+de,(+w*de+nu)+'/'+de);
   }else if(/^\d+\/\d+$/.test(correct)){
    const [nu,de]=correct.split('/').map(Number);
    alts.push((nu+1)+'/'+de,Math.max(1,nu-1)+'/'+de,nu+'/'+(de+1),(nu+1)+'/'+(de+1));
   }
   const uniq=[...new Set(order(alts.filter(x=>x&&x!==correct),seed))];
   if(uniq.length<count-1)return c;
   const opts=order([correct,...uniq.slice(0,count-1)],seed^0x45d9f3b);
   return {...c,options:opts,multiple:false,correct:[opts.indexOf(correct)]};
  }
  const n=c.n,percent=c.id==='tenths',step=percent?10:1;
  const max=wide(c.id)?(c.a<1000?999:9999):percent?100:['ten','back','line','parts'].includes(c.id)?10:
   math.missing.ids.includes(c.id)?(c.id==='startDivide'?100:c.id==='missingGroups'?10:30):
   math.doubles.ids.includes(c.id)?20:['bridge','teen'].includes(c.id)?19:placeSkills.includes(c.id)?99:9999;
  const near=[step,-step,2*step,-2*step];
  if(wide(c.id))near.push(10,-10,100,-100,...(c.a>=1000?[1000,-1000]:[]));
  if(placeSkills.includes(c.id))near.push(10,-10);
  if(partition(c.id)){
   const split=math.groups.split(c);
   if(math.groups.divide(c.id))near.push(10,-10,split.left+split.right-n,split.left*10-n);
   else near.push(split.left-n,split.right-n,split.rows,-split.rows);
  }
  if(c.id==='groups')near.push(c.a,-c.a,c.b,-c.b);
  if(['half','quarters','fraction'].includes(c.id))near.push(c.a-n,n);
  const pool=[...new Set([...order(near,seed),3*step,-3*step].map(x=>n+x))].filter(x=>x>=0&&x<=max&&x!==n);
  const numbers=order([n,...pool.slice(0,count-1)],seed^0x45d9f3b);
  valid(numbers.length===count);
  return {...c,options:numbers.map(x=>String(x)+(c.unit==='%'?'%':'')),multiple:false,correct:[numbers.indexOf(n)]};
 }
 const choiceFactory=typeof module==='object'&&module.exports?require('./number_choices.js'):createNumberChoices;
 const choices=choiceFactory(numericChoices,valid);
 // Take group sizes only from the givens. In multiplication the total is
 // unknown, so there is no bank of counters that could reveal the product.
 const placeSkills=['trade','unbundle','columns',...math.columns.ids];
 const blockSkills=[...placeSkills,'teen','bridge','back'];
 const wideBlockMatch=c=>wide(c.id)&&c.a>=100&&c.a<=9999;
 const jumpSkills=['line','parts','ten','teen','bridge','back'];
 const jumpMatch=c=>jumpSkills.includes(c.id)||c.id==='signedOps'||c.id==='own'&&!c.custom&&['+','−'].includes(c.op)&&c.a<=20&&c.n<=20;
 const jumpStart=c=>c.id==='signedOps'?{min:-10,max:10,by:1,start:c.a}:{min:0,max:['line','parts','ten'].includes(c.id)?10:20,by:1,start:c.id==='ten'?c.b:c.a};
 // A pasted equation may have a missing first number. Only infer the start
 // when the result is the blank, even if a story replaces the notation.
 const blockMatch=c=>blockSkills.includes(c.id)||c.id==='own'&&/^\d+ [−+] \d+ = □$/.test(c.math)&&
  c.a<=99&&c.b<=99&&c.n<=99;
 const counterSkills=['groups','share','factor','half','quarters','fraction'];
 function counterInfo({id,a,b},meta){
  if(!counterSkills.includes(id))return {count:meta.counterGroups,stock:meta.counterStock??null};
  const count=id==='groups'?a:id==='half'?2:['quarters','fraction'].includes(id)?4:b;
  return {count,stock:id==='groups'?null:a};
 }
 function presentation(raw){
  const {columns='auto',space='blank',nameLine=true,font='sans'}=raw;
  valid(['auto','single'].includes(columns)&&(['blank','ruled','grid'].includes(space)||revision(raw)>=15&&space==='open')&&
   typeof nameLine==='boolean'&&['sans','serif','mono'].includes(font));
  const result={columns,space,nameLine,font};
  if(raw.workRows!==undefined){
   valid(revision(raw)>=15&&writing.sizes.includes(raw.workRows),'Choose 2, 4, 6 or 8 rows for writing.');
   if(raw.workRows!==2&&space!=='blank')result.workRows=raw.workRows;
  }
  for(const [key,min] of [['stripMode',10],['jumpMode',9],['digitMode',22],['blockMode',7],['counterMode',6],['promptMode',5]]){
   if(raw[key]===undefined)continue;
   valid(revision(raw)>=min&&(['off','first','together','all'].includes(raw[key])||(key==='stripMode'||key==='digitMode'&&revision(raw)>=24)&&raw[key]==='never'));
   if(raw[key]!=='off')result[key]=raw[key];
  }
  if(raw.choiceCount!==undefined){
   valid([0,2,3,4].includes(raw.choiceCount));
   if(raw.choiceCount)result.choiceCount=raw.choiceCount;
  }
  if(raw.digital!==undefined){
   const {single,contrast,work,aids='same',bySection=false,pad=false}=raw.digital||{};
   const {textSize='auto',dark=false,spaced=false,words=false}=raw.digital||{};
   valid(revision(raw)>=23||['textSize','dark','spaced','words'].every(k=>raw.digital?.[k]===undefined));
   valid(['auto','normal','large','xl'].includes(textSize)&&[dark,spaced,words].every(v=>typeof v==='boolean')&&!(dark&&contrast),
    'Choose one color setting and a digital text size.');
   valid((raw.digital?.pad===undefined||revision(raw)>=18)&&typeof pad==='boolean');
   valid((raw.digital?.bySection===undefined||revision(raw)>=12)&&typeof bySection==='boolean'&&!(bySection&&single));
   valid(typeof single==='boolean'&&typeof contrast==='boolean'&&['optional','open','off'].includes(work)&&['same','ask','fade'].includes(aids));
   if(textSize!=='auto'||dark||spaced||words||pad||single||bySection||contrast||work!=='optional'||aids!=='same')result.digital={single,contrast,work};
   if(textSize!=='auto')result.digital.textSize=textSize;
   if(dark)result.digital.dark=true;
   if(spaced)result.digital.spaced=true;
   if(words)result.digital.words=true;
   if(pad)result.digital.pad=true;
   if(bySection)result.digital.bySection=true;
   if(aids!=='same')result.digital.aids=aids;
  }
  return result;
 }
 // Each edited row carries its own skill and range. Its position can change
 // without changing the problem. Fixed teacher questions never get rerolled.
 function descriptor(s,i){
  return s.items[i][4]||{id:defaultId(s,i),level:s.level,mat:'auto',tip:''};
 }
 function normalize(s,token,i,old){
  valid(Array.isArray(token)&&(token.length===4||!old&&token.length===5));
  const [a,b,style,hold,meta]=token;
  if(token.length===4){
   valid(available(s,defaultId(s,i),s.level).some(([x,y])=>x===a&&y===b)&&typeof hold==='boolean'&&(s.format==='tiles'?[3]:story(s,i)?[1,2]:[0]).includes(style));
   return [a,b,style,hold];
  }
  valid(meta&&typeof hold==='boolean'&&text(meta.tip,58)&&
   ['auto','none','skill','pairs','ten','bridge','line','columns','box','half','quarters','tenths','counters','blocks','jumps','strips','digits'].includes(meta.mat));
  const {id,tip,mat}=meta,info={id,tip,mat};
  if(mat==='digits')valid(digits.skills.includes(id)||id==='own','Use place-value columns for addition or subtraction.');
  else valid(meta.digits===undefined);
  if(meta.room!==undefined)info.room=writing.normalize(meta.room);
  if(meta.bounds!==undefined){
   valid(lesson(id));
   info.bounds=lessons.normalize(id,meta.level,meta.bounds);
  }
  if(mat==='strips'){
   if(['own','written'].includes(id))info.strips=strips.config(meta.strips);
   else valid((stripSkills.includes(id)||id==='equivalentScale')&&meta.strips===undefined,'Choose a strip skill or write a custom question.');
  }else valid(meta.strips===undefined);
  if(mat==='jumps'){
   if(['own','written'].includes(id))info.jumps=jumps.config(meta.jumps);
   else valid((jumpSkills.includes(id)||id==='signedOps')&&meta.jumps===undefined,'Choose a number-line skill or write your own problem.');
  }else valid(meta.jumps===undefined);
  if(mat==='blocks'){
   valid(blockSkills.includes(id)||wide(id)||['own','written'].includes(id),'Choose a place value skill or write your own problem for blocks.');
   if(meta.blockStart!==undefined){
    valid(['own','written'].includes(id)&&Number.isInteger(meta.blockStart)&&meta.blockStart>=0&&meta.blockStart<=99,
     'Choose a starting number from 0 to 99.');
    info.blockStart=meta.blockStart;
   }
  }else valid(meta.blockStart===undefined);
  if(mat==='counters'&&['own','written'].includes(id)){
   const {counterGroups:count,counterStock:stock}=meta;
   valid(Number.isInteger(count)&&count>=2&&count<=10,'Choose 2 to 10 counter groups.');
   info.counterGroups=count;
   if(stock!==undefined){
    valid(Number.isInteger(stock)&&stock>=1&&stock<=20*count,'Use 1 to '+20*count+' counters, or leave the total blank.');
    info.counterStock=stock;
   }
  }else{
   valid(meta.counterGroups===undefined&&meta.counterStock===undefined);
   valid(mat!=='counters'||counterSkills.includes(id),'Choose a grouping skill or write your own problem to use counters.');
  }
  if(meta.prompts!==undefined){
   if(Array.isArray(meta.prompts)){
    valid(hold&&meta.prompts.length>=1&&meta.prompts.length<=2,'Keep the numbers when writing your own steps.');
    info.prompts=meta.prompts.map(p=>decisions.custom(p,text,valid));
   }else{
    valid(meta.prompts==='off'||['skill','decision'].includes(meta.prompts)&&lesson(id));
    info.prompts=meta.prompts;
   }
  }
  if(meta.step!==undefined){
   valid(['together','turn','review','exit'].includes(meta.step));
   info.step=meta.step;
  }
  if(meta.choiceCount!==undefined){
   valid(s.version===version&&id!=='written'&&[0,2,3,4].includes(meta.choiceCount));
   info.choiceCount=meta.choiceCount;
  }
  if(meta.picks!==undefined)valid(hold&&id!=='written','Hand-picked choices need fixed numbers.');
  if(meta.demo!==undefined)info.demo=examples.normalize(meta.demo);
  if(meta.section!==undefined){
   const part=meta.section;
   valid(text(part?.title,42)&&part.title.trim()&&text(part.directions,88),
    'Use a section heading up to 42 characters and directions up to 88.');
   info.section={title:part.title.trim(),directions:part.directions.trim()};
  }
  if(meta.pageBefore!==undefined){
   valid(typeof meta.pageBefore==='boolean');
   if(meta.pageBefore)info.pageBefore=true;
  }
  if(meta.hideHelp!==undefined){
   valid(typeof meta.hideHelp==='boolean');
   if(meta.hideHelp)info.hideHelp=true;
  }
  if(meta.authored===true)info.authored=true;
  if(lesson(id)){
   const list=wide(id)?null:s.support==='plain'?pool(id,meta.level):available(s,id,meta.level);
   valid([0,1,2,3].includes(style)&&
    (wide(id)?[0,1].includes(meta.level)&&math.wide.valid(id,[a,b],meta.level):list.some(([x,y])=>x===a&&y===b)),'Choose numbers for this skill that differ from the example.');
   if(mat==='digits')info.digits=digits.settings(math.make(id,[a,b]),meta.digits);
   if(meta.picks!==undefined)info.picks=choices.validate(math.make(id,[a,b]),meta.picks,info.choiceCount);
   if(info.bounds){
    valid(lessons.inside(id,[a,b],info.bounds),'Choose numbers within this problem’s limits.');
    if(s.support!=='plain')valid(lessons.identity(math.make(id,[a,b]))!==lessons.identity(example(s)),
     'Choose numbers that differ from the worked example, even in reverse order.');
   }
   return [a,b,style,hold,{...info,level:meta.level}];
  }
  valid(hold&&a===0&&b===0&&style===0&&mat!=='skill');
  if(meta.reading!==undefined){
   valid(text(meta.reading,180),'Use up to 180 characters for the spoken question.');
   if(meta.reading.trim())info.reading=meta.reading.trim();
  }
  if(id==='own'){
   valid(text(meta.line,150)&&text(meta.unit,20));
   const fact=ownFact(meta.line,'Problem '+(i+1));
   if(mat==='digits')info.digits=digits.settings(fact,meta.digits);
   if(meta.picks!==undefined)info.picks=choices.validate(fact,meta.picks,info.choiceCount);
   return [0,0,0,true,{...info,line:meta.line,unit:meta.unit}];
  }
  valid(id==='written'&&text(meta.question,110)&&meta.question.trim()&&text(meta.reason,96),'Write a question for the student.');
  info.question=meta.question.trim();info.reason=meta.reason.trim();
  if(meta.options!==undefined){
   valid(Array.isArray(meta.options)&&meta.options.length>=2&&meta.options.length<=4&&
    meta.options.every(x=>text(x,36)&&x.trim()),'Fill in each answer choice.');
   info.options=meta.options.map(x=>x.trim());
   const labels=info.options.map(x=>x.normalize('NFKC').toLowerCase().replace(/\s+/g,' '));
   valid(new Set(labels).size===labels.length,'Give each choice different wording.');
   const {correct,multiple}=meta;
   valid(typeof multiple==='boolean'&&Array.isArray(correct)&&correct.length>0&&(multiple||correct.length===1)&&
    correct.every((x,j)=>Number.isInteger(x)&&x>=0&&x<info.options.length&&(!j||correct[j-1]<x)),
    'Mark the correct choice or choices for your teacher key.');
   info.correct=correct.slice();info.multiple=multiple;
  }else{
   valid(text(meta.answer,36)&&meta.answer.trim(),'Write a question and the answer for your key.');
   info.answer=meta.answer.trim();
  }
  return [0,0,0,true,info];
 }
 function readCard(s,i){
  const m=descriptor(s,i),t=s.items[i];
  let c;
  if(m.id==='own')c={...ownFact(m.line,'Problem '+(i+1)),unit:m.unit};
  else if(m.id==='written')c={id:m.id,n:m.answer,q:m.question,math:'',proof:'',method:m.reason,
   op:'',unit:'',cue:'',written:true};
  else c=math.make(m.id,t,t[2]);
  if(m.options){
   c.options=m.options;c.correct=m.correct;c.multiple=m.multiple;
   c.n=m.correct.map(j=>'ABCD'[j]+' · '+m.options[j]).join(' / ');
  }
  if(m.reading)c.reading=m.reading;
  if(m.step)c.step=m.step;
  if(m.room)c.room=m.room;
  if(m.section)c.section=m.section;
  if(m.pageBefore)c.pageBefore=true;
  if(m.demo)c.demo=examples.materialize(m.demo);
  return {...c,mat:m.mat,tip:m.tip};
 }
 function restore(raw){
  schema(raw);
  const rev=revision(raw),old=rev===1;
  const uses=condition=>Array.isArray(raw.items)&&raw.items.some(t=>condition(t?.[4]||{}));
  const missing=id=>math.missing.ids.includes(id),paired=id=>math.doubles.ids.includes(id);
  valid(rev>=25||!partition(raw.skill)&&!partition(raw.review)&&!uses(m=>partition(m.id)||partition(m.demo?.id)));
  valid(rev>=24||!wide(raw.skill)&&!wide(raw.review)&&!uses(m=>wide(m.id)||wide(m.demo?.id)));
  valid(rev>=22||!uses(m=>m.mat==='digits'||m.digits!==undefined)&&raw.digitMode===undefined);
  valid(rev>=21||!uses(m=>m.picks!==undefined));
  valid(rev>=20||!missing(raw.skill)&&!missing(raw.review)&&!uses(m=>missing(m.id)||missing(m.demo?.id)));
  valid(rev>=19||!paired(raw.skill)&&!paired(raw.review)&&!uses(m=>m.mat==='pairs'||paired(m.id)||paired(m.demo?.id)));
  const twoDigit=id=>math.columns.ids.includes(id);
  valid(rev>=17||!uses(m=>m.demo?.compare!==undefined)&&raw.format!=='tiles'&&!(Array.isArray(raw.items)&&raw.items.some(t=>t?.[2]===3||t?.[4]?.demo?.style===3)));
  valid(rev>=16||!uses(m=>m.prompts==='decision'||Array.isArray(m.prompts)&&m.prompts.some(p=>p?.options!==undefined)));
  valid(rev>=15||!uses(m=>m.room!==undefined));
  valid(rev>=14||!twoDigit(raw.skill)&&!twoDigit(raw.review)&&!uses(m=>twoDigit(m.id)||twoDigit(m.demo?.id)));
  valid(rev>=13||!uses(m=>m.demo!==undefined));
  valid(rev>=12||!uses(m=>m.section!==undefined||m.pageBefore!==undefined));
  valid(rev>=11||!uses(m=>m.hideHelp!==undefined));
  valid(rev>=10||!stripSkills.includes(raw.skill)&&!stripSkills.includes(raw.review)&&
   !uses(m=>stripSkills.includes(m.id)||m.mat==='strips'||m.strips!==undefined));
  valid(rev>=9||!uses(m=>m.mat==='jumps'||m.jumps!==undefined));
  valid(rev>=8||raw.modelPair===undefined&&!uses(m=>m.bounds!==undefined||['exit','review'].includes(m.step)));
  valid(rev>=7||!uses(m=>m.mat==='blocks'||m.blockStart!==undefined));
  valid(rev>=6||!uses(m=>m.mat==='counters'||m.counterGroups!==undefined||m.counterStock!==undefined));
  valid(rev>=5||!uses(m=>m.prompts!==undefined));
  valid(rev>=4||!uses(m=>m.step!==undefined));
  valid(rev>=3||!Object.hasOwn(raw,'choiceCount')&&!uses(m=>m.options!==undefined||m.choiceCount!==undefined));
  valid(!old||!['columns','space','nameLine','font','starter','digital'].some(k=>Object.hasOwn(raw,k)));
  const common={version,source:raw.source,title:raw.title,directions:raw.directions,size:raw.size,layout:raw.layout,...presentation(raw)};
  if(raw.source==='own'){
   valid(raw.modelPair===undefined);
   parseOwn(raw);return {...common,lines:raw.lines,example:raw.example};
  }
  const s={...common,skill:raw.skill,review:raw.review,level:raw.level,format:raw.format,count:raw.count,support:raw.support,seed:raw.seed,copies:raw.copies};
  // Keep the original version numbers and matching codes when reopening
  // a setup that already had several versions before ordering changed.
  valid(raw.preserveVersions===undefined||rev>=14&&raw.preserveVersions===true);
  if(s.copies>1&&raw.preserveVersions)s.preserveVersions=true;
  if(raw.modelPair!==undefined){
   const pair=raw.modelPair;
   valid(!raw.starter&&Array.isArray(pair)&&pair.length===2&&
    (wide(s.skill)?math.wide.valid(s.skill,pair,s.level):pool(s.skill,s.level).some(([a,b])=>a===pair[0]&&b===pair[1])),
    'Choose a worked example in the current skill and range.');
   s.modelPair=pair.slice();
  }
  if(raw.starter!==undefined){
   valid(text(raw.starter,120));
   if(raw.starter.trim()){s.starter=raw.starter.trim();example(s)}
  }
  valid(Array.isArray(raw.items)&&raw.items.length===s.count);
  s.items=raw.items.map((token,i)=>{
   const row=normalize(s,token,i,old),demo=row[4]?.demo;
   // Earlier authored examples with these numbers had no illustration.
   // Keep their rendering and the matching code of existing student files.
   if(rev<14&&demo?.id==='own'&&demo.picture&&twoDigit(examples.materialize(demo).pictureId))demo.picture=false;
   return row;
  });
  if(s.support!=='plain'&&(s.starter||s.modelPair||related(s.skill)||s.items.some(t=>related(t[4]?.id)||t[4]?.id==='own'))){
   const m=example(s);
   valid(!s.items.some((_,i)=>{const c=readCard(s,i);return (related(c.id)||related(m.id))&&examples.conflict(c,m)||c.proof===m.proof||c.q===m.q||c.math===m.math}),
    'Choose a different example so the model does not reveal a practice answer.');
  }
  examples.ensure(s);
  if(rev<14&&s.copies>1&&orderingWouldChange(s))s.preserveVersions=true;
  return s;
 }
 const match=(x,y)=>x&&y&&x[0]===y[0]&&x[1]===y[1];
 function generate(s,action='start',index=-1,history=[]){
  schema(s);valid(s.source==='studio');
  const swap=action==='swap',fresh=action==='fresh';
  valid(swap||fresh||action==='start');
  if(swap||fresh)s=restore(s);
  if(swap)valid(Number.isInteger(index)&&s.items[index]&&!s.items[index][3],'Release this problem before changing it.');
  if((swap||fresh)&&(lessons.planned(s)||examples.has(s)))return lessons.reroll(s,swap?index:-1,history);
  const seed=fresh?s.seed%999999+1:s.seed;
  if(action==='start')s={...s,items:[]};
  const model=example(s);
  const amounts=Array.from({length:s.count},(_,i)=>itemId(s,i)).some(id=>partition(id)||wide(id)||math.missing.ids.includes(id));
  const items=Array.from({length:s.count},(_,i)=>swap&&i!==index||fresh&&s.items[i][3]?s.items[i]:null);
  for(let i=0;i<s.count;i++){
   if(items[i])continue;
   const id=itemId(s,i),old=action==='start'?null:s.items[i];
   const others=items.filter((x,j)=>x&&itemId(s,j)===id);
   const meta=old?.[4];
   const candidates=order(available(s,id,meta?.level??s.level),seed*43+i*6151);
   if(swap)candidates.push(...candidates.splice(0,candidates.findIndex(x=>match(x,old))+1));
   const previous=history.map(set=>set.items[i]);
   const previousAnswers=new Set(previous.map(pair=>math.make(id,pair).n));
   const answers=new Set(others.map(pair=>math.make(id,pair).n));
   const related=new Set(),signCount=new Map();
   if(stripSkills.includes(id)){
    const remember=(skill,pair)=>{
     related.add(math.fractions.family(skill,pair));
     if(skill==='compareHalf'){
      const sign=math.make(skill,pair).n;
      signCount.set(sign,(signCount.get(sign)||0)+1);
     }
    };
    if(s.support!=='plain'&&model.stripTask)remember(model.id,[model.a,model.b]);
    items.forEach((pair,j)=>{if(pair&&stripSkills.includes(itemId(s,j)))remember(itemId(s,j),pair)});
   }
   const paired=math.doubles.ids.includes(id);
   // Each sum identifies exactly one double or near double. Keep turns
   // like 6 + 5 and 5 + 6 together when budgeting repeats across this sheet.
   const frequency=new Map();
   if(paired)for(const [a,b] of others)frequency.set(a+b,(frequency.get(a+b)||0)+1);
   // The two numbers in 12 − □ = 7 and 12 − □ = 5 form one family.
   // Use different ones while a fresh fact still fits the requested range.
   if(amounts)items.forEach((entry,j)=>{
    if(!entry)return;
    const key=lessons.family(readCard({...s,items},j));
    frequency.set(key,(frequency.get(key)||0)+1);
   });
   if(id===s.skill&&(!paired||s.support!=='plain'))answers.add(model.n);
   let best=Infinity,pair;
   for(const xy of candidates){
    if(match(old,xy)&&(!paired||swap))continue;
    const card=math.make(id,xy),n=card.n;
    const balance=paired?200*(frequency.get(n)||0)+44*Number(match(old,xy))+16*Number(old&&n===old[0]+old[1]):0;
    const familyCost=amounts?150*(frequency.get(lessons.family(card))||0):0;
    const repeats=balance+familyCost+(amounts?2000:8)*others.filter(token=>match(token,xy)).length+4*previous.filter(token=>match(token,xy)).length+
     2*Number(previousAnswers.has(n))+Number(answers.has(n))+
     3*Number(stripSkills.includes(id)&&related.has(math.fractions.family(id,xy)))+
     Math.min(2,signCount.get(n)||0);
    if(repeats<best){best=repeats;pair=xy}
    if(!best)break;
   }
   valid(pair,'There is no other fact in this range. Choose a new range or release another problem.');
   const storyIndex=items.slice(0,i).filter(t=>t&&t[2]).length;
   items[i]=meta?[...pair,old[2],false,meta]:[...pair,s.format==='tiles'?3:story(s,i)?1+(storyIndex+seed)%2:0,false];
  }
  return restore({...s,items,seed});
 }
 function plan(raw){
  const s=restore(raw),own=s.source==='own';
  const {model,cards:sourceCards}=own?parseOwn(s):{
   model:s.support==='plain'||s.items[0]?.[4]?.demo?null:example(s),
   cards:s.items.map((_,i)=>readCard(s,i))
  };
  const first=sourceCards.findIndex(c=>lesson(c.id));
  const apply=(mode,c,i,first)=>mode==='all'||mode==='first'&&i===first||mode==='together'&&c.step==='together';
  const automatic=c=>!c.mat||c.mat==='auto';
  const firstStrip=sourceCards.findIndex(c=>automatic(c)&&c.stripTask);
  const autoDigits=c=>automatic(c)&&digitMatch(c);
  const firstDigits=sourceCards.findIndex(autoDigits);
  const wideGrid=(c,i)=>wide(c.id)&&(c.mat==='skill'||automatic(c)&&!s.digitMode&&(s.support==='tools'||s.support==='guide'&&i===0));
  const useDigits=(c,i)=>c.mat==='digits'||wideGrid(c,i)||autoDigits(c)&&apply(s.digitMode,c,i,firstDigits);
  const autoJump=(c,i)=>automatic(c)&&!useDigits(c,i)&&jumpMatch(c);
  const firstJump=sourceCards.findIndex(autoJump);
  const useJump=(c,i)=>c.mat==='jumps'||(c.id==='signedOps'&&automatic(c)&&(s.support==='tools'||s.support==='guide'&&i===0))||autoJump(c,i)&&apply(s.jumpMode,c,i,firstJump);
  const autoBlocks=(c,i)=>automatic(c)&&!useDigits(c,i)&&blockMatch(c)&&!useJump(c,i);
  const firstBlocks=sourceCards.findIndex(autoBlocks);
  const autoCounter=c=>automatic(c)&&counterSkills.includes(c.id);
  const firstCounter=sourceCards.findIndex(autoCounter);
  const cards=sourceCards.map((c,i)=>{
   const m=own?{}:descriptor(s,i);
   if(c.stripTask){
    const active=c.mat==='strips'||c.mat==='skill'||automatic(c)&&
     (s.stripMode?apply(s.stripMode,c,i,firstStrip):s.support==='tools'||s.support==='guide'&&i===0);
    if(active)c.strips=math.fractions.layout(c);
   }else if(m.strips)c.strips=m.strips;
   if(useDigits(c,i))c.digits=digits.layout(c,m.digits);
   else if(useJump(c,i)){
    c.jumps=m.jumps||jumpStart(c);math.onLine(c);
    if(model?.id===c.id&&jumpMatch(model)){
     delete model.blocks;model.jumps=jumpStart(model);math.onLine(model);
     if(model.prompts&&!model.decision)model.prompts=math.prompts(model);
    }
   }else if(m.mat==='blocks'||autoBlocks(c,i)&&apply(s.blockMode,c,i,firstBlocks)){
    c.blocks={start:m.blockStart??(blockMatch(c)||wideBlockMatch(c)?c.a:0)};
    if(model?.id===c.id&&!model.jumps&&(blockSkills.includes(c.id)||wideBlockMatch(model)))model.blocks={start:model.a};
   }
   if(m.mat==='counters'||autoCounter(c)&&apply(s.counterMode,c,i,firstCounter))c.counters=counterInfo(c,m);
   const include=apply(s.promptMode,c,i,first);
   if(Array.isArray(m.prompts)){c.prompts=m.prompts;c.customPrompts=true}
   else if(m.prompts==='decision'){
    c.prompts=decisions.make(c);c.decision=true;c.cue=decisions.cue(c.id);
    if(model?.id===c.id&&!model.prompts){model.prompts=decisions.make(model);model.decision=true}
   }
   else if(lesson(c.id)&&(m.prompts==='skill'||m.prompts===undefined&&include)){
    c.prompts=math.prompts(c);
    if(model?.id===c.id&&!model.prompts)model.prompts=math.prompts(model);
   }
   // The teacher can turn guidance back on. Keep those settings only in
   // the setup. Preserve the worked example, authored answer choices and
   // the lock for steps that depend on a particular pair of numbers.
   if(m.hideHelp){
    const bare={...readCard(s,i),mat:'none',tip:'',hideHelp:true};
    if(c.customPrompts)bare.customPrompts=true;
    return m.picks?choices.apply(bare,m.picks,m.choiceCount):bare;
   }
   return m.picks?choices.apply(c,m.picks,m.choiceCount):numericChoices(c,m.choiceCount??s.choiceCount);
  });
  if(model&&digitMatch(model)&&!model.blocks&&!model.jumps&&(wide(model.id)||cards.some(c=>c.id===model.id&&c.digits)))
   model.digits=digits.layout(model);
  if(model?.decision)model.cue=decisions.cue(model.id);
  let previous=model;
  cards.forEach((card,i)=>{
   if(!card.demo)return;
   const demo=card.demo;
   if((card.digits||wide(demo.id))&&demo.pictureId&&digitMatch(demo))demo.digits=digits.layout(demo);
   if(s.items[i][4]?.demo?.compare){
    const link=examples.link(previous,demo);
    if(link){
     demo.comparison=link;
     if(!demo.cue)demo.cue='Look at both equations.';
    }
   }
   previous=demo;
  });
  const guide=!own&&['guide','tools'].includes(s.support);
  const parts=sections.annotate(cards);
  const structured=!!parts.length||cards.some(c=>c.pageBefore||c.demo);
  const single=s.size==='large'||s.columns==='single';
  // A large amount mat has two tiers. Reserve a full row for each tier
  // before the print measurement pass, including in standalone downloads.
  const amountMat=single&&cards.some(c=>c.digits||(math.missing.ids.includes(c.id)||partition(c.id))&&c.mat!=='none');
  const spacious=s.support==='tools'||amountMat&&guide||s.title.length>32||s.directions.length>66||s.space!=='blank'||s.font==='mono'||
   cards.some(c=>c.room&&c.room.kind!=='none'||c.digits||c.stripTask||c.strips||c.jumps||c.blocks||c.counters||c.prompts||c.options||c.q.length>60||c.tip||c.written||c.mat&&c.mat!=='auto'&&c.mat!=='none');
  // Fraction keys include the completed diagram even on a plain sheet.
  const slots=single?(cards.some(c=>c.stripTask||c.digits)||amountMat&&s.support==='tools'?2:spacious?3:4):(spacious?4:6),pages=structured?sections.initial(s,cards,model):[];
  let cursor=0;
  while(!structured&&cursor<cards.length){
   const example=cursor===0?model:null;
   // Try the two rows together with the worked example. The editor measures
   // both print copies and splits at a row boundary when either needs room.
   const guidedStrips=example?.stripTask&&cards.slice(0,2).some(c=>c.strips&&c.prompts);
   const guidedColumns=example?.digits&&cards.slice(0,2).some(c=>c.digits);
   const guidedGroups=example&&cards.slice(0,2).some(c=>partition(c.id)&&(c.mat==='skill'||automatic(c)&&guide));
   const includeBoth=example&&!guidedStrips&&!guidedColumns&&!single&&cards.slice(0,4).some(c=>c.strips||c.options||c.prompts||c.jumps||c.counters||c.blocks);
   const n=guidedGroups?(single?1:2):includeBoth?4:slots-(example?(single?1:2):0);
   pages.push({model:example,start:cursor,cards:cards.slice(cursor,cursor+n)});
   cursor+=n;
  }
  const sequence=JSON.stringify(cards.map(c=>{
   // Keep the matching codes of earlier unbundle sheets with answer choices
   // when displaying the corrected singular form in the teacher key.
   const method=c.id==='unbundle'?c.method.replace('Keep 1 ten.','Keep 1 tens.'):c.method;
   const item=c.options?[c.q,c.math,c.n,c.options,c.multiple,c.correct,method]:
    c.written?[c.q,c.math,c.n,c.method]:[c.q,c.math,c.n];
   if(c.prompts)item.push(c.prompts);
   if(c.strips)item.push(c.strips);
   if(c.jumps)item.push(c.jumps);
   if(c.digits)item.push(c.digits);
   if(c.blocks)item.push(c.blocks);
   if(c.counters)item.push(c.counters);
   if(c.section)item.push([c.section.title,c.section.directions]);
   if(c.demo)item.push([c.demo.q,c.demo.proof,c.demo.method,c.demo.cue,c.demo.explain,c.demo.pictureId,c.demo.onRequest]);
   if(c.demo?.comparison)item.push(c.demo.comparison);
   return item;
  }));
  let hash=2166136261;
  for(const ch of sequence)hash=Math.imul(hash^ch.codePointAt(0),16777619);
  const code=(hash>>>0).toString(36).padStart(7,'0').toUpperCase();
  return {s,cards,pages,code,guide,model,...(structured?{parts}:{}),
   title:s.title.trim()||(own?'Math practice':lesson(s.skill).title),
   directions:s.directions.trim()||'Solve each problem. Show or tell how you know.',
   repeated:cards.length-new Set(cards.map(c=>math.doubles.ids.includes(c.id)?lessons.identity(c):c.math||c.q)).size,
   custom:cards.some(c=>c.custom||c.demo?.custom)||Boolean(model?.custom)};
 }
 // Tight ranges can lead back to an earlier version even when an unused
 // ordering exists. Exchange only the operands of compatible unlocked rows.
 // Each position keeps its story, instructions, support, bounds and example.
 function distinctOrder(next,sets){
  if(next.preserveVersions)return next;
  const sameNumbers=items=>sets.some(set=>items.every(([a,b],i)=>a===set.items[i][0]&&b===set.items[i][1]));
  if(!sameNumbers(next.items))return next;
  const flexible=next.items.flatMap((row,i)=>row[3]?[]:[i]);
  const id=i=>itemId(next,i),level=i=>next.items[i][4]?.level??next.level;
  const accepts=(i,row)=>lessons.inside(id(i),row,next.items[i][4]?.bounds);
  // Explore neighbours of the earlier layouts too. One transposition of
  // the latest version alone cannot reach every remaining permutation.
  for(const {items} of [next,...sets]){
   for(const i of flexible)for(const j of flexible){
    if(i>=j||id(i)!==id(j)||level(i)!==level(j)||match(items[i],items[j]))continue;
    if(!accepts(i,items[j])||!accepts(j,items[i]))continue;
    const layout=next.items.map((row,k)=>{
     const [a,b]=items[k===i?j:k===j?i:k];
     return [a,b,...row.slice(2)];
    });
    if(!sameNumbers(layout))return restore({...next,items:layout});
   }
  }
  return next;
 }
 // Run only when importing an old multi-version setup. Mark the setup
 // only if a version would actually change, then retain that choice on save.
 function orderingWouldChange(first){
  const sets=[first];
  while(sets.length<first.copies){
   const next=generate(sets.at(-1),'fresh',-1,sets);
   if(distinctOrder(next,sets)!==next)return true;
   sets.push(next);
  }
  return false;
 }
 function versions(raw){
  const first=plan(raw);
  if(first.s.source==='own'||first.s.copies===1)return [first];
  const sets=[first.s];
  while(sets.length<first.s.copies)sets.push(distinctOrder(generate(sets.at(-1),'fresh',-1,sets),sets));
  return sets.map((s,i)=>({...plan(s),number:i+1}));
 }
 // Make positional defaults explicit before moving a review problem, resizing
 // the sheet or editing just one card. Keep the original draft untouched.
 function editable(raw){
  const s=restore(raw);
  if(s.source==='own'){
   const items=parseOwn(s).cards.map(c=>[0,0,0,true,{id:'own',line:c.math+(c.custom?' | '+c.q:''),unit:'',mat:'auto',tip:''}]);
   return restore({...base('bridge'),...presentation(s),size:s.size,layout:s.layout,source:'studio',items,count:items.length,
    starter:s.example,support:s.example.trim()?'model':'plain',title:s.title||'Math practice',directions:s.directions});
  }
  s.items=s.items.map((t,i)=>[...t.slice(0,4),{...descriptor(s,i)}]);
  return s;
 }
 function withRows(s,items){
  valid(items.length>0&&items.length<=24,'Keep between 1 and 24 problems on the worksheet.');
  return restore({...s,count:items.length,items,review:items.length>1?s.review:''});
 }
 function edit(raw,action,i,value){
  const s=editable(raw),items=s.items;
  valid(Number.isInteger(i)&&i>=0&&i<items.length+(action==='insert'?1:0));
  if(action==='insert')items.splice(i,0,value);
  else if(action==='replace')items[i]=value;
  else if(action==='duplicate'){
   const [a,b,style,hold,{pageBefore,demo,...m}]=items[i];
   items.splice(i+1,0,[a,b,style,hold,m]);
  }
  else if(action==='remove')items.splice(i,1);
  else if(action==='move'){
   valid(Number.isInteger(value)&&value>=0&&value<items.length);
   items.splice(value,0,items.splice(i,1)[0]);
  }else valid(false);
  return withRows(s,items);
 }
 function resize(raw,count){
  valid(Number.isInteger(count)&&count>=1&&count<=24,'Choose 1 to 24 problems.');
  const s=editable(raw);
  if(count<=s.count)return withRows(s,s.items.slice(0,count));
  const enlarged=editable(generate({...s,count}));
  const items=s.items.concat(enlarged.items.slice(s.count));
  return examples.has(s)?protectModel({...s,items,count}):withRows(s,items);
 }
 function rebuild(raw,config){
  const next=generate(config);
  const old=editable(raw);
  let kept=0;
  for(let i=0;i<Math.min(old.count,next.count);i++){
   const t=old.items[i];
   if(t[3]||t[4].authored||t[4].room||t[4].hideHelp||t[4].section||t[4].pageBefore||t[4].demo){next.items[i]=t;kept++}
  }
  return kept?protectModel(next):next;
 }
 function appendList(raw,list){
  valid(raw.source==='studio'&&list.source==='own');
  const next=editable(raw),extra=editable(list);
  valid(next.count+extra.count<=24,'Keep up to 24 problems on a sheet.');
  next.items.push(...extra.items);
  next.count=next.items.length;
  return protectModel(next);
 }
 function protectModel(next){
  // A rebuild can introduce a fresh fact that a kept example already solves.
  // Only reallocate new generated facts. An authored conflict needs a choice.
  if(examples.has(next)){
   const reserved=examples.reserved(next);
   const move=next.items.flatMap((t,i)=>!t[3]&&!t[4]?.authored&&!t[4]?.demo&&
    reserved.has(lessons.family(readCard(next,i)))?[i]:[]);
   if(move.length){
    next.items=next.items.map((row,i)=>row[4]?row:[...row,descriptor(next,i)]);
    next=lessons.allocate(next,move);
   }
  }
  if(next.support!=='plain'){
   // A protected question can be the new skill's reserved example. Suppress
   // that model before it can reveal the answer on the student copy.
   const model=example(next);
   const conflict=next.items.some((t,i)=>{
    if(!t[4])return false;
    const c=readCard(next,i);
    return (related(model.id)||related(c.id))&&examples.conflict(c,model)||
     t[4].bounds&&lessons.identity(c)===lessons.identity(model)||c.proof===model.proof||c.q===model.q||c.math===model.math;
   });
   if(conflict)next.support='plain';
  }
  return restore(next);
 }
 function tryFirst(skill){
  const s=editable(generate({...base(skill),support:'tools',digital:{single:true,contrast:false,work:'optional',aids:'ask'}}));
  s.items.forEach((row,i)=>{row[4].tip=readCard(s,i).cue});
  return restore(s);
 }
 function choiceStart(skill){
  const s=tryFirst(skill);s.choiceCount=3;
  s.items[0][4].choiceCount=2;
  s.items[2][4].choiceCount=4;
  s.items[3][4].choiceCount=0;
  return restore(s);
 }
 // Keep the selected problems for guided practice. The second pass tests
 // the same skills and formats without recycling the first pass's facts.
 function coach(guided,prior=[]){
  const s=editable(guided),rows=s.items,extra=new Map();
  const indices=rows.flatMap((t,i)=>lesson(t[4].id)?[i]:[]);
  valid(indices.length,'Select a Studio problem for new numbers. For custom questions only, choose Guided retry.');
  valid(rows.length+indices.length<=24,'This plan needs '+(rows.length+indices.length)+' problems. Select fewer or use Guided retry to stay within 24.');
  const selected=rows.map((_,i)=>readCard(s,i)),model=example(s);
  const reversed=c=>['+','×'].includes(c.op)?c.b+' '+c.op+' '+c.a+' = □':'';
  const showModel=rows.every(t=>t[4].id===s.skill&&t[4].level===s.level)&&
   !selected.some(c=>c.math===model.math||c.proof===model.proof||c.math===reversed(model));
  const assigned=new Set(selected.map(lessons.family));
  if(showModel)for(const f of examples.shown(model))assigned.add(f);
  const lengths=new Set(selected.filter(c=>c.stripTask).map(lessons.family));
  if(showModel&&model.stripTask)lengths.add(lessons.family(model));
  const taken=new Set(selected.flatMap(c=>[c.q,c.math]));
  const seen=new Set(prior.flatMap(c=>[c.math,c.q])),answers=new Set(selected.map(c=>c.n));
  if(showModel){taken.add(model.math);taken.add(reversed(model));answers.add(model.n)}
  // Reserve the narrower ranges first. Emit the new questions in the
  // teacher's original order, regardless of the order of allocation.
  for(const i of indices.sort((a,b)=>rows[a][4].level-rows[b][4].level)){
   const [,,style,,{id,level}]=rows[i],original=selected[i];
   const candidates=order(pool(id,level),s.seed*43+i*6151+1823);
   let best=Infinity,chosen;
   for(const pair of candidates){
    const c=math.make(id,pair,style);
    if(related(c.id)&&assigned.has(lessons.family(c)))continue;
    if(taken.has(c.math)||taken.has(c.q))continue;
    const cost=5*Number(!!c.stripTask&&lengths.has(lessons.family(c)))+8*Number(seen.has(c.math)||seen.has(c.q))+4*Number(c.n===original.n)+
     2*Number(answers.has(c.n))+Number(c.a===original.b&&c.b===original.a);
    if(cost<best){best=cost;chosen={c,pair}}
    if(!cost)break;
   }
   valid(chosen,'No more distinct problems in '+lesson(id).title+'. Select fewer from that skill or choose Guided retry.');
   const {c,pair}=chosen;
   assigned.add(lessons.family(c));
   if(c.stripTask)lengths.add(lessons.family(c));
   taken.add(c.math);taken.add(c.q);answers.add(c.n);
   extra.set(i,[...pair,style,false,{id,level,...(original.room?{room:original.room}:{}),mat:'none',tip:'',choiceCount:0,authored:true,step:'turn'}]);
  }
  const items=rows.map(([a,b,style,,m])=>[a,b,style,true,{...m,step:'together'}]);
  rows.forEach((_,i)=>{if(extra.has(i))items.push(extra.get(i))});
  return restore({...s,items,count:items.length,support:showModel?'model':'plain',
   title:showModel?lesson(s.skill).title:'Guided practice',
   directions:(showModel?'Study the example. ':'')+'Solve the first part together. Try the new numbers on your own.'});
 }
 const factory=typeof createWorksheetLessons==='function'?createWorksheetLessons:require('./worksheet_lesson.js');
 const makeExamples=typeof createWorksheetExamples==='function'?createWorksheetExamples:require('./worksheet_examples.js');
 const examples=makeExamples(math,{valid,text,lesson,pool,ownFact,readCard,restore,editable,example,lessons:()=>lessons});
 const lessons=factory(math,allCatalogSkills,{decisions,examples,base,restore,editable,readCard,example,order,pool,digitSkills:digits.skills,blockSkills,counterSkills,jumpSkills,stripSkills});
 return {decisions,choices,digitMatch,digitSkills:digits.skills,lessons,examples,sections,stripSkills,base,restore,generate,plan,ownFact,ownFactExtended,itemId,versions,available,editable,edit,resize,rebuild,appendList,tryFirst,choiceStart,coach,jumpSkills,jumpMatch,counterSkills,blockSkills,blockMatch};
}
if(typeof module==='object'&&module.exports)module.exports=createSheets;
