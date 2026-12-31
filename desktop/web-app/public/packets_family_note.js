// AlloFlow Packets: Printable Multilingual "What We Practiced Today" Family Practice Note (2026-12-13).
// Zero AI, zero accounts, zero network, strict XSS escaping, 2-up cut-apart print layout (script-src 'none').
(function (root) {
  'use strict';

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 240);
  }

  function isSingleKeyOff(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return false;
    var el = doc.querySelector('[data-studio-disable-shortcuts="1"]');
    return !!(el && el.checked);
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function copyTextViaTextarea(doc, text) {
    if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
    var ta = doc.createElement('textarea');
    ta.value = String(text == null ? '' : text);
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    var prev = doc.activeElement;
    doc.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (typeof ta.setSelectionRange === 'function') ta.setSelectionRange(0, ta.value.length);
      ok = !!doc.execCommand('copy');
    } catch (_) {
      ok = false;
    } finally {
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      if (prev && typeof prev.focus === 'function') {
        try { prev.focus(); } catch (_) {}
      }
    }
    return ok;
  }

  function copyTextOffline(doc, win, text, onOk, onFail) {
    var payload = String(text == null ? '' : text);
    var fallback = function () {
      if (copyTextViaTextarea(doc, payload)) {
        if (typeof onOk === 'function') onOk();
      } else if (typeof onFail === 'function') {
        onFail();
      }
    };
    if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
      try {
        var p = win.navigator.clipboard.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, fallback);
          return;
        }
      } catch (_) {}
    }
    fallback();
  }

  function resolveHomeBanner(homeLang, stationBilingual) {
    var code = cleanStr(homeLang, 16).toLowerCase();
    if (!code || code === 'en' || !stationBilingual) return null;
    var pack = null;
    if (typeof stationBilingual.getLanguagePack === 'function') {
      pack = stationBilingual.getLanguagePack(code);
    } else if (stationBilingual.LANGUAGES && stationBilingual.LANGUAGES[code]) {
      pack = stationBilingual.LANGUAGES[code];
    }
    if (!pack) return null;
    var s = pack.strings || {};
    var heading = s.family_note_heading || s.directions_heading || pack.nativeName || pack.name || code;
    var line = s.family_note || s.intro || s.directions_heading || pack.startLine || pack.sayTogether || pack.tryAgain || '';
    var badge = s.offline_badge || '';
    var rtl = pack.dir === 'rtl' || !!pack.rtl;
    return {
      code: pack.code || code,
      name: pack.nativeName || pack.name || code,
      heading: cleanStr(heading, 120),
      badge: cleanStr(badge, 120),
      rtl: rtl,
      line: cleanStr(line, 360)
    };
  }

  var FAMILY_NOTE_I18N = {
    en: { heading: 'What We Practiced Today', tipHeading: '2-Minute Home Activity', nameCode: 'Name / Code', date: 'Date', cutLabel: 'Cut along dashed line (2 slips per page)', empty: 'Ask your child to share what they practiced today!', defaultTip: 'Ask your child to teach you one item above in their own words — explaining a strategy out loud builds lasting memory!' },
    es: { heading: 'Lo que practicamos hoy', tipHeading: 'Actividad de 2 minutos en casa', nameCode: 'Nombre / Código', date: 'Fecha', cutLabel: 'Cortar por la línea punteada (2 notas por página)', empty: 'Pídale a su hijo/a que comparta lo que practicó hoy.', defaultTip: 'Pídale a su hijo/a que le enseñe uno de los ejemplos de arriba con sus propias palabras; explicar una estrategia en voz alta fortalece la memoria.' },
    pt: { heading: 'O que praticamos hoje', tipHeading: 'Atividade de 2 minutos em casa', nameCode: 'Nome / Código', date: 'Data', cutLabel: 'Recorte na linha pontilhada (2 bilhetes por página)', empty: 'Peça ao seu filho(a) para mostrar o que praticou hoje.', defaultTip: 'Peça ao seu filho(a) para ensinar um item acima com as próprias palavras — explicar em voz alta fortalece a memória.' },
    fr: { heading: 'Ce que nous avons pratiqué aujourd’hui', tipHeading: 'Activité de 2 minutes à la maison', nameCode: 'Nom / Code', date: 'Date', cutLabel: 'Découper sur la ligne pointillée (2 fiches par page)', empty: 'Demandez à votre enfant de montrer ce qu’il a pratiqué aujourd’hui.', defaultTip: 'Demandez à votre enfant de vous expliquer un exemple ci-dessus dans ses propres mots — expliquer à voix haute renforce la mémoire.' },
    ar: { heading: 'ما تدربنا عليه اليوم', tipHeading: 'نشاط منزلي لمدة دقيقتين', nameCode: 'الاسم / الرمز', date: 'التاريخ', cutLabel: 'اقطع على طول الخط المتقطع (بطاقتان في الصفحة)', empty: 'اطلب من طفلك مشاركة ما تدرب عليه اليوم!', defaultTip: 'اطلب من طفلك أن يشرح لك مثالاً واحداً مما سبق بكلماته الخاصة — الشرح بصوت عالٍ يقوي الفهم والذاكرة.' },
    vi: { heading: 'Hôm nay chúng ta đã luyện tập', tipHeading: 'Hoạt động 2 phút tại nhà', nameCode: 'Tên / Mã', date: 'Ngày', cutLabel: 'Cắt theo đường nét đứt (2 phiếu mỗi trang)', empty: 'Hãy hỏi con về những gì con đã luyện tập hôm nay!', defaultTip: 'Hãy nhờ con giảng lại một mục ở trên bằng lời của con — giải thích thành tiếng giúp nhớ lâu hơn.' },
    zh: { heading: '今天我们练习了', tipHeading: '家里2分钟小活动', nameCode: '姓名 / 代号', date: '日期', cutLabel: '沿虚线剪开（每页2张）', empty: '请孩子分享今天练习的内容！', defaultTip: '请孩子用自己的话给你讲讲上面的一道题——大声说出思路有助于牢记方法。' },
    so: { heading: 'Waxaan maanta ku celcelinay', tipHeading: 'Hawl 2 daqiiqo ah oo guriga ah', nameCode: 'Magaca / Koodhka', date: 'Taariikhda', cutLabel: 'Ka jar xariiqda dhibcaha leh (2 warqadood boggiiba)', empty: 'Weydii ilmahaaga wixii uu maanta ku celceliyay!', defaultTip: 'Ka codso ilmahaaga inuu kuu sharaxo hal tusaale oo kore erayadiisa — sharraxaadda codka dheer waxay xoojisaa xusuusta.' },
    ht: { heading: 'Sa nou pratike jodi a', tipHeading: 'Aktivite 2 minit lakay', nameCode: 'Non / Kòd', date: 'Dat', cutLabel: 'Koupe sou liy pwentiye a (2 fich pa paj)', empty: 'Mande pitit ou pataje sa li pratike jodi a!', defaultTip: 'Mande pitit ou esplike yon egzanp anlè a nan pwòp mo li — esplike awotvwa ede li sonje pi byen.' },
    sw: { heading: 'Tulichofanya mazoezi leo', tipHeading: 'Shughuli ya dakika 2 nyumbani', nameCode: 'Jina / Nambari', date: 'Tarehe', cutLabel: 'Kata kwenye mstari wa nukta (karatasi 2 kwa ukurasa)', empty: 'Mwombe mtoto wako akueleze alichofanya leo!', defaultTip: 'Mwombe mtoto wako akufundishe mfano mmoja hapo juu kwa maneno yake — kueleza kwa sauti kunajenga kumbukumbu.' },
    fa: { heading: 'آنچه امروز تمرین کردیم', tipHeading: 'فعالیت ۲ دقیقه‌ای در خانه', nameCode: 'نام / کد', date: 'تاریخ', cutLabel: 'از روی خط‌چین ببرید (۲ برگه در هر صفحه)', empty: 'از فرزندتان بخواهید آنچه امروز تمرین کرده است را توضیح دهد!', defaultTip: 'از فرزندتان بخواهید یکی از موارد بالا را با زبان خودش برای شما توضیح دهد — بیان کردن راه‌حل حافظه را تقویت می‌کند.' },
    ln: { heading: 'Oyo tomekaki lelo', tipHeading: 'Mosala ya miniti 2 na ndako', nameCode: 'Kombo / Kode', date: 'Mokolo', cutLabel: 'Kata na nzela ya makambo (nkasa 2 na lokasa)', empty: 'Senga mwana alobela yo oyo amekaki lelo!', defaultTip: 'Senga mwana alimbolela yo ndakisa moko ya likolo na maloba na ye — kolimbola na mongongo makasi esalisaka bokundoli.' },
    rw: { heading: 'Ibyo twitoreje uyu munsi', tipHeading: 'Igikorwa cy’iminota 2 mu rugo', nameCode: 'Izina / Kode', date: 'Itariki', cutLabel: 'Kata ku murongo udacitse (impapuro 2 ku rupapuro)', empty: 'Saba umwana wawe agusangize ibyo yitoreje uyu munsi!', defaultTip: 'Saba umwana wawe agusobanurire urugero rumwe mu magambo ye — gusobanura mu ijwi riranguruye byubaka kwibuka.' },
    rn: { heading: 'Ivyo twimenyereje uno musi', tipHeading: 'Igikorwa c’iminota 2 muhira', nameCode: 'Izina / Kode', date: 'Itariki', cutLabel: 'Kata ku murongo w’utudomokazi (impapuro 2 ku rupapuro)', empty: 'Saba umwana wawe akubwire ivyo yimenyereje uno musi!', defaultTip: 'Saba umwana wawe agusigurire akarorero kamwe mu majambo yiwe — gusigura n’ijwi rirenga vyubaka kwibuka.' },
    ps: { heading: 'هغه څه چې نن مو تمرین کړل', tipHeading: 'په کور کې د ۲ دقیقو فعالیت', nameCode: 'نوم / کوډ', date: 'نېټه', cutLabel: 'پر نقطه خط یې پرې کړئ (په هره پاڼه کې ۲ کارتونه)', empty: 'له خپل ماشوم وغواړئ چې د نن ورځې تمرین درسره شریک کړي!', defaultTip: 'له خپل ماشوم وغواړئ چې پورته یوه بېلګه په خپلو الفاظو درته تشریح کړي — په لوړ غږ تشریح حافظه پیاوړې کوي.' },
    uk: { heading: 'Що ми практикували сьогодні', tipHeading: '2-хвилинна вправа вдома', nameCode: 'Ім’я / Код', date: 'Дата', cutLabel: 'Розріжте по пунктирній лінії (2 картки на сторінку)', empty: 'Попросіть дитину розповісти, що вона сьогодні практикувала!', defaultTip: 'Попросіть дитину пояснити вам один приклад вище власними словами — пояснення вголос зміцнює пам’ять.' },
    ru: { heading: 'Что мы практиковали сегодня', tipHeading: '2-минутное занятие дома', nameCode: 'Имя / Код', date: 'Дата', cutLabel: 'Разрежьте по пунктирной линии (2 карточки на лист)', empty: 'Попросите ребёнка рассказать, что он сегодня практиковал!', defaultTip: 'Попросите ребёнка объяснить вам один пример выше своими словами — проговаривание стратегии укрепляет память.' },
    hi: { heading: 'आज हमने क्या अभ्यास किया', tipHeading: 'घर पर 2 मिनट की गतिविधि', nameCode: 'नाम / कोड', date: 'तारीख', cutLabel: 'बिंदुदार रेखा से काटें (प्रति पृष्ठ 2 पर्ची)', empty: 'अपने बच्चे से पूछें कि आज उन्होंने क्या अभ्यास किया!', defaultTip: 'अपने बच्चे से कहें कि ऊपर का एक उदाहरण अपने शब्दों में समझाए — बोलकर समझाने से याददाश्त पक्की होती है।' },
    bn: { heading: 'আজ আমরা যা অনুশীলন করেছি', tipHeading: 'বাড়িতে ২ মিনিটের অনুশীলন', nameCode: 'নাম / কোড', date: 'তারিখ', cutLabel: 'ডট দেওয়া রেখা বরাবর কাটুন (প্রতি পাতায় ২টি স্লিপ)', empty: 'আপনার সন্তানকে জিজ্ঞাসা করুন আজ সে কী অনুশীলন করেছে!', defaultTip: 'আপনার সন্তানকে উপরের একটি উদাহরণ নিজের ভাষায় বোঝাতে বলুন — মুখে ব্যাখ্যা করলে মনে রাখা সহজ হয়।' },
    ur: { heading: 'آج ہم نے کیا مشق کی', tipHeading: 'گھر پر ۲ منٹ کی سرگرمی', nameCode: 'نام / کوڈ', date: 'تاریخ', cutLabel: 'نقطہ دار لکیر سے کاٹیں (فی صفحہ ۲ پرچیاں)', empty: 'اپنے بچے سے پوچھیں کہ آج اس نے کیا مشق کی!', defaultTip: 'اپنے بچے سے کہیں کہ اوپر کی ایک مثال اپنے الفاظ میں سمجھائے — بلند آواز میں سمجھانا یادداشت مضبوط کرتا ہے۔' },
    ne: { heading: 'आज हामीले अभ्यास गरेका कुरा', tipHeading: 'घरमा २ मिनेटको गतिविधि', nameCode: 'नाम / कोड', date: 'मिति', cutLabel: 'थोप्ले रेखाबाट काट्नुहोस् (प्रति पृष्ठ २ पर्ची)', empty: 'आज के अभ्यास गर्‍यौ भनेर आफ्नो बच्चालाई सोध्नुहोस्!', defaultTip: 'माथिको एउटा उदाहरण आफ्नै शब्दमा बुझाउन लगाउनुहोस् — बोलेर बुझाउँदा सिकाइ दिगो हुन्छ।' },
    ko: { heading: '오늘 연습한 내용', tipHeading: '집에서 2분 활동', nameCode: '이름 / 코드', date: '날짜', cutLabel: '점선을 따라 자르세요 (페이지당 2장)', empty: '오늘 무엇을 연습했는지 아이에게 물어보세요!', defaultTip: '위 내용 중 하나를 아이가 자신의 말로 설명해 보게 하세요 — 소리 내어 설명하면 기억이 오래 남습니다.' },
    tl: { heading: 'Ang Pinagsanayan Natin Ngayon', tipHeading: '2-Minutong Gawain sa Bahay', nameCode: 'Pangalan / Code', date: 'Petsa', cutLabel: 'Gupitin sa putol-putol na linya (2 kopya bawat pahina)', empty: 'Tanungin ang iyong anak kung ano ang pinagsanayan niya ngayon!', defaultTip: 'Hilingin sa iyong anak na ipaliwanag ang isang halimbawa sa itaas sa sarili niyang salita — nakakatulong ito sa pag-alala.' }
  };

  var LITERACY_HOME_TIPS = {
    heart_words: {
      en: 'Point to each Heart Word above. Ask your child to say the sounds that play fair and tap the tricky heart part we learn by heart.',
      es: 'Señale cada palabra de corazón arriba. Pida a su hijo/a que diga los sonidos regulares y señale la parte difícil que se aprende de memoria.',
      fr: 'Montrez chaque mot-cœur ci-dessus. Demandez à votre enfant de dire les sons réguliers puis de montrer la partie difficile à retenir par cœur.',
      pt: 'Aponte para cada palavra do coração acima. Peça ao seu filho(a) para dizer os sons regulares e tocar na parte difícil que guardamos de cor.',
      ar: 'أشر إلى كل كلمة قلبية أعلاه. اطلب من طفلك نطق الأصوات العادية ثم الإشارة إلى الجزء الصعب الذي نحفظه عن ظهر قلب.',
      zh: '指着上面的每个“用心记词”，请孩子先读出按规律发音的部分，再指出需要用心记住的特殊部分。',
      vi: 'Chỉ vào từng từ ghi nhớ ở trên. Nhờ con đọc phần âm đúng quy tắc trước, rồi chạm vào phần đặc biệt cần nhớ thuộc lòng.',
      so: 'Tilmaan eray kasta oo wadnaha ah oo kore. Weydii ilmahaaga inuu sheego dhawaaqyada caadiga ah ka dibna taabto qaybta adag ee la xafido.',
      ht: 'Montre chak Mo Kè anlè a. Mande pitit ou di son regilye yo anvan, epi touche pati difisil nou aprann pa kè a.',
      sw: 'Onyesha kila Neno la Moyo hapo juu. Mwombe mtoto aseme sauti za kawaida kwanza, kisha aguse sehemu ngumu ya kukariri kwa moyo.',
      fa: 'به هر «واژه قلبی» بالا اشاره کنید. از فرزندتان بخواهید ابتدا صداهای منظم را بگوید و سپس بخش دشوار را که باید حفظ کند نشان دهد.',
      ln: 'Lakisa liloba nyonso ya motema na likolo. Senga mwana atanga makelele ya momeseno liboso, mpe asimba eteni ya mpasi ya kobomba na motema.',
      rw: 'Ereka umwana buri Jambo ry’Umutima hejuru. Musabe kuvuga amajwi asanzwe mbere, hanyuma akore ku gice kigoye cyo gufata mu mutwe.',
      rn: 'Ereka umwana ijambo ryose ry’umutima hejuru. Musabe avuge amajwi asanzwe imbere, hanyuma akore ku gice kigoye co gufata ku mutwe.',
      ps: 'پورته هر «د زړه لفظ» ته اشاره وکړئ. له خپل ماشوم وغواړئ چې لومړی منظم غږونه ووایي او بیا هغه ستونزمنه برخه وښيي چې په یاد یې زده کوو.',
      uk: 'Покажіть на кожне «серцеве слово» вище. Попросіть дитину назвати звичайні звуки, а потім торкнутися складної частини, яку вивчаємо напам’ять.',
      ru: 'Покажите на каждое «слово-сердечко» выше. Попросите ребёнка назвать обычные звуки, а затем указать на сложную часть, которую нужно запомнить.',
      hi: 'ऊपर दिए हर हार्ट वर्ड की ओर इशारा करें। बच्चे से पहले सामान्य ध्वनियाँ बोलने को कहें और फिर कठिन हिस्से को छूकर याद करने को कहें।',
      bn: 'উপরের প্রতিটি হার্ট ওয়ার্ডে আঙুল দিন। সন্তানকে প্রথমে নিয়মিত ধ্বনিগুলো বলতে বলুন, তারপর মনে রাখার কঠিন অংশটি দেখাতে বলুন।',
      ur: 'اوپر دیے گئے ہر ہارٹ ورڈ کی طرف اشارہ کریں۔ بچے سے پہلے عام آوازیں پڑھنے کو کہیں اور پھر مشکل حصے کو چھو کر یاد کرنے کو کہیں۔',
      ne: 'माथिको प्रत्येक हार्ट वर्डमा औँला राख्नुहोस्। बच्चालाई पहिले नियमित आवाज भन्न र त्यसपछि याद गर्नुपर्ने कठिन भाग छुन लगाउनुहोस्।',
      ko: '위의 각 ‘마음 단어(Heart Word)’를 가리켜 주세요. 아이가 규칙대로 읽는 소리를 먼저 말하고, 외워야 할 까다로운 부분을 짚어 보게 하세요.',
      tl: 'Ituro ang bawat Heart Word sa itaas. Hilingin sa iyong anak na bigkasin muna ang regular na tunog at ituro ang bahaging kailangang tandaan sa puso.'
    },
    sound_box_dictation: {
      en: 'Say one word above slowly. Have your child tap one finger for each sound they hear before writing one sound per box.',
      es: 'Diga una palabra de arriba despacio. Pida a su hijo/a que toque un dedo por cada sonido que escucha antes de escribir un sonido por cuadro.',
      fr: 'Dites lentement un mot ci-dessus. Demandez à votre enfant de lever un doigt par son entendu avant d’écrire un son par case.',
      pt: 'Fale uma palavra acima devagar. Peça ao seu filho(a) para contar um dedo para cada som antes de escrever um som em cada caixa.',
      ar: 'انطق كلمة واحدة أعلاه ببطء. اطلب من طفلك النقر بإصبع لكل صوت يسمعه قبل كتابة صوت واحد في كل مربع.',
      zh: '慢慢读出上面的一个词，让孩子每听到一个音就点一下手指，再把每个音写进一个音格里。',
      vi: 'Đọc chậm một từ ở trên. Cho con gõ một ngón tay cho mỗi âm nghe được trước khi viết từng âm vào ô.',
      so: 'Hal eray oo kore si tartiib ah u dheh. Ha taabto ilmahaagu hal far dhawaaq kasta oo uu maqlo ka hor inta uusan sanduuq kasta ku qorin hal dhawaaq.',
      ht: 'Di yon mo anlè a dousman. Fè pitit ou tape yon dwèt pou chak son li tande anvan li ekri yon son nan chak bwat.',
      sw: 'Sema neno moja hapo juu polepole. Mruhusu mtoto agonge kidole kimoja kwa kila sauti anayosikia kabla ya kuandika sauti moja kwa kila kisanduku.',
      fa: 'یکی از واژه‌های بالا را آرام بگویید. از فرزندتان بخواهید برای هر صدایی که می‌شنود یک انگشت بزند و سپس هر صدا را در یک خانه بنویسد.',
      ln: 'Tanga liloba moko ya likolo malembe. Senga mwana abeta mosapi moko mpo na mongongo nyonso ayoki liboso ya kokoma mongongo moko na sanduku moko.',
      rw: 'Vuga ijambo rimwe ryo hejuru buhoro. Saba umwana gukomanga urutoki rumwe kuri buri jwi yumvise mbere yo kwandika ijwi rimwe muri buri gasanduku.',
      rn: 'Vuga ijambo rimwe ryo hejuru bukebuke. Saba umwana akome urutoke rumwe kuri buri jwi yumvise imbere yo kwandika ijwi rimwe muri buri gasanduku.',
      ps: 'پورته یو لفظ ورو ووایئ. له ماشوم وغواړئ چې د هر اورېدل شوي غږ لپاره یوه ګوته ووهي او بیا په هر بکس کې یو غږ ولیکي.',
      uk: 'Повільно вимовте одне слово вище. Попросіть дитину стукати пальцем на кожен почутий звук перед тим, як записати по одному звуку в клітинку.',
      ru: 'Медленно произнесите одно слово выше. Попросите ребёнка отстукивать пальцем каждый услышанный звук, прежде чем записать по одному звуку в клеточку.',
      hi: 'ऊपर का एक शब्द धीरे-धीरे बोलें। बच्चे से हर सुनी हुई ध्वनि पर एक उंगली थपथपाने को कहें और फिर हर बॉक्स में एक ध्वनि लिखवाएँ।',
      bn: 'উপরের একটি শব্দ ধীরে ধীরে বলুন। প্রতিটি বাক্সে একটি করে ধ্বনি লেখার আগে সন্তানকে শোনা প্রতিটি ধ্বনির জন্য একটি করে আঙুল টোকা দিতে বলুন।',
      ur: 'اوپر کا ایک لفظ آہستہ بولیں۔ ہر خانے میں ایک آواز لکھنے سے پہلے بچے سے کہیں کہ سنی ہوئی ہر آواز پر ایک انگلی تھپتھپائے۔',
      ne: 'माथिको एउटा शब्द बिस्तारै भन्नुहोस्। प्रत्येक कोठामा एउटा आवाज लेख्नुअघि सुनेको प्रत्येक आवाजका लागि एउटा औँला ठोक्न लगाउनुहोस्।',
      ko: '위의 단어 하나를 천천히 말해 주세요. 각 칸에 소리 하나씩 쓰기 전에 아이가 들리는 소리마다 손가락을 한 번씩 짚어 보게 하세요.',
      tl: 'Bigkasin nang dahan-dahan ang isang salita sa itaas. Ipatapik sa anak ang isang daliri sa bawat tunog na marinig bago magsulat ng isang tunog sa bawat kahon.'
    },
    word_chain: {
      en: 'Read two neighboring words aloud together and ask: "Which ONE sound changed — the beginning, the middle, or the end?"',
      es: 'Lean en voz alta dos palabras seguidas y pregunte: "¿Cuál fue el ÚNICO sonido que cambió: al principio, en el medio o al final?"',
      fr: 'Lisez deux mots voisins à voix haute et demandez : « Quel SEUL son a changé — au début, au milieu ou à la fin ? »',
      pt: 'Leiam duas palavras vizinhas em voz alta e pergunte: "Qual ÚNICO som mudou — no começo, no meio ou no fim?"',
      ar: 'اقرآ كلمتين متجاورتين بصوت عالٍ واسأل: «ما الصوت الواحد الذي تغيّر — في البداية أم الوسط أم النهاية؟»',
      zh: '一起大声读出相邻的两个词，问孩子：“是哪一个音变了——开头、中间还是结尾？”',
      vi: 'Cùng đọc to hai từ liền kề và hỏi con: "Chỉ MỘT âm nào đã đổi — âm đầu, âm giữa hay âm cuối?"',
      so: 'Wadajir kor ugu akhriya laba eray oo isxiga oo weydii: "Waa kee HAL dhawaaq oo isbeddelay — bilowga, dhexda, mise dhammaadka?"',
      ht: 'Li de mo ki kole ansanm awotvwa epi mande: "Ki SÈL son ki chanje — nan kòmansman, nan mitan, oswa nan fen an?"',
      sw: 'Someni pamoja maneno mawili yaliyo karibu kwa sauti na uulize: "Ni sauti MOJA ipi iliyobadilika — mwanzo, katikati, au mwisho?"',
      fa: 'دو واژه کنار هم را با صدای بلند بخوانید و بپرسید: «کدام یک صدا تغییر کرد — اول، وسط یا آخر واژه؟»',
      ln: 'Botanga elongo maloba mibale ya pembeni na mongongo makasi mpe tuna: "Mongongo MOKO nini ebongwani — na ebandeli, na katikati, to na suka?"',
      rw: 'Musome mu ijwi riranguruye amagambo abiri akurikiranye hanyuma ubaze uti: "Ni irihe jwi RIMWE ryahindutse — mu ntangiriro, hagati, cyangwa ku mpera?"',
      rn: 'Musome hamwe amajambo abiri akurikiranye mu ijwi rirenga hanyuma ubaze: "Ni irihe jwi RIMWE ryahindutse — mu ntango, hagati, canke ku mpera?"',
      ps: 'دوه څنګ په څنګ الفاظ په لوړ غږ یوځای ولولئ او وپوښتئ: «کوم یو غږ بدل شو — په پیل، منځ که پای کې؟»',
      uk: 'Прочитайте вголос два сусідні слова разом і запитайте: «Який ОДИН звук змінився — на початку, всередині чи в кінці?»',
      ru: 'Прочитайте вслух два соседних слова вместе и спросите: «Какой ОДИН звук изменился — в начале, в середине или в конце?»',
      hi: 'पास-पास के दो शब्दों को साथ में ज़ोर से पढ़ें और पूछें: "कौन-सी एक ध्वनि बदली — शुरू में, बीच में, या अंत में?"',
      bn: 'পাশাপাশি দুটি শব্দ একসাথে জোরে পড়ুন এবং জিজ্ঞাসা করুন: "কোন একটি ধ্বনি বদলেছে — শুরুতে, মাঝখানে, নাকি শেষে?"',
      ur: 'ساتھ ساتھ موجود دو الفاظ بلند آواز میں پڑھیں اور پوچھیں: "کون سی ایک آواز بدلی — شروع میں، درمیان میں، یا آخر میں؟"',
      ne: 'छेउछाउका दुई शब्द सँगै ठूलो स्वरमा पढ्नुहोस् र सोध्नुहोस्: "कुन एउटा आवाज बदलियो — सुरुमा, बीचमा, कि अन्त्यमा?"',
      ko: '나란히 있는 두 단어를 함께 소리 내어 읽고 물어보세요. “어느 한 소리가 바뀌었을까요—처음, 가운데, 끝 중 어디인가요?”',
      tl: 'Basahin nang sabay ang dalawang magkatabing salita at itanong: "Aling ISANG tunog ang nagbago — sa simula, gitna, o hulihan?"'
    },
    phrase_fluency: {
      en: 'Read one sentence smoothly like talking, not like a robot. Then let your child echo the exact same sentence with expression.',
      es: 'Lea una oración con ritmo natural, como al conversar. Luego deje que su hijo/a repita la misma oración con expresión.',
      fr: 'Lisez une phrase avec fluidité, comme en parlant. Ensuite, laissez votre enfant répéter la même phrase avec expression.',
      pt: 'Leia uma frase de forma natural, como em uma conversa. Depois deixe seu filho(a) repetir a mesma frase com expressão.',
      ar: 'اقرأ جملة واحدة بسلاسة كما تتحدث، ثم دع طفلك يردد الجملة نفسها بنبرة معبرة.',
      zh: '像平时说话一样流畅地读一句话，然后让孩子带着语气模仿跟读同一句话。',
      vi: 'Đọc trôi chảy một câu như khi trò chuyện, rồi để con đọc lặp lại đúng câu đó với giọng diễn cảm.',
      so: 'U akhri hal jumlad si deggan oo dabiici ah sida adigoo hadlaya. Ka dib ha ku celiyo ilmahaagu isla jumladdaas isagoo dareen gelinaya.',
      ht: 'Li yon fraz dousman tankou w ap pale, pa tankou yon robo. Apre sa, kite pitit ou repete menm fraz la ak ekspresyon.',
      sw: 'Soma sentensi moja kwa mtiririko mzuri kama unapoongea, si kama roboti. Kisha mwache mtoto arudie sentensi hiyohiyo kwa hisia.',
      fa: 'یک جمله را روان و طبیعی مثل صحبت کردن بخوانید، نه مانند ربات. سپس از فرزندتان بخواهید همان جمله را با لحن مناسب تکرار کند.',
      ln: 'Tanga fraze moko malamu lokola ozali kosolola, lokola masini te. Na nsima, tika mwana azongela fraze yango na lolenge ya malamu.',
      rw: 'Soma interuro imwe neza nk’uko uvuga bisanzwe, atari nka robo. Hanyuma ureke umwana asubiremo iyo nteruro afite imvugo iryoshye.',
      rn: 'Soma iryungane rimwe neza nk’uko uvuga bisanzwe, atari nka robo. Hanyuma reka umwana asubiremwo iryo ryungane afise imvugo iryoshe.',
      ps: 'یوه جمله په روانه توګه د عادي خبرو په څېر ولولئ، نه د روبوټ په شان. بیا خپل ماشوم ته موقع ورکړئ چې همدغه جمله په ښه لهجه تکرار کړي.',
      uk: 'Прочитайте одне речення плавно, як у звичайній розмові, а не як робот. Потім нехай дитина повторить це саме речення з інтонацією.',
      ru: 'Прочитайте одно предложение плавно, как в обычной речи, а не как робот. Затем пусть ребёнок повторит это же предложение с выражением.',
      hi: 'एक वाक्य को बातचीत की तरह सहजता से पढ़ें, रोबोट की तरह नहीं। फिर बच्चे को वही वाक्य पूरे भाव के साथ दोहराने दें।',
      bn: 'একটি বাক্য রোবটের মতো নয়, বরং সাধারণ কথা বলার মতো সাবলীলভাবে পড়ুন। এরপর সন্তানকে একই বাক্য ভাবপ্রকাশসহ পুনরাবৃত্তি করতে দিন।',
      ur: 'ایک جملہ روبوٹ کی طرح نہیں بلکہ عام گفتگو کی طرح روانی سے پڑھیں۔ پھر بچے کو وہی جملہ درست لہجے کے ساتھ دہرانے دیں۔',
      ne: 'एउटा वाक्य रोबोटजस्तो नगरी सामान्य कुरा गरेझैँ सहज रूपमा पढ्नुहोस्। त्यसपछि बच्चालाई त्यही वाक्य भावसहित दोहोर्‍याउन लगाउनुहोस्।',
      ko: '한 문장을 로봇처럼 끊어 읽지 말고 말하듯 자연스럽게 읽어 주세요. 그런 다음 아이가 같은 문장을 감정을 살려 따라 읽게 해 주세요.',
      tl: 'Basahin ang isang pangungusap nang natural na parang nakikipag-usap, hindi parang robot. Pagkatapos, hayaang ulitin ito ng anak nang may damdamin.'
    },
    deep_vocab: {
      en: 'Pick one word above and ask your child for one real-life example AND one non-example ("When would this word NOT fit?").',
      es: 'Elija una palabra de arriba y pida a su hijo/a un ejemplo de la vida real Y un contra ejemplo ("¿Cuándo NO encajaría esta palabra?").',
      fr: 'Choisissez un mot ci-dessus et demandez à votre enfant un exemple concret ET un contre-exemple (« Quand ce mot ne convient-il pas ? »).',
      pt: 'Escolha uma palavra acima e peça um exemplo do dia a dia E um contraexemplo ("Quando essa palavra NÃO combina?").',
      ar: 'اختر كلمة أعلاه واطلب من طفلك مثالاً من الحياة اليومية ومثالاً مضاداً («متى لا تناسب هذه الكلمة؟»).',
      zh: '挑出上面的一个词，请孩子举一个生活中的正例，再举一个反例（“什么时候不适合用这个词？”）。',
      vi: 'Chọn một từ ở trên và hỏi con một ví dụ thực tế VÀ một phản ví dụ ("Khi nào từ này KHÔNG phù hợp?").',
      so: 'Dooro hal eray oo kore oo weydii ilmahaaga hal tusaale oo nolosha dhabta ah IYO hal tusaale oo aan ku habboonayn ("Goorma ayuusan eraygani ku habboonayn?").',
      ht: 'Chwazi yon mo anlè a epi mande pitit ou yon egzanp nan lavi reyèl AK yon non-egzanp ("Kilè mo sa a PA ta ale?").',
      sw: 'Chagua neno moja hapo juu na umwombe mtoto mfano mmoja wa maisha halisi NA mfano usiofaa ("Ni lini neno hili HALIFAI?").',
      fa: 'یکی از واژه‌های بالا را انتخاب کنید و از فرزندتان یک مثال واقعی و یک غیرمثال بخواهید («چه زمانی این واژه مناسب نیست؟»).',
      ln: 'Pona liloba moko ya likolo mpe senga mwana ndakisa moko ya bomoi ya solo MPE ndakisa moko oyo ekokani te ("Ntango nini liloba oyo ekokani TE?").',
      rw: 'Hitamo ijambo rimwe hejuru maze usabe umwana urugero rumwe rw’ubuzima busanzwe N’urugero rudakwiye ("Ni ryari iri jambo RIDAKWIYE?").',
      rn: 'Hitamwo ijambo rimwe hejuru hanyuma usabe umwana akarorero kamwe k’ubuzima busanzwe N’akarorero kadakwiye ("Ni ryari iri jambo RIDAKWIYE?").',
      ps: 'پورته یو لفظ وټاکئ او له ماشوم څخه د حقیقي ژوند یوه بېلګه او یوه ناسم بېلګه وغواړئ («دا لفظ کله مناسب نه دی؟»).',
      uk: 'Виберіть одне слово вище та попросіть дитину навести один приклад із життя І один непридатний приклад («Коли це слово НЕ підходить?»).',
      ru: 'Выберите одно слово выше и попросите ребёнка привести один пример из жизни И один неподходящий пример («Когда это слово НЕ подходит?»).',
      hi: 'ऊपर से एक शब्द चुनें और बच्चे से एक वास्तविक जीवन का उदाहरण और एक गैर-उदाहरण पूछें ("यह शब्द कब उपयुक्त नहीं होगा?")।',
      bn: 'উপর থেকে একটি শব্দ বেছে নিন এবং সন্তানকে একটি বাস্তব জীবনের উদাহরণ ও একটি বিপরীত উদাহরণ জিজ্ঞাসা করুন ("কখন এই শব্দটি মানাবে না?")।',
      ur: 'اوپر سے ایک لفظ منتخب کریں اور بچے سے حقیقی زندگی کی ایک مثال اور ایک غیر مثال پوچھیں ("یہ لفظ کب موزوں نہیں ہوگا؟")۔',
      ne: 'माथिबाट एउटा शब्द छान्नुहोस् र बच्चालाई एउटा वास्तविक जीवनको उदाहरण र एउटा नमिल्ने उदाहरण सोध्नुहोस् ("यो शब्द कहिले मिल्दैन?")।',
      ko: '위에서 단어 하나를 골라 아이에게 실생활 예시 하나와 해당하지 않는 예 하나(“이 단어는 언제 어울리지 않을까?”)를 물어보세요.',
      tl: 'Pumili ng isang salita sa itaas at humingi sa anak ng isang halimbawa sa totoong buhay AT isang hindi halimbawa ("Kailan HINDI bagay ang salitang ito?").'
    },
    cognate_bridge: {
      en: 'Compare one English word above with your home language. Spot which letters look alike and talk about how the meaning connects.',
      es: 'Compare una palabra en inglés de arriba con el español. Busquen letras parecidas y conversen sobre cómo se conecta el significado.',
      fr: 'Comparez un mot anglais ci-dessus avec le français. Repérez les lettres semblables et discutez du lien de sens.',
      pt: 'Compare uma palavra em inglês acima com o português. Encontrem letras parecidas e conversem sobre a ligação de significado.',
      ar: 'قارن كلمة إنجليزية أعلاه بلغتكم المنزلية، وتحدثا عن المعنى المشترك والفرق بين الكلمتين.',
      zh: '把上面的一个英文词和家里常用的语言对比一下，聊聊意思上的联系，再一起用它造个短句。',
      vi: 'So sánh một từ tiếng Anh ở trên với tiếng mẹ đẻ và cùng trò chuyện về cách nghĩa của từ liên kết với nhau.',
      so: 'Isbarbar dhig hal eray oo Ingiriis ah oo kore iyo luqaddaada guriga. Eega sida micnuhu isugu xiro oo wada sheekaysta.',
      ht: 'Konpare yon mo anglè anlè a ak lang kreyòl la. Chèche lèt ki sanble epi pale sou fason sans yo konekte.',
      sw: 'Linganisha neno moja la Kiingereza hapo juu na lugha yenu ya nyumbani. Zungumzeni jinsi maana inavyoungana na kufanana.',
      fa: 'یکی از واژه‌های انگلیسی بالا را با زبان مادری‌تان مقایسه کنید و درباره ارتباط معنایی و شباهت‌ها با هم گفت‌وگو کنید.',
      ln: 'Kokanisa liloba moko ya Lingelesi na lokota na bino ya ndako. Talá ndenge ndimbola na yango ekokani mpe bosolola.',
      rw: 'Gereranya ijambo rimwe ry’Icyongereza ryo hejuru n’ururimi rwanyu rwo mu rugo, muganire ku isano iri hagati y’ibisobanuro byayo.',
      rn: 'Gereranya ijambo rimwe ry’Icongereza ryo hejuru n’ururimi rwanyu rwo muhira, muganire ku sano iri hagati y’insiguro zavyo.',
      ps: 'پورته یو انګلیسي لفظ له خپلې مورنۍ ژبې سره پرتله کړئ او د هغې د مانا او تړاو په اړه خبرې وکړئ.',
      uk: 'Порівняйте одне англійське слово вище з рідною мовою. Знайдіть схожі літери або частини та обговоріть спільне значення.',
      ru: 'Сравните одно английское слово выше с родным языком. Найдите похожие буквы или корни и обсудите, как связаны их значения.',
      hi: 'ऊपर दिए एक अंग्रेज़ी शब्द की तुलना अपनी घरेलू भाषा से करें। उसके अर्थ और मिलते-जुलते हिस्सों पर बातचीत करें।',
      bn: 'উপরের একটি ইংরেজি শব্দের সাথে আপনার মাতৃভাষার তুলনা করুন এবং অর্থের মিল ও সংযোগ নিয়ে আলোচনা করুন।',
      ur: 'اوپر دیے گئے کسی انگریزی لفظ کا اپنی گھریلو زبان سے موازنہ کریں اور اس کے معنی کے تعلق پر بات کریں۔',
      ne: 'माथिको एउटा अङ्ग्रेजी शब्दलाई आफ्नो मातृभाषासँग तुलना गर्नुहोस् र अर्थ कसरी जोडिन्छ भन्नेबारे कुराकानी गर्नुहोस्।',
      ko: '위의 영어 단어 하나를 가정에서 쓰는 언어와 비교해 보고, 뜻이 어떻게 연결되는지 함께 이야기해 보세요.',
      tl: 'Ihambing ang isang salitang Ingles sa itaas sa wikang ginagamit sa bahay. Tingnan ang magkakatulad na letra at pag-usapan ang koneksyon ng kahulugan.'
    },
    comprehension_talk: {
      en: 'Ask your child to retell the main idea in 1–2 sentences and point to one detail from the reading that proves it.',
      es: 'Pida a su hijo/a que cuente la idea principal en 1 o 2 oraciones y mencione un detalle de la lectura que la demuestre.',
      fr: 'Demandez à votre enfant de résumer l’idée principale en 1 ou 2 phrases et de citer un détail du texte qui la prouve.',
      pt: 'Peça ao seu filho(a) para contar a ideia principal em 1 ou 2 frases e citar um detalhe da leitura que comprove isso.',
      ar: 'اطلب من طفلك تلخيص الفكرة الرئيسية في جملة أو جملتين وذكر تفصيل واحد من القراءة يثبتها.',
      zh: '请孩子用一两句话复述今天阅读的主要内容，并说出文章里支持这个想法的一个细节。',
      vi: 'Nhờ con kể lại ý chính trong 1–2 câu và nêu một chi tiết trong bài đọc chứng minh ý đó.',
      so: 'Weydii ilmahaaga inuu ku soo koobo fikradda ugu muhiimsan 1–2 jumladood oo uu tilmaamo hal faahfaahin oo akhriska ka mid ah oo caddaynaysa.',
      ht: 'Mande pitit ou rakonte ide prensipal la nan 1–2 fraz epi montre yon detay nan lekti a ki pwouve l.',
      sw: 'Mwombe mtoto aeleze wazo kuu kwa sentensi 1–2 na ataje maelezo moja kutoka kwenye usomaji yanayothibitisha wazo hilo.',
      fa: 'از فرزندتان بخواهید ایده اصلی متن را در ۱ یا ۲ جمله بازگو کند و یک جزئیات از متن را که آن را ثابت می‌کند نشان دهد.',
      ln: 'Senga mwana azongela likanisi ya ntina na fraze 1 to 2 mpe alakisa likambo moko na botangi oyo endimisi yango.',
      rw: 'Saba umwana gusubiramo igitekerezo nyamukuru mu nteruro 1–2 no kwerekana igisobanuro kimwe mu nyandiko kibyemeza.',
      rn: 'Saba umwana asubiremwo iciyumviro nyamukuru mu mirongo 1–2 yerekane n’ikimenyetso kimwe mu gisomwa kibyemeza.',
      ps: 'له خپل ماشوم وغواړئ چې اصلي فکر په ۱ تر ۲ جملو کې بیان کړي او له لوستل شوي متن څخه یو ثبوت وښيي.',
      uk: 'Попросіть дитину переказати головну думку в 1–2 реченнях і вказати одну деталь із тексту, яка її підтверджує.',
      ru: 'Попросите ребёнка пересказать главную мысль в 1–2 предложениях и назвать одну деталь из текста, которая её подтверждает.',
      hi: 'अपने बच्चे से मुख्य विचार 1–2 वाक्यों में बताने को कहें और पाठ से एक ऐसा विवरण दिखाने को कहें जो इसे साबित करता हो।',
      bn: 'আপনার সন্তানকে ১–২ বাক্যে মূল ভাবটি নিজের ভাষায় বলতে বলুন এবং পাঠ থেকে একটি তথ্য দেখাতে বলুন যা এটি প্রমাণ করে।',
      ur: 'اپنے بچے سے کہیں کہ مرکزی خیال ۱ یا ۲ جملوں میں سنائے اور متن سے ایک تفصیل دکھائے جو اسے ثابت کرتی ہو۔',
      ne: 'बच्चालाई मुख्य विचार १–२ वाक्यमा भन्न लगाउनुहोस् र त्यसलाई प्रमाणित गर्ने पाठको एउटा विवरण देखाउन भन्नुहोस्।',
      ko: '아이가 읽은 글의 중심 생각을 1~2문장으로 다시 말해 보고, 이를 뒷받침하는 글 속 세부 내용 한 가지를 짚어 보게 하세요.',
      tl: 'Hilingin sa iyong anak na ikuwento ang pangunahing ideya sa 1–2 pangungusap at ituro ang isang detalye mula sa binasa na nagpapatunay nito.'
    }
  };

  function getLiteracyHomeTip(skillKey, homeLang) {
    var key = cleanStr(skillKey, 48).toLowerCase();
    var entry = Object.prototype.hasOwnProperty.call(LITERACY_HOME_TIPS, key) ? LITERACY_HOME_TIPS[key] : null;
    if (!entry) return '';
    var code = cleanStr(homeLang, 16).toLowerCase().split(/[-_]/)[0] || 'en';
    return entry[code] || entry.en || '';
  }

  function getFamilyI18n(homeLang) {
    var code = cleanStr(homeLang, 16).toLowerCase().split(/[-_]/)[0] || 'en';
    return Object.prototype.hasOwnProperty.call(FAMILY_NOTE_I18N, code) ? FAMILY_NOTE_I18N[code] : FAMILY_NOTE_I18N.en;
  }

  function resolveMathRender(optMr) {
    if (optMr && typeof optMr.renderMathHtml === 'function') return optMr;
    if (root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender.renderMathHtml === 'function') return root.AlloPacketMathRender;
    if (typeof require === 'function') {
      try {
        var loaded = require('./packets_math_render.js');
        if (loaded && typeof loaded.renderMathHtml === 'function') return loaded;
      } catch (_) {}
    }
    return null;
  }

  function formatFamilyItemHtml(text, mr, lang, sb, usedMathFlag) {
    var s = String(text == null ? '' : text);
    if (!s) return '';
    if (mr && typeof mr.hasMathNotation === 'function' && mr.hasMathNotation(s)) {
      if (usedMathFlag) usedMathFlag.on = true;
      return '<bdi dir="ltr">' + mr.renderMathHtml(s, { lang: lang, stationBilingual: sb }) + '</bdi>';
    }
    if (/\d/.test(s) && /[+\-\u2212\u00D7\u00F7=<>^\/]/.test(s)) {
      return '<bdi dir="ltr">' + escHtml(s) + '</bdi>';
    }
    return escHtml(s);
  }

  function isCvdPaletteActive(doc) {
    var d = doc || (typeof document === 'object' ? document : null);
    return !!(d && d.documentElement && d.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function ensureNoteSrStatus(doc) {
    if (!doc || !doc.body || typeof doc.getElementById !== 'function') return null;
    var node = doc.getElementById('packets-sr-status') || doc.getElementById('allo-family-note-sr-status');
    if (!node) {
      node = doc.createElement('div');
      node.id = 'allo-family-note-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(node);
    } else {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      if (!node.getAttribute('aria-atomic')) node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announceFamilyNote(doc, message) {
    var node = ensureNoteSrStatus(doc);
    if (node) node.textContent = String(message == null ? '' : message);
  }

  function buildFamilyPracticeNoteHtml(opts) {
    var o = opts || {};
    var cvdOn = !!o.cvdPalette;
    var title = cleanStr(o.title || 'Classroom Practice', 110);
    var studio = cleanStr(o.studioLabel || 'AlloFlow Packets', 80);
    var date = cleanStr(o.date || todayIso(o.now), 24);
    var langCode = cleanStr(o.homeLang || '', 16).toLowerCase().split(/[-_]/)[0] || '';
    var i18n = getFamilyI18n(langCode);
    var isLocalNonEn = !!langCode && langCode !== 'en' && Object.prototype.hasOwnProperty.call(FAMILY_NOTE_I18N, langCode);
    var isRtl = /^(?:ar|fa|ps|ur)$/.test(langCode);
    var skillTip = o.literacySkill ? getLiteracyHomeTip(o.literacySkill, langCode || 'en') : '';
    var skillTipEn = o.literacySkill ? getLiteracyHomeTip(o.literacySkill, 'en') : '';
    var tip = cleanStr(o.homeTip || skillTip || (isLocalNonEn ? i18n.defaultTip : FAMILY_NOTE_I18N.en.defaultTip), 320);
    var rawItems = Array.isArray(o.items) ? o.items : [];
    var items = rawItems.slice(0, 10).map(function (it) {
      if (typeof it === 'string') return { primary: cleanStr(it, 140), secondary: '' };
      return {
        primary: cleanStr(it && it.primary, 140),
        secondary: cleanStr(it && it.secondary, 180)
      };
    }).filter(function (it) { return !!it.primary; });

    var mr = resolveMathRender(o.mathRender);
    var usedMath = { on: false };
    var banner = resolveHomeBanner(o.homeLang, o.stationBilingual);
    if (banner && banner.rtl) isRtl = true;
    var bannerHtml = banner
      ? ('<div class="lang-box"' + (banner.rtl ? ' dir="rtl"' : '') + ' lang="' + escHtml(banner.code) + '">' +
        '<strong>' + escHtml(banner.heading || banner.name) + ' (' + escHtml(banner.name) + '):</strong> ' + escHtml(banner.line || title) +
        (banner.badge ? ('<br><span class="sec">' + escHtml(banner.badge) + '</span>') : '') + '</div>')
      : '';
    var glossaryHtml = '';
    if (o.studioKey && o.homeLang && o.stationBilingual) {
      var sb = o.stationBilingual;
      if (typeof sb.buildMathGlossaryHtml === 'function') {
        glossaryHtml = String(sb.buildMathGlossaryHtml(o.studioKey, o.homeLang, { max: 6 }) || '');
      } else if (typeof sb.getMathTerms === 'function') {
        var gTerms = sb.getMathTerms(o.studioKey, o.homeLang) || [];
        if (gTerms.length) {
          glossaryHtml = '<div class="lang-box"' + (gTerms[0].rtl ? ' dir="rtl"' : '') + ' lang="' + escHtml(o.homeLang) + '"><strong>Key math words:</strong> ' +
            gTerms.slice(0, 6).map(function (t) { return '<bdi dir="ltr">' + escHtml(t.term) + '</bdi> = ' + escHtml(t.translation); }).join(' · ') + '</div>';
        }
      }
    }

    var listHtml = items.length
      ? ('<ul>' + items.map(function (it) {
          return '<li><strong>' + formatFamilyItemHtml(it.primary, mr, langCode || 'en', o.stationBilingual, usedMath) + '</strong>' +
            (it.secondary ? (' — <span class="sec">' + formatFamilyItemHtml(it.secondary, mr, langCode || 'en', o.stationBilingual, usedMath) + '</span>') : '') + '</li>';
        }).join('') + '</ul>')
      : ('<p class="sec">' + escHtml(isLocalNonEn ? i18n.empty : FAMILY_NOTE_I18N.en.empty) + '</p>');

    var slipHeadingHtml = isLocalNonEn
      ? ('<span lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '') + '>' + escHtml(i18n.heading) + '</span> · What We Practiced Today: <bdi dir="ltr">' + escHtml(title) + '</bdi>')
      : ('What We Practiced Today: ' + formatFamilyItemHtml(title, mr, 'en', o.stationBilingual, usedMath));
    var tipHeadHtml = isLocalNonEn
      ? ('<span lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '') + '>' + escHtml(i18n.tipHeading) + '</span> (2-Minute Home Activity):')
      : '2-Minute Home Activity:';
    var tipBodyHtml = isLocalNonEn && o.homeTip
      ? (escHtml(tip) + '<br><span class="sec" lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '') + '>' + escHtml(skillTip || i18n.defaultTip) + '</span>')
      : (isLocalNonEn && skillTip && skillTip !== skillTipEn
        ? ('<span lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '') + '>' + escHtml(skillTip) + '</span><br><span class="sec" lang="en" dir="ltr">' + escHtml(skillTipEn) + '</span>')
        : ('<span' + (isLocalNonEn ? (' lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '')) : '') + '>' + escHtml(tip) + '</span>'));

    function slipHtml() {
      return '<article class="slip">' +
        '<div class="slip-head">' +
          '<div><h1>' + slipHeadingHtml + '</h1>' +
          '<p class="meta">' + escHtml(studio) + ' &nbsp;|&nbsp; ' + escHtml(isLocalNonEn ? (i18n.date + ' / Date') : 'Date') + ': <bdi dir="ltr">' + escHtml(date) + '</bdi></p></div>' +
          '<div class="who">' + escHtml(isLocalNonEn ? (i18n.nameCode + ' / Code') : 'Name / Code') + ': ___________________</div>' +
        '</div>' +
        bannerHtml +
        glossaryHtml +
        listHtml +
        '<div class="tip"' + (isRtl && !o.homeTip ? ' dir="rtl"' : '') + '><strong>' + tipHeadHtml + '</strong> ' + tipBodyHtml + '</div>' +
        '<p class="foot">AlloFlow Packets · Printable Family Practice Slip · Zero scripts · Zero accounts · Zero AI.</p>' +
      '</article>';
    }

    var mathCss = (usedMath.on && mr && typeof mr.MATH_RENDER_CSS === 'string') ? ('\n' + mr.MATH_RENDER_CSS) : '';
    var cvdCss = cvdOn
      ? ':root{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-green:#009E73;--cvd-vermillion:#D55E00}' +
        '.slip{border-color:var(--cvd-blue)}h1{color:var(--cvd-blue)}' +
        '.lang-box{border-color:var(--cvd-green);border-inline-start:4px solid var(--cvd-green);background:#ebf7f2}' +
        '.tip{border-inline-start:4px dashed var(--cvd-vermillion);background:#fff5eb}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Family Practice Note — ' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:16px auto;max-width:760px;line-height:1.4}' +
      '.slip{border:2px solid #124e45;border-radius:12px;padding:14px 16px;page-break-inside:avoid}' +
      '.cut{border:0;border-top:2px dashed #666;margin:18px 0;text-align:center}.cut-lbl{font-size:.78rem;color:#444;margin:-10px 0 8px;text-align:center}' +
      '.slip-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:8px}' +
      'h1{font-size:1.1rem;margin:0 0 2px;color:#124e45}.meta{font-size:.84rem;color:#333;margin:0}.who{font-size:.88rem;font-weight:700;white-space:nowrap}' +
      '.lang-box{border:1px solid #124e45;border-radius:8px;padding:7px 10px;background:#eef6f3;margin:6px 0 8px;font-size:.92rem}.lang-box[dir=rtl]{text-align:right}' +
      'ul{margin:6px 0 10px;padding-left:1.25rem}li{margin:3px 0;font-size:.94rem}.sec{color:#333}' +
      '.tip{border-inline-start:4px solid #124e45;background:#f8fafc;padding:7px 10px;border-radius:6px;font-size:.9rem;margin-bottom:6px}' +
      '.foot{font-size:.76rem;color:#444;margin:4px 0 0}bdi{unicode-bidi:isolate}' +
      cvdCss +
      ':focus-visible{outline:3px solid ' + (cvdOn ? '#0072B2' : '#124e45') + ';outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;transition-duration:0.001ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.slip,.lang-box,.tip{background:Canvas;color:CanvasText;border-color:CanvasText}h1,.meta,.sec,.foot,.cut-lbl{color:CanvasText}.cut{border-top-color:CanvasText}}' +
      '@media print{body{margin:8px;color:#000;background:#fff}h1,.meta,.sec,.foot,.cut-lbl{color:#000}.slip,.lang-box,.tip{background:#fff;border-color:#000}}' + mathCss + '</style>\n' +
      '</head>\n<body>\n<main>\n' +
      slipHtml() + '\n' +
      '<hr class="cut"><p class="cut-lbl">&#9986; ' + escHtml(isLocalNonEn ? (i18n.cutLabel + ' · Cut along dashed line (2 slips per page)') : 'Cut along dashed line (2 slips per page)') + '</p>\n' +
      slipHtml() + '\n' +
      '</main>\n</body>\n</html>\n';
  }

  function buildBatchFamilyNotesHtml(slips, opts) {
    var o = opts || {};
    var cvdOn = !!o.cvdPalette;
    var list = (Array.isArray(slips) ? slips : []).slice(0, 12);
    var docTitle = cleanStr(o.documentTitle || 'Weekly Family Practice Notes', 120);
    var sharedLang = o.homeLang || '';
    var sharedBilingual = o.stationBilingual || null;
    var sharedDate = cleanStr(o.date || todayIso(o.now), 24);
    var mr = resolveMathRender(o.mathRender);
    var usedMath = { on: false };

    function renderOneSlip(spec) {
      var s = spec || {};
      var title = cleanStr(s.title || 'Classroom Practice', 110);
      var studio = cleanStr(s.studioLabel || 'AlloFlow Packets', 80);
      var date = cleanStr(s.date || sharedDate, 24);
      var langRaw = s.homeLang || sharedLang;
      var langCode = cleanStr(langRaw, 16).toLowerCase().split(/[-_]/)[0] || '';
      var i18n = getFamilyI18n(langCode);
      var isLocalNonEn = !!langCode && langCode !== 'en' && Object.prototype.hasOwnProperty.call(FAMILY_NOTE_I18N, langCode);
      var isRtl = /^(?:ar|fa|ps|ur)$/.test(langCode);
      var tip = cleanStr(s.homeTip || (isLocalNonEn ? i18n.defaultTip : 'Ask your child to teach you one idea or word above in their own words — explaining out loud builds lasting memory!'), 280);
      var rawItems = Array.isArray(s.items) ? s.items : [];
      var items = rawItems.slice(0, 10).map(function (it) {
        if (typeof it === 'string') return { primary: cleanStr(it, 140), secondary: '' };
        return {
          primary: cleanStr(it && it.primary, 140),
          secondary: cleanStr(it && it.secondary, 180)
        };
      }).filter(function (it) { return !!it.primary; });

      var sb = s.stationBilingual || sharedBilingual;
      var banner = resolveHomeBanner(langRaw, sb);
      if (banner && banner.rtl) isRtl = true;
      var bannerHtml = banner
        ? ('<div class="lang-box"' + (banner.rtl ? ' dir="rtl"' : '') + ' lang="' + escHtml(banner.code) + '">' +
          '<strong>' + escHtml(banner.heading || banner.name) + ' (' + escHtml(banner.name) + '):</strong> ' + escHtml(banner.line || title) +
          (banner.badge ? ('<br><span class="sec">' + escHtml(banner.badge) + '</span>') : '') + '</div>')
        : '';
      var glossaryHtml = '';
      if (s.studioKey && langRaw && sb && typeof sb.buildMathGlossaryHtml === 'function') {
        glossaryHtml = String(sb.buildMathGlossaryHtml(s.studioKey, langRaw, { max: 6 }) || '');
      }

      var listHtml = items.length
        ? ('<ul>' + items.map(function (it) {
            return '<li><strong>' + formatFamilyItemHtml(it.primary, mr, langCode || 'en', sb, usedMath) + '</strong>' +
              (it.secondary ? (' — <span class="sec">' + formatFamilyItemHtml(it.secondary, mr, langCode || 'en', sb, usedMath) + '</span>') : '') + '</li>';
          }).join('') + '</ul>')
        : ('<p class="sec">' + escHtml(isLocalNonEn ? i18n.empty : 'Ask your child to share what they practiced this week!') + '</p>');

      var slipHeadingHtml = isLocalNonEn
        ? ('<span lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '') + '>' + escHtml(i18n.heading) + '</span> · What We Practiced: <bdi dir="ltr">' + escHtml(title) + '</bdi>')
        : ('What We Practiced: ' + formatFamilyItemHtml(title, mr, 'en', sb, usedMath));
      var tipHeadHtml = isLocalNonEn
        ? ('<span lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '') + '>' + escHtml(i18n.tipHeading) + '</span> (2-Minute Home Activity):')
        : '2-Minute Home Activity:';
      var tipBodyHtml = isLocalNonEn && s.homeTip
        ? (escHtml(tip) + '<br><span class="sec" lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '') + '>' + escHtml(i18n.defaultTip) + '</span>')
        : ('<span' + (isLocalNonEn ? (' lang="' + escHtml(langCode) + '"' + (isRtl ? ' dir="rtl"' : '')) : '') + '>' + escHtml(tip) + '</span>');

      return '<article class="slip">' +
        '<div class="slip-head">' +
          '<div><h1>' + slipHeadingHtml + '</h1>' +
          '<p class="meta">' + escHtml(studio) + ' &nbsp;|&nbsp; ' + escHtml(isLocalNonEn ? (i18n.date + ' / Date') : 'Date') + ': <bdi dir="ltr">' + escHtml(date) + '</bdi></p></div>' +
          '<div class="who">' + escHtml(isLocalNonEn ? (i18n.nameCode + ' / Code') : 'Name / Code') + ': ___________________</div>' +
        '</div>' +
        bannerHtml +
        glossaryHtml +
        listHtml +
        '<div class="tip"' + (isRtl && !s.homeTip ? ' dir="rtl"' : '') + '><strong>' + tipHeadHtml + '</strong> ' + tipBodyHtml + '</div>' +
        '<p class="foot">AlloFlow Packets · Printable Family Practice Slip · Zero scripts · Zero accounts · Zero AI.</p>' +
      '</article>';
    }

    var sharedLangCode = cleanStr(sharedLang, 16).toLowerCase().split(/[-_]/)[0] || '';
    var sharedI18n = getFamilyI18n(sharedLangCode);
    var sharedCut = (sharedLangCode && sharedLangCode !== 'en' && Object.prototype.hasOwnProperty.call(FAMILY_NOTE_I18N, sharedLangCode))
      ? (sharedI18n.cutLabel + ' · Cut along dashed line (2 slips per page)')
      : 'Cut along dashed line (2 slips per page)';

    var pagesHtml = [];
    for (var i = 0; i < list.length; i += 2) {
      var first = renderOneSlip(list[i]);
      var second = list[i + 1] ? renderOneSlip(list[i + 1]) : '';
      var block = '<section class="sheet">' + first +
        (second ? ('\n<hr class="cut"><p class="cut-lbl">&#9986; ' + escHtml(sharedCut) + '</p>\n' + second) : '') +
        '</section>';
      pagesHtml.push(block);
    }

    var mathCss = (usedMath.on && mr && typeof mr.MATH_RENDER_CSS === 'string') ? ('\n' + mr.MATH_RENDER_CSS) : '';
    var cvdCss = cvdOn
      ? ':root{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-green:#009E73;--cvd-vermillion:#D55E00}' +
        '.slip{border-color:var(--cvd-blue)}h1{color:var(--cvd-blue)}' +
        '.lang-box{border-color:var(--cvd-green);border-inline-start:4px solid var(--cvd-green);background:#ebf7f2}' +
        '.tip{border-inline-start:4px dashed var(--cvd-vermillion);background:#fff5eb}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(docTitle) + '</title>\n' +
      '<style>:root{color-scheme:light}@page{size:letter;margin:10mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:14px auto;max-width:760px;line-height:1.4}' +
      '.sheet{page-break-after:always}.sheet:last-child{page-break-after:auto}' +
      '.slip{border:2px solid #124e45;border-radius:12px;padding:14px 16px;page-break-inside:avoid}' +
      '.cut{border:0;border-top:2px dashed #666;margin:16px 0;text-align:center}.cut-lbl{font-size:.78rem;color:#444;margin:-10px 0 8px;text-align:center}' +
      '.slip-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:8px}' +
      'h1{font-size:1.08rem;margin:0 0 2px;color:#124e45}.meta{font-size:.84rem;color:#333;margin:0}.who{font-size:.88rem;font-weight:700;white-space:nowrap}' +
      '.lang-box{border:1px solid #124e45;border-radius:8px;padding:7px 10px;background:#eef6f3;margin:6px 0 8px;font-size:.92rem}.lang-box[dir=rtl]{text-align:right}' +
      'ul{margin:6px 0 10px;padding-left:1.25rem}li{margin:3px 0;font-size:.92rem}.sec{color:#333}' +
      '.tip{border-inline-start:4px solid #124e45;background:#f8fafc;padding:7px 10px;border-radius:6px;font-size:.88rem;margin-bottom:6px}' +
      '.foot{font-size:.75rem;color:#444;margin:4px 0 0}bdi{unicode-bidi:isolate}' +
      cvdCss +
      ':focus-visible{outline:3px solid ' + (cvdOn ? '#0072B2' : '#124e45') + ';outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;transition-duration:0.001ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.slip,.lang-box,.tip{background:Canvas;color:CanvasText;border-color:CanvasText}h1,.meta,.sec,.foot,.cut-lbl{color:CanvasText}.cut{border-top-color:CanvasText}}' +
      '@media print{body{margin:0;color:#000;background:#fff}h1,.meta,.sec,.foot,.cut-lbl{color:#000}.slip,.lang-box,.tip{background:#fff;border-color:#000}}' + mathCss + '</style>\n' +
      '</head>\n<body>\n<main>\n' +
      (pagesHtml.length ? pagesHtml.join('\n') : '<p>No groups scheduled.</p>') + '\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadFamilyNote(doc, win, fileName, opts) {
    var effectiveOpts = opts && typeof opts === 'object' ? Object.assign({}, opts) : {};
    if (typeof effectiveOpts.cvdPalette !== 'boolean') {
      effectiveOpts.cvdPalette = isCvdPaletteActive(doc);
    }
    var html = buildFamilyPracticeNoteHtml(effectiveOpts);
    var url = win && win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob([html], { type: 'text/html;charset=utf-8' })) : '';
    if (!url || !doc || !doc.body) {
      announceFamilyNote(doc, 'Could not export printable family practice note in this browser.');
      return { ok: false, html: html };
    }
    var dlName = fileName || ('Packets-family-note-' + todayIso() + '.html');
    var a = doc.createElement('a');
    a.href = url;
    a.download = dlName;
    a.hidden = true;
    var okD = false;
    try {
      doc.body.appendChild(a);
      a.click();
      okD = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
    }
    if (okD) announceFamilyNote(doc, 'Downloaded printable family practice note (' + dlName + ').');
    return { ok: true, html: html };
  }

  function extractCodeNamesFromRosterText(rawText) {
    var src = String(rawText == null ? '' : rawText).trim();
    if (!src) return { ok: false, error: 'That roster file is empty.' };
    var out = [];
    var cleanRosterCode = function (v) {
      var t = String(v == null ? '' : v);
      try { t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), ''); } catch (_) { t = t.replace(/[^\w .-]+/g, ''); }
      return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
    };
    var seen = Object.create(null);
    var pushCode = function (v) {
      var c = cleanRosterCode(v);
      if (!c || /^smallgroup$/i.test(c)) return;
      var k = c.toLowerCase();
      if (!seen[k] && out.length < 60) {
        seen[k] = true;
        out.push(c);
      }
    };
    if (src.charAt(0) === '{' || src.charAt(0) === '[') {
      var parsed = null;
      try {
        parsed = JSON.parse(src, function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) {
        parsed = null;
      }
      if (parsed && typeof parsed === 'object') {
        if ((parsed.kind && /vault|locked/i.test(String(parsed.kind))) || (parsed.ct && parsed.salt)) {
          return { ok: false, error: 'That class file is passphrase-locked. Unlock it in Make for my class first or pick a plain .txt / unlocked .json roster.' };
        }
        var harvest = function (arr) {
          (Array.isArray(arr) ? arr : []).forEach(function (item) {
            if (typeof item === 'string') pushCode(item);
            else if (item && typeof item === 'object') {
              pushCode(item.codeName || item.codename || item.code || item.label || item.name);
            }
          });
        };
        if (Array.isArray(parsed)) harvest(parsed);
        else {
          harvest(parsed.learners);
          harvest(parsed.students);
          harvest(parsed.codes);
          harvest(parsed.roster);
          if (Array.isArray(parsed.groups)) {
            parsed.groups.forEach(function (g) { if (g && g.learners) harvest(g.learners); });
          }
          if (parsed.codenames && typeof parsed.codenames === 'object' && !Array.isArray(parsed.codenames)) {
            Object.keys(parsed.codenames).forEach(function (k) { pushCode(parsed.codenames[k]); });
          }
        }
        return out.length
          ? { ok: true, codes: out }
          : { ok: false, error: 'No student code names were found in that JSON file.' };
      }
    }
    src.split(/[\r\n,;]+/).forEach(pushCode);
    return out.length
      ? { ok: true, codes: out }
      : { ok: false, error: 'No student code names were found in that file.' };
  }

  function mountRosterPickers(doc) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var nodes = doc.querySelectorAll('[data-roster-picker="1"]');
    var mounted = 0;
    for (var i = 0; i < nodes.length; i++) {
      (function (wrap) {
        if (wrap.getAttribute('data-roster-mounted') === '1') return;
        var targetId = wrap.getAttribute('data-roster-target') || '';
        var statusId = wrap.getAttribute('data-roster-status') || '';
        var inputEl = targetId ? doc.getElementById(targetId) : null;
        var loadBtn = wrap.querySelector('[data-roster-load]');
        var fileEl = wrap.querySelector('[data-roster-file]');
        var chipsEl = wrap.querySelector('[data-roster-chips]');
        if (!inputEl || !loadBtn || !fileEl || !chipsEl) return;
        wrap.setAttribute('data-roster-mounted', '1');
        mounted += 1;
        var rosterCodes = [];
        var currentSelected = function () {
          return String(inputEl.value || '').split(/[\r\n,;]+/).map(function (s) {
            var t = String(s == null ? '' : s);
            try { t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), ''); } catch (_) { t = t.replace(/[^\w .-]+/g, ''); }
            return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
          }).filter(function (c) { return c && !/^smallgroup$/i.test(c); }).slice(0, 6);
        };
        var renderChips = function () {
          chipsEl.replaceChildren();
          if (!rosterCodes.length) { chipsEl.hidden = true; return; }
          var sel = currentSelected();
          var selLow = sel.map(function (c) { return c.toLowerCase(); });
          rosterCodes.forEach(function (code) {
            var active = selLow.indexOf(code.toLowerCase()) >= 0;
            var btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-small';
            btn.setAttribute('data-roster-chip', code);
            btn.setAttribute('aria-pressed', String(active));
            btn.textContent = (active ? '\u2713 ' : '+ ') + code;
            btn.addEventListener('click', function () {
              var cur = currentSelected();
              var idx = -1;
              for (var k = 0; k < cur.length; k++) {
                if (cur[k].toLowerCase() === code.toLowerCase()) { idx = k; break; }
              }
              var hitCap = false;
              if (idx >= 0) cur.splice(idx, 1);
              else if (cur.length < 6) cur.push(code);
              else hitCap = true;
              inputEl.value = cur.join(', ');
              renderChips();
              var st = statusId ? doc.getElementById(statusId) : null;
              if (st) {
                if (hitCap) st.textContent = 'Small groups hold up to 6 code names. Deselect one to add ' + code + '.';
                else st.textContent = cur.length ? ('Selected small group (' + cur.length + '/6): ' + cur.join(', ')) : 'Cleared small-group selection.';
              }
            });
            chipsEl.appendChild(btn);
          });
          chipsEl.hidden = false;
        };
        inputEl.addEventListener('input', function () {
          if (rosterCodes.length) renderChips();
        });
        loadBtn.addEventListener('click', function () { fileEl.click(); });
        fileEl.addEventListener('change', function () {
          var f = fileEl.files && fileEl.files[0];
          fileEl.value = '';
          if (!f) return;
          if (typeof f.size === 'number' && f.size > 2 * 1024 * 1024) {
            var bigSt = statusId ? doc.getElementById(statusId) : null;
            if (bigSt) bigSt.textContent = 'That roster file is over 2 MB. Export a smaller roster list.';
            return;
          }
          var reader = new (doc.defaultView && doc.defaultView.FileReader ? doc.defaultView.FileReader : FileReader)();
          reader.onload = function () {
            var res = extractCodeNamesFromRosterText(String(reader.result || ''));
            var st = statusId ? doc.getElementById(statusId) : null;
            if (!res.ok) {
              if (st) st.textContent = res.error;
              return;
            }
            rosterCodes = res.codes;
            renderChips();
            if (st) st.textContent = 'Loaded ' + rosterCodes.length + ' code names (zero storage). Tap up to 6 chips to build today’s group.';
          };
          reader.onerror = function () {
            var st = statusId ? doc.getElementById(statusId) : null;
            if (st) st.textContent = 'Could not read that roster file. Try saving it as UTF-8 CSV or TXT.';
          };
          reader.readAsText(f);
        });
      })(nodes[i]);
    }
    return mounted;
  }

  function formatPaceClock(totalSeconds) {
    var sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? ('0' + s) : String(s));
  }

  function mountPaceTimers(doc, win) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var nodes = doc.querySelectorAll('[data-pace-timer="1"]');
    var mounted = 0;
    for (var i = 0; i < nodes.length; i++) {
      (function (host) {
        if (host.getAttribute('data-pace-mounted') === '1') return;
        host.setAttribute('data-pace-mounted', '1');
        mounted += 1;
        var liveId = host.getAttribute('data-pace-live') || '';
        var keyCode = String(host.getAttribute('data-pace-key') || 'p').toLowerCase().slice(0, 1) || 'p';
        var keyUpper = keyCode.toUpperCase();
        var defMin = Math.max(1, Math.min(30, Math.round(Number(host.getAttribute('data-pace-default')) || 5)));
        var presetMins = [3, 5, 10];
        if (presetMins.indexOf(defMin) < 0) presetMins.push(defMin);
        presetMins.sort(function (a, b) { return a - b; });

        var sel = doc.createElement('select');
        sel.className = 'btn btn-small';
        sel.setAttribute('data-pace-minutes', '1');
        sel.setAttribute('aria-label', 'Small-group pacing timer length');
        presetMins.forEach(function (m) {
          var opt = doc.createElement('option');
          opt.value = String(m);
          opt.textContent = m + 'm';
          if (m === defMin) opt.selected = true;
          sel.appendChild(opt);
        });

        var toggleBtn = doc.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn btn-small';
        toggleBtn.setAttribute('data-pace-toggle', '1');
        toggleBtn.setAttribute('aria-pressed', 'false');

        var resetBtn = doc.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn btn-small';
        resetBtn.setAttribute('data-pace-reset', '1');
        resetBtn.setAttribute('aria-label', 'Reset pacing timer');
        resetBtn.textContent = 'Reset';

        var liveStatus = doc.createElement('span');
        liveStatus.className = 'sr-only';
        liveStatus.setAttribute('data-pace-announce', '1');
        liveStatus.setAttribute('role', 'status');
        liveStatus.setAttribute('aria-live', 'polite');

        host.replaceChildren(sel, toggleBtn, resetBtn, liveStatus);

        var remaining = defMin * 60;
        var running = false;
        var timerId = null;

        function clearTick() {
          if (timerId !== null && w && typeof w.clearInterval === 'function') {
            w.clearInterval(timerId);
          }
          timerId = null;
          running = false;
        }

        function renderClock() {
          var clk = formatPaceClock(remaining);
          toggleBtn.setAttribute('aria-pressed', String(running));
          if (remaining <= 0) {
            toggleBtn.setAttribute('data-pace-done', '1');
            toggleBtn.textContent = 'Wrap up 0:00 (' + keyUpper + ')';
          } else {
            toggleBtn.removeAttribute('data-pace-done');
            toggleBtn.textContent = (running ? 'Pause ' : 'Pace ') + clk + ' (' + keyUpper + ')';
          }
        }

        function resetClock(announce) {
          clearTick();
          var mins = Math.max(1, Math.min(30, Math.round(Number(sel.value) || defMin)));
          remaining = mins * 60;
          renderClock();
          if (announce) liveStatus.textContent = 'Pacing timer reset to ' + formatPaceClock(remaining) + '.';
        }

        function toggleClock() {
          if (running) {
            clearTick();
            renderClock();
            liveStatus.textContent = 'Pacing timer paused at ' + formatPaceClock(remaining) + '.';
            return;
          }
          if (remaining <= 0) {
            var mins = Math.max(1, Math.min(30, Math.round(Number(sel.value) || defMin)));
            remaining = mins * 60;
          }
          running = true;
          renderClock();
          liveStatus.textContent = 'Pacing timer started (' + formatPaceClock(remaining) + ').';
          if (w && typeof w.setInterval === 'function') {
            timerId = w.setInterval(function () {
              remaining = Math.max(0, remaining - 1);
              if (remaining <= 0) {
                clearTick();
                renderClock();
                liveStatus.textContent = 'Small-group pacing timer finished. Wrap up on a confident finish.';
              } else {
                renderClock();
              }
            }, 1000);
          }
        }

        sel.addEventListener('change', function () { resetClock(true); });
        toggleBtn.addEventListener('click', toggleClock);
        resetBtn.addEventListener('click', function () { resetClock(true); });

        doc.addEventListener('keydown', function (ev) {
          if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          if (isSingleKeyOff(doc)) return;
          if (String(ev.key || '').toLowerCase() !== keyCode) return;
          var t = ev.target;
          var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
          if (liveId) {
            var liveSec = doc.getElementById(liveId);
            if (!liveSec || liveSec.hidden) return;
          }
          ev.preventDefault();
          toggleClock();
        });

        if (w && typeof w.addEventListener === 'function') {
          w.addEventListener('pagehide', clearTick);
          w.addEventListener('beforeunload', clearTick);
        }

        renderClock();
      })(nodes[i]);
    }
    return mounted;
  }

  function buildStudioSessionSummaryText(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var studio = cleanStr(o.studioTitle || 'AlloFlow Live Teach Studio', 100);
    var date = cleanStr(o.date || todayIso(o.now), 24);
    var rawLearners = Array.isArray(o.learners) ? o.learners.join(', ') : String(o.learners || '');
    var learners = cleanStr(rawLearners, 160) || 'SmallGroup';
    var lead = cleanStr(o.leadText || '', 320);
    var statsArr = Array.isArray(o.statsLines)
      ? o.statsLines.map(function (s) { return cleanStr(s, 80); }).filter(Boolean)
      : [];
    var missed = cleanStr(o.missedText || '', 260);
    var lines = [
      'AlloFlow Packets — Live Teach Session Note (code names only)',
      'Studio: ' + studio + ' | Date: ' + date,
      'Students (code names): ' + learners,
    ];
    if (lead) lines.push('Summary: ' + lead);
    if (statsArr.length) lines.push('Metrics: ' + statsArr.join(' · '));
    if (missed) lines.push('Firm up next: ' + missed);
    lines.push('Note: Classroom practice record only; no real student names or test grades.');
    return lines.join('\n');
  }

  function buildStudioSessionSummaryHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var cvdOn = !!o.cvdPalette;
    var studio = cleanStr(o.studioTitle || 'AlloFlow Live Teach Studio', 100);
    var date = cleanStr(o.date || todayIso(o.now), 24);
    var rawLearners = Array.isArray(o.learners) ? o.learners.join(', ') : String(o.learners || '');
    var learners = cleanStr(rawLearners, 160) || 'SmallGroup';
    var lead = cleanStr(o.leadText || '', 320);
    var statsArr = Array.isArray(o.statsLines)
      ? o.statsLines.map(function (s) { return cleanStr(s, 80); }).filter(Boolean)
      : [];
    var missed = cleanStr(o.missedText || '', 320);
    var bRows = Array.isArray(o.breakdownRows) ? o.breakdownRows : [];

    var statsHtml = statsArr.length
      ? ('<div class="pills">' + statsArr.map(function (s) {
          return '<span class="pill">' + escHtml(s) + '</span>';
        }).join('') + '</div>')
      : '';
    var missedHtml = missed
      ? ('<section class="box warn" data-summary-missed-box="1"><h2>Items to Firm Up Next</h2><p>' + escHtml(missed) + '</p></section>')
      : '<section class="box solid"><h2>Mastery Snapshot</h2><p>All practiced items were answered cleanly on the first try — ready for spaced review or the next skill set.</p></section>';
    var breakdownHtml = bRows.length
      ? ('<section class="sec"><h2>Per-Student Small-Group Breakdown (Code Names Only)</h2>'
        + '<table data-summary-breakdown-table="1" aria-label="Student first-try and firm-up breakdown"><thead><tr><th scope="col">Student (code)</th><th scope="col">First-try</th><th scope="col">Items to firm up</th></tr></thead><tbody>'
        + bRows.map(function (r) {
            return '<tr><td><strong>' + escHtml(cleanStr(r.codeName, 60)) + '</strong></td>'
              + '<td>' + escHtml(cleanStr(r.scoreText, 80)) + '</td>'
              + '<td>' + escHtml(cleanStr(r.missedText, 180)) + '</td></tr>';
          }).join('')
        + '</tbody></table></section>')
      : '';

    var cvdCss = cvdOn
      ? ':root{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-green:#009E73;--cvd-vermillion:#D55E00}'
        + 'h1{color:var(--cvd-blue)}.pill{border-color:var(--cvd-blue);background:#e6f2fa}'
        + '.warn{background:#fff5eb;border-color:var(--cvd-vermillion);border-style:dashed}'
        + '.solid{background:#ebf7f2;border-color:var(--cvd-green)}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Session Summary — ' + escHtml(studio) + '</title>\n'
      + '<style>:root{color-scheme:light}@page{size:letter;margin:12mm}*{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:0;padding:12mm;line-height:1.45;background:#fff}'
      + 'h1{font-size:1.3rem;margin:0 0 4px;color:#124e45}h2{font-size:1.02rem;margin:0 0 6px}.meta{font-size:.9rem;color:#333;margin:0 0 10px}'
      + '.lead{font-size:1rem;margin:0 0 10px}.pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}'
      + '.pill{border:1.5px solid #124e45;border-radius:8px;padding:5px 10px;background:#eef6f3;font-weight:700;font-size:.9rem}'
      + '.box{border:1.5px solid #222;border-radius:8px;padding:10px 12px;margin:10px 0;break-inside:avoid}'
      + '.warn{background:#fff8eb;border-color:#9a3412}.solid{background:#f3f9f6}.signoff{background:#f8fafc}'
      + 'table{width:100%;border-collapse:collapse;margin:6px 0 10px}th,td{border:1px solid #333;padding:6px 8px;text-align:left}th{background:#f1f5f9}'
      + '.sq{font-weight:700;margin-right:4px}.foot{font-size:.8rem;color:#444;margin-top:10px}'
      + cvdCss
      + ':focus-visible{outline:3px solid ' + (cvdOn ? '#0072B2' : '#124e45') + ';outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;transition-duration:0.001ms!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.pill,.box,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}h1,.meta,.foot{color:CanvasText}}'
      + '@media print{body{padding:0;color:#000;background:#fff}h1,.meta,.foot{color:#000}.pill,.box,th{background:#fff;border-color:#000}th,td{border-color:#000}}</style>\n'
      + '</head>\n<body>\n<main data-studio-session-summary="1">\n'
      + '<h1>Live Direct Instruction Session Summary</h1>\n'
      + '<p class="meta"><strong>Studio:</strong> ' + escHtml(studio) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(date) + ' &nbsp;|&nbsp; <strong>Students (codes):</strong> ' + escHtml(learners) + '</p>\n'
      + (lead ? ('<p class="lead">' + escHtml(lead) + '</p>\n') : '')
      + statsHtml + '\n' + breakdownHtml + '\n' + missedHtml + '\n'
      + '<section class="box signoff"><h2>Next-Step Plan &amp; Interventionist Log</h2>'
      + '<p><span class="sq">&#9744;</span> 1-min firm-up tomorrow &nbsp; <span class="sq">&#9744;</span> Offline exit ticket &nbsp; <span class="sq">&#9744;</span> Family practice note sent &nbsp; <span class="sq">&#9744;</span> Ready for next set</p>'
      + '<p><strong>Adult initials:</strong> __________ &nbsp;&nbsp; <strong>Notes:</strong> ____________________________________________________</p></section>\n'
      + '<p class="foot">AlloFlow Packets · Printable Intervention Session Summary · Zero scripts · Zero accounts · Code names only.</p>\n'
      + '</main>\n</body>\n</html>\n';
  }

  function mountSessionSummaryButtons(doc, win) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var btns = doc.querySelectorAll('[data-copy-summary="1"]');
    var mounted = 0;
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        if (btn.getAttribute('data-copy-summary-mounted') === '1') return;
        btn.setAttribute('data-copy-summary-mounted', '1');
        mounted += 1;

        function collectSummaryPayload() {
          var studio = btn.getAttribute('data-summary-studio') || 'Live Teach Studio';
          var learnersId = btn.getAttribute('data-summary-learners') || '';
          var leadId = btn.getAttribute('data-summary-lead') || '';
          var statsId = btn.getAttribute('data-summary-stats') || '';
          var missedId = btn.getAttribute('data-summary-missed') || '';
          var statusId = btn.getAttribute('data-summary-status') || '';

          var learnersEl = learnersId ? doc.getElementById(learnersId) : null;
          var learnersVal = learnersEl ? (learnersEl.value || learnersEl.textContent || '') : '';
          var leadEl = leadId ? doc.getElementById(leadId) : null;
          var leadText = leadEl ? (leadEl.textContent || '') : '';

          var statsLines = [];
          var statsEl = statsId ? doc.getElementById(statsId) : null;
          if (statsEl && statsEl.children) {
            for (var k = 0; k < statsEl.children.length; k++) {
              var ch = statsEl.children[k];
              var txt = cleanStr(ch && ch.textContent, 80);
              if (txt) statsLines.push(txt);
            }
          }

          var missedText = '';
          var missedEl = missedId ? doc.getElementById(missedId) : null;
          if (missedEl) {
            var hiddenParent = missedEl.hidden || (missedEl.closest && missedEl.closest('[hidden]'));
            if (!hiddenParent) missedText = cleanStr(missedEl.textContent, 260);
          }

          var breakdownRows = [];
          var doneSec = btn.closest ? btn.closest('section') : null;
          var bdHost = doneSec ? doneSec.querySelector('[data-small-group-breakdown="1"]') : null;
          if (bdHost && !bdHost.hidden) {
            var trs = bdHost.querySelectorAll('tbody tr');
            for (var r = 0; r < trs.length; r++) {
              var tds = trs[r].querySelectorAll('td');
              if (tds.length >= 3) {
                breakdownRows.push({
                  codeName: cleanStr(tds[0].textContent, 60),
                  scoreText: cleanStr(tds[1].textContent, 80),
                  missedText: cleanStr(tds[2].textContent, 180)
                });
              }
            }
          }

          return {
            studioTitle: studio,
            learners: learnersVal,
            leadText: leadText,
            statsLines: statsLines,
            missedText: missedText,
            breakdownRows: breakdownRows,
            statusEl: statusId ? doc.getElementById(statusId) : null
          };
        }

        btn.addEventListener('click', function () {
          var payload = collectSummaryPayload();
          var summaryText = buildStudioSessionSummaryText(payload);
          var statusEl = payload.statusEl;
          var fallbackDownload = function () {
            if (w && w.URL && typeof w.URL.createObjectURL === 'function' && doc.body) {
              var url = w.URL.createObjectURL(new w.Blob([summaryText + '\n'], { type: 'text/plain;charset=utf-8' }));
              var a = doc.createElement('a');
              a.href = url;
              a.download = 'Packets-session-note-' + todayIso() + '.txt';
              a.hidden = true;
              var okD = false;
              try {
                doc.body.appendChild(a);
                a.click();
                okD = true;
              } finally {
                if (a.parentNode) a.parentNode.removeChild(a);
                setTimeout(function () { try { w.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
              }
              if (okD && statusEl) statusEl.textContent = 'Downloaded session summary (.txt, code names only).';
              return;
            }
            if (statusEl) statusEl.textContent = 'Session summary ready (code names only).';
          };

          copyTextOffline(doc, w, summaryText, function () {
            if (statusEl) statusEl.textContent = 'Copied session summary (code names only).';
          }, fallbackDownload);
        });

        // Auto-inject sibling 1-page printable summary (.html) button (14/14 parity across all studios!)
        if (btn.parentNode && !btn.parentNode.querySelector('[data-print-summary="1"]')) {
          var printBtn = doc.createElement('button');
          printBtn.type = 'button';
          printBtn.className = 'btn';
          printBtn.setAttribute('data-print-summary', '1');
          printBtn.textContent = 'Print 1-page summary (.html)';
          printBtn.addEventListener('click', function () {
            var payload = collectSummaryPayload();
            payload.cvdPalette = isCvdPaletteActive(doc);
            var html = buildStudioSessionSummaryHtml(payload);
            var statusEl = payload.statusEl;
            if (w && w.URL && typeof w.URL.createObjectURL === 'function' && doc.body) {
              var url = w.URL.createObjectURL(new w.Blob([html], { type: 'text/html;charset=utf-8' }));
              var a = doc.createElement('a');
              a.href = url;
              a.download = 'Packets-session-summary-' + todayIso() + '.html';
              a.hidden = true;
              var okD = false;
              try {
                doc.body.appendChild(a);
                a.click();
                okD = true;
              } finally {
                if (a.parentNode) a.parentNode.removeChild(a);
                setTimeout(function () { try { w.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
              }
              if (okD) {
                var msg = 'Downloaded 1-page printable session summary (.html, code names only).';
                if (statusEl) statusEl.textContent = msg;
                announceFamilyNote(doc, msg);
              }
            }
          });
          if (btn.nextSibling) btn.parentNode.insertBefore(printBtn, btn.nextSibling);
          else btn.parentNode.appendChild(printBtn);
        }
      })(btns[i]);
    }
    return mounted;
  }

  function summarizeSmallGroupOutcomes(summary, opts) {
    if (!summary || !Array.isArray(summary.learners) || summary.learners.length < 2) return [];
    var o = opts && typeof opts === 'object' ? opts : {};
    var labelOf = typeof o.labelOf === 'function' ? o.labelOf : function (entry) {
      if (!entry) return '';
      return cleanStr(entry.label || entry.expr || entry.equation || entry.word || entry.stem || entry.prompt || entry.raw || '', 80);
    };
    var studioPage = cleanStr(o.studioPage || '', 60);
    var rows = [];

    summary.learners.forEach(function (code) {
      var total = 0;
      var firstTry = 0;
      var missed = [];
      var missedEntries = [];
      var seenMiss = Object.create(null);
      var addMiss = function (lbl, rawEntry) {
        var c = cleanStr(lbl, 80);
        var k = c.toLowerCase();
        if (c && !seenMiss[k] && missed.length < 6) {
          seenMiss[k] = true;
          missed.push(c);
          if (rawEntry) missedEntries.push(rawEntry);
        }
      };

      if (summary.outcomesByLearner && Array.isArray(summary.outcomesByLearner[code])) {
        summary.outcomesByLearner[code].forEach(function (item) {
          if (!item) return;
          total += 1;
          var ok = item.firstTryGotIt === true || item.firstTryCorrect === true;
          if (ok) firstTry += 1;
          else addMiss(labelOf(item.entry || item), item.entry || item);
        });
      } else if (Array.isArray(summary.outcomes)) {
        summary.outcomes.forEach(function (item) {
          if (!item) return;
          total += 1;
          var ok = (item.studentMarks && Object.prototype.hasOwnProperty.call(item.studentMarks, code))
            ? (item.studentMarks[code] !== false)
            : (item.firstTryCorrect === true || item.firstTryGotIt === true);
          if (ok) firstTry += 1;
          else addMiss(labelOf(item.entry || item), item.entry || item);
        });
      } else if (Array.isArray(summary.steps)) {
        summary.steps.forEach(function (st) {
          if (!st) return;
          total += 1;
          var ok = !st.marksByLearner || st.marksByLearner[code] !== false;
          if (ok) firstTry += 1;
          else addMiss(st.diff ? (st.diff.prevWord ? (st.diff.prevWord + ' \u2192 ' + st.diff.nextWord) : st.diff.nextWord) : '', st.diff || st);
        });
      } else if (Array.isArray(summary.marks)) {
        summary.marks.forEach(function (m) {
          if (!m) return;
          total += 1;
          var ok = (m.perLearner && Object.prototype.hasOwnProperty.call(m.perLearner, code))
            ? (m.perLearner[code] !== false)
            : (m.gotIt !== false);
          if (ok) firstTry += 1;
          else addMiss(labelOf(m.entry || m), m.entry || m);
        });
      } else if (summary.gistByLearner && typeof summary.gistByLearner === 'object') {
        total = 1;
        var gistOk = summary.gistByLearner[code] !== false;
        if (gistOk) firstTry = 1;
        else {
          addMiss('10-word gist & look-back', { kind: 'gist', label: '10-word gist & look-back' });
          if (Array.isArray(summary.flaggedWords)) {
            summary.flaggedWords.slice(0, 4).forEach(function (w) { addMiss(w, w); });
          }
        }
      }

      var pct = total ? Math.round((firstTry / total) * 100) : 0;
      var soloHref = '';
      if (studioPage && missed.length) {
        soloHref = studioPage + '#learners=' + encodeURIComponent(code);
        var isMathVisualPage = /-(?:place-value|area-model|word-problem|fraction|time|balance|number-line)-teach\.html$/i.test(studioPage);
        if (o.forwardProblems || typeof o.problemLineOf === 'function' || isMathVisualPage) {
          var probLines = (typeof o.problemLineOf === 'function' && missedEntries.length)
            ? missedEntries.slice(0, 8).map(function (me) { return String(o.problemLineOf(me) || '').trim(); }).filter(Boolean)
            : missed.slice(0, 8);
          if (probLines.length) {
            var encodedProbs = encodeURIComponent(probLines.join('\n'));
            if (encodedProbs.length <= 2400) soloHref += '&problems=' + encodedProbs;
          }
        } else if (o.forwardWords) {
          var fwdWords = missed.map(function (m) {
            return String(m || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
          }).filter(function (w) { return /^[A-Za-z][A-Za-z' -]{0,36}$/.test(w); }).slice(0, 8);
          if (fwdWords.length) soloHref += '&words=' + encodeURIComponent(fwdWords.join(','));
        }
      }
      var quizHref = (typeof o.offlineQuizHrefOf === 'function' && missedEntries.length)
        ? String(o.offlineQuizHrefOf(missedEntries, code) || '')
        : '';
      rows.push({
        codeName: code,
        total: total,
        firstTry: firstTry,
        pct: pct,
        status: (total > 0 && missed.length === 0) ? 'Solid' : (pct >= 75 ? 'Building' : 'Focus'),
        missed: missed,
        missedEntries: missedEntries,
        soloHref: soloHref,
        quizHref: quizHref
      });
    });

    rows.sort(function (a, b) {
      return (a.pct - b.pct) || (b.missed.length - a.missed.length) || (a.codeName < b.codeName ? -1 : a.codeName > b.codeName ? 1 : 0);
    });
    return rows;
  }

  function renderSmallGroupBreakdownTable(doc, hostEl, summary, opts) {
    if (!doc || !hostEl) return 0;
    var rows = summarizeSmallGroupOutcomes(summary, opts);
    hostEl.replaceChildren();
    if (!rows.length) {
      hostEl.hidden = true;
      hostEl.removeAttribute('data-group-breakdown-rendered');
      return 0;
    }
    hostEl.hidden = false;
    hostEl.setAttribute('data-group-breakdown-rendered', '1');

    var heading = doc.createElement('h3');
    heading.textContent = 'Per-student small-group breakdown (code names only)';
    hostEl.appendChild(heading);

    var table = doc.createElement('table');
    table.className = 'sg-breakdown-table';
    table.setAttribute('aria-label', 'Per-student small-group breakdown');
    var thead = doc.createElement('thead');
    var htr = doc.createElement('tr');
    ['Student (code)', 'First-try', 'Items to firm up', 'Follow-up'].forEach(function (col) {
      var th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = col;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);

    var tbody = doc.createElement('tbody');
    rows.forEach(function (r) {
      var tr = doc.createElement('tr');
      tr.setAttribute('data-breakdown-learner', r.codeName);

      var tdName = doc.createElement('td');
      var st = doc.createElement('strong');
      st.textContent = r.codeName;
      tdName.appendChild(st);
      tr.appendChild(tdName);

      var tdScore = doc.createElement('td');
      tdScore.textContent = r.firstTry + ' / ' + r.total + ' (' + r.pct + '%) · ' + r.status;
      tr.appendChild(tdScore);

      var tdMiss = doc.createElement('td');
      tdMiss.textContent = r.missed.length ? r.missed.join(', ') : 'None — Solid';
      tr.appendChild(tdMiss);

      var tdAct = doc.createElement('td');
      if (r.soloHref || r.quizHref || r.missed.length) {
        if (r.soloHref) {
          var a = doc.createElement('a');
          a.className = 'btn btn-small';
          a.href = r.soloHref;
          a.target = '_blank';
          a.rel = 'noopener';
          a.setAttribute('data-breakdown-solo', r.codeName);
          a.setAttribute('aria-label', 'Teach solo for ' + r.codeName);
          a.textContent = 'Teach solo';
          tdAct.appendChild(a);
        }
        if (r.quizHref) {
          if (tdAct.childNodes.length) tdAct.appendChild(doc.createTextNode(' '));
          var qa = doc.createElement('a');
          qa.className = 'btn btn-small';
          qa.href = r.quizHref;
          qa.target = '_blank';
          qa.rel = 'noopener';
          qa.setAttribute('data-breakdown-quiz', r.codeName);
          qa.setAttribute('aria-label', 'Open exit ticket for ' + r.codeName);
          qa.textContent = 'Exit ticket';
          tdAct.appendChild(qa);
        }
        if (r.missed.length) {
          if (tdAct.childNodes.length) tdAct.appendChild(doc.createTextNode(' '));
          var famBtn = doc.createElement('button');
          famBtn.type = 'button';
          famBtn.className = 'btn btn-small';
          famBtn.setAttribute('data-breakdown-family', r.codeName);
          famBtn.setAttribute('aria-label', 'Print family slip for ' + r.codeName);
          famBtn.textContent = 'Family slip';
          famBtn.addEventListener('click', function () {
            var w = (opts && opts.win) || doc.defaultView || (typeof window !== 'undefined' ? window : null);
            var langSel = doc.querySelector('select[id$="-home-lang"]');
            var langVal = langSel ? String(langSel.value || '') : '';
            var copyBtn = doc.querySelector('[data-copy-summary="1"]');
            var studioTitle = (opts && opts.studioLabel) || (copyBtn && copyBtn.getAttribute('data-summary-studio')) || 'AlloFlow Packets';
            var safeCode = cleanStr(r.codeName, 32).replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'student';
            downloadFamilyNote(doc, w, 'Packets-family-slip-' + safeCode + '-' + todayIso() + '.html', {
              title: r.codeName + ' — 2-Minute Home Practice',
              studioLabel: studioTitle,
              items: r.missed.map(function (m) { return { primary: m, secondary: '' }; }),
              homeLang: langVal,
              stationBilingual: (w && w.AlloPacketStationBilingual) || null
            });
          });
          tdAct.appendChild(famBtn);
        }
      } else {
        tdAct.textContent = 'Ready';
      }
      tr.appendChild(tdAct);

      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    hostEl.appendChild(table);

    var missedRows = rows.filter(function (r) { return r.missed && r.missed.length > 0; });
    if (missedRows.length >= 2) {
      var batchWrap = doc.createElement('div');
      batchWrap.className = 'actions';
      var batchBtn = doc.createElement('button');
      batchBtn.type = 'button';
      batchBtn.className = 'btn btn-small';
      batchBtn.setAttribute('data-breakdown-batch-family', '1');
      batchBtn.textContent = 'Print all group Family Slips (' + missedRows.length + ' students, .html)';
      batchBtn.addEventListener('click', function () {
        var w = (opts && opts.win) || doc.defaultView || (typeof window !== 'undefined' ? window : null);
        var langSel = doc.querySelector('select[id$="-home-lang"]');
        var langVal = langSel ? String(langSel.value || '') : '';
        var copyBtn = doc.querySelector('[data-copy-summary="1"]');
        var studioTitle = (opts && opts.studioLabel) || (copyBtn && copyBtn.getAttribute('data-summary-studio')) || 'AlloFlow Packets';
        var slips = missedRows.map(function (r) {
          return {
            title: r.codeName + ' — 2-Minute Home Practice',
            studioLabel: studioTitle,
            items: r.missed.map(function (m) { return { primary: m, secondary: '' }; })
          };
        });
        var html = buildBatchFamilyNotesHtml(slips, {
          documentTitle: studioTitle + ' — Personalized Small-Group Family Slips',
          homeLang: langVal,
          stationBilingual: (w && w.AlloPacketStationBilingual) || null,
          cvdPalette: isCvdPaletteActive(doc)
        });
        if (w && w.URL && typeof w.URL.createObjectURL === 'function' && doc.body) {
          var url = w.URL.createObjectURL(new w.Blob([html], { type: 'text/html;charset=utf-8' }));
          var a = doc.createElement('a');
          a.href = url;
          a.download = 'Packets-group-family-slips-' + todayIso() + '.html';
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { w.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
          }
          if (okD) announceFamilyNote(doc, 'Downloaded personalized family practice slips for ' + missedRows.length + ' students.');
        }
      });
      batchWrap.appendChild(batchBtn);
      hostEl.appendChild(batchWrap);
    }
    return rows.length;
  }

  function normalizeSpeechPromptText(rawText) {
    return cleanStr(
      String(rawText == null ? '' : rawText)
        .replace(/_{2,}/g, ' blank ')
        .replace(/\u2192|->/g, ' to ')
        .replace(/\u00d7/g, ' times ')
        .replace(/\u00f7/g, ' divided by ')
        .replace(/\u2212/g, ' minus ')
        .replace(/\u2264/g, ' less than or equal to ')
        .replace(/\u2265/g, ' greater than or equal to ')
        .replace(/<\s*,\s*=\s*,\s*or\s*>/gi, ' less than, equals, or greater than ')
        .replace(/</g, ' less than ')
        .replace(/>/g, ' greater than ')
        .replace(/=\s*\?/g, ' equals what ')
        .replace(/=/g, ' equals '),
      500
    );
  }

  function pickLocalSpeechVoice(synth) {
    if (!synth || typeof synth.getVoices !== 'function') return { hasVoicesApi: false, voice: null };
    var voices = synth.getVoices() || [];
    var local = voices.filter(function (v) { return v && v.localService === true; });
    if (!local.length) return { hasVoicesApi: true, voice: null };
    for (var vi = 0; vi < local.length; vi++) {
      if (/^en\b/i.test(String(local[vi].lang || ''))) return { hasVoicesApi: true, voice: local[vi] };
    }
    return { hasVoicesApi: true, voice: local[0] };
  }

  function mountPromptReadAloud(doc, win) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var btns = doc.querySelectorAll('[data-speak-prompt="1"]');
    var synth = w && w.speechSynthesis && typeof w.speechSynthesis.speak === 'function' ? w.speechSynthesis : null;
    var Utter = (w && typeof w.SpeechSynthesisUtterance === 'function')
      ? w.SpeechSynthesisUtterance
      : (typeof SpeechSynthesisUtterance === 'function' ? SpeechSynthesisUtterance : null);
    var mounted = 0;

    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        if (btn.getAttribute('data-speak-mounted') === '1') return;
        btn.setAttribute('data-speak-mounted', '1');
        if (!synth || !Utter) {
          btn.hidden = true;
          return;
        }
        mounted += 1;
        var liveId = btn.getAttribute('data-speak-live') || '';
        var targets = String(btn.getAttribute('data-speak-targets') || '')
          .split(',')
          .map(function (s) { return s.trim(); })
          .filter(Boolean);
        var speaking = false;
        var speechSeq = 0;

        function setSpeaking(on) {
          speaking = !!on;
          btn.setAttribute('aria-pressed', String(speaking));
          btn.textContent = speaking ? 'Stop audio (S)' : 'Read aloud (S)';
        }

        function pickLocalEnglishVoice() {
          if (!synth || typeof synth.getVoices !== 'function') return null;
          var voices = null;
          try { voices = synth.getVoices(); } catch (_) { voices = null; }
          if (!Array.isArray(voices) || !voices.length) return null;
          var localUs = null;
          var localEn = null;
          for (var vi = 0; vi < voices.length; vi++) {
            var v = voices[vi];
            if (!v || v.localService !== true) continue;
            var lang = String(v.lang || '').toLowerCase();
            if (lang === 'en-us' || lang.indexOf('en-us') === 0) { localUs = v; break; }
            if (!localEn && (lang === 'en' || lang.indexOf('en-') === 0 || lang.indexOf('en_') === 0)) localEn = v;
          }
          return localUs || localEn || null;
        }

        function stopSpeech() {
          speechSeq += 1;
          if (synth && typeof synth.cancel === 'function') {
            try { synth.cancel(); } catch (_) {}
          }
          setSpeaking(false);
        }

        function collectPromptText() {
          var parts = [];
          targets.forEach(function (id) {
            var node = doc.getElementById(id);
            if (!node) return;
            var isHidden = node.hidden || (node.closest && node.closest('[hidden]'));
            if (isHidden) return;
            var txt = normalizeSpeechPromptText(node.textContent || '');
            if (txt) parts.push(txt);
          });
          return parts.join('. ');
        }

        function toggleSpeech() {
          if (speaking) { stopSpeech(); return; }
          var txt = collectPromptText();
          if (!txt) return;
          var picked = pickLocalSpeechVoice(synth);
          if (picked.hasVoicesApi && !picked.voice) {
            setSpeaking(false);
            return;
          }
          speechSeq += 1;
          var mySeq = speechSeq;
          if (typeof synth.cancel === 'function') {
            try { synth.cancel(); } catch (_) {}
          }
          var u = new Utter(txt);
          if (picked.voice) {
            u.voice = picked.voice;
            u.lang = picked.voice.lang || 'en-US';
          } else {
            u.lang = 'en-US';
          }
          u.rate = 0.96;
          var localVoice = pickLocalEnglishVoice();
          if (localVoice) {
            try { u.voice = localVoice; } catch (_) {}
          }
          u.onend = function () { if (mySeq === speechSeq) setSpeaking(false); };
          u.onerror = function () { if (mySeq === speechSeq) setSpeaking(false); };
          setSpeaking(true);
          try { synth.speak(u); } catch (_) { if (mySeq === speechSeq) setSpeaking(false); }
        }

        btn.addEventListener('click', toggleSpeech);

        doc.addEventListener('keydown', function (ev) {
          if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          if (speaking && ev.key === 'Escape') {
            ev.preventDefault();
            stopSpeech();
            return;
          }
          if (isSingleKeyOff(doc)) return;
          if (String(ev.key || '').toLowerCase() !== 's') return;
          var t = ev.target;
          var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
          if (liveId) {
            var liveSec = doc.getElementById(liveId);
            if (!liveSec || liveSec.hidden) return;
          }
          ev.preventDefault();
          if (btn.dataset && btn.dataset.diBankWired === '1') {
            btn.click();
          } else {
            toggleSpeech();
          }
        });

        if (w && typeof w.addEventListener === 'function') {
          w.addEventListener('pagehide', stopSpeech);
          w.addEventListener('beforeunload', stopSpeech);
        }
      })(btns[i]);
    }
    return mounted;
  }

  function getStudioWaitMs(doc, defaultMs) {
    var base = Math.max(1000, Number(defaultMs) || 5000);
    if (!doc || typeof doc.querySelector !== 'function') return base;
    var sel = doc.querySelector('[data-wait-pace-select="1"]');
    if (!sel) return base;
    var v = String(sel.value || 'default').trim().toLowerCase();
    if (v === '0' || v === 'untimed') return 0;
    if (v === 'extended') return base >= 5000 ? 10000 : 8000;
    return base;
  }

  function mountWaitPaceControls(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return 0;
    var bar = doc.querySelector('progress[id$="-wait-bar"]');
    if (!bar) return 0;
    if (doc.querySelector('[data-wait-pace-field="1"]')) return 0;
    var langSel = doc.querySelector('select[id$="-home-lang"]');
    var anchorField = langSel && langSel.closest ? langSel.closest('.field') : null;
    if (!anchorField || !anchorField.parentNode) return 0;

    var baseMs = Number(bar.getAttribute('max') || bar.max) || 5000;
    var baseSec = Math.max(1, Math.round(baseMs / 1000));
    var extSec = baseMs >= 5000 ? 10 : 8;

    var field = doc.createElement('div');
    field.className = 'field';
    field.setAttribute('data-wait-pace-field', '1');
    var lbl = doc.createElement('label');
    lbl.setAttribute('for', 'allo-wait-pace');
    lbl.textContent = 'Student wait / processing time (UDL & AAC accommodation)';
    var sel = doc.createElement('select');
    sel.id = 'allo-wait-pace';
    sel.setAttribute('data-wait-pace-select', '1');
    [
      ['default', 'Standard (' + baseSec + ' seconds)'],
      ['extended', 'Extended processing time (' + extSec + ' seconds)'],
      ['0', 'Untimed (AAC / switch / calm pace — hide countdown bar)']
    ].forEach(function (pair) {
      var opt = doc.createElement('option');
      opt.value = pair[0];
      opt.textContent = pair[1];
      sel.appendChild(opt);
    });
    field.appendChild(lbl);
    field.appendChild(sel);
    if (anchorField.nextSibling) anchorField.parentNode.insertBefore(field, anchorField.nextSibling);
    else anchorField.parentNode.appendChild(field);
    var w = doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var pendingWait = w && (w.__alloPendingStudioWait || (w.__alloSharedStudioHash && w.__alloSharedStudioHash.wait));
    if (pendingWait && (pendingWait === '0' || pendingWait === 'extended' || pendingWait === 'default')) {
      sel.value = pendingWait;
    }
    return 1;
  }

  function mountStudioShortcutsHint(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return 0;
    var hint = doc.querySelector('p[class$="-kbd-hint"]');
    if (!hint || hint.getAttribute('data-kbd-synced') === '1') return 0;
    hint.setAttribute('data-kbd-synced', '1');

    var hasSpeak = !!doc.querySelector('[data-speak-prompt="1"]');
    var hasPace = !!doc.querySelector('[data-pace-timer="1"]');
    var existing = String(hint.textContent || '');

    var appendKey = function (keyTxt, labelTxt) {
      hint.appendChild(doc.createTextNode(' \u00b7 '));
      var c = doc.createElement('code');
      c.textContent = keyTxt;
      hint.appendChild(c);
      hint.appendChild(doc.createTextNode(' ' + labelTxt));
    };
    var hasCodeA = Array.prototype.some.call(hint.querySelectorAll('code'), function (c) {
      return String(c.textContent || '').trim().toUpperCase() === 'A';
    });
    if (doc.querySelector('[id$="-text-size"]') && !hasCodeA && !/\bA\s+(?:text|larger)/i.test(existing)) appendKey('A', 'Text size');
    if (hasSpeak && !/\bS\b/.test(existing)) appendKey('S', 'Read aloud');
    if (hasPace && !/\bP\b/.test(existing)) appendKey('P', 'Pace timer');
    appendKey('?', 'All keys');

    if (hint.parentNode && !hint.parentNode.querySelector('[data-studio-kbd-ref="1"]')) {
      var det = doc.createElement('details');
      det.className = 'small';
      det.setAttribute('data-studio-kbd-ref', '1');
      var sum = doc.createElement('summary');
      sum.textContent = 'Keyboard shortcuts quick reference (?)';
      var p = doc.createElement('p');
      p.className = 'small';
      p.textContent = hint.textContent;
      det.appendChild(sum);
      det.appendChild(p);
      if (hint.nextSibling) hint.parentNode.insertBefore(det, hint.nextSibling);
      else hint.parentNode.appendChild(det);

      doc.addEventListener('keydown', function (ev) {
        if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (isSingleKeyOff(doc)) return;
        if (ev.key !== '?') return;
        var t = ev.target;
        var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
        var liveSec = hint.closest ? hint.closest('section') : null;
        if (liveSec && liveSec.hidden) return;
        ev.preventDefault();
        det.open = !det.open;
      });
    }
    return 1;
  }

  function buildShareableStudioLink(doc, win) {
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var baseHref = (w && w.location && w.location.href) ? String(w.location.href).split('#')[0] : '';
    if (!baseHref) return '';
    var parts = [];
    var presetSel = doc.querySelector('select[id$="-preset"]');
    if (presetSel && presetSel.value && presetSel.value !== '__custom__') {
      parts.push('preset=' + encodeURIComponent(cleanStr(presetSel.value, 64)));
    }
    var langSel = doc.querySelector('select[id$="-home-lang"]');
    if (langSel && langSel.value) {
      parts.push('lang=' + encodeURIComponent(cleanStr(langSel.value, 16)));
    }
    var waitSel = doc.querySelector('[data-wait-pace-select="1"]');
    if (waitSel && waitSel.value && waitSel.value !== 'default') {
      parts.push('wait=' + encodeURIComponent(cleanStr(waitSel.value, 16)));
    }
    return parts.length ? (baseHref + '#' + parts.join('&')) : baseHref;
  }

  function applySharedStudioParams(doc, win, rawHash) {
    if (!doc || typeof doc.querySelector !== 'function') return false;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var h = String(rawHash != null ? rawHash : (w && w.location ? w.location.hash : '')).replace(/^#/, '');
    var params = Object.create(null);
    if (h) {
      h.split('&').forEach(function (seg) {
        var eq = seg.indexOf('=');
        if (eq <= 0) return;
        var k = seg.slice(0, eq).trim().toLowerCase();
        var v = seg.slice(eq + 1).trim();
        try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (_) {}
        if (k === 'preset' || k === 'lang' || k === 'wait') params[k] = cleanStr(v, 64);
      });
    } else if (w && w.__alloSharedStudioHash && typeof w.__alloSharedStudioHash === 'object') {
      var cached = w.__alloSharedStudioHash;
      if (cached.preset) params.preset = cleanStr(cached.preset, 64);
      if (cached.lang) params.lang = cleanStr(cached.lang, 16);
      if (cached.wait) params.wait = cleanStr(cached.wait, 16);
    }
    if (!params.preset && !params.lang && !params.wait) return false;

    var applied = false;
    var ChangeEvt = (w && typeof w.Event === 'function') ? w.Event : (typeof Event === 'function' ? Event : null);
    if (params.preset) {
      var presetSel = doc.querySelector('select[id$="-preset"]');
      if (presetSel && Array.prototype.some.call(presetSel.options || [], function (o) { return o.value === params.preset; })) {
        presetSel.value = params.preset;
        if (ChangeEvt) presetSel.dispatchEvent(new ChangeEvt('change', { bubbles: true }));
        applied = true;
      }
    }
    if (params.lang) {
      var langSel = doc.querySelector('select[id$="-home-lang"]');
      if (langSel && Array.prototype.some.call(langSel.options || [], function (o) { return o.value === params.lang; })) {
        langSel.value = params.lang;
        if (ChangeEvt) langSel.dispatchEvent(new ChangeEvt('change', { bubbles: true }));
        applied = true;
      }
    }
    if (params.wait) {
      var waitSel = doc.querySelector('[data-wait-pace-select="1"]');
      if (waitSel && (params.wait === '0' || params.wait === 'extended' || params.wait === 'default')) {
        waitSel.value = params.wait;
        if (ChangeEvt) waitSel.dispatchEvent(new ChangeEvt('change', { bubbles: true }));
        applied = true;
      }
    }
    if (applied) {
      var statusEl = doc.querySelector('[id$="-setup-status"]');
      if (statusEl) statusEl.textContent = 'Loaded shared co-teacher lesson preset (no student names).';
      var hasLearnerOrWords = /(?:^|&)(?:learners?|words|rehearse)=/i.test(h);
      if (!hasLearnerOrWords && w && w.history && typeof w.history.replaceState === 'function' && w.location && w.location.href) {
        try { w.history.replaceState(null, '', String(w.location.href).split('#')[0]); } catch (_) {}
      }
    }
    return applied;
  }

  function mountShareableLessonLinks(doc, win) {
    if (!doc || typeof doc.querySelector !== 'function') return 0;
    if (!doc.querySelector('[data-speak-prompt="1"]')) return 0;
    if (doc.querySelector('[data-copy-share-link="1"]')) return 0;
    var presetSel = doc.querySelector('select[id$="-preset"]');
    var startBtn = doc.querySelector('button[id$="-start"]');
    if (!presetSel || !startBtn || !startBtn.parentNode) return 0;

    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.setAttribute('data-copy-share-link', '1');
    btn.textContent = 'Copy co-teacher link (no student names)';
    btn.addEventListener('click', function () {
      var url = buildShareableStudioLink(doc, w);
      var statusEl = doc.querySelector('[id$="-setup-status"]');
      if (!url) return;
      copyTextOffline(doc, w, url, function () {
        if (statusEl) statusEl.textContent = 'Copied co-teacher lesson link (preset & pace only — zero student names).';
      }, function () {
        if (statusEl) statusEl.textContent = 'Co-teacher link ready (zero student names): ' + url;
      });
    });
    startBtn.parentNode.appendChild(btn);

    var capturedHash = (w && w.location && w.location.hash) ? String(w.location.hash) : '';
    var hasCached = !!(w && w.__alloSharedStudioHash && (w.__alloSharedStudioHash.preset || w.__alloSharedStudioHash.lang || w.__alloSharedStudioHash.wait));
    if ((capturedHash && /(?:^|#)(?:[^#]*&)?(?:preset|lang|wait)=/i.test(capturedHash)) || hasCached) {
      var argHash = capturedHash || undefined;
      if (!applySharedStudioParams(doc, w, argHash) && w && typeof w.setTimeout === 'function') {
        w.setTimeout(function () { applySharedStudioParams(doc, w, argHash); }, 0);
      }
    }
    return 1;
  }

  var api = {
    LITERACY_HOME_TIPS: LITERACY_HOME_TIPS,
    getLiteracyHomeTip: getLiteracyHomeTip,
    buildFamilyPracticeNoteHtml: buildFamilyPracticeNoteHtml,
    buildBatchFamilyNotesHtml: buildBatchFamilyNotesHtml,
    downloadFamilyNote: downloadFamilyNote,
    isCvdPaletteActive: isCvdPaletteActive,
    announceFamilyNote: announceFamilyNote,
    extractCodeNamesFromRosterText: extractCodeNamesFromRosterText,
    mountRosterPickers: mountRosterPickers,
    formatPaceClock: formatPaceClock,
    mountPaceTimers: mountPaceTimers,
    buildStudioSessionSummaryText: buildStudioSessionSummaryText,
    buildStudioSessionSummaryHtml: buildStudioSessionSummaryHtml,
    mountSessionSummaryButtons: mountSessionSummaryButtons,
    summarizeSmallGroupOutcomes: summarizeSmallGroupOutcomes,
    renderSmallGroupBreakdownTable: renderSmallGroupBreakdownTable,
    normalizeSpeechPromptText: normalizeSpeechPromptText,
    mountPromptReadAloud: mountPromptReadAloud,
    getStudioWaitMs: getStudioWaitMs,
    mountWaitPaceControls: mountWaitPaceControls,
    mountStudioShortcutsHint: mountStudioShortcutsHint,
    buildShareableStudioLink: buildShareableStudioLink,
    applySharedStudioParams: applySharedStudioParams,
    mountShareableLessonLinks: mountShareableLessonLinks
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketFamilyNote = api;
    if (typeof document !== 'undefined') {
      var autoMount = function () {
        mountRosterPickers(document);
        mountPaceTimers(document, root);
        mountSessionSummaryButtons(document, root);
        mountPromptReadAloud(document, root);
        mountWaitPaceControls(document);
        mountStudioShortcutsHint(document);
        mountShareableLessonLinks(document, root);
        if (root.AlloPacketTeachCore && typeof root.AlloPacketTeachCore.applyOfflineOnlyStudioGuards === 'function') {
          root.AlloPacketTeachCore.applyOfflineOnlyStudioGuards(document);
        }
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', autoMount);
      } else {
        autoMount();
      }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
