// Render from the selected public questions. Student downloads contain static
// markup and empty fields only, plus the worked example if chosen.
const SheetView=(()=>{
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const groupArt=typeof module==='object'&&module.exports?require('./group_art.js'):GroupArt;
 const writing=typeof module==='object'&&module.exports?require('./writing_space.js'):WritingSpace;
 const digits=typeof module==='object'&&module.exports?require('./digit_rows.js'):DigitRows;
 const unknowns=typeof module==='object'&&module.exports?require('./missing_amounts.js'):MissingAmounts;
 const paired=typeof module==='object'&&module.exports?require('./paired_rows.js'):PairedRows;
 const columns=typeof module==='object'&&module.exports?require('./column_tasks.js'):ColumnTasks;
 const coaching=typeof module==='object'&&module.exports?require('./contrast_notes.js'):ContrastNotes;
 const sections=typeof module==='object'&&module.exports?require('./worksheet_sections.js'):SheetSections;
 const jump=typeof module==='object'&&module.exports?require('./jump_line.js'):JumpLine;
 const strips=typeof module==='object'&&module.exports?require('./strip_model.js'):StripModel;
 const fractions=typeof module==='object'&&module.exports?require('./fraction_tasks.js'):FractionTasks;
 // Only generated equations or explicit math prompts opt in. Escape the source first.
 // Stacked fractions avoid dates like 12/25/2026; superscripts handle ^n, ^{expr}, ² and ³.
 function fractionNotation(text){
  return safe(text)
   .replace(/(^|[^\d/])(\d+|□)\/(\d+)(?![\d/])/g,(_,lead,top,bottom)=>
    lead+'<span class="fraction-notation"><span>'+top+'</span><span>'+bottom+'</span></span>')
   .replace(/([A-Za-z0-9)\]])\^(?:\{([^}]+)\}|(-?\d+))/g,(_,base,braced,plain)=>
    base+'<sup class="ws-sup">'+(braced!==undefined?braced:plain)+'</sup>')
   .replace(/([A-Za-z0-9)\]])([²³])/g,(_,base,sup)=>
    base+'<sup class="ws-sup">'+(sup==='²'?'2':'3')+'</sup>');
 }
 const richMathPattern=/(^|[^\d/])(\d+|□)\/(\d+)(?![\d/])|[A-Za-z0-9)\]]\^(?:\{[^}]+\}|-?\d+)|[A-Za-z0-9)\]]([²³])/;
 const richMathSkills=new Set(['equivalentScale','mixedImproper','fractionOps','half','quarters','fraction']);
 function mathMarkup(text,keepBlank=true){
  const html=fractionNotation(text);
  return keepBlank?html.replaceAll('□','<span class="ws-box" role="img" aria-label="missing number">□</span>'):html;
 }
 function stripBoard(c,complete=false){
  const rows=fractions.layout(c);
  const model=complete&&c.stripTask;
  const image=model?fractions.picture(c):strips.graphic(rows);
  const caption=model?fractions.steps(c).at(-1).text:complete?'Student shading may vary.':fractions.instruction(c);
  return '<div class="ws-strips'+(complete?'':' ws-mat')+'">'+image+'<span>'+safe(caption)+'</span></div>';
 }
 const safe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const missing=q=>safe(q).replaceAll('□','<span class="ws-box" role="img" aria-label="missing number">□</span>');
 // Only very long, unbroken strings may wrap mid-word on a crowded page.
 const longRuns=(value,render=safe)=>String(value).split(/(\S{16,})/u).map((part,i)=>
  i%2?'<bdi class="ws-run">'+render(part)+'</bdi>':render(part)).join('');
 function columnPicture(c){
  const rows=blockSteps({...c,blocks:{start:c.a}}),height=27*(rows.length+1);
  const alt=rows.map(([label,t,o])=>label+' · '+t+(t===1?' ten':' tens')+' and '+o+(o===1?' one':' ones')).join('. ');
  const header=['Move','Tens','Ones'];
  const body=[header,...rows].map((line,j)=>{
   const fill=j===0?'#174c43':j===rows.length?'#e2f1e8':j%2?'#fff':'#f1f5f2';
   const color=j?'#153b34':'#fff';
   return '<rect x="0" y="'+27*j+'" width="224" height="27" fill="'+fill+'"/>'+
    line.map((value,i)=>'<text x="'+[7,146,198][i]+'" y="'+(27*j+19)+'" text-anchor="'+(i?'middle':'start')+
     '" font-size="16" font-weight="'+(j&&j!==rows.length?'500':'700')+'" fill="'+color+'">'+safe(value)+'</text>').join('');
  }).join('');
  return '<svg class="ws-art ws-column-example" role="img" aria-label="'+safe(alt)+'" viewBox="0 0 224 '+height+'" xmlns="http://www.w3.org/2000/svg">'+body+
   '<path d="M119 0 V'+height+' M172 0 V'+height+'" stroke="#8ba69b" stroke-width="1"/>'+
   '<rect x=".5" y=".5" width="223" height="'+(height-1)+'" fill="none" stroke="#275b50"/></svg>';
 }
 function visual(c){
  if(c.digits||digits.wide.ids.includes(c.id))return digits.picture(digits.completed(c)).replace('<svg ','<svg class="ws-art ws-digit-example" ');
  const {id,a,b,n}=c;
  if(chunks.allIds.includes(id))return groupArt.draw(c,3,'ws-art group-art');
  if(unknowns.ids.includes(id))return unknowns.diagram(c,3,'ws-art ws-unknown');
  if(['doubles','nearDoubles'].includes(id))return paired.graphic(paired.aligned(a,b),2,'ws-art');
  if(['columns','trade','unbundle',...columns.ids].includes(id))return columnPicture(c);
  if(c.stripTask)return stripBoard(c,true);
  if(id==='own'||id==='written')return '';
  const ink='#164b45',amber='#9b481d',paper='#fff',soft='#e4efe9';
  const rect=(x,y,w,h,fill=paper)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+ink+'" rx="1"/>';
  const dot=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+ink+'"/>';
  const label=(x,y,value,size=15)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+ink+'">'+value+'</text>';
  const line=(x,y,to,end,color=ink)=>'<path d="M'+x+' '+y+' L'+to+' '+end+'" stroke="'+color+'" stroke-width="2"/>';
  const cross=(x,y)=>line(x-6,y-6,x+6,y+6,amber)+line(x-6,y+6,x+6,y-6,amber);
  let fig='',desc='';
  if(id==='equivalentScale'||id==='mixedImproper'||id==='fractionOps'){
   fig=rect(12,12,200,26,soft)+label(112,30,safe(c.math.replace(' = □','')),14)+
    rect(12,46,200,28,paper)+label(112,65,safe(String(c.n)),15);
   desc='Fraction model showing '+safe(c.proof)+'.';
  }else if(id==='decimalAdd'||id==='decimalSubtract'){
   fig=rect(18,8,188,72,soft)+label(112,34,safe(c.math.replace(' = □','')),15)+
    line(36,46,188,46,amber)+label(112,68,'= '+safe(String(c.n)),16);
   desc='Decimal place-value alignment for '+safe(c.proof)+'.';
  }else if(id==='signedOps'){
   return jump.graphic({min:-10,max:10,by:1,start:c.a},[c.a,c.n]).replace('<svg ','<svg class="ws-art" ');
  }else if(id==='ratioRate'){
   fig=rect(12,10,200,30,soft)+label(112,30,safe(c.math.replace('□','?')),14)+
    rect(12,46,200,30,paper)+label(112,66,safe(c.proof),14);
   desc='Ratio table model for '+safe(c.proof)+'.';
  }else if(id==='linearEq'){
   fig=line(112,72,112,50)+line(26,50,198,50,amber)+rect(26,20,76,26,soft)+rect(122,20,76,26,paper)+
    label(64,38,safe(c.math.split('=')[0].trim()),12)+label(160,38,safe((c.math.split('=')[1]||'').split('→')[0].trim()),12)+
    label(112,84,'x = '+safe(String(c.n)),13);
   desc='Balance scale model for '+safe(c.proof)+'.';
  }else if(['parts','ten','teen','bridge','back'].includes(id)){
   const start={parts:a,ten:b,teen:10,bridge:a,back:a}[id];
   const subtract=id==='back'||id==='parts',total=id==='ten'?10:Math.max(start,n);
   const left=total<=10?62:5;
   for(let i=0;i<(total>10?20:10);i++){
    const x=left+(i%5)*20+(i>=10?109:0),y=25+(Math.floor(i/5)%2)*20;
    fig+=rect(x,y,20,20);
    if(i<(subtract?n:start))fig+=dot(x+10,y+10,6);
    else if(i<total)fig+=subtract?cross(x+10,y+10):rect(x+5,y+5,10,10,amber);
   }
   desc=subtract?start+' spaces used, '+(start-n)+' crossed out, '+n+' left.':
    start+' dots with '+(total-start)+' squares added.';
  }else if(id==='line'){
   fig=line(12,49,212,49);
   for(let i=0;i<=10;i++)fig+=line(12+i*20,44,12+i*20,54)+label(12+i*20,72,i,13);
   for(let i=a;i<n;i++)fig+='<path d="M'+(12+i*20)+' 41 q10 -25 20 0 l-6 -3" stroke="'+amber+'" stroke-width="2" fill="none"/>';
   fig+=dot(12+a*20,49,4)+dot(12+n*20,49,4);desc='Start at '+a+', move right '+b+' spaces to '+n+'.';
  }else if(id==='story'||id==='box'){
   const left=Math.max(30,Math.min(170,200*b/a));
   fig=rect(12,9,200,34,soft)+label(112,32,a,18)+rect(12,43,left,34)+rect(12+left,43,200-left,34,soft)+
    label(12+left/2,66,b,18)+label(12+left+(200-left)/2,66,n,18);
   desc='Whole '+a+' with parts '+b+' and '+n+'.';
  }else if(id==='tenths'){
   for(let j=0;j<10;j++)for(let i=0;i<10;i++)fig+=rect(72+i*8,4+j*8,8,8,i<a?ink:paper);
   desc=a+' of ten columns shaded, '+n+' of 100 cells.';
  }else{
   const rows=id==='groups'?a:id==='fraction'?4:b,cols=id==='groups'?b:id==='fraction'?a/4:n;
   const take=id==='fraction'?b:id==='groups'?a:1,unit=Math.min(20,210/cols,80/rows),x=112-cols*unit/2,y=44-rows*unit/2;
   for(let j=0;j<rows;j++){
    fig+=rect(x,y+j*unit,cols*unit,unit,j<take?soft:paper);
    for(let i=0;i<cols;i++){
     const dx=x+(i+.5)*unit,dy=y+(j+.5)*unit;
     fig+=j<take?dot(dx,dy,unit*.27):'<circle cx="'+dx+'" cy="'+dy+'" r="'+unit*.25+'" fill="none" stroke="'+ink+'"/>';
    }
   }
   desc=rows+' rows of '+cols+'. Count '+take+(take===1?' row.':' rows.');
  }
  return '<svg class="ws-art" role="img" aria-label="'+safe(desc)+'" viewBox="0 0 224 88" xmlns="http://www.w3.org/2000/svg">'+fig+'</svg>';
 }
 // Only supplied quantities determine the work mat. Never draw the answer.
 // Worked examples and private keys can show a complete sequence.
 // A practice table always starts from the given number alone.
 function blockSteps(c){
  if(!c.blocks||c.id==='own'||c.written)return [];
  if(columns.ids.includes(c.id))return columns.steps(c);
  const {a,b,id,n}=c,t=Math.floor(a/10),o=a%10;
  const rows=[['Start',t,o]];
  let last='Finish';
  if(id==='unbundle'){
   rows.push(['Open 1 ten',t-1,o+10]);last='Take '+b;
  }else if(id==='trade'){
   rows.push(['Add '+b,t,o+b]);last='Make 1 ten';
  }else if(id==='bridge'){
   rows.push(['Add '+(10-a),0,10],['Make 1 ten',1,0]);last='Add '+(n-10);
  }else if(id==='back'){
   rows.push(['Take '+o,1,0],['Open 1 ten',0,10]);last='Take '+(b-o);
  }else if(id==='columns'){
   if(b%10)rows.push(['Add '+b%10,t,o+b%10]);
   last='Add '+Math.floor(b/10)+(b<20?' ten':' tens');
  }else last='Add '+b;
  rows.push([last,Math.floor(n/10),n%10]);
  return rows;
 }
 function blockTable(c,example=false,i=0,editing=false){
  const start=c.blocks.start;
  const widePlaces=start>=1000?4:start>=100?3:2;
  if(widePlaces>2){
   const heads=widePlaces===4?['Thousands','Hundreds','Tens','Ones']:['Hundreds','Tens','Ones'];
   const splitStart=widePlaces===4?[Math.floor(start/1000),Math.floor(start/100)%10,Math.floor(start/10)%10,start%10]:[Math.floor(start/100),Math.floor(start/10)%10,start%10];
   const rows=[['Start',...splitStart],['My step'],['Now']];
   const cell=(label,value,unit)=>'<td>'+(value!==undefined?value:
    '<input type="text" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Problem '+(i+1)+' · '+label+' · '+unit+'"'+(editing?' readonly':'')+'>')+'</td>';
   return '<table aria-label="'+(example?'Worked steps':'Record your blocks')+'" class="ws-place'+(example?' ws-place-model':' ws-mat')+'">'+
    '<thead><tr><th scope="col">Step</th>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+heads.map((h,idx)=>cell(r[0],r[idx+1],h)).join('')+'</tr>').join('')+'</tbody></table>';
  }
  const rows=example?blockSteps(c):[['Start',Math.floor(start/10),start%10],['My step'],['Now']];
  if(!rows.length)return '';
  const tag=example?'Worked steps':'Record your blocks';
  const cell=(label,value,unit)=>'<td>'+(value!==undefined?value:
   '<input type="text" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Problem '+(i+1)+' · '+label+' · '+unit+'"'+(editing?' readonly':'')+'>')+'</td>';
  return '<table aria-label="'+tag+'" class="ws-place'+(example?' ws-place-model':' ws-mat')+'">'+
   '<thead><tr><th scope="col">Step</th><th scope="col">Tens</th><th scope="col">Ones</th></tr></thead><tbody>'+
   rows.map(([label,t,o])=>'<tr><th scope="row">'+label+'</th>'+cell(label,t,'Tens')+cell(label,o,'Ones')+'</tr>').join('')+
   '</tbody></table>';
 }
 // Model only moves justified by a built-in skill or a simple equation
 // with the result missing. Teacher-written responses stay private.
 function jumpPath(c,phase=3){
  const line=c.jumps,home=jump.home(line),{id,a,b,n}=c;
  if(!phase||c.written)return home;
  if(id==='signedOps')return phase===3?(a===n?[a]:[a,n]):[a];
  if(id==='line')return Array.from({length:1+(phase===3?b:1)},(_,i)=>a+i);
  if(id==='bridge'||id==='back')return phase===3?[a,10,n]:[a,10];
  if(phase!==3)return home;
  if(id==='ten')return b===10?[10]:[b,10];
  if(['parts','teen'].includes(id))return [a,n];
  if(id==='own'&&['+','−'].includes(c.op)&&line.start===a&&jump.point(line,n))return a===n?[a]:[a,n];
  return home;
 }
 function jumpPicture(c,phase){
  return jump.graphic(c.jumps,jumpPath(c,phase));
 }
 function jumpCaption(trail){
  if(!trail.length)return 'Choose a starting number.';
  if(trail.length===1)return 'Start at '+jump.words(trail[0])+'.';
  const steps=trail.slice(1).map((n,i)=>n-trail[i]);
  if(steps.length>2&&steps.every(s=>s===steps[0]))return jump.tally(trail)+' of '+Math.abs(steps[0])+
   (steps[0]>0?' right':' left')+' from '+jump.words(trail[0])+' to '+jump.words(trail.at(-1))+'.';
  return trail.slice(1).map((n,i)=>jump.equation(trail[i],n)).join(' · ');
 }
 function jumpBoard(c,example=false){
  const line=c.jumps,trail=jumpPath(c,example?3:0);
  const caption=example?jumpCaption(trail):(line.start===null?'Choose your start':'Start at '+jump.words(line.start))+' · Count by '+line.by;
  return '<div class="ws-jump'+(example?'':' ws-mat')+'">'+jump.graphic(line,trail)+'<span>'+safe(caption)+'</span></div>';
 }
 function groupWork(c,i,editing){
  const fields=chunks.labels(c.id).map(label=>'<label>'+label+
   '<input type="text" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="Problem '+(i+1)+' · '+label+'"'+
   (editing?' readonly':'')+'></label>').join('');
  return '<div class="ws-mat ws-group-split"><span>'+groupArt.instruction(c)+'</span>'+groupArt.draw(c,0)+
   '<div class="group-fields">'+fields+'</div></div>';
 }
 function equationWorkspace(c,i,editing){
  const eqStart=c.q===c.math&&c.math?String(c.math).split('→')[0].trim():'';
  const twoStep=Boolean(c.eqA&&c.eqA>1&&c.eqB);
  const stepRows=twoStep?['Step 1 (undo + / −)','Step 2 (isolate x)']:['Step 1 (isolate x)','Check work'];
  const field=(rowLabel,colLabel)=>'<input type="text" maxlength="24" autocomplete="off" aria-label="Problem '+(i+1)+' · '+rowLabel+' · '+colLabel+'"'+(editing?' readonly':'')+'>';
  return '<div class="ws-mat ws-sec-mat ws-eq-mat" role="group" aria-label="Equation steps workspace">'+
   '<table class="ws-sec-table"><thead><tr><th scope="col">Operation (both sides)</th><th scope="col">Resulting equation</th></tr></thead><tbody>'+
   (eqStart?'<tr class="ws-sec-given"><th scope="row">Start</th><td>'+mathMarkup(eqStart,false)+'</td></tr>':
    '<tr><th scope="row">Write equation</th><td>'+field('Write equation','Equation')+'</td></tr>')+
   stepRows.map(r=>'<tr><th scope="row">'+r+'</th><td>'+field(r,'Resulting equation')+'</td></tr>').join('')+
   '</tbody></table>'+
   '<div class="ws-sec-check">Check: substitute <em>x</em> = ________ into the original equation.</div></div>';
 }
 function ratioWorkspace(c,i,editing){
  const hasGiven=c.id==='ratioRate'&&Number.isFinite(c.a)&&Number.isFinite(c.b)&&c.a>0&&c.b>0;
  const unitRate=hasGiven&&c.a>=c.b&&c.a%c.b===0&&c.b<=8&&c.a/c.b>=3;
  const h1=unitRate?'Total':'First quantity',h2=unitRate?'Units':'Second quantity';
  const cell=label=>'<input type="text" maxlength="14" autocomplete="off" aria-label="Problem '+(i+1)+' · Ratio table · '+label+'"'+(editing?' readonly':'')+'>';
  const body=hasGiven?
   '<tr class="ws-sec-given"><td>'+safe(c.a)+'</td><td>'+safe(unitRate?c.b:c.a+1)+'</td></tr>'+
   '<tr><td>'+cell(h1+' target')+'</td><td>'+safe(unitRate?1:(c.a+1)*c.b)+'</td></tr>':
   '<tr><td>'+cell('Row 1 · '+h1)+'</td><td>'+cell('Row 1 · '+h2)+'</td></tr>'+
   '<tr><td>'+cell('Row 2 · '+h1)+'</td><td>'+cell('Row 2 · '+h2)+'</td></tr>';
  return '<div class="ws-mat ws-sec-mat ws-ratio-mat" role="group" aria-label="Ratio table workspace">'+
   '<table class="ws-sec-table"><thead><tr><th scope="col">'+h1+'</th><th scope="col">'+h2+'</th></tr></thead><tbody>'+body+'</tbody></table>'+
   '<div class="ws-sec-check">Scale factor: × or ÷ ________</div></div>';
 }
 function decimalWorkspace(c,i,editing){
  const cell=(row,col)=>'<td><input type="text" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Problem '+(i+1)+' · '+row+' · '+col+'"'+(editing?' readonly':'')+'></td>';
  const rows=['First','Second','Result'].map(r=>'<tr><th scope="row">'+r+'</th>'+cell(r,'Ones')+'<td class="ws-dec-dot" aria-hidden="true">.</td>'+cell(r,'Tenths')+cell(r,'Hundredths')+'</tr>').join('');
  return '<table aria-label="Decimal place-value chart" class="ws-place ws-mat ws-dec-mat">'+
   '<thead><tr><th scope="col">Line</th><th scope="col">Ones</th><th scope="col" class="ws-dec-dot">.</th><th scope="col">Tenths</th><th scope="col">Hundredths</th></tr></thead><tbody>'+rows+'</tbody></table>';
 }
 function coordinateGrid(range=5){
  const n=Math.max(2,Math.min(10,Math.floor(range)||5));
  const pad=22,span=180,size=pad*2+span,step=span/(n*2),mid=pad+span/2;
  let lines='',ticks='';
  for(let k=-n;k<=n;k++){
   const p=mid+k*step;
   if(k!==0){
    lines+='<line x1="'+pad+'" y1="'+p+'" x2="'+(pad+span)+'" y2="'+p+'" stroke="#c5d6cf" stroke-width="0.8"/>'+
     '<line x1="'+p+'" y1="'+pad+'" x2="'+p+'" y2="'+(pad+span)+'" stroke="#c5d6cf" stroke-width="0.8"/>';
   }
   if(k!==0&&(n<=5||k%2===0)){
    ticks+='<text x="'+p+'" y="'+(mid+12)+'" text-anchor="middle" fill="#214b43" font-size="8.5">'+k+'</text>'+
     '<text x="'+(mid-7)+'" y="'+(mid-k*step+3)+'" text-anchor="end" fill="#214b43" font-size="8.5">'+k+'</text>';
   }
  }
  const axes='<line x1="'+(pad-6)+'" y1="'+mid+'" x2="'+(pad+span+6)+'" y2="'+mid+'" stroke="#164b45" stroke-width="1.6"/>'+
   '<line x1="'+mid+'" y1="'+(pad-6)+'" x2="'+mid+'" y2="'+(pad+span+6)+'" stroke="#164b45" stroke-width="1.6"/>'+
   '<text x="'+(pad+span+11)+'" y="'+(mid+3)+'" fill="#164b45" font-size="10" font-weight="700">x</text>'+
   '<text x="'+mid+'" y="'+(pad-10)+'" text-anchor="middle" fill="#164b45" font-size="10" font-weight="700">y</text>'+
   '<text x="'+(mid-5)+'" y="'+(mid+11)+'" text-anchor="end" fill="#214b43" font-size="8.5">0</text>';
  return '<svg class="ws-mat ws-coord-mat" role="img" aria-label="Coordinate plane workspace from negative '+n+' to '+n+' on x and y axes" viewBox="0 0 '+size+' '+size+'" xmlns="http://www.w3.org/2000/svg">'+
   '<rect x="'+pad+'" y="'+pad+'" width="'+span+'" height="'+span+'" fill="white" stroke="#4b6e66"/>'+lines+axes+ticks+'</svg>';
 }
 function workspace(c,index=0,editing=true){
  const {id,a,b}=c;
  const box=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="white" stroke="#4b6e66"/>';
  const mark=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#214b43" font-size="13">'+t+'</text>';
  let pic='',name='';
  if(chunks.allIds.includes(id))return groupWork(c,index,editing);
  if(id==='digits')return digits.chart(c.digits,index,editing?'preview':'print');
  if(unknowns.ids.includes(id))return unknowns.diagram(c,0,'ws-mat ws-unknown');
  if(['pairs','doubles','nearDoubles'].includes(id))return paired.graphic(paired.aligned(0,0),0,'ws-mat');
  if(id==='strips')return stripBoard(c);
  if(id==='jumps')return jumpBoard(c);
  if(id==='blocks')return blockTable(c,false,index,editing);
  if(id==='decimalAdd'||id==='decimalSubtract')return decimalWorkspace(c,index,editing);
  if(id==='linearEq')return equationWorkspace(c,index,editing);
  if(id==='ratioRate')return ratioWorkspace(c,index,editing);
  if(id==='coordinate')return coordinateGrid(c.range||5);
  if(id==='signedOps'){
   const start=Number.isFinite(a)?a:0;
   const line={min:-10,max:10,by:1,start};
   return '<div class="ws-jump ws-mat">'+jump.graphic(line,[start])+'<span>Start at '+safe(jump.words(start))+' · Mark your jump on the number line</span></div>';
  }
  if(id==='equivalentScale'||id==='mixedImproper'||id==='fractionOps'){
   name='Fraction workspace bars';
   const den=b>=2&&b<=12?b:0;
   let ticks='';
   if(den)for(let k=1;k<den;k++){
    const tx=10+k*240/den;
    ticks+='<line x1="'+tx+'" y1="6" x2="'+tx+'" y2="26" stroke="#8aa89f" stroke-dasharray="2 2"/>';
   }
   pic=box(10,6,240,20)+ticks+box(10,30,240,20)+
    '<text x="10" y="56" fill="#214b43" font-size="9">0</text>'+
    '<text x="130" y="56" text-anchor="middle" fill="#214b43" font-size="9">1/2</text>'+
    '<text x="250" y="56" text-anchor="end" fill="#214b43" font-size="9">1</text>';
  }else if(id==='counters'){
   const {count,stock}=c.counters,cols=count<=5?count:Math.ceil(count/2);
   const label=(stock===null?'':stock+' counter'+(stock===1?'':'s')+' · ')+count+' groups';
   return '<div class="ws-mat ws-count-board"><strong>'+label+'</strong> · Draw dots or write counts.'+
    '<div class="ws-group-boxes" style="--group-cols:'+cols+'" aria-hidden="true">'+
    Array.from({length:count},(_,i)=>'<span>'+(i+1)+'</span>').join('')+'</div></div>';
  }
  if(!pic&&id==='line'){
   name='Number line from zero to ten';
   pic='<path d="M10 26H250" stroke="#214b43"/>';
   for(let i=0;i<=10;i++)pic+=box(9+24*i,21,1,11)+mark(10+24*i,47,i);
  }else if(!pic&&['columns','unbundle','trade',...columns.ids].includes(id)){
   name='Blank tens and ones columns';
   pic=mark(80,13,'Tens')+mark(180,13,'Ones')+box(30,18,100,36)+box(130,18,100,36);
  }else if(!pic&&['parts','ten','teen','bridge','back'].includes(id)){
   const frames=['parts','ten'].includes(id)?1:2;
   name=frames===1?'Empty ten-frame':'Two empty ten-frames';
   for(let f=0;f<frames;f++)for(let i=0;i<10;i++)pic+=box((frames===1?70:5)+f*130+i%5*24,4+Math.floor(i/5)*24,24,24);
  }else if(!pic&&(id==='box'||id==='story')){
   name='Blank whole and two parts';
   pic=box(10,3,240,25)+box(10,28,120,25)+box(130,28,120,25);
  }else if(!pic){
   const count={fraction:4,quarters:4,half:2,tenths:10,groups:a,share:b,factor:b}[id];
   name=count+' empty equal sections';
   for(let i=0;i<count;i++)pic+=box(10+i*240/count,5,240/count,46);
  }
  return '<svg class="ws-mat" role="img" aria-label="'+name+'" viewBox="0 0 260 57" xmlns="http://www.w3.org/2000/svg">'+pic+'</svg>';
 }
 function prompts(c,i,solved,editing,version=1){
  if(!c.prompts)return '';
  return '<ol class="ws-prompts'+(solved?' ws-solved':'')+'">'+c.prompts.map((p,j)=>{
   const question=longRuns(p.q,missing);
   if(solved)return '<li>'+question+' <strong>'+safe(p.answer||'Teacher review')+'</strong></li>';
   const label='Problem '+(i+1)+' · Step '+(j+1)+' · '+safe(p.q.replaceAll('□','missing number'));
   if(p.options){
    const name=(editing?'preview-':'')+'step-'+version+'-'+i+'-'+j;
    const choices=p.options.map((v,k)=>'<label><input type="radio" name="'+name+'" autocomplete="off"'+
     (editing?' disabled':'')+'><span><b>'+'ABCD'[k]+'.</b> '+longRuns(v,missing)+'</span></label>').join('');
    return '<li><fieldset class="ws-step-picks" aria-label="'+label+'"><legend>'+question+'</legend><div>'+choices+'</div></fieldset></li>';
   }
   return '<li><label>'+question+'<input type="text" maxlength="48" autocomplete="off" aria-label="'+label+'"'+
    (editing?' readonly':'')+(c.customPrompts?'':' inputmode="numeric"')+'></label></li>';
  }).join('')+'</ol>';
 }
 function demoArt(c){
  if(!c.pictureId)return '';
  return visual({...c,id:c.pictureId});
 }
 // Large-number demonstrations already give the named trade and the
 // first computation in the method. Keep any teacher-written comparison.
 function firstMove(c){
  return digits.wide.ids.includes(c.id)&&c.explain?'':digits.modelStart(c);
 }
 function teachingExample(c,i,editing=false){
  const expression=c.stripTask&&c.q===c.math?'<span role="img" aria-label="'+safe(c.reading)+'">'+fractionNotation(c.q)+'</span>':
   (richMathSkills.has(c.id)&&c.q===c.math)||richMathPattern.test(c.q)?mathMarkup(c.q,!c.rank):missing(c.q);
  const pair=c.comparison;
  const link=pair?'<div class="ws-compare"><strong>Compare</strong><div><b>A. '+missing(pair.first)+'</b><b>B. '+missing(pair.second)+'</b></div>'+safe(pair.ask)+'</div>':
   c.tile?'<div>'+missing(c.math)+'</div>':'';
  return '<div class="ws-example ws-demo" data-at="'+i+'"><div>'+
   '<div class="ws-label">Worked example · Before problem '+(i+1)+'</div>'+
   (editing?'<button class="edit-demo" data-edit-demo="'+i+'" aria-haspopup="dialog" aria-label="Edit example before problem '+(i+1)+'">Edit example</button>':'')+
   '<div>'+expression+'</div>'+(c.cue?'<div class="ws-first"><strong>Start</strong> · '+safe(c.cue)+'</div>':'')+
   link+firstMove(c)+(c.explain?'<div>'+safe(c.explain)+'</div>':'')+'<b>'+safe(c.proof)+'</b><div>'+safe(c.method)+'</div></div>'+demoArt(c)+'</div>';
 }
 function sectionHeading(section){
  return '<div class="ws-section" data-start="'+section.start+'"><div role="heading" aria-level="2">'+safe(section.title)+'</div>'+
   (section.directions?'<div>'+safe(section.directions)+'</div>':'')+'</div>';
 }
 function worked(c){
  const custom=c.id==='own'&&c.custom;
  return '<div class="ws-example"><div><div class="ws-label">Worked example</div>'+
   (custom?'<div>'+safe(c.q)+'</div>':'')+digits.modelStart(c)+'<b>'+safe(c.proof)+'</b><div>'+safe(c.method)+'</div>'+prompts(c,0,true)+'</div>'+(c.jumps?jumpBoard(c,true):c.blocks?blockTable(c,true):visual(c))+'</div>';
 }
 function prompt(c,layout){
  if(c.stripTask&&c.q===c.math)return '<div class="ws-q ws-eq" role="img" aria-label="'+safe(c.reading)+'">'+
   fractionNotation(c.q)+'</div>'+(c.rank&&!c.options?'<div class="ws-symbol-note">Use &lt;, =, &gt; or words.</div>':'');
  if(layout==='stack'&&c.op&&c.op!=='÷'){
   return '<div class="ws-stack" role="img" aria-label="'+safe(c.math.replace('□','missing number'))+'"><span>'+c.a+'</span><span>'+c.op+' '+c.b+'</span></div>';
  }
  const useMath=(richMathSkills.has(c.id)&&c.q===c.math)||richMathPattern.test(c.q);
  const body=useMath?longRuns(c.q,s=>mathMarkup(s,!c.rank)):longRuns(c.q,missing);
  return '<div class="ws-q'+(c.q===c.math?' ws-eq':'')+'">'+body+'</div>';
 }
 function support(c,i,plan){
  const auto=!c.mat||c.mat==='auto',fixed=c.id==='own'||c.written;
  const hint=auto&&plan.guide&&i===0&&!fixed;
  const tool=auto?(hint||plan.s.support==='tools')&&!fixed?c.id:'none':c.mat==='skill'?c.id:c.mat;
  return {fixed,hint,tool:c.digits?'digits':c.strips?'strips':c.jumps?'jumps':c.blocks?'blocks':c.counters?'counters':(c.stripTask||digits.wide.ids.includes(c.id))&&tool===c.id?'none':tool};
 }
 function counterKey(c){
  if(!c.counters||c.written||c.id==='own')return '';
  const {count,stock}=c.counters;
  return count+' groups of '+(stock===null?c.b:stock/count)+'.'+(c.id==='fraction'?' Count '+c.b+' groups.':'');
 }
 const stepLabel=c=>({together:'Together',turn:'Your turn',review:'Review',exit:'Exit check'})[c.step]||'';
 function keyAnswer(c){
  const letter=c.options&&!c.written?'ABCD'[c.correct[0]]+' · ':'';
  return letter+String(c.n)+(c.signName?' ('+c.signName+')':'')+(c.unit==='%'?'%':c.unit?' '+c.unit:'');
 }
 function options(c,i,version,editing){
  const label=c.multiple?'Select all that apply':'Choose one';
  const name='pick-'+(version||1)+'-'+i;
  const values=c.options.map((x,j)=>{
   const letter='ABCD'[j];
   const spoken=c.rank?' aria-label="'+letter+' · '+fractions.relationNames[fractions.signs.indexOf(x)]+'"':'';
   return '<label><input type="'+(c.multiple?'checkbox':'radio')+'" name="'+name+'" autocomplete="off"'+spoken+(editing?' disabled':'')+'>'+
    '<span><strong>'+letter+'</strong> · '+longRuns(x,missing)+'</span></label>';
  }).join('');
  return '<fieldset class="ws-pick" aria-label="'+label+' · Problem '+(i+1)+' · '+safe(c.stripTask&&c.reading||c.q.replace('□','missing number'))+'"><legend>'+label+'</legend>'+
   '<div class="'+(c.written?'ws-text-picks':'ws-number-picks')+'">'+values+'</div></fieldset>';
 }
 function pairedNotes(c){
  const notes=coaching.pair(c);
  if(!notes)return '';
  return '<div class="ws-pair-notes">'+[['Ask first',notes.ask],['Model',notes.example],
   ['Compare',notes.compare],['Look for',notes.practice]].map(([title,line])=>
    '<div><strong>'+title+'</strong> · '+safe(line)+'</div>').join('')+'</div>';
 }
 function card(c,i,plan,key,editing,wide=false,page={}){
  const {fixed,hint,tool}=support(c,i,plan);
  const percent=c.unit==='%';
  const answer=keyAnswer(c);
  const controls=editing&&!page.preview&&!(plan.number>1)?'<div class="ws-edit">'+
   (fixed||c.customPrompts||c.customChoices?'':'<button type="button" aria-label="Keep problem '+(i+1)+'" aria-pressed="'+plan.s.items[i][3]+'" data-act="keep-item" data-arg="'+i+'">'+(plan.s.items[i][3]?'Kept':'Keep')+'</button>'+
   '<button type="button" aria-label="Swap problem '+(i+1)+'" data-act="swap-item" data-arg="'+i+'" '+(plan.s.items[i][3]?'disabled':'')+'>Swap</button>')+
   (c.hideHelp?'<span class="ws-hidden-help">Help hidden</span>':'')+'<button type="button" class="edit-row" aria-label="Edit problem '+(i+1)+'" data-act="edit-row" data-arg="'+i+'">Edit</button></div>':'';
  const num='<span class="ws-num">'+(i+1)+'</span>';
  const label=stepLabel(c);
  const marker=label&&label!==c.section?.title?'<span class="ws-step">'+num+' '+label+'</span>':num;
  const cue=c.tip||c.cue;
  const promptForTeacher=label&&cue?'<span class="ws-teach"><strong>'+(c.step==='together'?'Prompt':'If stuck')+'</strong> · '+safe(cue)+'</span>':'';
  // The two printed cards share a single response. Prompts stay beside
  // the question and the next page repeats it for the final answer.
  const first=page.splitStep==='steps',last=page.splitStep==='answer';
  const note=last?'<span class="ws-next">Problem '+(i+1)+' continued</span>':'';
  const follow=first?'<p class="ws-next">'+(key?'Final answer for':'Finish')+' problem '+(i+1)+' on the next page.</p>':'';
  let work;
  if(key){
   const method=first?'':'<b>'+longRuns(answer)+'</b><div>'+safe(c.proof)+'</div><span>'+safe(c.method)+'</span>';
   const mat=last?'':chunks.allIds.includes(tool)?'<div class="ws-group-key">'+groupArt.draw(c,3)+'</div>':
    c.digits?digits.chart(digits.completed(c),i,'key'):c.stripTask||c.strips?stripBoard(c,true):c.jumps?jumpBoard(c,true):c.blocks?blockTable(c,true):'';
   const guide=last?'':(counterKey(c)?'<div class="ws-group-key">'+counterKey(c)+'</div>':'')+prompts(c,i,true)+promptForTeacher;
   const talk=first||!c.choiceQuestions?'':'<div class="ws-choice-talk"><strong>Ask about a choice</strong>'+
    c.choiceQuestions.map((q,j)=>'<p><strong>'+('ABCD'[j])+'. '+safe(c.options[j])+'</strong> '+safe(q)+'</p>').join('')+'</div>';
   work='<div class="ws-solution">'+method+mat+guide+'</div>'+(first?'':pairedNotes(c))+talk;
  }else{
   const tip=!last&&(c.tip||hint)?'<div class="ws-hint"><strong>'+(hint?'Together':'Hint')+'</strong> · '+longRuns(c.tip||c.cue)+'</div>':'';
   const mat=tool!=='none'?workspace({...c,id:tool},i,editing):'';
   const steps=prompts(c,i,false,editing,plan.number);
   const aids=last?'':c.decision?steps+mat:mat+steps;
   const paper=first?'':writing.area(plan.s,c,i,editing);
   const place=page.sidePad&&aids&&paper?'<div class="ws-pad-pair"><div>'+aids+'</div>'+paper+'</div>':aids+paper;
   const response=first?'':c.options?options(c,i,plan.number,editing):
    '<label class="ws-response"><span>Answer</span><input type="text" '+(c.written||c.rank?'maxlength="36"':'maxlength="12" inputmode="numeric"')+' autocomplete="off" aria-label="Problem '+(i+1)+' · '+safe(c.stripTask&&c.reading||c.q.replace('□','missing number'))+' · Answer'+(percent?' in percent':'')+'"'+(editing?' readonly':'')+'>'+(percent?'%':'')+'</label>';
   work=tip+place+response;
  }
  return '<div class="ws-item"'+(wide?' data-wide':'')+'><div class="ws-index">'+marker+note+(last?'':controls)+'</div>'+
   prompt(c,key?'row':plan.s.layout)+work+follow+'</div>';
 }
 function pages(plan,key=false,editing=false){
  const total=plan.pages.length;
  const s=plan.s;
  const instructions=plan.cards.some(c=>c.step==='turn')?
   'Let the learner start each “Your turn” problem. If needed, model one step, repeat it together, then ask for another try without a cue.':
   'Ask how the learner started. Model one step, hide the solution, then retry the whole problem.';
  return '<div class="ws-copy ws-'+s.size+' ws-'+s.columns+' ws-'+s.space+' ws-'+s.font+(key?' ws-key':'')+'">'+plan.pages.map((page,j)=>{
   const width=sections.width(s),tracks=page.model?['max-content']:[];
   const anchor=plan.cards[page.start];
   const rows=page.demoPage?(anchor.section?sectionHeading(anchor.section):'')+teachingExample(anchor.demo,page.start,editing&&!(plan.number>1)):
    !plan.parts?page.cards.map((c,i)=>card(c,page.start+i,plan,key,editing,false,page)).join(''):
    sections.rows(page.cards,width).map(({at,n,section})=>{
     const heading=page.splitStep!=='answer'&&section&&(!at||section.start===at+page.start)?sectionHeading(section):'';
     const demo=page.cards[at].demo&&(!page.skipDemo||at)?teachingExample(page.cards[at].demo,page.start+at,editing&&!(plan.number>1)):'';
     if(demo)tracks.push('max-content');
     if(heading)tracks.push('max-content');
     tracks.push('auto');
     return heading+demo+page.cards.slice(at,at+n).map((c,k)=>card(c,page.start+at+k,plan,key,editing,n===1&&width===2,page)).join('');
    }).join('');
   const name='<div class="ws-name"><span>Name</span><input aria-label="Name" maxlength="36" autocomplete="off"'+(editing?' readonly':'')+'><span>Date</span><input aria-label="Date" maxlength="14" autocomplete="off"'+(editing?' readonly':'')+'></div>';
   const label=(key?'Teacher key · Private':'Math practice')+(plan.number?' · Version '+plan.number:'');
   const heading='<div class="ws-band"><span>'+label+'</span><span>'+plan.code+' &nbsp; / &nbsp; '+(j+1)+' of '+total+'</span></div>';
   return '<div class="ws-page'+(page.tight?' ws-tight':'')+'">'+heading+'<div role="heading" aria-level="1" class="ws-title">'+safe(plan.title)+'</div>'+
    (key?'<p class="ws-instruction">'+instructions+'</p>':
     (s.nameLine?name:'')+'<p class="ws-instruction">'+safe(plan.directions)+'</p>')+
    '<div class="ws-grid"'+(plan.parts&&(plan.parts.length||page.cards.some(c=>c.demo))&&page.cards.length>1?' style="--ws-tracks:'+tracks.join(' ')+'"':'')+'>'+(page.model?worked(page.model):'')+rows+'</div>'+
    '<div class="ws-bottom"><span>AlloFlow Packets</span><span>'+(key?'Worked solutions':'Practice · '+plan.code)+'</span></div></div>';
  }).join('')+'</div>';
 }
 function file(plan,key,css){
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
   '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">'+
   '<title>'+safe(plan.title)+(key?' · Teacher key':' · Practice')+'</title><style>body{margin:0;background:#e8eee9}'+css+'</style></head>'+
   '<body><main>'+pages(plan,key)+'</main></body></html>';
 }
 return {writing,card,demoArt,teachingExample,fractionNotation,mathMarkup,coordinateGrid,stripBoard,pages,file,visual,workspace,support,safe,keyAnswer,counterKey,blockSteps,stepLabel,jumpPath,jumpPicture,jumpCaption,jumpBoard};
})();
if(typeof module==='object'&&module.exports)module.exports=SheetView;
