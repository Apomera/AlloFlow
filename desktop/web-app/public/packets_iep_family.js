// A family handout uses a fixed vocabulary and numeric evidence only.
// Names, local codes, free-text observations and answers never enter the file.
(function (root) {
  'use strict';
  // Native name, title, introduction, evidence heading, practice, reading,
  // comprehension, math, note, then five prompts and an interpreter request.
  var TEXT = {
    en: ['English', 'Getting ready for our IEP meeting',
      'An IEP is an individualized education program. Bring what you know about your child. You can speak, write, draw or bring an example.',
      'School observations', 'First tries correct', 'Words read correctly per minute', 'Comprehension checks correct without help', 'Math facts correct on the first try',
      'These are classroom observations. Ask when and how each activity was done. A dash means there was no matching result.',
      'What does my child enjoy or do well? What do they want to learn?',
      'What part of the day is hard? How does it affect learning or taking part?',
      'Which supports have helped at home or at school? How do we know?',
      'What goal will we work toward? How and when will we check progress?',
      'Who will do what next? When will we talk again?',
      'I would like an interpreter and a copy in my language. My preferred language is'],
    es: ['Español', 'Cómo prepararnos para la reunión del IEP',
      'El IEP es un programa educativo individualizado. Comparta lo que sabe de su hijo o hija. Puede hablar, escribir, dibujar o traer un ejemplo.',
      'Observaciones de la escuela', 'Aciertos al primer intento', 'Palabras leídas correctamente por minuto', 'Respuestas de comprensión correctas sin ayuda', 'Operaciones correctas al primer intento',
      'Son observaciones de clase. Pregunte cuándo y cómo se hizo cada actividad. Un guion indica que falta ese dato.',
      '¿Qué disfruta o hace bien mi hijo o hija? ¿Qué quiere aprender?',
      '¿Qué parte del día le cuesta? ¿Cómo afecta su aprendizaje o participación?',
      '¿Qué apoyos le han servido en casa o en la escuela? ¿Cómo lo sabemos?',
      '¿Qué meta tendremos? ¿Cómo y cuándo revisaremos el progreso?',
      '¿Quién hará cada tarea? ¿Cuándo volveremos a hablar?',
      'Quisiera un intérprete y una copia en mi idioma. Mi idioma preferido es'],
    fr: ['Français', 'Préparer notre réunion sur le PEI (IEP)',
      'Le PEI est un programme éducatif individualisé. Partagez ce que vous savez de votre enfant. Vous pouvez parler, écrire, dessiner ou apporter un exemple.',
      'Observations à l’école', 'Bonnes réponses au premier essai', 'Mots lus correctement par minute', 'Bonnes réponses en compréhension sans aide', 'Calculs réussis au premier essai',
      'Ces observations viennent de la classe. Demandez quand et comment chaque activité a eu lieu. Un tiret indique une donnée manquante.',
      'Qu’est-ce que mon enfant aime ou réussit bien ? Que souhaite-t-il apprendre ?',
      'Quel moment de la journée est difficile ? Quel effet cela a-t-il sur les apprentissages ou la participation ?',
      'Quelles aides ont été utiles à la maison ou à l’école ? Comment le savons-nous ?',
      'Quel objectif allons-nous viser ? Comment et quand suivrons-nous les progrès ?',
      'Qui fera quoi ensuite ? Quand en reparlerons-nous ?',
      'Je souhaite avoir un interprète et une copie dans ma langue. Ma langue préférée est'],
    pt: ['Português', 'Preparação para a reunião do PEI (IEP)',
      'O PEI é um programa educacional individualizado. Compartilhe o que sabe sobre a criança. Você pode falar, escrever, desenhar ou trazer um exemplo.',
      'Observações da escola', 'Acertos na primeira tentativa', 'Palavras lidas corretamente por minuto', 'Respostas corretas de compreensão sem ajuda', 'Cálculos corretos na primeira tentativa',
      'São observações da sala de aula. Pergunte quando e como cada atividade foi realizada. Um traço indica que não há resultado.',
      'Do que a criança gosta? O que faz bem e o que quer aprender?',
      'Qual é a parte mais difícil do dia? Como isso afeta a aprendizagem ou a participação?',
      'Que apoios ajudaram em casa ou na escola? Como sabemos?',
      'Qual será a meta? Como e quando vamos verificar o progresso?',
      'Quem fará o quê a seguir? Quando voltaremos a conversar?',
      'Gostaria de um intérprete e de uma cópia no meu idioma. Meu idioma preferido é'],
    ar: ['العربية', 'الاستعداد لاجتماع برنامج التعليم الفردي (IEP)',
      'برنامج التعليم الفردي خطة تعليمية تراعي احتياجات الطفل. شاركوا ما تعرفونه عن طفلكم بالكلام أو الكتابة أو الرسم أو بإحضار مثال.',
      'ملاحظات المدرسة', 'الإجابات الصحيحة من المحاولة الأولى', 'الكلمات المقروءة بشكل صحيح في الدقيقة', 'إجابات الفهم الصحيحة دون مساعدة', 'المسائل الحسابية الصحيحة من المحاولة الأولى',
      'هذه ملاحظات صفية. اسألوا متى وكيف أُجري كل نشاط. تعني الشرطة أن النتيجة غير متاحة.',
      'ما الذي يستمتع به طفلي أو يجيده؟ وماذا يرغب في تعلمه؟',
      'أي وقت من اليوم يصعب عليه؟ وكيف يؤثر ذلك في التعلم أو المشاركة؟',
      'ما وسائل الدعم التي أفادته في المنزل أو المدرسة؟ وكيف عرفنا ذلك؟',
      'ما الهدف الذي سنسعى إليه؟ وكيف ومتى سنتابع التقدم؟',
      'من سيتولى كل خطوة تالية؟ ومتى سنتحدث مجددًا؟',
      'أرغب في مترجم شفهي ونسخة بلغتي. لغتي المفضلة هي'],
    so: ['Soomaali', 'U diyaargarowga kulanka IEP-ga',
      'IEP waa barnaamij waxbarasho oo gaar u ah ilmaha. La wadaag kooxda waxa aad ka taqaan ilmahaaga. Waad hadli kartaa, qori kartaa, sawiri kartaa ama tusaale keeni kartaa.',
      'Waxa dugsiga lagu arkay', 'Jawaabaha saxda ah isku daygii koowaad', 'Erayada sida saxda ah loo akhriyey daqiiqaddii', 'Jawaabaha fahamka ee saxda ah caawimo la’aan', 'Xisaabaha saxda ah isku daygii koowaad',
      'Kuwani waa waxyaabo fasalka lagu arkay. Weydii goorta iyo sida hawl kasta loo qabtay. Xariiqdu waxay muujinaysaa in natiijo la waayey.',
      'Muxuu ilmahaygu jecel yahay ama ku fiican yahay? Muxuu rabaa inuu barto?',
      'Waqtigee maalinta ayaa ku adag? Sidee ayuu u saameeyaa waxbarashada ama ka qaybgalka?',
      'Maxaa ku caawiyey guriga ama dugsiga? Sideen ku ogaannay?',
      'Hadafkee ayaan ka shaqayn doonnaa? Sidee iyo goormaan u hubin doonnaa horumarka?',
      'Yaa qabanaya hawl kasta? Goormaan mar kale wada hadli doonnaa?',
      'Waxaan rabaa turjubaan iyo nuqul ku qoran luqaddayda. Luqadda aan doorbidayo waa'],
    sw: ['Kiswahili', 'Kujiandaa kwa mkutano wa IEP',
      'IEP ni mpango wa elimu unaolenga mahitaji ya mtoto wako. Eleza unayoyajua kuhusu mtoto wako. Unaweza kusema, kuandika, kuchora au kuleta mfano.',
      'Mambo yaliyoonekana shuleni', 'Majibu sahihi katika jaribio la kwanza', 'Maneno yaliyosomwa kwa usahihi kwa dakika', 'Majibu sahihi ya ufahamu bila msaada', 'Hesabu sahihi katika jaribio la kwanza',
      'Haya ni mambo yaliyoonekana darasani. Uliza kila shughuli ilifanywa lini na vipi. Kistari kinaonyesha kuwa hakuna matokeo.',
      'Mtoto wangu anafurahia au anafanya nini vizuri? Anataka kujifunza nini?',
      'Ni wakati gani wa siku unaompa shida? Hilo linaathiri vipi kujifunza au kushiriki?',
      'Ni msaada gani ulimfaa nyumbani au shuleni? Tunajuaje?',
      'Tutalenga nini? Tutapima maendeleo lini na kwa njia gani?',
      'Nani atafanya nini baadaye? Tutazungumza tena lini?',
      'Ningependa mkalimani na nakala katika lugha yangu. Lugha ninayopendelea ni'],
    ht: ['Kreyòl ayisyen', 'Ann prepare reyinyon IEP a',
      'IEP a se yon pwogram edikasyon endividyalize. Pataje sa w konnen sou pitit ou. Ou ka pale, ekri, desine oswa pote yon egzanp.',
      'Sa lekòl la obsève', 'Bon repons nan premye esè a', 'Mo li li kòrèkteman chak minit', 'Bon repons sou konpreyansyon san èd', 'Kalkil ki kòrèk nan premye esè a',
      'Se sa yo obsève nan klas la. Mande kilè ak ki jan yo te fè chak aktivite. Yon ti liy vle di pa gen rezilta.',
      'Ki sa pitit mwen renmen oswa fè byen? Ki sa li vle aprann?',
      'Ki moman nan jounen an ki difisil pou li? Ki jan sa afekte aprantisaj li oswa patisipasyon li?',
      'Ki sipò ki te ede li lakay oswa lekòl? Ki jan nou fè konnen sa?',
      'Sou ki objektif n ap travay? Ki jan ak ki lè n ap tcheke pwogrè a?',
      'Kiyès k ap fè chak pwochen etap? Kilè n ap pale ankò?',
      'Mwen ta renmen yon entèprèt ak yon kopi nan lang mwen. Lang mwen pito a se'],
    vi: ['Tiếng Việt', 'Chuẩn bị cho cuộc họp IEP',
      'IEP là chương trình giáo dục cá nhân hóa. Hãy chia sẻ những điều quý vị biết về con mình. Quý vị có thể nói, viết, vẽ hoặc mang theo ví dụ.',
      'Quan sát ở trường', 'Số câu đúng ngay lần đầu', 'Số từ đọc đúng mỗi phút', 'Số câu đọc hiểu đúng khi không có trợ giúp', 'Số phép tính đúng ngay lần đầu',
      'Đây là những quan sát trong lớp. Hãy hỏi thời gian và cách thực hiện từng hoạt động. Dấu gạch ngang cho biết chưa có kết quả.',
      'Con tôi thích gì hoặc làm tốt điều gì? Con muốn học gì?',
      'Thời gian nào trong ngày gây khó khăn cho con? Điều đó ảnh hưởng thế nào đến việc học hoặc tham gia của con?',
      'Cách hỗ trợ nào có ích ở nhà hoặc ở trường? Làm sao chúng ta biết?',
      'Chúng ta sẽ hướng tới mục tiêu nào? Khi nào và bằng cách nào chúng ta sẽ kiểm tra tiến bộ?',
      'Ai sẽ làm gì tiếp theo? Khi nào chúng ta sẽ trao đổi lại?',
      'Tôi muốn có thông dịch viên và một bản sao bằng ngôn ngữ của tôi. Ngôn ngữ tôi muốn dùng là'],
    zh: ['简体中文', '为个别化教育计划（IEP）会议做准备',
      'IEP 是根据孩子的需要制定的教育计划。请分享您对孩子的了解。您可以口述、书写、画图，也可以带来实例。',
      '学校的观察记录', '首次答对的题数', '每分钟正确朗读的词数', '独立答对的阅读理解题数', '首次算对的题数',
      '这些数据来自课堂观察。请询问每项活动的时间和方式。横线表示暂无相应结果。',
      '我的孩子喜欢什么，擅长什么？孩子想学什么？',
      '一天中哪段时间最有挑战？这对孩子的学习或参与活动有什么影响？',
      '在家里或学校，哪些支持有帮助？我们是怎么知道的？',
      '我们的目标是什么？何时、如何检查进展？',
      '接下来由谁负责哪些事？我们什么时候再沟通？',
      '我希望获得口译服务和一份用我所用语言写成的副本。我希望使用的语言是'],
    ln: ['Lingála', 'Komibongisa mpo na likita ya IEP',
      'IEP ezali mwango ya mateya oyo ebongisami mpo na mwana moko. Yebisá biso makambo oyebi mpo na mwana na yo. Okoki koloba, kokoma, kosala elilingi to komema ndakisa.',
      'Makambo bamonaki na kelasi', 'Biyano ya malamu mbala ya liboso', 'Maloba atángi malamu na miniti moko', 'Biyano ya malamu na mituna ya bososoli kozanga lisalisi', 'Mituna ya matematiki asali malamu mbala ya liboso',
      'Oyo ezali makambo bamonaki na kelasi. Tuná ntango nini mpe ndenge nini basalaki mosala mokomoko. Molongo mokuse elakisi ete eyano ezali te.',
      'Mwana na ngai alingaka nini to asalaka nini malamu? Alingi koyekola nini?',
      'Ntango nini ya mokolo ezalaka mpasi mpo na ye? Yango esalaka nini na boyekoli to na kosangana na ye?',
      'Lisalisi nini esalisaki ye na ndako to na kelasi? Ndenge nini toyebi yango?',
      'Mokano na biso ezali nini? Ntango nini mpe ndenge nini tokotala bokoli na ye?',
      'Nani akosala nini na nsima? Tokosolola lisusu ntango nini?',
      'Nalingi moto ya kobongola maloba mpe kopi na monɔkɔ na ngai. Monɔkɔ oyo nalingi ezali'],
    rw: ['Ikinyarwanda', 'Kwitegura inama ya IEP',
      'IEP ni gahunda y’uburezi yihariye y’umwana. Tubwire ibyo uzi ku mwana wawe. Ushobora kuvuga, kwandika, gushushanya cyangwa kuzana urugero.',
      'Ibyagaragaye ku ishuri', 'Ibisubizo by’ukuri ku nshuro ya mbere', 'Amagambo yasomwe neza mu munota', 'Ibisubizo by’ukuri ku bibazo byo kumva umwandiko nta bufasha', 'Imibare yakozwe neza ku nshuro ya mbere',
      'Ibi ni ibyagaragaye mu ishuri. Baza igihe n’uburyo buri gikorwa cyakozwe. Akarongo kagaragaza ko nta gisubizo gihari.',
      'Umwana wanjye akunda iki cyangwa akora iki neza? Arashaka kwiga iki?',
      'Ni ikihe gihe cy’umunsi kimugora? Bigira izihe ngaruka ku myigire ye cyangwa ku ruhare agira?',
      'Ni ubuhe bufasha bwamugiriye akamaro mu rugo cyangwa ku ishuri? Tubizi dute?',
      'Ni iyihe ntego tuzageraho? Tuzagenzura dute kandi ryari uko atera imbere?',
      'Ni nde uzakora iki nyuma y’inama? Tuzongera kuganira ryari?',
      'Nkeneye umusemuzi n’inyandiko mu rurimi rwanjye. Ururimi nifuza ni'],
    fa: ['دری / فارسی', 'آمادگی برای نشست برنامه آموزش فردی (IEP)',
      'برنامه آموزش فردی (IEP) برنامه‌ای متناسب با نیازهای کودک شماست. آنچه درباره فرزندتان می‌دانید با ما در میان بگذارید. می‌توانید صحبت کنید، بنویسید، نقاشی بکشید یا نمونه‌ای بیاورید.',
      'مشاهدات مدرسه', 'پاسخ‌های درست در تلاش اول', 'واژه‌های درست خوانده‌شده در دقیقه', 'پاسخ‌های درست درک مطلب بدون کمک', 'مسائل ریاضی درست در تلاش اول',
      'این‌ها مشاهدات کلاسی هستند. بپرسید هر فعالیت چه زمانی و چگونه انجام شده است. خط تیره یعنی نتیجه‌ای ثبت نشده است.',
      'فرزند من از چه چیزی لذت می‌برد یا چه کاری را خوب انجام می‌دهد؟ چه چیزی می‌خواهد یاد بگیرد؟',
      'کدام بخش روز برای او دشوار است؟ این موضوع چه اثری بر یادگیری یا مشارکت او دارد؟',
      'چه کمک‌هایی در خانه یا مدرسه مؤثر بوده است؟ از کجا می‌دانیم؟',
      'به سوی چه هدفی کار خواهیم کرد؟ پیشرفت را چگونه و چه زمانی بررسی می‌کنیم؟',
      'گام بعدی هر فرد چیست؟ چه زمانی دوباره گفت‌وگو می‌کنیم؟',
      'درخواست مترجم شفاهی و یک نسخه به زبان خودم دارم. زبان ترجیحی من'],
    rn: ['Kirundi', 'Kwitegurira inama ya IEP',
      'IEP ni porogaramu y’inyigisho yihariye y’umwana. Sangira natwe ivyo uzi ku mwana wawe. Urashobora kuvuga, kwandika, gushushanya canke kuzana akarorero.',
      'Ivyabonywe kw’ishure', 'Inyishu z’ukuri ku kugerageza kwa mbere', 'Amajambo yasomwe neza ku munota', 'Inyishu z’ukuri mu gutahura ata mfashanyo', 'Ibiharuro vyakozwe neza ku kugerageza kwa mbere',
      'Ibi ni ivyabonywe mu ishure. Baza ryari kandi gute buri gikorwa cakozwe. Akarongo gasigura ko ata cegeranyo gihari.',
      'Umwana wanje akunda iki canke akora iki neza? Ashaka kwiga iki?',
      'Ni ikihe gihe c’umusi kimugora? Bigira izihe ngaruka ku kwiga kwiwe canke ku ruhara rwiwe?',
      'Ni izihe mfashanyo zamufashije muhira canke kw’ishure? Tubizi gute?',
      'Ni iyihe ntumbero tuzokorerako? Tuzosuzuma gute kandi ryari iterambere ryiwe?',
      'Ni nde azokora iki hanyuma? Tuzosubira kuganira ryari?',
      'Nipfuza umusobanuzi n’icandiko mu rurimi rwanje. Ururimi nipfuza ni'],
    ps: ['پښتو', 'د فردي زده‌کړې پروګرام (IEP) ناستې ته چمتووالی',
      'IEP ستاسو د ماشوم لپاره ځانګړی تعلیمي پروګرام دی. هغه څه چې د خپل ماشوم په اړه پوهېږئ شریک کړئ. تاسو کولی شئ خبرې وکړئ، ولیکئ، انځور وباسئ یا یوه بېلګه راوړئ.',
      'د ښوونځي کتنې', 'په لومړۍ هڅه کې سم ځوابونه', 'په یوه دقیقه کې سم لوستل شوي ویي', 'بې له مرستې د پوهېدنې سم ځوابونه', 'په لومړۍ هڅه کې سم ریاضي پوښتنې',
      'دا د ټولګي کتنې دي. وپوښتئ چې هر فعالیت کله او څنګه ترسره شوی. لنډه کرښه مانا لري چې پایله نشته.',
      'زما ماشوم څه خوښوي یا څه په ښه توګه کوي؟ څه غواړي زده کړي؟',
      'د ورځې کومه برخه ورته سخته ده؟ دا د هغه پر زده‌کړه یا ګډون څه اغېز کوي؟',
      'کومو مرستو په کور یا ښوونځي کې ګټه کړې؟ موږ څنګه پوهېږو؟',
      'کوم هدف ته به کار کوو؟ پرمختګ به څنګه او کله ګورو؟',
      'بل ګام به څوک اخلي؟ کله به بیا خبرې وکړو؟',
      'زه ژباړونکی او په خپله ژبه کاپي غواړم. زما غوره ژبه ده'],
    uk: ['Українська', 'Підготовка до зустрічі щодо ІОП (IEP)',
      'IEP — це індивідуальна освітня програма для вашої дитини. Поділіться тим, що ви знаєте про свою дитину. Ви можете розповісти, написати, намалювати або принести приклад.',
      'Шкільні спостереження', 'Правильні відповіді з першої спроби', 'Слів прочитано правильно за хвилину', 'Правильні відповіді на розуміння тексту без допомоги', 'Приклади з математики, розв’язані з першої спроби',
      'Це класні спостереження. Запитайте, коли і як проводилася кожна вправа. Тире означає, що відповідних даних немає.',
      'Що подобається моїй дитині або що їй добре вдається? Чого вона хоче навчитися?',
      'Яка частина дня є найскладнішою? Як це впливає на навчання або участь дитини?',
      'Яка підтримка допомагає вдома чи в школі? Звідки ми це знаємо?',
      'Над якою метою ми працюватимемо? Як і коли перевірятимемо прогрес?',
      'Хто і що робитиме далі? Коли ми зустрінемося знову?',
      'Мені потрібен усний перекладач і копія моєю мовою. Моя бажана мова'],
    ru: ['Русский', 'Подготовка к встрече по ИОП (IEP)',
      'IEP — это индивидуальная образовательная программа. Расскажите о том, что вы знаете о своём ребёнке. Вы можете рассказать устно, написать, нарисовать или принести пример.',
      'Школьные наблюдения', 'Верные ответы с первой попытки', 'Слов прочитано верно за минуту', 'Верные ответы на понимание текста без помощи', 'Примеры по математике, решённые с первой попытки',
      'Это классные наблюдения. Спросите, когда и как выполнялось каждое задание. Прочерк означает, что данных нет.',
      'Что нравится моему ребёнку и что у него хорошо получается? Чему он хочет научиться?',
      'Какая часть дня даётся труднее всего? Как это влияет на обучение или участие?',
      'Какая поддержка помогает дома или в школе? Как мы это видим?',
      'К какой цели мы будем идти? Как и когда будем проверять прогресс?',
      'Кто и что сделает дальше? Когда мы снова поговорим?',
      'Мне нужен устный переводчик и копия на моём языке. Мой предпочтительный язык'],
    hi: ['हिन्दी', 'IEP बैठक की तैयारी',
      'IEP एक व्यक्तिगत शिक्षा कार्यक्रम है। अपने बच्चे के बारे में जो आप जानते हैं, वह साझा करें। आप बोलकर, लिखकर, चित्र बनाकर या कोई उदाहरण लाकर बता सकते हैं।',
      'स्कूल के अवलोकन', 'पहले प्रयास में सही उत्तर', 'प्रति मिनट सही पढ़े गए शब्द', 'बिना मदद समझ के सही उत्तर', 'पहले प्रयास में सही गणित सवाल',
      'ये कक्षा के अवलोकन हैं। पूछें कि प्रत्येक गतिविधि कब और कैसे की गई। डैश का अर्थ है कि परिणाम उपलब्ध नहीं है।',
      'मेरे बच्चे को क्या पसंद है या वह क्या अच्छा करता है? वह क्या सीखना चाहता है?',
      'दिन का कौन-सा हिस्सा कठिन है? इससे सीखने या भाग लेने पर क्या असर पड़ता है?',
      'घर या स्कूल में किन सहायताओं से मदद मिली है? हमें कैसे पता चलता है?',
      'हम किस लक्ष्य पर काम करेंगे? प्रगति की जाँच कब और कैसे करेंगे?',
      'आगे कौन क्या करेगा? हम दोबारा कब बात करेंगे?',
      'मुझे दुभाषिया और अपनी भाषा में प्रति चाहिए। मेरी पसंदीदा भाषा है'],
    bn: ['বাংলা', 'IEP সভার প্রস্তুতি',
      'IEP হলো একটি ব্যক্তিগতকৃত শিক্ষা কর্মসূচি। আপনার সন্তান সম্পর্কে আপনি যা জানেন তা জানান। আপনি বলে, লিখে, এঁকে বা উদাহরণ এনে শেয়ার করতে পারেন।',
      'স্কুলের পর্যবেক্ষণ', 'প্রথম চেষ্টায় সঠিক উত্তর', 'প্রতি মিনিটে সঠিকভাবে পড়া শব্দ', 'সাহায্য ছাড়া বোধগম্যতার সঠিক উত্তর', 'প্রথম চেষ্টায় সঠিক গণিত সমস্যা',
      'এগুলো শ্রেণিকক্ষের পর্যবেক্ষণ। প্রতিটি কাজ কখন ও কীভাবে করা হয়েছে তা জিজ্ঞাসা করুন। ড্যাশ মানে কোনো ফলাফল নেই।',
      'আমার সন্তান কী পছন্দ করে বা কী ভালো পারে? সে কী শিখতে চায়?',
      'দিনের কোন অংশটি কঠিন? এটি শেখা বা অংশগ্রহণে কীভাবে প্রভাব ফেলে?',
      'বাড়ি বা স্কুলে কোন সহায়তা কাজে এসেছে? আমরা কীভাবে জানি?',
      'আমরা কোন লক্ষ্যে কাজ করব? অগ্রগতি কখন ও কীভাবে যাচাই করব?',
      'এরপর কে কী করবে? আমরা আবার কবে কথা বলব?',
      'আমার একজন দোভাষী এবং আমার ভাষায় একটি কপি প্রয়োজন। আমার পছন্দের ভাষা'],
    ur: ['اردو', 'انفرادی تعلیمی پروگرام (IEP) کی میٹنگ کی تیاری',
      'IEP ایک انفرادی تعلیمی پروگرام ہے۔ اپنے بچے کے بارے میں جو آپ جانتے ہیں وہ شیئر کریں۔ آپ بول کر، لکھ کر، تصویر بنا کر یا مثال لا کر بتا سکتے ہیں۔',
      'اسکول کے مشاہدات', 'پہلی کوشش میں درست جوابات', 'فی منٹ درست پڑھے گئے الفاظ', 'بغیر مدد کے فہم کے درست جوابات', 'پہلی کوشش میں درست ریاضی کے سوالات',
      'یہ کمرہ جماعت کے مشاہدات ہیں۔ پوچھیں کہ ہر سرگرمی کب اور کیسے کی گئی۔ ڈیش کا مطلب ہے کہ نتیجہ دستیاب نہیں۔',
      'میرے بچے کو کیا پسند ہے یا وہ کیا اچھا کرتا ہے؟ وہ کیا سیکھنا چاہتا ہے؟',
      'دن کا کون سا حصہ مشکل ہے؟ اس کا سیکھنے یا شرکت پر کیا اثر پڑتا ہے؟',
      'گھر یا اسکول میں کن معاونتوں سے مدد ملی ہے؟ ہمیں کیسے معلوم ہوتا ہے؟',
      'ہم کس ہدف پر کام کریں گے؟ ہم پیش رفت کب اور کیسے جانچیں گے؟',
      'آگے کون کیا کرے گا؟ ہم دوبارہ کب بات کریں گے؟',
      'مجھے مترجم اور اپنی زبان میں کاپی چاہیے۔ میری ترجیحی زبان ہے'],
    ne: ['नेपाली', 'IEP बैठकको तयारी',
      'IEP व्यक्तिगत शिक्षा कार्यक्रम हो। आफ्नो बच्चाको बारेमा तपाईंलाई थाहा भएका कुरा साझा गर्नुहोस्। तपाईं बोलेर, लेखेर, चित्र बनाएर वा उदाहरण ल्याएर बताउन सक्नुहुन्छ।',
      'विद्यालयका अवलोकनहरू', 'पहिलो प्रयासमा सही उत्तरहरू', 'प्रति मिनेट सही पढिएका शब्दहरू', 'सहयोगबिना बुझाइका सही उत्तरहरू', 'पहिलो प्रयासमा सही गणित प्रश्नहरू',
      'यी कक्षाका अवलोकनहरू हुन्। प्रत्येक गतिविधि कहिले र कसरी गरियो सोध्नुहोस्। ड्यासको अर्थ नतिजा उपलब्ध छैन।',
      'मेरो बच्चालाई के मन पर्छ वा के राम्रो गर्छ? के सिक्न चाहन्छ?',
      'दिनको कुन भाग गाह्रो हुन्छ? यसले सिकाइ वा सहभागितामा कस्तो असर गर्छ?',
      'घर वा विद्यालयमा कुन सहयोगले मद्दत गर्‍यो? हामीलाई कसरी थाहा हुन्छ?',
      'हामी कुन लक्ष्यमा काम गर्नेछौँ? प्रगति कहिले र कसरी जाँच्नेछौँ?',
      'अब कसले के गर्नेछ? हामी फेरि कहिले कुरा गर्नेछौँ?',
      'मलाई दोभाषे र मेरो भाषामा प्रतिलिपि चाहिन्छ। मेरो मनपर्ने भाषा हो'],
    ko: ['한국어', '개별화 교육 계획(IEP) 회의 준비하기',
      'IEP는 학생 맞춤형 개별화 교육 계획입니다. 자녀에 대해 알고 계신 점을 함께 나누어 주세요. 말하거나, 쓰거나, 그리거나, 예시를 가져오셔도 됩니다.',
      '학교 관찰 기록', '첫 시도 정답 수', '분당 정확히 읽은 단어 수', '도움 없이 맞힌 독해 문항 수', '첫 시도에 맞힌 수학 연산 문항 수',
      '교실 관찰 기록입니다. 각 활동이 언제, 어떻게 진행되었는지 물어보세요. 대시(—)는 해당 결과가 없음을 뜻합니다.',
      '우리 아이가 좋아하거나 잘하는 것은 무엇인가요? 무엇을 배우고 싶어 하나요?',
      '하루 중 어느 시간이 가장 어렵나요? 학습이나 참여에 어떤 영향을 주나요?',
      '집이나 학교에서 어떤 지원이 도움이 되었나요? 어떻게 알 수 있나요?',
      '어떤 목표를 향해 함께 노력할까요? 언제, 어떻게 진전을 확인할까요?',
      '앞으로 누가 무엇을 맡게 되나요? 언제 다시 이야기 나눌까요?',
      '통역 서비스와 제 언어로 된 사본을 요청합니다. 희망 언어는'],
    tl: ['Tagalog', 'Paghahanda para sa aming pulong sa IEP',
      'Ang IEP ay isang indibidwal na programa sa edukasyon. Ibahagi ang nalalaman mo tungkol sa iyong anak. Maaari kang magsalita, magsulat, gumuhit, o magdala ng halimbawa.',
      'Mga obserbasyon sa paaralan', 'Mga tamang sagot sa unang subok', 'Mga salitang nabasa nang tama bawat minuto', 'Mga tamang sagot sa pag-unawa nang walang tulong', 'Mga tamang sagot sa matematika sa unang subok',
      'Mga obserbasyon ito sa silid-aralan. Itanong kung kailan at paano ginawa ang bawat gawain. Ang gitling ay nangangahulugang walang tugmang resulta.',
      'Ano ang kinagigiliwan o mahusay na nagagawa ng aking anak? Ano ang gusto niyang matutunan?',
      'Aling bahagi ng araw ang mahirap? Paano ito nakaaapekto sa pagkatuto o pakikilahok?',
      'Aling mga suporta ang nakatulong sa bahay o sa paaralan? Paano natin malalaman?',
      'Anong layunin ang pagtutulungan natin? Paano at kailan natin susuriin ang pag-unlad?',
      'Sino ang gagawa ng susunod na hakbang? Kailan tayo mag-uusap muli?',
      'Nais ko ng interpreter at kopya sa aking wika. Ang nais kong wika ay']
  };

  var MATH_TEXT = {
    en: ['Guided math pathway items correct on the first try', 'Guided math pathway current step (of 20)',
      'Ask which visual math model helps your child (blocks, number line, fraction bar, or balance scale) and which step to practice next together.'],
    es: ['Ejercicios del camino guiado de matemáticas correctos al primer intento', 'Paso actual del camino guiado de matemáticas (de 20)',
      'Pregunte qué modelo visual de matemáticas ayuda a su hijo o hija (bloques, recta numérica, barras de fracciones o balanza) y qué paso practicarán juntos después.'],
    fr: ['Exercices du parcours guidé de mathématiques réussis au premier essai', 'Étape actuelle du parcours guidé de mathématiques (sur 20)',
      'Demandez quel modèle visuel de mathématiques aide votre enfant (blocs, droite numérique, barres de fractions ou balance) et quelle étape pratiquer ensuite ensemble.'],
    pt: ['Itens do percurso guiado de matemática corretos na primeira tentativa', 'Etapa atual do percurso guiado de matemática (de 20)',
      'Pergunte qual modelo visual de matemática ajuda a criança (blocos, reta numérica, barras de frações ou balança) e qual etapa praticar a seguir juntos.'],
    ar: ['مسائل المسار الموجّه للرياضيات الصحيحة من المحاولة الأولى', 'الخطوة الحالية في المسار الموجّه للرياضيات (من 20)',
      'اسألوا أي نموذج بصري للرياضيات يساعد طفلكم (المكعبات أو خط الأعداد أو أشرطة الكسور أو الميزان) وأي خطوة سيتدرب عليها تاليًا.'],
    so: ['Su’aalaha waddada xisaabta la hagayo ee saxda ah isku daygii koowaad', 'Tallaabada hadda ee waddada xisaabta la hagayo (ka mid ah 20)',
      'Weydii qaabka muuqaalka xisaabta ee caawiya ilmahaaga (koorsooyinka tirada, xariiqda tirada, qaybaha jajabka, ama miisaanka) iyo tallaabadan xigta ee la wada laylin doono.'],
    sw: ['Maswali ya njia ya hisabati inayoongozwa yaliyojibiwa sahihi katika jaribio la kwanza', 'Hatua ya sasa ya njia ya hisabati inayoongozwa (kati ya 20)',
      'Uliza ni mfano upi wa kuona wa hisabati unaomsaidia mtoto wako (vitalu, mstari wa nambari, vipande vya sehemu, au mizani) na hatua ipi ya kufanya mazoezi pamoja baadaye.'],
    ht: ['Kesyon chemen matematik gide ki kòrèk nan premye esè a', 'Etap aktyèl nan chemen matematik gide a (sou 20)',
      'Mande ki modèl vizyèl matematik ki ede pitit ou (blòk, liy nimewo, ba fraksyon, oswa balans) ak ki etap pou nou pratike ansanm apre sa.'],
    vi: ['Câu hỏi lộ trình toán có hướng dẫn đúng ngay lần đầu', 'Bước hiện tại của lộ trình toán có hướng dẫn (trên 20)',
      'Hãy hỏi mô hình toán trực quan nào giúp ích cho con (khối số, trục số, thanh phân số hoặc cân thăng bằng) và bước tiếp theo cần luyện tập cùng nhau.'],
    zh: ['引导数学路径中首次答对的题数', '当前引导数学路径步骤（共 20 步）',
      '请询问哪种直观数学模型对孩子最有帮助（数块、数轴、分数条或天平），以及接下来可以一起练习哪一步。'],
    ln: ['Mituna ya nzela ya matematiki oyo etambwisami asali malamu mbala ya liboso', 'Etambe ya sika na nzela ya matematiki oyo etambwisami (na kati ya 20)',
      'Tuná elilingi nini ya matematiki esalisaka mwana na yo (mabanga ya motango, molongo ya mitango, biteni ya fraksio to emekeli) mpe etambe nini bokomeka elongo na nsima.'],
    rw: ['Ibibazo by’inzira y’imibare iyobowe byakozwe neza ku nshuro ya mbere', 'Intambwe igezweho mu nzira y’imibare iyobowe (muri 20)',
      'Baza uburyo bw’ishusho mu mibare bufasha umwana wawe (uduce tw’imibare, umurongo w’imibare, ibice by’imigabane cyangwa umunzani) n’intambwe ikurikira mwitozanya.'],
    fa: ['مسائل مسیر هدایت‌شده ریاضی درست در تلاش اول', 'گام فعلی در مسیر هدایت‌شده ریاضی (از ۲۰)',
      'بپرسید کدام مدل بصری ریاضی به فرزندتان کمک می‌کند (مکعب‌ها، خط اعداد، نوار کسر یا ترازو) و گام بعدی برای تمرین مشترک چیست.'],
    rn: ['Ibibazo vy’inzira y’ibiharuro iyobowe vyakozwe neza ku kugerageza kwa mbere', 'Intambwe igezweko mu nzira y’ibiharuro iyobowe (muri 20)',
      'Baza uburyo bw’ishusho mu biharuro bufasha umwana wawe (uduce tw’ibiharuro, umurongo w’ibiharuro, ibice vy’imigabane canke umunzani) n’intambwe ikurikira mwimenyereza hamwe.'],
    ps: ['د ریاضي لارښوود لارې پوښتنې چې په لومړۍ هڅه سمې شوې', 'د ریاضي لارښوود لارې اوسنی پړاو (له ۲۰ څخه)',
      'وپوښتئ چې د ریاضي کوم انځوریز ماډل ستاسو له ماشوم سره مرسته کوي (بلاکونه، د شمېرو کرښه، د کسر پټې یا تله) او بل کوم پړاو به یوځای تمرین کوئ.'],
    uk: ['Завдання керованого математичного маршруту, виконані з першої спроби', 'Поточний крок керованого математичного маршруту (із 20)',
      'Запитайте, яка наочна математична модель допомагає вашій дитині (блоки, числова пряма, смужки дробів або терези) та який крок варто потренувати разом далі.'],
    ru: ['Задания управляемого математического маршрута, выполненные с первой попытки', 'Текущий шаг управляемого математического маршрута (из 20)',
      'Спросите, какая наглядная математическая модель помогает вашему ребёнку (блоки, числовая прямая, полоски дробей или весы) и какой шаг потренировать вместе дальше.'],
    hi: ['मार्गदर्शित गणित पथ के पहले प्रयास में सही प्रश्न', 'मार्गदर्शित गणित पथ का वर्तमान चरण (20 में से)',
      'पूछें कि कौन-सा दृश्य गणित मॉडल आपके बच्चे की मदद करता है (ब्लॉक, संख्या रेखा, भिन्न पट्टियाँ या तराजू) और अगला कौन-सा चरण साथ में अभ्यास करना है।'],
    bn: ['নির্দেশিত গণিত পথের প্রথম চেষ্টায় সঠিক প্রশ্ন', 'নির্দেশিত গণিত পথের বর্তমান ধাপ (২০টির মধ্যে)',
      'জিজ্ঞাসা করুন কোন দৃশ্যমান গণিত মডেল আপনার সন্তানকে সাহায্য করে (ব্লক, সংখ্যারেখা, ভগ্নাংশের ফালি বা দাঁড়িপাল্লা) এবং পরের কোন ধাপ একসাথে অনুশীলন করবেন।'],
    ur: ['رہنمائی شدہ ریاضی کے راستے کے پہلی کوشش میں درست سوالات', 'رہنمائی شدہ ریاضی کے راستے کا موجودہ مرحلہ (20 میں سے)',
      'پوچھیں کہ ریاضی کا کون سا بصری ماڈل آپ کے بچے کی مدد کرتا ہے (بلاکس، عددی لکیر، کسر کی پٹیاں یا ترازو) اور اگلا کون سا مرحلہ ساتھ مشق کرنا ہے۔'],
    ne: ['मार्गदर्शित गणित मार्गका पहिलो प्रयासमा सही प्रश्नहरू', 'मार्गदर्शित गणित मार्गको हालको चरण (२० मध्ये)',
      'कुन दृश्य गणित मोडेलले तपाईंको बच्चालाई मद्दत गर्छ (ब्लक, संख्या रेखा, भिन्न पट्टी वा तराजु) र अर्को कुन चरण सँगै अभ्यास गर्ने हो सोध्नुहोस्।'],
    ko: ['단계별 수학 경로 첫 시도 정답 수', '현재 단계별 수학 경로 단계 (총 20단계 중)',
      '자녀에게 도움이 되는 시각적 수학 모델(수 모형, 수직선, 분수 막대 또는 양팔 저울)이 무엇인지, 다음에는 어떤 단계를 함께 연습하면 좋을지 물어보세요.'],
    tl: ['Mga aytem sa ginabayang landas ng matematika na tama sa unang subok', 'Kasalukuyang hakbang sa ginabayang landas ng matematika (mula sa 20)',
      'Itanong kung aling biswal na modelo sa matematika ang nakatutulong sa iyong anak (mga bloke, number line, fraction bar, o timbangan) at aling hakbang ang susunod na sasanayin nang magkasama.']
  };

  var RTL_LANGS = { ar: true, fa: true, ps: true, ur: true };
  function dirOf(lang) { return RTL_LANGS[lang] ? 'rtl' : 'ltr'; }
  var languages = Object.keys(TEXT).map(function (code) { return { code: code, name: TEXT[code][0], dir: dirOf(code) }; });
  function preview(language) {
    var code = typeof language === 'string' && Object.prototype.hasOwnProperty.call(TEXT, language) ? language : 'en';
    var entry = TEXT[code];
    return {
      code: code,
      name: entry[0],
      dir: dirOf(code),
      title: entry[1],
      intro: entry[2],
      note: entry[8],
      ask: entry[14]
    };
  }
  function count(x) { return Number.isSafeInteger(x) && x >= 0 && x <= 100000000; }
  function fraction(row) {
    return row && count(row.right) && count(row.total) && row.total && row.right <= row.total ? row.right + ' / ' + row.total : '—';
  }
  function stepOf20(x) {
    return Number.isSafeInteger(x) && x >= 1 && x <= 20 ? x + ' / 20' : '—';
  }
  function build(input, language) {
    var code = typeof language === 'string' && Object.prototype.hasOwnProperty.call(TEXT, language) ? language : 'en';
    var a = input || {}, values = [fraction(a.practice), count(a.wcpm) && a.wcpm <= 600 ? a.wcpm : '—', fraction(a.comprehension), fraction(a.math)];
    var mathRatio = fraction(a.mathPathway), mathStepText = stepOf20(a.mathStep);
    var hasMathPathway = mathRatio !== '—' || mathStepText !== '—';
    var cols = code === 'en' ? [code] : [code, 'en'];
    function pair(index, tag, cls) {
      return '<div class="pair ' + cls + '">' + cols.map(function (lang) {
        return '<' + tag + ' lang="' + lang + '" dir="' + dirOf(lang) + '">' +
          TEXT[lang][index] + '</' + tag + '>';
      }).join('') + '</div>';
    }
    function mathPair(index, tag, cls) {
      return '<div class="pair ' + cls + '">' + cols.map(function (lang) {
        return '<' + tag + ' lang="' + lang + '" dir="' + dirOf(lang) + '">' +
          MATH_TEXT[lang][index] + '</' + tag + '>';
      }).join('') + '</div>';
    }
    var mathRowsHtml = '';
    if (hasMathPathway) {
      if (mathRatio !== '—') mathRowsHtml += '<div class="row">' + mathPair(0, 'p', 'metric') + '<b lang="en" dir="ltr">' + mathRatio + '</b></div>';
      if (mathStepText !== '—') mathRowsHtml += '<div class="row">' + mathPair(1, 'p', 'metric') + '<b lang="en" dir="ltr">' + mathStepText + '</b></div>';
    }
    return '<!doctype html><html lang="' + code + '"' + (code === 'en' ? '' : (' dir="' + dirOf(code) + '"')) + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; connect-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + TEXT[code][1] + '</title><style>:root{color-scheme:light}@page{margin:12mm}body{font:1rem/1.4 system-ui,sans-serif;color:#142e3d;background:#fff;max-width:54rem;margin:1.5rem auto;padding:0 1rem;overflow-wrap:anywhere}' +
      '.pair{display:grid;grid-template-columns:repeat(' + cols.length + ',minmax(0,1fr));gap:1rem}p,h1,h2{margin:.24em 0}h1{font-size:1.4em}h2{font-size:1.06em;color:#10534a}' +
      'header{border-top:5px solid #14645d;padding-top:.4em}.row{display:grid;align-items:center;gap:1em;grid-template-columns:1fr auto;border-bottom:1px solid #b3c3c7}.row b{font-variant-numeric:tabular-nums;white-space:nowrap}' +
      '.note{font-size:.92em;color:#364f5e;margin:.45em 0}.question{font-weight:600;align-items:start;padding:.5em 0 1.95em;border-bottom:1px solid #55737e;break-inside:avoid}.ask{padding:.7em .8em;margin-top:1em;border:1px solid #14645d;break-inside:avoid;row-gap:0}.ask:after{content:"";grid-column:1/-1;min-height:1.6em;border-bottom:1px solid #55737e}' +
      '@media screen and (max-width:640px){.pair{grid-template-columns:1fr;gap:.15em}.question{padding-bottom:1em}}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,header,.row,.question,.ask{background:Canvas;color:CanvasText;border-color:CanvasText}}@media print{body{font-size:10.5pt;line-height:1.3;margin:0;padding:0;color:#000;background:#fff}h2,.note{color:#000}.row{break-inside:avoid}}</style></head>' +
      '<body><header>' + pair(1, 'h1', 'title') + pair(2, 'p', 'intro') + '</header><main>' +
      (a.sample === true ? '<p lang="en" dir="ltr"><strong>SAMPLE · ' + 'DEMO</strong></p>' : '') + pair(3, 'h2', 'label') +
      values.map(function (v, i) { return '<div class="row">' + pair(i + 4, 'p', 'metric') + '<b lang="en" dir="ltr">' + v + '</b></div>'; }).join('') +
      mathRowsHtml +
      pair(8, 'p', 'note') + (hasMathPathway ? mathPair(2, 'p', 'note') : '') +
      [9, 10, 11, 12, 13].map(function (i) { return pair(i, 'p', 'question'); }).join('') +
      pair(14, 'p', 'ask') + '</main></body></html>';
  }

  var api = { languages: languages, dirOf: dirOf, preview: preview, build: build };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloIepFamily = api;
})(typeof window !== 'undefined' ? window : globalThis);
