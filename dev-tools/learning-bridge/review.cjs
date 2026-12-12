// Build a separate, teacher-only entry point from a trusted local Studio release.
// All files in math-studio/ (including the native editor) stay byte-identical.
const fs=require('node:fs'),path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'review-desk.'+name),'utf8');
function buildReview(studio,lessons){
  const editor=studio.files.get('Worksheets.html').toString('utf8');
  // Keep normal Studio links for other releases until we have tested their editor API.
  const contract=['const worksheetReview=createReturnReview(sheets,SheetView,DigitalSheet)',
    'function applySetup(', 'el(\'work-file\').onchange=async', 'id="review-work"',
    'id="return-dialog"', 'id="show-samples"', 'href="Start.html"', ',sampleSets=[{',
    'id="paper-version"', 'id="use-paper"', 'id="make-retry"'];
  if(studio.edition>=19)contract.push('id="teach-selected"','id="teach-dialog"','id="teach-here-view"');
  if(studio.linked)contract.push('const WorkRecord=', 'WorkRecord.parse', 'id="return-show"', 'id="return-list"');
  if((!studio.linked&&![18,19].includes(studio.edition))||!contract.every(s=>editor.includes(s))){
    console.warn('Using the original Studio review workflow for this editor.');
    return null;
  }
  const head=editor.indexOf('</head>'),end=editor.lastIndexOf('</body>');
  if(head<0||end<head||!editor.slice(end).trim().endsWith('</body></html>'))throw Error('Unexpected Studio editor layout');
  const numbers=JSON.stringify(studio.worksheetNumbers||{});
  const setupData=JSON.stringify(lessons?.sets||[]).replaceAll('<','\\u003c');
  let desk=source('html');
  if(studio.linked)desk=desk
    .replace('the latest <strong>My-math HTML</strong> file from each student.', 'each student’s latest file. Use either <strong>My-math HTML</strong> or <strong>answers JSON</strong>.')
    .replace('accept=".html,.htm,text/html"','accept=".html,.htm,text/html,.json,application/json"')
    .replace('Ready-made worksheets','Math lessons and ready-made sets');
  const page=editor.slice(0,head).replace(/<title>[^<]+<\/title>/,'<title>Returned worksheets · Math Intervention Studio</title>')+
    '<style>'+source('css')+'</style>'+
    editor.slice(head,end).replace('href="Start.html"','href="math-studio/Start.html"')+
    desk+'<script type="application/json" id="lab-numbers">'+numbers+'</script><script type="application/json" id="lab-setups">'+setupData+'</script><script>'+source('js')+'</script>'+editor.slice(end);
  function connect(home){
    const hook='id="reviewStudio" href="math-studio/Worksheets.html"';
    if(!home.includes(hook))throw Error('Missing Studio review link');
    if(studio.linked)home=home.replace('Math Studio · My-math HTML','Math Studio · My-math HTML or answers JSON')
      .replace('Use the saved worksheet, not the original blank copy.', 'Choose one saved copy per student. Both formats include their work.');
    return home.replace(hook,'id="reviewStudio" href="studio-review.html"')
      .replace('<!--REVIEW-TOUR-->',lessons?
        '<div><h3>Teach and review one lesson</h3><p>Model 32 − 5. Two fictional students ask for help on the next problem, 31 − 8. Review their steps and teach it together.</p>'+
        '<div class="mathTour"><button id="tourMath" class="primary">Teach M15 →</button>'+
        '<a id="tourReview" href="studio-review.html#demo" target="_blank" rel="noopener">Review math work ↗</a></div></div>':
        '<div><h3>Teach from a help request</h3><p>Two fictional students asked about 32 − 5. Compare their models, then '+
        (studio.edition>=19?'choose <strong>Teach together</strong> to present the problem without displaying student work.':
          'plan group practice with a fresh copy of the problem.')+'</p>'+
        '<a class="primary" id="tourReview" href="studio-review.html#demo" target="_blank" rel="noopener">Review math work ↗</a></div>')
      .replace('Choose Review student work in the worksheet editor.',
        (lessons?'Math lessons and ready-made sets':'Ready-made sets')+' match automatically. For custom sets, add your original setup JSON.')
      .replace('Select the same worksheet name here. Some sets share a code.',
        'For multiple files, open <a href="studio-review.html" target="_blank" rel="noopener">Returned worksheets ↗</a>. To review a single file here, select the same worksheet name. Some sets share a code.');
  }
  return {page,connect};
}
module.exports={buildReview};
