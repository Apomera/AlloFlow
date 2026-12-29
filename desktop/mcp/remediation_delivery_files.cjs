'use strict';
// Local delivery checks operate on a selected output folder only. No network,
// document code execution, recursive symlink traversal, or archive extraction.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {crc32}=require('./zip_writer.cjs');
const fileLimit=128*1024*1024,archiveLimit=64*1024*1024;
const safeName=name=>typeof name==='string'&&name.length>0&&name.length<=2048&&
  !/[\\:\u0000-\u001f]/.test(name)&&name.split('/').every(x=>!!x&&x!=='.'&&x!=='..');
function readSingleFile(file,max=fileLimit,prior=null) {
  const entry=prior||fs.lstatSync(file);
  if(!entry.isFile()||entry.size>max||!fs.lstatSync(file).isFile())throw Error('Unsafe local entry');
  const fd=fs.openSync(file,fs.constants.O_RDONLY|(fs.constants.O_NOFOLLOW||0));
  try{
    const same=st=>st.isFile()&&st.size===entry.size&&st.dev===entry.dev&&st.ino===entry.ino&&st.mtimeMs===entry.mtimeMs;
    if(!same(fs.fstatSync(fd)))throw Error('Entry changed during review');
    const data=Buffer.alloc(entry.size);
    for(let offset=0;offset<data.length;){
      const n=fs.readSync(fd,data,offset,data.length-offset,offset);
      if(!n)throw Error('Short read');
      offset+=n;
    }
    if(!same(fs.fstatSync(fd)))throw Error('Entry changed during review');
    return data;
  }finally{fs.closeSync(fd)}
}
function openPackage(dir,onProblem) {
  if(!dir||!fs.lstatSync(dir).isDirectory())throw Error('Choose a regular package folder');
  const root=fs.realpathSync(dir), files=new Map();
  let bytes=0,visited=0;
  const reject=(code,file)=>onProblem?.(code,file);
  function walk(base,rel,depth) {
    if(depth>36)throw Error('Package directory depth exceeds the review limit');
    for(const one of fs.readdirSync(base,{withFileTypes:true})){
      if(++visited>60000)throw Error('More than 60,000 package entries. Split the review into batches.');
      const file=rel+one.name,target=path.join(base,one.name);
      if(!safeName(file)||one.isSymbolicLink()){reject('unsafe-entry',file);continue}
      if(one.isDirectory()){
        if(/^(?:node_modules|\.git|\.cache|__pycache__|\.wrangler|_work)$/i.test(one.name)){
          reject('internal-directory',file);continue;
        }
        walk(target,file+'/',depth+1);
      }else if(one.isFile()){
        const st=fs.lstatSync(target);
        if(!st.isFile()){reject('unsafe-entry',file);continue}
        if(st.size>fileLimit){reject('oversized-input',file);continue}
        bytes+=st.size;
        if(bytes>32*1024**3)throw Error('More than 32 GiB. Split the review into batches.');
        files.set(file,st);
      }else reject('unsafe-entry',file);
    }
  }
  walk(root,'',0);
  function read(file,max=fileLimit) {
    const entry=files.get(file);
    if(!entry||entry.size>max)throw Error('Missing or oversized package entry');
    const name=path.join(root,file);
    if(fs.realpathSync(name)!==name||!fs.lstatSync(name).isFile())throw Error('Entry changed during review');
    return readSingleFile(name,max,entry);
  }
  return {files:[...files.keys()],read};
}

function readArchive(b) {
  // Bound both the number of members and the sum of all XML inflated in memory.
  let end=b.length-22;
  while(end>=Math.max(0,b.length-65557)&&
    (b.readUInt32LE(end)!==0x06054b50||end+22+b.readUInt16LE(end+20)!==b.length))end--;
  if(end<Math.max(0,b.length-65557)||b.readUInt32LE(end+4)!==0)throw Error('Unknown archive layout');
  let pos=b.readUInt32LE(end+16),bytes=0;
  const count=b.readUInt16LE(end+10), members=new Map();
  if(!count||count>6000||pos+b.readUInt32LE(end+12)>end)throw Error('Unsupported archive index');
  for(let i=0;i<count;i++){
    if(pos+46>end||b.readUInt32LE(pos)!==0x02014b50)throw Error('Bad archive directory');
    const mode=b.readUInt16LE(pos+10),size=b.readUInt32LE(pos+20),out=b.readUInt32LE(pos+24),
      len=b.readUInt16LE(pos+28),start=b.readUInt32LE(pos+42),sum=b.readUInt32LE(pos+16);
    const name=b.toString('utf8',pos+46,pos+46+len);
    if(!safeName(name.replace(/\/$/,''))||members.has(name)||b.readUInt16LE(pos+8)&1||
       (mode!==0&&mode!==8)||start+30>end||b.readUInt32LE(start)!==0x04034b50||
       b.readUInt16LE(start+8)!==mode)throw Error('Unsupported or ambiguous archive member');
    const nameEnd=start+30+b.readUInt16LE(start+26);
    const from=nameEnd+b.readUInt16LE(start+28);
    if(b.toString('utf8',start+30,nameEnd)!==name||from+size>end)throw Error('Inconsistent archive member');
    members.set(name,{start,mode,from,size,out,sum});
    pos+=46+len+b.readUInt16LE(pos+30)+b.readUInt16LE(pos+32);
  }
  function contents(name){
    const m=members.get(name);
    if(!m||m.out>32*1024*1024||(bytes+=m.out)>archiveLimit)throw Error('Missing or excessive archive content');
    const raw=b.subarray(m.from,m.from+m.size);
    const file=m.mode===8?zlib.inflateRawSync(raw,{maxOutputLength:m.out||1}):raw;
    if(file.length!==m.out||crc32(file)!==m.sum)throw Error('Invalid archived content');
    return file;
  }
  return {members,contents,text:name=>contents(name).toString('utf8')};
}
// A web reader can link back to its catalog or adjacent downloads. Those
// routes do not exist inside a standalone EPUB. Only detach known showcase
// navigation when the target is absent. Keep all chapter text, targets within
// the book, external links, media, and unrecognized references for QA.
function offlineShowcaseLinks(files){
  const name='OEBPS/content.xhtml';
  const text=files?.[name];
  if(typeof text!=='string'||!/<(?:a|link)\b/i.test(text))return 0;
  let changed=0;
  const tokens=/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<a(\s+(?:[^<>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a\s*>|<link(\s+(?:[^<>"']|"[^"]*"|'[^']*')*?)\/>/gi;
  const result=text.replace(tokens,(whole,inert,anchor,inside,icon)=>{
    const attrs=anchor||icon;
    if(!attrs||anchor&&/<a\b|<!\[CDATA\[/i.test(inside))return whole;
    const attr=/\s+([:\w.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    const parts=[...attrs.matchAll(attr)];
    if(attrs.replace(attr,'').trim())return whole;
    const keys=parts.filter(p=>p[1]==='href');
    if(keys.length!==1)return whole;
    const href=(keys[0][2]??keys[0][3]).trim();
    if(!href||/^(?:[a-z][\w+.-]*:|\/|#|\?)/i.test(href))return whole;
    let target;
    try{target=decodeURIComponent(href.split(/[?#]/)[0]).replace(/&amp;/g,'&')}catch{return whole}
    if(Object.hasOwn(files,path.posix.join('OEBPS',target)))return whole;
    if(icon){
      // A generated web favicon is optional and cannot live two directories
      // above the root of a standalone book. Leave packaged resources alone.
      if(!/^(?:\.\.\/){2}favicon\.(?:svg|ico)$/i.test(target)||
         parts.some(p=>!['rel','type','href','sizes'].includes(p[1]))||
         parts.filter(p=>p[1]==='rel').length!==1||
         !parts.some(p=>p[1]==='rel'&&/^icon$/i.test(p[2]??p[3])))return whole;
      changed++;
      return '';
    }
    // Also recognize the alternate form and large-print actions. Do not
    // detach arbitrary links to web documents outside the generated site.
    const action=/^(?:03b_FILLABLE_WEB_FORM\.html|02b_LARGE_PRINT_\d{1,2}PT_PDF_UA[12]\.pdf)$/i.test(target)||
      /^(?:\.\.\/){2}forms\/[\w.-]+_form\.html$/i.test(target);
    const file=path.posix.basename(target);
    if(!action&&!/^(?:(?:index|00_START_HERE|accessible_[a-z-]+|readalong_[a-z-]+|[0-9]+_[^/]+)\.html|[0-9]+_[^/]+\.pdf|[^/]+\.(?:epub|brf))$/i.test(file))return whole;
    if(!inside.trim()||/\b(?:onclick|onkeydown|epub:type)\s*=/i.test(attrs))return whole;
    const keep=parts.filter(p=>!['href','target','rel','type','hreflang','download','ping','referrerpolicy','role','tabindex'].includes(p[1]));
    changed++;
    const neutral=keep.filter(p=>p[1]!=='class'||!action||!(/^(?:form-btn|pill accent)$/.test(p[2]??p[3])));
    return '<span'+neutral.map(p=>p[0]).join('')+'>'+inside+'</span>';
  });
  if(changed)files[name]=result;
  return changed;
}
function inspectOfficeOrBook(data,ext,flag,observe) {
  const {members,text,contents}=readArchive(data);
  if(ext==='docx'||ext==='pptx'||ext==='odt'){
    const names=ext==='docx'?['word/document.xml']:ext==='odt'?['content.xml']:
      [...members.keys()].filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n));
    if(!names.length)throw Error('No slide parts');
    for(const p of names){
      const xml=text(p);
      if(observe)observe(xml,'xml');
      if(/<(?:w:(?:ins|del|moveFrom|moveTo)|text:tracked-changes)\b/.test(xml))flag('tracked-edits','review');
    }
    if(observe)for(const part of members.keys()){
      if(/^(?:word\/(?:footer\d+|header\d+|endnotes|footnotes|comments)|ppt\/notesSlides\/notesSlide\d+)\.xml$|\.rels$/i.test(part))observe(text(part),'xml');
    }
    return;
  }
  if(ext==='epub')inspectBook({members,text,contents},data,flag,observe);
}
// Parse the XML actually packaged with the book. Saxes neither fetches DTDs
// nor resolves external entities. Do not return parser errors, URLs or IDs.
// Validate cross-chapter destinations only after all IDs have been indexed.
function inspectBook({members,contents,text},data,flag,observe) {
  const {SaxesParser}=require(require.resolve('saxes',{paths:[path.join(__dirname,'runtime'),__dirname]}));
  const mime=members.get('mimetype');
  if(!mime||mime.start!==0||mime.mode||data.readUInt16LE(28)||text('mimetype')!=='application/epub+zip')flag('epub-mimetype');
  const paths=new Set(),chapters=new Set(),ids=new Map(),references=[];
  const rootFile='META-INF/container.xml';
  const signals=new Set();
  let inspected=0;
  const warn=(code,severity)=>{if(!signals.has(code)){signals.add(code);flag(code,severity)}};
  function parse(file,kind,onTag){
    const raw=contents(file);
    const encoding=raw[0]===0xff&&raw[1]===0xfe?'utf-16le':raw[0]===0xfe&&raw[1]===0xff?'utf-16be':'utf-8';
    let xml;
    try{xml=new TextDecoder(encoding,{fatal:true}).decode(raw)}catch{
      warn('epub-xml');
      xml=raw.toString('utf8');
    }
    if(observe)observe(xml,kind);
    if(kind==='xhtml'){
      if(/["']\s+i\]/.test(xml.split('</head>',1)[0]))warn('epub-selector','review');
      if(/<th\b[^>]*\babbr\s*=/i.test(xml))warn('epub-table-header','review');
      if(/<img\b[^>]+\s(?:\S*[$?]|[^\s=]*\d[,.\d]*)=""/i.test(xml))warn('epub-image-attributes','review');
      if(/<a\b[^>]*href=["']https?:\/\/[^/"']*@[^/"']*@/i.test(xml))warn('epub-recipient');
    }
    const parser=new SaxesParser({xmlns:true}),here=new Set();
    ids.set(file,here);
    let depth=0;
    parser.on('opentag',node=>{
      if(++depth>1024||++inspected>750000)throw Error('Book structure limit');
      const a=key=>node.attributes[key]?.value??'';
      const id=a('id')||a('xml:id');
      if(id){
        if(here.has(id))warn('epub-duplicate-id');
        here.add(id);
      }
      onTag(node.local,a,node,depth);
    });
    parser.on('closetag',()=>{depth--});
    try{parser.write(xml).close()}catch{warn('epub-xml')}
  }
  if(members.has(rootFile)){
    parse(rootFile,'xml',(tag,a)=>{
      if(tag==='rootfile'&&a('full-path'))paths.add(a('full-path'));
    });
  }
  if(!paths.size)warn('epub-package');
  function target(file,value){
    const ref=value.trim();
    if(!ref){warn('epub-empty-link','review');return}
    if(/^(?:[a-z][\w+.-]*:|\/\/)/i.test(ref))return;
    let name,fragment;
    try{
      const [before,...parts]=ref.split('#');
      const part=decodeURIComponent(before.split('?')[0]);
      fragment=decodeURIComponent(parts.join('#'));
      name=part?(part.startsWith('/')?part.slice(1):path.posix.join(path.posix.dirname(file),part)):file;
    }catch{warn('epub-invalid-reference');return}
    if(!safeName(name)||!members.has(name)){warn('epub-missing-member');return}
    if(fragment&&(chapters.has(name)||/\.(?:x?html?|xht)$/i.test(name))&&!/^epubcfi\(/.test(fragment)){
      references.push([name,fragment,'epub-missing-fragment']);
    }
    return name;
  }
  for(const file of paths){
    if(!members.has(file)||!safeName(file)||file===rootFile){warn('epub-package');continue}
    const manifest=new Set(),order=[];
    let root=false,nav=false,version=0;
    parse(file,'xml',(tag,a,node,depth)=>{
      if(depth===1){
        root=tag==='package'&&node.uri==='http://www.idpf.org/2007/opf';
        version=Number.parseInt(a('version'),10);
      }
      if(tag==='item'){
        if(!a('href')||!a('id'))warn('epub-package');
        else{
          manifest.add(a('id'));
          const leaf=target(file,a('href'));
          if(leaf&&a('media-type')==='application/xhtml+xml')chapters.add(leaf);
        }
        if(a('properties').trim().split(/\s+/).includes('nav'))nav=true;
      }
      if(tag==='itemref')order.push(a('idref'));
    });
    if(!root)warn('epub-package');
    if(!order.length||order.some(id=>!manifest.has(id)))warn('epub-spine');
    if(version>=3&&!nav)warn('epub-navigation');
  }
  for(const file of members.keys()){
    const chapter=chapters.has(file)||/\.(?:x?html?|xht)$/i.test(file);
    if(paths.has(file)||file===rootFile||!chapter&&!/\.(?:ncx|smil|svg|opf|xml)$/i.test(file))continue;
    const hasLinks=chapter||/\.(?:ncx|smil|svg)$/i.test(file);
    let body=false;
    parse(file,chapter?'xhtml':'xml',(tag,a,node,depth)=>{
      if(chapter){
        if(depth===1){
          if(tag!=='html'||node.uri!=='http://www.w3.org/1999/xhtml')warn('epub-content');
          if(!(a('xml:lang')||a('lang')).trim())warn('epub-language','review');
        }
        if(tag==='body')body=true;
        if(body&&tag==='style'&&node.uri==='http://www.w3.org/1999/xhtml')warn('epub-content');
        if(tag==='img'&&!node.attributes.alt)warn('epub-image-alt','review');
        const keys=['aria-labelledby','aria-describedby','headers'];
        if(tag==='label'||tag==='output')keys.push('for');
        for(const key of keys)if(a(key).trim()){
          for(const id of a(key).trim().split(/\s+/)){
            if(++inspected>750000)throw Error('Reference limit');
            references.push([file,id,'epub-missing-label']);
          }
        }
      }
      if(hasLinks)for(const attr of ['href','src','xlink:href','poster']){
        if(node.attributes[attr])target(file,a(attr));
      }
    });
    if(chapter&&!body)warn('epub-content');
  }
  for(const [name,key,code]of references)if(!ids.get(name)?.has(key))warn(code);
}

// MPEG Layer III frame time. Never infer that a correctly timed clip says
// the intended words. Listening and native-language review remain separate.
function mp3Seconds(data) {
  const bitrates=[[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160],[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]];
  let i=0,seconds=0,frames=0,skipped=0;
  while(i+4<=data.length){
    if(data[i]===73&&data[i+1]===68&&data[i+2]===51&&i+10<=data.length){
      const n=((data[i+6]&127)<<21)+((data[i+7]&127)<<14)+((data[i+8]&127)<<7)+(data[i+9]&127);
      i+=10+n;continue;
    }
    if(data.length-i===128&&data.toString('ascii',i,i+3)==='TAG')break;
    const h=data.readUInt32BE(i),version=h>>>19&3,full=version===3,layer=h>>>17&3,
      rate=[44100,48000,32000][h>>>10&3]/(full?1:version===2?2:4),kb=bitrates[+full][h>>>12&15];
    if(h>>>21!==2047||version===1||layer!==1||!kb||!rate){if(++skipped>2048)return null;i++;continue}
    const len=Math.floor((full?144000:72000)*kb/rate)+(h>>>9&1);
    if(i+len>data.length)return null;
    seconds+=(full?1152:576)/rate;frames++;i+=len;
  }
  return frames>1&&i<=data.length?seconds:null;
}
module.exports={readSingleFile,openPackage,readArchive,safeName,inspectOfficeOrBook,mp3Seconds,offlineShowcaseLinks};
