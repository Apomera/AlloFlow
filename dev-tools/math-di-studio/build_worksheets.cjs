'use strict';
// The full Studio and focused worksheet checks call the same builder.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const read=file=>fs.readFileSync(path.resolve(__dirname,file),'utf8');
const inline=value=>JSON.stringify(value).replace(/</g,'\\u003c');
function buildBilingualPack(){
 const sb=require('../../packets_station_bilingual.js');
 const langs={};
 for(const code of Object.keys(sb.LANGUAGES||{})){
  const info=sb.LANGUAGES[code],st=info.strings||{};
  const terms=(typeof sb.getMathTerms==='function'?sb.getMathTerms('studio',code):[])
   .map(t=>[t.term,t.translation]);
  langs[code]={
   name:info.name||code,
   nativeName:info.nativeName||info.name||code,
   dir:info.dir||'ltr',
   heading:st.directions_heading||'Directions',
   intro:st.intro||'',
   glossaryHeading:st.glossary_heading||'Math glossary',
   readAloud:st.read_aloud||'Listen',
   terms
  };
 }
 return {langs};
}
function stepResponseControls(j){
 const {presets,max}=require('./decision_steps.js');
 const choices=Object.entries(presets).map(([id,labels])=>'<option value="'+id+'">'+labels.join(' / ')+'</option>').join('');
 return '<label for="prompt-format-'+j+'">Step '+j+' · Response</label>'+
  '<select id="prompt-format-'+j+'" data-chg="step-format" data-arg="'+j+'"><option value="text">Write in</option>'+choices+
  '<option value="custom">My own choices</option></select>'+
  '<div id="prompt-list-box-'+j+'" hidden><label for="prompt-list-'+j+'">Step '+j+' · Choices</label>'+
  '<textarea rows="3" maxlength="100" id="prompt-list-'+j+'" aria-describedby="prompt-rule-'+j+'"></textarea>'+
  '<p id="prompt-rule-'+j+'">Give 2 to 4 choices, one per line. Use up to '+max+' characters each.</p></div>'+
  '<div id="prompt-typed-'+j+'"><label for="prompt-key-'+j+'">Step '+j+' · Teacher key <span>Optional</span></label>'+
  '<input id="prompt-key-'+j+'" maxlength="32"></div>'+
  '<div id="prompt-choice-'+j+'" hidden><label for="prompt-expected-'+j+'">Step '+j+' · Teacher key <span>Optional</span></label>'+
  '<select id="prompt-expected-'+j+'" data-chg="draft"></select></div>';
}
function writingControls(prefix){
 const {names,sizes}=require('./writing_space.js');
 const page=prefix==='page',id=page?'':prefix+'-';
 const change=page?' data-chg="update"':prefix==='row'?' data-chg="draft"':'';
 const options=page?{blank:'Standard',open:names.open,ruled:names.ruled,grid:names.grid}:{default:'Use page settings',...names};
 return '<label for="'+id+'space">'+(page?'Default writing space':'Writing space')+'</label>'+
  '<select id="'+id+'space"'+change+'>'+Object.entries(options).map(([key,name])=>
   '<option value="'+key+'">'+name+'</option>').join('')+'</select>'+
  '<div id="'+id+'work-size" hidden><label for="'+id+'work-rows">Height</label>'+
  '<select id="'+id+'work-rows"'+change+'>'+sizes.map(n=>'<option value="'+n+'">'+n+' rows</option>').join('')+
  '</select></div>';
}
function buildWorksheets(files,lessons){
 // Both formats use the same plan. Only the digital file gets the dedicated
 // student controller. Pin its exact text independently of worksheet content.
 const math=require('./worksheet_math.js');
 const coreSkills=math.allSkills(lessons.map(({id,title})=>({id,title})));
 const skills=math.catalogSkills(lessons.map(({id,title})=>({id,title})));
 const notation=read('fraction_notation.css')+'\n'+read('digit_sheet.css')+'\n'+read('group_sheet.css')+'\n',sheetCSS=notation+read('worksheet.css');
 const biPreamble='const STUDIO_BILINGUAL='+inline(buildBilingualPack())+';\n';
 const player=(biPreamble+['paired_rows.js','paired_player.js','strip_model.js','place_value.js','jump_line.js','jump_player.js','strip_player.js','digit_readback.js','trade_tray.js','group_player.js','digit_player.js','math_pad.js','work_record.js','student_files.js','digital_player.js'].map(read).join('\n')).replace(/\r\n?/g,'\n');
 const qrSource=require('../../packets_qr_crypto.js').studentEmbedSource().replace(/\r\n?/g,'\n');
 const qrPlayer='const STUDIO_QR='+qrSource+';\n'+player;
 const previewKeys=read('preview_keys.js').replace(/\r\n?/g,'\n');
 const previewHash=createHash('sha256').update(player+'\n'+previewKeys).digest('base64');
 const digitalAssets={previewKeys,previewHash,player,hash:createHash('sha256').update(player).digest('base64'),qrPlayer,qrHash:createHash('sha256').update(qrPlayer).digest('base64'),css:notation+read('digital.css')+'\n'+read('math_pad.css')};
 const sheetScripts=['strip_model.js','fraction_tasks.js','strip_markup.js','jump_line.js','place_value.js','column_tasks.js','wide_numbers.js','wide_tasks.js','trade_tray.js','group_tasks.js','group_art.js','wide_entry.js','wide_comparison.js','missing_amounts.js','doubles_tasks.js','paired_rows.js','worksheet_math.js','worksheet_lesson.js','worksheet_sections.js','worksheet_examples.js','decision_steps.js','writing_space.js','number_choices.js','digit_rows.js','worksheet_engine.js','worksheet_batch.js','contrast_notes.js','worksheet_view.js','digital_sheet.js','work_record.js','worksheet_return.js','problem_desk.js','answer_editor.js','worksheet_editor.js','worksheet_files.js','worksheet_index.js','sheet_navigation.js','student_preview.js','worksheet_ui.js','sample_catalog.js','sample_picker.js','comparison_lesson.js','lesson_revision.js','lesson_planner.js','skill_guide.js','skill_finder.js','teaching_visual.js','worksheet_teaching.js','teach_work.js','step_observations.js','step_report.js','step_review.js','place_review.js','review_work.js','batch_editor.js','example_editor.js','question_bank.js','bank_editor.js','contrast_lesson.js','contrast_editor.js','worksheet_delivery.js'];
 const sheets=require('./worksheet_engine.js')(coreSkills,math);
 const example=sheets.plan(sheets.generate(sheets.base('bridge')));
 const sheetView=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
 const tryFirst=sheets.plan(sheets.tryFirst('bridge'));
 assert.equal(tryFirst.code,example.code);
 const choices=sheets.plan(sheets.choiceStart('bridge'));
 const worksheetReview=require('./worksheet_return.js')(sheets,sheetView,digital);
 const coached=sheets.plan(worksheetReview.coachStart('bridge')),stepped=sheets.plan(worksheetReview.stepStart('bridge'));
 // Use the very same plan for each sample's three files and editable copy.
 const sampleSets=[];
 function sampleSet(id,name,description,plan,html,print,key){
  files.set(html,digital.file(plan,sheetView,digitalAssets));
  files.set(print,sheetView.file(plan,false,sheetCSS));
  files.set(key,sheetView.file(plan,true,sheetCSS));
  sampleSets.push({id,name,description,code:plan.code,setup:plan.s,html,print,key});
 }
 const lesson=sheets.lessons.defaults('groups');
 lesson.bounds[0]=[4,4];lesson.bounds[2]=[8,32];
 Object.assign(lesson,{review:'share',reviewCount:1,answers:3,optional:true});
 sampleSet('lesson','Four equal groups','Teach two problems, try two, review sharing and finish with a new story.',sheets.plan(sheets.lessons.build(lesson)),
  'Math-lesson.html','Math-lesson-print.html','LessonKey.html');
 sampleSet('sections','Trays of tiles','Model totals and equal shares. Open the example in section two one step at a time.',sheets.plan(require('./section_sample.cjs')(sheets)),
  'Math-sections.html','Math-sections-print.html','SectionKey.html');
 const contrast=require('./contrast_lesson.js')(sheets,math);
 sampleSet('contrast','Pause at ten','Compare two sums that start at 8. Work together, try a new sum and come back to a story.',sheets.plan(contrast.sample()),
  'Math-contrast.html','Math-contrast-print.html','ContrastKey.html');
 sampleSet('regroup','Do I need to open a ten?','Compare two subtraction examples. Explain when a ten needs to be opened, then choose a method for four new problems.',sheets.plan(require('./column_sample.cjs')(sheets)),
  'Math-regroup.html','Math-regroup-print.html','RegroupKey.html');
 const comparisons=require('./comparison_lesson.js')(sheets,math);
 const comparing=comparisons.build({...comparisons.defaults('groups'),model:[3,4],level:0,format:'tiles',seed:6});
 sampleSet('compare','One group or the total?','Compare two tile stories. Watch what changes when the missing number moves. Practice both kinds, then try two stories on your own.',sheets.plan(comparing),
  'Math-compare.html','Math-compare-print.html','CompareKey.html');
 const doubles=comparisons.build({...comparisons.defaults('doubles'),model:[5,5],seed:1});
 doubles.digital.pad=true;
 sampleSet('doubles','A double or one more?','Match two rows of counters. Use a double to add one more. Choose a first move, then solve two tile stories.',sheets.plan(doubles),
  'Math-doubles.html','Math-doubles-print.html','DoublesKey.html');
 const difference=comparisons.build({...comparisons.defaults('startMinus'),model:[5,7],level:0,seed:1});
 difference.digital.pad=true;
 sampleSet('difference','The start or the amount taken?','Try two subtraction equations with the same amount left. Label each part, decide what is missing and finish with two tile stories.',sheets.plan(difference),
  'Math-difference.html','Math-difference-print.html','DifferenceKey.html');
 const quotient=comparisons.build({...comparisons.defaults('startDivide'),model:[3,4],level:0,seed:1,format:'tiles'});
 quotient.digital.pad=true;
 sampleSet('quotient','The total or the number of groups?','Share tiles on trays. Label the total, the number of groups and the number in each. Solve both kinds of division story.',sheets.plan(quotient),
  'Math-quotient.html','Math-quotient-print.html','QuotientKey.html');
 const places=sheets.lessons.build({...sheets.lessons.defaults('crossZeros',1),
  modelPair:[4003,1578],format:'math',review:'tradePlaces',reviewCount:1,reviewLevel:1,optional:true});
 places.title='Trade through zeros';
 places.directions='Follow each trade. Use the new amounts. Add back to check your work.';
 places.digital.pad=true;
 places.items[0][0]=5002;places.items[0][1]=1267;
 places.items[1][0]=6035;places.items[1][1]=178;
 sampleSet('places','Trade through zeros','Watch a trade pass through two zeros. Start with the digits in place, line them up yourself and try four problems without a chart.',sheets.plan(places),
  'Math-places.html','Math-places-print.html','PlacesKey.html');
 const tradePath=comparisons.build({...comparisons.defaults('tradePlaces'),level:0,model:[513,107]});
 tradePath.digital.pad=true;
 sampleSet('path','Where does the trade start?','Compare 513 and 503 as starting numbers. Point to where a trade begins. Mix the two moves and finish with two stories.',sheets.plan(tradePath),
  'Math-path.html','Math-path-print.html','PathKey.html');
 // Use the same first teaching moves in class and on both student copies.
 const groupPlan=(id,level,pair,numbers,review,title,directions)=>{
  const lesson={...sheets.lessons.defaults(id,level),modelPair:pair,review,reviewLevel:0,reviewCount:1,
   format:'both',optional:true};
  const setup=sheets.lessons.build(lesson);
  setup.title=title;setup.directions=directions;setup.digital.pad=true;
  numbers.forEach(([a,b],i)=>setup.items[i].splice(0,3,a,b,i===numbers.length-1?3:0));
  return sheets.plan(setup);
 };
 const arrays=groupPlan('fiveGroups',0,[7,4],[[6,4],[7,3],[8,4],[6,3],[3,5],[9,3]],'groups',
  'Five rows and the rest','Count the first five rows. Count the rows that are left. Put both amounts together.');
 sampleSet('arrays',arrays.title,'Build a fact from five equal groups. Focus on one part of the array, then combine both parts. Finish with a story.',arrays,
  'Math-arrays.html','Math-arrays-print.html','ArraysKey.html');
 const products=groupPlan('splitTimes',1,[4,23],[[4,21],[3,24],[32,3],[5,20],[7,4],[26,3]],'fiveGroups',
  'One factor in two parts','Find the product with the tens and the product with the ones. Add the two amounts.');
 sampleSet('products',products.title,'Multiply with tens and ones. Turn an array, look for a zero and try a story without a chart.',products,
  'Math-products.html','Math-products-print.html','ProductsKey.html');
 const shares=groupPlan('shareTrade',0,[72,3],[[75,3],[78,3],[54,2],[92,4],[84,4],[56,4]],'shareTens',
  'Share the tens that are left','Give each group the same number of tens. Trade any leftover tens. Share all the ones.');
 sampleSet('shares',shares.title,'Divide by place. Give each group whole tens, trade what is left and show the ones in each group. Check with multiplication.',shares,
  'Math-shares.html','Math-shares-print.html','SharesKey.html');
 const exchange=comparisons.build({...comparisons.defaults('shareTens'),level:0,model:[69,3]});
 exchange.digital.pad=true;
 sampleSet('exchange','Does a ten need to be traded?','Compare 69 ÷ 3 with 72 ÷ 3. Decide whether whole tens can be shared equally, then try two new stories.',sheets.plan(exchange),
  'Math-exchange.html','Math-exchange-print.html','ExchangeKey.html');
 sampleSet('digits','When there are no tens','Trade across a zero. Use a chart with the numbers in place, line them up yourself and solve three new problems without the chart.',sheets.plan(require('./digit_sample.cjs')(sheets)),
  'Math-digits.html','Math-digits-print.html','DigitsKey.html');
 sampleSet('explain','How did you check?','Compare the ones before subtracting. Use blocks to explain two choices, then try three questions without choices.',sheets.plan(require('./explain_sample.cjs')(sheets)),
  'Math-explain.html','Math-explain-print.html','ExplainKey.html');
 sampleSet('decision','Do the ones make a new ten?','Compare two examples one unit apart. Choose before adding, then try two stories without prompts.',sheets.plan(require('./decision_sample.cjs')(sheets)),
  'Math-decision.html','Math-decision-print.html','DecisionKey.html');
 sampleSet('writing','Where does the new ten go?','Use blocks, line up digits on a grid and explain a missing ten. Try the math pad to type numbers and signs.',sheets.plan(require('./writing_sample.cjs')(sheets)),
  'Math-writing.html','Math-writing-print.html','WritingKey.html');
 sampleSet('strips','Equal lengths','Split every part in two. Match the shaded length, then try new fractions on your own.',sheets.plan(worksheetReview.stripStart('equivalent')),
  'Math-strips.html','Math-strips-print.html','StripKey.html');
 sampleSet('jumps','Jump through ten','Watch each jump, make your own path, then try two problems without a line.',sheets.plan(worksheetReview.jumpStart('bridge')),
  'Math-jumps.html','Math-jumps-print.html','JumpKey.html');
 sampleSet('blocks','Trade a ten','Open a ten, keep a step and subtract. Try two new problems without blocks.',sheets.plan(worksheetReview.blockStart('unbundle')),
  'Math-blocks.html','Math-blocks-print.html','BlockKey.html');
 sampleSet('counters','Share counters','Deal counters into groups together. Try two new problems on your own.',sheets.plan(worksheetReview.counterStart('share')),
  'Math-counters.html','Math-counters-print.html','CounterKey.html');
 sampleSet('steps','Step by step','Fill in the steps for two problems. Solve two more without prompts.',stepped,
  'Math-steps.html','Math-steps-print.html','StepKey.html');
 sampleSet('coach','Guide, then try','Solve two together. Try two new problems without hints or choices.',coached,
  'Math-guide.html','Math-guide-print.html','GuideKey.html');
 sampleSet('pick','Answer choices','Choose from two, three and four answers, then write the last one.',choices,
  'Math-choices.html','Math-choices-print.html','ChoiceKey.html');
 sampleSet('try','Try first','Open hints and work mats on demand in HTML. Paper shows them up front.',tryFirst,
  'Math-try-first.html','Math-try-print.html','TryKey.html');
 sampleSet('teach','Teach and fade','Model an example and guide the first problem. Continue with three write-ins.',example,
  'Math-digital.html','Math-worksheet.html','WorksheetKey.html');
 const shell=read('worksheet.html').replace('<!--EDITORS-->',()=>read('sheet_navigation.html')+read('worksheet_delivery.html')+read('worksheet_editor.html')+read('review_work.html')+read('teach_work.html')+read('lesson_planner.html')+read('skill_finder.html')+read('batch_editor.html')+read('example_editor.html')+read('bank_editor.html')+read('contrast_editor.html')).replace('/*COPY*/',()=>sheetCSS)
  .replace('/*EDITOR*/',()=>read('worksheet_ui.css')+'\n'+read('sheet_navigation.css')+'\n'+read('student_preview.css')+'\n'+read('problem_desk.css')+'\n'+read('worksheet_delivery.css')+'\n'+read('review_work.css')+'\n'+read('step_review.css')+'\n'+read('teach_work.css')+'\n'+read('lesson_planner.css')+'\n'+read('skill_finder.css')+'\n'+read('batch_editor.css')+'\n'+read('example_editor.css')+'\n'+read('bank_editor.css')+'\n'+read('contrast_editor.css'))
  .replace(/<!--STEP-([12])-->/g,(_,n)=>stepResponseControls(n))
  .replace(/<!--SPACE-(page|row|batch)-->/g,(_,kind)=>writingControls(kind))
  .replace('/*CLASS*/',()=>notation+read('class_board.css'))
  .split('<!--APP-->');
 assert.equal(shell.length,2);
 // Read the repository's existing offline library, keeping the teacher
 // editor fully local. Student renderers never receive this program.
 const zip=read('../../jszip/3.10.1/jszip.min.js').replace(/\r\n?/g,'\n');
 assert.equal(createHash('sha256').update(zip).digest('hex'),'acc7e41455a80765b5fd9c7ee1b8078a6d160bbbca455aeae854de65c947d59e');
 const preamble='const teacherShell='+inline(shell)+',teacherProgram=document.currentScript.textContent;\n'+
  'const skills='+inline(skills)+',sampleSets='+inline(sampleSets)+',digitalAssets='+inline(digitalAssets)+';\n';
 const program=(preamble+'/*!\n'+read('worksheet_zip_notices.txt')+'\n*/\n'+zip+'\n;\n'+sheetScripts.map(read).join('\n')+'\n').replace(/\r\n?/g,'\n');
 assert.ok(!/<\/script/i.test(program));
 const teacherHash=createHash('sha256').update(program).digest('base64');
 files.set('Worksheets.html',shell[0].replace('__CSP__',teacherHash)+'<script>'+program+'</script>'+shell[1]);
 return sampleSets;
}
buildWorksheets.bilingualPack=buildBilingualPack;
module.exports=buildWorksheets;
if(require.main===module){
 const out=process.argv[2];
 if(!out||fs.existsSync(out))throw Error('Provide a new worksheet test folder.');
 const files=new Map();
 buildWorksheets(files,require('./lessons.cjs'));
 fs.mkdirSync(path.join(out,'Students'),{recursive:true});
 for(const [file,html] of files)fs.writeFileSync(path.join(out,file.startsWith('Math-')?'Students':'',file),html,{flag:'wx'});
 console.log(files.size+' worksheet files');
}
