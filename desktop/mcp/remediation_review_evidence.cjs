'use strict';
// Report the scope of each check independently. The byte identity in this
// receipt covers the files supplied for reporting, never a human approval.
const {createHash}=require('node:crypto');
const {readSingleFile}=require('./remediation_delivery_files.cjs');
const {compareReport}=require('./remediation_delivery_qa.cjs');
const digest=b=>b?.length?createHash('sha256').update(b).digest('hex'):null;
const safeJsonReviver=(k,v)=>(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;
const safe=x=>String(x??'').replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[m]));
const number=x=>Number.isSafeInteger(x)&&x>=0?x:null;
const count=x=>Array.isArray(x)?x.length:number(x);
const want=x=>x&&typeof x==='object'&&!x.error&&!x.skipped&&!['not-run','skipped','error','unavailable'].includes(x.status);
function results(o={}){
 const fix=o.fixResult||{},pdf=o.reportOpts?.veraPdf||o.pdfUa;
 const a=fix.axeAudit||fix.axeResults,b=fix.secondEngineAudit||fix.eaResults;
 const pdfHash=o.taggedPdfBase64?digest(Buffer.from(o.taggedPdfBase64,'base64')):null;
 const webHash=typeof fix.accessibleHtml==='string'?digest(Buffer.from(fix.accessibleHtml,'utf8')):null;
 const ai=fix._aiAuditNotRunDeterministic===true?'skipped':fix._aiVerificationIncomplete===true?'incomplete':
  fix._aiVerificationIncomplete===false?'reported complete':'no recorded result';
 const failures=want(pdf)?number(pdf.failedChecks):null;
 const pdfStatus=pdf?.compliant===false&&failures===0?'conflicting results':
  want(pdf)&&pdf?.compliant===true&&failures>0?'conflicting results':
  failures!=null?failures+' failed checks':want(pdf)&&typeof pdf.compliant==='boolean'?
   (pdf.compliant?'reported as passed, count unavailable':'reported as failed, count unavailable'):'no recorded validator count';
 const axe=want(a)?count(a.violations)??number(a.violationCount)??number(a.totalViolations):null;
 const ibm=want(b)?number(b.failViolations)??count(b.violations)??number(b.violationCount):null;
 return {pdfHash,webHash,ai,pdfStatus,axe,ibm,pdfFailed:pdfStatus==='conflicting results'?null:failures};
}
function metadata(s){
 return [['pdf',s.pdfHash],['html',s.webHash]].filter(([,h])=>h)
   .map(([k,h])=>'<meta name="allo-delivered-'+k+'-sha256" content="'+h+'">').join('')+
   '<meta name="allo-review-scope" content="'+Buffer.from(JSON.stringify(s),'utf8').toString('base64')+'">';
}
function section(s){
 const findings=n=>n==null?'no recorded result':n+' reported violation'+(n===1?'':'s');
 const rows=[['Tagged PDF',s.pdfStatus],['Reading page, axe-core',findings(s.axe)],['Reading page, IBM Equal Access',findings(s.ibm)],['AI semantic review',s.ai],
   ['Human review','Check the reading order, text, tables, images and interactive fields against the original. Test with assistive technology before publication.']];
 const table=rows.map(([what,result])=>'<dt><strong>'+safe(what)+'</strong></dt><dd>'+safe(result)+'</dd>').join('');
 const files=[['Reading page',s.webHash],['Tagged PDF',s.pdfHash]].map(([name,h])=>'<li>'+safe(name)+' · '+(h?'<code style="overflow-wrap:anywhere">'+h+'</code>':'file unavailable')+'</li>').join('');
 return '<section lang="en" dir="ltr" data-allo-check-scope="1" aria-label="Scope of this report" style="border-inline-start:4px solid #246287;padding:1rem;margin-block:1rem;background:#f2f8fc;color:#172b43;overflow-wrap:anywhere"><h2>What was checked</h2><p>Review copy. These results come from the supplied checks. A missing result stays open for review.</p><dl>'+table+'</dl><details><summary>Files used for this report</summary><p>Compare these SHA-256 values with the copies under review. If a file changed, repeat its checks.</p><ul>'+files+'</ul></details></section>';
}
function attach(html,o){
 if(typeof html!=='string'||!/<body\b[^>]*>/i.test(html)||html.includes('data-allo-check-scope="1"'))return html;
 const s=results(o);
 const body=html.replace(/<\/head\s*>/i,m=>metadata(s)+m);
 const target=/<\/h1\s*>/i.test(body)?/<\/h1\s*>/i:/<main\b[^>]*>/i.test(body)?/<main\b[^>]*>/i:/<body\b[^>]*>/i;
 return body.replace(target,m=>m+section(s));
}
function stored(html){
 const encoded=/<meta name="allo-review-scope" content="([a-zA-Z0-9+/=]{1,3000})"/.exec(html)?.[1];
 if(!encoded)return null;
 try{
  const s=JSON.parse(Buffer.from(encoded,'base64').toString('utf8'),safeJsonReviver);
  const hash=h=>typeof h==='string'&&/^[0-9a-f]{64}$/.test(h)?h:null;
  return {pdfHash:hash(s.pdfHash),webHash:hash(s.webHash),pdfFailed:number(s.pdfFailed),axe:number(s.axe),ibm:number(s.ibm),
   ai:['reported complete','incomplete','skipped'].includes(s.ai)?s.ai:'no recorded result'};
 }catch{return null}
}
function compareUnit(report,tagged,web){
 const empty={pdfMatched:null,htmlMatched:null,semanticSkipped:false,ibmCounts:[],conflict:false,unreadable:false};
 if(!report)return empty;
 try{
  const html=readSingleFile(report,32*1024*1024).toString('utf8');
  const parsed=stored(html);
  const plain=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&(?:mdash|#8212);/gi,'—').replace(/&nbsp;/gi,' ');
  const pdfHash=tagged?digest(readSingleFile(tagged,128*1024*1024)):null;
  const webHash=web?digest(readSingleFile(web,32*1024*1024)):null;
  const info=compareReport(plain,pdfHash,webHash);
  if(!parsed)return {...empty,...info};
  const match=(saved,today)=>saved?saved===today:null;
  return {...empty,pdfMatched:match(parsed.pdfHash,pdfHash),htmlMatched:match(parsed.webHash,webHash),
   conflict:info.conflict||(parsed.ibm!=null&&info.ibmCounts.some(n=>n!==parsed.ibm)),ibmCounts:[...new Set([...info.ibmCounts,...(parsed.ibm==null?[]:[parsed.ibm])])],
   semanticSkipped:parsed.ai==='skipped',parsed};
 }catch{return {...empty,unreadable:true}}
}
function applyComparison(rep,receipt,json){
 const notes=[],s=receipt.parsed;
 if(s){
  if(!json){
   rep.afterFailed=s.pdfFailed;rep.axeViolations=s.axe;rep.eaFailures=s.ibm;
   rep.aiComplete=s.ai==='reported complete';
  }else{
   for(const [key,field] of [['afterFailed','pdfFailed'],['axeViolations','axe'],['eaFailures','ibm']]){
    if(json[key]!=null&&s[field]!=null&&json[key]!==s[field]){
     notes.push('The report and its data file disagree. Repeat the affected check.');
     rep[key]=null;
    }
   }
  }
 }
 if(receipt.unreadable){notes.push('Unable to compare the report with the current files.');rep.afterFailed=null;rep.afterPassed=null;rep.aiComplete=false}
 if(receipt.pdfMatched===false){
   notes.push('The PDF changed after the reported checks. Check it again.');
   rep.afterFailed=null;rep.afterPassed=null;
 }
 if(receipt.htmlMatched===false){
   notes.push('The reading page changed after the reported checks. Check it again.');
   rep.axeViolations=null;rep.eaFailures=null;rep.aiComplete=false;
 }
 if(receipt.conflict){
   notes.push('IBM counts differ across runs ('+receipt.ibmCounts.join(', ')+'). Confirm the current result.');
   rep.eaFailures=null;
 }
 if(receipt.semanticSkipped){rep.aiComplete=false;notes.push('The earlier run skipped AI semantic review.')}
 return [...new Set(notes)];
}
function disclosure(evidence){
 if(!evidence)return '';
 const match=value=>value===true?'matches the recorded file':value===false?'changed or missing':'no file match recorded';
 return '<details><summary>Reported checks and file history</summary><ul><li>PDF · '+match(evidence.pdfMatched)+'</li><li>Reading page · '+match(evidence.htmlMatched)+'</li>'+
  (evidence.ibmCounts?.length?'<li>IBM counts in the report · '+safe(evidence.ibmCounts.join(', '))+'</li>':'')+
  (evidence.semanticSkipped?'<li>AI semantic review skipped</li>':'')+'</ul><p>Confirm the source and review changes with a person before publishing.</p></details>';
}
module.exports={results,metadata,section,attach,stored,compareUnit,applyComparison,disclosure};
