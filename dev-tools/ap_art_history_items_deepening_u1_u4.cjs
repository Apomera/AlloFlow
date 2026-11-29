#!/usr/bin/env node
'use strict';

// AP Art History Deepening Wave (Wave 6): Units 1-4 (50 original text-accessible items)
// Unit 1: Global Prehistory (6 items, topics 1.1-1.3)
// Unit 2: Ancient Mediterranean (12 items, topics 2.1-2.4)
// Unit 3: Early Europe and Colonial Americas (16 items, topics 3.1-3.5)
// Unit 4: Later Europe and Americas (16 items, topics 4.1-4.4)
// 100% original prompts and verbal descriptions; zero copyrighted College Board images, questions, or rubrics.

const APAH_ITEMS_DEEPENING_U1_U4 = [
  // ===================== UNIT 1: GLOBAL PREHISTORY (6 ITEMS) =====================
  {
    unit: 1, topicId: '1.1', practiceId: 'APAHS8', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: "At Neolithic Catalhoyuk in central Anatolia (c. 7400-6000 BCE), tightly packed mudbrick houses were entered through roof openings, and walls held plastered bull horns and paintings. Which evidence best supports the claim that ancestors remained part of everyday household life?",
    answer: "Many dead were buried beneath the raised platforms inside homes",
    distractors: [
      "Every house faced a broad paved street lined with public temples and market stalls",
      "Residents cremated the dead and scattered ashes far from the settlement each spring",
      "Paintings showed royal ancestors seated on thrones above lists of written names",
    ],
    rationale: "Excavators found burials placed beneath house platforms at Catalhoyuk, so the living slept, worked, and replastered walls directly above relatives, binding ancestral memory to daily domestic routines.",
    wrongReasons: [
      "Catalhoyuk had no streets at all; residents moved across rooftops and entered homes by ladders through the roof.",
      "burial beneath house floors, not cremation and scattering, is the documented treatment of many dead at the site.",
      "the settlement predates writing and kingship, so its paintings contain no royal thrones or written name lists.",
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "The Paleolithic limestone figure known as the Woman of Willendorf (c. 28,000-25,000 BCE) stands only about four inches tall, retains traces of red ochre, and has no feet to stand upright. What cultural context does its small, footless form most directly suggest?",
    answer: "A portable object carried and handled by mobile hunter-gatherer communities",
    distractors: [
      "A cult statue fixed on a temple altar inside a permanent farming city",
      "A royal portrait commissioned to stand in a palace courtyard for visitors",
      "A grave marker anchored upright above a family tomb in a walled cemetery",
    ],
    rationale: "Its palm-sized scale and lack of feet indicate the figure was meant to be held or carried rather than displayed upright, which suits the seasonal mobility of Ice Age hunter-gatherer groups.",
    wrongReasons: [
      "permanent temples and farming cities emerged many thousands of years after this Paleolithic figure was carved.",
      "the Paleolithic world had no kings or palaces, and the figure's face is not individualized as a portrait.",
      "the footless form cannot stand upright, so it could not have functioned as an anchored upright marker.",
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "Lapita potters who settled islands from the Bismarck Archipelago to Samoa (c. 1500-500 BCE) decorated vessels with bands of tiny repeated dots forming geometric patterns and stylized faces. Which technique produced these dotted designs?",
    answer: "Pressing small toothed stamps into the damp clay surface before firing",
    distractors: [
      "Painting tiny dots of lead glaze onto fired surfaces with feather brushes",
      "Drilling holes completely through the walls after the pots had been fired",
      "Casting the vessels in bronze molds that already contained raised patterns",
    ],
    rationale: "Lapita dentate stamping used comb-like toothed tools pressed into leather-hard clay, creating dotted lines that were sometimes filled with white lime so the geometric bands and faces stood out clearly.",
    wrongReasons: [
      "Lapita wares were low-fired earthenware without lead glazes, and the dots are impressions rather than painted marks.",
      "the dots are shallow surface impressions, and holes through the walls would have ruined the vessels for storage.",
      "Lapita communities did not cast bronze; their pots were hand-built earthenware decorated by stamping.",
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'APAHS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "An unattributed low-fired clay vessel from the Japanese archipelago, dated more than ten thousand years old, has thick coiled walls covered with rows of fine rope-like ridges and grooves. Based on visual evidence, how was this surface texture most likely created?",
    answer: "By rolling twisted plant-fiber cords across the still-soft clay walls",
    distractors: [
      "By spraying molten glass onto the vessel inside a high-temperature kiln",
      "By carving the texture with iron chisels after the pot had fully hardened",
      "By weaving the entire vessel from reeds and then coating it with plaster",
    ],
    rationale: "The rope-like impressions match Jomon cord-marking, in which potters rolled twisted fibers over coiled clay before open firing; the term Jomon itself means cord-marked, naming the technique.",
    wrongReasons: [
      "glassy glazes and high-temperature kilns appear far later; this early vessel was fired at low heat in open fires.",
      "the earliest Japanese ceramics long predate iron tools, and the impressions were made while the clay was soft.",
      "the walls are coiled fired clay, not plaster-coated reed basketry, as the thick ceramic body reveals.",
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "At Gobekli Tepe in southeastern Turkey, hunter-gatherers raised massive T-shaped limestone pillars carved with foxes, boars, snakes, and vultures around 9500 BCE. Why has this site forced scholars to revise older theories about early monumental architecture?",
    answer: "Monumental ritual building appears to predate settled farming communities",
    distractors: [
      "It proves that metal tools were in common use long before the Neolithic",
      "It shows that writing developed before people began carving stone images",
      "It confirms that monumental sites were always built by powerful kingdoms",
    ],
    rationale: "Older models assumed agriculture and surplus came first and monuments followed, but Gobekli Tepe's carved enclosures were built by foragers, suggesting communal ritual may have helped drive settlement.",
    wrongReasons: [
      "the pillars were shaped with stone tools, and metalworking emerged thousands of years after this site was built.",
      "no writing exists at Gobekli Tepe; writing appears in Mesopotamia roughly six thousand years later.",
      "the site predates kings and states, which is exactly why it challenges assumptions about who could build monuments.",
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "Uranium-thorium dating measures mineral crusts that formed over cave paintings. In 2018, researchers reported crusts more than 64,000 years old covering red markings in several Spanish caves. How has this evidence affected interpretations of prehistoric art?",
    answer: "It suggests Neanderthals made some markings, though debate continues",
    distractors: [
      "It proves every Ice Age painting in Europe was made within a single century",
      "It shows the markings were added by modern visitors during the 1900s",
      "It confirms the paintings were copied from images carried from Africa",
    ],
    rationale: "Because the crusts formed on top of the paint, the dates give minimum ages that precede the arrival of modern humans in Iberia, prompting the contested proposal that Neanderthals produced some symbolic art.",
    wrongReasons: [
      "the dates span tens of thousands of years across sites, so they cannot compress all European cave art into one century.",
      "crusts that took tens of thousands of years to grow over the paint rule out recent additions by modern visitors.",
      "the dating method measures crust age only and offers no evidence that images were copied from African originals.",
    ],
  },

  // ===================== UNIT 2: ANCIENT MEDITERRANEAN (12 ITEMS) =====================
  {
    unit: 2, topicId: '2.1', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "The Fourth Dynasty pyramids of Khufu, Khafre, and Menkaure at Giza were sheathed in polished limestone, aligned to the cardinal directions, and linked by causeways to valley and mortuary temples. What belief most directly motivated this enormous building program?",
    answer: "Preserving the king's ka and aiding his union with the sun god",
    distractors: [
      "Housing the public grain reserves needed during annual Nile floods",
      "Providing observation towers for tracking enemy armies in the desert",
      "Creating assembly halls where citizens elected officials each year",
    ],
    rationale: "Giza's pyramids protected the pharaoh's body and ka for eternity, and their sloping sun-ray profile and solar alignment expressed the king's hoped-for ascent to join the sun god Ra.",
    wrongReasons: [
      "the pyramids are solid tombs with sealed burial chambers, not hollow storehouses for public grain.",
      "their sealed masonry has no interior lookout stairs, and they were funerary monuments rather than military towers.",
      "Old Kingdom Egypt was ruled by a divine king, and the pyramids hosted no elected assemblies of citizens.",
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "The Athenian Agora developed between about 600 BCE and 150 CE as an open plaza bordered by covered colonnades (stoas), a council house, law courts, and shrines. What cultural value does this arrangement most clearly express?",
    answer: "Shared civic participation in commerce, law, debate, and public life",
    distractors: [
      "Absolute royal control over a sealed palace closed to ordinary citizens",
      "Monastic withdrawal from city life into silent prayer and study",
      "Military secrecy that hid barracks and weapons from public view",
    ],
    rationale: "By gathering stoas, the bouleuterion, courts, and markets around an open space, the Agora housed the everyday exchanges of Athenian democracy, where citizens traded, argued, served on juries, and debated.",
    wrongReasons: [
      "the Agora was an open public space, not a sealed royal palace restricted to a ruler and court.",
      "monastic withdrawal belongs to later Christian traditions, whereas the Agora sat at the bustling heart of the city.",
      "the Agora's colonnades opened onto public life rather than concealing military barracks or armories.",
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'APAHS6', difficulty: 'moderate', cognitiveProcess: 'attribute',
    prompt: "An unattributed fifth-century BCE underground chamber in central Italy is painted with reclining banqueters, flute and lyre players, and dancers moving among slender trees and birds. Which attribution and function best fit this evidence?",
    answer: "An Etruscan family tomb imagining the afterlife as a festive banquet",
    distractors: [
      "A Roman Christian catacomb showing saints awaiting the Last Judgment",
      "An Egyptian pyramid chamber guiding the pharaoh past the gods of Duat",
      "A Greek temple sanctuary celebrating the victors of Olympic contests",
    ],
    rationale: "Painted chamber tombs at Tarquinia, such as the Tomb of the Triclinium, show music, dance, and banqueting in lively fresco, reflecting Etruscan funerary rites and hopes for a joyful existence after death.",
    wrongReasons: [
      "Christian catacombs date centuries later and feature biblical imagery rather than secular banquets with dancers.",
      "Egyptian pyramids are far older, lie outside Italy, and carry hieroglyphic texts rather than banquet frescoes.",
      "Greek temples were above-ground buildings for cult statues, not underground painted burial chambers.",
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'APAHS4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "On the Athenian red-figure Niobides Krater (c. 460-450 BCE), figures of Artemis, Apollo, Herakles, and other heroes stand on several undulating ground lines rather than a single base line. What best explains this departure from earlier vase painting?",
    answer: "The painter adapted spatial methods from lost wall paintings",
    distractors: [
      "The kiln warped the clay, accidentally bending the original base line",
      "The potter copied Egyptian tomb registers to honor a pharaoh's victory",
      "The scene was traced from a printed engraving imported from Persia",
    ],
    rationale: "Ancient writers credited muralists such as Polygnotos with placing figures at different heights to suggest depth, and the Niobid Painter appears to have translated that lost mural practice onto the curved vase surface.",
    wrongReasons: [
      "the ground lines are deliberately painted and consistent with figure placement, not accidents of kiln warping.",
      "the krater depicts Greek gods and heroes, and its staggered ground lines differ from strict Egyptian stacked registers.",
      "printmaking did not exist in the fifth century BCE, so no engraved model could have been traced.",
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Many famous Greek bronze statues survive only as Roman marble copies made for wealthy collectors, and several of these copies add a carved tree trunk or strut beside a leg. What does this added support reveal about the copying process?",
    answer: "Heavy marble needed bracing that the hollow bronze original did not",
    distractors: [
      "Roman law required every statue to show a tree honoring the emperor",
      "Greek sculptors always carved trees to identify scenes set in forests",
      "The struts held hidden pipes that turned the statues into fountains",
    ],
    rationale: "Hollow-cast bronze is strong yet light, but solid marble figures balancing on slim ankles risked snapping, so Roman copyists added trunks and struts, revealing how material changes alter form in translation.",
    wrongReasons: [
      "no Roman law mandated tree imagery; the supports appear because of the weight of the marble medium.",
      "the trunks are structural props that are absent from bronze originals, not narrative signs of forest settings.",
      "most struts are solid stone with no plumbing, serving balance rather than turning statues into fountains.",
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'APAHS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: "Compared with a Greek temple such as the Parthenon, which has steps and columns surrounding all four sides, the Republican Roman Temple of Portunus (c. 120-80 BCE) combines elements from more than one tradition. Which combination does it display?",
    answer: "Greek Ionic columns on a tall Etruscan podium with front stairs",
    distractors: [
      "Egyptian papyrus columns set inside a domed Byzantine brick church plan",
      "Persian bull capitals topping a circular Gothic tower with buttresses",
      "Mesopotamian ziggurat ramps leading to an open Islamic prayer courtyard",
    ],
    rationale: "The Temple of Portunus borrows the Greek Ionic order yet keeps the Etruscan high podium, single frontal staircase, and deep porch, with engaged half-columns along the cella walls instead of a full colonnade.",
    wrongReasons: [
      "domed Byzantine churches and Egyptian papyrus columns have no role in this small rectangular Roman temple.",
      "Persian bull capitals and Gothic buttressed towers are absent; the temple uses Ionic columns on a podium.",
      "the temple is a rectangular cella on a podium, not a stepped ziggurat or an Islamic courtyard mosque.",
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "In a limestone house-altar relief of Akhenaten, Nefertiti, and Three Daughters (c. 1353-1335 BCE), the royal couple play with their children beneath a sun disk whose rays end in tiny hands holding ankhs. What message do the hand-tipped rays most directly communicate?",
    answer: "The Aten grants divine life through the royal family alone",
    distractors: [
      "The children are being taught to count by the court mathematicians",
      "The sun disk marks the hour of a scheduled royal banquet for guests",
      "The rays represent tribute paid by foreign rulers conquered in war",
    ],
    rationale: "Akhenaten's reforms centered worship on the Aten, and the rays' hands offering ankhs directly to the king and queen show the royal family as the privileged intermediaries through whom divine life reached Egypt.",
    wrongReasons: [
      "the scene shows no counting tools or mathematicians, and the ankhs signify life rather than arithmetic lessons.",
      "the disk is the god Aten itself, not a sundial-like marker of a palace banquet schedule.",
      "the rays carry ankhs of life from the god, not tribute objects brought by defeated foreign rulers.",
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Tutankhamun's innermost coffin (c. 1323 BCE) is made of gold inlaid with colored glass and semiprecious stones, and shows the king with arms crossed over his chest holding a crook and flail. Why was the king shown in this specific pose?",
    answer: "To identify him with Osiris and secure his rebirth",
    distractors: [
      "To show he was asleep and would wake in time to lead his armies",
      "To display tools he used personally while farming royal estates",
      "To record his punishment for breaking laws of the priests of Amun",
    ],
    rationale: "The crossed arms with crook and flail echo images of Osiris, god of the dead and rebirth, so the coffin's form fused the deceased king with Osiris, while the gold suggested imperishable divine flesh.",
    wrongReasons: [
      "the mummiform pose is a sacred Osirian convention, not a depiction of ordinary sleep before a military campaign.",
      "the crook and flail are royal and divine regalia, not farm implements the king personally used.",
      "the pose expresses divine kingship and resurrection rather than any punishment imposed by priests.",
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'APAHS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "As Romans shifted from cremation to burial in the third century CE, the Ludovisi Battle Sarcophagus (c. 250 CE) packed its marble front with tangled Roman soldiers overwhelming Gothic warriors, while a bareheaded mounted leader at the center extends his arm calmly. What purpose did this central figure most likely serve?",
    answer: "Celebrating the deceased commander's courage and triumph beyond death",
    distractors: [
      "Recording a peace treaty signed between equal Roman and Gothic leaders",
      "Mocking the emperor for losing a war against invading northern armies",
      "Illustrating a myth in which Greek gods battle Titans on Mount Olympus",
    ],
    rationale: "Amid chaotic, densely stacked combat, the calm bareheaded rider stands out as the honored dead, presenting him as a victorious general whose valor and confidence triumph even over mortality.",
    wrongReasons: [
      "the Goths are shown being crushed and trampled, which contradicts the idea of an equal peace treaty.",
      "the composition glorifies Roman victory; nothing in it mocks a defeat or criticizes an emperor.",
      "the combatants wear Roman armor and Gothic trousers and beards, not the attributes of Olympian gods and Titans.",
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "When the Hellenistic Winged Victory of Samothrace (c. 190 BCE) was first unearthed in 1863, excavators recovered only the striding torso and wings. How did later finds at the site reshape scholarly interpretation of the statue?",
    answer: "Recovered marble blocks showed Nike alighting on a ship's prow",
    distractors: [
      "Excavated coins proved the statue was a Roman copy carved in 1500 CE",
      "Inscriptions revealed the figure was meant to be hung from a ceiling",
      "Pigment tests showed the wings were later additions made of plaster",
    ],
    rationale: "Subsequent excavations recovered the blocks of a ship's prow on which Nike lands, and scholars now link the statue to a naval victory display in the Sanctuary of the Great Gods, perhaps above a water basin.",
    wrongReasons: [
      "the statue is an original Hellenistic marble, and no Renaissance coins redated it to the sixteenth century.",
      "the figure stands on a heavy marble base shaped like a ship, not a suspension device for a ceiling.",
      "the wings are carved marble integral to the original work, not later plaster additions.",
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: "Since the 1990s, excavations led by Mark Lehner and Zahi Hawass near the Giza pyramids have uncovered bakeries, breweries, workers' housing, and cemeteries holding laborers whose fractures show signs of medical treatment. How has this evidence changed interpretations of who built the pyramids?",
    answer: "Rotating crews of fed, housed, and honored laborers did most of the work",
    distractors: [
      "Foreign mercenaries hired from Greece carried out all construction alone",
      "Enslaved war captives worked in chains with no burial or medical care",
      "Priests alone built the tombs in secret without any outside workforce",
    ],
    rationale: "Bakeries, housing, honored tombs near the pyramids, and healed bones indicate an organized, provisioned Egyptian workforce, overturning popular images of masses of enslaved people building the Giza pyramids.",
    wrongReasons: [
      "the workforce was Egyptian and drawn from local communities, not Greek mercenaries, who appear centuries later.",
      "laborers received burial near the pyramids and treatment for injuries, contradicting a picture of chained captives.",
      "the scale of the settlements shows thousands of workers, far beyond a small group of priests building in secret.",
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "Some writers once claimed that Akhenaten's elongated face, narrow shoulders, and wide hips in Amarna-period art recorded a genetic disorder. Which evidence best supports the counterargument that these forms were a deliberate religious and artistic convention?",
    answer: "The same proportions appear on the queen, princesses, and courtiers",
    distractors: [
      "Every Amarna statue was carved by one sculptor who had poor eyesight",
      "Later pharaohs ordered all statues of Akhenaten to be made more realistic",
      "Medical papyri from the reign describe the king's illness in detail",
    ],
    rationale: "Because the Amarna style was applied to Nefertiti, the royal daughters, and officials alike, the distinctive anatomy reads as a court-wide visual language tied to Aten worship rather than a portrait of one person's illness.",
    wrongReasons: [
      "many workshops, including the studio of Thutmose, produced Amarna art, so one sculptor's eyesight cannot explain the style.",
      "later rulers largely dismantled and defaced Akhenaten's monuments rather than commissioning more realistic versions.",
      "no surviving medical papyrus documents such a royal diagnosis, so it cannot support the convention argument.",
    ],
  },

  // ===================== UNIT 3: EARLY EUROPE & COLONIAL AMERICAS (16 ITEMS) =====================
  {
    unit: 3, topicId: '3.1', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "In the underground Catacomb of Priscilla in Rome (c. 200-400 CE), frescoes show a youthful shepherd carrying a lamb across his shoulders, a figure type familiar from Greco-Roman pastoral art. Why did early Christians adapt this existing image?",
    answer: "Familiar Roman motifs could carry new Christian meanings discreetly",
    distractors: [
      "Roman law required all tombs to display a portrait of a farm worker",
      "Christians believed the deceased had been shepherds in their lifetimes",
      "Painters lacked any skill to invent figures and copied at random",
    ],
    rationale: "The Good Shepherd reworked pagan pastoral imagery of a man carrying a ram to evoke Christ caring for his flock, letting a minority faith express salvation through a visual language already legible to Roman viewers.",
    wrongReasons: [
      "no Roman law dictated tomb imagery, and catacomb painting was a private choice of Christian families.",
      "the shepherd symbolizes Christ guarding believers, not the occupations of the individuals buried nearby.",
      "the selection is purposeful and theological, as the repeated pairing with orant figures and biblical scenes shows.",
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "After a fire in 1194, Chartres Cathedral was rebuilt with pointed arches, ribbed vaults, and exterior flying buttresses that allowed walls to open into vast stained-glass windows. What cultural belief best explains this investment in colored glass?",
    answer: "Radiant colored light was understood as a sign of divine presence",
    distractors: [
      "Glass was cheaper than stone and reduced the cost of building walls",
      "Bishops wanted the windows to cool the nave during hot summers",
      "Guild rules banned stone carving inside churches after the fire",
    ],
    rationale: "Gothic theologians and patrons associated luminous colored light with the heavenly Jerusalem, and buttressed walls let Chartres glow with stained-glass narratives honoring the Virgin, whose relic the cathedral housed.",
    wrongReasons: [
      "stained glass was extraordinarily expensive and donated by wealthy patrons and guilds, not a cost-cutting material.",
      "the windows were fixed decorative and devotional glazing, not ventilation devices for cooling the building.",
      "Chartres retains extensive stone sculpture on its portals, so no ban on carving followed the fire.",
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'APAHS5', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "An unattributed fourteenth-century painted wooden sculpture from the Rhineland shows a grieving mother cradling her emaciated adult son across her lap, his ribs protruding and wounds swollen with clotted blood. Based on its visual qualities, which function does it best fit?",
    answer: "A devotional image inviting empathy for Christ and the grieving Mary",
    distractors: [
      "A courtly portrait celebrating a duke's victory in a jousting contest",
      "A teaching model used by physicians to study anatomy at universities",
      "A garden ornament carved for the amusement of visitors to a palace",
    ],
    rationale: "The exaggerated wounds and grief match the Rottgen Pieta and related Andachtsbilder, which invited private viewers and mystics to meditate intensely on Christ's Passion and the Virgin's sorrow.",
    wrongReasons: [
      "the subject is the dead Christ in Mary's lap, not a triumphant duke celebrating a tournament victory.",
      "the distortions are expressive rather than anatomically accurate, making it unsuitable as a medical teaching model.",
      "the solemn sacred subject and painted wood suggest a chapel setting, not an outdoor ornamental garden display.",
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Sandro Botticelli's Birth of Venus (c. 1484-1486), painted in tempera on canvas for a member of the Medici circle, shows the classical goddess of love rising nude on a shell. What cultural context best explains such a prominent pagan nude in Christian Florence?",
    answer: "Neoplatonic humanism read ideal classical beauty as a path to divine love",
    distractors: [
      "Church councils had ordered artists to replace saints with Roman gods",
      "Florentine merchants used the image to advertise their seashell trade",
      "Botticelli opposed Christianity and painted the work to mock the clergy",
    ],
    rationale: "Scholars in the Medici circle such as Marsilio Ficino blended Plato with Christian thought, so Venus could symbolize spiritual love and the soul's ascent toward God through contemplation of ideal beauty.",
    wrongReasons: [
      "no Church council mandated pagan imagery; such works were private humanist commissions.",
      "the shell is a classical attribute of Venus's birth from the sea, not a commercial advertisement.",
      "Botticelli later painted many religious works, and the picture expresses humanist philosophy rather than mockery.",
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "The Golden Haggadah, illuminated in Catalonia around 1320 for use at the Jewish Passover seder, sets elegant swaying biblical figures against tooled gold-leaf backgrounds in small framed panels. What does its style reveal about cultural interaction in medieval Iberia?",
    answer: "Jewish patrons adopted the Gothic style of nearby Christian workshops",
    distractors: [
      "Jewish law required copying Byzantine icons exactly for every Passover text",
      "Islamic rulers forced Jewish scribes to work only in abstract Kufic script",
      "Catalan artists had never seen Christian manuscripts before this commission",
    ],
    rationale: "The Golden Haggadah's slender figures, framed narrative panels, and gilded grounds parallel contemporary French and Catalan Gothic painting, showing Jewish patrons sharing in the prestige visual culture of their Christian neighbors.",
    wrongReasons: [
      "no Jewish law required copying Byzantine icons, and the manuscript's figures follow Gothic rather than Byzantine conventions.",
      "the Haggadah is full of figural narrative scenes, which contradicts the idea of a forced aniconic Kufic format.",
      "the style closely parallels local Christian Gothic illumination, so Catalan artists clearly knew those manuscripts.",
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'APAHS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "The frontispiece of the Codex Mendoza (c. 1541-1542), made in New Spain for Spain's viceroy, shows an eagle on a prickly-pear cactus at the center of a lake divided by canals, framed by glyphs of conquered towns and Spanish written labels. What does this combination reveal about the manuscript's production?",
    answer: "Native painters made the images, later glossed in Spanish",
    distractors: [
      "Spanish artists invented the eagle emblem to celebrate Castile's founding",
      "The page was printed in Seville from woodblocks carved by Flemish monks",
      "Mexica scribes wrote the entire text in Latin to address the pope directly",
    ],
    rationale: "Native tlacuilos painted the founding of Tenochtitlan with traditional place glyphs and symbols, while Spanish annotations translated the imagery for the viceroy and the Spanish crown, documenting a collaborative colonial production.",
    wrongReasons: [
      "the eagle on the cactus is the Mexica founding sign of Tenochtitlan, not an emblem invented for Castile.",
      "the codex is a hand-painted manuscript made in New Spain, not a woodblock print produced in Seville.",
      "the annotations are in Spanish, and the pictorial content was intended for the viceroy and crown rather than the pope.",
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Merovingian looped fibulae of the sixth century are silver-gilt brooches set with cut garnets in cloisonne cells and shaped with fish and bird-of-prey heads. How do they reflect interaction between the Franks and earlier Mediterranean traditions?",
    answer: "Franks turned the Roman cloak pin into portable jewelry signaling status",
    distractors: [
      "Franks copied Egyptian scarabs to serve as seals on royal documents",
      "Franks melted Roman coins to make painted wooden altarpieces for churches",
      "Franks imported finished brooches from China along maritime silk routes",
    ],
    rationale: "Fibulae originated as Roman garment fasteners, but Frankish elites transformed them into dazzling garnet-inlaid displays of portable wealth, worn in pairs and buried with women, while adapting animal-style motifs.",
    wrongReasons: [
      "the brooches fastened garments and displayed rank; they are not scarab seals used on royal documents.",
      "fibulae are metalwork jewelry, not painted wooden altarpieces, though Franks did rework Roman materials.",
      "the garnet cloisonne was produced in European workshops, not imported finished from China by sea.",
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "Despite its name, the Bayeux Tapestry (c. 1066-1080), a roughly 230-foot-long narrative of the Norman conquest of England, was not woven on a loom. How was it actually made?",
    answer: "Colored wool threads were embroidered onto long strips of linen cloth",
    distractors: [
      "Silk threads were woven on a tall loom with patterns built into the weave",
      "Scenes were painted with tempera on stretched calfskin parchment rolls",
      "Dyed feathers were knotted into a net backing as in Andean textiles",
    ],
    rationale: "Embroiderers stitched dyed wool onto joined linen panels, using laid-and-couched work to fill figures, so technically the work is an embroidery recording events from Harold's oath to the Battle of Hastings.",
    wrongReasons: [
      "a true tapestry weaves its imagery into the fabric, while here wool sits stitched on top of a linen ground.",
      "the work is textile embroidery, not tempera painting on parchment rolls.",
      "featherwork belongs to Andean and Polynesian traditions; the Bayeux work uses wool thread on linen.",
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Between 1508 and 1512, Michelangelo covered the Sistine Chapel ceiling with scenes from Genesis, working on scaffolding high above the chapel floor. Close inspection reveals seams dividing the surface into irregular patches. What technique do these seams reveal?",
    answer: "Buon fresco, painted into fresh plaster laid in daily sections",
    distractors: [
      "Oil paint applied to canvas panels later nailed directly onto the vault",
      "Glass mosaic tesserae set into mortar by teams of Venetian craftsmen",
      "Encaustic wax colors melted onto stone with heated metal spatulas",
    ],
    rationale: "Each giornata was a patch of wet lime plaster that could be painted in one day before drying; pigments bonded chemically as the plaster set, leaving visible seams where daily sections met.",
    wrongReasons: [
      "the ceiling is painted directly on plaster, not on canvas panels attached to the vault.",
      "the ceiling is painted, not assembled from glass tesserae like Byzantine or Venetian mosaics.",
      "encaustic is an ancient wax technique used for panel portraits, not for Renaissance vault frescoes.",
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'APAHS1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "On a cramped corner site in Rome, Francesco Borromini designed San Carlo alle Quattro Fontane (1638-1646) with an oval dome whose coffers of crosses, octagons, and hexagons shrink in size toward the lantern. What visual effect does this shrinking pattern create?",
    answer: "It makes the small dome appear taller and more expansive than it is",
    distractors: [
      "It hides cracks caused by earthquakes damaging the dome's masonry",
      "It reduces echoes so that choir singing becomes completely silent",
      "It forces visitors to look down toward mosaics set into the floor",
    ],
    rationale: "By diminishing the coffers as they rise, Borromini exploited forced perspective so the shallow oval dome seems to recede upward, while light from hidden windows amplifies the illusion of height in a tiny church.",
    wrongReasons: [
      "the coffers are a planned geometric design from the outset, not repairs that conceal earthquake cracks.",
      "the coffering is an optical device, and it does not silence choral sound within the church.",
      "the diminishing pattern draws the eye upward toward the lantern rather than down to the floor.",
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "Diego Velazquez's Las Meninas (1656) hung in King Philip IV's private office. Which visual evidence best supports the argument that Velazquez used the painting to elevate the status of painting as a noble art?",
    answer: "He paints himself at work beside the princess while a mirror reflects the royals",
    distractors: [
      "He signs his name in large gold letters across the top of the whole canvas",
      "He paints the royal family in plain rags to suggest that artists outrank kings",
      "He includes a written price list recording what each royal portrait had cost",
    ],
    rationale: "By placing himself, brush in hand, within the royal household and implying the king and queen's presence through the mirror, Velazquez presented painting as an intellectual courtly pursuit worthy of royal company.",
    wrongReasons: [
      "no oversized gold signature appears; his self-portrait at the easel carries the claim instead.",
      "the infanta and attendants wear sumptuous court dress, and the painting honors rather than degrades the royals.",
      "no price list appears, and a commercial emphasis would undercut the argument for painting as a liberal art.",
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'APAHS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: "Compared with Botticelli's mythological Birth of Venus floating at sea, how does Titian's Venus of Urbino (1538), commissioned by Guidobaldo della Rovere, change the setting and implied audience of the reclining female nude?",
    answer: "It moves the nude into a contemporary Venetian bedroom",
    distractors: [
      "It sets the goddess on a battlefield to honor a military victory",
      "It places the figure in a public church to instruct parishioners",
      "It depicts the nude in a tavern scene painted for the city guild hall",
    ],
    rationale: "Titian set his nude in a Venetian palace interior, with maids at cassoni and a sleeping dog suggesting fidelity, making a private image that many scholars connect with marriage and the patron's domestic world.",
    wrongReasons: [
      "the setting is a quiet domestic interior with a sleeping dog, not a battlefield commemorating victory.",
      "the painting was a private commission for a duke's residence, not an altarpiece for public worship.",
      "the background shows a wealthy household with marriage chests, not a tavern made for a guild hall.",
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'APAHS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "The dedication page of a Bible moralisee made in Paris (c. 1226-1234) shows Queen Blanche of Castile and her young son King Louis IX enthroned above a cleric instructing a scribe at work. What purpose did this arrangement most likely serve?",
    answer: "Affirming Blanche's regency and devout royal learning",
    distractors: [
      "Advertising the scribe's workshop to merchants seeking cheap copies",
      "Announcing Louis's abdication in favor of the cleric seated below",
      "Recording a tax dispute between the queen and the city's bakers",
    ],
    rationale: "Placing Blanche on an equal throne with the boy king asserted her legitimate power as regent, while the cleric and scribe below presented the costly moralized Bible as an instrument of pious royal education.",
    wrongReasons: [
      "the luxurious gold and lapis manuscript was a unique royal commission, not an advertisement for cheap copies.",
      "Louis is enthroned as reigning king beside his mother; nothing suggests abdication to a cleric.",
      "the page concerns royal piety and learning, not a financial dispute with urban bakers.",
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "The 1980-1994 cleaning of the Sistine Chapel ceiling removed centuries of candle soot and animal-glue varnish, revealing vivid oranges, greens, and pinks. What central scholarly controversy did the cleaning provoke?",
    answer: "Whether cleaning removed Michelangelo's own final dry glazes",
    distractors: [
      "Whether Raphael secretly painted the entire ceiling under a false name",
      "Whether the chapel should be converted into a museum of modern art",
      "Whether the ceiling had originally been covered with gold mosaics",
    ],
    rationale: "Critics argued that some darker passages were Michelangelo's deliberate secco glazes rather than grime, while restorers countered that the bright palette matched his technique, reshaping interpretations of his color.",
    wrongReasons: [
      "Michelangelo's authorship of the ceiling is documented, and the debate concerned surface layers, not attribution.",
      "the chapel remains a consecrated papal space; the controversy focused on cleaning methods, not repurposing.",
      "the ceiling was always fresco; the debate concerned paint and glaze layers rather than mosaics.",
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "In the Merode Altarpiece (c. 1427-1432) from the workshop of Robert Campin, the Annunciation unfolds in a tidy Flemish home, with lilies in a jug and Joseph building mousetraps in the right wing. Which interpretive theory did Erwin Panofsky famously apply to such details?",
    answer: "Disguised symbolism, in which everyday objects encode theological meanings",
    distractors: [
      "Formalism, in which subject matter is irrelevant to an artwork's value",
      "Futurism, in which machines and speed replace religious subject matter",
      "Primitivism, in which artists imitate the work of untrained children",
    ],
    rationale: "Panofsky argued that Flemish painters hid sacred meanings in realistic objects, so the lilies signal Mary's purity and the mousetraps recall Augustine's image of the cross as a trap for the devil, though later scholars warn against over-reading.",
    wrongReasons: [
      "Panofsky's iconological method emphasized meaning, which is the opposite of a formalism indifferent to subject.",
      "Futurism was an early twentieth-century Italian movement unrelated to interpreting fifteenth-century Flemish objects.",
      "primitivism describes modern artists' engagement with non-Western or folk art, not Panofsky's reading of Flemish symbols.",
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: "The sixth-century encaustic icon of the Virgin and Child between Saints Theodore and George survives at Saint Catherine's Monastery at the foot of Mount Sinai. Why do art historians consider such early icons especially rare evidence?",
    answer: "The remote monastery escaped Byzantine iconoclast destruction",
    distractors: [
      "Encaustic paint was invented only after the year 1500 in Venice",
      "Icons were forbidden everywhere except in Ottoman palaces in Istanbul",
      "Every other early icon was painted on paper and dissolved in rain",
    ],
    rationale: "During Iconoclasm (726-843), many religious images within the Byzantine Empire were destroyed, but Sinai, outside imperial control, preserved pre-iconoclastic panels that show the early development of icon painting.",
    wrongReasons: [
      "encaustic wax painting is ancient, used for Roman-era Egyptian mummy portraits long before the sixth century.",
      "the Ottoman Empire arose centuries later, and icons were venerated widely across Orthodox lands.",
      "early icons were painted on wooden panels, and their scarcity reflects deliberate destruction, not paper decay.",
    ],
  },

  // ===================== UNIT 4: LATER EUROPE & AMERICAS (16 ITEMS) =====================
  {
    unit: 4, topicId: '4.1', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Henri Matisse painted Goldfish (1912) after his first trip to Morocco, showing bright orange fish in a cylindrical glass bowl on a tilted pink tabletop surrounded by flowering plants. What experience do scholars most often connect with his choice of subject?",
    answer: "Seeing Moroccans contemplate goldfish bowls in calm leisure",
    distractors: [
      "Studying fish anatomy in a Paris laboratory for a scientific textbook",
      "Designing a menu for a seafood restaurant opening in Marseille",
      "Copying a Dutch still life in the Louvre that showed fish at market",
    ],
    rationale: "Matisse associated the goldfish bowl with the unhurried, meditative attitude he admired in Tangier, and its flattened space and saturated color express the calm, decorative harmony he sought in painting.",
    wrongReasons: [
      "Goldfish is an expressive decorative painting, not a scientific anatomical illustration.",
      "nothing suggests a commercial restaurant commission; the bowl relates to contemplation and leisure.",
      "Dutch market still lifes show dead fish for sale, unlike Matisse's living fish in a decorative interior.",
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Gustav Klimt's The Kiss (1907-1908) wraps an embracing couple in robes of shimmering gold leaf patterned with rectangles and circles, set against a flat golden background. Which earlier artistic tradition most directly influenced this golden surface?",
    answer: "Byzantine mosaics he studied in the churches of Ravenna",
    distractors: [
      "Chinese ink landscapes he copied from Song-dynasty scrolls",
      "Aztec featherwork he saw in Mexico City during the 1890s",
      "Roman Republican portrait busts carved in plain marble",
    ],
    rationale: "Klimt visited Ravenna in 1903 and admired its glittering mosaics, such as the San Vitale imperial panels, and his golden phase adapts their flat, jewel-like surfaces to a modern Viennese image of love.",
    wrongReasons: [
      "Song ink landscapes are monochrome and atmospheric, unlike Klimt's flat, gold-leaf ornament.",
      "Klimt did not travel to Mexico, and his gold patterns derive from Byzantine mosaic rather than featherwork.",
      "unadorned Republican marble busts emphasize gritty realism, the opposite of Klimt's glittering ornament.",
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'APAHS4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "Miguel Cabrera's portrait of Sor Juana Ines de la Cruz (c. 1750) shows the Mexican poet-nun seated before shelves of books, a large escudo de monja on her chest, her hand resting on an open volume. How does the painting relate to earlier European traditions?",
    answer: "It adapts European scholar portraits to honor a Creole intellectual",
    distractors: [
      "It copies a Flemish peasant genre scene in order to mock convent education",
      "It follows strict Byzantine icon rules that forbid any background objects",
      "It imitates Japanese woodblock prints that Cabrera saw arriving from Manila",
    ],
    rationale: "Cabrera borrowed the European formula of the learned sitter surrounded by books, like portraits of Church fathers and scholars, to present Sor Juana as a celebrated Creole intellectual of New Spain.",
    wrongReasons: [
      "the portrait is dignified and reverent, presenting her learning with admiration rather than mockery.",
      "the detailed library and objects contradict any rule against background elements, and the style is European.",
      "the painting's oil technique and composition follow European portraiture, not Japanese woodblock prints.",
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'APAHS6', difficulty: 'moderate', cognitiveProcess: 'attribute',
    prompt: "An unattributed 1924 house in Utrecht is built of flat, overlapping wall planes, projecting balconies, and lines painted in red, yellow, blue, black, white, and gray, with sliding interior partitions that open the upper floor. Which movement does it best represent?",
    answer: "De Stijl, translating abstract painting into architecture",
    distractors: [
      "Art Nouveau, using curving vegetal ironwork drawn from natural forms",
      "Gothic Revival, using pointed arches to evoke medieval national history",
      "Baroque, using undulating facades and theatrical illusionistic ceilings",
    ],
    rationale: "The description matches Gerrit Rietveld's Schroder House, a De Stijl building that turns Mondrian-like primary colors, right angles, and intersecting planes into a flexible, open-plan dwelling.",
    wrongReasons: [
      "Art Nouveau favors sinuous organic curves, unlike the strict rectilinear planes described here.",
      "the house has no pointed arches or medieval references; its forms are abstract and geometric.",
      "Baroque architecture uses curved, dramatic facades, not flat primary-colored planes with right angles.",
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "In Joseph Wright of Derby's A Philosopher Lecturing on the Orrery (c. 1763-1765), a hidden lamp standing in for the sun lights the rapt faces of children and adults gathered around a mechanical model of the solar system. What attitude toward science does the painting convey to its audience?",
    answer: "Science deserves the awe once reserved for sacred religious scenes",
    distractors: [
      "Science is a dangerous form of magic that threatens public morals",
      "Science matters only to aristocrats who inherit vast country estates",
      "Science is a childish game that serious adults should simply ignore",
    ],
    rationale: "Wright borrowed the dramatic candlelit lighting of religious paintings to present an Enlightenment demonstration as a quasi-sacred revelation, appealing to Britain's new industrial and professional middle-class audience.",
    wrongReasons: [
      "the viewers respond with wonder and attention, presenting science as enlightening rather than dangerous magic.",
      "the group includes children and middle-class onlookers, emphasizing broad access to knowledge.",
      "adults study the orrery with absorbed seriousness, treating the demonstration as profound rather than childish.",
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "William Hogarth painted the Marriage A-la-Mode series, including The Tete a Tete (1743), satirizing an arranged marriage between an impoverished earl's son and a wealthy merchant's daughter. How did Hogarth reach his intended audience?",
    answer: "He sold engraved print versions to a broad middle-class public",
    distractors: [
      "He displayed the paintings only inside the royal chapel at Windsor",
      "He mailed the canvases to bishops for use in Sunday sermons",
      "He hid the series in his studio and never allowed anyone to see it",
    ],
    rationale: "Hogarth marketed engravings of his moralizing series by subscription, allowing middle-class buyers to enjoy satire of aristocratic vanity and mercenary marriage, and he lobbied for copyright protection for engravers.",
    wrongReasons: [
      "the series was made for public sale and satire, not restricted viewing in a royal chapel.",
      "Hogarth's market was commercial print buyers, not bishops preaching sermons.",
      "Hogarth actively publicized and sold the engravings, so the series was widely seen.",
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "In Jacques-Louis David's Death of Marat (1793), the murdered journalist slumps in his bath with one arm hanging limply to the floor, quill still in hand, against a dark empty background. Why does David borrow this limp-arm pose from earlier Christian art?",
    answer: "To present Marat as a secular martyr like the dead Christ",
    distractors: [
      "To show that Marat had become a monk shortly before his death",
      "To criticize the Jacobins by mocking their leader as a coward",
      "To record medical details for a coroner's report to the courts",
    ],
    rationale: "The dangling arm recalls depositions and entombments of Christ, so David turned his friend Marat into a martyr for the Revolution, a propaganda image presented to the National Convention.",
    wrongReasons: [
      "Marat was a radical journalist, not a monk, and the pose is borrowed to sanctify his political cause.",
      "David was a committed Jacobin, and the painting glorifies rather than ridicules Marat.",
      "the idealized body and somber composition serve commemoration rather than forensic documentation.",
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'APAHS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: "After fire destroyed most of the old Palace of Westminster in 1834, Charles Barry and A.W.N. Pugin rebuilt the Houses of Parliament in an intricate Gothic style rather than the Neoclassical style used for the United States Capitol. What does this comparison suggest about their choice?",
    answer: "Gothic evoked English heritage; Neoclassicism evoked republics",
    distractors: [
      "Gothic forms cost less to build than any other style in Victorian Britain",
      "Neoclassicism had been outlawed in Britain after the Napoleonic Wars",
      "Gothic forms were required because the site had no stone quarries nearby",
    ],
    rationale: "The competition specified Gothic or Elizabethan designs because Gothic was associated with England's medieval past and Christian tradition, whereas Neoclassicism had become linked with republican France and America.",
    wrongReasons: [
      "the elaborate Gothic detailing was expensive, and cost was not the reason for choosing the style.",
      "no law banned Neoclassicism; British architects continued to use it for other buildings.",
      "material supply did not dictate the style, which was chosen for its national and historical associations.",
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: "In The Horse in Motion (1878), Eadweard Muybridge produced a sequence of photographs showing a galloping horse with all four hooves momentarily off the ground. How did he capture these split-second phases?",
    answer: "A row of cameras fired in turn as the horse tripped wires",
    distractors: [
      "A single painter sketched each phase rapidly from memory after the race",
      "A movie camera filmed the horse and the frames were later traced by hand",
      "A sculptor cast plaster models of the horse at several different speeds",
    ],
    rationale: "Muybridge lined up multiple cameras with fast shutters triggered by threads or wires, freezing motion beyond human perception and settling, for patron Leland Stanford, whether a running horse ever lifts all hooves at once.",
    wrongReasons: [
      "the images are photographs, not drawings, and human memory could not capture such brief phases.",
      "motion picture cameras did not yet exist; Muybridge's work helped pave the way for cinema.",
      "the sequence is photographic, not a set of sculpted plaster studies.",
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Frank Lloyd Wright's Fallingwater (1936-1939) in rural Pennsylvania extends broad horizontal terraces directly over a waterfall on Bear Run, anchored to a vertical core of local sandstone. Which material and structural system make these projecting terraces possible?",
    answer: "Reinforced concrete cantilevers anchored to a stone core above the falls",
    distractors: [
      "Cut marble beams resting on rows of Doric columns standing in the stream",
      "Timber trusses suspended by cables from towers on the opposite bank",
      "Mudbrick vaults rising from foundations dug beneath the stream bed",
    ],
    rationale: "Wright used steel-reinforced concrete cantilevers that extend from the masonry core without supports below, letting the terraces seem to float over the water and embodying his ideal of organic architecture.",
    wrongReasons: [
      "no column rows stand in the stream; the terraces extend outward without supports below.",
      "the house is not a suspension structure, and no cable towers rise on the opposite bank.",
      "mudbrick vaults cannot span such distances, and the terraces project from a concrete and stone core.",
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'APAHS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: "An unattributed early twentieth-century oil landscape depicts a distant mountain and plain built entirely from small, slanting patches of green, ochre, and violet, with the edges of houses and trees dissolving into adjacent color planes. Based on visual evidence, how does the artist construct space?",
    answer: "Modulated patches of color build volume as interlocking planes",
    distractors: [
      "Precise vanishing-point lines recede to a single horizon point",
      "Smooth glazes blend forms seamlessly with no visible brushwork",
      "Thick black outlines separate each object from its surroundings",
    ],
    rationale: "The description matches Paul Cezanne's late Mont Sainte-Victoire views, where constructive brushstrokes of shifting color both model depth and flatten forms into planes, a method that informed Cubism.",
    wrongReasons: [
      "the dissolving edges and patch-like strokes reject strict linear perspective with a single vanishing point.",
      "the slanting patches are visibly distinct, unlike the invisible blended glazes of academic painting.",
      "the forms merge into neighboring planes rather than being separated by heavy black contours.",
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'APAHS4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: "Alfred Stieglitz's photograph The Steerage (1907) frames passengers on two ship decks divided by a white gangway, a slanting funnel, and a diagonal ladder, printed as a sharp photogravure without retouched painterly effects. How does it relate to photographic traditions of its time?",
    answer: "It favors straight photography over soft pictorialist prints",
    distractors: [
      "It revives the daguerreotype by printing on polished silver plates",
      "It imitates academic history painting by staging actors in costume",
      "It rejects geometry to record scenes purely as scientific data",
    ],
    rationale: "Stieglitz, once a leading pictorialist, embraced unmanipulated straight photography here, finding modern art in the geometric arrangement of shapes caught by the lens rather than in painterly darkroom effects.",
    wrongReasons: [
      "The Steerage is a photogravure print, not a unique daguerreotype on a silvered plate.",
      "the passengers were not staged actors; Stieglitz captured a scene he encountered aboard ship.",
      "the composition deliberately emphasizes geometric shapes, which contradicts any rejection of formal design.",
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'APAHS7', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: "Rene Magritte's The Treachery (Perfidy) of Images (1929) shows a carefully rendered tobacco pipe above the painted French words meaning This is not a pipe. Which idea about representation does the painting most directly propose?",
    answer: "A painted image is a representation and never the actual object itself",
    distractors: [
      "Paintings must always include written labels so viewers can follow them",
      "Realistic painting is obsolete because photography captures objects better",
      "Smoking is dangerous, so artists should refuse to depict tobacco products",
    ],
    rationale: "Magritte's Surrealist paradox reminds viewers that a picture of a pipe cannot be filled or smoked, exposing the gap between images, words, and things that later philosophers such as Michel Foucault analyzed.",
    wrongReasons: [
      "Magritte questions how words and images relate, not whether all paintings require labels.",
      "the pipe is rendered with deliberate realism, so the work does not argue that realism is obsolete.",
      "the painting concerns representation rather than public-health warnings about tobacco.",
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: "Dorothea Lange's Migrant Mother (1936), made for the Farm Security Administration, became an anonymous symbol of Depression-era poverty. Decades later the woman was identified as Florence Owens Thompson, who said she never profited from the image. How has this information changed interpretations of the photograph?",
    answer: "It restores the subject's voice to an anonymous emblem",
    distractors: [
      "It proves that Lange staged the scene with hired professional actors",
      "It shows the photograph was taken in Europe rather than California",
      "It reveals that the image was painted rather than photographed",
    ],
    rationale: "Knowing Thompson's name, Cherokee heritage, and objections to her lack of control or compensation shifts discussion toward documentary ethics and the gap between a government emblem and an individual life.",
    wrongReasons: [
      "Thompson was a real migrant worker, not an actor, which is precisely why the ethical debate arose.",
      "the photograph was taken at a pea pickers' camp in Nipomo, California, not in Europe.",
      "Migrant Mother is a gelatin silver photograph, though one negative was retouched to remove a thumb.",
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: "Jean-Auguste-Dominique Ingres's Grande Odalisque (1814) depicts a nude harem woman with an impossibly elongated back, surrounded by peacock feathers, silks, and a hookah. How have scholars since the late 1970s reinterpreted paintings of this kind?",
    answer: "As Orientalist fantasies projecting Western desires onto an imagined East",
    distractors: [
      "As accurate ethnographic records based on Ingres's years living in Turkey",
      "As Byzantine religious icons designed for veneration in Orthodox churches",
      "As Impressionist studies of outdoor light painted quickly on location",
    ],
    rationale: "Following Edward Said's Orientalism (1978), scholars read the Grande Odalisque as a European fantasy of an exotic, sensual East, invented by an artist who never traveled there, rather than a document of real life.",
    wrongReasons: [
      "Ingres never visited the Ottoman Empire, so the painting cannot be an ethnographic record from life.",
      "the secular sensual nude is unrelated to sacred Orthodox icons made for veneration.",
      "the smooth academic finish and studio composition differ completely from quick Impressionist plein-air sketches.",
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: "At the 1966 Venice Biennale, Yayoi Kusama installed Narcissus Garden, about 1,500 mirrored plastic spheres spread across a lawn, and offered them to passersby for two dollars each beside a sign reading Your Narcissism for Sale until officials stopped her. How do scholars typically interpret this action?",
    answer: "As a critique of art-market vanity and commodified celebrity",
    distractors: [
      "As a fundraising drive to repair damaged canals across the city",
      "As a scientific experiment measuring how sunlight reflects off plastic",
      "As a traditional Japanese garden built for silent religious meditation",
    ],
    rationale: "By selling mirrored spheres that reflected viewers back at themselves, Kusama exposed how the art market trades in vanity and celebrity, turning her own self-promotion into a pointed performance.",
    wrongReasons: [
      "the sales were a provocative performance, not a civic fundraiser for canal repairs.",
      "the spheres functioned as social commentary rather than a controlled scientific study of light.",
      "the installation used industrial mirrored balls and a sales sign, not the forms of a meditative Zen garden.",
    ],
  },
];

module.exports = { APAH_ITEMS_DEEPENING_U1_U4 };
