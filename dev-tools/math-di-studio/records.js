// Explicit file handoff. The teacher page keeps observations in memory until a teacher saves a copy.
const ev=MathEvidence;
function freshProfile(){
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 return {series:Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join(''),match:''};
}
let profile=freshProfile();
function hasWork(){return Boolean(profile.stories?.active||profile.stories?.history.length||profile.mixed?.active||profile.mixed?.history.length||progress.some(ev.started))}
function notify(message){
 el('live').textContent=message;
 el('live').scrollIntoView({block:'nearest'});
}
function downloadRecord(){
 if(!hasWork()){notify('Record a readiness response, observation or result before saving.');return}
 const body=ev.serialize(data,progress,profile,current);
 ev.restore(data,body,mixPlan.restore,storyRecords.restore);
 const url=URL.createObjectURL(new Blob([JSON.stringify(body)],{type:'application/json'}));
 const link=document.createElement('a');
 link.download='Math-record-'+profile.series.slice(0,6)+'-'+ev.day()+'.json';
 link.href=url;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
 notify('Keep the downloaded record private. Open it with Resume record the next time you teach.');
}
async function exportResultsCsv(scope){
 const curHas=Boolean(progress[current]&&(progress[current].check||progress[current].review||progress[current].other?.check||progress[current].other?.review));
 const allLessons=scope==='all'||!curHas;
 const payload=await ev.resultsCsv(data,progress,profile,{
  lessonIndex:allLessons?undefined:current,
  allLessons,
  learner:profile.studentCode||'',
  sha256:window.AlloPacketResults&&typeof window.AlloPacketResults.sha256==='function'?window.AlloPacketResults.sha256:undefined
 });
 if(!payload.sessions.length){
  notify('Record or import at least one check or review result before exporting a Results CSV.');
  return;
 }
 const slug=allLessons?profile.series.slice(0,6):data[current].id;
 const name='Math-studio-results-'+slug+'-'+ev.day()+'.csv';
 const url=URL.createObjectURL(new Blob([payload.csv],{type:'text/csv;charset=utf-8'}));
 const link=document.createElement('a');
 link.download=name;
 link.href=url;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
 notify('Exported '+payload.sessions.length+' check '+(payload.sessions.length===1?'session':'sessions')+' to '+name+'. Drop this CSV into packets-results.html to view class charts and follow-up groups.');
}
async function resumeRecord(input){
 const file=input.files[0],stamp=++revision;
 input.value='';
 if(!file)return;
 try{
  if(file.size>524288)throw Error();
  const record=ev.restore(data,JSON.parse(await file.text()),mixPlan.restore,storyRecords.restore);
  if(stamp!==revision)return;
  if(hasWork()&&!confirm('Open this record in place of the current session? Save your current work first if you need to keep it.'))return;
  progress.splice(0,progress.length,...record.progress);
  profile=record.profile;
  returnPath.length=0;
  selectLesson(record.current,5);
  notify('Resumed record '+profile.series.slice(0,6)+'. Check the lesson history before adding results.');
 }catch{
  if(stamp===revision)notify('Choose an individual Studio teacher record from Editions 3 through 44. Resume group sessions in Groups.html. Use Review results for a student CSV or JSON. The current session is unchanged.');
 }
}
function resetAll(){
 if(!confirm('Clear all observations and results in this tab? Downloaded copies will stay on your device.'))return;
 progress.splice(0,progress.length,...data.map(ev.fresh));profile=freshProfile();returnPath.length=0;
 selectLesson(0);notify('New session. No previous work is loaded.');
}
function removeResult(form){
 const p=progress[current];
 if(!confirm('Remove this entry? If you recorded an earlier attempt on the same form, it will become active again.'))return;
 ev.remove(p,form);render();focusTitle();
}
function finishEntry(p,attempt){
 ev.add(p,attempt);
 render();el(attempt.form).focus();
 notify(formName(attempt.form)+' recorded. '+score(attempt)+'.');
}
async function readResult(input){
 const form=input.id,file=input.files[0],l=activeLesson(),p=progress[current],stamp=++revision;
 if(!file)return;
 const api=window.AlloPacketResults;
 let message='Choose a complete, unchanged student CSV or JSON with its integrity record.';
 try{
  if(file.size>api.MAX_BYTES)throw Error();
  const rawText=await file.text();
  if(stamp!==revision)return;
  // Support Studio non-whole-number check JSON (fractions, decimals, relations).
  if(rawText.trim().startsWith('{')){
   let parsed=null;
   try{parsed=JSON.parse(rawText)}catch{}
   if(parsed&&parsed.format==='alloflow-math-studio-check/1'){
    const {integrity,...payload}=parsed;
    const expectedHash=await api.sha256(JSON.stringify(payload));
    if(stamp!==revision)return;
    if(!integrity||integrity!==expectedHash)throw Error();
    message='Choose the Series '+p.formSet+' '+formName(form).toLowerCase()+' file for '+l.title+'.';
    if(parsed.packetId!==l[form].id||parsed.packetVersion!==l[form].version||!Array.isArray(parsed.items)||parsed.items.length!==5)throw Error();
    const [match,sid]=await Promise.all([parsed.learner,parsed.sessionId].map(value=>api.sha256(JSON.stringify([profile.series,value]))));
    if(stamp!==revision)return;
    message='Use the same student code throughout a record. Start a new session to work with another student.';
    if(!parsed.learner||!match||!sid||profile.match&&match!==profile.match)throw Error();
    const vals=parsed.items.map((it,i)=>{
     const item=l.items[i+(form==='review'?5:0)];
     if(it.word!==item.q)throw Error();
     const raw=String(it.response??'').trim();
     if(it.skipped||!raw)return null;
     return typeof item.n==='number'&&/^-?\d+$/.test(raw)?Number(raw):raw;
    });
    const attempt=ev.decodeAttempt(l,[form,'packet',ev.validDay(parsed.date)?parsed.date:'',sid,vals,0]);
    if(!profile.match&&hasWork()&&!confirm('Does this student file belong to the student whose work is in this record?')){input.value='';return}
    if(p[form]&&p[form].date&&attempt.date&&attempt.date<p[form].date){
     message='This result predates the active entry. Keep the newer result or open the older one in a separate session.';throw Error();
    }
    message='Result already recorded or this lesson has reached 40 attempts. Check the record before importing.';
    if(progress.some(q=>[q,q.other].some(series=>series.attempts.some(a=>a.sid===attempt.sid))))throw Error();
    ev.add(p,attempt);profile.match=match;
    render();el(form).focus();notify('Loaded '+form+' result. '+score(attempt)+'.');
    return;
   }
  }
  const result=await api.read(rawText,{name:file.name,lastModified:file.lastModified});
  if(stamp!==revision)return;
  if(!result.ok||result.sessions.length!==1)throw Error();
  const s=result.sessions[0];
  if(s.integrity!=='ok')throw Error();
  message='Choose the Series '+p.formSet+' '+formName(form).toLowerCase()+' file for '+l.title+'. Practice results are kept separate.';
  if(s.mode!=='probe'||s.packetId!==l[form].id||s.packetVersion!==l[form].version||s.items.length!==5||s.summary.given!==5)throw Error();
  const [match,sid]=await Promise.all([s.learner,s.sessionId].map(value=>api.sha256(JSON.stringify([profile.series,value]))));
  if(stamp!==revision)return;
  message='Use the same student code throughout a record. Start a new session to work with another student.';
  if(!s.learner||!match||!sid||profile.match&&match!==profile.match)throw Error();
  message='The items or answers do not match this form. Select the original result file.';
  const numbers=s.items.map((it,i)=>{
   const item=l.items[i+(form==='review'?5:0)];
   const expectedWord=item.checkSpec&&item.checkSpec.display?item.checkSpec.display:item.q;
   if(it.practice||(it.word!==item.q&&it.word!==expectedWord))throw Error();
   const raw=String(it.responses.at(-1)??'').trim();
   if(!it.attempted||it.flag==='skipped'||!raw||/^skip$/i.test(raw))return null;
   if(typeof item.n==='string')return raw;
   if(!/^-?\d+$/.test(raw))throw Error();
   return Number(raw);
  });
  const attempt=ev.decodeAttempt(l,[form,'packet',s.dateFromFile?'':s.date,sid,numbers,0]);
  if(attempt.right!==s.summary.correct||attempt.rows.some((r,i)=>r.correct!==!!s.items[i].correct))throw Error();
  if(!profile.match&&hasWork()&&
     !confirm('Does this student file belong to the student whose work is in this record?')){input.value='';return}
  if(p[form]&&p[form].date&&attempt.date&&attempt.date<p[form].date){
   message='This result predates the active entry. Keep the newer result or open the older one in a separate session.';throw Error();
  }
  message='Result already recorded or this lesson has reached 40 attempts. Check the record before importing.';
  if(progress.some(q=>[q,q.other].some(series=>series.attempts.some(a=>a.sid===attempt.sid))))throw Error();
  ev.add(p,attempt);profile.match=match;
  render();el(form).focus();notify('Loaded '+form+' result. '+score(attempt)+'.');
 }catch{
  if(stamp===revision){input.value='';notify(message+' Existing scores are unchanged.')}
 }
}
function manualEntry(form){
 const l=activeLesson(),p=progress[current],offset=form==='review'?5:0;
 revision++;
 const prompts=l.items.slice(offset,offset+5).map((it,i)=>
  '<div class="answer-line"><label for="number'+i+'">'+(i+1)+'. '+it.q.replace('__','□')+'</label>'+
  '<input id="number'+i+'" inputmode="'+(l.nonWhole?'text':'numeric')+'" maxlength="'+(l.nonWhole?'16':'8')+'" autocomplete="off" aria-label="Answer '+(i+1)+'">'+
  '<select id="support'+i+'" aria-label="Support for item '+(i+1)+'" data-chg="rc-support" data-arg="'+i+'">'+
  '<option value="alone">Independent</option><option value="help">Math prompt</option><option value="skip">Unanswered</option></select></div>').join('');
 setSafeDom(el('view'),'<section class="record-form"><small>Series '+p.formSet+' · '+formName(form)+'</small><h2 tabindex="-1">Enter paper, spoken or AAC answers</h2>'+
  '<p>Record the first response. A partner who only writes or reads the question is an access support. Choose Math prompt if someone taught a step or gave a clue.</p>'+
  '<label for="taken">Day completed</label><input id="taken" type="date" value="'+ev.day()+'" max="'+ev.day()+'" min="2000-01-01">'+prompts+
  '<label><input id="same" type="checkbox"> These responses belong to the student in this session.</label>'+
  '<p id="issue" class="error" role="alert"></p>'+row(button('Record answers','rc-score',true,form),button('Cancel','t-tab',false,'3'))+
  (p[form]?'<p class="muted gap">The existing attempt will stay in the history. The new attempt will guide the next lesson.</p>':'')+'</section>');
 el('live').textContent='';focusTitle();
}
function changeSupport(i){
 const input=el('number'+i);
 input.disabled=el('support'+i).value==='skip';
 if(input.disabled)input.value='';
}
function scorePaper(form){
 const p=progress[current],l=activeLesson(),date=el('taken').value;
 function fail(field,message){el('issue').textContent=message;el(field).focus()}
 if(!ev.validDay(date)||date>ev.day()||p[form]?.date&&date<p[form].date)return fail('taken','Use a valid day no later than today and no earlier than the current entry.');
 const answers=[];let mask=0;
 const offset=form==='review'?5:0;
 for(let i=0;i<5;i++){
  const mode=el('support'+i).value,raw=el('number'+i).value.trim(),exp=l.items[offset+i].n;
  if(mode==='skip'){answers.push(null);continue}
  if(typeof exp==='string'){
   if(!parseMathAnswer(raw))return fail('number'+i,'Enter a valid answer for item '+(i+1)+' or choose Unanswered.');
   answers.push(raw);
  }else if(l.nonWhole||exp<0){
   if(!/^-?\d{1,8}$/.test(raw.replace(/−/g,'-')))return fail('number'+i,'Enter an integer for item '+(i+1)+' or choose Unanswered.');
   answers.push(Number(raw.replace(/−/g,'-')));
  }else{
   if(!/^\d{1,8}$/.test(raw))return fail('number'+i,'Enter the whole number for item '+(i+1)+' or choose Unanswered.');
   answers.push(Number(raw));
  }
  if(mode==='help')mask|=1<<i;
 }
 if(!el('same').checked)return fail('same','Confirm that all five items are for this student.');
 try{finishEntry(p,ev.decodeAttempt(l,[form,'paper',date,'',answers,mask]))}
 catch{el('issue').textContent='Could not add the attempt. Save this record before beginning another series.'}
}
function historyList(p){
 if(!p.attempts.length)return '';
 const rows=p.attempts.slice().reverse().map(a=>
  '<li><strong>Series '+a.formSet+' · '+formName(a.form)+'</strong> · '+(a.date||'Day unavailable')+' · '+origin(a)+
  (p[a.form]===a?' · Current':' · Earlier')+'<br>'+score(a)+'</li>').join('');
 return '<details><summary>Attempt history ('+p.attempts.length+')</summary><p class="muted">Newest entry first. Only the current entry on each form guides the plan. Reusing a form can make its questions familiar.</p><ol>'+rows+'</ol></details>';
}
registerActions({
 'rc-support':(_,arg)=>changeSupport(Number(arg)),
 'rc-score':(_,arg)=>scorePaper(arg)
});
