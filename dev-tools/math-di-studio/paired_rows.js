// Two blocks of five on screen. A column always joins the same two
// positions, including on a narrow screen where the blocks stack.
const PairedRows=(()=>{
 const sides=['Top','Bottom'];
 const index=(r,x)=>10*Math.floor(x/5)+5*r+x%5;
 const row=i=>Math.floor(i/5)%2,col=i=>Math.floor(i/10)*5+i%5;
 function move(i,key){
  const [y,x]=[row(i),col(i)];
  switch(key){
   case 'ArrowRight':return x<9?index(y,x+1):i;
   case 'ArrowLeft':return x>0?index(y,x-1):i;
   case 'ArrowDown':return index(1,x);
   case 'ArrowUp':return index(0,x);
   default:return null;
  }
 }
 const aligned=(top,bottom)=>Array.from({length:20},(_,i)=>col(i)<(row(i)?bottom:top));
 function counts(data){
  let top=0,bottom=0,pairs=0;
  for(let x=0;x<10;x++){
   const a=data[index(0,x)],b=data[index(1,x)];
   if(a)top++;
   if(b)bottom++;
   if(a&&b)pairs++;
  }
  return {top,bottom,pairs,loose:top+bottom-2*pairs};
 }
 const pairText=n=>n+(n===1?' pair':' pairs');
 function describe(data,step=2){
  const {top,bottom,pairs,loose}=counts(data);
  return 'Top row '+top+'. Bottom row '+bottom+'.'+(step>=1?' '+pairText(pairs)+'.':'')+
   (step>=2?' '+loose+' without a partner.':'');
 }
 // Empty spaces stay visible. A solid loop surrounds partners and a
 // dashed ring identifies a single dot even in black and white.
 function graphic(data,step=2,css=''){
  let body='';
  for(let x=0;x<10;x++){
   const cx=18+30*x+(x>=5?12:0);
   const a=data[index(0,x)],b=data[index(1,x)];
   const matched=step>=1&&a&&b;
   if(matched)body+='<rect x="'+(cx-13)+'" y="4" width="26" height="58" rx="13" fill="#d9eee5" stroke="#174c43" stroke-width="2"/>';
   for(const y of [0,1]){
    const cy=18+30*y,on=y?b:a,loose=step>=2&&on&&!matched;
    const pos=' cx="'+cx+'" cy="'+cy+'"';
    if(loose)body+='<circle'+pos+' r="13" fill="none" stroke="#873612" stroke-width="2.4" stroke-dasharray="4 2"/>';
    body+='<circle'+pos+' r="8" fill="'+(on?loose?'#873612':'#174c43':'white')+'" stroke="'+(on?loose?'#873612':'#174c43':'#657b74')+'" stroke-width="1.5"/>';
   }
  }
  const alt=css==='ws-mat'?'Two blank rows of ten spaces, grouped in fives.':describe(data,step);
  return '<svg class="paired-picture '+css+'" role="img" aria-label="'+alt+'" viewBox="0 0 318 66" xmlns="http://www.w3.org/2000/svg">'+
   '<rect width="318" height="66" rx="7" fill="white"/>'+body+'</svg>';
 }
 return {sides,row,col,index,move,aligned,counts,describe,graphic};
})();
if(typeof module==='object'&&module.exports)module.exports=PairedRows;
