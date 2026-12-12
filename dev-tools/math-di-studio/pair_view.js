// Shared classroom and student presentation. Practice files receive only the example sets.
const pairSteps=['Watch','Compare','Try one','Switch skills','Apply'];
const pairLabels={alone:'First try',after:'After a model',help:'Still needs help',unclear:'Unclear',hint:'After a hint',skip:'Unanswered'};
function pairProgress(path,step){
 return '<small>Paired practice · '+path.title+'</small><div class="trail pair-trail">'+
  pairSteps.map((label,i)=>'<span '+(i===step?'class="now" aria-current="step"':'')+'>'+(i+1)+' · '+label+'</span>').join('')+'</div>';
}
function pairImage(c){
 let pic='';
 if(c.visual){
  const [kind,a,b]=c.visual;
  if(kind==='parts'){
   pic='<div class="pic" role="img" aria-label="Whole '+(a+b)+' with parts '+a+' and '+b+'"><b>'+(a+b)+
    '</b><div class="bar"><b style="flex:'+a+'">'+a+'</b><b style="flex:'+b+'">'+b+'</b></div></div>';
  }else pic=picture(c);
 }
 return pic;
}
function pairProof(c){
 return '<div class="worked-pair">'+pairImage(c)+'<strong>'+c.proof+'</strong>'+(c.caption?'<p>'+c.caption+'</p>':'')+'</div>';
}
function pairProblem(path,step,show=false,repeat=false,recap=false){
 const c=path.cards[step],first=path.cards[0];
 const anchor=step===1&&!repeat&&!recap?'<div class="anchor"><small>First example</small>'+first.q+' <b>'+first.proof+'</b></div>':'';
 return '<article class="pair-problem">'+anchor+'<small>'+(!step?'First example':repeat?'Try the whole problem again':step===1?'Second example':pairSteps[step])+
  '</small><h2 class="pair-text" tabindex="-1" id="'+(recap?'recap-'+step:'question')+'">'+c.q.replace('□','<span role="img" aria-label="missing number">□</span>')+'</h2>'+
  (show?pairProof(c):'')+'</article>';
}
function pairSummary(path,ratings){
 return '<ol class="pair-summary">'+ratings.map((v,i)=>'<li><strong>'+pairSteps[i+1]+' · '+pairLabels[v]+'</strong><br>'+path.cards[i+1].q+'</li>').join('')+'</ol>';
}
