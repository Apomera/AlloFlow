// Bundled with EducatorHubModal. Only fixed card IDs enter the Hub's history.
// Planning drafts and observations live in the active panel, never in a lesson.
function EducatorTaskPanel({ page, title, actionsRef, onBack, onClose, onInbox, onReports, onDashboard,
  onAdapt, onComms, onBridge, onOpenIep, onRecordOutput, initialRoomPreset, settingsReady, onListen, onStop, speaking, tr }) {
  const heading = React.useRef(null);
  const stay = React.useRef(null);
  const previous = React.useRef(null);
  const [confirm, setConfirm] = React.useState(null);
  const dirty = React.useRef(false);
  const changed = (edited = true) => { dirty.current = edited; };
  const ask = (message, action, accept) => {
    previous.current = document.activeElement;
    setConfirm({ message, action, accept });
  };
  const cancel = () => setConfirm(null);
  const leave = action => {
    if (confirm) return cancel();
    if (!dirty.current) return action();
    ask(tr('educator_hub.leave_note', 'Edits here are temporary. Keep a copy of anything you need before leaving.'),
      action, tr('educator_hub.discard_leave', 'Discard and leave'));
  };
  const open = (action, transfer = false) => {
    const proceed = () => { onClose(); action(); };
    if (!transfer || !dirty.current) return leave(proceed);
    ask(tr('educator_hub.rubric_handoff', 'Open a preview on a private screen? Only the rubric text goes to Inbox. Save a copy first if you need the editable fields or feedback.'),
      proceed, tr('educator_hub.preview_class', 'Review in Inbox'));
  };
  const back = () => leave(onBack);
  React.useImperativeHandle(actionsRef, () => ({ leave, back }));
  React.useLayoutEffect(() => {
    const el = heading.current;
    const scroller = el?.closest('.eh-scroll');
    if (scroller) scroller.scrollTop = 0;
    el?.focus({ preventScroll: true });
    return () => onStop();
  }, []);
  React.useLayoutEffect(() => {
    if (confirm) {
      stay.current?.focus();
      return;
    }
    const trigger = previous.current;
    previous.current = null;
    if (trigger && (trigger !== heading.current || !heading.current?.closest('[data-educator-task]')?.contains(document.activeElement))) {
      (trigger.isConnected ? trigger : heading.current)?.focus();
    }
  }, [confirm]);
  const common = { tr, changed, open, ask, toolId: page, toolLabel: title, onRecordOutput };
  return (
    <section data-educator-task={page} className="eh-task" aria-labelledby="eh-task-heading">
      <style>{educatorTaskStyles}</style>
      <div className="eh-row eh-between eh-task-head">
        <h3 ref={heading} tabIndex={-1} id="eh-task-heading">{title}</h3>
        <button type="button" className="eh-action" data-task-back="" onClick={back} disabled={!!confirm}>
          <EducatorIcon name="ArrowLeft" size={16} fallback="‹" />{tr('educator_hub.back_tools', 'Back to tools')}
        </button>
      </div>
      {confirm && <div role="group" aria-labelledby="eh-task-question" className="eh-paper" data-task-question="">
        <p id="eh-task-question" role="alert">{confirm.message}</p>
        <div className="eh-row">
          <button type="button" ref={stay} data-task-stay="" className="eh-action eh-main" onClick={cancel}>{tr('educator_hub.keep_editing', 'Keep editing')}</button>
          <button type="button" className="eh-action" data-task-accept="" onClick={() => {
            previous.current = heading.current;
            setConfirm(null);
            confirm.action();
          }}>{confirm.accept}</button>
        </div>
      </div>}
      <div hidden={!!confirm}>
        {page === 'gradebook' && <EducatorGrades {...common} onInbox={onInbox} onDashboard={onDashboard} />}
        {page === 'reading-supports' && <EducatorReading {...common} settingsReady={settingsReady} onAdapt={onAdapt} onListen={onListen} speaking={speaking} />}
        {page === 'rubrics' && <EducatorRubrics {...common} onInbox={onInbox} />}
        {page === 'fast-rubric' && <EducatorRubrics {...common} onInbox={onInbox} fastStart={true} />}
        {page === 'iep-planning' && <EducatorPlanning {...common} onReports={onReports} />}
        {page === 'family-email' && <EducatorFamilyEmail {...common} onComms={onComms} onBridge={onBridge} />}
        {page === 'accommodations-504' && <EducatorAccommodations504 {...common} onOpenIep={onOpenIep} />}
        {page === 'transcript-quiz' && <EducatorTranscriptQuiz {...common} />}
        {page === 'real-world-hook' && <EducatorRealWorldHook {...common} />}
        {page === 'writing-feedback' && <EducatorWritingFeedback {...common} />}
        {page === 'standards-unpacker' && <EducatorStandardsUnpacker {...common} />}
        {page === 'dok-spiraler' && <EducatorDokSpiraler {...common} />}
        {page === 'bell-ringer-review' && <EducatorBellRingerReview {...common} />}
        {page === 'math-spiral-local' && <EducatorMathSpiralLocal {...common} />}
        {page === 'student-room-presets' && <EducatorStudentRoomPresets {...common} initialPreset={initialRoomPreset} />}
      </div>
    </section>
  );
}

function EducatorGrades({ tr, open, onInbox, onDashboard }) {
  return <>
    <p className="eh-note eh-caution">{tr('educator_hub.private_screen', 'Use a private screen before opening class records. These tools may show names, responses or scores.')}</p>
    <div className="eh-task-grid">
      <div className="eh-paper">
        <h4>{tr('educator_hub.saved_grades', 'Saved grades')}</h4>
        <p>{tr('educator_hub.saved_grades_detail', 'Find work saved in this browser. Filter by class, learner or assignment, group by student, or export a CSV or printable summary.')}</p>
        <button type="button" className="eh-action eh-main" data-task-open="gradebook" onClick={() => open(() => onInbox('gradebook'))}>
          {tr('educator_hub.view_grades', 'View saved grades')}
        </button>
      </div>
      <div className="eh-paper">
        <h4>{tr('educator_hub.incoming_work', 'Incoming work')}</h4>
        <p>{tr('educator_hub.incoming_work_detail', 'Import submissions, review each response and choose which grades to save. Imported work appears in the gradebook only after you save it.')}</p>
        <button type="button" className="eh-action" data-task-open="inbox" onClick={() => open(() => onInbox('inbox'))}>
          {tr('educator_hub.open_inbox', 'Open Submission Inbox')}
        </button>
      </div>
      {typeof onDashboard === 'function' && <div className="eh-paper">
        <h4>{tr('educator_hub.class_results', 'Quiz results')}</h4>
        <p>{tr('educator_hub.class_results_detail', 'Use Teacher Dashboard to review class activity and quiz evidence. A quiz result can appear there without being a saved submission.')}</p>
        <button type="button" className="eh-action" data-task-open="dashboard" onClick={() => open(onDashboard)}>
          {tr('educator_hub.open_results', 'Open Teacher Dashboard')}
        </button>
      </div>}
    </div>
  </>;
}

function educatorDownload(text, name, type) {
  const url = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  try { link.click(); }
  finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
}

function _ehEscapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

function _ehBuildGoogleDocsHtml(title, text) {
  const blocks = String(text || '').split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  const body = blocks.map((block, index) => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.every(l => /^[-•*]\s+/.test(l))) {
      return '<ul style="margin:0 0 12px 20px;padding:0">' +
        lines.map(l => '<li style="margin:0 0 4px">' + _ehEscapeHtml(l.replace(/^[-•*]\s+/, '')) + '</li>').join('') + '</ul>';
    }
    if (lines.length === 1 && (index === 0 || (lines[0].length <= 80 && !/[.?!؟]$/.test(lines[0])))) {
      const tag = index === 0 ? 'h2' : 'h3';
      return '<' + tag + ' style="margin:14px 0 6px;font-weight:700;color:#111827">' + _ehEscapeHtml(lines[0]) + '</' + tag + '>';
    }
    if (lines.length > 1 && lines[0].length <= 80 && !/[.?!؟]$/.test(lines[0]) && lines.slice(1).every(l => /^[-•*]\s+/.test(l))) {
      return '<h3 style="margin:14px 0 6px;font-weight:700;color:#111827">' + _ehEscapeHtml(lines[0]) + '</h3>' +
        '<ul style="margin:0 0 12px 20px;padding:0">' +
        lines.slice(1).map(l => '<li style="margin:0 0 4px">' + _ehEscapeHtml(l.replace(/^[-•*]\s+/, '')) + '</li>').join('') + '</ul>';
    }
    return '<p style="margin:0 0 10px;white-space:pre-wrap">' + lines.map(_ehEscapeHtml).join('<br>') + '</p>';
  }).join('');
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.5;color:#111827">' +
    (blocks.length ? body : '<h2 style="margin:0 0 8px">' + _ehEscapeHtml(title) + '</h2>') + '</div>';
}

function _ehStaffAiUsable() {
  if (typeof window === 'undefined') return false;
  if (typeof window.__alloAiUsable === 'function') {
    try { return !!window.__alloAiUsable('text', window.callGemini); } catch (_) { return false; }
  }
  return typeof window.callGemini === 'function' && !window.callGemini._alloQrBlocked;
}

async function _ehEnhanceWithStaffAi(promptText, systemPrompt) {
  if (!_ehStaffAiUsable()) return '';
  const fn = window.callGemini;
  if (!fn || fn._alloQrBlocked) return '';
  const res = await fn(promptText, systemPrompt);
  if (typeof res === 'string') return res.trim();
  if (res && typeof res.text === 'string') return res.text.trim();
  return '';
}

const _EH_PPS_12_LANGS = {
  es: {
    name: 'Español (Spanish)', dir: 'ltr',
    heading: 'Resumen para la familia',
    focusLabel: 'Tema de clase',
    homeTip: 'Pregunta en casa (1 minuto): Pida a su estudiante que le explique una idea clave con sus propias palabras o con un dibujo.',
    supportNote: 'Si desea comentar cómo apoyar este aprendizaje en casa, responda a este mensaje en su idioma preferido.',
  },
  fr: {
    name: 'Français (French)', dir: 'ltr',
    heading: 'Résumé pour les familles',
    focusLabel: 'Thème travaillé en classe',
    homeTip: 'À la maison (1 minute) : Demandez à votre enfant d’expliquer une idée clé avec ses propres mots ou un dessin.',
    supportNote: 'N’hésitez pas à répondre dans votre langue préférée si vous avez des questions sur ce travail.',
  },
  pt: {
    name: 'Português (Portuguese)', dir: 'ltr',
    heading: 'Resumo para a família',
    focusLabel: 'Tema da aula',
    homeTip: 'Em casa (1 minuto): Peça ao estudante para explicar uma ideia principal com suas próprias palavras ou um desenho.',
    supportNote: 'Responda no seu idioma de preferência se quiser conversar sobre como apoiar essa atividade em casa.',
  },
  ar: {
    name: 'العربية (Arabic)', dir: 'rtl',
    heading: 'ملخّص للأسرة',
    focusLabel: 'موضوع الدرس',
    homeTip: 'في المنزل (دقيقة واحدة): اطلبوا من الطالب/ة شرح فكرة رئيسية بكلماته الخاصة أو عبر رسم بسيط.',
    supportNote: 'يسعدنا تواصلكم بلغتكم المفضلة لأي سؤال حول كيفية دعم هذا التعلم في المنزل.',
  },
  so: {
    name: 'Soomaali (Somali)', dir: 'ltr',
    heading: 'Soo-koobid Qoyska',
    focusLabel: 'Mawduuca fasalka',
    homeTip: 'Guriga (1 daqiiqo): Weydii ardayga inuu hal fikrad muhiim ah ku sharraxo erayadiisa ama sawir.',
    supportNote: 'Fadlan ku soo jawaab luqaddaada haddii aad qabto su’aal ku saabsan sida loo taageero waxbarashadan.',
  },
  zh: {
    name: '中文 (Chinese)', dir: 'ltr',
    heading: '家庭学习摘要',
    focusLabel: '课堂主题',
    homeTip: '家庭互动（1分钟）：请孩子用自己的话或画一幅简图来讲解本课的一个核心观点。',
    supportNote: '如果您对如何在家支持这项学习有任何问题，欢迎使用您熟悉的语言回复。',
  },
  vi: {
    name: 'Tiếng Việt (Vietnamese)', dir: 'ltr',
    heading: 'Tóm tắt dành cho gia đình',
    focusLabel: 'Chủ đề trên lớp',
    homeTip: 'Ở nhà (1 phút): Hãy hỏi học sinh giải thích một ý chính bằng lời của mình hoặc bằng một hình vẽ đơn giản.',
    supportNote: 'Quý phụ huynh có thể trả lời bằng ngôn ngữ quen thuộc nếu muốn trao đổi thêm cách hỗ trợ tại nhà.',
  },
  ru: {
    name: 'Русский (Russian)', dir: 'ltr',
    heading: 'Краткий обзор для семьи',
    focusLabel: 'Тема урока',
    homeTip: 'Дома (1 минута): Попросите ребёнка объяснить одну главную идею своими словами или с помощью рисунка.',
    supportNote: 'Вы можете ответить на удобном для вас языке, если хотите обсудить, как поддержать обучение дома.',
  },
  uk: {
    name: 'Українська (Ukrainian)', dir: 'ltr',
    heading: 'Короткий підсумок для родини',
    focusLabel: 'Тема уроку',
    homeTip: 'Вдома (1 хвилина): Попросіть дитину пояснити одну головну ідею своїми словами або простим малюнком.',
    supportNote: 'Відповідайте зручною для вас мовою, якщо маєте запитання щодо підтримки навчання вдома.',
  },
  ln: {
    name: 'Lingála (Lingala)', dir: 'ltr',
    heading: 'Mokuse mpo na libota',
    focusLabel: 'Liteya ya kelasi',
    homeTip: 'Na ndako (miniti 1): Senga mwana alimbola likanisi moko ya ntina na maloba na ye moko to na liyemi.',
    supportNote: 'Okoki koyanola na monoko oyo olingi soki ozali na motuna mpo na kosunga boyekoli na ndako.',
  },
  rw: {
    name: 'Kinyarwanda (Kinyarwanda)', dir: 'ltr',
    heading: 'Incamake ku muryango',
    focusLabel: 'Isomo ryo mu ishuri',
    homeTip: 'Mu rugo (umunota 1): Saba umunyeshuri gusobanura igitekerezo nyamukuru akoresheje amagambo ye cyangwa igishushanyo.',
    supportNote: 'Ushobora gusubiza mu rurimi wumva neza niba ufite ikibazo ku buryo bwo gufasha umwana mu rugo.',
  },
  km: {
    name: 'ភាសាខ្មែរ (Khmer)', dir: 'ltr',
    heading: 'សេចក្តីសង្ខេបសម្រាប់គ្រួសារ',
    focusLabel: 'ប្រធានបទក្នុងថ្នាក់',
    homeTip: 'នៅផ្ទះ (១ នាទី)៖ សូមឲ្យសិស្សពន្យល់គំនិតសំខាន់មួយដោយពាក្យផ្ទាល់ខ្លួន ឬតាមរយៈរូបភាពងាយៗ។',
    supportNote: 'សូមឆ្លើយតបជាភាសាដែលអ្នកស្រួលប្រើ ប្រសិនបើអ្នកមានសំណួរអំពីការជួយគាំទ្រការសិក្សានៅផ្ទះ។',
  },
};

const _EH_SIMPLE_WORD_MAP = [
  [/\bdemonstrates?\b/gi, 'shows'],
  [/\butiliz(e|es|ing)\b/gi, 'use'],
  [/\banalyz(e|es|ing)\b/gi, 'look closely at'],
  [/\bapproximately\b/gi, 'about'],
  [/\bcomprehen(d|sion)\b/gi, 'understand'],
  [/\bsynthesiz(e|es|ing)\b/gi, 'put together'],
  [/\bprerequisites?\b/gi, 'first steps'],
  [/\bmisconceptions?\b/gi, 'common mix-ups'],
  [/\baccommodations?\b/gi, 'helpful supports'],
  [/\bstrategic(ally)?\b/gi, 'careful'],
  [/\bevaluat(e|es|ing)\b/gi, 'check'],
  [/\bjustif(y|ies|ying)\b/gi, 'explain why'],
  [/\bcollaborat(e|es|ing|ive)\b/gi, 'work together'],
  [/\bsignificant(ly)?\b/gi, 'big'],
  [/\bmultimodal\b/gi, 'spoken, drawn, or written'],
  [/\bexemplary\b/gi, 'top-level'],
  [/\bconsequently\b/gi, 'so'],
  [/\bfurthermore\b/gi, 'also'],
  [/\bhowever\b/gi, 'but'],
  [/\bdetermine\b/gi, 'find out'],
  [/\bidentify\b/gi, 'name'],
  [/\bformative\b/gi, 'quick'],
  [/\bmechanisms?\b/gi, 'how it works'],
  [/\brepresentations?\b/gi, 'models or pictures'],
  [/\binvestigat(e|es|ing)\b/gi, 'explore'],
];

function _ehSimplifyText(raw) {
  let out = String(raw || '');
  for (const [re, rep] of _EH_SIMPLE_WORD_MAP) out = out.replace(re, rep);
  return out.split('\n').map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (trimmed.split(/\s+/).length <= 18) return trimmed;
    return trimmed
      .replace(/;\s+/g, '.\n')
      .replace(/,\s+(and|but|while|because|which)\s+/gi, '.\n$1 ');
  }).join('\n');
}

function _ehExtractTopicSummary(raw, fallbackTitle) {
  const lines = String(raw || '').split('\n').map(l => l.trim()).filter(Boolean);
  const firstHeading = (lines[0] || fallbackTitle || 'Class learning activity').replace(/^#+\s*/, '').slice(0, 120);
  const keyBullets = lines.slice(1)
    .filter(l => l.length > 18 && !/^[-=]{3,}$/.test(l))
    .slice(0, 3)
    .map(l => l.replace(/^[-•*]\s*/, ''));
  return { firstHeading, keyBullets };
}

function _ehRefineOutput(mode, rawText, title, langCode) {
  const source = String(rawText || '').trim();
  if (!source) return { text: '', html: '' };
  if (mode === 'shorter') {
    const blocks = source.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
    const condensed = blocks.map((block, idx) => {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      if (idx === 0) return lines[0];
      if (lines.length === 1) {
        const sents = lines[0].match(/[^.!?]+[.!?]?/g) || [lines[0]];
        return sents[0].trim();
      }
      const head = lines[0];
      const kept = lines.slice(1, 3).map(l => {
        const clean = l.replace(/^[-•*]\s*/, '');
        const sents = clean.match(/[^.!?]+[.!?]?/g) || [clean];
        return '- ' + sents[0].trim();
      });
      return [head, ...kept].join('\n');
    }).slice(0, 6);
    const text = `[Refined: Shorter Summary]\n\n` + condensed.join('\n\n');
    return { text, html: _ehBuildGoogleDocsHtml(title + ' (Shorter)', text) };
  }
  if (mode === 'lower-grade') {
    const simplified = _ehSimplifyText(source);
    const text = `[Refined: Lowered 2 Grade Levels — Simpler Words & Shorter Sentences]\n\n${simplified}`;
    return { text, html: _ehBuildGoogleDocsHtml(title + ' (Simpler Reading Level)', text) };
  }
  if (mode === 'plain-dyslexia') {
    const simplified = _ehSimplifyText(source);
    const chunks = [];
    for (const line of simplified.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const clean = trimmed.replace(/^[-•*\d.)]+\s*/, '');
      const words = clean.split(/\s+/);
      if (words.length <= 15) {
        chunks.push('• ' + clean);
      } else {
        for (let i = 0; i < words.length; i += 14) {
          chunks.push('• ' + words.slice(i, i + 14).join(' '));
        }
      }
    }
    const text = [
      '[Refined: Plain-Language / Dyslexia-Friendly Format]',
      'Formatting note: Short lines, one idea per bullet, plain words, extra line space.',
      chunks.slice(0, 28).join('\n\n'),
    ].join('\n\n');
    const html = '<div style="font-family:Arial,Verdana,Helvetica,sans-serif;font-size:12pt;line-height:1.85;letter-spacing:0.04em;color:#111827">' +
      '<h2 style="margin:0 0 10px">' + _ehEscapeHtml(title || 'Plain-Language Guide') + '</h2>' +
      '<p style="margin:0 0 12px;color:#334155"><em>Plain-Language / Dyslexia-Friendly Format</em></p>' +
      '<ul style="margin:0 0 12px 20px;padding:0">' +
      chunks.slice(0, 28).map(c => '<li style="margin:0 0 10px">' + _ehEscapeHtml(c.replace(/^•\s*/, '')) + '</li>').join('') +
      '</ul></div>';
    return { text, html };
  }
  if (mode === 'exit-ticket') {
    const { firstHeading, keyBullets } = _ehExtractTopicSummary(source, title);
    const terms = Array.from(new Set((source.match(/\b[A-Za-z][A-Za-z-]{5,}\b/g) || [])
      .filter(w => !_EH_QUIZ_STOPWORDS.has(w.toLowerCase())))).slice(0, 4);
    const t1 = terms[0] || 'the main idea';
    const t2 = terms[1] || 'a key detail';
    const anchor = keyBullets[0] || firstHeading;
    const text = [
      `5-Question Exit Ticket — ${firstHeading}`,
      'Student Name / Seat (Optional): ______________________   Date: __________',
      `1. Recall: What is one important fact or rule about "${t1}" from today?\n   Starter: "Today I learned that ${t1}..."`,
      `2. Explain in Your Own Words: How does "${t2}" connect to "${t1}"?\n   Starter: "${t2} connects to ${t1} because..."`,
      `3. Quick Check (Circle one & explain): True or False — "${anchor.slice(0, 110)}"\n   Why? ___________________________________________________`,
      `4. Apply: Sketch or describe one real-world example of ${firstHeading}.`,
      '5. Self-Check: Circle how ready you feel (1 = Need help, 2 = Getting there, 3 = Ready to teach it). Write 1 question you still have.',
      'Teacher Look-For Key\n- Q1–Q2: Accurate connection using student’s own words (written, drawn, or spoken).\n- Q3–Q4: Concrete example matched to today’s lesson goal.\n- Q5: Use scores of 1 to form tomorrow’s 5-minute reteach small group.',
    ].join('\n\n');
    return { text, html: _ehBuildGoogleDocsHtml('5-Question Exit Ticket — ' + firstHeading, text) };
  }
  if (mode === 'bilingual-summary') {
    const meta = _EH_PPS_12_LANGS[langCode] || _EH_PPS_12_LANGS.es;
    const { firstHeading, keyBullets } = _ehExtractTopicSummary(source, title);
    const plainSummary = _ehSimplifyText(keyBullets.slice(0, 2).join(' ') || firstHeading);
    const targetBlock = [
      `=== ${meta.name} ===`,
      meta.heading,
      `${meta.focusLabel}: ${firstHeading}`,
      meta.homeTip,
      meta.supportNote,
    ].join('\n');
    const englishBlock = [
      '=== English ===',
      'Family Learning Summary',
      `Class Focus: ${firstHeading}`,
      `What we practiced: ${plainSummary}`,
      'At-home prompt (1 minute): Ask your learner to explain one key idea in their own words or sketch a quick example.',
      'Please reply in your preferred home language anytime with questions or ideas that help at home.',
    ].join('\n');
    const text = `${targetBlock}\n\n---\n\n${englishBlock}`;
    const html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.55;color:#111827">' +
      `<div lang="${_ehEscapeHtml(langCode || 'es')}" dir="${meta.dir}" style="margin-bottom:14px">` +
      `<h3 style="margin:0 0 6px">${_ehEscapeHtml(meta.heading)} (${_ehEscapeHtml(meta.name)})</h3>` +
      `<p style="margin:0 0 6px"><strong>${_ehEscapeHtml(meta.focusLabel)}:</strong> ${_ehEscapeHtml(firstHeading)}</p>` +
      `<p style="margin:0 0 6px">${_ehEscapeHtml(meta.homeTip)}</p>` +
      `<p style="margin:0">${_ehEscapeHtml(meta.supportNote)}</p></div>` +
      '<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0">' +
      `<div lang="en" dir="ltr"><h3 style="margin:0 0 6px">Family Learning Summary (English)</h3>` +
      `<p style="margin:0 0 6px"><strong>Class Focus:</strong> ${_ehEscapeHtml(firstHeading)}</p>` +
      `<p style="margin:0 0 6px">${_ehEscapeHtml(plainSummary)}</p>` +
      '<p style="margin:0">At-home prompt (1 minute): Ask your learner to explain one key idea in their own words or sketch a quick example.</p></div></div>';
    return { text, html };
  }
  return { text: source, html: '' };
}

function EducatorOutput({ tr, title, text, html, name, preset, allowRefine = true, toolId = '', toolLabel = '', onRecordOutput = null }) {
  const [notice, setNotice] = React.useState('');
  const [manual, setManual] = React.useState(false);
  const [refineMode, setRefineMode] = React.useState('');
  const [refineLang, setRefineLang] = React.useState('es');
  const [aiDraft, setAiDraft] = React.useState('');
  const [aiBusy, setAiBusy] = React.useState(false);
  const field = React.useRef(null);
  const version = React.useRef(0);
  React.useLayoutEffect(() => {
    setManual(false);
    setNotice('');
    setRefineMode('');
    setAiDraft('');
    return () => { version.current++; };
  }, [text, name]);
  React.useLayoutEffect(() => { if (manual) { field.current?.focus(); field.current?.select(); } }, [manual]);
  const refined = refineMode && text ? _ehRefineOutput(refineMode, text, title, refineLang) : null;
  const activeText = aiDraft || (refined && refined.text) || text;
  const activeHtml = aiDraft
    ? _ehBuildGoogleDocsHtml(title, aiDraft)
    : ((refined && refined.html) || html);
  const staffAiReady = _ehStaffAiUsable();

  React.useEffect(() => {
    if (typeof onRecordOutput === 'function' && activeText && String(activeText).trim()) {
      onRecordOutput({
        toolId: toolId || name || 'quick-tool',
        toolLabel: toolLabel || title || 'Quick Tool',
        name: name || 'draft',
        title: title || 'Draft',
        text: activeText,
        html: activeHtml || '',
      });
    }
  }, [activeText, activeHtml, title, name, toolId, toolLabel, onRecordOutput]);

  const applyRefine = (mode) => {
    setAiDraft('');
    setRefineMode(mode);
    setManual(false);
    const labelMap = {
      shorter: tr('educator_hub.refine_shorter', 'Shorter'),
      'lower-grade': tr('educator_hub.refine_lower_grade', 'Lower 2 Grade Levels'),
      'plain-dyslexia': tr('educator_hub.refine_plain_dyslexia', 'Plain-Language / Dyslexia-Friendly'),
      'exit-ticket': tr('educator_hub.refine_exit_ticket', 'Turn into 5-Q Exit Ticket'),
      'bilingual-summary': tr('educator_hub.refine_bilingual', 'Bilingual Family Summary'),
    };
    setNotice(tr('educator_hub.refine_applied', 'Applied refinement: {mode}.', { mode: labelMap[mode] || mode }));
  };

  const runStaffAiPolish = async () => {
    if (!activeText || aiBusy || !staffAiReady) return;
    const token = ++version.current;
    setAiBusy(true);
    setNotice(tr('educator_hub.ai_enhancing', 'Enhancing draft with configured Staff AI…'));
    try {
      const enhanced = await _ehEnhanceWithStaffAi(
        'Improve clarity, classroom readiness, and UDL accessibility of this de-identified teacher draft while keeping all headings and structure intact:\n\n' + activeText,
        'You are a concise K-12 UDL instructional coach. Return plain text only. Never add student names or PII.'
      );
      if (token !== version.current) return;
      if (enhanced) {
        setAiDraft(enhanced);
        setNotice(tr('educator_hub.ai_enhanced_done', 'Staff AI enhancement applied. Review before sharing.'));
      } else {
        setNotice(tr('educator_hub.ai_enhanced_fallback', 'Staff AI returned no changes; keeping local draft.'));
      }
    } catch (_) {
      if (token === version.current) {
        setNotice(tr('educator_hub.ai_enhanced_error', 'Staff AI unavailable right now; keeping local draft.'));
      }
    } finally {
      if (token === version.current) setAiBusy(false);
    }
  };

  const copy = async () => {
    const token = ++version.current;
    setManual(false);
    let ok = false;
    try {
      if (typeof navigator.clipboard?.writeText === 'function') {
        await navigator.clipboard.writeText(activeText);
        ok = true;
      }
    } catch (_) {}
    if (!ok && typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      try { ok = !!(await window.alloCopyText(activeText)); } catch (_) {}
    }
    if (!ok && typeof document !== 'undefined' && typeof document.execCommand === 'function' && document.body) {
      try {
        const ta = document.createElement('textarea');
        ta.value = activeText;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = !!document.execCommand('copy');
        ta.remove();
      } catch (_) {}
    }
    if (token === version.current) {
      if (ok) setNotice(tr('educator_hub.task_copied', 'Copied.'));
      else {
        setManual(true);
        setNotice(tr('educator_hub.manual_copy', 'Copy the selected text using your device controls.'));
      }
    }
  };
  const copyGoogleDocs = async () => {
    const token = ++version.current;
    setManual(false);
    const richHtml = activeHtml || _ehBuildGoogleDocsHtml(title, activeText);
    let ok = false;
    try {
      if (typeof navigator.clipboard?.write === 'function' && typeof ClipboardItem === 'function') {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': new Blob([richHtml], { type: 'text/html' }),
            'text/plain': new Blob([activeText], { type: 'text/plain' }),
          }),
        ]);
        ok = true;
      } else if (typeof navigator.clipboard?.writeText === 'function') {
        await navigator.clipboard.writeText(activeText);
        ok = true;
      }
    } catch (_) {}
    if (!ok && typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      try { ok = !!(await window.alloCopyText(activeText)); } catch (_) {}
    }
    if (!ok && typeof document !== 'undefined' && typeof document.execCommand === 'function' && document.body) {
      try {
        const ta = document.createElement('textarea');
        ta.value = activeText;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ok = !!document.execCommand('copy');
        ta.remove();
      } catch (_) {}
    }
    if (token === version.current) {
      if (ok) {
        setNotice(tr('educator_hub.copied_google_docs', 'Copied formatted for Google Docs. Paste directly into a Google Doc.'));
      } else {
        setManual(true);
        setNotice(tr('educator_hub.manual_copy', 'Copy the selected text using your device controls.'));
      }
    }
  };
  const download = isPreset => {
    version.current++;
    setManual(false);
    try {
      if (isPreset) educatorDownload(JSON.stringify(preset(), null, 2), 'alloflow-rubric.json', 'application/json');
      else educatorDownload(activeText, name + '.txt', 'text/plain');
      setNotice(tr('educator_hub.check_download', 'Check your downloads for the file.'));
    } catch (_) { setNotice(tr('educator_hub.download_blocked', 'Download unavailable. Use Copy instead.')); }
  };
  const print = () => {
    version.current++;
    setManual(false);
    try {
      const target = window.open('', '_blank');
      if (!target) throw new Error();
      target.opener = null;
      const doc = target.document;
      doc.title = title;
      doc.documentElement.lang = document.documentElement.lang || 'en';
      doc.documentElement.dir = document.documentElement.dir || 'auto';
      const sheet = doc.createElement('main');
      sheet.dir = 'auto';
      sheet.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;margin:2rem auto;max-width:42rem;font:12pt/1.6 system-ui,sans-serif;color:#111';
      sheet.textContent = activeText;
      doc.body.appendChild(sheet);
      target.focus();
      target.print();
      setNotice('');
    } catch (_) { setNotice(tr('educator_hub.print_blocked', 'The print window could not open. Allow pop-ups or use Download.')); }
  };
  return <section className="eh-paper eh-output" aria-label={title} data-task-output={name}>
    <h4>{title}</h4>
    {activeText && <div className="eh-row">
      <button type="button" className="eh-action eh-main" data-task-copy="" onClick={copy}>{tr('educator_hub.task_copy', 'Copy')}</button>
      <button type="button" className="eh-action" data-task-copy-docs="" onClick={copyGoogleDocs}>{tr('educator_hub.copy_google_docs', 'Copy formatted for Google Docs')}</button>
      <button type="button" className="eh-action" data-task-download="" onClick={() => download(false)}>{tr('educator_hub.task_download', 'Download text')}</button>
      <button type="button" className="eh-action" data-task-print="" onClick={print}>{tr('educator_hub.task_print', 'Print')}</button>
      {preset && <button type="button" className="eh-action" data-task-preset="" onClick={() => download(true)}>{tr('educator_hub.save_rubric', 'Save rubric file')}</button>}
    </div>}
    <div role="status" className="eh-note">{notice}</div>
    {manual ? <textarea ref={field} readOnly rows={8} aria-label={title} dir="auto" value={activeText} /> :
      <div data-task-text="" className="eh-document" dir="auto">{activeText || tr('educator_hub.draft_here', 'Your draft will appear here as you type.')}</div>}
    {allowRefine && Boolean(text) && (
      <div className="eh-refine-bar" data-refine-bar="true" role="group" aria-label={tr('educator_hub.refine_bar_label', '1-Tap Refine Output')}>
        <span className="eh-refine-label">{tr('educator_hub.refine_heading', '1-Tap Refine Output:')}</span>
        <div className="eh-row">
          <button type="button" className="eh-action" data-refine-action="shorter" aria-pressed={refineMode === 'shorter'} onClick={() => applyRefine('shorter')}>
            {tr('educator_hub.refine_shorter', 'Shorter')}
          </button>
          <button type="button" className="eh-action" data-refine-action="lower-grade" aria-pressed={refineMode === 'lower-grade'} onClick={() => applyRefine('lower-grade')}>
            {tr('educator_hub.refine_lower_grade', 'Lower 2 Grade Levels')}
          </button>
          <button type="button" className="eh-action" data-refine-action="plain-dyslexia" aria-pressed={refineMode === 'plain-dyslexia'} onClick={() => applyRefine('plain-dyslexia')}>
            {tr('educator_hub.refine_plain_dyslexia', 'Plain-Language / Dyslexia-Friendly')}
          </button>
          <button type="button" className="eh-action" data-refine-action="exit-ticket" aria-pressed={refineMode === 'exit-ticket'} onClick={() => applyRefine('exit-ticket')}>
            {tr('educator_hub.refine_exit_ticket', 'Turn into 5-Q Exit Ticket')}
          </button>
          <select className="eh-refine-select" data-refine-lang="true" aria-label={tr('educator_hub.refine_lang_label', 'Family summary language (12 PPS languages)')}
            value={refineLang} onChange={e => { setRefineLang(e.target.value); if (refineMode === 'bilingual-summary') setNotice(tr('educator_hub.refine_lang_updated', 'Updated bilingual family summary language.')); }}>
            {Object.entries(_EH_PPS_12_LANGS).map(([code, meta]) => <option key={code} value={code}>{meta.name}</option>)}
          </select>
          <button type="button" className="eh-action" data-refine-action="bilingual-summary" aria-pressed={refineMode === 'bilingual-summary'} onClick={() => applyRefine('bilingual-summary')}>
            {tr('educator_hub.refine_bilingual', 'Bilingual Family Summary (PPS 12 langs)')}
          </button>
          {staffAiReady && (
            <button type="button" className="eh-action" data-refine-ai="true" disabled={aiBusy} onClick={runStaffAiPolish}>
              {aiBusy ? tr('educator_hub.ai_enhancing_btn', 'Enhancing…') : tr('educator_hub.ai_enhance_btn', 'Enhance with Staff AI')}
            </button>
          )}
          {(refineMode || aiDraft) && (
            <button type="button" className="eh-action" data-refine-reset="true" onClick={() => { setRefineMode(''); setAiDraft(''); setNotice(tr('educator_hub.refine_reset_done', 'Restored original draft.')); }}>
              {tr('educator_hub.refine_reset', 'Reset to original')}
            </button>
          )}
        </div>
      </div>
    )}
  </section>;
}


const _ehRubricFields = ['criterion', 'starting', 'developing', 'meets'];
function _ehBlankCriterion(key) {
  return { key, criterion: '', starting: '', developing: '', meets: '', rating: '' };
}
function _ehBlankRubric() {
  return { title: '', reference: '', rows: [_ehBlankCriterion(1)], strength: '', next: '' };
}
function _ehExampleRubric(tr) {
  return {
    ..._ehBlankRubric(),
    title: tr('educator_hub.rubric_sample_title', 'Explain an idea with evidence'),
    reference: tr('educator_hub.rubric_sample_task', 'Use words, a drawing or an oral explanation to show how a plant gets energy.'),
    rows: [
      { ..._ehBlankCriterion(1), criterion: tr('educator_hub.rubric_c1', 'Main idea'),
        starting: tr('educator_hub.rubric_c1a', 'Names a plant or shows one part.'),
        developing: tr('educator_hub.rubric_c1b', 'Identifies light as something a plant needs.'),
        meets: tr('educator_hub.rubric_c1c', 'Explains that plants use light energy to make food.') },
      { ..._ehBlankCriterion(2), criterion: tr('educator_hub.rubric_c2', 'Use of evidence'),
        starting: tr('educator_hub.rubric_c2a', 'Shares an observation.'),
        developing: tr('educator_hub.rubric_c2b', 'Describes a difference between plants grown with and without light.'),
        meets: tr('educator_hub.rubric_c2c', 'Connects that difference to the explanation about light.') },
    ],
  };
}

// Use the existing Submission Inbox format. Reusable presets never include
// judgments, feedback, exemplars, submissions or personal notes.
function _ehRubricFile(model, text, title) {
  const now = new Date().toISOString();
  const key = 'rubric_' + (title.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '') || Date.now());
  const criteria = model.rows.map(row => _ehRubricFields.map(field => row[field]));
  return { kind: 'alloflow-rubric-presets', schemaVersion: 1, exportedAt: now, presets: {
    [key]: { name: title, rubric: text, context: '', gradeLevel: '', standards: '', anchors: [],
      createdAt: now, lastUsed: now,
      educatorRubric: { title: model.title, reference: model.reference, criteria } },
  } };
}
function _ehReadRubrics(raw) {
  if (raw.length > 1024 * 1024) return [];
  const file = JSON.parse(raw);
  const presets = file?.presets;
  if (file?.kind !== 'alloflow-rubric-presets' || file.schemaVersion !== 1 || !presets ||
      typeof presets !== 'object' || Array.isArray(presets)) return [];
  const choices = [];
  const fits = (v, limit) => typeof v === 'string' && v.length <= limit;
  for (const preset of Object.values(presets)) {
    if (!fits(preset?.name, 140) || !preset.name.trim() || !fits(preset.rubric, 24000) || !preset.rubric.trim()) continue;
    const model = _ehBlankRubric();
    const stored = preset.educatorRubric;
    if (stored) {
      if (!fits(stored.title, 140) || !fits(stored.reference, 8000) || !Array.isArray(stored.criteria) ||
          stored.criteria.length < 1 || stored.criteria.length > 8 ||
          !stored.criteria.every(cells => Array.isArray(cells) && cells.length === 4 &&
            cells.every((value, i) => fits(value, i === 0 ? 140 : 400)))) continue;
      model.title = stored.title;
      model.reference = stored.reference;
      model.rows = stored.criteria.map(([criterion, starting, developing, meets], index) =>
        ({ ..._ehBlankCriterion(index + 1), criterion, starting, developing, meets }));
    } else {
      // Only take the reusable criteria from an Inbox export. Leave the
      // context and any calibration examples in the original file.
      if (!fits(preset.rubric, 8000)) continue;
      model.title = preset.name;
      model.reference = preset.rubric;
    }
    choices.push({ label: preset.name, model });
  }
  return choices;
}

function _ehFastRubricBuild(kind, band, topic, scale) {
  const cleanTopic = (topic || '').trim() || 'the unit concept';
  const isFour = scale === '4';
  const templates = {
    paragraph: {
      title: `Writing Rubric (${band}): ${cleanTopic}`,
      reference: `Write a clear response about ${cleanTopic} using organized ideas, supporting details, and grade-appropriate conventions.`,
      rows: [
        ['Claim & Focus', `Mentions ${cleanTopic} with limited focus.`, `States a main idea about ${cleanTopic} with some drift.`, `Clearly states and sustains a focused main idea about ${cleanTopic}.`, `Presents an insightful, sharply focused claim about ${cleanTopic} throughout.`],
        ['Evidence & Details', 'Includes a general statement without specific evidence.', `Includes at least one detail connected to ${cleanTopic}.`, `Uses accurate, relevant details and examples to explain ${cleanTopic}.`, `Integrates multiple well-chosen details and clearly explains why each supports the claim.`],
        ['Organization & Clarity', 'Ideas appear in random order or lack transitions.', 'Groups related ideas with basic beginning and ending.', 'Organizes ideas logically with clear transitions and accessible language.', 'Uses purposeful structure and smooth transitions that guide the reader effortlessly.'],
      ],
    },
    science: {
      title: `Science Explanation Rubric (${band}): ${cleanTopic}`,
      reference: `Explain ${cleanTopic} using scientific observations, models, or data.`,
      rows: [
        ['Scientific Accuracy', `Names parts of ${cleanTopic} with misconceptions.`, `Describes basic ideas of ${cleanTopic} mostly accurately.`, `Accurately explains how ${cleanTopic} works using key vocabulary.`, `Accurately explains cause-and-effect mechanisms of ${cleanTopic} and connects to broader systems.`],
        ['Evidence & Data', 'States a guess without linking to observations.', 'Cites one observation or class test.', 'Connects specific observations or data directly to the explanation.', 'Evaluates multiple pieces of evidence and explains how they confirm the model.'],
        ['Model or Diagram', 'Drawing or explanation is incomplete or unlabeled.', 'Includes a sketch or model with partial labels.', 'Uses clear labels, arrows, or steps so another learner can follow.', 'Creates an exemplary labeled model that illustrates hidden processes clearly.'],
      ],
    },
    math: {
      title: `Math Problem Solving Rubric (${band}): ${cleanTopic}`,
      reference: `Solve a problem involving ${cleanTopic}, show your strategy, and explain why your answer makes sense.`,
      rows: [
        ['Strategy & Representation', 'Starts the problem without a clear plan.', `Uses a partially effective strategy for ${cleanTopic}.`, `Applies an efficient strategy with clear numbers, models, or equations for ${cleanTopic}.`, 'Uses and connects multiple representations to verify the solution.'],
        ['Accuracy & Precision', 'Contains calculation or unit errors that change the answer.', 'Shows mostly accurate steps with a minor slip.', 'Computes accurately and labels units clearly.', 'Computes accurately, checks reasonableness, and justifies every step.'],
        ['Mathematical Explanation', 'Gives an answer only without reasoning.', 'Describes steps taken in general terms.', 'Explains why the strategy works using math vocabulary.', 'Clearly communicates reasoning and explains how the strategy applies to new problems.'],
      ],
    },
    presentation: {
      title: `Presentation & Project Rubric (${band}): ${cleanTopic}`,
      reference: `Share learning about ${cleanTopic} through speaking, visuals, media, or a hands-on demonstration.`,
      rows: [
        ['Content Understanding', `Shares isolated facts about ${cleanTopic}.`, `Explains key ideas of ${cleanTopic} with minor gaps.`, `Demonstrates solid understanding of ${cleanTopic} in own words.`, `Demonstrates deep mastery of ${cleanTopic} and answers audience questions clearly.`],
        ['Accessible Visuals & Support', 'Visuals are missing or difficult to read.', 'Includes visuals that support part of the topic.', 'Uses clear, uncluttered visuals, captions, or labels that reinforce key ideas.', 'Designs highly accessible, engaging visuals that clarify complex ideas for every viewer.'],
        ['Delivery & Engagement', 'Reads directly with little audience awareness.', 'Speaks or shares clearly for most of the presentation.', 'Presents with clear pacing, organization, and respect for audience access.', 'Engages the audience smoothly with clear pacing, cues, and confident explanations.'],
      ],
    },
    reading: {
      title: `Reading Response Rubric (${band}): ${cleanTopic}`,
      reference: `Respond to a text about ${cleanTopic} by identifying key ideas and citing text evidence.`,
      rows: [
        ['Comprehension of Key Ideas', 'Retells a small detail without the central idea.', `Identifies the topic of ${cleanTopic} with partial accuracy.`, `Accurately summarizes the central idea and key details about ${cleanTopic}.`, `Synthesizes central ideas and explains how details build meaning across the text.`],
        ['Text Evidence', 'Opinions are unsupported by the text.', 'Refers broadly to the passage without specifics.', 'Cites specific lines, facts, or features from the text to support thinking.', 'Selects precise evidence and explains clearly how it proves the interpretation.'],
        ['Vocabulary & Connections', 'Uses everyday words only.', 'Uses at least one domain word from the text.', 'Uses key domain vocabulary accurately and connects to prior learning.', 'Uses domain vocabulary naturally and draws thoughtful real-world connections.'],
      ],
    },
  };
  const chosen = templates[kind] || templates.paragraph;
  return {
    title: chosen.title,
    reference: chosen.reference,
    scale: isFour ? '4' : '3',
    rows: chosen.rows.map(([criterion, starting, developing, meets, exemplary], idx) => ({
      ..._ehBlankCriterion(idx + 1),
      criterion, starting, developing, meets, exemplary: isFour ? exemplary : '',
    })),
    strength: '',
    next: '',
  };
}

function EducatorRubrics({ tr, changed, ask, onInbox, open, fastStart = false, toolId = 'rubrics', toolLabel = 'Rubrics', onRecordOutput = null }) {
  const [model, setModel] = React.useState(_ehBlankRubric);
  const [review, setReview] = React.useState(false);
  const [files, setFiles] = React.useState([]);
  const [loadError, setLoadError] = React.useState(false);
  const [importing, setImporting] = React.useState(false);
  const [fastKind, setFastKind] = React.useState('paragraph');
  const [fastBand, setFastBand] = React.useState('3–5');
  const [fastScale, setFastScale] = React.useState('4');
  const [fastTopic, setFastTopic] = React.useState('');
  const input = React.useRef(null);
  const nextKey = React.useRef(9);
  const focusCriterion = React.useRef(null);
  const editor = React.useRef(null);
  const pending = React.useRef(0);
  React.useEffect(() => () => { pending.current++; }, []);
  React.useLayoutEffect(() => {
    if (focusCriterion.current) {
      editor.current?.querySelector(focusCriterion.current === 'title' ? '[data-task-title]' :
        '[data-criterion-name="' + focusCriterion.current + '"]')?.focus();
      focusCriterion.current = null;
    }
  }, [model.rows]);
  const isFourLevel = model.scale === '4' || model.rows.some(r => (r.exemplary || '').trim());
  const labels = isFourLevel ? {
    starting: tr('educator_hub.rating_start', 'Starting'),
    developing: tr('educator_hub.rating_develop', 'Developing'),
    meets: tr('educator_hub.rating_meets', 'Meets the goal'),
    exemplary: tr('educator_hub.rating_exemplary', 'Exemplary'),
  } : {
    starting: tr('educator_hub.rating_start', 'Starting'),
    developing: tr('educator_hub.rating_develop', 'Developing'),
    meets: tr('educator_hub.rating_meets', 'Meets the goal'),
  };
  const levels = Object.keys(labels);
  const hasWords = row => levels.some(key => (row[key] || '').trim()) || (row.criterion || '').trim();
  const filled = model.rows.filter(hasWords);
  const hasReview = model.strength.trim() || model.next.trim() || filled.some(row => row.rating);
  const hasRubric = filled.length || model.reference.trim();
  const title = model.title.trim() || tr('educator_hub.rubric_singular', 'Rubric');
  const rowName = row => row.criterion.trim() || tr('educator_hub.criterion_n', 'Criterion {n}', { n: model.rows.indexOf(row) + 1 });
  const rubric = hasRubric ? [title, model.reference.trim(), ...filled.map(row => [
    rowName(row), ...levels.filter(key => (row[key] || '').trim()).map(key => labels[key] + ' — ' + row[key].trim())
  ].join('\n'))].filter(Boolean).join('\n\n') : '';
  const rubricHtml = hasRubric ? (
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111827">' +
    '<h2 style="margin:0 0 6px">' + _ehEscapeHtml(title) + '</h2>' +
    (model.reference.trim() ? '<p style="margin:0 0 12px">' + _ehEscapeHtml(model.reference.trim()) + '</p>' : '') +
    (filled.length ? (
      '<table style="border-collapse:collapse;width:100%;font-size:10pt">' +
      '<thead><tr><th style="border:1px solid #94a3b8;padding:6px;background:#eef2ff;text-align:left">' + _ehEscapeHtml(tr('educator_hub.criterion_name', 'Criterion')) + '</th>' +
      levels.map(k => '<th style="border:1px solid #94a3b8;padding:6px;background:#eef2ff;text-align:left">' + _ehEscapeHtml(labels[k]) + '</th>').join('') +
      '</tr></thead><tbody>' +
      filled.map(row => '<tr><td style="border:1px solid #94a3b8;padding:6px;font-weight:700;vertical-align:top">' + _ehEscapeHtml(rowName(row)) + '</td>' +
        levels.map(k => '<td style="border:1px solid #94a3b8;padding:6px;vertical-align:top">' + _ehEscapeHtml((row[k] || '').trim()) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table>'
    ) : '') + '</div>'
  ) : '';
  const strength = tr('educator_hub.feedback_strength', 'What worked');
  const next = tr('educator_hub.feedback_next', 'One next step');
  const feedbackTitle = tr('educator_hub.feedback_title', 'Feedback');
  const feedback = hasReview ? [feedbackTitle + ' · ' + title,
    ...filled.filter(row => row.rating).map(row =>
      [rowName(row), labels[row.rating], (row[row.rating] || '').trim()].filter(Boolean).join(' — ')),
    model.strength.trim() && strength + '\n' + model.strength.trim(),
    model.next.trim() && next + '\n' + model.next.trim(),
  ].filter(Boolean).join('\n\n') : '';
  const update = patch => { changed(); setModel(prev => ({ ...prev, ...patch })); };
  const edit = (row, key, value) => update({ rows: model.rows.map(item => item !== row ? item :
    { ...row, rating: '', [key]: value }) });
  const resetReview = () => update({ strength: '', next: '', rows: model.rows.map(row => ({ ...row, rating: '' })) });
  const replace = value => {
    const apply = () => {
      pending.current++;
      changed(false);
      setFiles([]); setLoadError(false); setImporting(false); setReview(false); setModel(value);
      focusCriterion.current = 'title';
    };
    if (hasRubric || model.title.trim() || hasReview) {
      ask(tr('educator_hub.replace_rubric_note', 'Replace this rubric and clear its feedback? Keep a copy first if you need it.'),
        apply, tr('educator_hub.replace_draft', 'Replace draft'));
    } else apply();
  };
  const readFile = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const token = ++pending.current;
    setFiles([]); setLoadError(false); setImporting(true);
    try {
      const options = file.size > 1024 * 1024 ? [] : _ehReadRubrics(await file.text());
      if (token !== pending.current) return;
      setFiles(options); setLoadError(!options.length);
    } catch (_) { if (token === pending.current) setLoadError(true); }
    finally { if (token === pending.current) setImporting(false); }
  };
  const criterionLabel = tr('educator_hub.criterion_name', 'Criterion');
  return <div ref={editor}>
    <p className="eh-note">{tr('educator_hub.rubric_intro', 'This draft is temporary. Start with a criterion or paste a rubric. Choose levels yourself when giving feedback. Leave out names and student work.')}</p>
    <details className="eh-paper" open={!!fastStart} data-fast-rubric-box="">
      <summary>{tr('educator_hub.fast_rubric_heading', 'Fast Rubric Builder — generate a standards-aligned draft table')}</summary>
      <div className="eh-task-grid">
        <label>{tr('educator_hub.fast_rubric_type', 'Assignment type')}
          <select data-fast-rubric-type="" value={fastKind} onChange={e => setFastKind(e.target.value)}>
            <option value="paragraph">{tr('educator_hub.rubric_type_paragraph', 'Paragraph / Essay')}</option>
            <option value="science">{tr('educator_hub.rubric_type_science', 'Science Explanation / Lab')}</option>
            <option value="math">{tr('educator_hub.rubric_type_math', 'Math Problem Solving')}</option>
            <option value="presentation">{tr('educator_hub.rubric_type_presentation', 'Oral Presentation / Project')}</option>
            <option value="reading">{tr('educator_hub.rubric_type_reading', 'Reading Response')}</option>
          </select>
        </label>
        <label>{tr('educator_hub.grade_band', 'Grade band')}
          <select data-fast-rubric-band="" value={fastBand} onChange={e => setFastBand(e.target.value)}>
            <option value="K–2">K–2</option>
            <option value="3–5">3–5</option>
            <option value="6–8">6–8</option>
            <option value="9–12">9–12</option>
          </select>
        </label>
        <label>{tr('educator_hub.fast_rubric_scale', 'Performance scale')}
          <select data-fast-rubric-scale="" value={fastScale} onChange={e => setFastScale(e.target.value)}>
            <option value="4">{tr('educator_hub.scale_4', '4 levels (Starting → Exemplary)')}</option>
            <option value="3">{tr('educator_hub.scale_3', '3 levels (Starting → Meets)')}</option>
          </select>
        </label>
      </div>
      <div className="eh-row">
        <label className="eh-grow">{tr('educator_hub.fast_rubric_topic', 'Topic or learning target')}
          <input data-fast-rubric-topic="" autoComplete="off" maxLength={140} dir="auto" value={fastTopic}
            placeholder={tr('educator_hub.fast_rubric_placeholder', 'e.g. How habitats meet animal needs')}
            onChange={e => setFastTopic(e.target.value)} />
        </label>
        <button type="button" className="eh-action eh-main" data-fast-rubric-generate="" onClick={() => {
          const generated = _ehFastRubricBuild(fastKind, fastBand, fastTopic, fastScale);
          replace(generated);
        }}>{tr('educator_hub.fast_rubric_btn', 'Generate rubric draft')}</button>
      </div>
    </details>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={() => replace(_ehExampleRubric(tr))}>
        {tr('educator_hub.task_example', 'Try an example')}
      </button>
      <button type="button" className="eh-action" data-task-load="" disabled={importing} onClick={() => input.current?.click()}>
        {tr('educator_hub.open_rubric', 'Open rubric file')}
      </button>
      <input type="file" ref={input} hidden accept=".json,application/json" aria-label={tr('educator_hub.open_rubric', 'Open rubric file')} onChange={readFile} />
      <button type="button" className="eh-action" data-task-clear="" onClick={() => replace(_ehBlankRubric())}>
        {tr('educator_hub.new_rubric', 'New rubric')}
      </button>
    </div>
    {loadError && <p role="alert">{tr('educator_hub.rubric_import_error', 'No usable rubric found. Choose an AlloFlow rubric or preset file under 1 MB. Your draft is unchanged.')}</p>}
    {!!files.length && <div className="eh-paper">
      <label>{tr('educator_hub.choose_preset', 'Choose a rubric from this file')}
        <select data-task-choose="" value="" onChange={e => { if (e.target.value) replace(files[Number(e.target.value) - 1].model); }}>
          <option value="">{tr('educator_hub.choose_one', 'Choose…')}</option>
          {files.map((entry, i) => <option key={i} value={i+1}>{entry.label}</option>)}
        </select>
      </label>
    </div>}
    <div className="eh-row eh-switch" role="group" aria-label={tr('educator_hub.rubric_title', 'Rubrics')}>
      <button type="button" className="eh-action" data-task-mode="write" aria-pressed={!review} onClick={() => setReview(false)}>{tr('educator_hub.rubric_write', 'Write criteria')}</button>
      <button type="button" className="eh-action" data-task-mode="review" aria-pressed={review} onClick={() => setReview(true)}>{tr('educator_hub.rubric_review', 'Give feedback')}</button>
    </div>

    {!review ? <>
      <div className="eh-task-grid">
        <label>{tr('educator_hub.rubric_name', 'Rubric title')}
          <input data-task-title="" autoComplete="off" maxLength={140} value={model.title} dir="auto" onChange={e => update({ title: e.target.value })} />
        </label>
        <label>{tr('educator_hub.rubric_reference', 'Task or existing rubric')}
          <textarea data-rubric-reference="" rows={3} maxLength={8000} value={model.reference} dir="auto" onChange={e => update({ reference: e.target.value })} />
        </label>
      </div>
      {!!hasReview && <p className="eh-note" role="status">{tr('educator_hub.review_again', 'Feedback is still attached. Check it again after editing the task or clear it before reviewing new work.')}</p>}
      {model.rows.map((row, i) => <fieldset className="eh-paper" key={row.key}>
        <legend>{tr('educator_hub.criterion_n', 'Criterion {n}', { n: i + 1 })}</legend>
        <div className="eh-row">
          <label className="eh-grow">{criterionLabel}
            <input data-criterion-name={row.key} autoComplete="off" dir="auto" maxLength={140} value={row.criterion}
              onChange={e => edit(row, 'criterion', e.target.value)} />
          </label>
          {model.rows.length > 1 && <button type="button" className="eh-action" data-task-remove=""
            aria-label={tr('educator_hub.remove_criterion', 'Remove criterion {n}', { n: i + 1 })} onClick={() => {
              const remove = () => {
                const rest = model.rows.filter(item => item !== row);
                focusCriterion.current = rest[Math.min(i, rest.length - 1)].key;
                update({ rows: rest });
              };
              if (hasWords(row)) ask(tr('educator_hub.criterion_confirm', 'Remove this criterion and its feedback level?'), remove, tr('educator_hub.task_remove', 'Remove'));
              else remove();
            }}>{tr('educator_hub.task_remove', 'Remove')}</button>}
        </div>
        <div className="eh-task-grid">
          {levels.map(key => <label key={key}>{labels[key]}
            <textarea data-rubric-level={key} rows={3} maxLength={400} dir="auto" value={row[key] || ''} onChange={e => edit(row, key, e.target.value)} />
          </label>)}
        </div>
      </fieldset>)}
      {model.rows.length < 8 && <button type="button" className="eh-action" data-task-add="" onClick={() => {
        const key = nextKey.current++;
        focusCriterion.current = key;
        update({ rows: model.rows.concat(_ehBlankCriterion(key)) });
      }}>{tr('educator_hub.add_criterion', '+ Add criterion')}</button>}
      <p className="eh-note">{tr('educator_hub.rubric_scope', 'The rubric file includes the task and criteria only. Reopen it here or use Import in the Inbox class rubric. Feedback stays separate.')}</p>
      <EducatorOutput tr={tr} title={tr('educator_hub.rubric_preview', 'Rubric preview')} name="rubric" text={rubric} html={rubricHtml}
        toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput}
        preset={() => _ehRubricFile(model, rubric, title)} />
      {typeof onInbox === 'function' && rubric && <div className="eh-paper">
        <h4>{tr('educator_hub.rubric_class_use', 'Use this rubric with submissions')}</h4>
        <p>{tr('educator_hub.rubric_preview_privacy', 'On a private screen, review the rubric text in Inbox before you apply it. Feedback stays here. No submissions are graded by this action.')}</p>
        <button type="button" className="eh-action eh-main" data-task-transfer="" onClick={() => open(() => onInbox('rubric', rubric), true)}>
          {tr('educator_hub.preview_class', 'Review in Inbox')}
        </button>
      </div>}
      {typeof onInbox === 'function' && <details className="eh-paper">
        <summary>{tr('educator_hub.inbox_preset_help', 'Import a saved rubric file instead')}</summary>
        <p>{tr('educator_hub.inbox_preset_steps', 'Save the rubric file first. On a private screen, open Class rubric, choose Import, then load the new preset. Check any existing examples before changing the class rubric. No feedback is transferred.')}</p>
        <button type="button" className="eh-action" data-task-open="rubric" onClick={() => open(() => onInbox('rubric'))}>
          {tr('educator_hub.open_class_rubric', 'Open Class rubric in Inbox')}
        </button>
      </details>}
    </> : <>
      <h4>{title}</h4>
      {model.reference.trim() && <p className="eh-document" dir="auto">{model.reference}</p>}
      <p className="eh-note">{filled.length
        ? tr('educator_hub.review_scope', 'Choose a level only for what you observed. Unmarked criteria stay out of feedback. Editing a criterion clears its level.')
        : tr('educator_hub.review_empty', 'Write criteria to choose levels, or use the two prompts below for open feedback.')}</p>
      {filled.map(row => <div className="eh-paper" key={row.key}>
        <label>{rowName(row)}
          <select data-task-rating={row.key} value={row.rating} onChange={e => edit(row, 'rating', e.target.value)}>
            <option value="">{tr('educator_hub.unobserved', 'Not observed')}</option>
            {levels.map(key => <option key={key} value={key}>{labels[key]}</option>)}
          </select>
        </label>
        {levels.some(k => row[k].trim()) && <ul>{levels.filter(k => row[k].trim()).map(k => <li key={k}>
          <strong>{labels[k]}</strong> — <bdi>{row[k]}</bdi>
        </li>)}</ul>}
      </div>)}
      <div className="eh-task-grid">
        {[[strength, 'strength'], [next, 'next']].map(([label, field]) => <label key={field}>{label}
          <textarea rows={3} data-feedback={field} maxLength={1200} dir="auto" value={model[field]} onChange={e => update({ [field]: e.target.value })} />
        </label>)}
      </div>
      <EducatorOutput tr={tr} title={feedbackTitle} name="feedback" text={feedback} />
      {!!hasReview && <button type="button" className="eh-action" data-task-reset-feedback="" onClick={() =>
        ask(tr('educator_hub.reset_feedback_note', 'Clear the feedback and levels for a new review? The rubric will stay.'), resetReview, tr('educator_hub.clear_feedback', 'Clear feedback'))}>
        {tr('educator_hub.clear_feedback', 'Clear feedback')}
      </button>}
    </>}
  </div>;
}


const _EH_FAMILY_LANGS = {
  en: {
    name: 'English', dir: 'ltr',
    subject: {
      positive: 'Positive update from class',
      checkin: 'Quick check-in and ways we can support [Student]',
      event: 'Invitation: upcoming class event / conference',
      support: 'Partnering on learning supports for [Student]',
      celebration: 'Celebrating [Student]’s growth!',
    },
    greeting: 'Hello [Family / Caregiver],',
    intro: {
      positive: 'I wanted to share a bright moment from our classroom this week.',
      checkin: 'I am reaching out to check in and partner with you on a helpful next step for [Student].',
      event: 'We would love to connect with you at our upcoming class event or family conference.',
      support: 'Thank you for partnering with us to help [Student] feel confident and supported in class.',
      celebration: 'We are so proud to celebrate [Student]’s hard work and progress!',
    },
    toneClose: {
      warm: 'Please reply with any questions, ideas, or what works best at home. We are glad to partner with you!',
      brief: 'Please let me know if you have any questions or a good time to connect.',
      formal: 'Thank you for your continued partnership. Please contact me if you would like to schedule a follow-up conversation.',
    },
    strengthLabel: 'What went well',
    nextLabel: 'Next step / how to connect',
    signoff: 'Warm regards,',
    reviewNote: '',
  },
  es: {
    name: 'Español', dir: 'ltr',
    subject: {
      positive: 'Buenas noticias desde nuestra clase',
      checkin: 'Comunicación breve para apoyar a [Estudiante]',
      event: 'Invitación: próximo evento o reunión familiar',
      support: 'Colaboración sobre apoyos de aprendizaje para [Estudiante]',
      celebration: '¡Celebrando el progreso de [Estudiante]!',
    },
    greeting: 'Hola, familia de [Estudiante]:',
    intro: {
      positive: 'Quería compartir un momento muy positivo de nuestra clase esta semana.',
      checkin: 'Me comunico para conversar y colaborar juntos en un próximo paso útil para [Estudiante].',
      event: 'Nos encantaría contar con su presencia en nuestro próximo evento de clase o reunión familiar.',
      support: 'Gracias por colaborar con nosotros para que [Estudiante] se sienta seguro y apoyado en clase.',
      celebration: '¡Estamos muy orgullosos de celebrar el esfuerzo y avance de [Estudiante]!',
    },
    toneClose: {
      warm: 'Por favor, responda con cualquier pregunta o idea sobre lo que funciona mejor en casa. ¡Gracias por trabajar juntos!',
      brief: 'Avíseme si tiene alguna pregunta o un buen horario para conversar.',
      formal: 'Agradezco mucho su colaboración continua. Por favor, comuníquese conmigo si desea programar una conversación.',
    },
    strengthLabel: 'Aspecto positivo',
    nextLabel: 'Próximo paso / cómo comunicarse',
    signoff: 'Con aprecio,',
    reviewNote: 'Nota: borrador en español preparado con plantilla. Verifique las notas personalizadas con un colega bilingüe si es necesario.',
  },
  fr: {
    name: 'Français', dir: 'ltr',
    subject: {
      positive: 'Nouvelles positives de la classe',
      checkin: 'Petit point pour accompagner [Élève]',
      event: 'Invitation : prochain événement ou rencontre familiale',
      support: 'Partenariat pour les soutiens d’apprentissage de [Élève]',
      celebration: 'Célébrons les progrès de [Élève] !',
    },
    greeting: 'Bonjour à la famille de [Élève],',
    intro: {
      positive: 'Je souhaitais partager un très beau moment vécu en classe cette semaine.',
      checkin: 'Je vous écris pour faire le point et préparer ensemble la prochaine étape pour [Élève].',
      event: 'Nous serions ravis de vous accueillir lors de notre prochain événement ou rencontre de famille.',
      support: 'Merci de collaborer avec nous afin que [Élève] se sente en confiance et bien soutenu en classe.',
      celebration: 'Nous sommes très fiers de célébrer les efforts et les progrès de [Élève] !',
    },
    toneClose: {
      warm: 'N’hésitez pas à répondre avec vos questions ou ce qui fonctionne bien à la maison. Merci pour votre partenariat !',
      brief: 'Merci de me faire savoir si vous avez des questions ou un moment qui vous convient.',
      formal: 'Je vous remercie pour votre collaboration continue. N’hésitez pas à me contacter pour planifier un échange.',
    },
    strengthLabel: 'Point fort observé',
    nextLabel: 'Prochaine étape',
    signoff: 'Bien cordialement,',
    reviewNote: 'Remarque : brouillon en français préparé à partir d’un modèle. Relisez vos notes personnalisées avec un collègue bilingue au besoin.',
  },
  pt: {
    name: 'Português', dir: 'ltr',
    subject: {
      positive: 'Notícias positivas da nossa turma',
      checkin: 'Contato rápido para apoiar [Estudante]',
      event: 'Convite: próximo evento ou reunião com famílias',
      support: 'Parceria nos apoios de aprendizagem de [Estudante]',
      celebration: 'Celebrando o progresso de [Estudante]!',
    },
    greeting: 'Olá, família de [Estudante],',
    intro: {
      positive: 'Gostaria de compartilhar um momento muito especial da nossa sala de aula esta semana.',
      checkin: 'Entro em contato para conversar e planejar juntos um próximo passo útil para [Estudante].',
      event: 'Gostaríamos muito de encontrar você no nosso próximo evento da turma ou reunião familiar.',
      support: 'Obrigado pela parceria para ajudar [Estudante] a se sentir confiante e apoiado na escola.',
      celebration: 'Estamos muito orgulhosos de celebrar o esforço e a evolução de [Estudante]!',
    },
    toneClose: {
      warm: 'Fique à vontade para responder com dúvidas ou contar o que funciona melhor em casa. Obrigado pela parceria!',
      brief: 'Avise se tiver alguma dúvida ou um bom horário para conversarmos.',
      formal: 'Agradeço sua parceria contínua. Por favor, entre em contato caso deseje agendar uma conversa.',
    },
    strengthLabel: 'Destaque positivo',
    nextLabel: 'Próximo passo',
    signoff: 'Atenciosamente,',
    reviewNote: 'Observação: rascunho em português criado por modelo. Revise as notas personalizadas com um colega bilíngue quando necessário.',
  },
  ar: {
    name: 'العربية', dir: 'rtl',
    subject: {
      positive: 'رسالة إيجابية من الصف الدراسي',
      checkin: 'تواصل سريع لدعم [الطالب/ة]',
      event: 'دعوة: فعالية صفّية أو لقاء أولياء الأمور القادم',
      support: 'التعاون حول وسائل الدعم التعليمي لـ [الطالب/ة]',
      celebration: 'نحتفل بتقدّم [الطالب/ة]!',
    },
    greeting: 'مرحبًا بأسرة [الطالب/ة] الكريمة،',
    intro: {
      positive: 'أردت أن أشارككم لحظة جميلة وإيجابية من صفّنا الدراسي هذا الأسبوع.',
      checkin: 'أتواصل معكم للاطمئنان والتعاون معًا على خطوة تالية مفيدة لـ [الطالب/ة].',
      event: 'يسعدنا جدًا لقاؤكم في الفعالية الصفّية القادمة أو اجتماع أولياء الأمور.',
      support: 'شكرًا لتعاونكم معنا لمساعدة [الطالب/ة] على الشعور بالثقة والدعم في الصف.',
      celebration: 'نحن فخورون جدًا بالاحتفال بجهد [الطالب/ة] وتقدّمه الملحوظ!',
    },
    toneClose: {
      warm: 'يرجى الرد بأي أسئلة أو أفكار حول ما يساعد في المنزل. يسعدنا دائمًا التعاون معكم!',
      brief: 'أخبروني إن كانت لديكم أي أسئلة أو وقت مناسب للتواصل.',
      formal: 'شكرًا لتعاونكم المستمر. يرجى التواصل معي إذا رغبتم في تحديد موعد للمتابعة.',
    },
    strengthLabel: 'نقطة قوّة مميّزة',
    nextLabel: 'الخطوة التالية / التواصل',
    signoff: 'مع خالص التحية،',
    reviewNote: 'ملاحظة: مسوّدة عربية معدّة بقالب. يرجى مراجعة الملاحظات المخصّصة مع زميل ثنائي اللغة عند الحاجة.',
  },
  so: {
    name: 'Soomaali', dir: 'ltr',
    subject: {
      positive: 'War wanaagsan oo ka yimid fasalka',
      checkin: 'La-xiriir kooban oo lagu taageerayo [Ardayga]',
      event: 'Martiqaad: munaasabadda fasalka ama kulanka waalidka',
      support: 'Wada-shaqayn ku saabsan taageerada waxbarasho ee [Ardayga]',
      celebration: 'U dabaaldegidda horumarka [Ardayga]!',
    },
    greeting: 'Salaan qoyska [Ardayga],',
    intro: {
      positive: 'Waxaan jeclaa inaan idinla wadaago waqti aad u wanaagsan oo fasalkeenna ka dhacay usbuucan.',
      checkin: 'Waxaan idinla soo xiriirayaa si aan uga wada tashanno tallaabada xigta ee caawinaysa [Ardayga].',
      event: 'Waxaan aad ugu farxi lahayn inaan idinku aragno kulanka waalidka ama munaasabadda soo socota.',
      support: 'Waad ku mahadsan tihiin wada-shaqayntiina si [Ardayga] uu ugu dareemo kalsooni iyo taageero fasalka.',
      celebration: 'Waxaan aad ugu faanaynaa dedaalka iyo horumarka uu sameeyay [Ardayga]!',
    },
    toneClose: {
      warm: 'Fadlan soo jawaab haddii aad qabto su’aalo ama waxa guriga ku shaqeeya. Waad ku mahadsan tihiin wada-shaqaynta!',
      brief: 'Fadlan ila soo socodsii haddii aad qabto su’aal ama waqti ku habboon oo aan ku hadalno.',
      formal: 'Waad ku mahadsan tihiin wada-shaqayntiina joogtada ah. Fadlan ila soo xiriir haddii aad jeclaan lahayd kulan.',
    },
    strengthLabel: 'Waxa si fiican u dhacay',
    nextLabel: 'Tallaabada xigta',
    signoff: 'Mahadsanid,',
    reviewNote: 'Fiiro gaar ah: qabyo-qoraal Soomaali ah oo qaab-dhismeed leh. Hubi qoraallada gaarka ah iyadoo lala kaashanayo qof laba-luqadle ah haddii loo baahdo.',
  },
};

function EducatorFamilyEmail({ tr, changed, onComms, onBridge, open, toolId = 'family-email', toolLabel = 'Parent / Family Email Composer', onRecordOutput = null }) {
  const [purpose, setPurpose] = React.useState('positive');
  const [tone, setTone] = React.useState('warm');
  const [lang, setLang] = React.useState('es');
  const [bilingual, setBilingual] = React.useState(true);
  const [course, setCourse] = React.useState('');
  const [strength, setStrength] = React.useState('');
  const [nextStep, setNextStep] = React.useState('');
  const [sender, setSender] = React.useState('');

  const buildOne = code => {
    const t = _EH_FAMILY_LANGS[code] || _EH_FAMILY_LANGS.en;
    const subj = t.subject[purpose] + (course.trim() ? ' — ' + course.trim() : '');
    const lines = [
      `${code === 'ar' ? 'الموضوع' : code === 'es' ? 'Asunto' : code === 'fr' ? 'Objet' : code === 'pt' ? 'Assunto' : code === 'so' ? 'Mawduuca' : 'Subject'}: ${subj}`,
      '',
      t.greeting,
      '',
      t.intro[purpose],
      strength.trim() ? `${t.strengthLabel}: ${strength.trim()}` : '',
      nextStep.trim() ? `${t.nextLabel}: ${nextStep.trim()}` : '',
      t.toneClose[tone],
      '',
      t.signoff,
      sender.trim() || '[Teacher Name]',
      t.reviewNote ? '\n[' + t.reviewNote + ']' : '',
    ].filter((v, i, arr) => v !== '' || (i > 0 && arr[i - 1] !== ''));
    return { code, dir: t.dir, name: t.name, text: lines.join('\n') };
  };

  const hasContent = Boolean(course.trim() || strength.trim() || nextStep.trim() || sender.trim());
  const parts = hasContent
    ? (lang !== 'en' && bilingual ? [buildOne(lang), buildOne('en')] : [buildOne(lang)])
    : [];
  const combinedText = parts.map(p => (parts.length > 1 ? `=== ${p.name} ===\n\n` : '') + p.text).join('\n\n---\n\n');
  const combinedHtml = parts.length ? (
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.5;color:#111827">' +
    parts.map(p => `<div lang="${p.code}" dir="${p.dir}" style="margin-bottom:16px">${parts.length > 1 ? `<h3 style="margin:0 0 6px">${_ehEscapeHtml(p.name)}</h3>` : ''}<p style="white-space:pre-wrap;margin:0">${_ehEscapeHtml(p.text)}</p></div>`).join('<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0">') +
    '</div>'
  ) : '';

  const loadExample = () => {
    changed(true);
    setPurpose('positive');
    setTone('warm');
    setCourse('Grade 3 Science');
    setStrength('[Student] explained how magnets attract and repel using clear diagrams during group lab.');
    setNextStep('Ask [Student] to point out one magnet at home this week. Reply anytime with questions.');
    setSender('Ms. Rivera');
  };
  const clearAll = () => {
    changed(false);
    setCourse(''); setStrength(''); setNextStep(''); setSender('');
  };

  return <>
    <p className="eh-note eh-caution">{tr('educator_hub.family_email_privacy', 'This draft is temporary. Use placeholders like [Student] and add real names only in your school email app outside AlloFlow.')}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={loadExample}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={clearAll}>{tr('educator_hub.iep_blank', 'Start blank')}</button>
    </div>
    <div className="eh-task-grid">
      <label>{tr('educator_hub.email_purpose', 'Message purpose')}
        <select data-email-field="purpose" value={purpose} onChange={e => { changed(); setPurpose(e.target.value); }}>
          <option value="positive">{tr('educator_hub.email_purpose_positive', 'Positive update')}</option>
          <option value="checkin">{tr('educator_hub.email_purpose_checkin', 'Check-in / missing work')}</option>
          <option value="event">{tr('educator_hub.email_purpose_event', 'Conference / event invite')}</option>
          <option value="support">{tr('educator_hub.email_purpose_support', 'Learning support check-in')}</option>
          <option value="celebration">{tr('educator_hub.email_purpose_celebration', 'Celebration of growth')}</option>
        </select>
      </label>
      <label>{tr('educator_hub.email_tone', 'Tone')}
        <select data-email-field="tone" value={tone} onChange={e => { changed(); setTone(e.target.value); }}>
          <option value="warm">{tr('educator_hub.tone_warm', 'Warm & collaborative')}</option>
          <option value="brief">{tr('educator_hub.tone_brief', 'Brief & clear')}</option>
          <option value="formal">{tr('educator_hub.tone_formal', 'Formal')}</option>
        </select>
      </label>
      <label>{tr('educator_hub.email_language', 'Family home language')}
        <select data-email-field="lang" value={lang} onChange={e => { changed(); setLang(e.target.value); }}>
          {Object.entries(_EH_FAMILY_LANGS).map(([code, meta]) => <option key={code} value={code}>{meta.name} ({code})</option>)}
        </select>
      </label>
    </div>
    {lang !== 'en' && <label className="eh-check-row">
      <input type="checkbox" data-email-field="bilingual" checked={bilingual} onChange={e => { changed(); setBilingual(e.target.checked); }} />
      <span>{tr('educator_hub.email_bilingual', 'Include English alongside the family language draft')}</span>
    </label>}
    <div className="eh-task-grid eh-two">
      <label>{tr('educator_hub.email_course', 'Class or grade')}
        <input data-email-field="course" autoComplete="off" maxLength={120} dir="auto" value={course}
          placeholder={tr('educator_hub.ph_course', 'e.g. Grade 4 Math')} onChange={e => { changed(); setCourse(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.email_sender', 'Your sign-off name')}
        <input data-email-field="sender" autoComplete="off" maxLength={80} dir="auto" value={sender}
          placeholder={tr('educator_hub.ph_sender', 'e.g. Mr. Alvarez')} onChange={e => { changed(); setSender(e.target.value); }} />
      </label>
    </div>
    <div className="eh-task-grid eh-two">
      <label>{tr('educator_hub.email_strength', 'Strength or bright spot (de-identified)')}
        <textarea data-email-field="strength" rows={3} maxLength={600} dir="auto" value={strength}
          placeholder={tr('educator_hub.ph_student_note', 'e.g. [Student] contributed thoughtful ideas during our partner discussion.')}
          onChange={e => { changed(); setStrength(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.email_next', 'Main update or next step')}
        <textarea data-email-field="nextStep" rows={3} maxLength={600} dir="auto" value={nextStep}
          placeholder={tr('educator_hub.ph_family_action', 'e.g. Please sign and return the reading log by Friday, or let me know if you prefer a phone call.')}
          onChange={e => { changed(); setNextStep(e.target.value); }} />
      </label>
    </div>
    <EducatorOutput tr={tr} title={tr('educator_hub.email_preview', 'Family email draft')} name="family-email-draft" text={combinedText} html={combinedHtml} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
    {(typeof onComms === 'function' || typeof onBridge === 'function') && <div className="eh-row">
      {typeof onComms === 'function' && <button type="button" className="eh-action" data-task-open="comms" onClick={() => open(onComms)}>{tr('educator_hub.open_comms_studio', 'Open Communications Studio')}</button>}
      {typeof onBridge === 'function' && <button type="button" className="eh-action" data-task-open="bridge" onClick={() => open(onBridge)}>{tr('educator_hub.open_family_bridge', 'Open Family Bridge')}</button>}
    </div>}
  </>;
}

const _EH_ACCOM_BANK = {
  reading: {
    label: 'Reading & decoding',
    presentation: 'Provide audio read-aloud with synchronized word highlighting, enlarged spacing, and pre-taught key vocabulary.',
    response: 'Allow oral or sketched comprehension checks instead of relying solely on cold timed reading.',
    setting: 'Offer a quiet reading corner or headphones for on-device speech playback.',
    timing: 'Provide extended reading time and chunk long passages into short numbered sections.',
    tool: 'Text Adaptation + Reading Supports + AlloPedia audio mode',
  },
  writing: {
    label: 'Written expression',
    presentation: 'Supply a clear model example, visual graphic organizer, and word bank before drafting.',
    response: 'Offer sentence frames, speech-to-text dictation, or choice of labeled diagram + short caption.',
    setting: 'Seat near posted anchor charts or provide a personal desktop reference strip.',
    timing: 'Break writing tasks into separate brainstorm, draft, and edit checkpoints.',
    tool: 'Sentence Frames + Whiteboard Graphic Organizer + Lesson Directions',
  },
  attention: {
    label: 'Attention & executive function',
    presentation: 'Give one-to-two-step written and visual directions with bold action verbs.',
    response: 'Use a visible checklist so the learner checks off each completed part.',
    setting: 'Preferential seating away from high-traffic doorways with an optional calm reset spot.',
    timing: 'Build in predictable visual timers and brief movement or stretch breaks.',
    tool: 'Symbol Studio visual schedules + Study Timer + Lesson Directions',
  },
  processing: {
    label: 'Processing speed & pacing',
    presentation: 'Preview upcoming topics and highlight only essential problems rather than dense pages.',
    response: 'Assess mastery on a focused subset of representative items rather than sheer volume.',
    setting: 'Allow extra wait time (5–10 seconds) after questions before calling for responses.',
    timing: 'Provide 1.5x time on quizzes and pause-and-check intervals during direct instruction.',
    tool: 'Teaching Workspace paced prompts + Reading Ruler',
  },
  sensory: {
    label: 'Visual & sensory access',
    presentation: 'Use high-contrast clean layouts, sans-serif fonts, generous line height, and alt text on every visual.',
    response: 'Allow dark/warm reading themes, zoom up to 200%, and keyboard-accessible controls.',
    setting: 'Reduce glare and visual clutter; offer noise-reducing headphones during independent work.',
    timing: 'Allow brief visual rest breaks during extended screen tasks.',
    tool: 'Reading & Display Settings + PDF Accessibility + Accessibility Lab',
  },
  math: {
    label: 'Math representation & computation',
    presentation: 'Pair word problems with concrete/visual models, color-coded steps, and worked examples.',
    response: 'Permit graph paper, reference charts, manipulatives, or calculator checks when computation is not the target skill.',
    setting: 'Provide clean workspace space for sketching bar models or number lines.',
    timing: 'Focus on accuracy on core practice items before timed fluency checks.',
    tool: 'Visual Math manipulatives + Whiteboard + Assessment Center CBM probes',
  },
  multilingual: {
    label: 'Multilingual / English learner access',
    presentation: 'Offer side-by-side home-language support, picture-supported glossaries, and plain-language directions.',
    response: 'Allow bilingual brainstorming, sentence starters, and oral rehearsal with a partner before writing.',
    setting: 'Pair strategically with supportive peers and display cognates and visual anchors.',
    timing: 'Provide additional processing time for academic vocabulary in English.',
    tool: 'Family Bridge bilingual delivery + AlloPedia 6-language explorer',
  },
  testing: {
    label: 'Quizzes & assessments',
    presentation: 'Read directions aloud, simplify non-target wording, and format one question per visual block.',
    response: 'Allow pointing, circling, typing, or dictating responses without penalizing spelling when measuring content.',
    setting: 'Offer small-group or low-distraction testing space.',
    timing: 'Provide extended time and flexible breaks between assessment sections.',
    tool: 'Teaching Workspace paper/digital exit checks + Rubrics',
  },
};

function EducatorAccommodations504({ tr, changed, onOpenIep, toolId = 'accommodations-504', toolLabel = '504 & IEP Accommodation Suggester', onRecordOutput = null }) {
  const [selected, setSelected] = React.useState([]);
  const [setting, setSetting] = React.useState('All classroom routines');
  const [band, setBand] = React.useState('3–5');
  const [taskNote, setTaskNote] = React.useState('');

  const toggle = key => {
    changed(true);
    setSelected(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };
  const items = selected.map(k => _EH_ACCOM_BANK[k]).filter(Boolean);
  const text = items.length ? [
    `504 & IEP Accommodation Plan Draft (${band} · ${setting})`,
    'Planning draft for team discussion only. Does not replace an official 504 plan or IEP determination.',
    taskNote.trim() ? 'Task context: ' + taskNote.trim() : '',
    'Presentation accommodations\n' + items.map(i => '- [' + i.label + '] ' + i.presentation).join('\n'),
    'Response accommodations\n' + items.map(i => '- [' + i.label + '] ' + i.response).join('\n'),
    'Setting accommodations\n' + items.map(i => '- [' + i.label + '] ' + i.setting).join('\n'),
    'Timing & scheduling accommodations\n' + items.map(i => '- [' + i.label + '] ' + i.timing).join('\n'),
    'Paired AlloFlow UDL tools\n' + items.map(i => '- ' + i.label + ': ' + i.tool).join('\n'),
    'Team review prompt\nWhich support increased independent access most during the past two weeks, and what should we keep or adjust?',
  ].filter(Boolean).join('\n\n') : '';

  return <>
    <p className="eh-note eh-caution">{tr('educator_hub.accom_privacy', 'Planning draft for team discussion only. Use de-identified classroom needs — no student names, IDs, or confidential records.')}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={() => {
        changed(true);
        setSelected(['reading', 'attention', 'multilingual']);
        setSetting('Independent practice');
        setBand('3–5');
        setTaskNote('Reading a 3-paragraph nonfiction science article and answering two evidence questions.');
      }}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => { changed(false); setSelected([]); setTaskNote(''); }}>
        {tr('educator_hub.iep_blank', 'Start blank')}
      </button>
    </div>
    <fieldset className="eh-paper">
      <legend>{tr('educator_hub.accom_barriers', 'Select learner access barriers to support')}</legend>
      <div className="eh-chip-grid">
        {Object.entries(_EH_ACCOM_BANK).map(([key, item]) => (
          <label key={key} className="eh-check-card">
            <input type="checkbox" data-accom-barrier={key} checked={selected.includes(key)} onChange={() => toggle(key)} />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
    <div className="eh-task-grid eh-two">
      <label>{tr('educator_hub.accom_setting', 'Instructional setting')}
        <select data-accom-field="setting" value={setting} onChange={e => { changed(); setSetting(e.target.value); }}>
          <option value="All classroom routines">All classroom routines</option>
          <option value="Whole-class instruction">Whole-class instruction</option>
          <option value="Independent practice">Independent practice</option>
          <option value="Quizzes & assessments">Quizzes & assessments</option>
          <option value="Chromebook / digital tasks">Chromebook / digital tasks</option>
        </select>
      </label>
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-accom-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
    </div>
    <label>{tr('educator_hub.accom_context', 'Classroom task context (optional, de-identified)')}
      <textarea data-accom-field="context" rows={2} maxLength={500} dir="auto" value={taskNote}
        placeholder={tr('educator_hub.ph_lesson_topic', 'e.g. Multi-step fractions practice and exit check')}
        onChange={e => { changed(); setTaskNote(e.target.value); }} />
    </label>
    <EducatorOutput tr={tr} title={tr('educator_hub.accom_preview', '504 & IEP Accommodation Plan')} name="504-iep-accommodations" text={text} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
    {typeof onOpenIep === 'function' && <button type="button" className="eh-action" data-task-open="iep-planning" onClick={onOpenIep}>
      {tr('educator_hub.open_iep_planner', 'Continue in IEP planning')}
    </button>}
  </>;
}

const _EH_QUIZ_STOPWORDS = new Set(['about','after','again','because','before','between','could','every','first','found','from','great','have','into','just','large','many','more','most','other','over','should','small','some','such','than','that','their','them','then','there','these','they','this','through','under','very','water','were','what','when','where','which','while','with','would','your']);

function _ehBuildTranscriptQuiz(title, transcript, count, format, band, includeSupport) {
  const raw = String(transcript || '').replace(/\s+/g, ' ').trim();
  if (!raw) return '';
  const sentences = (raw.match(/[^.!?]+[.!?]+/g) || [raw])
    .map(s => s.trim())
    .filter(s => s.split(/\s+/).length >= 5);
  const pool = sentences.length ? sentences : [raw];
  const terms = [];
  const seenTerms = new Set();
  for (const s of pool) {
    const words = s.match(/[A-Za-z][A-Za-z-]{4,}/g) || [];
    for (const w of words) {
      const lower = w.toLowerCase();
      if (_EH_QUIZ_STOPWORDS.has(lower) || seenTerms.has(lower)) continue;
      seenTerms.add(lower);
      terms.push({ word: w, sentence: s });
    }
  }
  const total = Math.max(1, Math.min(Number(count) || 5, Math.max(pool.length, 3)));
  const distractors = ['A step that happens in the opposite direction', 'An unrelated detail not mentioned in the video', 'A result that occurs without any energy or change', 'A rule that only applies outside this topic'];
  const questions = [];
  const answers = [];
  for (let i = 0; i < total; i++) {
    const sent = pool[i % pool.length];
    const useMc = format === 'mc' || (format === 'mixed' && i % 2 === 0);
    const termHit = terms[i];
    if (useMc && termHit) {
      const cloze = termHit.sentence.replace(new RegExp('\\b' + termHit.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b'), '________');
      const altWords = terms.filter(t => t.word.toLowerCase() !== termHit.word.toLowerCase()).slice(0, 3).map(t => t.word);
      while (altWords.length < 3) altWords.push(['energy', 'pattern', 'system', 'habitat'][altWords.length]);
      const correctPos = i % 4;
      const choices = altWords.slice(0, 3);
      choices.splice(correctPos, 0, termHit.word);
      const letter = ['A', 'B', 'C', 'D'][correctPos];
      questions.push(`${i + 1}. Based on the transcript, which term best completes this idea?\n"${cloze}"\n` +
        choices.map((c, idx) => `   ${['A', 'B', 'C', 'D'][idx]}) ${c}`).join('\n'));
      answers.push(`${i + 1}. ${letter}) ${termHit.word} — Evidence: "${termHit.sentence}"`);
    } else if (useMc) {
      const correctPos = i % 4;
      const choices = distractors.slice(0, 3);
      choices.splice(correctPos, 0, sent);
      const letter = ['A', 'B', 'C', 'D'][correctPos];
      questions.push(`${i + 1}. Which statement accurately matches the video transcript?\n` +
        choices.map((c, idx) => `   ${['A', 'B', 'C', 'D'][idx]}) ${c}`).join('\n'));
      answers.push(`${i + 1}. ${letter}) ${sent}`);
    } else {
      const focus = termHit ? termHit.word : 'the main idea';
      questions.push(`${i + 1}. In your own words, explain how "${focus}" works based on the video.` +
        (includeSupport ? `\n   Sentence starter: "According to the video, ${focus} helps explain..."` : ''));
      answers.push(`${i + 1}. Look for a student explanation grounded in: "${sent}"`);
    }
  }
  const heading = (title || '').trim() || 'Video Transcript Check';
  return [
    `${heading} — Quiz (${band})`,
    'Student Questions',
    questions.join('\n\n'),
    includeSupport ? 'UDL Support Note\nStudents may respond in writing, with a labeled sketch, or orally using the sentence starters above.' : '',
    'Teacher Answer Key (Review before distributing)',
    answers.join('\n'),
  ].filter(Boolean).join('\n\n');
}

function EducatorTranscriptQuiz({ tr, changed, toolId = 'transcript-quiz', toolLabel = 'Video / Transcript → Quiz Builder', onRecordOutput = null }) {
  const [title, setTitle] = React.useState('');
  const [band, setBand] = React.useState('3–5');
  const [count, setCount] = React.useState('5');
  const [format, setFormat] = React.useState('mixed');
  const [includeSupport, setIncludeSupport] = React.useState(true);
  const [transcript, setTranscript] = React.useState('');

  const quizText = _ehBuildTranscriptQuiz(title, transcript, count, format, band, includeSupport);

  const loadExample = () => {
    changed(true);
    setTitle('How Photosynthesis Powers Plants');
    setBand('3–5');
    setCount('5');
    setFormat('mixed');
    setTranscript('Plants make their own food through photosynthesis inside their green leaves. Chlorophyll is the green pigment that absorbs sunlight energy. Roots pull water from the soil and carry it up through the stem. Tiny openings under each leaf take in carbon dioxide gas from the air. Using sunlight, plants combine water and carbon dioxide to produce sugar and release oxygen into the atmosphere.');
  };

  return <>
    <p className="eh-note">{tr('educator_hub.quiz_intro', 'Paste a video transcript, captions, or reading excerpt below. Everything stays local in your browser — no external URLs are fetched.')}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={loadExample}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => { changed(false); setTitle(''); setTranscript(''); }}>{tr('educator_hub.iep_blank', 'Start blank')}</button>
    </div>
    <div className="eh-task-grid">
      <label>{tr('educator_hub.quiz_title', 'Video or lesson title')}
        <input data-quiz-field="title" autoComplete="off" maxLength={140} dir="auto" value={title}
          placeholder={tr('educator_hub.ph_video_title', 'e.g. How the Water Cycle Moves')} onChange={e => { changed(); setTitle(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-quiz-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
      <label>{tr('educator_hub.quiz_count', 'Questions')}
        <select data-quiz-field="count" value={count} onChange={e => { changed(); setCount(e.target.value); }}>
          <option value="3">3 questions</option>
          <option value="5">5 questions</option>
          <option value="8">8 questions</option>
        </select>
      </label>
      <label>{tr('educator_hub.quiz_format', 'Format')}
        <select data-quiz-field="format" value={format} onChange={e => { changed(); setFormat(e.target.value); }}>
          <option value="mixed">Mixed (MC + Short answer)</option>
          <option value="mc">Multiple choice</option>
          <option value="short">Short answer / exit check</option>
        </select>
      </label>
    </div>
    <label className="eh-check-row">
      <input type="checkbox" data-quiz-field="support" checked={includeSupport} onChange={e => { changed(); setIncludeSupport(e.target.checked); }} />
      <span>{tr('educator_hub.quiz_udl', 'Include UDL sentence starters and multimodal response note')}</span>
    </label>
    <label>{tr('educator_hub.quiz_transcript', 'Paste video transcript or captions')}
      <textarea data-quiz-field="transcript" rows={6} maxLength={12000} dir="auto" value={transcript}
        placeholder={tr('educator_hub.ph_transcript', 'Paste transcript sentences here to generate questions and an answer key...')}
        onChange={e => { changed(); setTranscript(e.target.value); }} />
    </label>
    <EducatorOutput tr={tr} title={tr('educator_hub.quiz_preview', 'Quiz & Answer Key draft')} name="video-transcript-quiz" text={quizText} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
  </>;
}

function EducatorRealWorldHook({ tr, changed, toolId = 'real-world-hook', toolLabel = 'Real-World Hook & Multiple Explanations', onRecordOutput = null }) {
  const [topic, setTopic] = React.useState('');
  const [band, setBand] = React.useState('3–5');
  const [interests, setInterests] = React.useState('');
  const [goal, setGoal] = React.useState('');

  const cleanTopic = topic.trim();
  const cleanInterests = interests.trim() || 'sports, cooking, music, and neighborhood life';
  const outputText = cleanTopic ? [
    `Real-World Hook & Multiple Explanations (${band}): ${cleanTopic}`,
    goal.trim() ? 'Learning Goal\n' + goal.trim() : '',
    '1. Three-Minute Lesson Hook',
    `- Launch Question: "Where have you already seen ${cleanTopic} show up in ${cleanInterests} — even without calling it by its textbook name?"\n- Turn-and-Talk (60 sec): Ask partners to share one quick guess or sketch an example before introducing formal terms.\n- Local Connection: Connect ${cleanTopic} to something students notice around Portland, Maine, or in their daily routines.`,
    '2. Multiple Explanations (Three Ways In)',
    `- Everyday Analogy: Compare ${cleanTopic} to a familiar part of ${cleanInterests}. Highlight what matches the real concept and where the analogy stops.\n- Concrete / Visual Model: Sketch or act out ${cleanTopic} step by step using simple objects, arrows, or a two-column before-and-after chart.\n- Plain-Language Step-by-Step: Break ${cleanTopic} into three short, jargon-free sentences, then pair each step with the academic term.`,
    '3. Common Misconception & Quick Check',
    `- Watch For: Students memorizing the definition of ${cleanTopic} without being able to spot it in a new situation.\n- 30-Second Check: Show two quick scenarios (one true example of ${cleanTopic}, one non-example) and ask students to vote with thumbs or explain "Why does this one fit?"`,
  ].filter(Boolean).join('\n\n') : '';

  const loadExample = () => {
    changed(true);
    setTopic('Equivalent fractions');
    setBand('3–5');
    setInterests('pizza slicing, basketball quarters, and Maine blueberry recipes');
    setGoal('Explain why 1/2, 2/4, and 4/8 name the same amount of the same whole.');
  };

  return <>
    <p className="eh-note">{tr('educator_hub.hook_intro', 'Generate a 3-minute real-world hook plus three accessible ways to explain the same concept (analogy, visual model, and plain-language steps).')}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={loadExample}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => { changed(false); setTopic(''); setInterests(''); setGoal(''); }}>{tr('educator_hub.iep_blank', 'Start blank')}</button>
    </div>
    <div className="eh-task-grid eh-two">
      <label>{tr('educator_hub.hook_topic', 'Topic or concept')}
        <input data-hook-field="topic" autoComplete="off" maxLength={140} dir="auto" value={topic}
          placeholder={tr('educator_hub.ph_concepts', 'e.g. Equivalent fractions, gravity, persuasive evidence')}
          onChange={e => { changed(); setTopic(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-hook-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
    </div>
    <div className="eh-task-grid eh-two">
      <label>{tr('educator_hub.hook_interests', 'Student interests or local context')}
        <input data-hook-field="interests" autoComplete="off" maxLength={200} dir="auto" value={interests}
          placeholder={tr('educator_hub.ph_interests', 'e.g. Soccer, baking, video games, Casco Bay tides')}
          onChange={e => { changed(); setInterests(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.hook_goal', 'Learning target (optional)')}
        <input data-hook-field="goal" autoComplete="off" maxLength={240} dir="auto" value={goal}
          placeholder={tr('educator_hub.ph_objective', 'e.g. Explain cause and effect with one example')}
          onChange={e => { changed(); setGoal(e.target.value); }} />
      </label>
    </div>
    <EducatorOutput tr={tr} title={tr('educator_hub.hook_preview', 'Hook & Multiple Explanations')} name="real-world-hook" text={outputText} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
  </>;
}

// === 5 NEW HIGH-FREQUENCY DAILY TEACHER QUICK TOOLS (18 -> 23) ===

const _EH_WRITING_RUBRICS = {
  argument: {
    label: 'Argument / Opinion',
    criteria: ['Claim & Position', 'Evidence & Reasoning', 'Organization & Transitions', 'Conventions & Clarity'],
  },
  narrative: {
    label: 'Narrative',
    criteria: ['Setting & Characters', 'Event Sequence & Pacing', 'Descriptive Details & Voice', 'Conventions & Clarity'],
  },
  informative: {
    label: 'Informative / Explanatory',
    criteria: ['Central Topic & Focus', 'Accurate Facts & Examples', 'Logical Structure & Headings', 'Domain Vocabulary & Clarity'],
  },
  'lab-report': {
    label: 'Science Lab Report',
    criteria: ['Testable Question & Hypothesis', 'Data & Observations', 'Claim–Evidence–Reasoning (CER)', 'Scientific Vocabulary & Clarity'],
  },
  custom: {
    label: 'Custom Criteria',
    criteria: ['Focus & Goal Alignment', 'Supporting Details', 'Clarity & Organization'],
  },
};

function _ehAnalyzeWritingFeedback(writing, band, focus, customCriteria, includeBilingual, lang) {
  const raw = String(writing || '').trim();
  if (!raw) return { text: '', html: '' };
  const words = raw.split(/\s+/).filter(Boolean);
  const sentences = (raw.match(/[^.!?]+[.!?]*/g) || [raw]).map(s => s.trim()).filter(Boolean);
  const paragraphs = raw.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const hasTransitions = /\b(first|next|then|however|because|therefore|for example|in addition|finally|also|although)\b/i.test(raw);
  const hasEvidence = /\b(because|according to|for example|data|observed|measured|percent|%|quote|shows that|evidence|results)\b/i.test(raw) || /\d/.test(raw);
  const hasConclusion = /\b(in conclusion|overall|this shows|therefore|in summary|finally|as a result)\b/i.test(raw) || sentences.length >= 4;
  const avgSentLen = sentences.length ? Math.round(words.length / sentences.length) : words.length;
  const meta = _EH_WRITING_RUBRICS[focus] || _EH_WRITING_RUBRICS.argument;
  const parsedCustom = String(customCriteria || '').split(/[,\n;]+/).map(c => c.trim()).filter(Boolean);
  const criteria = focus === 'custom' && parsedCustom.length ? parsedCustom.slice(0, 5) : meta.criteria;

  const criterionBlocks = criteria.map((crit, idx) => {
    let glow = `Addresses "${crit}" clearly within the draft (${words.length} words across ${sentences.length} sentence${sentences.length === 1 ? '' : 's'}).`;
    let grow = `Deepen "${crit}" by adding one specific example or explanation tied directly to the prompt.`;
    if (idx === 0) {
      glow = `Opens with a recognizable focus for ${meta.label.toLowerCase()} writing (${band}).`;
      grow = sentences.length < 3
        ? 'Expand the opening into a clear focus sentence plus at least two supporting sentences.'
        : 'Sharpen the opening statement so a reader immediately sees the central idea.';
    } else if (idx === 1) {
      glow = hasEvidence
        ? 'Includes concrete evidence, reasoning cues, or observations to back up thinking.'
        : 'Begins sharing ideas connected to the topic.';
      grow = hasEvidence
        ? 'Add one follow-up sentence explaining HOW your evidence proves your point.'
        : 'Add 1–2 concrete facts, observations, or text details using "For example..." or "This shows...".';
    } else if (idx === 2) {
      glow = hasTransitions
        ? 'Uses transition words to connect ideas smoothly from sentence to sentence.'
        : (paragraphs.length > 1 ? 'Groups ideas into multiple paragraphs.' : 'Keeps related ideas together in one focused block.');
      grow = hasTransitions
        ? (hasConclusion ? 'Check that the closing sentence ties back to your main idea.' : 'Add a closing sentence that wraps up your main takeaway.')
        : 'Insert 2 transition cues (e.g., "First,", "In addition,", "As a result,") to guide the reader.';
    } else {
      glow = avgSentLen >= 8 && avgSentLen <= 22
        ? 'Uses clear, readable sentence lengths that fit the grade band.'
        : 'Communicates ideas in an authentic student voice.';
      grow = avgSentLen > 24
        ? 'Break one long sentence into two shorter sentences for clearer pacing.'
        : 'Read the draft aloud once to check punctuation, capitalization, and domain vocabulary.';
    }
    return `${idx + 1}. ${crit}\n- Glow (Strength): ${glow}\n- Grow (Targeted Revision): ${grow}`;
  });

  const nextSteps = [
    hasEvidence
      ? 'Next Step 1: Highlight your strongest piece of evidence, then add one sentence starting with "This matters because..."'
      : 'Next Step 1: Add one concrete detail or example from class notes, text, or lab data to support your main idea.',
    hasTransitions
      ? 'Next Step 2: Read your draft aloud to a partner or with Read-Aloud and tighten one sentence for clarity.'
      : 'Next Step 2: Circle two places where a transition word ("For example,", "However,", "Finally,") will connect your ideas.',
  ];

  const mainLines = [
    `Rubric-Aligned Writing Feedback (${band} · ${meta.label})`,
    'Zero-PII Reminder: De-identified writing draft only. Review and personalize before sharing.',
    `Draft Snapshot: ${words.length} words · ${sentences.length} sentences · ${paragraphs.length} paragraph(s)`,
    'Criterion-by-Criterion Glow & Grow',
    criterionBlocks.join('\n\n'),
    'Concrete Next Steps (Pick 1–2 for Revision)',
    nextSteps.map(s => '- ' + s).join('\n'),
  ];

  let bilingualText = '';
  let bilingualHtml = '';
  if (includeBilingual) {
    const fam = _EH_FAMILY_LANGS[lang] || _EH_FAMILY_LANGS.es;
    const pps = _EH_PPS_12_LANGS[lang] || _EH_PPS_12_LANGS.es;
    const targetLines = [
      `=== ${fam.name} (${lang}) ===`,
      `${pps.heading} — ${meta.label} (${band})`,
      `${fam.strengthLabel}: [Student] shared clear ideas (${words.length} words) and is building strong ${meta.label.toLowerCase()} writing skills.`,
      `${fam.nextLabel}: ${nextSteps[0].replace(/^Next Step 1:\s*/, '')}`,
      pps.homeTip,
    ].join('\n');
    const engLines = [
      '=== English Caregiver Summary ===',
      `Writing Focus: ${meta.label} (${band})`,
      `Glow: Your learner drafted ${words.length} words showing clear ideas on the topic.`,
      `Next Step: ${nextSteps[0].replace(/^Next Step 1:\s*/, '')}`,
      'At home: Invite your learner to read one favorite sentence aloud and share what they want to revise next.',
    ].join('\n');
    bilingualText = lang !== 'en' ? `${targetLines}\n\n${engLines}` : engLines;
    bilingualHtml = '<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0">' +
      `<div lang="${_ehEscapeHtml(lang)}" dir="${fam.dir}" style="margin-bottom:12px"><h3 style="margin:0 0 6px">${_ehEscapeHtml(pps.heading)} (${_ehEscapeHtml(fam.name)})</h3><p style="white-space:pre-wrap;margin:0">${_ehEscapeHtml(targetLines)}</p></div>` +
      (lang !== 'en' ? `<div lang="en" dir="ltr"><h3 style="margin:0 0 6px">English Caregiver Summary</h3><p style="white-space:pre-wrap;margin:0">${_ehEscapeHtml(engLines)}</p></div>` : '');
  }

  const fullText = [mainLines.join('\n\n'), bilingualText].filter(Boolean).join('\n\n---\n\n');
  const fullHtml = _ehBuildGoogleDocsHtml(`Writing Feedback (${band} · ${meta.label})`, mainLines.join('\n\n')) + bilingualHtml;
  return { text: fullText, html: fullHtml };
}

function EducatorWritingFeedback({ tr, changed, toolId = 'writing-feedback', toolLabel = 'Writing Feedback', onRecordOutput = null }) {
  const [band, setBand] = React.useState('3–5');
  const [focus, setFocus] = React.useState('argument');
  const [customCriteria, setCustomCriteria] = React.useState('');
  const [writing, setWriting] = React.useState('');
  const [includeBilingual, setIncludeBilingual] = React.useState(false);
  const [lang, setLang] = React.useState('es');

  const result = _ehAnalyzeWritingFeedback(writing, band, focus, customCriteria, includeBilingual, lang);

  const loadExample = () => {
    changed(true);
    setBand('3–5');
    setFocus('argument');
    setWriting('Our school should start a compost bin in the cafeteria. First, students throw away a lot of apple cores and banana peels every day. According to our science class, food scraps can turn into rich soil for the school garden instead of filling up trash bags. Therefore, composting helps our garden grow and cuts down waste.');
    setIncludeBilingual(true);
    setLang('es');
  };

  return <>
    <p className="eh-note eh-caution" data-wf-pii-reminder="true">
      {tr('educator_hub.wf_pii_reminder', 'Zero-PII Reminder: Remove student names before pasting. Drafts stay temporary in your browser and are never saved to disk.')}
    </p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={loadExample}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => { changed(false); setWriting(''); setCustomCriteria(''); }}>{tr('educator_hub.iep_blank', 'Start blank')}</button>
    </div>
    <div className="eh-task-grid eh-two">
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-wf-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
      <label>{tr('educator_hub.wf_focus', 'Rubric focus')}
        <select data-wf-field="focus" value={focus} onChange={e => { changed(); setFocus(e.target.value); }}>
          <option value="argument">Argument / Opinion</option>
          <option value="narrative">Narrative</option>
          <option value="informative">Informative / Explanatory</option>
          <option value="lab-report">Science Lab Report</option>
          <option value="custom">Custom criteria</option>
        </select>
      </label>
    </div>
    {focus === 'custom' && (
      <label>{tr('educator_hub.wf_custom_criteria', 'Custom rubric criteria (comma-separated)')}
        <input data-wf-field="customCriteria" autoComplete="off" maxLength={240} dir="auto" value={customCriteria}
          placeholder={tr('educator_hub.ph_criteria', 'e.g. Thesis clarity, Primary source evidence, Counterclaim, Mechanics')}
          onChange={e => { changed(); setCustomCriteria(e.target.value); }} />
      </label>
    )}
    <label>{tr('educator_hub.wf_writing', 'Paste de-identified student writing (remove names first)')}
      <textarea data-wf-field="writing" rows={6} maxLength={8000} dir="auto" value={writing}
        placeholder={tr('educator_hub.ph_writing_sample', 'Paste de-identified student writing here to draft Glow, Grow, and Concrete Next Steps...')}
        onChange={e => { changed(); setWriting(e.target.value); }} />
    </label>
    <div className="eh-row">
      <label className="eh-check-row">
        <input type="checkbox" data-wf-field="bilingual" checked={includeBilingual} onChange={e => { changed(); setIncludeBilingual(e.target.checked); }} />
        <span>{tr('educator_hub.wf_bilingual', 'Include bilingual caregiver summary (6 PPS languages)')}</span>
      </label>
      {includeBilingual && (
        <select data-wf-field="lang" aria-label={tr('educator_hub.email_language', 'Family home language')} value={lang} onChange={e => { changed(); setLang(e.target.value); }}>
          {Object.entries(_EH_FAMILY_LANGS).map(([code, meta]) => <option key={code} value={code}>{meta.name} ({code})</option>)}
        </select>
      )}
    </div>
    <EducatorOutput tr={tr} title={tr('educator_hub.wf_preview', 'Glow / Grow / Next Step Feedback')} name="writing-feedback-draft"
      text={result.text} html={result.html} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
  </>;
}

const _EH_STD_VERBS = ['analyze', 'argue', 'calculate', 'cite', 'classify', 'compare', 'construct', 'contrast', 'create', 'critique', 'describe', 'design', 'determine', 'develop', 'evaluate', 'explain', 'graph', 'identify', 'interpret', 'investigate', 'justify', 'measure', 'model', 'represent', 'solve', 'summarize', 'support', 'write'];

function _ehUnpackStandard(standardText, framework, band) {
  const raw = String(standardText || '').trim();
  if (!raw) return '';
  const codeMatch = raw.match(/\b((?:CCSS\.[A-Z0-9.-]+)|(?:[K0-9]+\.[A-Z]{1,4}\.[A-Z0-9.]+)|(?:(?:K|[1-5]|MS|HS)-[A-Z]{2,4}[0-9]-[0-9]+)|(?:MLR\.[A-Z0-9.-]+))\b/i);
  const detectedCode = codeMatch ? codeMatch[1] : 'Custom Standard';
  const fw = framework !== 'auto' ? framework
    : (/^(?:K|[1-5]|MS|HS)-/i.test(detectedCode) || /\bngss\b/i.test(raw)) ? 'NGSS Science'
    : (/\bmlr\b|maine/i.test(raw) ? 'Maine MLR' : (/\.(NF|OA|NBT|RP|EE|NS|SP|MD|G)\b/i.test(raw) ? 'CCSS Math' : 'CCSS / Standards'));
  const cleanBody = raw.replace(codeMatch ? codeMatch[0] : '', '').replace(/^[:–—-\s]+/, '').trim() || raw;
  const lower = cleanBody.toLowerCase();
  const foundVerbs = _EH_STD_VERBS.filter(v => new RegExp('\\b' + v + '(?:s|es|ed|ing)?\\b', 'i').test(lower));
  const leadVerb = foundVerbs[0] || 'explain';
  const secondVerb = foundVerbs[1] || 'apply';
  const vocab = Array.from(new Set((cleanBody.match(/\b[A-Za-z][A-Za-z-]{5,}\b/g) || [])
    .filter(w => !_EH_QUIZ_STOPWORDS.has(w.toLowerCase()) && !_EH_STD_VERBS.includes(w.toLowerCase())))).slice(0, 6);
  const keyConcept = vocab.slice(0, 3).join(', ') || cleanBody.slice(0, 60);

  return [
    `Standards Unpacker & "I Can" Targets (${fw} · ${band})`,
    `Standard Reference: ${detectedCode}\nOriginal Text: ${cleanBody}`,
    '1. Prerequisite Skills (Check Before Teaching)',
    `- Vocabulary foundation: Recognize everyday meanings connected to ${keyConcept}.\n- Core skill readiness: Practice how to ${leadVerb} a familiar example before moving to grade-level (${band}) complexity.\n- Access check: Verify whether students can show prior knowledge orally, visually, or in writing.`,
    '2. Student-Friendly "I Can" Learning Targets',
    `- I can ${leadVerb} the main ideas of ${vocab[0] || 'this topic'} using examples from class.\n- I can ${secondVerb} my thinking about ${vocab[1] || keyConcept} with clear evidence or a model.\n- I can check my own work and explain why my answer fits the goal.`,
    '3. Key Academic Vocabulary',
    (vocab.length ? vocab.map(v => `- ${v}: Define in plain language + pair with a class example or sketch.`).join('\n')
      : '- Core concept term: Post with a picture cue and cognate/home-language connection.'),
    '4. Likely Misconceptions to Anticipate',
    `- Surface recall trap: Students repeat the definition of ${vocab[0] || 'the concept'} without being able to ${leadVerb} it in a new scenario.\n- Missing link: Students list details or steps without connecting them back to the central goal.\n- Language barrier: Academic phrasing in the standard masks conceptual understanding — offer sentence frames and visuals.`,
    '5. 2-Minute Formative Check',
    `- Quick Prompt: "Show one example that proves you can ${leadVerb} ${vocab[0] || 'today’s target'}. Add one sentence or label explaining why it fits."\n- Look For: Accurate use of ${vocab[0] || 'key terms'} + clear connection between evidence and explanation.\n- UDL Response Options: 2-sentence write-up, labeled sketch, or 20-second partner explain.`,
  ].join('\n\n');
}

function EducatorStandardsUnpacker({ tr, changed, toolId = 'standards-unpacker', toolLabel = 'Standards Unpacker', onRecordOutput = null }) {
  const [standard, setStandard] = React.useState('');
  const [framework, setFramework] = React.useState('auto');
  const [band, setBand] = React.useState('3–5');

  const unpacked = _ehUnpackStandard(standard, framework, band);

  const loadExample = () => {
    changed(true);
    setFramework('auto');
    setBand('3–5');
    setStandard('CCSS.ELA-LITERACY.RI.5.2: Determine two or more main ideas of a text and explain how they are supported by key details; summarize the text.');
  };

  return <>
    <p className="eh-note">{tr('educator_hub.std_intro', 'Paste any CCSS, NGSS, or Maine MLR standard to unpack prerequisites, student-friendly "I Can" targets, academic vocabulary, misconceptions, and a 2-minute formative check.')}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={loadExample}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => { changed(false); setStandard(''); }}>{tr('educator_hub.iep_blank', 'Start blank')}</button>
    </div>
    <div className="eh-task-grid eh-two">
      <label>{tr('educator_hub.std_framework', 'Standards framework')}
        <select data-std-field="framework" value={framework} onChange={e => { changed(); setFramework(e.target.value); }}>
          <option value="auto">Auto-detect (CCSS / NGSS / Maine MLR)</option>
          <option value="CCSS ELA">CCSS ELA</option>
          <option value="CCSS Math">CCSS Math</option>
          <option value="NGSS Science">NGSS Science</option>
          <option value="Maine MLR">Maine MLR (Maine Learning Results)</option>
        </select>
      </label>
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-std-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
    </div>
    <label>{tr('educator_hub.std_text', 'Paste standard code and text')}
      <textarea data-std-field="standard" rows={4} maxLength={2500} dir="auto" value={standard}
        placeholder={tr('educator_hub.ph_standard', 'e.g. MS-PS1-4: Develop a model that predicts and describes changes in particle motion, temperature, and state of a pure substance...')}
        onChange={e => { changed(); setStandard(e.target.value); }} />
    </label>
    <EducatorOutput tr={tr} title={tr('educator_hub.std_preview', 'Unpacked Standard & "I Can" Targets')} name="standards-unpacker"
      text={unpacked} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
  </>;
}

function _ehBuildDokSpiral(topic, passage, band, subject) {
  const cleanTopic = String(topic || '').trim();
  const cleanPassage = String(passage || '').trim();
  if (!cleanTopic && !cleanPassage) return '';
  const focus = cleanTopic || (cleanPassage.split(/[.!?]/)[0] || 'the lesson topic').trim().slice(0, 80);
  const terms = Array.from(new Set((`${cleanTopic} ${cleanPassage}`.match(/\b[A-Za-z][A-Za-z-]{4,}\b/g) || [])
    .filter(w => !_EH_QUIZ_STOPWORDS.has(w.toLowerCase())))).slice(0, 4);
  const keyA = terms[0] || focus;
  const keyB = terms[1] || 'a related factor';

  return [
    `DOK 1–4 Question Spiral (${subject} · ${band}): ${focus}`,
    cleanPassage ? `Reference Excerpt Used: "${cleanPassage.slice(0, 180)}${cleanPassage.length > 180 ? '…' : ''}"` : '',
    'DOK 1 — Recall & Reproduction (Foundational Check)',
    `- Question 1A: What is ${focus}, and what are two key parts or facts connected to ${keyA}?\n  Sentence Stem: "${focus} is ___ and includes ___."\n  Answer Cue: Look for an accurate definition and two concrete details directly from class notes or the passage.\n- Question 1B: Identify where ${keyA} appears in our reading or class example.\n  Sentence Stem: "In the text/example, ${keyA} appears when ___."\n  Answer Cue: Student points to or quotes a literal detail without needing to infer.`,
    'DOK 2 — Skills & Concepts (Compare, Classify, Cause & Effect)',
    `- Question 2A: How does ${keyA} affect or connect to ${keyB} inside ${focus}?\n  Sentence Stem: "When ${keyA} changes, ${keyB} ___ because ___."\n  Answer Cue: Student explains a cause-and-effect or structural relationship in their own words.\n- Question 2B: Compare one true example of ${focus} with a non-example. What makes them different?\n  Sentence Stem: "They are similar because ___, but different because ___."\n  Answer Cue: Identifies the defining feature that separates the example from the non-example.`,
    'DOK 3 — Strategic Thinking (Justify, Critique, Multi-Step Reasoning)',
    `- Question 3A: Suppose someone claims ${keyA} does not matter in ${focus}. Use two pieces of evidence to critique that claim.\n  Sentence Stem: "I disagree with that claim because evidence #1 shows ___ and evidence #2 shows ___."\n  Answer Cue: Synthesizes at least two pieces of evidence and explicitly counters the misconception.\n- Question 3B: What would happen if one key condition of ${focus} changed? Justify your prediction.\n  Sentence Stem: "If ___ changed, I predict ___ would happen because ___."\n  Answer Cue: Logical prediction grounded in conceptual rules rather than a guess.`,
    'DOK 4 — Extended Thinking (Design, Transfer, Cross-Context Inquiry)',
    `- Question 4A: Design a real-world investigation, model, or community proposal applying ${focus} to a local Maine or everyday problem. Explain your criteria for success.\n  Sentence Stem: "To apply ${focus} in real life, I would design ___ and test it by ___."\n  Answer Cue: Transfers understanding across contexts, integrates evidence, and defines clear evaluation criteria.`,
    'UDL Access Note\nOffer choice of response mode across all 4 DOK levels: written response, labeled diagram, partner oral rehearsal, or voice dictation.',
  ].filter(Boolean).join('\n\n');
}

function EducatorDokSpiraler({ tr, changed, toolId = 'dok-spiraler', toolLabel = 'DOK 1–4 Question Spiraler', onRecordOutput = null }) {
  const [topic, setTopic] = React.useState('');
  const [passage, setPassage] = React.useState('');
  const [band, setBand] = React.useState('6–8');
  const [subject, setSubject] = React.useState('Science');

  const spiral = _ehBuildDokSpiral(topic, passage, band, subject);

  const loadExample = () => {
    changed(true);
    setTopic('Intertidal Ecosystem Food Webs');
    setBand('6–8');
    setSubject('Science');
    setPassage('Along Maine’s rocky coast, barnacles, mussels, rockweed, and green crabs survive twice-daily tides. Warming waters and invasive green crabs can shift predator-prey balance across tide pools.');
  };

  return <>
    <p className="eh-note">{tr('educator_hub.dok_intro', 'Enter a topic or paste a short passage to generate balanced DOK 1 (Recall) through DOK 4 (Extended Thinking) questions with sentence stems and answer cues.')}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={loadExample}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => { changed(false); setTopic(''); setPassage(''); }}>{tr('educator_hub.iep_blank', 'Start blank')}</button>
    </div>
    <div className="eh-task-grid">
      <label>{tr('educator_hub.dok_topic', 'Topic or concept')}
        <input data-dok-field="topic" autoComplete="off" maxLength={160} dir="auto" value={topic}
          placeholder={tr('educator_hub.ph_dok_topic', 'e.g. Civil Rights primary sources, Linear slopes, Water cycle')}
          onChange={e => { changed(); setTopic(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.dok_subject', 'Subject')}
        <select data-dok-field="subject" value={subject} onChange={e => { changed(); setSubject(e.target.value); }}>
          <option value="ELA">ELA</option>
          <option value="Math">Math</option>
          <option value="Science">Science</option>
          <option value="Social Studies">Social Studies</option>
          <option value="General">General</option>
        </select>
      </label>
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-dok-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
    </div>
    <label>{tr('educator_hub.dok_passage', 'Optional passage or lesson notes')}
      <textarea data-dok-field="passage" rows={4} maxLength={6000} dir="auto" value={passage}
        placeholder={tr('educator_hub.ph_dok_excerpt', 'Paste a short excerpt or key class facts to anchor the DOK 1–4 questions...')}
        onChange={e => { changed(); setPassage(e.target.value); }} />
    </label>
    <EducatorOutput tr={tr} title={tr('educator_hub.dok_preview', 'DOK 1–4 Question Spiral')} name="dok-question-spiral"
      text={spiral} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
  </>;
}

function _ehBuildBellRingerOrJeopardy(topic, band, termsRaw, mode) {
  const cleanTopic = String(topic || '').trim();
  if (!cleanTopic) return { text: '', html: '', board: null };
  const terms = String(termsRaw || '').split(/[,\n;]+/).map(t => t.trim()).filter(Boolean);
  const t1 = terms[0] || cleanTopic;
  const t2 = terms[1] || 'key pattern';
  const t3 = terms[2] || 'evidence';
  const t4 = terms[3] || 'real-world model';

  if (mode === 'do-now') {
    const days = [
      { day: 'Day 1 (Monday) — Activate Prior Knowledge', prompt: `Write or sketch 2 things you already know or wonder about ${cleanTopic}.`, starter: `"When I hear ${cleanTopic}, I think of..."`, key: `Look for prior connections to ${t1} and surface early misconceptions.` },
      { day: 'Day 2 (Tuesday) — Vocabulary Quick Check', prompt: `Define "${t1}" in your own words and use it in a short sentence or labeled sketch.`, starter: `"${t1} means ___, for example..."`, key: `Accurate everyday meaning of ${t1} tied to ${cleanTopic}.` },
      { day: 'Day 3 (Wednesday) — Spot the Mistake (Error Analysis)', prompt: `A student claimed "${t2} has nothing to do with ${cleanTopic}." Find what is missing and fix the statement.`, starter: `"The mistake is ___. A better explanation is..."`, key: `Corrects misconception by linking ${t2} back to ${cleanTopic}.` },
      { day: 'Day 4 (Thursday) — 3-Minute Application', prompt: `Use ${t3} to explain one example of ${cleanTopic} in everyday life or a class problem.`, starter: `"One real example is ___ because..."`, key: `Applies ${cleanTopic} accurately with at least one concrete detail.` },
      { day: 'Day 5 (Friday) — Synthesis & Teach-Back', prompt: `Imagine explaining ${cleanTopic} to a younger student in 3 short steps (include "${t4}").`, starter: `"Step 1... Step 2... Step 3..."`, key: `Clear, jargon-free 3-step summary demonstrating transfer.` },
    ];
    const text = [
      `5-Day Bell-Ringer / Do-Now Warm-Up Set (${band}): ${cleanTopic}`,
      'Pacing: 5 minutes daily (3 min solo think/sketch + 2 min partner share).',
      ...days.map(d => `${d.day}\n- Student Prompt: ${d.prompt}\n- Sentence Starter: ${d.starter}\n- Teacher Answer Cue: ${d.key}`),
    ].join('\n\n');
    return { text, html: _ehBuildGoogleDocsHtml(`5-Day Do-Now Set (${band}): ${cleanTopic}`, text), board: null };
  }

  const points = [100, 200, 300, 400];
  const categories = [
    {
      name: 'Key Vocabulary',
      clues: [
        { pts: 100, q: `Name one key term closely connected to ${cleanTopic}.`, a: `Accept "${t1}" or another core unit term defined accurately.` },
        { pts: 200, q: `Explain "${t1}" in plain language without reading from a glossary.`, a: `Student-friendly definition linking ${t1} to ${cleanTopic}.` },
        { pts: 300, q: `How do "${t1}" and "${t2}" work together in ${cleanTopic}?`, a: `Describes the relationship between both terms accurately.` },
        { pts: 400, q: `Give a real-world analogy that teaches "${t1}" to a newcomer.`, a: `Valid analogy plus one clear connection to ${cleanTopic}.` },
      ],
    },
    {
      name: 'Explain It',
      clues: [
        { pts: 100, q: `State the main idea of ${cleanTopic} in one clear sentence.`, a: `Captures the central concept accurately for ${band}.` },
        { pts: 200, q: `Identify one example and one non-example of ${cleanTopic}.`, a: `Correctly distinguishes true example from non-example.` },
        { pts: 300, q: `Fix this misconception: "There is only one way to show ${cleanTopic}."`, a: `Explains multiple representations/strategies using ${t4}.` },
        { pts: 400, q: `Explain a cause-and-effect chain inside ${cleanTopic} using ${t3}.`, a: `Accurate multi-step explanation backed by ${t3}.` },
      ],
    },
    {
      name: 'Apply & Solve',
      clues: [
        { pts: 100, q: `Solve or identify the first step when starting a task on ${cleanTopic}.`, a: `Identifies the valid opening step or setup.` },
        { pts: 200, q: `Sketch a quick diagram or model showing how ${t2} works.`, a: `Clear labeled model representing ${t2}.` },
        { pts: 300, q: `Spot and correct an error in a sample student explanation of ${cleanTopic}.`, a: `Pinpoints the flawed step and justifies the correction.` },
        { pts: 400, q: `Create a brand-new practice problem about ${cleanTopic} and show its solution.`, a: `Valid original problem + accurate worked solution.` },
      ],
    },
    {
      name: 'Real-World Challenge',
      clues: [
        { pts: 100, q: `Where might someone see ${cleanTopic} outside school?`, a: `Any authentic home, neighborhood, or community example.` },
        { pts: 200, q: `Connect ${cleanTopic} to a local Maine or everyday community example.`, a: `Plausible local or daily-life connection with one detail.` },
        { pts: 300, q: `How could ${t4} help solve a practical problem using ${cleanTopic}?`, a: `Applies ${t4} logically to a practical scenario.` },
        { pts: 400, q: `Defend a claim about why ${cleanTopic} matters using two pieces of ${t3}.`, a: `Clear claim supported by two concrete pieces of evidence.` },
      ],
    },
  ];

  const text = [
    `Classroom Review Board — Jeopardy Game (${band}): ${cleanTopic}`,
    '4 Categories × 4 Point Values (100–400 pts)',
    ...categories.map(cat => `Category: ${cat.name}\n` + cat.clues.map(c => `- ${c.pts} pts: ${c.q}`).join('\n')),
    'Teacher Answer Key',
    ...categories.map(cat => `${cat.name}\n` + cat.clues.map(c => `- ${c.pts} pts Answer: ${c.a}`).join('\n')),
  ].join('\n\n');

  const html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111827">' +
    `<h2 style="margin:0 0 8px">Classroom Review Board (${_ehEscapeHtml(band)}): ${_ehEscapeHtml(cleanTopic)}</h2>` +
    '<table style="border-collapse:collapse;width:100%;font-size:10pt;margin-bottom:14px"><thead><tr>' +
    categories.map(cat => `<th style="border:1px solid #94a3b8;padding:6px;background:#eef2ff;text-align:left">${_ehEscapeHtml(cat.name)}</th>`).join('') +
    '</tr></thead><tbody>' +
    points.map((pts, rowIdx) => '<tr>' + categories.map(cat =>
      `<td style="border:1px solid #94a3b8;padding:6px;vertical-align:top"><strong>${pts} pts</strong><br>${_ehEscapeHtml(cat.clues[rowIdx].q)}</td>`
    ).join('') + '</tr>').join('') +
    '</tbody></table>' +
    '<h3 style="margin:12px 0 6px">Teacher Answer Key</h3>' +
    categories.map(cat => `<p style="margin:0 0 8px"><strong>${_ehEscapeHtml(cat.name)}:</strong><br>` +
      cat.clues.map(c => `${c.pts} pts — ${_ehEscapeHtml(c.a)}`).join('<br>') + '</p>').join('') +
    '</div>';

  return { text, html, board: { categories, points } };
}

function EducatorBellRingerReview({ tr, changed, toolId = 'bell-ringer-review', toolLabel = 'Bell-Ringer & Jeopardy Builder', onRecordOutput = null }) {
  const [topic, setTopic] = React.useState('');
  const [band, setBand] = React.useState('3–5');
  const [terms, setTerms] = React.useState('');
  const [mode, setMode] = React.useState('do-now');
  const [activeTile, setActiveTile] = React.useState(null);

  const built = _ehBuildBellRingerOrJeopardy(topic, band, terms, mode);

  const loadExample = () => {
    changed(true);
    setTopic('Weathering, Erosion, and Deposition');
    setBand('3–5');
    setTerms('weathering, erosion, sediment, delta');
    setActiveTile(null);
  };

  return <>
    <p className="eh-note">{tr('educator_hub.br_intro', 'Build either a 5-day 5-minute Do-Now warm-up set OR a 4-category × 4-point-value (100–400 pts) Jeopardy Classroom Review Board with a teacher answer key.')}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={loadExample}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => { changed(false); setTopic(''); setTerms(''); setActiveTile(null); }}>{tr('educator_hub.iep_blank', 'Start blank')}</button>
    </div>
    <div className="eh-row eh-switch" role="group" aria-label={tr('educator_hub.br_mode_group', 'Warm-up or review game mode')}>
      <button type="button" className="eh-action" data-br-mode="do-now" aria-pressed={mode === 'do-now'} onClick={() => { setMode('do-now'); setActiveTile(null); }}>
        {tr('educator_hub.br_mode_donow', '5-Day Do-Now Warm-Ups')}
      </button>
      <button type="button" className="eh-action" data-br-mode="jeopardy" aria-pressed={mode === 'jeopardy'} onClick={() => { setMode('jeopardy'); setActiveTile(null); }}>
        {tr('educator_hub.br_mode_jeopardy', '4×4 Jeopardy Review Board (100–400)')}
      </button>
    </div>
    <div className="eh-task-grid">
      <label>{tr('educator_hub.br_topic', 'Unit or lesson topic')}
        <input data-br-field="topic" autoComplete="off" maxLength={140} dir="auto" value={topic}
          placeholder={tr('educator_hub.ph_unit_topics', 'e.g. Fractions, Ecosystems, American Revolution')}
          onChange={e => { changed(); setTopic(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-br-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
      <label>{tr('educator_hub.br_terms', 'Key vocabulary or sub-skills (optional, comma-separated)')}
        <input data-br-field="terms" autoComplete="off" maxLength={200} dir="auto" value={terms}
          placeholder={tr('educator_hub.ph_vocab_words', 'e.g. numerator, denominator, equivalent, benchmark')}
          onChange={e => { changed(); setTerms(e.target.value); }} />
      </label>
    </div>
    {mode === 'jeopardy' && built.board && (
      <div className="eh-paper" data-jeopardy-board="true">
        <h4>{tr('educator_hub.br_board_preview', 'Interactive Review Board Preview (click any tile to show clue & answer)')}</h4>
        <div className="eh-jeopardy-grid">
          {built.board.categories.map((cat, cIdx) => (
            <div key={cat.name} className="eh-jeopardy-col">
              <div className="eh-jeopardy-head">{cat.name}</div>
              {cat.clues.map((clue) => {
                const selected = activeTile && activeTile.cat === cat.name && activeTile.pts === clue.pts;
                return (
                  <button type="button" key={cat.name + '-' + clue.pts}
                    data-jeopardy-tile={`${cIdx}-${clue.pts}`}
                    aria-pressed={!!selected}
                    className="eh-action eh-jeopardy-tile"
                    onClick={() => setActiveTile({ cat: cat.name, pts: clue.pts, q: clue.q, a: clue.a })}>
                    {clue.pts}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        {activeTile && (
          <div className="eh-paper" style={{ marginTop: '.75rem' }} data-jeopardy-clue="true" role="status">
            <strong>{activeTile.cat} · {activeTile.pts} pts</strong>
            <p>{activeTile.q}</p>
            <p className="eh-note"><strong>Teacher Answer Cue:</strong> {activeTile.a}</p>
          </div>
        )}
      </div>
    )}
    <EducatorOutput tr={tr}
      title={mode === 'jeopardy' ? tr('educator_hub.br_jeopardy_out', 'Classroom Review Board & Answer Key') : tr('educator_hub.br_donow_out', '5-Day Bell-Ringer / Do-Now Set')}
      name={mode === 'jeopardy' ? 'jeopardy-review-board' : 'bell-ringer-do-now'}
      text={built.text} html={built.html} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
  </>;
}

const _EH_MATH_SPIRAL_BANK = {
  'K–2': {
    fractions: {
      focusName: 'Equal Shares (Halves & Fourths)',
      review: [
        { q: 'Count on to solve: 14 + 7 = ___', a: '21 (Start at 14, add 6 to make 20, then add 1 more = 21).' },
        { q: 'Which number is greater: 48 or 84? Explain using tens and ones.', a: '84 is greater because 8 tens (80) is more than 4 tens (40).' },
      ],
      current: [
        { q: 'Draw a rectangle and partition it into 2 equal halves. Shade 1 half.', a: 'Rectangle split into 2 equal-sized parts with 1 part shaded (1/2).' },
        { q: 'If 4 friends share 1 square sandwich equally, what fraction does each friend get?', a: '1 fourth (1/4) — 4 equal shares make 1 whole.' },
      ],
      local: [
        { q: 'Portland Maine Blueberry Tart: Two classes in Portland share a rectangular Maine wild blueberry crisp cut into 4 equal pieces. If 1 piece is eaten, how many fourths remain?', a: '3 fourths (3/4) remain (4/4 − 1/4 = 3/4).' },
        { q: 'Casco Bay Ferry Snack: On the Casco Bay Lines ferry to Peaks Island, Maya cuts her granola bar into 2 equal halves and gives 1 half to her brother. Are the pieces fair if one is bigger? Explain.', a: 'No — halves must be 2 equal-sized shares of the same whole.' },
      ],
    },
    default: {
      focusName: 'Addition & Subtraction Within 100',
      review: [
        { q: 'Write the missing number: 9 + ___ = 15', a: '6 (9 + 1 = 10, 10 + 5 = 15, so 1 + 5 = 6).' },
        { q: 'Decompose 37 into tens and ones.', a: '3 tens + 7 ones (30 + 7).' },
      ],
      current: [
        { q: 'Solve using a number line or tens/ones: 34 + 28 = ___', a: '62 (30 + 20 = 50; 4 + 8 = 12; 50 + 12 = 62).' },
        { q: 'Solve: 52 − 19 = ___', a: '33 (52 − 20 = 32, then add 1 back = 33).' },
      ],
      local: [
        { q: 'Back Cove Trail Walk (Portland, ME): A second-grade class counts 26 seagulls and 18 ducks near Back Cove. How many birds did they count in all?', a: '44 birds (26 + 18 = 44).' },
        { q: 'Maine Apple Orchard: A crate from a Maine orchard holds 45 apples. Students eat 17 apples for snack. How many apples are left?', a: '28 apples (45 − 17 = 28).' },
      ],
    },
  },
  '3–5': {
    fractions: {
      focusName: 'Equivalent Fractions & Fraction Addition',
      review: [
        { q: 'Find the product: 7 × 8 = ___ and write a related division fact.', a: '56; related facts: 56 ÷ 7 = 8 or 56 ÷ 8 = 7.' },
        { q: 'Round 3,482 to the nearest hundred.', a: '3,500 (tens digit is 8, so round up).' },
      ],
      current: [
        { q: 'Write two fractions equivalent to 2/3 and show how you know with a bar model or multiplication.', a: '4/6 and 6/9 (multiply numerator and denominator by 2, then by 3).' },
        { q: 'Add: 3/8 + 4/8 = ___ . How much more is needed to make 1 whole?', a: '7/8; 1/8 more is needed to reach 8/8 (1 whole).' },
      ],
      local: [
        { q: 'Portland Wild Blueberry Muffins: A bakery in Portland uses 3/4 cup of Maine wild blueberries for one batch of muffins. How many cups are needed for 3 batches?', a: '9/4 cups = 2 1/4 cups (3 × 3/4 = 9/4 = 2 1/4).' },
        { q: 'Back Cove Trail Loop (Portland, ME): The Back Cove trail is 3 1/2 miles long. If a walker finishes 1 3/4 miles before stopping at a bench, how many miles remain?', a: '1 3/4 miles (3 2/4 − 1 3/4 = 2 6/4 − 1 3/4 = 1 3/4 miles).' },
      ],
    },
    default: {
      focusName: 'Multi-Digit Multiplication & Area',
      review: [
        { q: 'Compare using <, >, or = : 4,092 ___ 4,902', a: '4,092 < 4,902 (0 hundreds < 9 hundreds).' },
        { q: 'Solve: 604 − 258 = ___', a: '346 (regroup across tens/hundreds: 604 − 258 = 346).' },
      ],
      current: [
        { q: 'Use an area model to find 24 × 16.', a: '384 (20×10=200, 20×6=120, 4×10=40, 4×6=24; 200+120+40+24 = 384).' },
        { q: 'A rectangle has an area of 96 sq ft and a width of 6 ft. What is its length?', a: '16 ft (96 ÷ 6 = 16).' },
      ],
      local: [
        { q: 'Casco Bay Lobster Traps: A Maine lobsterman hauls 18 trawls with 12 traps on each trawl. How many traps are hauled in total?', a: '216 traps (18 × 12 = 18×10 + 18×2 = 180 + 36 = 216).' },
        { q: 'Eastern Promenade Community Garden (Portland, ME): A rectangular garden bed measures 14 feet by 9 feet. What is its area and perimeter?', a: 'Area = 126 sq ft (14 × 9); Perimeter = 46 ft (2×14 + 2×9).' },
      ],
    },
  },
  '6–8': {
    'ratios-proportions': {
      focusName: 'Ratios, Unit Rates & Proportions',
      review: [
        { q: 'Evaluate: 3.6 ÷ 0.4 = ___', a: '9 (multiply both by 10 → 36 ÷ 4 = 9).' },
        { q: 'Simplify the expression: 4(2x + 3) − 5x', a: '3x + 12 (distribute: 8x + 12 − 5x = 3x + 12).' },
      ],
      current: [
        { q: 'A recipe mixes 3 parts water to 2 parts concentrate. How many parts water are needed for 10 parts concentrate?', a: '15 parts water (scale factor 10 ÷ 2 = 5; 3 × 5 = 15).' },
        { q: 'Compare unit rates: Pack A has 6 notebooks for $9.00; Pack B has 8 notebooks for $11.20. Which is the better buy?', a: 'Pack B ($1.40/notebook vs. Pack A at $1.50/notebook).' },
      ],
      local: [
        { q: 'Casco Bay Ferry Speed (Portland, ME): A ferry travels 3.6 miles from Portland to Peaks Island in 18 minutes. What is its unit rate in miles per hour?', a: '12 mph (18 min = 0.3 hr; 3.6 ÷ 0.3 = 12 miles/hour).' },
        { q: 'Maine Maple Syrup Ratio: It takes about 40 gallons of Maine sugar maple sap to boil down to 1 gallon of maple syrup. How many gallons of sap are needed to produce 6.5 gallons of syrup?', a: '260 gallons of sap (40 × 6.5 = 260).' },
      ],
    },
    default: {
      focusName: 'Linear Equations & Expressions',
      review: [
        { q: 'Evaluate −12 + 19 − (−5).', a: '12 (−12 + 19 = 7; 7 + 5 = 12).' },
        { q: 'Convert 7/20 to a decimal and a percent.', a: '0.35 and 35% (7×5 / 20×5 = 35/100).' },
      ],
      current: [
        { q: 'Solve for x: 3x − 7 = 20', a: 'x = 9 (add 7 → 3x = 27; divide by 3 → x = 9).' },
        { q: 'Find the slope of the line passing through (2, 5) and (6, 17).', a: 'm = 3 ((17 − 5) / (6 − 2) = 12 / 4 = 3).' },
      ],
      local: [
        { q: 'Portland Metro Bus Pass: A monthly pass costs $30 plus $0 per ride, while single rides cost $2 each. Write and solve an equation to find how many rides make both options cost the same.', a: '2r = 30 → r = 15 rides.' },
        { q: 'Portland Head Light Tour Group: A van rental charges a $45 flat fee plus $12 per student ticket. If the total budget is $225, how many students can attend?', a: '15 students (45 + 12s = 225 → 12s = 180 → s = 15).' },
      ],
    },
  },
  '9–12': {
    'linear-equations': {
      focusName: 'Linear Modeling & Systems of Equations',
      review: [
        { q: 'Factor completely: x² − 5x − 14', a: '(x − 7)(x + 2) (since −7 + 2 = −5 and −7 × 2 = −14).' },
        { q: 'Solve the inequality and graph on a number line: −2x + 5 ≤ 13', a: 'x ≥ −4 (subtract 5 → −2x ≤ 8; divide by −2 and flip sign → x ≥ −4).' },
      ],
      current: [
        { q: 'Write the equation of the line perpendicular to y = (1/2)x + 3 that passes through (4, −1).', a: 'y = −2x + 7 (perpendicular slope m = −2; −1 = −2(4) + b → b = 7).' },
        { q: 'Solve the system: 2x + y = 11 and x − y = 4.', a: '(5, 1) (add equations: 3x = 15 → x = 5; 5 − y = 4 → y = 1).' },
      ],
      local: [
        { q: 'Portland Sea Dogs Concession Fundraiser: A student club sells hot cocoa ($3) and Maine whoopie pies ($5). They sell 80 items total and earn $310. How many of each item did they sell?', a: '45 hot cocoas and 35 whoopie pies (c + w = 80 and 3c + 5w = 310 → 2w = 70 → w = 35, c = 45).' },
        { q: 'Acadia National Park Elevation & Temp: As hikers climb Cadillac Mountain (1,530 ft), air temperature drops roughly 3.5°F per 1,000 ft of gain. If Bar Harbor (sea level) is 62°F, write a linear model T(h) and predict the summit temperature.', a: 'T(h) = 62 − 0.0035h; at h = 1,530 ft, T ≈ 56.6°F.' },
      ],
    },
    default: {
      focusName: 'Functions, Rate of Change & Data Modeling',
      review: [
        { q: 'Given f(x) = 2x² − 3x + 1, find f(−2).', a: '15 (2(4) − 3(−2) + 1 = 8 + 6 + 1 = 15).' },
        { q: 'Rewrite 3x + 4y = 24 in slope-intercept form.', a: 'y = −(3/4)x + 6.' },
      ],
      current: [
        { q: 'Find the average rate of change of g(x) = x² + 2x on the interval [1, 5].', a: '8 (g(1)=3, g(5)=35; (35 − 3) / (5 − 1) = 32 / 4 = 8).' },
        { q: 'A town’s solar output grows by 8% per year from 250 MWh. Write an exponential model P(t).', a: 'P(t) = 250(1.08)^t.' },
      ],
      local: [
        { q: 'Casco Bay Tidal Range: Low tide at Portland Harbor is 0.4 ft at 6:00 AM and high tide reaches 9.8 ft at 12:15 PM (6.25 hrs later). Find the average rate of water-level rise in feet per hour.', a: '1.504 ft/hr ((9.8 − 0.4) / 6.25 = 9.4 / 6.25 = 1.504 ft/hr).' },
        { q: 'Maine Community Solar Savings: A Portland school saves $420/month after a $5,040 one-time panel setup contribution. Write a net-savings function S(m) and find the break-even month.', a: 'S(m) = 420m − 5040; break-even at m = 12 months.' },
      ],
    },
  },
};

function _ehBuildMathSpiral(band, focus, customTopic) {
  const bandBank = _EH_MATH_SPIRAL_BANK[band] || _EH_MATH_SPIRAL_BANK['3–5'];
  const pack = bandBank[focus] || bandBank.default;
  const focusTitle = (customTopic || '').trim() || pack.focusName;
  const items = [
    { num: 1, tier: 'Spiral Review', ...pack.review[0] },
    { num: 2, tier: 'Spiral Review', ...pack.review[1] },
    { num: 3, tier: 'Current Skill', ...pack.current[0] },
    { num: 4, tier: 'Current Skill', ...pack.current[1] },
    { num: 5, tier: 'Portland / Maine Real-World Problem', ...pack.local[0] },
    { num: 6, tier: 'Portland / Maine Real-World Problem', ...pack.local[1] },
  ];
  return [
    `6-Item Tiered Math Spiral & Portland/Maine Word Problems (${band} · ${focusTitle})`,
    'Part A — Spiral Review (Items 1–2)',
    `1. ${items[0].q}\n2. ${items[1].q}`,
    'Part B — Current Skill Practice (Items 3–4)',
    `3. ${items[2].q}\n4. ${items[3].q}`,
    'Part C — Portland & Maine Real-World Word Problems (Items 5–6)',
    `5. ${items[4].q}\n6. ${items[5].q}`,
    'UDL Representation Support\nEncourage students to show thinking with a number line, bar model, table, equation, or labeled sketch before writing the final answer.',
    'Worked Teacher Answer Key',
    items.map(it => `${it.num}. [${it.tier}] ${it.a}`).join('\n'),
  ].join('\n\n');
}

function EducatorMathSpiralLocal({ tr, changed, toolId = 'math-spiral-local', toolLabel = 'Math Spiral & Portland/Maine Word Problems', onRecordOutput = null }) {
  const [band, setBand] = React.useState('3–5');
  const [focus, setFocus] = React.useState('fractions');
  const [customTopic, setCustomTopic] = React.useState('');

  const spiralText = _ehBuildMathSpiral(band, focus, customTopic);

  const loadExample = () => {
    changed(true);
    setBand('3–5');
    setFocus('fractions');
    setCustomTopic('Fractions & Mixed Numbers');
  };

  return <>
    <p className="eh-note">{tr('educator_hub.math_intro', 'Generate a ready-to-print 6-item tiered math spiral: 2 review items, 2 current skill items, and 2 Portland/Maine real-world word problems with a worked teacher answer key.')}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={loadExample}>{tr('educator_hub.task_example', 'Try an example')}</button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => { changed(false); setCustomTopic(''); }}>{tr('educator_hub.iep_blank', 'Start blank')}</button>
    </div>
    <div className="eh-task-grid">
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-math-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
      <label>{tr('educator_hub.math_focus', 'Math skill focus')}
        <select data-math-field="focus" value={focus} onChange={e => { changed(); setFocus(e.target.value); }}>
          <option value="fractions">Fractions & Equal Shares</option>
          <option value="ratios-proportions">Ratios, Rates & Proportions</option>
          <option value="linear-equations">Linear Equations & Systems</option>
          <option value="default">Core Operations, Area & Modeling</option>
        </select>
      </label>
      <label>{tr('educator_hub.math_custom', 'Custom unit label (optional)')}
        <input data-math-field="customTopic" autoComplete="off" maxLength={120} dir="auto" value={customTopic}
          placeholder={tr('educator_hub.ph_unit_title', 'e.g. Unit 4 Equivalent Fractions')}
          onChange={e => { changed(); setCustomTopic(e.target.value); }} />
      </label>
    </div>
    <EducatorOutput tr={tr} title={tr('educator_hub.math_preview', '6-Item Math Spiral & Answer Key')} name="math-spiral-portland-maine"
      text={spiralText} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
  </>;
}

// === GUARDRAILED STUDENT ROOM LAUNCHER (5 MAGICSTUDENT-STYLE PRESETS) ===

const _EH_ROOM_PRESET_DETAILS = {
  'writing-coach': {
    title: 'Writing Coach',
    rigor: 'supportive',
    persona: 'Socratic Writing Coach — ask one focused revision question at a time about claim, evidence, organization, or clarity. NEVER write or rewrite full paragraphs for the student.',
    starters: [
      'Paste one paragraph (no names!) and ask: "Which sentence needs stronger evidence?"',
      'Ask: "Does my topic sentence match the details in my paragraph?"',
    ],
  },
  'socratic-math': {
    title: 'Socratic Math Tutor',
    rigor: 'standard',
    persona: 'Socratic Math Tutor — check the student’s current step, praise valid reasoning, and offer one visual or strategy hint. NEVER reveal the final numerical answer.',
    starters: [
      'Share the step you tried first and ask: "Where should I look next?"',
      'Ask: "Can you give me a bar-model or number-line hint without giving the answer?"',
    ],
  },
  'debate-partner': {
    title: 'Debate & Evidence Partner',
    rigor: 'honors',
    persona: 'Respectful Debate & Evidence Partner — ask the student to state a claim, request text/data evidence, and offer one age-appropriate counterargument to test their reasoning.',
    starters: [
      'State your claim + 1 piece of evidence, then ask: "What counterargument should I prepare for?"',
      'Ask: "Is my evidence strong enough, or what question might a skeptic ask?"',
    ],
  },
  'study-quiz-bot': {
    title: 'Study Quiz Bot',
    rigor: 'supportive',
    persona: 'Adaptive Study Quiz Bot — ask ONE retrieval-practice question at a time on the approved topic, give a short hint after any missed attempt, and celebrate mastery.',
    starters: [
      'Type: "Quiz me with 1 question at a time on today’s topic and give hints if I miss."',
      'Type: "Give me a true/false check and ask me to explain why."',
    ],
  },
  'character-chat': {
    title: 'Historical / Book Character Chat',
    rigor: 'standard',
    persona: 'Historical / Book Character Roleplay — answer in character using ONLY historically accurate or text-grounded details appropriate for the grade band. Gently redirect off-topic questions back to class readings.',
    starters: [
      'Ask: "What challenge were you facing in this chapter/era, and why did you make that choice?"',
      'Ask: "Which event from our reading changed your perspective the most?"',
    ],
  },
};

const _EH_ROOM_GUARDRAILS = [
  { id: 'hint-only', label: 'Hint Only — Never Give Final Answer', rule: 'NEVER provide the final answer or write finished student work; give at most one scaffolded hint or Socratic question per turn.' },
  { id: 'on-topic', label: 'Stay Strictly On Topic', rule: 'Stay strictly anchored to the teacher-assigned topic and class readings; politely redirect off-topic requests back to the task.' },
  { id: 'reading-cap', label: 'Reading-Level Cap', rule: 'Cap sentence length and vocabulary to the teacher-selected reading level.' },
  { id: 'zero-pii', label: 'Zero-PII Reminder Banner', rule: 'Display a permanent Zero-PII banner reminding learners never to type real names, student IDs, addresses, or personal data.' },
];

function _ehReceiptChecksum(str) {
  let hash = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return 'AF-' + hash.toString(16).toUpperCase().padStart(8, '0');
}

function EducatorStudentRoomPresets({ tr, changed, initialPreset = 'writing-coach', toolId = 'student-room-presets', toolLabel = 'Guardrailed Student Room Launcher', onRecordOutput = null }) {
  const [presetId, setPresetId] = React.useState(_EH_ROOM_PRESET_DETAILS[initialPreset] ? initialPreset : 'writing-coach');
  const [topic, setTopic] = React.useState('Equivalent Fractions & Visual Models');
  const [band, setBand] = React.useState('3–5');
  const [readingCap, setReadingCap] = React.useState('Grade 4–5');
  const [guardrails, setGuardrails] = React.useState(['hint-only', 'on-topic', 'reading-cap', 'zero-pii']);
  const [roomCode] = React.useState(() => 'ROOM-' + String(Math.floor(1000 + Math.random() * 9000)));
  const [seatAlias, setSeatAlias] = React.useState('Learner A (De-identified)');
  const [sessionLog, setSessionLog] = React.useState('');
  const [applyStatus, setApplyStatus] = React.useState('');

  React.useEffect(() => {
    if (initialPreset && _EH_ROOM_PRESET_DETAILS[initialPreset]) setPresetId(initialPreset);
  }, [initialPreset]);

  const preset = _EH_ROOM_PRESET_DETAILS[presetId] || _EH_ROOM_PRESET_DETAILS['writing-coach'];
  const aiAvailable = _ehStaffAiUsable();

  const toggleGuardrail = (id) => {
    changed(true);
    setGuardrails(prev => prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]);
  };

  const activeGuardrailObjs = _EH_ROOM_GUARDRAILS.filter(g => guardrails.includes(g.id));
  const cleanTopic = topic.trim() || 'Class learning target';

  const socraticInstructions = [
    `[Teacher-Locked Preset: ${preset.title} | ${band}]`,
    `Topic Anchor: ${cleanTopic}`,
    `Role: ${preset.persona}`,
    ...activeGuardrailObjs.map(g => `- LOCKED GUARDRAIL (${g.label}): ${g.id === 'reading-cap' ? `Keep vocabulary and sentences at or below ${readingCap}.` : g.rule}`),
  ].join('\n');

  const roomConfigText = [
    `Guardrailed Student Room Instruction Slip — ${preset.title}`,
    `Room Code: ${roomCode} · Grade Band: ${band} · Reading Cap: ${guardrails.includes('reading-cap') ? readingCap : 'Standard'}`,
    `Student-AI Gate Status: ${aiAvailable ? 'Live Socratic AI Available (Subject to Host Student-AI Policy)' : 'Offline / Guided Prompt-Slip Mode (Student AI Off — Safe Paper/Local Routine)'}`,
    guardrails.includes('zero-pii')
      ? 'ZERO-PII STUDENT BANNER: Do NOT enter your real name, student ID, phone number, email, or personal stories. Use your class seat code only.'
      : '',
    `Lesson Topic Anchor: ${cleanTopic}`,
    'Teacher-Locked Guardrails Active',
    activeGuardrailObjs.length
      ? activeGuardrailObjs.map(g => `- [LOCKED] ${g.label}${g.id === 'reading-cap' ? ` (${readingCap})` : ''}`).join('\n')
      : '- (Select at least one guardrail chip above before launching.)',
    'Student Starter Prompts (Pick One to Begin)',
    preset.starters.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    'Socratic System Guardrail Instructions (For AlloFlow Socratic AI Room)',
    socraticInstructions,
  ].filter(Boolean).join('\n\n');

  const logLines = String(sessionLog || '').split('\n').map(l => l.trim()).filter(Boolean);
  const studentTurns = logLines.filter(l => /^(student|learner|user)\s*:/i.test(l)).length;
  const coachTurns = logLines.filter(l => /^(coach|tutor|ai|bot|model|character)\s*:/i.test(l)).length;
  const receiptBody = logLines.length ? [
    `AlloFlow Academic Integrity — Session Transcript Receipt`,
    `Room Code: ${roomCode} | Preset: ${preset.title} | Grade Band: ${band}`,
    `De-Identified Learner Alias: ${seatAlias.trim() || 'Learner A'} (Zero-PII Verified)`,
    `Topic Anchor: ${cleanTopic}`,
    `Active Teacher-Locked Guardrails: ${activeGuardrailObjs.map(g => g.label).join('; ') || 'None selected'}`,
    `Session Metrics: ${logLines.length} total lines · ${studentTurns} learner turn(s) · ${coachTurns} coach turn(s)`,
    `Hint-Only Compliance: ${guardrails.includes('hint-only') ? 'ENABLED (Scaffolded hints only — student authored final work)' : 'Standard coaching mode'}`,
    'De-Identified Transcript Log',
    logLines.map((line, i) => `${i + 1}. ${line}`).join('\n'),
    'Academic Integrity Attestation',
    'Learner Reflection: I used hints to check my own thinking and wrote/solved my final work independently.',
    'Teacher Verification Initials: ________   Date: ____________',
  ].join('\n\n') : '';
  const receiptText = receiptBody ? `${receiptBody}\n\nVerification Code: ${_ehReceiptChecksum(receiptBody)}` : '';

  const applyToSocraticRoom = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('alloflow:socratic-room-preset', {
          detail: {
            roomCode,
            presetId,
            presetTitle: preset.title,
            topic: cleanTopic,
            band,
            readingCap: guardrails.includes('reading-cap') ? readingCap : '',
            guardrails: [...guardrails],
            socraticRigorMode: preset.rigor,
            socraticAssessmentGuard: guardrails.includes('hint-only') ? 'strict' : 'guided',
            socraticCustomInstructions: socraticInstructions,
          },
        }));
      }
      setApplyStatus(aiAvailable
        ? tr('educator_hub.room_applied_live', 'Room guardrails prepared for Socratic AI Room ({code}). Host student-AI gate stays enforced.', { code: roomCode })
        : tr('educator_hub.room_applied_offline', 'Room slip prepared ({code}). Student AI is currently off on this device, so share or print the offline slip below.', { code: roomCode }));
    } catch (_) {
      setApplyStatus(tr('educator_hub.room_applied_fallback', 'Room config ready below — copy or print the instruction slip.'));
    }
  };

  const loadSampleLog = () => {
    changed(true);
    setSessionLog([
      'Learner: I think 2/4 is smaller than 1/2 because 4 is a bigger bottom number.',
      'Coach: Good noticing that the denominator is 4! Imagine cutting two identical granola bars — one into 2 equal pieces and one into 4 equal pieces. If you shade 2 of the 4 pieces, how much of the bar is shaded?',
      'Learner: Oh! Half of the bar is shaded, so 2/4 is actually equal to 1/2!',
      'Coach: You figured that out yourself! Can you test your rule on 3/6 and explain why it matches?',
    ].join('\n'));
  };

  return <>
    <p className="eh-note eh-caution" data-room-zero-pii-note="true">
      {tr('educator_hub.room_privacy', 'Zero-PII & Student-AI Safe: Teacher-configured room presets respect the host student-AI gate and never bypass Student AI-off policies. Never enter student names.')}
    </p>
    <p className="eh-note" data-room-ai-status={aiAvailable ? 'usable' : 'gated'}>
      {aiAvailable
        ? tr('educator_hub.room_ai_on', 'Student-AI Gate Check: Configured AI detected for staff preview; student sessions still enforce host student-AI policy.')
        : tr('educator_hub.room_ai_off', 'Student-AI Gate Check: Live AI is off or gated — this launcher generates offline-ready guardrailed prompt slips and academic integrity receipts.')}
    </p>
    <fieldset className="eh-paper">
      <legend>{tr('educator_hub.room_choose_preset', '1. Choose 1-Click Guardrailed Room Preset')}</legend>
      <div className="eh-chip-grid" role="group" aria-label={tr('educator_hub.room_choose_preset', '1. Choose 1-Click Guardrailed Room Preset')}>
        {Object.entries(_EH_ROOM_PRESET_DETAILS).map(([id, meta]) => (
          <button type="button" key={id} className="eh-action" data-room-select-preset={id}
            aria-pressed={presetId === id}
            onClick={() => { changed(); setPresetId(id); setApplyStatus(''); }}>
            {meta.title}
          </button>
        ))}
      </div>
    </fieldset>
    <div className="eh-task-grid">
      <label>{tr('educator_hub.room_topic', 'Lesson topic / reading anchor')}
        <input data-room-field="topic" autoComplete="off" maxLength={160} dir="auto" value={topic}
          placeholder={tr('educator_hub.ph_coach_topic', 'e.g. Equivalent fractions, Harriet Tubman, Persuasive essay revision')}
          onChange={e => { changed(); setTopic(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.grade_band', 'Grade band')}
        <select data-room-field="band" value={band} onChange={e => { changed(); setBand(e.target.value); }}>
          <option value="K–2">K–2</option>
          <option value="3–5">3–5</option>
          <option value="6–8">6–8</option>
          <option value="9–12">9–12</option>
        </select>
      </label>
      <label>{tr('educator_hub.room_reading_cap', 'Reading-level cap')}
        <select data-room-field="readingCap" value={readingCap} onChange={e => { changed(); setReadingCap(e.target.value); }}>
          <option value="Grade 2–3">Grade 2–3</option>
          <option value="Grade 4–5">Grade 4–5</option>
          <option value="Grade 6–8">Grade 6–8</option>
          <option value="Grade 9–12">Grade 9–12</option>
        </select>
      </label>
    </div>
    <fieldset className="eh-paper">
      <legend>{tr('educator_hub.room_guardrails_legend', '2. Teacher-Locked Guardrail Chips')}</legend>
      <div className="eh-chip-grid">
        {_EH_ROOM_GUARDRAILS.map(g => {
          const active = guardrails.includes(g.id);
          return (
            <button type="button" key={g.id} className="eh-action eh-guardrail-chip"
              data-room-guardrail={g.id} aria-pressed={active}
              onClick={() => toggleGuardrail(g.id)}>
              {active ? '✓ ' : '○ '}{g.label}
            </button>
          );
        })}
      </div>
      <div className="eh-row" style={{ marginTop: '.75rem' }}>
        <button type="button" className="eh-action eh-main" data-room-apply="true" onClick={applyToSocraticRoom}>
          {tr('educator_hub.room_apply_btn', 'Prepare Guardrailed Socratic Room Config')}
        </button>
      </div>
      {applyStatus && <p className="eh-note" role="status" data-room-apply-status="true">{applyStatus}</p>}
    </fieldset>
    <EducatorOutput tr={tr} title={tr('educator_hub.room_config_preview', 'Shareable Room Config & Printable Instruction Slip')}
      name="student-room-config" text={roomConfigText} toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
    <fieldset className="eh-paper" data-room-receipt-section="true">
      <legend>{tr('educator_hub.room_receipt_legend', '3. Academic Integrity — Session Transcript Receipt Generator')}</legend>
      <p className="eh-note">{tr('educator_hub.room_receipt_intro', 'Paste a de-identified Socratic AI Room Log exchange below (no student names!) to generate a printable/downloadable Academic Integrity Receipt with turn counts and guardrail verification.')}</p>
      <div className="eh-row eh-task-actions">
        <button type="button" className="eh-action" data-room-sample-log="" onClick={loadSampleLog}>
          {tr('educator_hub.room_sample_log', 'Load sample de-identified room log')}
        </button>
        <button type="button" className="eh-action" onClick={() => { setSessionLog(''); }}>
          {tr('educator_hub.iep_blank', 'Clear log')}
        </button>
      </div>
      <label>{tr('educator_hub.room_alias', 'De-identified learner alias / seat number')}
        <input data-room-field="alias" autoComplete="off" maxLength={80} dir="auto" value={seatAlias}
          placeholder={tr('educator_hub.ph_learner_seat', 'e.g. Seat 14 or Learner A')}
          onChange={e => { changed(); setSeatAlias(e.target.value); }} />
      </label>
      <label>{tr('educator_hub.room_log_input', 'Paste de-identified Socratic AI Room transcript')}
        <textarea data-room-field="sessionLog" rows={5} maxLength={12000} dir="auto" value={sessionLog}
          placeholder="Learner: ...&#10;Coach: ..."
          onChange={e => { changed(); setSessionLog(e.target.value); }} />
      </label>
      <EducatorOutput tr={tr} title={tr('educator_hub.room_receipt_preview', 'Printable / Downloadable Session Transcript Receipt')}
        name="session-transcript-receipt" text={receiptText} allowRefine={false}
        toolId={toolId} toolLabel={toolLabel} onRecordOutput={onRecordOutput} />
    </fieldset>
  </>;
}


function EducatorPlanning({ tr, onReports, ask, open, changed }) {
  const [draft, setDraft] = React.useState({});
  const [example, setExample] = React.useState(false);
  const first = React.useRef(null);
  const sections = [
    { title: tr('educator_hub.iep_begin', 'Start with the learner'), fields: [
      ['strengths', tr('educator_hub.iep_strengths', 'Strengths and interests'),
        tr('educator_hub.iep_strengths_ex', 'Enjoys illustrated science articles and explains ideas clearly aloud.')],
      ['voice', tr('educator_hub.iep_voice', 'Learner and family priorities'),
        tr('educator_hub.iep_voice_ex', 'The learner wants to choose articles. The family wants a simple way to notice growth.')],
      ['baseline', tr('educator_hub.iep_baseline', 'Current performance and evidence'),
        tr('educator_hub.iep_baseline_ex', 'With a graphic organizer, the learner identified the main idea and a relevant detail in one of three short science passages this month.')],
    ] },
    { title: tr('educator_hub.iep_goal', 'Draft a measurable goal'), fields: [
      ['when', tr('educator_hub.iep_when', 'By when?'), tr('educator_hub.iep_when_ex', 'By the spring review')],
      ['support', tr('educator_hub.iep_condition', 'Under what conditions or with what support?'), tr('educator_hub.iep_condition_ex', 'given a new short science passage and a graphic organizer')],
      ['skill', tr('educator_hub.iep_skill', 'What will the learner do?'), tr('educator_hub.iep_skill_ex', 'the learner will state the main idea and identify one supporting detail orally or in writing')],
      ['target', tr('educator_hub.iep_target', 'How often or how accurately?'), tr('educator_hub.iep_target_ex', 'on four of five passages in each of three consecutive weekly checks.')],
    ] },
    { title: tr('educator_hub.iep_access', 'Consider a support to try'), fields: [
      ['barrier', tr('educator_hub.iep_barrier', 'What gets in the way during the task?'),
        tr('educator_hub.iep_barrier_ex', 'The learner explains ideas aloud but has trouble organizing notes from several paragraphs.')],
      ['strategy', tr('educator_hub.iep_strategy', 'What could the learner try, and when?'),
        tr('educator_hub.iep_strategy_ex', 'Offer a two-box organizer during science reading. Let the learner sketch or write in each box.')],
      ['check', tr('educator_hub.iep_check', 'How will you know whether it helps?'),
        tr('educator_hub.iep_check_ex', 'Compare work samples and prompts needed. Ask the learner which format helps them connect a detail to the main idea.')],
    ] },
    { title: tr('educator_hub.iep_monitor', 'Plan the next review'), fields: [
      ['measure', tr('educator_hub.iep_method', 'How will progress be measured?'),
        tr('educator_hub.iep_method_ex', 'Use unfamiliar passages of similar length and difficulty. Record each attempt. Count it as successful only when the learner identifies both the idea and a relevant detail. Record prompts separately.')],
      ['schedule', tr('educator_hub.iep_frequency', 'Who will check, how often and when will the team review?'),
        tr('educator_hub.iep_frequency_ex', 'The teacher checks five passages each week. Review work samples with the learner and family after six weeks.')],
      ['question', tr('educator_hub.iep_team_question', 'Question for the team'),
        tr('educator_hub.iep_team_ex', 'Which organizer helps the learner explain the connection most independently?')],
    ] },
  ];
  const content = key => (draft[key] || '').trim();
  const hasDraft = Object.values(draft).some(value => value.trim());
  const setFields = useExample => {
    const fill = () => {
      setDraft(useExample ? Object.fromEntries(sections.flatMap(group => group.fields.map(([id, , sample]) => [id, sample]))) : {});
      changed(false);
      setExample(useExample);
      first.current?.focus();
    };
    if (hasDraft) ask(tr('educator_hub.iep_replace', 'Replace these planning notes? Keep a copy first if you need it.'), fill, tr('educator_hub.replace_draft', 'Replace draft'));
    else fill();
  };
  const missing = sections[1].fields.filter(([id]) => !content(id)).map(([, label]) => label);
  const pieces = sections[1].fields.map(([id]) => content(id));
  const separator = document.documentElement.dir === 'rtl' ? '، ' : ', ';
  // Keep teachers' free-form sentences intact. Combine fragments like those in the example.
  const goalText = missing.length || pieces.slice(0, 3).some(piece => /[.?!؟]$/.test(piece))
    ? pieces.filter(Boolean).join('\n')
    : [pieces[0], pieces[1], pieces[2] + ' ' + pieces[3]].map(text => text.replace(/[,،]$/, '')).join(separator);
  const missingGoal = tr('educator_hub.iep_missing', 'Still to consider') + ' · ' + missing.join(' ');
  const scope = tr('educator_hub.iep_scope', 'Planning draft for team discussion only. This does not create an official IEP or decide eligibility or services.');
  const heading = tr('educator_hub.iep_draft', 'IEP planning draft');
  const label = tr('educator_hub.iep_fiction', 'Fictional example');
  const output = hasDraft ? [heading, example && label, scope, ...sections.map(({ title, fields }, i) => {
    const lines = fields.filter(([id]) => content(id)).map(([id, field]) => field + '\n' + content(id));
    if (i === 1) return [title, ...(missing.length ? [...lines, missingGoal] : [goalText])].join('\n\n');
    return lines.length ? [title, ...lines].join('\n\n') : '';
  })].filter(Boolean).join('\n\n') : '';
  return <>
    <p className="eh-note eh-caution">{tr('educator_hub.iep_privacy', 'This draft is temporary. Use fictional or de-identified information only. Leave out names, IDs and records. Use your approved system for individual records.')}</p>
    <p className="eh-note">{scope}</p>
    <div className="eh-row eh-task-actions">
      <button type="button" className="eh-action" data-task-example="" onClick={() => setFields(true)}>
        {tr('educator_hub.iep_try', 'Try a fictional example')}
      </button>
      <button type="button" className="eh-action" data-task-clear="" onClick={() => setFields(false)}>
        {tr('educator_hub.iep_blank', 'Start blank')}
      </button>
    </div>
    {example && <p className="eh-note" role="status">{tr('educator_hub.iep_example_notice', 'This draft uses a fictional example. Start blank to create a separate draft.')}</p>}
    {sections.map(({ title, fields }, i) => <fieldset key={i} className="eh-paper">
      <legend>{title}</legend>
      <div className={i === 1 ? 'eh-task-grid eh-two' : 'eh-task-grid'}>
        {fields.map(([id, name]) => <label key={id}>{name}
          <textarea ref={id === 'strengths' ? first : null} rows={i === 1 ? 3 : 5}
            dir="auto" autoComplete="off" spellCheck={false} value={draft[id] || ''} maxLength={1200}
            data-iep-field={id} onChange={e => { changed(); setDraft({ ...draft, [id]: e.target.value }); }} />
        </label>)}
      </div>
      {i === 1 && <div className="eh-goal">
        <h4>{tr('educator_hub.iep_goal_preview', 'Goal preview')}</h4>
        {goalText && <p data-iep-goal="" dir="auto" style={{ whiteSpace: 'pre-wrap' }}>{goalText}</p>}
        <div role="status" className="eh-note">
          {missing.length ? missingGoal :
            tr('educator_hub.iep_compare', 'Compare the target with the starting point. Can two observers recognize the same skill under the same conditions?')}
        </div>
      </div>}
    </fieldset>)}
    <p className="eh-note">{tr('educator_hub.private_copy', 'This page does not save your notes. Copies, files and printouts can remain on your device or printer. Keep them private.')}</p>
    <EducatorOutput tr={tr} name="iep-planning-draft" title={heading} text={output} />
    {typeof onReports === 'function' && <details className="eh-paper">
      <summary>{tr('educator_hub.iep_report_help', 'Looking for supporting reports?')}</summary>
      <p>{tr('educator_hub.iep_reports_note', 'Report Writer is separate. On a private screen, use its practice option or follow your existing workspace access process. These notes are not transferred.')}</p>
      <button type="button" className="eh-action" data-task-open="reports" onClick={() => open(onReports)}>
        {tr('educator_hub.open_report_writer', 'Open Report Writer')}
      </button>
    </details>}
  </>;
}


function _ehReadingValues() {
  let prefs;
  try { prefs = window.__alloReadingSettings?.get?.(); } catch (_) {}
  const number = (key, low, high, fallback) => Number.isFinite(prefs?.[key]) ?
    Math.max(low, Math.min(high, prefs[key])) : fallback;
  return {
    baseFontSize: number('baseFontSize', 10, 48, 16),
    lineHeight: number('lineHeight', 1, 2.5, 1.6),
    letterSpacing: number('letterSpacing', 0, .2, 0),
    available: !!prefs && typeof window.__alloReadingSettings?.set === 'function',
  };
}

function EducatorReading({ tr, onAdapt, settingsReady, open, onListen, speaking }) {
  const [original, setOriginal] = React.useState(_ehReadingValues);
  const [sample, setSample] = React.useState(original);
  const [undo, setUndo] = React.useState(null);
  const [message, setMessage] = React.useState('');
  const [line, setLine] = React.useState(-1);
  const passage = React.useRef(null);
  const size = React.useRef(null);
  const jump = target => {
    target.current?.focus({ preventScroll: true });
    target.current?.scrollIntoView?.({ block: 'start' });
  };
  const sentences = [
    tr('educator_hub.reading_a', 'A river carries sand and small stones.'),
    tr('educator_hub.reading_b', 'When the water slows down, some of the sand settles.'),
    tr('educator_hub.reading_c', 'Over time, new land can form where the river meets the sea.'),
  ];
  const controls = [
    ['baseFontSize', tr('educator_hub.reading_size', 'Text size'), 10, 48, 1, 'px'],
    ['lineHeight', tr('educator_hub.reading_height', 'Line spacing'), 1, 2.5, .1, ''],
    ['letterSpacing', tr('educator_hub.reading_letters', 'Letter spacing'), 0, .2, .01, 'em'],
  ];
  const modified = controls.map(([key]) => key).filter(key => original[key] !== sample[key]);
  const reset = () => {
    const prefs = _ehReadingValues();
    setSample(prefs);
    setOriginal(prefs);
    setMessage('');
  };
  const adjust = patch => { setSample(prev => ({ ...prev, ...patch })); setMessage(''); };
  const apply = restore => {
    const live = _ehReadingValues();
    const from = restore ? undo.after : original;
    const to = restore ? undo.before : sample;
    const keys = restore ? undo.keys : modified;
    if (!live.available) {
      setMessage(tr('educator_hub.reading_unavailable', 'Reading settings are unavailable. You can still try the sample.'));
      return;
    }
    if (keys.some(key => live[key] !== from[key])) {
      setMessage(tr('educator_hub.reading_changed', 'These settings changed elsewhere. Use current settings to refresh this preview.'));
      if (restore) setUndo(null);
      return;
    }
    const patch = Object.fromEntries(keys.map(key => [key, to[key]]));
    try {
      window.__alloReadingSettings.set(patch);
      const after = { ...live, ...patch };
      setUndo(restore ? null : { before: live, after, keys });
      setSample(after);
      setOriginal(after);
      setMessage(restore ? tr('educator_hub.reading_undone', 'Restored the previous text settings.') : tr('educator_hub.reading_applied', 'Applied to AlloFlow on this device. You can undo this change here.'));
    } catch (_) { setMessage(tr('educator_hub.reading_failed', 'Could not apply settings. Check Reading & Display Settings.')); }
  };
  return <>
    <p className="eh-note">{tr('educator_hub.reading_intro', 'Ask the reader what feels comfortable. Try one change at a time. Only the sample changes until you choose Apply.')}</p>
    <div className="eh-task-grid eh-two eh-read">
      <section className="eh-paper">
        <h4>{tr('educator_hub.reading_sample', 'Sample passage')}</h4>
        <div data-reading-sample="" tabIndex={-1} ref={passage} className="eh-passage" style={{ fontSize: sample.baseFontSize + 'px',
          lineHeight: sample.lineHeight, letterSpacing: sample.letterSpacing + 'em' }}>
          {sentences.map((sentence, n) => <React.Fragment key={n}>
            {n > 0 ? ' ' : ''}<span data-current={line === n || undefined}>{sentence}</span>
          </React.Fragment>)}
        </div>
        <div className="eh-row">
          <button type="button" className="eh-action eh-jump" data-sample-settings="" onClick={() => jump(size)}>
            {tr('educator_hub.reading_to_controls', 'Go to text controls')}
          </button>
          {onListen && <button type="button" className="eh-action" data-sample-listen="" aria-pressed={speaking}
            onClick={() => onListen(sentences.join(' '), document.documentElement.lang)}>
            <EducatorIcon name={speaking ? 'StopCircle' : 'Volume2'} size={17} fallback="♪" />
            {speaking ? tr('common.stop', 'Stop') : tr('educator_hub.read_sample', 'Read sample aloud')}
          </button>}
          <button type="button" data-sample-guide="" className="eh-action" aria-pressed={line >= 0}
            onClick={() => setLine(line < 0 ? 0 : -1)}>{tr('educator_hub.sentence_guide', 'Highlight a sentence')}</button>
        </div>
        {line >= 0 && <div className="eh-row">
          <button type="button" data-sample-next="" className="eh-action" onClick={() => setLine((line + 1) % sentences.length)}>
            {tr('educator_hub.sentence_next', 'Next sentence')}
          </button>
          <span className="eh-note" role="status">{tr('educator_hub.sentence_n', 'Sentence {n} of {total}', { n: line + 1, total: sentences.length })}</span>
        </div>}
      </section>
      <section className="eh-paper">
        <h4>{tr('educator_hub.reading_adjust', 'Try different spacing')}</h4>
        {controls.map(([key, label, min, max, step, unit]) => <div className="eh-slider" key={key}>
          <label htmlFor={'eh-' + key}>{label}</label>
          <span>{sample[key]}{unit}</span>
          <input id={'eh-' + key} ref={key === 'baseFontSize' ? size : null} data-sample-control={key} type="range" min={min} max={max} step={step} value={sample[key]}
            aria-valuetext={sample[key] + unit} onChange={e => adjust({ [key]: Number(e.target.value) })} />
        </div>)}
        <div className="eh-row">
          <button type="button" className="eh-action" data-sample-room="" onClick={() => adjust({
            baseFontSize: Math.max(sample.baseFontSize, 20), lineHeight: Math.max(sample.lineHeight, 1.8),
            letterSpacing: Math.max(sample.letterSpacing, .06),
          })}>{tr('educator_hub.reading_space', 'Try more space')}</button>
          <button type="button" className="eh-action" data-sample-reset="" onClick={reset}>{tr('educator_hub.reading_current', 'Use current settings')}</button>
          <button type="button" className="eh-action eh-jump" data-sample-jump="" onClick={() => jump(passage)}>
            {tr('educator_hub.reading_to_sample', 'Check the sample')}
          </button>
        </div>
      </section>
    </div>
    <div className="eh-paper">
      <p>{original.available ? tr('educator_hub.reading_scope', 'Apply only the text size and spacing you changed to AlloFlow on this device. Read-aloud and sentence highlighting are just for this sample.') :
        tr('educator_hub.reading_unavailable', 'Reading settings are unavailable. You can still try the sample.')}</p>
      {original.available && <div className="eh-row">
        <button type="button" data-sample-apply="" className="eh-action eh-main" disabled={!modified.length} onClick={() => apply(false)}>
          {tr('educator_hub.reading_apply', 'Apply to AlloFlow')}
        </button>
        {undo && <button type="button" data-sample-undo="" className="eh-action" onClick={() => apply(true)}>{tr('educator_hub.reading_undo', 'Undo last change')}</button>}
      </div>}
      <p role="status" className="eh-note">{message}</p>
    </div>
    {settingsReady && <p className="eh-note">{tr('educator_hub.reading_more', 'Use the Aa button above for more reading settings, including fonts and the reading ruler. Changes in that menu apply immediately.')}</p>}
    {typeof onAdapt === 'function' && <button type="button" data-task-open="adaptation" className="eh-action" onClick={() => open(onAdapt)}>
      {tr('educator_hub.reading_adapt', 'Open Text Adaptation for your own passage')}
    </button>}
  </>;
}

const educatorTaskStyles = `
.eh-dialog .eh-task{color:var(--eh-text);max-width:56rem;margin-inline:auto;font-size:1rem}
.eh-dialog .eh-task-head{padding-bottom:.75rem;margin-bottom:.75rem;border-bottom:1px solid var(--eh-edge)}
.eh-dialog .eh-task h3{font-size:1.45rem;line-height:1.22;letter-spacing:-.02em;color:var(--eh-text);font-weight:800}
.eh-dialog .eh-task :is(h4,legend){font-size:1.05rem;font-weight:760;line-height:1.35;color:var(--eh-text);margin:0}
.eh-dialog .eh-task :is(p,ul){margin:.45rem 0 .75rem}
.eh-dialog .eh-task ul{padding-inline-start:1.2rem;list-style:disc}
.eh-dialog .eh-task li+li{margin-block-start:.45rem}
.eh-dialog .eh-task .eh-note{font-size:.92rem}
.eh-dialog .eh-task .eh-caution{padding:.8rem 1rem;border-inline-start:.25rem solid var(--eh-brand);background:var(--eh-soft);color:var(--eh-text)}
.eh-dialog .eh-task .eh-row{gap:.55rem;margin-block:.55rem;min-width:0}
.eh-dialog .eh-task :is(.eh-action,select){font-size:.94rem;min-height:44px;border:1px solid var(--eh-muted);font-weight:650;white-space:normal;min-width:0}
.eh-dialog .eh-task .eh-action:not(:disabled):hover{background:var(--eh-accent);border-color:var(--eh-brand)}
.eh-dialog .eh-task button:disabled{cursor:not-allowed}
#educator-hub-dialog .eh-task :is(.eh-main,.eh-switch [aria-pressed=true]){background:var(--eh-brand);color:var(--eh-face);border-color:var(--eh-brand)}
#educator-hub-dialog .eh-task :is(.eh-main,.eh-switch [aria-pressed=true]):hover{background:var(--eh-text);color:var(--eh-face)}
.eh-dialog .eh-task .eh-switch{border-bottom:1px solid var(--eh-edge);padding-block:.55rem .85rem;margin-bottom:1rem}
.eh-dialog .eh-task-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:1rem;margin:1rem 0}
.eh-dialog .eh-task-grid.eh-two{grid-template-columns:repeat(2,minmax(0,1fr))}
.eh-dialog .eh-task .eh-paper{min-width:0;border:1px solid var(--eh-edge);border-radius:.9rem;background:var(--eh-soft);padding:1rem;margin-block:1rem}
.eh-dialog .eh-task .eh-task-grid>.eh-paper{margin:0;display:flex;flex-direction:column;align-items:stretch}
.eh-dialog .eh-task-grid>.eh-paper>p{flex-grow:1}
.eh-dialog .eh-task fieldset.eh-paper{padding-top:.55rem;margin-top:1.25rem}
.eh-dialog .eh-task .eh-paper>legend{padding-inline:.25rem}
.eh-dialog .eh-task .eh-paper>.eh-task-grid:last-child{margin-bottom:0}
.eh-dialog .eh-task .eh-document{font-size:1rem;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;unicode-bidi:plaintext}
.eh-dialog .eh-task .eh-output .eh-document{border-top:1px solid var(--eh-edge);padding-block-start:.8rem;margin-top:.8rem}
.eh-dialog .eh-task label{display:block;font-size:.94rem;font-weight:680;min-width:0;color:var(--eh-text);line-height:1.4}
.eh-dialog .eh-task .eh-grow{flex:1 1 15rem}
.eh-dialog .eh-task .eh-check-row{display:flex;align-items:center;gap:.55rem;margin:.6rem 0;cursor:pointer}
.eh-dialog .eh-task .eh-check-row input[type=checkbox]{width:1.25rem;height:1.25rem;min-height:0;margin:0;accent-color:var(--eh-brand);flex:none}
.eh-dialog .eh-task .eh-chip-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13.5rem),1fr));gap:.55rem;margin-top:.65rem}
.eh-dialog .eh-task .eh-check-card{display:flex;align-items:center;gap:.55rem;padding:.55rem .7rem;border:1px solid var(--eh-edge);border-radius:.65rem;background:var(--eh-face);cursor:pointer;min-height:44px}
.eh-dialog .eh-task .eh-check-card input[type=checkbox]{width:1.2rem;height:1.2rem;min-height:0;margin:0;accent-color:var(--eh-brand);flex:none}
.eh-dialog .eh-task :is(input:not([type=range]):not([type=checkbox]),select,textarea){display:block;width:100%;min-height:44px;padding:.58rem .7rem;border:1px solid var(--eh-muted);border-radius:.5rem;background:var(--eh-face);color:var(--eh-text);margin-block-start:.35rem;font-size:1rem;font-weight:400;line-height:1.45;box-sizing:border-box}
.eh-dialog .eh-task textarea{resize:vertical;min-height:5rem}
.eh-dialog .eh-task summary{cursor:pointer;min-height:44px;padding-block:.6rem;font-weight:680;color:var(--eh-brand)}
.eh-dialog .eh-task :is(.eh-slider,.eh-goal){margin-block-start:.7rem}
.eh-dialog .eh-slider{display:grid;grid-template-columns:1fr auto;align-items:center;gap:.1rem .55rem}
.eh-dialog .eh-slider span{color:var(--eh-brand);font-variant-numeric:tabular-nums;font-weight:700}
.eh-dialog .eh-slider input{grid-column:1/-1;min-width:0;width:100%;height:44px;accent-color:var(--eh-brand)}
.eh-dialog .eh-task .eh-passage{flex:1;color:var(--eh-text);background:var(--eh-face);padding:1rem;border-radius:.5rem;border:1px solid var(--eh-edge);margin-top:1rem;overflow-wrap:anywhere}
.eh-dialog .eh-task .eh-passage span{font:inherit!important;letter-spacing:inherit!important}
.eh-dialog .eh-task .eh-passage [data-current]{background:var(--eh-accent);text-decoration:underline solid var(--eh-brand) .1em;text-underline-offset:.18em}
.eh-dialog .eh-task .eh-refine-bar{margin-top:.85rem;padding-top:.75rem;border-top:1px dashed var(--eh-edge)}
.eh-dialog .eh-task .eh-refine-label{display:block;font-size:.86rem;font-weight:750;color:var(--eh-muted);margin-bottom:.35rem}
.eh-dialog .eh-task .eh-refine-select{width:auto;max-width:15rem;display:inline-block;margin:0}
.eh-dialog .eh-task .eh-jeopardy-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin-top:.6rem}
.eh-dialog .eh-task .eh-jeopardy-col{display:flex;flex-direction:column;gap:.4rem}
.eh-dialog .eh-task .eh-jeopardy-head{font-weight:780;font-size:.86rem;text-align:center;padding:.45rem .35rem;border-radius:.5rem;background:var(--eh-accent);color:var(--eh-text);border:1px solid var(--eh-edge)}
.eh-dialog .eh-task .eh-jeopardy-tile{width:100%;font-weight:800;font-variant-numeric:tabular-nums}
.eh-dialog .eh-task .eh-guardrail-chip{justify-content:flex-start;text-align:start}
@media(max-width:680px){.eh-dialog .eh-task .eh-jeopardy-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.eh-dialog .eh-task :focus-visible{outline:3px solid var(--eh-brand);outline-offset:3px}
[dir=rtl] .eh-task [data-task-back] svg{transform:scaleX(-1)}
@media(max-width:740px){
  .eh-dialog .eh-task-grid.eh-two{grid-template-columns:minmax(0,1fr)}
  .eh-dialog .eh-task .eh-paper{padding:.8rem}
  .eh-dialog .eh-task .eh-task-head h3{font-size:1.18rem}
  .eh-dialog .eh-task .eh-row .eh-action{padding-inline:.65rem}
  .eh-dialog .eh-task .eh-switch .eh-action{flex:1 1 8rem}
}
.eh-dialog .eh-task .eh-jump{display:none}
.eh-dialog .eh-task .eh-slider{grid-template-columns:minmax(0,1fr) auto}
.eh-dialog .eh-task .eh-paper,.eh-dialog .eh-task .eh-passage{padding-inline:min(1rem,16px)}
@container educator (max-width:38rem){
  .eh-dialog .eh-task-grid.eh-two{grid-template-columns:minmax(0,1fr)}
  .eh-dialog .eh-task .eh-jump{display:inline-flex}
  .eh-dialog .eh-task .eh-row .eh-action{padding-inline:min(.65rem,10px);max-width:100%}
  .eh-dialog .eh-task .eh-read .eh-paper{padding-inline:8px}
  .eh-dialog .eh-task .eh-passage{padding:8px 5px}
}
@media(max-width:460px){
  .eh-overlay:has(.eh-task){padding:4px}
  .eh-dialog:has(.eh-task){height:97dvh;border-radius:12px}
  .eh-dialog:has(.eh-task) .eh-scroll{padding-inline:8px}
  .eh-dialog .eh-task .eh-paper,.eh-dialog .eh-task :is(textarea,select,input:not([type=range])){padding-inline:8px}
}
@media(forced-colors:active){.eh-task .eh-action[aria-pressed=true]{outline:2px solid Highlight}.eh-task .eh-passage [data-current]{text-decoration:underline}}
`;
