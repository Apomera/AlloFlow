// Render only the selected stage. A covered group has no hidden numbers,
// answer attributes, captions or off-screen description of future steps.
const GroupArt=(()=>{
 const tasks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const {split,qty,divide}=tasks;
 const ink='#124f48',other='#823813',soft='#e5f2eb',warm='#fff0df';
 const text=(x,y,line,size=14,fill=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" font-weight="600" fill="'+fill+'">'+line+'</text>';
 const area=(x,y,w,h,fill='white',stroke=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.2"/>';
 const dot=(x,y,color=other)=>'<circle cx="'+x+'" cy="'+y+'" r="3.9" fill="'+color+'"/>';
 const rod=(x,y)=>'<rect x="'+(x-6)+'" y="'+(y-3.7)+'" width="12" height="7.4" fill="'+ink+'"/>';
 const unit=(x,y)=>'<rect x="'+(x-3.5)+'" y="'+(y-3.5)+'" width="7" height="7" fill="'+other+'"/>';
 const line=(n,center,y,gap,draw)=>Array.from({length:n},(_,i)=>draw(center+gap*(i-(n-1)/2),y)).join('');
 const svg=(height,css,name,content)=>'<svg xmlns="http://www.w3.org/2000/svg" class="'+css+'" viewBox="0 0 320 '+height+'" role="img" aria-label="'+name+'">'+content+'</svg>';
 function five(c,k,css,ask){
  const {rows,columns,rest,left,right}=split(c);
  const top=70,bottom=rest*14,height=top+bottom+14;
  const row=(n,offset,fn)=>Array.from({length:n},(_,j)=>line(columns,87,offset+7+14*j,15,fn)).join('');
  let art='<g data-piece="0">'+area(3,2,169,top,k?soft:'white')+row(5,2,(x,y)=>dot(x,y,ink))+
   text(246,29,'5 groups',15)+text(246,50,'5 × '+columns+(k&&!ask?' = '+left:''),17)+'</g>';
  const y=top+10;
  art+='<g data-piece="1">'+area(3,y,169,bottom,k>=2?warm:'white',other)+row(rest,y,unit)+
   text(246,y+bottom/2+5,ask&&k?qty(rest,'row')+(k>1?' of '+columns:''):k>=2?rest+' × '+columns+' = '+right:'Other rows',k>=2?17:15,other)+'</g>';
  let alt=rows+' rows of '+columns+'. The top five rows have round dots. The remaining rows have squares.';
  if(ask&&k)alt+=' There '+(rest===1?'is ':'are ')+qty(rest,'row')+' after the break.';
  if(!ask&&k)alt+=' Five rows have '+left+'.';
  if(!ask&&k>=2)alt+=' The other '+qty(rest,'row')+' '+(rest===1?'has ':'have ')+right+'.';
  if(k===3)alt+=' There are '+c.n+' in all.';
  return svg(height,css,alt,art);
 }
 function areaTwo(c,k,css,ask){
  const {aT,aO,bT,bO,p1,p2,p3,p4}=split(c);
  const show=n=>k>=n&&!ask;
  let art=text(118,18,String(bT),14,ink)+text(244,18,String(bO),14,other)+
   text(22,64,String(aT),14,ink)+text(22,126,String(aO),14,other);
  art+='<g data-piece="0">'+area(44,28,148,62,k>=1?soft:'white',ink)+text(118,55,aT+' × '+bT,13,ink)+
   (show(1)?text(118,76,'= '+p1,15,ink):'')+'</g>';
  art+='<g data-piece="1">'+area(198,28,92,62,k>=2?warm:'white',other)+text(244,55,aT+' × '+bO,13,other)+
   (show(2)?text(244,76,'= '+p2,15,other):'')+'</g>';
  art+='<g data-piece="2">'+area(44,96,148,54,k>=2?soft:'white',ink)+text(118,118,aO+' × '+bT,13,ink)+
   (show(2)?text(118,139,'= '+p3,15,ink):'')+'</g>';
  art+='<g data-piece="3">'+area(198,96,92,54,k>=3?warm:'white',other)+text(244,118,aO+' × '+bO,13,other)+
   (show(3)?text(244,139,'= '+p4,15,other):'')+'</g>';
  const alt='Area model for '+c.a+' times '+c.b+' split into '+aT+' plus '+aO+' by '+bT+' plus '+bO+'.'+(show(3)?' Total '+c.n+'.':'');
  return svg(160,css,alt,art);
 }
 function remainderArt(c,k,css,ask){
  const {rows,quotient,remainder}=split(c);
  const w=Math.min(54,Math.floor(220/rows));
  let art=text(160,18,c.a+' shared into '+rows+' equal groups',14,ink);
  for(let i=0;i<rows;i++){
   const x=16+i*(w+6);
   art+=area(x,28,w,58,k>=1?soft:'white',ink)+text(x+w/2,44,'G'+(i+1),11,ink)+
    text(x+w/2,68,k>=1&&!ask?String(quotient):'?',16,ink);
  }
  art+=area(16,96,288,36,k>=2?warm:'white',other)+
   text(160,119,k>=2&&!ask?'Left over (remainder): '+remainder:'Left over (remainder): ?',14,other);
  const alt=rows+' equal groups'+(k>=1&&!ask?' with '+quotient+' each':'')+(k>=2&&!ask?' and remainder '+remainder:'')+'.';
  return svg(140,css,alt,art);
 }
 function threeDigitArt(c,k,css,ask){
  const {rows,qH,qT,qO}=split(c);
  let art=text(160,18,c.a+' ÷ '+rows+' by place value',14,ink);
  const cols=[['Hundreds',qH,1],['Tens',qT,2],['Ones',qO,3]];
  cols.forEach(([lbl,val,step],idx)=>{
   const x=16+idx*98;
   art+=area(x,30,90,68,k>=step?(idx%2?warm:soft):'white',idx%2?other:ink)+
    text(x+45,52,lbl,13,idx%2?other:ink)+
    text(x+45,80,k>=step&&!ask?String(val)+' each':'?',15,idx%2?other:ink);
  });
  const alt='Divide '+c.a+' into '+rows+' equal groups by hundreds, tens, and ones.'+(k>=3&&!ask?' '+c.n+' in each group.':'');
  return svg(108,css,alt,art);
 }
 function draw(c,k=3,css='group-art',teaching=false){
  const ask=teaching&&k<3;
  if(!tasks.allIds.includes(c.id))return '';
  if(c.id==='areaTwoDigit')return areaTwo(c,k,css,ask);
  if(c.id==='shareRemainders')return remainderArt(c,k,css,ask);
  if(c.id==='shareThreeDigit')return threeDigitArt(c,k,css,ask);
  if(c.id==='fiveGroups')return five(c,k,css,ask);
  const share=divide(c.id),{rows,columns,start,rest,tens,ones,trade,available,left,right}=split(c);
  // A bar represents ten. A dot represents one. Column widths never
  // indicate the answer. Only distributed amounts appear in the rows.
  const bars=share?(k>=1?left:0):start/10,units=share?(k>=2&&!ask?right:0):rest;
  const y=share?58:32,h=rows*15+3,foot=y+h+19;
  let art='',alt='';
  if(share&&ask&&k===2){
   art+=text(5,16,'Ones to share',13,ink,'start');
   art+=text(210,17,trade?(trade*10)+' + '+ones+' = '+available:qty(available,'one'),14);
   alt=qty(rows,'group')+'. Each group has '+qty(left,'ten')+'. Still to share, '+qty(available,'one')+'.';
  }else if(share){
   const label=!k?'Start':k===1?'Left to share':'Shared';
   const shownTens=!k?tens:k===1?trade:0,shownOnes=k<2?ones:0;
   art+=text(5,16,label,13,ink,'start');
   const length=shownTens*14+shownOnes*10,x=208-length/2;
   art+=line(shownTens,x+shownTens*7,12,14,rod)+line(shownOnes,x+shownTens*14+shownOnes*5,12,10,dot);
   if(!shownTens&&!shownOnes)art+=text(210,17,k>=2?'All groups filled':'Nothing left',13);
   alt=qty(rows,'group')+'. '+(k===0?'Start with '+qty(tens,'ten')+' and '+qty(ones,'one')+'.':
    k===1?'Each group has '+qty(left,'ten')+'. Left to share, '+qty(trade,'ten')+' and '+qty(ones,'one')+'.':
    'Each group has '+qty(left,'ten')+' and '+qty(right,'one')+'.');
   if(k===3)alt+=' That is '+c.n+' in each group.';
  }else{
   alt=rows+' rows of '+columns+'. Each row has '+qty(bars,'ten')+' and '+qty(units,'one')+'.';
   if(!ask&&k)alt+=' Value of the tens in all, '+left+'.';
   if(!ask&&k>=2)alt+=' Ones in all, '+right+'.';
   if(k===3)alt+=' Total, '+c.n+'.';
  }
  const part=(i,x,n,draw,color,fill,label,caption)=>{
   let shapes=area(x-74,y,148,h,k>i?fill:'white',color);
   for(let j=0;j<rows;j++){
    const cy=y+9+j*15;
    if(j)shapes+='<path d="M'+(x-73)+' '+(cy-7)+' h146" stroke="#7a9389" stroke-width=".7"/>';
    if(share&&!k)shapes+='<g data-try-x="'+x+'" data-try-y="'+cy+'"></g>';
    if(n)shapes+=line(n,x,cy,15,draw);
    else if(!share||k>i&&!(ask&&i===1))shapes+=text(x,cy+4,'0',12,color);
   }
   return '<g data-piece="'+i+'">'+shapes+draw(x-34,y-14)+text(x+11,y-9,label,14,color)+
    text(x,foot,caption,15,color)+'</g>';
  };
  art+=part(0,82,bars,rod,ink,soft,'Tens',k?(share?qty(left,'ten')+' each':ask?start+' per row':left+' in all'):'');
  art+=part(1,238,units,dot,other,warm,'Ones',k>=2&&!(share&&ask)?(share?qty(right,'one')+' each':ask?rest+' per row':right+' in all'):'');
  return svg(foot+5,css,alt,art);
 }
 function stages(c){
  const {id,a,b,n}=c;
  if(id==='areaTwoDigit'){
   const {aT,aO,bT,bO,p1,p2,p3,p4}=split(c);
   return [
    ['Split both factors',a+' = '+aT+' + '+aO+' and '+b+' = '+bT+' + '+bO+'.'],
    ['Multiply tens by tens',aT+' × '+bT+' = '+p1+'.'],
    ['Find the remaining boxes',aT+' × '+bO+' = '+p2+', '+aO+' × '+bT+' = '+p3+', '+aO+' × '+bO+' = '+p4+'.'],
    ['Add all four partial products',p1+' + '+p2+' + '+p3+' + '+p4+' = '+n+'.']
   ];
  }
  if(id==='shareRemainders'){
   const {quotient,remainder,used}=split(c);
   return [
    ['Set up equal groups','Share '+a+' equally into '+b+' groups.'],
    ['Find the equal shares',b+' × '+quotient+' = '+used+'. Each group gets '+quotient+'.'],
    ['Find the remainder',a+' − '+used+' = '+remainder+' left over ('+remainder+' < '+b+').'],
    ['Check with multiplication',b+' × '+quotient+' + '+remainder+' = '+a+'. Answer: '+n+'.']
   ];
  }
  if(id==='shareThreeDigit'){
   const {qH,remH,availT,qT,remT,availO,qO}=split(c);
   return [
    ['Share the hundreds','Each of the '+b+' groups gets '+qH+' hundred'+(qH===1?'':'s')+(remH?'. Trade '+remH+' hundred for tens.':'.')],
    ['Share the tens',availT+' tens ÷ '+b+' = '+qT+' ten'+(qT===1?'':'s')+' each'+(remT?'. Trade '+remT+' ten for ones.':'.')],
    ['Share the ones',availO+' ones ÷ '+b+' = '+qO+' one'+(qO===1?'':'s')+' each.'],
    ['Combine and check',n+' in each group. '+b+' × '+n+' = '+a+'.']
   ];
  }
  const {rows,columns,rest,start,tens,ones,trade,available,left,right}=split(c);
  if(id==='fiveGroups')return [
   ['Find five rows','I make '+a+' rows of '+b+'. I separate the first five rows.'],
   ['Count the first five','5 × '+b+' = '+left+'.'],
   ['Count the other rows',a+' − 5 = '+rest+'. '+rest+' × '+b+' = '+right+'.'],
   ['Put both parts together',left+' + '+right+' = '+n+'. I counted each row once.']
  ];
  if(id==='splitTimes'){
   const turn=a>b?'I turn the array so I see ':'I show ';
   return [
    ['Split by place',turn+rows+' rows of '+columns+'. In every row, '+columns+' = '+start+' + '+rest+'.'],
    ['Count the tens',rows+' × '+start+' = '+left+'. The bars stand for tens.'],
    ['Count the ones',rows+' × '+rest+' = '+right+'. The dots stand for ones.'],
    ['Add both products',left+' + '+right+' = '+n+'.']
   ];
  }
  return [
   ['Set out equal groups','I start with '+qty(tens,'ten')+' and '+qty(ones,'one')+'. I need '+b+' equal groups.'],
   ['Share the tens','Each group gets '+qty(left,'ten')+'. I have '+qty(trade,'ten')+' and '+qty(ones,'one')+' left to share.'],
   ['Share the ones',(trade?'I trade '+qty(trade,'ten')+' for '+qty(trade*10,'one')+'. '+(trade*10)+' + '+ones+' = '+available+'. ':'I can share the ones directly. ')+available+' ÷ '+b+' = '+right+'.'],
   ['Check one group',(10*left)+' + '+right+' = '+n+' in each group. '+b+' × '+n+' = '+a+'.']
  ];
 }
 function instruction(c){
  if(c.id==='areaTwoDigit')return 'Split both two-digit factors into tens and ones. Record all four partial products, then add.';
  if(c.id==='shareRemainders')return 'Share into equal groups. Record the whole-number quotient and any leftover remainder.';
  if(c.id==='shareThreeDigit')return 'Share hundreds first, trade any leftover hundreds to tens, then share tens and ones.';
  if(c.id==='fiveGroups')return 'Count the five rows of dots, then the other rows. Add both amounts.';
  if(c.id==='splitTimes'){
   const {rows,columns}=split(c);
   return (c.a>c.b?'Turn the array. ':'')+'Use '+rows+' rows of '+columns+'. Each bar stands for ten. Each dot stands for one.';
  }
  return 'Each row is one group. Share the bars of ten. Trade any leftover bars for ones, then share the ones.';
 }
 return {draw,stages,instruction};
})();
if(typeof module==='object'&&module.exports)module.exports=GroupArt;
