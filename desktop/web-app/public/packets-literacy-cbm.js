// Dedicated Literacy CBM Examiner Checks controller (ORF, NWF, LNF, RAN).
// Reuses AlloPacketChecks (packet_check_builder.js), AlloPacketDocx, AlloPacketZip, and AlloPacketHandoff.
// Offline, zero-AI, zero browser storage: student scores stay in tab memory until exported or handed to Results.
(function () {
  'use strict';

  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var has = function (obj, key) { return !!obj && Object.prototype.hasOwnProperty.call(obj, key); };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };
  var setText = function (id, text) { var node = $(id); if (node) node.textContent = text; };
  var el = function (tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  };
  var said = function (err) { return err && err.message ? String(err.message) : String(err || 'unknown error'); };

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var LIT_CBM_CVD_KEY = 'alloflow_lit_cbm_cvd_v1';
  var cvdPalette = false;

  function ensureSrStatus() {
    var node = $('lit-cbm-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'lit-cbm-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(node);
    }
    return node;
  }
  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
  }
  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }
  function applyCvdPalette(on) {
    cvdPalette = !!on;
    if (doc && doc.documentElement) {
      if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('lit-cbm-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }
  function readLitCvdPref() {
    try {
      var ls = typeof window !== 'undefined' ? window.localStorage : null;
      return !!(ls && typeof ls.getItem === 'function' && ls.getItem(LIT_CBM_CVD_KEY) === '1');
    } catch (_) {
      return false;
    }
  }
  function writeLitCvdPref(on) {
    try {
      var ls = typeof window !== 'undefined' ? window.localStorage : null;
      if (!ls) return;
      if (on && typeof ls.setItem === 'function') ls.setItem(LIT_CBM_CVD_KEY, '1');
      else if (!on && typeof ls.removeItem === 'function') ls.removeItem(LIT_CBM_CVD_KEY);
    } catch (_) {}
  }
  function toggleCvdPalette() {
    applyCvdPalette(!cvdPalette);
    writeLitCvdPref(cvdPalette);
    announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function mountCvdPaletteToggle() {
    if ($('lit-cbm-cvd-toggle') || !doc) return $('lit-cbm-cvd-toggle');
    var anchor = ($('lit-cbm-timer-bar') && $('lit-cbm-timer-bar').querySelector('.ws-ie-toolbar'))
      || ($('lit-cbm-download') && $('lit-cbm-download').parentNode)
      || $('cbm-workspace');
    if (!anchor) return null;
    var btn = el('button', 'btn btn-small', cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'lit-cbm-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    anchor.appendChild(btn);
    applyCvdPalette(cvdPalette);
    return btn;
  }

  function studioHelpers() {
    return (typeof window !== 'undefined' && window.AlloPacketStudioHelpers) ? window.AlloPacketStudioHelpers : null;
  }
  function parseJsonHelper(raw, fallback) {
    var sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { fallback: fallback });
    if (typeof raw !== 'string' || !raw) return fallback;
    try {
      return JSON.parse(raw, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return fallback;
    }
  }
  function readStorage(key, fallback) {
    var sh = studioHelpers();
    if (sh && typeof sh.readStorageItem === 'function' && typeof window !== 'undefined') {
      return sh.readStorageItem(window, key, fallback);
    }
    try {
      var ls = typeof window !== 'undefined' ? window.localStorage : null;
      if (!ls || typeof ls.getItem !== 'function') return fallback;
      var v = ls.getItem(key);
      return v == null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }
  var PRINT_FONTS = {
    arial: { id: 'arial', docx: 'Arial', css: 'Arial,Helvetica,sans-serif' },
    lexend: { id: 'lexend', docx: 'Lexend', css: '"Lexend",Arial,sans-serif' },
    atkinson: { id: 'atkinson', docx: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible",Arial,sans-serif' },
    opendyslexic: { id: 'opendyslexic', docx: 'OpenDyslexic', css: '"OpenDyslexic",Arial,sans-serif' },
    andika: { id: 'andika', docx: 'Andika', css: '"Andika",Arial,sans-serif' },
  };
  var normalizePrintFont = function (raw) {
    var k = String(raw || '').trim().toLowerCase();
    return has(PRINT_FONTS, k) ? k : 'arial';
  };
  var printFontEntry = function (raw) { return PRINT_FONTS[normalizePrintFont(raw)] || PRINT_FONTS.arial; };
  var applyLitHtmlFont = function (html, fontId, useCvd) {
    if (!html) return html;
    var entry = printFontEntry(fontId);
    var out = String(html);
    var extraCss = [];
    if (entry.id !== 'arial') extraCss.push('body,table,th,td,p,li{font-family:' + entry.css + '!important}');
    if (!/:focus-visible\s*\{/i.test(out)) {
      extraCss.push(':focus-visible{outline:3px solid #000000;outline-offset:2px}');
    }
    if (!/@media\s*\(prefers-reduced-motion:\s*reduce\)/i.test(out)) {
      extraCss.push('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}');
    }
    if (!/@media\s*\(forced-colors:\s*active\)/i.test(out)) {
      extraCss.push('@media (forced-colors:active){body,table,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}}');
    }
    if (useCvd) {
      out = out.replace(/<html(\b[^>]*)>/i, function (m, attrs) {
        return /data-cvd-palette=/i.test(attrs) ? m : ('<html' + attrs + ' data-cvd-palette="okabe-ito">');
      });
      extraCss.push(
        ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}',
        ':root[data-cvd-palette="okabe-ito"] h1,:root[data-cvd-palette="okabe-ito"] h2{border-bottom-color:#0072B2}',
        ':root[data-cvd-palette="okabe-ito"] th{border-bottom:2px solid #0072B2}',
        '@media print{:root[data-cvd-palette="okabe-ito"] body{color:#000;background:#fff}}'
      );
    }
    if (extraCss.length) out = out.replace('</style>', '\n' + extraCss.join('\n') + '</style>');
    return out;
  };

  var builder = null;
  var litCatalog = null;
  var SAFE_CLIP_DATA_URL_RE = /^data:audio\/(?:webm|ogg|mp4|mpeg|wav)(?:;[a-z0-9.=_-]+)*;base64,[A-Za-z0-9+/=]+$/i;
  var cbmAsyncClips = [];
  var cbmClipBlobUrl = '';

  // ==================== 18 GRADE 1-6 SEASONAL ORF BENCHMARK PASSAGES (FALL / WINTER / SPRING) ====================
  // Original Maine & diverse Lexile-calibrated passages with exact word counts and
  // Hasbrouck & Tindal (2017) 50th-percentile WCPM instructional reference targets.
  var HASBROUCK_TINDAL_50TH = Object.freeze({
    '1': Object.freeze({ Fall: 29, Winter: 29, Spring: 60 }),
    '2': Object.freeze({ Fall: 50, Winter: 84, Spring: 100 }),
    '3': Object.freeze({ Fall: 83, Winter: 97, Spring: 112 }),
    '4': Object.freeze({ Fall: 94, Winter: 120, Spring: 133 }),
    '5': Object.freeze({ Fall: 121, Winter: 133, Spring: 146 }),
    '6': Object.freeze({ Fall: 132, Winter: 145, Spring: 146 }),
  });

  function makeBenchmarkOrf(cfg) {
    var cleanText = String(cfg.text || '').replace(/\s+/g, ' ').trim();
    var words = cleanText ? cleanText.split(' ') : [];
    var targetWcpm = HASBROUCK_TINDAL_50TH[cfg.grade] ? HASBROUCK_TINDAL_50TH[cfg.grade][cfg.season] : null;
    return Object.freeze({
      id: cfg.id,
      grade: cfg.grade,
      form: cfg.form,
      season: cfg.season,
      level: cfg.level,
      lexile: cfg.lexile,
      title: cfg.title,
      wordCount: words.length,
      hasbrouckTindal50th: targetWcpm,
      text: cleanText,
      questions: cfg.questions || [],
    });
  }

  var BENCHMARK_ORF_PASSAGES = Object.freeze([
    // Grade 1 (Fall, Winter, Spring)
    makeBenchmarkOrf({
      id: 'orf-g1-fall', grade: '1', form: 'A', season: 'Fall', level: 'E', lexile: '220L',
      title: 'Red Apples in the Basket',
      text: 'Sam and Mia walk to the farm stand on a cool fall morning. They see big red apples in a brown wood box. Mia picks two round apples and puts them in a blue bag. Sam finds a small green apple with a stem on top. The farmer smiles and hands them a cup of warm cider. On the walk home, they see bright yellow leaves fall from a tall maple tree. At home, they wash the apples and share a crisp snack at the table.',
      questions: [
        { question: 'Where do Sam and Mia walk?', options: ['To the farm stand', 'To the library', 'To the beach', 'To the gym'], answer: 'To the farm stand' },
        { question: 'What does the farmer hand them?', options: ['A cup of warm cider', 'A loaf of bread', 'A jar of honey', 'A paper hat'], answer: 'A cup of warm cider' },
        { question: 'What do they do when they get home?', options: ['Wash and share the apples', 'Go right to sleep', 'Paint the table', 'Feed a pony'], answer: 'Wash and share the apples' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g1-winter', grade: '1', form: 'B', season: 'Winter', level: 'G', lexile: '290L',
      title: 'Boots in the Fresh Snow',
      text: 'Snow fell all night on Pine Street. In the morning, Leo puts on his thick mittens, warm hat, and tall boots. He steps outside and hears the white snow crunch under his feet. His sister Nora brings a flat red sled to the little hill by the park. They pull the sled up the path and slide down fast. Snow puffs up like soft clouds around their coats. When their cheeks turn pink from the cold wind, they walk back inside to warm their hands and sip hot soup.',
      questions: [
        { question: 'When did the snow fall?', options: ['All night', 'At noon', 'Last summer', 'After lunch'], answer: 'All night' },
        { question: 'What does Nora bring to the hill?', options: ['A flat red sled', 'A wooden shovel', 'A jump rope', 'A soccer ball'], answer: 'A flat red sled' },
        { question: 'What do Leo and Nora do when they go inside?', options: ['Warm their hands and sip hot soup', 'Take a bike ride', 'Water the lawn', 'Wash the sled'], answer: 'Warm their hands and sip hot soup' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g1-spring', grade: '1', form: 'C', season: 'Spring', level: 'I', lexile: '350L',
      title: 'Puddles After the Spring Rain',
      text: 'Warm spring rain tapped on the classroom window all morning. By lunch time, the gray clouds moved away and bright sun warmed the playground. Ava and Devon put on yellow boots and stepped outside to explore. Near the oak tree, a wide puddle held a clear picture of the blue sky. Devon folded a tiny boat from scrap paper and set it gently on the water. A light breeze pushed the paper boat across the puddle while two robins hopped along the wet grass looking for earthworms.',
      questions: [
        { question: 'What happened to the weather by lunch time?', options: ['Clouds moved away and the sun came out', 'Heavy snow began to fall', 'A thunderstorm started', 'The wind froze the puddle'], answer: 'Clouds moved away and the sun came out' },
        { question: 'What did Devon set on the puddle?', options: ['A tiny paper boat', 'A plastic duck', 'A maple leaf', 'A small stone'], answer: 'A tiny paper boat' },
        { question: 'What were the two robins looking for?', options: ['Earthworms', 'Pinecones', 'Seeds', 'Twigs'], answer: 'Earthworms' },
      ],
    }),

    // Grade 2 (Fall, Winter, Spring)
    makeBenchmarkOrf({
      id: 'orf-g2-fall', grade: '2', form: 'A', season: 'Fall', level: 'K', lexile: '420L',
      title: 'The Harbor Ferry to Peaks Island',
      text: 'Every Friday afternoon, Maya rides the green and white ferry across Casco Bay with her grandmother. Before the boat leaves the Portland dock, deckhands pull up the heavy ropes and blow one loud horn blast. Maya stands near the rail and watches white gulls glide beside the upper deck. In the distance, she spots red and green buoys bobbing in the dark blue waves. Her grandmother points out a lobster boat heading back toward the wharf with stacked wooden traps on its stern. Fifteen minutes later, the ferry slows smoothly beside the island pier. Maya carries her canvas tote down the ramp and waves to the captain before walking up the quiet lane.',
      questions: [
        { question: 'Where do Maya and her grandmother ride the ferry?', options: ['Across Casco Bay to Peaks Island', 'Up a mountain river', 'Across a frozen pond', 'To a train museum'], answer: 'Across Casco Bay to Peaks Island' },
        { question: 'What does the ferry crew do before leaving the dock?', options: ['Pull up heavy ropes and blow the horn', 'Drop an anchor in the bay', 'Paint the upper deck', 'Close the island pier'], answer: 'Pull up heavy ropes and blow the horn' },
        { question: 'How long does the ferry trip take?', options: ['Fifteen minutes', 'Two hours', 'Five minutes', 'One full day'], answer: 'Fifteen minutes' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g2-winter', grade: '2', form: 'B', season: 'Winter', level: 'L', lexile: '480L',
      title: 'Tracks Along the Cedar Trail',
      text: 'After a fresh January snowfall, Mr. Haddad took his second-year nature club out to the cedar woods behind the school. He asked each pair of students to carry a wooden ruler and a small clipboard. Near a fallen birch log, Omar noticed two neat rows of tiny prints leading toward a hollow stump. Next to them sat wide, fuzzy tracks that looked like miniature snowshoes. Mr. Haddad explained that snowshoe hares grow extra fur on their back feet in winter so they can hop across deep drifts without sinking. The students sketched the tracks carefully and measured the space between each leap. Back inside the warm hallway, they hung their drawings on a wildlife map for other classes to study.',
      questions: [
        { question: 'What tools did each pair of students carry?', options: ['A wooden ruler and a small clipboard', 'A compass and a lantern', 'A net and a bucket', 'Binoculars and a whistle'], answer: 'A wooden ruler and a small clipboard' },
        { question: 'How do snowshoe hares avoid sinking in deep snow?', options: ['They grow extra fur on their back feet', 'They fly between birch trees', 'They dig tunnels under roads', 'They sleep all winter'], answer: 'They grow extra fur on their back feet' },
        { question: 'What did the club do back inside the school?', options: ['Hung their drawings on a wildlife map', 'Built a birdhouse', 'Baked muffins', 'Measured the hallway'], answer: 'Hung their drawings on a wildlife map' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g2-spring', grade: '2', form: 'C', season: 'Spring', level: 'M', lexile: '540L',
      title: 'Buckets on the Sugar Maples',
      text: 'When March brings frosty nights and sunny afternoons, sap begins to flow inside Maine sugar maple trees. Hana visited her uncle’s sugarhouse on a muddy Saturday morning to watch how maple syrup is made. Out in the grove, silver metal buckets hung from tiny spouts tapped into thick gray trunks. Hana listened to the steady plink of clear, watery sap dripping into each pail. Later, her uncle poured the sap into a long flat pan over a glowing wood stove. Thick white steam drifted up through the roof vent as water boiled away. It takes about forty gallons of thin tree sap to make just one gallon of sweet amber syrup. Before Hana left, her uncle spooned warm syrup over clean snow for a chewy spring treat.',
      questions: [
        { question: 'What kind of weather starts the sap flowing in March?', options: ['Frosty nights and sunny afternoons', 'Hot humid evenings', 'Heavy August storms', 'Dry windy weeks'], answer: 'Frosty nights and sunny afternoons' },
        { question: 'About how much sap is needed to make one gallon of maple syrup?', options: ['Forty gallons', 'Four gallons', 'Ten gallons', 'Two hundred gallons'], answer: 'Forty gallons' },
        { question: 'How did Hana’s uncle make a spring treat?', options: ['Spooned warm syrup over clean snow', 'Mixed sap with orange juice', 'Baked maple cookies', 'Froze apples in a pail'], answer: 'Spooned warm syrup over clean snow' },
      ],
    }),

    // Grade 3 (Fall, Winter, Spring)
    makeBenchmarkOrf({
      id: 'orf-g3-fall', grade: '3', form: 'A', season: 'Fall', level: 'O', lexile: '580L',
      title: 'Harvesting Wild Maine Blueberries',
      text: 'Across the rolling barrens of Washington County, wild lowbush blueberries grow close to the rocky ground. Unlike tall garden bushes planted in neat rows, these native plants spread naturally across fields shaped by ancient glaciers thousands of years ago. Every August and early September, families and seasonal crews gather along the hills with curved metal rakes that look like wide combs. Workers sweep the rakes gently through the low stems so ripe dusty-blue berries roll into the back pocket while leaves stay behind. At the edge of the field, sorting machines blow away stray twigs and pack the fruit into clean wooden crates. Many of the berries are frozen within hours of picking to lock in their fresh flavor for winter pancakes, muffins, and school lunches across New England. Growers also mow or prune half their acreage each year so fresh shoots can rest and bloom strongly the following season.',
      questions: [
        { question: 'How do wild lowbush blueberries differ from garden blueberry bushes?', options: ['They grow close to the rocky ground and spread naturally', 'They grow on tall trees', 'They only grow indoors', 'They ripen in January'], answer: 'They grow close to the rocky ground and spread naturally' },
        { question: 'What tool do crews use to sweep berries off the low stems?', options: ['Curved metal rakes that look like wide combs', 'Long wooden ladders', 'Electric clippers', 'Glass jars'], answer: 'Curved metal rakes that look like wide combs' },
        { question: 'Why do growers mow or prune half their fields each year?', options: ['So fresh shoots can rest and bloom strongly the next season', 'To clear space for parking cars', 'To keep snow off the hills', 'To plant apple orchards'], answer: 'So fresh shoots can rest and bloom strongly the next season' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g3-winter', grade: '3', form: 'B', season: 'Winter', level: 'P', lexile: '640L',
      title: 'The Neighborhood Seed Library',
      text: 'In the middle of a freezing February week, the public library on Congress Street opened a wooden cabinet filled with tiny paper envelopes. Instead of books, every drawer held labeled packets of tomato, marigold, squash, and sweet pea seeds donated by local gardeners. Librarian Ms. Okafor invited students to borrow up to four packets for their home balconies or community garden plots. Each envelope listed planting depth, sunlight needs, and the number of days until sprouts appear. Borrowers do not pay a fee to check out seeds. Instead, gardeners who have a strong summer harvest are encouraged to dry a few seeds from their healthiest plants and return them in autumn. That simple cycle keeps heirloom varieties adapted to Maine’s short growing season circulating through the neighborhood. By April, the cabinet drawers were nearly empty, and children were lining sunny windowsills with recycled yogurt cups waiting for tiny green stems to push through the soil.',
      questions: [
        { question: 'What did the wooden cabinet at the library hold?', options: ['Labeled packets of vegetable and flower seeds', 'Old winter coats and mittens', 'Board games and puzzles', 'Postcards from other cities'], answer: 'Labeled packets of vegetable and flower seeds' },
        { question: 'How do borrowers help restock the seed library?', options: ['By drying and returning seeds from their healthiest summer plants', 'By paying a monthly fee', 'By bringing potted trees in winter', 'By donating library books'], answer: 'By drying and returning seeds from their healthiest summer plants' },
        { question: 'Why are returned local seeds especially useful?', options: ['They are adapted to Maine’s short growing season', 'They grow without any water', 'They bloom in freezing snow', 'They never need sunlight'], answer: 'They are adapted to Maine’s short growing season' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g3-spring', grade: '3', form: 'C', season: 'Spring', level: 'Q', lexile: '700L',
      title: 'Life Inside a Rocky Tide Pool',
      text: 'Twice every day along the Maine coast, the ocean retreats and reveals shallow pockets of seawater trapped inside granite ledges. At first glance, a tide pool looks calm and empty, yet crouching closely uncovers a busy neighborhood of hardy ocean creatures. Gray barnacles cement themselves tightly to stone walls and shut their trapdoors whenever dry air blows across the rocks. Beneath wet curtains of olive rockweed, periwinkle snails graze on microscopic algae while tiny green crabs dart under pebbles at the slightest shadow. Bright orange sea stars cling stubbornly to shaded crevices with hundreds of suction-tipped tube feet. Living between dry land and pounding waves requires remarkable toughness because water temperatures and salt levels can shift sharply within a single sunny afternoon. Young visitors learn to observe tide pools with gentle hands, turning over small stones slowly and placing them right back down so hidden animals stay cool until the incoming tide returns.',
      questions: [
        { question: 'How often does the retreating ocean uncover coastal tide pools?', options: ['Twice every day', 'Once every month', 'Only in winter', 'Once a week'], answer: 'Twice every day' },
        { question: 'How do sea stars hold onto granite crevices?', options: ['With hundreds of suction-tipped tube feet', 'By building mud nests', 'By swimming in circles', 'With wooden shells'], answer: 'With hundreds of suction-tipped tube feet' },
        { question: 'Why should visitors place turned stones gently back down?', options: ['So hidden animals stay cool until the tide returns', 'So waves cannot reach the beach', 'To dry out the seaweed faster', 'To trap crabs inside'], answer: 'So hidden animals stay cool until the tide returns' },
      ],
    }),

    // Grade 4 (Fall, Winter, Spring)
    makeBenchmarkOrf({
      id: 'orf-g4-fall', grade: '4', form: 'A', season: 'Fall', level: 'R', lexile: '740L',
      title: 'How the Presumpscot River Opened Again',
      text: 'For nearly two hundred years, concrete and timber dams stretched across rivers throughout southern Maine to power lumber mills and paper factories. While those dams supplied steady energy for early towns, they also blocked millions of migrating sea-run fish from reaching their traditional upstream spawning lakes. Every spring, silvery river herring called alewives crowded beneath tall stone walls unable to swim farther inland. Starting in the early two thousands, engineers, river conservationists, and local towns began removing outdated dams and installing stepped fishways around working stations. Within just a few seasons after the barriers came down along the Presumpscot River, volunteer counters leaning over wooden walkways recorded tens of thousands of alewives surging upstream in shimmering silver ribbons. The returning fish brought fresh life to the entire watershed. Ospreys, bald eagles, snapping turtles, and coastal cod all rely on river herring for food during spring and summer. Students who once saw a quiet, empty stream behind their neighborhood now gather every May to count migrating fish and watch a centuries-old natural highway flow freely once more.',
      questions: [
        { question: 'Why were dams originally built across southern Maine rivers?', options: ['To power lumber mills and paper factories', 'To create ice skating rinks', 'To block ocean tides', 'To store drinking water for ships'], answer: 'To power lumber mills and paper factories' },
        { question: 'What happened after outdated dams were removed and fishways added?', options: ['Tens of thousands of alewives returned upstream', 'The river dried up in summer', 'Ospreys left the watershed', 'Volunteer counters stopped visiting'], answer: 'Tens of thousands of alewives returned upstream' },
        { question: 'Which animals benefit from the return of river herring?', options: ['Ospreys, bald eagles, snapping turtles, and coastal cod', 'Polar bears and penguins', 'Desert lizards and hawks', 'Moose and porcupines only'], answer: 'Ospreys, bald eagles, snapping turtles, and coastal cod' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g4-winter', grade: '4', form: 'B', season: 'Winter', level: 'S', lexile: '790L',
      title: 'Crafting Birchbark Canoes on the Penobscot',
      text: 'Long before roads crossed northern New England, Wabanaki craftspeople engineered one of the lightest and fastest river vessels ever built: the birchbark canoe. Using materials gathered directly from surrounding forests, builders selected tall paper birch trees with smooth, flexible outer bark free of deep knots. They split slender white cedar strips to form the inner ribs and gunwales, steaming the wood over hot stones so each curve bent cleanly without snapping. Instead of iron nails, which would split thin bark and add heavy weight, builders sewed seams tightly using boiled spruce roots soaked until pliable like leather laces. Finally, they sealed every stitch with warm pine pitch blended with wood ash to create a waterproof shell. A finished canoe weighed little enough for a single traveler to lift onto their shoulders and carry around rocky rapids, yet it could glide smoothly through shallow streams carrying several people and supplies. Today, master Wabanaki artists continue teaching apprentices how to read forest trees, harvest respectfully, and keep centuries of river engineering thriving along the Penobscot.',
      questions: [
        { question: 'What material did canoe builders use to sew birchbark seams tightly?', options: ['Boiled spruce roots', 'Copper wire', 'Cotton string', 'Iron nails'], answer: 'Boiled spruce roots' },
        { question: 'Why was warm pine pitch blended with wood ash applied to the stitches?', options: ['To seal seams and create a waterproof shell', 'To paint bright stripes on the bow', 'To make the canoe heavier', 'To attract river fish'], answer: 'To seal seams and create a waterproof shell' },
        { question: 'What major advantage did the canoe’s light weight give travelers?', options: ['One traveler could carry it around rocky rapids', 'It could sail across deep oceans in storms', 'It required no paddles', 'It never needed repairs'], answer: 'One traveler could carry it around rocky rapids' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g4-spring', grade: '4', form: 'C', season: 'Spring', level: 'S', lexile: '840L',
      title: 'Rain Gardens That Protect City Streams',
      text: 'When a heavy spring thunderstorm sweeps across a neighborhood paved with driveways, rooftops, and wide streets, rainwater has nowhere to soak into the ground. Instead, fast-moving runoff races down gutters, picking up motor oil, road salt, and loose grit before pouring straight into storm drains that empty into nearby streams and bays. To slow that rush of polluted water, students and city planners are installing shallow planted basins called rain gardens beside school parking lots and sidewalks. A rain garden is not a permanent pond; its layered bed of sandy soil, compost, and deep-rooted native plants absorbs storm surges within twenty-four to forty-eight hours. As rainwater filters downward through the roots of blue flag iris, switchgrass, and milkweed, soil microbes break down oil droplets and trap fine sediment naturally. Because water drains quickly, mosquitoes do not have enough standing water to breed. Meanwhile, neighborhoods gain colorful patches of flowers that support native bees and keep local creeks noticeably cleaner after every downpour.',
      questions: [
        { question: 'Why does rainwater race down gutters in paved neighborhoods?', options: ['Paved surfaces prevent water from soaking into the ground', 'City trees push rain away', 'Storm drains pull water uphill', 'Sidewalks absorb all the rainfall'], answer: 'Paved surfaces prevent water from soaking into the ground' },
        { question: 'How quickly does a properly built rain garden absorb storm water?', options: ['Within twenty-four to forty-eight hours', 'After three full weeks', 'Only during winter snowmelt', 'Within five seconds'], answer: 'Within twenty-four to forty-eight hours' },
        { question: 'How do rain gardens help clean storm runoff?', options: ['Deep roots and soil microbes filter oil and trap sediment', 'Metal pumps boil the water', 'Plastic covers block rain from landing', 'Salt dissolves all the grit'], answer: 'Deep roots and soil microbes filter oil and trap sediment' },
      ],
    }),

    // Grade 5 (Fall, Winter, Spring)
    makeBenchmarkOrf({
      id: 'orf-g5-fall', grade: '5', form: 'A', season: 'Fall', level: 'T', lexile: '860L',
      title: 'Beacons of Granite: How Fresnel Lenses Guided Ships',
      text: 'Before radar and satellite navigation existed, captains steering cargo schooners along Maine’s jagged coastline relied on lighthouses perched on wave-swept islands and rocky headlands. Early nineteenth-century lighthouses burned whale oil or lard lamps backed by curved brass mirrors, yet much of that glow scattered harmlessly into the sky or down onto the rocks below. In 1822, French physicist Augustin-Jean Fresnel unveiled a remarkable glass assembly built like a giant crystal beehive. Instead of using one thick, heavy slab of glass, Fresnel arranged concentric rings of angled glass prisms around a central magnifying bull’s-eye. Every angled prism bent stray rays of light into a single narrow, horizontal beam visible nearly twenty miles across dark ocean water. Lighthouse keepers wound clockwork weights every few hours so heavy bronze chariots rotated the lens steadily on brass rollers, giving each coastal station its own signature flash pattern. Mariners consulting nautical charts could tell Portland Head Light apart from Seguin Island simply by timing the seconds between bright flashes. Although automated LED beacons have replaced oil flames today, several original Fresnel lenses still gleam in Maine museums as monuments to precision optics.',
      questions: [
        { question: 'What problem did early mirror-backed lighthouse lamps have?', options: ['Much of their light scattered into the sky or onto rocks below', 'They could only shine during daylight hours', 'They were too bright for mariners to see', 'They worked only on calm freshwater lakes'], answer: 'Much of their light scattered into the sky or onto rocks below' },
        { question: 'How did Fresnel’s prism rings improve lighthouse visibility?', options: ['They bent stray rays into one focused horizontal beam', 'They burned twice as much whale oil', 'They floated directly on the waves', 'They sent radio signals to ships'], answer: 'They bent stray rays into one focused horizontal beam' },
        { question: 'How could sailors tell one coastal lighthouse from another at night?', options: ['By timing each station’s unique flash pattern', 'By listening for different bells', 'By measuring the height of the waves', 'By checking the color of the tower'], answer: 'By timing each station’s unique flash pattern' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g5-winter', grade: '5', form: 'B', season: 'Winter', level: 'U', lexile: '910L',
      title: 'Testing Bridge Trusses in the Robotics Lab',
      text: 'Every January, fifth-year STEM teams across the district compete to build the strongest model bridge using nothing more than twenty basswood sticks and white wood glue. At the start of the unit, most teams instinctively glue beams into wide rectangular frames because squares look neat and familiar. Yet when students place a test bucket of dry sand on the center deck, rectangular frames quickly tilt sideways and snap at the joints. After studying real steel railroad spans, teams notice a repeating geometric secret: triangles. Unlike a four-sided rectangle, which can lean into a parallelogram under pressure, a triangle cannot change shape unless one of its sides actually stretches or breaks. By dividing their bridge sides into connected triangular trusses, students distribute the downward pull of the sand evenly across compression members along the top chord and tension members along the bottom. During load testing, teams record total mass held divided by bridge weight to calculate structural efficiency. Often a carefully triangulated truss weighing less than forty grams supports more than ten kilograms of sand, proving that smart geometry outperforms sheer bulk.',
      questions: [
        { question: 'Why do rectangular model bridge frames fail early under load?', options: ['Four-sided shapes can lean sideways and snap at the joints', 'Basswood sticks cannot be glued at right angles', 'Dry sand slips through square openings', 'Glue dries too slowly on wide frames'], answer: 'Four-sided shapes can lean sideways and snap at the joints' },
        { question: 'Why are triangles effective in bridge trusses?', options: ['They resist changing shape unless a side stretches or breaks', 'They require no glue at the corners', 'They weigh half as much as single sticks', 'They bend smoothly like rubber bands'], answer: 'They resist changing shape unless a side stretches or breaks' },
        { question: 'How do teams calculate structural efficiency?', options: ['By dividing total mass held by the bridge’s own weight', 'By counting the number of sticks left over', 'By measuring the bridge height in centimeters', 'By timing how fast the sand pours'], answer: 'By dividing total mass held by the bridge’s own weight' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g5-spring', grade: '5', form: 'C', season: 'Spring', level: 'V', lexile: '950L',
      title: 'From Potato Barns to Solar Microgrids in Aroostook',
      text: 'Far in northern Maine, Aroostook County’s wide rolling fields have long produced one of the largest potato harvests in the United States. Keeping millions of pounds of tubers crisp and fresh from October until spring requires insulated storage barns equipped with powerful ventilation fans and steady climate controls. For decades, rural farms faced unpredictable electricity bills whenever winter storms damaged long transmission lines stretching across forested miles. In recent years, agricultural cooperatives have started pairing hillside solar arrays and modern battery banks directly with cold-storage warehouses. Although winter days in northern Maine are short, crisp cold air actually improves solar panel efficiency, and bright sunlight bouncing off clean snowfields boosts light hitting bifacial glass panels from both sides. Stored daytime electricity helps run barn fans during peak evening rates and keeps backup power available if ice weighs down distant utility poles. Students touring these upgraded farms discover that modern agriculture blends soil science, electrical engineering, and careful energy accounting to keep rural towns thriving through every season.',
      questions: [
        { question: 'Why do Aroostook potato barns need reliable electricity all winter?', options: ['To run ventilation fans and climate controls that keep tubers fresh', 'To heat outdoor fields for winter planting', 'To run irrigation sprinklers in January', 'To freeze potatoes solid'], answer: 'To run ventilation fans and climate controls that keep tubers fresh' },
        { question: 'How does clean snow actually help bifacial solar panels?', options: ['Sunlight bounces off bright snow onto both sides of the panels', 'Snow melts into fuel for batteries', 'Snow blocks cold air from touching the glass', 'Snow doubles the length of winter days'], answer: 'Sunlight bounces off bright snow onto both sides of the panels' },
        { question: 'What extra benefit do battery banks provide during winter ice storms?', options: ['Backup power when distant utility lines are damaged', 'Automatic snow plowing around the barn', 'Faster potato harvesting in spring', 'Higher utility peak rates'], answer: 'Backup power when distant utility lines are damaged' },
      ],
    }),

    // Grade 6 (Fall, Winter, Spring)
    makeBenchmarkOrf({
      id: 'orf-g6-fall', grade: '6', form: 'A', season: 'Fall', level: 'W', lexile: '970L',
      title: 'Reading Ocean Temperatures with Autonomous Gliders',
      text: 'Stretching from Cape Cod to Nova Scotia, the Gulf of Maine warms faster than most other ocean basins on Earth because shifting deep-water currents bring warmer Atlantic water through the Northeast Channel while cold Arctic inflows taper off. Traditional research ships can measure temperature and salinity only along narrow paths during costly multi-week voyages, leaving vast seasonal gaps in scientists’ records. To gather continuous data even during fierce November gales, oceanographers now launch sleek, yellow underwater gliders shaped like six-foot winged torpedoes. Instead of spinning noisy propellers that drain batteries quickly, a glider moves by pumping a few ounces of oil in and out of an external bladder, changing its buoyancy just enough to sink slowly downward and then glide upward in a gentle sawtooth pattern. Fixed wings convert vertical motion into steady forward travel, allowing a single battery pack to power months of silent underwater patrols. Every few hours, the glider surfaces briefly, lifts its tail antenna above the swell, and transmits temperature, depth, and chlorophyll measurements to coastal labs. Scientists and fishing communities examine those profiles together to track shifting habitats for northern shrimp, Atlantic cod, and endangered right whales.',
      questions: [
        { question: 'How does an autonomous ocean glider propel itself without spinning propellers?', options: ['By shifting buoyancy with oil and gliding forward on fixed wings', 'By burning diesel fuel near the surface', 'By riding ocean currents without steering', 'By pulling itself along seafloor cables'], answer: 'By shifting buoyancy with oil and gliding forward on fixed wings' },
        { question: 'What advantage do gliders offer over traditional research ships?', options: ['They gather continuous seasonal data even during severe storms', 'They carry entire laboratory crews underwater', 'They travel faster than airplanes', 'They warm the Northeast Channel'], answer: 'They gather continuous seasonal data even during severe storms' },
        { question: 'How do coastal labs receive measurements from a glider at sea?', options: ['The glider surfaces briefly and transmits data through its tail antenna', 'Divers swim out each week to collect paper logs', 'Fishing boats haul the glider aboard every afternoon', 'Undersea cables connect every glider to shore'], answer: 'The glider surfaces briefly and transmits data through its tail antenna' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g6-winter', grade: '6', form: 'B', season: 'Winter', level: 'X', lexile: '1010L',
      title: 'How the 1938 Hurricane Reshaped New England Forests',
      text: 'On the afternoon of September 21, 1938, a fast-moving hurricane roared northward up the Atlantic seaboard with almost no modern satellite warning, striking New England at nearly sixty miles per hour. While coastal towns bore catastrophic storm surges, inland forests across Massachusetts, New Hampshire, and southern Maine experienced an equally dramatic transformation. Saturated autumn soils could not anchor tall white pines and old-growth hemlocks against gusts exceeding one hundred miles per hour. Within six hours, the storm toppled an estimated two billion board feet of standing timber, tangling rural roads and filling hillsides with dry fallen trunks that posed an enormous wildfire hazard. In response, the United States Forest Service organized one of the largest timber salvage operations in American history, employing thousands of local loggers to mill downed trunks and store logs in freshwater ponds where water kept beetles and rot away until sawmills could process them. Ecologists studying permanent forest plots in the decades since discovered something unexpected: the sunlit gaps opened by fallen pines allowed shade-intolerant oaks, birches, and red maples to flourish. Today’s diverse hardwood canopy across much of New England stands as a living reminder of how sudden natural disturbances reshape ecosystems across generations.',
      questions: [
        { question: 'Why did inland trees topple so easily during the 1938 hurricane?', options: ['Saturated autumn soils could not anchor tall trees against hurricane gusts', 'A severe drought had killed all the pines earlier', 'Loggers had cut half the roots beforehand', 'Snow weighed down the branches'], answer: 'Saturated autumn soils could not anchor tall trees against hurricane gusts' },
        { question: 'Why were salvaged logs stored in freshwater ponds before milling?', options: ['Water kept beetles and rot away until sawmills could process them', 'Ponds froze the logs into solid ice', 'Water dyed the timber darker brown', 'Ponds floated the logs straight to Europe'], answer: 'Water kept beetles and rot away until sawmills could process them' },
        { question: 'How did the sunlit openings created by the storm change forest ecology?', options: ['They allowed oaks, birches, and red maples to flourish', 'They turned New England into a treeless desert', 'They prevented any new seedlings from growing', 'They caused hemlocks to double in height overnight'], answer: 'They allowed oaks, birches, and red maples to flourish' },
      ],
    }),
    makeBenchmarkOrf({
      id: 'orf-g6-spring', grade: '6', form: 'C', season: 'Spring', level: 'Y', lexile: '1050L',
      title: 'Restoring Dark Skies Over Maine’s North Woods',
      text: 'Drive two hours north of Bangor after sunset and the familiar orange dome of city streetlamps gradually fades until the Milky Way arches crisply from horizon to horizon. In 2020, the Katahdin Woods and Waters National Monument earned recognition as an International Dark Sky Sanctuary, joining only a handful of protected regions worldwide where artificial light pollution remains extraordinarily low. Astronomers are not the only ones working to preserve natural darkness. Biologists studying nocturnal ecosystems have documented that glaring, unshielded blue-white streetlights disorient migrating songbirds, pull nocturnal moths away from native wildflowers they pollinate, and disrupt sleep hormones in both wildlife and humans. Fortunately, reducing light pollution does not require turning towns completely dark. Municipal engineers across Maine are replacing globe-shaped fixtures with full-cutoff LED lamps that aim warm amber light strictly downward onto sidewalks and crosswalks rather than spilling glare into bedroom windows or the night sky. Towns that adopt shielded fixtures often trim municipal electric bills while improving pedestrian visibility by eliminating harsh shadows. By balancing practical evening illumination with thoughtful fixture design, rural and coastal communities demonstrate that modern towns can keep streets welcoming while keeping starlight visible for future generations.',
      questions: [
        { question: 'How does unshielded blue-white artificial light affect wildlife?', options: ['It disorients migrating songbirds and draws nocturnal moths away from wildflowers', 'It helps songbirds navigate faster at night', 'It increases daytime rainfall over northern Maine', 'It makes tree bark grow thicker'], answer: 'It disorients migrating songbirds and draws nocturnal moths away from wildflowers' },
        { question: 'How do full-cutoff fixtures reduce light pollution without leaving streets dark?', options: ['They aim warm light strictly downward onto sidewalks and crosswalks', 'They shut off every town streetlight at sunset', 'They shine spotlights straight into the clouds', 'They use mirrors to bounce light into windows'], answer: 'They aim warm light strictly downward onto sidewalks and crosswalks' },
        { question: 'What practical benefit do towns often gain from shielded LED fixtures?', options: ['Lower electric bills and clearer visibility with less glare', 'Twice as many power lines needed', 'Brighter orange sky domes', 'Higher maintenance costs each month'], answer: 'Lower electric bills and clearer visibility with less glare' },
      ],
    }),
  ]);

  function getMergedLitBanks() {
    var baseOrf = (typeof window !== 'undefined' && window.ORF_SCREENING_PASSAGES && typeof window.ORF_SCREENING_PASSAGES === 'object')
      ? window.ORF_SCREENING_PASSAGES
      : {};
    var mergedOrf = Object.create(null);
    Object.keys(baseOrf).forEach(function (gKey) {
      var gObj = baseOrf[gKey];
      if (!gObj || typeof gObj !== 'object') return;
      mergedOrf[gKey] = Object.assign({}, gObj);
    });
    BENCHMARK_ORF_PASSAGES.forEach(function (p) {
      if (!mergedOrf[p.grade]) mergedOrf[p.grade] = {};
      mergedOrf[p.grade][p.form] = [{
        id: p.id,
        grade: p.grade,
        season: p.season,
        level: p.level,
        lexile: p.lexile,
        title: p.title,
        wordCount: p.wordCount,
        hasbrouckTindal50th: p.hasbrouckTindal50th,
        text: p.text,
        questions: p.questions,
      }];
    });
    return {
      NWF_PROBE_BANKS: typeof window !== 'undefined' ? window.NWF_PROBE_BANKS : undefined,
      LNF_PROBE_BANKS: typeof window !== 'undefined' ? window.LNF_PROBE_BANKS : undefined,
      RAN_PROBE_BANKS: typeof window !== 'undefined' ? window.RAN_PROBE_BANKS : undefined,
      ORF_SCREENING_PASSAGES: mergedOrf,
    };
  }

  function findBenchmarkPassage(grade, form) {
    var g = String(grade || '').trim();
    var f = String(form || '').trim().toUpperCase();
    for (var i = 0; i < BENCHMARK_ORF_PASSAGES.length; i += 1) {
      if (BENCHMARK_ORF_PASSAGES[i].grade === g && BENCHMARK_ORF_PASSAGES[i].form === f) {
        return BENCHMARK_ORF_PASSAGES[i];
      }
    }
    return null;
  }

  function buildBenchmarkReference(bm) {
    if (!bm || !bm.hasbrouckTindal50th) return null;
    return {
      source: 'Hasbrouck & Tindal (2017) 50th pct',
      grade: bm.grade,
      season: bm.season,
      wcpm: bm.hasbrouckTindal50th,
      lexile: bm.lexile,
      label: 'Instructional reference \u2014 not a screening cutoff',
      displayText: 'Instructional reference (Hasbrouck & Tindal 50th pct, Grade ' + bm.grade + ' ' + bm.season + ', ' + bm.lexile + '): ~' + bm.hasbrouckTindal50th + ' WCPM \u2014 not a screening cutoff',
    };
  }

  // ==================== PRIVATE IN-MEMORY VOICE RECORDER (ZERO UPLOAD / ZERO STORAGE) ====================
  var recState = {
    enabled: false,
    recording: false,
    stream: null,
    recorder: null,
    chunks: [],
    blobUrl: '',
    mimeType: '',
    lastClearReason: '',
    revokedCount: 0,
    stoppedTracksCount: 0,
    unavailableReason: '',
  };

  function isMicRecorderSupported() {
    return !!(
      typeof window !== 'undefined' &&
      typeof window.MediaRecorder === 'function' &&
      window.navigator &&
      window.navigator.mediaDevices &&
      typeof window.navigator.mediaDevices.getUserMedia === 'function'
    );
  }

  function setRecStatus(msg) {
    var node = $('lit-cbm-rec-status');
    if (!node) return;
    node.textContent = String(msg || '');
    node.hidden = !msg;
  }

  function stopStreamTracksOnly() {
    if (recState.stream && typeof recState.stream.getTracks === 'function') {
      try {
        recState.stream.getTracks().forEach(function (track) {
          if (track && typeof track.stop === 'function') {
            try { track.stop(); recState.stoppedTracksCount += 1; } catch (_) {}
          }
        });
      } catch (_) {}
    }
    recState.stream = null;
  }

  function getUdlPlaybackRate() {
    var api = typeof window !== 'undefined' ? window.AlloPacketUdl : null;
    if (api && typeof api.getPlaybackRate === 'function') {
      var r = Number(api.getPlaybackRate());
      if (isFinite(r) && r > 0 && r < 1) return r;
    }
    var rootEl = doc && doc.documentElement;
    return (rootEl && rootEl.getAttribute('data-udl-slow') === '1') ? 0.85 : 1;
  }

  function applyUdlAudioRate(audioEl) {
    if (!audioEl) return;
    var rate = getUdlPlaybackRate();
    try {
      audioEl.defaultPlaybackRate = rate;
      audioEl.playbackRate = rate;
      if ('preservesPitch' in audioEl) audioEl.preservesPitch = true;
      else if ('webkitPreservesPitch' in audioEl) audioEl.webkitPreservesPitch = true;
    } catch (_) {}
  }

  function bindUdlAudioRate(audioEl) {
    if (!audioEl || audioEl.getAttribute('data-udl-rate-bound') === '1') return;
    audioEl.setAttribute('data-udl-rate-bound', '1');
    audioEl.addEventListener('play', function () {
      var btn = audioEl.id === 'lit-cbm-model-audio' ? $('lit-cbm-model-rate') : null;
      if (btn && btn.getAttribute('aria-pressed') === 'true') {
        try {
          audioEl.defaultPlaybackRate = 0.85;
          audioEl.playbackRate = 0.85;
          if ('preservesPitch' in audioEl) audioEl.preservesPitch = true;
        } catch (_) {}
        return;
      }
      applyUdlAudioRate(audioEl);
    });
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('alloflow-udl-change', function () {
        applyUdlAudioRate(audioEl);
        if (audioEl.id === 'lit-cbm-model-audio' && $('lit-cbm-model-rate')) {
          $('lit-cbm-model-rate').setAttribute('aria-pressed', getUdlPlaybackRate() < 1 ? 'true' : 'false');
        }
      });
    }
    applyUdlAudioRate(audioEl);
  }

  function syncRecorderUi() {
    var panel = $('lit-cbm-recorder-panel');
    var startBtn = $('lit-cbm-rec-start');
    var stopBtn = $('lit-cbm-rec-stop');
    var againBtn = $('lit-cbm-rec-again');
    var clearBtn = $('lit-cbm-rec-clear');
    var audioEl = $('lit-cbm-rec-audio');
    var hasClip = !!recState.blobUrl;
    var showPanel = !!(recState.enabled || recState.recording || hasClip);
    if (panel) panel.hidden = !showPanel;
    if (startBtn) startBtn.hidden = !(recState.enabled && !recState.recording && !hasClip);
    if (stopBtn) stopBtn.hidden = !recState.recording;
    if (againBtn) againBtn.hidden = !(hasClip && !recState.recording);
    if (clearBtn) clearBtn.hidden = !(hasClip || recState.recording);
    if (audioEl) {
      audioEl.hidden = !hasClip;
      bindUdlAudioRate(audioEl);
      if (hasClip && audioEl.src !== recState.blobUrl) {
        audioEl.src = recState.blobUrl;
        applyUdlAudioRate(audioEl);
      } else if (hasClip) {
        applyUdlAudioRate(audioEl);
      } else if (!hasClip) {
        try { if (typeof audioEl.pause === 'function') audioEl.pause(); } catch (_) {}
        try { audioEl.removeAttribute('src'); } catch (_) {}
        try { if (typeof audioEl.load === 'function') audioEl.load(); } catch (_) {}
      }
    }
  }

  function clearCbmRecording(reason) {
    var hadAnything = !!(recState.recording || recState.recorder || recState.stream || recState.blobUrl || recState.chunks.length);
    var activeRec = recState.recorder;
    recState.recorder = null;
    recState.recording = false;
    if (activeRec) {
      try { activeRec.ondataavailable = null; } catch (_) {}
      try { activeRec.onstop = null; } catch (_) {}
      try { activeRec.onerror = null; } catch (_) {}
      try {
        if (activeRec.state !== 'inactive' && typeof activeRec.stop === 'function') {
          activeRec.stop();
        }
      } catch (_) {}
    }
    stopStreamTracksOnly();
    if (recState.blobUrl) {
      var oldUrl = recState.blobUrl;
      recState.blobUrl = '';
      if (typeof window !== 'undefined' && window.URL && typeof window.URL.revokeObjectURL === 'function') {
        try {
          window.URL.revokeObjectURL(oldUrl);
          recState.revokedCount += 1;
        } catch (_) {}
      }
    }
    recState.chunks = [];
    recState.mimeType = '';
    if (reason) recState.lastClearReason = String(reason);
    syncRecorderUi();
    if (hadAnything && reason) {
      var labelMap = {
        clear: 'In-memory audio cleared and released.',
        reset: 'Timer reset: in-memory audio cleared.',
        passage: 'New passage selected: previous in-memory audio cleared.',
        record_again: 'Previous in-memory audio cleared for new take.',
        pagehide: 'Leaving page: in-memory audio cleared.',
        visibilitychange: 'Tab hidden: in-memory audio automatically cleared for privacy.',
        toggle_off: 'In-memory recording turned off and cleared.',
        next_student: 'Next Student reset: in-memory audio cleared and released.',
      };
      if (has(labelMap, reason)) setRecStatus(labelMap[reason]);
    }
  }

  function stopCbmRecording(keepPlayback) {
    if (!recState.recording && !recState.recorder) {
      stopStreamTracksOnly();
      syncRecorderUi();
      return;
    }
    var activeRec = recState.recorder;
    recState.recording = false;
    if (!keepPlayback) {
      clearCbmRecording('clear');
      return;
    }
    if (activeRec && activeRec.state !== 'inactive' && typeof activeRec.stop === 'function') {
      try {
        activeRec.stop();
      } catch (_) {
        stopStreamTracksOnly();
        recState.recorder = null;
        syncRecorderUi();
      }
    } else {
      stopStreamTracksOnly();
      recState.recorder = null;
      syncRecorderUi();
    }
  }

  function startCbmRecording(reason) {
    if (!isMicRecorderSupported()) {
      recState.unavailableReason = 'unsupported';
      setRecStatus('Microphone recording is unavailable in this browser. Live WCPM timer and tap scoring continue normally.');
      syncRecorderUi();
      return Promise.resolve(false);
    }
    // Always purge any prior recording before starting a new take
    clearCbmRecording(reason || 'record_again');
    recState.unavailableReason = '';
    setRecStatus('Requesting local microphone access (in-memory only)...');
    try {
      return Promise.resolve(window.navigator.mediaDevices.getUserMedia({ audio: true }))
        .then(function (stream) {
          if (!recState.enabled) {
            if (stream && typeof stream.getTracks === 'function') {
              stream.getTracks().forEach(function (t) { try { t.stop(); recState.stoppedTracksCount += 1; } catch (_) {} });
            }
            return false;
          }
          recState.stream = stream;
          recState.chunks = [];
          var mime = '';
          if (typeof window.MediaRecorder.isTypeSupported === 'function') {
            if (window.MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) mime = 'audio/webm;codecs=opus';
            else if (window.MediaRecorder.isTypeSupported('audio/webm')) mime = 'audio/webm';
            else if (window.MediaRecorder.isTypeSupported('audio/mp4')) mime = 'audio/mp4';
          }
          recState.mimeType = mime;
          var recorder = mime ? new window.MediaRecorder(stream, { mimeType: mime }) : new window.MediaRecorder(stream);
          recState.recorder = recorder;
          recState.recording = true;
          recorder.ondataavailable = function (ev) {
            if (ev && ev.data && (ev.data.size == null || ev.data.size > 0)) {
              recState.chunks.push(ev.data);
            }
          };
          recorder.onerror = function () {
            clearCbmRecording('error');
            setRecStatus('Microphone recording stopped unexpectedly. Live WCPM scoring continues normally.');
          };
          recorder.onstop = function () {
            var chunksSnap = recState.chunks.slice();
            var finalMime = recState.mimeType || (recorder && recorder.mimeType) || 'audio/webm';
            recState.recording = false;
            recState.recorder = null;
            stopStreamTracksOnly();
            if (!recState.enabled) {
              recState.chunks = [];
              syncRecorderUi();
              return;
            }
            if (chunksSnap.length && typeof window !== 'undefined' && typeof window.Blob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
              try {
                var blob = new window.Blob(chunksSnap, { type: finalMime });
                recState.blobUrl = window.URL.createObjectURL(blob);
                setRecStatus('In-memory reading clip ready for local replay (zero upload, zero storage). Click Clear Recording or Reset when done.');
              } catch (_) {
                setRecStatus('Recording finished, but local audio playback could not be created.');
              }
            } else {
              setRecStatus('Recording stopped (no audio captured).');
            }
            recState.chunks = [];
            syncRecorderUi();
          };
          recorder.start();
          setRecStatus('Recording in tab memory only (zero upload, zero storage). Press Pause, Stop, or Stop Mic to replay.');
          syncRecorderUi();
          return true;
        })
        .catch(function (err) {
          stopStreamTracksOnly();
          recState.recording = false;
          recState.recorder = null;
          recState.unavailableReason = (err && err.name) ? String(err.name) : 'denied';
          setRecStatus('Microphone permission was declined or unavailable. Live WCPM timer and tap scoring continue without audio.');
          syncRecorderUi();
          return false;
        });
    } catch (_) {
      stopStreamTracksOnly();
      recState.recording = false;
      recState.unavailableReason = 'error';
      setRecStatus('Microphone recording could not start on this device. Live WCPM scoring continues normally.');
      syncRecorderUi();
      return Promise.resolve(false);
    }
  }

  function onMicToggleChange() {
    var box = $('f-lit-record-mic');
    recState.enabled = !!(box && box.checked);
    if (!recState.enabled) {
      clearCbmRecording('toggle_off');
      return;
    }
    if (!isMicRecorderSupported()) {
      recState.unavailableReason = 'unsupported';
      setRecStatus('Microphone recording is unavailable in this browser. Live WCPM timer and tap scoring continue normally.');
      syncRecorderUi();
      return;
    }
    setRecStatus('In-memory recording armed: audio records automatically when you press Start (zero upload, zero storage; auto-clears on Reset, New Passage, or tab switch).');
    syncRecorderUi();
  }

  function onVisibilityPurge() {
    if (doc.hidden || doc.visibilityState === 'hidden') {
      if (recState.recording || recState.blobUrl || recState.stream) {
        clearCbmRecording('visibilitychange');
      }
    }
  }
  var litLive = {
    formData: null,
    missedMap: Object.create(null),
    lastAttemptedIndex: -1,
    mode: 'sub',
    running: false,
    elapsedSec: 0,
    hesitationSec: 0,
    undoStack: [],
    timerId: 0,
    saved: true,
  };
  function hasUnsavedLitWork() {
    if (litLive.saved) return false;
    return !!(litLive.running || litLive.elapsedSec > 0 || litLive.lastAttemptedIndex >= 0 || Object.keys(litLive.missedMap).length > 0);
  }

  var ORF_MODES = [
    ['sub', 'Sub'],
    ['om', 'Om'],
    ['ins', 'Ins'],
    ['told', 'Told'],
    ['sc', 'SC'],
    ['last', 'Set Last Word'],
  ];
  var NWF_MODES = [
    ['missed', 'Whole Word Missed'],
    ['partial', 'Partial CLS'],
    ['wwr', 'WWR'],
    ['last', 'Set Last Item'],
  ];
  var GRID_MODES = [
    ['missed', 'Flag Missed'],
    ['last', 'Set Last Item'],
  ];
  var MISCUE_BADGES = { sub: 'Sub', om: 'Om', ins: 'Ins', told: 'Told', sc: 'SC', missed: 'Missed', wwr: 'WWR' };

  function downloadUrl(url, filename) {
    var a = doc.createElement('a');
    a.href = url;
    a.download = filename;
    try {
      doc.body.appendChild(a);
      a.click();
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
    }
  }

  function isSrQuiet() {
    try {
      if (window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) {
        return true;
      }
      var docEl = doc && doc.documentElement;
      if (docEl && docEl.dataset && (docEl.dataset.udlSrQuiet === '1' || docEl.dataset.alloSrQuiet === '1')) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function playLitEndChime() {
    var muteBox = $('f-lit-mute');
    if (muteBox && muteBox.checked) return;
    if (isSrQuiet()) return;
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var now = ctx.currentTime || 0;
      var tone = function (freq, startOffset, dur) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.08, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur);
      };
      tone(660, 0, 0.16);
      tone(880, 0.18, 0.24);
      if (typeof ctx.close === 'function') window.setTimeout(function () { try { ctx.close(); } catch (_) {} }, 600);
    } catch (_) {}
  }

  function clearLitHesitation() {
    litLive.hesitationSec = 0;
    setText('lit-cbm-hesitation', '');
    show('lit-cbm-hesitation', false);
  }
  function clearLitTimerAlert() {
    setText('lit-cbm-timer-alert', '');
    show('lit-cbm-timer-alert', false);
  }
  function syncLitUndoButton() {
    var btn = $('lit-cbm-undo');
    if (btn) btn.disabled = !litLive.undoStack.length;
  }
  // 2026-12-09: RAN timing (#f-lit-ran-stop): '' runs to the end of the grid; 60/120/180 stops the stopwatch then.
  function ranStopNow() {
    if (litKindNow() !== 'RAN') return 0;
    var v = Number(($('f-lit-ran-stop') && $('f-lit-ran-stop').value) || 0);
    return isFinite(v) && v > 0 ? v : 0;
  }
  // Why a check has no score, in a few words.
  function noScoreText(reason) {
    return reason === 'needs_last_item' ? 'No score yet (tap the last item the student named)'
      : reason === 'stopped_early' ? 'No score (the grid was not finished)' : 'No score (under 20 seconds)';
  }
  function litStopLimit(fd) {
    if (!fd) return null;
    if (fd.kind === 'RAN') return ranStopNow() || null;
    return fd.timeLimitS || null;
  }
  function ranStopWords(sec) {
    return sec % 60 === 0 ? ((sec / 60) + (sec === 60 ? ' minute' : ' minutes')) : (sec + ' seconds');
  }
  // 2026-12-09: what the student names in RAN (#f-lit-ran-type). It follows the grade until the teacher picks one.
  var ranTypePicked = false;
  var RAN_CAUTION = 'Caution: more than 1 in 10 were named wrong, so read this score with care.';
  function ranTypeNow() { return litKindNow() === 'RAN' && $('f-lit-ran-type') ? $('f-lit-ran-type').value : ''; }
  function currentLitLiveScore() {
    var fd = litLive.formData;
    if (!fd || !builder || typeof builder.scoreLiteracyCbmTapState !== 'function') return null;
    var secForScore = litLive.elapsedSec > 0 ? litLive.elapsedSec : (fd.timeLimitS || 0);
    return builder.scoreLiteracyCbmTapState({
      kind: fd.kind,
      items: fd.items,
      missedMap: litLive.missedMap,
      lastAttemptedIndex: litLive.lastAttemptedIndex >= 0 ? litLive.lastAttemptedIndex : undefined,
      elapsedSec: secForScore,
      stopAtS: ranStopNow(),
    });
  }
  function litKindNow() { return ($('f-lit-kind') && $('f-lit-kind').value) || 'ORF'; }
  function litGradeNow() { return ($('f-lit-grade') && $('f-lit-grade').value) || ''; }
  function litFormNow() { return ($('f-lit-form') && $('f-lit-form').value) || 'A'; }
  function litPageSizeNow() { return ($('f-lit-page-size') && $('f-lit-page-size').value === 'a4') ? 'a4' : 'letter'; }
  function litFontNow() { return normalizePrintFont($('f-lit-font') ? $('f-lit-font').value : 'arial'); }

  function formatClockSec(sec) {
    var n = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(n / 60);
    var s = n % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function stopLitTimer() {
    if (litLive.timerId) {
      window.clearInterval(litLive.timerId);
      litLive.timerId = 0;
    }
    litLive.running = false;
  }
  function drawLitTimerDisplay() {
    var fd = litLive.formData;
    var limit = fd && fd.timeLimitS ? fd.timeLimitS : null;
    var stopAt = litStopLimit(fd);
    var shownSec = limit ? Math.max(0, limit - litLive.elapsedSec) : litLive.elapsedSec;
    var disp = $('lit-cbm-timer-display');
    setText('lit-cbm-timer-display', formatClockSec(shownSec));
    if (disp) {
      var tState = 'ready';
      if (stopAt && litLive.elapsedSec >= stopAt) tState = 'done';
      else if (litLive.running) tState = (stopAt && (stopAt - litLive.elapsedSec) <= 10) ? 'warning' : 'running';
      else if (litLive.elapsedSec > 0) tState = 'paused';
      disp.setAttribute('data-timer-state', tState);
      disp.setAttribute('data-cvd-cue', tState);
    }
    if ($('lit-cbm-timer-start')) $('lit-cbm-timer-start').disabled = !!litLive.running;
    if ($('lit-cbm-timer-pause')) $('lit-cbm-timer-pause').disabled = !litLive.running;
    syncLitUndoButton();
  }
  var lastSyncedMiscueSum = 0;
  function syncLitLiveToInputs(scoreObj, isReset) {
    if (!scoreObj) return;
    var fd = litLive.formData;
    var setVal = function (id, val) { var node = $(id); if (node) node.value = String(val); };
    setVal('f-lit-attempted', scoreObj.attempted);
    setVal('f-lit-errors', scoreObj.errors);
    if (litLive.elapsedSec > 0) {
      setVal('f-lit-seconds', litLive.elapsedSec);
    } else if (fd && fd.timeLimitS) {
      setVal('f-lit-seconds', fd.timeLimitS);
    } else if (isReset) {
      setVal('f-lit-seconds', '');
    }
    setVal('f-lit-sub', scoreObj.miscues.sub);
    setVal('f-lit-om', scoreObj.miscues.om);
    setVal('f-lit-ins', scoreObj.miscues.ins);
    setVal('f-lit-sc', scoreObj.miscues.sc);
    setVal('f-lit-told', scoreObj.miscues.told);
    lastSyncedMiscueSum = (scoreObj.miscues.sub || 0) + (scoreObj.miscues.om || 0) + (scoreObj.miscues.ins || 0) + (scoreObj.miscues.told || 0);
    updateLitScorePreview();
  }
  function drawLitPacingMeter(scored) {
    var hintEl = $('lit-cbm-timer-hint');
    if (!hintEl || !hintEl.parentNode) return;
    var node = $('lit-cbm-pacing');
    if (!node) {
      node = el('p', 'hint', '');
      node.id = 'lit-cbm-pacing';
      node.setAttribute('role', 'status');
      hintEl.parentNode.insertBefore(node, hintEl.nextSibling);
    }
    var fd = litLive.formData;
    if (!fd) {
      node.textContent = '';
      node.hidden = true;
      return;
    }
    var totalItems = Array.isArray(fd.items) ? fd.items.length : 0;
    var totalLines = Array.isArray(fd.lines) ? fd.lines.length : 0;
    var maxCount = Number(fd.totalCount) || totalItems;
    var base = '';
    if (fd.kind === 'ORF') {
      base = 'This sheet: ' + totalItems + ' words across ' + totalLines + ' lines \u00b7 60s fluency target (prorated if finished in 20\u201359s).';
    } else if (fd.kind === 'NWF') {
      base = 'This sheet: ' + totalItems + ' pseudowords (' + maxCount + ' max CLS) across ' + totalLines + ' lines \u00b7 60s target.';
    } else if (fd.kind === 'LNF') {
      base = 'This sheet: ' + totalItems + ' letters across ' + totalLines + ' lines \u00b7 60s target.';
    } else {
      base = 'This sheet: ' + totalItems + ' items across ' + totalLines + ' lines \u00b7 ' + (ranStopNow()
        ? ('stopwatch, stops at ' + ranStopWords(ranStopNow()) + ' if not done (seconds if done, items per minute if stopped).')
        : 'stopwatch (scored in seconds \u2014 lower is faster).');
    }
    var reached = fd.kind === 'NWF'
      ? (scored && typeof scored.wordsAttempted === 'number' ? scored.wordsAttempted : 0)
      : (scored && typeof scored.attempted === 'number' ? scored.attempted : 0);
    if (reached > 0 && totalItems > 0) {
      var pct = Math.min(100, Math.round((reached / totalItems) * 100));
      var unit = fd.kind === 'ORF' ? 'words' : (fd.kind === 'NWF' ? 'pseudowords' : (fd.kind === 'LNF' ? 'letters' : 'items'));
      var progress = 'Reached ' + reached + ' of ' + totalItems + ' ' + unit + ' (' + pct + '%)';
      if (fd.kind === 'ORF' && scored && typeof scored.accuracyPct === 'number') {
        var tierCue = scored.accuracyPct >= 97 ? 'independent' : (scored.accuracyPct >= 90 ? 'instructional' : 'support');
        var tierSym = scored.accuracyPct >= 97 ? '\u2713 ' : (scored.accuracyPct >= 90 ? '\u25D0 ' : '\u25B2 ');
        var tier = scored.accuracyPct >= 97
          ? 'Independent 97\u2013100%'
          : (scored.accuracyPct >= 90 ? 'Instructional 90\u201396%' : 'Needs decoding support, under 90%');
        progress += ' \u00b7 ' + scored.accuracyPct + '% accuracy (' + tierSym + tier + ')';
        node.setAttribute('data-cbm-band-cue', tierCue);
        node.setAttribute('data-cvd-cue', tierCue);
      } else {
        node.setAttribute('data-cbm-band-cue', 'active');
        node.setAttribute('data-cvd-cue', 'active');
      }
      node.textContent = base + ' ' + progress + '.';
    } else {
      node.setAttribute('data-cbm-band-cue', 'ready');
      node.setAttribute('data-cvd-cue', 'ready');
      node.textContent = base;
    }
    node.hidden = false;
  }
  function drawLitLiveSummary(syncInputs, isReset) {
    var fd = litLive.formData;
    var host = $('lit-cbm-live-summary');
    var scored = currentLitLiveScore();
    drawLitPacingMeter(scored);
    if (!fd || !scored) { if (host) host.textContent = ''; return; }
    if (syncInputs) syncLitLiveToInputs(scored, !!isReset);
    if (!host) return;
    host.textContent = '';
    var rateText = scored.rate != null ? (scored.rate + ' ' + scored.unitLabel) : noScoreText(scored.noScoreReason);
    var mainLine = 'Live score: ' + rateText + ' \u00b7 ' + scored.accuracyPct + '% accuracy (' + scored.correct + ' of ' + scored.attempted + ')';
    if (fd.kind === 'ORF') {
      mainLine += ' \u00b7 Sub ' + scored.miscues.sub + ', Om ' + scored.miscues.om + ', Ins ' + scored.miscues.ins + ', Told ' + scored.miscues.told + ', SC ' + scored.miscues.sc;
    } else if (fd.kind === 'NWF') {
      mainLine += ' \u00b7 ' + scored.wordsAttempted + ' words reached \u00b7 ' + (scored.wwr || 0) + ' WWR';
    }
    host.appendChild(el('span', 'count-line', mainLine + '.'));
    if (scored.manyErrors) host.appendChild(el('span', 'hint', ' ' + RAN_CAUTION));
    if (fd.instructionalReference && fd.instructionalReference.displayText) {
      host.appendChild(el('span', 'hint', fd.instructionalReference.displayText));
    }
    if ((fd.kind === 'ORF' || fd.kind === 'NWF') && scored.attempted >= 5) {
      var lowAcc = typeof scored.accuracyPct === 'number' && scored.accuracyPct < 95;
      var rxWrap = el('p', 'hint');
      rxWrap.setAttribute('data-cbm-next-step', lowAcc ? 'decoding' : 'fluency');
      rxWrap.appendChild(doc.createTextNode(lowAcc
        ? 'Suggested next practice (teacher guide, not a diagnosis): focus on word accuracy first with '
        : 'Suggested next practice (teacher guide, not a diagnosis): strong accuracy — build smooth phrasing with '));
      var a1 = doc.createElement('a');
      a1.href = lowAcc ? 'packets-make.html' : 'packets-read-along.html';
      a1.textContent = lowAcc ? 'Phonics, Heart Words & Word Chaining' : 'Phrase-Cued Read-Along';
      var a2 = doc.createElement('a');
      a2.href = lowAcc ? 'packets-spelling-teach.html' : 'packets-fluency-teach.html';
      a2.textContent = lowAcc ? 'Sound-Box Dictation' : 'Teach Fluency & Echo Reading';
      rxWrap.appendChild(a1);
      rxWrap.appendChild(doc.createTextNode(' or '));
      rxWrap.appendChild(a2);
      rxWrap.appendChild(doc.createTextNode('.'));
      host.appendChild(rxWrap);

      var loadCbmScript = function (src, getter) {
        if (getter()) return Promise.resolve(getter());
        return new Promise(function (resolve, reject) {
          var s = doc.createElement('script');
          s.src = src;
          s.async = true;
          s.onload = function () {
            var got = getter();
            if (got) resolve(got);
            else reject(new Error(src + ' did not expose expected API.'));
          };
          s.onerror = function () { reject(new Error('Could not load ' + src)); };
          (doc.head || doc.body || doc.documentElement).appendChild(s);
        });
      };
      var downloadCbmHtml = function (fname, htmlStr) {
        var blob = new Blob([htmlStr], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = doc.createElement('a');
        a.href = url; a.download = fname;
        doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
      };
      var missedWords = [];
      var seenMissed = Object.create(null);
      Object.keys(litLive.missedMap || {}).forEach(function (k) {
        var tag = litLive.missedMap[k];
        if (!tag || tag === 'sc') return;
        if (typeof tag === 'object' && tag.wwr && !(tag.clsMissed > 0)) return;
        var it = fd.items && fd.items[Number(k)];
        var w = String((it && it.label) || '').toLowerCase().replace(/[^a-z'-]/g, '');
        if (w.length >= 2 && !seenMissed[w] && missedWords.length < 12) {
          seenMissed[w] = true;
          missedWords.push(w);
        }
      });
      var btnBar = el('p', 'row');
      if (fd.kind === 'ORF' && Array.isArray(fd.items) && fd.items.length >= 8) {
        var raBtn = el('button', 'btn btn-small', 'Build Phrase-Cued Read-Along from this passage (.html)');
        raBtn.type = 'button';
        raBtn.setAttribute('data-cbm-build-read-along', '1');
        raBtn.addEventListener('click', function () {
          raBtn.disabled = true;
          Promise.all([
            loadCbmScript('word_sounds_take_home_loader.js', function () { return root.AlloWordSoundsTakeHome; }),
            loadCbmScript('packet_read_along_builder.js', function () { return root.AlloPacketReadAlong; }),
          ]).then(function () {
            var loaderApi = root.AlloWordSoundsTakeHome;
            var raApi = root.AlloPacketReadAlong;
            var passageText = fd.passageText || fd.items.map(function (it) { return String((it && it.label) || '').trim(); }).filter(Boolean).join(' ');
            var made = raApi.lessonFromReadAlong({
              loader: loaderApi,
              title: ((fd.title || fd.label || 'ORF Passage') + ' — Fluency Practice').slice(0, 80),
              text: passageText,
              clips: {},
              deviceVoice: true,
              phraseCues: true,
              fluencyPath: true,
              echoRead: true,
              previewWords: missedWords.slice(0, 6).map(function (w) { return { w: w, d: 'Practice word from reading check' }; }),
            });
            var pkt = raApi.buildReadAlongPacket({ made: made, loader: loaderApi });
            downloadCbmHtml('orf-fluency-read-along.html', pkt.html);
          }).finally(function () { raBtn.disabled = false; });
        });
        btnBar.appendChild(raBtn);
      }
      if (missedWords.length >= 2) {
        var dictBtn = el('button', 'btn btn-small', 'Build Sound-Box Dictation for ' + missedWords.length + ' missed words (.html)');
        dictBtn.type = 'button';
        dictBtn.setAttribute('data-cbm-build-dictation', '1');
        dictBtn.addEventListener('click', function () {
          dictBtn.disabled = true;
          Promise.all([
            loadCbmScript('word_sounds_take_home_loader.js', function () { return root.AlloWordSoundsTakeHome; }),
            loadCbmScript('packets_heart_words_en.js', function () { return root.AlloPacketHeartWords; }),
          ]).then(function () {
            var res = root.AlloPacketHeartWords.buildSoundBoxDictationPacket({
              loader: root.AlloWordSoundsTakeHome,
              words: missedWords,
              title: 'Missed Words Sound-Box Practice',
            });
            downloadCbmHtml(res.fileName || 'missed-words-sound-boxes.html', res.html);
          }).finally(function () { dictBtn.disabled = false; });
        });
        btnBar.appendChild(dictBtn);
      }
      if (btnBar.childNodes.length) host.appendChild(btnBar);
    }
  }
  function drawLitModeBar() {
    var host = $('lit-cbm-mode-bar');
    var fd = litLive.formData;
    if (!host || !fd) return;
    host.textContent = '';
    var modes = fd.kind === 'ORF' ? ORF_MODES : (fd.kind === 'NWF' ? NWF_MODES : GRID_MODES);
    modes.forEach(function (pair) {
      var key = pair[0], label = pair[1];
      var active = litLive.mode === key;
      var btn = el('button', 'btn btn-small', label);
      btn.type = 'button';
      btn.setAttribute('data-lit-mode', key);
      btn.setAttribute('data-cvd-cue', key);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('btn-primary', active);
      btn.classList.toggle('is-on', active);
      btn.addEventListener('click', function () {
        litLive.mode = key;
        drawLitModeBar();
        announce('Tap scoring mode: ' + label + '.');
      });
      host.appendChild(btn);
    });
  }
  function refreshLitGridButtons() {
    var host = $('lit-cbm-live-grid');
    if (!host) return;
    Array.prototype.forEach.call(host.querySelectorAll('button[data-lit-idx]'), function (btn) {
      var idx = Number(btn.getAttribute('data-lit-idx'));
      var fd = litLive.formData;
      var item = fd && fd.items[idx];
      var baseText = item ? item.label : '';
      var rawTag = has(litLive.missedMap, idx) ? litLive.missedMap[idx] : '';
      var isLast = idx === litLive.lastAttemptedIndex;
      var isSc = rawTag === 'sc';
      var isWwr = !!(rawTag && typeof rawTag === 'object' && rawTag.wwr && !(rawTag.clsMissed > 0));
      var clsMissed = rawTag && typeof rawTag === 'object' && typeof rawTag.clsMissed === 'number' ? rawTag.clsMissed : null;
      var isErr = !!rawTag && !isSc && !isWwr && (clsMissed === null || clsMissed > 0);
      var badge = '';
      var miscueAttr = '';
      if (isWwr) {
        badge = 'WWR';
        miscueAttr = 'wwr';
      } else if (rawTag && typeof rawTag === 'object') {
        var maxCls = item && typeof item.cls === 'number' && item.cls > 0 ? item.cls : 3;
        badge = clsMissed != null && clsMissed < maxCls ? ('-' + clsMissed + ' CLS') : 'Missed';
        miscueAttr = clsMissed != null && clsMissed < maxCls ? ('cls-' + clsMissed) : (rawTag.type || 'missed');
      } else if (rawTag) {
        badge = MISCUE_BADGES[rawTag === true ? 'missed' : rawTag] || 'Missed';
        miscueAttr = rawTag === true ? 'missed' : String(rawTag);
      }
      btn.textContent = '';
      btn.appendChild(el('span', '', baseText));
      if (badge) btn.appendChild(el('span', 'chip-tag', badge));
      if (isLast) btn.appendChild(el('span', 'chip-tag', 'Last'));
      btn.classList.toggle('is-missed', isErr);
      btn.classList.toggle('is-omitted', isErr);
      btn.classList.toggle('is-sc', isSc);
      btn.classList.toggle('is-wwr', isWwr);
      btn.classList.toggle('is-on', isSc || isWwr);
      btn.classList.toggle('is-last', isLast);
      btn.classList.toggle('btn-primary', isLast);
      if (miscueAttr) {
        btn.setAttribute('data-miscue', miscueAttr);
        btn.setAttribute('data-cvd-cue', miscueAttr);
      } else {
        btn.removeAttribute('data-miscue');
        if (isLast) btn.setAttribute('data-cvd-cue', 'last');
        else btn.removeAttribute('data-cvd-cue');
      }
      if (clsMissed != null && clsMissed > 0) btn.setAttribute('data-cls-missed', String(clsMissed));
      else btn.removeAttribute('data-cls-missed');
      btn.setAttribute('aria-pressed', (isErr || isSc || isWwr || isLast) ? 'true' : 'false');
      btn.setAttribute('aria-label', 'Item ' + (idx + 1) + ': ' + baseText + (badge ? ', ' + badge : '') + (isLast ? ', last item' : ''));
    });
  }
  function pushLitUndo(idx) {
    var hadPrev = has(litLive.missedMap, idx);
    var rawPrev = hadPrev ? litLive.missedMap[idx] : null;
    litLive.undoStack.push({
      idx: idx,
      hadPrev: hadPrev,
      prevVal: rawPrev && typeof rawPrev === 'object' ? Object.assign({}, rawPrev) : rawPrev,
      prevLast: litLive.lastAttemptedIndex,
      prevMode: litLive.mode,
    });
    if (litLive.undoStack.length > 100) litLive.undoStack.shift();
    litLive.saved = false;
    syncLitUndoButton();
  }
  function undoLitTap() {
    if (!litLive.undoStack.length) return;
    var snap = litLive.undoStack.pop();
    if (snap.hadPrev) litLive.missedMap[snap.idx] = snap.prevVal;
    else delete litLive.missedMap[snap.idx];
    litLive.lastAttemptedIndex = snap.prevLast;
    clearLitHesitation();
    syncLitUndoButton();
    refreshLitGridButtons();
    drawLitLiveSummary(true);
  }
  function handleLitItemTap(idx, forceLast) {
    var fd = litLive.formData;
    if (!fd || idx < 0 || idx >= fd.items.length) return;
    clearLitHesitation();
    pushLitUndo(idx);
    if (forceLast || litLive.mode === 'last') {
      litLive.lastAttemptedIndex = idx;
      clearLitTimerAlert();
      if (!forceLast && litLive.mode === 'last') {
        litLive.mode = fd.kind === 'ORF' ? 'sub' : 'missed';
        drawLitModeBar();
      }
    } else if (fd.kind === 'ORF') {
      var mode = litLive.mode;
      if (litLive.missedMap[idx] === mode) delete litLive.missedMap[idx];
      else litLive.missedMap[idx] = mode;
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) litLive.lastAttemptedIndex = idx;
    } else if (fd.kind === 'NWF') {
      var item = fd.items[idx];
      var maxCls = item && typeof item.cls === 'number' && item.cls > 0 ? item.cls : 3;
      var cur = has(litLive.missedMap, idx) ? litLive.missedMap[idx] : null;
      if (litLive.mode === 'partial') {
        var prevCls = cur && typeof cur === 'object' && typeof cur.clsMissed === 'number' ? cur.clsMissed : (cur === true ? maxCls : 0);
        var nextCls = (prevCls + 1) % (maxCls + 1);
        if (nextCls === 0) delete litLive.missedMap[idx];
        else litLive.missedMap[idx] = { type: 'missed', clsMissed: nextCls, wwr: false };
      } else if (litLive.mode === 'wwr') {
        var alreadyWwr = !!(cur && typeof cur === 'object' && cur.wwr && !(cur.clsMissed > 0));
        if (alreadyWwr) delete litLive.missedMap[idx];
        else litLive.missedMap[idx] = { type: 'missed', clsMissed: 0, wwr: true };
      } else {
        var alreadyFull = cur === true || (cur && typeof cur === 'object' && cur.clsMissed === maxCls && !cur.wwr);
        if (alreadyFull) delete litLive.missedMap[idx];
        else litLive.missedMap[idx] = { type: 'missed', clsMissed: maxCls, wwr: false };
      }
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) litLive.lastAttemptedIndex = idx;
    } else {
      if (litLive.missedMap[idx]) delete litLive.missedMap[idx];
      else litLive.missedMap[idx] = true;
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) litLive.lastAttemptedIndex = idx;
    }
    refreshLitGridButtons();
    drawLitLiveSummary(true);
  }
  function drawLitLiveGrid() {
    var host = $('lit-cbm-live-grid');
    var fd = litLive.formData;
    if (!host) return;
    host.textContent = '';
    if (!fd || !Array.isArray(fd.lines) || !fd.lines.length) return;
    var cumWord = fd.kind === 'NWF' ? 'Cum. CLS ' : (fd.kind === 'LNF' ? 'Cum. LPM ' : (fd.kind === 'ORF' ? 'Cum. words ' : 'Cum. items '));
    fd.lines.forEach(function (ln) {
      var rowSec = el('section', 'ws-ie-item');
      rowSec.appendChild(el('p', 'ws-ie-sec-count', 'Line ' + ln.lineNum + ' \u00b7 ' + cumWord + ln.cumulative));
      var list = el('ol', 'pill-list');
      ln.entries.forEach(function (entry) {
        var li = el('li', '');
        var btn = el('button', 'btn btn-small', entry.label);
        btn.type = 'button';
        btn.setAttribute('data-lit-idx', String(entry.index));
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', function () { handleLitItemTap(entry.index, false); });
        btn.addEventListener('contextmenu', function (ev) { ev.preventDefault(); handleLitItemTap(entry.index, true); });
        li.appendChild(btn);
        list.appendChild(li);
      });
      rowSec.appendChild(list);
      host.appendChild(rowSec);
    });
    refreshLitGridButtons();
  }
  function resetLitLiveCompanion(syncInputs, clearReason) {
    stopLitTimer();
    if (recState.recording || recState.blobUrl || recState.stream) {
      clearCbmRecording(clearReason || 'reset');
    }
    litLive.missedMap = Object.create(null);
    litLive.lastAttemptedIndex = -1;
    litLive.elapsedSec = 0;
    litLive.undoStack = [];
    litLive.saved = true;
    clearLitHesitation();
    clearLitTimerAlert();
    setText('lit-cbm-timer-status', '');
    setText('lit-cbm-copy-score-said', '');
    var fd = litLive.formData;
    litLive.mode = fd && fd.kind === 'ORF' ? 'sub' : 'missed';
    if (fd) {
      if (fd.kind === 'ORF') {
        setText('lit-cbm-timer-hint', 'Start the 60-second timer on the first word. If the student pauses for 3 seconds, supply the word and tag Told. SC does not count as an error.');
      } else if (fd.kind === 'NWF') {
        setText('lit-cbm-timer-hint', 'Start the 60-second timer when the student begins. Use Whole Word Missed, Partial CLS (tap to cycle 1 to 3 missed sounds), WWR for whole words read, or Set Last Item.');
      } else if (fd.kind === 'RAN') {
        setText('lit-cbm-timer-hint', 'Do the practice row first. If the student cannot name all five, stop and do not score this check. Then start the stopwatch, and stop it when the student finishes item 50.' + (ranStopNow() ? (' If they are not done at ' + ranStopWords(ranStopNow()) + ', the stopwatch stops: tap the last item named.') : '') + ' Click any missed item, or use Set Last Item (or right-click).');
      } else {
        setText('lit-cbm-timer-hint', 'Start the 60-second timer when the student begins. Click any missed item, or use Set Last Item (or right-click) to record the last item reached.');
      }
    }
    drawLitTimerDisplay();
    drawLitModeBar();
    drawLitLiveGrid();
    drawLitLiveSummary(!!syncInputs, !!syncInputs);
  }
  function resetForNextStudent() {
    if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    clearCbmRecording('next_student');
    recState.enabled = false;
    if ($('f-lit-record-mic')) $('f-lit-record-mic').checked = false;
    syncRecorderUi();
    resetLitLiveCompanion(true, 'next_student');
    if ($('f-lit-learner')) $('f-lit-learner').value = '';
    ['f-lit-attempted', 'f-lit-errors', 'f-lit-sub', 'f-lit-om', 'f-lit-ins', 'f-lit-sc', 'f-lit-told'].forEach(function (id) {
      if ($(id)) $(id).value = '0';
    });
    if ($('f-lit-seconds')) $('f-lit-seconds').value = litKindNow() === 'RAN' ? '' : '60';
    lastSyncedMiscueSum = 0;
    setText('lit-cbm-problem', '');
    setText('lit-cbm-copy-score-said', '');
    updateLitScorePreview();
    var confirmMsg = 'Screen cleared for the next student. Timer, miscues, scores, and in-memory audio reset.';
    setText('cbm-reset-status', confirmMsg);
    setText('lit-cbm-timer-status', confirmMsg);
    announce(confirmMsg);
    scrollIntoViewRespectingMotion($('cbm-workspace'), { block: 'start' });
  }
  function loadLitLiveForm(resetInputs) {
    if (!builder || typeof builder.getLiteracyCbmFormData !== 'function') return;
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    if (!grade || !form) { litLive.formData = null; return; }
    try {
      litLive.formData = builder.getLiteracyCbmFormData({ kind: kind, grade: grade, form: form, ranType: ranTypeNow(), banks: getMergedLitBanks() });
      if (kind === 'ORF' && litLive.formData) {
        var bm = findBenchmarkPassage(grade, form);
        if (bm) {
          litLive.formData.lexile = bm.lexile;
          litLive.formData.season = bm.season;
          litLive.formData.hasbrouckTindal50th = bm.hasbrouckTindal50th;
          litLive.formData.passage = bm.text;
          var bmRef = buildBenchmarkReference(bm);
          if (bmRef) litLive.formData.instructionalReference = bmRef;
        }
      }
    }
    catch (_) { litLive.formData = null; }
    resetLitLiveCompanion(!!resetInputs, 'passage');
  }
  function onLitClockStep() {
    if (!litLive.running) return;
    litLive.elapsedSec += 1;
    var fd = litLive.formData;
    var limit = litStopLimit(fd);
    if (limit && litLive.elapsedSec >= limit) {
      litLive.elapsedSec = limit;
      stopLitTimer();
      if (recState.recording) stopCbmRecording(true);
      clearLitHesitation();
      litLive.mode = 'last';
      drawLitModeBar();
      setText('lit-cbm-timer-alert', 'Time is up (' + limit + ' seconds). Tap the last item the student ' + (fd.kind === 'RAN' ? 'named' : 'read') + '.');
      show('lit-cbm-timer-alert', true);
      playLitEndChime();
    } else if (fd && fd.kind === 'ORF') {
      litLive.hesitationSec += 1;
      if (litLive.hesitationSec >= 3) {
        setText('lit-cbm-hesitation', '3 seconds since last tap: if the student hesitates, supply the word and tag Told.');
        show('lit-cbm-hesitation', true);
      }
    }
    drawLitTimerDisplay();
    drawLitLiveSummary(true);
  }
  function startLitTimer() {
    if (litLive.running) return;
    clearLitTimerAlert();
    clearLitHesitation();
    var limit = litStopLimit(litLive.formData);
    if (limit && litLive.elapsedSec >= limit) litLive.elapsedSec = 0;
    litLive.running = true;
    litLive.saved = false;
    litLive.timerId = window.setInterval(onLitClockStep, 1000);
    if (recState.enabled && !recState.recording) {
      startCbmRecording('record_again');
    }
    drawLitTimerDisplay();
  }
  function pauseLitTimer() {
    stopLitTimer();
    if (recState.recording) stopCbmRecording(true);
    clearLitHesitation();
    drawLitTimerDisplay();
    drawLitLiveSummary(true);
  }
  function restartLitTimerOnly() {
    stopLitTimer();
    clearLitTimerAlert();
    clearLitHesitation();
    litLive.elapsedSec = 0;
    litLive.running = true;
    litLive.saved = false;
    litLive.timerId = window.setInterval(onLitClockStep, 1000);
    if (recState.enabled) {
      startCbmRecording('record_again');
    } else if (recState.blobUrl || recState.recording) {
      clearCbmRecording('record_again');
    }
    var fd = litLive.formData;
    var shown = (fd && fd.timeLimitS) ? formatClockSec(fd.timeLimitS) : '00:00';
    setText('lit-cbm-timer-status', 'Timer restarted at ' + shown + '; recorded taps kept.');
    drawLitTimerDisplay();
    drawLitLiveSummary(true);
  }
  function stopAndMarkLitLast() {
    stopLitTimer();
    if (recState.recording) stopCbmRecording(true);
    clearLitHesitation();
    litLive.mode = 'last';
    drawLitTimerDisplay();
    drawLitModeBar();
    drawLitLiveSummary(true);
  }

  function fillSelect(sel, rows, keepValue) {
    if (!sel) return '';
    var prev = keepValue ? sel.value : '';
    sel.textContent = '';
    rows.forEach(function (row) {
      var opt = el('option', '', row[1]);
      opt.value = row[0];
      sel.appendChild(opt);
    });
    var hasPrev = rows.some(function (row) { return row[0] === prev; });
    sel.value = hasPrev ? prev : (rows[0] ? rows[0][0] : '');
    return sel.value;
  }
  function litFormsFor(kind, grade) {
    var entry = litCatalog && litCatalog[kind];
    if (!entry || !Array.isArray(entry.forms)) return [];
    return entry.forms.filter(function (f) { return f.grade === grade; });
  }
  function readLitElapsedSeconds(kind) {
    var raw = String(($('f-lit-seconds') && $('f-lit-seconds').value) || '').trim();
    if (kind === 'RAN') {
      var n = raw === '' ? NaN : Number(raw);
      if (!isFinite(n) || n <= 0) throw new Error('Enter completion seconds to score RAN.');
      return n;
    }
    if (raw === '') return 60;
    var t = Number(raw);
    return isFinite(t) && t >= 0 ? t : 60;
  }
  function buildCurrentResultJson() {
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    var liveMatches = !!(litLive.formData && litLive.formData.kind === kind && litLive.formData.grade === grade && litLive.formData.form === form);
    var liveScore = liveMatches ? currentLitLiveScore() : null;
    var isOrf = kind === 'ORF';
    var subVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-sub') && $('f-lit-sub').value) || 0) || 0)) : 0;
    var omVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-om') && $('f-lit-om').value) || 0) || 0)) : 0;
    var insVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-ins') && $('f-lit-ins').value) || 0) || 0)) : 0;
    var scVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-sc') && $('f-lit-sc').value) || 0) || 0)) : 0;
    var toldVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-told') && $('f-lit-told').value) || 0) || 0)) : 0;
    var miscueSum = isOrf ? (subVal + omVal + insVal + toldVal) : 0;
    var typedErrors = Math.max(0, Math.round(Number(($('f-lit-errors') && $('f-lit-errors').value) || 0) || 0));
    var elapsedS = readLitElapsedSeconds(kind);
    return builder.buildLiteracyCbmResultJson({
      kind: kind,
      grade: grade,
      form: form,
      ranType: ranTypeNow(),
      banks: getMergedLitBanks(),
      learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
      examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
      date: ($('f-lit-date') && $('f-lit-date').value) || '',
      attempted: Number(($('f-lit-attempted') && $('f-lit-attempted').value) || 0),
      errors: Math.max(typedErrors, miscueSum),
      elapsedS: elapsedS,
      stopAtS: ranStopNow(),
      substitutions: subVal,
      omissions: omVal,
      insertions: insVal,
      selfCorrections: scVal,
      told: toldVal,
      wwr: liveScore && kind === 'NWF' ? liveScore.wwr : undefined,
      missedItems: liveScore ? liveScore.missedItems : [],
    });
  }
  function syncLitWordCardsLink() {
    var scriptBtn = $('lit-cbm-open-script');
    if (!scriptBtn || !scriptBtn.parentNode) return;
    var kind = litKindNow();
    var fd = litLive.formData || null;
    var liveScore = fd ? currentLitLiveScore() : null;
    var missedRaw = (liveScore && Array.isArray(liveScore.missedItems)) ? liveScore.missedItems : [];
    var missedWords = [];
    var missedSymbols = [];
    var seen = Object.create(null);
    if (kind === 'ORF' || kind === 'NWF') {
      missedRaw.forEach(function (m) {
        var raw = typeof m === 'string' ? m : (m && (m.item || m.label || m.word || ''));
        var clean = String(raw || '').replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '').trim();
        if (!clean || !/^[A-Za-z][A-Za-z'-]{0,28}$/.test(clean)) return;
        var low = clean.toLowerCase();
        if (seen[low] || missedWords.length >= 12) return;
        seen[low] = true;
        missedWords.push(clean);
      });
    } else if (kind === 'LNF' || kind === 'RAN') {
      missedRaw.forEach(function (m) {
        var raw = typeof m === 'string' ? m : (m && (m.item || m.label || m.letter || m.word || ''));
        var clean = String(raw || '').trim();
        if (!clean || !/^[A-Za-z0-9]{1,12}$/.test(clean)) return;
        var low = clean.toLowerCase();
        if (seen[low] || missedSymbols.length >= 12) return;
        seen[low] = true;
        missedSymbols.push(clean);
      });
    }
    var tsLink = $('lit-cbm-teach-sounds');
    if (tsLink) {
      var rawL1 = String(($('f-lit-family-lang') && $('f-lit-family-lang').value) || '').trim().toLowerCase();
      var l1Part = (rawL1 && rawL1 !== 'en' && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/.test(rawL1)) ? ('&l1=' + encodeURIComponent(rawL1)) : '';
      if ((kind === 'ORF' || kind === 'NWF') && missedWords.length) {
        tsLink.href = 'packets-make.html#rehearse=' + encodeURIComponent(missedWords.join(',')) + l1Part + '&teach=words';
        tsLink.textContent = 'Teach & blend ' + missedWords.length + ' missed ' + (missedWords.length === 1 ? 'word' : 'words');
      } else if (kind === 'NWF') {
        tsLink.href = 'packets-make.html#activities=blending,mapping' + l1Part + '&teach=words';
        tsLink.textContent = 'Teach sounds & blending (Watch \u00b7 Say \u00b7 Try)';
      } else {
        tsLink.href = 'packets-make.html#teach=1' + l1Part;
        tsLink.textContent = 'Teach sounds (Watch \u00b7 Say \u00b7 Try)';
      }
    }
    var wcLink = $('lit-cbm-word-cards-script');
    var qnLink = $('lit-cbm-qn-script');
    if (missedWords.length) {
      if (!wcLink) {
        wcLink = el('a', 'btn btn-small', 'Word-Card DI drill (missed words)');
        wcLink.id = 'lit-cbm-word-cards-script';
        wcLink.setAttribute('data-lit-cbm-word-cards-script', '1');
        if (scriptBtn.nextSibling) scriptBtn.parentNode.insertBefore(wcLink, scriptBtn.nextSibling);
        else scriptBtn.parentNode.appendChild(wcLink);
      }
      wcLink.href = 'packets-present-export.html#words=' + encodeURIComponent(missedWords.join(',')) + '&script=1';
      wcLink.textContent = 'Word-Card DI drill (' + missedWords.length + ' missed ' + (missedWords.length === 1 ? 'word' : 'words') + ')';
      wcLink.hidden = false;
    } else if (wcLink) {
      wcLink.hidden = true;
    }
    if (missedSymbols.length) {
      if (!qnLink) {
        qnLink = el('a', 'btn btn-small', 'Quick Naming DI script (missed items)');
        qnLink.id = 'lit-cbm-qn-script';
        qnLink.setAttribute('data-lit-cbm-qn-script', '1');
        if (scriptBtn.nextSibling) scriptBtn.parentNode.insertBefore(qnLink, scriptBtn.nextSibling);
        else scriptBtn.parentNode.appendChild(qnLink);
      }
      qnLink.href = 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(missedSymbols.join(',')) + '&script=1';
      qnLink.textContent = 'Quick Naming DI script (' + missedSymbols.length + ' missed ' + (missedSymbols.length === 1 ? 'item' : 'items') + ')';
      qnLink.hidden = false;
    } else if (qnLink) {
      qnLink.hidden = true;
    }
    var cbmLearner = String(($('f-lit-learner') && $('f-lit-learner').value) || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    var cbmLearnerHash = cbmLearner ? ('#learners=' + encodeURIComponent(cbmLearner)) : '';
    var cbmLearnerTail = cbmLearner ? ('&learners=' + encodeURIComponent(cbmLearner)) : '';
    var ensureLiveLink = function (id, attr, label) {
      var node = $(id);
      if (!node) {
        node = el('a', 'btn btn-small', label);
        node.id = id;
        node.target = '_blank';
        node.rel = 'noopener';
        node.setAttribute(attr, '1');
        scriptBtn.parentNode.appendChild(node);
      }
      return node;
    };
    var flLive = $('lit-cbm-fluency-live');
    if (kind === 'ORF') {
      flLive = ensureLiveLink('lit-cbm-fluency-live', 'data-lit-cbm-fluency-live', 'Teach fluency live');
      flLive.href = 'packets-fluency-teach.html' + cbmLearnerHash;
      flLive.hidden = false;
    } else if (flLive) {
      flLive.hidden = true;
    }
    var vocLive = $('lit-cbm-vocab-live');
    if (kind === 'ORF' && missedWords.length) {
      vocLive = ensureLiveLink('lit-cbm-vocab-live', 'data-lit-cbm-vocab-live', 'Teach vocab live');
      vocLive.href = 'packets-vocab-teach.html#words=' + encodeURIComponent(missedWords.join(',')) + cbmLearnerTail;
      vocLive.hidden = false;
    } else if (vocLive) {
      vocLive.hidden = true;
    }
    var spLive = $('lit-cbm-spelling-live');
    if ((kind === 'NWF' || kind === 'ORF') && missedWords.length) {
      spLive = ensureLiveLink('lit-cbm-spelling-live', 'data-lit-cbm-spelling-live', 'Teach spelling live');
      spLive.href = 'packets-spelling-teach.html#words=' + encodeURIComponent(missedWords.join(',')) + cbmLearnerTail;
      spLive.hidden = false;
    } else if (spLive) {
      spLive.hidden = true;
    }
    var chLive = $('lit-cbm-chain-live');
    if (kind === 'NWF' && missedWords.length >= 2) {
      chLive = ensureLiveLink('lit-cbm-chain-live', 'data-lit-cbm-chain-live', 'Word-chaining live');
      chLive.href = 'packets-chain-teach.html#words=' + encodeURIComponent(missedWords.join(',')) + cbmLearnerTail;
      chLive.hidden = false;
    } else if (chLive) {
      chLive.hidden = true;
    }
    var wkLink = $('lit-cbm-week-planner');
    if (cbmLearner || missedWords.length) {
      wkLink = ensureLiveLink('lit-cbm-week-planner', 'data-lit-cbm-week-planner', 'Schedule in Weekly Rotation');
      var wkParams = ['domain=reading'];
      if (cbmLearner) wkParams.push('learners=' + encodeURIComponent(cbmLearner));
      if (missedWords.length) wkParams.push('words=' + encodeURIComponent(missedWords.slice(0, 12).join(',')));
      wkLink.href = 'packets-week-planner.html#' + wkParams.join('&');
      wkLink.hidden = false;
    } else if (wkLink) {
      wkLink.hidden = true;
    }
  }
  function updateLitScorePreview() {
    if (!builder || typeof builder.buildLiteracyCbmResultJson !== 'function') return;
    if (!litGradeNow() || !litFormNow()) { setText('lit-cbm-score-preview', ''); syncLitWordCardsLink(); return; }
    try {
      var res = buildCurrentResultJson();
      var sm = res.summary;
      var scoreText = sm.score != null ? (sm.score + ' ' + sm.unitLabel) : noScoreText(sm.noScoreReason);
      setText('lit-cbm-score-preview', 'Score: ' + scoreText + ' \u00b7 ' + sm.correct + ' correct of ' + sm.attempted + ' (' + sm.accuracyPct + '% accuracy)' + (sm.prorated ? ' \u00b7 prorated' : '') + '.' + (sm.manyErrors ? ' ' + RAN_CAUTION : ''));
    } catch (err) {
      setText('lit-cbm-score-preview', err && /to score RAN\.$/.test(err.message) ? err.message : '');
    }
    syncLitWordCardsLink();
  }
  function syncLitRanStopUi(kind) {
    var isRan = kind === 'RAN';
    ['f-lit-ran-stop-label', 'f-lit-ran-stop', 'f-lit-ran-type-label', 'f-lit-ran-type', 'f-lit-ran-type-hint'].forEach(function (id) { if ($(id)) $(id).hidden = !isRan; });
    // 2026-12-09: these five count reading errors, and only ORF uses them.
    ['f-lit-sub', 'f-lit-om', 'f-lit-ins', 'f-lit-sc', 'f-lit-told'].forEach(function (id) {
      var box = $(id) && $(id).closest('.field');
      if (box) box.hidden = kind !== 'ORF';
    });
    if ($('f-lit-ran-stop-hint')) $('f-lit-ran-stop-hint').hidden = !(isRan && ranStopNow());
  }
  function syncLitCbmControls(keepGrade, resetInputs) {
    if (!litCatalog) return;
    var kind = litKindNow();
    var entry = litCatalog[kind];
    if (!entry || !entry.available) {
      setText('lit-cbm-info', 'This measure is not loaded on this page.');
      return;
    }
    var grade = fillSelect($('f-lit-grade'), entry.grades.map(function (g) {
      return [g, g === 'K' ? 'Kindergarten' : ('Grade ' + g)];
    }), !!keepGrade);
    var forms = litFormsFor(kind, grade);
    var form = fillSelect($('f-lit-form'), forms.map(function (f) {
      var seasonLabel = (kind === 'ORF' && f.season) ? (' (' + f.season + ')') : '';
      return [f.form, 'Form ' + f.form + seasonLabel];
    }), true);
    var chosen = forms.filter(function (f) { return f.form === form; })[0] || forms[0];
    var ranTypeSel = $('f-lit-ran-type');
    if (kind === 'RAN' && ranTypeSel && !ranTypePicked) ranTypeSel.value = (builder.RAN_TYPE_FOR_GRADE && builder.RAN_TYPE_FOR_GRADE[grade]) || 'letters';
    syncLitRanStopUi(kind);
    if (chosen && kind === 'RAN') {
      setText('lit-cbm-info', 'RAN form ' + form + ': ' + chosen.totalCount + ' ' + (ranTypeNow() || 'items') + '. Stopwatch' + (ranStopNow() ? ', stops at ' + ranStopWords(ranStopNow()) + ' if not done' : ', scored in seconds') + '.');
    } else if (chosen) {
      var timeNote = chosen.timeLimitS ? (chosen.timeLimitS + ' seconds') : 'Untimed (record total seconds)';
      var bmInfo = kind === 'ORF' ? findBenchmarkPassage(grade, form) : null;
      var extraMeta = bmInfo
        ? (' \u00b7 ' + bmInfo.season + ' \u00b7 ' + bmInfo.lexile + ' \u00b7 Target ~' + bmInfo.hasbrouckTindal50th + ' WCPM (H&T 50th)')
        : '';
      setText('lit-cbm-info', chosen.title + ' \u00b7 ' + chosen.totalCount + ' max (' + chosen.unitLabel + ') \u00b7 ' + timeNote + extraMeta + '.');
    } else {
      setText('lit-cbm-info', '');
    }
    setText('lit-cbm-problem', '');
    var docxOk = !!(window.AlloPacketDocx && typeof window.AlloPacketDocx.buildLiteracyCbmDocx === 'function');
    show('lit-cbm-download-docx', docxOk);
    var fuBtn = $('lit-cbm-followup');
    if (fuBtn) {
      fuBtn.textContent = kind === 'ORF'
        ? 'Make Read-Along practice'
        : (kind === 'NWF' ? 'Make phonics and sound practice' : 'Make quick-naming practice');
    }
    var bmModelPanel = $('lit-cbm-model-audio-panel');
    var bmModelAudio = $('lit-cbm-model-audio');
    var bmModelLabel = $('lit-cbm-model-audio-label');
    if (bmModelPanel && bmModelAudio) {
      var activeBm = kind === 'ORF' ? findBenchmarkPassage(grade, form) : null;
      if (activeBm && activeBm.id) {
        var nextSrc = 'orf_model_audio/' + activeBm.id + '.mp3';
        bmModelPanel.hidden = false;
        if (bmModelLabel) bmModelLabel.textContent = 'Model Fluency (Echo Read — ' + activeBm.season + '):';
        if (bmModelAudio.getAttribute('src') !== nextSrc) {
          try { if (typeof bmModelAudio.pause === 'function') bmModelAudio.pause(); } catch (_) {}
          bmModelAudio.setAttribute('src', nextSrc);
        }
        var rateBtn = $('lit-cbm-model-rate');
        var calmOn = !!(rateBtn && rateBtn.getAttribute('aria-pressed') === 'true');
        try { bmModelAudio.playbackRate = calmOn ? 0.85 : 1.0; } catch (_) {}
      } else {
        bmModelPanel.hidden = true;
        try { if (typeof bmModelAudio.pause === 'function') bmModelAudio.pause(); } catch (_) {}
        try { bmModelAudio.removeAttribute('src'); } catch (_) {}
      }
    }
    loadLitLiveForm(!!resetInputs);
    updateLitScorePreview();
    if (resetInputs) {
      announce('Selected ' + kind + ' Grade ' + grade + ' Form ' + form + '.');
    }
  }
  function downloadLitExaminerSheet() {
    setText('lit-cbm-problem', '');
    try {
      var fontEntry = printFontEntry(litFontNow());
      var sheet = builder.buildLiteracyCbmExaminerHtml(litKindNow(), litGradeNow() + '-' + litFormNow(), {
        pageSize: litPageSizeNow(),
        fontFamily: fontEntry.docx,
        learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
        examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
        date: ($('f-lit-date') && $('f-lit-date').value) || '',
        stopAtS: ranStopNow(),
        ranType: ranTypeNow(),
        banks: getMergedLitBanks(),
      });
      var styledHtml = applyLitHtmlFont(sheet.html, fontEntry.id, cvdPalette);
      var sh = studioHelpers();
      if (sh && typeof sh.downloadBlob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
        sh.downloadBlob(doc, window, sheet.filename, styledHtml, 'text/html;charset=utf-8', { revokeMs: 10000 });
      } else {
        var url = URL.createObjectURL(new Blob([styledHtml], { type: 'text/html;charset=utf-8' }));
        downloadUrl(url, sheet.filename);
        window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      }
      setText('lit-cbm-info', 'Downloaded ' + sheet.filename + ' (' + sheet.lines.length + ' lines, max ' + sheet.totalCount + ' ' + sheet.unitLabel + ').');
      announce('Downloaded ' + sheet.filename + '.');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not build the examiner sheet (' + said(error) + ').');
    }
  }
  function downloadLitExaminerDocx() {
    setText('lit-cbm-problem', '');
    var docxMod = window.AlloPacketDocx;
    if (!docxMod || typeof docxMod.buildLiteracyCbmDocx !== 'function') {
      setText('lit-cbm-problem', 'The Word examiner sheet builder is not loaded.');
      return;
    }
    try {
      var kind = litKindNow(), grade = litGradeNow(), form = litFormNow(), pageSize = litPageSizeNow(), fontEntry = printFontEntry(litFontNow());
      var formData = typeof builder.getLiteracyCbmFormData === 'function' ? builder.getLiteracyCbmFormData({ kind: kind, grade: grade, form: form, ranType: ranTypeNow(), banks: getMergedLitBanks() }) : null;
      var result = docxMod.buildLiteracyCbmDocx({
        kind: kind,
        grade: grade,
        form: form,
        formData: formData,
        stopAtS: ranStopNow(),
        pageSize: pageSize,
        fontFamily: fontEntry.docx,
        learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
        examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
        date: ($('f-lit-date') && $('f-lit-date').value) || '',
      }, { zip: window.AlloPacketZip, pageSize: pageSize, fontFamily: fontEntry.docx });
      var ok = typeof docxMod.downloadDocx === 'function' ? docxMod.downloadDocx(result, window, doc) : false;
      if (!ok) { setText('lit-cbm-problem', 'This browser cannot save Word files from a page.'); return; }
      setText('lit-cbm-info', 'Downloaded ' + result.filename + '.');
      announce('Downloaded ' + result.filename + '.');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not build the Word examiner sheet (' + said(error) + ').');
    }
  }
  function exportLitResultJson() {
    setText('lit-cbm-problem', '');
    try {
      var exported = buildCurrentResultJson();
      var sh = studioHelpers();
      if (sh && typeof sh.downloadBlob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
        sh.downloadBlob(doc, window, exported.filename, exported.json, 'application/json;charset=utf-8', { revokeMs: 10000 });
      } else {
        var url = URL.createObjectURL(new Blob([exported.json], { type: 'application/json;charset=utf-8' }));
        downloadUrl(url, exported.filename);
        window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      }
      litLive.saved = true;
      setText('lit-cbm-score-preview', 'Saved ' + exported.filename + '. Drop it into Add up results.');
      announce('Saved ' + exported.filename + '.');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not export the scored result (' + said(error) + ').');
    }
  }
  function openLitResultInResults() {
    setText('lit-cbm-problem', '');
    var handoff = window.AlloPacketHandoff;
    try {
      var exported = buildCurrentResultJson();
      var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(exported.json).buffer : null;
      if (handoff && typeof handoff.redirect === 'function' && bytes) {
        litLive.saved = true;
        handoff.redirect({ name: exported.filename, bytes: bytes }, 'packets-results.html', '#import-results').catch(function () {
          exportLitResultJson();
        });
      } else {
        exportLitResultJson();
      }
    } catch (error) {
      setText('lit-cbm-problem', 'Could not prepare the scored result (' + said(error) + ').');
    }
  }
  function copyPlainText(text, onDone, onFail) {
    var sh = studioHelpers();
    if (sh && typeof sh.copyTextSafe === 'function') {
      sh.copyTextSafe(text, doc, window, { onOk: onDone, onFail: onFail });
      return;
    }
    var execFallback = function () {
      var prevFocus = doc.activeElement;
      try {
        if (doc.body && typeof doc.execCommand === 'function') {
          var tmp = doc.createElement('textarea');
          tmp.value = text;
          tmp.setAttribute('readonly', '');
          tmp.style.position = 'fixed';
          tmp.style.top = '0';
          tmp.style.left = '-9999px';
          tmp.style.opacity = '0';
          doc.body.appendChild(tmp);
          tmp.focus();
          tmp.select();
          var ok = doc.execCommand('copy');
          doc.body.removeChild(tmp);
          if (ok) { onDone(); return; }
        }
      } catch (_) {} finally {
        if (prevFocus && typeof prevFocus.focus === 'function') { try { prevFocus.focus(); } catch (_) {} }
      }
      onFail();
    };
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(text).then(onDone, execFallback);
      } else {
        execFallback();
      }
    } catch (_) {
      execFallback();
    }
  }
  function formatExaminerScriptText(fd) {
    if (!fd) return '';
    var lines = [];
    lines.push((fd.name || fd.kind) + ' \u2014 ' + fd.title + ' (Form ' + fd.form + ')');
    if (fd.timeLimitS) lines.push('Time limit: ' + fd.timeLimitS + ' seconds');
    if (fd.studentDirections) lines.push('Say to student: ' + fd.studentDirections);
    if (fd.examinerDirections) lines.push('Examiner notes: ' + fd.examinerDirections);
    lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');
    return lines.join('\n');
  }
  function copyLitExaminerScript() {
    var fd = litLive.formData;
    var text = formatExaminerScriptText(fd);
    if (!text) return;
    var btn = $('lit-cbm-copy-script');
    var done = function () {
      if (btn) {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy examiner script'; }, 2000);
      }
      setText('lit-cbm-info', 'Copied examiner script for ' + fd.title + '.');
    };
    copyPlainText(text, done, function () {
      setText('lit-cbm-problem', 'Could not copy examiner script on this browser.');
    });
  }
  function mountCopyScriptButton() {
    var dlBtn = $('lit-cbm-download');
    if (!dlBtn || !dlBtn.parentNode || $('lit-cbm-copy-script')) return;
    var btn = el('button', 'btn btn-text btn-small', 'Copy examiner script');
    btn.type = 'button';
    btn.id = 'lit-cbm-copy-script';
    btn.setAttribute('data-copy-examiner-script', '1');
    btn.addEventListener('click', copyLitExaminerScript);
    dlBtn.parentNode.appendChild(btn);
  }
  function formatLitScoreSummary(res, fd, liveScore) {
    var sm = res && res.summary ? res.summary : null;
    if (!sm) return '';
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    var lines = [];
    lines.push(((fd && fd.name) || kind) + ' \u2014 ' + ((fd && fd.title) || ('Grade ' + grade)) + ' (Form ' + form + ')');
    var meta = [];
    var learner = String(($('f-lit-learner') && $('f-lit-learner').value) || '').trim();
    var examiner = String(($('f-lit-examiner') && $('f-lit-examiner').value) || '').trim();
    var dt = String(($('f-lit-date') && $('f-lit-date').value) || '').trim();
    if (learner) meta.push('Student: ' + learner);
    if (examiner) meta.push('Examiner: ' + examiner);
    if (dt) meta.push('Date: ' + dt);
    if (meta.length) lines.push(meta.join(' \u00b7 '));
    var scoreText = sm.score != null ? (sm.score + ' ' + sm.unitLabel) : noScoreText(sm.noScoreReason);
    var elapsedS = (res && res.payload && res.payload.score && res.payload.score.elapsedS != null)
      ? res.payload.score.elapsedS
      : (sm.elapsedS != null ? sm.elapsedS : readLitElapsedSeconds(kind));
    lines.push('Score: ' + scoreText + ' \u00b7 ' + sm.correct + ' of ' + sm.attempted + ' correct (' + sm.accuracyPct + '% accuracy) \u00b7 ' + elapsedS + 's' + (sm.prorated ? ' (prorated)' : ''));
    if (sm.manyErrors) lines.push(RAN_CAUTION);
    if (kind === 'ORF') {
      lines.push('Miscues: Sub ' + Number(($('f-lit-sub') && $('f-lit-sub').value) || 0)
        + ', Om ' + Number(($('f-lit-om') && $('f-lit-om').value) || 0)
        + ', Ins ' + Number(($('f-lit-ins') && $('f-lit-ins').value) || 0)
        + ', Told ' + Number(($('f-lit-told') && $('f-lit-told').value) || 0)
        + ', SC ' + Number(($('f-lit-sc') && $('f-lit-sc').value) || 0));
    } else if (kind === 'NWF' && liveScore && typeof liveScore.wwr === 'number') {
      lines.push('Whole words read (WWR): ' + liveScore.wwr);
    }
    var missed = liveScore && Array.isArray(liveScore.missedItems) ? liveScore.missedItems : [];
    if (missed.length) {
      var labels = missed.slice(0, 12).map(function (m) {
        return typeof m === 'string' ? m : (m && (m.item || m.label || m.word || m.letter) ? String(m.item || m.label || m.word || m.letter) : '');
      }).filter(Boolean);
      if (labels.length) lines.push('Flagged items: ' + labels.join(', '));
    }
    if (fd && fd.instructionalReference && fd.instructionalReference.displayText) {
      lines.push('Reference: ' + fd.instructionalReference.displayText);
    }
    var litDiCue = litCbmDiCue(kind);
    if (litDiCue) {
      lines.push('Direct Instruction (I do, we do, you do): ' + litDiCue);
    }
    lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');
    var litFamLang = ($('f-lit-family-lang') && $('f-lit-family-lang').value) ? String($('f-lit-family-lang').value).trim().toLowerCase() : '';
    if (litFamLang && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.formatFamilySummaryLines === 'function') {
      var litFamLines = window.AlloPacketHandoff.formatFamilySummaryLines(litFamLang);
      if (litFamLines.length) lines = lines.concat([''], litFamLines);
    }
    return lines.join('\n');
  }
  function copyLitScoreSummary() {
    setText('lit-cbm-problem', '');
    try {
      var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
      var res = buildCurrentResultJson();
      var fd = litLive.formData && litLive.formData.kind === kind && litLive.formData.grade === grade && litLive.formData.form === form ? litLive.formData : null;
      var liveScore = fd ? currentLitLiveScore() : null;
      var text = formatLitScoreSummary(res, fd, liveScore);
      if (!text) return;
      var btn = $('lit-cbm-copy-score');
      copyPlainText(text, function () {
        if (btn) {
          btn.textContent = 'Copied';
          window.setTimeout(function () { btn.textContent = 'Copy score summary'; }, 2000);
        }
        setText('lit-cbm-copy-score-said', 'Copied progress summary to clipboard.');
      }, function () {
        setText('lit-cbm-problem', 'Could not copy score summary on this browser.');
      });
    } catch (error) {
      setText('lit-cbm-problem', 'Could not prepare the score summary (' + said(error) + ').');
    }
  }
  var LIT_FAMILY_LANGS = [
    ['', 'Family note: English only'],
    ['es', 'Family note: Spanish / Espa\u00f1ol'],
    ['fr', 'Family note: French / Fran\u00e7ais'],
    ['zh', 'Family note: Chinese / \u4e2d\u6587'],
    ['ar', 'Family note: Arabic / \u0627\u0644\u0639\u0631\u0628\u064a\u0629'],
    ['vi', 'Family note: Vietnamese / Ti\u1ebfng Vi\u1ec7t'],
    ['pt', 'Family note: Portuguese / Portugu\u00eas'],
    ['so', 'Family note: Somali / Soomaali'],
    ['ht', 'Family note: Haitian Creole / Krey\u00f2l Ayisyen'],
    ['sw', 'Family note: Swahili / Kiswahili'],
    ['fa', 'Family note: Farsi / \u0641\u0627\u0631\u0633\u06cc'],
    ['ln', 'Family note: Lingala / Ling\u00e1la'],
    ['rw', 'Family note: Kinyarwanda / Ikinyarwanda'],
    ['rn', 'Family note: Kirundi / Ikirundi'],
    ['ps', 'Family note: Pashto / \u067e\u069a\u062a\u0648'],
    ['uk', 'Family note: Ukrainian / \u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430'],
    ['ru', 'Family note: Russian / \u0420\u0443\u0441\u0441\u043a\u0438\u0439'],
    ['hi', 'Family note: Hindi / \u0939\u093f\u0928\u094d\u0926\u0940'],
    ['bn', 'Family note: Bengali / \u09ac\u09be\u0982\u09b2\u09be'],
    ['ur', 'Family note: Urdu / \u0627\u0631\u062f\u0648'],
    ['ne', 'Family note: Nepali / \u0928\u0947\u092a\u093e\u0932\u0940'],
    ['ko', 'Family note: Korean / \ud55c\uad6d\uc5b4'],
    ['tl', 'Family note: Tagalog / Tagalog'],
  ];
  var LIT_RTL_LANGS = { ar: true, fa: true, ps: true, ur: true };
  var LIT_CBM_DI_CUES = {
    ORF: 'I do: Preview tricky words and model phrased reading aloud. We do: Echo-read and choral-read the passage together. You do: Student rereads the passage aloud independently.',
    NWF: 'I do: Point under each letter, stretch continuous sounds smoothly, and blend the word. We do: Sound and blend CVC words together. You do: Student reads the target row solo.',
    LNF: 'I do: Name each missed letter clearly and trace its shape. We do: Fold 1 unknown letter into known letters together (Incremental Rehearsal). You do: Student names the row solo.',
    RAN: 'I do: Model a steady, smooth naming rhythm across one practice row. We do: Name two rows in unison at a comfortable pace. You do: Student names the grid independently.',
  };
  function litCbmDiCue(kind) {
    var k = String(kind || '').trim().toUpperCase();
    return has(LIT_CBM_DI_CUES, k) ? LIT_CBM_DI_CUES[k] : '';
  }
  function buildLitConferenceDocxModel() {
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    var res = buildCurrentResultJson();
    var sm = res && res.summary ? res.summary : null;
    if (!sm) return null;
    var fd = litLive.formData && litLive.formData.kind === kind && litLive.formData.grade === grade && litLive.formData.form === form ? litLive.formData : null;
    var liveScore = fd ? currentLitLiveScore() : null;
    var learner = String(($('f-lit-learner') && $('f-lit-learner').value) || '').trim() || 'Student';
    var examiner = String(($('f-lit-examiner') && $('f-lit-examiner').value) || '').trim();
    var dt = String(($('f-lit-date') && $('f-lit-date').value) || '').trim() || new Date().toISOString().slice(0, 10);
    var familyLang = ($('f-lit-family-lang') && $('f-lit-family-lang').value) ? String($('f-lit-family-lang').value).trim().toLowerCase() : '';
    var elapsedS = (res && res.payload && res.payload.score && res.payload.score.elapsedS != null)
      ? res.payload.score.elapsedS
      : (sm.elapsedS != null ? sm.elapsedS : readLitElapsedSeconds(kind));
    var scoreText = sm.score != null ? (sm.score + ' ' + sm.unitLabel) : noScoreText(sm.noScoreReason);
    var measureTitle = ((fd && fd.name) || kind) + ' \u2014 ' + ((fd && fd.title) || ('Grade ' + grade)) + ' (Form ' + form + ')';
    var rowNotes = [];
    if (kind === 'ORF') {
      rowNotes.push('Miscues: Sub ' + Number(($('f-lit-sub') && $('f-lit-sub').value) || 0)
        + ', Om ' + Number(($('f-lit-om') && $('f-lit-om').value) || 0)
        + ', Ins ' + Number(($('f-lit-ins') && $('f-lit-ins').value) || 0)
        + ', Told ' + Number(($('f-lit-told') && $('f-lit-told').value) || 0)
        + ', SC ' + Number(($('f-lit-sc') && $('f-lit-sc').value) || 0));
    } else if (kind === 'NWF' && liveScore && typeof liveScore.wwr === 'number') {
      rowNotes.push('Whole words read (WWR): ' + liveScore.wwr);
    }
    if (sm.manyErrors) rowNotes.push(RAN_CAUTION);
    if (sm.prorated) rowNotes.push('Prorated from ' + elapsedS + 's');
    var missedLabels = (liveScore && Array.isArray(liveScore.missedItems) ? liveScore.missedItems : [])
      .slice(0, 12)
      .map(function (m) {
        return typeof m === 'string' ? m : (m && (m.item || m.label || m.word || m.letter) ? String(m.item || m.label || m.word || m.letter) : '');
      }).filter(Boolean);
    var focusNotes = [];
    if (fd && fd.instructionalReference && fd.instructionalReference.displayText) {
      focusNotes.push('Instructional reference: ' + fd.instructionalReference.displayText + '.');
    }
    var docxDiCue = litCbmDiCue(kind);
    if (docxDiCue) {
      focusNotes.push('Direct Instruction (I do, we do, you do): ' + docxDiCue);
    }
    focusNotes.push('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');
    return {
      title: learner + ' \u2014 ' + ((fd && fd.name) || kind) + ' Conference Handout',
      subtitle: measureTitle + ' \u00b7 ' + scoreText + ' (' + sm.correct + '/' + sm.attempted + ', ' + sm.accuracyPct + '% accuracy, ' + elapsedS + 's).',
      singleStudent: true,
      studentName: learner,
      learner: learner,
      teacher: examiner,
      generatedDate: dt,
      conferenceDate: dt,
      familyLang: familyLang,
      rows: [{
        learner: learner,
        title: measureTitle,
        activity: 'Timed Literacy CBM (' + kind + ')',
        date: dt,
        scoreText: scoreText + ' (' + sm.accuracyPct + '% accuracy)',
        percent: sm.accuracyPct,
        correct: sm.correct,
        total: sm.attempted,
        timeText: elapsedS + 's',
        supports: [],
        notes: rowNotes,
      }],
      studentFocus: [{
        learner: learner,
        strengths: sm.accuracyPct >= 95 ? ['Strong accuracy (' + sm.accuracyPct + '%) on ' + ((fd && fd.name) || kind)] : [],
        missedItems: missedLabels,
        notes: focusNotes.join(' '),
      }],
      summary: { students: 1, files: 1, dateRange: dt },
      notesPrompt: true,
      credits: ['Informal classroom CBM progress check, made offline on this device.'],
    };
  }
  function downloadLitConferenceDocx() {
    setText('lit-cbm-problem', '');
    var docxMod = window.AlloPacketDocx || window.AlloPacketsDocx || null;
    if (!docxMod || typeof docxMod.buildProgressReportDocx !== 'function' || !window.AlloPacketZip) {
      setText('lit-cbm-problem', 'The Word conference report builder is not loaded.');
      return false;
    }
    try {
      var model = buildLitConferenceDocxModel();
      if (!model) return false;
      var pageSize = litPageSizeNow(), fontEntry = printFontEntry(litFontNow());
      var slugWho = String(model.studentName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'student';
      var kindSlug = String(litKindNow() || 'cbm').toLowerCase();
      var res = docxMod.buildProgressReportDocx(model, {
        singleStudent: true,
        familyLang: model.familyLang,
        pageSize: pageSize,
        fontFamily: fontEntry.docx,
        zip: window.AlloPacketZip,
        filename: 'literacy-cbm-' + kindSlug + '__' + slugWho + '__' + model.generatedDate + '.docx',
      });
      var ok = typeof docxMod.downloadDocx === 'function' ? docxMod.downloadDocx(res, window, doc) : false;
      if (!ok) { setText('lit-cbm-problem', 'This browser cannot save Word files from a page.'); return false; }
      setText('lit-cbm-copy-score-said', 'Downloaded ' + res.filename + '.');
      return true;
    } catch (error) {
      setText('lit-cbm-problem', 'Could not build the Word conference report (' + said(error) + ').');
      return false;
    }
  }
  function mountCopyScoreButton() {
    var fuBtn = $('lit-cbm-followup');
    if (!fuBtn || !fuBtn.parentNode || $('lit-cbm-copy-score')) return;
    var btn = el('button', 'btn btn-text btn-small', 'Copy score summary');
    btn.type = 'button';
    btn.id = 'lit-cbm-copy-score';
    btn.setAttribute('data-copy-lit-score', '1');
    btn.addEventListener('click', copyLitScoreSummary);
    fuBtn.parentNode.appendChild(btn);
    if (!$('f-lit-family-lang')) {
      var langSel = el('select', '');
      langSel.id = 'f-lit-family-lang';
      langSel.setAttribute('aria-label', 'Family conference note language');
      langSel.style.maxWidth = '100%';
      langSel.style.minWidth = '0';
      langSel.style.minHeight = '44px';
      langSel.style.boxSizing = 'border-box';
      LIT_FAMILY_LANGS.forEach(function (pair) {
        var opt = doc.createElement('option');
        opt.value = pair[0];
        opt.textContent = pair[1];
        if (pair[0]) opt.setAttribute('data-lang-dir', LIT_RTL_LANGS[pair[0]] ? 'rtl' : 'ltr');
        langSel.appendChild(opt);
      });
      try {
        var rawUdl = readStorage(SHARED_UDL_KEY, '');
        if (rawUdl) {
          var parsedUdl = parseJsonHelper(rawUdl, null);
          var bi = parsedUdl && typeof parsedUdl.bilingualLang === 'string' ? parsedUdl.bilingualLang.trim().toLowerCase() : '';
          if (bi && LIT_FAMILY_LANGS.some(function (p) { return p[0] === bi; })) langSel.value = bi;
        }
      } catch (_) {}
      langSel.addEventListener('change', syncLitWordCardsLink);
      fuBtn.parentNode.appendChild(langSel);
    }
    if (!$('lit-cbm-conference-docx')) {
      var docxBtn = el('button', 'btn btn-small', 'Word conference report (.docx)');
      docxBtn.type = 'button';
      docxBtn.id = 'lit-cbm-conference-docx';
      docxBtn.setAttribute('data-download-lit-conference-docx', '1');
      docxBtn.addEventListener('click', downloadLitConferenceDocx);
      fuBtn.parentNode.appendChild(docxBtn);
    }
    var status = el('span', 'hint', '');
    status.id = 'lit-cbm-copy-score-said';
    status.setAttribute('role', 'status');
    fuBtn.parentNode.appendChild(status);
  }
  function isEditableTarget(target) {
    if (!target || typeof target.tagName !== 'string') return false;
    var tag = target.tagName.toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  function isInteractiveTarget(target) {
    if (isEditableTarget(target)) return true;
    if (!target || typeof target.tagName !== 'string') return false;
    var tag = target.tagName.toUpperCase();
    if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return true;
    if (typeof target.closest === 'function' && target.closest('button,a,summary,[role="button"],[role="tab"],[role="menuitem"],[role="link"]')) return true;
    return false;
  }
  function onLitKeydown(ev) {
    if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || !litLive.formData) return;
    if (ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[role="dialog"]')) return;
    var key = String(ev.key || '');
    var lower = key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && lower === 'z') {
      if (!isEditableTarget(ev.target) && litLive.undoStack.length) {
        ev.preventDefault();
        undoLitTap();
      }
      return;
    }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (key === 'Escape') {
      if (litLive.mode === 'last') {
        ev.preventDefault();
        litLive.mode = litLive.formData.kind === 'ORF' ? 'sub' : 'missed';
        drawLitModeBar();
        announce('Exited Set Last Item mode.');
        return;
      }
      if ($('lit-cbm-timer-alert') && !$('lit-cbm-timer-alert').hidden) {
        ev.preventDefault();
        clearLitTimerAlert();
        announce('Dismissed timer alert.');
        return;
      }
      if ($('lit-cbm-hesitation') && !$('lit-cbm-hesitation').hidden) {
        ev.preventDefault();
        clearLitHesitation();
        announce('Dismissed hesitation notice.');
        return;
      }
      var scFold = $('lit-cbm-shortcuts');
      if (scFold && scFold.open && doc.activeElement && scFold.contains(doc.activeElement)) {
        ev.preventDefault();
        scFold.open = false;
        var scSum = scFold.querySelector('summary');
        if (scSum && typeof scSum.focus === 'function') scSum.focus();
        announce('Collapsed keyboard shortcuts.');
        return;
      }
      return;
    }
    if (isEditableTarget(ev.target)) return;
    if (lower === 'c') {
      ev.preventDefault();
      toggleCvdPalette();
      return;
    }
    if (lower === 'p' || lower === 't' || ((key === ' ' || key === 'Spacebar') && !isInteractiveTarget(ev.target))) {
      ev.preventDefault();
      if (litLive.running) pauseLitTimer();
      else startLitTimer();
      return;
    }
    if (ev.shiftKey && lower === 'r') {
      ev.preventDefault();
      restartLitTimerOnly();
      return;
    }
    if (lower === 'l') {
      ev.preventDefault();
      litLive.mode = litLive.mode === 'last'
        ? (litLive.formData.kind === 'ORF' ? 'sub' : 'missed')
        : 'last';
      drawLitModeBar();
      announce(litLive.mode === 'last' ? 'Tap scoring mode: Set Last Item.' : 'Exited Set Last Item mode.');
      return;
    }
    if (/^[1-6]$/.test(key)) {
      var modes = litLive.formData.kind === 'ORF' ? ORF_MODES : (litLive.formData.kind === 'NWF' ? NWF_MODES : GRID_MODES);
      var idx = Number(key) - 1;
      if (modes[idx]) {
        ev.preventDefault();
        litLive.mode = modes[idx][0];
        drawLitModeBar();
        announce('Tap scoring mode: ' + modes[idx][1] + '.');
      }
    }
  }
  function mountLitShortcutsLegend() {
    var modeBar = $('lit-cbm-mode-bar');
    if (!modeBar || !modeBar.parentNode || $('lit-cbm-shortcuts')) return;
    var details = el('details', 'why');
    details.id = 'lit-cbm-shortcuts';
    details.appendChild(el('summary', '', 'Keyboard shortcuts for live scoring'));
    details.appendChild(el('p', 'hint', 'T or P (or Space outside buttons): start or pause timer \u00b7 Shift+R: restart timer without clearing taps \u00b7 L: toggle Set Last Item \u00b7 1 to 6: pick tap mode \u00b7 Ctrl or Cmd + Z: undo last tap \u00b7 Right-click any item: mark last item.'));
    modeBar.parentNode.insertBefore(details, modeBar.nextSibling);
  }
  var LIT_CBM_PREFS_KEY = 'alloflow_lit_cbm_prefs_v1';
  function seedLitMutePref() {
    var muteBox = $('f-lit-mute');
    if (!muteBox) return;
    try {
      var raw = readStorage(LIT_CBM_PREFS_KEY, '');
      if (raw) {
        var parsed = parseJsonHelper(raw, null);
        if (parsed && typeof parsed === 'object' && typeof parsed.muteChime === 'boolean') {
          muteBox.checked = parsed.muteChime;
        }
      }
    } catch (_) {}
    muteBox.addEventListener('change', function () {
      try {
        var payload = JSON.stringify({ muteChime: !!muteBox.checked });
        var sh = studioHelpers();
        if (sh && typeof sh.writeStorageItem === 'function' && typeof window !== 'undefined') {
          sh.writeStorageItem(window, LIT_CBM_PREFS_KEY, payload);
        } else {
          var ls = window.localStorage;
          if (ls && typeof ls.setItem === 'function') ls.setItem(LIT_CBM_PREFS_KEY, payload);
        }
      } catch (_) {}
    });
  }
  var seededUdlForm = '';
  function seedLitUdlDefaults() {
    try {
      var raw = readStorage(SHARED_UDL_KEY, '');
      if (!raw) return;
      var parsed = parseJsonHelper(raw, null);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
      var ff = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      if (has(PRINT_FONTS, ff) && $('f-lit-font')) $('f-lit-font').value = ff;
      var ps = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      if ((ps === 'a4' || ps === 'letter') && $('f-lit-page-size')) $('f-lit-page-size').value = ps;
      var fm = typeof parsed.form === 'string' ? parsed.form.trim().toUpperCase() : '';
      if (fm === 'A' || fm === 'B' || fm === 'C') seededUdlForm = fm;
    } catch (_) {}
  }
  function applySeededLitForm() {
    if (!seededUdlForm || !$('f-lit-form')) return;
    if (Array.prototype.some.call($('f-lit-form').options, function (o) { return o.value === seededUdlForm; })) {
      $('f-lit-form').value = seededUdlForm;
      syncLitCbmControls(true);
    }
  }
  function openLitFollowupPractice(openScript) {
    var wantScript = openScript === true;
    setText('lit-cbm-problem', '');
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    var fallbackScriptUrl = kind === 'ORF'
      ? 'packets-read-along.html#script=1'
      : kind === 'NWF'
        ? 'packets-make.html#activities=blending,mapping&script=1'
        : 'packets-symbol-runner.html#script=1';
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.redirectDraft !== 'function') {
      if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
      setText('lit-cbm-problem', 'Follow-up handoff is not available on this browser.');
      return;
    }
    var fd = litLive.formData || (builder && typeof builder.getLiteracyCbmFormData === 'function'
      ? builder.getLiteracyCbmFormData({ kind: kind, grade: grade, form: form, ranType: ranTypeNow(), banks: getMergedLitBanks() }) : null);
    var learner = String(($('f-lit-learner') && $('f-lit-learner').value) || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    var studentCodes = learner ? [learner] : [];
    var liveScore = fd ? currentLitLiveScore() : null;
    var missed = (liveScore && Array.isArray(liveScore.missedItems)) ? liveScore.missedItems : [];

    if (kind === 'ORF') {
      var passage = (fd && typeof fd.passage === 'string' && fd.passage.trim())
        ? fd.passage.trim()
        : ((fd && Array.isArray(fd.items)) ? fd.items.map(function (it) { return it.label; }).join(' ') : '');
      if (!passage) {
        if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
        setText('lit-cbm-problem', 'No ORF passage is loaded to send to Read-Along.');
        return;
      }
      var orfTitle = 'Repeated Reading: ' + ((fd && fd.title) || ('Grade ' + grade + ' Form ' + form));
      var orfRes = null;
      try { orfRes = buildCurrentResultJson(); } catch (_) { orfRes = null; }
      var orfSum = orfRes && orfRes.summary ? orfRes.summary : null;
      var wcpmSummary = orfSum && orfSum.score != null ? (orfSum.score + ' WCPM (' + orfSum.accuracyPct + '% accuracy)') : '';
      var miscuePairs = [
        ['Substitutions', Number(($('f-lit-sub') && $('f-lit-sub').value) || 0) || 0],
        ['Omissions', Number(($('f-lit-om') && $('f-lit-om').value) || 0) || 0],
        ['Insertions', Number(($('f-lit-ins') && $('f-lit-ins').value) || 0) || 0],
        ['Told (3s hesitation)', Number(($('f-lit-told') && $('f-lit-told').value) || 0) || 0],
      ].filter(function (p) { return p[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; });
      var topMiscuePattern = miscuePairs.length ? (miscuePairs[0][0] + ' (' + miscuePairs[0][1] + ')') : '';
      var orfDraft = {
        kind: 'cbm_orf',
        mode: 'practice',
        title: orfTitle.slice(0, 120),
        text: passage.slice(0, 6000),
        lang: 'en',
        studentCodes: studentCodes,
        wcpmSummary: wcpmSummary,
        topMiscuePattern: topMiscuePattern,
        focusSummary: missed.length ? ('Missed words: ' + missed.slice(0, 12).map(function (m) { return typeof m === 'string' ? m : (m.item || m.label || m.word || ''); }).filter(Boolean).join(', ')) : 'Repeated reading practice from ORF check',
      };
      if (wantScript) orfDraft.openScript = true;
      handoff.redirectDraft(orfDraft, 'packets-read-along.html').catch(function (err) {
        if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
        setText('lit-cbm-problem', 'Could not open Read-Along (' + said(err) + ').');
      });
      return;
    }
    if (kind === 'NWF') {
      var nwfDraft = {
        kind: 'cbm_nwf',
        title: ('NWF Follow-Up: ' + ((fd && fd.title) || ('Grade ' + grade + ' Form ' + form))).slice(0, 120),
        activities: ['blending', 'mapping'],
        studentCodes: studentCodes,
        focusSummary: 'Blending and sound mapping practice after ' + ((fd && fd.title) || 'NWF check'),
      };
      if (wantScript) nwfDraft.openScript = true;
      handoff.redirectDraft(nwfDraft, 'packets-make.html').catch(function (err) {
        if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
        setText('lit-cbm-problem', 'Could not open phonics and sound practice (' + said(err) + ').');
      });
      return;
    }
    // LNF or RAN -> Symbol Runner
    var syms = [];
    var pushSym = function (v) {
      var s = String(v || '').trim();
      if (s && syms.indexOf(s) < 0 && syms.length < 24) syms.push(s);
    };
    // 2026-12-09: a picture's name is a word to read, so it is not sent as a symbol to name.
    var namesPictures = !!(fd && fd.ranType === 'pictures');
    if (!namesPictures) missed.forEach(function (m) { pushSym(typeof m === 'string' ? m : (m && (m.item || m.label || m.letter || m.word))); });
    if (!namesPictures && syms.length < 4 && fd && Array.isArray(fd.items)) {
      fd.items.forEach(function (it) { if (syms.length < 16) pushSym(it.label || it.letter); });
    }
    var srDraft = {
      kind: 'cbm_lnf_ran',
      measure: kind === 'RAN' ? 'ran' : 'lnf',
      title: (kind + ' Fluency Practice: ' + ((fd && fd.title) || ('Grade ' + grade + ' Form ' + form))).slice(0, 120),
      missedItems: syms,
      studentCodes: studentCodes,
      focusSummary: kind + ' rapid naming practice' + (missed.length ? (' (' + missed.length + ' flagged items)') : ''),
    };
    if (wantScript) srDraft.openScript = true;
    handoff.redirectDraft(srDraft, 'packets-symbol-runner.html').catch(function (err) {
      if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
      setText('lit-cbm-problem', 'Could not open quick-naming practice (' + said(err) + ').');
    });
  }
  function openLitCbmScript() {
    openLitFollowupPractice(true);
  }
  function cleanCbmLearnerCode(raw) {
    var t = String(raw == null ? '' : raw);
    try {
      t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      t = t.replace(/[^\w .-]+/g, '');
    }
    return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }
  function applyHashSelection() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '').trim();
    if (!raw) return;
    var map = Object.create(null);
    var remaining = [];
    raw.split('&').forEach(function (pair) {
      var eq = pair.indexOf('=');
      if (eq <= 0) { if (pair) remaining.push(pair); return; }
      var k = pair.slice(0, eq).trim().toLowerCase();
      var v = '';
      try { v = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, ' ')).trim(); } catch (_) { v = ''; }
      if (k === 'learners' || k === 'learner') {
        if (v) map.learners = v;
        return; // scrubbed from history immediately
      }
      remaining.push(pair);
      if (v) map[k] = v;
    });
    if (map.learners) {
      var allCodes = String(map.learners).split(/[\r\n,;]+/).map(cleanCbmLearnerCode).filter(function (c) { return c && c !== 'SmallGroup'; });
      var firstCode = allCodes[0] || '';
      if (firstCode && $('f-lit-learner')) {
        $('f-lit-learner').value = firstCode;
      }
      var sh = studioHelpers();
      if (allCodes.length && sh && typeof sh.mountLearnersRibbon === 'function') {
        sh.mountLearnersRibbon(doc, { learners: allCodes, label: 'Screening roster' });
      }
      if (window.history && typeof window.history.replaceState === 'function' && window.location) {
        var nextHash = remaining.length ? ('#' + remaining.join('&')) : '';
        try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '') + nextHash); } catch (_) {}
      }
    }
    if (!litCatalog) return;
    if (map.kind) {
      var upper = map.kind.toUpperCase();
      if (litCatalog[upper] && litCatalog[upper].available && $('f-lit-kind')) $('f-lit-kind').value = upper;
    }
    syncLitCbmControls(false);
    if (map.grade && $('f-lit-grade')) {
      var gv = map.grade.toUpperCase() === 'K' ? 'K' : map.grade;
      if (Array.prototype.some.call($('f-lit-grade').options, function (o) { return o.value === gv; })) {
        $('f-lit-grade').value = gv;
        syncLitCbmControls(true);
      }
    }
    if (map.form && $('f-lit-form')) {
      var fv = map.form.toUpperCase();
      if (Array.prototype.some.call($('f-lit-form').options, function (o) { return o.value === fv; })) {
        $('f-lit-form').value = fv;
        syncLitCbmControls(true);
      }
    }
  }

  function revokeCbmClipBlob() {
    if (cbmClipBlobUrl) {
      try { URL.revokeObjectURL(cbmClipBlobUrl); } catch (_) {}
      cbmClipBlobUrl = '';
    }
  }
  function parseCbmOralFilename(fileName) {
    var base = String(fileName || '').split(/[\\/]/).pop() || '';
    var m = /^oral-reading-([a-z0-9_-]+)-step(\d+)-(\d{4}-\d{2}-\d{2})\.(?:webm|ogg|wav|mp4)$/i.exec(base);
    if (m) {
      return {
        learner: cleanCbmLearnerCode(m[1]),
        step: Math.max(1, Math.min(16, Number(m[2]) || 1)),
        date: m[3],
        title: 'Step ' + Math.max(1, Math.min(16, Number(m[2]) || 1)) + ' Oral Reading Clip',
      };
    }
    var stem = base.replace(/\.(?:webm|ogg|wav|mp4)$/i, '').replace(/[^a-z0-9_-]+/gi, ' ').trim();
    return {
      learner: cleanCbmLearnerCode(stem.split(/[\s_-]+/)[0] || ''),
      step: 1,
      date: '',
      title: stem ? stem.slice(0, 80) : 'Oral Reading Clip',
    };
  }
  function setCbmClipSpeed(rate) {
    var r = (rate === 1.25 || rate === 1.5) ? rate : 1;
    var audio = $('lit-cbm-clip-audio');
    if (audio) {
      try { audio.playbackRate = r; } catch (_) {}
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-cbm-speed]'), function (btn) {
      var on = Number(btn.getAttribute('data-cbm-speed')) === r;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.classList.toggle('btn-primary', on);
    });
  }
  function clearCbmAsyncClip() {
    revokeCbmClipBlob();
    cbmAsyncClips = [];
    var audio = $('lit-cbm-clip-audio');
    if (audio) {
      try { audio.pause(); } catch (_) {}
      audio.removeAttribute('src');
      try { if (typeof audio.load === 'function') audio.load(); } catch (_) {}
    }
    show('lit-cbm-clip-player-wrap', false);
    show('lit-cbm-clip-select', false);
    show('lit-cbm-clip-select-label', false);
    setText('lit-cbm-clip-status', '');
    if ($('lit-cbm-clip-file')) $('lit-cbm-clip-file').value = '';
    loadLitLiveForm(false);
  }
  function applyCbmClipWordsToGrid(clip) {
    if (!clip || !Array.isArray(clip.words) || !clip.words.length) return;
    if ($('f-lit-kind') && $('f-lit-kind').value !== 'ORF') {
      $('f-lit-kind').value = 'ORF';
      syncLitCbmControls(false, false);
    }
    var words = clip.words.slice(0, 350);
    var items = words.map(function (w, idx) { return { index: idx, label: String(w) }; });
    var lines = [];
    for (var i = 0; i < items.length; i += 10) {
      var slice = items.slice(i, i + 10);
      lines.push({
        lineNum: Math.floor(i / 10) + 1,
        cumulative: i + slice.length,
        entries: slice,
      });
    }
    litLive.formData = {
      kind: 'ORF',
      grade: litGradeNow() || '3',
      form: litFormNow() || 'A',
      name: 'Oral Reading Fluency (Async Clip)',
      title: clip.title || 'Async Oral Reading Clip',
      unitLabel: 'WCPM',
      timeLimitS: (clip.durationSec && clip.durationSec > 0) ? Math.min(600, Math.round(clip.durationSec)) : 60,
      totalCount: items.length,
      passage: clip.text || words.join(' '),
      passageText: clip.text || words.join(' '),
      items: items,
      lines: lines,
    };
    resetLitLiveCompanion(false);
    if (clip.durationSec && clip.durationSec > 0) {
      litLive.elapsedSec = Math.min(600, Math.round(clip.durationSec));
      if ($('f-lit-seconds')) $('f-lit-seconds').value = String(litLive.elapsedSec);
    }
    litLive.lastAttemptedIndex = items.length - 1;
    drawLitTimerDisplay();
    refreshLitGridButtons();
    drawLitLiveSummary(true);
  }
  function loadSelectedCbmClip(idx) {
    var clip = cbmAsyncClips[idx];
    if (!clip) return;
    var audio = $('lit-cbm-clip-audio');
    if (audio) {
      audio.src = clip.blobUrl || clip.dataUrl || '';
      try { if (typeof audio.load === 'function') audio.load(); } catch (_) {}
      setCbmClipSpeed(1);
    }
    show('lit-cbm-clip-player-wrap', true);
    if (clip.learner && $('f-lit-learner')) $('f-lit-learner').value = clip.learner;
    if (clip.date && /^\d{4}-\d{2}-\d{2}/.test(clip.date) && $('f-lit-date')) $('f-lit-date').value = clip.date.slice(0, 10);
    if (clip.durationSec && clip.durationSec > 0 && $('f-lit-seconds')) {
      $('f-lit-seconds').value = String(Math.min(600, Math.round(clip.durationSec)));
    }
    if (Array.isArray(clip.words) && clip.words.length) {
      applyCbmClipWordsToGrid(clip);
      setText('lit-cbm-clip-status', 'Loaded "' + clip.title + '" (' + clip.words.length + ' words' + (clip.durationSec ? (', ' + clip.durationSec + 's') : '') + ') into the tap-to-score grid below.');
    } else {
      if ($('f-lit-kind') && $('f-lit-kind').value !== 'ORF') {
        $('f-lit-kind').value = 'ORF';
        syncLitCbmControls(false, false);
      }
      setText('lit-cbm-clip-status', 'Loaded audio clip "' + clip.title + '". Pick the matching ORF passage above or tap words below while listening.');
    }
    updateLitScorePreview();
  }
  function handleLitClipFile(file) {
    if (!file) return;
    var fName = String(file.name || '');
    var fType = String(file.type || '').toLowerCase();
    revokeCbmClipBlob();
    cbmAsyncClips = [];
    if (/\.(?:webm|ogg|wav)$/i.test(fName) || /^audio\//i.test(fType)) {
      var meta = parseCbmOralFilename(fName);
      try { cbmClipBlobUrl = URL.createObjectURL(file); } catch (_) { cbmClipBlobUrl = ''; }
      if (!cbmClipBlobUrl) {
        setText('lit-cbm-clip-status', 'Could not open that audio clip in this browser.');
        return;
      }
      cbmAsyncClips = [{
        title: meta.title,
        learner: meta.learner,
        date: meta.date,
        durationSec: 0,
        words: [],
        text: '',
        blobUrl: cbmClipBlobUrl,
        dataUrl: '',
      }];
      show('lit-cbm-clip-select', false);
      show('lit-cbm-clip-select-label', false);
      loadSelectedCbmClip(0);
      return;
    }
    if (/\.json$/i.test(fName) || fType.indexOf('json') >= 0) {
      var readerPromise = typeof file.text === 'function' ? file.text() : Promise.reject(new Error('Cannot read file'));
      readerPromise.then(function (rawTxt) {
        var parsed = parseJsonHelper(rawTxt, null);
        if (!parsed || typeof parsed !== 'object') {
          setText('lit-cbm-clip-status', 'That file is not valid JSON.');
          return;
        }
        var rawClips = Array.isArray(parsed.oralClips) ? parsed.oralClips : (parsed.payload && Array.isArray(parsed.payload.oralClips) ? parsed.payload.oralClips : []);
        var topLearner = cleanCbmLearnerCode(parsed.learner || parsed.learnerCode || parsed.studentCode || parsed.code || '');
        var valid = [];
        rawClips.forEach(function (c, idx) {
          if (!c || typeof c !== 'object') return;
          var du = typeof c.dataUrl === 'string' ? c.dataUrl.trim() : '';
          if (!du || du.length > 360000 || !SAFE_CLIP_DATA_URL_RE.test(du)) return;
          var txt = String(c.text || '').replace(/\s+/g, ' ').trim().slice(0, 2400);
          var words = Array.isArray(c.words)
            ? c.words.map(function (w) { return String(w || '').trim(); }).filter(Boolean).slice(0, 350)
            : (txt ? txt.split(/\s+/).filter(Boolean).slice(0, 350) : []);
          valid.push({
            title: String(c.title || ('Step ' + (c.step || 1) + ' Clip ' + (idx + 1))).slice(0, 100),
            learner: cleanCbmLearnerCode(c.learner || topLearner),
            date: String(c.recordedAt || '').slice(0, 10),
            durationSec: (Number(c.durationSec) > 0) ? Math.min(600, Math.round(Number(c.durationSec))) : 0,
            words: words,
            text: txt || words.join(' '),
            dataUrl: du,
            blobUrl: '',
          });
        });
        if (!valid.length) {
          setText('lit-cbm-clip-status', 'No playable oralClips audio recordings were found in that JSON file.');
          return;
        }
        cbmAsyncClips = valid;
        var sel = $('lit-cbm-clip-select');
        if (sel) {
          sel.textContent = '';
          valid.forEach(function (cl, i) {
            var opt = el('option', '', (cl.learner ? (cl.learner + ' — ') : '') + cl.title + (cl.durationSec ? (' (' + cl.durationSec + 's)') : ''));
            opt.value = String(i);
            sel.appendChild(opt);
          });
          show('lit-cbm-clip-select', valid.length > 1);
          show('lit-cbm-clip-select-label', valid.length > 1);
        }
        loadSelectedCbmClip(0);
      }).catch(function () {
        setText('lit-cbm-clip-status', 'Could not read that JSON file.');
      });
      return;
    }
    setText('lit-cbm-clip-status', 'Choose a .webm, .ogg, .wav clip or a Pathway Turn-In JSON containing oralClips.');
  }

  function setupLiteracyDraft() {
    var h = window.AlloPacketTeacherDrafts;
    if (!h) return;
    h.mount({ editor: 'literacy-cbm', fields: 'f-lit-ran-type f-lit-ran-stop f-lit-page-size f-lit-font f-lit-mute',
      clear: 'f-lit-learner f-lit-examiner f-lit-date',
      capture: function () { return { kind: litKindNow(), grade: litGradeNow(), form: litFormNow() }; },
      validate: function (s) {
        return h.shape(s, { kind: '', grade: '', form: '' }) && /^(ORF|NWF|LNF|RAN)$/.test(s.kind) &&
          litFormsFor(s.kind, s.grade).some(function (f) { return f.form === s.form; });
      },
      beforeOpen: function () { h.check(!hasUnsavedLitWork(), 'Finish and save the current observation before opening another setup.'); },
      apply: function (s) {
        $('f-lit-kind').value = s.kind;
        ranTypePicked = true;
        fillSelect($('f-lit-grade'), [[s.grade, s.grade]]);
        fillSelect($('f-lit-form'), [[s.form, s.form]]);
        syncLitCbmControls(true, true);
      },
      note: 'This saves the measure, form and print options. Keep observation markings, names and timers in the separate assessment record.' });
  }
  function start() {
    builder = window.AlloPacketChecks;
    if (!builder || typeof builder.listLiteracyCbmForms !== 'function') {
      show('cbm-workspace', false);
      show('load-problem', true);
      return;
    }
    litCatalog = builder.listLiteracyCbmForms(getMergedLitBanks());
    var any = ['ORF', 'NWF', 'LNF', 'RAN'].some(function (k) { return litCatalog[k] && litCatalog[k].available; });
    if (!any) {
      show('cbm-workspace', false);
      show('load-problem', true);
      return;
    }
    if (typeof window !== 'undefined') {
      window.AlloLitCbmBenchmarks = Object.freeze({
        PASSAGES: BENCHMARK_ORF_PASSAGES,
        HASBROUCK_TINDAL_50TH: HASBROUCK_TINDAL_50TH,
        findPassage: findBenchmarkPassage,
        getMergedBanks: getMergedLitBanks,
        getByGrade: function (grade) {
          var g = String(grade || '').trim();
          return BENCHMARK_ORF_PASSAGES.filter(function (p) { return p.grade === g; });
        },
        getBySeason: function (season) {
          var s = String(season || '').trim().toLowerCase();
          return BENCHMARK_ORF_PASSAGES.filter(function (p) { return p.season.toLowerCase() === s; });
        },
      });
      window.AlloLitCbmRecorder = {
        isSupported: isMicRecorderSupported,
        start: function () { recState.enabled = true; if ($('f-lit-record-mic')) $('f-lit-record-mic').checked = true; return startCbmRecording('record_again'); },
        stop: function () { stopCbmRecording(true); },
        clear: function (reason) { clearCbmRecording(reason || 'clear'); },
        getState: function () {
          return {
            enabled: recState.enabled,
            recording: recState.recording,
            hasBlobUrl: !!recState.blobUrl,
            blobUrl: recState.blobUrl,
            lastClearReason: recState.lastClearReason,
            revokedCount: recState.revokedCount,
            stoppedTracksCount: recState.stoppedTracksCount,
            unavailableReason: recState.unavailableReason,
          };
        },
      };
      window.AlloLitCbmPrint = {
        buildExaminerHtml: function (overrides) {
          var o = overrides && typeof overrides === 'object' ? overrides : {};
          var fontEntry = printFontEntry(o.fontFamily || litFontNow());
          var useCvd = o.cvdPalette != null ? !!o.cvdPalette : cvdPalette;
          var sheet = builder.buildLiteracyCbmExaminerHtml(
            o.kind || litKindNow(),
            (o.grade || litGradeNow()) + '-' + (o.form || litFormNow()),
            {
              pageSize: o.pageSize || litPageSizeNow(),
              fontFamily: fontEntry.docx,
              learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
              examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
              date: ($('f-lit-date') && $('f-lit-date').value) || '',
              stopAtS: ranStopNow(),
              ranType: ranTypeNow(),
              banks: getMergedLitBanks(),
            }
          );
          return applyLitHtmlFont(sheet.html, fontEntry.id, useCvd);
        },
      };
    }
    ensureSrStatus();
    cvdPalette = readLitCvdPref();
    mountCvdPaletteToggle();
    if ($('f-lit-record-mic')) $('f-lit-record-mic').addEventListener('change', onMicToggleChange);
    if ($('lit-cbm-rec-start')) $('lit-cbm-rec-start').addEventListener('click', function () { startCbmRecording('record_again'); });
    if ($('lit-cbm-rec-stop')) $('lit-cbm-rec-stop').addEventListener('click', function () { stopCbmRecording(true); });
    if ($('lit-cbm-rec-again')) $('lit-cbm-rec-again').addEventListener('click', function () { startCbmRecording('record_again'); });
    if ($('lit-cbm-rec-clear')) $('lit-cbm-rec-clear').addEventListener('click', function () { clearCbmRecording('clear'); });
    if ($('lit-cbm-model-rate')) $('lit-cbm-model-rate').addEventListener('click', function () {
      var btn = $('lit-cbm-model-rate');
      var audio = $('lit-cbm-model-audio');
      var nextOn = !(btn && btn.getAttribute('aria-pressed') === 'true');
      if (btn) btn.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
      if (audio) {
        try {
          audio.defaultPlaybackRate = nextOn ? 0.85 : 1.0;
          audio.playbackRate = nextOn ? 0.85 : 1.0;
          if ('preservesPitch' in audio) audio.preservesPitch = true;
        } catch (_) {}
      }
    });
    bindUdlAudioRate($('lit-cbm-rec-audio'));
    bindUdlAudioRate($('lit-cbm-model-audio'));
    doc.addEventListener('visibilitychange', onVisibilityPurge);
    if ($('f-lit-kind')) $('f-lit-kind').addEventListener('change', function () { syncLitCbmControls(false, true); });
    if ($('f-lit-grade')) $('f-lit-grade').addEventListener('change', function () { syncLitCbmControls(true, true); });
    if ($('f-lit-ran-type')) $('f-lit-ran-type').addEventListener('change', function () { ranTypePicked = true; syncLitCbmControls(true, true); });
    if ($('f-lit-ran-stop')) $('f-lit-ran-stop').addEventListener('change', function () { syncLitCbmControls(true, true); });
    if ($('f-lit-form')) $('f-lit-form').addEventListener('change', function () { syncLitCbmControls(true, true); });
    if ($('lit-cbm-download')) $('lit-cbm-download').addEventListener('click', downloadLitExaminerSheet);
    if ($('lit-cbm-download-docx')) $('lit-cbm-download-docx').addEventListener('click', downloadLitExaminerDocx);
    if ($('lit-cbm-timer-start')) $('lit-cbm-timer-start').addEventListener('click', startLitTimer);
    if ($('lit-cbm-timer-pause')) $('lit-cbm-timer-pause').addEventListener('click', pauseLitTimer);
    if ($('lit-cbm-timer-restart')) $('lit-cbm-timer-restart').addEventListener('click', restartLitTimerOnly);
    if ($('lit-cbm-timer-reset')) $('lit-cbm-timer-reset').addEventListener('click', function () { resetLitLiveCompanion(true); });
    if ($('cbm-next-student-btn')) $('cbm-next-student-btn').addEventListener('click', resetForNextStudent);
    if ($('lit-cbm-timer-stop-mark')) $('lit-cbm-timer-stop-mark').addEventListener('click', stopAndMarkLitLast);
    if ($('lit-cbm-undo')) $('lit-cbm-undo').addEventListener('click', undoLitTap);
    if ($('lit-cbm-export-json')) $('lit-cbm-export-json').addEventListener('click', exportLitResultJson);
    if ($('lit-cbm-open-results')) $('lit-cbm-open-results').addEventListener('click', openLitResultInResults);
    if ($('lit-cbm-followup')) $('lit-cbm-followup').addEventListener('click', openLitFollowupPractice);
    if ($('lit-cbm-clip-file')) {
      if (window.location.hash === '#lit-cbm-clip-fold') {
        $('lit-cbm-clip-fold').open = true;
        $('lit-cbm-clip-file').focus();
      }
      $('lit-cbm-clip-file').addEventListener('change', function (ev) {
        var f = ev && ev.target && ev.target.files && ev.target.files[0];
        if (f) handleLitClipFile(f);
      });
    }
    if ($('lit-cbm-clip-select')) {
      $('lit-cbm-clip-select').addEventListener('change', function () {
        loadSelectedCbmClip(Number($('lit-cbm-clip-select').value) || 0);
      });
    }
    if ($('lit-cbm-clip-clear')) $('lit-cbm-clip-clear').addEventListener('click', clearCbmAsyncClip);
    Array.prototype.forEach.call(doc.querySelectorAll('[data-cbm-speed]'), function (btn) {
      btn.addEventListener('click', function () { setCbmClipSpeed(Number(btn.getAttribute('data-cbm-speed')) || 1); });
    });
    if ($('lit-cbm-clip-audio')) {
      $('lit-cbm-clip-audio').addEventListener('loadedmetadata', function () {
        var a = $('lit-cbm-clip-audio');
        if (a && isFinite(a.duration) && a.duration > 0) {
          var sec = Math.max(1, Math.min(600, Math.round(a.duration)));
          if ($('f-lit-seconds') && (!Number($('f-lit-seconds').value) || Number($('f-lit-seconds').value) === 60)) {
            $('f-lit-seconds').value = String(sec);
            litLive.elapsedSec = sec;
            drawLitTimerDisplay();
            drawLitLiveSummary(true);
          }
        }
      });
    }
    mountCopyScriptButton();
    if ($('lit-cbm-open-script')) $('lit-cbm-open-script').addEventListener('click', openLitCbmScript);
    mountCopyScoreButton();
    mountLitShortcutsLegend();
    var wireLitRovingBar = function (bar) {
      if (!bar) return;
      bar.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
        var btns = Array.prototype.filter.call(bar.querySelectorAll('button'), function (b) { return !b.hidden && !b.disabled; });
        if (!btns.length) return;
        var cur = btns.indexOf(doc.activeElement);
        if (cur < 0) return;
        ev.preventDefault();
        var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        if (btns[nextIdx] && typeof btns[nextIdx].focus === 'function') btns[nextIdx].focus();
      });
    };
    wireLitRovingBar($('lit-cbm-mode-bar'));
    wireLitRovingBar($('lit-cbm-timer-bar') && $('lit-cbm-timer-bar').querySelector('.ws-ie-toolbar'));
    doc.addEventListener('keydown', onLitKeydown);
    var syncErrorsFromMiscues = function () {
      var subV = Math.max(0, Math.round(Number(($('f-lit-sub') && $('f-lit-sub').value) || 0) || 0));
      var omV = Math.max(0, Math.round(Number(($('f-lit-om') && $('f-lit-om').value) || 0) || 0));
      var insV = Math.max(0, Math.round(Number(($('f-lit-ins') && $('f-lit-ins').value) || 0) || 0));
      var toldV = Math.max(0, Math.round(Number(($('f-lit-told') && $('f-lit-told').value) || 0) || 0));
      var mSum = subV + omV + insV + toldV;
      var errEl = $('f-lit-errors');
      if (errEl) {
        var curErr = Math.max(0, Math.round(Number(errEl.value || 0) || 0));
        if (mSum > curErr || curErr === lastSyncedMiscueSum) errEl.value = String(mSum);
      }
      lastSyncedMiscueSum = mSum;
      updateLitScorePreview();
    };
    ['f-lit-sub', 'f-lit-om', 'f-lit-ins', 'f-lit-told'].forEach(function (id) {
      var node = $(id);
      if (node) node.addEventListener('input', syncErrorsFromMiscues);
    });
    ['f-lit-learner', 'f-lit-examiner', 'f-lit-date', 'f-lit-attempted', 'f-lit-errors', 'f-lit-seconds', 'f-lit-sc'].forEach(function (id) {
      var node = $(id);
      if (node) node.addEventListener('input', updateLitScorePreview);
    });
    seedLitUdlDefaults();
    seedLitMutePref();
    syncLitCbmControls(false);
    applySeededLitForm();
    applyHashSelection();
    setupLiteracyDraft();
    window.addEventListener('beforeunload', function (ev) {
      if (!hasUnsavedLitWork()) return;
      ev.preventDefault();
      ev.returnValue = '';
      return '';
    });
    window.addEventListener('pagehide', function () {
      stopLitTimer();
      revokeCbmClipBlob();
      clearCbmRecording('pagehide');
      doc.removeEventListener('keydown', onLitKeydown);
      doc.removeEventListener('visibilitychange', onVisibilityPurge);
    });
  }

  try { start(); } catch (error) {
    show('cbm-workspace', false);
    setText('load-problem-text', 'The page stopped while starting (' + said(error) + '). Load the page again.');
    show('load-problem', true);
  }
})();
