#!/usr/bin/env node
'use strict';

// Full AP Art History study layers:
// - 10 Quick Reference Cards (1 per unit)
// - 40 Glossary Terms (4 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 6 Unscored AP Art History FRQ Workshops covering all 6 official FRQ tasks:
//     FRQ 1 Long Essay Comparison, FRQ 2 Long Essay Visual/Contextual Analysis,
//     FRQ 3 Visual Analysis, FRQ 4 Contextual Analysis, FRQ 5 Attribution,
//     FRQ 6 Continuity and Change
//   (100% unique prompt, stimulus, taskParts, planningFrame, successCriteria, commonPitfalls, sampleOutline)
// - Builders for flashcards (30, all back >= 80 chars), memoryAids (10),
//   topicDiagnosticRoutes (30), studySessionPlans (10), spacedReviewPlans (10),
//   unitReviewRoutes (10), reviewLadders (3), and practiceForms (3 x 80-MCQ internal forms).

const { APAH_UNITS, unitReferences } = require('./ap_art_history_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP Art History FRQ written-response planning workshop with synthetic text-accessible artwork descriptions. AlloFlow does not score essays. Not an official College Board image, prompt, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Global Prehistory (30,000-500 BCE): Mobility, Megaliths & Evidence',
      purpose: 'Connects Paleolithic portability, Neolithic monumental labor, abrasive stone/jade techniques, and archaeological interpretation.',
      checklist: [
        'Link compact scale (Apollo 11 Stones, Tlatilco figurines) to mobility or burial rites; link Stonehenge to sedentary solstice labor.',
        'Specify technical mastery: twisted perspective (Lascaux), mortise-and-tenon sarsens (Stonehenge), sand-abraded nephrite (Jade Cong), dentate stamping (Lapita).',
        'Qualify prehistoric interpretations using physical site evidence (faunal bones, climate history, patina wear) rather than invented certainty.',
      ],
      formulas: [
        'Paleolithic -> Neolithic Shift = Mobile portable slabs/cave pigments -> Permanent villages, large pottery, astronomical megaliths.',
        'Material Prestige Rule = Material hardness or scarcity (nephrite jade, greywacke, sarsens) -> Specialized labor and elite ritual rank.',
        'Interpretive Method = Stratigraphy + radiocarbon + orientation + cautious ethnographic analogy (zero written captions).',
      ],
      decisionRules: [
        'When horns face forward on a profile animal -> identify twisted perspective (composite view).',
        'When Saharan rock art shows cattle and dancers -> cite the fertile African Humid Period climate.',
        'When asked why early hunting-magic theories shifted -> note painted species rarely match local food bone piles.',
      ],
      cautions: [
        'Never claim prehistoric artisans carved hard nephrite jade cong tubes using iron blades.',
        'Do not describe Stonehenge as held together with Roman concrete mortar or vaulted arches.',
        'Avoid claiming any single modern hypothesis proves exact spoken prehistoric prayers.',
      ],
    },
    {
      unit: 2,
      title: 'Ancient Mediterranean (3500 BCE-300 CE): Canons, Orders & Concrete',
      purpose: 'Separates Mesopotamian, Egyptian, Greek, Etruscan, and Roman architectural engineering, sculptural styles, and imperial messaging.',
      checklist: [
        'Contrast Mesopotamian mudbrick ziggurats (temple platforms) with Egyptian stone pyramids (royal tombs) and axial Karnak pylon halls.',
        'Track Greek sculpture: Archaic stiffness (Kouros) -> Classical contrapposto (Doryphoros) -> Hellenistic drama (Seated Boxer, Pergamon).',
        'Compare Greek post-and-lintel orders (Doric, Ionic, Corinthian), Etruscan frontal terracotta temples, and Roman concrete vaults (Pantheon, Colosseum).',
      ],
      formulas: [
        'Egyptian Permanence = Hard stone + frontal stance + engaged back slab -> Eternal vessel for ka (briefly relaxed in curving Amarna style).',
        'Roman Portraiture Split = Republican verism (aged gravitas) vs. Augustan idealism (Classical youth + divine lineage).',
        'Pantheon Engineering = Graded concrete aggregate (heavy basalt below -> light pumice top) + coffers + oculus -> 142-ft dome.',
      ],
      decisionRules: [
        'When a Greek marble temple blends Doric columns with a continuous narrative frieze -> cite the Parthenon\'s Doric-Ionic civic synthesis.',
        'When an empire blends Egyptian cornices, Greek drapery, and bull capitals -> identify Achaemenid cosmopolitan Persepolis.',
        'When asked how ancient marble actually looked -> cite microscopic polychromy proving vivid original paint.',
      ],
      cautions: [
        'Never confuse a Mesopotamian ziggurat with an Egyptian burial pyramid.',
        'Do not claim Classical Greek temples stood intentionally bare white marble.',
        'Never confuse Roman Republican wrinkled verism with idealized youthful Augustan portraiture.',
      ],
    },
    {
      unit: 3,
      title: 'Early Europe & Colonial Americas (200-1750 CE): Vaults, Reform & Hybridity',
      purpose: 'Maps Early Christian, Byzantine, Islamic Iberia, Romanesque, Gothic, Renaissance, Baroque, and Viceregal Colonial American art.',
      checklist: [
        'Trace sacred vaulting: Basilica timber (Santa Sabina) -> Pendentive dome (Hagia Sophia) -> Barrel vault (Sainte-Foy) -> Pointed rib + flying buttress (Chartres).',
        'Contrast Italian Renaissance fresco/linear perspective with Northern oil glazes/intaglio prints (van Eyck, Durer) and Mannerist elongation.',
        'Separate Catholic Counter-Reformation Baroque (Caravaggio, Bernini) from Protestant Dutch domestic realism (Vermeer, Ruysch) and Viceregal hybridity (enconchado, casta).',
      ],
      formulas: [
        'Gothic Light Formula = Pointed arch + ribbed groin vault + exterior flying buttress -> Skeletal piers + vast stained glass.',
        'Baroque Split = Papal Rome (tenebrism, gilded ecstasy, multimedia drama) vs. Dutch Republic (merchant portraits, still lifes, quiet interiors).',
        'Manila Galleon Hybridity = Japanese folding byobu + Mexican mother-of-pearl enconchado + European battle prints -> Viceregal biombo.',
      ],
      decisionRules: [
        'When gold tesserae flatten bodies into weightless frontal light -> attribute to Byzantine imperial mosaic tradition.',
        'When an Andean archangel wears Spanish brocade and carries a firearm -> explain Counter-Reformation-Inka syncretism.',
        'When analyzing Velazquez\'s Las Meninas -> link his self-portrait and Cross of Santiago to painting\'s noble intellectual status.',
      ],
      cautions: [
        'Never group quiet Dutch Protestant genre painting under extravagant Papal Counter-Reformation Baroque.',
        'Remember Michelangelo painted the Sistine Chapel in rapid buon fresco, whereas Leonardo used experimental dry-wall oil/tempera.',
        'Never treat Viceregal Colonial Latin American art as passive imitation lacking Indigenous or Asian input.',
      ],
    },
    {
      unit: 4,
      title: 'Later Europe & Americas (1750-1980 CE): Modernism, Steel & Critique',
      purpose: 'Organizes Rococo through Neoclassicism, Romanticism, Realism, Impressionism, Avant-Gardes, Modernist Architecture, Pop, Earthworks, and Feminism.',
      checklist: [
        'Sequence 19th-century pivots: Rococo -> Neoclassicism (David) -> Romanticism (Goya, Turner) -> Realism (Courbet) -> Impressionism/Post-Impressionism.',
        'Connect technological and global catalysts: photography, tube paints, steel frames, Japonisme (Cassatt), and African masks (Picasso).',
        'Contrast International Style (Villa Savoye, Seagram) vs. organic architecture (Fallingwater), plus Dada readymades, Abstract Expressionism, Pop, Earthworks, and Feminism.',
      ],
      formulas: [
        'Le Corbusier Five Points = Pilotis + Free facade + Open plan + Ribbon windows + Roof garden (reinforced concrete).',
        'Postwar Pivot = Action/Color-Field soak-stain (de Kooning, Frankenthaler) -> Mechanical Pop irony (Warhol, Oldenburg) -> Anti-gallery Earthworks & Feminism.',
        'Conceptual Rupture = Duchamp\'s Fountain (1917) shifts art value from manual craft -> intellectual selection and institutional framing.',
      ],
      decisionRules: [
        'When flat tilted planes and bold outlines appear in 1890s Paris prints -> cite Japanese ukiyo-e Japonisme.',
        'When steel framing frees wide horizontal glass bays -> cite Louis Sullivan or Miesian curtain walls.',
        'When embroidery and china painting form a monumental triangular table -> explain Judy Chicago\'s feminist reclamation of dismissed craft.',
      ],
      cautions: [
        'Never confuse Frank Lloyd Wright\'s site-bound Fallingwater with Le Corbusier\'s floating white-box International Style.',
        'Do not treat Andy Warhol\'s silkscreens as uncritical celebrity praise or Robert Smithson\'s Spiral Jetty as permanent indoor art.',
        'Never erase how Japanese prints and African masks reshaped European modern painting.',
      ],
    },
    {
      unit: 5,
      title: 'Indigenous Americas (1000 BCE-1980 CE): Cosmos, Stone & Living Craft',
      purpose: 'Synthesizes Mesoamerican, Andean, and North American masonry, textiles, earthworks, kinetic masks, and twentieth-century Indigenous continuity.',
      checklist: [
        'Pair architecture with cosmology: Chavin contour rivalry, Yaxchilan bloodletting lintels, Templo Mayor twin shrines, Machu Picchu peaks, Mesa Verde kivas.',
        'Highlight elite media hierarchies: Inka alpaca-cotton All-T\'oqapu textiles outranked gold; mortarless ashlar stone resisted earthquakes.',
        'Emphasize movement and living continuity: Kwakwaka\'wakw hinged transformation masks, Lenape glass-bead bags, Cotsiogo hides, Martinez signed blackware.',
      ],
      formulas: [
        'Templo Mayor Dual Summit = Blue Tlaloc (rain/agriculture) + Red Huitzilopochtli (sun/war) above defeated Coyolxauhqui Stone.',
        'San Ildefonso Black-on-Black = Hand-coiled clay + stone burnishing (gloss) + matte slip + oxygen-starved smothered firing.',
        'Inka Seismic Advantage = Tapered mortarless interlocking granite blocks flex and resettle -> Outlasted colonial mortared arches.',
      ],
      decisionRules: [
        'When an Andean stone wall survives earthquakes while Spanish vaults fall -> cite mortarless polygonal ashlar engineering.',
        'When a Pacific Northwest mask opens via hidden strings by firelight -> analyze kinetic potlatch performance.',
        'When asked how Maria Martinez reshaped Native art markets -> cite individual signatures elevating Indigenous ceramics to fine art.',
      ],
      cautions: [
        'Never assume gold outranked fine woven camelid textiles in Inka imperial prestige.',
        'Do not claim Indigenous American art ended in 1521—Unit 5 runs through 1980 CE.',
        'Never treat Great Serpent Mound as a royal stone tomb or the Mexica Sun Stone as an everyday wall clock.',
      ],
    },
    {
      unit: 6,
      title: 'Africa (1100-1980 CE): Courts, Performance, Agency & Provenance',
      purpose: 'Connects African architecture, royal brass archives, memory systems, judicial power figures, performed masquerades, and restitution debates.',
      checklist: [
        'Anchor architectural & court power: Great Zimbabwe mortarless granite, Djenne annual Crepissage mudbrick, Benin brass plaques, Asante Golden Stool.',
        'Distinguish functional agencies: Luba lukasa (tactile oral history), Kongo nkisi n\'kondi (oaths/law), Fang byeri (ancestral reliquary), Kuba Ndop (idealized ibol).',
        'Center performance & named authorship: Mende women\'s Bundu masks, Baule Mblo, Chokwe Pwo, Bwa plank masks, Olowe of Ise, and 1897 Benin looting.',
      ],
      formulas: [
        'Djenne Toron Beams = Projecting wooden timbers -> Permanent built-in scaffolding for annual communal Crepissage replastering.',
        'African Conceptual Scale = Enlarged head (ori/wisdom) or taller senior wife (Olowe of Ise) -> Spiritual and political significance.',
        'Benin Global Arc = Pre-existing lost-wax mastery + Portuguese brass manillas -> Royal plaques -> 1897 British raid -> Restitution debates.',
      ],
      decisionRules: [
        'When nails bristle across a figure with a mirrored belly pack -> attribute to Kongo nkisi n\'kondi legal/healing oaths.',
        'When asked which African masquerade is commissioned, owned, and danced by women -> cite Mende Sande Bundu masks.',
        'When colonial myths deny African authorship of Great Zimbabwe -> refute with Shona ceramic stratigraphy and soapstone birds.',
      ],
      cautions: [
        'Never call a Kongo nkisi n\'kondi an evil curse doll—it enforced civic treaties, justice, and healing.',
        'Never assume all pre-colonial African art was anonymous—Olowe of Ise was a celebrated named master.',
        'Never analyze African masks solely as static glass-case carvings divorced from costume, music, and dance.',
      ],
    },
    {
      unit: 7,
      title: 'West & Central Asia (500 BCE-1980 CE): Sacred Script & Silk Roads',
      purpose: 'Covers Nabataean Petra, Bamiyan Buddhism, Tibetan devotion, Islamic mosques, Kufic Qur\'ans, Persian miniatures, carpets, and metalwork.',
      checklist: [
        'Separate Islamic aniconism (Kaaba, Dome of the Rock, Isfahan Mosque, Qur\'ans) from rich courtly figural art (Shahnameh, Baptistere de Saint Louis).',
        'Identify architectural plans & media: rock-cut Nabataean Petra, octagonal Dome of the Rock, four-iwan Isfahan tilework, wool-on-silk Ardabil Carpet.',
        'Trace Silk Road exchange: Gandharan Greco-Roman drapery at Bamiyan, Byzantine mosaicists in Jerusalem, Chinese clouds in Safavid books, French reuse of Mamluk brass.',
      ],
      formulas: [
        'Sacred vs. Courtly Islamic Art = Mosques & Qur\'ans (calligraphy, geometry, arabesque) vs. Princely Books & Metalwork (vibrant figures).',
        'Four-Iwan Persian Mosque = Central courtyard + 4 pointed vaulted iwans + largest qibla iwan + turquoise mosaic tile & muqarnas.',
        'Ardabil Carpet Craft = Silk warp/weft strength + dense wool pile (~340 knots/sq in) + signed Maqsud cartouche + optical lamp sizing.',
      ],
      decisionRules: [
        'When rose sandstone cliff facades show Corinthian columns and broken pediments -> attribute to Nabataean Petra.',
        'When an Islamic inlaid brass basin bears a French king\'s name -> explain cross-cultural repurposing of Mamluk Baptistere de Saint Louis.',
        'When a Tibetan gilt Buddha wears fresh robes and crowns -> explain ongoing living devotional merit.',
      ],
      cautions: [
        'Never claim Islamic art banned human figures across all secular manuscripts and metalwork.',
        'Do not identify Jerusalem\'s octagonal Dome of the Rock as a hypostyle congregational mosque.',
        'Remember Unit 7 spans Buddhist, Tibetan, Nabataean, and Islamic traditions—not mosques alone.',
      ],
    },
    {
      unit: 8,
      title: 'South, East & SE Asia (300 BCE-1980 CE): Mandalas, Ink & Porcelain',
      purpose: 'Unifies Buddhist stupas/caves, Hindu temples, monumental ink scrolls, blue-and-white porcelain, Zen gardens, Mughal architecture, and ukiyo-e.',
      checklist: [
        'Connect architecture to movement: Sanchi exterior circumambulation, Borobudur rising mandala, Angkor Wat Meru plan, Forbidden City imperial axis.',
        'Master signature Asian media: Chola processional lost-wax bronzes, Fan Kuan silk ink washes, Jingdezhen cobalt porcelain, Todai-ji nail-free timber brackets, ukiyo-e.',
        'Track cross-regional exchange: Persian cobalt on David Vases, Persian-Indian synthesis at Taj Mahal, European motifs in Bichitr and Hokusai, Socialist Realism in Mao poster.',
      ],
      formulas: [
        'Stupa vs. Hindu Temple = Solid relic mound circled outside (Sanchi) vs. Towering shikhara housing inner dark garbhagriha sanctum (Khajuraho).',
        'Taj Mahal Formula = Persian charbagh garden + pointed iwans + bulbous dome + Indian white Makrana marble inlay & chhatri kiosks.',
        'David Vases (1351) = Chinese high-fired kaolin-petuntse porcelain + imported Iranian cobalt oxide + dated temple inscription.',
      ],
      decisionRules: [
        'When 15 stones in raked white gravel cannot all be seen from one vantage -> cite Kyoto\'s Zen Ryoan-ji contemplation.',
        'When a Mughal emperor hands a book to a Sufi shaikh above King James I -> explain Bichitr asserting spiritual supremacy.',
        'When vivid blue ocean claws frame Mount Fuji in 1830 -> cite Hokusai\'s Dutch-imported Prussian blue and low horizon.',
      ],
      cautions: [
        'Never claim pilgrims enter inside the solid dome of the Great Stupa at Sanchi.',
        'Never misidentify the Taj Mahal as a royal residence or Hindu temple—it is an Islamic funerary mausoleum.',
        'Do not treat Hokusai\'s Great Wave as a unique oil painting rather than a multi-block woodblock print.',
      ],
    },
    {
      unit: 9,
      title: 'The Pacific (700-1980 CE): Voyaging, Mana, Tapu & Performance',
      purpose: 'Organizes Micronesian, Polynesian, and Melanesian basalt engineering, navigation science, barkcloth, featherwork, mortuary art, and resurgence.',
      checklist: [
        'Match island media to ecology: Nan Madol stacked basalt logs, Rapa Nui volcanic tuff moai, Marshallese palm-rib stick charts, beaten mulberry tapa, Hawaiian feather \'ahu \'ula.',
        'Apply core concepts: mana (spiritual efficacy/prestige) and tapu (sacred protective restriction), plus complementary women\'s textiles vs. men\'s carving.',
        'Recognize colonial collection shifts: unwrapped Rarotonga Staff Gods, bare museum Nukuoro deities, Maori taonga oil portraits, and Malagan intentional impermanence.',
      ],
      formulas: [
        'Stick Chart Function = Memorized onshore before departure -> Navigators feel island-refracted wave swells through canoe hulls.',
        'Pacific Gender Balance = Women (beaten tapa/hiapo barkcloth, fine mats) + Men (stone, hardwood, bone, canoe carving).',
        'Malagan Lifecycle = Intense mortuary display + copyright transfer -> Ceremonial retirement/decay once ancestral souls depart.',
      ],
      decisionRules: [
        'When volcanic tuff statues face inland over villages on ahu platforms -> explain protective ancestral mana on Rapa Nui.',
        'When a smooth bare breadfruit-wood figure lacks facial features -> attribute to Nukuoro Female Deity (originally dressed with cloth/flowers).',
        'When Fijian women present giant barkcloth rolls in 1953 -> cite living Oceanic textile diplomacy.',
      ],
      cautions: [
        'Never claim Marshall Islands stick charts were carried open on deck like European compass maps.',
        'Do not describe Rapa Nui moai as detached stone heads—they have full carved torsos.',
        'Never assume Malagan sculptures were meant for permanent unchanging museum preservation.',
      ],
    },
    {
      unit: 10,
      title: 'Global Contemporary (1980-Present): Media, Memory & Global Voices',
      purpose: 'Maps loaded materiality, CAD architecture, canonical subversion, counter-monuments, diaspora identity, and participatory spectatorship.',
      checklist: [
        'Read loaded materials directly: El Anatsui (liquor caps/kente), Ai Weiwei (Jingdezhen porcelain seeds), Doris Salcedo (concrete floor fissure), Nam June Paik (neon/TV).',
        'Track canonical appropriation: Yinka Shonibare (Fragonard + Dutch wax), Kara Walker (Victorian silhouettes), Maya Lin (sunken reflective counter-monument), Cindy Sherman.',
        'Analyze global expansion: Frank Gehry & Zaha Hadid CAD curves, Shirin Neshat, Jaune Quick-to-See Smith, Xu Bing unreadable script, Julie Mehretu, Wangechi Mutu.',
      ],
      formulas: [
        'Loaded Materiality = Everyday/industrial object (bottle caps, canned-meat tins, concrete crack) -> Encodes colonial trade, mass labor, or social borders.',
        'Counter-Monument (Maya Lin) = Sunken polished black granite + chronological names + viewer reflection -> Intimate grief over triumphalism.',
        'Postcolonial Irony (Shonibare) = Headless Rococo Swing + Dutch-printed "African" wax cloth -> Exposes tangled global trade behind elite luxury.',
      ],
      decisionRules: [
        'When 4,000 impeccably printed woodblock Chinese characters cannot be read -> cite Xu Bing\'s A Book from the Sky questioning textual authority.',
        'When glowing aluminum tapestries reshape their folds at every museum -> cite El Anatsui\'s Old Man\'s Cloth.',
        'When swirling stadium blueprints and flags collide in translucent ink -> cite Julie Mehretu\'s Stadia II.',
      ],
      cautions: [
        'Never claim Xu Bing\'s A Book from the Sky reproduces readable ancient Confucian scripture.',
        'Never call Cindy Sherman\'s Untitled Film Stills candid autobiographical family snapshots.',
        'Do not assume Ai Weiwei\'s Sunflower Seeds were factory plastic—1,600 Jingdezhen artisans hand-painted them in porcelain.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APAH_UNITS[spec.unit - 1];
    return {
      id: `ap-ah-ref-${String(spec.unit).padStart(2, '0')}`,
      domainId: unit.id,
      domain: unit.shortLabel,
      title: spec.title,
      purpose: spec.purpose,
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      references: unitReferences(spec.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: 'Original AP Art History quick-reference card; independent subject-expert and accessibility validation remain pending.',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Unit 1 (4)
    { unit: 1, term: 'Twisted perspective (composite view)', definition: 'A representational convention depicting different parts of an animal or human body from their most recognizable angles simultaneously, such as profile bodies paired with frontal horns at Lascaux.', example: 'Used across Paleolithic cave art and ancient Egyptian wall paintings to maximize visual legibility.' },
    { unit: 1, term: 'Post-and-lintel construction', definition: 'An elemental architectural framing system in which vertical upright supports (posts) carry horizontal spanning beams (lintels), secured at Stonehenge by carved mortise-and-tenon joinery.', example: 'Appears in Neolithic megaliths, Egyptian hypostyle halls, and Classical Greek temples.' },
    { unit: 1, term: 'Jade cong', definition: 'A Neolithic Chinese Liangzhu ritual tube square on the exterior and circular inside, laboriously ground from hard nephrite jade using abrasive sand and incised with stylized face motifs.', example: 'Excavated in elite burials as markers of high social rank and cosmological link between earth and heaven.' },
    { unit: 1, term: 'Dentate stamping', definition: 'A prehistoric Pacific ceramic decorative technique pressing toothed shell or wooden combs into damp clay to create geometric bands and stylized faces diagnostic of Lapita voyagers.', example: 'Traces ancient oceanic settlement corridors across Melanesia and western Polynesia around 1000 BCE.' },
    // Unit 2 (4)
    { unit: 2, term: 'Ziggurat', definition: 'A monumental stepped Mesopotamian platform constructed of sun-dried and baked mudbrick elevating a restricted sanctuary shrine toward sky deities.', example: 'The White Temple at Uruk stood atop a towering mudbrick ziggurat approached by a bent-axis stairway.' },
    { unit: 2, term: 'Contrapposto', definition: 'A Classical Greek sculptural stance shifting body weight onto one engaged leg so hips and shoulders counter-tilt diagonally in harmonious anatomical equilibrium.', example: 'Polykleitos codified contrapposto in the fifth-century BCE Doryphoros (Spear Bearer).' },
    { unit: 2, term: 'Verism', definition: 'Hyper-realistic Roman Republican portrait sculpture emphasizing weathered wrinkles, furrowed brows, and receding hairlines to advertise senatorial wisdom, age, and civic duty.', example: 'Contrasts starkly with the eternally youthful Classical idealism of Augustus of Primaporta.' },
    { unit: 2, term: 'Polychromy', definition: 'The original application of vivid mineral pigments and gilding to ancient stone sculpture and architecture, confirmed today through ultraviolet and microscopic trace analysis.', example: 'Refutes modern myths that Greek marble statues like the Peplos Kore stood intentionally unpainted white.' },
    // Unit 3 (4)
    { unit: 3, term: 'Pendentive', definition: 'A curved triangular masonry section transitioning load smoothly from a circular dome down onto four corner piers framing a square architectural bay.', example: 'Enabled Byzantine architects to float Hagia Sophia\'s luminous dome above forty base windows.' },
    { unit: 3, term: 'Flying buttress', definition: 'An exterior arched stone masonry brace transferring outward lateral thrust from high Gothic ribbed vaults away from nave walls onto outer piers.', example: 'Freed upper cathedral walls at Chartres to open into soaring stained-glass lancets and rose windows.' },
    { unit: 3, term: 'Tenebrism', definition: 'Dramatic Baroque spotlighting plunging surrounding figures into deep velvety darkness to heighten psychological intensity and spiritual immediacy.', example: 'Pioneered by Caravaggio in The Calling of Saint Matthew and mastered by Artemisia Gentileschi.' },
    { unit: 3, term: 'Enconchado', definition: 'A Viceregal Mexican painting technique inlaying iridescent shards of mother-of-pearl shell into oil paint on wood panel, inspired by Japanese lacquerware arriving via Manila Galleons.', example: 'Seen in Miguel Gonzalez\'s Virgin of Guadalupe and folding biombos from New Spain.' },
    // Unit 4 (4)
    { unit: 4, term: 'Japonisme', definition: 'The profound nineteenth-century European and American artistic absorption of Japanese ukiyo-e woodblock aesthetics, including flat color planes, bold contours, tilted floors, and cropped framing.', example: 'Shaped color drypoints by Mary Cassatt and paintings by Degas, Monet, and van Gogh.' },
    { unit: 4, term: 'Readymade', definition: 'An ordinary mass-produced manufactured object elevated into conceptual art solely through the artist\'s intellectual selection, reorientation, title, and institutional placement.', example: 'Marcel Duchamp\'s inverted 1917 porcelain urinal Fountain challenged manual craft as art\'s defining standard.' },
    { unit: 4, term: 'International Style', definition: 'Early-to-mid twentieth-century modernist architecture emphasizing reinforced concrete or steel curtain walls, unadorned geometric planes, flat roofs, and open non-load-bearing plans.', example: 'Exemplified by Le Corbusier\'s Villa Savoye and Mies van der Rohe\'s Seagram Building.' },
    { unit: 4, term: 'Soak-stain technique', definition: 'A postwar Color Field painting method pouring thinned acrylic or oil paint directly onto raw unprimed canvas so pigment bleeds flatly into the woven fibers.', example: 'Developed by Helen Frankenthaler in works such as The Bay (1963).' },
    // Unit 5 (4)
    { unit: 5, term: 'Ashlar masonry (Inka)', definition: 'Precision-dressed polygonal stone blocks abraded to lock tightly without mortar, creating sloped Andean walls capable of flexing and resettling safely during earthquakes.', example: 'Sustained Cusco\'s Qorikancha base and Machu Picchu\'s terraces across devastating seismic tremors.' },
    { unit: 5, term: 'Contour rivalry', definition: 'A visual device in Chavin Andean stone carving where shared incised outlines read simultaneously as one sacred figure right-side up and a second predator or deity when inverted.', example: 'Animates subterranean ritual carvings like the Lanzon and Raimondi Stela at Chavin de Huantar.' },
    { unit: 5, term: 'T\'oqapu', definition: 'Standardized geometric rectangular emblems woven into elite Andean camelid-and-cotton textiles signifying specific clans, territories, and imperial offices.', example: 'The Inka All-T\'oqapu Tunic combined hundreds of emblems to assert the Sapa Inka\'s universal sovereignty.' },
    { unit: 5, term: 'Transformation mask', definition: 'A carved, painted Pacific Northwest wooden dance mask rigged with hidden strings so performers can split its outer animal visage open mid-dance to reveal an ancestral human face.', example: 'Activated by flickering firelight and song during Kwakwaka\'wakw winter potlatch ceremonies.' },
    // Unit 6 (4)
    { unit: 6, term: 'Toron', definition: 'Projecting wooden timber beams built permanently into West African Sudano-Sahelian earthen adobe facades to provide structural binding and built-in scaffolding.', example: 'Enables the Djenne community in Mali to climb and replaster the Great Mosque during annual Crepissage.' },
    { unit: 6, term: 'Nkisi n\'kondi', definition: 'A Kongo carved wooden power figure activated with sacred abdominal medicines (bilongo) and hammered iron blades or nails by a nganga specialist to witness oaths and enforce law.', example: 'Each driven nail records a binding community treaty, judicial settlement, or protective petition.' },
    { unit: 6, term: 'Lukasa', definition: 'A hand-held Luba carved wooden memory board studded with colored beads and metal pins touched by trained Mbudye court historians to recite royal lineages, laws, and geography.', example: 'Functions as an interactive tactile mnemonic archive rather than a fixed phonetic alphabet.' },
    { unit: 6, term: 'Bundu (sowei) mask', definition: 'A glossy black carved wooden helmet mask commissioned, owned, and performed exclusively by women of the Mende Sande society in Sierra Leone to guide female initiates.', example: 'Ringed necks, calm brows, and intricate braids model spiritual poise, prosperity, and moral discretion.' },
    // Unit 7 (4)
    { unit: 7, term: 'Aniconism', definition: 'The deliberate avoidance of figural human and animal representations in sacred Islamic spaces such as mosques and Qur\'ans, elevating calligraphy, geometry, and vegetal arabesques instead.', example: 'Governs the Dome of the Rock and Great Mosque of Isfahan, while royal books like the Shahnameh include figures.' },
    { unit: 7, term: 'Four-iwan plan', definition: 'A classic Persian Islamic mosque layout centering on an open rectangular courtyard framed on four sides by monumental pointed vaulted entrance halls (iwans), with the largest facing Mecca.', example: 'Perfected across centuries of brick and turquoise tilework at the Great Mosque of Isfahan.' },
    { unit: 7, term: 'Muqarnas', definition: 'Intricate three-dimensional honeycomb or stalactite-like vaulted niches carved in stucco or ceramic tile that break solid masonry into shimmering geometric light.', example: 'Crowns both the Alhambra\'s Nasrid halls in Spain and Persian vaulted iwans in Iran.' },
    { unit: 7, term: 'Kufic script', definition: 'An early monumental angular style of Arabic calligraphy marked by bold horizontal strokes and geometric discipline used across ninth-century parchment Qur\'ans and architectural friezes.', example: 'Transforms sacred text into rhythmic visual splendor on vellum folios dotted with gold verse markers.' },
    // Unit 8 (4)
    { unit: 8, term: 'Stupa', definition: 'A solid hemispherical Buddhist reliquary mound symbolizing the cosmos and Mount Meru, revered externally by pilgrims walking clockwise (pradakshina) through cardinal carved gates.', example: 'Exemplified by the Great Stupa at Sanchi in India and the seventy-two perforated bells crowning Borobudur.' },
    { unit: 8, term: 'Garbhagriha', definition: 'The small, dark, sacred "womb chamber" beneath the tallest tower (shikhara) of a Hindu temple enshrining the central cult image where devotees achieve divine sight (darshan).', example: 'Anchors the interior spatial progression of Lakshmana Temple at Khajuraho.' },
    { unit: 8, term: 'Charbagh', definition: 'A symmetrical four-part Persian paradise garden divided by intersecting water channels representing the four rivers of paradise in Islamic architectural cosmology.', example: 'Frames the white marble mausoleum and reflecting pools of the Mughal Taj Mahal in Agra.' },
    { unit: 8, term: 'Ukiyo-e', definition: 'Edo-period Japanese "pictures of the floating world" mass-produced as affordable polychrome woodblock prints depicting landscapes, kabuki actors, and urban leisure.', example: 'Katsushika Hokusai\'s Under the Wave off Kanagawa fused Prussian blue pigment with dynamic woodblock line.' },
    // Unit 9 (4)
    { unit: 9, term: 'Mana and tapu', definition: 'Interrelated Pacific spiritual concepts pairing sacred efficacy, ancestral prestige, and life force (mana) with protective ceremonial rules and restrictions safeguarding it (tapu).', example: 'Governed wrapping the Rarotonga Staff God in tapa cloth and reserving red feather cloaks for Hawaiian chiefs.' },
    { unit: 9, term: 'Tapa (masi / hiapo)', definition: 'Non-woven Polynesian and Fijian barkcloth made by soaking and beating inner paper-mulberry bark thin with wooden mallets, then painting or stenciling cultural motifs.', example: 'Central to women\'s artistic leadership, ritual wrapping, and ceremonial diplomatic gifting across Oceania.' },
    { unit: 9, term: 'Moai and ahu', definition: 'Monumental volcanic-tuff ancestral figures (moai) quarried on Rapa Nui and erected atop coastal ceremonial stone platforms (ahu) facing inland to watch over descendants.', example: 'Excavations prove moai possess full carved torsos and dorsal designs extending beneath the ground.' },
    { unit: 9, term: 'Malagan', definition: 'Elaborate painted openwork wooden carvings and masks created in New Ireland, Papua New Guinea for culminating mortuary feasts, then retired to decay once spirits depart.', example: 'Emphasizes ritual copyright transfer and social renewal over permanent static museum storage.' },
    // Unit 10 (4)
    { unit: 10, term: 'Counter-monument', definition: 'A contemporary memorial strategy rejecting elevated triumphalist statues in favor of understated, recessed, or participatory forms inviting quiet personal reflection and questioning.', example: 'Maya Lin\'s sunken black-granite Vietnam Veterans Memorial merges visitors\' reflections with chronological names.' },
    { unit: 10, term: 'Deconstructivist architecture', definition: 'Late twentieth- and twenty-first-century architectural design leveraging digital modeling to replace rigid modernist grids with fragmented, swooping, non-linear volumes.', example: 'Exemplified by Frank Gehry\'s titanium Guggenheim Bilbao and Zaha Hadid\'s concrete MAXXI in Rome.' },
    { unit: 10, term: 'Loaded materiality', definition: 'The contemporary artistic practice of choosing found, recycled, or historically freighted materials whose physical biography directly reinforces social, colonial, or economic critique.', example: 'El Anatsui\'s stitched Ghanaian liquor-bottle caps and Michel Tuffery\'s corned-beef tin bulls.' },
    { unit: 10, term: 'Appropriation', definition: 'The deliberate quotation, staging, or reworking of recognizable canonical artworks or mass-media images to expose embedded gender, racial, or imperial power structures.', example: 'Yinka Shonibare reworking Fragonard\'s Rococo Swing with headless colonial wax-cloth irony.' },
  ];

  return entries.map((entry, idx) => {
    const unit = APAH_UNITS[entry.unit - 1];
    return {
      id: `ap-ah-glossary-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      definition: entry.definition,
      example: entry.example,
      domainId: unit.id,
      domain: unit.shortLabel,
      chapterId: chapters[entry.unit - 1].id,
      references: unitReferences(entry.unit),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMisconceptions(items) {
  const families = [
    {
      id: 'ap-ah-mf-01',
      label: 'Confusing Architectural Load Systems Across Eras',
      units: [1, 2, 3, 4],
      symptom: 'Treating ziggurats as pyramids, attributing Roman concrete domes to Greek temples, or confusing Romanesque barrel vaults with Gothic flying buttresses and steel curtain walls.',
      rootCause: 'Focusing on general building size instead of checking structural load path (post-and-lintel vs. concrete arch/dome vs. pointed rib + flying buttress vs. steel frame).',
      repair: 'Map four core load systems visually: post-and-lintel (Stonehenge, Parthenon), concrete vault/dome (Pantheon), skeletal pointed rib + flying buttress (Chartres), and steel/CAD frame (Seagram, Bilbao).',
      drillPrompt: 'Contrast how the Pantheon, Hagia Sophia, and Chartres Cathedral each carry roof weight and bring light indoors.',
    },
    {
      id: 'ap-ah-mf-02',
      label: 'Assuming Western Museum Permanence and Static Viewing Are Universal',
      units: [5, 6, 8, 9],
      symptom: 'Analyzing African masks, Kwakwaka\'wakw transformation masks, New Ireland Malagan carvings, or Asian handscrolls as static wall art meant to remain unchanged behind glass.',
      rootCause: 'Projecting modern white-cube museum habits onto living performed, wrapped, dressed, or ephemeral ritual objects.',
      repair: 'Always ask how the object moved or changed originally: danced by firelight (Kwakwaka\'wakw/Bundu), unwrapped by missionaries (Staff God), replastered yearly (Djenne), or retired after funerals (Malagan).',
      drillPrompt: 'Explain what essential meaning disappears when a Kwakwaka\'wakw mask or Mende Bundu mask sits motionless in a vitrine.',
    },
    {
      id: 'ap-ah-mf-03',
      label: 'Overgeneralizing Religious Iconography and Aniconism',
      units: [3, 7, 8],
      symptom: 'Claiming Islam bans all human figures everywhere, lumping Dutch Protestant Baroque with Papal Counter-Reformation drama, or assuming devotees walk inside solid Buddhist stupas.',
      rootCause: 'Applying one broad religious label instead of separating sacred liturgical spaces from courtly books, confessional patronage, and bodily worship practices.',
      repair: 'Separate sacred mosque/Qur\'an aniconism from princely Shahnameh manuscripts; separate Papal Baroque spectacle from Dutch merchant interiors; separate solid exterior-circled stupas from dark Hindu garbhagriha sanctums.',
      drillPrompt: 'Explain why figural scenes fill Shah Tahmasp\'s Shahnameh yet never appear on the walls of the Great Mosque of Isfahan.',
    },
    {
      id: 'ap-ah-mf-04',
      label: 'Mistaking Intentional Conceptual Proportion for Lack of Skill',
      units: [1, 2, 3, 6],
      symptom: 'Calling Paleolithic twisted perspective, Byzantine flattened mosaics, Fang elongated guardians, or Yoruba taller senior wives "clumsy anatomy."',
      rootCause: 'Measuring every global tradition against Renaissance optical naturalism instead of identifying each culture\'s intentional communicative canon.',
      repair: 'Match every stylistic departure to its purpose: maximum recognizability (Lascaux), heavenly transcendence (San Vitale), spiritual wisdom in the head (Fang/Yoruba), or emotional horror (Grunewald/Kirchner).',
      drillPrompt: 'Compare why Olowe of Ise enlarged the senior wife with why San Vitale flattened Emperor Justinian against gold.',
    },
    {
      id: 'ap-ah-mf-05',
      label: 'Overlooking Cross-Cultural Trade, Hybridity, and Colonial Agency',
      units: [2, 3, 4, 5, 6, 7, 8, 9, 10],
      symptom: 'Treating non-Western or modern art as isolated national silos—missing Iranian cobalt on Chinese vases, Japanese ukiyo-e in Paris, African masks in Cubism, or Manila Galleons in Mexico.',
      rootCause: 'Studying units in isolation without tracking material trade routes (ivory, cobalt, brass manillas, Prussian blue, glass beads, Dutch wax cloth).',
      repair: 'Trace raw materials and formats across borders: Persepolis syncretism, Gandharan Bamiyan, enconchado biombos, Benin Portuguese brass, David Vases, Hokusai Prussian blue, and Shonibare Dutch wax.',
      drillPrompt: 'Trace two specific imported materials that transformed local art production in two different AP Art History content areas.',
    },
    {
      id: 'ap-ah-mf-06',
      label: 'Misreading Modernist and Contemporary Irony, Appropriation, and Craft',
      units: [4, 10],
      symptom: 'Calling Duchamp\'s Fountain bad plumbing, Cindy Sherman\'s stills vanity selfies, Xu Bing\'s book ancient scripture, or Ai Weiwei\'s porcelain seeds factory plastic.',
      rootCause: 'Evaluating conceptual and contemporary installations strictly by literal surface appearance instead of institutional context, production labor, and deliberate irony.',
      repair: 'Check three contemporary levers: production labor (1,600 Jingdezhen artisans; 4,000 hand-carved unreadable blocks), quoted source (Fragonard, Victorian silhouettes, B-movies), and viewer confrontation.',
      drillPrompt: 'Explain how Yinka Shonibare and Kara Walker each appropriate an older visual style to flip its historical ideology.',
    },
  ];

  const misconceptionFamilies = families.map((f) => ({
    id: f.id,
    label: f.label,
    symptom: f.symptom,
    rootCause: f.rootCause,
    unitNumbers: f.units,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  const misconceptionRemediationPlaybooks = families.map((f, idx) => {
    const unitIds = f.units.map((n) => APAH_UNITS[n - 1].id);
    const linkedItems = items.filter((item) => unitIds.includes(item.domainId)).slice(0, 8).map((item) => item.id);
    return {
      id: `ap-ah-playbook-${String(idx + 1).padStart(2, '0')}`,
      familyId: f.id,
      title: `Repair playbook: ${f.label}`,
      summary: `${f.symptom} Root cause: ${f.rootCause}`,
      unitIds,
      linkedItemIds: linkedItems,
      stages: [
        { order: 1, id: 'recognize', label: 'Recognize the visual trap', guidance: f.symptom },
        { order: 2, id: 'repair', label: 'Rebuild the art-historical framework', guidance: f.repair },
        { order: 3, id: 'practice', label: 'Apply to a contrastive case', guidance: f.drillPrompt },
        { order: 4, id: 'retry', label: 'Verify on linked items', guidance: `Retry ${linkedItems.length} targeted items and explain form, function, content, and context aloud.` },
      ],
      references: unitReferences(f.units[0]),
      status: 'internal-remediation-playbook',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildApahWorkshops() {
  const specs = [
    {
      unit: 2,
      topicIds: ['2.1', '2.2', '2.3'],
      taskType: 'FRQ 1: Long Essay — Comparison (Unscored Workshop)',
      title: 'Workshop 1 (FRQ 1 Long Essay Comparison): Monumental Architecture & Political Authority',
      prompt: 'Select two monumental architectural complexes from different content areas—for example, the Roman Pantheon (Unit 2) and the Mexica Templo Mayor (Unit 5), or the Great Mosque of Isfahan (Unit 7) and Beijing\'s Forbidden City (Unit 8). Analyze how visual form, materials, and spatial organization communicate political and spiritual authority in both works, accounting for similarities and differences.',
      stimulus: 'Synthetic Text-Accessible Comparison Focus: Across global history, sovereigns harnessed monumental architecture—from Hadrian\'s coffered concrete rotunda in Rome and Tenochtitlan\'s twin-shrine pyramid to Beijing\'s north-south axial courts—to choreograph how subjects experienced sacred power and imperial order.',
      taskParts: [
        'Part A: Accurately identify two specific architectural complexes (title, culture/civilization, approximate date, and primary materials) from two distinct traditions.',
        'Part B: Explain TWO concrete similarities in how visual form, scale, or spatial sequence communicates political or spiritual authority across both complexes.',
        'Part C: Explain TWO concrete differences rooted in materials, religious practice, or audience access—supported by named architectural features.',
      ],
      planningFrame: [
        { label: 'Full Identifiers', guidance: 'Lock in exact titles, cultures, dates, and materials (e.g., Pantheon, Imperial Rome, 118-125 CE, concrete/brick/granite; Templo Mayor, Mexica/Aztec, c. 1375-1520 CE, volcanic stone/stucco).' },
        { label: 'Claim & Line of Reasoning', guidance: 'Advance a clear comparative claim tying engineering and spatial orientation directly to how each ruler linked state authority to cosmic order.' },
        { label: 'Visual & Spatial Evidence', guidance: 'Compare concrete features: Pantheon\'s enclosed spherical oculus rotunda welcoming Roman viewers indoors vs. Templo Mayor\'s exterior twin staircases crowning Tlaloc and Huitzilopochtli above Coyolxauhqui.' },
        { label: 'Contextual Explanation', guidance: 'Explain WHY differences exist—Imperial Roman concrete civic synthesis vs. Mexica tributary cosmology and layered renewal in Lake Texcoco.' },
      ],
      successCriteria: [
        'Provides complete, accurate two-point identifiers (title, culture, date, materials) for both selected monuments.',
        'Integrates specific visual/architectural terminology (oculus, coffers, ashlar, axis mundi, twin shrines, charbagh, iwan) instead of vague adjectives.',
        'Connects EVERY visual feature explicitly back to cultural context, audience access, and political/sacred authority.',
        'Develops genuine point-by-point similarities AND differences rather than writing two separate mini-essays.',
      ],
      commonPitfalls: [
        'Listing only one identifier per work or confusing materials (e.g., calling the Pantheon marble-domed or Templo Mayor brick-vaulted).',
        'Describing physical architecture thoroughly without ever explaining HOW those features communicate political or spiritual power.',
        'Writing one half on Work A and one half on Work B without explicitly stating similarities and differences.',
        'Confusing indoor congregational access (Pantheon, basilicas) with exterior ceremonial plazas (Templo Mayor, stupas).',
      ],
      sampleOutline: [
        'Thesis: While both the Roman Pantheon (118-125 CE) and the Mexica Templo Mayor (c. 1375-1520 CE) projected sovereign command over cosmic order through axial approaches and monumental engineering, Rome celebrated enclosed imperial universality via poured concrete vaults whereas Tenochtitlan enacted public exterior tribute and sacrificial renewal atop twin volcanic-stone shrines.',
        'Similarities (Cosmic Center & State Legitimacy): Both anchored urban capitals as cosmic centers—Hadrian\'s 142-foot oculus tracking solar arcs across Rome\'s gods, and Mexica kings encasing seven nested temple layers to mark expanding imperial tribute across Mesoamerica.',
        'Differences (Materials & Audience Access): Roman graded-aggregate concrete opened an immense interior sanctuary accessible to entering citizens, whereas the Templo Mayor\'s solid stepped masonry elevated restricted summit shrines to Tlaloc and Huitzilopochtli above open outdoor plazas displaying the defeated Coyolxauhqui Stone.',
      ],
    },
    {
      unit: 6,
      topicIds: ['6.1', '6.2', '6.3'],
      taskType: 'FRQ 2: Long Essay — Visual/Contextual Analysis (Unscored Workshop)',
      title: 'Workshop 2 (FRQ 2 Long Essay Visual/Contextual Analysis): Power, Performance & Ritual Agency',
      prompt: 'Choose one artwork whose primary meaning depends on active ritual performance, community activation, or ongoing physical transformation—such as a Kongo nkisi n\'kondi (Unit 6), a Kwakwaka\'wakw Transformation Mask (Unit 5), or a New Ireland Malagan display (Unit 9). Analyze how visual form, materials, and cultural context work together to enact its intended function.',
      stimulus: 'Synthetic Text-Accessible Focus: Many artworks across Africa, the Indigenous Americas, and the Pacific were never created for silent display behind museum glass; instead, hammered iron blades, firelit hinged beaks, music, and communal feasts actively mobilized spiritual and civic agency.',
      taskParts: [
        'Part A: Provide full identifiers for your chosen artwork (title/object type, culture, region, date range, and specific materials) and state a defensible claim about its active cultural function.',
        'Part B: Analyze at least THREE specific visual or material elements (scale, posture, surface additions, movable parts, pigments) that directly enable its ritual activation.',
        'Part C: Explain how specific cultural practices, audiences, and museum/collection shifts shape interpretation of the work.',
      ],
      planningFrame: [
        { label: 'Identifiers & Thesis', guidance: 'Name Kongo nkisi n\'kondi (Kongo peoples, Democratic Republic of the Congo, late 19th c., wood, iron nails/blades, glass/shell, organic bilongo) and claim it operated as an active civic-judicial spirit vessel.' },
        { label: 'Visual/Material Analysis', guidance: 'Detail tense hands-on-hips alertness, mirrored abdominal cavity sealing bilongo medicines, and bristling hammered iron pegs marking each witnessed oath.' },
        { label: 'Ritual Context & Audience', guidance: 'Explain the nganga ritual specialist\'s role in arousing the spirit to arbitrate legal disputes, seal treaties, heal illness, and protect community morality.' },
        { label: 'Interpretive Framing', guidance: 'Refute colonial "curse doll" stereotypes and explain how static glass museum display freezes a cumulatively evolving community archive.' },
      ],
      successCriteria: [
        'Supplies exact cultural attribution, approximate date, and specific materials without generic geographic labels like "Africa."',
        'Links three distinct visual/material details directly to active spiritual, legal, or performative mechanisms.',
        'Explains the roles of both specialist mediator (nganga/dancer) and witnessing community audience clearly.',
        'Addresses how museum removal or colonial mislabeling alters perception of the work.',
      ],
      commonPitfalls: [
        'Referring vaguely to "African culture" instead of naming Kongo peoples, Mende Sande society, or Kwakwaka\'wakw communities.',
        'Describing a Kongo nkisi n\'kondi inaccurately as a malicious "voodoo doll" used for dark curses.',
        'Listing physical features (nails, mirror, wood) without explaining the functional purpose of bilongo and oath-sealing.',
        'Forgetting to discuss how movement, firelight, or cumulative ritual action alters the object over time.',
      ],
      sampleOutline: [
        'Thesis: Far from a passive statue, the Kongo nkisi n\'kondi (late 19th century, carved wood, iron, glass, organic medicines) fused alert sculptural posture, sealed sacred bilongo substances, and cumulatively hammered iron blades to operate as a feared yet trusted civic arbiter enforcing community law and healing.',
        'Form & Material Activation: The figure\'s confrontational hands-on-hips stance projects readiness to pursue wrongdoers; its reflective abdominal mirror seals potent medicinal bilongo bridging living and spirit realms; and each driven iron peg physically records a solemn contract or legal dispute activated by a trained nganga.',
        'Context & Museum Reframing: Whereas Kongo communities valued the growing forest of metal as proof of social justice and spiritual efficacy, colonial collectors mislabeled figures as malevolent fetishes and froze them inside silent museum cases severed from ongoing community law.',
      ],
    },
    {
      unit: 3,
      topicIds: ['3.1', '3.3', '3.4'],
      taskType: 'FRQ 3: Short Essay — Visual Analysis (Unscored Workshop)',
      title: 'Workshop 3 (FRQ 3 Visual Analysis): Light, Space & Drama in Baroque Painting',
      prompt: 'Analyze the visual elements of a text-described Baroque painting—such as Artemisia Gentileschi\'s Judith Slaying Holofernes (c. 1614-1620, oil on canvas)—to explain how composition, lighting, color, and figure positioning convey narrative drama and psychological intensity.',
      stimulus: 'Synthetic Text-Accessible Description: In a dim nocturnal chamber devoid of background distraction, two determined women lean inward over an iron-framed bed draped in deep crimson and crisp white linen. A stark off-frame light rakes diagonally across knotted forearms, straining wrists, gleaming golden velvet sleeves, and wide-eyed resistance as strong diagonal limbs converge tightly at the center of the canvas.',
      taskParts: [
        'Part A: Identify two specific formal elements of lighting or color described in the scene and explain how each intensifies emotional urgency.',
        'Part B: Analyze how compositional geometry (diagonals, triangular convergence, cropping) directs the viewer\'s eye to the narrative climax.',
        'Part C: Explain how bodily posture and naturalistic detail distinguish this Baroque visual approach from serene High Renaissance symmetry.',
      ],
      planningFrame: [
        { label: 'Lighting & Tenebrism', guidance: 'Focus strictly on visual evidence: stark Caravaggesque tenebrism eliminates background clutter and spotlights straining forearms, steel blade, and white bedsheets.' },
        { label: 'Color Contrast', guidance: 'Note how rich gold sleeves, deep ultramarine blue, luminous white linen, and visceral crimson draw immediate visual contrast against near-black shadow.' },
        { label: 'Compositional Lines', guidance: 'Trace intersecting diagonal arms forming a taut inverted triangle locking all three figures tightly into immediate foreground action.' },
        { label: 'Visual Contrast (No Drift)', guidance: 'Keep FRQ 3 sharply grounded in observable visual analysis—avoid turning the short essay into an unrelated biography without tying back to form.' },
      ],
      successCriteria: [
        'Uses precise formal vocabulary (tenebrism, diagonal axis, focal convergence, foreshortening, value contrast, foreground cropping).',
        'Explains HOW each visual choice produces emotional immediacy or narrative focus rather than merely naming elements.',
        'Grounds every sentence in observable visual evidence from the work.',
        'Clearly contrasts active Baroque diagonal thrust against stable High Renaissance pyramidal calm.',
      ],
      commonPitfalls: [
        'Summarizing the biblical plot of Judith and Holofernes without analyzing actual visual elements like light, color, and geometry.',
        'Writing a long biographical essay about Gentileschi\'s life while neglecting formal visual analysis required by FRQ 3.',
        'Using vague labels ("nice colors," "good shadows") instead of specific hue contrasts and directional tenebrism.',
        'Confusing Baroque tenebrism with flat medieval gold-ground illumination.',
      ],
      sampleOutline: [
        'Part A (Lighting & Color): Extreme Baroque tenebrism blacks out the surrounding room, aiming harsh diagonal light directly onto clenched hands, metallic blade, and stark white sheets while saturated crimson velvet and gold brocade amplify visceral tension.',
        'Part B (Composition): Four muscular female arms thrust downward along intersecting diagonals to meet Holofernes\'s upward resistance, creating a compressed foreground triangle that pulls viewers inches from the physical struggle.',
        'Part C (Baroque Naturalism vs. High Renaissance): Rather than balanced horizontal calm and idealized distant space, aggressive cropping, foreshortened limbs, and straining physical weight capture the exact split-second climax of decisive action.',
      ],
    },
    {
      unit: 4,
      topicIds: ['4.1', '4.2', '4.4'],
      taskType: 'FRQ 4: Short Essay — Contextual Analysis (Unscored Workshop)',
      title: 'Workshop 4 (FRQ 4 Contextual Analysis): Printmaking, Modernity & Cross-Cultural Exchange',
      prompt: 'Analyze how nineteenth-century historical, technological, and cross-cultural contexts shaped Mary Cassatt\'s color print The Coiffure (1890-1891, drypoint and aquatint on laid paper).',
      stimulus: 'Synthetic Text-Accessible Context Summary: Exhibited in Paris shortly after a landmark 1890 show of Japanese woodblock prints at the Ecole des Beaux-Arts, Cassatt\'s color aquatint depicts an unidealized woman seated half-dressed before a bedroom mirror amid floral wallpaper and striped upholstery, rendered in muted ochre, rose, and flattened crisp outlines.',
      taskParts: [
        'Part A: Explain how nineteenth-century Parisian Japonisme directly shaped Cassatt\'s formal composition and printmaking technique.',
        'Part B: Explain how gender norms of late nineteenth-century Parisian society influenced Cassatt\'s choice of intimate domestic female subjects.',
        'Part C: Connect her quiet, non-voyeuristic female gaze to broader Impressionist modernity and rejection of academic mythological nudes.',
      ],
      planningFrame: [
        { label: 'Cross-Cultural Context', guidance: 'Connect the 1854 opening of Japanese ports and the 1890 Paris ukiyo-e exhibition (Kitagawa Utamaro) directly to Cassatt\'s flattened pattern, tilted mirror view, and soft color blocks.' },
        { label: 'Printmaking Adaptation', guidance: 'Explain how Cassatt translated Japanese relief woodblock clarity into European metal-plate drypoint and aquatint using multiple inked copper plates.' },
        { label: 'Gendered Social Space', guidance: 'Explain how bourgeois restrictions limited respectable women artists\' access to Parisian nightlife cafes, prompting Cassatt to transform private domestic spaces into modern avant-garde subjects.' },
        { label: 'Modernist Gaze', guidance: 'Contrast Cassatt\'s unselfconscious, absorbed everyday grooming scene against idealized academic Venuses painted for male salon viewers.' },
      ],
      successCriteria: [
        'Names specific historical events and cultural currents (Japonisme, 1890 Paris Japanese print exhibition, bourgeois gender boundaries, Impressionist independence).',
        'Links contextual forces directly to visual evidence in The Coiffure (flat wallpaper patterns, cropped mirror reflection, crisp contour lines).',
        'Correctly identifies European intaglio drypoint/aquatint adapting Japanese woodblock visual language.',
        'Articulates how female authorship reframed the nude from eroticized salon spectacle to quiet everyday self-care.',
      ],
      commonPitfalls: [
        'Claiming Cassatt printed The Coiffure on Japanese wooden blocks rather than adapting ukiyo-e aesthetics into European copperplate drypoint and aquatint.',
        'Describing the scene visually without linking it to nineteenth-century gender spheres or cross-cultural trade with Japan.',
        'Confusing Impressionist modern domesticity with aristocratic eighteenth-century Rococo flirtation.',
        'Claiming Japanese prints had no influence on European Impressionist composition.',
      ],
      sampleOutline: [
        'Part A (Japonisme & Technique): Inspired directly by Utamaro\'s prints at the 1890 Paris exhibition, Cassatt flattened space, tilted the mirror plane, and balanced striped armchair and floral wallpaper patterns—ingeniously translating woodblock color clarity into multi-plate European drypoint and aquatint.',
        'Part B (Gendered Parisian Context): Excluded by nineteenth-century bourgeois etiquette from roaming nocturnal bars frequented by male peers like Degas or Toulouse-Lautrec, Cassatt elevated women\'s private domestic routines into ambitious avant-garde art.',
        'Part C (Reframing the Gaze): Unlike eroticized academic nudes posed to flatter male Salon spectators, Cassatt\'s matter-of-fact woman looks wholly absorbed in braiding her hair, asserting quiet modern female subjectivity.',
      ],
    },
    {
      unit: 8,
      topicIds: ['8.1', '8.2', '8.3'],
      taskType: 'FRQ 5: Short Essay — Attribution (Unscored Workshop)',
      title: 'Workshop 5 (FRQ 5 Attribution): Attributing an Unfamiliar Monumental Ink Scroll or Porcelain',
      prompt: 'Read the description of an unfamiliar East Asian artwork below. Attribute the work to a specific culture, dynasty/period, or artist from the AP Art History curriculum, and justify your attribution using at least THREE specific visual and material features compared with a named canonical work.',
      stimulus: 'Synthetic Unattributed Artwork Description: Standing roughly 25 inches tall, a pair of slender white translucent ceramic temple vessels features elephant-head side handles, long cylindrical necks inscribed with dedicatory characters, and crisp vivid blue underglaze bands of soaring sinuous dragons chasing flaming pearls amid scrolling peonies and lotus petals beneath a clear glassy glaze.',
      taskParts: [
        'Part A: State a precise attribution identifying the exact culture, dynastic period, kiln region, and canonical comparison work.',
        'Part B: Justify your attribution by matching THREE specific visual or technical traits from the description to the canonical tradition.',
        'Part C: Explain ONE historical trade or religious context linking the vessel\'s blue pigment and dedicatory inscription to its dynasty.',
      ],
      planningFrame: [
        { label: 'Exact Attribution', guidance: 'Attribute cleanly to Yuan Dynasty China (14th century, Jingdezhen kilns), matching the iconic David Vases (1351 CE).' },
        { label: 'Three Visual Matches', guidance: 'Match (1) translucent high-fired white kaolin porcelain, (2) vivid blue underglaze painted beneath clear glaze, and (3) tiered bands of Chinese dragons, clouds, elephant-head handles, and lotus petals.' },
        { label: 'Historical Context', guidance: 'Connect Mongol-era Pax Mongolica trade importing Iranian cobalt oxide into Jingdezhen kilns and the neck inscription dedicating the altar vases to a Daoist temple.' },
        { label: 'Verification Check', guidance: 'Ensure every attributed trait is grounded directly in the provided text description rather than inventing unseen features.' },
      ],
      successCriteria: [
        'Provides accurate specific attribution (Yuan Dynasty China, Jingdezhen porcelain, matching the 1351 David Vases).',
        'Cites at least three explicit visual/material parallels directly from the unfamiliar description.',
        'Explains the high-fired kaolin-petuntse porcelain and imported Persian cobalt blue technology accurately.',
        'Links the inscribed dedication to religious altar patronage and Silk Road Mongol trade networks.',
      ],
      commonPitfalls: [
        'Giving only a broad guess ("Asian pottery") without naming Yuan Dynasty China or the David Vases comparison.',
        'Misidentifying cobalt blue-and-white porcelain as low-fired Mesoamerican terracotta or Dutch delftware imitation.',
        'Forgetting to explain why the vivid blue pigment reveals West Asian (Iranian) trade contact.',
        'Failing to cite concrete details from the provided stimulus description to justify the attribution.',
      ],
      sampleOutline: [
        'Part A (Attribution): This unattributed pair is attributable to Yuan Dynasty China (mid-14th century, Jingdezhen imperial kilns), directly paralleling the canonical David Vases (1351 CE).',
        'Part B (Visual/Material Justification): First, the translucent high-fired white body matches Jingdezhen kaolin-petuntse porcelain. Second, the luminous blue underglaze protected beneath clear glaze matches Yuan cobalt-oxide painting. Third, the banded decorative hierarchy—elephant-head handles, sinuous Chinese dragons chasing pearls, peonies, and lotus bases—mirrors the David Vases\' exact formal grammar.',
        'Part C (Trade & Patronage Context): Under Mongol Yuan control spanning Eurasia, Chinese kilns imported rich Persian cobalt oxide overland and by sea, while the brushed dedicatory inscription reflects elite patrons commissioning luxury altar sets for Daoist temples.',
      ],
    },
    {
      unit: 10,
      topicIds: ['10.1', '10.2', '10.3', '10.4'],
      taskType: 'FRQ 6: Short Essay — Continuity and Change (Unscored Workshop)',
      title: 'Workshop 6 (FRQ 6 Continuity & Change): Tradition and Transformation in Global Contemporary Art',
      prompt: 'Analyze how a Global Contemporary artwork (1980 CE-Present)—such as El Anatsui\'s Old Man\'s Cloth (2003) or Yinka Shonibare\'s The Swing (after Fragonard) (2001)—simultaneously demonstrates continuity with an earlier artistic tradition and radical change responding to contemporary global issues.',
      stimulus: 'Synthetic Text-Accessible Focus: Contemporary artists rarely discard art history; instead, they weave centuries-old visual formats—West African ceremonial cloth, European Rococo court painting, Chinese woodblock bookbinding, or Mughal miniature craft—into unexpected industrial materials and postcolonial critique.',
      taskParts: [
        'Part A: Identify your selected Global Contemporary artwork completely (artist, title, date, materials) and name the earlier historical tradition it engages.',
        'Part B: Explain TWO concrete visual or conceptual continuities connecting the contemporary work to that older tradition.',
        'Part C: Explain TWO concrete changes in materials, form, or social message showing how the contemporary artist transforms that tradition for a global post-1980 audience.',
      ],
      planningFrame: [
        { label: 'Identifiers & Thesis', guidance: 'Identify El Anatsui\'s Old Man\'s Cloth (2003, flattened aluminum liquor bottle caps and copper wire) engaging traditional West African kente cloth weaving.' },
        { label: 'Two Continuities', guidance: 'Trace (1) modular strip-assembled geometric blocks of gold, black, and red echoing Ghanaian kente rhythms, and (2) fluid monumental draping celebrating prestige, ceremonial presence, and collaborative studio assembly.' },
        { label: 'Two Changes', guidance: 'Trace (1) replacing woven silk/cotton threads with industrial recycled liquor bottle seals evoking colonial Atlantic alcohol trade, and (2) empowering gallery curators to fold and reshape the sculpture differently at each exhibition.' },
        { label: 'Global Synthesis', guidance: 'Conclude by explaining how recycling colonial trade debris into gleaming kente-like grandeur asserts contemporary African creative resilience inside global museums.' },
      ],
      successCriteria: [
        'Clearly identifies both the Global Contemporary work and the specific historical artistic tradition it transforms.',
        'Balances concrete continuities AND concrete changes—avoiding an essay that discusses only novelty or only tradition.',
        'Links material transformation (bottle caps, Dutch wax cloth, porcelain seeds) directly to colonial/global economic critique.',
        'Explains how contemporary exhibition context (site-flexible hanging, global museum audience) reshapes meaning.',
      ],
      commonPitfalls: [
        'Describing only what is new and forgetting to analyze specific formal or conceptual continuities with older traditions.',
        'Claiming El Anatsui literally wove Old Man\'s Cloth out of traditional silk kente thread instead of recycled aluminum liquor caps.',
        'Ignoring the colonial transatlantic trade symbolism embedded in Ghanaian alcohol packaging.',
        'Treating the tapestry as a fixed flat painting rather than a sculptural, curator-draped metallic hanging.',
      ],
      sampleOutline: [
        'Part A (Identification): El Anatsui\'s Old Man\'s Cloth (2003, flattened aluminum liquor-bottle caps stitched with copper wire) directly engages centuries-old West African kente strip-woven ceremonial textile traditions.',
        'Part B (Continuities): Formally, Anatsui builds shimmering rectangular color blocks in gold, crimson, and black mirroring narrow-loom kente strip assembly; socially, he preserves collaborative workshop production and majestic draped prestige associated with Ghanaian royal cloth.',
        'Part C (Changes): Materially, Anatsui replaces hand-spun silk and cotton with industrial discarded liquor seals, invoking European alcohol traded during Atlantic slavery and colonialism; conceptually, he rejects fixed painting frames by letting global museums sculpt fresh billowing folds at every installation.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = APAH_UNITS[spec.unit - 1];
    return {
      id: `ap-ah-workshop-${String(idx + 1).padStart(2, '0')}`,
      unitId: unit.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      topicIds: spec.topicIds.slice(),
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts.slice(),
      planningFrame: spec.planningFrame.map((step) => ({ ...step })),
      successCriteria: spec.successCriteria.slice(),
      commonPitfalls: spec.commonPitfalls.slice(),
      sampleOutline: spec.sampleOutline.slice(),
      references: unitReferences(spec.unit),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  const cards = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = APAH_UNITS[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const cardNum = chIdx * 3 + secIdx + 1;
      cards.push({
        id: `ap-ah-card-${String(cardNum).padStart(2, '0')}`,
        chapterId: chapter.id,
        sectionId: section.id,
        domainId: unit.id,
        domain: unit.shortLabel,
        front: `${unit.shortLabel} — ${section.heading}: What core visual conventions, materials, and context anchor this section?`,
        back: `${section.content.split('. ')[0]}. Key concepts: ${section.keyTerms.join(', ')}. Watch out: ${section.commonMisconceptions[0]}`,
        tags: section.keyTerms.slice(0, 4),
        references: chapter.references.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
        reviewNote: 'Original AP Art History retrieval flashcard; independent subject-expert and accessibility validation remain pending.',
      });
    });
  });
  return cards;
}

function buildMemoryAids(chapters) {
  const cues = [
    'Unit 1 (30,000-500 BCE): Paleolithic mobility (Apollo 11 slabs, Lascaux twisted perspective, Saharan Humid Period) -> Neolithic villages (Stonehenge mortise-and-tenon solstice, sand-abraded Liangzhu jade cong, Lapita stamped clay).',
    'Unit 2 (3500 BCE-300 CE): Sumerian ziggurats & Hammurabi -> Egyptian ka stone canons (brief curving Amarna) -> Greek Archaic/Classical contrapposto/Hellenistic pathos & Doric/Ionic/Corinthian -> Etruscan terracotta -> Roman concrete Pantheon & verism vs. Augustus.',
    'Unit 3 (200-1750 CE): Basilica -> Byzantine pendentives (Hagia Sophia) -> Cordoba spolia -> Romanesque barrel vs. Gothic pointed rib/flying buttress -> Italian fresco/perspective vs. Northern oil/prints -> Catholic Baroque drama vs. Dutch interiors & Colonial enconchado/casta.',
    'Unit 4 (1750-1980 CE): Rococo -> Neoclassicism (David) -> Romanticism (Goya, Turner) -> Realism (Courbet) -> Photography + Japonisme + African masks fuel Impressionism/Cubism -> International Style vs. Fallingwater -> Duchamp, AbEx, Pop, Earthworks, and Feminism.',
    'Unit 5 (1000 BCE-1980 CE): Chavin contour rivalry -> Maya bloodletting lintels -> Mexica twin-shrine Templo Mayor & Coyolxauhqui -> Inka earthquake-proof ashlar & All-T\'oqapu textiles -> Mesa Verde kivas, Serpent Mound, Kwakwaka\'wakw hinged masks, Martinez blackware.',
    'Unit 6 (1100-1980 CE): Great Zimbabwe granite -> Djenne communal Crepissage torons -> Benin brass plaques (Portuguese trade & 1897 looting) -> Asante Golden Stool -> Luba lukasa, Kongo nkisi n\'kondi oaths, Mende women\'s Bundu masks, Olowe of Ise.',
    'Unit 7 (500 BCE-1980 CE): Rock-cut Nabataean Petra -> Silk Road Gandharan Bamiyan Buddhas -> Tibetan dressed Jowo Rinpoche -> Islamic aniconic mosques/Qur\'ans (Kaaba, Dome of the Rock, four-iwan Isfahan) vs. figural Shahnameh & Mamluk Baptistere de Saint Louis.',
    'Unit 8 (300 BCE-1980 CE): Solid exterior-circled Sanchi stupa -> Borobudur & Angkor Wat mandalas -> Khajuraho garbhagriha & Chola processional Nataraja -> Fan Kuan silk ink, Yuan cobalt David Vases, Forbidden City, Taj Mahal charbagh, Ryoan-ji Zen, Hokusai ukiyo-e.',
    'Unit 9 (700-1980 CE): Nan Madol basalt islets -> Rapa Nui inward-gazing tuff moai -> Onshore Marshallese swell stick charts -> Women\'s beaten tapa/hiapo & Hawaiian feather \'ahu \'ula -> Mana/tapu wrapping (Staff God), Malagan retirement, and Maori taonga portraits.',
    'Unit 10 (1980-Present): Loaded materiality (Anatsui liquor caps, Ai Weiwei porcelain seeds, Salcedo floor fissure, Paik neon/TV) + CAD curves (Bilbao, MAXXI) + Canonical subversion (Shonibare, Walker, Lin counter-monument, Sherman, Neshat, Xu Bing, Mehretu).',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-ah-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'art-historical cue',
    title: `${APAH_UNITS[index].shortLabel}: visual & contextual anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP Art History retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = APAH_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    chapter.sections.forEach((section, secIdx) => {
      const sectionTopics = unit.topics
        .map((t) => t.split(' ')[0])
        .filter((tid) => (unit.sectionMap[tid] ?? 0) === secIdx);
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const secItemIds = secItems.map((item) => item.id);
      const third = Math.max(1, Math.floor(secItemIds.length / 3));
      const fIds = secItemIds.slice(0, third);
      const dIds = secItemIds.slice(third, third * 2);
      const tIds = secItemIds.slice(third * 2);
      const card = flashcards.find((c) => c.sectionId === section.id);
      const check = chapter.knowledgeChecks[secIdx];
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-ah-diagnostic-u${unit.number}-s${secIdx + 1}`;
      const primaryTopic = sectionTopics[0] || unit.topics[0].split(' ')[0];
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: primaryTopic,
        topicLabel: section.heading,
        frameworkTopicIds: sectionTopics.length ? sectionTopics : [primaryTopic],
        learningObjectiveId: `ap-ah-lo-${primaryTopic.replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation form, materials, and identification check',
            purpose: 'Verify core identifiers, materials, architectural structures, and visual vocabulary.',
            sectionId: section.id,
            itemIds: fIds,
            secureAction: 'Continue to the depth set.',
            needsRepairAction: `Open ${pb.id} at the recognize/repair stage, review ${section.heading}, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-depth`,
            stage: 'depth',
            label: 'Depth context, audience, and cross-cultural exchange check',
            purpose: 'Connect patronage, ritual function, trade materials, and regional comparisons.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section analysis table, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-transfer`,
            stage: 'transfer',
            label: 'Transfer attribution, interpretation, and argumentation check',
            purpose: 'Attribute unfamiliar works and evaluate shifting art-historical interpretations.',
            sectionId: section.id,
            itemIds: tIds.length ? tIds : secItemIds.slice(-1),
            secureAction: 'Record a reflection and advance to the next section route.',
            needsRepairAction: `Open ${pb.id} at the retry stage and re-check the transfer move for ${section.heading}.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
        ],
        requiredSetOrder: [`${routeId}-foundation`, `${routeId}-depth`, `${routeId}-transfer`],
        misconceptionBoundary: section.commonMisconceptions[0],
        studyMove: section.transferMove,
        remediationPlaybookId: pb.id,
        routingRules: [
          { signal: 'foundation-needs-repair', action: 'Complete recognize and repair steps, then retry the foundation set.' },
          { signal: 'depth-needs-repair', action: 'Rework the section visual-contextual table and patronage checkpoints, then retry.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and attribution check, then retry.' },
          { signal: 'set-secure', action: 'Advance to the next required set; after transfer, choose the next route.' },
        ],
        routingMode: 'learner-controlled-deterministic-formative',
        unscored: true,
        automatedScoring: false,
        officialScore: false,
        readinessInference: false,
        psychometricInference: false,
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });

  // Exact 10 guided unit-launch study session plans matching #72
  const studySessionPlans = chapters.map((chapter, idx) => {
    const unit = APAH_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams[idx];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-art-history-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Work through "${unit.label}" from Form-Function-Content-Context foundations and structured concept diagram to worked analysis tables, targeted MCQ drill, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" with its ordered text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Work through the visual-contextual tables and complete the three inline knowledge checks across "${unit.shortLabel}".` },
        { order: 4, id: 'targeted-drill', label: 'Targeted art-historical drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked text-accessible visual and contextual items for "${unit.label}".` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and record one concrete visual-to-context rule.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = APAH_UNITS[idx];
    return {
      id: `ap-art-history-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed inline checks and trace the unit structured diagram', completionEvidence: `Record one corrected visual-contextual or material rule for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve key identifiers, media, techniques, and cultural contexts from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Draft a claim and 3-part outline for a linked unscored AP Art History FRQ workshop', completionEvidence: 'Produce accurate artwork identifiers paired with visual and contextual evidence.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Complete an interleaved cross-content-area set comparing two global regions', completionEvidence: 'Confirm independent accuracy across visual analysis, attribution, and comparison skills.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = APAH_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-art-history-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" across 3 lessons and ${unitItemIds.length} linked visual and contextual items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-art-history-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation identifiers, media, architectural systems, and core iconography',
      studyMode: 'foundation',
      purpose: 'Build reliable fluency across all ten global content areas, materials, architectural plans, and primary functions.',
      focus: ['Form & Materials', 'Architectural Systems', 'Core Cultural Contexts'],
      itemIds: foundationalIds.length ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-art-history-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Patronage, ritual activation, cross-cultural exchange, and comparisons',
      studyMode: 'depth',
      purpose: 'Strengthen contextual connections linking global trade materials, audience participation, and cross-regional comparisons.',
      focus: ['Cross-Cultural Exchange', 'Patronage & Audience', 'Comparative Analysis'],
      itemIds: moderateIds.length ? moderateIds : items.slice(60, 120).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-art-history-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Unfamiliar attribution, scholarly revision, and FRQ argumentation',
      studyMode: 'transfer',
      purpose: 'Master unknown-work attribution, conservation/provenance debates, and nuanced art-historical argumentation.',
      focus: ['Unknown Attribution', 'Historiographical Revision', 'Art-Historical Argument'],
      itemIds: challengingIds.length ? challengingIds : items.slice(-60).map((i) => i.id),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  // Build 3 balanced 80-item internal practice forms (matching official 80-MCQ Section I length; 3 x 80 = 240 items!)
  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 80; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-art-history-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP Art History Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: APAH_UNITS.map((u) => u.id),
      status: 'internal-practice-form',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApahWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
