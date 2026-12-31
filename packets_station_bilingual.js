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
    '.bi-ctrl-sub{display:block;font-size:max(1rem,1em);font-weight:600;line-height:1.5;white-space:normal;overflow-wrap:anywhere;margin-top:4px}',
    '.bi-ctrl-sub[dir=rtl]{direction:rtl;unicode-bidi:isolate}',
    '.lt-tabs button[data-bi-label],.lt-tabs button[data-bi-sub]{max-width:100%;white-space:normal}',
    '.bi-note{margin:4px 0 8px;padding:8px 12px;border-inline-start:3px solid var(--accent);border-radius:8px;background:var(--soft);font-size:max(1rem,1em);line-height:1.5;overflow-wrap:anywhere}',
    '.bi-note[dir=rtl]{text-align:right}',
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
    '@media (forced-colors:active){.bi-btn[aria-pressed=true]{outline:3px solid Highlight}.bi-banner,.bi-glossary,.bi-family,.bi-note{border:1px solid CanvasText}}',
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
        how_to_play: "Cómo jugar",
        stop_audio: "Detener audio",
        show_word: "Mostrar palabra",
        hide_word: "Ocultar palabra",
        first_letter_hint: "Pista de la primera letra",
        show_vowels: "Mostrar vocales",
        show_more: "Mostrar más",
        show_how: "Ver cómo",
        put_back: "Devolver",
        hear_letter: "Escuchar la letra",
        play_my_sounds: "Escuchar mis sonidos",
        practice_missed: "Practicar las que faltaron",
        other_saves: "Otras formas de guardar",
        send_work: "Enviar al docente",
        try_sending_again: "Intentar enviar de nuevo",
        keep_going: "Seguir adelante",
        continue_here: "Continuar aquí",
        add_name: "Agregar un nombre",
        start_without_name: "Empezar sin nombre",
        confirm_start_over: "¿Empezar de nuevo? Se borrarán tus respuestas sin guardar.",
        confirm_practice_again: "¿Practicar de nuevo? Se borrarán tus resultados sin guardar.",
        confirm_stop_check: "¿Terminar esta prueba antes? Las preguntas sin responder quedarán en blanco.",
        confirm_no_name: "No escribiste un nombre. Agrega uno o empieza sin nombre.",
        go_back_try: "Intentarlo ahora",
        sound_failed: "No se pudo reproducir este sonido. Revisa el volumen o intenta de nuevo.",
        two_tabs_notice: "Este archivo está abierto en otra pestaña. Usa esa pestaña o pulsa Continuar aquí.",
        storage_off_notice: "Este navegador no puede guardar tu lugar. Guarda tu trabajo al terminar.",
        no_voice_notice: "No hay voz del dispositivo disponible en este equipo.",
        bonus_practice_notice: "Práctica extra: tu puntaje guardado no cambia.",
        work_saved_notice: "Tu trabajo está listo para guardar o mostrar a tu docente.",
        copy_code: "Copiar código",
        qr_fallback_heading: "Si el escaneo no funciona",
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
        how_to_play: "Como jogar",
        stop_audio: "Parar áudio",
        show_word: "Mostrar palavra",
        hide_word: "Ocultar palavra",
        first_letter_hint: "Dica da primeira letra",
        show_vowels: "Mostrar vogais",
        show_more: "Mostrar mais",
        show_how: "Ver como fazer",
        put_back: "Devolver",
        hear_letter: "Ouvir a letra",
        play_my_sounds: "Ouvir meus sons",
        practice_missed: "Praticar as que faltaram",
        other_saves: "Outras formas de salvar",
        send_work: "Enviar ao professor",
        try_sending_again: "Tentar enviar de novo",
        keep_going: "Continuar fazendo",
        continue_here: "Continuar aqui",
        add_name: "Colocar um nome",
        start_without_name: "Começar sem nome",
        confirm_start_over: "Começar de novo? Suas respostas não salvas serão apagadas.",
        confirm_practice_again: "Praticar de novo? Seus resultados não salvos serão apagados.",
        confirm_stop_check: "Encerrar esta verificação antes? As perguntas sem resposta ficarão em branco.",
        confirm_no_name: "Nenhum nome digitado. Coloque um nome ou comece sem nome.",
        go_back_try: "Tentar agora",
        sound_failed: "Este som não pôde tocar. Verifique o volume ou tente novamente.",
        two_tabs_notice: "Este arquivo está aberto em outra aba. Use aquela aba ou toque em Continuar aqui.",
        storage_off_notice: "Este navegador não pode salvar seu lugar. Salve seu trabalho ao terminar.",
        no_voice_notice: "Nenhuma voz do dispositivo está disponível neste aparelho.",
        bonus_practice_notice: "Prática extra: sua pontuação salva continua igual.",
        work_saved_notice: "Seu trabalho está pronto para salvar ou mostrar ao professor.",
        copy_code: "Copiar código",
        qr_fallback_heading: "Se a leitura não funcionar",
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
        how_to_play: "Comment jouer",
        stop_audio: "Arrêter l’audio",
        show_word: "Afficher le mot",
        hide_word: "Cacher le mot",
        first_letter_hint: "Indice de première lettre",
        show_vowels: "Afficher les voyelles",
        show_more: "Afficher plus",
        show_how: "Voir comment faire",
        put_back: "Remettre",
        hear_letter: "Écouter la lettre",
        play_my_sounds: "Écouter mes sons",
        practice_missed: "Revoir les questions manquées",
        other_saves: "Autres façons d’enregistrer",
        send_work: "Envoyer à l’enseignant",
        try_sending_again: "Réessayer l’envoi",
        keep_going: "Continuer ainsi",
        continue_here: "Continuer ici",
        add_name: "Ajouter un nom",
        start_without_name: "Commencer sans nom",
        confirm_start_over: "Recommencer ? Tes réponses non enregistrées seront effacées.",
        confirm_practice_again: "Refaire l’exercice ? Tes résultats non enregistrés seront effacés.",
        confirm_stop_check: "Arrêter ce contrôle plus tôt ? Les questions sans réponse resteront vides.",
        confirm_no_name: "Aucun nom saisi. Ajoute un nom ou commence sans nom.",
        go_back_try: "Essayer maintenant",
        sound_failed: "Ce son n’a pas pu être lu. Vérifie le volume ou réessaie.",
        two_tabs_notice: "Ce fichier est ouvert dans un autre onglet. Utilise cet onglet ou clique sur Continuer ici.",
        storage_off_notice: "Ce navigateur ne peut pas garder ta place. Enregistre ton travail à la fin.",
        no_voice_notice: "Aucune voix de l’appareil n’est disponible ici.",
        bonus_practice_notice: "Exercice bonus : ton score enregistré ne change pas.",
        work_saved_notice: "Ton travail est prêt à être enregistré ou montré à ton enseignant.",
        copy_code: "Copier le code",
        qr_fallback_heading: "Si le scan ne fonctionne pas",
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
        how_to_play: "طريقة اللعب",
        stop_audio: "إيقاف الصوت",
        show_word: "إظهار الكلمة",
        hide_word: "إخفاء الكلمة",
        first_letter_hint: "تلميح الحرف الأول",
        show_vowels: "إظهار الحروف المتحركة",
        show_more: "إظهار المزيد",
        show_how: "عرض الطريقة",
        put_back: "إرجاع",
        hear_letter: "سماع الحرف",
        play_my_sounds: "تشغيل أصواتي",
        practice_missed: "التدرب على ما فاتك",
        other_saves: "طرق أخرى للحفظ",
        send_work: "إرسال إلى المعلم",
        try_sending_again: "المحاولة للإرسال مرة أخرى",
        keep_going: "الاستمرار",
        continue_here: "المتابعة هنا",
        add_name: "إضافة اسم",
        start_without_name: "البدء بدون اسم",
        confirm_start_over: "البدء من جديد؟ سيتم مسح إجاباتك غير المحفوظة.",
        confirm_practice_again: "التدرب مرة أخرى؟ سيتم مسح نتائجك غير المحفوظة.",
        confirm_stop_check: "إنهاء هذا الاختبار مبكرًا؟ ستبقى الأسئلة دون إجابة فارغة.",
        confirm_no_name: "لم يتم إدخال اسم. أضف اسمًا أو ابدأ بدون اسم.",
        go_back_try: "جرّب الآن",
        sound_failed: "تعذّر تشغيل هذا الصوت. تحقّق من مستوى الصوت أو حاول مرة أخرى.",
        two_tabs_notice: "هذا الملف مفتوح في علامة تبويب أخرى. استخدمها أو اضغط على المتابعة هنا.",
        storage_off_notice: "لا يستطيع هذا المتصفح حفظ مكانك. احفظ عملك عند الانتهاء.",
        no_voice_notice: "لا يتوفر صوت للجهاز هنا.",
        bonus_practice_notice: "تدريب إضافي: نتيجتك المحفوظة تبقى كما هي.",
        work_saved_notice: "عملك جاهز للحفظ أو لإظهاره لمعلمك.",
        copy_code: "نسخ الرمز",
        qr_fallback_heading: "إذا لم يعمل المسح الضوئي",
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
        how_to_play: "Cách làm bài",
        stop_audio: "Dừng âm thanh",
        show_word: "Hiện từ",
        hide_word: "Ẩn từ",
        first_letter_hint: "Gợi ý chữ cái đầu",
        show_vowels: "Hiện nguyên âm",
        show_more: "Hiện thêm",
        show_how: "Xem cách viết",
        put_back: "Đặt lại",
        hear_letter: "Nghe chữ cái",
        play_my_sounds: "Nghe các âm của em",
        practice_missed: "Luyện lại các câu bỏ lỡ",
        other_saves: "Cách lưu khác",
        send_work: "Gửi cho giáo viên",
        try_sending_again: "Thử gửi lại",
        keep_going: "Tiếp tục làm",
        continue_here: "Tiếp tục tại đây",
        add_name: "Thêm tên",
        start_without_name: "Bắt đầu không cần tên",
        confirm_start_over: "Làm lại từ đầu? Các câu trả lời chưa lưu sẽ bị xóa.",
        confirm_practice_again: "Luyện lại? Kết quả chưa lưu của em sẽ bị xóa.",
        confirm_stop_check: "Dừng bài kiểm tra sớm? Các câu chưa trả lời sẽ để trống.",
        confirm_no_name: "Chưa nhập tên. Hãy thêm tên hoặc bắt đầu không cần tên.",
        go_back_try: "Thử ngay bây giờ",
        sound_failed: "Không phát được âm thanh này. Hãy kiểm tra âm lượng hoặc thử lại.",
        two_tabs_notice: "Tệp này đang mở ở thẻ khác. Hãy dùng thẻ đó hoặc nhấn Tiếp tục tại đây.",
        storage_off_notice: "Trình duyệt này không lưu được vị trí bài làm. Hãy lưu bài khi hoàn thành.",
        no_voice_notice: "Thiết bị này không có giọng đọc có sẵn.",
        bonus_practice_notice: "Luyện thêm: điểm đã lưu của em không thay đổi.",
        work_saved_notice: "Bài làm của em đã sẵn sàng để lưu hoặc đưa cho giáo viên.",
        copy_code: "Sao chép mã",
        qr_fallback_heading: "Nếu không quét được mã",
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
        how_to_play: "玩法说明",
        stop_audio: "停止播放",
        show_word: "显示单词",
        hide_word: "隐藏单词",
        first_letter_hint: "首字母提示",
        show_vowels: "显示元音",
        show_more: "显示更多",
        show_how: "看示范",
        put_back: "放回",
        hear_letter: "听字母",
        play_my_sounds: "播放我的拼读",
        practice_missed: "练习错过的题目",
        other_saves: "其他保存方式",
        send_work: "发送给老师",
        try_sending_again: "重试发送",
        keep_going: "继续作答",
        continue_here: "在这里继续",
        add_name: "填写名字",
        start_without_name: "不填名字直接开始",
        confirm_start_over: "要重新开始吗？未保存的答案将被清除。",
        confirm_practice_again: "要再练一次吗？未保存的结果将被清除。",
        confirm_stop_check: "要提前结束检查吗？未答题目将保持空白。",
        confirm_no_name: "还没有填写名字。请填写名字或不填名字开始。",
        go_back_try: "现在试一试",
        sound_failed: "这段音频无法播放。请检查音量或再试一次。",
        two_tabs_notice: "此文件已在另一个标签页中打开。请使用该标签页，或点击在这里继续。",
        storage_off_notice: "此浏览器无法记住进度。完成后请保存你的作业。",
        no_voice_notice: "此设备没有可用的朗读语音。",
        bonus_practice_notice: "额外练习：你已保存的成绩不会改变。",
        work_saved_notice: "你的作业已准备好保存或交给老师。",
        copy_code: "复制代码",
        qr_fallback_heading: "如果无法扫描",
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
        how_to_play: "Sida loo ciyaaro",
        stop_audio: "Jooji codka",
        show_word: "Muuji erayga",
        hide_word: "Qari erayga",
        first_letter_hint: "Tilmaan xarafka koowaad",
        show_vowels: "Muuji shaqallada",
        show_more: "Muuji dheeraad",
        show_how: "Eeg sida loo sameeyo",
        put_back: "Celi",
        hear_letter: "Dhegeyso xarafka",
        play_my_sounds: "Daar codadkayga",
        practice_missed: "Ku celceli kuwii kaa qaldamay",
        other_saves: "Siyaabo kale oo loo kaydiyo",
        send_work: "U dir macallinka",
        try_sending_again: "Isku day inaad mar kale dirto",
        keep_going: "Sii wad",
        continue_here: "Halkan ka sii wad",
        add_name: "Ku dar magac",
        start_without_name: "Bilow magac la’aan",
        confirm_start_over: "Dib ma u bilowdaa? Jawaabahaaga aan la kaydin waa la tirtiri doonaa.",
        confirm_practice_again: "Mar kale ma ku celcelisaa? Natiijooyinka aan la kaydin waa la tirtiri doonaa.",
        confirm_stop_check: "Hore ma u joojisaa hubintan? Su’aalaha aan laga jawaabin way bannaanaanayaan.",
        confirm_no_name: "Magac lama qorin. Magac ku dar ama bilow magac la’aan.",
        go_back_try: "Hadda isku day",
        sound_failed: "Codkan lama daari karin. Hubi codka ama mar kale isku day.",
        two_tabs_notice: "Faylkan waxa uu ka furan yahay daaqad kale. Isticmaal daaqaddaas ama taabo Halkan ka sii wad.",
        storage_off_notice: "Baraawsarkani ma kaydin karo meesha aad marayso. Kaydi shaqadaada markaad dhammayso.",
        no_voice_notice: "Cod qalabku leeyahay kama jiro halkan.",
        bonus_practice_notice: "Tababar dheeraad ah: dhibcahaaga la kaydiyay isma beddelaan.",
        work_saved_notice: "Shaqadaadu way diyaar tahay in la kaydiyo ama la tuso macallinkaaga.",
        copy_code: "Koobiyeey koodhka",
        qr_fallback_heading: "Haddii iskaanku shaqayn waayo",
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
        how_to_play: "Kijan pou jwe",
        stop_audio: "Kanpe son an",
        show_word: "Montre mo a",
        hide_word: "Kache mo a",
        first_letter_hint: "Endis premye lèt la",
        show_vowels: "Montre vwayèl yo",
        show_more: "Montre plis",
        show_how: "Montre kijan",
        put_back: "Mete tounen",
        hear_letter: "Koute lèt la",
        play_my_sounds: "Jwe son mwen yo",
        practice_missed: "Pratike sa ou rate yo",
        other_saves: "Lòt fason pou anrejistre",
        send_work: "Voye bay pwofesè a",
        try_sending_again: "Eseye voye ankò",
        keep_going: "Kontinye fè l",
        continue_here: "Kontinye isit la",
        add_name: "Mete yon non",
        start_without_name: "Kòmanse san non",
        confirm_start_over: "Rekòmanse? Repons ou poko anrejistre yo pral efase.",
        confirm_practice_again: "Pratike ankò? Rezilta ou poko anrejistre yo pral efase.",
        confirm_stop_check: "Kanpe verifikasyon an bonè? Kesyon san repons yo ap rete vid.",
        confirm_no_name: "Pa gen non ki ekri. Mete yon non oswa kòmanse san non.",
        go_back_try: "Eseye kounye a",
        sound_failed: "Son sa a pa t ka jwe. Tcheke volim nan oswa eseye ankò.",
        two_tabs_notice: "Fichye sa a louvri nan yon lòt onglè. Sèvi ak onglè sa a oswa peze Kontinye isit la.",
        storage_off_notice: "Navigatè sa a pa ka kenbe plas ou. Anrejistre travay ou lè w fini.",
        no_voice_notice: "Pa gen okenn vwa aparèy ki disponib isit la.",
        bonus_practice_notice: "Pratik anplis: nòt ou ki anrejistre a pa chanje.",
        work_saved_notice: "Travay ou pare pou anrejistre oswa montre pwofesè w.",
        copy_code: "Kopye kòd la",
        qr_fallback_heading: "Si eskanè a pa mache",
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
        how_to_play: "Jinsi ya kucheza",
        stop_audio: "Simamisha sauti",
        show_word: "Onyesha neno",
        hide_word: "Ficha neno",
        first_letter_hint: "Dokezo la herufi ya kwanza",
        show_vowels: "Onyesha irabu",
        show_more: "Onyesha zaidi",
        show_how: "Onyesha jinsi",
        put_back: "Rudisha",
        hear_letter: "Sikiliza herufi",
        play_my_sounds: "Cheza sauti zangu",
        practice_missed: "Fanya mazoezi ya ulizokosa",
        other_saves: "Njia nyingine za kuhifadhi",
        send_work: "Tuma kwa mwalimu",
        try_sending_again: "Jaribu kutuma tena",
        keep_going: "Endelea kufanya",
        continue_here: "Endelea hapa",
        add_name: "Ongeza jina",
        start_without_name: "Anza bila jina",
        confirm_start_over: "Anza upya? Majibu yako ambayo hayajahifadhiwa yatafutwa.",
        confirm_practice_again: "Fanya mazoezi tena? Matokeo ambayo hayajahifadhiwa yatafutwa.",
        confirm_stop_check: "Simamisha jaribio mapema? Maswali ambayo hayajajibiwa yatabaki wazi.",
        confirm_no_name: "Hakuna jina lililoandikwa. Ongeza jina au anza bila jina.",
        go_back_try: "Jaribu sasa",
        sound_failed: "Sauti hii haikuweza kucheza. Angalia sauti ya kifaa au jaribu tena.",
        two_tabs_notice: "Faili hili limefunguliwa kwenye kichupo kingine. Tumia kichupo hicho au bonyeza Endelea hapa.",
        storage_off_notice: "Kivinjari hiki hakiwezi kuhifadhi mahali ulipofikia. Hifadhi kazi yako ukimaliza.",
        no_voice_notice: "Hakuna sauti ya kifaa inayopatikana hapa.",
        bonus_practice_notice: "Mazoezi ya ziada: alama zako zilizohifadhiwa hazibadiliki.",
        work_saved_notice: "Kazi yako iko tayari kuhifadhiwa au kuonyeshwa kwa mwalimu wako.",
        copy_code: "Nakili msimbo",
        qr_fallback_heading: "Ikiwa kuchanganua hakufanyi kazi",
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
        how_to_play: "روش انجام",
        stop_audio: "توقف صدا",
        show_word: "نمایش واژه",
        hide_word: "پنهان کردن واژه",
        first_letter_hint: "راهنمای حرف اول",
        show_vowels: "نمایش حروف صدادار",
        show_more: "نمایش بیشتر",
        show_how: "نمایش روش",
        put_back: "برگرداندن",
        hear_letter: "شنیدن حرف",
        play_my_sounds: "پخش صداهای من",
        practice_missed: "تمرین موارد از دست رفته",
        other_saves: "روش‌های دیگر ذخیره",
        send_work: "ارسال به معلم",
        try_sending_again: "تلاش دوباره برای ارسال",
        keep_going: "ادامه دادن",
        continue_here: "ادامه در اینجا",
        add_name: "افزودن نام",
        start_without_name: "شروع بدون نام",
        confirm_start_over: "از نو شروع شود؟ پاسخ‌های ذخیره‌نشده پاک می‌شوند.",
        confirm_practice_again: "دوباره تمرین شود؟ نتایج ذخیره‌نشده پاک می‌شوند.",
        confirm_stop_check: "آزمون زودتر تمام شود؟ پرسش‌های بی‌پاسخ خالی می‌مانند.",
        confirm_no_name: "نامی نوشته نشده است. نامی وارد کن یا بدون نام شروع کن.",
        go_back_try: "الان امتحان کن",
        sound_failed: "این صدا پخش نشد. بلندی صدا را بررسی کن یا دوباره امتحان کن.",
        two_tabs_notice: "این فایل در زبانه دیگری باز است. از آن زبانه استفاده کن یا ادامه در اینجا را بزن.",
        storage_off_notice: "این مرورگر نمی‌تواند جای تو را نگه دارد. در پایان کارت را ذخیره کن.",
        no_voice_notice: "صدای دستگاه در این رایانه در دسترس نیست.",
        bonus_practice_notice: "تمرین اضافی: نمره ذخیره‌شده تو تغییر نمی‌کند.",
        work_saved_notice: "کارت برای ذخیره یا نشان دادن به معلم آماده است.",
        copy_code: "کپی کردن کد",
        qr_fallback_heading: "اگر اسکن کار نکرد",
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
        how_to_play: "Ndenge ya kosala",
        stop_audio: "Kanga mongongo",
        show_word: "Lakisa liloba",
        hide_word: "Bomba liloba",
        first_letter_hint: "Toli ya lɛtrɛ ya liboso",
        show_vowels: "Lakisa balɛtrɛ ya mongongo",
        show_more: "Lakisa mingi",
        show_how: "Lakisa ndenge",
        put_back: "Zongisa",
        hear_letter: "Yoka lɛtrɛ",
        play_my_sounds: "Yoka mingongo na ngai",
        practice_missed: "Meka lisusu oyo ozangaki",
        other_saves: "Banzela mosusu ya kobomba",
        send_work: "Tinda epai ya molakisi",
        try_sending_again: "Meka kotinda lisusu",
        keep_going: "Koba kosala",
        continue_here: "Koba awa",
        add_name: "Koma nkombo",
        start_without_name: "Banda kozanga nkombo",
        confirm_start_over: "Kobanda lisusu? Biyano oyo obombaki te bikolongwa.",
        confirm_practice_again: "Komeka lisusu? Mbuma oyo obombaki te ekolongwa.",
        confirm_stop_check: "Kosukisa momekano liboso? Mituna oyo oyanolaki te mikotikala mpamba.",
        confirm_no_name: "Nkombo ekomami te. Koma nkombo to banda kozanga nkombo.",
        go_back_try: "Meka sikoyo",
        sound_failed: "Mongongo oyo ebimi te. Tala mongongo ya aparɛyi to meka lisusu.",
        two_tabs_notice: "Fisyé oyo efungwami na lokasa mosusu. Salela yango to finá Koba awa.",
        storage_off_notice: "Navigateur oyo ekoki kobomba esika okomi te. Bombá mosala na yo ntango okosilisa.",
        no_voice_notice: "Mongongo ya aparɛyi ezali te awa.",
        bonus_practice_notice: "Komeka mosusu: mbuma na yo oyo ebombami ekobongwana te.",
        work_saved_notice: "Mosala na yo ebongi mpo na kobomba to kolakisa molakisi.",
        copy_code: "Kopia kode",
        qr_fallback_heading: "Soki scan esali te",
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
        how_to_play: "Uko bikorwa",
        stop_audio: "Hagarika ijwi",
        show_word: "Erekana ijambo",
        hide_word: "Hisha ijambo",
        first_letter_hint: "Inama y’inyuguti ya mbere",
        show_vowels: "Erekana inyajwi",
        show_more: "Erekana byinshi",
        show_how: "Erekana uko bikorwa",
        put_back: "Subizayo",
        hear_letter: "Umva inyuguti",
        play_my_sounds: "Umva amajwi yanjye",
        practice_missed: "Subiramo ibyo wibeshye",
        other_saves: "Ubundi buryo bwo kubika",
        send_work: "Ohereza umwarimu",
        try_sending_again: "Ongera ugerageze kohereza",
        keep_going: "Komeza ukore",
        continue_here: "Komeza hano",
        add_name: "Shyiramo izina",
        start_without_name: "Tangira nta zina",
        confirm_start_over: "Utangire bushya? Ibisubizo utabitse birasibwa.",
        confirm_practice_again: "Wongere witoze? Ibisubizo utabitse birasibwa.",
        confirm_stop_check: "Uhagarike isuzuma mbere? Ibibazo bitasubijwe birasigara birimo ubusa.",
        confirm_no_name: "Nta zina ryanditswe. Shyiramo izina cyangwa utangire nta zina.",
        go_back_try: "Gerageza ubu",
        sound_failed: "Iri jwi ntiryashoboye gukina. Reba ijwi ry’igikoresho cyangwa ugerageze ukundi.",
        two_tabs_notice: "Iyi dosiye ifunguye ahandi. Koresha aho ngaho cyangwa ukande Komeza hano.",
        storage_off_notice: "Iyi porogaramu ntishobora kubika aho ugeze. Bika umukoro wawe nurangiza.",
        no_voice_notice: "Nta jwi ry’igikoresho riboneka hano.",
        bonus_practice_notice: "Imyitozo y’inyongera: amanota wabikiwe ntahinduka.",
        work_saved_notice: "Umukoro wawe witeguye kubikwa cyangwa kwerekwa umwarimu wawe.",
        copy_code: "Koporora kode",
        qr_fallback_heading: "Niba gusikana bitakoze",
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
        how_to_play: "Uko bikorwa",
        stop_audio: "Hagarika ijwi",
        show_word: "Erekana ijambo",
        hide_word: "Nyegeza ijambo",
        first_letter_hint: "Impanuro y’indome ya mbere",
        show_vowels: "Erekana inyajwi",
        show_more: "Erekana vyinshi",
        show_how: "Erekana uko bikorwa",
        put_back: "Subizayo",
        hear_letter: "Umviriza indome",
        play_my_sounds: "Umviriza amajwi yanje",
        practice_missed: "Subiramwo ivyo wihenze",
        other_saves: "Ubundi buryo bwo kubika",
        send_work: "Rungikira umwigisha",
        try_sending_again: "Subira ugerageze kurungika",
        keep_going: "Bandanya ukore",
        continue_here: "Bandanya hano",
        add_name: "Shiramwo izina",
        start_without_name: "Tangura ata zina",
        confirm_start_over: "Utangure bundi busha? Inyishu utabitse zirafutwa.",
        confirm_practice_again: "Wsubire wimenyereze? Ivyavuyemwo utabitse birafutwa.",
        confirm_stop_check: "Uhagarike isuzuma hakiri kare? Ibibazo bitishuwe birasigara bigaragara.",
        confirm_no_name: "Nta zina ryanditswe. Shiramwo izina canke utangure ata zina.",
        go_back_try: "Gerageza ubu",
        sound_failed: "Iri jwi ntiryashoboye kuvuga. Raba ijwi ry’igikoresho canke ugerageze kandi.",
        two_tabs_notice: "Iyi dosiye yuguruye ahandi. Koresha aho canke ufyonde Bandanya hano.",
        storage_off_notice: "Iyi porogaramu ntishobora kubika aho ugeze. Bika igikorwa cawe niwaheza.",
        no_voice_notice: "Nta jwi ry’igikoresho riboneka hano.",
        bonus_practice_notice: "Ukwinonora kw’inyongera: amanota yawe abitse ntahinduka.",
        work_saved_notice: "Igikorwa cawe kiriteguye kubikwa canke kwerekwa umwigisha wawe.",
        copy_code: "Koporora kode",
        qr_fallback_heading: "Nimba gusikana bitakunze",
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
        how_to_play: "د لوبې لارښود",
        stop_audio: "غږ ودروئ",
        show_word: "کلمه وښایئ",
        hide_word: "کلمه پټه کړئ",
        first_letter_hint: "د لومړي توري اشاره",
        show_vowels: "غږلرونکي توري وښایئ",
        show_more: "نور وښایئ",
        show_how: "طریقه وښایئ",
        put_back: "بېرته کېږدئ",
        hear_letter: "توری واورئ",
        play_my_sounds: "زما غږونه وغږوئ",
        practice_missed: "تېروتلي تمرین کړئ",
        other_saves: "د خوندي کولو نورې لارې",
        send_work: "ښوونکي ته ولېږئ",
        try_sending_again: "بیا د لېږلو هڅه وکړئ",
        keep_going: "دوام ورکړئ",
        continue_here: "دلته دوام ورکړئ",
        add_name: "نوم ولیکئ",
        start_without_name: "بې نومه پیل کړئ",
        confirm_start_over: "له سره پیل کړئ؟ ستاسو ناخوندي شوي ځوابونه به پاک شي.",
        confirm_practice_again: "بیا تمرین وکړئ؟ ستاسو ناخوندي شوې پایلې به پاکې شي.",
        confirm_stop_check: "دا ازموینه مخکې پای ته ورسوئ؟ بې ځوابه پوښتنې به تشې پاتې شي.",
        confirm_no_name: "نوم نه دی لیکل شوی. نوم ولیکئ یا بې نومه پیل کړئ.",
        go_back_try: "اوس هڅه وکړئ",
        sound_failed: "دا غږ ونه غږول شو. د غږ کچه وګورئ یا بیا هڅه وکړئ.",
        two_tabs_notice: "دا فایل په بله پاڼه کې خلاص دی. هغه وکاروئ یا دلته دوام ورکړئ کښېکاږئ.",
        storage_off_notice: "دا براوزر ستاسو ځای نشي ساتلی. په پای کې خپل کار خوندي کړئ.",
        no_voice_notice: "په دې وسیله کې غږ نشته.",
        bonus_practice_notice: "اضافي تمرین: ستاسو خوندي شوې نمرې نه بدلېږي.",
        work_saved_notice: "ستاسو کار د خوندي کولو یا ښوونکي ته د ښودلو لپاره چمتو دی.",
        copy_code: "کوډ کاپي کړئ",
        qr_fallback_heading: "که سکن کار ونه کړي",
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
      toggle_label: "Домашня мова",
      english_only: "Лише англійська",
      missed: "Ось правильна відповідь.",
      station_next: "Готово для наступного учня",
      hint_heading: "Підказка і приклад крок за кроком",
      stretch_button: "Спробувати додаткове завдання",
      family_note_heading: "Примітка для родини",
      family_note: "Це завдання працює повністю без інтернету, без облікового запису і без ШІ. Дитина може працювати у власному темпі та користуватися засобами для читання (Aa). Наприкінці натисніть «Зберегти роботу» або покажіть зашифрований QR-код вчителю.",
      offline_badge: "Без інтернету · Без акаунта · Без ШІ",
      clear: "Очистити",
      reset: "Скинути",
      show_hint: "Показати підказку",
      done: "Готово",
      tools_size: "Розмір тексту",
      tools_colors: "Кольори",
      tools_spacing: "Інтервал",
      tools_font: "Шрифт",
      tools_focus: "Фокус читання",
      tools_lens: "Лупа",
      tools_speed: "Швидкість голосу",
      tools_motion: "Рух",
      tools_normal: "Звичайний",
      tools_larger: "Більший",
      tools_largest: "Найбільший",
      tools_high_contrast: "Високий контраст",
      tools_soft: "М’який",
      tools_dark: "Темний",
      tools_wider: "Ширший",
      tools_ruler: "Лінійка",
      tools_slower: "Повільніше",
      tools_faster: "Швидше",
      about_file: "Про цей файл",
      keep_results: "Зберегти мої результати",
      switch_pathway: "Змінити шлях",
      print: "Друк",
      undo: "Скасувати",
      hide_hint: "Сховати підказку",
      speak_sentence: "Прочитати речення",
      backspace: "Видалити останнє",
      start_timer: "Запустити таймер",
      show_worked_example: "Показати приклад",
      hide_worked_example: "Сховати приклад",
      copy_tsv: "Копіювати для таблиці",
      tools_ocean: "Океан",
      tools_sunny: "Сонячний",
      tools_forest: "Ліс",
      tools_rose: "Троянда",
      stop_check: "Завершити перевірку",
      confirm_stop: "Дорослий: натисніть ще раз для завершення",
      skip_audio: "Пропустити перевірку звуку",
      choices: "Варіанти відповіді",
      save_results: "Зберегти мої результати",
      tools_look: "Вигляд",
      tools_read: "Читання",
      tools_access: "Доступність",
      tools_custom: "Власний розмір і кольори",
      tools_exact: "Точний розмір",
      tools_bg: "Тло",
      tools_text: "Текст",
      cover_answer: "Закрити відповідь",
      progress: "Прогрес",
      read_aloud: "Читати вголос",
      how_to_play: "Як грати",
      stop_audio: "Зупинити звук",
      show_word: "Показати слово",
      hide_word: "Сховати слово",
      first_letter_hint: "Підказка першої літери",
      show_vowels: "Показати голосні",
      show_more: "Показати ще",
      show_how: "Показати як",
      put_back: "Повернути",
      hear_letter: "Послухати літеру",
      play_my_sounds: "Програти мої звуки",
      practice_missed: "Повторити пропущені",
      other_saves: "Інші способи збереження",
      send_work: "Надіслати вчителю",
      try_sending_again: "Спробувати надіслати ще раз",
      keep_going: "Продовжувати",
      continue_here: "Продовжити тут",
      add_name: "Додати ім’я",
      start_without_name: "Почати без імені",
      confirm_start_over: "Почати спочатку? Незбережені відповіді буде видалено.",
      confirm_practice_again: "Потренуватися ще раз? Незбережені результати буде видалено.",
      confirm_stop_check: "Завершити перевірку раніше? Невиконані завдання залишаться порожніми.",
      confirm_no_name: "Ім’я не вказано. Додай ім’я або почни без нього.",
      go_back_try: "Спробувати зараз",
      sound_failed: "Не вдалося відтворити звук. Перевір гучність або спробуй ще раз.",
      two_tabs_notice: "Цей файл відкрито в іншій вкладці. Використовуй її або натисни Продовжити тут.",
      storage_off_notice: "Цей браузер не може зберегти твій прогрес. Збережи роботу після завершення.",
      no_voice_notice: "На цьому пристрої немає доступного голосу.",
      bonus_practice_notice: "Додаткова практика: твій збережений результат не зміниться.",
      work_saved_notice: "Твоя робота готова для збереження або показу вчителю.",
      copy_code: "Скопіювати код",
      qr_fallback_heading: "Якщо сканування не працює",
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
      toggle_label: "Домашний язык",
      english_only: "Только английский",
      missed: "Вот правильный ответ.",
      station_next: "Готово для следующего ученика",
      hint_heading: "Подсказка и пошаговый пример",
      stretch_button: "Попробовать дополнительное задание",
      family_note_heading: "Заметка для семьи",
      family_note: "Это задание работает полностью без интернета, без учётной записи и без ИИ. Ребёнок может работать в своём темпе и пользоваться настройками чтения (Aa). В конце нажмите «Сохранить работу» или покажите зашифрованный QR-код учителю.",
      offline_badge: "Без интернета · Без аккаунта · Без ИИ",
      clear: "Очистить",
      reset: "Сбросить",
      show_hint: "Показать подсказку",
      done: "Готово",
      tools_size: "Размер текста",
      tools_colors: "Цвета",
      tools_spacing: "Интервал",
      tools_font: "Шрифт",
      tools_focus: "Фокус чтения",
      tools_lens: "Лупа",
      tools_speed: "Скорость голоса",
      tools_motion: "Движение",
      tools_normal: "Обычный",
      tools_larger: "Крупнее",
      tools_largest: "Очень крупный",
      tools_high_contrast: "Высокий контраст",
      tools_soft: "Мягкий",
      tools_dark: "Тёмный",
      tools_wider: "Шире",
      tools_ruler: "Линейка",
      tools_slower: "Медленнее",
      tools_faster: "Быстрее",
      about_file: "Об этом файле",
      keep_results: "Сохранить мои результаты",
      switch_pathway: "Сменить вариант",
      print: "Печать",
      undo: "Отменить",
      hide_hint: "Скрыть подсказку",
      speak_sentence: "Прочитать предложение",
      backspace: "Удалить последнее",
      start_timer: "Запустить таймер",
      show_worked_example: "Показать пример",
      hide_worked_example: "Скрыть пример",
      copy_tsv: "Копировать для таблицы",
      tools_ocean: "Океан",
      tools_sunny: "Солнечный",
      tools_forest: "Лес",
      tools_rose: "Роза",
      stop_check: "Завершить проверку",
      confirm_stop: "Взрослый: нажмите ещё раз для завершения",
      skip_audio: "Пропустить проверку звука",
      choices: "Варианты ответа",
      save_results: "Сохранить мои результаты",
      tools_look: "Вид",
      tools_read: "Чтение",
      tools_access: "Доступность",
      tools_custom: "Свой размер и цвета",
      tools_exact: "Точный размер",
      tools_bg: "Фон",
      tools_text: "Текст",
      cover_answer: "Скрыть ответ",
      progress: "Прогресс",
      read_aloud: "Читать вслух",
      how_to_play: "Как играть",
      stop_audio: "Остановить звук",
      show_word: "Показать слово",
      hide_word: "Скрыть слово",
      first_letter_hint: "Подсказка первой буквы",
      show_vowels: "Показать гласные",
      show_more: "Показать ещё",
      show_how: "Показать как",
      put_back: "Вернуть",
      hear_letter: "Послушать букву",
      play_my_sounds: "Проиграть мои звуки",
      practice_missed: "Повторить пропущенные",
      other_saves: "Другие способы сохранения",
      send_work: "Отправить учителю",
      try_sending_again: "Попробовать отправить ещё раз",
      keep_going: "Продолжать",
      continue_here: "Продолжить здесь",
      add_name: "Добавить имя",
      start_without_name: "Начать без имени",
      confirm_start_over: "Начать сначала? Несохранённые ответы будут удалены.",
      confirm_practice_again: "Потренироваться снова? Несохранённые результаты будут удалены.",
      confirm_stop_check: "Завершить проверку раньше? Вопросы без ответа останутся пустыми.",
      confirm_no_name: "Имя не указано. Введи имя или начни без имени.",
      go_back_try: "Попробовать сейчас",
      sound_failed: "Не удалось воспроизвести звук. Проверь громкость или попробуй ещё раз.",
      two_tabs_notice: "Этот файл открыт в другой вкладке. Используй её или нажми Продолжить здесь.",
      storage_off_notice: "Этот браузер не может сохранить твой прогресс. Сохрани работу в конце.",
      no_voice_notice: "На этом устройстве нет доступного голоса.",
      bonus_practice_notice: "Дополнительная практика: сохранённый результат не изменится.",
      work_saved_notice: "Твоя работа готова к сохранению или показу учителю.",
      copy_code: "Скопировать код",
      qr_fallback_heading: "Если сканирование не работает",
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
      toggle_label: "घर की भाषा",
      english_only: "केवल अंग्रेज़ी",
      missed: "यहाँ सही उत्तर है।",
      station_next: "अगले छात्र के लिए तैयार",
      hint_heading: "संकेत और उदाहरण",
      stretch_button: "एक अतिरिक्त चुनौती आज़माओ",
      family_note_heading: "परिवार के लिए नोट",
      family_note: "यह गतिविधि पूरी तरह ऑफ़लाइन, बिना खाते और बिना एआई के चलती है। बच्चा अपनी गति से काम कर सकता है और पढ़ने के साधन (Aa) उपयोग कर सकता है। पूरा होने पर \"मेरा काम सेव करो\" दबाएँ या शिक्षक को सील किया हुआ QR कोड दिखाएँ।",
      offline_badge: "बिना इंटरनेट · बिना खाता · बिना एआई",
      clear: "साफ़ करो",
      reset: "रीसेट करो",
      show_hint: "संकेत दिखाओ",
      done: "हो गया",
      tools_size: "अक्षर का आकार",
      tools_colors: "रंग",
      tools_spacing: "दूरी",
      tools_font: "अक्षर शैली",
      tools_focus: "पढ़ने का फ़ोकस",
      tools_lens: "आवर्धक",
      tools_speed: "आवाज़ की गति",
      tools_motion: "गति",
      tools_normal: "सामान्य",
      tools_larger: "बड़ा",
      tools_largest: "सबसे बड़ा",
      tools_high_contrast: "उच्च कंट्रास्ट",
      tools_soft: "हल्का",
      tools_dark: "गहरा",
      tools_wider: "ज़्यादा दूरी",
      tools_ruler: "पट्टी",
      tools_slower: "धीरे",
      tools_faster: "तेज़",
      about_file: "इस फ़ाइल के बारे में",
      keep_results: "मेरे नतीजे रखो",
      switch_pathway: "विकल्प बदलो",
      print: "प्रिंट करो",
      undo: "वापस करो",
      hide_hint: "संकेत छिपाओ",
      speak_sentence: "वाक्य सुनाओ",
      backspace: "आख़िरी हटाओ",
      start_timer: "टाइमर शुरू करो",
      show_worked_example: "उदाहरण दिखाओ",
      hide_worked_example: "उदाहरण छिपाओ",
      copy_tsv: "स्प्रेडशीट के लिए कॉपी करो",
      tools_ocean: "सागर",
      tools_sunny: "धूप",
      tools_forest: "जंगल",
      tools_rose: "गुलाब",
      stop_check: "जाँच बंद करो",
      confirm_stop: "बड़े व्यक्ति: बंद करने के लिए फिर दबाएँ",
      skip_audio: "ऑडियो जाँच छोड़ो",
      choices: "उत्तर के विकल्प",
      save_results: "मेरे नतीजे सेव करो",
      tools_look: "रूप",
      tools_read: "पढ़ना",
      tools_access: "सुगमता",
      tools_custom: "अपना आकार और रंग",
      tools_exact: "सटीक आकार",
      tools_bg: "पृष्ठभूमि",
      tools_text: "टेक्स्ट",
      cover_answer: "उत्तर ढको",
      progress: "प्रगति",
      read_aloud: "ज़ोर से पढ़ो",
      how_to_play: "कैसे खेलें",
      stop_audio: "आवाज़ बंद करो",
      show_word: "शब्द दिखाओ",
      hide_word: "शब्द छिपाओ",
      first_letter_hint: "पहले अक्षर का संकेत",
      show_vowels: "स्वर दिखाओ",
      show_more: "और दिखाओ",
      show_how: "कैसे लिखें दिखाओ",
      put_back: "वापस रखो",
      hear_letter: "अक्षर सुनो",
      play_my_sounds: "मेरी आवाज़ें चलाओ",
      practice_missed: "छूटे हुए फिर से अभ्यास करो",
      other_saves: "सेव करने के अन्य तरीके",
      send_work: "शिक्षक को भेजो",
      try_sending_again: "फिर भेजने की कोशिश करो",
      keep_going: "जारी रखो",
      continue_here: "यहीं जारी रखो",
      add_name: "नाम जोड़ो",
      start_without_name: "बिना नाम शुरू करो",
      confirm_start_over: "फिर से शुरू करें? आपके अनसेव उत्तर मिट जाएँगे।",
      confirm_practice_again: "फिर से अभ्यास करें? आपके अनसेव नतीजे मिट जाएँगे।",
      confirm_stop_check: "जाँच जल्दी बंद करें? बिना उत्तर वाले सवाल खाली रहेंगे।",
      confirm_no_name: "नाम नहीं लिखा गया। नाम जोड़ें या बिना नाम शुरू करें।",
      go_back_try: "अब कोशिश करो",
      sound_failed: "यह आवाज़ चल नहीं पाई। वॉल्यूम जाँचें या फिर कोशिश करें।",
      two_tabs_notice: "यह फ़ाइल दूसरे टैब में खुली है। उस टैब का उपयोग करें या यहीं जारी रखो दबाएँ।",
      storage_off_notice: "यह ब्राउज़र आपका स्थान सेव नहीं कर सकता। पूरा होने पर काम सेव करें।",
      no_voice_notice: "इस डिवाइस पर कोई आवाज़ उपलब्ध नहीं है।",
      bonus_practice_notice: "अतिरिक्त अभ्यास: आपका सेव किया स्कोर वही रहेगा।",
      work_saved_notice: "आपका काम सेव करने या शिक्षक को दिखाने के लिए तैयार है।",
      copy_code: "कोड कॉपी करो",
      qr_fallback_heading: "अगर स्कैन काम न करे",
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
      toggle_label: "বাড়ির ভাষা",
      english_only: "শুধু ইংরেজি",
      missed: "এখানে সঠিক উত্তর আছে।",
      station_next: "পরবর্তী শিক্ষার্থীর জন্য প্রস্তুত",
      hint_heading: "ইঙ্গিত ও উদাহরণ",
      stretch_button: "অতিরিক্ত চ্যালেঞ্জ চেষ্টা করো",
      family_note_heading: "পরিবারের জন্য বার্তা",
      family_note: "এই কাজটি পুরোপুরি অফলাইনে, কোনো অ্যাকাউন্ট বা এআই ছাড়াই চলে। শিশু নিজের গতিতে কাজ করতে এবং পড়ার সরঞ্জাম (Aa) ব্যবহার করতে পারবে। শেষে \"আমার কাজ সংরক্ষণ করো\" চাপুন বা শিক্ষককে সিল করা QR কোড দেখান।",
      offline_badge: "ইন্টারনেট ছাড়া · অ্যাকাউন্ট ছাড়া · এআই ছাড়া",
      clear: "মুছে ফেলো",
      reset: "রিসেট করো",
      show_hint: "ইঙ্গিত দেখাও",
      done: "সম্পন্ন",
      tools_size: "লেখার আকার",
      tools_colors: "রং",
      tools_spacing: "ফাঁকা জায়গা",
      tools_font: "অক্ষরের ধরন",
      tools_focus: "পড়ার ফোকাস",
      tools_lens: "বড় করে দেখার কাচ",
      tools_speed: "কণ্ঠের গতি",
      tools_motion: "নড়াচড়া",
      tools_normal: "সাধারণ",
      tools_larger: "বড়",
      tools_largest: "সবচেয়ে বড়",
      tools_high_contrast: "উচ্চ বৈপরীত্য",
      tools_soft: "হালকা",
      tools_dark: "গাঢ়",
      tools_wider: "বেশি ফাঁকা",
      tools_ruler: "রুলার",
      tools_slower: "ধীরে",
      tools_faster: "দ্রুত",
      about_file: "এই ফাইল সম্পর্কে",
      keep_results: "আমার ফলাফল রাখো",
      switch_pathway: "বিকল্প বদলাও",
      print: "প্রিন্ট করো",
      undo: "আগের অবস্থায় নাও",
      hide_hint: "ইঙ্গিত লুকাও",
      speak_sentence: "বাক্যটি পড়ে শোনাও",
      backspace: "শেষেরটি মুছো",
      start_timer: "টাইমার চালু করো",
      show_worked_example: "উদাহরণ দেখাও",
      hide_worked_example: "উদাহরণ লুকাও",
      copy_tsv: "স্প্রেডশিটের জন্য কপি করো",
      tools_ocean: "সাগর",
      tools_sunny: "রোদেলা",
      tools_forest: "বন",
      tools_rose: "গোলাপ",
      stop_check: "যাচাই শেষ করো",
      confirm_stop: "অভিভাবক: শেষ করতে আবার চাপুন",
      skip_audio: "অডিও যাচাই এড়িয়ে যাও",
      choices: "উত্তরের বিকল্প",
      save_results: "আমার ফলাফল সংরক্ষণ করো",
      tools_look: "দেখা",
      tools_read: "পড়া",
      tools_access: "সহজলভ্যতা",
      tools_custom: "নিজের আকার ও রং",
      tools_exact: "সঠিক আকার",
      tools_bg: "পটভূমি",
      tools_text: "লেখা",
      cover_answer: "উত্তর ঢেকে রাখো",
      progress: "অগ্রগতি",
      read_aloud: "জোরে পড়ো",
      how_to_play: "কীভাবে খেলবে",
      stop_audio: "শব্দ বন্ধ করো",
      show_word: "শব্দ দেখাও",
      hide_word: "শব্দ লুকাও",
      first_letter_hint: "প্রথম অক্ষরের ইঙ্গিত",
      show_vowels: "স্বরবর্ণ দেখাও",
      show_more: "আরও দেখাও",
      show_how: "কীভাবে লিখবে দেখাও",
      put_back: "ফিরিয়ে রাখো",
      hear_letter: "অক্ষরটি শোনো",
      play_my_sounds: "আমার ধ্বনিগুলো চালাও",
      practice_missed: "ভুল হওয়াগুলো আবার অনুশীলন করো",
      other_saves: "সংরক্ষণের অন্য উপায়",
      send_work: "শিক্ষকের কাছে পাঠাও",
      try_sending_again: "আবার পাঠানোর চেষ্টা করো",
      keep_going: "চালিয়ে যাও",
      continue_here: "এখানেই চালিয়ে যাও",
      add_name: "নাম যোগ করো",
      start_without_name: "নাম ছাড়াই শুরু করো",
      confirm_start_over: "আবার শুরু করবে? সংরক্ষণ না করা উত্তর মুছে যাবে।",
      confirm_practice_again: "আবার অনুশীলন করবে? সংরক্ষণ না করা ফলাফল মুছে যাবে।",
      confirm_stop_check: "আগেই যাচাই শেষ করবে? উত্তর না দেওয়া প্রশ্ন খালি থাকবে।",
      confirm_no_name: "কোনো নাম লেখা হয়নি। নাম যোগ করো বা নাম ছাড়াই শুরু করো।",
      go_back_try: "এখন চেষ্টা করো",
      sound_failed: "এই শব্দটি বাজানো যায়নি। ভলিউম দেখো বা আবার চেষ্টা করো।",
      two_tabs_notice: "এই ফাইলটি অন্য ট্যাবে খোলা আছে। সেটি ব্যবহার করো বা এখানেই চালিয়ে যাও চাপো।",
      storage_off_notice: "এই ব্রাউজার তোমার অবস্থান সংরক্ষণ করতে পারছে না। শেষে কাজটি সংরক্ষণ করো।",
      no_voice_notice: "এই ডিভাইসে কোনো কণ্ঠস্বর নেই।",
      bonus_practice_notice: "অতিরিক্ত অনুশীলন: তোমার সংরক্ষিত নম্বর একই থাকবে।",
      work_saved_notice: "তোমার কাজ সংরক্ষণ বা শিক্ষককে দেখানোর জন্য প্রস্তুত।",
      copy_code: "কোড কপি করো",
      qr_fallback_heading: "স্ক্যান কাজ না করলে",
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
      toggle_label: "گھر کی زبان",
      english_only: "صرف انگریزی",
      missed: "یہاں درست جواب ہے۔",
      station_next: "اگلے طالب علم کے لیے تیار",
      hint_heading: "اشارہ اور مثال",
      stretch_button: "اضافی چیلنج آزماؤ",
      family_note_heading: "خاندان کے لیے نوٹ",
      family_note: "یہ سرگرمی مکمل طور پر آف لائن، بغیر اکاؤنٹ اور بغیر اے آئی کے چلتی ہے۔ بچہ اپنی رفتار سے کام کر سکتا ہے اور پڑھنے کے اوزار (Aa) استعمال کر سکتا ہے۔ مکمل ہونے پر \"میرا کام محفوظ کرو\" دبائیں یا استاد کو سیل شدہ QR کوڈ دکھائیں۔",
      offline_badge: "بغیر انٹرنیٹ · بغیر اکاؤنٹ · بغیر اے آئی",
      clear: "صاف کرو",
      reset: "دوبارہ ترتیب دو",
      show_hint: "اشارہ دکھاؤ",
      done: "مکمل",
      tools_size: "تحریر کا سائز",
      tools_colors: "رنگ",
      tools_spacing: "فاصلہ",
      tools_font: "حروف کی شکل",
      tools_focus: "پڑھنے کی توجہ",
      tools_lens: "بڑا شیشہ",
      tools_speed: "آواز کی رفتار",
      tools_motion: "حرکت",
      tools_normal: "عام",
      tools_larger: "بڑا",
      tools_largest: "سب سے بڑا",
      tools_high_contrast: "زیادہ نمایاں رنگ",
      tools_soft: "ہلکا",
      tools_dark: "گہرا",
      tools_wider: "زیادہ فاصلہ",
      tools_ruler: "لکیر",
      tools_slower: "آہستہ",
      tools_faster: "تیز",
      about_file: "اس فائل کے بارے میں",
      keep_results: "میرے نتائج محفوظ رکھو",
      switch_pathway: "راستہ بدلو",
      print: "پرنٹ کرو",
      undo: "واپس کرو",
      hide_hint: "اشارہ چھپاؤ",
      speak_sentence: "جملہ سناؤ",
      backspace: "آخری مٹاؤ",
      start_timer: "ٹائمر شروع کرو",
      show_worked_example: "مثال دکھاؤ",
      hide_worked_example: "مثال چھپاؤ",
      copy_tsv: "اسپریڈ شیٹ کے لیے کاپی کرو",
      tools_ocean: "سمندر",
      tools_sunny: "دھوپ",
      tools_forest: "جنگل",
      tools_rose: "گلاب",
      stop_check: "جانچ ختم کرو",
      confirm_stop: "بڑے فرد: ختم کرنے کے لیے دوبارہ دبائیں",
      skip_audio: "آواز کی جانچ چھوڑ دو",
      choices: "جواب کے اختیارات",
      save_results: "میرے نتائج محفوظ کرو",
      tools_look: "شکل",
      tools_read: "پڑھنا",
      tools_access: "رسائی",
      tools_custom: "اپنا سائز اور رنگ",
      tools_exact: "درست سائز",
      tools_bg: "پس منظر",
      tools_text: "متن",
      cover_answer: "جواب چھپاؤ",
      progress: "پیش رفت",
      read_aloud: "بلند آواز میں پڑھو",
      how_to_play: "کھیلنے کا طریقہ",
      stop_audio: "آواز بند کرو",
      show_word: "لفظ دکھاؤ",
      hide_word: "لفظ چھپاؤ",
      first_letter_hint: "پہلے حرف کا اشارہ",
      show_vowels: "حروف علت دکھاؤ",
      show_more: "مزید دکھاؤ",
      show_how: "طریقہ دکھاؤ",
      put_back: "واپس رکھو",
      hear_letter: "حرف سنو",
      play_my_sounds: "میری آوازیں چلاؤ",
      practice_missed: "غلط سوالوں کی دوبارہ مشق کرو",
      other_saves: "محفوظ کرنے کے دیگر طریقے",
      send_work: "استاد کو بھیجو",
      try_sending_again: "دوبارہ بھیجنے کی کوشش کرو",
      keep_going: "جاری رکھو",
      continue_here: "یہیں جاری رکھو",
      add_name: "نام لکھو",
      start_without_name: "بغیر نام شروع کرو",
      confirm_start_over: "دوبارہ شروع کریں؟ غیر محفوظ جوابات مٹ جائیں گے۔",
      confirm_practice_again: "دوبارہ مشق کریں؟ غیر محفوظ نتائج مٹ جائیں گے۔",
      confirm_stop_check: "جانچ جلد ختم کریں؟ بغیر جواب والے سوال خالی رہیں گے۔",
      confirm_no_name: "نام نہیں لکھا گیا۔ نام لکھیں یا بغیر نام شروع کریں۔",
      go_back_try: "اب کوشش کرو",
      sound_failed: "یہ آواز نہیں چل سکی۔ آواز کی سطح دیکھیں یا دوبارہ کوشش کریں۔",
      two_tabs_notice: "یہ فائل دوسرے ٹیب میں کھلی ہے۔ اسے استعمال کریں یا یہیں جاری رکھو دبائیں۔",
      storage_off_notice: "یہ براؤزر آپ کی جگہ محفوظ نہیں کر سکتا۔ ختم ہونے پر کام محفوظ کریں۔",
      no_voice_notice: "اس آلے پر کوئی آواز دستیاب نہیں ہے۔",
      bonus_practice_notice: "اضافی مشق: آپ کے محفوظ کردہ نمبر نہیں بدلتے۔",
      work_saved_notice: "آپ کا کام محفوظ کرنے یا استاد کو دکھانے کے لیے تیار ہے۔",
      copy_code: "کوڈ کاپی کرو",
      qr_fallback_heading: "اگر اسکین کام نہ کرے",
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
      toggle_label: "घरको भाषा",
      english_only: "अंग्रेजी मात्र",
      missed: "यहाँ सही उत्तर छ।",
      station_next: "अर्को विद्यार्थीका लागि तयार",
      hint_heading: "संकेत र उदाहरण",
      stretch_button: "अतिरिक्त चुनौती प्रयास गर",
      family_note_heading: "परिवारका लागि सन्देश",
      family_note: "यो अभ्यास पूर्ण रूपमा अफलाइन, खाता बिना र एआई बिना चल्छ। बच्चाले आफ्नै गतिमा काम गर्न र पढ्ने साधनहरू (Aa) प्रयोग गर्न सक्छन्। सकिएपछि \"मेरो काम सुरक्षित राख\" थिच्नुहोस् वा शिक्षकलाई सिल गरिएको QR कोड देखाउनुहोस्।",
      offline_badge: "इन्टरनेट बिना · खाता बिना · एआई बिना",
      clear: "मेटाऊ",
      reset: "रिसेट गर",
      show_hint: "संकेत देखाऊ",
      done: "सकियो",
      tools_size: "अक्षरको आकार",
      tools_colors: "रङहरू",
      tools_spacing: "दूरी",
      tools_font: "अक्षरको प्रकार",
      tools_focus: "पढ्ने ध्यान",
      tools_lens: "ठूलो पार्ने सिसा",
      tools_speed: "आवाजको गति",
      tools_motion: "चाल",
      tools_normal: "सामान्य",
      tools_larger: "ठूलो",
      tools_largest: "सबैभन्दा ठूलो",
      tools_high_contrast: "उच्च कन्ट्रास्ट",
      tools_soft: "नरम",
      tools_dark: "गाढा",
      tools_wider: "फराकिलो",
      tools_ruler: "रुलर",
      tools_slower: "बिस्तारै",
      tools_faster: "छिटो",
      about_file: "यस फाइलको बारेमा",
      keep_results: "मेरो नतिजा राख",
      switch_pathway: "विकल्प बदल",
      print: "प्रिन्ट गर",
      undo: "अघिल्लोमा फर्क",
      hide_hint: "संकेत लुकाऊ",
      speak_sentence: "वाक्य सुनाऊ",
      backspace: "अन्तिम मेटाऊ",
      start_timer: "टाइमर सुरु गर",
      show_worked_example: "उदाहरण देखाऊ",
      hide_worked_example: "उदाहरण लुकाऊ",
      copy_tsv: "स्प्रेडसिटको लागि कपी गर",
      tools_ocean: "सागर",
      tools_sunny: "घमाइलो",
      tools_forest: "जंगल",
      tools_rose: "गुलाब",
      stop_check: "जाँच बन्द गर",
      confirm_stop: "अभिभावक: बन्द गर्न फेरि थिच्नुहोस्",
      skip_audio: "अडियो जाँच छोड",
      choices: "उत्तरका विकल्पहरू",
      save_results: "मेरो नतिजा सुरक्षित राख",
      tools_look: "रूप",
      tools_read: "पढाइ",
      tools_access: "पहुँच",
      tools_custom: "आफ्नै आकार र रङ",
      tools_exact: "ठिक आकार",
      tools_bg: "पृष्ठभूमि",
      tools_text: "पाठ",
      cover_answer: "उत्तर छोप",
      progress: "प्रगति",
      read_aloud: "ठूलो स्वरमा पढ",
      how_to_play: "कसरी खेल्ने",
      stop_audio: "आवाज बन्द गर",
      show_word: "शब्द देखाऊ",
      hide_word: "शब्द लुकाऊ",
      first_letter_hint: "पहिलो अक्षरको संकेत",
      show_vowels: "स्वरहरू देखाऊ",
      show_more: "थप देखाऊ",
      show_how: "कसरी लेख्ने देखाऊ",
      put_back: "फिर्ता राख",
      hear_letter: "अक्षर सुन",
      play_my_sounds: "मेरा आवाजहरू बजाऊ",
      practice_missed: "छुटेका फेरि अभ्यास गर",
      other_saves: "सुरक्षित गर्ने अरू उपाय",
      send_work: "शिक्षकलाई पठाऊ",
      try_sending_again: "फेरि पठाउन प्रयास गर",
      keep_going: "जारी राख",
      continue_here: "यहीँ जारी राख",
      add_name: "नाम थप",
      start_without_name: "नाम बिना सुरु गर",
      confirm_start_over: "फेरि सुरु गर्ने? सुरक्षित नभएका उत्तरहरू मेटिनेछन्।",
      confirm_practice_again: "फेरि अभ्यास गर्ने? सुरक्षित नभएका नतिजाहरू मेटिनेछन्।",
      confirm_stop_check: "जाँच छिट्टै बन्द गर्ने? उत्तर नदिइएका प्रश्न खाली रहनेछन्।",
      confirm_no_name: "नाम लेखिएको छैन। नाम थप वा नाम बिना सुरु गर।",
      go_back_try: "अहिले प्रयास गर",
      sound_failed: "यो आवाज बज्न सकेन। आवाज जाँच वा फेरि प्रयास गर।",
      two_tabs_notice: "यो फाइल अर्को ट्याबमा खुलेको छ। त्यो प्रयोग गर वा यहीँ जारी राख थिच।",
      storage_off_notice: "यो ब्राउजरले तिम्रो ठाउँ सुरक्षित गर्न सक्दैन। सकिएपछि काम सुरक्षित राख।",
      no_voice_notice: "यो डिभाइसमा कुनै आवाज उपलब्ध छैन।",
      bonus_practice_notice: "अतिरिक्त अभ्यास: तिम्रो सुरक्षित अंक उस्तै रहन्छ।",
      work_saved_notice: "तिम्रो काम सुरक्षित गर्न वा शिक्षकलाई देखाउन तयार छ।",
      copy_code: "कोड कपी गर",
      qr_fallback_heading: "स्क्यानले काम गरेन भने",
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
      toggle_label: "가정 언어",
      english_only: "영어만",
      missed: "정답은 여기 있어요.",
      station_next: "다음 학생 준비",
      hint_heading: "힌트와 풀이 예시",
      stretch_button: "도전 문제 풀기",
      family_note_heading: "가족 안내",
      family_note: "이 활동은 인터넷, 계정, AI 없이 완전히 오프라인으로 작동합니다. 아이가 자신의 속도에 맞춰 읽기 도구(Aa)를 사용할 수 있습니다. 끝나면 \"내 활동 저장\"을 누르거나 봉인된 QR 코드를 선생님께 보여 주세요.",
      offline_badge: "오프라인 · 계정 없음 · AI 없음",
      clear: "지우기",
      reset: "초기화",
      show_hint: "힌트 보기",
      done: "완료",
      tools_size: "글자 크기",
      tools_colors: "색상",
      tools_spacing: "간격",
      tools_font: "글꼴",
      tools_focus: "읽기 집중",
      tools_lens: "돋보기",
      tools_speed: "음성 속도",
      tools_motion: "움직임",
      tools_normal: "보통",
      tools_larger: "크게",
      tools_largest: "가장 크게",
      tools_high_contrast: "고대비",
      tools_soft: "부드럽게",
      tools_dark: "어둡게",
      tools_wider: "넓게",
      tools_ruler: "읽기 자",
      tools_slower: "느리게",
      tools_faster: "빠르게",
      about_file: "이 파일 정보",
      keep_results: "내 결과 유지하기",
      switch_pathway: "경로 바꾸기",
      print: "인쇄",
      undo: "되돌리기",
      hide_hint: "힌트 숨기기",
      speak_sentence: "문장 읽기",
      backspace: "마지막 지우기",
      start_timer: "타이머 시작",
      show_worked_example: "풀이 예시 보기",
      hide_worked_example: "풀이 예시 숨기기",
      copy_tsv: "표용 복사",
      tools_ocean: "바다",
      tools_sunny: "햇살",
      tools_forest: "숲",
      tools_rose: "장미",
      stop_check: "확인 마치기",
      confirm_stop: "어른: 마치려면 한 번 더 누르세요",
      skip_audio: "소리 확인 건너뛰기",
      choices: "선택지",
      save_results: "내 결과 저장",
      tools_look: "화면",
      tools_read: "읽기",
      tools_access: "접근성",
      tools_custom: "맞춤 크기와 색상",
      tools_exact: "정확한 크기",
      tools_bg: "배경",
      tools_text: "글자",
      cover_answer: "정답 가리기",
      progress: "진행률",
      read_aloud: "소리 내어 읽기",
      how_to_play: "하는 방법",
      stop_audio: "소리 멈추기",
      show_word: "단어 보기",
      hide_word: "단어 숨기기",
      first_letter_hint: "첫 글자 힌트",
      show_vowels: "모음 보기",
      show_more: "더 보기",
      show_how: "쓰는 법 보기",
      put_back: "돌려놓기",
      hear_letter: "글자 듣기",
      play_my_sounds: "내 소리 듣기",
      practice_missed: "틀린 문제 다시 연습",
      other_saves: "다른 저장 방법",
      send_work: "선생님께 보내기",
      try_sending_again: "다시 보내기",
      keep_going: "계속 진행하기",
      continue_here: "여기서 계속하기",
      add_name: "이름 넣기",
      start_without_name: "이름 없이 시작",
      confirm_start_over: "처음부터 다시 할까요? 저장하지 않은 답이 지워집니다.",
      confirm_practice_again: "다시 연습할까요? 저장하지 않은 결과가 지워집니다.",
      confirm_stop_check: "확인을 일찍 마칠까요? 답하지 않은 문제는 비워집니다.",
      confirm_no_name: "이름이 비어 있어요. 이름을 넣거나 이름 없이 시작하세요.",
      go_back_try: "지금 해 보기",
      sound_failed: "이 소리를 재생할 수 없어요. 음량을 확인하거나 다시 해 보세요.",
      two_tabs_notice: "이 파일이 다른 탭에 열려 있어요. 그 탭을 쓰거나 여기서 계속하기를 누르세요.",
      storage_off_notice: "이 브라우저는 위치를 저장할 수 없어요. 끝나면 활동을 저장하세요.",
      no_voice_notice: "이 기기에서 사용할 수 있는 음성이 없어요.",
      bonus_practice_notice: "추가 연습: 저장된 점수는 바뀌지 않아요.",
      work_saved_notice: "활동을 저장하거나 선생님께 보여 줄 준비가 되었어요.",
      copy_code: "코드 복사",
      qr_fallback_heading: "스캔이 안 될 때",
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
      toggle_label: "Wika sa bahay",
      english_only: "Ingles lang",
      missed: "Narito ang tamang sagot.",
      station_next: "Handa para sa susunod na mag-aaral",
      hint_heading: "Pahiwatig at halimbawa",
      stretch_button: "Subukan ang dagdag na hamon",
      family_note_heading: "Paalala para sa pamilya",
      family_note: "Gumagana ang gawaing ito nang ganap na offline, walang account, at walang AI. Maaaring magtrabaho ang bata sa sariling bilis at gumamit ng mga gamit sa pagbasa (Aa). Kapag tapos na, pindutin ang \"I-save ang gawa ko\" o ipakita sa guro ang nakasarang QR code.",
      offline_badge: "Offline · Walang account · Walang AI",
      clear: "Burahin",
      reset: "I-reset",
      show_hint: "Ipakita ang pahiwatig",
      done: "Tapos na",
      tools_size: "Laki ng teksto",
      tools_colors: "Mga kulay",
      tools_spacing: "Espasyo",
      tools_font: "Uri ng titik",
      tools_focus: "Fokus sa pagbasa",
      tools_lens: "Lente",
      tools_speed: "Bilis ng boses",
      tools_motion: "Galaw",
      tools_normal: "Karaniwan",
      tools_larger: "Mas malaki",
      tools_largest: "Pinakamalaki",
      tools_high_contrast: "Mataas na kontrast",
      tools_soft: "Banayad",
      tools_dark: "Madilim",
      tools_wider: "Mas maluwag",
      tools_ruler: "Gabay sa linya",
      tools_slower: "Mas mabagal",
      tools_faster: "Mas mabilis",
      about_file: "Tungkol sa file na ito",
      keep_results: "Panatilihin ang resulta ko",
      switch_pathway: "Palitan ang landas",
      print: "I-print",
      undo: "Ibalik",
      hide_hint: "Itago ang pahiwatig",
      speak_sentence: "Basahin ang pangungusap",
      backspace: "Burahin ang huli",
      start_timer: "Simulan ang timer",
      show_worked_example: "Ipakita ang halimbawa",
      hide_worked_example: "Itago ang halimbawa",
      copy_tsv: "Kopyahin para sa spreadsheet",
      tools_ocean: "Karagatan",
      tools_sunny: "Maaraw",
      tools_forest: "Gubat",
      tools_rose: "Rosas",
      stop_check: "Tapusin ang pagsusuri",
      confirm_stop: "Nakatatanda: pindutin ulit upang tapusin",
      skip_audio: "Laktawan ang pagsubok ng tunog",
      choices: "Mga pagpipilian",
      save_results: "I-save ang resulta ko",
      tools_look: "Hitsura",
      tools_read: "Pagbasa",
      tools_access: "Aksesibilidad",
      tools_custom: "Sariling laki at kulay",
      tools_exact: "Eksaktong laki",
      tools_bg: "Likuran",
      tools_text: "Teksto",
      cover_answer: "Takpan ang sagot",
      progress: "Pag-usad",
      read_aloud: "Basahin nang malakas",
      how_to_play: "Paano laruin",
      stop_audio: "Ihinto ang tunog",
      show_word: "Ipakita ang salita",
      hide_word: "Itago ang salita",
      first_letter_hint: "Pahiwatig sa unang titik",
      show_vowels: "Ipakita ang patinig",
      show_more: "Ipakita pa",
      show_how: "Ipakita kung paano",
      put_back: "Ibalik sa lagayan",
      hear_letter: "Pakinggan ang titik",
      play_my_sounds: "Patugtugin ang mga tunog ko",
      practice_missed: "Sanayin ulit ang namiss",
      other_saves: "Ibang paraan ng pag-save",
      send_work: "Ipadala sa guro",
      try_sending_again: "Subukang ipadala ulit",
      keep_going: "Magpatuloy pa",
      continue_here: "Magpatuloy rito",
      add_name: "Magdagdag ng pangalan",
      start_without_name: "Magsimula nang walang pangalan",
      confirm_start_over: "Magsimulang muli? Mabubura ang mga sagot na hindi pa na-save.",
      confirm_practice_again: "Magsanay ulit? Mabubura ang mga resultang hindi pa na-save.",
      confirm_stop_check: "Tapusin nang maaga ang pagsusuri? Mananatiling blangko ang walang sagot.",
      confirm_no_name: "Walang nakalagay na pangalan. Maglagay ng pangalan o magsimula nang wala.",
      go_back_try: "Subukan ngayon",
      sound_failed: "Hindi mapatugtog ang tunog na ito. Suriin ang lakas o subukan ulit.",
      two_tabs_notice: "Bukas ang file na ito sa ibang tab. Gamitin iyon o pindutin ang Magpatuloy rito.",
      storage_off_notice: "Hindi mai-save ng browser ang puwesto mo. I-save ang gawa mo pagkatapos.",
      no_voice_notice: "Walang boses ng device na magagamit dito.",
      bonus_practice_notice: "Dagdag na pagsasanay: hindi magbabago ang naka-save mong marka.",
      work_saved_notice: "Handa nang i-save o ipakita sa guro ang gawa mo.",
      copy_code: "Kopyahin ang code",
      qr_fallback_heading: "Kung hindi gumana ang scan",
    } },
  };
  // Promote all 8 extended packs (uk, ru, hi, bn, ur, ne, ko, tl) into LANGUAGES and
  // SUPPORTED_LANGUAGES so every consumer automatically receives all 22 home languages
  // while keeping WORD_SOUND_TEXT_PACKS, ALL_LANGUAGES, and getLanguagePack backward-compatible.
  Object.keys(WORD_SOUND_TEXT_PACKS).forEach(function (code) {
    if (!LANGUAGES[code]) LANGUAGES[code] = WORD_SOUND_TEXT_PACKS[code];
    if (SUPPORTED_LANGUAGES.indexOf(code) < 0) SUPPORTED_LANGUAGES.push(code);
  });
  var WORD_SOUND_CODES = SUPPORTED_LANGUAGES.slice();
  var ALL_LANGUAGES = SUPPORTED_LANGUAGES.slice();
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
    ps: 'متن په خپل سرعت ولوله.',
    uk: "Читай текст у власному темпі.",
    ru: "Читай текст в своём темпе.",
    hi: "पाठ को अपनी गति से पढ़ो।",
    bn: "নিজের গতিতে লেখাটি পড়ো।",
    ur: "متن کو اپنی رفتار سے پڑھو۔",
    ne: "पाठलाई आफ्नै गतिमा पढ।",
    ko: "자신의 속도에 맞춰 글을 읽어 보세요.",
    tl: "Basahin ang teksto sa sarili mong bilis.",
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
    },
    uk: {
      vocab_meaning: "Вибери значення слова.", math_ccc: "Обчисли й запиши відповідь.",
      hint: "Підказка", example: "Приклад",
      rhyming: "Яке слово римується з цим?", isolation: "Послухай слово й вибери потрібний звук.",
      auto_intro: "Після завершення твої відповіді та кодове ім’я автоматично надішлються вчителю. Дочекайся підтвердження.",
      received: "Роботу отримано. Можеш закрити цю сторінку.", retry: "Надіслати ще раз",
      wait: "Підтвердження ще немає. Надішли ще раз або збережи файл для вчителя.",
      unavailable: "Надіслати не вдалося. Після завершення збережи файл для вчителя."
    },
    ru: {
      vocab_meaning: "Выбери значение слова.", math_ccc: "Вычисли и запиши ответ.",
      hint: "Подсказка", example: "Пример",
      rhyming: "Какое слово рифмуется с этим?", isolation: "Послушай слово и выбери нужный звук.",
      auto_intro: "После завершения твои ответы и кодовое имя автоматически отправятся учителю. Дождись подтверждения.",
      received: "Работа получена. Можно закрыть эту страницу.", retry: "Отправить ещё раз",
      wait: "Подтверждения ещё нет. Отправь ещё раз или сохрани файл для учителя.",
      unavailable: "Отправка недоступна. В конце сохрани файл для учителя."
    },
    hi: {
      vocab_meaning: "शब्द का अर्थ चुनो।", math_ccc: "हल करो और उत्तर लिखो।",
      hint: "संकेत", example: "उदाहरण",
      rhyming: "कौन-सा शब्द इसके साथ तुक मिलाता है?", isolation: "शब्द सुनो और पूछा गया स्वर या ध्वनि चुनो।",
      auto_intro: "पूरा होने पर तुम्हारे उत्तर और कोड नाम अपने आप शिक्षक को भेजे जाएँगे। पुष्टि की प्रतीक्षा करो।",
      received: "तुम्हारा काम मिल गया है। अब यह पेज बंद कर सकते हो।", retry: "फिर से भेजो",
      wait: "अभी पुष्टि नहीं मिली। फिर से भेजो या फ़ाइल सेव करके शिक्षक को दो।",
      unavailable: "भेजना संभव नहीं है। पूरा होने पर फ़ाइल सेव करके शिक्षक को दो।"
    },
    bn: {
      vocab_meaning: "শব্দটির অর্থ বেছে নাও।", math_ccc: "হিসাব করো এবং উত্তর লেখো।",
      hint: "ইঙ্গিত", example: "উদাহরণ",
      rhyming: "কোন শব্দটির সঙ্গে এটির ছন্দ মেলে?", isolation: "শব্দটি শোনো এবং চাওয়া ধ্বনিটি বেছে নাও।",
      auto_intro: "শেষ হলে তোমার উত্তর ও ছদ্মনাম স্বয়ংক্রিয়ভাবে শিক্ষকের কাছে চলে যাবে। নিশ্চিত হওয়ার জন্য অপেক্ষা করো।",
      received: "তোমার কাজ পাওয়া গেছে। এখন এই পাতা বন্ধ করতে পারো।", retry: "আবার পাঠাও",
      wait: "এখনো নিশ্চিতকরণ আসেনি। আবার পাঠাও বা ফাইল সংরক্ষণ করে শিক্ষককে দাও।",
      unavailable: "পাঠানো যাচ্ছে না। শেষ হলে ফাইল সংরক্ষণ করে শিক্ষককে দাও।"
    },
    ur: {
      vocab_meaning: "لفظ کا مطلب چنو۔", math_ccc: "حساب کرو اور جواب لکھو۔",
      hint: "اشارہ", example: "مثال",
      rhyming: "کون سا لفظ اس کے ہم قافیہ ہے؟", isolation: "لفظ سنو اور پوچھی گئی آواز چنو۔",
      auto_intro: "مکمل ہونے پر تمہارے جوابات اور خفیہ نام خود بخود استاد کو بھیجے جائیں گے۔ تصدیق کا انتظار کرو۔",
      received: "تمہارا کام موصول ہو گیا ہے۔ اب یہ صفحہ بند کر سکتے ہو۔", retry: "دوبارہ بھیجو",
      wait: "ابھی تصدیق نہیں ہوئی۔ دوبارہ بھیجو یا فائل محفوظ کر کے استاد کو دو۔",
      unavailable: "بھیجنا ممکن نہیں۔ مکمل ہونے پر فائل محفوظ کر کے استاد کو دو۔"
    },
    ne: {
      vocab_meaning: "शब्दको अर्थ छान।", math_ccc: "हिसाब गर अनि उत्तर लेख।",
      hint: "संकेत", example: "उदाहरण",
      rhyming: "कुन शब्द यससँग मिल्छ?", isolation: "शब्द सुन अनि सोधिएको आवाज छान।",
      auto_intro: "सकिएपछि तिम्रो उत्तर र गोप्य नाम स्वतः शिक्षककहाँ पठाइनेछ। पुष्टिको प्रतीक्षा गर।",
      received: "तिम्रो काम प्राप्त भयो। अब यो पृष्ठ बन्द गर्न सक्छौ।", retry: "फेरि पठाऊ",
      wait: "पुष्टि आएको छैन। फेरि पठाऊ वा फाइल सुरक्षित राखेर शिक्षकलाई देऊ।",
      unavailable: "पठाउन सकिएन। सकिएपछि फाइल सुरक्षित राखेर शिक्षकलाई देऊ।"
    },
    ko: {
      vocab_meaning: "낱말의 뜻을 고르세요.", math_ccc: "계산하고 답을 쓰세요.",
      hint: "힌트", example: "예시",
      rhyming: "이 단어와 끝소리가 같은 단어는 무엇인가요?", isolation: "단어를 듣고 묻는 소리를 고르세요.",
      auto_intro: "끝나면 답과 별명이 선생님께 자동으로 전송됩니다. 확인 메시지를 기다려 주세요.",
      received: "활동이 잘 도착했어요. 이제 이 페이지를 닫아도 됩니다.", retry: "다시 보내기",
      wait: "아직 확인이 오지 않았어요. 다시 보내거나 파일을 저장해 선생님께 주세요.",
      unavailable: "보낼 수 없어요. 끝나면 파일을 저장해 선생님께 주세요."
    },
    tl: {
      vocab_meaning: "Piliin ang kahulugan ng salita.", math_ccc: "Kuwentahin at isulat ang sagot.",
      hint: "Pahiwatig", example: "Halimbawa",
      rhyming: "Aling salita ang katugma nito?", isolation: "Pakinggan ang salita at piliin ang hinihinging tunog.",
      auto_intro: "Pagkatapos mo, awtomatikong ipapadala sa guro ang mga sagot at palayaw mo. Maghintay ng kumpirmasyon.",
      received: "Natanggap na ang gawa mo. Maaari mo nang isara ang pahinang ito.", retry: "Ipadala ulit",
      wait: "Wala pang kumpirmasyon. Subukang ipadala ulit o i-save ang file para sa guro.",
      unavailable: "Hindi maipadala. Pagkatapos mo, i-save ang file para sa guro."
    }
  };
  function bilingualBundle(homeLanguages, rawGlossary, activities, classDelivery) {
    var extended = classDelivery === 'all' || ((classDelivery === 'link' || classDelivery === 'file') && Array.isArray(activities) && activities.indexOf('math_computation') >= 0) || (Array.isArray(activities) && activities.some(function (id) {
      return Object.prototype.hasOwnProperty.call(WORD_SOUND_DIRECTIONS.es, id)
        || ['orthography', 'isolation', 'manipulation', 'rhyming', 'sound_sort', 'word_families',
          'math_ccc', 'math_rehearsal', 'missing_number', 'math_comp_practice', 'math_visual_practice', 'math_visual_routine',
          'math_secondary', 'math_sec_rational', 'math_sec_algebra', 'math_sec_geometry', 'vocab_meaning',
          'read_along', 'maze_reading', 'choice_board', 'concept_sort', 'sequence_order', 'tiered_writing',
          'compiled_quiz', 'compiled_cloze', 'branching_adventure', 'anchor_study'].indexOf(id) >= 0
        || /^(?:life|manip|sel|stem)_/.test(String(id || ''));
    }));
    var isMathActivity = Array.isArray(activities) && activities.some(function (id) {
      return /^(?:math_|missing_number$|quantity_discrimination$|symbol_runner$|compiled_math$|manip_)/.test(String(id || ''));
    });
    var codes = normalizeHomeLanguages(homeLanguages, rawGlossary, extended);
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
      if (isMathActivity && Object.prototype.hasOwnProperty.call(MATH_SPOKEN_OPERATORS, code)) {
        var ops = getMathSpokenOperators(code);
        packs[code].spokenOps = ops;
        Object.assign(packs[code].strings, {
          op_plus: ops.plus,
          op_minus: ops.minus,
          op_negative: ops.negative,
          op_times: ops.times,
          op_divided: ops.divided_by,
          op_divided_by: ops.divided_by,
          op_equals: ops.equals,
          op_squared: ops.squared,
          op_cubed: ops.cubed,
          op_over: ops.over,
          op_less_than: ops.less_than,
          op_greater_than: ops.greater_than,
          op_less_or_equal: ops.less_or_equal,
          op_greater_or_equal: ops.greater_or_equal,
          op_not_equal: ops.not_equal,
          op_percent: ops.percent,
          op_square_root: ops.square_root,
          op_to_the_power_of: ops.to_the_power_of
        });
      }
      var help = CLASS_GUIDANCE[code];
      if ((classDelivery === 'link' || classDelivery === 'file') && help) {
        packs[code].classNotes = { file: src.strings.done_last_step };
        if (classDelivery === 'link') Object.assign(packs[code].classNotes, {
          auto_intro: help.auto_intro, auto_closed: help.unavailable, auto_unavailable: help.unavailable,
          wait: help.wait, received: help.received, retry: help.retry
        });
        if (Array.isArray(activities)) activities.forEach(function (id) {
          var hKey = /^(?:math_rehearsal|math_computation|math_comp_practice|missing_number|math_visual_practice|math_visual_routine|math_secondary|math_sec_rational|math_sec_algebra|math_sec_geometry|manip_[a-z0-9_]+)$/.test(id) ? 'math_ccc' : id;
          if (!/^(vocab_meaning|math_ccc|rhyming|isolation)$/.test(hKey) || !help[hKey]) return;
          if (id === 'vocab_meaning') Object.assign(packs[code].classNotes, { hint: help.hint, example: help.example });
          if (!packs[code].directions) packs[code].directions = {};
          packs[code].directions[id] = help[hKey];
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
    var doc = opts.doc;
    var el = typeof opts.el === 'function' ? opts.el : function (tag, attrs, kids) {
      var n = doc.createElement(tag);
      if (attrs) Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (k === 'text') n.textContent = v == null ? '' : String(v);
        else if (k === 'hidden') n.hidden = !!v;
        else if (k === 'on' && v) Object.keys(v).forEach(function (ev) { n.addEventListener(ev, v[ev]); });
        else if (v != null && v !== false) n.setAttribute(k, v === true ? '' : String(v));
      });
      if (kids) kids.forEach(function (c) {
        if (c != null && c !== false) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
      });
      return n;
    };
    var data = (opts.lesson && opts.lesson.bilingual) || opts.data || {};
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
      uk: "Уважно слухай або читай і відповідай на кожне запитання якнайкраще.",
      ru: "Внимательно слушай или читай и отвечай на каждый вопрос как можно лучше.",
      hi: "ध्यान से सुनो या पढ़ो और हर सवाल का सबसे अच्छा जवाब दो।",
      bn: "মন দিয়ে শোনো বা পড়ো এবং প্রতিটি প্রশ্নের যথাসাধ্য উত্তর দাও।",
      ur: "غور سے سنو یا پڑھو اور ہر سوال کا بہترین جواب دو۔",
      ne: "ध्यान दिएर सुन वा पढ अनि हरेक प्रश्नको सकेजति राम्रो उत्तर देऊ।",
      ko: "잘 듣거나 읽고 각 질문에 최선을 다해 답해 보세요.",
      tl: "Makinig o magbasa nang mabuti at sagutin ang bawat tanong sa abot ng makakaya mo.",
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
      'stop audio': 'stop_audio',
      'show word': 'show_word',
      'hide word': 'hide_word',
      'first letter hint': 'first_letter_hint',
      'show vowels': 'show_vowels',
      'show more': 'show_more',
      'show how': 'show_how',
      'put back': 'put_back',
      'hear the letter': 'hear_letter',
      'hear it slowly': 'tools_slower',
      'play my sounds': 'play_my_sounds',
      'play my spellings': 'play_my_sounds',
      'empty the boxes': 'clear',
      'empty the slots': 'clear',
      'check spelling': 'check',
      'keep going': 'keep_going',
      'continue here': 'continue_here',
      'add a name': 'add_name',
      'start without a name': 'start_without_name',
      'other ways to save': 'other_saves',
      'send to teacher': 'send_work',
      'try sending again': 'try_sending_again',
      'stop check': 'stop_check',
      'stop now': 'stop_check',
      'hear directions': 'read_aloud',
      'copy code': 'copy_code',
      'if the scan does not work': 'qr_fallback_heading',
      'hide': 'close',
      'i traced it': 'done',
      'undo stroke': 'undo',
      'start again': 'clear',
      'skip (not traced)': 'skip',
      'skip the lowercase letter': 'skip',
      'trace next stroke': 'next',
      'play again': 'listen_again',
      'try it now': 'go_back_try',
    };
    // 2026-12-09: the first line of the two code-name lists (an <option> can show no subtitle, so its text gains the
    // home-language words after the English; the English is kept in data-en and put back for English).
    var pickerMap = { 'learner-adj': 'pick_adjective', 'learner-animal': 'pick_animal' };

    var baseTextOf = function (rootNode) {
      if (!rootNode) return '';
      var out = '';
      var children = rootNode.childNodes;
      if (!children || !children.length) return String(rootNode.textContent || '');
      for (var ci = 0; ci < children.length; ci++) {
        var ch = children[ci];
        if (!ch) continue;
        if (ch.nodeType === 3) {
          out += String(ch.nodeValue || '');
        } else if (ch.nodeType === 1) {
          if ((ch.classList && ch.classList.contains('bi-ctrl-sub')) || (ch.hasAttribute && ch.hasAttribute('data-bi-ctrl-sub'))) {
            continue;
          }
          out += baseTextOf(ch);
        }
      }
      return out;
    };

    var syncControlSubNode = function (node, label, langCode, dirVal) {
      if (!node || !node.childNodes) return;
      var existing = [];
      for (var ci = 0; ci < node.childNodes.length; ci++) {
        var ch = node.childNodes[ci];
        if (ch && ch.nodeType === 1 && ((ch.classList && ch.classList.contains('bi-ctrl-sub')) || (ch.hasAttribute && ch.hasAttribute('data-bi-ctrl-sub')))) {
          existing.push(ch);
        }
      }
      if (label && langCode) {
        var sub = existing.length ? existing[0] : el('span', { class: 'bi-ctrl-sub', 'data-bi-ctrl-sub': '1' });
        for (var ex = 1; ex < existing.length; ex++) {
          if (existing[ex].parentNode) existing[ex].parentNode.removeChild(existing[ex]);
        }
        if (sub.getAttribute('lang') !== langCode) sub.setAttribute('lang', langCode);
        if (sub.getAttribute('dir') !== dirVal) sub.setAttribute('dir', dirVal);
        if (sub.textContent !== label) sub.textContent = label;
        if (sub.parentNode !== node) node.appendChild(sub);
      } else {
        for (var rm = 0; rm < existing.length; rm++) {
          if (existing[rm].parentNode) existing[rm].parentNode.removeChild(existing[rm]);
        }
      }
    };

    var syncing = false;
    var observeTarget = function () {
      if (!obs || !doc) return;
      var target = doc.body || (doc.getElementById && doc.getElementById('app'));
      if (!target) return;
      try { obs.observe(target, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] }); } catch (_) {}
    };
    var syncChrome = function () {
      if (syncing || !doc || typeof doc.querySelectorAll !== 'function') return;
      syncing = true;
      if (obs) { try { obs.disconnect(); } catch (_) {} }
      try {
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
      var meters = doc.querySelectorAll('[role="progressbar"][aria-label="Progress"],[role="progressbar"][aria-label="Bonus practice progress"]');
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
        // Keep assessment choices, English decoding targets, letter/sound tiles, and font names intact.
        if (opts.controlsOnly && (node.id === 'b-bi' || node.closest('#r-choices'))) continue;
        if (node.hasAttribute('data-tool') && /^font-(?!0$)/.test(String(node.getAttribute('data-tool') || ''))) continue;
        if (!node.hasAttribute('data-bi-key') && !node.hasAttribute('data-read-aloud')) {
          if (node.hasAttribute('data-choice') || node.hasAttribute('data-ws-tile') || node.hasAttribute('data-map-tile')
            || node.hasAttribute('data-seg-tile') || node.hasAttribute('data-ws-box') || node.hasAttribute('data-map-slot')
            || node.hasAttribute('data-seg-box') || (node.hasAttribute('data-key') && node.getAttribute('data-key') !== 'next')
            || (node.closest && node.closest('#r-choices,.choices,[data-choices],[data-word-wins],[data-decode-target]'))) continue;
        }
        if (node.hasAttribute('data-tools-open') || node.hasAttribute('data-bar-audio-speed') || (node.classList && node.classList.contains('fw-q'))) {
          var toolLabel = s && (node.hasAttribute('data-tools-open') ? s.reading_tools
            : node.hasAttribute('data-bar-audio-speed') ? s.tools_slower : s.how_to_play);
          if (toolLabel) node.setAttribute('aria-description', toolLabel);
          else node.removeAttribute('aria-description');
          continue;
        }
        var raw = baseTextOf(node).replace(/\s+/g, ' ').trim().toLowerCase();
        var clean = raw.replace(/^[\u25a0\u25b6\u21a9\u232b\s]+/, '').trim();
        var key = node.getAttribute('data-bi-key') || '';
        if (!key && Object.prototype.hasOwnProperty.call(chromeMap, raw)) key = chromeMap[raw];
        if (!key && clean !== raw && Object.prototype.hasOwnProperty.call(chromeMap, clean)) key = chromeMap[clean];
        if (!key && /^practice the \d+ you missed$/.test(clean)) key = 'practice_missed';
        if (node.hasAttribute('data-copy-tsv') && raw === 'copy for a spreadsheet') key = 'copy_tsv';
        else if (node.hasAttribute('data-lt-tab-btn')) key = 'tools_' + node.getAttribute('data-lt-tab-btn');
        else if (node.hasAttribute('data-player-stop-audio')) key = 'stop_audio';
        else if (node.hasAttribute('data-retry-missed')) key = 'practice_missed';
        else if (node.hasAttribute('data-retry-send')) key = 'try_sending_again';
        else if (node.hasAttribute('data-continue-here')) key = 'continue_here';
        else if (node.hasAttribute('data-name-prompt-add')) key = 'add_name';
        else if (node.hasAttribute('data-name-prompt-skip')) key = 'start_without_name';
        else if (node.hasAttribute('data-start-over-keep')) key = raw === 'keep my results' ? 'keep_results' : 'keep_going';
        else if (node.hasAttribute('data-practice-keep') || node.hasAttribute('data-check-again-no')) key = 'keep_results';
        else if (node.hasAttribute('data-practice-start-over') || node.hasAttribute('data-start-over-yes') || node.hasAttribute('data-check-again-yes') || node.hasAttribute('data-check-again')) key = 'start_over';
        else if (node.hasAttribute('data-stop-no')) key = 'keep_going';
        else if (node.hasAttribute('data-stop') || node.hasAttribute('data-stop-yes')) key = 'stop_check';
        else if (node.hasAttribute('data-help-repeat') || node.hasAttribute('data-teach-replay')) key = 'listen_again';
        else if (node.hasAttribute('data-teach-return')) key = 'go_back_try';
        else if (node.hasAttribute('data-check-hear')) key = 'read_aloud';
        else if (node.hasAttribute('data-qr-toggle')) key = 'show_teacher';
        else if (node.hasAttribute('data-qr-copy')) key = 'copy_code';
        else if (node.hasAttribute('data-qr-hide')) key = 'close';
        else if (node.hasAttribute('data-save-json')) key = 'save_work';
        else if (node.hasAttribute('data-save-csv')) key = (raw === 'save my results' || raw === 'save spreadsheet (csv)') ? 'save_results' : 'save_work';
        else if (node.hasAttribute('data-ws-put-back') || node.hasAttribute('data-seg-put-back') || node.hasAttribute('data-map-put-back')) key = 'put_back';
        else if (node.hasAttribute('data-trace-demo')) key = 'show_how';
        else if (node.hasAttribute('data-trace-undo')) key = 'undo';
        else if (node.hasAttribute('data-trace-done')) key = 'done';
        else if (node.hasAttribute('data-trace-skip-lowercase')) key = 'skip';
        else if (node.hasAttribute('data-trace-step')) key = 'next';
        else if (node.hasAttribute('data-ws-hint')) {
          key = clean === 'hide word' ? 'hide_word' : clean === 'show word' ? 'show_word'
            : clean === 'first letter hint' ? 'first_letter_hint' : clean === 'show vowels' ? 'show_vowels'
            : clean === 'show more' ? 'show_more' : clean === 'show how' ? 'show_how' : 'show_hint';
        } else if (node.tagName === 'SUMMARY' && node.parentNode && node.parentNode.hasAttribute) {
          if (node.parentNode.hasAttribute('data-qr-code-fold')) key = 'qr_fallback_heading';
          else if (node.parentNode.hasAttribute('data-more-saves') && !node.parentNode.hasAttribute('data-grown-ups')) key = 'other_saves';
        }
        if (!key && node.closest && node.closest('.lt-panel')) {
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
        var isHeadingSpan = node.classList && (node.classList.contains('lt-l') || node.classList.contains('lt-h'));
        var ariaTarget = isHeadingSpan && node.id && doc.querySelector
          ? (doc.querySelector('[role="group"][aria-labelledby="' + node.id + '"],section[aria-labelledby="' + node.id + '"]') || null)
          : node;
        if (label && p) {
          syncControlSubNode(node, label, p.code, dirAttr);
          node.setAttribute('data-bi-sub', '1');
          node.setAttribute('data-bi-label', label);
          node.setAttribute('data-bi-dir', dirAttr);
          if (node.hasAttribute('aria-description')) node.removeAttribute('aria-description');
          if (ariaTarget && ariaTarget !== node) ariaTarget.setAttribute('aria-description', label);
        } else {
          syncControlSubNode(node, '', '', '');
          if (node.hasAttribute('data-bi-sub')) node.removeAttribute('data-bi-sub');
          if (node.hasAttribute('data-bi-label')) {
            node.removeAttribute('data-bi-label');
            node.removeAttribute('data-bi-dir');
          }
          if (ariaTarget && ariaTarget.hasAttribute('aria-description')) ariaTarget.removeAttribute('aria-description');
          if (isHeadingSpan && node.hasAttribute('aria-description')) node.removeAttribute('aria-description');
        }
      }
      if (!p) {
        var leftoverSubs = doc.querySelectorAll('.bi-ctrl-sub,[data-bi-ctrl-sub="1"]');
        for (var ls = 0; ls < leftoverSubs.length; ls++) {
          if (leftoverSubs[ls].parentNode) leftoverSubs[ls].parentNode.removeChild(leftoverSubs[ls]);
        }
      }
      // Priority #1 companion notes for dynamic hints, confirmations, error recovery, and results (never mutates English textContent).
      var msgHosts = doc.querySelectorAll('[data-bi-msg],#start-over-text,#practice-again-text,#check-stop-text,#check-again-text,#name-prompt-text,[data-feedback],[data-sound-failed],[data-store-off],[data-two-tabs] .status,[data-tools-no-voice],[data-bonus-retry-banner],[data-end-score-hidden] p,[data-help-check-finish] p,.help-ladder-msg,[data-file-status]');
      var wantedNotes = [];
      for (var m = 0; m < msgHosts.length; m++) {
        var host = msgHosts[m];
        if (!host || !host.parentNode) continue;
        var nextSib = host.nextElementSibling;
        if (nextSib && nextSib.hasAttribute && nextSib.hasAttribute('data-class-note')) continue;
        var visibleHost = !host.hidden && !(host.closest && host.closest('[hidden]'));
        var hostTxt = String(host.textContent || '').replace(/\s+/g, ' ').trim();
        var mKey = '';
        if (p && s && visibleHost && hostTxt) {
          mKey = host.getAttribute('data-bi-msg') || '';
          if (!mKey) {
            if (host.id === 'start-over-text') mKey = /results/i.test(hostTxt) ? 'confirm_practice_again' : 'confirm_start_over';
            else if (host.id === 'practice-again-text' || host.id === 'check-again-text') mKey = 'confirm_practice_again';
            else if (host.id === 'check-stop-text') mKey = 'confirm_stop_check';
            else if (host.id === 'name-prompt-text') mKey = 'confirm_no_name';
            else if (host.hasAttribute('data-sound-failed')) mKey = 'sound_failed';
            else if (host.hasAttribute('data-store-off')) mKey = 'storage_off_notice';
            else if (host.hasAttribute('data-tools-no-voice')) mKey = 'no_voice_notice';
            else if (host.hasAttribute('data-bonus-retry-banner')) mKey = 'bonus_practice_notice';
            else if (host.closest && host.closest('[data-two-tabs]')) mKey = 'two_tabs_notice';
            else if (host.closest && (host.closest('[data-end-score-hidden]') || host.closest('[data-help-check-finish]'))) mKey = 'work_saved_notice';
            else if (host.hasAttribute('data-feedback')) {
              if (host.classList && host.classList.contains('ok')) mKey = 'correct';
              else if (/try once more|try again|not quite|almost|fix the boxes|take out|change your/i.test(hostTxt)) mKey = 'try_again';
              else if ((host.classList && host.classList.contains('warn')) || /answer|the word is|spelled|sounds are|missing letter/i.test(hostTxt)) mKey = 'missed';
            } else if (host.classList && host.classList.contains('help-ladder-msg')) {
              if (/listen again/i.test(hostTxt)) mKey = 'listen_again';
              else if (/slower/i.test(hostTxt)) mKey = 'tools_slower';
              else mKey = 'hint_heading';
            } else if (host.hasAttribute('data-file-status')) {
              if (host.classList && host.classList.contains('warn') && /cannot save|browser|place/i.test(hostTxt)) mKey = 'storage_off_notice';
              else if (/could not send|no receipt/i.test(hostTxt)) mKey = 'try_sending_again';
              else if (/saved|sent|copied|saving/i.test(hostTxt)) mKey = 'work_saved_notice';
            }
          }
        }
        var mText = mKey && s && typeof s[mKey] === 'string' ? s[mKey] : '';
        var existing = nextSib && nextSib.hasAttribute && nextSib.getAttribute('data-bi-companion') === '1' ? nextSib : null;
        if (mText) {
          if (!existing) {
            existing = el('p', { class: 'bi-note', 'data-bi-companion': '1' });
            host.parentNode.insertBefore(existing, host.nextSibling);
          }
          existing.setAttribute('lang', p.code);
          existing.setAttribute('dir', dirAttr);
          existing.setAttribute('data-bi-msg-key', mKey);
          if (existing.textContent !== mText) existing.textContent = mText;
          wantedNotes.push(existing);
        } else if (existing && existing.parentNode) {
          existing.parentNode.removeChild(existing);
        }
      }
      var allCompanions = doc.querySelectorAll('[data-bi-companion="1"]');
      for (var cIdx = 0; cIdx < allCompanions.length; cIdx++) {
        if (wantedNotes.indexOf(allCompanions[cIdx]) < 0 && allCompanions[cIdx].parentNode) {
          allCompanions[cIdx].parentNode.removeChild(allCompanions[cIdx]);
        }
      }
      } finally {
        syncing = false;
        observeTarget();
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
      observeTarget();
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
              el('summary', { lang: p.code, dir: dirAttr, text: (s.glossary_heading || 'Word help') + ' (' + allGloss.length + ')' }),
              el('ul', { class: 'bi-gloss-list' }, allGloss.map(function (g) {
                return el('li', { class: 'bi-gloss-row' }, [
                  el('span', { class: 'bi-gloss-en', lang: 'en', dir: 'ltr', text: g.word }),
                  el('span', { class: 'bi-gloss-tr', lang: p.code, dir: dirAttr, text: g.translation }),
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
            assigned ? null : el('p', { class: 'bi-head', lang: p.code, dir: dirAttr, text: s.directions_heading || p.nativeName }),
            el('p', { class: 'bi-text', lang: p.code, dir: dirAttr, text: prompt || introText }),
          ]));
          var itemGloss = isCheckLesson ? [] : matchGlossary(item, activeCode);
          if (itemGloss.length) {
            wrap.appendChild(el('div', { class: 'bi-glossary', lang: p.code, dir: dirAttr, 'data-bilingual-glossary': 'item' }, [
              el('p', { class: 'bi-head', lang: p.code, dir: dirAttr, text: s.glossary_heading || 'Word help' }),
              el('ul', { class: 'bi-gloss-list' }, itemGloss.map(function (g) {
                return el('li', { class: 'bi-gloss-row' }, [
                  el('span', { class: 'bi-gloss-en', lang: 'en', dir: 'ltr', text: g.word }),
                  el('span', { class: 'bi-gloss-tr', lang: p.code, dir: dirAttr, text: g.translation }),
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
      spokenOps: function () { return activeCode && packs[activeCode] && packs[activeCode].spokenOps ? packs[activeCode].spokenOps : null; },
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
      spokenOps: ctxApi.spokenOps,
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

  function listAllLanguages() {
    return ALL_LANGUAGES.map(function (c) { return LANGUAGES[c] || WORD_SOUND_TEXT_PACKS[c]; }).filter(Boolean);
  }

  function getLanguagePack(code) {
    var c = String(code || '').trim().toLowerCase().slice(0, 12);
    if (/[-_]/.test(c)) c = c.split(/[-_]/)[0];
    return LANGUAGES[c] || WORD_SOUND_TEXT_PACKS[c] || null;
  }

  function renderBilingualPreview(doc, hostEl, selectedCodes, opts) {
    if (!doc || !hostEl) return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var isCheck = o.mode === 'probe' || o.mode === 'check' || o.isCheck === true;
    var codes = normalizeHomeLanguages(selectedCodes || [], null, !!(o.wordSounds || o.allLanguages));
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
      var copyLabel = isCheck || codes.some(function (c) { var pk = LANGUAGES[c] || WORD_SOUND_TEXT_PACKS[c]; return !(pk && pk.strings && pk.strings.family_note); }) ? 'Copy directions' : 'Copy family note';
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
          var prevFocus = doc && doc.activeElement;
          var ta = null;
          var ok = false;
          try {
            if (!doc || typeof doc.createElement !== 'function' || !doc.body) return;
            ta = doc.createElement('textarea');
            ta.value = payload;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '-9999px';
            ta.style.left = '-9999px';
            ta.style.opacity = '0';
            doc.body.appendChild(ta);
            ta.focus();
            ta.select();
            ok = typeof doc.execCommand === 'function' && doc.execCommand('copy');
          } catch (_) {
          } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
          }
          if (ok) done();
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
      strong.setAttribute('lang', pack.code);
      strong.setAttribute('dir', pack.dir || 'ltr');
      strong.textContent = pack.strings.directions_heading || (pack.name + ' (' + pack.nativeName + ')');
      titleRow.appendChild(strong);
      if (pack.dir === 'rtl') {
        var badge = doc.createElement('span');
        badge.className = 'bi-preview-rtl';
        badge.setAttribute('lang', 'en');
        badge.setAttribute('dir', 'ltr');
        badge.textContent = 'RTL';
        titleRow.appendChild(badge);
      }
      item.appendChild(titleRow);
      var body = doc.createElement('p');
      body.className = 'bi-preview-copy';
      body.setAttribute('lang', pack.code);
      body.setAttribute('dir', pack.dir || 'ltr');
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
    var ext = !!(o.wordSounds || o.allLanguages);
    var available = ext ? WORD_SOUND_CODES : SUPPORTED_LANGUAGES;
    var initial = normalizeHomeLanguages(o.selected || [], null, ext);
    var fieldset = doc.createElement('fieldset');
    fieldset.className = o.className || 'bi-picker';
    var legend = doc.createElement('legend');
    legend.textContent = cleanText(o.legend || 'Optional home-language bridge (curated offline directions)', 140);
    fieldset.appendChild(legend);
    var inputs = {};
    var getSelected = function () {
      return available.filter(function (c) { return inputs[c] && inputs[c].checked; });
    };
    var previewOpts = { mode: o.mode, isCheck: o.isCheck, wordSounds: o.wordSounds, allLanguages: o.allLanguages };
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
      lbl.appendChild(doc.createTextNode(' ' + pack.name + ' ('));
      var natSpan = doc.createElement('span');
      natSpan.setAttribute('lang', pack.code);
      natSpan.setAttribute('dir', pack.dir || 'ltr');
      natSpan.textContent = pack.nativeName;
      lbl.appendChild(natSpan);
      lbl.appendChild(doc.createTextNode(')'));
      fieldset.appendChild(lbl);
    });
    renderBilingualPreview(doc, fieldset, initial, previewOpts);
    var sync = function (codes, syncOpts) {
      if (syncOpts && typeof syncOpts === 'object') {
        if (syncOpts.mode !== undefined) previewOpts.mode = syncOpts.mode;
        if (syncOpts.isCheck !== undefined) previewOpts.isCheck = syncOpts.isCheck;
      }
      var chosen = normalizeHomeLanguages(codes || [], null, ext);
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
    uk: "Уважно слухай або читай і відповідай на кожне запитання якнайкраще.",
    ru: "Внимательно слушай или читай и отвечай на каждый вопрос как можно лучше.",
    hi: "ध्यान से सुनो या पढ़ो और हर सवाल का सबसे अच्छा जवाब दो।",
    bn: "মন দিয়ে শোনো বা পড়ো এবং প্রতিটি প্রশ্নের যথাসাধ্য উত্তর দাও।",
    ur: "غور سے سنو یا پڑھو اور ہر سوال کا بہترین جواب دو۔",
    ne: "ध्यान दिएर सुन वा पढ अनि हरेक प्रश्नको सकेजति राम्रो उत्तर देऊ।",
    ko: "잘 듣거나 읽고 각 질문에 최선을 다해 답해 보세요.",
    tl: "Makinig o magbasa nang mabuti at sagutin ang bawat tanong sa abot ng makakaya mo.",
  };
  ALL_LANGUAGES.forEach(function (lc) {
    var pk = LANGUAGES[lc] || WORD_SOUND_TEXT_PACKS[lc];
    if (pk && pk.strings && !pk.strings.intro_check && CHECK_INTROS[lc]) {
      pk.strings.intro_check = CHECK_INTROS[lc];
    }
  });

  // 14-language curated K-12 math vocabulary & cognate glossary (zero AI, zero network).
  // Keyed by studio/topic: mt, pv, am, wp, fr, tm, bs, nl, routines, studio, secondary.
  var MATH_VOCAB_TERMS = {
    sum: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'suma', pt: 'soma', fr: 'somme', ar: 'المجموع', vi: 'tổng', zh: '和',
        so: 'wadarta', ht: 'sòm', sw: 'jumla', fa: 'مجموع', ln: 'lisangá (soma)',
        rw: 'igiteranyo', rn: 'igiteranyo', ps: 'مجموعه'
      }
    },
    difference: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'diferencia', pt: 'diferença', fr: 'différence', ar: 'الفرق', vi: 'hiệu', zh: '差',
        so: 'farqiga', ht: 'diferans', sw: 'tofauti', fa: 'تفاضل', ln: 'bokeseni',
        rw: 'ikinyuranyo', rn: 'itandukaniro', ps: 'تفاوت'
      }
    },
    product: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'producto', pt: 'produto', fr: 'produit', ar: 'ناتج الضرب', vi: 'tích', zh: '积',
        so: 'natiijada iskudhufashada', ht: 'pwodwi', sw: 'zao', fa: 'حاصل‌ضرب', ln: 'mbano ya bokolisi',
        rw: 'igikubwa', rn: 'igikubwa', ps: 'د ضرب حاصل'
      }
    },
    quotient: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'cociente', pt: 'quociente', fr: 'quotient', ar: 'ناتج القسمة', vi: 'thương', zh: '商',
        so: 'natiijada qaybinta', ht: 'kosyan', sw: 'mgawo (hisa)', fa: 'خارج‌قسمت', ln: 'mbano ya bokaboli',
        rw: 'igisubizo cy’igabanya', rn: 'igisubizo c’igabura', ps: 'د وېش حاصل'
      }
    },
    factor: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'factor', pt: 'fator', fr: 'facteur', ar: 'عامل', vi: 'thừa số', zh: '因数',
        so: 'qaybiye (factor)', ht: 'faktè', sw: 'kigawe', fa: 'عامل ضربی', ln: 'eteni ya bokolisi',
        rw: 'umubare ukuba', rn: 'igiharuro gikuba', ps: 'ضربي عامل'
      }
    },
    'fact family': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'familia de operaciones', pt: 'família de fatos', fr: 'famille d’opérations', ar: 'عائلة الحقائق', vi: 'họ phép tính', zh: '相关算式组',
        so: 'qoyska xisaabta', ht: 'fanmi operasyon', sw: 'familia ya hesabu', fa: 'خانواده رابطه‌های عددی', ln: 'libota ya bakalkile',
        rw: 'umuryango w’imibare', rn: 'umuryango w’ibiharuro', ps: 'د اړوندو حسابونو کورنۍ'
      }
    },
    'inverse operation': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'operación inversa', pt: 'operação inversa', fr: 'opération inverse', ar: 'العملية العكسية', vi: 'phép toán ngược', zh: '逆运算',
        so: 'hawlgal caksi ah', ht: 'operasyon envès', sw: 'tendo kinyume', fa: 'عمل معکوس', ln: 'mosala ya kozongisa',
        rw: 'igikorwa gihabanye', rn: 'igikorwa gihushanye', ps: 'معکوسه عملیه'
      }
    },
    'equal groups': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'grupos iguales', pt: 'grupos iguais', fr: 'groupes égaux', ar: 'مجموعات متساوية', vi: 'nhóm bằng nhau', zh: '相等的组',
        so: 'kooxo siman', ht: 'gwoup egal', sw: 'makundi sawa', fa: 'گروه‌های مساوی', ln: 'bituluku bikokani',
        rw: 'amatsinda angana', rn: 'imirwi ingana', ps: 'مساوي ډلې'
      }
    },
    'place value': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'valor posicional', pt: 'valor posicional', fr: 'valeur de position', ar: 'القيمة المكانية', vi: 'giá trị theo hàng', zh: '位值',
        so: 'qiimaha booska', ht: 'valè plas', sw: 'thamani ya nafasi', fa: 'ارزش مکانی', ln: 'motuya ya esika',
        rw: 'agaciro k’umwanya', rn: 'agaciro k’ikibanza', ps: 'مکاني ارزښت'
      }
    },
    ones: {
      cognates: [],
      t: {
        es: 'unidades', pt: 'unidades', fr: 'unités', ar: 'الآحاد', vi: 'hàng đơn vị', zh: '个位',
        so: 'keliyaal', ht: 'inite', sw: 'mamoja', fa: 'یکان', ln: 'boko (unités)',
        rw: 'ibinyabumwe', rn: 'ibinyabumwe', ps: 'یوې (یکان)'
      }
    },
    tens: {
      cognates: [],
      t: {
        es: 'decenas', pt: 'dezenas', fr: 'dizaines', ar: 'العشرات', vi: 'hàng chục', zh: '十位',
        so: 'tobnaad', ht: 'dizèn', sw: 'makumi', fa: 'دهگان', ln: 'zomi (dizaines)',
        rw: 'ibinyacumi', rn: 'ibinyacumi', ps: 'لسګون (دهګان)'
      }
    },
    hundreds: {
      cognates: [],
      t: {
        es: 'centenas', pt: 'centenas', fr: 'centaines', ar: 'المئات', vi: 'hàng trăm', zh: '百位',
        so: 'boqollaal', ht: 'santèn', sw: 'mamia', fa: 'صدگان', ln: 'nkámá (centaines)',
        rw: 'ibinyamajana', rn: 'ibinyamajana', ps: 'سلګون (صدګان)'
      }
    },
    thousands: {
      cognates: [],
      t: {
        es: 'millares', pt: 'milhares', fr: 'milliers', ar: 'الآلاف', vi: 'hàng nghìn', zh: '千位',
        so: 'kumanyaal', ht: 'milye', sw: 'maelfu', fa: 'هزارگان', ln: 'nkóto (milliers)',
        rw: 'ibinyabihumbi', rn: 'ibinyabihumbi', ps: 'زرګون (هزارګان)'
      }
    },
    regroup: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'reagrupar', pt: 'reagrupar', fr: 'regrouper', ar: 'إعادة التجميع', vi: 'nhớ / mượn (nhóm lại)', zh: '进位 / 退位（重组）',
        so: 'dib-u-kooxayn', ht: 'regwoupe', sw: 'kupanga upya', fa: 'دسته‌بندی دوباره (انتقال)', ln: 'kosangisa lisusu',
        rw: 'gushyira mu matsinda bundi bushya', rn: 'gusubiramwo imirwi', ps: 'بیا ډله کول (حاصل وړل)'
      }
    },
    decimal: {
      cognates: ['es', 'pt', 'fr', 'ht', 'sw'],
      t: {
        es: 'decimal', pt: 'decimal', fr: 'nombre décimal', ar: 'عدد عشري', vi: 'số thập phân', zh: '小数',
        so: 'jajab tobanle', ht: 'desimal', sw: 'desimali', fa: 'اعشاری', ln: 'motuya ya zomi',
        rw: 'umubare w’igice cya cumi', rn: 'igiharuro c’igice c’icumi', ps: 'اعشاریه'
      }
    },
    'area model': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'modelo de área', pt: 'modelo de área', fr: 'modèle d’aire', ar: 'نموذج المساحة', vi: 'mô hình diện tích', zh: '面积模型',
        so: 'qaabka bedka', ht: 'modèl sifas', sw: 'kielelezo cha eneo', fa: 'مدل مساحت', ln: 'elilingi ya bonene',
        rw: 'ishusho y’ubuso', rn: 'igishushanyo c’ubwaguke', ps: 'د مساحت ماډل'
      }
    },
    'partial product': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'producto parcial', pt: 'produto parcial', fr: 'produit partiel', ar: 'ناتج ضرب جزئي', vi: 'tích riêng', zh: '部分积',
        so: 'natiijo qaybeed', ht: 'pwodwi pasyèl', sw: 'zao la sehemu', fa: 'حاصل‌ضرب جزئی', ln: 'mbano ya eteni',
        rw: 'igikubwa cy’igice', rn: 'igikubwa c’igice', ps: 'جزئي حاصل‌ضرب'
      }
    },
    'partial quotient': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'cociente parcial', pt: 'quociente parcial', fr: 'quotient partiel', ar: 'ناتج قسمة جزئي', vi: 'thương riêng', zh: '部分商',
        so: 'qaybin qaybeed', ht: 'kosyan pasyèl', sw: 'mgawo wa sehemu', fa: 'خارج‌قسمت جزئی', ln: 'bokaboli ya eteni',
        rw: 'igice cy’igisubizo cy’igabanya', rn: 'igice c’igabura', ps: 'جزئي خارج‌قسمت'
      }
    },
    remainder: {
      cognates: [],
      t: {
        es: 'residuo (resto)', pt: 'resto', fr: 'reste', ar: 'الباقي', vi: 'số dư', zh: '余数',
        so: 'hadhaa', ht: 'rès', sw: 'baki', fa: 'باقی‌مانده', ln: 'oyo etikali',
        rw: 'igisigara', rn: 'igisigara', ps: 'پاتې شونی'
      }
    },
    'distributive property': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'propiedad distributiva', pt: 'propriedade distributiva', fr: 'propriété distributive', ar: 'خاصية التوزيع', vi: 'tính chất phân phối', zh: '分配律',
        so: 'sifo qaybinta', ht: 'pwopriyete distribisyon', sw: 'kanuni ya usambazaji', fa: 'خاصیت توزیع‌پذیری', ln: 'mobeko ya kokabola',
        rw: 'ihame ryo kugabanya', rn: 'itegeko ryo kugabura', ps: 'د وېش خاصیت'
      }
    },
    total: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'total', pt: 'total', fr: 'total', ar: 'الإجمالي', vi: 'tổng cộng', zh: '总数',
        so: 'wadarta guud', ht: 'total', sw: 'jumla kuu', fa: 'مجموع کل', ln: 'nyonso esangani',
        rw: 'byose hamwe', rn: 'vyose hamwe', ps: 'ټولټال'
      }
    },
    part: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'parte', pt: 'parte', fr: 'partie', ar: 'جزء', vi: 'phần', zh: '部分',
        so: 'qayb', ht: 'pati', sw: 'sehemu', fa: 'جزء (بخش)', ln: 'eteni',
        rw: 'igice', rn: 'igihimba', ps: 'برخه'
      }
    },
    compare: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'comparar', pt: 'comparar', fr: 'comparer', ar: 'مقارنة', vi: 'so sánh', zh: '比较',
        so: 'isbarbardhig', ht: 'konpare', sw: 'linganisha', fa: 'مقایسه کردن', ln: 'kokokanisa',
        rw: 'kugereranya', rn: 'kugereranya', ps: 'پرتله کول'
      }
    },
    unknown: {
      cognates: [],
      t: {
        es: 'incógnita (valor desconocido)', pt: 'valor desconhecido', fr: 'inconnue', ar: 'القيمة المجهولة', vi: 'số chưa biết', zh: '未知数',
        so: 'qiimaha aan la aqoon', ht: 'valè enkoni', sw: 'thamani isiyojulikana', fa: 'مجهول', ln: 'oyo eyebani te',
        rw: 'ikitazwi', rn: 'ikitazwi', ps: 'نامعلومه اندازه'
      }
    },
    estimate: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'estimar', pt: 'estimar', fr: 'estimer', ar: 'تقدير', vi: 'ước lượng', zh: '估算',
        so: 'qiyaas', ht: 'estime', sw: 'kadiria', fa: 'تخمین زدن', ln: 'kokanisa motuya',
        rw: 'kugena hafi', rn: 'kugereranya hafi', ps: 'اټکل کول'
      }
    },
    fraction: {
      cognates: ['es', 'pt', 'fr', 'ht', 'sw'],
      t: {
        es: 'fracción', pt: 'fração', fr: 'fraction', ar: 'كسر', vi: 'phân số', zh: '分数',
        so: 'jajab', ht: 'fraksyon', sw: 'sehemu (fraksheni)', fa: 'کسر', ln: 'eteni ya mobimba',
        rw: 'imigabane', rn: 'ibice', ps: 'کسر'
      }
    },
    numerator: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'numerador', pt: 'numerador', fr: 'numérateur', ar: 'البسط', vi: 'tử số', zh: '分子',
        so: 'tiriyaha (sare)', ht: 'nimeratè', sw: 'kiasi (namba ya juu)', fa: 'صورت کسر', ln: 'motuya ya likoló',
        rw: 'umubare wo hejuru', rn: 'igiharuro co hejuru', ps: 'د کسر صورت'
      }
    },
    denominator: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'denominador', pt: 'denominador', fr: 'dénominateur', ar: 'المقام', vi: 'mẫu số', zh: '分母',
        so: 'qaybiyaha (hoose)', ht: 'denominatè', sw: 'asili (namba ya chini)', fa: 'مخرج کسر', ln: 'motuya ya nsé',
        rw: 'umubare wo hasi', rn: 'igiharuro co hasi', ps: 'د کسر مخرج'
      }
    },
    equivalent: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'equivalente', pt: 'equivalente', fr: 'équivalent', ar: 'مكافئ', vi: 'tương đương', zh: '等值',
        so: 'u dhigma', ht: 'ekivalan', sw: 'sawa (linganifu)', fa: 'معادل (برابر)', ln: 'ekokani',
        rw: 'bingana', rn: 'bingana', ps: 'مساوي (معادل)'
      }
    },
    'mixed number': {
      cognates: ['es', 'pt', 'ht'],
      t: {
        es: 'número mixto', pt: 'número misto', fr: 'nombre fractionnaire', ar: 'عدد كسري', vi: 'hỗn số', zh: '带分数',
        so: 'tiro isku-dhafan', ht: 'nonb miks', sw: 'namba mchanganyiko', fa: 'عدد مخلوط', ln: 'motuya mobimba na eteni',
        rw: 'umubare uvangavanze', rn: 'igiharuro kivangavanze', ps: 'مخلوط عدد'
      }
    },
    'improper fraction': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'fracción impropia', pt: 'fração imprópria', fr: 'fraction impropre', ar: 'كسر غير فعلي', vi: 'phân số lớn hơn 1', zh: '假分数',
        so: 'jajab ka weyn hal', ht: 'fraksyon enpwòp', sw: 'sehemu kubwa kuliko moja', fa: 'کسر بزرگ‌تر از واحد', ln: 'eteni eleki mobimba',
        rw: 'imigabane irenze rimwe', rn: 'ibice birenga rimwe', ps: 'غیر واجب کسر'
      }
    },
    'common denominator': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'denominador común', pt: 'denominador comum', fr: 'dénominateur commun', ar: 'مقام مشترك', vi: 'mẫu số chung', zh: '公分母',
        so: 'qaybiye wadaag ah', ht: 'denominatè komen', sw: 'asili ya pamoja', fa: 'مخرج مشترک', ln: 'motuya ya nsé moko',
        rw: 'umubare wo hasi usangiwe', rn: 'igiharuro co hasi gisangiwe', ps: 'ګډ مخرج'
      }
    },
    benchmark: {
      cognates: [],
      t: {
        es: 'punto de referencia', pt: 'valor de referência', fr: 'repère', ar: 'نقطة مرجعية', vi: 'mốc so sánh', zh: '基准数',
        so: 'bartilmaameed', ht: 'pwen referans', sw: 'kipimo cha rejea', fa: 'نقطه مرجع', ln: 'elembo ya kokokanisa',
        rw: 'urugero fatizo', rn: 'akarorero ngenderwako', ps: 'د پرتلې معیار'
      }
    },
    'elapsed time': {
      cognates: [],
      t: {
        es: 'tiempo transcurrido', pt: 'tempo decorrido', fr: 'temps écoulé', ar: 'الزمن المنقضي', vi: 'thời gian đã trôi qua', zh: '经过的时间',
        so: 'waqtiga dhaafay', ht: 'tan ki pase', sw: 'muda uliopita', fa: 'زمان سپری‌شده', ln: 'ntango eleki',
        rw: 'igihe cyashize', rn: 'umwanya uheze', ps: 'تېر شوی وخت'
      }
    },
    hour: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'hora', pt: 'hora', fr: 'heure', ar: 'ساعة', vi: 'giờ', zh: '小时',
        so: 'saacad', ht: 'èdtan', sw: 'saa', fa: 'ساعت', ln: 'ngonga',
        rw: 'isaha', rn: 'isaha', ps: 'ساعت'
      }
    },
    minute: {
      cognates: ['es', 'pt', 'fr', 'ht', 'ln'],
      t: {
        es: 'minuto', pt: 'minuto', fr: 'minute', ar: 'دقيقة', vi: 'phút', zh: '分钟',
        so: 'daqiiqo', ht: 'minit', sw: 'dakika', fa: 'دقیقه', ln: 'miniti',
        rw: 'umunota', rn: 'umunota', ps: 'دقیقه'
      }
    },
    'start time': {
      cognates: [],
      t: {
        es: 'hora de inicio', pt: 'hora de início', fr: 'heure de début', ar: 'وقت البداية', vi: 'giờ bắt đầu', zh: '开始时间',
        so: 'waqtiga bilowga', ht: 'lè kòmansman', sw: 'muda wa kuanza', fa: 'زمان شروع', ln: 'ngonga ya kobanda',
        rw: 'igihe cyo gutangira', rn: 'isaha yo gutangura', ps: 'د پیل وخت'
      }
    },
    'end time': {
      cognates: [],
      t: {
        es: 'hora de fin', pt: 'hora de término', fr: 'heure de fin', ar: 'وقت النهاية', vi: 'giờ kết thúc', zh: '结束时间',
        so: 'waqtiga dhammaadka', ht: 'lè fini', sw: 'muda wa kumaliza', fa: 'زمان پایان', ln: 'ngonga ya kosuka',
        rw: 'igihe cyo kurangiza', rn: 'isaha yo kurangiza', ps: 'د پای وخت'
      }
    },
    'quarter hour': {
      cognates: ['es', 'pt', 'fr'],
      t: {
        es: 'cuarto de hora (15 min)', pt: 'quarto de hora (15 min)', fr: 'quart d’heure (15 min)', ar: 'ربع ساعة (15 دقيقة)', vi: 'một phần tư giờ (15 phút)', zh: '一刻钟（15分钟）',
        so: 'rubuc saac (15 daqiiqo)', ht: 'ka dèdtan (15 minit)', sw: 'robo saa (dakika 15)', fa: 'ربع ساعت (۱۵ دقیقه)', ln: 'ndambo ya mine ya ngonga (15 min)',
        rw: 'igice cya kane cy’isaha (min 15)', rn: 'ica kane c’isaha (iminota 15)', ps: 'د ساعت څلورمه برخه (۱۵ دقیقې)'
      }
    },
    'half hour': {
      cognates: [],
      t: {
        es: 'media hora (30 min)', pt: 'meia hora (30 min)', fr: 'demi-heure (30 min)', ar: 'نصف ساعة (30 دقيقة)', vi: 'nửa giờ (30 phút)', zh: '半小时（30分钟）',
        so: 'nus saac (30 daqiiqo)', ht: 'demi-èdtan (30 minit)', sw: 'nusu saa (dakika 30)', fa: 'نیم ساعت (۳۰ دقیقه)', ln: 'ndambo ya ngonga (30 min)',
        rw: 'igice cy’isaha (min 30)', rn: 'igice c’isaha (iminota 30)', ps: 'نیم ساعت (۳۰ دقیقې)'
      }
    },
    noon: {
      cognates: [],
      t: {
        es: 'mediodía (12:00 PM)', pt: 'meio-dia (12:00 PM)', fr: 'midi (12h00)', ar: 'الظهر (12:00 ظهرًا)', vi: 'giữa trưa (12:00 trưa)', zh: '正午（中午12点）',
        so: 'duhur (12:00 PM)', ht: 'midi (12:00 PM)', sw: 'adhuhuri (saa 6 mchana)', fa: 'ظهر (۱۲:۰۰ ظهر)', ln: 'midi (12:00 PM)',
        rw: 'saa sita z’amanywa', rn: 'saa sita z’umurango', ps: 'غرمه (۱۲:۰۰)'
      }
    },
    midnight: {
      cognates: [],
      t: {
        es: 'medianoche (12:00 AM)', pt: 'meia-noite (12:00 AM)', fr: 'minuit (0h00)', ar: 'منتصف الليل (12:00 ليلاً)', vi: 'nửa đêm (12:00 đêm)', zh: '午夜（凌晨12点）',
        so: 'saq-dhexe (12:00 AM)', ht: 'minwi (12:00 AM)', sw: 'usiku wa manane', fa: 'نیمه‌شب (۱۲:۰۰ شب)', ln: 'katikati ya butu',
        rw: 'saa sita z’ijoro', rn: 'saa sita z’ijoro', ps: 'نیمه شپه (۱۲:۰۰)'
      }
    },
    equation: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'ecuación', pt: 'equação', fr: 'équation', ar: 'معادلة', vi: 'phương trình', zh: '方程',
        so: 'isla’eg', ht: 'ekvasyon', sw: 'mlinganyo', fa: 'معادله', ln: 'ekokani ya motuya',
        rw: 'ingero ingana (equation)', rn: 'ingero zingana', ps: 'معادله'
      }
    },
    variable: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'variable', pt: 'variável', fr: 'variable', ar: 'متغير', vi: 'biến số', zh: '变量',
        so: 'doorsoome', ht: 'varyab', sw: 'kibadilika (herufi)', fa: 'متغیر', ln: 'eloko ebongwanaka',
        rw: 'igihindagurika', rn: 'igihindagurika', ps: 'متحول'
      }
    },
    balance: {
      cognates: ['es', 'pt', 'fr', 'ht', 'ln'],
      t: {
        es: 'equilibrio (balanza)', pt: 'equilíbrio (balança)', fr: 'équilibre (balance)', ar: 'توازن (ميزان)', vi: 'cân bằng', zh: '平衡（天平）',
        so: 'miisaan', ht: 'balans (ekilib)', sw: 'usawa (mizani)', fa: 'تعادل (ترازو)', ln: 'kokokana (balanse)',
        rw: 'uburinganire (umunzani)', rn: 'uburinganire (umunzani)', ps: 'توازن (تله)'
      }
    },
    solution: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'solución', pt: 'solução', fr: 'solution', ar: 'الحل', vi: 'nghiệm (lời giải)', zh: '解',
        so: 'xal', ht: 'solisyon', sw: 'suluhisho (jibu)', fa: 'جواب معادله', ln: 'eyano',
        rw: 'igisubizo', rn: 'inyishu', ps: 'حل'
      }
    },
    'zero pair': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'par cero', pt: 'par zero', fr: 'paire nulle', ar: 'زوج صفري', vi: 'cặp số đối bằng 0', zh: '零对',
        so: 'lammaane eber ah', ht: 'pè zewo', sw: 'jozi sifuri', fa: 'جفت صفر', ln: 'mibalé oyo esali zero',
        rw: 'umugereko wa zeru', rn: 'umugereko wa zero', ps: 'صفري جوړه'
      }
    },
    coefficient: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'coeficiente', pt: 'coeficiente', fr: 'coefficient', ar: 'معامل', vi: 'hệ số', zh: '系数',
        so: 'weheliye (coefficient)', ht: 'koyefisyan', sw: 'kizidishi cha kibadilika', fa: 'ضریب', ln: 'motuya liboso ya lɛtrɛ',
        rw: 'umubare ukuba igihindagurika', rn: 'igiharuro gikuba igihindagurika', ps: 'ضریب'
      }
    },
    'number line': {
      cognates: [],
      t: {
        es: 'recta numérica', pt: 'reta numérica', fr: 'droite numérique', ar: 'خط الأعداد', vi: 'trục số', zh: '数轴',
        so: 'xariiqda tirada', ht: 'liy chif', sw: 'mstari wa namba', fa: 'محور اعداد', ln: 'molɔngɔ ya mituya',
        rw: 'umurongo w’imibare', rn: 'umurongo w’ibiharuro', ps: 'د عددونو کرښه'
      }
    },
    jump: {
      cognates: [],
      t: {
        es: 'salto', pt: 'salto', fr: 'bond (saut)', ar: 'قفزة', vi: 'bước nhảy', zh: '跳跃',
        so: 'booddo', ht: 'so', sw: 'mruko', fa: 'پرش', ln: 'kopumbwa',
        rw: 'ugusimbuka', rn: 'ugusimba', ps: 'ټوپ'
      }
    },
    integer: {
      cognates: ['es', 'pt', 'fr', 'ht', 'sw'],
      t: {
        es: 'número entero', pt: 'número inteiro', fr: 'nombre entier', ar: 'عدد صحيح', vi: 'số nguyên', zh: '整数',
        so: 'tiro dhan', ht: 'nonb antye', sw: 'namba kamili (intija)', fa: 'عدد صحیح', ln: 'motuya mobimba',
        rw: 'umubare wuzuye', rn: 'igiharuro c’ukuri', ps: 'صحیح عدد'
      }
    },
    'negative number': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'número negativo', pt: 'número negativo', fr: 'nombre négatif', ar: 'عدد سالب', vi: 'số âm', zh: '负数',
        so: 'tiro taban', ht: 'nonb negatif', sw: 'namba hasi', fa: 'عدد منفی', ln: 'motuya na nsé ya zero',
        rw: 'umubare uri munsi ya zeru', rn: 'igiharuro kiri munsi ya zero', ps: 'منفي عدد'
      }
    },
    'rational number': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'número racional', pt: 'número racional', fr: 'nombre rationnel', ar: 'عدد نسبي', vi: 'số hữu tỉ', zh: '有理数',
        so: 'tiro saamiyeed', ht: 'nonb rasyonèl', sw: 'namba ya uwiano', fa: 'عدد گویا', ln: 'motuya ya eteni',
        rw: 'umubare w’imigabane', rn: 'igiharuro c’ibice', ps: 'ناطق عدد'
      }
    },
    ratio: {
      cognates: ['es', 'pt', 'fr', 'ht', 'ln'],
      t: {
        es: 'razón', pt: 'razão', fr: 'rapport (ratio)', ar: 'نسبة', vi: 'tỉ số', zh: '比',
        so: 'saami', ht: 'rapò', sw: 'uwiano', fa: 'نسبت', ln: 'kokokanisa (ratio)',
        rw: 'igipimo cy’igereranya', rn: 'igipimo c’igereranya', ps: 'نسبت'
      }
    },
    'unit rate': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'tasa unitaria', pt: 'taxa unitária', fr: 'taux unitaire', ar: 'معدل الوحدة', vi: 'tỉ lệ đơn vị', zh: '单位比率',
        so: 'qiimaha halkii cutub', ht: 'to inite', sw: 'kiwango cha kimoja', fa: 'نرخ واحد', ln: 'motuya mpo na moko',
        rw: 'igipimo kuri kimwe', rn: 'igipimo kuri kimwe', ps: 'د واحد نرخ'
      }
    },
    proportion: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'proporción', pt: 'proporção', fr: 'proportion', ar: 'تناسب', vi: 'tỉ lệ thức', zh: '比例',
        so: 'saamiga siman', ht: 'pwopòsyon', sw: 'uwiano sawa', fa: 'تناسب', ln: 'kokokana ya biratio',
        rw: 'iringanira ry’ibipimo', rn: 'iringanira ry’ibipimo', ps: 'تناسب'
      }
    },
    percent: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'porcentaje', pt: 'porcentagem', fr: 'pourcentage', ar: 'نسبة مئوية', vi: 'phần trăm', zh: '百分比',
        so: 'boqolkiiba', ht: 'pousantaj', sw: 'asilimia', fa: 'درصد', ln: 'na nkámá (%)',
        rw: 'ijanisha (%)', rn: 'ibice kw’ijana (%)', ps: 'سلنه'
      }
    },
    inequality: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'desigualdad', pt: 'desigualdade', fr: 'inéquation', ar: 'متباينة', vi: 'bất đẳng thức', zh: '不等式',
        so: 'kala-duwanaansho', ht: 'inegalite', sw: 'kutokuwa sawa', fa: 'نامعادله', ln: 'ekokani te',
        rw: 'kutangana', rn: 'kutangana', ps: 'نامساوات'
      }
    },
    slope: {
      cognates: [],
      t: {
        es: 'pendiente', pt: 'inclinação (declive)', fr: 'pente', ar: 'الميل', vi: 'độ dốc (hệ số góc)', zh: '斜率',
        so: 'jiirada', ht: 'pant', sw: 'mteremko', fa: 'شیب خط', ln: 'mokitelo ya molɔngɔ',
        rw: 'ubuhaname', rn: 'ubuhaname', ps: 'میل (سلپ)'
      }
    },
    'coordinate plane': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'plano de coordenadas', pt: 'plano cartesiano', fr: 'plan cartésien', ar: 'المستوى الإحداثي', vi: 'mặt phẳng tọa độ', zh: '坐标平面',
        so: 'dulka isku-duwayaasha', ht: 'plan kowòdone', sw: 'eneo la kuratibu', fa: 'صفحه مختصات', ln: 'esika ya bokoordone',
        rw: 'igishushanyo cy’imbonerahamwe', rn: 'igishushanyo c’imyanya', ps: 'مختصاتي مستوي'
      }
    },
    area: {
      cognates: ['es', 'pt', 'fr'],
      t: {
        es: 'área', pt: 'área', fr: 'aire', ar: 'المساحة', vi: 'diện tích', zh: '面积',
        so: 'bedka', ht: 'sifas (è)', sw: 'eneo', fa: 'مساحت', ln: 'bonene ya likoló',
        rw: 'ubuso', rn: 'ubwaguke', ps: 'مساحت'
      }
    },
    volume: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'volumen', pt: 'volume', fr: 'volume', ar: 'الحجم', vi: 'thể tích', zh: '体积',
        so: 'mugga', ht: 'volim', sw: 'ujazo', fa: 'حجم', ln: 'bonene ya kati',
        rw: 'umwanya w’imbere', rn: 'ubunini bw’indani', ps: 'حجم'
      }
    },
    mean: {
      cognates: [],
      t: {
        es: 'media (promedio)', pt: 'média', fr: 'moyenne', ar: 'المتوسط الحسابي', vi: 'trung bình cộng', zh: '平均数',
        so: 'celcelis', ht: 'mwayèn', sw: 'wastani', fa: 'میانگین', ln: 'katikati ya motuya',
        rw: 'impuzandengo', rn: 'ikigereranyo rusangi', ps: 'اوسط'
      }
    },
    median: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'mediana', pt: 'mediana', fr: 'médiane', ar: 'الوسيط', vi: 'trung vị', zh: '中位数',
        so: 'dhexdhexaad', ht: 'medyan', sw: 'namba ya kati', fa: 'میانه', ln: 'motuya ya katikati',
        rw: 'umubare wo hagati', rn: 'igiharuro co hagati', ps: 'میانه'
      }
    },
    probability: {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'probabilidad', pt: 'probabilidade', fr: 'probabilité', ar: 'الاحتمال', vi: 'xác suất', zh: '概率',
        so: 'suurtagalnimo', ht: 'pwobabilite', sw: 'uwezekano', fa: 'احتمال', ln: 'likoki ya kosalema',
        rw: 'amahirwe y’uko biba', rn: 'amahirwe y’uko biba', ps: 'احتمال'
      }
    },
    'y-intercept': {
      cognates: ['es', 'pt', 'ht'],
      t: {
        es: 'intersección con el eje y (ordenada al origen)', pt: 'intercepto no eixo y', fr: 'ordonnée à l’origine', ar: 'المقطع الصادي (تقاطع محور y)', vi: 'tung độ gốc (giao điểm trục y)', zh: 'y轴截距',
        so: 'barta isgoyska dhidibka y', ht: 'entèseksyon sou aks y', sw: 'kipingili cha mhimili y', fa: 'عرض از مبدأ (تقاطع محور y)', ln: 'esika molɔngɔ ekutani na aksɛ y',
        rw: 'aho umurongo unyura kuri y', rn: 'aho umurongo uca kuri y', ps: 'د y محور تقاطع'
      }
    },
    'Pythagorean theorem': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'teorema de Pitágoras', pt: 'teorema de Pitágoras', fr: 'théorème de Pythagore', ar: 'نظرية فيثاغورس', vi: 'định lý Py-ta-go', zh: '勾股定理（毕达哥拉斯定理）',
        so: 'aragtiyada Baytaagooras', ht: 'teyorèm Pitagò', sw: 'nadharia ya Pythagoras', fa: 'قضیه فیثاغورس', ln: 'mobeko ya Pythagore',
        rw: 'ihame rya Pitagore', rn: 'itegeko rya Pitagore', ps: 'د فیثاغورث قضیه'
      }
    },
    'interquartile range': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'rango intercuartílico (RIC)', pt: 'amplitude interquartil (AIQ)', fr: 'écart interquartile', ar: 'المدى الربيعي', vi: 'khoảng tứ phân vị (IQR)', zh: '四分位距（IQR）',
        so: 'baaxadda rubucyada dhexe (IQR)', ht: 'entèval entèkwatil (IQR)', sw: 'tofauti ya robo za kati (IQR)', fa: 'دامنه میان‌چارکی', ln: 'ntaka kati na bakartile (IQR)',
        rw: 'ikinyuranyo cy’ibice bya kane byo hagati (IQR)', rn: 'itandukaniro ry’ibice vya kane vyo hagati (IQR)', ps: 'د منځنیو څلورمو واټن (IQR)'
      }
    },
    'scientific notation': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'notación científica', pt: 'notação científica', fr: 'notation scientifique', ar: 'الصيغة العلمية', vi: 'ký hiệu khoa học', zh: '科学记数法',
        so: 'qoraalka sayniska', ht: 'notasyon syantifik', sw: 'maandishi ya kisayansi', fa: 'نماد علمی', ln: 'bokomi ya siansi',
        rw: 'imyandikire ya siyansi', rn: 'inyandiko ya siyansi', ps: 'ساینسي لیکدود'
      }
    },
    'absolute value': {
      cognates: ['es', 'pt', 'fr', 'ht'],
      t: {
        es: 'valor absoluto', pt: 'valor absoluto', fr: 'valeur absolue', ar: 'القيمة المطلقة', vi: 'giá trị tuyệt đối', zh: '绝对值',
        so: 'qiimaha buuxa', ht: 'valè absoli', sw: 'thamani halisi (isiyo na alama)', fa: 'قدر مطلق', ln: 'motuya ya solo (kozanga elembo)',
        rw: 'agaciro k’ukuri (ntikagira ikimenyetso)', rn: 'agaciro k’ukuri (ata kimenyetso)', ps: 'مطلق قیمت'
      }
    }
  };

  // Wave 11 (2026-12-26): Complete 8 extended languages (uk, ru, hi, bn, ur, ne, ko, tl) for all 70 K-12 math vocabulary terms.
  var MATH_VOCAB_EXT8 = {
    sum: { uk: 'сума', ru: 'сумма', hi: 'योग', bn: 'যোগফল', ur: 'مجموعہ', ne: 'योगफल', ko: '합', tl: 'kabuuan (suma)' },
    difference: { uk: 'різниця', ru: 'разность', hi: 'अंतर', bn: 'বিয়োগফল', ur: 'فرق', ne: 'अन्तर', ko: '차', tl: 'kaibahan (pagkakaiba)' },
    product: { uk: 'добуток', ru: 'произведение', hi: 'गुणनफल', bn: 'গুণফল', ur: 'حاصلِ ضرب', ne: 'गुणनफल', ko: '곱', tl: 'produkto (bunga ng pagpaparami)' },
    quotient: { uk: 'частка', ru: 'частное', hi: 'भागफल', bn: 'ভাগফল', ur: 'حاصلِ تقسیم', ne: 'भागफल', ko: '몫', tl: 'kosyente (sagot sa paghahati)' },
    factor: { uk: 'множник', ru: 'множитель', hi: 'गुणनखंड', bn: 'উৎপাদক', ur: 'جزوِ ضربی', ne: 'गुणनखण्ड', ko: '인수', tl: 'salik (factor)' },
    'fact family': { uk: 'сім’я прикладів', ru: 'семья примеров', hi: 'संबंधित तथ्यों का परिवार', bn: 'সম্পর্কিত অঙ্কের পরিবার', ur: 'متعلقہ حسابات کا خاندان', ne: 'सम्बन्धित तथ्य समूह', ko: '관련 식 묶음', tl: 'pamilya ng mga pamilang' },
    'inverse operation': { uk: 'обернена дія', ru: 'обратное действие', hi: 'विपरीत संक्रिया', bn: 'বিপরীত প্রক্রিয়া', ur: 'الٹ عمل (معکوس)', ne: 'विपरीत क्रिया', ko: '역연산', tl: 'kabaligtarang operasyon' },
    'equal groups': { uk: 'рівні групи', ru: 'равные группы', hi: 'समान समूह', bn: 'সমান দল', ur: 'برابر گروہ', ne: 'बराबर समूहहरू', ko: '같은 묶음', tl: 'pantay na mga pangkat' },
    'place value': { uk: 'розрядне значення', ru: 'разрядное значение', hi: 'स्थानीय मान', bn: 'স্থানীয় মান', ur: 'مقامی قدر', ne: 'स्थानीय मान', ko: '자릿값', tl: 'halaga ng puwesto (place value)' },
    ones: { uk: 'одиниці', ru: 'единицы', hi: 'इकाई', bn: 'একক', ur: 'اکائی', ne: 'एकाइ', ko: '일의 자리', tl: 'isahan' },
    tens: { uk: 'десятки', ru: 'десятки', hi: 'दहाई', bn: 'দশক', ur: 'دہائی', ne: 'दश', ko: '십의 자리', tl: 'sampuan' },
    hundreds: { uk: 'сотні', ru: 'сотни', hi: 'सैकड़ा', bn: 'শতক', ur: 'سیکڑا', ne: 'सय', ko: '백의 자리', tl: 'daanan' },
    thousands: { uk: 'тисячі', ru: 'тысячи', hi: 'हज़ार', bn: 'হাজার', ur: 'ہزار', ne: 'हजार', ko: '천의 자리', tl: 'libuhan' },
    regroup: { uk: 'перегрупувати', ru: 'перегруппировать', hi: 'पुनर्समूहन (हासिल लेना)', bn: 'পুনর্গঠন (হাতে রাখা)', ur: 'دوبارہ گروہ بندی (حاصل)', ne: 'पुनर्समूह बनाउनु', ko: '받아올림 / 받아내림', tl: 'muling pagpapangkat (regroup)' },
    decimal: { uk: 'десятковий дріб', ru: 'десятичная дробь', hi: 'दशमलव', bn: 'দশমিক', ur: 'اعشاریہ', ne: 'दशमलव', ko: '소수', tl: 'desimal' },
    'area model': { uk: 'модель площі', ru: 'модель площади', hi: 'क्षेत्रफल मॉडल', bn: 'ক্ষেত্রফল মডেল', ur: 'رقبہ ماڈل', ne: 'क्षेत्रफल मोडेल', ko: '넓이 모델', tl: 'modelo ng lawak (area model)' },
    'partial product': { uk: 'неповний добуток', ru: 'неполное произведение', hi: 'आंशिक गुणनफल', bn: 'আংশিক গুণফল', ur: 'جزوی حاصلِ ضرب', ne: 'आंशिक गुणनफल', ko: '부분곱', tl: 'bahagyang produkto' },
    'partial quotient': { uk: 'неповна частка', ru: 'неполное частное', hi: 'आंशिक भागफल', bn: 'আংশিক ভাগফল', ur: 'جزوی حاصلِ تقسیم', ne: 'आंशिक भागफल', ko: '부분몫', tl: 'bahagyang kosyente' },
    remainder: { uk: 'остача', ru: 'остаток', hi: 'शेषफल', bn: 'ভাগশেষ', ur: 'باقی', ne: 'शेष', ko: '나머지', tl: 'natira (remainder)' },
    'distributive property': { uk: 'розподільна властивість', ru: 'распределительное свойство', hi: 'वितरण नियम', bn: 'বণ্টন বিধি', ur: 'تقسیمی خاصیت', ne: 'वितरण नियम', ko: '분배법칙', tl: 'katangiang pamamahagi (distributive property)' },
    total: { uk: 'усього (разом)', ru: 'всего (итого)', hi: 'कुल', bn: 'মোট', ur: 'کل', ne: 'जम्मा', ko: '전체 (합계)', tl: 'kabuuan (total)' },
    part: { uk: 'частина', ru: 'часть', hi: 'भाग (हिस्सा)', bn: 'অংশ', ur: 'حصہ', ne: 'भाग', ko: '부분', tl: 'bahagi' },
    compare: { uk: 'порівняти', ru: 'сравнить', hi: 'तुलना करना', bn: 'তুলনা করা', ur: 'موازنہ کرنا', ne: 'तुलना गर्नु', ko: '비교하다', tl: 'ihambing' },
    unknown: { uk: 'невідоме', ru: 'неизвестное', hi: 'अज्ञात मान', bn: 'অজানা মান', ur: 'نامعلوم قدر', ne: 'अज्ञात मान', ko: '미지수', tl: 'hindi alam na halaga' },
    estimate: { uk: 'оцінити приблизно', ru: 'оценить приближённо', hi: 'अनुमान लगाना', bn: 'অনুমান করা', ur: 'اندازہ لگانا', ne: 'अनुमान गर्नु', ko: '어림하다', tl: 'tantyahin' },
    fraction: { uk: 'дріб', ru: 'дробь', hi: 'भिन्न', bn: 'ভগ্নাংশ', ur: 'کسر', ne: 'भिन्न', ko: '분수', tl: 'hatimbilang (praksyon)' },
    numerator: { uk: 'чисельник', ru: 'числитель', hi: 'अंश', bn: 'লব', ur: 'شمار کنندہ (اوپر والا عدد)', ne: 'अंश', ko: '분자', tl: 'numerador (itaas na bilang)' },
    denominator: { uk: 'знаменник', ru: 'знаменатель', hi: 'हर', bn: 'হর', ur: 'نسب نما (نیچے والا عدد)', ne: 'हर', ko: '분모', tl: 'denominador (ibabang bilang)' },
    equivalent: { uk: 'рівносильний (еквівалентний)', ru: 'равносильный (эквивалентный)', hi: 'समतुल्य (बराबर)', bn: 'সমতুল্য', ur: 'مساوی (ہم قیمت)', ne: 'समतुल्य', ko: '같은 값 (동치)', tl: 'katumbas' },
    'mixed number': { uk: 'мішане число', ru: 'смешанное число', hi: 'मिश्रित भिन्न', bn: 'মিশ্র ভগ্নাংশ', ur: 'مخلوط عدد', ne: 'मिश्रित संख्या', ko: '대분수', tl: 'halong bilang (mixed number)' },
    'improper fraction': { uk: 'неправильний дріб', ru: 'неправильная дробь', hi: 'विषम भिन्न', bn: 'অপ্রকৃত ভগ্নাংশ', ur: 'غیر واجب کسر', ne: 'अनुचित भिन्न', ko: '가분수', tl: 'di-wastong praksyon' },
    'common denominator': { uk: 'спільний знаменник', ru: 'общий знаменатель', hi: 'समान हर', bn: 'সাধারণ হর', ur: 'مشترک نسب نما', ne: 'समान हर', ko: '공통분모', tl: 'parehong denominador' },
    benchmark: { uk: 'орієнтир', ru: 'ориентир (эталон)', hi: 'संदर्भ बिंदु', bn: 'তুলনার মানদণ্ড', ur: 'حوالہ عدد', ne: 'आधार बिन्दु', ko: '기준수', tl: 'batayang bilang (benchmark)' },
    'elapsed time': { uk: 'минулий час', ru: 'прошедшее время', hi: 'बीता हुआ समय', bn: 'অতিবাহিত সময়', ur: 'گزرا ہوا وقت', ne: 'बितेको समय', ko: '경과 시간', tl: 'lumipas na oras' },
    hour: { uk: 'година', ru: 'час', hi: 'घंटा', bn: 'ঘণ্টা', ur: 'گھنٹہ', ne: 'घण्टा', ko: '시간', tl: 'oras' },
    minute: { uk: 'хвилина', ru: 'минута', hi: 'मिनट', bn: 'মিনিট', ur: 'منٹ', ne: 'मिनेट', ko: '분', tl: 'minuto' },
    'start time': { uk: 'час початку', ru: 'время начала', hi: 'शुरुआती समय', bn: 'শুরুর সময়', ur: 'شروع کا وقت', ne: 'सुरु हुने समय', ko: '시작 시각', tl: 'oras ng simula' },
    'end time': { uk: 'час завершення', ru: 'время окончания', hi: 'समाप्ति समय', bn: 'শেষের সময়', ur: 'ختم ہونے کا وقت', ne: 'अन्त्य हुने समय', ko: '끝난 시각', tl: 'oras ng pagtatapos' },
    'quarter hour': { uk: 'чверть години (15 хв)', ru: 'четверть часа (15 мин)', hi: 'चौथाई घंटा (15 मिनट)', bn: 'সোয়া ঘণ্টা (১৫ মিনিট)', ur: 'چوتھائی گھنٹہ (۱۵ منٹ)', ne: 'पौने/चौथाइ घण्टा (१५ मिनेट)', ko: '15분 (1/4시간)', tl: 'sangkapat ng oras (15 min)' },
    'half hour': { uk: 'півгодини (30 хв)', ru: 'полчаса (30 мин)', hi: 'आधा घंटा (30 मिनट)', bn: 'আধা ঘণ্টা (৩০ মিনিট)', ur: 'آدھا گھنٹہ (۳۰ منٹ)', ne: 'आधा घण्टा (३० मिनेट)', ko: '30분 (반 시간)', tl: 'kalahating oras (30 min)' },
    noon: { uk: 'полудень (12:00)', ru: 'полдень (12:00)', hi: 'दोपहर (12:00 PM)', bn: 'দুপুর ১২টা', ur: 'دوپہر (۱۲:۰۰)', ne: 'मध्यान्ह (१२:००)', ko: '정오 (낮 12시)', tl: 'tanghali (12:00 PM)' },
    midnight: { uk: 'північ (00:00)', ru: 'полночь (00:00)', hi: 'आधी रात (12:00 AM)', bn: 'মধ্যরাত ১২টা', ur: 'آدھی رات (۱۲:۰۰)', ne: 'मध्यरात (१२:००)', ko: '자정 (밤 12시)', tl: 'hatinggabi (12:00 AM)' },
    equation: { uk: 'рівняння', ru: 'уравнение', hi: 'समीकरण', bn: 'সমীকরণ', ur: 'مساوات', ne: 'समीकरण', ko: '방정식', tl: 'ekuwasyon' },
    variable: { uk: 'змінна', ru: 'переменная', hi: 'चर', bn: 'চলক', ur: 'متغیر', ne: 'चर (परिवर्त्य)', ko: '변수', tl: 'baryabol' },
    balance: { uk: 'рівновага (терези)', ru: 'равновесие (весы)', hi: 'संतुलन (तराजू)', bn: 'ভারসাম্য (দাঁড়িপাল্লা)', ur: 'توازن (ترازو)', ne: 'सन्तुलन (तराजु)', ko: '균형 (저울)', tl: 'balanse (timbangan)' },
    solution: { uk: 'розв’язок', ru: 'решение (корень)', hi: 'हल', bn: 'সমাধান', ur: 'حل', ne: 'हल (उत्तर)', ko: '해 (풀이)', tl: 'solusyon (sagot)' },
    'zero pair': { uk: 'нульова пара', ru: 'нулевая пара', hi: 'शून्य युग्म', bn: 'শূন্য জোড়া', ur: 'صفری جوڑا', ne: 'शून्य जोडी', ko: '영쌍 (합이 0인 쌍)', tl: 'pares na sero' },
    coefficient: { uk: 'коефіцієнт', ru: 'коэффициент', hi: 'गुणांक', bn: 'সহগ', ur: 'عددی سر', ne: 'गुणांक', ko: '계수', tl: 'koepisyente' },
    'number line': { uk: 'числова пряма', ru: 'числовая прямая', hi: 'संख्या रेखा', bn: 'সংখ্যারেখা', ur: 'عددی خط', ne: 'संख्या रेखा', ko: '수직선', tl: 'linya ng bilang (number line)' },
    jump: { uk: 'стрибок', ru: 'прыжок', hi: 'छलांग', bn: 'লাফ (ধাপ)', ur: 'چھلانگ', ne: 'फड्को', ko: '뛰어세기 (점프)', tl: 'talon (hakbang)' },
    integer: { uk: 'ціле число', ru: 'целое число', hi: 'पूर्णांक', bn: 'পূর্ণসংখ্যা', ur: 'صحیح عدد', ne: 'पूर्णाङ्क', ko: '정수', tl: 'buong bilang (integer)' },
    'negative number': { uk: 'від’ємне число', ru: 'отрицательное число', hi: 'ऋणात्मक संख्या', bn: 'ঋণাত্মক সংখ্যা', ur: 'منفی عدد', ne: 'ऋणात्मक संख्या', ko: '음수', tl: 'negatibong bilang' },
    'rational number': { uk: 'раціональне число', ru: 'рациональное число', hi: 'परिमेय संख्या', bn: 'মূলদ সংখ্যা', ur: 'ناطق عدد', ne: 'परिमेय संख्या', ko: '유리수', tl: 'rasyonal na bilang' },
    ratio: { uk: 'відношення', ru: 'отношение', hi: 'अनुपात', bn: 'অনুপাত', ur: 'نسبت', ne: 'अनुपात', ko: '비', tl: 'rasyo (ratio)' },
    'unit rate': { uk: 'одинична швидкість / норма', ru: 'единичная ставка', hi: 'इकाई दर', bn: 'একক হার', ur: 'اکائی شرح', ne: 'एकाइ दर', ko: '단위 비율', tl: 'antas ng yunit (unit rate)' },
    proportion: { uk: 'пропорція', ru: 'пропорция', hi: 'समानुपात', bn: 'সমানুপাত', ur: 'تناسب', ne: 'समानुपात', ko: '비례식', tl: 'proporsyon' },
    percent: { uk: 'відсоток', ru: 'процент', hi: 'प्रतिशत', bn: 'শতাংশ', ur: 'فیصد', ne: 'प्रतिशत', ko: '백분율 (퍼센트)', tl: 'porsyento' },
    inequality: { uk: 'нерівність', ru: 'неравенство', hi: 'असमानता', bn: 'অসমতা', ur: 'غیر مساوات', ne: 'असमानता', ko: '부등식', tl: 'di-pagkakapantay (inequality)' },
    slope: { uk: 'кутовий коефіцієнт (нахил)', ru: 'угловой коэффициент (наклон)', hi: 'ढलान (प्रवणता)', bn: 'ঢাল', ur: 'ڈھلوان (میل)', ne: 'झुकाव (ढलान)', ko: '기울기', tl: 'hilig (slope)' },
    'coordinate plane': { uk: 'координатна площина', ru: 'координатная плоскость', hi: 'निर्देशांक तल', bn: 'স্থানাঙ্ক সমতল', ur: 'مختصاتی مستوی', ne: 'निर्देशाङ्क समतल', ko: '좌표평면', tl: 'coordinate plane' },
    area: { uk: 'площа', ru: 'площадь', hi: 'क्षेत्रफल', bn: 'ক্ষেত্রফল', ur: 'رقبہ', ne: 'क्षेत्रफल', ko: '넓이', tl: 'lawak (area)' },
    volume: { uk: 'об’єм', ru: 'объём', hi: 'आयतन', bn: 'আয়তন', ur: 'حجم', ne: 'आयतन', ko: '부피', tl: 'laman (volume)' },
    mean: { uk: 'середнє арифметичне', ru: 'среднее арифметическое', hi: 'माध्य (औसत)', bn: 'গড়', ur: 'اوسط', ne: 'मध्यक (औसत)', ko: '평균', tl: 'katamtaman (mean)' },
    median: { uk: 'медіана', ru: 'медиана', hi: 'माध्यिका', bn: 'মধ্যক', ur: 'وسطانیہ', ne: 'मध्यिका', ko: '중앙값', tl: 'gitnang halaga (median)' },
    probability: { uk: 'ймовірність', ru: 'вероятность', hi: 'प्रायिकता', bn: 'সম্ভাবনা', ur: 'احتمال', ne: 'सम्भाव्यता', ko: '확률', tl: 'probabilidad' },
    'y-intercept': { uk: 'точка перетину з віссю y', ru: 'точка пересечения с осью y', hi: 'y-अंतःखंड', bn: 'y-ছেদক', ur: 'y-محور پر تقاطع', ne: 'y-अन्तःखण्ड', ko: 'y절편', tl: 'y-intercept' },
    'Pythagorean theorem': { uk: 'теорема Піфагора', ru: 'теорема Пифагора', hi: 'पाइथागोरस प्रमेय', bn: 'পিথাগোরাসের উপপাদ্য', ur: 'مسئلہ فیثاغورث', ne: 'पाइथागोरस प्रमेय', ko: '피타고라스 정리', tl: 'teorama ni Pythagoras' },
    'interquartile range': { uk: 'міжквартильний розмах (IQR)', ru: 'межквартильный размах (IQR)', hi: 'अंतरचतुर्थक परास (IQR)', bn: 'আন্তঃচতুর্থক পরিসর (IQR)', ur: 'بین چارکی وسعت (IQR)', ne: 'अन्तरचतुर्थांश विस्तार (IQR)', ko: '사분위수 범위 (IQR)', tl: 'interquartile range (IQR)' },
    'scientific notation': { uk: 'стандартний вигляд числа', ru: 'стандартный вид числа', hi: 'वैज्ञानिक संकेतन', bn: 'বৈজ্ঞানিক রূপ', ur: 'سائنسی ترقیم', ne: 'वैज्ञानिक सङ्केतन', ko: '과학적 표기법', tl: 'notasyong siyentipiko' },
    'absolute value': { uk: 'модуль числа', ru: 'модуль числа', hi: 'निरपेक्ष मान', bn: 'পরম মান', ur: 'مطلق قدر', ne: 'निरपेक्ष मान', ko: '절댓값', tl: 'ganap na halaga (absolute value)' }
  };
  Object.keys(MATH_VOCAB_EXT8).forEach(function (term) {
    if (MATH_VOCAB_TERMS[term] && MATH_VOCAB_TERMS[term].t) {
      var ext = MATH_VOCAB_EXT8[term];
      Object.keys(ext).forEach(function (lc) {
        MATH_VOCAB_TERMS[term].t[lc] = ext[lc];
      });
    }
  });

  var MATH_VOCAB_TOPICS = {
    mt: ['sum', 'difference', 'product', 'quotient', 'factor', 'fact family', 'inverse operation', 'equal groups'],
    pv: ['place value', 'ones', 'tens', 'hundreds', 'thousands', 'regroup', 'decimal', 'sum', 'difference'],
    am: ['area model', 'partial product', 'partial quotient', 'factor', 'product', 'quotient', 'remainder', 'distributive property'],
    wp: ['total', 'part', 'difference', 'compare', 'equal groups', 'unknown', 'equation', 'estimate'],
    fr: ['fraction', 'numerator', 'denominator', 'equivalent', 'mixed number', 'improper fraction', 'common denominator', 'benchmark'],
    tm: ['elapsed time', 'hour', 'minute', 'start time', 'end time', 'quarter hour', 'half hour', 'noon', 'midnight'],
    bs: ['equation', 'variable', 'balance', 'inverse operation', 'solution', 'zero pair', 'coefficient', 'distributive property'],
    nl: ['number line', 'jump', 'benchmark', 'integer', 'negative number', 'difference', 'sum', 'decimal'],
    routines: ['sum', 'difference', 'regroup', 'equal groups', 'product', 'quotient', 'fraction', 'numerator', 'denominator', 'equivalent', 'number line', 'equation'],
    studio: ['place value', 'regroup', 'sum', 'difference', 'partial product', 'quotient', 'remainder', 'fraction', 'numerator', 'denominator', 'equivalent', 'decimal', 'number line', 'equation', 'unknown'],
    secondary: ['integer', 'rational number', 'negative number', 'absolute value', 'scientific notation', 'ratio', 'unit rate', 'proportion', 'percent', 'variable', 'coefficient', 'equation', 'inequality', 'inverse operation', 'distributive property', 'slope', 'y-intercept', 'coordinate plane', 'area', 'volume', 'Pythagorean theorem', 'mean', 'median', 'interquartile range', 'probability']
  };

  var MATH_TOPIC_ALIASES = {
    mt: 'mt', mf: 'mt', math_facts: 'mt', facts: 'mt', math_teach: 'mt',
    pv: 'pv', place_value: 'pv', placevalue: 'pv', base_ten: 'pv',
    am: 'am', area_model: 'am', areamodel: 'am',
    wp: 'wp', word_problem: 'wp', word_problems: 'wp', wordproblem: 'wp',
    fr: 'fr', fraction: 'fr', fractions: 'fr',
    tm: 'tm', time: 'tm', clocks: 'tm', elapsed_time: 'tm',
    bs: 'bs', balance: 'bs', balance_scale: 'bs', equations: 'bs',
    nl: 'nl', number_line: 'nl', numberline: 'nl',
    routines: 'routines', routine: 'routines', math_routines: 'routines', visual_lessons: 'routines', math_visual_routine: 'routines',
    studio: 'studio', di_studio: 'studio', math_studio: 'studio', intervention_studio: 'studio',
    secondary: 'secondary', hs: 'secondary', grades_6_12: 'secondary', placement: 'secondary', math_placement: 'secondary',
    math_secondary: 'secondary', math_sec_rational: 'secondary', math_sec_algebra: 'secondary', math_sec_geometry: 'secondary',
    rational: 'secondary', algebra: 'secondary', geometry: 'secondary', secondary_models: 'secondary',
    all: 'all'
  };

  var MATH_VOCAB_GLOSSARY = Object.create(null);
  Object.keys(MATH_VOCAB_TOPICS).forEach(function (topicKey) {
    var topicMap = Object.create(null);
    MATH_VOCAB_TOPICS[topicKey].forEach(function (term) {
      var entry = MATH_VOCAB_TERMS[term];
      if (!entry) return;
      var copy = Object.create(null);
      ALL_LANGUAGES.forEach(function (lc) {
        if (entry.t && typeof entry.t[lc] === 'string') copy[lc] = entry.t[lc];
      });
      topicMap[term] = copy;
    });
    MATH_VOCAB_GLOSSARY[topicKey] = topicMap;
  });

  function resolveMathTopicKeys(topicKey) {
    if (Array.isArray(topicKey)) {
      var list = [];
      topicKey.forEach(function (k) {
        resolveMathTopicKeys(k).forEach(function (r) { if (list.indexOf(r) < 0) list.push(r); });
      });
      return list;
    }
    var raw = cleanText(topicKey || '', 40).toLowerCase().replace(/[\s-]+/g, '_');
    var mapped = Object.prototype.hasOwnProperty.call(MATH_TOPIC_ALIASES, raw) ? MATH_TOPIC_ALIASES[raw] : '';
    if (mapped === 'all') return Object.keys(MATH_VOCAB_TOPICS);
    return mapped ? [mapped] : [];
  }

  function normalizeMathLangCode(langCode) {
    if (langCode == null) return '';
    var c = String(langCode).trim().toLowerCase().slice(0, 12);
    if (/[-_]/.test(c)) c = c.split(/[-_]/)[0];
    return ALL_LANGUAGES.indexOf(c) >= 0 ? c : '';
  }

  function resolveMathLangPack(code) {
    return LANGUAGES[code] || WORD_SOUND_TEXT_PACKS[code] || null;
  }

  function collectMathTermNames(topicKey) {
    var topics = resolveMathTopicKeys(topicKey);
    var seen = Object.create(null);
    var names = [];
    topics.forEach(function (tk) {
      (MATH_VOCAB_TOPICS[tk] || []).forEach(function (term) {
        if (!seen[term] && Object.prototype.hasOwnProperty.call(MATH_VOCAB_TERMS, term)) {
          seen[term] = true;
          names.push(term);
        }
      });
    });
    return names;
  }

  function getMathTerms(topicKey, langCode) {
    var names = collectMathTermNames(topicKey);
    if (!names.length) return [];
    if (langCode === undefined) {
      return names.map(function (term) {
        var def = MATH_VOCAB_TERMS[term];
        var translations = {};
        ALL_LANGUAGES.forEach(function (lc) { translations[lc] = def.t[lc]; });
        return { term: term, translations: translations, cognates: (def.cognates || []).slice() };
      });
    }
    var code = normalizeMathLangCode(langCode);
    if (!code) return [];
    var pack = resolveMathLangPack(code);
    var dir = pack && pack.dir === 'rtl' ? 'rtl' : 'ltr';
    var rtl = dir === 'rtl';
    return names.map(function (term) {
      var def = MATH_VOCAB_TERMS[term];
      return {
        term: term,
        translation: def.t[code] || '',
        lang: code,
        dir: dir,
        rtl: rtl,
        cognate: Array.isArray(def.cognates) && def.cognates.indexOf(code) >= 0
      };
    }).filter(function (row) { return !!row.translation; });
  }

  function getMathGlossary(topicKey, langCode) {
    var topics = resolveMathTopicKeys(topicKey);
    var topicOut = topics.length === 1 ? topics[0] : (topics.length > 1 ? topics.join(',') : '');
    var names = collectMathTermNames(topicKey);
    if (Array.isArray(langCode)) {
      var codes = normalizeHomeLanguages(langCode, null, true);
      var multiGloss = {};
      names.forEach(function (term) {
        var def = MATH_VOCAB_TERMS[term];
        var map = {};
        codes.forEach(function (lc) { if (def.t[lc]) map[lc] = def.t[lc]; });
        if (Object.keys(map).length) multiGloss[term] = map;
      });
      var p0 = codes.length === 1 ? resolveMathLangPack(codes[0]) : null;
      return {
        topic: topicOut,
        lang: codes[0] || '',
        langs: codes,
        name: p0 ? p0.name : '',
        nativeName: p0 ? p0.nativeName : '',
        dir: p0 && p0.dir === 'rtl' ? 'rtl' : 'ltr',
        rtl: !!(p0 && p0.dir === 'rtl'),
        heading: p0 && p0.strings && p0.strings.glossary_heading ? p0.strings.glossary_heading : 'Math vocabulary',
        glossary: multiGloss,
        map: {},
        terms: codes.length === 1 ? getMathTerms(topicKey, codes[0]) : []
      };
    }
    if (langCode === undefined) {
      var allGloss = {};
      names.forEach(function (term) {
        var def = MATH_VOCAB_TERMS[term];
        var map = {};
        ALL_LANGUAGES.forEach(function (lc) { if (def.t[lc]) map[lc] = def.t[lc]; });
        allGloss[term] = map;
      });
      return {
        topic: topicOut,
        lang: '',
        langs: ALL_LANGUAGES.slice(),
        name: '',
        nativeName: '',
        dir: 'ltr',
        rtl: false,
        heading: 'Math vocabulary',
        glossary: allGloss,
        map: {},
        terms: getMathTerms(topicKey)
      };
    }
    var code = normalizeMathLangCode(langCode);
    var pack = code ? resolveMathLangPack(code) : null;
    if (!code || !pack) {
      return {
        topic: topicOut,
        lang: '',
        langs: [],
        name: '',
        nativeName: '',
        dir: 'ltr',
        rtl: false,
        heading: 'Math vocabulary',
        glossary: {},
        map: {},
        terms: []
      };
    }
    var dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
    var rtl = dir === 'rtl';
    var terms = getMathTerms(topicKey, code);
    var glossary = {};
    var termMap = {};
    terms.forEach(function (row) {
      glossary[row.term] = {};
      glossary[row.term][code] = row.translation;
      termMap[row.term] = row.translation;
    });
    return {
      topic: topicOut,
      lang: code,
      langs: [code],
      name: pack.name,
      nativeName: pack.nativeName,
      dir: dir,
      rtl: rtl,
      heading: (pack.strings && pack.strings.glossary_heading) || 'Math vocabulary',
      glossary: glossary,
      map: termMap,
      terms: terms
    };
  }

  function escGlossaryHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function buildMathGlossaryHtml(topicKey, langCode, opts) {
    var g = getMathGlossary(topicKey, langCode);
    if (!g || !g.lang || !g.terms.length) return '';
    var maxItems = Math.max(1, Math.min(24, Number(opts && opts.max) || g.terms.length));
    var slice = g.terms.slice(0, maxItems);
    return '<div class="bi-glossary math-vocab-box" lang="' + escGlossaryHtml(g.lang) + '" dir="' + escGlossaryHtml(g.dir) + '">' +
      '<p class="bi-head"><strong>' + escGlossaryHtml(g.heading) + ' (' + escGlossaryHtml(g.nativeName) + ')</strong></p>' +
      '<ul class="bi-gloss-list">' + slice.map(function (t) {
        return '<li class="bi-gloss-row"><span class="bi-gloss-en" lang="en" dir="ltr">' + escGlossaryHtml(t.term) +
          '</span><span>' + escGlossaryHtml(t.translation) + '</span></li>';
      }).join('') + '</ul></div>';
  }

  function renderMathGlossaryPanel(doc, hostEl, topicKey, langCode, opts) {
    if (!doc || !hostEl) return 0;
    var g = getMathGlossary(topicKey, langCode);
    hostEl.textContent = '';
    if (!g || !g.lang || !g.terms.length) {
      hostEl.hidden = true;
      hostEl.removeAttribute('lang');
      hostEl.removeAttribute('dir');
      return 0;
    }
    var maxItems = Math.max(1, Math.min(24, Number(opts && opts.max) || g.terms.length));
    var slice = g.terms.slice(0, maxItems);
    hostEl.hidden = false;
    hostEl.setAttribute('lang', g.lang);
    hostEl.setAttribute('dir', g.dir);
    hostEl.setAttribute('data-math-glossary-topic', g.topic);
    hostEl.setAttribute('data-math-glossary-lang', g.lang);
    var head = doc.createElement('p');
    head.className = 'bi-head';
    var strong = doc.createElement('strong');
    strong.textContent = g.heading + ' · ' + g.nativeName;
    head.appendChild(strong);
    hostEl.appendChild(head);
    var ul = doc.createElement('ul');
    ul.className = 'bi-chips math-vocab-chips';
    slice.forEach(function (t) {
      var li = doc.createElement('li');
      var en = doc.createElement('strong');
      en.setAttribute('lang', 'en');
      en.setAttribute('dir', 'ltr');
      en.textContent = t.term;
      li.appendChild(en);
      li.appendChild(doc.createTextNode(' — ' + t.translation));
      if (t.cognate) li.setAttribute('data-cognate', '1');
      ul.appendChild(li);
    });
    hostEl.appendChild(ul);
    return slice.length;
  }

  // 2026-12-25 (Wave 4): 14-language + English spoken math operator vocabulary for AlloPacketMathRender.toSpokenMath().
  // Pure static lookup (zero network, zero AI) covering all 14 SUPPORTED_LANGUAGES + 'en'.
  var MATH_SPOKEN_OPERATORS = {
    en: {
      plus: 'plus',
      minus: 'minus',
      negative: 'negative',
      times: 'times',
      divided_by: 'divided by',
      equals: 'equals',
      over: 'over',
      squared: 'squared',
      cubed: 'cubed',
      less_than: 'is less than',
      greater_than: 'is greater than',
      less_or_equal: 'is less than or equal to',
      greater_or_equal: 'is greater than or equal to',
      not_equal: 'is not equal to',
      percent: 'percent',
      square_root: 'the square root of',
      to_the_power_of: 'to the power of'
    },
    es: {
      plus: 'más',
      minus: 'menos',
      negative: 'negativo',
      times: 'por',
      divided_by: 'dividido entre',
      equals: 'es igual a',
      over: 'sobre',
      squared: 'al cuadrado',
      cubed: 'al cubo',
      less_than: 'es menor que',
      greater_than: 'es mayor que',
      less_or_equal: 'es menor o igual que',
      greater_or_equal: 'es mayor o igual que',
      not_equal: 'no es igual a',
      percent: 'por ciento',
      square_root: 'la raíz cuadrada de',
      to_the_power_of: 'elevado a'
    },
    pt: {
      plus: 'mais',
      minus: 'menos',
      negative: 'negativo',
      times: 'vezes',
      divided_by: 'dividido por',
      equals: 'é igual a',
      over: 'sobre',
      squared: 'ao quadrado',
      cubed: 'ao cubo',
      less_than: 'é menor que',
      greater_than: 'é maior que',
      less_or_equal: 'é menor ou igual a',
      greater_or_equal: 'é maior ou igual a',
      not_equal: 'é diferente de',
      percent: 'por cento',
      square_root: 'a raiz quadrada de',
      to_the_power_of: 'elevado a'
    },
    fr: {
      plus: 'plus',
      minus: 'moins',
      negative: 'négatif',
      times: 'fois',
      divided_by: 'divisé par',
      equals: 'égale',
      over: 'sur',
      squared: 'au carré',
      cubed: 'au cube',
      less_than: 'est inférieur à',
      greater_than: 'est supérieur à',
      less_or_equal: 'est inférieur ou égal à',
      greater_or_equal: 'est supérieur ou égal à',
      not_equal: 'est différent de',
      percent: 'pour cent',
      square_root: 'la racine carrée de',
      to_the_power_of: 'puissance'
    },
    ar: {
      plus: 'زائد',
      minus: 'ناقص',
      negative: 'سالب',
      times: 'ضرب',
      divided_by: 'مقسوم على',
      equals: 'يساوي',
      over: 'على',
      squared: 'تربيع',
      cubed: 'تكعيب',
      less_than: 'أصغر من',
      greater_than: 'أكبر من',
      less_or_equal: 'أصغر من أو يساوي',
      greater_or_equal: 'أكبر من أو يساوي',
      not_equal: 'لا يساوي',
      percent: 'بالمئة',
      square_root: 'الجذر التربيعي لـ',
      to_the_power_of: 'أس'
    },
    vi: {
      plus: 'cộng',
      minus: 'trừ',
      negative: 'âm',
      times: 'nhân',
      divided_by: 'chia cho',
      equals: 'bằng',
      over: 'phần',
      squared: 'bình phương',
      cubed: 'lập phương',
      less_than: 'nhỏ hơn',
      greater_than: 'lớn hơn',
      less_or_equal: 'nhỏ hơn hoặc bằng',
      greater_or_equal: 'lớn hơn hoặc bằng',
      not_equal: 'khác',
      percent: 'phần trăm',
      square_root: 'căn bậc hai của',
      to_the_power_of: 'mũ'
    },
    zh: {
      plus: '加',
      minus: '减',
      negative: '负',
      times: '乘',
      divided_by: '除以',
      equals: '等于',
      over: '除以',
      squared: '的平方',
      cubed: '的立方',
      less_than: '小于',
      greater_than: '大于',
      less_or_equal: '小于等于',
      greater_or_equal: '大于等于',
      not_equal: '不等于',
      percent: '百分之',
      square_root: '平方根',
      to_the_power_of: '次方'
    },
    so: {
      plus: 'lagu daray',
      minus: 'laga jaray',
      negative: 'taban',
      times: 'lagu dhuftay',
      divided_by: 'loo qaybiyay',
      equals: 'waxay la mid tahay',
      over: 'dul saaran',
      squared: 'labajibaaran',
      cubed: 'saddexjibaaran',
      less_than: 'ka yar',
      greater_than: 'ka weyn',
      less_or_equal: 'ka yar ama la mid ah',
      greater_or_equal: 'ka weyn ama la mid ah',
      not_equal: 'aan la mid ahayn',
      percent: 'boqolkiiba',
      square_root: 'xididka labajibaaran ee',
      to_the_power_of: 'awoodda'
    },
    ht: {
      plus: 'plis',
      minus: 'mwens',
      negative: 'negatif',
      times: 'fwa',
      divided_by: 'divize pa',
      equals: 'egal',
      over: 'sou',
      squared: 'o kare',
      cubed: 'o kib',
      less_than: 'pi piti pase',
      greater_than: 'pi gran pase',
      less_or_equal: 'pi piti oswa egal a',
      greater_or_equal: 'pi gran oswa egal a',
      not_equal: 'pa egal a',
      percent: 'pousan',
      square_root: 'rasin kare',
      to_the_power_of: 'a puisans'
    },
    sw: {
      plus: 'jumlisha',
      minus: 'toa',
      negative: 'hasi',
      times: 'mara',
      divided_by: 'gawanya kwa',
      equals: 'ni sawa na',
      over: 'juu ya',
      squared: 'mraba',
      cubed: 'mchemraba',
      less_than: 'ni ndogo kuliko',
      greater_than: 'ni kubwa kuliko',
      less_or_equal: 'ni ndogo au sawa na',
      greater_or_equal: 'ni kubwa au sawa na',
      not_equal: 'si sawa na',
      percent: 'asilimia',
      square_root: 'kipeuo cha pili cha',
      to_the_power_of: 'kipeo cha'
    },
    fa: {
      plus: 'به علاوه',
      minus: 'منهای',
      negative: 'منفی',
      times: 'ضربدر',
      divided_by: 'تقسیم بر',
      equals: 'مساوی است با',
      over: 'بر روی',
      squared: 'به توان دو',
      cubed: 'به توان سه',
      less_than: 'کوچک‌تر از',
      greater_than: 'بزرگ‌تر از',
      less_or_equal: 'کوچک‌تر یا مساوی',
      greater_or_equal: 'بزرگ‌تر یا مساوی',
      not_equal: 'نامساوی با',
      percent: 'درصد',
      square_root: 'جذر',
      to_the_power_of: 'به توان'
    },
    ln: {
      plus: 'kobakisa',
      minus: 'kolongola',
      negative: 'na nsé ya zero',
      times: 'mbala',
      divided_by: 'kokabola na',
      equals: 'ekokani na',
      over: 'likoló ya',
      squared: 'mbala mibale',
      cubed: 'mbala misato',
      less_than: 'ezali moke koleka',
      greater_than: 'ezali monene koleka',
      less_or_equal: 'ezali moke to ekokani na',
      greater_or_equal: 'ezali monene to ekokani na',
      not_equal: 'ekokani te na',
      percent: 'na nkámá',
      square_root: 'mosisa ya kare ya',
      to_the_power_of: 'na nguya ya'
    },
    rw: {
      plus: 'guteranya',
      minus: 'gukuramo',
      negative: 'munsi ya zeru',
      times: 'gikubye',
      divided_by: 'kugabanya',
      equals: 'bingana na',
      over: 'kuri',
      squared: 'igikubye kabiri',
      cubed: 'igikubye gatatu',
      less_than: 'gito kuri',
      greater_than: 'kinini kuri',
      less_or_equal: 'gito cyangwa kingana na',
      greater_or_equal: 'kinini cyangwa kingana na',
      not_equal: 'ntibingana na',
      percent: 'ku ijana',
      square_root: 'imizi y’igikubye kabiri ya',
      to_the_power_of: 'ku mbaraga ya'
    },
    rn: {
      plus: 'guteranya',
      minus: 'gukuramwo',
      negative: 'munsi ya zero',
      times: 'gukuba',
      divided_by: 'kugabura na',
      equals: 'bingana na',
      over: 'kuri',
      squared: 'kwikuba kabiri',
      cubed: 'kwikuba gatatu',
      less_than: 'gito kuri',
      greater_than: 'kinini kuri',
      less_or_equal: 'gito canke kingana na',
      greater_or_equal: 'kinini canke kingana na',
      not_equal: 'ntibingana na',
      percent: 'kw’ijana',
      square_root: 'imizi ya kare ya',
      to_the_power_of: 'ku nguvu ya'
    },
    ps: {
      plus: 'جمع',
      minus: 'منفي',
      negative: 'منفي',
      times: 'ضرب',
      divided_by: 'تقسیم پر',
      equals: 'مساوي دی له',
      over: 'پر',
      squared: 'مربع',
      cubed: 'مکعب',
      less_than: 'کوچنی له',
      greater_than: 'لوی له',
      less_or_equal: 'کوچنی یا مساوي له',
      greater_or_equal: 'لوی یا مساوي له',
      not_equal: 'مساوي نه دی له',
      percent: 'سلنه',
      square_root: 'مربع جذر د',
      to_the_power_of: 'په طاقت د'
    },
    uk: {
      plus: 'плюс',
      minus: 'мінус',
      negative: 'мінус',
      times: 'помножити на',
      divided_by: 'поділити на',
      equals: 'дорівнює',
      over: 'на',
      squared: 'у квадраті',
      cubed: 'у кубі',
      less_than: 'менше за',
      greater_than: 'більше за',
      less_or_equal: 'менше або дорівнює',
      greater_or_equal: 'більше або дорівнює',
      not_equal: 'не дорівнює',
      percent: 'відсотків',
      square_root: 'квадратний корінь із',
      to_the_power_of: 'у степені'
    },
    ru: {
      plus: 'плюс',
      minus: 'минус',
      negative: 'минус',
      times: 'умножить на',
      divided_by: 'разделить на',
      equals: 'равно',
      over: 'делить на',
      squared: 'в квадрате',
      cubed: 'в кубе',
      less_than: 'меньше',
      greater_than: 'больше',
      less_or_equal: 'меньше или равно',
      greater_or_equal: 'больше или равно',
      not_equal: 'не равно',
      percent: 'процентов',
      square_root: 'квадратный корень из',
      to_the_power_of: 'в степени'
    },
    hi: {
      plus: 'जमा',
      minus: 'घटा',
      negative: 'ऋण',
      times: 'गुणा',
      divided_by: 'भाग',
      equals: 'बराबर है',
      over: 'बटा',
      squared: 'का वर्ग',
      cubed: 'का घन',
      less_than: 'से छोटा है',
      greater_than: 'से बड़ा है',
      less_or_equal: 'से छोटा या बराबर है',
      greater_or_equal: 'से बड़ा या बराबर है',
      not_equal: 'के बराबर नहीं है',
      percent: 'प्रतिशत',
      square_root: 'का वर्गमूल',
      to_the_power_of: 'की घात'
    },
    bn: {
      plus: 'যোগ',
      minus: 'বিয়োগ',
      negative: 'ঋণাত্মক',
      times: 'গুণ',
      divided_by: 'ভাগ',
      equals: 'সমান',
      over: 'ভাগের',
      squared: 'এর বর্গ',
      cubed: 'এর ঘন',
      less_than: 'এর চেয়ে ছোট',
      greater_than: 'এর চেয়ে বড়',
      less_or_equal: 'এর চেয়ে ছোট বা সমান',
      greater_or_equal: 'এর চেয়ে বড় বা সমান',
      not_equal: 'সমান নয়',
      percent: 'শতাংশ',
      square_root: 'এর বর্গমূল',
      to_the_power_of: 'এর ঘাত'
    },
    ur: {
      plus: 'جمع',
      minus: 'منفی',
      negative: 'منفی',
      times: 'ضرب',
      divided_by: 'تقسیم',
      equals: 'برابر ہے',
      over: 'بٹا',
      squared: 'کا مربع',
      cubed: 'کا مکعب',
      less_than: 'سے چھوٹا ہے',
      greater_than: 'سے بڑا ہے',
      less_or_equal: 'سے چھوٹا یا برابر ہے',
      greater_or_equal: 'سے بڑا یا برابر ہے',
      not_equal: 'برابر نہیں ہے',
      percent: 'فیصد',
      square_root: 'کا جزر المربع',
      to_the_power_of: 'کی قوت'
    },
    ne: {
      plus: 'जोड',
      minus: 'घटाउ',
      negative: 'ऋणात्मक',
      times: 'गुणा',
      divided_by: 'भाग',
      equals: 'बराबर',
      over: 'बटा',
      squared: 'को वर्ग',
      cubed: 'को घन',
      less_than: 'भन्दा सानो',
      greater_than: 'भन्दा ठूलो',
      less_or_equal: 'भन्दा सानो वा बराबर',
      greater_or_equal: 'भन्दा ठूलो वा बराबर',
      not_equal: 'बराबर छैन',
      percent: 'प्रतिशत',
      square_root: 'को वर्गमूल',
      to_the_power_of: 'को घाताङ्क'
    },
    ko: {
      plus: '더하기',
      minus: '빼기',
      negative: '마이너스',
      times: '곱하기',
      divided_by: '나누기',
      equals: '는',
      over: '분의',
      squared: '의 제곱',
      cubed: '의 세제곱',
      less_than: '보다 작다',
      greater_than: '보다 크다',
      less_or_equal: '보다 작거나 같다',
      greater_or_equal: '보다 크거나 같다',
      not_equal: '와 같지 않다',
      percent: '퍼센트',
      square_root: '루트',
      to_the_power_of: '의 거듭제곱'
    },
    tl: {
      plus: 'dagdag',
      minus: 'bawas',
      negative: 'negatibo',
      times: 'beses',
      divided_by: 'hinati sa',
      equals: 'ay katumbas ng',
      over: 'sa ibabaw ng',
      squared: 'parisukat',
      cubed: 'kubiko',
      less_than: 'mas maliit kaysa sa',
      greater_than: 'mas malaki kaysa sa',
      less_or_equal: 'mas maliit o katumbas ng',
      greater_or_equal: 'mas malaki o katumbas ng',
      not_equal: 'hindi katumbas ng',
      percent: 'porsyento',
      square_root: 'parisukat na ugat ng',
      to_the_power_of: 'sa kapangyarihan ng'
    }
  };

  function getMathSpokenOperators(langCode) {
    var raw = langCode == null ? '' : String(langCode).trim().toLowerCase().slice(0, 12);
    if (/[-_]/.test(raw)) raw = raw.split(/[-_]/)[0];
    var src = Object.prototype.hasOwnProperty.call(MATH_SPOKEN_OPERATORS, raw)
      ? MATH_SPOKEN_OPERATORS[raw]
      : MATH_SPOKEN_OPERATORS.en;
    return Object.assign({}, src);
  }

  // Wave 11 (2026-12-26): Dedicated math-specific student directions across all 22 non-English languages + English.
  // Kept separate from LANGUAGES[code].strings so reading-pack strings remain immutable.
  var MATH_DIRECTIONS = {
    en: {
      practice: 'Solve each math problem step by step. Use the visual model or hint whenever you need support.',
      check: 'Read or listen to each math problem carefully, show your answer, and save your work when finished.',
      visual: 'Use the visual model to build the problem, check your steps, and compare your strategy.'
    },
    es: {
      practice: 'Resuelve cada problema de matemáticas paso a paso. Usa el modelo visual o una pista cuando necesites apoyo.',
      check: 'Lee o escucha cada problema de matemáticas con atención, escribe tu respuesta y guarda tu trabajo al terminar.',
      visual: 'Usa el modelo visual para representar el problema, revisa tus pasos y compara tu estrategia.'
    },
    pt: {
      practice: 'Resolva cada problema de matemática passo a passo. Use o modelo visual ou uma dica sempre que precisar.',
      check: 'Leia ou ouça cada problema de matemática com atenção, escreva sua resposta e salve seu trabalho ao terminar.',
      visual: 'Use o modelo visual para montar o problema, confira seus passos e compare sua estratégia.'
    },
    fr: {
      practice: 'Résous chaque problème de mathématiques étape par étape. Utilise le modèle visuel ou un indice si besoin.',
      check: 'Lis ou écoute attentivement chaque problème de mathématiques, écris ta réponse et enregistre ton travail à la fin.',
      visual: 'Utilise le modèle visuel pour représenter le problème, vérifie tes étapes et compare ta stratégie.'
    },
    ar: {
      practice: 'احلل كل مسألة رياضية خطوة بخطوة. استخدم النموذج البصري أو التلميح كلما احتجت إلى مساعدة.',
      check: 'اقرأ أو استمع لكل مسألة رياضية بعناية، اكتب إجابتك، واحفظ عملك عند الانتهاء.',
      visual: 'استخدم النموذج البصري لبناء المسألة، وتحقق من خطواتك، وقارن طريقتك.'
    },
    vi: {
      practice: 'Giải từng bài toán theo từng bước. Dùng mô hình trực quan hoặc gợi ý bất cứ khi nào em cần hỗ trợ.',
      check: 'Đọc hoặc nghe kỹ từng bài toán, nhập câu trả lời và lưu bài làm khi hoàn thành.',
      visual: 'Dùng mô hình trực quan để biểu diễn bài toán, kiểm tra từng bước và so sánh cách giải.'
    },
    zh: {
      practice: '一步一步解答每道数学题。需要帮助时可以随时使用图示模型或提示。',
      check: '仔细读题或听题，写出你的答案，完成后保存作业。',
      visual: '使用图示模型搭建题目，检查每一步并比较你的解题方法。'
    },
    so: {
      practice: 'Xalli su’aal kasta oo xisaab ah tallaabo-tallaabo. Isticmaal qaabka muuqaalka ama tilmaanta markaad caawimo u baahato.',
      check: 'Si taxaddar leh u akhri ama u dhegeyso su’aal kasta oo xisaab ah, qor jawaabtaada, oo keydi shaqadaada marka aad dhammayso.',
      visual: 'Isticmaal qaabka muuqaalka si aad u dhisto su’aasha, hubi tallaabooyinkaaga, oo isbarbardhig habkaaga.'
    },
    ht: {
      practice: 'Rezoud chak pwoblèm matematik etap pa etap. Sèvi ak modèl vizyèl la oswa yon endis lè ou bezwen èd.',
      check: 'Li oswa koute chak pwoblèm matematik ak atansyon, ekri repons ou, epi sove travay ou lè ou fini.',
      visual: 'Sèvi ak modèl vizyèl la pou konstwi pwoblèm nan, verifye etap ou yo, epi konpare estrateji ou.'
    },
    sw: {
      practice: 'Tatua kila swali la hisabati hatua kwa hatua. Tumia kielelezo cha picha au dokezo unapohitaji msaada.',
      check: 'Soma au sikiliza kila swali la hisabati kwa makini, andika jibu lako, kisha hifadhi kazi yako ukimaliza.',
      visual: 'Tumia kielelezo cha picha kuunda swali, kagua hatua zako, na linganisha mbinu yako.'
    },
    fa: {
      practice: 'هر مسئله ریاضی را گام‌به‌گام حل کنید. هر زمان به کمک نیاز داشتید از مدل تصویری یا راهنما استفاده کنید.',
      check: 'هر مسئله ریاضی را با دقت بخوانید یا گوش دهید، پاسخ خود را بنویسید و در پایان کارتان را ذخیره کنید.',
      visual: 'از مدل تصویری برای ساخت مسئله استفاده کنید، مراحل خود را بررسی کنید و روش خود را مقایسه کنید.'
    },
    ln: {
      practice: 'Sála motuna mokomoko ya matematiki litambe na litambe. Salelá elilingi to lisalisi ntango ozali na mposa.',
      check: 'Tángá to yoká motuna mokomoko ya matematiki malamu, komá eyano na yo mpe bombá mosala na yo soki osilisi.',
      visual: 'Salelá elilingi mpo na kotonga motuna, talá matambe na yo mpe kokanisá mayele na yo.'
    },
    rw: {
      practice: 'Subiza buri kibazo cy’imibare intambwe ku yindi. Koresha ishusho cyangwa ubufasha igihe ukeneye gufashwa.',
      check: 'Soma cyangwa wumve buri kibazo cy’imibare witonze, andika igisubizo cyawe, maze ubike umurimo wawe nurangiza.',
      visual: 'Koresha ishusho wubake ikibazo, ugenzure intambwe zawe kandi ugereranye uburyo bwawe.'
    },
    rn: {
      practice: 'Ishura ikibazo cose c’ibiharuro intambwe ku ntambwe. Koresha igishushanyo canke akabanga igihe ukeneye gufashwa.',
      check: 'Soma canke wumvirize ikibazo cose c’ibiharuro witonze, andika inyishu yawe, hanyuma ubike igikorwa cawe uhejeje.',
      visual: 'Koresha igishushanyo wubake ikibazo, usuzume intambwe zawe kandi ugereranye uburyo bwawe.'
    },
    ps: {
      practice: 'هره ریاضي مسئله ګام په ګام حل کړئ. کله چې مرستې ته اړتیا لرئ له بصري ماډل یا لارښوونې کار واخلئ.',
      check: 'هره ریاضي پوښتنه په دقت ولولئ یا واورئ، خپل ځواب ولیکئ او په پای کې خپل کار خوندي کړئ.',
      visual: 'د پوښتنې د جوړولو لپاره بصري ماډل وکاروئ، خپل ګامونه وګورئ او خپله طریقه پرتله کړئ.'
    },
    uk: {
      practice: 'Розв’язуй кожну математичну задачу крок за кроком. Користуйся візуальною моделлю або підказкою, коли потрібна допомога.',
      check: 'Уважно прочитай або прослухай кожну математичну задачу, запиши відповідь і збережи роботу після завершення.',
      visual: 'Використовуй візуальну модель для побудови задачі, перевіряй кроки й порівнюй свій спосіб.'
    },
    ru: {
      practice: 'Решай каждую математическую задачу шаг за шагом. Используй визуальную модель или подсказку, когда нужна помощь.',
      check: 'Внимательно прочитай или прослушай каждую математическую задачу, запиши ответ и сохрани работу по окончании.',
      visual: 'Используй визуальную модель для построения задачи, проверяй шаги и сравнивай свой способ.'
    },
    hi: {
      practice: 'हर गणित के सवाल को चरण-दर-चरण हल करें। मदद चाहिए तो दृश्य मॉडल या संकेत का उपयोग करें।',
      check: 'हर गणित के सवाल को ध्यान से पढ़ें या सुनें, अपना उत्तर लिखें और पूरा होने पर काम सहेजें।',
      visual: 'सवाल को बनाने के लिए दृश्य मॉडल का उपयोग करें, अपने चरण जांचें और अपनी विधि की तुलना करें।'
    },
    bn: {
      practice: 'প্রতিটি গণিতের সমস্যা ধাপে ধাপে সমাধান করো। সাহায্য লাগলে ভিজ্যুয়াল মডেল বা ইঙ্গিত ব্যবহার করো।',
      check: 'প্রতিটি গণিতের সমস্যা মন দিয়ে পড়ো বা শোনো, উত্তর লেখো এবং শেষ হলে তোমার কাজ সংরক্ষণ করো।',
      visual: 'সমস্যাটি সাজাতে ভিজ্যুয়াল মডেল ব্যবহার করো, প্রতিটি ধাপ যাচাই করো এবং নিজের পদ্ধতি তুলনা করো।'
    },
    ur: {
      practice: 'ریاضی کا ہر سوال مرحلہ وار حل کریں۔ جب بھی مدد چاہیے ہو تصویری ماڈل یا اشارہ استعمال کریں۔',
      check: 'ریاضی کا ہر سوال غور سے پڑھیں یا سنیں، اپنا جواب لکھیں اور مکمل ہونے پر اپنا کام محفوظ کریں۔',
      visual: 'سوال کو سمجھنے کے لیے تصویری ماڈل استعمال کریں، اپنے مراحل جانچیں اور اپنے طریقے کا موازنہ کریں۔'
    },
    ne: {
      practice: 'हरेक गणितको समस्या चरणबद्ध रूपमा समाधान गर्नुहोस्। सहयोग चाहिएमा दृश्यात्मक मोडेल वा सङ्केत प्रयोग गर्नुहोस्।',
      check: 'हरेक गणितको समस्या ध्यान दिएर पढ्नुहोस् वा सुन्नुहोस्, आफ्नो उत्तर लेख्नुहोस् र सकिएपछि काम सुरक्षित गर्नुहोस्।',
      visual: 'समस्या निर्माण गर्न दृश्यात्मक मोडेल प्रयोग गर्नुहोस्, आफ्ना चरण जाँच्नुहोस् र विधि तुलना गर्नुहोस्।'
    },
    ko: {
      practice: '각 수학 문제를 단계별로 풀어 보세요. 도움이 필요할 때마다 시각 모델이나 힌트를 사용할 수 있습니다.',
      check: '각 수학 문제를 주의 깊게 읽거나 듣고 답을 입력한 뒤 끝나면 작업을 저장하세요.',
      visual: '시각 모델로 문제를 만들어 보고 단계를 확인하며 풀이 전략을 비교해 보세요.'
    },
    tl: {
      practice: 'Lutasin ang bawat tanong sa matematika nang hakbang-hakbang. Gamitin ang biswal na modelo o pahiwatig kapag kailangan ng tulong.',
      check: 'Basahin o pakinggan nang mabuti ang bawat tanong sa matematika, isulat ang sagot mo, at i-save ang iyong gawa pagkatapos.',
      visual: 'Gamitin ang biswal na modelo upang buuin ang problema, suriin ang iyong mga hakbang, at ihambing ang iyong estratehiya.'
    }
  };

  function getMathDirections(langCode, mode) {
    var raw = langCode == null ? '' : String(langCode).trim().toLowerCase().slice(0, 12);
    if (/[-_]/.test(raw)) raw = raw.split(/[-_]/)[0];
    var code = Object.prototype.hasOwnProperty.call(MATH_DIRECTIONS, raw) ? raw : 'en';
    var entry = MATH_DIRECTIONS[code];
    var pack = code === 'en' ? { name: 'English', nativeName: 'English', dir: 'ltr' } : resolveMathLangPack(code);
    var dir = pack && pack.dir === 'rtl' ? 'rtl' : 'ltr';
    if (mode && typeof mode === 'string') {
      var m = mode.trim().toLowerCase();
      return entry[m] || entry.practice;
    }
    return {
      lang: code,
      dir: dir,
      rtl: dir === 'rtl',
      practice: entry.practice,
      check: entry.check,
      visual: entry.visual
    };
  }

  var api = {
    STATION_MAX_QUEUE: STATION_MAX_QUEUE,
    STATION_LABELS: STATION_LABELS,
    STATION_CSS: STATION_CSS,
    CONTROL_CSS: CONTROL_CSS,
    BILINGUAL_CSS: BILINGUAL_CSS,
    SUPPORTED_LANGUAGES: SUPPORTED_LANGUAGES,
    ALL_LANGUAGES: ALL_LANGUAGES,
    LANGUAGES: LANGUAGES,
    WORD_SOUND_TEXT_PACKS: WORD_SOUND_TEXT_PACKS,
    CHECK_INTROS: CHECK_INTROS,
    MATH_GLOSSARY: MATH_VOCAB_GLOSSARY,
    MATH_VOCAB_GLOSSARY: MATH_VOCAB_GLOSSARY,
    MATH_SPOKEN_OPERATORS: MATH_SPOKEN_OPERATORS,
    MATH_DIRECTIONS: MATH_DIRECTIONS,
    getMathGlossary: getMathGlossary,
    getMathTerms: getMathTerms,
    getMathSpokenOperators: getMathSpokenOperators,
    getMathDirections: getMathDirections,
    buildMathGlossaryHtml: buildMathGlossaryHtml,
    renderMathGlossaryPanel: renderMathGlossaryPanel,
    listLanguages: listLanguages,
    listAllLanguages: listAllLanguages,
    listWordSoundsLanguages: listWordSoundsLanguages,
    getLanguagePack: getLanguagePack,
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
