// Each set of directions is paired with the original English button label.
// These are drafts for local speaker review. The practice content stays in English.
(()=>{
  const messages={
    en:['Open the HTML file from your teacher in a browser.','When you finish, choose “Save my work”.','Send the new file to your teacher the way they asked you to.'],
    es:['Abre en un navegador el archivo HTML que te envió tu docente.','Al terminar, elige “Save my work” (Guardar mi trabajo).','Envía el archivo nuevo a tu docente de la manera que te indicó.'],
    pt:['Abra em um navegador o arquivo HTML que seu professor enviou.','Quando terminar, escolha “Save my work” (Salvar meu trabalho).','Envie o novo arquivo ao professor como ele orientou.'],
    fr:['Ouvre dans un navigateur le fichier HTML envoyé par ton professeur.','Quand tu as fini, choisis « Save my work » (Enregistrer mon travail).','Envoie le nouveau fichier à ton professeur en suivant ses consignes.'],
    ar:['افتح ملف HTML الذي أرسله المعلّم في متصفّح الإنترنت.','عندما تنتهي، اختر «Save my work» (حفظ عملي).','أرسل الملف الجديد إلى المعلّم بالطريقة التي طلبها.'],
    vi:['Mở tệp HTML mà thầy cô đã gửi bằng trình duyệt web.','Khi làm xong, chọn “Save my work” (Lưu bài làm của em).','Gửi tệp mới cho thầy cô theo hướng dẫn.'],
    zh:['用浏览器打开老师发来的 HTML 文件。','完成后，选择“Save my work”（保存我的作业）。','按照老师的要求，把新保存的文件发给老师。'],
    so:['Faylka HTML ee macallinkaagu kuu soo diray ku fur biraawsarka.','Markaad dhammayso, dooro “Save my work” (Kaydi shaqadayda).','Faylka cusub ugu dir macallinkaaga sidii uu kuu sheegay.'],
    ht:['Ouvri fichye HTML pwofesè a voye pou ou a nan yon navigatè.','Lè w fini, chwazi “Save my work” (Anrejistre travay mwen).','Voye nouvo fichye a bay pwofesè a jan li te mande w la.'],
    sw:['Fungua faili la HTML ulilotumiwa na mwalimu wako kwenye kivinjari.','Ukimaliza, chagua “Save my work” (Hifadhi kazi yangu).','Mtumie mwalimu wako faili jipya kwa njia aliyokuonyesha.'],
    fa:['فایل HTML را که آموزگارت فرستاده است در مرورگر باز کن.','پس از پایان کار، «Save my work» (ذخیرهٔ کار من) را انتخاب کن.','فایل جدید را به روشی که آموزگارت گفته است برای او بفرست.'],
    ln:['Fungolá fisyé HTML oyo molakisi atindeli yo na navigatɛrɛ.','Soki osilisi, poná « Save my work » (Bomba mosala na ngai).','Tindelá molakisi fisyé ya sika ndenge asɛngaki yo.'],
    rw:['Fungura dosiye ya HTML mwarimu yakohereje muri porogaramu yo kureba imbuga za interineti.','Nurangiza, hitamo “Save my work” (Bika akazi kanjye).','Oherereza mwarimu dosiye nshya uko yabigusabye.'],
    rn:['Ugurure dosiye ya HTML umwigisha yakurungikiye muri porogarama yo kuraba imbuga za interineti.','Uhejeje, hitamwo “Save my work” (Bika igikorwa canje).','Rungikira umwigisha dosiye nshasha nk’uko yabigusavye.'],
    ps:['هغه HTML فایل چې ښوونکي درلېږلی دی، په براوزر کې پرانیزه.','کله چې کار دې پای ته ورسېد، «Save my work» (زما کار خوندي کړه) غوره کړه.','نوی فایل خپل ښوونکي ته په هغه ډول ولېږه چې هغه درته ویلي دي.'],
    uk:['Відкрий у браузері HTML-файл, який надіслав учитель або вчителька.','Коли закінчиш, вибери «Save my work» (Зберегти мою роботу).','Надішли новий файл учителю або вчительці за отриманими вказівками.'],
    ru:["Открой в браузере HTML-файл от учителя.","Когда закончишь, нажми «Save my work» (сохранить работу).","Отправь новый файл учителю так, как вы договорились."],
    hi:["अपने शिक्षक से मिली HTML फ़ाइल ब्राउज़र में खोलें।","काम पूरा होने पर “Save my work” (मेरा काम सहेजें) दबाएँ।","अपने शिक्षक को नई फ़ाइल उनके बताए तरीके से भेजें।"],
    bn:["শিক্ষকের দেওয়া HTML ফাইলটি ব্রাউজারে খোলো।","শেষ হলে “Save my work” (কাজ সেভ করো) চাপো।","শিক্ষক যেভাবে বলেছেন সেভাবে নতুন ফাইলটি তাঁকে পাঠাও।"],
    ur:["اپنے استاد کی دی ہوئی HTML فائل براؤزر میں کھولیں۔","کام مکمل کرنے پر «Save my work» یعنی میرا کام محفوظ کریں، دبائیں۔","نئی فائل اپنے استاد کو ان کے بتائے ہوئے طریقے سے بھیجیں۔"],
    ne:["शिक्षकले पठाउनुभएको HTML फाइल ब्राउजरमा खोल्नुहोस्।","काम सकेपछि “Save my work” (मेरो काम सुरक्षित राख्नुहोस्) थिच्नुहोस्।","शिक्षकले भन्नुभएको तरिकाले नयाँ फाइल उहाँलाई पठाउनुहोस्।"],
    ko:["선생님이 보내신 HTML 파일을 웹 브라우저에서 여세요.","다 끝나면 ‘Save my work’(내 작업 저장)를 누르세요.","선생님이 알려 주신 방법으로 새 파일을 보내세요."],
    tl:["Buksan sa browser ang HTML file na ibinigay ng guro.","Kapag tapos ka na, pindutin ang “Save my work” (i-save ang ginawa ko).","Ipadala sa guro ang bagong file sa paraang itinuro niya."]
  };
  // The two players produce different kinds of work. Keep the filename students see.
  const returns={
    en:['Return the results file you saved after practice. Keep your original activity for another try.','Return the newest My-math HTML file. Open that copy to keep working.'],
    es:['Envía el archivo de resultados. Guarda la actividad original para volver a practicar.','Envía el archivo HTML My-math más reciente. Abre esa copia para seguir trabajando.'],
    pt:['Envie o arquivo de resultados. Guarde a atividade original para praticar de novo.','Envie o arquivo HTML My-math mais recente. Abra essa cópia para continuar.'],
    fr:['Envoie le fichier de résultats. Garde l’activité originale pour t’entraîner à nouveau.','Envoie le fichier HTML My-math le plus récent. Ouvre cette copie pour continuer.'],
    ar:['أرسل ملف النتائج واحتفظ بالنشاط الأصلي لتتدرب مرة أخرى.','أرسل أحدث ملف My-math بصيغة HTML. افتح هذه النسخة لمتابعة العمل.'],
    vi:['Gửi tệp kết quả. Giữ lại bài tập gốc để luyện tập lần sau.','Gửi tệp HTML My-math mới nhất. Mở bản đó để làm tiếp.'],
    zh:['请交回结果文件。保留原来的练习文件，方便下次再练。','请交回最新的 My-math HTML 文件。打开这份文件就能继续做题。'],
    so:['Dir faylka natiijooyinka. Hayso layligii asalka ahaa si aad mar kale ugu tababarto.','Dir faylka HTML ee My-math ee ugu dambeeyay. Fur nuqulkaas si aad shaqada u sii waddo.'],
    ht:['Voye fichye rezilta yo. Kenbe aktivite orijinal la pou w ka pratike ankò.','Voye fichye HTML My-math ki pi resan an. Ouvri kopi sa a pou w kontinye travay.'],
    sw:['Tuma faili la matokeo. Hifadhi zoezi la awali ili ujizoeze tena.','Tuma faili jipya zaidi la HTML la My-math. Fungua nakala hiyo ili uendelee kufanya kazi.'],
    fa:['فایل نتایج را بفرست. تمرین اصلی را نگه دار تا دوباره تمرین کنی.','تازه‌ترین فایل HTML با نام My-math را بفرست. برای ادامهٔ کار همان نسخه را باز کن.'],
    ln:['Tindá fisyé ya baresulta. Bomba mosala ya liboso mpo na komeka lisusu.','Tindá fisyé HTML ya My-math oyo obombi na nsuka. Fungolá yango mpo na kokoba mosala.'],
    rw:['Ohereza dosiye y’ibisubizo. Bika umwitozo wa mbere kugira ngo uzongere kuwukora.','Ohereza dosiye ya HTML ya My-math uheruka kubika. Yifungure kugira ngo ukomeze.'],
    rn:['Rungika dosiye y’inyishu. Bika umwimenyerezo wa mbere kugira uzosubire kuwukora.','Rungika dosiye ya HTML ya My-math uheruka kubika. Yugurure kugira ubandanye.'],
    ps:['د پایلو فایل ولېږه. اصلي تمرین وساته چې بیا یې وکړې.','د My-math تر ټولو نوی HTML فایل ولېږه. د کار د دوام لپاره همدا کاپي پرانیزه.'],
    uk:['Надішли файл із результатами. Збережи початкове завдання, щоб потренуватися ще раз.','Надішли найновіший файл My-math у форматі HTML. Відкрий цю копію, щоб продовжити роботу.'],
    ru:["Отправь сохранённый файл с результатами. Оставь у себя исходное задание, чтобы повторить его.","Отправь самый новый HTML-файл My-math. Открой эту копию, чтобы продолжить работу."],
    hi:["नतीजों की सहेजी हुई फ़ाइल भेजें। दोबारा अभ्यास के लिए पहली गतिविधि की फ़ाइल रखें।","सबसे नई My-math HTML फ़ाइल भेजें। काम जारी रखने के लिए यही फ़ाइल खोलें।"],
    bn:["ফলাফলের যে ফাইলটি সেভ করেছ সেটি পাঠাও। আবার অনুশীলনের জন্য প্রথম ফাইলটি রেখে দাও।","সবচেয়ে নতুন My-math HTML ফাইলটি পাঠাও। কাজ চালিয়ে যেতে ওই কপিটি খোলো।"],
    ur:["نتیجے کی محفوظ کی ہوئی فائل بھیجیں۔ دوبارہ مشق کے لیے اصل فائل رکھیں۔","سب سے نئی My-math HTML فائل بھیجیں۔ کام جاری رکھنے کے لیے اسی فائل کو کھولیں۔"],
    ne:["नतिजाको सुरक्षित फाइल पठाउनुहोस्। फेरि अभ्यास गर्न सुरुको फाइल राख्नुहोस्।","सबैभन्दा नयाँ My-math HTML फाइल पठाउनुहोस्। काम जारी राख्न त्यही प्रति खोल्नुहोस्।"],
    ko:["저장한 결과 파일을 보내세요. 다시 연습할 수 있도록 처음 받은 활동 파일은 보관하세요.","가장 최근의 My-math HTML 파일을 보내세요. 이어서 하려면 그 파일을 여세요."],
    tl:["Ipadala ang na-save na file ng mga resulta. Itago ang orihinal na gawain para makapagsanay muli.","Ipadala ang pinakabagong My-math HTML file. Buksan ang kopyang iyon para magpatuloy."]
  };
  const byId=id=>document.getElementById(id);
  const panel=byId('homeGuide'),lang=byId('guideLang'),kind=byId('guideKind');
  const speak=byId('guideSpeak'),status=byId('guideStatus'),toggle=byId('guideToggle');
  const names=window.labLibraryText.packs;
  for(const code of Object.keys(messages).slice(1)){
    const {nativeName,name}=names[code];
    lang.add(new Option(nativeName===name?name:nativeName+' · '+name,code));
  }
  let bundle=null,translated=true,reading=null,serial=0;
  const storage='lab-guide-language';
  try{
    const saved=sessionStorage.getItem(storage);
    if(Object.hasOwn(messages,saved))lang.value=saved;
  }catch{}
  function add(parent,tag,text,style){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(style)el.className=style;
    parent.append(el);
    return el;
  }
  const codeNow=()=>translated?lang.value:'en';
  function step(parent,text,code){
    const line=add(parent,'p');
    line.lang=code;
    line.dir=names[code]?.dir||'ltr';
    for(const piece of text.split(/(Save my work|My-math)/)){
      if(piece==='Save my work'||piece==='My-math'){
        const label=add(line,'bdi',piece);
        label.lang='en';label.dir='ltr';
      }else line.append(piece);
    }
  }
  function steps(code){
    if(!selected()?.mathLesson)return messages[code];
    const text=window.labMathText.labels(code);
    return [text.learn+' · '+text.practice,text.work+' · '+text.save];
  }
  function directions(container,code){
    const list=add(container,'ol','','guideList');
    const local=steps(code);
    steps('en').forEach((text,i)=>{
      const item=add(list,'li');
      step(item,text,'en');
      if(code!=='en')step(item,local[i],code);
    });
  }
  function label(node,code,text){
    node.querySelector(':scope > .libraryLabel')?.remove();
    if(!text)return;
    const line=add(node,'span',text,'libraryLabel');
    line.lang=code;line.dir=names[code].dir||'ltr';
  }
  function voiceLabel(){
    speak.textContent=reading?'Stop listening':'Listen to directions';
    const code=codeNow(),nav=window.labLibraryText.labels(code);
    label(speak,code,reading?nav?.stop:nav?.listen);
  }
  function stop(){
    if(!reading)return;
    reading=null;
    window.speechSynthesis.cancel();
    voiceLabel();
  }
  function localVoice(){
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
    return window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===lang.value);
  }
  function voices(){
    speak.hidden=!localVoice();
  }
  window.speechSynthesis?.addEventListener?.('voiceschanged',voices);
  speak.onclick=()=>{
    if(reading){stop();return;}
    const voice=localVoice();
    if(!voice){voices();return;}
    const msg=new SpeechSynthesisUtterance([...steps(lang.value),returnNote(lang.value)].join(' '));
    msg.voice=voice;msg.lang=voice.lang;msg.rate=.92;
    reading=msg;
    msg.onend=msg.onerror=()=>{
      if(reading===msg){reading=null;voiceLabel();}
    };
    voiceLabel();
    window.speechSynthesis.speak(msg);
  };
  function returnNote(code){
    return returns[code][kind.value==='studio'?1:0];
  }
  function showReturn(parent,code){
    parent.classList.add('guideReturn');
    parent.textContent=returnNote('en');
    if(code==='en')return;
    const line=add(parent,'span');
    line.lang=code;line.dir=names[code].dir||'ltr';
    const [before,after]=returnNote(code).split('My-math');
    line.append(before);
    if(after!==undefined){
      const name=add(line,'bdi','My-math');
      name.lang='en';name.dir='ltr';
      line.append(after);
    }
  }
  const selected=()=>bundle?.forLanguage?bundle.forLanguage(lang.value):bundle;
  function draw(){
    serial++;
    stop();
    const code=codeNow(),packet=selected();
    const studio=kind.value==='studio',sending=bundle&&!bundle.guideOnly;
    byId('guideTitle').textContent=packet?.mathLesson?packet.title:packet?.files?packet.files.map(f=>f.title).join(' · '):packet?packet.title+' · '+packet.name:studio?
      'Open a Math Studio worksheet directly in your browser.':document.body.hasAttribute('data-student-library')?
      'Open a practice file in your browser.':'Open a Packets practice file here or in your browser.';
    if(packet?.mathLesson&&code!=='en')label(byId('guideTitle'),code,packet.translatedTitle);
    byId('guideAudioType').hidden=!packet?.recordings;
    byId('guideAudioType').textContent=packet?.recordings||'';
    byId('guideSource').hidden=!!bundle||kind.options.length<2;
    byId('guideHeading').textContent=sending?'Send practice home':'Open, save and return work';
    byId('guideEyebrow').textContent=bundle?(studio?'Math Studio':'Packets'):'Practice at home';
    toggle.hidden=lang.value==='en';
    toggle.setAttribute('aria-expanded',String(code!=='en'));
    toggle.textContent=translated?'Hide translation':'Show translation';
    const nav=window.labLibraryText.labels(code);
    label(toggle,lang.value,window.labLibraryText.controls[lang.value]?.[translated?2:3]);
    label(byId('printHomeDirections'),code,nav?.print);
    if(!sending)label(byId('guideHeading'),code,nav?.guide);
    voiceLabel();
    byId('guideDraft').hidden=code==='en';
    byId('guideSteps').replaceChildren();
    directions(byId('guideSteps'),code);
    showReturn(byId('guideReturn'),code);
    byId('guideOpen').hidden=!!bundle||studio||document.body.hasAttribute('data-student-library');
    byId('guideZip').hidden=!sending;
    status.textContent=(!sending?'':packet?.mathLesson?'The ZIP includes a full lesson, a worksheet to return, a printable copy and Start-here.html. Extract the entire folder. ':
      packet?.files?'The ZIP contains all three activities and a printable starting page. Extract the entire folder. ':
      bundle?'The ZIP contains the activity and a printable guide. Extract both files together. ':'')+
      (!translated&&lang.value!=='en'?'The guide will have English text only.':'');
    voices();
  }
  lang.onchange=()=>{
    translated=true;
    try{sessionStorage.setItem(storage,lang.value);}catch{}
    draw();
  };
  toggle.onclick=()=>{translated=!translated;draw();};
  kind.onchange=draw;
  function show(packet=null,source='packets'){
    serial++;
    bundle=packet;
    kind.value=packet?packet.kind:source;
    const preferred=packet?.preferred||byId('activityLocale')?.value;
    if(preferred&&Object.hasOwn(messages,preferred)&&(preferred!=='en'||packet?.preferred))lang.value=preferred;
    translated=!!packet&&!packet.guideOnly||preferred!==lang.value||byId('activityToggle')?.getAttribute('aria-expanded')!=='false';
    draw();
    panel.showModal();
    panel.scrollTop=0;
    packet?.classKit?.(packet.forLanguage,messages);
  }
  window.labHomeGuide=show;
  byId('openGuide').onclick=()=>show();
  byId('guideClose').onclick=()=>panel.close();
  panel.addEventListener('close',()=>{stop();serial++;bundle=null;});
  function handout(packet,code,link){
    const page=document.createElement('article');
    page.className='familyHandout';
    add(page,'strong',byId('product-name').textContent+' · '+(kind.value==='studio'?'Math Studio':'Packets'));
    add(page,'h1',packet?.title||'Practice at home');
    if(packet?.mathLesson&&code!=='en'){
      const title=add(page,'bdi',packet.translatedTitle);
      title.lang=code;title.dir=names[code]?.dir||'ltr';
    }
    if(packet?.mathLesson&&packet.files&&!link){
      const name=add(page,'div','','guideOpenFile');
      add(name,'strong','Start-here.html');
      step(name,messages.en[0],'en');
      if(code!=='en')step(name,messages[code][0],code);
    }
    if(packet?.files){
      const links=add(page,'div','','guideChoices');
      for(const item of packet.files){
        const entry=add(links,link?'a':'p',item.title);
        if(link){
          entry.setAttribute('href','./'+item.name);
          if(packet.mathLesson){entry.target='_blank';entry.rel='noopener';}
        }else if(packet.mathLesson){
          const name=add(entry,'strong',item.name);
          name.className='guideFilename';
        }
        if(code!=='en'&&item.translatedTitle){
          const label=add(entry,'bdi',item.translatedTitle);
          label.lang=code;label.dir=names[code]?.dir||'ltr';
        }
      }
    }else if(packet?.name){
      const file=add(page,link?'a':'p',packet.name);
      if(link)file.setAttribute('href','./'+packet.name);
    }
    directions(page,code);
    showReturn(add(page,'p'),code);
    if(code!=='en')add(page,'small','Draft translation · The activity stays in English.');
    return page;
  }
  byId('printHomeDirections').onclick=()=>{
    const sheet=byId('sheet');
    sheet.classList.remove('comprehension');
    sheet.replaceChildren(handout(selected(),codeNow(),false));
    sheet.hidden=false;
    window.addEventListener('afterprint',()=>{sheet.hidden=true;},{once:true});
    window.print();
  };
  function standalone(page,code){
    // Native checkboxes and CSS keep the extracted guide usable without scripts.
    const options=document.createElement('div');
    function setting(id,english,translation,checked){
      const input=add(options,'input');
      input.type='checkbox';input.id=id;input.defaultChecked=checked;
      const label=add(options,'label',english);label.htmlFor=id;
      if(translation){
        const other=add(label,'bdi',translation);
        other.lang=code;other.dir=names[code]?.dir||'ltr';
      }
    }
    const local=code!=='en';
    setting('large','Larger text',local&&names[code].strings.tools_larger,document.body.classList.contains('labLarge'));
    if(local)setting('translated','Show translations',window.labLibraryText.controls[code][3],true);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">'+
      '<title>Practice at home</title><style>body{max-width:42rem;margin:6vh auto;padding:0 5%;font:1.2rem/1.5 system-ui,sans-serif;color:#113743;overflow-wrap:anywhere}h1{line-height:1.1}a{color:#075a56;font-weight:700}li{border-top:1px solid #9cb3b0;break-inside:avoid;padding:.75em 0}li p{margin:.15em 0}li p+p{font-size:1.12em;color:#075a56}bdi{font-weight:bold}li bdi[lang=en]{display:inline-block;width:max-content;max-width:100%;overflow-wrap:anywhere}'+
      '.guideChoices a{display:block;padding:.65em .9em;background:#e3f3ee;border-radius:.6em;margin:.6em 0;text-underline-offset:.2em}.guideChoices bdi,.guideReturn span{display:block;font-size:1.08em}.guideReturn span{color:#075a56;margin-top:.35em}'+
      'main{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:.7em}article{grid-column:1/-1;margin-top:1em}article>bdi{display:block;color:#075a56;font-size:1.15em}input{width:1.5rem;height:1.5rem;accent-color:#075a56}label{display:flex;flex-wrap:wrap;gap:.15em .8em;cursor:pointer;padding:.5em 0;font-weight:650}a:focus-visible,input:focus-visible{outline:4px solid #ab4709;outline-offset:4px}'+
      '#translated:not(:checked)~article [lang]:not([lang="en"]),#translated:not(:checked)~article small{display:none}'+
      '@media screen{#large:checked~article{font-size:1.5rem}h1{font-size:clamp(1.5em,6vw,2em)}}'+
      '@page{margin:13mm}@media print{main{display:block}input,label{display:none}body{font:13pt/1.35 Arial,sans-serif;margin:0;padding:0}article{margin:0}h1{margin:6pt 0;font-size:22pt}.guideChoices a{margin:4pt 0;padding:2pt}li{padding:.35em 0}}</style></head><body><main>'+
      options.innerHTML+page.outerHTML+'</main></body></html>';
  }
  byId('guideZip').onclick=async()=>{
    if(!bundle||bundle.guideOnly)return;
    const request=serial,packet=selected(),code=codeNow();
    const button=byId('guideZip');
    button.disabled=true;
    try{
      const files=packet.files||[packet];
      if(!files.every(f=>/^[a-z0-9_-]+\.html$/i.test(f.name)))throw Error('Unexpected activity name');
      const guide=standalone(handout(packet,code,true),code);
      const zip=window.AlloPacketZip.create();
      zip.add('Start-here.html',guide);
      for(const item of files){
        const bytes=await item.getBytes();
        if(!panel.open||serial!==request)return;
        if(!bytes?.length)throw Error('Missing activity');
        zip.add(item.name,bytes);
      }
      const link=document.createElement('a');
      link.download=(packet.mathLesson?'Math-'+packet.mathLesson:packet.files?'Weekly-practice':packet.name.slice(0,-5))+'-family-'+code+'.zip';
      link.href=URL.createObjectURL(new Blob(zip.finish(),{type:'application/zip'}));
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      status.textContent='Look for '+link.download+' in Downloads. Extract all files and open Start-here.html.';
    }catch{
      if(serial===request)status.textContent='Could not create the ZIP. Print the directions and download the student file separately.';
    }finally{button.disabled=false;}
  };
})();
