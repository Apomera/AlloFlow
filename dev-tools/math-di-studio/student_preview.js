// Make a disposable copy in its own origin. Re-render from the teacher's
// current plan, never by reading the frame. The normal export, including
// Try student view, always uses the standalone player and its own hash.
function prepareStudentPreview(){
 const modal=el('digital-dialog'),area=el('digital-test'),focus=el('digital-test-title');
 const toggle=el('test-digital'),width=el('test-width'),slot=el('test-slot');
 let frame=null,link='';
 const trialCSS=[
  'header .actions,.save-reminder,#entries-jump,#review>.actions,#review>p.small,',
  '#work-files,.notice,#options label:has(#warn-leave){display:none!important}'
 ].join('');
 function discard(){
  slot.replaceChildren();frame=null;
  if(link)URL.revokeObjectURL(link);
  link='';
 }
 function render(){
  discard();
  if(area.hidden||!modal.open||!current||keyShown)return;
  const preview={player:digitalAssets.player+'\n'+digitalAssets.previewKeys,
   hash:digitalAssets.previewHash,css:digitalAssets.css+'\n'+trialCSS};
  const html=DigitalSheet.file(current,SheetView,preview);
  link=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  frame=document.createElement('iframe');frame.setAttribute('sandbox','allow-scripts');
  frame.title='Interactive student preview';frame.setAttribute('aria-describedby','test-note');
  frame.src=link;slot.append(frame);
 }
 function close(back=false){
  area.hidden=true;modal.classList.remove('with-test');
  toggle.textContent='Preview here';toggle.setAttribute('aria-expanded','false');
  discard();if(back)toggle.focus();
 }
 width.onchange=()=>{slot.dataset.size=width.value};
 toggle.onclick=()=>{
  if(!area.hidden){close(true);return}
  modal.classList.add('with-test');area.hidden=false;
  toggle.setAttribute('aria-expanded','true');toggle.textContent='Close preview';
  render();focus.focus({preventScroll:true});
 };
 el('test-reset').onclick=()=>{render();focus.focus({preventScroll:true})};
 el('reset-display').onclick=()=>{
  el('digital-size').value='auto';el('digital-paper').checked=true;
  el('digital-spaced').checked=el('digital-words').checked=false;
  update();
 };
 window.addEventListener('message',event=>{
  if(modal.open&&frame&&event.source===frame.contentWindow&&event.data==='worksheet-preview-exit')close(true);
 });
 modal.addEventListener('close',()=>{if(!modal.open)close()});
 return {render};
}
