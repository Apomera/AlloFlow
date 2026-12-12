// Assemble one static home page. The public copy reuses only the activity
// library and directions, with a separate allowlist for math files.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const scripts=names=>names.map(f=>'<script defer src="'+f+'"></script>').join('\n');
const shared=['math.css','math-catalog.js','math-text.js','math-lessons.js'];
const privateScripts=['math-guidance.js','math-teacher.js'];
function addLessonLinks(html,teacher){
  return html.replace('</head>','<link rel="stylesheet" href="math.css">\n</head>')
    .replace('<script defer src="library.js">',scripts([...shared.slice(1),...(teacher?privateScripts:[])])+
      '\n<script defer src="library.js">')
    .replace('Choose an activity ↓</a>','Choose an activity ↓</a>\n'+
      '<button id="mathJump" class="outline" aria-controls="mathLessons">Math lessons ↓</button>');
}
function landing(studio,lessons,add,mathLesson=''){
  let home=read('home.html');
  if(studio){
    if(!home.includes('<!--STUDIO-->'))throw Error('Check Studio integration point');
    for(const [file,data] of studio.files)add('math-studio/'+file,data);
    if(Object.keys(studio.downloads).length)add('studio-downloads.js','window.labStudentFiles='+JSON.stringify(studio.downloads)+';');
    home=home.replace('<!--STUDIO-->',studio.links).replace('<!--PRACTICE-STUDIO-->',studio.practice);
    const review=require('./review.cjs').buildReview(studio,lessons);
    if(review){
      add('studio-review.html',review.page);
      home=review.connect(home);
    }
    if(lessons){
      if(!review)throw Error('Check the matching worksheet review before sharing lessons.');
      if(mathLesson&&!lessons.catalog.some(d=>d.id===mathLesson))throw Error('Check featured lesson');
      for(const [file,data] of lessons.files)add(file,data);
      for(const file of [...shared,...privateScripts])if(!lessons.files.has(file))add(file,read(file));
      home=addLessonLinks(home,true)
        .replace('<p id="libraryCount"',read('math-student.html').replace('data-featured=""','data-featured="'+mathLesson+'"')+'\n<p id="libraryCount"')
        .replace('<!--FEATURE-LESSON-->', '<div class="featureLesson"><label for="featureMath">Featured math lesson (optional)</label>'+
          '<select id="featureMath"><option value="">No featured lesson</option></select>'+
          '<p>Opens first in Math lessons. Send its files separately from Math Studio.</p></div>')
        .replace('changes the three featured activities','changes the three featured activities and optional math lesson')
        .replace('To change the three featured activities later','To change featured activities or the math lesson later')
        .replace('your three featured activities.','your three featured activities and optional math lesson.')
        .replace('<details class="handoff" id="worksheetShelf">',read('math-teacher.html')+'\n$&');
      for(const id of ['mathJump','mathLessons','teacherMath','tourMath'])
        if(!home.includes('id="'+id+'"'))throw Error('Missing math section '+id);
    }
  }else home=home.replace('id="reviewStudio" href="math-studio/Worksheets.html"','id="reviewStudio"');
  add('index.html',home);
}
module.exports={landing,addLessonLinks,shared};
