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

  var CONTROL_CSS = [
    'button[data-bi-label]::after,summary[data-bi-label]::after,label[data-bi-label]::after,.lt-l[data-bi-label]::after,.lt-h[data-bi-label]::after{content:attr(data-bi-label);display:block;font-size:max(1rem,1em);font-weight:600;line-height:1.5;white-space:normal;overflow-wrap:anywhere;margin-top:4px}',
    'button[data-bi-dir=rtl]::after,summary[data-bi-dir=rtl]::after,label[data-bi-dir=rtl]::after,.lt-l[data-bi-dir=rtl]::after,.lt-h[data-bi-dir=rtl]::after{direction:rtl;unicode-bidi:isolate}',
    '.lt-tabs button[data-bi-label]{max-width:100%;white-space:normal}',
  ].join('\n');

  var BILINGUAL_CSS = [
    '.bi-bar{display:inline-flex;min-width:0;max-width:100%;flex-wrap:wrap;align-items:center;gap:6px;margin-inline-end:auto}',
    '.bi-btn{min-height:44px;min-width:44px;padding:6px 12px;max-width:100%;white-space:normal;overflow-wrap:anywhere;font-size:max(1rem,1em);line-height:1.5;border-radius:999px;border:2px solid var(--line);background:var(--card);color:var(--ink)}',
    '.bi-btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '.bi-bar .bi-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.bi-menu{max-width:100%}.bi-menu summary{cursor:pointer;box-sizing:border-box;min-height:44px;padding:8px 12px;border:2px solid var(--line);border-radius:12px;font-size:max(1rem,1em);font-weight:700;overflow-wrap:anywhere}.bi-options{display:flex;flex-wrap:wrap;gap:6px;margin-block:8px;max-height:45vh;overflow:auto;padding:5px}',
    '.bi-banner{margin:0 0 12px;padding:12px 14px;border:1px solid var(--line);border-inline-start:4px solid var(--accent);border-radius:12px;background:var(--soft)}',
    '.bi-banner[dir=rtl],.bi-glossary[dir=rtl],.bi-family[dir=rtl]{text-align:right}',
    '.bi-head{margin:0 0 4px;font-size:max(1rem,1em);font-weight:700;color:var(--ink);line-height:1.5}',
    '.bi-text{margin:0}.bi-text,.bi-glossary,.bi-family{font-size:max(1.125rem,1em);line-height:1.6;overflow-wrap:anywhere}',
    '.bi-chips{display:flex;flex-wrap:wrap;gap:6px 10px;margin:8px 0 0;padding:0;list-style:none;font-size:max(1rem,1em);line-height:1.5;overflow-wrap:anywhere}',
    '.bi-chips li{padding:3px 9px;border-radius:8px;background:var(--card);border:1px solid var(--line)}',
    '.bi-glossary{margin:0 0 12px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}',
    '.bi-gloss-list{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px}',
    '.bi-gloss-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:6px 10px;border-radius:8px;background:var(--soft)}',
    '.bi-gloss-en{font-weight:700}',
    '.bi-family{margin:12px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--soft)}',
    '.bi-family summary{cursor:pointer;min-height:44px;padding:4px 0;font-weight:700}',
    '.bi-family p{margin:6px 0 0;font-size:inherit;line-height:1.6}',
    CONTROL_CSS,
    '.lt-bar:has(.bi-bar),[data-step] .lt-bar:has(.bi-bar){flex-wrap:wrap;max-width:100%}',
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
        copy_tsv: 'Copiar para una hoja de cálculo',
        tools_ocean: 'Océano',
        tools_sunny: 'Soleado',
        tools_forest: 'Bosque',
        tools_rose: 'Rosa',

        stop_check: 'Terminar la prueba',
        confirm_stop: 'Adulto: pulsa otra vez para terminar',
        skip_audio: 'Saltar la prueba de audio',
        choices: 'Opciones de respuesta',
        save_results: 'Guardar mis resultados',
        tools_look: 'Vista',
        tools_read: 'Lectura',
        tools_access: 'Accesibilidad',
        tools_custom: 'Tamaño y colores personalizados',
        tools_exact: 'Tamaño exacto',
        tools_bg: 'Fondo',
        tools_text: 'Texto',

        cover_answer: 'Cubre la respuesta',
        progress: 'Progreso',
        hear_word: 'Escucha la palabra',
        hear_question: 'Escucha la pregunta',
        hear_sounds: 'Escucha los sonidos',
        listen_again: 'Escucha otra vez',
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
        copy_tsv: 'Copiar para uma planilha',
        tools_ocean: 'Oceano',
        tools_sunny: 'Ensolarado',
        tools_forest: 'Floresta',
        tools_rose: 'Rosa',

        stop_check: 'Encerrar o teste',
        confirm_stop: 'Adulto: pressione de novo para encerrar',
        skip_audio: 'Pular o teste de áudio',
        choices: 'Opções de resposta',
        save_results: 'Salvar meus resultados',
        tools_look: 'Visual',
        tools_read: 'Leitura',
        tools_access: 'Acessibilidade',
        tools_custom: 'Personalizar tamanho e cores',
        tools_exact: 'Tamanho exato',
        tools_bg: 'Fundo',
        tools_text: 'Texto',

        cover_answer: 'Cubra a resposta',
        progress: 'Progresso',
        hear_word: 'Ouça a palavra',
        hear_question: 'Ouça a pergunta',
        hear_sounds: 'Ouça os sons',
        listen_again: 'Ouça de novo',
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
        copy_tsv: 'Copier pour un tableur',
        tools_ocean: 'Océan',
        tools_sunny: 'Soleil',
        tools_forest: 'Forêt',
        tools_rose: 'Rose',

        stop_check: 'Arrêter le test',
        confirm_stop: 'Adulte : appuyez encore pour terminer',
        skip_audio: 'Passer le test audio',
        choices: 'Choix de réponses',
        save_results: 'Enregistrer mes résultats',
        tools_look: 'Affichage',
        tools_read: 'Lecture',
        tools_access: 'Accessibilité',
        tools_custom: 'Taille et couleurs au choix',
        tools_exact: 'Taille exacte',
        tools_bg: 'Fond',
        tools_text: 'Texte',

        cover_answer: 'Cache la réponse',
        progress: 'Progression',
        hear_word: 'Écoute le mot',
        hear_question: 'Écoute la question',
        hear_sounds: 'Écoute les sons',
        listen_again: 'Écoute encore',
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
        copy_tsv: 'نسخ لجدول بيانات',
        tools_ocean: 'المحيط',
        tools_sunny: 'مشمس',
        tools_forest: 'الغابة',
        tools_rose: 'وردي',

        stop_check: 'إنهاء الاختبار',
        confirm_stop: 'للبالغين: اضغط مرة أخرى للإنهاء',
        skip_audio: 'تخطّي فحص الصوت',
        choices: 'خيارات الإجابة',
        save_results: 'حفظ نتائجي',
        tools_look: 'العرض',
        tools_read: 'القراءة',
        tools_access: 'تسهيلات الاستخدام',
        tools_custom: 'تخصيص الحجم والألوان',
        tools_exact: 'الحجم الدقيق',
        tools_bg: 'الخلفية',
        tools_text: 'النص',

        cover_answer: 'أخفِ الإجابة',
        progress: 'التقدم',
        hear_word: 'استمع إلى الكلمة',
        hear_question: 'استمع إلى السؤال',
        hear_sounds: 'استمع إلى الأصوات',
        listen_again: 'استمع مرة أخرى',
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
        copy_tsv: 'Sao chép vào bảng tính',
        tools_ocean: 'Đại dương',
        tools_sunny: 'Nắng',
        tools_forest: 'Rừng',
        tools_rose: 'Hồng',

        stop_check: 'Dừng bài kiểm tra',
        confirm_stop: 'Người lớn nhấn lần nữa để kết thúc',
        skip_audio: 'Bỏ qua kiểm tra âm thanh',
        choices: 'Các lựa chọn trả lời',
        save_results: 'Lưu kết quả của em',
        tools_look: 'Hiển thị',
        tools_read: 'Đọc',
        tools_access: 'Trợ năng',
        tools_custom: 'Chọn cỡ chữ và màu',
        tools_exact: 'Cỡ chữ chính xác',
        tools_bg: 'Nền',
        tools_text: 'Văn bản',

        cover_answer: 'Che đáp án',
        progress: 'Tiến độ',
        hear_word: 'Nghe từ',
        hear_question: 'Nghe câu hỏi',
        hear_sounds: 'Nghe các âm',
        listen_again: 'Nghe lại',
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
        copy_tsv: '复制到电子表格',
        tools_ocean: '海洋',
        tools_sunny: '阳光',
        tools_forest: '森林',
        tools_rose: '玫瑰',

        stop_check: '结束测试',
        confirm_stop: '请大人再按一次结束测试',
        skip_audio: '跳过声音检查',
        choices: '答案选项',
        save_results: '保存我的结果',
        tools_look: '显示',
        tools_read: '阅读',
        tools_access: '辅助功能',
        tools_custom: '自定义字号和颜色',
        tools_exact: '精确字号',
        tools_bg: '背景',
        tools_text: '文字',

        cover_answer: '遮住答案',
        progress: '进度',
        hear_word: '听单词',
        hear_question: '听问题',
        hear_sounds: '听发音',
        listen_again: '再听一遍',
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
        copy_tsv: 'U guuri xaashida xisaabta',
        tools_ocean: 'Badweyn',
        tools_sunny: 'Qorrax',
        tools_forest: 'Kaynta',
        tools_rose: 'Casaan khafiif ah',

        stop_check: 'Jooji imtixaanka',
        confirm_stop: 'Qof weyn: mar kale riix si aad u dhammayso',
        skip_audio: 'Ka gudub hubinta codka',
        choices: 'Jawaabaha la kala dooranayo',
        save_results: 'Kaydi natiijooyinkayga',
        tools_look: 'Muuqaal',
        tools_read: 'Akhris',
        tools_access: 'Fududaynta isticmaalka',
        tools_custom: 'Dooro cabbirka iyo midabbada',
        tools_exact: 'Cabbirka saxda ah',
        tools_bg: 'Gadaal',
        tools_text: 'Qoraal',

        cover_answer: 'Qari jawaabta',
        progress: 'Horumarka',
        hear_word: 'Dhegeyso erayga',
        hear_question: 'Dhegeyso su’aasha',
        hear_sounds: 'Dhegeyso dhawaaqyada',
        listen_again: 'Mar kale dhegeyso',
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
        copy_tsv: 'Kopye pou yon fèy kalkil',
        tools_ocean: 'Oseyan',
        tools_sunny: 'Solèy',
        tools_forest: 'Forè',
        tools_rose: 'Woz',

        stop_check: 'Fini tès la',
        confirm_stop: 'Granmoun: peze ankò pou fini',
        skip_audio: 'Sote tès son an',
        choices: 'Chwa repons yo',
        save_results: 'Sove rezilta mwen yo',
        tools_look: 'Aparans',
        tools_read: 'Lekti',
        tools_access: 'Aksesibilite',
        tools_custom: 'Chwazi gwosè ak koulè',
        tools_exact: 'Gwosè egzak',
        tools_bg: 'Fon',
        tools_text: 'Tèks',

        cover_answer: 'Kache repons lan',
        progress: 'Pwogrè',
        hear_word: 'Koute mo a',
        hear_question: 'Koute kesyon an',
        hear_sounds: 'Koute son yo',
        listen_again: 'Koute ankò',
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
        copy_tsv: 'Nakili kwa lahajedwali',
        tools_ocean: 'Bahari',
        tools_sunny: 'Jua',
        tools_forest: 'Msitu',
        tools_rose: 'Waridi',

        stop_check: 'Maliza jaribio',
        confirm_stop: 'Mtu mzima: bonyeza tena ili kumaliza',
        skip_audio: 'Ruka ukaguzi wa sauti',
        choices: 'Majibu ya kuchagua',
        save_results: 'Hifadhi matokeo yangu',
        tools_look: 'Mwonekano',
        tools_read: 'Kusoma',
        tools_access: 'Ufikivu',
        tools_custom: 'Chagua ukubwa na rangi',
        tools_exact: 'Ukubwa kamili',
        tools_bg: 'Mandharinyuma',
        tools_text: 'Maandishi',

        cover_answer: 'Funika jibu',
        progress: 'Maendeleo',
        hear_word: 'Sikiliza neno',
        hear_question: 'Sikiliza swali',
        hear_sounds: 'Sikiliza sauti',
        listen_again: 'Sikiliza tena',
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
        copy_tsv: 'کپی برای صفحه‌گسترده',
        tools_ocean: 'اقیانوس',
        tools_sunny: 'آفتابی',
        tools_forest: 'جنگل',
        tools_rose: 'صورتی',

        stop_check: 'پایان آزمون',
        confirm_stop: 'بزرگسال: برای پایان دوباره فشار دهید',
        skip_audio: 'رد شدن از بررسی صدا',
        choices: 'گزینه‌های پاسخ',
        save_results: 'ذخیرهٔ نتایج من',
        tools_look: 'نمایش',
        tools_read: 'خواندن',
        tools_access: 'دسترس‌پذیری',
        tools_custom: 'تنظیم اندازه و رنگ‌ها',
        tools_exact: 'اندازهٔ دقیق',
        tools_bg: 'پس‌زمینه',
        tools_text: 'متن',

        cover_answer: 'پاسخ را بپوشان',
        progress: 'پیشرفت',
        hear_word: 'به کلمه گوش بده',
        hear_question: 'به پرسش گوش بده',
        hear_sounds: 'به صداها گوش بده',
        listen_again: 'دوباره گوش بده',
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
        copy_tsv: 'Kopiá mpo na etanda ya mituya',
        tools_ocean: 'Mbú',
        tools_sunny: 'Moi',
        tools_forest: 'Zámba',
        tools_rose: 'Rose',

        stop_check: 'Sukisá momekano',
        confirm_stop: 'Mokóló: finá lisusu mpo na kosukisa',
        skip_audio: 'Lekisá komeka mongongo',
        choices: 'Biyano ya kopona',
        save_results: 'Batelá matomba na ngai',
        tools_look: 'Emonaneli',
        tools_read: 'Botángi',
        tools_access: 'Lisalisi',
        tools_custom: 'Poná bonene mpe balangi',
        tools_exact: 'Bonene ya sikisiki',
        tools_bg: 'Nsima',
        tools_text: 'Makomi',

        cover_answer: 'Zipá eyano',
        progress: 'Bokoli',
        hear_word: 'Yoká liloba',
        hear_question: 'Yoká motuna',
        hear_sounds: 'Yoká mingongo',
        listen_again: 'Yoká lisusu',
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
        copy_tsv: 'Koporora mu mbonerahamwe',
        tools_ocean: 'Inyanja',
        tools_sunny: 'Izuba',
        tools_forest: 'Ishyamba',
        tools_rose: 'Iroza',

        stop_check: 'Soza isuzuma',
        confirm_stop: 'Umuntu mukuru: kanda nanone kugira ngo usoze',
        skip_audio: 'Simbuka igenzura ry’amajwi',
        choices: 'Ibisubizo wahitamo',
        save_results: 'Bika ibisubizo byanjye',
        tools_look: 'Imigaragarire',
        tools_read: 'Gusoma',
        tools_access: 'Ubufasha',
        tools_custom: 'Hitamo ingano n’amabara',
        tools_exact: 'Ingano nyayo',
        tools_bg: 'Inyuma',
        tools_text: 'Inyandiko',

        cover_answer: 'Hisha igisubizo',
        progress: 'Aho ugeze',
        hear_word: 'Umva ijambo',
        hear_question: 'Umva ikibazo',
        hear_sounds: 'Umva amajwi',
        listen_again: 'Ongera wumve',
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
        copy_tsv: 'Koporora mu mbonerahamwe',
        tools_ocean: 'Ikiyaga',
        tools_sunny: 'Izuba',
        tools_forest: 'Ishamba',
        tools_rose: 'Iroza',

        stop_check: 'Sozera ikigeragezo',
        confirm_stop: 'Umuntu mukuru: subira ufyonde kugira ngo usoze',
        skip_audio: 'Simba isuzuma ry’amajwi',
        choices: 'Inyishu wohitamwo',
        save_results: 'Bika inyishu zanje',
        tools_look: 'Uko biboneka',
        tools_read: 'Gusoma',
        tools_access: 'Imfashanyo',
        tools_custom: 'Hitamwo ingero n’amabara',
        tools_exact: 'Urugero nyarwo',
        tools_bg: 'Inyuma',
        tools_text: 'Ivyanditswe',

        cover_answer: 'Hisha inyishu',
        progress: 'Aho ugeze',
        hear_word: 'Umviriza ijambo',
        hear_question: 'Umviriza ikibazo',
        hear_sounds: 'Umviriza amajwi',
        listen_again: 'Subira kwumviriza',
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
        copy_tsv: 'د حساب پاڼې لپاره کاپي کړئ',
        tools_ocean: 'سمندر',
        tools_sunny: 'لمر',
        tools_forest: 'ځنګل',
        tools_rose: 'ګلابي',

        stop_check: 'ازموینه پای ته ورسوئ',
        confirm_stop: 'لوی کس دې د پای لپاره بیا کېکاږي',
        skip_audio: 'د غږ کتنه تېره کړئ',
        choices: 'د ځواب انتخابونه',
        save_results: 'زما پایلې خوندي کړئ',
        tools_look: 'بڼه',
        tools_read: 'لوستل',
        tools_access: 'لاسرسی',
        tools_custom: 'اندازه او رنګونه وټاکئ',
        tools_exact: 'کره اندازه',
        tools_bg: 'شالید',
        tools_text: 'متن',

        cover_answer: 'ځواب پټ کړئ',
        progress: 'پرمختګ',
        hear_word: 'کلمه واورئ',
        hear_question: 'پوښتنه واورئ',
        hear_sounds: 'غږونه واورئ',
        listen_again: 'بیا واورئ',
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

  // These packs accompany Word Sounds recordings. Other makers use the complete shared packs.
  var WORD_SOUND_TEXT_PACKS = {
    uk: { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', dir: 'ltr', strings: {
      directions_heading: "Вказівки",
      intro: "Уважно слухай або читай і відповідай на кожне запитання.",
      learner_label: "Твоє ім’я або кодове ім’я",
      pick_adjective: "Вибери прикметник",
      pick_animal: "Вибери тварину",
      type_name_instead: "Ввести ім’я",
      pick_code_instead: "Вибрати кодове ім’я",
      start: "Почати",
      continue: "Продовжити",
      next: "Далі",
      finish: "Показати мої результати",
      save_work: "Зберегти роботу",
      done_title: "Готово!",
      done_last_step: "Збережи роботу й покажи її вчителю.",
      check: "Перевірити",
      skip: "Пропустити",
      reading_tools: "Засоби для читання",
      start_over: "Почати спочатку",
      back: "Назад",
      close: "Закрити",
      hear_word: "Послухати слово",
      hear_question: "Послухати запитання",
      hear_sounds: "Послухати звуки",
      listen_again: "Послухати ще раз",
      tools_on: "Увімкнено",
      tools_off: "Вимкнено",
      glossary_heading: "Підказки до слів",
      show_teacher: "Показати вчителю",
      try_again: "Спробуй ще раз. Слухай уважно.",
      correct: "Правильно!",
    } },
    ru: { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr', strings: {
      directions_heading: "Инструкции",
      intro: "Внимательно слушай или читай и отвечай на каждый вопрос.",
      learner_label: "Твоё имя или кодовое имя",
      pick_adjective: "Выбери прилагательное",
      pick_animal: "Выбери животное",
      type_name_instead: "Ввести имя",
      pick_code_instead: "Выбрать кодовое имя",
      start: "Начать",
      continue: "Продолжить",
      next: "Дальше",
      finish: "Показать мои результаты",
      save_work: "Сохранить работу",
      done_title: "Готово!",
      done_last_step: "Сохрани работу и покажи её учителю.",
      check: "Проверить",
      skip: "Пропустить",
      reading_tools: "Настройки чтения",
      start_over: "Начать сначала",
      back: "Назад",
      close: "Закрыть",
      hear_word: "Послушать слово",
      hear_question: "Послушать вопрос",
      hear_sounds: "Послушать звуки",
      listen_again: "Послушать ещё раз",
      tools_on: "Включено",
      tools_off: "Выключено",
      glossary_heading: "Подсказки к словам",
      show_teacher: "Показать учителю",
      try_again: "Попробуй ещё раз. Слушай внимательно.",
      correct: "Верно!",
    } },
    hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', strings: {
      directions_heading: "निर्देश",
      intro: "ध्यान से सुनो या पढ़ो और हर सवाल का जवाब दो।",
      learner_label: "तुम्हारा नाम या कोड नाम",
      pick_adjective: "एक विशेषण चुनो",
      pick_animal: "एक जानवर चुनो",
      type_name_instead: "नाम लिखो",
      pick_code_instead: "कोड नाम चुनो",
      start: "शुरू करो",
      continue: "जारी रखो",
      next: "आगे",
      finish: "मेरे नतीजे दिखाओ",
      save_work: "मेरा काम सेव करो",
      done_title: "काम पूरा हुआ!",
      done_last_step: "अपना काम सेव करो और अपने शिक्षक को दिखाओ।",
      check: "जाँचो",
      skip: "छोड़ो",
      reading_tools: "पढ़ने के साधन",
      start_over: "फिर से शुरू करो",
      back: "पीछे",
      close: "बंद करो",
      hear_word: "शब्द सुनो",
      hear_question: "सवाल सुनो",
      hear_sounds: "आवाज़ें सुनो",
      listen_again: "फिर से सुनो",
      tools_on: "चालू",
      tools_off: "बंद",
      glossary_heading: "शब्दों में मदद",
      show_teacher: "शिक्षक को दिखाओ",
      try_again: "फिर से कोशिश करो। ध्यान से सुनो।",
      correct: "सही है!",
    } },
    bn: { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr', strings: {
      directions_heading: "নির্দেশনা",
      intro: "মন দিয়ে শোনো বা পড়ো আর প্রতিটি প্রশ্নের উত্তর দাও।",
      learner_label: "তোমার নাম বা ছদ্মনাম",
      pick_adjective: "একটি বিশেষণ বেছে নাও",
      pick_animal: "একটি প্রাণী বেছে নাও",
      type_name_instead: "নাম লেখো",
      pick_code_instead: "ছদ্মনাম বেছে নাও",
      start: "শুরু করো",
      continue: "চালিয়ে যাও",
      next: "পরবর্তী",
      finish: "আমার ফলাফল দেখাও",
      save_work: "আমার কাজ সংরক্ষণ করো",
      done_title: "শেষ হয়েছে!",
      done_last_step: "কাজটি সংরক্ষণ করে শিক্ষককে দেখাও।",
      check: "যাচাই করো",
      skip: "এড়িয়ে যাও",
      reading_tools: "পড়ার সরঞ্জাম",
      start_over: "আবার শুরু করো",
      back: "পেছনে",
      close: "বন্ধ করো",
      hear_word: "শব্দটি শোনো",
      hear_question: "প্রশ্নটি শোনো",
      hear_sounds: "ধ্বনিগুলো শোনো",
      listen_again: "আবার শোনো",
      tools_on: "চালু",
      tools_off: "বন্ধ",
      glossary_heading: "শব্দের অর্থ",
      show_teacher: "শিক্ষককে দেখাও",
      try_again: "আবার চেষ্টা করো। মন দিয়ে শোনো।",
      correct: "ঠিক হয়েছে!",
    } },
    ur: { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', strings: {
      directions_heading: "ہدایات",
      intro: "غور سے سنو یا پڑھو اور ہر سوال کا جواب دو۔",
      learner_label: "تمہارا نام یا خفیہ نام",
      pick_adjective: "ایک صفت چنو",
      pick_animal: "ایک جانور چنو",
      type_name_instead: "نام لکھو",
      pick_code_instead: "خفیہ نام چنو",
      start: "شروع کرو",
      continue: "جاری رکھو",
      next: "آگے",
      finish: "میرے نتائج دکھاؤ",
      save_work: "میرا کام محفوظ کرو",
      done_title: "کام مکمل ہوا!",
      done_last_step: "اپنا کام محفوظ کرو اور اپنے استاد کو دکھاؤ۔",
      check: "جواب جانچو",
      skip: "چھوڑ دو",
      reading_tools: "پڑھنے کے اوزار",
      start_over: "دوبارہ شروع کرو",
      back: "پیچھے",
      close: "بند کرو",
      hear_word: "لفظ سنو",
      hear_question: "سوال سنو",
      hear_sounds: "آوازیں سنو",
      listen_again: "دوبارہ سنو",
      tools_on: "چالو",
      tools_off: "بند",
      glossary_heading: "لفظوں کے معنی",
      show_teacher: "استاد کو دکھاؤ",
      try_again: "دوبارہ کوشش کرو۔ غور سے سنو۔",
      correct: "بالکل درست!",
    } },
    ne: { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr', strings: {
      directions_heading: "निर्देशन",
      intro: "ध्यान दिएर सुन वा पढ अनि हरेक प्रश्नको उत्तर देऊ।",
      learner_label: "तिम्रो नाम वा गोप्य नाम",
      pick_adjective: "एउटा विशेषण छान",
      pick_animal: "एउटा जनावर छान",
      type_name_instead: "नाम लेख",
      pick_code_instead: "गोप्य नाम छान",
      start: "सुरु गर",
      continue: "जारी राख",
      next: "अर्को",
      finish: "मेरो नतिजा देखाऊ",
      save_work: "मेरो काम सुरक्षित राख",
      done_title: "सकियो!",
      done_last_step: "आफ्नो काम सुरक्षित राख अनि शिक्षकलाई देखाऊ।",
      check: "जाँच गर",
      skip: "छोड",
      reading_tools: "पढ्ने साधनहरू",
      start_over: "फेरि सुरु गर",
      back: "पछाडि",
      close: "बन्द गर",
      hear_word: "शब्द सुन",
      hear_question: "प्रश्न सुन",
      hear_sounds: "आवाजहरू सुन",
      listen_again: "फेरि सुन",
      tools_on: "चालु",
      tools_off: "बन्द",
      glossary_heading: "शब्दको अर्थ",
      show_teacher: "शिक्षकलाई देखाऊ",
      try_again: "फेरि प्रयास गर। ध्यान दिएर सुन।",
      correct: "ठीक छ!",
    } },
    ko: { code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr', strings: {
      directions_heading: "안내",
      intro: "잘 듣거나 읽고 각 질문에 답해 보세요.",
      learner_label: "이름 또는 별명",
      pick_adjective: "형용사를 고르세요",
      pick_animal: "동물을 고르세요",
      type_name_instead: "이름 입력",
      pick_code_instead: "별명 선택",
      start: "시작",
      continue: "계속하기",
      next: "다음",
      finish: "내 결과 보기",
      save_work: "내 활동 저장",
      done_title: "다 했어요!",
      done_last_step: "활동을 저장하고 선생님께 보여 주세요.",
      check: "확인",
      skip: "건너뛰기",
      reading_tools: "읽기 도구",
      start_over: "처음부터 다시 하기",
      back: "뒤로",
      close: "닫기",
      hear_word: "단어 듣기",
      hear_question: "질문 듣기",
      hear_sounds: "소리 듣기",
      listen_again: "다시 듣기",
      tools_on: "켜짐",
      tools_off: "꺼짐",
      glossary_heading: "낱말 도움말",
      show_teacher: "선생님께 보여 주기",
      try_again: "다시 해 보세요. 잘 들어 보세요.",
      correct: "맞았어요!",
    } },
    tl: { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog', dir: 'ltr', strings: {
      directions_heading: "Mga tagubilin",
      intro: "Makinig o magbasa nang mabuti at sagutin ang bawat tanong.",
      learner_label: "Pangalan o palayaw mo",
      pick_adjective: "Pumili ng pang-uri",
      pick_animal: "Pumili ng hayop",
      type_name_instead: "Maglagay ng pangalan",
      pick_code_instead: "Pumili ng palayaw",
      start: "Magsimula",
      continue: "Magpatuloy",
      next: "Susunod",
      finish: "Tingnan ang resulta ko",
      save_work: "I-save ang gawa ko",
      done_title: "Tapos ka na!",
      done_last_step: "I-save ang gawa mo at ipakita ito sa guro mo.",
      check: "Suriin",
      skip: "Laktawan",
      reading_tools: "Mga gamit sa pagbasa",
      start_over: "Magsimulang muli",
      back: "Bumalik",
      close: "Isara",
      hear_word: "Pakinggan ang salita",
      hear_question: "Pakinggan ang tanong",
      hear_sounds: "Pakinggan ang mga tunog",
      listen_again: "Pakinggan ulit",
      tools_on: "Bukas",
      tools_off: "Patay",
      glossary_heading: "Tulong sa mga salita",
      show_teacher: "Ipakita sa guro",
      try_again: "Subukan ulit. Makinig nang mabuti.",
      correct: "Tama!",
    } },
  };
  var WORD_SOUND_CODES = SUPPORTED_LANGUAGES.concat(Object.keys(WORD_SOUND_TEXT_PACKS));
  function normalizeHomeLanguages(langs, glossary, wordSounds) {
    var allowed = wordSounds ? WORD_SOUND_CODES : SUPPORTED_LANGUAGES;
    var out = [];
    var add = function (raw) {
      var code = String(raw || '').trim().toLowerCase().slice(0, 12);
      if (/[-_]/.test(code)) code = code.split(/[-_]/)[0];
      if (allowed.indexOf(code) >= 0 && out.indexOf(code) < 0) out.push(code);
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
  // Complete prompts only. Joined fragments require a target word or sound and must not appear alone.
  // Kept in sync with the audio bank transcripts by the spoken directions tests.
  var WORD_SOUND_DIRECTIONS = {
    uk: {
      blending: "З’єднай ці звуки!",
      counting: "Скільки звуків ти чуєш у слові?",
      decoding: "Прочитай слово й торкнися відповідного малюнка!",
      letter_tracing: "Обведи літеру пальцем, ручкою або мишкою.",
      mapping: "Розташуй частини по порядку, щоб утворити слово.",
      missing_letter: "Встав пропущену літеру.",
      spelling_bee: "Послухай слово, а потім запиши його.",
      read_passage: "Прочитай історію. Яке слово її завершує?",
      read_sentence: "Прочитай речення. Яке слово його завершує?",
      segmentation: "Розклади слово на звуки.",
      sentence_match: "Прочитай речення. Добери до нього малюнки.",
      syllable_blending: "Послухай склади й з’єднай їх.",
      syllable_counting: "Скільки складів ти чуєш? Плесни в долоні на кожен склад.",
      word_scramble: "Розстав літери так, щоб утворилося слово.",
    },
    ru: {
      blending: "Соедини эти звуки!",
      counting: "Сколько звуков ты слышишь в слове?",
      decoding: "Прочитай слово и нажми на подходящую картинку!",
      letter_tracing: "Обведи букву пальцем, ручкой или мышкой.",
      mapping: "Расставь части по порядку, чтобы получилось слово.",
      missing_letter: "Вставь пропущенную букву.",
      spelling_bee: "Послушай слово, а потом напиши его.",
      read_passage: "Прочитай рассказ. Какое слово его завершает?",
      read_sentence: "Прочитай предложение. Какое слово его завершает?",
      segmentation: "Раздели слово на звуки.",
      sentence_match: "Прочитай предложение. Подбери к нему картинки.",
      syllable_blending: "Послушай слоги и соедини их.",
      syllable_counting: "Сколько слогов ты слышишь? Хлопни в ладоши на каждый слог.",
      word_scramble: "Расставь буквы так, чтобы получилось слово.",
    },
    hi: {
      blending: "इन आवाज़ों को मिलाओ!",
      counting: "शब्द में तुम्हें कितनी आवाज़ें सुनाई देती हैं?",
      decoding: "शब्द पढ़ो और उसकी तस्वीर पर टैप करो!",
      letter_tracing: "उँगली, पेन या माउस से अक्षर के ऊपर लिखो।",
      mapping: "शब्द बनाने के लिए हिस्सों को सही क्रम में रखो।",
      missing_letter: "छूटा हुआ अक्षर भरो।",
      spelling_bee: "शब्द सुनो और फिर उसे लिखो।",
      read_passage: "कहानी पढ़ो। किस शब्द से यह पूरी होगी?",
      read_sentence: "वाक्य पढ़ो। किस शब्द से यह पूरा होगा?",
      segmentation: "शब्द की आवाज़ों को अलग-अलग बोलो।",
      sentence_match: "वाक्य पढ़ो। उससे मेल खाने वाली तस्वीरें चुनो।",
      syllable_blending: "शब्द के हिस्से सुनो और उन्हें जोड़ो।",
      syllable_counting: "तुम्हें शब्द के कितने हिस्से सुनाई देते हैं? हर हिस्से पर एक ताली बजाओ।",
      word_scramble: "अक्षरों को सही क्रम में लगाकर शब्द बनाओ।",
    },
    bn: {
      blending: "এই ধ্বনিগুলো একসঙ্গে মেলাও!",
      counting: "শব্দটিতে কয়টি ধ্বনি শুনতে পাচ্ছ?",
      decoding: "শব্দটি পড়ো, তারপর তার ছবিতে চাপ দাও!",
      letter_tracing: "আঙুল, কলম বা মাউস দিয়ে অক্ষরটির ওপর দাগ টানো।",
      mapping: "অংশগুলো ঠিক ক্রমে সাজিয়ে শব্দটি বানাও।",
      missing_letter: "বাদ পড়া অক্ষরটি বসাও।",
      spelling_bee: "শব্দটি শোনো, তারপর বানান করে লেখো।",
      read_passage: "গল্পটি পড়ো। কোন শব্দ দিয়ে এটি সম্পূর্ণ হবে?",
      read_sentence: "বাক্যটি পড়ো। কোন শব্দ দিয়ে এটি সম্পূর্ণ হবে?",
      segmentation: "শব্দটির ধ্বনিগুলো আলাদা করে বলো।",
      sentence_match: "বাক্যটি পড়ো। তার সঙ্গে মেলে এমন ছবিগুলো বেছে নাও।",
      syllable_blending: "শব্দের অংশগুলো শোনো আর একসঙ্গে মেলাও।",
      syllable_counting: "কয়টি অংশ শুনতে পাচ্ছ? প্রতিটি অংশের জন্য একবার হাততালি দাও।",
      word_scramble: "অক্ষরগুলো সাজিয়ে শব্দটি বানাও।",
    },
    ur: {
      blending: "ان آوازوں کو ملاؤ!",
      counting: "تمہیں لفظ میں کتنی آوازیں سنائی دیتی ہیں؟",
      decoding: "لفظ پڑھو، پھر اس کی تصویر پر انگلی لگاؤ!",
      letter_tracing: "انگلی، قلم یا ماؤس سے حرف کی لکیروں پر چلو۔",
      mapping: "لفظ بنانے کے لیے حصوں کو صحیح ترتیب میں رکھو۔",
      missing_letter: "خالی جگہ میں چھوٹا ہوا حرف لکھو۔",
      spelling_bee: "لفظ سنو، پھر اسے لکھو۔",
      read_passage: "کہانی پڑھو۔ کس لفظ سے یہ پوری ہو گی؟",
      read_sentence: "جملہ پڑھو۔ کس لفظ سے یہ پورا ہو گا؟",
      segmentation: "لفظ کی آوازیں الگ الگ بولو۔",
      sentence_match: "جملہ پڑھو۔ اس سے ملتی ہوئی تصویریں چنو۔",
      syllable_blending: "لفظ کے حصے سنو اور انہیں ملاؤ۔",
      syllable_counting: "کتنے حصے سنائی دیتے ہیں؟ ہر حصے پر ایک تالی بجاؤ۔",
      word_scramble: "حروف کو صحیح ترتیب میں لگا کر لفظ بناؤ۔",
    },
    ne: {
      blending: "यी आवाजहरू जोड!",
      counting: "शब्दमा कतिवटा आवाज सुन्छौ?",
      decoding: "शब्द पढ अनि त्यसको चित्रमा थिच!",
      letter_tracing: "औँला, कलम वा माउसले अक्षरमाथि कोर।",
      mapping: "शब्द बनाउन टुक्राहरू सही क्रममा मिलाऊ।",
      missing_letter: "छुटेको अक्षर लेख।",
      spelling_bee: "शब्द सुन अनि त्यसलाई लेख।",
      read_passage: "कथा पढ। कुन शब्दले कथा पूरा हुन्छ?",
      read_sentence: "वाक्य पढ। कुन शब्दले वाक्य पूरा हुन्छ?",
      segmentation: "शब्दका आवाजहरू छुट्टाछुट्टै भन।",
      sentence_match: "वाक्य पढ। त्यससँग मिल्ने चित्रहरू छान।",
      syllable_blending: "शब्दका टुक्राहरू सुन अनि जोड।",
      syllable_counting: "कतिवटा टुक्रा सुन्यौ? हरेक टुक्रामा एक पटक ताली बजाऊ।",
      word_scramble: "अक्षरहरू मिलाएर शब्द बनाऊ।",
    },
    ko: {
      blending: "이 소리들을 이어 보세요!",
      counting: "단어에서 소리가 몇 개 들리나요?",
      decoding: "단어를 읽고 알맞은 그림을 눌러 보세요!",
      letter_tracing: "손가락이나 펜, 마우스로 글자를 따라 써 보세요.",
      mapping: "순서대로 조각을 놓아 단어를 만들어 보세요.",
      missing_letter: "빠진 글자를 넣어 보세요.",
      spelling_bee: "단어를 듣고 철자에 맞게 써 보세요.",
      read_passage: "이야기를 읽어 보세요. 어떤 단어를 넣으면 이야기가 완성될까요?",
      read_sentence: "문장을 읽어 보세요. 어떤 단어를 넣으면 문장이 완성될까요?",
      segmentation: "단어를 소리 하나하나로 나누어 말해 보세요.",
      sentence_match: "문장을 읽고 알맞은 그림들을 골라 보세요.",
      syllable_blending: "단어의 각 음절을 듣고 이어 보세요.",
      syllable_counting: "음절이 몇 개 들리나요? 한 음절마다 손뼉을 한 번씩 쳐 보세요.",
      word_scramble: "뒤섞인 글자를 순서대로 놓아 단어를 만들어 보세요.",
    },
    tl: {
      blending: "Pagsamahin ang mga tunog na ito!",
      counting: "Ilang tunog ang naririnig mo sa salita?",
      decoding: "Basahin ang salita at pindutin ang larawan nito!",
      letter_tracing: "Sundan ang hugis ng titik gamit ang daliri, panulat o mouse.",
      mapping: "Ayusin ang mga bahagi para mabuo ang salita.",
      missing_letter: "Ilagay ang nawawalang titik.",
      spelling_bee: "Pakinggan ang salita, saka baybayin ito.",
      read_passage: "Basahin ang kuwento. Anong salita ang bubuo rito?",
      read_sentence: "Basahin ang pangungusap. Anong salita ang bubuo rito?",
      segmentation: "Sabihin nang isa-isa ang mga tunog ng salita.",
      sentence_match: "Basahin ang pangungusap. Piliin ang mga larawang tumutugma rito.",
      syllable_blending: "Pakinggan ang mga pantig at pagsamahin ang mga ito.",
      syllable_counting: "Ilang pantig ang naririnig mo? Pumalakpak nang isang beses sa bawat pantig.",
      word_scramble: "Ayusin ang mga titik para mabuo ang salita.",
    },
    es: {
      blending: "¡Junta estos sonidos!",
      counting: "¿Cuántos sonidos escuchas en la palabra?",
      decoding: "¡Lee la palabra y luego toca su imagen!",
      letter_tracing: "Traza la letra con el dedo, un lápiz o el mouse.",
      mapping: "Pon las partes en orden para formar la palabra.",
      missing_letter: "Completa con la letra que falta.",
      spelling_bee: "Escucha la palabra y luego escríbela.",
      read_passage: "Lee el cuento. ¿Qué palabra lo completa?",
      read_sentence: "Lee la oración. ¿Qué palabra la completa?",
      segmentation: "Separa la palabra en sus sonidos.",
      sentence_match: "Lee la oración. Elige las imágenes que van con ella.",
      syllable_blending: "Escucha las sílabas y júntalas.",
      syllable_counting: "¿Cuántas sílabas escuchas? Da una palmada por cada una.",
      word_scramble: "Ordena las letras para formar la palabra.",
    },
    pt: {
      blending: "Junte estes sons!",
      counting: "Quantos sons você ouve na palavra?",
      decoding: "Leia a palavra e depois toque na figura certa!",
      letter_tracing: "Trace a letra com o dedo, uma caneta ou o mouse.",
      mapping: "Coloque as partes em ordem para formar a palavra.",
      missing_letter: "Complete com a letra que falta.",
      spelling_bee: "Ouça a palavra e depois escreva.",
      read_passage: "Leia a história. Que palavra completa a história?",
      read_sentence: "Leia a frase. Que palavra completa a frase?",
      segmentation: "Separe a palavra em seus sons.",
      sentence_match: "Leia a frase. Escolha as figuras que combinam com ela.",
      syllable_blending: "Ouça as sílabas e junte todas.",
      syllable_counting: "Quantas sílabas você ouve? Bata palmas para cada uma.",
      word_scramble: "Desembaralhe as letras para formar a palavra.",
    },
    fr: {
      blending: "Assemble ces sons !",
      counting: "Combien de sons entends-tu dans le mot ?",
      decoding: "Lis le mot, puis touche son image !",
      letter_tracing: "Trace la lettre avec ton doigt, un stylet ou la souris.",
      mapping: "Mets les morceaux dans l’ordre pour former le mot.",
      missing_letter: "Complète avec la lettre qui manque.",
      spelling_bee: "Écoute le mot, puis écris-le.",
      read_passage: "Lis l’histoire. Quel mot la complète ?",
      read_sentence: "Lis la phrase. Quel mot la complète ?",
      segmentation: "Découpe le mot en sons.",
      sentence_match: "Lis la phrase. Choisis les images qui vont avec.",
      syllable_blending: "Écoute les syllabes et assemble-les.",
      syllable_counting: "Combien de syllabes entends-tu ? Tape dans tes mains pour chacune.",
      word_scramble: "Remets les lettres dans l’ordre pour former le mot.",
    },
    ar: {
      blending: "هيّا نجمع هذه الأصوات معًا!",
      counting: "كم صوتًا في الكلمة؟",
      decoding: "هيّا نقرأ الكلمة، ثم نلمس صورتها!",
      letter_tracing: "هيّا نتتبّع الحرف بالإصبع أو بالقلم أو بالفأرة.",
      mapping: "هيّا نرتّب الأجزاء لنكوّن الكلمة.",
      missing_letter: "ما الحرف الناقص؟",
      spelling_bee: "هيّا نستمع إلى الكلمة، ثم نكتبها.",
      read_passage: "لنقرأ القصة. أيّ كلمة تكملها؟",
      read_sentence: "لنقرأ الجملة. أيّ كلمة تكملها؟",
      segmentation: "هيّا نقسّم الكلمة إلى أصواتها.",
      sentence_match: "لنقرأ الجملة. أيّ الصور تناسبها؟",
      syllable_blending: "هيّا نستمع إلى المقاطع ونجمعها معًا.",
      syllable_counting: "كم مقطعًا في الكلمة؟ هيّا نصفّق لكل مقطع.",
      word_scramble: "هيّا نرتّب الحروف لنكوّن الكلمة.",
    },
    vi: {
      blending: "Hãy ghép các âm này lại!",
      counting: "Em nghe thấy bao nhiêu âm trong từ?",
      decoding: "Hãy đọc từ, rồi chạm vào hình của nó!",
      letter_tracing: "Hãy tô theo chữ cái bằng ngón tay, bút hoặc chuột.",
      mapping: "Hãy xếp các phần theo thứ tự để tạo thành từ.",
      missing_letter: "Hãy điền chữ cái còn thiếu.",
      spelling_bee: "Hãy nghe từ, rồi đánh vần từ đó.",
      read_passage: "Hãy đọc câu chuyện. Từ nào hoàn thành câu chuyện?",
      read_sentence: "Hãy đọc câu. Từ nào hoàn thành câu?",
      segmentation: "Hãy tách từ thành từng âm.",
      sentence_match: "Hãy đọc câu. Chọn những hình phù hợp với câu.",
      syllable_blending: "Hãy nghe các âm tiết rồi ghép chúng lại.",
      syllable_counting: "Em nghe thấy bao nhiêu âm tiết? Hãy vỗ tay cho mỗi âm tiết.",
      word_scramble: "Hãy sắp xếp các chữ cái để tạo thành từ.",
    },
    zh: {
      blending: "把这些音合在一起！",
      counting: "这个词里你听到几个音？",
      decoding: "读这个词，然后点它的图片！",
      letter_tracing: "用手指、笔或鼠标描这个字母。",
      mapping: "按顺序排好这些拼写，拼成这个词。",
      missing_letter: "填上缺少的字母。",
      spelling_bee: "听这个词，然后拼出来。",
      read_passage: "读这个故事。哪个词可以填进去？",
      read_sentence: "读这个句子。哪个词可以填进去？",
      segmentation: "把这个词分成一个一个的音。",
      sentence_match: "读这个句子。选出和它相配的图片。",
      syllable_blending: "听这些音节，把它们合在一起。",
      syllable_counting: "你听到几个音节？每个音节拍一下手。",
      word_scramble: "把字母排好，拼成这个词。",
    },
    so: {
      blending: "Isku dar codadkan!",
      counting: "Immisa cod ayaad ka maqlaysaa kalmadda?",
      decoding: "Akhri kalmadda, kadibna taabo sawirkeeda!",
      letter_tracing: "Xarafka ku raac fartaada, qalin ama jiirka.",
      mapping: "Qaybaha u habee si aad u samayso kalmadda.",
      missing_letter: "Buuxi xarafka maqan.",
      spelling_bee: "Dhageyso kalmadda, kadibna qor.",
      read_passage: "Akhri sheekada. Kalmaddee ayaa dhammaystiraysa?",
      read_sentence: "Akhri jumladda. Kalmaddee ayaa dhammaystiraysa?",
      segmentation: "Kalmadda u kala qaybi codadkeeda.",
      sentence_match: "Akhri jumladda. Dooro sawirrada ku habboon.",
      syllable_blending: "Dhageyso xubnaha oo isku dar.",
      syllable_counting: "Immisa xubnood ayaad maqlaysaa? Sacab u tum mid kasta.",
      word_scramble: "Xarfaha u habee si aad u samayso kalmadda.",
    },
    ht: {
      blending: "Mete son sa yo ansanm!",
      counting: "Konbyen son ou tande nan mo a?",
      decoding: "Li mo a, epi touche imaj li!",
      letter_tracing: "Trase lèt la ak dwèt ou, yon plim oswa sourit la.",
      mapping: "Mete pati yo nan lòd pou fè mo a.",
      missing_letter: "Mete lèt ki manke a.",
      spelling_bee: "Koute mo a, epi eple l.",
      read_passage: "Li istwa a. Ki mo ki konplete l?",
      read_sentence: "Li fraz la. Ki mo ki konplete l?",
      segmentation: "Separe mo a an plizyè son.",
      sentence_match: "Li fraz la. Chwazi imaj ki ale avè l.",
      syllable_blending: "Koute silab yo epi mete yo ansanm.",
      syllable_counting: "Konbyen silab ou tande? Bat men pou chak silab.",
      word_scramble: "Ranje lèt yo pou fè mo a.",
    },
    sw: {
      blending: "Unganisha sauti hizi!",
      counting: "Unasikia sauti ngapi katika neno?",
      decoding: "Soma neno, kisha gusa picha yake!",
      letter_tracing: "Fuatisha herufi kwa kidole chako, kalamu au kipanya.",
      mapping: "Panga vipande kwa mpangilio ili kujenga neno.",
      missing_letter: "Jaza herufi inayokosekana.",
      spelling_bee: "Sikiliza neno, kisha uliandike.",
      read_passage: "Soma hadithi. Ni neno gani linaikamilisha?",
      read_sentence: "Soma sentensi. Ni neno gani linaikamilisha?",
      segmentation: "Gawanya neno katika sauti zake.",
      sentence_match: "Soma sentensi. Linganisha picha nayo.",
      syllable_blending: "Sikiliza silabi kisha uziunganishe.",
      syllable_counting: "Unasikia silabi ngapi? Piga makofi kwa kila moja.",
      word_scramble: "Panga herufi ili kuunda neno.",
    },
    fa: {
      blending: "این صداها را با هم یکجا کنید!",
      counting: "در این کلمه چند صدا می‌شنوید؟",
      decoding: "کلمه را بخوانید، بعد روی تصویرش بزنید!",
      letter_tracing: "روی حرف با انگشت، قلم یا موس خط بکشید.",
      mapping: "بخش‌ها را به ترتیب بگذارید تا کلمه ساخته شود.",
      missing_letter: "حرفی را که کم است بنویسید.",
      spelling_bee: "به کلمه گوش بدهید، بعد آن را هجی کنید.",
      read_passage: "داستان را بخوانید. کدام کلمه آن را کامل می‌کند؟",
      read_sentence: "جمله را بخوانید. کدام کلمه آن را کامل می‌کند؟",
      segmentation: "کلمه را به صداهایش جدا کنید.",
      sentence_match: "جمله را بخوانید. تصویرهایی را که با آن جور می‌آیند انتخاب کنید.",
      syllable_blending: "به هجاها گوش بدهید و آن‌ها را با هم یکجا کنید.",
      syllable_counting: "چند هجا می‌شنوید؟ برای هر هجا یک کف بزنید.",
      word_scramble: "حرف‌ها را به ترتیب بگذارید تا کلمه ساخته شود.",
    },
    ln: {
      blending: "Sangisá mingongo oyo!",
      counting: "Oyoki mingongo boni na liloba?",
      decoding: "Tángá liloba, sima simbá elilingi na yango!",
      letter_tracing: "Landá lɛtrɛ na mosapi na yo, na ekomeli to na souris.",
      mapping: "Tyá biteni na molɔngɔ mpo na kosala liloba.",
      missing_letter: "Tyá lɛtrɛ oyo ezangi.",
      spelling_bee: "Yoká liloba, sima komá yango.",
      read_passage: "Tángá lisapo. Liloba nini esilisi yango?",
      read_sentence: "Tángá fraze. Liloba nini esilisi yango?",
      segmentation: "Kabolá liloba na mingongo na yango.",
      sentence_match: "Tángá fraze. Pɔná bililingi oyo ekokani na yango.",
      syllable_blending: "Yoká biteni ya liloba mpe sangisá yango.",
      syllable_counting: "Oyoki biteni boni? Bɛtá maboko mpo na eteni moko na moko.",
      word_scramble: "Bongisá balɛtrɛ mpo na kosala liloba.",
    },
    rw: {
      blending: "Huza aya majwi!",
      counting: "Wumva amajwi angahe mu ijambo?",
      decoding: "Soma ijambo, hanyuma ukande ku ishusho yaryo!",
      letter_tracing: "Kurikiza inyuguti ukoresheje urutoki rwawe, ikaramu cyangwa imbeba ya mudasobwa.",
      mapping: "Shyira ibice ku murongo ukore ijambo.",
      missing_letter: "Uzuza inyuguti ibura.",
      spelling_bee: "Umva ijambo, hanyuma uryandike.",
      read_passage: "Soma inkuru. Ni irihe jambo riyuzuza?",
      read_sentence: "Soma interuro. Ni irihe jambo riyuzuza?",
      segmentation: "Gabanya ijambo mu majwi yaryo.",
      sentence_match: "Soma interuro. Hitamo amashusho ajyanye na yo.",
      syllable_blending: "Umva imigemo hanyuma uyihuze.",
      syllable_counting: "Wumva imigemo ingahe? Koma amashyi kuri buri mugemo.",
      word_scramble: "Tunganya inyuguti ukore ijambo.",
    },
    rn: {
      blending: "Huza aya majwi!",
      counting: "Wumva amajwi angahe mu jambo?",
      decoding: "Soma ijambo, hanyuma ufyonde ku gishushanyo caryo!",
      letter_tracing: "Kurikiza indome ukoresheje urutoke rwawe, ikaramu canke imbeba ya mudasobwa.",
      mapping: "Shira ibihimba ku murongo ukore ijambo.",
      missing_letter: "Uzuza indome ibura.",
      spelling_bee: "Umviriza ijambo, hanyuma urandike.",
      read_passage: "Soma inkuru. Ni irihe jambo riyuzuza?",
      read_sentence: "Soma interuro. Ni irihe jambo riyuzuza?",
      segmentation: "Gabura ijambo mu majwi yaryo.",
      sentence_match: "Soma interuro. Hitamwo amashusho ajanye na yo.",
      syllable_blending: "Umviriza imigemo hanyuma uyihuze.",
      syllable_counting: "Wumva imigemo ingahe? Koma amashi kuri buri mugemo.",
      word_scramble: "Tunganya indome ukore ijambo.",
    },
    ps: {
      blending: "دا غږونه سره یو ځای کړئ!",
      counting: "په کلمه کې څو غږونه اورئ؟",
      decoding: "کلمه ولولئ، بیا یې پر انځور ټک وکړئ!",
      letter_tracing: "توری په ګوته، قلم یا موږک باندې رسم کړئ.",
      mapping: "برخې په ترتیب کېږدئ چې کلمه جوړه شي.",
      missing_letter: "هغه توری ولیکئ چې نشته.",
      spelling_bee: "کلمې ته غوږ ونیسئ، بیا یې هجې کړئ.",
      read_passage: "کیسه ولولئ. کومه کلمه یې بشپړوي؟",
      read_sentence: "جمله ولولئ. کومه کلمه یې بشپړوي؟",
      segmentation: "کلمه په خپلو غږونو ووېشئ.",
      sentence_match: "جمله ولولئ. هغه انځورونه غوره کړئ چې ورسره سمون لري.",
      syllable_blending: "هجاوو ته غوږ ونیسئ او سره یې یو ځای کړئ.",
      syllable_counting: "څو هجاوې اورئ؟ د هرې یوې لپاره لاسونه وټکوئ.",
      word_scramble: "توري په ترتیب کېږدئ چې کلمه جوړه شي.",
    },
  };

  // A passage can be ungraded and a device voice may be unavailable. These
  // directions do not assume questions, playback or a retry.
  var READING_DIRECTIONS = {
    es: 'Lee el texto a tu ritmo.',
    pt: 'Leia o texto no seu ritmo.',
    fr: 'Lis le texte à ton rythme.',
    ar: 'اقرأ النص بالسرعة التي تناسبك.',
    vi: 'Hãy đọc bài theo tốc độ của em.',
    zh: '按自己的节奏阅读这段文字。',
    so: 'Qoraalka ku akhri xawaaraha kugu habboon.',
    ht: 'Li tèks la nan vitès pa w.',
    sw: 'Soma kifungu kwa kasi inayokufaa.',
    fa: 'متن را با سرعت دلخواه خود بخوان.',
    ln: 'Tángá makomi na motindo oyo ebongi na yo.',
    rw: 'Soma umwandiko ku muvuduko ukunogeye.',
    rn: 'Soma igisomwa ku muvuduko ukubereye.',
    ps: 'متن په خپل سرعت ولوله.'
  };
  // Only ship phrases for the chosen class activity and delivery method.
  // Keep prompts independent of the answer, letter position or current math step.
  var CLASS_GUIDANCE = {
    es: {
      vocab_meaning: 'Elige el significado de la palabra.', math_ccc: 'Resuelve la operación y escribe la respuesta.',
      hint: 'Pista', example: 'Ejemplo',
      rhyming: '¿Qué palabra rima con esta?', isolation: 'Escucha la palabra y elige el sonido que se pide.',
      auto_intro: 'Al final, tu nombre clave y tus respuestas se envían automáticamente a tu docente. Espera el aviso.',
      received: 'Tu trabajo llegó. Ya puedes cerrar esta página.', retry: 'Volver a enviar',
      wait: 'Aún no hay confirmación. Intenta enviarlo de nuevo o guarda el archivo para tu docente.',
      unavailable: 'No se puede enviar. Al terminar, guarda el archivo para tu docente.'
    },
    fr: {
      vocab_meaning: 'Choisis le sens du mot.', math_ccc: 'Fais le calcul et écris la réponse.',
      hint: 'Indice', example: 'Exemple',
      rhyming: 'Quel mot rime avec celui-ci ?', isolation: 'Écoute le mot et choisis le son demandé.',
      auto_intro: 'À la fin, tes réponses et ton nom de code seront envoyés automatiquement à ton enseignant. Attends la confirmation.',
      received: 'Ton travail a été reçu. Tu peux fermer cette page.', retry: 'Renvoyer',
      wait: 'Pas encore de confirmation. Essaie de renvoyer ton travail ou enregistre le fichier pour ton enseignant.',
      unavailable: 'Envoi impossible. À la fin, enregistre le fichier pour ton enseignant.'
    },
    pt: {
      vocab_meaning: 'Escolha o significado da palavra.', math_ccc: 'Faça a conta e escreva a resposta.',
      hint: 'Dica', example: 'Exemplo',
      rhyming: 'Qual palavra rima com esta?', isolation: 'Ouça a palavra e escolha o som pedido.',
      auto_intro: 'Ao terminar, suas respostas e seu nome de código serão enviados automaticamente ao professor. Aguarde a confirmação.',
      received: 'Seu trabalho foi recebido. Você pode fechar esta página.', retry: 'Enviar de novo',
      wait: 'Ainda não há confirmação. Envie de novo ou salve o arquivo para o professor.',
      unavailable: 'Não é possível enviar. Ao terminar, salve o arquivo para o professor.'
    },
    zh: {
      vocab_meaning: '选出这个词的意思。', math_ccc: '算一算，输入答案。',
      hint: '提示', example: '示例',
      rhyming: '哪个词和这个词押韵？', isolation: '听这个词，选出题目要求的音。',
      auto_intro: '完成后，你的答案和代号会自动发送给老师。请等待确认。',
      received: '作业已收到，可以关闭此页面。', retry: '重新发送',
      wait: '还没有收到确认。请重试，或保存文件交给老师。',
      unavailable: '无法发送。完成后，请保存文件交给老师。'
    },
    ar: {
      vocab_meaning: 'اختر معنى الكلمة.', math_ccc: 'احسب واكتب الإجابة.',
      hint: 'تلميح', example: 'مثال',
      rhyming: 'أي كلمة لها نفس القافية؟', isolation: 'استمع إلى الكلمة واختر الصوت المطلوب.',
      auto_intro: 'عند الانتهاء، تُرسل إجاباتك واسمك الرمزي تلقائيًا إلى معلمك. انتظر تأكيد الاستلام.',
      received: 'تم استلام عملك. يمكنك إغلاق هذه الصفحة.', retry: 'إعادة الإرسال',
      wait: 'لم يصل تأكيد الاستلام بعد. أعد الإرسال أو احفظ الملف لمعلمك.',
      unavailable: 'لا يمكن الإرسال. عند الانتهاء، احفظ الملف لمعلمك.'
    },
    vi: {
      vocab_meaning: 'Chọn nghĩa của từ.', math_ccc: 'Tính rồi nhập đáp án.',
      hint: 'Gợi ý', example: 'Ví dụ',
      rhyming: 'Từ nào có vần giống từ này?', isolation: 'Nghe từ và chọn âm theo yêu cầu.',
      auto_intro: 'Khi làm xong, câu trả lời và tên mã của em sẽ tự động được gửi cho giáo viên. Hãy chờ xác nhận.',
      received: 'Đã nhận được bài của em. Em có thể đóng trang này.', retry: 'Gửi lại',
      wait: 'Chưa có xác nhận. Hãy gửi lại hoặc lưu tệp để nộp cho giáo viên.',
      unavailable: 'Không thể gửi. Khi làm xong, hãy lưu tệp để nộp cho giáo viên.'
    },
    so: {
      vocab_meaning: 'Dooro macnaha erayga.', math_ccc: 'Xisaabi oo qor jawaabta.',
      hint: 'Tilmaan', example: 'Tusaale',
      rhyming: 'Eraygee ayaa kan la qaafiyad ah?', isolation: 'Dhegayso erayga oo dooro codka lagu weydiiyey.',
      auto_intro: 'Markaad dhammayso, jawaabahaaga iyo magacaaga sirta ah ayaa si toos ah loogu dirayaa macallinkaaga. Sug xaqiijinta.',
      received: 'Shaqadaadii waa la helay. Waad xiri kartaa boggan.', retry: 'Mar kale dir',
      wait: 'Weli xaqiijin ma jirto. Mar kale dir ama kaydi faylka si aad macallinkaaga u siiso.',
      unavailable: 'Lama diri karo. Markaad dhammayso, kaydi faylka si aad macallinkaaga u siiso.'
    },
    ht: {
      vocab_meaning: 'Chwazi sans mo a.', math_ccc: 'Fè kalkil la epi ekri repons lan.',
      hint: 'Endis', example: 'Egzanp',
      rhyming: 'Ki mo ki rime ak mo sa a?', isolation: 'Koute mo a epi chwazi son yo mande a.',
      auto_intro: 'Lè w fini, repons ou yo ak non kòd ou ap ale otomatikman bay pwofesè w. Tann konfimasyon an.',
      received: 'Yo resevwa travay ou. Ou ka fèmen paj sa a.', retry: 'Voye ankò',
      wait: 'Poko gen konfimasyon. Voye travay la ankò oswa anrejistre fichye a pou pwofesè w.',
      unavailable: 'Ou pa ka voye travay la. Lè w fini, anrejistre fichye a pou pwofesè w.'
    },
    sw: {
      vocab_meaning: 'Chagua maana ya neno.', math_ccc: 'Fanya hesabu na uandike jibu.',
      hint: 'Dokezo', example: 'Mfano',
      rhyming: 'Ni neno gani lina vina sawa na hili?', isolation: 'Sikiliza neno na uchague sauti iliyoulizwa.',
      auto_intro: 'Ukimaliza, majibu yako na jina lako la msimbo yatatumwa kwa mwalimu wako kiotomatiki. Subiri uthibitisho.',
      received: 'Kazi yako imepokelewa. Unaweza kufunga ukurasa huu.', retry: 'Tuma tena',
      wait: 'Bado hakuna uthibitisho. Tuma tena au uhifadhi faili ili umpe mwalimu wako.',
      unavailable: 'Haiwezekani kutuma. Ukimaliza, hifadhi faili ili umpe mwalimu wako.'
    },
    fa: {
      vocab_meaning: 'معنی واژه را انتخاب کن.', math_ccc: 'حساب کن و پاسخ را بنویس.',
      hint: 'راهنمایی', example: 'مثال',
      rhyming: 'کدام واژه با این واژه هم‌قافیه است؟', isolation: 'به واژه گوش بده و صدای خواسته‌شده را انتخاب کن.',
      auto_intro: 'در پایان، پاسخ‌ها و نام رمزی تو به‌طور خودکار برای معلمت فرستاده می‌شوند. منتظر تأیید بمان.',
      received: 'کارت دریافت شد. می‌توانی این صفحه را ببندی.', retry: 'ارسال دوباره',
      wait: 'هنوز تأییدی نرسیده است. دوباره بفرست یا فایل را برای معلمت ذخیره کن.',
      unavailable: 'ارسال ممکن نیست. در پایان فایل را برای معلمت ذخیره کن.'
    },
    ln: {
      vocab_meaning: 'Poná ndimbola ya liloba.', math_ccc: 'Salá calcul mpe komá eyano.',
      hint: 'Toli', example: 'Ndakisa',
      rhyming: 'Liloba nini esukaka na mongongo moko na oyo?', isolation: 'Yoká liloba mpe poná mongongo oyo basɛngi.',
      auto_intro: 'Ntango okosilisa, biyano na yo mpe nkombo na yo ya kode ekotindama yango moko epai ya molakisi. Zelá kondimisama.',
      received: 'Mosala na yo ekómi. Okoki kokanga lokasa oyo.', retry: 'Tindá lisusu',
      wait: 'Toyebi naino te soki mosala ekómi. Tindá lisusu to bombá fisyé mpo na molakisi.',
      unavailable: 'Tokoki kotinda te. Ntango okosilisa, bombá fisyé mpo na molakisi.'
    },
    rw: {
      vocab_meaning: 'Hitamo igisobanuro cy’ijambo.', math_ccc: 'Bara maze wandike igisubizo.',
      hint: 'Inama', example: 'Urugero',
      rhyming: 'Ni irihe jambo risoza mu ijwi rimwe n’iri?', isolation: 'Umva ijambo maze uhitemo ijwi usabwe.',
      auto_intro: 'Nurangiza, ibisubizo byawe n’izina ryawe ry’ibanga bizahita byohererezwa umwarimu wawe. Tegereza icyemezo.',
      received: 'Umukoro wawe wakiriwe. Ushobora gufunga iyi paji.', retry: 'Ongera wohereze',
      wait: 'Nta cyemezo kiraza. Ongera wohereze cyangwa ubike dosiye uyishyikirize umwarimu wawe.',
      unavailable: 'Kohereza ntibishoboka. Nurangiza, bika dosiye uyishyikirize umwarimu wawe.'
    },
    rn: {
      vocab_meaning: 'Hitamwo insobanuro y’ijambo.', math_ccc: 'Harura hanyuma wandike inyishu.',
      hint: 'Impanuro', example: 'Akarorero',
      rhyming: 'Ni irihe jambo rihera kw’ijwi rimwe n’iri?', isolation: 'Umviriza ijambo uhitemwo ijwi usabwe.',
      auto_intro: 'Niwaheza, inyishu zawe n’izina ryawe ry’ibanga bizoca birungikirwa umwigisha wawe. Rindira icemezo.',
      received: 'Igikorwa cawe cashitse. Urashobora kwugara uru rupapuro.', retry: 'Subira urungike',
      wait: 'Nta cemezo kiraza. Subira urungike canke ubike dosiye uyihe umwigisha wawe.',
      unavailable: 'Ntibishoboka kurungika. Niwaheza, bika dosiye uyihe umwigisha wawe.'
    },
    ps: {
      vocab_meaning: 'د کلمې مانا وټاکه.', math_ccc: 'حساب وکړه او ځواب ولیکه.',
      hint: 'اشاره', example: 'بېلګه',
      rhyming: 'کومه کلمه له دې کلمې سره هم‌قافیه ده؟', isolation: 'کلمه واوره او غوښتل شوی غږ وټاکه.',
      auto_intro: 'کله چې کار پای ته ورسوې، ستا ځوابونه او رمزي نوم په خپله ښوونکي ته لېږل کېږي. د تایید لپاره انتظار وباسه.',
      received: 'ستا کار ترلاسه شو. اوس دا پاڼه تړلی شې.', retry: 'بیا یې ولېږه',
      wait: 'لا تایید نه دی راغلی. بیا یې ولېږه یا فایل د ښوونکي لپاره خوندي کړه.',
      unavailable: 'لېږل شوني نه دي. کله چې کار پای ته ورسوې، فایل د ښوونکي لپاره خوندي کړه.'
    }
  };
  function bilingualBundle(homeLanguages, rawGlossary, activities, classDelivery) {
    var wordSounds = Array.isArray(activities) && activities.some(function (id) {
      return Object.prototype.hasOwnProperty.call(WORD_SOUND_DIRECTIONS.es, id) || ['orthography', 'isolation', 'manipulation', 'rhyming', 'sound_sort', 'word_families'].indexOf(id) >= 0;
    });
    var codes = normalizeHomeLanguages(homeLanguages, rawGlossary, wordSounds);
    if (!codes.length) return null;
    var packs = {};
    codes.forEach(function (code) {
      var src = LANGUAGES[code] || WORD_SOUND_TEXT_PACKS[code];
      if (!src) return;
      packs[code] = {
        code: src.code,
        name: src.name,
        nativeName: src.nativeName,
        dir: src.dir,
        strings: Object.assign({}, src.strings),
      };
      if (WORD_SOUND_TEXT_PACKS[code]) packs[code].strings.intro_check = src.strings.intro;
      var help = CLASS_GUIDANCE[code];
      if ((classDelivery === 'link' || classDelivery === 'file') && help) {
        packs[code].classNotes = { file: src.strings.done_last_step };
        if (classDelivery === 'link') Object.assign(packs[code].classNotes, {
          auto_intro: help.auto_intro, auto_closed: help.unavailable, auto_unavailable: help.unavailable,
          wait: help.wait, received: help.received, retry: help.retry
        });
        if (Array.isArray(activities)) activities.forEach(function (id) {
          if (!/^(vocab_meaning|math_ccc|rhyming|isolation)$/.test(id) || !help[id]) return;
          if (id === 'vocab_meaning') Object.assign(packs[code].classNotes, { hint: help.hint, example: help.example });
          if (!packs[code].directions) packs[code].directions = {};
          packs[code].directions[id] = help[id];
        });
      }
      if (READING_DIRECTIONS[code] && Array.isArray(activities) && activities.indexOf('read_along') >= 0) {
        packs[code].directions = Object.assign({}, packs[code].directions, { read_along: READING_DIRECTIONS[code] });
        if (activities.every(function (id) { return id === 'read_along'; })) {
          packs[code].strings.intro = READING_DIRECTIONS[code];
        }
      }
      var prompts = WORD_SOUND_DIRECTIONS[code];
      if (prompts && Array.isArray(activities)) activities.forEach(function (activity) {
        var key = activity === 'orthography' ? 'spelling_bee' : activity;
        if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(prompts, key)) return;
        if (!packs[code].directions) packs[code].directions = {};
        packs[code].directions[activity] = prompts[key];
      });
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
    var assigned = !!(opts.assignedPractice && !isCheckLesson && !opts.controlsOnly);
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
    var menu, menuTitle;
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
      'cover it': 'cover_answer',
      'hear the word': 'hear_word',
      'hear the question': 'hear_question',
      'hear the sounds': 'hear_sounds',
      'listen again': 'listen_again',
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
      if (assigned) {
        // A status is read in the selected language once. Keep the original
        // accessible in English, including whenever a translation is absent.
        var notices = doc.querySelectorAll('[data-class-note]');
        for (var k = 0; k < notices.length; k++) {
          var note = notices[k], tag = note.getAttribute('data-class-note');
          var phrase = p && p.classNotes && p.classNotes[tag];
          if (tag === 'instruction' && p && p.directions && opts.lesson && opts.lesson.blocks.length === 1) {
            phrase = p.directions[opts.lesson.blocks[0].activity];
          }
          if (phrase) {
            note.lang = p.code;
            note.dir = dirAttr;
            if (note.textContent !== phrase) note.textContent = phrase;
          }
          note.hidden = !phrase;
          note.previousElementSibling.hidden = !!phrase;
        }
      }
      var meters = doc.querySelectorAll('[role="progressbar"][aria-label="Progress"]');
      for (var j = 0; j < meters.length; j++) {
        if (s && s.progress) meters[j].setAttribute('aria-description', s.progress);
        else meters[j].removeAttribute('aria-description');
      }
      Object.keys(pickerMap).forEach(function (id) {
        var sel = doc.getElementById && doc.getElementById(id), first = sel && sel.options && sel.options[0];
        if (!first || first.value !== '') return;
        if (!first.hasAttribute('data-en')) first.setAttribute('data-en', first.textContent);
        var en = first.getAttribute('data-en'), tr = s && typeof s[pickerMap[id]] === 'string' ? s[pickerMap[id]] : '';
        var want = tr ? en + ' / ' + tr : en;
        if (first.textContent !== want) first.textContent = want;
        if (tr) sel.setAttribute('aria-description', tr); else sel.removeAttribute('aria-description');
      });
      var groups = doc.querySelectorAll('#r-choices[role=group],.lt-tabs,[data-tool-custom-size],[data-tool-custom-bg],[data-tool-custom-ink]');
      for (var g = 0; g < groups.length; g++) {
        var field = groups[g];
        var fieldKey = field.id === 'r-choices' ? 'choices' : field.hasAttribute('data-tool-custom-size') ? 'tools_exact'
          : field.hasAttribute('data-tool-custom-bg') ? 'tools_bg' : field.hasAttribute('data-tool-custom-ink') ? 'tools_text' : 'reading_tools';
        if (s && s[fieldKey]) field.setAttribute('aria-description', s[fieldKey]);
        else field.removeAttribute('aria-description');
      }
      var nodes = doc.querySelectorAll('button, summary, label, .lt-l, .lt-h');
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (!node || !node.hasAttribute) continue;
        if (node.hasAttribute('data-bilingual-lang')) continue;
        // Never match assessment alternatives (even a word like "start") to interface actions.
        if (opts.controlsOnly && (node.id === 'b-bi' || node.closest('#r-choices'))) continue;
        if (node.hasAttribute('data-tools-open') || node.hasAttribute('data-bar-audio-speed')) {
          var toolLabel = s && (node.hasAttribute('data-tools-open') ? s.reading_tools : s.tools_slower);
          if (toolLabel) node.setAttribute('aria-description', toolLabel);
          else node.removeAttribute('aria-description');
          continue;
        }
        var raw = String(node.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        var key = Object.prototype.hasOwnProperty.call(chromeMap, raw) ? chromeMap[raw] : '';
        if (node.hasAttribute('data-copy-tsv') && raw === 'copy for a spreadsheet') key = 'copy_tsv';
        else if (node.hasAttribute('data-lt-tab-btn')) key = 'tools_' + node.getAttribute('data-lt-tab-btn');
        else if (node.closest('.lt-panel')) {
          if (/^(ocean|sunny|forest|rose)$/.test(raw)) key = 'tools_' + raw;
          else if (raw === 'slower (0.75x)') key = 'tools_slower';
          else if (raw === 'custom size & colors') key = 'tools_custom';
          else if (node.classList.contains('lt-custom-size')) key = 'tools_exact';
          else if (raw === 'background') key = 'tools_bg';
          else if (raw === 'text') key = 'tools_text';
        }
        if (opts.controlsOnly) {
          if (node.id === 'b-start' && raw === 'start check') key = 'start';
          if (node.id === 'b-play' || (node.id === 'b-speak' && raw === 'hear it again (r)')) key = 'listen_again';
          if (node.id === 'b-slow-audio') key = 'tools_slower';
          if (node.id === 'b-skip-warm') key = 'skip_audio';
          if (node.id === 'b-stop') key = raw === 'stop check now' ? 'stop_check' : 'confirm_stop';
          if (node.id === 'b-json' && raw === 'save my results') key = 'save_results';
          if (node.id === 'b-print') key = 'print';
        }
        var label = s && key && typeof s[key] === 'string' ? s[key] : '';
        if (assigned && p && p.classNotes) {
          if (node.hasAttribute('data-retry-send')) label = p.classNotes.retry || label;
          if (node.hasAttribute('data-vocab-hint') && raw === 'hint') label = p.classNotes.hint || label;
          if (node.hasAttribute('data-vocab-example-btn') && raw === 'example') label = p.classNotes.example || label;
        }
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
      if (menu) {
        var chosen = packs[activeCode];
        menuTitle.textContent = chosen ? chosen.nativeName : 'English';
        menuTitle.setAttribute('lang', chosen ? chosen.code : 'en');
        menuTitle.setAttribute('dir', chosen ? chosen.dir : 'ltr');
        menu.open = false;
        if (!quiet) menu.querySelector('summary').focus();
      }
      buttons.forEach(function (b) {
        var bCode = b.getAttribute('data-bilingual-lang') || '';
        b.setAttribute('aria-pressed', String(bCode === activeCode));
        if (!assigned && codes.length === 1 && packs[bCode]) {
          var lang = packs[bCode];
          b.textContent = lang.nativeName + ' · ' + (activeCode ? lang.strings.tools_on : lang.strings.tools_off);
        }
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

    // The two assessment players own their toggle and notes. Reuse only the control labels.
    if (opts.controlsOnly) return function (on) {
      var code = on ? codes[0] : '';
      if (activeCode !== code) setLang(code, true);
      else syncChrome();
    };

    var bar = el('div', { class: 'bi-bar', role: 'group', 'aria-label': 'Home language', 'data-bilingual-bar': '' });
    // A child opening an assigned copy can choose English by name. Keep the
    // single toggle on shared practice and the existing multi-language menus.
    if (codes.length === 1 && !assigned) {
      var single = packs[codes[0]];
      if (single) {
        var singleBtn = el('button', {
          type: 'button',
          class: 'bi-btn',
          'aria-label': single.nativeName,
          lang: single.code,
          dir: single.dir,
          'data-bilingual-lang': single.code,
          'aria-pressed': 'false',
          on: { click: function () { setLang(activeCode === single.code ? '' : single.code); } },
          text: single.nativeName + ' · ' + single.strings.tools_off,
        });
        buttons.push(singleBtn);
        bar.appendChild(singleBtn);
      }
    } else {
      var options = bar;
      if (codes.length > 3) {
        menuTitle = el('bdi', { lang: 'en', text: 'English' });
        options = el('div', { class: 'bi-options' });
        menu = el('details', { class: 'bi-menu' }, [
          el('summary', {}, ['Language · ', menuTitle]), options,
        ]);
        bar.appendChild(menu);
      }
      var enBtn = el('button', {
        type: 'button',
        class: 'bi-btn',
        lang: 'en',
        'data-bilingual-lang': '',
        'aria-pressed': 'true',
        on: { click: function () { setLang(''); } },
        text: 'English',
      });
      buttons.push(enBtn);
      options.appendChild(enBtn);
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
          on: { click: function () {
            if (assigned && activeCode === p.code) return;
            setLang(activeCode === p.code ? '' : p.code);
          } },
          text: p.nativeName,
        });
        buttons.push(btn);
        options.appendChild(btn);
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

    var buildOverlay = function (kind, item, activity) {
      var wrap = el('div', { 'data-bilingual-region': kind });
      var paint = function () {
        while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
        if (!activeCode || !packs[activeCode]) { wrap.hidden = true; return; }
        wrap.hidden = false;
        var p = packs[activeCode], s = p.strings || {};
        var dirAttr = p.dir === 'rtl' ? 'rtl' : 'ltr';
        var introText = isCheckLesson ? (s.intro_check || checkIntro[p.code] || '') : (s.intro || '');
        var optionalIntro = function () {
          return el('details', { class: 'bi-family', lang: p.code, dir: dirAttr, 'data-bilingual-banner': kind }, [
            el('summary', { text: s.directions_heading || p.nativeName }),
            el('p', { class: 'bi-text', text: introText }),
          ]);
        };
        if (kind === 'start') {
          if (assigned) wrap.appendChild(optionalIntro());
          else {
            var chips = [s.learner_label, s.start, s.offline_badge].filter(Boolean);
            wrap.appendChild(el('section', { class: 'bi-banner', lang: p.code, dir: dirAttr, 'aria-label': s.directions_heading || p.nativeName, 'data-bilingual-banner': 'start' }, [
              el('p', { class: 'bi-head', text: s.directions_heading || p.nativeName }),
              el('p', { class: 'bi-text', text: introText }),
              chips.length ? el('ul', { class: 'bi-chips' }, chips.map(function (t) { return el('li', { text: t }); })) : null,
            ]));
          }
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
          var prompt = p.directions && Object.prototype.hasOwnProperty.call(p.directions, activity) ? p.directions[activity] : null;
          // Real buttons have translated labels. A retry message here would
          // look like negative feedback before the learner has responded.
          // Keep the actual instruction visible. General encouragement can be
          // opened on demand instead of pushing each new question off screen.
          wrap.appendChild(assigned && !prompt ? optionalIntro() : el('div', { class: 'bi-banner', lang: p.code, dir: dirAttr, 'data-bilingual-banner': 'item' }, [
            assigned ? null : el('p', { class: 'bi-head', text: s.directions_heading || p.nativeName }),
            el('p', { class: 'bi-text', text: prompt || introText }),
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
          if (assigned) {
            // The real hand-in controls and receipt have their own translations.
            wrap.appendChild(el('p', { class: 'bi-head', lang: p.code, dir: dirAttr, 'data-bilingual-banner': 'finish', text: s.done_title || p.nativeName }));
            return;
          }
          var connected = opts.lesson && opts.lesson.submit && opts.lesson.submit.auto === true;
          var endChips = connected ? [] : [s.save_work, opts.lesson && opts.lesson.stationMode && s.station_next].filter(Boolean);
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
    var view = function (kind, item, activity) {
      curOverlay = buildOverlay(kind, item || null, activity);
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

  function listWordSoundsLanguages() {
    return WORD_SOUND_CODES.map(function (code) { return LANGUAGES[code] || WORD_SOUND_TEXT_PACKS[code]; });
  }

  function listLanguages() {
    return SUPPORTED_LANGUAGES.map(function (c) { return LANGUAGES[c]; }).filter(Boolean);
  }

  function renderBilingualPreview(doc, hostEl, selectedCodes, opts) {
    if (!doc || !hostEl) return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var isCheck = o.mode === 'probe' || o.mode === 'check' || o.isCheck === true;
    var codes = normalizeHomeLanguages(selectedCodes || [], null, o.wordSounds);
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
      var p = LANGUAGES[code] || WORD_SOUND_TEXT_PACKS[code];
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
      var copyLabel = isCheck || codes.some(function (c) { return WORD_SOUND_TEXT_PACKS[c]; }) ? 'Copy directions' : 'Copy family note';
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
      var pack = LANGUAGES[code] || WORD_SOUND_TEXT_PACKS[code];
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
    var available = o.wordSounds ? WORD_SOUND_CODES : SUPPORTED_LANGUAGES;
    var initial = normalizeHomeLanguages(o.selected || [], null, o.wordSounds);
    var fieldset = doc.createElement('fieldset');
    fieldset.className = o.className || 'bi-picker';
    var legend = doc.createElement('legend');
    legend.textContent = cleanText(o.legend || 'Optional home-language bridge (curated offline directions)', 140);
    fieldset.appendChild(legend);
    var inputs = {};
    var getSelected = function () {
      return available.filter(function (c) { return inputs[c] && inputs[c].checked; });
    };
    var previewOpts = { mode: o.mode, isCheck: o.isCheck, wordSounds: o.wordSounds };
    var notify = function () {
      var chosen = getSelected();
      renderBilingualPreview(doc, fieldset, chosen, previewOpts);
      if (typeof o.onChange === 'function') o.onChange(chosen);
    };
    available.forEach(function (code) {
      var pack = LANGUAGES[code] || WORD_SOUND_TEXT_PACKS[code];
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
      var chosen = normalizeHomeLanguages(codes || [], null, o.wordSounds);
      available.forEach(function (c) {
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
    CONTROL_CSS: CONTROL_CSS,
    BILINGUAL_CSS: BILINGUAL_CSS,
    SUPPORTED_LANGUAGES: SUPPORTED_LANGUAGES,
    LANGUAGES: LANGUAGES,
    CHECK_INTROS: CHECK_INTROS,
    listLanguages: listLanguages,
    listWordSoundsLanguages: listWordSoundsLanguages,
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
