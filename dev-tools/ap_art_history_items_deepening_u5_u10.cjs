#!/usr/bin/env node
'use strict';

// AP Art History Deepening Wave (Wave 6): Units 5-10 (50 original text-accessible items)
// Unit 5: Indigenous Americas (8 items, topics 5.1-5.4)
// Unit 6: Africa (8 items, topics 6.1-6.4)
// Unit 7: West and Central Asia (6 items, topics 7.1-7.3)
// Unit 8: South, East, and Southeast Asia (10 items, topics 8.1-8.4)
// Unit 9: The Pacific (6 items, topics 9.1-9.4)
// Unit 10: Global Contemporary (12 items, topics 10.1-10.4)
// 100% original prompts and verbal descriptions; zero copyrighted College Board images, questions, or rubrics.

const APAH_ITEMS_DEEPENING_U5_U10 = [
  // ===================== UNIT 5: INDIGENOUS AMERICAS (8 ITEMS) =====================
  {
    unit: 5, topicId: '5.1', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "After Spanish colonists introduced churro sheep to the Southwest, Navajo (Dine) weavers produced bold striped wearing blankets on upright looms during the nineteenth century, later adding red yarn unraveled from imported trade cloth. What does this practice reveal about cultural interaction?",
    answer: "Dine weavers absorbed new materials into their own loom traditions",
    distractors: [
      "Spanish missionaries wove every blanket and sold them under Navajo names",
      "Navajo weavers abandoned weaving entirely once sheep arrived in the region",
      "Trade cloth was burned in ceremonies so that no foreign fiber reached looms",
    ],
    rationale: "Navajo women adopted introduced wool and unraveled bayeta trade cloth while keeping their own upright-loom methods and bold banded designs, producing prized chief blankets traded widely across the Plains.",
    wrongReasons: [
      "the blankets were woven by Dine women, and their designs reflect Navajo rather than missionary workshops.",
      "the arrival of sheep supplied new fiber that expanded Navajo weaving rather than ending it.",
      "weavers actively unraveled trade cloth for its red yarn instead of destroying it.",
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'APAHS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "In the 1870s, Cheyenne and Kiowa men imprisoned at Fort Marion in Florida drew battles, courtship, and buffalo hunts with pencils and crayons on the ruled pages of accountants' ledger books. How does this ledger art reflect cross-cultural exchange?",
    answer: "Plains men moved hide-painting traditions onto Euro-American paper",
    distractors: [
      "Army officers drew the scenes and asked prisoners to sign them later",
      "Cheyenne artists copied European oil paintings exhibited in Florida",
      "The drawings were tax records that prisoners kept for the government",
    ],
    rationale: "Plains men had long recorded war honors on painted hides and tipis, and with buffalo herds destroyed and confinement imposed, they continued that narrative tradition on paper and with drawing tools obtained from Euro-Americans.",
    wrongReasons: [
      "the drawings were made by the Plains prisoners themselves, continuing their own pictorial traditions.",
      "the style derives from Plains hide painting, not from European oil paintings shown in Florida.",
      "the ledger pages were reused as drawing surfaces, and the images record personal and cultural narratives.",
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Between about 500 BCE and 500 CE, Nazca people created enormous lines and animal figures, including a hummingbird and a monkey, across the desert plain of southern Peru. How were these geoglyphs physically made?",
    answer: "Workers removed dark surface stones to expose lighter ground beneath",
    distractors: [
      "Workers poured molten copper into trenches to form shining outlines",
      "Workers planted rows of maize that grew into the shapes each season",
      "Workers painted the figures with lime whitewash refreshed every week",
    ],
    rationale: "By clearing reddish-brown oxidized stones and piling them along the edges, Nazca workers revealed paler subsoil, and the dry, windless climate has preserved these subtractive lines for many centuries.",
    wrongReasons: [
      "the geoglyphs are cleared paths in the desert surface, not channels filled with cast copper.",
      "the arid desert could not support crops, and the lines are permanent cleared surfaces rather than plantings.",
      "the contrast comes from exposed lighter ground, not from repeatedly applied whitewash.",
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'APAHS6', difficulty: 'moderate', cognitiveProcess: 'attribute',
    prompt: "An unattributed basalt head about nine feet tall from the Gulf Coast of Mexico (c. 1200-400 BCE) shows a mature face with fleshy lips and a close-fitting helmet, carved from stone hauled many miles from distant mountains. Which attribution best fits this evidence?",
    answer: "An Olmec colossal head likely portraying an individual ruler",
    distractors: [
      "An Inka royal mummy bundle displayed during Cusco festivals",
      "A Mississippian burial mound figure carved from local cedar",
      "A Moai statue shipped from Rapa Nui on a trading canoe",
    ],
    rationale: "Colossal heads at San Lorenzo and La Venta are carved from basalt quarried in the Tuxtla Mountains, and their individualized features and distinct helmet emblems suggest portraits of specific Olmec rulers.",
    wrongReasons: [
      "Inka mummy bundles were wrapped textiles from the Andes, not basalt sculptures from the Gulf Coast.",
      "the head is carved from basalt in Mesoamerica, not from cedar in the Mississippian Southeast.",
      "moai come from Rapa Nui in the Pacific and are carved from volcanic tuff, not Olmec basalt heads.",
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "At Teotihuacan in central Mexico (c. 200 BCE-650 CE), the Avenue of the Dead runs past the massive stepped Pyramid of the Sun and ends at the Pyramid of the Moon, whose profile echoes the mountain behind it. What purpose does this arrangement most clearly serve?",
    answer: "Aligning the city with sacred landscape features for ritual procession",
    distractors: [
      "Channeling floodwater away from residential compounds into the sea",
      "Separating military barracks from markets reserved for foreign traders",
      "Displaying the tombs of Spanish conquistadors buried along the route",
    ],
    rationale: "Teotihuacan's planners oriented the avenue and pyramids to mountains and celestial events, so processions moved through a built cosmos that mirrored the surrounding sacred landscape.",
    wrongReasons: [
      "the city lies far inland, and its axis is ceremonial rather than a drainage channel to the sea.",
      "the avenue links temples and plazas for ritual, not separate barracks and foreign markets.",
      "Teotihuacan declined centuries before the Spanish arrived, so it holds no conquistador tombs.",
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'APAHS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "Moche potters of Peru's north coast (c. 100-800 CE) made mold-formed stirrup-spout vessels shaped as lifelike human heads with distinct facial scars and headdresses, many found in elite burials. What purpose did these portrait vessels most likely serve?",
    answer: "Commemorating specific elite individuals and their ritual roles",
    distractors: [
      "Advertising pottery workshops to European traders on the coast",
      "Teaching children to read alphabetic script painted on the rims",
      "Measuring rainfall in mountain villages during the dry season",
    ],
    rationale: "Because the same recognizable faces recur across vessels showing different life stages, scholars believe Moche portrait vessels honored particular elite individuals and accompanied them in burial.",
    wrongReasons: [
      "Moche culture flourished many centuries before Europeans reached the Andes.",
      "the Moche did not use alphabetic writing, and the vessels communicate through imagery.",
      "the stirrup spout is a ceremonial pouring form, not a device for measuring rainfall.",
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "The 1990 Native American Graves Protection and Repatriation Act requires federally funded U.S. museums to inventory human remains and sacred objects and to consult tribes. How has this law affected the interpretation and display of Indigenous American objects?",
    answer: "Tribal knowledge now guides decisions about return, display, and care",
    distractors: [
      "Museums must now place every Indigenous object on permanent public view",
      "All Indigenous artworks must be redated using radiocarbon tests",
      "Curators may no longer consult tribes about collection histories",
    ],
    rationale: "Repatriation has returned sacred objects such as Zuni Ahayu:da war god figures to communities, and consultation has shifted authority toward tribal perspectives on which objects should be seen and how.",
    wrongReasons: [
      "the law often results in removing sacred objects from view or returning them, not displaying everything.",
      "the law concerns ownership, consultation, and repatriation rather than mandatory scientific dating.",
      "the law requires consultation with tribes, which is the opposite of forbidding it.",
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "Near present-day St. Louis, the Mississippian city of Cahokia (c. 1050-1350 CE) centered on Monks Mound, an earthen platform about 100 feet high facing a vast leveled plaza. Which evidence best supports the argument that Cahokia was a planned urban center?",
    answer: "A massive engineered plaza and mounds arranged around a deliberate axis",
    distractors: [
      "A circuit of stone walls copied directly from medieval European castles",
      "Written city charters carved in Latin on the faces of the mounds",
      "A grid of paved streets surveyed by Spanish engineers in the 1500s",
    ],
    rationale: "Cahokia's builders moved millions of basketloads of earth to raise Monks Mound and level the Grand Plaza, organizing more than a hundred mounds on a deliberate layout that implies central planning and labor.",
    wrongReasons: [
      "Cahokia's palisade was built of wooden posts, and nothing at the site copies European castles.",
      "Cahokia's builders did not use Latin or written charters; the evidence comes from its earthworks.",
      "Cahokia had declined before Spanish exploration, and Europeans did not lay out its plan.",
    ],
  },

  // ===================== UNIT 6: AFRICA (8 ITEMS) =====================
  {
    unit: 6, topicId: '6.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "In Lalibela, Ethiopia, the Church of Saint George (c. late 1100s-early 1200s) is shaped like a cross in plan and stands in a deep pit, its roof level with the surrounding ground. How was this church constructed?",
    answer: "It was carved downward from a single mass of volcanic rock",
    distractors: [
      "It was built from imported Italian marble blocks set with mortar",
      "It was cast in bronze sections shipped up the Nile from Egypt",
      "It was assembled from timber frames covered with woven mats",
    ],
    rationale: "Workers cut trenches into soft volcanic tuff and then hollowed the isolated block into a monolithic church, a subtractive method that let Lalibela's rulers create a sacred landscape evoking Jerusalem.",
    wrongReasons: [
      "the church is a single carved rock mass, not a building of imported marble blocks.",
      "the structure is excavated stone, not cast metal shipped from Egypt.",
      "its walls are solid rock, not a lightweight framework of timber and mats.",
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Asante weavers in Ghana make kente by sewing together narrow strips woven on horizontal looms, and specific patterns carry names and proverbs, some historically reserved for the asantehene and royal court. What cultural role does kente most clearly play?",
    answer: "Conveying status, history, and values through named patterns",
    distractors: [
      "Serving as anonymous everyday fabric with no meaning beyond warmth",
      "Recording tax payments owed to European colonial governors",
      "Providing cheap packing material for exported cocoa beans",
    ],
    rationale: "Kente's named patterns encode proverbs and historical associations, and royal control over certain designs made the cloth a visible sign of rank and identity on ceremonial occasions.",
    wrongReasons: [
      "kente patterns are named and symbolically charged, which contradicts the idea of meaningless everyday cloth.",
      "kente predates colonial rule and communicates identity rather than recording colonial taxes.",
      "kente is a prestigious ceremonial textile, not packing material for exports.",
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "Yoruba parents who lose a twin may commission a small carved wooden figure called ere ibeji, which the mother bathes, dresses, feeds, and adorns with beads. What purpose do these figures primarily serve?",
    answer: "Housing a deceased twin's spirit in the family's care",
    distractors: [
      "Acting as toys that children trade at weekly markets",
      "Marking the boundaries of farmland owned by the family",
      "Recording the names of kings in a royal genealogy",
    ],
    rationale: "Yoruba belief honors twins as special beings, and an ere ibeji figure gives a deceased twin's spirit a physical home, so continued care brings blessings and keeps the spirit connected to the family.",
    wrongReasons: [
      "ere ibeji are ritually cared for by mothers, not traded as playthings at markets.",
      "the figures are kept and tended in the household, not placed as field boundary markers.",
      "they commemorate individual twins rather than listing royal ancestors.",
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'APAHS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: "An ivory pendant mask of Queen Mother Idia from sixteenth-century Benin shows a serene face framed by a crown of tiny Portuguese heads. Compared with the brass Benin plaques showing Portuguese soldiers, what similar message do both works convey?",
    answer: "Portuguese trade enriched Benin under the Oba's firm control",
    distractors: [
      "Portuguese soldiers had conquered Benin and ruled its royal palace",
      "Benin artists rejected all foreign contact and refused European goods",
      "Portuguese artists carved both works for display in Lisbon churches",
    ],
    rationale: "Both works depict Portuguese figures as emblems of the sea-borne wealth, including brass and coral trade, that the Oba controlled, so foreigners appear as signs of royal prosperity rather than conquerors.",
    wrongReasons: [
      "Benin remained an independent kingdom until 1897, and the works celebrate the Oba's authority.",
      "both works incorporate Portuguese figures and imported brass, showing engagement rather than rejection.",
      "Benin guild artists made these works for the royal court, not Portuguese carvers for Lisbon.",
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "When German ethnographer Leo Frobenius encountered naturalistic terracotta and brass heads at Ile-Ife in 1910, he proposed that they were made by survivors of the lost city of Atlantis. How have scholars since reinterpreted the Ife heads?",
    answer: "As Yoruba royal works cast by local artists in the 1100s-1400s",
    distractors: [
      "As Greek bronzes shipped across the Sahara by Alexander the Great",
      "As Portuguese copies made in Lisbon during the twentieth century",
      "As natural stone formations shaped entirely by wind erosion",
    ],
    rationale: "Excavations and dating established that Ife artists cast these heads locally centuries before European contact, exposing Frobenius's Atlantis theory as a racist assumption that Africans could not produce naturalism.",
    wrongReasons: [
      "the heads date over a thousand years after Alexander and were made in Ife, not shipped from Greece.",
      "excavations show the heads are medieval Yoruba works, not modern Portuguese reproductions.",
      "the heads are cast metal and modeled terracotta, not geological formations.",
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "Collectors once labeled a group of Luba caryatid stools with elongated faces and half-closed eyes as the work of the anonymous Master of Buli. Which evidence best supports the argument that African sculptors should not be treated as anonymous?",
    answer: "Field research named the carver Ngongo ya Chintu behind the style",
    distractors: [
      "Each stool was stamped with a European factory serial number",
      "The stools were painted with signatures in Latin letters by missionaries",
      "Museum records proved the stools were carved by a single French artist",
    ],
    rationale: "Researchers traced the distinctive style to a named Luba-region carver and workshop, showing that labels such as Master of Buli reflected collectors' lack of inquiry rather than any absence of known artistic identities.",
    wrongReasons: [
      "the stools are hand-carved wood with no factory serial numbers.",
      "Luba carvers did not sign works in Latin letters, and missionaries did not add such signatures.",
      "the stools are Luba sculptures, and no record attributes them to a French artist.",
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Along the Swahili coast, the Great Mosque of Kilwa in present-day Tanzania was enlarged in the 1300s with domes and vaults built from coral stone, serving a Muslim merchant city that traded gold and ivory across the Indian Ocean. What does the mosque reveal about cultural interaction?",
    answer: "Islamic forms built in local coral stone amid Indian Ocean trade",
    distractors: [
      "Roman engineers transported Italian marble to build a pagan temple",
      "Portuguese missionaries built it as a cathedral before Islam arrived",
      "Chinese emperors ordered the mosque designed as a Buddhist pagoda",
    ],
    rationale: "Swahili builders used local coral rag and lime to construct domes and arcades suited to Islamic worship, reflecting a cosmopolitan African coast connected by monsoon trade to Arabia, Persia, and India.",
    wrongReasons: [
      "the mosque was built long after Rome's fall, using local coral stone rather than imported marble.",
      "the Portuguese arrived around 1500, long after Kilwa's mosque had served Muslim worship.",
      "the building is a mosque designed for Islamic prayer, not a Buddhist pagoda.",
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'APAHS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "An unattributed late fifteenth-century ivory saltcellar, carved by artists on the West African coast for European buyers, shows bearded figures in European clothing with crosses around a lidded sphere topped by a small ship. Based on visual evidence, how is this object best understood?",
    answer: "A luxury export joining African carving with European imagery",
    distractors: [
      "A ritual stool carved for a Yoruba king with no foreign influence",
      "A Byzantine reliquary made in Constantinople for a Russian prince",
      "A Chinese porcelain vessel decorated in Jingdezhen for Persian buyers",
    ],
    rationale: "The figures, crosses, and ship match Sapi-Portuguese ivories from Sierra Leone, which African carvers produced for Portuguese patrons by joining local virtuosity in ivory with European subjects for an export luxury market.",
    wrongReasons: [
      "the European dress, crosses, and ship show clear foreign patronage, not a purely local royal stool.",
      "the work is carved West African ivory, not a Byzantine metal reliquary from Constantinople.",
      "the object is carved ivory, not porcelain fired in a Chinese kiln.",
    ],
  },

  // ===================== UNIT 7: WEST & CENTRAL ASIA (6 ITEMS) =====================
  {
    unit: 7, topicId: '7.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Potters in Kashan, Iran, during the twelfth and thirteenth centuries produced ceramic bowls and tiles whose painted designs shimmer with a golden metallic sheen. Which technique created this effect?",
    answer: "A second firing fused metallic oxide paint onto the glazed surface",
    distractors: [
      "Thin sheets of solid gold were nailed onto the finished ceramic",
      "The clay was mixed with crushed diamonds before being shaped",
      "Wax was melted over the bowls and polished with silk cloth",
    ],
    rationale: "Lusterware painters applied silver and copper compounds over a fired glaze and refired the piece in a reducing kiln, leaving a thin metallic film that imitated the glow of precious metal at lower cost.",
    wrongReasons: [
      "the sheen comes from a fused metallic film, not attached gold sheets.",
      "luster is a surface effect produced in firing, not crushed gemstones in the clay body.",
      "a wax coating would not survive use or create a permanent metallic shimmer.",
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'APAHS1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "In Samarkand, the Timurid mausoleum of Gur-e Amir (early 1400s) rises to a ribbed turquoise dome on a tall cylindrical drum, its walls covered with geometric and calligraphic patterns in glazed tile. How did builders achieve these patterns across such large surfaces?",
    answer: "Glazed bricks and cut-tile mosaic were set into the masonry walls",
    distractors: [
      "Frescoes were painted directly onto wet plaster and then varnished",
      "Woven carpets were stretched across the walls and fixed with nails",
      "Bronze plates were cast with the patterns and bolted to the dome",
    ],
    rationale: "Timurid builders combined glazed bricks in banna'i patterns with mosaic of cut glazed tile, creating durable colored surfaces that announced dynastic splendor across Samarkand's skyline.",
    wrongReasons: [
      "the colored surfaces are fired glazed ceramics, which last far longer outdoors than varnished frescoes.",
      "carpets were not used as permanent exterior cladding on Timurid domes.",
      "the dome is clad with glazed tile, not cast bronze plates bolted to the drum.",
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "The tughra of Ottoman Sultan Suleiman the Magnificent (c. 1555-1560) is an elaborate calligraphic monogram with sweeping loops and vertical strokes, filled with gold and blue floral illumination and placed at the top of imperial decrees. What purpose did this design serve?",
    answer: "Authenticating decrees and displaying imperial authority",
    distractors: [
      "Decorating children's books sold in Istanbul's covered bazaar",
      "Marking the boundaries of pastures belonging to nomadic tribes",
      "Advertising the services of a calligraphy school to foreign visitors",
    ],
    rationale: "The tughra functioned as the sultan's official signature, and its lavish illumination and dynamic calligraphy proclaimed Ottoman sovereignty while making forgery difficult on decrees sent across the empire.",
    wrongReasons: [
      "the tughra headed official decrees rather than decorating commercial children's books.",
      "it authenticated state documents rather than serving as a marker for pastureland.",
      "it was a sign of imperial authority, not an advertisement for a private school.",
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'APAHS6', difficulty: 'moderate', cognitiveProcess: 'attribute',
    prompt: "An unattributed niche of about 1354 is assembled from thousands of cut glazed tile pieces in cobalt, turquoise, white, and ochre, with Arabic inscriptions in cursive and angular scripts framing a pointed arch. Which attribution and function best fit this evidence?",
    answer: "A Persian mihrab indicating the direction of prayer toward Mecca",
    distractors: [
      "A Gothic altarpiece holding relics in a French cathedral chapel",
      "A Chinese spirit gate guarding the entrance to an imperial tomb",
      "A Roman niche displaying household gods in a Pompeian villa",
    ],
    rationale: "The tile mosaic and Qur'anic inscriptions match the mihrab from the Madrasa Imami in Isfahan, which marks the qibla wall, directing worshippers toward Mecca while framing the space with sacred text.",
    wrongReasons: [
      "the Arabic inscriptions and glazed tile mosaic reflect Islamic architecture, not a Gothic reliquary altar.",
      "the niche bears Arabic scripture rather than the motifs of a Chinese imperial tomb gate.",
      "the date, Arabic text, and tile technique rule out a Roman household shrine.",
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'APAHS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: "Ottoman architect Sinan designed the Selimiye Mosque in Edirne (1568-1575), raising a single vast dome on eight supports with four slender minarets. Compared with Byzantine Hagia Sophia, which Ottoman builders converted into a mosque, how did Sinan respond to the earlier building?",
    answer: "He sought to rival its dome with a more unified central space",
    distractors: [
      "He copied its plan exactly and added Christian mosaics to the interior",
      "He rejected domes entirely in favor of a flat timber roof structure",
      "He built the mosque underground to avoid comparison with the church",
    ],
    rationale: "Sinan treated Hagia Sophia as a benchmark and gave the Selimiye a dome he regarded as equaling or exceeding its span, resting on an octagon of piers that opens the interior into a single centralized prayer hall.",
    wrongReasons: [
      "the Selimiye has a different octagonal support system and Islamic decoration, not Christian mosaics.",
      "the mosque's defining feature is its enormous dome, not a flat timber roof.",
      "the mosque rises prominently above Edirne with four soaring minarets rather than hiding underground.",
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Potters at Iznik in Anatolia during the late 1400s and 1500s produced white-bodied wares painted in cobalt blue under a clear glaze, featuring dragons, cloud bands, and lotus scrolls. Which source most directly influenced these designs?",
    answer: "Ming blue-and-white porcelain held in Ottoman collections",
    distractors: [
      "Greek black-figure vases excavated near Athens at the time",
      "Aztec featherwork shipped to Istanbul from Mexico City",
      "Roman marble reliefs recovered from Trajan's Forum",
    ],
    rationale: "Ottoman sultans collected Chinese porcelain, and Iznik potters imitated its blue-and-white palette and motifs using a fritware body, later developing their own palette of tulips, carnations, and red bole.",
    wrongReasons: [
      "black-figure vases use different colors and imagery, and they were not the model for Iznik wares.",
      "there was no trade in Aztec featherwork shaping Iznik ceramic design.",
      "marble reliefs offered no source for blue painted lotus scrolls and dragons.",
    ],
  },

  // ===================== UNIT 8: SOUTH, EAST & SOUTHEAST ASIA (10 ITEMS) =====================
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Korean potters of the Goryeo dynasty (918-1392) made jade-green celadon vases decorated with white and black cranes flying among clouds, the designs set flush within the glaze. Which technique produced these inlaid designs?",
    answer: "Incising the clay and filling the lines with colored slip",
    distractors: [
      "Painting the cranes in gold leaf on top of the fired glaze",
      "Stamping the designs with heated iron after the final firing",
      "Weaving silk threads into the clay body before it was shaped",
    ],
    rationale: "In sanggam inlay, potters incised designs into leather-hard clay, filled the cuts with white and black slips, and covered the piece with celadon glaze, producing crisp images beneath a smooth surface.",
    wrongReasons: [
      "the cranes are inlaid slip beneath the glaze, not gold leaf applied on top.",
      "heated iron stamping could not create inlay beneath a glassy glaze.",
      "silk threads would burn away in the kiln and could not form permanent designs.",
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "An unattributed sixteenth-century Japanese tea bowl has thick, uneven walls, a slightly lopsided rim, and a pitted cream glaze crawling over reddish clay with scattered iron spots. Based on visual evidence, which aesthetic does it most clearly express?",
    answer: "Wabi-sabi, valuing rustic irregularity and humble materials",
    distractors: [
      "Rococo, valuing pastel ornament and delicate gilded curves",
      "Neoclassicism, valuing symmetrical forms based on Greek vases",
      "Pop Art, valuing mass-produced images from consumer culture",
    ],
    rationale: "Its asymmetry, imperfect glaze, and earthy materials match Shino and related wares prized by tea masters such as Sen no Rikyu, who cultivated beauty in modesty, impermanence, and the unrefined.",
    wrongReasons: [
      "Rococo is a European style of pastel ornament, quite unlike this rough, earthy bowl.",
      "the irregular, asymmetrical form rejects the ideal symmetry favored by Neoclassicism.",
      "the handmade, one-of-a-kind bowl is the opposite of Pop Art's mass-produced imagery.",
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "The Mughal album painting Jahangir Preferring a Sufi Shaikh to Kings (c. 1615-1618) by Bichitr shows the emperor seated on an hourglass throne before a radiant halo. Which materials and techniques give the painting its jewel-like precision?",
    answer: "Opaque watercolor, gold, and very fine brushes on burnished paper",
    distractors: [
      "Thick oil paint applied with palette knives on rough linen canvas",
      "Charcoal sketches rubbed with fingers on large sheets of newsprint",
      "Glass tesserae pressed into wet mortar on a palace wall",
    ],
    rationale: "Mughal painters ground mineral pigments into opaque watercolor, applied gold, and used extremely fine brushes on polished paper, producing the minute detail seen in Bichitr's halo, carpet, and portraits.",
    wrongReasons: [
      "Mughal album paintings were small works on paper, not impasto oils on canvas.",
      "the painting is fully colored and gilded, not a smudged charcoal sketch on newsprint.",
      "it is a portable album page, not a wall mosaic made of glass tesserae.",
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Built in 1053 near Kyoto, the Phoenix Hall of the Byodo-in temple houses a gilded wooden statue of Amida Buddha by Jocho and is reflected in a large pond, with outstretched wings suggesting a bird alighting. What purpose did this setting serve?",
    answer: "Evoking Amida's Western Paradise for devotees seeking rebirth",
    distractors: [
      "Serving as a fortress protecting Kyoto from mounted invaders",
      "Housing the Japanese emperor's tax collectors and their records",
      "Providing a market hall where merchants traded silk and rice",
    ],
    rationale: "Pure Land Buddhists hoped to be reborn in Amida's paradise, and the Phoenix Hall's reflecting pond and golden Buddha recreated that vision on earth for the aristocratic Fujiwara patrons.",
    wrongReasons: [
      "the Phoenix Hall's open pavilions and reflecting pond serve devotion rather than defense.",
      "it was a Buddhist temple hall, not an office for imperial tax administration.",
      "the hall's devotional sculpture and paradise imagery are unrelated to commercial trade.",
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Many South Indian Hindu temple complexes, such as the Meenakshi Temple at Madurai, are entered through towering gateway towers (gopurams) covered with painted sculptures of deities, which lead inward toward a small, dark inner sanctum (garbhagriha). What experience does this sequence create for worshippers?",
    answer: "A gradual journey inward to an intimate encounter with the deity",
    distractors: [
      "A military parade route ending in a royal throne room for audiences",
      "A marketplace circuit where pilgrims shop before leaving the city",
      "A school campus where students attend lectures in open courtyards",
    ],
    rationale: "Worshippers pass through progressively more sacred enclosures, from crowded gateways to the dim garbhagriha, where darshan, seeing and being seen by the deity, takes place in concentrated intimacy.",
    wrongReasons: [
      "the sequence culminates in a sanctum housing the deity, not a throne room for a king.",
      "although markets cluster around temples, the architecture directs devotees toward the sanctum.",
      "the complex is structured for worship and darshan, not organized as a lecture campus.",
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS6', difficulty: 'challenging', cognitiveProcess: 'attribute',
    prompt: "An unattributed fourteenth-century Chinese ink painting on paper shows a few sparse trees and an empty thatched pavilion on a riverbank, with dry brushwork, no human figures, and a poem inscribed in the blank sky. Which attribution and purpose best fit this evidence?",
    answer: "A Yuan literati work expressing a scholar's retreat from office",
    distractors: [
      "A Tang court mural celebrating military victories over nomadic armies",
      "A Japanese ukiyo-e print advertising a famous kabuki theater actor",
      "A Mughal manuscript page illustrating a royal hunting expedition",
    ],
    rationale: "Sparse dry-brush landscapes with empty pavilions and inscribed poems match Yuan literati such as Ni Zan, scholars who, under Mongol rule, used painting for personal expression and quiet withdrawal from service.",
    wrongReasons: [
      "the intimate ink-on-paper format and empty pavilion contradict a monumental court mural of battle.",
      "ukiyo-e are colorful woodblock prints of the pleasure quarters, not sparse ink landscapes.",
      "the scene has no figures or hunt, and its ink technique differs from opaque Mughal painting.",
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Stone Buddha figures carved in Gandhara (in present-day Pakistan and Afghanistan) during the second and third centuries CE show wavy hair, a classical facial profile, and heavy robes falling in deep, rhythmic folds. What best explains these features?",
    answer: "Greco-Roman models arrived via trade and Hellenistic legacy",
    distractors: [
      "Chinese Song painters traveled west to train Gandharan carvers",
      "Gothic sculptors from France worked in Gandharan monasteries",
      "Aztec traders introduced their feathered robes to the region",
    ],
    rationale: "Alexander's campaigns and later Roman trade under the Kushans brought classical models to Gandhara, where sculptors used toga-like drapery and naturalistic faces to create some of the earliest human images of the Buddha.",
    wrongReasons: [
      "Song dynasty painting dates almost a thousand years later than these sculptures.",
      "French Gothic sculpture emerged in the twelfth century, far later than Gandharan art.",
      "Aztec culture arose in Mesoamerica long afterward and had no contact with South Asia.",
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'APAHS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: "Japanese Nanban folding screens (c. 1590-1640) depict a Portuguese ship arriving with long-nosed traders in billowing pantaloons against gold-leaf clouds. Compared with Hokusai's later woodblock prints that borrowed European perspective, what distinguishes these screens' engagement with foreigners?",
    answer: "They show foreigners as exotic spectacle in gold-screen style",
    distractors: [
      "They are printed copies of Portuguese paintings shipped from Lisbon",
      "They adopt full European oil technique and single-point perspective",
      "They erase foreigners entirely and show only native Japanese villages",
    ],
    rationale: "Nanban screens kept Japanese gold-ground screen conventions while treating the Portuguese and their goods as curious spectacle, whereas Hokusai later absorbed Western techniques such as perspective and Prussian blue into his style.",
    wrongReasons: [
      "the screens are hand-painted Japanese works, not printed copies of Portuguese paintings.",
      "they retain gold clouds and Japanese pictorial conventions rather than full European oil technique.",
      "the foreigners and their ship are the central subject, which is what defines Nanban imagery.",
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "In 1907, Aurel Stein acquired thousands of manuscripts and paintings from a sealed library cave at the Mogao Caves near Dunhuang, China, and expeditions from other nations soon followed, so the collection is now divided among institutions in London, Paris, St. Petersburg, and Beijing. How has this history shaped scholarship?",
    answer: "Scattered holdings spurred digital reunion and debate over removal",
    distractors: [
      "It proved the caves were built by European monks in the 1800s",
      "It ended all study of the caves because the paintings were destroyed",
      "It showed that every manuscript was a forgery made for collectors",
    ],
    rationale: "The dispersal of Dunhuang materials across collections spurred initiatives such as the International Dunhuang Project to reunite them digitally, while scholars and Chinese institutions continue to question the legitimacy of the early removals.",
    wrongReasons: [
      "the Mogao Caves were created by Buddhist communities from the fourth to the fourteenth centuries.",
      "scholarship on Dunhuang has flourished, and many murals remain in the caves.",
      "the manuscripts are authentic medieval documents central to the study of Silk Road history.",
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: "Chinese scholar-officials such as Su Shi in the eleventh century argued that painting should express the artist's character rather than imitate outward appearance, an idea later central to literati painting. How did this theory change the evaluation of Chinese painting?",
    answer: "Scholar-amateurs' expressive brushwork came to outrank court skill",
    distractors: [
      "Paintings were valued only for how closely they resembled photographs",
      "Painters were judged solely by the price their works earned at market",
      "Only anonymous craftsmen were considered capable of serious art",
    ],
    rationale: "Literati theory prized brushwork that revealed the cultivated mind, so amateur scholars who painted for self-expression were valued above professional court painters admired mainly for descriptive accuracy.",
    wrongReasons: [
      "literati theory explicitly rejected mere likeness, and photography did not yet exist.",
      "literati ideals scorned painting for profit and emphasized moral cultivation.",
      "literati theory celebrated named scholar-artists rather than anonymous craftsmen.",
    ],
  },

  // ===================== UNIT 9: THE PACIFIC (6 ITEMS) =====================
  {
    unit: 9, topicId: '9.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Maori carvers in Aotearoa (New Zealand) shaped hei-tiki pendants from pounamu, an extremely hard green nephrite, into compact human figures with tilted heads and large eyes often inlaid with paua shell. How were these pendants traditionally made?",
    answer: "Slow grinding and polishing with abrasive stones, sand, and water",
    distractors: [
      "Casting molten green glass in clay molds heated in large kilns",
      "Carving soft clay and then firing it to a hard green glaze",
      "Hammering green copper sheets around carved wooden cores",
    ],
    rationale: "Because pounamu is too hard to carve with ordinary tools, makers spent long periods grinding it with sandstone and grit, so hei-tiki gained value as labor-intensive heirlooms passed between generations.",
    wrongReasons: [
      "hei-tiki are worked nephrite stone, not glass cast in molds.",
      "they are made from natural stone, not fired and glazed clay.",
      "Maori artists did not work copper; hei-tiki are ground from pounamu.",
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: 'APAHS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "In the Santa Cruz Islands of the Solomon Islands, specialists made long coils of feather money (tevau) by gluing thousands of tiny red feathers from honeyeater birds onto plaques bound to a fiber backing. Why did these coils carry such high value?",
    answer: "Rare feathers and huge specialist labor suited bride-wealth payments",
    distractors: [
      "They were produced quickly in factories introduced by colonial traders",
      "They served as everyday clothing for fishing expeditions at sea",
      "They were burned as fuel during the cold season each year",
    ],
    rationale: "Capturing birds and gluing feathers required immense labor and expertise across several specialists, making tevau coils prestigious currency used mainly in marriage payments and other major social transactions.",
    wrongReasons: [
      "tevau were handmade by specialists over long periods, not factory products.",
      "the fragile coils were stored and exchanged, not worn as fishing clothing.",
      "they were treasured valuables, not fuel to be burned.",
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "A large Hawaiian wooden image of Kuka'ilimoku, the god of war, carved around 1790-1810 during King Kamehameha I's campaigns to unify the islands, shows a flaring headdress and a wide, open figure-eight mouth. What evidence of cross-cultural contact appears in how such images were made?",
    answer: "Carvers used iron tools obtained through trade with European ships",
    distractors: [
      "The figure was cast in bronze at a Spanish foundry in Manila",
      "The figure was painted in oils by British artists aboard Cook's ships",
      "The figure was carved from marble imported from Italy by missionaries",
    ],
    rationale: "After contact with Cook's voyages in 1778, Hawaiians acquired iron tools that allowed larger, more boldly cut images like Kuka'ilimoku, which reinforced Kamehameha's authority as he consolidated rule.",
    wrongReasons: [
      "the image is carved from Hawaiian wood, not cast in bronze in Manila.",
      "it is a carved sculpture made by Hawaiian artists, not a European oil painting.",
      "it is wood rather than imported marble, and missionaries arrived only in 1820.",
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'APAHS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: "Compared with Maori meeting houses dominated by carved ancestral panels, the Rongopai meeting house built in 1887-1888 near Gisborne, New Zealand, is painted inside with vividly colored flowering plants, trees, birds, and naturalistic figurative scenes. What does this comparison suggest?",
    answer: "Maori artists set new imagery within a sacred ancestral house",
    distractors: [
      "European missionaries painted the house to convert Maori viewers",
      "Maori builders abandoned meeting houses after this experiment failed",
      "The house was a British museum gallery displaying stolen carvings",
    ],
    rationale: "Rongopai's figurative and botanical painting shows Maori artists using new colonial subjects within the wharenui tradition, demonstrating cultural change while the house continued to embody ancestors and community identity.",
    wrongReasons: [
      "the house was commissioned and painted by Maori people, not missionaries seeking converts.",
      "meeting-house building continued, and Rongopai remains an important community house.",
      "Rongopai stands on its marae in New Zealand, not in a British museum.",
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "When the exhibition Te Maori opened at New York's Metropolitan Museum of Art in 1984, Maori elders performed dawn ceremonies before visitors entered, and the show presented carvings as living taonga. How did the exhibition change interpretation of Maori art?",
    answer: "Maori voices asserted ancestral meaning over primitive-art labels",
    distractors: [
      "It proved that Maori carvings were made in European workshops",
      "It ended Maori involvement in decisions about museum collections",
      "It showed that Maori objects had no religious or social function",
    ],
    rationale: "Te Maori placed Maori protocol and voices at the center, presenting carvings as ancestral treasures with ongoing life rather than ethnographic curiosities, and it strengthened Maori authority over collections.",
    wrongReasons: [
      "the exhibition celebrated Maori carving traditions created by Maori artists.",
      "it expanded Maori participation and authority rather than ending it.",
      "it emphasized the sacred and social roles of taonga, not their absence.",
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Asmat carvers in southwestern New Guinea traditionally created bisj poles, tall mangrove-wood sculptures of stacked ancestor figures topped by an openwork wing-like projection, during feasts honoring the recently dead. What purpose did these poles serve?",
    answer: "Commemorating the dead and urging balance after their deaths",
    distractors: [
      "Marking the finish line of annual canoe races between villages",
      "Displaying trade goods offered to European visitors for purchase",
      "Supporting the roofs of permanent royal palaces for chiefs",
    ],
    rationale: "Bisj poles honored people who had recently died and pledged that their deaths would be avenged, restoring balance; after the ceremonies, the poles were left to decay and return their power to the sago fields.",
    wrongReasons: [
      "the poles are mortuary memorials, not markers for canoe racing.",
      "they were created for ancestral ceremonies rather than as trade goods for Europeans.",
      "they were temporary ceremonial sculptures left to decay, not structural supports for palaces.",
    ],
  },

  // ===================== UNIT 10: GLOBAL CONTEMPORARY (12 ITEMS) =====================
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "For House (1993), Rachel Whiteread filled a condemned Victorian terraced house in East London with liquid concrete and then removed the surrounding walls, leaving a solid block bearing the imprints of fireplaces and doorways. What process does the work use?",
    answer: "Casting empty interior space so absent rooms become solid",
    distractors: [
      "Carving a solid marble block into a realistic miniature house",
      "Photographing the house and enlarging the print onto billboards",
      "Weaving wool threads to recreate the house's furniture",
    ],
    rationale: "Whiteread casts negative space, making the air of domestic rooms into a monumental solid, so House turned memory and loss in a demolished neighborhood into a visible, temporary public sculpture.",
    wrongReasons: [
      "House was a concrete cast of interior space, not a carved marble model.",
      "the work existed physically on site as a sculpture, not as an enlarged photograph.",
      "it is a concrete casting rather than a woven textile recreation.",
    ],
  },
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "Anish Kapoor's Cloud Gate (2004-2006) in Chicago's Millennium Park is a 110-ton, bean-shaped sculpture whose seamless mirror-like surface reflects the skyline and visitors. How was this seamless surface achieved?",
    answer: "Welding stainless steel plates and polishing away all the seams",
    distractors: [
      "Pouring liquid mercury into a clear glass shell on the plaza",
      "Coating a fiberglass balloon with reflective silver paint",
      "Stacking thousands of small hand mirrors glued to a frame",
    ],
    rationale: "Fabricators welded 168 stainless steel plates over an internal framework, then ground and polished the seams until the surface became a continuous mirror reflecting the city and its viewers.",
    wrongReasons: [
      "the sculpture is solid steel plate, not liquid mercury in a glass shell.",
      "it is steel rather than a painted fiberglass balloon.",
      "its mirror surface is continuous rather than assembled from separate hand mirrors.",
    ],
  },
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Chinese artist Cai Guo-Qiang creates gunpowder drawings by laying fuses and powder on large sheets of paper, weighting them with cardboard, and igniting them so the explosion scorches images onto the surface. How does this method relate to Chinese tradition?",
    answer: "It reinvents gunpowder, a Chinese invention, as a medium like ink",
    distractors: [
      "It copies the exact method of Song-dynasty literati ink painters",
      "It imitates European oil glazing techniques from the Renaissance",
      "It reproduces the casting method of ancient Chinese bronze vessels",
    ],
    rationale: "Cai turned gunpowder, invented in China and associated with medicine and fireworks, into a drawing material, so controlled explosions leave burn marks that recall ink washes while invoking destruction and renewal.",
    wrongReasons: [
      "literati painters used brush and ink, not ignited gunpowder.",
      "European oil glazing builds translucent paint layers rather than explosive burn marks.",
      "bronze casting involves molten metal in molds, which differs completely from gunpowder drawing.",
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Faith Ringgold's Tar Beach (1988) is a painted story quilt showing a young girl flying over the George Washington Bridge while her family relaxes on a Harlem rooftop, with handwritten text in fabric borders. Why did Ringgold combine painting with quilting?",
    answer: "To honor Black women's quilting heritage while telling a story",
    distractors: [
      "To reduce costs because canvas was unavailable in New York in 1988",
      "To meet a museum rule requiring all paintings to be washable",
      "To imitate medieval tapestries made for French royal palaces",
    ],
    rationale: "Ringgold drew on quilting practices passed down through Black women in her family, and joining narrative text with painted imagery let her claim a craft tradition as fine art while telling a story about aspiration.",
    wrongReasons: [
      "canvas was readily available, and the choice was artistic and political rather than economic.",
      "no museum required washable paintings; the quilt format was a deliberate expressive choice.",
      "her story quilts draw on African American quilting rather than French royal tapestries.",
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "In 1989, the anonymous Guerrilla Girls designed a poster asking whether women had to be naked to get into the Metropolitan Museum, noting that fewer than five percent of the modern art section's artists were women while most of the nudes were female. Who was the intended audience?",
    answer: "The general public, to expose gender inequality in art institutions",
    distractors: [
      "Museum trustees only, through a private letter kept confidential",
      "Art students only, as a graded assignment in a painting class",
      "Fashion designers, to advertise a new line of gorilla costumes",
    ],
    rationale: "The Guerrilla Girls used bold advertising graphics, statistics, and humor in public spaces to make museum gender disparities impossible to ignore, wearing gorilla masks to keep attention on the message.",
    wrongReasons: [
      "the work was designed as a public poster, not a confidential letter to trustees.",
      "it was activist public communication, not a graded classroom assignment.",
      "the gorilla masks protect anonymity; the poster targeted institutional inequality, not fashion buyers.",
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "In Pictures of Garbage (2008), Vik Muniz worked with waste pickers at Jardim Gramacho, a vast landfill near Rio de Janeiro, arranging recyclables into enormous portraits of the pickers, which were photographed and sold. Which evidence best supports the argument that the project aimed at social change?",
    answer: "Sale proceeds went to the pickers' association and members",
    distractors: [
      "The photographs were kept secret and never exhibited publicly",
      "Muniz worked alone without involving any members of the community",
      "The images celebrated the landfill as an ideal place to live",
    ],
    rationale: "Muniz collaborated with the catadores as co-creators and channeled proceeds to their cooperative, linking portraiture of overlooked workers to material support and greater public recognition of their labor.",
    wrongReasons: [
      "the portraits were widely exhibited and documented in a film, so secrecy would contradict the evidence.",
      "the pickers participated directly in making the images, which is central to the project.",
      "the work dignifies the workers while drawing attention to hard landfill conditions rather than idealizing them.",
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: "Kehinde Wiley's Napoleon Leading the Army over the Alps (2005) restages Jacques-Louis David's heroic portrait of Napoleon on a rearing horse, but replaces the emperor with a young Black man in contemporary streetwear before a brightly patterned background. What does this comparison emphasize?",
    answer: "It questions who has historically been granted heroic portraiture",
    distractors: [
      "It proves that David painted Napoleon wearing modern streetwear",
      "It argues that equestrian portraits should never be painted again",
      "It records an actual military campaign across the Alps in 2005",
    ],
    rationale: "By inserting a contemporary Black sitter into David's imperial composition, Wiley exposes how European portrait traditions excluded people of color and claims that visual language of power for new subjects.",
    wrongReasons: [
      "David's original shows Napoleon in a military uniform and cloak, not modern clothing.",
      "Wiley embraces and reworks equestrian portraiture rather than rejecting it.",
      "the painting is a conceptual restaging, not documentation of a real military campaign.",
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "For Seoul Home/L.A. Home (1999), Korean-born artist Do Ho Suh sewed a full-scale replica of his childhood home in Seoul from translucent green silk, which can be folded into a suitcase and suspended in galleries around the world. What experience does the work explore?",
    answer: "Carrying memories of home across borders in a mobile, global life",
    distractors: [
      "Designing affordable housing for construction companies in Korea",
      "Documenting the engineering of steel skyscrapers in Los Angeles",
      "Reconstructing a royal Joseon palace for tourist visitors",
    ],
    rationale: "The weightless, portable silk house evokes the displacement of migration, letting Suh carry a ghostly version of home between countries and inviting viewers to consider memory, belonging, and transnational identity.",
    wrongReasons: [
      "the silk structure is an artwork about memory, not a practical housing prototype.",
      "it recreates a traditional Korean house in fabric rather than documenting skyscraper engineering.",
      "it represents the artist's own family home, not a royal palace built for tourism.",
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS6', difficulty: 'challenging', cognitiveProcess: 'attribute',
    prompt: "An unattributed installation first shown in 2005 fills a large gallery with more than 10,000 everyday objects, including bottle caps, toothpaste tubes, pots, and the wooden frame of a small house, all saved over decades by the artist's mother in Beijing and arranged in careful rows. Which interpretation best fits this evidence?",
    answer: "A meditation on family memory, scarcity, and rapid change in China",
    distractors: [
      "An advertisement for a department store promoting new products",
      "A scientific display classifying minerals found in northern China",
      "A Baroque cabinet of curiosities assembled for a European prince",
    ],
    rationale: "The description matches Song Dong's Waste Not, which displays his mother's frugal habit of saving everything, shaped by hardship, so the installation reflects on grief, family history, and China's rapid economic transformation.",
    wrongReasons: [
      "the objects are worn household belongings saved over decades, not new products being marketed.",
      "the installation shows domestic goods, not a scientific classification of minerals.",
      "the contemporary Beijing objects and family story differ from a princely European curiosity cabinet.",
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "In Mining the Museum (1992) at the Maryland Historical Society, Fred Wilson placed iron slave shackles inside a display case beside ornate silver vessels under a label reading Metalwork 1793-1880. Which theory of art does this installation most clearly apply?",
    answer: "Institutional critique of how museums silence history",
    distractors: [
      "Formalism, judging objects only by their shape and color",
      "Futurism, celebrating speed, machines, and modern warfare",
      "Impressionism, capturing fleeting effects of outdoor light",
    ],
    rationale: "By rearranging the museum's own collection, Wilson revealed how display choices had concealed slavery, showing that institutions shape historical narratives through what they include, omit, and pair together.",
    wrongReasons: [
      "the installation focuses on social meaning and omission rather than on pure visual form.",
      "Futurism was an early twentieth-century movement celebrating technology, unrelated to this critique.",
      "Impressionism is a painting style concerned with light, not a curatorial critique.",
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: "In Untitled (Free) (1992), Rirkrit Tiravanija turned a New York gallery's office into a kitchen where he cooked and served Thai curry to visitors, leaving used pots and utensils behind. How do critics such as Nicolas Bourriaud interpret this kind of work?",
    answer: "As relational art whose medium is social exchange itself",
    distractors: [
      "As traditional still-life painting focused on depicting food",
      "As commercial catering that has no relation to art theory",
      "As a performance meant to be watched silently from a distance",
    ],
    rationale: "Bourriaud's theory of relational aesthetics describes works in which human interactions, such as sharing a meal, become the artwork itself, shifting attention from objects to social situations.",
    wrongReasons: [
      "the work involves real cooking and eating rather than painting food on canvas.",
      "critics view the meal as a deliberate artwork that challenges gallery conventions.",
      "visitors participated by eating and talking rather than observing silently.",
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "In October 2018, moments after Banksy's painting Girl with Balloon sold at a Sotheby's London auction for about one million pounds, a shredder hidden in its frame sliced the lower half of the canvas, and the work was renamed Love is in the Bin. Which argument does this event best support?",
    answer: "Critiquing the art market can raise an artwork's market value",
    distractors: [
      "Auction houses always destroy artworks immediately after they are sold",
      "Street art has no market value and cannot be sold at auction",
      "Shredding artworks is the most common method for cleaning old canvases",
    ],
    rationale: "Although the stunt mocked auction culture, the half-shredded work became an art event and resold in 2021 for roughly eighteen times its 2018 price, illustrating how the market can absorb and profit from critique.",
    wrongReasons: [
      "the shredding was a unique planned stunt rather than standard auction-house practice.",
      "the sale itself shows that street artists' works command very high auction prices.",
      "shredding damages artworks and is not a conservation method.",
    ],
  },
];

module.exports = { APAH_ITEMS_DEEPENING_U5_U10 };
