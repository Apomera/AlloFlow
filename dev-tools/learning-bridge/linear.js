// Axes are hours and dollars. Use the same coordinate transform for screens and print.
const linearModel=(()=>{
  const tips={
    es:'Empieza con la tarifa inicial cuando han pasado cero horas. Avanza una hora a la derecha y sube el costo de una hora.',
    pt:'Marque a taxa inicial na hora zero. Avance uma hora para a direita e suba o valor de uma hora.',
    fr:'À zéro heure, place le coût de départ. Avance d’une heure vers la droite et monte du prix d’une heure.',
    ar:'ابدأ بالرسم عند صفر ساعة وقيمة الرسوم الأولية. تحرّك ساعة واحدة إلى اليمين واصعد بمقدار تكلفة ساعة واحدة.',
    vi:'Đánh dấu phí ban đầu tại 0 giờ. Sang phải một giờ rồi đi lên một đoạn bằng chi phí của một giờ.',
    zh:'在零小时处标出起步费。向右移动一小时，再向上移动每小时的费用。',
    so:'Calaamadee kharashka bilowga marka saacaduhu eber yihiin. Midig ugu dhaqaaq hal saac, korna ugu kac qiimaha hal saac.',
    ht:'Mete frè depa a nan zewo èdtan. Avanse yon èdtan adwat epi monte dapre pri yon èdtan.',
    sw:'Weka alama ya gharama ya kuanzia saa sifuri. Sogea kulia kwa saa moja kisha panda kwa kiasi cha gharama ya saa moja.',
    fa:'در ساعت صفر هزینهٔ اولیه را علامت بزن. یک ساعت به راست برو و به اندازهٔ هزینهٔ یک ساعت بالا برو.',
    ln:'Na ngonga zero, tyá elembo ya ntalo ya ebandeli. Kende na lobɔkɔ ya mobali ngonga moko mpe matá na motuya ya ngonga moko.',
    rw:'Garagaza amafaranga y’ibanze ku isaha ya zeru. Jya iburyo isaha imwe, uzamuke ho amafaranga y’isaha imwe.',
    rn:'Shira ikimenyetso c’amahera y’intango kw’isaha ya zeru. Ja iburyo isaha imwe, uduge amahera y’isaha imwe.',
    ps:'په صفر ساعت کې لومړنی لګښت په نښه کړه. یو ساعت ښي لوري ته لاړ شه او د یوه ساعت د بیې په اندازه پورته لاړ شه.',
    uk:"Познач початкову плату при нулі годин. Перейди на одну годину праворуч, а тоді піднімися на вартість однієї години.",
    ru:"При нуле часов отметь начальную плату. Перейди на один час вправо и поднимись на стоимость одного часа.",
    hi:"शून्य घंटे पर शुरुआती शुल्क दिखाओ। एक घंटे के लिए दाईं ओर बढ़ो और एक घंटे की कीमत जितना ऊपर जाओ।",
    bn:"শূন্য ঘণ্টায় শুরুর খরচ চিহ্নিত করো। ডান দিকে এক ঘণ্টা এগোও। এক ঘণ্টার খরচের সমান উপরে ওঠো।",
    ur:"صفر گھنٹے پر ابتدائی فیس کا نشان لگاؤ۔ دائیں طرف ایک گھنٹہ بڑھو اور ایک گھنٹے کی قیمت کے برابر اوپر جاؤ۔",
    ne:"शून्य घण्टामा सुरुको शुल्क चिनो लगाऊ। दायाँतिर एक घण्टा सर र एक घण्टाको शुल्क बराबर माथि जाऊ।",
    ko:"0시간일 때 기본요금을 표시하세요. 오른쪽으로 한 시간만큼 가고 한 시간 요금만큼 위로 올라가세요.",
    tl:"Markahan ang panimulang bayad sa serong oras. Umusad ng isang oras pakanan at umakyat nang katumbas ng bayad sa isang oras."
  };
  const X=x=>40+48*x, Y=y=>194-11*y;
  function graph(description){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 302 246');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',description);
    function add(tag,attrs,text){
      const el=document.createElementNS(svg.namespaceURI,tag);
      for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
      if(text!==undefined) el.textContent=text;
      svg.append(el);
    }
    function line(x,y,u,v,color,width=1,dash='none'){
      add('line',{x1:X(x),y1:Y(y),x2:X(u),y2:Y(v),stroke:color,'stroke-width':width,'stroke-dasharray':dash});
    }
    function label(x,y,text,anchor='middle'){
      add('text',{x,y,'text-anchor':anchor,fill:'#103844','font-size':15},text);
    }
    for(let y=0;y<=16;y++){
      line(0,y,5,y,y%2?'#e0e7e7':'#b3c8cb');
      if(y%2===0) label(30,Y(y)+5,y,'end');
    }
    for(let x=0;x<=5;x++){
      line(x,0,x,16,'#b3c8cb');
      label(X(x),214,x);
    }
    line(0,0,5,0,'#103844',2);
    line(0,0,0,16,'#103844',2);
    label(40,14,'Cost ($)','start');
    label(160,238,'Hours');
    function point(x,y,selected=false){
      add('circle',{cx:X(x),cy:Y(y),r:selected?7:4,fill:selected?'#ffc44c':'white',stroke:'#07474b','stroke-width':2.5});
    }
    return {svg,line,point};
  }
  function chart(hours){
    const cost=4+2*hours;
    const g=graph('Cost starts at 4 dollars and rises 2 dollars per hour. Selected point ('+hours+', '+cost+').');
    g.line(0,4,5,14,'#075a56',3);
    if(hours){
      g.line(hours,0,hours,cost,'#99490d',2,'4 3');
      g.line(0,cost,hours,cost,'#99490d',2,'4 3');
    }
    for(let h=0;h<=5;h++) g.point(h,4+2*h,h===hours);
    return g.svg;
  }
  function show(host,stage){
    host.removeAttribute('aria-hidden');
    host.hidden=false;
    host.className='linear';
    if(stage>=3){plot(host,stage);return;}
    const controls=document.createElement('div');
    controls.innerHTML='<table><caption>Choose hours</caption><thead><tr><th scope="col">Hours</th><th scope="col">Cost</th></tr></thead><tbody></tbody></table>';
    const output=document.createElement('output');
    output.setAttribute('aria-live','polite');
    const table=controls.querySelector('tbody');
    function select(h){
      host.firstChild.replaceWith(chart(h));
      output.textContent='y = 4 + 2 × '+h+' = $'+(4+2*h)+'   ·   ('+h+', '+(4+2*h)+')';
      Array.from(table.rows).forEach((tr,i)=>{
        tr.querySelector('button').setAttribute('aria-pressed',String(h===i));
        tr.classList.toggle('selected',h===i);
      });
    }
    for(let h=0;h<=5;h++){
      const tr=table.insertRow();
      const b=document.createElement('button');
      b.textContent=h;
      b.setAttribute('aria-label',h+(h===1?' hour':' hours'));
      b.onclick=()=>select(h);
      tr.insertCell().append(b);
      tr.insertCell().textContent='$'+(4+2*h);
    }
    host.append(chart(0),controls,output);
    select([0,1,3][stage]);
  }
  function plot(host,stage,choice,correct){
    const g=graph('Hours on the horizontal axis and cost in dollars on the vertical axis.'+
      (stage===4?' Starting point (0, 2).':'')+(choice?' Your point '+choice+'.':''));
    if(stage===4){
      if(correct) g.line(0,2,4,14,'#075a56',3);
      g.point(0,2);
    }
    if(choice){
      const [x,y]=choice.match(/\d+/g).map(Number);
      g.point(x,y,true);
    }
    host.replaceChildren(g.svg);
  }
  function paper(host,blank=false){
    host.className=blank?'graphPaper blank':'graphPaper';
    host.append(blank?graph('Blank graph of cost in dollars against hours').svg:chart(3));
  }
  const compareTips={
    es:'Compara los precios para el mismo número de horas. Donde se cruzan las líneas, los dos planes cuestan lo mismo.',
    pt:'Compare os preços para o mesmo número de horas. Onde as linhas se cruzam, os dois planos custam o mesmo.',
    fr:'Compare les prix pour le même nombre d’heures. Au point où les droites se croisent, les deux tarifs sont égaux.',
    ar:'قارن السعرين لعدد الساعات نفسه. عند نقطة تقاطع الخطين تتساوى تكلفة الخطتين.',
    vi:'So sánh chi phí cho cùng số giờ. Tại giao điểm của hai đường thẳng, hai gói có chi phí bằng nhau.',
    zh:'比较相同时长的费用。两条直线相交时，两种方案的费用相同。',
    so:'Isbarbar dhig qiimaha isla tirada saacadaha. Halka ay labada xariiq iska gooyaan, labada qiime waa isku mid.',
    ht:'Konpare pri yo pou menm kantite èdtan. Kote de liy yo kwaze a, toude plan yo koute menm pri.',
    sw:'Linganisha gharama kwa idadi sawa ya saa. Mistari inapokutana, gharama za mipango yote miwili ni sawa.',
    fa:'هزینه‌ها را برای تعداد ساعت یکسان مقایسه کن. در نقطۀ برخورد دو خط، هزینۀ هر دو طرح یکسان است.',
    ln:'Kokanisá ntalo mpo na motángo ya bangonga ndenge moko. Esika milɔngɔ mibale ekutani, ntalo ezali ndenge moko.',
    rw:'Gereranya ibiciro ku mubare umwe w’amasaha. Aho imirongo yombi ihurira, ibiciro birangana.',
    rn:'Gereranya ibiciro ku gitigiri kimwe c’amasaha. Aho imirongo ibiri ihurira, ibiciro birangana.',
    ps:'د یو شان ساعتونو لپاره بیې پرتله کړه. په هغه ځای کې چې دواړه کرښې سره پرې کوي، دواړه بیې برابرې دي.',
    uk:"Порівняй ціни за однакову кількість годин. У точці перетину ліній обидва плани коштують однаково.",
    ru:"Сравни цены за одинаковое число часов. Там, где линии пересекаются, оба тарифа стоят одинаково.",
    hi:"उतने ही घंटों के लिए दोनों की कीमतें देखो। जहाँ रेखाएँ मिलती हैं, दोनों योजनाओं की कीमत बराबर होती है।",
    bn:"একই সংখ্যক ঘণ্টার জন্য দাম তুলনা করো। রেখা দুটি যেখানে মেলে, সেখানে দুটি পরিকল্পনার খরচ সমান।",
    ur:"گھنٹوں کی ایک ہی تعداد کے لیے قیمتوں کا موازنہ کرو۔ جہاں لکیریں ملتی ہیں وہاں دونوں کی قیمت برابر ہے۔",
    ne:"उति नै घण्टाका लागि मूल्य तुलना गर। रेखाहरू काटिने ठाउँमा दुवैको मूल्य बराबर हुन्छ।",
    ko:"같은 시간 동안 드는 요금을 비교하세요. 두 선이 만나는 곳에서는 요금이 같아요.",
    tl:"Ihambing ang presyo sa parehong bilang ng oras. Magkapareho ang bayad kung saan nagtatagpo ang dalawang linya."
  };
  function comparison(h){
    const a=4+2*h,b=7+h;
    const g=graph('Plan A starts at 4 dollars and rises 2 per hour. Plan B starts at 7 dollars and rises 1 per hour. They meet at 3 hours and 10 dollars.');
    g.line(0,4,5,14,'#075a56',3);
    g.line(0,7,5,12,'#913818',3,'7 4');
    g.line(h,0,h,Math.max(a,b),'#103844',1.5,'3 3');
    g.point(h,a,true);
    if(a!==b) g.point(h,b,true);
    return g.svg;
  }
  function legend(){
    const labels=document.createElement('div');
    labels.className='planLegend';
    labels.innerHTML='<b>A = 4 + 2x</b><b>B = 7 + x</b>';
    return labels;
  }
  function compare(host,initial){
    host.removeAttribute('aria-hidden');
    host.hidden=false;
    host.className='planCompare';
    const controls=document.createElement('div');
    controls.className='planHours';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','Choose hours');
    const result=document.createElement('output');
    result.setAttribute('aria-live','polite');
    host.append(legend(),comparison(initial),controls,result);
    function select(h){
      const a=4+2*h,b=7+h;
      host.querySelector('svg').replaceWith(comparison(h));
      Array.from(controls.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===h)));
      result.textContent='A costs $'+a+' · B costs $'+b+' · '+(a===b?'Same price':(a<b?'A':'B')+' saves $'+Math.abs(b-a));
    }
    for(let h=0;h<=5;h++){
      const button=document.createElement('button');
      button.textContent=h+' h';
      button.setAttribute('aria-label',h+(h===1?' hour':' hours'));
      button.onclick=()=>select(h);
      controls.append(button);
    }
    select(initial);
  }
  function comparePaper(host){
    host.className='graphPaper';
    host.append(legend(),comparison(3));
  }
  return {tips,show,plot,paper,compare,compareTips,comparePaper};
})();
