// The live lesson and the downloadable student file share one teaching sequence.
// A route selects an existing lesson ID. Only built-in examples supply the drawings.
(function (root) {
  'use strict';
  var browser = !(typeof module === 'object' && module.exports) && root && root.document;
  var di = browser ? root.AlloPacketMathInstruction : require('./packets_math_instruction.js');
  var bank = browser ? root.AlloPacketMathRoutines : require('./packets_math_routines.js');
  var mathModels = browser ? root.AlloPacketMathModels : require('./packets_math_models.js');
  var mathRender = browser ? root.AlloPacketMathRender : require('./packets_math_render.js');
  var models = mathModels();
  var verify = browser ? root.AlloPacketVerify : require('./packets_verify_core.js');
  var routines = bank.routines;

  // In an HTML document <svg> already establishes the SVG namespace.
  function shape(item, phase) { return bank.visual(item, phase).replace(' xmlns="http://www.w3.org/2000/svg"', ''); }
  function prepare(item, demo) {
    var drawing = {
      question: shape(item, 'question'), hint: shape(item, 'hint'), model: shape(item, 'model'),
      working: shape(item, 'working')
    };
    if (demo) {
      drawing.first = shape(item, 'first');
      drawing.second = shape(item, 'second');
    }
    return Object.assign({}, item, { drawing: drawing });
  }

  // Zero-network built-in home-language glossary & family notes (all 22 Packets home languages).
  var HOME_LANGS = {
    es: {
      code: 'es', voiceLang: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr',
      heading: 'Nota para la familia', glossHeading: 'Palabras clave',
      cuesHeading: 'Frases de apoyo',
      cues: {
        promptCue: 'Lee el problema en voz alta o mira el dibujo primero.',
        stepA: 'Paso A: Encuentra el primer grupo o la primera parte.',
        stepB: 'Paso B: Da el siguiente paso usando el modelo.',
        finishCue: 'Final: Da el total y explica cómo lo sabes.',
        speechHint: 'Voz en el dispositivo: pulse Escuchar (Alt+L) si hay una voz sin conexión.'
      },
      note: 'Esta práctica funciona sin internet, sin cuenta y sin IA. Pídale a su hijo o hija que explique cómo pensó en uno de los problemas usando sus propias palabras o un dibujo.',
      badge: 'Sin internet · Sin cuenta · Sin IA'
    },
    pt: {
      code: 'pt', voiceLang: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr',
      heading: 'Nota para a família', glossHeading: 'Palavras-chave',
      cuesHeading: 'Frases de apoio',
      cues: {
        promptCue: 'Leia o problema em voz alta ou observe o desenho primeiro.',
        stepA: 'Passo A: Encontre o primeiro grupo ou a primeira parte.',
        stepB: 'Passo B: Faça o próximo passo usando o modelo.',
        finishCue: 'Final: Diga o total e explique como você sabe.',
        speechHint: 'Voz no dispositivo: pressione Ouvir (Alt+L) se houver uma voz offline.'
      },
      note: 'Esta prática funciona sem internet, sem conta e sem IA. Peça para a criança explicar como pensou em um dos problemas com suas próprias palavras ou um desenho.',
      badge: 'Sem internet · Sem conta · Sem IA'
    },
    fr: {
      code: 'fr', voiceLang: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr',
      heading: 'Note pour la famille', glossHeading: 'Mots clés',
      cuesHeading: 'Phrases d’aide',
      cues: {
        promptCue: 'Lis le problème à voix haute ou regarde d’abord le dessin.',
        stepA: 'Étape A : Trouve le premier groupe ou la première partie.',
        stepB: 'Étape B : Passe à l’étape suivante avec le modèle.',
        finishCue: 'Final : Donne le résultat et explique comment tu sais.',
        speechHint: 'Voix de l’appareil : appuie sur Écouter (Alt+L) si une voix hors ligne est disponible.'
      },
      note: 'Cette pratique fonctionne hors ligne, sans compte et sans IA. Demandez à votre enfant d’expliquer sa démarche pour un problème avec ses propres mots ou un dessin.',
      badge: 'Hors ligne · Sans compte · Sans IA'
    },
    ar: {
      code: 'ar', voiceLang: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl',
      heading: 'ملاحظة للأسرة', glossHeading: 'كلمات مفتاحية',
      cuesHeading: 'خطوات مساعدة',
      cues: {
        promptCue: 'اقرأ المسألة بصوت مسموع أو انظر إلى الرسم أولاً.',
        stepA: 'الخطوة أ: أوجد المجموعة الأولى أو الجزء الأول.',
        stepB: 'الخطوة ب: انتقل إلى الخطوة التالية باستخدام النموذج.',
        finishCue: 'النهاية: اذكر الناتج واشرح كيف عرفت ذلك.',
        speechHint: 'صوت الجهاز: اضغط على استمع (Alt+L) إذا توفر صوت دون إنترنت.'
      },
      note: 'يعمل هذا التدريب بدون إنترنت وبدون حساب وبدون ذكاء اصطناعي. اطلب من طفلك أن يشرح طريقة حله لإحدى المسائل بكلماته الخاصة أو بالرسم.',
      badge: 'بدون إنترنت · بدون حساب · بدون ذكاء اصطناعي'
    },
    vi: {
      code: 'vi', voiceLang: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr',
      heading: 'Ghi chú cho gia đình', glossHeading: 'Từ khóa',
      cuesHeading: 'Câu gợi ý từng bước',
      cues: {
        promptCue: 'Đọc to bài toán hoặc nhìn hình vẽ trước.',
        stepA: 'Bước A: Tìm nhóm đầu tiên hoặc phần đầu tiên.',
        stepB: 'Bước B: Làm bước tiếp theo dựa vào mô hình.',
        finishCue: 'Kết thúc: Nêu tổng và giải thích cách em biết.',
        speechHint: 'Giọng đọc trên máy: nhấn Nghe (Alt+L) nếu thiết bị có giọng đọc ngoại tuyến.'
      },
      note: 'Bài luyện tập này chạy ngoại tuyến, không cần tài khoản và không dùng AI. Hãy nhờ con giải thích cách làm một bài toán bằng lời của mình hoặc bằng hình vẽ.',
      badge: 'Không internet · Không tài khoản · Không AI'
    },
    zh: {
      code: 'zh', voiceLang: 'zh', name: 'Chinese', nativeName: '简体中文', dir: 'ltr',
      heading: '家长说明', glossHeading: '关键词',
      cuesHeading: '分步提示句',
      cues: {
        promptCue: '先大声读题，或者先看图。',
        stepA: '步骤 A：先找出第一组或第一部分。',
        stepB: '步骤 B：借助图示完成下一步。',
        finishCue: '完成：说出答案，并解释你是怎么知道的。',
        speechHint: '设备语音：如果本机有离线语音，请按“朗读”（Alt+L）。'
      },
      note: '本练习无需联网、无需账号，也不使用人工智能。请让孩子用自己的话或画图讲解其中一道题的思路。',
      badge: '离线 · 无需账号 · 无 AI'
    },
    so: {
      code: 'so', voiceLang: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr',
      heading: 'Fariin qoyska', glossHeading: 'Erayo muhiim ah',
      cuesHeading: 'Tallaabooyinka caawinta',
      cues: {
        promptCue: 'Kor u akhri su’aasha ama marka hore eeg sawirka.',
        stepA: 'Tallaabada A: Hel kooxda ama qaybta koowaad.',
        stepB: 'Tallaabada B: Adeegso qaabka si aad u samayso tallaabada xigta.',
        finishCue: 'Dhammaad: Sheeg wadarta oo sharax sida aad ku ogaatay.',
        speechHint: 'Codka qalabka: riix Dhagayso (Alt+L) haddii cod offline ah jiro.'
      },
      note: 'Tababarkan wuxuu shaqeeyaa internet la’aan, akoon la’aan, iyo AI la’aan. Ka codso ilmahaaga inuu ku sharaxo xalka hal su’aal erayadiisa ama sawir.',
      badge: 'Internet la’aan · Akoon la’aan · AI la’aan'
    },
    ht: {
      code: 'ht', voiceLang: 'ht', name: 'Haitian Creole', nativeName: 'Kreyòl ayisyen', dir: 'ltr',
      heading: 'Nòt pou fanmi an', glossHeading: 'Mo kle yo',
      cuesHeading: 'Etap pou ede',
      cues: {
        promptCue: 'Li pwoblèm nan awotvwa oswa gade desen an anvan.',
        stepA: 'Etap A: Jwenn premye gwoup la oswa premye pati a.',
        stepB: 'Etap B: Fè pwochen etap la ak modèl la.',
        finishCue: 'Finisman: Bay total la epi eksplike kijan ou konnen.',
        speechHint: 'Vwa aparèy la: peze Koute (Alt+L) si gen yon vwa san entènèt.'
      },
      note: 'Pratik sa a mache san entènèt, san kont, epi san IA. Mande pitit ou a eksplike kijan li rezoud youn nan pwoblèm yo ak pwòp mo li oswa ak yon desen.',
      badge: 'San entènèt · San kont · San IA'
    },
    sw: {
      code: 'sw', voiceLang: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr',
      heading: 'Ujumbe kwa familia', glossHeading: 'Maneno muhimu',
      cuesHeading: 'Hatua za msaada',
      cues: {
        promptCue: 'Soma swali kwa sauti au angalia picha kwanza.',
        stepA: 'Hatua A: Tafuta kundi la kwanza au sehemu ya kwanza.',
        stepB: 'Hatua B: Fanya hatua inayofuata ukitumia mfano.',
        finishCue: 'Mwisho: Toa jumla na eleza jinsi unavyojua.',
        speechHint: 'Sauti ya kifaa: bonyeza Sikiliza (Alt+L) kama sauti ya nje ya mtandao ipo.'
      },
      note: 'Mazoezi haya hufanya kazi bila intaneti, bila akaunti, na bila AI. Mwombe mtoto wako aeleze alivyofikiria swali moja kwa maneno yake au mchoro.',
      badge: 'Bila intaneti · Bila akaunti · Bila AI'
    },
    fa: {
      code: 'fa', voiceLang: 'fa', name: 'Dari / Farsi', nativeName: 'دری / فارسی', dir: 'rtl',
      heading: 'یادداشت برای خانواده', glossHeading: 'واژه‌های کلیدی',
      cuesHeading: 'مراحل راهنما',
      cues: {
        promptCue: 'مسئله را با صدای بلند بخوانید یا ابتدا به تصویر نگاه کنید.',
        stepA: 'گام الف: اولین گروه یا بخش اول را پیدا کنید.',
        stepB: 'گام ب: با کمک مدل مرحله بعدی را انجام دهید.',
        finishCue: 'پایان: پاسخ کل را بگویید و توضیح دهید چگونه فهمیدید.',
        speechHint: 'صدای دستگاه: اگر صدای آفلاین دارد، گزینه گوش دادن (Alt+L) را بزنید.'
      },
      note: 'این تمرین بدون اینترنت، بدون حساب کاربری و بدون هوش مصنوعی کار می‌کند. از فرزندتان بخواهید روش حل یک مسئله را با کلمات خود یا با نقاشی توضیح دهد.',
      badge: 'بدون اینترنت · بدون حساب · بدون هوش مصنوعی'
    },
    ln: {
      code: 'ln', voiceLang: 'ln', name: 'Lingala', nativeName: 'Lingála', dir: 'ltr',
      heading: 'Mokanda mpo na libota', glossHeading: 'Maloba ya ntina',
      cuesHeading: 'Bitambe ya lisalisi',
      cues: {
        promptCue: 'Tángá motuna na mongongo makasi to talá elilingi liboso.',
        stepA: 'Etambe A: Luká etuluku ya liboso to eteni ya liboso.',
        stepB: 'Etambe B: Salá etambe elandi na lisalisi ya ndakisa.',
        finishCue: 'Nsuka: Pesá motuya mobimba mpe limbolá ndenge oyebi.',
        speechHint: 'Mongongo ya esaleli: finá Yoka (Alt+L) soki mongongo ya offline ezali.'
      },
      note: 'Momekano oyo esalaka kozanga internet, kozanga kɔnti, mpe kozanga AI. Sɛngá mwana na yo alimbola ndenge asali motuna moko na maloba na ye to elilingi.',
      badge: 'Kozanga internet · Kozanga kɔnti · Kozanga AI'
    },
    rw: {
      code: 'rw', voiceLang: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr',
      heading: 'Ubutumwa ku muryango', glossHeading: 'Amagambo y’ingenzi',
      cuesHeading: 'Intambwe zifasha',
      cues: {
        promptCue: 'Soma ikibazo mu ijwi riranguruye cyangwa ubanze urebe ishusho.',
        stepA: 'Intambwe A: Shaka itsinda rya mbere cyangwa igice cya mbere.',
        stepB: 'Intambwe B: Kora intambwe ikurikira wifashishije icyitegererezo.',
        finishCue: 'Isoza: Tanga igiteranyo kandi usobanure uko wabimenye.',
        speechHint: 'Ijwi ry’igikoresho: kanda Umva (Alt+L) niba hari ijwi ridakenera interineti.'
      },
      note: 'Uyu mwitozo ukora nta interineti, nta konti, kandi nta AI. Saba umwana wawe gusobanura uko yakoze ikibazo kimwe akoresheje amagambo ye cyangwa ishusho.',
      badge: 'Nta interineti · Nta konti · Nta AI'
    },
    rn: {
      code: 'rn', voiceLang: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr',
      heading: 'Ubutumwa ku muryango', glossHeading: 'Amajambo ngenderwako',
      cuesHeading: 'Intambwe zo gufasha',
      cues: {
        promptCue: 'Soma ikibazo n’ijwi riranguruye canke ubanze urabe igicapo.',
        stepA: 'Intambwe A: Rondera umugwi wa mbere canke igice ca mbere.',
        stepB: 'Intambwe B: Kora intambwe ikurikira ukoresheje akarorero.',
        finishCue: 'Iherezo: Tanga igitigiri cose hanyuma usigure uko wabimenye.',
        speechHint: 'Ijwi ry’icuma: fyonda Umviriza (Alt+L) nimba hari ijwi ryo hanze ya internet.'
      },
      note: 'Uyu mwimenyerezo ukora ata internet, ata konte, kandi ata AI. Saba umwana wawe asigure uko yatoye ikibazo kimwe mu majambo yiwe canke mu gicapo.',
      badge: 'Ata internet · Ata konte · Ata AI'
    },
    ps: {
      code: 'ps', voiceLang: 'ps', name: 'Pashto', nativeName: 'پښتو', dir: 'rtl',
      heading: 'د کورنۍ لپاره یادښت', glossHeading: 'مهمې کلمې',
      cuesHeading: 'د مرستې ګامونه',
      cues: {
        promptCue: 'پوښتنه په لوړ غږ ولولئ یا لومړی انځور ته وګورئ.',
        stepA: 'الف ګام: لومړۍ ډله یا لومړۍ برخه ومومئ.',
        stepB: 'ب ګام: د بېلګې په مرسته بل ګام ترسره کړئ.',
        finishCue: 'پای: ټولیزه پایله ووایئ او تشریح کړئ چې څنګه پوه شوئ.',
        speechHint: 'د آلې غږ: که آفلاین غږ شته، واورئ (Alt+L) کېکاږئ.'
      },
      note: 'دا تمرین بې انټرنټه، بې حسابه او بې مصنوعي ځیرکتیا کار کوي. له خپل ماشوم وغواړئ چې د یوې پوښتنې حل په خپلو خبرو یا انځور تشریح کړي.',
      badge: 'بې انټرنټه · بې حسابه · بې AI'
    },
    uk: {
      code: 'uk', voiceLang: 'uk', name: 'Ukrainian', nativeName: 'Українська', dir: 'ltr',
      heading: 'Нотатка для родини', glossHeading: 'Ключові слова',
      cuesHeading: 'Кроки підказки',
      cues: {
        promptCue: 'Прочитай задачу вголос або спершу подивись на малюнок.',
        stepA: 'Крок A: Знайди першу групу або першу частину.',
        stepB: 'Крок B: Зроби наступний крок за моделлю.',
        finishCue: 'Фінал: Назви загальний результат і поясни, як ти дізнався.',
        speechHint: 'Голос пристрою: натисніть Прослухати (Alt+L), якщо є офлайн-голос.'
      },
      note: 'Ця практика працює без інтернету, без облікового запису й без ШІ. Попросіть дитину пояснити розв’язання однієї задачі своїми словами або малюнком.',
      badge: 'Без інтернету · Без акаунта · Без ШІ'
    },
    ru: {
      code: 'ru', voiceLang: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr',
      heading: 'Заметка для семьи', glossHeading: 'Ключевые слова',
      cuesHeading: 'Подсказки по шагам',
      cues: {
        promptCue: 'Прочитай задачу вслух или сначала посмотри на рисунок.',
        stepA: 'Шаг A: Найди первую группу или первую часть.',
        stepB: 'Шаг B: Сделай следующий шаг по модели.',
        finishCue: 'Итог: Назови общий ответ и объясни, как ты узнал.',
        speechHint: 'Голос устройства: нажмите Слушать (Alt+L), если доступен офлайн-голос.'
      },
      note: 'Эта практика работает без интернета, без учётной записи и без ИИ. Попросите ребёнка объяснить ход решения одной задачи своими словами или рисунком.',
      badge: 'Без интернета · Без аккаунта · Без ИИ'
    },
    hi: {
      code: 'hi', voiceLang: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr',
      heading: 'परिवार के लिए नोट', glossHeading: 'मुख्य शब्द',
      cuesHeading: 'सहायता के चरण',
      cues: {
        promptCue: 'प्रश्न को ज़ोर से पढ़ें या पहले चित्र देखें।',
        stepA: 'चरण A: पहला समूह या पहला भाग खोजें।',
        stepB: 'चरण B: मॉडल की मदद से अगला चरण करें।',
        finishCue: 'अंत: कुल उत्तर बताएं और समझाएं कि आपको कैसे पता चला।',
        speechHint: 'डिवाइस की आवाज़: यदि ऑफ़लाइन आवाज़ उपलब्ध हो तो सुनें (Alt+L) दबाएँ।'
      },
      note: 'यह अभ्यास बिना इंटरनेट, बिना खाते और बिना AI के चलता है। अपने बच्चे से कहें कि वह किसी एक प्रश्न की सोच अपने शब्दों या चित्र से समझाए।',
      badge: 'बिना इंटरनेट · बिना खाता · बिना AI'
    },
    bn: {
      code: 'bn', voiceLang: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr',
      heading: 'পরিবারের জন্য নোট', glossHeading: 'মূল শব্দাবলি',
      cuesHeading: 'সহায়ক ধাপ',
      cues: {
        promptCue: 'সমস্যাটি জোরে পড়ো বা আগে ছবিটি দেখো।',
        stepA: 'ধাপ A: প্রথম দল বা প্রথম অংশটি খুঁজে বের করো।',
        stepB: 'ধাপ B: মডেল ব্যবহার করে পরের ধাপটি করো।',
        finishCue: 'শেষ: মোট উত্তর বলো এবং কীভাবে জানলে তা ব্যাখ্যা করো।',
        speechHint: 'ডিভাইসের কণ্ঠস্বর: অফলাইন কণ্ঠ থাকলে শুনুন (Alt+L) চাপুন।'
      },
      note: 'এই অনুশীলনটি ইন্টারনেট, অ্যাকাউন্ট ও AI ছাড়াই কাজ করে। আপনার সন্তানকে নিজের ভাষায় বা ছবি এঁকে একটি সমস্যার সমাধান ব্যাখ্যা করতে বলুন।',
      badge: 'ইন্টারনেট ছাড়া · অ্যাকাউন্ট ছাড়া · AI ছাড়া'
    },
    ur: {
      code: 'ur', voiceLang: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl',
      heading: 'خاندان کے لیے نوٹ', glossHeading: 'اہم الفاظ',
      cuesHeading: 'مددگار مراحل',
      cues: {
        promptCue: 'سوال بلند آواز سے پڑھیں یا پہلے تصویر دیکھیں۔',
        stepA: 'مرحلہ الف: پہلا گروپ یا پہلا حصہ تلاش کریں۔',
        stepB: 'مرحلہ ب: ماڈل کی مدد سے اگلا قدم اٹھائیں۔',
        finishCue: 'اختتام: کل جواب بتائیں اور وضاحت کریں کہ آپ کو کیسے پتا چلا۔',
        speechHint: 'ڈیوائس کی آواز: اگر آف لائن آواز موجود ہو تو سنیں (Alt+L) دبائیں۔'
      },
      note: 'یہ مشق بغیر انٹرنیٹ، بغیر اکاؤنٹ اور بغیر مصنوعی ذہانت کے کام کرتی ہے۔ اپنے بچے سے کہیں کہ وہ کسی ایک سوال کا طریقہ اپنے الفاظ یا تصویر سے بیان کرے۔',
      badge: 'بغیر انٹرنیٹ · بغیر اکاؤنٹ · بغیر AI'
    },
    ne: {
      code: 'ne', voiceLang: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr',
      heading: 'परिवारका लागि सन्देश', glossHeading: 'मुख्य शब्दहरू',
      cuesHeading: 'सहयोगी चरणहरू',
      cues: {
        promptCue: 'प्रश्न ठूलो स्वरमा पढ्नुहोस् वा पहिले चित्र हेर्नुहोस्।',
        stepA: 'चरण A: पहिलो समूह वा पहिलो भाग पत्ता लगाउनुहोस्।',
        stepB: 'चरण B: नमुना प्रयोग गरेर अर्को चरण गर्नुहोस्।',
        finishCue: 'अन्त्य: जम्मा उत्तर भन्नुहोस् र कसरी थाहा पाउनुभयो व्याख्या गर्नुहोस्।',
        speechHint: 'उपकरणको आवाज: अफलाइन आवाज भएमा सुन्नुहोस् (Alt+L) थिच्नुहोस्।'
      },
      note: 'यो अभ्यास इन्टरनेट, खाता र AI बिना चल्छ। आफ्नो बच्चालाई एउटा प्रश्नको समाधान आफ्नै शब्द वा चित्रमा बुझाउन भन्नुहोस्।',
      badge: 'इन्टरनेट बिना · खाता बिना · AI बिना'
    },
    ko: {
      code: 'ko', voiceLang: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr',
      heading: '가정 안내', glossHeading: '핵심 단어',
      cuesHeading: '단계별 도움말',
      cues: {
        promptCue: '문제를 소리 내어 읽거나 그림을 먼저 살펴보세요.',
        stepA: '단계 A: 첫 번째 묶음이나 첫 부분을 찾으세요.',
        stepB: '단계 B: 그림 모델을 이용해 다음 단계를 해 보세요.',
        finishCue: '마무리: 전체 답을 말하고 어떻게 알았는지 설명해 보세요.',
        speechHint: '기기 음성: 오프라인 음성이 있으면 듣기(Alt+L)를 누르세요.'
      },
      note: '이 연습은 인터넷, 계정, AI 없이 작동합니다. 아이가 문제 하나를 자신의 말이나 그림으로 어떻게 풀었는지 설명해 보게 해 주세요.',
      badge: '오프라인 · 계정 없음 · AI 없음'
    },
    tl: {
      code: 'tl', voiceLang: 'tl', name: 'Tagalog', nativeName: 'Tagalog', dir: 'ltr',
      heading: 'Paalala para sa pamilya', glossHeading: 'Mahahalagang salita',
      cuesHeading: 'Gabay na hakbang',
      cues: {
        promptCue: 'Basahin nang malakas ang tanong o tingnan muna ang larawan.',
        stepA: 'Hakbang A: Hanapin ang unang pangkat o unang bahagi.',
        stepB: 'Hakbang B: Gawin ang susunod na hakbang gamit ang modelo.',
        finishCue: 'Wakas: Ibigay ang kabuuan at ipaliwanag kung paano mo nalaman.',
        speechHint: 'Boses ng device: pindutin ang Makinig (Alt+L) kung may offline na boses.'
      },
      note: 'Gumagana ang pagsasanay na ito nang walang internet, walang account, at walang AI. Hilingin sa iyong anak na ipaliwanag ang solusyon sa isang tanong gamit ang sariling salita o guhit.',
      badge: 'Walang internet · Walang account · Walang AI'
    }
  };
  var MATH_GLOSSARY = {
    ones: { es: 'unidades', pt: 'unidades', fr: 'unités', ar: 'آحاد', vi: 'hàng đơn vị', zh: '个位', so: 'hal-hal', ht: 'inite', sw: 'mamoja', fa: 'یکان', ln: 'mɔkɔ-mɔkɔ', rw: 'ibinyabumwe', rn: 'ibiharuro vy’ubumwe', ps: 'یووالی', uk: 'одиниці', ru: 'единицы', hi: 'इकाई', bn: 'একক', ur: 'اکائی', ne: 'एकाइ', ko: '일의 자리', tl: 'isahan' },
    tens: { es: 'decenas', pt: 'dezenas', fr: 'dizaines', ar: 'عشرات', vi: 'hàng chục', zh: '十位', so: 'tobanley', ht: 'dizèn', sw: 'makumi', fa: 'دهگان', ln: 'zomi-zomi', rw: 'ibinyacumi', rn: 'ibiharuro vy’icumi', ps: 'لسګوني', uk: 'десятки', ru: 'десятки', hi: 'दहाई', bn: 'দশক', ur: 'دہائی', ne: 'दशक', ko: '십의 자리', tl: 'sampuan' },
    count: { es: 'contar', pt: 'contar', fr: 'compter', ar: 'عدّ', vi: 'đếm', zh: '数一数', so: 'tiri', ht: 'konte', sw: 'hesabu', fa: 'شمردن', ln: 'tángá', rw: 'bara', rn: 'harura', ps: 'شمېرل', uk: 'лічити', ru: 'считать', hi: 'गिनना', bn: 'গোনা', ur: 'گننا', ne: 'गन्नु', ko: '세기', tl: 'bilangin' },
    sum: { es: 'suma', pt: 'soma', fr: 'somme', ar: 'مجموع', vi: 'tổng', zh: '和', so: 'wadar', ht: 'sòm', sw: 'jumla', fa: 'مجموع', ln: 'bosangisi', rw: 'igiteranyo', rn: 'igiteranyo', ps: 'مجموعه', uk: 'сума', ru: 'сумма', hi: 'योग', bn: 'যোগফল', ur: 'مجموعہ', ne: 'योगफल', ko: '합', tl: 'kabuuan' },
    difference: { es: 'diferencia', pt: 'diferença', fr: 'différence', ar: 'الفرق', vi: 'hiệu', zh: '差', so: 'farqi', ht: 'diferans', sw: 'tofauti', fa: 'تفاوت', ln: 'bokeseni', rw: 'ikinyuranyo', rn: 'itandukaniro', ps: 'توپیر', uk: 'різниця', ru: 'разность', hi: 'अंतर', bn: 'বিয়োগফল', ur: 'فرق', ne: 'अन्तर', ko: '차', tl: 'pagkakaiba' },
    total: { es: 'total', pt: 'total', fr: 'total', ar: 'المجموع الكلي', vi: 'tất cả', zh: '总数', so: 'wadarta guud', ht: 'total', sw: 'jumla yote', fa: 'جمع کل', ln: 'mobimba', rw: 'igiteranyo cyose', rn: 'vyose hamwe', ps: 'ټولټال', uk: 'усього', ru: 'всего', hi: 'कुल', bn: 'মোট', ur: 'کل', ne: 'जम्मा', ko: '전체', tl: 'kabuuang bilang' },
    equal: { es: 'igual', pt: 'igual', fr: 'égal', ar: 'متساوٍ', vi: 'bằng nhau', zh: '相等', so: 'isle’eg', ht: 'egal', sw: 'sawa', fa: 'مساوی', ln: 'kokokana', rw: 'bingana', rn: 'bingana', ps: 'مساوي', uk: 'рівний', ru: 'равный', hi: 'बराबर', bn: 'সমান', ur: 'برابر', ne: 'बराबर', ko: '같다', tl: 'pantay' },
    group: { es: 'grupo', pt: 'grupo', fr: 'groupe', ar: 'مجموعة', vi: 'nhóm', zh: '组', so: 'koox', ht: 'gwoup', sw: 'kundi', fa: 'گروه', ln: 'etuluku', rw: 'itsinda', rn: 'umugwi', ps: 'ډله', uk: 'група', ru: 'группа', hi: 'समूह', bn: 'দল', ur: 'گروپ', ne: 'समूह', ko: '묶음', tl: 'pangkat' },
    share: { es: 'repartir', pt: 'repartir', fr: 'partager', ar: 'توزيع', vi: 'chia đều', zh: '平分', so: 'wadaag', ht: 'pataje', sw: 'gawanya sawa', fa: 'تقسیم برابر', ln: 'kabola', rw: 'gusaranganya', rn: 'gusangira', ps: 'وېشل', uk: 'поділити порівну', ru: 'разделить поровну', hi: 'बराबर बाँटना', bn: 'সমান ভাগে ভাগ', ur: 'برابر بانٹنا', ne: 'बराबर बाँड्नु', ko: '똑같이 나누기', tl: 'hatiin nang pantay' },
    remainder: { es: 'sobrante / resto', pt: 'resto', fr: 'reste', ar: 'الباقي', vi: 'phần dư', zh: '余数', so: 'haraaga', ht: 'rès', sw: 'baki', fa: 'باقیمانده', ln: 'ndambo etikali', rw: 'igisigara', rn: 'igisigaye', ps: 'پاتې شونی', uk: 'остача', ru: 'остаток', hi: 'शेषफल', bn: 'ভাগশেষ', ur: 'باقی', ne: 'शेष', ko: '나머지', tl: 'natira' },
    fraction: { es: 'fracción', pt: 'fração', fr: 'fraction', ar: 'كسر', vi: 'phân số', zh: '分数', so: 'jajab', ht: 'fraksyon', sw: 'sehemu', fa: 'کسر', ln: 'eteni ya motuya', rw: 'imigabane', rn: 'igice', ps: 'کسر', uk: 'дріб', ru: 'дробь', hi: 'भिन्न', bn: 'ভগ্নাংশ', ur: 'کسر', ne: 'भिन्न', ko: '분수', tl: 'praksyon' },
    numerator: { es: 'numerador (arriba)', pt: 'numerador (em cima)', fr: 'numérateur (en haut)', ar: 'البسط (الأعلى)', vi: 'tử số (trên)', zh: '分子', so: 'kor-tiro (sare)', ht: 'nimeratè (anwo)', sw: 'kiasi (juu)', fa: 'صورت کسر (بالا)', ln: 'motuya ya likolo', rw: 'igabanywa (hejuru)', rn: 'igiharuro co hejuru', ps: 'صورت (پورته)', uk: 'чисельник (зверху)', ru: 'числитель (сверху)', hi: 'अंश (ऊपर)', bn: 'লব (উপরে)', ur: 'شمار کنندہ (اوپر)', ne: 'अंश (माथि)', ko: '분자 (위)', tl: 'numerator (itaas)' },
    denominator: { es: 'denominador (abajo)', pt: 'denominador (em baixo)', fr: 'dénominateur (en bas)', ar: 'المقام (الأسفل)', vi: 'mẫu số (dưới)', zh: '分母', so: 'hoos-tiro (hoose)', ht: 'denominatè (anba)', sw: 'asili (chini)', fa: 'مخرج کسر (پایین)', ln: 'motuya ya nse', rw: 'igabanya (hasi)', rn: 'igiharuro co hasi', ps: 'مخرج (لاندې)', uk: 'знаменник (знизу)', ru: 'знаменатель (снизу)', hi: 'हर (नीचे)', bn: 'হর (নিচে)', ur: 'نسب نما (نیچے)', ne: 'हर (तल)', ko: '분모 (아래)', tl: 'denominator (ibaba)' },
    half: { es: 'mitad (1/2)', pt: 'metade (1/2)', fr: 'moitié (1/2)', ar: 'نصف (1/2)', vi: 'một nửa (1/2)', zh: '一半 (1/2)', so: 'badh (1/2)', ht: 'mwatye (1/2)', sw: 'nusu (1/2)', fa: 'نصف (1/2)', ln: 'ndambo (1/2)', rw: 'igice (1/2)', rn: 'igice (1/2)', ps: 'نیم (1/2)', uk: 'половина (1/2)', ru: 'половина (1/2)', hi: 'आधा (1/2)', bn: 'অর্ধেক (1/2)', ur: 'آدھا (1/2)', ne: 'आधा (1/2)', ko: '절반 (1/2)', tl: 'kalahati (1/2)' },
    quarter: { es: 'cuarto (1/4)', pt: 'quarto (1/4)', fr: 'quart (1/4)', ar: 'ربع (1/4)', vi: 'một phần tư (1/4)', zh: '四分之一 (1/4)', so: 'rubuc (1/4)', ht: 'ka (1/4)', sw: 'robo (1/4)', fa: 'یک‌چهارم (1/4)', ln: 'eteni moko na minei (1/4)', rw: 'kimwe cya kane (1/4)', rn: 'ica kane (1/4)', ps: 'څلورمه برخه (1/4)', uk: 'чверть (1/4)', ru: 'четверть (1/4)', hi: 'चौथाई (1/4)', bn: 'এক চতুর্থাংশ (1/4)', ur: 'چوتھائی (1/4)', ne: 'चौथाइ (1/4)', ko: '사분의 일 (1/4)', tl: 'sangkapat (1/4)' },
    decimal: { es: 'decimal', pt: 'decimal', fr: 'décimal', ar: 'عدد عشري', vi: 'số thập phân', zh: '小数', so: 'tobanle', ht: 'desimal', sw: 'desimali', fa: 'اعشاری', ln: 'motuya ya moke', rw: 'igice cy’icumi', rn: 'igiharuro c’ibice', ps: 'اعشاريه', uk: 'десятковий дріб', ru: 'десятичная дробь', hi: 'दशमलव', bn: 'দশমিক', ur: 'اعشاریہ', ne: 'दशमलव', ko: '소수', tl: 'desimal' },
    percent: { es: 'porcentaje (%)', pt: 'porcentagem (%)', fr: 'pourcentage (%)', ar: 'نسبة مئوية (%)', vi: 'phần trăm (%)', zh: '百分数 (%)', so: 'boqolkiiba (%)', ht: 'pousantaj (%)', sw: 'asilimia (%)', fa: 'درصد (%)', ln: 'na mokama (%)', rw: 'ijanisha (%)', rn: 'ibice kw’ijana (%)', ps: 'سلنه (%)', uk: 'відсоток (%)', ru: 'процент (%)', hi: 'प्रतिशत (%)', bn: 'শতাংশ (%)', ur: 'فیصد (%)', ne: 'प्रतिशत (%)', ko: '백분율 (%)', tl: 'porsiyento (%)' },
    tenths: { es: 'décimos', pt: 'décimos', fr: 'dixièmes', ar: 'أعشار', vi: 'phần mười', zh: '十分位', so: 'toban-qayb', ht: 'dizyèm', sw: 'sehemu ya kumi', fa: 'دهم', ln: 'eteni ya zomi', rw: 'icumi-gice', rn: 'ica cumi', ps: 'لسمه برخه', uk: 'десяті', ru: 'десятые', hi: 'दशांश', bn: 'দশমাংশ', ur: 'دسواں حصہ', ne: 'दशांश', ko: '소수 첫째 자리', tl: 'ikasampu' },
    hundredths: { es: 'centésimos', pt: 'centésimos', fr: 'centièmes', ar: 'أجزاء من مئة', vi: 'phần trăm', zh: '百分位', so: 'boqol-qayb', ht: 'santyèm', sw: 'sehemu ya mia', fa: 'صدم', ln: 'eteni ya nkama', rw: 'ijana-gice', rn: 'ica ijana', ps: 'سلمه برخه', uk: 'соті', ru: 'сотые', hi: 'शतांश', bn: 'শতাংশ', ur: 'سواں حصہ', ne: 'शतांश', ko: '소수 둘째 자리', tl: 'ikasandaan' },
    start: { es: 'inicio', pt: 'início', fr: 'début', ar: 'البداية', vi: 'bắt đầu', zh: '开始', so: 'bilow', ht: 'kòmansman', sw: 'mwanzo', fa: 'شروع', ln: 'ebandeli', rw: 'intangiriro', rn: 'intango', ps: 'پیل', uk: 'початок', ru: 'начало', hi: 'शुरुआत', bn: 'শুরু', ur: 'آغاز', ne: 'सुरु', ko: '시작', tl: 'simula' },
    end: { es: 'final', pt: 'final', fr: 'fin', ar: 'النهاية', vi: 'kết thúc', zh: '结束', so: 'dhammaad', ht: 'fen', sw: 'mwisho', fa: 'پایان', ln: 'nsuka', rw: 'iherezo', rn: 'iherezo', ps: 'پای', uk: 'кінець', ru: 'конец', hi: 'अंत', bn: 'শেষ', ur: 'اختتام', ne: 'अन्त्य', ko: '끝', tl: 'wakas' },
    hour: { es: 'hora', pt: 'hora', fr: 'heure', ar: 'ساعة', vi: 'giờ', zh: '小时', so: 'saacad', ht: 'èdtan', sw: 'saa', fa: 'ساعت', ln: 'ngonga', rw: 'isaha', rn: 'isaha', ps: 'ساعت', uk: 'година', ru: 'час', hi: 'घंटा', bn: 'ঘণ্টা', ur: 'گھنٹہ', ne: 'घण्टा', ko: '시간', tl: 'oras' },
    minute: { es: 'minuto', pt: 'minuto', fr: 'minute', ar: 'دقيقة', vi: 'phút', zh: '分钟', so: 'daqiiqo', ht: 'minit', sw: 'dakika', fa: 'دقیقه', ln: 'miniti', rw: 'umunota', rn: 'umunota', ps: 'دقیقه', uk: 'хвилина', ru: 'минута', hi: 'मिनट', bn: 'মিনিট', ur: 'منٹ', ne: 'मिनेट', ko: '분', tl: 'minuto' }
  };
  var LESSON_TERMS = {
    'five-frame': ['count', 'group', 'equal', 'total'],
    'ten-frame': ['count', 'group', 'tens', 'ones', 'total'],
    'count-on': ['count', 'sum', 'total', 'start'],
    'doubles': ['equal', 'group', 'sum', 'total'],
    'near-doubles': ['equal', 'sum', 'difference', 'total'],
    'make-ten': ['tens', 'ones', 'sum', 'total'],
    'bridge-ten': ['tens', 'ones', 'difference', 'start'],
    'equal-sharing': ['equal', 'share', 'group', 'total'],
    'equal-groups': ['equal', 'group', 'total', 'share'],
    'full-groups': ['group', 'equal', 'remainder', 'total'],
    'enough-space': ['group', 'remainder', 'equal', 'total'],
    'equivalent-fractions': ['fraction', 'equal', 'numerator', 'denominator', 'half', 'quarter'],
    'like-denominators': ['fraction', 'denominator', 'numerator', 'sum', 'difference'],
    'unlike-denominators': ['fraction', 'denominator', 'equal', 'half', 'quarter'],
    'decimal-to-percent': ['decimal', 'percent', 'tenths', 'hundredths'],
    'percent-to-decimal': ['percent', 'decimal', 'tenths', 'hundredths'],
    'fraction-to-percent': ['fraction', 'decimal', 'percent', 'hundredths'],
    'combine-and-share': ['total', 'sum', 'equal', 'share', 'minute'],
    'groups-then-change': ['group', 'total', 'difference', 'hour', 'minute'],
    'missing-start': ['start', 'end', 'sum', 'difference']
  };

  function normalizeHomeLang(code) {
    var key = String(code || '').trim().toLowerCase().slice(0, 8);
    return key && Object.prototype.hasOwnProperty.call(HOME_LANGS, key) ? key : '';
  }

  function langGlossary(lessonOrId, code) {
    var lang = normalizeHomeLang(code);
    if (!lang) return null;
    var pack = HOME_LANGS[lang];
    var keys = [];
    function addSkill(skillId) {
      if (!skillId || !Object.prototype.hasOwnProperty.call(LESSON_TERMS, skillId)) return;
      LESSON_TERMS[skillId].forEach(function (term) {
        if (keys.indexOf(term) < 0 && keys.length < 6) keys.push(term);
      });
    }
    if (typeof lessonOrId === 'string') addSkill(lessonOrId);
    else if (lessonOrId && lessonOrId.mix && lessonOrId.blocks && lessonOrId.blocks[0]) {
      lessonOrId.blocks[0].items.forEach(function (item) {
        if (item && item.skill) addSkill(item.skill.id);
      });
    } else if (lessonOrId && typeof lessonOrId.lessonId === 'string') {
      addSkill(lessonOrId.lessonId.replace(/^math-/, ''));
    }
    if (!keys.length) keys = ['equal', 'group', 'sum', 'difference', 'fraction', 'total'];
    var terms = keys.filter(function (k) {
      return Object.prototype.hasOwnProperty.call(MATH_GLOSSARY, k) && MATH_GLOSSARY[k][lang];
    }).map(function (k) {
      return { key: k, tr: MATH_GLOSSARY[k][lang] };
    });
    return { pack: pack, terms: terms };
  }

  function langPrintHtml(lesson, code) {
    if (!lesson || (!lesson.extra && !lesson.mix)) return '';
    var data = langGlossary(lesson, code);
    if (!data) return '';
    var p = data.pack;
    var cuesHtml = p.cues
      ? '<p><b>' + escapeHtml(p.cuesHeading || 'Steps') + '</b></p><ul class="mr-lang-cues">' +
        ['promptCue', 'stepA', 'stepB', 'finishCue', 'speechHint'].map(function (k) {
          return p.cues[k] ? '<li>' + escapeHtml(p.cues[k]) + '</li>' : '';
        }).join('') + '</ul>'
      : '';
    return '<aside class="mr-lang-print" lang="' + escapeHtml(p.code) + '" dir="' + escapeHtml(p.dir) + '">' +
      '<p><b>' + escapeHtml(p.glossHeading) + ' (' + escapeHtml(p.nativeName) + ')</b></p>' +
      '<ul>' + data.terms.map(function (t) {
        return '<li><strong lang="en" dir="ltr">' + escapeHtml(t.key) + '</strong> — ' + escapeHtml(t.tr) + '</li>';
      }).join('') + '</ul>' +
      cuesHtml +
      '<p><b>' + escapeHtml(p.heading) + '</b> &nbsp; ' + escapeHtml(p.note) + '</p>' +
      '<p class="mr-lang-badge">' + escapeHtml(p.badge) + '</p></aside>';
  }

  function currentHomeLang(doc, lesson) {
    var sel = doc && doc.getElementById('mr-home-lang');
    if (sel) return normalizeHomeLang(sel.value);
    return normalizeHomeLang(lesson && lesson.homeLang);
  }

  function copyPlainText(doc, text, onOk, onFail) {
    var win = doc && doc.defaultView;
    var prev = doc && doc.activeElement;
    var helpers = win && win.AlloPacketStudioHelpers;
    var restore = function (cb) {
      if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
      if (typeof cb === 'function') cb();
    };
    if (helpers && typeof helpers.copyTextSafe === 'function') {
      return helpers.copyTextSafe(text, doc, win, {
        onOk: function () { restore(onOk); },
        onFail: function () { restore(onFail); }
      });
    }
    var fb = function () {
      var ta = null;
      var ok = false;
      try {
        if (doc && doc.body && typeof doc.execCommand === 'function') {
          ta = doc.createElement('textarea');
          ta.value = String(text == null ? '' : text);
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '0';
          ta.style.left = '-9999px';
          ta.style.opacity = '0';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          ok = !!doc.execCommand('copy');
        }
      } catch (_) {
        ok = false;
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
      }
      restore(ok ? onOk : onFail);
      return ok;
    };
    var cb = win && win.navigator && win.navigator.clipboard;
    if (cb && typeof cb.writeText === 'function') {
      try {
        var pr = cb.writeText(String(text == null ? '' : text));
        if (pr && typeof pr.then === 'function') return pr.then(function () { restore(onOk); return true; }, fb);
      } catch (_) {}
    }
    return fb();
  }

  function familyNoteText(data) {
    if (!data || !data.pack) return '';
    var p = data.pack;
    var lines = [p.glossHeading + ' (' + p.nativeName + ')'];
    data.terms.forEach(function (t) { lines.push('- ' + t.key + ': ' + t.tr); });
    if (p.cues) {
      lines.push('');
      lines.push(p.cuesHeading || 'Steps');
      ['promptCue', 'stepA', 'stepB', 'finishCue', 'speechHint'].forEach(function (k) {
        if (p.cues[k]) lines.push('- ' + p.cues[k]);
      });
    }
    lines.push('');
    lines.push(p.heading + ': ' + p.note);
    lines.push(p.badge);
    return lines.join('\n');
  }

  function renderLangBox(host, lessonOrId, code, collapsible, onCopyFn) {
    if (!host) return;
    host.replaceChildren();
    var data = langGlossary(lessonOrId, code);
    if (!data) { host.hidden = true; return; }
    host.hidden = false;
    var p = data.pack;
    var box = put(host, collapsible ? 'details' : 'div', '', collapsible ? 'mr-gloss' : 'mr-lang-box');
    box.setAttribute('lang', p.code);
    box.setAttribute('dir', p.dir);
    if (collapsible) {
      put(box, 'summary', p.glossHeading + ' · ' + p.nativeName);
    } else {
      put(box, 'p', p.glossHeading + ' · ' + p.nativeName, 'mr-lang-head');
    }
    var list = put(box, 'ul', '', 'mr-gloss-list');
    data.terms.forEach(function (t) {
      var li = put(list, 'li');
      var en = put(li, 'span', t.key, 'mr-gloss-en');
      en.setAttribute('lang', 'en');
      en.setAttribute('dir', 'ltr');
      put(li, 'span', t.tr);
    });
    if (p.cues) {
      var cueList = put(box, 'ul', '', 'mr-lang-cues');
      ['promptCue', 'stepA', 'stepB', 'finishCue', 'speechHint'].forEach(function (k) {
        if (p.cues[k]) put(cueList, 'li', p.cues[k]);
      });
    }
    put(box, 'p', p.heading + ': ' + p.note, 'mr-lang-note');
    put(box, 'p', p.badge, 'mr-lang-badge');
    var copyImpl = typeof onCopyFn === 'function' ? onCopyFn : (host.ownerDocument && host.ownerDocument.__mrCopyText);
    if (typeof copyImpl === 'function') {
      var actions = put(box, 'div', '', 'mr-lang-actions');
      actions.setAttribute('dir', 'ltr');
      actions.setAttribute('lang', 'en');
      var copyBtn = put(actions, 'button', 'Copy family note', 'btn btn-small mr-copy-note');
      copyBtn.type = 'button';
      var copyNote = put(actions, 'span', '', 'hint mr-copy-status');
      copyNote.setAttribute('role', 'status');
      copyNote.setAttribute('aria-live', 'polite');
      copyBtn.addEventListener('click', function () {
        copyImpl(host.ownerDocument, familyNoteText(data), function () {
          copyNote.textContent = 'Copied family note.';
        }, function () {
          copyNote.textContent = 'Could not copy family note on this browser.';
        });
      });
    }
  }

  function syncBoardLang(doc, lesson, glossHost) {
    var panel = doc && doc.getElementById('mr-board');
    if (panel && lesson) panel.__mrLesson = lesson;
    var target = glossHost || (panel && panel.querySelector('.mr-gloss-host'));
    if (!target) return;
    var active = lesson || (panel && panel.__mrLesson);
    renderLangBox(target, active, currentHomeLang(doc, active), true);
  }

  function mountLangBar(doc, lesson, onChange) {
    if (!doc || doc.getElementById('mr-home-lang')) return null;
    var main = doc.querySelector('main');
    if (!main) return null;
    var bar = doc.createElement('div');
    bar.className = 'mr-lang-bar';
    var label = put(bar, 'label', 'Home language (optional)');
    label.setAttribute('for', 'mr-home-lang');
    var select = put(bar, 'select');
    select.id = 'mr-home-lang';
    var none = put(select, 'option', 'None (English only)');
    none.value = '';
    Object.keys(HOME_LANGS).forEach(function (code) {
      var p = HOME_LANGS[code];
      var opt = put(select, 'option', p.nativeName + ' (' + p.name + ')');
      opt.value = p.code;
    });
    select.value = normalizeHomeLang(lesson && lesson.homeLang);
    put(bar, 'span', 'Key words & family note. Built in offline.', 'hint');
    var boardEl = doc.getElementById('mr-board');
    var statusEl = doc.getElementById('mr-listen-status');
    var anchor = (statusEl && statusEl.parentNode === main) ? statusEl.nextSibling : (boardEl && boardEl.parentNode === main ? boardEl.nextSibling : null);
    if (anchor) main.insertBefore(bar, anchor);
    else main.appendChild(bar);
    select.addEventListener('change', function () {
      var code = normalizeHomeLang(select.value);
      if (lesson) lesson.homeLang = code;
      syncBoardLang(doc, lesson);
      if (typeof onChange === 'function') onChange(code);
    });
    return select;
  }

  // Offline-only Web Speech API helper (strictly localService === true voices; never sends text over network).
  function mrSpeaker(doc) {
    if (doc && doc.__mrSpeech) return doc.__mrSpeech;
    var win = doc && doc.defaultView;
    var ss = win && win.speechSynthesis;
    var Utter = win && win.SpeechSynthesisUtterance;
    var supported = !!(ss && typeof ss.speak === 'function' && typeof ss.cancel === 'function' && typeof Utter === 'function');
    var activeBtn = null;
    var activeAudio = null;
    var timer = null;
    var buttons = [];
    var MATH_AUDIO_SHARDS = [
      ['common', 'packets_math_pathway_audio/common.js'],
      ['steps_01_05', 'packets_math_pathway_audio/steps_01_05.js'],
      ['steps_06_10', 'packets_math_pathway_audio/steps_06_10.js'],
      ['steps_11_14', 'packets_math_pathway_audio/steps_11_14.js'],
      ['steps_15_18', 'packets_math_pathway_audio/steps_15_18.js'],
      ['steps_19_20', 'packets_math_pathway_audio/steps_19_20.js']
    ];

    function canLazyLoadShards() {
      try {
        if (!doc || !doc.head || typeof doc.createElement !== 'function') return false;
        if (!win || !win.location || !/^https?:$/i.test(String(win.location.protocol || ''))) return false;
        if (doc.querySelector && doc.querySelector('meta[http-equiv="Content-Security-Policy"][content*="sha256-"]')) return false;
        return true;
      } catch (_) { return false; }
    }

    function loadMathAudioShard(shardName, shardUrl) {
      if (!canLazyLoadShards()) return;
      try {
        var bank = win.AlloPathwayNarrationAudio;
        if (bank && bank.shards && bank.shards[shardName]) return;
        var state = win.__mrMathAudioShards || (win.__mrMathAudioShards = Object.create(null));
        if (state[shardName]) return;
        state[shardName] = 'loading';
        var sc = doc.createElement('script');
        var done = function (ok) {
          if (tm && win && typeof win.clearTimeout === 'function') win.clearTimeout(tm);
          sc.onload = sc.onerror = null;
          state[shardName] = ok ? 'loaded' : 'error';
          if (sc.parentNode) sc.parentNode.removeChild(sc);
        };
        var tm = win && typeof win.setTimeout === 'function' ? win.setTimeout(function () { done(false); }, 6000) : 0;
        sc.src = shardUrl;
        sc.async = true;
        sc.onload = function () { done(true); };
        sc.onerror = function () { done(false); };
        doc.head.appendChild(sc);
      } catch (_) {}
    }

    function preloadMathAudioShards(allShards) {
      if (!canLazyLoadShards()) return;
      loadMathAudioShard(MATH_AUDIO_SHARDS[0][0], MATH_AUDIO_SHARDS[0][1]);
      if (allShards) {
        for (var i = 1; i < MATH_AUDIO_SHARDS.length; i++) {
          loadMathAudioShard(MATH_AUDIO_SHARDS[i][0], MATH_AUDIO_SHARDS[i][1]);
        }
      }
    }

    function lookupPrebakedAudio(text) {
      try {
        var bank = win && win.AlloPathwayNarrationAudio;
        if (bank && bank.clips) {
          var alias = (bank.aliases && Object.prototype.hasOwnProperty.call(bank.aliases, text)) ? bank.aliases[text] : '';
          var hit = (Object.prototype.hasOwnProperty.call(bank.clips, text) && bank.clips[text]) ||
            (alias && Object.prototype.hasOwnProperty.call(bank.clips, alias) && bank.clips[alias]) || null;
          if (hit) {
            var src = typeof hit === 'string' ? hit : (hit && hit.src);
            if (typeof src === 'string' && /^data:audio\//i.test(src)) return src;
          }
        }
        preloadMathAudioShards(true);
        return null;
      } catch (_) { return null; }
    }

    if (canLazyLoadShards()) {
      preloadMathAudioShards(false);
    }

    function status(msg) {
      var el = doc && doc.getElementById('mr-listen-status');
      if (el) el.textContent = msg;
    }

    function localVoice() {
      if (!supported || typeof ss.getVoices !== 'function') return null;
      var voices = [];
      try { voices = ss.getVoices() || []; } catch (_) { return null; }
      var local = voices.filter(function (v) { return v && v.localService === true; });
      if (!local.length) return null;
      return local.find(function (v) { return v.default && /^en\b/i.test(v.lang || ''); }) ||
        local.find(function (v) { return /^en\b/i.test(v.lang || ''); }) ||
        local[0];
    }

    function stop(announce, message) {
      if (timer && win && typeof win.clearTimeout === 'function') {
        win.clearTimeout(timer);
        timer = null;
      }
      if (activeAudio) {
        try { activeAudio.pause(); activeAudio.onended = activeAudio.onerror = null; } catch (_) {}
        activeAudio = null;
      }
      if (activeBtn) {
        activeBtn.setAttribute('aria-pressed', 'false');
        activeBtn.textContent = activeBtn.dataset.listenLabel || 'Listen';
        activeBtn = null;
      }
      if (supported) {
        try { ss.cancel(); } catch (_) {}
      }
      if (announce) status(typeof message === 'string' ? message : '');
    }

    function refresh() {
      var hasVoice = !!localVoice();
      buttons = buttons.filter(function (entry) { return entry.wrap.isConnected !== false; });
      buttons.forEach(function (entry) {
        entry.wrap.hidden = !supported;
        entry.btn.disabled = supported && !hasVoice;
        entry.note.hidden = !supported || hasVoice;
      });
      if (!hasVoice && activeBtn) stop(true, 'No on-device voice available on this browser.');
    }

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('pagehide', function () { stop(false); });
      win.addEventListener('beforeunload', function () { stop(false); });
      win.addEventListener('beforeprint', function () { stop(false); });
    }
    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('keydown', function (event) {
        if (event.defaultPrevented || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (String(event.key || '').toLowerCase() !== 'l') return;
        var opt = doc.getElementById('mr-alt-l');
        if (opt && !opt.checked) return;
        var target = event.target;
        var tag = target && target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (target && target.isContentEditable)) return;
        if (!supported) { status('Read-aloud is unavailable in this browser.'); return; }
        var board = doc.getElementById('mr-board');
        var scope = (board && !board.hidden) ? board : (doc.getElementById('mr-preview-listen') || doc);
        var btn = Array.from(scope.querySelectorAll('.mr-listen-btn')).find(function (b) {
          return !b.closest('[hidden]');
        });
        if (!btn) return;
        event.preventDefault();
        if (btn.disabled || !localVoice()) {
          refresh();
          status('No on-device voice available.');
          return;
        }
        btn.click();
      });
    }
    if (supported) {
      if (typeof ss.addEventListener === 'function') {
        try { ss.addEventListener('voiceschanged', refresh); } catch (_) {}
      } else {
        try { ss.onvoiceschanged = refresh; } catch (_) {}
      }
    }

    function attach(host, getText, label, ariaLabel) {
      var wrap = put(host, 'div', '', 'mr-listen-bar');
      var btn = put(wrap, 'button', label || 'Listen', 'btn btn-small mr-listen-btn');
      btn.type = 'button';
      btn.dataset.listenLabel = label || 'Listen';
      btn.setAttribute('aria-pressed', 'false');
      if (ariaLabel) btn.setAttribute('aria-label', ariaLabel);
      var note = put(wrap, 'span', 'No on-device voice available.', 'mr-listen-note');
      buttons.push({ wrap: wrap, btn: btn, note: note });
      btn.addEventListener('click', function () {
        if (activeBtn === btn) { stop(true, 'Stopped reading aloud.'); return; }
        var text = String(getText() || '').replace(/\s+/g, ' ').trim().slice(0, 1200);
        if (!text) return;
        stop(false);
        var prebakedSrc = lookupPrebakedAudio(text);
        if (prebakedSrc && win && typeof win.Audio === 'function') {
          try {
            var clip = new win.Audio(prebakedSrc);
            activeAudio = clip;
            activeBtn = btn;
            btn.setAttribute('aria-pressed', 'true');
            btn.textContent = 'Stop';
            status('Reading aloud.');
            clip.onended = function () { if (activeAudio === clip) stop(true, 'Finished reading aloud.'); };
            clip.onerror = function () { if (activeAudio === clip) stop(true, 'Could not play recording.'); };
            var p = clip.play();
            if (p && typeof p.catch === 'function') p.catch(function () { if (activeAudio === clip) stop(false); });
            return;
          } catch (_) { activeAudio = null; }
        }
        var voice = localVoice();
        if (!voice) {
          refresh();
          status('No on-device voice available.');
          return;
        }
        try {
          var u = new Utter(text);
          u.voice = voice;
          u.lang = voice.lang || 'en-US';
          u.rate = 0.95;
          activeBtn = btn;
          btn.setAttribute('aria-pressed', 'true');
          btn.textContent = 'Stop';
          status('Reading aloud on this device.');
          var done = function () {
            if (activeBtn !== btn) return;
            if (timer && win && typeof win.clearTimeout === 'function') { win.clearTimeout(timer); timer = null; }
            btn.setAttribute('aria-pressed', 'false');
            btn.textContent = btn.dataset.listenLabel || 'Listen';
            activeBtn = null;
            status('');
          };
          u.onend = done;
          u.onerror = function (ev) {
            if (activeBtn !== btn) return;
            var err = ev && String(ev.error || '');
            done();
            if (err !== 'canceled' && err !== 'interrupted') status('Could not read aloud on this device.');
          };
          if (win && typeof win.setTimeout === 'function') {
            timer = win.setTimeout(function () {
              timer = null;
              if (activeBtn === btn) stop(true);
            }, Math.max(8000, Math.min(45000, Math.ceil(text.length * 95) + 3000)));
          }
          ss.speak(u);
        } catch (_) {
          stop(false);
          status('Could not read aloud on this device.');
        }
      });
      refresh();
      return wrap;
    }

    var controller = { supported: supported, hasLocalVoice: function () { return !!localVoice(); }, stop: function () { stop(true); }, refresh: refresh, attach: attach };
    if (doc) doc.__mrSpeech = controller;
    return controller;
  }

  function listenBar(host, getText, label, ariaLabel) {
    return mrSpeaker(host.ownerDocument).attach(host, getText, label, ariaLabel);
  }

  function compile(id, set, from) {
    var r = routines.find(function (entry) { return entry.id === id; });
    if (!r) throw Error('Choose a lesson from the list.');
    if (set === 'focus') {
      var p = r.practice;
      return { lessonId: 'math-' + r.id, revision: '18', form: 'math-routine', mode: 'practice',
        number: routines.indexOf(r) + 1, title: r.title,
        focus: { names: p.names, ask: p.ask, listen: p.listen, from: from === 1 || from === 2 ? from : 0 },
        blocks: [{ activity: 'math_studio_worksheet', items: p.items.map(function (item) { return prepare(item); }) }] };
    }
    var extra = set === 'extra';
    var review = set === true;
    var compare = set === 'compare';
    var entries = (compare ? r.compare.items : extra ? r.extra : review ? r.review : r.items).map(function (item, index) {
      return prepare(item, !review && !extra && index === 0);
    });
    return { lessonId: 'math-' + r.id, revision: '18', form: 'math-routine', mode: 'practice', review: review, extra: extra,
      compare: compare ? r.compare.predict : null,
      reason: review || extra || compare ? null : Object.assign({}, r.reason, { item: prepare(r.reason.item) }),
      explain: compare ? r.compare.explain : review || extra ? null : r.explain,
      warmup: review || extra ? null : r.warmup,
      number: routines.indexOf(r) + 1, title: r.title, goal: r.goal, blocks: [{ activity: 'math_studio_worksheet', items: entries }] };
  }

  // Each skill has its own bank of nine problems. Cycling the first skill
  // puts a different one in the application position on each of three days.
  var shortNames = [
    'Five-frame', 'Ten-frame', 'Count on', 'Doubles', 'Near doubles', 'Make ten', 'Subtract via ten',
    'Share equally', 'Count groups', 'Full groups', 'Room for all', 'Equal fractions',
    'Like fractions', 'Unlike fractions', 'Decimal to %', '% to decimal', 'Fraction to %',
    'Add and share', 'Groups then take', 'Missing start'
  ];
  var mixes = [
    ['Frames and counting on', 1, 2, 3], ['Counting on and doubles', 3, 4, 5],
    ['Through ten', 5, 6, 7], ['Sharing and grouping', 8, 9, 10],
    ['What to do with leftovers', 9, 10, 11], ['Fraction operations', 12, 13, 14],
    ['Decimals and percents', 15, 16, 17], ['Two-step stories', 18, 19, 20]
  ].map(function (group) {
    return { name: group[0], ids: group.slice(1).map(function (n) { return routines[n - 1].id; }) };
  });

  function mixLesson(ids, round) {
    if (!Array.isArray(ids) || ids.length < 1 || ids.length > 3 || new Set(ids).size !== ids.length ||
        !['A', 'B', 'C'].includes(round)) throw Error('Choose one to three different lessons and a review letter.');
    var skills = Array.from(ids, function (id) {
      var skill = routines.find(function (r) { return r.id === id; });
      if (!skill) throw Error('Choose a lesson from the list.');
      return skill;
    });
    var n = 'ABC'.indexOf(round);
    var code = skills.map(function (r) { return String(routines.indexOf(r) + 1).padStart(2, '0'); }).join('-');
    var order = [0, 1, 2].map(function (i) { return skills[(i + n) % skills.length]; });
    // Keep the story in place, but leave an earlier question with a
    // different answer for the unscored practice before a final retry.
    if (order.every(function (r, i) { return r.rounds[3 * n + i].answer === order[2].rounds[3 * n + 2].answer; })) {
      order = [order[1], order[0], order[2]];
    }
    var items = order.map(function (r, i) {
      var item = prepare(r.rounds[3 * n + i]);
      item.skill = { id: r.id, number: routines.indexOf(r) + 1, title: r.title };
      return item;
    });
    return { lessonId: 'math-mix-' + round.toLowerCase() + '-' + code, revision: '18',
      form: 'math-routine', mode: 'practice', review: true, mix: round, number: code, title: 'Mixed review ' + round + ' · Set ' + code,
      blocks: [{ activity: 'math_studio_worksheet', items: items }] };
  }

  // Reconstruct the selected set from the compact code. Do not accept any
  // text from a returned CSV as a question, cue, HTML fragment or link.
  function mixFromId(id) {
    var parts = /^math-mix-([abc])-([0-9]{2}(?:-[0-9]{2}){0,2})$/.exec(id || '');
    if (!parts) return null;
    var ids = parts[2].split('-').map(function (n) { var r = routines[Number(n) - 1]; return r && r.id; });
    if (ids.includes(undefined) || new Set(ids).size !== ids.length) return null;
    return { ids: ids, round: parts[1].toUpperCase() };
  }

  // Only the skills on this form travel with it. Neither a future review
  // nor a learner's responses are needed to teach the step again.
  function withPractice(lesson) {
    if (!lesson.focus) {
      var ids = lesson.mix ? lesson.blocks[0].items.map(function (i) { return i.skill.id; }) : [lesson.lessonId.slice(5)];
      lesson.stepPractice = Array.from(new Set(ids), function (id) { return compile(id, 'focus'); });
    }
    return lesson;
  }

  function workMat(lesson, itemId) {
    if (!lesson.mix) return models.matPage(lesson);
    var item = lesson.blocks[0].items.find(function (i) { return i.id === itemId; });
    if (!item) return studentSheet(lesson);
    return models.matPage({ lessonId: 'math-' + item.skill.id, number: item.skill.number, title: item.skill.title,
      blocks: [{ items: [item] }] });
  }

  function showDrawing(host, svg) {
    var paper = new DOMParser().parseFromString(svg, 'text/html');
    var node = host.ownerDocument.importNode(paper.body.firstElementChild, true);
    var docEl = host.ownerDocument && host.ownerDocument.documentElement;
    if (node && docEl && docEl.getAttribute('data-cvd-palette') === 'okabe-ito') {
      node.setAttribute('data-cvd-palette', 'okabe-ito');
      var map = {
        '#3730a3': '#0072B2', '#1d4ed8': '#0072B2', '#2563eb': '#0072B2', '#4338ca': '#0072B2',
        '#0f766e': '#009E73', '#15803d': '#009E73', '#16a34a': '#009E73', '#047857': '#009E73',
        '#c2410c': '#D55E00', '#b45309': '#D55E00', '#dc2626': '#D55E00', '#ea580c': '#D55E00',
        '#a16207': '#E69F00', '#d97706': '#E69F00', '#ca8a04': '#E69F00',
        '#7c3aed': '#CC79A7', '#9333ea': '#CC79A7', '#6d28d9': '#CC79A7'
      };
      var elems = node.querySelectorAll ? node.querySelectorAll('[stroke],[fill]') : [];
      for (var i = 0; i < elems.length; i++) {
        var elNode = elems[i];
        var st = String(elNode.getAttribute('stroke') || '').trim().toLowerCase();
        var fl = String(elNode.getAttribute('fill') || '').trim().toLowerCase();
        if (map[st]) {
          elNode.setAttribute('stroke', map[st]);
          if (map[st] === '#D55E00' || map[st] === '#E69F00') {
            if (!elNode.getAttribute('stroke-dasharray')) elNode.setAttribute('stroke-dasharray', '6 3');
          }
        }
        if (map[fl]) elNode.setAttribute('fill', map[fl]);
      }
    }
    host.replaceChildren(node);
  }

  // An incomplete entry is a formatting prompt, not a scored attempt.
  function checkEntry(item, input) {
    var value = String(input).trim().replace(/\s*\/\s*/g, '/');
    var expected = item.answer;
    if (expected.indexOf('/') >= 0) {
      if (!/^\d{1,6}\/\d{1,6}$/.test(value)) return null;
      var parts = value.split('/').map(Number);
      var key = expected.split('/').map(Number);
      if (!parts[1]) return null;
      if (/^equivalent-fractions-/.test(item.id) && parts[1] !== key[1]) return false;
      return parts[0] * key[1] === parts[1] * key[0];
    }
    if (/%$/.test(expected)) {
      expected = expected.slice(0, -1);
      value = value.replace(/\s*%$/, '');
    }
    if (!/^(?:\d+|\d*[.,]\d+)$/.test(value)) return null;
    return Number(value.replace(',', '.')) === Number(expected);
  }

  function accepts(item, input) {
    return checkEntry(item, input) === true;
  }

  function download(doc, file, body, type) {
    var view = doc.defaultView;
    var helpers = view && view.AlloPacketStudioHelpers;
    if (helpers && typeof helpers.downloadBlob === 'function') {
      helpers.downloadBlob(doc, view, file, body, type + ';charset=utf-8', { revokeMs: 10000 });
      return;
    }
    var a = doc.createElement('a');
    a.href = view.URL.createObjectURL(new view.Blob([body], { type: type + ';charset=utf-8' }));
    a.download = file;
    doc.body.appendChild(a);
    a.click();
    a.remove();
    view.setTimeout(function () { view.URL.revokeObjectURL(a.href); }, 10000);
  }

  function makeCsv(lesson, summary, code, answers, student, prior, sessionSuffix, omitHeader) {
    function cell(x) {
      var s = String(x);
      if (/^[\s\uFEFF]*[=+\-@|]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var header = 'format session_id packet_id packet_version form mode learner started_local finished_local duration_s item_n item_id activity activity_title scored word target responses correct first_try tries time_ms supports flag help_mode modeled_first phase'.split(' ');
    var rows = (prior || omitHeader) ? [] : [header];
    var who = String(code || '').replace(/\s+/g, ' ').trim().slice(0, 40) || (student ? 'Learner' : 'SmallGroup');
    var sid = lesson.lessonId + '-' + summary.startedAt + (lesson.extra && prior ? '-extra' : '') + (sessionSuffix || '');
    summary.outcomes.forEach(function (row, index) {
      var item = row.entry;
      var supports = di.supports(row);
      var parts = summary.stepHelp[item.id];
      if (parts) parts.forEach(function (help, step) {
        supports += ';math_step_' + (step ? 'b_' : 'a_') + help;
      });
      var built = summary.modelHelp[item.id];
      if (built && built.cue) supports += ';math_build_cue';
      if (built && built.match) supports += ';math_build_match';
      rows.push(['alloflow-packet-result/1', sid, lesson.lessonId, lesson.revision,
        lesson.form, lesson.mode, who, new Date(summary.startedAt).toISOString(), new Date(summary.finishedAt).toISOString(),
        summary.durationSec, index + 1, item.id, 'math_studio_worksheet', lesson.mix ? item.skill.title : lesson.title, 'yes',
        (lesson.mix ? 'Mix ' + lesson.mix + ' · ' + (index + 1) :
          lesson.compare ? 'Compare ' + (index ? 'D' : 'C') : lesson.extra ? 'Practice ' + (index + 1) :
          lesson.review ? 'Review ' + (index + 1) : row.isTransfer ? '#4' : '#3') + ' · ' + item.prompt, item.answer,
        student ? (answers[item.id] || []).join(' | ') : (row.finalGotIt ? item.answer : 'not_yet'),
        row.finalGotIt ? 'yes' : 'no', row.firstTryGotIt ? 'yes' : 'no', row.tries, row.timeMs,
        supports, row.rechecked ? 'return' : '', student ? 'practice' : 'teach_studio', lesson.review || lesson.extra ? 'no' : 'yes',
        row.isTransfer ? 'transfer' : 'independent']);
    });
    var prefix = prior ? makeCsv(prior.lesson, prior.summary, code, prior.responses, student, null, sessionSuffix, omitHeader) : (omitHeader ? '' : '\uFEFF');
    return prefix + rows.map(function (r) { return r.map(cell).join(','); }).join('\r\n') + '\r\n';
  }

  function parseGroupCodes(raw) {
    var seen = Object.create(null);
    var out = [];
    String(raw || '').split(/[,;]/).forEach(function (part) {
      var code = part.replace(/\s+/g, ' ').trim().slice(0, 20);
      if (!code) return;
      var key = code.toLowerCase();
      if (seen[key] || out.length >= 6) return;
      seen[key] = true;
      out.push(code);
    });
    return out;
  }

  function makeGroupCsv(lesson, summary, answers, prior) {
    function sliceFor(s, code) {
      return {
        startedAt: s.startedAt, finishedAt: s.finishedAt, durationSec: s.durationSec,
        outcomes: (s.outcomesByLearner && s.outcomesByLearner[code]) || s.outcomes,
        stepHelp: s.stepHelp, modelHelp: s.modelHelp
      };
    }
    return summary.learners.map(function (code, i) {
      var suffix = '-' + (i + 1);
      var prev = prior ? { lesson: prior.lesson, summary: sliceFor(prior.summary, code), responses: prior.responses } : null;
      return makeCsv(lesson, sliceFor(summary, code), code, answers, false, prev, suffix, i > 0);
    }).join('');
  }

  // A response can fit more than one path. Ask the learner to check the
  // quantity or operation without assigning a misconception or saving a label.
  function errorCue(item, raw) {
    if (raw == null || checkEntry(item, raw) !== false) return item.hint;
    var value = String(raw).replace(/\s|%/g, '').replace(',', '.');
    var match = item.step.match;
    var spec = item.build;
    var fraction = value.indexOf('/') >= 0;
    if (fraction && spec.bars && spec.bars.length === 1) {
      var given = value.split('/').map(Number);
      var required = item.answer.split('/').map(Number);
      if (given[1] !== required[1] && given[0] * required[1] === required[0] * given[1]) {
        return 'You have the same amount. This time the bottom number needs to be ' + required[1] +
          '. How many pieces of that size cover the same length?';
      }
    }
    if (match && item.step.cue && (fraction ? match === value : Number(value) === Number(match))) return item.step.cue;
    var n = Number(value);
    var result = Number(item.answer.replace('%', ''));
    if (spec.kind === 'frame') {
      var split = spec.pattern.length === 5 ? 2 : 5;
      if (n === Number(item.work[0].answer) || n === Number(item.work[1].answer)) {
        return split === 2 ? 'Touch the dots on one side of the divider. Keep that count as you look across the line.' :
          'Keep the count from the top row as you count on through the dots below.';
      }
      if (n === spec.pattern.length - result) return 'Point to a dot and then an empty space. Which ones does the question count?';
      if (Math.abs(n - result) === 1) return 'Tap each dot once. Slide past any empty spaces without saying a number.';
    }
    if (spec.kind === 'line') {
      if (n === spec.start) return 'That is the starting point. Trace the jumps, then read the number where you stop.';
      if (n === spec.start - spec.distance) return 'Check the sign. Should your jumps take you left or right from the start?';
      if (spec.ones) {
        if (n === result + 1) return 'Count the spaces between marks as you jump. Check where to stop before taking another jump.';
        if (n === spec.distance) return 'The number of jumps tells how far to move. What number do you start on?';
      } else {
        var rest = Math.abs(10 - result);
        if (n === 10) return 'Ten is a stop along the way. How much of the second number is still unused?';
        if (n === rest) return 'That is the distance left after reaching ten. Move that distance from ten and read the landing point.';
        if (n === 10 + (10 - result)) return 'Check the direction of the second jump. Keep moving the same way after you reach ten.';
      }
    }
    if (spec.kind === 'pairs') {
      if (spec.top !== spec.bottom && n === 2 * Math.max(spec.top, spec.bottom)) {
        return 'Line up the two rows. If you double the longer row, which dot has no partner in the shorter row?';
      }
      if (n === spec.top || n === spec.bottom) return 'Trace one row. Now include the other row, counting a single dot only once.';
      if (Math.abs(n - result) === 1) return 'Match one dot from each row. Check whether any dot sits outside the pairs.';
    }
    if (spec.kind === 'groups') {
      var size = spec.size, remainder = spec.total % size;
      if (n === spec.total) return 'That counts the whole collection. Does the question ask for groups or for the size of one group?';
      if (spec.mode === 'share') {
        if (n === result - 1) return 'Include the first round of sharing. Check that the same share in every group uses the whole pile.';
        if (n * size > spec.total) return 'Give each group that many. Are there enough items for all the groups to get an equal share?';
      } else {
        if (remainder && n === remainder) return 'Check what is left over. Now count the groups the question asks for.';
        if (n * size < spec.total - remainder) return 'Fill that many groups. Can you still make a complete group from what is loose?';
        if (n > result) return spec.mode === 'fit' ?
          'Try taking away one group. Can everything still fit without going over the limit?' :
          'Check each circle. Does every one have enough items to count as a full group?';
      }
    }
    if (spec.kind === 'bars') {
      var parts = spec.parts, a = spec.bars[0], b = spec.bars[1];
      var pair = value.split('/').map(Number);
      var top = pair[0], bottom = pair[1];
      if (!b) {
        if (bottom !== parts) return 'Find the requested denominator. Count all the equal parts in the new whole before counting the shaded ones.';
        return 'Look at one old piece. How many new pieces fit under it? Repeat for every shaded piece.';
      }
      var m = a[0] * (parts / a[1]), p = b[0] * (parts / b[1]);
      var sign = spec.subtract ? -1 : 1;
      if (top * parts === (m - sign * p) * bottom) {
        return spec.subtract ? 'Look at the minus sign. Start with the first strip and cross out the amount shown on the second.' :
          'Look at the plus sign. Start with the first strip and join the second amount to it.';
      }
      if (bottom === parts && a[1] !== b[1]) {
        if (a[1] !== parts && top === a[0] + sign * p) return 'Check the first strip. How many new pieces cover each of its original pieces?';
        if (b[1] !== parts && top === m + sign * b[0]) return 'Check the second strip. How many new pieces cover each of its original pieces?';
        if (top === a[0] + sign * b[0]) return 'You found a common unit. Recount the shaded pieces in that unit on both strips.';
      }
      if (bottom !== parts && a[1] === b[1]) return 'Start with the size of one piece. Keep that unit as you count the pieces, then simplify if you want.';
    }
    if (spec.kind === 'grid') {
      if (spec.groups) {
        if (n === spec.groups) return 'That is the number of equal groups in the grid. How many squares are in one group? How many groups do you need?';
        if (n === 100 / spec.groups) return 'That is the size of one group. Check how many groups the numerator names.';
      }
      if (spec.mode === 'percent' && n === spec.amount) return 'That number counts squares out of 100. Write the amount as part of one whole.';
      if (spec.mode !== 'percent' && n === spec.amount / 100) return 'That is the decimal. A percent counts how many squares out of 100 are shaded.';
      if (Math.abs(n * 10 - result) < 1e-8 || Math.abs(n - result * 10) < 1e-8) {
        return 'Compare a single square with a full row. Does your digit count hundredths or tenths?';
      }
      if (n === 100 - spec.amount || n === (100 - spec.amount) / 100) return 'Check which part you counted. Follow the shaded squares across the grid.';
    }
    if (spec.kind === 'story') {
      var first = spec.values[0], second = spec.values[1], change = spec.values[2];
      var total = spec.share ? first + second : first * second;
      if (spec.share && (n === total - change || n === total + change)) return 'Who gets a share, or where does each share go? Use the number of shares to split the total equally.';
      if (spec.share && (n === first / change || n === second / change)) return 'Check that both kinds of items are in the total before sharing it.';
      if (!spec.share && n === total + change) return 'Read what happened after the groups were made. Should you have more or fewer than the starting total?';
      if (!spec.share && (n === first + second - change || n === first + second)) {
        return 'Draw one whole group. Repeat that same amount for every group before you take anything away.';
      }
    }
    if (spec.kind === 'reverse') {
      var changes = spec.changes;
      if (n === spec.end) return 'That is the ending amount. Move back across both arrows to look for the start.';
      if (n === spec.end + changes[0] + changes[1] || n === spec.end + changes[1]) {
        return 'Read the last arrow backward. Which operation would undo it? Then undo the first arrow.';
      }
      if (n === spec.end - changes[0]) return 'Try your starting amount in the story. Check that both changes take you to the ending amount.';
    }
    return item.hint;
  }

  function put(host, tag, text, cls) {
    var el = host.ownerDocument.createElement(tag);
    if (text != null) el.textContent = text;
    if (cls) el.className = cls;
    host.appendChild(el);
    return el;
  }
  function button(host, text, action, primary) {
    var b = put(host, 'button', text, primary ? 'btn btn-primary' : 'btn');
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }

  function focusPrompt(node) {
    var doc = node.ownerDocument;
    // Let the viewer finish opening the file before moving keyboard focus.
    if (doc.readyState !== 'loading' || doc.defaultView.parent === doc.defaultView) node.focus();
  }

  function respond(card, item, judge, mode) {
    var small = mode === 'step';
    var percent = /%$/.test(item.answer);
    var fraction = item.answer.indexOf('/') >= 0;
    var label = put(card, 'label', small ? 'Number for this step' : fraction ? 'Your fraction (use /)' : percent ? 'Your answer in percent' : 'Your answer');
    var entry = percent || item.unit ? put(label, 'span', '', 'mr-entry') : label;
    var input = put(entry, 'input');
    input.autocomplete = 'off';
    input.maxLength = 18;
    if (!fraction) input.inputMode = small ? 'numeric' : 'decimal';
    if (percent || item.unit) put(entry, 'span', percent ? '%' : item.unit);
    var warning = put(card, 'p', '', 'hint');
    warning.setAttribute('role', 'status');
    var actions = put(card, 'div', '', 'actions');
    function check() {
      var raw = input.value.trim();
      var correct = checkEntry(item, raw);
      if (correct === null) {
        warning.textContent = fraction ? 'Use a slash between the numbers. The bottom number must be greater than zero.' : 'Type a number in the box.';
        input.focus();
        return;
      }
      judge(correct, raw, actions, warning);
    }
    button(actions, small ? 'Check this step' : mode === 'reason' ? 'Compare the steps' : 'Check my answer', check, true);
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.isComposing && !event.repeat) { event.preventDefault(); check(); }
    });
    return actions;
  }

  // This activity owns its moves, never the learner's whole-answer draft.
  // A scored problem only offers it after the session has recorded support.
  function offerModel(card, item, controls, withinStep, onCheck, demonstrate) {
    var history = [[]];
    var open = button(controls, 'Build a model', function () {
      var doc = card.ownerDocument;
      mrSpeaker(doc).stop();
      var original = doc.createDocumentFragment();
      while (card.firstChild) original.appendChild(card.firstChild);
      var spec = item.build;
      var frame = spec.kind === 'frame';
      var box = put(card, 'div', '', 'mr-build mr-build-' + spec.kind);
      put(box, 'p', 'Build a model · unscored', 'mr-eyebrow');
      var title = put(box, 'h2', item.prompt);
      var how = put(box, 'p');
      how.tabIndex = -1;
      var example;
      function watch() {
        example = models.firstMove(spec);
        paint();
        how.focus();
      }
      if (frame) {
        var reference = put(box, 'div', '', 'mr-art');
        showDrawing(reference, item.drawing.question);
        var cover = button(box, 'Cover the pattern', function () {
          reference.hidden = !reference.hidden;
          cover.textContent = reference.hidden ? 'See the pattern' : 'Cover the pattern';
        });
      }
      var visual = put(box, 'div', '', 'mr-art');
      var readout = put(box, 'p', '', 'mr-progress');
      readout.setAttribute('role', 'status');
      readout.setAttribute('aria-atomic', 'true');
      var rows = put(box, 'div', '', 'mr-moves');
      var actions = put(box, 'div', '', 'mr-choices');
      var current;
      button(actions, 'Check my model', function () {
        feedback.replaceChildren();
        feedback.hidden = false;
        var message = put(feedback, 'h3', current.cue ? 'Check this part' : 'Your model works');
        if (current.joined) showDrawing(put(feedback, 'div', '', 'mr-art'), current.joined);
        put(feedback, 'p', current.cue || current.talk);
        if (onCheck) onCheck(current.cue ? 'cue' : 'match');
        if (current.cue) {
          var tryAgain = put(feedback, 'div', '', 'mr-choices');
          button(tryAgain, 'Keep building', function () {
            rows.querySelector('button:not([aria-disabled=true])').focus();
          });
          if (!demonstrate) button(tryAgain, 'Watch one move', watch);
        } else {
          var equation = put(feedback, 'details');
          put(equation, 'summary', 'Connect to the equation');
          put(equation, 'p', current.equation, 'mr-progress');
          put(equation, 'p', 'Point to each number in your model. What belongs in the blank? Cover the model and solve again.');
        }
        message.tabIndex = -1;
        message.focus();
      }, true);
      var undo = button(actions, 'Undo move', function () {
        if (history.length > 1) { history.pop(); paint(); }
      });
      var reset = button(actions, 'Clear model', function () {
        if (history[history.length - 1].length) { history.push([]); paint(); }
      });
      if (demonstrate) button(actions, 'Watch one move', watch);
      var retry = button(box, 'Cover and try the move', function () {
        example = null;
        paint();
        how.focus();
      }, true);
      var feedback = put(box, 'div', '', 'mr-step');
      var back = put(box, 'div', '', 'mr-choices');
      button(back, withinStep ? 'Back to this step' : 'Back to the problem', function () {
        mrSpeaker(doc).stop();
        card.replaceChildren(original);
        open.focus();
      });
      var savePaper = card.ownerDocument.getElementById('mr-board').dataset.savePaper;
      var print = put(back, 'button', savePaper ? 'Save a work mat to print' : 'Print a blank work mat', 'btn mr-print-model');
      print.dataset.item = item.id;
      print.type = 'button';

      function paint(focusRow, focusMove) {
        var state = example ? example.state : history[history.length - 1];
        current = models.task(spec, state);
        actions.hidden = !!example;
        retry.hidden = !example;
        how.textContent = example ? 'Watch one move. ' + example.explain : current.guide;
        how.className = example ? 'mr-coach' : '';
        readout.textContent = current.readout;
        visual.hidden = !current.drawing;
        if (current.drawing) showDrawing(visual, current.drawing);
        feedback.hidden = true;
        feedback.replaceChildren();
        undo.setAttribute('aria-disabled', String(history.length < 2));
        reset.setAttribute('aria-disabled', String(!state.length));
        rows.replaceChildren();
        var target;
        current.rows.forEach(function (row, r) {
          var group = put(rows, 'div', '', 'mr-move');
          group.setAttribute('role', 'group');
          group.setAttribute('aria-label', row.label);
          var name = put(group, 'span', row.label, 'mr-move-name');
          if (row.dots != null) {
            var dots = put(name, 'span', '', 'mr-pile');
            dots.setAttribute('aria-hidden', 'true');
            for (var i = 0; i < row.dots; i++) put(dots, 'i');
          }
          var buttons = put(group, 'div', '', 'mr-tools' + (frame && spec.pattern.length === 5 ? ' mr-divider' : ''));
          row.moves.forEach(function (move, m) {
            var label = frame ? (move.selected ? '●' : '○') : move.title;
            var control = button(buttons, label, function () {
              if (example || !move.next) return;
              history.push(move.next);
              paint(r, m);
            });
            if (frame) control.setAttribute('aria-label', move.title);
            if (/^[+−]\s*\d+$/.test(move.title)) {
              var change = move.title.charAt(0) === '+' ? 'Add ' : 'Take away ';
              control.setAttribute('aria-label', move.title + ', ' + change + move.title.slice(1).trim());
            }
            if (example) control.disabled = true;
            if (!move.next) control.setAttribute('aria-disabled', 'true');
            if (move.selected != null) control.setAttribute('aria-pressed', String(move.selected));
            if (r === focusRow && m === focusMove) target = control;
          });
        });
        // A group can disappear when the last counter goes back to the pile.
        if (focusRow != null) (target || undo).focus({ preventScroll: true });
      }
      paint();
      title.tabIndex = -1;
      title.focus();
    });
  }

  // This short rehearsal has no access to marks, stored responses or CSV data.
  // Show a cue on an error. A modeled quantity must be covered and tried again.
  function practiceSteps(card, item, student, close, onHelp, onCheck, practice) {
    function focus(node) { node.tabIndex = -1; node.focus(); }
    function ask(index) {
      mrSpeaker(card.ownerDocument).stop();
      card.replaceChildren();
      var part = item.work[index];
      var last = index === item.work.length - 1;
      var stepLabel = item.problemLetter ? 'Problem ' + item.problemLetter + ' · Step ' : 'Step ' + (index ? 'B' : 'A') + ' · ';
      var caption = practice ? 'Together · ' + (index ? 'B' : 'A') + ' · ' + practice.names[index] :
        stepLabel + (index + 1) + ' of ' + item.work.length;
      put(card, 'p', caption + ' · unscored', 'mr-eyebrow');
      var heading = put(card, 'h2', item.prompt);
      showDrawing(put(card, 'div', '', 'mr-art'), index ? item.drawing.working : item.drawing.hint);
      if (index) put(card, 'p', item.work[index - 1].model, 'mr-previous');
      var box = put(card, 'div', '', 'mr-step mr-part');
      var question = put(box, 'h3', part.question);
      question.id = 'mr-part-question';
      listenBar(box, function () { return (index ? 'Step B. ' : 'Step A. ') + part.question; }, 'Listen', 'Listen to this step');
      var task = put(box, 'div');
      function model(correct) {
        task.replaceChildren();
        var explanation = put(task, 'p', (correct ? 'Yes. ' : '') + part.model, 'mr-step-note');
        listenBar(task, function () { return part.model; }, 'Listen', 'Listen to worked step');
        var row = put(task, 'div', '', 'mr-choices');
        if (correct || !student) {
          button(row, last ? 'Finish the problem' : 'Next step', function () {
            if (last) close(true);
            else ask(index + 1);
          }, true);
        }
        if (!correct) button(row, 'Cover and try this step', function () { ask(index); }, student);
        focus(explanation);
      }
      if (student) {
        var offer;
        respond(task, part, function (right, raw, row, warning) {
          if (right) { model(true); return; }
          warning.textContent = part.cue + ' Try this step again.';
          if (onHelp) onHelp(index, 'cue');
          if (!offer) offer = button(row, 'Show this step', function () {
            if (onHelp) onHelp(index, 'model');
            model(false);
          });
          task.querySelector('input').select();
        }, 'step');
        task.querySelector('input').setAttribute('aria-describedby', question.id);
      } else {
        put(task, 'p', 'Wait for a response. Invite the learner to point, draw or say the number.', 'hint');
        var row = put(task, 'div', '', 'mr-choices');
        button(row, 'Show this step', function () { model(false); }, true);
        var cue = button(row, 'Give a cue', function () {
          cue.remove();
          focus(put(task, 'p', part.cue, 'mr-step-note'));
        });
      }
      var options = put(card, 'div', '', 'mr-choices');
      offerModel(card, item, options, true, onCheck);
      button(options, practice ? practice.exit : 'Back to the problem', function () { close(false); });
      var boardEl = card.ownerDocument.getElementById('mr-board');
      if (boardEl && boardEl.dataset.practice) {
        var large = put(card, 'button', boardEl.dataset.savePaper ? 'Save this problem in large type to print' : 'Print this problem in large type', 'btn btn-small mr-print-large');
        large.type = 'button';
        large.dataset.item = item.id;
      }
      focus(index ? question : heading);
    }
    ask(practice ? practice.from : 0);
  }

  function verdictText(code) {
    return code === 'Both' ? 'Both steps work.' : 'Step ' + code + ' is the first step to fix.';
  }

  // Solve before reading a proposed explanation. End with a correct model.
  // The draft and verdict belong to this activity only, never to the checks.
  function discuss(panel, reason, student, leave) {
    var item = reason.item;
    var previous = panel.dataset.set;
    panel.dataset.set = 'reason';
    panel.hidden = false;
    panel.replaceChildren();
    var card = put(panel, 'div', '', 'mr-card');
    button(put(panel, 'div', '', 'mr-foot'), 'Back to the lesson', function () {
      panel.dataset.set = previous || 'lesson';
      leave();
    });
    function show(stage, solved) {
      mrSpeaker(panel.ownerDocument).stop();
      card.replaceChildren();
      put(card, 'p', stage + ' · unscored', 'mr-eyebrow');
      var heading = put(card, 'h2', item.prompt);
      showDrawing(put(card, 'div', '', 'mr-art'), solved ? item.drawing.model : item.drawing.question);
      heading.tabIndex = -1;
      heading.focus();
    }
    function solve(rehearsed) {
      show('Check the reasoning', false);
      if (rehearsed === true) put(card, 'p', item.finish, 'mr-coach');
      listenBar(card, function () { return item.prompt; }, 'Listen', 'Listen to this problem');
      put(card, 'p', student ? 'Solve first. Then check someone else’s thinking.' :
        'Let everyone solve privately before you show the two steps. Accept a drawing or an oral answer.', 'hint');
      var actions = student ? respond(card, item, compare, 'reason') : put(card, 'div', '', 'actions');
      if (!student) button(actions, 'Compare the steps', function () { compare(); }, true);
      offerModel(card, item, actions);
      syncBoardLang(panel.ownerDocument, { lessonId: 'math-' + item.id.replace(/-(?:reason|\d+)$/, '') }, put(card, 'div', '', 'mr-gloss-host'));
    }
    function compare(right, raw) {
      show('Check each step', false);
      if (student && /%$/.test(item.answer) && !/%$/.test(raw)) raw += '%';
      if (student) put(card, 'p', 'Your answer was ' + raw + '.');
      var box = put(card, 'div', '', 'mr-step mr-claims');
      put(box, 'h3', 'Someone else’s thinking');
      reason.lines.forEach(function (text, index) { put(box, 'p', (index ? 'B. ' : 'A. ') + text); });
      var question = put(card, 'h3', 'Which step needs fixing first, if any?');
      listenBar(box, function () {
        return 'Someone else’s thinking. A. ' + reason.lines[0] + ' B. ' + reason.lines[1] + ' ' + question.textContent;
      }, 'Listen', 'Listen to both steps');
      var group = put(card, 'div', '', 'mr-choices');
      group.setAttribute('role', 'group');
      question.id = 'mr-verdict';
      group.setAttribute('aria-labelledby', question.id);
      var cue = put(card, 'p', '', 'mr-step-note');
      cue.setAttribute('role', 'status');
      var tried = false;
      ['A', 'B', 'Both'].forEach(function (code) {
        var pick = button(group, code === 'Both' ? 'Both work' : 'Step ' + code, function () {
          if (code !== reason.verdict && !tried) {
            tried = true;
            pick.disabled = true;
            cue.textContent = reason.cue + ' Check the steps again.';
            group.querySelector('button:not(:disabled)').focus();
            return;
          }
          show(code === reason.verdict ? 'You checked the reasoning' : 'Let’s check together', true);
          put(card, 'p', verdictText(reason.verdict), 'mr-answer');
          put(card, 'p', reason.why);
          if (student && !right) put(card, 'p', 'You wrote ' + raw + '. Compare your work with the model.', 'hint');
          put(card, 'p', 'Solution · ' + item.answer + (item.unit ? ' ' + item.unit : '') +
            (student && right ? ' · Your answer checks out.' : ''), 'mr-coach');
          put(card, 'h3', reason.ask);
          put(card, 'p', 'Explain, point or draw to show how you know.', 'hint');
          listenBar(card, function () { return reason.ask + ' Explain, point or draw to show how you know.'; }, 'Listen', 'Listen to explanation question');
          var example = put(card, 'details', '', 'mr-explain');
          put(example, 'summary', student ? 'Show one explanation' : 'What to listen for');
          put(example, 'p', reason.reply);
          var retry = put(card, 'div', '', 'actions');
          button(retry, 'Cover and solve again', function () { solve(); });
          button(retry, 'Work in steps', function () { practiceSteps(card, item, student, solve); });
        });
      });
    }
    solve();
  }

  // Check the finished answer with a different relationship. The learner
  // can reconstruct an original quantity without seeing the original prompt.
  // The same questions and equations are used on the paper cards.
  function anotherWay(item) {
    var s = item.build, result = Number(item.answer), whole, change, used;
    function check(ask, value, hint, why) {
      return { question: ask, answer: String(value), hint: hint, model: why };
    }
    if (s.kind === 'frame') {
      whole = s.pattern.length;
      var blank = whole - result;
      return check('A frame has ' + whole + ' spaces and ' + result + (result === 1 ? ' dot.' : ' dots.') + ' How many spaces are empty?', blank,
        'Count the spaces without a dot. Write zero if every space is full.',
        result + ' filled + ' + blank + ' empty = ' + whole + ' spaces. Every space must be counted once.');
    }
    if (s.kind === 'pairs') {
      if (s.top === s.bottom) {
        return check('Split ' + result + ' dots into two equal rows. How many belong in one row?', s.top,
          'Deal one dot to each row until there are none left.',
          result + ' ÷ 2 = ' + s.top + '. Each row matches the number we doubled.');
      }
      return check('There are ' + result + ' dots and one has no partner. How many pairs can you make?', (result - 1) / 2,
        'Cover the single dot. Now put two dots in each pair.',
        result + ' − 1 = ' + (result - 1) + '. Divide by 2 to get ' + (result - 1) / 2 + ' pairs, one for each dot in the shorter row.');
    }
    if (s.kind === 'line') {
      var add = s.distance < 0;
      change = Math.abs(s.distance);
      return check('Start at ' + result + '. Move ' + change + ' spaces ' + (add ? 'right' : 'left') + '. Where do you land?', s.start,
        'The starting dot counts as zero jumps. Move one space for each count.',
        result + (add ? ' + ' : ' − ') + change + ' = ' + s.start + '. Reversing the move brings us back to the start.');
    }
    if (s.kind === 'groups') {
      var objects = item.contents;
      if (s.mode === 'share' || s.mode === 'group') {
        var groups = s.mode === 'share' ? s.size : result;
        var each = s.mode === 'share' ? result : s.size;
        var label = s.mode === 'share' ? 'equal shares' : item.unit;
        return check('There are ' + groups + ' ' + label + ' with ' + each + ' ' + objects + ' each. How many ' + objects + ' in all?', s.total,
          'Draw one mark for each group. Count by ' + each + 's, once per mark.',
          groups + ' × ' + each + ' = ' + s.total + '. That accounts for all ' + s.total + ' ' + objects + '.');
      }
      used = result * s.size;
      if (s.mode === 'full') {
        var left = s.total - used;
        return check('You make ' + result + ' complete ' + item.unit + ' with ' + s.size + ' ' + objects + ' each. How many of the ' + s.total + ' ' + objects + ' are left?', left,
          'Multiply to find how many you used. Subtract that from the starting amount.',
          result + ' × ' + s.size + ' = ' + used + '. ' + s.total + ' − ' + used + ' = ' + left +
          (left ? '. You need ' + s.size + ' for another complete group.' : '. Every one was used.'));
      }
      var seats = item.unit === 'cars' || item.unit === 'benches';
      var capacity = seats ? result + ' ' + item.unit + ' have ' + s.size + ' seats each. After ' + s.total + ' ' + objects +
        ' sit down, how many seats are empty?' : 'You have ' + result + ' ' + item.unit + ' with room for ' + s.size + ' ' + objects +
        ' each. After the first ' + s.total + ' ' + objects + ', how many more will fit?';
      return check(capacity, used - s.total,
        'Find the total number of spaces, then take away the filled spaces.',
        result + ' × ' + s.size + ' = ' + used + '. ' + used + ' − ' + s.total + ' = ' + (used - s.total) +
        '. Removing a group would take away ' + s.size + ' spaces and leave too little room.');
    }
    if (s.kind === 'bars') {
      whole = s.parts;
      var top = Number(item.answer.split('/')[0]);
      if (s.bars.length === 1) {
        return check('A strip has ' + whole + ' equal pieces. If ' + top + ' are shaded, how many are unshaded?', whole - top,
          'Count the pieces from the end of the shading to the end of the strip.',
          item.answer + ' + ' + (whole - top) + '/' + whole + ' = 1. That leaves the same unshaded length as in the original strip.');
      }
      change = s.bars[1][0] * (whole / s.bars[1][1]);
      var first = s.bars[0][0] * (whole / s.bars[0][1]);
      return check('Start with ' + item.answer + '. ' + (s.subtract ? 'Add back ' : 'Take away ') + change + '/' + whole +
        '. How many pieces of size 1/' + whole + ' do you have now?', first,
        'Keep the size of each piece. Work with the counts above the lines.',
        item.answer + (s.subtract ? ' + ' : ' − ') + change + '/' + whole + ' = ' + first + '/' + whole +
        '. That matches the first amount, ' + s.bars[0].join('/') + '.');
    }
    if (s.kind === 'grid') {
      return check('The shaded part of a 100-square grid is ' + item.answer + '. How many squares are unshaded?', 100 - s.amount,
        'Find the shaded squares first. One full row counts as ten squares.',
        s.amount + ' shaded + ' + (100 - s.amount) + ' unshaded = 100 squares. The shaded part is ' + s.amount + '/100.');
    }
    if (s.kind === 'story') {
      change = s.values[2];
      whole = s.share ? s.values[0] + s.values[1] : s.values[0] * s.values[1];
      return s.share ? check('Combine ' + change + ' equal shares of ' + result + '. How many items did you start with?', whole,
        'Keep the same number in each share and add all the shares.',
        change + ' × ' + result + ' = ' + whole + '. That matches the original total of ' + s.values[0] + ' + ' + s.values[1] + '.') :
        check('You have ' + result + ' left. Put back the ' + change + ' that were taken away. What was the starting total?', whole,
          'Putting items back makes the total larger.',
          result + ' + ' + change + ' = ' + whole + '. That matches ' + s.values[0] + ' groups of ' + s.values[1] + '.');
    }
    function move(n) { return (n < 0 ? ' − ' : ' + ') + Math.abs(n); }
    var expression = result + move(s.changes[0]) + move(s.changes[1]);
    return check('Work forward from the starting amount. What is ' + expression + '?', s.end,
      'Start at the first number. Follow each change from left to right.',
      expression + ' = ' + s.end + '. This matches the ending amount in the story.');
  }

  function offerCheck(card, container, item, student, number) {
    var start = button(container, 'Check problem ' + number + ' another way', function () {
      var original = card.ownerDocument.createDocumentFragment();
      while (card.firstChild) original.appendChild(card.firstChild);
      var check = anotherWay(item);
      put(card, 'p', 'Check another way · unscored', 'mr-eyebrow');
      var heading = put(card, 'h2', check.question);
      var attempt = put(card, 'div', '', 'mr-step');
      var back = put(card, 'div', '', 'actions');
      function restore() {
        card.replaceChildren(original);
        start.focus();
      }
      button(back, 'Back to results', restore);
      function show() {
        attempt.replaceChildren();
        var title = put(attempt, 'h3', check.model);
        put(attempt, 'p', 'Original problem · ' + item.prompt);
        showDrawing(put(attempt, 'div', '', 'mr-art'), item.drawing.model);
        put(attempt, 'p', 'How does this check support the answer? Explain it, draw it or point.');
        button(attempt, 'Cover and try again', function () { restore(); start.click(); });
        title.tabIndex = -1;
        title.focus();
      }
      if (!student) {
        put(attempt, 'p', 'Ask for a response before showing the check.');
        button(attempt, 'Give a cue', function () {
          put(attempt, 'p', check.hint, 'mr-coach').setAttribute('role', 'status');
          this.disabled = true;
        });
        button(attempt, 'Show the check', show, true);
      } else {
        var cue = false;
        respond(attempt, check, function (right, raw, controls, warning) {
          if (right) { show(); return; }
          warning.textContent = check.hint;
          if (!cue) button(controls, 'Show the check', show);
          cue = true;
          attempt.querySelector('input').select();
        });
      }
      heading.tabIndex = -1;
      heading.focus();
    });
  }

  // The same three unscored examples run on the board, after a check and
  // in the stand-alone file. Do not pass a score session into this activity.
  function runStepPractice(panel, lesson, student, from, leave, back) {
    var items = lesson.blocks[0].items;
    var focus = lesson.focus;
    var start = from === 1 || from === 2 ? from : focus.from;
    var stages = ['Watch', 'Together', 'Try alone'];
    var parts = ['A', 'B', 'Finish'];
    var attempted = false, helped = false;
    var card;
    panel.hidden = false;
    panel.dataset.practice = lesson.lessonId;
    panel.__mrLesson = lesson;
    function point(node) { node.tabIndex = -1; focusPrompt(node); }
    function startStage(stage) {
      mrSpeaker(panel.ownerDocument).stop();
      panel.replaceChildren();
      var track = put(panel, 'ol', '', 'mr-track mr-review-track');
      track.setAttribute('aria-label', 'Step practice');
      stages.forEach(function (name, n) {
        var li = put(track, 'li', (n + 1) + '. ' + name, n < stage ? 'mr-complete' : '');
        if (n === stage) li.setAttribute('aria-current', 'step');
      });
      card = put(panel, 'div', '', 'mr-card mr-focus');
      var footer = put(panel, 'div', '', 'mr-foot');
      if (!student) button(footer, 'Print step practice', function () { panel.ownerDocument.defaultView.print(); });
      if (leave) button(footer, back, function () {
        delete panel.dataset.practice;
        leave();
      });
    }
    function heading(item, caption, drawing) {
      put(card, 'p', caption + ' · unscored', 'mr-eyebrow');
      var title = put(card, 'h2', item.prompt);
      if (drawing) showDrawing(put(card, 'div', '', 'mr-art'), item.drawing[drawing]);
      return title;
    }
    function addLargePrint(item) {
      var label = panel.dataset.savePaper ? 'Save this problem in large type to print' : 'Print this problem in large type';
      var large = put(card, 'button', label, 'btn btn-small mr-print-large');
      large.type = 'button';
      large.dataset.item = item.id;
    }
    function previous(item, count) {
      if (!count) return;
      var box = put(card, 'div', '', 'mr-previous');
      item.work.slice(0, count).forEach(function (p, i) {
        put(box, 'p', parts[i] + ' · ' + p.model);
      });
    }
    function solution(item, raw) {
      var value = item.answer + (item.unit ? ' ' + item.unit : '');
      var note = put(card, 'p', value, 'mr-answer');
      if (raw && raw.includes('/') && raw.replace(/\s/g, '') !== item.answer && checkEntry(item, raw)) {
        put(card, 'p', raw + ' and ' + item.answer + ' name the same amount.');
      }
      put(card, 'p', item.explanation);
      return note;
    }
    function watch(index, reveal) {
      startStage(0);
      var item = items[0], finish = index === 2;
      var title = heading(item, 'Watch · Set ' + lesson.number, finish && reveal ? 'model' :
        index || reveal ? 'working' : 'hint');
      if (index === start && !reveal) {
        var label = put(card, 'label', student ? 'Start with' : 'Which step needs practice?', 'mr-focus-picker');
        var picker = put(label, 'select');
        focus.names.forEach(function (name, n) {
          var choice = put(picker, 'option', n === 2 ? parts[n] : 'Step ' + parts[n]);
          choice.setAttribute('aria-label', choice.textContent + ' · ' + name);
          choice.value = String(n);
        });
        picker.value = String(start);
        picker.addEventListener('change', function () {
          start = Number(picker.value);
          watch(start, false);
          card.querySelector('select').focus();
        });
      }
      previous(item, index);
      var box = put(card, 'div', '', 'mr-step');
      var line = put(box, 'h3', parts[index] + ' · ' + focus.names[index]);
      put(box, 'p', finish ? item.finish : item.work[index].question);
      listenBar(box, function () {
        var spoken = parts[index] + '. ' + focus.names[index] + '. ' + (finish ? item.finish : item.work[index].question);
        if (reveal && !finish) spoken += ' ' + item.work[index].model;
        if (reveal && finish) spoken += ' ' + item.explanation;
        return spoken;
      }, 'Listen', 'Listen to this step');
      if (reveal && !finish) put(box, 'p', item.work[index].model, 'mr-step-note');
      if (reveal && finish) solution(item);
      if (!reveal) put(card, 'p', student ? 'Point to the part you will use. Say what you would do.' :
        'Think aloud. Point to the part of the picture that matches each number.', 'hint');
      var row = put(card, 'div', '', 'actions');
      if (reveal) {
        if (finish) button(row, 'Practice with new numbers', together, true);
        else button(row, index ? 'Finish the example' : 'Go to step B', function () { watch(index + 1, false); }, true);
        button(row, 'Cover this step', function () { watch(index, false); });
      } else {
        button(row, finish ? 'Show the answer' : 'Show step ' + parts[index], function () { watch(index, true); }, true);
        if (index > start) button(row, 'Previous step', function () { watch(index - 1, true); });
      }
      offerModel(card, item, row, true, null, true);
      addLargePrint(item);
      syncBoardLang(panel.ownerDocument, lesson, put(card, 'div', '', 'mr-gloss-host'));
      point(index === start && !reveal ? title : line);
    }
    function together() {
      if (start === 2) { whole(false); return; }
      startStage(1);
      practiceSteps(card, items[1], student, function (complete) {
        if (complete) whole(false);
        else watch(start, false);
      }, null, null, { from: start, names: focus.names, exit: 'Back to the example' });
    }
    function whole(alone) {
      startStage(alone ? 2 : 1);
      var item = items[alone ? 2 : 1];
      var title = heading(item, alone ? helped || attempted ? 'Try again' : 'Try alone' : 'Finish together',
        alone ? (item.build.kind === 'frame' ? 'question' : '') : 'working');
      if (!alone) previous(item, 2);
      put(card, 'p', alone ? (student ? 'Solve the whole problem. You can draw or write on paper.' :
        'Wait for a response. Ask how the learner decided before giving a cue.') : item.finish, 'hint');
      listenBar(card, function () { return alone ? item.prompt : item.prompt + ' ' + item.finish; }, 'Listen', 'Listen to this problem');
      var actions, shown = false;
      if (student) {
        actions = respond(card, item, function (right, raw, row, warning) {
          if (right) { solved(alone, raw); return; }
          if (alone) attempted = true;
          warning.textContent = errorCue(item, raw) + ' Try again.';
          card.querySelector('input').select();
          if (!shown) button(row, 'Show the solution', function () {
            if (alone) helped = true;
            solved(alone);
          });
          shown = true;
        });
      } else {
        actions = put(card, 'div', '', 'actions');
        button(actions, 'Show the solution', function () { solved(alone); }, true);
        button(actions, 'Give a cue', function () {
          if (alone) helped = true;
          this.remove();
          point(put(card, 'p', item.hint, 'mr-coach'));
        });
      }
      if (!alone) {
        offerModel(card, item, actions, true);
        button(actions, 'Back to the example', function () { watch(start, false); });
      }
      button(actions, 'Work in steps', function () {
        if (alone) helped = true;
        var saved = card.ownerDocument.createDocumentFragment();
        while (card.firstChild) saved.appendChild(card.firstChild);
        var trigger = this;
        practiceSteps(card, item, student, function (complete) {
          card.replaceChildren(saved);
          if (complete) point(title);
          else trigger.focus();
        });
      });
      addLargePrint(item);
      syncBoardLang(panel.ownerDocument, lesson, put(card, 'div', '', 'mr-gloss-host'));
      point(title);
    }
    function solved(alone, raw) {
      startStage(alone ? 2 : 1);
      var item = items[alone ? 2 : 1];
      var message = !student || !raw ? 'Worked solution' : alone && (attempted || helped) ? 'Correct after practice' : 'Correct';
      var title = heading(item, message, 'model');
      solution(item, raw);
      if (alone) {
        var box = put(card, 'div', '', 'mr-step');
        put(box, 'h3', focus.ask);
        put(box, 'p', 'Say it, draw it or point before looking at an explanation.');
        listenBar(box, function () { return focus.ask + ' Say it, draw it or point before looking at an explanation.'; }, 'Listen', 'Listen to explanation question');
        var sample = put(box, 'details');
        put(sample, 'summary', student ? 'See one explanation' : 'What to listen for');
        put(sample, 'p', focus.listen);
        put(card, 'p', 'Use a different problem on another day to check again without help.', 'hint');
      }
      var row = put(card, 'div', '', 'actions');
      if (!alone) button(row, 'Try one without steps', function () { whole(true); }, !student || !!raw);
      button(row, 'Cover and solve again', function () {
        if (alone) helped = true;
        whole(alone);
      }, student && !raw);
      if (alone) button(row, 'Practice another step', function () {
        helped = true;
        watch(start, false);
      });
      addLargePrint(item);
      var glossHost = put(card, 'div', '', 'mr-gloss-host');
      syncBoardLang(panel.ownerDocument, lesson, glossHost);
      point(title);
    }
    watch(start, false);
  }

  // Reuse the same form once per skill, even if two questions needed help.
  // Detach the entire results view so codes and marks stay off the screen.
  function offerStepPractice(panel, lesson, end, host, student) {
    var missed = end.outcomes.filter(function (row) { return !row.firstTryGotIt; });
    var practice = lesson.stepPractice.filter(function (option) {
      return missed.some(function (row) { return !lesson.mix || row.entry.skill.number === option.number; });
    });
    if (!practice.length) return;
    var box = put(host, 'div', '', 'mr-step');
    put(box, 'h3', 'Practice a step');
    put(box, 'p', 'Watch one example, finish one together and try one on your own. This practice leaves your results unchanged.', 'hint');
    var buttons = put(box, 'div', '', 'mr-choices');
    practice.forEach(function (option) {
      var parts = missed.filter(function (row) { return !lesson.mix || row.entry.skill.number === option.number; })
        .map(function (row) { return end.stepHelp[row.entry.id] || []; });
      var from = parts.some(function (p) { return p[1]; }) && !parts.some(function (p) { return p[0]; }) ? 1 : 0;
      var trigger = button(buttons, 'Practice · ' + option.title, function () {
        var original = panel.ownerDocument.createDocumentFragment();
        var prevLesson = panel.__mrLesson;
        while (panel.firstChild) original.appendChild(panel.firstChild);
        runStepPractice(panel, option, student, from, function () {
          panel.__mrLesson = prevLesson;
          panel.replaceChildren(original);
          trigger.focus();
        }, 'Back to results');
      });
    });
  }

  function board(doc, lesson, student, leave, nextLesson, prior, printExtra, groupLearners, printRecord) {
    if (nextLesson) nextLesson.stepPractice = lesson.stepPractice;
    var panel = doc.getElementById('mr-board');
    var topTag = student ? 'h2' : 'h1';
    var skipModel = lesson.review || lesson.extra;
    var activeLearners = !student && Array.isArray(groupLearners) && groupLearners.length
      ? groupLearners.slice(0, 6) : ['Learner'];
    var multiGroup = !student && activeLearners.length > 1;
    var prefillCode = !student && activeLearners.length === 1 && activeLearners[0] !== 'Learner' ? activeLearners[0] : '';
    var groupDraft = null;
    var groupDraftTurn = null;
    var waitTimer = null;
    function stopWait() {
      if (waitTimer) { doc.defaultView.clearInterval(waitTimer); waitTimer = null; }
    }
    if (doc.defaultView && typeof doc.defaultView.addEventListener === 'function') {
      doc.defaultView.addEventListener('pagehide', stopWait);
    }
    var keyHandler = null;
    function detachKeys() {
      if (keyHandler) { doc.removeEventListener('keydown', keyHandler); keyHandler = null; }
    }
    function exitAll() {
      mrSpeaker(doc).stop();
      stopWait();
      if (doc.defaultView && typeof doc.defaultView.removeEventListener === 'function') {
        doc.defaultView.removeEventListener('pagehide', stopWait);
      }
      detachKeys();
      leave();
    }
    if (!student) {
      keyHandler = function (event) {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || panel.hidden || end) return;
        var tag = event.target && event.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (event.target && event.target.isContentEditable)) return;
        if (!session || session.done() || session.phase() === 'fix' || panel.dataset.practice) return;
        var k = String(event.key || '').toLowerCase();
        var correctLabel = session.helped() ? 'Correct with help' : 'Correct independently';
        var map = multiGroup ? { r: 'Reveal answer', h: 'Show a hint', w: '3-second think time' }
          : { r: 'Reveal answer', g: correctLabel, n: 'Not yet', h: 'Show a hint', w: '3-second think time' };
        var label = map[k];
        if (!label) return;
        var btn = Array.from(panel.querySelectorAll('button')).find(function (b) {
          return b.textContent === label && !b.disabled && !b.closest('[hidden]');
        });
        if (btn) { event.preventDefault(); btn.click(); }
      };
      doc.addEventListener('keydown', keyHandler);
    }
    panel.dataset.set = lesson.mix ? 'mix' : lesson.compare ? 'compare' : lesson.extra ? 'extra' : lesson.review ? 'review' : 'lesson';
    if (student && skipModel) {
      doc.title = lesson.mix ? lesson.title : (lesson.extra ? 'More practice' : 'Math review') + ' · Set ' + lesson.number;
      doc.querySelector('h1').textContent = doc.title;
    }
    var items = lesson.blocks[0].items;
    var startedAt = Date.now();
    var stage = 0;
    var steps = 0;
    var guided = false;
    var guidedResponse = '';
    var explaining = false;
    var session;
    var displayed;
    var spaced;
    var responses = Object.create(null);
    // Record the strongest help actually shown per part. Keep rehearsal
    // entries and all discussion work out of the response history.
    var stepHelp = Object.create(null);
    var modelHelp = Object.create(null);
    var phases = lesson.compare ? ['Watch', 'Compare', 'Solve', 'Apply'] : skipModel ? ['Try one', 'Try another', 'Apply'] :
      student ? ['Watch', 'Together', 'Your turn', 'Apply'] : ['I do', 'We do', 'You do', 'Apply'];
    var labels = { pending: 'Not yet', independent: 'Independent', corrected: 'Corrected', prompted: 'Prompted', transferred: 'Transferred' };
    var end;
    function beginChecks() {
      stage = skipModel ? 0 : 2;
      session = di.createModelSession(items.slice(stage), { learners: activeLearners },
        { startAtCheck: true, transferId: items[items.length - 1].id, maxRechecks: 1 });
      render();
    }
    function footer() {
      if (student) return;
      var foot = put(panel, 'div', '', 'mr-foot');
      button(foot, 'Print a blank student copy', function () { doc.defaultView.print(); });
      if (multiGroup && printRecord) button(foot, 'Print blank group record', printRecord);
      if (session && session.canUndo()) {
        button(foot, 'Undo last mark', function () {
          groupDraft = null;
          groupDraftTurn = null;
          session.undo();
          render();
        });
      }
      var exit = button(foot, end ? 'Choose another lesson' : 'End lesson', function () {
        if (end || !session || !session.canUndo()) { exitAll(); return; }
        exit.hidden = true;
        var confirm = put(panel, 'div', '', 'mr-step');
        var prompt = put(confirm, 'h3', 'Leave this lesson?');
        put(confirm, 'p', 'Leaving now clears the marks from this lesson.');
        var choices = put(confirm, 'div', '', 'actions');
        function cancel() {
          confirm.remove();
          exit.hidden = false;
          exit.focus();
        }
        button(choices, 'Keep this lesson', cancel);
        button(choices, 'Leave and discard marks', exitAll);
        confirm.addEventListener('keydown', function (event) {
          if (event.key === 'Escape') { event.stopPropagation(); cancel(); }
        });
        prompt.tabIndex = -1;
        prompt.focus();
      });
    }
    function finish() {
      end = session.summary();
      end.stepHelp = stepHelp;
      end.modelHelp = modelHelp;
      end.startedAt = startedAt;
      end.durationSec = Math.max(1, Math.round((end.finishedAt - startedAt) / 1000));
      var card = put(panel, 'div', '', 'mr-card');
      if (!student) put(card, 'p', lesson.title, 'mr-eyebrow');
      var heading = put(card, topTag, lesson.compare ? 'Comparison complete' : lesson.review ? 'Review complete' : student || lesson.extra ? 'Practice complete' : 'Lesson complete');
      var body = put(card, 'ol', '', 'mr-outcomes');
      if (lesson.compare) body.type = 'A';
      body.start = skipModel ? 1 : 3;
      var review = [];
      end.outcomes.forEach(function (row, index) {
        var result = put(body, 'li');
        var key = di.evidence(row);
        put(result, 'strong', row.entry.prompt);
        var support = row.prompted && key !== 'prompted' ? ' · hint used' : '';
        if (row.prompted && key === 'corrected' && row.tries === 2 && row.recheckCorrect) {
          support = ' · Help on the first try. Correct without help on the retry.';
        }
        put(result, 'p', labels[key] + ' · ' + row.tries + (row.tries === 1 ? ' try' : ' tries') +
          support, 'hint');
        if (multiGroup && end.outcomesByLearner) {
          var perLearner = end.learners.map(function (learnerCode) {
            var mine = (end.outcomesByLearner[learnerCode] || [])[index];
            return learnerCode + ': ' + labels[di.evidence(mine)];
          }).join(' · ');
          put(result, 'p', perLearner, 'mr-problem-group');
        }
        offerCheck(card, result, row.entry, student, lesson.compare ? 'CD'[index] : index + body.start);
        if (!row.firstTryGotIt) review.push(row);
      });
      put(card, 'p', review.length
        ? (student ? 'Try the tricky step again tomorrow. ' : 'Check again without a cue next lesson. ') + review[0].entry.hint
        : 'Next time, make up a new problem that uses this idea and explain how to solve it.', 'mr-coach');
      put(card, 'p', (skipModel ? 'The three new problems count.' : 'Only the last two problems count.') +
        ' A retry never replaces the first try.' + (prior ? ' Your file will include both the lesson and the extra practice.' : ''), 'hint');
      if (Object.keys(stepHelp).length || (prior && Object.keys(prior.summary.stepHelp).length)) {
        put(card, 'p', 'The file notes which steps showed extra cues or models. Your practice answers for those steps stay out of the file.', 'hint');
      }
      if (Object.keys(modelHelp).length || (prior && Object.keys(prior.summary.modelHelp).length)) {
        put(card, 'p', 'The file notes whether a model check gave a cue or matched the problem. Your moves stay private.', 'hint');
      }
      if (multiGroup) {
        var groupBox = put(card, 'ul', '', 'mr-group-summary');
        groupBox.setAttribute('aria-label', 'Summary by learner code');
        end.learners.forEach(function (learnerCode) {
          var rows = (end.outcomesByLearner && end.outcomesByLearner[learnerCode]) || [];
          var counts = { independent: 0, corrected: 0, prompted: 0, transferred: 0, pending: 0 };
          rows.forEach(function (r) { counts[di.evidence(r)] = (counts[di.evidence(r)] || 0) + 1; });
          var summaryText = Object.keys(counts).filter(function (k) { return counts[k]; }).map(function (k) {
            return labels[k] + ' ' + counts[k];
          }).join(' · ');
          put(groupBox, 'li', learnerCode + ' — ' + summaryText);
        });
      }
      offerStepPractice(panel, lesson, end, card, student);
      var code = null;
      if (!multiGroup) {
        var label = put(card, 'label', 'Code name for results (optional)');
        code = put(label, 'input', null, 'mr-code');
        code.autocomplete = 'off';
        code.maxLength = 40;
        code.placeholder = 'Code only, e.g. Blue7';
        if (prior) code.value = prior.code;
        else if (prefillCode) code.value = prefillCode;
      }
      var row = put(card, 'div', '', 'actions');
      var status = put(card, 'p', '', 'hint');
      status.setAttribute('role', 'status');
      button(row, 'Save results CSV', function () {
        var suffix = prior ? '-lesson-and-practice' : lesson.compare ? '-compare' : lesson.review ? '-review' : lesson.extra ? '-practice' : '';
        var csv = multiGroup
          ? makeGroupCsv(lesson, end, responses, prior)
          : makeCsv(lesson, end, code.value, responses, student, prior);
        download(doc, lesson.lessonId + (multiGroup ? '-group' : '') + suffix + '-results.csv', csv, 'text/csv');
        status.textContent = student ? 'Give the saved CSV file to your teacher.' :
          multiGroup ? 'Open the downloaded multi-learner CSV in Packets Results.' : 'Open the downloaded CSV in Packets Results.';
      }, true);
      if (!student) {
        var sendBtn = button(row, 'Send to Add Up Results', function () {
          var suffix = prior ? '-lesson-and-practice' : lesson.compare ? '-compare' : lesson.review ? '-review' : lesson.extra ? '-practice' : '';
          var fname = lesson.lessonId + (multiGroup ? '-group' : '') + suffix + '-results.csv';
          var csv = multiGroup
            ? makeGroupCsv(lesson, end, responses, prior)
            : makeCsv(lesson, end, code.value, responses, student, prior);
          var w = doc.defaultView;
          var core = w && w.AlloPacketTeachCore;
          if (core && typeof core.sendCsvToAddUpResults === 'function') {
            core.sendCsvToAddUpResults(doc, w, { csv: csv, name: fname, statusEl: status });
            return;
          }
          if (w && w.AlloPacketHandoff && typeof w.AlloPacketHandoff.redirect === 'function') {
            try {
              var Enc = (w && typeof w.TextEncoder === 'function' && w.TextEncoder) || (typeof TextEncoder === 'function' ? TextEncoder : null);
              if (Enc) {
                var bytes = new Enc().encode(csv);
                w.AlloPacketHandoff.redirect(
                  { name: fname, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
                  'packets-results.html', '#import-results'
                ).catch(function () { download(doc, fname, csv, 'text/csv'); });
                status.textContent = 'Sent ' + fname + ' to Add up results.';
                return;
              }
            } catch (_) {}
          }
          download(doc, fname, csv, 'text/csv');
          status.textContent = 'Open the downloaded CSV in Packets Results.';
        });
        sendBtn.setAttribute('data-studio-send-results', '1');
      }
      if (nextLesson) {
        button(row, 'Try three new problems', function () {
          stopWait();
          detachKeys();
          board(doc, nextLesson, student, leave, null,
            { lesson: lesson, summary: end, responses: responses, code: code ? code.value : '' },
            printExtra, groupLearners, printRecord);
        });
        button(row, panel.dataset.savePaper ? 'Save extra practice to print' : 'Print extra practice', printExtra);
        put(card, 'p', 'Use the same three problems on screen or on paper. On screen you can save both sets of results together. Save the different review problems for another day.', 'hint');
      }
      if (student) button(row, 'Repeat this set', function () {
        var repeat = this;
        repeat.hidden = true;
        var confirm = put(card, 'div', '', 'mr-step');
        var prompt = put(confirm, 'h3', 'Start this set again?');
        put(confirm, 'p', 'Starting again clears these results. Save your CSV first if you want to keep it.');
        var choices = put(confirm, 'div', '', 'actions');
        function cancel() {
          confirm.remove();
          repeat.hidden = false;
          repeat.focus();
        }
        button(choices, 'Keep these results', cancel);
        button(choices, 'Start again', function () { board(doc, lesson, true, null, nextLesson, null, printExtra); });
        confirm.addEventListener('keydown', function (event) {
          if (event.key === 'Escape') { event.stopPropagation(); cancel(); }
        });
        prompt.tabIndex = -1;
        prompt.focus();
      });
      footer();
      heading.tabIndex = -1;
      heading.focus();
    }
    function answer(card, item, response) {
      put(card, 'p', item.answer + (item.unit ? ' ' + item.unit : ''), 'mr-answer');
      if (response && item.answer.indexOf('/') >= 0) {
        var fraction = response.replace(/\s/g, '');
        if (fraction !== item.answer && checkEntry(item, fraction)) {
          put(card, 'p', 'Your answer ' + fraction + ' and ' + item.answer + ' name the same amount.', 'mr-coach');
        }
      }
      put(card, 'p', item.explanation);
    }
    function warmUp() {
      mrSpeaker(doc).stop();
      panel.replaceChildren();
      var probe = lesson.warmup;
      var card = put(panel, 'div', '', 'mr-card');
      put(card, 'p', 'Warm-up · unscored', 'mr-eyebrow');
      var prompt = put(card, topTag, probe.prompt);
      listenBar(card, function () { return probe.prompt; }, 'Listen', 'Listen to warm-up');
      var attempt = put(card, 'div');
      function show(right) {
        attempt.replaceChildren();
        var feedback = put(attempt, 'p', student ? (right ? 'Correct.' : 'Try this step with me.') : 'Listen for the reasoning.', 'hint');
        feedback.setAttribute('role', 'status');
        put(attempt, 'p', probe.answer, 'mr-answer');
        put(attempt, 'p', probe.model);
        button(attempt, student ? 'Cover and try again' : 'Cover and ask again', warmUp);
        feedback.tabIndex = -1;
        feedback.focus();
      }
      if (student) respond(attempt, probe, show);
      else {
        put(attempt, 'p', 'Ask for an answer before showing the model. Let the learner say, draw or point to the idea.', 'hint');
        button(attempt, 'Show warm-up answer', show, true);
      }
      button(put(card, 'div', '', 'actions'), 'Back to the lesson', render);
      footer();
      prompt.tabIndex = -1;
      prompt.focus();
    }
    function firstStep(card, item, ready, prediction) {
      var step = prediction || item.step;
      var box = put(card, 'div', '', 'mr-step');
      box.setAttribute('role', 'group');
      var prompt = put(box, 'h3', step.question);
      prompt.id = 'mr-step-question';
      box.setAttribute('aria-labelledby', prompt.id);
      var choices = put(box, 'div', '', 'mr-choices');
      var feedback = put(box, 'p', '', 'mr-step-note');
      feedback.setAttribute('role', 'status');
      step.choices.forEach(function (choice) {
        var pick = button(choices, choice, function () {
          if (choice !== step.answer) {
            pick.disabled = true;
            feedback.textContent = prediction ? step.cue + ' Predict again.' : step.why + ' Try this step again.';
            choices.querySelector('button:not(:disabled)').focus();
            return;
          }
          choices.remove();
          feedback.textContent = 'Yes. ' + step.why;
          ready();
          feedback.tabIndex = -1;
          feedback.focus();
        });
      });
    }
    function offerSteps(card, item, controls) {
      var recap;
      function modelChecked(event) {
        if (!student || !session) return;
        var used = modelHelp[item.id] || (modelHelp[item.id] = {});
        used[event] = true;
      }
      offerModel(card, item, controls, false, modelChecked);
      var start = button(controls, 'Work in steps', function () {
        // Restore the original controls and any unfinished whole answer, even
        // when the learner returns early. Never reset the support flag here.
        var original = doc.createDocumentFragment();
        while (card.firstChild) original.appendChild(card.firstChild);
        practiceSteps(card, item, student, function (complete) {
          card.replaceChildren(original);
          if (!complete) { start.focus(); return; }
          if (recap) recap.remove();
          recap = put(card, 'div', '', 'mr-step mr-recap');
          card.insertBefore(recap, card.querySelector('label') || controls);
          var title = put(recap, 'h3', item.finish);
          var details = put(recap, 'details');
          put(details, 'summary', 'Review both steps');
          item.work.forEach(function (part) { put(details, 'p', part.model); });
          title.tabIndex = -1;
          title.focus();
        }, function (index, help) {
          if (!student || !session) return;
          var used = stepHelp[item.id] || (stepHelp[item.id] = []);
          if (used[index] !== 'model') used[index] = help;
        }, modelChecked);
      });
    }
    function supportedRetry(card, item) {
      function advance() { session.advancePhase(); render(); }
      var attempts = responses[item.id] || [];
      put(card, 'p', student ? errorCue(item, attempts[attempts.length - 1]) : item.hint, 'mr-coach');
      firstStep(card, item, function () {
        if (!student) {
          put(card, 'p', 'Have the learner finish the problem and explain each step.', 'hint');
          var controls = put(card, 'div', '', 'actions');
          button(controls, 'Continue after practicing', advance, true);
          offerSteps(card, item, controls);
          return;
        }
        put(card, 'p', 'Now solve the whole problem. This practice try is unscored.', 'hint');
        var buttons = respond(card, item, function (right, raw) {
          card.replaceChildren();
          var note = put(card, 'p', right ? 'You worked it out.' : 'Follow the worked example.', 'mr-eyebrow');
          note.setAttribute('role', 'status');
          put(card, topTag, item.prompt);
          showDrawing(put(card, 'div', '', 'mr-art'), item.drawing.model);
          if (!right) put(card, 'p', item.correction, 'mr-coach');
          answer(card, item, raw);
          var next = put(card, 'div', '', 'actions');
          if (!right) button(next, 'Cover and practice again', render, true);
          button(next, 'Continue', advance, right);
          note.tabIndex = -1;
          note.focus();
        });
        offerSteps(card, item, buttons);
      });
    }
    function recall(card, other, turn) {
      mrSpeaker(doc).stop();
      card.replaceChildren();
      put(card, 'p', turn ? 'One other problem · unscored' : 'Finish the example · unscored', 'mr-eyebrow');
      var prompt = put(card, topTag, other.prompt);
      listenBar(card, function () { return other.prompt; }, 'Listen', 'Listen to this problem');
      showDrawing(put(card, 'div', '', 'mr-art'), other.drawing.question);
      put(card, 'p', turn ? 'Try this earlier example before coming back to the last problem.' : other.finish, 'hint');
      var controls = put(card, 'div');
      function check(right, raw) {
        controls.replaceChildren();
        var feedback = put(controls, 'p', student ? (right ? 'Correct.' : other.correction) : 'Check the response together.', 'mr-coach');
        answer(controls, other, raw);
        button(put(controls, 'div', '', 'actions'), turn ? 'Return to the check' : 'Back to the lesson', function () {
          if (turn) spaced = turn;
          render();
        }, true);
        feedback.tabIndex = -1;
        feedback.focus();
      }
      if (student) respond(controls, other, check);
      else button(put(controls, 'div', '', 'actions'), 'Show the solution', check, true);
      prompt.tabIndex = -1;
      prompt.focus();
    }
    function spaceLastReturn(turn) {
      // A short set can end with an immediate repeat. Recall an earlier
      // example with a different answer first, outside the scored session.
      if (!turn.isRecheck || spaced === turn || session.phase() === 'fix') return false;
      var previous = session.queue()[session.index() - 1];
      if (!previous || previous.key !== turn.key) return false;
      var other = items.find(function (example) { return example.answer !== turn.entry.answer; });
      if (!other) return false;
      recall(put(panel, 'div', '', 'mr-card'), other, turn);
      footer();
      return true;
    }
    function render() {
      mrSpeaker(doc).stop();
      stopWait();
      panel.replaceChildren();
      panel.hidden = false;
      panel.__mrLesson = lesson;
      end = null;
      if (session && session.done()) { finish(); return; }
      var turn = session && session.current();
      if (turn) {
        if (spaceLastReturn(turn)) return;
        if (displayed !== turn) session.beginResponse();
        displayed = turn;
        stage = items.indexOf(turn.entry);
      }
      var item = items[stage];
      var fix = turn && session.phase() === 'fix';
      var shown = turn ? session.revealed() && !(fix && student) : stage === 0 ? steps === 3 : guided && !explaining;
      var hint = turn ? session.hintShown() : !explaining && (stage === 1 || steps > 0);
      var track = put(panel, 'ol', '', 'mr-track' + (skipModel ? ' mr-review-track' : ''));
      track.setAttribute('aria-label', 'Lesson steps');
      phases.forEach(function (text, i) {
        var part = put(track, 'li', (lesson.compare ? 'ABCD'[i] : i + 1) + '. ' + text, i < stage ? 'mr-complete' : '');
        if (i === stage) part.setAttribute('aria-current', 'step');
      });
      var card = put(panel, 'div', '', 'mr-card');
      var totalChecks = items.length - (skipModel ? 0 : 2);
      var checkPos = turn && !turn.isRecheck ? stage - (skipModel ? 0 : 2) + 1 : 0;
      var context = fix ? 'Check one step · unscored' : turn && turn.isRecheck ? 'Try again without help · Return check'
        : !turn ? (stage === 0 ? 'Watch the model' : explaining ? 'Explain your thinking · unscored' : 'Solve together · unscored')
        : (turn.isTransfer ? 'Use the idea in a new problem' : lesson.mix ? 'Review ' + lesson.mix + ' · solve on your own'
        : lesson.review ? 'Fresh review · solve on your own'
        : lesson.extra ? 'More practice · solve on your own' : 'Solve on your own') +
          (checkPos > 0 && totalChecks > 1 ? ' · ' + checkPos + ' of ' + totalChecks : '');
      var paired = lesson.compare && stage === 1;
      if (paired && !guided) context = 'Predict what changes · unscored';
      put(card, 'p', context, 'mr-eyebrow');
      var heading = put(card, topTag, paired ? 'What changed from A to B?' : item.prompt);
      heading.tabIndex = -1;
      var current = card;
      if (paired) {
        var pair = put(card, 'div', '', 'mr-compare');
        var first = put(pair, 'div');
        put(first, 'p', 'A · ' + items[0].prompt);
        showDrawing(put(first, 'div', '', 'mr-art'), items[0].drawing[shown ? 'model' : 'question']);
        current = put(pair, 'div');
        put(current, 'p', 'B · ' + item.prompt);
      }
      // A dot frame is the question. Other diagrams fade on transfer and review.
      var frame = /^(five|ten)-frame-/.test(item.id);
      var drawing;
      if (!turn || shown || hint || frame || (!lesson.compare && !skipModel && !turn.isTransfer && !turn.isRecheck)) {
        drawing = put(current, 'div', '', 'mr-art');
        var illustration = !turn && stage === 0 ? ['question', 'first', 'second', 'model'][steps] :
          shown ? 'model' : hint && !paired ? 'hint' : 'question';
        showDrawing(drawing, item.drawing[illustration]);
      }
      if (!shown && frame) {
        var cover = button(card, 'Cover dots', function () {
          var hidden = !drawing.hidden;
          card.querySelectorAll('.mr-art').forEach(function (art) { art.hidden = hidden; });
          cover.textContent = drawing.hidden ? 'See dots again' : 'Cover dots';
        });
      }
      listenBar(card, function () {
        if (paired) {
          return 'A. ' + items[0].prompt + ' B. ' + item.prompt + (guided ? '' : ' ' + lesson.compare.question);
        }
        var parts = [item.prompt];
        if (!turn && stage === 0 && steps > 0) parts.push(item.steps.slice(0, steps).join(' '));
        if (turn && hint && !shown && !fix) parts.push('Hint: ' + item.hint);
        return parts.join(' ');
      }, 'Listen', 'Listen to this problem');
      if (!turn && stage === 0) {
        var list = put(card, 'ol', '', 'mr-steps');
        list.setAttribute('aria-live', 'polite');
        item.steps.slice(0, steps).forEach(function (step) { put(list, 'li', step); });
        if (!steps) put(card, 'p', student ? 'Look at the picture. What do you notice?' : 'Ask what the learner notices. Think aloud as you reveal each step.', 'hint');
        var controls = put(card, 'div', '', 'actions');
        button(controls, shown ? 'Solve one together' : 'Show step ' + (steps + 1) + ' of 3', function () {
          if (shown) stage = 1;
          else steps++;
          render();
        }, true);
        if (!steps) button(controls, 'Warm up first', warmUp);
        offerModel(card, item, controls, false, null, true);
        if (shown) button(controls, 'Work in steps', function () {
          practiceSteps(card, item, student, function (complete) {
            if (complete) recall(card, item);
            else render();
          });
        });
        if (steps) button(controls, 'Previous step', function () { steps--; render(); });
      } else if (!turn) {
        if (guided) {
          if (shown) {
            if (student) {
              var correct = checkEntry(item, guidedResponse);
              put(card, 'p', correct ? 'Correct.' : item.correction, correct ? 'hint' : 'mr-coach').setAttribute('role', 'status');
            }
            answer(card, item, guidedResponse);
          }
          var check = put(card, 'div', '', 'mr-step');
          put(check, 'h3', lesson.explain.question);
          listenBar(check, function () { return lesson.explain.question; }, 'Listen', 'Listen to explanation question');
          if (explaining) {
            put(check, 'p', student ? 'Say it, draw it or point to the picture. Then check your idea.' :
              'Invite a drawing, a gesture or an explanation. If the idea is unclear, work the example together again.', 'hint');
            var example = put(check, 'details');
            put(example, 'summary', student ? 'Show one explanation' : 'What to listen for');
            put(example, 'p', lesson.explain.listen);
          } else {
            button(check, 'Cover and explain', function () { explaining = true; render(); });
          }
          var release = put(card, 'div', '', 'actions');
          button(release, 'Try one independently', beginChecks, true);
          if (lesson.reason) button(release, 'Check the reasoning', function () { discuss(panel, lesson.reason, student, render); });
          button(release, 'Work this one again', function () { guided = false; guidedResponse = ''; explaining = false; render(); });
        } else {
          if (paired) put(card, 'p', student ? 'Compare the two problems. Make a prediction before solving B.' :
            'Give the learner time to predict and explain. Then select their prediction and solve B together.', 'hint');
          else if (!student) put(card, 'p', 'Ask the learner to choose a step and explain it. Select their response.', 'hint');
          firstStep(card, item, function () {
            if (paired) put(card, 'h3', 'Solve B · ' + item.prompt);
            if (!student) {
              put(card, 'p', 'Work the rest together before revealing the solution.', 'hint');
              var actions = put(card, 'div', '', 'actions');
              button(actions, 'Show the solution', function () { guided = true; render(); }, true);
              offerSteps(card, item, actions);
              return;
            }
            var retry = false;
            var buttons = respond(card, item, function (right, raw, row, warning) {
              if (!right && !retry) {
                retry = true;
                warning.textContent = errorCue(item, raw) + ' Try the whole problem once more.';
                card.querySelector('input').select();
                return;
              }
              guided = true;
              guidedResponse = raw;
              render();
            });
            offerSteps(card, item, buttons);
          }, lesson.compare);
        }
      } else if (fix && student) {
        supportedRetry(card, item);
      } else if (fix) {
        answer(card, item);
        if (!student) put(card, 'p', 'Watch for this mistake. ' + item.misconception, 'hint');
        put(card, 'p', item.correction, 'mr-coach');
        button(put(card, 'div', '', 'actions'), 'Cover and try together', function () {
          var retry = card;
          retry.replaceChildren();
          put(retry, 'p', 'Supported practice · unscored', 'mr-eyebrow');
          var prompt = put(retry, 'h2', item.prompt);
          showDrawing(put(retry, 'div', '', 'mr-art'), item.drawing.hint);
          supportedRetry(retry, item);
          prompt.tabIndex = -1;
          prompt.focus();
        }, true);
      } else {
        if (shown) answer(card, item);
        else if (hint) put(card, 'p', item.hint, 'mr-coach');
        if (session.helped()) put(card, 'p', 'A hint was used. This attempt counts as supported.', 'hint');
        var buttons;
        if (student) {
          buttons = respond(card, item, function (right, raw) {
            (responses[item.id] || (responses[item.id] = [])).push(raw);
            session.mark(right);
            if (!right) { render(); return; }
            card.replaceChildren();
            put(card, 'p', 'Correct', 'mr-eyebrow').setAttribute('role', 'status');
            put(card, topTag, item.prompt);
            showDrawing(put(card, 'div', '', 'mr-art'), item.drawing.model);
            answer(card, item, raw);
            button(put(card, 'div', '', 'actions'), 'Continue', render, true).focus();
          });
        } else if (multiGroup) {
          put(card, 'p', shown ? 'Tap each learner to cycle Got it, Not yet or With help, then record marks.' : 'Wait for responses before revealing. Tap each learner code to mark.', 'hint');
          var chips = put(card, 'div', '', 'mr-group-chips');
          chips.setAttribute('role', 'group');
          chips.setAttribute('aria-label', 'Per-learner marks');
          if (groupDraftTurn !== turn || !groupDraft) {
            groupDraftTurn = turn;
            groupDraft = Object.create(null);
            activeLearners.forEach(function (learnerCode) { groupDraft[learnerCode] = true; });
          }
          var pending = groupDraft;
          activeLearners.forEach(function (learnerCode) {
            var chip = put(chips, 'button', '', 'btn btn-small');
            chip.type = 'button';
            di.groupButton(chip, learnerCode, pending, session);
          });
          buttons = put(card, 'div', '', 'actions');
          if (!shown) button(buttons, 'Reveal answer', function () { session.reveal(); render(); }, true);
          button(buttons, 'Record group marks', function () {
            var submitted = pending;
            groupDraft = null;
            groupDraftTurn = null;
            session.markGroup(submitted);
            render();
          }, shown);
        } else {
          put(card, 'p', shown ? 'Mark the response given before the reveal.' : 'Wait for a response. Reveal only after the learner answers.', 'hint');
          buttons = put(card, 'div', '', 'actions');
          if (!shown) button(buttons, 'Reveal answer', function () { session.reveal(); render(); }, true);
          if (!session.helped()) button(buttons, 'Correct independently', function () { session.mark(true); render(); }, shown);
          button(buttons, 'Correct with help', function () { session.mark('prompted'); render(); });
          button(buttons, 'Not yet', function () { session.mark(false); render(); });
        }
        if (!student && !shown) {
          var waitBox = put(card, 'div', '', 'mr-wait');
          waitBox.hidden = true;
          var waitNote = put(waitBox, 'p', '');
          waitNote.setAttribute('role', 'status');
          var waitBar = put(waitBox, 'progress');
          waitBar.max = 3000;
          waitBar.value = 0;
          var waitBtn = button(buttons, '3-second think time', function () {
            stopWait();
            var started = Date.now();
            var lastLabel = 'Think time · 3s';
            waitBox.hidden = false;
            waitBar.value = 0;
            waitNote.textContent = lastLabel;
            waitBtn.disabled = true;
            waitTimer = doc.defaultView.setInterval(function () {
              var elapsed = Date.now() - started;
              if (elapsed >= 3000) {
                stopWait();
                waitBar.value = 3000;
                waitNote.textContent = 'Time to share.';
                waitBtn.disabled = false;
                return;
              }
              waitBar.value = elapsed;
              var nextLabel = 'Think time · ' + Math.ceil((3000 - elapsed) / 1000) + 's';
              if (nextLabel !== lastLabel) {
                lastLabel = nextLabel;
                waitNote.textContent = nextLabel;
              }
            }, 250);
          });
        }
        if (!student) {
          var keyHint = multiGroup
            ? (!shown ? 'Keys: R reveal · H hint · W think time' : '')
            : (!shown
              ? (session.helped() ? 'Keys: R reveal · G with help · N not yet · W think time' : 'Keys: R reveal · G correct · N not yet · H hint · W think time')
              : (session.helped() ? 'Keys: G with help · N not yet' : 'Keys: G correct · N not yet'));
          if (keyHint) put(card, 'p', keyHint, 'hint mr-keys');
        }
        if (!shown && !hint) button(buttons, 'Show a hint', function () {
          var input = card.querySelector('input');
          var typed = input && input.value;
          session.toggleHint();
          render();
          if (input) panel.querySelector('input').value = typed;
        });
        if (!shown && hint) offerSteps(card, item, buttons);
      }
      if (turn) {
        var largeLabel = panel.dataset.savePaper ? 'Save this problem in large type to print' : 'Print this problem in large type';
        var single = put(card, 'button', largeLabel, 'btn btn-small mr-print-large');
        single.type = 'button';
        single.dataset.item = item.id;
      }
      var glossHost = put(card, 'div', '', 'mr-gloss-host');
      syncBoardLang(doc, lesson, glossHost);
      footer();
      focusPrompt(heading);
    }
    if (skipModel) beginChecks();
    else render();
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeJson(data) {
    return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }

  function page(title, csp, style, content) {
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '"><meta name="referrer" content="no-referrer">' +
      '<title>' + escapeHtml(title) + '</title><style>' +
      '*{box-sizing:border-box}body{font:1.05rem/1.48 system-ui,sans-serif;margin:0 auto;padding:1rem;color:#18243b;max-width:50rem}' +
      'h1,h2,p{margin:0 0 .7rem}h1,h2{line-height:1.22}svg{display:block;width:100%;max-height:13rem;margin:.8rem 0}' +
      ':focus-visible{outline:3px solid #000000;outline-offset:2px}' +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}' +
      style + '</style></head><body>' + content + '</body></html>';
  }
  function policy(script) {
    return "default-src 'none'; script-src '" + script + "'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
  }

  function studentFile(id, set, from, homeLang) {
    var lang = normalizeHomeLang(homeLang);
    var lesson = compile(id, set, from);
    if (lang) { lesson.homeLang = lang; lesson.homeLanguages = [lang]; }
    if (!lesson.review && !lesson.extra && !lesson.compare && !lesson.focus) {
      lesson.followup = compile(id, 'extra');
      if (lang) { lesson.followup.homeLang = lang; lesson.followup.homeLanguages = [lang]; }
    }
    return packStudent(lesson);
  }

  function mixStudentFile(ids, round, homeLang) {
    var lang = normalizeHomeLang(homeLang);
    var lesson = mixLesson(ids, round);
    if (lang) { lesson.homeLang = lang; lesson.homeLanguages = [lang]; }
    return packStudent(lesson);
  }

  // The Packets viewer allows local downloads but blocks modal dialogs.
  // Use the same blank sheet builder in both paths. Never copy the live DOM.
  function studentPrinting(doc, lesson, panel) {
    var framed = doc.defaultView.parent !== doc.defaultView;
    if (framed) panel.dataset.savePaper = 'yes';
    var status = doc.createElement('p');
    status.className = 'hint';
    status.setAttribute('role', 'status');
    function practice() {
      return lesson.focus ? lesson : lesson.stepPractice.find(function (p) { return p.lessonId === panel.dataset.practice; });
    }
    function build(extra, itemId) {
      var active = practice();
      var lang = currentHomeLang(doc, lesson);
      if (active) return extra === 'mat' ? models.matPage(active) : extra === 'large' ? largeProblem(active, itemId, lang) : practiceSheet(active);
      if (extra === 'mat') return workMat(lesson, itemId);
      if (panel.dataset.set === 'reason') return reasoningPage(lesson, false);
      var more = extra === true || panel.dataset.set === 'extra';
      var set = more && lesson.followup ? lesson.followup : lesson;
      return extra === 'large' ? largeProblem(set, itemId, lang) : studentSheet(set, lang);
    }
    function save(content, request, itemId, trigger) {
      var kind = request === 'mat' ? 'work-mat' : request === 'large' ? 'large-print' :
        panel.dataset.practice ? 'step-practice' : request === true ? 'extra' : panel.dataset.set;
      var name = (itemId || panel.dataset.practice || lesson.lessonId) + '-' + kind + '.html';
      var selected = practice();
      var match = request === 'mat' && lesson.mix && lesson.blocks[0].items.find(function (i) { return i.id === itemId; });
      var number = selected ? selected.number : match ? match.skill.number : lesson.number;
      var title = 'Math · ' + kind.replace(/-/g, ' ') + ' · Set ' + number;
      download(doc, name, worksheetDocument(title, content), 'text/html');
      trigger.after(status);
      status.textContent = 'Open the saved file from Downloads in a browser. Choose Print to print it or save it as a PDF.';
    }
    var print = installSheetPrint(doc, build, framed ? save : null);
    var copy = button(doc.querySelector('main'), framed ? 'Save a blank copy to print' : 'Print a blank copy of this set',
      function () { print(false, this); });
    copy.id = 'mr-print';
    return print;
  }

  function packStudent(lesson) {
    withPractice(lesson);
    var title = lesson.focus ? 'Step practice · Set ' + lesson.number : lesson.mix ? lesson.title :
      lesson.compare ? 'Compare and check · Set ' + lesson.number :
      lesson.extra ? 'More practice · Set ' + lesson.number : lesson.review ? 'Math review · Set ' + lesson.number : lesson.title;
    // The exact same check, retry and evidence functions run offline. Normalize
    // line endings before hashing so a file built on Windows verifies anywhere.
    var script = [
      '(function(){', '"use strict";',
      // The verifier reads the complete lesson JSON up to the labels declaration.
      'var lesson=' + safeJson(lesson) + ';', 'var labels={};',
      'var HOME_LANGS=' + safeJson(HOME_LANGS) + ';',
      'var MATH_GLOSSARY=' + safeJson(MATH_GLOSSARY) + ';',
      'var LESSON_TERMS=' + safeJson(LESSON_TERMS) + ';',
      normalizeHomeLang.toString(), langGlossary.toString(), langPrintHtml.toString(), currentHomeLang.toString(),
      familyNoteText.toString(),
      renderLangBox.toString(), syncBoardLang.toString(), mountLangBar.toString(),
      mrSpeaker.toString(), listenBar.toString(),
      showDrawing.toString(), checkEntry.toString(), errorCue.toString(), escapeHtml.toString(),
      (mathRender && typeof mathRender.embedSource === 'function' ? mathRender.embedSource() + ';' : ''),
      mathModels.toString(), 'var models=mathModels();',
      put.toString(), button.toString(), respond.toString(), offerModel.toString(), practiceSteps.toString(),
      runStepPractice.toString(), practiceSheet.toString(), largeProblem.toString(), installSheetPrint.toString(),
      studentPrinting.toString(), focusPrompt.toString(), download.toString(), page.toString(), policy.toString(),
      paperStyle.toString(), worksheetDocument.toString(),
      lesson.focus ? '' : [
        di.laterReview.toString(), di.createModelSession.toString(), di.evidence.toString(), di.supports.toString(),
        'var di={createModelSession:createModelSession,evidence:evidence,supports:supports};',
        makeCsv.toString(), verdictText.toString(), discuss.toString(), reasoningPage.toString(),
        anotherWay.toString(), offerCheck.toString(), workMat.toString(), offerStepPractice.toString(),
        comparePage.toString(), studentSheet.toString(), board.toString()
      ].join('\n'),
      'var panel=document.getElementById("mr-board");',
      'mountLangBar(document,lesson);',
      'var printSheet=studentPrinting(document,lesson,panel);',
      lesson.focus ? 'runStepPractice(panel,lesson,true);' :
        'board(document,lesson,true,null,lesson.followup,null,function(){printSheet(true,this);});', '})();'
    ].join('\n').replace(/\r\n?/g, '\n');
    var hash = verify.sha256(new TextEncoder().encode(script));
    var csp = policy('sha256-' + hash.base64);
    var manifest = { kind: 'alloflow-packet-manifest', version: 1,
      packet: { id: lesson.lessonId, version: lesson.revision, mode: lesson.mode, title: title },
      speech: { engine: 'speechSynthesis',
        when: 'only when the learner presses Listen on a prompt, worked step or explanation invitation',
        voices: 'a voice that runs on this device (localService); none that needs the internet',
        sends: 'nothing' },
      csp: csp, scriptSha256: hash.hex };
    var packedLang = normalizeHomeLang(lesson.homeLang);
    if (packedLang) manifest.homeLanguages = [packedLang];
    return page(title, csp,
      'body{background:#f6f8fc}h1{font-size:1.2rem}h2{font-size:clamp(1.35rem,4vw,2rem)}h2:focus{outline:none}' +
      '.mr-card{background:white;padding:clamp(.85rem,3vw,1.6rem);border:1px solid #c8d4e1;border-radius:1rem}' +
      '.mr-track,.actions{display:flex;gap:.55rem;flex-wrap:wrap;list-style:none;padding:0}.mr-track li{flex:1;border-top:4px solid #bdcadd;padding:.4rem 0;font-size:.9rem}' +
      '.mr-track [aria-current]{font-weight:750;border-color:#3730a3;color:#3730a3}' +
      '.mr-step{background:#eef0fb;border-left:.25rem solid #3730a3;padding:.8rem;border-radius:.35rem;margin:.9rem 0}' +
      '.mr-step h3{font-size:1.07em;line-height:1.35;margin:0}.mr-choices{display:flex;flex-wrap:wrap;gap:.5rem;margin:.75rem 0 0}' +
      '.mr-choices button:disabled{text-decoration:line-through;color:#475569}.mr-step-note:not(:empty){margin:.65rem 0 0}.mr-step-note:focus{outline-offset:.15rem}' +
      '.mr-coach,.mr-answer{padding:.8rem;border-radius:.5rem;background:#eef0fb}.mr-answer{font-weight:bold;font-size:1.4rem}' +
      '.mr-eyebrow{color:#3730a3;font-weight:bold}.hint{color:#475569}.mr-steps li{margin-bottom:.65rem}' +
      '.mr-focus-picker{display:block;font-weight:650;margin:.7rem 0}' +
      '.mr-focus-picker select{display:block;width:100%;max-width:100%;min-height:2.8rem;font:inherit;color:inherit;background:var(--surface,#fff);padding:.5rem;border:1px solid var(--line-strong,#64748b);border-radius:.5rem;margin-top:.3rem}' +
      '.mr-focus .mr-step p,.mr-focus .mr-previous p{margin:.4rem 0 0}.mr-focus .mr-previous{margin:.75rem 0;padding:.6rem .85rem;border-left:3px solid var(--line-strong,#64748b)}' +
      '.mr-focus .mr-art svg{forced-color-adjust:none}.mr-focus button,.mr-step .mr-choices button{white-space:normal;overflow-wrap:anywhere;max-width:100%}' +
      '.mr-compare{display:grid;gap:.8rem;margin:1rem 0}.mr-compare>div{border:1px solid #b4c4d9;border-radius:.65rem;padding:.7rem;font-weight:600}' +
      '.mr-compare svg{margin:.25rem 0 0;forced-color-adjust:none}@media (min-width:42rem){.mr-compare{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
      'input,button{font:inherit;border:1px solid #64748b;border-radius:.55rem;min-height:3rem;padding:.5rem .8rem;max-width:100%}' +
      'input{display:block;width:12rem;margin:.45rem 0}button{font-weight:650;color:#1e293b;cursor:pointer;background:white}' +
      '.mr-entry{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;margin:.45rem 0 .7rem}.mr-entry input{width:min(10rem,70%);margin:0}' +
      '.mr-entry span{font-weight:600}.mr-step-note{margin-bottom:0}' +
      '.btn-primary{color:white;background:#3730a3;border-color:#3730a3}:focus-visible{outline:3px solid #a64a00;outline-offset:3px}' +
      '.mr-outcomes{padding-left:1.35rem}.mr-outcomes p{margin-top:.25rem}.mr-outcomes li::marker{color:#3730a3;font-weight:bold}' +
      '.mr-step>button,.mr-step>p.hint,.mr-step details p{margin-top:.65rem}.mr-step summary{font-weight:650;cursor:pointer;padding:.5rem 0}' +
      '.mr-part h3{margin-bottom:.7rem}.mr-part :focus-visible,.mr-recap :focus-visible{outline-offset:.2rem}' +
      '.mr-print-large{margin-top:.85rem}' +
      '.mr-claims p{margin:.75rem 0 0}.mr-foot{margin:1rem 0}.mr-explain summary{cursor:pointer;font-weight:650;padding:.65rem 0}' +
      '.mr-build [hidden]{display:none!important}.mr-build .mr-art{margin:.85rem 0}' +
      '.mr-build .mr-art svg{margin:auto;max-height:14.5rem}' +
      '.mr-build .mr-progress{font-weight:650;margin:.85rem 0 .5rem}' +
      '.mr-build .mr-step p{margin:.4rem 0 0}' +
      '.mr-move{display:flex;align-items:center;gap:.4rem .8rem;flex-wrap:wrap;padding:.4rem 0;border-top:1px solid var(--line,#c8d4e1)}' +
      '.mr-move-name{flex:1 1 7rem;font-size:1rem;font-weight:600}' +
      '.mr-pile{display:flex;flex-wrap:wrap;gap:.2rem;margin-top:.22rem}' +
      '.mr-pile i{border:.39rem solid var(--accent,#3730a3);border-radius:50%}' +
      '.mr-pile i:nth-child(5n){margin-right:.3rem}' +
      '.mr-tools{display:flex;gap:.45rem;flex-wrap:wrap}' +
      '.mr-build button{max-width:100%}' +
      '#mr-board .mr-tools button{min-width:2.8rem;padding:.46rem .8rem;font-size:1.05rem}' +
      '#mr-board .mr-build button[aria-disabled=true]{opacity:.58;cursor:default;border-style:dashed}' +
      '#mr-board .mr-tools button[aria-pressed=true]{position:relative;background:var(--accent-soft,#eef0fb);border-color:var(--accent,#3730a3);box-shadow:inset 0 0 0 2px var(--accent,#3730a3)}' +
      '.mr-build:not(.mr-build-frame) .mr-tools button[aria-pressed=true]::after{content:"";position:absolute;top:.32rem;right:.43rem;width:.28rem;height:.52rem;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}' +
      '.mr-build .mr-choices{margin-top:.9rem}' +
      '.mr-build-frame .mr-tools{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.25rem;width:min(100%,23rem)}' +
      '#mr-board .mr-build-frame .mr-tools button{min-width:0;font-size:1.4rem;padding:.25rem;text-decoration:none}' +
      '.mr-divider button:nth-child(2){margin-right:.24rem}' +
      '.mr-divider button:nth-child(3){border-left:4px solid currentColor}' +
      '.mr-build-story .mr-tools{display:grid;width:min(100%,32rem);grid-template-columns:repeat(2,minmax(0,1fr))}' +
      '@media (min-width:42rem){.mr-build-story .mr-move:nth-child(n+3) .mr-tools{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
      '@media (max-width:32rem){' +
      '#mr-board .mr-build button{padding-inline:.55rem}' +
      '.mr-build .mr-move:first-child .mr-move-name{flex-basis:100%}' +
      '.mr-build .mr-move{gap:.35rem}' +
      '}' +
      '@media (forced-colors:active){' +
      '#mr-board .mr-tools button[aria-pressed=true],.mr-listen-btn[aria-pressed=true]{outline:2px solid Highlight;outline-offset:-5px}' +
      '.mr-lang-box,.mr-gloss,.mr-lang-bar select{border:1px solid CanvasText}' +
      '#mr-home-lang:focus-visible,.mr-gloss summary:focus-visible,.mr-listen-btn:focus-visible{outline:3px solid Highlight;outline-offset:2px}' +
      '.mr-build .mr-art svg{forced-color-adjust:none;background:white}' +
      '}' +
      '.mr-lang-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem .65rem;margin:.85rem 0;padding:.55rem .8rem;background:#fff;border:1px solid #c8d4e1;border-radius:.6rem}' +
      '.mr-lang-bar label{font-size:.95rem;font-weight:650}.mr-lang-bar select{font:inherit;font-size:.95rem;min-height:2.75rem;max-width:100%;padding:.35rem .6rem;border:1px solid #64748b;border-radius:.5rem;background:#fff;color:#1e293b}' +
      '#mr-home-lang:focus-visible,.mr-gloss summary:focus-visible,.mr-listen-btn:focus-visible{outline:3px solid #a64a00;outline-offset:2px}' +
      '.mr-listen-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem .65rem;margin:.5rem 0 .25rem}' +
      '.mr-listen-btn{min-height:2.75rem;padding:.4rem .85rem;font-size:.95rem}' +
      '.mr-listen-btn[aria-pressed=true]{background:#3730a3;color:#fff;border-color:#3730a3}' +
      '.mr-listen-note{font-size:.9rem;color:#475569}.mr-listen-status:not(:empty){margin:.5rem 0 0;font-size:.92rem;color:#475569}' +
      '.mr-gloss{margin:.85rem 0 0;padding:.75rem .9rem;border:1px solid #64748b;border-inline-start:4px solid #3730a3;border-radius:.55rem;background:#eef0fb;color:#18243b;font-size:.95rem;overflow-wrap:anywhere}' +
      '.mr-gloss[dir=rtl]{text-align:right}.mr-gloss summary{cursor:pointer;font-weight:700;color:#2a2580;min-height:2.75rem;display:flex;align-items:center}' +
      '.mr-gloss-list{list-style:none;margin:.35rem 0 .5rem;padding:0;display:grid;gap:.3rem}' +
      '.mr-gloss-list li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.2rem .75rem;padding:.25rem .45rem;background:#fff;border:1px solid #c8d4e1;border-radius:.35rem}' +
      '.mr-gloss-en{font-weight:650}.mr-lang-cues{list-style:none;margin:.35rem 0 0;padding:.4rem .55rem;background:#fff;border:1px solid #c8d4e1;border-inline-start:3px solid #3730a3;border-radius:.35rem;display:grid;gap:.2rem;font-size:.9rem}.mr-lang-note{margin:.35rem 0 0;font-size:.93rem}.mr-lang-badge{margin:.35rem 0 0;color:#475569;font-size:.85rem;font-weight:600}.mr-lang-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem .65rem;margin:.5rem 0 0}.mr-copy-note{min-height:2.75rem;padding:.35rem .75rem;font-size:.9rem}' +
      '@media (max-width:33rem){.mr-lang-bar select{width:100%}}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}' +
      ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-purple:#CC79A7}' +
      ':root[data-cvd-palette="okabe-ito"] .mr-track [aria-current]{border-color:var(--cvd-blue);color:var(--cvd-blue)}' +
      ':root[data-cvd-palette="okabe-ito"] .mr-step{border-left:.3rem dashed var(--cvd-blue);background:#E6F4FA}' +
      ':root[data-cvd-palette="okabe-ito"] .mr-compare>div{border:2px dashed var(--cvd-vermillion)}' +
      ':root[data-cvd-palette="okabe-ito"] .mr-coach,:root[data-cvd-palette="okabe-ito"] .mr-answer{border:1.5px solid var(--cvd-green);background:#E3F7F0}' +
      ':root[data-cvd-palette="okabe-ito"] .btn-primary{background:var(--cvd-blue);border-color:var(--cvd-blue)}' +
      '@media (prefers-contrast:more){body{background:#fff;color:#000}.mr-card,.mr-step,.mr-coach,.mr-answer,.mr-lang-bar,.mr-gloss,.mr-gloss-list li,button,input,select{border-color:#000;border-width:2px}.mr-step,.mr-gloss{border-inline-start:4px solid #1e1b4b}.btn-primary,.mr-listen-btn[aria-pressed=true]{background:#1e1b4b;border-color:#1e1b4b;color:#fff}}' +
      '#mr-printout{display:none}@page{margin:13mm}@media print{' + paperStyle() +
      'body{padding:0}body.mr-printing>:not(#mr-printout){display:none!important}.mr-listen-bar,.mr-lang-bar,.mr-listen-status,.mr-gloss{display:none!important}#mr-printout{display:block}}',
      '<main><h1>' + escapeHtml(title) + '</h1><div id="mr-board" role="region" aria-label="Math practice"><p>Open this file in a browser with JavaScript enabled.</p></div>' +
      '<p id="mr-listen-status" class="hint mr-listen-status" role="status" aria-live="polite"></p>' +
      '<p class="hint">Works offline. ' + (lesson.focus ? 'Step practice is unscored. No results are saved.' :
        'Save your results before closing. Nothing is sent automatically.') + '</p></main>\n' +
      '<script type="application/json" id="packet-manifest">' + safeJson(manifest) + '</script>\n<script>' + script + '</script>');
  }

  function comparePage(lesson) {
    var items = lesson.blocks[0].items;
    var body = '<main class="mr-sheet mr-compare-sheet"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; Compare and check &nbsp; / &nbsp; Set ' +
      lesson.number + '</p><h1>What changed?</h1></header><p>Code name ____________________ &nbsp; Date ____________</p>' +
      '<p>Watch A. Predict what changes before you solve B together.</p><section class="pair-grid">';
    [0, 1].forEach(function (i) {
      var item = items[i];
      body += '<div><h2>' + (i ? 'B · Solve together' : 'A · Watch and draw') + '</h2><p><b>' + escapeHtml(item.prompt) +
        '</b></p>' + item.drawing.question + '<p class="answer">Answer ______________</p></div>';
    });
    body += '</section><section><h2>Predict before solving B</h2><p>' + escapeHtml(lesson.compare.question) +
      '</p><div class="line"></div><p class="answer"><b>Explain</b> &nbsp; What stayed the same? What changed? Show how you know.</p>' +
      '<div class="line"></div><div class="line"></div></section>';
    [2, 3].forEach(function (i) {
      var item = items[i];
      body += (i === 2 ? '<section class="fold"><h2>C · Cover the top and solve on your own</h2>' :
        '<section><h2>D · Use the idea in a new problem</h2>') +
        '<p><b>' + escapeHtml(item.prompt) + '</b></p>' +
        (item.build.kind === 'frame' ? item.drawing.question : '<div class="work"></div>') +
        '<p class="answer">Answer _______________________' + (item.unit ? ' ' + escapeHtml(item.unit) : '') + '</p></section>';
    });
    return body + '</main>';
  }

  function comparisonKey(lesson) {
    var items = lesson.blocks[0].items, predict = lesson.compare;
    // Show a different follow-up for D. These are possible answers, never
    // attributed to a particular learner or copied into the student file.
    var examples = {
      'five-frame': '1', 'ten-frame': '5', 'count-on': '16', 'doubles': '25', 'near-doubles': '26',
      'make-ten': '10', 'bridge-ten': '12', 'equal-sharing': '5', 'equal-groups': '1', 'full-groups': '2',
      'enough-space': '1', 'equivalent-fractions': '2/4', 'like-denominators': '7/10', 'unlike-denominators': '13/10',
      'decimal-to-percent': '0.72%', 'percent-to-decimal': '54', 'fraction-to-percent': '10%',
      'combine-and-share': '30', 'groups-then-change': '45', 'missing-start': '35'
    };
    function answer(item) { return escapeHtml(item.answer + (item.unit ? ' ' + item.unit : '')); }
    var body = '<main class="mr-key mr-comparison-key"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; Comparison key &nbsp; / &nbsp; Set ' +
      lesson.number + '</p><h1>' + escapeHtml(lesson.title) + '</h1></header><p>' + escapeHtml(lesson.goal) + '</p>' +
      '<section><h2>A · Model aloud</h2><p><b>' + escapeHtml(items[0].prompt) + '</b></p><ol>' +
      items[0].steps.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') +
      '</ol><p><b>Answer</b> &nbsp; ' + answer(items[0]) + '</p></section>' +
      '<section><h2>B · Predict, then solve together</h2><p><b>' + escapeHtml(items[1].prompt) +
      '</b></p><p><b>Ask</b> &nbsp; ' + escapeHtml(predict.question) + '</p><p><b>If unsure</b> &nbsp; ' +
      escapeHtml(predict.cue) + '</p><p><b>Prediction</b> &nbsp; ' + escapeHtml(predict.answer) +
      '. ' + escapeHtml(predict.why) + '</p><p><b>Answer</b> &nbsp; ' + answer(items[1]) +
      ' &nbsp; ' + escapeHtml(items[1].explanation) + '</p></section>' +
      '<aside class="foot"><p><b>Cover the answers</b> &nbsp; ' + escapeHtml(lesson.explain.question) +
      '</p><p><b>Listen for</b> &nbsp; ' + escapeHtml(lesson.explain.listen) + '</p></aside>';
    [2, 3].forEach(function (i) {
      var item = items[i];
      var sample = i === 2 ? item.step.match : examples[lesson.lessonId.slice(5)];
      body += '<section><h2>' + (i === 2 ? 'C · Independent check' : 'D · Apply the idea') + ' &nbsp; / &nbsp; ' + answer(item) +
        '</h2><p><b>' + escapeHtml(item.prompt) + '</b></p><p>' + escapeHtml(item.explanation) +
        '</p><p class="cue"><b>If you hear ' + escapeHtml(sample) + '</b> &nbsp; ' + escapeHtml(errorCue(item, sample)) + '</p></section>';
    });
    return body + '<aside class="foot"><p><b>Record C and D only.</b> &nbsp; Code ___________ &nbsp; Date ___________ &nbsp; Circle each first try.</p>' +
      '<p><b>C</b> &nbsp; Independent / Helped / Not yet &nbsp; &nbsp; &nbsp; <b>D</b> &nbsp; Independent / Helped / Not yet</p>' +
      '<p>After a miss, model one step, cover it and return after another problem. If both were independent, use Fresh review ' +
      lesson.number + ' another day.</p></aside></main>';
  }

  // Build blank sheets only from the built-in questions. Never clone the live
  // board, which may currently show a solution, a code or a response.
  // The only picture needed to read an independent question is a dot
  // frame. Omit all other cues, including any visible on the live board.
  function largeProblem(lesson, itemId, homeLang) {
    var items = lesson.blocks[0].items;
    var index = items.findIndex(function (item) { return item.id === itemId; });
    if (index < 0) throw Error('Choose a problem from this set.');
    var item = items[index];
    var set = lesson.focus ? 'Step practice' : lesson.mix ? 'Mixed review ' + lesson.mix : lesson.extra ? 'Extra practice' : lesson.review ? 'Review' :
      lesson.compare ? 'Compare' : 'Lesson';
    var label = item.problemLetter || index + 1;
    var unit = item.unit || (/%$/.test(item.answer) ? '%' : '');
    return '<main class="mr-sheet mr-large"><header><p class="paper-type">' + set + ' &nbsp; / &nbsp; Set ' +
      escapeHtml(lesson.number) + ' &nbsp; / &nbsp; Problem ' + label + '</p>' +
      '<div class="ident"><span>Code __________________</span><span>Date __________</span></div>' +
      '<h1>' + escapeHtml(item.prompt) + '</h1></header>' +
      (item.build.kind === 'frame' ? item.drawing.question : '') +
      '<div class="write"><b>My work</b> &nbsp; Draw or write.</div>' +
      '<p class="response"><b>My answer</b><span></span>' + escapeHtml(unit) + '</p>' +
      '<p><b>How I know</b> &nbsp; Write, draw or tell someone.</p><div class="line"></div><div class="line"></div>' +
      langPrintHtml(lesson, homeLang) + '</main>';
  }

  function largeBody(id, choice, paired, set, homeLang) {
    var which = set === 'focus' || set === true || set === false ? set : 'extra';
    var lessons = id === 'all' ? routines : routines.filter(function (r) { return r.id === id; });
    if (!lessons.length || !['all', '1', '2', '3'].includes(choice)) throw Error('Choose a lesson and a problem.');
    return lessons.map(function (r) {
      var lesson = compile(r.id, which);
      var mat = paired ? '\n' + models.matPage(lesson) : '';
      var items = which === false ? lesson.blocks[0].items.slice(1) : lesson.blocks[0].items;
      return items.map(function (item, i) {
        return choice === 'all' || Number(choice) === i + 1 ? largeProblem(lesson, item.id, homeLang) + mat : '';
      }).filter(Boolean).join('\n');
    }).join('\n');
  }

  function largeFile(id, choice, paired, set, homeLang) {
    var which = set === 'focus' ? 'Step practice' : set === true ? 'Fresh review' : set === false ? 'Math practice' : 'Extra practice';
    return printDocument(which + ' · Large print' + (paired ? ' with work mats' : ''), 'paper', largeBody(id, choice, paired, set, homeLang));
  }

  function practiceSheet(lesson) {
    var esc = escapeHtml;
    var body = '<main class="mr-sheet mr-practice"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; Step practice &nbsp; / &nbsp; Lesson ' +
      lesson.number + '</p><h1>' + esc(lesson.title) + '</h1></header>' +
      '<p>Code name ____________________ &nbsp; Date ____________</p>';
    lesson.blocks[0].items.forEach(function (item, i) {
      body += '<section' + (i === 2 ? ' class="fold"' : '') + '><h2>' +
        ['1. Follow the example', '2. Finish one together', '3. Fold back the top. Try this one on your own.'][i] +
        '</h2><p><strong>' + esc(item.prompt) + '</strong></p>';
      if (i < 2) {
        body += '<div class="mr-practice-parts"><div>' + item.drawing[i ? 'question' : 'hint'] + '</div><div>';
        item.work.forEach(function (p, k) {
          body += '<p><b>' + (k ? 'B' : 'A') + '</b><span>' + esc(p.question) + '</span><i></i></p>';
        });
        body += '</div></div>';
      } else {
        body += item.build.kind === 'frame' ? item.drawing.question : '<div class="work"></div>';
      }
      body += '<p class="answer">Answer _______________________' + (i === 2 && item.unit ? ' &nbsp; Unit _____________' : '') + '</p>';
      if (i === 2) body += '<p>Show how you know. You can draw, write or explain.</p><div class="line"></div>';
      body += '</section>';
    });
    return body + '</main>';
  }

  function practiceKey(lesson) {
    var esc = escapeHtml, p = lesson.focus;
    var body = '<main class="mr-sheet mr-practice-key"><header><p class="paper-type">Step practice &nbsp; / &nbsp; Teacher key &nbsp; / &nbsp; Lesson ' +
      lesson.number + '</p><h1>' + esc(lesson.title) + '</h1></header>' +
      '<p>Start where help is needed. Supply any earlier step, then pause. Accept a spoken answer, a drawing or a gesture.</p>';
    lesson.blocks[0].items.forEach(function (item, i) {
      body += '<section><h2>' + ['1. Model the steps aloud', '2. Ask the questions on the sheet. Give one cue if needed.',
        '3. Cover the examples. Wait for a first response.'][i] + '</h2><p><strong>' + esc(item.prompt) + '</strong></p>';
      if (!i) {
        body += '<div class="mr-practice-parts"><div>' + item.drawing.model + '</div><div>';
        item.work.forEach(function (part, k) {
          body += '<p><b>' + (k ? 'B' : 'A') + ' · ' + esc(p.names[k]) + '</b> &nbsp; ' + esc(part.model) + '</p>';
        });
        body += '</div></div>';
      } else if (i === 1) {
        item.work.forEach(function (part, k) {
          body += '<p><b>' + (k ? 'B' : 'A') + ' · ' + esc(part.answer) + '</b> &nbsp; ' + esc(part.cue) +
            '<br><b>Model</b> &nbsp; ' + esc(part.model) + '</p>';
        });
        body += '<p><b>Finish</b> &nbsp; ' + esc(item.finish) + '</p>';
      }
      body += '<p><b>' + esc(item.answer + (item.unit ? ' ' + item.unit : '')) + '</b> &nbsp; ' + esc(item.explanation) + '</p>';
      if (i === 2) {
        body += '<p><b>If you hear ' + esc(item.step.match) + '</b> &nbsp; ' + esc(errorCue(item, item.step.match)) + '</p>' +
          '<p><b>Ask</b> &nbsp; ' + esc(p.ask) + '</p><p><b>Listen for</b> &nbsp; ' + esc(p.listen) + '</p>';
      }
      body += '</section>';
    });
    return body + '<aside class="foot"><p><b>First try</b> &nbsp; ' + firstTryBoxes() +
      ' &nbsp; Later try ____________</p><p>Circle the part to revisit &nbsp; A &nbsp; / &nbsp; B &nbsp; / &nbsp; Finish. &nbsp; Try a different problem on ____________.</p></aside></main>';
  }

  function studentSheet(lesson, homeLang) {
    if (lesson.focus) return practiceSheet(lesson);
    if (lesson.compare) return comparePage(lesson);
    var solo = lesson.extra || lesson.review;
    var title = lesson.extra ? 'Extra practice' : lesson.review ? 'Fresh review' : 'Math practice';
    var heading = solo && !lesson.mix ? (lesson.extra ? 'Extra practice' : 'Math review') + ' · Set ' + lesson.number : lesson.title;
    var body = '<main class="mr-sheet' + (lesson.mix ? ' mr-mix-sheet' : '') + '"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; ' +
      (lesson.mix ? 'Independent math' : title + ' &nbsp; / &nbsp; Lesson ' + lesson.number) + '</p><h1>' + escapeHtml(heading) + '</h1></header>' +
      '<p>Code name ____________________ &nbsp; Date ____________</p><p>' +
      (solo ? 'Solve each problem on your own. Draw or write how you know. Include units when they help explain your answer.' :
        'Do the first one together. Try the next two on your own. Draw or write how you know.') + '</p>';
    lesson.blocks[0].items.forEach(function (item, i) {
      if (!solo && i === 0) return;
      var n = solo ? i + 1 : i;
      var frame = /^(five|ten)-frame-/.test(item.id);
      var phase = n === 3 ? 'Apply' : solo ? 'Solve' : n === 1 ? 'Together' : 'Your turn';
      body += (solo ? '<section class="review">' : '<section>') + '<h2>' + n + '. ' + phase +
        '</h2><p><strong>' + escapeHtml(item.prompt) + '</strong></p>';
      if (!solo && n === 1) body += '<p><b>First step</b> &nbsp; ' + escapeHtml(item.step.question) + '</p>';
      body += (frame || (!solo && n < 3) ? item.drawing.question : '<div class="work"></div>') +
        '<p class="answer">Answer _______________________' + (lesson.extra && item.unit ? ' ' + escapeHtml(item.unit) : '') +
        '</p><div class="line"></div></section>';
    });
    if (lesson.mix) body += '<aside class="foot"><p><b>After you finish</b> &nbsp; Pick one answer. Show another way to check it.</p><div class="line"></div></aside>';
    return body + langPrintHtml(lesson, homeLang) + '</main>';
  }

  // The native print dialog, including Ctrl+P, receives only the blank set.
  // The same code runs inside each self-contained practice file.
  function installSheetPrint(doc, build, save) {
    var view = doc.defaultView;
    var request = false;
    var printItem;
    var host = doc.createElement('div');
    host.id = 'mr-printout';
    function clear() {
      request = false;
      printItem = null;
      host.remove();
      host.replaceChildren();
      doc.body.classList.remove('mr-printing');
    }
    view.addEventListener('beforeprint', function () {
      var paper = new view.DOMParser().parseFromString(build(request, printItem), 'text/html');
      host.replaceChildren();
      paper.querySelectorAll('main.mr-sheet').forEach(function (sheet) {
        host.appendChild(doc.importNode(sheet, true));
      });
      doc.body.appendChild(host);
      doc.body.classList.add('mr-printing');
    });
    view.addEventListener('afterprint', clear);
    view.addEventListener('pagehide', clear);
    doc.addEventListener('click', function (event) {
      var target = event.target;
      if (!target.classList) return;
      if (target.classList.contains('mr-print-model') || target.classList.contains('mr-print-large')) {
        printItem = target.dataset.item;
        printSheet(target.classList.contains('mr-print-large') ? 'large' : 'mat', target);
      }
    });
    function printSheet(which, trigger) {
      request = ['steps', 'mat', 'mix', 'mix-steps', 'selection', 'original', 'plan', 'huddle-plan', 'large', 'group-record'].includes(which) ? which : which === true;
      if (save) {
        try { save(build(request, printItem), request, printItem, trigger); }
        finally { clear(); }
      } else view.print();
    }
    return printSheet;
  }

  function paperStyle() {
    return 'body{font-size:11pt;line-height:1.32;background:white}h1{font-size:18pt}h2,.paper-type{color:#3730a3;font-size:11pt;font-weight:700}' +
      '.paper-type{font-size:9pt;text-transform:uppercase;letter-spacing:.06em;border-top:3pt solid #3730a3;padding-top:.45rem}' +
      'header span,h2 span{float:right;color:#495771;font-size:9pt}p,h1,h2,ol{margin:0 0 .36rem}ol{padding-left:1.4rem}' +
      'section{border-top:1px solid #889ab1;break-inside:avoid;padding:.62rem 0 .52rem}.answer{margin:.6rem 0 .2rem}' +
      '.work{height:.95in;border-bottom:1px dotted #a7b4c3}.record{color:#373e5c;font-size:10pt;margin:.65rem 0 .15rem}' +
      '.line{height:1.62rem;border-bottom:1px dotted #64748b}.foot{padding:.62rem .75rem .25rem;border:1px solid #64748b;font-size:10pt;break-inside:avoid}' +
      'svg{max-height:1.22in;margin:.36rem 0}.mr-sheet svg{max-height:1.04in}.mr-sheet .review{font-size:12pt}' +
      '.mr-sheet .review .work{height:1.1in}.mr-sheet .review .line{height:1.28rem}' +
      '.mr-mix-sheet .review .work{height:.87in}.mr-mix-sheet .review svg{max-height:.88in}' +
      '.mr-mix-sheet section{padding:6pt 0 5pt}.mr-mix-sheet .foot{font-size:11pt}.mr-mix-sheet .foot .line{height:23pt;margin-bottom:5pt}' +
      '.mr-mix-key section{padding:6pt 0 4pt;font-size:10.5pt}.mr-mix-key section p,.mr-mix-key h2{margin:0 0 3pt}' +
      '.mr-mix-key .cue{padding-left:10pt;color:#394961}.mr-mix-key .record{margin:5pt 0 0}' +
      '.mr-record section{padding:6pt 0 7pt}.mr-record table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:10pt}' +
      '.mr-record td,.mr-record th{padding:4pt;text-align:left;border:1px solid #8796aa;overflow-wrap:anywhere}.mr-record tbody th{font-weight:500}' +
      '.mr-record th:first-child{width:28%}.mr-record th:nth-child(2){width:39%}.mr-record tbody tr{height:24pt}' +
      '.mr-record.mr-group-record tbody tr{height:28pt}.mr-record.mr-group-record td,.mr-record.mr-group-record th{vertical-align:middle;font-size:9.5pt}' +
      '.mr-record.mr-group-record th:first-child{width:16%}' +
      '.mr-record.mr-cols-4 th:nth-child(2),.mr-record.mr-cols-4 th:nth-child(3){width:26%}.mr-record.mr-cols-4 th:last-child{width:32%}' +
      '.mr-record.mr-cols-5 th:nth-child(2),.mr-record.mr-cols-5 th:nth-child(3),.mr-record.mr-cols-5 th:nth-child(4){width:20%}.mr-record.mr-cols-5 th:last-child{width:24%}' +
      '.mr-mark{display:inline-block;width:8.5pt;height:8.5pt;vertical-align:-1pt;border:1px solid #475569;margin-right:2pt}' +
      '.mr-opt{display:inline-block;white-space:nowrap;margin-right:5.5pt}' +
      '.mr-mark{display:inline-block;width:8pt;height:8pt;vertical-align:baseline;border:1px solid #475569}' +
      '.mr-record section:last-of-type{font-size:10.5pt}.mr-record section:last-of-type p{margin-bottom:6pt}' +
      '@media screen and (max-width:38rem){.mr-record{overflow-wrap:anywhere}.mr-record table{table-layout:auto}}' +
      '.mr-checks section{display:flex;flex-direction:column;margin:7pt 0;min-height:195pt;border:1px dashed #475569;padding:0}' +
      '.mr-checks section>div{padding:8pt 10pt 4pt}.mr-checks .answer{margin:15pt 0 3pt}.mr-checks .record{margin:4pt 0}' +
      '.mr-checks .fold{border-top:1px dotted #475569;margin-top:auto;min-height:75pt}' +
      '.mr-reason{font-size:12pt}.mr-reason svg{max-height:1.55in}.mr-reason .fold{border-top:1.4pt dashed #475569;margin-top:8pt}' +
      '.mr-reason .line{height:25pt}.mr-reason .work{height:1.15in}' +
      '.mr-compare-sheet .pair-grid{display:grid;grid-template-columns:1fr 1fr;gap:20pt}.pair-grid>div{display:flex;flex-direction:column;min-width:0}' +
      '.pair-grid svg{margin:auto 0 0}.mr-compare-sheet .fold{border-top:1.4pt dashed #475569;margin-top:6pt}' +
      '.mr-compare-sheet .work{height:.88in}.mr-compare-sheet .line{height:19pt}.mr-compare-sheet .answer{margin:7pt 0 2pt}' +
      '.mr-large{font-size:18pt;line-height:1.35;overflow-wrap:anywhere;display:flex;flex-direction:column;min-height:9.2in}' +
      '.mr-large .paper-type{font-size:14pt;letter-spacing:.025em;margin-bottom:14pt}' +
      '.mr-large h1{font-size:22pt;line-height:1.28;margin:18pt 0 14pt}' +
      '.mr-large svg{max-height:1.36in;margin:8pt 0}' +
      '.mr-large .write{border:1.1pt solid #586879;border-radius:7pt;flex:1 0 auto;min-height:2.9in;padding:10pt 13pt;margin:14pt 0 22pt}' +
      '.mr-large .response{display:flex;gap:9pt;align-items:baseline;flex-wrap:wrap;margin:0 0 17pt}' +
      '.mr-large .response span{flex:1 1 110pt;border-bottom:1.2pt solid #334155}' +
      '.mr-large .line{height:36pt;border-color:#53687e}' +
      '.mr-large .ident{display:flex;justify-content:space-between;gap:6pt;flex-wrap:wrap;font-size:16pt}' +
      '.mr-large .ident span{font:inherit;float:none;color:#18243b}' +
      '.mr-practice{font-size:12pt}.mr-practice .mr-practice-parts p{display:flex;gap:6pt;align-items:baseline}' +
      '.mr-practice-parts i{flex:none;margin-left:auto;width:43pt;border-bottom:1.1pt solid #475569;align-self:end;margin-bottom:4pt}' +
      '.mr-practice-parts{display:grid;grid-template-columns:38% minmax(0,1fr);gap:12pt;align-items:center;margin:7pt 0}' +
      '.mr-practice-parts svg{margin:0;max-height:1.24in}.mr-practice-parts p{margin:0;min-height:31pt}' +
      '.mr-practice-parts p+p{margin-top:7pt}.mr-practice .fold{border-top:1.4pt dashed #475569;margin-top:5pt}' +
      '.mr-practice .work{height:.95in}.mr-practice .answer{margin:8pt 0}.mr-practice .line{height:28pt}' +
      '.mr-practice-key section{padding:6pt 0 3pt}.mr-practice-key .mr-practice-parts p{min-height:0}' +
      '@media screen and (max-width:35rem){.mr-practice-parts{grid-template-columns:minmax(0,1fr)}}' +
      '.mr-comparison-key section{padding:5pt 0 3pt}.mr-comparison-key .foot:not(:last-child){font-size:11pt;border-left:3pt solid #3730a3}' +
      '.mr-sheet.mr-mat svg{max-height:5.05in;margin:8pt auto}.mr-sheet.mr-pieces svg{max-height:7.7in}' +
      'main+main{margin-top:2rem}.mr-hints section{border:1px dashed #677793;padding:.6rem .8rem .35rem;margin:.5rem 0}' +
      '.mr-hints svg{max-height:1.23in;margin:.32rem auto}.mr-hints h2{font-size:12pt}.mr-hints .cue{font-weight:650}' +
      '.mr-key .cue{font-size:10.5pt}.mr-key section{padding:.48rem 0}.mr-key .record{margin-top:.4rem}' +
      '.mr-lang-print{margin-top:7pt;padding:6pt 8pt;border:1px solid #64748b;border-inline-start:3pt solid #3730a3;border-radius:4pt;font-size:9.5pt;line-height:1.3;break-inside:avoid;color:#18243b}' +
      '.mr-lang-print[dir=rtl]{text-align:right}.mr-lang-print p{margin:0 0 2.5pt}.mr-lang-print ul{list-style:none;display:flex;flex-wrap:wrap;gap:2pt 10pt;margin:2pt 0 4pt;padding:0}' +
      '.mr-lang-print li{margin:0}.mr-lang-print .mr-lang-badge{font-size:8.5pt;color:#475569;margin:0}.mr-large .mr-lang-print{margin-top:8pt;font-size:10.5pt}' +
      '.checks,main+main{break-before:page}';
  }

  function reasoningPage(lesson, key) {
    var reason = lesson.reason;
    var item = reason.item;
    var body = '<main class="' + (key ? 'mr-reason-key' : 'mr-sheet mr-reason') +
      '"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; ' + (key ? 'Discussion key' : 'Math discussion') +
      ' &nbsp; / &nbsp; Lesson ' + lesson.number + '</p><h1>' +
      (key ? escapeHtml(lesson.title) : 'Check the reasoning · Set ' + lesson.number) + '</h1></header>' +
      (key ? '<p>Cover the two steps. Let each learner solve privately before discussing the work.</p>' :
        '<p>Fold the bottom of the page back on the dashed line. Solve first, then unfold.</p>') +
      '<section><h2>1. Solve the problem</h2><p><strong>' + escapeHtml(item.prompt) + '</strong></p>' +
      (key ? item.drawing.model + '<p><b>Solution</b> &nbsp; ' + escapeHtml(item.answer + (item.unit ? ' ' + item.unit : '')) + '</p>' :
        item.drawing.question + '<div class="work"></div><p class="answer">My answer ______________________</p>') +
      '</section><section class="fold"><h2>2. Check someone else’s thinking</h2>' +
      '<p><b>A.</b> &nbsp; ' + escapeHtml(reason.lines[0]) + '</p><p><b>B.</b> &nbsp; ' + escapeHtml(reason.lines[1]) + '</p>';
    if (key) {
      body += '<p><b>If needed, ask</b> &nbsp; ' + escapeHtml(reason.cue) + '</p>' +
        '<p><b>' + escapeHtml(verdictText(reason.verdict)) + '</b> &nbsp; ' + escapeHtml(reason.why) + '</p></section>' +
        '<section><h2>3. Ask for evidence</h2><p><b>' + escapeHtml(reason.ask) + '</b></p>' +
        '<p><b>One explanation</b> &nbsp; ' + escapeHtml(reason.reply) + '</p>' +
        '<p>Invite the learner to show the idea in the model. Cover the work, then ask for a fresh explanation in their own words.</p>' +
        '</section><section><h2>If the learner needs help solving</h2>' +
        '<p>Cover the proposed work. Ask one question at a time. Model only the part that needs practice.</p>';
      item.work.forEach(function (part) {
        body += '<p><b>' + escapeHtml(part.question) + '</b> &nbsp; ' + escapeHtml(part.model) + '</p>';
      });
      body += '<p><b>Finish together</b> &nbsp; ' + escapeHtml(item.finish) + '</p>';
    } else {
      body += '<p><b>Circle the first step to fix, if there is one.</b></p>' +
        '<p>Step A &nbsp; &nbsp; &nbsp; Step B &nbsp; &nbsp; &nbsp; Both work</p></section>' +
        '<section><h2>3. Explain your decision</h2><p>Show how to fix the work. If both steps work, show how you can check them. Use words, numbers or a drawing.</p>' +
        '<div class="work"></div><div class="line"></div><div class="line"></div>';
    }
    return body + '</section></main>';
  }

  function stripStyle() {
    return '.mr-strips section{display:flex;flex-direction:column;min-height:194pt;border:1px dashed #64748b;margin:6pt 0;padding:8pt 9pt;font-size:11.5pt}' +
      '.strip-grid{display:grid;flex:1;align-items:center;grid-template-columns:38% 1fr;gap:10pt;margin:4pt 0}' +
      '.mr-strips .strip-grid svg{max-height:1.18in;margin:0}' +
      '.strip-grid p{display:flex;gap:6pt;align-items:baseline;margin:0;min-height:29pt}' +
      '.strip-grid p+p{margin-top:6pt}.strip-grid span{flex:none;width:42pt;border-bottom:1px solid #475569;margin-left:auto;align-self:end}' +
      '.mr-strips .finish{display:flex;align-items:baseline;gap:8pt;margin:5pt 0 0;min-height:24pt}.finish span{flex:none;margin-left:auto;font-weight:600;align-self:end}' +
      '.mr-strip-key .cue{font-size:10.5pt;margin-left:12pt;color:#394961}.mr-strip-key section{padding:7pt 0}.mr-strip-key .result{margin-bottom:0}' +
      '@media screen and (max-width:36rem){.strip-grid{display:block}.mr-strips .strip-grid svg{margin:8pt auto}.mr-strips .finish{flex-wrap:wrap}}';
  }

  // Match the student worksheet numbering. The demonstration is teacher-only.
  function stripPage(lesson, key) {
    var name = lesson.mix ? 'Mixed review ' + lesson.mix :
      lesson.compare ? 'Compare and check' : lesson.extra ? 'Extra practice' : lesson.review ? 'Fresh review' : 'Teaching lesson';
    var parts = lesson.blocks[0].items.slice(lesson.extra || lesson.review ? 0 : 1);
    var body = '<main class="' + (key ? 'mr-strip-key' : 'mr-sheet mr-strips') +
      '"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; ' + name + ' &nbsp; / &nbsp; ' +
      (lesson.mix ? 'Set ' : 'Lesson ') + lesson.number +
      '</p><h1>' + (key ? 'Step key · ' + escapeHtml(lesson.title) : 'Work in steps · Set ' + lesson.number) + '</h1></header>' +
      (key ? '<p>Ask for each number. Offer a cue if needed, then model just that step. Cover the strip and ask for the whole answer again.</p>' :
        '<p>Cut on the dashed lines. Use one strip after a first try. Write a number on each line.</p>');
    parts.forEach(function (item, i) {
      body += '<section><h2>' + name + ' · Set ' + lesson.number + ' &nbsp; / &nbsp; Problem ' + (lesson.compare ? 'BCD'[i] : i + 1) +
        '</h2><p><strong>' + escapeHtml(item.prompt) + '</strong></p>';
      if (!key) body += '<div class="strip-grid">' + item.drawing.hint + '<div>';
      item.work.forEach(function (part, index) {
        var mark = lesson.compare ? String(index + 1) : index ? 'B' : 'A';
        if (key) {
          body += '<p><b>' + mark + ' &nbsp; ' + escapeHtml(part.answer) + '</b> &nbsp; ' + escapeHtml(part.model) +
            '</p><p class="cue"><b>Cue</b> &nbsp; ' + escapeHtml(part.cue) + '</p>';
        } else {
          body += '<p><b>' + mark + '</b> ' + escapeHtml(part.question) + '<span></span></p>';
        }
      });
      body += key ? '<p class="result"><b>Whole answer &nbsp; ' + escapeHtml(item.answer + (item.unit ? ' ' + item.unit : '')) +
        '</b> &nbsp; ' + escapeHtml(item.explanation) + '</p>' :
        '</div></div><p class="finish"><b>Finish</b> ' + escapeHtml(item.finish) + '<span>Answer &nbsp; ____________</span></p>';
      body += '</section>';
    });
    return body + '</main>';
  }

  function cardPage(lesson) {
    var body = '<main class="mr-hints"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; Extra practice &nbsp; / &nbsp; Lesson ' +
      lesson.number + '</p><h1>Hint cards · Set ' + lesson.number + '</h1></header>' +
      '<p>Cut on the dashed lines. Offer one card after a first try. Cover the card before asking again.</p>';
    lesson.blocks[0].items.forEach(function (item, i) {
      body += '<section><h2>Extra practice · Set ' + lesson.number + ' &nbsp; / &nbsp; Problem ' + (i + 1) + '</h2>' +
        '<p>' + escapeHtml(item.prompt) + '</p>' + item.drawing.hint + '<p class="cue">' +
        escapeHtml(item.step.question) + '</p><p>' + escapeHtml(item.hint) + '</p></section>';
    });
    return body + '</main>';
  }

  // These pages include answers. They are offered as separate downloads
  // and never passed to the native print handler for student sheets.
  function checkCards(lesson) {
    var body = '<main class="mr-checks"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; After extra practice</p>' +
      '<h1>Check another way · Set ' + lesson.number + '</h1></header>' +
      '<p>Cut out the three cards. Fold the answer panels back. Use one card after solving its problem.</p>';
    lesson.blocks[0].items.forEach(function (item, index) {
      var check = anotherWay(item);
      body += '<section><div><h2>Extra practice · Set ' + lesson.number + ' &nbsp; / &nbsp; Problem ' + (index + 1) + '</h2>' +
        '<p><strong>' + escapeHtml(check.question) + '</strong></p><p class="record">If you get stuck &nbsp; ' +
        escapeHtml(check.hint) + '</p><p class="answer">My check _____________________________</p></div>' +
        '<div class="fold"><p><b>Unfold to check</b> &nbsp; ' + escapeHtml(check.model) + '</p>' +
        '<p>Original answer &nbsp; <b>' + escapeHtml(item.answer + (item.unit ? ' ' + item.unit : '')) +
        '</b> &nbsp; How do the two answers fit together?</p></div></section>';
    });
    return body + '</main>';
  }

  function mixKey(lesson) {
    var body = '<main class="mr-mix-key"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; Teacher key</p>' +
      '<h1>' + escapeHtml(lesson.title) + '</h1></header>' +
      '<p>Listen for a first answer before helping. If needed, ask the cue, model the step and cover the work. ' +
      'Save the check for after all three problems.</p>';
    lesson.blocks[0].items.forEach(function (item, i) {
      var check = anotherWay(item);
      var s = item.step;
      var answer = item.answer + (item.unit ? ' ' + item.unit : '');
      var match = s.match + (/%$/.test(item.answer) && !/%$/.test(s.match) ? '%' : '');
      body += '<section><h2>' + (i + 1) + '. ' + escapeHtml(item.skill.title) + ' &nbsp; / &nbsp; Mat ' + item.skill.number + '</h2>' +
        '<p>' + escapeHtml(item.prompt) + '</p>' +
        '<p><b>' + escapeHtml(answer) + '</b> &nbsp; ' + escapeHtml(item.explanation) + '</p>' +
        '<p><b>If you hear ' + escapeHtml(match) + '</b> &nbsp; ' + escapeHtml(s.cue) + '</p>' +
        '<p><b>Check</b> &nbsp; ' + escapeHtml(check.question) + ' &nbsp; <b>' + escapeHtml(check.answer) + '</b></p>' +
        '<p class="cue">' + escapeHtml(check.model) + '</p>' +
        '<p class="record">First try &nbsp; ' + firstTryBoxes() + ' &nbsp; &nbsp; Later try __________</p></section>';
    });
    return body + '<aside class="foot"><p><b>Next time</b> &nbsp; ' +
      (lesson.mix === 'C' ? 'If a step still needs help, use that lesson’s comparison. If the learner is independent, ask them to write and solve a new story.' :
        'Revisit a difficult step with its mat or strip. On another day, give review ' + (lesson.mix === 'A' ? 'B' : 'C') + ' from this set without cues.') +
      '</p></aside></main>';
  }

  function firstTryBoxes() {
    return ['Independent', 'Helped', 'Not yet'].map(function (word) {
      return '<span class="mr-mark"></span> ' + word;
    }).join(' &nbsp; ');
  }

  function blankGroupRecord(lesson) {
    var scored = lesson.review || lesson.extra ? lesson.blocks[0].items : lesson.blocks[0].items.slice(2);
    var labels = scored.map(function (item, i) {
      return lesson.compare ? 'Compare ' + (i ? 'D' : 'C') :
        lesson.mix ? 'Mix ' + lesson.mix + ' · ' + (i + 1) :
        lesson.extra ? 'Practice ' + (i + 1) : lesson.review ? 'Review ' + (i + 1) : '#' + (i + 3);
    });
    var colClass = labels.length >= 3 ? 'mr-cols-5' : 'mr-cols-4';
    var body = '<main class="mr-sheet mr-record mr-group-record ' + colClass + '"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; Small-group record</p>' +
      '<h1>' + escapeHtml(lesson.title) + '</h1></header>' +
      '<p>Date ____________ &nbsp; Keep this sheet private. Mark I (Independent), H (Helped), or N (Not yet) on each first try.</p>' +
      '<section><table><thead><tr><th>Code</th>' +
      labels.map(function (lbl) { return '<th>' + escapeHtml(lbl) + '</th>'; }).join('') +
      '<th>Notes / step (A, B, Finish)</th></tr></thead><tbody>';
    for (var r = 0; r < 6; r++) {
      body += '<tr><th scope="row"></th>' + labels.map(function () {
        return '<td>' + ['I', 'H', 'N'].map(function (letter) {
          return '<span class="mr-opt"><span class="mr-mark"></span>' + letter + '</span>';
        }).join('') + '</td>';
      }).join('') + '<td></td></tr>';
    }
    return body + '</tbody></table></section><section><h2>Problems</h2>' +
      scored.map(function (item, i) {
        return '<p><b>' + escapeHtml(labels[i]) + '</b> &nbsp; ' + escapeHtml(item.prompt) + '</p>';
      }).join('') + '</section></main>';
  }

  function mixRecord(ids) {
    var lessons = ['A', 'B', 'C'].map(function (round) { return mixLesson(ids, round); });
    var body = '<main class="mr-record"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; Teacher record</p>' +
      '<h1>Three-day review · Set ' + lessons[0].number + '</h1></header>' +
      '<p>Code name _____________________ &nbsp; Keep this sheet private.</p>' +
      '<p>Mark the first try before giving a cue. For a retry, cover the work and ask again after a different problem. Note any help the learner still needs.</p>';
    lessons.forEach(function (lesson) {
      body += '<section><h2>Review ' + lesson.mix + ' &nbsp; / &nbsp; Date ___________</h2>' +
        '<table><thead><tr><th>Problem and skill</th><th>First try</th><th>Later try or note</th></tr></thead><tbody>';
      lesson.blocks[0].items.forEach(function (item, i) {
        body += '<tr><th scope="row">' + (i + 1) + '. ' + shortNames[item.skill.number - 1] + '</th>' +
          '<td>' + firstTryBoxes() + '</td><td></td></tr>';
      });
      body += '</tbody></table></section>';
    });
    body += '<section><h2>After the check</h2>' +
      '<p>Choose one skill. Let the learner explain, point or draw before you model the idea.</p>';
    ids.forEach(function (id) {
      var skill = routines.find(function (r) { return r.id === id; });
      body += '<p><b>' + escapeHtml(shortNames[routines.indexOf(skill)]) + '</b> &nbsp; ' + escapeHtml(skill.explain.question) +
        '<br><b>Listen for</b> &nbsp; ' + escapeHtml(skill.explain.listen) + '</p>';
    });
    return body + '</section><p>Next lesson ___________________________________________________________________</p></main>';
  }

  function mixBody(ids, round, kind, all, paired, homeLang) {
    if (kind === 'record') return mixRecord(ids);
    return (all ? ['A', 'B', 'C'] : [round]).map(function (letter) {
      var lesson = mixLesson(ids, letter);
      if (kind === 'guide') return mixKey(lesson);
      if (kind === 'strips' || kind === 'strips-key') return stripPage(lesson, kind === 'strips-key');
      if (kind === 'large') return lesson.blocks[0].items.map(function (item) {
        return largeProblem(lesson, item.id, homeLang) + (paired ? '\n' + workMat(lesson, item.id) : '');
      }).join('\n');
      return studentSheet(lesson, homeLang);
    }).join('\n');
  }

  function mixFile(ids, round, kind, all, paired, homeLang) {
    var names = { paper: 'Student pages', large: 'Large print' + (paired ? ' with work mats' : ''), guide: 'Teacher key', strips: 'Step strips', 'strips-key': 'Step key', record: 'Three-day record' };
    var presetBook = ids === 'all';
    var name = presetBook ? 'Eight sets' : 'Set ' + mixLesson(ids, round).number + ' · ' + (all || kind === 'record' ? 'A, B and C' : round);
    var body = presetBook ? mixes.map(function (group) { return mixBody(group.ids, 'A', kind, true, paired, homeLang); }).join('\n') :
      mixBody(ids, round, kind, all, paired, homeLang);
    return printDocument('Mixed review · ' + name + ' · ' + names[kind], kind, body);
  }

  function worksheetDocument(title, content, extraStyle) {
    return page(title, policy('none'), paperStyle() + (extraStyle || '') +
      '@page{margin:13mm}@media print{body{padding:0}main+main{margin-top:0}}', content);
  }

  function printDocument(title, kind, content) {
    var strips = kind === 'strips' || kind === 'strips-key';
    return worksheetDocument(title, content, strips ? stripStyle() : '');
  }

  function teacherPage(lesson, explain) {
    var extra = lesson.extra;
    var shortSet = extra || lesson.review;
    var labels = ['I do', 'We do', 'You do', 'Apply'];
    var title = extra ? 'Extra practice key' : lesson.review ? 'Review key' : 'Teacher guide';
    function header(part) {
      return '<header' + (part === 2 ? ' class="checks"' : '') + '><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; ' +
        title + ' &nbsp; / &nbsp; Lesson ' + lesson.number + (!shortSet ? ' <span>Page ' + part + ' of 2</span>' : '') +
        '</p><h1>' + escapeHtml(lesson.title) + '</h1></header>';
    }
    function ask(item) {
      return '<p><b>Ask</b> &nbsp; ' + escapeHtml(item.step.question) + ' &nbsp; <b>Listen for</b> &nbsp; ' + escapeHtml(item.step.answer) + '</p>';
    }
    function check() {
      return '<aside class="foot"><p><b>Cover and explain</b> &nbsp; ' + escapeHtml(explain.question) +
        '</p><p><b>One possible explanation</b> &nbsp; ' + escapeHtml(explain.listen) + '</p></aside>';
    }
    var body = (extra ? '<main class="mr-key">' : '<main>') + header(1);
    if (extra) body += '<p>Record the first try before offering the matching hint card. Cover it and check again after a different problem.</p>';
    else if (lesson.review) body += '<p>Save these problems for a new check. Get a first answer to each problem before offering help. Keep this key private.</p>';
    else body += '<p>' + escapeHtml(lesson.goal) + ' Model the first problem. Pause at each step.</p>' +
      '<aside class="foot"><p><b>Optional warm-up</b> &nbsp; ' + escapeHtml(lesson.warmup.prompt) + ' &nbsp; <b>' +
      escapeHtml(lesson.warmup.answer) + '</b></p><p><b>If needed</b> &nbsp; ' + escapeHtml(lesson.warmup.model) + '</p></aside>';
    lesson.blocks[0].items.forEach(function (item, index) {
      var answer = '<p><b>Answer &nbsp; ' + escapeHtml(item.answer + (item.unit ? ' ' + item.unit : '')) + '</b> &nbsp; ' + escapeHtml(item.explanation) + '</p>';
      if (shortSet) {
        body += '<section class="review"><h2>' + (index + 1) + '. ' + (index === 2 ? 'Apply' : 'Solve') +
          '</h2><p><strong>' + escapeHtml(item.prompt) + '</strong></p>' + answer + ask(item);
        body += extra ? '<p class="cue"><b>If you hear ' + escapeHtml(item.step.match) + '</b> &nbsp; ' + escapeHtml(item.step.cue) + '</p>' :
          '<p><b>Model if needed</b> &nbsp; ' + escapeHtml(item.step.why) + '</p>';
        body += '<p class="record">First response __________ &nbsp; Independent / Prompted / Not yet &nbsp; Later try __________</p></section>';
        return;
      }
      if (index === 2) body += check() + header(2) + '<p>Ask for a first answer before you give a cue. Have the learner show how they know.</p>';
      var phase = labels[index] + (index ? ' <span>Worksheet ' + index + '</span>' : ' <span>Teacher model</span>');
      body += '<section><h2>' + (index + 1) + '. ' + phase + '</h2><p><strong>' + escapeHtml(item.prompt) + '</strong></p>' + item.drawing.model;
      if (!index) body += '<ol>' + item.steps.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') + '</ol>';
      else if (index === 1) body += ask(item);
      else body += '<p><b>Optional cue</b> &nbsp; ' + escapeHtml(item.hint) + '</p>';
      body += answer + '<p><b>Watch for</b> &nbsp; ' + escapeHtml(item.misconception) + ' ' + escapeHtml(item.correction) + '</p></section>';
    });
    if (extra) body += check();
    else if (lesson.review) body += '<aside class="foot"><p><b>Next step</b> &nbsp; For a missed problem, ask the smaller question, show the step and cover it. Recheck after a different problem. If all three were independent, ask the learner to explain the strategy with new numbers.</p></aside>';
    else body += '<aside class="foot"><p><b>Check for independence</b> &nbsp; Record the first answer and any help. If needed, model the missed step, cover it and try together. Ask again without cues after another problem and at the next lesson.</p>' +
      '<p>Code ____________ &nbsp; First try ____________ &nbsp; New problem ____________ &nbsp; Recheck date __________</p></aside>';
    return body + '</main>';
  }

  function paperBody(id, kind, set, homeLang) {
    if (kind === 'mat' && id === 'pieces') return models.piecesPage();
    var lessons = id === 'all' ? routines : routines.filter(function (r) { return r.id === id; });
    if (!lessons.length) throw Error('Choose a lesson from the list.');
    var pages = lessons.map(function (r) {
      var lesson = compile(r.id, set);
      if (kind === 'mat') return models.matPage(lesson);
      // Preserve front/back order even in an all-lesson run. The optional
      // reverse is always blank, with no key or cut-apart sheet interleaved.
      if (kind === 'pair') return (set === 'reason' ? reasoningPage(lesson, false) : studentSheet(lesson, homeLang)) +
        '\n' + models.matPage(lesson);
      if (set === 'reason') return reasoningPage(lesson, kind === 'guide');
      if (set === 'focus') return kind === 'guide' ? practiceKey(lesson) : practiceSheet(lesson);
      if (kind === 'cards') return cardPage(lesson);
      if (kind === 'checks') return checkCards(lesson);
      if (kind === 'strips' || kind === 'strips-key') return stripPage(lesson, kind === 'strips-key');
      if (lesson.compare && kind === 'guide') return comparisonKey(lesson);
      return kind === 'guide' ? teacherPage(lesson, r.explain) : studentSheet(lesson, homeLang);
    });
    if (kind === 'mat' && id === 'all') pages.push(models.piecesPage());
    return pages.join('\n');
  }

  function paperFile(id, kind, set, homeLang) {
    var strips = kind === 'strips' || kind === 'strips-key';
    var title = kind === 'mat' ? 'Build a model' : set === 'reason' ? (kind === 'guide' ? 'Discussion key' : 'Check the reasoning') :
      strips ? (kind === 'strips' ? 'Work in steps' : 'Step key') :
      set === 'focus' ? (kind === 'guide' ? 'Step practice key' : 'Step practice') :
      set === 'compare' ? (kind === 'guide' ? 'Comparison key' : 'Compare and check') :
      kind === 'checks' ? 'Check another way' : kind === 'cards' ? 'Extra practice hint cards' : set === 'extra' ?
      (kind === 'guide' ? 'Extra practice key' : 'Extra practice') : set ?
      (kind === 'guide' ? 'Review key' : 'Fresh review') : kind === 'guide' ? 'Teacher guide' : 'Math practice';
    if (kind === 'pair') title += ' with work mats';
    var content = paperBody(id, kind, set, homeLang);
    var name = id === 'all' ? 'All 20 lessons' : id === 'pieces' ? 'Counters and signs' :
      'Set ' + (routines.findIndex(function (r) { return r.id === id; }) + 1);
    return printDocument(title + ' · ' + name, kind, content);
  }

  function printFile(id, teacher, set, withMat, homeLang) { return paperFile(id, teacher ? 'guide' : withMat ? 'pair' : 'paper', set, homeLang); }
  function hintFile(id) { return paperFile(id, 'cards', 'extra'); }
  function checkFile(id) { return paperFile(id, 'checks', 'extra'); }
  function stepFile(id, key, set) { return paperFile(id, key ? 'strips-key' : 'strips', set); }
  function matFile(id) { return paperFile(id, 'mat'); }

  function mount(doc) {
    var view = doc.defaultView;
    doc.__mrCopyText = copyPlainText;
    function get(id) { return doc.getElementById('mr-' + id); }
    function prefersReducedMotion() {
      try {
        return !!(view && typeof view.matchMedia === 'function' && view.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) {
        return false;
      }
    }
    function scrollIntoViewRespectingMotion(node, opts) {
      if (!node || typeof node.scrollIntoView !== 'function') return;
      var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
      var block = (opts && opts.block) || 'nearest';
      try {
        node.scrollIntoView({ behavior: behavior, block: block });
      } catch (_) {
        try { node.scrollIntoView(); } catch (__) {}
      }
    }
    // Idempotent screen-reader live region (role="status" aria-live="polite" aria-atomic="true")
    function ensureSrStatus() {
      var sr = doc.getElementById('mr-sr-status');
      if (!sr && doc && doc.body) {
        sr = doc.createElement('div');
        sr.id = 'mr-sr-status';
        sr.className = 'sr-only';
        doc.body.appendChild(sr);
      }
      if (sr) {
        if (sr.classList && !sr.classList.contains('sr-only')) sr.classList.add('sr-only');
        sr.setAttribute('role', 'status');
        sr.setAttribute('aria-live', 'polite');
        sr.setAttribute('aria-atomic', 'true');
      }
      return sr;
    }
    function announce(msg) {
      var sr = ensureSrStatus();
      if (sr) sr.textContent = msg == null ? '' : String(msg);
    }
    var cvdPalette = !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
    function applyCvdCuesToHost(on) {
      var previewBox = get('preview');
      if (previewBox) {
        if (on) {
          previewBox.setAttribute('data-cvd-palette', 'okabe-ito');
          previewBox.setAttribute('data-cvd-cue', 'Okabe-Ito visual model');
          previewBox.style.borderColor = '#0072B2';
          previewBox.style.borderStyle = 'dashed';
        } else {
          previewBox.removeAttribute('data-cvd-palette');
          previewBox.removeAttribute('data-cvd-cue');
          previewBox.style.borderColor = '';
          previewBox.style.borderStyle = '';
        }
      }
      var boardBox = get('board');
      if (boardBox) {
        if (on) boardBox.setAttribute('data-cvd-palette', 'okabe-ito');
        else boardBox.removeAttribute('data-cvd-palette');
      }
    }
    function applyCvdPalette(on) {
      cvdPalette = !!on;
      if (doc && doc.documentElement) {
        if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = doc.getElementById('mr-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
      applyCvdCuesToHost(cvdPalette);
      if (typeof preview === 'function' && chosen) {
        try { preview(); } catch (_) {}
      }
    }
    function mountCvdToggle() {
      if (doc.getElementById('mr-cvd-toggle')) return doc.getElementById('mr-cvd-toggle');
      var host = (doc.querySelector && doc.querySelector('.mr-lang-bar')) || (doc.querySelector && doc.querySelector('main .wrap')) || doc.body;
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.id = 'mr-cvd-toggle';
      btn.className = 'btn btn-small';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      btn.addEventListener('click', function () {
        applyCvdPalette(!cvdPalette);
        announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      });
      host.appendChild(btn);
      applyCvdPalette(cvdPalette);
      return btn;
    }
    ensureSrStatus();
    mountCvdToggle();
    doc.addEventListener('keydown', function (event) {
      if (!event || event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      var tgt = event.target;
      var tag = tgt && tgt.tagName ? String(tgt.tagName).toUpperCase() : '';
      var k = String(event.key || '').toLowerCase();
      if (k === 'escape') {
        var openDetails = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || doc.querySelector('details[open]');
        if (openDetails) {
          event.preventDefault();
          openDetails.open = false;
          var sumEl = openDetails.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
          announce('Closed panel.');
        }
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      if (k === 'c' && !event.shiftKey) {
        var cvdBtn = doc.getElementById('mr-cvd-toggle');
        if (cvdBtn) { event.preventDefault(); cvdBtn.click(); }
      }
    });
    var langSelect = get('home-lang');
    function selectedLang() { return langSelect ? normalizeHomeLang(langSelect.value) : ''; }
    function syncLangHash(code) {
      if (!view || !view.history || typeof view.history.replaceState !== 'function' || !view.location) return;
      try {
        var hp = new URLSearchParams(view.location.hash.slice(1));
        if (code) hp.set('lang', code);
        else hp.delete('lang');
        var nextHash = hp.toString();
        view.history.replaceState(null, '', view.location.pathname + view.location.search + (nextHash ? '#' + nextHash : ''));
      } catch (_) {}
    }
    function updatePreviewLang() {
      if (chosen) renderLangBox(get('lang-box'), chosen.id, selectedLang(), false);
    }
    if (langSelect) {
      langSelect.addEventListener('change', function () {
        var code = selectedLang();
        syncLangHash(code);
        updatePreviewLang();
        syncBoardLang(doc);
      });
    }
    if (get('preview-listen')) {
      listenBar(get('preview-listen'), function () {
        return chosen ? chosen.title + '. ' + (target || chosen.items[0]).prompt : '';
      }, 'Listen', 'Listen to lesson preview');
    }
    var categories = [];
    routines.forEach(function (r) { if (categories.indexOf(r.category) < 0) categories.push(r.category); });
    var chosen;
    var target;
    // A saved student file always carries a single three-question form.
    // The range control applies to paper copies only.
    var fields = ['first', 'second', 'third'].map(function (key) { return get('mix-' + key); });
    var preset = get('mix-preset');
    var round = get('mix-round');
    var printAll = get('mix-all');
    var mixLarge = get('mix-large');
    var mixAddMat = get('mix-add-mat');
    var mixEdited = false;
    var selectedMix, activeMix, targetMix;
    var mixActions = ['start', 'print', 'print-steps', 'paper', 'guide', 'strips', 'strips-key', 'offline', 'record'];
    fields.forEach(function (field) {
      categories.forEach(function (name) {
        var group = put(field, 'optgroup');
        group.label = name;
        routines.forEach(function (r, i) {
          if (r.category === name) put(group, 'option', (i + 1) + ' · ' + shortNames[i]).value = r.id;
        });
      });
      field.addEventListener('change', function () {
        mixEdited = true;
        preset.value = '';
        updateMix();
      });
    });
    mixes.forEach(function (g, i) { put(preset, 'option', g.name).value = String(i + 1); });
    function updateMix() {
      var ids = fields.map(function (field) { return field.value; }).filter(Boolean);
      var duplicate = new Set(ids).size !== ids.length;
      var valid = !duplicate && fields[0].value && ['A', 'B', 'C'].includes(round.value);
      selectedMix = valid ? { ids: ids, round: round.value } : null;
      mixActions.forEach(function (id) { get('mix-' + id).disabled = !valid; });
      get('mix-mat-wrap').hidden = !mixLarge.checked;
      var mixPaired = mixLarge.checked && mixAddMat.checked;
      get('mix-pair-note').hidden = !mixPaired;
      var mixPages = (printAll.checked ? 9 : 3) * (mixPaired ? 2 : 1);
      get('mix-print').textContent = mixLarge.checked
        ? (printAll.checked ? 'Print all 3 reviews · large type' : 'Print mixed review ' + round.value + ' · large type') +
          (mixPaired ? ' with mats' : '') + ' (' + mixPages + ' pages)'
        : (printAll.checked ? 'Print all 3 reviews' : 'Print mixed review ' + round.value);
      get('mix-paper').textContent = mixLarge.checked
        ? ('Save large-print sheets' + (mixPaired ? ' with mats' : ''))
        : 'Save student sheets';
      get('mix-print-steps').textContent = printAll.checked ? 'Print strips for all 3 reviews' : 'Print strips for review ' + round.value;
      get('mix-status').textContent = '';
      var preview = get('mix-preview');
      preview.replaceChildren();
      if (!valid) {
        preview.textContent = duplicate ? 'Choose each skill once. Choose None if you want fewer skills.' : 'Choose a first skill and a review letter.';
        return;
      }
      var lesson = mixLesson(ids, round.value);
      var title = put(preview, 'strong', 'Mixed review ' + lesson.mix + ' · ');
      put(title, 'span', 'Set ' + lesson.number);
      var list = put(preview, 'ol');
      lesson.blocks[0].items.forEach(function (item, index) {
        put(list, 'li', (index === 2 ? 'Story · ' : '') + item.skill.title);
      });
    }
    function fillMix(ids, letter) {
      fields.forEach(function (field, i) { field.value = ids[i] || ''; });
      var match = mixes.findIndex(function (g) { return g.ids.join(',') === ids.join(','); });
      preset.value = match >= 0 ? String(match + 1) : '';
      round.value = letter;
      updateMix();
    }
    function openMix(ids, letter) {
      clearReturn();
      get('return').open = false;
      mixEdited = true;
      printAll.checked = false;
      fillMix(ids, letter);
      get('mix').open = true;
      round.focus();
    }
    preset.addEventListener('change', function () {
      mixEdited = true;
      var group = mixes[Number(preset.value) - 1];
      fillMix(group ? group.ids : [chosen.id], 'A');
    });
    get('mix-current').addEventListener('click', function () {
      mixEdited = true;
      fillMix([chosen.id], 'A');
    });
    round.addEventListener('change', function () { mixEdited = true; updateMix(); });
    printAll.addEventListener('change', updateMix);
    mixLarge.addEventListener('change', updateMix);
    mixAddMat.addEventListener('change', updateMix);
    var groupInput = get('group-codes');
    var groupLearners = [];
    function updateGroup() {
      groupLearners = parseGroupCodes(groupInput.value);
      get('group-status').textContent = !groupLearners.length ? '' :
        groupLearners.length === 1 ? 'Using code ' + groupLearners[0] + ' (single learner).' :
        'Using ' + groupLearners.length + ' learner codes: ' + groupLearners.join(', ') + '.';
    }
    function clearGroup() {
      groupInput.value = '';
      updateGroup();
    }
    groupInput.addEventListener('input', updateGroup);
    get('group-clear').addEventListener('click', function () { clearGroup(); groupInput.focus(); });
    get('group-print').addEventListener('click', function () { printSheet('group-record'); });
    get('group-save').addEventListener('click', function () {
      var lesson = activeMix || compile(chosen.id, selectedSet() === 'focus' || selectedSet() === 'reason' ? false : selectedSet());
      var name = 'Packets-group-record-' + (lesson.mix ? 'mix-' + lesson.number + '-' + lesson.mix : String(lesson.number).padStart(2, '0')) + '.html';
      download(doc, name, printDocument('Small-group record · ' + lesson.title, 'record', blankGroupRecord(lesson)), 'text/html');
      get('group-status').textContent = 'Open ' + name + ' and choose Print. No learner codes are included.';
    });
    get('group').addEventListener('toggle', function () { if (!get('group').open) clearGroup(); });
    view.addEventListener('pagehide', clearGroup);

    var findInput = get('find');
    var findClear = get('find-clear');
    function matchLesson(r, i, q) {
      if (!q) return true;
      var num = String(i + 1);
      var padded = num.padStart(2, '0');
      var mixNames = mixes.filter(function (g) { return g.ids.indexOf(r.id) >= 0; }).map(function (g) { return g.name; }).join(' ');
      var hay = [num, padded, r.title, r.goal, r.when, r.category, shortNames[i], mixNames].join(' ').toLowerCase();
      return q.split(/\s+/).every(function (term) { return hay.indexOf(term) >= 0; });
    }
    function renderFind() {
      var q = findInput.value.trim().toLowerCase();
      findClear.hidden = !q;
      if (!q) {
        get('find-status').textContent = '';
        if (chosen) {
          get('category').textContent = chosen.category;
          get('lessons').replaceChildren();
          routines.filter(function (r) { return r.category === chosen.category; }).forEach(function (r) {
            var btn = choice(get('lessons'), r.title, function () { select(r); });
            btn.dataset.lesson = r.id;
            labelChoice(btn, r);
            btn.setAttribute('aria-pressed', String(r.id === chosen.id));
          });
        }
        return;
      }
      var hits = [];
      routines.forEach(function (r, i) { if (matchLesson(r, i, q)) hits.push({ r: r, i: i }); });
      get('category').textContent = 'Search results (' + hits.length + ')';
      get('lessons').replaceChildren();
      hits.forEach(function (entry) {
        var btn = choice(get('lessons'), entry.r.title, function () { select(entry.r); });
        btn.dataset.lesson = entry.r.id;
        labelChoice(btn, entry.r, entry.i, true);
        btn.setAttribute('aria-pressed', String(chosen && entry.r.id === chosen.id));
      });
      get('find-status').textContent = hits.length
        ? 'Showing ' + hits.length + ' of ' + routines.length + ' lessons.'
        : 'No lesson matches “' + findInput.value.trim() + '”. Try a number (1–20) or words like leftovers, fractions or percent.';
    }
    findInput.addEventListener('input', renderFind);
    findInput.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && findInput.value) {
        event.preventDefault();
        findInput.value = '';
        renderFind();
      }
    });
    findClear.addEventListener('click', function () {
      findInput.value = '';
      renderFind();
      findInput.focus();
    });

    get('mix-start').addEventListener('click', function () {
      if (!selectedMix) return;
      enterBoard();
      activeMix = mixLesson(selectedMix.ids, selectedMix.round);
      board(doc, withPractice(activeMix), false, function () { exitBoard('mix-start'); }, null, null, null, groupLearners, function () { printSheet('group-record'); });
    });
    get('mix-print').addEventListener('click', function () { printSheet('mix'); });
    get('mix-print-steps').addEventListener('click', function () { printSheet('mix-steps'); });
    ['paper', 'guide', 'strips', 'strips-key', 'offline', 'record'].forEach(function (kind) {
      get('mix-' + kind).addEventListener('click', function () {
        if (!selectedMix) return;
        var ids = selectedMix.ids, letter = selectedMix.round;
        var offline = kind === 'offline';
        var all = kind === 'record' || (!offline && printAll.checked);
        var mode = kind === 'paper' && mixLarge.checked ? 'large' : kind;
        var paired = mode === 'large' && mixAddMat.checked;
        var name = 'Packets-mix-' + mixLesson(ids, letter).number + '-' + (all ? 'ABC' : letter) +
          '-' + (offline ? 'interactive' : mode === 'large' ? 'large-print' + (paired ? '-with-mats' : '') : kind) + '.html';
        var body = offline ? mixStudentFile(ids, letter, selectedLang()) : mixFile(ids, letter, mode, all, paired, selectedLang());
        download(doc, name, body, 'text/html');
        get('mix-status').textContent = offline ? 'Give the learner the file for review ' + letter + '. Ask them to save their results.' :
          'Open ' + name + ' and choose Print.' + (kind === 'guide' || kind === 'strips-key' ? ' Keep this key private.' : '');
      });
    });

    function problemAt(routine, slot) {
      return routine.items.concat(routine.review, routine.extra, routine.compare.items, routine.rounds)[slot - 1];
    }
    function preview() {
      var item = target || chosen.items[0];
      showDrawing(get('picture'), bank.visual(item, target && get('model').open ? 'model' : 'question'));
    }
    get('model').addEventListener('toggle', preview);
    get('cover').addEventListener('click', function () {
      get('model').open = false;
      preview();
      get('ask').tabIndex = -1;
      get('ask').focus();
    });
    function choice(host, label, onSelect) {
      var b = doc.createElement('button');
      b.textContent = label;
      b.type = 'button';
      b.addEventListener('click', onSelect);
      host.appendChild(b);
      return b;
    }
    function labelChoice(btn, routine, index, showMeta) {
      btn.replaceChildren();
      var label = put(btn, 'span', '');
      if (showMeta) put(label, 'span', 'Lesson ' + (index + 1) + ' · ' + routine.category, 'mr-lesson-cat');
      put(label, 'span', routine.title);
      if (get('when').checked) put(label, 'span', routine.when, 'mr-observe');
    }
    get('when').addEventListener('change', function () {
      var searching = !!findInput.value.trim();
      Array.from(get('lessons').children).forEach(function (btn) {
        var idx = routines.findIndex(function (r) { return r.id === btn.dataset.lesson; });
        labelChoice(btn, routines[idx], idx, searching);
      });
    });
    function labelPractice(part) {
      var picker = get('focus-part');
      var step = Number(picker.value);
      get('focus-desc').textContent = chosen.practice.names[step];
      get('practice').textContent = target && part != null ?
        ['Reteach step A', 'Reteach step B', 'Reteach the last step'][step] : 'Reteach a step';
    }
    get('focus-part').addEventListener('change', function () { labelPractice(this.value); });
    function select(next, slot, mix, part) {
      var rebuild = !chosen || chosen.category !== next.category;
      chosen = next;
      targetMix = mix || null;
      if (!mixEdited) fillMix([chosen.id], 'A');
      Array.from(get('topics').children).forEach(function (el) {
        el.setAttribute('aria-pressed', String(el.textContent === chosen.category));
      });
      if (rebuild && !findInput.value.trim()) {
        get('category').textContent = chosen.category;
        get('lessons').replaceChildren();
        routines.filter(function (r) { return r.category === chosen.category; }).forEach(function (r) {
          var btn = choice(get('lessons'), r.title, function () { select(r); });
          btn.dataset.lesson = r.id;
          labelChoice(btn, r);
        });
      }
      Array.from(get('lessons').children).forEach(function (el) {
        el.setAttribute('aria-pressed', String(el.dataset.lesson === chosen.id));
      });
      get('choice').textContent = chosen.title;
      get('selection').textContent = 'Lesson ' + (routines.indexOf(chosen) + 1) + ' · ' + chosen.title;
      get('goal').textContent = chosen.goal;
      target = slot ? problemAt(chosen, slot) : null;
      get('focus-part').value = part === 1 ? '1' : '0';
      labelPractice(part);
      get('eyebrow').textContent = target ? 'Revisit one step' : 'Lesson preview';
      get('question').textContent = (target || chosen.items[0]).prompt;
      get('reteach').hidden = !target;
      get('reprint').hidden = !target || !targetMix;
      get('finish').hidden = true;
      get('finish').textContent = '';
      get('model').open = false;
      get('method').replaceChildren();
      if (target) {
        get('ask').textContent = target.step.question;
        target.steps.forEach(function (text) {
          var li = doc.createElement('li');
          li.textContent = text;
          get('method').appendChild(li);
        });
      }
      get('status').textContent = '';
      mrSpeaker(doc).stop();
      updatePreviewLang();
      preview();
      announce('Selected lesson: ' + chosen.title + '.');
    }
    categories.forEach(function (name) {
      choice(get('topics'), name, function () {
        if (findInput.value) { findInput.value = ''; renderFind(); }
        select(routines.find(function (r) { return r.category === name; }));
      });
    });
    // Use the same reader as Packets Results. Only a known lesson and problem
    // number cross from the private planning controls to the teaching board.
    var loadId = 0;
    var planSkills = [];
    var planLarge = false;
    var planMat = false;
    var huddlePlan = null;
    function safeCodeOnly(code) {
      return String(code || '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Learner';
    }
    function huddleCsvCell(x) {
      var s = String(x == null ? '' : x);
      if (/^[\s\uFEFF]*[=+\-@|]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    function huddlePlanCsv(plan) {
      var lines = [['packet_title', 'learner_code', 'skill_id', 'skill_title', 'status', 'step_help', 'problem_slot'].join(',')];
      plan.rows.forEach(function (row) {
        lines.push([plan.title, row.code, row.skillId, row.skillTitle, row.status, row.stepHelp, row.slot].map(huddleCsvCell).join(','));
      });
      return lines.join('\r\n') + '\r\n';
    }
    function huddlePlanHtml(plan) {
      var body = '<main class="mr-sheet mr-huddle-plan"><header><p class="paper-type">AlloFlow Packets &nbsp; / &nbsp; Teacher huddle plan &nbsp; / &nbsp; Private — code names only</p>' +
        '<h1>' + escapeHtml(plan.title) + '</h1></header>' +
        '<p>Keep this sheet private. Learner codes only — never add full names or student emails.</p>' +
        '<p><b>Summary</b> &nbsp; ' + escapeHtml(plan.evidence) + '</p>';
      if (plan.ready.length) body += '<p><b>Ready to move on</b> &nbsp; ' + escapeHtml(plan.ready.join(', ')) + '</p>';
      body += '<table><thead><tr><th>Code</th><th>Skill</th><th>Status</th><th>Step</th><th>Teacher note</th></tr></thead><tbody>' +
        plan.rows.map(function (row) {
          return '<tr><td>' + escapeHtml(row.code) + '</td><td>' + escapeHtml(row.skillTitle) + '</td><td>' + escapeHtml(row.status) + '</td><td>' + escapeHtml(row.stepHelp || '—') + '</td><td></td></tr>';
        }).join('') +
        '</tbody></table></main>';
      return body;
    }
    function huddlePlanText(plan) {
      var lines = ['Teacher huddle plan (private - code names only): ' + plan.title, 'Summary: ' + plan.evidence];
      if (plan.ready.length) lines.push('Ready to move on: ' + plan.ready.join(', '));
      plan.rows.forEach(function (row) {
        lines.push(row.code + ' | ' + row.skillTitle + ' | ' + row.status + (row.stepHelp ? ' | ' + row.stepHelp : ''));
      });
      return lines.join('\n');
    }
    function addHuddleExports(host, plan) {
      var bar = put(host, 'div', '', 'mr-choices mr-huddle-actions');
      choice(bar, 'Copy huddle summary', function () {
        copyPlainText(doc, huddlePlanText(plan), function () {
          get('return-status').textContent = 'Copied huddle summary (code names only; keep private).';
        }, function () {
          get('return-status').textContent = 'Could not copy huddle summary on this browser.';
        });
      }).className = 'btn btn-small';
      choice(bar, 'Print huddle plan', function () { printSheet('huddle-plan'); }).className = 'btn btn-small';
      choice(bar, 'Save huddle plan CSV', function () {
        var slug = String(plan.slug || 'lesson').replace(/[^a-z0-9-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'lesson';
        var name = 'Packets-huddle-plan-' + slug + '.csv';
        download(doc, name, huddlePlanCsv(plan), 'text/csv');
        get('return-status').textContent = 'Saved ' + name + ' (code names only; keep private).';
      }).className = 'btn btn-small';
    }
    function clearReturn() {
      planSkills = [];
      planLarge = false;
      planMat = false;
      huddlePlan = null;
      loadId++;
      get('file').value = '';
      get('plan').replaceChildren();
      get('return-status').textContent = '';
      get('clear').hidden = true;
    }
    function mixedHistory(plan, sessions, ids) {
      var rows = sessions.map(function (session) {
        var form = mixFromId(session.packetId);
        var lesson = mixLesson(ids, form.round);
        var report = view.AlloPacketResults.mathTeachingReport([session]);
        var date = new Date(session.startedLocal);
        return { letter: form.round,
          date: Number.isFinite(date.getTime()) ? date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '',
          results: lesson.blocks[0].items.map(function (item, i) {
            var skill = report.reviewLessons.find(function (r) { return r.id === item.skill.id; });
            var problem = skill && skill.problems.find(function (p) { return p.slot === Number(item.id.split('-').pop()); });
            return { id: item.skill.id, n: i + 1, outcome: problem ? problem.outcome : i === 2 ? 'Transferred' : 'Independent', needsHelp: !!problem };
          })
        };
      });
      put(plan, 'h3', 'First tries and retries by skill');
      if (['Learner', 'SmallGroup', ''].includes(sessions[0].learner)) {
        put(plan, 'p', 'These files use a default code. Check that all the files belong to one learner or group.', 'mr-coach');
      }
      var dated = rows.map(function (row) { return row.date; }).filter(Boolean);
      var separateDays = new Set(dated).size === rows.length;
      put(plan, 'p', separateDays ? 'Listed by the date on this device. Look for an independent first try on another day.' :
        'Some dates match or are missing. Treat same-day tries as practice. Check again on another day.');
      put(plan, 'p', 'Independent means correct on the first try without help. Transferred means the same on a new story. Corrected means the retry was independent. Prompted means the last try used help.', 'hint');
      ids.forEach(function (id) {
        var skill = routines.find(function (r) { return r.id === id; });
        var section = put(plan, 'section', '', 'mr-history');
        put(section, 'h3', skill.title);
        var days = put(section, 'ol');
        var needed = rows.map(function (row) {
          var here = put(days, 'li');
          put(here, 'strong', 'Review ' + row.letter + (row.date ? ' · ' + row.date : ''));
          var results = row.results.filter(function (r) { return r.id === id; });
          results.forEach(function (r) { put(here, 'div', 'Problem ' + r.n + ' · ' + r.outcome); });
          return results.some(function (r) { return r.needsHelp; });
        });
        if (needed[needed.length - 1]) {
          put(section, 'p', (needed.filter(Boolean).length > 1 ? 'This skill needed another try or help on more than one review. ' : '') +
            'Model the decision, then cover it. Ask “' + skill.explain.question + '”');
          var next = put(section, 'div', '', 'mr-choices');
          choice(next, 'Compare examples for this skill', function () {
            select(skill);
            start('compare');
          }).className = 'btn btn-small';
          choice(next, 'Reteach a step for this skill', function () {
            select(skill);
            enterBoard();
            runStepPractice(get('board'), compile(skill.id, 'focus'), false, 0, function () {
              exitBoard('practice');
            }, 'Back to lesson choices');
          }).className = 'btn btn-small';
        } else {
          put(section, 'p', (needed.some(Boolean) ? 'The latest review was independent. ' : '') +
            'Ask the learner to explain. “' + skill.explain.question + '”');
        }
      });
    }

    function planFromReturn(sources) {
      var reader = view.AlloPacketResults;
      var parsed = sources.map(function (source) { return reader.readCsv(source); });
      if (parsed.some(function (p) { return !p.ok || !p.sessions.length; })) return false;
      var list = parsed.reduce(function (sessions, p) { return sessions.concat(p.sessions); }, []);
      var mix = mixFromId(list[0].packetId);
      var routine = routines.find(function (r) { return 'math-' + r.id === list[0].packetId; });
      var learnerCodes = [];
      list.forEach(function (s) { if (learnerCodes.indexOf(s.learner) < 0) learnerCodes.push(s.learner); });
      var groupReturn = sources.length === 1 && learnerCodes.length > 1 &&
        list.every(function (s) { return s.packetId === list[0].packetId; });
      if (!mix && (!routine || sources.length > 1)) return false;
      if (!groupReturn && mix && (list.length !== sources.length || new Set(list.map(function (s) { return s.packetId; })).size !== list.length)) return false;
      function isExtra(s) {
        return routine && s.items.some(function (response) { return response.itemId === routine.extra[0].id; });
      }
      function isComparison(s) {
        return routine && s.items.some(function (response) { return response.itemId === routine.compare.items[2].id; });
      }
      var valid = list.every(function (s) {
        if (s.form !== 'math-routine' || s.mode !== 'practice' || (!groupReturn && s.learner !== list[0].learner)) return false;
        var form = mix && mixFromId(s.packetId);
        if (mix ? !form || form.ids.join(',') !== mix.ids.join(',') : s.packetId !== list[0].packetId) return false;
        var expected = mix ? mixLesson(form.ids, form.round).blocks[0].items : isComparison(s) ? routine.compare.items.slice(2) :
          s.items.length === 3 ? (isExtra(s) ? routine.extra : routine.review) : routine.items.slice(2);
        return s.items.length === expected.length && expected.every(function (item, i) {
          return s.items.some(function (response) {
            return response.activity === 'math_studio_worksheet' && response.attempted && !response.practice &&
              response.itemId === item.id && response.target === item.answer && (!mix || response.n === i + 1);
          });
        });
      });
      if (!valid) return false;
      if (mix) {
        list.sort(function (a, b) {
          return Date.parse(a.startedLocal) - Date.parse(b.startedLocal) || a.packetId.localeCompare(b.packetId);
        });
        mix = mixFromId(list[list.length - 1].packetId);
      }
      var report = reader.mathTeachingReport(list);
      if (report.evidence.reduce(function (n, row) { return n + row.count; }, 0) !==
          list.reduce(function (n, s) { return n + s.items.length; }, 0)) return false;
      var latest = mix ? list[list.length - 1] :
        list.reduce(function (a, b) { return Date.parse(b.startedLocal) >= Date.parse(a.startedLocal) ? b : a; });
      var plan = get('plan');
      function note(host, tag, value, cls) {
        var node = doc.createElement(tag);
        node.textContent = value;
        if (cls) node.className = cls;
        host.appendChild(node);
      }
      function returnToLesson(host, skill, slot, part) {
        var go = choice(host, slot ? 'Practice this problem' : 'Open this lesson', function () {
          clearReturn();
          get('return').open = false;
          get('mix').open = false;
          select(skill, slot, mix, part);
          get('choice').tabIndex = -1;
          get('choice').focus();
        });
        go.className = 'btn btn-small';
      }
      var forms = mix && Array.from(new Set(list.map(function (s) { return mixFromId(s.packetId).round; })));
      var title = mix ? 'Mixed review ' + forms.join(', ') + ' · Set ' + mixLesson(mix.ids, mix.round).number : routine.title;
      var evidenceText = report.evidence.map(function (row) { return row.label + ' ' + row.count; }).join(' · ');
      var planSlug = mix ? 'mix-' + mixLesson(mix.ids, mix.round).number + '-' + forms.join('') : routine.id;
      get('return-status').textContent = title + (groupReturn ? ' · ' + learnerCodes.length + ' learners' : '') + ' · ' + evidenceText;
      if (groupReturn) {
        var groupSkills = new Set();
        var readyLearners = [];
        var skillNeeds = Object.create(null);
        var groupRows = [];
        note(plan, 'p', 'Small-group results stay private on this screen. Blank step practice sheets below leave out every learner code and response.', 'mr-group-plan-meta');
        var groupExportSlot = doc.createElement('div');
        var detailSections = [];
        learnerCodes.forEach(function (learnerCode) {
          var mine = list.filter(function (s) { return s.learner === learnerCode; });
          var myReport = reader.mathTeachingReport(mine);
          var myLatest = mine[mine.length - 1];
          var box = doc.createElement('section');
          note(box, 'h3', learnerCode + ' · ' + myReport.evidence.map(function (row) { return row.label + ' ' + row.count; }).join(' · '));
          if (!myReport.reviewLessons.length) {
            readyLearners.push(safeCodeOnly(learnerCode));
            groupRows.push({ code: safeCodeOnly(learnerCode), skillId: mix ? mix.ids.join(',') : routine.id, skillTitle: title, status: 'Ready to move on', stepHelp: '', slot: '' });
            note(box, 'p', 'All answers were independent.');
          } else {
            myReport.reviewLessons.forEach(function (review) {
              groupSkills.add(review.id);
              var skill = routines.find(function (r) { return r.id === review.id; });
              var bucket = skillNeeds[review.id] || (skillNeeds[review.id] = { skill: skill, learners: Object.create(null), order: [] });
              if (!bucket.learners[learnerCode]) { bucket.learners[learnerCode] = new Set(); bucket.order.push(learnerCode); }
              review.problems.forEach(function (p) {
                var item = problemAt(skill, p.slot);
                var data = myLatest.items.find(function (it) { return it.itemId === item.id; });
                var stepNames = [];
                note(box, 'p', (mix ? p.number + ' · ' + skill.title + ' · ' : '') + p.outcome + ' · ' + item.prompt);
                if (p.response) note(box, 'p', p.response);
                if (p.modelNote) note(box, 'p', p.modelNote);
                note(box, 'p', errorCue(item, data && data.responses[0]), 'hint');
                (p.stepHelp || []).forEach(function (step) {
                  var sLabel = step.index ? 'Step B' : 'Step A';
                  bucket.learners[learnerCode].add(sLabel);
                  if (stepNames.indexOf(sLabel) < 0) stepNames.push(sLabel);
                  note(box, 'p', step.note + ' Ask again without help. ' + item.work[step.index].question);
                });
                groupRows.push({ code: safeCodeOnly(learnerCode), skillId: skill.id, skillTitle: skill.title, status: p.outcome || 'Needs reteach', stepHelp: stepNames.join(', '), slot: p.slot });
                returnToLesson(box, skill, p.slot, p.stepHelp && p.stepHelp.length ? p.stepHelp[0].index : undefined);
              });
            });
          }
          detailSections.push(box);
        });
        huddlePlan = { title: title, slug: planSlug, evidence: evidenceText, ready: readyLearners.slice(), rows: groupRows };
        addHuddleExports(groupExportSlot, huddlePlan);
        planSkills = Array.from(groupSkills);
        var roster = put(plan, 'section', '', 'mr-group-roster');
        note(roster, 'h3', 'Next-step groups');
        if (readyLearners.length) {
          note(roster, 'p', 'Ready to move on: ' + readyLearners.join(', '));
        }
        planSkills.forEach(function (skillId) {
          var bucket = skillNeeds[skillId];
          var rowBox = put(roster, 'div', '', 'mr-roster-row');
          var memberList = bucket.order.map(function (c) {
            var steps = Array.from(bucket.learners[c]);
            return steps.length ? c + ' (' + steps.join(', ') + ')' : c;
          }).join(', ');
          note(rowBox, 'p', 'Reteach · ' + bucket.skill.title + ' (' + bucket.order.length + ' of ' + learnerCodes.length + ' learners): ' + memberList);
          var rowActions = put(rowBox, 'div', '', 'mr-choices');
          choice(rowActions, 'Reteach a step for this skill', function () {
            select(bucket.skill);
            enterBoard();
            runStepPractice(get('board'), compile(bucket.skill.id, 'focus'), false, 0, function () {
              exitBoard('practice');
            }, 'Back to lesson choices');
          }).className = 'btn btn-small';
          choice(rowActions, 'Compare examples for this skill', function () {
            select(bucket.skill);
            start('compare');
          }).className = 'btn btn-small';
        });
        detailSections.forEach(function (sec) { plan.appendChild(sec); });
        plan.appendChild(groupExportSlot);
        if (planSkills.length) {
          note(plan, 'p', 'Print one blank practice page per skill needed by anyone in the group. Keep the keys private.');
          var gChecks = put(plan, 'div', '', 'mr-check-row');
          var gLargeOpt = put(gChecks, 'label', '', 'mr-pair');
          var gLargeCheck = put(gLargeOpt, 'input');
          gLargeCheck.type = 'checkbox';
          gLargeOpt.appendChild(doc.createTextNode(' Large print · 1 problem per page'));
          var gMatOpt = put(gChecks, 'label', '', 'mr-pair');
          var gMatCheck = put(gMatOpt, 'input');
          gMatCheck.type = 'checkbox';
          var gMatText = doc.createTextNode(' Add a work mat after each sheet');
          gMatOpt.appendChild(gMatText);
          var gCopies = put(plan, 'div', '', 'mr-choices');
          var gPrint = button(gCopies, 'Print step practice for these skills', function () { printSheet('plan'); });
          var gSave = button(gCopies, 'Save step practice sheets', function () {
            var pages = planSkills.map(function (id) {
              return planLarge ? largeBody(id, 'all', planMat, 'focus') : paperBody(id, planMat ? 'pair' : 'paper', 'focus');
            }).join('\n');
            var name = 'Packets-step-practice-' + (planLarge ? 'large-print' : 'sheets') + (planMat ? '-with-mats' : '') + '.html';
            download(doc, name, printDocument('Step practice' + (planLarge ? ' · Large print' : '') + (planMat ? ' with work mats' : ''), 'paper', pages), 'text/html');
            get('return-status').textContent = 'Open ' + name + ' and choose Print.';
          });
          function updateGroupPlanLabels() {
            planLarge = gLargeCheck.checked;
            planMat = gMatCheck.checked;
            gMatText.nodeValue = planLarge ? ' Add a work mat after each problem' : ' Add a work mat after each sheet';
            var count = planSkills.length * (planLarge ? 3 : 1) * (planMat ? 2 : 1);
            gPrint.textContent = (planLarge || planMat)
              ? 'Print step practice for these skills' + (planMat ? (count === 2 ? ' with mat' : ' with mats') : '') + ' (' + count + ' pages)'
              : 'Print step practice for these skills';
            gSave.textContent = (planLarge ? 'Save large-print step practice' : 'Save step practice sheets') +
              (planMat ? (count === 2 ? ' with mat' : ' with mats') : '');
          }
          gLargeCheck.addEventListener('change', updateGroupPlanLabels);
          gMatCheck.addEventListener('change', updateGroupPlanLabels);
          button(gCopies, 'Save matching teacher keys', function () {
            var pages = planSkills.map(function (id) { return paperBody(id, 'guide', 'focus'); });
            download(doc, 'Packets-step-practice-keys.html', printDocument('Step practice · Teacher keys', 'guide', pages.join('\n')), 'text/html');
          });
        }
        var gNext = put(plan, 'div', '', 'mr-choices');
        if (planSkills.length && !mix && !isComparison(latest)) {
          choice(gNext, 'Start comparison', function () { select(routine); start('compare'); }).className = 'btn btn-small';
        } else if (!planSkills.length && !mix) {
          returnToLesson(gNext, routine, 0);
        }
        if (!mix) {
          choice(gNext, 'Plan a mixed review', function () { openMix([routine.id], 'A'); }).className = 'btn btn-small';
        } else if (mix.round !== 'C') {
          var nextGroupRound = mix.round === 'A' ? 'B' : 'C';
          choice(gNext, 'Prepare review ' + nextGroupRound, function () { openMix(mix.ids, nextGroupRound); }).className = 'btn btn-small';
        }
        return true;
      }
      var singleCode = safeCodeOnly(latest.learner);
      var singleRows = [];
      var singleExportSlot = doc.createElement('div');
      if (mix && list.length > 1) mixedHistory(plan, list, mix.ids);
      if (report.reviewLessons.length) {
        note(plan, 'p', 'Revisit these steps from the latest set. Open a problem to clear the responses and teach it with the solution covered.');
        report.reviewLessons.forEach(function (review) {
          var skill = routines.find(function (r) { return r.id === review.id; });
          review.problems.forEach(function (p) {
            var item = problemAt(skill, p.slot);
            var data = latest.items.find(function (it) { return it.itemId === item.id; });
            var group = doc.createElement('section');
            if (mix) note(group, 'p', p.number + ' · ' + skill.title);
            note(group, 'h3', p.outcome + ' · ' + item.prompt);
            if (p.response) note(group, 'p', p.response);
            if (p.modelNote) note(group, 'p', p.modelNote);
            note(group, 'p', errorCue(item, data && data.responses[0]));
            var stepNames = [];
            (p.stepHelp || []).forEach(function (step) {
              var sLabel = step.index ? 'Step B' : 'Step A';
              if (stepNames.indexOf(sLabel) < 0) stepNames.push(sLabel);
              note(group, 'p', step.note + ' Ask again without help. ' + item.work[step.index].question);
            });
            singleRows.push({ code: singleCode, skillId: skill.id, skillTitle: skill.title, status: p.outcome || 'Needs reteach', stepHelp: stepNames.join(', '), slot: p.slot });
            var firstPart = p.stepHelp && p.stepHelp.length ? p.stepHelp[0].index : undefined;
            returnToLesson(group, skill, p.slot, firstPart);
            plan.appendChild(group);
          });
        });
      } else {
        singleRows.push({ code: singleCode, skillId: mix ? mix.ids.join(',') : routine.id, skillTitle: title, status: 'Ready to move on', stepHelp: '', slot: '' });
      }
      huddlePlan = { title: title, slug: planSlug, evidence: evidenceText, ready: report.reviewLessons.length ? [] : [singleCode], rows: singleRows };
      addHuddleExports(singleExportSlot, huddlePlan);
      plan.appendChild(singleExportSlot);
      if (report.reviewLessons.length) {
        planSkills = Array.from(new Set(report.reviewLessons.map(function (review) { return review.id; })));
        note(plan, 'p', 'Use different numbers to teach the step again. Print one blank practice page per skill listed above, or switch to large print for one problem per page. Keep the keys private.');
        var planChecks = put(plan, 'div', '', 'mr-check-row');
        var largeOpt = put(planChecks, 'label', '', 'mr-pair');
        var largeCheck = put(largeOpt, 'input');
        largeCheck.type = 'checkbox';
        largeOpt.appendChild(doc.createTextNode(' Large print · 1 problem per page'));
        var matOpt = put(planChecks, 'label', '', 'mr-pair');
        var matCheck = put(matOpt, 'input');
        matCheck.type = 'checkbox';
        var matText = doc.createTextNode(' Add a work mat after each sheet');
        matOpt.appendChild(matText);
        var copies = put(plan, 'div', '', 'mr-choices');
        var planPrint = button(copies, 'Print step practice for these skills', function () { printSheet('plan'); });
        var planSave = button(copies, 'Save step practice sheets', function () {
          var pages = planSkills.map(function (id) {
            return planLarge ? largeBody(id, 'all', planMat, 'focus') : paperBody(id, planMat ? 'pair' : 'paper', 'focus');
          }).join('\n');
          var name = 'Packets-step-practice-' + (planLarge ? 'large-print' : 'sheets') + (planMat ? '-with-mats' : '') + '.html';
          var title = 'Step practice' + (planLarge ? ' · Large print' : '') + (planMat ? ' with work mats' : '');
          download(doc, name, printDocument(title, 'paper', pages), 'text/html');
          get('return-status').textContent = 'Open ' + name + ' and choose Print.';
        });
        function updatePlanLabels() {
          planLarge = largeCheck.checked;
          planMat = matCheck.checked;
          matText.nodeValue = planLarge ? ' Add a work mat after each problem' : ' Add a work mat after each sheet';
          var count = planSkills.length * (planLarge ? 3 : 1) * (planMat ? 2 : 1);
          planPrint.textContent = (planLarge || planMat)
            ? 'Print step practice for these skills' + (planMat ? (count === 2 ? ' with mat' : ' with mats') : '') + ' (' + count + ' pages)'
            : 'Print step practice for these skills';
          planSave.textContent = (planLarge ? 'Save large-print step practice' : 'Save step practice sheets') +
            (planMat ? (count === 2 ? ' with mat' : ' with mats') : '');
        }
        largeCheck.addEventListener('change', updatePlanLabels);
        matCheck.addEventListener('change', updatePlanLabels);
        button(copies, 'Save matching teacher keys', function () {
          var pages = planSkills.map(function (id) { return paperBody(id, 'guide', 'focus'); });
          download(doc, 'Packets-step-practice-keys.html', printDocument('Step practice · Teacher keys', 'guide', pages.join('\n')), 'text/html');
        });
        if (!mix && !isComparison(latest)) {
          note(plan, 'p', 'Then compare two examples and try two new checks. Opening the comparison clears the private responses.');
          choice(plan, 'Start comparison', function () { select(routine); start('compare'); }).className = 'btn btn-small';
        }
      } else if (mix) {
        note(plan, 'p', 'All three answers on the latest review were independent. Ask the learner to check one answer another way.');
      } else {
        note(plan, 'p', isExtra(latest) ? 'The extra practice was independent. Save the fresh review for the next lesson.' : latest.items.length === 3 ?
          'The latest review was independent. Ask how the learner would use the same idea with new numbers.' :
          'Both checks were independent. Use the fresh review at the next lesson.');
        returnToLesson(plan, routine, 0);
      }
      if (!mix) {
        choice(plan, 'Plan a mixed review', function () { openMix([routine.id], 'A'); }).className = 'btn btn-small';
      } else if (forms.length === 2 || (forms.length === 1 && mix.round !== 'C')) {
        var nextRound = forms.length === 2 ? ['A', 'B', 'C'].find(function (letter) { return !forms.includes(letter); }) :
          mix.round === 'A' ? 'B' : 'C';
        note(plan, 'p', 'Save the next three problems for another day. Preparing them clears the private responses.');
        choice(plan, 'Prepare review ' + nextRound, function () { openMix(mix.ids, nextRound); }).className = 'btn btn-small';
      } else {
        note(plan, 'p', 'This was the last review in the set. Choose a skill to teach again or use a fresh review from its lesson.');
        mix.ids.forEach(function (id) {
          var skill = routines.find(function (r) { return r.id === id; });
          var group = put(plan, 'section');
          note(group, 'h3', skill.title);
          returnToLesson(group, skill, 0);
        });
      }
      return true;
    }
    get('file').addEventListener('change', async function () {
      var files = Array.from(get('file').files);
      clearReturn();
      if (!files.length) return;
      var request = loadId;
      get('clear').hidden = false;
      var message = get('return-status');
      if (files.length > 3) {
        message.textContent = 'Choose one CSV per mixed review letter, up to three files.';
        return;
      }
      var fileHelpers = view && view.AlloPacketStudioHelpers;
      if (files.some(function (file) {
        return fileHelpers && typeof fileHelpers.isFileWithinLimit === 'function'
          ? !fileHelpers.isFileWithinLimit(file, 2 * 1024 * 1024)
          : file.size > 2 * 1024 * 1024;
      })) {
        message.textContent = 'Choose a lesson results CSV smaller than 2 MB.';
        return;
      }
      try {
        var sources = await Promise.all(files.map(function (file) { return file.text(); }));
        if (request !== loadId || !get('return').open) return;
        if (!planFromReturn(sources)) message.textContent = files.length > 1 ?
          'Choose different review letters from the same set for one learner. Check the set number and learner code in each file.' :
          'Choose a complete CSV from a visual math lesson, comparison, extra practice or review for one learner.';
      } catch (_) {
        if (request !== loadId) return;
        get('plan').replaceChildren();
        message.textContent = 'The results could not be read. Choose the original CSV from the lesson.';
      }
    });
    get('clear').addEventListener('click', function () { clearReturn(); get('file').focus(); });
    get('return').addEventListener('toggle', function () { if (!get('return').open) clearReturn(); });
    view.addEventListener('pagehide', clearReturn);
    function selectedSet() {
      return get('save-focus').checked ? 'focus' : get('save-compare').checked ? 'compare' : get('save-reason').checked ? 'reason' :
        get('save-extra').checked ? 'extra' : get('save-review').checked;
    }
    function paperRange() {
      return get('range').value === 'all' ? 'all' : chosen.id;
    }
    var printSheet = installSheetPrint(doc, function (request, itemId) {
      if (request === 'group-record') {
        var liveSet = !get('board').hidden ? get('board').dataset.set : null;
        var recSet = liveSet != null
          ? (liveSet === 'review' ? true : liveSet === 'extra' || liveSet === 'compare' ? liveSet : false)
          : (selectedSet() === 'focus' || selectedSet() === 'reason' ? false : selectedSet());
        var recordLesson = activeMix || compile(chosen.id, recSet);
        return blankGroupRecord(recordLesson);
      }
      if (request === 'huddle-plan') {
        return huddlePlan ? huddlePlanHtml(huddlePlan) : '<main class="mr-sheet"><p>Open a returned CSV first to print a huddle plan.</p></main>';
      }
      if (request === 'plan') {
        return planSkills.map(function (id) {
          return planLarge ? largeBody(id, 'all', planMat, 'focus') : paperBody(id, planMat ? 'pair' : 'paper', 'focus');
        }).join('\n');
      }
      var practice = get('board').dataset.practice;
      if (practice) {
        var id = practice.slice(5);
        return request === 'large' ? largeProblem(compile(id, 'focus'), itemId) : paperBody(id, request === 'mat' ? 'mat' : 'paper', 'focus');
      }
      if (request === 'large') {
        var which = get('board').dataset.set;
        var form = activeMix || compile(chosen.id, which === 'review' ? true : which);
        return largeProblem(form, itemId, selectedLang());
      }
      if (activeMix) return request === 'mat' ? workMat(activeMix, itemId) : studentSheet(activeMix, selectedLang());
      if (request === 'mat') return paperBody(get('board').hidden ? paperRange() : chosen.id, 'mat');
      if (request === 'steps') return paperBody(paperRange(), 'strips', selectedSet());
      if (request === true) return paperBody(chosen.id, 'paper', 'extra', selectedLang());
      var focus = doc.activeElement;
      if (targetMix && target && get('board').hidden && (request === 'original' ||
          (!request && (get('preview').contains(focus) || focus === doc.body)))) {
        return mixBody(targetMix.ids, targetMix.round, 'paper', false, false, selectedLang());
      }
      var inMix = get('mix').open && (get('mix').contains(focus) || focus === doc.body);
      if (get('board').hidden && (request === 'mix' || request === 'mix-steps' || (!request && inMix))) {
        if (!selectedMix) return '<main class="mr-sheet"><p>Choose different skills before printing a review.</p></main>';
        var mixKind = request === 'mix-steps' ? 'strips' : mixLarge.checked ? 'large' : 'paper';
        return mixBody(selectedMix.ids, selectedMix.round, mixKind, printAll.checked, mixKind === 'large' && mixAddMat.checked, selectedLang());
      }
      if (get('board').hidden) {
        var set = selectedSet();
        if (set === 'extra' && get('layout').value !== 'sheet') {
          return largeBody(paperRange(), get('layout').value, get('add-mat').checked, 'extra', selectedLang());
        }
        if ((set === 'focus' || set === true || set === false) && get('large-toggle').checked) {
          return largeBody(paperRange(), 'all', get('add-mat').checked, set, selectedLang());
        }
        return paperBody(paperRange(), get('add-mat').checked ? 'pair' : 'paper', set, selectedLang());
      }
      var current = get('board').dataset.set;
      return paperBody(chosen.id, 'paper', current === 'compare' || current === 'extra' || current === 'reason' ? current : current === 'review', selectedLang());
    });
    var boardToolsEl = get('board-tools');
    var boardToggleBtn = get('board-toggle');
    var textSizeBtn = get('text-size');
    var priorUdlLarge = false;
    function setBoardMode(on) {
      var active = !!on;
      if (doc.body) doc.body.classList.toggle('mr-board-mode', active);
      var boardEl = get('board');
      if (boardEl) boardEl.setAttribute('data-projector-mode', active ? '1' : '0');
      var topHeader = doc.querySelector('header.top');
      var footEl = doc.querySelector('footer.foot');
      if (topHeader) topHeader.hidden = active;
      if (footEl) footEl.hidden = active;
      if (boardToggleBtn) {
        boardToggleBtn.setAttribute('aria-pressed', String(active));
        boardToggleBtn.textContent = active ? 'Exit board mode (B)' : 'Board mode (B)';
      }
    }
    function setTextScale(on) {
      var active = !!on;
      if (doc.body) doc.body.classList.toggle('mr-text-lg', active);
      if (doc.documentElement) {
        if (active) {
          priorUdlLarge = doc.documentElement.getAttribute('data-udl-large') === '1';
          doc.documentElement.setAttribute('data-udl-large', '1');
        } else if (!priorUdlLarge) {
          doc.documentElement.removeAttribute('data-udl-large');
        }
      }
      if (textSizeBtn) {
        textSizeBtn.setAttribute('aria-pressed', String(active));
        textSizeBtn.textContent = active ? 'Normal text (A)' : 'Larger text (A+)';
      }
    }
    if (boardToggleBtn) {
      boardToggleBtn.addEventListener('click', function () {
        var next = !(doc.body && doc.body.classList.contains('mr-board-mode'));
        setBoardMode(next);
        announce(next ? 'Projector board mode turned on. Press B or Escape to exit.' : 'Projector board mode turned off.');
      });
    }
    if (textSizeBtn) {
      textSizeBtn.addEventListener('click', function () {
        var next = !(doc.body && doc.body.classList.contains('mr-text-lg'));
        setTextScale(next);
        announce(next ? 'Larger projector text turned on.' : 'Normal text size restored.');
      });
    }
    doc.addEventListener('keydown', function (event) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      var boardEl = get('board');
      if (!boardEl || boardEl.hidden) return;
      var tag = event.target && event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (event.target && event.target.isContentEditable)) return;
      if (event.key === 'Escape' && doc.body && doc.body.classList.contains('mr-board-mode')) {
        event.preventDefault();
        setBoardMode(false);
        announce('Projector board mode turned off.');
        if (boardToggleBtn && typeof boardToggleBtn.focus === 'function') boardToggleBtn.focus();
        return;
      }
      var disableBox = doc.getElementById('mr-disable-shortcuts');
      if (disableBox && disableBox.checked) return;
      var k = String(event.key || '').toLowerCase();
      if (k === 'b' && boardToggleBtn) {
        event.preventDefault();
        boardToggleBtn.click();
      } else if (k === 'a' && textSizeBtn) {
        event.preventDefault();
        textSizeBtn.click();
      }
    });
    function enterBoard() {
      mrSpeaker(doc).stop();
      clearReturn();
      get('return').open = false;
      get('picker').hidden = true;
      if (boardToolsEl) boardToolsEl.hidden = false;
    }
    function exitBoard(focus) {
      mrSpeaker(doc).stop();
      setBoardMode(false);
      setTextScale(false);
      if (boardToolsEl) boardToolsEl.hidden = true;
      activeMix = null;
      get('board').replaceChildren();
      delete get('board').__mrLesson;
      get('board').hidden = true;
      get('picker').hidden = false;
      get(focus).focus();
    }
    get('reprint').addEventListener('click', function () { printSheet('original'); });
    get('rehearse').addEventListener('click', function () {
      if (!target) return;
      enterBoard();
      get('model').open = false;
      preview();
      var item = Object.assign({}, target, { drawing: {
        question: bank.visual(target, 'question'), hint: bank.visual(target, 'hint'), working: bank.visual(target, 'working')
      } });
      var panel = get('board');
      panel.hidden = false;
      var mixIndex = chosen.rounds.indexOf(target);
      if (mixIndex >= 0) activeMix = mixLesson(targetMix ? targetMix.ids : [chosen.id], 'ABC'[Math.floor(mixIndex / 3)]);
      panel.dataset.set = activeMix ? 'mix' : chosen.compare.items.includes(target) ? 'compare' :
        chosen.extra.includes(target) ? 'extra' : chosen.review.includes(target) ? 'review' : 'lesson';
      practiceSteps(put(panel, 'div', '', 'mr-card'), item, false, function (complete) {
        get('finish').hidden = !complete;
        get('finish').tabIndex = -1;
        get('finish').textContent = complete ? item.finish : '';
        exitBoard(complete ? 'finish' : 'rehearse');
      });
    });
    function start(set) {
      enterBoard();
      scrollIntoViewRespectingMotion(get('board'), { block: 'start' });
      announce('Started visual math lesson: ' + chosen.title + '.');
      board(doc, withPractice(compile(chosen.id, set)), false, function () {
        exitBoard(set === 'compare' ? 'compare' : set === 'extra' ? 'extra' : set ? 'review' : 'start');
      }, set ? null : compile(chosen.id, 'extra'), null, function () { printSheet(true); }, groupLearners, function () { printSheet('group-record'); });
    }
    get('start').addEventListener('click', function () { start(false); });
    get('practice').addEventListener('click', function () {
      enterBoard();
      get('model').open = false;
      preview();
      var part = Number(get('focus-part').value);
      runStepPractice(get('board'), compile(chosen.id, 'focus'), false, part, function () {
        exitBoard('practice');
      }, 'Back to lesson choices');
    });
    get('compare').addEventListener('click', function () { start('compare'); });
    get('discuss').addEventListener('click', function () {
      enterBoard();
      discuss(get('board'), compile(chosen.id).reason, false, function () { exitBoard('discuss'); });
    });
    get('extra').addEventListener('click', function () { start('extra'); });
    get('review').addEventListener('click', function () { start(true); });
    function resourceLabels() {
      var set = selectedSet();
      var extra = set === 'extra';
      var reason = set === 'reason';
      var all = get('range').value === 'all';
      get('offline').textContent = reason ? 'Save lesson with reasoning' : extra ? 'Save interactive extra practice' : set ? 'Save student review' : 'Save student practice';
      get('paper').textContent = reason ? 'Save reasoning sheet' : extra ? 'Save printable extra practice' : set ? 'Save printable review' : 'Save printable worksheet';
      get('guide').textContent = reason ? 'Save discussion key' : extra ? 'Save extra practice key' : set ? 'Save review key' : 'Save teacher guide';
      if (set === 'compare') {
        get('offline').textContent = 'Save interactive comparison';
        get('paper').textContent = 'Save comparison sheet';
        get('guide').textContent = 'Save comparison key';
      }
      var focus = set === 'focus';
      get('focus-label').hidden = !focus;
      if (focus) {
        get('offline').textContent = 'Save interactive step practice';
        get('paper').textContent = 'Save step practice sheet';
        get('guide').textContent = 'Save step practice key';
      }
      get('cards').hidden = !extra;
      get('checks').hidden = !extra;
      get('step-files').hidden = reason || focus;
      get('print').textContent = all ? 'Print 20 student sheets' : 'Print student sheet';
      get('pair-note').hidden = !get('add-mat').checked;
      if (get('add-mat').checked) {
        get('print').textContent = all ? 'Print 20 sheets and mats (40 pages)' : 'Print sheet and mat (2 pages)';
        get('paper').textContent += all ? ' with mats' : ' with mat';
      }
      get('extra-layout').hidden = !extra;
      var supportsLarge = focus || set === true || set === false;
      get('large-wrap').hidden = !supportsLarge;
      var layout = get('layout').value;
      var largeSet = (extra && layout !== 'sheet') || (supportsLarge && get('large-toggle').checked);
      if (largeSet) {
        var perLesson = extra && layout !== 'all' ? 1 : 3;
        var pages = (all ? routines.length : 1) * perLesson * (get('add-mat').checked ? 2 : 1);
        var suffix = get('add-mat').checked ? (pages === 2 ? ' with mat' : ' with mats') : '';
        get('print').textContent = 'Print large type' + suffix + ' (' + pages + (pages === 1 ? ' page)' : ' pages)');
        get('paper').textContent = 'Save large print' + suffix;
      }
      get('print-steps').textContent = all ? 'Print 20 pages of step strips' : 'Print step strips';
      get('print-mat').textContent = all ? 'Print 20 mats and counters' : 'Print work mat';
      get('mat').textContent = all ? 'Save 20 mats and counters' : 'Save work mat';
      get('pieces').hidden = all;
      get('format-note').textContent = reason ? 'Solve first, then check two steps. The interactive lesson offers this discussion after the shared example.' :
        focus ? 'Model one problem, finish the next together and cover both before the last one. The step practice file is unscored.' :
        set === 'compare' ? 'Model A. Predict what changes and solve B together. Cover A and B for the two independent checks.' :
        extra ? 'These are the three problems from “Try three new problems”. Offer a hint card after a first try. Fold the answers back on the self-check cards and give them out after practice.' :
        set ? 'Save these three problems for another day. They start without a worked example.' :
        'Model one example from the guide. The student sheet starts with the problem you solve together.';
      get('status').textContent = '';
    }
    ['save-lesson', 'save-focus', 'save-reason', 'save-compare', 'save-extra', 'save-review', 'range', 'layout', 'large-toggle', 'add-mat'].forEach(function (key) {
      get(key).addEventListener('change', resourceLabels);
    });
    resourceLabels();
    get('print').addEventListener('click', function () { printSheet('selection'); });
    get('print-steps').addEventListener('click', function () { printSheet('steps'); });
    get('pieces').addEventListener('click', function () {
      download(doc, 'Packets-model-pieces.html', matFile('pieces'), 'text/html');
      get('status').textContent = 'Open Packets-model-pieces.html and print one set of counters and signs.';
    });
    ['paper', 'guide', 'cards', 'checks', 'strips', 'strips-key', 'mat', 'offline'].forEach(function (kind) {
      get(kind).addEventListener('click', function () {
        var set = selectedSet();
        if ((kind === 'cards' || kind === 'checks') && set !== 'extra') return;
        if (kind === 'offline' && set === 'reason') set = false;
        var id = kind === 'offline' ? chosen.id : paperRange();
        var number = id === 'all' ? 'all' : String(routines.indexOf(chosen) + 1).padStart(2, '0');
        var filename = 'Packets-' + (set === 'focus' ? 'step-practice-' : set === 'compare' ? 'compare-' : set === 'reason' ? 'reasoning-' :
          set === 'extra' ? 'extra-practice-' : set ? 'review-' : 'lesson-') + number + '-' +
          (kind === 'offline' ? 'interactive' : kind === 'guide' ? (set ? 'key' : 'teacher-guide') :
            kind === 'strips' ? 'step-strips' : kind === 'strips-key' ? 'step-key' :
            kind === 'cards' ? 'hint-cards' : kind === 'checks' ? 'self-check-cards' : 'worksheet') + '.html';
        if (kind === 'mat') filename = 'Packets-model-mat-' + number + '.html';
        var paired = kind === 'paper' && get('add-mat').checked;
        if (paired) filename = filename.replace('worksheet.html', 'worksheet-with-mat.html');
        var layout = get('layout').value;
        var extraLarge = kind === 'paper' && set === 'extra' && layout !== 'sheet';
        var otherLarge = kind === 'paper' && (set === 'focus' || set === true || set === false) && get('large-toggle').checked;
        var large = extraLarge || otherLarge;
        if (large) filename = filename.replace('worksheet', 'large-' + (extraLarge && layout !== 'all' ? 'problem-' + layout : 'print'));
        var content = large ? largeFile(id, extraLarge ? layout : 'all', paired, set, selectedLang()) :
          kind === 'offline' ? studentFile(id, set, Number(get('focus-part').value), selectedLang()) : paperFile(id, paired ? 'pair' : kind, set, selectedLang());
        download(doc, filename, content, 'text/html');
        var statusMsg = kind === 'offline' && set === 'focus' ?
          'Share the step practice file. It works offline and saves no answers.' :
          kind === 'offline' ? 'Give the practice file to the learner. Ask them to save results before closing.'
          : 'Open ' + filename + ' and choose Print.' + (kind === 'guide' || kind === 'strips-key' ? ' Keep the answers with the teacher.' : '');
        get('status').textContent = statusMsg;
        announce('Saved ' + filename + '. ' + statusMsg);
      });
    });
    var params = new URLSearchParams(view.location.hash.slice(1));
    var initLang = normalizeHomeLang(params.get('lang'));
    if (langSelect && initLang) langSelect.value = initLang;
    var route = routines.find(function (r) { return r.id === params.get('routine'); });
    var slot = params.get('problem');
    var incoming = mixFromId(params.get('mix'));
    var problem = route && /^(?:[3-9]|10|1[3-9]|2[0-3])$/.test(slot) ? Number(slot) : 0;
    // The skill and the problem number must match the form before the
    // form can supply a worksheet. Never place a response in the link.
    var original = incoming && problem >= 15 && mixLesson(incoming.ids, incoming.round).blocks[0].items.some(function (item) {
      return item.id === route.id + '-' + problem;
    });
    select(route || routines[0], problem, original ? incoming : null);
    if (original) {
      mixEdited = true;
      fillMix(incoming.ids, incoming.round);
    }
    if (!route && incoming) openMix(incoming.ids, incoming.round);
    var drafts = view.AlloPacketTeacherDrafts;
    if (drafts) drafts.mount({ editor: 'math-routines',
      fields: 'mr-home-lang mr-mix-preset mr-mix-first mr-mix-second mr-mix-third mr-mix-round mr-mix-all mr-mix-large mr-mix-add-mat mr-when mr-save-lesson mr-save-reason mr-save-compare mr-save-focus mr-save-extra mr-save-review mr-focus-part mr-layout mr-large-toggle mr-range mr-add-mat',
      clear: 'mr-group-codes',
      capture: function () {
        var all = chosen.items.concat(chosen.review, chosen.extra, chosen.compare.items, chosen.rounds);
        return { id: chosen.id, slot: target ? all.indexOf(target) + 1 : 0, mix: get('mix').open };
      },
      validate: function (s) {
        var row = routines.find(function (r) { return r.id === s.id; });
        return drafts.shape(s, { id: '', slot: 0, mix: false }) && !!row &&
          (s.slot === 0 || Number.isSafeInteger(s.slot) && !!problemAt(row, s.slot));
      },
      beforeOpen: function () { drafts.check(get('board').hidden, 'Close the live board before opening another lesson.'); },
      apply: function (s) {
        findInput.value = '';
        mixEdited = true;
        select(routines.find(function (r) { return r.id === s.id; }), s.slot, null, Number(get('focus-part').value));
        get('mix').open = s.mix;
        renderFind();
        updateMix();
        resourceLabels();
      }, note: 'This saves the lesson and mixed practice choices. Group codes, returned results and live teaching records stay separate.' });

    view.addEventListener('hashchange', function () {
      var hp = new URLSearchParams(view.location.hash.slice(1));
      var nextLang = normalizeHomeLang(hp.get('lang'));
      if (langSelect && langSelect.value !== nextLang) {
        langSelect.value = nextLang;
        syncBoardLang(doc);
      }
      var nextRoute = routines.find(function (r) { return r.id === hp.get('routine'); });
      var nextSlot = hp.get('problem');
      var nextMix = mixFromId(hp.get('mix'));
      var nextProblem = nextRoute && /^(?:[3-9]|10|1[3-9]|2[0-3])$/.test(nextSlot) ? Number(nextSlot) : 0;
      var nextOrig = nextMix && nextProblem >= 15 && mixLesson(nextMix.ids, nextMix.round).blocks[0].items.some(function (item) {
        return item.id === nextRoute.id + '-' + nextProblem;
      });
      if (nextRoute && get('board').hidden) {
        select(nextRoute, nextProblem, nextOrig ? nextMix : null);
        if (nextOrig) { mixEdited = true; fillMix(nextMix.ids, nextMix.round); }
      } else {
        updatePreviewLang();
        if (!nextRoute && nextMix && get('board').hidden) openMix(nextMix.ids, nextMix.round);
      }
    });
  }
  var api = { compile: compile, accepts: accepts, errorCue: errorCue, studentFile: studentFile, printFile: printFile,
    largeFile: largeFile, hintFile: hintFile, checkFile: checkFile, stepFile: stepFile, matFile: matFile, anotherWay: anotherWay,
    mixes: mixes, mixLesson: mixLesson, mixStudentFile: mixStudentFile, mixFile: mixFile,
    createModelTableDisclosure: models.createModelTableDisclosure,
    createEquationMath: models.createEquationMath,
    homeLangs: HOME_LANGS, langGlossary: langGlossary, mount: mount };
  if (browser) { root.AlloPacketVisualMath = api; mount(root.document); }
  else module.exports = api;
})(typeof window === 'object' ? window : null);
