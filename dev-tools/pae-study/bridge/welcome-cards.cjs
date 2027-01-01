'use strict';

// A local print and language selection tool. Take the invitations from the tested
// guide across all 16 supported languages.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const read = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8').replace(/\r\n/g, '\n');
const sha = body => createHash('sha256').update(body).digest('base64');

// Localized copy for the two learner-facing back-of-card companion guides
// across all 16 PAE languages. Markers like {{...}} are rendered safely via
// <bdi dir="ltr" lang="en"> using textContent so English phone OS labels and
// the PAE street address stay legible inside RTL layouts (ar, ps, fa).
const COMPANION_CARDS_I18N = {
  en: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Phone Shortcut',
      heading: 'Save to Home Screen (3 steps)',
      subtitle: 'Keep English practice one tap away on your phone. Works with no app store and no login.',
      iphoneSteps: [
        { title: 'Tap Share', detail: 'Open the link in Safari, then tap the Share icon (box with up arrow) at the bottom.' },
        { title: 'Add to Home Screen', detail: 'Scroll down the menu and tap “Add to Home Screen”.' },
        { title: 'Tap Add', detail: 'Tap “Add” at the top right. Tap the AlloFlow icon anytime to practice.' }
      ],
      androidSteps: [
        { title: 'Tap the ⋮ Menu', detail: 'Open the link in Chrome, then tap the 3-dot menu (⋮) in the top corner.' },
        { title: 'Add to Home screen', detail: 'Tap “Add to Home screen” (or “Install app”).' },
        { title: 'Tap Add', detail: 'Tap “Add” to place the AlloFlow icon on your home screen.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Intake Information',
      heading: 'While You Wait for PAE',
      hoursTitle: 'Location & Hours',
      bringTitle: 'When PAE Calls — What to Bring',
      contactTitle: 'Keep Contact Info Updated',
      practiceTitle: 'Practice on Your Own Schedule',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Check posted Learning Lab hours or call the front desk.',
      bring: 'Photo ID (if you have one), proof of Portland address (if available), and notes on your weekly schedule.',
      contact: 'Tell the PAE front desk if your phone number or address changes so we can reach you when a class seat opens.',
      practice: 'Use the QR code on the front to try short English, math, job, or citizenship lessons on your phone anytime.',
      voluntary: 'Optional & private: AlloFlow is free and voluntary. Using it does not change your place on the PAE waitlist, and PAE does not track your phone.',
      customNoteLabel: 'Program note'
    }
  },
  pt: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Atalho no celular',
      heading: 'Salvar na tela inicial (3 passos)',
      subtitle: 'Deixe a prática de inglês a um toque no seu celular. Funciona sem loja de aplicativos e sem login.',
      iphoneSteps: [
        { title: 'Toque em Compartilhar', detail: 'Abra o link no Safari e toque no ícone Compartilhar (“Share”, quadrado com seta para cima) na parte inferior.' },
        { title: 'Adicionar à Tela de Início', detail: 'Role o menu para baixo e toque em “Add to Home Screen”.' },
        { title: 'Toque em Adicionar', detail: 'Toque em “Add” no canto superior direito. Toque no ícone AlloFlow quando quiser praticar.' }
      ],
      androidSteps: [
        { title: 'Toque no menu ⋮', detail: 'Abra o link no Chrome e toque no menu de 3 pontos (⋮) no canto superior.' },
        { title: 'Adicionar à tela inicial', detail: 'Toque em “Add to Home screen” (ou “Install app”).' },
        { title: 'Toque em Adicionar', detail: 'Toque em “Add” para colocar o ícone AlloFlow na sua tela inicial.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Informações de inscrição',
      heading: 'Enquanto você aguarda o PAE',
      hoursTitle: 'Endereço e horários',
      bringTitle: 'Quando o PAE ligar — o que levar',
      contactTitle: 'Mantenha seu contato atualizado',
      practiceTitle: 'Pratique no seu próprio horário',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Confira os horários do Learning Lab ou ligue para a recepção.',
      bring: 'Documento com foto (se tiver), comprovante de endereço em Portland (se disponível) e anotações sobre seus horários livres na semana.',
      contact: 'Avise a recepção do PAE se seu telefone ou endereço mudar para podermos avisar quando abrir uma vaga.',
      practice: 'Use o código QR na frente para fazer lições curtas de inglês, matemática, trabalho ou cidadania no celular a qualquer hora.',
      voluntary: 'Opcional e privado: o AlloFlow é gratuito e voluntário. Usá-lo não muda seu lugar na lista de espera do PAE, e o PAE não rastreia seu celular.',
      customNoteLabel: 'Nota do programa'
    }
  },
  fr: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Raccourci téléphone',
      heading: 'Ajouter à l’écran d’accueil (3 étapes)',
      subtitle: 'Gardez la pratique d’anglais à portée de doigt sur votre téléphone. Fonctionne sans boutique d’applications ni compte.',
      iphoneSteps: [
        { title: 'Appuyez sur Partager', detail: 'Ouvrez le lien dans Safari, puis appuyez sur l’icône Partager (« Share », carré avec flèche vers le haut) en bas.' },
        { title: 'Ajouter sur l’écran d’accueil', detail: 'Faites défiler le menu vers le bas et appuyez sur « Add to Home Screen ».' },
        { title: 'Appuyez sur Ajouter', detail: 'Appuyez sur « Add » en haut à droite. Touchez l’icône AlloFlow à tout moment pour pratiquer.' }
      ],
      androidSteps: [
        { title: 'Appuyez sur le menu ⋮', detail: 'Ouvrez le lien dans Chrome, puis appuyez sur le menu à 3 points (⋮) dans le coin supérieur.' },
        { title: 'Ajouter à l’écran d’accueil', detail: 'Appuyez sur « Add to Home screen » (ou « Install app »).' },
        { title: 'Appuyez sur Ajouter', detail: 'Appuyez sur « Add » pour placer l’icône AlloFlow sur votre écran d’accueil.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Informations d’accueil',
      heading: 'En attendant votre place au PAE',
      hoursTitle: 'Adresse et horaires',
      bringTitle: 'Quand le PAE vous appelle — quoi apporter',
      contactTitle: 'Gardez vos coordonnées à jour',
      practiceTitle: 'Pratiquez à votre rythme',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Consultez les horaires affichés du Learning Lab ou appelez l’accueil.',
      bring: 'Une pièce d’identité avec photo (si vous en avez une), un justificatif d’adresse à Portland (si disponible) et vos disponibilités de la semaine.',
      contact: 'Prévenez l’accueil du PAE si votre numéro de téléphone ou votre adresse change afin que nous puissions vous joindre lorsqu’une place se libère.',
      practice: 'Utilisez le code QR au recto pour essayer de courtes leçons d’anglais, de maths, d’emploi ou de citoyenneté sur votre téléphone à tout moment.',
      voluntary: 'Facultatif et privé : AlloFlow est gratuit et volontaire. L’utiliser ne change pas votre place sur la liste d’attente du PAE, et le PAE ne suit pas votre téléphone.',
      customNoteLabel: 'Note du programme'
    }
  },
  ar: {
    home: {
      eyebrow: '{{AlloFlow}} · مركز التعلّم · اختصار الهاتف',
      heading: 'الحفظ على الشاشة الرئيسية (3 خطوات)',
      subtitle: 'اجعل التدرّب على الإنجليزية بلمسة واحدة على هاتفك. يعمل بدون متجر تطبيقات وبدون تسجيل دخول.',
      iphoneSteps: [
        { title: 'اضغط على مشاركة ({{“Share”}})', detail: 'افتح الرابط في {{Safari}}، ثم اضغط على أيقونة المشاركة {{“Share”}} (مربع بسهم للأعلى) في الأسفل.' },
        { title: 'إضافة إلى الشاشة الرئيسية', detail: 'مرّر القائمة لأسفل واضغط على {{“Add to Home Screen”}}.' },
        { title: 'اضغط على إضافة ({{“Add”}})', detail: 'اضغط على {{“Add”}} في الزاوية العليا. المس أيقونة {{AlloFlow}} في أي وقت للتدرّب.' }
      ],
      androidSteps: [
        { title: 'اضغط على القائمة (⋮)', detail: 'افتح الرابط في {{Chrome}}، ثم اضغط على قائمة النقاط الثلاث (⋮) في الزاوية العليا.' },
        { title: 'إضافة إلى الشاشة الرئيسية', detail: 'اضغط على {{“Add to Home screen”}} (أو {{“Install app”}}).' },
        { title: 'اضغط على إضافة ({{“Add”}})', detail: 'اضغط على {{“Add”}} لوضع أيقونة {{AlloFlow}} على شاشتك الرئيسية.' }
      ]
    },
    waitlist: {
      eyebrow: 'بورتلاند لتعليم الكبار ({{PAE}}) · معلومات التسجيل',
      heading: 'أثناء انتظارك لمقعد في {{PAE}}',
      hoursTitle: 'الموقع وساعات العمل',
      bringTitle: 'عندما يتصل بك {{PAE}} — ما الذي تحضره',
      contactTitle: 'حافظ على تحديث بيانات الاتصال',
      practiceTitle: 'تدرّب حسب وقتك',
      hours: '{{Portland Adult Education · 14 Locust St, Portland, ME}} · راجع ساعات عمل مركز التعلّم المعلنة أو اتصل بمكتب الاستقبال.',
      bring: 'بطاقة هوية بصورة (إن وُجدت)، وإثبات عنوان في بورتلاند (إن توفّر)، وملاحظات حول جدولك الأسبوعي.',
      contact: 'أخبر مكتب الاستقبال في {{PAE}} إذا تغيّر رقم هاتفك أو عنوانك حتى نتمكّن من التواصل معك عند توفّر مقعد في الصف.',
      practice: 'استخدم رمز الاستجابة السريعة ({{QR}}) على الوجه الأمامي لتجربة دروس قصيرة في الإنجليزية أو الرياضيات أو العمل أو الجنسية على هاتفك في أي وقت.',
      voluntary: 'اختياري وخاص: تطبيق {{AlloFlow}} مجاني وتطوعي. استخدامه لا يغيّر دورك في قائمة الانتظار لدى {{PAE}}، ولا يتتبّع {{PAE}} هاتفك.',
      customNoteLabel: 'ملاحظة البرنامج'
    }
  },
  so: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Gaabin Taleefan',
      heading: 'Ku kaydi Shaashadda Hore (3 tallaabo)',
      subtitle: 'Ku hay tababarka Ingiriisiga hal taabasho taleefankaaga. Waxay ku shaqeysaa iyadoo aan lahayn dukaan app iyo galitaan toona.',
      iphoneSteps: [
        { title: 'Taabo Wadaag (“Share”)', detail: 'Ku fur xiriiriyaha Safari, ka dibna taabo astaanta Share (“Share”, sanduuq leh fallaar kor u jeedda) ee hoose.' },
        { title: 'Ku dar Shaashadda Hore', detail: 'Hoos u soco liiska oo taabo “Add to Home Screen”.' },
        { title: 'Taabo Ku dar (“Add”)', detail: 'Taabo “Add” ee geeska sare ee midig. Taabo astaanta AlloFlow wakhti kasta si aad u tababarato.' }
      ],
      androidSteps: [
        { title: 'Taabo liiska ⋮', detail: 'Ku fur xiriiriyaha Chrome, ka dibna taabo liiska 3-da dhibcood (⋮) ee geeska sare.' },
        { title: 'Ku dar shaashadda hore', detail: 'Taabo “Add to Home screen” (ama “Install app”).' },
        { title: 'Taabo Ku dar (“Add”)', detail: 'Taabo “Add” si aad astaanta AlloFlow ugu dhigto shaashaddaada hore.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Macluumaadka Isdiiwaangelinta',
      heading: 'Inta Aad Sugayso PAE',
      hoursTitle: 'Goobta iyo Saacadaha',
      bringTitle: 'Marka PAE Ku Soo Wacdo — Waxa La Keeno',
      contactTitle: 'Cusboonaysii Xogtaada Xiriirka',
      practiceTitle: 'Ku Tababaro Wakhtigaaga',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Eeg saacadaha Learning Lab ee ku dheggan ama wac miiska hore.',
      bring: 'Aqoonsi sawir leh (haddii aad hayso), caddayn cinwaanka Portland (haddii la heli karo), iyo qoraal ku saabsan jadwalkaaga toddobaadlaha ah.',
      contact: 'U sheeg miiska hore ee PAE haddii lambarkaaga taleefanka ama cinwaankaagu isbeddelo si aan kula soo xiriirno marka kursi fasal bannaanaado.',
      practice: 'Isticmaal koodhka QR ee hore si aad taleefankaaga ugu tijaabiso casharro gaagaaban oo Ingiriisi, xisaab, shaqo, ama muwaadinimo ah wakhti kasta.',
      voluntary: 'Ikhtiyaar iyo asturnaan: AlloFlow waa bilaash oo waa ikhtiyaari. Isticmaalkiisu ma beddelayo kaalintaada liiska sugitaanka PAE, mana la socdo PAE taleefankaaga.',
      customNoteLabel: 'Fiiro gaar ah ee barnaamijka'
    }
  },
  sw: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Njia ya Mkato ya Simu',
      heading: 'Hifadhi kwenye Skrini ya Mwanzo (hatua 3)',
      subtitle: 'Weka mazoezi ya Kiingereza kwa mguso mmoja kwenye simu yako. Inafanya kazi bila duka la programu na bila kuingia.',
      iphoneSteps: [
        { title: 'Gusa Shiriki (“Share”)', detail: 'Fungua kiungo katika Safari, kisha gusa aikoni ya Share (“Share”, kisanduku chenye mshale wa juu) chini.' },
        { title: 'Ongeza kwenye Skrini ya Mwanzo', detail: 'Sogeza chini kwenye menyu kisha gusa “Add to Home Screen”.' },
        { title: 'Gusa Ongeza (“Add”)', detail: 'Gusa “Add” juu kulia. Gusa aikoni ya AlloFlow wakati wowote ili kufanya mazoezi.' }
      ],
      androidSteps: [
        { title: 'Gusa menyu ya ⋮', detail: 'Fungua kiungo katika Chrome, kisha gusa menyu ya nukta 3 (⋮) kwenye kona ya juu.' },
        { title: 'Ongeza kwenye skrini ya mwanzo', detail: 'Gusa “Add to Home screen” (au “Install app”).' },
        { title: 'Gusa Ongeza (“Add”)', detail: 'Gusa “Add” ili kuweka aikoni ya AlloFlow kwenye skrini yako ya mwanzo.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Maelezo ya Kujiandikisha',
      heading: 'Unaposubiri Nafasi ya PAE',
      hoursTitle: 'Mahali na Saa za Kazi',
      bringTitle: 'PAE Itakapopiga Simu — Cha Kuleta',
      contactTitle: 'Sasisha Taarifa Zako za Mawasiliano',
      practiceTitle: 'Fanya Mazoezi kwa Ratiba Yako',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Angalia saa zilizobandikwa za Learning Lab au piga simu mapokezi.',
      bring: 'Kitambulisho chenye picha (kama unacho), uthibitisho wa anwani ya Portland (kama upo), na maelezo ya ratiba yako ya wiki.',
      contact: 'Iambie mapokezi ya PAE ikiwa namba yako ya simu au anwani itabadilika ili tuweze kukupata nafasi ya darasa ikipatikana.',
      practice: 'Tumia msimbo wa QR upande wa mbele kujaribu masomo mafupi ya Kiingereza, hesabu, kazi, au uraia kwenye simu yako wakati wowote.',
      voluntary: 'Hiari na faragha: AlloFlow ni bure na ya hiari. Kuitumia hakubadilishi nafasi yako kwenye orodha ya kusubiri ya PAE, na PAE haifuatilii simu yako.',
      customNoteLabel: 'Dokezo la programu'
    }
  },
  es: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Acceso directo en el teléfono',
      heading: 'Guardar en la pantalla de inicio (3 pasos)',
      subtitle: 'Ten la práctica de inglés a un toque en tu teléfono. Funciona sin tienda de aplicaciones y sin iniciar sesión.',
      iphoneSteps: [
        { title: 'Toca Compartir (“Share”)', detail: 'Abre el enlace en Safari y toca el ícono Compartir (“Share”, cuadro con flecha hacia arriba) abajo.' },
        { title: 'Agregar a la pantalla de inicio', detail: 'Desliza el menú hacia abajo y toca “Add to Home Screen”.' },
        { title: 'Toca Agregar (“Add”)', detail: 'Toca “Add” arriba a la derecha. Toca el ícono de AlloFlow en cualquier momento para practicar.' }
      ],
      androidSteps: [
        { title: 'Toca el menú ⋮', detail: 'Abre el enlace en Chrome y toca el menú de 3 puntos (⋮) en la esquina superior.' },
        { title: 'Agregar a la pantalla de inicio', detail: 'Toca “Add to Home screen” (o “Install app”).' },
        { title: 'Toca Agregar (“Add”)', detail: 'Toca “Add” para colocar el ícono de AlloFlow en tu pantalla de inicio.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Información de inscripción',
      heading: 'Mientras esperas un lugar en PAE',
      hoursTitle: 'Ubicación y horarios',
      bringTitle: 'Cuando PAE te llame — qué traer',
      contactTitle: 'Mantén tus datos actualizados',
      practiceTitle: 'Practica a tu propio horario',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Consulta los horarios del Learning Lab o llama a la recepción.',
      bring: 'Identificación con foto (si tienes), comprobante de dirección en Portland (si está disponible) y notas sobre tu horario semanal.',
      contact: 'Avisa en la recepción de PAE si cambia tu número de teléfono o tu dirección para poder contactarte cuando haya un cupo.',
      practice: 'Usa el código QR del frente para probar lecciones cortas de inglés, matemáticas, empleo o ciudadanía en tu teléfono en cualquier momento.',
      voluntary: 'Opcional y privado: AlloFlow es gratis y voluntario. Usarlo no cambia tu lugar en la lista de espera de PAE, y PAE no rastrea tu teléfono.',
      customNoteLabel: 'Nota del programa'
    }
  },
  ht: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Rakousi sou telefòn',
      heading: 'Sove sou ekran lakay la (3 etap)',
      subtitle: 'Kenbe pratik angle a yon sèl touche sou telefòn ou. Li mache san magazen aplikasyon epi san koneksyon kont.',
      iphoneSteps: [
        { title: 'Peze Pataje (“Share”)', detail: 'Louvri lyen an nan Safari, epi peze ikòn Share (“Share”, kare ak flèch anlè) anba ekran an.' },
        { title: 'Ajoute sou ekran lakay la', detail: 'Desann meni an epi peze “Add to Home Screen”.' },
        { title: 'Peze Ajoute (“Add”)', detail: 'Peze “Add” anwo adwat. Peze ikòn AlloFlow nenpòt lè pou pratike.' }
      ],
      androidSteps: [
        { title: 'Peze meni ⋮ la', detail: 'Louvri lyen an nan Chrome, epi peze meni 3 pwen an (⋮) nan kwen anwo a.' },
        { title: 'Ajoute sou ekran lakay la', detail: 'Peze “Add to Home screen” (oswa “Install app”).' },
        { title: 'Peze Ajoute (“Add”)', detail: 'Peze “Add” pou mete ikòn AlloFlow la sou ekran lakay ou.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Enfòmasyon pou enskripsyon',
      heading: 'Pandan w ap tann PAE',
      hoursTitle: 'Adrès ak lè ouvèti',
      bringTitle: 'Lè PAE rele w — sa pou pote',
      contactTitle: 'Kenbe enfòmasyon kontak ou ajou',
      practiceTitle: 'Pratike selon pwòp orè ou',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Gade lè Learning Lab ki afiche yo oswa rele resepsyon an.',
      bring: 'Kat idantite ak foto (si w genyen), prèv adrès nan Portland (si w genyen), ak nòt sou orè semèn ou.',
      contact: 'Di resepsyon PAE si nimewo telefòn ou oswa adrès ou chanje pou nou ka jwenn ou lè yon plas ouvri nan klas la.',
      practice: 'Sèvi ak kòd QR devan kat la pou eseye ti leson angle, matematik, travay, oswa sitwayènte sou telefòn ou nenpòt lè.',
      voluntary: 'Opsyonèl e prive: AlloFlow gratis epi li sou baz volontè. Sèvi ak li pap chanje plas ou sou lis datant PAE a, epi PAE pa swiv telefòn ou.',
      customNoteLabel: 'Nòt pwogram nan'
    }
  },
  vi: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Lối tắt điện thoại',
      heading: 'Lưu vào Màn hình chính (3 bước)',
      subtitle: 'Giữ bài luyện tiếng Anh chỉ cách một chạm trên điện thoại. Không cần kho ứng dụng và không cần đăng nhập.',
      iphoneSteps: [
        { title: 'Chạm Chia sẻ (“Share”)', detail: 'Mở liên kết trong Safari, rồi chạm biểu tượng Share (“Share”, hình vuông có mũi tên lên) ở phía dưới.' },
        { title: 'Thêm vào Màn hình chính', detail: 'Cuộn xuống trong menu và chạm “Add to Home Screen”.' },
        { title: 'Chạm Thêm (“Add”)', detail: 'Chạm “Add” ở góc trên bên phải. Chạm biểu tượng AlloFlow bất cứ lúc nào để luyện tập.' }
      ],
      androidSteps: [
        { title: 'Chạm menu ⋮', detail: 'Mở liên kết trong Chrome, rồi chạm menu 3 chấm (⋮) ở góc trên.' },
        { title: 'Thêm vào Màn hình chính', detail: 'Chạm “Add to Home screen” (hoặc “Install app”).' },
        { title: 'Chạm Thêm (“Add”)', detail: 'Chạm “Add” để đặt biểu tượng AlloFlow lên màn hình chính của bạn.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Thông tin ghi danh',
      heading: 'Trong lúc chờ lớp tại PAE',
      hoursTitle: 'Địa điểm & Giờ mở cửa',
      bringTitle: 'Khi PAE gọi — Cần mang theo gì',
      contactTitle: 'Giữ thông tin liên hệ luôn cập nhật',
      practiceTitle: 'Tự luyện theo lịch của bạn',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Xem giờ mở cửa của Learning Lab hoặc gọi quầy lễ tân.',
      bring: 'Giấy tờ tùy thân có ảnh (nếu có), giấy chứng minh địa chỉ tại Portland (nếu có), và ghi chú lịch trống hằng tuần của bạn.',
      contact: 'Báo cho quầy lễ tân PAE nếu số điện thoại hoặc địa chỉ của bạn thay đổi để chúng tôi liên hệ khi có chỗ trong lớp.',
      practice: 'Dùng mã QR ở mặt trước để thử các bài học ngắn về tiếng Anh, toán, việc làm hoặc quốc tịch trên điện thoại bất cứ lúc nào.',
      voluntary: 'Tự nguyện & riêng tư: AlloFlow miễn phí và không bắt buộc. Việc sử dụng không làm thay đổi thứ tự danh sách chờ PAE, và PAE không theo dõi điện thoại của bạn.',
      customNoteLabel: 'Ghi chú của chương trình'
    }
  },
  zh: {
    home: {
      eyebrow: 'AlloFlow · 学习室（Learning Lab）· 手机快捷方式',
      heading: '添加到主屏幕（3 步）',
      subtitle: '在手机上一点即可练习英语。无需应用商店，也无需登录。',
      iphoneSteps: [
        { title: '轻点分享（“Share”）', detail: '在 Safari 中打开链接，然后轻点底部的分享图标（“Share”，带向上箭头的方框）。' },
        { title: '添加到主屏幕', detail: '向下滑动菜单，轻点 “Add to Home Screen”。' },
        { title: '轻点添加（“Add”）', detail: '轻点右上角的 “Add”。以后随时轻点 AlloFlow 图标即可练习。' }
      ],
      androidSteps: [
        { title: '轻点 ⋮ 菜单', detail: '在 Chrome 中打开链接，然后轻点右上角的三点菜单（⋮）。' },
        { title: '添加到主屏幕', detail: '轻点 “Add to Home screen”（或 “Install app”）。' },
        { title: '轻点添加（“Add”）', detail: '轻点 “Add”，将 AlloFlow 图标添加到你的主屏幕。' }
      ]
    },
    waitlist: {
      eyebrow: '波特兰成人教育中心（PAE）· 报名信息',
      heading: '等候 PAE 课程期间',
      hoursTitle: '地点与开放时间',
      bringTitle: 'PAE 致电时 — 需携带物品',
      contactTitle: '及时更新联系方式',
      practiceTitle: '按自己的时间练习',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · 查看学习室（Learning Lab）公布的开放时间或致电前台。',
      bring: '带照片的身份证件（如有）、波特兰住址证明（如有），以及你每周方便上课的时间记录。',
      contact: '如果你的电话号码或住址有变更，请告知 PAE 前台，以便有空位时及时联系你。',
      practice: '随时扫描正面二维码，在手机上练习简短的英语、数学、求职或公民入籍课程。',
      voluntary: '自愿且保护隐私：AlloFlow 免费且完全自愿。使用它不会影响你在 PAE 等候名单中的排位，PAE 也不会追踪你的手机。',
      customNoteLabel: '项目说明'
    }
  },
  ln: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Nzela mokuse na telefone',
      heading: 'Bomba na ecran ya liboso (matambe 3)',
      subtitle: 'Bomba ngalasisi ya Lingelesi na touche moko na telefone na yo. Esalaka kozanga boutique ya ba-app mpe kozanga kokota na compte.',
      iphoneSteps: [
        { title: 'Finá Kokabola (“Share”)', detail: 'Fungola lien na Safari, mpe finá elembo ya Share (“Share”, kaze na mbanzi likolo) na nse.' },
        { title: 'Bakisa na ecran ya liboso', detail: 'Kitisa menu na nse mpe finá “Add to Home Screen”.' },
        { title: 'Finá Kobakisa (“Add”)', detail: 'Finá “Add” na likolo na loboko ya mobali. Finá elembo ya AlloFlow ntango nyonso mpo na kosala ngalasisi.' }
      ],
      androidSteps: [
        { title: 'Finá menu ⋮', detail: 'Fungola lien na Chrome, mpe finá menu ya ba-point 3 (⋮) na nsuka ya likolo.' },
        { title: 'Bakisa na ecran ya liboso', detail: 'Finá “Add to Home screen” (to “Install app”).' },
        { title: 'Finá Kobakisa (“Add”)', detail: 'Finá “Add” mpo na kotya elembo ya AlloFlow na ecran na yo ya liboso.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Sango ya bokomi kombo',
      heading: 'Ntango ozali kozela PAE',
      hoursTitle: 'Esika mpe bangonga',
      bringTitle: 'Ntango PAE ekobenga yo — nini komema',
      contactTitle: 'Bongisa sango ya telefone mpe adresi',
      practiceTitle: 'Salá ngalasisi na ngonga na yo',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Tala bangonga ya Learning Lab to benga biro ya boyambi.',
      bring: 'Karti ya identite na fɔtɔ (soki ozali na yango), elembo ya adresi na Portland (soki ezali), mpe manaka ya bangonga na yo ya pɔsɔ.',
      contact: 'Yebisa biro ya boyambi ya PAE soki nimero na yo ya telefone to adresi ebongwani mpo tozwa yo ntango esika ya kelasi ekofungwama.',
      practice: 'Salela kɔdɛ QR na liboso mpo na komeka mateya mikuse ya Lingelesi, mitango, mosala, to bwana-mboka na telefone na yo ntango nyonso.',
      voluntary: 'Ya kopona mpe ya sekele: AlloFlow ezali ofele mpe ya bolingi. Kosalela yango ebongolaka te esika na yo na molɔngɔ ya kozela ya PAE, mpe PAE elandaka telefone na yo te.',
      customNoteLabel: 'Liyebisi ya prɔgrame'
    }
  },
  rw: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Inzira ngufi kuri telefoni',
      heading: 'Bika kuri ecran y’intangiriro (intambwe 3)',
      subtitle: 'Gira imyitozo y’Icyongereza mu gakanda kamwe kuri telefoni yawe. Ikora nta soko rya porogaramu kandi nta kwinjira.',
      iphoneSteps: [
        { title: 'Kanda Sangiza (“Share”)', detail: 'Fungura ihuza muri Safari, hanyuma ukande akamenyetso ka Share (“Share”, agasanduku gafite akambi kareba hejuru) hasi.' },
        { title: 'Ongeraho kuri ecran y’intangiriro', detail: 'Manura urutonde hasi maze ukande “Add to Home Screen”.' },
        { title: 'Kanda Ongeraho (“Add”)', detail: 'Kanda “Add” hejuru iburyo. Kanda ikimenyetso cya AlloFlow igihe icyo ari cyo cyose ngo witoze.' }
      ],
      androidSteps: [
        { title: 'Kanda menu ya ⋮', detail: 'Fungura ihuza muri Chrome, hanyuma ukande menu y’utudomo 3 (⋮) mu nguni yo hejuru.' },
        { title: 'Ongeraho kuri ecran y’intangiriro', detail: 'Kanda “Add to Home screen” (cyangwa “Install app”).' },
        { title: 'Kanda Ongeraho (“Add”)', detail: 'Kanda “Add” kugira ngo ushyire ikimenyetso cya AlloFlow kuri ecran yawe y’intangiriro.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Amakuru yo kwiyandikisha',
      heading: 'Mu gihe utegereje PAE',
      hoursTitle: 'Aho biherereye n’amasaha',
      bringTitle: 'Igihe PAE iguhamagaye — ibyo uzana',
      contactTitle: 'Vugurura amakuru yawe y’itumanaho',
      practiceTitle: 'Itoze ku gihe cyawe',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Reba amasaha ya Learning Lab yamanitswe cyangwa uhamagare ku biro byakira abantu.',
      bring: 'Irangamuntu iriho ifoto (niba uyifite), icyemezo cy’aho utuye i Portland (niba gihari), n’ibisobanuro bya gahunda yawe y’icyumweru.',
      contact: 'Menyesha ibiro byakira abantu bya PAE niba nomero ya telefoni cyangwa aderesi yawe bihindutse kugira ngo tugushyikire umwanya w’ishuri uboneka.',
      practice: 'Koresha kode ya QR iri imbere ngo ugerageze amasomo magufi y’Icyongereza, imibare, akazi, cyangwa ubwenegihugu kuri telefoni yawe igihe cyose.',
      voluntary: 'Ni ubushake kandi ni ibanga: AlloFlow ni ubuntu kandi ni ubushake. Kuyikoresha ntibihindura umwanya wawe ku rutonde rw’abategereje PAE, kandi PAE ntikurikirana telefoni yawe.',
      customNoteLabel: 'Inyandiko ya gahunda'
    }
  },
  km: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · ផ្លូវកាត់លើទូរស័ព្ទ',
      heading: 'រក្សាទុកលើអេក្រង់ដើម (៣ ជំហាន)',
      subtitle: 'រក្សាការហាត់ភាសាអង់គ្លេសឱ្យចុចបានភ្លាមលើទូរស័ព្ទអ្នក។ ប្រើបានដោយមិនចាំបាច់មានហាងកម្មវិធី និងមិនចាំបាច់ចូលគណនី។',
      iphoneSteps: [
        { title: 'ចុច ចែករំលែក (“Share”)', detail: 'បើកតំណក្នុង Safari រួចចុចរូបតំណាង Share (“Share” ប្រអប់មានព្រួញឡើងលើ) នៅខាងក្រោម។' },
        { title: 'បន្ថែមទៅអេក្រង់ដើម', detail: 'អូសម៉ឺនុយចុះក្រោម រួចចុច “Add to Home Screen”។' },
        { title: 'ចុច បន្ថែម (“Add”)', detail: 'ចុច “Add” នៅជ្រុងខាងលើស្តាំ។ ចុចរូបតំណាង AlloFlow ពេលណាក៏បានដើម្បីហាត់។' }
      ],
      androidSteps: [
        { title: 'ចុចម៉ឺនុយ ⋮', detail: 'បើកតំណក្នុង Chrome រួចចុចម៉ឺនុយចំណុច ៣ (⋮) នៅជ្រុងខាងលើ។' },
        { title: 'បន្ថែមទៅអេក្រង់ដើម', detail: 'ចុច “Add to Home screen” (ឬ “Install app”)។' },
        { title: 'ចុច បន្ថែម (“Add”)', detail: 'ចុច “Add” ដើម្បីដាក់រូបតំណាង AlloFlow លើអេក្រង់ដើមរបស់អ្នក។' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · ព័ត៌មានចុះឈ្មោះ',
      heading: 'ពេលអ្នករង់ចាំថ្នាក់ PAE',
      hoursTitle: 'ទីតាំង និងម៉ោងធ្វើការ',
      bringTitle: 'ពេល PAE ទូរស័ព្ទមក — អ្វីដែលត្រូវយកមក',
      contactTitle: 'រក្សាព័ត៌មានទំនាក់ទំនងឱ្យទាន់សម័យ',
      practiceTitle: 'ហាត់តាមកាលវិភាគរបស់អ្នក',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · ពិនិត្យម៉ោងបើក Learning Lab ឬទូរស័ព្ទទៅតុទទួលភ្ញៀវ។',
      bring: 'អត្តសញ្ញាណប័ណ្ណមានរូបថត (បើមាន) ភស្តុតាងអាសយដ្ឋាននៅ Portland (បើមាន) និងកំណត់ត្រាពេលទំនេរប្រចាំសប្តាហ៍របស់អ្នក។',
      contact: 'ប្រាប់តុទទួលភ្ញៀវ PAE បើលេខទូរស័ព្ទ ឬអាសយដ្ឋានរបស់អ្នកផ្លាស់ប្តូរ ដើម្បីឱ្យយើងទាក់ទងបានពេលមានកៅអីទំនេរក្នុងថ្នាក់។',
      practice: 'ប្រើកូដ QR ខាងមុខដើម្បីសាកល្បងមេរៀនខ្លីៗអំពីភាសាអង់គ្លេស គណិតវិទ្យា ការងារ ឬសញ្ជាតិ លើទូរស័ព្ទអ្នកបានគ្រប់ពេល។',
      voluntary: 'តាមចិត្ត និងឯកជន៖ AlloFlow ឥតគិតថ្លៃ និងតាមស្ម័គ្រចិត្ត។ ការប្រើវាមិនផ្លាស់ប្តូរលេខរៀងក្នុងបញ្ជីរង់ចាំ PAE ទេ ហើយ PAE មិនតាមដានទូរស័ព្ទអ្នកឡើយ។',
      customNoteLabel: 'កំណត់សម្គាល់កម្មវិធី'
    }
  },
  rn: {
    home: {
      eyebrow: 'AlloFlow · Learning Lab · Inzira ngufi kuri terefone',
      heading: 'Bika kuri ecran y’intango (intambwe 3)',
      subtitle: 'Guma ufise imyimenyerezo y’Icongereza mu gukanda rimwe kuri terefone yawe. Ikora ata guriro ry’ama-app kandi ata kwinjira.',
      iphoneSteps: [
        { title: 'Kanda Sangira (“Share”)', detail: 'Ugurura umuhora muri Safari, uheze ukande akamenyetso ka Share (“Share”, agasandugu gafise akampi kaduga) hasi.' },
        { title: 'Ongerako kuri ecran y’intango', detail: 'Manura urutonde hasi uheze ukande “Add to Home Screen”.' },
        { title: 'Kanda Ongerako (“Add”)', detail: 'Kanda “Add” hejuru iburyo. Kanda akamenyetso ka AlloFlow umwanya uwari wo wose ngo wimenyereze.' }
      ],
      androidSteps: [
        { title: 'Kanda urutonde ⋮', detail: 'Ugurura umuhora muri Chrome, uheze ukande urutonde rw’utudomo 3 (⋮) mu nguni yo hejuru.' },
        { title: 'Ongerako kuri ecran y’intango', detail: 'Kanda “Add to Home screen” (canke “Install app”).' },
        { title: 'Kanda Ongerako (“Add”)', detail: 'Kanda “Add” kugira ngo ushire akamenyetso ka AlloFlow kuri ecran yawe y’intango.' }
      ]
    },
    waitlist: {
      eyebrow: 'Portland Adult Education · Amakuru yo kwiyandikisha',
      heading: 'Mu gihe urindiriye PAE',
      hoursTitle: 'Ikibanza n’amasaha',
      bringTitle: 'Igihe PAE iguhamagaye — ivyo uzana',
      contactTitle: 'Guma umenyesha amakuru yawe',
      practiceTitle: 'Imenyereze ku mwanya wawe',
      hours: 'Portland Adult Education · 14 Locust St, Portland, ME · Raba amasaha ya Learning Lab yamanitswe canke uhamagare ku biro vyakira abantu.',
      bring: 'Karangamuntu ifise isanamu (nimba uyifise), icemezo c’aho uba i Portland (nimba gihari), n’ivyo wanditse vy’amasaha yawe y’indwi.',
      contact: 'Menyesha ibiro vyakira abantu vya PAE nimba inomero ya terefone canke aho uba bihindutse kugira ngo tugushikire ikibanza c’ishure kibonetse.',
      practice: 'Koresha kode ya QR iri imbere ngo ugerageze ivyigwa bigufi vy’Icongereza, ibiharuro, akazi, canke ubwenegihugu kuri terefone yawe igihe cose.',
      voluntary: 'Ni ubushake kandi ni ibanga: AlloFlow ni ku buntu kandi ni ubushake. Kuyikoresha ntibihindura ikibanza cawe ku rutonde rw’abarindiriye PAE, kandi PAE ntikurikirana terefone yawe.',
      customNoteLabel: 'Ubutumwa bwa porogaramu'
    }
  },
  ps: {
    home: {
      eyebrow: '{{AlloFlow}} · د زده کړې مرکز · د موبایل لنډلار',
      heading: 'اصلي سکرین ته یې وساتئ (۳ ګامونه)',
      subtitle: 'په خپل موبایل کې د انګلیسي تمرین یوازې په یوه لمس کې وساتئ. پرته له اپلیکېشن پلورنځي او ننوتلو کار کوي.',
      iphoneSteps: [
        { title: 'شریکول ({{“Share”}}) کېکاږئ', detail: 'لینک په {{Safari}} کې پرانیزئ، بیا لاندې د {{“Share”}} نښه (د پورته غشي والا بکس) کېکاږئ.' },
        { title: 'اصلي سکرین ته یې ورزیات کړئ', detail: 'مینو لاندې وښوئ او {{“Add to Home Screen”}} کېکاږئ.' },
        { title: 'ورزیاتول ({{“Add”}}) کېکاږئ', detail: 'پورته ښي خوا ته {{“Add”}} کېکاږئ. هر وخت د تمرین لپاره د {{AlloFlow}} نښه لمس کړئ.' }
      ],
      androidSteps: [
        { title: 'د ⋮ مینو کېکاږئ', detail: 'لینک په {{Chrome}} کې پرانیزئ، بیا پورته کونج کې د درې ټکو مینو (⋮) کېکاږئ.' },
        { title: 'اصلي سکرین ته یې ورزیات کړئ', detail: '{{“Add to Home screen”}} (یا {{“Install app”}}) کېکاږئ.' },
        { title: 'ورزیاتول ({{“Add”}}) کېکاږئ', detail: '{{“Add”}} کېکاږئ ترڅو د {{AlloFlow}} نښه ستاسو پر اصلي سکرین کېښودل شي.' }
      ]
    },
    waitlist: {
      eyebrow: 'د پورټلنډ د لویانو زده کړه ({{PAE}}) · د نوم لیکنې معلومات',
      heading: 'کله چې د {{PAE}} په تمه یاست',
      hoursTitle: 'ځای او د کار ساعتونه',
      bringTitle: 'کله چې {{PAE}} زنګ وهي — څه له ځانه سره راوړئ',
      contactTitle: 'د اړیکې معلومات تازه وساتئ',
      practiceTitle: 'د خپل وخت له مخې تمرین وکړئ',
      hours: '{{Portland Adult Education · 14 Locust St, Portland, ME}} · د زده کړې مرکز اعلان شوي ساعتونه وګورئ یا د استقبال مېز ته زنګ ووهئ.',
      bring: 'انځور لرونکې پېژندپاڼه (که لرئ یې)، په پورټلنډ کې د استوګنې ثبوت (که شتون ولري)، او ستاسو د اونیز مهالوېش یادښتونه.',
      contact: 'که ستاسو د موبایل شمېره یا پته بدله شي، د {{PAE}} استقبال مېز ته خبر ورکړئ ترڅو کله چې په ټولګي کې ځای خالي شي درسره اړیکه ونیسو.',
      practice: 'د مخکینۍ برخې {{QR}} کوډ وکاروئ ترڅو هر وخت پر خپل موبایل د انګلیسي، ریاضي، کار، یا تابعیت لنډ درسونه وازمایئ.',
      voluntary: 'اختیاري او خوندي: {{AlloFlow}} وړیا او اختیاري دی. کارول یې د {{PAE}} د انتظار په لېست کې ستاسو نوبت نه بدلوي، او {{PAE}} ستاسو موبایل نه څاري.',
      customNoteLabel: 'د پروګرام یادښت'
    }
  },
  fa: {
    home: {
      eyebrow: '{{AlloFlow}} · مرکز یادگیری · میان‌بُر تلفن',
      heading: 'ذخیره در صفحه اصلی (۳ مرحله)',
      subtitle: 'تمرین انگلیسی را با یک لمس در تلفن خود نگه دارید. بدون فروشگاه برنامه و بدون ورود به حساب کار می‌کند.',
      iphoneSteps: [
        { title: 'روی اشتراک‌گذاری ({{“Share”}}) بزنید', detail: 'لینک را در {{Safari}} باز کنید، سپس در پایین صفحه روی نماد {{“Share”}} (مربع با فلش رو به بالا) بزنید.' },
        { title: 'افزودن به صفحه اصلی', detail: 'منو را به پایین بکشید و روی {{“Add to Home Screen”}} بزنید.' },
        { title: 'روی افزودن ({{“Add”}}) بزنید', detail: 'در گوشه بالا روی {{“Add”}} بزنید. هر زمان که خواستید برای تمرین روی نماد {{AlloFlow}} بزنید.' }
      ],
      androidSteps: [
        { title: 'روی منوی ⋮ بزنید', detail: 'لینک را در {{Chrome}} باز کنید، سپس در گوشه بالا روی منوی سه نقطه (⋮) بزنید.' },
        { title: 'افزودن به صفحه اصلی', detail: 'روی {{“Add to Home screen”}} (یا {{“Install app”}}) بزنید.' },
        { title: 'روی افزودن ({{“Add”}}) بزنید', detail: 'روی {{“Add”}} بزنید تا نماد {{AlloFlow}} روی صفحه اصلی تلفن شما قرار گیرد.' }
      ]
    },
    waitlist: {
      eyebrow: 'آموزش بزرگسالان پورتلند ({{PAE}}) · اطلاعات ثبت‌نام',
      heading: 'در زمان انتظار برای کلاس {{PAE}}',
      hoursTitle: 'نشانی و ساعت‌های کاری',
      bringTitle: 'وقتی {{PAE}} تماس می‌گیرد — چه چیزهایی بیاورید',
      contactTitle: 'اطلاعات تماس خود را به‌روز نگه دارید',
      practiceTitle: 'طبق برنامه خودتان تمرین کنید',
      hours: '{{Portland Adult Education · 14 Locust St, Portland, ME}} · ساعت‌های اعلام‌شده مرکز یادگیری را ببینید یا با میز پذیرش تماس بگیرید.',
      bring: 'کارت شناسایی عکس‌دار (در صورت داشتن)، مدرک نشانی در پورتلند (در صورت وجود)، و یادداشت برنامه هفتگی خودتان.',
      contact: 'اگر شماره تلفن یا نشانی شما تغییر کرد به میز پذیرش {{PAE}} اطلاع دهید تا هنگام خالی شدن جا در کلاس با شما تماس بگیریم.',
      practice: 'از کد {{QR}} روی کارت استفاده کنید تا هر زمان در تلفن خود درس‌های کوتاه انگلیسی، ریاضی، کار یا شهروندی را تمرین کنید.',
      voluntary: 'اختیاری و خصوصی: {{AlloFlow}} رایگان و داوطلبانه است. استفاده از آن نوبت شما را در فهرست انتظار {{PAE}} تغییر نمی‌دهد و {{PAE}} تلفن شما را ردیابی نمی‌کند.',
      customNoteLabel: 'یادداشت برنامه'
    }
  }
};

function validateCompanionCopy(code) {
  const entry = COMPANION_CARDS_I18N[code];
  if (!entry || !entry.home || !entry.waitlist) {
    throw Error('Missing companion card localization for ' + code);
  }
  const { home, waitlist } = entry;
  for (const key of ['eyebrow', 'heading', 'subtitle']) {
    if (typeof home[key] !== 'string' || !home[key].trim()) {
      throw Error('Missing home card copy ' + code + '.' + key);
    }
  }
  for (const listKey of ['iphoneSteps', 'androidSteps']) {
    if (!Array.isArray(home[listKey]) || home[listKey].length !== 3 ||
        home[listKey].some(s => !s || typeof s.title !== 'string' || !s.title.trim() || typeof s.detail !== 'string' || !s.detail.trim())) {
      throw Error('Invalid home card steps ' + code + '.' + listKey);
    }
  }
  for (const key of ['eyebrow', 'heading', 'hoursTitle', 'bringTitle', 'contactTitle', 'practiceTitle', 'hours', 'bring', 'contact', 'practice', 'voluntary', 'customNoteLabel']) {
    if (typeof waitlist[key] !== 'string' || !waitlist[key].trim()) {
      throw Error('Missing waitlist card copy ' + code + '.' + key);
    }
  }
  return entry;
}

module.exports = function welcomeCards(guide) {
  const { languages, ui, cards, byGoal } = JSON.parse(guide.match(/id="lesson-data">(.+?)<\/script>/)[1]);
  const goalKeys = Object.keys(byGoal || {});
  if (!goalKeys.length || !goalKeys.every(key => /^[a-z]+$/.test(key))) {
    throw Error('Missing starting goals in lesson data');
  }
  const hello = cards['pol-09'];
  const multilingualClips = JSON.parse(read('../../../pae_multilingual_audio/manifest.json')).clips;
  const bridgeClips = JSON.parse(read('../../../pae_bridge_audio/manifest.json')).clips;
  const banks = {
    pae_multilingual_audio: new Map(Object.values(multilingualClips).map(clip => [clip.file, clip])),
    pae_bridge_audio: new Map(Object.values(bridgeClips).map(clip => [clip.file, clip]))
  };
  // Staff can put the language board on a second device with no network
  // or learner profiles. Only the guide's own greetings and public voluntary
  // invitation audio travel with it.
  function embedClip(folder, clip) {
    const bytes = fs.readFileSync(path.join(__dirname, '../../..', folder, clip.file));
    if (bytes.length !== clip.bytes || createHash('sha256').update(bytes).digest('hex') !== clip.sha256) {
      throw Error('Wrong embedded audio for ' + folder + '/' + clip.file);
    }
    return 'data:audio/mpeg;base64,' + bytes.toString('base64');
  }
  function sample(code, greeting, preview, libraryRecorded) {
    const pattern = libraryRecorded ? hello.native : hello.extraNative;
    const expected = pattern ? pattern.replace('@', code) : '';
    const slash = preview.indexOf('/');
    const folder = slash > 0 ? preview.slice(0, slash) : '';
    const file = slash > 0 ? preview.slice(slash + 1) : '';
    const clip = Object.hasOwn(banks, folder) ? banks[folder].get(file) : null;
    if (!clip || clip.lang !== code || clip.text !== greeting || expected !== preview) {
      throw Error('Check greeting for ' + code);
    }
    return embedClip(folder, clip);
  }
  const offerKeys = [['startintro', 'intro'], ['lab', 'lab'], ['privacyNotice', 'privacyNotice']];
  function offerAudio(code, text) {
    return offerKeys.map(([clipKey, textKey]) => {
      const id = code === 'en' ? clipKey : code + '/' + clipKey;
      const expectedFile = (code === 'en' ? '' : code + '/') + clipKey.toLowerCase() + '.mp3';
      const clip = bridgeClips[id];
      if (!clip || clip.lang !== code || clip.file !== expectedFile || clip.text !== text[textKey]) {
        throw Error('Check invitation audio for ' + id);
      }
      return embedClip('pae_bridge_audio', clip);
    });
  }
  const keys = [...new Set(['intro', 'language', 'english', ...goalKeys, 'listen', 'quiet', 'short', 'continue', 'lab',
    'offlineInvite', 'online', 'offline', 'guide', 'download', 'verify', 'ready', 'audioTest', 'audioYes', 'audioNo', 'audioTips'])];
  const labels = languages.map(({ code, name, englishName, dir, recorded, libraryRecorded, extraAudio, previewAudio }) => {
    const greeting = code === 'en' ? hello.en : hello.meaning[code];
    if (!/^[a-z]{2}$/.test(code) || !englishName || !greeting) throw Error('Missing language board label');
    const text = {};
    for (const key of [...keys, 'preview', 'soundHelp', 'privacyNotice', 'stop']) {
      if (!ui[code]?.[key]) throw Error('Missing invitation wording ' + code + ' ' + key);
      text[key] = ui[code][key];
    }
    const isPps = typeof extraAudio === 'boolean' ? !extraAudio : (typeof libraryRecorded === 'boolean' ? libraryRecorded : Boolean(recorded));
    const preview = previewAudio || (recorded ? 'pae_multilingual_audio/' + code + '/pb-pol-09.mp3' : '');
    return {
      code, name, englishName, dir,
      recorded: Boolean(recorded),
      libraryRecorded: isPps,
      extraAudio: !isPps,
      previewAudio: preview,
      text, greeting,
      companions: validateCompanionCopy(code),
      clip: recorded ? sample(code, greeting, preview, isPps) : '',
      offerClips: offerAudio(code, text)
    };
  });
  // Use the same local matrix encoder as the library, omitting its optional
  // HTML generation methods. The page only draws black cells on white.
  const encoder = read('../../../qrcode.js').replace(/_this\.createTableTag = [\s\S]*?(?=return _this;)/, '');
  const html = read('welcome-cards.html')
    .replace('__ENCODER__', () => encoder)
    .replace('__ART__', () => read('art.js'))
    .replace('__SOUND__', () => read('sound.js'))
    .replace('__GOALS__', () => JSON.stringify(goalKeys))
    .replace('__DATA__', () => JSON.stringify(labels).replace(/</g, '\\u003c'));
  return html.replace('__STYLE__', sha(html.match(/<style>([\s\S]*?)<\/style>/)[1]))
    .replace('__SCRIPT__', sha(html.match(/<script>([\s\S]*?)<\/script>/)[1]));
};
