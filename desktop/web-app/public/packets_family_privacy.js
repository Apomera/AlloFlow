// 13-language offline Family & Caregiver Zero-AI Privacy & Home Access Letter builder.
// 100% browser-local, zero network calls, zero translation APIs, zero storage, RTL-safe (Arabic, Farsi).
(function (root) {
  'use strict';

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  var CORE_LANG_CODES = ['en', 'es', 'fr', 'zh', 'vi', 'ar', 'ru'];

  var COPY = {
    en: {
      name: 'English',
      dir: 'ltr',
      title: 'Family Guide: Free, Private, Zero-AI Learning Tools',
      schoolLabel: 'School / Class:',
      intro: 'Your child\'s class is using AlloFlow Packets—free, open-source browser tools for typing, reading, math, and science practice at school and at home.',
      pointsTitle: 'What families should know about privacy & access:',
      points: [
        'No accounts, logins, or passwords: Your child never creates an account and no personal information (name, email, or photo) is collected.',
        'No AI and no tracking: These tools run without AI, ads, cookies, or third-party trackers. Progress stays on your family\'s device unless you choose to share a results file or QR code with the teacher.',
        'Works on any device—even offline: Open on a Chromebook, tablet, phone, or home computer. Many tools work without home Wi-Fi once saved.',
        'Built-in accessibility supports: Includes dyslexia-friendly fonts (Lexend & Atkinson Hyperlegible), calm Focus View, 3-line reading ruler, high-contrast colors, and motor-friendly typing options.'
      ],
      qrTitle: 'How to open your child\'s tools at home',
      qrHint: 'Point a phone, tablet, or Chromebook camera at any QR code below to open that tool right away with your child\'s classroom supports already turned on.',
      learnerLabel: 'Student code name:',
      scanTip: 'Scan with Chromebook or iPad camera',
      footer: 'AlloFlow Packets · Free & Open Source (AGPL-3.0) · Runs locally in your web browser with zero cloud tracking.'
    },
    es: {
      name: 'Español',
      dir: 'ltr',
      title: 'Guía familiar: Herramientas de práctica gratuitas, privadas y sin IA',
      schoolLabel: 'Escuela / Clase:',
      intro: 'La clase de su hijo/a usa AlloFlow Packets: herramientas gratuitas y abiertas en el navegador para practicar mecanografía, lectura, matemáticas y ciencias en la escuela y en casa.',
      pointsTitle: 'Lo que las familias deben saber sobre privacidad y acceso:',
      points: [
        'Sin cuentas ni contraseñas: Su hijo/a nunca crea una cuenta y no se recopila ningún dato personal (nombre, correo ni foto).',
        'Sin IA y sin rastreo: Estas herramientas funcionan sin IA, anuncios, cookies ni rastreadores externos. El progreso permanece en su dispositivo a menos que decida compartir un archivo o código QR con el/la docente.',
        'Funciona en cualquier dispositivo, incluso sin internet: Ábralo en Chromebook, tableta, teléfono o computadora.',
        'Apoyos de accesibilidad integrados: Incluye fuentes para dislexia (Lexend y Atkinson), vista de enfoque tranquilo, regla de lectura de 3 líneas, alto contraste y apoyos motores.'
      ],
      qrTitle: 'Cómo abrir las herramientas en casa',
      qrHint: 'Apunte la cámara de un teléfono, tableta o Chromebook a cualquier código QR abajo para abrir la actividad con los apoyos de clase ya activados.',
      learnerLabel: 'Código del estudiante:',
      scanTip: 'Escanea con la cámara del Chromebook o iPad',
      footer: 'AlloFlow Packets · Software libre (AGPL-3.0) · Funciona localmente en su navegador sin seguimiento en la nube.'
    },
    fr: {
      name: 'Français',
      dir: 'ltr',
      title: 'Guide pour les familles : Outils d\'apprentissage gratuits, privés et sans IA',
      schoolLabel: 'École / Classe :',
      intro: 'La classe de votre enfant utilise AlloFlow Packets : des outils gratuits et ouverts pour pratiquer la dactylographie, la lecture, les mathématiques et les sciences à l\'école et à la maison.',
      pointsTitle: 'Ce que les familles doivent savoir sur la confidentialité :',
      points: [
        'Aucun compte ni mot de passe : Votre enfant ne crée jamais de compte et aucune donnée personnelle n\'est collectée.',
        'Sans IA et sans suivi : Aucun modèle d\'IA, aucune publicité et aucun traceur externe. Les progrès restent sur votre appareil.',
        'Fonctionne sur tout appareil, même hors ligne : Chromebook, tablette, téléphone ou ordinateur.',
        'Accessibilité intégrée : Polices adaptées à la dyslexie (Lexend et Atkinson), mode Concentration, règle de lecture et contrastes élevés.'
      ],
      qrTitle: 'Comment ouvrir les outils à la maison',
      qrHint: 'Scannez un code QR ci-dessous avec un téléphone, une tablette ou un Chromebook pour ouvrir directement l\'outil configuré.',
      learnerLabel: 'Code de l\'élève :',
      scanTip: 'Scannez avec la caméra du Chromebook ou de l\'iPad',
      footer: 'AlloFlow Packets · Libre et open source (AGPL-3.0) · Fonctionne localement sans suivi dans le cloud.'
    },
    zh: {
      name: '中文',
      dir: 'ltr',
      title: '家长指南：免费、保护隐私、无 AI 的学习工具',
      schoolLabel: '学校 / 班级：',
      intro: '您孩子的班级正在使用 AlloFlow Packets——一款免费的开源浏览器工具，用于在学校和家中练习打字、阅读、数学和科学。',
      pointsTitle: '家长需要了解的隐私与无障碍特点：',
      points: [
        '无需账号或密码：孩子无需注册账号，不收集姓名、邮箱或照片等任何个人隐私信息。',
        '无 AI、无广告、无追踪：不使用 AI 或第三方追踪器。练习记录仅保存在本地设备中，除非您主动将结果文件或二维码交给老师。',
        '支持各类设备并可离线使用：可在 Chromebook、平板、手机或电脑上直接打开。',
        '内置无障碍支持：提供阅读友好字体（Lexend 与 Atkinson）、专注模式、三行阅读标尺、高对比度与键盘辅助功能。'
      ],
      qrTitle: '如何在家打开孩子的练习工具',
      qrHint: '使用手机、平板或 Chromebook 摄像头扫描下方任意二维码，即可直接打开已配置好辅助功能的练习页面。',
      learnerLabel: '学生代号：',
      scanTip: '使用 Chromebook 或 iPad 摄像头扫描',
      footer: 'AlloFlow Packets · 免费开源 (AGPL-3.0) · 在浏览器本地运行，零云端追踪。'
    },
    vi: {
      name: 'Tiếng Việt',
      dir: 'ltr',
      title: 'Hướng dẫn dành cho gia đình: Công cụ học tập miễn phí, riêng tư, không dùng AI',
      schoolLabel: 'Trường / Lớp:',
      intro: 'Lớp học của con bạn đang sử dụng AlloFlow Packets — các công cụ trình duyệt miễn phí, mã nguồn mở để luyện đánh máy, đọc, toán và khoa học tại trường và ở nhà.',
      pointsTitle: 'Điều gia đình cần biết về quyền riêng tư và khả năng tiếp cận:',
      points: [
        'Không cần tài khoản hay mật khẩu: Học sinh không cần đăng ký tài khoản và không có thông tin cá nhân nào bị thu thập.',
        'Không AI, không quảng cáo, không theo dõi: Tiến độ chỉ lưu ngay trên thiết bị của gia đình trừ khi bạn gửi tệp kết quả hoặc mã QR cho giáo viên.',
        'Hoạt động trên mọi thiết bị — ngay cả khi ngoại tuyến: Mở dễ dàng trên Chromebook, máy tính bảng, điện thoại hoặc máy tính.',
        'Tích hợp hỗ trợ tiếp cận: Có phông chữ dễ đọc (Lexend & Atkinson), Chế độ Tập trung, thước đọc 3 dòng và độ tương phản cao.'
      ],
      qrTitle: 'Cách mở công cụ học tập tại nhà',
      qrHint: 'Hướng máy ảnh điện thoại, máy tính bảng hoặc Chromebook vào bất kỳ mã QR nào bên dưới để mở ngay với các hỗ trợ đã được bật sẵn.',
      learnerLabel: 'Mã học sinh:',
      scanTip: 'Quét bằng máy ảnh Chromebook hoặc iPad',
      footer: 'AlloFlow Packets · Miễn phí & Mã nguồn mở (AGPL-3.0) · Chạy cục bộ trên trình duyệt, không theo dõi đám mây.'
    },
    ar: {
      name: 'العربية',
      dir: 'rtl',
      title: 'دليل الأسرة: أدوات تعلّم مجانية وخاصة وبدون ذكاء اصطناعي',
      schoolLabel: 'المدرسة / الصف:',
      intro: 'يستخدم صف طفلك أدوات AlloFlow Packets — أدوات متصفح مجانية ومفتوحة المصدر للتدرب على الكتابة على لوحة المفاتيح والقراءة والرياضيات والعلوم في المدرسة والمنزل.',
      pointsTitle: 'ما ينبغي للأسرة معرفته حول الخصوصية وإمكانية الوصول:',
      points: [
        'بدون حسابات أو كلمات مرور: لا ينشئ طفلك أي حساب ولا يتم جمع أي بيانات شخصية.',
        'بدون ذكاء اصطناعي وبدون تتبع: تعمل الأدوات بدون إعلانات أو ملفات تعريف ارتباط، ويبقى التقدم على جهازك فقط ما لم تختر مشاركة ملف النتائج أو رمز QR مع المعلم.',
        'تعمل على أي جهاز — حتى بدون إنترنت: تعمل على Chromebook أو الجهاز اللوحي أو الهاتف أو الحاسوب.',
        'دعم مدمج لإمكانية الوصول: خطوط مريحة للقراءة (Lexend و Atkinson)، وضع التركيز الهادئ، مسطرة قراءة، وتباين عالٍ.'
      ],
      qrTitle: 'كيفية فتح أدوات طفلك في المنزل',
      qrHint: 'وجّه كاميرا الهاتف أو الجهاز اللوحي أو Chromebook نحو أي رمز QR أدناه لفتح الأداة مباشرة مع إعدادات الدعم المدرسية.',
      learnerLabel: 'رمز الطالب:',
      scanTip: 'امسح الرمز بكاميرا Chromebook أو iPad',
      footer: 'AlloFlow Packets · مجاني ومفتوح المصدر (AGPL-3.0) · يعمل محلياً في المتصفح بدون أي تتبع سحابي.'
    },
    ru: {
      name: 'Русский',
      dir: 'ltr',
      title: 'Памятка для семьи: бесплатные приватные учебные инструменты без ИИ',
      schoolLabel: 'Школа / Класс:',
      intro: 'Класс вашего ребёнка использует AlloFlow Packets — бесплатные открытые браузерные инструменты для практики печати, чтения, математики и естественных наук в школе и дома.',
      pointsTitle: 'Что важно знать родителям о конфиденциальности и доступности:',
      points: [
        'Без аккаунтов и паролей: ребёнку не нужно регистрироваться, личные данные не собираются.',
        'Без ИИ и без отслеживания: нет рекламы, cookies и сторонней аналитики. Прогресс хранится только на вашем устройстве, пока вы сами не передадите файл или QR-код учителю.',
        'Работает на любом устройстве — даже офлайн: Chromebook, планшет, телефон или компьютер.',
        'Встроенная доступность: удобные шрифты (Lexend и Atkinson), режим фокусировки, линейка для чтения и высокая контрастность.'
      ],
      qrTitle: 'Как открыть задания дома',
      qrHint: 'Наведите камеру телефона, планшета или Chromebook на любой QR-код ниже, чтобы сразу открыть инструмент с нужными настройками.',
      learnerLabel: 'Код ученика:',
      scanTip: 'Отсканируйте камерой Chromebook или iPad',
      footer: 'AlloFlow Packets · Свободное ПО (AGPL-3.0) · Работает локально в браузере без облачного отслеживания.'
    },
    pt: {
      name: 'Português',
      dir: 'ltr',
      title: 'Guia da família: Ferramentas de estudo gratuitas, privadas e sem IA',
      schoolLabel: 'Escola / Turma:',
      intro: 'A turma do seu filho/a usa o AlloFlow Packets — ferramentas gratuitas e abertas no navegador para praticar digitação, leitura, matemática e ciências na escola e em casa.',
      pointsTitle: 'O que as famílias precisam saber sobre privacidade e acesso:',
      points: [
        'Sem contas ou senhas: Seu filho/a nunca cria conta e nenhum dado pessoal (nome, e-mail ou foto) é coletado.',
        'Sem IA e sem rastreamento: Funciona sem anúncios, cookies ou rastreadores externos. O progresso fica apenas no dispositivo até que você escolha compartilhar com o docente.',
        'Funciona em qualquer dispositivo — mesmo offline: Chromebook, tablet, celular ou computador.',
        'Acessibilidade integrada: Fontes amigáveis para dislexia (Lexend e Atkinson), Modo Foco, régua de leitura de 3 linhas e alto contraste.'
      ],
      qrTitle: 'Como abrir as ferramentas em casa',
      qrHint: 'Aponte a câmera de um celular, tablet ou Chromebook para qualquer código QR abaixo para abrir a atividade com os apoios da sala já ativados.',
      learnerLabel: 'Código do estudante:',
      scanTip: 'Escaneie com a câmera do Chromebook ou iPad',
      footer: 'AlloFlow Packets · Gratuito e código aberto (AGPL-3.0) · Funciona localmente no navegador sem rastreamento na nuvem.'
    },
    ko: {
      name: '한국어',
      dir: 'ltr',
      title: '가정 안내: 무료·개인정보 보호·AI 없는 학습 도구',
      schoolLabel: '학교 / 학급:',
      intro: '자녀의 학급에서는 학교와 가정에서 타자, 읽기, 수학, 과학을 연습할 수 있는 무료 오픈소스 브라우저 도구인 AlloFlow Packets를 사용하고 있습니다.',
      pointsTitle: '개인정보 보호 및 접근성에 대해 알아두실 점:',
      points: [
        '계정이나 비밀번호 불필요: 자녀가 계정을 만들지 않으며 이름, 이메일, 사진 등 개인정보를 수집하지 않습니다.',
        'AI·광고·추적 없음: 광고, 쿠키, 외부 추적기 없이 작동하며, 학습 기록은 교사와 공유하기로 선택하지 않는 한 기기에만 저장됩니다.',
        '오프라인 포함 모든 기기에서 사용 가능: Chromebook, 태블릿, 스마트폰 또는 가정용 컴퓨터에서 열 수 있습니다.',
        '접근성 지원 내장: 읽기 쉬운 글꼴(Lexend 및 Atkinson), 집중 보기, 3줄 읽기 자, 고대비 및 운동 보조 옵션을 제공합니다.'
      ],
      qrTitle: '집에서 학습 도구 여는 방법',
      qrHint: '휴대폰, 태블릿 또는 Chromebook 카메라로 아래 QR 코드를 스캔하면 학급 맞춤 지원이 적용된 상태로 바로 열립니다.',
      learnerLabel: '학생 코드:',
      scanTip: 'Chromebook 또는 iPad 카메라로 스캔하세요',
      footer: 'AlloFlow Packets · 무료 오픈소스 (AGPL-3.0) · 클라우드 추적 없이 브라우저에서 로컬로 실행됩니다.'
    },
    tl: {
      name: 'Tagalog',
      dir: 'ltr',
      title: 'Gabay ng Pamilya: Libre, Pribado, at Walang-AI na Kagamitan sa Pag-aaral',
      schoolLabel: 'Paaralan / Klase:',
      intro: 'Gumagamit ang klase ng iyong anak ng AlloFlow Packets — libre at open-source na mga kagamitan sa browser para sa pag-type, pagbasa, matematika, at agham sa paaralan at bahay.',
      pointsTitle: 'Ano ang dapat malaman ng pamilya tungkol sa privacy at access:',
      points: [
        'Walang account o password: Hindi kailangang gumawa ng account ang iyong anak at walang personal na impormasyong kinokolekta.',
        'Walang AI at walang pagsubaybay: Walang ad, cookie, o tracker. Nananatili sa iyong device ang progreso maliban kung piliin mong ibahagi ang file o QR code sa guro.',
        'Gumagana sa anumang device — kahit offline: Chromebook, tablet, telepono, o computer.',
        'May built-in na accessibility support: May font para sa dyslexia (Lexend at Atkinson), Focus View, reading ruler, at high contrast.'
      ],
      qrTitle: 'Paano buksan ang mga kagamitan sa bahay',
      qrHint: 'Itutok ang camera ng telepono, tablet, o Chromebook sa anumang QR code sa ibaba upang agad itong mabuksan nang naka-on ang mga suporta ng klase.',
      learnerLabel: 'Code ng mag-aaral:',
      scanTip: 'I-scan gamit ang camera ng Chromebook o iPad',
      footer: 'AlloFlow Packets · Libre at Open Source (AGPL-3.0) · Tumatakbo nang lokal sa browser nang walang cloud tracking.'
    },
    uk: {
      name: 'Українська',
      dir: 'ltr',
      title: 'Пам’ятка для родини: безкоштовні приватні навчальні інструменти без ШІ',
      schoolLabel: 'Школа / Клас:',
      intro: 'Клас вашої дитини використовує AlloFlow Packets — безкоштовні відкриті браузерні інструменти для практики друку, читання, математики та природничих наук у школі й удома.',
      pointsTitle: 'Що важливо знати родині про приватність і доступність:',
      points: [
        'Без акаунтів і паролів: дитині не потрібно створювати обліковий запис, особисті дані не збираються.',
        'Без ШІ та без відстеження: немає реклами, cookies і сторонньої аналітики. Прогрес зберігається лише на вашому пристрої, доки ви самі не передасте файл або QR-код учителю.',
        'Працює на будь-якому пристрої — навіть офлайн: Chromebook, планшет, телефон або комп’ютер.',
        'Вбудована доступність: зручні шрифти (Lexend і Atkinson), режим фокусування, лінійка для читання та високий контраст.'
      ],
      qrTitle: 'Як відкрити завдання вдома',
      qrHint: 'Наведіть камеру телефона, планшета або Chromebook на будь-який QR-код нижче, щоб одразу відкрити інструмент із потрібними налаштуваннями.',
      learnerLabel: 'Код учня:',
      scanTip: 'Відскануйте камерою Chromebook або iPad',
      footer: 'AlloFlow Packets · Вільне ПЗ (AGPL-3.0) · Працює локально в браузері без хмарного відстеження.'
    },
    so: {
      name: 'Soomaali',
      dir: 'ltr',
      title: 'Hagaha Qoyska: Qalab Waxbarasho oo Bilaash ah, Gaar ah, oo aan lahayn AI',
      schoolLabel: 'Dugsiga / Fasalka:',
      intro: 'Fasalka ilmahaagu wuxuu adeegsadaa AlloFlow Packets — qalab bilaash ah oo furan oo loogu talagalay barashada qorista, akhriska, xisaabta, iyo sayniska dugsiga iyo gurigaba.',
      pointsTitle: 'Waxa qoysasku u baahan yihiin inay ka ogaadaan asturnaanta iyo helitaanka:',
      points: [
        'Akoon iyo eray-sir midna looma baahna: Ilmahaagu ma sameeyo akoon, xog shakhsiyeedna lama ururiyo.',
        'Ma laha AI iyo dabagal: Ma jiraan xayaysiisyo ama dabagalyo. Horumarku wuxuu ku harayaa qalabkaaga ilaa aad adigu la wadaagto macallinka.',
        'Wuxuu ku shaqeeyaa qalab kasta — xitaa internet la’aan: Chromebook, tablet, telefoon, ama kombiyuutar.',
        'Taageerooyin helitaan oo ku dhex jira: Farta fudud (Lexend iyo Atkinson), qaabka diiradda, xariiqda akhriska, iyo midabbo cad.'
      ],
      qrTitle: 'Sida looga furo qalabka guriga',
      qrHint: 'Ku qabo kamaradda telefoonka, tablet-ka, ama Chromebook-ga koodhka QR ee hoose si aad toos ugu furto hawsha.',
      learnerLabel: 'Koodhka ardayga:',
      scanTip: 'Ku iskaan kamaradda Chromebook ama iPad',
      footer: 'AlloFlow Packets · Bilaash & Isha Furan (AGPL-3.0) · Wuxuu si maxalli ah ugu shaqeeyaa biraawsarka.'
    },
    fa: {
      name: 'فارسی',
      dir: 'rtl',
      title: 'راهنمای خانواده: ابزارهای آموزشی رایگان، خصوصی و بدون هوش مصنوعی',
      schoolLabel: 'مدرسه / کلاس:',
      intro: 'کلاس فرزند شما از AlloFlow Packets استفاده می‌کند — ابزارهای رایگان و متن‌باز مرورگر برای تمرین تایپ، خواندن، ریاضی و علوم در مدرسه و خانه.',
      pointsTitle: 'نکات مهم برای خانواده‌ها درباره حریم خصوصی و دسترسی‌پذیری:',
      points: [
        'بدون حساب کاربری یا رمز عبور: فرزند شما نیازی به ساخت حساب ندارد و هیچ اطلاعات شخصی جمع‌آوری نمی‌شود.',
        'بدون هوش مصنوعی و بدون ردیابی: بدون تبلیغات یا ردیاب خارجی؛ پیشرفت فقط روی دستگاه شما می‌ماند مگر اینکه خودتان فایل یا کد QR را با معلم به اشتراک بگذارید.',
        'قابل اجرا روی هر دستگاهی — حتی آفلاین: کروم‌بوک، تبلت، تلفن یا رایانه خانگی.',
        'پشتیبانی دسترسی‌پذیری داخلی: فونت‌های خوانا (Lexend و Atkinson)، حالت تمرکز آرام، خط‌کش خواندن و کنتراست بالا.'
      ],
      qrTitle: 'چگونه ابزارها را در خانه باز کنید',
      qrHint: 'دوربین تلفن، تبلت یا کروم‌بوک را روی هر کد QR زیر بگیرید تا فعالیت با تنظیمات حمایتی کلاس باز شود.',
      learnerLabel: 'کد دانش‌آموز:',
      scanTip: 'با دوربین کروم‌بوک یا آیپد اسکن کنید',
      footer: 'AlloFlow Packets · رایگان و متن‌باز (AGPL-3.0) · اجرای کاملاً محلی در مرورگر بدون ردیابی ابری.'
    }
  };

  var TOOL_LABEL_I18N = {
    'Typing Practice': {
      es: 'Práctica de mecanografía', fr: 'Pratique de dactylographie', zh: '打字练习', vi: 'Luyện đánh máy',
      ar: 'تدريب الكتابة', ru: 'Тренажёр печати', pt: 'Prática de digitação', ko: '타자 연습',
      tl: 'Pagsasanay sa Pag-type', uk: 'Тренажер друку', so: 'Tababarka Qorista', fa: 'تمرین تایپ'
    },
    'Reading Pathway': {
      es: 'Ruta de lectura', fr: 'Parcours de lecture', zh: '阅读路径', vi: 'Lộ trình đọc',
      ar: 'مسار القراءة', ru: 'Путь чтения', pt: 'Trilha de leitura', ko: '읽기 학습',
      tl: 'Landas sa Pagbasa', uk: 'Шлях читання', so: 'Waddada Akhriska', fa: 'مسیر خواندن'
    },
    'Math Pathway': {
      es: 'Ruta de matemáticas', fr: 'Parcours de maths', zh: '数学路径', vi: 'Lộ trình toán',
      ar: 'مسار الرياضيات', ru: 'Путь математики', pt: 'Trilha de matemática', ko: '수학 학습',
      tl: 'Landas sa Matematika', uk: 'Шлях математики', so: 'Waddada Xisaabta', fa: 'مسیر ریاضی'
    },
    'My Progress': {
      es: 'Mi progreso', fr: 'Mes progrès', zh: '我的进度', vi: 'Tiến độ của tôi',
      ar: 'تقدمي', ru: 'Мой прогресс', pt: 'Meu progresso', ko: '나의 진도',
      tl: 'Aking Progreso', uk: 'Мій прогрес', so: 'Horumarkayga', fa: 'پیشرفت من'
    }
  };

  function localizeToolLabel(label, lang) {
    var base = String(label || '').trim();
    if (!base || !lang || lang === 'en') return base;
    var map = TOOL_LABEL_I18N[base];
    return (map && map[lang]) ? map[lang] : base;
  }

  function getLanguages() {
    return CORE_LANG_CODES.map(function (code) {
      return { code: code, name: COPY[code].name, dir: COPY[code].dir };
    });
  }

  function getAllLanguages() {
    return Object.keys(COPY).map(function (code) {
      return { code: code, name: COPY[code].name, dir: COPY[code].dir };
    });
  }

  function getCardScanTip(lang) {
    var code = Object.prototype.hasOwnProperty.call(COPY, lang) ? lang : 'es';
    if (code === 'en') return COPY.en.scanTip;
    return COPY.en.scanTip + ' · ' + COPY[code].scanTip;
  }

  function renderLetterBodyFragment(opts) {
    opts = opts || {};
    var lang = Object.prototype.hasOwnProperty.call(COPY, opts.lang) ? opts.lang : 'en';
    var c = COPY[lang];
    var student = String(opts.studentCode || '').trim().slice(0, 48);
    var school = String(opts.schoolName || '').trim().slice(0, 96);
    var dualLang = !!(opts.dualLang && lang !== 'en');
    var tiles = Array.isArray(opts.qrTiles) ? opts.qrTiles.filter(function (t) { return t && t.label && t.qrDataUrl && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/i.test(String(t.qrDataUrl)); }).slice(0, 6) : [];
    var qrSection = tiles.length
      ? ('<h2>' + escHtml(c.qrTitle) + '</h2><p>' + escHtml(c.qrHint) + '</p><div class="qr-grid">' +
          tiles.map(function (t) {
            var loc = localizeToolLabel(t.label, lang);
            var labelText = (dualLang && loc !== t.label) ? (loc + ' (' + t.label + ')') : loc;
            return '<div class="qr-card"><img src="' + escHtml(t.qrDataUrl) + '" alt="' + escHtml(labelText) + ' QR"><span>' + escHtml(labelText) + '</span></div>';
          }).join('') + '</div>')
      : '';
    var metaPills = [];
    if (school) metaPills.push('<div class="school-pill">' + escHtml(c.schoolLabel) + ' ' + escHtml(school) + '</div>');
    if (student) metaPills.push('<div class="student-pill">' + escHtml(c.learnerLabel) + ' ' + escHtml(student) + '</div>');
    var enCompanion = dualLang
      ? ('<section class="en-companion" lang="en" dir="ltr">' +
          '<h3>English Companion Summary</h3>' +
          '<p>' + escHtml(COPY.en.intro) + (student ? (' <strong>' + escHtml(COPY.en.learnerLabel) + '</strong> ' + escHtml(student) + '.') : '') + (school ? (' <strong>' + escHtml(COPY.en.schoolLabel) + '</strong> ' + escHtml(school) + '.') : '') + '</p>' +
          '<ul>' + COPY.en.points.map(function (pt) { return '<li>' + escHtml(pt) + '</li>'; }).join('') + '</ul>' +
          '</section>')
      : '';
    return '<article class="letter-page" lang="' + escHtml(lang) + '" dir="' + escHtml(c.dir) + '">\n' +
      '<h1>' + escHtml(c.title) + '</h1>\n' +
      (metaPills.length ? ('<div class="meta-row">' + metaPills.join(' ') + '</div>\n') : '') +
      '<p>' + escHtml(c.intro) + '</p>\n' +
      '<h2>' + escHtml(c.pointsTitle) + '</h2>\n' +
      '<ul>' + c.points.map(function (pt) { return '<li>' + escHtml(pt) + '</li>'; }).join('') + '</ul>\n' +
      qrSection + '\n' +
      enCompanion + '\n' +
      '<p class="foot">' + escHtml(c.footer) + '</p>\n' +
      '</article>';
  }

  var LETTER_STYLE =
    'body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:760px;margin:18px auto;padding:22px;color:#0f172a;background:#fff;line-height:1.6}' +
    'h1{margin:0 0 8px;font-size:1.45rem;color:#1e3a8a}' +
    '.meta-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}' +
    '.student-pill,.school-pill{display:inline-block;padding:4px 12px;border-radius:999px;background:#eff6ff;border:1px solid #93c5fd;font-weight:700;font-size:.9rem}' +
    '.school-pill{background:#f8fafc;border-color:#94a3b8;color:#1e293b}' +
    'h2{margin:18px 0 8px;font-size:1.08rem;border-bottom:1.5px solid #cbd5e1;padding-bottom:4px}' +
    'ul{padding-inline-start:22px}li{margin:6px 0}' +
    '.qr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:10px}' +
    '.qr-card{border:1.5px solid #334155;border-radius:10px;padding:8px;text-align:center;background:#fff;break-inside:avoid}' +
    '.qr-card img{width:112px;height:112px;display:block;margin:0 auto 6px;background:#fff;padding:4px;image-rendering:pixelated}' +
    '.qr-card span{font-size:.82rem;font-weight:700;display:block}' +
    '.en-companion{margin-top:16px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;font-size:.86rem}' +
    '.en-companion h3{margin:0 0 6px;font-size:.95rem;color:#1e3a8a}' +
    '.foot{margin-top:20px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:.8rem;color:#475569}' +
    '.letter-page+.letter-page{margin-top:28px;padding-top:22px;border-top:2px dashed #94a3b8;break-before:page;page-break-before:always}' +
    ':focus-visible{outline:3px solid #1e3a8a;outline-offset:2px}' +
    '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
    '@media (forced-colors:active){body,.student-pill,.school-pill,.qr-card,.en-companion{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
    '@media print{body{margin:0;padding:12px}.letter-page+.letter-page{margin-top:0;padding-top:0;border-top:0}}';

  function buildFamilyPrivacyLetterHtml(opts) {
    opts = opts || {};
    var lang = Object.prototype.hasOwnProperty.call(COPY, opts.lang) ? opts.lang : 'en';
    var c = COPY[lang];
    return '<!doctype html>\n<html lang="' + escHtml(lang) + '" dir="' + escHtml(c.dir) + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>' + escHtml(c.title) + '</title>\n' +
      '<style>' + LETTER_STYLE + '</style>\n</head>\n<body>\n<main>\n' +
      renderLetterBodyFragment(opts) + '\n' +
      '</main>\n</body>\n</html>';
  }

  function buildBatchFamilyPrivacyLettersHtml(letters, sharedOpts) {
    sharedOpts = sharedOpts || {};
    var list = Array.isArray(letters) ? letters.slice(0, 150) : [];
    if (!list.length) return buildFamilyPrivacyLetterHtml(sharedOpts);
    var firstLang = Object.prototype.hasOwnProperty.call(COPY, list[0].lang) ? list[0].lang : (Object.prototype.hasOwnProperty.call(COPY, sharedOpts.lang) ? sharedOpts.lang : 'en');
    var fragments = list.map(function (item) {
      var merged = Object.assign({}, sharedOpts, item || {});
      return renderLetterBodyFragment(merged);
    }).join('\n');
    return '<!doctype html>\n<html lang="' + escHtml(firstLang) + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>AlloFlow Family Privacy &amp; QR Letters (' + list.length + ')</title>\n' +
      '<style>' + LETTER_STYLE + '</style>\n</head>\n<body>\n<main>\n' +
      fragments + '\n' +
      '</main>\n</body>\n</html>';
  }

  function openHtmlPopupOrDownload(html, filename) {
    if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return false;
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var win = typeof window !== 'undefined' && typeof window.open === 'function' ? window.open(url, '_blank', 'noopener') : null;
    if (!win && typeof document !== 'undefined') {
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    if (typeof setTimeout === 'function') {
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
    }
    return true;
  }

  function openFamilyPrivacyLetter(opts) {
    var html = buildFamilyPrivacyLetterHtml(opts);
    return openHtmlPopupOrDownload(html, 'alloflow-family-privacy-letter-' + String((opts && opts.lang) || 'en') + '.html');
  }

  function openBatchFamilyPrivacyLetters(letters, sharedOpts) {
    var html = buildBatchFamilyPrivacyLettersHtml(letters, sharedOpts);
    return openHtmlPopupOrDownload(html, 'alloflow-family-privacy-letters-class-set.html');
  }

  root.AlloPacketsFamilyPrivacy = {
    getLanguages: getLanguages,
    getAllLanguages: getAllLanguages,
    getCardScanTip: getCardScanTip,
    localizeToolLabel: localizeToolLabel,
    buildFamilyPrivacyLetterHtml: buildFamilyPrivacyLetterHtml,
    buildBatchFamilyPrivacyLettersHtml: buildBatchFamilyPrivacyLettersHtml,
    openFamilyPrivacyLetter: openFamilyPrivacyLetter,
    openBatchFamilyPrivacyLetters: openBatchFamilyPrivacyLetters,
  };
})(typeof window !== 'undefined' ? window : globalThis);
