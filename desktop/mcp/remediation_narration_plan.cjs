'use strict';
const fs = require('fs');
const path = require('path');
// Localized structural announcements. Languages without localized label coverage
// remain available for natural narration; they are never spoken with English cues.
const LABELS = {
  en: null,
  es: {heading:'Encabezado de nivel {n}',codeBlock:'Bloque de código',list:'Lista de {n} elementos',numbered:'Lista numerada de {n} elementos',bullet:'Viñeta',item:'Elemento {n}',listEnd:'Fin de la lista',table:'Tabla',rows:'{n} filas',columns:'{n} columnas',row:'Fila {n}',tableEnd:'Fin de la tabla',image:'Imagen',disclosure:'Sección desplegable'},
  fr: {heading:'Titre de niveau {n}',codeBlock:'Bloc de code',list:'Liste de {n} éléments',numbered:'Liste numérotée de {n} éléments',bullet:'Puce',item:'Élément {n}',listEnd:'Fin de la liste',table:'Tableau',rows:'{n} lignes',columns:'{n} colonnes',row:'Ligne {n}',tableEnd:'Fin du tableau',image:'Image',disclosure:'Section dépliable'},
  de: {heading:'Überschrift der Ebene {n}',codeBlock:'Codeblock',list:'Liste mit {n} Einträgen',numbered:'Nummerierte Liste mit {n} Einträgen',bullet:'Aufzählungspunkt',item:'Eintrag {n}',listEnd:'Ende der Liste',table:'Tabelle',rows:'{n} Zeilen',columns:'{n} Spalten',row:'Zeile {n}',tableEnd:'Ende der Tabelle',image:'Bild',disclosure:'Aufklappbarer Abschnitt'},
  pt: {heading:'Título de nível {n}',codeBlock:'Bloco de código',list:'Lista com {n} itens',numbered:'Lista numerada com {n} itens',bullet:'Marcador',item:'Item {n}',listEnd:'Fim da lista',table:'Tabela',rows:'{n} linhas',columns:'{n} colunas',row:'Linha {n}',tableEnd:'Fim da tabela',image:'Imagem',disclosure:'Seção expansível'},
  it: {heading:'Titolo di livello {n}',codeBlock:'Blocco di codice',list:'Elenco di {n} elementi',numbered:'Elenco numerato di {n} elementi',bullet:'Punto elenco',item:'Elemento {n}',listEnd:'Fine elenco',table:'Tabella',rows:'{n} righe',columns:'{n} colonne',row:'Riga {n}',tableEnd:'Fine tabella',image:'Immagine',disclosure:'Sezione espandibile'},
  ar: {heading:'عنوان من المستوى {n}',codeBlock:'كتلة برمجية',list:'قائمة من {n} عناصر',numbered:'قائمة مرقمة من {n} عناصر',bullet:'نقطة',item:'العنصر {n}',listEnd:'نهاية القائمة',table:'جدول',rows:'{n} صفوف',columns:'{n} أعمدة',row:'الصف {n}',tableEnd:'نهاية الجدول',image:'صورة',disclosure:'قسم قابل للطي'},
  fa: {heading:'عنوان سطح {n}',codeBlock:'بلوک کد',list:'فهرست با {n} مورد',numbered:'فهرست شماره‌دار با {n} مورد',bullet:'مورد',item:'مورد {n}',listEnd:'پایان فهرست',table:'جدول',rows:'{n} ردیف',columns:'{n} ستون',row:'ردیف {n}',tableEnd:'پایان جدول',image:'تصویر',disclosure:'بخش بازشونده'},
  ru: {heading:'Заголовок уровня {n}',codeBlock:'Блок кода',list:'Список из {n} элементов',numbered:'Нумерованный список из {n} элементов',bullet:'Маркер',item:'Пункт {n}',listEnd:'Конец списка',table:'Таблица',rows:'строк: {n}',columns:'столбцов: {n}',row:'Строка {n}',tableEnd:'Конец таблицы',image:'Изображение',disclosure:'Раскрывающийся раздел'},
  uk: {heading:'Заголовок рівня {n}',codeBlock:'Блок коду',list:'Список із {n} елементів',numbered:'Нумерований список із {n} елементів',bullet:'Маркер',item:'Пункт {n}',listEnd:'Кінець списку',table:'Таблиця',rows:'рядків: {n}',columns:'стовпців: {n}',row:'Рядок {n}',tableEnd:'Кінець таблиці',image:'Зображення',disclosure:'Розгортаний розділ'},
  vi: {heading:'Tiêu đề cấp {n}',codeBlock:'Khối mã',list:'Danh sách gồm {n} mục',numbered:'Danh sách đánh số gồm {n} mục',bullet:'Đầu dòng',item:'Mục {n}',listEnd:'Hết danh sách',table:'Bảng',rows:'{n} hàng',columns:'{n} cột',row:'Hàng {n}',tableEnd:'Hết bảng',image:'Hình ảnh',disclosure:'Phần có thể mở rộng'},
  zh: {heading:'第{n}级标题',codeBlock:'代码块',list:'包含{n}项的列表',numbered:'包含{n}项的编号列表',bullet:'项目符号',item:'第{n}项',listEnd:'列表结束',table:'表格',rows:'{n}行',columns:'{n}列',row:'第{n}行',tableEnd:'表格结束',image:'图片',disclosure:'可展开部分'},
  nl: {heading:'Kop niveau {n}',codeBlock:'Codeblok',list:'Lijst met {n} items',numbered:'Genummerde lijst met {n} items',bullet:'Opsommingsteken',item:'Item {n}',listEnd:'Einde van lijst',table:'Tabel',rows:'{n} rijen',columns:'{n} kolommen',row:'Rij {n}',tableEnd:'Einde van tabel',image:'Afbeelding',disclosure:'Uitklapbare sectie'},
  pl: {heading:'Nagłówek poziomu {n}',codeBlock:'Blok kodu',list:'Lista, elementów: {n}',numbered:'Lista numerowana, elementów: {n}',bullet:'Punkt',item:'Element {n}',listEnd:'Koniec listy',table:'Tabela',rows:'wierszy: {n}',columns:'kolumn: {n}',row:'Wiersz {n}',tableEnd:'Koniec tabeli',image:'Obraz',disclosure:'Rozwijana sekcja'},
  tr: {heading:'Düzey {n} başlık',codeBlock:'Kod bloğu',list:'{n} öğeli liste',numbered:'{n} öğeli numaralı liste',bullet:'Madde işareti',item:'Öğe {n}',listEnd:'Liste sonu',table:'Tablo',rows:'{n} satır',columns:'{n} sütun',row:'Satır {n}',tableEnd:'Tablo sonu',image:'Görsel',disclosure:'Açılır bölüm'},
  sv: {heading:'Rubrik nivå {n}',codeBlock:'Kodblock',list:'Lista med {n} objekt',numbered:'Numrerad lista med {n} objekt',bullet:'Punkt',item:'Objekt {n}',listEnd:'Slut på lista',table:'Tabell',rows:'{n} rader',columns:'{n} kolumner',row:'Rad {n}',tableEnd:'Slut på tabell',image:'Bild',disclosure:'Utfällbart avsnitt'},
};
const SINGULARS={
 es:{listOne:'Lista de un elemento',numberedOne:'Lista numerada de un elemento',rowsOne:'una fila',columnsOne:'una columna',playerAccessible:'Narración accesible',playerNatural:'Narración natural',complete:'documento completo'},
 fr:{listOne:'Liste avec un élément',numberedOne:'Liste numérotée avec un élément',rowsOne:'une ligne',columnsOne:'une colonne',playerAccessible:'Narration accessible',playerNatural:'Narration naturelle',complete:'document complet'},
 de:{listOne:'Liste mit einem Eintrag',numberedOne:'Nummerierte Liste mit einem Eintrag',rowsOne:'eine Zeile',columnsOne:'eine Spalte',playerAccessible:'Barrierefreie Sprachausgabe',playerNatural:'Natürliche Sprachausgabe',complete:'vollständiges Dokument'},
 pt:{listOne:'Lista com um item',numberedOne:'Lista numerada com um item',rowsOne:'uma linha',columnsOne:'uma coluna',playerAccessible:'Narração acessível',playerNatural:'Narração natural',complete:'documento completo'},
 it:{listOne:'Elenco di un elemento',numberedOne:'Elenco numerato di un elemento',rowsOne:'una riga',columnsOne:'una colonna',playerAccessible:'Narrazione accessibile',playerNatural:'Narrazione naturale',complete:'documento completo'},
 ar:{listOne:'قائمة من عنصر واحد',numberedOne:'قائمة مرقمة من عنصر واحد',rowsOne:'صف واحد',columnsOne:'عمود واحد',playerAccessible:'سرد صوتي ميسر',playerNatural:'سرد صوتي طبيعي',complete:'المستند كامل'},
 fa:{listOne:'فهرست با یک مورد',numberedOne:'فهرست شماره‌دار با یک مورد',rowsOne:'یک ردیف',columnsOne:'یک ستون',playerAccessible:'روایت صوتی دسترس‌پذیر',playerNatural:'روایت صوتی طبیعی',complete:'سند کامل'},
 ru:{listOne:'Список из одного элемента',numberedOne:'Нумерованный список из одного элемента',rowsOne:'одна строка',columnsOne:'один столбец',playerAccessible:'Доступная озвучка',playerNatural:'Естественная озвучка',complete:'весь документ'},
 uk:{listOne:'Список з одного елемента',numberedOne:'Нумерований список з одного елемента',rowsOne:'один рядок',columnsOne:'один стовпець',playerAccessible:'Доступне озвучення',playerNatural:'Природне озвучення',complete:'увесь документ'},
 vi:{listOne:'Danh sách gồm một mục',numberedOne:'Danh sách đánh số gồm một mục',rowsOne:'một hàng',columnsOne:'một cột',playerAccessible:'Thuyết minh hỗ trợ tiếp cận',playerNatural:'Thuyết minh tự nhiên',complete:'toàn bộ tài liệu'},
 zh:{listOne:'包含1项的列表',numberedOne:'包含1项的编号列表',rowsOne:'1行',columnsOne:'1列',playerAccessible:'无障碍朗读',playerNatural:'自然朗读',complete:'完整文档'},
 nl:{listOne:'Lijst met één item',numberedOne:'Genummerde lijst met één item',rowsOne:'één rij',columnsOne:'één kolom',playerAccessible:'Toegankelijke voorlezing',playerNatural:'Natuurlijke voorlezing',complete:'volledig document'},
 pl:{listOne:'Lista z jednym elementem',numberedOne:'Lista numerowana z jednym elementem',rowsOne:'jeden wiersz',columnsOne:'jedna kolumna',playerAccessible:'Dostępna narracja',playerNatural:'Naturalna narracja',complete:'cały dokument'},
 tr:{listOne:'Bir öğeli liste',numberedOne:'Bir öğeli numaralı liste',rowsOne:'bir satır',columnsOne:'bir sütun',playerAccessible:'Erişilebilir seslendirme',playerNatural:'Doğal seslendirme',complete:'tüm belge'},
 sv:{listOne:'Lista med ett objekt',numberedOne:'Numrerad lista med ett objekt',rowsOne:'en rad',columnsOne:'en kolumn',playerAccessible:'Tillgänglig uppläsning',playerNatural:'Naturlig uppläsning',complete:'hela dokumentet'},
};
for(const [language,values] of Object.entries(SINGULARS))Object.assign(LABELS[language],values);
// Localized structural announcements for additional languages supported via cloud TTS
// (Gemini) that do not currently have local Piper voice models. Kept separate from
// LABELS so local Piper catalog tests remain strictly aligned with PIPER_VOICE_MAP.
const CLOUD_LABELS = {
  he: {heading:'כותרת רמה {n}',codeBlock:'בלוק קוד',list:'רשימה של {n} פריטים',numbered:'רשימה ממוספרת של {n} פריטים',bullet:'תבליט',item:'פריט {n}',listEnd:'סוף הרשימה',table:'טבלה',rows:'{n} שורות',columns:'{n} עמודות',row:'שורה {n}',tableEnd:'סוף הטבלה',image:'תמונה',disclosure:'סעיף ניתן להרחבה',listOne:'רשימה של פריט אחד',numberedOne:'רשימה ממוספרת של פריט אחד',rowsOne:'שורה אחת',columnsOne:'עמודה אחת',playerAccessible:'קריינות נגישה',playerNatural:'קריינות טבעית',complete:'מסמך מלא'},
  ja: {heading:'見出しレベル {n}',codeBlock:'コードブロック',list:'{n}項目のリスト',numbered:'{n}項目の番号付きリスト',bullet:'箇条書き',item:'項目 {n}',listEnd:'リスト終了',table:'表',rows:'{n}行',columns:'{n}列',row:'{n}行目',tableEnd:'表の終了',image:'画像',disclosure:'展開可能なセクション',listOne:'1項目のリスト',numberedOne:'1項目の番号付きリスト',rowsOne:'1行',columnsOne:'1列',playerAccessible:'アクセシブルな読み上げ',playerNatural:'自然な読み上げ',complete:'文書全体'},
  ko: {heading:'제목 수준 {n}',codeBlock:'코드 블록',list:'{n}개 항목 목록',numbered:'{n}개 항목 번호 목록',bullet:'글머리 기호',item:'항목 {n}',listEnd:'목록 끝',table:'표',rows:'{n}행',columns:'{n}열',row:'{n}행',tableEnd:'표 끝',image:'이미지',disclosure:'펼치기 섹션',listOne:'1개 항목 목록',numberedOne:'1개 항목 번호 목록',rowsOne:'1행',columnsOne:'1열',playerAccessible:'접근성 내레이션',playerNatural:'자연스러운 내레이션',complete:'전체 문서'},
  so: {heading:'Cinwaanka heerka {n}',codeBlock:'Qaybta koodhka',list:'Liiska {n} shay',numbered:'Liiska lambaraysan ee {n} shay',bullet:'Dhibic',item:'Shayga {n}',listEnd:'Dhammaadka liiska',table:'Shaxda',rows:'{n} saf',columns:'{n} tiir',row:'Safka {n}',tableEnd:'Dhammaadka shaxda',image:'Sawir',disclosure:'Qayb la furi karo',listOne:'Liiska hal shay',numberedOne:'Liiska lambaraysan ee hal shay',rowsOne:'hal saf',columnsOne:'hal tiir',playerAccessible:'Akhriye la heli karo',playerNatural:'Akhriye dabiici ah',complete:'dukominti dhan'},
  km: {heading:'ចំណងជើងកម្រិត {n}',codeBlock:'ប្លុកកូដ',list:'បញ្ជីមាន {n} ធាតុ',numbered:'បញ្ជីមានលេខរៀង {n} ធាតុ',bullet:'ចំណុច',item:'ធាតុទី {n}',listEnd:'ចុងបញ្ចប់នៃបញ្ជី',table:'តារាង',rows:'{n} ជួរដេក',columns:'{n} ជួរឈរ',row:'ជួរដេកទី {n}',tableEnd:'ចុងបញ្ចប់នៃតារាង',image:'រូបភាព',disclosure:'ផ្នែកដែលអាចពង្រីកបាន',listOne:'បញ្ជីមាន 1 ធាតុ',numberedOne:'បញ្ជីមានលេខរៀង 1 ធាតុ',rowsOne:'1 ជួរដេក',columnsOne:'1 ជួរឈរ',playerAccessible:'ការអានសម្រាប់ភាពងាយស្រួល',playerNatural:'ការអានធម្មជាតិ',complete:'ឯកសារទាំងមូល'},
  ur: {heading:'سرخی درجہ {n}',codeBlock:'کوڈ بلاک',list:'{n} آئٹمز کی فہرست',numbered:'{n} آئٹمز کی نمبر والی فہرست',bullet:'نقطہ',item:'آئٹم {n}',listEnd:'فہرست کا اختتام',table:'جدول',rows:'{n} قطاریں',columns:'{n} کالم',row:'قطار {n}',tableEnd:'جدول کا اختتام',image:'تصویر',disclosure:'قابلِ توسیع حصہ',listOne:'ایک آئٹم کی فہرست',numberedOne:'ایک آئٹم کی نمبر والی فہرست',rowsOne:'ایک قطار',columnsOne:'ایک کالم',playerAccessible:'قابلِ رسائی بیان',playerNatural:'قدرتی بیان',complete:'مکمل دستاویز'},
};
const ALL_LABELS = Object.assign({}, CLOUD_LABELS, LABELS);
function normalizeLanguage(value) {
  if (value === undefined || value === 'auto') return 'auto';
  if (typeof value !== 'string' || !value.trim() || value.length > 64) throw Error('Use a BCP-47 narration language such as es, fr-CA or en-US');
  try { return new Intl.Locale(value.trim().replace(/_/g, '-')).toString(); }
  catch (_) { throw Error('Use a BCP-47 narration language such as es, fr-CA or en-US'); }
}
function readAssetTextBounded(filePath, maxBytes = 4 * 1024 * 1024) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw Error('Runtime voice asset is unsafe or exceeds size limit: ' + path.basename(filePath));
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw Error('Runtime voice asset is unsafe or exceeds size limit: ' + path.basename(filePath));
    }
    return fs.readFileSync(fd, 'utf8');
  } finally {
    fs.closeSync(fd);
  }
}
function voiceCatalog(assetsRoot) {
  const source = readAssetTextBounded(path.join(assetsRoot, 'piper_tts_loader.js'));
  const map = source.match(/const PIPER_VOICE_MAP = \{([\s\S]*?)\n    \};/);
  if (!map) throw Error('Piper voice catalog is unavailable; reinstall the connector');
  const voices = Array.from(map[1].matchAll(/'([a-z]+)'\s*:\s*\{\s*name:\s*'([^']+)',\s*voiceId:\s*'([^']+)'/g), m => {
    const [locale, speaker, quality] = m[3].split('-');
    return { language:m[1], name:m[2], voiceId:m[3], provider:'piper',
      modes:Object.hasOwn(LABELS,m[1]) ? ['accessible','natural'] : ['natural'],
      modelCard:'https://huggingface.co/rhasspy/piper-voices/blob/main/'+m[1]+'/'+locale+'/'+speaker+'/'+quality+'/MODEL_CARD' };
  });
  if (!voices.length) throw Error('Piper voice catalog is empty');
  return voices;
}
function selectVoice({language,provider='auto',voice='auto',mode='accessible'}, catalog) {
  const lang=normalizeLanguage(language);if(lang==='auto')throw Error('A document language is required to choose a voice');
  const base=lang.split('-')[0];
  if(!['auto','kokoro','piper','gemini'].includes(provider))throw Error('narration_provider must be auto, kokoro, piper or gemini');
  if(!['accessible','natural'].includes(mode))throw Error('Choose accessible or natural narration');
  const hasLocalizedLabels = Object.hasOwn(LABELS,base) || (provider==='gemini' && Object.hasOwn(CLOUD_LABELS,base));
  if(mode==='accessible'&&!hasLocalizedLabels)throw Error('Accessible structural announcements are not localized for '+lang+'. Use natural narration or a supported accessible language: '+(provider==='gemini'?Object.keys(ALL_LABELS):Object.keys(LABELS)).join(', '));
  if(provider==='gemini'){
    return {provider:'gemini',language:lang,voice:voice==='auto'?'Kore':String(voice).trim()};
  }
  const engine=provider==='auto'?(base==='en'?'kokoro':'piper'):provider;
  if(engine==='kokoro') {
    if(base!=='en')throw Error('This Kokoro adapter supports English; use narration_provider: auto or piper for '+lang);
    if(voice!=='auto'&&(typeof voice!=='string'||!voice.trim()))throw Error('Kokoro voice must be auto or a valid voice id');
    return {provider:engine,language:lang,voice:voice==='auto'?'af_heart':voice.trim()};
  }
  const entry=catalog.find(v=>v.language===base);
  if(!entry)throw Error('No local Piper voice for '+lang+'. Call document_narration_voices for supported languages');
  if(voice!=='auto'&&voice!==entry.voiceId)throw Error('Piper voice must match '+lang+': '+entry.voiceId+' (or auto)');
  return {provider:engine,language:lang,voice:entry.voiceId,modelCard:entry.modelCard};
}
// Runs in Chromium. Keep dependencies explicit so tests can exercise the same planner.
function planDocument({html,mode,language='auto',labels={},repeatTableHeaders=false,announceTableHeaders=false}, helpers) {
  const A=helpers||window.AlloNarrationText||window.AlloModules.DocumentNarrationExports;
  const doc=new DOMParser().parseFromString(A.sanitize(html),'text/html');
  // Do not re-narrate a previous transcript, player controls or review notes.
  doc.querySelectorAll('[data-allo-karaoke="1"],[data-allo-voice-choice],[data-allo-audio-bar],[data-allo-voice-links],[data-allo-karaoke-css],.allo-seek-passage').forEach(el=>el.remove());
  // Clean the source too. It is retained for the synchronized HTML and EPUB.
  if(typeof A.prepareFields==='function')A.prepareFields(doc,false);
  else if(!helpers&&doc.querySelector('input,textarea,select'))throw Error('The narration form privacy filter is unavailable.');
  const requested=language!=='auto';const original=(doc.documentElement.getAttribute('lang')||'').trim();
  const lang=(requested?String(language||''):(original||'en')).trim();
  let canonical;try{canonical=new Intl.Locale(lang.replace(/_/g,'-')).toString();}catch(_){throw Error('Invalid document language; set narration_language explicitly');}
  const base=canonical.split('-')[0];
  for(const el of doc.querySelectorAll('[lang], [xml\\:lang]')) {
    if(el===doc.documentElement)continue;
    const rawAttr=(el.getAttribute('lang')||el.getAttribute('xml:lang')||'').trim();
    if(!rawAttr)continue;
    let canonChild;try{canonChild=new Intl.Locale(rawAttr.replace(/_/g,'-')).toString();}catch(_){throw Error('Invalid inline document language: '+rawAttr);}
    el.setAttribute('lang',canonChild);
  }
  doc.documentElement.setAttribute('lang',canonical);
  const warnings=original||requested?[]:['Document has no lang attribute; English was assumed. Set narration_language to override.'];
  const segments=[],used=new Set();let seq=0;
  const contentCoverage={status:'matched',method:'ordered-text-and-description-check',expectedUnits:0,matchedUnits:0,missingUnits:0,unresolvedVisuals:0,excluded:{},issues:[],issuesTruncated:0,note:'Checks eligible HTML text and authored descriptions against planned speech. It does not verify pronunciation, visual interpretation or source extraction.'};
  const normalize=text=>String(text||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\p{S}]/gu,'');
  const issue=value=>{contentCoverage.status='blocked';if(contentCoverage.issues.length<50)contentCoverage.issues.push(value);else contentCoverage.issuesTruncated++;};
  const TEACHER_ONLY_SEL='.teacher-view,[data-allo-teacher-only],[data-teacher-only],.teacher-only,.answer-key,.alloflow-teacher-copy-banner,.alloflow-cs-answer-key,.alloflow-glossary-worksheet-key,.alloflow-venn-completed-reference,.alloflow-math-solution,.alloflow-fluency-key,.alloflow-teacher-plan,.alloflow-teacher-annotations,.alloflow-teacher-annotations-by-resource,.alloflow-quiz-feedback,.alloflow-quiz-explanation-reveal,.alloflow-qa-reveal,.memory-aid-coach-hint,.alloflow-dbq-thesis-starter,.alloflow-math-reveal-all,.alloflow-glossary-reveal-all,.alloflow-gm-check-btn,.alloflow-gm-feedback,.alloflow-match-check-btn,.alloflow-match-feedback,.alloflow-teacher-notes,.alloflow-rubric-key,.alloflow-model-answer,.alloflow-sample-response,.alloflow-scoring-guide,#alloflow-interactive-object-profile,[data-teacher-note],[data-answer-key]';
  const excluded=node=>{
    if(node.matches('script,style,template,annotation,annotation-xml,[data-allo-latex-src],[data-allo-footnote-backlink],[data-allo-review-chrome],[data-allo-nocost-qa],[data-allo-advisory-banner],[data-allo-review-banner],[data-allo-framing-banner],[data-allo-hotspot-overlay],.allo-translation-draft-banner,.allo-advisory-banner,.allo-qa-banner,.allo-review-banner,.allo-draft-banner,details.allo-math-source,.allo-skip-link,a.skip-link,.alloflow-reading-tools-shell,.alloflow-hud-bar,#alloflow-term-popover,.alloflow-term-popover,.alloflow-export-prompt-overlay,.alloflow-save-bar,.alloflow-turnin-bar,.alloflow-keycap,del[data-allo-change-id],[data-allo-change-kind="structure-delete"]'))return 'nonspoken_markup';
    if(mode==='natural'&&node.matches('details.allo-chart-data > summary, details.allo-image-desc > summary'))return 'nonspoken_markup';
    if(node.matches(TEACHER_ONLY_SEL))return 'teacher_only';
    if(node.matches('button,input,select,textarea,audio,video,.allo-img-controls,[data-alloflow-picker],[data-alloflow-nomsg],#allo-reader-bar,#allo-reader-ruler,#allo-lv-bar,[data-allo-low-vision-bar],[data-allo-udl-bar],[data-allo-udl-mask],#allo-udl-mask,[data-allo-karaoke],[data-allo-lang-switcher],[data-allo-bilingual-review],[data-allo-bi-en-pane]'))return 'interface_controls';
    if(node.matches('[hidden],[aria-hidden="true"]')||node.style?.display==='none'||node.style?.visibility==='hidden')return 'hidden_content';
    return null;
  };
  const resolveLabelledBy=node=>{
    const raw=(node.getAttribute('aria-labelledby')||'').trim();
    if(!raw)return '';
    return raw.split(/\s+/).map(id=>{const ref=doc.getElementById(id);return ref?(ref.textContent||'').replace(/\s+/g,' ').trim():'';}).filter(Boolean).join(' ').trim();
  };
  const isMathParseErrorText=t=>/\b(?:Temml|KaTeX)?\s*ParseError\s*:/i.test(String(t||''));
  const inventory=(node,units,targetId,skipNotes)=>{
    if(node.nodeType===3){
      if(isMathParseErrorText(node.textContent)){contentCoverage.unresolvedVisuals++;issue({code:'math_parse_error',targetId,kind:'math'});return;}
      if(normalize(node.textContent))units.push({kind:'text',text:node.textContent});return;
    }
    if(node.nodeType!==1)return;
    if(skipNotes&&node.matches('[data-allo-translation-note],[data-allo-plain-note]'))return;
    if(node.matches('.temml-error,.katex-error,.mjx-merror,merror')){
      contentCoverage.unresolvedVisuals++;
      issue({code:'math_parse_error',targetId,kind:'math'});
      return;
    }
    const reason=excluded(node);if(reason){contentCoverage.excluded[reason]=(contentCoverage.excluded[reason]||0)+1;return;}
    const tag=node.tagName.toLowerCase();
    if(tag==='img'){
      const alt=(node.getAttribute('alt')||'').trim()||(node.getAttribute('aria-label')||'').trim()||resolveLabelledBy(node);
      const decorative=['presentation','none'].includes(node.getAttribute('role'))||(node.hasAttribute('alt')&&!alt);
      if(decorative){contentCoverage.excluded.decorative_images=(contentCoverage.excluded.decorative_images||0)+1;return;}
      const figcapText=(node.closest('figure')?.querySelector('figcaption')?.textContent||'').trim();
      if(mode==='natural'&&figcapText)return; // naturalText reads figcaption in place of img alt
      if(alt){if(!(figcapText&&normalize(alt)===normalize(figcapText)))units.push({kind:'image_description',text:alt});}
      else if(!figcapText){contentCoverage.unresolvedVisuals++;issue({code:'image_description_missing',targetId,kind:'image'});}
      return;
    }
    if(tag==='math'||tag==='svg'){
      if(tag==='svg'&&(['presentation','none'].includes(node.getAttribute('role'))||node.closest('.alloflow-inline-chart'))){
        contentCoverage.excluded.decorative_images=(contentCoverage.excluded.decorative_images||0)+1;
        return;
      }
      if(tag==='math'&&(node.querySelector('merror,.temml-error,.katex-error,.mjx-merror')||isMathParseErrorText(node.textContent)||isMathParseErrorText(node.getAttribute('aria-label'))||isMathParseErrorText(node.getAttribute('alttext')))){
        contentCoverage.unresolvedVisuals++;
        issue({code:'math_parse_error',targetId,kind:'math'});
        return;
      }
      const description=(node.getAttribute('aria-label')||'').trim()||resolveLabelledBy(node)||(node.getAttribute('alttext')||'').trim()||(tag==='svg'?Array.from(node.querySelectorAll('title,desc')).map(el=>el.textContent.trim()).filter(Boolean).join('. '):'');
      if(description)units.push({kind:tag+'_description',text:description});
      else{contentCoverage.unresolvedVisuals++;issue({code:'spoken_description_required',targetId,kind:tag});}
      return;
    }
    Array.from(node.childNodes).forEach(child=>inventory(child,units,targetId,skipNotes));
  };
  // Repair duplicate IDs once, preserving the first anchor and ensuring every
  // spoken block has a distinct, stable EPUB target.
  for(const el of doc.querySelectorAll('[id]')) {if(used.has(el.id)||!el.id)el.removeAttribute('id');else used.add(el.id);}
  const visit=node=>{
    let el=node;
    if(node.nodeType===3){if(!node.textContent.trim())return;el=doc.createElement('p');node.replaceWith(el);el.textContent=node.textContent;}
    if(el.nodeType!==1)return;
    // Give a standalone static control a block target just as for free text.
    if (el.matches('input:not([type="hidden"]):not([type="password"]):not([type="file"]):not([type="submit"]):not([type="reset"]):not([type="button"]),textarea,select,sup,sub')
        && !el.matches('[hidden],[aria-hidden="true"]') && el.style.display!=='none' && el.style.visibility!=='hidden') {
      const block=doc.createElement('p'); el.replaceWith(block); block.appendChild(el); el=block;
    }
    const reason=excluded(el);if(reason){contentCoverage.excluded[reason]=(contentCoverage.excluded[reason]||0)+1;return;}
    if(/^(MAIN|ARTICLE|SECTION|DIV|HEADER|FOOTER|ASIDE|NAV)$/.test(el.tagName)) {Array.from(el.childNodes).forEach(visit);return;}
    const langCarrier=el.closest('[lang]');
    const blockLanguage=(langCarrier?.getAttribute?.('lang')||canonical);
    const blockBase=new Intl.Locale(blockLanguage).language;
    const repeatHeaders=Boolean(repeatTableHeaders||announceTableHeaders);
    const options={languageRuns:true,language:blockLanguage,labelsByLanguage:labels,repeatTableHeaders:repeatHeaders};
    const blockLabels=labels&&Object.prototype.hasOwnProperty.call(labels,blockBase)?labels[blockBase]:undefined;
    let runs=mode==='accessible'?A.accessibleText(el.outerHTML,blockLabels,options):A.naturalText(el.outerHTML,options);
    if(!runs.length&&mode==='accessible')runs=A.naturalText(el.outerHTML,options);
    if(!el.id){let id;do{id='narration-'+(++seq);}while(used.has(id));el.id=id;used.add(id);}
    // Check field states and spoken mathematical notation as well as prose.
    // The visual target used for synchronized reading stays intact.
    let expected=el;
    if(el.querySelector('input,textarea,select,sup,sub')) {
      expected=el.cloneNode(true);
      if(typeof A.projectSpeech!=='function') {
        issue({code:'spoken_notation_needs_review',targetId:el.id});
      } else if (A.projectSpeech(expected,blockLanguage)>0) {
        contentCoverage.notationWarnings=(contentCoverage.notationWarnings||0)+1;
        const msg='Spoken notation or form cues are not localized for '+blockLanguage+'; fallback cues were used and should be reviewed.';
        if(!warnings.includes(msg))warnings.push(msg);
      }
    }
    const units=[];
    if(mode==='natural'){
      const hoistedNotes=Array.from(expected.matches('[data-allo-translation-note],[data-allo-plain-note]')?[expected]:expected.querySelectorAll('[data-allo-translation-note],[data-allo-plain-note]'));
      for(const nEl of hoistedNotes){
        if(!nEl.closest('[hidden],[aria-hidden="true"]'))inventory(nEl,units,el.id,false);
      }
      if(!expected.matches('[data-allo-translation-note],[data-allo-plain-note]'))inventory(expected,units,el.id,true);
    }else{
      inventory(expected,units,el.id,false);
    }
    const spoken=normalize(runs.map(run=>run.text).join(' '));let cursor=0;
    for(let index=0;index<units.length;index++){
      const unit=units[index],text=normalize(unit.text);contentCoverage.expectedUnits++;const found=spoken.indexOf(text,cursor);
      if(found>=0){contentCoverage.matchedUnits++;cursor=found+text.length;}
      else{contentCoverage.missingUnits++;issue({code:'text_omission',targetId:el.id,unit:index+1,kind:unit.kind,characters:text.length});}
    }
    for(const run of runs){let text=run.text.trim();
      while(text){let end=text.length;if(end>600){let cut=-1;for(const sep of ['. ','? ','! ','。','！','？','؟']){const idx=text.lastIndexOf(sep,600);if(idx>=200&&idx+sep.length>cut)cut=idx+sep.length;}if(cut>=200)end=cut;else{const sp=text.lastIndexOf(' ',600);if(sp>=1)end=sp+1;else{end=600;const c=text.charCodeAt(end-1);if(c>=0xD800&&c<=0xDBFF)end--;}}}segments.push({id:el.id,segmentId:'segment-'+(segments.length+1),language:run.language,text:text.slice(0,end).trim()});text=text.slice(end).trim();}
    }
  };
  Array.from(doc.body.childNodes).forEach(visit);
  if(!segments.length&&contentCoverage.status!=='blocked')throw Error('No readable text to narrate');
  return {contentCoverage,segments,languages:[...new Set(segments.map(segment=>segment.language))],lang:canonical,warnings,title:doc.title||'Document',html:'<!doctype html>\n'+doc.documentElement.outerHTML,bodyHtml:Array.from(doc.body.childNodes).map(n=>new XMLSerializer().serializeToString(n)).join('')};
}
function routePlan(plan, options, catalog, kokoroVoices) {
  const routes=plan.segments.map(segment=>selectVoice({language:segment.language||plan.lang,mode:options.mode||'accessible',provider:options.provider||'auto',voice:options.voice||'auto'},catalog));
  for(const route of routes)if(route.provider==='kokoro'&&!kokoroVoices.includes(route.voice))throw Error('Unknown Kokoro voice: '+route.voice);
  const groups=new Map();routes.forEach((route,index)=>{const key=JSON.stringify(route);const item=groups.get(key)||{...route,sections:0,characters:0};item.sections++;item.characters+=plan.segments[index].text.length;groups.set(key,item);});
  const characters=plan.segments.reduce((sum,segment)=>sum+segment.text.length,0);
  return {routes,voices:[...groups.values()],characters,estimatedSpokenMinutes:{min:Math.max(0.1,Math.round(characters/1200*10)/10),max:Math.max(0.1,Math.round(characters/500*10)/10),basis:'Rough character-count estimate; language, pronunciation and pauses vary. This is audio duration, not processing time.'}};
}
function kokoroVoiceIds(assetsRoot) {
  const source=readAssetTextBounded(path.join(assetsRoot,'kokoro_tts_loader.js'));
  return [...source.matchAll(/\{ id: '([^']+)'[^\n]*lang: 'en'/g)].map(m=>m[1]);
}
// Runs in the existing remediation browser. This is a conservative lexical
// retention check, not a semantic equivalence or accessibility certificate.
function assessSourceCoverage({sourceText,outputHtml,pages,method,pageErrors,lowConfidencePages,pageRange,figureText,furniture,corrections,numericReviewRequired=false,numericLosses=null,relationshipReviewRequired=false}) {
  // (2026-11-07) Arabic vowel and tanween marks are optional and their order around a letter varies: the Portland letter
  // prints "مذهلاً", the HTML has "مذهلًا" (same on the page), but as word breaks the marks split them differently and the
  // word was listed as missing. Compare without them. Also normalize legacy Arabic Presentation Forms-A/B via NFKC
  // (after stripping presentation-form diacritics U+FE70-U+FE7F that NFKC would otherwise expand with a leading space).
  {const _apm=/[\uFE70-\uFE72\uFE74\uFE76-\uFE7F]/g,_apf=/[\uFB50-\uFDFF\uFE70-\uFEFC]+/g,_am=/[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;const _normAr=s=>String(s||'').replace(_apm,'').replace(_apf,m=>m.normalize('NFKC')).replace(_am,'');sourceText=_normAr(sourceText);outputHtml=_normAr(outputHtml);if(Array.isArray(pages))pages=pages.map(p=>p&&typeof p.text==='string'?{...p,text:_normAr(p.text)}:p);}
  // (2026-11-07) Words printed inside described charts and maps (figureText: the pipeline's figure crop rectangles on
  // the source pages). The figure and its description stand for them: NCES, 244 of 264 "missing" words were map labels,
  // scales and legends. One source copy of each goes; one the text layer glued to its neighbours ("80,00070,000")
  // goes as that glued run. Counted in figureWordsCredited, so the report can say so.
  let figureWordsCredited=0;
  if(Array.isArray(figureText)&&figureText.length){sourceText=String(sourceText||'');
    const fEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const fDrop=t=>{if(!t)return false;const re=new RegExp('(^|\\s)'+fEsc(t)+'(?=\\s|$)','u');if(!re.test(sourceText))return false;sourceText=sourceText.replace(re,(m,s)=>s+' ');return true;};
    for(const f of figureText.slice(0,200)){const it=(f&&Array.isArray(f.items)?f.items:[]).map(x=>String(x).normalize('NFKC').trim()).filter(x=>x&&x.split(/\s+/).length<=4).slice(0,5000); // labels only: a line of prose a loose crop reaches is never credited
      for(let i=0;i<it.length;){
        // the glued run first: dropping a lone copy elsewhere would leave the glued word behind
        let k=Math.min(6,it.length-i);for(;k>=2;k--)if(fDrop(it.slice(i,i+k).join('')))break;
        if(k>=2){figureWordsCredited+=k;i+=k;continue;}
        for(const w of it[i].split(/\s+/))if(fDrop(w))figureWordsCredited++;
        i++;}}}
  // (2026-11-08) Printed page numbers, running headers and footers the pipeline took out of the text on purpose
  // (furniture: the removed paragraphs' texts, one entry per paragraph). NCES: "Report on the Condition of Education 2023 | 28"
  // on every page left the HTML and about 230 of 291 words were "missing". One source copy of each goes, as a whole run of
  // words; a footer the source prints differently simply stays missing. Counted in furnitureWordsCredited.
  let furnitureWordsCredited=0;
  if(Array.isArray(furniture)&&furniture.length){sourceText=String(sourceText||'');
    const uEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    for(const raw of furniture.slice(0,2000)){const w=String(raw||'').normalize('NFKC').split(/\s+/).filter(Boolean);if(!w.length||w.length>30)continue;
      const re=new RegExp('(^|\\s)'+w.map(uEsc).join('\\s+')+'(?=\\s|$)','u');
      if(re.test(sourceText)){sourceText=sourceText.replace(re,(m,s)=>s+' ');furnitureWordsCredited+=w.length;}}}
  // (2026-11-29) Spelling corrections the pipeline's proofreading step applied to the HTML (corrections: {wrong, right,
  // applied}). The source still carries the misread form, so a correct fix counted as missing words and held the
  // document (a Hebrew scan: 10 garbled words corrected, 10 "missing"). Only a same-length run of words each within
  // a quarter of its length of the source spelling is credited, and only as many times as it was applied, so a
  // rewording is never credited. Counted in correctionWordsCredited.
  let correctionWordsCredited=0;
  if(Array.isArray(corrections)&&corrections.length){sourceText=String(sourceText||'');
    const cEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const cDist=(a,b)=>{if(Math.abs(a.length-b.length)>3)return 99;let p=Array.from({length:b.length+1},(_,j)=>j);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q;}return p[b.length];};
    for(const c of corrections.slice(0,500)){
      const ww=String(c&&c.wrong||'').normalize('NFKC').split(/\s+/).filter(Boolean),rw=String(c&&c.right||'').normalize('NFKC').split(/\s+/).filter(Boolean);
      let left=Math.max(0,Math.min(50,Math.floor(Number(c&&c.applied)||0)));
      if(!ww.length||ww.length!==rw.length||ww.length>6||!left)continue;
      if(!ww.every((x,i)=>cDist(x,rw[i])<=Math.max(1,Math.floor(Math.max(x.length,rw[i].length)/4))))continue;
      const changed=ww.filter((x,i)=>x!==rw[i]).length;if(!changed)continue;
      const re=new RegExp('(^|[^\\p{L}\\p{N}])'+ww.map(cEsc).join('\\s+')+'(?![\\p{L}\\p{N}])','gu');
      sourceText=sourceText.replace(re,(m,s)=>{if(left<=0)return m;left--;correctionWordsCredited+=changed;return s+rw.join(' ');});}}
  // An OCR transcript is markdown: table cell pipes and divider rows are layout, not printed text, and
  // never reach the HTML (284 of 292 "missing" tokens on the 1954 scan, 2026-10-20). Born-digital text is untouched.
  if(/ocr|tesseract/i.test(String(method||'')))sourceText=String(sourceText||'').replace(/^[ \t]*\|?[ \t]*:?-{3,}:?(?:[ \t]*\|[ \t]*:?-{3,}:?)*[ \t]*\|?[ \t]*$/gm,' ').replace(/\|/g,' ');
  // The OCR prompt also asks for "[Image: description]" and "[text](url)": neither is printed text
  // (2026-10-25: 31 of 31 "missing" tokens were an image description). Mirrors _alloStripOcrMarkup.
  if(/ocr|tesseract|vision/i.test(String(method||'')))sourceText=String(sourceText||'')
    .replace(/\[Image:[^\]\n]*\]/gi, ' ')
    .replace(/\[([^\]\n]*)\]\((?:[^()\s]|\([^()\s]*\))*\)/g, '$1');
  // An extraction can hand each page over as ONE line (USCIS civics, 2026-10-26: a 45-word footnote and
  // "-1- www.uscis.gov" on 11 pages, ~400 "missing" words), which the line rule below never sees. Words
  // that 3+ pages (and 60% of them) end or start with, a page number aside, are one passage: keep one
  // copy. Runs before the word mending below, which would change the text it searches for.
  const pageNumDropped=new Set(); // pages whose own number the word rule already dropped
  // (2026-11-03, budget slides: 20 "missing" words, all harmless; the tagged PDF stayed held.) Coverage counts
  // occurrences, so which copy of a word goes does not matter. Three narrow rules: (1) here, (2)-(3) after the
  // page-number rule below.
  const _esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const _dropRun=toks=>{const re=new RegExp('(^|\\s)'+toks.map(_esc).join('\\s+')+'(?=\\s|$)','u');if(!re.test(sourceText))return false;sourceText=sourceText.replace(re,(m,s)=>s+' ');return true;};
  // (1) An axis scale: 6+ consecutive numbers on a page in even steps (14.5 14 13.5 ... 0) whose two end values the
  // output states ("from 0 to 14.5 in steps of 0.5") is the chart's scale, which the output described. First: the
  // page-number rule's removal of the first "10" anywhere would break the run.
  {sourceText=String(sourceText||'').normalize('NFKC');
    const outNums=new Set((String(outputHtml||'').replace(/<[^>]*>/g,' ').match(/-?\d[\d,]*(?:\.\d+)?/g)||[]).map(x=>Number(x.replace(/,/g,''))));
    const val=t=>{const v=String(t).replace(/^\$/,'').replace(/[,%]/g,'');return /^-?\d+(?:\.\d+)?$/.test(v)?Number(v):null;};
    const texts=Array.isArray(pages)&&pages.length?pages.map(p=>String(p&&p.text||'')):[sourceText];
    texts.forEach(t=>{const w=t.normalize('NFKC').split(/\s+/).filter(Boolean);for(let i=0;i<w.length;){let j=i+1;const a=val(w[i]);if(a===null){i++;continue;}
      const st=j<w.length&&val(w[j])!==null?val(w[j])-a:0;
      while(st&&j<w.length&&val(w[j])!==null&&Math.abs(val(w[j])-val(w[j-1])-st)<1e-9)j++;
      if(st&&j-i>=6&&outNums.has(a)&&outNums.has(val(w[j-1])))_dropRun(w.slice(i,j));
      i=Math.max(i+1,j-1);}});}
  if(Array.isArray(pages)&&pages.length>1){
    sourceText=String(sourceText||'').normalize('NFKC');
    // A dash glued to a page number is its own word: "Page 2\u2014Dear Colleague" (OSEP letter, 2026-10-26).
    const unglue=t=>{let m=/^(\d{1,4})([\u2013\u2014-])(\p{L}.*)$/u.exec(t);if(m)return [m[1],m[2],m[3]];m=/^(.*\p{L})([\u2013\u2014])(\d{1,4})$/u.exec(t);return m?[m[1],m[2],m[3]]:[t];};
    const pw=pages.map(p=>String(p&&p.text||'').normalize('NFKC').split(/\s+/).filter(Boolean).flatMap(unglue));
    // (2026-11-07) A page number in Arabic-Indic or Devanagari digits is a page number too (Persian UDHR: \u0662..\u0661\u0661 were 10
    // "missing" words after the pipeline removed them as page furniture). Compared in ASCII; removed as printed.
    const asc=t=>String(t||'').replace(/[\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u17e0-\u17e9]/g,d=>{const c=d.charCodeAt(0);return String(c-(c>=0x17E0?0x17E0:c>=0x966?0x966:c>=0x6F0?0x6F0:0x660));});
    const pageNo=t=>/^[-\u2013\u2014(]?\d{1,4}[-\u2013\u2014)]?$/.test(asc(t));
    const isDash=t=>/^[-\u2013\u2014]$/.test(t||'');
    const minPages=Math.max(3,Math.ceil(pw.length*0.6));
    // A 2-page document: a run BOTH pages share counts when it has 4+ words, as in the line rule below. Its pages
    // can each be ONE line (4-H activity, 2026-11-02: a 58-word footer on both pages, 61 "missing" words).
    const minRun=pw.length===2?2:minPages;
    for(const fromEnd of [true,false]){
      let active=pw.map((_,i)=>i).filter(i=>pw[i].length);
      const seq=[];let glued=false;
      // 400 words (was 80): print-title rows repeated under a table's header on every page run longer
      // (expenditures: header + 3 rows, ~70 words; the Acton row past word 80 was "missing" x5, 2026-10-27).
      // The run only grows while 60% of the pages (3+) share the SAME words, so a longer limit cannot merge text.
      for(let k=0;k<400&&active.length>=minRun;k++){
        const at=i=>{const w=pw[i],j=fromEnd?w.length-1-k:k;return j>=0&&j<w.length?w[j]:null;};
        const toks=active.map(at);
        const freq=new Map();
        for(const t of toks)if(t!==null)freq.set(t.toLowerCase(),(freq.get(t.toLowerCase())||0)+1);
        let best=null,bn=0;
        for(const [t,n] of freq)if(n>bn){best=t;bn=n;}
        // A page number changes page to page; the same number on every page ("65") is text.
        // Also tolerate unnumbered pages (e.g. a cover page) when >= minRun pages carry distinct page numbers.
        const numActive=active.filter(i=>{const t=at(i);return t!==null&&pageNo(t);});
        if(numActive.length>=minRun&&bn<minRun&&new Set(numActive.map(i=>asc(at(i)))).size>=2){active=numActive;seq.push(null);continue;}
        if(bn<minRun){
          // A running header glued to each page's first word ("...delayed-release oral11 years", "oralOn 1 October":
          // FDA letter, 2026-11-02): the shared start of the words, cut where a small letter meets a capital or
          // digit, ends the header. The run stops there.
          // Only words the output does not print whole are glued, and the cut-off end must be an output word
          // ("body1a" on every page, printed as is, is content).
          if(fromEnd||seq.filter(Boolean).length<2)break;
          const outW=new Set(String(outputHtml||'').replace(/<[^>]*>/g,' ').normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u));
          const cut=new Map();
          for(const t of toks){if(t===null)continue;const w=t.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');if(!w)continue;if(outW.has(w)){cut.set(w,(cut.get(w)||0)+1);continue;}const p=new Set();for(let m=2;m<t.length;m++)if(/\p{Ll}/u.test(t[m-1])&&/[\p{Lu}\p{N}]/u.test(t[m]))p.add(t.slice(0,m).toLowerCase());for(const x of p)if(outW.has(x))cut.set(x,(cut.get(x)||0)+1);}
          let head=null,hn=0;for(const [x,n] of cut)if(n>hn||(n===hn&&head&&x.length>head.length)){head=x;hn=n;}
          if(hn<minRun)break;
          seq.push(head);glued=true;break;
        }
        active=active.filter(i=>{const t=at(i);return t!==null&&t.toLowerCase()===best;});
        seq.push(best);
      }
      const isSep=t=>/^[|\-\u2013\u2014\u00b7/]$/.test(t||'');
      // Keep a trailing varying page number when it sits directly after "page" or a page-number separator ("Title | 2").
      while(seq.length&&seq[seq.length-1]===null&&!(seq.length>=2&&(/^(?:page)$/i.test(seq[seq.length-2]||'')||isSep(seq[seq.length-2]))))seq.pop();
      if(seq.filter(Boolean).length<(pw.length===2?4:2))continue;
      const ordered=fromEnd?seq.slice().reverse():seq;
      // A page number matches only a number shape, so it can never swallow a word; a lone dash may touch its neighbours.
      const re=new RegExp(ordered.map((t,i)=>(i?(isDash(t)||isDash(ordered[i-1])?'\\s*':'\\s+'):'')+(t===null?'([-\\u2013\\u2014(]?\\d{1,4}[-\\u2013\\u2014)]?)':t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))).join(''),'giu');
      // Twice on one page ("Vote: Yea- Nay-" under every agenda item) is content, as in the line rule.
      if(pages.some(p=>(String(p&&p.text||'').normalize('NFKC').match(re)||[]).length>1))continue;
      // A short header/footer with a page number ("Page 2 — Dear Colleague") is furniture: every copy goes,
      // since a remediated document rightly drops it. A longer running title + page number ("Title | 2" on pages 2-6)
      // is also furniture when its core title already appears elsewhere in the source (e.g. cover page), leaving that
      // non-furniture copy in sourceText so any real omission is still caught.
      const core=ordered.slice();
      while(core.length&&(core[0]===null||isSep(core[0])))core.shift();
      while(core.length&&(core[core.length-1]===null||isSep(core[core.length-1])))core.pop();
      const withoutRe=ordered.includes(null)&&core.length>=2&&!core.includes(null)?sourceText.replace(re,' '):null;
      const coreRe=withoutRe!==null?new RegExp(core.map((t,i)=>(i?(isDash(t)||isDash(core[i-1])?'\\s*':'\\s+'):'')+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join(''),'iu'):null;
      const furniture=ordered.includes(null)&&((ordered.length<=6&&ordered.includes('page'))||(coreRe!==null&&coreRe.test(withoutRe)));
      let first=!furniture;
      // The kept copy, as printed, minus its page number(s) (the captured groups, left to right) and adjacent separator.
      const holes=ordered.filter(t=>t===null).length;
      // A glued header ends mid-word: a space parts it from the page's own first word.
      sourceText=sourceText.replace(re,(m,...g)=>{if(!first)return ' ';first=false;let at=0,kept='';for(const n of g.slice(0,holes)){const k=m.indexOf(n,at);if(k<0)continue;kept+=m.slice(at,k);at=k+n.length;}let out=(kept+m.slice(at)).replace(/\s+/g,' ').trim();if(holes)out=out.replace(/^[|\-\u2013\u2014\u00b7/]\s*|\s*[|\-\u2013\u2014\u00b7/]$/g,'').trim();return out+(glued?' ':'');});
    }
    // A BARE page number as a page's last (or first) word on 60% of the pages (3+) is furniture: one copy per
    // page goes (expenditures: "1".."5" were the last "missing" words, 2026-10-27). Coverage counts words, so
    // which copy of "1" goes does not matter; it runs AFTER the repeated-passage rule above, whose patterns an
    // earlier removal would break. The line rule below skips pages handled here.
    // A page's number glued to its first word, a capitalised heading ("2GROSS INCOME", "3GENERAL": 1913 scan,
    // 2026-11-02), counts too: only the number goes.
    // (2026-11-07) The printed number may run behind the physical page by one offset (front matter: NIST CSF prints
    // "1" on a later page); the best-supported offset is used, 0 on a tie.
    let pageShift=0;
    for(const fromEnd of [true,false]){
      const off=new Map();
      pw.forEach((w,i)=>{const m=/^[-–—(]?(\d{1,4})[-–—)]?$/.exec(asc((fromEnd?w[w.length-1]:w[0])||''));if(m){const c=Number(m[1])-(Number(pages[i]&&pages[i].pageNum)||i+1);off.set(c,(off.get(c)||0)+1);}});
      let shift=0,sn=off.get(0)||0;for(const [c,n] of off)if(n>sn){shift=c;sn=n;}
      const hits=pw.map((w,i)=>{const t=fromEnd?w[w.length-1]:w[0];const num=(Number(pages[i]&&pages[i].pageNum)||i+1)+shift;if(t===undefined)return null;if(new RegExp('^[-\\u2013\\u2014(]?'+num+'[-\\u2013\\u2014)]?$').test(asc(t)))return [t,''];return !fromEnd&&new RegExp('^'+num+'\\p{Lu}{2}','u').test(t)?[t,t.slice(String(num).length)]:null;});
      if(hits.filter(Boolean).length<minPages)continue;
      pageShift=shift;
      hits.forEach((h,i)=>{if(!h||pageNumDropped.has(i))return;const re=new RegExp('(^|\\s)'+h[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=\\s|$)');if(re.test(sourceText)){sourceText=sourceText.replace(re,(m,s)=>s+h[1]);pageNumDropped.add(i);}});
    }
    // (2) A slide number the text layer reads mid-page ("the total valuation 11 percentage"): when the pages are
    // numbered (most carry their number first or last, rule above), a page whose number was not found there loses
    // one standalone copy of it.
    if(pageNumDropped.size>=minPages)pw.forEach((w,i)=>{if(pageNumDropped.has(i))return;const num=String((Number(pages[i]&&pages[i].pageNum)||i+1)+pageShift);if(Number(num)<1)return;if(w.includes(num)&&_dropRun([num]))pageNumDropped.add(i);});
    // (3) A slide title printed again on the next page ("Budget Development Process" on pages 3 and 4): the 2-12
    // words that BEGIN two consecutive pages, capitalised and followed by different text, are one title.
    for(let i=1;i<pw.length;i++){const a=pw[i-1],b=pw[i];let n=0;while(n<12&&n<a.length&&n<b.length&&a[n].toLowerCase()===b[n].toLowerCase())n++;
      if(n>=2&&n<12&&/^\p{Lu}/u.test(b[0])&&n<b.length&&n<a.length)_dropRun(b.slice(0,n));}
  }
  // A running header or footer printed on every page is one passage, written once in reading order
  // (2026-10-25: a 58-word footer on both pages of a 2-page activity held the PDF at recall 0.81).
  // Later printed copies of a 4+ word line found on two or more pages are dropped; a line repeated
  // within one page still counts every time.
  // A PDF text layer can split a ligature glyph into its own run ("sta ff", "o ff ice": 2026-10-25
  // newsletter, the "missing" tokens). Rejoin a split only when the joined word is in the output, so a
  // real "ff"/"fi" token is never merged away.
  {
    const wordsOf=s=>s.normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    // Inline tags do not split a word for the token count ("40<sup>th</sup>" reads "40th"), so the output's
    // words include that reading too (OSEP letter, 2026-10-26).
    const outWords=new Set(wordsOf(String(outputHtml||'').replace(/<[^>]*>/g,' ')).concat(wordsOf(String(outputHtml||'').replace(/<\/?(?:sup|sub|span|em|strong|b|i|u|small|mark|abbr)\b[^>]*>/gi,'').replace(/<[^>]*>/g,' '))));
    // Text drawn in stacked layers (a caption's outline and fill) reads each line 2-4 times over ("their own robotic
    // animals.their own robotic animals.their own robotic animals.": FPPS 2024-25 report, 2026-12-16). Such a line of
    // 3+ words keeps one copy, unless the output prints the phrase twice in a row.
    {const outFlat=' '+wordsOf(String(outputHtml||'').replace(/<[^>]*>/g,' ')).join(' ')+' ';
      sourceText=String(sourceText||'').replace(/^.+$/gm,(line)=>{const t=line.trim();
        for(let k=4;k>=2;k--)for(const sep of [' ','']){const n=t.length-sep.length*(k-1);if(n<=0||n%k)continue;const unit=t.slice(0,n/k);
          if(wordsOf(unit).length<3||Array(k).fill(unit).join(sep)!==t)continue;
          if(outFlat.includes(' '+wordsOf(unit+' '+unit).join(' ')+' '))return line;return unit;}
        return line;});}
    // NFKC first: the text layer often carries the ligature glyph itself ("sta ﬀ"), which only becomes
    // "ff" after normalization (newsletter run 3 still showed every split as missing).
    sourceText=String(sourceText||'').normalize('NFKC').replace(/(\p{L}+)[ \t]+(ffi|ffl|ff|fi|fl)(?:[ \t]+(\p{L}+))?/gu,(m,a,lig,b)=>{
      if(b&&outWords.has((a+lig+b).toLowerCase()))return a+lig+b;
      if(outWords.has((a+lig).toLowerCase()))return a+lig+(b?' '+b:'');
      return m;
    });
    // A font whose en dash maps to "fi" ("2025fi2026": FPPS annual report, 2026-12-15): a dash only where the output prints that range.
    {const ranges=new Set((String(outputHtml||'').replace(/<[^>]*>/g,' ').match(/\d{2,4}\s*[-‐-—]\s*\d{2,4}/g)||[]).map(r=>r.replace(/\s*[-‐-—]\s*/,'-')));
      sourceText=sourceText.replace(/(?<![\p{L}\p{N}])(\d{2,4})fi(\d{2,4})(?![\p{L}\p{N}])/gu,(m,a,b)=>ranges.has(a+'-'+b)?a+'–'+b:m);}
    // A ligature glyph with no Unicode reads as NUL, U+FFFD or a private-use code ("su\0ered"), and Word's Calibri
    // export reads some as Latin capitals ("staƯ" = staff). Read it as the one ligature that makes a word the output
    // has; none or several, and it stays (2026-12-15: held a budget amendment and a motion).
    const ligOf={'Ư':'ff','Ɵ':'ti','Ʃ':'tt','Ō':'ft'};
    sourceText=sourceText.replace(/(\p{L}*)([\u0000�-ƯƟƩŌ])(\p{L}*)/gu,(m,a,g,b)=>{
      if(!a&&!b)return m;
      // The Latin capitals spell real words in Vietnamese ("HƯỚNG") and romanized Japanese ("Ōsaka"): only after a lowercase letter.
      if(ligOf[g]&&!/\p{Ll}$/u.test(a))return m;
      const hit=['ff','fi','fl','ffi','ffl','ft','tt','ti','st'].filter(c=>outWords.has((a+c+b).toLowerCase()));
      const pick=ligOf[g]&&hit.includes(ligOf[g])?ligOf[g]:hit.length===1?hit[0]:null;
      return pick?a+pick+b:m;
    });
    // A justified layout splits words at line ends ("plan- ning", "De- partment"); the newline is
    // often already a space by here (2026-10-25 notifications: 101 of 103 "missing" tokens). Rejoin
    // only when the joined word is in the output, so a real hyphenated pair is never merged away.
    // A hyphen at a LINE end: join only when the joined word is in the output; otherwise keep two words.
    // The tokenizer's own unconditional join glued "Nay-" onto the next line's "Motion" and turned
    // "long-term" into "longterm" (agenda + FDA runs, 2026-10-25).
    sourceText=sourceText.replace(/(\p{L}+)-[ \t]*\r?\n[ \t]*(\p{L}+)/gu,(m,a,b)=>outWords.has((a+b).toLowerCase())?a+b:a+'- '+b);
    sourceText=sourceText.replace(/(\p{L}+)-\s+(\p{Ll}+)/gu,(m,a,b)=>outWords.has((a+b).toLowerCase())?a+b:m);
    // Old typesetting stores small caps as a separate first letter ("G ROSS I NCOME", "C OLUMNS"), a
    // word may be hyphenated with no space left ("corpora-tions"), and a text layer can carry a capital
    // I for a lower-case l ("normaI"): each is mended only when the mended word is in the output, so a
    // real "A GOOD" or "long-term" stays as it is (1913 Form 1040 run, 2026-10-26).
    sourceText=sourceText.replace(/\b(\p{Lu}) (\p{Lu}{2,})\b/gu,(m,a,b)=>outWords.has((a+b).toLowerCase())?a+b:m);
    // The same split in lower case ("j ust": civics footnote, 2026-10-26), unless the letter is a word in the output.
    sourceText=sourceText.replace(/\b(\p{Ll}) (\p{Ll}{2,})\b/gu,(m,a,b)=>outWords.has(a+b)&&!outWords.has(a)?a+b:m);
    // Sub/superscripts and marks are separate text runs ("H 2 SO 4", "WebElements TM", "30 kg person 1": USGS
    // guide, 2026-10-28) where the output reads one word (H<sub>2</sub>SO<sub>4</sub>, ™, ¹). 2-4 adjacent pieces
    // join when the joined word is an output word and a later piece is a 1-3 digit number or 1-2 CAPITALS
    // (lowercase "to", "in" are words: "in to" -> "into" was a false join, notifications).
    // Not when the output ALSO prints the pieces side by side (read with inline tags joined): then the source's
    // separate words may be just that ("Waxaan u", "BIO 105" printed both ways: Somali letter, syllabus).
    {const parts=sourceText.split(/(\s+)/);
      const outSeq=' '+wordsOf(String(outputHtml||'').replace(/<\/?(?:sup|sub|span|em|strong|b|i|u|small|mark|abbr)\b[^>]*>/gi,'').replace(/<[^>]*>/g,' ')).join(' ')+' ';
      for(let i=0;i<parts.length;i+=2)for(let k=4;k>=2;k--){const at=[];for(let j=0;j<k;j++)at.push(i+2*j);if(at[k-1]>=parts.length)continue;
        // the first piece has a letter: digits split across runs ("1" "00") are chart labels, not a formula (budget)
        const pieces=at.map(x=>parts[x]);if(!pieces.every(x=>/^[\p{L}\p{N}]{1,12}$/u.test(x))||!/\p{L}/u.test(pieces[0]))continue;
        if(!outWords.has(pieces.join('').toLowerCase())||!pieces.slice(1).some(x=>/^\p{N}{1,3}$/u.test(x)||/^\p{Lu}{1,2}$/u.test(x)))continue;
        if(outSeq.includes(' '+pieces.join(' ').toLowerCase()+' '))continue;
        // Single letters inside a longer tracked run ("O R G A N I Z A T I O N S": FPPS booklet, 2026-12-15) are left for the tracked-run check.
        const one=x=>/^[\p{L}\p{N}]$/u.test(x||'');if(pieces.every(one)&&(one(parts[i-2])||one(parts[at[k-1]+2])))continue;
        parts[i]=pieces.join('');for(let j=1;j<k;j++){parts[at[j]]='';parts[at[j]-1]='';}break;}
      sourceText=parts.join('');}
    // A math font's text layer repeats each glyph ("VV mmmmmm", "ssssssssss", "mmmmssmmmmmmssss": NIST HB44
    // formulas, 2026-10-28): a 4+ letter token made only of runs of at most two letters, absent from the output, is
    // not text. (Two-letter runs like "ii" stay: roman numerals.)
    sourceText=sourceText.replace(/(?<![\p{L}\p{N}])(\p{L}{4,})(?![\p{L}\p{N}])/gu,(m)=>{
      const low=m.toLowerCase();
      if(outWords.has(low)||new Set(low).size>2)return m;
      const chars=[...m];
      for(let i=0;i<chars.length;){let j=i+1;while(j<chars.length&&chars[j]===chars[i])j++;if(j-i<2)return m;i=j;}
      return ' ';
    });
    // A URL scheme split by a vertical banner's text runs ("http" / "s" / "://doi.org/...": NIST SP 800-63,
    // 2026-10-28) rejoins: the page prints one word, https.
    sourceText=sourceText.replace(/(?<![\p{L}\p{N}])http\s+s(?=\s*:\/\/)/giu,'https');
    // A capital split from the rest of its word at a line end ("(Figure 3).4 T / hey also tend": NSF, 2026-10-28):
    // joined when the joined word is in the output and the remainder is not a word there of its own.
    sourceText=sourceText.replace(/(?<![\p{L}\p{N}])(\p{Lu})\s+(\p{Ll}{2,})(?![\p{L}\p{N}])/gu,(m,a,b)=>outWords.has((a+b).toLowerCase())&&!outWords.has(b)?a+b:m);
    sourceText=sourceText.replace(/(\p{L}+)-(\p{Ll}+)/gu,(m,a,b)=>outWords.has((a+b).toLowerCase())&&!(outWords.has(a.toLowerCase())&&outWords.has(b.toLowerCase()))?a+b:m);
    sourceText=sourceText.replace(/\b(\p{Ll}+)I(\p{Ll}*)\b/gu,(m,a,b)=>outWords.has((a+'l'+b).toLowerCase())&&!outWords.has(m.toLowerCase())?a+'l'+b:m);
    // A superscript ordinal arrives as its own run ("8 th", "10 th"; 14 of 16 "missing" tokens on a
    // syllabus): rejoin it when the output has the joined form.
    sourceText=sourceText.replace(/(\d+)\s+(st|nd|rd|th)\b/giu,(m,a,b)=>outWords.has((a+b).toLowerCase())?a+b:m);
    // A raised suffix can be read a few words EARLY ("as th part of the 40 Anniversary": OSEP letter,
    // 2026-10-26): within six words before its number, joined only when the output has "40th".
    // An opening bracket may lead the number: "nd Introduction to Human Factors Engineering (2 Edition)" (SIE 515 syllabus).
    sourceText=sourceText.replace(/(^|\s)(st|nd|rd|th)((?:\s+[^\s\d]+){1,6}?)\s+(\(?)(\d+)(?=[\s)]|$)/giu,(m,s,suf,mid,br,num)=>outWords.has((num+suf).toLowerCase())?s+mid.trim()+' '+br+num+suf:m);
    // A line of raised suffixes reads as a group above its numbers ("th th th th including the 10 , 9 , and 8
    // editions ... used 8 edition", or 11 words early: BIO 105 syllabus, 2026-11-02). Each suffix, in order, goes to
    // the next number whose joined form the output prints, while a suffix or join came in the last 12 words.
    {const parts=sourceText.split(/(\s+)/),queue=[];let last=-1;
      for(let i=0;i<parts.length;i+=2){
        if(queue.length&&i-last>24)queue.length=0;
        if(/^(?:st|nd|rd|th)$/i.test(parts[i])){queue.push(i);last=i;continue;}
        const m=queue.length&&/^(\(?)(\d{1,4})([,.;:)]*)$/.exec(parts[i]);
        if(m&&outWords.has((m[2]+parts[queue[0]]).toLowerCase())){parts[i]=m[1]+m[2]+parts[queue[0]]+m[3];parts[queue.shift()]='';last=i;}
      }
      sourceText=parts.join('');}
    // A long web address wrapped across a line ("...disputereso" / "lutionqafinalmemo"): rejoin two pieces
    // only when the output has the joined word and neither piece is a word there (OSEP letter, 2026-10-26).
    // Lookahead: the second piece is not consumed, so it can still pair with what follows.
    sourceText=sourceText.replace(/(?<![\p{L}\p{N}])([\p{L}\p{N}]{3,})\s+(?=([\p{L}\p{N}]{2,})(?![\p{L}\p{N}]))/gu,(m,a,b)=>{const j=(a+b).toLowerCase();return outWords.has(j)&&!outWords.has(a.toLowerCase())&&!outWords.has(b.toLowerCase())?a:m;});
    // A kerned word split after two letters ("Ar ts": FPPS annual report, 2026-12-15): the same test, letters only.
    sourceText=sourceText.replace(/(?<![\p{L}\p{N}])(\p{Lu}\p{Ll})[ \t]+(\p{Ll}{2,})(?![\p{L}\p{N}])/gu,(m,a,b)=>{const j=(a+b).toLowerCase();return outWords.has(j)&&!outWords.has(a.toLowerCase())&&!outWords.has(b.toLowerCase())?a+b:m;});
    // The reverse: a text layer that glues two words where a cell's name wraps onto the next line
    // ("departmentscience", "csdscience": expenditures, 2026-10-27). A letters-only word missing from the
    // output splits into two output words of 3+ letters each: the first such split, left to right.
    sourceText=sourceText.replace(/(?<![\p{L}\p{N}])(\p{L}{6,})(?![\p{L}\p{N}])/gu,(w)=>{const lw=w.toLowerCase();if(outWords.has(lw))return w;for(let i=3;i<=lw.length-3;i++){if(outWords.has(lw.slice(0,i))&&outWords.has(lw.slice(i)))return w.slice(0,i)+' '+w.slice(i);}return w;});
    // A line's last word glued to the next line's one-letter label ("InformationP: 877", "6661W: http":
    // child-find, 2026-10-27): a lowercase letter or digit then an uppercase letter and a colon splits there,
    // when the part before it is an output word.
    sourceText=sourceText.replace(/(?<![\p{L}\p{N}])([\p{L}\p{N}]*[\p{Ll}\p{N}])(\p{Lu})(?=:)/gu,(m,a,b)=>outWords.has(a.toLowerCase())?a+' '+b:m);
    // A chart's tick labels drawn as one run glue a year to the next label ("2010fall": NCES, 2026-10-28):
    // a 2-4 digit number and a 3+ letter word split when both are output words and the glued form is not.
    sourceText=sourceText.replace(/(?<![\p{L}\p{N}])(\d{2,4})(\p{L}{3,})(?![\p{L}\p{N}])/gu,(m,a,b)=>!outWords.has(m.toLowerCase())&&outWords.has(a)&&outWords.has(b.toLowerCase())?a+' '+b:m);
    // A footnote number printed right after a sentence-final year or range end reads as a decimal ("in
    // 2019.20 Private", "ages 3-21.22 Totals": NCES, 2026-10-28). Split it off, so a dropped marker is
    // reported as "20", not as a "2019.20" the page never prints. Only after a 4-digit year or a range end,
    // before a capitalised word, and never when the output has the decimal itself.
    // Read the output as its tokens do: inline tags join ("2019.<sup>20</sup>" is "2019.20"), blocks split.
    const outInline=String(outputHtml||'').replace(/<\/?(?:sup|sub|span|em|strong|b|i|u|small|mark|abbr)\b[^>]*>/gi,'').replace(/<[^>]*>/g,' ');
    sourceText=sourceText.replace(/(?<![\d.,])(\d{4}|\d{1,3}[\u2013-]\d{1,4})\.(\d{1,3})(?=\s+\p{Lu})/gu,(m,a,b)=>new RegExp('(?<![\\d.,])'+a.replace(/^.*[\u2013-]/,'')+'\\.'+b+'(?![\\d])').test(outInline)?m:a+'. '+b);
    // A letter-spaced masthead number ("# 4 9": notifications brochure, 2026-11-02) rejoins when the output prints it ("#49").
    sourceText=sourceText.replace(/(^|\s)#\s+(\d(?:\s+\d){1,3})(?=\s|$)/g,(m,s,d)=>new RegExp('#'+d.replace(/\s+/g,'')+'(?!\\d)').test(outInline)?s+'#'+d.replace(/\s+/g,''):m);
  }
  // A page's own number printed at its top or bottom ("1", "Page 2", "2 of 3") is page furniture, not
  // content: drop one copy per page when it sits in that page's first or last two lines.
  if(Array.isArray(pages)&&pages.length){
    const drop=[];
    pages.forEach((page,i)=>{
      if(pageNumDropped.has(i))return;
      const num=Number(page&&page.pageNum)||i+1;
      const lines=String(page&&page.text||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
      const edge=lines.slice(0,2).concat(lines.slice(-2));
      const hit=edge.find(l=>new RegExp('^(?:page\\s*)?'+num+'(?:\\s*(?:of|/)\\s*\\d{1,4})?$','i').test(l));
      if(hit)drop.push(hit);
    });
    if(drop.length){
      const src=String(sourceText||'').split(/\r?\n/);
      for(const d of drop){const k=src.findIndex(l=>l.trim()===d);if(k>=0)src.splice(k,1);}
      sourceText=src.join('\n');
    }
  }
  if(Array.isArray(pages)&&pages.length>1){
    const lineKey=line=>String(line||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
    // Strip a leading or trailing page number separated by |, -, en/em dash, dot, or "page" on edge lines.
    const splitEdgePageNum=key=>{
      let m=/^(.+?)\s*(?:[|\-\u2013\u2014\u00b7/]\s*(?:page\s+)?|\s+page\s+)(\d{1,4})(?:\s*(?:of|\/)\s*\d{1,4})?$/i.exec(key);
      if(m&&m[1].trim().split(' ').length>=2)return {base:m[1].trim(),num:m[2]};
      m=/^(?:page\s+)?(\d{1,4})(?:\s*(?:of|\/)\s*\d{1,4})?\s*[|\-\u2013\u2014\u00b7/]\s*(.+)$/i.exec(key);
      if(m&&m[2].trim().split(' ').length>=2)return {base:m[2].trim(),num:m[1]};
      return null;
    };
    const onPages=new Map(),numOnPages=new Map(),numVariants=new Map();
    // A running line appears ONCE per page, in its first 8 or last 4 lines. "Vote: Yea- Nay-" under every
    // agenda item is on every page too, but several times and mid-page: content, not furniture.
    const repeatsOnAPage=new Set();
    for(const page of pages){
      const lines=String(page&&page.text||'').split(/\r?\n/).map(lineKey).filter(Boolean),counts=new Map(),baseCounts=new Map();
      for(const k of lines){counts.set(k,(counts.get(k)||0)+1);const sp=splitEdgePageNum(k);if(sp)baseCounts.set(sp.base,(baseCounts.get(sp.base)||0)+1);}
      const edge=new Set(lines.slice(0,8).concat(lines.slice(-4)));
      for(const [k,c] of counts){if(c>1)repeatsOnAPage.add(k);else if(edge.has(k))onPages.set(k,(onPages.get(k)||0)+1);}
      for(const [b,c] of baseCounts){if(c>1)repeatsOnAPage.add(b);}
      const seenBase=new Set();
      for(const k of edge){const sp=splitEdgePageNum(k);if(!sp||seenBase.has(sp.base)||repeatsOnAPage.has(sp.base))continue;seenBase.add(sp.base);numOnPages.set(sp.base,(numOnPages.get(sp.base)||0)+1);if(!numVariants.has(sp.base))numVariants.set(sp.base,new Set());numVariants.get(sp.base).add(sp.num);}
    }
    // Running = on 3+ pages with 2+ words (short footers like "October 2023", repeated table headers
    // and print-title rows), or on 2 pages with 4+ words. Mirrors _alloDropRunningLines in the pipeline.
    const running=key=>{if(repeatsOnAPage.has(key))return false;const n=onPages.get(key)||0,w=key.split(' ').length;return (n>=3&&w>=2)||(n>=2&&w>=4);};
    const numberedRunning=base=>{if(repeatsOnAPage.has(base))return false;const n=numOnPages.get(base)||0,v=numVariants.get(base)?numVariants.get(base).size:0,w=base.split(' ').length;return v>=2&&((n>=3&&w>=2)||(n>=2&&w>=4));};
    const srcLines=String(sourceText||'').split(/\r?\n/);
    const nonNumberedText=srcLines.filter(line=>{const sp=splitEdgePageNum(lineKey(line));return !(sp&&numberedRunning(sp.base));}).join('\n');
    const seen=new Set();
    sourceText=srcLines.map(line=>{
      const key=lineKey(line);
      if(running(key)){if(seen.has(key))return null;seen.add(key);return line;}
      const sp=splitEdgePageNum(key);
      if(sp&&numberedRunning(sp.base)){
        if(seen.has(sp.base))return null;
        seen.add(sp.base);
        // If the running title already appears elsewhere in the source (e.g. cover page), drop all numbered copies.
        const coreRe=new RegExp(sp.base.split(' ').map(_esc).join('\\s+'),'iu');
        if(coreRe.test(nonNumberedText))return null;
        return sp.base;
      }
      return line;
    }).filter(line=>line!==null).join('\n');
  }
  const words=new Intl.Segmenter(undefined,{granularity:'word'});
  // A combining mark never starts a word: some PDF text layers store an Arabic tanween as its own
  // glyph after a space ("مذهلا ً"), which must still match the word it belongs to (2026-10-19).
  // One apostrophe: a modifier-letter or curly apostrophe in the text layer ("donʼt") must match the
  // output's straight or curly one (2026-10-25 newsletter). Built from code points on purpose.
  const apostrophes=new RegExp('['+String.fromCharCode(0x2BC,0x2018,0x2019,0x60,0xB4)+']','g');
  // (2026-11-05) A hyphen left hanging before a number is the same hyphen: "Birth- 11" against "Birth-11" held fda's PDF over one "-".
  // Never before a list marker: "Yea- Nay- 2. Election" gained tokens and shifted the marker credits (agenda5 held on 61 "words").
  // Fold Farsi Yeh (U+06CC) -> Arabic Yeh (U+064A) and Persian Keheh (U+06A9) -> Arabic Kaf (U+0643):
  // HarfBuzz/Tahoma/Arial/Adobe PDF ToUnicode CMaps emit U+06CC/U+06A9 for medial Arabic ي/ك glyphs.
  // An empty check box is one symbol whichever glyph draws it: a Wingdings "❑" written "☐" held a parent letter (2026-12-15).
  const tokens=text=>{const normalized=String(text||'').normalize('NFKC').replace(/[\u25A1\u25A2\u25FB\u274F-\u2752\u2B1C]/g,'\u2610').replace(/\u06CC/g,'\u064A').replace(/\u06A9/g,'\u0643').replace(apostrophes,"'").replace(/(\p{L})-\s*\n\s*(?=\p{L})/gu,'$1').replace(/([\p{L}\p{N}])-\s+(?=\p{N}+(?![\p{N}.)]))/gu,'$1-').replace(/(\p{L}\p{M}*)\s+(?=\p{M})/gu,'$1').toLowerCase(),out=[];for(const part of words.segment(normalized)){if(part.isWordLike){const word=/\p{N}/u.test(part.segment)?part.segment.replace(/^_+|_+$/g,''):part.segment.replace(/[^\p{L}\p{M}]/gu,'');if(word)out.push(word);}else{out.push(...(part.segment.match(/[\p{S}%/]/gu)||[]));if(/[-–—]/u.test(part.segment)&&/\p{N}/u.test(normalized.slice(Math.max(0,part.index-1),part.index+part.segment.length+1)))out.push('-');}}return out;};
  const doc=new DOMParser().parseFromString(outputHtml||'','text/html');
  // Synthetic labels may match only positively identified source list markers,
  // never ordinary numeric prose. Keep these credits outside the text token pool.
  const sourceMarkerCredits=new Set(),originalItems=new Map(),blockedLists=new Set();
  for(const ol of doc.querySelectorAll('ol'))originalItems.set(ol,[...ol.children].filter(node=>node.tagName==='LI'));
  const styles=[...doc.querySelectorAll('style')].map(node=>node.textContent||'');
  let customListNumbering=!!doc.querySelector('link[rel~="stylesheet"]')||styles.some(css=>/\b(?:list-style(?:-type|-image)?|counter-reset|counter-set|counter-increment)\s*:|::?marker\b|@import\b/i.test(css));
  // Resolve ordinary selectors only. Conditional or unparseable numbering stays
  // conservative; no stylesheet, script, or rendering context is loaded here.
  for(const css of styles)for(const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
    const declarations=[...rule[2].matchAll(/(?:^|;)\s*(display|visibility)\s*:\s*([^;]+)/gi)].map(match=>({property:match[1].toLowerCase(),value:match[2].replace(/!important/gi,'').trim().toLowerCase()}));
    const suppressesItem=declarations.some(value=>value.property==='display'&&value.value!=='list-item');
    const hidesSubtree=declarations.some(value=>value.property==='display'&&value.value==='none'||value.property==='visibility'&&['hidden','collapse'].includes(value.value));
    if(!suppressesItem&&!hidesSubtree)continue;
    try{for(const node of doc.querySelectorAll(rule[1].trim())){
      if(node.tagName==='LI'&&node.parentElement&&node.parentElement.tagName==='OL')blockedLists.add(node.parentElement);
      if(hidesSubtree){if(node.tagName==='OL')blockedLists.add(node);for(const ol of node.querySelectorAll('ol'))blockedLists.add(ol);}
    }}catch(_){customListNumbering=true;}
  }
  const checkboxCount=doc.querySelectorAll('input[type="checkbox"],input[type="radio"],[role="checkbox"],[role="radio"]').length;
  doc.querySelectorAll('script,style,button,input,select,textarea,template,[hidden],annotation,annotation-xml,[data-allo-latex-src]').forEach(node=>node.remove());
  // A figure's visible description is aria-hidden only because the image's alt already reads it to screen
  // readers; it is printed text, so it counts (RSU 57 budget: 38 chart axis labels "missing"). Other hidden text does not.
  doc.querySelectorAll('[aria-hidden="true"]').forEach(node=>{if(!node.closest('figcaption'))node.remove();});
  doc.querySelectorAll('[style]').forEach(node=>{if(node.style.display==='none'||node.style.visibility==='hidden')node.remove();});
  // Collect letter frequencies from described figures (<img alt>, <figcaption>, and any immediately adjacent
  // text-equivalent <table>) BEFORE stripping/inlining img nodes, so curved-arc / rotated-diagram single-letter
  // extractions (e.g. Illustrator circular diagrams whose letters extract out of order) can be credited ONLY
  // when their exact letter multiset is covered by a real described figure in the output HTML.
  const figureLetterPool=new Map();
  {
    const addLetters=txt=>{
      for(const ch of String(txt||'').normalize('NFKC').toLowerCase()){
        if(/\p{L}/u.test(ch))figureLetterPool.set(ch,(figureLetterPool.get(ch)||0)+1);
      }
    };
    for(const fig of doc.querySelectorAll('figure')){
      const altTexts=[...fig.querySelectorAll('img[alt]')].map(im=>String(im.getAttribute('alt')||'').trim()).filter(a=>a.length>=20);
      if(!altTexts.length)continue;
      altTexts.forEach(addLetters);
      fig.querySelectorAll('figcaption').forEach(fc=>addLetters(fc.textContent||''));
      const sib=fig.nextElementSibling;
      if(sib&&(sib.tagName==='TABLE'||(sib.querySelector&&sib.querySelector('table')))){
        addLetters(sib.textContent||'');
      }
    }
  }
  doc.querySelectorAll('img').forEach(node=>node.replaceWith(doc.createTextNode(' '+(node.getAttribute('alt')||'')+' ')));
  // MathML token elements (<msub><mi>pK</mi><mi>a</mi></msub>, <msub><mi>log</mi><mn>10</mn></msub>, <mfrac><mi>n</mi><mi>V</mi></mfrac>)
  // have no inter-tag whitespace in DOM textContent, whereas PDF text layers extract sub/superscripts and
  // fractions as separate tokens. Space them before both the Wingdings bullet scan and final tokenization.
  doc.querySelectorAll('math mi, math mn, math mo, math mtext, math ms').forEach(node=>{
    node.insertBefore(doc.createTextNode(' '),node.firstChild);
    node.appendChild(doc.createTextNode(' '));
  });
  // Born-digital pipe-delimited rows ("School | Cost | Total") converted into a semantic HTML <table>
  // replace visual column pipes with real <th>/<td> cells; credit "|" ONLY on lines whose exact
  // pipe-split cell sequence matches a <tr> in the output <table>, keeping prose "|" ("Home | About")
  // and math pipes ("|x|") strictly enforced.
  if(/\|/.test(String(sourceText||''))){
    const _cellNorm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
    const _rowKeys=new Set();
    for(const tr of doc.querySelectorAll('table tr')){
      const cs=[...tr.querySelectorAll('th,td')].map(c=>_cellNorm(c.textContent));
      if(cs.length>=2)_rowKeys.add(cs.join('\u0000'));
    }
    if(_rowKeys.size){
      sourceText=String(sourceText).split(/\r?\n/).map(line=>{
        if(!line.includes('|'))return line;
        const parts=line.split('|').map(_cellNorm);
        return parts.length>=2&&_rowKeys.has(parts.join('\u0000'))?line.replace(/\|/g,' '):line;
      }).join('\n');
    }
  }
  // Multi-page PDFs (Word, Excel, Chromium, LaTeX) repeat a split table's <thead> row at the top of page 2+,
  // even when the table began mid-way down page 1 (so the running-edge check above did not see it on page 1's edge).
  // When cells use rowspan="2", vertical centering can extract one <tr> across 2-3 PDF lines in Y-baseline order
  // instead of DOM column order, so compare by sorted token multiset while requiring the exact line sequence
  // to appear on the immediately preceding page and leaving at least 1 copy in sourceText.
  if(Array.isArray(pages)&&pages.length>1){
    const theadKey=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
    const tokenSig=s=>{const t=tokens(s);return t.length>=2?t.slice().sort().join(' '):'';};
    const theadRowSigs=new Set();
    for(const thead of doc.querySelectorAll('table thead')){
      const trs=[...thead.querySelectorAll('tr')];
      for(const tr of trs){
        const cells=[...tr.querySelectorAll('th,td')].map(c=>String(c.textContent||'').trim()).filter(Boolean);
        const sig=tokenSig(cells.join(' '));
        if(sig)theadRowSigs.add(sig);
      }
      if(trs.length>1){
        const allCells=[...thead.querySelectorAll('th,td')].map(c=>String(c.textContent||'').trim()).filter(Boolean);
        const sig=tokenSig(allCells.join(' '));
        if(sig)theadRowSigs.add(sig);
      }
    }
    if(theadRowSigs.size){
      const srcLines=String(sourceText||'').split(/\r?\n/);
      // Match across non-empty lines so blank separator lines inside sourceText do not break multi-line header matches.
      const findNonEmptySeq=(linesArr,targetKeys)=>{
        const nonEmpty=[];
        for(let idx=0;idx<linesArr.length;idx++){const k=theadKey(linesArr[idx]);if(k)nonEmpty.push({k,idx});}
        const hits=[];
        for(let pos=0;pos+targetKeys.length<=nonEmpty.length;pos++){
          let ok=true;
          for(let s=0;s<targetKeys.length;s++){if(nonEmpty[pos+s].k!==targetKeys[s]){ok=false;break;}}
          if(ok)hits.push(nonEmpty.slice(pos,pos+targetKeys.length).map(x=>x.idx));
        }
        return hits;
      };
      let changed=false;
      for(let pi=1;pi<pages.length;pi++){
        const prevFlat=' '+theadKey(pages[pi-1]&&pages[pi-1].text)+' ';
        const topLines=String(pages[pi]&&pages[pi].text||'').split(/\r?\n/).map(theadKey).filter(Boolean).slice(0,6);
        const droppedOnPage=new Set();
        for(let li=0;li<topLines.length;li++){
          for(const span of [3,2,1]){
            if(li+span>topLines.length)continue;
            const seqKeys=topLines.slice(li,li+span);
            const joinedSeq=seqKeys.join(' ');
            const sig=tokenSig(joinedSeq);
            if(!sig||!theadRowSigs.has(sig)||droppedOnPage.has(sig))continue;
            if(!prevFlat.includes(' '+joinedSeq+' '))continue;
            const copies=findNonEmptySeq(srcLines,seqKeys);
            if(copies.length>=2){
              // Blank out the last duplicate copy so page 1's original copy always remains for coverage verification.
              for(const lineIdx of copies[copies.length-1])srcLines[lineIdx]='';
              droppedOnPage.add(sig);
              changed=true;
              li+=span-1;
              break;
            }else if(span>1&&copies.length===1){
              // If the running-line pass above already dropped part of a multi-line rowspan <thead> (e.g. a 4+ word line),
              // drop any stranded shorter sibling line(s) that still have >=2 copies in srcLines while keeping page 1's copy.
              let droppedPartial=false;
              for(const partKey of seqKeys){
                const partCopies=findNonEmptySeq(srcLines,[partKey]);
                if(partCopies.length>=2){
                  for(const lineIdx of partCopies[partCopies.length-1])srcLines[lineIdx]='';
                  droppedPartial=true;
                  changed=true;
                }
              }
              if(droppedPartial){
                droppedOnPage.add(sig);
                li+=span-1;
                break;
              }
            }
          }
        }
      }
      if(changed)sourceText=srcLines.join('\n');
    }
    // A page read column by column puts each repeated header cell atop its own column ("School Proposal Title",
    // "Applicant Name" between data rows: FPPS grants list, 2026-12-16). On a later page, lines made only of one
    // thead's words that together cover 60% of it are that header again; one source copy per output copy stays.
    // A whole 2+ word cell starting a line ("Proposal Title Sit up on it!") counts too, and only it is dropped.
    const headCopies=new Map();
    for(const t of doc.querySelectorAll('table thead')){const cells=[...t.querySelectorAll('th,td')].map(c=>tokens(c.textContent)).filter(c=>c.length),h=[].concat(...cells);if(h.length>=4){const k=h.join(' ');headCopies.set(k,{h,cells,n:((headCopies.get(k)||{}).n||0)+1});}}
    const heads=[...headCopies.values()];
    if(heads.length){
      const srcLines=String(sourceText||'').split(/\r?\n/),lineKey=s=>tokens(s).join(' ');
      const bag=a=>{const m=new Map();for(const w of a)m.set(w,(m.get(w)||0)+1);return m;};
      const within=(a,m)=>{const c=bag(a);for(const [w,n] of c)if((m.get(w)||0)<n)return false;return true;};
      const kept=heads.map(()=>0);let changed=false;
      for(const pg of pages){
        const pl=String(pg&&pg.text||'').split(/\r?\n/).map(s=>tokens(s)).filter(t=>t.length);
        heads.forEach(({h,cells,n},hi)=>{
          const left=bag(h),hits=[];let got=0;
          const take=(t,line,cut)=>{hits.push({line,cut});for(const w of t)left.set(w,left.get(w)-1);got+=t.length;};
          for(const t of pl){if(within(t,left)){take(t,t.join(' '),null);continue;}
            const c=cells.find(c=>c.length>=2&&c.length<t.length&&c.every((w,i)=>t[i]===w)&&within(c,left));if(c)take(c,t.join(' '),c);}
          if(got<3||got<h.length*0.6)return;
          if(kept[hi]<n){kept[hi]++;return;}
          for(const {line,cut} of hits){for(let i=srcLines.length-1;i>=0;i--){if(!srcLines[i]||lineKey(srcLines[i])!==line)continue;
            if(!cut){srcLines[i]='';changed=true;break;}
            const re=new RegExp('^\\s*'+cut.map(_esc).join('[^\\p{L}\\p{N}]+')+'(?![\\p{L}\\p{N}])','iu');
            if(re.test(srcLines[i])){srcLines[i]=srcLines[i].replace(re,' ');changed=true;}break;}}
        });
      }
      if(changed)sourceText=srcLines.join('\n');
    }
  }
  // A printed checkbox glyph ("☐", "□", "▢", "❑", "☑", "☒") converted into an accessible <input type="checkbox">
  // is no longer literal text in the HTML. Credit at most one source checkbox glyph per checkbox control. A "check one"
  // group is radio buttons. A Wingdings box reads "q" ("q Credit Card q Check": FPPS sponsorship form, 2026-12-16):
  // credited the same way before a capitalized word, only when "q" is never a word in the output.
  if(checkboxCount){let cb=checkboxCount;sourceText=String(sourceText||'').replace(/[\u2610\u2611\u2612\u25A1\u25A2\u25FB\u274F-\u2752\u2B1C]\uFE0F?/g,(m)=>cb-->0?' ':m);
    if(cb>0&&!/(?:^|[^\p{L}\p{N}])q(?![\p{L}\p{N}])/iu.test(doc.body?doc.body.textContent||'':''))sourceText=sourceText.replace(/(^|\s)q(?=\s+\p{Lu})/gu,(m,sp)=>cb-->0?sp+' ':m);}
  // A printed bullet glyph ("▪", "●") is the marker the output's own <li> draws (civics: ~300 "missing"
  // ▪ symbols). Credit at most one per list item, and only a glyph standing alone as a word. Before the
  // numbered-marker credits below, which record token positions (agenda: crediting after shifted them).
  // A Wingdings bullet reaches the text layer as a plain letter ("u" = arrow on PowerPoint slides; RSU 57
  // budget: 45 "missing" u's): credited the same way, only for a letter that is never a word in the output.
  // Check marks and stars serve as bullets too ("✅ Buy school supplies", "★ Monday": newsletter, 2026-11-02). Not
  // arrows: a form's "▶" points at a box (IRS 1040 instructions). Diamonds and hexagons (◆ ⬡ ❖) mark items too (FPPS business partners, 2026-12-16). Word's second-level bullet is a Courier "o" (NIST CSF:
  // 106 of 112 "missing" words, 2026-11-07); in Spanish or Portuguese "o" is a word in the output, so it is not credited.
  // Nor a letter ending a line after a word: a bullet comes before its text ("Many T / hanks to O / ur": FPPS FY18 report).
  {let li=doc.querySelectorAll('li').length;if(li){const outLow=' '+String(doc.body.textContent||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ')+' ';const wingAscii=new Set(['u','l','n','q','v','o'].filter(c=>outLow.indexOf(' '+c+' ')===-1));const wingSym=['Ø','ü','§'].filter(c=>outLow.indexOf(' '+c.toLowerCase()+' ')===-1).join('');const cls='\\u2022\\u2023\\u2043\\u2219\\u25A0\\u25A1\\u25AA\\u25AB\\u25CB\\u25C6\\u25C7\\u25CF\\u25E6\\u2B21\\u2B22\\u2B25\\u2B26\\u2756\\uF0A7\\uF0B7\\u2605\\u2606\\u2705\\u2611\\u2713\\u2714'+wingSym+[...wingAscii].join('');sourceText=String(sourceText||'').replace(new RegExp('(^|\\s)(['+cls+'])\\uFE0F?(?=\\s|$)','g'),(m,s,ch,off,str)=>{if(li<=0)return m;if(wingAscii.has(ch)){const before=str.slice(Math.max(0,off-6),off+s.length),after=str.slice(off+m.length,off+m.length+12);if(/(?:^|\s)[\p{L}\p{N}]\s+$/u.test(before)||/^\s+[\p{L}\p{N}](?:\s|$)/u.test(after))return m;if(/[\p{L}\p{N}][ \t]*$/u.test(before)&&/^[ \t]*(?:\r?\n|$)/.test(after))return m;}li--;return s+' ';});}}
  if(!customListNumbering){
    const normalize=text=>String(text||'').normalize('NFKC').replace(/(\p{L})-\s*\n\s*(?=\p{L})/gu,'$1').toLowerCase().replace(/\s+/g,' ').trim();
    const sourceNormalized=normalize(sourceText),candidates=[];
    let previousOffset=0,tokenOffset=0;
    // A lone letter is a candidate too ("b. "): it is credited only to an item of a lettered list whose own text follows it (agenda, 2026-10-27).
    for(const match of sourceNormalized.matchAll(/(\()?(-?\d+|[a-z])[.)]\s+/g)){ // "1. ", "1) " and the parenthesized "(1) " of UDHR-style clauses
      if(match.index&& !/\s/.test(sourceNormalized[match.index-1]))continue;
      tokenOffset+=tokens(sourceNormalized.slice(previousOffset,match.index)).length;previousOffset=match.index;
      candidates.push({label:match[2],at:tokenOffset,count:tokens(match[2]).length,bodyAt:match.index+match[0].length,used:false});
    }
    const validInteger=value=>/^[+-]?\d+$/.test(String(value).trim())&&Number(value)>=-2147483648&&Number(value)<=2147483647;
    // The marker an item draws: 'decimal', 'lower-alpha' or 'upper-alpha' ('' = unknown, no credit). The nearest
    // list-style-type wins, an element's own style before its type attribute; counters and images opt out.
    const KINDS=Object.assign(Object.create(null),{decimal:'decimal','lower-alpha':'lower-alpha','lower-latin':'lower-alpha','upper-alpha':'upper-alpha','upper-latin':'upper-alpha'}),TYPES=Object.assign(Object.create(null),{'1':'decimal',a:'lower-alpha',A:'upper-alpha'});
    const markerStyle=node=>{
      let kind=null;
      for(let current=node;current;current=current.parentElement){
        const css=current.getAttribute('style')||'';let type=current.style.listStyleType;
        if(['hidden','collapse'].includes(current.style.visibility))return '';
        if(/\b(?:counter-reset|counter-set|counter-increment|list-style-image)\s*:/i.test(css))return '';
        const shorthand=css.match(/(?:^|;)\s*list-style\s*:\s*([^;]+)/i);
        if(shorthand){const values=shorthand[1].replace(/!important/gi,'').trim().toLowerCase().split(/\s+/);if(values.some(value=>!KINDS[value]&&!['inside','outside'].includes(value)))return '';type=type||values.find(value=>KINDS[value])||'';}
        if(kind===null&&type){if(!KINDS[type])return '';kind=KINDS[type];}
        if(kind===null&&(current.tagName==='LI'||current.tagName==='OL')&&current.hasAttribute('type')){kind=TYPES[current.getAttribute('type')]||'';if(!kind)return '';}
      }
      return !node.style.display||node.style.display==='list-item'?(kind||'decimal'):'';
    };
    const markerLabel=(kind,ordinal)=>kind==='decimal'?String(ordinal):ordinal>=1&&ordinal<=26?String.fromCharCode(96+ordinal):'';
    for(const ol of doc.querySelectorAll('ol')){
      if(blockedLists.has(ol)||(ol.hasAttribute('type')&&!TYPES[ol.getAttribute('type')]))continue;
      const items=[...ol.children].filter(node=>node.tagName==='LI');
      // Excluded direct items can change reversed/default/value-based counters.
      if(items.length!==(originalItems.get(ol)||[]).length)continue;
      if(ol.hasAttribute('start')&&!validInteger(ol.getAttribute('start')))continue;
      if(items.some(node=>node.hasAttribute('value')&&!validInteger(node.getAttribute('value'))))continue;
      const step=ol.hasAttribute('reversed')?-1:1;
      let ordinal=ol.hasAttribute('start')?ol.start:step<0?items.length:1;
      for(const item of items){
        if(item.hasAttribute('value'))ordinal=item.value;
        const kind=markerStyle(item),label=kind?markerLabel(kind,ordinal):'';
        const literal=!!label&&new RegExp('^\\s*\\(?'+label+'[.)]\\s+','i').test(item.textContent||'');
        if(label&&!literal){
          // Anchor to this item's actual prose before its first nested list. This
          // also identifies flattened PDF markers without guessing from digits alone.
          let ownText='',child;const walker=doc.createTreeWalker(item,5);while((child=walker.nextNode())){if(child.nodeType===1&&(child.tagName==='OL'||child.tagName==='UL'))break;if(child.nodeType===1&&child.tagName==='BR')ownText+=' ';if(child.nodeType===3)ownText+=child.textContent||'';} // <br> is a word break (agenda: "2025.<br>Motion:")
          // Dashes and quotes compare folded: a typed "--" or "'" is the item's "—" or "’" (FPPS letter, 2026-12-16).
          // So does a space before punctuation: "Superintendent , and" is the item's "Superintendent, and" (FPPS MOU).
          const fold=s=>s.replace(/--|[‐-―−]/g,'-').replace(/[‘’‛]/g,"'").replace(/[“”‟]/g,'"').replace(/\s+(?=[,.;:!?])/g,'');
          ownText=fold(normalize(ownText));
          const candidate=ownText&&candidates.find(value=>{if(value.used||value.label!==label)return false;const body=fold(sourceNormalized.slice(value.bodyAt,value.bodyAt+2*ownText.length+8));return body.startsWith(ownText)&&(!body[ownText.length]||/\s/.test(body[ownText.length]));});
          if(candidate){candidate.used=true;for(let offset=0;offset<candidate.count;offset++)sourceMarkerCredits.add(candidate.at+offset);}
        }
        ordinal=Math.min(2147483647,Math.max(-2147483648,ordinal+step));
      }
    }
  }
  doc.querySelectorAll('ol,ul').forEach(node=>node.insertBefore(doc.createTextNode(' '),node.firstChild));
  // (2026-11-08) And before a block's first word: minified HTML ("</a><main><h1>Water") glued the skip link's last word to the heading's first
  // ("contentwater") and one source word read as missing. Only whitespace is added, at block starts.
  doc.querySelectorAll('main,nav,header,footer,aside,article,section,div,p,h1,h2,h3,h4,h5,h6,table,figure,blockquote,form,li,td,th,caption,figcaption').forEach(node=>node.insertBefore(doc.createTextNode(' '),node.firstChild));
  doc.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,td,th,caption,figcaption,div,section,br').forEach(node=>node.appendChild(doc.createTextNode(' ')));
  // HTML whitespace is not a printed line end: "Nay-</em></p>\n<h2>Election" was joined as "nayelection" by the
  // source's hyphen-wrap rule (agenda, 2026-10-27), so the output's whitespace is collapsed first.
  const source=tokens(sourceText),output=tokens(String(doc.body.textContent||'').replace(/\s+/g,' ')),available=new Map();for(const token of output)available.set(token,(available.get(token)||0)+1);
  // (2026-11-19, hardened 2026-11-22 Wave 11B) Bare printed URLs (http(s)://, www., mailto:, bare emails, tel:)
  // converted into WCAG 2.4.4 descriptive links (<a href="...">Descriptive label</a>) carry the URL in href rather
  // than printing the raw address verbatim. Credit each printed URL's exact source token span 1-to-1 ONLY when a
  // visible, non-empty <a href> preserves that exact normalized URL (and does not already print the raw URL as its
  // visible text, preventing double-counting), without adding extra tokens to available.
  const sourceUrlCredits=new Set();
  let preservedHrefUrlsCount=0;
  {
    const stripPunct=u=>{
      let s=String(u||'').trim();
      while(s.length){
        const last=s[s.length-1];
        if(/[.,;:!?\u201D\u2019"'\]\}]/.test(last)){s=s.slice(0,-1);continue;}
        if(last===')'){
          const opens=(s.match(/\(/g)||[]).length,closes=(s.match(/\)/g)||[]).length;
          if(closes>opens){s=s.slice(0,-1);continue;}
        }
        break;
      }
      return s;
    };
    const normUrl=u=>{
      const s=stripPunct(String(u||'').replace(/&amp;|&#38;|&#x26;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'"));
      if(!s)return '';
      if(/^https?:\/\//i.test(s))return s.replace(/^https?:\/\//i,'http://').replace(/\/+$/,'').toLowerCase();
      if(/^www\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9-]+)+(?:\/|$)/i.test(s))return ('http://'+s).replace(/\/+$/,'').toLowerCase();
      if(/^mailto:/i.test(s)){const a=s.slice(7).trim().toLowerCase();return a.includes('@')?'mailto:'+a:'';}
      if(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s))return 'mailto:'+s.toLowerCase();
      if(/^tel:/i.test(s)){const p=s.slice(4).replace(/[\s().-]/g,'').toLowerCase();return (p.match(/\d/g)||[]).length>=2?'tel:'+p:'';}
      return '';
    };
    const hrefCounts=new Map();
    for(const a of doc.querySelectorAll('a[href]')){
      const label=((a.textContent||'')+' '+(a.getAttribute('aria-label')||'')).trim();
      if(!label)continue;
      const key=normUrl(a.getAttribute('href'));
      if(!key)continue;
      // When the anchor prints the raw URL verbatim as its visible text, its tokens already sit in `available`;
      // skipping hrefCounts avoids double-crediting (so a dropped prose copy elsewhere is still caught).
      if(normUrl(a.textContent||'')===key)continue;
      hrefCounts.set(key,(hrefCounts.get(key)||0)+1);
    }
    if(hrefCounts.size){
      const rawSrc=String(sourceText||'');
      const urlRe=/(?:https?:\/\/[^\s<>()\[\]"']+|(?<![:@/\p{L}\p{N}])www\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9-]+)+(?:\/[^\s<>()\[\]"']*)?|mailto:[^\s<>()\[\]"']+|(?<![:\p{L}\p{N}])tel:\+?[\d][\d().\-]*\d|(?<![:/\p{L}\p{N}._%+-])[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/giu;
      let prevIdx=0,tokPos=0,m;
      while((m=urlRe.exec(rawSrc))!==null){
        tokPos+=tokens(rawSrc.slice(prevIdx,m.index)).length;
        prevIdx=m.index;
        let spanText=m[0];
        let trimmed=stripPunct(spanText);
        let key=normUrl(trimmed);
        let n=key?(hrefCounts.get(key)||0):0;
        // Handle PDF line-wrapped URLs ONLY when concatenating 1-2 continuation pieces matches an exact preserved href.
        if(!n&&/^(?:https?:\/\/|www\.)/i.test(spanText)){
          const tail=rawSrc.slice(m.index+spanText.length);
          let ext=spanText,consumed=0;
          for(let step=0;step<2;step++){
            const nm=tail.slice(consumed).match(/^(\s+)([^\s<>()\[\]"']+)/);
            if(!nm)break;
            ext+=nm[2];
            consumed+=nm[0].length;
            const extKey=normUrl(ext);
            const extN=extKey?(hrefCounts.get(extKey)||0):0;
            if(extN){
              spanText=rawSrc.slice(m.index,m.index+m[0].length+consumed);
              trimmed=stripPunct(spanText);
              key=extKey;
              n=extN;
              urlRe.lastIndex=m.index+spanText.length;
              break;
            }
          }
        }
        if(!n)continue;
        const urlToks=tokens(trimmed);
        if(!urlToks.length)continue;
        let hit=-1;
        for(const d of [0,-1,1,-2,2,-3,3,-4,4,-5,5]){
          const at=tokPos+d;
          if(at<0||at+urlToks.length>source.length)continue;
          let ok=true;
          for(let j=0;j<urlToks.length;j++){if(source[at+j]!==urlToks[j]||sourceUrlCredits.has(at+j)){ok=false;break;}}
          if(ok){hit=at;break;}
        }
        if(hit>=0){
          hrefCounts.set(key,n-1);
          preservedHrefUrlsCount++;
          for(let j=0;j<urlToks.length;j++)sourceUrlCredits.add(hit+j);
        }
      }
    }
  }
  const miss=new Uint8Array(source.length);
  for(let k=0;k<source.length;k++){if(sourceMarkerCredits.has(k)||sourceUrlCredits.has(k))continue;const token=source[k],count=available.get(token)||0;if(count)available.set(token,count-1);else miss[k]=1;}
  // (Round 14) Visual-order reversed Arabic & lam-alef order-swap recovery:
  // Raw PDF text layers frequently store Arabic words in visual (left-to-right) order and/or decompose
  // presentation-form lam-alef ligatures (\uFEFB/\uFEFC -> \u0644\u0627) in logical order before reversal.
  // For unmatched source tokens with >= 2 Arabic letters, check the reversed sequence plus lam-alef swaps
  // against the remaining unclaimed output multiset (1-to-1) so visual-to-logical repair is credited accurately.
  let arabicVisualOrderCredited=0;
  {
    const arLetterRe=/[\u0600-\u06FF]/g;
    const addLamAlefSwaps=(str,out)=>{
      const alefLam=/([\u0622\u0623\u0625\u0627])\u0644/g;
      const lamAlef=/\u0644([\u0622\u0623\u0625\u0627])/g;
      const alPos=[]; let m;
      while((m=alefLam.exec(str))!==null)alPos.push(m.index);
      if(alPos.length){
        const allSwapped=str.replace(alefLam,'\u0644$1');
        if(allSwapped!==str)out.add(allSwapped);
        const nonInit=str.replace(alefLam,(full,al,off)=>off===0?full:'\u0644'+al);
        if(nonInit!==str)out.add(nonInit);
        if(alPos.length<=4){
          for(let mask=1;mask<(1<<alPos.length);mask++){
            const chars=str.split('');
            for(let b=0;b<alPos.length;b++){
              if(mask&(1<<b)){const idx=alPos[b];const tmp=chars[idx];chars[idx]=chars[idx+1];chars[idx+1]=tmp;}
            }
            out.add(chars.join(''));
          }
        }
      }
      const laPos=[];
      while((m=lamAlef.exec(str))!==null)laPos.push(m.index);
      if(laPos.length){
        const allLa=str.replace(lamAlef,'$1\u0644');
        if(allLa!==str)out.add(allLa);
        if(laPos.length<=4){
          for(let mask=1;mask<(1<<laPos.length);mask++){
            const chars=str.split('');
            for(let b=0;b<laPos.length;b++){
              if(mask&(1<<b)){const idx=laPos[b];const tmp=chars[idx];chars[idx]=chars[idx+1];chars[idx+1]=tmp;}
            }
            out.add(chars.join(''));
          }
        }
      }
    };
    for(let k=0;k<source.length;k++){
      if(!miss[k])continue;
      const tok=source[k];
      const arHits=tok.match(arLetterRe);
      if(!arHits||arHits.length<2)continue;
      const rev=Array.from(tok).reverse().join('');
      const cands=new Set();
      if(rev!==tok)cands.add(rev);
      addLamAlefSwaps(rev,cands);
      addLamAlefSwaps(tok,cands);
      for(const cand of cands){
        const cnt=available.get(cand)||0;
        if(cnt>0){
          available.set(cand,cnt-1);
          miss[k]=0;
          arabicVisualOrderCredited++;
          break;
        }
      }
    }
  }
  // Words the text layer glued together ("approvalof", "Oct2019Dragos", "RemovalIn", "DrillDrinkingStraw...": FDA
  // letter, 1913 scan, notifications, worksheet, 2026-11-02). An unmatched token is credited when the output prints
  // its pieces as CONSECUTIVE words ("approval of"), right beside the token's own source neighbour, and those words
  // are still unclaimed. The second reading leaves out figures: picture labels printed as a row in the PDF each
  // sit above their own figure in the output.
  const take=list=>{const need=new Map();for(const t of list)need.set(t,(need.get(t)||0)+1);for(const [t,n] of need)if((available.get(t)||0)<n)return false;for(const [t,n] of need)available.set(t,available.get(t)-n);return true;};
  const flat=t=>String(t||'').replace(/[^\p{L}\p{N}]/gu,'');
  // Never split a number at its decimal point or thousands comma ("2019.20" is not "2019. 20"; "31,2024" may be
  // "31, 2024"), and never a word ending in a lone capital ("InformationP"): a label glued on, which the colon rule
  // above decides ("HarassmentM.S.A.D." starts initials, and may split).
  const labels=new Set([...String(sourceText||'').normalize('NFKC').matchAll(/([\p{L}\p{N}]*\p{Ll}\p{Lu})(?![\p{L}\p{N}.])/gu)].map(m=>m[1].toLowerCase()));
  {const body=doc.body.cloneNode(true);body.querySelectorAll('figure').forEach(node=>node.remove());
    for(const seq of [output,tokens(String(body.textContent||'').replace(/\s+/g,' '))]){
      const at=new Map();seq.forEach((t,i)=>{const f=flat(t);if(f){if(!at.has(f))at.set(f,[]);at.get(f).push(i);}});
      for(let k=0;k<source.length;k++){
        const f=miss[k]&&!labels.has(source[k])?flat(source[k]):'';if(f.length<3||f.length>120)continue;
        const t=source[k],forbid=new Set();for(let c=0,fi=0;c<t.length;c++){if(/[\p{L}\p{N}]/u.test(t[c])){fi++;continue;}if(/\d/.test(t[c-1]||'')&&/\d/.test(t[c+1]||'')&&(t[c]==='.'||t[c]===','&&/^\d{3}(?!\d)/.test(t.slice(c+1))))forbid.add(fi);}
        const prev=k?flat(source[k-1]):'',next=k+1<source.length?flat(source[k+1]):'';
        let done=false;
        for(let len=1;len<f.length&&!done;len++)for(const p of at.get(f.slice(0,len))||[]){
          let s=flat(seq[p]),q=p+1;while(s.length<f.length&&q<seq.length&&!forbid.has(s.length)){const n=flat(seq[q]);if(!n||!f.startsWith(s+n))break;s+=n;q++;}
          if(s!==f||q-p<2)continue;
          const before=p?flat(seq[p-1]):'',after=q<seq.length?flat(seq[q]):'';
          const symBefore=!!(p&&k&&seq[p-1]&&seq[p-1]===source[k-1]);
          const symAfter=!!(q<seq.length&&k+1<source.length&&seq[q]&&seq[q]===source[k+1]);
          if(!(symBefore||symAfter||(before&&(prev===before||before.length>=3&&prev.endsWith(before)))||(after&&(next===after||after.length>=3&&next.startsWith(after)))))continue;
          if(take(seq.slice(p,q))){miss[k]=0;done=true;break;}
        }
      }
    }}
  // A word broken at a line end whose rest the text layer put elsewhere: a column brochure prints "back-" in one
  // place and "ground" (or "tiveabsences", "Controlcides") far away (notifications, 2026-11-02). An unmatched
  // fragment printed with a trailing hyphen pairs with the nearest unmatched token whose whole, start or end
  // completes it into an unclaimed output word; a glued remainder must be an unclaimed output word too.
  {const heads=new Set();for(const m of String(sourceText||'').normalize('NFKC').matchAll(/(\p{L}{2,})-(?=\s|\p{Ll})/gu))heads.add(m[1].toLowerCase());
    const open=[];for(let k=0;k<source.length;k++)if(miss[k]&&/^\p{L}+$/u.test(source[k]))open.push(k);
    for(const k of open.slice(0,200)){
      if(!miss[k]||!heads.has(source[k]))continue;
      const order=open.filter(j=>j!==k&&miss[j]).sort((a,b)=>Math.abs(a-k)-Math.abs(b-k)||b-a).slice(0,200);
      for(const j of order){
        const z=source[j],opts=[[z,'']];for(let c=2;c<=z.length-2;c++)opts.push([z.slice(0,c),z.slice(c)],[z.slice(c),z.slice(0,c)]);
        const hit=opts.find(([y,r])=>(available.get(source[k]+y)||0)>0&&take(r?[source[k]+y,r]:[source[k]+y]));
        if(hit){miss[k]=0;miss[j]=0;break;}
      }
    }}
  // A word the text layer split in two ("charged wit h governance", "Exempt Organiz ations": FPPS audit, IRS letter,
  // 2026-12-16). Two ADJACENT unmatched letter tokens are credited when the output prints them joined as one
  // unclaimed word right beside the same source neighbour.
  {const at=new Map();output.forEach((t,i)=>{if(!at.has(t))at.set(t,[]);at.get(t).push(i);});
    for(let k=0;k+1<source.length;k++){
      if(!miss[k]||!miss[k+1])continue;const a=source[k],b=source[k+1],w=a+b;
      if(!/^\p{L}+$/u.test(a)||!/^\p{L}+$/u.test(b)||w.length<4||!((available.get(w)||0)>0))continue;
      const prev=k?source[k-1]:'',next=k+2<source.length?source[k+2]:'';
      if((at.get(w)||[]).some(p=>(p>0&&prev&&output[p-1]===prev)||(next&&output[p+1]===next))&&take([w])){miss[k]=0;miss[k+1]=0;k++;}
    }}
  // Tracked / letter-spaced typography ("2 0 2 5 - 2 0 2 6", "T o p 1 0 M o s t S p o k e n",
  // "A l l l e a r n e r s w i l l b e f u l l y p r e p a r e d...") splits words into single-character
  // tokens in PDF text layers. Credit a tracked run ONLY when concatenating its characters matches an exact
  // contiguous sequence of currently-unclaimed real words in the output HTML (tamper-proof: any dropped or
  // changed word inside the tracked span leaves the run unmatched and fails closed).
  {
    const outFlat=output.map(flat);
    const isRunTok=t=>/^[\p{L}\p{N}]{1,2}$/u.test(t)||t==='-';
    for(let i=0;i<source.length;){
      if(!isRunTok(source[i])||source[i]==='-'){i++;continue;}
      let j=i,singleCnt=0,alnumCnt=0,missCnt=0;
      while(j<source.length&&isRunTok(source[j])){
        const f=flat(source[j]);
        if(f){alnumCnt++;if(f.length===1)singleCnt++;}
        if(miss[j])missCnt++;
        j++;
      }
      while(j>i&&!flat(source[j-1]))j--;
      if(singleCnt>=3&&missCnt>=2&&alnumCnt>0&&(singleCnt/alnumCnt)>=0.7){
        const flatRun=source.slice(i,j).map(flat).join('');
        if(flatRun.length>=3){
          const refunded=[];
          for(let k=i;k<j;k++){
            if(!miss[k]&&!sourceMarkerCredits.has(k)&&!sourceUrlCredits.has(k)){
              available.set(source[k],(available.get(source[k])||0)+1);
              refunded.push(source[k]);
            }
          }
          let matched=false;
          for(let p=0;p<output.length&&!matched;p++){
            if(!outFlat[p]||!flatRun.startsWith(outFlat[p]))continue;
            let acc=outFlat[p],q=p+1;
            while(acc.length<flatRun.length&&q<output.length){
              if(!outFlat[q]){q++;continue;}
              if(!flatRun.startsWith(acc+outFlat[q]))break;
              acc+=outFlat[q];q++;
            }
            if(acc===flatRun&&take(output.slice(p,q))){
              for(let k=i;k<j;k++)miss[k]=0;
              matched=true;
            }
          }
          // A run the layout interleaves with other text ("t o o u r g u e s t" then a column's "2 0 2 2": FPPS
          // fellowship booklet, 2026-12-15) may match as consecutive pieces, each a contiguous stretch of whole
          // output words of 4+ characters, using every character of the run.
          if(!matched){
            const pieces=[];let pos=0;
            while(pos<flatRun.length){
              let best=null;
              for(let p=0;p<output.length;p++){
                if(!outFlat[p]||!flatRun.startsWith(outFlat[p],pos))continue;
                let acc=outFlat[p],q=p+1;
                while(pos+acc.length<flatRun.length&&q<output.length){
                  if(!outFlat[q]){q++;continue;}
                  if(!flatRun.startsWith(acc+outFlat[q],pos))break;
                  acc+=outFlat[q];q++;
                }
                if(!best||acc.length>best.len)best={p,q,len:acc.length};
              }
              if(!best||best.len<4)break;
              pieces.push(...output.slice(best.p,best.q));pos+=best.len;
            }
            if(pos===flatRun.length&&take(pieces)){for(let k=i;k<j;k++)miss[k]=0;matched=true;}
          }
          if(!matched){
            for(const tok of refunded)available.set(tok,(available.get(tok)||0)-1);
          }
        }
      }
      i=Math.max(i+1,j);
    }
    // Any single-char tokens refunded back into `available` by a confirmed tracked run (e.g. "2" in "2 0 2 5"
    // that had previously stolen "District 2"'s "2") can now satisfy the genuine unmatched occurrences.
    for(let k=0;k<source.length;k++){
      if(!miss[k])continue;
      const cnt=available.get(source[k])||0;
      if(cnt){available.set(source[k],cnt-1);miss[k]=0;}
    }
  }
  // A display heading the text layer cuts apart ("Many t" / "hanks to o" / "ur Generous Donors" read around a donor list;
  // a spread title cut at the gutter, "Public Sc" / "chools": FPPS annual reports, 2026-12-16). An unmatched piece joins
  // an earlier piece (at most 800 tokens back, about a dense page) only when the output has an unclaimed copy of the joined word; a letter
  // repeated at the seam counts once. A one-letter piece the count already matched gives its copy back. Display type only:
  // the joined word must be in an output heading (body text keeps "back" + "ground" apart without a hyphen).
  let splitWordsCredited=0;
  {const word=/^\p{L}+$/u;let refunded=false;const inHeading=new Set(tokens([...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h=>h.textContent).join(' ')));
    for(let k=0;k<source.length;k++){
      if(!miss[k]||!/^\p{L}{2,}$/u.test(source[k]))continue;const f=source[k];
      for(let b=k-1;b>=Math.max(0,k-800);b--){
        const l=source[b];if(!word.test(l)||(!miss[b]&&l.length!==1))continue;
        const hit=[l+f,...(l.slice(-1)===f[0]?[l+f.slice(1)]:[])].find(c=>(available.get(c)||0)>0&&inHeading.has(c));
        if(!hit)continue;
        available.set(hit,available.get(hit)-1);
        if(!miss[b]){available.set(l,(available.get(l)||0)+1);refunded=true;}else splitWordsCredited++;
        miss[k]=0;miss[b]=0;splitWordsCredited++;break;
      }
    }
    if(refunded)for(let k=0;k<source.length;k++){if(!miss[k])continue;const cnt=available.get(source[k])||0;if(cnt){available.set(source[k],cnt-1);miss[k]=0;}}
  }
  // Broken Word/Calibri ligature ToUnicode CMaps in born-digital PDF text layers (e.g., pdf.js decoding
  // "ti" as space/control or "v", "tt" as "w", "tf" as "g", "ft" as "l", "tti" as "s": "classifica on",
  // "classificavon", "hwps", "plagorms", "bewer", "alerward", "permisng"). Credited 1-to-1 ONLY when:
  // (1) extraction is a PDF text layer, (2) every source piece is purely alphabetic (NEVER digits/units),
  // (3) expanding known ligature corruptions yields an EXACT currently-unclaimed output word in `available`
  // sitting beside a matching source neighbor, and (4) that output word is deducted once from `available`.
  let ligatureCmapCredited=0;
  if(method==='pdfjs'||method==='pdf-text-layer'){
    const alpha=/^\p{L}+$/u;
    const outAt=new Map();
    output.forEach((t,idx)=>{if(!outAt.has(t))outAt.set(t,[]);outAt.get(t).push(idx);});
    const resolved=source.slice();
    const neighborOk=(cand,startIdx,endIdx)=>{
      const prev=startIdx>0?resolved[startIdx-1]:'';
      const next=endIdx+1<source.length?resolved[endIdx+1]:'';
      if(!prev&&!next)return true;
      if((outAt.get(cand)||[]).some(p=>(prev&&p>0&&output[p-1]===prev)||(next&&p+1<output.length&&output[p+1]===next)))return true;
      // When both immediate neighbors are also unmatched (e.g., consecutive broken-ligature words),
      // allow unambiguous >= 6-char alphabetic repairs backed by an exact unclaimed word in `available`.
      const prevMiss=startIdx>0&&miss[startIdx-1]===1;
      const nextMiss=endIdx+1<source.length&&miss[endIdx+1]===1;
      return cand.length>=6&&(prevMiss||nextMiss);
    };
    const expandGlyphs=str=>{
      const subs=[['v','ti'],['w','tt'],['g','tf'],['l','ft'],['s','tti']];
      const out=new Set([str]);
      for(const [bad,good] of subs){
        const cur=[...out];
        for(const s of cur){
          let pos=s.indexOf(bad);
          let guard=0;
          while(pos!==-1&&guard<4){
            out.add(s.slice(0,pos)+good+s.slice(pos+bad.length));
            pos=s.indexOf(bad,pos+1);guard++;
          }
          if(s.includes(bad))out.add(s.split(bad).join(good));
        }
      }
      return [...out];
    };
    const dropLigs=['ti','fi','fl','ff','ffi','ffl','tt','ft','tf','titi'];
    const claimCand=(cands,startIdx,endIdx)=>{
      for(const cand of cands){
        if((available.get(cand)||0)>0&&neighborOk(cand,startIdx,endIdx)){
          available.set(cand,available.get(cand)-1);
          for(let m=startIdx;m<=endIdx;m++){
            if(miss[m]){miss[m]=0;ligatureCmapCredited++;}
            resolved[m]=cand;
          }
          return true;
        }
      }
      return false;
    };
    // Pass 1: 3-piece and 2-piece split words where a dropped ligature broke one word into adjacent tokens
    // (e.g., "iden" + "fica" + "on" -> "identification", "classifica" + "on" -> "classification",
    // "awen" + "on" -> "attention").
    for(let k=0;k<source.length;k++){
      if(!miss[k]||!alpha.test(source[k]))continue;
      if(k+2<source.length&&miss[k+1]&&miss[k+2]&&alpha.test(source[k+1])&&alpha.test(source[k+2])){
        const a=source[k],b=source[k+1],c=source[k+2];
        const cands=[];
        for(const lig of ['ti','fi','fl','tt']){
          cands.push(a+lig+b+lig+c, a+lig+b+c, a+b+lig+c);
        }
        if(claimCand(cands,k,k+2)){k+=2;continue;}
      }
      if(k+1<source.length&&miss[k+1]&&alpha.test(source[k+1])){
        const a=source[k],b=source[k+1];
        const cands=[];
        for(const aVar of expandGlyphs(a)){
          for(const lig of dropLigs)cands.push(aVar+lig+b);
        }
        if(claimCand(cands,k,k+1)){k++;continue;}
      }
    }
    // Pass 2: single unmatched alphabetic tokens with either a garbled ligature glyph ("classificavon",
    // "hwps", "plagorms", "bewer", "sil", "alerward", "permisng") or a leading/trailing dropped ligature
    // ("me" -> "time", "e" -> "tie", "re" -> "entire").
    for(let k=0;k<source.length;k++){
      if(!miss[k]||!alpha.test(source[k]))continue;
      const tok=source[k];
      const cands=new Set();
      for(const v of expandGlyphs(tok)){if(v!==tok)cands.add(v);}
      for(const lig of ['ti','fi','fl','ff','tt','ft']){
        cands.add(lig+tok);
        cands.add(tok+lig);
      }
      claimCand([...cands],k,k);
    }
  }
  // Curved-arc / rotated vector diagram letters (e.g., Illustrator text-on-a-circle where pdf.js extracts
  // individual rotated characters out of linear reading order: "i a n c n g A c a d e m i h c n E").
  // Credited ONLY when: (1) output HTML carries a described <figure> (alt >= 20 chars), (2) the cluster has
  // >= 8 unmatched single-letter alphabetic tokens (NEVER digits, NEVER multi-letter words), and (3) the
  // cluster's exact letter multiset is a strict subset of the described figure's letter pool (deducted once).
  if(figureLetterPool.size){
    const isUnmatchedSingleLetter=idx=>idx>=0&&idx<source.length&&miss[idx]===1&&/^\p{L}$/u.test(source[idx]);
    for(let i=0;i<source.length;){
      if(!isUnmatchedSingleLetter(i)){i++;continue;}
      const clusterIdxs=[i];
      let j=i+1,gap=0,badUnmatched=false;
      while(j<source.length){
        if(isUnmatchedSingleLetter(j)){clusterIdxs.push(j);gap=0;j++;continue;}
        // Allow small spans (<= 5 tokens) of already-matched center text (e.g., "Keeping Equity at the Center")
        // or punctuation inside a circular diagram ring, but break if any unmatched multi-letter word or digit sits inside.
        if(miss[j]===0&&gap<5){gap++;j++;continue;}
        if(miss[j]===1&&!/^\p{L}$/u.test(source[j])){
          // Stop cluster before an unmatched word/digit so real missing words or numbers are never absorbed.
          break;
        }
        break;
      }
      if(!badUnmatched&&clusterIdxs.length>=8){
        const need=new Map();
        for(const idx of clusterIdxs){
          const ch=source[idx].toLowerCase();
          need.set(ch,(need.get(ch)||0)+1);
        }
        let ok=true;
        for(const [ch,n] of need){if((figureLetterPool.get(ch)||0)<n){ok=false;break;}}
        if(ok){
          for(const [ch,n] of need)figureLetterPool.set(ch,figureLetterPool.get(ch)-n);
          for(const idx of clusterIdxs){miss[idx]=0;figureWordsCredited++;}
        }
      }
      i=Math.max(i+1,j);
    }
  }
  let missingTokens=0,missingPassageCount=0;const missingPassages=[];let sourceUnit=0;
  // The unmatched words themselves, so a person can search for them: token offsets meant nothing to a
  // teacher (SIE 515 syllabus: 4 "missing" tokens, all a raised "2nd"/"3rd", 2026-10-26). Up to 25 distinct.
  const missingWordCounts=new Map();
  // Bounded chunks give callers source locations even when extraction flattened paragraphs.
  for(let at=0;at<source.length;at+=40){sourceUnit++;let missing=0;for(let offset=0;offset<Math.min(40,source.length-at);offset++){if(!miss[at+offset])continue;const token=source[at+offset];{missing++;if(missingWordCounts.size<200||missingWordCounts.has(token))missingWordCounts.set(token,(missingWordCounts.get(token)||0)+1);}}
    missingTokens+=missing;if(missing)missingPassageCount++;if(missing&&missingPassages.length<50)missingPassages.push({sourceUnit,startToken:at,expectedTokens:Math.min(40,source.length-at),missingTokens:missing});
  }
  const pageList=Array.isArray(pages)?pages:null;
  const pageIds=items=>Array.isArray(items)?items.slice(0,100).map(item=>typeof item==='number'?item:item?.pageNum??item?.page??null).filter(value=>Number.isSafeInteger(value)&&value>0):[];
  const extraction={method:method||'unknown',pagesExamined:pageList?pageList.length:null,emptyPageCandidates:pageList?pageList.filter(page=>!String(page?.text||'').trim()).length:null,pageErrorCount:Array.isArray(pageErrors)?pageErrors.length:null,lowConfidencePageCount:Array.isArray(lowConfidencePages)?lowConfidencePages.length:null,errorPages:pageIds(pageErrors),lowConfidencePages:pageIds(lowConfidencePages)};
  // Word occurrences can all match after a sign moves. Keep the literal recall
  // count intact while carrying the pipeline's numeric review into this status.
  const reviewRequired=relationshipReviewRequired===true||numericReviewRequired===true||!source.length||missingTokens>0||(extraction.pageErrorCount||0)>0||(extraction.lowConfidencePageCount||0)>0;
  const cleanNumericLosses=Array.isArray(numericLosses)?numericLosses.map(v=>String(v||'').trim()).filter(Boolean).slice(0,25):[];
  return {status:!source.length?'unavailable':reviewRequired?'review_required':'matched',reviewRequired,...(relationshipReviewRequired===true?{relationshipReviewRequired:true}:{}),...(numericReviewRequired===true?{numericReviewRequired:true}:{}),...(cleanNumericLosses.length?{missingNumbers:cleanNumericLosses}:{}),method:'normalized-token-occurrence-check',sourceTokens:source.length,outputTokens:output.length+sourceMarkerCredits.size,matchedTokens:source.length-missingTokens,missingTokens,tokenRecall:source.length?Math.round((source.length-missingTokens)/source.length*10000)/10000:null,missingPassages,missingPassagesTruncated:Math.max(0,missingPassageCount-50),missingWords:[...missingWordCounts].map(([word,count])=>({word,count})),...(figureWordsCredited?{figureWordsCredited}:{}),...(splitWordsCredited?{splitWordsCredited}:{}),...(furnitureWordsCredited?{furnitureWordsCredited}:{}),...(correctionWordsCredited?{correctionWordsCredited}:{}),...(preservedHrefUrlsCount?{preservedHrefUrlsCount}:{}),...(arabicVisualOrderCredited?{arabicVisualOrderCredited}:{}),...(ligatureCmapCredited?{ligatureCmapCredited}:{}),extraction,scope:{pageRange:pageRange||null,wholeDocument:!pageRange},note:'Compares extracted source token occurrences with HTML. Missing tokens can reflect omissions or rewording and require review. A match does not establish reading order, semantic fidelity, correct OCR or visual coverage. Empty page candidates may be intentionally blank.'};
}
/**
 * Sanitize Piper .onnx.json voice configs for native piper.exe compatibility.
 * Newer Hugging Face Piper voice configs (e.g., Arabic, French) include multi-codepoint
 * phoneme keys (aɪ, aʊ, ɔɪ, eɪ, oʊ) that crash piper.exe 2023.11.14-2.
 */
function sanitizePiperVoiceConfigJson(configOrJson) {
  const safeReviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
  const isString = typeof configOrJson === 'string';
  const cfg = isString ? JSON.parse(configOrJson, safeReviver) : JSON.parse(JSON.stringify(configOrJson || {}), safeReviver);
  let removedKeys = [];
  if (cfg && cfg.phoneme_id_map && typeof cfg.phoneme_id_map === 'object') {
    const cleaned = {};
    for (const [k, v] of Object.entries(cfg.phoneme_id_map)) {
      if ([...k].length > 1) {
        removedKeys.push(k);
      } else {
        cleaned[k] = v;
      }
    }
    cfg.phoneme_id_map = cleaned;
  }
  return {
    config: cfg,
    json: JSON.stringify(cfg),
    removedKeys,
    modified: removedKeys.length > 0,
  };
}

function xmlEscapeSsml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const STARTER_EDU_STEM_LEXICONS = Object.freeze({
  en: Object.freeze({
    IEP: 'I E P',
    FAPE: 'F A P E',
    LRE: 'L R E',
    FERPA: 'FER-puh',
    IDEA: 'I D E A',
    MTSS: 'M T S S',
    PBIS: 'P B I S',
    ESSA: 'ESS-uh',
    'PDF/UA': 'P D F U A',
    WCAG: 'W C A G',
    ADA: 'A D A',
    STEM: 'stem',
  }),
});

/**
 * Return an opt-in starter pronunciation lexicon for common U.S. education &
 * accessibility acronyms. Returns a fresh shallow object for supported base
 * languages ('en') and {} for unsupported languages. Never applied automatically.
 */
const MAINE_K12_ADA_LEXICONS = Object.freeze({
  en: Object.freeze({
    ...STARTER_EDU_STEM_LEXICONS.en,
    FERPA: 'FER-puh',
    'PDF/UA': 'P D F U A',
    PPS: 'P P S',
    USM: 'U S M',
    SMCC: 'S M C C',
    MECDHH: 'M E C D H H',
    GBSD: 'G B S D',
    FPAE: 'F P A E',
    FPPS: 'F P P S',
    Deering: 'DEER-ing',
    Casco: 'KAS-koh',
    Kennebec: 'KEN-uh-bek',
    Presumpscot: 'pri-SUMP-skut',
    'Peaks Island': 'PEEKS Island',
    Lyseth: 'LY-seth',
    Reiche: 'RY-kee',
  }),
});

function getDefaultAcronymAndPlaceLexicon(lang = 'en') {
  const base = String(lang == null ? 'en' : lang).trim().toLowerCase().split(/[-_]/)[0];
  const preset = Object.prototype.hasOwnProperty.call(MAINE_K12_ADA_LEXICONS, base)
    ? MAINE_K12_ADA_LEXICONS[base]
    : null;
  return preset ? { ...preset } : {};
}

function getStarterEduStemLexicon(lang = 'en') {
  const base = String(lang == null ? 'en' : lang).trim().toLowerCase().split(/[-_]/)[0];
  const preset = Object.prototype.hasOwnProperty.call(STARTER_EDU_STEM_LEXICONS, base)
    ? STARTER_EDU_STEM_LEXICONS[base]
    : null;
  return preset ? { ...preset } : {};
}

/**
 * Apply an opt-in pronunciation lexicon (plain-text alias substitutions) to narration text.
 * Accepts either a plain object `{ "IEP": "I E P" }` or array of `{ term, alias, ipa, caseSensitive }`.
 * Longest terms match first with word boundaries so partial words are never mangled.
 */
function applyPronunciationLexicon(text, lexicon, { mode = 'plain' } = {}) {
  const raw = String(text == null ? '' : text);
  const escapeOut = (s) => (mode === 'ssml' ? xmlEscapeSsml(s) : s);
  if (!lexicon || typeof lexicon !== 'object') return { text: escapeOut(raw), replacements: 0 };
  const rawEntries = Array.isArray(lexicon)
    ? lexicon
      .filter((e) => e && typeof e.term === 'string' && e.term.trim())
      .map((e) => ({ ...e, term: e.term.trim() }))
    : Object.entries(lexicon)
      .filter(([k]) => typeof k === 'string' && k.trim() && k !== '__proto__' && k !== 'constructor' && k !== 'prototype')
      .map(([term, alias]) => (
        typeof alias === 'object' && alias !== null
          ? { ...alias, term: term.trim() }
          : { term: term.trim(), alias: String(alias) }
      ));
  if (!rawEntries.length) return { text: escapeOut(raw), replacements: 0 };

  // Sort longest terms first and compile ONE single-pass regex over the raw unescaped text so
  // previously emitted SSML tags/attributes and XML entities can never be re-matched or corrupted.
  const entries = rawEntries.slice().sort((a, b) => b.term.length - a.term.length);
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = entries.map((e) => escRe(e.term)).join('|');
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${pattern})(?![\\p{L}\\p{N}])`, 'giu');
  const lowerLookup = new Map();
  for (const e of entries) {
    const lk = e.term.toLowerCase();
    if (!lowerLookup.has(lk)) lowerLookup.set(lk, []);
    lowerLookup.get(lk).push(e);
  }

  let replacements = 0;
  let result = '';
  let lastIdx = 0;
  let m;
  while ((m = re.exec(raw)) !== null) {
    if (m.index > lastIdx) result += escapeOut(raw.slice(lastIdx, m.index));
    const matched = m[0];
    const candidates = lowerLookup.get(matched.toLowerCase()) || [];
    const entry = candidates.find((e) => (e.caseSensitive ? matched === e.term : true)) || null;
    if (!entry) {
      result += escapeOut(matched);
    } else if (mode === 'ssml') {
      if (typeof entry.ipa === 'string' && entry.ipa.length) {
        replacements += 1;
        result += `<phoneme alphabet="ipa" ph="${xmlEscapeSsml(entry.ipa)}">${xmlEscapeSsml(matched)}</phoneme>`;
      } else if (entry.alias !== undefined && entry.alias !== null && String(entry.alias).length) {
        replacements += 1;
        result += `<sub alias="${xmlEscapeSsml(entry.alias)}">${xmlEscapeSsml(matched)}</sub>`;
      } else {
        result += xmlEscapeSsml(matched);
      }
    } else if (entry.alias !== undefined && entry.alias !== null) {
      const aliasStr = String(entry.alias);
      if (aliasStr !== matched) replacements += 1;
      result += aliasStr;
    } else {
      result += matched;
    }
    lastIdx = m.index + matched.length;
    if (matched.length === 0) re.lastIndex += 1;
  }
  if (lastIdx < raw.length) result += escapeOut(raw.slice(lastIdx));
  return { text: result, replacements };
}

/**
 * Build a safe W3C SSML 1.1 document fragment from narration segments with optional
 * custom pronunciation lexicon, per-segment xml:lang tags, and configurable break pauses.
 */
function buildSsmlSnippet(segments, { lang = 'en-US', lexicon = null, pauseMs = 350 } = {}) {
  let safeLang = 'en-US';
  if (lang && lang !== 'auto') {
    safeLang = normalizeLanguage(lang);
  }
  const presetLexCache = new Map();
  const resolveLexiconForLang = (segLang) => {
    if (lexicon !== 'edu-stem' && lexicon !== 'maine-k12-ada') return lexicon;
    const key = String(segLang || safeLang).toLowerCase();
    if (presetLexCache.has(key)) return presetLexCache.get(key);
    const resolved = lexicon === 'edu-stem'
      ? Object.entries(getStarterEduStemLexicon(segLang)).map(([term, alias]) => ({ term, alias, caseSensitive: true }))
      : Object.entries(getDefaultAcronymAndPlaceLexicon(segLang)).map(([term, alias]) => ({ term, alias, caseSensitive: /^[A-Z/]+$/.test(term) }));
    presetLexCache.set(key, resolved);
    return resolved;
  };
  const clampedPause = Math.max(0, Math.min(3000, Math.round(Number(pauseMs) || 0)));
  const body = (Array.isArray(segments) ? segments : [])
    .filter((s) => s && String(s.text || '').trim())
    .map((s) => {
      let segLang = safeLang;
      if (s.language) {
        try {
          const parsedLang = normalizeLanguage(s.language);
          if (parsedLang && parsedLang !== 'auto') segLang = parsedLang;
        } catch (_) {
          segLang = safeLang;
        }
      }
      const segLexicon = resolveLexiconForLang(segLang);
      const applied = applyPronunciationLexicon(String(s.text).trim(), segLexicon, { mode: 'ssml' });
      const langOpen = segLang && segLang !== safeLang ? `<lang xml:lang="${xmlEscapeSsml(segLang)}">` : '';
      const langClose = langOpen ? '</lang>' : '';
      const pause = clampedPause > 0 ? `<break time="${clampedPause}ms"/>` : '';
      return `  <s>${langOpen}${applied.text}${langClose}</s>${pause}`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<speak version="1.1" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${xmlEscapeSsml(safeLang)}">\n${body}\n</speak>\n`;
}

module.exports={assessSourceCoverage,LABELS,CLOUD_LABELS,ALL_LABELS,normalizeLanguage,voiceCatalog,selectVoice,planDocument,routePlan,kokoroVoiceIds,sanitizePiperVoiceConfigJson,getStarterEduStemLexicon,getDefaultAcronymAndPlaceLexicon,applyPronunciationLexicon,buildSsmlSnippet};
