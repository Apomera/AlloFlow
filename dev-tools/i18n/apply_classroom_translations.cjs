'use strict';
// Run from repo root. Defaults to a read-only check of available drafts.
// --apply fills missing/English entries and corrects the exact old labels below.
// Repeat with --check to verify the runtime files and all desktop copies.
const { mergeReviewedUI } = require('./merge_reviewed_ui.cjs');
const assert = (ok, reason) => { if (!ok) throw new Error(reason); };
const terms = text => (text.match(/\{\w+\}|Code\.gs|script\.google\.com|\/exec|ALLOWED_ORIGINS|#hash|wss:\/\/signal\.yourdistrict\.org\/ws|signal\.alloflow\.dev|wss:\/\//g) || []).sort().join('|');
// Correct only these exact previous labels. A human edit must win over this list.
const oldSaveLabels = {
  "acholi": {
    "common.close_save_dialog": "Close save dialog",
    "common.saving": "Tye ka gwoko...",
    "modals.save_project.title": "Gwoki Project",
    "modals.save_project.filename_label": "Nying fayil",
    "modals.save_project.placeholder": "My Awesome pwony",
    "modals.save_project.save_btn": "Gwoki",
    "modals.save_project.cancel_btn": "Kwer"
  },
  "amharic": {
    "modals.save_project.title": "አስቀምጥ Project",
    "modals.save_project.placeholder": "My Awesome ትምህርት"
  },
  "burmese": {
    "common.close_save_dialog": "Close save dialog",
    "modals.save_project.title": "သိမ်းပါ Project",
    "modals.save_project.placeholder": "My Awesome သင်ခန်းစာ"
  },
  "chin_falam": {
    "common.close_save_dialog": "Save dialog khar",
    "common.saving": "Khong lio...",
    "modals.save_project.title": "Save Project",
    "modals.save_project.filename_label": "Filename",
    "modals.save_project.placeholder": "My Awesome Lesson",
    "modals.save_project.save_btn": "Save",
    "modals.save_project.cancel_btn": "Cancel"
  },
  "chin_hakha": {
    "common.close_save_dialog": "Khar khoh dialog",
    "common.saving": "Khoh lio...",
    "modals.save_project.title": "Khoh Project",
    "modals.save_project.filename_label": "Filename",
    "modals.save_project.placeholder": "My Awesome cawnnak",
    "modals.save_project.save_btn": "Khoh",
    "modals.save_project.cancel_btn": "Cawl"
  },
  "farsi": {
    "save_dialog.cmd_save_confirm": "این فایل پروژه روی دستگاه شما ذخیره شود؟ ممکن است حاوی ضبط‌های صوتی متصل به نام مستعار یا بازاندیشی‌های خصوصی باشد. آن را فقط در مکانی رمزنگاری‌شده و مورد تأیید مدرسه نگهداری کنید. برای ذخیره بگویید بله، یا برای ادامهٔ بررسی بگویید نه."
  },
  "greek": {
    "modals.save_project.title": "Αποθήκευση Project",
    "modals.save_project.placeholder": "My Awesome μάθημα"
  },
  "hausa": {
    "common.close_save_dialog": "Close save dialog",
    "modals.save_project.title": "Ajiye Project",
    "modals.save_project.placeholder": "My Awesome darasi"
  },
  "hindi": {
    "common.close_save_dialog": "सहेजें संवाद बंद करें",
    "modals.save_project.title": "सहेजें Project",
    "modals.save_project.placeholder": "My Awesome पाठ"
  },
  "hmong": {
    "common.close_save_dialog": "Close save dialog",
    "modals.save_project.title": "Khaws Project",
    "modals.save_project.placeholder": "My Awesome zaj lus qhia"
  },
  "igbo": {
    "common.close_save_dialog": "Close save dialog",
    "modals.save_project.title": "Chekwaa Project",
    "modals.save_project.placeholder": "My Awesome nkuzi"
  },
  "indonesian": {
    "common.close_save_dialog": "Tutup simpan dialog",
    "modals.save_project.title": "Simpan Project",
    "modals.save_project.placeholder": "My Awesome pelajaran"
  },
  "italian": {
    "common.close_save_dialog": "Close save dialog",
    "modals.save_project.title": "Salva Project",
    "modals.save_project.placeholder": "My Awesome lezioni"
  },
  "karen": {
    "common.close_save_dialog": "ကးတံၢ် ပာ်ဖျါ dialog",
    "common.saving": "ပာ်ပနီၣ်ဝဲ...",
    "modals.save_project.title": "ပာ်ဖျါ Project",
    "modals.save_project.filename_label": "Filename",
    "modals.save_project.placeholder": "My Awesome တၢ်မၤလိ",
    "modals.save_project.save_btn": "ပာ်ဖျါ",
    "modals.save_project.cancel_btn": "ပၢ်ကွံာ်"
  },
  "khmer": {
    "modals.save_project.title": "រក្សាទុក Project",
    "modals.save_project.placeholder": "My Awesome មេរៀន",
    "save_dialog.cmd_save_confirm": "រក្សាទុកឯកសារគម្រោងនេះទៅឧបករណ៍របស់អ្នក? វាអាចមានការថតសំឡេងដែលភ្ជាប់ឈ្មោះសម្ងាត់ ឬការឆ្លុះបញ្ចាំងឯកជន។ សូមរក្សាទុកវាតែក្នុងទីតាំងអ៊ិនគ្រីបដែលសាលាអនុម័តប៉ុណ្ណោះ។ និយាយ បាទ/ចាស ដើម្បីរក្សាទុក ឬ ទេ ដើម្បីបន្តពិនិត្យ។"
  },
  "kirundi": {
    "common.close_save_dialog": "Close save dialog",
    "modals.save_project.title": "Bika Umushinga",
    "modals.save_project.placeholder": "Icigwa Ryanjye Ryiza"
  },
  "korean": {
    "modals.save_project.title": "저장 Project",
    "modals.save_project.placeholder": "My Awesome 수업",
    "save_dialog.cmd_save_confirm": "이 프로젝트 파일을 기기에 저장할까요? 코드명과 연결된 음성 녹음이나 비공개 성찰이 포함되어 있을 수 있습니다. 학교에서 승인한 암호화 위치에만 보관하세요. 저장하려면 '예', 계속 검토하려면 '아니요'라고 말하세요."
  },
  "lao": {
    "modals.save_project.filename_label": "Filename"
  },
  "latin": {
    "common.close_save_dialog": "Close save dialog",
    "modals.save_project.title": "Servā Project",
    "modals.save_project.filename_label": "Tit. Tab.",
    "modals.save_project.placeholder": "My Awesome lectiō"
  },
  "lingala": {
    "common.close_save_dialog": "Kangá fenêtre ya kobomba",
    "modals.save_project.title": "Bombá Project",
    "modals.save_project.filename_label": "Nkombo ya fichier",
    "modals.save_project.placeholder": "My Awesome liteya",
    "save_dialog.cmd_save_confirm": "Kobomba fisyé oyo ya proze na aparɛyi na yo? Ekoki kozala na bakangi-mongongo oyo ekangisami na nkombo ya kode to makanisi ya bosekele. Bombá yango kaka na esika oyo eteyelo endimi mpe ekangami na kode. Lobá iyo mpo na kobomba, to te mpo na kokoba kotala."
  },
  "marshallese": {
    "common.close_save_dialog": "Kiili kōjparok dialog",
    "modals.save_project.title": "Kōjparok Project",
    "modals.save_project.filename_label": "Filename",
    "modals.save_project.placeholder": "My Awesome katak"
  },
  "nepali": {
    "common.close_save_dialog": "बचत संवाद बन्द गर्नुहोस्",
    "modals.save_project.title": "सुरक्षित गर्नुहोस् Project",
    "modals.save_project.placeholder": "My Awesome पाठ"
  },
  "punjabi": {
    "modals.save_project.title": "ਸੰਭਾਲੋ Project",
    "modals.save_project.placeholder": "My Awesome ਪਾਠ"
  },
  "romanian": {
    "common.close_save_dialog": "Închide salvează dialog",
    "modals.save_project.title": "Salvează Project",
    "modals.save_project.placeholder": "My Awesome lecție"
  },
  "swahili": {
    "modals.save_project.title": "Hifadhi Project",
    "modals.save_project.placeholder": "My Awesome somo"
  },
  "tagalog": {
    "common.close_save_dialog": "Isara ang save dialog",
    "modals.save_project.title": "I-save Project",
    "modals.save_project.placeholder": "My Awesome aralin"
  },
  "tamil": {
    "common.close_save_dialog": "சேமி உரையாடலை மூடவும்",
    "modals.save_project.title": "சேமி Project",
    "modals.save_project.placeholder": "My Awesome பாடம்"
  },
  "telugu": {
    "modals.save_project.title": "సేవ్ చేయి Project",
    "modals.save_project.placeholder": "My Awesome పాఠం"
  },
  "tigrinya": {
    "common.close_save_dialog": "ናይ ምዝቕባ ዘረባ ዕጾ",
    "modals.save_project.title": "ኣቐምጥ Project",
    "modals.save_project.placeholder": "My Awesome ትምህርቲ",
    "modals.save_project.save_btn": "ኣቐምጥ"
  },
  "ukrainian": {
    "modals.save_project.title": "Зберегти Project",
    "modals.save_project.placeholder": "My Awesome уроки"
  },
  "yoruba": {
    "common.close_save_dialog": "Close save dialog",
    "modals.save_project.title": "Pamọ Project",
    "modals.save_project.placeholder": "My Awesome ẹkọ",
    "modals.save_project.save_btn": "Pamọ",
    "modals.save_project.cancel_btn": "Fagilee"
  }
};
// These labels contain English fragments, reversed words or agreement errors.
// Only replace the recorded value with the matching assessment answer label.
const oldAnswerLabels = {
  acholi: 'Correct doko', chin_hakha: 'Correct leihnak', karen: 'Correct တၢ်စံးဆၢ',
  marshallese: 'Correct uwaak', german: 'Richtig Antwort', greek: 'Σωστός απάντηση',
  indonesian: 'Benar jawaban', italian: 'Corretto risposte', polish: 'Poprawny odpowiedź',
  kirundi: 'Correct inyishu', swahili: 'Sahihi majibu', ukrainian: 'Правильний відповіді',
  tagalog: 'Tama mga sagot', khmer: 'ត្រឹមត្រូវ ចម្លើយ', burmese: 'မှန်ကန် အဖြေ'
};
// Replace mixed-language and mistranslated labels only while the recorded source is unchanged.
const oldSubmissionLabels = {
  "acholi": {
    "modals.download_submission": "Gam piny Submission buk",
    "modals.work_summary": "Wiye Wiye me Tic",
    "entry.load": "Load Saved buk"
  },
  "amharic": {
    "modals.download_submission": "አውርድ Submission ፋይል",
    "modals.work_summary": "ስራ ማጠቃለያ",
    "modals.submit_title": "Submit ስራ",
    "entry.load": "ጫን አስቀምጥ ፋይል"
  },
  "burmese": {
    "modals.download_submission": "ဒေါင်းလုဒ်လုပ်ပါ Submission ဖိုင်",
    "modals.submit_title": "Submit အလုပ်",
    "entry.load": "တင်ပါ သိမ်းဆည်းပါ ဖိုင်"
  },
  "chin_falam": {
    "modals.submit_title": "Rian Submit",
    "entry.load": "Save mi File Load"
  },
  "chin_hakha": {
    "modals.download_submission": "Lakhrak Submission file",
    "modals.work_summary": "Work Tampin tang",
    "entry.load": "Load Saved file"
  },
  "greek": {
    "modals.download_submission": "Λήψη Submission αρχείο",
    "modals.work_summary": "Εργασία Σύνοψη",
    "modals.submit_title": "Submit Εργασία",
    "entry.load": "Φόρτωση Αποθήκευσηd αρχείο"
  },
  "hausa": {
    "modals.download_submission": "Sauke Submission fayil",
    "modals.work_summary": "Taƙaitar Aiki",
    "modals.submit_title": "Mika Aiki",
    "entry.load": "Ɗora Adanad fayil"
  },
  "hindi": {
    "modals.download_submission": "डाउनलोड करें Submission फ़ाइल",
    "modals.work_summary": "काम सारांश",
    "modals.submit_title": "सबमिट काम",
    "entry.load": "लोड करें सहेजें फ़ाइल"
  },
  "hmong": {
    "modals.download_submission": "Rub los Submission cov ntaub ntawv",
    "modals.work_summary": "Work Cov ntsiab lus",
    "entry.load": "Nqa los Khawsd cov ntaub ntawv"
  },
  "igbo": {
    "modals.download_submission": "Budata Submission faịlụ",
    "entry.load": "Bulite Chekwaad faịlụ"
  },
  "indonesian": {
    "modals.download_submission": "Unduh Submission berkas",
    "modals.work_summary": "Kerja Ringkasan",
    "modals.submit_title": "Kirim Kerja",
    "entry.load": "Muat Saved berkas"
  },
  "italian": {
    "modals.download_submission": "Scarica Submission file",
    "modals.work_summary": "Lavoro Riepilogo",
    "entry.load": "Carica Saved file"
  },
  "karen": {
    "modals.work_summary": "Work အကရၢၢ်"
  },
  "khmer": {
    "modals.download_submission": "ទាញយក Submission ឯកសារ",
    "modals.work_summary": "ការងារ សង្ខេប",
    "modals.submit_title": "Submit ការងារ",
    "entry.load": "ផ្ទុក រក្សាទុក ឯកសារ"
  },
  "kinyarwanda": {
    "entry.load": "Pakira Bikad dosiye",
    "modals.summary_details.quiz": "Quiz {count}",
    "modals.summary_details.quizzes": "Quizzes {count}"
  },
  "kirundi": {
    "modals.download_submission": "Manura Idosiye yo Kohereza",
    "modals.work_summary": "Incamake y'Akazi",
    "modals.submit_title": "Ohereza Akazi",
    "entry.load": "Pakira Bikad dosiye",
    "modals.summary_quizzes": "Ibibazo",
    "modals.summary_details.quiz": "Quiz {count}",
    "modals.summary_details.quizzes": "Quizzes {count}"
  },
  "korean": {
    "modals.download_submission": "다운로드 Submission 파일",
    "modals.submit_title": "제출 작업",
    "entry.load": "불러오기 저장 파일"
  },
  "latin": {
    "modals.download_submission": "Recipe Submission tabula",
    "modals.work_summary": "Work Summārium",
    "entry.load": "Onerā Saved tabula"
  },
  "lingala": {
    "modals.download_submission": "Kitisá Submission fichier",
    "modals.work_summary": "Work Mokuse",
    "entry.load": "Tiyá Bombad fichier"
  },
  "marshallese": {
    "modals.download_submission": "Download Submission fail",
    "entry.load": "Load Saved fail",
    "modals.summary_quizzes": "Quiz ko",
    "modals.summary_readings": "Reading ko",
    "modals.summary_adventures": "Adventure ko",
    "modals.summary_details.quizzes": "{count} Quiz",
    "modals.summary_details.readings": "{count} Reading",
    "modals.summary_details.adventures": "{count} Adventure"
  },
  "nepali": {
    "modals.download_submission": "डाउनलोड गर्नुहोस् Submission फाइल",
    "modals.work_summary": "काम सारांश",
    "modals.submit_title": "Submit काम",
    "entry.load": "लोड गर्नुहोस् सुरक्षित गर्नुहोस् फाइल"
  },
  "portuguese_brazil": {
    "modals.summary_details.quiz": "{count} quiz",
    "modals.summary_details.quizzes": "{count} Questionários"
  },
  "punjabi": {
    "modals.download_submission": "ਡਾਊਨਲੋਡ ਕਰੋ Submission ਫਾਈਲ",
    "modals.work_summary": "ਕੰਮ ਸੰਖੇਪ",
    "modals.submit_title": "Submit ਕੰਮ",
    "entry.load": "ਲੋਡ ਕਰੋ ਸੰਭਾਲੋ ਫਾਈਲ"
  },
  "romanian": {
    "modals.download_submission": "Descarcă Submission fișier",
    "entry.load": "Încarcă Salveazăd fișier"
  },
  "somali": {
    "modals.download_submission": "Soo Dejii Faylka Gudbinta",
    "entry.load": "Soo Dejii Faylka la Kaydiyay",
    "modals.summary_details.quizzes": "{count} Quiz-yo"
  },
  "swahili": {
    "modals.download_submission": "Pakua Submission faili",
    "modals.work_summary": "Kazi Muhtasari",
    "entry.load": "Pakia Hifadhid faili",
    "modals.summary_quizzes": "jaribio",
    "modals.summary_adventures": "Adventure Mode",
    "modals.summary_details.quizzes": "{count} jaribio"
  },
  "tagalog": {
    "modals.download_submission": "I-download Submission file",
    "modals.work_summary": "Trabaho Buod",
    "modals.submit_title": "Ipasa ang Trabaho"
  },
  "tamil": {
    "modals.download_submission": "பதிவிறக்கு Submission கோப்பு",
    "modals.work_summary": "வேலை சுருக்கம்",
    "modals.submit_title": "பணி சமர்ப்பி",
    "entry.load": "ஏற்று சேமி கோப்பு"
  },
  "telugu": {
    "modals.download_submission": "డౌన్‌లోడ్ చేయి Submission ఫైల్",
    "modals.submit_title": "పని సమర్పించు",
    "entry.load": "లోడ్ చేయి సేవ్ ఫైల్"
  },
  "thai": {
    "modals.summary_details.adventure": "Adventure {count} ชุด",
    "modals.summary_details.adventures": "Adventures {count} ชุด"
  },
  "tigrinya": {
    "modals.download_submission": "ኣውርድ Submission ፋይል",
    "modals.work_summary": "ስራሕ ጽማቝ",
    "modals.submit_title": "Submit ስራሕ",
    "entry.load": "ጽዓን ዓቕብ ፋይል"
  },
  "ukrainian": {
    "modals.download_submission": "Завантажити Submission файли",
    "modals.work_summary": "Робота Підсумок",
    "modals.submit_title": "Submit Робота",
    "entry.load": "Завантажити Зберегти файли"
  },
  "yoruba": {
    "modals.download_submission": "Gba sile Submission faili",
    "entry.load": "Ko Fipamọ́d faili"
  }
};
mergeReviewedUI({
  name: 'classroom', count: 654,
  canReplace(slug, key, old, draft) {
    const fixAnswer = key === 'quiz.correct_answer_label' && old === oldAnswerLabels[slug] &&
      draft[key] === draft['quiz.correct_answer'];
    return fixAnswer || old === oldSubmissionLabels[slug]?.[key] || old === oldSaveLabels[slug]?.[key];
  },
  validate({ slug, draft, translations, entries, english }) {
    assert(Object.keys(draft).length === entries.length, slug + ' incomplete classroom draft');
    assert(translations['dbq.sources_hint']?.includes('---'), slug + ' missing source separator');
    assert(translations['test_prep.catalog.pin'] !== translations['test_prep.catalog.unpin'], slug + ' pin toggle labels');
    assert(translations['test_prep.catalog.most'] !== translations['test_prep.catalog.fewest'], slug + ' question count sort labels');
    for (const key of ['modals.download_submission', 'modals.work_summary', 'modals.submit_title', 'entry.load']) {
      assert(translations[key] && !/\b(?:Work|Saved|Load|Submit|Submission)\b/.test(translations[key]), slug + ' mixed label ' + key);
    }
    const submission = key => translations['modals.submit_' + key];
    const saveLabels = ['cancel', 'describe', 'list_actions', 'read_filename', 'save_project', 'set_filename']
      .map(key => translations['save_dialog.cmd_' + key]?.normalize('NFC').toLowerCase().trim());
    assert(saveLabels.every(Boolean) && new Set(saveLabels).size === saveLabels.length, slug + ' ambiguous save commands');
    const htmlNote = translations['modals.save_project.html_extension_note'];
    assert(htmlNote?.includes('.html') && htmlNote.includes('AlloFlow'), slug + ' reopen instructions');
    const privacy = key => translations['save_dialog.privacy_' + key];
    assert(['recording', 'activity', 'storage', 'confirm', 'blocked'].every(privacy) &&
      privacy('storage').includes('FERPA') && privacy('recording') !== privacy('activity'), slug + ' project privacy warning');
    const project = key => translations['modals.save_project.' + key];
    const scopes = ['full', 'lesson', 'student'];
    for (const part of ['title', 'desc']) {
      const choices = scopes.map(scope => project('scope_' + scope + '_' + part));
      assert(choices.every(Boolean) && new Set(choices).size === 3, slug + ' ambiguous backup choices');
    }
    assert(project('encrypt_min_length')?.match(/(?:^|\D)8(?!\d)/) && translations['save.encrypt_failed'] &&
      project('encrypt_confirm_required') !== project('encrypt_mismatch'), slug + ' encryption feedback');
    const voiceLabels = ['describe_submission_dialog', 'list_submission_actions', 'read_work_summary',
      'select_codename_adjective', 'select_codename_animal', 'choose_a_different_private_codename',
      'submit_work_to_the_configured_destination', 'cancel_submission']
      .map(key => translations['student_interaction.ui.' + key]?.normalize('NFC').toLowerCase().trim());
    assert(voiceLabels.every(Boolean) && new Set(voiceLabels).size === voiceLabels.length, slug + ' ambiguous submission commands');
    for (const field of ['title', 'body']) {
      const receipts = ['sent', 'file', 'backup'].map(mode => submission('receipt_' + mode + '_' + field));
      assert(receipts.every(Boolean) && new Set(receipts).size === 3, slug + ' distinct receipt ' + field);
    }
    assert(submission('hint_mailbox')?.includes('JSON') && submission('hint_live') && submission('hint_file') &&
      submission('hint_live') !== submission('hint_file'), slug + ' submission instructions');
    const stemControl = key => translations['common.stem_controls.' + key];
    assert(stemControl('zoom_in') !== stemControl('zoom_out'), slug + ' distinct zoom controls');
    assert(/^[←→] /.test(stemControl('menu')) && stemControl('log')?.startsWith('📋 ') &&
      stemControl('stuck_show_open_prompts')?.startsWith('🤔 '), slug + ' STEM control icons');
    const live = key => translations['live_share.' + key];
    assert(translations['quiz.show_translations'] !== translations['quiz.hide_translations'], slug + ' translation toggle labels');
    for (const [key, original] of entries) {
      if (/^(dbq|test_prep\.catalog|quiz|feedback|teacher\.grade_review)\./.test(key)) assert(translations[key] && translations[key] !== original, slug + ' missing assessment text ' + key);
    }
    for (const suffix of ['mode', 'overall']) {
      assert(translations['header.engine_' + suffix + '_local'] !== translations['header.engine_' + suffix + '_cloud'],
        slug + ' indistinguishable local and cloud labels');
    }
    for (const [key] of entries) {
      if (/^(header|sidebar|common)\./.test(key)) assert(translations[key], slug + ' missing navigation text ' + key);
    }
    for (const key of ['select_adjective', 'select_animal', 'randomize_codename', 'your_codename']) {
      const label = translations['modals.entry.' + key];
      assert(label && label !== english.modals.entry[key], slug + ' missing codename control ' + key);
    }
    for (const key of ['pin_label', 'pin_wrong', 'room_locked_title', 'room_locked_body', 'student_reconnecting',
      'student_teacher_offline', 'session_ended', 'return_home']) {
      assert(live(key) && live(key) !== english.live_share[key], slug + ' missing student recovery message ' + key);
    }
    assert(live('raise_hand_btn') && live('hand_raised_btn') && live('raise_hand_btn') !== live('hand_raised_btn'), slug + ' hand states');
    assert(live('send_reply') && live('update_reply') && live('send_reply') !== live('update_reply'), slug + ' reply actions');
    for (const [k, v] of entries) {
      const t = translations[k];
      // Some languages use the same word for "cloud" or "local". Only accept
      // these exact service labels when the pack uses that term independently.
      const sharedServiceLabel =
        (k === 'header.engine_whisper_local' && translations['header.engine_mode_local'] === 'local') ||
        (/^header\.engine_(edge_tts|gemini_audio|gemini_tts)_cloud$/.test(k) && translations['header.engine_mode_cloud'] === 'cloud');
      assert(v.length < 15 || t !== v || v.includes('Cloudflare') || v.includes('DataChannel') || sharedServiceLabel, slug + ' English copy ' + k);
      assert(terms(t) === terms(v), slug + ' changed token in ' + k + ': ' + terms(t));
    }
  }
});
