#!/usr/bin/env node
'use strict';

// AP Art History Original Item Bank: Units 7-10 (84 items total)
// Unit 7: West and Central Asia (18 items, topics 7.1-7.3)
// Unit 8: South, East, and Southeast Asia (24 items, topics 8.1-8.4)
// Unit 9: The Pacific (18 items, topics 9.1-9.4)
// Unit 10: Global Contemporary (24 items, topics 10.1-10.4)

const APAH_ITEMS_U7_U10 = [
  // ===================== UNIT 7: WEST & CENTRAL ASIA (18 ITEMS) =====================
  {
    unit: 7, topicId: '7.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Carved directly into rose-red sandstone cliffs in southern Jordan, Al-Khazneh (The Treasury) at Petra rises over 120 feet with Corinthian columns, a broken pediment, and a central tholos. What construction technique produced this facade?',
    answer: 'Subtractive rock-cut carving sculpted top-down straight from living cliff faces',
    distractors: [
      'Stacking quarried white Greek marble drums shipped overland from Athens',
      'Pouring Roman volcanic concrete arches over removable wooden scaffolding',
      'Assembling hollow glazed terracotta bricks baked in Persian brick kilns',
    ],
    rationale: 'Nabataean masons hollowed Petra\'s tombs and facades subtractively from the top down out of solid desert sandstone cliffs, grafting Hellenistic architectural motifs onto indigenous rock-cut traditions.',
    wrongReasons: [
      'the Nabataeans carved directly into native rose-colored Jordanian cliff rock rather than shipping Greek marble blocks overland.',
      'Petra\'s monuments are sculpted bedrock reliefs rather than poured hydraulic Roman concrete vaults.',
      'glazed terracotta brick masonry characterizes Persian mosques rather than Petra\'s monolithic sandstone cliffs.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'On a ninth-century Folio from a Qur\'an written in early Kufic script on vellum, angular dark brown letters stretch across horizontal rows punctuated by red vowel dots and a golden rosette band. Why did Islamic scribes invest such geometric discipline in calligraphy?',
    answer: 'Beautiful script honored divine Arabic revelation as the highest sacred art',
    distractors: [
      'Because parchment sheets tore apart whenever curves or floral borders appeared',
      'Because medieval Arab rulers copied printed German Gutenberg metal typefaces',
      'Because Kufic scribes intended every page to include narrative oil portraits',
    ],
    rationale: 'Since sacred Islamic spaces and Qur\'ans observe aniconism, disciplined proportional calligraphy elevated the written word of God into radiant visual devotion legible across communal study.',
    wrongReasons: [
      'vellum parchment readily supported curved arabesques and gold rosettes, as shown right beside the bold angular Kufic letters.',
      'ninth-century Kufic manuscripts preceded Johannes Gutenberg\'s fifteenth-century movable-type press by six hundred years.',
      'Qur\'anic manuscripts avoided figural portraits strictly, channeling visual splendor into sacred lettering and geometric illumination.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Woven around 1539-1540 for the Safavid shrine at Ardabil, the massive Ardabil Carpet packs roughly 340 hand-tied wool knots per square inch over silk warps. Why did weavers choose wool pile on a silk foundation?',
    answer: 'Silk gave tensile strength for tiny knots while wool absorbed rich glowing dyes',
    distractors: [
      'Wool was cheaper to ship from Europe while silk came exclusively from Peru',
      'Persian looms could not weave wool unless stiff iron wires lined each row',
      'Silk faded intentionally to dull grey within days to express humility',
    ],
    rationale: 'Combining slender, ultra-strong silk warp-and-weft threads with vibrant wool pile let Safavid master weavers achieve astonishing pattern crispness—rendering sixteen-point starburst medallions and hanging mosque lamps seamlessly.',
    wrongReasons: [
      'Iran sat squarely along Asian silk networks with abundant local wool rather than importing silk from Andean Peru.',
      'hand-knotted Safavid carpets relied purely on organic textile fibers without stiff internal iron wires.',
      'natural dyes in wool pile were prized specifically for lasting jewel-like indigo, crimson, and saffron luminosity.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'At the Great Mosque of Isfahan in Iran, monumental vaulted entrance halls (iwans) open onto a central courtyard glittering with mosaic cobalt, turquoise, and ochre ceramic tiles. How do glazed tile mosaics and muqarnas enhance the architecture?',
    answer: 'Geometric tiles dematerialize heavy brick walls into radiant luminous patterns',
    distractors: [
      'Thick tile coats conceal load-bearing cast-iron beams imported from England',
      'Flat ceramic scenes illustrate narrative stories of ancient Greek mythology',
      'Glazed bricks serve solely as temporary wooden paint washed off annually',
    ],
    rationale: 'Cut-tile mosaics (moarraq) and honeycomb muqarnas niches wrap baked-brick Persian vaults in dazzling Qur\'anic inscriptions and floral geometry that shift continually as desert sunlight crosses the courtyard.',
    wrongReasons: [
      'the Great Mosque of Isfahan evolved from the eighth through seventeenth centuries using brick masonry without industrial English iron beams.',
      'Islamic mosque decoration strictly avoids pagan Greek mythological narratives in favor of calligraphy, geometry, and arabesques.',
      'kiln-fired glazed ceramic tiles provided permanent brilliant color across centuries rather than impermanent seasonal paint.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the Mamluk brass vessel known as the Baptistere de Saint Louis (c. 1320-1340), crisp hunting riders, court attendants, and swimming fish gleam in silvery and golden contrasts against dark metal. Which metalworking technique achieved this precision?',
    answer: 'Hammered brass incised and inlaid with sheets of silver, gold, and black niello',
    distractors: [
      'High-fired kaolin porcelain brushed with cobalt underglaze inside kilns',
      'Soft unfired desert clay stamped with wooden palm combs before drying',
      'Stretched canvas coated in slow-drying oil glazes over gessoed wood',
    ],
    rationale: 'Master metalworker Muhammad ibn al-Zain hammered a heavy brass basin, undercut crisp grooves, and inlaid gleaming silver, gold, and dark sulfide niello—demonstrating peak Mamluk Syrian-Egyptian metalwork.',
    wrongReasons: [
      'cobalt-painted kaolin porcelain belongs to Chinese ceramic kilns like Jingdezhen rather than Mamluk inlaid brass.',
      'the Baptistere is an indestructible hammered metal luxury vessel rather than unfired comb-stamped earthenware.',
      'oil glazes on wood panel belong to European painting rather than Islamic courtly inlaid metalwork.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'APAHS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An unattributed sixteenth-century Safavid manuscript page shows an enthroned legendary ruler surrounded by leopard-skin-clad courtiers perched on pastel rocky crags beneath swirling golden clouds that burst out of the rectangular text border. What visual strategy energizes this book painting?',
    answer: 'Stacked aerial perspective and border-breaking forms heighten courtly wonder',
    distractors: [
      'Strict one-point architectural vanishing lines lock every figure into a dark box',
      'Minimalist monochrome white emptiness eliminates all court figures and rocks',
      'Thick slashed impasto brushwork destroys fine miniature contour precision',
    ],
    rationale: 'Directly paralleling Sultan Muhammad\'s Court of Gayumars from Shah Tahmasp\'s Shahnameh, Safavid miniature painters used elevated bird\'s-eye planes, jewel-bright opaque watercolor, and frame-escaping crags to create luminous enchantment.',
    wrongReasons: [
      'Persian miniature painting embraced stacked decorative planes and vibrant flat light rather than dark Renaissance vanishing boxes.',
      'royal Shahnameh folios overflowed with lush figures, animals, gilded skies, and poetic script rather than monochrome emptiness.',
      'fine single-hair brush outlines in opaque gouache and gold leaf oppose aggressive heavy oil impasto.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'At the heart of the Masjid al-Haram in Mecca stands the cube-shaped Kaaba draped in black silk embroidered with golden Qur\'anic verses (kiswa). What central devotional function does the Kaaba fulfill for Muslims worldwide?',
    answer: 'It anchors the universal qibla prayer direction and Hajj circumambulation',
    distractors: [
      'It serves as a private royal palace residence for Ottoman court sultans',
      'It displays narrative frescoes portraying early caliphs winning naval battles',
      'It houses carved marble statues revered during classical Greek festivals',
    ],
    rationale: 'Revered as the sacred House of God rebuilt by Abraham and Ishmael, the Kaaba unifies global Islamic worship as the directional focal point of daily prayer and sevenfold tawaf circumambulation during the Hajj.',
    wrongReasons: [
      'the Kaaba is Islam\'s holiest sanctuary open symbolically to the entire ummah rather than a residential palace for sultans.',
      'as an iconic aniconic sacred shrine, the Kaaba contains no narrative military frescoes or caliph portraits.',
      'pre-Islamic idols were removed permanently in 630 CE, establishing strictly monotheistic aniconic worship.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Completed in Jerusalem in 691-692 CE by Umayyad Caliph Abd al-Malik, the Dome of the Rock rises in an octagonal gold-domed ambulatory enclosing a sacred bedrock outcrop. What religious and political purpose did this monument serve?',
    answer: 'Marking Jerusalem\'s sacred Abrahamic rock and proclaiming Islam\'s enduring presence',
    distractors: [
      'Serving as a weekly congregational mosque oriented without any central rock',
      'Replacing the Kaaba permanently so pilgrims would stop visiting Mecca',
      'Functioning as a secular Roman amphitheater hosting chariot races outdoors',
    ],
    rationale: 'Built on the Haram al-Sharif honoring Abraham\'s sacrifice and Muhammad\'s Night Journey, the Dome of the Rock used radiant Byzantine-trained mosaic craft and monumental Arabic inscriptions to announce the new Islamic polity beside Jewish and Christian landmarks.',
    wrongReasons: [
      'the Dome of the Rock is a commemorative octagonal shrine built around the central rock rather than a hypostyle Friday prayer mosque.',
      'Mecca\'s Kaaba remained Islam\'s supreme qibla and Hajj center; Jerusalem stood as a revered complementary sanctuary.',
      'its enclosed gilded dome and Qur\'anic interior served sacred pilgrimage rather than secular Roman sporting spectacles.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Inside Jokhang Temple in Lhasa, Tibet, the gilt-metal Jowo Rinpoche statue of the young Shakyamuni Buddha is continually repainted with gold paste, draped in brocade robes, and crowned with jewels by devotees. What does this ongoing ritual care signify?',
    answer: 'Worshippers treat the image as a living spiritual presence rather than static metal',
    distractors: [
      'Tibetan monks hide structural rust defects from foreign museum inspectors',
      'Strict monastic rules forbid devotees from offering gifts near sacred images',
      'The statue was built solely as an educational anatomy model for sculptors',
    ],
    rationale: 'Revered as Tibet\'s most sacred Buddhist image brought by Princess Wencheng, the Jowo Rinpoche receives ceaseless gilding, crowns, and silk scarves as acts of merit and intimate devotion.',
    wrongReasons: [
      'regilding and robing constitute active spiritual veneration generating religious merit rather than cosmetic rust concealment.',
      'Buddhist pilgrimage practice warmly encourages butter lamps, flowers, robes, and gold-leaf offerings before the image.',
      'the Jowo Rinpoche functions as an active devotional focus inside Lhasa\'s holiest temple rather than a secular classroom anatomy dummy.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Sultan Muhammad\'s illuminated miniature The Court of Gayumars from Shah Tahmasp\'s royal Shahnameh (Book of Kings), the mythical first Persian ruler presides harmoniously over beasts and courtly nobles. What political audience message did this luxury manuscript deliver?',
    answer: 'Legitimizing Safavid royal sovereignty through legendary Persian kingship and splendor',
    distractors: [
      'Urging Iranian peasants to abolish monarchy and establish merchant republics',
      'Distributing cheap mass-printed woodcuts to illiterate rural shepherds',
      'Demonstrating strict aniconic restraint by omitting all rulers and animals',
    ],
    rationale: 'Commissioned for the Safavid imperial court and later presented as an opulent diplomatic gift to the Ottoman Sultan, Shah Tahmasp\'s jewel-like Shahnameh proclaimed refined Safavid cultural and dynastic supremacy.',
    wrongReasons: [
      'the royal epic glorified divinely ordered Persian kingship rather than advocating anti-monarchical republicanism.',
      'the 258-painting gilded manuscript was an ultra-rare imperial treasure viewed privately by kings and diplomats rather than cheap rural prints.',
      'secular court books like the Shahnameh reveled in vibrant portraits of kings, courtiers, leopards, and rocky landscapes.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On the Ardabil Carpet, weaver Maqsud of Kashan wove a signed poetic cartouche alongside two hanging mosque lamps of noticeably different sizes at opposite ends of the central medallion. Why did weavers scale one lamp larger than the other?',
    answer: 'Likely to create optical symmetry for viewers standing at one end of the shrine',
    distractors: [
      'Because apprentice weavers accidentally miscounted millions of silk warp threads',
      'Because Ottoman censors forced Safavid shrines to hide mismatched lamps',
      'Because Persian weavers had never seen real glass mosque lamps in Iran',
    ],
    rationale: 'Art historians observe that viewing the 34-foot carpet from the smaller-lamp end makes the larger distant lamp visually equalize through perspective, while other readings note intentional humility before divine perfection.',
    wrongReasons: [
      'the staggering mathematical symmetry of 25 million knots rules out clumsy counting mistakes by an elite royal Safavid workshop.',
      'the carpet was woven in Safavid Iran for the Safavid dynastic shrine at Ardabil free from Ottoman censor decrees.',
      'hanging enameled glass mosque lamps were familiar fixtures across Iranian and Islamic sanctuaries.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'APAHS6', difficulty: 'challenging', cognitiveProcess: 'attribute',
    prompt: 'An unattributed eighth-century architectural complex in Iran centers on an open rectangular courtyard framed by four monumental pointed-arch vaulted halls (iwans), with the largest southern iwan marking the qibla axis toward Mecca and covered in cobalt mosaic tilework. Which mosque plan does this represent?',
    answer: 'Persian four-iwan congregational mosque exemplified by Great Mosque of Isfahan',
    distractors: [
      'Early Christian longitudinal timber-roofed basilica such as Santa Sabina',
      'Mesoamerican twin-staircase temple pyramid such as Templo Mayor',
      'Central-plan octagonal Roman bathhouse lacking directional prayer niches',
    ],
    rationale: 'Adapted from earlier Sasanian Persian palaces and perfected under Seljuk and Safavid patrons at Isfahan, the four-iwan courtyard plan became Iran\'s signature congregational mosque blueprint.',
    wrongReasons: [
      'Early Christian basilicas feature flat timber nave ceilings and western entrances rather than four pointed courtyard iwans.',
      'Mesoamerican pyramids rise as solid stepped platforms supporting twin summit shrines rather than open tile-lined prayer courtyards.',
      'the defining presence of a qibla-oriented monumental iwan and mihrab identifies an Islamic mosque rather than a Roman bath.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the monumental Bamiyan Buddhas carved into Afghan cliffs along the Silk Road illustrate intensive cross-cultural interaction between South Asia and the Mediterranean world?',
    answer: 'They paired Buddhist iconography like mudras with Greco-Roman wet drapery folds',
    distractors: [
      'They combined Egyptian mummification masks with French Gothic flying buttresses',
      'They fused Mayan hieroglyphic lintels with Polynesian beaten tapa cloth',
      'They copied nineteenth-century British cast-iron bridges across desert valleys',
    ],
    rationale: 'Following Alexander the Great\'s conquests and Kushan Silk Road patronage, Gandharan and Central Asian sculptors united Indian Buddhist symbolic posture and cranial ushnisha with classical Greco-Roman pleated drapery.',
    wrongReasons: [
      'neither pharaonic mummies nor twelfth-century French Gothic flying buttresses shaped fifth-century Afghan cliff Buddhas.',
      'Mesoamerican and Pacific art traditions had no geographic link to Central Asian Silk Road monasteries.',
      'the Bamiyan Buddhas were carved in 400-800 CE, over a millennium before industrial British iron bridges.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does Jerusalem\'s Dome of the Rock display gleaming emerald, blue, and gold glass mosaics of crowns, scrolling vines, and vases alongside Arabic Qur\'anic calligraphy?',
    answer: 'Umayyad patrons recruited Byzantine-trained mosaicists while adapting forms to Islamic aniconism',
    distractors: [
      'Crusader knights imported the gold mosaics from Gothic Paris in 1150 CE',
      'Umayyad rulers rejected every local Mediterranean artisan and technique entirely',
      'Byzantine emperors built the shrine secretly to convert Mecca to Greek Orthodoxy',
    ],
    rationale: 'Drawing on skilled regional Byzantine workshops, Abd al-Malik preserved luminous glass-and-gold mosaic craft and imperial victory motifs (crowns, jewels) while strictly eliminating human figures to proclaim Islamic triumph.',
    wrongReasons: [
      'the Dome of the Rock and its foundational mosaics date to 691-692 CE, four centuries before the First Crusade.',
      'rather than rejecting regional skills, early Islamic patrons adapted Byzantine octagonal plans and mosaic techniques creatively.',
      'Umayyad Caliph Abd al-Malik commissioned the monument firmly as an Islamic sanctuary inscribing Qur\'anic verses.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'APAHS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare the Bahram Gur Fights the Karg folio from the Great Ilkhanid Shahnameh with earlier medieval European manuscripts. What East Asian visual influence stands out clearly in the Ilkhanid Persian painting?',
    answer: 'Swirling Chinese-style rocks, mythic energy, and flowing calligraphic brushwork',
    distractors: [
      'Rigid Roman Republican veristic wrinkles carved onto stone sarcophagi',
      'Stained-glass Gothic lancet tracery replacing opaque manuscript colors',
      'Industrial halftone newspaper dots printed by Victorian steam presses',
    ],
    rationale: 'Under Mongol Ilkhanid rule connecting Iran directly with Yuan China along the Pax Mongolica, Persian painters absorbed Chinese cloud bands, rocky landscape conventions, and flowing silk robes alongside European drapery hints.',
    wrongReasons: [
      'Roman Republican verism belongs to ancient Italian marble busts rather than fourteenth-century Mongol-era Persian manuscript painting.',
      'the folio uses ink, watercolor, and gold on paper rather than architectural leaded stained glass.',
      'hand-painted fourteenth-century court manuscripts predate nineteenth-century steam halftone printing by five centuries.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does Petra\'s Treasury facade combine traditional Nabataean geometric rock-cut burial chambers inside with an opulent Hellenistic Greek pediment, Corinthian capitals, and relief deities outside?',
    answer: 'Caravan wealth from frankincense routes connected Nabataeans to Alexandria and Rome',
    distractors: [
      'Athenian fleets sailed directly into Jordan\'s desert canyons to build temples',
      'Nabataean nomads lacked any local stone-carving skills of their own',
      'Hellenistic kings banned Nabataeans from trading spices across Arabia',
    ],
    rationale: 'Controlling lucrative incense and spice corridors linking Arabia to the Mediterranean, cosmopolitan Nabataean elites adopted prestigious Alexandrian Hellenistic facades to display global sophistication.',
    wrongReasons: [
      'Petra lies deep inside arid southern Jordanian canyons far inland from Mediterranean naval fleets.',
      'Nabataeans engineered ingenious rock-cut hydraulic cisterns and soaring sandstone facades showcasing extraordinary local mastery.',
      'flourishing spice commerce—not trade bans—generated the immense wealth financing Petra\'s grand Hellenistic-style facades.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'APAHS7', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Following the 2001 ideological demolition of the colossal Bamiyan Buddhas in Afghanistan, how have UNESCO archaeologists and art historians approached the empty cliff niches?',
    answer: 'Documenting surviving murals and fragments while debating reconstruction versus memorial void',
    distractors: [
      'Abandoning the site completely because zero photographs or cave fragments survive',
      'Carving modern secular portraits of European diplomats into the empty niches',
      'Proving the statues never existed and were nineteenth-century travel myths',
    ],
    rationale: 'International conservationists stabilized fractured cliffs, cataloged thousands of sandstone fragments and newly uncovered oil-painted cave murals, and weigh authentic preservation of historic trauma against partial reconstruction.',
    wrongReasons: [
      'extensive archival photogrammetry, surviving cave paintings, and stone fragments remain actively studied and conserved.',
      'UNESCO heritage ethics strictly prohibit fabricating unrelated modern diplomatic portraits inside an ancient Buddhist sanctuary.',
      'centuries of Silk Road pilgrim accounts, photography, and excavated stone fragments thoroughly document the vanished Buddhas.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which object from West and Central Asia best supports the thesis that luxury portable Islamic artworks actively crossed religious and political boundaries while gaining new meanings?',
    answer: 'The Mamluk Baptistere de Saint Louis reused as a French royal christening basin',
    distractors: [
      'The Kaaba in Mecca carried overland into medieval Gothic cathedral naves',
      'Petra\'s monolithic sandstone cliffs shipped intact to fifteenth-century Venice',
      'The Great Mosque of Isfahan rebuilt out of wooden Japanese temple brackets',
    ],
    rationale: 'Crafted for a Mamluk patron in Egypt or Syria and later prized at the French royal court to baptize Bourbon princes, the inlaid brass basin embodies how portable Islamic masterpieces acquired layered cross-cultural biographies.',
    wrongReasons: [
      'the Kaaba is a permanent immovable sanctuary anchored in Mecca rather than a portable vessel moved to Europe.',
      'Petra\'s monumental cliff facades remain permanently carved into Jordanian bedrock.',
      'the Great Mosque of Isfahan is an immobile brick-and-tile Iranian sanctuary unrelated to Japanese timber bracket architecture.',
    ],
  },

  // ===================== UNIT 8: SOUTH, EAST, & SOUTHEAST ASIA (24 ITEMS) =====================
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Carved directly into limestone cliffs outside Luoyang during China\'s Tang Dynasty, the colossal Vairocana Buddha at Longmen Caves radiates calm symmetry flanked by bodhisattvas and fierce guardians. What sculptural technique created this sanctuary?',
    answer: 'Monumental subtractive high-relief carving cut straight into natural cliff rock',
    distractors: [
      'Hollow lost-wax bronze segments bolted together inside a timber hall',
      'Kiln-fired cobalt porcelain tiles glued over a brick monastery wall',
      'Beaten mulberry barkcloth stretched tightly across bamboo frames',
    ],
    rationale: 'Inspired by Indian rock-cut Buddhist sanctuaries along Silk Road corridors, Tang sculptors excavated deep cliff alcoves directly out of living limestone bedrock to create enduring colossal devotional icons.',
    wrongReasons: [
      'monumental cast bronze inside a giant timber hall describes Japan\'s Great Buddha at Todai-ji rather than China\'s rock-cut Longmen Caves.',
      'glazed porcelain tile belonged to much later ceramics rather than seventh-century Tang carved limestone grottoes.',
      'beaten mulberry barkcloth defines Pacific Island tapa rather than monumental Chinese Buddhist stone carving.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Cast in eleventh-century South India during the Chola Dynasty, Shiva as Lord of Dance (Nataraja) balances gracefully on one foot inside a flaming bronze ring with loops welded at the base. What process and practical feature define this sculpture?',
    answer: 'Solid lost-wax bronze casting equipped with base rings for festival processions',
    distractors: [
      'Subtracted marble carving bolted permanently into dark cave walls',
      'Glazed stoneware pottery thrown rapidly on an imperial Chinese wheel',
      'Woodblock ink relief printed in thousands of affordable Edo broadsheets',
    ],
    rationale: 'Chola master metalworkers perfected solid lost-wax bronze casting so sacred images could be garlanded, dressed in silk, strapped via base lugs onto wooden poles, and paraded among temple devotees.',
    wrongReasons: [
      'Chola bronzes were portable cast metal icons designed specifically to leave the dark inner sanctum for outdoor festivals.',
      'the Nataraja is solid cast copper-alloy bronze rather than wheel-thrown ceramic stoneware.',
      'woodblock printing on paper characterizes Edo Japanese ukiyo-e rather than South Indian bronze temple sculpture.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Fan Kuan\'s monumental Northern Song hanging scroll Travelers among Mountains and Streams (c. 1000 CE), textured "raindrop" ink strokes build colossal towering peaks separated by misty voids from tiny travelers below. What medium and visual philosophy unite here?',
    answer: 'Ink and slight color on silk expressing Daoist harmony with immense nature',
    distractors: [
      'Thick opaque oil impasto celebrating heroic European industrial progress',
      'Bright enamel stained glass depicting royal French battle conquests',
      'Carved alabaster relief illustrating strict single-point Roman perspective',
    ],
    rationale: 'Using graded black ink washes and disciplined calligraphic brush textures on woven silk, Fan Kuan employed shifting vantage points (high, deep, and level distance) to convey Neo-Confucian and Daoist cosmic order.',
    wrongReasons: [
      'East Asian landscape scrolls used fluid water-based ink on silk or paper rather than heavy European oil impasto.',
      'the painting is a portable contemplative silk hanging scroll rather than monumental stained-glass cathedral tracery.',
      'Chinese landscape composition intentionally combined multiple shifting viewpoints rather than rigid single-point optical projection.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Dated by neck inscriptions to 1351 CE during China\'s Yuan Dynasty, the David Vases display crisp cobalt dragons and clouds shimmering beneath a clear glossy glaze. What ceramic breakthrough made Jingdezhen porcelain prized globally?',
    answer: 'High-fired translucent kaolin-petuntse clay painted with Persian cobalt underglaze',
    distractors: [
      'Low-fired porous terracotta clay smoked black inside outdoor manure pits',
      'Carved soft soapstone sealed with beeswax and vegetable leaf stains',
      'Blown Venetian glass painted cold with fugitive watercolors after cooling',
    ],
    rationale: 'Firing refined kaolin and petuntse clay above 1,300 degrees Celsius fused glass-hard resonant white porcelain, while imported Iranian cobalt oxide survived intense kiln heat to turn luminous permanent blue beneath clear glaze.',
    wrongReasons: [
      'low-fired oxygen-reduced blackware describes Pueblo San Ildefonso pottery rather than high-fired white Chinese porcelain.',
      'the David Vases are wheel-thrown kiln-fired ceramics rather than carved soapstone sealed in wax.',
      'porcelain is a vitrified ceramic clay body painted before glazing rather than blown European glass.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Japan\'s Todai-ji Great Buddha Hall (Daibutsuden) in Nara—one of the world\'s largest historic timber buildings—uses intricate interlocking cypress brackets (dougong) and massive curving tile roofs without iron nails. Why did East Asian builders favor bracketed timber joinery?',
    answer: 'Interlocking wood brackets support deep overhanging eaves and flex during earthquakes',
    distractors: [
      'Japan lacked volcanic rock or stone anywhere across the archipelago',
      'Buddhist texts outlawed stone foundations beneath any monastic courtyard',
      'Timber brackets were designed to be burned down annually like Malagan masks',
    ],
    rationale: 'Adapted from Tang Chinese monumental architecture, complex mortise-and-tenon wooden brackets distributed immense curved roof loads evenly while flexing resiliently against frequent Japanese seismic tremors.',
    wrongReasons: [
      'Japan has abundant volcanic stone used in foundations and castles; timber bracketry was chosen for engineering and aesthetic mastery.',
      'Todai-ji rests squarely on sturdy stone terrace plinths rather than banning stone foundations.',
      'monumental state temples like Todai-ji were engineered for centuries-long dynastic permanence rather than ritual annual burning.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'APAHS1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In Katsushika Hokusai\'s polychrome woodblock print Under the Wave off Kanagawa (c. 1830-1833), curling Prussian blue ocean claws frame tiny boats and a distant snow-capped Mount Fuji. How were crisp multicolored ukiyo-e impressions manufactured?',
    answer: 'Collaborative workshops carved separate registered cherrywood blocks for each ink color',
    distractors: [
      'Hokusai hand-painted every single sheet individually in slow-drying oil paint',
      'Artisans etched copper plates in nitric acid and dusted them with gold leaf',
      'Printers fed silk scrolls through electric steam-powered color photocopiers',
    ],
    rationale: 'Edo ukiyo-e publishers coordinated designer, block carver, and printer using kento corner registration notches across multiple carved cherrywood blocks to mass-produce affordable, crisp multicolored prints on mulberry paper.',
    wrongReasons: [
      'ukiyo-e prints were relief woodblock impressions printed by hand in large editions rather than unique oil paintings.',
      'nitric-acid copperplate intaglio describes European etching like Rembrandt rather than Japanese relief woodblocks.',
      'Edo prints were hand-burnished with bamboo barens around 1830, long before electric steam photocopiers.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Constructed between 221 and 209 BCE to guard the vast tomb complex of China\'s First Emperor Qin Shi Huangdi, over 8,000 life-size terracotta soldiers stand in battle formation with individualized facial details. How did workshops achieve both massive scale and personal variety?',
    answer: 'Modular factory-cast body parts assembled and hand-finished with unique faces',
    distractors: [
      'Sculptors carved every single soldier out of solid jade blocks over fifty years',
      'Real bronze Greek athletes were imported from Athens and coated in red clay',
      'One solitary master potter threw all eight thousand horses on a single wheel',
    ],
    rationale: 'Imperial workshops combined standardized modular molds for legs, torsos, and heads with hand-modeled ears, mustaches, and expressions—asserting Qin bureaucratic discipline and eternal military protection in the afterlife.',
    wrongReasons: [
      'the army is molded from fired terracotta clay rather than solid abraded nephrite jade.',
      'the sculptures were produced by Chinese imperial kiln brigades near Xi\'an without importing Athenian bronzes.',
      'stamped workshop signatures prove dozens of coordinated state labor teams worked concurrently rather than one solitary potter.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Built in central Java around 800 CE, the monumental stone Buddhist sanctuary of Borobudur rises from wide square narrative galleries to open circular upper terraces ringed by seventy-two perforated bell-shaped stupas. How does its plan guide pilgrims spiritually?',
    answer: 'Ascending clockwise moves devotees from earthly desire toward formless enlightenment',
    distractors: [
      'Descending dark subterranean stairs leads worshippers into royal burial vaults',
      'Flat auditorium rows seat thousands indoors to hear musical stage plays',
      'Random scattered paths prevent pilgrims from following any cosmological order',
    ],
    rationale: 'Engineered as a three-dimensional volcanic-stone mandala, Borobudur guides pilgrims upward through the Realm of Desire (hidden base), Realm of Form (sculpted Buddha narratives), and austere Realm of Formlessness overlooking Java\'s mountains.',
    wrongReasons: [
      'Borobudur is a stepped outdoor mountain-temple ascended upward to open sky rather than a subterranean crypt.',
      'there is no hollow interior auditorium; ritual movement occurs entirely along open-air ascending terraces.',
      'every corridor, cardinal stairway, and relief follows strict Mahayana Buddhist cosmological geometry.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In tenth-century northern India, the sandstone Lakshmana Temple at Khajuraho rises in clustered mountain-like towers (shikharas) covered with exuberant rhythmic sculptures of deities and amorous couples (mithunas). What religious meaning do these reliefs carry inside Hindu worship?',
    answer: 'Fertility, cosmic abundance, and joyous union symbolizing spiritual harmony with the divine',
    distractors: [
      'Secular royal mockery rejecting sacred Hindu temple architecture and devotion',
      'Warning labels banning ordinary pilgrims from approaching outer temple platforms',
      'Direct translations of seventeenth-century European Baroque opera librettos',
    ],
    rationale: 'In Hindu temple cosmology, auspicious sculpted figures on the exterior walls celebrate life\'s abundance, protective auspiciousness, and the soul\'s ecstatic union with the divine before entering the quiet dark garbhagriha womb-chamber.',
    wrongReasons: [
      'Chandella rulers commissioned Khajuraho\'s temples as devout sacred monuments honoring Vishnu and Shiva.',
      'exterior narrative sculptures welcomed worshippers performing auspicious clockwise pradakshina circumambulation.',
      'Lakshmana Temple was carved around 930-950 CE, seven centuries before European Baroque opera existed.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Beijing\'s Ming-and-Qing Forbidden City aligns ceremonial marble terraces, golden-tiled roofs, and vast courtyards strictly along a north-south cosmic axis. How did this spatial choreography shape audience experience?',
    answer: 'Successive gated courtyards heightened imperial awe and separated ranks approaching the throne',
    distractors: [
      'Asymmetrical winding alleys encouraged casual informal mingling with the emperor',
      'Circular wooden stadiums allowed all Beijing merchants to vote on imperial budgets',
      'Minimalist raked gravel gardens banned architectural roofs across the capital',
    ],
    rationale: 'Embodying Confucian social hierarchy and the emperor\'s Mandate of Heaven as axis mundi, crossing five marble bridges and vast echoing courtyards physically underscored absolute distance between commoner and Son of Heaven.',
    wrongReasons: [
      'the Forbidden City enforced rigid bilateral symmetry and strict tiered ceremonial gates excluding unauthorized commoners.',
      'imperial China was governed by dynastic bureaucracy under the emperor rather than merchant voting stadiums.',
      'the complex comprises nearly 980 timber-and-glazed-tile palace structures rather than roof-free Zen gravel courts.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Kyoto\'s Zen Buddhist temple of Ryoan-ji, fifteen moss-ringed rocks sit grouped inside a walled rectangle of carefully raked white gravel beside an earthen wall. Why did Zen designers arrange the stones so that no single viewpoint reveals all fifteen simultaneously?',
    answer: 'To quiet restless perception and cultivate mindful contemplation beyond partial human sight',
    distractors: [
      'Because seventeenth-century typhoons scattered the stones randomly after construction',
      'Because strict Shogun laws forbade symmetrical gardens anywhere in Kyoto',
      'Because monks used the gravel bed to park ceremonial wooden parade floats',
    ],
    rationale: 'In dry-landscape (karesansui) Zen aesthetics, asymmetrical emptiness and the impossibility of grasping all fifteen stones from one wooden veranda seat prompt meditative reflection on imperfection and enlightenment.',
    wrongReasons: [
      'the carefully balanced five clusters reflect deliberate Zen aesthetic composition rather than accidental storm damage.',
      'the incomplete-view arrangement arose from Zen contemplative philosophy rather than a Shogunal ban on symmetry.',
      'monks rake the gravel daily into pristine serene patterns strictly for quiet viewing rather than vehicle parking.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Commissioned by King Suryavarman II in twelfth-century Cambodia, Angkor Wat surrounds five lotus-bud towers inside concentric moats and walls oriented unusually to the west. How did this architecture unify politics and cosmos?',
    answer: 'It served as a sacred Mount Meru temple-mountain honoring Vishnu and royal funerary legacy',
    distractors: [
      'It functioned as a colonial French shipping warehouse built during the 1880s',
      'It rejected stone carving in favor of portable painted silk hanging scrolls',
      'It aligned strictly eastward to copy Roman Gothic pilgrimage cathedrals',
    ],
    rationale: 'Dedicated to Vishnu (associated with the west) and likely acting as Suryavarman II\'s state temple and mausoleum, Angkor Wat\'s moat-ringed towers mirrored the cosmic ocean encircling Mount Meru while galleries praised royal victories.',
    wrongReasons: [
      'Khmer artisans erected Angkor Wat in the twelfth century CE, more than seven centuries before French colonial presence.',
      'Angkor Wat boasts over a kilometer of exquisite continuous sandstone bas-relief galleries.',
      'Angkor Wat faces uniquely westward—unlike most east-facing Hindu temples—linking it directly to Vishnu and funerary commemoration.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In seventeenth-century Mughal India, Emperor Shah Jahan commissioned the Taj Mahal in white Makrana marble inlaid with precious stones at the far end of a symmetrical four-part garden (charbagh). Which two cultural traditions converge in this mausoleum?',
    answer: 'Persian Islamic arched iwans and gardens fused with Indian chhatri pavilions and stonework',
    distractors: [
      'Japanese Zen dry gravel fused with Korean celadon pottery kilns',
      'Mesoamerican stepped sun pyramids fused with Dutch canal brick townhouses',
      'Roman concrete amphitheaters fused with medieval English timber halls',
    ],
    rationale: 'Mughal court architects combined Persian double domes, pointed pishtaq portals, Qur\'anic calligraphy, and paradise gardens with indigenous Indian sandstone framing, domed chhatri kiosks, and exquisite marble inlay.',
    wrongReasons: [
      'neither Japanese raked gravel courts nor Korean celadon kilns shaped Mughal tomb architecture in Agra.',
      'Mesoamerican pyramids and Dutch townhouses had zero architectural connection to Shah Jahan\'s monument.',
      'the Taj Mahal synthesizes Indo-Islamic and Persian traditions rather than Roman arenas or medieval English timber.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the Japanese thirteenth-century handscroll Night Attack on the Sanjo Palace, frantic overlapping samurai, rearing horses, and billowing orange flames surge from right to left across narrow unrolled paper. How does this format transform East Asian painting traditions?',
    answer: 'It adapts Chinese handscroll intimacy to rapid, dynamic Japanese yamato-e battle narrative',
    distractors: [
      'It copies calm symmetrical Tang Buddhist cave statuary in solid limestone',
      'It replaces Japanese calligraphy with Latin Renaissance linear perspective grids',
      'It eliminates human figures to follow strict Islamic mosque aniconism',
    ],
    rationale: 'Drawing on Chinese horizontal scroll formats while unleashing crisp native Japanese yamato-e linework, diagonal roofs, and dramatic crowd motion, Kamakura painters made history unfold cinematically right-to-left in the viewer\'s hands.',
    wrongReasons: [
      'the painted paper handscroll unfolds rapidly in animated ink and color rather than static colossal stone cave sculpture.',
      'Kamakura emaki scrolls used tilted bird\'s-eye architectural lines without European Renaissance one-point perspective.',
      'dense expressive crowds of samurai, fleeing ladies, and fiery action drive the narrative.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Hokusai\'s Under the Wave off Kanagawa (c. 1830-1833) reveal quiet artistic contact with Europe even during Japan\'s strict Tokugawa sakoku policy limiting foreign trade?',
    answer: 'Hokusai used imported synthetic Prussian blue pigment and a low European horizon',
    distractors: [
      'Hokusai traveled personally to Paris to paint alongside Claude Monet in 1831',
      'Dutch governors banned woodblock artists from depicting Mount Fuji outdoors',
      'Japanese printers abandoned mulberry paper for imported Italian marble slabs',
    ],
    rationale: 'Through the sole permitted Dutch trading post at Nagasaki, European synthetic Prussian blue ("Berlin blue") and Dutch landscape prints entered Edo—giving Hokusai rich deep ocean tones and dramatic spatial depth.',
    wrongReasons: [
      'Hokusai never left Japan, and Monet was not even born until 1840—nearly a decade after the print appeared.',
      'Mount Fuji stands calmly at the heart of Hokusai\'s celebrated Thirty-Six Views series with zero Dutch ban.',
      'Edo woodblocks remained printed on fine Japanese mulberry paper rather than European marble.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'APAHS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare the fifteenth-century Korean Portrait of Sin Sukju (Joseon Dynasty) with European Renaissance portraits of similar date. What distinctive Korean Confucian visual priority shapes Sin Sukju\'s likeness?',
    answer: 'Meticulous facial fidelity and embroidered rank badges honoring loyal scholarly service',
    distractors: [
      'Heroic Classical nudity displaying muscular contrapposto athletic strength',
      'Deep Baroque tenebrism plunging half the statesman\'s face into pitch blackness',
      'Fractured Cubist geometry breaking the silk robe into sharp overlapping triangles',
    ],
    rationale: 'Joseon "meritorious subject" portraits on silk recorded exact facial lines—warts and wrinkles alike—alongside silk robes and rank badges to venerate loyal Neo-Confucian statesmen in family ancestral shrines.',
    wrongReasons: [
      'Confucian dignity emphasized formal court robes and official rank emblems rather than classical Greek nudity.',
      'Korean silk portraits relied on crisp linear contour and even light rather than dramatic Italian Baroque shadow.',
      'fifteenth-century Joseon portraiture celebrated faithful naturalistic likeness centuries before twentieth-century Cubism.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Excavated from fifth-century royal tombs of Korea\'s Silla Kingdom, the Gold and Jade Crown features upright tree-shaped gold bands hung with dangling comma-shaped jade (gogok) and shimmering metal spangles. What dual heritage does it reveal?',
    answer: 'Indigenous Korean sacred-tree shamanism linked to Eurasian steppe goldworking',
    distractors: [
      'Direct replication of Byzantine imperial purple silk crowns from Ravenna',
      'Influence of nineteenth-century British industrial steel crown factories',
      'Adaptation of Inca alpaca textiles carried across the Pacific Ocean',
    ],
    rationale: 'The branching tree and antler uprights recall ancient Eurasian steppe shamanic connections between earth and sky, while comma-shaped jade gogok symbolize fertility and royal Silla spiritual authority.',
    wrongReasons: [
      'Silla sheet-gold tree-and-antler crowns stem from Northeast Asian and steppe traditions rather than Byzantine purple silk.',
      'the crown dates to the fifth-sixth century CE, more than a millennium before British industrial steel.',
      'no trans-Pacific trade linked fifth-century Korea to fifteenth-century Andean alpaca weaving.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'APAHS6', difficulty: 'challenging', cognitiveProcess: 'attribute',
    prompt: 'An unattributed pair of seventeenth-century Japanese folding screens contrasts broad flat expanses of shimmering gold leaf against stylized red-and-white plum blossoms framing a swirling silver-and-ink river painted with bold pooled color washes (tarashikomi). To which artist and school should this be attributed?',
    answer: 'Ogata Korin and the decorative Japanese Rinpa school',
    distractors: [
      'Fan Kuan and Northern Song monochrome Daoist mountain scrolls',
      'Bichitr and seventeenth-century Mughal imperial miniature portraiture',
      'Liu Chunhua and twentieth-century Chinese Revolutionary oil realism',
    ],
    rationale: 'Ogata Korin\'s Red and White Plum Blossoms epitomizes Rinpa luxury—fusing bold abstracted natural motifs, glowing gold-leaf grounds, and wet-on-wet tarashikomi ink pooling across hinged six-panel screens.',
    wrongReasons: [
      'Fan Kuan worked in vertical monochrome ink on silk depicting towering rocky cliffs rather than gilded Rinpa folding screens.',
      'Bichitr painted finely detailed small-scale Mughal album miniatures rather than monumental Japanese gold-leaf screens.',
      'Liu Chunhua painted modern European-style oil propaganda canvases rather than Edo-period gilded screens.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'APAHS7', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'Why did archaeologists initially misread the Great Stupa at Sanchi\'s lushly carved gateway brackets showing tree-clinging female spirits (yakshis) as unrelated to austere Buddhist monasticism?',
    answer: 'Early Buddhism absorbed Indian nature fertility spirits as auspicious protectors',
    distractors: [
      'Later British soldiers secretly carved the stone yakshi brackets in 1850',
      'Buddhist texts required depicting Greek Olympic athletes atop every gate',
      'The stone gateways belonged originally to a Mughal Islamic palace garden',
    ],
    rationale: 'Scholarship shows that early Indian Buddhism welcomed beloved indigenous yakshi nature deities onto the exterior torana gateways as protective emblems of life\'s abundance welcoming pilgrims into the sacred precinct.',
    wrongReasons: [
      'the sandstone toranas and yakshi brackets are authentic first-century BCE Sunga-Satavahana Indian carvings.',
      'yakshis emerge directly from indigenous South Asian nature traditions rather than Greek Olympic athletics.',
      'Sanchi\'s gateways predate Mughal Islamic rule in India by more than fifteen centuries.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'How do art historians explain the shifting religious identity of Angkor Wat in Cambodia between the twelfth century and the sixteenth century?',
    answer: 'Built originally for Hindu Vishnu worship, it adapted gradually into a living Buddhist site',
    distractors: [
      'It was abandoned immediately upon completion and left empty until 1950',
      'Spanish missionaries converted its towers into a Renaissance Catholic basilica',
      'Khmer rulers dismantled all Hindu reliefs and rebuilt the monument in brick',
    ],
    rationale: 'As Theravada Buddhism spread across Cambodia, Angkor Wat transitioned organically rather than violently—preserving its grand Vishnu reliefs while welcoming Buddhist monks, shrines, and ongoing pilgrimage.',
    wrongReasons: [
      'Angkor Wat remained an active, venerated religious sanctuary continuously across centuries rather than sitting completely deserted.',
      'Cambodia was never colonized by Renaissance Spain, and Angkor Wat remained a Southeast Asian Buddhist monument.',
      'the extraordinary sandstone Hindu epic reliefs—including the Churning of the Ocean of Milk—remain intact alongside Buddhist shrines.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'How did the Cultural Revolution oil painting Chairman Mao en Route to Anyuan (1967, attributed to Liu Chunhua) depart from traditional Chinese literati ink painting to reach mass audiences?',
    answer: 'It adopted heroic Western oil realism reproduced in hundreds of millions of posters',
    distractors: [
      'It used tiny unreadable invented woodblock characters hung on gallery ceilings',
      'It restricted viewing strictly to solitary Daoist scholars inside quiet gardens',
      'It painted abstract non-objective color fields banning recognizable human figures',
    ],
    rationale: 'Fusing Soviet-influenced Socialist Realist oil modeling with dramatic mountain backlighting echoing traditional Chinese landscapes, the image became one of history\'s most widely printed political posters.',
    wrongReasons: [
      'invented unreadable woodblock characters describe Xu Bing\'s late-1980s contemporary installation rather than 1967 Cultural Revolution posters.',
      'Cultural Revolution art explicitly targeted mass public mobilization across China rather than elite private scholar studios.',
      'the canvas centers unmistakably on a towering, hyper-legible heroic portrait of young Mao Zedong.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'What political motive do historians identify behind Empress Wu Zetian\'s lavish seventh-century patronage of the colossal Vairocana Buddha at China\'s Longmen Caves?',
    answer: 'Aligning her unprecedented female imperial rule with universal cosmic Buddhist authority',
    distractors: [
      'Promoting Confucian restrictions barring women from state leadership roles',
      'Funding secret Christian missions traveling overland to Constantinople',
      'Replacing all stone Buddhist monuments with Ming porcelain flower vases',
    ],
    rationale: 'Facing fierce Confucian bureaucratic resistance as China\'s sole female emperor, Wu Zetian sponsored monumental Buddhist sculpture—even evoking her own serene features in Vairocana—to ground her legitimacy in universal dharma.',
    wrongReasons: [
      'Wu Zetian leaned specifically on Buddhism to counterbalance conservative Confucian officials who opposed female sovereignty.',
      'Longmen Caves is a monumental Mahayana Buddhist sanctuary with zero Christian missionary imagery.',
      'Tang Dynasty rock-cut sculpture predates Ming porcelain vases by nearly seven centuries.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'APAHS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An unattributed Han-dynasty silk banner shaped like a T-robe divides vertically into three clear zones: heavenly sun-raven and moon-toad above, an aristocratic lady leaning on a staff amidst attendants in the center, and underworld intertwined dragons below. What belief system organizes this visual structure?',
    answer: 'Early Chinese cosmology guiding the deceased soul across cosmic realms',
    distractors: [
      'Zen Buddhist minimalist rejection of narrative symbols and underworld myths',
      'Islamic aniconic calligraphy avoiding human portraits and mythical animals',
      'Postwar Pop Art irony mocking commercial department-store textiles',
    ],
    rationale: 'Like the Funeral Banner of Lady Dai (Xin Zhui) from Mawangdui, Han funerary art mapped heaven, earth, and underworld visually on draped silk to honor the deceased and guide her yin and yang souls safely.',
    wrongReasons: [
      'Zen dry minimalism emerged over a millennium later and avoided lavishly painted multi-tiered mythic funerals.',
      'the silk banner vividly depicts Lady Dai, attendants, celestial ravens, and dragons rather than observing Islamic aniconism.',
      'Han-dynasty painted silk funerary banners date to c. 180 BCE, two millennia prior to twentieth-century Pop Art.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which comparison best demonstrates how two Asian artworks use vastly different scales and materials to encourage active viewer movement rather than static single-point viewing?',
    answer: 'Borobudur\'s terraced stone pilgrimage climb versus Night Attack\'s unrolled paper handscroll',
    distractors: [
      'Both Ryoan-ji and Forbidden City forbid viewers from moving along any path',
      'Both David Vases and Taj Mahal were designed solely as flat wall frescoes',
      'Both Sanchi and Nataraja ban devotional participation during public festivals',
    ],
    rationale: 'Borobudur orchestrates full-body clockwise ascent up monumental volcanic-stone galleries, while a Japanese emaki handscroll choreographs intimate arm\'s-length unrolling from right to left—each activating time and motion deliberately.',
    wrongReasons: [
      'the Forbidden City\'s grand north-south processional axis explicitly scripts imperial movement across courtyards.',
      'the David Vases are freestanding porcelain vessels and the Taj Mahal is a monumental marble mausoleum rather than flat frescoes.',
      'Sanchi invites active clockwise circumambulation and Chola Nataraja bronzes were built specifically to be paraded in joyous festivals.',
    ],
  },

  // ===================== UNIT 9: THE PACIFIC (18 ITEMS) =====================
  {
    unit: 9, topicId: '9.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Constructed on Pohnpei in Micronesia between 700 and 1600 CE, the ceremonial elite center of Nan Madol consists of over ninety artificial islets built atop a submerged coral reef. What natural building material gives its walls their striking log-cabin look?',
    answer: 'Naturally prismatic columnar basalt logs stacked in alternating mortarless layers',
    distractors: [
      'Sawed European oak planks imported on nineteenth-century whaling vessels',
      'Poured volcanic Roman concrete poured inside circular wooden roof forms',
      'Glazed turquoise Persian ceramic tiles cemented over desert mudbrick',
    ],
    rationale: 'Pohnpeian engineers quarried hexagonal prismatic basalt columns across the island, floated them by raft to the reef, and cribbage-stacked them without mortar into monumental sea-walled elite compounds.',
    wrongReasons: [
      'Nan Madol\'s towering sea walls are dense dark volcanic basalt stone rather than imported European timber planks.',
      'Micronesian builders developed dry-stacked megalithic basalt masonry entirely independently of Roman concrete.',
      'no Persian glazed ceramic tiles or desert adobe walls occur in Pohnpei\'s marine basalt architecture.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How do Polynesian women artists traditionally manufacture supple sheets of barkcloth (tapa, kapa, or hiapo) without using a weaving loom?',
    answer: 'By soaking inner paper-mulberry bark and beating it thin with grooved wooden mallets',
    distractors: [
      'By spinning highland camelid wool on drop spindles into interlocking twill',
      'By hammering flattened recycled aluminum bottle caps with copper wire',
      'By casting molten bronze plates inside carved basalt reef molds',
    ],
    rationale: 'Peeling inner bark from paper mulberry (Broussonetia papyrifera), soaking strips in water, and felting them together on wooden anvils with carved beaters creates durable, paintable sheets used for clothing, ritual wrapping, and diplomacy.',
    wrongReasons: [
      'spun alpaca wool belongs to Andean woven textiles rather than Pacific felted tree-bark cloth.',
      'wired recycled aluminum bottle caps define contemporary Ghanaian sculptor El Anatsui rather than traditional Oceanic tapa.',
      'tapa is an organic plant-fiber textile rather than cast metal foundry work.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Traditional Hawaiian royal feather cloaks (\'ahu \'ula) glow in sweeping crescents of brilliant scarlet and yellow fastened over fine olona fiber netting. Why did creating a single cloak embody immense chiefly wealth and mana?',
    answer: 'Harvesting hundreds of thousands of tiny feathers from rare forest birds took years',
    distractors: [
      'European factories printed synthetic feather patterns onto silk in one afternoon',
      'Hawaiian rulers dyed common chicken feathers using cheap imported coal tar',
      'Feathers were glued onto solid marble statues standing indoors year-round',
    ],
    rationale: 'Specialized bird-catchers carefully plucked only a few prized red \'i\'iwi and yellow \'o\'o feathers per bird before releasing them, tying hundreds of thousands onto sacred olona mesh to wrap high-ranking ali\'i in divine protection.',
    wrongReasons: [
      '\'ahu \'ula cloaks were painstakingly hand-knotted from real indigenous Hawaiian bird feathers rather than European factory prints.',
      'native forest honeycreepers supplied authentic luminous crimson and yellow plumage rather than dyed barnyard chickens.',
      'chiefs wore these lightweight, flexible feather cloaks actively during high ceremonies and battle rather than gluing them to marble.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Carved on Rapa Nui (Easter Island) between 1100 and 1600 CE, monumental moai statues with heavy brow ridges and elongated ears stand atop stone ceremonial platforms (ahu). What volcanic stone enabled sculptors to carve hundreds of massive figures?',
    answer: 'Relatively soft compressed volcanic tuff quarried at Rano Raraku crater',
    distractors: [
      'Ultra-hard nephrite jade abraded strictly with Chinese bamboo sand drills',
      'Imported white Pentelic marble hauled across Polynesia from ancient Greece',
      'Unfired sun-dried mudbrick replastered each spring during rain festivals',
    ],
    rationale: 'Rano Raraku\'s consolidated volcanic ash (tuff) was soft enough to shape with harder basalt hand picks (toki) yet durable enough to withstand Pacific winds, often crowned with contrasting red scoria topknots (pukao).',
    wrongReasons: [
      'nephrite jade cong tubes belong to Neolithic China rather than monumental volcanic tuff statues on Rapa Nui.',
      'Rapa Nui sculptors quarried local island volcanic craters entirely without Mediterranean marble.',
      'annual communal mudbrick replastering defines Mali\'s Great Mosque of Djenne rather than Polynesian carved stone moai.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: 'APAHS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An unattributed nineteenth-century Torres Strait headdress-mask combines curved translucent plates of molded sea-turtle shell lashed tightly with plant fibers, rimmed by cassowary feathers, white shells, and a carved human face crowned by a frigate bird. What does this assembly of materials highlight?',
    answer: 'Mastery of scarce marine and trade resources unifying ocean and ancestral realms',
    distractors: [
      'Dependence on European porcelain kilns to glaze aquatic bird silhouettes',
      'Rejection of organic materials in favor of cast industrial steel welding',
      'Strict aniconic bans prohibiting human or bird forms in Oceanic performance',
    ],
    rationale: 'Matching Torres Strait Buk masks, island artists heated and bent precious turtle shell plates while trading with New Guinea for cassowary plumes—crafting gleaming dynamic masks activated in funerary and harvest dances.',
    wrongReasons: [
      'Buk masks are assembled from natural bent tortoise shell, wood, fiber, and feathers rather than European glazed porcelain.',
      'traditional Torres Strait carving and lashing relied on marine and botanical media rather than industrial welded steel.',
      'human ancestral faces paired with totemic sea birds like frigate birds sit directly at the heart of Buk iconography.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did traditional Micronesian master navigators in the Marshall Islands use curved wooden stick charts (mattang or rebbelib) lashed with palm ribs and tiny cowrie shells?',
    answer: 'As tactile onshore memory maps encoding how islands refract ocean swells',
    distractors: [
      'As printed waterproof European latitude charts consulted beside steel compasses',
      'As musical string instruments plucked during royal Hawaiian feather parades',
      'As decorative stone wall plaques cemented inside Micronesian reef tombs',
    ],
    rationale: 'Because open-ocean canoe navigation relied on sensing subtle wave swells rebounding off distant unseen atolls, navigators memorized personalized palm-rib charts ashore and left them behind once sailing.',
    wrongReasons: [
      'stick charts represented dynamic wave-swell intersections studied prior to departure rather than European compass-latitude maps.',
      'palm-rib stick charts were scientific navigational teaching devices rather than musical instruments.',
      'they were lightweight lashed coconut-frond frameworks rather than cemented stone tomb reliefs.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Niue Island barkcloth sheets (hiapo) created in the late nineteenth century combine traditional hand-painted black-and-brown geometric grids with delicate botanical leaves, flowers, and even English or Niuean script names. What historical shift do these designs document?',
    answer: 'Creative Pacific integration of Samoan barkcloth craft and European contact imagery',
    distractors: [
      'Total disappearance of women\'s barkcloth arts across Polynesia after 1800',
      'Colonial decrees forcing Niueans to copy Italian Renaissance frescoes',
      'Complete isolation of Niue from both neighboring Pacific islands and Europeans',
    ],
    rationale: 'Introduced through Samoan missionaries and shaped by European illustrated books and botanical encounters, Niue women innovated distinctive freehand hiapo designs blending island geometry with naturalistic foliage and personal names.',
    wrongReasons: [
      'late nineteenth-century hiapo proves Pacific women\'s barkcloth arts flourished vibrantly through creative reinvention.',
      'hiapo drew on Polynesian geometry and localized botanical motifs rather than Italian Renaissance wet-plaster frescoes.',
      'the fusion of Samoan techniques with botanical drawings and cursive script proves active regional and global exchange.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In New Zealand (Aotearoa) during the late nineteenth century, Czech-born painter Gottfried Lindauer painted the oil portrait Tamati Waka Nene showing the respected Maori rangatira adorned with spiral facial moko tattoos, kiwi-feather cloak, and greenstone weapon. How did Maori communities view such European-medium portraits?',
    answer: 'As treasured ancestral presences (taonga) honored in meeting houses alongside carvings',
    distractors: [
      'As offensive forbidden images destroyed immediately by Maori tribal elders',
      'As anonymous factory postcards mocking traditional Polynesian leadership',
      'As proof Maori artists stopped carving wooden wharenui meeting houses forever',
    ],
    rationale: 'Maori leaders actively commissioned Lindauer to record revered chiefs\' sacred moko genealogy in durable oil paint; displayed in ancestral meeting houses, the portraits were addressed and wept over as living extensions of the ancestor.',
    wrongReasons: [
      'Maori patrons welcomed and fiercely treasured portraits of esteemed chiefs as living ancestral taonga.',
      'Lindauer painted dignified, respectful oil likenesses honoring Nene\'s leadership and moko status rather than mocking caricatures.',
      'traditional Maori woodcarving and weaving continued vigorously alongside newly adopted European oil portraiture.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During Queen Elizabeth II\'s 1953 royal visit to Fiji, Fijian women marched in ceremonial procession carrying immense rolls of painted barkcloth (masi) and woven pandanus mats. What cultural message did this public gift exchange project?',
    answer: 'Women\'s textile artistry actively forged diplomatic respect and preserved Oceanic continuity',
    distractors: [
      'British officials ordered Fijians to surrender obsolete cloth before banning weaving',
      'Only male stone carvers held diplomatic authority during modern Pacific state visits',
      'Fijian communities abandoned local barkcloth for imported synthetic nylon flags',
    ],
    rationale: 'In Pacific diplomacy, gifting monumental women-made masi and fine mats honors distinguished guests while visibly asserting Fijian sovereignty, ancestral wealth, and living ceremonial vitality on a global stage.',
    wrongReasons: [
      'the grand ceremonial presentation celebrated prized Fijian textiles publicly rather than representing confiscation or abolition.',
      'women stood at the center of the procession as primary creators and presenters of high-prestige woven mats and barkcloth.',
      'authentic hand-beaten masi barkcloth and hand-plaited pandanus mats formed the heart of the historic ceremony.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'APAHS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Compare the architectural power of Nan Madol in Micronesia with Machu Picchu in the Andean Americas. What shared political-architectural principle links both monuments despite zero historic contact?',
    answer: 'Monumental mortarless stone engineering separated elite sacred compounds from common terrain',
    distractors: [
      'Both erected soaring iron-and-glass skyscrapers using passenger elevators',
      'Both relied on Roman concrete domes pierced by circular oculus skylights',
      'Both were temporary wooden tent camps dismantled after every single harvest',
    ],
    rationale: 'Independent of one another, Saudeleur chiefs on Pohnpei and Inka emperors in Peru mobilized skilled mortarless stone engineering—stacked basalt islets and fitted granite terraces—to elevate elite sanctity and command awe.',
    wrongReasons: [
      'iron-and-glass skyscrapers with elevators belong to late nineteenth-century industrial cities like Chicago.',
      'neither Nan Madol nor Machu Picchu used poured Roman concrete domes or circular roof oculi.',
      'both sites represent permanent megalithic stone complexes built to endure for centuries.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'APAHS7', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'Why have modern archaeologists and Rapa Nui scholars overturned earlier sensational narratives blaming moai statue construction for foolish self-inflicted ecological collapse?',
    answer: 'Research highlights complex environmental shifts, Polynesian rats, and later European raids',
    distractors: [
      'Excavations proved moai were actually carved out of buoyant hollow bamboo',
      'Records confirmed Spanish galleons built the ahu platforms during 1790',
      'Dating showed Rapa Nui was completely uninhabited before twentieth-century tourism',
    ],
    rationale: 'Contemporary scholarship recognizes sophisticated Rapa Nui lithic-mulch farming and resilient social adaptation, showing that introduced Polynesian rats, climate fluctuation, and devastating nineteenth-century slave raids and epidemics drove demographic catastrophe.',
    wrongReasons: [
      'moai are solid multi-ton volcanic tuff monoliths rather than hollow lightweight bamboo frames.',
      'Polynesian Rapa Nui artisans carved and erected the moai centuries before European vessels arrived in 1722.',
      'radiocarbon and oral histories verify vibrant Polynesian settlement across Rapa Nui long before modern tourism.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Standing barely sixteen inches tall in smooth geometric breadfruit wood, the Micronesian Female Deity from Nukuoro Atoll charmed twentieth-century European modernists like Alberto Giacometti for its sleek minimal form. What crucial ritual reality did European formalists overlook?',
    answer: 'In Nukuoro rites, figures were dressed with flowers, cloth, and offerings—not left bare',
    distractors: [
      'Nukuoro sculptors actually copied Swiss minimalist bronzes mailed from Paris',
      'The figures were industrial chess pieces carved on European mechanical lathes',
      'Nukuoro communities forbade any religious ceremonies around wooden carvings',
    ],
    rationale: 'Viewing bare stripped wood inside museum vitrines led European modernists to misread Nukuoro deities as austere minimalist abstractions, missing how islanders adorned them with woven bands, blossoms, and songs during harvest rites.',
    wrongReasons: [
      'Nukuoro carvings originated indigenously in Micronesia and inspired European modernists rather than copying Paris bronzes.',
      'the sculptures were hand-carved sacred ancestral and clan deities rather than mass-produced board-game pieces.',
      'historical accounts document vibrant seasonal harvest ceremonies centering on decorated Nukuoro temple figures.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Why do museum displays of bare wooden Rarotonga Staff Gods (Cook Islands) require careful curatorial explanation today?',
    answer: 'Nineteenth-century missionaries stripped away the massive sacred tapa wrappings protecting mana',
    distractors: [
      'Because Rarotonga sculptors originally painted the wooden shafts in neon acrylics',
      'Because Staff Gods were strictly secular walking canes carried by English captains',
      'Because wooden shafts dissolved completely and only plaster copies exist today',
    ],
    rationale: 'Originally, dozens of yards of sacred barkcloth containing red feathers and pearl shell swaddled the central staff to guard tapu spiritual force; missionary unwrapping destroyed the object\'s original visual bulk and sanctity.',
    wrongReasons: [
      'neon acrylic pigments are modern industrial paints unrelated to early nineteenth-century Cook Islands wood and barkcloth.',
      'Staff Gods were sacred spiritual focal points housing divine mana rather than European walking sticks.',
      'authentic carved ironwood shafts survive in collections, though stripped of their original monumental barkcloth rolls.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How do Pacific artworks such as New Ireland Malagan displays and Fijian ceremonial barkcloth challenge traditional Western art-historical definitions of "masterpiece permanence"?',
    answer: 'Value lies in ritual activation, circulation, and memory rights rather than static storage',
    distractors: [
      'Pacific artists lacked knowledge of how to carve durable basalt or hardwood',
      'Oceanic communities banned all visual decoration from religious gatherings',
      'Islanders built art strictly to be locked untouched inside private stone vaults',
    ],
    rationale: 'In New Ireland, ownership of Malagan designs transfers as intellectual-ritual copyright while the physical carving decomposes after mortuary rites; similarly, Pacific textiles gain prestige by circulating continuously through exchange.',
    wrongReasons: [
      'monumental basalt Nan Madol and volcanic tuff moai prove formidable Pacific stone engineering wherever permanence was desired.',
      'rich woodcarving, tattooing, featherwork, and painted barkcloth stood at the visual heart of Oceanic spiritual gatherings.',
      'activation through exchange, wrapping, dance, or deliberate release defined Pacific value far more than locked storage.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Most monumental moai on Rapa Nui stand atop coastal stone platforms (ahu) facing inland toward village settlements rather than outward toward the ocean. What spiritual purpose does this inward gaze fulfill?',
    answer: 'Deified ancestors watch protectively over their living descendants and village lands',
    distractors: [
      'Stone lookouts scan the horizon strictly to warn soldiers of passing ships',
      'Carvers aligned every face mistakenly due to poor volcanic quarry visibility',
      'Statues turned away from the ocean to hide sacred inscriptions from fishers',
    ],
    rationale: 'Activated with inlaid white coral eyes during ceremonies, the moai channeled ancestral mana directly onto the clan territory and homes spread inland before each ahu platform.',
    wrongReasons: [
      'facing inland toward villages rather than seaward confirms an ancestral protective role rather than coastal naval lookout posts.',
      'erecting hundreds of multi-ton figures systematically facing inland reflects consistent deliberate ritual planning.',
      'moai conveyed spiritual presence through monumental form and coral eyes rather than hiding written texts from fishers.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the complementary gender roles in traditional Polynesian society typically divide artistic production across islands like Hawaii, Samoa, and Tonga?',
    answer: 'Women crafted vital barkcloth and fine mats while men carved wood, stone, and bone',
    distractors: [
      'Women sculpted colossal volcanic moai while men wove delicate pandanus mats',
      'Only elderly male priests were permitted to touch barkcloth or pandanus fiber',
      'Gender roles prohibited both men and women from making ceremonial regalia',
    ],
    rationale: 'Polynesian cosmology valued balanced complementary labor: women\'s soft, protective textiles (tapa, mats) wrapped sacred bodies and sealed alliances, while men\'s hard-material carving shaped canoes, temples, weapons, and ancestral sculptures.',
    wrongReasons: [
      'the traditional material pairing ran in reverse—men typically worked hard stone, bone, and timber while women mastered soft barkcloth and weaving.',
      'Polynesian women held esteemed primary authorship over barkcloth and fine mats central to high-status ceremonies.',
      'both women\'s and men\'s arts were indispensable, collaborative pillars of ceremonial and diplomatic life.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In New Ireland (Papua New Guinea), intricate openwork Malagan sculptures burst with painted birds, fish, and clan emblems during multi-day funerary feasts. What social role does the Malagan ceremony accomplish alongside honoring the dead?',
    answer: 'It reaffirms clan alliances, settles debts, and transfers rights to ancestral designs',
    distractors: [
      'It installs a permanent hereditary marble monument inside a national museum',
      'It crowns a single central emperor ruling every Melanesian island equally',
      'It bans feasting and exchange so mourners remain permanently isolated',
    ],
    rationale: 'Malagan mortuary cycles knit communities back together after loss—releasing departed souls while publicly negotiating land rights, kinship obligations, and sacred visual copyrights through lavish feasting and display.',
    wrongReasons: [
      'Malagan carvings are ephemeral painted softwood works traditionally retired or allowed to decay once rites conclude.',
      'Melanesian societies operated through decentralized clan networks and big-man exchange rather than a single pan-island empire.',
      'generous communal feasting, dance, and public exchange form the lifeblood of Malagan ceremonies.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'APAHS6', difficulty: 'challenging', cognitiveProcess: 'attribute',
    prompt: 'An unattributed carved wooden figure from Micronesia stands vertically with a flat geometric oval head lacking facial features, squared sloping shoulders, simplified tapering waist, and smooth unadorned breadfruit-wood planes. To which Pacific island tradition should it be attributed?',
    answer: 'Nukuoro Atoll ancestral Female Deity (tino aitu) sculpture',
    distractors: [
      'New Ireland richly painted openwork Malagan funerary bird frieze',
      'Rapa Nui colossal volcanic tuff moai with heavy brows and coral eyes',
      'Hawaiian scarlet-and-yellow feather cape knotted on olona netting',
    ],
    rationale: 'Nukuoro tino aitu deity figures are renowned for serene geometric reduction—blank oval heads, crisp shoulder planes, and smoothly pared breadfruit wood—once adorned with ritual cloth and flowers during island ceremonies.',
    wrongReasons: [
      'Malagan carvings explode with intricate pierced latticework, bright red-black-white pigments, and animal totems rather than bare minimal geometry.',
      'Rapa Nui moai are monumental stone figures carved with dramatic sunken eye sockets and prominent noses rather than smooth small blank-faced wood.',
      'Hawaiian \'ahu \'ula are supple wearable feather textiles rather than freestanding carved wooden figures.',
    ],
  },

  // ===================== UNIT 10: GLOBAL CONTEMPORARY (24 ITEMS) =====================
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In El Anatsui\'s monumental wall hanging Old Man\'s Cloth (2003), thousands of flattened aluminum liquor-bottle caps stitched with copper wire billow across the gallery like glowing gold fabric. How does his chosen material carry historical meaning?',
    answer: 'Recycled liquor caps recall Atlantic colonial alcohol trade while draping like kente cloth',
    distractors: [
      'Pure mined Ghanaian gold bars were hammered flat to prove ancient royal wealth',
      'Synthetic plastic sheets were vacuum-molded in Europe to erase African textile heritage',
      'Rigid welded iron beams lock the work into one identical permanent rectangular pose',
    ],
    rationale: 'Transforming discarded Nigerian distillery caps into fluid metallic tapestries lets El Anatsui evoke European rum-and-spirits trade histories while honoring West African kente elegance and allowing curators to reshape its folds each installation.',
    wrongReasons: [
      'the shimmering gold effect comes ingeniously from recycled aluminum liquor seals rather than solid mined gold bullion.',
      'El Anatsui hand-assembles metal waste with studio assistants in Nigeria specifically to engage West African textile memory.',
      'the flexible copper-wired cloth changes its sculptural folds dynamically every time it is hung rather than locking into rigid steel.',
    ],
  },
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'For Kui Hua Zi (Sunflower Seeds, 2010-2011) at London\'s Tate Modern, Ai Weiwei carpeted the Turbine Hall with over 100 million seemingly identical porcelain seeds. How did their production process create conceptual tension?',
    answer: 'Traditional Jingdezhen artisans hand-painted every seed individually, questioning mass conformity',
    distractors: [
      'Automated plastic injection machines stamped disposable toys with zero human touch',
      'Real roasted organic sunflower seeds were imported from farms to feed visitors',
      'One solitary artist carved all one hundred million seeds alone from marble blocks',
    ],
    rationale: 'Employing 1,600 skilled craftspeople in China\'s historic porcelain capital of Jingdezhen to sculpt and hand-paint each tiny porcelain seed contrasted individuality and traditional labor against Mao-era sunflower slogans and global "Made in China" mass production.',
    wrongReasons: [
      'every single seed was painstakingly hand-crafted and hand-painted in porcelain by Chinese artisans rather than molded in factory plastic.',
      'the seeds were kiln-fired painted ceramic porcelain—eventually restricted from walking due to porcelain dust—not edible snacks.',
      'the monumental project explicitly mobilized 1,600 local Jingdezhen workshop specialists rather than solitary marble carving.',
    ],
  },
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did architect Frank Gehry engineer the swooping titanium-clad curves of the Guggenheim Museum Bilbao (1997) in Spain, launching a wave of sculptural Deconstructivist civic landmarks?',
    answer: 'Aerospace CATIA computer modeling translated fluid hand models into curved steel',
    distractors: [
      'Load-bearing medieval granite arches were stacked without mortar like Inka terraces',
      'Strict rectangular Miesian bronze grids banned curved titanium panels entirely',
      'Inflatable vinyl air domes held painted canvas walls upright temporarily',
    ],
    rationale: 'Adapting French aerospace CATIA 3D software allowed Gehry\'s team to calculate complex steel armatures clad in paper-thin shimmering titanium tiles echoing Bilbao\'s maritime shipyards and revitalizing the post-industrial city.',
    wrongReasons: [
      'Guggenheim Bilbao relies on an intricate CAD-engineered internal structural steel frame rather than dry-stacked granite blocks.',
      'Gehry\'s exuberant Deconstructivist waves broke deliberately from austere rectangular Miesian International Style boxes.',
      'the museum is a permanent limestone, glass, and titanium architectural landmark rather than a temporary inflatable tent.',
    ],
  },
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Nam June Paik\'s towering Electronic Superhighway: Continental U.S., Alaska, Hawaii (1995), fifty-one channels of closed-circuit video play inside neon-outlined state borders. What new-media dynamic does this installation dramatize?',
    answer: 'Television and digital networks saturate modern national identity with rapid visual overload',
    distractors: [
      'Monochrome oil landscapes celebrate peaceful pre-industrial American wilderness',
      'Silent carved marble busts revive calm Roman Republican senatorial restraint',
      'Hand-written medieval parchment maps document sixteenth-century sailing routes',
    ],
    rationale: 'Pioneering video installation art, Paik fused glowing highway neon with flickering regional film clips and live camera feeds so viewers physically experience the fragmented, hyper-mediated American information age.',
    wrongReasons: [
      'hundreds of blinking CRT television monitors and glowing neon tubes immerse viewers in electronic mass media rather than quiet oil landscapes.',
      'Paik\'s kinetic sound-and-video wall opposes silent static classical marble portraiture completely.',
      'the installation depicts modern twentieth-century U.S. states using neon and video rather than medieval sailing parchment.',
    ],
  },
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When Colombian sculptor Doris Salcedo created Shibboleth (2007-2008) in London\'s Tate Modern, she did not place an object on a pedestal; instead she cut a jagged 548-foot fissure straight across the museum\'s poured concrete floor. Why did she leave a visible filled scar after the show closed?',
    answer: 'The permanent concrete scar memorializes enduring social rifts of racism and exclusion',
    distractors: [
      'Museum maintenance budgets ran out before smooth white tiles could cover the floor',
      'An accidental structural earthquake cracked the floor during installation',
      'The fissure functioned strictly as an indoor drainage trench for gallery rainstorms',
    ],
    rationale: 'By physically splitting the monumental European museum floor itself—forcing viewers to look down into a widening abyss reinforced with chain-link fence—Salcedo gave stark architectural permanence to colonial borders and racial exclusion.',
    wrongReasons: [
      'leaving the concrete patch scar intact was an intentional conceptual choice by Salcedo rather than a maintenance budget oversight.',
      'engineers carefully cast and cut the 548-foot sculptural crack under Salcedo\'s exact artistic direction.',
      'the work is a conceptual political intervention titled after a biblical border-test word rather than a utility water drain.',
    ],
  },
  {
    unit: 10, topicId: '10.1', practiceId: 'APAHS1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Zaha Hadid\'s MAXXI National Museum of XXI Century Arts in Rome (2009) weaves sweeping cantilevered concrete galleries, suspended black steel staircases, and overhead glass skylights into intersecting paths. How does Hadid\'s spatial design reshape museum viewing?',
    answer: 'Fluid non-linear corridors invite visitors to choose multiple routes across contemporary art',
    distractors: [
      'Rigid symmetrical Renaissance rooms lock visitors into one chronological straight hallway',
      'Windowless thick basalt pyramids block natural daylight from reaching galleries',
      'Classical Corinthian temple porticoes copy the nearby Roman Pantheon identically',
    ],
    rationale: 'Rejecting neutral "white-cube" boxes, Hadid treated the museum as a dynamic urban campus of flowing concrete streams where intersecting sightlines and filtered daylight activate open-ended exploration.',
    wrongReasons: [
      'MAXXI deliberately breaks away from linear symmetrical enfilade rooms by offering branching, intertwined gallery paths.',
      'long ribbed glass roof louvers flood Hadid\'s concrete galleries with modulated Roman daylight.',
      'Hadid\'s futuristic sweeping concrete curves contrast strikingly against Rome\'s classical travertine and Corinthian heritage.',
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'When twenty-one-year-old Maya Lin won the design competition for the Vietnam Veterans Memorial (1982) in Washington, D.C., she proposed two sunken polished black granite walls meeting in a V inscribed chronologically with over 58,000 names. How did this counter-monument transform public mourning?',
    answer: 'Reflective sunken stone invites intimate personal grief rather than triumphalist hero worship',
    distractors: [
      'Towering gilded bronze generals on horseback proclaim unquestioned military conquest',
      'High opaque concrete fences block visitors from touching or reading individual names',
      'Brightly painted Pop Art billboards mock fallen soldiers with comic slogans',
    ],
    rationale: 'Cutting quietly into the earth like a healing scar aimed toward the Washington Monument and Lincoln Memorial, Lin\'s mirror-like black granite merges living visitors\' reflections with the dead, fostering deeply personal contemplation.',
    wrongReasons: [
      'Lin intentionally avoided traditional heroic bronze equestrian triumphalism—a choice so controversial that a figurative bronze statue was later added nearby.',
      'the low descending path invites visitors directly up to trace and make pencil rubbings of individual names.',
      'the memorial radiates solemn dignity and quiet reverence rather than Pop Art satire.',
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In Kara Walker\'s Darkytown Rebellion (2001), life-size black cut-paper silhouettes cast unsettling antebellum plantation vignettes across gallery walls washed in colored overhead projector light. Why does Walker pair a polite nineteenth-century craft medium with brutal imagery?',
    answer: 'Genteel silhouettes lure viewers in before confronting slavery\'s violent racial stereotypes',
    distractors: [
      'Cut-paper silhouettes celebrate nostalgic harmony across Southern cotton plantations',
      'Overhead video projectors hide viewers\' shadows so spectators stay detached',
      'Walker chose black paper strictly because colored oil paints were unavailable in 2001',
    ],
    rationale: 'Subverting refined Victorian parlor silhouettes—historically linked to physiognomy and middle-class portraits—Walker casts visitors\' own shadows right onto the wall, implicating modern viewers in America\'s unresolved racial history.',
    wrongReasons: [
      'Walker\'s haunting, grotesque vignettes fiercely expose slavery\'s brutality and racist myths rather than indulging Southern nostalgia.',
      'colored overhead lights deliberately project visitors\' shadows directly onto the tableau, preventing comfortable detachment.',
      'Walker selected the Victorian silhouette medium intentionally for its nineteenth-century historical resonance rather than paint shortages.',
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Shirin Neshat\'s black-and-white photograph Rebellious Silence (1994, Women of Allah series), a rifle barrel bisects the artist\'s veiled face vertically while Persian Farsi calligraphy covers her skin. How does Neshat address Western and Iranian audiences simultaneously?',
    answer: 'She layers Iranian feminist poetry over stark emblems to complicate simplistic stereotypes',
    distractors: [
      'She writes literal military combat orders urging violent attacks against galleries',
      'She endorses Orientalist clichés portraying Muslim women as passive silent victims',
      'She removes cultural markers completely to paint abstract geometric minimalism',
    ],
    rationale: 'By inscribing nuanced Persian women\'s poetry (by Tahereh Saffarzadeh) directly across her steady gaze framed by chador and gun barrel, Neshat resists both Western caricatures of passive veiled women and rigid political dogma.',
    wrongReasons: [
      'the Farsi text reproduces reflective Iranian feminist poetry examining faith, martyrdom, and identity rather than literal attack commands.',
      'her calm, unflinching stare directly challenges passive Orientalist tropes and forces complex viewer engagement.',
      'Neshat\'s photographic series foregrounds loaded cultural symbols—veil, Persian script, and weapon—rather than abstract minimalism.',
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Trade (Gifts for Trading Land with White People, 1992), Salish-Kootenai artist Jaune Quick-to-See Smith collages a large yellow canoe over newspaper clippings, red paint drips, and a clothesline hung with commercial Indian-mascot toys. What historical milestone prompted this critique?',
    answer: 'The 1992 Columbus quincentenary celebrations glorifying European colonization',
    distractors: [
      'The 1851 London Crystal Palace industrial world exhibition of steam engines',
      'The 1953 royal coronation tour of Queen Elizabeth II across Pacific islands',
      'The 1978 excavation of the Coyolxauhqui Stone in central Mexico City',
    ],
    rationale: 'Created for the 500th anniversary of Columbus\'s arrival, Smith\'s ironic "trade goods"—stereotyped sports pennants and plastic tomahawks—indict ongoing commercial commodification and land dispossession of Native Americans.',
    wrongReasons: [
      'the 1992 mixed-media canvas responds directly to five centuries after 1492 rather than Victorian British industrial fairs.',
      'Smith addresses Native American land history and racist U.S. sports mascots rather than Pacific royal visits.',
      'the painting\'s 1992 date and title explicitly engage Columbus quincentenary "trading land" myths rather than Mexican archaeology.',
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Across sixty-nine black-and-white photographs in her Untitled Film Stills (1977-1980), Cindy Sherman poses alone in varied wigs, costumes, and B-movie lighting—such as Untitled #228 referencing Judith with Holofernes\'s head. What social critique unites her staged photographs?',
    answer: 'Exposing how mass cinema and Western painting construct artificial female archetypes',
    distractors: [
      'Documenting real candid family snapshots from Sherman\'s everyday personal life',
      'Promoting glamorous Hollywood studio fashion contracts for aspiring film actresses',
      'Reviving straight unposed documentary street journalism of New York subways',
    ],
    rationale: 'Acting simultaneously as director, stylist, model, and photographer, Sherman mimics familiar movie-still tropes (runaway, housewife, heroine) without any real film behind them—revealing female identity as media performance.',
    wrongReasons: [
      'Sherman stages fictional personas deliberately rather than offering authentic autobiographical diary snapshots.',
      'her uncanny theatrical wigs and ironic framing deconstruct Hollywood gender tropes rather than promoting studio glamor ads.',
      'every image is meticulously costumed and staged rather than candid unposed street photojournalism.',
    ],
  },
  {
    unit: 10, topicId: '10.2', practiceId: 'APAHS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In Emily Kame Kngwarreye\'s monumental acrylic canvas Earth\'s Creation (1994), lush cascading layers of yellow, green, blue, and white brushstrokes pulse organically across four massive panels. What deep cultural knowledge informs this Aboriginal Australian painting?',
    answer: 'Anmatyerre ancestral Dreaming stories celebrating seasonal desert rains and yam renewal',
    distractors: [
      'Strict urban architectural blueprints tracing modern Sydney skyscraper streets',
      'Direct copying of Dutch seventeenth-century tulip still-life market catalogs',
      'Abstract rejection of all connection to indigenous Australian land or memory',
    ],
    rationale: 'Beginning canvas painting in her seventies after decades of ceremonial body painting and batik, Kngwarreye translated intimate Anmatyerre knowledge of Alhalkere country\'s blooming desert flora ("Green Time") into luminous abstraction.',
    wrongReasons: [
      'Kngwarreye lived in remote Utopia in central Australia painting sacred desert ecology rather than Sydney street grids.',
      'her swirling gestational strokes root in Aboriginal ceremonial dot-and-line traditions rather than Dutch botanical catalogs.',
      'far from detached pure formalism, every shimmering color layer embodies deep ancestral connection to Anmatyerre land.',
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS3', difficulty: 'foundational', cognitiveProcess: 'compare',
    prompt: 'In The Swing (after Fragonard, 2001), British-Nigerian artist Yinka Shonibare recreates Jean-Honore Fragonard\'s playful 1767 Rococo painting as a life-size headless mannequin dressed in vibrant Dutch wax-printed cloth. Why is his fabric choice central to the work\'s postcolonial critique?',
    answer: 'Dutch wax fabric traces tangled Indonesian, Dutch, British, and West African colonial trade',
    distractors: [
      'The fabric is pure authentic medieval French silk woven inside Paris palaces',
      'Dutch wax print was invented exclusively inside ancient Nigerian villages before trade',
      'Shonibare chose plain undecorated grey linen to remove cultural references',
    ],
    rationale: 'Inspired by Indonesian batik, manufactured industrially in the Netherlands and Britain, and embraced proudly in West Africa, "African" wax cloth embodies the hybrid global trade routes that financed European aristocratic luxury.',
    wrongReasons: [
      'Shonibare deliberately replaced Fragonard\'s pink French court silk with bold printed cotton batik tied to colonial markets.',
      'the irony hinges precisely on the fabric\'s multi-continental industrial history rather than pure isolated pre-trade origin.',
      'vivid patterned Dutch wax cloth sits visually and conceptually at the center of the headless installation.',
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Shahzia Sikander\'s Riding the Ridden (or similar neo-miniature works like The Scroll, 1989-1990), tiny luminous watercolor figures inspired by Indo-Persian manuscripts float across contemporary domestic scenes and layered transparent overlays. What cross-cultural bridge does Sikander forge?',
    answer: 'Revitalizing traditional South Asian Mughal-Rajput miniature craft for feminist contemporary themes',
    distractors: [
      'Abandoning South Asian artistic heritage to weld monumental American steel beams',
      'Reproducing strict colonial British military oil portraits without alteration',
      'Using computer neon television walls to erase hand-painted brush craftsmanship',
    ],
    rationale: 'Trained rigorously in classical miniature painting in Lahore, Pakistan before moving to the United States, Sikander subverts miniature art\'s courtly nostalgia to examine female agency, migration, and Hindu-Muslim cultural overlap.',
    wrongReasons: [
      'Sikander deliberately embraced fine hand-brushed South Asian miniature technique rather than industrial welded steel.',
      'her imaginative layered imagery critiques colonial and patriarchal narratives rather than reproducing British military portraits.',
      'intimate hand-painted watercolor and translucent layering anchor her revival of miniature craft.',
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Preying Mantra (2006), Kenyan-born artist Wangechi Mutu collages glossy fashion-magazine body parts, sparkling botanical prints, and sparkling pearl-like textures onto translucent Mylar showing a hybrid crowned female figure reclining on a spotted pelt. What cross-cultural critique drives this collage?',
    answer: 'Dismantling Western media exoticization of Black women while reclaiming mythic power',
    distractors: [
      'Advertising luxury European perfume brands through smooth unretouched fashion ads',
      'Copying ancient Egyptian composite papyrus funerals with zero modern references',
      'Rejecting collage entirely in favor of solid carved white Carrara marble busts',
    ],
    rationale: 'Splicing Western beauty-magazine fragments with African visual heritage and sci-fi biomorphism, Mutu critiques how global consumer media simultaneously fetishizes and fragments Black female bodies while asserting fierce sovereign presence.',
    wrongReasons: [
      'Mutu slices and recombines fashion advertisements subversively to expose toxic beauty and colonial myths rather than selling perfume.',
      'her layered modern Mylar collage engages contemporary media, ecology, and diaspora identity rather than ancient Egyptian papyri.',
      'mixed-media cut-paper collage, ink, and fur textures define Preying Mantra rather than classical white marble carving.',
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Jean-Michel Basquiat\'s sprawling three-panel acrylic painting Horn Players (1983), crowned skeletal heads, anatomical words, and repeated "ORNETTE" and "DIZZY" motifs pulse against raw black ground. How does Basquiat bridge artistic worlds?',
    answer: 'Merging New York street-graffiti urgency with European triptych format and Black jazz history',
    distractors: [
      'Replacing urban rhythms with serene symmetrical Italian Renaissance garden landscapes',
      'Eliminating all text and musical references to enforce silent minimalist whiteness',
      'Copying nineteenth-century academic pastel portraits of aristocratic salons',
    ],
    rationale: 'Transitioning from SAMO graffiti poetry into 1980s gallery fame, Basquiat adapted the sacred medieval three-panel altarpiece to canonize African American bebop pioneers Charlie Parker and Dizzy Gillespie alongside raw anatomical diagrams.',
    wrongReasons: [
      'Basquiat\'s jagged chalky lines, raw black background, and street text shatter calm Renaissance garden symmetry.',
      'crossed-out words, jazz titles, and rhythmic visual typography drive the painting\'s improvisational bebop energy.',
      'Basquiat\'s Neo-Expressionist urgency deliberately broke away from polite academic salon portraiture.',
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the sweeping triptych Pisupo Lua Afe (Corned Beef 2000, 1994), Samoan-New Zealand sculptor Michel Tuffery welds hundreds of flattened bright red-and-yellow corned beef tin cans into a life-size bull. What Pacific-global issue does this sculpture highlight?',
    answer: 'How imported processed canned meats reshaped Pacific ceremonial gift exchange and health',
    distractors: [
      'Celebration of European cattle ranching replacing all traditional Polynesian taro',
      'Reverence for ancient Mesopotamian lamassu winged bulls guarding steel palaces',
      'Promotion of canned meat exports as healthy traditional pre-contact island food',
    ],
    rationale: 'Noting how tinned corned beef ("pisupo") replaced traditional pigs and taro at Pacific feasts while contributing to diet-related illness and tin waste, Tuffery turns recycled colonial packaging into kinetic public performance art.',
    wrongReasons: [
      'Tuffery critically questions ecological and health impacts of colonial livestock imports rather than celebrating ranching uncritically.',
      'the bull\'s riveted modern food tins directly address contemporary Pacific Islander trade and nutrition rather than Assyrian palaces.',
      'the sculpture exposes canned meat as an unhealthy imported industrial substitute rather than an ancient indigenous food.',
    ],
  },
  {
    unit: 10, topicId: '10.3', practiceId: 'APAHS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Compare Julie Mehretu\'s Stadia II (2004) with Renaissance cityscapes such as Ambrogio Lorenzetti\'s murals. How does Mehretu\'s layered abstraction represent twenty-first-century global cities?',
    answer: 'Overlapping architectural blueprints, flags, and dynamic vectors evoke swirling global spectacle',
    distractors: [
      'Single-point quiet cobbled streets show serene orderly medieval Tuscan merchants',
      'Blank monochromatic grey plaster erases all architectural lines and crowd energy',
      'Photographic street portraits focus strictly on one solitary seated European monarch',
    ],
    rationale: 'Ethiopian-born American artist Julie Mehretu builds translucent acrylic-and-ink layers of stadium plans, corporate logos, pennants, and explosive gestural marks—capturing the dizzying velocity, nationalism, and collective energy of globalized arenas.',
    wrongReasons: [
      'Mehretu fractures architectural plans across swirling translucent planes rather than depicting tranquil single-view medieval streets.',
      'Stadia II bursts with dense architectural drafting, vibrant confetti-like color shards, and surging ink vectors.',
      'her expansive abstract map captures collective global crowds and civic arenas rather than a single traditional monarch portrait.',
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS7', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'When Chinese artist Xu Bing exhibited A Book from the Sky (1987-1991)—draping ceiling scrolls and floor-bound Ming-style books printed with 4,000 hand-carved invented unreadable characters—how did critics interpret his monumental labor?',
    answer: 'As an ironic critique of state propaganda, empty authority, and blind trust in print',
    distractors: [
      'As an accidental typesetting error by careless commercial Beijing newspapers',
      'As a faithful museum archive preserving newly discovered Song Buddhist scripture',
      'As a celebration of digital computers replacing traditional woodblock carving',
    ],
    rationale: 'Created during China\'s late-1980s cultural ferment around Tiananmen, Xu Bing\'s impeccably authentic traditional printing of completely meaningless pseudo-characters unsettled viewers by showing how institutional authority mimics sacred literacy.',
    wrongReasons: [
      'Xu Bing painstakingly designed and hand-carved all 4,000 fabricated characters himself over four years with zero accidental errors.',
      'not a single character in the installation can be read as genuine Song scripture; total illegibility is its conceptual core.',
      'Xu Bing deliberately executed the entire project through traditional hand-carved wooden movable type rather than digital printers.',
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'In Mariko Mori\'s panoramic digital photograph Pure Land (1996-1998), the artist floats serene in a pastel kimono as a futuristic bodhisattva surrounded by animated cartoon musicians over a glowing lotus sea. How do scholars analyze Mori\'s visual blend?',
    answer: 'Merging traditional Japanese Buddhist iconography with cyber-pop fantasy and gender play',
    distractors: [
      'Rejecting Japanese pop culture completely to revive austere monochrome Zen ink rocks',
      'Documenting real historical thirteenth-century samurai battles with unedited film',
      'Protesting digital photography by painting strictly in wet Renaissance lime plaster',
    ],
    rationale: 'Drawing on Kyoto\'s Pure Land Buddhist paradises, cosplay, anime, and digital compositing, Mori imagines a blissful technological afterlife while self-consciously interrogating idealized Japanese femininity in commercial media.',
    wrongReasons: [
      'Mori enthusiastically weaves pastel anime, sci-fi costuming, and digital graphics into Buddhist imagery rather than austere monochrome Zen.',
      'the glossy staged digital panorama depicts a futuristic lotus paradise rather than historical samurai warfare.',
      'Pure Land is a large-scale glass-mounted digital photographic print rather than wet-plaster wall fresco.',
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'In Pink Panther (1988), Jeff Koons hired skilled Italian porcelain artisans to cast a glossy pastel figurine of a Hollywood starlet embracing the cartoon Pink Panther. Why does this work trigger fierce contemporary debate?',
    answer: 'It deliberately blurs high museum art, kitsch commercial souvenirs, and market irony',
    distractors: [
      'It advocates abolishing commercial consumer culture through impoverished ragged burlap',
      'It was carved secretly by Koons alone out of rare prehistoric Chinese nephrite jade',
      'It revives solemn Counter-Reformation Catholic martyrdom altarpieces sincerely',
    ],
    rationale: 'As part of his Banality series, Koons outsourced luxury porcelain craft to elevate mass-market kitsch onto museum pedestals—provoking sharp debate over whether he critiques consumer banality or shamelessly celebrates art-market spectacle.',
    wrongReasons: [
      'gleaming glazed luxury porcelain embraces slick consumer kitsch directly rather than impoverished Arte Povera burlap.',
      'Koons commissioned specialized Italian ceramic workshops rather than carving prehistoric Chinese jade by hand.',
      'the playful, glossy pop-culture pairing of cartoon and pin-up diverges sharply from solemn Counter-Reformation martyrdom.',
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS7', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'In Kiki Smith\'s Lying with the Wolf (2001), a softly drawn nude woman lies calmly entwined with a massive dark wolf on crinkled Nepalese paper. How do feminist art historians interpret Smith\'s treatment of folklore and body?',
    answer: 'She reclaims female kinship with wild nature beyond passive fairytale victimhood',
    distractors: [
      'She depicts heroic male hunters slaying predatory forest beasts for royal trophies',
      'She uses slick computer graphics to advertise commercial outdoor camping apparel',
      'She replicates rigid academic marble anatomy rejecting expressive textured paper',
    ],
    rationale: 'Drawing on Saint Genevieve legends and Little Red Riding Hood, Smith uses fragile, skin-like handmade paper and tender intimacy to transform female-animal folklore from terrifying threat into serene empowerment.',
    wrongReasons: [
      'no violent male hunters appear; the woman rests peacefully beside the immense wolf in mutual calm.',
      'the work is hand-drawn in ink and pencil on tactile crinkled handmade paper rather than commercial digital graphics.',
      'Smith chose vulnerable textured handmade paper and fluid contour line to evoke living organic flesh rather than cold marble.',
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An unattributed contemporary installation fills a darkened room with floor-to-ceiling screens displaying slow-motion video of a solitary woman walking across a dry desert floor while archival news audio echoes softly around standing visitors. What curatorial shift characterizes this kind of global contemporary art?',
    answer: 'Time-based multisensory immersion turns the moving viewer into an active witness',
    distractors: [
      'Fixed small oil miniatures require solitary viewers to use magnifying glasses',
      'Permanent stone pedestals forbid ambient sound or moving light inside galleries',
      'Strict classical symmetry limits gallery media exclusively to marble sculpture',
    ],
    rationale: 'Like Bill Viola\'s The Crossing or Shirin Neshat\'s split-screen video installations, contemporary time-based environments choreograph space, sound, duration, and bodily presence so meaning unfolds dynamically around the spectator.',
    wrongReasons: [
      'room-scale synchronized projections envelop entire moving crowds rather than miniature magnifying-glass inspection.',
      'contemporary museum installations enthusiastically integrate ambient sound, darkness, and time-based projections.',
      'post-1980 global art embraces film, sound, digital media, and architectural space far beyond traditional carved marble.',
    ],
  },
  {
    unit: 10, topicId: '10.4', practiceId: 'APAHS8', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which pairing of Global Contemporary works best supports the argument that post-1980 artists deploy monumental architecture and site-specific intervention to reshape collective civic memory?',
    answer: 'Maya Lin\'s Vietnam Veterans Memorial and Doris Salcedo\'s Shibboleth floor fissure',
    distractors: [
      'Cindy Sherman\'s small gelatin-silver film stills and Jeff Koons\'s tabletop porcelain',
      'Wangechi Mutu\'s Mylar collage and Kiki Smith\'s drawing on handmade paper',
      'Jean-Michel Basquiat\'s acrylic triptych and Emily Kame Kngwarreye\'s canvas',
    ],
    rationale: 'Both Lin\'s sunken granite cut in Washington\'s National Mall and Salcedo\'s 548-foot fracture through Tate Modern\'s floor literally split physical ground to make repressed histories of war, grief, and racial borders unavoidable.',
    wrongReasons: [
      'small-scale staged photographs and tabletop porcelain figurines operate through intimate media critique rather than monumental ground-cutting intervention.',
      'two-dimensional works on Mylar and handmade paper engage body and folklore rather than monumental architectural fissure.',
      'wall-hung acrylic paintings operate within canvas painting traditions rather than excavating civic ground or museum concrete.',
    ],
  },
];

module.exports = { APAH_ITEMS_U7_U10 };
