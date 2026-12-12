const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const context=await b.newContext({viewport:{width:1280,height:900}});
 const p=await context.newPage();p.setDefaultTimeout(12000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const url=process.argv[2] || 'http://127.0.0.1:41874/';
 await p.goto(url);const click=t=>p.getByText(t,{exact:true}).first().click();
 const routes=['packets-open.html','packets.html#tools',...['make','vocab','maze','read-along','manipulatives','math-practice','check','class','playlist','results'].map(name=>'packets-'+name+'.html')];
 for(const route of routes){
   if(route!=='packets-open.html'){await click('Educators');await p.click('#tabDirectory')}
   const link=p.locator('main a[href="'+route+'"]:visible').first();
   assert(await link.isVisible(),route);
   if(url.startsWith('file:')) continue;
   await link.click();
   await p.waitForURL(new URL(route,url).href);
   await p.waitForSelector(route.endsWith('#tools')?'#tools:visible':'main:visible');
   await p.goto(url);
 }
 await click('Students');
 assert.equal(await p.locator('#cards button small').count(),3);
 assert(await p.isHidden('#planner'));
 await p.locator('#cards').getByText('Math',{exact:true}).click();
 for(const [entry,answers] of [['tryTens',['٢','৩','१३',null,'1','5','15',null]],['tryBalance',['۳','2','4',null,'2','3','５',null]]]){
   await p.click('#'+entry);
   const count=entry==='tryTens'?23:30;
   const problems=await p.evaluate(n=>{
     const get=id=>document.getElementById('board'+id);
     const list=[];
     for(let i=0;i<n;i++){
       get('Fresh').click();
       const story=get('Story').textContent;
       const nums=story.match(/\d+/g).map(Number);
       const [a,b,t]=nums;
       const answer=t?(t-b)/a:a+b;
       if(!Number.isInteger(answer)||!get('Picture').hidden||get('Answer').value)throw Error(story);
       get('Hint').click();
       if(get('Picture').hidden)throw Error('Missing model');
       get('Next').click();
       for(let step=0;step<4;step++)get('Next').click();
       if(get('Story').textContent!==story||!get('Picture').hidden)throw Error('Problem changed');
       get('Answer').value=String(answer);
       get('Check').click();
       if(!get('Feedback').textContent.startsWith('Yes.'))throw Error(story);
       list.push(story);
     }
     return list;
   },count);
   assert.equal(new Set(problems).size,count);
   await p.click('#boardReset');
   await p.click('#boardCheck');
   assert.match(await p.innerText('#boardFeedback'),/whole number/);
   for(const answer of answers){
     assert.equal(await p.isVisible('#boardAnswer'),!!answer);
     if(answer){
       assert.equal(await p.inputValue('#boardAnswer'),'');
       await p.click('#boardHint');
       assert(await p.locator('#boardPicture .boardClue').count()>0);
       await p.fill('#boardAnswer','0');
       await p.click('#boardCheck');
       assert.match(await p.innerText('#boardFeedback'),/Try again/);
       await p.fill('#boardAnswer',answer);
       await p.press('#boardAnswer','Enter');
       assert.match(await p.innerText('#boardFeedback'),/^Yes/);
       assert(await p.isDisabled('#boardCheck'));
     }
     await p.click('#boardNext');
   }
   assert(await p.isVisible('#mathMenu'));
 }
 await p.keyboard.press('Escape');
 await click('Educators');
 await p.click('#tabPlan');
 await p.evaluate(()=>{window.originalPrint=window.print;window.print=()=>{};});
 const packetIds=new Set();
 const titles={
   balance:['The ticket booth','Two bags of counters','Bike rentals'],
   context:['After the storm','At the library','Two banks'],
   evidence:['A new club activity','The class vote','Two polls'],
   tens:['Addition practice','Fill the frame','At the market']
 };
 for(const [goal,tool] of [['balance','manipulatives'],['context','vocab'],['evidence','read-along'],['tens','math-practice']]){
   await p.selectOption('#lessonGoal',goal);
   const isMath=goal==='tens'||goal==='balance';
   assert.equal(await p.isVisible('#boardLaunch'),isMath);
   if(isMath){
     await p.click('#presentBoard');
     const expected=goal==='tens'?[13,13,13,13,15,15,15,15]:[11,8,8,4,17,15,15,5];
     for(const n of expected){
       assert.equal(await p.locator(goal==='tens'?'#boardPicture .boardDot':'#boardPicture .unitGroup .boardDot').count(),n);
       await p.click('#boardNext');
     }
     assert(await p.isHidden('#panel'));
     await p.click('#paperBoard');
     assert.equal(await p.locator('#sheet .boardArt').count(),2);
     await p.emulateMedia({media:'print'});
     assert(await p.locator('#sheet .boardDot').evaluateAll(dots=>dots.length>0&&dots.every(dot=>{
       const box=dot.getBoundingClientRect();
       return box.width>0&&Math.abs(box.width-box.height)<1;
     })));
     await p.emulateMedia({media:'screen'});
     await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   }
   assert.equal(await p.getAttribute('#makerLink','href'),'packets-'+tool+'.html');
   assert(!(await p.locator('#keyPanel').evaluate(el=>el.open)));
   await p.click('#keyPanel summary');
   const key=await p.innerText('#answerText');
   const prompt=await p.innerText('#exitText');
   assert(await p.isChecked('#practiceOptions [value=core]'));
   if(!await p.isVisible('#practiceRange'))await p.click('#practicePrint summary');
   const printedAnswers=[];
   for(const [index,level] of ['core','support','extend'].entries()){
     await p.check('#practiceOptions [value='+level+']');
     assert.equal(await p.innerText('#packetStatus'),'');
     assert(!await p.isVisible('#practiceKey'));
     await p.click('#practicePreview summary');
     assert.equal(await p.locator('#practiceKey strong').count(),3);
     printedAnswers.push(await p.locator('#practiceKey strong').allTextContents());
     assert.equal(await p.inputValue('#practiceRange'),'one');
     await p.click('#practicePaper');
     assert.deepEqual(await p.locator('#sheet h1').allTextContents(),[titles[goal][index]]);
     assert.equal(await p.locator('#sheet section').count(),3);
     assert.equal(await p.locator('#sheet .solution').count(),0);
     assert.doesNotMatch(await p.textContent('#sheet'),/Teacher key|One way to explain|More support|New challenge/);
     await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
     const ready=p.waitForEvent('download');
     await p.click('#saveLesson');
     const studentPacket=await ready;
     const html=require('fs').readFileSync(await studentPacket.path(),'utf8');
     const manifest=JSON.parse(html.match(/<script type="application\/json" id="packet-manifest">([\s\S]+?)<\/script>/)[1]);
     assert.equal(manifest.packet.mode,'practice');
     assert.equal(manifest.title,titles[goal][index]);
     packetIds.add(manifest.packet.id);
     assert(!html.includes(key) && !html.includes(prompt));
   }
   await p.selectOption('#practiceRange','all');
   await p.click('#practicePaper');
   assert.deepEqual(await p.locator('#sheet h1').allTextContents(),titles[goal]);
   const choices=await p.locator('#sheet section').evaluateAll(blocks=>blocks.map(b=>Array.from(b.querySelectorAll('li'),li=>li.textContent)));
   assert.equal(choices.length,9);
   await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   await p.click('#practiceAnswers');
   assert.deepEqual(await p.locator('#sheet h1').allTextContents(),titles[goal]);
   const solutions=await p.locator('#sheet .solution').allTextContents();
   assert.equal(solutions.length,9);
   solutions.forEach((solution,i)=>{
     const expected=printedAnswers.flat()[i];
     if(choices[i].length)assert.equal(choices[i]['ABC'.indexOf(solution[0])],expected);
     assert.equal(solution.replace(/^[ABC]\. /,''),expected);
   });
   await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   for(const target of ['printPlan','printTicket']){
     await p.click('#'+target);
     const sheet=await p.innerText('#sheet');
     assert(sheet.includes(prompt));
     assert.equal(sheet.includes(key),target==='printPlan');
     await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   }
 }
 assert.equal(packetIds.size,12);
 await p.evaluate(()=>{window.print=window.originalPrint;});
 if(url.startsWith('http')){
   await p.selectOption('#lessonGoal','balance');
   await p.click('#makerLink');
   await p.waitForURL('**/packets-manipulatives.html');
   await p.click('a.brand');
   await p.waitForURL('**/index.html');
   assert.equal(await p.inputValue('#lessonGoal'),'balance');
 }
 await click('Students');
 for(const [name,pages] of [['Math',['manipulatives','math-practice','check']],['Words & sounds',['make','vocab']],['Reading',['maze','read-along','vocab']]]){
   await p.locator('#cards').getByText(name,{exact:true}).click();
   const shortcuts=p.locator('.related:visible a');
   assert.deepEqual(await shortcuts.evaluateAll(links=>links.map(a=>a.getAttribute('href'))),pages.map(page=>'packets-'+page+'.html'));
   await p.keyboard.press('Escape');
 }
 if(url.startsWith('http')){
   await click('Families');
   await p.locator('#cards').getByText('Reading',{exact:true}).click();
   await p.locator('.related:visible a').first().click();
   await p.waitForURL('**/packets-maze.html');
   await p.click('a.brand');
   await p.waitForURL('**/index.html');
   assert.equal(await p.innerText('nav [aria-pressed=true]'),'Families');
   await click('Students');
 }
 for(const width of [320,390,768,1024,1280]){
 await p.setViewportSize({width,height:840});
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width+' overflow');
 for(const subjectName of ['Words & sounds','Reading']){
   await p.locator('#cards').getByText(subjectName,{exact:true}).click();
   await p.locator('#literacyChoices button').first().click();
   if(subjectName==='Words & sounds') await p.click('#showParts');
   assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth),width+' literacy overflow');
   await p.click('#litBack');
   await p.keyboard.press('Escape');
 }
 await p.locator('#cards').getByText('Math',{exact:true}).click();
 assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth),width+' math menu overflow');
 await p.click('#ferry');
 assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth),width+' instruction overflow');
 await p.click('#mathSkip');await p.click('#example summary');
 assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth),width+' example overflow');
 await p.click('#backMath');await p.keyboard.press('Escape');
 await p.click('#investigate');
 assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth),width+' newsroom overflow');
 await p.keyboard.press('Escape');
 await p.click('#settings');
 for(const tab of ['Tour','Branding','Updates']){
   await click(tab);
   assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth),width+' '+tab);
 }
 await p.keyboard.press('Escape');
 }
 await p.click('#takeHome');
 const codes=await p.locator('#support option').evaluateAll(xs=>xs.map(x=>x.value));
 assert.equal(codes.length,15);
 const reader=require('../../packets_verify_core.js');
 await p.keyboard.press('Escape');
 for(const [id,answers] of [['comparePlans',['A','2','$2']],['linear',['$6','$2','$14']],['algebra',['20','5','6']],['ferry',['8','6','10']],['rates',['$3','$2.50','$0.50']],['discount',['$10','$30','$48']]]){
   await p.locator('#cards').getByText('Math',{exact:true}).click();
   await p.click('#'+id);await p.click('#mathHome');
   assert.equal(await p.inputValue('#book'),id);
   await p.selectOption('#support','ar');
   await p.evaluate(()=>{window.print=()=>{};});
   await p.click('#guidePrint');
   assert.match(await p.innerText('#sheet'),/Exit ticket answers/);
   await p.click('#ticketPrint');
   assert.equal(await p.locator('#sheet .ticketSpace').count(),['comparePlans','linear'].includes(id)?1:3);
   if(id==='linear') assert.equal(await p.locator('#sheet svg').count(),2);
   assert.doesNotMatch(await p.innerText('#sheet'),/Exit ticket answers|Teacher guide/);
   await p.click('#paper');
   assert.equal(await p.locator('#sheet .workLine').count(),3);
   assert.equal(await p.locator('#sheet .paperChoices b').count(),9);
   assert.equal(await p.getAttribute('#sheet [lang=ar]','dir'),'rtl');
   assert(!(await p.innerText('#sheet')).includes('Teacher key'));
   await p.click('#keyPrint');
   assert.equal(await p.locator('#sheet .workLine').count(),0);
   const key=await p.innerText('#sheet');
   answers.forEach(a=>assert(key.includes('Answer · '+a)));
   await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   const pending=p.waitForEvent('download');
   await p.click('#download');
   const file=await pending;
   const data=require('node:fs').readFileSync(await file.path());
   const parts=reader.readParts(data.toString());
   assert(parts.ok);
   const item=parts.lesson.blocks[0].items[0];
   assert(item.workedExample);
   assert.deepEqual(item.questions.map(q=>q.choices[q.answer]),answers);
   item.questions.forEach((q,i)=>assert(item.lines[q.evidence[0]].text.startsWith('Hint '+(i+1))));
   assert.equal(parts.lesson.bilingual.packs.ar.strings.intro,await p.innerText('#translated'));
   await p.selectOption('#support','');
   await p.keyboard.press('Escape');
 }
 for(const [key,skillName,expected] of [
   ['gist','Find the main idea','Students needed a quiet space.'],
   ['infer','Make an inference','The hours were inconvenient.']
 ]){
   await p.locator('#cards').getByText('Reading',{exact:true}).click();
   await p.locator('#literacyChoices').getByText(skillName,{exact:true}).click();
   assert.equal(await p.locator('#sourceText .clue').count(),0);
   await p.click('#evidence');
   const evidence=await p.innerText('#sourceText .clue');
   await p.click('#readFile');
   assert.equal(await p.inputValue('#book'),key);
   await p.selectOption('#support','ar');
   await p.evaluate(()=>{window.print=()=>{};});
   await p.click('#paper');
   assert.equal(await p.locator('#sheet section').count(),3);
   assert.equal(await p.getAttribute('#sheet [lang=ar]','dir'),'rtl');
   assert(!(await p.innerText('#sheet')).includes('Teacher key'));
   await p.click('#keyPrint');
   assert((await p.innerText('#sheet')).includes(evidence));
   await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   const pending=p.waitForEvent('download');
   await p.click('#download');
   const file=await pending;
   const data=require('node:fs').readFileSync(await file.path());
   const parts=reader.readParts(data.toString());
   assert(parts.ok);
   const items=parts.lesson.blocks[0].items;
   const questions=items[0].questions;
   assert.equal(questions.length,3);
   assert.equal(questions[0].choices[questions[0].answer],expected);
   assert.equal(items[0].lines[questions[0].evidence[0]].text,evidence);
   assert.equal(parts.lesson.bilingual.packs.ar.strings.intro,await p.innerText('#translated'));
   await p.keyboard.press('Escape');
   await p.click('#takeHome');
   await p.selectOption('#support','');
   await p.keyboard.press('Escape');
 }
 await p.click('#investigate');
 await click('car');
 assert.match(await p.innerText('#feedback'),/Compare/);
 for(const answer of ['bus','21','under','misleading']){
   await click(answer);
   if(answer!=='misleading') await p.click('#next');
 }
 await p.fill('#headline','A sample draft');
 await p.click('#compare summary');
 await p.click('#next');
 await p.waitForFunction(()=>document.querySelector('#headline').value==='');
 await p.click('#newsFile');
 await p.selectOption('#support','es');
 const saved=p.waitForEvent('download');
 await p.click('#download');
 const packet=await saved;
 const bytes=require('node:fs').readFileSync(await packet.path());
 assert(!bytes.includes('A sample draft'));
 assert.deepEqual(reader.readParts(bytes.toString()).lesson.blocks[0].items.map(i=>i.answer),['bus','21','under','misleading']);
 const school=await context.newPage();
 school.setDefaultTimeout(5000);
 await school.goto(new URL('packets-open.html',url).href);
 await school.setInputFiles('#file',{name:packet.suggestedFilename(),mimeType:'text/html',buffer:bytes});
 await school.click('#start');
 await school.frameLocator('iframe').first().locator('[data-bilingual-banner="start"][lang="es"]').waitFor();
 await school.close();
 await p.keyboard.press('Escape');
 await p.click('#takeHome');
 for(const code of codes){
   await p.selectOption('#support',code);
   const pending=p.waitForEvent('download');
   await p.click('#download');
   const copy=await pending;
   const parts=reader.readParts(require('node:fs').readFileSync(await copy.path(),'utf8'));
   assert.equal(parts.ok,true);
   assert.deepEqual(parts.lesson.blocks[0].items.map(it=>it.answer),['ferry','wings','dock']);
   if(code) assert.equal(parts.lesson.bilingual.packs[code].strings.intro,await p.innerText('#translated'));
   if(code==='ar'){
     const opener=await p.context().newPage();
     opener.setDefaultTimeout(5000);
     await opener.goto(new URL('packets-open.html',url).href);
     await opener.setInputFiles('#file',{name:copy.suggestedFilename(),mimeType:'text/html',buffer:require('node:fs').readFileSync(await copy.path())});
     await opener.click('#start');
     await opener.frameLocator('iframe').first().locator('[data-bilingual-banner="start"][lang="ar"]').waitFor();
     await opener.close();
   }
 }
 await p.keyboard.press('Escape');
 const subject=name=>p.locator('#cards').getByText(name,{exact:true}).click();
 const skill=name=>p.locator('#literacyChoices').getByText(name,{exact:true}).click();
 await p.evaluate(()=>{
   window.plays=[];
   const original=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
     if(!this.isConnected) {
       window.clipPlayer=this;
       this.onplaying=()=>window.plays.push(Object.keys(window.labClips).find(k=>window.labClips[k]===this.src));
     }
     return original.call(this);
   };
 });
 for(const [name,answers] of [['Blend sounds',['map','sun','fish']],['Find a rhyme',['hat','run','dish']],['Find the main idea',['Students needed a quiet space.','Every seat filled up by noon.','Students tried a reading space and found demand for more.']]]){
   const sounds=name!=='Find the main idea';
   await subject(sounds?'Words & sounds':'Reading');
   await skill(name);
   for(const answer of answers){
     if(sounds){
       await p.click('#showParts');
       const keys=await p.locator('#parts button').allTextContents();
       await p.evaluate(()=>window.plays=[]);
       await p.click('#playClips');
       await p.waitForFunction(n=>window.plays.length===n,keys.length,{timeout:10000});
       assert.deepEqual(await p.evaluate(()=>window.plays),keys);
       await p.click('#showParts');
     }
     await p.locator('#litAnswers button').filter({hasNotText:answer}).first().click();
     assert(await p.isHidden('#litNext'));
     assert(await p.innerText('#litFeedback'));
     await p.locator('#litAnswers').getByText(answer,{exact:true}).click();
     if(sounds) await p.waitForFunction(a=>window.plays.at(-1)===a,answer);
     await p.click('#litNext');
   }
 }
 await p.waitForFunction(()=>window.clipPlayer.paused);
 await subject('Words & sounds');
 await skill('Hear translated directions');
 for(const code of await p.locator('#language option').evaluateAll(o=>o.map(x=>x.value))){
 await p.selectOption('#language',code);await p.evaluate(async()=>{const a=document.querySelector('audio');await a.play();a.pause()});
 }
 await click('Hide translation');assert(await p.locator('#translation').isHidden());await p.keyboard.press('Escape');
 await p.click('#story');await click('bus');await click('ferry');await p.click('#next');await click('wings');await p.click('#next');await click('dock');await p.click('#next');
 assert.doesNotMatch(await p.innerText('#cards'),/ferry/i);
 for(const [id,answers,guided,transfer] of [
   ['linear',['$6','$2','$14'],['(0, 2)','(2, 8)'],['8','11','14']],
   ['comparePlans',['A','2','$2'],['Both cost $10 at 3 hours','B saves $1'],['7','1','2']],
   ['algebra',['20','5','6'],['2x = 14','x = 7'],['40','x = ८','৯']],
   ['rates',['$3','$2.50','$0.50'],['8 ÷ 4','Pack B'],['3','$۱٫۰۰',',50']],
   ['discount',['$10','$30','$48'],['$10','$40'],['20','60','36']],
   ['ferry',['8','6','10'],['Left','4'],['13','٥','１１']]
 ]){
   await p.locator('#cards').getByText('Math',{exact:true}).click();
   await p.click('#'+id);
   await p.locator('#strategy').evaluate(e=>e.open=true);
   const languages=await p.locator('#strategyLang option').evaluateAll(options=>options.map(o=>o.value));
   assert.equal(languages.length,22);
   for(const code of languages){
     await p.selectOption('#strategyLang',code);
     assert((await p.innerText('#strategyText')).length>12);
     assert.equal(await p.getAttribute('#strategyText','lang'),code);
     assert.equal(await p.getAttribute('#strategyText','dir'),['ar','ps','fa','ur'].includes(code)?'rtl':'ltr');
   }
   await p.click('#mathGo');await p.click('#mathPrev');
   if(id==='comparePlans'){
     for(const width of [320,390,768,1280]){
       await p.setViewportSize({width,height:840});
       assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth));
       for(const [hour,result] of [[0,'A saves $3'],[3,'Same price'],[5,'B saves $2']]){
         await p.getByRole('button',{name:hour+' hours',exact:true}).press('Enter');
         assert((await p.innerText('.planCompare output')).includes(result));
       }
     }
   }
   if(id==='linear'){
     for(const width of [320,390,768,1280]){
       await p.setViewportSize({width,height:840});
       assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth));
       await p.getByRole('button',{name:'5 hours',exact:true}).click();
       assert.match(await p.innerText('#mathPicture output'),/\(5, 14\)/);
     }
   }
   for(let n=0;n<3;n++) await p.click('#mathGo');
   for(const answer of guided){
     await p.locator('#mathResponses button').filter({hasNotText:answer}).first().click();
     assert(await p.isHidden('#mathGo'));
     assert(await p.innerText('#mathCoach'));
     await p.locator('#mathResponses').getByText(answer,{exact:true}).click();
     await p.click('#mathGo');
   }
   assert(await p.isVisible('#practiceStrategy #strategyText'));
   await p.click('#strategy summary');
   await p.click('#example summary');
   assert(await p.locator('#reason').isVisible());
   for(const answer of answers){
     const opts=p.locator('#options button');
     assert.equal(await opts.count(),3);
     await opts.filter({hasNotText:answer}).first().click();
     assert(await p.isHidden('#next'));
     await p.locator('#options').getByText(answer,{exact:true}).click();
     assert.match(await p.innerText('#feedback'),/=/);
     await p.click('#next');
   }
   await p.click('#mathCheck');
   assert.match(await p.innerText('#mathCoach'),/Enter/);
   await p.fill('#mathNumber',transfer[0]);await p.click('#mathCheck');
   assert(await p.isHidden('#mathGo'));
   assert(await p.innerText('#mathCoach'));
   for(const amount of transfer.slice(1)){
     await p.fill('#mathNumber',amount);await p.press('#mathNumber','Enter');
     assert.match(await p.innerText('#mathCoach'),/Correct/);
     await p.click('#mathGo');
   }
 }
 await click('Educators');await p.click('#tabPlan');await p.click('#teachMath');
 assert(await p.isVisible('#mathMenu'));await p.keyboard.press('Escape');
 await p.click('#settings');await click('Branding');await p.selectOption('#theme','1');
 await p.fill('#titleInput','Harbor Lab');await p.click('#apply');
 const pending=p.waitForEvent('download');await p.click('#export');
 const download=await pending;
 assert.equal(JSON.parse(require('fs').readFileSync(await download.path())).name,'Harbor Lab');
 await click('Updates');await p.click('#update');await p.click('.close');
 await click('Eastern Promenade');await p.keyboard.press('Escape');await click('Families');await click('Educators');
 await p.click('#tabDirectory');await p.click('.destinations a[href="packets-make.html"]');
 await p.waitForURL('**/packets-make.html*');console.log(await p.title(),await p.locator('#product-name').innerText());assert.equal(await p.locator('#product-name').innerText(),'Harbor Lab');
 await p.click('a.brand');await p.waitForURL('**/index.html');
 if(url.startsWith('http')) assert.equal(await p.innerText('nav [aria-pressed=true]'),'Educators');
 assert.equal(await p.locator('#product-name').innerText(),'Harbor Lab');
 await click('Eastern Promenade');await p.keyboard.press('Escape');
 await p.click('#settings');await click('Updates');await p.click('#undo');
 assert.equal(await p.inputValue('#policy'),'off');
 await p.reload();assert.equal(await p.locator('#cards>*').count(),3);
 if(url.startsWith('http')){
   let data={revision:2,title:'A new lesson',rows:[['Look at the ____.','bay','bat','bug']]};
   await p.route('**/reading.json',r=>r.fulfill({json:data}));
   await p.click('#settings');await click('Updates');await p.selectOption('#policy','auto');
   await p.waitForSelector('#undo:visible');
   data={...data,revision:3,title:'Next release'};
   await p.reload();await p.getByText('Next release',{exact:true}).waitFor();
   data={revision:4,rows:[]};await p.reload();await p.click('#settings');await click('Updates');
   await p.getByText(/Could not load/).waitFor();assert.match(await p.innerText('#version'),/Next release/);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS')
 } finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1})
