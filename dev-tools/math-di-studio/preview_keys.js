// Appended only to the isolated, temporary teacher preview. This window
// sends a fixed keyboard action, never the preview's fields or settings.
window.addEventListener('keydown',event=>{
 if(event.defaultPrevented||event.isComposing||event.key!=='Escape')return;
 event.preventDefault();
 window.parent.postMessage('worksheet-preview-exit','*');
});
