// Count legal completions one place at a time. Narrow limits (even one
// exact equation) never depend on whether the example was in a sample.
const WideNumbers=(()=>{
 const ids=['wideAdd','carryPlaces','wideSubtract','tradePlaces','crossZeros'];
 const ungroup=value=>value.replace(/(^|[^\d,])([1-9]),(\d{3})(?=$|[^\d,])/g,'$1$2$3');
 const plus=id=>id==='wideAdd'||id==='carryPlaces';
 const levelOf=a=>a>=1000?1:0;
 const needed=id=>id==='crossZeros'?2:id==='carryPlaces'||id==='tradePlaces'?1:0;
 const given=(id,a,b)=>plus(id)?a+b:a-b;
 const fits=(n,[lo,hi])=>Number.isInteger(n)&&n>=lo&&n<=hi;
 const inside=(id,[a,b],limits)=>fits(a,limits[0])&&fits(b,limits[1])&&fits(given(id,a,b),limits[2]);
 function limits(id,level){
  if(!ids.includes(id)||![0,1].includes(level))throw Error('Choose a skill and a number of places.');
  const start=level?1000:100,end=start*10-1;
  return plus(id)?[[start,end-1],[1,end-start],[start+1,end]]:[[start,end],[1,end-1],[1,end-1]];
 }
 // Borrowing into a column whose original upper digit was zero means a
 // trade passed through that zero. A final zero alone is not enough.
 function kind(a,b,add){
  let incoming=0,state=0;
  while(a||b){
   const x=a%10,y=b%10;
   if(!add&&incoming&&!x)state=2;
   incoming=Number(add?x+y+incoming>=10:x-y-incoming<0);
   if(incoming&&!state)state=1;
   a=Math.floor(a/10);b=Math.floor(b/10);
  }
  return state;
 }
 function valid(id,pair,level=levelOf(pair?.[0])){
  if(!ids.includes(id)||![0,1].includes(level)||!Array.isArray(pair)||pair.length!==2||
     !inside(id,pair,limits(id,level)))return false;
  return kind(pair[0],pair[1],plus(id))===needed(id);
 }
 function match(c){
  const m=c.math?.match(/^(\d{3,4}) ([+−]) (\d{1,4}) = □$/);
  if(!m)return null;
  const pair=[+m[1],+m[3]],level=levelOf(pair[0]);
  const id=ids.find(x=>plus(x)===(m[2]==='+')&&valid(x,pair,level));
  return id&&given(id,...pair)===c.n?{id,level,pair}:null;
 }
 // Once a units digit d is fixed, every remaining number r must satisfy
 // lo <= 10*r+d <= hi. At each depth many paths share the same six small
 // remaining bounds. A memoized branch holds the size of its subtree.
 const maximum=512;
 const cache=new Map();
 function generate(id,level,raw){
  const full=limits(id,level),bounds=raw??full;
  if(!Array.isArray(bounds)||bounds.length!==3||!bounds.every((r,i)=>Array.isArray(r)&&r.length===2&&
    fits(r[0],full[i])&&fits(r[1],full[i])&&r[0]<=r[1]))throw Error('Check the number limits.');
  const key=[id,level,...bounds.flat()].join('/');
  if(cache.has(key))return cache.get(key);
  const add=plus(id),target=needed(id),memo=new Map(),accept={count:1},reject={count:0};
  function visit(places,debt,status,al,ah,bl,bh,nl,nh){
   if(!places)return !debt&&status===target&&!al&&!bl&&!nl?accept:reject;
   const name=[places,debt,status,al,ah,bl,bh,nl,nh].join('/');
   if(memo.has(name))return memo.get(name);
   const node={count:0,children:[]};
   memo.set(name,node);
   for(let x=0;x<10;x++){
    const a0=Math.ceil((al-x)/10),a1=Math.floor((ah-x)/10);
    if(a0>a1)continue;
    const across=!add&&debt&&x===0;
    if(across&&target!==2)continue;
    for(let y=0;y<10;y++){
     const b0=Math.ceil((bl-y)/10),b1=Math.floor((bh-y)/10);
     if(b0>b1)continue;
     const digit=add?x+y+debt:x-y-debt,next=Number(digit<0||digit>9);
     if(next&&(!target||places===1))continue;
     const z=(digit+10)%10,n0=Math.ceil((nl-z)/10),n1=Math.floor((nh-z)/10);
     if(n0>n1)continue;
     const child=visit(places-1,next,across?2:status||next,a0,a1,b0,b1,n0,n1);
     if(!child.count)continue;
     node.count+=child.count;
     node.children.push({x,y,child,end:node.count});
    }
   }
   return node;
  }
  const root=visit(level+3,0,0,...bounds.flat());
  function at(rank){
   let branch=root,place=1,a=0,b=0;
   while(branch!==accept){
    const {children}=branch;
    let lo=0,hi=children.length-1;
    while(lo<hi){
     const mid=(lo+hi)>>1;
     if(rank<children[mid].end)hi=mid;else lo=mid+1;
    }
    const {x,y,child,end}=children[lo];
    a+=place*x;b+=place*y;place*=10;
    rank-=end-child.count;branch=child;
   }
   return [a,b];
  }
  // One reproducible selection from each equal-sized interval. A helper
  // choosing exact numbers uses valid() instead of testing bank membership.
  const count=root.count,size=Math.min(maximum,count),pairs=[];
  let seed=314159;
  for(let i=0;i<size;i++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const lo=Math.floor(i*count/size),hi=Math.floor((i+1)*count/size);
   pairs.push(at(lo+Math.floor((hi-lo)*seed/4294967296)));
  }
  const entry={count,pairs};
  if(cache.size>=36)cache.delete(cache.keys().next().value);
  cache.set(key,entry);
  return entry;
 }
 function pool(id,level,bounds){return generate(id,level,bounds).pairs.map(p=>p.slice())}
 function count(id,level,bounds){return generate(id,level,bounds).count}
 return {ids,ungroup,plus,levelOf,limits,inside,valid,match,pool,count,maximum};
})();
if(typeof module==='object'&&module.exports)module.exports=WideNumbers;
