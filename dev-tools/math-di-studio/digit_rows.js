// A column workspace uses only the public equation and the teacher's choice
// of layout. Neither its width nor its empty cells depend on the solution.
const DigitRows=(()=>{
 const wide=typeof module==='object'&&module.exports?require('./wide_numbers.js'):WideNumbers;
 const skills=[...wide.ids,'line','parts','ten','teen','bridge','back','story','box','doubles','nearDoubles',
  'trade','columns','columnSubtract','regroupAdd','unbundle','regroupSubtract','startMinus','missingTake'];
 const places=['Thousands','Hundreds','Tens','Ones'];
 const short=['Th','H','T','O'];
 const names=['Regrouping marks','First number','Second number','Result'];
 const check=(ok,msg='Choose place-value columns for a whole-number addition or subtraction problem.')=>{if(!ok)throw Error(msg)};
 function equation(c){
  const m=c.math?.match(/^(\d{1,4}|□) ([+−]) (\d{1,4}|□) = (\d{1,4}|□)$/);
  if(!m||![m[1],m[3],m[4]].includes('□'))return null;
  return {op:m[2],values:[m[1],m[3],m[4]].map(v=>v==='□'?null:v)};
 }
 function settings(c,raw={}){
  const m=equation(c);
  check(m&&(skills.includes(c.id)||c.id==='own'));
  check(raw&&typeof raw==='object'&&!Array.isArray(raw));
  const {mode='aligned',width=0}=raw;
  check(['aligned','copy'].includes(mode)&&[0,2,3,4].includes(width));
  if(width)check(m.values.every(v=>v===null||v.length<=width)&&String(c.n).length<=width,
   'Use more columns so every number fits, or choose Automatic.');
  return {mode,width};
 }
 function layout(c,raw){
  const {op,values}=equation(c)||{};
  const {mode,width}=settings(c,raw);
  const known=Math.max(...values.map(v=>v?.length||0));
  // On typed equations allow one more place if a sum or a starting number
  // could cross ten, a hundred or a thousand. Generated sums fit the range of the given first number.
  const mayGrow=op==='+'?values[2]===null:values[0]===null;
  const count=width||(c.id==='own'?Math.max(2,Math.min(4,known+Number(mayGrow))):Math.max(2,known));
  return {count,op,given:mode==='copy'?[null,null,null]:values};
 }
 // Calculate one completed example for the teacher key or an explicit model.
 // Never call this to build the learner's practice surface.
 function stages(c){
  const {op,values}=equation(c);
  const {count}=c.digits||layout(c);
  const where=values.indexOf(null),complete=values.map(v=>v??String(c.n));
  const words=['thousand','hundred','ten','one'].slice(-count);
  const say=(n,i)=>n+' '+words[i]+(n===1?'':'s');
  const name=i=>places.slice(-count)[i];
  const digits=complete.map(n=>[...n.padStart(count,'0')].map(Number));
  const [first,second]=digits;
  const marks=Array(count).fill(''),answer=Array(count).fill(' ');
  const initial={count,op,given:values.slice()};
  const slides=[{title:'Line up the places',words:'Keep ones under ones and tens under tens. Start on the right.',spec:initial}];
  if(where!==2){
   // Reorder only facts that are already public. Keep the answer hidden
   // until the last place and put it back in the original equation.
   const addBack=op==='−'&&where===0;
   const [a,b,total]=values;
   const known=addBack?[total,b]:op==='+'?[total,a??b]:[a,total];
   const sign=addBack?'+':'−';
   const reason=addBack?'Add what was taken to what is left.':op==='+'?'Subtract the known part from the total.':'Subtract what is left from the start.';
   const title=addBack?'Find the start':op==='+'?'Find the missing part':'Find the amount taken';
   const line=known.join(' '+sign+' ')+' = □';
   const inverse=stages({id:'own',math:line,n:c.n,digits:{count}});
   slides[0]={title:'Find the box',words:'Name the missing number. Is it a part or the whole?',spec:initial};
   slides.push({title,words:reason+' '+line+'.',spec:inverse[0].spec,inverse:true});
   slides.push(...inverse.slice(1,-1));
   const end=inverse.at(-1);
   slides.push({title:'Put the number back',words:end.words+' Put '+c.n+' in the box and read the original equation.',
    spec:{count,op,given:complete,marks:regrouped(op,complete,count)}});
   return slides;
  }
  const snapshot=()=>({count,op,given:[complete[0],complete[1],answer.join('')],marks:marks.slice()});
  let carry=0;
  for(let i=count-1;i>=0;i--){
   if(i<count-Math.max(...complete.map(n=>n.length)))break;
   const extra=carry,x=first[i],y=second[i];
   let explain='',v;
   if(op==='+'){
    const sum=x+y+extra;
    carry=Number(sum>=10);v=sum%10;
    explain=x+' + '+y+(extra?' + 1':'')+' = '+sum+'. Write '+v+' in the '+name(i).toLowerCase()+' place.';
    if(carry){
     check(i>0);marks[i-1]='1';
     explain+=' Record one '+words[i-1]+' above the next column.';
    }
   }else{
    if(x<y){
     let from=i-1;
     while(from>=0&&first[from]===0)from--;
     check(from>=0);
     // Trade one place at a time. A zero between the donor and the
     // current place receives ten and then passes one on, leaving nine.
     for(let col=from;col<i;col++){
      first[col]--;first[col+1]+=10;
      marks[col]=String(first[col]);marks[col+1]=String(first[col+1]);
      explain+='Trade one '+words[col]+' for ten '+words[col+1]+'s. ';
     }
    }
    v=first[i]-y;
    explain+=first[i]+' − '+y+' = '+v+'. Write '+say(v,i)+'.';
   }
   const leading=i<count-complete[2].length;
   answer[i]=leading?' ':String(v);
   if(leading)explain=explain.replace(/Write 0[^.]*\./,'No leading zero is needed.');
   slides.push({title:name(i),words:explain,spec:snapshot()});
  }
  check(answer.join('').trim()===complete[2]);
  return slides;
 }
 function regrouped(op,values,count){
  const [a,b,n]=values;
  return stages({id:'own',math:a+' '+op+' '+b+' = □',n,digits:{count}}).at(-1).spec.marks;
 }
 const completed=c=>stages(c).at(-1).spec;
 function rows(spec){
  const {count,op,given}=spec;
  let next=0;
  return [null,...given].map((value,j)=>{
   const digits=!j&&spec.marks?spec.marks:value?.padStart(count,' ');
   const cells=places.slice(-count).map((name,k)=>({
    id:digits?null:next++,label:names[j]+', '+name.toLowerCase(),place:name,
    value:digits?digits[k].trim():'',short:short[4-count+k],limit:j?1:2
   }));
   return {label:['Marks','First',op,'Result'][j],name:names[j],cells};
  });
 }
 function info(spec){
  const fields=rows(spec).flatMap(row=>row.cells).filter(c=>c.id!==null);
  return {title:'Place-value columns',digits:spec,parts:fields.map(c=>c.label)};
 }
 const instruction=spec=>(spec.given.every(v=>v===null)?
  'Line up the numbers. Start with the ones.':'Fill the empty row. Start with the ones.')+
  ' Use Marks to regroup. Give your final answer below.';
 const follow=spec=>spec.count>2?'Start with the ones column. Show any trades, then check using the opposite operation.':spec.op==='+'?'Read the ones column. Did you make a new ten? Where did you record it?':
  'Read the ones column. Did you open a ten? If you did, what changed in the tens column?';
 // Keep the spoken column name in every field label. The four short
 // headers stay readable when the table is narrower than a workbook page.
 function chart(spec,i,mode,entries=[]){
  const list=rows(spec),entered=mode==='record',digital=mode==='student',simple=mode==='print';
  const given=spec.given.every(x=>x===null)?'Copy the numbers.':'Fill the empty row.';
  const problem='Problem '+(i+1);
  const op=spec.op==='+'?'Addition':'Subtraction';
  const field=(cell,j,k)=>{
   const {id,label,value,limit}=cell;
   if(id===null)return '<td class="digit-given">'+value+'</td>';
   const name=problem+' · '+label;
   const text=entered&&/^\d{1,2}$/.test(entries[id])?entries[id]:'';
   if(entered)return '<td class="digit-written" aria-label="'+name+' · '+(text||'blank')+'">'+text+'</td>';
   const attrs=digital?' id="digit-'+(i+1)+'-'+id+'" data-save data-col="'+k+'" data-line="'+j+'" data-digit="'+label+'"':'';
   const box=digital||simple?'<input type="text" inputmode="numeric" autocomplete="off" maxlength="'+limit+
    '" aria-label="'+name+'"'+attrs+'>':'';
   return '<td class="digit-empty">'+box+'</td>';
  };
  const head=list[0].cells.map(cell=>'<th scope="col" aria-label="'+cell.place+'">'+
   '<span class="digit-short" aria-hidden="true">'+cell.short+'</span><span class="digit-long">'+cell.place+'</span></th>').join('');
  const body=list.map(({cells,label,name},j)=>'<tr><th scope="row" aria-label="'+name+(j===2?', '+(spec.op==='+'?'plus':'minus'):'')+'">'+
   label+'</th>'+cells.map((cell,k)=>field(cell,j,k)).join('')+'</tr>').join('');
  const label=op+' in columns · '+(mode==='model'?'Worked example':problem)+(entered?' · Student work':'');
  const table='<table class="digit-table digit-cols-'+spec.count+'" aria-label="'+label+'"><thead><tr><td></td>'+head+
   '</tr></thead><tbody>'+body+'</tbody></table>';
  if(mode==='model')return '<div class="digit-model">'+table+'</div>';
  if(mode==='key')return '<div class="ws-digits digit-solution">'+table+'</div>';
  if(entered)return '<div class="digit-record">'+table+'</div>';
  if(!digital)return '<div class="ws-mat ws-digits"><div class="digit-instructions">'+given+' Use Marks to regroup.</div>'+table+'</div>';
  return '<div class="digit-board" data-count="'+spec.count+'"><p class="small digit-instructions">'+instruction(spec)+'</p>'+
   '<div class="digit-view js"></div><div class="digit-sheet">'+table+'</div>'+
   '<div class="digit-actions js"></div><p class="digit-status small js" role="status" aria-atomic="true"></p></div>';
 }
 // For the projector send one visible fact only. No form controls, input
 // history, or hidden key values belong on the class display.
 function picture(spec){
  const w=480,x=105,col=(w-x-10)/spec.count;
  const labels=[],cells=[];
  const label=(x,y,t,size=26,bold=false)=>'<text x="'+x+'" y="'+y+'" fill="#173e36" font-size="'+size+
   '" font-weight="'+(bold?'700':'500')+'" text-anchor="middle">'+t+'</text>';
  const list=rows(spec);
  list[0].cells.forEach((cell,k)=>cells.push(label(x+(k+.5)*col,34,cell.short,24,true)));
  for(const [j,row] of list.entries()){
   const y=48+j*67;
   cells.push(label(52,y+40,row.label,j===2?34:22,true));
   const spoken=[];
   for(const [k,cell] of row.cells.entries()){
    const value=cell.value;
    cells.push('<rect x="'+(x+k*col)+'" y="'+y+'" width="'+(col-4)+'" height="61" rx="7" stroke="#215d50" stroke-width="2" fill="'+
     (value?'#e1f0e9':'#fff')+'"/>');
    if(value)cells.push(label(x+(k+.5)*col-2,y+43,value,35,true));
    spoken.push(cell.place+' '+(value||'blank'));
   }
   labels.push(row.name+' '+spoken.join(', '));
  }
  const desc=(spec.op==='+'?'Addition. ':'Subtraction. ')+labels.join('. ')+'.';
  return '<svg role="img" aria-label="'+desc+'" viewBox="0 0 480 320" xmlns="http://www.w3.org/2000/svg">'+
   '<g font-family="Arial, sans-serif">'+cells.join('')+'</g></svg>';
 }
 function modelStart(c){
  if(!c.digits)return '';
  const steps=stages(c);
  return '<div class="ws-digit-start">'+steps[1].words.replace(/\d+ [−+] \d+(?: \+ 1)? = \d+/g,t=>t.replaceAll(' ',' '))+'</div>';
 }
 return {wide,modelStart,skills,equation,settings,layout,info,stages,completed,instruction,rows,chart,picture,follow};
})();
if(typeof module==='object'&&module.exports)module.exports=DigitRows;
