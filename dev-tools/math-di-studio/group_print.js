function paperObservation([first,follow]){
 if(!first)return '';
 const start={alone:'Solved',teach:'Model',access:'Access',missed:'Unobserved'}[first];
 if(!follow)return start;
 const end={clear:'solved',unclear:'unclear',after:'solved',help:'help',unclearAfter:'unclear'}[follow];
 const extra=first==='access'&&!['clear','unclear'].includes(follow)?' → model':'';
 return start+extra+' → '+end;
}
function groupGuide(s){
 const l=lesson(s.id),p=l.paths[s.path],finished=s.phase==='done';
 const prompt=['Model and explain.','Pause, signal and listen.','Collect all first tries.','Switch briefly.','Ask what the answer counts.'];
 const cards=p.cards.map((c,i)=>'<tr><th scope="row">'+stages[i]+'</th><td>'+c.q+'<br>'+prompt[i]+'</td><td>'+c.proof+'</td></tr>').join('');
 const rows=s.rows[0].map((_,i)=>'<tr><th scope="row">'+letters[i]+' → '+slipName(s,i)+'</th>'+
  s.rows.map(r=>'<td>'+paperObservation(r[i])+'</td>').join('')+
  '<td>'+(finished?plans[groups.advice(s,i)][0]:'')+'</td></tr>').join('');
 return '<div class="g-sheet"><small>Private teacher guide · '+(s.demo?'Sample · ':'')+s.date+' · Set '+(s.path+1)+'</small>'+
  '<h1>'+l.title+' · '+p.title+'</h1><p>'+p.model+'</p><p><b>Ask</b> · '+p.ask+'</p>'+
  '<table><thead><tr><th>Turn</th><th>Question and cue</th><th>Teacher key</th></tr></thead><tbody>'+cards+'</tbody></table>'+
  '<p><b>Listen for</b> · '+p.cards[1].contrast+'</p>'+
  '<h2>Private observations · Seat → slip</h2>'+
  '<p>Collect all first tries before helping. Mark Solved (explained), Model (help needed), Access (unclear) or Unobserved. Keep group answers unscored.</p>'+
  '<table><thead><tr><th>Seat → slip</th><th>Private try</th><th>Return</th><th>Exit</th><th>Next turn</th></tr></thead><tbody>'+rows+'</tbody></table>'+
  '<p><b>Exit key</b> · '+groupBank[s.id].cards.map((c,i)=>letters[i]+' = '+c.n+(l.id==='tenths'?'%':'')).join(' &nbsp; · &nbsp; ')+'</p>'+
  '<p>Offer a familiar way to respond. If needed, model, hide and retry. Use → for each follow-up. Mark solved, help needed or unclear after the retry.</p>'+
  '<p><b>Exit discussion</b> · '+groupBank[s.id].cards[0].hint+'</p></div>';
}
function groupSlips(s){
 return '<div class="g-slips">'+groupBank[s.id].cards.map((c,i)=>'<div><strong>Slip '+letters[i]+'</strong><h2>'+c.q+'</h2>'+
  '<p>My answer ___________________</p><p>Show or tell how you know.</p></div>').join('')+'</div>';
}
function printGroup(slips){
 const s=session||draft();
 setSafeDom(el('paper'),slips?groupSlips(s):groupGuide(s));
 window.print();
}
window.addEventListener('afterprint',()=>{setSafeDom(el('paper'),groupGuide(session||draft()))});
