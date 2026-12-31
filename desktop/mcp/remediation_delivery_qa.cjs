'use strict';
// Read-only checks of delivered artifacts. Report disagreements as their own
// evidence. Never promote historical counts or inferred text into sign-off.
const path=require('node:path'),{createHash}=require('node:crypto');
const {openPackage,safeName,inspectOfficeOrBook,mp3Seconds}=require('./remediation_delivery_files.cjs');
const {sourceBlocks}=require('./remediation_reading_source.cjs');
const parser=require(require.resolve('parse5',{paths:[path.join(__dirname,'runtime'),__dirname]}));
const sha=b=>createHash('sha256').update(b).digest('hex');
const safeJsonReviver=(k,v)=>(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;
const clean=s=>String(s??'').normalize('NFKC').replace(/\s+/gu,' ').trim();
const norm=s=>clean(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function compareReport(visible, taggedHash, webHash) {
  const text=clean(visible);
  const matches=[...text.matchAll(/\bIBM Equal Access\s*(?:\( *accessibility-checker-engine@[0-9.]+ *\)|Ran via accessibility-checker-engine@[0-9.]+\s*—|[\d.]+:|:)?\s*([0-9,]+)\s+(?:violation(?:s|\(s\))?|fail(?:ure)?s?)/gi)];
  const ibmCounts=[...new Set(matches.map(m=>Number(m[1].replace(/,/g,''))))];
  const printed=text.match(/(?:tagged (?:PDF|file)|(?:output|remediated|current|delivered) PDF|PDF SHA-?256)[^]{0,142}?\b([a-f0-9]{64})\b/i)?.[1]?.toLowerCase();
  const reading=text.match(/(?:reading page|(?:output|remediated|current|delivered) HTML|HTML SHA-?256)[^]{0,130}?\b([a-f0-9]{64})\b/i)?.[1]?.toLowerCase();
  const match=(receipt,actual)=>receipt&&actual?receipt===actual:null;
  return {ibmCounts,conflict:ibmCounts.length>1,pdfMatched:match(printed,taggedHash),
    htmlMatched:match(reading,webHash),semanticSkipped:/\bAI semantic (?:audit|review) (?:was )?(?:not run|skipped|not performed)\b/i.test(text)};
}
const messages={
  'check-document-title':'The title may be a download action or placeholder. Compare the first page and name the document consistently across formats.',
  'check-table-repeat':'Text in a table also appears as prose in the same section. Compare it with the source and retain any intentional text alternative.',
  'check-table-structure':'A table has generic column headings together with long or repeated text. Compare the original panels before relying on the grid.',
  'check-spoken-letters':'Listen to the names of letters and punctuation in the document language.',
  'null-in-text':'A null character can hide lost letters. Check the printed source before sharing this copy.',
  'skipped-audio-clip':'A required passage is missing from this recording.',
  'unreadable-captions':'Check cue order, times and UTF-8 in the caption file.',
  'multiple-ibm-counts':'Two IBM counts appear in the report. Confirm the date, file and scope of each run.',
  'published-fingerprint-differs':'The delivered PDF differs from the file named in the earlier report. Run the checks again.',
  'reading-fingerprint-differs':'The reading page changed since the report. Run the checks again.',
  'form-field-count':'The interactive field counts differ. Compare choices, names and the printed form.',
  'reading-changed':'Compare the current document with its narration and captions.',
  'speech-gap':'Some text has no matching narration. Check the full reading.',
  'check-email':'Check a contact address against the original.',
  'different-email-label':'The printed address differs from the link recipient.',
  'different-email-fragment':'A linked address fragment may send email to another recipient.',
  'phone-reading-order':'Check the order of phone digits in speech, print and right-to-left reading.',
  'check-calendar-grid':'Check weekday labels and blank dates against the original.',
  'check-word-boundaries':'Compare long runs of letters with the original for missing spaces.',
  'tracked-edits':'Confirm which wording to retain. Do not combine deleted and replacement wording.',
  'alternative-first':'Place the primary narration first and collapse the alternative voice.',
  'duplicate-voice':'The same MP3 appears under two controls.',
  'possible-silent-replacement':'Check for a silent replacement at the reported time.',
  'braille-script-review':'Check the Braille translation table and coverage against the original language.',
  'check-spoken-markup':'Equation formatting may have leaked into the readable text. Check the source expression, exports, captions and recording.',
  'check-split-word':'A printed letter group may be separated from the rest of a word. Compare the original before editing text or recording it.',
  'check-missing-character':'A replacement character appears in the document. Compare the text with the original before relying on the words or numbers.',
  'check-font-symbol':'A symbol may require a special font. Check its appearance and meaning in each format.',
  'check-unexpected-letter':'Repeated unusual letters may indicate a text extraction error. Check the printed words with a fluent reader.',
  'check-paragraph-breaks':'Several sentences may continue in separate paragraphs. Check pauses and reading order against the source.',
  'check-incomplete-description':'A short explanation below a heading may end mid-sentence. Compare the full text with the source.',
  'check-joined-source':'A source note is repeated inside a table cell. Compare the last row with the printed original.',
  'check-flattened-table':'Numbers may belong to a table. Compare the printed rows and restore their column headings.',
  'check-flattened-list':'Repeated markers in a paragraph may be separate choices or list items. Compare with the original.',
  'check-split-reference':'Compare this link with the full destination in the original. Part of the address may have been lost.',
  'table-missing-headers':'A data table has missing or unresolved header associations. Verify column and row labels.',
  'catalog-ids':'An eligible document is missing, duplicated or unidentifiable in this catalog.',
  'catalog-structure':'Check catalog headers, body and filter logic.',
  'form-action':'A local worksheet may submit named fields. Block native submission before sharing.',
  'classroom-access-code':'Possible classroom join code or live meeting link detected. Confirm privacy and redaction before public export.',
  'staff-table-mismatch':'Reader and staff table content, headers, order or visibility differ. Compare with the original.'
};

// Use a wider view than speech extraction. A callout, a caption, link text
// and even a hidden transcript can be delivered to a reader. Never echo hits.
function accessWarning(value){
  const s=clean(value).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,'');
  if(/\b(?:classroom\.google\.com(?:\/[^\s]*)?|meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}|zoom\.us\/[js]\/\d+)/i.test(s))return true;
  // A subject following a block number is common. A mixed identifier or
  // explicit invitation context warrants review, including letter-only codes.
  if(/\b(?:google classroom|join (?:your |our |the )?class(?:room)?|class access codes?)\b[^]{0,150}\bblock\s*\d+\s*:\s*[a-z]{6,10}\b/i.test(s))return true;
  if(/\bblock\s*\d+\s*:\s*(?=[a-z\d]{6,12}\b)(?=[a-z\d]*\d)(?=[a-z\d]*[a-z])[a-z\d]+/i.test(s))return true;
  const explicit=/(?:^|[^\p{L}])(?:join(?:ing)?\s+code|class(?:room)?\s+(?:access\s+|join\s+)?code|code\s+(?:de\s+(?:la\s+)?classe|d['’](?:accès|inscription|adhésion))|c[oó]digo\s+(?:de\s+(?:(?:la\s+)?clase|acceso|acesso|ingreso|ingresso)|da\s+turma|para\s+(?:unirse|entrar))|mã\s+(?:lớp|tham gia)|رمز\s+(?:الصف|الانضمام)|کد\s+(?:کلاس|ورود)|koodhka\s+fasalka|kòd\s+klas|msimbo\s+wa\s+darasa)(?![\p{L}\p{M}])/giu;
  for(const hint of s.matchAll(explicit)){
    const tail=s.slice(hint.index+hint[0].length,hint.index+hint[0].length+64);
    const m=/^(\s*(?:[:#=–—-]|is\b|est\b|es\b|é\b)?\s*)([a-z0-9][a-z0-9_-]{3,19})(?![\p{L}\p{M}\p{N}_-])/iu.exec(tail);
    if(!m||!m[1]||/^(?:club|here|class|guide|classroom|code|information|support|access|teacher|available|instructions|redacted|withheld|removed|privado|masqué)$/i.test(m[2]))continue;
    if(/[:#=–—-]|\p{L}/u.test(m[1])||/\d/.test(m[2])||/^[A-Z]{4,}$/.test(m[2])||/^[a-z]{7,9}$/.test(m[2])&&!/^(?:required|example|student|students|complete|meeting|request|provided|through|without|appears|website)$/.test(m[2]))return true;
  }
  return false;
}
// Reconstruct visible fragments without altering the delivered document.
// Keep cue identifiers, timestamps and JSON property names out of the text
// between a label and its value. Keep raw text for checks of embedded URLs.
function labelText(s){
  return s.replace(/&(?:nbsp|ensp|emsp);/gi,' ').replace(/&(?:apos|rsquo);/gi,"'")
    .replace(/&#(x[\da-f]+|\d+);/gi,(_,n)=>{
      const cp=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);
      return cp>0&&cp<=0x10ffff?String.fromCodePoint(cp):' ';
    });
}
function captionText(s){
  const rows=[];
  for(const block of s.replace(/\r\n?/g,'\n').split(/\n[ \t]*\n/)){
    const lines=block.split('\n');
    const time=lines.findIndex(line=>/^\s*(?:\d+:)?\d\d:\d\d[.,]\d{3}\s*-->/.test(line));
    if(time<0)continue;
    const body=lines.slice(time+1).filter(line=>!line.includes('-->')).join(' ');
    rows.push(body.replace(/<[^>]{0,1000}>/g,''));
  }
  return labelText(rows.join(' '));
}
function jsonWarning(s){
  if(accessWarning(s))return true;
  let value;
  try{value=JSON.parse(s.replace(/^\uFEFF/,''),safeJsonReviver)}catch{return accessWarning(s.replace(/["{}\[\],:]+/g,' '))}
  const stack=[value],parts=[];
  let tail='';
  while(stack.length){
    const v=stack.pop();
    if(v==null)continue;
    if(typeof v==='string'){
      parts.push(v);
      if(parts.length>=500){
        const chunk=tail+' '+parts.join(' ');
        if(accessWarning(chunk))return true;
        tail=chunk.slice(-256);parts.length=0;
      }
    }else if(Array.isArray(v)){
      for(let i=v.length-1;i>=0;i--)stack.push(v[i]);
    }else if(typeof v==='object'){
      const keys=Object.keys(v);
      for(let i=keys.length-1;i>=0;i--){
        const k=keys[i],child=v[k];
        if((typeof child==='string'||typeof child==='number')&&/code/i.test(k)&&
          accessWarning(k.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ')+': '+child))return true;
        stack.push(child);
      }
    }
  }
  return accessWarning(tail+' '+parts.join(' '));
}
const attributes=n=>Object.fromEntries((n?.attrs||[]).map(a=>[a.name,a.value]));
const hiddenNode=n=>n?.attrs?.some(a=>a.name==='hidden'||a.name==='inert'||a.name==='aria-hidden'&&a.value.toLowerCase()==='true'||a.name==='style'&&/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden))\b/i.test(a.value));
// Check human-facing text only. The same strings in actual attributes
// are intentional. Never include the matched wording in a report.
function spokenMarkup(value,brf=false){
  const text=String(value||'');
  if(brf)return /DATA-ALLO-(?:SPOKEN|LATEX)\s*"7/i.test(text);
  return /\bdata-allo-(?:spoken|latex)\s*=\s*(?:["'“‘]|&(?:apos|quot);)/i.test(text)||
    /(?:<|&lt;)span\s+class\s*=\s*(?:["']|&quot;)eq-inline(?:["']|&quot;)/i.test(text);
}
function exposedRisk(root,observe){
  let scriptRisk=false;
  const words=[],labels=[];
  let splitCommand=false;
  function visit(n){
    if(n.nodeName==='#text'){words.push(n.value);return}
    if(['style','template'].includes(n.tagName))return;
    const a=attributes(n);
    if(n.tagName==='script'&&!/^(?:application\/(?:ld\+)?json)$/i.test(a.type||''))return;
    // A formatter can wrap just the slash in MathML and leave the
    // command name next to it. The complete expression needs review.
    if(observe&&a['data-allo-latex']==='\\backslash'&&n.parentNode){
      const row=n.parentNode.childNodes,after=row[row.indexOf(n)+1];
      if(after?.nodeName==='#text'&&/^(?:frac|log|sqrt|sum|int|prod|lim|theta|alpha|beta)\b/.test(after.value))splitCommand=true;
    }
    for(const k of ['alt','title','aria-label','aria-description','href','data-transcript','placeholder','aria-valuetext','data-speech'])if(a[k])labels.push(a[k]);
    if(n.tagName==='script'){
      const content=(n.childNodes||[]).map(e=>e.value||'').join('');
      if(jsonWarning(content))scriptRisk=true;
      return;
    }
    // Keep successive controls separate. A timestamp is a player label,
    // not the prefix of the following phrase. Still inspect labels and
    // non-time content, including a warning split across adjacent cues.
    if(n.tagName==='span'&&/(?:^|\s)allo-karaoke-time(?:\s|$)/.test(a.class||'')&&
       n.childNodes?.length===1&&n.childNodes[0].nodeName==='#text'&&
       /^\s*(?:\d+:)?\d+:[0-5]\d\s*$/.test(n.childNodes[0].value)){
      words.push(' ');return;
    }
    const block=/^(?:p|li|div|section|h[1-6]|br|td|th|tr|dd|dt|a|aside|script|code|button)$/.test(n.tagName);
    if(block)words.push(' ');
    for(const child of n.childNodes||[])visit(child);
    if(block)words.push(' ');
  }
  visit(root);
  const visible=words.join('')+' '+labels.join(' · ');
  if(observe)observe(visible,splitCommand);
  return scriptRisk||accessWarning(visible);
}
// Compare each table to ordinary text in the same page section. This is
// a review prompt. Some authors include an intentional text alternative.
function repeatedCells(table,items,cache) {
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const cells=items.filter(c=>c.text&&!/^column\s*\d+$/i.test(c.text)).map(c=>norm(c.text)).filter(Boolean);
  const length=cells.reduce((a,x)=>a+x.length,0);
  if(length<95||cells.length<2||length>120000)return false;
  let block=table.parentNode;
  while(block&&!['section','article','main'].includes(block.tagName)){
    if(['table','td','th'].includes(block.tagName))return false;
    block=block.parentNode;
  }
  if(!block)return false;
  if(!cache.has(block)){
    const pieces=[];
    function collect(node){
      if(node.nodeName==='#text'){pieces.push(node.value);return}
      if(['table','nav','style','script','template','svg','aside','audio','iframe','button','select','details','textarea','noscript','footer'].includes(node.tagName)||hiddenNode(node))return;
      for(const child of node.childNodes||[])collect(child);
    }
    collect(block);
    cache.set(block,norm(pieces.join(' ')));
  }
  const other=cache.get(block);
  if(other.length<length*.75||other.length>250000)return false;
  if(other.includes(cells.join('')))return true;
  // Ignore tiny values and boilerplate. Check distinct longer pieces, once each.
  const long=[...new Set(cells.filter(c=>c.length>=14))];
  if(long.length<3||long.length>250)return false;
  let matched=0,count=0;
  for(const text of long)if(other.includes(text)){matched+=text.length;count++}
  return count>=3&&matched>=115&&matched>=length*.8;
}function tableShape(table,prose){
  const groups=[],ids=new Map(),items=[];
  function walk(n,row){
    if(n!==table&&(n.tagName==='table'||hiddenNode(n)||n.tagName==='script'||n.tagName==='style'))return;
    if(n.tagName==='tr'){row=[];groups.push(row)}
    if(row&&/^(?:td|th)$/.test(n.tagName)){
      const a=attributes(n),cell={tag:n.tagName,text:'',scope:(a.scope||'').toLowerCase(),span:[a.rowspan||'1',a.colspan||'1'],headers:a.headers||'',role:a.role||''};
      if(a.id)ids.set(a.id,items.length);
      items.push(cell);row.push(cell);
      const inside=x=>{
        if(x.nodeName==='#text')return x.value;
        if(hiddenNode(x)||['script','style','table','template'].includes(x.tagName))return '';
        if(x.tagName==='img')return attributes(x).alt||'';
        if(x.tagName==='br')return ' ';
        return (x.childNodes||[]).map(inside).join('');
      };
      cell.text=clean(inside(n));
      return;
    }
    for(const child of n.childNodes||[])walk(child,row);
  }
  walk(table);
  const rows=groups.filter(row=>row.length);
  let badHeaders=false;
  for(const cell of items)if(cell.headers){
    cell.headers=cell.headers.trim().split(/\s+/).map(id=>{
      if(!ids.has(id)||items[ids.get(id)].tag!=='th')badHeaders=true;
      return ids.get(id)??-1;
    });
  }
  const heads=items.filter(c=>c.tag==='th'&&c.text);
  const hasColumns=heads.some(c=>/^col(group)?$/.test(c.scope))||rows[0]?.every(c=>c.tag==='th'&&c.scope!=='row'&&c.scope!=='rowgroup');
  const hasRowLabels=rows.every(row=>row.some(c=>c.tag==='th'&&c.text&&/^(?:row(group)?)?$/.test(c.scope)));
  const associated=items.filter(c=>c.tag==='td').every(c=>c.headers.length);
  const missing=badHeaders||rows.length>=2&&(!heads.length||!hasColumns&&!hasRowLabels&&!associated);
  let repeated=false;
  // A placeholder column by itself is inconclusive. A very long column
  // heading or duplicated paragraphs beside one can signal a folded leaflet.
  if(heads.some(c=>/^column \d+$/i.test(c.text))){
    const passages=items.filter(c=>c.text.length>=60);
    const distinct=new Set(passages.map(c=>c.text));
    repeated=distinct.size<passages.length||heads.some(c=>c.text.length>=320);
  }
  const overlaps=prose&&repeatedCells(table,items,prose);
  return {value:sha(JSON.stringify(rows)),missing,repeated,overlaps};
}
function formRisk(root){
  let blocks=false;
  const forms=[],named=new Set();
  function walk(n,form){
    const a=attributes(n);
    if(n.tagName==='meta'&&n.parentNode?.tagName==='head'&&/^content-security-policy$/i.test(a['http-equiv']||'')){
      const action=String(a.content||'').split(';').find(v=>/^\s*form-action(?:\s|$)/i.test(v));
      if(action&&/^\s*form-action\s+'none'\s*$/i.test(action))blocks=true;
    }
    if(n.tagName==='form'){form={...a,local:false};forms.push(form)}
    if(/^(?:input|select|textarea)$/.test(n.tagName)&&a.name&&!/^(?:search|button|submit|reset)$/i.test(a.type||'')){
      if(a.form)named.add(a.form);
      else if(form)form.local=true;
    }
    for(const c of n.childNodes||[])walk(c,form);
  }
  walk(root);
  return !blocks&&forms.some(f=>(f.local||named.has(f.id))&&f.role!=='search'&&f.method!=='dialog'&&(!f.action||f.action==='#'||Object.hasOwn(f,'data-local-only')||f.id==='alloFillableForm'));
}

// A private review folder and a public release have different rules. This
// selector has no defaults that approve a source. Supply owner decisions from
// a trusted location outside the export, never from document content. Each
// generated index, alias or archive declares every contributing source key
// and every included file. Re-hash bytes at copy time.
function publicReleasePlan({sources=[],artifacts=[],decisions=[]}={}){
  const hex=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
  const valid=p=>typeof p==='string'&&safeName(p)&&!/[?#%\\]/.test(p)&&p.split('/').every(x=>x!=='.'&&x!=='..'&&x&&!/[. ]$/.test(x));
  const index=new Map(),candidates=new Map(),proofs=new Map(),names=new Set();
  for(const s of sources){
    if(!s||typeof s.key!=='string'||!s.key||index.has(s.key)||!hex(s.sha256))throw Error('Invalid or duplicate source revision');
    index.set(s.key,s);
  }
  for(const a of artifacts){
    if(!a||!valid(a.path)||names.has(a.path.toLowerCase())||!hex(a.sha256))throw Error('Invalid or duplicate release path');
    names.add(a.path.toLowerCase());
    candidates.set(a.path,a);
  }
  for(const d of decisions){
    if(!d||!valid(d.path)||proofs.has(d.path))throw Error('Missing or ambiguous release decision');
    proofs.set(d.path,d);
  }
  const blocked=new Set(),parents=new Map();
  const hold=a=>a.held||a.withheld||a.restricted||a.privacyWithheld||a.privacyHold||a.formHold||a.privateReview||a.needsReview||a.hold||a.reviewOnly||a.inspectionIssue||a.warning||(a.warnings?.length>0);
  for(const a of candidates.values()){
    const d=proofs.get(a.path);
    const keys=Array.isArray(a.sources)?a.sources:[];
    const locked=hold(a)||a.audience!=='public'||!keys.length||new Set(keys).size!==keys.length||
      !d||hold(d)||d.decision!=='approved'||d.sha256!==a.sha256||!d.sources||Object.keys(d.sources).length!==keys.length||
      keys.some(k=>!index.has(k)||hold(index.get(k))||index.get(k).decision!=='approved'||!Object.hasOwn(d.sources,k)||index.get(k).sha256!==d.sources[k]);
    const deps=a.includes??[];
    if(locked||!Array.isArray(deps)||deps.length!==new Set(deps).size||Object.keys(d.includes||{}).length!==deps.length||(/\.(?:zip|tar|tgz|gz|7z)$/i.test(a.path)||['archive','alias','index'].includes(a.kind))&&!deps.length){
      blocked.add(a.path);continue;
    }
    const members=new Set(keys);
    for(const member of deps){
      const dep=candidates.get(member);
      if(!dep||member===a.path||!Array.isArray(dep.sources)||dep.sources.some(k=>!members.has(k))||!d.includes||!Object.hasOwn(d.includes,member)||d.includes[member]!==dep.sha256){
        blocked.add(a.path);break;
      }
      if(!parents.has(member))parents.set(member,[]);
      parents.get(member).push(a.path);
    }
  }
  for(const key of blocked)for(const parent of parents.get(key)||[])blocked.add(parent);
  // A dependency cycle or missing leaf cannot substantiate an export. Walk
  // from verified leaves so a hold also closes all ancestor paths.
  const remaining=new Map(),ready=new Set();
  for(const a of candidates.values())if(!blocked.has(a.path)){
    const n=a.includes?.length||0;
    if(n)remaining.set(a.path,n);else ready.add(a.path);
  }
  for(const key of ready)for(const parent of parents.get(key)||[]){
    if(!remaining.has(parent))continue;
    const n=remaining.get(parent)-1;
    if(n===0)ready.add(parent);
    remaining.set(parent,n);
  }
  const files=[];
  for(const a of candidates.values()){
    if(ready.has(a.path))files.push({path:a.path,sha256:a.sha256});
    else blocked.add(a.path);
  }
  return {schema:'alloflow.explicit-release.v1',files,withheld:blocked.size,published:false};
}
function contentRisk(value,extension='html',observe){
  const s=String(value||'');
  // Keep adjacent text runs together. A word may be split mid-token by
  // changes in font, emphasis or language in Word and presentation XML.
  if(extension==='json')return {privacy:jsonWarning(s),form:false};
  if(extension==='vtt'||extension==='srt'){
    const text=captionText(s);
    if(observe)observe(text);
    return {privacy:accessWarning(text)||accessWarning(s),form:false};
  }
  if(observe&&/^(?:txt|csv|tsv|md)$/i.test(extension)){
    const text=labelText(s);
    if(extension==='md'&&/<(?:span|math|div)\b/i.test(text)&&spokenMarkup(text))
      exposedRisk(parser.parse(text),observe);
    else observe(text);
  }
  if(extension==='md')return {privacy:accessWarning(s)||accessWarning(labelText(s).replace(/[*_~`]+/g,'')),form:false};
  if(extension==='xml'||extension==='svg'||(extension==='xhtml'&&s.length>3*1024*1024)){
    const labels=[];
    const raw=s.replace(/<[^>]{0,8192}>/g,tag=>{
      for(const m of tag.matchAll(/\s(?:[a-z]+:)?(?:alt|descr|title|href|target|aria-label)\s*=\s*(["'])(.*?)\1/gi))labels.push(m[2]);
      return /<\/?(?:\w+:)?(?:p|div|br|h[1-6]|tc|tr|th|td|tab|li|line-break|table-cell)\b/i.test(tag)?' ':'';
    });
    const body=labelText(raw+' '+labels.join(' · '));
    if(observe)observe(body);
    return {privacy:accessWarning(body),form:false};
  }
  if(/^(?:html?|xhtml)$/i.test(extension)){
    const dom=parser.parse(s);
    return {privacy:exposedRisk(dom,observe),form:/<form\b/i.test(s)&&formRisk(dom)};
  }
  return {privacy:accessWarning(s.replace(/<[^>]{0,1000}>/g,' ')),form:false};
}
function inspectDelivery(folder,options={}) {
  const hashes=new Map(),actual=new Map(),bySlug=new Map(),byReview=new Map();
  const readCaptions=new Set();
  const issues=[],anchors=new Map(),links=new Map(),compared=new Set(),byType=Object.create(null);
  const counts={inventory:0,verified:0,documents:0,pages:0,pairs:0,tableComparisons:0,players:0,captions:0,plans:0,
    splitLinks:0,pdf:0,epub:0,brf:0,audio:0,office:0,pagesWithFields:0,errors:0,review:0};
  const maxIssues=Number.isSafeInteger(options.limit)?options.limit:20000;
  function report(code,file,detail='',severity='error'){
    counts[severity==='error'?'errors':'review']++;
    byType[code]=(byType[code]||0)+1;
    if(issues.length<maxIssues)issues.push({code,severity,file,detail:typeof detail==='string'?detail.slice(0,300):detail});
  }
  const review=(code,file,detail)=>report(code,file,detail,'review');
  const pkg=options.package||openPackage(folder,report);
  const files=new Set(pkg.files);
  function read(file,max=32*1024*1024){
    if(!safeName(file)||!files.has(file))throw Error('Unexpected package path');
    const bytes=pkg.read(file,max);
    if(bytes.length>max)throw Error('File limit exceeded');
    return bytes;
  }
  const parseJson=data=>JSON.parse(data.toString('utf8').replace(/^\uFEFF/,''),safeJsonReviver);
  const name='SHA256SUMS.txt';
  const hasInventory=files.has(name),manifestFile='showcase_manifest.json';
  let manifestContent={};
  if(files.has(manifestFile)){
    try{manifestContent=parseJson(read(manifestFile))||{}}catch{report('unreadable-manifest',manifestFile)}
  }
  const pps=/^alloflow\.pps_showcase_manifest\./.test(manifestContent.schema);
  const docs=Array.isArray(manifestContent.docs)?manifestContent.docs:[];
  const host=options.origin|| (pps?'https://alloflow-pps-a11y-showcase.pages.dev':'https://local.invalid');
  const baseOrigin=new URL(host).origin;
  function urlFor(file,link){
    if(!link||link==='#'||link.startsWith('{{')||/^data:|^blob:/i.test(link))return;
    // Portfolio links go through the hosting validator's dedicated sibling
    // check. Do not resolve external files in a document scan.
    if(options.allowSiblingKits&&!file.includes('/')&&/^(?:\.\/)*\.\.\/[^/]/.test(link))return;
    try{
      const u=new URL(link,baseOrigin+'/'+file);
      if(u.origin!==baseOrigin||!['http:','https:'].includes(u.protocol))return;
      const raw=decodeURIComponent(u.pathname.slice(1)).replace(/\/+$/,'')||'index.html';
      const dest=[raw,raw+'.html',raw+'/index.html'].find(f=>files.has(f))||raw;
      return [dest,decodeURIComponent(u.hash.slice(1))];
    }catch{report('invalid-link',file)}
  }
  if(hasInventory){
    for(const line of read(name).toString('utf8').replace(/^\uFEFF/,'').split(/\r?\n/)){
      if(!line)continue;
      const m=/^([a-f0-9]{64}) [ *](.+)$/i.exec(line),file=m?.[2].replace(/^\.\//,'');
      if(options.allowSiblingKits&&file?.startsWith('../')){review('external-inventory-entry',name);continue}
      if(!m||!safeName(file)||hashes.has(file)){report('invalid-checksum-entry',name);continue}
      hashes.set(file,m[1].toLowerCase());
      if(!files.has(file))report('missing-inventory-file',file);
    }
  }else if(pps)report('missing-inventory',name);
  counts.inventory=hashes.size;
  // Inspect each manifest in its own directory. A parent kit may contain
  // several catalogs with the same slug. Do not count one kit's rows in another.
  const expectations=new Map();
  function expectCatalog(dir,list){
    if(!Array.isArray(list)||!list.length)return;
    const start=dir+'index.html';
    const eligible=list.filter(d=>d&&!d.privacyWithheld&&!d.withheld);
    if(!files.has(start)){report('catalog-size',start,'The expected catalog page is missing.');return}
    expectations.set(start,eligible);
    if(files.has(dir+'00_START_HERE.html'))expectations.set(dir+'00_START_HERE.html',eligible);
  }
  expectCatalog('',docs);
  for(const file of files){
    if(!/\/showcase_manifest\.json$/i.test(file))continue;
    try{expectCatalog(file.slice(0,-manifestFile.length),parseJson(read(file)).docs)}
    catch{report('unreadable-manifest',file)}
  }
  // Published portal summaries and multi-kit ledgers have distinct schemas.
  // Batch review hubs carry a digest of scoped IDs without an extra public file.
  for(const file of files)if(/(?:^|\/)(?:showcase_summary|portfolio_manifest)\.json$/.test(file)){
    const dir=file.slice(0,file.lastIndexOf('/')+1);
    if(!files.has(dir+'index.html')||expectations.has(dir+'index.html'))continue;
    try{
      const m=parseJson(read(file));
      if(m.schema==='alloflow.showcase_portal.v1'&&Array.isArray(m.results))
        expectCatalog(dir,m.results.map(d=>({...d,id:d.id||d.relHtml||d.title})));
      else if(m.schema==='alloflow.portfolio_rollup.v1'&&Array.isArray(m.documents))
        expectCatalog(dir,m.documents.map(d=>({...d,id:JSON.stringify([d.kitId,d.id||d.title])})));
    }catch{report('unreadable-manifest',file)}
  }
  if(options.expectedCatalogs)for(const [file,list]of Object.entries(options.expectedCatalogs)){
    if(!safeName(file)||!files.has(file)||!Array.isArray(list))report('catalog-size',file,'Missing expected catalog.');
    else expectations.set(file,list);
  }
  function checkCatalog(file,html,rows,filters,structural){
    const expected=expectations.get(file);
    const audit=html.match(/<meta name="allo-catalog-sha256" content="([a-f0-9]{64})" data-count="(\d+)">/i);
    if(audit){
      const keys=rows.map(r=>r.attrs['data-doc-id']).sort();
      if(keys.length!==Number(audit[2]))report('catalog-size',file,'The batch list differs from its source count.');
      if(new Set(keys).size!==keys.length||sha(JSON.stringify(keys))!==audit[1])report('catalog-ids',file,'The batch list differs from its source identifiers.');
    }
    if(!expected&&!rows.length&&!filters.length)return;
    const records=new Map((expected||[]).map(d=>[String(d.id),d]));
    if(expected&&rows.length!==expected.length)report('catalog-size',file,'Expected '+expected.length+' entries, found '+rows.length+'.');
    if(structural||/\.split\(\s*\/s\+\/\s*\)/.test(html)&&/data-cats/.test(html))
      report('catalog-structure',file,'Check header, body, row placement and multi-category matching.');
    const seen=new Set();
    let diff=false,unmatched=0;
    for(const {attrs:r,links} of rows){
      const label=r['data-id']||r['data-slug']||r['data-doc-id']||r['data-key'];
      const terms=clean(r['data-q']||r['data-search']).split(/\s+/);
      const slug=label||links.find(x=>records.has(x))||terms.find(x=>records.has(x))||terms[0];
      const d=records.get(slug);
      if(d&&r['data-gate']&&r['data-gate']!==d.qualityGate)review('different-catalog-status',file,'Check the saved status for a catalog row.');
      if(!expected)continue;
      if(d){if(seen.has(slug))diff=true;seen.add(slug)}
      else unmatched++;
    }
    if(expected&&(diff||unmatched||seen.size!==records.size||records.size!==expected.length))
      report('catalog-ids',file,'Match catalog entries to unique eligible document IDs.');
    for(const [key,label]of filters){
      const count=label.match(/\(\s*(\d[\d,]*)\s*\)\s*$/);
      if(!count)continue;
      const show=({attrs:r})=>key==='all'||key==='*'||(key==='MULTILINGUAL'&&r['data-ml']==='1')||
        (key==='CONVERT_TO_HTML'&&r['data-conv']==='1')||r['data-tier']===key||r['data-gate']===key||
        clean(r['data-cats']||r['data-category']||r['data-facets']).split(/\s+/).includes(key);
      const shown=rows.filter(show).length;
      if(Number(count[1].replace(/,/g,''))!==shown)report('filter-count',file,'A filter advertises '+count[1]+' but selects '+shown+'.');
    }
  }
  const markupFiles=new Set();
  function checkMarkup(file,value,brf=false,split=false){
    if(!markupFiles.has(file)&&(split||spokenMarkup(value,brf))){
      markupFiles.add(file);
      review('check-spoken-markup',file,messages['check-spoken-markup']);
    }
  }
  const catalogFiles=new Map(),books=new Map(),readingTables=new Map(),reviewTables=new Map();
  for(const file of files){
    if(file===name)continue;
    if(hasInventory&&!hashes.has(file))report('not-in-inventory',file);
    try{
      const data=read(file,128*1024*1024),found=sha(data);
      const item={hash:found,size:data.length};
      actual.set(file,item);
      if(hashes.has(file)){
        if(found!==hashes.get(file))report('changed-file',file);else counts.verified++;
      }
      const ext=path.extname(file).slice(1).toLowerCase();
      if(!data.length&&/^(pdf|html?|mp3|vtt|brf|epub|docx|xlsx|pptx|odt)$/.test(ext))report('empty-output',file);
      if(/^(?:vtt|srt|txt|md|csv|tsv|json|xml|svg)$/i.test(ext)&&data.length<=32*1024*1024){
        const raw=data.toString('utf8');
        if(contentRisk(raw,ext,(t,split)=>checkMarkup(file,t,false,split)).privacy||accessWarning(raw))review('classroom-access-code',file,'Check the derivative and its source before any sharing or narration.');
      }
      if(ext==='brf'){
        counts.brf++;
        const brf=data.toString('latin1');
        checkMarkup(file,brf,true);
        const lines=brf.split(/[\r\n\f]/);
        const width=lines.reduce((m,line)=>Math.max(m,line.length),0);
        if(width>40)review('braille-line-width',file,String(width));
        if(lines.some(t=>/[^\x20-\x5f]/.test(t)))report('braille-ascii',file);
      }else if(ext==='mp3'){
        counts.audio++;
        item.duration=mp3Seconds(data);
        if(!item.duration)review('unable-to-time-audio',file);
      }else if(ext==='pdf'){
        counts.pdf++;
        if(!data.subarray(0,1024).includes('%PDF-')||!data.subarray(-4096).includes('%%EOF'))review('check-pdf-container',file);
      }else if(['epub','docx','pptx','odt'].includes(ext)){
        counts[ext==='epub'?'epub':'office']++;
        const seen=new Set();
        try{
          inspectOfficeOrBook(data,ext,(code,severity)=>{
            if(!seen.has(code))report(code,file,'',severity);
            seen.add(code);
          },(xml,kind)=>{
            const risk=contentRisk(xml,kind,(t,split)=>checkMarkup(file,t,false,split));
            if(!seen.has('classroom-access-code')&&risk.privacy){
              seen.add('classroom-access-code');
              review('classroom-access-code',file,'Check the exported text and its source before any sharing or narration.');
            }
          });
        }catch{report('unreadable-'+ext,file)}
      }else if(ext==='xlsx'||ext==='xlsm'){
        counts.office++;
        const book=require('./xlsx_ooxml_extractor.cjs').extractXlsxWorkbookToSemanticHtml(data,{fileName:path.basename(file)});
        if(accessWarning(book.plainText||book.documentText))review('classroom-access-code',file,'Check the visible cells and source before sharing.');
        if(book.skippedHiddenSheets||book.skippedHiddenCells)review('check-workbook-visibility',file,'Withhold the source file and compare all visible cells.');
        if(book.truncated||!book.hasData)report('incomplete-workbook',file);
        if(book.hasData)books.set(path.posix.dirname(file),{grids:book.tableGrids,file});
      }else if(ext==='json'&&data.length<=32*1024*1024)parseJson(data);
    }catch(e){report('unreadable-file',file,e.code||e.name)}
  }
  for(const d of docs)if(typeof d?.afterUrl==='string')catalogFiles.set(d.afterUrl,d);
  const numbers=new Set(),languageTitles=[],defaultTitles=new Map();
  const languageNames={arabic:'ar',acholi:'ach',french:'fr',portuguese:'pt',somali:'so',spanish:'es',vietnamese:'vi',khmer:'km',pashto:'ps',swahili:'sw',lingala:'ln',kinyarwanda:'rw',persian:'fa','haitian creole':'ht'};
  const titleValue=v=>pps?norm(v).replace(/portlandpublicschools/g,''):norm(v);
  for(const d of docs){
    if(typeof d?.id!=='string'){report('ambiguous-id',manifestFile);continue}
    if(!pps){if(!d.id||bySlug.has(d.id))report('ambiguous-id',manifestFile);bySlug.set(d.id,d);if(d.reviewUrl)byReview.set(d.reviewUrl,d);continue}
    if(!d.id||bySlug.has(d.id)||numbers.has(d.idx))report('ambiguous-id','showcase_manifest.json',d.id);
    bySlug.set(d.id,d);byReview.set(d.reviewUrl,d);numbers.add(d.idx);
    if(typeof d.cats==='string'&&d.title){
      const labels=new Set(d.cats.split(/\s+/)),title=d.title.replace(/_/g,' ');
      for(const [topic,words] of [['forms',/\bforms?\b/i],['calendars',/\b(?:calendars?|schedules?)\b/i],['guides',/\bguides?\b/i],['policies',/\bpolic(?:y|ies)\b/i]]){
        if(words.test(title)&&!labels.has(topic))review('check-search-topic','showcase_manifest.json',d.id+' · Check whether this title should appear under '+topic+'.');
      }
    }
    for(const key of ['beforeUrl','afterUrl','ua2Url','reviewUrl','reportUrl']){
      if(!actual.has(d[key]))report('missing-document-part','showcase_manifest.json',d.id+' '+key);
    }

    const current='remediated_documents/'+d.id+'/02_ACCESSIBLE_TAGGED_PDF_UA2.pdf';
    if(!actual.has(current))report('missing-tagged-pdf',current);
    if(current!==d.ua2Url)review('different-pdf-path',current,d.ua2Url);
    if(actual.has(d.ua2Url)&&d.outputPdfBytes!=null&&actual.get(d.ua2Url).size!==Number(d.outputPdfBytes))
      review('pdf-size-changed',d.ua2Url,'manifest '+d.outputPdfBytes+' current '+actual.get(d.ua2Url).size);
    if(/\.txt$/i.test(d.beforeUrl||''))review('source-reference',d.beforeUrl);
  }
  counts.documents=docs.length;
  const flat = n => n.nodeName==='#text'?n.value:(n.childNodes||[]).map(flat).join(' ');
  // Keep human-readable text separate from menu labels, scripts and media.
  function bodyText(n,inside=false) {
    if(n.nodeName==='#text')return inside?n.value:'';
    if(['style','script','template','nav','noscript','audio','video','iframe'].includes(n.tagName))return '';
    if(n.attrs?.some(a=>['hidden','data-allo-karaoke','data-allo-audio-bar','data-allo-lang-switcher','data-allo-bilingual-review'].includes(a.name)))return '';
    const main=inside||n.tagName==='main';
    return (n.childNodes||[]).map(c=>bodyText(c,main)).join(' ');
  }
  // Matching staff and reader pages can both inherit a flattened source.
  // These are comparison prompts only. Never infer values or report excerpts.
  function checkStructureLoss(file,root){
    const suspected=new Set();
    // Inspect original characters before NFKC turns a ligature into two or
    // three ordinary letters. Report one prompt for the page, never excerpts.
    // A replacement character can survive UTF-8 round-trips. A private-use
    // glyph may require its original font. Keep both as source-comparison
    // prompts and never infer a missing character or quote the affected text.
    function glyphs(node,main=false){
      if(node.nodeName==='#text'){
        if(main)consider(node.value);
        return;
      }
      if(hiddenNode(node)||/^(?:script|style|template|svg|noscript|nav|audio|video|footer|code|pre)$/u.test(node.tagName))return;
      if(node.attrs?.some(a=>/^data-allo-(?:karaoke|bilingual-review|sbs-jump|review-chrome|lang-switcher|audio-bar)$/u.test(a.name)||a.name==='role'&&a.value==='navigation'))return;
      const reading=main||node.tagName==='main';
      if(reading&&node.tagName==='img')consider(attributes(node).alt||'');
      for(const child of node.childNodes||[])glyphs(child,reading);
    }
    function consider(value){
      if(/\uFFFD/u.test(value))suspected.add('check-missing-character');
      if(/[\uE000-\uF8FF\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}]/u.test(value))suspected.add('check-font-symbol');
    }
    glyphs(root);
    let unusual=0,continuations=0;
    function printedWords(raw){
      // Recognize recurring English spacing losses with or without the
      // presentation ligature. An ordinary "staff meeting" is unchanged.
      if(/(?<!\p{L})(?:[Oo](?:ffi|ﬃ|fﬁ)\s+ces?|[Oo](?:ff|ﬀ)\s+icers?|[Ff]i\s+nancial|[Aa](?:ff|ﬀ)\s+ordability|[Aa]ffi\s+liation|[Ee]ﬀ\s+ect|[Oo]ﬀ\s+er)(?!\p{L})/u.test(raw))
        suspected.add('check-split-word');
      if(/[\uFB01-\uFB04]/u.test(raw)&&
         /(?<!\p{L})(?:[A-Za-z][a-z]{0,14})?[\uFB01-\uFB04]\s+(?!(?:an|is|in|at|to|of|or|the|and|as|for|from|with|was|who|has|on)\b)[a-z]{2,14}(?!\p{L})/u.test(raw))
        suspected.add('check-split-word');
      // OCR sometimes maps letters inside ordinary words to rare glyphs.
      // Require repeated occurrences and retain the original spelling.
      if(unusual<2&&/[ŌƞƯ]/u.test(raw)){
        // The letters themselves are legitimate in other languages.
        for(const _ of raw.matchAll(/(?<!\p{L})(?:[Aa]Ưord(?:able|ability)?|diƯerent|eƯective|plaƞorms?|MicrosoŌ|soŌ|shiŌ|[Aa]Ōer)(?!\p{L})/gu)){
          if(++unusual>=2){suspected.add('check-unexpected-letter');break}
        }
      }
      if(unusual<2&&/[\u019F\u01A9\u01AB]/u.test(raw)){
        for(const _ of raw.matchAll(/(?<=[A-Za-z])[\u019F\u01A9\u01AB](?=[a-z])/gu)){
          if(++unusual>=2){suspected.add('check-unexpected-letter');break}
        }
      }
    }
    const amount=/^(?:[$€£¥]\s*)?\p{Nd}+(?:[,.٫٬]\p{Nd}+)*%?$/u;
    // Compare a printed source note to the end of table cells, ignoring
    // spaces around punctuation and inline link markup. Do not infer a row
    // count, reproduce the note or change a table in response to the flag.
    function citation(table){
      const outside=n=>n?.parentNode?.childNodes?.slice(n.parentNode.childNodes.indexOf(n)+1)
        .find(v=>v.tagName&&!hiddenNode(v));
      const wrap=table.parentNode;
      const after=outside(table)||(/(?:^|\s)table-wrap(?:\s|$)/.test(attributes(wrap).class||'')?outside(wrap):null);
      if(after?.tagName!=='p')return;
      const note=clean(flat(after));
      if(!/(?:^|\s)source-note(?:\s|$)/.test(attributes(after).class||'')&&!/^(?:source|fuente|fonte|nguồn|المصدر|منبع)\s*[:៖]/iu.test(note))return;
      const fold=t=>clean(t).toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu,'');
      const end=fold(note);
      if(end.length<36||end.length>1200)return;
      function cell(n){
        if(hiddenNode(n)||['script','style','template','table'].includes(n.tagName))return;
        if(n.tagName==='td'){
          const text=fold(flat(n));
          if(text.length>=end.length+32&&text.endsWith(end))suspected.add('check-joined-source');
          return;
        }
        for(const c of n.childNodes||[])cell(c);
      }
      for(const n of table.childNodes||[])cell(n);
    }
    function examine(words,paragraph){
      const text=clean(words.join('').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,''));
      if((text.match(/[☐☑☒❏❐❑□●•◦▪]/gu)||[]).length>=4)
        suspected.add('check-flattened-list');
      if(text.length>=12&&text.length<=240&&/\b(?:and|of|to|for|or|with|the|from)$/i.test(text)&&/^[A-Za-z].+\s+\S+\s+\S+/.test(text)){
        const nodes=paragraph.parentNode?.childNodes||[];
        const pos=nodes.indexOf(paragraph);
        let i=pos-1;
        while(i>=0&&!nodes[i].tagName)i--;
        const heading=nodes[i];
        if(/^h[2-6]$/.test(heading?.tagName||'')&&!hiddenNode(heading)&&!paragraph.childNodes.some(c=>c.tagName==='a')){
          // Many PDFs put every wrapped line into its own paragraph. The
          // next line or a following list may complete a sentence. Only
          // flag probable truncation at a section boundary or a new heading.
          let j=pos+1;
          while(j<nodes.length&&(!nodes[j].tagName||hiddenNode(nodes[j])||['script','style','template'].includes(nodes[j].tagName)))j++;
          const next=nodes[j];
          if(!next||/^h[1-6]$/.test(next.tagName)||next.tagName==='hr'){
            if(!/^(?:page|slide)\s+\d+\b/i.test(clean(flat(heading))))suspected.add('check-incomplete-description');
          }else if(next.tagName==='p'&&/^\p{Ll}/u.test(clean(flat(next)))&&++continuations>=3)
            suspected.add('check-paragraph-breaks');
        }
      }
      let cells=0,marked=0,percentRows=0;
      for(const word of text.split(/\s+/u)){
        if(!amount.test(word)){cells=marked=0;continue}
        cells++;
        if(/[$€£¥%]/.test(word))marked++;
        if(cells>=10&&marked>=6){suspected.add('check-flattened-table');break}
      }
      // The row label can be a short name between percentage / count pairs.
      for(const m of text.matchAll(/(?<!\p{Nd})\p{Nd}{1,5}(?:[.,]\p{Nd}{1,6})?%\s+\p{Nd}+\s+\p{Nd}+(?!\p{Nd}|[.:/]\p{Nd})/gu)){
        if(++percentRows>=3){suspected.add('check-flattened-table');break}
      }
    }
    function visit(n,main=false,words=null){
      if(n.nodeName==='#text'){
        if(words)words.push(n.value);
        else if(main)printedWords(n.value);
        return;
      }
      if(main&&n.tagName==='table'&&!hiddenNode(n))citation(n);
      if(hiddenNode(n)||/^(?:script|style|template|svg|noscript|nav|audio|video|header|footer|textarea|code|pre|math|form|table|ul|ol|dl)$/.test(n.tagName))return;
      if(n.attrs?.some(a=>/^data-allo-(?:karaoke|bilingual-review|sbs-jump|review-chrome|lang-switcher|audio-bar)$/.test(a.name)||a.name==='role'&&/^(?:grid|table|list|note|navigation)$/.test(a.value)))return;
      const inside=main||n.tagName==='main';
      if(inside&&n.tagName==='a'){
        const href=attributes(n).href||'';
        if(/^https?:\/\//i.test(href)&&(/[\uFB00-\uFB06]/u.test(href)||/(?:\.\.\.|…)\s*$/.test(flat(n)))){
          const siblings=n.parentNode?.childNodes||[],after=siblings[siblings.indexOf(n)+1];
          const split=after?.nodeName==='#text'&&/^\s*[\p{L}\p{N}_-]{1,45}(?:\.(?:pdf|docx?|xlsx?)\b|-[\p{L}\p{N}-]+\/)/iu.test(after.value);
          if(/[\uFB00-\uFB06]/u.test(href)||split)suspected.add('check-split-reference');
        }
      }
      if(n.tagName==='br'&&words)words.push(' ');
      const block=inside&&n.tagName==='p'?[]:null;
      for(const child of n.childNodes||[])visit(child,inside,block||words);
      if(block){
        printedWords(block.join(''));
        examine(block,n);
      }
    }
    visit(root);
    for(const key of suspected)review(key,file,messages[key]);
  }
  function checkReadingText(file,root,title){
    const parts=[];
    let tables=0;
    function walk(n,inside=false){
      if(n.nodeName==='#text'){if(inside)parts.push(n.value);return}
      if(['template','style','script','header','h1','nav','code','textarea','noscript','svg','footer'].includes(n.tagName))return;
      if(n.attrs?.some(a=>['data-allo-sbs-jump','data-allo-karaoke','hidden'].includes(a.name)||a.name==='role'&&a.value==='note'))return;
      if(inside&&n.tagName==='table')tables++;
      for(const child of n.childNodes||[])walk(child,inside||n.tagName==='main');
    }
    walk(root);
    const content=clean(parts.join(' '));
    // A calendar title alone can also be a memo or board agenda.
    const weekKeys=content.match(/\bM(?:on)? T(?:ue)? W(?:ed)? T(?:h|hu)? F(?:ri)?\b/gi);
    if(!tables&&weekKeys?.length>=2&&(content.match(/\b(?:[1-9]|[12]\d|3[01])\b/g)||[]).length>=20)
      review('check-calendar-grid',file,'Repeated weekday initials and date numbers without a table. Check the month, blank cells, marked days and weekday alignment against the original.');
    const strings=new Set();
    for(const token of content.split(/\s+/)){
      if(/[@_]|:\/\/|www\.|\.(?:org|com|edu|gov|net)\b/i.test(token))continue;
      for(const letters of token.match(/\p{Script=Latin}{23,}/gu)||[])strings.add(letters);
    }
    const wide=[...strings],upper=wide.filter(v=>/^[A-Z]{24,}$/.test(v));
    if(wide.length>2||wide.some(v=>v.length>=45))review('check-word-boundaries',file,wide.length+' distinct runs of at least 23 Latin letters. Compare spacing, reading order and table cell breaks with the rendered source.');
    if(upper.length>4)review('check-text-extraction',file,'Repeated long capital-letter runs. Check the actual words, symbols and PDF text extraction.');
    function yearPairs(s,short=false){
      const found=new Set();
      const pattern=short?/(?:^|[^\d/])((?:20)?[123]\d)\s*(?:[-–—‐‑]|\s)\s*((?:20)?[123]\d)(?!\d)/g:/(?:^|[^\d/])(20[123]\d)\s*[-–—‐‑]\s*((?:20)?[123]\d)(?!\d)/g;
      for(const m of s.matchAll(pattern)){
        const y=+m[1].slice(-2)+2000;
        if(+m[2].slice(-2)+2000===y+1)found.add(y);
      }
      return found;
    }
    const years=yearPairs(clean(title||''),true),opening=yearPairs(content.slice(0,2600));
    if(years.size===1&&opening.size&&![...years].some(y=>opening.has(y)))review('check-edition-year',file,'The title and opening use different year ranges. Check the cover and the intended version.');

  }
  // Links in exported directories may cover only part of an address. Look
  // for a printed address that overlaps the link inside the same text block.
  const blocks=new Set(['p','li','td','th','div','section','article','body','header','footer','address','dd','dt','label','br','hr','tr','h1','h2','h3','h4','h5','h6']);
  const contexts=new WeakMap();
  function adjacentAddress(node){
    let cell=node.parentNode;
    while(cell?.parentNode&&!blocks.has(cell.tagName))cell=cell.parentNode;
    if(!cell)return '';
    if(!contexts.has(cell)){
      const links=new Map();let text='';
      function inline(n){
        if(n.nodeName==='#text'){text+=n.value;return}
        if(n!==cell&&(blocks.has(n.tagName)||['script','template','style','noscript','svg'].includes(n.tagName))){text+='\n';return}
        const start=text.length;
        for(const c of n.childNodes||[])inline(c);
        if(n.tagName==='a')links.set(n,[start,text.length]);
      }
      inline(cell);
      const found=Array.from(text.matchAll(/[\w+!%'-]+(?:\.[\w+!%'-]+)*@(?:[A-Z0-9_-]+\.)+[A-Z]{2,}/gi),m=>[m.index,m.index+m[0].length,m[0].toLowerCase()]);
      contexts.set(cell,{links,found});
    }
    const {links,found}=contexts.get(cell),bounds=links.get(node);
    if(!bounds)return '';
    return found.find(([i,j])=>j>bounds[0]&&i<bounds[1])?.[2]||'';
  }
  function contact(file,href,node,position){
    if(!href)return;
    let u;
    try{u=new URL(href)}catch{return}
    const where='Link at element '+position;
    if(['http:','https:'].includes(u.protocol)&&(u.username||u.password)){
      review('check-web-address',file,where+'. User information appears in a web host. Check for a merged email address.');
    }
    if(u.protocol!=='mailto:'||!u.pathname)return;
    let value;
    try{value=decodeURIComponent(u.pathname).trim().toLowerCase()}catch{review('check-email',file,where);return}
    const list=value.split(/[;,]/).map(s=>s.trim()).filter(Boolean);
    const form=/^[^@,;:<>\s\\]+@[^@,;:<>\s\\]+\.[^@,;:<>\s\\.]{2,}$/u;
    if(list.some(e=>!form.test(e)))review('check-email',file,where);
    const written=clean(flat(node)).toLowerCase().replace(/[),.;]+$/,'');
    if(form.test(written)){
      if(!list.includes(written))review('different-email-label',file,where+'. Compare the displayed and actual recipients.');
    }else{
      const nearby=adjacentAddress(node);
      if(nearby&&!list.includes(nearby))review('different-email-fragment',file,where+'. Check this part of a printed address against its recipient.');
    }
  }
  const stamp = s => s?.split(':').reduce((v,p)=>60*v+Number(p),0);
  function captionData(file){
    if(!actual.has(file))throw Error('missing '+file);
    const parts=read(file).toString('utf8').replace(/\r/g,'').trim().split(/\n[ \t]*\n/);
    if(!parts.shift()?.startsWith('WEBVTT')||!parts.length)throw Error('invalid WEBVTT header '+file);
    let last=0;
    const cues=parts.map(block=>{
      const lines=block.split('\n');
      if(!lines[0].includes('-->'))lines.shift();
      const [a,b]=(lines.shift()||'').split(/\s*-->\s*/).map(stamp);
      const text=clean(lines.join(' '));
      if(!text||!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<=a||a<last-.002)
        throw Error('invalid or overlapping cue '+file);
      last=b;
      return {start:a,end:b,text};
    });
    if(!readCaptions.has(file))counts.captions++;
    readCaptions.add(file);
    return cues;
  }
  function uncovered(text,spoken) {
    if(!text||text===spoken||spoken.includes(text))return 0;
    const windows=new Set(), width=14;
    for(let i=0;i<=spoken.length-width;i++)windows.add(spoken.slice(i,i+width));
    let start=0,longest=0;
    for(let i=0;i<=text.length-width;i++){
      if(!windows.has(text.slice(i,i+width)))continue;
      longest=Math.max(longest,i-start);start=i+width;
    }
    return Math.max(longest,text.length-start);
  }
  function checkAudio(file,html,player,bar,tracks){
    const lang=/(?:^|\/)accessible_([a-z]+)\.html$/i.exec(file)?.[1];
    if(!lang)return;
    counts.players++;
    const dir=(file.includes('/')?path.posix.dirname(file)+'/':'');
    const key=dir+'audio_'+lang+'.tts_manifest.json';
    if(!actual.has(key)){review('no-audio-receipt',file);return;}
    const meta=JSON.parse(read(key),safeJsonReviver), v=meta.audioFiles;
    const primary=dir+(v?v.naturalMp3:meta.audioFile);
    if(!actual.has(primary)||meta.language!==lang||urlFor(file,player.src)?.[0]!==primary)
      report('wrong-audio-track',file);
    if(bar){
      counts.pairs++;
      const alt=urlFor(file,bar.src)?.[0];
      if(!bar.closed&&bar.index<player.index)report('alternative-first',file,bar.piper?'Piper':'Unlabeled');
      if(actual.has(alt)&&actual.get(alt).hash===actual.get(primary)?.hash)
        report('duplicate-voice',file,bar.piper?'Piper':'Unlabeled');
    }
    const natural=captionData(dir+(v?v.naturalVtt:meta.vttFile));
    const captions=[natural];
    const suspect=[];
    for(const [index,c]of natural.entries()){
      const seconds=c.end-c.start;
      const size=norm(c.text).length;
      if(size>=20&&Math.abs(seconds-.35)<.002)
        report('possible-silent-replacement',file,{cue:index+1,seconds:c.start,lettersAndDigits:size});
      if((size<=15&&seconds>=6.5)||(size>=22&&size/seconds>=25))
        suspect.push({cue:index+1,start:c.start,seconds:+seconds.toFixed(3),lettersAndDigits:size});
    }
    const codes=require('./remediation_spoken_codes.cjs');
    const names=natural.flatMap((c,i)=>codes.spokenCodes(c.text,lang).direction?[i+1]:[]);
    if(names.length&&meta.pronunciationReviewed!==true)review('check-spoken-letters',file,{count:names.length,cues:names.slice(0,12)});
    if(meta.coverage?.missing>0||meta.coverage?.omittedCues?.length)report('skipped-audio-clip',file);
    if(suspect.length)review('listen-to-timing',file,suspect.slice(0,12));
    if(v&&html.includes('Audio Pending Regeneration')&&actual.has(dir+'audio_'+lang+'.mp3')&&!bar)
      review('old-audio-notice',file,'The unlinked file and the current player need separate labels.');
    if(v){
      captions.push(captionData(dir+v.accessibleVtt));
      if(!actual.has(dir+v.accessibleMp3))report('missing-spoken-cues-track',file);
      if(!Array.isArray(tracks)||tracks.length!==2)report('broken-player-json',file);
      else for(const [i,ref]of captions.entries()){
        const track=tracks.find(t=>t.id===(i?'accessible':'natural')), cues=track?.cues;
        if(!Array.isArray(cues)||cues.length!==ref.length||ref.some((t,j)=>clean(cues[j].text)!==t.text||
            Math.abs(cues[j].start-t.start)>.01||Math.abs(cues[j].end-t.end)>.01))
          report('player-caption-mismatch',file,i?'spoken cues':'natural');
      }
    }
    const script=meta.sentences||meta.cues;
    if(script?.length!==natural.length||natural.some((v,i)=>clean(script[i].text)!==v.text))report('manifest-caption-mismatch',file);
    const duration=actual.get(primary)?.duration;
    if(duration&&natural.length&&Math.abs(duration-natural.at(-1).end)>Math.max(1,duration*.015))report('caption-duration',file);
    if(meta.coverage?.preview||meta.coverage?.completePlan===false)review('audio-preview',file);
    const a=html.indexOf('<div class="allo-karaoke-cues"'),b=html.lastIndexOf('<span class="allo-karaoke-status"');
    const source=a>=0&&b>a?html.slice(0,a)+'<div></div>'+html.slice(b):html;
    const plan=sourceBlocks(source);
    counts.plans++;
    if(!plan.blocks.length)report('empty-plan',file);
    if(plan.unresolved.length)review('unresolved-visual-speech',file,String(plan.unresolved.length));
    const written=plan.blocks.map(b=>norm(b.text)).join(''),spoken=natural.map(r=>norm(r.text)).join('');
    const fullText=plan.blocks.map(b=>b.text).join(' '),cueText=natural.map(b=>b.text).join(' ');
    if(written!==spoken||clean(fullText).replace(/\s/g,'')!==clean(cueText).replace(/\s/g,'')){
      if(natural.length===140||natural.length===120)review('recording-cap',file,'Check the final paragraph and tables.');
      const absent=uncovered(written,spoken),extra=uncovered(spoken,written);
      if(absent>=40)review('possible-omission',file,absent+' characters in the longest gap');
      if(extra>=40)review('possible-extra-audio',file,extra+' characters in the longest gap');
      if(absent<40&&extra<40)review('speech-gap',file);
      // Preserve punctuation within amounts, addresses and dates.
      const amounts=s=>[...s.normalize('NFKC').matchAll(/(?:[$€£¥]\s*)?\p{Nd}+(?:[.,]\p{Nd}+)*(?:\s*[%٪])?/gu)].map(m=>m[0].replace(/\s+/g,''));
      const received=new Map();
      for(const token of amounts(natural.map(r=>r.text).join(' ')))received.set(token,(received.get(token)||0)+1);
      let missing=0;
      for(const token of amounts(plan.blocks.map(r=>r.text).join(' '))){
        if(!received.get(token))missing++;
        else received.set(token,received.get(token)-1);
      }
      if(missing)review('speech-figures',file,String(missing)+' missing or changed number occurrences');
    }
  }
  function inspectPage(file){
    counts.pages++;
    const html=read(file).toString('utf8'),dom=parser.parse(html);
    if(html.includes('\0'))report('null-in-text',file,'Embedded NUL characters: '+(html.match(/\0/g)||[]).length);
    const ids=new Set(),refs=new Set(),rows=[],filters=[];
    const expectedHash=actual.get(file).hash;
    if(sha(Buffer.from(html))!==expectedHash)report('html-encoding-or-revision',file);
    let playerCount=0,repeatedIds=0;
    let fieldTotal=0,blankLabels=0,unassociated=0;
    const formNames=[],labelTargets=new Set(),uncaptionedTables=[],tablesWithoutHeaders=[],validIdRefs=[],tableValues=[];
    const tableSequence=[];
    let structural=false;
    const catalogPage=expectations.has(file)||/(?:^|\/)(?:index|00_START_HERE)\.html?$/i.test(file);
    const book=books.get(path.posix.dirname(file));
    const checkCells=book&&/\/03_ACCESSIBLE_WEB_VERSION\.html$/i.test('/'+file);
    function visibleField(n){
      for(let e=n;e;e=e.parentNode){
        if(/^(?:nav|template|script|style|noscript)$/.test(e.tagName))return false;
        if(hiddenNode(e)||e.attrs?.some(a=>a.name==='hidden'||a.name==='inert'||/^data-allo-(?:voice-choice|bilingual-review|audio-bar|review-chrome|karaoke|udl-bar|low-vision-bar|sbs-jump)$/.test(a.name)))return false;
      }
      return true;
    }
    function inspectNode(n,attrs,mode){
      const tag=n.tagName;
      if(!tag)return;
      if(attrs.id&&ids.has(attrs.id))repeatedIds++;
      if(attrs['data-allo-karaoke']==='1')playerCount++;
      if(attrs['aria-labelledby']||attrs['aria-describedby']){
        for(const key of ['aria-labelledby','aria-describedby'])if(attrs[key])
          validIdRefs.push(...attrs[key].split(/\s+/g).filter(Boolean));
      }
      if(tag==='label'&&attrs.for&&clean(flat(n)))labelTargets.add(attrs.for);
      if(!mode&&/^(?:input|textarea|select)$/.test(tag)&&!['submit','hidden','button','reset'].includes(attrs.type?.toLowerCase())&&visibleField(n)){
        fieldTotal++;
        let labeled=!!clean(attrs['aria-label']||attrs['aria-labelledby']);
        for(let p=n.parentNode;!labeled&&p;p=p.parentNode)if(p.tagName==='label'&&clean(flat(p)))labeled=true;
        if(!labeled)formNames.push(attrs.id);
      }
      if(!mode&&tag==='table'&&visibleField(n)){
        if(!/^(?:none|presentation)$/.test(attrs.role)){
          const shape=tableShape(n,checkTableText&&!repeatedText?comparisonCache:null);
          if(shape.overlaps)repeatedText=true;
          tableSequence.push(shape.value);
          if(!attrs['aria-label']&&!attrs['aria-labelledby']&&!n.childNodes?.some(c=>c.tagName==='caption'&&clean(flat(c))))uncaptionedTables.push(index);
          if(shape.missing)tablesWithoutHeaders.push(index);
          if(shape.repeated)repeatedTable=true;
        }
        if(checkCells){
          const tab=[];
          const descend=node=>{
            if(node!==n&&node.tagName==='table')return;
            if(node.tagName==='tr'){
              tab.push((node.childNodes||[]).filter(c=>/^(?:th|td)$/.test(c.tagName)).map(c=>clean(flat(c))));
            }else for(const c of node.childNodes||[])descend(c);
          };
          descend(n);tableValues.push(tab);
        }
      }
      if(!mode&&tag==='img'&&!Object.hasOwn(attrs,'alt')&&attrs.role!=='presentation'&&visibleField(n))blankLabels++;
      if(!mode&&/^(ins|del|s|strike)$/.test(tag)&&visibleField(n)&&clean(flat(n)).length>6)unassociated++;
    }
    let firstHeading='',repeatedTable=false,repeatedText=false;
    const comparisonCache=new Map();
    let index=0,bar,player,tracks,documentLanguage='',pageTitle='',mainLink='',mainPosition=0,staffPosition=0,skipPosition=0,skipTarget='',skipClass=false;
    const slug=file.split('/')[1],manifest=bySlug.get(slug);
    const folder=path.posix.dirname(file);
    // Several legacy collections name a chapter after the directory rather
    // than using one of the standard numbered reader names. Require its
    // specific staff counterpart, and avoid pairing unrelated sibling pages.
    const namedChapter=folder!=='.'&&path.posix.basename(file)===path.posix.basename(folder)+'.html'&&
      actual.has(folder+'/04_HUMAN_REVIEW_COPY_UNSIGNED.html')&&
      !actual.has(folder+'/03_ACCESSIBLE_WEB_VERSION.html')&&!actual.has(folder+'/01_ACCESSIBLE_HTML_PREFERRED.html');
    const reading=catalogFiles.has(file)||namedChapter||/^(?:.*\/)?(?:03_ACCESSIBLE_WEB_VERSION|01_ACCESSIBLE_HTML_PREFERRED|.*-accessible)\.html$/i.test(file);
    const checkTableText=reading||/(?:^|\/)accessible_[a-z-]+\.html$/i.test(file);
    let phoneSpans=0;
    function needsDirection(textNode){
      const val=textNode.value.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c]/g,'');
      if(!/\p{Nd}{3}[.‐‑–−-]\p{Nd}{4}(?!\p{Nd})/u.test(val))return false;
      const complete=/\p{Nd}{3}\)?[\s./–‐‑−-]{1,3}\p{Nd}{3}[.‐‑–−-]\p{Nd}{4}/u.test(val);
      let dir='',linked=false,body=false;
      for(let k=textNode.parentNode;k;k=k.parentNode){
        if(/^(script|style|textarea|svg|nav|noscript|template|option)$/.test(k.tagName))return false;
        if(k.tagName==='body')body=true;
        if(k.attrs?.some(a=>a.name==='aria-hidden'&&a.value==='true'))return false;
        if(!dir)dir=k.attrs?.find(a=>a.name==='dir')?.value?.toLowerCase()||'';
        if(k.tagName==='a'&&k.attrs?.some(a=>a.name==='href'&&/^tel:/i.test(a.value)))linked=true;
      }
      return body&&dir==='rtl'&&(linked||complete);
    }
    function walk(n,closed=false,mode=''){
      const attrs=Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]));
      const classes=(attrs.class||'').split(/\s+/);
      index++;
      if(n.tagName==='html')documentLanguage=(attrs.lang||'').toLowerCase().split('-')[0];
      if(n.tagName==='title'&&n.parentNode?.tagName==='head')pageTitle=clean(flat(n));
      if(reading){
        if(n.tagName==='h1'&&!firstHeading&&!hiddenNode(n))firstHeading=clean(flat(n));
        if(n.tagName==='main'&&!mainPosition){mainLink='#'+attrs.id;mainPosition=index;}
        if(attrs['data-allo-sbs-jump']==='1'&&!staffPosition)staffPosition=index;
        if(!skipPosition&&n.tagName==='a'&&/^#(?:main|main-content)$/.test(attrs.href)){
          skipPosition=index;skipTarget=attrs.href;skipClass=classes.includes('skip-link');
        }
      }
      inspectNode(n,attrs,mode);
      if(attrs.id)ids.add(attrs.id);
      if(['a','area'].includes(n.tagName)&&attrs.name)ids.add(attrs.name);
      if(n.tagName==='details'&&!Object.hasOwn(attrs,'open'))closed=true;
      if(attrs['data-allo-karaoke']==='1')mode='player';
      if(attrs['data-allo-audio-bar']==='1'){
        // Damaged text replacements can repeat a header inside the transcript.
        // A later malformed copy must not hide a competing control at the top.
        if(bar){mode='duplicate-bar';}
        else {mode='bar';bar={closed,index,piper:/\bPiper\b/i.test(flat(n))};}
      }
      if(n.tagName==='audio'){
        if(mode==='player'&&!player)player={index,src:attrs.src};
        if(mode==='bar'&&bar)bar.src=attrs.src;
      }
      if(n.tagName==='script'&&classes.includes('allo-karaoke-data')){
        try{tracks=JSON.parse(flat(n),safeJsonReviver)}catch{}
      }
      if(n.tagName==='a')contact(file,attrs.href,n,index);
      if(!mode&&n.nodeName==='#text'&&n.value?.length>=8&&needsDirection(n))phoneSpans++;
      if(n.tagName==='body'&&file.endsWith('REQUEST_ACCESSIBLE_COPY.html')&&/placeholder inbox|inbox.{0,100}placeholder/i.test(clean(flat(n)))){
        review('unconfirmed-request-address',file,'Confirm the recipient and response time before directing people to this form.');
      }
      if(catalogPage){
        if(classes.includes('notice')&&n.tagName==='div'&&(clean(flat(n)).match(/manual review hold/gi)||[]).length>1){
          review('repeated-hold-notice',file,'Check for conflicting counts or text left over from an earlier build.');
        }
        const tier=Object.hasOwn(attrs,'data-tier'),category=Object.hasOwn(attrs,'data-cats');
        const card=classes.includes('doc-card')||Object.hasOwn(attrs,'data-doc-id')&&n.tagName==='article';
        if((n.tagName==='tr'&&(tier||category||attrs['data-id']||attrs['data-doc-id']||attrs['data-q']&&['pfRows','docRows'].includes(attributes(n.parentNode).id)))||card){
          const links=[];
          function rowLinks(e){
            if(e.tagName==='a'){
              const ref=attributes(e).href;
              if(ref)try{const u=new URL(ref,baseOrigin+'/'+file);
                if(u.origin===baseOrigin)links.push(...decodeURIComponent(u.pathname).split('/').filter(Boolean))}catch{}
            }
            for(const child of e.childNodes||[])rowLinks(child);
          }
          rowLinks(n);
          rows.push({attrs,links});
          if(n.tagName==='tr'){
            const body=n.parentNode,table=body?.parentNode;
            if(body?.tagName!=='tbody'||table?.tagName!=='table'||!table.childNodes?.some(x=>x.tagName==='thead'&&x.childNodes?.some(y=>y.tagName==='tr'&&y.childNodes?.some(z=>z.tagName==='th'))))structural=true;
          }
        }
        const key=attrs['data-f']||attrs['data-filter']||attrs['data-facet'];
        if(key){
          const badge=n.childNodes?.find(c=>attributes(c).class?.split(/\s+/).includes('filter-count'));
          filters.push([key,badge?'('+clean(flat(badge))+')':clean(flat(n))]);
        }
      }
      if(['a','area','link','audio','track','iframe','script','img','source','video','embed','object','form','input'].includes(n.tagName)){
        for(const key of ['href','src','data','poster','action']){
          const v=attrs[key];
          if(!v||v.startsWith('data:'))continue;
          const ref=urlFor(file,v);
          if(ref)refs.add(JSON.stringify(ref));
        }
      }
      for(const child of n.childNodes||[])walk(child,closed,mode);
    }
    walk(dom);
    if(exposedRisk(dom,(t,split)=>checkMarkup(file,t,false,split)))review('classroom-access-code',file,'Check the document and all its derivatives before public export.');
    if(/<form\b/i.test(html)&&formRisk(dom))report('form-action',file,'Block native submission for this local worksheet.');
    if(phoneSpans)review('phone-reading-order',file,phoneSpans+' text nodes with phone-like groups in right-to-left text. Check number order on screen, in print and in the tagged copy.');
    anchors.set(file,ids);links.set(file,refs);
    if(player)try{checkAudio(file,html,player,bar,tracks)}catch(e){report('unreadable-audio-data',file,e.code||e.name)}
    else if(/(?:^|\/)accessible_[a-z]+\.html$/.test(file))review('no-read-along',file);
    const locale=/(?:^|\/)accessible_([a-z]+)\.html$/.exec(file);
    if(locale){
      const code=locale[1];
      if(documentLanguage!==code)review('edition-language',file,'Edition '+code+' has page language '+(documentLanguage||'unset')+'.');
      if(pageTitle&&manifest){
        if(code==='en')defaultTitles.set(slug,titleValue(pageTitle));
        else languageTitles.push({slug,code,file,key:titleValue(pageTitle)});
      }
    }
    if((reading||byReview.has(file))&&manifest){
      const name=/(?:\s[-–—]\s+|\()([\p{L} ]+?)\)?\s*$/u.exec(manifest?.title||'')?.[1]?.toLowerCase();
      const intended=languageNames[name];
      if(typeof intended==='string'&&intended!==documentLanguage)review('check-reading-language',file,'Title suggests '+intended+' and page declares '+(documentLanguage||'no language')+'. Compare with the text, PDF and e-book.');
      if(reading&&/\bapproved\b/i.test(manifest.title||'')&&/\brecommended\b/i.test(pageTitle))
        review('check-document-version',file,'The catalog says approved and the page title says recommended.');
    }
    if(reading){
      checkReadingText(file,dom,manifest?.title||pageTitle);
      // Report the pattern once. Retain the exact document for comparison.
      const generic=s=>/^(?:(?:download|view)(?: the)? (?:pdf|document)|untitled(?: document)?|(?:.+?\s+[–—-]\s+)?test\d+)(?:\s+(?:—|–|\||-)\s+[^|]+)?$/i.test(clean(s||''));
      if([pageTitle,firstHeading,manifest?.title].some(generic))
        review('check-document-title',file,messages['check-document-title']);
      if(repeatedTable)review('check-table-structure',file,messages['check-table-structure']);
    }
    if(repeatedText)review('check-table-repeat',file,messages['check-table-repeat']);
    if(checkTableText)checkStructureLoss(file,dom);
    if(reading&&skipPosition){
      if(mainPosition&&staffPosition>mainPosition&&skipPosition>staffPosition&&mainLink===skipTarget)
        review('skip-before-staff',file,'The target starts above the staff review prompt and its skip link. Check Tab after Enter.');
      if(skipClass&&/\.skip-link\s*\{[^}]*clip-path\s*:\s*inset\(\s*50%/i.test(html)&&
          !/\.skip-link[^{}]*:focus(?:-visible)?[^{}]*\{[^}]*clip-path\s*:\s*(?:none|initial|unset|inset\(\s*0)/i.test(html))
        review('skip-link-clip',file,'Check visible keyboard focus. The inline style clips the link without an apparent focus reset.');
    }
    const brf=('/'+file).endsWith('/03_ACCESSIBLE_WEB_VERSION.html')?'09_BRAILLE_DRAFT.brf':locale?'braille_'+locale[1]+'.brf':'';
    if(brf){
      const draft=(file.includes('/')?path.posix.dirname(file)+'/':'')+brf;
      if(actual.has(draft)&&/[\p{Script=Arabic}\p{Script=Khmer}]/u.test(bodyText(dom))){
        review('braille-script-review',draft,'Verify language support and reading order against the Arabic or Khmer source text.');
      }
    }
    if(byReview.has(file)){
      const cfg=/"pdfHref"\s*:\s*"([^"]*)"/.exec(html),d=byReview.get(file);
      if(cfg&&/\.pdf$/i.test(d.beforeUrl||'')&&urlFor(file,cfg[1])?.[0]===d.beforeUrl&&actual.has(d.beforeUrl)&&html.includes('toggleSplit(true)'))compared.add(file);
    }
    if(repeatedIds)report('duplicate-element-id',file,String(repeatedIds));
    const missingRefs=validIdRefs.filter(key=>!ids.has(key));
    if(missingRefs.length)review('missing-label-target',file,String(missingRefs.length));
    if(blankLabels)review('image-description',file,String(blankLabels));
    if(unassociated)review('tracked-edits',file,String(unassociated));
    if(uncaptionedTables.length&&(reading||locale))review('table-labels',file,String(uncaptionedTables.length));
    if(tablesWithoutHeaders.length&&(reading||locale))review('table-missing-headers',file,String(tablesWithoutHeaders.length));
    const id=catalogFiles.get(file)?.id||byReview.get(file)?.id;
    const family=id?'id:'+id:'dir:'+path.posix.dirname(file);
    if(reading)readingTables.set(family,tableSequence);
    if(byReview.has(file)||/(?:^|\/)(?:04_HUMAN_REVIEW_COPY_UNSIGNED|.*-review)\.html$/i.test(file))
      reviewTables.set(family,{file,sequence:tableSequence});
    if(fieldTotal){
      counts.pagesWithFields++;
      const unresolved=formNames.filter(id=>!labelTargets.has(id));
      if(unresolved.length)review('unlabeled-fields',file,String(unresolved.length));
      if(reading||locale){
        const target=file.replace(/(?:03_ACCESSIBLE_WEB_VERSION|01_ACCESSIBLE_HTML_PREFERRED)\.html$/i,'02_ACCESSIBLE_TAGGED_PDF_UA2.pdf')
          .replace(/accessible_([a-z]{2,3}(?:-[a-z0-9]+)*)\.html$/i,'tagged_pdf_ua2_$1.pdf').replace(/\.html$/i,'.pdf');
        if(actual.has(target)){
          const widgets=typeof options.pdfWidgetCount==='function'?options.pdfWidgetCount(target):
            require('./remediation_batch_index.cjs').inspectPdfQuick(read(target,128*1024*1024)).widgets;
          if(typeof widgets==='number'&&widgets!==fieldTotal)review('form-field-count',file,'Reading page '+fieldTotal+', PDF '+widgets);
        }
      }
    }
    if(checkCells){
      const fields=book.grids.map(g=>g.rows.map(r=>r.cells.map(c=>clean(c.text))));
      if(JSON.stringify(fields)!==JSON.stringify(tableValues))report('compare-workbook-cells',file);
    }
    if(playerCount>1&&locale)report('multiple-primary-players',file);
    if(player&&bar&&!bar.closed&&bar.index>=player.index)review('alternative-expanded',file);
    if(player&&!/allo-seek-(?:search|position)|pps-(?:search|position)/.test(html))review('limited-player-navigation',file);
    if(!documentLanguage)review('missing-page-language',file);
    if(!pageTitle)review('missing-page-title',file);
    if(('/'+file).endsWith('/05_ACCESSIBILITY_CHECK_REPORT.html')){
      const dir=file.includes('/')?path.posix.dirname(file)+'/':'',primary=dir+'02_ACCESSIBLE_TAGGED_PDF_UA2.pdf';
      const page=[dir+'03_ACCESSIBLE_WEB_VERSION.html',dir+'01_ACCESSIBLE_HTML_PREFERRED.html',
        dir+path.posix.basename(path.posix.dirname(file))+'.html'].find(n=>actual.has(n));
      // Only compare counts that share a scope. The new staff report keeps
      // source history in a clearly labelled section.
      const prior=html.match(/<meta name="allo-delivered-pdf-sha256" content="([a-f0-9]{64})"/i);
      const readingHash=html.match(/<meta name="allo-delivered-html-sha256" content="([a-f0-9]{64})"/i);
      if(prior||readingHash){
        if(prior&&actual.get(primary)?.hash!==prior[1])report('published-fingerprint-differs',file);
        if(readingHash&&actual.get(page)?.hash!==readingHash[1])report('reading-fingerprint-differs',file);
      }else{
        const findings=compareReport(bodyText(dom,true),actual.get(primary)?.hash,actual.get(page)?.hash);
        if(findings.conflict)review('multiple-ibm-counts',file,findings.ibmCounts.join(' and '));
        if(findings.pdfMatched===false)review('published-fingerprint-differs',file);
        if(findings.htmlMatched===false)review('reading-fingerprint-differs',file);
        if(findings.semanticSkipped)review('semantic-review-skipped',file);
      }
    }
    if(catalogPage)checkCatalog(file,html,rows,filters,structural);
  }
  for(const file of files)if(/\.html?$/i.test(file)&&actual.has(file)){
    try{inspectPage(file)}catch(e){report('unreadable-page',file,e.code||e.name)}
  }
  for(const [dir,rev] of reviewTables){
    const web=readingTables.get(dir);
    if(web)counts.tableComparisons++;
    if(web&&(web.length!==rev.sequence.length||web.some((v,i)=>v!==rev.sequence[i])))
      review('staff-table-mismatch',rev.file,'Reading page has '+web.length+' table(s), review copy has '+rev.sequence.length+'. Compare visible rows, cells, spans and headers in order.');
  }
  for(const file of files)if(/\.vtt$/i.test(file)&&!readCaptions.has(file)){
    try{
      const cues=captionData(file);
      const partner=actual.get(file.replace(/\.vtt$/i,'.mp3'));
      if(partner?.duration&&cues.length&&Math.abs(partner.duration-cues.at(-1).end)>Math.max(1,partner.duration*.015))
        report('caption-duration',file);
    }catch{report('unreadable-captions',file)}
  }
  for(const {slug,code,file,key}of languageTitles){
    if(key&&(key===defaultTitles.get(slug)||key===titleValue(bySlug.get(slug).title)))
      review('translation-title',file,'The '+code+' tab label matches the English edition or catalog. Check the heading and PDF title.');
  }
  for(const [file,refs] of links)for(const ref of refs){
    const [dest,anchor]=JSON.parse(ref,safeJsonReviver);
    if(!actual.has(dest)&&dest!==name)report('missing-target',file,dest);
    else if(anchor&&anchors.has(dest)&&!anchors.get(dest).has(anchor)){
      if(anchor==='split'&&compared.has(dest))counts.splitLinks++;
      else report('missing-anchor',file,dest+'#'+anchor);
    }
  }
  const totals={...counts,files:files.size,recorded:issues.length,truncated:issues.length<counts.errors+counts.review};
  const summary={schema:'alloflow.delivery-check.v1',status:counts.errors?'blocked':counts.review?'review':'automated-checks-finished',
    ok:!counts.errors,requiresReview:true,publicationApproved:false,complianceClaim:false,totals,byType,
    scope:'File integrity, cross-references, document and speech comparisons, and format spot checks. No listening or human approvals.',
    separatelyRequired:['Browser playback and keyboard access','Mobile layout','PDF and EPUB validator runs','Source comparison and human review']};
  return {...summary,issues};
}
// Bounded MCP summary. Keep passages, form values, full paths and file names
// out of tool output. The local CLI can return the individual checks.
function deliverySummary(dir,options={}){
  try{
    const {issues,...summary}=inspectDelivery(dir,{...options,limit:0});
    return {...summary,advisoryOnly:true};
  }catch{
    return {schema:'alloflow.delivery-check.v1',ok:false,status:'blocked',requiresReview:true,publicationApproved:false,
      totals:{errors:1,review:0},byType:{'incomplete-package-scan':1},advisoryOnly:true,complianceClaim:false};
  }
}
module.exports={contentRisk,publicReleasePlan,inspectDelivery,compareReport,deliverySummary,messages};
if(require.main===module){
  try{
    if(!process.argv[2]||process.argv[2].startsWith('--'))throw Error('Usage: node remediation_delivery_qa.cjs <package> [--json]');
    const result=inspectDelivery(process.argv[2]);
    if(process.argv.includes('--json'))console.log(JSON.stringify(result,null,2));
    else {console.table(result.totals);console.table(result.byType);console.log(result.scope)}
    process.exitCode=result.ok?0:1;
  }catch(error){console.error(error.message);process.exitCode=2}
}
