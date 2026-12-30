// This renderer runs in the builder. Only rendered public content, empty
// fields and the standalone student controls cross into the digital file.
const DigitalSheet=(()=>{
 const chunks=typeof module==='object'&&module.exports?require('./group_tasks.js'):GroupTasks;
 const groupArt=typeof module==='object'&&module.exports?require('./group_art.js'):GroupArt;
 const digits=typeof module==='object'&&module.exports?require('./digit_rows.js'):DigitRows;
 const unknowns=typeof module==='object'&&module.exports?require('./missing_amounts.js'):MissingAmounts;
 const paired=typeof module==='object'&&module.exports?require('./paired_rows.js'):PairedRows;
 const columns=typeof module==='object'&&module.exports?require('./column_tasks.js'):ColumnTasks;
 const strip=typeof module==='object'&&module.exports?require('./strip_markup.js'):StripMarkup;
 const jump=typeof module==='object'&&module.exports?require('./jump_line.js'):JumpLine;
 const place=typeof module==='object'&&module.exports?require('./place_value.js'):PlaceValue;
 // Canonical matKind enum coordinated with packets_results_reader.js (math-work/1).
 function matKindFor(c,tool){
  const t=tool&&tool!=='none'?tool:c?.id||'';
  if(t==='digits'||digits.wide.ids.includes(c?.id))return 'digit_columns';
  if(t==='strips'||['makeWhole','equivalent','compareHalf','equivalentScale','mixedImproper','fractionOps','fraction','quarters','half','tenths'].includes(t)||['makeWhole','equivalent','compareHalf','equivalentScale','mixedImproper','fractionOps','fraction','quarters','half','tenths'].includes(c?.id))return 'fraction_bars';
  if(t==='blocks'||['columns','trade','unbundle','decimalAdd','decimalSubtract',...columns.ids].includes(t)||['columns','trade','unbundle','decimalAdd','decimalSubtract',...columns.ids].includes(c?.id))return 'place_value';
  if(['fiveGroups','splitTimes','areaTwoDigit'].includes(t)||['fiveGroups','splitTimes','areaTwoDigit'].includes(c?.id))return 'area_model';
  if(t==='jumps'||['line','signedOps','ratioRate'].includes(t)||['line','signedOps','ratioRate'].includes(c?.id))return 'number_line';
  if(t==='counters'||['groups','share','factor','shareTens','shareTrade','shareRemainders','shareThreeDigit','startDivide','missingGroups'].includes(t)||['groups','share','factor','shareTens','shareTrade','shareRemainders','shareThreeDigit','startDivide','missingGroups'].includes(c?.id))return 'equal_groups';
  if(t==='linearEq'||c?.id==='linearEq')return 'balance_scale';
  if(['story','box','startMinus','missingTake','written'].includes(t)||['story','box','startMinus','missingTake','written'].includes(c?.id))return 'word_problem';
  if(['parts','ten','teen','bridge','back','pairs','doubles','nearDoubles'].includes(t)||['parts','ten','teen','bridge','back','pairs','doubles','nearDoubles'].includes(c?.id))return 'ten_frame';
  return 'word_problem';
 }
 function words(text){
  const fractions={2:['half','halves'],3:['third','thirds'],4:['fourth','fourths'],5:['fifth','fifths'],
   6:['sixth','sixths'],7:['seventh','sevenths'],8:['eighth','eighths'],9:['ninth','ninths'],
   10:['tenth','tenths'],11:['eleventh','elevenths'],12:['twelfth','twelfths'],100:['hundredth','hundredths']};
  const ops={'□':'missing number','+':'plus','−':'minus','×':'times','÷':'divided by','=':'equals','%':'percent',
   '<':'less than','>':'greater than','≤':'less than or equal to','≥':'greater than or equal to','²':'squared','³':'cubed'};
  return text.replace(/\b(\d+)\/(\d+)\b/g,(_,a,b)=>a+' '+(fractions[b]?.[a==='1'?0:1]||'over '+b))
   .replace(/\b(\d+)\.(\d+)\b/g,(_,a,b)=>a+' point '+b.split('').join(' '))
   .replace(/([\d□])\s*-\s*(?=[\d□])/g,'$1 minus ')
   .replace(/[\d□]\s*\/\s*(?=[\d□])/g,t=>t[0]+' divided by ')
   .replace(/[□+−×÷=%<>≤≥²³]/g,s=>' '+ops[s]+' ').replace(/\s+/g,' ').replace(/ +([.?,!])/g,'$1').trim();
 }
 // Both ends of a saved worksheet use this description. A marked space
 // on a number line means something different from a space in a ten-frame.
 function matInfo(c,tool){
  if(chunks.allIds.includes(tool))return {title:chunks.label(tool),parts:chunks.labels(tool),groupTask:true};
  if(tool==='digits')return digits.info(c.digits||digits.layout(c));
  if(unknowns.ids.includes(tool))return {title:unknowns.division(tool)?'Equal groups':'Before and after',parts:unknowns.labels(tool)};
  if(['pairs','doubles','nearDoubles'].includes(tool))return {title:'Pair the rows',paired:true,count:20};
  if(tool==='strips')return strip.info(c);
  if(tool==='jumps')return {title:jump.title(c.jumps),jumps:true,...c.jumps};
  if(tool==='blocks'){
   const places=place.placesFor(c.blocks.start);
   const title=places===4?'Thousands, hundreds, tens and ones':places===3?'Hundreds, tens and ones':'Tens and ones';
   return {title,blocks:true,start:c.blocks.start,...(places>2?{places}:{})};
  }
  if(tool==='counters')return {title:c.counters.count+' groups',counters:true,...c.counters,limit:20};
  if(tool==='none')return {count:0,title:''};
  if(['decimalAdd','decimalSubtract'].includes(tool))return {title:'Decimal place values',parts:['Ones','Tenths','Hundredths']};
  if(tool==='linearEq')return {title:'Balance scale',parts:['Left side','Right side']};
  if(tool==='ratioRate')return {title:'Ratio table',parts:['First quantity','Second quantity']};
  if(['equivalentScale','mixedImproper','fractionOps'].includes(tool))return {title:'Fraction steps',parts:['Step 1','Step 2']};
  if(['columns','trade','unbundle',...columns.ids].includes(tool))return {title:'Place value',parts:['Tens','Ones']};
  if(['story','box'].includes(tool))return {title:'Whole and parts',parts:['Whole','First part','Second part']};
  const frames=['parts','ten'].includes(tool)?1:['teen','bridge','back'].includes(tool)?2:0;
  const line=tool==='line';
  const count=frames?frames*10:line?11:({fraction:4,quarters:4,half:2,tenths:10,groups:c.a,share:c.b,factor:c.b})[tool];
  const title=frames?(frames===1?'Ten-frame':'Two ten-frames'):line?'Number line from 0 to 10':count+' equal sections';
  return {title,count,frames,line};
 }
 // Resolve this once for the teacher's preview, file and return reader.
 // Authored questions and individual mat choices take priority over defaults.
 function aids(plan,i,view){
  const c=plan.cards[i],mode=plan.s.digital?.aids||'same';
  const {tool,hint,fixed}=view.support(c,i,plan);
  const coach=mode==='fade'&&!fixed&&c.mat==='auto';
  const tip=c.tip||(hint||coach?c.cue:'');
  const mat=coach&&!c.digits&&!c.counters&&!c.blocks&&!c.jumps&&!c.strips&&!(c.stripTask&&plan.s.stripMode==='never')&&
   !(digits.wide.ids.includes(c.id)&&plan.s.digitMode==='never')?
   (c.stripTask?'strips':digits.wide.ids.includes(c.id)?'digits':c.id):tool;
  const optional=(mode==='ask'||mode==='fade'&&i>0)&&Boolean(tip||mat!=='none'||c.prompts);
  return {tool:mat,tip,optional,together:!optional&&i===0&&(hint||coach)};
 }
 function describe(plan,view){
  const rows=plan.cards.map((_,i)=>aids(plan,i,view));
  const count=rows.filter((r,i)=>r.optional||plan.cards[i].demo?.onRequest).length;
  const mode=plan.s.digital?.aids;
  if(!mode&&!count)return 'Use the same supports as the printed worksheet.';
  const example=mode==='ask'&&plan.model?' Students can open the example in steps.':'';
  const summary=count?'Optional help on '+count+(count===1?' problem.':' problems.'):'No optional problem help on this sheet.';
  const start=mode==='fade'?'Add Studio hints and mats, showing the first problem’s supports up front. Individual choices still apply. ':
   mode==='ask'?'Start with your chosen supports closed. ':'Open worked examples in steps. ';
  return start+summary+example+(count||example?' Saved work shows which tools were opened.':'');
 }
 function supportId(plan,view){
  const rows=plan.cards.map((c,i)=>{
   const {tool,tip}=aids(plan,i,view);
   const row=[c.q,c.reading||'',tip,tool,matInfo(c,tool),c.unit==='%',!!c.written];
   if(c.step)row.push(c.step);
   if(plan.s.digital?.work!=='off'&&!view.writing.notes(plan.s,c))row.push(['notes',false]);
   if(c.demo)row.push(['demo',c.demo.onRequest,c.demo.pictureId,c.demo.cue,c.demo.explain]);
   return row;
  });
  const data=[plan.s.nameLine,plan.s.digital?.work!=='off',plan.directions,plan.model?.proof,rows];
  // Preserve the existing matching value for Edition 12 returns.
  if(plan.s.digital?.aids)data.push(plan.s.digital.aids);
  let hash=2166136261;
  for(const ch of JSON.stringify(data))hash=Math.imul(hash^ch.codePointAt(0),16777619);
  return (hash>>>0).toString(36);
 }
 // Describe the student controls without passing answers or teacher text
 // to the standalone file. Both readers check against the open copy.
 function responseShape(plan,view){
  const {model,s}=plan;
  const example=model&&s.digital?.aids==='ask'?(model.cue?['strategy','solution']:['solution']):[];
  const rows=plan.cards.map((c,i)=>{
   const {tool,tip,optional}=aids(plan,i,view);
   const tools=optional?[tip?'hint':'',tool!=='none'?'mat':'',c.prompts?'prompts':''].filter(Boolean):[];
   if(c.demo?.onRequest)tools.push(...(c.demo.cue?['demo-start']:[]),'demo-solution');
   return {info:matInfo(c,tool),write:!!c.written,notes:!!view.writing.notes(s,c),
    options:c.options?.length||0,multiple:!!c.multiple,parts:(c.prompts||[]).map(p=>p.options||null),optional,tools};
  });
  return {code:plan.code,version:plan.number||1,support:supportId(plan,view),nameLine:!!s.nameLine,example,rows};
 }
 function file(plan,view,assets){
  const {safe}=view,{s,code,cards,model}=plan,digital=s.digital||{};
  const textSize=digital.textSize|| (s.size==='large'?'large':'normal');
  const theme=digital.contrast?'contrast':digital.dark?'dark':'paper';
  const classes=[s.font,digital.spaced?'spaced':'',digital.words?'words':''].filter(Boolean).join(' ');
  const grouped=plan.parts?.length>1;
  const opts=(values,selected)=>values.map(([value,label])=>'<option value="'+value+'"'+(value===selected?' selected':'')+'>'+label+'</option>').join('');
  const speak=(target,label)=>'<button hidden type="button" class="listen" data-read="'+target+'" aria-label="Listen to '+label+'">Listen</button>';
  const toggle=(id,label,on=false)=>'<label class="check"><input type="checkbox" data-save id="'+id+'"'+(on?' checked':'')+'>'+label+'</label>';
  const field=(id,label)=>'<label>'+label+'<input type="text" data-save id="'+id+'" maxlength="36" autocomplete="off"></label>';
  const phrase=(text,visible='',reading='')=>{
   const spoken=reading||words(text);
   if(!visible&&spoken===text)return safe(text);
   return '<span aria-hidden="true" class="notation">'+(visible||safe(text))+'</span><span class="wording">'+safe(spoken)+'</span>';
  };
  const question=c=>{
   if(c.stripTask&&c.q===c.math)return phrase(c.q,view.fractionNotation(c.q),c.reading);
   const stack=s.layout==='stack'&&c.op&&c.op!=='÷';
   return phrase(c.q,stack?'<span class="stack"><span>'+c.a+'</span><span>'+c.op+' '+c.b+'</span></span>':'',c.reading);
  };
  function groups({count,stock,limit},i){
   const action=(id,name,label)=>'<button type="button" class="js" data-counter="'+id+'"'+
    ' aria-label="'+(label||name)+', problem '+i+'">'+name+'</button>';
   const options=Array.from({length:Math.min(stock??limit,limit)+1},(_,n)=>'<option>'+n+'</option>').join('');
   const rows=Array.from({length:count},(_,k)=>{
    const j=k+1,id='group-'+i+'-'+j;
    return '<div class="counter-row"><label for="'+id+'">Group '+j+'<span class="sr"> counters, problem '+i+'</span></label>'+
     '<div class="counter-dots" aria-hidden="true"></div>'+
     '<div class="counter-controls">'+action('less','−','Remove one from group '+j)+
     '<select data-save autocomplete="off" id="'+id+'">'+options+'</select>'+action('more','+','Add one to group '+j)+'</div></div>';
   }).join('');
   const given=stock===null?'Build your groups.':'Use '+stock+' counter'+(stock===1?'':'s')+'.';
   return '<div class="counter-board" data-stock="'+(stock??'')+'" data-limit="'+limit+'">'+
    '<p class="small counter-instruction">'+given+' Choose how many to put in each group.</p>'+
    '<div class="counter-actions js">'+action('round','Add 1 to each')+action('undo','Undo')+action('clear','Clear','Clear groups')+'</div>'+
    '<div class="counter-tally js" role="status" aria-atomic="true"></div>'+rows+'</div>';
  }
  function blockArt(t,o,h=0,th=0,places=2){
   const cube='<span class="pv-cube" aria-hidden="true">1000</span>';
   const flat='<span class="pv-flat" aria-hidden="true">100</span>';
   const rod='<i>'+'<b></b>'.repeat(10)+'</i>';
   return '<div class="place-art'+(places>2?' place-art-'+places:'')+'" aria-hidden="true">'+
    (places>=4?'<div class="thousands">'+cube.repeat(th)+'</div>':'')+
    (places>=3?'<div class="hundreds">'+flat.repeat(h)+'</div>':'')+
    '<div class="rods">'+rod.repeat(t)+'</div>'+
    '<div class="units">'+'<b></b>'.repeat(o)+'</div></div>';
  }
  function demoGroups(c){
   const steps=groupArt.stages(c);
   return '<div class="place-example group-example"><div class="place-slides" role="status" aria-atomic="true">'+
    steps.map(([title,words],j)=>'<div class="place-slide"><strong>Step '+(j+1)+' of '+steps.length+' · '+title+'. </strong>'+
     phrase(words)+groupArt.draw(c,j)+'</div>').join('')+'</div>'+
    '<div class="place-controls js"><button type="button" data-demo="back">Previous step</button>'+
    '<button type="button" data-demo="next">Next step</button></div></div>';
  }
  function groupMat(c,parts,field){
   const tag=chunks.divide(c.id)?' data-sharing':c.id==='fiveGroups'?' data-five':'';
   return '<div class="group-board"'+tag+'><p class="group-instruction small">'+groupArt.instruction(c)+'</p>'+
    groupArt.draw(c,0)+'<div class="parts">'+parts.map((p,i)=>'<div>'+field(p,i)+'</div>').join('')+'</div></div>';
  }
  function demoDigits(c){
   const steps=digits.stages(c);
   return '<div class="place-example digit-example"><div class="place-slides" role="status" aria-atomic="true">'+
    steps.map(({title,words,spec},j)=>'<div class="place-slide"><strong>Step '+(j+1)+' of '+steps.length+' · '+title+'. </strong>'+
     phrase(words)+digits.chart(spec,0,'model')+'</div>').join('')+'</div>'+
    '<div class="place-controls js"><button type="button" data-demo="back">Previous step</button>'+
    '<button type="button" data-demo="next">Next step</button></div></div>';
  }
  function demoAmounts(c){
   const {id,a,b}=c,groups=unknowns.division(id),total=unknowns.initial(id);
   const sequence=[
    groups?(total?['Count the groups','There are '+a+' groups.']:['Find the total','There are '+a+' objects in all.']):
     total?['Find what was taken',a+' were taken away.']:['Find the start','There were '+a+' at the start.'],
    groups?['Look in one group','Each group has '+b+'.']:['Find what is left',b+' are left.'],
    groups?(total?['Find the total','I multiply the number of groups by the size of each group.']:
     ['Find the number of groups','I divide the total by the size of one group.']):
     total?['Rebuild the start','I add what was taken to what is left.']:
      ['Find what was taken','I subtract what is left from the start.']
   ];
   return '<div class="place-example amount-example"><div class="place-slides" role="status" aria-atomic="true">'+
    sequence.map(([title,words],j)=>'<div class="place-slide"><strong>Step '+(j+1)+' of 3 · '+title+'. </strong>'+
     words+unknowns.diagram(c,j+1,'amount-map')+'</div>').join('')+'</div>'+
    '<div class="place-controls js"><button type="button" data-demo="back">Previous step</button>'+
    '<button type="button" data-demo="next">Next step</button></div></div>';
  }
  function demoPairs(c){
   const {a,b}=c,small=Math.min(a,b),near=a!==b,marks=paired.aligned(a,b);
   const sequence=[
    ['Build both rows','I put '+a+' in the top row and '+b+' in the bottom row.',marks],
    ['Match partners',near?'I cover the extra dot. I see '+small+' in each row.':'I match the rows. No dot is left over.',paired.aligned(small,small)],
    [near?'Uncover the extra dot':'Count the pairs',near?'I double '+small+' and count one more.':small?'I count by twos, once for each pair.':'I have no pairs to count.',marks]
   ];
   return '<div class="place-example paired-example"><div class="place-slides" role="status" aria-atomic="true">'+
    sequence.map(([title,words,data],j)=>'<div class="place-slide"><strong>Step '+(j+1)+' of 3 · '+title+'. </strong>'+
     words+paired.graphic(data,j)+'</div>').join('')+'</div>'+
    '<div class="place-controls js"><button type="button" data-demo="back">Previous step</button>'+
    '<button type="button" data-demo="next">Next step</button></div></div>';
  }
  function demonstrate(c){
   const rows=view.blockSteps(c);
   if(!rows.length)return view.visual(c);
   return '<div class="place-example"><div class="place-slides" role="status" aria-atomic="true">'+
    rows.map(([label,t,o],j)=>'<div class="place-slide"><strong>Step '+(j+1)+' of '+rows.length+' · '+label+'. </strong>'+
     t+(t===1?' ten':' tens')+' and '+o+(o===1?' one':' ones')+'.'+blockArt(t,o)+'</div>').join('')+
    '</div><div class="place-controls js"><button type="button" data-demo="back">Previous step</button>'+
    '<button type="button" data-demo="next">Next step</button></div></div>';
  }
  function blockMat(c,i){
   const {start}=c.blocks,places=place.placesFor(start);
   const btn=(move,name,label=name)=>'<button type="button" data-place="'+move+'" aria-label="'+label+', problem '+i+'">'+name+'</button>';
   const pair=(which,minus,plus,unit)=>'<div class="place-adjust">'+btn('take-'+which,minus,minus+' Take away '+unit)+
    btn('add-'+which,plus,plus+' Add '+unit)+'</div>';
   const labels=(places>=4?'<strong>Thousands <span></span></strong>':'')+
    (places>=3?'<strong>Hundreds <span></span></strong>':'')+
    '<strong>Tens <span></span></strong><strong>Ones <span></span></strong>';
   const pairsHtml=(places>=4?pair('thousand','−1000','+1000','one thousand'):'')+
    (places>=3?pair('hundred','−100','+100','one hundred'):'')+
    pair('ten','−10','+10','one ten')+pair('one','−1','+1','one unit');
   const exchanges=(places>=4?btn('open-thousand','Open 1 thousand')+btn('bundle-hundred','Make 1 thousand'):'')+
    (places>=3?btn('open-hundred','Open 1 hundred')+btn('bundle-ten','Make 1 hundred'):'')+
    btn('open','Open 1 ten')+btn('bundle','Make 1 ten');
   const desc=places===4?'A cube shows 1,000. A flat shows 100. A rod shows 10. A square shows 1.':
    places===3?'A flat shows 100. A rod shows 10. A square shows 1.':'A rod shows ten. A square shows one.';
   return '<div class="place-board js" data-start="'+start+'"'+(places>2?' data-places="'+places+'"':'')+'>'+
    '<input type="hidden" class="place-kept" data-save autocomplete="off"><input type="hidden" class="place-now" data-save autocomplete="off">'+
    '<p class="place-instruction small">Start at '+start+'. '+desc+' Keep a step to show your thinking.</p>'+
    '<div class="place-surface"><div class="place-labels'+(places>2?' place-labels-'+places:'')+'" aria-hidden="true">'+labels+'</div>'+
    blockArt(0,0,0,0,places)+'<div class="place-pairs'+(places>2?' place-pairs-'+places:'')+'">'+pairsHtml+'</div></div>'+
    '<div class="place-exchange">'+exchanges+'</div>'+
    '<div class="place-status" role="status" aria-atomic="true"></div>'+
    '<div class="place-controls">'+btn('keep','Keep step')+btn('undo','Undo')+btn('reset','Start over')+'</div>'+
    '<div class="place-note" hidden><span></span> '+btn('drop','Remove step')+'</div></div>'+
    '<noscript>'+view.workspace({...c,id:'blocks'},i-1,false)+'</noscript>';
  }
  function jumpMat(c,i){
   const line=c.jumps;
   const start=line.start===null;
   const numbers=jump.points(line);
   const btn=(move,name)=>'<button type="button" data-jump="'+move+'" aria-label="'+name+', problem '+i+'">'+name+'</button>';
   const choose=(field,label,options)=>'<label>'+label+'<span class="sr"> for problem '+i+'</span><select class="jump-'+field+'" autocomplete="off">'+options+'</select></label>';
   const points=numbers.map(n=>'<option value="'+n+'">'+jump.words(n)+'</option>').join('');
   const sizes=numbers.slice(1).map(n=>'<option>'+(n-line.min)+'</option>').join('');
   const direction=(start?'Choose a start. ':'Start at '+jump.words(line.start)+'. ')+'Pick a jump size. Move left or right.';
   return '<div class="jump-board js" data-line="'+safe(JSON.stringify(line))+'">'+
    '<input type="hidden" class="jump-state" value="" data-save autocomplete="off">'+
    '<p class="jump-instruction small">'+direction+'</p><div class="jump-plot"></div>'+
    '<p class="jump-status" role="status" aria-atomic="true"></p>'+
    '<div class="jump-bar">'+(start?choose('start','Start at','<option value="">Choose</option>'+points):'')+
     choose('size','Jump size',sizes)+'<div class="jump-move">'+btn('left','Left')+btn('right','Right')+'</div></div>'+
    '<p class="jump-last small" hidden></p><div class="place-controls">'+btn('undo','Undo')+btn('redo','Redo')+btn('reset','Start over')+'</div>'+
    '<p class="jump-latest small" hidden>The line shows your last eight jumps. My jumps lists them all.</p>'+
    '<details class="jump-log" hidden><summary>My jumps<span class="sr"> for problem '+i+'</span></summary><ol></ol></details>'+
    '<p class="jump-record"></p></div><noscript>'+view.jumpBoard(c)+
    '<label>My starting number and jumps<span class="sr"> for problem '+i+'</span><textarea rows="2"></textarea></label></noscript>';
  }
  function demoJumps(c){
   const trail=view.jumpPath(c);
   if(trail.length<2)return view.jumpBoard(c,true);
   const slides=trail.map((n,j)=>{
    const message=j?jump.describe(trail[j-1],n):'Start at '+jump.words(n)+'.';
    return '<div class="place-slide"><strong>Step '+(j+1)+' of '+trail.length+'</strong> '+message+
     (j?' <span class="notation" aria-hidden="true">'+jump.equation(trail[j-1],n)+'</span>':'')+
     jump.graphic(c.jumps,trail.slice(0,j+1))+'</div>';
   });
   return '<div class="place-example jump-example"><div class="place-slides" role="status" aria-atomic="true">'+slides.join('')+
    '</div><div class="place-controls js"><button type="button" data-demo="back">Previous step</button>'+
    '<button type="button" data-demo="next">Next step</button></div></div>';
  }
  function pairBoard(i,c){
   const instruction=['doubles','nearDoubles'].includes(c.id)?
    'Put the first number in the top row and the second in the bottom row. Match partners in the same column.':
    'Show your thinking in two rows. Select a space to add a counter. Select it again to remove it.';
   let body='<p class="small pair-instruction">'+instruction+'</p><div class="pair-panels">';
   for(const start of [0,5]){
    body+='<div><strong class="small">Spaces '+(start+1)+' to '+(start+5)+'</strong><div class="cells frame">';
    for(let j=start*2;j<start*2+10;j++){
     const name=paired.sides[paired.row(j)]+' row, space '+(paired.col(j)+1)+' of 10';
     body+='<label class="cell"><input type="checkbox" data-save id="mark-'+i+'-'+j+'" aria-label="'+name+'"><span aria-hidden="true"></span></label>';
    }
    body+='</div></div>';
   }
   return '<div class="pair-board">'+body+'</div><div class="js"><p class="pair-status" role="status" aria-atomic="true"></p>'+
    '<div class="actions"><button type="button" data-pair="align">Line up left</button><button type="button" data-pair="undo">Undo</button>'+
    '<button type="button" data-pair="empty">Clear rows</button></div></div></div>';
  }
  function mat(c,tool,i){
   if(tool==='none')return '';
   const info=matInfo(c,tool),{title,parts,frames,line,count}=info;
   let body;
   const part=(name,j)=>'<label>'+name+'<input id="part-'+i+'-'+j+'" type="text" inputmode="numeric" data-save autocomplete="off" maxlength="6"></label>';
   if(info.groupTask)body=groupMat(c,parts,part);
   else if(info.digits)body=digits.chart(info.digits,i-1,'student');
   else if(info.strips)body=strip.board(c,i,view);
   else if(info.paired)body=pairBoard(i,c);
   else if(info.jumps)body=jumpMat(c,i);
   else if(info.blocks)body=blockMat(c,i);
   else if(info.counters)body=groups(info,i);
   else if(parts){
    const map=unknowns.ids.includes(tool);
    body=(map?'<p class="amount-instruction small">Fill in the two amounts you know. Solve for the empty space, then give your answer below.</p>':'')+
     '<div class="parts'+(map?' amount-parts':'')+'">'+parts.map(part).join('')+'</div>';
   }else{
    let cells='';
    for(let j=0;j<count;j++){
     const position=j%10;
     const label=frames?'Frame '+(1+Math.floor(j/10))+', row '+(position<5?1:2)+', space '+(1+j%5):
      line?'Point '+j:'Section '+(j+1)+' of '+count;
     cells+='<label class="cell"><input type="checkbox" data-save id="mark-'+i+'-'+j+'" aria-label="'+label+'">'+
      '<span aria-hidden="true">'+(frames?'':line?j:j+1)+'</span></label>';
     if(frames===2&&j===9)cells+='</div><div class="cells frame">';
    }
    body='<p class="small">Select a space to mark it. Select again to clear it.</p><div class="cells '+(frames?'frame':line?'line':'sections')+'">'+cells+'</div>';
   }
   return (c.prompts&&!c.decision?'<a class="skip to-steps" href="#step-'+i+'-1">Skip to steps for problem '+i+'</a>':'')+
    '<a class="skip" href="#answer-'+i+'">Skip to answer for problem '+i+'</a>'+
    '<fieldset class="mat"><legend>'+title+'</legend>'+body+'</fieldset>';
  }
  function reveal(kind,label,content,i=0){
   if(!content)return '';
   const suffix=i?'<span class="sr"> for problem '+i+'</span>':'';
   return '<details class="aid" data-aid="'+kind+'" id="aid-'+kind+'-'+i+'"><summary>'+label+suffix+'</summary>'+content+'</details>';
  }
  function choices(c,i,description){
   const label=c.multiple?'Select all that apply':'Choose one answer';
   const values=c.options.map((value,j)=>{
    const letter='ABCD'[j];
    return '<label><input type="'+(c.multiple?'checkbox':'radio')+'" data-save name="pick-'+i+'" value="'+letter+'" autocomplete="off">'+
     '<span class="pick-text"><b>'+letter+'. </b>'+phrase(value)+'</span></label>';
   }).join('');
   return '<fieldset id="answer-'+i+'" class="response picks" aria-describedby="'+description+'">'+
    '<legend>'+label+'<span class="sr"> for problem '+i+'</span></legend>'+values+
    '<button type="button" class="clear-pick js" aria-label="Clear selection for problem '+i+'">Clear selection</button></fieldset>';
  }
  function tradeStep(c,i){
   return '<div class="trade-step js" data-total="'+c.a+'" role="group" aria-label="Trade tens for ones, problem '+i+'">'+
    '<div class="small trade-tip">Try a trade here or type it above. The buttons change your first step. Each row of ten dots was one bar.</div>'+
    '<div class="trade-picture" aria-hidden="true"></div><div class="trade-actions">'+
    '<button type="button">Trade a ten</button><button type="button">Bundle ten ones</button>'+
    '<button type="button">Undo step</button></div>'+
    '<p class="small trade-state" role="status" aria-atomic="true"></p></div>';
  }
  function guidedSteps(c,i,tool,optional){
   if(!c.prompts)return '';
   const inputs=c.prompts.map((p,j)=>{
    const number=j+1,id='step-'+i+'-'+number;
    const label='<span class="part-label"><strong>Step '+number+'. </strong>'+phrase(p.q)+'</span>';
    if(!p.options)return '<label>'+label+'<input type="text" id="'+id+'" data-save autocomplete="off" maxlength="48"'+
     (c.customPrompts?'':' inputmode="numeric"')+' data-step-entry></label>'+
      (!j&&chunks.divide(c.id)&&tool===c.id&&!c.customPrompts&&!c.decision?tradeStep(c,i):'');
    const choices=p.options.map((choice,k)=>
     '<label><input type="radio"'+(k?'':' id="'+id+'"')+' name="'+id+'" data-save value="'+safe(choice)+'" autocomplete="off">'+
     '<span class="part-option"><b>'+'ABCD'[k]+'. </b>'+phrase(choice)+'</span></label>').join('');
    return '<fieldset class="step-picks" data-step-entry><legend>'+label+'<span class="sr"> Choose one for problem '+i+'</span></legend>'+
     '<div class="step-buttons">'+choices+'</div>'+
     '<button type="button" class="clear-step js" aria-label="Clear step '+number+' choice for problem '+i+'">Clear step</button></fieldset>';
   }).join('');
   const skip=c.decision||tool==='none'||optional?'<a class="skip" href="#answer-'+i+'">Skip to answer for problem '+i+'</a>':'';
   const group=skip+'<fieldset class="step-fields" aria-describedby="prompt-'+i+'"><legend>'+(c.decision?'Decide first':'Work it out')+'<span class="sr"> for problem '+i+'</span></legend>'+inputs+'</fieldset>';
   return optional?reveal('prompts',c.decision?'Decide first':'Step prompts',group,i):group;
  }
  function partNav(c,index){
   if(!grouped||c.section.end!==index)return '';
   const j=plan.parts.findIndex(part=>part.start===c.section.start),previous=plan.parts[j-1],next=plan.parts[j+1];
   return '<div class="part-nav row js">'+
    (previous?'<button data-move="'+previous.start+'">Previous section</button>':'')+
    (next?'<button data-move="'+next.start+'" class="primary">Next section</button>':
     '<button class="primary" data-review>Review work</button>')+'</div>';
  }
  function partHeading(c,index){
   if(!c.section)return '';
   const {start,title,directions}=c.section;
   return '<div class="part-note'+(index===start?'':' part-continued')+'" id="part-note-'+(index+1)+'">'+
    '<strong class="part-title">'+phrase(title)+'</strong>'+
    (directions?' <span class="part-instruction">'+phrase(directions)+'</span>':'')+'</div>';
  }
  const exampleHeading=optional=>optional?
   '<span class="worked-open">Worked example</span><span class="worked-closed">Example · Solution closed</span>':'Worked example';
  function workedDemo(c,i){
   if(!c)return '';
   const q='demo-question-'+i,start='demo-start-'+i,end='demo-proof-'+i;
   const target=[q,c.cue?start:'',end].filter(Boolean).join(' ');
   const pair=c.comparison;
   const link=pair?'<div class="demo-compare"><strong>Compare</strong><div><b>A. '+phrase(pair.first)+'</b><b>B. '+phrase(pair.second)+'</b></div>'+phrase(pair.ask)+'</div>':
    c.tile?'<p>'+phrase(c.math)+'</p>':'';
   const cue=c.cue?'<div id="'+start+'"><p>'+phrase(c.cue)+'</p>'+link+'</div>':'';
   const pairDemo=c.onRequest&&['doubles','nearDoubles'].includes(c.pictureId);
   const blockDemo=c.onRequest&&['columns','trade','unbundle',...columns.ids].includes(c.pictureId);
   const groupDemo=c.onRequest&&chunks.allIds.includes(c.pictureId);
   const amountDemo=c.onRequest&&unknowns.ids.includes(c.pictureId),slide=groupDemo||pairDemo||blockDemo||amountDemo||c.onRequest&&c.digits;
   const solution=(c.explain?'<p>'+phrase(c.explain)+'</p> ':'')+
    '<p class="proof">'+phrase(c.proof)+'</p> <p>'+phrase(c.method)+'</p>';
   const proof='<div id="'+end+'">'+(slide?
    (groupDemo?demoGroups({...c,id:c.pictureId}):c.digits?demoDigits(c):amountDemo?demoAmounts({...c,id:c.pictureId}):pairDemo?demoPairs(c):demonstrate({...c,id:c.pictureId,blocks:{start:c.a}}))+'<div class="place-result">'+solution+'</div>':
    solution)+'</div>'+(slide?'':view.demoArt(c));
   const steps=c.onRequest?reveal('demo-start','First move',cue,i)+reveal('demo-solution','Worked solution',proof,i):cue+proof;
   return '<a class="skip to-practice" href="#try-'+i+'">Skip example and try problem '+i+'</a>'+
    '<div class="worked-demo" role="group" aria-labelledby="demo-title-'+i+'">'+
    '<div class="row"><h3 id="demo-title-'+i+'">'+exampleHeading(c.onRequest)+'<span class="sr"> before problem '+i+'</span></h3>'+
    speak(target,'the example before problem '+i)+'</div><p id="'+q+'">'+question(c)+'</p>'+steps+'</div>';
  }
  function problem(c,index){
   const i=index+1,{tool,tip,optional,together}=aids(plan,index,view);
   const promptId='prompt-'+i,answerId='answer-'+i;
   const part=c.section?' data-part="'+c.section.start+'"'+(index===c.section.start?' data-heading="'+safe(c.section.title)+'"':''):'';
   const described=c.section?' aria-describedby="part-note-'+i+'"':'';
   const step=c.step&&c.section?.title!==view.stepLabel(c)?' <span class="practice-step">'+view.stepLabel(c)+'</span>':'';
   const percent=c.unit==='%';
   const description=promptId+(tip&&!optional?' hint-'+i:'');
   const attrs=' data-save id="'+answerId+'" class="response" autocomplete="off" aria-describedby="'+description+'"';
   const cue=tip?'<div id="hint-'+i+'" class="hint">'+(optional?'':'<strong>'+(together?'Together':'Hint')+'</strong> · ')+phrase(tip)+'</div>':'';
   const workspace=mat(c,tool,i);
   const hint=optional?reveal('hint','Hint',cue,i):cue;
   const tools=optional?reveal('mat','Work mat',workspace,i):workspace;
   const steps=guidedSteps(c,i,tool,optional);
   const support=hint+(c.decision?steps+tools:tools+steps);
   const input=c.written?'<textarea rows="3"'+attrs+'></textarea>':'<input type="text"'+(c.rank||c.nonWhole?'':' inputmode="numeric"')+attrs+'>';
   const room=view.writing.settings(s,c),grid=room.kind==='grid';
   const switcher=grid?'<label class="check grid-switch"><input type="checkbox" class="plain-notes" id="plain-'+i+'" data-save aria-controls="steps-'+i+'">Use plain text<span class="sr"> for problem '+i+'</span></label>'+
    '<p class="small grid-tip" id="grid-tip-'+i+'">Use one digit per square. Press Space to line up numbers.</p>':'';
   const notes=!view.writing.notes(s,c)?'':'<details class="working"'+(digital.work==='open'?' open data-start-open':'')+
    '><summary>Show my work<span class="sr"> for problem '+i+'</span></summary>'+switcher+
    '<label for="steps-'+i+'">My steps<span class="sr"> for problem '+i+'</span> <span class="small">Optional</span></label>'+
    '<textarea rows="'+(room.rows||3)+'" id="steps-'+i+'" data-save autocomplete="off" class="'+(room.kind==='none'?'blank':room.kind)+'"'+
    (grid?' spellcheck="false" aria-describedby="grid-tip-'+i+'"':'')+'></textarea></details>';
   const rowMatKind=matKindFor(c,tool);
   const publicPrompt=safe(String(c.q||'').replace(/\s+/g,' ').trim().slice(0,180));
   return '<section class="problem panel" aria-labelledby="title-'+i+'" id="problem-'+i+'" data-mat-kind="'+rowMatKind+'"'+part+(index&&c.pageBefore?' data-new-page':'')+'>'+
    '<div class="row"><h2 id="title-'+i+'" tabindex="-1"'+described+'>Problem '+i+' <span>of '+cards.length+'</span>'+step+'</h2>'+
    (c.demo?'':speak(description,'problem '+i))+'</div>'+partHeading(c,index)+workedDemo(c.demo,i)+
    (c.demo?'<div class="row practice-title"><h3 id="try-'+i+'" tabindex="-1">Try problem '+i+'</h3>'+speak(description,'problem '+i)+'</div>':'')+
    '<div id="'+promptId+'" class="question'+(c.math===c.q?' equation':'')+'" data-prompt="'+publicPrompt+'">'+question(c)+'</div>'+
    support+notes+
    (c.options?choices(c,i,description):'<label class="answer" for="'+answerId+'">'+(c.prompts?'Final answer':'Answer')+(percent?' in percent':c.rank?' · Use &lt;, =, &gt; or words':'')+'<span class="sr"> for problem '+i+'</span></label>'+input)+
    '<label class="check help"><input id="help-'+i+'" type="checkbox" data-save>I’d like help<span class="sr"> with problem '+i+'</span></label>'+
    '<div class="stepper row js"><button data-move="'+(index-1)+'"'+(!index?' disabled':'')+'>Back</button>'+
    (i<cards.length?'<button class="primary" data-move="'+i+'">Next problem</button>':'<button class="primary" data-review>Review work</button>')+'</div>'+partNav(c,index)+'</section>';
  }
  function example(){
   if(!model)return '';
   const staged=digital.aids==='ask';
   const steps=model.prompts?'<ol class="model-steps">'+model.prompts.map((p,j)=>'<li><strong>Step '+(j+1)+'. </strong>'+phrase(p.q)+' <b>'+phrase(p.answer)+'</b>. </li>').join('')+'</ol>':'';
   const proof='<p class="proof">'+phrase(model.proof)+'</p><p>'+phrase(model.method)+'</p>'+steps;
   const pairDemo=['doubles','nearDoubles'].includes(model.id),amountDemo=unknowns.ids.includes(model.id),groupDemo=chunks.allIds.includes(model.id),slide=groupDemo||model.digits||amountDemo||pairDemo||model.stripTask||model.blocks||model.jumps;
   const solution='<div id="model">'+(slide?
    (staged?'':'<p class="proof">'+question(model)+'</p>')+(groupDemo?demoGroups(model):model.digits?demoDigits(model):amountDemo?demoAmounts(model):pairDemo?demoPairs(model):model.stripTask?strip.demo(model):model.jumps?demoJumps(model):demonstrate(model))+'<div class="place-result">'+proof+'</div>':
    (!staged&&model.custom?'<p>'+phrase(model.q)+'</p>':'')+proof)+'</div>'+(slide?'':view.visual(model));
   const first=staged?'<p id="model-question" class="proof">'+question(model)+'</p>':'';
   const cue=staged&&model.cue?reveal('strategy','How to start','<p id="model-cue">'+phrase(model.cue)+'</p>'):'';
   return '<section class="example panel" aria-labelledby="example-title"><div class="row"><h2 id="example-title">'+exampleHeading(staged)+'</h2>'+
    speak(staged?'model-question':'model','the example')+'</div>'+first+cue+
    (staged?reveal('solution','Worked solution',solution):solution)+'</section>';
  }
  const optional=Boolean(model&&digital.aids==='ask')||cards.some((c,i)=>c.demo?.onRequest||aids(plan,i,view).optional);
  const display=grouped?'<label class="part-view">Show<select id="part-view" data-save autocomplete="off">'+
   opts([['all','All problems'],['part','One section at a time'],['one','One problem at a time']],digital.single?'one':digital.bySection?'part':'all')+'</select></label>':
   toggle('single','One at a time',digital.single);
  const sections=grouped?'<div class="section-links row"><label for="part-menu">Section</label><select id="part-menu" autocomplete="off">'+
   plan.parts.map(({start,end,title})=>'<option value="'+start+'">'+(start+1)+(end>start?'–'+(end+1):'')+' · '+safe(title)+'</option>').join('')+
   '</select><button id="part-go">Go to section</button></div>':'';
  // Page margin boxes avoid a footer spilling onto an otherwise empty page.
  // Use only the generated worksheet identifier and the numeric version.
  const version=plan.number?' · Version '+plan.number:'';
  const pageLabel=/^[A-Z0-9]{7}$/.test(code)&&(!version||/^ · Version [1-6]$/.test(version))?
   '@page{@bottom-left{content:"AlloFlow Packets · '+code+version+'";font:9pt sans-serif;color:#222}}':'';
  const reminder='<span class="save-reminder js" hidden>Work changed. Save a new copy.</span>';
  const transfer='<details class="work-files js" id="work-files"><summary>Save or open an answers file</summary>'+
   '<p class="small">Need a smaller file? Save just your entries, steps, marks, help requests and tools you opened. It includes any name or date you typed. Share only with your teacher.</p>'+
   '<div class="actions"><button type="button" id="entries-save">Save answers only</button><button type="button" id="entries-open">Open saved work</button></div>'+
   '<input type="file" id="entries-file" accept=".json,.html,application/json,text/html" hidden>'+
   '<p class="small">Open an answers JSON file or a saved My-math HTML file with the same code, version and help settings. Nothing is sent.</p>'+
   '<div id="entry-choice" role="group" aria-labelledby="entry-summary" hidden><p tabindex="-1" id="entry-summary"></p>'+
    '<p id="entry-warning">Use this file? It will replace your entries here. Save your current work first if you want to keep it.</p>'+
    '<div class="actions"><button type="button" id="entries-cancel">Cancel</button>'+
    '<button type="button" id="entries-use" aria-describedby="entry-warning">Use these entries</button></div></div>'+
   '<p role="alert" id="entry-error"></p><p role="status" id="entry-note"></p><button type="button" id="entry-resume" hidden>Resume</button></details>';
  const saves='<button class="save primary">Save my work</button><button type="button" class="save-json">Save compact JSON</button><button class="print">Print / PDF</button>';
  const sheetSkillId=s.source==='own'?'own':s.skill;
  const firstMatKind=cards.length?matKindFor(cards[0],aids(plan,0,view).tool):matKindFor({id:sheetSkillId},sheetSkillId);
  const qrPk=typeof assets.qrPublicKey==='string'&&/^AFPK[12]\.[A-Za-z0-9._-]+$/.test(assets.qrPublicKey.trim())?assets.qrPublicKey.trim():'';
  const qrBox=qrPk?'<div id="qr-return" class="qr-return js"><button type="button" id="qr-seal-btn">Show sealed QR code</button><p id="qr-seal-status" class="small" role="status"></p><div id="qr-seal-slot"></div></div>':'';
  const biControls='<div class="bi-studio-bar js"><label for="bi-lang">Home language</label><select id="bi-lang" autocomplete="off"><option value="">English only</option></select><button type="button" id="bi-gloss-btn" hidden aria-expanded="false" aria-controls="bi-gloss-panel">Math glossary</button></div><div id="bi-banner" class="bi-studio-banner js" hidden></div><div id="bi-gloss-panel" class="bi-studio-gloss js" hidden></div>';
  const playerScript=qrPk&&assets.qrPlayer?assets.qrPlayer:assets.player;
  const scriptHash=qrPk&&assets.qrHash?assets.qrHash:assets.hash;
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
   '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'sha256-'+scriptHash+'\'; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">'+
   '<title>'+safe(plan.title)+' · Math practice'+version+'</title><style>'+assets.css+pageLabel+'</style></head>'+
   '<body class="'+classes+'" data-size="'+textSize+'" data-theme="'+theme+'" data-code="'+code+'" data-version="'+(plan.number||1)+'" data-support="'+supportId(plan,view)+'" data-skill-id="'+safe(sheetSkillId)+'" data-skill-title="'+safe(plan.title)+'" data-mat-kind="'+firstMatKind+'"'+(qrPk?' data-qr-pk="'+safe(qrPk)+'"':'')+' data-entries="'+safe(JSON.stringify(responseShape(plan,view)))+'" data-position="0">'+
   '<template id="math-work"></template><a href="#title-1" id="skip" class="skip">Skip to problems</a>'+
   '<header><div class="wrap row"><div class="brand"><i aria-hidden="true"></i>AlloFlow Packets</div>'+
   '<div class="js actions">'+saves+reminder+'</div></div><div id="top-note" class="wrap js" role="status"></div></header>'+
   '<main class="wrap"><div class="intro"><div class="tag">Math practice'+version+' · '+code+'</div>'+
   '<h1>'+safe(plan.title)+'</h1><div class="row"><div id="directions">'+phrase(plan.directions)+'</div>'+speak('directions','directions')+'</div>'+biControls+
   (s.nameLine?'<div class="identity">'+field('name','Name')+field('date','Date')+'</div>':'')+'</div>'+
   '<p class="notice js">Mark a problem if you’d like help. Save your work before closing. Nothing is sent automatically.</p>'+transfer+
   '<noscript><p>Write in the spaces below. Use your browser’s print command to keep a copy before closing.</p></noscript>'+
   '<div class="tools panel js"><div class="row">'+display+
   '<button id="display" aria-controls="options" aria-expanded="false">Display options</button></div>'+
   '<div id="options" hidden><label>Text size<select id="size" data-save>'+opts([['normal','Standard'],['large','Large'],['xl','Extra large']],textSize)+'</select></label>'+
   '<label>Colors<select id="theme" data-save>'+opts([['paper','Paper'],['contrast','High contrast'],['dark','Dark']],theme)+'</select></label>'+
   toggle('word-mode','Math in words',digital.words)+toggle('spaced','Extra spacing',digital.spaced)+toggle('pad-mode','Math pad buttons',digital.pad)+toggle('warn-leave','Warn me before leaving with changes')+'</div>'+sections+
   '<div class="navigation row"><span id="count" role="status"></span><div class="actions"><button id="start">Start</button><button data-review>Review work</button></div></div></div>'+
   (optional?'<p class="small support-note">Try a step first. Open a tool whenever you need it. Saved work shows your teacher which tools you opened.</p>':'')+
   example()+'<div id="problems">'+cards.map(problem).join('')+'</div>'+
   '<section id="review" class="panel js" aria-labelledby="review-title"><h2 tabindex="-1" id="review-title">Review work</h2>'+
   '<p id="summary"></p><div id="list"></div><div class="actions">'+saves+'<button type="button" id="entries-jump">Answers file</button>'+reminder+'</div>'+qrBox+
   '<p class="small">Open the saved HTML file to keep working, or return the compact JSON file to your teacher (compatible with Add up results). Share only with your teacher.</p></section>'+
   '<div id="notice" class="js" role="status"></div></main>'+
   '<footer class="wrap">AlloFlow Packets · '+code+version+'</footer><script>'+playerScript+'<\/script></body></html>';
 }
 return {file,words,responseShape,matInfo,matKindFor,supportId,aids,describe};
})();
if(typeof module==='object'&&module.exports)module.exports=DigitalSheet;
