// Project only public questions. The fragment selects examples and a slide.
// No teacher actions, responses, dates or identifiers are loaded on this page.
document.body.className='board mix-board';
document.title='Mixed review · Class board';
const [picks,position]=location.hash.slice(1).split('/');
let deck,index=0;
function blank(){
 const main=document.querySelector('main');
 main.hidden=!main.hidden;
 el('actions').querySelector('button').textContent=main.hidden?'Resume board':'Blank screen';
}
function signal(){
 if(el('reveal').getAttribute('aria-expanded')==='true')showWork();
 const message=el('signal');
 message.classList.toggle('show');
 message.textContent=message.classList.contains('show')?'Show your response':'Think quietly';
}
function showWork(){
 const open=el('reveal').getAttribute('aria-expanded')!=='true';
 el('reveal').setAttribute('aria-expanded',String(open));
 el('reveal').textContent=open?'Hide the model':'Show the model';
 el('signal').hidden=open;
 el('signal').classList.remove('show');
 el('signal').textContent='Think quietly';
 setSafeDom(el('board-answer'),open?pairProof(deck[index].card):'');
 document.querySelector('.board-surface').classList.toggle('with-model',open);
}
function slide(i){
 const base=deck.length/3*2;
 if(i!=='pause'&&(!Number.isInteger(i)||!deck[i]))return;
 index=i;
 const pause=i==='pause',reserve=i>=base;
 const label=pause?'A short break':reserve?'Another try':'Question '+(i+1)+' of '+base;
 const extra=deck.slice(0,base/2).map((t,j)=>{
  const next=deck.findIndex(x=>x.id===t.id&&x.kind===2);
  return button('Like '+(j+1)+' &amp; '+(j+1+base/2),'mb-slide',false,next);
 });
 setSafeDom(el('top'),'<div class="tools"><div><small>Class board · Mixed review</small><h1 id="phase" tabindex="-1">'+label+'</h1></div>'+
  '<div class="sequence">'+button('Short break','mb-slide',false,'pause')+button('Start again','mb-slide',false,0)+'</div></div>');
 setSafeDom(el('view'),pause?'<article class="board-surface"><h2>'+MathMix.spacer+'</h2></article>':
  '<article class="board-surface paired-board"><div class="board-question">'+equation(deck[i].card.q.replace('□','__'))+
   '<h2>How did you decide what to do?</h2></div><div class="board-model" id="board-answer" role="status"></div>'+
   '<div class="board-feedback"><div id="signal" class="response" role="status">Think quietly</div></div></article>'+
   '<div class="row board-tools">'+(i>0?button('Back','mb-slide',false,reserve?base-1:i-1):'')+
   button('Signal to respond','mb-signal',true)+
   '<button type="button" id="reveal" aria-expanded="false" aria-controls="board-answer" data-act="mb-work">Show the model</button>'+
   button('Try again','mb-slide',false,i)+(i+1<base?button('Next','mb-slide',false,i+1):'')+'</div>');
 const moreRow=document.createElement('div');moreRow.className='row mix-more';setSafeDom(moreRow,'<b>More practice</b>'+extra.join('')+'');el('view').appendChild(moreRow);
 el('phase').focus();
}
registerActions({
 'mb-blank':()=>blank(),
 'mb-signal':()=>signal(),
 'mb-work':()=>showWork(),
 'mb-slide':(_,arg)=>slide(arg==='pause'?'pause':Number(arg))
});
function begin(){
 try{
  deck=MathMix.deck(data,picks?picks.split(','):MathMix.sample());
  if(position!==undefined&&position!=='pause'&&(!/^[0-8]$/.test(position)||!deck[Number(position)]))throw Error();
 }catch{
  setSafeDom(el('view'),'<section><h2>Open this board from Mixed review in Studio.</h2><p>Choose the skills, then select Project review.</p></section>');
  return;
 }
 setSafeDom(el('actions'),button('Blank screen','mb-blank'));
 el('foot').textContent='Point, write, speak or use AAC. Use the arrows for the main questions and Esc to blank the screen. For another try, select the numbers of the related questions.';
 slide(position==='pause'?'pause':Number(position||0));
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  if(e.key==='Escape'){blank();return}
  if(document.querySelector('main').hidden||index==='pause')return;
  const base=deck.length/3*2;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();
   if(e.key==='ArrowLeft')slide(index>=base?base-1:index-1);
   else if(index+1<base)slide(index+1);
  }
 });
}
begin();
