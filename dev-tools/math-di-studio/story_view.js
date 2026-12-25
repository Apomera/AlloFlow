// Shared by the private teaching guide and the public practice and projector pages.
const storyPhases=['Watch','Compare','New story','Return'];
const storyGap='Count five taps. Pause, then show three fingers or point to three objects.';
const storyMissing=c=>c.labels[c.target];
const verdicts=['Both fit','Change the label','Change the number'];
function proposed(c){
 return c.proposal.label+' · '+c.proposal.value+(c.type==='percent'?'%':'');
}
function storyVerdict(c){
 return verdicts[c.proposal.issue]+'. '+storyMissing(c)+' · '+c.n+(c.type==='percent'?'%':'');
}
function storyText(c){
 const lines=c.q.split(/(?<=\.) /);
 return '<div class="story-reader"><div id="story-lines" class="story-words" aria-live="polite">'+lines.map((s,i)=>
  '<span'+(i===lines.length-1?' class="story-ask"':'')+'>'+s+'</span>').join(' ')+'</div>'+
  '<div class="row story-read-tools"><button type="button" aria-pressed="false" data-act="story-lines" data-arg="0">Read in parts</button>'+
  '<button type="button" hidden data-act="story-lines" data-arg="-1">Previous</button><button type="button" hidden data-act="story-lines" data-arg="1">Next line</button></div></div>';
}
function storyLines(button,move){
 const box=button.closest('.story-reader');
 const [toggle,back,next]=box.querySelectorAll('button'),lines=box.querySelectorAll('.story-words span');
 const active=move!==0||toggle.getAttribute('aria-pressed')!=='true';
 const i=move?Number(box.dataset.line)+move:0;
 if(i<0||i>=lines.length)return;
 box.dataset.line=i;
 lines.forEach((x,j)=>x.hidden=active&&i!==j);
 toggle.setAttribute('aria-pressed',String(active));toggle.textContent=active?'Full story':'Read in parts';
 back.hidden=next.hidden=!active;back.disabled=!i;next.disabled=i===lines.length-1;
 if(button.disabled)(button===next?back:next).focus();
}
function storyDiagram(c,solved=false){
 const {type,values:v,target:t,labels}=c,[a,b]=v;
 const pct=type==='percent';
 const number=i=>!solved&&i===t?'?':pct?(v[i]*10)+'%':v[i];
 const segment=(value,weight,kind='')=>'<span class="tape-part '+kind+'" style="flex:'+weight+'">'+value+'</span>';
 const band=parts=>'<div class="tape-row">'+parts+'</div>';
 const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 let body,desc;
 if(type==='groups'){
  const unknownCount=!solved&&t===0;
  const groups=unknownCount?segment(b,1,'accent')+segment('…',2,'gap-part'):repeat(a,i=>segment(number(1),1,i===0?'accent':''));
  body=band(segment(number(2),1,'whole'))+band(groups);
  desc=unknownCount?'The number of equal groups is unknown.':a+' equal groups with '+(!solved&&t===1?'an unknown amount':b)+' in each.';
 }else if(type==='quarters'){
  body=band(segment(a,1,'whole'))+band(repeat(4,i=>segment(solved?a/4:i<b?'✓':'',1,i<b?'accent':'')));
  desc='Four equal sections. '+b+' selected.';
 }else if(pct){
  body=band(segment('100%',1,'whole'))+band(repeat(10,i=>segment(i<a?'●':'',1,i<a?'accent':'')));
  desc=a+' out of ten equal sections are marked.';
 }else{
  body=band(segment(number(2),1,'whole'))+band(segment(number(0),a)+segment(number(1),b,type==='compare'?'gap-part':'accent'));
  desc=type==='compare'?'The bars line up at the left. A dashed section marks the difference.':'The two parts together match the whole.';
 }
 const list=labels.map((name,i)=>name+' · '+(!solved&&i===t?'unknown':number(i)));
 return '<div class="story-diagram" role="img" aria-label="'+desc+' '+list.join('. ')+'"><div aria-hidden="true">'+body+
  '<div class="story-values">'+labels.map((name,i)=>'<span class="'+(t===i?'wanted':'')+'">'+name+' <strong>'+number(i)+'</strong></span>').join('')+'</div></div></div>';
}
function storyProof(c,level=3){
 if(level<1)return '';
 return '<div class="story-proof">'+storyDiagram(c,level>=3)+
  (level>=2?'<div class="story-relation">'+c.relation.replaceAll('□','<span role="img" aria-label="missing number">□</span>')+'</div><p>'+c.why+'</p>':'')+
  (level>=3?'<p class="story-work">'+c.work+'</p><strong class="story-answer">'+c.expr+' = '+c.n+'</strong><p>'+c.result+'</p><div class="story-check"><b>Check</b> · '+c.check+'</div>':'')+'</div>';
}
function storyProgress(step){
 return '<div class="trail story-trail">'+storyPhases.map((s,j)=>'<span '+(j===step?'class="now" aria-current="step"':'')+'>'+(j+1)+' · '+s+'</span>').join('')+'</div>';
}
function storyContrast(pack){
 return '<details class="story-contrast"><summary>What changed between the stories?</summary>'+
  pack.cards.slice(0,2).map((c,i)=>'<p><b>'+(i+1)+'</b> · '+c.q+'</p>').join('')+
  '<p>'+pack.contrast+'</p></details>';
}
if(typeof registerActions==='function'){
 registerActions({'story-lines':(btn,arg)=>storyLines(btn,Number(arg))});
}
