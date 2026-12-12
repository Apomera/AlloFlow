// Script-free private teacher record. The same file can be printed or
// reopened as data in Review student work. No student file is an input.
function stepReport(book,view){
 const model=typeof module==='object'&&module.exports?require('./step_observations.js'):StepObservations;
 const {safe}=view,{n,total}=model.count(book);
 const key=book.code+' · Version '+book.version;
 const routeList=model.groups(book).filter(group=>group.id!=='unseen').map(group=>
  '<li><strong>'+safe(group.title)+'</strong> · '+(group.items.length===1?'Problem ':'Problems ')+
  group.items.map(entry=>entry.i+1).join(', ')+'. '+safe(group.tip)+'</li>').join('');
 const cards=book.items.map((item,i)=>{
  const q=item.reading!==item.question?'<span aria-hidden="true">'+safe(item.question)+'</span><span class="sr">'+
   safe(item.reading)+'</span>':safe(item.question);
  const options=item.choices.length?'<div class="options"><b>'+(item.multiple?'Choose all':'Choose one')+'</b> '+
   item.choices.map(({text,reading},i)=>'<span>'+'ABCD'[i]+'. '+(reading===String(text)?safe(text):'<span aria-hidden="true">'+safe(text)+
    '</span><span class="sr">'+safe(reading)+'</span>')+'</span>').join(' ')+'</div>':'';
  const records=item.fields.map((field,j)=>{
   const value=book.marks[i][j],choice=field.choices.length?' ('+safe(field.choices.join(' / '))+')':'';
   const target=(field.interview?'Ask aloud · ':'')+safe(field.question)+choice;
   return '<div class="entry"><dt>'+safe(field.name)+'</dt><dd>'+(target?target+'<br>':'')+
    '<span>Look for · '+safe(field.target)+'</span></dd><dd class="rating">'+
    (value?safe(model.ratings[value]):'<span class="screen">Not observed</span><span aria-hidden="true" class="blank">Independent · Cue<br>Not yet · Access</span>')+
    '</dd></div>';
  }).join('');
  return '<section aria-labelledby="item-'+i+'"><h2 id="item-'+i+'">Problem '+(i+1)+' <small>· '+key+'</small></h2>'+
   '<p class="math">'+q+'</p>'+options+'<dl>'+records+'</dl></section>';
 }).join('');
 const css='*{box-sizing:border-box}body{background:#f3f5ee;color:#152f2d;font:1.05rem/1.44 system-ui,sans-serif;margin:0;overflow-wrap:anywhere}'+
  '.sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}'+
  'main{max-width:54rem;margin:0 auto;padding:clamp(.65rem,3vw,2rem)}header,section{background:white;border:1px solid #a4b9ab;border-radius:1rem;padding:1.25rem;margin:0 0 1rem}'+
  'header{border-top:.38rem solid #925223}h1{font:600 2rem/1.12 Georgia,serif;margin:.25rem 0 .55rem}h2{font-size:1.05rem;margin:0 0 .2rem}'+
  'small{color:#614221;font-weight:650;font-size:.9rem}p{margin:.5rem 0}ul{padding-left:1.4em;margin:.3rem 0}li{margin:.45rem 0}'+
  '.options{margin:.2rem 0 .7rem}.options>span{display:inline-block;margin:.06rem .5rem .06rem 0;max-width:100%}.math{font-weight:630;font-size:1.14em;margin:.25rem 0 .55rem}dl{margin:0}.entry{display:grid;grid-template-columns:1fr 2.5fr 1.5fr;border-top:1px solid #adbfb5;gap:.55rem;padding:.65rem 0}'+
  '.entry>*{min-width:0}dt,.rating{font-weight:650}dd{margin:0}dd span{color:#5c4326;font-size:.95em}.rating{color:#145447}.blank{display:none;color:#354e49;font-weight:450}'+
  '@media screen and (max-width:620px){header,section{padding:1rem}.entry{grid-template-columns:minmax(0,1fr);gap:.25rem}.rating{padding:.35rem .5rem;background:#f0f6f1}}'+
  '@media print{@page{margin:13mm}.blank{display:inline}body{font:11pt/1.28 Arial,sans-serif;background:white;color:black}main{padding:0;max-width:none}header,section{border:1pt solid #777;border-radius:0;margin-bottom:4mm;padding:3mm}'+
  'section,li,.entry{break-inside:avoid}h1{font-size:18pt}h2{font-size:12pt;break-after:avoid}h2 small,header small{font-size:10pt}.entry{padding:2.5mm 0;gap:2mm;grid-template-columns:18% 1fr 29%}'+
  '.entry:last-child{padding-bottom:0}.screen{display:none}.math{font-size:11.5pt}p,li{margin:.3em 0}}';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">'+
  '<title>Private · Step observations · '+safe(book.title)+'</title><style>'+css+'</style></head><body>'+
  model.tag+model.data(book)+'</template><main><header><small>Private teacher record · '+key+'</small>'+
  '<h1>Step observations</h1><strong>'+safe(book.title)+'</strong><p>'+n+' of '+total+' problems with observations.</p>'+
  '<p>On paper, circle one mark for each unmarked step you observe. Cue means a math cue. Access means check the way the learner reads or responds. Leave unseen steps blank.</p>'+
  '<p class="screen">Use your browser to print. To continue digitally, open the matching version in Review student work, choose Mark steps, then Open marks. Only saved digital marks reopen.</p>'+
  (routeList?'<h2>Next teaching moves</h2><ul>'+routeList+'</ul>':'')+
  '</header>'+cards+'</main></body></html>';
}
if(typeof module==='object'&&module.exports)module.exports=stepReport;
