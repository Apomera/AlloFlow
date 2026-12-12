// Teacher-side export. The extracted menu has no scripts, network requests
// or record of the language chosen. Math uses one worksheet per class.
// Word Sounds keeps the complete student file for each requested recording.
(()=>{
  const el=id=>document.getElementById(id);
  const names={...window.labLibraryText.packs,
    en:{name:'English',nativeName:'English'}};
  const codes=['en',...window.labLibraryText.codes];
  const add=(box,tag,text,style)=>{
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    if(style)node.className=style;
    box.append(node);return node;
  };
  function local(box,code,tag,text,style){
    const node=add(box,tag,'',style);
    node.lang=code;node.dir=names[code].dir||'ltr';
    for(const part of text.split(/(My-math|Save my work)/)){
      if(part==='My-math'||part==='Save my work'){
        const name=add(node,'bdi',part);name.lang='en';name.dir='ltr';
      }else node.append(part);
    }
    return node;
  }
  const style=[
    '*{box-sizing:border-box}body{margin:0;background:#f8faf7;color:#123b42;font:1.18rem/1.5 system-ui,sans-serif;overflow-wrap:anywhere}',
    'header,main{width:min(94%,50rem);margin:auto}header{padding:1.15em 0;display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid #a9c7c3}',
    'header b{color:var(--sea);flex:none}main{margin-bottom:3rem}h1,h2{font:700 1.85em/1.12 Georgia,serif;margin:.65em 0 .4em;letter-spacing:-.025em}h2{font-size:1.5em}',
    'a{color:var(--sea);font-weight:700;text-underline-offset:4px}a:focus-visible,input:focus-visible{outline:4px solid #b95008;outline-offset:4px}',
    'nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10.6rem),1fr));gap:.7rem;margin-top:1.2em}',
    'nav a{padding:.7em .9em;display:flex;flex-direction:column;justify-content:center;min-height:5em;border-radius:12px;border:1px solid #a8c2be;text-decoration:none;background:white}',
    'nav a:hover,.file:hover{background:var(--sky)}nav bdi{font-size:1.12em}nav small{display:block;color:#436062;font-weight:500;font-size:.9em}',
    'section{display:none;scroll-margin-top:.6em}section:target{display:block}main:has(section:target) #languages{display:none}',
    '.back{display:inline-block;padding:.55em 0}input{float:left;width:1.35rem;height:1.35rem;margin:.3em .7em 0 0;accent-color:var(--sea)}',
    'label{display:flex;flex-wrap:wrap;gap:.12em .8em;cursor:pointer;font-weight:600;line-height:1.5;margin:0 0 .6em 1.8em}label bdi{color:var(--sea)}',
    'article{margin-top:.5em}.size:checked~article{font-size:1.5rem}.language:not(:checked)~article .translation{display:none}',
    '.translation{display:block;color:var(--sea);font-size:1.12em;line-height:1.55;margin-top:.2em}.translation[dir=rtl]{text-align:right}',
    'article>strong{font-size:1.35em}article bdi[lang=en]{font-weight:700;display:inline-block;width:max-content;max-width:100%;overflow-wrap:anywhere}p{margin:.65em 0}',
    '.file{display:block;background:white;border:1px solid #a8c2be;padding:.7em 1em;border-radius:12px;margin-top:.85em;break-inside:avoid}',
    'article>.file:first-of-type{background:var(--sea);color:white}article>.file:first-of-type .translation{color:white}.file small{display:none}',
    'footer{color:#455d60;font-size:1rem;margin-top:1.5em}section:focus{outline:none}',
    '@media(max-width:520px){nav{grid-template-columns:repeat(2,minmax(0,1fr))}nav a{padding:.45em}h1,h2{font-size:1.45em}}',
    '@page{margin:15mm}@media print{label,input,.back{display:none}header,main{width:100%}body,article,.size:checked~article{font-size:13pt;background:white}.file{padding:.4em .65em}.file small{display:block;font-weight:400}.file,.file .translation{color:#123b42!important;background:white!important}}'
  ].join('');
  function guide(lesson,files,choices){
    const sounds=!!lesson.directions;
    const root=document.createElement('div'),bar=add(root,'header'),main=add(root,'main');
    add(bar,'strong',el('product-name').textContent);add(bar,'b',lesson.label);
    const start=add(main,'div');start.id='languages';start.tabIndex=-1;
    add(start,'h1',lesson.title);
    add(start,'p',sounds?'Choose a language to hear the directions. Practice words are in English.':
      'Choose your language for directions. The lesson and worksheet are in English.');
    const nav=add(start,'nav');nav.setAttribute('aria-label','Choose a language');
    const english=!sounds&&window.labMathText.labels('en');
    for(const [index,code] of choices.entries()){
      const other=code!=='en',name=names[code],words=!sounds&&window.labMathText.labels(code);
      const link=add(nav,'a');link.href='#lesson-'+code;
      local(link,code,'bdi',name.nativeName);
      if(other&&name.name!==name.nativeName)add(link,'small',name.name);
      const screen=add(main,'section');screen.id='lesson-'+code;screen.tabIndex=-1;
      const back=add(screen,'a','← Languages','back');back.href='#languages';
      const heading=add(screen,'h1',lesson.label+' · '+lesson.title);
      heading.id='title-'+code;screen.setAttribute('aria-labelledby',heading.id);
      function toggle(id,title,copy,checked=false){
        const input=add(screen,'input','',id);input.type='checkbox';input.id=id+'-'+code;
        input.defaultChecked=checked;
        const label=add(screen,'label',title);label.htmlFor=input.id;
        if(copy)local(label,code,'bdi',copy);
      }
      toggle('size','Larger text',other&&name.strings.tools_larger);
      if(other)toggle('language','Show translations',window.labLibraryText.controls[code][3],true);
      const body=add(screen,'article');
      if(sounds){
        const file=files[index];
        if(other)local(body,code,'strong',file.translatedTitle,'translation');
        const button=add(body,'a','Start Word Sounds','file');
        button.setAttribute('href','./'+file.name);button.target='_blank';button.rel='noopener';
        if(other)local(button,code,'bdi',window.labLibraryText.controls[code][0],'translation');
        add(button,'small',file.name);
        for(const i of [1,2]){
          const line=local(body,'en','p',lesson.directions.en[i]);
          if(other)local(line,code,'span',lesson.directions[code][i],'translation');
        }
        add(body,'footer','Draft recordings · Practice words are in English. Nothing is sent automatically.');
        continue;
      }
      if(other)local(body,code,'strong',window.labMathText.title(lesson,code),'translation');
      for(const [i,key] of ['learn','work','print'].entries()){
        const a=add(body,'a',(i<2?(i+1)+' · ':'')+english[key],'file');
        a.setAttribute('href','./'+files[i].name);a.target='_blank';a.rel='noopener';
        if(other)local(a,code,'bdi',words[key],'translation');
        add(a,'small',files[i].name);
        const note=['practice','save'][i];
        if(note){
          const line=local(body,'en','p',english[note]);
          if(other)local(line,code,'span',words[note],'translation');
        }
      }
      add(body,'footer',(other?'Draft translation · ':'')+'The lesson and worksheet are in English. Nothing is sent automatically.');
    }
    const palette=getComputedStyle(document.documentElement);
    const colors=['--sea','--sky'].map(key=>{
      const value=palette.getPropertyValue(key).trim();
      if(!/^#[0-9a-f]{6}$/i.test(value))throw Error('Unknown palette');
      return key+':'+value;
    });
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">'+
      '<title>'+(sounds?'Word Sounds':'Math lessons · '+lesson.label)+'</title><style>:root{'+colors.join(';')+'}'+style+'</style></head><body>'+
      root.innerHTML+'</body></html>';
  }
  function soundChoices(box,update){
    const details=add(box,'details');
    add(details,'summary','Choose fewer languages for a smaller file');
    const controls=add(details,'div','','launch');
    const all=add(controls,'button','Select all','helpLink'),clear=add(controls,'button','Clear','helpLink');
    const list=add(details,'div','','soundLanguages');
    const inputs=codes.map(code=>{
      const label=add(list,'label'),input=add(label,'input');
      input.type='checkbox';input.checked=true;input.value=code;
      const text=add(label,'span');
      local(text,code,'bdi',names[code].nativeName);
      if(names[code].nativeName!==names[code].name)add(text,'small',names[code].name);
      return input;
    });
    function select(on){for(const input of inputs)input.checked=on;update()}
    all.onclick=()=>select(true);clear.onclick=()=>select(false);
    list.onchange=update;
    return {details,read:()=>inputs.filter(i=>i.checked).map(i=>i.value)};
  }
  function downloadClass(lesson,original){
    const sounds=!!lesson.directions,prefix=sounds?'sound':'lesson';
    const panel=el('homeGuide'),box=document.createElement('div');
    box.id=prefix+'ClassKit';box.className='classKit';
    const button=add(box,'button','','outline');
    button.id=prefix+'ClassDownload';
    const status=add(box,'p');
    status.setAttribute('role','status');
    const options=sounds?soundChoices(box,update):null;
    const choices=()=>options?options.read():codes;
    function update(){
      const count=choices().length;
      button.disabled=!count;
      button.textContent=count===codes.length?'Download all '+count+' languages ↓':
        count?'Download '+count+(count===1?' language':' languages')+' ↓':'Download class ZIP ↓';
      status.textContent=!count?'Choose at least one language.':
        'One ZIP for the class. Families choose their language in Start-here.html. '+
        (sounds?'About '+Math.ceil(count*3.2)+' MB including recorded directions.':'The student files are the same in every language.');
    }
    update();
    el('guideStatus').after(box);
    panel.addEventListener('close',()=>box.remove(),{once:true});
    button.onclick=async()=>{
      const selection=choices();
      if(!selection.length)return;
      button.disabled=true;
      if(options)options.details.inert=true;
      try{
        const files=sounds?selection.map(code=>lesson.forLanguage(code)):original;
        for(const [i,file] of files.entries()){
          const code=selection[i];
          const valid=sounds?file.name==='word_sounds'+(code==='en'?'':'_'+code)+'.html':
            /^M\d\d-(?:learn|work|print)\.html$/.test(file.name);
          if(!valid)throw Error('Unknown class file');
        }
        const zip=window.AlloPacketZip.create();
        zip.add('Start-here.html',guide(lesson,files,selection));
        for(const [i,file] of files.entries()){
          status.textContent='Preparing file '+(i+1)+' of '+files.length+'. Close to cancel.';
          const bytes=await file.getBytes();
          if(!panel.open||!box.isConnected)return;
          zip.add(file.name,bytes);
        }
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob(zip.finish(),{type:'application/zip'}));
        a.download=(sounds?'Word-Sounds':'Math-'+lesson.label)+
          (selection.length===codes.length?'-all-languages.zip':'-class.zip');
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
        status.textContent='Look for '+a.download+'. Extract the whole folder and open Start-here.html to choose a language.';
      }catch{
        status.textContent='Could not prepare this ZIP. Check that the full school library is available and try again.';
      }finally{
        button.disabled=false;
        if(options)options.details.inert=false;
      }
    };
  }
  window.labClassDirections=downloadClass;
  window.labWordSoundsClass=(forLanguage,directions)=>downloadClass({
    label:'Word Sounds',title:forLanguage('en').title,forLanguage,directions
  });
})();
