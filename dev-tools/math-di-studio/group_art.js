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
 function draw(c,k=3,css='group-art',teaching=false){
  const ask=teaching&&k<3;
  if(!tasks.ids.includes(c.id))return '';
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
