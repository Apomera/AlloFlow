// Fictional two-day classroom work for the browser and accessibility checks.
// Use the same 24-column CSV format as the checked-in reader example.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const sha = text => createHash('sha256').update(text).digest('hex');
const header = fs.readFileSync(path.join(__dirname,'../tests/fixtures/packets_results/sample_results.csv'),'utf8').split(/\r?\n/)[0];
function classFiles(count = 40, trial = false) {
  const students = Array.from({length:count},(_,i)=>({code:'Cedar'+String(i+1).padStart(2,'0')}));
  const roster = {kind:'alloflow-packets-class',version:1,defaults:{focus:'isolation',difficulty:'medium'}, students};
  const files = [{name:'cedars.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(roster))}];
  const words = ['cat','dog','hat','sun'];
  for (const [i,{code}] of students.entries()) for (const daysAgo of (trial ? [1,2,3] : [1,2])) {
    const oneOff = trial && daysAgo === 1;
    const version = oneOff ? 'v1-x1-p' + sha('isolation|easy').slice(0,8) : 'v1-p' + sha('isolation|medium').slice(0,8);
    const id = code + '-' + daysAgo, packet = 'Cedar-' + daysAgo;
    const start = new Date();
    start.setDate(start.getDate() - daysAgo);
    start.setHours(11,0,0,0);
    const lines = words.map((word,n) => {
      const first = oneOff ? Number(n !== 3) : i % 2, target = word[0];
      return ['alloflow-packet-result/1', id, packet, version, '', 'practice', code,
        start.toISOString(),new Date(start.getTime()+17000).toISOString(),'17',n+1,
        'isolation-'+n,'isolation','Find Sounds',1,word,target,first ? target : 'm | '+target,1,first,first?1:2,4000,'','']
        .map(s => '"' + s + '"').join(',');
    });
    const check = sha([packet,version,'',id].join('|') + '\n' + lines.join('\n'));
    const csv = [header,...lines,'"#integrity","sha256","'+check+'"',''].join('\r\n');
    files.push({name:id+'.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
  }
  return files;
}
module.exports = { classFiles };
