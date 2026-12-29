// Only six public practice cards are present. No roster, file import, result
// download, timer, storage or link to the teacher's copy.
document.body.className='pairs slips';
document.title=data.title+' · Exit cards';
const letters='ABCDEF';
let cardIndex=-1,stage='choose',answer=null;
el('foot').textContent='Practice only · You can point, write, draw, speak or use AAC. Nothing is sent or saved. Clear your card before passing the device to someone else.';
function chooseCard(i=-1){
 cardIndex=i;answer=null;stage=i<0?'choose':'try';drawCard();
}
function ready(partner=false){
 const value=el('g-answer').value.trim();
 if(!partner&&!/^\d{1,5}$/.test(value)){
  el('live').textContent='Enter a whole number or choose “Answer another way”.';el('g-answer').focus();return;
 }
 answer=partner?null:Number(value);
 stage=stage==='retry'?'second':'first';drawCard();
}
function drawCard(){
 const c=data.cards[cardIndex],second=stage==='second',model=stage==='model';
 el('live').textContent='';
 setSafeDom(el('top'),'<small>Exit cards · Practice</small><h1>'+data.title+'</h1>');
 setSafeDom(el('actions'),c?button('Clear card','chooseCard()'):'');
 if(!c){
  setSafeDom(el('view'),'<section>'+heading('Choose your letter')+'<p>Use the letter your teacher gave you. Take your time.</p>'+
   '<div class="g-letters">'+data.cards.map((_,i)=>button(letters[i],'chooseCard('+i+')')).join('')+'</div></section>');
 }else{
  const asking=['try','retry'].includes(stage);
  const q=c.q.replace('□','<span role="img" aria-label="missing number">□</span>');
  const panel=asking?'<h2>'+(stage==='try'?'Your turn':'Try it again')+'</h2><p>Work it out. Show how you know.</p>'+
   '<label for="g-answer">My answer</label><div class="row"><input id="g-answer" type="text" inputmode="numeric" maxlength="5" autocomplete="off" onkeydown="if(event.key===\'Enter\')ready()">'+
   button('I’m ready','ready()',true)+'</div><div class="row gap">'+button('Answer another way','ready(true)')+button('Skip this card','chooseCard()')+'</div>':
   model?'<h2>Look at one way</h2><p>'+c.hint+'</p>'+button('Hide and try again',"answer=null;stage='retry';drawCard()",true):
   '<h2>'+(stage==='first'||second?'Show your teacher':'Check your answer')+'</h2><p>'+(answer===null?'Show your answer in a way that works for you.':'Your answer · <b>'+answer+'</b>')+'</p>'+
   (stage==='first'||second?'<p>Wait for your teacher before checking. Explain how you solved it.</p>'+row(
    button('Check with my teacher',"stage='"+(second?'review':'check')+"';drawCard()",true),
    button('Change answer',"stage='"+(second?'retry':'try')+"';drawCard()")):
    '<p>'+(answer===null?'Compare what you showed with the example.':answer===c.n?'Your number matches. Tell what it means.':'Let’s work through it together.')+'</p>'+
    row(button('See the model',"stage='model';drawCard()",true),button('Finish and clear','chooseCard()')));
  setSafeDom(el('view'),'<div class="grid pair-grid"><article class="pair-problem"><small>Slip '+letters[cardIndex]+
   (['retry','second','review'].includes(stage)?' · After a model':'')+'</small><h2 class="pair-text" tabindex="-1">'+q+'</h2>'+
   (model?pairProof(c):'')+'</article><aside>'+panel+'</aside></div>');
 }
 focusTitle();
}
function heading(text){return '<h2 tabindex="-1">'+text+'</h2>'}
drawCard();
