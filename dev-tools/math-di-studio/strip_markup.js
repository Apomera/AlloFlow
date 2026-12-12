// Render the public starting strips. The only complete path in the student
// file belongs to an explicitly chosen worked example.
const StripMarkup=(()=>{
 const strips=typeof module==='object'&&module.exports?require('./strip_model.js'):StripModel;
 const tasks=typeof module==='object'&&module.exports?require('./fraction_tasks.js'):FractionTasks;
 const info=c=>{
  const rows=tasks.layout(c);
  return {title:strips.title(rows),strips:true,rows};
 };
 function demo(c){
  const steps=tasks.steps(c);
  const slides=steps.map(({text,rows,values,guide},i)=>
   '<div class="place-slide"><strong>Step '+(i+1)+' of '+steps.length+'. </strong>'+text+' '+
   strips.graphic(rows,values,guide)+'</div>');
  return '<div class="place-example strip-example"><div class="place-slides" role="status" aria-atomic="true">'+slides.join('')+
   '</div><div class="place-controls js"><button type="button" data-demo="back">Previous step</button>'+
   '<button type="button" data-demo="next">Next step</button></div></div>';
 }
 function board(c,i,view){
  const rows=tasks.layout(c);
  const btn=(action,name,label=name,extra='')=>'<button type="button" data-strip="'+action+'" aria-label="'+label+', problem '+i+'"'+extra+'>'+name+'</button>';
  const controls=rows.map((row,j)=>{
   const name=strips.label(j),id='strip-'+i+'-'+name;
   if(row.locked)return '';
   const choices=Array.from({length:strips.capacity(row)+1},(_,k)=>'<option>'+k+'</option>').join('');
   return '<div class="strip-row" data-strip-row="'+j+'"><label for="'+id+'">'+(row.given?'Add to ':'Shade ')+name+
    '<span class="sr"> in equal parts for problem '+i+'</span></label><div class="strip-keys">'+
    btn('remove','−','Remove one part from '+name)+'<select autocomplete="off" id="'+id+'"><option value="">–</option>'+
    choices+'</select>'+btn('add','+','Shade one more part on '+name)+'</div></div>';
  }).join('');
  const compare=rows.length===2?btn('edges','Line up edges','Line up edges',' aria-pressed="false"'):'';
  return '<div class="strip-board js" data-strips="'+view.safe(JSON.stringify(rows))+'">'+
   '<input type="hidden" class="strip-state" data-save value="" autocomplete="off">'+
   '<p class="small strip-instruction">'+tasks.instruction(c)+' '+(rows.some(r=>r.given)?'Solid parts are given. ':'')+'Stripes show what you add.</p>'+
   '<div class="strip-picture"></div><div class="strip-status" role="status" aria-atomic="true"></div>'+
   '<div class="strip-inputs">'+controls+'</div><div class="place-controls">'+compare+btn('undo','Undo')+btn('redo','Redo')+btn('clear','Start over')+'</div>'+
   '</div><noscript>'+view.stripBoard(c)+'<label>My shaded parts<span class="sr"> for problem '+i+'</span><textarea rows="2"></textarea></label></noscript>';
 }
 return {info,demo,board};
})();
if(typeof module==='object'&&module.exports)module.exports=StripMarkup;
