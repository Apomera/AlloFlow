// Portland family copies use the same offline practice player as the Maze maker.
(() => {
  const bridge = window.AlloPacketStationBilingual;
  const maze = window.AlloPacketMaze;
  const prompts = {
    en:'Read each sentence. Choose the word that fits the blank.',
    es:'Lee cada oración. Elige la palabra que completa el espacio en blanco.',
    pt:'Leia cada frase. Escolha a palavra que completa o espaço em branco.',
    fr:'Lis chaque phrase. Choisis le mot qui complète la phrase.',
    ar:'اقرأ كل جملة. اختر الكلمة المناسبة لملء الفراغ.',
    vi:'Đọc từng câu. Chọn từ thích hợp để điền vào chỗ trống.',
    zh:'读一读每个句子，选出合适的词填空。',
    so:'Akhri jumlad kasta. Dooro erayga ku habboon meesha bannaan.',
    ht:'Li chak fraz. Chwazi mo ki mache nan espas vid la.',
    sw:'Soma kila sentensi. Chagua neno linalofaa kujaza nafasi iliyo wazi.',
    fa:'هر جمله را بخوان. واژۀ مناسب را برای جای خالی انتخاب کن.',
    ln:'Tángá fraze mokomoko. Poná liloba oyo ebongi na esika ya mpamba.',
    rw:'Soma buri nteruro. Hitamo ijambo rikwiye kujya mu mwanya usigaye.',
    rn:'Soma iryungane ryose. Hitamwo ijambo ribereye mu kibanza kigaragara.',
    ps:'هره جمله ولوله. د تش ځای لپاره مناسبه کلمه غوره کړه.'
  };
  const support=$('support'), book=$('book');
  for(const code of bridge.SUPPORTED_LANGUAGES){
    const language=bridge.LANGUAGES[code];
    if(prompts[code]) support.add(new Option('English + '+language.name+' · '+language.nativeName,code));
  }
  const readingPrompts={
    en:'Read the passage. Choose the best answer for each question. Look back at the text for clues.',
    es:'Lee el texto. Elige la mejor respuesta para cada pregunta. Vuelve al texto para buscar pistas.',
    pt:'Leia o texto. Escolha a melhor resposta para cada pergunta. Volte ao texto para procurar pistas.',
    fr:'Lis le texte. Choisis la meilleure réponse à chaque question. Relis le texte pour trouver des indices.',
    ar:'اقرأ النص. اختر أفضل إجابة لكل سؤال. ارجع إلى النص للبحث عن أدلة.',
    vi:'Đọc đoạn văn. Chọn câu trả lời phù hợp nhất cho mỗi câu hỏi. Đọc lại để tìm manh mối.',
    zh:'阅读短文。为每个问题选择最佳答案。回到文中寻找线索。',
    so:'Akhri qoraalka. Su’aal kasta u dooro jawaabta ugu fiican. Dib ugu noqo qoraalka si aad tilmaamo u hesho.',
    ht:'Li tèks la. Chwazi pi bon repons pou chak kesyon. Retounen nan tèks la pou chèche endis.',
    sw:'Soma kifungu. Chagua jibu bora kwa kila swali. Rudi kwenye kifungu kutafuta vidokezo.',
    fa:'متن را بخوان. برای هر پرسش بهترین پاسخ را انتخاب کن. برای پیدا کردن سرنخ‌ها به متن برگرد.',
    ln:'Tángá lisolo. Poná eyano oyo eleki malamu mpo na motuna mokomoko. Zongá na lisolo mpo na koluka bilembo.',
    rw:'Soma umwandiko. Hitamo igisubizo gikwiye kuri buri kibazo. Subira mu mwandiko ushakemo ibimenyetso.',
    rn:'Soma igisomwa. Hitamwo inyishu ibereye ku kibazo cose. Subira mu gisomwa urondere ibimenyetso.',
    ps:'متن ولوله. د هرې پوښتنې لپاره تر ټولو ښه ځواب غوره کړه. د نښو موندلو لپاره متن بیا ولوله.'
  };
  const mathPrompts={
    en:'Study the example. Solve each problem and choose your answer. Use the hints if you need them.',
    es:'Estudia el ejemplo. Resuelve cada problema y elige tu respuesta. Usa las pistas si las necesitas.',
    pt:'Estude o exemplo. Resolva cada problema e escolha sua resposta. Use as dicas se precisar.',
    fr:'Observe l’exemple. Résous chaque problème et choisis ta réponse. Utilise les indices si besoin.',
    ar:'ادرس المثال. حل كل مسألة واختر إجابتك. استخدم التلميحات عند الحاجة.',
    vi:'Xem ví dụ. Giải từng bài toán và chọn câu trả lời. Dùng gợi ý nếu cần.',
    zh:'先看例题，再解答每道题并选择答案。需要时可以查看提示。',
    so:'Fiiri tusaalaha. Xalli su’aal kasta oo dooro jawaabtaada. Adeegso tilmaamaha haddii aad u baahan tahay.',
    ht:'Gade egzanp lan. Rezoud chak pwoblèm epi chwazi repons ou. Sèvi ak endis yo si ou bezwen yo.',
    sw:'Angalia mfano. Tatua kila swali na uchague jibu lako. Tumia vidokezo ukihitaji.',
    fa:'به مثال دقت کن. هر مسئله را حل کن و پاسخت را انتخاب کن. اگر لازم بود از راهنمایی‌ها کمک بگیر.',
    ln:'Talá ndakisa. Silisá motuna mokomoko mpe poná eyano na yo. Soki osengeli na lisalisi, salelá batoli.',
    rw:'Reba urugero. Kora buri mwitozo maze uhitemo igisubizo. Koresha inyunganizi niba uzikeneye.',
    rn:'Raba akarorero. Tora inyishu y’ikibazo cose uhejeje kugiharura. Koresha impanuro nimba uzikeneye.',
    ps:'بېلګه وګوره. هره مسئله حل کړه او خپل ځواب وټاکه. که اړتیا وي، له لارښوونو ګټه واخله.'
  };
  let selection;
  function directions(){
    return mathSkills[book.value]?mathPrompts:readingLessons[book.value]?readingPrompts:prompts;
  }
  function preview(){
    const code=support.value;
    const lesson=readingLessons[book.value] || mathSkills[book.value];
    const count=lesson?lesson.rows.length:selection[book.value][1].length;
    $('keyPrint').hidden=!lesson;
    $('mathPrint').hidden=!mathSkills[book.value];
    $('length').textContent=count+(count===1?' question':' questions')+' · Untimed practice';
    if(Number(book.value)===newsroom) $('length').textContent+=' · Print for the writing prompt';
    $('instruction').textContent=directions().en;
    $('translated').hidden=!code;
    $('translated').lang=code;
    $('translated').dir=bridge.LANGUAGES[code]?.dir || 'ltr';
    $('translated').textContent=directions()[code] || '';
    $('saved').textContent='';
  }
  book.onchange=support.onchange=preview;
  $('takeHome').onclick=$('tourShare').onclick=$('newsFile').onclick=$('readFile').onclick=$('mathFile').onclick=event=>{
    // Keep the same version if a collection check finishes while the dialog is open.
    selection=stories.slice();
    book.replaceChildren();
    const group=label=>{
      const el=document.createElement('optgroup');
      el.label=label;
      book.append(el);
      return el;
    };
    const reading=group('Reading');
    selection.forEach(([title],i)=>{if(i!==2) reading.append(new Option(title,String(i)));});
    for(const [id,lesson] of Object.entries(readingLessons)) reading.append(new Option(lesson.name,id));
    const math=group('Math');
    for(const [id,lesson] of Object.entries(mathSkills)) math.append(new Option(lesson.title,id));
    if(event.currentTarget.dataset.book) book.value=event.currentTarget.dataset.book;
    if(event.currentTarget===$('newsFile')) book.value=String(newsroom);
    preview();
    show('family');
  };
  function lessonData(){
    const index=Number(book.value);
    const code=support.value;
    const brand=$('product-name').textContent;
    const math=mathSkills[book.value];
    if(math) return {math,code,brand,title:math.title};
    const reading=readingLessons[book.value];
    if(reading) return {reading,code,brand,title:reading.name};
    const [title,rows]=selection[index];
    const items=rows.map((row,i)=>{
      const [before,after]=row[0].split('____');
      return {id:'mz-'+(i+1), word:'Blank '+(i+1),target:row[1],answer:row[1],
        blankNum:i+1,blankTotal:rows.length,contextLead:'',before,after,
        choices:orderedChoices(row,i,index),maxAttempts:2};
    });
    return {title,items,code,brand,index};
  }
  function packet({title,items,code,brand,reading,math}){
    const name=title+' · '+brand;
    const stationBilingual={...bridge,bilingualBundle(...args){
      const data=bridge.bilingualBundle(...args);
      if(data?.packs[code]) data.packs[code].strings.intro=directions()[code];
      return data;
    }};
    if(reading || math){
      const loader=window.AlloWordSoundsTakeHome;
      const builder=window.AlloPacketReadAlong;
      const sentences=math ? [
        'Worked example',math.example[0],math.example[2],'Hints for practice',
        ...math.rows.map((row,i)=>'Hint '+(i+1)+' · '+row[4])
      ] : reading.sentences;
      const questions=math ? math.rows.map((row,i)=>{
        const choices=orderedChoices(row.slice(0,4),i,2);
        return {kind:'mc',prompt:row[0],choices,answer:choices.indexOf(row[1]),evidence:[i+4],page:1};
      }) : reading.rows.map(([prompt,,choices,answer],i)=>({
        kind:'mc',prompt,choices,answer:choices.indexOf(answer),evidence:reading.evidence[i],page:1
      }));
      const made=builder.lessonFromReadAlong({
        loader,title:name,pageMode:'scroll',helpPlan:{mode:'practice'},questions,
        sentences:sentences.map((text,i)=>({
          text,para:math?i>=3:i===2,heading:math && (i===0 || i===3)?2:undefined
        }))
      });
      if(math){
        made.lesson.blocks[0].items[0].workedExample=math.extraExample;
        made.lesson.activityTitles.read_along='Math practice';
      }
      const {html}=builder.buildReadAlongPacket({made,loader,stationBilingual,homeLanguages:code?[code]:[]});
      return {html,name:title.toLowerCase().replaceAll(' ','-')+(math?'-math.html':'-reading.html')};
    }
    let hash=2166136261;
    for(const ch of JSON.stringify([name,items,code,prompts[code]])) hash=Math.imul(hash^ch.codePointAt(0),16777619);
    const revision='m'+(hash>>>0).toString(16);
    const lesson={
      schema:'alloflow-take-home-lesson/v2', player:'alloflow-word-sounds-take-home/2',
      lessonId:'portland-maze-'+revision,revision,title:name,language:'en',mode:'practice',
      blocks:[{activity:'maze_reading',items}],activityTitles:{maze_reading:'Maze Reading'},
      audio:{},images:{},feedback:{correct:[],retry:null},
      mazeMeta:{passage:items.map(it=>it.before+it.answer+it.after).join(' ')},
      homeLanguages:code?[code]:[]
    };
    return maze.buildMazePacket({lesson,stationBilingual,labels:{
      intro:prompts.en, maze_reading_directions:prompts.en, mz_warmup_badge:'Reading practice'
    }});
  }
  $('download').onclick=()=>{
    try {
      const built=packet(lessonData());
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([built.html],{type:'text/html;charset=utf-8'}));
      link.download=built.name;
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      $('saved').textContent='Download requested. Look for '+built.name+' in your downloads.';
    } catch(err) {
      console.error(err);
      $('saved').textContent='The file could not be created. Try the printable copy.';
    }
  };
  $('paper').onclick=$('keyPrint').onclick=$('guidePrint').onclick=$('ticketPrint').onclick=event=>{
    const {title,items,code,brand,index,reading,math}=lessonData();
    const key=event.currentTarget===$('keyPrint');
    const sheet=$('sheet');
    sheet.replaceChildren();
    sheet.classList.toggle('comprehension',!!(reading || math));
    function add(tag,text,parent=sheet){
      const el=document.createElement(tag);
      el.textContent=text;
      parent.append(el);
      return el;
    }
    add('strong',brand+' · '+$('organization').textContent);
    add('h1',title);
    const guide=event.currentTarget===$('guidePrint');
    if(math && (guide || event.currentTarget===$('ticketPrint'))){
      instruction.printLesson(book.value,guide,add);
      return printSheet(sheet);
    }
    if(key) add('h3',math?'Teacher key · Math':'Teacher key · '+reading.title);
    else {
      add('p',directions().en);
      if(code){const help=$('translated').cloneNode(true);help.removeAttribute('id');sheet.append(help);}
    }
    if(math){
      if(!key){
        const example=add('div','');
        add('strong','Worked example · '+math.example[0],example);
        const model=add('div','',example);
        model.className='paperModel '+book.value;
        if(book.value==='comparePlans') linearModel.comparePaper(model);
        else if(book.value==='linear') linearModel.paper(model);
        else for(const value of math.example[1]) add('b',value,model);
        add('p',math.example[2],example);
      }
      math.rows.forEach((row,i)=>{
        const block=add('section','');
        add('strong',(i+1)+'. '+row[0],block);
        if(key){
          add('p','Answer · '+row[1],block);
          add('p',row[5],block);
          add('p','Prompt · '+row[4],block);
        }else{
          const choices=add('div','',block);
          choices.className='paperChoices';
          orderedChoices(row.slice(0,4),i,2).forEach((value,n)=>add('b','ABC'[n]+'. '+value,choices));
          add('p','Hint · '+row[4],block);
          add('div','Show your work',block).className='workLine';
        }
      });
    }else if(reading){
      if(!key){
        const text=add('div','');
        for(let i=0;i<reading.sentences.length;i+=2) add('p',reading.sentences.slice(i,i+2).join(' '),text);
      }
      reading.rows.forEach(([question,,choices,answer,hint,why],i)=>{
        const block=add('section','');
        add('strong',(i+1)+'. '+question,block);
        if(key){
          add('p','Answer · '+answer,block);
          add('p',why,block);
          add('p','Prompt · '+hint,block);
          add('p','Evidence · '+reading.evidence[i].map(n=>'“'+reading.sentences[n]+'”').join(' '),block);
        }else{
          choices.forEach((choice,n)=>add('div','ABC'[n]+'. '+choice,block));
        }
      });
    }else items.forEach(it=>{
      const block=add('section','');
      add('p',it.blankNum+'. '+it.before+'________'+it.after,block);
      for(const option of it.choices) add('span',option,block);
    });
    if(index===newsroom){
      const block=add('section','');
      add('strong','Write a headline the survey supports.',block);
      add('p','________________________________________________',block);
    }
    printSheet(sheet);
  };
  function printSheet(sheet){
    sheet.hidden=false;
    window.addEventListener('afterprint',()=>{sheet.hidden=true;},{once:true});
    window.print();
  }
})();
