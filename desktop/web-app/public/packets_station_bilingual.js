// Shared-Device Station Kiosk helpers and Zero-AI Bilingual / Home-Language Bridge
// for AlloFlow Packets (offline-first, connect-src 'none', DOM-built nodes only, zero AI).
// One plain script for browser pages (window.AlloPacketStationBilingual) and Node (module.exports).
(function (root) {
  'use strict';

  var STATION_MAX_QUEUE = 15;

  var STATION_LABELS = {
    station_next_student: 'Ready for next student',
    station_cleared: 'Ready for the next student. Previous answers were cleared from this screen.',
    station_queued_note: 'Results sealed into the station deck ({n} ready for teacher).',
    station_full_note: 'Station deck is full ({max} ready). Ask your teacher to scan and clear the deck before the next student.',
    station_deck_button: 'Teacher Station Deck ({n} ready)',
    station_deck_title: 'Teacher Station Deck',
    station_deck_empty: 'No sealed student results in the station deck yet.',
    station_deck_item: 'Student {n} of {total} · {label}',
    station_deck_prev: 'Previous',
    station_deck_next: 'Next',
    station_deck_clear: 'Clear deck',
    station_deck_cleared: 'Station deck cleared.',
    station_deck_hide: 'Hide deck',
    station_deck_note: 'Kept in tab memory only, never saved to browser storage. Closing this tab clears the deck.',
    station_teacher_fold: 'For the teacher',
    station_about: 'Shared-device station mode: clears each student session for the next student without reloading and holds up to {max} encrypted QR codes in tab memory only (never in browser storage).',
  };

  var STATION_CSS = [
    '.station-bar{margin:14px 0 6px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px}',
    '.station-note{margin:6px 0;text-align:center;font-size:.92rem}',
    '.station-deck-wrap{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}',
    '.station-deck-panel{margin-top:10px;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--soft);text-align:center}',
    '.station-deck-head{margin:0 0 8px;font-weight:700;font-size:1rem}',
    '.station-deck-nav{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}',
    '.station-start-fold{margin-top:14px;border-top:1px solid var(--line);padding-top:4px}',
    '.station-start-fold summary{cursor:pointer;padding:10px 0;font-weight:700;color:var(--ink)}',
    '@media (forced-colors:active){.station-deck-panel{border:2px solid CanvasText}}',
  ].join('\n');

  var BILINGUAL_CSS = [
    '.bi-bar{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;margin-inline-end:auto}',
    '.bi-btn{min-height:44px;min-width:44px;padding:6px 12px;font-size:.9rem;border-radius:999px;border:2px solid var(--line);background:var(--card);color:var(--ink)}',
    '.bi-btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '.bi-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.bi-banner{margin:0 0 12px;padding:12px 14px;border:1px solid var(--line);border-inline-start:4px solid var(--accent);border-radius:12px;background:var(--soft)}',
    '.bi-banner[dir=rtl],.bi-glossary[dir=rtl],.bi-family[dir=rtl]{text-align:right}',
    '.bi-head{margin:0 0 4px;font-size:.86rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.03em}',
    '.bi-text{margin:0;font-size:1rem;line-height:1.45}',
    '.bi-chips{display:flex;flex-wrap:wrap;gap:6px 10px;margin:8px 0 0;padding:0;list-style:none;font-size:.88rem}',
    '.bi-chips li{padding:3px 9px;border-radius:8px;background:var(--card);border:1px solid var(--line)}',
    '.bi-glossary{margin:0 0 12px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}',
    '.bi-gloss-list{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px}',
    '.bi-gloss-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:6px 10px;border-radius:8px;background:var(--soft)}',
    '.bi-gloss-en{font-weight:700}',
    '.bi-family{margin:12px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--soft)}',
    '.bi-family summary{cursor:pointer;min-height:44px;padding:4px 0;font-weight:700}',
    '.bi-family p{margin:6px 0 0;font-size:.95rem;line-height:1.5}',
    'button[data-bi-label]::after,summary[data-bi-label]::after,label[data-bi-label]::after,.lt-l[data-bi-label]::after,.lt-h[data-bi-label]::after{content:attr(data-bi-label);display:block;font-size:.78em;font-weight:500;opacity:.92;line-height:1.25;margin-top:2px}',
    'button[data-bi-dir=rtl]::after,summary[data-bi-dir=rtl]::after,label[data-bi-dir=rtl]::after,.lt-l[data-bi-dir=rtl]::after,.lt-h[data-bi-dir=rtl]::after{direction:rtl;unicode-bidi:isolate}',
    '@media (max-width:480px){[data-step] .lt-bar:has(.bi-bar){margin:0 0 8px}[data-step] #app:has(.bi-bar)>h2:first-child{padding-inline-end:0;min-height:0}}',
    '@media (forced-colors:active){.bi-btn[aria-pressed=true]{outline:3px solid Highlight}.bi-banner,.bi-glossary,.bi-family{border:1px solid CanvasText}}',
    '@media print{.bi-bar{display:none!important}}',
  ].join('\n');

  // Fourteen curated static home-language packs (zero live translation, zero AI, zero network). The first ten match L1 phonology coverage; Lingala, Kinyarwanda, Kirundi and Pashto have no phonology notes yet.
  var LANGUAGES = {
    es: {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Espa\u00f1ol',
      dir: 'ltr',
      strings: {
        toggle_label: 'Idioma del hogar',
        english_only: 'Solo ingl\u00e9s',
        directions_heading: 'Instrucciones (Espa\u00f1ol)',
        intro: 'Escucha o lee con atenci\u00f3n y responde cada pregunta. Puedes tomar tu tiempo y volver a intentarlo.',
        learner_label: 'Tu nombre o nombre clave',
        pick_adjective: 'Elige un adjetivo',
        pick_animal: 'Elige un animal',
        type_name_instead: 'Escribir un nombre',
        pick_code_instead: 'Elegir un nombre clave',
        start: 'Comenzar',
        continue: 'Continuar',
        next: 'Siguiente',
        finish: 'Ver mis resultados',
        save_work: 'Guardar mi trabajo',
        try_again: 'Casi. Revisa o escucha de nuevo e int\u00e9ntalo una vez m\u00e1s.',
        correct: '\u00a1S\u00ed! Eso es correcto.',
        missed: 'Aqu\u00ed est\u00e1 la respuesta.',
        done_title: '\u00a1Terminaste!',
        done_last_step: '\u00daltimo paso: guarda tu trabajo para tu maestro o maestra.',
        station_next: 'Listo para el siguiente estudiante',
        hint_heading: 'Pista y ejemplo paso a paso',
        stretch_button: 'Probar un reto extra',
        glossary_heading: 'Ayuda con palabras',
        family_note_heading: 'Nota para la familia',
        family_note: 'Esta actividad funciona completamente sin internet, sin cuenta y sin inteligencia artificial. Su hijo o hija puede tomar su tiempo y usar las herramientas de lectura (Aa). Al terminar, presione "Guardar mi trabajo" o muestre el c\u00f3digo QR sellado al docente.',
        offline_badge: 'Sin internet \u00b7 Sin cuenta \u00b7 Sin IA',
        check: 'Revisar',
        skip: 'Saltar',
        reading_tools: 'Herramientas de lectura',
        start_over: 'Empezar de nuevo',
        back: 'Atr\u00e1s',
        clear: 'Borrar',
        reset: 'Reiniciar',
        show_hint: 'Ver pista',
        done: 'Listo',
        close: 'Cerrar',
        show_teacher: 'Mostrar al docente',
        tools_size: 'Tama\u00f1o de texto',
        tools_colors: 'Colores',
        tools_spacing: 'Espaciado',
        tools_font: 'Tipo de letra',
        tools_focus: 'Enfoque de lectura',
        tools_lens: 'Lupa',
        tools_speed: 'Velocidad de voz',
        tools_motion: 'Movimiento',
        tools_normal: 'Normal',
        tools_larger: 'M\u00e1s grande',
        tools_largest: 'Muy grande',
        tools_high_contrast: 'Alto contraste',
        tools_soft: 'Suave',
        tools_dark: 'Oscuro',
        tools_wider: 'M\u00e1s amplio',
        tools_off: 'Desactivado',
        tools_on: 'Activado',
        tools_ruler: 'Regla',
        tools_slower: 'M\u00e1s lento',
        tools_faster: 'M\u00e1s r\u00e1pido',
        about_file: 'Acerca de este archivo',
        keep_results: 'Conservar mis resultados',
        switch_pathway: 'Cambiar opci\u00f3n',
        print: 'Imprimir',
        undo: 'Deshacer',
        hide_hint: 'Ocultar pista',
        speak_sentence: 'Leer oraci\u00f3n',
        backspace: 'Borrar \u00faltima',
        start_timer: 'Iniciar temporizador',
        show_worked_example: 'Ver ejemplo paso a paso',
        hide_worked_example: 'Ocultar ejemplo',
        read_aloud: 'Leer en voz alta',
      },
    },
    pt: {
      code: 'pt',
      name: 'Portuguese',
      nativeName: 'Portugu\u00eas',
      dir: 'ltr',
      strings: {
        toggle_label: 'Idioma de casa',
        english_only: 'Somente ingl\u00eas',
        directions_heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)',
        intro: 'Ou\u00e7a ou leia com aten\u00e7\u00e3o e responda a cada pergunta. Voc\u00ea pode levar o tempo que precisar e tentar novamente.',
        learner_label: 'Seu nome ou c\u00f3digo',
        pick_adjective: 'Escolha um adjetivo',
        pick_animal: 'Escolha um animal',
        type_name_instead: 'Digitar um nome',
        pick_code_instead: 'Escolher um c\u00f3digo',
        start: 'Come\u00e7ar',
        continue: 'Continuar',
        next: 'Pr\u00f3ximo',
        finish: 'Ver meus resultados',
        save_work: 'Salvar meu trabalho',
        try_again: 'Quase l\u00e1. Verifique ou ou\u00e7a novamente e tente mais uma vez.',
        correct: 'Sim! Est\u00e1 correto.',
        missed: 'Aqui est\u00e1 a resposta.',
        done_title: 'Voc\u00ea terminou!',
        done_last_step: '\u00daltimo passo: salve seu trabalho para o professor ou professora.',
        station_next: 'Pronto para o pr\u00f3ximo estudante',
        hint_heading: 'Dica e exemplo passo a passo',
        stretch_button: 'Tentar um desafio extra',
        glossary_heading: 'Ajuda com palavras',
        family_note_heading: 'Nota para a fam\u00edlia',
        family_note: 'Esta atividade funciona totalmente offline, sem internet, sem conta e sem intelig\u00eancia artificial. A crian\u00e7a pode trabalhar no pr\u00f3prio ritmo e usar as ferramentas de leitura (Aa). Ao terminar, toque em "Salvar meu trabalho" ou mostre o c\u00f3digo QR selado ao docente.',
        offline_badge: 'Sem internet \u00b7 Sem conta \u00b7 Sem IA',
        check: 'Verificar',
        skip: 'Pular',
        reading_tools: 'Ferramentas de leitura',
        start_over: 'Recome\u00e7ar',
        back: 'Voltar',
        clear: 'Limpar',
        reset: 'Redefinir',
        show_hint: 'Ver dica',
        done: 'Conclu\u00eddo',
        close: 'Fechar',
        show_teacher: 'Mostrar ao docente',
        tools_size: 'Tamanho do texto',
        tools_colors: 'Cores',
        tools_spacing: 'Espa\u00e7amento',
        tools_font: 'Letras',
        tools_focus: 'Foco de leitura',
        tools_lens: 'Lupa',
        tools_speed: 'Velocidade da voz',
        tools_motion: 'Movimento',
        tools_normal: 'Normal',
        tools_larger: 'Maior',
        tools_largest: 'Bem grande',
        tools_high_contrast: 'Alto contraste',
        tools_soft: 'Suave',
        tools_dark: 'Escuro',
        tools_wider: 'Mais amplo',
        tools_off: 'Desativado',
        tools_on: 'Ativado',
        tools_ruler: 'R\u00e9gua',
        tools_slower: 'Mais devagar',
        tools_faster: 'Mais r\u00e1pido',
        about_file: 'Sobre este arquivo',
        keep_results: 'Manter meus resultados',
        switch_pathway: 'Trocar op\u00e7\u00e3o',
        print: 'Imprimir',
        undo: 'Desfazer',
        hide_hint: 'Ocultar dica',
        speak_sentence: 'Falar frase',
        backspace: 'Apagar \u00faltima',
        start_timer: 'Iniciar temporizador',
        show_worked_example: 'Ver exemplo passo a passo',
        hide_worked_example: 'Ocultar exemplo',
        read_aloud: 'Ler em voz alta',
      },
    },
    fr: {
      code: 'fr',
      name: 'French',
      nativeName: 'Fran\u00e7ais',
      dir: 'ltr',
      strings: {
        toggle_label: 'Langue de la maison',
        english_only: 'Anglais seulement',
        directions_heading: 'Consignes (Fran\u00e7ais)',
        intro: '\u00c9coute ou lis attentivement et r\u00e9ponds \u00e0 chaque question. Tu peux prendre ton temps et r\u00e9essayer.',
        learner_label: 'Ton pr\u00e9nom ou nom de code',
        pick_adjective: 'Choisis un adjectif',
        pick_animal: 'Choisis un animal',
        type_name_instead: '\u00c9crire un pr\u00e9nom',
        pick_code_instead: 'Choisir un nom de code',
        start: 'Commencer',
        continue: 'Continuer',
        next: 'Suivant',
        finish: 'Voir mes r\u00e9sultats',
        save_work: 'Enregistrer mon travail',
        try_again: 'Pas tout \u00e0 fait. V\u00e9rifie ou r\u00e9\u00e9coute et essaie encore une fois.',
        correct: 'Oui ! C\u2019est exact.',
        missed: 'Voici la r\u00e9ponse.',
        done_title: 'Tu as termin\u00e9 !',
        done_last_step: 'Derni\u00e8re \u00e9tape : enregistre ton travail pour ton enseignant.',
        station_next: 'Pr\u00eat pour l\u2019\u00e9l\u00e8ve suivant',
        hint_heading: 'Indice et exemple guid\u00e9',
        stretch_button: 'Essayer un d\u00e9fi suppl\u00e9mentaire',
        glossary_heading: 'Aide aux mots',
        family_note_heading: 'Note pour la famille',
        family_note: 'Cette activit\u00e9 fonctionne enti\u00e8rement hors ligne, sans internet, sans compte et sans intelligence artificielle. Votre enfant peut avancer \u00e0 son rythme et utiliser les outils de lecture (Aa). \u00c0 la fin, appuyez sur \u00ab Enregistrer mon travail \u00bb ou montrez le code QR scell\u00e9 \u00e0 l\u2019enseignant.',
        offline_badge: 'Hors ligne \u00b7 Sans compte \u00b7 Sans IA',
        check: 'V\u00e9rifier',
        skip: 'Passer',
        reading_tools: 'Outils de lecture',
        start_over: 'Recommencer',
        back: 'Retour',
        clear: 'Effacer',
        reset: 'R\u00e9initialiser',
        show_hint: 'Voir un indice',
        done: 'Termin\u00e9',
        close: 'Fermer',
        show_teacher: 'Montrer \u00e0 l\u2019enseignant',
        tools_size: 'Taille du texte',
        tools_colors: 'Couleurs',
        tools_spacing: 'Espacement',
        tools_font: 'Police',
        tools_focus: 'Aide \u00e0 la lecture',
        tools_lens: 'Loupe',
        tools_speed: 'Vitesse de la voix',
        tools_motion: 'Animations',
        tools_normal: 'Normal',
        tools_larger: 'Plus grand',
        tools_largest: 'Tr\u00e8s grand',
        tools_high_contrast: 'Contraste \u00e9lev\u00e9',
        tools_soft: 'Doux',
        tools_dark: 'Sombre',
        tools_wider: 'Plus large',
        tools_off: 'D\u00e9sactiv\u00e9',
        tools_on: 'Activ\u00e9',
        tools_ruler: 'R\u00e8gle',
        tools_slower: 'Plus lent',
        tools_faster: 'Plus rapide',
        about_file: '\u00c0 propos de ce fichier',
        keep_results: 'Garder mes r\u00e9sultats',
        switch_pathway: 'Changer d\u2019option',
        print: 'Imprimer',
        undo: 'Annuler',
        hide_hint: 'Masquer l\u2019indice',
        speak_sentence: 'Lire la phrase',
        backspace: 'Effacer le dernier',
        start_timer: 'Lancer le minuteur',
        show_worked_example: 'Voir un exemple guid\u00e9',
        hide_worked_example: 'Masquer l\u2019exemple',
        read_aloud: 'Lire \u00e0 voix haute',
      },
    },
    ar: {
      code: 'ar',
      name: 'Arabic',
      nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629',
      dir: 'rtl',
      strings: {
        toggle_label: '\u0644\u063a\u0629 \u0627\u0644\u0645\u0646\u0632\u0644',
        english_only: '\u0627\u0644\u0625\u0646\u062c\u0644\u064a\u0632\u064a\u0629 \u0641\u0642\u0637',
        directions_heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)',
        intro: '\u0627\u0633\u062a\u0645\u0639 \u0623\u0648 \u0627\u0642\u0631\u0623 \u0628\u0639\u0646\u0627\u064a\u0629 \u062b\u0645 \u0623\u062c\u0628 \u0639\u0646 \u0643\u0644 \u0633\u0624\u0627\u0644. \u064a\u0645\u0643\u0646\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0643 \u0648\u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.',
        learner_label: '\u0627\u0633\u0645\u0643 \u0623\u0648 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0631\u0645\u0632\u064a',
        pick_adjective: '\u0627\u062e\u062a\u0631 \u0635\u0641\u0629',
        pick_animal: '\u0627\u062e\u062a\u0631 \u062d\u064a\u0648\u0627\u0646\u064b\u0627',
        type_name_instead: '\u0627\u0643\u062a\u0628 \u0627\u0633\u0645\u064b\u0627',
        pick_code_instead: '\u0627\u062e\u062a\u0631 \u0627\u0633\u0645\u064b\u0627 \u0631\u0645\u0632\u064a\u064b\u0627',
        start: '\u0627\u0628\u062f\u0623',
        continue: '\u0645\u062a\u0627\u0628\u0639\u0629',
        next: '\u0627\u0644\u062a\u0627\u0644\u064a',
        finish: '\u0639\u0631\u0636 \u0646\u062a\u0627\u0626\u062c\u064a',
        save_work: '\u062d\u0641\u0638 \u0639\u0645\u0644\u064a',
        try_again: '\u0644\u064a\u0633 \u062a\u0645\u0627\u0645\u064b\u0627. \u062a\u062d\u0642\u0642 \u0623\u0648 \u0627\u0633\u062a\u0645\u0639 \u0645\u062c\u062f\u062f\u064b\u0627 \u0648\u062d\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.',
        correct: '\u0646\u0639\u0645! \u0647\u0630\u0627 \u0635\u062d\u064a\u062d.',
        missed: '\u0647\u0630\u0647 \u0647\u064a \u0627\u0644\u0625\u062c\u0627\u0628\u0629.',
        done_title: '\u0644\u0642\u062f \u0623\u0646\u0647\u064a\u062a!',
        done_last_step: '\u0627\u0644\u062e\u0637\u0648\u0629 \u0627\u0644\u0623\u062e\u064a\u0631\u0629: \u0627\u062d\u0641\u0638 \u0639\u0645\u0644\u0643 \u0644\u0645\u0639\u0644\u0645\u0643.',
        station_next: '\u062c\u0627\u0647\u0632 \u0644\u0644\u0637\u0627\u0644\u0628 \u0627\u0644\u062a\u0627\u0644\u064a',
        hint_heading: '\u062a\u0644\u0645\u064a\u062d \u0648\u0645\u062b\u0627\u0644 \u062e\u0637\u0648\u0629 \u0628\u062e\u0637\u0648\u0629',
        stretch_button: '\u062c\u0631\u0651\u0628 \u062a\u062d\u062f\u064a\u064b\u0627 \u0625\u0636\u0627\u0641\u064a\u064b\u0627',
        glossary_heading: '\u0645\u0633\u0627\u0639\u062f\u0629 \u0627\u0644\u0643\u0644\u0645\u0627\u062a',
        family_note_heading: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0644\u0644\u0623\u0633\u0631\u0629',
        family_note: '\u064a\u0639\u0645\u0644 \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u0641 \u0628\u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a \u0648\u0628\u062f\u0648\u0646 \u062d\u0633\u0627\u0628 \u0648\u0628\u062f\u0648\u0646 \u0630\u0643\u0627\u0621 \u0627\u0635\u0637\u0646\u0627\u0639\u064a. \u064a\u0645\u0643\u0646 \u0644\u0637\u0641\u0644\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0647 \u0648\u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u0623\u062f\u0648\u0627\u062a \u0627\u0644\u0642\u0631\u0627\u0621\u0629 (Aa). \u0639\u0646\u062f \u0627\u0644\u0627\u0646\u062a\u0647\u0627\u0621\u060c \u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u00ab\u062d\u0641\u0638 \u0639\u0645\u0644\u064a\u00bb \u0623\u0648 \u0627\u0639\u0631\u0636 \u0631\u0645\u0632 QR \u0627\u0644\u0645\u062e\u062a\u0648\u0645 \u0644\u0644\u0645\u0639\u0644\u0645.',
        offline_badge: '\u0628\u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a \u00b7 \u0628\u062f\u0648\u0646 \u062d\u0633\u0627\u0628 \u00b7 \u0628\u062f\u0648\u0646 \u0630\u0643\u0627\u0621 \u0627\u0635\u0637\u0646\u0627\u0639\u064a',
        check: '\u062a\u062d\u0642\u0642',
        skip: '\u062a\u062e\u0637\u064a',
        reading_tools: '\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u0642\u0631\u0627\u0621\u0629',
        start_over: '\u0627\u0644\u0628\u062f\u0621 \u0645\u0646 \u062c\u062f\u064a\u062f',
        back: '\u0631\u062c\u0648\u0639',
        clear: '\u0645\u0633\u062d',
        reset: '\u0625\u0639\u0627\u062f\u0629 \u062a\u0639\u064a\u064a\u0646',
        show_hint: '\u0625\u0638\u0647\u0627\u0631 \u062a\u0644\u0645\u064a\u062d',
        done: '\u062a\u0645',
        close: '\u0625\u063a\u0644\u0627\u0642',
        show_teacher: '\u0639\u0631\u0636 \u0639\u0644\u0649 \u0627\u0644\u0645\u0639\u0644\u0645',
        tools_size: '\u062d\u062c\u0645 \u0627\u0644\u0646\u0635',
        tools_colors: '\u0627\u0644\u0623\u0644\u0648\u0627\u0646',
        tools_spacing: '\u0627\u0644\u062a\u0628\u0627\u0639\u062f',
        tools_font: '\u0627\u0644\u062d\u0631\u0648\u0641',
        tools_focus: '\u062a\u0631\u0643\u064a\u0632 \u0627\u0644\u0642\u0631\u0627\u0621\u0629',
        tools_lens: '\u0627\u0644\u0639\u062f\u0633\u0629 \u0627\u0644\u0645\u0643\u0628\u0631\u0629',
        tools_speed: '\u0633\u0631\u0639\u0629 \u0627\u0644\u0635\u0648\u062a',
        tools_motion: '\u0627\u0644\u062d\u0631\u0643\u0629',
        tools_normal: '\u0639\u0627\u062f\u064a',
        tools_larger: '\u0623\u0643\u0628\u0631',
        tools_largest: '\u0623\u0643\u0628\u0631 \u062c\u062f\u064b\u0627',
        tools_high_contrast: '\u062a\u0628\u0627\u064a\u0646 \u0639\u0627\u0644\u064d',
        tools_soft: '\u0647\u0627\u062f\u0626',
        tools_dark: '\u062f\u0627\u0643\u0646',
        tools_wider: '\u0623\u0648\u0633\u0639',
        tools_off: '\u0625\u064a\u0642\u0627\u0641',
        tools_on: '\u062a\u0634\u063a\u064a\u0644',
        tools_ruler: '\u0645\u0633\u0637\u0631\u0629',
        tools_slower: '\u0623\u0628\u0637\u0623',
        tools_faster: '\u0623\u0633\u0631\u0639',
        about_file: '\u062d\u0648\u0644 \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u0641',
        keep_results: '\u0627\u0644\u0627\u062d\u062a\u0641\u0627\u0638 \u0628\u0646\u062a\u0627\u0626\u062c\u064a',
        switch_pathway: '\u062a\u063a\u064a\u064a\u0631 \u0627\u0644\u0645\u0633\u0627\u0631',
        print: '\u0637\u0628\u0627\u0639\u0629',
        undo: '\u062a\u0631\u0627\u062c\u0639',
        hide_hint: '\u0625\u062e\u0641\u0627\u0621 \u0627\u0644\u062a\u0644\u0645\u064a\u062d',
        speak_sentence: '\u0646\u0637\u0642 \u0627\u0644\u062c\u0645\u0644\u0629',
        backspace: '\u062d\u0630\u0641 \u0627\u0644\u0623\u062e\u064a\u0631',
        start_timer: '\u0628\u062f\u0621 \u0627\u0644\u0645\u0624\u0642\u062a',
        show_worked_example: '\u0639\u0631\u0636 \u0645\u062b\u0627\u0644 \u062e\u0637\u0648\u0629 \u0628\u062e\u0637\u0648\u0629',
        hide_worked_example: '\u0625\u062e\u0641\u0627\u0621 \u0627\u0644\u0645\u062b\u0627\u0644',
        read_aloud: '\u0642\u0631\u0627\u0621\u0629 \u0628\u0635\u0648\u062a \u0639\u0627\u0644\u064d',
      },
    },
    vi: {
      code: 'vi',
      name: 'Vietnamese',
      nativeName: 'Ti\u1ebfng Vi\u1ec7t',
      dir: 'ltr',
      strings: {
        toggle_label: 'Ng\u00f4n ng\u1eef gia \u0111\u00ecnh',
        english_only: 'Ch\u1ec9 ti\u1ebfng Anh',
        directions_heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)',
        intro: 'H\u00e3y nghe ho\u1eb7c \u0111\u1ecdc k\u1ef9 v\u00e0 tr\u1ea3 l\u1eddi t\u1eebng c\u00e2u h\u1ecfi. Em c\u00f3 th\u1ec3 l\u00e0m t\u1eeb t\u1eeb v\u00e0 th\u1eed l\u1ea1i.',
        learner_label: 'T\u00ean ho\u1eb7c m\u00e3 t\u00ean c\u1ee7a em',
        pick_adjective: 'Ch\u1ecdn m\u1ed9t t\u00ednh t\u1eeb',
        pick_animal: 'Ch\u1ecdn m\u1ed9t con v\u1eadt',
        type_name_instead: 'G\u00f5 t\u00ean',
        pick_code_instead: 'Ch\u1ecdn m\u00e3 t\u00ean',
        start: 'B\u1eaft \u0111\u1ea7u',
        continue: 'Ti\u1ebfp t\u1ee5c',
        next: 'Ti\u1ebfp theo',
        finish: 'Xem k\u1ebft qu\u1ea3',
        save_work: 'L\u01b0u b\u00e0i l\u00e0m',
        try_again: 'Ch\u01b0a \u0111\u00fang l\u1eafm. H\u00e3y nghe ho\u1eb7c ki\u1ec3m tra l\u1ea1i r\u1ed3i th\u1eed th\u00eam l\u1ea7n n\u1eefa.',
        correct: '\u0110\u00fang r\u1ed3i! R\u1ea5t t\u1ed1t.',
        missed: '\u0110\u00e2y l\u00e0 \u0111\u00e1p \u00e1n.',
        done_title: 'Em \u0111\u00e3 ho\u00e0n th\u00e0nh!',
        done_last_step: 'B\u01b0\u1edbc cu\u1ed1i: l\u01b0u b\u00e0i l\u00e0m \u0111\u1ec3 g\u1eedi th\u1ea7y c\u00f4.',
        station_next: 'S\u1eb5n s\u00e0ng cho h\u1ecdc sinh ti\u1ebfp theo',
        hint_heading: 'G\u1ee3i \u00fd v\u00e0 v\u00ed d\u1ee5 t\u1eebng b\u01b0\u1edbc',
        stretch_button: 'Th\u1eed th\u1eed th\u00e1ch n\u00e2ng cao',
        glossary_heading: 'H\u1ed7 tr\u1ee3 t\u1eeb v\u1ef1ng',
        family_note_heading: 'Ghi ch\u00fa cho gia \u0111\u00ecnh',
        family_note: 'B\u00e0i t\u1eadp n\u00e0y ch\u1ea1y ho\u00e0n to\u00e0n ngo\u1ea1i tuy\u1ebfn, kh\u00f4ng c\u1ea7n internet, kh\u00f4ng c\u1ea7n t\u00e0i kho\u1ea3n v\u00e0 kh\u00f4ng d\u00f9ng AI. Con c\u00f3 th\u1ec3 l\u00e0m theo nh\u1ecbp ri\u00eang v\u00e0 d\u00f9ng c\u00f4ng c\u1ee5 \u0111\u1ecdc (Aa). Khi xong, b\u1ea5m "L\u01b0u b\u00e0i l\u00e0m" ho\u1eb7c \u0111\u01b0a m\u00e3 QR ni\u00eam phong cho gi\u00e1o vi\u00ean.',
        offline_badge: 'Kh\u00f4ng internet \u00b7 Kh\u00f4ng t\u00e0i kho\u1ea3n \u00b7 Kh\u00f4ng AI',
        check: 'Ki\u1ec3m tra',
        skip: 'B\u1ecf qua',
        reading_tools: 'C\u00f4ng c\u1ee5 \u0111\u1ecdc',
        start_over: 'L\u00e0m l\u1ea1i t\u1eeb \u0111\u1ea7u',
        back: 'Quay l\u1ea1i',
        clear: 'X\u00f3a',
        reset: '\u0110\u1eb7t l\u1ea1i',
        show_hint: 'Xem g\u1ee3i \u00fd',
        done: 'Xong',
        close: '\u0110\u00f3ng',
        show_teacher: 'Cho th\u1ea7y c\u00f4 xem',
        tools_size: 'C\u1ee1 ch\u1eef',
        tools_colors: 'M\u00e0u s\u1eafc',
        tools_spacing: 'Gi\u00e3n c\u00e1ch',
        tools_font: 'Ki\u1ec3u ch\u1eef',
        tools_focus: 'T\u1eadp trung \u0111\u1ecdc',
        tools_lens: 'K\u00ednh l\u00fap',
        tools_speed: 'T\u1ed1c \u0111\u1ed9 gi\u1ecdng \u0111\u1ecdc',
        tools_motion: 'Chuy\u1ec3n \u0111\u1ed9ng',
        tools_normal: 'B\u00ecnh th\u01b0\u1eddng',
        tools_larger: 'L\u1edbn h\u01a1n',
        tools_largest: 'R\u1ea5t l\u1edbn',
        tools_high_contrast: 'T\u01b0\u01a1ng ph\u1ea3n cao',
        tools_soft: 'D\u1ecbu m\u1eaft',
        tools_dark: 'T\u1ed1i',
        tools_wider: 'R\u1ed9ng h\u01a1n',
        tools_off: 'T\u1eaft',
        tools_on: 'B\u1eadt',
        tools_ruler: 'Th\u01b0\u1edbc \u0111\u1ecdc',
        tools_slower: 'Ch\u1eadm h\u01a1n',
        tools_faster: 'Nhanh h\u01a1n',
        about_file: 'Th\u00f4ng tin t\u1ec7p n\u00e0y',
        keep_results: 'Gi\u1eef k\u1ebft qu\u1ea3 c\u1ee7a em',
        switch_pathway: '\u0110\u1ed5i c\u00e1ch l\u00e0m',
        print: 'In',
        undo: 'Ho\u00e0n t\u00e1c',
        hide_hint: '\u1ea8n g\u1ee3i \u00fd',
        speak_sentence: '\u0110\u1ecdc c\u00e2u',
        backspace: 'X\u00f3a t\u1eeb cu\u1ed1i',
        start_timer: 'B\u1eaft \u0111\u1ea7u \u0111\u1ebfm gi\u1edd',
        show_worked_example: 'Xem v\u00ed d\u1ee5 t\u1eebng b\u01b0\u1edbc',
        hide_worked_example: '\u1ea8n v\u00ed d\u1ee5',
        read_aloud: '\u0110\u1ecdc to',
      },
    },
    zh: {
      code: 'zh',
      name: 'Simplified Chinese',
      nativeName: '\u7b80\u4f53\u4e2d\u6587',
      dir: 'ltr',
      strings: {
        toggle_label: '\u5bb6\u5ead\u8bed\u8a00',
        english_only: '\u4ec5\u82f1\u8bed',
        directions_heading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09',
        intro: '\u8bf7\u4ed4\u7ec6\u542c\u6216\u9605\u8bfb\uff0c\u7136\u540e\u56de\u7b54\u6bcf\u4e00\u9898\u3002\u4f60\u53ef\u4ee5\u6162\u6162\u6765\uff0c\u4e5f\u53ef\u4ee5\u518d\u8bd5\u4e00\u6b21\u3002',
        learner_label: '\u4f60\u7684\u540d\u5b57\u6216\u4ee3\u53f7',
        pick_adjective: '\u9009\u4e00\u4e2a\u5f62\u5bb9\u8bcd',
        pick_animal: '\u9009\u4e00\u79cd\u52a8\u7269',
        type_name_instead: '\u8f93\u5165\u540d\u5b57',
        pick_code_instead: '\u9009\u62e9\u4ee3\u53f7',
        start: '\u5f00\u59cb',
        continue: '\u7ee7\u7eed',
        next: '\u4e0b\u4e00\u9898',
        finish: '\u67e5\u770b\u7ed3\u679c',
        save_work: '\u4fdd\u5b58\u6211\u7684\u4f5c\u4e1a',
        try_again: '\u8fd8\u5dee\u4e00\u70b9\u3002\u8bf7\u518d\u542c\u6216\u68c0\u67e5\u4e00\u904d\uff0c\u7136\u540e\u518d\u8bd5\u4e00\u6b21\u3002',
        correct: '\u5bf9\u4e86\uff01\u505a\u5f97\u5f88\u597d\u3002',
        missed: '\u8fd9\u662f\u6b63\u786e\u7b54\u6848\u3002',
        done_title: '\u4f60\u5b8c\u6210\u4e86\uff01',
        done_last_step: '\u6700\u540e\u4e00\u6b65\uff1a\u4fdd\u5b58\u4f60\u7684\u4f5c\u4e1a\u4ea4\u7ed9\u8001\u5e08\u3002',
        station_next: '\u51c6\u5907\u597d\u7ed9\u4e0b\u4e00\u4f4d\u540c\u5b66',
        hint_heading: '\u63d0\u793a\u4e0e\u5206\u6b65\u793a\u4f8b',
        stretch_button: '\u5c1d\u8bd5\u62d3\u5c55\u6311\u6218',
        glossary_heading: '\u8bcd\u8bed\u5e2e\u52a9',
        family_note_heading: '\u5bb6\u957f\u8bf4\u660e',
        family_note: '\u672c\u7ec3\u4e60\u6587\u4ef6\u5b8c\u5168\u79bb\u7ebf\u8fd0\u884c\uff0c\u65e0\u9700\u8054\u7f51\u3001\u65e0\u9700\u8d26\u53f7\uff0c\u4e5f\u4e0d\u4f7f\u7528\u4eba\u5de5\u667a\u80fd\u3002\u5b69\u5b50\u53ef\u4ee5\u6309\u81ea\u5df1\u7684\u8282\u594f\u5b8c\u6210\uff0c\u5e76\u4f7f\u7528\u9605\u8bfb\u5de5\u5177 (Aa)\u3002\u5b8c\u6210\u540e\u8bf7\u70b9\u51fb\u201c\u4fdd\u5b58\u6211\u7684\u4f5c\u4e1a\u201d\u6216\u5411\u8001\u5e08\u5c55\u793a\u52a0\u5bc6\u4e8c\u7ef4\u7801\u3002',
        offline_badge: '\u79bb\u7ebf \u00b7 \u65e0\u9700\u8d26\u53f7 \u00b7 \u65e0 AI',
        check: '\u68c0\u67e5',
        skip: '\u8df3\u8fc7',
        reading_tools: '\u9605\u8bfb\u5de5\u5177',
        start_over: '\u91cd\u65b0\u5f00\u59cb',
        back: '\u8fd4\u56de',
        clear: '\u6e05\u9664',
        reset: '\u91cd\u7f6e',
        show_hint: '\u67e5\u770b\u63d0\u793a',
        done: '\u5b8c\u6210',
        close: '\u5173\u95ed',
        show_teacher: '\u7ed9\u8001\u5e08\u770b',
        tools_size: '\u6587\u5b57\u5927\u5c0f',
        tools_colors: '\u989c\u8272',
        tools_spacing: '\u95f4\u8ddd',
        tools_font: '\u5b57\u4f53',
        tools_focus: '\u9605\u8bfb\u805a\u7126',
        tools_lens: '\u653e\u5927\u955c',
        tools_speed: '\u8bed\u901f',
        tools_motion: '\u52a8\u6548',
        tools_normal: '\u6b63\u5e38',
        tools_larger: '\u8f83\u5927',
        tools_largest: '\u6700\u5927',
        tools_high_contrast: '\u9ad8\u5bf9\u6bd4\u5ea6',
        tools_soft: '\u67d4\u548c',
        tools_dark: '\u6df1\u8272',
        tools_wider: '\u66f4\u5bbd',
        tools_off: '\u5173\u95ed',
        tools_on: '\u5f00\u542f',
        tools_ruler: '\u9605\u8bfb\u5c3a',
        tools_slower: '\u66f4\u6162',
        tools_faster: '\u66f4\u5feb',
        about_file: '\u5173\u4e8e\u6b64\u6587\u4ef6',
        keep_results: '\u4fdd\u7559\u6211\u7684\u7ed3\u679c',
        switch_pathway: '\u5207\u6362\u65b9\u5f0f',
        print: '\u6253\u5370',
        undo: '\u64a4\u9500',
        hide_hint: '\u9690\u85cf\u63d0\u793a',
        speak_sentence: '\u6717\u8bfb\u53e5\u5b50',
        backspace: '\u5220\u9664\u4e0a\u4e00\u4e2a',
        start_timer: '\u5f00\u59cb\u8ba1\u65f6',
        show_worked_example: '\u67e5\u770b\u5206\u6b65\u793a\u4f8b',
        hide_worked_example: '\u9690\u85cf\u793a\u4f8b',
        read_aloud: '\u6717\u8bfb',
      },
    },
    so: {
      code: 'so',
      name: 'Somali',
      nativeName: 'Soomaali',
      dir: 'ltr',
      strings: {
        toggle_label: 'Luqadda guriga',
        english_only: 'Ingiriisi keliya',
        directions_heading: 'Tilmaamaha (Soomaali)',
        intro: 'Si taxaddar leh u dhagayso ama u akhri oo ka jawaab su\u2019aal kasta. Waqti qaado oo mar kale isku day haddii loo baahdo.',
        learner_label: 'Magacaaga ama magaca sirta ah',
        pick_adjective: 'Dooro sifo',
        pick_animal: 'Dooro xayawaan',
        type_name_instead: 'Qor magac',
        pick_code_instead: 'Dooro magac sir ah',
        start: 'Bilow',
        continue: 'Sii wad',
        next: 'Xiga',
        finish: 'Arag natiijooyinkayga',
        save_work: 'Kaydi shaqadayda',
        try_again: 'Waa ku dhowdahay. Mar kale fiiri ama dhagayso oo isku day.',
        correct: 'Haa! Taasi waa sax.',
        missed: 'Waa tan jawaabtu.',
        done_title: 'Waad dhammaysay!',
        done_last_step: 'Tallaabada u dambaysa: u kaydi shaqadaada macallinkaaga.',
        station_next: 'Diyaar u ah ardayga xiga',
        hint_heading: 'Tilmaan iyo tusaale tallaabo-tallaabo ah',
        stretch_button: 'Isku day tartan dheeraad ah',
        glossary_heading: 'Caawimaadda erayada',
        family_note_heading: 'Qoraal loogu talagalay qoyska',
        family_note: 'Faylkan wuxuu shaqeeyaa internet la\u2019aan, koonto la\u2019aan, iyo AI la\u2019aan. Ilmahaagu waqti wuu qaadan karaa wuuna isticmaali karaa qalabka akhriska (Aa). Marka la dhammeeyo, taabo "Kaydi shaqadayda" ama tus macallinka koodhka QR ee xiran.',
        offline_badge: 'Internet la\u2019aan \u00b7 Koonto la\u2019aan \u00b7 AI la\u2019aan',
        check: 'Hubi',
        skip: 'Ka bood',
        reading_tools: 'Qalabka akhriska',
        start_over: 'Dib u bilow',
        back: 'Dib u noqo',
        clear: 'Tirtir',
        reset: 'Dib u deji',
        show_hint: 'Tus tilmaan',
        done: 'Dhammaad',
        close: 'Xir',
        show_teacher: 'Tus macallinka',
        tools_size: 'Cabbirka qoraalka',
        tools_colors: 'Midabbada',
        tools_spacing: 'Kala fogaanshaha',
        tools_font: 'Nooca far-qorista',
        tools_focus: 'Diiradda akhriska',
        tools_lens: 'Muraayadda weyneynta',
        tools_speed: 'Xawaaraha codka',
        tools_motion: 'Dhaqdhaqaaqa',
        tools_normal: 'Caadi',
        tools_larger: 'Ka weyn',
        tools_largest: 'Ugu weyn',
        tools_high_contrast: 'Kala duwanaansho sare',
        tools_soft: 'Jilicsan',
        tools_dark: 'Madow',
        tools_wider: 'Ka ballaaran',
        tools_off: 'Dansan',
        tools_on: 'Shidan',
        tools_ruler: 'Mastaradda akhriska',
        tools_slower: 'Ka gaabis ah',
        tools_faster: 'Ka dheereeya',
        about_file: 'Ku saabsan faylkan',
        keep_results: 'Hay natiijooyinkayga',
        switch_pathway: 'Beddel habka',
        print: 'Daabac',
        undo: 'Ka noqo',
        hide_hint: 'Qari tilmaanta',
        speak_sentence: 'Akhri jumladda',
        backspace: 'Tirtir kii u dambeeyay',
        start_timer: 'Bilow saacadda',
        show_worked_example: 'Arag tusaale tallaabo-tallaabo ah',
        hide_worked_example: 'Qari tusaalaha',
        read_aloud: 'Kor u akhri',
      },
    },
    ht: {
      code: 'ht',
      name: 'Haitian Creole',
      nativeName: 'Krey\u00f2l Ayisyen',
      dir: 'ltr',
      strings: {
        toggle_label: 'Lang lakay',
        english_only: 'Angl\u00e8 s\u00e8lman',
        directions_heading: 'Enstriksyon (Krey\u00f2l Ayisyen)',
        intro: 'Koute oswa li ak atansyon epi reponn chak kesyon. Ou ka pran tan ou epi eseye ank\u00f2.',
        learner_label: 'Non ou oswa non k\u00f2d ou',
        pick_adjective: 'Chwazi yon adjektif',
        pick_animal: 'Chwazi yon b\u00e8t',
        type_name_instead: 'Tape yon non',
        pick_code_instead: 'Chwazi yon non k\u00f2d',
        start: 'K\u00f2manse',
        continue: 'Kontinye',
        next: 'Suivan',
        finish: 'W\u00e8 rezilta mwen yo',
        save_work: 'Anrejistre travay mwen',
        try_again: 'Pr\u00e8ske. Verifye oswa koute ank\u00f2 epi eseye yon l\u00f2t fwa.',
        correct: 'Wi! Sa k\u00f2r\u00e8k.',
        missed: 'Men repons lan.',
        done_title: 'Ou fini!',
        done_last_step: 'D\u00e8nye etap: anrejistre travay ou pou pwofes\u00e8 ou.',
        station_next: 'Pare pou pwochen el\u00e8v la',
        hint_heading: 'Endis ak egzanp etap pa etap',
        stretch_button: 'Eseye yon defi anplis',
        glossary_heading: '\u00c8d pou mo yo',
        family_note_heading: 'N\u00f2t pou fanmi an',
        family_note: 'Fichye sa a mache n\u00e8t san ent\u00e8n\u00e8t, san kont, epi san ent\u00e8lijans atifisy\u00e8l. Pitit ou a ka pran tan li epi s\u00e8vi ak zouti lekti yo (Aa). L\u00e8 li fini, peze "Anrejistre travay mwen" oswa montre pwofes\u00e8 a k\u00f2d QR sele a.',
        offline_badge: 'San ent\u00e8n\u00e8t \u00b7 San kont \u00b7 San AI',
        check: 'Verifye',
        skip: 'Sote',
        reading_tools: 'Zouti lekti',
        start_over: 'Rek\u00f2manse',
        back: 'Retounen',
        clear: 'Efase',
        reset: 'Reyinisyalize',
        show_hint: 'Montre endis',
        done: 'Fini',
        close: 'F\u00e8men',
        show_teacher: 'Montre pwofes\u00e8 a',
        tools_size: 'Gwos\u00e8 t\u00e8ks',
        tools_colors: 'Koul\u00e8',
        tools_spacing: 'Espasman',
        tools_font: 'Polis ekriti',
        tools_focus: 'Konsantrasyon lekti',
        tools_lens: 'Loup',
        tools_speed: 'Vit\u00e8s vwa a',
        tools_motion: 'Mouvman',
        tools_normal: 'N\u00f2mal',
        tools_larger: 'Pi gwo',
        tools_largest: 'Tr\u00e8 gwo',
        tools_high_contrast: 'Gwo kontras',
        tools_soft: 'Dous',
        tools_dark: 'Nwa',
        tools_wider: 'Pi laj',
        tools_off: 'F\u00e8men',
        tools_on: 'Louvri',
        tools_ruler: 'R\u00e8g lekti',
        tools_slower: 'Pi dousman',
        tools_faster: 'Pi vit',
        about_file: 'Kons\u00e8nan fichye sa a',
        keep_results: 'Kenbe rezilta mwen yo',
        switch_pathway: 'Chanje opsyon',
        print: 'Enprime',
        undo: 'Anile',
        hide_hint: 'Kache endis la',
        speak_sentence: 'Li fraz la',
        backspace: 'Efase d\u00e8nye a',
        start_timer: 'K\u00f2manse rev\u00e8y la',
        show_worked_example: 'W\u00e8 yon egzanp etap pa etap',
        hide_worked_example: 'Kache egzanp lan',
        read_aloud: 'Li awotvwa',
      },
    },
    sw: {
      code: 'sw',
      name: 'Swahili',
      nativeName: 'Kiswahili',
      dir: 'ltr',
      strings: {
        toggle_label: 'Lugha ya nyumbani',
        english_only: 'Kiingereza pekee',
        directions_heading: 'Maelekezo (Kiswahili)',
        intro: 'Sikiliza au soma kwa makini kisha ujibu kila swali. Unaweza kuchukua muda wako na kujaribu tena.',
        learner_label: 'Jina lako au jina la msimbo',
        pick_adjective: 'Chagua kivumishi',
        pick_animal: 'Chagua mnyama',
        type_name_instead: 'Andika jina',
        pick_code_instead: 'Chagua jina la msimbo',
        start: 'Anza',
        continue: 'Endelea',
        next: 'Inayofuata',
        finish: 'Angalia matokeo yangu',
        save_work: 'Hifadhi kazi yangu',
        try_again: 'Karibu sana. Angalia au sikiliza tena kisha jaribu mara nyingine.',
        correct: 'Ndiyo! Hilo ni sahihi.',
        missed: 'Hili ndilo jibu.',
        done_title: 'Umemaliza!',
        done_last_step: 'Hatua ya mwisho: hifadhi kazi yako kwa mwalimu wako.',
        station_next: 'Tayari kwa mwanafunzi anayefuata',
        hint_heading: 'Dokezo na mfano hatua kwa hatua',
        stretch_button: 'Jaribu changamoto ya ziada',
        glossary_heading: 'Msaada wa maneno',
        family_note_heading: 'Ujumbe kwa familia',
        family_note: 'Faili hii inafanya kazi bila intaneti, bila akaunti, na bila akili bandia. Mtoto wako anaweza kufanya kwa kasi yake na kutumia zana za kusoma (Aa). Akimaliza, bonyeza "Hifadhi kazi yangu" au mwonyeshe mwalimu msimbo wa QR uliofungwa.',
        offline_badge: 'Bila intaneti \u00b7 Bila akaunti \u00b7 Bila AI',
        check: 'Kagua',
        skip: 'Ruka',
        reading_tools: 'Zana za kusoma',
        start_over: 'Anza upya',
        back: 'Rudi nyuma',
        clear: 'Futa',
        reset: 'Weka upya',
        show_hint: 'Onyesha dokezo',
        done: 'Imekamilika',
        close: 'Funga',
        show_teacher: 'Mwonyeshe mwalimu',
        tools_size: 'Ukubwa wa maandishi',
        tools_colors: 'Rangi',
        tools_spacing: 'Nafasi',
        tools_font: 'Aina ya herufi',
        tools_focus: 'Umakini wa kusoma',
        tools_lens: 'Kikuza maandishi',
        tools_speed: 'Kasi ya sauti',
        tools_motion: 'Mwendo',
        tools_normal: 'Kawaida',
        tools_larger: 'Kubwa zaidi',
        tools_largest: 'Kubwa sana',
        tools_high_contrast: 'Tofauti kubwa ya rangi',
        tools_soft: 'Laini',
        tools_dark: 'Giza',
        tools_wider: 'Pana zaidi',
        tools_off: 'Imezimwa',
        tools_on: 'Imewashwa',
        tools_ruler: 'Rula ya kusoma',
        tools_slower: 'Polepole zaidi',
        tools_faster: 'Haraka zaidi',
        about_file: 'Kuhusu faili hii',
        keep_results: 'Hifadhi matokeo yangu',
        switch_pathway: 'Badili chaguo',
        print: 'Chapisha',
        undo: 'Tendua',
        hide_hint: 'Ficha dokezo',
        speak_sentence: 'Soma sentensi',
        backspace: 'Futa la mwisho',
        start_timer: 'Anzisha kipima muda',
        show_worked_example: 'Ona mfano hatua kwa hatua',
        hide_worked_example: 'Ficha mfano',
        read_aloud: 'Soma kwa sauti',
      },
    },
    fa: {
      code: 'fa',
      name: 'Farsi / Dari',
      nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc',
      dir: 'rtl',
      strings: {
        toggle_label: '\u0632\u0628\u0627\u0646 \u062e\u0627\u0646\u0647',
        english_only: '\u0641\u0642\u0637 \u0627\u0646\u06af\u0644\u06cc\u0633\u06cc',
        directions_heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)',
        intro: '\u0628\u0627 \u062f\u0642\u062a \u06af\u0648\u0634 \u062f\u0647\u06cc\u062f \u06cc\u0627 \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647 \u0647\u0631 \u0633\u0648\u0627\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u062f\u0648\u0628\u0627\u0631\u0647 \u062a\u0644\u0627\u0634 \u06a9\u0646\u06cc\u062f.',
        learner_label: '\u0646\u0627\u0645 \u06cc\u0627 \u06a9\u062f \u0634\u0645\u0627',
        pick_adjective: '\u06cc\u06a9 \u0635\u0641\u062a \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f',
        pick_animal: '\u06cc\u06a9 \u062d\u06cc\u0648\u0627\u0646 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f',
        type_name_instead: '\u0646\u0627\u0645 \u0631\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f',
        pick_code_instead: '\u06cc\u06a9 \u06a9\u062f \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f',
        start: '\u0634\u0631\u0648\u0639',
        continue: '\u0627\u062f\u0627\u0645\u0647',
        next: '\u0628\u0639\u062f\u06cc',
        finish: '\u062f\u06cc\u062f\u0646 \u0646\u062a\u0627\u06cc\u062c \u0645\u0646',
        save_work: '\u0630\u062e\u06cc\u0631\u0647 \u06a9\u0627\u0631 \u0645\u0646',
        try_again: '\u0646\u0632\u062f\u06cc\u06a9 \u0628\u0648\u062f. \u062f\u0648\u0628\u0627\u0631\u0647 \u0628\u0631\u0631\u0633\u06cc \u06cc\u0627 \u06af\u0648\u0634 \u06a9\u0646\u06cc\u062f \u0648 \u062f\u0648\u0628\u0627\u0631\u0647 \u0627\u0645\u062a\u062d\u0627\u0646 \u06a9\u0646\u06cc\u062f.',
        correct: '\u0628\u0644\u0647! \u062f\u0631\u0633\u062a \u0627\u0633\u062a.',
        missed: '\u0627\u06cc\u0646 \u067e\u0627\u0633\u062e \u062f\u0631\u0633\u062a \u0627\u0633\u062a.',
        done_title: '\u062a\u0645\u0627\u0645 \u0634\u062f!',
        done_last_step: '\u0645\u0631\u062d\u0644\u0647 \u0622\u062e\u0631: \u06a9\u0627\u0631 \u062e\u0648\u062f \u0631\u0627 \u0628\u0631\u0627\u06cc \u0645\u0639\u0644\u0645 \u0630\u062e\u06cc\u0631\u0647 \u06a9\u0646\u06cc\u062f.',
        station_next: '\u0622\u0645\u0627\u062f\u0647 \u0628\u0631\u0627\u06cc \u062f\u0627\u0646\u0634\u200c\u0622\u0645\u0648\u0632 \u0628\u0639\u062f\u06cc',
        hint_heading: '\u0631\u0627\u0647\u0646\u0645\u0627\u06cc\u06cc \u0648 \u0645\u062b\u0627\u0644 \u06af\u0627\u0645\u200c\u0628\u0647\u200c\u06af\u0627\u0645',
        stretch_button: '\u0627\u0645\u062a\u062d\u0627\u0646 \u0686\u0627\u0644\u0634 \u0627\u0636\u0627\u0641\u06cc',
        glossary_heading: '\u06a9\u0645\u06a9 \u0628\u0631\u0627\u06cc \u0648\u0627\u0698\u0647\u200c\u0647\u0627',
        family_note_heading: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647',
        family_note: '\u0627\u06cc\u0646 \u0641\u0627\u06cc\u0644 \u06a9\u0627\u0645\u0644\u0627\u064b \u0628\u062f\u0648\u0646 \u0627\u06cc\u0646\u062a\u0631\u0646\u062a\u060c \u0628\u062f\u0648\u0646 \u062d\u0633\u0627\u0628 \u06a9\u0627\u0631\u0628\u0631\u06cc \u0648 \u0628\u062f\u0648\u0646 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06cc \u06a9\u0627\u0631 \u0645\u06cc\u200c\u06a9\u0646\u062f. \u0641\u0631\u0632\u0646\u062f \u0634\u0645\u0627 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u062f \u0648 \u0627\u0632 \u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u062e\u0648\u0627\u0646\u062f\u0646 (Aa) \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u06a9\u0646\u062f. \u062f\u0631 \u067e\u0627\u06cc\u0627\u0646\u060c \u062f\u06a9\u0645\u0647 \u00ab\u0630\u062e\u06cc\u0631\u0647 \u06a9\u0627\u0631 \u0645\u0646\u00bb \u0631\u0627 \u0628\u0632\u0646\u06cc\u062f \u06cc\u0627 \u06a9\u062f QR \u0645\u0647\u0631\u0648\u0645\u0648\u0645 \u0631\u0627 \u0628\u0647 \u0645\u0639\u0644\u0645 \u0646\u0634\u0627\u0646 \u062f\u0647\u06cc\u062f.',
        offline_badge: '\u0628\u062f\u0648\u0646 \u0627\u06cc\u0646\u062a\u0631\u0646\u062a \u00b7 \u0628\u062f\u0648\u0646 \u062d\u0633\u0627\u0628 \u00b7 \u0628\u062f\u0648\u0646 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06cc',
        check: '\u0628\u0631\u0631\u0633\u06cc',
        skip: '\u0631\u062f \u06a9\u0631\u062f\u0646',
        reading_tools: '\u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u062e\u0648\u0627\u0646\u062f\u0646',
        start_over: '\u0634\u0631\u0648\u0639 \u062f\u0648\u0628\u0627\u0631\u0647',
        back: '\u0628\u0627\u0632\u06af\u0634\u062a',
        clear: '\u067e\u0627\u06a9 \u06a9\u0631\u062f\u0646',
        reset: '\u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06cc',
        show_hint: '\u0646\u0645\u0627\u06cc\u0634 \u0631\u0627\u0647\u0646\u0645\u0627',
        done: '\u0627\u0646\u062c\u0627\u0645 \u0634\u062f',
        close: '\u0628\u0633\u062a\u0646',
        show_teacher: '\u0646\u0634\u0627\u0646 \u062f\u0627\u062f\u0646 \u0628\u0647 \u0645\u0639\u0644\u0645',
        tools_size: '\u0627\u0646\u062f\u0627\u0632\u0647 \u0645\u062a\u0646',
        tools_colors: '\u0631\u0646\u06af\u200c\u0647\u0627',
        tools_spacing: '\u0641\u0627\u0635\u0644\u0647\u200c\u06af\u0630\u0627\u0631\u06cc',
        tools_font: '\u0642\u0644\u0645 \u0646\u0648\u0634\u062a\u0647',
        tools_focus: '\u062a\u0645\u0631\u06a9\u0632 \u062e\u0648\u0627\u0646\u062f\u0646',
        tools_lens: '\u0630\u0631\u0647\u200c\u0628\u06cc\u0646',
        tools_speed: '\u0633\u0631\u0639\u062a \u0635\u062f\u0627',
        tools_motion: '\u062d\u0631\u06a9\u062a',
        tools_normal: '\u0639\u0627\u062f\u06cc',
        tools_larger: '\u0628\u0632\u0631\u06af\u200c\u062a\u0631',
        tools_largest: '\u062e\u06cc\u0644\u06cc \u0628\u0632\u0631\u06af',
        tools_high_contrast: '\u06a9\u0646\u062a\u0631\u0627\u0633\u062a \u0628\u0627\u0644\u0627',
        tools_soft: '\u0645\u0644\u0627\u06cc\u0645',
        tools_dark: '\u062a\u06cc\u0631\u0647',
        tools_wider: '\u067e\u0647\u0646\u200c\u062a\u0631',
        tools_off: '\u062e\u0627\u0645\u0648\u0634',
        tools_on: '\u0631\u0648\u0634\u0646',
        tools_ruler: '\u062e\u0637\u200c\u06a9\u0634 \u062e\u0648\u0627\u0646\u062f\u0646',
        tools_slower: '\u0622\u0647\u0633\u062a\u0647\u200c\u062a\u0631',
        tools_faster: '\u0633\u0631\u06cc\u0639\u200c\u062a\u0631',
        about_file: '\u062f\u0631\u0628\u0627\u0631\u0647 \u0627\u06cc\u0646 \u0641\u0627\u06cc\u0644',
        keep_results: '\u0646\u06af\u0647 \u062f\u0627\u0634\u062a\u0646 \u0646\u062a\u0627\u06cc\u062c \u0645\u0646',
        switch_pathway: '\u062a\u063a\u06cc\u06cc\u0631 \u0645\u0633\u06cc\u0631',
        print: '\u0686\u0627\u067e',
        undo: '\u0628\u0627\u0632\u06af\u0634\u062a \u062d\u0631\u06a9\u062a',
        hide_hint: '\u067e\u0646\u0647\u0627\u0646 \u06a9\u0631\u062f\u0646 \u0631\u0627\u0647\u0646\u0645\u0627',
        speak_sentence: '\u062e\u0648\u0627\u0646\u062f\u0646 \u062c\u0645\u0644\u0647',
        backspace: '\u067e\u0627\u06a9 \u06a9\u0631\u062f\u0646 \u0622\u062e\u0631\u06cc',
        start_timer: '\u0634\u0631\u0648\u0639 \u0632\u0645\u0627\u0646\u200c\u0633\u0646\u062c',
        show_worked_example: '\u0645\u0634\u0627\u0647\u062f\u0647 \u0645\u062b\u0627\u0644 \u06af\u0627\u0645\u200c\u0628\u0647\u200c\u06af\u0627\u0645',
        hide_worked_example: '\u067e\u0646\u0647\u0627\u0646 \u06a9\u0631\u062f\u0646 \u0645\u062b\u0627\u0644',
        read_aloud: '\u062e\u0648\u0627\u0646\u062f\u0646 \u0628\u0627 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f',
      },
    },
    ln: {
      code: 'ln',
      name: 'Lingala',
      nativeName: 'Ling\u00e1la',
      dir: 'ltr',
      // 2026-12-09: seeded from the main app Lingala pack where the English matched; the rest drafted. Not yet checked by a speaker.
      strings: {
        toggle_label: 'Monoko ya nd\u00e1ko',
        english_only: 'Lingelesi kaka',
        directions_heading: 'Malako (Ling\u00e1la)',
        intro: 'Yok\u00e1 to t\u00e1ng\u00e1 mal\u00e1mu mpe yanol\u00e1 motuna mokomoko. Okoki kozwa nt\u00e1ngo na yo mpe komeka lisusu.',
        learner_label: 'Nkombo na yo to nkombo ya kode',
        pick_adjective: 'P\u0254n\u00e1 liloba ya ndenge',
        pick_animal: 'P\u0254n\u00e1 nyama',
        type_name_instead: 'Kom\u00e1 nkombo',
        pick_code_instead: 'P\u0254n\u00e1 nkombo ya kode',
        start: 'Band\u00e1',
        continue: 'Kob\u00e1',
        next: 'Oyo elandi',
        finish: 'Tal\u00e1 mbano na ngai',
        save_work: 'Bomb\u00e1 mosala na ngai',
        try_again: 'Ozali pene. Tal\u00e1 to yok\u00e1 lisusu mpe mek\u00e1 mbala mosusu.',
        correct: '\u0190\u025b! Yango ezali mal\u00e1mu.',
        missed: 'Eyano ezali oyo.',
        done_title: 'Osilisi!',
        done_last_step: 'Eteni ya nsuka: bomb\u00e1 mosala na yo mpo na molakisi na yo.',
        station_next: 'Ebongi mpo na moyekoli oyo alandi',
        hint_heading: 'Toli mpe ndakisa oyo esalami',
        stretch_button: 'Mek\u00e1 mokakatano ya likol\u00f3',
        glossary_heading: 'Lisungi ya maloba',
        family_note_heading: 'Maloba mpo na libota',
        family_note: 'Fisy\u025b oyo esalaka kozanga int\u025brn\u025bti, kozanga k\u0254\u0301nt\u025b mpe kozanga AI. Mwana na yo akoki kosala mal\u025bmb\u025b na ye mpe kosalela bisaleli ya bot\u00e1ngi (Aa). Na nsuka, fin\u00e1 "Bomb\u00e1 mosala na ngai" to lakis\u00e1 molakisi kode QR oyo ekangami.',
        offline_badge: 'Kozanga int\u025brn\u025bti \u00b7 Kozanga k\u0254\u0301nt\u025b \u00b7 Kozanga AI',
        check: 'Tal\u00e1',
        skip: 'Lekis\u00e1',
        reading_tools: 'Bisaleli ya bot\u00e1ngi',
        start_over: 'Band\u00e1 lisusu',
        back: 'Zong\u00e1',
        clear: 'Longol\u00e1',
        reset: 'Zongis\u00e1 na ebandeli',
        show_hint: 'Lakis\u00e1 toli',
        done: 'Esili',
        close: 'Kang\u00e1',
        show_teacher: 'Lakis\u00e1 molakisi',
        tools_size: 'Bonene ya makomi',
        tools_colors: 'Balangi',
        tools_spacing: 'Ntaka',
        tools_font: 'Lolenge ya bokomi',
        tools_focus: 'Likebi ya bot\u00e1ngi',
        tools_lens: 'Talatala ya kokolisa',
        tools_speed: 'Mbangu ya mongongo',
        tools_motion: 'Boningisi',
        tools_normal: 'Ya momesano',
        tools_larger: 'Monene koleka',
        tools_largest: 'Monene mingi',
        tools_high_contrast: 'Bokeseni makasi',
        tools_soft: 'Ya p\u025bt\u025b\u025b',
        tools_dark: 'Molili',
        tools_wider: 'Ntaka koleka',
        tools_off: 'Ekangami',
        tools_on: 'Efungwami',
        tools_ruler: 'Molongo ya bot\u00e1ngi',
        tools_slower: 'Mal\u025bmb\u025b koleka',
        tools_faster: 'Noki koleka',
        about_file: 'Mpo na fisy\u025b oyo',
        keep_results: 'Batel\u00e1 mbano na ngai',
        switch_pathway: 'Bongol\u00e1 nzela',
        print: 'Bimis\u00e1 na papye',
        undo: 'Zongis\u00e1 nsima',
        hide_hint: 'Bomb\u00e1 toli',
        speak_sentence: 'T\u00e1ng\u00e1 fraze',
        backspace: 'Longol\u00e1 oyo ya nsuka',
        start_timer: 'Band\u00e1 nt\u00e1ngo',
        show_worked_example: 'Lakis\u00e1 ndakisa oyo esalami',
        hide_worked_example: 'Bomb\u00e1 ndakisa',
        read_aloud: 'T\u00e1ng\u00e1 na mongongo makasi',
      },
    },
    rw: {
      code: 'rw',
      name: 'Kinyarwanda',
      nativeName: 'Ikinyarwanda',
      dir: 'ltr',
      // 2026-12-09: seeded from the main app's Kinyarwanda pack where the English matched; the rest drafted. Not yet checked by a speaker.
      strings: {
        toggle_label: 'Ururimi rwo mu rugo',
        english_only: 'Icyongereza gusa',
        directions_heading: 'Amabwiriza (Ikinyarwanda)',
        intro: 'Umva cyangwa usome witonze, maze usubize buri kibazo. Ushobora gufata umwanya wawe no kongera kugerageza.',
        learner_label: 'Izina ryawe cyangwa izina ry\'ibanga',
        pick_adjective: 'Hitamo ijambo risobanura',
        pick_animal: 'Hitamo inyamaswa',
        type_name_instead: 'Andika izina',
        pick_code_instead: 'Hitamo izina ry\'ibanga',
        start: 'Tangira',
        continue: 'Komeza',
        next: 'Ibikurikira',
        finish: 'Reba uko nakoze',
        save_work: 'Bika umukoro wanjye',
        try_again: 'Wegereje. Ongera urebe cyangwa wumve, maze wongere ugerageze.',
        correct: 'Yego! Ni byo.',
        missed: 'Iki ni cyo gisubizo.',
        done_title: 'Warangije!',
        done_last_step: 'Intambwe ya nyuma: bika umukoro wawe kugira ngo mwarimu wawe awubone.',
        station_next: 'Biteguye umunyeshuri ukurikira',
        hint_heading: 'Inama n\'urugero rusobanuye',
        stretch_button: 'Gerageza ikibazo kirushijeho',
        glossary_heading: 'Ubufasha ku magambo',
        family_note_heading: 'Ubutumwa bugenewe umuryango',
        family_note: 'Iyi dosiye ikora nta interineti, nta konti, kandi nta AI. Umwana wawe ashobora gukora ku muvuduko we kandi agakoresha ibikoresho byo gusoma (Aa). Narangiza, akande kuri "Bika umukoro wanjye" cyangwa yereke mwarimu kode ya QR ifunze.',
        offline_badge: 'Nta interineti \u00b7 Nta konti \u00b7 Nta AI',
        check: 'Genzura',
        skip: 'Simbuka',
        reading_tools: 'Ibikoresho byo gusoma',
        start_over: 'Tangira bushya',
        back: 'Subira inyuma',
        clear: 'Siba',
        reset: 'Subiza ku ntangiriro',
        show_hint: 'Erekana inama',
        done: 'Byarangiye',
        close: 'Funga',
        show_teacher: 'Ereka mwarimu',
        tools_size: 'Ingano y\'inyandiko',
        tools_colors: 'Amabara',
        tools_spacing: 'Intera',
        tools_font: 'Imyandikire',
        tools_focus: 'Kwibanda ku murongo',
        tools_lens: 'Indorerwamo itubura',
        tools_speed: 'Umuvuduko w\'ijwi',
        tools_motion: 'Kunyeganyega',
        tools_normal: 'Bisanzwe',
        tools_larger: 'Nini kurushaho',
        tools_largest: 'Nini cyane',
        tools_high_contrast: 'Itandukaniro rikomeye',
        tools_soft: 'Byoroheje',
        tools_dark: 'Umwijima',
        tools_wider: 'Yagutse kurushaho',
        tools_off: 'Bifunze',
        tools_on: 'Bifunguye',
        tools_ruler: 'Umurongo uyobora gusoma',
        tools_slower: 'Buhoro kurushaho',
        tools_faster: 'Vuba kurushaho',
        about_file: 'Ibyerekeye iyi dosiye',
        keep_results: 'Bika uko nakoze',
        switch_pathway: 'Hindura inzira',
        print: 'Capa',
        undo: 'Subiza inyuma',
        hide_hint: 'Hisha inama',
        speak_sentence: 'Soma interuro',
        backspace: 'Siba icya nyuma',
        start_timer: 'Tangiza isaha',
        show_worked_example: 'Reba urugero rusobanuye',
        hide_worked_example: 'Hisha urugero',
        read_aloud: 'Soma mu ijwi riranguruye',
      },
    },
    rn: {
      code: 'rn',
      name: 'Kirundi',
      nativeName: 'Ikirundi',
      dir: 'ltr',
      // 2026-12-09: seeded from the main app's Kirundi pack where the English matched; the rest drafted. Not yet checked by a speaker.
      strings: {
        toggle_label: 'Ururimi rwo muhira',
        english_only: 'Icongereza gusa',
        directions_heading: 'Amabwirizwa (Ikirundi)',
        intro: 'Umviriza canke usome witonze, maze wishure ikibazo cose. Urashobora gufata umwanya wawe no kongera kugerageza.',
        learner_label: 'Izina ryawe canke izina ry\'ibanga',
        pick_adjective: 'Hitamwo ijambo ridondora',
        pick_animal: 'Hitamwo igikoko',
        type_name_instead: 'Andika izina',
        pick_code_instead: 'Hitamwo izina ry\'ibanga',
        start: 'Tangura',
        continue: 'Bandanya',
        next: 'Ibikurikira',
        finish: 'Raba uko nakoze',
        save_work: 'Bika igikorwa canje',
        try_again: 'Wegereje. Subira urabe canke wumviririze, maze wongere ugerageze.',
        correct: 'Ego! Ni vyo.',
        missed: 'Iyi ni yo nyishu.',
        done_title: 'Warangije!',
        done_last_step: 'Intambwe ya nyuma: bika igikorwa cawe kugira ngo umwigisha wawe akibone.',
        station_next: 'Vyiteguye umunyeshure akurikira',
        hint_heading: 'Impanuro n\'akarorero gasobanuye',
        stretch_button: 'Gerageza ikibazo gikomeye kuruta',
        glossary_heading: 'Imfashanyo y\'amajambo',
        family_note_heading: 'Ubutumwa bwagenewe umuryango',
        family_note: 'Iyi dosiye ikora ata interineti, ata konte, kandi ata AI. Umwana wawe arashobora gukora buhoro buhoro no gukoresha ibikoresho vyo gusoma (Aa). Niyaheza, afyonde kuri "Bika igikorwa canje" canke yereke umwigisha kode ya QR ifunze.',
        offline_badge: 'Ata interineti \u00b7 Ata konte \u00b7 Ata AI',
        check: 'Suzuma',
        skip: 'Simba',
        reading_tools: 'Ibikoresho vyo gusoma',
        start_over: 'Tangura bushasha',
        back: 'Subira inyuma',
        clear: 'Futa',
        reset: 'Subiza ku ntango',
        show_hint: 'Erekana impanuro',
        done: 'Vyaheze',
        close: 'Ugara',
        show_teacher: 'Ereka umwigisha',
        tools_size: 'Ubunini bw\'inyandiko',
        tools_colors: 'Amabara',
        tools_spacing: 'Umwanya',
        tools_font: 'Imyandikire',
        tools_focus: 'Kwibanda ku murongo',
        tools_lens: 'Ikirahure gikuza',
        tools_speed: 'Umuvuduko w\'ijwi',
        tools_motion: 'Kunyeganyega',
        tools_normal: 'Bisanzwe',
        tools_larger: 'Binini gusumba',
        tools_largest: 'Binini cane',
        tools_high_contrast: 'Itandukaniro rikomeye',
        tools_soft: 'Vyoroshe',
        tools_dark: 'Umwijima',
        tools_wider: 'Vyagutse gusumba',
        tools_off: 'Vyazimye',
        tools_on: 'Birakora',
        tools_ruler: 'Umurongo uyobora gusoma',
        tools_slower: 'Buhoro gusumba',
        tools_faster: 'Bwangu gusumba',
        about_file: 'Ivyerekeye iyi dosiye',
        keep_results: 'Bika uko nakoze',
        switch_pathway: 'Hindura inzira',
        print: 'Capa',
        undo: 'Subiza inyuma',
        hide_hint: 'Hisha impanuro',
        speak_sentence: 'Soma interuro',
        backspace: 'Futa ica nyuma',
        start_timer: 'Tangura isaha',
        show_worked_example: 'Raba akarorero gasobanuye',
        hide_worked_example: 'Hisha akarorero',
        read_aloud: 'Soma n\'ijwi rirenga',
      },
    },
    ps: {
      code: 'ps',
      name: 'Pashto',
      nativeName: '\u067e\u069a\u062a\u0648',
      dir: 'rtl',
      // 2026-12-09: seeded from the main app's Pashto pack where the English matched; the rest drafted. Not yet checked by a speaker.
      strings: {
        toggle_label: '\u062f \u06a9\u0648\u0631 \u0698\u0628\u0647',
        english_only: '\u06cc\u0648\u0627\u0632\u06d0 \u0627\u0646\u06ab\u0644\u06cc\u0633\u064a',
        directions_heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)',
        intro: '\u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0627\u0648\u0631\u0626 \u06cc\u0627 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626. \u062a\u0627\u0633\u0648 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u0626 \u0627\u0648 \u0628\u06cc\u0627 \u0647\u0685\u0647 \u0648\u06a9\u0693\u0626.',
        learner_label: '\u0633\u062a\u0627\u0633\u0648 \u0646\u0648\u0645 \u06cc\u0627 \u067e\u067c \u0646\u0648\u0645',
        pick_adjective: '\u06cc\u0648 \u0635\u0641\u062a \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626',
        pick_animal: '\u06cc\u0648 \u0698\u0648\u06cc \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626',
        type_name_instead: '\u0646\u0648\u0645 \u0648\u0644\u06cc\u06a9\u0626',
        pick_code_instead: '\u06cc\u0648 \u067e\u067c \u0646\u0648\u0645 \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626',
        start: '\u067e\u06cc\u0644',
        continue: '\u062f\u0648\u0627\u0645 \u0648\u0631\u06a9\u0693\u0626',
        next: '\u0628\u0644',
        finish: '\u0632\u0645\u0627 \u067e\u0627\u06cc\u0644\u06d0 \u0648\u06ab\u0648\u0631\u0626',
        save_work: '\u0632\u0645\u0627 \u06a9\u0627\u0631 \u062e\u0648\u0646\u062f\u064a \u06a9\u0693\u0626',
        try_again: '\u0646\u0696\u062f\u06d0 \u0648\u0648. \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626 \u06cc\u0627 \u0648\u0627\u0648\u0631\u0626 \u0627\u0648 \u0628\u06cc\u0627 \u0647\u0685\u0647 \u0648\u06a9\u0693\u0626.',
        correct: '\u0647\u0648! \u0633\u0645 \u062f\u06cc.',
        missed: '\u0633\u0645 \u0681\u0648\u0627\u0628 \u062f\u0627 \u062f\u06cc.',
        done_title: '\u067e\u0627\u06cc \u062a\u0647 \u0648\u0631\u0633\u06d0\u062f!',
        done_last_step: '\u0648\u0631\u0648\u0633\u062a\u06cc \u06ab\u0627\u0645: \u062e\u067e\u0644 \u06a9\u0627\u0631 \u062f \u069a\u0648\u0648\u0646\u06a9\u064a \u0644\u067e\u0627\u0631\u0647 \u062e\u0648\u0646\u062f\u064a \u06a9\u0693\u0626.',
        station_next: '\u062f \u0631\u0627\u062a\u0644\u0648\u0646\u06a9\u064a \u0632\u062f\u0647 \u06a9\u0648\u0648\u0646\u06a9\u064a \u0644\u067e\u0627\u0631\u0647 \u0686\u0645\u062a\u0648',
        hint_heading: '\u0627\u0634\u0627\u0631\u0647 \u0627\u0648 \u06ab\u0627\u0645 \u067e\u0647 \u06ab\u0627\u0645 \u0645\u062b\u0627\u0644',
        stretch_button: '\u0627\u0636\u0627\u0641\u064a \u0646\u0646\u06ab\u0648\u0646\u0647 \u0648\u0627\u0632\u0645\u0648\u06cc\u0626',
        glossary_heading: '\u062f \u06a9\u0644\u0645\u0648 \u0645\u0631\u0633\u062a\u0647',
        family_note_heading: '\u06a9\u0648\u0631\u0646\u06cd \u062a\u0647 \u06cc\u0627\u062f\u069a\u062a',
        family_note: '\u062f\u0627 \u0641\u0627\u06cc\u0644 \u067e\u0631\u062a\u0647 \u0644\u0647 \u0627\u0646\u067c\u0631\u0646\u06d0\u067c\u060c \u067e\u0631\u062a\u0647 \u0644\u0647 \u062d\u0633\u0627\u0628 \u0627\u0648 \u067e\u0631\u062a\u0647 \u0644\u0647 \u0645\u0635\u0646\u0648\u0639\u064a \u0681\u06cc\u0631\u06a9\u062a\u06cc\u0627 \u06a9\u0627\u0631 \u06a9\u0648\u064a. \u0633\u062a\u0627\u0633\u0648 \u0645\u0627\u0634\u0648\u0645 \u06a9\u0648\u0644\u06cc \u0634\u064a \u067e\u0647 \u062e\u067e\u0644 \u0648\u062e\u062a \u06a9\u0627\u0631 \u0648\u06a9\u0693\u064a \u0627\u0648 \u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u0648\u0633\u0627\u06cc\u0644 (Aa) \u0648\u06a9\u0627\u0631\u0648\u064a. \u067e\u0647 \u067e\u0627\u06cc \u06a9\u06d0\u060c \u00ab\u0632\u0645\u0627 \u06a9\u0627\u0631 \u062e\u0648\u0646\u062f\u064a \u06a9\u0693\u0626\u00bb \u062a\u06bc\u06cd \u0648\u0648\u0647\u0626 \u06cc\u0627 \u062a\u0693\u0644\u06cc QR \u06a9\u0648\u0689 \u069a\u0648\u0648\u0646\u06a9\u064a \u062a\u0647 \u0648\u069a\u0627\u06cc\u0627\u0633\u062a.',
        offline_badge: '\u0628\u06d0 \u0627\u0646\u067c\u0631\u0646\u06d0\u067c\u0647 \u00b7 \u0628\u06d0 \u062d\u0633\u0627\u0628\u0647 \u00b7 \u0628\u06d0 \u0645\u0635\u0646\u0648\u0639\u064a \u0681\u06cc\u0631\u06a9\u062a\u06cc\u0627',
        check: '\u0648\u06ab\u0648\u0631\u0626',
        skip: '\u067e\u0631\u06d0\u0696\u062f\u0626',
        reading_tools: '\u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u0648\u0633\u0627\u06cc\u0644',
        start_over: '\u0644\u0647 \u0633\u0631\u0647 \u067e\u06cc\u0644 \u06a9\u0693\u0626',
        back: '\u0634\u0627\u062a\u0647',
        clear: '\u067e\u0627\u06a9 \u06a9\u0693\u0626',
        reset: '\u0628\u06cc\u0627 \u062a\u0646\u0638\u06cc\u0645 \u06a9\u0693\u0626',
        show_hint: '\u0627\u0634\u0627\u0631\u0647 \u0648\u069a\u0627\u06cc\u0627\u0633\u062a',
        done: '\u0628\u0634\u067e\u0693 \u0634\u0648',
        close: '\u0648\u062a\u0693\u0626',
        show_teacher: '\u069a\u0648\u0648\u0646\u06a9\u064a \u062a\u0647 \u06cc\u06d0 \u0648\u069a\u0627\u06cc\u0627\u0633\u062a',
        tools_size: '\u062f \u0645\u062a\u0646 \u0627\u0646\u062f\u0627\u0632\u0647',
        tools_colors: '\u0631\u0646\u06ab\u0648\u0646\u0647',
        tools_spacing: '\u0648\u0627\u067c\u0646',
        tools_font: '\u0644\u06cc\u06a9\u0628\u06bc\u0647',
        tools_focus: '\u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u062a\u0645\u0631\u06a9\u0632',
        tools_lens: '\u0630\u0631\u0647\u200c\u0628\u06cc\u0646',
        tools_speed: '\u062f \u063a\u0696 \u0686\u067c\u06a9\u062a\u06cc\u0627',
        tools_motion: '\u062d\u0631\u06a9\u062a',
        tools_normal: '\u0639\u0627\u062f\u064a',
        tools_larger: '\u0644\u0627 \u0644\u0648\u06cc',
        tools_largest: '\u062a\u0631 \u067c\u0648\u0644\u0648 \u0644\u0648\u06cc',
        tools_high_contrast: '\u0644\u0648\u0693 \u062a\u0636\u0627\u062f',
        tools_soft: '\u0646\u0631\u0645',
        tools_dark: '\u062a\u06cc\u0627\u0631\u0647',
        tools_wider: '\u0644\u0627 \u067e\u0631\u0627\u062e',
        tools_off: '\u0628\u0646\u062f',
        tools_on: '\u0641\u0639\u0627\u0644',
        tools_ruler: '\u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u062e\u0637\u200c\u06a9\u0634',
        tools_slower: '\u0644\u0627 \u0648\u0631\u0648',
        tools_faster: '\u0644\u0627 \u0686\u067c\u06a9',
        about_file: '\u062f \u062f\u06d0 \u0641\u0627\u06cc\u0644 \u067e\u0647 \u0627\u0693\u0647',
        keep_results: '\u0632\u0645\u0627 \u067e\u0627\u06cc\u0644\u06d0 \u0648\u0633\u0627\u062a\u0626',
        switch_pathway: '\u0644\u0627\u0631\u0647 \u0628\u062f\u0644\u0647 \u06a9\u0693\u0626',
        print: '\u0686\u0627\u067e',
        undo: '\u0628\u06d0\u0631\u062a\u0647 \u0631\u0627\u06ab\u0631\u0681\u0648\u0644',
        hide_hint: '\u0627\u0634\u0627\u0631\u0647 \u067e\u067c\u0647 \u06a9\u0693\u0626',
        speak_sentence: '\u062c\u0645\u0644\u0647 \u0648\u0644\u0648\u0644\u0626',
        backspace: '\u0648\u0631\u0648\u0633\u062a\u06cc \u067e\u0627\u06a9 \u06a9\u0693\u0626',
        start_timer: '\u067c\u0627\u06cc\u0645\u0631 \u067e\u06cc\u0644 \u06a9\u0693\u0626',
        show_worked_example: '\u06ab\u0627\u0645 \u067e\u0647 \u06ab\u0627\u0645 \u0645\u062b\u0627\u0644 \u0648\u06ab\u0648\u0631\u0626',
        hide_worked_example: '\u0645\u062b\u0627\u0644 \u067e\u067c \u06a9\u0693\u0626',
        read_aloud: '\u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u0648\u0644\u0648\u0644\u0626',
      },
    },
  };

  var SUPPORTED_LANGUAGES = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps'];

  function cleanText(val, maxLen) {
    var s = val == null ? '' : String(val);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += c < 32 || c === 127 ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, maxLen || 240);
  }

  function isBlockedKey(k) {
    return k === '__proto__' || k === 'constructor' || k === 'prototype';
  }

  // FERPA-safe masking for shared-device station deck headers: never exposes full student names.
  function maskStudentLabel(name, slotNumber) {
    var clean = cleanText(name, 60);
    var num = Math.max(1, Math.floor(Number(slotNumber) || 1));
    if (!clean) return 'Student ' + num;
    var parts = clean.split(/\s+/).filter(Boolean).slice(0, 2);
    var masked = parts.map(function (word) {
      var chars = Array.from ? Array.from(word) : word.split('');
      var first = chars[0] || '';
      return chars.length <= 1 ? first + '*' : first + '***';
    }).join(' ');
    return masked || ('Student ' + num);
  }

  function normalizeStationConfig(input) {
    if (input === true) return { enabled: true, maxQueue: STATION_MAX_QUEUE, autoQueueOnFinish: true };
    if (!input || typeof input !== 'object') return { enabled: false, maxQueue: STATION_MAX_QUEUE, autoQueueOnFinish: true };
    var enabled = input.enabled !== false && (input.enabled === true || input.stationMode === true);
    var maxQ = Number(input.maxQueue);
    var bounded = isFinite(maxQ) && maxQ >= 1 ? Math.min(STATION_MAX_QUEUE, Math.floor(maxQ)) : STATION_MAX_QUEUE;
    return { enabled: enabled, maxQueue: bounded, autoQueueOnFinish: input.autoQueueOnFinish !== false };
  }

  function normalizeHomeLanguages(langs, glossary) {
    var out = [];
    var add = function (raw) {
      var code = String(raw || '').trim().toLowerCase().slice(0, 12);
      if (/[-_]/.test(code)) code = code.split(/[-_]/)[0];
      if (SUPPORTED_LANGUAGES.indexOf(code) >= 0 && out.indexOf(code) < 0) out.push(code);
    };
    if (Array.isArray(langs)) langs.forEach(add);
    else if (typeof langs === 'string' && langs.trim()) langs.split(/[,\s]+/).forEach(add);
    if (glossary && typeof glossary === 'object' && !Array.isArray(glossary)) {
      Object.keys(glossary).forEach(function (word) {
        if (isBlockedKey(word)) return;
        var entry = glossary[word];
        if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
          Object.keys(entry).forEach(function (code) {
            if (!isBlockedKey(code) && typeof entry[code] === 'string' && entry[code].trim()) add(code);
          });
        }
      });
    }
    return out;
  }

  function sanitizeGlossary(rawGlossary, allowedLangs) {
    var out = {};
    if (!rawGlossary || typeof rawGlossary !== 'object' || Array.isArray(rawGlossary)) return out;
    var allow = Array.isArray(allowedLangs) && allowedLangs.length ? allowedLangs : SUPPORTED_LANGUAGES;
    var words = Object.keys(rawGlossary).slice(0, 120);
    words.forEach(function (rawWord) {
      if (isBlockedKey(rawWord)) return;
      var word = cleanText(rawWord, 80);
      if (!word || isBlockedKey(word)) return;
      var map = rawGlossary[rawWord];
      if (!map || typeof map !== 'object' || Array.isArray(map)) return;
      var kept = {};
      var normAllow = allow.map(function (c) {
        var s = String(c || '').trim().toLowerCase();
        return /[-_]/.test(s) ? s.split(/[-_]/)[0] : s;
      }).filter(Boolean);
      Object.keys(map).forEach(function (rawKey) {
        if (isBlockedKey(rawKey)) return;
        var norm = String(rawKey || '').trim().toLowerCase();
        if (/[-_]/.test(norm)) norm = norm.split(/[-_]/)[0];
        if (!norm || isBlockedKey(norm) || normAllow.indexOf(norm) < 0) return;
        if (Object.prototype.hasOwnProperty.call(kept, norm)) return;
        var tr = cleanText(map[rawKey], 200);
        if (tr) kept[norm] = tr;
      });
      if (Object.keys(kept).length) out[word] = kept;
    });
    return out;
  }

  // Build an allowlisted, self-contained bilingual bundle containing ONLY selected languages + glossary.
  function bilingualBundle(homeLanguages, rawGlossary) {
    var codes = normalizeHomeLanguages(homeLanguages, rawGlossary);
    if (!codes.length) return null;
    var packs = {};
    codes.forEach(function (code) {
      var src = LANGUAGES[code];
      if (!src) return;
      packs[code] = {
        code: src.code,
        name: src.name,
        nativeName: src.nativeName,
        dir: src.dir,
        strings: Object.assign({}, src.strings),
      };
    });
    var glossary = sanitizeGlossary(rawGlossary, codes);
    return { codes: codes, packs: packs, glossary: glossary };
  }

  // Self-contained student-packet runtime for the Bilingual / Home-Language Bridge.
  // Embedded via Function.prototype.toString() ONLY into packets that opt into homeLanguages/bilingualGlossary.
  // Uses ONLY its opts argument; DOM-built nodes only, no browser storage, no network.
  function takeHomeBilingual(opts) {
    var doc = opts.doc, el = opts.el, data = (opts.lesson && opts.lesson.bilingual) || opts.data || {};
    var codes = Array.isArray(data.codes) ? data.codes : [];
    var packs = data.packs && typeof data.packs === 'object' ? data.packs : {};
    var glossary = data.glossary && typeof data.glossary === 'object' ? data.glossary : {};
    if (!codes.length) return null;
    var isCheckLesson = !!(opts.lesson && (opts.lesson.mode === 'probe' || opts.lesson.mode === 'check' || (opts.lesson.helpPlan && opts.lesson.helpPlan.mode === 'check')));
    var checkIntro = {
      es: 'Escucha o lee con atenci\u00f3n y responde cada pregunta lo mejor que puedas.',
      fr: '\u00c9coute ou lis attentivement et r\u00e9ponds \u00e0 chaque question de ton mieux.',
      zh: '\u8bf7\u4ed4\u7ec6\u542c\u6216\u9605\u8bfb\uff0c\u5c3d\u529b\u56de\u7b54\u6bcf\u4e00\u9053\u9898\u3002',
      ar: '\u0627\u0633\u062a\u0645\u0639 \u0623\u0648 \u0627\u0642\u0631\u0623 \u0628\u0639\u0646\u0627\u064a\u0629 \u0648\u0623\u062c\u0628 \u0639\u0646 \u0643\u0644 \u0633\u0624\u0627\u0644 \u0628\u0623\u0641\u0636\u0644 \u0645\u0627 \u062a\u0633\u062a\u0637\u064a\u0639.',
      vi: 'H\u00e3y l\u1eafng nghe ho\u1eb7c \u0111\u1ecdc k\u1ef9 v\u00e0 tr\u1ea3 l\u1eddi t\u1eebng c\u00e2u h\u1ecfi t\u1ed1t nh\u1ea5t c\u00f3 th\u1ec3.',
      pt: 'Ou\u00e7a ou leia com aten\u00e7\u00e3o e responda a cada pergunta da melhor forma poss\u00edvel.',
      so: 'Si taxaddar leh u dhegeyso ama u akhri oo su\'aal kasta si fiican uga jawaab.',
      ht: 'Koute oswa li ak atansyon epi reponn chak kesyon pi byen ou kapab.',
      sw: 'Sikiliza au soma kwa makini kisha ujibu kila swali kwa uwezo wako wote.',
      fa: '\u0628\u0627 \u062f\u0642\u062a \u06af\u0648\u0634 \u062f\u0647\u06cc\u062f \u06cc\u0627 \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647 \u0647\u0631 \u0633\u0624\u0627\u0644 \u0628\u0647 \u0628\u0647\u062a\u0631\u06cc\u0646 \u0634\u06a9\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f.',
      ln: 'Yok\u00e1 to t\u00e1ng\u00e1 mal\u00e1mu mpe yanol\u00e1 motuna mokomoko ndenge okoki.',
      rw: 'Umva cyangwa usome witonze, maze usubize buri kibazo uko ushoboye.',
      rn: 'Umviriza canke usome witonze, maze wishure ikibazo cose uko ushoboye.',
      ps: '\u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0627\u0648\u0631\u0626 \u06cc\u0627 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u0685\u0648\u0645\u0631\u0647 \u0686\u06d0 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u069a\u0647 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626.',
    };

    var activeCode = '';
    var buttons = [];
    var curOverlay = null;
    var obs = null;

    // Exact-match allowlist for dual-language button/summary subtitles (never mutates textContent).
    var chromeMap = {
      'start': 'start',
      'continue': 'continue',
      'continue where i left off': 'continue',
      'next': 'next',
      'check': 'check',
      'check answer': 'check',
      'check answers': 'check',
      'check my answer': 'check',
      'check my answers': 'check',
      'submit': 'check',
      'skip': 'skip',
      'show hint': 'show_hint',
      'show a hint': 'show_hint',
      'another hint': 'show_hint',
      'hint': 'show_hint',
      'see worked example': 'show_worked_example',
      'show worked example': 'show_worked_example',
      'worked example': 'show_worked_example',
      'hide worked example': 'hide_worked_example',
      'read aloud': 'read_aloud',
      'hear it': 'read_aloud',
      'see my results': 'finish',
      'finish': 'finish',
      'done': 'done',
      'save my work': 'save_work',
      'save my work as a file': 'save_work',
      'ready for next student': 'station_next',
      'try a stretch challenge': 'stretch_button',
      'reading tools': 'reading_tools',
      'more reading tools': 'reading_tools',
      'start over': 'start_over',
      'practice again': 'start_over',
      'back': 'back',
      'previous': 'back',
      'clear': 'clear',
      'reset': 'reset',
      'close': 'close',
      'show my teacher': 'show_teacher',
      'for grown-ups': 'family_note_heading',
      'text size': 'tools_size',
      'colors': 'tools_colors',
      'spacing': 'tools_spacing',
      'letters': 'tools_font',
      'reading focus': 'tools_focus',
      'magnifier': 'tools_lens',
      'voice speed': 'tools_speed',
      'motion': 'tools_motion',
      'normal': 'tools_normal',
      'usual': 'tools_normal',
      'larger': 'tools_larger',
      'largest': 'tools_largest',
      'extra large': 'tools_largest',
      'high contrast': 'tools_high_contrast',
      'soft': 'tools_soft',
      'dark': 'tools_dark',
      'wider': 'tools_wider',
      'extra wide': 'tools_wider',
      'off': 'tools_off',
      'on': 'tools_on',
      'ruler': 'tools_ruler',
      'slower': 'tools_slower',
      'very slow': 'tools_slower',
      'faster': 'tools_faster',
      'fastest': 'tools_faster',
      'about this file': 'about_file',
      'keep my results': 'keep_results',
      'keep my answers': 'keep_results',
      'check my sort': 'check',
      'check order': 'check',
      'check blocks': 'check',
      'check fraction': 'check',
      'check point': 'check',
      'check balance': 'check',
      'check work': 'check',
      'check amount': 'check',
      'check budget': 'check',
      'check choice': 'check',
      'check loads': 'check',
      'check blanks': 'check',
      'submit answer': 'check',
      'submit work': 'check',
      'submit point': 'check',
      'submit blocks': 'check',
      'submit fraction': 'check',
      'submit balance': 'check',
      'submit order': 'check',
      'submit sort': 'check',
      'reset sort': 'reset',
      'reset order': 'reset',
      'reset blocks': 'reset',
      'reset scale': 'reset',
      'clear shading': 'clear',
      'clear grid': 'clear',
      'clear tray': 'clear',
      'clear basket': 'clear',
      'uncheck all': 'clear',
      'switch pathway': 'switch_pathway',
      'hide hint': 'hide_hint',
      'undo hop': 'undo',
      'undo step': 'undo',
      'go back': 'back',
      'print my writing': 'print',
      'print study poster': 'print',
      'print paper backup': 'print',
      'finish writing': 'done',
      'finish checklist': 'done',
      'finish focus block': 'done',
      'done with reset': 'done',
      'complete reflection': 'done',
      'complete adventure': 'done',
      'mark study guide reviewed': 'done',
      'start stage 1': 'start',
      'open communication board': 'start',
      'start timer': 'start_timer',
      'speak sentence': 'speak_sentence',
      'backspace': 'backspace',
      'your code name or first name': 'learner_label',
      'your code name': 'learner_label',
      'pick your code name': 'learner_label',
      'name or initials (optional)': 'learner_label',
      'your name': 'learner_label',
      'type a name instead': 'type_name_instead',
      'pick a code name instead': 'pick_code_instead',
    };
    // 2026-12-09: the first line of the two code-name lists (an <option> can show no subtitle, so its text gains the
    // home-language words after the English; the English is kept in data-en and put back for English).
    var pickerMap = { 'learner-adj': 'pick_adjective', 'learner-animal': 'pick_animal' };

    var syncChrome = function () {
      if (!doc || typeof doc.querySelectorAll !== 'function') return;
      var p = activeCode && packs[activeCode] ? packs[activeCode] : null;
      var s = (p && p.strings) || null;
      var dirAttr = p && p.dir === 'rtl' ? 'rtl' : 'ltr';
      Object.keys(pickerMap).forEach(function (id) {
        var sel = doc.getElementById && doc.getElementById(id), first = sel && sel.options && sel.options[0];
        if (!first || first.value !== '') return;
        if (!first.hasAttribute('data-en')) first.setAttribute('data-en', first.textContent);
        var en = first.getAttribute('data-en'), tr = s && typeof s[pickerMap[id]] === 'string' ? s[pickerMap[id]] : '';
        var want = tr ? en + ' / ' + tr : en;
        if (first.textContent !== want) first.textContent = want;
        if (tr) sel.setAttribute('aria-description', tr); else sel.removeAttribute('aria-description');
      });
      var nodes = doc.querySelectorAll('button, summary, label, .lt-l, .lt-h');
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (!node || !node.hasAttribute) continue;
        if (node.hasAttribute('data-bilingual-lang')) continue;
        if (node.hasAttribute('data-tools-open')) {
          if (s && s.reading_tools) node.setAttribute('aria-description', s.reading_tools);
          else node.removeAttribute('aria-description');
          continue;
        }
        var raw = String(node.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        var key = Object.prototype.hasOwnProperty.call(chromeMap, raw) ? chromeMap[raw] : '';
        var label = s && key && typeof s[key] === 'string' ? s[key] : '';
        if (label) {
          node.setAttribute('data-bi-label', label);
          node.setAttribute('data-bi-dir', dirAttr);
          node.setAttribute('aria-description', label);
        } else if (node.hasAttribute('data-bi-label')) {
          node.removeAttribute('data-bi-label');
          node.removeAttribute('data-bi-dir');
          node.removeAttribute('aria-description');
        }
      }
    };

    var syncObserver = function () {
      if (obs) { try { obs.disconnect(); } catch (_) {} obs = null; }
      if (!activeCode || !packs[activeCode]) return;
      var target = (doc && doc.body) || (doc && doc.getElementById && doc.getElementById('app'));
      if (!target) return;
      var MO = (doc.defaultView && doc.defaultView.MutationObserver) || (typeof MutationObserver === 'function' ? MutationObserver : null);
      if (!MO) return;
      obs = new MO(function () { syncChrome(); });
      try { obs.observe(target, { childList: true, subtree: true, characterData: true }); } catch (_) { obs = null; }
    };

    var setLang = function (code, quiet) {
      var next = code && Object.prototype.hasOwnProperty.call(packs, code) ? code : '';
      activeCode = next;
      buttons.forEach(function (b) {
        var bCode = b.getAttribute('data-bilingual-lang') || '';
        b.setAttribute('aria-pressed', String(bCode === activeCode));
      });
      if (quiet) { syncChrome(); syncObserver(); return; }
      if (opts.announce) {
        var p = activeCode ? packs[activeCode] : null;
        opts.announce(p ? (p.nativeName + ' (' + p.name + ')') : 'English');
      }
      if (curOverlay) curOverlay.paint();
      syncChrome();
      syncObserver();
      if (activeCode && typeof opts.sup === 'function') opts.sup('bilingualBridge');
      else if (activeCode && typeof opts.onBi === 'function') opts.onBi(activeCode);
      if (typeof opts.onChange === 'function') opts.onChange(activeCode);
    };

    var bar = el('div', { class: 'bi-bar', role: 'group', 'aria-label': 'Home language', 'data-bilingual-bar': '' });
    if (codes.length === 1) {
      var single = packs[codes[0]];
      if (single) {
        var singleBtn = el('button', {
          type: 'button',
          class: 'bi-btn',
          lang: single.code,
          dir: single.dir,
          'data-bilingual-lang': single.code,
          'aria-pressed': 'false',
          on: { click: function () { setLang(activeCode === single.code ? '' : single.code); } },
          text: single.nativeName,
        });
        buttons.push(singleBtn);
        bar.appendChild(singleBtn);
      }
    } else {
      var enBtn = el('button', {
        type: 'button',
        class: 'bi-btn',
        lang: 'en',
        'data-bilingual-lang': '',
        'aria-pressed': 'true',
        on: { click: function () { setLang(''); } },
        text: 'EN',
      });
      buttons.push(enBtn);
      bar.appendChild(enBtn);
      codes.forEach(function (code) {
        var p = packs[code];
        if (!p) return;
        var btn = el('button', {
          type: 'button',
          class: 'bi-btn',
          lang: p.code,
          dir: p.dir,
          'data-bilingual-lang': p.code,
          'aria-pressed': 'false',
          on: { click: function () { setLang(activeCode === p.code ? '' : p.code); } },
          text: p.nativeName,
        });
        buttons.push(btn);
        bar.appendChild(btn);
      });
    }

    var wordCharRe = null;
    try { wordCharRe = new RegExp('[\\p{L}\\p{N}_]', 'u'); } catch (_) { wordCharRe = null; }
    var isGlossaryWordChar = function (ch) {
      if (!ch) return false;
      if (wordCharRe) return wordCharRe.test(ch);
      var code = ch.charCodeAt(0);
      if ((code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122) || code === 95) return true;
      if (code < 192 || code === 0x00D7 || code === 0x00F7) return false;
      if ((code >= 0x2000 && code <= 0x206F) || (code >= 0x2E00 && code <= 0x2E7F) || (code >= 0x3000 && code <= 0x303F) || (code >= 0xFE10 && code <= 0xFE6F) || (code >= 0xFF00 && code <= 0xFF65)) return false;
      return true;
    };
    var hasGlossaryWord = function (hayStr, needleStr) {
      if (!hayStr || !needleStr) return false;
      var from = 0;
      while (from <= hayStr.length - needleStr.length) {
        var at = hayStr.indexOf(needleStr, from);
        if (at < 0) return false;
        var prev = at > 0 ? hayStr.charAt(at - 1) : '';
        var next = (at + needleStr.length) < hayStr.length ? hayStr.charAt(at + needleStr.length) : '';
        if (!isGlossaryWordChar(prev) && !isGlossaryWordChar(next)) return true;
        from = at + 1;
      }
      return false;
    };
    var matchGlossary = function (item, code) {
      var matches = [];
      if (isCheckLesson) return matches;
      var keys = Object.keys(glossary);
      if (!keys.length || !code) return matches;
      var hay = '';
      if (item && typeof item === 'object') {
        var parts = [item.word, item.term, item.target, item.prompt, item.sentence, item.passage];
        if (Array.isArray(item.words)) parts = parts.concat(item.words);
        hay = parts.filter(function (v) { return typeof v === 'string' && v; }).join(' ').toLowerCase();
      }
      keys.forEach(function (word) {
        var entry = glossary[word];
        var tr = entry && typeof entry[code] === 'string' ? entry[code] : '';
        if (!tr) return;
        var low = word.toLowerCase();
        if (!item || hasGlossaryWord(hay, low)) matches.push({ word: word, translation: tr });
      });
      return matches;
    };

    var buildOverlay = function (kind, item) {
      var wrap = el('div', { 'data-bilingual-region': kind });
      var paint = function () {
        while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
        if (!activeCode || !packs[activeCode]) { wrap.hidden = true; return; }
        wrap.hidden = false;
        var p = packs[activeCode], s = p.strings || {};
        var dirAttr = p.dir === 'rtl' ? 'rtl' : 'ltr';
        var introText = isCheckLesson ? (s.intro_check || checkIntro[p.code] || '') : (s.intro || '');
        if (kind === 'start') {
          var chips = [s.learner_label, s.start, s.offline_badge].filter(Boolean);
          wrap.appendChild(el('section', { class: 'bi-banner', lang: p.code, dir: dirAttr, 'aria-label': s.directions_heading || p.nativeName, 'data-bilingual-banner': 'start' }, [
            el('p', { class: 'bi-head', text: s.directions_heading || p.nativeName }),
            el('p', { class: 'bi-text', text: introText }),
            chips.length ? el('ul', { class: 'bi-chips' }, chips.map(function (t) { return el('li', { text: t }); })) : null,
          ]));
          if (s.family_note) {
            wrap.appendChild(el('details', { class: 'bi-family', lang: p.code, dir: dirAttr, 'data-bilingual-family': '' }, [
              el('summary', { text: s.family_note_heading || 'Family note' }),
              el('p', { text: s.family_note }),
            ]));
          }
          var allGloss = isCheckLesson ? [] : matchGlossary(null, activeCode);
          if (allGloss.length) {
            wrap.appendChild(el('details', { class: 'bi-family', lang: p.code, dir: dirAttr, 'data-bilingual-glossary': 'all' }, [
              el('summary', { text: (s.glossary_heading || 'Word help') + ' (' + allGloss.length + ')' }),
              el('ul', { class: 'bi-gloss-list' }, allGloss.map(function (g) {
                return el('li', { class: 'bi-gloss-row' }, [
                  el('span', { class: 'bi-gloss-en', lang: 'en', dir: 'ltr', text: g.word }),
                  el('span', { text: g.translation }),
                ]);
              })),
            ]));
          }
        } else if (kind === 'item') {
          var itemChips = (isCheckLesson ? [s.next] : [s.next, s.try_again]).filter(Boolean);
          wrap.appendChild(el('div', { class: 'bi-banner', lang: p.code, dir: dirAttr, 'data-bilingual-banner': 'item' }, [
            el('p', { class: 'bi-head', text: s.directions_heading || p.nativeName }),
            el('p', { class: 'bi-text', text: introText }),
            itemChips.length ? el('ul', { class: 'bi-chips' }, itemChips.map(function (t) { return el('li', { text: t }); })) : null,
          ]));
          var itemGloss = isCheckLesson ? [] : matchGlossary(item, activeCode);
          if (itemGloss.length) {
            wrap.appendChild(el('div', { class: 'bi-glossary', lang: p.code, dir: dirAttr, 'data-bilingual-glossary': 'item' }, [
              el('p', { class: 'bi-head', text: s.glossary_heading || 'Word help' }),
              el('ul', { class: 'bi-gloss-list' }, itemGloss.map(function (g) {
                return el('li', { class: 'bi-gloss-row' }, [
                  el('span', { class: 'bi-gloss-en', lang: 'en', dir: 'ltr', text: g.word }),
                  el('span', { text: g.translation }),
                ]);
              })),
            ]));
          }
        } else if (kind === 'finish') {
          var endChips = [s.save_work, s.station_next].filter(Boolean);
          wrap.appendChild(el('section', { class: 'bi-banner', lang: p.code, dir: dirAttr, 'aria-label': s.done_title || p.nativeName, 'data-bilingual-banner': 'finish' }, [
            el('p', { class: 'bi-head', text: s.done_title || p.nativeName }),
            el('p', { class: 'bi-text', text: s.done_last_step || '' }),
            endChips.length ? el('ul', { class: 'bi-chips' }, endChips.map(function (t) { return el('li', { text: t }); })) : null,
          ]));
          if (s.family_note) {
            wrap.appendChild(el('details', { class: 'bi-family', lang: p.code, dir: dirAttr, 'data-bilingual-family': '' }, [
              el('summary', { text: s.family_note_heading || 'Family note' }),
              el('p', { text: s.family_note }),
            ]));
          }
        }
      };
      paint();
      return { node: wrap, paint: paint };
    };

    var mountToBar = function (toolBar) {
      if (!toolBar) return;
      if (bar.parentNode !== toolBar) toolBar.insertBefore(bar, toolBar.firstChild);
    };
    if (opts.bar) mountToBar(opts.bar);
    // 2026-12-09: a file made with ONE home language opens in it (the student can still press it off). With several,
    // the file opens in English, as before, since no one language is the student's. data.startOn: false keeps English.
    var startCode = codes.length === 1 && packs[codes[0]] && data.startOn !== false ? codes[0] : '';
    if (startCode) setLang(startCode, true);
    // Back to how the file opened (the next student on a shared device).
    var reset = function () { setLang(startCode, true); };
    var view = function (kind, item) {
      curOverlay = buildOverlay(kind, item || null);
      if (activeCode) {
        syncChrome();
        if (typeof Promise === 'function') Promise.resolve().then(syncChrome);
        if (kind === 'item' && typeof opts.sup === 'function') opts.sup('bilingualBridge');
      }
      return curOverlay.node;
    };
    var ctxApi = {
      lang: function () { return activeCode; },
      pack: function () { return activeCode && packs[activeCode] ? packs[activeCode] : null; },
      dir: function () { return activeCode && packs[activeCode] ? packs[activeCode].dir : 'ltr'; },
      syncChrome: syncChrome,
      glossary: function (word) {
        if (isCheckLesson || !activeCode || !word) return '';
        var low = String(word).trim().toLowerCase();
        var keys = Object.keys(glossary);
        for (var i = 0; i < keys.length; i++) {
          if (keys[i].toLowerCase() === low) return (glossary[keys[i]] && glossary[keys[i]][activeCode]) || '';
        }
        return '';
      },
    };

    return {
      bar: bar,
      mountToBar: mountToBar,
      ctx: ctxApi,
      lang: ctxApi.lang,
      pack: ctxApi.pack,
      dir: ctxApi.dir,
      glossary: ctxApi.glossary,
      syncChrome: syncChrome,
      setLang: setLang,
      reset: reset,
      buildOverlay: buildOverlay,
      view: view,
      v: view,
      doc: doc,
    };
  }

  // Reusable DOM-built helpers for Waves 2-5 teacher maker pages.
  function createStationConfigControl(doc, options) {
    var o = options || {};
    var id = cleanText(o.id || 'opt-station-mode', 40) || 'opt-station-mode';
    var labelText = cleanText(o.label || 'Shared device / station mode (let multiple students take turns and queue sealed QRs)', 200);
    var input = doc.createElement('input');
    input.type = 'checkbox';
    input.id = id;
    input.checked = !!o.checked;
    if (typeof o.onChange === 'function') {
      input.addEventListener('change', function () { o.onChange(!!input.checked); });
    }
    var label = doc.createElement('label');
    label.className = o.className || 'qr-check-opt';
    label.appendChild(input);
    label.appendChild(doc.createTextNode(' ' + labelText));
    return { node: label, input: input, isEnabled: function () { return !!input.checked; } };
  }

  function listLanguages() {
    return SUPPORTED_LANGUAGES.map(function (c) { return LANGUAGES[c]; }).filter(Boolean);
  }

  function renderBilingualPreview(doc, hostEl, selectedCodes, opts) {
    if (!doc || !hostEl) return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var isCheck = o.mode === 'probe' || o.mode === 'check' || o.isCheck === true;
    var codes = normalizeHomeLanguages(selectedCodes || []);
    var isPillList = !!(hostEl.classList && hostEl.classList.contains('pill-list'));
    var box = null;
    if (!isPillList && typeof hostEl.querySelector === 'function') {
      box = hostEl.querySelector('[data-bi-preview="1"]');
    }
    if (!box && isPillList) {
      var next = hostEl.nextElementSibling;
      if (next && typeof next.getAttribute === 'function' && next.getAttribute('data-bi-preview') === '1') box = next;
    }
    if (!box) {
      box = doc.createElement('div');
      box.className = 'bi-preview';
      box.setAttribute('data-bi-preview', '1');
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'Preview of home-language directions');
      if (isPillList && hostEl.parentNode) {
        hostEl.parentNode.insertBefore(box, hostEl.nextSibling);
      } else {
        hostEl.appendChild(box);
      }
    }
    box.textContent = '';
    if (!codes.length) {
      box.hidden = true;
      return box;
    }
    box.hidden = false;
    var bar = doc.createElement('div');
    bar.className = 'bi-preview-bar';
    var head = doc.createElement('p');
    head.className = 'bi-preview-head';
    head.textContent = isCheck ? 'Offline Check directions students will see' : 'Offline directions students will see';
    bar.appendChild(head);
    var copyTextParts = [];
    codes.forEach(function (code) {
      var p = LANGUAGES[code];
      if (!p || !p.strings) return;
      var lines = [];
      var introText = isCheck
        ? (p.strings.intro_check || CHECK_INTROS[code] || p.strings.intro || '')
        : (p.strings.intro || '');
      if (p.strings.directions_heading) lines.push(p.strings.directions_heading);
      if (introText) lines.push(introText);
      if (!isCheck && p.strings.family_note) lines.push(p.strings.family_note);
      if (lines.length) copyTextParts.push(lines.join('\n'));
    });
    if (copyTextParts.length) {
      var copyBtn = doc.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-text btn-small bi-copy-btn';
      copyBtn.setAttribute('data-copy-bi-note', '1');
      var copyLabel = isCheck ? 'Copy directions' : 'Copy family note';
      copyBtn.textContent = copyLabel;
      var payload = copyTextParts.join('\n\n');
      copyBtn.addEventListener('click', function () {
        var done = function () {
          copyBtn.textContent = 'Copied';
          var win = doc.defaultView || root;
          if (win && typeof win.setTimeout === 'function') {
            win.setTimeout(function () { copyBtn.textContent = copyLabel; }, 2000);
          }
        };
        var fallbackCopy = function () {
          try {
            if (!doc || typeof doc.createElement !== 'function' || !doc.body) return;
            var ta = doc.createElement('textarea');
            ta.value = payload;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '-9999px';
            ta.style.left = '-9999px';
            ta.style.opacity = '0';
            doc.body.appendChild(ta);
            ta.focus();
            ta.select();
            var ok = typeof doc.execCommand === 'function' && doc.execCommand('copy');
            doc.body.removeChild(ta);
            if (ok) done();
          } catch (_) {}
        };
        var nav = (doc.defaultView && doc.defaultView.navigator) || (root && root.navigator);
        if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
          try {
            var cp = nav.clipboard.writeText(payload);
            if (cp && typeof cp.then === 'function') cp.then(done, fallbackCopy);
            else fallbackCopy();
          } catch (_) {
            fallbackCopy();
          }
        } else {
          fallbackCopy();
        }
      });
      bar.appendChild(copyBtn);
    }
    box.appendChild(bar);
    codes.forEach(function (code) {
      var pack = LANGUAGES[code];
      if (!pack || !pack.strings) return;
      var item = doc.createElement('div');
      item.className = 'bi-preview-item';
      item.setAttribute('lang', pack.code);
      item.setAttribute('dir', pack.dir || 'ltr');
      item.setAttribute('data-bi-preview-lang', pack.code);
      var titleRow = doc.createElement('div');
      titleRow.className = 'bi-preview-title';
      var strong = doc.createElement('strong');
      strong.textContent = pack.strings.directions_heading || (pack.name + ' (' + pack.nativeName + ')');
      titleRow.appendChild(strong);
      if (pack.dir === 'rtl') {
        var badge = doc.createElement('span');
        badge.className = 'bi-preview-rtl';
        badge.setAttribute('dir', 'ltr');
        badge.textContent = 'RTL';
        titleRow.appendChild(badge);
      }
      item.appendChild(titleRow);
      var body = doc.createElement('p');
      body.className = 'bi-preview-copy';
      body.textContent = isCheck
        ? (pack.strings.intro_check || CHECK_INTROS[code] || pack.strings.intro || '')
        : (pack.strings.intro || '');
      item.appendChild(body);
      box.appendChild(item);
    });
    return box;
  }

  function createBilingualPickerControl(doc, options) {
    var o = options || {};
    var initial = normalizeHomeLanguages(o.selected || []);
    var fieldset = doc.createElement('fieldset');
    fieldset.className = o.className || 'bi-picker';
    var legend = doc.createElement('legend');
    legend.textContent = cleanText(o.legend || 'Optional home-language bridge (curated offline directions)', 140);
    fieldset.appendChild(legend);
    var inputs = {};
    var getSelected = function () {
      return SUPPORTED_LANGUAGES.filter(function (c) { return inputs[c] && inputs[c].checked; });
    };
    var previewOpts = { mode: o.mode, isCheck: o.isCheck };
    var notify = function () {
      var chosen = getSelected();
      renderBilingualPreview(doc, fieldset, chosen, previewOpts);
      if (typeof o.onChange === 'function') o.onChange(chosen);
    };
    SUPPORTED_LANGUAGES.forEach(function (code) {
      var pack = LANGUAGES[code];
      var lbl = doc.createElement('label');
      lbl.className = 'bi-picker-opt';
      var cb = doc.createElement('input');
      cb.type = 'checkbox';
      cb.value = code;
      cb.checked = initial.indexOf(code) >= 0;
      cb.addEventListener('change', notify);
      inputs[code] = cb;
      lbl.appendChild(cb);
      lbl.appendChild(doc.createTextNode(' ' + pack.name + ' (' + pack.nativeName + ')'));
      fieldset.appendChild(lbl);
    });
    renderBilingualPreview(doc, fieldset, initial, previewOpts);
    var sync = function (codes, syncOpts) {
      if (syncOpts && typeof syncOpts === 'object') {
        if (syncOpts.mode !== undefined) previewOpts.mode = syncOpts.mode;
        if (syncOpts.isCheck !== undefined) previewOpts.isCheck = syncOpts.isCheck;
      }
      var chosen = normalizeHomeLanguages(codes || []);
      SUPPORTED_LANGUAGES.forEach(function (c) {
        if (inputs[c]) inputs[c].checked = chosen.indexOf(c) >= 0;
      });
      renderBilingualPreview(doc, fieldset, chosen, previewOpts);
    };
    return { node: fieldset, getSelected: getSelected, sync: sync };
  }

  var CHECK_INTROS = {
    es: 'Escucha o lee con atenci\u00f3n y responde cada pregunta lo mejor que puedas.',
    fr: '\u00c9coute ou lis attentivement et r\u00e9ponds \u00e0 chaque question de ton mieux.',
    zh: '\u8bf7\u4ed4\u7ec6\u542c\u6216\u9605\u8bfb\uff0c\u5c3d\u529b\u56de\u7b54\u6bcf\u4e00\u9053\u9898\u3002',
    ar: '\u0627\u0633\u062a\u0645\u0639 \u0623\u0648 \u0627\u0642\u0631\u0623 \u0628\u0639\u0646\u0627\u064a\u0629 \u0648\u0623\u062c\u0628 \u0639\u0646 \u0643\u0644 \u0633\u0624\u0627\u0644 \u0628\u0623\u0641\u0636\u0644 \u0645\u0627 \u062a\u0633\u062a\u0637\u064a\u0639.',
    vi: 'H\u00e3y l\u1eafng nghe ho\u1eb7c \u0111\u1ecdc k\u1ef9 v\u00e0 tr\u1ea3 l\u1eddi t\u1eebng c\u00e2u h\u1ecfi t\u1ed1t nh\u1ea5t c\u00f3 th\u1ec3.',
    pt: 'Ou\u00e7a ou leia com aten\u00e7\u00e3o e responda a cada pergunta da melhor forma poss\u00edvel.',
    so: 'Si taxaddar leh u dhegeyso ama u akhri oo su\'aal kasta si fiican uga jawaab.',
    ht: 'Koute oswa li ak atansyon epi reponn chak kesyon pi byen ou kapab.',
    sw: 'Sikiliza au soma kwa makini kisha ujibu kila swali kwa uwezo wako wote.',
    fa: '\u0628\u0627 \u062f\u0642\u062a \u06af\u0648\u0634 \u062f\u0647\u06cc\u062f \u06cc\u0627 \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647 \u0647\u0631 \u0633\u0624\u0627\u0644 \u0628\u0647 \u0628\u0647\u062a\u0631\u06cc\u0646 \u0634\u06a9\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f.',
    ln: 'Yok\u00e1 to t\u00e1ng\u00e1 mal\u00e1mu mpe yanol\u00e1 motuna mokomoko ndenge okoki.',
    rw: 'Umva cyangwa usome witonze, maze usubize buri kibazo uko ushoboye.',
    rn: 'Umviriza canke usome witonze, maze wishure ikibazo cose uko ushoboye.',
    ps: '\u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0627\u0648\u0631\u0626 \u06cc\u0627 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u0685\u0648\u0645\u0631\u0647 \u0686\u06d0 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u069a\u0647 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626.',
  };
  SUPPORTED_LANGUAGES.forEach(function (lc) {
    if (LANGUAGES[lc] && LANGUAGES[lc].strings && !LANGUAGES[lc].strings.intro_check && CHECK_INTROS[lc]) {
      LANGUAGES[lc].strings.intro_check = CHECK_INTROS[lc];
    }
  });

  var api = {
    STATION_MAX_QUEUE: STATION_MAX_QUEUE,
    STATION_LABELS: STATION_LABELS,
    STATION_CSS: STATION_CSS,
    BILINGUAL_CSS: BILINGUAL_CSS,
    SUPPORTED_LANGUAGES: SUPPORTED_LANGUAGES,
    LANGUAGES: LANGUAGES,
    CHECK_INTROS: CHECK_INTROS,
    listLanguages: listLanguages,
    maskStudentLabel: maskStudentLabel,
    normalizeStationConfig: normalizeStationConfig,
    normalizeHomeLanguages: normalizeHomeLanguages,
    sanitizeGlossary: sanitizeGlossary,
    bilingualBundle: bilingualBundle,
    takeHomeBilingual: takeHomeBilingual,
    renderBilingualPreview: renderBilingualPreview,
    createStationConfigControl: createStationConfigControl,
    createBilingualPickerControl: createBilingualPickerControl,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketStationBilingual = api;
})(typeof window !== 'undefined' ? window : globalThis);
