// Only public lesson titles, opening examples and student URLs live here.
(()=>{
  const el=id=>document.getElementById(id),lessons=window.labMathLessons;
  const chooser=el('mathPick'),panel=el('mathLessons'),jump=el('mathJump');
  const byId=new Map(lessons.map(lesson=>[lesson.id,lesson]));
  const words=window.labMathText;
  const find=id=>byId.get(id)||lessons.find(s=>s.label===id);
  const direction=code=>window.labLibraryText.packs[code]?.dir||'ltr';
  const live=()=>document.body.dataset.view!=='educators';
  let language='en',current=byId.get('bridge'),chosen=false,featured;
  function urls(d){
    const base='math-studio/Students/'+d.id+'-',sheet='math-lessons/Students/'+d.label;
    return {learn:base+'learn.html',pairs:base+'pairs.html',stories:base+'stories.html',
      work:sheet+'.html',print:sheet+'-print.html'};
  }
  function label(node,value,code){
    node.hidden=!value;node.replaceChildren();
    if(!value)return;
    node.lang=code;node.dir=direction(code);
    for(const chunk of value.split(/(Save my work|My-math)/)){
      if(chunk==='Save my work'||chunk==='My-math'){
        const text=document.createElement('bdi');
        text.dir='ltr';text.lang='en';text.textContent=chunk;
        node.append(text);
      }else node.append(chunk);
    }
  }
  // Opening quantities only. The full lesson demonstrates how to change them.
  function picture(target,d){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 320 132');
    svg.setAttribute('role','img');
    const teal='#075a56',gold='#aa4c0b',ink='#123944',pale='#c1e4dc';
    const shape=(tag,attrs,text)=>{
      const n=document.createElementNS(ns,tag);
      for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
      if(text!==undefined)n.textContent=text;
      svg.append(n);
      return n;
    };
    const line=(x1,y1,x2,y2,stroke=ink,width=2)=>shape('line',{x1,x2,y1,y2,stroke,'stroke-width':width});
    const rect=(x,y,width,height,fill='white',stroke=ink,rx=4)=>shape('rect',
      {x,y,width,height,fill,stroke,rx,'stroke-width':1.6});
    const dot=(cx,cy,r=9,fill=teal)=>shape('circle',{cx,cy,r,fill});
    const text=(x,y,t,fill=ink,size=21)=>shape('text',
      {x,y,fill,'text-anchor':'middle','font-size':size,'font-weight':650},t);
    const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
    const frame=(n,extra)=>{
      const x=extra?19:70;
      rect(x,30,180,72);line(x,66,x+180,66);
      repeat(4,i=>line(x+36*(i+1),30,x+36*(i+1),102));
      repeat(n,i=>dot(x+18+36*(i%5),48+36*Math.floor(i/5),12));
      repeat(extra,i=>dot(235+28*(i%3),50+32*Math.floor(i/3),11,gold));
    };
    const tens=(x,y,n,ones,color)=>{
      repeat(n,i=>{
        const top=y+i*21;
        rect(x,top,150,15,color,color,1);
        repeat(9,j=>line(x+(j+1)*15,top,x+(j+1)*15,top+15,'white',1.25));
      });
      repeat(ones,i=>rect(x+168+(i%5)*19,y+Math.floor(i/5)*21,15,15,color,color,2));
    };
    const array=(rows,cols,marked=0)=>{
      const h=rows===4?32:36,y=66-rows*h/2;
      repeat(rows,i=>{
        const w=cols*34+8;
        rect(160-w/2,y+h*i+2,w,h-4,i<marked?'#ffe0b4':'white',i<marked?gold:'#73918b',9);
        repeat(cols,j=>dot(160-17*(cols-1)+j*34,y+h*(i+.5),9,i<marked?gold:teal));
      });
    };
    let alt='';
    switch(d.id){
      case 'parts':
        rect(30,40,168,52,'white',gold,12);
        repeat(7,i=>dot(50+32*i+(i>=5?28:0),66,12,i<5?gold:teal));
        alt='Seven counters. Five are enclosed in one box.';break;
      case 'ten':frame(8,0);alt='A two-by-five frame with eight filled spaces.';break;
      case 'teen':case 'back':frame(10,3);alt='One full ten frame and three loose counters.';break;
      case 'bridge':frame(8,5);alt='Eight counters in a ten frame and five outside it.';break;
      case 'trade':case 'columns':{
        const trade=d.id==='trade';
        tens(33,9,2,trade?7:3,teal);
        text(16,91,'+');
        tens(33,76,trade?0:1,trade?5:4,gold);
        line(10,110,296,110);
        alt=trade?'Two tens and seven ones. Add five ones.':'Two tens and three ones. Add one ten and four ones.';break;
      }
      case 'unbundle':
        tens(30,30,3,2,teal);
        rect(25,67,160,25,'none',gold,5).setAttribute('stroke-dasharray','5 3');
        alt='Three tens and two ones. One ten is outlined, ready to open.';break;
      case 'groups':case 'share':case 'factor':array(3,4);alt='Twelve dots arranged in three equal rows.';break;
      case 'half':array(2,6,1);alt='Twelve dots in two equal rows. One row is marked.';break;
      case 'quarters':array(4,3,1);alt='Twelve dots in four equal rows. One row is marked.';break;
      case 'fraction':array(4,4,3);alt='Sixteen dots in four equal rows. Three rows are marked.';break;
      case 'tenths':
        rect(100,6,120,120,'white',ink,0);rect(100,6,36,120,teal,teal,0);
        repeat(9,i=>{
          const v=(i+1)*12;
          line(100+v,6,100+v,126,i<3?'white':ink,1);
          line(100,6+v,136,6+v,'white',1);line(136,6+v,220,6+v,ink,1);
        });
        alt='A ten-by-ten grid with three columns shaded.';break;
      case 'story':case 'box':{
        const story=d.id==='story',split=story?180:140;
        rect(30,15,260,39,pale);text(160,42,13);
        rect(30,60,split-30,48,'white');rect(split,60,290-split,48,'white');
        text((30+split)/2,92,story?8:'?');text((290+split)/2,92,story?'?':7);
        alt=story?'A whole of 13. The starting amount is 8. The change is unknown.':
          'A whole of 13. The first part is unknown. The other part is 7.';break;
      }
      case 'line':
        line(15,71,305,71);repeat(11,i=>{
          const x=15+29*i;line(x,62,x,80);text(x,105,i,ink,18);
        });
        dot(160,71,7,gold);
        repeat(2,i=>shape('path',{d:'M'+(160+i*29)+' 60 q14.5 -48 29 0 l-7 -6 m7 6 l1 -9',fill:'none',stroke:gold,'stroke-width':3}));
        alt='Number line from zero to ten. Start at five and make two jumps to the right.';break;
    }
    svg.setAttribute('aria-label',alt);
    const question=document.createElement('div'),pause=document.createElement('p');
    question.className='mathQuestion';question.textContent=d.question.replace('__','□');
    pause.textContent=d.id==='tenths'?'How many tenths are shaded?':d.prompt;
    target.replaceChildren(question,svg,pause);
  }
  function choose(select,id,code){
    select.replaceChildren();
    for(const d of lessons){
      const option=new Option(d.label+' · '+(words.title(d,code)||d.title),d.id);
      option.lang=code;
      select.add(option);
    }
    select.value=id;
  }
  function show(d){
    current=d;chooser.value=d.id;
    const selected=el('mathFeature');
    selected.textContent=featured?' · '+featured.label+' · '+featured.title:' · '+lessons.length+' skills';
    if(featured&&language!=='en'){
      const title=document.createElement('span');
      title.className='mathT';label(title,words.title(featured,language),language);
      selected.append(title);
    }
    const back=el('mathFeaturedOpen');
    back.hidden=!featured||d===featured;
    if(featured)back.textContent='Open featured lesson '+featured.label+' →';
    el('mathName').textContent=d.label+' · '+d.title;
    label(el('mathTranslation'),words.title(d,language),language);
    picture(el('mathDrawing'),d);
    const targets={learn:'mathLearn',work:'mathWork',print:'lessonPaperLink',pairs:'mathPairs',stories:'mathStories'};
    for(const [name,url] of Object.entries(urls(d)))el(targets[name]).href=url;
  }
  function translate(code){
    language=code;
    const strings=code==='en'?null:words.labels(code);
    if(el('studentSetReminder'))label(el('studentSetReminder'),strings?.save,code);
    for(const node of panel.querySelectorAll('[data-math]'))label(node,strings?.[node.dataset.math],code);
    let caption=jump.querySelector('.mathT');
    if(!caption){caption=document.createElement('span');caption.className='mathT';jump.append(caption);}
    label(caption,strings?.lessons,code);
    choose(chooser,current.id,code);show(current);
  }
  function open(d){
    if(!live())return;
    if(d){chosen=true;show(d);}
    panel.open=true;
    panel.scrollIntoView({block:'start'});
    chooser.focus({preventScroll:true});
  }
  function role(){
    jump.hidden=panel.hidden=!live();
  }
  const keywords={
    parts:'subtract subtraction split difference',ten:'addition missing addend ten frame',teen:'teens tens ones place value',
    bridge:'addition ten frame split',back:'subtraction subtract take away difference',trade:'addition place value regroup carry',
    groups:'multiply multiplication arrays repeated addition',share:'divide division equal groups sharing',
    half:'fractions halves',tenths:'fractions percentages decimals',story:'addition subtraction word problems',
    box:'missing addend addition equations',line:'number line count addition jumps',columns:'addition place value columns',
    unbundle:'subtraction regroup borrow place value blocks',quarters:'fractions fourths',fraction:'fractions quarters',
    factor:'multiply multiplication arrays'
  };
  function search(terms,normalize,subject,grade){
    const box=el('lessonMatches');
    box.hidden=true;box.replaceChildren();
    if(!terms.length||grade||(subject&&subject!=='Math'))return 0;
    const found=lessons.filter(d=>{
      const text=normalize([d.label,'m'+Number(d.label.slice(1)),d.title,d.question,keywords[d.id],words.title(d,el('activityLocale').value)].join(' '));
      return terms.every(term=>text.includes(term));
    });
    if(!found.length||found.length===lessons.length)return 0;
    box.hidden=false;
    const heading=document.createElement('strong');
    heading.textContent='Math lessons · '+found.length;
    if(language!=='en'){
      const caption=document.createElement('span');
      caption.className='mathT';label(caption,words.labels(language).lessons,language);heading.append(caption);
    }
    box.append(heading);
    const choices=document.createElement('div');
    const add=list=>{
      for(const d of list){
        const link=document.createElement('button');
        link.className='helpLink';link.textContent=d.label+' · '+d.title+' →';
        if(language!=='en'){
          const caption=document.createElement('span');
          caption.className='mathT';label(caption,words.title(d,language),language);link.append(caption);
        }
        link.onclick=()=>live()?open(d):window.labTeachLesson(d);
        choices.append(link);
      }
    };
    add(found.slice(0,3));
    if(found.length>3){
      const more=document.createElement('button');
      more.className='outline';more.textContent='+'+(found.length-3);
      more.setAttribute('aria-label','Show '+(found.length-3)+' more math lessons');
      more.onclick=()=>{more.remove();add(found.slice(3));choices.children[3].focus()};
      choices.append(more);
    }
    box.append(choices);
    return found.length;
  }
  chooser.onchange=()=>{chosen=true;show(find(chooser.value))};
  jump.onclick=()=>open(chosen?current:featured);
  el('mathFeaturedOpen').onclick=()=>open(featured);
  el('mathHelp').onclick=()=>{
    const d=current;
    window.labHomeGuide({kind:'studio',guideOnly:true,preferred:el('activityLocale').value,
      forLanguage:code=>({mathLesson:d.label,title:d.label+' · '+d.title,translatedTitle:words.title(d,code)})});
  };
  document.addEventListener('lab:view',role);
  role();
  const useFragment=()=>{
    const fragment=location.hash.match(/^#math\/([a-z]+|M\d\d)$/i)?.[1];
    const d=fragment&&find(/^m\d/i.test(fragment)?fragment.toUpperCase():fragment.toLowerCase());
    if(d)open(d);
  };
  window.addEventListener('hashchange',useFragment);
  window.addEventListener('DOMContentLoaded',useFragment,{once:true});
  window.labLessonBrowser={translate,find,choose,picture,urls,open,search,
    feature(id,force=false){
      featured=byId.get(id);
      if(force)chosen=false;
      // A refresh must never switch an open lesson or replace a learner's choice.
      show(force||!chosen&&!panel.open?featured||byId.get('bridge'):current);
    }
  };
})();
