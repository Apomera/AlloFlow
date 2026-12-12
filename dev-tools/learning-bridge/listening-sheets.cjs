// Optional staff handoff. Build independent, offline listening sheets from the
// exact banks in a finished Lab. Never change a recording or its review flag.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {MANIFEST,checkOut}=require('../build_packets_site.cjs');
const languages=require('../../packets_station_bilingual.js').listWordSoundsLanguages();
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function readPrompts(){
  // Read literal rows as data, without running the generator or a downloaded script.
  const source=fs.readFileSync(path.resolve(__dirname,'../more_languages_directions_canvas.jsx'),'utf8');
  const raw=source.match(/const prompts = \[([\s\S]*?)\r?\n\s*\];/);
  assert(raw,'Review the updated recorder table');
  const entries=raw[1].split(/\r?\n/).map(l=>l.trim()).filter(l=>l.startsWith('[')).map(l=>JSON.parse(l.replace(/,$/,'')));
  assert.equal(entries.length,48);
  assert.equal(new Set(entries.map(s=>s[0])).size,48);
  return entries;
}
function reviewBrowser(){
  const el=id=>document.getElementById(id);
  const rows=[...document.querySelectorAll('article')];
  const memo=row=>row.querySelector('textarea').value.trim();
  const value=row=>row.querySelector('select').value;
  const current=()=>el('filter').value;
  function update(){
    const checked=rows.filter(r=>value(r)==='clear').length;
    const flagged=rows.filter(r=>value(r)==='change'||value(r)==='unsure').length;
    el('count').textContent=checked+' clear · '+flagged+' to revisit · '+(rows.length-checked-flagged)+' unchecked';
    let shown=0;
    for(const row of rows){
      const status=value(row);
      const keep=current()==='all'||(current()==='pending'?!status:status==='change'||status==='unsure');
      row.hidden=!keep;
      if(!keep)row.querySelector('audio').pause();
      else shown++;
    }
    el('empty').hidden=shown>0;
    el('notice').textContent='';
  }
  const players=rows.map(r=>r.querySelector('audio'));
  players.forEach(player=>player.addEventListener('play',()=>{
    for(const other of players)if(other!==player)other.pause();
    player.playbackRate=Number(el('speed').value);
  }));
  el('speed').onchange=()=>players.forEach(player=>{
    player.playbackRate=player.defaultPlaybackRate=Number(el('speed').value);
  });
  el('filter').onchange=update;
  for(const row of rows){
    const select=row.querySelector('select'),input=row.querySelector('textarea');
    select.onchange=()=>{
      // Keep a newly marked row in view until the reviewer is done adding notes.
      const filter=current();
      if(filter==='pending'&&value(row)||filter==='flagged'&&!['change','unsure'].includes(value(row))){
        el('filter').value='all';
        update();
        select.scrollIntoView({block:'nearest'});
      }else update();
    };
    input.oninput=()=>{el('notice').textContent=''};
  }
  el('save').onclick=()=>{
    const lines=[document.title,'Recording bank SHA-256 '+document.body.dataset.bank,el('count').textContent,''];
    for(const r of rows){
      const select=r.querySelector('select');
      lines.push(r.dataset.number+' · '+r.dataset.cue+' · '+select.selectedOptions[0].text,
        'English  '+r.querySelector('.source').textContent,'Draft  '+r.querySelector('.draft').textContent);
      if(memo(r))lines.push('Note  '+memo(r));
      lines.push('');
    }
    const link=document.createElement('a');
    link.download='Word-Sounds-'+document.body.dataset.language+'-notes.txt';
    link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    el('notice').textContent='Look for '+link.download+' in Downloads. Your original recordings are unchanged.';
  };
  update();
}
const styles=[
  '*{box-sizing:border-box}body{margin:0;color:#133943;background:#f4f8f7;font:1.12rem/1.5 system-ui,sans-serif;overflow-wrap:anywhere}',
  'main,header{width:min(94%,59rem);margin:auto}header{padding:1.6em 0 1.1em;border-bottom:1px solid #a1bdb8}',
  'small,.eyebrow{font-size:1rem;font-weight:650;color:#395956}.eyebrow{letter-spacing:.06em}h1{font:700 clamp(2rem,5vw,3.3rem)/1.1 Georgia,serif;margin:.35em 0}',
  'p{margin:.45em 0}h2{font-size:1.15em;margin:0 0 .5em}bdi,.draft{color:#075a56}.draft{font-size:1.42rem;line-height:1.65;font-weight:650}',
  'nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:12px;padding:1em 0 3em}',
  'nav a,article{background:white;border:1px solid #b1cbc7;border-radius:14px;padding:1em}nav a{color:#123f40;text-decoration:none;font-weight:650}nav a:hover{background:#e0f4ee}',
  'nav bdi{display:block;font-size:1.33rem}nav small{display:block;font-weight:400}a{color:#075a56}',
  'article{margin:0 0 1em;break-inside:avoid}article:target{border-color:#075a56}article [dir=rtl]{text-align:right}',
  '.bar,.review{display:flex;flex-wrap:wrap;gap:.6em 1em;align-items:end}.bar{margin-top:1em}.review{align-items:start;margin-top:.55em}',
  '.review label:last-child{flex:1 0 min(15em,100%)}label{max-width:100%;display:block;font-weight:600}select,textarea,button{display:block;max-width:100%;min-height:46px;padding:.48em;border-radius:9px;font:inherit;border:1px solid #537976;background:#fff;color:#133943}',
  'button{border:0;padding:.6em 1em;background:#075a56;color:white;font-weight:700;cursor:pointer}textarea{width:100%;font-weight:400}audio{display:block;width:min(100%,32rem);margin:.7em 0}a:focus-visible,:focus-visible{outline:4px solid #ad4800;outline-offset:3px}',
  '#count{font-weight:700;margin-top:1em}#notice{color:#075a56}#bottom{display:block;margin:1em 0 4em}#list{margin-top:1.2em}article small{display:block}',
  '@media(max-width:540px){.bar>*{flex:1 1 11rem}.bar select,article select{width:100%}.review label{width:100%}article{padding:.8em}}',
  '@media print{body{background:white;font-size:12pt}.bar,a,audio,.review{display:none}article{padding:.6em}.draft{font-size:15pt}}'
].join('');
function page(title,body,attrs='',script=''){
  const scriptRule=script?"script-src 'sha256-"+crypto.createHash('sha256').update(script).digest('base64')+"'":'';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; media-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; '+scriptRule+'">'+
    '<title>'+escape(title)+'</title><style>'+styles+'</style></head><body '+attrs+'>'+body+(script?'<script>'+script+'</script>':'')+'</body></html>';
}
function build(root,destination){
  root=path.resolve(root);
  const out=checkOut(destination);
  assert(!fs.existsSync(out),'Choose a new review folder');
  assert(!out.toLowerCase().startsWith(root.toLowerCase()+path.sep),'Keep review sheets outside the site');
  const manifest=JSON.parse(fs.readFileSync(path.join(root,MANIFEST)));
  const read=file=>{
    const row=manifest.entries.find(e=>e.path===file);
    assert(row,file);
    const data=fs.readFileSync(path.join(root,file));
    const hash=crypto.createHash('sha256').update(data).digest('hex');
    assert.equal(hash,row.sha256,'Check '+file);
    return {hash,text:data.toString('utf8')};
  };
  const banks=new Map([...read('packets-make.js').text.matchAll(/lang: '([a-z]+)', name: '([^']+)', url: '(audio_bank_directions_[a-z_]+\.json)'/g)]
    .map(([,code,name,file])=>[code,{name,file}]));
  assert.equal(languages.length,banks.size);
  const prompts=readPrompts(),sheets=new Map();
  const links=[];
  for(const {code,nativeName,dir} of languages){
    assert(/^[a-z]{2}$/.test(code)&&banks.has(code));
    const {file,name}=banks.get(code),{hash,text}=read(file);
    const bank=JSON.parse(text);
    const local='<bdi lang="'+code+'" dir="'+(dir==='rtl'?'rtl':'ltr')+'">'+escape(nativeName)+'</bdi>';
    const rows=prompts.map(([id,group,activity,category,english,hint,note,joins],i)=>{
      const [part,raw]=id.split(':');
      const key=part==='teach'?raw.replace(/_([a-z])/g,(_,s)=>s.toUpperCase()):raw;
      const clip=bank[part]?.[key],line=bank.texts[part]?.[key],n=String(i+1).padStart(2,'0');
      assert(typeof line==='string'&&line.trim()&&/^data:audio\/mpeg;base64,[\w+/=]+$/.test(clip||''),code+' '+id);
      const context=joins?'This leads into an English word, sound or letter. Check the transition.':note;
      return '<article data-number="'+n+'" data-cue="'+escape(id)+'" id="clip-'+n+'"><h2>'+n+' · '+escape(activity)+'</h2>'+
        '<p class="source">'+escape(english)+'</p><p class="draft" lang="'+code+'" dir="'+(dir==='rtl'?'rtl':'ltr')+'">'+escape(line)+'</p>'+
        (context?'<small>'+escape(context)+'</small>':'')+
        '<audio controls preload="none" aria-label="Play direction '+n+'" src="'+clip+'"></audio>'+
        '<div class="review"><label>Recording '+n+'<select autocomplete="off"><option value="">Unchecked</option><option value="clear">Sounds clear</option>'+
        '<option value="change">Needs a change</option><option value="unsure">Not sure</option></select></label>'+
        '<label>Notes for '+n+'<textarea rows="2" dir="auto" maxlength="800" autocomplete="off"></textarea></label></div></article>';
    });
    const filename='Word-Sounds-'+code+'.html';
    links.push('<a href="'+filename+'">'+local+escape(name)+'<small>48 recordings · '+Math.ceil(Buffer.byteLength(text)/1e5)/10+' MB</small></a>');
    const body='<header id="top"><div class="eyebrow">WORD SOUNDS · LISTENING REVIEW</div><h1>'+escape(name)+' · '+local+'</h1>'+
      '<p>Listen to the 48 draft directions. Does each recording match the text? Would a child understand it? Note any pronunciation or wording you would change.</p>'+
      '<p>Some prompts end just before a sound or word. The practice words stay in English.</p></header>'+
      '<main><div class="bar"><label>Show<select id="filter"><option value="all">All recordings</option><option value="pending">Unchecked</option><option value="flagged">To revisit</option></select></label>'+
      '<label>Speed<select id="speed"><option value="1">Normal</option><option value=".8">Slower</option></select></label><button id="save">Download notes</button></div>'+
      '<p id="count" role="status"></p><p>Download notes before closing. They stay on this device. No review is submitted automatically.</p>'+
      '<p id="notice" role="status"></p><p id="empty" hidden>Nothing in this view. Choose All recordings to see the full list.</p><div id="list">'+rows.join('')+'</div>'+
      '<a id="bottom" href="#top">Back to the review controls ↑</a></main>';
    sheets.set(filename,page('Word Sounds · '+name+' · Listening review',body,'data-language="'+code+'" data-bank="'+hash+'"',
      '('+reviewBrowser.toString().replace(/\r\n/g,'\n')+')();'));
  }
  const intro='<header><div class="eyebrow">WORD SOUNDS · STAFF MATERIALS</div><h1>Review recorded directions</h1>'+
    '<p>Each file has 48 draft recordings, the English prompts and the translated text. Open one below or give a fluent speaker just the HTML file for their language.</p>'+
    '<p>Each file works offline. Ask the reviewer to download their notes and return the text file. These notes leave the original recordings and review status unchanged.</p></header>'+
    '<main><nav aria-label="Language review files">'+links.join('')+'</nav></main>';
  sheets.set('index.html',page('Word Sounds · Review recorded directions',intro));
  fs.mkdirSync(out);
  for(const [name,html] of sheets)fs.writeFileSync(path.join(out,name),html,{flag:'wx'});
  console.log('Listening review',banks.size,'languages,',prompts.length*banks.size,'recordings');
}
if(require.main===module)build(process.argv[2],process.argv[3]);
