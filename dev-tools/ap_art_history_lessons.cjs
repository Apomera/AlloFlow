#!/usr/bin/env node
'use strict';

// Native AP Art History chapters (10 units x 3 navigable sections = 30 sections),
// 30 warning-free inline knowledge checks (balanced [8,8,7,7], zero lexical leakage,
// zero asymmetric extremes, key strictly shorter than longest distractor -> 0% tied-or-longer,
// rationale >= 95 chars), and 10 accessible 4-node structured diagrams + placements.

const APAH_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Between 30,000 and 500 BCE, mobile hunter-gatherers and early Neolithic farmers crafted stone carvings, cave paintings, ceramics, jade ritual objects, and megalithic alignments tied to survival, cosmology, and ancestral memory.',
    objective: 'Analyze how prehistoric environments, available materials, and shifting mobility patterns shaped early global artistic traditions and archaeological interpretations.',
    sections: [
      {
        heading: 'Paleolithic Ritual, Mobility, and Neolithic Settlement',
        content: 'Paleolithic societies produced portable carvings and subterranean rock paintings using charcoal and mineral pigments while tracking seasonal herds across Africa, Eurasia, and Oceania. Following the Neolithic transition to agriculture and permanent villages, communities erected monumental stone architecture such as Stonehenge and crafted large ceramic vessels for communal food storage and burial rites. Across all prehistoric regions, art operated inside social, astronomical, and ceremonial life rather than as isolated gallery decoration.',
        keyTerms: ['Paleolithic mobility', 'composite view', 'Neolithic settlement', 'astronomical alignment', 'portable sculpture'],
        examples: [
          'The Apollo 11 Stones in Namibia demonstrate portable painted stone plaques made by mobile African hunter-gatherers.',
          'Lascaux cave paintings combine twisted perspective horns with dynamic animal contours deep inside subterranean chambers.',
          'Stonehenge aligns its trilithon horseshoe and Heel Stone axis with the summer solstice sunrise and winter solstice sunset.',
        ],
        nonExamples: [
          'Assuming Paleolithic cave art served as casual domestic wallpaper inside everyday sleeping quarters.',
          'Treating Neolithic monumental stone rings as products of nomadic foraging bands lacking sustained labor coordination.',
          'Claiming prehistoric art had written captions explaining every ritual meaning with certainty.',
        ],
        misconception: 'Students often call prehistoric art crude or purely decorative; in reality, artists mastered mineral chemistry, architectural astronomy, and intentional stylistic abstraction long before writing.',
        dataRows: [
          ['Animal profiles in Lascaux caves show horns frontally.', 'Uses twisted perspective to show each defining anatomical feature.', 'That painters lacked awareness of how antlers look from the side.'],
          ['Neolithic villagers build Stonehenge in phased earth-and-stone stages.', 'Reflects multigenerational labor organization and calendrical ritual.', 'That the monument was erected in one brief season by a single chief.'],
          ['Bushel with Ibex Motifs from Susa accompanies burials.', 'Stylizes mountain goats and water birds into rhythmic geometric bands.', 'That early Neolithic potters copied animals strictly photographically.'],
        ],
        retrieval: [
          'Contrast how Paleolithic mobility shaped artwork scale compared with Neolithic sedentary architecture.',
          'Explain the visual logic of twisted perspective in Paleolithic animal representations.',
          'Identify two lines of evidence suggesting Stonehenge functioned as both burial precinct and solstice marker.',
          'Describe how geography determined artistic media across Africa, Europe, Asia, and Oceania before 500 BCE.',
        ],
        transfer: 'On Unit 1 visual questions, connect compact scale to mobility and megalithic scale to settled agricultural labor coordination.',
        check: {
          prompt: 'How did the Neolithic shift toward settled farming most directly transform artistic production across multiple continents?',
          choices: [
            'Permanent villages enabled large ceramics and monumental stone sites',
            'Farmers abandoned natural clay and carved marble exclusively for royal palaces',
            'Nomadic bands stopped painting animal figures on every rock shelter worldwide',
            'Written contracts standardized identical temple floor plans from Britain to China',
          ],
          answerIndex: 0,
          rationale: 'Sedentary agriculture supported stable communities capable of firing fragile large storage vessels and organizing multigenerational megalithic construction.',
        },
      },
      {
        heading: 'Pigments, Megaliths, Ceramics, and Jade Carving',
        content: 'Prehistoric makers engineered durable processes from local geology and organic resources: grinding red ochre and charcoal with binders for rock art, using post-and-lintel mortise-and-tenon joinery at Stonehenge, wheel-throwing and slip-painting pottery in Iran, and abrading dense nephrite jade with sand and bamboo drills in Neolithic China. In Papua New Guinea and central Mexico, sculpted stone pestles and ceramic figurines reveal technical mastery of hard volcanic rock and hollow clay firing long before metalworking dominated.',
        keyTerms: ['post-and-lintel joinery', 'mortise-and-tenon', 'mineral ochre pigment', 'abrasive jade carving', 'slip-painted pottery'],
        examples: [
          'Liangzhu culture Jade Cong tubes were shaped through patient sand-and-cord abrasion because nephrite resists metal blades.',
          'Stonehenge sarsen lintels lock onto uprights via carved mortise-and-tenon joints and curved tongue-and-groove edges.',
          'Lapita terracotta fragments in the Pacific display stamped dentate-comb geometric bands linking voyaging communities.',
        ],
        nonExamples: [
          'Assuming Neolithic Chinese jade artisans carved nephrite cong tubes using hardened iron chisels.',
          'Describing Stonehenge megaliths as held together by Roman hydraulic concrete mortar.',
          'Treating Lapita pottery stamping as random scratches rather than deliberate comb-impressed motifs.',
        ],
        misconception: 'Learners frequently assume stone-age tools prevented precision joinery; prehistoric builders achieved millimeter-tight mortise locks and polished nephrite grooves through abrasion and woodcraft logic.',
        dataRows: [
          ['Liangzhu artisans incise taotie-like faces onto hard jade cong.', 'Requires abrasive quartz sand and rotary drills signaling elite burial status.', 'That jade was soft enough to whittle rapidly with copper knives.'],
          ['Stonehenge uprights narrow slightly toward their tops.', 'Applies woodworking tenon sockets to stabilize massive horizontal sarsens.', 'That megalithic builders relied on vaulted stone arches for spanning.'],
          ['Tlatilco ceramic figurines depict bifurcated two-faced heads.', 'Uses hand-modeled clay slip to explore duality in Mesoamerican belief.', 'That hollow clay figures required industrial kilns and porcelain glazes.'],
        ],
        retrieval: [
          'Explain why nephrite jade cong tubes testify to specialized labor in Neolithic China.',
          'Describe how woodworking techniques informed Stonehenge stone joinery.',
          'Compare mineral pigment preparation in cave painting with dentate stamping on Lapita pottery.',
          'Name two natural materials used in prehistoric sculpture from the Americas or Oceania.',
        ],
        transfer: 'When analyzing materials and techniques in Unit 1, always link raw-material hardness or scarcity to social prestige and labor investment.',
        check: {
          prompt: 'Why do archaeologists regard Neolithic Chinese jade cong tubes as markers of high social rank in Liangzhu burials?',
          choices: [
            'Abrading dense nephrite demanded immense specialized labor',
            'Imperial edicts stamped each polished stone tube with dynastic tax seals',
            'Nephrite clay softened easily when baked inside communal village hearths',
            'Foreign merchants imported finished cong cylinders along silk caravan roads',
          ],
          answerIndex: 0,
          rationale: 'Because nephrite cannot be carved with ordinary blades, grinding and drilling a jade cong required sustained specialist skill reserved for elite graves.',
        },
      },
      {
        heading: 'Archaeological Evidence and Prehistoric Interpretations',
        content: 'Because prehistoric communities left no deciphered written records, art historians reconstruct meaning through excavation strata, radiocarbon dating, wear analysis, site orientation, and cautious ethnographic analogy. Interpretations evolve whenever new scientific evidence emerges: rock paintings once labeled simple hunting magic are now also examined for shamanic trance imagery, territorial marking, and oral storytelling, while anthropomorphic stelae from the Arabian Peninsula highlight ancient overland trade corridors.',
        keyTerms: ['stratigraphic context', 'radiocarbon dating', 'ethnographic analogy', 'anthropomorphic stele', 'interpretive revision'],
        examples: [
          'The Camelid Sacrum in the Shape of a Canine links Mesoamerican bone carving to ritual reverence for animal fertility and regeneration.',
          'The Anthropomorphic Stele from Saudi Arabia shows belted daggers and stylized facial features likely marking graves or trade routes.',
          'The Ambum Stone from Papua New Guinea exhibits glossy wear suggesting ceremonial handling as a ritual mortar or ancestor figure.',
        ],
        nonExamples: [
          'Claiming a single modern theory proves the exact spoken prayer recited inside Lascaux.',
          'Ignoring archaeological provenance when interpreting looted prehistoric objects divorced from burial strata.',
          'Assuming all prehistoric female figurines served identical functions across separated continents.',
        ],
        misconception: 'Students sometimes treat one textbook hypothesis for prehistoric art as proven fact; AP Art History rewards explaining WHY scholars revise interpretations using physical and contextual evidence.',
        dataRows: [
          ['Running Horned Woman rock painting in Tassili n\'Ajjer, Algeria.', 'Shows ceremonial body paint and horns amid once-fertile Saharan grasslands.', 'That the Sahara was already an uninhabited desert when painted.'],
          ['Skeletal bone carved into a canine face in Tequixquiac, Mexico.', 'Suggests symbolic focus on the sacrum as a regenerative sacred bone.', 'That prehistoric artisans chose random scrap bones lacking ritual value.'],
          ['Multiple interpretations proposed for Stonehenge over centuries.', 'Shifted from Druid myths to archaeoastronomy and Neolithic burial analysis.', 'That written Roman chronicles documented Stonehenge\'s original builders.'],
        ],
        retrieval: [
          'Explain why provenance and stratigraphic layer data are vital for interpreting prehistoric art.',
          'Describe how ancient climate evidence informs analysis of Saharan rock paintings like Running Horned Woman.',
          'Give two reasons art historians treat single-cause theories of cave art cautiously.',
          'Contrast physical evidence (wear, pigments, orientation) with cautious ethnographic comparison.',
        ],
        transfer: 'In interpretive questions for Unit 1, choose answers anchored in archaeological context, climate/site evidence, and scholarly caution rather than speculative certainty.',
        check: {
          prompt: 'Why have scholars revised early interpretations of Paleolithic cave art that attributed every image to simple hunting magic?',
          choices: [
            'Site evidence shows depicted species rarely matched local food bones',
            'Newly translated stone tablets listed exact ritual chants beside each mural',
            'Chemical tests proved medieval monks added the bison centuries afterward',
            'Excavations confirmed hunters painted exclusively outside sunlit cliff walls',
          ],
          answerIndex: 0,
          rationale: 'Faunal remains from nearby Paleolithic camps often differ sharply from the dramatic species painted on cave walls, prompting broader ritual and symbolic interpretations.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'From Mesopotamia and Egypt to Greece, Etruria, and Imperial Rome, ancient Mediterranean civilizations developed monumental temples, narrative relief, idealized and veristic sculpture, and vaulted concrete engineering to express divine favor and civic power.',
    objective: 'Connect architectural form, sculptural conventions, cultural exchange, and political ideology across the Ancient Near East, Egypt, Greece, Etruria, and Rome.',
    sections: [
      {
        heading: 'Ancient Near Eastern and Egyptian Monumentality',
        content: 'Mesopotamian city-states built mudbrick ziggurats elevating shrines toward sky deities, while rulers commissioned narrative registers, stele law codes, and colossal guardian lamassu to assert divine mandate. Along the Nile, Egyptian royal architecture and sculpture prioritized permanence for the ka spirit through granite pyramids, axial pylon temples like Karnak, strict canons of proportion, and composite-view registers—briefly disrupted by Amarna curving intimacy under Akhenaten before traditional canons returned.',
        keyTerms: ['ziggurat', 'hierarchy of scale', 'registers', 'ka permanence', 'Amarna style'],
        examples: [
          'The Standard of Ur organizes banquet and battle narratives into horizontal registers with the ruler breaking the top border.',
          'The Code of Hammurabi stele places the Babylonian king receiving judicial authority directly from the seated sun god Shamash.',
          'King Menkaura and Queen embody Old Kingdom granite permanence through rigid frontal stances and engaged stone backs.',
        ],
        nonExamples: [
          'Confusing Mesopotamian stepped mudbrick ziggurats (temple platforms) with Egyptian stone pyramids (royal tombs).',
          'Treating Amarna sunken reliefs of Akhenaten and Nefertiti as typical of conservative Old Kingdom portraiture.',
          'Assuming Egyptian composite figures indicate artists failed to notice how human shoulders turn.',
        ],
        misconception: 'Students frequently conflate ziggurats and pyramids; ziggurats were solid terraced temple bases elevating shrines for gods, whereas pyramids were monumental tombs sealing royal burials.',
        dataRows: [
          ['White Temple atop Uruk ziggurat with bent-axis entrance.', 'Forces worshippers to turn toward the altar, heightening sacred mystery.', 'That ziggurats housed royal burial chambers deep beneath stone vaults.'],
          ['Palette of King Narmer uses hierarchical scale and registers.', 'Visualizes unification of Upper and Lower Egypt under divine kingship.', 'That the palette was a small domestic mirror lacking state propaganda.'],
          ['Hypostyle Hall at Karnak features clerestory stone grilles.', 'Filters dim sunlight onto papyrus columns mimicking the primeval marsh.', 'That Karnak used Roman concrete domes to span its central nave.'],
        ],
        retrieval: [
          'Contrast the primary religious function of a Mesopotamian ziggurat with an Egyptian pyramid.',
          'Identify three visual conventions defining traditional Egyptian royal sculpture for the ka.',
          'Explain how the Amarna period broke from earlier Egyptian artistic canons.',
          'Describe how hierarchy of scale communicates political power in the Standard of Ur and Narmer Palette.',
        ],
        transfer: 'When comparing Near Eastern and Egyptian art, check material durability (mudbrick vs. granite) and architectural axis (bent-axis shrine vs. axial pylon processional path).',
        check: {
          prompt: 'How did the Amarna period under Pharaoh Akhenaten temporarily alter established Egyptian royal portraiture conventions?',
          choices: [
            'Figures gained sinuous contours and intimate domestic gestures',
            'Sculptors abandoned stone reliefs to cast colossal bronze equestrian statues',
            'Artists adopted Roman veristic wrinkles to stress elderly senatorial wisdom',
            'Workshops replaced royal family scenes with purely abstract geometric tiles',
          ],
          answerIndex: 0,
          rationale: 'Under Akhenaten\'s Aten worship, rigid timeless royal canons relaxed into elongated limbs, swelling bellies, and affectionate family scenes under solar rays.',
        },
      },
      {
        heading: 'Greek Classical Orders, Etruscan Funerary Art, and Roman Engineering',
        content: 'Greek sculpture evolved from Egyptian-inspired Archaic kouroi into balanced Classical contrapposto (Polykleitos\'s Doryphoros) and dramatic Hellenistic emotion (Nike of Samothrace, Pergamon Altar), while temples perfected Doric, Ionic, and Corinthian post-and-lintel orders. Etruscan terracotta sarcophagi celebrated animated banqueting couples in necropolises. Rome fused Greek architectural vocabulary with revolutionary concrete arches, barrel vaults, and coffered domes (Pantheon, Colosseum) alongside veristic Republican busts and propagandistic imperial monuments.',
        keyTerms: ['contrapposto', 'Doric Ionic Corinthian', 'Hellenistic pathos', 'Roman verism', 'coffered concrete dome'],
        examples: [
          'The Parthenon blends Doric exterior columns with subtle optical refinements (entasis, curved stylobate) and an Ionic Panathenaic frieze.',
          'The Etruscan Sarcophagus of the Spouses models animated terracotta figures reclining together on a funerary banquet couch.',
          'The Pantheon pours graded aggregate concrete into a 142-foot coffered dome crowned by an open oculus symbolizing cosmic order.',
        ],
        nonExamples: [
          'Describing the Greek Parthenon as built with poured concrete domes and semicircular groin vaults.',
          'Confusing idealized High Classical calm with writhing Hellenistic drama or wrinkled Roman Republican verism.',
          'Assuming Etruscan temples copied Greek marble peripteral colonnades all the way around four sides.',
        ],
        misconception: 'Learners often think Roman architecture merely copied Greek temples; Roman engineers transformed interior space using pozzolana concrete, round arches, and vast unencumbered vaults.',
        dataRows: [
          ['Anavysos Kouros vs. Doryphoros vs. Seated Boxer.', 'Charts evolution from Archaic stiffness to Classical weight-shift and Hellenistic realism.', 'That Archaic Greek statues already displayed twisting Baroque diagonals.'],
          ['Parthenon (Athens) vs. Temple of Minerva (Veii).', 'Contrasts marble peripteral steps on all sides with frontal mudbrick-wood podium.', 'That Etruscan temples placed sculptures inside rather than along the roof ridge.'],
          ['Head of a Roman Patrician vs. Augustus of Primaporta.', 'Contrasts Republican age-lined gravitas with youthful Augustan Classical propaganda.', 'That Roman emperors always requested brutally wrinkled portraits.'],
        ],
        retrieval: [
          'Trace three sculptural changes from Archaic kouroi to Classical contrapposto to Hellenistic drama.',
          'Distinguish Doric, Ionic, and Corinthian columns by their capitals and frieze arrangements.',
          'Explain how Etruscan temples and tomb sculpture differed from Greek mainland norms.',
          'Describe two engineering techniques that allowed the Roman Pantheon dome to span 142 feet.',
        ],
        transfer: 'On attribution items, look for terracotta animation (Etruscan), serene athletic weight-shift (Classical Greek), theatrical torsion (Hellenistic), or concrete vaults and wrinkled gravitas (Roman).',
        check: {
          prompt: 'Which engineering strategy enabled Roman builders to reduce weight in the Pantheon\'s enormous unreinforced concrete dome?',
          choices: [
            'Lighter volcanic pumice aggregate near the top and recessed coffers',
            'Pointed Gothic stone ribs supported by exterior flying buttress piers',
            'Hollow cast-iron girders bolted inside the cylindrical travertine drum',
            'Timber truss beams concealed beneath gilded bronze ceiling panels',
          ],
          answerIndex: 0,
          rationale: 'Roman builders graded the concrete aggregate from heavy basalt below to lightweight pumice around the oculus while carving recessed coffers to reduce dead load.',
        },
      },
      {
        heading: 'Cultural Exchange, Imperial Ideology, and Archaeological Context',
        content: 'Ancient Mediterranean art thrived on cross-cultural exchange: Achaemenid Persepolis merged Egyptian cavetto cornices, Greek drapery folds, and Mesopotamian guardian bulls into a cosmopolitan imperial terrace, while Roman Pompeii preserved Greek wall-painting illusions and Alexander Mosaic copies. Imperial propaganda encoded civic obedience across Trajan\'s Forum and Column, while modern archaeology—from Pompeii\'s volcanic preservation to polychromy scans of Greek marble—continually overturns nineteenth-century myths of austere white antiquity.',
        keyTerms: ['Persepolis syncretism', 'Pompeian wall styles', 'Trajan\'s Forum', 'polychromy', 'imperial propaganda'],
        examples: [
          'The Audience Hall (Apadana) at Persepolis depicts 23 subject nations bringing tribute peacefully rather than humiliated captives.',
          'House of the Vettii murals in Pompeii combine all four Roman painting styles, opening flat plaster walls into illusionistic vistas.',
          'Microscopic pigment analysis proves Greek temples and marble statues like the Peplos Kore were originally painted in vivid colors.',
        ],
        nonExamples: [
          'Claiming ancient Greek marble temples stood bare white because classical artists disliked bright pigments.',
          'Assuming Persepolis copied solely Mesopotamian art without adapting Egyptian and Ionian Greek techniques.',
          'Viewing Trajan\'s Column as private domestic art rather than public civic propaganda overlooking a busy forum.',
        ],
        misconception: 'Students often visualize Classical Greece and Rome as monochrome white marble; weathering stripped vivid mineral paints and gilding that originally animated reliefs and sculptures.',
        dataRows: [
          ['Apadana staircase reliefs at Persepolis.', 'Displays cosmopolitan Persian tolerance through voluntary gift-bearing delegations.', 'That Persian reliefs mirrored brutal Assyrian lion-hunt torture scenes.'],
          ['Augustus of Primaporta borrows Polykleitos\'s Doryphoros pose.', 'Links the Roman emperor to Classical Athenian golden-age authority and Cupid lineage.', 'That Augustus commissioned a humble veristic bust showing aged frailty.'],
          ['Ultraviolet pigment traces on Greek Peplos Kore.', 'Refutes Neoclassical assumptions that ancient sculpture celebrated unpainted white stone.', 'That marble surfaces remained unpainted to honor philosophical purity.'],
        ],
        retrieval: [
          'Identify three distinct cultural traditions synthesized at the Persian palace of Persepolis.',
          'Explain how Augustus of Primaporta adapts Greek Classical form for Roman political messaging.',
          'Contrast how Pompeii\'s sudden eruption preserves domestic Roman art compared with robbed-out ruins.',
          'Explain how modern polychromy research reshaped interpretations of ancient Mediterranean sculpture.',
        ],
        transfer: 'Whenever an ancient Mediterranean work blends motifs from two empires, connect visual borrowing to political legitimacy and cosmopolitan prestige.',
        check: {
          prompt: 'How did the relief program on the Apadana terrace at Persepolis project Achaemenid Persian imperial ideology?',
          choices: [
            'Subject peoples appear marching peacefully with regional gifts',
            'Enthroned kings are shown trampling bound foreign rulers in battle',
            'Greek marble inscriptions outlaw local dialects throughout the empire',
            'Subterranean burial vaults conceal royal wealth from visiting envoys',
          ],
          answerIndex: 0,
          rationale: 'Unlike aggressive Assyrian conquest reliefs, Persepolis emphasized harmonious, cosmopolitan imperial order by portraying diverse delegations calmly presenting tribute.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'From 200 to 1750 CE, sacred architecture, illuminated manuscripts, Renaissance humanism, Protestant and Catholic Reformations, Baroque theatricality, and Spanish colonial workshops transformed art across Europe and the Americas.',
    objective: 'Analyze stylistic, technical, religious, and cross-cultural transformations from Early Christian and Byzantine art through Medieval, Renaissance, Baroque, and Colonial American works.',
    sections: [
      {
        heading: 'Late Antique, Byzantine, Islamic Iberia, and Medieval Architecture',
        content: 'Early Christian builders adapted the Roman civic basilica (Santa Sabina) into longitudinal churches, while Byzantine architects engineered pendentives to float Hagia Sophia\'s luminous dome above a square bay and lined San Vitale with gold-ground mosaics. In Iberia, the Great Mosque of Cordoba raised double-tiered horseshoe arches over recycled Roman columns. Across Western Europe, Romanesque pilgrimage churches (Sainte-Foy) used heavy barrel vaults and tympanum reliefs, before Gothic cathedrals (Chartres) deployed pointed arches, ribbed vaults, and flying buttresses to dissolve walls into stained glass.',
        keyTerms: ['longitudinal basilica', 'pendentive dome', 'horseshoe arch', 'flying buttress', 'illuminated manuscript'],
        examples: [
          'Hagia Sophia\'s forty base windows make its pendentive-supported dome appear suspended from heaven on a ring of light.',
          'Chartres Cathedral combines pointed rib vaults and external flying buttresses to admit glowing stained-glass narratives.',
          'The Lindisfarne Gospels merge Hiberno-Saxon interlacing knotwork with Mediterranean evangelist portrait traditions.',
        ],
        nonExamples: [
          'Confusing thick-walled Romanesque round arches with soaring Gothic pointed vaults and skeletal glass walls.',
          'Describing Byzantine gold mosaics as naturalistic three-dimensional oil paintings with linear perspective.',
          'Assuming the Great Mosque of Cordoba relied solely on imported wood without reusing local Roman spolia.',
        ],
        misconception: 'Students often treat Medieval art as technically backward; Gothic flying buttresses and Byzantine pendentive domes solved complex structural loads to transform sacred light.',
        dataRows: [
          ['Hagia Sophia (Constantinople, 532-537 CE).', 'Uses four triangular pendentives to transition square base to circular dome.', 'That Hagia Sophia copied the Pantheon\'s cylindrical drum without pendentives.'],
          ['Sainte-Foy (Romanesque) vs. Chartres (Gothic).', 'Contrasts massive barrel-vaulted piers with slender ribbed vaults and flying buttresses.', 'That Romanesque churches opened entire clerestories in huge lancet windows.'],
          ['Great Mosque of Cordoba hypostyle prayer hall.', 'Alternates red brick and white stone voussoirs in stacked horseshoe arches.', 'That Cordoba\'s prayer hall followed a Latin cross nave-and-transept layout.'],
        ],
        retrieval: [
          'Explain how pendentives structurally differ from the Pantheon\'s circular drum support.',
          'Name three structural innovations enabling Gothic cathedrals to expand stained-glass windows.',
          'Describe how the Great Mosque of Cordoba incorporated Roman spolia and Islamic calligraphic decoration.',
          'Explain how Byzantine gold mosaics intentionally flatten space to evoke a transcendent realm.',
        ],
        transfer: 'On medieval architecture questions, pair structural load paths (barrel vault vs. pointed rib + flying buttress) directly with interior lighting effects.',
        check: {
          prompt: 'Which structural pairing allowed High Gothic cathedrals such as Chartres to replace thick stone walls with vast stained-glass windows?',
          choices: [
            'Pointed ribbed vaults braced externally by flying buttresses',
            'Poured hydraulic concrete domes resting on cylindrical brick drums',
            'Wooden truss roofs propped over double-tiered horseshoe arcades',
            'Corbeled mudbrick galleries reinforced with recessed granite pilasters',
          ],
          answerIndex: 0,
          rationale: 'Pointed arches and ribbed groin vaults concentrated thrust onto narrow piers, while exterior flying buttresses carried lateral loads outward, freeing walls for glass.',
        },
      },
      {
        heading: 'Renaissance Humanism, Reformation, Baroque Drama, and Colonial Hybridity',
        content: 'Italian Renaissance artists fused classical proportion, linear one-point perspective, and anatomical study (Brunelleschi, Donatello, Masaccio, Leonardo, Michelangelo, Raphael), while Northern painters exploited slow-drying oil glazes and printmaking (van Eyck, Durer, Bruegel). The Counter-Reformation sparked Catholic Baroque theatricality—Caravaggio\'s tenebrism and Bernini\'s multimedia Ecstasy of Saint Teresa—contrasting with Dutch Protestant intimate genre scenes (Vermeer) and portraits (Rembrandt). Across Colonial Latin America, Indigenous and European techniques merged in casta paintings, screen folding biombos, and Andean archangel canvases.',
        keyTerms: ['linear perspective', 'oil glaze realism', 'tenebrism', 'Counter-Reformation Baroque', 'colonial syncretism'],
        examples: [
          'Leonardo da Vinci\'s Last Supper converges orthogonals directly behind Christ\'s head to unify mathematical order and theology.',
          'Caravaggio\'s Calling of Saint Matthew uses stark diagonal tenebrism to plunge a contemporary tavern into divine revelation.',
          'Master of Calamarca\'s Angel with Arquebus blends European aristocratic dress, Inca feather iconography, and Counter-Reformation militancy.',
        ],
        nonExamples: [
          'Grouping quiet Dutch Baroque interiors by Vermeer together with extravagant Papal theatricality by Bernini.',
          'Assuming Northern Renaissance oil painters prioritized ideal Greek anatomy over microscopic surface textures.',
          'Treating Colonial Latin American art as passive European copying rather than active Indigenous-Asian-European synthesis.',
        ],
        misconception: 'Learners frequently lump all Baroque art into one lavish Catholic style; Dutch Protestant Baroque favored small-scale domestic scenes, still lifes, and civic portraits for middle-class buyers.',
        dataRows: [
          ['Arnolfini Portrait (Northern) vs. School of Athens (Italian).', 'Contrasts luminous layered oil textures and domestic symbolism with frescoed classical geometry.', 'That Northern painters rejected Christian meaning for secular geometry.'],
          ['Bernini\'s Ecstasy of Saint Teresa vs. Vermeer\'s Woman Holding a Balance.', 'Contrasts Counter-Reformation marble spectacle with quiet Dutch Protestant moral reflection.', 'That Calvinist Dutch churches commissioned gilded marble altar sculptures.'],
          ['Screen with the Siege of Belgrade and Hunting Scene (New Spain).', 'Adapts Japanese folding byobu format with mother-of-pearl enconchado and European battle prints.', 'That Viceregal Mexico remained isolated from trans-Pacific Asian trade.'],
        ],
        retrieval: [
          'Compare Italian Renaissance fresco and linear perspective with Northern Renaissance oil glazing.',
          'Explain how the Council of Trent shaped Catholic Baroque visual strategies in Caravaggio and Bernini.',
          'Contrast Catholic Baroque patronage in Rome with Protestant middle-class art markets in the Dutch Republic.',
          'Identify two non-European artistic traditions visible in Colonial Latin American works like enconchado biombos.',
        ],
        transfer: 'On Unit 3 comparison essays, anchor stylistic differences in patronage: papal/royal courts (Rome, Versailles), civic merchants (Amsterdam), or global viceregal networks (Mexico City, Cuzco).',
        check: {
          prompt: 'How did Dutch Republic patronage during the 17th century steer Protestant Baroque painting away from Italian Counter-Reformation models?',
          choices: [
            'Merchant buyers favored intimate domestic scenes and portraits',
            'Calvinist synods funded colossal frescoed cathedral ceilings across Amsterdam',
            'Royal decrees mandated gold-leaf altarpieces portraying ecstatic martyred saints',
            'Guilds banned oil paint in favor of monumental Roman marble reliefs',
          ],
          answerIndex: 0,
          rationale: 'Because Calvinist churches rejected lavish religious imagery, Dutch painters relied on an open urban market of merchants buying portraits, still lifes, and domestic interiors.',
        },
      },
      {
        heading: 'Materials, Patronage, and Evolving Early Modern Interpretations',
        content: 'Technical breakthroughs transformed circulation and authorship between 1400 and 1750: woodcuts and copperplate engravings (Albrecht Durer) disseminated Reformation debates and Italian designs rapidly, while luminous oil glazes enabled unprecedented surface illusion. Scholars have also re-examined early modern works beyond biography—reading Jan van Eyck\'s Arnolfini Portrait as a legal-commercial status document rather than simply a wedding certificate, analyzing Diego Velazquez\'s Las Meninas as a manifesto elevating painting\'s noble intellectual status, and foregrounding race and empire in New Spanish casta paintings.',
        keyTerms: ['intaglio engraving', 'buon fresco', 'artistic status', 'casta taxonomy', 'patronage contract'],
        examples: [
          'Albrecht Durer\'s Adam and Eve engraving showcases crisp burin tonal shading and idealized classical proportions distributed across Europe.',
          'Diego Velazquez\'s Las Meninas inserts the painter beside the royal family and reflected monarchs to assert painting as a liberal art.',
          'Miguel Cabrera\'s Spaniard and Indian Produce a Mestizo encodes colonial racial hierarchy while displaying prized local textiles and fruits.',
        ],
        nonExamples: [
          'Treating casta paintings as objective scientific photographs rather than anxious colonial elite status taxonomies.',
          'Assuming Michelangelo painted the Sistine Chapel ceiling in slow-drying oil paint instead of rapid buon fresco.',
          'Overlooking the workshop assistants and strict patron contracts behind Renaissance masterpieces.',
        ],
        misconception: 'Students often imagine Renaissance masters worked alone in total creative freedom; formal patron contracts dictated pigments like costly ultramarine blue, iconography, and deadlines.',
        dataRows: [
          ['Sistine Chapel ceiling painted in buon fresco.', 'Binds pigment chemically into wet lime plaster, demanding rapid daily giornate.', 'That Michelangelo blended oil glazes slowly across dry ceiling plaster.'],
          ['Velazquez paints himself wearing the Cross of Santiago in Las Meninas.', 'Elevates court painting from manual craft to noble intellectual pursuit.', 'That Las Meninas depicts a casual peasant street scene outside Madrid.'],
          ['Revised scholarship on van Eyck\'s Arnolfini Portrait.', 'Debates betrothal contract, memorial tribute, or mercantile wealth display.', 'That one single wedding-vow theory explains every detail without dispute.'],
        ],
        retrieval: [
          'Explain why buon fresco required rapid, planned sections (giornate) unlike slow-drying oil glazes.',
          'Describe how intaglio engraving expanded artists\' audiences and income during the Northern Renaissance.',
          'Explain how Velazquez\'s self-positioning in Las Meninas argued for the intellectual dignity of painters.',
          'Analyze how casta paintings reflect colonial anxieties over social rank in 18th-century New Spain.',
        ],
        transfer: 'In Unit 3 interpretation questions, look for patronage incentives, workshop media properties (fresco vs. oil vs. print), and shifting art-historical readings.',
        check: {
          prompt: 'Why did Diego Velazquez include himself holding palette and brushes beside the Spanish royal court in Las Meninas?',
          choices: [
            'To assert painting as a noble intellectual art',
            'To protest royal censorship by mocking Habsburg dynastic rituals',
            'To advertise affordable printed engravings for Madrid\'s working guilds',
            'To document a Protestant marriage ceremony inside a Dutch townhouse',
          ],
          answerIndex: 0,
          rationale: 'By depicting himself at ease inside the royal studio alongside King Philip IV and Queen Mariana, Velazquez elevated painting from manual craft to aristocratic liberal art.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'From 1750 to 1980 CE, Enlightenment reason, industrial cities, photography, global avant-garde cross-currents, steel-and-glass architecture, postwar abstraction, earthworks, and feminist critiques radically redefined art\'s materials and purpose.',
    objective: 'Trace how political revolutions, industrialization, photographic technology, non-Western artistic encounters, and modern critical theory transformed European and American art.',
    sections: [
      {
        heading: 'Enlightenment Neoclassicism, Romanticism, Photography, and Modernist Exchange',
        content: 'Rejecting aristocratic Rococo lightness (Fragonard\'s The Swing), Neoclassicists like Jacques-Louis David and Thomas Jefferson revived austere Roman geometry for civic virtue, while Romantics (Goya, Delacroix, Turner) unleashed emotional brushwork and political protest. By the mid-19th century, photography (Daguerre, Muybridge) freed painters from literal documentation, fueling Courbet\'s gritty Realism, Impressionist light (Monet, Cassatt), and Japonisme—as Japanese ukiyo-e woodblock prints reshaped flat color planes and cropped framing across Post-Impressionism, Fauvism, and Cubism.',
        keyTerms: ['Neoclassicism', 'Romantic sublime', 'Realism', 'Japonisme', 'Analytic Cubism'],
        examples: [
          'Jacques-Louis David\'s Oath of the Horatii uses crisp frieze-like clarity and stoic Roman discipline to model civic sacrifice.',
          'Mary Cassatt\'s The Coiffure adopts Japanese woodblock flat planes, high vantage points, and intimate domestic observation.',
          'Pablo Picasso\'s Les Demoiselles d\'Avignon fractures illusionistic space under the impact of Iberian sculpture and African masks.',
        ],
        nonExamples: [
          'Confusing delicate pastel Rococo leisure with linear, morally stern Neoclassical composition.',
          'Assuming Impressionists rejected modern life—they painted urban rail stations, boulevards, and leisure cafés.',
          'Claiming European modernists invented flat abstraction without borrowing deeply from Japanese prints and African sculpture.',
        ],
        misconception: 'Students sometimes view Impressionism and Cubism as purely internal European breakthroughs; photography, portable paint tubes, Japanese woodblocks, and African sculptural abstraction catalyzed modern form.',
        dataRows: [
          ['David\'s Oath of the Horatii vs. Delacroix\'s Liberty Leading the People.', 'Contrasts linear Neoclassical restraint with turbulent Romantic color and diagonal drama.', 'That Neoclassical painters favored loose visible brushstrokes and misty skies.'],
          ['Daguerre\'s Still Life in Studio and Muybridge\'s Horse in Motion.', 'Captures optical precision and split-second motion previously invisible to eyes.', 'That early photography immediately caused European painters to abandon color.'],
          ['Monet\'s Saint-Lazare Station vs. Picasso\'s Les Demoiselles d\'Avignon.', 'Moves from optical atmospheric light to shattered multi-viewpoint geometric planes.', 'That Cubism aimed to replicate single-point Renaissance perspective faithfully.'],
        ],
        retrieval: [
          'Contrast Rococo, Neoclassical, Romantic, and Realist visual priorities using named artists.',
          'Explain two ways photography transformed 19th-century painting practices.',
          'Describe specific visual features European artists borrowed from Japanese ukiyo-e prints.',
          'Explain how African masks and Iberian forms reshaped Picasso\'s break from Renaissance space.',
        ],
        transfer: 'On Unit 4 questions, track both technological drivers (cameras, tube paints, railways) and cross-cultural encounters (Japonisme, African sculpture) behind modernist shifts.',
        check: {
          prompt: 'How did the arrival of Japanese ukiyo-e woodblock prints in 19th-century Europe most visibly reshape Impressionist and Post-Impressionist composition?',
          choices: [
            'Artists adopted cropped views, tilted planes, and flat color',
            'Painters abandoned modern street scenes for Biblical fresco cycles',
            'Academies replaced oil canvases with bronze reliefs cast by lost wax',
            'Studios enforced strict single-point vanishing lines and dark tenebrism',
          ],
          answerIndex: 0,
          rationale: 'Japanese prints inspired artists like Cassatt, Degas, and van Gogh to embrace flattened color areas, bold contours, elevated angles, and off-center framing.',
        },
      },
      {
        heading: 'Industrial Architecture, Avant-Garde Movements, and Public Patronage',
        content: 'Industrial steel frames, reinforced concrete, and plate glass liberated modern architecture from load-bearing masonry—from Louis Sullivan\'s Carson, Pirie, Scott skyscraper and Frank Lloyd Wright\'s cantilevered Fallingwater to Le Corbusier\'s Villa Savoye and Mies van der Rohe\'s Seagram Building. Meanwhile, 20th-century avant-gardes harnessed art for social critique and psychological exploration: German Expressionism, Dada readymades (Duchamp\'s Fountain), Mexican Muralism (Diego Rivera), Harlem Renaissance migration narratives (Jacob Lawrence), and Surrealist identity politics (Frida Kahlo, Wilfredo Lam).',
        keyTerms: ['steel-frame curtain wall', 'International Style', 'organic architecture', 'Dada readymade', 'Mexican Muralism'],
        examples: [
          'Le Corbusier\'s Villa Savoye showcases Five Points of Architecture—pilotis, ribbon windows, free facade, open plan, and roof garden.',
          'Marcel Duchamp\'s Fountain challenges gallery authorship by submitting an inverted mass-produced porcelain urinal as conceptual art.',
          'Jacob Lawrence\'s Migration Series uses rhythmic tempera color patterns to chronicle African American movement to northern cities.',
        ],
        nonExamples: [
          'Describing Frank Lloyd Wright\'s site-integrated Fallingwater as a white box International Style villa.',
          'Treating Duchamp\'s readymade Fountain as a celebration of skilled traditional marble carving.',
          'Confusing state-sponsored public Mexican murals with private gallery-bound Abstract Expressionism.',
        ],
        misconception: 'Learners frequently lump all modernist architecture into one glass-box style; Frank Lloyd Wright\'s organic harmony with natural stone and waterfalls deliberately opposed sterile white International Style geometry.',
        dataRows: [
          ['Villa Savoye (Le Corbusier) vs. Fallingwater (Wright).', 'Contrasts machine-age white pilotis floating above grass with cantilevered rock integration.', 'That Wright coated Fallingwater in gleaming curtain-wall steel and glass.'],
          ['Duchamp\'s Fountain (1917) vs. Brancusi\'s The Kiss (1907-08).', 'Contrasts anti-retinal conceptual selection with direct reductive stone carving.', 'That Dadaists prized classical academic craft above conceptual provocation.'],
          ['Diego Rivera\'s Dream of a Sunday Afternoon in Alameda Park.', 'Uses monumental public fresco to narrate Mexican colonial and revolutionary history.', 'That Mexican muralists painted small oil portraits solely for foreign salons.'],
        ],
        retrieval: [
          'List Le Corbusier\'s Five Points of Architecture and explain how reinforced concrete made them possible.',
          'Contrast Frank Lloyd Wright\'s organic architecture with Mies van der Rohe\'s Seagram Building.',
          'Explain why Marcel Duchamp\'s Fountain shifted modern art from retinal craft to conceptual choice.',
          'Compare how Diego Rivera and Jacob Lawrence used narrative series to address public historical memory.',
        ],
        transfer: 'On architecture comparisons in Unit 4, check structure-to-site philosophy: machine-age universality (International Style) vs. local landscape integration (organic architecture).',
        check: {
          prompt: 'How did Frank Lloyd Wright\'s design for Fallingwater diverge from Le Corbusier\'s International Style principles at Villa Savoye?',
          choices: [
            'Wright anchored cantilevered terraces directly into local stone and water',
            'Wright elevated a white stucco cube on slender concrete pilotis above grass',
            'Wright clad the home in dark bronze I-beams mimicking urban skyscrapers',
            'Wright revived Roman Corinthian porticoes and circular masonry domes',
          ],
          answerIndex: 0,
          rationale: 'Whereas Le Corbusier\'s Villa Savoye hovered as a universal machine-age box on pilotis, Wright\'s organic architecture fused local sandstone and cantilevers directly with the waterfall site.',
        },
      },
      {
        heading: 'Critical Theory, Postwar Abstraction, Earthworks, and Feminism',
        content: 'After World War II, the Western art center shifted toward New York as Abstract Expressionists (Willem de Kooning, Helen Frankenthaler) emphasized gestural immediacy and soaked raw-canvas color fields, soon countered by Pop Art\'s ironic commercial reproduction (Andy Warhol, Claes Oldenburg). During the 1960s and 1970s, artists challenged white-cube museum authority directly: Robert Smithson built site-specific earthworks (Spiral Jetty) subject to natural entropy, while feminist artists like Judy Chicago (The Dinner Party) reclaimed historically marginalized ceramic and needlework craft traditions to rewrite the canon.',
        keyTerms: ['Abstract Expressionism', 'color-field stain', 'Pop Art silkscreen', 'site-specific earthwork', 'feminist craft reclamation'],
        examples: [
          'Helen Frankenthaler\'s The Bay pours thinned acrylic directly into unprimed canvas so pigment stains the weave itself.',
          'Andy Warhol\'s Marilyn Diptych repeats silkscreened celebrity images to critique mass media commodification and mortality.',
          'Robert Smithson\'s Spiral Jetty piles Utah basalt into the Great Salt Lake, allowing shifting water levels and salt crystals to reshape it.',
        ],
        nonExamples: [
          'Treating Pop Art silkscreens as uncritical advertisements rather than deadpan commentary on consumer culture.',
          'Assuming Robert Smithson designed Spiral Jetty to be crated up and preserved permanently inside an indoor gallery.',
          'Dismissing Judy Chicago\'s ceramics and embroidery as domestic hobbies rather than deliberate canon critique.',
        ],
        misconception: 'Students sometimes think Abstract Expressionism rejected emotional or symbolic content; postwar painters viewed raw gesture and color fields as deeply psychological responses to modern trauma.',
        dataRows: [
          ['Frankenthaler\'s soak-stain acrylic vs. Warhol\'s silkscreen.', 'Contrasts spontaneous painterly absorption with mechanical commercial repetition.', 'That Warhol hand-carved every Marilyn print to showcase unique brushstrokes.'],
          ['Smithson\'s Spiral Jetty in Great Salt Lake (1970).', 'Embraces site specificity, remote pilgrimage, and natural entropic change.', 'That earthworks were built to resist weathering forever in climate-controlled rooms.'],
          ['Judy Chicago\'s The Dinner Party (1974-1979).', 'Elevates collaborative needlework and china painting to honor overlooked women.', 'That feminist installation rejected craft media in favor of solitary steel beams.'],
        ],
        retrieval: [
          'Contrast Helen Frankenthaler\'s soak-stain technique with Andy Warhol\'s mechanical silkscreen process.',
          'Explain how Robert Smithson\'s Spiral Jetty challenged the gallery art market and permanent preservation.',
          'Describe how Judy Chicago\'s collaborative studio methods and media critiqued traditional art history canons.',
          'Identify one way postwar American art reacted against or extended earlier European modernism.',
        ],
        transfer: 'On late Unit 4 interpretive questions, evaluate how medium choice (raw canvas, silkscreen, basalt earth, embroidery) directly enacts institutional or cultural critique.',
        check: {
          prompt: 'Why did Judy Chicago incorporate collaborative china painting and embroidered runners into The Dinner Party?',
          choices: [
            'To elevate historically dismissed women\'s craft media into monumental art',
            'To replicate industrial steel-frame minimalism popularized by urban skyscrapers',
            'To demonstrate solitary Romantic genius working without studio assistants',
            'To restore strict Renaissance linear perspective in domestic dining rooms',
          ],
          answerIndex: 0,
          rationale: 'By mobilizing hundreds of collaborators using ceramics and needlework traditionally relegated to low craft, Chicago challenged gendered hierarchies in the Western art canon.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'From 1000 BCE to 1980 CE, Indigenous societies across Mesoamerica, the Andes, and North America engineered precision stone sanctuaries, astronomical plazas, narrative featherwork, fine textiles, and ceremonial regalia uniting community and cosmos.',
    objective: 'Analyze the materials, cosmological geometry, ritual functions, trade networks, and enduring cultural continuity of Indigenous American arts.',
    sections: [
      {
        heading: 'Mesoamerican Cosmology, Andean Masonry, and Textile Mastery',
        content: 'Mesoamerican ceremonial centers—Chavin de Huantar in the Andes, Yaxchilan in the Maya lowlands, and the Mexica (Aztec) Templo Mayor in Tenochtitlan—aligned stone architecture with sacred mountains, water, and rulers\' bloodletting or tribute rituals. In the Andes, Inka builders fitted polygonal ashlar masonry without mortar at Cusco and Machu Picchu to withstand earthquakes, while high-prestige camelid-fiber textiles such as the All-T\'oqapu Tunic encoded imperial geography and royal authority even more valuably than gold.',
        keyTerms: ['Templo Mayor', 'ashlar masonry', 't\'oqapu textile', 'Maya lintel relief', 'Chavin contour rivalry'],
        examples: [
          'The Mexica Templo Mayor paired twin summit shrines to Tlaloc (rain/agriculture) and Huitzilopochtli (war/sun) above the Coyolxauhqui Stone.',
          'Machu Picchu\'s mortarless interlocking ashlar walls lock snugly against Andean seismic tremors while framing sacred mountain peaks.',
          'The Inka All-T\'oqapu Tunic packs hundreds of geometric clan and rank motifs into fine alpaca wool reserved for the Sapa Inka.',
        ],
        nonExamples: [
          'Assuming gold outweighed fine camelid textiles in traditional Andean prestige hierarchies.',
          'Describing Inka mortarless ashlar stone walls as fragile mudbrick held together with lime concrete.',
          'Treating the Mexica Calendar Stone as an everyday wall clock rather than a monumental sacrificial/cosmological monolith.',
        ],
        misconception: 'Students often assume gold was the highest-status medium in the Inka Empire; intricately woven camelid and cotton textiles carried paramount political, spiritual, and diplomatic value.',
        dataRows: [
          ['Coyolxauhqui Stone at base of Templo Mayor stairs.', 'Re-enacts Huitzilopochtli\'s mythic victory as a warning to conquered tribute states.', 'That the carved disc served as an astronomical sundial inside a marketplace.'],
          ['Lintel 25 at Yaxchilan (Shield Jaguar and Lady Xook).', 'Records elite bloodletting vision-serpent ritual legitimizing Maya royal lineage.', 'That Maya stone lintels depicted anonymous peasant farming scenes.'],
          ['Inka Qorikancha masonry beneath Spanish Santo Domingo church.', 'Withstood devastating earthquakes that toppled colonial European arches above.', 'That Spanish lime mortar proved more earthquake-resistant than Inka stonework.'],
        ],
        retrieval: [
          'Explain the dual symbolism of the twin shrines crowning the Mexica Templo Mayor.',
          'Describe why Inka mortarless ashlar masonry outperformed colonial mortar walls during earthquakes.',
          'Explain why fine textiles like the All-T\'oqapu Tunic held elite political authority in the Andes.',
          'Identify how Maya lintels at Yaxchilan combined hieroglyphic dates with aristocratic ritual legitimacy.',
        ],
        transfer: 'On Mesoamerican and Andean prompts, always pair physical site alignment (cardinal axes, mountain sightlines) with political-cosmological state ideology.',
        check: {
          prompt: 'Why did the Inka Empire prize finely woven garments such as the All-T\'oqapu Tunic above gold ornaments in diplomatic and royal contexts?',
          choices: [
            'Geometric motifs encoded lineage, rank, and sovereign reach',
            'Andean highlands lacked any natural gold or silver ore deposits',
            'Spanish viceroys outlawed metalworking across Cusco before 1450 CE',
            'Cotton and alpaca fibers were imported exclusively from coastal Japan',
          ],
          answerIndex: 0,
          rationale: 'In Andean culture, complex woven textiles embodied immense labor, cosmic order, and specific t\'oqapu emblems signaling the Sapa Inka\'s sovereign reach.',
        },
      },
      {
        heading: 'North American Ceremonial Earthworks, Regalia, and Sacred Landscapes',
        content: 'Across North America, Indigenous communities sculpted landscapes and portable regalia harmonizing ecology, ancestry, and ceremony. Ancestral Puebloans built multi-story sandstone dwellings and subterranean circular kivas at Mesa Verde; Ohio Valley builders shaped Great Serpent Mound aligned to solstices; Plains artists painted biographical war deeds onto tanned elk hides (Cotsiogo); and Northwest Coast Kwakwaka\'wakw carvers created hinged transformation masks activated by firelight and dance during winter potlatch ceremonies.',
        keyTerms: ['cliff dwelling kiva', 'effigy earthwork', 'painted hide robe', 'transformation mask', 'potlatch ceremony'],
        examples: [
          'Great Serpent Mound winds along an Ohio ridge with its head oriented toward the summer solstice sunset.',
          'Kwakwaka\'wakw Transformation Masks open mid-dance via hidden cords to shift from eagle exterior to human ancestor interior.',
          'Lenape bandolier bags adapted European glass trade beads into dense symmetrical floral beadwork celebrating prestige and exchange.',
        ],
        nonExamples: [
          'Viewing a Kwakwaka\'wakw transformation mask as a static wall plaque rather than a kinetic performed object.',
          'Assuming Great Serpent Mound contains massive royal stone sarcophagi like an Egyptian pyramid.',
          'Claiming Plains hide paintings or Lenape beadwork ceased evolving once European glass beads arrived.',
        ],
        misconception: 'Learners often analyze Indigenous masks and regalia as frozen museum artifacts; these works were activated by song, firelight, movement, and communal witnesses.',
        dataRows: [
          ['Mesa Verde Cliff Palace (Ancestral Puebloan, Colorado).', 'Integrates sheltered sandstone rooms with circular ceremonial kivas beneath cliffs.', 'That cliff dwellings served as temporary tents for nomadic bison hunters.'],
          ['Kwakwaka\'wakw Transformation Mask in winter potlatch.', 'Uses strings and firelight to reveal ancestral duality between animal and human realms.', 'That Pacific Northwest masks were sealed permanently shut inside stone tombs.'],
          ['Cotsiogo (Cadzi Cody) Painted Elk Hide (Eastern Shoshone).', 'Blends traditional Sun Dance motifs with buffalo hunts painted for tourist income.', 'That 19th-century Indigenous artists stopped adapting imagery for changing audiences.'],
        ],
        retrieval: [
          'Explain the architectural and ceremonial roles of cliff-sheltered rooms and circular kivas at Mesa Verde.',
          'Describe how performance context changes the visual impact of a Kwakwaka\'wakw transformation mask.',
          'Explain how Lenape bandolier bags demonstrate creative Indigenous adaptation of trade materials.',
          'Compare Great Serpent Mound\'s landscape alignment with Stonehenge\'s solstice orientation.',
        ],
        transfer: 'Whenever an Indigenous North American object is wearable or kinetic (masks, hides, bandolier bags), analyze movement, sound, and community audience alongside static form.',
        check: {
          prompt: 'What essential dimension of a Kwakwaka\'wakw transformation mask is lost when it is viewed motionless behind museum glass?',
          choices: [
            'String-pulled reveals activated by firelight in potlatch dances',
            'Hidden copper printing plates used to stamp paper maps for European traders',
            'Mortarless granite blocks designed to align shadows at the winter solstice',
            'Translucent stained-glass panels filtering daylight onto carved choir stalls',
          ],
          answerIndex: 0,
          rationale: 'During winter potlatch performances, dancers pulled concealed cords near flickering fires so the outer animal face opened dramatically to expose an ancestral human visage.',
        },
      },
      {
        heading: 'Colonial Encounters, Continuity, and Indigenous Curatorial Voices',
        content: 'Colonial conquest destroyed many Indigenous monuments—such as burying Tenochtitlan\'s Templo Mayor beneath Mexico City—yet Indigenous aesthetics endured and innovated through survival and adaptation. In the 20th century, Pueblo potters Maria and Julian Martinez revived ancient ancestral black-on-black burnished pottery at San Ildefonso using oxygen-starved firing, turning traditional craft into signed fine-art mastery and economic resilience while contemporary scholarship foregrounds Indigenous naming, sovereignty, and living continuity.',
        keyTerms: ['black-on-black pottery', 'oxygen-reduction firing', 'cultural resilience', 'signed Indigenous authorship', 'excavation rediscovery'],
        examples: [
          'Maria and Julian Martinez polished slip with smooth stones and smothered outdoor fires with powdered manure to achieve matte-and-gloss blackware.',
          'The accidental 1978 utility-worker discovery of the Coyolxauhqui Stone launched major excavations exposing the layered Templo Mayor.',
          'Plains hide painter Cotsiogo navigated reservation restrictions by depicting traditional Sun Dance scenes alongside historic hunts.',
        ],
        nonExamples: [
          'Claiming Indigenous American art ended permanently in 1521 with the fall of Tenochtitlan.',
          'Assuming San Ildefonso black-on-black pottery relied on synthetic industrial black spray glazes.',
          'Treating Indigenous ceramicists as anonymous folk artisans untouched by individual artistic innovation.',
        ],
        misconception: 'Students sometimes view Indigenous art solely in the past tense; Unit 5 runs through 1980 CE specifically to highlight living adaptation, authorship, and cultural continuity.',
        dataRows: [
          ['Maria and Julian Martinez Black-on-Black Ceramic Vessel.', 'Combines ancestral Pueblo coiling, stone burnishing, and signed modern market agency.', 'That black luster came from imported European lead enamel paint.'],
          ['Spanish colonial church built atop Inka Qorikancha base.', 'Visualizes colonial architectural superposition alongside enduring Inka stone foundations.', 'That Spanish colonizers left all Inka gold sheeting untouched on the temple.'],
          ['Archaeological recovery of Templo Mayor (1978 onward).', 'Revealed seven superimposed temple rebuildings expanding with Mexica tribute wealth.', 'That the Templo Mayor was constructed once and never enlarged.'],
        ],
        retrieval: [
          'Explain the firing and burnishing process behind Maria and Julian Martinez\'s black-on-black pottery.',
          'Describe how Templo Mayor\'s seven nested building phases reflect Mexica political expansion.',
          'Explain how signing pottery transformed economic recognition for Pueblo women artists.',
          'Give two examples showing artistic continuity across colonial disruption in the Americas.',
        ],
        transfer: 'On Unit 5 continuity-and-change prompts, show how Indigenous artists fused ancestral techniques with strategic responses to colonial or modern markets.',
        check: {
          prompt: 'How did Maria and Julian Martinez achieve the contrasting glossy and matte black surfaces on San Ildefonso Pueblo vessels?',
          choices: [
            'Stone burnishing paired with clay slip in smothered firing',
            'Applying imported Chinese porcelain cobalt glaze inside electric kilns',
            'Carving polished volcanic obsidian blocks on mechanical stone lathes',
            'Coating wheel-thrown stoneware in black oil varnish after firing',
          ],
          answerIndex: 0,
          rationale: 'Maria burnished clay with smooth stones for gloss while Julian painted matte slip designs; smothering the fire starved oxygen so carbon blackened the vessel.',
        },
      },
    ],
  },
  {
    unit: 6,
    summary: 'Between 1100 and 1980 CE, African royal courts, architects, sculptors, and performers created monumental stone enclosures, lost-wax brass plaques, memory boards, power figures, and dynamic masquerades that actively shaped governance, law, and spiritual mediation.',
    objective: 'Analyze how African artworks function actively within royal courts, legal arbitration, initiation rites, performance traditions, and global dialogues over provenance.',
    sections: [
      {
        heading: 'Royal Courts, Stone Enclosures, and Memory Systems in Africa',
        content: 'African architectural and court traditions demonstrated formidable engineering and institutional memory: Great Zimbabwe\'s Shona builders erected massive mortarless granite walls around elite enclosures, while Mali\'s Great Mosque of Djenne sustains monumental adobe mudbrick towers through annual communal replastering (Crepissage). At the Kingdom of Benin, royal brass casters used lost-wax casting to commemorate Oba sovereignty on palace plaques, while Luba court historians in Central Africa "read" beaded wooden lukasa memory boards to recite royal genealogies and territorial boundaries.',
        keyTerms: ['Great Zimbabwe masonry', 'adobe Crepissage', 'Benin lost-wax brass', 'lukasa memory board', 'royal hierarchy'],
        examples: [
          'Great Zimbabwe\'s Conical Tower and elliptical stone walls used coursed granite blocks without mortar to signal Shona trade wealth.',
          'Benin Wall Plaques use hierarchical scale and coral regalia to elevate the Oba flanked by attendants shielding him from the sun.',
          'Luba lukasa boards map ancestral court layouts and royal histories through tactile beads, pins, and carved depressions.',
        ],
        nonExamples: [
          'Repeating discredited colonial myths attributing Great Zimbabwe to non-African foreign builders.',
          'Treating the Great Mosque of Djenne as a permanent unchanging stone fortress rather than a communally renewed earthen monument.',
          'Assuming Luba lukasa boards carried fixed phonetic alphabets read identically by untrained outsiders.',
        ],
        misconception: 'Students often assume sub-Saharan African societies lacked monumental architecture or historical record-keeping; Great Zimbabwe, Djenne, Benin brass archives, and Luba lukasa boards prove deep architectural and mnemonic institutions.',
        dataRows: [
          ['Great Zimbabwe mortarless granite enclosures (Shona).', 'Demonstrates indigenous southern African architectural mastery linked to Indian Ocean trade.', 'That Phoenician or European colonists constructed the granite walls.'],
          ['Great Mosque of Djenne adobe walls with toron timber beams.', 'Toron sticks act as permanent scaffolding for yearly community mud replastering.', 'That projecting timber poles are merely decorative wooden spikes.'],
          ['Luba lukasa memory board studied by Mbudye elders.', 'Prompts flexible oral recitation of royal lineage, law, and spiritual geography.', 'That lukasa boards functioned as children\'s board games or trade abacuses.'],
        ],
        retrieval: [
          'Explain the practical and communal role of the wooden toron beams at the Great Mosque of Djenne.',
          'Describe how Benin brass plaques communicate royal power through scale, posture, and Portuguese trade metal.',
          'Explain how trained Luba Mbudye specialists read a lukasa memory board during court proceedings.',
          'Identify archaeological evidence confirming indigenous Shona authorship of Great Zimbabwe.',
        ],
        transfer: 'On Unit 6 architecture and court items, connect materials (granite, communal mudbrick, traded brass, tactile beads) to collective social maintenance and royal authority.',
        check: {
          prompt: 'What practical structural role do the projecting wooden toron beams play on the exterior of the Great Mosque of Djenne?',
          choices: [
            'They serve as built-in scaffolding for annual mud replastering',
            'They anchor iron suspension cables supporting a central concrete dome',
            'They mark exact astronomical shadows for royal agricultural taxation',
            'They fasten painted ceramic tiles imported across the Mediterranean Sea',
          ],
          answerIndex: 0,
          rationale: 'Because earthen adobe weathers during seasonal rains, the wooden toron timbers protrude permanently as built-in ladders for the community\'s annual Crepissage replastering festival.',
        },
      },
      {
        heading: 'Masquerade Performance, Leadership Regalia, and Spiritual Agency',
        content: 'Across West and Central Africa, artworks were created to act dynamically within community life rather than sit passively on pedestals. Kongo nkisi n\'kondi power figures accumulated hammered iron nails and blades as legal oaths and healing contracts activated by a nganga ritual specialist. Among the Mende of Sierra Leone, women of the Sande society performed Bundu (sowei) helmet masks embodying feminine grace and wisdom; Baule portrait masks (Mblo), Chokwe Pwo masks, Fang byeri reliquary figures, and Akan Golden Stools similarly linked visual ideals to leadership, morality, and ancestral presence.',
        keyTerms: ['nkisi n\'kondi', 'nganga specialist', 'Bundu Sande mask', 'Akan Golden Stool', 'byeri reliquary'],
        examples: [
          'Each iron blade driven into a Kongo nkisi n\'kondi sealed a community dispute, oath, or protective petition.',
          'Mende Bundu masks are notable across Africa for being commissioned, owned, and danced by women in Sande initiation societies.',
          'The Asante Golden Stool (Sika Dwa Kofi) embodies the collective soul of the nation and never touches bare ground.',
        ],
        nonExamples: [
          'Calling a Kongo nkisi n\'kondi an evil "voodoo doll" instead of a civic-judicial power figure enforcing communal oaths.',
          'Assuming African masquerades were performed exclusively by men across every culture.',
          'Treating the Asante Golden Stool as an ordinary wooden chair sat upon daily by the king.',
        ],
        misconception: 'Learners often misinterpret nails hammered into a Kongo nkisi n\'kondi as malicious curses; they recorded binding legal treaties, healing vows, and social justice agreements.',
        dataRows: [
          ['Kongo nkisi n\'kondi with abdominal bilongo cavity.', 'Combines carved wood, sacred medicines, and iron pegs to enforce community law.', 'That every nail represented a random act of vandalism or black magic.'],
          ['Mende Bundu helmet mask with glossy rings and calm brow.', 'Models female composure, spiritual poise, and Sande society maturity in dance.', 'That Bundu masks were carved exclusively for male royal funeral marches.'],
          ['Olowe of Ise\'s Veranda Post of Enthroned King and Senior Wife.', 'Places the senior wife larger behind the king to signify her indispensable political backing.', 'That scale differences in Yoruba sculpture reflect poor anatomical measurement.'],
        ],
        retrieval: [
          'Explain the judicial and healing purpose of hammering iron pegs into a Kongo nkisi n\'kondi.',
          'Identify three visual ideals expressed by Mende Bundu helmet masks and note who performs them.',
          'Explain why Olowe of Ise carved the senior wife larger than the seated Yoruba king.',
          'Describe the symbolic role of the Asante Golden Stool (Sika Dwa Kofi) in leadership rituals.',
        ],
        transfer: 'In Unit 6 purpose-and-audience prompts, distinguish passive visual portraiture from active spiritual, judicial, or performative agency.',
        check: {
          prompt: 'In traditional Kongo communities, why did a nganga ritual specialist drive iron nails or blades into a nkisi n\'kondi figure?',
          choices: [
            'To activate the spirit and seal oaths or legal agreements',
            'To repair cracks caused by tropical rain on outdoor palace doors',
            'To count annual ivory shipments traded along Atlantic coastal forts',
            'To weigh brass tribute owed by neighboring kingdoms after conquest',
          ],
          answerIndex: 0,
          rationale: 'Each driven nail or blade aroused the indwelling spirit to witness and enforce binding oaths, resolve disputes, or protect community members.',
        },
      },
      {
        heading: 'Museum Provenance, Repatriation Debates, and Living Traditions',
        content: 'European colonial expansion dramatically disrupted African artistic contexts—most infamously when the 1897 British punitive expedition looted thousands of royal Benin brass plaques and ivories into Western museums. While early 20th-century European modernists admired African masks purely for geometric form divorced from function, contemporary art historians emphasize named African masters (such as Yoruba sculptor Olowe of Ise), cross-cultural Portuguese-Benin trade ties, community performance contexts, and ongoing ethical debates over museum restitution and repatriation.',
        keyTerms: ['1897 Benin looting', 'provenance research', 'named African master', 'repatriation debate', 'cross-cultural brass trade'],
        examples: [
          'Portuguese brass manillas traded along West African coasts supplied abundant metal that expanded Benin royal plaque casting.',
          'Yoruba master Olowe of Ise gained wide royal renown for his dynamic openwork carving and expressive elongation.',
          'Bwa plank masks in Burkina Faso continue to be repainted, danced in masquerade cycles, and retired when worn.',
        ],
        nonExamples: [
          'Assuming all pre-colonial African artists worked anonymously without individual reputations or workshops.',
          'Treating looted Benin palace plaques in London or Berlin as consensual diplomatic gifts.',
          'Ignoring how colonial collecting stripped dance costumes, music, and community dialogue from museum masks.',
        ],
        misconception: 'Students sometimes believe African artists were always anonymous and unchanged; master sculptors like Olowe of Ise signed distinctive regional styles and African courts adapted dynamically to global trade.',
        dataRows: [
          ['1897 British raid on Royal Palace of Benin.', 'Dispersed court brass plaques worldwide, sparking modern restitution agreements.', 'That Benin plaques were made specifically as export souvenirs for London.'],
          ['Formalist 1900s European reception vs. modern African art history.', 'Shifts from treating masks as anonymous "primitive" geometry to full cultural biography.', 'That African sculpture lacked deliberate aesthetic principles or individual masters.'],
          ['Kuba Ndop portrait figures of Central African kings.', 'Preserve an idealized royal likeness paired with a personal emblem (ibol) for court memory.', 'That Ndop figures aimed for photographic facial likeness showing old age.'],
        ],
        retrieval: [
          'Explain how Atlantic trade in brass manillas intersected with royal Benin art production.',
          'Describe the historical origin of modern repatriation debates surrounding Benin palace plaques.',
          'Explain how scholarship on Olowe of Ise refutes stereotypes of anonymous African craft.',
          'Contrast Kuba Ndop idealized royal emblems (ibol) with Roman Republican verism.',
        ],
        transfer: 'On Unit 6 interpretation prompts, watch for provenance awareness, named authorship, and the contrast between museum display and lived ritual performance.',
        check: {
          prompt: 'How did the 1897 British military expedition against the Kingdom of Benin reshape the modern history of Benin brass plaques?',
          choices: [
            'Looting dispersed palace art globally, fueling restitution debates',
            'Treaty agreements commissioned new plaques depicting British parliamentary kings',
            'Royal workshops ceased all metalworking permanently before brass reached Europe',
            'Benin rulers gifted their entire palace archive freely to colonial museums',
          ],
          answerIndex: 0,
          rationale: 'British forces seized thousands of brass and ivory court treasures in 1897 and auctioned them across Europe and America, making them central to contemporary repatriation efforts.',
        },
      },
    ],
  },
  {
    unit: 7,
    summary: 'From 500 BCE to 1980 CE, West and Central Asia fostered monumental rock-cut and domed sanctuaries, luminous glazed tilework, calligraphic manuscripts, knotted silk carpets, and Silk Road artistic exchanges bridging Buddhist, Christian, and Islamic worlds.',
    objective: 'Examine how religious devotion, sacred geometry, calligraphic prestige, and Silk Road cross-cultural trade shaped West and Central Asian architecture and portable arts.',
    sections: [
      {
        heading: 'Sacred Architecture, Calligraphy, Tilework, and Textile Arts',
        content: 'Islamic artistic traditions across West and Central Asia elevated calligraphy, arabesque vegetal scroll, and tessellated geometry into premier sacred arts—avoiding figural images inside mosques and Qur\'ans while celebrating sumptuous figural painting inside royal manuscripts. Architectural landmarks include the Kaaba in Mecca, Jerusalem\'s gold-domed Dome of the Rock, and Isfahan\'s Great Mosque with four vaulted iwans and turquoise muqarnas tilework, alongside technical marvels like the Ardabil Carpet (millions of hand-tied silk-and-wool knots) and inlaid brass basins (Baptistere de Saint Louis).',
        keyTerms: ['aniconism in sacred space', 'four-iwan mosque', 'muqarnas vaulting', 'kufic calligraphy', 'knotted pile carpet'],
        examples: [
          'The Dome of the Rock pairs an octagonal ambulatory plan adapted from Byzantine martyria with radiant mosaic inscriptions.',
          'The Great Mosque of Isfahan exemplifies the Persian four-iwan courtyard plan adorned in cobalt and turquoise mosaic tile.',
          'The Ardabil Carpet weaves roughly 340 wool knots per square inch on a silk warp with a central medallion mimicking a domed ceiling.',
        ],
        nonExamples: [
          'Claiming Islamic art prohibited all human or animal figures in every secular book or royal metalwork object.',
          'Confusing a four-iwan courtyard mosque in Iran with a longitudinal Christian Gothic cathedral.',
          'Assuming the Dome of the Rock is a congregational Friday mosque rather than a commemorative shrine.',
        ],
        misconception: 'Students routinely claim Islam bans all figural imagery everywhere; aniconism governs mosques and Qur\'ans, whereas princely Persian manuscripts (Shahnameh) and Mamluk metalwork abound with vibrant figures.',
        dataRows: [
          ['Folio from a Qur\'an in Kufic script on parchment.', 'Transforms Arabic letters into horizontal rhythmic bands with gold verse rosettes.', 'That Qur\'an pages were illustrated with narrative portraits of prophets.'],
          ['Court of Gayumars (Shahnameh of Shah Tahmasp).', 'Showcases jewel-like royal figural painting breaking out of gilded text borders.', 'That Persian Safavid court manuscripts avoided all depictions of people.'],
          ['Ardabil Carpet signed by Maqsud of Kashan (1539-1540).', 'Pairs optical perspective mosque lamps with signed master workshop prestige.', 'That luxury Persian carpets were woven anonymously on mechanized looms.'],
        ],
        retrieval: [
          'Distinguish where aniconism applies in Islamic art versus where figural imagery flourishes.',
          'Define iwan, qibla wall, mihrab, and muqarnas in Persian mosque architecture.',
          'Explain how the Ardabil Carpet demonstrates both technical knot density and workshop authorship.',
          'Compare the octagonal plan of the Dome of the Rock with a hypostyle mosque layout.',
        ],
        transfer: 'On Unit 7 materials/techniques items, connect religious function directly to decorative vocabulary (calligraphy/geometry in mosques vs. vivid miniature storytelling in court books).',
        check: {
          prompt: 'How do Islamic sacred manuscripts such as Kufic Qur\'an folios typically differ visually from royal Safavid literary books like the Shahnameh?',
          choices: [
            'Scriptural pages prize calligraphy; courtly epics include figures',
            'Qur\'ans feature gilded bronze reliefs, while court books ban all colors',
            'Court books forbid any poetry lines, while Qur\'ans depict royal banquets',
            'Both genres strictly exclude floral arabesques and geometric borders alike',
          ],
          answerIndex: 0,
          rationale: 'Islamic sacred spaces and Qur\'ans emphasize aniconic calligraphy, geometry, and vegetal arabesques, whereas royal narrative manuscripts like the Shahnameh celebrate rich figural painting.',
        },
      },
      {
        heading: 'Buddhist, Islamic, and Courtly Patronage Across Trade Routes',
        content: 'West and Central Asia anchored overlapping spiritual and imperial landscapes long before and alongside Islam. Along Afghan mountain trade passes, monumental rock-cut Bamiyan Buddhas carved in high relief merged Indian Buddhist iconography with Greco-Roman Gandharan drapery folds to welcome Silk Road pilgrims. In Tibet, the Jowo Rinpoche image inside Jokhang Temple became a living focus of gilded devotion and cloth offerings, while the Mamluk Basin (Baptistere de Saint Louis) and Safavid Shahnameh expressed princely patronage, military prestige, and courtly refinement.',
        keyTerms: ['Gandharan drapery', 'Bamiyan Buddhas', 'Jokhang Temple Jowo Rinpoche', 'Mamluk inlaid brass', 'Safavid court patronage'],
        examples: [
          'The colossal Bamiyan Buddhas featured circumambulation caves allowing Buddhist pilgrims to walk ritually around the carved figures.',
          'Devotees continually gild and dress the Jowo Rinpoche statue in Lhasa, making it an evolving sacred presence rather than a static bronze.',
          'Muhammad ibn al-Zain signed the Baptistere de Saint Louis six times, honoring Mamluk court hunts and diplomatic gift prestige.',
        ],
        nonExamples: [
          'Assuming West and Central Asia produced solely Islamic art without major Buddhist or ancient Near Eastern monuments.',
          'Treating the Jowo Rinpoche in Tibet as an untouched museum bronze never dressed or regilded by worshippers.',
          'Overlooking how Nabataean Petra\'s rock-cut Khazneh adapted Hellenistic facades to desert caravan wealth.',
        ],
        misconception: 'Learners sometimes expect Unit 7 to cover only mosques; the content area encompasses Nabataean Petra, Gandharan/Bamiyan Buddhism, Tibetan sacred temples, and Islamic courtly arts.',
        dataRows: [
          ['Petra Treasury (Al-Khazneh, Jordan) carved into rose sandstone.', 'Fuses Hellenistic broken pediments and Corinthian columns with Nabataean tomb design.', 'That Petra was assembled from imported Greek white marble blocks.'],
          ['Bamiyan Buddhas (Afghanistan, 400-800 CE; destroyed 2001).', 'Blended Indian mudra symbolism with Greco-Roman wet-drapery folds along Silk Roads.', 'That Central Asian Buddhism remained isolated from Mediterranean sculpture.'],
          ['Baptistere de Saint Louis (Mamluk Syria/Egypt, c. 1320-1340).', 'Inlays silver, gold, and niello onto brass; later repurposed for French royal baptisms.', 'That the basin was originally cast in Paris for King Louis IX.'],
        ],
        retrieval: [
          'Identify two Greek architectural motifs adapted onto the rock-cut Nabataean facade at Petra.',
          'Explain how the Bamiyan Buddhas demonstrate visual syncretism along Central Asian caravan routes.',
          'Describe how ongoing devotional dressing transforms the appearance of Lhasa\'s Jowo Rinpoche.',
          'Trace how the Mamluk Baptistere de Saint Louis shifted function from Islamic court basin to French royal font.',
        ],
        transfer: 'On Unit 7 patronage prompts, note how portable luxury arts (carpets, metalwork, manuscripts) often shifted owners and functions across cultural borders.',
        check: {
          prompt: 'How did the monumental rock-cut Bamiyan Buddhas in Afghanistan visually reflect Central Asia\'s position along Silk Road trade routes?',
          choices: [
            'They fused Indian Buddhist iconography with Greco-Roman draped folds',
            'They combined Mesoamerican stepped pyramids with carved stone hieroglyphs',
            'They paired Gothic pointed rib vaults with luminous stained-glass lancets',
            'They mounted Japanese timber brackets atop mortarless Inka granite walls',
          ],
          answerIndex: 0,
          rationale: 'Positioned at the crossroads of South Asia and the Hellenistic world, Gandharan and Bamiyan workshops combined Buddhist mudras and halos with rhythmic Greco-Roman drapery.',
        },
      },
      {
        heading: 'Silk Road Synthesis and Conservation of Threatened Heritage',
        content: 'Across West and Central Asia, stylistic exchange moved continuously in multiple directions: Chinese cloud collars and misty mountain palettes entered Ilkhanid and Safavid Persian miniatures (Court of Gayumars), while Persian ceramic pigments and carpet designs inspired Ottoman and European workshops. Today, art historians and UNESCO specialists also confront urgent heritage-conservation challenges—exemplified by the 2001 demolition of the Bamiyan Buddhas, archaeological documentation of endangered niches, and ethical stewardship of contested sacred monuments.',
        keyTerms: ['East-West miniature exchange', 'ceramic cobalt trade', 'heritage conservation', 'repurposed luxury object', 'site preservation'],
        examples: [
          'Sultan Muhammad\'s Court of Gayumars integrates swirling Chinese-inspired clouds and rocky crags into Persian royal storytelling.',
          'Following the 2001 destruction of the Bamiyan Buddhas, scholars used photogrammetry and surviving cave murals to document the site.',
          'The Kaaba\'s annually replaced silk kiswa drapery underscores living religious renewal alongside ancient stone preservation.',
        ],
        nonExamples: [
          'Treating Persian miniature landscapes as isolated from East Asian ink-painting conventions.',
          'Assuming heritage destruction erases art-historical study—archival photography and archaeological fragments remain crucial.',
          'Viewing the Baptistere de Saint Louis\'s French name as proof it originated in Christian Europe.',
        ],
        misconception: 'Students often assume the Baptistere de Saint Louis was French because of its modern name; Arabic signatures by Muhammad ibn al-Zain prove Mamluk Egyptian/Syrian authorship later reused in France.',
        dataRows: [
          ['Chinese cloud scrolls inside Safavid Shahnameh paintings.', 'Reflects Mongol-era and Silk Road circulation of East Asian painting motifs into Iran.', 'That Safavid court painters copied Italian oil perspective exclusively.'],
          ['2001 demolition of the Bamiyan Buddhas in Afghanistan.', 'Highlighted vulnerability of global heritage to ideological iconoclasm.', 'That natural monsoon floods eroded the sandstone statues rapidly in 2001.'],
          ['Dome of the Rock\'s layered sacred geography in Jerusalem.', 'Honors Abrahamic traditions and Muhammad\'s Night Journey through Byzantine mosaic craft.', 'That Umayyad caliphs refused to employ local Byzantine-trained mosaicists.'],
        ],
        retrieval: [
          'Give two visual details in Persian court painting showing East Asian artistic contact.',
          'Explain why the Baptistere de Saint Louis illustrates cross-cultural recontextualization.',
          'Describe why Umayyad patrons employed Byzantine-trained artisans for the Dome of the Rock.',
          'Explain how archival and digital conservation records aid study of destroyed monuments like Bamiyan.',
        ],
        transfer: 'On Unit 7 interaction questions, trace concrete visual imports—Byzantine mosaics in Jerusalem, Hellenistic pediments in Petra, and Chinese clouds in Safavid Iran.',
        check: {
          prompt: 'Why does the Mamluk brass vessel known as the Baptistere de Saint Louis exemplify cross-cultural recontextualization?',
          choices: [
            'An Islamic court basin was later repurposed for French royal baptisms',
            'A French Gothic silver chalice was melted down to cast Egyptian coins',
            'Byzantine glassmakers copied Persian carpets onto Venetian church ceilings',
            'Ottoman sultans commissioned English silversmiths to engrave Arabic verses',
          ],
          answerIndex: 0,
          rationale: 'Crafted and signed by master Muhammad ibn al-Zain for a Mamluk patron, the inlaid brass basin traveled to France and was later adapted for royal christenings.',
        },
      },
    ],
  },
  {
    unit: 8,
    summary: 'From 300 BCE to 1980 CE, South, East, and Southeast Asia generated monumental Buddhist stupas and rock caves, Hindu sculpted temples, monochrome ink landscapes, imperial porcelain, Zen gardens, and Japanese woodblock prints circulating across regional and global networks.',
    objective: 'Analyze how Buddhist, Hindu, Confucian, Daoist, Shinto, and imperial traditions shaped architecture, sculpture, painting, ceramics, and cross-regional trade across Asia.',
    sections: [
      {
        heading: 'Stupas, Hindu Temples, Scroll Painting, and Ceramic Innovation',
        content: 'Across Asia, sacred architecture guided bodily movement toward cosmic order: worshippers circumambulated the hemispherical Great Stupa at Sanchi through carved torana gateways, approached garbhagriha inner sanctums inside towered Hindu temples (Lakshmana Temple, Angkor Wat), and contemplated monumental Buddha statues at Longmen Caves and Todai-ji. In East Asia, painters mastered ink-on-silk and handscroll formats—Fan Kuan\'s monumental Daoist landscape Travelers among Mountains and Streams—while Jingdezhen kilns engineered underglaze cobalt blue-and-white porcelain (David Vases) coveted worldwide.',
        keyTerms: ['stupa circumambulation', 'shikhara and garbhagriha', 'monumental ink landscape', 'blue-and-white porcelain', 'lost-wax Chola bronze'],
        examples: [
          'The Great Stupa at Sanchi encloses sacred relics beneath a cosmic dome entered through four cardinal carved stone toranas.',
          'Fan Kuan\'s hanging scroll dwarfs tiny mule travelers beneath towering mist-wrapped peaks expressing Neo-Confucian cosmic harmony.',
          'The Yuan-dynasty David Vases pair kaolin-petuntse Chinese porcelain with Persian-imported cobalt pigment and inscribed temple dedications.',
        ],
        nonExamples: [
          'Describing a Buddhist stupa as an interior vaulted church where crowds gather inside the dome.',
          'Assuming Chinese ink landscape painters sought strict European single-point perspective rather than shifting atmospheric vantage points.',
          'Claiming Chinese potters invented cobalt blue pigment locally without West Asian trade networks.',
        ],
        misconception: 'Students often think worshippers enter inside the Great Stupa at Sanchi; stupas are solid relic mounds designed for clockwise exterior circumambulation aligned with the cosmos.',
        dataRows: [
          ['Great Stupa at Sanchi (India, Maurya-Sunga eras).', 'Solid earth-and-stone reliquary mound circled clockwise along cosmic axis.', 'That pilgrims entered a domed interior nave to sit on wooden pews.'],
          ['Shiva as Lord of Dance (Nataraja, Chola bronze).', 'Encodes cosmic creation, preservation, and destruction in portable processional bronze.', 'That Chola bronzes stayed locked away invisible inside dark stone vaults.'],
          ['David Vases (Jingdezhen, 1351 CE).', 'Dated inscriptions anchor early blue-and-white porcelain mixing Chinese clay and Iranian cobalt.', 'That blue-and-white porcelain first appeared in 18th-century Dutch factories.'],
        ],
        retrieval: [
          'Explain how worshippers physically interact with the Great Stupa at Sanchi compared with a Christian basilica.',
          'Describe the symbolic choreography of Shiva as Lord of Dance (Nataraja) in Chola bronze sculpture.',
          'Explain how Fan Kuan\'s Travelers among Mountains and Streams conveys Daoist and Neo-Confucian ideals.',
          'Identify the cross-regional trade link revealed by the cobalt pigment on the 1351 David Vases.',
        ],
        transfer: 'On Unit 8 visual analysis prompts, notice bodily interaction: exterior circumambulation (stupas/Borobudur), processional dressed bronzes (Nataraja), and unrolled intimate viewing (handscrolls).',
        check: {
          prompt: 'How do Buddhist devotees traditionally engage with the architectural form of the Great Stupa at Sanchi?',
          choices: [
            'By walking clockwise around the solid relic mound through carved gates',
            'By assembling inside its hollow stone dome beneath stained-glass windows',
            'By climbing exterior wooden ladders to replaster its mudbrick towers yearly',
            'By viewing oil altarpieces arranged down a central basilica nave',
          ],
          answerIndex: 0,
          rationale: 'A stupa is a solid cosmic mound enshrining relics; devotees enter through cardinal torana gates and perform meditative clockwise circumambulation.',
        },
      },
      {
        heading: 'Courtly Elegance, Zen Aesthetics, Ukiyo-e Prints, and Pilgrimage Sites',
        content: 'Southeast Asian monuments like Borobudur (Java) and Angkor Wat (Cambodia) translated Buddhist and Hindu cosmology into terraced stone mandalas rising toward enlightenment or Mount Meru. In China and Korea, imperial power spoke through Beijing\'s axial Forbidden City, Qin Terracotta Warriors, and Joseon portraits (Sin Sukju), while Mughal India fused Persian gardens and domes with Indian sandstone and marble in the Taj Mahal. In Japan, Todai-ji\'s monumental timber architecture, Ryoan-ji\'s dry rock Zen garden, Korin\'s gilded screens, and Hokusai\'s polychrome ukiyo-e woodblock prints balanced spiritual contemplation with lively urban print culture.',
        keyTerms: ['stepped stone mandala', 'Forbidden City axiality', 'Mughal Taj Mahal', 'Ryoan-ji karesansui', 'ukiyo-e woodblock'],
        examples: [
          'Borobudur guides pilgrims upward from earthly narrative reliefs to austere perforated bell stupas overlooking Javanese volcanoes.',
          'Ryoan-ji\'s raked gravel and fifteen carefully placed rocks prevent seeing every stone from one spot, encouraging Zen mindfulness.',
          'Katsushika Hokusai\'s Under the Wave off Kanagawa uses imported Prussian blue pigment to frame fragile fishing boats against Mount Fuji.',
        ],
        nonExamples: [
          'Describing the Taj Mahal as a Hindu temple rather than a Mughal Islamic tomb-garden (charbagh) for Mumtaz Mahal.',
          'Assuming Angkor Wat remained exclusively Hindu—it gradually transformed into an active Buddhist sanctuary.',
          'Treating Hokusai\'s Great Wave as a one-of-a-kind oil canvas rather than an affordable mass-produced woodblock print.',
        ],
        misconception: 'Learners frequently misidentify the Taj Mahal as a royal palace or mosque; it is a funerary mausoleum set within a paradisiacal Persian charbagh garden flanked by a mosque and jawab.',
        dataRows: [
          ['Angkor Wat (Cambodia, 12th c., Suryavarman II).', 'Initially dedicated to Vishnu as a temple-mountain mandala; later adapted for Buddhism.', 'That Angkor Wat was built as a secular fortress lacking cosmological axes.'],
          ['Taj Mahal (Agra, India, 1632-1653, Shah Jahan).', 'Combines white Makrana marble inlay, Persian iwans/bulbous dome, and symmetrical gardens.', 'That the Taj Mahal served as Shah Jahan\'s daily residential palace.'],
          ['Hokusai\'s Under the Wave off Kanagawa (c. 1830-1833).', 'Combines Japanese woodblock line, European low horizon, and newly imported Prussian blue.', 'That Edo-period Japan banned every foreign pigment and spatial convention.'],
        ],
        retrieval: [
          'Trace a pilgrim\'s conceptual ascent from bottom to top of the Javanese Buddhist monument Borobudur.',
          'Explain how Beijing\'s Forbidden City uses axial progression and courtyards to choreograph imperial hierarchy.',
          'Identify three Persian Islamic features and two Indian architectural details combined at the Taj Mahal.',
          'Explain how Ryoan-ji\'s rock arrangement and Hokusai\'s woodblock prints served vastly different Japanese audiences.',
        ],
        transfer: 'On Unit 8 comparisons, contrast meditative pilgrimage/court spaces (Borobudur, Ryoan-ji, Forbidden City) with commercial urban print markets (Edo ukiyo-e).',
        check: {
          prompt: 'What architectural and visual synthesis makes the Taj Mahal a landmark of Mughal artistic culture in South Asia?',
          choices: [
            'Persian arched iwans and charbagh gardens merged with Indian marble craft',
            'Chinese bracketed timber roofs merged with Japanese dry raked gravel courts',
            'Greek Ionic marble colonnades merged with Roman hydraulic concrete vaults',
            'Andean mortarless stone terraces merged with Spanish gilded retablos',
          ],
          answerIndex: 0,
          rationale: 'Mughal architects fused Persian symmetrical charbagh gardens, pointed iwans, and bulbous domes with Indian chhatri pavilions and intricate semi-precious stone inlay.',
        },
      },
      {
        heading: 'Trans-Asian Artistic Transmission and Modern Historiography',
        content: 'Artistic forms traveled dynamically across Asia along maritime and caravan routes—carrying Indian Buddhist iconography to China\'s Longmen Caves, Korea\'s Silla Kingdom (Gold and Jade Crown), and Japan\'s Todai-ji, while Chinese porcelain, lacquer, and Zen ink painting stimulated Korean and Japanese transformations. In the 20th century, political revolutions also repurposed traditional Asian media, as in Chairman Mao en Route to Anyuan, which adapted European oil-portrait heroism and luminous mountain backdrops into widely circulated Cultural Revolution propaganda.',
        keyTerms: ['Buddhist cultural transmission', 'Silla gold crown', 'Todai-ji timber joinery', 'Mughal portrait allegory', 'revolutionary mass print'],
        examples: [
          'Bichitr\'s Jahangir Preferring a Sufi Shaikh to Kings blends Mughal portraiture with European cherubs, hourglasses, and a portrait of King James I.',
          'Longmen Caves\' colossal Vairocana Buddha reflects Tang imperial patronage under Empress Wu Zetian linking state legitimacy to Buddhism.',
          'Chairman Mao en Route to Anyuan fused Soviet Socialist Realist oil modeling with dramatic Chinese landscape symbolism for millions of posters.',
        ],
        nonExamples: [
          'Viewing Asian art traditions as isolated national silos untouched by cross-border Buddhism or European trade.',
          'Assuming Mughal miniature painters rejected European prints—artists actively studied and adapted Renaissance engravings.',
          'Treating 20th-century Chinese revolutionary posters as private Daoist scholar scrolls.',
        ],
        misconception: 'Students sometimes think Edo Japan or Mughal India shunned all foreign art; Hokusai embraced European Prussian blue and Bichitr incorporated English royal portraits to assert Mughal spiritual superiority.',
        dataRows: [
          ['Bichitr\'s Jahangir Preferring a Sufi Shaikh to Kings (c. 1615-1618).', 'Places a Sufi holy man above Ottoman and English kings to assert spiritual rank.', 'That Jahangir included King James I to signal submission to England.'],
          ['Gold and Jade Crown (Three Kingdoms Korea, Silla).', 'Evokes sacred mountain trees and antler shamanism with shimmering gold spangles.', 'That Silla crowns were modeled after Roman imperial laurel wreaths.'],
          ['Chairman Mao en Route to Anyuan (1967, Liu Chunhua).', 'Repurposes Western oil painting for mass-printed Chinese Cultural Revolution iconography.', 'That the painting was an abstract minimalist canvas for private collectors.'],
        ],
        retrieval: [
          'Explain how Bichitr\'s miniature of Emperor Jahangir uses European motifs to elevate Mughal spiritual authority.',
          'Trace two visual features showing Buddhist artistic transmission from India to Tang China and Nara Japan.',
          'Explain how Silla gold crowns reflect indigenous Korean beliefs alongside Eurasian steppe metalcraft.',
          'Analyze how Chairman Mao en Route to Anyuan adapted Western oil realism for mass political distribution.',
        ],
        transfer: 'On Unit 8 interpretive questions, identify how Asian patrons selectively borrowed foreign motifs (Persian cobalt, European prints, Soviet realism) to serve local ideological goals.',
        check: {
          prompt: 'Why did the Mughal court painter Bichitr depict English King James I below a Sufi holy man in Jahangir Preferring a Sufi Shaikh to Kings?',
          choices: [
            'To show spiritual wisdom outranking worldly rulers and powers',
            'To commemorate a formal treaty ceding Mughal Delhi to British rule',
            'To copy an identical European tapestry woven inside London workshops',
            'To protest Islamic restrictions against royal portrait manuscripts in Agra',
          ],
          answerIndex: 0,
          rationale: 'By having Emperor Jahangir hand a book to a humble Sufi shaikh while worldly rulers wait below, Bichitr proclaimed Mughal spiritual superiority over global sovereigns.',
        },
      },
    ],
  },
  {
    unit: 9,
    summary: 'From 700 to 1980 CE, island communities across Polynesia, Micronesia, and Melanesia produced monumental basalt platforms, stick navigation charts, painted barkcloth, feather capes, and ancestral masks sustained by voyaging networks, mana, and living ceremony.',
    objective: 'Analyze how Oceanic ecologies, maritime navigation, concepts of mana and tapu, and communal performance shape Pacific art and architecture.',
    sections: [
      {
        heading: 'Navigation Charts, Barkcloth, Featherwork, and Megalithic Platforms',
        content: 'Pacific artists worked masterfully with island resources—volcanic basalt, coral boulders, mulberry bark, pandanus fibers, shells, and vivid bird feathers—creating works deeply tied to ocean voyaging and social status. Micronesian navigators in the Marshall Islands lashed palm ribs and cowrie shells into tactile stick charts (rebbelib) to memorize ocean swell refraction; Pohnpei builders stacked columnar basalt logs atop artificial coral islets at Nan Madol; Rapa Nui sculptors erected colossal volcanic tuff moai on ceremonial ahu platforms; and Hawaiian women and specialists produced painted hiapo/tapa barkcloth and sacred red-and-yellow feather cloaks (\'ahu \'ula).',
        keyTerms: ['Nan Madol basalt islets', 'moai on ahu', 'Marshall Islands navigation chart', 'tapa hiapo barkcloth', 'Hawaiian feather \'ahu \'ula'],
        examples: [
          'Nan Madol\'s ninety-plus artificial islets channeled seawater canals separating elite Saudeleur ritual residences from commoners.',
          'Hawaiian \'ahu \'ula feather capes wove hundreds of thousands of tiny crimson \'i\'iwi and yellow \'o\'o feathers onto olona fiber netting.',
          'Marshall Islands stick charts were memorized on land before sailing rather than carried like paper European sea maps.',
        ],
        nonExamples: [
          'Assuming Marshallese navigators held wooden stick charts open on deck in ocean spray like printed charts.',
          'Describing Rapa Nui moai as mere stone heads—excavations reveal full buried torsos carved with dorsal motifs.',
          'Treating Polynesian tapa barkcloth as woven loom fabric rather than beaten inner tree bark.',
        ],
        misconception: 'Students often assume Marshall Islands stick charts were carried aboard canoes during voyages; navigators studied them on land to internalize wave-swell patterns felt through the canoe hull.',
        dataRows: [
          ['Nan Madol (Pohnpei, Micronesia, 700-1600 CE).', 'Stacks naturally prismatic basalt logs without mortar atop coral reefs for elites.', 'That Nan Madol served as an inland mountain fortress far from sea routes.'],
          ['Moai on platform (ahu), Rapa Nui (Easter Island).', 'Carved volcanic tuff figures channel ancestral spirits watching over villages.', 'That moai were originally carved strictly as detached floating heads.'],
          ['Hawaiian \'Ahu \'Ula feather cape worn by male ali\'i chiefs.', 'Red and yellow feathers embody divine royal mana and protective battlefield prestige.', 'That feather capes were everyday raincoats worn by all island fishers.'],
        ],
        retrieval: [
          'Explain how Marshall Islands stick charts functioned in navigator training rather than onboard reading.',
          'Describe the building materials and social-spatial layout of Nan Madol in Micronesia.',
          'Explain how Polynesian tapa/hiapo barkcloth is manufactured without a weaving loom.',
          'Describe why Hawaiian \'ahu \'ula feather cloaks symbolized extraordinary elite mana.',
        ],
        transfer: 'On Unit 9 materials questions, link scarce natural resources (hundreds of thousands of feathers, basalt logs, beaten bark) to ecological ingenuity and social prestige.',
        check: {
          prompt: 'How did Micronesian master navigators traditionally use Marshall Islands stick charts made of palm ribs and shells?',
          choices: [
            'They memorized island swell patterns on land before sailing canoes',
            'They mounted them atop stone temples to track summer solstice shadows',
            'They carried them open on deck to plot compass latitude degrees',
            'They exchanged them as standardized currency across Melanesian markets',
          ],
          answerIndex: 0,
          rationale: 'Stick charts were personal teaching devices studied ashore so navigators could memorize how islands refracted ocean swells and then feel those wave patterns through the hull.',
        },
      },
      {
        heading: 'Mana, Tapu, Ancestral Performance, and Oceanic Voyaging Networks',
        content: 'Two foundational concepts organize much Pacific art: mana (spiritual power, prestige, and ancestral efficacy) and tapu (sacred restrictions safeguarding mana). Many Oceanic artworks were made to be activated in communal exchange, dance, or mourning—from New Ireland Malagan funeral carvings burned or retired after releasing ancestral spirits, and Torres Strait Buk tortoise-shell masks danced with rhythmic chants, to Fijian presentation mats and barkcloth gifted during Queen Elizabeth II\'s 1953 visit. Across Polynesia, gender roles often complemented one another: women produced vital barkcloth and fine mats while men carved wood, bone, and monumental stone.',
        keyTerms: ['mana and tapu', 'Malagan funerary rite', 'Buk tortoise-shell mask', 'complementary gender arts', 'ceremonial barkcloth gift'],
        examples: [
          'Malagan sculptures in New Ireland display intricate openwork motifs representing clan memories and are discarded once funeral rites conclude.',
          'The Staff God from Rarotonga wrapped a carved wooden core inside yards of protective tapa cloth housing sacred feather mana.',
          'Tamati Waka Nene\'s portrait by Gottfried Lindauer records intricate Maori facial moko tattooing signifying noble lineage and mana.',
        ],
        nonExamples: [
          'Assuming Malagan carvings were engineered to last unchanged forever inside permanent stone shrines.',
          'Treating Polynesian barkcloth wrapping as plain packing paper rather than active spiritual protection of tapu mana.',
          'Ignoring complementary gender labor divisions in traditional Pacific textile and carving production.',
        ],
        misconception: 'Learners frequently assume museums preserve the original intent of Malagan funerary carvings; traditionally, Malagan figures served temporary mortuary ceremonies and were meant to decompose or be retired.',
        dataRows: [
          ['Malagan Display and Mask (New Ireland, Papua New Guinea).', 'Channels departed souls during final mortuary feasts before ceremonial retirement.', 'That Malagan sculptures functioned as permanent royal stone portraits.'],
          ['Female Deity (Nukuoro, Micronesia, 18th-19th c.).', 'Abstracted breadfruit-wood form dressed with flowers and cloth during harvest rites.', 'That Nukuoro figures were meant to remain bare minimalist sculptures.'],
          ['Presentation of Fijian Mats and Tapa Cloths to Queen Elizabeth II (1953).', 'Demonstrates women\'s ceremonial textiles affirming diplomacy and living Oceanic tradition.', 'That Pacific barkcloth rituals vanished completely during the 19th century.'],
        ],
        retrieval: [
          'Define mana and tapu and give one artwork illustrating how materials protect sacred mana.',
          'Explain why New Ireland Malagan carvings challenge Western assumptions about art permanence.',
          'Describe the complementary gender roles typical across traditional Polynesian textile and carving arts.',
          'Explain how the 1953 Fijian barkcloth presentation illustrates living ceremonial continuity.',
        ],
        transfer: 'On Unit 9 purpose-and-audience prompts, distinguish permanent Western museum values from Pacific priorities of ritual activation, wrapping, exchange, and deliberate impermanence.',
        check: {
          prompt: 'Why did traditional New Ireland communities retire or allow Malagan funerary carvings to decay after mortuary ceremonies ended?',
          choices: [
            'Their sacred role finished once departed spirits were released',
            'Colonial laws required villagers to burn all wooden masks every winter',
            'Carvers lacked durable pigments capable of surviving dry indoor storage',
            'Rival islands raided workshops to recycle cedar planks into war canoes',
          ],
          answerIndex: 0,
          rationale: 'Malagan carvings were created specifically to host and honor ancestral spirits during culminating mortuary rites; once the ceremony finished, the physical object had fulfilled its sacred purpose.',
        },
      },
      {
        heading: 'Colonial Collection Histories and Pacific Cultural Resurgence',
        content: 'European voyages, Christian missionary conversions, and colonial collecting deeply altered Pacific visual worlds—removing wrapped Rarotonga Staff Gods from their tapa sheaths, collecting Hawaiian feather cloaks as diplomatic gifts (such as to Captain Cook), and painting Maori leaders in European oil portraits (Lindauer\'s Tamati Waka Nene). Yet Pacific communities continuously asserted agency—adapting European steel chisels to refine carving, gifting textiles strategically in state diplomacy, and leading contemporary revivals of tattooing (moko), voyaging canoes, and museum stewardship.',
        keyTerms: ['missionary conversion impact', 'tapa unwrapping', 'Maori moko portraiture', 'diplomatic gifting', 'Pacific cultural resurgence'],
        examples: [
          'Christian missionaries stripped protective barkcloth wrappings from Rarotonga Staff Gods, exposing inner wooden carvings never meant to be seen bare.',
          'Maori chief Tamati Waka Nene commissioned and sat for oil portraits preserving his revered facial moko and greenstone weapon for descendants.',
          'Niue hiapo barkcloth artists incorporated botanical drawings and cursive names alongside geometric grids during late 19th-century exchange.',
        ],
        nonExamples: [
          'Assuming Pacific Islanders played passive roles during encounters with European explorers and artists.',
          'Thinking missionary display of unwrapped Pacific deities preserved their authentic traditional appearance.',
          'Believing European steel blades destroyed Oceanic carving rather than expanding technical precision.',
        ],
        misconception: 'Students sometimes view Gottfried Lindauer\'s oil portrait of Tamati Waka Nene solely as a colonial curiosity; Maori communities treasured such portraits as living ancestral presences (taonga) honored in meeting houses.',
        dataRows: [
          ['Staff God (Rarotonga, Cook Islands, early 19th c.).', 'Originally wrapped in massive barkcloth rolls; unwrapped by missionaries before museum display.', 'That worshippers displayed the small bare wooden shaft unwrapped outdoors.'],
          ['Lindauer\'s Tamati Waka Nene (1890, New Zealand).', 'Records sacred moko facial designs in oil; revered by Maori kin as an ancestral link.', 'That Maori elders forbade portrait painters from recording respected leaders.'],
          ['Hiapo (Niue barkcloth, late 19th century).', 'Synthesizes traditional freehand geometric patterns with newly introduced botanical motifs.', 'That Niue barkcloth remained rigidly frozen with zero visual innovation.'],
        ],
        retrieval: [
          'Explain how missionary removal of tapa wrappings distorted how viewers understand the Rarotonga Staff God.',
          'Describe how Maori families valued oil portraits like Tamati Waka Nene as ancestral taonga.',
          'Give two examples showing creative Pacific adaptation during 19th-century global contact.',
          'Explain how contemporary Oceanic scholarship re-centers indigenous protocols of display and care.',
        ],
        transfer: 'On Unit 9 interpretive questions, evaluate how colonial collecting changed an object\'s physical state (unwrapping, halting dance) while recognizing Pacific diplomatic and artistic agency.',
        check: {
          prompt: 'How did 19th-century European missionary collecting alter the physical presentation of the Rarotonga Staff God?',
          choices: [
            'Protective barkcloth wrappings were stripped away, exposing the bare core',
            'Missionaries gilded the wooden shaft in thick gold leaf for church altars',
            'Collectors mounted steel sailing masts onto the carved ancestor figures',
            'Museums buried the wooden deities permanently inside basalt reef platforms',
          ],
          answerIndex: 0,
          rationale: 'Traditionally, yards of sacred tapa cloth wrapped the Rarotonga Staff God to guard its mana; missionaries unwrapped and removed the textiles to display the inner wooden shaft.',
        },
      },
    ],
  },
  {
    unit: 10,
    summary: 'From 1980 CE to the present, global contemporary artists and architects deploy immersive installations, digital media, appropriated archives, found industrial materials, and deconstructivist structures to interrogate history, migration, gender, memory, and global inequality.',
    objective: 'Analyze how contemporary artists worldwide harness unconventional materials, site-specific environments, historical references, and viewer participation to engage urgent global themes.',
    sections: [
      {
        heading: 'Installation, New Media, Deconstructivist Architecture, and Found Objects',
        content: 'Contemporary art dissolves boundaries among sculpture, architecture, film, and craft. Artists transform everyday or industrial materials into resonant installations—El Anatsui stitches thousands of flattened Ghanaian liquor bottle caps into shimmering metallic tapestries, Doris Salcedo fissures Tate Modern\'s concrete floor (Shibboleth) to materialize racial exclusion, Ai Weiwei fills a hall with millions of hand-painted porcelain sunflower seeds, and Nam June Paik wires neon tubes and televisions into Electronic Superhighway. Meanwhile, architects like Frank Gehry (Guggenheim Bilbao) and Zaha Hadid (MAXXI) use computer-aided design to sculpt fluid titanium and concrete spaces.',
        keyTerms: ['found-object installation', 'digital CAD architecture', 'video and neon media', 'conceptual crack intervention', 'participatory materiality'],
        examples: [
          'El Anatsui\'s Old Man\'s Cloth links flattened liquor-bottle foil to West African kente cloth traditions and Atlantic trade histories.',
          'Frank Gehry\'s Guggenheim Museum Bilbao used aerospace CATIA software to engineer sweeping titanium-clad curves revitalizing a port city.',
          'Doris Salcedo\'s Shibboleth opened a jagged 548-foot fissure through Tate Modern\'s concrete floor, leaving a permanent scar after closing.',
        ],
        nonExamples: [
          'Assuming Ai Weiwei\'s Sunflower Seeds were molded by automated plastic machines rather than 1,600 Jingdezhen porcelain artisans.',
          'Describing Frank Gehry\'s undulating Guggenheim Bilbao as a minimalist International Style glass rectangle.',
          'Viewing El Anatsui\'s bottle-cap curtains as fixed rigid sculptures with one mandatory hanging shape.',
        ],
        misconception: 'Students often assume contemporary found-object works require little skill; Ai Weiwei\'s hand-painted Jingdezhen porcelain seeds and El Anatsui\'s copper-wired bottle-cap tapestries demand vast collective craft.',
        dataRows: [
          ['El Anatsui\'s Old Man\'s Cloth (2003, aluminum/copper wire).', 'Adapts West African kente textile drape using recycled liquor caps tied to colonial trade.', 'That the tapestry is woven from traditional silk threads on wooden looms.'],
          ['Ai Weiwei\'s Kui Hua Zi (Sunflower Seeds, 2010-2011).', 'Pairs traditional Jingdezhen porcelain craftsmanship with commentary on mass conformity.', 'That the seeds were genuine organic snacks scattered for museum tasting.'],
          ['Frank Gehry\'s Guggenheim Bilbao vs. Zaha Hadid\'s MAXXI Rome.', 'Both leverage digital modeling for dynamic curved volumes breaking boxy modernism.', 'That both museums revived symmetrical Greek marble temple facades.'],
        ],
        retrieval: [
          'Explain how El Anatsui\'s choice of flattened liquor bottle caps reinforces his historical commentary.',
          'Contrast how Ai Weiwei\'s Sunflower Seeds combines traditional Chinese craft with contemporary critique.',
          'Describe how computer-aided design transformed architectural form in Guggenheim Bilbao and MAXXI.',
          'Explain how Doris Salcedo\'s Shibboleth physically altered museum space to confront social borders.',
        ],
        transfer: 'On Unit 10 materials questions, ask what social, economic, or ecological history the chosen material itself (bottle caps, porcelain, neon, concrete crack, titanium) carries.',
        check: {
          prompt: 'Why did El Anatsui stitch flattened aluminum liquor bottle caps into monumental draping wall hangings like Old Man\'s Cloth?',
          choices: [
            'To connect African textile elegance with Atlantic trade history',
            'To replicate rigid European bronze armor forged during the Renaissance',
            'To demonstrate automated robotics replacing human hands in Ghana',
            'To imitate transparent stained-glass windows inside Gothic cathedrals',
          ],
          answerIndex: 0,
          rationale: 'Recycling liquor bottle caps evokes European alcohol traded in West Africa while draping the shimmering metal sheets like prestige kente textiles.',
        },
      },
      {
        heading: 'Identity, Diaspora, Memory, and Social Critique in Global Contemporary Art',
        content: 'Many contemporary artists confront personal and collective memory by quoting, subverting, or reclaiming canonical art history. Shirin Neshat layers Persian poetry over black-and-white photographs probing Iranian gender politics; Kara Walker projects cut-paper silhouettes exposing antebellum slavery\'s violence; Yinka Shonibare dresses headless mannequins in Dutch wax-printed African textiles to parody Rococo empire (The Swing); Cindy Sherman stages untitled film stills questioning female cinema stereotypes; and Maya Lin cuts a reflective black-granite V into Washington\'s earth for the Vietnam Veterans Memorial.',
        keyTerms: ['historical appropriation', 'diaspora identity', 'feminist gaze critique', 'counter-monument', 'postcolonial irony'],
        examples: [
          'Yinka Shonibare\'s The Swing (after Fragonard) replaces French silk with Dutch-manufactured batik cloth tied to colonial trade circuits.',
          'Maya Lin\'s Vietnam Veterans Memorial rejected heroic bronze soldier statues for a sunken granite wall reflecting visitors beside chronological names.',
          'Jaune Quick-to-See Smith\'s Trade (Gifts for Trading Land with White People) collages sports mascots and newspaper clippings over a canoe.',
        ],
        nonExamples: [
          'Treating Cindy Sherman\'s Untitled Film Stills as vanity self-portraits rather than staged critiques of media archetypes.',
          'Assuming Dutch wax cloth in Yinka Shonibare\'s work originated as a purely indigenous West African fabric.',
          'Reading Kara Walker\'s polite Victorian silhouette medium as nostalgic celebration of the Old South.',
        ],
        misconception: 'Learners often call Cindy Sherman\'s Untitled Film Stills autobiographical self-portraits; she plays fictional B-movie female tropes to expose how cinema constructs gender expectations.',
        dataRows: [
          ['Shonibare\'s The Swing (after Fragonard, 2001).', 'Uses headless Rococo mannequin and colonial wax fabric to interrogate global empire.', 'That Shonibare copied Fragonard to celebrate 18th-century French monarchy.'],
          ['Maya Lin\'s Vietnam Veterans Memorial (1982).', 'Invites quiet reflection via sunken polished granite rather than triumphalist equestrian bronze.', 'That Lin built an elevated white marble triumphal arch honoring victory.'],
          ['Shirin Neshat\'s Rebellious Silence (1994, photo + ink).', 'Contrasts rifle barrel, chador, and Persian feminist poetry to resist Western stereotypes.', 'That Neshat\'s script translates as militant slogans endorsing violent conflict.'],
        ],
        retrieval: [
          'Explain how Yinka Shonibare\'s choice of Dutch wax fabric complicates assumptions about cultural authenticity.',
          'Contrast Maya Lin\'s Vietnam Veterans Memorial with traditional triumphal war monuments.',
          'Explain why Kara Walker uses 19th-century cut-paper silhouettes to confront slavery\'s brutal legacy.',
          'Describe how Cindy Sherman and Shirin Neshat each use photography to question gendered visual stereotypes.',
        ],
        transfer: 'On Unit 10 comparison FRQs, show how a contemporary work deliberately quotes an older artwork (Fragonard, historical portraiture, war monuments) to flip its ideological message.',
        check: {
          prompt: 'How does Yinka Shonibare\'s installation The Swing (after Fragonard) transform the meaning of Fragonard\'s 18th-century Rococo painting?',
          choices: [
            'Headless form and Dutch wax cloth critique colonial wealth',
            'Marble carving and classical columns restore Roman Republican civic virtue',
            'Monochrome oil glazes celebrate nostalgic aristocratic leisure in Paris',
            'Live video screens broadcast real-time weather across British museums',
          ],
          answerIndex: 0,
          rationale: 'By removing the aristocratic head (recalling the guillotine) and dressing the figure in Dutch-printed "African" wax cloth, Shonibare exposes tangled colonial trade and privilege.',
        },
      },
      {
        heading: 'Global Biennials, Institutional Critique, and Participatory Spectatorship',
        content: 'Since 1980, global biennials, international museums, and digital distribution have expanded who defines contemporary art—bringing artists from Asia, Africa, Latin America, and Indigenous communities to the center of global discourse. Artists increasingly treat the viewer\'s body and institutional setting as active elements of the work: Xu Bing\'s A Book from the Sky immerses readers in thousands of hand-carved unreadable Chinese-style characters, Julie Mehretu layers architectural blueprints into swirling urban abstractions (Stadia II), and Jean-Michel Basquiat brings street-graffiti urgency into gallery painting (Horn Players).',
        keyTerms: ['global art world', 'invented script critique', 'architectural abstraction', 'street-to-gallery crossover', 'participatory space'],
        examples: [
          'Xu Bing hand-carved 4,000 invented meaningless woodblock characters in Song-dynasty book format to question state language and authority.',
          'Julie Mehretu\'s Stadia II superimposes stadium diagrams, flags, and gestural marks to evoke globalized crowds, nationalism, and spectacle.',
          'Wangechi Mutu\'s Preying Mantra collages fashion magazines, botanical art, and African motifs to challenge exoticized portrayals of Black women.',
        ],
        nonExamples: [
          'Assuming Xu Bing\'s A Book from the Sky reproduces ancient readable Confucian poetry in classical calligraphy.',
          'Treating Jean-Michel Basquiat\'s Horn Players as unstudied doodles rather than dense homage to jazz masters Charlie Parker and Dizzy Gillespie.',
          'Claiming contemporary art since 1980 remains confined exclusively to New York and Paris galleries.',
        ],
        misconception: 'Students sometimes assume Xu Bing\'s A Book from the Sky contains secret ancient Chinese text; every single hand-carved character is completely invented and unreadable, exposing how visual authority mimics literacy.',
        dataRows: [
          ['Xu Bing\'s A Book from the Sky (1987-1991).', 'Uses laborious traditional woodblock bookbinding to print 4,000 unreadable pseudo-characters.', 'That scholars can translate the hanging scrolls as Ming Buddhist sutras.'],
          ['Julie Mehretu\'s Stadia II (2004, ink and acrylic).', 'Maps layered architectural stadium plans and dynamic marks to explore global mass spectacle.', 'That Mehretu painted a realistic single-point view of an ancient Roman arena.'],
          ['Jean-Michel Basquiat\'s Horn Players (1983, triptych).', 'Bridges street-art vocabulary, anatomical diagrams, and altarpiece format to honor jazz icons.', 'That Basquiat rejected art history and painted without planned structure.'],
        ],
        retrieval: [
          'Explain the conceptual irony behind Xu Bing hand-carving thousands of unreadable woodblock characters.',
          'Describe how Julie Mehretu\'s layered architectural lines in Stadia II convey globalized urban energy.',
          'Explain how Jean-Michel Basquiat\'s Horn Players merges street energy with traditional triptych structure.',
          'Analyze how global biennials and diaspora networks reshaped contemporary art after 1980.',
        ],
        transfer: 'On Unit 10 argumentation prompts, connect viewer experience (walking around, reading, reflecting, confronting scale) directly to the artist\'s social or institutional critique.',
        check: {
          prompt: 'What conceptual irony defines Xu Bing\'s monumental woodblock installation A Book from the Sky?',
          choices: [
            'Skilled traditional printing yields thousands of unreadable glyphs',
            'Digital laser printers reproduce ancient Confucian poems in bright neon ink',
            'Western oil canvases conceal hidden translations beneath thick black paint',
            'Sculptors melted antique Chinese bronze bells into modern steel benches',
          ],
          answerIndex: 0,
          rationale: 'Xu Bing spent years hand-carving over 4,000 entirely invented characters in authoritative traditional book formats, challenging blind reverence for printed text and language.',
        },
      },
    ],
  },
];

function buildApahDiagrams(chapters) {
  const diagramSpecs = [
    {
      title: 'Form-Function-Content-Context Matrix',
      caption: 'Core AP Art History four-part analytical matrix linking physical form, intended function, depicted content, and cultural context.',
      nodes: [
        { id: 'n1', label: 'Form & Materials', detail: 'Line, scale, color, composition, natural/engineered media, and workshop technique.' },
        { id: 'n2', label: 'Content & Iconography', detail: 'Subject matter, symbols, inscriptions, narrative registers, or deliberate abstraction.' },
        { id: 'n3', label: 'Function & Audience', detail: 'Ritual activation, royal propaganda, funerary commemoration, civic space, or critique.' },
        { id: 'n4', label: 'Cultural Context', detail: 'Environment, belief system, patronage, cross-cultural trade, and interpretive history.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Visual elements shape meaning' },
        { from: 'n2', to: 'n3', label: 'Symbols serve audience goals' },
        { from: 'n3', to: 'n4', label: 'Context drives form and revision' },
      ],
    },
    {
      title: 'Classical Architectural Orders',
      caption: 'Progression of ancient Mediterranean structural systems from Greek post-and-lintel orders to Roman vaulted concrete engineering.',
      nodes: [
        { id: 'n1', label: 'Doric Order', detail: 'Sturdy fluted shaft with no base, plain echinus capital, and triglyph-metope frieze (Parthenon).' },
        { id: 'n2', label: 'Ionic Order', detail: 'Slender fluted shaft on molded base, scroll volute capitals, and continuous narrative frieze.' },
        { id: 'n3', label: 'Corinthian Order', detail: 'Tall slender column crowned with ornate carved acanthus-leaf capital favored in Roman facades.' },
        { id: 'n4', label: 'Roman Concrete Vaulting', detail: 'Round arches, barrel/groin vaults, and graded-aggregate coffered domes (Pantheon, Colosseum).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Refined proportion and frieze' },
        { from: 'n2', to: 'n3', label: 'Expanded decorative capital' },
        { from: 'n3', to: 'n4', label: 'Orders clad concrete vaults' },
      ],
    },
    {
      title: 'Gothic Structural Vaulting',
      caption: 'Load-transfer progression transforming heavy Romanesque masonry into luminous skeletal Gothic cathedrals.',
      nodes: [
        { id: 'n1', label: 'Pointed Arch', detail: 'Channels downward thrust more steeply than semicircular arches, enabling flexible vault heights.' },
        { id: 'n2', label: 'Ribbed Groin Vault', detail: 'Stone diagonal ribs form a lightweight skeletal web concentrating ceiling loads at corner piers.' },
        { id: 'n3', label: 'Flying Buttress', detail: 'Exterior arched stone masonry braces carry outward lateral thrust away from upper nave walls.' },
        { id: 'n4', label: 'Clerestory Stained Glass', detail: 'Non-load-bearing upper walls open into tall lancets and rose windows bathing interiors in colored light.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Focuses thrust onto ribs' },
        { from: 'n2', to: 'n3', label: 'Transfers load externally' },
        { from: 'n3', to: 'n4', label: 'Frees walls for stained glass' },
      ],
    },
    {
      title: 'Perspective and Chiaroscuro',
      caption: 'Visual evolution from Renaissance geometric space and modeling through Baroque tenebrism to Modernist spatial rupture.',
      nodes: [
        { id: 'n1', label: 'Linear Perspective', detail: 'Parallel orthogonals converge to a single vanishing point creating unified Renaissance depth.' },
        { id: 'n2', label: 'Chiaroscuro & Tenebrism', detail: 'Gradual light-dark modeling intensifies into stark Baroque spotlighting for emotional immediacy.' },
        { id: 'n3', label: 'Optical & Flat Modernism', detail: 'Photography and Japanese woodblocks spur broken Impressionist light and flat color planes.' },
        { id: 'n4', label: 'Cubist & Conceptual Space', detail: 'Simultaneous viewpoints, readymades, and site-specific installations overturn illusionistic windows.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Heightens dramatic light' },
        { from: 'n2', to: 'n3', label: 'Challenges academic illusion' },
        { from: 'n3', to: 'n4', label: 'Fractures single viewpoint' },
      ],
    },
    {
      title: 'Mesoamerican and Andean Masonry',
      caption: 'Comparative architectural logic uniting cosmology, seismic engineering, and political power across the Indigenous Americas.',
      nodes: [
        { id: 'n1', label: 'Cosmological Orientation', detail: 'Templo Mayor, Chavin, and Great Serpent Mound align architecture to mountains and solstices.' },
        { id: 'n2', label: 'Inka Ashlar Masonry', detail: 'Polygonal mortarless interlocking granite blocks absorb Andean earthquakes without collapsing.' },
        { id: 'n3', label: 'Layered Temple Renewal', detail: 'Mexica rulers encased Templo Mayor seven times to signal expanding imperial tribute.' },
        { id: 'n4', label: 'Textiles & Kinetic Regalia', detail: 'All-T\'oqapu tunics, Pueblo pottery, and transformation masks sustain elite and living continuity.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Site and geology guide craft' },
        { from: 'n2', to: 'n3', label: 'Monumentality encodes power' },
        { from: 'n3', to: 'n4', label: 'Portable arts preserve lineage' },
      ],
    },
    {
      title: 'African Court and Mask Traditions',
      caption: 'Functional network showing how African royal monuments, memory systems, and performed masquerades sustain social order.',
      nodes: [
        { id: 'n1', label: 'Royal Architecture & Courts', detail: 'Great Zimbabwe granite walls, Djenne communal mudbrick, and Benin brass plaques anchor authority.' },
        { id: 'n2', label: 'Mnemonic & Judicial Objects', detail: 'Luba lukasa memory boards recite royal history; Kongo nkisi n\'kondi seal binding oaths.' },
        { id: 'n3', label: 'Performed Masquerades', detail: 'Mende Bundu, Baule Mblo, and Bwa masks activate moral ideals through song and dance.' },
        { id: 'n4', label: 'Provenance & Living Voices', detail: 'Named masters like Olowe of Ise and Benin restitution debates restore cultural agency.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Institutional memory & law' },
        { from: 'n2', to: 'n3', label: 'Community ritual activation' },
        { from: 'n3', to: 'n4', label: 'Reframes global museum context' },
      ],
    },
    {
      title: 'Islamic Calligraphy and Tilework',
      caption: 'Visual grammar of West and Central Asian Islamic art uniting architectural orientation, calligraphic dignity, and Silk Road exchange.',
      nodes: [
        { id: 'n1', label: 'Qibla & Four-Iwan Plan', detail: 'Mihrab niches orient prayer toward Mecca; vaulted iwans frame luminous Persian courtyards.' },
        { id: 'n2', label: 'Sacred Calligraphy', detail: 'Kufic and cursive Arabic scripts elevate Qur\'anic revelation into monumental architectural ornament.' },
        { id: 'n3', label: 'Tilework & Muqarnas', detail: 'Glazed cobalt-turquoise mosaics and honeycomb vaults dissolve solid masonry into geometric light.' },
        { id: 'n4', label: 'Courtly Books & Textiles', detail: 'Safavid Shahnameh paintings, Ardabil carpets, and Mamluk metalwork showcase royal luxury.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Sacred words frame prayer' },
        { from: 'n2', to: 'n3', label: 'Geometry animates surfaces' },
        { from: 'n3', to: 'n4', label: 'Court arts expand iconography' },
      ],
    },
    {
      title: 'Asian Scroll and Temple Architecture',
      caption: 'Spatial and visual pathways across South, East, and Southeast Asian monuments, landscapes, and trade media.',
      nodes: [
        { id: 'n1', label: 'Stupa & Mandala Ascent', detail: 'Sanchi, Borobudur, and Angkor Wat guide pilgrims clockwise or upward toward cosmic unity.' },
        { id: 'n2', label: 'Temple & Axial Palace', detail: 'Hindu garbhagriha towers, Japanese timber brackets, and Beijing\'s Forbidden City choreograph rank.' },
        { id: 'n3', label: 'Ink Landscape & Zen Garden', detail: 'Fan Kuan\'s shifting mountain scales and Ryoan-ji\'s raked gravel cultivate quiet contemplation.' },
        { id: 'n4', label: 'Global Porcelain & Prints', detail: 'Jingdezhen cobalt blue-and-white ceramics and Edo ukiyo-e woodblocks circulate worldwide.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Sacred axes organize space' },
        { from: 'n2', to: 'n3', label: 'Contemplative nature focus' },
        { from: 'n3', to: 'n4', label: 'Trade spreads Asian aesthetics' },
      ],
    },
    {
      title: 'Sacred Spatial Plans in Oceania',
      caption: 'How Pacific geography, voyaging science, mana, and living ceremony connect architecture, textiles, and performance.',
      nodes: [
        { id: 'n1', label: 'Voyaging & Stick Charts', detail: 'Marshallese rebbelib palm-rib charts encode wave-refraction memory for open-ocean canoes.' },
        { id: 'n2', label: 'Basalt & Ahu Platforms', detail: 'Nan Madol coral-and-basalt islets and Rapa Nui ahu moor ancestral power to sea and land.' },
        { id: 'n3', label: 'Mana, Tapu & Wrapping', detail: 'Hawaiian feather cloaks, tapa cloth, and Rarotonga Staff Gods protect potent spiritual energy.' },
        { id: 'n4', label: 'Performed & Living Rites', detail: 'Malagan mortuary cycles and Fijian textile diplomacy affirm ongoing Oceanic resurgence.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Ocean networks build platforms' },
        { from: 'n2', to: 'n3', label: 'Materials guard ancestral mana' },
        { from: 'n3', to: 'n4', label: 'Ceremony sustains community' },
      ],
    },
    {
      title: 'Contemporary Installation and Conceptual Art',
      caption: 'Analytical chain for Global Contemporary works (1980-Present) linking unconventional media, historical critique, and viewer activation.',
      nodes: [
        { id: 'n1', label: 'Loaded Materiality', detail: 'Recycled liquor caps, porcelain seeds, concrete fissures, neon, and CAD titanium encode history.' },
        { id: 'n2', label: 'Canonical Subversion', detail: 'Artists quote Fragonard, Victorian silhouettes, or war monuments to expose empire and bias.' },
        { id: 'n3', label: 'Site & Viewer Activation', detail: 'Immersive rooms, reflective walls, and architectural curves turn viewers into active participants.' },
        { id: 'n4', label: 'Global Discourse', detail: 'Biennials and diasporic perspectives decenter older Eurocentric art-historical narratives.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Media carries social memory' },
        { from: 'n2', to: 'n3', label: 'Space confronts the viewer' },
        { from: 'n3', to: 'n4', label: 'Expands global art history' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  chapters.forEach((chapter, index) => {
    const spec = diagramSpecs[index];
    const diagramId = `ap-ah-diagram-${String(index + 1).padStart(2, '0')}`;
    const targetSection = chapter.sections[1] || chapter.sections[0];
    diagrams.push({
      id: diagramId,
      chapterId: chapter.id,
      domainId: chapter.domainId,
      title: spec.title,
      caption: spec.caption,
      diagramType: 'structured-concept-flow',
      spec: { nodes: spec.nodes, edges: spec.edges },
      accessibility: {
        fallbackMode: 'ordered-text-equivalent',
        textEquivalent: spec.nodes.map((node, i) => `${i + 1}. ${node.label}: ${node.detail}`),
      },
      references: chapter.references.slice(),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    });
    diagramPlacements.push({
      id: `ap-ah-placement-${String(index + 1).padStart(2, '0')}`,
      diagramId,
      chapterId: chapter.id,
      sectionId: targetSection.id,
      position: 'after-core-content',
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      releaseEligible: false,
    });
  });

  return { diagrams, diagramPlacements };
}

module.exports = { APAH_CHAPTER_SPECS, buildApahDiagrams };
