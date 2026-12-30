// Only six public practice cards are present. No roster, file import, result
// download, timer, storage or link to the teacher's copy.
document.body.className='pairs slips';
document.title=data.title+' · Exit cards';
const letters='ABCDEF';
let cardIndex=-1,stage='choose',answer=null;
el('foot').textContent='Practice only · You can point, write, draw, speak or use AAC. Nothing is sent or saved. Clear your card before passing the device to someone else.';
function chooseCard(i=-1){
 StudioAudio.stop();
 cardIndex=i;answer=null;stage=i<0?'choose':'try';drawCard();
}
function ready(partner=false){
 const value=el('g-answer').value.trim();
 if(!partner&&!parseMathAnswer(value)){
  el('live').textContent='Enter a number or choose “Answer another way”.';el('g-answer').focus();return;
 }
 answer=partner?null:value;
 stage=stage==='retry'?'second':'first';drawCard();
}
function drawCard(){
 StudioAudio.stop();
 StudioBilingual.mount();
 const c=data.cards[cardIndex],second=stage==='second',model=stage==='model';
 el('live').textContent='';
 setSafeDom(el('top'),'<small>Exit cards · Practice</small><h1>'+data.title+'</h1>');
 setSafeDom(el('actions'),c?button('Clear card','gc-choose',false,-1):'');
 if(!c){
  setSafeDom(el('view'),'<section>'+heading('Choose your letter')+'<p>Use the letter your teacher gave you. Take your time.</p>'+
   '<div class="g-letters">'+data.cards.map((_,i)=>button(letters[i],'gc-choose',false,i)).join('')+'</div></section>');
 }else{
  const asking=['try','retry'].includes(stage);
  const q=c.q.replace('□','<span role="img" aria-label="missing number">□</span>');
  const matches=answer!==null&&answersMatch(answer,c.n);
  const panel=asking?'<div class="studio-audio-bar">'+StudioAudio.button('g-q','Listen')+'</div>'+
   '<h2>'+(stage==='try'?'Your turn':'Try it again')+'</h2><p>Work it out. Show how you know.</p>'+
   '<label for="g-answer">My answer</label><div class="row"><input id="g-answer" type="text" inputmode="decimal" maxlength="10" autocomplete="off">'+
   button('I’m ready','gc-ready',true)+'</div>'+StudioPad.html('g-answer')+'<div class="row gap">'+button('Answer another way','gc-ready',false,'partner')+button('Skip this card','gc-choose',false,-1)+'</div>':
   model?'<div class="studio-audio-bar">'+StudioAudio.button('g-q,gc-model-say','Listen')+'</div><h2>Look at one way</h2><p id="gc-model-say">'+c.hint+'</p>'+button('Hide and try again','gc-retry',true):
   '<h2>'+(stage==='first'||second?'Show your teacher':'Check your answer')+'</h2><p>'+(answer===null?'Show your answer in a way that works for you.':'Your answer · <b>'+answer+'</b>')+'</p>'+
   (stage==='first'||second?'<p>Wait for your teacher before checking. Explain how you solved it.</p>'+row(
    button('Check with my teacher','gc-stage',true,second?'review':'check'),
    button('Change answer','gc-stage',false,second?'retry':'try')):
    '<p>'+(answer===null?'Compare what you showed with the example.':matches?'Your number matches. Tell what it means.':'Let’s work through it together.')+'</p>'+
    row(button('See the model','gc-stage',true,'model'),button('Finish and clear','gc-choose',false,-1)));
  setSafeDom(el('view'),'<div class="grid pair-grid"><article class="pair-problem"><small>Slip '+letters[cardIndex]+
   (['retry','second','review'].includes(stage)?' · After a model':'')+'</small><h2 id="g-q" class="pair-text" tabindex="-1">'+q+'</h2>'+
   (model?pairProof(c):'')+'</article><aside>'+panel+'</aside></div>');
  if(el('g-answer'))el('g-answer').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ready()}};
 }
 focusTitle();
}
function heading(text){return '<h2 tabindex="-1">'+text+'</h2>'}
registerActions({
 'gc-choose':(_,arg)=>chooseCard(Number(arg)),
 'gc-ready':(_,arg)=>ready(arg==='partner'),
 'gc-retry':()=>{answer=null;stage='retry';drawCard()},
 'gc-stage':(_,arg)=>{stage=arg;drawCard()}
});
drawCard();
