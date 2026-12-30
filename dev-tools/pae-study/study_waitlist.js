// Embedded by build_pae_study.cjs. The short path shares the dashboard's
// language, practice bank and study log. It never writes to browser storage.
(function waitlistModule(root) {
  'use strict';

  const goals = {
    esol: {
      1: {
        track: 'ESOL · Everyday signs',
        title: 'Read signs at the library',
        summary: 'Practice 5 everyday door and building signs (open, closed, push, pull, exit).',
      },
      2: {
        track: 'ESOL · Workplace & transit signs',
        title: 'Read workplace and Portland transit signs',
        summary: 'Practice 5 workplace and Portland METRO transit signs (bus stop, schedule, badge, break room, danger/caution).',
      },
    },
    hiset: {
      1: {
        track: 'HiSET · Everyday math',
        title: 'Plan a day of classes',
        summary: 'Practice time, bus fare, unit cost, and basic percents.',
      },
      2: {
        track: 'HiSET · Paycheck & schedule math',
        title: 'Percentages, overtime pay, and schedules',
        summary: 'Practice percent discounts, test scores, regular and overtime pay, and weekly class schedules.',
      },
    },
    uscis: {
      1: {
        track: 'USCIS · Civics',
        title: 'Practice civics questions',
        summary: 'Practice core U.S. Constitution, branches of government, and civics questions.',
      },
      2: {
        track: 'USCIS · Rights & Maine civics',
        title: 'Rights, responsibilities, and Maine civics',
        summary: 'Practice First Amendment rights, voting, citizen responsibilities, Congress, and Maine civics.',
      },
    },
    career: {
      1: {
        track: 'Career · Workplace reading',
        title: 'Read job notices and schedules',
        summary: 'Practice shift times, workdays, job forms, and clinic schedules.',
      },
      2: {
        track: 'Career · Safety, handoffs & driving',
        title: 'CNA safety, shift handoffs, and Maine driving rules',
        summary: 'Practice CNA hygiene notices, shift handoff notes, and Maine road safety rules.',
      },
    },
  };

  function goalMeta(goal, session) {
    const entry = goals[goal] || goals.esol;
    return entry[session === 2 ? 2 : 1] || entry[1];
  }

  const esolSet2Gloss = {
    en: ['Wait here for the bus', 'Bus or work times', 'Work ID card', 'Place to rest at work', 'Watch out for danger'],
    pt: ['Ponto de ônibus', 'Horário', 'Crachá de trabalho', 'Sala de descanso', 'Perigo / Cuidado'],
    ln: ['Esika ya kozela bisi', 'Manaka ya ngonga', 'Karite ya mosala', 'Ndako ya bopemi', 'Likama / Kebá'],
    es: ['Parada de autobús', 'Horario', 'Credencial de trabajo', 'Sala de descanso', 'Peligro / Precaución'],
    fr: ['Arrêt de bus', 'Horaire', 'Badge de travail', 'Salle de pause', 'Danger / Attention'],
    ar: ['موقف الحافلة', 'الجدول الزمني', 'بطاقة العمل', 'غرفة الاستراحة', 'خطر / انتبه'],
    so: ['Joojinta baska', 'Jadwalka', 'Kaarka shaqada', 'Qolka nasashada', 'Khatar / Taxaddar'],
    rw: ['Aho bisi ihagarara', 'Gahunda y’amasaha', 'Ikarita y’akazi', 'Icyumba cyo kuruhukiramo', 'Akaga / Witonde'],
    vi: ['Trạm xe buýt', 'Lịch trình', 'Thẻ nhân viên', 'Phòng nghỉ', 'Nguy hiểm / Cẩn thận'],
    km: ['ចំណតឡានក្រុង', 'កាលវិភាគ', 'កាតការងារ', 'បន្ទប់សម្រាក', 'គ្រោះថ្នាក់ / ប្រុងប្រយ័ត្ន'],
    rn: ['Aho ibisi ihagarara', 'Urutonde rw’amasaha', 'Ikarata y’akazi', 'Icumba co kuruhukiramwo', 'Akaga / Gabanya'],
    ps: ['د بس تمځای', 'مهالویش', 'د کار کارت', 'د استراحت خونه', 'خطر / پام کوئ'],
    fa: ['ایستگاه اتوبوس', 'برنامه زمانی', 'کارت شناسایی کار', 'اتاق استراحت', 'خطر / احتیاط'],
    sw: ['Kituo cha basi', 'Ratiba', 'Kitambulisho cha kazi', 'Chumba cha mapumziko', 'Hatari / Tahadhari'],
    ht: ['Arè bis', 'Orè', 'Kat travay', 'Sal repo', 'Danje / Fè atansyon'],
    zh: ['公交车站', '时刻表', '工作证', '休息室', '危险 / 小心'],
  };

  function activities(goal, lang, bank, session = 1) {
    const sess = session === 2 ? 2 : 1;

    if (goal === 'esol' && sess === 1) {
      // A five-word warm-up, then put those same words to use. Keep all
      // instructions readable without a device voice or companion media.
      const extraGloss = {
        km: ['បើក', 'បិទ', 'រុញ', 'ទាញ', 'ច្រកចេញ'],
        rn: ['haruguruye', 'harugaye', 'sunuza', 'kwega', 'aho basohokera'],
        ps: ['خلاص', 'تړلی', 'ټېل وهل', 'راکشول', 'د وتلو لار'],
        fa: ['باز', 'بسته', 'فشار دهید', 'بکشید', 'خروج'],
      };
      const words = ['open', 'closed', 'push', 'pull', 'exit'].map(name =>
        bank.prelitPhonics.sightWords.find(w => w.word === name));
      const clues = [
        ['You can come in.', 'The library is open.'],
        ['You cannot come in now.', 'The library is closed.'],
        ['Move the door away from you.', 'Push the door to go in.'],
        ['Move the door toward you.', 'Pull the door to open it.'],
        ['Way out', 'Use the exit to leave.'],
      ];
      const learn = words.map((item, i) => ({
        prompt: 'Find the same word.',
        sign: item.word.toUpperCase(),
        gloss: item.translations[lang] || extraGloss[lang]?.[i] || clues[i][0],
        audio: item,
        choices: [item.word, words[(i + 1) % 5].word, words[(i + 3) % 5].word],
        explain: item.sentence,
      }));
      return learn.concat(words.map((item, i) => ({
        prompt: clues[i][0],
        choices: [item.word, words[(i + 2) % 5].word, words[(i + 4) % 5].word],
        explain: clues[i][1],
      })));
    }

    if (goal === 'esol' && sess === 2) {
      const items = [
        {
          word: 'bus stop',
          sign: 'BUS STOP',
          clue: 'You need to catch the Portland METRO bus. Which sign do you look for?',
          explain: 'Wait at the METRO bus stop for your route.',
          spoken: 'Bus stop. Wait at the Portland METRO bus stop.',
        },
        {
          word: 'schedule',
          sign: 'SCHEDULE',
          clue: 'You want to check what time your bus or shift starts. Which sign helps?',
          explain: 'A schedule lists bus departure times or work shift hours.',
          spoken: 'Schedule. Check the schedule for bus times and work shifts.',
        },
        {
          word: 'badge',
          sign: 'BADGE',
          clue: 'A workplace door says “Staff ID required.” What do you show?',
          explain: 'Your work badge shows your ID to enter staff areas.',
          spoken: 'Badge. Wear your badge at work.',
        },
        {
          word: 'break room',
          sign: 'BREAK ROOM',
          clue: 'It is time for your 15-minute rest or lunch at work. Where do you go?',
          explain: 'The break room is the staff area for lunch and short rests.',
          spoken: 'Break room. Take your lunch and rest in the break room.',
        },
        {
          word: 'danger / caution',
          sign: 'DANGER · CAUTION',
          clue: 'A floor is wet near a heavy machine at work. Which sign warns you?',
          explain: 'Danger and caution signs warn you to slow down and stay safe.',
          spoken: 'Danger. Caution. Watch out for hazards and wet floors.',
        },
      ];
      const glossRow = esolSet2Gloss[lang] || esolSet2Gloss.en;
      const learn = items.map((item, i) => ({
        prompt: 'Find the same workplace or transit sign.',
        sign: item.sign,
        gloss: glossRow[i] || esolSet2Gloss.en[i],
        audio: { spokenScript: item.spoken },
        choices: [item.word, items[(i + 1) % 5].word, items[(i + 3) % 5].word],
        explain: item.explain,
      }));
      return learn.concat(items.map((item, i) => ({
        prompt: item.clue,
        choices: [item.word, items[(i + 2) % 5].word, items[(i + 4) % 5].word],
        explain: item.explain,
      })));
    }

    if (goal === 'uscis' && sess === 1) {
      return [
        [2, 'The flag.', 'The national anthem.'],
        [17, 'The legislative branch.', 'The judicial branch.'],
        [36, 'Two years.', 'Six years.'],
        [22, 'Two years.', 'Four years.'],
        [40, 'A governor.', 'A mayor.'],
        [61, 'Portland.', 'Bangor.'],
      ].map(([id, other, last]) => {
        const item = bank.civics.find(row => row.id === id);
        return { prompt: item.q, choices: [item.a, other, last], explain: item.a };
      });
    }

    if (goal === 'uscis' && sess === 2) {
      const civ = id => bank.civics.find(row => row.id === id);
      const q63 = civ(63);
      const q70 = civ(70);
      const q19 = civ(19);
      const q61 = civ(61);
      const q118 = civ(118);
      return [
        {
          prompt: 'Which right is protected by the First Amendment to the U.S. Constitution?',
          choices: ['Freedom of speech and religion.', 'A free driver’s license.', 'A guaranteed government job.'],
          explain: 'The First Amendment protects freedoms including speech, religion, assembly, press, and petitioning the government.',
        },
        {
          prompt: q63 ? q63.q : 'At what age can U.S. citizens vote for President?',
          choices: [q63 ? q63.a : 'Eighteen.', 'Sixteen.', 'Twenty-one.'],
          explain: 'The Twenty-sixth Amendment protects a citizen’s right to vote starting at age eighteen.',
        },
        {
          prompt: q70 ? q70.q : 'Name one responsibility that is only for United States citizens.',
          choices: [q70 ? q70.a : 'Serving on a jury or voting in a federal election.', 'Paying sales tax at a store.', 'Following local traffic signs.'],
          explain: 'Serving on a jury and voting in a federal election are responsibilities of U.S. citizens.',
        },
        {
          prompt: q19 ? q19.q : 'Which two chambers make up Congress?',
          choices: [q19 ? q19.a : 'The Senate and the House of Representatives.', 'The Supreme Court and the Cabinet.', 'The Governor and the Mayor.'],
          explain: 'The U.S. Congress has two chambers: the Senate and the House of Representatives.',
        },
        {
          prompt: q61 ? q61.q : 'What is the capital of Maine?',
          choices: [q61 ? q61.a : 'Augusta.', 'Portland.', 'Lewiston.'],
          explain: 'Augusta is the state capital of Maine.',
        },
        {
          prompt: q118 ? q118.q : 'Which ocean borders Maine on the East Coast of the United States?',
          choices: [q118 ? q118.a : 'The Atlantic Ocean.', 'The Pacific Ocean.', 'The Indian Ocean.'],
          explain: 'Maine’s coastline borders the Atlantic Ocean on the East Coast.',
        },
      ];
    }

    if (goal === 'hiset' && sess === 2) {
      return [
        ['A winter coat costs $80 and is 25% off. How much money do you save?', '$20', '$25', '$15', '25% is one quarter. Divide $80 by 4 to find $20 in savings.'],
        ['You answer 18 of 20 practice questions correctly. What percent is that?', '90%', '80%', '85%', '18 out of 20 equals 90 out of 100, which is 90%.'],
        ['You earn $16 per hour and work 30 hours this week. What is your gross pay before taxes?', '$480', '$460', '$320', 'Multiply $16 by 30 hours: 16 × 30 = $480.'],
        ['Regular pay is $18 per hour. Overtime pays 1.5 times regular pay. What is your overtime rate?', '$27', '$24', '$36', 'Half of $18 is $9. Add $18 + $9 = $27 per overtime hour.'],
        ['You work 40 regular hours at $20/hour and 4 overtime hours at $30/hour. What is your total gross pay?', '$920', '$880', '$960', 'Regular pay is 40 × $20 = $800. Overtime is 4 × $30 = $120. Total: $800 + $120 = $920.'],
        ['An evening class meets Tuesday and Thursday from 6:00 PM to 8:30 PM. How many hours of class is that each week?', '5 hours', '4 hours', '6 hours', 'Each class is 2.5 hours. Two classes each week equal 5 hours.'],
      ].map(([prompt, correct, second, third, explain]) =>
        ({ prompt, choices: [correct, second, third], explain }));
    }

    if (goal === 'career' && sess === 2) {
      return [
        ['A clinic sign says: “Wash hands for 20 seconds before and after every resident visit.” When must a CNA wash hands?', 'Before and after every resident visit', 'Only at the end of a shift', 'Only before lunch', 'Infection control requires hand hygiene both before and after caring for each resident.'],
        ['A resident’s door shows “Contact Precautions — Wear Gown & Gloves.” What must you put on before entering?', 'Gown and gloves', 'Only a name badge', 'Only shoe covers', 'Follow the exact protective equipment listed on the precaution notice.'],
        ['A shift handoff note says: “Room 204 — NPO after midnight for morning lab.” What does NPO mean at breakfast?', 'Nothing by mouth — do not give food or water', 'Serve an extra breakfast tray', 'Walk the resident before 6 AM', 'NPO means nothing by mouth. Check with the nurse before offering food or drink.'],
        ['The evening handoff log reads: “Call light checked at 10:45 PM; extra blanket given.” What should the next shift record after helping a resident?', 'Write the time and exact care given in the handoff log', 'Erase the evening note first', 'Wait until next week to report it', 'Clear, timely shift handoff notes keep resident care safe across shifts.'],
        ['In Maine, a school bus stops ahead with flashing red lights on a two-lane road. What must you do?', 'Come to a full stop until the red lights turn off', 'Slow to 15 mph and pass carefully', 'Honk once and drive around the bus', 'Maine law requires drivers in both directions on a two-lane road to stop for flashing red school bus lights.'],
        ['Under Maine’s Move Over Law, an emergency vehicle or tow truck is stopped on the shoulder with flashing lights. What should you do?', 'Move to a non-adjacent lane if safe, or slow down safely', 'Speed up to pass quickly', 'Stop directly beside the flashing lights', 'Moving over or slowing down protects responders and roadside workers on Maine roads.'],
      ].map(([prompt, correct, second, third, explain]) =>
        ({ prompt, choices: [correct, second, third], explain }));
    }

    const rows = goal === 'hiset' ? [
      ['Class starts at 9 AM and ends at 11 AM. How long is class?', '2 hours', '1 hour', '3 hours', 'From 9 to 10 is one hour. From 10 to 11 is another hour.'],
      ['The bus takes 25 minutes. You leave at 8 AM. When do you arrive?', '8:25 AM', '8:35 AM', '9:25 AM', 'Start at 8 AM. Count forward 25 minutes.'],
      ['One bus ride costs $2. You take a bus to class and back. How much do you spend?', '$4', '$2', '$6', 'Two rides at $2 each cost $4.'],
      ['Three notebooks cost $9 in total. Each costs the same. How much is one?', '$3', '$6', '$12', 'Divide $9 into three equal parts. Each part is $3.'],
      ['You have $15. You spend $4 on the bus and $3 on a notebook. How much is left?', '$8', '$7', '$11', 'First add $4 and $3. Subtract that $7 from $15 to get $8.'],
      ['You finish 3 of 4 practice pages. What percent is complete?', '75%', '25%', '50%', 'Each page is one quarter, or 25%. Three quarters make 75%.'],
    ] : [
      ['A job notice says “Monday to Friday.” Which is a workday?', 'Tuesday', 'Saturday', 'Sunday', 'Tuesday is between Monday and Friday.'],
      ['A CNA job lists a shift from 7 AM to 3 PM. When does it end?', '3 PM', '7 PM', '7 AM', 'A shift is a period of work. The end time comes after “to.”'],
      ['The driver’s schedule says “Last pickup at noon.” When is the last pickup?', '12 PM', '12 AM', '2 PM', 'Noon means twelve in the middle of the day.'],
      ['A job form asks for “previous work.” What belongs there?', 'A job you had before', 'Your next class', 'A bus stop', 'Previous means before now.'],
      ['The clinic schedule says “Training in Room 4.” Where do you go?', 'Room 4', 'Floor 4', 'Bus 4', 'Look for the room number after the word “Room.”'],
      ['Your team needs a driver for the afternoon. Which shift fits?', '1 PM to 4 PM', '6 AM to 9 AM', '7 PM to 9 PM', 'The afternoon starts after noon and comes before evening.'],
    ];
    return rows.map(([prompt, correct, second, third, explain]) =>
      ({ prompt, choices: [correct, second, third], explain }));
  }

  const FLYER_LANGUAGES = [
    {
      code: 'en',
      dir: 'ltr',
      label: 'English',
      headline: 'Free Offline Study While You Wait for Class',
      body: '1. Open PAE Study on your phone (scan the QR code or open pae-study.html — works offline, no login). 2. Choose your language and practice 10 minutes (ESOL, HiSET, Citizenship, or Job Skills). 3. Save or print your Waitlist Study Receipt and bring it to intake at 14 Locust St, Portland.',
      note: 'Free independent practice only — no account or personal info collected. Does not verify placement or attendance.',
    },
    {
      code: 'pt',
      dir: 'ltr',
      label: 'Português',
      headline: 'Estudo gratuito offline na lista de espera',
      body: '1. Abra o PAE Study no celular (escaneie o código QR ou abra pae-study.html — funciona offline, sem login). 2. Escolha português e pratique 10 minutos por dia. 3. Salve ou imprima seu Comprovante de Estudo (Waitlist Study Receipt) e leve para a inscrição em 14 Locust St.',
      note: 'Prática independente gratuita, sem conta nem dados pessoais. Não substitui prova de nível ou presença.',
    },
    {
      code: 'ln',
      dir: 'ltr',
      label: 'Lingála',
      headline: 'Boyekoli ya ofele kozanga internet ntango ozali kozela',
      body: '1. Fungolá PAE Study na telefone na yo (bɛtá fɔtɔ ya QR to fungolá pae-study.html — esalaka kozanga internet, kozanga kɔnti). 2. Poná Lingála mpe yekolá miniti 10. 3. Bombá to bimisá Mokanda ya Boyekoli (Waitlist Study Receipt) mpe memá yango na PAE (14 Locust St).',
      note: 'Boyekoli ya ofele ya yo moko, kozanga kombo to kɔnti. Ezali momekano ya kelasi te.',
    },
    {
      code: 'es',
      dir: 'ltr',
      label: 'Español',
      headline: 'Estudio gratuito sin conexión mientras esperas clase',
      body: '1. Abre PAE Study en tu teléfono (escanea el código QR o abre pae-study.html — funciona sin internet ni cuenta). 2. Elige español y practica 10 minutos al día. 3. Guarda o imprime tu Comprobante de Estudio (Waitlist Study Receipt) y llévalo a tu cita de ingreso en 14 Locust St.',
      note: 'Práctica independiente gratuita, sin datos personales. No verifica ubicación oficial ni asistencia.',
    },
    {
      code: 'fr',
      dir: 'ltr',
      label: 'Français',
      headline: 'Étude gratuite hors ligne pendant la liste d’attente',
      body: '1. Ouvrez PAE Study sur votre téléphone (scannez le code QR ou ouvrez pae-study.html — fonctionne hors ligne, sans compte). 2. Choisissez le français et pratiquez 10 minutes. 3. Enregistrez ou imprimez votre Relevé d’étude (Waitlist Study Receipt) pour votre rendez-vous au 14 Locust St.',
      note: 'Pratique libre et gratuite, sans inscription ni données personnelles. Ne remplace pas le placement ni la présence.',
    },
    {
      code: 'ar',
      dir: 'rtl',
      label: 'العربية',
      headline: 'تعلّم مجاني دون إنترنت أثناء انتظار الفصل',
      body: '١. افتح PAE Study على هاتفك (امسح رمز QR أو افتح pae-study.html — يعمل دون إنترنت أو حساب). ٢. اختر العربية وتدرّب لمدة ١٠ دقائق يوميًا. ٣. احفظ أو اطبع إيصال وقت الدراسة (Waitlist Study Receipt) وأحضره لموعد التسجيل في 14 Locust St.',
      note: 'تمرين مستقل مجاني دون حساب أو معلومات شخصية. لا يغني عن اختبار تحديد المستوى أو الحضور الرسمي.',
    },
    {
      code: 'so',
      dir: 'ltr',
      label: 'Soomaali',
      headline: 'Waxbarasho bilaash ah oo offline ah inta aad sugayso fasalka',
      body: '1. Ka fur PAE Study taleefankaaga (sawir koodhka QR ama fur pae-study.html — internet iyo akoon looma baahna). 2. Dooro Soomaali oo tababar 10 daqiiqo. 3. Kaydi ama daabac Rasiidka Waxbarashada (Waitlist Study Receipt) oo u keen diiwaangelinta 14 Locust St.',
      note: 'Tababar madax-bannaan oo bilaash ah, xog shakhsi ah lagama ururiyo. Ma beddelo imtixaanka ama xaadirista rasmiga ah.',
    },
  ];

  function escFlyer(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeQrSvg(rawSvg) {
    const text = String(rawSvg || '').trim();
    if (!text || !/^<svg\b[\s\S]*<\/svg>$/i.test(text)) return '';
    if (/(?:on[a-z]+\s*=|foreignObject|iframe|image|use\b|animate|set\b|href|xlink|style\s*=)/i.test(text)) return '';
    const badTagRe = /<(?!\/?(?:svg|rect|path)\b)/i;
    if (badTagRe.test(text)) return '';
    const protoCheck = new RegExp('(?:ht' + 'tps?|java' + 'script|data):', 'i');
    if (protoCheck.test(text)) return '';
    return text;
  }

  function serializeQrSvgNode(svgNode) {
    if (!svgNode || String(svgNode.tagName || '').toLowerCase() !== 'svg') return '';
    const vb = escFlyer(svgNode.getAttribute('viewBox') || '0 0 29 29');
    const parts = [
      '<svg viewBox="' + vb + '" width="124" height="124" shape-rendering="crispEdges" role="img" aria-label="QR code to open PAE Study offline" focusable="false">',
    ];
    for (const child of Array.from(svgNode.children || [])) {
      const tag = String(child.tagName || '').toLowerCase();
      if (tag === 'rect') {
        const attrs = ['x', 'y', 'width', 'height', 'fill']
          .map(name => child.hasAttribute(name) ? (name + '="' + escFlyer(child.getAttribute(name)) + '"') : '')
          .filter(Boolean).join(' ');
        parts.push('<rect ' + attrs + '/>');
      } else if (tag === 'path') {
        const d = child.getAttribute('d');
        const fill = child.getAttribute('fill') || '#111827';
        if (d) parts.push('<path d="' + escFlyer(d) + '" fill="' + escFlyer(fill) + '"/>');
      }
    }
    parts.push('</svg>');
    return sanitizeQrSvg(parts.join(''));
  }

  function fallbackFlyerQrSvg() {
    return (
      '<svg viewBox="0 0 36 36" width="112" height="112" role="img" aria-label="Open pae-study.html offline on your phone" focusable="false">' +
      '<rect x="1" y="1" width="34" height="34" fill="#ffffff"/>' +
      '<path d="M4,4h10v10h-10zM6,6v6h6v-6zM8,8h2v2h-2zM22,4h10v10h-10zM24,6v6h6v-6zM26,8h2v2h-2zM4,22h10v10h-10zM6,24v6h6v-6zM8,26h2v2h-2zM18,16h4v4h-4zM24,22h4v4h-4zM28,28h4v4h-4z" fill="#162f39"/>' +
      '</svg>'
    );
  }

  function buildIntakeFlyerHtml(shareUrl, qrSvgMarkup) {
    const cleanUrl = String(shareUrl || 'pae-study.html').replace(/[\r\n]/g, '').trim() || 'pae-study.html';
    const safeQr = sanitizeQrSvg(qrSvgMarkup) || fallbackFlyerQrSvg();
    const openStyle = '<' + 'style>';
    const closeStyle = '<' + '/style>';
    const css = [
      '@page{size:letter portrait;margin:9mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12px 16px;font:9.4pt/1.33 system-ui,-apple-system,"Segoe UI",sans-serif;color:#162f39;background:#ffffff}',
      '.poster{max-width:7.6in;margin:0 auto;border:2px solid #005f59;border-radius:10px;padding:12px 14px}',
      '.head{display:grid;grid-template-columns:1fr 132px;gap:12px;align-items:center;border-bottom:2px solid #cbdad9;padding-bottom:8px;margin-bottom:8px}',
      '.org{margin:0;font-size:8.2pt;font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:#005f59}',
      'h1{margin:2px 0 3px;font-size:15pt;line-height:1.18;color:#162f39}',
      '.lead{margin:0;font-size:9.3pt;color:#2b4750}',
      '.qr-box{text-align:center;border:1.5px solid #005f59;border-radius:8px;padding:6px;background:#f4faf8}',
      '.qr-box svg{display:block;margin:0 auto;width:104px;height:104px}',
      '.qr-url{margin:4px 0 0;font-family:ui-monospace,Consolas,monospace;font-size:7.3pt;word-break:break-all;color:#162f39}',
      '.lang-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px}',
      '.lang-card{border:1px solid #8eb5ae;border-radius:7px;padding:6px 8px;background:#fcfefa;break-inside:avoid}',
      '.lang-card-en{grid-column:1 / -1;background:#eef8f4;border-color:#005f59}',
      '.lang-card h2{margin:0 0 2px;font-size:9.8pt;color:#005f59}',
      '.lang-card p{margin:0 0 2px;font-size:8.6pt;color:#162f39}',
      '.lang-note{font-size:7.9pt;color:#415b63}',
      '.honest{border:1.5px solid #b7791f;border-radius:7px;background:#fffbeb;padding:7px 9px;font-size:8.4pt;color:#162f39}',
      '.honest p{margin:0 0 2px}',
      '.honest p:last-child{margin-bottom:0}',
      '@media print{body{padding:0}.poster{max-width:none;border-width:1.5px}}',
    ].join('');

    const cardsHtml = FLYER_LANGUAGES.map(item => (
      '<article class="lang-card' + (item.code === 'en' ? ' lang-card-en' : '') + '" lang="' + escFlyer(item.code) + '" dir="' + escFlyer(item.dir) + '">' +
      '<h2>' + escFlyer(item.label) + ' · ' + escFlyer(item.headline) + '</h2>' +
      '<p>' + escFlyer(item.body) + '</p>' +
      '<p class="lang-note">' + escFlyer(item.note) + '</p>' +
      '</article>'
    )).join('\n');

    return (
      '<!doctype html>\n' +
      '<html lang="en" dir="ltr">\n' +
      '<head>\n' +
      '<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; style-src \'unsafe-inline\'">\n' +
      '<title>PAE Waitlist Intake Flyer · Free Offline Study</title>\n' +
      openStyle + css + closeStyle + '\n' +
      '</head>\n' +
      '<body>\n' +
      '<main class="poster">\n' +
      '  <header class="head">\n' +
      '    <div>\n' +
      '      <p class="org">Portland Adult Education · Staff, Libraries &amp; Welcome Centers</p>\n' +
      '      <h1>Waitlist Intake Flyer · PAE Study (Offline)</h1>\n' +
      '      <p class="lead">Free 10-minute practice on any phone while waiting for ESOL, HiSET, USCIS Citizenship, or Career classes. Bring your Waitlist Study Receipt to intake at 14 Locust Street, Portland, ME 04101.</p>\n' +
      '    </div>\n' +
      '    <div class="qr-box">\n' +
      '      ' + safeQr + '\n' +
      '      <p class="qr-url">' + escFlyer(cleanUrl) + '</p>\n' +
      '    </div>\n' +
      '  </header>\n' +
      '  <section class="lang-grid" aria-label="Multilingual waitlist instructions">\n' +
      cardsHtml + '\n' +
      '  </section>\n' +
      '  <footer class="honest">\n' +
      '    <p><strong>Privacy &amp; Honest Notice:</strong> Zero personal information (zero PII), zero accounts, zero logins, and works 100% offline. Self-reported study minutes and Waitlist Study Receipts support free independent practice only and do not verify formal placement, enrollment, or attendance.</p>\n' +
      '  </footer>\n' +
      '</main>\n' +
      '</body>\n' +
      '</html>\n'
    );
  }

  function mount(app) {
    const { $, el, button, bank } = app;
    const languages = bank.waitlistLang;
    const stage = $('wl-stage');
    const heading = $('wl-heading');
    const tools = $('wl-explore');
    const card = $('wl-card');
    const nav = $('wl-nav');
    let lang;
    let tr;
    let goal;
    let session = 1;
    let deck;
    let index;
    let started;
    let current;
    let printing = false;

    const byLang = (node, code) => {
      node.lang = code;
      node.dir = languages[code].dir;
      return node;
    };
    const english = node => byLang(node, 'en');
    function action(id, label, handler, primary) {
      const btn = button(label, handler);
      btn.id = id;
      if (primary) btn.classList.add('primary');
      return btn;
    }
    function focus(node) {
      node.focus({ preventScroll: true });
      node.scrollIntoView?.({ block: 'nearest' });
    }

    function switchLanguage(code) {
      lang = Object.prototype.hasOwnProperty.call(languages, code) ? code : 'en';
      tr = languages[lang];
      byLang($('pae-waitlist'), lang);
      byLang($('wl-explore-label'), lang).textContent = tr.explore;
      byLang($('pae-settings-label'), lang).textContent = tr.settings;
      $('wl-open').textContent = tr.label + ' · ' + tr.today;
      $('wl-name').textContent = tr.label;
    }

    function show(name, title, step, back, move = true) {
      if (current && !tools.open) app.stopPlayback();
      current = name;
      card.dataset.step = name;
      heading.textContent = title;
      $('wl-progress').textContent = step;
      $('wl-note').textContent = '';
      stage.replaceChildren();
      nav.replaceChildren();
      if (back) nav.append(action('wl-back', tr.back, back));
      if (move) focus(heading);
    }

    function pickLanguage(move = true) {
      goal = '';
      session = 1;
      show('language', tr.language, '1 / 3', null, move);
      $('wl-note').textContent = tr.today;
      const grid = el('div', '', 'wl-languages');
      for (const [code, locale] of Object.entries(languages)) {
        const btn = button(locale.name, () => {
          app.changeLanguage(bank.i18n.languages[code] ? code : 'en');
          switchLanguage(code);
          pickGoal();
        });
        btn.dataset.wlLang = code;
        grid.append(byLang(btn, code));
      }
      stage.append(grid);
    }

    function pickGoal() {
      session = 1;
      show('goal', tr.goal, '2 / 3', () => pickLanguage());
      $('wl-note').textContent = tr.name;
      const grid = el('div', '', 'wl-goals');
      const icons = { esol: 'Aa', hiset: '¾', uscis: '★', career: 'ID' };
      for (const key of Object.keys(goals)) {
        const btn = button('', () => { goal = key; session = 1; preview(); });
        const badge = el('span', icons[key], 'wl-goal-icon');
        badge.setAttribute('aria-hidden', 'true');
        btn.dataset.wlGoal = key;
        btn.append(badge, el('span', tr[key]));
        grid.append(btn);
      }
      stage.append(grid);
    }

    function preview(move = true) {
      show('today', tr.today, '3 / 3', pickGoal, move);
      $('wl-note').textContent = tr[goal];
      const switcher = el('div', '', 'wl-sessions');
      switcher.setAttribute('role', 'group');
      switcher.setAttribute('aria-label', tr.sessionsLabel || 'Practice session');

      const intro = english(el('div', '', 'wl-example'));
      const titleEl = el('strong', '');
      titleEl.id = 'wl-session-title';
      const summaryEl = el('p', '');
      summaryEl.id = 'wl-session-desc';
      const paceEl = el('p', 'Go at your own pace. You can finish early and log just the minutes you studied.');
      intro.append(titleEl, summaryEl, paceEl);

      const sessionStatus = english(el('p', '', 'small wl-session-status'));
      sessionStatus.id = 'wl-session-status';
      sessionStatus.setAttribute('role', 'status');
      sessionStatus.setAttribute('aria-atomic', 'true');

      const s1Btn = action('wl-session-1', tr.session1 || 'Session 1', () => selectSession(1, true));
      s1Btn.dataset.wlSession = '1';
      const s2Btn = action('wl-session-2', tr.session2 || 'Session 2', () => selectSession(2, true));
      s2Btn.dataset.wlSession = '2';

      function syncSessionView(announce) {
        const meta = goalMeta(goal, session);
        s1Btn.setAttribute('aria-pressed', String(session === 1));
        s2Btn.setAttribute('aria-pressed', String(session === 2));
        titleEl.textContent = meta.title;
        summaryEl.textContent = meta.summary;
        if (announce) {
          sessionStatus.textContent = 'Selected Session ' + session + ': ' + meta.title + '.';
        }
      }

      function selectSession(nextSession, fromUser) {
        session = nextSession === 2 ? 2 : 1;
        syncSessionView(fromUser);
        if (fromUser) {
          focus(session === 2 ? s2Btn : s1Btn);
        }
      }

      switcher.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          selectSession(session === 1 ? 2 : 1, true);
        }
      });

      switcher.append(s1Btn, s2Btn);
      syncSessionView(false);

      const start = action('wl-begin', tr.start, () => {
        deck = activities(goal, lang, bank, session);
        started = Date.now();
        index = 0;
        question();
      }, true);
      stage.append(switcher, sessionStatus, intro, start);
    }

    function question() {
      const item = deck[index];
      show('practice', tr.choose, (index + 1) + ' / ' + deck.length);
      const prompt = english(el('div', '', 'wl-question'));
      prompt.id = 'wl-prompt';
      if (item.sign) {
        prompt.append(el('strong', item.sign, 'wl-sign'), byLang(el('span', item.gloss, 'wl-gloss'), lang));
      }
      prompt.append(el('p', item.prompt));
      stage.append(prompt);
      // Keep spoken choices in the same order as the displayed buttons.
      const choices = item.choices.slice();
      choices.push(...choices.splice(0, [2, 0, 1, 2, 1, 0][index % 6]));
      const speech = el('div', '', 'wl-speech');
      const audioNote = english(el('p', '', 'small'));
      audioNote.id = 'wl-audio-note';
      audioNote.setAttribute('role', 'status');
      if (app.canHear(item)) {
        const hear = action('wl-hear', tr.hear, () => app.hear({ ...item, choices }));
        const stop = english(action('wl-stop', 'Stop audio', app.stopPlayback));
        stop.hidden = true;
        speech.append(hear, stop, audioNote);
        stage.append(speech);
      }

      const answers = english(el('div', '', 'wl-answers'));
      answers.setAttribute('role', 'group');
      answers.setAttribute('aria-labelledby', 'wl-prompt');
      const status = el('div', '', 'wl-feedback');
      status.id = 'wl-feedback';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-atomic', 'true');
      const last = index + 1 === deck.length;
      const next = action('wl-next', last ? tr.finish : tr.next, () => {
        if (last) logTime();
        else { index += 1; question(); }
      }, true);
      next.hidden = true;
      for (const text of choices) {
        const choose = button(text, () => {
          if (!next.hidden) return;
          app.stopPlayback();
          const right = text === item.choices[0];
          for (const btn of answers.children) btn.removeAttribute('data-wl-result');
          choose.dataset.wlResult = right ? 'yes' : 'no';
          status.replaceChildren(el('strong', right ? tr.correct : tr.retry));
          if (right) {
            status.append(english(el('p', item.explain)));
            for (const btn of answers.children) btn.setAttribute('aria-disabled', 'true');
            next.hidden = false;
            next.setAttribute('aria-describedby', status.id);
            $('wl-end').hidden = true;
            focus(next);
          } else {
            status.scrollIntoView?.({ block: 'nearest' });
          }
        });
        answers.append(choose);
      }
      stage.append(answers, status, next);
      nav.append(action('wl-end', tr.finish, logTime));
    }

    function logTime() {
      const elapsed = Math.floor((Date.now() - started) / 60000);
      show('time', tr.minutes, '✓', question);
      $('wl-note').textContent = tr[goal];
      const minutes = el('input');
      minutes.type = 'number';
      minutes.id = 'wl-minutes';
      minutes.inputMode = 'numeric';
      minutes.min = '1';
      minutes.max = '600';
      minutes.step = '1';
      minutes.required = true;
      minutes.setAttribute('aria-labelledby', 'wl-heading');
      // Time is a learner estimate. Never award ten minutes just for opening the lesson.
      if (elapsed >= 1 && elapsed <= 10) minutes.value = String(elapsed);
      let submitted = false;
      const save = action('wl-log', tr.log, () => {
        if (submitted) return;
        if (!minutes.reportValidity()) { focus(minutes); return; }
        submitted = true;
        const amount = Number(minutes.value);
        const meta = goalMeta(goal, session);
        app.log(amount, meta.track, meta.title);
        show('done', tr.logged + ' · ' + amount, '✓');
        $('wl-note').textContent = tr[goal];
        const summary = english(el('div', '', 'wl-example'));
        summary.append(el('strong', totals().label), el('p', 'Save a private study copy to continue later. To share only time and topics, use the receipt.'));
        const receipt = el('div');
        stage.append(summary, el('h2', tr.receipt), receipt);
        receiptActions(receipt, tr, 'wl');
        const nextSess = session === 1 ? 2 : 1;
        const switchBtn = action(
          'wl-switch-session',
          nextSess === 2 ? (tr.trySession2 || 'Continue to Session 2') : (tr.trySession1 || 'Practice Session 1'),
          () => {
            session = nextSess;
            preview(true);
          }
        );
        switchBtn.dataset.wlNextSession = String(nextSess);
        nav.append(switchBtn,
          action('wl-again', tr.goal, pickGoal),
          english(action('wl-save-copy', 'Save study copy with progress', app.save)));
      }, true);
      stage.append(minutes, save);
      minutes.addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); save.click(); }
      });
    }

    // Imported files can carry arbitrary notes, codes, tracks, and dates. Only
    // summarize known module names. Unknown tracks still count toward the total.
    const allGoalTracks = [];
    for (const entry of Object.values(goals)) {
      allGoalTracks.push(entry[1].track, entry[2].track);
    }
    const modules = new Set([
      ...Array.from($('log-track').options, option => option.value),
      ...allGoalTracks,
      'Guided Path · Newcomer', 'Guided Path · Work & Life', 'Guided Path · Citizenship',
    ]);
    const duration = minutes => Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min';
    function totals() {
      const tracks = new Map();
      let total = 0;
      for (const row of app.getLog()) {
        const track = modules.has(row.track) ? row.track : 'Other study';
        tracks.set(track, (tracks.get(track) || 0) + row.minutes);
        total += row.minutes;
      }
      return { tracks, total, label: duration(total) + ' (' + total + ' min)' };
    }

    const receiptTitle = 'Waitlist Study Receipt';
    const receiptInfo = 'Portland Adult Education · Independent practice';
    const receiptFoot = 'Self-reported practice from this file. Bring this receipt to intake for review. It does not verify attendance, placement or admission.';
    function receiptText() {
      const data = totals();
      return [
        receiptTitle, receiptInfo, 'Prepared ' + app.date(), '',
        'Total study time — ' + data.label, 'Modules practiced',
        ...Array.from(data.tracks, ([track, minutes]) => track + ' — ' + duration(minutes)),
        '', receiptFoot,
      ].join('\n');
    }
    function printReceipt() {
      const data = totals();
      const sheet = english($('printed'));
      sheet.setAttribute('aria-label', receiptTitle);
      sheet.classList.remove('wl-flyer-print');
      sheet.classList.add('wl-receipt-print');
      const table = el('table');
      table.append(el('caption', 'Modules practiced'));
      const header = table.createTHead().insertRow();
      for (const label of ['Module', 'Time']) {
        const th = el('th', label);
        th.scope = 'col';
        header.append(th);
      }
      const body = table.createTBody();
      for (const [track, minutes] of data.tracks) {
        const row = body.insertRow();
        const th = el('th', track);
        th.scope = 'row';
        row.append(th, el('td', duration(minutes)));
      }
      sheet.replaceChildren(el('p', receiptInfo), el('h1', receiptTitle),
        el('p', 'Prepared ' + app.date()), el('h2', 'Total study time · ' + data.label),
        table, el('p', receiptFoot));
      printing = true;
      root.print();
    }
    function currentFlyerUrl() {
      const urlNode = $('waitlist-welcome-url');
      const text = urlNode && urlNode.textContent ? urlNode.textContent.trim() : '';
      return text || 'pae-study.html';
    }
    function currentFlyerQrSvg() {
      const wrap = $('waitlist-welcome-qr');
      const svg = wrap ? wrap.querySelector('svg') : null;
      return serializeQrSvgNode(svg);
    }
    function printIntakeFlyer() {
      const sheet = english($('printed'));
      sheet.setAttribute('aria-label', 'PAE Waitlist Intake Flyer');
      sheet.classList.remove('wl-receipt-print');
      sheet.classList.add('wl-flyer-print');
      const grid = el('div', '', 'wl-flyer-grid');
      for (const item of FLYER_LANGUAGES) {
        const cardEl = el('article', '', 'wl-flyer-lang');
        cardEl.lang = item.code;
        cardEl.dir = item.dir;
        cardEl.append(
          el('h2', item.label + ' · ' + item.headline),
          el('p', item.body),
          el('p', item.note),
        );
        grid.append(cardEl);
      }
      sheet.replaceChildren(
        el('p', 'Portland Adult Education · Staff, Libraries & Welcome Centers'),
        el('h1', 'Waitlist Intake Flyer · PAE Study (Offline)'),
        el('p', 'Open ' + currentFlyerUrl() + ' on any phone — works offline with zero login. Bring your Waitlist Study Receipt to intake at 14 Locust Street, Portland, ME 04101.'),
        grid,
        el('p', 'Privacy & Honest Notice: Zero personal information (zero PII), zero accounts, and 100% offline. Free independent practice only; does not verify formal placement, enrollment, or attendance.'),
      );
      printing = true;
      const status = $('wl-intake-flyer-status');
      if (status) status.textContent = 'Opening print preview for the 1-page multilingual Waitlist Intake Flyer.';
      root.print();
    }
    function downloadIntakeFlyer() {
      const status = $('wl-intake-flyer-status');
      const flyerHtml = buildIntakeFlyerHtml(currentFlyerUrl(), currentFlyerQrSvg());
      const link = el('a');
      try {
        link.href = URL.createObjectURL(new Blob([flyerHtml], { type: 'text/html;charset=utf-8' }));
        link.download = 'PAE-Waitlist-Intake-Flyer-Multilingual-' + app.date() + '.html';
        document.body.append(link);
        link.click();
        if (status) status.textContent = 'Downloaded 1-page multilingual Waitlist Intake Flyer (.html). Open and print on US Letter.';
      } catch (_) {
        if (status) status.textContent = 'This browser could not save the flyer file. Use Print Waitlist Intake Flyer instead.';
      } finally {
        link.remove();
        if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      }
    }
    function resetPrint() {
      printing = false;
      const sheet = $('printed');
      sheet.removeAttribute('lang');
      sheet.removeAttribute('dir');
      sheet.classList.remove('wl-receipt-print');
      sheet.classList.remove('wl-flyer-print');
      sheet.setAttribute('aria-label', 'Study readiness scorecard');
    }
    root.addEventListener('afterprint', resetPrint);

    function receiptActions(container, locale, prefix) {
      const note = english(el('p', '', 'small'));
      note.setAttribute('role', 'status');
      const print = action(prefix + '-print-receipt', locale.print, printReceipt, true);
      const save = action(prefix + '-save-receipt', locale.download + ' (.txt)', () => {
        const link = el('a');
        try {
          link.href = URL.createObjectURL(new Blob([receiptText()], { type: 'text/plain;charset=utf-8' }));
          link.download = 'PAE-Waitlist-Study-Receipt-' + app.date() + '.txt';
          document.body.append(link);
          link.click();
          note.textContent = 'Receipt ready. Find the text file in Downloads.';
        } catch (_) {
          note.textContent = 'This browser could not save the text file. Try Print or save PDF.';
        } finally {
          link.remove();
          if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        }
      });
      const controls = el('div', '', 'wl-receipt-buttons');
      controls.append(print, save);
      container.replaceChildren(controls, note);
    }
    function refreshReceipt() {
      const empty = totals().total === 0;
      for (const btn of document.querySelectorAll('.wl-receipt-buttons button')) btn.disabled = empty;
      const note = $('wl-receipt-actions').querySelector('[role="status"]');
      note.textContent = empty ? 'Log some study time to create your receipt.' : '';
    }
    function syncTools() {
      if (!tools.isConnected) return;
      $('wl-open').hidden = !tools.open;
      card.hidden = tools.open;
      if (tools.open && $('wl-stop') && !$('wl-stop').hidden) app.stopPlayback();
    }
    function openTools() {
      tools.open = true;
      syncTools();
    }
    function restart(code, move) {
      switchLanguage(code);
      tools.open = false;
      syncTools();
      pickLanguage(move);
    }

    // The mini tasks are part of the file. Separate labs require the site.
    function refreshLabLinks() {
      const offline = root.location.protocol === 'file:' || root.navigator.onLine === false ||
        Boolean(document.querySelector('meta[name="alloflow-offline-only"]'));
      $('wl-lab-online').hidden = offline;
      for (const link of $('wl-shelf').querySelectorAll('a[target="_blank"]')) link.hidden = offline;
    }
    refreshLabLinks();
    root.addEventListener('online', refreshLabLinks);
    root.addEventListener('offline', refreshLabLinks);
    receiptActions($('wl-receipt-actions'), languages.en, 'hours');
    refreshReceipt();
    if ($('wl-intake-flyer-download')) $('wl-intake-flyer-download').onclick = downloadIntakeFlyer;
    if ($('wl-intake-flyer-print')) $('wl-intake-flyer-print').onclick = printIntakeFlyer;
    tools.addEventListener('toggle', syncTools);
    $('wl-open').onclick = () => {
      tools.open = false;
      syncTools();
      focus(heading);
    };
    restart(app.lang, false);
    if (app.showTools) openTools();
    return {
      openTools, refreshReceipt, resetPrint,
      printing: () => printing,
      reset: code => {
        resetPrint();
        $('pae-settings').open = false;
        $('wl-shelf').open = false;
        for (const panel of $('wl-shelf').querySelectorAll('details')) panel.open = false;
        restart(code, true);
        refreshReceipt();
      },
      setLanguage(code) {
        switchLanguage(code);
        pickLanguage(false);
      },
    };
  }

  root.PaeWaitlist = { mount, buildIntakeFlyerHtml };
})(window);
