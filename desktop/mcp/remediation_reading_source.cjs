'use strict';
// Reference for planning full readings of reviewed text. Pure, no synthesis or I/O.
// Keep the original UTF-16 offsets, including whitespace, for checking coverage.
// parse5 never executes scripts, resolves external resources, or evaluates styles.
const parse5 = require(require.resolve('parse5',{paths:[require('node:path').join(__dirname,'runtime'),__dirname]}));

function planReading(blocks, language = 'en', max = 340) {
  if (!Array.isArray(blocks) || !Number.isSafeInteger(max) || max < 1)
    throw TypeError('Expected an array of strings and a positive integer maximum');
  const sentences = new Intl.Segmenter(language, {granularity:'sentence'});
  const words = new Intl.Segmenter(language, {granularity:'word'});
  const characters = new Intl.Segmenter(language, {granularity:'grapheme'});
  const records = [];
  for (let block = 0; block < blocks.length; block++) {
    const source = blocks[block];
    if (typeof source !== 'string') throw TypeError('Invalid source block '+block);
    let start = 0, end = 0;
    function save() {
      if (start === end) return;
      const text = source.slice(start,end);
      records.push({block,start,end,text,speak:/\S/u.test(text)});
      start = end;
    }
    function add(piece) {
      if (piece.length > max) throw RangeError('A character exceeds the limit in block '+block);
      if (end - start + piece.length > max) save();
      end += piece.length;
    }
    for (const {segment} of sentences.segment(source)) {
      if (segment.length <= max) { add(segment); continue; }
      save();
      // Prefer a whitespace boundary so amounts, abbreviations and dates stay together.
      for (const [token] of segment.matchAll(/\s+|\S+/gu)) {
        if (token.length <= max) { add(token); continue; }
        save();
        for (const word of words.segment(token)) {
          if (word.segment.length <= max) add(word.segment);
          else for (const c of characters.segment(word.segment)) add(c.segment);
        }
      }
    }
    save();
    if (start !== source.length) throw Error('Incomplete block '+block);
  }
  verifyReading(blocks, records, max);
  return records;
}

function verifyReading(blocks, records, max = 340) {
  let index = 0;
  for (let block = 0; block < blocks.length; block++) {
    const source = blocks[block];
    let start = 0;
    while (start < source.length) {
      const row = records[index++];
      if (!row || row.block !== block || row.start !== start ||
          !Number.isSafeInteger(row.end) || row.end <= start || row.end > source.length ||
          row.end-start > max || row.text !== source.slice(start,row.end) ||
          row.speak !== /\S/u.test(row.text))
        throw Error('Incomplete or reordered narration at block '+block+', offset '+start);
      start = row.end;
    }
  }
  if (index !== records.length) throw Error('Unexpected narration after the last block');
  return true;
}

const containers = new Set(('address article aside blockquote caption dd div dl dt fieldset figcaption figure '+
  'footer form h1 h2 h3 h4 h5 h6 header hr label legend li main ol option p pre section summary table td th tr ul').split(' '));
const skip = new Set('audio button canvas head nav noscript script style template video iframe object embed'.split(' '));
const attr=(n,key)=>n.attrs?.find(a=>a.name===key)?.value;
function exclude(n) {
  return skip.has(n.tagName) || (n.attrs||[]).some(a=>
    /^(hidden|inert|contenteditable|data-allo-(?:audio-bar|audio-unavailable|audio-pending|voice-choice|karaoke|udl-bar|udl-mask|low-vision-bar|lang-switcher|bi-en-pane|bilingual-review|review-chrome|review-banner|framing-banner|nocost-qa|advisory-banner|teacher-only|footnote-backlink|hotspot-overlay)|data-teacher-only|data-pps-schedule-note)$/.test(a.name) ||
    (a.name==='aria-hidden'&&a.value.toLowerCase()==='true') ||
    (a.name==='style'&&/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/i.test(a.value)) ||
    (a.name==='id'&&/^(?:allo-(?:lv-bar|reader-bar|reader-ruler|udl-mask))$/.test(a.value)) ||
    (a.name==='class'&&/(?:^|\s)(?:teacher-only|teacher-view|answer-key|skip-link|allo-(?:translation-draft-banner|advisory-banner|qa-banner|review-banner|draft-banner|skip-link|img-controls)|alloflow-(?:reading-tools-shell|hud-bar|teacher-copy-banner|math-solution))(?:\s|$)/.test(a.value)));
}
function locate(root,tag) {
  const stack=[root];
  while(stack.length){
    const n=stack.pop();
    if(exclude(n))continue;
    if(n.tagName===tag)return n;
    const children=n.childNodes||[];
    for(let i=children.length;i--;)stack.push(children[i]);
  }
}
const normalized = text=>String(text||'').replace(/\s+/gu,' ').trim();

// Work with semantic boundaries, not nested regular expressions. A label
// or option is reading content. Answers, input values, user-entered textarea
// content, placeholders, form state and disabled UI never become speech.
function sourceBlocks(html) {
  const document=parse5.parse(String(html||''));
  const root=locate(document,'main')||locate(document,'body')||document;
  const blocks=[],fields=[],unresolved=[];
  let buffer='',owner='p',tableCount=0,table=null;
  function flush(){
    const text=normalized(buffer);buffer='';
    if(!text)return;
    const tag=owner;
    const cueKind=tag==='h1'?'h1':/^h[2-6]$/.test(tag)?'h2':tag==='li'?'li':null;
    blocks.push({tag,cueKind,text,...(table?{table:table.id,row:table.row,column:table.col}:{})});
  }
  function append(text){ if(text)buffer+=' '+text+' '; }
  function walk(n,depth=0) {
    if(depth>512)throw RangeError('Document nesting exceeds the supported reading depth');
    if(n.nodeName==='#text'){buffer+=n.value;return;}
    const tag=n.tagName;
    if(!tag||exclude(n))return;
    if(tag==='br'){append(' ');return;}
    if(tag==='img'||tag==='math'||tag==='svg'){
      const description=normalized(attr(n,'alt')||attr(n,'aria-label')||attr(n,'alttext')||
        (n.childNodes||[]).filter(c=>/^(title|desc)$/.test(c.tagName)).flatMap(c=>c.childNodes||[]).map(c=>c.value).join(' '));
      if(description)append(description);
      else if(attr(n,'alt')!==''&&!/^(?:presentation|none)$/.test(attr(n,'role')||''))unresolved.push({kind:tag,at:blocks.length});
      return;
    }
    if(tag==='input'||tag==='select'||tag==='textarea'){
      const type=(attr(n,'type')||'text').toLowerCase();
      if(tag==='input'&&/^(?:button|hidden|submit|reset|image)$/.test(type))return;
      fields.push(tag==='input'?type:tag);
      append(attr(n,'aria-label'));
      if(tag!=='select')return;
    }
    const boundary=containers.has(tag),prev=owner,prevTable=table;
    if(boundary){
      flush();owner=tag;
      if(tag==='table')table={id:++tableCount,row:0,col:0};
      if(table&&tag==='tr'){table.row++;table.col=0;}
      if(table&&(tag==='td'||tag==='th'))table.col++;
    }
    for(const child of n.childNodes||[])walk(child,depth+1);
    if(boundary){flush();owner=prev;table=prevTable;}
  }
  walk(root);flush();
  return {blocks,fields,unresolved};
}
function limitFor(value) {
  if(value==null||value===Infinity)return Infinity;
  if(!Number.isSafeInteger(Number(value))||Number(value)<1)throw RangeError('Set the preview limit to a positive integer');
  return Number(value);
}
// A caller may explicitly request a preview. Preserve the total even if
// only part of a sentence plan is queued, so it cannot be certified as full.
function structuredPlan(html,{language='en',max=340,limit,split}={}) {
  const {blocks,fields,unresolved}=sourceBlocks(html);
  const chunks=[],refs=[];
  for(const [index,block] of blocks.entries()) {
    const parts=split?split(block.text):[block.text];
    if(normalized(parts.join(' '))!==block.text)throw Error('Sentence splitting changed block '+(index+1));
    for(const [part,text] of parts.entries()){refs.push({index,part});chunks.push(text);}
  }
  const rows=[];
  for(const chunk of planReading(chunks,language,max)){
    if(!chunk.speak)continue;
    const {index}=refs[chunk.block],block=blocks[index];
    const next={...block,index,text:chunk.text.trim()};
    if(rows.at(-1)?.index===index)next.cueKind=null;
    rows.push(next);
  }
  for(const [i,b] of rows.entries()){
    if(b.table){
      b.tableStart=rows[i-1]?.table!==b.table;
      b.tableEnd=rows[i+1]?.table!==b.table;
    }
  }
  const selection=rows.slice(0,limitFor(limit));
  return {rows:selection,coverage:{planned:rows.length,selected:selection.length,
    preview:selection.length<rows.length,sourceBlocks:blocks.length,formFields:fields.length,
    unresolvedDescriptions:unresolved.length}};
}
module.exports={planReading,verifyReading,sourceBlocks,structuredPlan,limitFor};
