'use strict';
// This function also runs inline in an exported page. Keep it self-contained.
function setupReader(box,audio,cueWrap,cues,trackMap,trackBtns,rates,say,replaceReviewCues,sameAudio){
  const doc=document,lang=(cueWrap?.lang||doc.documentElement.lang||'en').toLowerCase().split('-')[0];
  // Keep each message keyed by its English source. The function is serialized
  // into standalone HTML, so the dictionary must travel with the reader.
  const extraLanguages=['vi','so','fa','sw','ht','rw','ln','ach','km','ps'];
  const column=extraLanguages.indexOf(lang);
  const otherMessages=column<0?null:{
    "Play from here":["Nghe từ đây","Halkan ka bilow","پخش از اینجا","Sikiliza kuanzia hapa","Koute apati isit la","Umva uhereye hano","Yoká kobanda awa","Winy ki kany","ស្ដាប់ពីទីនេះ","له دې ځایه واورئ"],
    "Choose any line to start there, or search by word or time.":["Chọn một dòng để bắt đầu nghe hoặc tìm theo từ hay thời gian.","Dooro sadar aad ka bilowdo ama ku raadi eray ama waqti.","یک سطر را برای شروع انتخاب کنید یا با واژه یا زمان جستجو کنید.","Chagua mstari wa kuanzia au utafute kwa neno au muda.","Chwazi yon liy pou kòmanse oswa chèche yon mo oubyen yon lè.","Hitamo umurongo wo gutangiriraho cyangwa ushakishe ijambo cyangwa igihe.","Poná molɔngɔ mpo na kobanda to luká liloba to ntango.","Yer rek me cako onyo i yeny lok onyo cawa.","ជ្រើសរើសបន្ទាត់ដើម្បីចាប់ផ្ដើម ឬស្វែងរកតាមពាក្យឬពេលវេលា។","د پیل لپاره یوه کرښه وټاکئ یا د کلمې یا وخت له مخې ولټوئ."],
    "Download MP3":["Tải MP3","Soo dejiso MP3","دانلود MP3","Pakua MP3","Telechaje MP3","Kurura MP3","Zwá MP3","Kwany MP3","ទាញយក MP3","MP3 ښکته کړئ"],
    "Listen and read along":["Nghe và đọc theo","Dhegayso oo la akhri","گوش کنید و هم‌زمان بخوانید","Sikiliza na usome pamoja","Koute pandan w ap li","Umva unasoma","Yoká mpe tángá","Winy kun ikwano","ស្ដាប់និងអានតាម","واورئ او ورسره ولولئ"],
    "Natural voice":["Giọng tự nhiên","Cod dabiici ah","صدای طبیعی","Sauti ya kawaida","Vwa natirèl","Ijwi risanzwe","Mongongo ya momeseno","Dwon ma pire kene","សំឡេងធម្មជាតិ","طبیعي غږ"],
    "Spoken reading cues":["Đọc cả chỉ dẫn cấu trúc","Tilmaamaha akhriska oo cod ah","با توضیحات ساختار متن","Maelekezo ya usomaji kwa sauti","Vwa ak endikasyon pou lekti","Ijwi risobanura uko inyandiko iteye","Mongongo na malako ya kotánga","Dwon ma tito yore me kwano","សំឡេងណែនាំការអាន","د لوستلو غږیزې لارښوونې"],
    "Narration mode":["Chế độ đọc","Habka akhriska","شیوهٔ خواندن","Njia ya kusoma","Mòd lekti","Uburyo bwo gusoma","Lolenge ya kotánga","Kit me kwano","របៀបអាន","د لوستلو ډول"],
    "Playback speed":["Tốc độ phát","Xawaaraha codka","سرعت پخش","Kasi ya sauti","Vitès lekti","Umuvuduko wo gusoma","Mbangu ya kotánga","Dwiro me kwano","ល្បឿនចាក់","د غږ چټکتیا"],
    "Document narration":["Đọc tài liệu","Akhrinta dukumeentiga","خواندن سند","Usomaji wa hati","Lekti dokiman an","Gusoma inyandiko","Botángi ya mokanda","Kwano coc","ការអានឯកសារ","د سند لوستل"],
    "Choose a sentence to play":["Chọn một câu để nghe","Dooro jumlad aad dhegaysato","جمله‌ای را برای شنیدن انتخاب کنید","Chagua sentensi ya kusikiliza","Chwazi yon fraz pou koute","Hitamo interuro wumva","Poná fraze ya koyoka","Yer lok ma imito winyo","ជ្រើសរើសប្រយោគដើម្បីស្ដាប់","د اورېدو لپاره یوه جمله وټاکئ"],
    "Words or 3:06":["Từ hoặc 3:06","Erayo ama 3:06","واژه یا ۳:۰۶","Maneno au 3:06","Mo oswa 3:06","Amagambo cyangwa 3:06","Maloba to 3:06","Lok onyo 3:06","ពាក្យ ឬ ៣:០៦","کلمې یا ۳:۰۶"],
    "Search transcript or enter a time in minutes and seconds":["Tìm trong lời đọc hoặc nhập thời gian theo phút và giây","Ka raadi qoraalka ama geli daqiiqado iyo ilbiriqsiyo","جستجو در متن یا وارد کردن زمان به دقیقه و ثانیه","Tafuta kwenye maandishi au weka muda kwa dakika na sekunde","Chèche nan tèks la oswa antre tan an an minit ak segonn","Shakisha mu nyandiko cyangwa wandike iminota n’amasegonda","Luká na makomi to komá miniti mpe segɔnde","Yeny i coc onyo icwii dakika ki ceken","ស្វែងរកក្នុងអត្ថបទ ឬបញ្ចូលពេលវេលាជានាទីនិងវិនាទី","په متن کې لټون وکړئ یا وخت په دقیقو او ثانیو کې ولیکئ"],
    "Skip transcript":["Bỏ qua lời đọc","Ka gudub qoraalka","رد شدن از متن","Ruka maandishi","Sote tèks la","Simbuka inyandiko","Leká makomi","Kal coc","រំលងអត្ថបទ","له متن څخه تېر شئ"],
    "Alternative voice · Piper":["Giọng khác · Piper","Cod kale · Piper","صدای دیگر · Piper","Sauti nyingine · Piper","Lòt vwa · Piper","Irindi jwi · Piper","Mongongo mosusu · Piper","Dwon mukene · Piper","សំឡេងផ្សេង · Piper","بل غږ · Piper"],
    "Other recording":["Bản ghi khác","Duubis kale","ضبط دیگر","Rekodi nyingine","Lòt anrejistreman","Irindi jwi ryafashwe","Enregistrement mosusu","Dwon mukene ma kimako","ការថតសំឡេងផ្សេង","بل ثبت شوی غږ"],
    "Play here":["Nghe từ đây","Halkan ka dhegayso","پخش از اینجا","Sikiliza hapa","Koute isit la","Umva hano","Yoká awa","Winy kany","ស្ដាប់ទីនេះ","دلته واورئ"],
    "Could not start there. Try again or download the MP3.":["Không thể bắt đầu tại đây. Hãy thử lại hoặc tải MP3.","Halkan kama bilaaban karo. Mar kale isku day ama soo dejiso MP3.","پخش از اینجا ممکن نیست. دوباره تلاش کنید یا MP3 را دانلود کنید.","Haiwezi kuanza hapa. Jaribu tena au pakua MP3.","Pa ka kòmanse la. Eseye ankò oswa telechaje MP3 a.","Ntibishoboka gutangirira hano. Ongera ugerageze cyangwa ukurure MP3.","Ekoki kobanda awa te. Meká lisusu to zwá MP3.","Pe romo cako ki kany. Tem doki onyo ikwany MP3.","មិនអាចចាប់ផ្ដើមពីទីនេះបានទេ។ សាកម្ដងទៀត ឬទាញយក MP3។","له دې ځایه پیل ممکن نه دی. بیا هڅه وکړئ یا MP3 ښکته کړئ."],
    "Loading the other voice…":["Đang tải giọng khác…","Codka kale ayaa soo degaya…","در حال بارگیری صدای دیگر…","Inapakia sauti nyingine…","Lòt vwa a ap chaje…","Irindi jwi ririmo gufungurwa…","Mongongo mosusu ezali koya…","Dwon mukene tye ka bino…","កំពុងផ្ទុកសំឡេងផ្សេង…","بل غږ چمتو کېږي…"],
    "Use the MP3 link to listen offline.":["Dùng liên kết MP3 để nghe ngoại tuyến.","Isticmaal isku xirka MP3 si aad u dhegaysato internet la’aan.","برای شنیدن بدون اینترنت از پیوند MP3 استفاده کنید.","Tumia kiungo cha MP3 kusikiliza bila intaneti.","Sèvi ak lyen MP3 a pou koute san entènèt.","Koresha ihuza rya MP3 kugira ngo wumve nta interineti.","Salelá lien ya MP3 mpo na koyoka kozanga Internet.","Tii ki kakube me MP3 pi winyo labongo intanet.","ប្រើតំណ MP3 ដើម្បីស្ដាប់ដោយគ្មានអ៊ីនធឺណិត។","له انټرنېټ پرته د اورېدو لپاره د MP3 لینک وکاروئ."],
    "Start at":["Bắt đầu từ","Ka bilow","شروع از","Anza saa","Kòmanse nan","Tangira kuri","Bandá na","Cak ki","ចាប់ផ្ដើមនៅ","له دې وخت څخه پیل"],
    "Start at, minutes and seconds":["Bắt đầu từ phút và giây","Ka bilow daqiiqadda iyo ilbiriqsiga","زمان شروع به دقیقه و ثانیه","Muda wa kuanza kwa dakika na sekunde","Tan pou kòmanse an minit ak segonn","Igihe cyo gutangira mu minota n’amasegonda","Ntango ya kobanda na miniti mpe segɔnde","Cawa me cako i dakika ki ceken","ពេលចាប់ផ្ដើមជានាទីនិងវិនាទី","د پیل وخت په دقیقو او ثانیو کې"],
    "Position ":["Vị trí ","Goobta ","موقعیت ","Nafasi ","Pozisyon ","Aho ugeze ","Esika ","Kabedo ","ទីតាំង ","ځای "],
    "Press Play to continue at ":["Nhấn Phát để nghe tiếp từ ","Riix Daar si aad uga sii waddo ","برای ادامه، پخش را بزنید. زمان ","Bonyeza Cheza ili uendelee kuanzia ","Peze Jwe pou kontinye nan ","Kanda Kumva ukomeze kuri ","Finá Kobanda mpo na kokoba na ","Dii Cak me mede ki ","ចុចចាក់ដើម្បីបន្តពី ","د دوام لپاره د غږولو تڼۍ کېکاږئ، د پیل وخت "],
    "Enter minutes and seconds before ":["Nhập số phút và giây trước ","Geli daqiiqado iyo ilbiriqsiyo ka hor ","دقیقه و ثانیه‌ای پیش از این زمان وارد کنید ","Weka dakika na sekunde kabla ya ","Antre minit ak segonn anvan ","Andika iminota n’amasegonda mbere ya ","Komá miniti mpe segɔnde liboso ya ","Cwii dakika ki ceken ma pud pe oo i ","បញ្ចូលនាទីនិងវិនាទីមុន ","له دې وخت څخه مخکې دقیقې او ثانیې ولیکئ "],
    "Preparing audio so you can choose any passage…":["Đang chuẩn bị âm thanh để bạn chọn đoạn…","Codka ayaa la diyaarinayaa si aad u doorato qayb…","در حال آماده‌سازی صدا برای انتخاب بخش دلخواه…","Inaandaa sauti ili uweze kuchagua kifungu…","N ap prepare son an pou w ka chwazi yon pasaj…","Ijwi ririmo gutegurwa kugira ngo uhitemo igice…","Tozali kobongisa mongongo mpo opona eteni…","Kitye ka yubo dwon me yero dul…","កំពុងរៀបចំសំឡេងដើម្បីឱ្យអ្នកអាចជ្រើសរើសវគ្គណាមួយ…","غږ چمتو کېږي ترڅو هره برخه وټاکئ…"],
    "Seeking is unavailable. Retry a line or use the MP3 download.":["Không thể tua. Hãy chọn lại một dòng hoặc tải MP3.","Meel kale looma boodi karo. Mar kale dooro sadar ama soo dejiso MP3.","جابه‌جایی ممکن نیست. سطر را دوباره انتخاب کنید یا MP3 را دانلود کنید.","Haiwezi kuruka. Chagua mstari tena au pakua MP3.","Ou pa ka sote nan pasaj la. Chwazi yon liy ankò oswa telechaje MP3 a.","Gusimbuka ntibishoboka. Ongera uhitemo umurongo cyangwa ukurure MP3.","Ekoki koleka te. Poná lisusu molɔngɔ to zwá MP3.","Pe romo kato. Yer rek doki onyo ikwany MP3.","មិនអាចលោតទៅមុខបានទេ។ ជ្រើសបន្ទាត់ម្ដងទៀត ឬទាញយក MP3។","بل ځای ته تګ ممکن نه دی. بیا یوه کرښه وټاکئ یا MP3 ښکته کړئ."],
    "Recording unavailable. Try the download or the other voice.":["Không có bản ghi. Hãy tải xuống hoặc thử giọng khác.","Duubista lama heli karo. Isku day soo dejinta ama codka kale.","ضبط در دسترس نیست. دانلود یا صدای دیگر را امتحان کنید.","Rekodi haipatikani. Jaribu kupakua au chagua sauti nyingine.","Anrejistreman an pa disponib. Eseye telechaje li oswa chwazi lòt vwa a.","Ijwi ntiriboneka. Gerageza kurikurura cyangwa uhitemo irindi.","Mongongo ezali te. Meká kozwa yango to poná mongongo mosusu.","Dwon pe tye. Tem kwanyo onyo yer dwon mukene.","រកសំឡេងមិនឃើញ។ សាកទាញយក ឬប្រើសំឡេងផ្សេង។","غږ نشته. د ښکته کولو هڅه وکړئ یا بل غږ وټاکئ."],
    "Playback speed ":["Tốc độ phát ","Xawaaraha codka ","سرعت پخش ","Kasi ya sauti ","Vitès lekti ","Umuvuduko wo gusoma ","Mbangu ya kotánga ","Dwiro me kwano ","ល្បឿនចាក់ ","د غږ چټکتیا "],
    "Play at ":["Nghe từ ","Ka dhegayso ","پخش از ","Sikiliza kuanzia ","Koute nan ","Umva uhereye kuri ","Yoká kobanda na ","Winy ki ","ស្ដាប់ពី ","له دې وخت څخه واورئ "],
    "Choose a start time":["Chọn thời điểm bắt đầu","Dooro waqtiga bilowga","انتخاب زمان شروع","Chagua muda wa kuanza","Chwazi lè pou kòmanse","Hitamo igihe cyo gutangira","Poná ntango ya kobanda","Yer cawa me cako","ជ្រើសរើសពេលចាប់ផ្ដើម","د پیل وخت وټاکئ"],
    " of ":[" trên "," ka mid ah "," از "," kati ya "," sou "," muri "," kati na "," ki i "," ក្នុងចំណោម "," له "],
    "Play result":["Nghe kết quả","Dhegayso natiijada","پخش نتیجه","Sikiliza matokeo","Koute rezilta a","Umva igisubizo","Yoká eyano","Winy adwogi","ស្ដាប់លទ្ធផល","پایله واورئ"],
    "Play from start":["Nghe từ đầu","Ka bilow bilowga","پخش از ابتدا","Sikiliza tangu mwanzo","Koute depi nan kòmansman","Umva uhereye ku ntangiriro","Yoká banda ebandeli","Winy ki i acaki","ស្ដាប់ពីដើម","له پیله واورئ"],
    "Enter a time before ":["Nhập thời gian trước ","Geli waqti ka hor ","زمانی پیش از این مقدار وارد کنید ","Weka muda kabla ya ","Antre yon tan anvan ","Andika igihe kiri mbere ya ","Komá ntango liboso ya ","Cwii cawa ma pud pe oo i ","បញ្ចូលពេលវេលាមុន ","له دې وخت څخه مخکې وخت ولیکئ "],
    "No match. Try another word or time.":["Không tìm thấy. Hãy thử từ hoặc thời gian khác.","Waxba lama helin. Isku day eray ama waqti kale.","نتیجه‌ای یافت نشد. واژه یا زمان دیگری را امتحان کنید.","Hakuna matokeo. Jaribu neno au muda mwingine.","Pa gen rezilta. Eseye yon lòt mo oswa yon lòt lè.","Nta byabonetse. Gerageza irindi jambo cyangwa ikindi gihe.","Eloko moko te. Meká liloba to ntango mosusu.","Pe kinongo gin moni. Tem lok onyo cawa mukene.","រកមិនឃើញ។ សាកពាក្យឬពេលវេលាផ្សេង។","پایله ونه موندل شوه. بله کلمه یا بل وخت وازمویئ."],
    "Play from the document":["Nghe từ trong tài liệu","Ka dhegayso dukumeentiga","پخش از داخل سند","Sikiliza kutoka kwenye hati","Koute dirèkteman nan dokiman an","Umva uhereye mu nyandiko","Yoká uta na mokanda","Winy ki i coc","ស្ដាប់ពីក្នុងឯកសារ","له سند څخه واورئ"],
    "Choose a section":["Chọn một phần","Dooro qayb","انتخاب بخش","Chagua sehemu","Chwazi yon seksyon","Hitamo igice","Poná eteni","Yer dul","ជ្រើសរើសផ្នែក","یوه برخه وټاکئ"],
    "Choose a section…":["Chọn một phần…","Dooro qayb…","انتخاب بخش…","Chagua sehemu…","Chwazi yon seksyon…","Hitamo igice…","Poná eteni…","Yer dul…","ជ្រើសរើសផ្នែក…","یوه برخه وټاکئ…"],
    "Play section":["Nghe phần này","Dhegayso qaybta","پخش بخش","Sikiliza sehemu","Koute seksyon an","Umva igice","Yoká eteni","Winy dul","ស្ដាប់ផ្នែកនេះ","برخه واورئ"],
    "Play here, ":["Nghe từ đây, ","Halkan ka dhegayso, ","پخش از اینجا، ","Sikiliza hapa, ","Koute isit la, ","Umva hano, ","Yoká awa, ","Winy kany, ","ស្ដាប់ទីនេះ, ","دلته واورئ، "],
    "Pause":["Tạm dừng","Hakad geli","مکث","Sitisha","Pran yon poz","Hagarika gato","Pemisá","Cung manok","ផ្អាក","تم کړئ"],
    "Choose Play here beside a passage below.":["Chọn Nghe từ đây bên cạnh một đoạn bên dưới.","Dooro Halkan ka dhegayso oo ku ag taal qaybta hoose.","گزینهٔ پخش از اینجا را کنار یکی از بندهای زیر انتخاب کنید.","Chagua Sikiliza hapa karibu na kifungu kilicho hapa chini.","Chwazi Koute isit la bò kote yon pasaj anba a.","Hitamo Umva hano hafi y’igika kiri hasi.","Poná Yoká awa pembeni ya eteni awa na nse.","Yer Winy kany i nget dul ma tye piny.","ជ្រើសរើស ស្ដាប់ទីនេះ នៅក្បែរវគ្គខាងក្រោម។","د لاندې متن تر څنګ دلته واورئ وټاکئ."]
  };
  const pt=lang==='pt', ar=lang==='ar',rtl=['ar','fa','ps'].includes(lang);
  const ui=pt||ar||lang==='fr'||lang==='es'||column>=0?lang:'en';
  const arabic={
    'Play from here':'استمع من هنا','Choose any line to start there, or search by word or time.':'اختر أيّ سطر لبدء الاستماع منه أو ابحث بكلمة أو بوقت محدّد.',
    'Download MP3':'تنزيل ملف MP3','Listen and read along':'استمع وتابع النص','Document narration':'القراءة الصوتية للمستند',
    'Choose a sentence to play':'اختر جملة للاستماع إليها','Words or 3:06':'كلمة أو 3:06','Search transcript or enter a time in minutes and seconds':'ابحث في النص أو أدخل الوقت بالدقائق والثواني',
    'Skip transcript':'تخطَّ نص التسجيل','Alternative voice · Piper':'صوت بديل · Piper','Other recording':'تسجيل آخر',
    'Could not start there. Try again or download the MP3.':'تعذّر البدء من هذا الموضع. حاول مجدداً أو نزّل ملف MP3.',
    'Preparing audio so you can choose any passage…':'جارٍ إعداد الصوت لتتمكن من اختيار أي مقطع…',
    'Seeking is unavailable. Retry a line or use the MP3 download.':'تعذّر الانتقال. اختر سطراً آخر أو نزّل ملف MP3.',
    'Press Play to continue at ':'اضغط على زر التشغيل للمتابعة من ','Position ':'الموضع ',
    'Recording unavailable. Try the download or the other voice.':'التسجيل غير متاح. جرّب تنزيل الملف أو الاستماع بالصوت الآخر.',
    'Playback speed ':'سرعة التشغيل ','Play result':'استمع إلى النتيجة','Play from start':'استمع من البداية',
    'No match. Try another word or time.':'لا توجد نتيجة. جرّب كلمة أخرى أو وقتاً مختلفاً.',' of ':' من ',
    'Choose a section':'اختر قسماً','Choose a section…':'اختر قسماً…','Play section':'استمع إلى القسم',
    'Play from the document':'اختيار مقطع من المستند','Play here':'استمع من هنا','Play here, ':'استمع من هنا، ','Pause':'إيقاف مؤقت',
    'Choose Play here beside a passage below.':'اختر «استمع من هنا» بجوار أحد المقاطع أدناه.',
    'Natural voice':'صوت طبيعي','Spoken reading cues':'مع إرشادات القراءة','Narration mode':'نوع القراءة','Playback speed':'سرعة التشغيل',
    'Start at':'البدء من','Start at, minutes and seconds':'البدء من، بالدقائق والثواني',
    'Enter minutes and seconds before ':'أدخل الدقائق والثواني قبل ',
    'Loading the other voice…':'جارٍ تحميل الصوت البديل…','Use the MP3 link to listen offline.':'استخدم رابط ملف MP3 للاستماع من دون إنترنت.'
  };
  Object.assign(arabic,{
    'Choose a start time':'حدد وقت البدء',
    'This part is available in the written text.':'هذا المقطع موجود في النص المكتوب.',
    'Enter a time before ':'أدخل وقتاً قبل ',
    'Play at ':'استمع من '
  });
  const translations={"Play from here":["Écouter à partir d’ici","Escuchar desde aquí"],
    "Choose any line to start there, or search by word or time.":["Choisissez une ligne ou recherchez un mot ou un instant.","Elija una línea o busque una palabra o un momento del audio."],
    "Download MP3":["Télécharger le MP3","Descargar MP3"],
    "Natural voice":["Voix naturelle","Voz natural"],
    "Spoken reading cues":["Repères de lecture","Indicaciones de lectura"],
    "Narration mode":["Mode de lecture","Modo de lectura"],
    "Playback speed":["Vitesse de lecture","Velocidad de reproducción"],
    "Listen and read along":["Écouter et suivre le texte","Escuchar y seguir el texto"],
    "Document narration":["Lecture du document","Lectura del documento"],
    "Choose a sentence to play":["Choisissez une phrase à écouter","Elija una frase para escuchar"],
    "Words or 3:06":["Un mot ou 3:06","Palabras o 3:06"],
    "Search transcript or enter a time in minutes and seconds":["Recherchez un mot ou entrez les minutes et les secondes","Busque en el texto o escriba los minutos y segundos"],
    "Skip transcript":["Passer la transcription","Saltar la transcripción"],
    "Alternative voice · Piper":["Autre voix · Piper","Otra voz · Piper"],
    "Other recording":["Autre enregistrement","Otra grabación"],
    "Play here":["Écouter ici","Escuchar aquí"],
    "Could not start there. Try again or download the MP3.":["La lecture a échoué. Réessayez ou téléchargez le MP3.","No se pudo iniciar el audio. Vuelva a intentarlo o descargue el MP3."],
    "Loading the other voice…":["Chargement de l’autre voix…","Cargando la otra voz…"],
    "Use the MP3 link to listen offline.":["Utilisez le lien MP3 pour écouter hors connexion.","Use el enlace del MP3 para escuchar sin conexión."],
    "Start at":["Commencer à","Empezar en"],
    "Start at, minutes and seconds":["Commencer à, minutes et secondes","Empezar en, minutos y segundos"],
    "Position ":["Position ","Posición "],
    "Press Play to continue at ":["Appuyez sur Lecture pour reprendre à ","Pulse Reproducir para continuar en "],
    "Enter minutes and seconds before ":["Indiquez un instant avant ","Indique minutos y segundos antes de "],
    "Preparing audio so you can choose any passage…":["Préparation de la lecture à partir du passage choisi…","Preparando el audio para elegir cualquier pasaje…"],
    "Seeking is unavailable. Retry a line or use the MP3 download.":["Ce passage est inaccessible. Réessayez ou téléchargez le MP3.","No se puede ir a ese punto. Elija otra línea o descargue el MP3."],
    "Recording unavailable. Try the download or the other voice.":["Enregistrement indisponible. Essayez le téléchargement ou l’autre voix.","Grabación no disponible. Pruebe la descarga o la otra voz."],
    "Playback speed ":["Vitesse de lecture ","Velocidad de reproducción "],
    "Play at ":["Écouter à ","Escuchar en "],
    "Choose a start time":["Choisir où commencer","Elegir el inicio"],
    " of ":[" sur "," de "],
    "Play result":["Écouter le passage","Escuchar resultado"],
    "Play from start":["Écouter depuis le début","Escuchar desde el principio"],
    "Enter a time before ":["Indiquez un instant avant ","Indique un tiempo anterior a "],
    "No match. Try another word or time.":["Aucun résultat. Essayez un autre mot ou un autre instant.","Sin resultados. Pruebe con otra palabra u otro momento."],
    "Play from the document":["Écouter à partir du document","Escuchar desde el documento"],
    "Choose a section":["Choisir une section","Elegir una sección"],
    "Choose a section…":["Choisir une section…","Elegir una sección…"],
    "Play section":["Écouter la section","Escuchar la sección"],
    "Play here, ":["Écouter ici, ","Escuchar aquí, "],
    "Pause":["Pause","Pausa"],
    "Choose Play here beside a passage below.":["Sélectionnez Écouter ici à côté du passage choisi.","Elija Escuchar aquí junto al pasaje deseado."]};
  const tr=(en,br)=>pt?br:ar?arabic[en]||en:lang==='fr'?translations[en]?.[0]||en:lang==='es'?translations[en]?.[1]||en:otherMessages?.[en]?.[column]||en;
  const make=(tag,cls,text)=>{
    const el=doc.createElement(tag);el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  };
  const clock=time=>{
    const t=Math.max(0,Math.floor(time));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  };
  const digits=s=>String(s).replace(/[٠-٩۰-۹០-៩]/g,k=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹០១២៣៤៥៦៧៨៩'.indexOf(k)%10));
  const clean=s=>digits(s).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const sameText=s=>String(s).normalize('NFC').replace(/\s+/g,' ').trim();
  // The static exports with a policy permit native media but can disallow
  // fetch and object URLs. Preserve the policy and keep both native players.
  const nativeOnly=(!/^https?:$/.test(location.protocol)||!!doc.querySelector('meta[http-equiv="Content-Security-Policy" i]'));
  const source=audio.dataset.readerSrc||audio.getAttribute('src')||audio.querySelector('source')?.getAttribute('src');
  if(!source||!cues.length||!cueWrap)return;
  if(box.hasAttribute('data-allo-seek-ready'))return;
  // Keep a static copy only for pages that can export a bilingual review.
  // A template's inert document avoids fetching a second set of recordings.
  const archive=doc.querySelector('[data-allo-bilingual-review]')?doc.createElement('template').content.ownerDocument:null;
  if(archive)Object.defineProperty(box,'__alloInitialReader',{value:archive.importNode(box,true)});
  box.setAttribute('data-allo-seek-ready','');
  if(ui===lang){box.lang=ui;box.dir=rtl?'rtl':'ltr'}
  cueWrap.lang=lang;
  const multiple=doc.querySelectorAll('[data-allo-karaoke="1"] audio').length>1;
  const groupLabel=multiple?box.getAttribute('aria-label')||box.id||'':'';
  const labels=Object.create(null);
  for(const b of trackBtns)labels[b.dataset.kTrack]=b;
  const initial=trackBtns.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.kTrack;
  const natural=trackMap[initial]||trackMap.natural||{
    id:'primary',audioSrc:source,srclang:lang,label:'Read along',
    cues:cues.map(b=>({text:b.querySelector('span:last-child')?.textContent||b.textContent,start:+b.dataset.start,end:+b.dataset.end}))
  };
  if(!natural.cues.length)return;
  const base=natural.cues;
  let live=natural,timing=base,hot=-1,rate=1,request=0,mode=0,objectUrl='',aborter=null;
  let preparing=false,pending=null,loading=false,ownSeek=false;
  const queue=make('div','allo-seek-nav'),field=make('input','allo-seek-search'),go=make('button','allo-seek-go',tr('Play from here','Ouvir daqui'));
  const hint=make('div','allo-seek-hint',tr('Choose any line to start there, or search by word or time.','Escolha uma frase para começar a ouvir ou procure por palavra ou tempo.'));
  const feedback=make('div','allo-seek-message');feedback.setAttribute('role','status');
  const result=make('span','allo-seek-found');result.setAttribute('aria-live','polite');result.setAttribute('aria-atomic','true');
  const download=make('a','allo-seek-download',tr('Download MP3','Baixar MP3'));
  download.href=natural.audioSrc;download.download='';
  const tools=make('div','allo-seek-tools');
  const title=box.querySelector('.allo-karaoke-title'),trackGroup=box.querySelector('.allo-karaoke-tracks'),speedGroup=box.querySelector('.allo-karaoke-speeds');
  for(const e of [tools,trackGroup,speedGroup,audio,box.querySelector('.allo-karaoke-status')])if(e)e.lang=ui;
  if(title&&/^Listen (?:&|and) Read Along(?: \(|$)/i.test(title.textContent)){
    const provider=/\bGemini\b/i.test(title.textContent)?' · Gemini':'';
    title.title=title.textContent;
    title.textContent=tr('Listen and read along','Ouvir e acompanhar')+provider;
    title.lang=ui;
  }
  if(labels.natural)labels.natural.textContent=tr('Natural voice','Voz natural');
  if(labels.accessible)labels.accessible.textContent=tr('Spoken reading cues','Com indicações de leitura');
  trackGroup?.setAttribute('aria-label',tr('Narration mode','Modo de leitura'));
  speedGroup?.setAttribute('aria-label',tr('Playback speed','Velocidade'));
  box.setAttribute('aria-label',groupLabel||title?.textContent||tr('Listen and read along','Ouvir e acompanhar'));
  audio.setAttribute('aria-label',groupLabel||tr('Document narration','Narração do documento'));
  cueWrap.setAttribute('aria-label',tr('Choose a sentence to play','Escolha uma frase para ouvir'));
  if(!cueWrap.id)cueWrap.id=(box.id||'allo-read')+'-sentences';
  field.type='search';field.placeholder=tr('Words or 3:06','Palavra ou 3:06');
  field.setAttribute('aria-label',tr('Search transcript or enter a time in minutes and seconds','Pesquisar na transcrição ou inserir minutos e segundos'));
  if(groupLabel)field.setAttribute('aria-label',field.getAttribute('aria-label')+' · '+groupLabel);
  field.setAttribute('aria-controls',cueWrap.id);
  go.type='button';queue.append(field,go);tools.append(hint,queue,result,feedback);
  cueWrap.before(tools);
  const footer=make('div','allo-seek-links');footer.append(download);
  footer.lang=ui;
  const jump=make('a','allo-seek-skip',tr('Skip transcript','Pular transcrição'));
  footer.id=(box.id||'allo-read')+'-after-transcript';footer.tabIndex=-1;jump.href='#'+footer.id;
  tools.prepend(jump);box.append(footer);
  // Keep the secondary voice, downloads and review controls distinct.
  const bar=doc.querySelector('[data-allo-audio-bar="1"]');
  const other=bar?.querySelector('audio');
  let alternate=null;
  if(other&&other!==audio){
    const savedVoice=archive&&!sameAudio?archive.importNode(bar.closest('details[data-allo-voice-choice]')||bar,true):null;
    for(const a of Array.from(bar.querySelectorAll('a[href]'))){
      if(!/\.mp3(?:$|[?#])/i.test(a.getAttribute('href'))&&!a.closest('audio')){
        if(sameAudio&&/^readalong_[a-z]+\.html/i.test(a.getAttribute('href')))continue;
        footer.append(a);
      }
    }
    if(sameAudio===true)bar.remove();
    else{
      const label=/Piper/i.test(bar.textContent)?tr('Alternative voice · Piper','Voz alternativa · Piper'):tr('Other recording','Outra gravação');
      alternate=bar.closest('details[data-allo-voice-choice]')||make('details','allo-seek-other');alternate.id=box.id?box.id+'-alternative':'allo-seek-alternative';
      if(savedVoice&&!alternate.__alloInitialReader)Object.defineProperty(alternate,'__alloInitialReader',{value:savedVoice});
      const summary=make('summary','',label);summary.lang=ui;
      if(!alternate.contains(bar)){bar.replaceWith(alternate);alternate.append(summary,bar)}else{const link=alternate.querySelector('summary');if(link){link.lang=ui;link.textContent=label}}
      box.after(alternate);
      other.setAttribute('aria-label',label);other.preload='none';
      alternate.addEventListener('toggle',()=>{if(!alternate.open)other.pause()});
      other.addEventListener('play',()=>{pending=null;request++;audio.pause();mark(-1);resetPassage()});
      audio.addEventListener('play',()=>other.pause());
    }
  }
  const show=(text='',error=false)=>{feedback.textContent=text;feedback.classList.toggle('allo-seek-error',error)};
  function mark(i,reveal=false){
    if(hot===i&&!reveal)return;
    if(cues[hot])cues[hot].removeAttribute('aria-current');
    hot=i;
    const el=cues[i];
    if(!el)return;
    el.setAttribute('aria-current','true');
    if(!el.getClientRects().length)return;
    if(!reveal&&((field===doc.activeElement&&field.value&&!following)||cueWrap.matches(':hover')||cueWrap.contains(doc.activeElement)))return;
    const r=el.getBoundingClientRect(),p=cueWrap.getBoundingClientRect();
    if(r.top<p.top||r.bottom>p.bottom)cueWrap.scrollTop+=r.top-p.top-6;
  }
  function position(t,list=timing){
    let lo=0,hi=list.length;
    while(lo<hi){
      let k=Math.floor((lo+hi)/2);
      if(list[k].start<=t+0.001)lo=k+1;else hi=k;
    }
    return Math.max(0,lo-1);
  }
  function align(a,b){
    if(a===b)return a.map((_,i)=>i);
    // Additional spoken cues announce structure. Align the shared sentences in order.
    const indexes=[];let j=0;
    for(const line of a){
      while(j<b.length&&b[j].text.trim()!==line.text.trim())j++;
      if(j>=b.length)return null;
      indexes.push(j++);
    }
    return indexes;
  }
  function translateTime(t,from,to){
    if(t<=0.01)return 0;
    const old=align(base,from),next=align(base,to);
    if(!old||!next)return t*to.at(-1).end/from.at(-1).end;
    const at=position(t,from);
    let n=old.indexOf(at);
    if(n<0){
      n=old.findIndex(k=>k>=at);
      return to[next[n<0?next.length-1:n]].start;
    }
    const a=from[at],b=to[next[n]],percent=(t-a.start)/Math.max(.01,a.end-a.start);
    return b.start+Math.min(1,Math.max(0,percent))*(b.end-b.start);
  }
  function findable(t){
    if(t<.005&&audio.readyState>=1)return true;
    for(let k=0;k<audio.seekable.length;k++){
      if(audio.seekable.start(k)<=t+.001&&audio.seekable.end(k)>=t-.001)return true;
    }
    return false;
  }
  function revoke(){
    aborter?.abort();aborter=null;
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    objectUrl='';preparing=false;
  }
  function applyRate(){
    audio.defaultPlaybackRate=rate;
    audio.playbackRate=rate;
    rates.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.kRate===rate)));
  }
  let playingPassage=null;
  function resetPassage(){
    if(!playingPassage)return;
    const {b,label}=playingPassage;
    b.dataset.playing='false';b.textContent='▶ '+tr('Play here','Ouvir daqui');b.setAttribute('aria-label',label);
    playingPassage=null;
  }
  function errorMessage(msg){
    resetPassage();
    pending=null;ownSeek=false;mark(-1);
    show(msg||tr('Could not start there. Try again or download the MP3.','Não foi possível iniciar nesse ponto. Tente outra vez ou baixe o MP3.'),true);
  }
  async function boundedRecording(response,signal){
    const limit=10*1024*1024;
    const type=response.headers.get('content-type')?.split(';')[0]?.trim()||'';
    const len=Number(response.headers.get('content-length'));
    if(response.status!==200||len>limit||!/^(audio\/mpeg|audio\/mp3|application\/octet-stream)$/i.test(type))throw Error('Unexpected recording response');
    const r=response.body?.getReader();
    if(!r&&!(len>0))throw Error('Cannot determine recording size');
    if(!r)return response.blob();
    const parts=[];let size=0;
    try{
      for(;;){
        const chunk=await r.read();if(chunk.done)break;
        size+=chunk.value.byteLength;
        if(size>limit||signal.aborted){await r.cancel();throw Error('Aborted recording')}
        parts.push(chunk.value);
      }
    }finally{r.releaseLock()}
    if(!size)throw Error('Empty recording');
    return new Blob(parts,{type:'audio/mpeg'});
  }
  async function fetchRecording(record,signal){
    const href=new URL(record.audioSrc,doc.baseURI);
    const allowed=href.origin===location.origin&&!href.username&&!href.password;
    if(!/^https?:$/.test(href.protocol)||!allowed||typeof fetch!=='function')throw Error('Recording unavailable');
    const res=await fetch(href,{signal,credentials:'same-origin',redirect:'error',referrerPolicy:'no-referrer'});
    const blob=await boundedRecording(res,signal);
    if(!blob.size||blob.size>10*1024*1024)throw Error('Invalid recording size');
    if(signal.aborted)throw Error('Cancelled');
    return blob;
  }
  // A distinct alternative uses its own timeline. Never reuse Gemini timestamps for Piper.
  if(alternate&&!nativeOnly&&(location.protocol.startsWith('http'))){
    let altUrl='',ctrl=null;
    const altState=make('div','allo-seek-message');altState.lang=ui;altState.setAttribute('role','status');
    const altInfo={audioSrc:other.dataset.readerSrc||other.getAttribute('src')||other.querySelector('source')?.getAttribute('src')};
    other.hidden=true;other.removeAttribute('src');other.before(altState);
    const cancel=()=>{if(ctrl)ctrl.abort();ctrl=null;altState.textContent=''};
    alternate.addEventListener('toggle',async()=>{
      if(!alternate.open){cancel();return}
      if(altUrl||ctrl)return;
      const ac=ctrl=new AbortController();
      const timeout=setTimeout(()=>ac.abort(),35000);
      altState.textContent=tr('Loading the other voice…','Carregando a outra voz…');
      try{
        const blob=await fetchRecording(altInfo,ac.signal);
        if(ac!==ctrl||!alternate.open)return;
        altUrl=URL.createObjectURL(blob);other.src=altUrl;other.hidden=false;other.preload='metadata';other.load();
        altState.textContent='';
      }catch(e){
        if(ac===ctrl&&alternate.open){
          // Large files, cross-origin audio and restricted fetch policies
          // may still be playable through the original native control.
          if(altInfo.audioSrc)other.src=altInfo.audioSrc;
          other.hidden=false;other.preload='metadata';other.load();
          altState.textContent=tr('Use the MP3 link to listen offline.','Baixe o MP3 para ouvir sem conexão.');
        }
      }finally{
        clearTimeout(timeout);if(ac===ctrl)ctrl=null;
      }
    });
    other.addEventListener('error',()=>{
      if(!altUrl)return;
      URL.revokeObjectURL(altUrl);altUrl='';other.hidden=true;other.removeAttribute('src');
      altState.textContent=tr('Use the MP3 link to listen offline.','Baixe o MP3 para ouvir sem conexão.');
    });
    window.addEventListener('pagehide',e=>{if(!e.persisted){cancel();if(altUrl)URL.revokeObjectURL(altUrl)}});
  }
  // Never use the primary transcript times for the other recording.
  if(alternate){
    const row=make('div','allo-seek-nav allo-seek-other-time'),label=make('label','allo-seek-clock-label',tr('Start at','Começar em'));
    const field2=make('input','allo-seek-clock'),button=make('button','allo-seek-alt-go',tr('Play from here','Ouvir daqui'));
    const note=make('div','allo-seek-message');note.setAttribute('role','status');note.lang=ui;
    row.lang=ui;row.dir=rtl?'rtl':'ltr';field2.type='text';field2.dir='ltr';field2.placeholder='1:30';
    field2.id=(box.id||'allo-read')+'-other-time';label.htmlFor=field2.id;
    field2.setAttribute('aria-label',tr('Start at, minutes and seconds','Começar em, minutos e segundos'));
    field2.autocomplete='off';button.type='button';row.append(label,field2,button);
    other.after(row,note);
    let goal=null,limit=0,epoch=0;
    const cancel=()=>{epoch++;clearTimeout(limit);goal=null;note.textContent=''};
    function available(){
      const ready=alternate.open&&!other.hidden&&!other.error&&other.readyState>=1&&Number.isFinite(other.duration)&&other.duration>0;
      button.disabled=field2.disabled=!ready;
      row.setAttribute('aria-busy',String(alternate.open&&!ready&&!other.error));
      return ready;
    }
    function fail(){
      cancel();other.pause();
      note.textContent=tr('Could not start there. Try again or download the MP3.','Não foi possível iniciar nesse ponto. Tente outra vez ou baixe o MP3.');
    }
    function playNow(){
      if(goal==null||other.seeking)return;
      if(!available()||Math.abs(other.currentTime-goal)>.35){fail();return}
      const t=goal,requestId=epoch;goal=null;clearTimeout(limit);
      other.play().then(()=>{
        if(epoch===requestId&&alternate.open)note.textContent=tr('Position ','Posição ')+clock(t);
      }).catch(()=>{
        if(epoch===requestId&&alternate.open)note.textContent=tr('Press Play to continue at ','Pressione Reproduzir para continuar em ')+clock(t);
      });
    }
    function start(t){
      cancel();
      if(!available())return;
      if(!Number.isFinite(t)||t<0||t>=other.duration){
        note.textContent=tr('Enter minutes and seconds before ','Insira minutos e segundos antes de ')+clock(other.duration)+'.';
        return;
      }
      field2.value=clock(t);pending=null;request++;audio.pause();other.pause();resetPassage();
      if(t>0&&!Array.from({length:other.seekable.length},(_,i)=>i).some(i=>
        other.seekable.start(i)<=t+.001&&other.seekable.end(i)>=t-.001)){fail();return}
      goal=t;limit=setTimeout(fail,8000);
      try{other.currentTime=t;playNow()}catch(_){fail()}
    }
    const pick=()=>{
      const z=digits(field2.value.trim()).match(/^(\d{1,4}):([0-5]\d)$/);
      start(z?+z[1]*60+Number(z[2]):field2.value.trim()?NaN:0);
    };
    button.addEventListener('click',pick);
    field2.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();pick()}});
    field2.addEventListener('input',()=>{note.textContent=''});
    other.addEventListener('seeked',playNow);
    for(const name of ['loadedmetadata','durationchange','canplay','emptied','error'])other.addEventListener(name,available);
    alternate.addEventListener('toggle',()=>{
      if(!alternate.open)cancel();
      else if(nativeOnly&&other.readyState===0){other.preload='metadata';other.load()}
      available();
    });
    audio.addEventListener('play',cancel);available();
  }
  async function localCopy(){
    if(preparing||objectUrl)return;
    if(nativeOnly){
      if(pending&&audio.readyState>=2)errorMessage();
      return;
    }
    const epoch=mode,ac=new AbortController();
    aborter=ac;preparing=true;
    const timeout=setTimeout(()=>ac.abort(),35000);
    show(tr('Preparing audio so you can choose any passage…','Preparando o áudio para ouvir de qualquer ponto…'));
    try{
      const blob=await fetchRecording(live,ac.signal);
      if(epoch!==mode)return;
      if(ac.signal.aborted)throw Error('Timeout');
      objectUrl=URL.createObjectURL(blob);
      if(!pending&&(audio.currentTime>0||!audio.paused))pending={t:audio.currentTime,play:!audio.paused,seq:++request};
      audio.pause();loading=true;
      audio.src=objectUrl;audio.hidden=false;audio.load();applyRate();
    }catch(_){
      if(epoch===mode){
        if(pending)errorMessage();
        else show(tr('Seeking is unavailable. Retry a line or use the MP3 download.','Não foi possível avançar. Selecione uma frase ou baixe o MP3.'),true);
      }
    }finally{
      clearTimeout(timeout);
      if(epoch===mode){preparing=false;aborter=null;}
    }
  }
  function proceed(){
    if(loading||preparing||!pending||audio.readyState<1)return;
    const job=pending;
    if(!findable(job.t)){
      if(objectUrl){if(audio.readyState>=3)errorMessage();return;}
      localCopy();return;
    }
    const want=job.t;
    if(!job.sent){
      job.sent=true;ownSeek=true;
      try{audio.currentTime=want}catch(_){errorMessage();return;}
    }
    if(audio.seeking)return;
    ownSeek=false;
    if(Math.abs(audio.currentTime-want)>.35){
      if(!objectUrl){job.sent=false;localCopy();return}
      errorMessage();return;
    }
    pending=null;
    // A search narrows the choices. Restore the surrounding lines only after a
    // successful jump, without stealing focus or clearing a newer search.
    const current=job.query===field.value&&job.filterId===filterId;
    if(current&&job.query){
      for(const btn of cues){(btn.closest('.allo-karaoke-row')||btn).hidden=false;btn.hidden=false}
      following=true;result.textContent='';
      target=want;updateStart();go.textContent=playAt(want);
    }
    mark(position(want),current);
    if(job.play){
      audio.play().then(()=>{
        if(job.seq===request)show();
      }).catch(()=>{
        if(job.seq===request)resetPassage();
        if(job.seq===request)show(tr('Press Play to continue at ','Pressione Reproduzir para continuar em ')+clock(want)+'.');
      });
    }else show();
    say(tr('Position ','Posição ')+clock(want));
  }
  const selectPanel=()=>{if(multiple)box.dispatchEvent(new CustomEvent('allo-seek-narration-choice',{bubbles:true}))};
  if(multiple){
    doc.addEventListener('allo-seek-narration-choice',event=>{
      if(event.target===box)return;
      pending=null;ownSeek=false;request++;audio.pause();resetPassage();
    });
    audio.addEventListener('play',()=>{if(!audio.paused)selectPanel()});
  }
  function seek(t,play=true){
    if(!Number.isFinite(t)||t<0||t>=timing.at(-1).end)return;
    if(play)selectPanel();
    resetPassage();if(other&&!other.paused)other.pause();if(!audio.paused)audio.pause();
    pending={t,play,seq:++request,query:field.value,filterId};
    if(audio.error){loading=true;audio.load();return;}
    if(!audio.readyState){
      if(audio.networkState!==2)audio.load();
      // Before metadata, set the native default playback position. Keep the
      // request pending. Only announce after the actual media clock agrees.
      try{audio.currentTime=t;if(audio.currentTime===t)mark(position(t),true)}catch(_){}
    }
    proceed();
  }
  function ready(){
    if(audio.readyState<1)return;
    loading=false;applyRate();
    if(!preparing)show();
    if(!nativeOnly&&location.protocol.startsWith('http')&&!objectUrl&&(!audio.paused||pending)&&!findable(Math.min(1,audio.duration/2)))localCopy();
    proceed();
  }
  audio.dataset.readerSrc=live.audioSrc;
  audio.addEventListener('loadedmetadata',ready);
  audio.addEventListener('canplay',proceed);
  audio.addEventListener('play',()=>{if(!nativeOnly&&audio.readyState>=1&&!objectUrl&&!findable(Math.min(1,audio.duration/2)))localCopy()});
  audio.addEventListener('seeked',()=>{ownSeek=false;proceed();if(!pending)mark(position(audio.currentTime))});
  audio.addEventListener('timeupdate',()=>{
    if((!pending||!audio.readyState)&&!loading&&!ownSeek&&!audio.ended)mark(position(audio.currentTime));
  });
  audio.addEventListener('pause',()=>{if(audio.paused&&!pending&&!loading)resetPassage()});
  audio.addEventListener('ended',()=>{mark(-1);resetPassage()});
  audio.addEventListener('error',()=>{
    if(objectUrl){
      revoke();audio.pause();audio.preload='none';audio.src=live.audioSrc;
    }
    errorMessage(tr('Recording unavailable. Try the download or the other voice.','Gravação indisponível. Tente baixar o MP3 ou usar a outra voz.'));
  });
  audio.addEventListener('ratechange',()=>{
    if(!loading&&audio.readyState&&audio.playbackRate!==rate){
      rate=audio.playbackRate;
      rates.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.kRate===rate)));
    }
  });
  rates.forEach(rb=>rb.addEventListener('click',()=>{
    rate=+rb.dataset.kRate;applyRate();
    say(tr('Playback speed ','Velocidade ')+rb.textContent);
  }));
  window.addEventListener('pagehide',e=>{if(!e.persisted){mode++;revoke()}});
  let target=null,filterId=0,following=false;
  const playAt=t=>tr('Play at ','Ouvir em ')+clock(t);
  let startAt,readout;
  {
    const row=make('div','allo-seek-before-play'),name=make('label','',tr('Choose a start time','Escolha onde começar'));
    row.lang=ui;row.dir=rtl?'rtl':'ltr';
    startAt=make('input','allo-seek-position');
    startAt.type='range';startAt.min='0';startAt.step='1';
    startAt.id=(box.id||'allo-read')+'-start';name.htmlFor=startAt.id;
    // Keep the accessible name available when the reader starts collapsed.
    startAt.setAttribute('aria-label',name.textContent);
    startAt.setAttribute('aria-controls',cueWrap.id);
    readout=make('span','allo-seek-now');readout.dir='ltr';readout.setAttribute('aria-hidden','true');
    row.append(name,readout,startAt);audio.after(row);
    startAt.addEventListener('input',()=>{
      field.value=clock(+startAt.value);
      field.dispatchEvent(new Event('input',{bubbles:true}));
    });
    // Dragging previews a position. Committing also cues the native Play
    // control, without starting a paused recording or restarting the page.
    startAt.addEventListener('change',()=>seek(+startAt.value,pending?.play??!audio.paused));
    startAt.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();seek(+startAt.value)}});
  }
  function updateStart(){
    if(!startAt)return;
    const end=timing.at(-1).end,max=Math.max(0,Math.ceil(end)-1);
    startAt.max=String(max);startAt.value=String(Math.min(max,Math.floor(target||0)));
    const now=clock(+startAt.value);
    readout.textContent=now+' / '+clock(end);
    startAt.setAttribute('aria-valuetext',now+tr(' of ',' de ')+clock(end));
  }
  function filter(){
    following=false;filterId++;
    const q=digits(field.value.trim()),parts=q.match(/^(\d{1,4}):([0-5]\d)$/);
    const val=clean(q),exact=parts?+parts[1]*60+Number(parts[2]):null;
    const looksTime=/^\d{1,6}:\d*$/.test(q);
    const invalid=looksTime&&(!parts||exact>=timing.at(-1).end);
    const at=parts?position(exact):-1;
    let hits=0;target=null;
    cues.forEach((btn,k)=>{
      const line=timing[k];
      const found=!invalid&&(parts?(k===at&&exact<timing.at(-1).end):(!val||clean(line.text).includes(val)));
      (btn.closest('.allo-karaoke-row')||btn).hidden=!found;
      btn.hidden=!found;
      if(found){hits++;if(target==null)target=parts?exact:line.start;}
    });
    if(!q)target=0;
    go.disabled=target==null;go.textContent=parts&&target!=null?playAt(target):q?tr('Play result','Ouvir resultado'):tr('Play from start','Ouvir do início');
    updateStart();
    result.textContent=!q?'':invalid?tr('Enter a time before ','Insira um tempo anterior a ')+clock(timing.at(-1).end)+' (m:ss).':!hits?tr('No match. Try another word or time.','Nenhum resultado. Tente outra palavra ou outro tempo.'):hits+tr(' of ',' de ')+cues.length;
    cueWrap.scrollTop=0;
  }
  field.addEventListener('input',filter);
  field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(target!=null)seek(target)}});
  go.addEventListener('click',()=>{if(target!=null)seek(target)});
  cueWrap.addEventListener('click',e=>{
    const b=e.target.closest('.allo-karaoke-cue');
    if(b&&cueWrap.contains(b)&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      e.preventDefault();seek(+b.dataset.start);
    }
  });
  cueWrap.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.matches('a.allo-karaoke-cue')){e.preventDefault();e.target.click()}
  });
  function buildList(){
    const frag=doc.createDocumentFragment();
    cues=timing.map(c=>{
      const b=make('button','allo-karaoke-cue');b.type='button';b.dataset.start=c.start;b.dataset.end=c.end;
      const time=make('span','allo-karaoke-time',clock(c.start));time.dir='ltr';b.append(time,make('span','',c.text));
      frag.append(b);return b;
    });
    cueWrap.replaceChildren(frag);hot=-1;
    replaceReviewCues(cues);filter();
  }
  trackBtns.forEach(tb=>tb.addEventListener('click',()=>{
    const info=trackMap[tb.dataset.kTrack];
    if(!info?.cues?.length||live===info)return;
    if(following)field.value='';
    const oldTime=pending?.t??audio.currentTime;
    const start=translateTime(oldTime,timing,info.cues);
    const resume=pending?.play??!audio.paused;
    mode++;request++;pending=null;ownSeek=false;loading=true;resetPassage();audio.pause();revoke();
    live=info;timing=live.cues;download.href=live.audioSrc;
    audio.src=live.audioSrc;
    audio.dataset.readerSrc=live.audioSrc;
    const sub=audio.querySelector('track');
    if(live.vttSrc){
      const captions=sub||doc.createElement('track');
      captions.kind='captions';captions.default=true;captions.src=live.vttSrc;
      captions.srclang=live.srclang;captions.label=live.trackLabel;
      if(!sub)audio.append(captions);
    }else sub?.remove();
    trackBtns.forEach(b=>b.setAttribute('aria-pressed',String(b===tb)));
    buildList();audio.load();applyRate();
    if(start>0||resume)pending={t:start,play:resume,seq:request};
    show();
    say(tb.textContent);
  }));
  // A review point preselects a time. Following a link must never autoplay.
  const positionInfo=new URLSearchParams(location.search);
  const linkedPlayer=!multiple||!!box.id&&location.hash==='#'+encodeURIComponent(box.id);
  if(linkedPlayer&&positionInfo.get('track')==='accessible'&&labels.accessible)labels.accessible.click();
  const atTime=positionInfo.get('at');
  const requested=atTime&&/^\d{1,5}(?:\.\d{1,3})?$/.test(atTime)&&+atTime<timing.at(-1).end?+atTime:null;
  if(requested!=null&&linkedPlayer)field.value=clock(requested);
  filter();
  if(audio.readyState>=1)ready();
  if(requested!=null&&linkedPlayer){
    // Cue boundaries are fractional. Keep the exact position, even though
    // the human-readable time field displays only minutes and seconds.
    target=requested;go.disabled=false;go.textContent=playAt(requested);updateStart();
    seek(requested,false);
  }
  // Offer a start button only when we can match a heading or paragraph exactly.
  const body=box.closest('main')||(!multiple&&!box.closest('details,aside,nav')&&doc.querySelectorAll('main').length===1?doc.querySelector('main'):null);
  if(body){
    const blocks=Array.from(body.querySelectorAll('h2,h3,h4,h5,h6,p,li,blockquote,figcaption')).filter(b=>
      !b.closest('[data-allo-karaoke],[data-allo-audio-bar],[data-allo-review-banner],nav,aside,.review-banner,table,header,details')&&
      !b.querySelector('h1,h2,h3,h4,h5,h6,p,li,button,select,textarea,input,a,table,ol,ul,details')&&clean(b.textContent).length>=6);
    const starts=new Map();let from=0;
    for(const block of blocks){
      const key=sameText(block.textContent);let found=-1;
      for(let i=from;i<base.length;i++){
        let first=sameText(base[i].text);
        if(!first||!(key===first||key.startsWith(first+' ')))continue;
        let value=first;
        for(let j=i+1;j<base.length&&key.startsWith(value+' ')&&value.length<key.length;j++)value+=' '+sameText(base[j].text);
        if(value===key){found=i;break;}
      }
      if(found<0)continue;
      from=found+1;starts.set(block,{i:found,phrase:key});
    }
    if(starts.size){
      const showLinks=make('button','allo-seek-text-switch',tr('Play from the document','Ouvir a partir do texto'));
      showLinks.type='button';showLinks.setAttribute('aria-pressed','false');
      footer.prepend(showLinks);
      const chooser=make('select','allo-seek-select');
      chooser.setAttribute('aria-label',tr('Choose a section','Escolher uma seção'));
      const label=make('option','',tr('Choose a section…','Escolha uma seção…'));label.value='';chooser.append(label);
      let options=0;
      for(const [block,{i}] of starts){
        const name=block.textContent.trim().slice(0,106);
        if(/^H[2-6]$/.test(block.tagName)){
          const o=make('option','',clock(base[i].start)+'  '+name);o.value=String(i);chooser.append(o);options++;
        }
      }
      const updateChoice=()=>{
        const ids=align(base,timing);
        chooser.disabled=!ids;
        if(!ids){chooser.value='';return;}
        for(const o of Array.from(chooser.options).slice(1)){
          const j=ids[+o.value];
          o.textContent=clock(timing[j].start)+'  '+o.textContent.replace(/^\d+:\d+\s+/,'');
        }
        if(chooser.value!==''){
          target=timing[ids[+chooser.value]].start;
          updateStart();
        }
      };
      if(options){
        queue.prepend(chooser);updateChoice();
        chooser.addEventListener('change',()=>{
          field.value='';filter();updateChoice();
          if(chooser.value!==''){
            go.textContent=tr('Play section','Ouvir seção');
            seek(target,pending?.play??!audio.paused);
          }
        });
        field.addEventListener('input',()=>{chooser.value=''});
        trackBtns.forEach(tb=>tb.addEventListener('click',()=>{
          updateChoice();if(chooser.value!=='')go.textContent=tr('Play section','Ouvir seção');
        }));
      }
      showLinks.addEventListener('click',()=>{
        const on=showLinks.getAttribute('aria-pressed')!=='true';
        showLinks.setAttribute('aria-pressed',String(on));body.querySelectorAll('.allo-seek-passage').forEach(b=>b.remove());
        if(!on)return;
        for(const [block,{i,phrase}] of starts){
          // Recheck after wording edits. Playback should only be offered for
          // the text we matched, including inside a list item.
          if(sameText(block.textContent)!==phrase)continue;
          const b=make('button','allo-seek-passage','▶ '+tr('Play here','Ouvir daqui'));
          b.type='button';b.lang=ui;
          const passageLanguage=(block.closest('[lang]')?.lang||lang).toLowerCase().split('-')[0];
          const sameLanguage=passageLanguage===ui;
          b.setAttribute('aria-label',tr('Play here, ','Ouvir daqui, ')+(sameLanguage?Array.from(block.textContent.trim()).slice(0,100).join(''):clock(base[i].start)));
          b.addEventListener('click',()=>{
            if(b.dataset.playing==='true'){
              pending=null;request++;audio.pause();resetPassage();return;
            }
            const start=translateTime(base[i].start,base,timing);
            seek(start);
            if(!pending&&audio.paused)return;
            playingPassage={b,label:b.getAttribute('aria-label')};
            b.dataset.playing='true';b.textContent=tr('Pause','Pausar');b.setAttribute('aria-label',b.textContent);
          });
          if(block.tagName==='LI')block.prepend(b);
          else block.before(b);
        }
        say(tr('Choose Play here beside a passage below.','Selecione Ouvir daqui junto ao trecho desejado.'));
      });
    }
  }
}
if(typeof module!=='undefined'&&module.exports)module.exports=setupReader;
