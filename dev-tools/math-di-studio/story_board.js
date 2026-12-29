// Public story prompts only. Use a local fragment to open the selected story.
document.body.className='story-board';
document.title='Story lab · Class board';
const [storyId,start]=location.hash.slice(1).split('/');
const pack=Object.hasOwn(data,storyId)?data[storyId]:data.bridge;
let slideIndex=0,level=0;
function blankBoard(){
 const main=document.querySelector('main');
 main.hidden=!main.hidden;
 el('blank').textContent=main.hidden?'Resume board':'Blank screen';
}
function storySignal(){
 const node=el('signal');
 node.textContent=node.classList.toggle('show')?'Show your response':'Think quietly';
}
function boardProposal(){
 const c=pack.cards[slideIndex];
 revealStory(0);
 setSafeDom(el('story-reveal'),'<p class="story-question">Do the label and number fit?</p>'+
  '<div class="story-proposal"><small>Proposed answer</small><b>'+proposed(c)+'</b></div>'+
  '<p>'+verdicts.join(' · ')+'</p>');
 level=2;
 el('show-step').textContent='Show solution';
}
function revealStory(value){
 level=value;
 const c=pack.cards[slideIndex];
 el('signal').textContent='Think quietly';
 el('signal').classList.remove('show');
 setSafeDom(el('story-reveal'),level?storyProof(c,level):
  '<p class="story-question">What is the question asking?</p><p>Explain your thinking in any way you choose.</p>');
 el('show-step').textContent=['Show diagram','Show relationship','Show solution','Hide solution'][level];
}
function boardStory(i){
 if(!Number.isInteger(i)||i<0||i>3)return;
 slideIndex=i;
 const c=pack.cards[i];
 setSafeDom(el('top'),'<div class="tools"><div><small>Story lab · '+(i+1)+' of 4</small><h1 id="slide-name" tabindex="-1">'+storyPhases[i]+'</h1></div>'+
   '<div class="row">'+button('Short break','sb-break')+button('Start again','sb-story',false,0)+'</div></div>');
 setSafeDom(el('view'),'<div class="grid story-grid"><article class="story-card">'+storyText(c)+
  '<div id="signal" class="response" role="status"></div></article>'+
  '<aside id="story-reveal" aria-live="polite"></aside></div>'+
  '<div class="row board-tools">'+(i?button('Back','sb-story',false,slideIndex-1):'')+
  button('Signal to respond','sb-signal',true)+
  '<button type="button" id="show-step" data-act="sb-reveal" aria-controls="story-reveal"></button>'+
  button('Check a proposal','sb-proposal')+
  button('Try again','sb-story',false,slideIndex)+
  (i<3?button('Next',i===2?'sb-break':'sb-story',false,i===2?3:slideIndex+1):'')+'</div>');
 revealStory(0);
 el('slide-name').focus();
}
function storyBreak(destination=slideIndex){
 setSafeDom(el('top'),'<h1 id="slide-name" tabindex="-1">Short break</h1>');
 setSafeDom(el('view'),'<article><h2>'+storyGap+'</h2>'+button('Ready to continue','sb-story',true,destination)+'</article>');
 el('slide-name').focus();
}
registerActions({
 'sb-blank':()=>blankBoard(),
 'sb-signal':()=>storySignal(),
 'sb-proposal':()=>boardProposal(),
 'sb-reveal':()=>revealStory((level+1)%4),
 'sb-story':(_,arg)=>boardStory(Number(arg)),
 'sb-break':(_,arg)=>storyBreak(arg!==undefined&&arg!==''?Number(arg):slideIndex)
});
setSafeDom(el('actions'),'<button type="button" id="blank" data-act="sb-blank">Blank screen</button>');
el('foot').textContent='Point, write, speak or use AAC. Use the arrows to move through the stories. Esc blanks or restores the screen.';
boardStory(/^[0-3]$/.test(start)?Number(start):0);
if(start==='pause')storyBreak(3);
window.addEventListener('keydown',e=>{
 if(e.repeat||e.defaultPrevented||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return;
 if(e.key==='Escape'){blankBoard();return}
 if(document.querySelector('main').hidden||!el('show-step'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  if(e.key==='ArrowRight'&&slideIndex===2)storyBreak(3);
  else boardStory(slideIndex+(e.key==='ArrowRight'?1:-1));
 }
});
