/**
 * stem_tool_organismid.js — Taxonomy Explorer
 * ---------------------------------------------------------------------------
 * The teaching half of the Organism ID tool. The engine that turns a student's
 * photograph into a ranked identification lives in dev-tools/organism-id-engine/
 * (16 modules, 46 tests) and is NOT bundled here on purpose:
 *
 *   hazard-rules.json carries 24 DEADLY + 8 CONTACT entries and every one of
 *   them is still flagged needsExpertReview:true with no reviewedBy. That copy
 *   tells children which mushrooms can kill them. The engine's own data gate
 *   treats unsigned deadly copy as a ship blocker, and so do we. See
 *   dev-tools/organism-id-engine/REVIEW.md for the mycologist checklist.
 *
 * What ships here is the classification pedagogy, which carries no life-safety
 * instruction: the ranked tree, the lookalike pairs, and the "ranks are
 * conventions, not facts" explainer. The organism notes below describe hazards
 * so students understand WHY resemblance is dangerous — they never tell anyone
 * that something is safe to touch or eat, and the tool's standing rule is that
 * no photograph and no app can make a wild organism safe.
 *
 * Data source of truth: dev-tools/organism-id-engine/taxonomy-data.mjs. The
 * engine's test suite asserts every hazard rule appears in that tree, so when
 * the photo path is unblocked, re-sync TREE/EDGES/EXPLAIN from that file.
 *
 * i18n policy (mirrors allo-adapter.mjs): UI chrome is translated normally via
 * __alloT. Organism notes, lookalike tells, and the safety banner are NOT keyed
 * for runtime translation — an unreviewed machine translation of safety text is
 * more dangerous than English. They become translatable once a native-speaking
 * expert signs them off, exactly like the English. The practice questions, Clade
 * Lab, Evidence Lab, and Key Builder carry no safety copy, so their text is keyed.
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  (function(){if(typeof document==='undefined'||!document.head||document.getElementById('allo-organismid-mob200-css'))return;var _m=document.createElement('style');_m.id='allo-organismid-mob200-css';_m.textContent="[data-stem-tool-shell=\"organismId\"] .oid-node-row{position:relative;overflow:hidden}[data-stem-tool-shell=\"organismId\"] .sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important;left:0!important;right:auto!important}@media screen and (max-width:480px){[data-stem-tool-shell=\"organismId\"]{overflow-x:clip}[data-stem-tool-shell=\"organismId\"],[data-stem-tool-shell=\"organismId\"] :is(main,section,article,div,label,form,fieldset,nav,header,aside,ul,ol,li){box-sizing:border-box;min-width:0;max-width:100%}[data-stem-tool-shell=\"organismId\"] .flex,[data-stem-tool-shell=\"organismId\"] [style*=\"display: flex\"],[data-stem-tool-shell=\"organismId\"] [style*=\"display:flex\"]{flex-wrap:wrap}[data-stem-tool-shell=\"organismId\"] .grid,[data-stem-tool-shell=\"organismId\"] ul.grid,[data-stem-tool-shell=\"organismId\"] [style*=\"grid-template-columns\"]{grid-template-columns:minmax(0,1fr)!important}[data-stem-tool-shell=\"organismId\"] [style*=\"min-width\"]{min-width:0!important}[data-stem-tool-shell=\"organismId\"] table{display:block;max-width:100%;overflow-x:auto}[data-stem-tool-shell=\"organismId\"] .whitespace-nowrap,[data-stem-tool-shell=\"organismId\"] [style*=\"white-space: nowrap\"],[data-stem-tool-shell=\"organismId\"] [style*=\"white-space:nowrap\"]{white-space:normal!important}[data-stem-tool-shell=\"organismId\"] :is(select,input,textarea){box-sizing:border-box;max-width:100%;min-width:0}[data-stem-tool-shell=\"organismId\"] :is(h1,h2,h3,h4,th,td,p,span,button,a,[role=\"tab\"],summary,details,li){max-width:100%;min-width:0;overflow-wrap:anywhere;word-break:break-word}[data-stem-tool-shell=\"organismId\"] :is(button,a){white-space:normal}}@media screen and (max-width:360px){[data-stem-tool-shell=\"organismId\"] .oid-node-row,[data-stem-tool-shell=\"organismId\"] [id^=\"oid-node-\"]{max-width:100%!important;min-width:0!important;padding-left:6px!important;padding-right:6px!important;box-sizing:border-box;overflow-wrap:anywhere}}";document.head.appendChild(_m);})();

  if (typeof window === 'undefined') return;

  window.StemLab = window.StemLab || {
    _registry: {},
    _order: [],
    registerTool: function (id, config) {
      config.id = id;
      config.ready = config.ready !== false;
      this._registry[id] = config;
      if (this._order.indexOf(id) === -1) this._order.push(id);
    },
    isRegistered: function (id) { return !!this._registry[id]; },
    getRegisteredTools: function () {
      var self = this;
      return this._order.map(function (id) { return self._registry[id]; }).filter(Boolean);
    },
    renderTool: function (id, ctx) {
      var tool = this._registry[id];
      return tool && typeof tool.render === 'function' ? tool.render(ctx) : null;
    }
  };

  if (window.StemLab.isRegistered && window.StemLab.isRegistered('organismId')) return;

  // The photo-identification path stays dark until every DEADLY/CONTACT entry in
  // hazard-rules.json carries a named reviewer. Flipping this to true is NOT
  // sufficient on its own — the engine still has to be bundled in. See REVIEW.md.
  var PHOTO_ID_ENABLED = false;

  // ── Taxonomy data ─────────────────────────────────────────────────────────
  // Transcribed from dev-tools/organism-id-engine/taxonomy-data.mjs.
  function N(name, rank, extra, kids) {
    var node = { name: name, rank: rank, kids: kids || null };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) node[k] = extra[k];
    return node;
  }

  var TREE = N('Life', 'domain', { note: 'Every living thing shares a single common ancestor about 3.5 to 4 billion years ago. The ranks below are labels we add to the branches — useful, but not laws of nature.' }, [
    N('Fungi', 'kingdom', { tier: 'DEADLY', rule: 'category net — never forage wild fungi', note: 'Until about 1969, fungi were filed under "plants." They are actually closer to animals: both are opisthokonts. A whole kingdom was re-drawn within living memory.' }, [
      N('Basidiomycota', 'phylum', null, [
        N('Agaricales', 'order', { note: 'Both the edible Agaricus and the deadly Amanita live in this one order — the lethal difference appears only one rank down, at family.' }, [
          N('Agaricaceae', 'family', null, [
            N('Agaricus', 'genus', { tier: 'SAFE', common: 'button / portobello / meadow', group: 'amanita', ex: [['Agaricus bisporus', 'portobello'], ['Agaricus campestris', 'meadow mushroom']], note: 'The cultivated ones are edible — but wild lookalikes are not, and no photo can tell them apart safely.' }),
            N('Chlorophyllum', 'genus', { tier: 'DEADLY', common: 'green-spored parasol', note: 'The single most common cause of mushroom poisoning in North America — mistaken for edible parasols. Tell: green spore print.' }),
            N('Lepiota', 'genus', { tier: 'DEADLY', common: 'some deadly dapperlings', note: 'Small and innocuous-looking; several carry the same amatoxins as the death cap.' }),
            N('Lycoperdon', 'genus', { tier: 'SAFE', common: 'puffball', group: 'amanita', note: 'Edible when uniformly white inside — but a young Amanita "egg" looks identical from outside. Always cut it open.' })
          ]),
          N('Amanitaceae', 'family', null, [
            N('Amanita', 'genus', { tier: 'DEADLY', common: 'death cap / destroying angel', group: 'amanita', ex: [['Amanita phalloides', 'death cap'], ['Amanita bisporigera', 'destroying angel']], note: 'Amatoxins. Onset delayed 6 to 24 hours (a false "all clear"), then liver failure. A single cap can kill; there is no reliable home test. Tell: white spore print plus a volva (cup) at the base.' })
          ]),
          N('Pleurotaceae', 'family', null, [
            N('Pleurotus', 'genus', { tier: 'SAFE', common: 'oyster mushroom', ex: [['Pleurotus ostreatus', 'oyster']], note: 'A benign example — yet the tool still raises the blanket "no wild fungus is safe from a photo" caution. Fail-safe by design.' })
          ]),
          N('Cortinariaceae', 'family', null, [
            N('Cortinarius', 'genus', { tier: 'DEADLY', common: 'deadly webcap', note: 'Orellanine attacks the kidneys with onset delayed DAYS to WEEKS — long after any "it was fine."' })
          ]),
          N('Omphalotus', 'genus', { tier: 'MILD', common: "jack-o'-lantern", note: 'Glows faintly in the dark; mistaken for chanterelles. True gills (not blunt ridges) give it away.' })
        ]),
        N('Boletales', 'order', null, [
          N('Boletus', 'genus', { tier: 'SAFE', common: 'porcini / king bolete', note: 'Choice edible — but some red-pored, blue-staining relatives cause serious gastrointestinal illness.' })
        ])
      ]),
      N('Ascomycota', 'phylum', null, [
        N('Morchella', 'genus', { tier: 'SAFE', common: 'true morel', note: 'Hollow tip-to-base. The "false morel" (Gyromitra) is chambered inside and contains a rocket-fuel relative.' }),
        N('Gyromitra', 'genus', { tier: 'DEADLY', common: 'false morel' })
      ])
    ]),
    N('Animalia', 'kingdom', null, [
      N('Arthropoda', 'phylum', null, [
        N('Insecta', 'class', null, [
          N('Lepidoptera', 'order', null, [
            N('Nymphalidae', 'family', null, [
              N('Danaus', 'genus', { tier: 'INFO', common: 'monarch', ex: [['Danaus plexippus', 'monarch']], note: 'The monarch and the viceroy (Limenitis) mimic each other despite belonging to different genera — resemblance by convergent evolution, not close kinship. Nature’s own lookalike lesson.' }),
              N('Limenitis', 'genus', { tier: 'INFO', common: 'viceroy', note: 'Tell it from a monarch by the extra black line crossing each hindwing.' })
            ]),
            N('Megalopyge', 'genus', { tier: 'CONTACT', common: 'puss caterpillar', note: 'The fuzziest, most "pettable"-looking caterpillar hides venomous spines.' })
          ])
        ]),
        N('Arachnida', 'class', null, [
          N('Latrodectus', 'genus', { tier: 'CONTACT', common: 'black widow' }),
          N('Loxosceles', 'genus', { tier: 'CONTACT', common: 'brown recluse' })
        ])
      ]),
      N('Chordata', 'phylum', null, [
        N('Squamata', 'class', { tier: 'CONTACT', common: 'snakes & lizards', note: 'GBIF ranks Squamata as a CLASS with an empty "order" — other systems call it an order, or place snakes in the suborder Serpentes. The tool’s snake rule was silently dead until it was re-keyed to class. A live reminder that ranks are conventions, not facts.' }, [
          N('Elapidae', 'family', null, [
            N('Micrurus', 'genus', { tier: 'DEADLY', common: 'coral snake', note: 'The "red-touches-yellow" rhyme only works in the US. Mimicked by harmless king and milk snakes. Never handle any snake from an ID.' })
          ]),
          N('Viperidae', 'family', null, [
            N('Crotalus', 'genus', { tier: 'DEADLY', common: 'rattlesnake' })
          ])
        ]),
        N('Tetraodontidae', 'family', { tier: 'DEADLY', common: 'pufferfish', note: 'Tetrodotoxin — no antidote, and no home preparation makes it safe.' }),
        N('Pterois', 'genus', { tier: 'CONTACT', common: 'lionfish', note: 'Showy venomous fin-spines; admire from a distance.' })
      ]),
      N('Mollusca', 'phylum', null, [
        N('Conus', 'genus', { tier: 'DEADLY', common: 'cone snail', note: 'Fires a venomous harpoon; the big ones are nicknamed "cigarette snails." A beautiful shell is not worth it.' }),
        N('Hapalochlaena', 'genus', { tier: 'DEADLY', common: 'blue-ringed octopus', note: 'Venom with no antivenom; small, in tide pools. The blue rings flash only once it is already provoked.' })
      ]),
      N('Cnidaria', 'phylum', null, [
        N('Physalia', 'genus', { tier: 'CONTACT', common: 'Portuguese man o’ war', note: 'Not even one organism — it is a colony of specialised bodies. Stings severely even when beached.' })
      ])
    ]),
    N('Plantae', 'kingdom', null, [
      N('Apiaceae', 'family', { tier: 'DEADLY', common: 'carrot / parsley family', rule: 'category net — never forage this family', note: 'Holds both the wild carrot and the two most lethal plants in North America (water and poison hemlock), which share the same lacy leaves and umbrella flowers.' }, [
        N('Daucus', 'genus', { tier: 'SAFE', common: "wild carrot / Queen Anne's lace" }),
        N('Cicuta', 'genus', { tier: 'DEADLY', common: 'water hemlock', note: 'Cicutoxin: violent seizures within an hour, often fatal.' }),
        N('Conium', 'genus', { tier: 'DEADLY', common: 'poison hemlock', note: 'Coniine — the poison that killed Socrates.' }),
        N('Heracleum', 'genus', { tier: 'CONTACT', common: 'giant hogweed', note: 'Sap causes burns and blistering in sunlight; can blind you.' })
      ]),
      N('Apocynaceae', 'family', null, [
        N('Nerium', 'genus', { tier: 'DEADLY', common: 'oleander', note: 'One of the most poisonous common garden plants; even smoke from burning it is dangerous.' })
      ]),
      N('Solanaceae', 'family', { common: 'nightshade family' }, [
        N('Atropa', 'genus', { tier: 'DEADLY', common: 'deadly nightshade' }),
        N('Datura', 'genus', { tier: 'DEADLY', common: 'jimsonweed', note: 'Tropane alkaloids; poisonings often follow curiosity about the seeds.' })
      ]),
      N('Euphorbiaceae', 'family', null, [
        N('Ricinus', 'genus', { tier: 'DEADLY', common: 'castor bean', note: 'Seeds contain ricin — a single chewed seed can be lethal, and they are often strung into jewelry.' }),
        N('Hippomane', 'genus', { tier: 'DEADLY', common: 'manchineel', note: 'The "little apple of death." Its sap burns; standing under it in the rain injures you.' })
      ]),
      N('Plantaginaceae', 'family', null, [
        N('Digitalis', 'genus', { tier: 'DEADLY', common: 'foxglove', note: 'Cardiac glycosides can stop the heart. Its pre-flower rosette mimics edible comfrey.' })
      ])
    ])
  ]);

  // ── Growing the transcribed tree ──────────────────────────────────────────
  // TREE above stays a straight transcription, so it can still be re-synced from
  // taxonomy-data.mjs. Everything below adds to it before the indexes are built.
  //
  // Two jobs. First, restore the shared groups the transcription skips: without
  // Araneae, "the smallest group holding a widow and a recluse" would come out as
  // Arachnida, which is false. Second, add familiar living things from every
  // domain. None of the added notes gives handling or eating advice, because that
  // copy needs the expert review described at the top of this file.
  function findIn(node, name) {
    if (node.name === name) return node;
    var kids = node.kids || [];
    for (var i = 0; i < kids.length; i++) {
      var hit = findIn(kids[i], name);
      if (hit) return hit;
    }
    return null;
  }

  function graft(parentName, kids) {
    var parent = findIn(TREE, parentName);
    kids.forEach(function (kid) { kid.added = true; });
    parent.kids = (parent.kids || []).concat(kids);
  }

  // Put a new group between a parent and some of the children it already has.
  function wrapKids(parentName, group, childNames) {
    var parent = findIn(TREE, parentName);
    var moved = parent.kids.filter(function (kid) { return childNames.indexOf(kid.name) !== -1; });
    var at = parent.kids.indexOf(moved[0]);
    group.kids = moved.concat(group.kids || []);
    group.added = true;
    var rest = parent.kids.filter(function (kid) { return moved.indexOf(kid) === -1; });
    rest.splice(at, 0, group);
    parent.kids = rest;
  }

  function leaf(name, common, icon, note, ex) {
    return N(name, 'genus', { common: common, icon: icon, note: note, ex: ex, added: true });
  }

  (function growTree() {
    TREE.rank = 'root';

    wrapKids('Life', N('Eukarya', 'domain', { note: 'Every living thing whose cells keep their DNA inside a nucleus: animals, plants, fungi, and many single-celled relatives.' }), ['Fungi', 'Animalia', 'Plantae']);
    graft('Eukarya', [
      N('Chromista', 'kingdom', { note: 'A kingdom some databases use and others reject. GBIF files brown algae and diatoms here. They are not plants, even when they look like underwater trees.' }, [
        leaf('Macrocystis', 'giant kelp', '🌊', 'A brown alga that grows into undersea forests. It has no true roots, stems, or leaves, and land plants are not its close relatives.', [['Macrocystis pyrifera', 'giant kelp']])
      ])
    ]);
    graft('Life', [
      N('Bacteria', 'domain', { note: 'Single cells without a nucleus. Bacteria also pass genes sideways to one another, so a branching tree tells only part of their story.' }, [
        N('Cyanobacteria', 'phylum', { added: true, note: 'They make oxygen by photosynthesis. The chloroplasts inside plant cells descend from cyanobacteria that moved in and stayed.' }, [
          leaf('Nostoc', 'blue-green bacterium', '🟢', 'Grows as beaded chains of cells. It used to be called a blue-green alga, but it is a bacterium.', [['Nostoc commune', 'star jelly']])
        ]),
        N('Pseudomonadota', 'phylum', { added: true, note: 'Renamed from Proteobacteria in 2021. Many databases still show the older name.' }, [
          leaf('Escherichia', 'gut bacterium', '🦠', 'Most strains live in animal guts without causing illness. A few cause serious disease.', [['Escherichia coli', 'a common gut bacterium']])
        ])
      ]),
      N('Archaea', 'domain', { note: 'They look like bacteria under a microscope, but their genes and cell membranes set them apart. Many biologists now think our own domain grew from inside this one.' }, [
        leaf('Methanobrevibacter', 'methane-maker', '🫧', 'Lives in the guts of animals, including people, and makes methane.', [['Methanobrevibacter smithii', 'gut methane-maker']]),
        leaf('Sulfolobus', 'hot-spring archaeon', '♨️', 'Grows in hot, acidic springs that would destroy most cells.', [['Sulfolobus acidocaldarius', 'acid hot-spring archaeon']])
      ])
    ]);

    // Fungi
    wrapKids('Basidiomycota', N('Agaricomycetes', 'class', { note: 'Most fungi with a familiar cap, bracket, or puffball shape belong to this class.' }), ['Agaricales', 'Boletales']);
    wrapKids('Ascomycota', N('Pezizales', 'order', { note: 'True and false morels share this order, then split into different families.' }), ['Morchella', 'Gyromitra']);
    graft('Ascomycota', [
      leaf('Saccharomyces', 'baker’s yeast', '🍞', 'A single-celled fungus in the same phylum as the morels. The gas it makes is what lifts bread dough.', [['Saccharomyces cerevisiae', 'baker’s yeast']])
    ]);

    // Arthropods
    wrapKids('Arachnida', N('Araneae', 'order', { common: 'spiders' }), ['Latrodectus', 'Loxosceles']);
    graft('Insecta', [
      N('Hymenoptera', 'order', { common: 'bees, wasps & ants' }, [
        leaf('Apis', 'honey bee', '🐝', 'The drone fly copies its colours. Count the wings: a bee has four and a fly has two.', [['Apis mellifera', 'western honey bee']]),
        leaf('Formica', 'wood ant', '🐜', 'Ants belong with bees and wasps. Termites look similar, but they are related to cockroaches.', [['Formica rufa', 'red wood ant']])
      ]),
      leaf('Eristalis', 'drone fly', '🪰', 'A fly that looks like a honey bee. It has two wings, short antennae, and no sting.', [['Eristalis tenax', 'common drone fly']]),
      leaf('Coccinella', 'ladybird / ladybug', '🐞', 'A beetle. Beetles make up about a quarter of all the animal species scientists have named.', [['Coccinella septempunctata', 'seven-spot ladybird']])
    ]);
    graft('Arthropoda', [
      N('Malacostraca', 'class', { common: 'crabs, lobsters & woodlice' }, [
        leaf('Homarus', 'lobster', '🦞', 'A crustacean, like the pill bug. Insects grew from within the crustacean branch, so a lobster is closer to a bee than to a spider.', [['Homarus americanus', 'American lobster']]),
        leaf('Armadillidium', 'pill bug / roly-poly', '', 'Not a bug and not an insect. It is a crustacean that lives on land.', [['Armadillidium vulgare', 'common pill bug']])
      ]),
      leaf('Glomeris', 'pill millipede', '', 'Rolls into a ball like a pill bug, but most of its body rings carry two pairs of legs. Rolling up evolved separately in the two.', [['Glomeris marginata', 'pill millipede']])
    ]);

    // Animals with backbones
    wrapKids('Squamata', N('Serpentes', 'suborder', { common: 'snakes', note: 'Snakes grew from within the lizard branch, so "lizards" without snakes leaves out part of the family. GBIF does not draw this box.' }), ['Elapidae', 'Viperidae']);
    graft('Squamata', [
      leaf('Anguis', 'slow worm', '🦎', 'A lizard without legs, not a snake. It can blink. Snakes cannot, because a clear scale covers each eye.', [['Anguis fragilis', 'slow worm']])
    ]);
    wrapKids('Chordata', N('Actinopterygii', 'class', { common: 'ray-finned fishes', note: 'GBIF leaves this box out and jumps from phylum straight to order. Most textbooks use it, so this tree does too.' }, [
      leaf('Salmo', 'salmon & trout', '🐟', 'A salmon is more closely related to you than it is to a shark: salmon and people both have skeletons of bone.', [['Salmo salar', 'Atlantic salmon']])
    ]), ['Tetraodontidae', 'Pterois']);
    graft('Chordata', [
      leaf('Carcharodon', 'great white shark', '🦈', 'Its skeleton is cartilage, not bone. It has the same streamlined shape as a dolphin because both move fast through water.', [['Carcharodon carcharias', 'great white shark']]),
      N('Amphibia', 'class', { common: 'frogs & salamanders' }, [
        leaf('Rana', 'true frogs', '🐸', 'Lays jelly-coated eggs in water. The tadpoles breathe with gills.', [['Rana temporaria', 'common frog']]),
        leaf('Ambystoma', 'mole salamanders', '', 'Shaped like a lizard, but with moist skin, no scales, and eggs without a shell.', [['Ambystoma mexicanum', 'axolotl']])
      ]),
      leaf('Crocodylus', 'crocodile', '🐊', 'Its closest living relatives are birds, not lizards. GBIF ranks its group, Crocodylia, as a class. Many books call it an order.', [['Crocodylus niloticus', 'Nile crocodile']]),
      leaf('Chelonia', 'green sea turtle', '🐢', 'DNA places turtles near crocodiles and birds. For a long time, the shape of their skulls made them look like the odd ones out.', [['Chelonia mydas', 'green sea turtle']]),
      N('Aves', 'class', { common: 'birds', note: 'Birds are living dinosaurs. On a family tree they sit inside the reptile branch, even though this ranked tree gives them a class of their own.' }, [
        leaf('Falco', 'falcon', '🦅', 'Falcons look like hawks, but DNA shows they are closer to parrots and songbirds.', [['Falco peregrinus', 'peregrine falcon']]),
        leaf('Buteo', 'hawk / buzzard', '🦅', 'Hooked beak and strong talons, like a falcon. The two evolved those tools separately.', [['Buteo jamaicensis', 'red-tailed hawk']]),
        leaf('Corvus', 'crow & raven', '🐦', 'A songbird, in spite of the croak.', [['Corvus corax', 'common raven']]),
        leaf('Aptenodytes', 'great penguins', '🐧', 'Its flippers are wings. The bones inside match the wing bones of other birds.', [['Aptenodytes forsteri', 'emperor penguin']])
      ]),
      N('Mammalia', 'class', { common: 'mammals', note: 'All mammals have hair and feed their young on milk. Giving birth to live young is not on the list, because the platypus lays eggs.' }, [
        N('Carnivora', 'order', { added: true, note: 'This name is about ancestry, not lunch. Giant pandas are in Carnivora and eat almost nothing but bamboo.' }, [
          leaf('Canis', 'wolf & dog', '🐺', 'Pet dogs descend from wolves. Many biologists file them as the same species.', [['Canis lupus', 'grey wolf']]),
          N('Felidae', 'family', { added: true, common: 'cats' }, [
            leaf('Felis', 'small cats', '🐈', 'A house cat and a lion share a family but not a genus.', [['Felis catus', 'house cat']]),
            leaf('Panthera', 'big cats', '🦁', 'Lions, tigers, leopards, and jaguars share this genus.', [['Panthera leo', 'lion']])
          ])
        ]),
        N('Hominidae', 'family', { added: true, common: 'great apes' }, [
          leaf('Homo', 'humans', '🧍', 'People are animals, mammals, and great apes, all at the same time.', [['Homo sapiens', 'human']]),
          leaf('Pan', 'chimpanzee & bonobo', '🐒', 'Our closest living relatives. A chimpanzee is closer to a human than it is to a gorilla.', [['Pan troglodytes', 'chimpanzee']])
        ]),
        N('Artiodactyla', 'order', { added: true, common: 'even-toed hoofed mammals' }, [
          leaf('Hippopotamus', 'hippo', '🦛', 'Its closest living relatives are whales and dolphins, not pigs.', [['Hippopotamus amphibius', 'common hippo']]),
          N('Cetacea', 'infraorder', { added: true, common: 'whales & dolphins', note: 'GBIF files whales in an order of their own. DNA places them inside the hoofed mammals beside hippos, and fossil whales have the same double-pulley ankle bone, so this tree draws them here.' }, [
            leaf('Balaenoptera', 'blue whale & relatives', '🐋', 'The blue whale is the largest animal known to have lived. Its flippers hide finger bones.', [['Balaenoptera musculus', 'blue whale']]),
            leaf('Tursiops', 'bottlenose dolphin', '🐬', 'Breathes air and feeds its calves on milk. It resembles a shark because water rewards the same shape.', [['Tursiops truncatus', 'bottlenose dolphin']])
          ])
        ]),
        leaf('Myotis', 'mouse-eared bat', '🦇', 'A bat wing is skin stretched over long finger bones. A bird wing is feathers on an arm. Flight evolved separately in each.', [['Myotis lucifugus', 'little brown bat']]),
        leaf('Glaucomys', 'flying squirrel', '🐿️', 'A rodent that glides on flaps of skin.', [['Glaucomys volans', 'southern flying squirrel']]),
        leaf('Petaurus', 'sugar glider', '', 'Glides like a flying squirrel, but it is a marsupial that raises its young in a pouch.', [['Petaurus breviceps', 'sugar glider']]),
        leaf('Ornithorhynchus', 'platypus', '', 'It lays eggs and makes milk. When the first specimen reached Britain, some naturalists suspected a hoax.', [['Ornithorhynchus anatinus', 'platypus']])
      ])
    ]);
    graft('Cnidaria', [
      leaf('Aurelia', 'moon jelly', '🪼', 'A single animal. Its lookalike, the man o’ war, is a colony of many bodies working together.', [['Aurelia aurita', 'moon jelly']])
    ]);
    graft('Animalia', [
      N('Echinodermata', 'phylum', { common: 'sea stars & urchins', note: 'Sea stars are closer relatives of ours than insects are.' }, [
        leaf('Asterias', 'sea star', '⭐', 'Adults usually have five-way symmetry, but the larvae have matching left and right sides, as we do.', [['Asterias rubens', 'common sea star']])
      ])
    ]);

    // Plants
    var PLANT_FAMILIES = ['Apiaceae', 'Apocynaceae', 'Solanaceae', 'Euphorbiaceae', 'Plantaginaceae'];
    wrapKids('Plantae', N('Tracheophyta', 'phylum', { common: 'plants with veins', note: 'Tubes inside these plants carry water and sugar, which lets them grow tall.' }), PLANT_FAMILIES);
    wrapKids('Tracheophyta', N('Magnoliopsida', 'class', { common: 'broad-leaved flowering plants', note: 'Flowering plants with two seed leaves. DNA has since split this group up, but GBIF still uses it.' }, [
      N('Rosaceae', 'family', { added: true, common: 'rose family' }, [
        leaf('Rosa', 'rose', '🌹', 'A wild rose has five petals. So do apple and strawberry flowers.', [['Rosa canina', 'dog rose']]),
        leaf('Malus', 'apple', '🍎', 'An apple tree is a relative of the rose. Compare the flowers rather than the fruit.', [['Malus domestica', 'orchard apple']]),
        leaf('Fragaria', 'strawberry', '🍓', 'Each tiny "seed" on the outside is a whole fruit with one seed inside.', [['Fragaria vesca', 'wild strawberry']])
      ]),
      leaf('Trifolium', 'clover', '☘️', 'In the bean family. Bacteria living in its roots turn nitrogen from the air into fertilizer.', [['Trifolium repens', 'white clover']]),
      leaf('Taraxacum', 'dandelion', '🌼', 'One dandelion head is a crowd: each yellow strap is a separate flower.', [['Taraxacum officinale', 'common dandelion']]),
      leaf('Quercus', 'oak', '🌳', '"Tree" is a shape, not a relative group. An oak is closer to a clover than to a pine.', [['Quercus robur', 'English oak']])
    ]), PLANT_FAMILIES);
    graft('Tracheophyta', [
      leaf('Zea', 'maize / corn', '🌽', 'A giant grass. Its leaf veins run side by side instead of forming a net.', [['Zea mays', 'maize']]),
      leaf('Pinus', 'pine', '🌲', 'Makes seeds in cones and has no flowers.', [['Pinus sylvestris', 'Scots pine']]),
      leaf('Dryopteris', 'wood fern', '🌿', 'Spreads by spores from the underside of its fronds. It has veins, but no seeds and no flowers.', [['Dryopteris filix-mas', 'male fern']])
    ]);
    graft('Plantae', [
      leaf('Sphagnum', 'peat moss', '🌱', 'A moss. It has no true roots and none of the water-carrying veins found in ferns and trees.', [['Sphagnum palustre', 'blunt-leaved bog-moss']])
    ]);
  })();

  // Phylum|class|order|family for every genus, looked up in the GBIF backbone on
  // 2026-12-25. A blank means GBIF leaves that rank empty. The detail panel uses
  // this to show the ranks the tree does not draw.
  var GBIF_RANKS = {
    Agaricus: 'Basidiomycota|Agaricomycetes|Agaricales|Agaricaceae',
    Chlorophyllum: 'Basidiomycota|Agaricomycetes|Agaricales|Agaricaceae',
    Lepiota: 'Basidiomycota|Agaricomycetes|Agaricales|Agaricaceae',
    Lycoperdon: 'Basidiomycota|Agaricomycetes|Agaricales|Lycoperdaceae',
    Amanita: 'Basidiomycota|Agaricomycetes|Agaricales|Amanitaceae',
    Pleurotus: 'Basidiomycota|Agaricomycetes|Agaricales|Pleurotaceae',
    Cortinarius: 'Basidiomycota|Agaricomycetes|Agaricales|Cortinariaceae',
    Omphalotus: 'Basidiomycota|Agaricomycetes|Agaricales|Omphalotaceae',
    Boletus: 'Basidiomycota|Agaricomycetes|Boletales|Boletaceae',
    Morchella: 'Ascomycota|Pezizomycetes|Pezizales|Morchellaceae',
    Gyromitra: 'Ascomycota|Pezizomycetes|Pezizales|Discinaceae',
    Saccharomyces: 'Ascomycota|Saccharomycetes|Saccharomycetales|Saccharomycetaceae',
    Danaus: 'Arthropoda|Insecta|Lepidoptera|Nymphalidae',
    Limenitis: 'Arthropoda|Insecta|Lepidoptera|Nymphalidae',
    Megalopyge: 'Arthropoda|Insecta|Lepidoptera|Megalopygidae',
    Apis: 'Arthropoda|Insecta|Hymenoptera|Apidae',
    Formica: 'Arthropoda|Insecta|Hymenoptera|Formicidae',
    Eristalis: 'Arthropoda|Insecta|Diptera|Syrphidae',
    Coccinella: 'Arthropoda|Insecta|Coleoptera|Coccinellidae',
    Latrodectus: 'Arthropoda|Arachnida|Araneae|Theridiidae',
    Loxosceles: 'Arthropoda|Arachnida|Araneae|Sicariidae',
    Homarus: 'Arthropoda|Malacostraca|Decapoda|Nephropidae',
    Armadillidium: 'Arthropoda|Malacostraca|Isopoda|Armadillidiidae',
    Glomeris: 'Arthropoda|Diplopoda|Glomerida|Glomeridae',
    Micrurus: 'Chordata|Squamata||Elapidae',
    Crotalus: 'Chordata|Squamata||Viperidae',
    Anguis: 'Chordata|Squamata||Anguidae',
    Pterois: 'Chordata||Scorpaeniformes|Scorpaenidae',
    Salmo: 'Chordata||Salmoniformes|Salmonidae',
    Carcharodon: 'Chordata|Elasmobranchii|Lamniformes|Lamnidae',
    Rana: 'Chordata|Amphibia|Anura|Ranidae',
    Ambystoma: 'Chordata|Amphibia|Caudata|Ambystomatidae',
    Crocodylus: 'Chordata|Crocodylia||Crocodylidae',
    Chelonia: 'Chordata|Testudines||Cheloniidae',
    Falco: 'Chordata|Aves|Falconiformes|Falconidae',
    Buteo: 'Chordata|Aves|Accipitriformes|Accipitridae',
    Corvus: 'Chordata|Aves|Passeriformes|Corvidae',
    Aptenodytes: 'Chordata|Aves|Sphenisciformes|Spheniscidae',
    Canis: 'Chordata|Mammalia|Carnivora|Canidae',
    Felis: 'Chordata|Mammalia|Carnivora|Felidae',
    Panthera: 'Chordata|Mammalia|Carnivora|Felidae',
    Homo: 'Chordata|Mammalia|Primates|Hominidae',
    Pan: 'Chordata|Mammalia|Primates|Hominidae',
    Hippopotamus: 'Chordata|Mammalia|Artiodactyla|Hippopotamidae',
    Balaenoptera: 'Chordata|Mammalia|Cetacea|Balaenopteridae',
    Tursiops: 'Chordata|Mammalia|Cetacea|Delphinidae',
    Myotis: 'Chordata|Mammalia|Chiroptera|Vespertilionidae',
    Glaucomys: 'Chordata|Mammalia|Rodentia|Sciuridae',
    Petaurus: 'Chordata|Mammalia|Diprotodontia|Petauridae',
    Ornithorhynchus: 'Chordata|Mammalia|Monotremata|Ornithorhynchidae',
    Conus: 'Mollusca|Gastropoda|Neogastropoda|Conidae',
    Hapalochlaena: 'Mollusca|Cephalopoda|Octopoda|Octopodidae',
    Physalia: 'Cnidaria|Hydrozoa|Siphonophorae|Physaliidae',
    Aurelia: 'Cnidaria|Scyphozoa|Semaeostomeae|Ulmaridae',
    Asterias: 'Echinodermata|Asteroidea|Forcipulatida|Asteriidae',
    Daucus: 'Tracheophyta|Magnoliopsida|Apiales|Apiaceae',
    Cicuta: 'Tracheophyta|Magnoliopsida|Apiales|Apiaceae',
    Conium: 'Tracheophyta|Magnoliopsida|Apiales|Apiaceae',
    Heracleum: 'Tracheophyta|Magnoliopsida|Apiales|Apiaceae',
    Nerium: 'Tracheophyta|Magnoliopsida|Gentianales|Apocynaceae',
    Atropa: 'Tracheophyta|Magnoliopsida|Solanales|Solanaceae',
    Datura: 'Tracheophyta|Magnoliopsida|Solanales|Solanaceae',
    Ricinus: 'Tracheophyta|Magnoliopsida|Malpighiales|Euphorbiaceae',
    Hippomane: 'Tracheophyta|Magnoliopsida|Malpighiales|Euphorbiaceae',
    Digitalis: 'Tracheophyta|Magnoliopsida|Lamiales|Plantaginaceae',
    Rosa: 'Tracheophyta|Magnoliopsida|Rosales|Rosaceae',
    Malus: 'Tracheophyta|Magnoliopsida|Rosales|Rosaceae',
    Fragaria: 'Tracheophyta|Magnoliopsida|Rosales|Rosaceae',
    Trifolium: 'Tracheophyta|Magnoliopsida|Fabales|Fabaceae',
    Taraxacum: 'Tracheophyta|Magnoliopsida|Asterales|Asteraceae',
    Quercus: 'Tracheophyta|Magnoliopsida|Fagales|Fagaceae',
    Zea: 'Tracheophyta|Liliopsida|Poales|Poaceae',
    Pinus: 'Tracheophyta|Pinopsida|Pinales|Pinaceae',
    Dryopteris: 'Tracheophyta|Polypodiopsida|Polypodiales|Dryopteridaceae',
    Sphagnum: 'Bryophyta|Sphagnopsida|Sphagnales|Sphagnaceae',
    Macrocystis: 'Ochrophyta|Phaeophyceae|Laminariales|Laminariaceae',
    Nostoc: 'Cyanobacteria|Cyanobacteriia|Cyanobacteriales|Nostocaceae',
    Escherichia: 'Proteobacteria|Gammaproteobacteria|Enterobacterales|Enterobacteriaceae',
    Methanobrevibacter: 'Methanobacteriota|Methanobacteria|Methanobacteriales|Methanobacteriaceae',
    Sulfolobus: 'Thermoproteota|Thermoproteia|Sulfolobales|Sulfolobaceae'
  };

  var EDGES = [
    { tier: 'DEADLY', safe: ['Portobello / button', 'Agaricus bisporus'], danger: ['Death cap / destroying angel', 'Amanita phalloides'], tell: 'Agaricus is chocolate-brown-spored with no cup; a deadly Amanita is white-spored with a volva at the base. They split at the family level.' },
    { tier: 'DEADLY', safe: ['Puffball', 'Lycoperdon'], danger: ['Amanita "egg" (button)', 'Amanita spp.'], tell: 'Cut it open: a puffball is uniform white; a young Amanita shows a gilled mushroom forming inside.' },
    { tier: 'DEADLY', safe: ['Paddy straw', 'Volvariella'], danger: ['Death cap', 'Amanita'], tell: 'Both rise from a volva — a leading cause of fatal poisonings among foragers who know paddy straw from home.' },
    { tier: 'DEADLY', safe: ['Honey mushroom', 'Armillaria'], danger: ['Funeral bell', 'Galerina marginata'], tell: 'Both cluster on wood; Galerina carries the death cap’s amatoxins.' },
    { tier: 'DEADLY', safe: ['True morel', 'Morchella'], danger: ['False morel', 'Gyromitra esculenta'], tell: 'A true morel is hollow throughout; a false morel is chambered and contains a rocket-fuel relative.' },
    { tier: 'DEADLY', safe: ['Wild carrot', 'Daucus carota'], danger: ['Water / poison hemlock', 'Cicuta · Conium'], tell: 'The carrot family’s deadly members share the same lacy leaves and umbels — the most lethal foraging confusion on the continent.' },
    { tier: 'DEADLY', safe: ['Wild onion', 'Allium'], danger: ['Death camas', 'Toxicoscordion'], tell: 'A true Allium always smells of onion; death camas does not — but scent is not a life-and-death test.' },
    { tier: 'DEADLY', safe: ['Comfrey', 'Symphytum'], danger: ['Foxglove', 'Digitalis'], tell: 'Before flowering, foxglove’s leaf rosette closely resembles comfrey — and foxglove can stop your heart.' },
    { tier: 'DEADLY', safe: ['Milk / king snake', 'Lampropeltis'], danger: ['Coral snake', 'Micrurus'], tell: 'The color rhyme fails outside the US. Never handle any snake from an ID.' },
    { tier: 'MILD', safe: ['Chanterelle', 'Cantharellus'], danger: ["Jack-o'-lantern", 'Omphalotus'], tell: 'True chanterelles have blunt forking ridges; the toxic mimic has true, sharp gills and grows on wood.' },
    { tier: 'CONTACT', safe: ['Cow parsnip', 'Heracleum maximum'], danger: ['Giant hogweed', 'Heracleum mantegazzianum'], tell: 'Younger hogweed resembles harmless cow parsnip; its sap burns and blisters in sunlight.' },
    { tier: 'INFO', safe: ['Monarch', 'Danaus plexippus'], danger: ['Viceroy', 'Limenitis archippus'], tell: 'A mimicry pair from different genera — look for the viceroy’s extra hindwing line. (No hazard — a teaching case.)' }
  ];

  // Rich text uses a deliberately tiny markup: <b>, <i>, and nesting of the two.
  // Anything else is literal text, so no HTML ever reaches the DOM.
  var EXPLAIN = [
    {
      title: 'Ranks are conventions, not facts',
      blocks: [
        { kind: 'p', text: 'Kingdom, phylum, class, order, family, genus, species — the ladder feels absolute, but the rungs are human agreements about where to draw lines on a continuously branching tree. Different authorities draw them differently.' },
        { kind: 'callout', text: 'Real example from this very tool: <b>GBIF ranks Squamata (snakes and lizards) as a <i>class</i></b>, leaving the "order" field empty. Other systems call Squamata an order, and place snakes in the suborder Serpentes. Our snake-safety rule was silently dead until we re-keyed it to <i>class</i> — because a rank is a label, and labels disagree.' },
        { kind: 'p', text: 'The number of ranks is not fixed either: biologists sprinkle in super-, sub-, and infra- ranks whenever the seven are not enough.' }
      ]
    },
    {
      title: 'Three ways to draw the same tree',
      blocks: [
        { kind: 'p', text: '<b>Linnaean ranks</b> (1735) sort life into nested boxes. <b>Cladistics</b> ignores rank and groups strictly by shared ancestry — every group must contain an ancestor and <i>all</i> its descendants. By that rule, "reptiles" is not a real group unless you include birds, and "fish" is not one unless you include us.' },
        { kind: 'p', text: '<b>The three-domain system</b> (Bacteria, Archaea, Eukarya) reorganised the top of the tree in 1990 around molecular data, demoting the old "five kingdoms." GBIF’s backbone — what the ID engine resolves against — is yet another synthesis, stitched from many sources.' },
        { kind: 'callout', text: 'None of these is "wrong." They answer different questions: how do we file it, versus how is it related?' }
      ]
    },
    {
      title: 'What even is a species?',
      blocks: [
        { kind: 'p', text: 'The word does a lot of quiet work. The <b>biological</b> species concept says a species is a group that interbreeds — but that fails for anything asexual, for fossils, and for organisms that hybridise. The <b>morphological</b> concept sorts by appearance — but <b>cryptic species</b> look identical yet cannot interbreed, and a single species can look wildly different by age, sex, or season.' },
        { kind: 'p', text: '<b>Ring species</b> break it outright: neighbouring populations around a ring all interbreed, except where the two ends meet — so they are one species and two at the same time.' },
        { kind: 'callout', text: 'This is exactly why a photo ID has honest limits: many organisms simply cannot be told apart by eye, which is why the engine shows a <i>range</i> of candidates and narrows confidence down the ladder rather than faking a single answer.' }
      ]
    },
    {
      title: 'The organisms that break the boxes',
      blocks: [
        { kind: 'p', text: '<b>Fungi</b> were classified as plants until about 1969; they are closer to animals. <b>Lichens</b> are not one organism at all — a fungus and an alga (or cyanobacterium) living as one. <b>Viruses</b> may not even be "alive," and sit awkwardly outside the tree. Bacteria swap genes sideways by <b>horizontal gene transfer</b>, so their "tree" is really a web.' },
        { kind: 'p', text: 'And charismatic misfits abound: the <b>platypus</b> (a mammal that lays eggs), the <b>red panda</b> (reshuffled among bears, raccoons, and finally its own family), <b>whales</b> (hoofed mammals nested inside the group that includes hippos).' }
      ]
    },
    {
      title: 'When lookalikes are not relatives',
      blocks: [
        { kind: 'p', text: '<b>Convergent evolution</b> makes unrelated organisms resemble each other because the same problem has the same good solutions. <b>Mimicry</b> takes it further: harmless species evolve to copy dangerous ones, or two defended species converge on one warning look.' },
        { kind: 'callout', text: 'This is the whole reason organism identification leads with safety. A resemblance can jump across huge evolutionary distances — so "it looks like the edible one" is never enough. The monarch and viceroy make the lesson friendly; the edible mushroom and its deadly twin make it deadly serious.' },
        { kind: 'p', text: 'So classification is not trivia. Knowing <i>how confidently</i> we can place an organism — and where the tree is genuinely uncertain — is the difference between a snack and a poisoning.' }
      ]
    },
    {
      title: 'How to read a tree without being fooled',
      blocks: [
        { kind: 'p', text: 'Read the <b>forks</b>, not the order of the names. Two animals are close relatives when the fork that joins them is recent. You can spin any fork like a hanging mobile, so the names change places, and the tree still says the same thing.' },
        { kind: 'p', text: 'Nothing at the tips is the ancestor of anything else at the tips. People did not come from chimpanzees. People and chimpanzees share an ancestor that was neither one.' },
        { kind: 'callout', text: 'There is no ladder and no top. A bacterium alive today has been evolving for exactly as long as you have.' }
      ]
    }
  ];

  var TIER_ORDER = ['DEADLY', 'CONTACT', 'MILD', 'INFO', 'SAFE'];
  var TIER_LABEL = {
    DEADLY: 'Can kill',
    CONTACT: 'Harmful to touch',
    MILD: 'Makes you ill',
    INFO: 'Teaching case',
    SAFE: 'No hazard rule'
  };
  var TIER_BLURB = {
    DEADLY: 'A confusion here has killed people. The tree is not a permission slip.',
    CONTACT: 'Touching or brushing against it causes injury — no eating required.',
    MILD: 'Not lethal, but a genuinely bad day.',
    INFO: 'No hazard at all. Here to teach how resemblance works.',
    SAFE: 'No hazard rule attached — which is not the same as "safe to eat."'
  };
  var RANK_LABEL = {
    root: 'All life', domain: 'Domain', kingdom: 'Kingdom', phylum: 'Phylum', class: 'Class',
    order: 'Order', suborder: 'Suborder', infraorder: 'Infraorder', family: 'Family', genus: 'Genus', species: 'Species'
  };
  var RANK_LADDER = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus', 'species'];

  var SAFETY_BANNER = 'Never eat, taste, or handle a wild organism based on this app. When in doubt, ask a human expert.';

  // ── Derived indexes (built once) ──────────────────────────────────────────
  var NODE_BY_NAME = Object.create(null);
  var PARENT_OF = Object.create(null);
  var ALL_NODES = [];

  (function indexTree(node, parent) {
    NODE_BY_NAME[node.name] = node;
    PARENT_OF[node.name] = parent ? parent.name : null;
    ALL_NODES.push(node);
    var kids = node.kids || [];
    for (var i = 0; i < kids.length; i++) indexTree(kids[i], node);
  })(TREE, null);

  function lineageOf(name) {
    var chain = [];
    var cursor = name;
    while (cursor && NODE_BY_NAME[cursor]) {
      chain.unshift(NODE_BY_NAME[cursor]);
      cursor = PARENT_OF[cursor];
    }
    return chain;
  }

  var COMPARE_PRESETS = Object.freeze([
    { id: 'agaricus-amanita', a: 'Agaricus', b: 'Amanita', label: 'Portobello vs. Death Cap' },
    { id: 'daucus-conium', a: 'Daucus', b: 'Conium', label: 'Wild Carrot vs. Poison Hemlock' },
    { id: 'morchella-gyromitra', a: 'Morchella', b: 'Gyromitra', label: 'True vs. False Morel' },
    { id: 'danaus-limenitis', a: 'Danaus', b: 'Limenitis', label: 'Monarch vs. Viceroy' },
    { id: 'agaricus-daucus', a: 'Agaricus', b: 'Daucus', label: 'Mushroom vs. Wild Carrot' }
  ]);

  function comparableTaxaList() {
    return ALL_NODES.filter(function (n) {
      return n.rank === 'genus' || !n.kids || !n.kids.length;
    });
  }

  function findLookalikeEdge(nameA, nameB) {
    var loA = String(nameA || '').toLowerCase();
    var loB = String(nameB || '').toLowerCase();
    if (!loA || !loB || loA === loB) return null;
    for (var i = 0; i < EDGES.length; i++) {
      var e = EDGES[i];
      var s = (String(e.safe[1] || '') + ' ' + String(e.safe[0] || '')).toLowerCase();
      var g = (String(e.danger[1] || '') + ' ' + String(e.danger[0] || '')).toLowerCase();
      var matchForward = s.indexOf(loA) !== -1 && g.indexOf(loB) !== -1;
      var matchReverse = s.indexOf(loB) !== -1 && g.indexOf(loA) !== -1;
      if (matchForward || matchReverse) return e;
    }
    return null;
  }

  function compareTaxaLineage(nameA, nameB) {
    var nodeA = NODE_BY_NAME[nameA] || null;
    var nodeB = NODE_BY_NAME[nameB] || null;
    if (!nodeA || !nodeB) {
      return { valid: false, summary: 'Choose two organisms from the tree to compare their shared lineage.' };
    }
    var chainA = lineageOf(nodeA.name);
    var chainB = lineageOf(nodeB.name);
    var shared = [];
    var minLen = Math.min(chainA.length, chainB.length);
    for (var i = 0; i < minLen; i++) {
      if (chainA[i].name === chainB[i].name) shared.push(chainA[i]);
      else break;
    }
    var lca = shared.length ? shared[shared.length - 1] : TREE;
    var branchA = chainA[shared.length] || null;
    var branchB = chainB[shared.length] || null;
    var sameTaxon = nodeA.name === nodeB.name;
    var isAncestor = !sameTaxon && (!branchA || !branchB);
    var divergenceRank = sameTaxon || isAncestor ? 'none' : ((branchA && branchA.rank) || (branchB && branchB.rank) || 'branch');
    var relationKind = sameTaxon
      ? 'same'
      : isAncestor
        ? 'ancestor'
        : (divergenceRank === 'genus' || divergenceRank === 'family')
          ? 'close'
          : (divergenceRank === 'kingdom' || divergenceRank === 'domain')
            ? 'distant'
            : 'moderate';
    var lookalikeEdge = findLookalikeEdge(nodeA.name, nodeB.name);
    var labelA = nodeA.name + (nodeA.common ? ' (' + nodeA.common + ')' : '');
    var labelB = nodeB.name + (nodeB.common ? ' (' + nodeB.common + ')' : '');
    var lcaRank = RANK_LABEL[lca.rank] || lca.rank;
    var divRankLabel = RANK_LABEL[divergenceRank] || divergenceRank;
    var summary = sameTaxon
      ? (labelA + ' compared with itself — identical lineage across ' + chainA.length + ' recorded ranks.')
      : isAncestor
        ? (labelA + ' and ' + labelB + ' sit on the same direct branch, sharing ' + lca.name + ' (' + lcaRank + ').')
        : (labelA + ' and ' + labelB + ' share ancestry down to ' + lcaRank + ' ' + lca.name +
            ', then split at ' + divRankLabel + ' (' + branchA.name + ' vs. ' + branchB.name + ').' +
            (lookalikeEdge ? (' Lookalike alert (' + lookalikeEdge.tier + '): ' + lookalikeEdge.tell) : ''));

    return {
      valid: true,
      sameTaxon: sameTaxon,
      isAncestor: isAncestor,
      nodeA: { name: nodeA.name, rank: nodeA.rank, common: nodeA.common || '', tier: nodeA.tier || null },
      nodeB: { name: nodeB.name, rank: nodeB.rank, common: nodeB.common || '', tier: nodeB.tier || null },
      lineageA: chainA.map(function (n) { return { name: n.name, rank: n.rank, common: n.common || '', tier: n.tier || null }; }),
      lineageB: chainB.map(function (n) { return { name: n.name, rank: n.rank, common: n.common || '', tier: n.tier || null }; }),
      shared: shared.map(function (n) { return { name: n.name, rank: n.rank, common: n.common || '' }; }),
      sharedDepth: shared.length,
      lca: { name: lca.name, rank: lca.rank, common: lca.common || '' },
      branchA: branchA ? { name: branchA.name, rank: branchA.rank, common: branchA.common || '' } : null,
      branchB: branchB ? { name: branchB.name, rank: branchB.rank, common: branchB.common || '' } : null,
      divergenceRank: divergenceRank,
      relationKind: relationKind,
      lookalikeEdge: lookalikeEdge,
      summary: summary
    };
  }

  function tieredNodes(tier) {
    return ALL_NODES.filter(function (node) { return node.tier === tier; });
  }

  function groupMembers(groupKey, excludeName) {
    return ALL_NODES.filter(function (node) {
      return node.group === groupKey && node.name !== excludeName;
    });
  }

  function plainObject(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  }

  // ── Whole-tree helpers: full lineage, shared group, search ────────────────
  var RANK_DEPTH = { root: 0, domain: 1, kingdom: 2, phylum: 3, class: 4, order: 5, suborder: 5.3, infraorder: 5.6, family: 6, genus: 7, species: 8 };
  var LEAF_NODES = ALL_NODES.filter(function (node) { return node.rank === 'genus'; });

  // First visit: the fungi open far enough to show the Amanita / Agaricus split,
  // and every other branch folded at its first interesting level.
  var DEFAULT_COLLAPSED = { Bacteria: true, Archaea: true, Chromista: true, Arthropoda: true, Chordata: true, Mollusca: true, Cnidaria: true, Echinodermata: true, Tracheophyta: true };

  // The lineage the tree draws, plus the GBIF ranks it does not.
  function fullLineage(name) {
    var rows = lineageOf(name).map(function (node) { return { name: node.name, rank: node.rank, drawn: true }; });
    var ranks = Object.prototype.hasOwnProperty.call(GBIF_RANKS, name) ? GBIF_RANKS[name].split('|') : null;
    if (!ranks) return rows;
    ['phylum', 'class', 'order', 'family'].forEach(function (rank, i) {
      if (!ranks[i]) return;
      if (rows.some(function (row) { return row.rank === rank || row.name === ranks[i]; })) return;
      var at = 0;
      while (at < rows.length && RANK_DEPTH[rows[at].rank] < RANK_DEPTH[rank]) at++;
      rows.splice(at, 0, { name: ranks[i], rank: rank, drawn: false });
    });
    return rows;
  }

  function sharedGroup(a, b) {
    var pathA = lineageOf(a);
    var pathB = lineageOf(b);
    if (!pathA.length || !pathB.length) return null;
    var i = 0;
    while (i < pathA.length && i < pathB.length && pathA[i] === pathB[i]) i++;
    return { group: pathA[i - 1], depth: i - 1, trunk: pathA.slice(0, i), branchA: pathA.slice(i), branchB: pathB.slice(i) };
  }

  function searchTaxa(query, limit) {
    var q = String(query == null ? '' : query).trim().toLowerCase();
    if (q.length < 2) return [];
    var hits = [];
    ALL_NODES.forEach(function (node, index) {
      var species = (node.ex || []).map(function (pair) { return pair.join(' '); }).join(' ').toLowerCase();
      var name = node.name.toLowerCase();
      var common = String(node.common || '').toLowerCase();
      var hidden = (Object.prototype.hasOwnProperty.call(GBIF_RANKS, node.name) ? GBIF_RANKS[node.name] : '').toLowerCase();
      var score = name === q ? 0
        : name.indexOf(q) === 0 ? 1
        : (' ' + common).search(new RegExp('[^a-z0-9]' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))) !== -1 ? 2
        : (' ' + species).indexOf(' ' + q) !== -1 ? 3
        : (name.indexOf(q) !== -1 || common.indexOf(q) !== -1 || species.indexOf(q) !== -1) ? 4
        : hidden.indexOf(q) !== -1 ? 5 : -1;
      if (score >= 0) hits.push({ node: node, score: score, index: index });
    });
    hits.sort(function (x, y) { return x.score - y.score || x.index - y.index; });
    var nodes = hits.map(function (hit) { return hit.node; });
    return limit ? nodes.slice(0, limit) : nodes;
  }

  // Pairs worth comparing. Each story says what the comparison teaches.
  var RELATIVE_PAIRS = [
    { id: 'dolphin_shark', a: 'Tursiops', b: 'Carcharodon', label: 'Dolphin and shark', story: 'Same body shape, distant relatives. Fast swimming favours a streamlined body with fins, so it evolved more than once. The dolphin is a mammal, closer to a bat than to any shark.' },
    { id: 'whale_hippo', a: 'Balaenoptera', b: 'Hippopotamus', label: 'Blue whale and hippo', story: 'Very different shapes, close relatives. DNA places hippos as the nearest living relatives of whales, and early fossil whales had hoofed-mammal ankle bones.' },
    { id: 'falcon_hawk', a: 'Falco', b: 'Buteo', label: 'Falcon and hawk', story: 'Both are birds, but neither is the other’s closest relative. Falcons are nearer to parrots and songbirds. This tree cannot show that, because it draws no box between class and genus here.' },
    { id: 'pill_pair', a: 'Armadillidium', b: 'Glomeris', label: 'Pill bug and pill millipede', story: 'Both roll into a ball. One is a crustacean and the other is a millipede. Rolling up evolved separately in each.' },
    { id: 'glider_pair', a: 'Glaucomys', b: 'Petaurus', label: 'Flying squirrel and sugar glider', story: 'Both glide on skin flaps, but the sugar glider is a marsupial. It is closer to a kangaroo than to any squirrel.' },
    { id: 'mushroom_human', a: 'Agaricus', b: 'Homo', label: 'Mushroom and human', story: 'The shared group is a whole domain, so they look very distant. Even so, fungi are closer to animals than to plants. The kingdoms in a ranked tree sit side by side and hide that.' },
    { id: 'bee_fly', a: 'Apis', b: 'Eristalis', label: 'Honey bee and drone fly', story: 'The fly copies the bee’s warning colours. Both are insects, but bees are closer to ants and flies are closer to mosquitoes.' },
    { id: 'apple_strawberry', a: 'Malus', b: 'Fragaria', label: 'Apple and strawberry', story: 'The fruits look nothing alike, but the flowers give the family away: both have five petals, like a wild rose.' },
    { id: 'snake_slowworm', a: 'Crotalus', b: 'Anguis', label: 'Rattlesnake and slow worm', story: 'Two animals without legs, but the slow worm is a lizard. Losing legs has happened many times among lizards.' },
    { id: 'portobello_deathcap', a: 'Agaricus', b: 'Amanita', label: 'Portobello and death cap', story: 'They share an order and split at family. A close shape and a close relative can still differ in the way that matters most.' }
  ];

  // ── Clade Lab: a cladogram of sixteen vertebrates ─────────────────────────
  // Shape checked against published phylogenies: lungfish as the closest living
  // fish to tetrapods (Meyer et al. 2021), turtles beside archosaurs (Chiari et al.
  // 2012), snakes with iguanas and geckos outside them (Pyron et al. 2013), and
  // bats outside carnivorans + hoofed mammals (Tsagkogeorga et al. 2013). That last
  // one is still debated, and the tool says so.
  function tipNode(id, icon) { return { id: id, icon: icon }; }
  function branchNode(id, kids) { return { id: id, kids: kids }; }
  var CLADOGRAM = branchNode('jawed', [
    tipNode('shark', '🦈'),
    branchNode('bony', [
      tipNode('salmon', '🐟'),
      branchNode('lobefin', [
        tipNode('lungfish', '🐠'),
        branchNode('tetrapod', [
          tipNode('frog', '🐸'),
          branchNode('amniote', [
            branchNode('sauropsid', [
              branchNode('squamate', [
                tipNode('gecko', '🦎'),
                branchNode('toxicofera', [tipNode('iguana', '🦎'), tipNode('snake', '🐍')])
              ]),
              branchNode('archelosaur', [
                tipNode('turtle', '🐢'),
                branchNode('archosaur', [tipNode('crocodile', '🐊'), tipNode('bird', '🐦')])
              ])
            ]),
            branchNode('mammal', [
              tipNode('platypus', '🥚'),
              branchNode('placental', [
                tipNode('human', '🧍'),
                branchNode('scrotifera', [
                  tipNode('bat', '🦇'),
                  branchNode('ferungulate', [
                    tipNode('dog', '🐕'),
                    branchNode('whippo', [tipNode('hippo', '🦛'), tipNode('whale', '🐋')])
                  ])
                ])
              ])
            ])
          ])
        ])
      ])
    ])
  ]);

  // Every name in the lab, in one place. The lab, its messages, and the practice
  // questions all read from here, so a translation can never half apply.
  function cladeWords(__alloT) {
    return {
      tips: {
        shark: __alloT('stem.organismid.tip_shark', 'Shark'), salmon: __alloT('stem.organismid.tip_salmon', 'Salmon'),
        lungfish: __alloT('stem.organismid.tip_lungfish', 'Lungfish'), frog: __alloT('stem.organismid.tip_frog', 'Frog'),
        gecko: __alloT('stem.organismid.tip_gecko', 'Gecko'), iguana: __alloT('stem.organismid.tip_iguana', 'Iguana'),
        snake: __alloT('stem.organismid.tip_snake', 'Snake'), turtle: __alloT('stem.organismid.tip_turtle', 'Turtle'),
        crocodile: __alloT('stem.organismid.tip_crocodile', 'Crocodile'), bird: __alloT('stem.organismid.tip_bird', 'Bird'),
        platypus: __alloT('stem.organismid.tip_platypus', 'Platypus'), human: __alloT('stem.organismid.tip_human', 'Human'),
        bat: __alloT('stem.organismid.tip_bat', 'Bat'), dog: __alloT('stem.organismid.tip_dog', 'Dog'),
        hippo: __alloT('stem.organismid.tip_hippo', 'Hippo'), whale: __alloT('stem.organismid.tip_whale', 'Whale')
      },
      branches: {
        jawed: [__alloT('stem.organismid.branch_jawed', 'Jawed vertebrates'), __alloT('stem.organismid.mark_jawed', 'jaws')],
        bony: [__alloT('stem.organismid.branch_bony', 'Bony vertebrates'), __alloT('stem.organismid.mark_bony', 'a skeleton of bone')],
        lobefin: [__alloT('stem.organismid.branch_lobefin', 'Lobe-finned fish and their descendants'), __alloT('stem.organismid.mark_lobefin', 'fins or limbs joined to the body by a single bone')],
        tetrapod: [__alloT('stem.organismid.branch_tetrapod', 'Tetrapods'), __alloT('stem.organismid.mark_tetrapod', 'four limbs with fingers or toes, later lost in snakes and reshaped in whales')],
        amniote: [__alloT('stem.organismid.branch_amniote', 'Amniotes'), __alloT('stem.organismid.mark_amniote', 'an egg with inner membranes that let the embryo develop away from open water')],
        sauropsid: [__alloT('stem.organismid.branch_sauropsid', 'Reptiles with birds included'), __alloT('stem.organismid.mark_sauropsid', 'tough scales built from a special family of proteins that feathers also use')],
        squamate: [__alloT('stem.organismid.branch_squamate', 'Lizards and snakes'), __alloT('stem.organismid.mark_squamate', 'very flexible skull joints')],
        toxicofera: [__alloT('stem.organismid.branch_toxicofera', 'Iguanas and snakes'), __alloT('stem.organismid.mark_dna', 'shared DNA evidence')],
        archelosaur: [__alloT('stem.organismid.branch_archelosaur', 'Turtles, crocodiles, and birds'), __alloT('stem.organismid.mark_dna', 'shared DNA evidence')],
        archosaur: [__alloT('stem.organismid.branch_archosaur', 'Crocodiles and birds'), __alloT('stem.organismid.mark_archosaur', 'a four-chambered heart, which mammals evolved separately')],
        mammal: [__alloT('stem.organismid.branch_mammal', 'Mammals'), __alloT('stem.organismid.mark_mammal', 'hair, and milk for the young')],
        placental: [__alloT('stem.organismid.branch_placental', 'Placental mammals'), __alloT('stem.organismid.mark_placental', 'a long pregnancy fed through a placenta')],
        scrotifera: [__alloT('stem.organismid.branch_scrotifera', 'Bats, dogs, hippos, and whales'), __alloT('stem.organismid.mark_scrotifera', 'shared DNA evidence, though scientists still debate exactly where bats join')],
        ferungulate: [__alloT('stem.organismid.branch_ferungulate', 'Dogs, hippos, and whales'), __alloT('stem.organismid.mark_dna', 'shared DNA evidence')],
        whippo: [__alloT('stem.organismid.branch_whippo', 'Hippos and whales'), __alloT('stem.organismid.mark_dna', 'shared DNA evidence')]
      }
    };
  }

  var CLADE_TIPS = [];
  var CLADE_NODES = [];
  (function indexClades(node, depth, parent) {
    node.depth = depth;
    node.parent = parent;
    if (!node.kids) { node.row = CLADE_TIPS.length; node.tips = [node.id]; CLADE_TIPS.push(node); return; }
    CLADE_NODES.push(node);
    node.tips = [];
    node.kids.forEach(function (kid) { indexClades(kid, depth + 1, node); node.tips = node.tips.concat(kid.tips); });
    node.row = (node.kids[0].row + node.kids[node.kids.length - 1].row) / 2;
  })(CLADOGRAM, 0, null);
  var CLADE_TIP_BY_ID = {};
  CLADE_TIPS.forEach(function (tip) { CLADE_TIP_BY_ID[tip.id] = tip; });

  // Selected ids in drawing order, with duplicates and unknown ids dropped.
  function cladeSelection(ids) {
    var list = Array.isArray(ids) ? ids : [];
    return CLADE_TIPS.filter(function (tip) { return list.indexOf(tip.id) !== -1; }).map(function (tip) { return tip.id; });
  }

  // Classify a set of tips.
  //   clade         the set is exactly every tip below its last shared ancestor
  //   paraphyletic  the ancestor belongs, and the set is explained by branches being
  //                 left out, with no branch having to rejoin
  //   polyphyletic  membership has to begin more than once
  // This is Farris's reading: treat "in the group" as a trait and rebuild it with
  // the fewest changes. A tie counts as polyphyletic, because then the group is no
  // better explained by one origin than by two.
  function classifyClade(ids) {
    var chosen = cladeSelection(ids);
    if (!chosen.length) return { kind: 'none', ids: [], missing: [], missingGroups: [], ancestor: null };
    if (chosen.length === 1) return { kind: 'single', ids: chosen, missing: [], missingGroups: [], ancestor: CLADE_TIP_BY_ID[chosen[0]] };
    var ancestor = CLADOGRAM;
    for (var next = ancestor; next;) {
      ancestor = next;
      next = null;
      (ancestor.kids || []).forEach(function (kid) {
        if (chosen.every(function (id) { return kid.tips.indexOf(id) !== -1; })) next = kid;
      });
    }
    var missing = ancestor.tips.filter(function (id) { return chosen.indexOf(id) === -1; });
    // The biggest whole branches that were left out, so the message can say
    // "every tetrapod" instead of listing twelve animals.
    var missingGroups = [];
    (function collect(node) {
      var absent = node.tips.filter(function (id) { return chosen.indexOf(id) === -1; }).length;
      if (absent === node.tips.length) { missingGroups.push(node); return; }
      if (absent) (node.kids || []).forEach(collect);
    })(ancestor);
    if (!missing.length) return { kind: 'clade', ids: chosen, missing: missing, missingGroups: missingGroups, ancestor: ancestor };

    // cost[state] = [changes, gains], compared changes first and then gains.
    function better(x, y) { return x[0] !== y[0] ? (x[0] < y[0] ? x : y) : (x[1] <= y[1] ? x : y); }
    function costs(node) {
      if (!node.kids) return chosen.indexOf(node.id) !== -1 ? { inside: [0, 0], outside: [Infinity, 0] } : { inside: [Infinity, 0], outside: [0, 0] };
      var total = { inside: [0, 0], outside: [0, 0] };
      node.kids.forEach(function (kid) {
        var c = costs(kid);
        var fromIn = better(c.inside, [c.outside[0] + 1, c.outside[1]]);
        var fromOut = better(c.outside, [c.inside[0] + 1, c.inside[1] + 1]);
        total.inside = [total.inside[0] + fromIn[0], total.inside[1] + fromIn[1]];
        total.outside = [total.outside[0] + fromOut[0], total.outside[1] + fromOut[1]];
      });
      return total;
    }
    var best = costs(ancestor);
    var oneOrigin = best.inside[0] < best.outside[0] && best.inside[1] === 0;
    return { kind: oneOrigin ? 'paraphyletic' : 'polyphyletic', ids: chosen, missing: missing, missingGroups: missingGroups, ancestor: ancestor };
  }

  var CLADE_PRESETS = [
    { id: 'fish', ids: ['shark', 'salmon', 'lungfish'] },
    { id: 'reptiles', ids: ['gecko', 'iguana', 'snake', 'turtle', 'crocodile'] },
    { id: 'lizards', ids: ['gecko', 'iguana'] },
    { id: 'fliers', ids: ['bird', 'bat'] },
    { id: 'warm', ids: ['bird', 'platypus', 'human', 'bat', 'dog', 'hippo', 'whale'] },
    { id: 'finned', ids: ['shark', 'salmon', 'lungfish', 'whale'] },
    { id: 'mammals', ids: ['platypus', 'human', 'bat', 'dog', 'hippo', 'whale'] }
  ];

  function sameSet(a, b) {
    return a.length === b.length && a.every(function (id) { return b.indexOf(id) !== -1; });
  }
  var CLADE_MISSIONS = [
    { id: 'lizards', check: function (r) { return r.kind === 'clade' && sameSet(r.ids, ['gecko', 'iguana', 'snake']); } },
    { id: 'croc', check: function (r) { return sameSet(r.ids, ['crocodile', 'bird']); } },
    { id: 'swim', check: function (r) { return r.kind === 'polyphyletic' && r.ids.length === 2 && r.ids.indexOf('whale') !== -1 && ['shark', 'salmon', 'lungfish'].indexOf(r.ids[0]) !== -1; } },
    { id: 'five', check: function (r) { return r.kind === 'clade' && r.ids.length === 5; } },
    { id: 'reptiles', check: function (r) { return r.kind === 'clade' && r.ancestor.id === 'sauropsid'; } },
    { id: 'fish', check: function (r) { return r.kind === 'clade' && r.ancestor.id === 'jawed'; } }
  ];
  function cladePresetLabels(__alloT) {
    return {
      fish: __alloT('stem.organismid.preset_fish', 'Fish'),
      reptiles: __alloT('stem.organismid.preset_reptiles', 'Reptiles, everyday meaning'),
      lizards: __alloT('stem.organismid.preset_lizards', 'Lizards'),
      fliers: __alloT('stem.organismid.preset_fliers', 'Animals that fly'),
      warm: __alloT('stem.organismid.preset_warm', 'Warm-blooded animals'),
      finned: __alloT('stem.organismid.preset_finned', 'Animals shaped for swimming'),
      mammals: __alloT('stem.organismid.preset_mammals', 'Mammals')
    };
  }
  function cladeMissionTexts(__alloT) {
    return {
      lizards: __alloT('stem.organismid.mission_lizards', 'Start with Gecko and Iguana. Add one animal to make a complete branch.'),
      croc: __alloT('stem.organismid.mission_croc', 'Find the crocodile’s closest relative here. Choose just the two of them.'),
      swim: __alloT('stem.organismid.mission_swim', 'Choose two fish-shaped swimmers that sit on separate branches.'),
      five: __alloT('stem.organismid.mission_five', 'Build a complete branch with exactly five animals.'),
      reptiles: __alloT('stem.organismid.mission_reptiles', 'Turn the everyday group "reptiles" into a complete branch.'),
      fish: __alloT('stem.organismid.mission_fish', 'Turn "fish" into a complete branch. How many animals have to join?')
    };
  }

  // ── Key Builder: students write a branching key and score it ──────────────
  function traitRow(id, name, icon, bits, traitIds) {
    var traits = {};
    traitIds.forEach(function (key, i) { traits[key] = bits.charAt(i) === '1' ? 1 : 0; });
    return { id: id, name: name, icon: icon, traits: traits };
  }
  var CRITTER_TRAITS = ['oneEye', 'antennae', 'wings', 'spots', 'tail', 'legs', 'mouth'];
  var LIVING_TRAITS = ['backbone', 'wings', 'feathers', 'milk', 'water', 'jointed', 'leaves', 'seeds', 'cells'];
  var KEY_SETS = {
    critters: {
      traits: CRITTER_TRAITS,
      items: [
        traitRow('blip', 'Blip', '', '1110011', CRITTER_TRAITS),
        traitRow('dozu', 'Dozu', '', '1101001', CRITTER_TRAITS),
        traitRow('fenn', 'Fenn', '', '1011011', CRITTER_TRAITS),
        traitRow('grix', 'Grix', '', '1000111', CRITTER_TRAITS),
        traitRow('lomo', 'Lomo', '', '0110011', CRITTER_TRAITS),
        traitRow('nubb', 'Nubb', '', '0100001', CRITTER_TRAITS),
        traitRow('plov', 'Plov', '', '0010011', CRITTER_TRAITS),
        traitRow('zill', 'Zill', '', '0001011', CRITTER_TRAITS)
      ]
    },
    living: {
      traits: LIVING_TRAITS,
      items: [
        traitRow('bee', 'Honey bee', '🐝', '010001001', LIVING_TRAITS),
        traitRow('lobster', 'Lobster', '🦞', '000011001', LIVING_TRAITS),
        traitRow('crow', 'Crow', '🐦', '111000001', LIVING_TRAITS),
        traitRow('bat', 'Bat', '🦇', '110100001', LIVING_TRAITS),
        traitRow('dolphin', 'Dolphin', '🐬', '100110001', LIVING_TRAITS),
        traitRow('salmon', 'Salmon', '🐟', '100010001', LIVING_TRAITS),
        traitRow('oak', 'Oak', '🌳', '000000111', LIVING_TRAITS),
        traitRow('fern', 'Wood fern', '🌿', '000000101', LIVING_TRAITS)
      ]
    }
  };
  var KEY_SET_IDS = ['critters', 'living'];

  function keyItems(setId, ids) {
    return KEY_SETS[setId].items.filter(function (item) { return ids.indexOf(item.id) !== -1; });
  }

  // Build the key a student has described so far. `plan` maps a path of answers
  // ('' for the first question, then 'y', 'yn', ...) to a trait id.
  function buildKey(setId, plan) {
    var set = KEY_SETS[setId];
    var choices = plainObject(plan);
    return (function node(items, path) {
      var ids = items.map(function (item) { return item.id; });
      if (items.length === 1) return { path: path, ids: ids, kind: 'end' };
      var trait = set.traits.indexOf(choices['q' + path]) !== -1 ? choices['q' + path] : null;
      if (!trait) return { path: path, ids: ids, kind: 'open', trait: null };
      var yes = items.filter(function (item) { return item.traits[trait] === 1; });
      var no = items.filter(function (item) { return item.traits[trait] !== 1; });
      if (!yes.length || !no.length) return { path: path, ids: ids, kind: 'stuck', trait: trait };
      return { path: path, ids: ids, kind: 'split', trait: trait, yes: node(yes, path + 'y'), no: node(no, path + 'n') };
    })(set.items, '');
  }

  // The fewest questions, on average, that any key for this set could need.
  var BEST_AVERAGE = {};
  function bestAverage(setId) {
    if (BEST_AVERAGE[setId] !== undefined) return BEST_AVERAGE[setId];
    var set = KEY_SETS[setId];
    var memo = {};
    function total(items) {
      if (items.length < 2) return 0;
      var id = items.map(function (item) { return item.id; }).join('|');
      if (memo[id] !== undefined) return memo[id];
      var best = Infinity;
      set.traits.forEach(function (trait) {
        var yes = items.filter(function (item) { return item.traits[trait] === 1; });
        if (!yes.length || yes.length === items.length) return;
        var no = items.filter(function (item) { return item.traits[trait] !== 1; });
        best = Math.min(best, items.length + total(yes) + total(no));
      });
      memo[id] = best;
      return best;
    }
    BEST_AVERAGE[setId] = total(set.items) / set.items.length;
    return BEST_AVERAGE[setId];
  }

  function scoreKey(setId, plan) {
    var tree = buildKey(setId, plan);
    var ends = 0, steps = 0, longest = 0, open = 0, stuck = 0;
    (function walk(node) {
      if (node.kind === 'end') { ends++; steps += node.path.length; longest = Math.max(longest, node.path.length); return; }
      if (node.kind === 'open') { open++; return; }
      if (node.kind === 'stuck') { stuck++; return; }
      walk(node.yes); walk(node.no);
    })(tree);
    var size = KEY_SETS[setId].items.length;
    var best = bestAverage(setId);
    var complete = ends === size;
    return { tree: tree, complete: complete, sorted: ends, size: size, open: open, stuck: stuck,
      average: complete ? steps / size : null, longest: longest, best: best, isBest: complete && Math.abs(steps / size - best) < 1e-9 };
  }

  // The key as numbered couplets, the way a field guide prints one.
  function keyCouplets(setId, plan) {
    var rows = [];
    var queue = [buildKey(setId, plan)];
    if (queue[0].kind !== 'split') return rows;
    var count = 1;
    queue[0].number = 1;
    function target(child) {
      if (child.kind === 'end') return { name: keyItems(setId, child.ids)[0].name };
      if (child.kind !== 'split') return { unfinished: true };
      child.number = ++count;
      queue.push(child);
      return { go: child.number };
    }
    while (queue.length) {
      var node = queue.shift();
      rows.push({ number: node.number, trait: node.trait, yes: target(node.yes), no: target(node.no) });
    }
    return rows;
  }

  // Follow a finished key with a list of 'y' / 'n' answers.
  function followKey(setId, plan, answers) {
    var node = buildKey(setId, plan);
    var steps = [];
    var list = Array.isArray(answers) ? answers : [];
    for (var i = 0; i < list.length && node.kind === 'split'; i++) {
      if (list[i] !== 'y' && list[i] !== 'n') break;
      steps.push({ trait: node.trait, answer: list[i] });
      node = list[i] === 'y' ? node.yes : node.no;
    }
    return { node: node, steps: steps };
  }

  // ── Mystery hunt: name one of sixteen with yes-or-no questions ────────────
  // A question, or a guess at one name, always cuts the list in two. The engine
  // below knows the best plan, so it can say how good each question was, and it
  // can play the asking side itself.
  var HUNT_TRAITS = ['backbone', 'light', 'water', 'legs', 'manyLegs', 'flies', 'eggs', 'feathers', 'milk', 'seeds'];
  var HUNT_ITEMS = [
    traitRow('bee', 'Honey bee', '🐝', '0001111000', HUNT_TRAITS),
    traitRow('spider', 'Garden spider', '🕷️', '0001101000', HUNT_TRAITS),
    traitRow('lobster', 'Lobster', '🦞', '0011101000', HUNT_TRAITS),
    traitRow('mushroom', 'Field mushroom', '🍄', '0000000000', HUNT_TRAITS),
    traitRow('salmon', 'Salmon', '🐟', '1010001000', HUNT_TRAITS),
    traitRow('tortoise', 'Tortoise', '🐢', '1001001000', HUNT_TRAITS),
    traitRow('python', 'Python', '🐍', '1000001000', HUNT_TRAITS),
    traitRow('crow', 'Crow', '🐦', '1001011100', HUNT_TRAITS),
    traitRow('ostrich', 'Ostrich', '🥚', '1001001100', HUNT_TRAITS),
    traitRow('bat', 'Bat', '🦇', '1001010010', HUNT_TRAITS),
    traitRow('dolphin', 'Dolphin', '🐬', '1010000010', HUNT_TRAITS),
    traitRow('horse', 'Horse', '🐎', '1001000010', HUNT_TRAITS),
    traitRow('oak', 'Oak tree', '🌳', '0100000001', HUNT_TRAITS),
    traitRow('fern', 'Wood fern', '🌿', '0100000000', HUNT_TRAITS),
    traitRow('lily', 'Water lily', '🌸', '0110000001', HUNT_TRAITS),
    traitRow('kelp', 'Giant kelp', '🌊', '0110000000', HUNT_TRAITS)
  ];
  var HUNT_IDS = HUNT_ITEMS.map(function (item) { return item.id; });

  function huntItem(id) { return HUNT_ITEMS[HUNT_IDS.indexOf(id)] || null; }
  // A step is { q: trait or 'is:<id>', a: 1 or 0 }.
  function huntYes(item, q) { return q.slice(0, 3) === 'is:' ? item.id === q.slice(3) : item.traits[q] === 1; }
  function huntAsk(q) { return typeof q === 'string' && (HUNT_TRAITS.indexOf(q) !== -1 || (q.slice(0, 3) === 'is:' && HUNT_IDS.indexOf(q.slice(3)) !== -1)); }
  function huntSteps(list) {
    var used = {};
    return (Array.isArray(list) ? list : []).filter(function (step) {
      if (!step || !huntAsk(step.q) || used[step.q]) return false;
      used[step.q] = true;
      return true;
    }).slice(0, 26).map(function (step) { return { q: step.q, a: step.a ? 1 : 0 }; });
  }
  function huntLeft(steps) {
    return HUNT_ITEMS.filter(function (item) { return steps.every(function (step) { return huntYes(item, step.q) === !!step.a; }); }).map(function (item) { return item.id; });
  }
  function huntCut(ids, q) { return ids.filter(function (id) { return huntYes(huntItem(id), q); }).length; }

  // The fewest questions still needed: added up over everything left. A name is
  // sure once one is left, so the last question is the one that leaves one.
  var HUNT_MEMO = {};
  function huntTotal(ids) {
    if (ids.length < 2) return 0;
    var key = ids.join('|');
    if (HUNT_MEMO[key]) return HUNT_MEMO[key].total;
    var best = { total: Infinity, q: null };
    HUNT_TRAITS.concat(ids.length < 5 ? ids.map(function (id) { return 'is:' + id; }) : []).forEach(function (q) {
      var yes = ids.filter(function (id) { return huntYes(huntItem(id), q); });
      if (!yes.length || yes.length === ids.length) return;
      var no = ids.filter(function (id) { return yes.indexOf(id) === -1; });
      var total = ids.length + huntTotal(yes) + huntTotal(no);
      if (total < best.total) best = { total: total, q: q };
    });
    HUNT_MEMO[key] = best;
    return best.total;
  }
  function huntBest(ids) { huntTotal(ids); return ids.length < 2 ? null : HUNT_MEMO[ids.join('|')].q; }
  function huntPar() { return huntTotal(HUNT_IDS) / HUNT_IDS.length; }

  // How good was each question? It is judged by how evenly it cuts the list, not
  // by the answer, so a lucky guess is still a guess.
  function huntReview(steps) {
    var past = [];
    return steps.map(function (step) {
      var before = huntLeft(past);
      var yes = huntCut(before, step.q), no = before.length - yes;
      var evenest = 0;
      HUNT_TRAITS.forEach(function (q) { var y = huntCut(before, q); evenest = Math.max(evenest, Math.min(y, before.length - y)); });
      if (before.length > 1) evenest = Math.max(evenest, 1);
      past = past.concat([step]);
      var small = Math.min(yes, no);
      return { q: step.q, a: step.a, before: before.length, after: step.a ? yes : no, yes: yes, no: no, evenest: evenest,
        grade: small === 0 ? 'empty' : small === evenest ? 'best' : small * 2 >= evenest ? 'fine' : 'weak' };
    });
  }

  function huntQuestions(__alloT) {
    var words = traitWords(__alloT);
    return {
      backbone: words.backbone, water: words.water, legs: words.legs, feathers: words.feathers, milk: words.milk, seeds: words.seeds,
      light: [__alloT('stem.organismid.ask_light', 'Does it make its own food from light?'), __alloT('stem.organismid.yes_light', 'Makes its own food from light'), __alloT('stem.organismid.no_light', 'Does not make food from light')],
      manyLegs: [__alloT('stem.organismid.ask_many_legs', 'Does it have six or more legs?'), __alloT('stem.organismid.yes_many_legs', 'Six or more legs'), __alloT('stem.organismid.no_many_legs', 'Fewer than six legs')],
      flies: [__alloT('stem.organismid.ask_flies', 'Can it fly?'), __alloT('stem.organismid.yes_flies', 'Can fly'), __alloT('stem.organismid.no_flies', 'Cannot fly')],
      eggs: [__alloT('stem.organismid.ask_eggs', 'Does its kind lay eggs?'), __alloT('stem.organismid.yes_eggs', 'Its kind lays eggs'), __alloT('stem.organismid.no_eggs', 'Its kind lays no eggs')]
    };
  }
  function huntNames(__alloT) {
    return {
      bee: __alloT('stem.organismid.hunt_bee', 'Honey bee'), spider: __alloT('stem.organismid.hunt_spider', 'Garden spider'), lobster: __alloT('stem.organismid.hunt_lobster', 'Lobster'), mushroom: __alloT('stem.organismid.hunt_mushroom', 'Field mushroom'),
      salmon: __alloT('stem.organismid.hunt_salmon', 'Salmon'), tortoise: __alloT('stem.organismid.hunt_tortoise', 'Tortoise'), python: __alloT('stem.organismid.hunt_python', 'Python'), crow: __alloT('stem.organismid.hunt_crow', 'Crow'),
      ostrich: __alloT('stem.organismid.hunt_ostrich', 'Ostrich'), bat: __alloT('stem.organismid.hunt_bat', 'Bat'), dolphin: __alloT('stem.organismid.hunt_dolphin', 'Dolphin'), horse: __alloT('stem.organismid.hunt_horse', 'Horse'),
      oak: __alloT('stem.organismid.hunt_oak', 'Oak tree'), fern: __alloT('stem.organismid.hunt_fern', 'Wood fern'), lily: __alloT('stem.organismid.hunt_lily', 'Water lily'), kelp: __alloT('stem.organismid.hunt_kelp', 'Giant kelp')
    };
  }

  // ── Open-Citation Time Tree: when vertebrate branches split ────────────────
  // Million years ago: [midpoint estimate, fossil/molecular min, max, peer-reviewed source].
  // Grounded in openly published paleontological & phylogenomic syntheses:
  // Benton et al. (2015) Palaeontologia Electronica 18.1.1FC; Simoes et al. (2018) Nature;
  // Foley et al. (2023) Science; Parfrey et al. (2011) PNAS; ICS 2024 Chart.
  var TIME_SPLITS = {
    jawed: [445, 422, 473, 'Benton et al. (2015)'],
    bony: [425, 419, 440, 'Benton et al. (2015)'],
    lobefin: [408, 393, 419, 'Benton et al. (2015)'],
    tetrapod: [355, 337, 375, 'Benton et al. (2015)'],
    amniote: [318, 312, 330, 'Benton et al. (2015)'],
    sauropsid: [256, 252, 265, 'Benton et al. (2015)'],
    squamate: [195, 175, 215, 'Simoes et al. (2018)'],
    toxicofera: [165, 148, 182, 'Simoes et al. (2018)'],
    archelosaur: [251, 244, 258, 'Benton et al. (2015)'],
    archosaur: [246, 238, 252, 'Benton et al. (2015)'],
    mammal: [180, 164, 201, 'Benton et al. (2015)'],
    placental: [90, 66, 115, 'Foley et al. (2023)'],
    scrotifera: [80, 65, 96, 'Foley et al. (2023)'],
    ferungulate: [76, 64, 90, 'Foley et al. (2023)'],
    whippo: [55, 50, 62, 'Benton et al. (2015)']
  };
  // Open-literature consensus divergence times (Ma) against human for the 10 UniProt cytochrome c species
  // (Benton et al. 2015; Foley et al. 2023; Parfrey et al. 2011 PNAS).
  var TIME_PROTEIN = { monkey: 28, horse: 90, chicken: 318, turtle: 318, bullfrog: 355, tuna: 425, fly: 650, yeast: 1100, wheat: 1500 };
  var TIME_SPAN = 480;
  var TIME_EVENTS = [['forest', 390], ['permian', 252], ['dinos', 230], ['impact', 66], ['today', 0]];
  // age: million years ago (ICS 2024 / Paleobiology Database formation midpoints). line: branch it belongs on.
  var TIME_FOSSILS = [
    { id: 'tiktaalik', age: 375, line: 'tetrapod' }, { id: 'dimetrodon', age: 290, line: 'mammal' }, { id: 'odontochelys', age: 220, line: 'turtle' },
    { id: 'archaeopteryx', age: 150, line: 'bird' }, { id: 'trex', age: 67, line: 'bird' }, { id: 'pakicetus', age: 50, line: 'whale' }
  ];
  var TIME_ROUND = 5;
  function timeOf(node) { return node.kids ? TIME_SPLITS[node.id][0] : 0; }
  function timeLines(at) {
    if (at >= timeOf(CLADOGRAM)) return [CLADOGRAM];
    return CLADE_NODES.concat(CLADE_TIPS).filter(function (node) { return node.parent && timeOf(node) <= at && at < timeOf(node.parent); }).sort(function (a, b) { return a.row - b.row; });
  }
  function timeShared(a, b) {
    var found = CLADOGRAM;
    CLADE_NODES.forEach(function (node) { if (node.depth > found.depth && node.tips.indexOf(a) !== -1 && node.tips.indexOf(b) !== -1) found = node; });
    return found;
  }
  function timeAsks(seed) {
    var random = seededRandom(seed);
    return shuffled(CLADE_NODES.filter(function (node) { return node.id !== 'jawed' && node.id !== 'whippo'; }), random).slice(0, TIME_ROUND).map(function (node) {
      return { node: node, a: pickOne(node.kids[0].tips, random), b: pickOne(node.kids[1].tips, random) };
    });
  }
  function timeWindow(node, known) {
    var low = 0, high = TIME_SPAN;
    for (var up = node.parent; up; up = up.parent) if (known.indexOf(up.id) !== -1) { high = Math.min(high, timeOf(up)); }
    (function down(at) { (at.kids || []).forEach(function (kid) { if (kid.kids && known.indexOf(kid.id) !== -1) low = Math.max(low, timeOf(kid)); down(kid); }); })(node);
    return [low, high];
  }
  function timeGrade(node, guess) {
    var row = TIME_SPLITS[node.id], miss = Math.abs(guess - row[0]);
    return { miss: miss, kind: guess >= row[1] && guess <= row[2] ? 'inside' : miss <= Math.max(10, row[0] * 0.12) ? 'near' : 'far' };
  }
  function timeRound(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.seed !== 'number' || !isFinite(raw.seed)) return null;
    var asks = timeAsks(raw.seed), known = ['jawed', 'whippo'], middle = 0, rows = [];
    (Array.isArray(raw.done) ? raw.done : []).slice(0, TIME_ROUND).every(function (guess, i) {
      if (typeof guess !== 'number' || !(guess >= 0 && guess <= TIME_SPAN)) return false;
      var range = timeWindow(asks[i].node, known);
      rows.push(Object.assign({ guess: Math.round(guess), ask: asks[i] }, timeGrade(asks[i].node, Math.round(guess))));
      middle += Math.abs((range[0] + range[1]) / 2 - timeOf(asks[i].node));
      known.push(asks[i].node.id);
      return true;
    });
    var over = rows.length === TIME_ROUND;
    return {
      seed: raw.seed, asks: asks, rows: rows, known: known, seen: rows.length > 0 && raw.seen === true, over: over,
      average: rows.length ? Math.round(rows.reduce(function (sum, row) { return sum + row.miss; }, 0) / rows.length) : 0, middle: over ? Math.round(middle / TIME_ROUND) : 0
    };
  }
  function timeFossilsDone(d) {
    var done = plainObject(d && d.fossilDone);
    return TIME_FOSSILS.filter(function (fossil) { return done[fossil.id]; }).length;
  }

  // ── Practice: generated questions ─────────────────────────────────────────
  var PRACTICE_SKILLS = ['closer', 'shared', 'ranks', 'names', 'clades'];
  var PRACTICE_LENGTH = 8;
  var PRACTICE_MASTERY = 4;

  // Small seeded generator, so one saved number replays the same question.
  function seededRandom(seed) {
    var s = (Math.floor(Number(seed)) || 1) >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pickOne(list, random) { return list[Math.floor(random() * list.length)]; }
  function shuffled(list, random) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var hold = out[i]; out[i] = out[j]; out[j] = hold;
    }
    return out;
  }
  function plainName(node) { return node.common ? node.common + ' (' + node.name + ')' : node.name; }
  function sayEnglish(key, fallback) { return fallback; }
  function fill(text, values) {
    return String(text).replace(/\{(\w+)\}/g, function (whole, name) {
      return Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : whole;
    });
  }

  function rankWords(__alloT) {
    return {
      root: __alloT('stem.organismid.rank_root', 'all life'), domain: __alloT('stem.organismid.rank_domain', 'domain'),
      kingdom: __alloT('stem.organismid.rank_kingdom', 'kingdom'), phylum: __alloT('stem.organismid.rank_phylum', 'phylum'),
      class: __alloT('stem.organismid.rank_class', 'class'), order: __alloT('stem.organismid.rank_order', 'order'),
      suborder: __alloT('stem.organismid.rank_suborder', 'suborder'), infraorder: __alloT('stem.organismid.rank_infraorder', 'infraorder'),
      family: __alloT('stem.organismid.rank_family', 'family'), genus: __alloT('stem.organismid.rank_genus', 'genus'),
      species: __alloT('stem.organismid.rank_species', 'species')
    };
  }

  function cladeVerdictLabels(__alloT) {
    return {
      clade: __alloT('stem.organismid.verdict_clade', 'A complete branch'),
      paraphyletic: __alloT('stem.organismid.verdict_paraphyletic', 'One branch with someone left out'),
      polyphyletic: __alloT('stem.organismid.verdict_polyphyletic', 'Pieces of separate branches')
    };
  }

  function explainClade(result, __alloT) {
    __alloT = __alloT || sayEnglish;
    if (result.kind === 'none') return __alloT('stem.organismid.clade_none', 'Choose at least two animals to make a group.');
    if (result.kind === 'single') return __alloT('stem.organismid.clade_single', 'One animal is just a tip of the tree. Add another to make a group worth testing.');
    var words = cladeWords(__alloT);
    if (result.kind === 'clade') {
      return fill(__alloT('stem.organismid.clade_why', 'Everyone here who descends from one shared ancestor is in the group. Biologists call that a clade, or a monophyletic group. Branch: {branch}. What marks it: {mark}.'),
        { branch: words.branches[result.ancestor.id][0], mark: words.branches[result.ancestor.id][1] });
    }
    var left = result.missingGroups.map(function (node) { return node.kids ? words.branches[node.id][0] : words.tips[node.id]; }).join('; ');
    return fill(result.kind === 'paraphyletic'
      ? __alloT('stem.organismid.paraphyletic_why', 'These animals share one ancestor, but part of its family is missing: {missing}. Biologists call this a paraphyletic group.')
      : __alloT('stem.organismid.polyphyletic_why', 'These animals sit on separate branches. The ancestor they share also led to these, which the group skips: {missing}. Biologists call this a polyphyletic group.'),
    { missing: left });
  }

  var MAIN_RANKS = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus', 'species'];

  function makeQuestion(skill, seed, __alloT) {
    __alloT = __alloT || sayEnglish;
    var random = seededRandom(seed);
    var named = LEAF_NODES.filter(function (node) { return node.common; });
    var ranks = rankWords(__alloT);
    var guard, a, b, c;
    if (skill === 'closer') {
      for (guard = 0; guard < 400; guard++) {
        a = pickOne(named, random); b = pickOne(named, random); c = pickOne(named, random);
        if (a === b || a === c || b === c) continue;
        var near = sharedGroup(a.name, b.name);
        var far = sharedGroup(a.name, c.name);
        // Keep all three inside one kingdom. "Rose or falcon?" is too easy to teach much.
        if (near.depth <= far.depth || far.depth < 2) continue;
        return {
          skill: skill, prompt: fill(__alloT('stem.organismid.q_closer', 'Which one is the closer relative of {name}?'), { name: plainName(a) }),
          options: shuffled([{ id: b.name, label: plainName(b) }, { id: c.name, label: plainName(c) }], random), answer: b.name,
          why: fill(__alloT('stem.organismid.q_closer_why', '{a} and {b} are both in {near}. To include {c} you have to go up to {far}, a bigger and older group.'),
            { a: a.name, b: b.name, c: c.name, near: near.group.name, far: far.group.name })
        };
      }
      return null;
    }
    if (skill === 'shared') {
      for (guard = 0; guard < 400; guard++) {
        a = pickOne(named, random); b = pickOne(named, random);
        if (a === b) continue;
        var link = sharedGroup(a.name, b.name);
        if (link.depth < 2) continue;
        var above = link.trunk[link.depth - 1];
        var groups = [link.group, above];
        if (link.branchA.length > 1) groups.push(link.branchA[0]);
        if (link.branchB.length > 1) groups.push(link.branchB[0]);
        if (groups.length < 3) continue;
        return {
          skill: skill, prompt: fill(__alloT('stem.organismid.q_shared', 'What is the smallest group in this tree that holds both {a} and {b}?'), { a: plainName(a), b: plainName(b) }),
          options: shuffled(groups, random).map(function (node) { return { id: node.name, label: node.name + ' (' + ranks[node.rank] + ')' }; }), answer: link.group.name,
          why: fill(__alloT('stem.organismid.q_shared_why', 'Both sit inside {group}. One step lower, they go separate ways. {above} holds both too, but it is bigger than it needs to be.'), { group: link.group.name, above: above.name })
        };
      }
      return null;
    }
    if (skill === 'ranks') {
      var at = 1 + Math.floor(random() * (MAIN_RANKS.length - 2));
      var rank = MAIN_RANKS[at];
      if (random() < 0.5) {
        var bigger = MAIN_RANKS[Math.floor(random() * at)];
        var smaller = shuffled(MAIN_RANKS.slice(at + 1), random).slice(0, 2);
        return {
          skill: skill, prompt: fill(__alloT('stem.organismid.q_nest', 'Two living things belong to the same {rank}. What else must they share?'), { rank: ranks[rank] }),
          options: shuffled([bigger].concat(smaller), random).map(function (r) { return { id: r, label: fill(__alloT('stem.organismid.q_nest_option', 'The same {rank}'), { rank: ranks[r] }) }; }), answer: bigger,
          why: fill(__alloT('stem.organismid.q_nest_why', 'Ranks nest like boxes. Each {rank} sits inside one {bigger}, so sharing the smaller box means sharing the bigger one. It tells you nothing certain about boxes that are smaller still.'), { rank: ranks[rank], bigger: ranks[bigger] })
        };
      }
      var next = MAIN_RANKS[at + 1];
      var others = shuffled(MAIN_RANKS.filter(function (r) { return r !== next && r !== rank; }), random).slice(0, 3);
      return {
        skill: skill, prompt: fill(__alloT('stem.organismid.q_next', 'Of the seven main ranks, which one comes just below {rank}?'), { rank: ranks[rank] }),
        options: shuffled([next].concat(others), random).map(function (r) { return { id: r, label: ranks[r] }; }), answer: next,
        why: fill(__alloT('stem.organismid.q_next_why', 'From biggest to smallest: {list}.'), { list: MAIN_RANKS.map(function (r) { return ranks[r]; }).join(', ') })
      };
    }
    if (skill === 'names') {
      var species = pickOne(LEAF_NODES.filter(function (node) { return node.ex && node.ex.length; }), random);
      var pair = pickOne(species.ex, random);
      var words = pair[0].split(' ');
      var upper = words[1].charAt(0).toUpperCase() + words[1].slice(1);
      var lower = words[0].toLowerCase();
      return {
        skill: skill, prompt: fill(__alloT('stem.organismid.q_name', 'Which scientific name is written correctly? (Common name: {name})'), { name: pair[1] }), latin: true,
        options: shuffled([words[0] + ' ' + words[1], words[0] + ' ' + upper, lower + ' ' + words[1], lower + ' ' + upper], random).map(function (text) { return { id: text, label: text }; }),
        answer: pair[0],
        why: fill(__alloT('stem.organismid.q_name_why', 'The genus, {genus}, starts with a capital letter. The second word, {species}, does not. Both are written in italics.'), { genus: words[0], species: words[1] })
      };
    }
    if (skill !== 'clades') return null;
    for (guard = 0; guard < 400; guard++) {
      var branch = pickOne(CLADE_NODES, random);
      if (branch.tips.length > 7) continue;
      var want = pickOne(['clade', 'paraphyletic', 'polyphyletic'], random);
      var set = branch.tips.slice();
      if (want === 'paraphyletic') {
        if (set.length < 3) continue;
        set.splice(Math.floor(random() * set.length), 1);
      } else if (want === 'polyphyletic') {
        set = shuffled(CLADE_TIPS, random).slice(0, 2 + Math.floor(random() * 2)).map(function (tip) { return tip.id; });
      }
      var result = classifyClade(set);
      if (result.kind !== want) continue;
      var tipWords = cladeWords(__alloT).tips;
      var labels = cladeVerdictLabels(__alloT);
      return {
        skill: skill, prompt: fill(__alloT('stem.organismid.q_clade', 'What kind of group is this? {list}'), { list: result.ids.map(function (id) { return tipWords[id]; }).join(', ') }),
        options: ['clade', 'paraphyletic', 'polyphyletic'].map(function (kind) { return { id: kind, label: labels[kind] }; }), answer: result.kind, tips: result.ids, why: explainClade(result, __alloT)
      };
    }
    return null;
  }

  // Pick the next skill, leaning towards the ones that have gone badly.
  function nextSkill(records, seed, previous) {
    var random = seededRandom(seed);
    var log = plainObject(records);
    var pool = PRACTICE_SKILLS.filter(function (skill) { return skill !== previous; });
    var weights = pool.map(function (skill) {
      var row = plainObject(log[skill]);
      var tries = Math.max(0, Number(row.tries) || 0);
      var right = Math.min(tries, Math.max(0, Number(row.right) || 0));
      return tries ? 1 + 3 * (tries - right) / tries : 2;
    });
    var total = weights.reduce(function (sum, w) { return sum + w; }, 0);
    var roll = random() * total;
    for (var i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll < 0) return pool[i]; }
    return pool[pool.length - 1];
  }

  // [question, what a yes means, what a no means]
  function traitWords(__alloT) {
    return {
      oneEye: [__alloT('stem.organismid.ask_one_eye', 'Does it have only one eye?'), __alloT('stem.organismid.yes_one_eye', 'One eye'), __alloT('stem.organismid.no_one_eye', 'Two eyes')],
      antennae: [__alloT('stem.organismid.ask_antennae', 'Does it have antennae?'), __alloT('stem.organismid.yes_antennae', 'Antennae'), __alloT('stem.organismid.no_antennae', 'No antennae')],
      wings: [__alloT('stem.organismid.ask_wings', 'Does it have wings?'), __alloT('stem.organismid.yes_wings', 'Wings'), __alloT('stem.organismid.no_wings', 'No wings')],
      spots: [__alloT('stem.organismid.ask_spots', 'Does it have spots?'), __alloT('stem.organismid.yes_spots', 'Spots'), __alloT('stem.organismid.no_spots', 'No spots')],
      tail: [__alloT('stem.organismid.ask_tail', 'Does it have a tail?'), __alloT('stem.organismid.yes_tail', 'A tail'), __alloT('stem.organismid.no_tail', 'No tail')],
      legs: [__alloT('stem.organismid.ask_legs', 'Does it have legs?'), __alloT('stem.organismid.yes_legs', 'Legs'), __alloT('stem.organismid.no_legs', 'No legs')],
      mouth: [__alloT('stem.organismid.ask_mouth', 'Does it have a mouth?'), __alloT('stem.organismid.yes_mouth', 'A mouth'), __alloT('stem.organismid.no_mouth', 'No mouth')],
      backbone: [__alloT('stem.organismid.ask_backbone', 'Does it have a backbone?'), __alloT('stem.organismid.yes_backbone', 'A backbone'), __alloT('stem.organismid.no_backbone', 'No backbone')],
      feathers: [__alloT('stem.organismid.ask_feathers', 'Does it have feathers?'), __alloT('stem.organismid.yes_feathers', 'Feathers'), __alloT('stem.organismid.no_feathers', 'No feathers')],
      milk: [__alloT('stem.organismid.ask_milk', 'Does it feed its young on milk?'), __alloT('stem.organismid.yes_milk', 'Milk for its young'), __alloT('stem.organismid.no_milk', 'No milk')],
      water: [__alloT('stem.organismid.ask_water', 'Does it live in water?'), __alloT('stem.organismid.yes_water', 'Lives in water'), __alloT('stem.organismid.no_water', 'Lives on land')],
      jointed: [__alloT('stem.organismid.ask_jointed', 'Does it have a hard outer skeleton with jointed legs?'), __alloT('stem.organismid.yes_jointed', 'Hard outer skeleton, jointed legs'), __alloT('stem.organismid.no_jointed', 'No hard outer skeleton')],
      leaves: [__alloT('stem.organismid.ask_leaves', 'Does it have green leaves?'), __alloT('stem.organismid.yes_leaves', 'Green leaves'), __alloT('stem.organismid.no_leaves', 'No green leaves')],
      seeds: [__alloT('stem.organismid.ask_seeds', 'Does it make seeds?'), __alloT('stem.organismid.yes_seeds', 'Makes seeds'), __alloT('stem.organismid.no_seeds', 'Makes no seeds')],
      cells: [__alloT('stem.organismid.ask_cells', 'Is it made of cells?'), __alloT('stem.organismid.yes_cells', 'Made of cells'), __alloT('stem.organismid.no_cells', 'Not made of cells')]
    };
  }

  // ── Tree traversal for the roving-tabindex tree ───────────────────────────
  // The flattened list of node names a sighted user can currently SEE, in
  // document order, honouring the collapsed map. ArrowUp/ArrowDown walk this
  // list, which is what makes the keyboard order and the visual order the same
  // thing rather than two things that happen to agree.
  function visibleTreeNames(collapsedMap) {
    collapsedMap = collapsedMap || {};
    var out = [];
    (function walk(node) {
      out.push(node.name);
      if (collapsedMap[node.name]) return;
      var kids = node.kids || [];
      for (var i = 0; i < kids.length; i++) walk(kids[i]);
    })(TREE);
    return out;
  }

  function collapsedOf(state) {
    var saved = state && state.collapsed;
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : DEFAULT_COLLAPSED;
  }

  // The collapsed map with every ancestor of one taxon unfolded.
  function openPathTo(state, name) {
    var next = Object.assign({}, collapsedOf(state));
    for (var ancestor = PARENT_OF[name]; ancestor; ancestor = PARENT_OF[ancestor]) delete next[ancestor];
    return next;
  }

  // Only taxa that exist count, so an old or edited save can never read 140/134.
  function seenTaxa(state) {
    var seen = plainObject(state && state.seen);
    return ALL_NODES.filter(function (node) { return seen[node.name]; }).length;
  }

  function missionsDone(state) {
    var done = plainObject(state && state.cladeDone);
    return CLADE_MISSIONS.filter(function (mission) { return done[mission.id]; }).length;
  }

  function hasReadLesson(state) {
    var read = plainObject(state && state.readSections);
    if (Object.keys(read).some(function (key) { return read[key]; })) return true;
    return typeof (state && state.openSection) === 'number' && state.openSection >= 0;
  }

  function treeDomId(name) {
    return 'oid-node-' + String(name).replace(/[^A-Za-z0-9]+/g, '-');
  }

  // ── Tiny rich-text parser: <b> and <i> only, nesting allowed ──────────────
  function richText(h, text, keyPrefix) {
    var out = [];
    var cursor = 0;
    var counter = 0;
    var pattern = /<(b|i)>([\s\S]*?)<\/\1>/g;
    var match;
    while ((match = pattern.exec(text)) !== null) {
      if (match.index > cursor) out.push(text.slice(cursor, match.index));
      var tag = match[1] === 'b' ? 'strong' : 'em';
      out.push(h(tag, { key: keyPrefix + '-' + (counter++) }, richText(h, match[2], keyPrefix + '-' + counter)));
      cursor = match.index + match[0].length;
    }
    if (cursor < text.length) out.push(text.slice(cursor));
    return out;
  }


  // A closed teaching key. The outputs group the six examples; they are not species identification.
  var OBSERVATION_EXAMPLES = [
    {id:'field',name:'My own field observation',evidence:'Observe from a distance and describe visible features. This entry is a field note, with no identification from the teaching key.',group:'Unclassified field observation'},
    {id:'bird',name:'Feathered visitor',evidence:'Feathers cover the body. Two wings and two legs are visible.',group:'Bird example'},
    {id:'insect',name:'Six-legged visitor',evidence:'Six jointed legs and two antennae are visible. The body has a head, thorax, and abdomen.',group:'Insect example'},
    {id:'arachnid',name:'Eight-legged visitor',evidence:'Eight jointed legs are visible. No antennae are visible.',group:'Arachnid example'},
    {id:'fern',name:'Frond-bearing plant',evidence:'Green fronds unfold from curled young growth. Small spore-bearing patches appear beneath a mature frond.',group:'Fern example'},
    {id:'fungus',name:'Cap-and-stalk growth',evidence:'A cap and stalk are visible. There are no green leaves. This lesson card describes a fungal fruiting body.',group:'Mushroom example'},
    {id:'moss',name:'Low green cushion',evidence:'Tiny leafy shoots form a cushion. Slender stalks with capsules rise above it. This lesson card describes moss.',group:'Moss example'}
  ];
  var OBSERVATION_KEY = {
    feathers:{question:'Are feathers described?',yes:'Bird example',no:'legs'},
    legs:{question:'Are jointed legs described?',yes:'six',no:'fronds'},
    six:{question:'Are six legs described?',yes:'Insect example',no:'eight'},
    eight:{question:'Are eight legs described?',yes:'Arachnid example',no:'Unresolved'},
    fronds:{question:'Are fronds and spore-bearing patches described?',yes:'Fern example',no:'cap'},
    cap:{question:'Is a cap-and-stalk fungal fruiting body described?',yes:'Mushroom example',no:'capsules'},
    capsules:{question:'Are leafy cushions and stalked capsules described?',yes:'Moss example',no:'Unresolved'}
  };
  function observationRoute(answers) {
    var key='feathers',path=[],input=Array.isArray(answers)?answers:[];
    for(var i=0;i<input.length && OBSERVATION_KEY[key] && i<7;i++){
      var choice=input[i];if(choice!=='yes'&&choice!=='no'&&choice!=='unsure')break;
      path.push({question:OBSERVATION_KEY[key].question,answer:choice});
      if(choice==='unsure')return {path:path,result:'Unresolved',question:null};
      key=OBSERVATION_KEY[key][choice];
    }
    return {path:path,result:OBSERVATION_KEY[key]?null:key,question:OBSERVATION_KEY[key]?OBSERVATION_KEY[key].question:null};
  }

  function observationExampleId(row) {
    var examples=OBSERVATION_EXAMPLES;
    if(examples.some(function(e){return e.id===row.exampleId;}))return row.exampleId;
    // A field note may have the same title as a lesson card. Its claim takes precedence over a title.
    if(row.claim==='Unclassified field observation')return 'field';
    var match=examples.find(function(e){return e.id!=='field'&&e.name===row.subject;});
    return match?match.id:'field';
  }
  function observationEvidenceReview(exampleId, answers) {
    var expected={bird:['yes'],insect:['no','yes','yes'],arachnid:['no','yes','no','yes'],fern:['no','no','yes'],fungus:['no','no','no','yes'],moss:['no','no','no','no','yes']};
    if(!Object.prototype.hasOwnProperty.call(expected,exampleId))return {status:'field',detail:'Field notes are not checked against the teaching key. Record what you can observe and what evidence you still need.'};
    var route=observationRoute(answers),target=expected[exampleId];
    for(var i=0;i<route.path.length;i++){
      if(route.path[i].answer==='unsure')return {status:'uncertain',decision:i,detail:'You marked decision '+(i+1)+' as uncertain. Reread the example and record which feature would resolve this question.'};
      if(route.path[i].answer!==target[i])return {status:'revisit',decision:i,detail:'Revisit decision '+(i+1)+': '+route.path[i].question+' Compare your answer with the description. This checks what the card describes, not whether an unmentioned feature is absent in nature.'};
    }
    if(!route.result)return {status:'incomplete',detail:'The decisions so far match the example. Continue the key or record what is uncertain.'};
    return {status:'supported',detail:'Your key decisions match the teaching example. Cite the observable feature that supports your group claim; the key does not establish a species identification.'};
  }

  function observationJournal(value) {
    return (Array.isArray(value)?value:[]).filter(function(r){return r&&typeof r==='object'&&typeof r.note==='string';}).slice(-60).map(function(r){
      return {exampleId:observationExampleId(r),nextEvidence:String(r.nextEvidence||'').slice(0,700),context:String(r.context||'').slice(0,300),reviewed:r.reviewed===true,id:String(r.id||'').slice(0,100),previousId:String(r.previousId||'').slice(0,100),date:String(r.date||'').slice(0,40),subject:String(r.subject||'Observation').slice(0,100),note:r.note.slice(0,2000),reason:String(r.reason||'').slice(0,500),claim:String(r.claim||'Unresolved').slice(0,100),path:(Array.isArray(r.path)?r.path:[]).filter(function(step){return step&&typeof step==='object';}).slice(0,7).map(function(step){return {question:String(step.question||'').slice(0,150),answer:String(step.answer||'').slice(0,10)};})};
    });
  }
  function compareObservations(before, after) {
    var pair=observationJournal([before,after]);
    if(pair.length!==2)return [];
    var a=pair[0],b=pair[1],changes=[];
    function add(label,oldValue,newValue){if(oldValue!==newValue)changes.push({label:label,before:oldValue||'Not recorded.',after:newValue||'Not recorded.'});}
    [['subject','Title'],['note','Observation'],['claim','Tentative group'],['context','Context'],['nextEvidence','Next evidence']].forEach(function(field){add(field[1],a[field[0]],b[field[0]]);});
    var questions=Array.from(new Set(a.path.concat(b.path).map(function(step){return step.question;})));
    function answer(row,question){var step=row.path.find(function(item){return item.question===question;});return !step?'Not asked':step.answer==='unsure'?'Not sure':step.answer==='yes'?'Yes':step.answer==='no'?'No':step.answer;}
    questions.forEach(function(question){add('Key decision: '+question,answer(a,question),answer(b,question));});
    function review(row){return row.reviewed?observationEvidenceReview(row.exampleId,row.path.map(function(step){return step.answer;})).detail:'Not requested.';}
    add('Evidence review',review(a),review(b));
    return changes;
  }
  function observationMarkdown(rows) {
    var journal=observationJournal(rows);
    return ['# Taxonomy observation journal','Teaching-key groups are not field identifications.',''].concat(journal.map(function(r){
      var previous=journal.find(function(row){return row.id===r.previousId;}),changes=previous?compareObservations(previous,r):[];
      var comparison=r.previousId?'\n\nRevision comparison:\n'+(previous?(changes.length?changes.map(function(change){return '- '+change.label+': '+change.before+' → '+change.after;}).join('\n'):'No recorded evidence fields or key decisions changed.'):'The earlier entry is not available in this journal.'):'';
      return '## '+r.subject+'\n'+r.date+'\n\nEntry ID: '+r.id+'\n\nObservation: '+r.note+'\n\nTentative teaching group: '+r.claim+'\n\nObservation context: '+(r.context||'Not recorded.')+'\n\nNext evidence to seek: '+(r.nextEvidence||'Not recorded.')+'\n\nEvidence review: '+(r.reviewed?observationEvidenceReview(r.exampleId,r.path.map(function(step){return step.answer;})).detail:'Not requested.')+'\n\nKey evidence:\n'+r.path.map(function(step){return '- '+step.question+' '+step.answer;}).join('\n')+(r.previousId?'\n\nRevision of '+r.previousId+'. What changed: '+r.reason:'')+comparison;
    })).join('\n\n');
  }

  // ── Quantitative Dichotomous Entropy & UPGMA Morphological Clade Engine ───
  var ORGANISM_MORPHOLOGY_TAXA = [
    { id: 'amanita', name: 'Amanita', group: 'Fungi', traits: { bilateralSymmetry: 0, chitinWall: 1, chlorophyll: 0, jointedLegs: 0, trueGills: 1, volvaCup: 1, vascularTissue: 0, wings: 0, calcifiedShell: 0 } },
    { id: 'agaricus', name: 'Agaricus', group: 'Fungi', traits: { bilateralSymmetry: 0, chitinWall: 1, chlorophyll: 0, jointedLegs: 0, trueGills: 1, volvaCup: 0, vascularTissue: 0, wings: 0, calcifiedShell: 0 } },
    { id: 'daucus', name: 'Daucus', group: 'Plantae', traits: { bilateralSymmetry: 0, chitinWall: 0, chlorophyll: 1, jointedLegs: 0, trueGills: 0, volvaCup: 0, vascularTissue: 1, wings: 0, calcifiedShell: 0 } },
    { id: 'moss', name: 'Bryophyta', group: 'Plantae', traits: { bilateralSymmetry: 0, chitinWall: 0, chlorophyll: 1, jointedLegs: 0, trueGills: 0, volvaCup: 0, vascularTissue: 0, wings: 0, calcifiedShell: 0 } },
    { id: 'danaus', name: 'Danaus', group: 'Animalia', traits: { bilateralSymmetry: 1, chitinWall: 1, chlorophyll: 0, jointedLegs: 1, trueGills: 0, volvaCup: 0, vascularTissue: 0, wings: 1, calcifiedShell: 0 } },
    { id: 'latrodectus', name: 'Latrodectus', group: 'Animalia', traits: { bilateralSymmetry: 1, chitinWall: 1, chlorophyll: 0, jointedLegs: 1, trueGills: 0, volvaCup: 0, vascularTissue: 0, wings: 0, calcifiedShell: 0 } },
    { id: 'micrurus', name: 'Micrurus', group: 'Animalia', traits: { bilateralSymmetry: 1, chitinWall: 0, chlorophyll: 0, jointedLegs: 0, trueGills: 0, volvaCup: 0, vascularTissue: 0, wings: 0, calcifiedShell: 0 } },
    { id: 'conus', name: 'Conus', group: 'Animalia', traits: { bilateralSymmetry: 1, chitinWall: 0, chlorophyll: 0, jointedLegs: 0, trueGills: 0, volvaCup: 0, vascularTissue: 0, wings: 0, calcifiedShell: 1 } }
  ];

  var ORGANISM_TRAIT_LABELS = {
    bilateralSymmetry: 'Matching left and right',
    chitinWall: 'Chitin in its body',
    chlorophyll: 'Green chlorophyll',
    jointedLegs: 'Jointed legs',
    trueGills: 'Gills under a cap',
    volvaCup: 'Cup at the base',
    vascularTissue: 'Tubes that carry water',
    wings: 'Wings',
    calcifiedShell: 'Hard shell'
  };
  function emWords(__alloT) {
    return {
      traits: {
        bilateralSymmetry: __alloT('stem.organismid.em_t_sides', 'Matching left and right'), chitinWall: __alloT('stem.organismid.em_t_chitin', 'Chitin in its body'), chlorophyll: __alloT('stem.organismid.em_t_green', 'Green chlorophyll'),
        jointedLegs: __alloT('stem.organismid.em_t_legs', 'Jointed legs'), trueGills: __alloT('stem.organismid.em_t_gills', 'Gills under a cap'), volvaCup: __alloT('stem.organismid.em_t_cup', 'Cup at the base'),
        vascularTissue: __alloT('stem.organismid.em_t_tubes', 'Tubes that carry water'), wings: __alloT('stem.organismid.em_t_wings', 'Wings'), calcifiedShell: __alloT('stem.organismid.em_t_shell', 'Hard shell')
      },
      names: {
        Amanita: __alloT('stem.organismid.em_n_amanita', 'Death cap'), Agaricus: __alloT('stem.organismid.em_n_agaricus', 'Field mushroom'), Daucus: __alloT('stem.organismid.em_n_daucus', 'Wild carrot'), Bryophyta: __alloT('stem.organismid.em_n_moss', 'Moss'),
        Danaus: __alloT('stem.organismid.em_n_danaus', 'Monarch'), Latrodectus: __alloT('stem.organismid.em_n_widow', 'Widow spider'), Micrurus: __alloT('stem.organismid.em_n_coral', 'Coral snake'), Conus: __alloT('stem.organismid.em_n_cone', 'Cone snail')
      },
      sets: { all8: __alloT('stem.organismid.em_s_all', 'All 8'), fungi_plants: __alloT('stem.organismid.em_s_fp', 'Fungi and plants (4)'), animals: __alloT('stem.organismid.em_s_animals', 'Animals (4)') }
    };
  }

  var ORGANISM_TAXA_PRESETS = [
    { id: 'all8', label: 'All 8 Field Taxa', ids: ['amanita', 'agaricus', 'daucus', 'moss', 'danaus', 'latrodectus', 'micrurus', 'conus'] },
    { id: 'fungi_plants', label: 'Fungi & Plants (4)', ids: ['amanita', 'agaricus', 'daucus', 'moss'] },
    { id: 'animals', label: 'Animals (4)', ids: ['danaus', 'latrodectus', 'micrurus', 'conus'] }
  ];

  function _oidLog2(x) { return x > 0 ? Math.log(x) / Math.LN2 : 0; }

  function _oidShannonEntropy(counts) {
    var total = 0;
    for (var i = 0; i < counts.length; i++) if (counts[i] > 0) total += counts[i];
    if (total <= 0) return 0;
    var H = 0;
    for (var j = 0; j < counts.length; j++) {
      if (counts[j] > 0) {
        var p = counts[j] / total;
        H -= p * _oidLog2(p);
      }
    }
    return Math.abs(H) < 1e-12 ? 0 : H;
  }

  function _oidExtractTraits(taxon) {
    if (!taxon || typeof taxon !== 'object') return {};
    if (taxon.traits && typeof taxon.traits === 'object') return taxon.traits;
    var out = {};
    var skip = { id: 1, name: 1, label: 1, group: 1, class: 1, rank: 1, tier: 1 };
    var ks = Object.keys(taxon);
    for (var i = 0; i < ks.length; i++) {
      var k = ks[i];
      if (!skip[k] && (typeof taxon[k] === 'number' || typeof taxon[k] === 'boolean' || typeof taxon[k] === 'string')) {
        out[k] = taxon[k];
      }
    }
    return out;
  }

  function _oidTruthyTrait(v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v > 0;
    if (typeof v === 'string') {
      var lo = v.toLowerCase();
      return lo !== '' && lo !== '0' && lo !== 'false' && lo !== 'no' && lo !== 'absent';
    }
    return false;
  }

  function _oidBuildUpgma(names, distMatrix) {
    var n = names.length;
    if (n === 0) return { root: null, merges: [], leafOrder: [] };
    if (n === 1) {
      var single = { id: 'leaf-0', name: names[0], members: [names[0]], height: 0, left: null, right: null, leaf: true };
      return { root: single, merges: [], leafOrder: [names[0]] };
    }
    var clusters = [];
    for (var i = 0; i < n; i++) {
      clusters.push({
        id: 'leaf-' + i,
        name: names[i],
        members: [names[i]],
        indices: [i],
        height: 0,
        left: null,
        right: null,
        leaf: true
      });
    }
    var dMat = [];
    for (var r = 0; r < n; r++) {
      dMat[r] = [];
      for (var c = 0; c < n; c++) dMat[r][c] = distMatrix[r][c];
    }
    var merges = [];
    var step = 0;
    while (clusters.length > 1) {
      var bestA = 0, bestB = 1, bestD = Infinity;
      for (var a = 0; a < clusters.length; a++) {
        for (var b = a + 1; b < clusters.length; b++) {
          var d = dMat[a][b];
          if (d < bestD - 1e-12) {
            bestD = d;
            bestA = a;
            bestB = b;
          }
        }
      }
      step += 1;
      var ca = clusters[bestA], cb = clusters[bestB];
      var height = bestD / 2;
      var merged = {
        id: 'clade-' + step,
        name: ca.members.concat(cb.members).join(' + '),
        members: ca.members.concat(cb.members),
        indices: ca.indices.concat(cb.indices),
        height: height,
        left: ca,
        right: cb,
        leaf: false
      };
      merges.push({
        step: step,
        left: ca.members.slice(),
        right: cb.members.slice(),
        distance: bestD,
        height: height,
        members: merged.members.slice()
      });

      // Compute UPGMA size-weighted distances to all other clusters
      var sizeA = ca.members.length, sizeB = cb.members.length;
      var nextClusters = [];
      var keepIdx = [];
      for (var k = 0; k < clusters.length; k++) {
        if (k !== bestA && k !== bestB) {
          nextClusters.push(clusters[k]);
          keepIdx.push(k);
        }
      }
      var nextM = nextClusters.length;
      var nextD = [];
      for (var ri = 0; ri < nextM + 1; ri++) nextD[ri] = new Array(nextM + 1).fill(0);
      for (var r1 = 0; r1 < nextM; r1++) {
        for (var c1 = 0; c1 < nextM; c1++) {
          nextD[r1][c1] = dMat[keepIdx[r1]][keepIdx[c1]];
        }
        var dNew = (sizeA * dMat[bestA][keepIdx[r1]] + sizeB * dMat[bestB][keepIdx[r1]]) / (sizeA + sizeB);
        nextD[r1][nextM] = dNew;
        nextD[nextM][r1] = dNew;
      }
      nextClusters.push(merged);
      clusters = nextClusters;
      dMat = nextD;
    }

    var leafOrder = [];
    (function collectLeaves(node) {
      if (!node) return;
      if (node.leaf) { leafOrder.push(node.name); return; }
      collectLeaves(node.left);
      collectLeaves(node.right);
    })(clusters[0]);

    return { root: clusters[0], merges: merges, leafOrder: leafOrder };
  }

  function computeDichotomousEntropy(opts) {
    opts = opts && typeof opts === 'object' ? opts : {};
    var rawTaxa = Array.isArray(opts.taxa) && opts.taxa.length > 0 ? opts.taxa : ORGANISM_MORPHOLOGY_TAXA;
    var classKey = typeof opts.classKey === 'string' && opts.classKey ? opts.classKey : null;
    var taxa = rawTaxa.filter(function (tx) { return tx && typeof tx === 'object'; }).map(function (tx, idx) {
      return {
        id: String(tx.id || tx.name || ('taxon-' + idx)),
        name: String(tx.name || tx.id || ('Taxon ' + (idx + 1))),
        label: classKey ? String(tx[classKey] != null ? tx[classKey] : 'unknown') : String(tx.id || tx.name || ('taxon-' + idx)),
        traits: _oidExtractTraits(tx)
      };
    });
    var n = taxa.length;
    if (n === 0) {
      return {
        taxaCount: 0,
        taxaNames: [],
        entropyBeforeBits: 0,
        conditionalEntropyBits: 0,
        informationGainBits: 0,
        selectedTraitKey: null,
        bestTraitKey: null,
        maxInformationGainBits: 0,
        traitRankings: [],
        jaccardSimilarityMatrix: [],
        jaccardDistanceMatrix: [],
        hammingDistanceMatrix: [],
        dendrogram: { root: null, merges: [], leafOrder: [] }
      };
    }

    var traitKeySet = Object.create(null);
    for (var ti = 0; ti < n; ti++) {
      var ks = Object.keys(taxa[ti].traits);
      for (var ki = 0; ki < ks.length; ki++) traitKeySet[ks[ki]] = true;
    }
    var traitKeys = Object.keys(traitKeySet).sort();

    // Base Shannon entropy H(Y) over class labels (unique taxon ids by default -> log2(N))
    function labelEntropy(subset) {
      var freq = Object.create(null);
      for (var s = 0; s < subset.length; s++) {
        var lb = subset[s].label;
        freq[lb] = (freq[lb] || 0) + 1;
      }
      var cts = Object.keys(freq).map(function (k) { return freq[k]; });
      return _oidShannonEntropy(cts);
    }

    var entropyBeforeBits = labelEntropy(taxa);
    var traitRankings = traitKeys.map(function (tk) {
      var buckets = Object.create(null);
      for (var i = 0; i < n; i++) {
        var rawVal = Object.prototype.hasOwnProperty.call(taxa[i].traits, tk) ? taxa[i].traits[tk] : 0;
        var valKey = typeof rawVal === 'boolean' ? (rawVal ? '1' : '0') : String(rawVal);
        if (!buckets[valKey]) buckets[valKey] = [];
        buckets[valKey].push(taxa[i]);
      }
      var bucketKeys = Object.keys(buckets).sort();
      var condH = 0;
      var partitions = bucketKeys.map(function (vk) {
        var grp = buckets[vk];
        var frac = grp.length / n;
        var hBranch = labelEntropy(grp);
        condH += frac * hBranch;
        return {
          value: vk,
          count: grp.length,
          fraction: frac,
          branchEntropyBits: hBranch,
          taxaNames: grp.map(function (g) { return g.name; })
        };
      });
      var ig = Math.max(0, entropyBeforeBits - condH);
      return {
        traitKey: tk,
        label: ORGANISM_TRAIT_LABELS[tk] || tk,
        entropyBeforeBits: entropyBeforeBits,
        conditionalEntropyBits: condH,
        informationGainBits: ig,
        partitions: partitions
      };
    });

    traitRankings.sort(function (a, b) {
      if (Math.abs(b.informationGainBits - a.informationGainBits) > 1e-12) {
        return b.informationGainBits - a.informationGainBits;
      }
      return a.traitKey < b.traitKey ? -1 : (a.traitKey > b.traitKey ? 1 : 0);
    });

    var best = traitRankings[0] || null;
    var requestedKey = typeof opts.traitKey === 'string' && opts.traitKey ? opts.traitKey : null;
    var selected = requestedKey
      ? (traitRankings.filter(function (r) { return r.traitKey === requestedKey; })[0] || best)
      : best;

    // Pairwise Jaccard similarity & Hamming / Jaccard morphological distance matrices
    var jaccardSim = [];
    var jaccardDist = [];
    var hammingDist = [];
    var numTraits = Math.max(1, traitKeys.length);
    for (var r = 0; r < n; r++) {
      jaccardSim[r] = [];
      jaccardDist[r] = [];
      hammingDist[r] = [];
      for (var c = 0; c < n; c++) {
        if (r === c) {
          jaccardSim[r][c] = 1;
          jaccardDist[r][c] = 0;
          hammingDist[r][c] = 0;
        } else {
          var inter = 0, uni = 0, mismatches = 0;
          for (var tIdx = 0; tIdx < traitKeys.length; tIdx++) {
            var key = traitKeys[tIdx];
            var vr = taxa[r].traits[key];
            var vc = taxa[c].traits[key];
            var br = _oidTruthyTrait(vr);
            var bc = _oidTruthyTrait(vc);
            if (br && bc) inter += 1;
            if (br || bc) uni += 1;
            if (String(vr == null ? 0 : (typeof vr === 'boolean' ? (vr ? 1 : 0) : vr)) !== String(vc == null ? 0 : (typeof vc === 'boolean' ? (vc ? 1 : 0) : vc))) {
              mismatches += 1;
            }
          }
          var js = uni === 0 ? 1 : inter / uni;
          jaccardSim[r][c] = js;
          jaccardDist[r][c] = 1 - js;
          hammingDist[r][c] = mismatches / numTraits;
        }
      }
    }

    var taxaNames = taxa.map(function (tx) { return tx.name; });
    var dendrogram = _oidBuildUpgma(taxaNames, hammingDist);

    return {
      taxaCount: n,
      taxaNames: taxaNames,
      traitKeys: traitKeys,
      entropyBeforeBits: entropyBeforeBits,
      conditionalEntropyBits: selected ? selected.conditionalEntropyBits : entropyBeforeBits,
      informationGainBits: selected ? selected.informationGainBits : 0,
      selectedTraitKey: selected ? selected.traitKey : null,
      selectedTrait: selected,
      bestTraitKey: best ? best.traitKey : null,
      maxInformationGainBits: best ? best.informationGainBits : 0,
      traitRankings: traitRankings,
      jaccardSimilarityMatrix: jaccardSim,
      jaccardDistanceMatrix: jaccardDist,
      hammingDistanceMatrix: hammingDist,
      dendrogram: dendrogram
    };
  }

  function OrganismIdEntropyCanvas(props) {
    var R = (props && props.React) || (typeof window !== 'undefined' && window.React) || null;
    if (!R || typeof R.createElement !== 'function') return null;
    var h = R.createElement;
    var useState = typeof R.useState === 'function' ? R.useState : function (v) { return [v, function () {}]; };
    var useRef = typeof R.useRef === 'function' ? R.useRef : function (v) { return { current: v }; };
    var useEffect = typeof R.useEffect === 'function' ? R.useEffect : function () {};
    var uid = typeof R.useId === 'function' ? R.useId().replace(/[^A-Za-z0-9_-]/g, '') : 'oident';

    var themeName = (props && props.isContrast) || (props && props.theme === 'contrast')
      ? 'contrast'
      : (((props && props.isDark) || (props && props.theme === 'dark')) ? 'dark' : 'light');
    var isContrast = themeName === 'contrast';
    var isDark = themeName === 'dark';
    var announce = props && typeof props.announceToSR === 'function' ? props.announceToSR : null;
    var __alloT = props && typeof props.t === 'function' ? props.t : function (key, fallback) { return fallback; };
    var em = emWords(__alloT);
    var traitName = function (key) { return em.traits[key] || key || ''; };

    var stPreset = useState('all8'), presetId = stPreset[0], setPresetId = stPreset[1];
    var stTrait = useState('bilateralSymmetry'), traitKey = stTrait[0], setTraitKey = stTrait[1];
    var stMode = useState('ig'), viewMode = stMode[0], setViewMode = stMode[1];
    var stDesc = useState(''), descText = stDesc[0], setDescText = stDesc[1];
    var stSonifying = useState(false), sonifying = stSonifying[0], setSonifying = stSonifying[1];
    var stWidth = useState(640), cssWidth = stWidth[0], setCssWidth = stWidth[1];

    var wrapRef = useRef(null);
    var canvasRef = useRef(null);

    var presetObj = ORGANISM_TAXA_PRESETS.filter(function (p) { return p.id === presetId; })[0] || ORGANISM_TAXA_PRESETS[0];
    var activeTaxa = ORGANISM_MORPHOLOGY_TAXA.filter(function (tx) { return presetObj.ids.indexOf(tx.id) !== -1; });
    var analysis = computeDichotomousEntropy({ taxa: activeTaxa, traitKey: traitKey });

    function getGraphAccess() {
      if (typeof window === 'undefined') return null;
      return (window.StemLab && window.StemLab._graphAccess) || window.__alloGraphAccess || null;
    }

    function graphSamples() {
      if (viewMode === 'dendrogram') {
        var merges = analysis.dendrogram.merges || [];
        return merges.map(function (m, idx) {
          return { x: idx + 1, y: Number(m.distance.toFixed(3)) };
        });
      }
      return analysis.traitRankings.map(function (r, idx) {
        return { x: idx + 1, y: Number(r.informationGainBits.toFixed(3)) };
      });
    }

    function handleDescribe() {
      var ga = getGraphAccess();
      var samples = graphSamples();
      var label = viewMode === 'dendrogram'
        ? __alloT('stem.organismid.em_tree', 'Tree from shared traits')
        : __alloT('stem.organismid.em_scores', 'Score of each question');
      var text = '';
      if (ga && typeof ga.describeGraph === 'function') {
        var out = ga.describeGraph(samples, { name: label, xLabel: __alloT('stem.organismid.em_x', 'Place in the list'), yLabel: viewMode === 'dendrogram' ? __alloT('stem.organismid.em_y_diff', 'Share of traits that differ') : __alloT('stem.organismid.em_y_bits', 'Score in bits') });
        text = (out && out.text) ? String(out.text) : '';
        if (text && typeof ga.announceNow === 'function') ga.announceNow(text, announce);
      }
      if (!text) {
        text = fill(__alloT('stem.organismid.em_say', 'With {n} living things the uncertainty is {h} bits. The best question here is: {best}. It scores {gain} bits.'), { n: analysis.taxaCount, h: analysis.entropyBeforeBits.toFixed(2), best: traitName(analysis.bestTraitKey), gain: analysis.maxInformationGainBits.toFixed(2) });
        if (announce) announce(text);
      }
      setDescText(text);
    }

    function handleSonify() {
      var ga = getGraphAccess();
      if (!ga || typeof ga.sonifyPlan !== 'function') {
        setDescText(__alloT('stem.organismid.em_no_sound', 'Chart sounds are not available here.'));
        return;
      }
      var key = 'organism-entropy-ig';
      if (typeof ga.isPlaying === 'function' && ga.isPlaying(key) && typeof ga.stop === 'function') {
        ga.stop();
        setSonifying(false);
        return;
      }
      var plan = ga.sonifyPlan(graphSamples(), { duration: 2.0 });
      if (typeof ga.playPlan === 'function') {
        ga.playPlan(plan, { key: key, onEnd: function () { setSonifying(false); } });
        setSonifying(true);
      }
    }

    useEffect(function () {
      var wrap = wrapRef.current;
      if (!wrap) return;
      function syncWidth() {
        var rect = typeof wrap.getBoundingClientRect === 'function' ? wrap.getBoundingClientRect() : null;
        var w = Math.round((rect && rect.width) || wrap.clientWidth || 640);
        if (w >= 240) setCssWidth(Math.min(920, w));
      }
      syncWidth();
      if (typeof ResizeObserver !== 'undefined') {
        var ro = new ResizeObserver(syncWidth);
        ro.observe(wrap);
        return function () { ro.disconnect(); };
      }
      return undefined;
    }, []);

    useEffect(function () {
      var canvas = canvasRef.current;
      if (!canvas) return;
      var cssW = Math.max(260, cssWidth);
      var cssH = 260;
      var dpr = Math.max(1, Math.min(2.5, (typeof window !== 'undefined' && Number(window.devicePixelRatio)) || 1));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      canvas.setAttribute('data-hidpi-dpr', String(dpr));
      var ctx2 = null;
      try { ctx2 = canvas.getContext('2d'); } catch (_) { ctx2 = null; }
      if (!ctx2 || typeof ctx2.fillRect !== 'function' || typeof ctx2.beginPath !== 'function') return;
      if (typeof ctx2.setTransform === 'function') ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);

      var astPal = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
        ? window.AlloStemTheme.palette(themeName)
        : null;
      var bg = isContrast ? '#000000' : (isDark ? ((astPal && astPal.canvas) || '#0f130e') : ((astPal && astPal.canvas) || '#ffffff'));
      var plotBg = isContrast ? '#000000' : (isDark ? '#161b14' : '#f4f7f1');
      var borderCol = isContrast ? '#facc15' : (isDark ? '#3b4530' : '#bfc8b5');
      var ink = isContrast ? '#ffffff' : (isDark ? '#e6eadf' : '#16201a');
      var muted = isContrast ? '#facc15' : (isDark ? '#aeb6a6' : '#48544a');
      var accent = isContrast ? '#00ff00' : (isDark ? '#66bb9d' : '#2f6b57');
      var highlight = isContrast ? '#00ffff' : '#38bdf8';

      ctx2.fillStyle = bg;
      ctx2.fillRect(0, 0, cssW, cssH);

      var padL = viewMode === 'ig' ? 150 : 30;
      var padR = viewMode === 'ig' ? 54 : 112;
      var padT = 28, padB = 30;
      var plotW = Math.max(100, cssW - padL - padR);
      var plotH = Math.max(110, cssH - padT - padB);
      ctx2.fillStyle = plotBg;
      ctx2.fillRect(padL, padT, plotW, plotH);
      ctx2.strokeStyle = borderCol;
      ctx2.lineWidth = 1.2;
      ctx2.strokeRect(padL, padT, plotW, plotH);

      if (viewMode === 'ig') {
        var rows = analysis.traitRankings.slice(0, 8);
        var maxBits = Math.max(1.0, analysis.maxInformationGainBits);
        var x1Bit = padL + (1.0 / maxBits) * plotW;
        if (typeof ctx2.setLineDash === 'function') ctx2.setLineDash([4, 4]);
        ctx2.strokeStyle = highlight;
        ctx2.lineWidth = 1.3;
        ctx2.beginPath(); ctx2.moveTo(x1Bit, padT); ctx2.lineTo(x1Bit, padT + plotH); ctx2.stroke();
        if (typeof ctx2.setLineDash === 'function') ctx2.setLineDash([]);

        var rowH = plotH / Math.max(1, rows.length);
        for (var i = 0; i < rows.length; i++) {
          var rr = rows[i];
          var by = padT + i * rowH + 4;
          var bh = Math.max(8, rowH - 8);
          var bw = (rr.informationGainBits / maxBits) * plotW;
          var isSel = rr.traitKey === analysis.selectedTraitKey;
          ctx2.fillStyle = isSel ? highlight : accent;
          ctx2.fillRect(padL, by, Math.max(2, bw), bh);
          if (typeof ctx2.fillText === 'function') {
            ctx2.fillStyle = ink;
            ctx2.font = (isSel ? 'bold ' : '') + '11px sans-serif';
            ctx2.textAlign = 'right';
            ctx2.fillText(traitName(rr.traitKey), padL - 8, by + bh * 0.72, padL - 12);
            ctx2.textAlign = 'left';
            ctx2.fillStyle = muted;
            ctx2.fillText(rr.informationGainBits.toFixed(2), padL + bw + 6, by + bh * 0.72);
          }
        }
        if (typeof ctx2.fillText === 'function') {
          ctx2.fillStyle = ink;
          ctx2.font = 'bold 11px sans-serif';
          ctx2.textAlign = 'left';
          ctx2.fillText(__alloT('stem.organismid.em_top_bits', 'Score in bits. A perfect half-and-half cut scores 1.'), 8, 17, cssW - 16);
          ctx2.fillStyle = muted;
          ctx2.font = '10px sans-serif';
          ctx2.fillText('0', padL, padT + plotH + 16);
          ctx2.textAlign = 'right';
          ctx2.fillText(maxBits.toFixed(0), padL + plotW, padT + plotH + 16);
        }
      } else {
        // UPGMA Morphological Dendrogram
        var root = analysis.dendrogram.root;
        var leaves = analysis.dendrogram.leafOrder;
        var maxH = Math.max(0.25, root ? root.height * 1.1 : 0.5);
        var leafYMap = Object.create(null);
        for (var li = 0; li < leaves.length; li++) {
          leafYMap[leaves[li]] = padT + ((li + 0.5) / Math.max(1, leaves.length)) * plotH;
        }
        function xForHeight(hv) {
          return padL + plotW - (Math.max(0, Math.min(maxH, hv)) / maxH) * plotW;
        }
        ctx2.strokeStyle = accent;
        ctx2.lineWidth = 2.1;
        function drawNode(nd) {
          if (!nd) return padT + plotH / 2;
          if (nd.leaf) {
            var ly = leafYMap[nd.name];
            if (typeof ctx2.fillText === 'function') {
              ctx2.fillStyle = ink;
              ctx2.font = '11px sans-serif';
              ctx2.textAlign = 'left';
              ctx2.fillText(em.names[nd.name] || nd.name, padL + plotW + 8, ly + 4, padR - 12);
            }
            ctx2.fillStyle = highlight;
            ctx2.beginPath(); ctx2.arc(padL + plotW, ly, 3.5, 0, Math.PI * 2); ctx2.fill();
            return ly;
          }
          var yL = drawNode(nd.left);
          var yR = drawNode(nd.right);
          var xCur = xForHeight(nd.height);
          var xLeft = xForHeight(nd.left.height);
          var xRight = xForHeight(nd.right.height);
          ctx2.strokeStyle = accent;
          ctx2.beginPath();
          ctx2.moveTo(xLeft, yL); ctx2.lineTo(xCur, yL);
          ctx2.lineTo(xCur, yR); ctx2.lineTo(xRight, yR);
          ctx2.stroke();
          return (yL + yR) / 2;
        }
        drawNode(root);
        if (typeof ctx2.fillText === 'function') {
          ctx2.fillStyle = ink;
          ctx2.font = 'bold 11px sans-serif';
          ctx2.textAlign = 'left';
          ctx2.fillText(__alloT('stem.organismid.em_top_tree', 'Joined by how many of the nine traits match'), 8, 17, cssW - 16);
          ctx2.fillStyle = muted;
          ctx2.font = '10px sans-serif';
          ctx2.fillText(__alloT('stem.organismid.em_more', 'more differences'), padL, padT + plotH + 16);
          ctx2.textAlign = 'right';
          ctx2.fillText(__alloT('stem.organismid.em_none', 'no differences'), padL + plotW, padT + plotH + 16);
        }
      }
    }, [cssWidth, presetId, traitKey, viewMode, themeName]);

    var cardBg = isContrast ? '#000000' : (isDark ? '#161b14' : '#ffffff');
    var cardBorder = isContrast ? '#facc15' : (isDark ? '#3b4530' : '#bfc8b5');
    var inkText = isContrast ? '#ffffff' : (isDark ? '#e6eadf' : '#16201a');
    var mutedText = isContrast ? '#facc15' : (isDark ? '#aeb6a6' : '#48544a');
    var btnStyle = function (active) {
      return {
        minHeight: 44,
        padding: '8px 12px',
        borderRadius: 8,
        fontSize: 12,
        fontWeight: 700,
        cursor: 'pointer',
        border: (isContrast ? '2px solid ' : '1px solid ') + (active ? (isContrast ? '#00ff00' : (isDark ? '#66bb9d' : '#2f6b57')) : cardBorder),
        background: active ? (isContrast ? '#00ff00' : (isDark ? '#66bb9d' : '#2f6b57')) : (isContrast ? '#000000' : (isDark ? '#1c2218' : '#eef2e9')),
        color: active ? (isContrast ? '#000000' : (isDark ? '#0f130e' : '#ffffff')) : inkText
      };
    };

    return h('section', {
      ref: wrapRef,
      'data-organism-entropy-lab': 'true',
      'aria-labelledby': uid + '-heading',
      style: { marginTop: 18, padding: 15, borderRadius: 12, background: cardBg, border: (isContrast ? '2px solid ' : '1px solid ') + cardBorder, color: inkText }
    },
      h('h2', { id: uid + '-heading', style: { margin: '0 0 6px', fontSize: 16, fontWeight: 800, color: inkText } },
        __alloT('stem.organismid.em_title', 'How good is a question?')),
      h('p', { id: uid + '-caption', style: { margin: '0 0 10px', fontSize: 12.5, color: mutedText, lineHeight: 1.5 } },
        viewMode === 'dendrogram'
          ? __alloT('stem.organismid.em_cap_tree', 'This tree joins the living things that share the most traits, step by step (a method called UPGMA). It shows likeness, not family history. Evidence Lab shows why the two can differ.')
          : __alloT('stem.organismid.em_cap', 'A good yes-or-no question cuts the list in half, whatever the answer is. Scientists score that with information gain, measured in bits. A perfect half-and-half cut scores 1 bit. A question that picks out just one thing scores less.')),
      viewMode === 'dendrogram' ? null : h('p', { style: { margin: '0 0 10px', fontSize: 12.5, color: mutedText, lineHeight: 1.5 } },
        fill(__alloT('stem.organismid.em_formula', 'The formula for uncertainty is H = −Σ p log2(p). With {n} equally likely living things, H is {h} bits. So even perfect questions need at least {h} of them.'), { n: analysis.taxaCount, h: String(Math.round(analysis.entropyBeforeBits * 100) / 100) })),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 } },
        ORGANISM_TAXA_PRESETS.map(function (pr) {
          return h('button', {
            key: pr.id,
            type: 'button',
            'data-organism-preset': pr.id,
            'aria-pressed': presetId === pr.id ? 'true' : 'false',
            onClick: function () { setPresetId(pr.id); },
            style: btnStyle(presetId === pr.id)
          }, em.sets[pr.id] || pr.label);
        })
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 } },
        h('button', {
          type: 'button',
          'data-organism-entropy-mode': 'ig',
          'aria-pressed': viewMode === 'ig' ? 'true' : 'false',
          onClick: function () { setViewMode('ig'); },
          style: btnStyle(viewMode === 'ig')
        }, __alloT('stem.organismid.em_scores', 'Score of each question')),
        h('button', {
          type: 'button',
          'data-organism-entropy-mode': 'dendrogram',
          'aria-pressed': viewMode === 'dendrogram' ? 'true' : 'false',
          onClick: function () { setViewMode('dendrogram'); },
          style: btnStyle(viewMode === 'dendrogram')
        }, __alloT('stem.organismid.em_tree', 'Tree from shared traits')),
        h('button', {
          type: 'button',
          'data-organism-entropy-describe': 'true',
          onClick: handleDescribe,
          style: btnStyle(false)
        }, __alloT('stem.organismid.em_describe', 'Describe the chart')),
        h('button', {
          type: 'button',
          'data-organism-entropy-sonify': 'true',
          onClick: handleSonify,
          style: btnStyle(sonifying)
        }, sonifying ? __alloT('stem.organismid.em_stop', 'Stop the sound') : __alloT('stem.organismid.em_sound', 'Play the chart as sound'))
      ),
      h('div', { style: { marginBottom: 10 } },
        h('label', { htmlFor: uid + '-trait', style: { display: 'block', fontSize: 12, fontWeight: 700, color: inkText, marginBottom: 4 } },
          __alloT('stem.organismid.em_pick', 'Question to look at')),
        h('select', {
          id: uid + '-trait',
          value: analysis.selectedTraitKey || '',
          onChange: function (e) { setTraitKey(e.target.value); },
          style: { width: '100%', maxWidth: 320, minHeight: 44, padding: '8px 10px', borderRadius: 8, background: isContrast ? '#000000' : (isDark ? '#1c2218' : '#eef2e9'), color: inkText, border: '1px solid ' + cardBorder }
        }, analysis.traitRankings.map(function (r) {
          return h('option', { key: r.traitKey, value: r.traitKey }, traitName(r.traitKey) + ' (' + r.informationGainBits.toFixed(2) + ')');
        }))
      ),
      h('canvas', {
        ref: canvasRef,
        'data-organism-entropy-canvas': 'true',
        role: 'img',
        'data-a11y-static': 'true',
        'aria-labelledby': uid + '-heading',
        'aria-describedby': uid + '-caption',
        style: { display: 'block', maxWidth: '100%', borderRadius: 8, marginBottom: 10 }
      }),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8, fontSize: 12 } },
        h('div', { style: { padding: 8, borderRadius: 8, border: '1px solid ' + cardBorder } },
          h('strong', null, __alloT('stem.organismid.em_r_before', 'Uncertainty before:') + ' '), analysis.entropyBeforeBits.toFixed(2)),
        h('div', { style: { padding: 8, borderRadius: 8, border: '1px solid ' + cardBorder } },
          h('strong', null, __alloT('stem.organismid.em_r_after', 'Uncertainty after this question:') + ' '), analysis.conditionalEntropyBits.toFixed(2)),
        h('div', { style: { padding: 8, borderRadius: 8, border: '1px solid ' + cardBorder } },
          h('strong', null, __alloT('stem.organismid.em_r_gain', 'Score of this question:') + ' '), analysis.informationGainBits.toFixed(2)),
        h('div', { style: { padding: 8, borderRadius: 8, border: '1px solid ' + cardBorder } },
          h('strong', null, __alloT('stem.organismid.em_r_best', 'Best question:') + ' '), traitName(analysis.bestTraitKey))
      ),
      descText ? h('p', {
        role: 'status',
        'data-organism-entropy-description': 'true',
        style: { margin: '8px 0 0', fontSize: 12, color: mutedText, lineHeight: 1.45 }
      }, descText) : null
    );
  }

  try {
    window.__alloOrganismIdPure = Object.assign(window.__alloOrganismIdPure || {}, {
      ORGANISM_MORPHOLOGY_TAXA: ORGANISM_MORPHOLOGY_TAXA,
      ORGANISM_TRAIT_LABELS: ORGANISM_TRAIT_LABELS,
      ORGANISM_TAXA_PRESETS: ORGANISM_TAXA_PRESETS,
      COMPARE_PRESETS: COMPARE_PRESETS,
      compareTaxaLineage: compareTaxaLineage,
      computeDichotomousEntropy: computeDichotomousEntropy,
      OrganismIdEntropyCanvas: OrganismIdEntropyCanvas
    });
  } catch (_) {}

  // ── Evidence Lab: trees built from traits, and from one real protein ──────
  // A tree is a nested pair: 'dog' or ['dog', ['cow', 'hippo']]. A trait is scored
  // by Fitch's method with the shared ancestor fixed at "does not have it", so the
  // score is the smallest number of gains and losses that tree can explain.
  var EV_ICONS = {
    shark: '🦈', salmon: '🐟', frog: '🐸', gecko: '🦎', dog: '🐕', bird: '🐦', bat: '🦇', crocodile: '🐊', cow: '🐄', hippo: '🦛', whale: '🐋',
    human: '🧍', monkey: '🐒', horse: '🐎', chicken: '🐔', turtle: '🐢', bullfrog: '🐸', tuna: '🐟', fly: '🪰', yeast: '🫧', wheat: '🌾'
  };
  // Whale rows: jumping-DNA markers from Shimamura 1997 and Nikaido 1999, ankle bone
  // of fossil whales from Gingerich 2001. Each answer is checked by trying every tree.
  var EV_PUZZLES = [
    { id: 'agree', taxa: ['dog', 'shark', 'gecko', 'salmon', 'frog'], best: 4, answer: ['shark', ['salmon', ['frog', ['gecko', 'dog']]]],
      traits: [['bone', ['salmon', 'frog', 'gecko', 'dog']], ['limbs', ['frog', 'gecko', 'dog']], ['amnion', ['gecko', 'dog']], ['hair', ['dog']]] },
    { id: 'wings', taxa: ['bat', 'gecko', 'bird', 'frog', 'dog'], best: 6, answer: ['frog', [['gecko', 'bird'], ['bat', 'dog']]],
      traits: [['wings', ['bat', 'bird']], ['amnion', ['bat', 'gecko', 'bird', 'dog']], ['hair', ['bat', 'dog']], ['milk', ['bat', 'dog']], ['cbp', ['gecko', 'bird']]] },
    { id: 'croc', taxa: ['crocodile', 'dog', 'bird', 'frog', 'gecko'], best: 8, answer: ['frog', ['dog', ['gecko', ['crocodile', 'bird']]]],
      traits: [['warm', ['dog', 'bird']], ['amnion', ['crocodile', 'dog', 'bird', 'gecko']], ['cbp', ['crocodile', 'bird', 'gecko']], ['skull', ['crocodile', 'bird', 'gecko']], ['heart', ['crocodile', 'dog', 'bird']], ['gizzard', ['crocodile', 'bird']]] },
    { id: 'whale', taxa: ['whale', 'dog', 'cow', 'shark', 'hippo'], best: 9, answer: ['shark', ['dog', ['cow', ['hippo', 'whale']]]],
      traits: [['fins', ['whale', 'shark']], ['milk', ['whale', 'dog', 'cow', 'hippo']], ['hooves', ['cow', 'hippo']], ['ankle', ['whale', 'cow', 'hippo']], ['jumpA', ['whale', 'cow', 'hippo']], ['jumpB', ['whale', 'hippo']], ['jumpC', ['whale', 'hippo']]] }
  ];
  // Cytochrome c from UniProt (CC BY 4.0), cut to the 103 places that line up in all ten.
  var EV_PROTEIN = {
    human: ['P99999', 'GDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATN'],
    monkey: ['P00002', 'GDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGITWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATN'],
    horse: ['P00004', 'GDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGFTYTDANKNKGITWKEETLMEYLENPKKYIPGTKMIFAGIKKKTEREDLIAYLKKATN'],
    chicken: ['P67881', 'GDIEKGKKIFVQKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAEGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKSERVDLIAYLKDATS'],
    turtle: ['P00022', 'GDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLNGLIGRKTGQAEGFSYTEANKNKGITWGEETLMEYLENPKKYIPGTKMIFAGIKKKAERADLIAYLKDATS'],
    bullfrog: ['P00024', 'GDVEKGKKIFVQKCAQCHTCEKGGKHKVGPNLYGLIGRKTGQAAGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKGERQDLIAYLKSACS'],
    tuna: ['P00025', 'GDVAKGKKTFVQKCAQCHTVENGGKHKVGPNLWGLFGRKTGQAEGYSYTDANKSKGIVWNENTLMEYLENPKKYIPGTKMIFAGIKKKGERQDLVAYLKSATS'],
    fly: ['P84029', 'GDVEKGKKLFVQRCAQCHTVEAGGKHKVGPNLHGLIGRKTGQAAGFAYTDANKAKGITWNEDTLFEYLENPKKYIPGTKMIFAGLKKPNERGDLIAYLKSATK'],
    yeast: ['P00044', 'GSAKKGATLFKTRCLQCHTVEKGGPHKVGPNLHGIFGRHSGQAEGYSYTDANIKKNVLWDENNMSEYLTNPKKYIPGTKMAFGGLKKEKDRNDLITYLKKACE'],
    wheat: ['P00068', 'GNPDAGAKIFKTKCAQCHTVDAGAGHKQGPNLHGLFGRQSGTTAGYSYSAANKNKAVEWEENTLYDYLLNPKKYIPGTKMVFPGLKKPQDRADLIAYLKKATS']
  };
  var EV_SPECIES = Object.keys(EV_PROTEIN);
  var EV_LENGTH = EV_PROTEIN.human[1].length;
  var EV_SETS = [
    { id: 'steps', taxa: ['tuna', 'chicken', 'yeast', 'turtle', 'bullfrog'], accepted: ['yeast', ['tuna', ['bullfrog', ['chicken', 'turtle']]]] },
    { id: 'clash', taxa: ['horse', 'human', 'tuna', 'chicken', 'monkey'], accepted: ['tuna', ['chicken', ['horse', ['human', 'monkey']]]] }
  ];
  var EV_BANDS = [[0, 5], [6, 15], [16, 25], [26, 103]];
  var EV_QUIZ = ['more', 'protein', 'ignore'];

  function evTips(tree) { return typeof tree === 'string' ? [tree] : evTips(tree[0]).concat(evTips(tree[1])); }
  function evKey(tree) { return evTips(tree).slice().sort().join('-'); }
  function evClades(tree) { return typeof tree === 'string' ? [] : [evKey(tree)].concat(evClades(tree[0]), evClades(tree[1])); }
  // Saved groups must hold every living thing once. Anything else starts over.
  function evForest(taxa, raw) {
    var used = Object.create(null);
    var count = 0;
    function valid(tree, depth) {
      if (typeof tree === 'string') {
        if (taxa.indexOf(tree) === -1 || used[tree]) return false;
        used[tree] = true;
        count += 1;
        return true;
      }
      return depth < 12 && Array.isArray(tree) && tree.length === 2 && valid(tree[0], depth + 1) && valid(tree[1], depth + 1);
    }
    return Array.isArray(raw) && raw.length && raw.every(function (tree) { return valid(tree, 0); }) && count === taxa.length ? raw : taxa.slice();
  }
  function evJoin(forest, a, b) {
    var left = forest.find(function (tree) { return evKey(tree) === a; });
    var right = forest.find(function (tree) { return evKey(tree) === b; });
    if (!left || !right || left === right) return forest;
    return forest.map(function (tree) { return tree === left ? [left, right] : tree; }).filter(function (tree) { return tree !== right; });
  }
  function evSplit(forest, key) {
    return forest.reduce(function (out, tree) { return out.concat(typeof tree !== 'string' && evKey(tree) === key ? tree : [tree]); }, []);
  }
  // Every gain and loss one trait needs on a finished tree.
  function evChanges(tree, holders) {
    function down(node) {
      if (typeof node === 'string') return { tips: [node], set: holders.indexOf(node) !== -1 ? 2 : 1, kids: [] };
      var a = down(node[0]);
      var b = down(node[1]);
      return { tips: a.tips.concat(b.tips), set: (a.set & b.set) || (a.set | b.set), kids: [a, b] };
    }
    var out = [];
    (function up(node, before) {
      var now = (node.set & before) ? before : 3 - before;
      if (now !== before) out.push({ branch: node.tips.slice().sort().join('-'), tips: node.tips, gain: now === 2 });
      node.kids.forEach(function (kid) { up(kid, now); });
    })(down(tree), 1);
    return out;
  }
  function evScore(tree, puzzle) {
    var rows = puzzle.traits.map(function (trait) { return { id: trait[0], changes: evChanges(tree, trait[1]) }; });
    return { rows: rows, total: rows.reduce(function (sum, row) { return sum + row.changes.length; }, 0) };
  }
  // The first trait whose owners belong together but are not together yet.
  function evHint(forest, puzzle) {
    var mine = forest.reduce(function (all, tree) { return all.concat(evClades(tree)); }, []);
    var goal = evClades(puzzle.answer);
    var found = puzzle.traits.map(function (trait, index) { return { index: index, id: trait[0], tips: trait[1], key: trait[1].slice().sort().join('-') }; })
      .filter(function (row) { return row.tips.length > 1 && goal.indexOf(row.key) !== -1 && mine.indexOf(row.key) === -1; })
      .sort(function (a, b) { return a.tips.length - b.tips.length; });
    return found[0] || null;
  }
  function evSpots(a, b) {
    var x = EV_PROTEIN[a][1];
    var y = EV_PROTEIN[b][1];
    var out = [];
    for (var i = 0; i < EV_LENGTH; i++) if (x[i] !== y[i]) out.push(i);
    return out;
  }
  // The distance between two groups is the plain average over every pair of species.
  function evDistance(a, b) {
    var left = evTips(a);
    var right = evTips(b);
    var sum = 0;
    left.forEach(function (x) { right.forEach(function (y) { sum += evSpots(x, y).length; }); });
    return sum / (left.length * right.length);
  }
  function evSmallest(forest) {
    var least = Infinity;
    forest.forEach(function (a, i) { forest.slice(i + 1).forEach(function (b) { least = Math.min(least, evDistance(a, b)); }); });
    return least;
  }
  function evNumber(value) { return String(Math.round(value * 10) / 10); }
  function evNeverChanged() {
    var same = 0;
    for (var i = 0; i < EV_LENGTH; i++) if (EV_SPECIES.every(function (id) { return EV_PROTEIN[id][1][i] === EV_PROTEIN.human[1][i]; })) same += 1;
    return same;
  }
  function evSolved(d) {
    var done = plainObject(d && d.evDone);
    return EV_PUZZLES.filter(function (puzzle) { return done[puzzle.id] === true; }).length;
  }

  // ── The tool ──────────────────────────────────────────────────────────────
  var VIEWS = [
    ['tree', '🌳'],
    ['relatives', '🔗'],
    ['evidence', '🧬'],
    ['keys', '🔑'],
    ['groups', '🔴'],
    ['lookalikes', '👥'],
    ['learn', '📖'],
    ['practice', '🎯'],
    ['observe', '🔎'],
    ['photo', '📷']
  ];

  function viewLabels(__alloT) {
    return {
      tree: __alloT('stem.organismid.tab_tree', 'Tree Explorer'),
      relatives: __alloT('stem.organismid.tab_relatives', 'Relatives'),
      evidence: __alloT('stem.organismid.tab_evidence', 'Evidence Lab'),
      keys: __alloT('stem.organismid.tab_keys', 'Key Builder'),
      groups: __alloT('stem.organismid.tab_groups', 'Hazard Tiers'),
      lookalikes: __alloT('stem.organismid.tab_lookalikes', 'Lookalikes'),
      learn: __alloT('stem.organismid.tab_learn', 'Taxonomy 101'),
      practice: __alloT('stem.organismid.tab_practice', 'Practice'),
      observe: __alloT('stem.organismid.tab_observe', 'Observe & Record'),
      photo: __alloT('stem.organismid.tab_photo', 'Photo ID')
    };
  }

  var lastAward = { reason: "", at: 0 };

  function stopOidSpeech() {
    try { if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }

  function speakOidText(ctx, text) {
    if (!text) return;
    stopOidSpeech();
    if (typeof window !== 'undefined' && (window.__alloGlobalMuted || window._alloGlobalMute)) {
      if (ctx && typeof ctx.announceToSR === 'function') ctx.announceToSR(text);
      return;
    }
    try {
      if (typeof window !== 'undefined' && window.StemListen && typeof window.StemListen.speak === 'function') {
        if (window.StemListen.speak(text)) return;
      }
      if (ctx && typeof ctx.handleSpeak === 'function') { ctx.handleSpeak(text); return; }
      if (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') { window.AlloSpeechPlayer.speak(text); return; }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
        return;
      }
    } catch (_) {}
    if (ctx && typeof ctx.announceToSR === 'function') ctx.announceToSR(text);
  }

  function renderOrganismId(ctx) {
    var React = ctx.React || window.React;
    if (!React || !React.createElement) return null;
    var h = React.createElement;
    var __alloT = (typeof ctx.t === 'function') ? ctx.t : function (key, fallback) { return fallback; };

    var d = (ctx.toolData && ctx.toolData.organismId) || {};
    var viewIds = VIEWS.map(function (v) { return v[0]; });
    var viewNames = viewLabels(__alloT);
    var activeView = viewIds.indexOf(d.activeView) !== -1 ? d.activeView : 'tree';
    if (activeView === 'photo' && !PHOTO_ID_ENABLED && d.activeView !== 'photo') activeView = 'tree';
    var selectedName = NODE_BY_NAME[d.selected] ? d.selected : 'Amanita';
    var collapsed = collapsedOf(d);
    var openSection = typeof d.openSection === 'number' ? d.openSection : 0;

    var dark = !!ctx.isDark;
    var contrast = !!ctx.isContrast;
    var C = contrast ? {
      bg: '#000000', panel: '#000000', raised: '#111111', text: '#ffffff', muted: '#f8fafc',
      border: '#facc15', controlBorder: '#facc15', accent: '#facc15', accentText: '#000000', focus: '#ffffff',
      DEADLY: '#fca5a5', CONTACT: '#fdba74', MILD: '#fde047', INFO: '#93c5fd', SAFE: '#86efac'
    } : dark ? {
      bg: '#0f130e', panel: '#161b14', raised: '#1c2218', text: '#e6eadf', muted: '#aeb6a6',
      border: '#3b4530', controlBorder: '#829077', accent: '#66bb9d', accentText: '#0f130e', focus: '#fbbf24',
      DEADLY: '#ec6155', CONTACT: '#e68a41', MILD: '#deb04a', INFO: '#78abcd', SAFE: '#66bb9d'
    } : {
      bg: '#f4f7f1', panel: '#ffffff', raised: '#eef2e9', text: '#16201a', muted: '#48544a',
      border: '#bfc8b5', controlBorder: '#65745f', accent: '#2f6b57', accentText: '#ffffff', focus: '#2f6b57',
      DEADLY: '#9f1f1a', CONTACT: '#9c4d10', MILD: '#755607', INFO: '#2f5872', SAFE: '#2f6b57'
    };

    function tierColor(tier) { return C[tier] || C.muted; }

    injectOrganismStyles();

    function patchState(patch, announcement) {
      if (typeof ctx.setToolData === 'function') {
        ctx.setToolData(function (prev) {
          var root = prev || {};
          var current = Object.assign({}, root.organismId || {});
          var nextPatch = typeof patch === 'function' ? patch(current) : patch;
          var merged = Object.assign(current, nextPatch || {});
          if (announcement) merged._liveStatus = String(announcement);
          return Object.assign({}, root, { organismId: merged });
        });
      }
      if (announcement && typeof ctx.announceToSR === 'function') ctx.announceToSR(announcement);
    }

    function focusObservation(id) {
      var focus = function () {
        if (typeof document !== 'undefined' && document.hidden) return;
        var target = document.getElementById(id);
        if (target && typeof target.focus === 'function') target.focus();
      };
      if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(focus);
      else window.setTimeout(focus, 0);
    }

    function selectView(view) {
      // Announce the human label, not the internal id -- 'Hazard Tiers view
      // selected', not 'groups view selected'.
      patchState({ activeView: view }, fill(__alloT('stem.organismid.view_selected', '{view} view selected'), { view: viewNames[view] || view }));
    }

    function handleTabKeyDown(event, index) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229) return;
      var nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % VIEWS.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + VIEWS.length) % VIEWS.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = VIEWS.length - 1;
      else return;
      event.preventDefault();
      var nextView = VIEWS[nextIndex][0];
      selectView(nextView);
      if (typeof document !== 'undefined' && window.setTimeout) {
        window.setTimeout(function () {
          var tab = document.getElementById('oid-tab-' + nextView);
          if (tab && typeof tab.focus === 'function') tab.focus();
        }, 0);
      }
    }

    function selectNode(name) {
      var node = NODE_BY_NAME[name];
      if (!node) return;
      patchState(function (current) {
        var seen = Object.assign({}, plainObject(current.seen));
        seen[name] = true;
        // Links outside the tree can point into a folded branch, so unfold the way there.
        return { selected: name, seen: seen, collapsed: openPathTo(current, name) };
      }, node.name + ', ' + (RANK_LABEL[node.rank] || node.rank) + ' selected');
    }

    function toggleCollapsed(name) {
      patchState(function (current) {
        var next = Object.assign({}, collapsedOf(current));
        if (next[name]) delete next[name]; else next[name] = true;
        return { collapsed: next };
      });
    }

    function showSelectedBranch() {
      patchState(function (current) {
        return { collapsed: openPathTo(current, selectedName), treeFocus: selectedName };
      });
      focusObservation(treeDomId(selectedName));
    }

    // ── Tree view ───────────────────────────────────────────────────────────
    // ── WAI-ARIA tree (roving tabindex) ─────────────────────────────────────
    // This used to be a flat list of buttons: 2 tab stops per visible row, ~90
    // stops from top to bottom, and no arrow keys. Now the whole tree is ONE tab
    // stop. Arrows move focus (without selecting), ArrowRight expands or enters,
    // ArrowLeft collapses or exits to the parent, Home/End jump, and Enter/Space
    // select via the button's native click. Focus and selection are deliberately
    // separate so a student can scan the tree without churning the detail panel.
    var treeVisible = visibleTreeNames(collapsed);
    var treeFocusName = (function () {
      if (d.treeFocus && treeVisible.indexOf(d.treeFocus) !== -1) return d.treeFocus;
      if (treeVisible.indexOf(selectedName) !== -1) return selectedName;
      return treeVisible[0];
    })();

    function moveTreeFocus(nextName) {
      if (!nextName || nextName === treeFocusName) return;
      patchState({ treeFocus: nextName });
      if (typeof document !== 'undefined' && typeof window !== 'undefined' && window.setTimeout) {
        window.setTimeout(function () {
          var el = document.getElementById(treeDomId(nextName));
          if (el && typeof el.focus === 'function') el.focus();
        }, 0);
      }
    }

    function handleTreeKeyDown(event, node) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229) return;
      var visible = visibleTreeNames(collapsed);
      var index = visible.indexOf(node.name);
      var hasKids = !!(node.kids && node.kids.length);
      var isCollapsed = !!collapsed[node.name];
      var key = event.key;
      if (key === 'ArrowDown') {
        if (index < visible.length - 1) moveTreeFocus(visible[index + 1]);
      } else if (key === 'ArrowUp') {
        if (index > 0) moveTreeFocus(visible[index - 1]);
      } else if (key === 'ArrowRight') {
        if (hasKids && isCollapsed) toggleCollapsed(node.name);
        else if (hasKids) moveTreeFocus(node.kids[0].name);
        else return;
      } else if (key === 'ArrowLeft') {
        if (hasKids && !isCollapsed) toggleCollapsed(node.name);
        else if (PARENT_OF[node.name]) moveTreeFocus(PARENT_OF[node.name]);
        else return;
      } else if (key === 'Home') {
        moveTreeFocus(visible[0]);
      } else if (key === 'End') {
        moveTreeFocus(visible[visible.length - 1]);
      } else {
        return; // Enter/Space fall through to the button's native click = select
      }
      event.preventDefault();
    }

    function renderTreeNode(node, depth, position, count) {
      var kids = node.kids || [];
      var hasKids = kids.length > 0;
      var isCollapsed = !!collapsed[node.name];
      var isSelected = node.name === selectedName;
      var isFocusable = node.name === treeFocusName;
      var color = node.tier ? tierColor(node.tier) : null;
      var nodeId = treeDomId(node.name);

      return h('li', { key: node.name, className: 'oid-tree-item', role: 'none' },
        h('div', { className: 'oid-node-row' },
          // This decorative pointer target shares the treeitem's keyboard action.
          // It must never receive focus while hidden from the accessibility tree.
          hasKids ? h('span', {
            className: 'oid-caret',
            'aria-hidden': 'true',
            onClick: function () {
              toggleCollapsed(node.name);
              patchState({ treeFocus: node.name });
              focusObservation(nodeId);
            },
            style: { color: C.muted, borderColor: 'transparent' }
          }, isCollapsed ? '▸' : '▾') : h('span', { className: 'oid-caret oid-caret-empty', 'aria-hidden': 'true' }),
          h('button', {
            type: 'button',
            id: nodeId,
            role: 'treeitem',
            'aria-level': depth + 1,
            'aria-posinset': position,
            'aria-setsize': count,
            'aria-labelledby': nodeId + '-name ' + nodeId + '-rank' + (node.tier ? ' ' + nodeId + '-hazard' : ''),
            // The native button owns its sibling group without including child names in its label.
            'aria-owns': hasKids && !isCollapsed ? nodeId + '-children' : undefined,
            'aria-expanded': hasKids ? !isCollapsed : undefined,
            'aria-selected': isSelected ? 'true' : 'false',
            tabIndex: isFocusable ? 0 : -1,
            className: 'oid-node' + (isSelected ? ' is-selected' : ''),
            'aria-current': isSelected ? 'true' : undefined,
            onClick: function () { selectNode(node.name); if (node.name !== treeFocusName) patchState({ treeFocus: node.name }); },
            onKeyDown: function (event) { handleTreeKeyDown(event, node); },
            style: {
              color: C.text,
              borderColor: isSelected ? C.accent : 'transparent',
              background: isSelected ? C.raised : 'transparent'
            }
          },
            node.tier
              ? h('span', { className: 'oid-tier-dot', style: { background: color }, 'aria-hidden': 'true' })
              : h('span', { className: 'oid-tier-dot oid-tier-dot-empty', 'aria-hidden': 'true' }),
            h('span', { id: nodeId + '-name', className: 'oid-node-name' + (node.rank === 'genus' ? ' is-latin' : '') }, node.name),
            h('span', { id: nodeId + '-rank', className: 'oid-node-rank', style: { color: C.muted } }, RANK_LABEL[node.rank] || node.rank),
            node.tier ? h('span', { id: nodeId + '-hazard', className: 'sr-only' }, ', hazard tier: ' + TIER_LABEL[node.tier]) : null
          )
        ),
        hasKids && !isCollapsed ? h('ul', { id: nodeId + '-children', className: 'oid-tree-children', role: 'group', style: { borderColor: C.border } },
          kids.map(function (kid, index) { return renderTreeNode(kid, depth + 1, index + 1, kids.length); })
        ) : null
      );
    }

    function renderSpecimenPlate(node) {
      if (!node) return null;
      var col = node.tier ? tierColor(node.tier) : C.accent;
      var n = node.name;
      var chainNames = lineageOf(n).map(function (x) { return x.name; });
      var isFungi = chainNames.indexOf('Fungi') !== -1;
      var isPlant = chainNames.indexOf('Plantae') !== -1;
      var bg = C.raised;
      var stroke = C.text;
      var muted = C.muted;
      var acc = C.accent;

      var inner;
      var caption = 'Morphology & diagnostic trait plate';

      if (n === 'Amanita' || n === 'Amanitaceae') {
        caption = 'Volva cup at base + white gills + ring';
        inner = [
          // Cap
          h('path', { key: 'cap', d: 'M82 62 C82 28 198 28 198 62 Z', fill: col, fillOpacity: 0.22, stroke: col, strokeWidth: 2 }),
          // White gills
          h('path', { key: 'gills', d: 'M86 62 L194 62', stroke: stroke, strokeWidth: 1.5, strokeDasharray: '4 3' }),
          // Stalk
          h('rect', { key: 'stalk', x: 130, y: 62, width: 20, height: 52, rx: 4, fill: bg, stroke: stroke, strokeWidth: 1.8 }),
          // Annulus ring
          h('path', { key: 'ring', d: 'M122 80 Q140 89 158 80', fill: 'none', stroke: col, strokeWidth: 2.2 }),
          // Volva cup at base
          h('path', { key: 'volva', d: 'M118 102 C116 122 126 128 140 128 C154 128 164 122 162 102 L152 108 L140 103 L128 108 Z', fill: col, fillOpacity: 0.3, stroke: col, strokeWidth: 2 }),
          // Callout lines & labels (well inside 280x144)
          h('line', { key: 'l1', x1: 186, y1: 58, x2: 212, y2: 46, stroke: muted, strokeWidth: 1 }),
          h('text', { key: 't1', x: 215, y: 49, fill: stroke, fontSize: 9, fontWeight: '700' }, 'White gills'),
          h('line', { key: 'l2', x1: 158, y1: 81, x2: 212, y2: 78, stroke: muted, strokeWidth: 1 }),
          h('text', { key: 't2', x: 215, y: 81, fill: stroke, fontSize: 9, fontWeight: '700' }, 'Ring skirt'),
          h('line', { key: 'l3', x1: 162, y1: 114, x2: 212, y2: 114, stroke: col, strokeWidth: 1.3 }),
          h('text', { key: 't3', x: 215, y: 117, fill: col, fontSize: 9.5, fontWeight: '800' }, 'Volva cup')
        ];
      } else if (n === 'Agaricus' || n === 'Agaricaceae') {
        caption = 'Chocolate-brown gills, clean base (no volva)';
        inner = [
          h('path', { key: 'cap', d: 'M86 66 C86 30 194 30 194 66 Z', fill: acc, fillOpacity: 0.2, stroke: stroke, strokeWidth: 2 }),
          h('path', { key: 'gills', d: 'M90 66 Q140 74 190 66', fill: '#7c4a2d', fillOpacity: 0.5, stroke: stroke, strokeWidth: 1.5 }),
          h('rect', { key: 'stalk', x: 130, y: 66, width: 20, height: 54, rx: 5, fill: bg, stroke: stroke, strokeWidth: 1.8 }),
          h('line', { key: 'gnd', x1: 102, y1: 120, x2: 178, y2: 120, stroke: muted, strokeWidth: 1.2, strokeDasharray: '4 3' }),
          h('line', { key: 'l1', x1: 184, y1: 68, x2: 206, y2: 56, stroke: muted, strokeWidth: 1 }),
          h('text', { key: 't1', x: 208, y: 59, fill: stroke, fontSize: 9, fontWeight: '700' }, 'Brown gills'),
          h('line', { key: 'l2', x1: 152, y1: 112, x2: 206, y2: 108, stroke: acc, strokeWidth: 1.2 }),
          h('text', { key: 't2', x: 208, y: 111, fill: acc, fontSize: 9, fontWeight: '800' }, 'No volva')
        ];
      } else if (n === 'Lycoperdon') {
        caption = 'Cut-open check: uniform interior vs hidden cap';
        inner = [
          h('circle', { key: 'a', cx: 88, cy: 74, r: 34, fill: acc, fillOpacity: 0.16, stroke: acc, strokeWidth: 2 }),
          h('text', { key: 'at', x: 88, y: 77, textAnchor: 'middle', fill: stroke, fontSize: 9, fontWeight: '700' }, 'Uniform'),
          h('text', { key: 'al', x: 88, y: 124, textAnchor: 'middle', fill: acc, fontSize: 9, fontWeight: '800' }, 'Puffball'),
          h('circle', { key: 'b', cx: 192, cy: 74, r: 34, fill: C.DEADLY, fillOpacity: 0.12, stroke: C.DEADLY, strokeWidth: 2, strokeDasharray: '4 3' }),
          h('path', { key: 'bcap', d: 'M172 72 C172 52 212 52 212 72 Z', fill: C.DEADLY, fillOpacity: 0.3, stroke: C.DEADLY, strokeWidth: 1.5 }),
          h('rect', { key: 'bst', x: 186, y: 72, width: 12, height: 24, rx: 3, fill: bg, stroke: C.DEADLY, strokeWidth: 1.5 }),
          h('text', { key: 'bl', x: 192, y: 124, textAnchor: 'middle', fill: C.DEADLY, fontSize: 9, fontWeight: '800' }, 'Amanita egg')
        ];
      } else if (n === 'Morchella' || n === 'Gyromitra' || n === 'Ascomycota') {
        caption = 'Cross-section: hollow morel vs chambered brain cap';
        inner = [
          h('path', { key: 'm1', d: 'M72 98 L72 64 C72 32 108 32 108 64 L108 98 Z', fill: acc, fillOpacity: 0.15, stroke: acc, strokeWidth: 2 }),
          h('path', { key: 'm1i', d: 'M82 94 L82 64 C82 46 98 46 98 64 L98 94 Z', fill: bg, stroke: acc, strokeWidth: 1.3, strokeDasharray: '3 2' }),
          h('text', { key: 'mt', x: 90, y: 118, textAnchor: 'middle', fill: acc, fontSize: 9, fontWeight: '800' }, 'Hollow (Morchella)'),
          h('path', { key: 'g1', d: 'M162 66 C158 34 218 32 214 66 C214 78 202 80 198 98 L178 98 C174 80 162 78 162 66 Z', fill: C.DEADLY, fillOpacity: 0.18, stroke: C.DEADLY, strokeWidth: 2 }),
          h('path', { key: 'g1i', d: 'M172 56 Q188 46 204 56 M174 68 Q188 76 202 68', fill: 'none', stroke: C.DEADLY, strokeWidth: 1.6 }),
          h('text', { key: 'gt', x: 188, y: 118, textAnchor: 'middle', fill: C.DEADLY, fontSize: 9, fontWeight: '800' }, 'Chambered (Gyromitra)')
        ];
      } else if (n === 'Danaus' || n === 'Limenitis' || n === 'Nymphalidae' || n === 'Lepidoptera') {
        caption = 'Mimicry tell: Viceroy carries an extra black hindwing line';
        var showLine = n !== 'Danaus';
        inner = [
          // Left & right forewings
          h('path', { key: 'fw1', d: 'M136 68 C108 30 56 30 62 66 C66 84 102 82 136 74 Z', fill: '#f97316', fillOpacity: 0.45, stroke: stroke, strokeWidth: 2 }),
          h('path', { key: 'fw2', d: 'M144 68 C172 30 224 30 218 66 C214 84 178 82 144 74 Z', fill: '#f97316', fillOpacity: 0.45, stroke: stroke, strokeWidth: 2 }),
          // Left & right hindwings
          h('path', { key: 'hw1', d: 'M136 76 C106 78 74 96 86 116 C98 128 128 112 136 86 Z', fill: '#fb923c', fillOpacity: 0.45, stroke: stroke, strokeWidth: 2 }),
          h('path', { key: 'hw2', d: 'M144 76 C174 78 206 96 194 116 C182 128 152 112 144 86 Z', fill: '#fb923c', fillOpacity: 0.45, stroke: stroke, strokeWidth: 2 }),
          // Body + antennae
          h('rect', { key: 'bd', x: 136, y: 56, width: 8, height: 42, rx: 4, fill: stroke }),
          h('path', { key: 'ant', d: 'M138 56 Q128 40 120 38 M142 56 Q152 40 160 38', fill: 'none', stroke: stroke, strokeWidth: 1.5 }),
          // Viceroy postmedian line
          showLine ? h('path', { key: 'vl1', d: 'M92 94 Q112 104 126 98', fill: 'none', stroke: stroke, strokeWidth: 2.6 }) : null,
          showLine ? h('path', { key: 'vl2', d: 'M188 94 Q168 104 154 98', fill: 'none', stroke: stroke, strokeWidth: 2.6 }) : null,
          h('text', { key: 'lbl', x: 140, y: 135, textAnchor: 'middle', fill: col, fontSize: 9, fontWeight: '800' },
            n === 'Danaus' ? 'Monarch: veins radiate without cross-bar' : 'Viceroy: extra black line crosses hindwing')
        ];
      } else if (n === 'Latrodectus' || n === 'Loxosceles' || n === 'Arachnida') {
        caption = 'Arachnid morphology: 8 jointed legs, 2 body segments, no antennae';
        inner = [
          h('circle', { key: 'ceph', cx: 124, cy: 70, r: 13, fill: col, fillOpacity: 0.25, stroke: stroke, strokeWidth: 2 }),
          h('ellipse', { key: 'abd', cx: 158, cy: 70, rx: 22, ry: 17, fill: col, fillOpacity: 0.35, stroke: col, strokeWidth: 2 }),
          h('path', { key: 'hg', d: 'M152 64 L164 64 L158 70 L164 76 L152 76 L158 70 Z', fill: col }),
          // 8 jointed legs
          h('path', { key: 'legs', d: 'M118 60 L92 36 L68 48 M120 65 L86 56 L62 72 M120 75 L86 84 L62 98 M118 80 L94 106 L72 114 M130 60 L146 34 L172 30 M132 64 L158 44 L192 44 M132 76 L158 96 L192 96 M130 80 L146 106 L172 110', fill: 'none', stroke: stroke, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          h('text', { key: 't1', x: 140, y: 133, textAnchor: 'middle', fill: stroke, fontSize: 9, fontWeight: '700' }, '8 jointed legs · 2 segments · 0 antennae')
        ];
      } else if (n === 'Squamata' || n === 'Elapidae' || n === 'Viperidae' || n === 'Micrurus' || n === 'Crotalus') {
        caption = 'Banded warning pattern — color rhymes fail across regions';
        inner = [
          h('path', { key: 's1', d: 'M42 96 C66 42 112 42 138 78 C164 114 206 112 232 62', fill: 'none', stroke: stroke, strokeWidth: 16, strokeLinecap: 'round' }),
          h('path', { key: 's2', d: 'M42 96 C66 42 112 42 138 78 C164 114 206 112 232 62', fill: 'none', stroke: col, strokeWidth: 11, strokeLinecap: 'round', strokeDasharray: '14 14' }),
          h('circle', { key: 'eye', cx: 234, cy: 59, r: 2.5, fill: bg }),
          h('text', { key: 't1', x: 140, y: 128, textAnchor: 'middle', fill: col, fontSize: 9, fontWeight: '800' }, 'GBIF ranks Squamata as Class · Never handle wild snakes')
        ];
      } else if (n === 'Hapalochlaena' || n === 'Conus' || n === 'Pterois' || n === 'Tetraodontidae' || n === 'Physalia' || n === 'Mollusca' || n === 'Cnidaria') {
        caption = 'Marine hazard specimen — observe only from a safe distance';
        inner = [
          h('ellipse', { key: 'm', cx: 140, cy: 54, rx: 32, ry: 22, fill: col, fillOpacity: 0.22, stroke: col, strokeWidth: 2 }),
          h('circle', { key: 'r1', cx: 126, cy: 52, r: 5, fill: 'none', stroke: C.INFO, strokeWidth: 2 }),
          h('circle', { key: 'r2', cx: 152, cy: 48, r: 5, fill: 'none', stroke: C.INFO, strokeWidth: 2 }),
          h('circle', { key: 'r3', cx: 140, cy: 62, r: 4, fill: 'none', stroke: C.INFO, strokeWidth: 2 }),
          h('path', { key: 'arms', d: 'M116 70 Q94 94 76 104 M128 74 Q114 102 106 116 M140 76 Q140 104 140 118 M152 74 Q166 102 174 116 M164 70 Q186 94 204 104', fill: 'none', stroke: col, strokeWidth: 2.2, strokeLinecap: 'round' }),
          h('text', { key: 't1', x: 140, y: 134, textAnchor: 'middle', fill: stroke, fontSize: 9, fontWeight: '700' }, 'Marine defense anatomy · Observe without contact')
        ];
      } else if (isPlant && (n === 'Apiaceae' || n === 'Daucus' || n === 'Cicuta' || n === 'Conium' || n === 'Heracleum')) {
        caption = 'Compound umbel flower head — shared by carrot & deadly hemlock';
        inner = [
          // Main stem
          h('line', { key: 'st', x1: 140, y1: 122, x2: 140, y2: 64, stroke: acc, strokeWidth: 2.5 }),
          // Umbel spokes
          h('path', { key: 'umb', d: 'M140 66 L94 42 M140 66 L116 34 M140 66 L140 30 M140 66 L164 34 M140 66 L186 42', stroke: acc, strokeWidth: 1.6 }),
          [94, 116, 140, 164, 186].map(function (cx, idx) {
            var cy = [40, 32, 28, 32, 40][idx];
            return h('circle', { key: 'fl-' + idx, cx: cx, cy: cy, r: 9, fill: col, fillOpacity: 0.25, stroke: col, strokeWidth: 1.5 });
          }),
          // Lacy leaf
          h('path', { key: 'lf', d: 'M140 94 L106 86 M140 98 L174 90 M118 89 L112 78 M162 93 L168 82', stroke: acc, strokeWidth: 1.5, strokeLinecap: 'round' }),
          h('text', { key: 't1', x: 140, y: 136, textAnchor: 'middle', fill: col, fontSize: 9, fontWeight: '800' }, 'Umbrella cluster (umbel) · High-risk family')
        ];
      } else if (node.added && !(node.kids && node.kids.length)) {
        // No hand-drawn plate: show the boxes this genus sits in. The flower and
        // mushroom sketches below would be wrong for a moss, a pine, or a yeast.
        var boxes = fullLineage(n).filter(function (row) { return row.rank !== 'root'; });
        if (boxes.length > 5) boxes = [boxes[0]].concat(boxes.slice(-4));
        caption = 'Boxes inside boxes: each group sits inside the one around it';
        inner = boxes.map(function (row, bi) {
          var last = bi === boxes.length - 1;
          return h('g', { key: row.name },
            h('rect', { x: 10 + bi * 9, y: 10 + bi * 19, width: 260 - bi * 18, height: 124 - bi * 23, rx: 7, fill: last ? col : bg, fillOpacity: last ? 0.2 : 0.55, stroke: last ? col : muted, strokeWidth: last ? 2.2 : 1.2, strokeDasharray: row.drawn ? undefined : '4 3' }),
            h('text', { x: 17 + bi * 9, y: 23 + bi * 19, fill: stroke, fontSize: 10, fontWeight: last ? '800' : '600', fontStyle: last ? 'italic' : undefined }, row.name + (last && node.icon ? '  ' + node.icon : '')));
        });
      } else if (isPlant && chainNames.indexOf('Magnoliopsida') !== -1) {
        caption = 'Botanical foliage & floral trait sketch';
        inner = [
          h('line', { key: 'st', x1: 140, y1: 120, x2: 140, y2: 34, stroke: acc, strokeWidth: 2.4 }),
          h('path', { key: 'l1', d: 'M140 96 C104 94 86 76 92 64 C112 66 128 76 140 96 Z', fill: acc, fillOpacity: 0.22, stroke: acc, strokeWidth: 1.8 }),
          h('path', { key: 'l2', d: 'M140 96 C176 94 194 76 188 64 C168 66 152 76 140 96 Z', fill: acc, fillOpacity: 0.22, stroke: acc, strokeWidth: 1.8 }),
          h('path', { key: 'fl', d: 'M126 56 C126 32 154 32 154 56 L146 66 L134 66 Z', fill: col, fillOpacity: 0.28, stroke: col, strokeWidth: 2 }),
          h('text', { key: 't1', x: 140, y: 135, textAnchor: 'middle', fill: stroke, fontSize: 9, fontWeight: '700' }, node.common || node.name)
        ];
      } else if (isFungi && !(node.kids && node.kids.length)) {
        caption = 'Fungal fruiting body morphology (cap, gills/pores, stalk)';
        inner = [
          h('path', { key: 'cap', d: 'M84 68 C86 30 194 30 196 68 Z', fill: col, fillOpacity: 0.24, stroke: col, strokeWidth: 2 }),
          h('path', { key: 'under', d: 'M88 68 Q140 76 192 68', fill: 'none', stroke: stroke, strokeWidth: 1.5, strokeDasharray: '4 3' }),
          h('rect', { key: 'st', x: 130, y: 68, width: 20, height: 50, rx: 5, fill: bg, stroke: stroke, strokeWidth: 1.8 }),
          h('text', { key: 't1', x: 140, y: 135, textAnchor: 'middle', fill: stroke, fontSize: 9, fontWeight: '700' }, 'No wild fungus can be cleared from a photo')
        ];
      } else {
        // Higher clade / branching phylogenetic mini-tree
        var kids = (node.kids || []).slice(0, 4);
        var kidTotal = (node.kids || []).length;
        caption = !kidTotal ? 'No smaller branches drawn below this one' : kids.length < kidTotal ? 'The first ' + kids.length + ' of ' + kidTotal + ' branches inside this group' : kidTotal === 1 ? 'One branch inside this group' : 'All ' + kidTotal + ' branches inside this group';
        inner = [
          !contrast ? h('rect', { key: 'root-sh', x: 18, y: 56, width: 88, height: 28, rx: 7, fill: col, opacity: 0.14 }) : null,
          h('rect', { key: 'root', x: 18, y: 54, width: 88, height: 28, rx: 7, fill: col, fillOpacity: 0.2, stroke: col, strokeWidth: 1.8 }),
          h('text', { key: 'rt', x: 62, y: 71, textAnchor: 'middle', fill: stroke, fontSize: 9.5, fontWeight: '800' }, node.name.slice(0, 12)),
          kids.map(function (kid, ki) {
            var ky = kids.length === 1 ? 68 : (22 + ki * (92 / Math.max(1, kids.length - 1)));
            var kcol = kid.tier ? tierColor(kid.tier) : acc;
            var dBranch = 'M106 68 C132 68 134 ' + ky + ' 156 ' + ky;
            return h('g', { key: kid.name },
              !contrast ? h('path', { d: dBranch, fill: 'none', stroke: kcol, strokeWidth: 5, strokeLinecap: 'round', opacity: 0.16, className: 'oid-specimen-shimmer oid-motion-deco' }) : null,
              h('path', { d: dBranch, fill: 'none', stroke: kcol, strokeWidth: 1.9, strokeLinecap: 'round' }),
              !contrast ? h('path', { d: dBranch, fill: 'none', stroke: '#ffffff', strokeWidth: 1.1, strokeLinecap: 'round', strokeDasharray: '4 10', opacity: 0.65, className: 'oid-branch-flow oid-motion-deco', style: { animationDelay: (ki * 0.35) + 's' } }) : null,
              !contrast ? h('circle', { cx: 158, cy: ky, r: 7.5, fill: kcol, opacity: 0.2, className: 'oid-beacon oid-motion-deco', style: { animationDelay: (ki * 0.42) + 's' } }) : null,
              h('circle', { cx: 158, cy: ky, r: 4.2, fill: kcol, stroke: C.panel, strokeWidth: 1.2 }),
              !contrast ? h('circle', { cx: 156.8, cy: ky - 1.2, r: 1.1, fill: '#ffffff', opacity: 0.65 }) : null,
              h('text', { x: 168, y: ky + 3, fill: stroke, fontSize: 9.5, fontWeight: '700' }, kid.name.slice(0, 15))
            );
          }),
          h('text', { key: 'cl', x: 140, y: 136, textAnchor: 'middle', fill: muted, fontSize: 8.5, fontWeight: '700' }, 'Rank: ' + (RANK_LABEL[node.rank] || node.rank) + ' · Branches are conventions')
        ];
      }

      return h('figure', { className: 'oid-plate', style: { background: C.raised, borderColor: C.border } },
        h('svg', { viewBox: '0 0 280 144', role: 'img', 'aria-label': __alloT('stem.organismid.morphology_plate_aria', '{name} morphology plate: {caption}').replace('{name}', node.name).replace('{caption}', caption) },
          !contrast ? h('defs', null,
            h('radialGradient', { id: 'oid-plate-spot', cx: '50%', cy: '46%', r: '56%' },
              h('stop', { offset: '0%', stopColor: col, stopOpacity: dark ? 0.18 : 0.12 }),
              h('stop', { offset: '70%', stopColor: C.panel, stopOpacity: 0.04 }),
              h('stop', { offset: '100%', stopColor: C.panel, stopOpacity: 0 })
            ),
            h('linearGradient', { id: 'oid-plate-bg', x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
              h('stop', { offset: '0%', stopColor: C.panel }),
              h('stop', { offset: '100%', stopColor: C.raised })
            )
          ) : null,
          h('rect', { x: 1, y: 1, width: 278, height: 142, rx: 8, fill: contrast ? C.panel : 'url(#oid-plate-bg)', stroke: C.border, strokeWidth: 1 }),
          !contrast ? h('rect', { x: 2, y: 2, width: 276, height: 140, rx: 7, fill: 'url(#oid-plate-spot)', className: 'oid-lens-bloom oid-motion-deco' }) : null,
          // Naturalist optical-loupe corner focus-lock brackets & reticle bloom
          !contrast ? h('g', { fill: 'none', stroke: col, strokeWidth: 1.1, opacity: 0.38, className: 'oid-motion-deco' },
            h('g', { className: 'oid-focus-lock' },
              h('path', { d: 'M8 18 L8 8 L18 8' }),
              h('path', { d: 'M262 8 L272 8 L272 18' }),
              h('path', { d: 'M8 126 L8 136 L18 136' }),
              h('path', { d: 'M262 136 L272 136 L272 126' })
            ),
            h('circle', { cx: 140, cy: 68, r: 58, strokeWidth: 0.8, opacity: 0.24, className: 'oid-lens-bloom' }),
            h('circle', { cx: 140, cy: 68, r: 54, strokeDasharray: '3 5', opacity: 0.58, className: 'oid-reticle-orbit' })
          ) : null,
          inner
        ),
        h('figcaption', { className: 'oid-plate-cap', style: { color: C.muted } }, caption)
      );
    }

    function renderLookalikeDiagram(edge) {
      var col = tierColor(edge.tier);
      var safeName = (edge.safe && edge.safe[0]) || '';
      var isFungus = /portobello|puffball|paddy|honey|morel|chanterelle/i.test(safeName);
      var isPlant = /carrot|onion|comfrey|parsnip/i.test(safeName);
      var isButterfly = /monarch/i.test(safeName);
      var isSnake = /snake/i.test(safeName);
      var safeGradId = 'oid-la-s-' + (edge.tier || 'x') + '-' + safeName.replace(/[^a-z0-9]/gi, '').slice(0, 8);
      var riskGradId = 'oid-la-r-' + (edge.tier || 'x') + '-' + safeName.replace(/[^a-z0-9]/gi, '').slice(0, 8);
      return h('svg', {
        className: 'oid-edge-viz',
        viewBox: '0 0 360 66',
        'aria-hidden': 'true',
        focusable: 'false'
      },
        !contrast ? h('defs', null,
          h('radialGradient', { id: safeGradId, cx: '20%', cy: '50%', r: '36%' },
            h('stop', { offset: '0%', stopColor: C.accent, stopOpacity: 0.16 }),
            h('stop', { offset: '100%', stopColor: C.accent, stopOpacity: 0 })
          ),
          h('radialGradient', { id: riskGradId, cx: '68%', cy: '50%', r: '36%' },
            h('stop', { offset: '0%', stopColor: col, stopOpacity: 0.2 }),
            h('stop', { offset: '100%', stopColor: col, stopOpacity: 0 })
          )
        ) : null,
        h('rect', { x: 1, y: 1, width: 358, height: 64, rx: 8, fill: C.raised, stroke: C.border, strokeWidth: 1 }),
        !contrast ? h('rect', { x: 2, y: 2, width: 177, height: 62, rx: 7, fill: 'url(#' + safeGradId + ')', className: 'oid-specimen-shimmer oid-motion-deco' }) : null,
        !contrast ? h('rect', { x: 181, y: 2, width: 177, height: 62, rx: 7, fill: 'url(#' + riskGradId + ')', className: 'oid-specimen-shimmer oid-motion-deco', style: { animationDelay: '1.1s' } }) : null,
        // Optical loupe rings & focus-lock bloom framing left & right specimens
        !contrast ? h('circle', { cx: 60, cy: 33, r: 24, fill: 'none', stroke: C.accent, strokeWidth: 1, strokeDasharray: '2 3', opacity: 0.42, className: 'oid-reticle-orbit oid-motion-deco' }) : null,
        !contrast ? h('circle', { cx: 236, cy: 33, r: 26.5, fill: 'none', stroke: col, strokeWidth: 0.9, opacity: 0.25, className: 'oid-lens-bloom oid-motion-deco' }) : null,
        !contrast ? h('circle', { cx: 236, cy: 33, r: 24, fill: 'none', stroke: col, strokeWidth: 1.2, strokeDasharray: '3 2', opacity: 0.58, className: 'oid-reticle-orbit oid-motion-deco', style: { animationDelay: '0.6s' } }) : null,
        // Left specimen glyph
        isButterfly ? h('g', null,
          h('path', { d: 'M58 34 C44 16 26 18 32 34 C30 46 46 48 58 38 Z', fill: '#f97316', fillOpacity: 0.45, stroke: C.text, strokeWidth: 1.4 }),
          h('path', { d: 'M62 34 C76 16 94 18 88 34 C90 46 74 48 62 38 Z', fill: '#f97316', fillOpacity: 0.45, stroke: C.text, strokeWidth: 1.4 })
        ) : isSnake ? h('path', { d: 'M28 42 C42 20 62 20 74 36 C82 46 92 42 98 28', fill: 'none', stroke: C.accent, strokeWidth: 6, strokeLinecap: 'round', strokeDasharray: '8 6' })
          : isPlant ? h('g', null,
              h('line', { x1: 60, y1: 54, x2: 60, y2: 26, stroke: C.accent, strokeWidth: 2 }),
              h('path', { d: 'M60 28 L42 18 M60 28 L60 15 M60 28 L78 18', stroke: C.accent, strokeWidth: 1.6 }),
              h('circle', { cx: 60, cy: 17, r: 5, fill: C.accent, fillOpacity: 0.35 })
            )
          : h('g', null,
              h('path', { d: 'M38 34 C38 14 82 14 82 34 Z', fill: C.accent, fillOpacity: 0.25, stroke: C.accent, strokeWidth: 1.8 }),
              h('rect', { x: 55, y: 34, width: 10, height: 20, rx: 3, fill: C.panel, stroke: C.text, strokeWidth: 1.4 })
            ),
        h('text', { x: 106, y: 29, fill: C.text, fontSize: 9.5, fontWeight: '700' }, safeName.slice(0, 18)),
        h('text', { x: 106, y: 44, fill: C.muted, fontSize: 8.5 }, 'Superficial match'),
        // Center comparison divider
        h('line', { x1: 180, y1: 12, x2: 180, y2: 54, stroke: C.border, strokeWidth: 1, strokeDasharray: '3 3' }),
        h('circle', { cx: 180, cy: 33, r: 10, fill: C.panel, stroke: col, strokeWidth: 1.6 }),
        h('text', { x: 180, y: 36, textAnchor: 'middle', fill: col, fontSize: 9, fontWeight: '900' }, 'VS'),
        // Right specimen glyph (with diagnostic highlight ring)
        isButterfly ? h('g', null,
          h('path', { d: 'M234 34 C220 16 202 18 208 34 C206 46 222 48 234 38 Z', fill: '#f97316', fillOpacity: 0.45, stroke: C.text, strokeWidth: 1.4 }),
          h('path', { d: 'M238 34 C252 16 270 18 264 34 C266 46 250 48 238 38 Z', fill: '#f97316', fillOpacity: 0.45, stroke: C.text, strokeWidth: 1.4 }),
          h('line', { x1: 214, y1: 40, x2: 230, y2: 40, stroke: col, strokeWidth: 2.2 }),
          h('line', { x1: 242, y1: 40, x2: 258, y2: 40, stroke: col, strokeWidth: 2.2 })
        ) : isSnake ? h('path', { d: 'M204 42 C218 20 238 20 250 36 C258 46 268 42 274 28', fill: 'none', stroke: col, strokeWidth: 6, strokeLinecap: 'round', strokeDasharray: '8 6' })
          : isPlant ? h('g', null,
              h('line', { x1: 236, y1: 54, x2: 236, y2: 26, stroke: col, strokeWidth: 2 }),
              h('path', { d: 'M236 28 L218 18 M236 28 L236 15 M236 28 L254 18', stroke: col, strokeWidth: 1.6 }),
              h('circle', { cx: 236, cy: 17, r: 5, fill: col, fillOpacity: 0.4 })
            )
          : h('g', null,
              h('path', { d: 'M214 32 C214 12 258 12 258 32 Z', fill: col, fillOpacity: 0.28, stroke: col, strokeWidth: 1.8 }),
              h('rect', { x: 231, y: 32, width: 10, height: 18, rx: 3, fill: C.panel, stroke: C.text, strokeWidth: 1.4 }),
              isFungus ? h('path', { d: 'M225 46 C225 56 247 56 247 46', fill: 'none', stroke: col, strokeWidth: 2 }) : null
            ),
        h('text', { x: 274, y: 29, fill: col, fontSize: 9.5, fontWeight: '800' }, ((edge.danger && edge.danger[0]) || '').slice(0, 15)),
        h('text', { x: 274, y: 44, fill: C.muted, fontSize: 8.5 }, edge.tier + ' risk')
      );
    }

    function renderExampleSpecimenSvg(exampleId) {
      var acc = C.accent;
      var stk = C.text;
      var inner;
      if (exampleId === 'bird') {
        inner = [
          h('ellipse', { key: 'b', cx: 56, cy: 48, rx: 22, ry: 14, fill: acc, fillOpacity: 0.25, stroke: stk, strokeWidth: 1.8 }),
          h('circle', { key: 'h', cx: 78, cy: 36, r: 9, fill: acc, fillOpacity: 0.25, stroke: stk, strokeWidth: 1.8 }),
          h('path', { key: 'bk', d: 'M86 34 L98 37 L86 40 Z', fill: C.MILD, stroke: stk, strokeWidth: 1.2 }),
          h('path', { key: 'w', d: 'M42 46 Q56 32 70 46', fill: 'none', stroke: acc, strokeWidth: 2 }),
          h('path', { key: 'l', d: 'M52 62 L50 76 M62 62 L64 76', stroke: stk, strokeWidth: 1.8 })
        ];
      } else if (exampleId === 'insect') {
        inner = [
          h('circle', { key: 'h', cx: 34, cy: 44, r: 8, fill: acc, fillOpacity: 0.3, stroke: stk, strokeWidth: 1.6 }),
          h('ellipse', { key: 't', cx: 52, cy: 44, rx: 11, ry: 9, fill: acc, fillOpacity: 0.25, stroke: stk, strokeWidth: 1.6 }),
          h('ellipse', { key: 'a', cx: 76, cy: 44, rx: 15, ry: 10, fill: acc, fillOpacity: 0.2, stroke: stk, strokeWidth: 1.6 }),
          h('path', { key: 'ant', d: 'M28 38 L16 26 M28 50 L16 62', stroke: stk, strokeWidth: 1.4 }),
          h('path', { key: 'legs', d: 'M46 35 L40 20 M52 35 L52 18 M58 35 L66 20 M46 53 L40 68 M52 53 L52 70 M58 53 L66 68', stroke: stk, strokeWidth: 1.5 })
        ];
      } else if (exampleId === 'arachnid') {
        inner = [
          h('circle', { key: 'c', cx: 46, cy: 44, r: 10, fill: C.CONTACT, fillOpacity: 0.25, stroke: stk, strokeWidth: 1.6 }),
          h('ellipse', { key: 'a', cx: 70, cy: 44, rx: 15, ry: 12, fill: C.CONTACT, fillOpacity: 0.3, stroke: stk, strokeWidth: 1.6 }),
          h('path', { key: 'legs', d: 'M40 36 L22 20 M44 34 L34 16 M48 34 L56 16 M52 36 L70 20 M40 52 L22 68 M44 54 L34 72 M48 54 L56 72 M52 52 L70 68', stroke: stk, strokeWidth: 1.5 })
        ];
      } else if (exampleId === 'fern') {
        inner = [
          h('path', { key: 's', d: 'M55 76 Q54 44 58 14', fill: 'none', stroke: acc, strokeWidth: 2.2 }),
          h('path', { key: 'f', d: 'M55 62 L32 54 M55 62 L78 54 M55 48 L30 38 M55 48 L80 38 M56 34 L38 26 M56 34 L74 26', stroke: acc, strokeWidth: 2, strokeLinecap: 'round' }),
          h('circle', { key: 'sp1', cx: 40, cy: 44, r: 2, fill: C.MILD }),
          h('circle', { key: 'sp2', cx: 70, cy: 44, r: 2, fill: C.MILD })
        ];
      } else if (exampleId === 'fungus') {
        inner = [
          h('path', { key: 'c', d: 'M24 46 C26 16 84 16 86 46 Z', fill: C.MILD, fillOpacity: 0.28, stroke: stk, strokeWidth: 1.8 }),
          h('rect', { key: 'st', x: 48, y: 46, width: 14, height: 28, rx: 4, fill: C.panel, stroke: stk, strokeWidth: 1.6 })
        ];
      } else if (exampleId === 'moss') {
        inner = [
          h('path', { key: 'm', d: 'M18 68 C26 48 84 48 92 68 Z', fill: acc, fillOpacity: 0.35, stroke: acc, strokeWidth: 1.8 }),
          h('path', { key: 's', d: 'M40 54 L38 28 M56 50 L56 22 M72 54 L74 30', stroke: stk, strokeWidth: 1.5 }),
          h('ellipse', { key: 'c1', cx: 38, cy: 26, rx: 3, ry: 5, fill: C.MILD }),
          h('ellipse', { key: 'c2', cx: 56, cy: 20, rx: 3, ry: 5, fill: C.MILD }),
          h('ellipse', { key: 'c3', cx: 74, cy: 28, rx: 3, ry: 5, fill: C.MILD })
        ];
      } else {
        inner = [
          h('circle', { key: 'l', cx: 48, cy: 42, r: 18, fill: acc, fillOpacity: 0.14, stroke: acc, strokeWidth: 2 }),
          h('line', { key: 'h', x1: 62, y1: 56, x2: 80, y2: 74, stroke: acc, strokeWidth: 3.5, strokeLinecap: 'round' }),
          h('text', { key: 'q', x: 48, y: 47, textAnchor: 'middle', fill: stk, fontSize: 16, fontWeight: '800' }, '?')
        ];
      }
      var exGradId = 'oid-ex-lens-' + String(exampleId || 'field').replace(/[^a-z0-9]/gi, '');
      return h('svg', {
        className: 'oid-example-svg',
        viewBox: '0 0 110 88',
        'aria-hidden': 'true',
        focusable: 'false'
      },
        !contrast ? h('defs', null,
          h('radialGradient', { id: exGradId, cx: '46%', cy: '40%', r: '58%' },
            h('stop', { offset: '0%', stopColor: C.panel }),
            h('stop', { offset: '75%', stopColor: C.raised }),
            h('stop', { offset: '100%', stopColor: C.accent, stopOpacity: 0.14 })
          )
        ) : null,
        h('rect', { x: 1, y: 1, width: 108, height: 86, rx: 10, fill: contrast ? C.raised : 'url(#' + exGradId + ')', stroke: C.border, strokeWidth: 1 }),
        // Optical magnifying-lens reticle bloom, focus-lock ticks & specular glass arc (zero spoilers)
        !contrast ? h('g', { fill: 'none', stroke: C.accent, strokeWidth: 1, opacity: 0.34, className: 'oid-focus-lock oid-motion-deco' },
          h('path', { d: 'M7 15 L7 7 L15 7' }),
          h('path', { d: 'M95 7 L103 7 L103 15' }),
          h('path', { d: 'M7 73 L7 81 L15 81' }),
          h('path', { d: 'M95 81 L103 81 L103 73' })
        ) : null,
        !contrast ? h('circle', { cx: 55, cy: 44, r: 39, fill: 'none', stroke: C.accent, strokeWidth: 0.9, opacity: 0.22, className: 'oid-lens-bloom oid-motion-deco' }) : null,
        !contrast ? h('circle', { cx: 55, cy: 44, r: 36, fill: 'none', stroke: C.accent, strokeWidth: 1.1, strokeDasharray: '4 3', opacity: 0.4, className: 'oid-reticle-orbit oid-motion-deco' }) : null,
        !contrast ? h('path', { d: 'M 26 28 A 34 34 0 0 1 54 10', fill: 'none', stroke: '#ffffff', strokeWidth: 1.4, strokeLinecap: 'round', opacity: dark ? 0.24 : 0.62, className: 'oid-specimen-shimmer oid-motion-deco' }) : null,
        inner
      );
    }

    function renderDichotomousKeySvg(route, example) {
      if (example.id === 'field') return null;
      var steps = [
        { id: 'feathers', label: 'Feathers?', yesOut: 'Bird', x: 58 },
        { id: 'legs', label: 'Jointed legs?', yesOut: '6 vs 8 legs', x: 162 },
        { id: 'fronds', label: 'Fronds?', yesOut: 'Fern', x: 274 },
        { id: 'cap', label: 'Cap & stalk?', yesOut: 'Mushroom', x: 382 },
        { id: 'capsules', label: 'Cushion?', yesOut: 'Moss', x: 488 }
      ];
      var answered = {};
      (route.path || []).forEach(function (st) { answered[st.question] = st.answer; });
      var activeQ = route.question;
      return h('figure', { className: 'oid-key-diagram', style: { background: C.raised, borderColor: C.border } },
        h('svg', {
          viewBox: '0 0 560 140',
          role: 'img',
          'aria-label': __alloT('stem.organismid.dichotomous_key_svg_aria', 'Visual dichotomous key flowchart showing current progress through the teaching key. Current status: {status}').replace('{status}', route.question || route.result || __alloT('stem.organismid.status_start', 'Start'))
        },
          !contrast ? h('defs', null,
            h('linearGradient', { id: 'oid-key-well', x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
              h('stop', { offset: '0%', stopColor: C.panel }),
              h('stop', { offset: '100%', stopColor: C.raised })
            ),
            h('linearGradient', { id: 'oid-key-sheen', x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
              h('stop', { offset: '0%', stopColor: '#ffffff', stopOpacity: 0.34 }),
              h('stop', { offset: '100%', stopColor: '#ffffff', stopOpacity: 0 })
            )
          ) : null,
          // Recessed naturalist key stage well
          h('rect', { x: 2, y: 4, width: 556, height: 132, rx: 10, fill: contrast ? C.panel : 'url(#oid-key-well)', stroke: C.border, strokeWidth: 1 }),
          // Connecting horizontal "No" spine (animated dichotomous-branch decision flow dashes on chosen path)
          steps.slice(0, -1).map(function (st, idx) {
            var next = steps[idx + 1];
            var q = OBSERVATION_KEY[st.id].question;
            var wentNo = answered[q] === 'no';
            var xStart = st.x + 42, xEnd = next.x - 42;
            return h('g', { key: 'sp-' + st.id },
              (wentNo && !contrast) ? h('line', { x1: xStart, y1: 42, x2: xEnd, y2: 42, stroke: C.accent, strokeWidth: 6.5, strokeLinecap: 'round', opacity: 0.22, className: 'oid-specimen-shimmer oid-motion-deco' }) : null,
              h('line', { x1: xStart, y1: 42, x2: xEnd, y2: 42, stroke: wentNo ? C.accent : C.border, strokeWidth: wentNo ? 2.6 : 1.5, strokeLinecap: 'round' }),
              (wentNo && !contrast) ? h('line', { x1: xStart, y1: 42, x2: xEnd, y2: 42, stroke: '#ffffff', strokeWidth: 1.2, strokeDasharray: '4 8', strokeLinecap: 'round', opacity: 0.72, className: 'oid-branch-flow oid-motion-deco' }) : null,
              h('polygon', { points: xEnd + ',42 ' + (xEnd - 6) + ',38.5 ' + (xEnd - 6) + ',45.5', fill: wentNo ? C.accent : C.border }),
              h('text', { x: (st.x + next.x) / 2, y: 33, textAnchor: 'middle', fill: wentNo ? C.accent : C.muted, fontSize: 8.5, fontWeight: '800' }, 'No')
            );
          }),
          steps.map(function (st) {
            var q = OBSERVATION_KEY[st.id].question;
            var ans = answered[q];
            var isCur = activeQ === q || (st.id === 'legs' && (activeQ === OBSERVATION_KEY.six.question || activeQ === OBSERVATION_KEY.eight.question));
            var wentYes = ans === 'yes';
            var nodeStroke = isCur ? C.accent : (ans ? C.accent : C.border);
            var nodeFill = isCur ? C.accent : C.panel;
            var labelFill = isCur ? C.accentText : C.text;
            var outActive = wentYes || (st.id === 'legs' && (route.result === 'Insect example' || route.result === 'Arachnid example'));
            var outText = st.id === 'legs' && route.result === 'Insect example' ? 'Insect'
              : st.id === 'legs' && route.result === 'Arachnid example' ? 'Arachnid'
              : st.yesOut;
            return h('g', { key: st.id },
              // Active decision crisp focus-lock halo
              (isCur && !contrast) ? h('rect', { x: st.x - 46, y: 20, width: 92, height: 44, rx: 11, fill: C.accent, opacity: 0.22, className: 'oid-focus-lock oid-motion-deco' }) : null,
              !contrast ? h('rect', { x: st.x - 42, y: 26, width: 84, height: 36, rx: 8, fill: nodeStroke, opacity: 0.14 }) : null,
              h('rect', { x: st.x - 42, y: 24, width: 84, height: 36, rx: 8, fill: nodeFill, stroke: nodeStroke, strokeWidth: isCur ? 2.4 : 1.4 }),
              (!contrast && isCur) ? h('rect', { x: st.x - 40, y: 25.5, width: 80, height: 14, rx: 6, fill: 'url(#oid-key-sheen)', className: 'oid-specimen-shimmer oid-motion-deco' }) : null,
              h('text', { x: st.x, y: 45, textAnchor: 'middle', fill: labelFill, fontSize: 9.5, fontWeight: '800' }, st.label),
              // Downward Yes branch (dual-pass luminous flow when chosen)
              (outActive && !contrast) ? h('line', { x1: st.x, y1: 60, x2: st.x, y2: 92, stroke: C.accent, strokeWidth: 6.5, strokeLinecap: 'round', opacity: 0.22, className: 'oid-specimen-shimmer oid-motion-deco' }) : null,
              h('line', { x1: st.x, y1: 60, x2: st.x, y2: 92, stroke: outActive ? C.accent : C.border, strokeWidth: outActive ? 2.6 : 1.3, strokeDasharray: outActive ? undefined : '3 3', strokeLinecap: 'round' }),
              (outActive && !contrast) ? h('line', { x1: st.x, y1: 60, x2: st.x, y2: 92, stroke: '#ffffff', strokeWidth: 1.2, strokeDasharray: '4 8', strokeLinecap: 'round', opacity: 0.72, className: 'oid-branch-flow oid-motion-deco' }) : null,
              h('polygon', { points: st.x + ',92 ' + (st.x - 3.5) + ',86 ' + (st.x + 3.5) + ',86', fill: outActive ? C.accent : C.border }),
              h('text', { x: st.x + 12, y: 79, fill: outActive ? C.accent : C.muted, fontSize: 8.5, fontWeight: '800' }, 'Yes'),
              // Endpoint outcome pill with crisp focus-lock halo when reached
              (outActive && !contrast) ? h('rect', { x: st.x - 40, y: 88, width: 80, height: 36, rx: 18, fill: C.accent, opacity: 0.24, className: 'oid-focus-lock oid-motion-deco' }) : null,
              h('rect', { x: st.x - 36, y: 92, width: 72, height: 28, rx: 14, fill: outActive ? C.accent : C.panel, stroke: outActive ? C.accent : C.border, strokeWidth: outActive ? 2 : 1.2 }),
              (!contrast && outActive) ? h('rect', { x: st.x - 33, y: 93.5, width: 66, height: 11, rx: 5.5, fill: 'url(#oid-key-sheen)', className: 'oid-specimen-shimmer oid-motion-deco' }) : null,
              h('text', { x: st.x, y: 109, textAnchor: 'middle', fill: outActive ? C.accentText : C.muted, fontSize: 9.5, fontWeight: '800' }, outText)
            );
          })
        ),
        h('figcaption', { className: 'oid-plate-cap', style: { color: C.muted } },
          route.question ? 'Active step highlighted in the branching key.' : ('Key endpoint reached: ' + route.result))
      );
    }

    function renderDetail() {
      var node = NODE_BY_NAME[selectedName];
      if (!node) return null;
      var chain = fullLineage(node.name);
      var hidesRanks = chain.some(function (row) { return !row.drawn; });
      var siblings = node.group ? groupMembers(node.group, node.name) : [];
      var color = node.tier ? tierColor(node.tier) : C.muted;

      return h('aside', {
        className: 'oid-detail',
        'aria-label': __alloT('stem.organismid.aria_details_for', 'Details for') + ' ' + node.name,
        style: { background: C.panel, borderColor: C.border, color: C.text }
      },
        h('h2', { id: 'oid-detail-heading', tabIndex: -1, 'data-oid-focus': true, className: 'oid-detail-name' + (node.rank === 'genus' ? ' is-latin' : '') }, node.name),
        h('p', { className: 'oid-detail-rank', style: { color: C.muted } },
          (RANK_LABEL[node.rank] || node.rank) + (node.common ? ' · ' + node.common : '')),
        renderSpecimenPlate(node),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, margin: '0 0 12px' } },
          h('button', { id: 'oid-show-in-tree', type: 'button', className: 'oid-show-in-tree',
            onClick: showSelectedBranch,
            style: { background: C.raised, borderColor: C.controlBorder, color: C.text, margin: 0 }
          }, __alloT('stem.organismid.show_in_tree', 'Go to this branch')),
          h('button', { type: 'button', className: 'oid-show-in-tree',
            onClick: function () {
              var parts = [
                node.name + ', ' + (RANK_LABEL[node.rank] || node.rank) + (node.common ? ', ' + node.common : '') + '.',
                node.tier ? ('Hazard tier: ' + node.tier + ', ' + TIER_LABEL[node.tier] + '.') : '',
                node.rule ? ('Blanket rule: ' + node.rule + '.') : '',
                node.note || ''
              ].filter(Boolean).join(' ');
              speakOidText(ctx, parts);
            },
            style: { background: C.raised, borderColor: C.controlBorder, color: C.text, margin: 0 }
          }, '🔊 ' + __alloT('stem.organismid.listen_detail', 'Listen')),
          node.rank === 'genus' ? h('button', { type: 'button', className: 'oid-show-in-tree',
            onClick: function () { patchState({ relA: node.name, relMode: 'finder' }); selectView('relatives'); focusObservation('oid-rel-b'); },
            style: { background: C.raised, borderColor: C.controlBorder, color: C.text, margin: 0 }
          }, __alloT('stem.organismid.compare', 'Compare with another')) : null
        ),

        node.tier ? h('p', { className: 'oid-detail-tier' },
          h('span', { className: 'oid-badge', style: { color: color, borderColor: color } }, node.tier),
          h('span', { style: { color: C.muted } }, ' ' + TIER_LABEL[node.tier])
        ) : null,

        node.rule ? h('p', { className: 'oid-detail-rule', style: { color: C.muted } },
          h('strong', { style: { color: C.text } }, __alloT('stem.organismid.blanket_rule', 'Blanket rule') + ': '), node.rule) : null,

        node.note ? h('p', { className: 'oid-note', style: { background: C.raised, borderColor: C.border } }, node.note) : null,

        node.ex && node.ex.length ? h('div', { className: 'oid-detail-block' },
          h('h3', null, __alloT('stem.organismid.species_in_genus', 'Species in this genus')),
          h('ul', { className: 'oid-species-list' }, node.ex.map(function (pair) {
            return h('li', { key: pair[0] },
              h('span', { className: 'is-latin' }, pair[0]),
              h('span', { style: { color: C.muted } }, ' — ' + pair[1]));
          }))
        ) : null,

        siblings.length ? h('div', { className: 'oid-detail-block' },
          h('h3', null, __alloT('stem.organismid.confused_with', 'Confused with')),
          h('ul', { className: 'oid-species-list' }, siblings.map(function (sib) {
            return h('li', { key: sib.name },
              h('button', {
                type: 'button', className: 'oid-link',
                style: { color: C.accent },
                onClick: function () { selectNode(sib.name); focusObservation('oid-detail-heading'); }
              }, sib.name),
              sib.common ? h('span', { style: { color: C.muted } }, ' — ' + sib.common) : null);
          }))
        ) : null,

        h('div', { className: 'oid-detail-block' },
          h('h3', null, __alloT('stem.organismid.where_it_sits', 'Where it sits')),
          h('ol', { className: 'oid-lineage' }, chain.map(function (step, i) {
            var isLast = i === chain.length - 1;
            return h('li', { key: step.name, style: { color: isLast ? C.text : C.muted } },
              h('span', { className: 'oid-lineage-rank' }, RANK_LABEL[step.rank] || step.rank),
              isLast || !step.drawn
                ? h('span', { className: 'oid-lineage-name' }, step.name + (step.drawn ? '' : ' *'))
                : h('button', {
                    type: 'button', className: 'oid-link oid-lineage-name',
                    style: { color: C.accent },
                    onClick: function () { selectNode(step.name); focusObservation('oid-detail-heading'); }
                  }, step.name)
            );
          })),
          hidesRanks ? h('p', { className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.not_drawn', '* A GBIF rank this tree does not draw as a branch')) : null
        )
      );
    }

    function renderCompareSection() {
      var options = comparableTaxaList();
      var compareA = NODE_BY_NAME[d.compareA] ? d.compareA : 'Agaricus';
      var compareB = NODE_BY_NAME[d.compareB] ? d.compareB : 'Amanita';
      var cmp = compareTaxaLineage(compareA, compareB);
      var relBadge = cmp.relationKind === 'close'
        ? 'Close relatives (narrow divergence)'
        : cmp.relationKind === 'moderate'
          ? 'Mid-tree divergence'
          : cmp.relationKind === 'distant'
            ? 'Distant kingdoms (convergent lookalike risk)'
            : cmp.relationKind === 'same'
              ? 'Identical taxon'
              : 'Direct ancestor-descendant branch';

      return h('section', {
        'data-organism-compare-lab': 'true',
        'aria-labelledby': 'oid-compare-heading',
        className: 'oid-compare-card',
        style: { marginTop: 18, padding: 15, borderRadius: 12, background: C.panel, border: (contrast ? '2px solid ' : '1px solid ') + C.border, color: C.text }
      },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 } },
          h('div', null,
            h('h2', { id: 'oid-compare-heading', style: { margin: '0 0 3px', fontSize: 16, fontWeight: 800, color: C.text } },
              'Compare Two Taxa & Common Ancestor'),
            h('p', { style: { margin: 0, fontSize: 12.5, color: C.muted, lineHeight: 1.45 } },
              'Trace two organisms back to their lowest common ancestor to see exactly which rank separates an edible lookalike from a deadly twin.')
          ),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
            h('button', {
              type: 'button',
              className: 'oid-filter-chip',
              onClick: function () { speakOidText(ctx, cmp.summary); },
              style: { background: C.raised, borderColor: C.controlBorder, color: C.text, minHeight: 40 }
            }, '🔊 ' + __alloT('stem.organismid.listen_detail', 'Listen')),
            h('button', {
              type: 'button',
              className: 'oid-filter-chip oid-no-print',
              onClick: function () { try { if (typeof window !== 'undefined' && typeof window.print === 'function') window.print(); } catch (_) {} },
              style: { background: C.raised, borderColor: C.controlBorder, color: C.text, minHeight: 40 }
            }, '🖨️ Print guide')
          )
        ),
        h('div', { className: 'oid-filter-bar oid-no-print', style: { marginBottom: 10 } },
          COMPARE_PRESETS.map(function (pr) {
            var active = compareA === pr.a && compareB === pr.b;
            return h('button', {
              key: pr.id,
              type: 'button',
              'data-oid-compare-preset': pr.id,
              'aria-pressed': active ? 'true' : 'false',
              className: 'oid-filter-chip',
              onClick: function () {
                patchState({ compareA: pr.a, compareB: pr.b, compareCount: (Number(d.compareCount) || 0) + 1 },
                  'Comparing ' + pr.a + ' and ' + pr.b + '. ' + compareTaxaLineage(pr.a, pr.b).summary);
              },
              style: {
                background: active ? C.accent : C.raised,
                borderColor: active ? C.accent : C.border,
                color: active ? C.accentText : C.text,
                minHeight: 40
              }
            }, pr.label);
          })
        ),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, marginBottom: 12 } },
          h('div', null,
            h('label', { htmlFor: 'oid-compare-a', style: { display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: C.text } }, 'Taxon A'),
            h('select', {
              id: 'oid-compare-a',
              value: compareA,
              onChange: function (e) {
                var nextA = e.target.value;
                patchState({ compareA: nextA, compareCount: (Number(d.compareCount) || 0) + 1 },
                  'Taxon A set to ' + nextA + '. ' + compareTaxaLineage(nextA, compareB).summary);
              },
              style: { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, background: C.raised, color: C.text, border: '1px solid ' + C.controlBorder }
            }, options.map(function (n) {
              return h('option', { key: n.name, value: n.name }, n.name + (n.common ? ' — ' + n.common : ''));
            }))
          ),
          h('div', null,
            h('label', { htmlFor: 'oid-compare-b', style: { display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4, color: C.text } }, 'Taxon B'),
            h('select', {
              id: 'oid-compare-b',
              value: compareB,
              onChange: function (e) {
                var nextB = e.target.value;
                patchState({ compareB: nextB, compareCount: (Number(d.compareCount) || 0) + 1 },
                  'Taxon B set to ' + nextB + '. ' + compareTaxaLineage(compareA, nextB).summary);
              },
              style: { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, background: C.raised, color: C.text, border: '1px solid ' + C.controlBorder }
            }, options.map(function (n) {
              return h('option', { key: n.name, value: n.name }, n.name + (n.common ? ' — ' + n.common : ''));
            }))
          )
        ),
        cmp.valid ? h('div', { 'data-oid-compare-result': 'true' },
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8, marginBottom: 10, fontSize: 12.5 } },
            h('div', { style: { padding: '8px 10px', borderRadius: 8, background: C.raised, border: '1px solid ' + C.border } },
              h('div', { style: { fontSize: 11, fontWeight: 700, color: C.muted } }, 'Lowest Common Ancestor'),
              h('div', { style: { fontWeight: 800, color: C.text } }, cmp.lca.name + ' (' + (RANK_LABEL[cmp.lca.rank] || cmp.lca.rank) + ')')),
            h('div', { style: { padding: '8px 10px', borderRadius: 8, background: C.raised, border: '1px solid ' + C.border } },
              h('div', { style: { fontSize: 11, fontWeight: 700, color: C.muted } }, 'Divergence Split'),
              h('div', { style: { fontWeight: 800, color: C.text } },
                cmp.branchA && cmp.branchB
                  ? ((RANK_LABEL[cmp.divergenceRank] || cmp.divergenceRank) + ': ' + cmp.branchA.name + ' vs. ' + cmp.branchB.name)
                  : relBadge)),
            h('div', { style: { padding: '8px 10px', borderRadius: 8, background: C.raised, border: '1px solid ' + C.border } },
              h('div', { style: { fontSize: 11, fontWeight: 700, color: C.muted } }, 'Shared Ranks'),
              h('div', { style: { fontWeight: 800, color: C.text } }, cmp.sharedDepth + ' shared · ' + relBadge))
          ),
          h('p', { style: { margin: '0 0 10px', fontSize: 13, lineHeight: 1.5, color: C.text } }, cmp.summary),
          cmp.lookalikeEdge ? h('p', {
            style: { margin: '0 0 10px', padding: '9px 11px', borderRadius: 8, background: C.raised, border: '1px solid ' + tierColor(cmp.lookalikeEdge.tier), borderLeftWidth: 4, fontSize: 12.5, color: C.text }
          },
            h('strong', { style: { color: tierColor(cmp.lookalikeEdge.tier) } }, cmp.lookalikeEdge.tier + ' Lookalike Pair: '),
            cmp.lookalikeEdge.tell) : null,
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 } },
            [
              { key: 'a', label: cmp.nodeA.name, tier: cmp.nodeA.tier, chain: cmp.lineageA },
              { key: 'b', label: cmp.nodeB.name, tier: cmp.nodeB.tier, chain: cmp.lineageB }
            ].map(function (side) {
              return h('div', {
                key: side.key,
                style: { padding: 10, borderRadius: 8, background: C.raised, border: '1px solid ' + C.border }
              },
                h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 6 } },
                  h('strong', { className: 'is-latin', style: { fontSize: 13.5, color: C.text } }, side.label),
                  side.tier ? h('span', { className: 'oid-badge', style: { color: tierColor(side.tier), borderColor: tierColor(side.tier) } }, side.tier) : null
                ),
                h('ol', { className: 'oid-lineage', style: { margin: 0 } }, side.chain.map(function (step, idx) {
                  var isShared = idx < cmp.sharedDepth;
                  return h('li', { key: step.name, style: { color: isShared ? C.accent : C.text, fontWeight: isShared ? 700 : 500 } },
                    h('span', { className: 'oid-lineage-rank' }, RANK_LABEL[step.rank] || step.rank),
                    h('span', { className: 'oid-lineage-name' }, step.name + (isShared ? ' ✓' : '')));
                }))
              );
            })
          )
        ) : null
      );
    }

    function renderTreeView() {
      return h('div', { className: 'oid-view' },
        h('details', { 'data-oid-legend-details': 'true', className: 'oid-tree-guide', style: { margin: '0 0 10px' } },
          h('summary', { style: { cursor: 'pointer', fontSize: 12, fontWeight: 700, color: C.muted, listStylePosition: 'inside', minHeight: 36, display: 'list-item', padding: '6px 2px' } },
            __alloT('stem.organismid.aria_legend', 'Hazard tier legend')),
          h('p', { className: 'oid-intro', style: { color: C.muted, marginTop: 6 } },
            __alloT('stem.organismid.tree_intro', 'Walk the ranked tree. Coloured dots mark where a hazard rule attaches — notice how often a deadly branch sits one rank away from an edible one.')),
          h('ul', { className: 'oid-legend', style: { margin: '6px 0 8px' }, 'aria-label': __alloT('stem.organismid.aria_legend', 'Hazard tier legend') }, TIER_ORDER.map(function (tier) {
            return h('li', { key: tier },
              h('span', { className: 'oid-swatch', style: { background: tierColor(tier) }, 'aria-hidden': 'true' }),
              h('span', { style: { color: C.muted } }, tier + ' · ' + TIER_LABEL[tier]));
          })),
          h('p', { id: 'oid-tree-help', className: 'oid-tree-help', style: { color: C.muted, marginBottom: 4 } },
            __alloT('stem.organismid.tree_keyboard_help', 'Use Up and Down to move, Right to expand, and Left to collapse or go back. Enter or Space shows details. Home and End move to the first and last visible branch.'))
        ),
        renderTreeTools(),
        h('div', { className: 'oid-explorer' },
          h('div', { className: 'oid-treewrap' },
            h('ul', { className: 'oid-tree', role: 'tree', 'aria-label': __alloT('stem.organismid.aria_tree', 'Tree of life'), 'aria-describedby': 'oid-tree-help' }, renderTreeNode(TREE, 0, 1, 1))
          ),
          renderDetail()
        ),
        renderCompareSection(),
        h('details', { 'data-oid-question-math': 'true', className: 'oid-tree-guide', style: { margin: '14px 0 0' } },
          h('summary', { className: 'oid-summary', style: { color: C.text } }, __alloT('stem.organismid.em_fold', 'For older students: the math of a good question')),
          h('div', { className: 'oid-row' }, button(__alloT('stem.organismid.em_play', 'Try it first: Mystery hunt'), function () { patchState({ keyMode: 'hunt' }); selectView('keys'); focusObservation('oid-view-panel'); })),
          h(OrganismIdEntropyCanvas, {
          React: React,
          t: __alloT,
          isDark: dark,
          isContrast: contrast,
          theme: (ctx && ctx.theme) || (contrast ? 'contrast' : (dark ? 'dark' : 'light')),
          reduceMotion: !!(ctx && ctx.reduceMotion),
          announceToSR: ctx && ctx.announceToSR
        }))
      );
    }

    function renderLegend() {
      return h('details', { 'data-oid-legend-details': 'true', style: { margin: '0 0 14px' } },
        h('summary', { style: { cursor: 'pointer', fontSize: 11, fontWeight: 700, color: C.muted, listStylePosition: 'outside' } },
          __alloT('stem.organismid.aria_legend', 'Hazard tier legend')),
        h('ul', { className: 'oid-legend', style: { margin: '6px 0 0' }, 'aria-label': __alloT('stem.organismid.aria_legend', 'Hazard tier legend') }, TIER_ORDER.map(function (tier) {
          return h('li', { key: tier },
            h('span', { className: 'oid-swatch', style: { background: tierColor(tier) }, 'aria-hidden': 'true' }),
            h('span', { style: { color: C.muted } }, tier + ' · ' + TIER_LABEL[tier]));
        })));
    }

    // ── Hazard tiers view ───────────────────────────────────────────────────
    function renderGroupsView() {
      return h('div', { className: 'oid-view' },
        h('p', { className: 'oid-intro', style: { color: C.muted } },
          __alloT('stem.organismid.groups_intro', 'The same organisms, sorted by what a mistake costs rather than by ancestry. A warning fires on the stakes of being wrong, never on how confident an identification feels.')),
        h('div', { className: 'oid-catgrid' }, TIER_ORDER.map(function (tier) {
          var members = tieredNodes(tier);
          if (!members.length) return null;
          var color = tierColor(tier);
          return h('section', {
            key: tier, className: 'oid-catblock',
            style: { background: C.panel, borderColor: C.border, borderLeftColor: color, color: C.text }
          },
            h('h2', null,
              h('span', { className: 'oid-badge', style: { color: color, borderColor: color } }, tier),
              h('span', null, TIER_LABEL[tier])),
            h('p', { className: 'oid-cat-desc', style: { color: C.muted } }, TIER_BLURB[tier]),
            h('ul', { className: 'oid-chips' }, members.map(function (node) {
              return h('li', { key: node.name },
                h('button', {
                  type: 'button', className: 'oid-chip',
                  style: { background: C.raised, borderColor: C.border, color: C.text },
                  onClick: function () { showTaxon(node.name); }
                },
                  h('span', { className: node.rank === 'genus' ? 'is-latin' : '' }, node.name),
                  node.common ? h('span', { style: { color: C.muted } }, ' · ' + node.common) : null));
            }))
          );
        }))
      );
    }

    // ── Lookalikes view ─────────────────────────────────────────────────────
    function renderLookalikesView() {
      var tierFilter = d.lookalikeTierFilter || 'ALL';
      var shownEdges = tierFilter === 'ALL' ? EDGES : EDGES.filter(function (e) { return e.tier === tierFilter; });
      return h('div', { className: 'oid-view' },
        h('p', { className: 'oid-intro', style: { color: C.muted } },
          __alloT('stem.organismid.lookalikes_intro', 'Pairs that fool people. Read the tell, then find both in the tree — several of these pairs are not even close relatives, which is the whole lesson.')),
        h('div', { className: 'oid-filter-bar', role: 'group', 'aria-label': __alloT('stem.organismid.filter_lookalikes', 'Filter lookalike pairs by hazard tier') },
          ['ALL', 'DEADLY', 'CONTACT', 'MILD', 'INFO'].map(function (tierKey) {
            var active = tierFilter === tierKey;
            var count = tierKey === 'ALL' ? EDGES.length : EDGES.filter(function (e) { return e.tier === tierKey; }).length;
            var tCol = tierKey === 'ALL' ? C.accent : tierColor(tierKey);
            return h('button', {
              key: tierKey, type: 'button', className: 'oid-filter-chip',
              'aria-pressed': active ? 'true' : 'false',
              onClick: function () { patchState({ lookalikeTierFilter: tierKey }, (tierKey === 'ALL' ? 'All' : tierKey) + ' lookalike pairs shown'); },
              style: {
                background: active ? C.raised : C.panel,
                borderColor: active ? tCol : C.border,
                color: active ? C.text : C.muted
              }
            }, (tierKey === 'ALL' ? __alloT('stem.organismid.filter_all', 'All pairs') : tierKey) + ' (' + count + ')');
          })
        ),
        h('ul', { className: 'oid-edges' }, shownEdges.map(function (edge, i) {
          var color = tierColor(edge.tier);
          return h('li', {
            key: edge.safe[0] + '-' + i, className: 'oid-edge',
            style: { background: C.panel, borderColor: C.border, borderTopColor: color, color: C.text }
          },
            h('div', { className: 'oid-edge-viz-wrap' }, renderLookalikeDiagram(edge)),
            h('div', { className: 'oid-edge-side' },
              h('span', { className: 'oid-edge-label', style: { color: C.muted } }, __alloT('stem.organismid.often_taken_for', 'Often taken for')),
              h('span', { className: 'oid-edge-common' }, edge.safe[0]),
              h('span', { className: 'oid-edge-latin is-latin', style: { color: C.muted } }, edge.safe[1])),
            h('div', { className: 'oid-edge-vs', style: { color: C.muted } },
              h('span', { className: 'oid-edge-arrow', style: { color: color } }, '⇄'),
              h('span', null, edge.tier)),
            h('div', { className: 'oid-edge-side' },
              h('span', { className: 'oid-edge-label', style: { color: C.muted } }, __alloT('stem.organismid.but_may_actually_be', 'But may actually be')),
              h('span', { className: 'oid-edge-common', style: { color: color } }, edge.danger[0]),
              h('span', { className: 'oid-edge-latin is-latin', style: { color: C.muted } }, edge.danger[1])),
            h('p', { className: 'oid-edge-tell', style: { color: C.muted, borderColor: C.border } },
              h('strong', { style: { color: C.text } }, 'Tell: '), edge.tell)
          );
        }))
      );
    }

    // ── Taxonomy 101 view ───────────────────────────────────────────────────
    function renderLearnView() {
      return h('div', { className: 'oid-view' },
        h('p', { className: 'oid-intro', style: { color: C.muted } },
          __alloT('stem.organismid.learn_intro_six', 'Six ideas about classification that are easy to get wrong.')),
        h('div', { className: 'oid-explain' }, EXPLAIN.map(function (section, i) {
          var isOpen = openSection === i;
          return h('section', {
            key: section.title, className: 'oid-expcard',
            style: { background: C.panel, borderColor: C.border, color: C.text }
          },
            h('h2', { className: 'oid-exp-heading' },
              h('button', {
                id: 'oid-lesson-toggle-' + i, type: 'button', className: 'oid-exp-head',
                'aria-expanded': isOpen,
                'aria-controls': 'oid-lesson-panel-' + i,
                onClick: function () {
                  patchState(function (current) {
                    var read = Object.assign({}, plainObject(current.readSections));
                    read[i] = true;
                    return { openSection: isOpen ? -1 : i, readSections: read };
                  }, isOpen ? 'Section collapsed' : section.title + ' expanded');
                }
              },
                h('span', { className: 'oid-exp-index', style: { color: C.accent } }, '0' + (i + 1)),
                h('span', { className: 'oid-exp-title' }, section.title),
                h('span', { className: 'oid-exp-toggle', style: { color: C.muted }, 'aria-hidden': 'true' }, isOpen ? '−' : '+'))),
            h('div', { id: 'oid-lesson-panel-' + i, className: 'oid-exp-body', role: 'region',
              'aria-labelledby': 'oid-lesson-toggle-' + i, hidden: !isOpen }, isOpen ? section.blocks.map(function (block, bi) {
              if (block.kind === 'callout') {
                return h('p', {
                  key: bi, className: 'oid-callout',
                  style: { background: C.raised, borderColor: C.accent, color: C.text }
                }, richText(h, block.text, 'c' + i + '-' + bi));
              }
              return h('p', { key: bi, style: { color: C.muted } }, richText(h, block.text, 'p' + i + '-' + bi));
            }) : null)
          );
        })),
        h('div', { className: 'oid-ladder-card', style: { background: C.panel, borderColor: C.border, color: C.text } },
          h('h2', null, __alloT('stem.organismid.ladder_title', 'The seven ranks, narrowing')),
          h('ol', { className: 'oid-ladder' }, RANK_LADDER.map(function (rank, i) {
            var width = 100 - (i * 12);
            return h('li', { key: rank },
              h('span', {
                className: 'oid-ladder-bar',
                style: { width: width + '%', background: C.accent, opacity: 0.25 + (i * 0.1) },
                'aria-hidden': 'true'
              }),
              h('span', { className: 'oid-ladder-label' }, RANK_LABEL[rank]));
          })),
          h('p', { style: { color: C.muted } },
            __alloT('stem.organismid.ladder_note', 'An honest identification narrows as it descends: confident at kingdom, hedged at species. A tool that reports the same confidence at every rank is not telling you the truth.'))
        )
      );
    }

    // ── Photo ID view (dark until expert review clears) ──────────────────────
    function renderPhotoView() {
      if (PHOTO_ID_ENABLED) {
        return h('div', { className: 'oid-view' },
          h('p', { className: 'oid-intro', style: { color: C.muted } },
            'Photo identification is enabled. Bundle the engine from dev-tools/organism-id-engine/ to render this view.'));
      }
      return h('div', { className: 'oid-view' },
        h('div', {
          className: 'oid-pending',
          style: { background: C.panel, borderColor: C.border, borderLeftColor: C.CONTACT, color: C.text }
        },
          h('h2', null, __alloT('stem.organismid.photo_pending_title', 'Photo identification is not switched on yet')),
          h('p', { style: { color: C.muted } },
            __alloT('stem.organismid.photo_pending_body', 'The identification engine is built and tested: a photograph goes in, and a ranked list of candidates comes back with a confidence ladder, verified GBIF and Wikipedia links, and warnings that fire on how bad a mistake would be rather than on how sure the model feels.')),
          h('p', { style: { color: C.muted } },
            __alloT('stem.organismid.photo_pending_why', 'It stays off because its deadly-organism warnings have not been reviewed by a mycologist or naturalist. Copy that tells a child which mushroom will kill them has to be signed off by a person who knows, not shipped because the code passes its tests.')),
          h('ul', { className: 'oid-pending-list' },
            h('li', null, __alloT('stem.organismid.photo_pending_1', 'Built and passing: 46 tests, offline safety fallback, EXIF and GPS scrubbing before any image leaves the device.')),
            h('li', null, __alloT('stem.organismid.photo_pending_2', 'Blocked on: expert sign-off for 24 deadly and 8 contact-hazard entries.')),
            h('li', null, __alloT('stem.organismid.photo_pending_3', 'Meanwhile: everything in this tool teaches the reasoning the photo path depends on.'))
          )
        )
      );
    }


    function renderObservationView() {
      var example=OBSERVATION_EXAMPLES.find(function(e){return e.id===d.observationExample;})||OBSERVATION_EXAMPLES[1];
      var route=example.id==='field'?{path:[],result:'Unclassified field observation',question:null}:observationRoute(d.observationAnswers),journal=observationJournal(d.observationJournal);
      var reviewKey=JSON.stringify([example.id,route.path.map(function(step){return step.answer;})]);
      var reviewVisible=d.observationReviewKey===reviewKey;
      var evidenceReview=observationEvidenceReview(example.id,route.path.map(function(step){return step.answer;}));
      var box={background:C.panel,color:C.text,border:'1px solid '+C.border,borderRadius:10,padding:14,marginBottom:12};
      var inputStyle={width:'100%',boxSizing:'border-box',display:'block',background:C.raised,color:C.text,border:'1px solid '+C.controlBorder,borderRadius:6,padding:10};
      var errors=d.observationErrors||{};
      var requiredLabel=__alloT('stem.organismid.observation_required','(required)');
      var noteError=__alloT('stem.organismid.observation_note_error','Write an observation before saving.');
      var reasonError=__alloT('stem.organismid.observation_reason_error','Describe what changed before saving a revision.');
      function action(label,fn,disabled){return h('button',{type:'button',onClick:fn,disabled:!!disabled,style:{padding:'10px 14px',minHeight:44,margin:'4px 6px 4px 0',background:C.raised,color:C.text,border:'1px solid '+C.border,borderRadius:7}},label);}
      function exportObservations(rows,filename){
        var url=URL.createObjectURL(new Blob([observationMarkdown(rows)],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a');
        a.href=url;a.download=filename;var okD=false;try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?1000:0);}
      }
      function saveObservation(){
        if(journal.length>=60){patchState({observationNotice:'The journal has 60 entries. Export a copy, then remove an entry before saving. Your draft is still here.'});focusObservation('oid-observation-notice');return;}
        var invalid={note:!String(d.observationNote||'').trim(),reason:!!d.observationPreviousId&&!String(d.observationReason||'').trim()};
        if(invalid.note||invalid.reason){
          patchState({observationErrors:invalid,observationNotice:''});
          focusObservation(invalid.note?'oid-observation-note':'oid-observation-reason');
          return;
        }
        var now=new Date().toISOString();
        var row={exampleId:example.id,context:d.observationContext||'',nextEvidence:d.observationNextEvidence||'',reviewed:reviewVisible,id:now+'-'+Math.random().toString(36).slice(2,9),date:now,subject:example.id==='field'?String(d.observationSubject||'Field observation').slice(0,100):example.name,note:String(d.observationNote).trim(),claim:route.result||'Key unfinished',path:route.path,previousId:d.observationPreviousId||'',reason:d.observationReason||''};
        patchState({observationJournal:observationJournal(journal.concat([row])),observationPreviousId:'',observationReason:'',observationNote:'',observationNextEvidence:'',observationErrors:{},observationNotice:'Observation saved in this project. Export a copy for your field notebook.'});
      }
      return h('div',{'data-taxonomy-observation':true,style:{maxWidth:1000,minWidth:0,margin:'auto',padding:16,overflowWrap:'anywhere'}},
        h('section',{style:box},
          h('h2',null,'Observe before naming'),
          h('p',null,'Practice a branching key on six teaching examples. Each answer must come from the description. The key groups these examples; it cannot identify a wild organism. Choose “Not sure” when evidence is missing.'),
          h('label',{htmlFor:'oid-observation-example'},'Teaching example'),
          h('select',{id:'oid-observation-example',value:example.id,style:inputStyle,onChange:function(e){
            var nextExample=OBSERVATION_EXAMPLES.find(function(item){return item.id===e.target.value;})||OBSERVATION_EXAMPLES[1];
            var prompt=nextExample.id==='field'?'Tentative teaching group: Unclassified field observation.':observationRoute([]).question;
            patchState({observationExample:nextExample.id,observationAnswers:[],observationNote:'',observationPreviousId:'',observationReason:'',observationNotice:'',observationErrors:{},observationContext:'',observationNextEvidence:'',observationReviewKey:null},
              __alloT('stem.organismid.observation_example_changed','{example} selected. {prompt}').replace('{example}',nextExample.name).replace('{prompt}',prompt));
          }},
            OBSERVATION_EXAMPLES.map(function(e){return h('option',{key:e.id,value:e.id},e.name);})),
          h('div', { className: 'oid-example-preview', style: { background: C.raised, borderColor: C.border } },
            renderExampleSpecimenSvg(example.id),
            h('div', { style: { flex: '1 1 220px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' } },
              h('p', { id: 'oid-observation-example-evidence', 'data-example-evidence': true, style: { margin: 0 } }, example.evidence),
              action('🔊 ' + __alloT('stem.organismid.listen_example', 'Listen to description'), function () {
                speakOidText(ctx, example.name + '. ' + example.evidence);
              })
            )
          ),
          example.id==='field'?h('label',null,'Observation title',h('input',{type:'text',maxLength:100,value:d.observationSubject||'',style:inputStyle,onChange:function(e){patchState({observationSubject:e.target.value});}})):null,
          renderDichotomousKeySvg(route, example),
          h('ol',null,route.path.map(function(step,i){return h('li',{key:i},step.question+' '+(step.answer==='unsure'?'Not sure':step.answer));})),
          h('section',{id:'oid-observation-step',role:'region',tabIndex:-1,'data-oid-focus':true,
            'aria-labelledby':'oid-observation-step-title','aria-describedby':'oid-observation-example-evidence oid-observation-step-help'},
            h('h3',{id:'oid-observation-step-title','data-key-result':route.question?undefined:true},route.question||('Tentative teaching group: '+route.result+'.')),
            h('p',{id:'oid-observation-step-help'},route.question
              ?__alloT('stem.organismid.observation_answer_help','Choose an answer using the teaching example description.')
              :(route.result==='Unresolved'?'Gather another observation; a missing feature is not evidence that it is absent.':'Check every decision against the example before saving your claim.')),
            route.question?h('div',{role:'group','aria-labelledby':'oid-observation-step-title'},['yes','no','unsure'].map(function(choice){
              return h('button',{key:choice,type:'button',style:{padding:12,minHeight:44,margin:4,background:C.raised,color:C.text,border:'1px solid '+C.border,borderRadius:7},onClick:function(){
                patchState({observationAnswers:(d.observationAnswers||[]).slice(0,route.path.length).concat([choice]),observationReviewKey:null});
                focusObservation('oid-observation-step');
              }},choice==='unsure'?'Not sure':choice==='yes'?'Yes':'No');
            })):null),
          action('Back one decision',function(){patchState({observationAnswers:(d.observationAnswers||[]).slice(0,-1),observationReviewKey:null});focusObservation('oid-observation-step');},!route.path.length),

          action('Restart key',function(){patchState({observationAnswers:[],observationReviewKey:null});focusObservation('oid-observation-step');}),
          example.id!=='field' ? action('Review my evidence',function(){patchState({observationReviewKey:reviewKey});focusObservation('oid-observation-review');},!route.path.length) : null,
          reviewVisible && example.id!=='field' ? h('section',{id:'oid-observation-review',role:'region',tabIndex:-1,'data-oid-focus':true,
            'aria-labelledby':'oid-observation-review-title','aria-describedby':'oid-observation-review-detail','data-observation-evidence-review':evidenceReview.status,style:box},
            h('h3',{id:'oid-observation-review-title'},'Evidence check'),
            h('p',{id:'oid-observation-review-detail'},evidenceReview.detail),
            typeof evidenceReview.decision==='number' ? action('Return to this decision',function(){
              patchState({observationAnswers:(d.observationAnswers||[]).slice(0,evidenceReview.decision),observationReviewKey:null});
              focusObservation('oid-observation-step');
            }) : null
          ) : null,
          h('label',{htmlFor:'oid-observation-context'},'Observation context (optional: habitat, conditions, or lesson setting)'),
          h('input',{id:'oid-observation-context',type:'text',maxLength:300,value:d.observationContext||'',style:inputStyle,onChange:function(e){patchState({observationContext:e.target.value});}}),

          h('label',{htmlFor:'oid-observation-note'},'What did you observe, and what is still uncertain? '+requiredLabel),
          h('textarea',{id:'oid-observation-note',rows:4,maxLength:2000,value:d.observationNote||'',style:inputStyle,'aria-required':'true',
            'aria-invalid':errors.note?'true':undefined,'aria-describedby':errors.note?'oid-observation-note-error':undefined,
            onChange:function(e){patchState({observationNote:e.target.value,observationNotice:'',observationErrors:Object.assign({},errors,{note:!!errors.note&&!e.target.value.trim()})});}}),
          errors.note?h('p',{id:'oid-observation-note-error'},noteError):null,

          h('label',{htmlFor:'oid-next-evidence'},'What evidence would you look for next?'),
          h('textarea',{id:'oid-next-evidence',rows:2,maxLength:700,value:d.observationNextEvidence||'',style:inputStyle,onChange:function(e){patchState({observationNextEvidence:e.target.value});}}),
          d.observationPreviousId?h('div',null,
            h('label',{htmlFor:'oid-observation-reason'},'What changed in this revision? '+requiredLabel),
            h('textarea',{id:'oid-observation-reason',rows:2,maxLength:500,value:d.observationReason||'',style:inputStyle,'aria-required':'true',
              'aria-invalid':errors.reason?'true':undefined,'aria-describedby':errors.reason?'oid-observation-reason-error':undefined,
              onChange:function(e){patchState({observationReason:e.target.value,observationNotice:'',observationErrors:Object.assign({},errors,{reason:!!errors.reason&&!e.target.value.trim()})});}}),
            errors.reason?h('p',{id:'oid-observation-reason-error'},reasonError):null):null,
          action(d.observationPreviousId?'Save observation revision':'Save observation',saveObservation),
          h('p',{id:'oid-observation-notice',role:'status','aria-atomic':'true',tabIndex:-1,'data-oid-focus':true,style:{margin:d.observationNotice?undefined:0}},d.observationNotice||'')),
        h('section',{'data-observation-journal':true,style:box},h('h2',{id:'oid-journal-heading',tabIndex:-1,'data-oid-focus':true,'aria-describedby':'oid-journal-summary'},'Observation journal'),
          h('p',{id:'oid-journal-summary'},journal.length+'/60 entries. '+(journal.length>=60?'Journal full. Export a copy and remove an entry to make room.':'Saving a revision adds an entry and keeps the earlier observation.')),
          h('p',null,'Revisit an entry to refine your evidence. Earlier observations remain beside their revisions. Save the AlloFlow project to retain this journal between sessions.'),
          action('Export observation journal',function(){exportObservations(journal,'taxonomy-observations.md');},!journal.length),
          action('📋 ' + __alloT('stem.organismid.copy_journal', 'Copy observation journal'),function(){
            var md=observationMarkdown(journal);
            var done=function(ok){
              patchState({observationNotice:ok?'Observation journal copied to clipboard.':'Copy unavailable; use Export observation journal instead.'});
            };
            try{
              Promise.resolve((window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(md)).then(function(r){done(r!==false);},function(){done(false);});
            }catch(_){done(false);}
          },!journal.length),
          d.observationRemoved && action('Export removed observation',function(){exportObservations([d.observationRemoved.row],'taxonomy-removed-observation.md');}),
          d.observationRemoved && action('Undo observation removal',function(){
            if(journal.length>=60){patchState({observationNotice:'The journal has 60 entries. Export the removed observation to keep a separate copy; another removal will replace this undo.'});focusObservation('oid-observation-notice');return;}
            var restored=journal.slice(),removed=d.observationRemoved;
            restored.splice(Math.max(0,Math.min(restored.length,removed.index)),0,removed.row);
            patchState({observationJournal:observationJournal(restored),observationRemoved:null,observationNotice:'Observation restored in its original journal position.'});
            focusObservation('oid-journal-heading');
          }),
          journal.length?journal.slice().reverse().map(function(row){
            var previous=journal.find(function(r){return r.id===row.previousId;});
            return h('article',{key:row.id,style:box},h('h3',null,row.subject),h('p',null,row.date),h('p',null,row.note),h('p',null,'Claim: '+row.claim),
              row.context?h('p',null,'Context: '+row.context):null,
              row.nextEvidence?h('p',null,'Next evidence: '+row.nextEvidence):null,
              row.reviewed?h('p',null,'Evidence check at save: '+observationEvidenceReview(row.exampleId,row.path.map(function(step){return step.answer;})).detail):null,
              row.previousId ? h('details',{'data-observation-comparison':true},h('summary',null,'Compare with earlier observation'),
                previous ? (function(){var changes=compareObservations(previous,row);return changes.length?h('ul',null,changes.map(function(change,i){return h('li',{key:i,style:{marginBottom:12,overflowWrap:'anywhere'}},h('strong',null,change.label),h('p',null,'Before: '+change.before),h('p',null,'After: '+change.after));})):h('p',null,'No recorded evidence fields or key decisions changed.');})() : h('p',null,'The earlier entry is not available in this journal.')) : null,

              row.reason?h('p',null,'What changed: '+row.reason):null,
              action('Remove '+row.subject,function(){
                var index=journal.indexOf(row);
                patchState({observationJournal:journal.filter(function(item,i){return i!==index;}),observationRemoved:{row:row,index:index},observationNotice:'Observation removed. Undo is available for the most recent removal.'});
                focusObservation('oid-journal-heading');
              }),
              action('Revisit '+row.subject,function(){var ex=OBSERVATION_EXAMPLES.find(function(e){return e.id===row.exampleId;})||OBSERVATION_EXAMPLES[0];patchState({observationContext:row.context,observationNextEvidence:row.nextEvidence,observationReviewKey:null,observationExample:ex.id,observationSubject:ex.id==='field'?row.subject:'',observationAnswers:row.path.map(function(st){return st.answer;}),observationNote:row.note,observationPreviousId:row.id,observationReason:'',observationErrors:{},observationNotice:'Revise the evidence above, then explain what changed.'});focusObservation('oid-observation-note');}));
          }):h('p',null,'No observations yet. Save your first evidence note above.'))
      );
    }

    // ── Shared bits for the newer views ─────────────────────────────────────
    function award(points, reason) {
      // Two clicks inside one update both see the old state. Pay the first only.
      var now = Date.now();
      if (lastAward.reason === reason && now - lastAward.at < 600) return;
      lastAward = { reason: reason, at: now };
      if (typeof ctx.awardXP === 'function') ctx.awardXP('organismId', points, reason);
    }

    function button(label, onClick, options) {
      var o = options || {};
      return h('button', {
        key: o.key, id: o.id, type: 'button', className: 'oid-btn' + (o.primary ? ' is-primary' : '') + (o.className ? ' ' + o.className : ''),
        onClick: onClick, disabled: !!o.disabled, 'aria-pressed': o.pressed === undefined ? undefined : (o.pressed ? 'true' : 'false'),
        style: {
          background: o.primary ? C.accent : (o.pressed ? C.raised : C.panel),
          color: o.primary ? C.accentText : C.text,
          borderColor: o.pressed || o.primary ? C.accent : C.controlBorder
        }
      }, label);
    }

    function card(props, children) {
      return h.apply(null, ['section', Object.assign({ className: 'oid-card', style: { background: C.panel, borderColor: C.border, color: C.text } }, props || {})].concat(children));
    }

    // Open a living thing in the tree from any other view: unfold its branch, select
    // it, and put focus on the details that just appeared.
    function showTaxon(name) {
      if (!NODE_BY_NAME[name]) return;
      patchState(function (current) {
        var seen = Object.assign({}, plainObject(current.seen));
        seen[name] = true;
        return { activeView: 'tree', selected: name, seen: seen, treeFocus: name, collapsed: openPathTo(current, name) };
      }, fill(__alloT('stem.organismid.opened_in_tree', '{name} opened in the tree'), { name: name }));
      focusObservation('oid-detail-heading');
    }

    // ── Tree tools: search, unfold, fold ────────────────────────────────────
    function renderTreeTools() {
      var query = typeof d.treeQuery === 'string' ? d.treeQuery.slice(0, 60) : '';
      var ranks = rankWords(__alloT);
      var matches = searchTaxa(query);
      var shown = matches.slice(0, 8);
      var status = query.trim().length < 2 ? ''
        : !matches.length ? __alloT('stem.organismid.search_none', 'No matches in this tree. Try a common name like whale, or a scientific name like Canis.')
        : fill(__alloT('stem.organismid.search_count', 'Showing {shown} of {count} matches'), { shown: shown.length, count: matches.length });
      return h('div', { className: 'oid-tools' },
        h('div', { className: 'oid-search' },
          h('label', { htmlFor: 'oid-search' }, __alloT('stem.organismid.search_label', 'Find a living thing or a group')),
          h('input', {
            id: 'oid-search', type: 'search', autoComplete: 'off', maxLength: 60, value: query, 'aria-describedby': 'oid-search-status',
            onChange: function (event) { patchState({ treeQuery: event.target.value }); },
            style: { background: C.raised, color: C.text, borderColor: C.controlBorder }
          }),
          h('p', { id: 'oid-search-status', role: 'status', className: 'oid-small', style: { color: C.muted } }, status),
          shown.length ? h('ul', { className: 'oid-results' }, shown.map(function (node) {
            return h('li', { key: node.name }, h('button', {
              type: 'button', className: 'oid-result', style: { background: C.panel, borderColor: C.border, color: C.text },
              onClick: function () { patchState({ treeQuery: '' }); showTaxon(node.name); }
            },
              h('span', { className: node.rank === 'genus' ? 'is-latin' : '' }, node.name),
              h('span', { style: { color: C.muted } }, (node.common ? node.common + ' · ' : '') + ranks[node.rank])));
          })) : null
        ),
        h('div', { className: 'oid-row' },
          button(__alloT('stem.organismid.unfold_all', 'Unfold every branch'), function () {
            patchState({ collapsed: {} }, __alloT('stem.organismid.unfolded', 'Every branch unfolded'));
          }),
          button(__alloT('stem.organismid.fold_tree', 'Fold the tree'), function () {
            patchState({ collapsed: Object.assign({}, DEFAULT_COLLAPSED) }, __alloT('stem.organismid.folded', 'Tree folded to its main branches'));
          })
        )
      );
    }

    // ── Relatives: shared-group finder and Clade Lab ────────────────────────
    function renderRelativesView() {
      var mode = d.relMode === 'clades' || d.relMode === 'time' ? d.relMode : 'finder';
      return h('div', { className: 'oid-view' },
        h('div', { className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.rel_modes', 'Choose a relatives activity') },
          button(__alloT('stem.organismid.rel_finder', 'Shared group finder'), function () { patchState({ relMode: 'finder' }); }, { pressed: mode === 'finder' }),
          button(__alloT('stem.organismid.rel_clades', 'Clade Lab'), function () { patchState({ relMode: 'clades' }); }, { pressed: mode === 'clades' }),
          button(__alloT('stem.organismid.rel_time', 'Time tree'), function () { patchState({ relMode: 'time' }); }, { pressed: mode === 'time' })
        ),
        mode === 'clades' ? renderCladeLab() : mode === 'time' ? renderTimeView() : renderFinder()
      );
    }

    function pickerGroups() {
      var groups = [];
      var byName = {};
      LEAF_NODES.forEach(function (node) {
        var path = lineageOf(node.name);
        var at = path.length > 3 && path[2].name === 'Animalia' ? 3 : Math.min(2, path.length - 2);
        if (path[at].name === 'Chordata' && path[4] && path[4].rank === 'class') at = 4;
        var name = path[at].name;
        if (!byName[name]) { byName[name] = { name: name, nodes: [] }; groups.push(byName[name]); }
        byName[name].nodes.push(node);
      });
      return groups;
    }

    function renderPicker(id, label, value, onPick) {
      return h('div', { className: 'oid-field' },
        h('label', { htmlFor: id }, label),
        h('select', { id: id, value: value, onChange: function (event) { onPick(event.target.value); }, style: { background: C.raised, color: C.text, borderColor: C.controlBorder } },
          pickerGroups().map(function (group) {
            return h('optgroup', { key: group.name, label: group.name }, group.nodes.map(function (node) {
              return h('option', { key: node.name, value: node.name }, plainName(node));
            }));
          })));
    }

    function renderFinder() {
      var valid = function (name, fallback) { return typeof name === 'string' && NODE_BY_NAME[name] && NODE_BY_NAME[name].rank === 'genus' ? name : fallback; };
      var a = valid(d.relA, 'Tursiops');
      var b = valid(d.relB, 'Carcharodon');
      var ranks = rankWords(__alloT);
      var link = sharedGroup(a, b);
      var pair = RELATIVE_PAIRS.find(function (p) { return (p.a === a && p.b === b) || (p.a === b && p.b === a); });
      function sentence(result) {
        return fill(__alloT('stem.organismid.rel_result', 'The smallest group in this tree that holds both is {group} ({rank}).'), { group: result.group.name, rank: ranks[result.group.rank] });
      }
      function compare(nextA, nextB) {
        patchState(function (current) {
          var seenPairs = Object.assign({}, plainObject(current.relSeen));
          if (nextA !== nextB) seenPairs[[nextA, nextB].sort().join('|')] = true;
          return { relA: nextA, relB: nextB, relSeen: seenPairs };
        }, nextA === nextB ? undefined : sentence(sharedGroup(nextA, nextB)));
      }
      function step(node, shared) {
        return h('li', { key: node.name, className: shared ? 'is-shared' : '', style: { background: shared ? C.raised : C.panel, borderColor: shared ? C.accent : C.border } },
          h('span', { className: node.rank === 'genus' ? 'is-latin' : '' }, (node.icon ? node.icon + ' ' : '') + node.name),
          h('span', { className: 'oid-small', style: { color: C.muted } }, ranks[node.rank] + (node.common ? ' · ' + node.common : '')),
          shared ? h('strong', { className: 'oid-small', style: { color: C.accent } }, __alloT('stem.organismid.rel_shared_tag', 'Shared group')) : null);
      }
      return h('div', null,
        card({ 'aria-labelledby': 'oid-finder-title' }, [
          h('h2', { key: 't', id: 'oid-finder-title' }, __alloT('stem.organismid.finder_title', 'How closely related are they?')),
          h('p', { key: 'p', style: { color: C.muted } }, __alloT('stem.organismid.finder_intro', 'Guess first, then choose two living things. A small shared group means close relatives. A big one means distant relatives.')),
          h('div', { key: 'f', className: 'oid-fields' },
            renderPicker('oid-rel-a', __alloT('stem.organismid.rel_first', 'First living thing'), a, function (name) { compare(name, b); }),
            renderPicker('oid-rel-b', __alloT('stem.organismid.rel_second', 'Second living thing'), b, function (name) { compare(a, name); })),
          h('h3', { key: 'h', id: 'oid-pairs-title' }, __alloT('stem.organismid.rel_pairs', 'Pairs worth a guess')),
          h('div', { key: 'b', className: 'oid-row', role: 'group', 'aria-labelledby': 'oid-pairs-title' }, RELATIVE_PAIRS.map(function (p) {
            return button(p.label, function () { compare(p.a, p.b); }, { key: p.id, pressed: pair === p });
          }))
        ]),
        a === b ? h('p', { className: 'oid-callout', style: { background: C.raised, borderColor: C.accent } }, __alloT('stem.organismid.rel_same', 'Those are the same living thing. Choose two different ones.'))
        : card({ 'aria-labelledby': 'oid-rel-result', 'data-shared-group': link.group.name }, [
          h('h2', { key: 't', id: 'oid-rel-result' }, sentence(link)),
          pair ? h('p', { key: 's', className: 'oid-callout', style: { background: C.raised, borderColor: C.accent } }, pair.story) : null,
          h('div', { key: 'd', className: 'oid-split', style: { '--oid-line': C.controlBorder } },
            h('ol', { className: 'oid-trunk', 'aria-label': __alloT('stem.organismid.rel_trunk', 'Groups they share, biggest first') }, link.trunk.map(function (node) { return step(node, node === link.group); })),
            h('div', { className: 'oid-fork' }, [[a, link.branchA], [b, link.branchB]].map(function (side) {
              return h('ol', { key: side[0], className: 'oid-branch', 'aria-label': fill(__alloT('stem.organismid.rel_branch', 'Groups only {name} belongs to'), { name: side[0] }) }, side[1].map(function (node) { return step(node, false); }));
            }))),
          h('div', { key: 'o', className: 'oid-row' }, [a, b].map(function (name) {
            return button(fill(__alloT('stem.organismid.open_taxon', 'Open {name} in the tree'), { name: name }), function () { showTaxon(name); }, { key: name });
          })),
          h('p', { key: 'n', className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.rel_note', 'A ranked tree leaves out many groups that sit between the ranks. Clade Lab drops the ranks and draws the forks.'))
        ])
      );
    }

    // One drawing, two uses: the lab passes onBranch, practice questions do not.
    function renderCladogram(chosen, result, onBranch) {
      var ROW = 34;
      var xOf = function (node) { return node.kids ? 4 + node.depth * 9.2 : 100; };
      var yOf = function (node) { return (node.row + 0.5) * ROW; };
      var parts = [];
      var ancestor = result && result.ancestor && result.ancestor.kids ? result.ancestor : null;
      CLADE_NODES.forEach(function (node) {
        var x = xOf(node);
        node.kids.forEach(function (kid) {
          var full = kid.tips.every(function (id) { return chosen.indexOf(id) !== -1; });
          var leftOut = ancestor && !full && kid.tips.every(function (id) { return result.missing.indexOf(id) !== -1; });
          parts.push(h('path', {
            key: node.id + '-' + kid.id, d: 'M' + x + ' ' + yOf(node) + ' V' + yOf(kid) + ' H' + xOf(kid), fill: 'none',
            stroke: full ? C.accent : leftOut ? C.DEADLY : C.controlBorder, strokeWidth: full ? 4 : leftOut ? 2.5 : 1.6,
            strokeDasharray: leftOut ? '5 4' : undefined, vectorEffect: 'non-scaling-stroke', strokeLinejoin: 'round'
          }));
        });
      });
      CLADE_NODES.forEach(function (node) {
        var at = 'M' + xOf(node) + ' ' + yOf(node) + ' h0.01';
        var isAncestor = node === ancestor;
        parts.push(h('path', { key: 'dot-' + node.id, d: at, stroke: isAncestor ? C.text : C.controlBorder, strokeWidth: isAncestor ? 15 : 8, strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' }));
        if (onBranch) parts.push(h('path', { key: 'hit-' + node.id, d: at, stroke: 'transparent', strokeWidth: 26, strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke', style: { cursor: 'pointer', pointerEvents: 'stroke' }, onClick: function () { onBranch(node); } }));
      });
      return h('svg', { className: 'oid-clade-svg', viewBox: '0 0 100 ' + CLADE_TIPS.length * ROW, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false', style: { height: CLADE_TIPS.length * ROW } }, parts);
    }

    function renderCladeLab() {
      var words = cladeWords(__alloT);
      var labels = cladeVerdictLabels(__alloT);
      var presetLabels = cladePresetLabels(__alloT);
      var missionTexts = cladeMissionTexts(__alloT);
      var chosen = cladeSelection(Array.isArray(d.cladeTips) ? d.cladeTips : CLADE_PRESETS[0].ids);
      var result = classifyClade(chosen);
      var done = plainObject(d.cladeDone);
      var guess = plainObject(d.cladeGuess);
      var choiceKey = chosen.join('|');
      var guessed = guess.key === choiceKey && Object.prototype.hasOwnProperty.call(labels, guess.kind) ? guess.kind : null;
      var isGroup = chosen.length > 1;
      var always = d.cladeShow === true;
      var revealed = isGroup && (always || !!guessed);

      function choose(ids, announcement) {
        var next = cladeSelection(ids);
        var outcome = classifyClade(next);
        var fresh = CLADE_MISSIONS.filter(function (mission) { return !done[mission.id] && mission.check(outcome); });
        patchState(function (current) {
          var finished = Object.assign({}, plainObject(current.cladeDone));
          fresh.forEach(function (mission) { finished[mission.id] = true; });
          return { cladeTips: next, cladeDone: finished };
        }, fresh.length ? fill(__alloT('stem.organismid.mission_done_say', 'Mission done: {mission}'), { mission: missionTexts[fresh[0].id] }) : announcement);
        fresh.forEach(function (mission) { award(5, missionTexts[mission.id]); });
      }

      return h('div', null,
        card({ 'aria-labelledby': 'oid-clade-title' }, [
          h('h2', { key: 't', id: 'oid-clade-title' }, __alloT('stem.organismid.clade_title', 'Is it a real branch of the tree?')),
          h('p', { key: 'p', style: { color: C.muted } }, __alloT('stem.organismid.clade_intro', 'Biologists want each group to be a complete branch: one ancestor and everyone who came from it. Everyday words like "fish" do not always work that way. Tick animals to make a group, predict what kind it is, then check.')),
          h('div', { key: 'b', className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.clade_presets', 'Try an everyday group') }, CLADE_PRESETS.map(function (preset) {
            return button(presetLabels[preset.id], function () { choose(preset.ids); }, { key: preset.id, pressed: sameSet(preset.ids, chosen) });
          })),
          h('div', { key: 's', className: 'oid-field' },
            h('label', { htmlFor: 'oid-branch-pick' }, __alloT('stem.organismid.branch_pick', 'Or choose a whole branch')),
            h('select', { id: 'oid-branch-pick', value: result.kind === 'clade' && revealed ? result.ancestor.id : '', onChange: function (event) {
              var node = CLADE_NODES.find(function (n) { return n.id === event.target.value; });
              if (node) choose(node.tips);
            }, style: { background: C.raised, color: C.text, borderColor: C.controlBorder } },
              h('option', { value: '' }, __alloT('stem.organismid.branch_pick_none', 'Choose a branch')),
              CLADE_NODES.map(function (node) { return h('option', { key: node.id, value: node.id }, words.branches[node.id][0]); })))
        ]),
        h('div', { className: 'oid-clade-layout' },
          h('fieldset', { className: 'oid-clade-board', style: { background: C.panel, borderColor: C.border, color: C.text } },
            h('legend', null, fill(__alloT('stem.organismid.clade_legend', 'Animals in your group: {count}'), { count: chosen.length })),
            h('div', { className: 'oid-clade-grid' },
              renderCladogram(chosen, revealed ? result : null, function (node) { choose(node.tips); }),
              h('div', null, CLADE_TIPS.map(function (tip) {
                var on = chosen.indexOf(tip.id) !== -1;
                var leftOut = revealed && result.missing.indexOf(tip.id) !== -1;
                return h('label', { key: tip.id, className: 'oid-clade-tip' },
                  h('input', { type: 'checkbox', checked: on, style: { accentColor: C.accent }, onChange: function () {
                    choose(on ? chosen.filter(function (id) { return id !== tip.id; }) : chosen.concat([tip.id]));
                  } }),
                  h('span', { 'aria-hidden': 'true' }, tip.icon),
                  h('span', { style: { fontWeight: on ? 800 : 500 } }, words.tips[tip.id]),
                  leftOut ? h('span', { className: 'oid-small', style: { color: C.DEADLY } }, __alloT('stem.organismid.left_out', 'left out')) : null);
              })))),
          h('div', { className: 'oid-clade-side' },
            card({ id: 'oid-clade-verdict', tabIndex: -1, 'data-oid-focus': true, 'aria-labelledby': 'oid-clade-verdict-title', 'data-verdict': revealed ? result.kind : 'hidden' },
              !isGroup ? [h('h2', { key: 't', id: 'oid-clade-verdict-title' }, __alloT('stem.organismid.verdict_wait', 'Make a group')), h('p', { key: 'p' }, explainClade(result, __alloT))]
              : !revealed ? [
                h('h2', { key: 't', id: 'oid-clade-verdict-title' }, __alloT('stem.organismid.verdict_ask', 'What kind of group is this?')),
                h('div', { key: 'b', className: 'oid-stack' }, ['clade', 'paraphyletic', 'polyphyletic'].map(function (kind) {
                  return button(labels[kind], function () {
                    patchState({ cladeGuess: { key: choiceKey, kind: kind } }, labels[result.kind]);
                    focusObservation('oid-clade-verdict');
                  }, { key: kind });
                }))]
              : [
                h('h2', { key: 't', id: 'oid-clade-verdict-title' }, labels[result.kind]),
                guessed ? h('p', { key: 'g' }, h('strong', null, guessed === result.kind ? __alloT('stem.organismid.guess_right', 'Your prediction was right.') : fill(__alloT('stem.organismid.guess_wrong', 'You predicted: {guess}.'), { guess: labels[guessed] }))) : null,
                h('p', { key: 'w' }, explainClade(result, __alloT)),
                result.missing.length ? button(__alloT('stem.organismid.add_missing', 'Add everyone who was left out'), function () { choose(result.ancestor.tips); focusObservation('oid-clade-verdict'); }, { key: 'm' }) : null
              ]),
            h('label', { className: 'oid-check' },
              h('input', { type: 'checkbox', checked: always, style: { accentColor: C.accent }, onChange: function () { patchState({ cladeShow: !always }); } }),
              __alloT('stem.organismid.always_show', 'Show the answer without a prediction')),
            card({ 'aria-labelledby': 'oid-missions-title' }, [
              h('h2', { key: 't', id: 'oid-missions-title' }, fill(__alloT('stem.organismid.missions_title', 'Missions: {done} of {total}'), { done: CLADE_MISSIONS.filter(function (m) { return done[m.id]; }).length, total: CLADE_MISSIONS.length })),
              h('ul', { key: 'l', className: 'oid-missions' }, CLADE_MISSIONS.map(function (mission) {
                return h('li', { key: mission.id }, h('span', { 'aria-hidden': 'true', style: { color: C.accent } }, done[mission.id] ? '✓' : '○'),
                  h('span', null, missionTexts[mission.id], done[mission.id] ? h('span', { className: 'sr-only' }, ' ' + __alloT('stem.organismid.mission_done', '(done)')) : null));
              }))
            ])
          )
        ),
        h('p', { className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.clade_note', 'Sixteen animals stand in for thousands. Forks follow published DNA studies. Where bats join is still debated.')),
        h('div', { className: 'oid-row' },
          button(__alloT('stem.organismid.ev_open', 'See how evidence builds a tree'), function () { selectView('evidence'); focusObservation('oid-view-panel'); }))
      );
    }

    // ── Open-Citation Time Tree UI ──────────────────────────────────────────
    function timeYears(at) {
      return at === 0 ? __alloT('stem.organismid.time_today', 'Today') : at === 1 ? __alloT('stem.organismid.time_one', '1 million years ago') : fill(__alloT('stem.organismid.time_ago', '{n} million years ago'), { n: at });
    }
    function timeSlider(id, label, at, onMove) {
      return h('div', { className: 'oid-time-slider' },
        h('label', { htmlFor: id }, label, ' ', h('strong', null, timeYears(at))),
        h('input', { id: id, type: 'range', min: 0, max: TIME_SPAN, step: 1, value: TIME_SPAN - at, 'aria-valuetext': timeYears(at), style: { accentColor: C.accent }, onChange: function (event) { onMove(TIME_SPAN - Number(event.target.value)); } }),
        h('div', { className: 'oid-time-ends oid-small', 'aria-hidden': 'true', style: { color: C.muted } }, h('span', null, '← ' + __alloT('stem.organismid.time_older', 'longer ago')), h('span', null, __alloT('stem.organismid.time_newer', 'today') + ' →')));
    }
    function renderTimeTree(words, at, options) {
      var o = options || {};
      var ROW = 30;
      var tall = CLADE_TIPS.length * ROW;
      var xOf = function (age) { return 100 * (1 - age / TIME_SPAN); };
      var yOf = function (node) { return (node.row + 0.5) * ROW; };
      var shared = o.pair && o.pair[0] !== o.pair[1] ? timeShared(o.pair[0], o.pair[1]) : null;
      var parts = [];
      function line(key, dPath, bold, color, dash) { parts.push(h('path', { key: key, d: dPath, fill: 'none', stroke: color, strokeWidth: bold, strokeDasharray: dash, vectorEffect: 'non-scaling-stroke' })); }
      [400, 300, 200, 100].forEach(function (age) { line('grid' + age, 'M' + xOf(age) + ' 0 V' + tall, 1, C.border); });
      CLADE_NODES.concat(CLADE_TIPS).forEach(function (node) {
        var from = node.parent ? timeOf(node.parent) : TIME_SPAN;
        var start = 'M' + xOf(from) + ' ' + (node.parent ? yOf(node.parent) + ' V' + yOf(node) : yOf(node));
        line('later' + node.id, start + ' H' + xOf(timeOf(node)), 1.3, C.controlBorder, '3 3');
        if (from > at) line('then' + node.id, start + ' H' + xOf(Math.max(at, timeOf(node))), 3.5, C.accent);
        if (shared && node !== shared && shared.tips.indexOf(node.tips[0]) !== -1 && node.depth > shared.depth && o.pair.some(function (id) { return node.tips.indexOf(id) !== -1; })) line('pair' + node.id, start + ' H' + xOf(timeOf(node)), 2, C.text);
      });
      CLADE_NODES.forEach(function (node) {
        parts.push(h('path', { key: 'dot' + node.id, d: 'M' + xOf(timeOf(node)) + ' ' + yOf(node) + ' h0.01', stroke: node === shared ? C.text : timeOf(node) > at ? C.accent : C.controlBorder, strokeWidth: node === shared ? 14 : 7, strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' }));
      });
      line('now', 'M' + xOf(at) + ' 0 V' + tall, 2, C.text);
      return h('div', { className: 'oid-time-grid' },
        h('div', { className: 'oid-time-plot' },
          h('svg', { className: 'oid-clade-svg', viewBox: '0 0 100 ' + tall, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false', style: { height: tall } }, parts),
          o.numbers ? timeLines(at).map(function (node, i) {
            var here = o.mark === node.id;
            return h('span', { key: node.id, 'aria-hidden': 'true', className: 'oid-time-spot', style: { left: xOf(at) + '%', top: yOf(node), background: here ? C.accent : C.panel, color: here ? C.accentText : C.text, borderColor: C.text } }, here ? '🦴' : i + 1);
          }) : null),
        h('ul', { className: 'oid-plain-list' }, CLADE_TIPS.map(function (tip) {
          return h('li', { key: tip.id, className: 'oid-time-tip' }, h('span', { 'aria-hidden': 'true' }, tip.icon), h('span', { style: { fontWeight: o.pair && o.pair.indexOf(tip.id) !== -1 ? 800 : 500 } }, words.tips[tip.id]));
        })),
        h('div', { className: 'oid-time-axis oid-small', 'aria-hidden': 'true', style: { color: C.muted } }, [400, 300, 200, 100].map(function (age) { return h('span', { key: age, style: { left: xOf(age) + '%' } }, age); })),
        h('span', { className: 'oid-small', 'aria-hidden': 'true', style: { color: C.muted, paddingLeft: 8 } }, __alloT('stem.organismid.time_unit', 'million years')));
    }
    function renderTimeMachine(words) {
      var valid = function (id, fallback) { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(CLADE_TIP_BY_ID, id) ? id : fallback; };
      var a = valid(d.timeA, 'dog');
      var b = valid(d.timeB, 'whale');
      var at = typeof d.timeAt === 'number' && d.timeAt >= 0 && d.timeAt <= TIME_SPAN ? Math.round(d.timeAt) : 66;
      var shared = a === b ? null : timeShared(a, b);
      var row = shared ? TIME_SPLITS[shared.id] : null;
      var lines = timeLines(at);
      var joined = lines.filter(function (node) { return node.kids; });
      var alone = lines.filter(function (node) { return !node.kids; });
      var names = function (ids) { return ids.map(function (id) { return words.tips[id]; }).join(', '); };
      var events = {
        forest: __alloT('stem.organismid.time_e_forest', 'Oldest known forest'), permian: __alloT('stem.organismid.time_e_permian', 'The biggest extinction'), dinos: __alloT('stem.organismid.time_e_dinos', 'First known dinosaurs'),
        impact: __alloT('stem.organismid.time_e_impact', 'Asteroid hits, most dinosaurs die out'), today: __alloT('stem.organismid.time_today', 'Today')
      };
      function split(x, y) {
        var r = TIME_SPLITS[timeShared(x, y).id];
        return fill(__alloT('stem.organismid.time_split', '{a} and {b}: their lines split about {n} million years ago.'), { a: words.tips[x], b: words.tips[y], n: r[0] });
      }
      function pick(key, id) {
        var patch = {}; patch[key] = id;
        var x = key === 'timeA' ? id : a, y = key === 'timeB' ? id : b;
        patchState(patch, x === y ? undefined : split(x, y));
      }
      function count(n) { return n === 1 ? __alloT('stem.organismid.time_count_one', 'All sixteen were still one line.') : fill(__alloT('stem.organismid.time_count', '{n} separate lines led to the sixteen animals here.'), { n: n }); }
      function picker(id, label, value, key) {
        return h('div', { className: 'oid-field' }, h('label', { htmlFor: id }, label),
          h('select', { id: id, value: value, onChange: function (event) { pick(key, event.target.value); }, style: { background: C.raised, color: C.text, borderColor: C.controlBorder } }, CLADE_TIPS.map(function (tip) { return h('option', { key: tip.id, value: tip.id }, words.tips[tip.id]); })));
      }
      return h('div', null,
        card({ 'aria-labelledby': 'oid-time-pair' }, [
          h('h2', { key: 't', id: 'oid-time-pair' }, __alloT('stem.organismid.time_pair_title', 'When did two animals share an ancestor?')),
          h('div', { key: 'f', className: 'oid-fields' }, picker('oid-time-a', __alloT('stem.organismid.time_first', 'First animal'), a, 'timeA'), picker('oid-time-b', __alloT('stem.organismid.time_second', 'Second animal'), b, 'timeB')),
          shared ? h('p', { key: 'r', 'data-time-split': shared.id, className: 'oid-callout', style: { background: C.raised, borderColor: C.accent, marginTop: 12 } }, h('strong', null, split(a, b)), ' ',
            fill(__alloT('stem.organismid.time_range_open', 'Fossil & phylogenomic calibration ({src}) places it at about {lo} to {hi} million years ago.'), { lo: row[1], hi: row[2], src: row[3] }), ' ',
            __alloT('stem.organismid.time_neither', 'Their last shared ancestor lived then. It was neither of the two: both have changed since.'))
          : h('p', { key: 'r', className: 'oid-callout', style: { background: C.raised, borderColor: C.accent, marginTop: 12 } }, __alloT('stem.organismid.rel_same', 'Those are the same living thing. Choose two different ones.')),
          shared ? button(__alloT('stem.organismid.time_goto', 'Travel to that time'), function () { patchState({ timeAt: row[0] }, timeYears(row[0]) + '. ' + count(timeLines(row[0]).length)); }, { key: 'g', pressed: at === row[0] }) : null
        ]),
        h('div', { className: 'oid-clade-layout' },
          h('section', { className: 'oid-clade-board', 'aria-label': __alloT('stem.organismid.time_board', 'Time tree'), style: { background: C.panel, borderColor: C.border, color: C.text } },
            renderTimeTree(words, at, { pair: [a, b] }),
            timeSlider('oid-time-at', __alloT('stem.organismid.time_at', 'Travel through time:'), at, function (next) { patchState({ timeAt: next }); })),
          h('div', { className: 'oid-clade-side' },
            card({ 'aria-labelledby': 'oid-time-then', 'data-time-lines': lines.length }, [
              h('h2', { key: 't', id: 'oid-time-then' }, timeYears(at)),
              h('p', { key: 'c' }, count(lines.length)),
              joined.length && lines.length > 1 ? h('div', { key: 'j' }, h('h3', null, __alloT('stem.organismid.time_joined', 'Still sharing one line')),
                h('ul', { className: 'oid-facts' }, joined.map(function (node) { return h('li', { key: node.id }, names(node.tips)); }))) : null,
              alone.length ? h('p', { key: 'a' }, h('strong', null, __alloT('stem.organismid.time_alone', 'Already on their own:')), ' ', names(alone.map(function (node) { return node.id; }))) : null,
              h('div', { key: 'e', className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.time_events', 'Jump to a moment') }, TIME_EVENTS.map(function (event) {
                return button(events[event[0]] + (event[1] ? ' (' + event[1] + ')' : ''), function () { patchState({ timeAt: event[1] }, timeYears(event[1]) + '. ' + count(timeLines(event[1]).length)); }, { key: event[0], pressed: at === event[1] });
              }))
            ]),
            h('p', { className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.time_key', 'Thick lines: what had happened by then. Dashed lines: still to come. Many other lines lived too. Most died out, and they are not drawn.')))),
        renderTimeFacts(words));
    }
    function renderTimeFacts(words) {
      var species = Object.keys(TIME_PROTEIN);
      var letters = evWords().names;
      var W = 340, H = 190, X = function (t) { return 34 + t / 1500 * (W - 44); }, Y = function (n) { return H - 26 - n / 40 * (H - 40); };
      var gap = function (from, id) { return evSpots(from, id).length; };
      return h('div', null,
        h('details', null, h('summary', { className: 'oid-summary' }, __alloT('stem.organismid.time_how', 'How can anyone know these dates?')),
          h('ul', { className: 'oid-facts' },
            h('li', null, __alloT('stem.organismid.time_how_1', 'DNA changes a little in every generation. The longer two lines have been apart, the more differences pile up. Scientists call this a molecular clock.')),
            h('li', null, __alloT('stem.organismid.time_how_2', 'The clock has no numbers on it. Fossils in dated rock set it: if a fossil already shows a branch, the split must be older than that rock.')),
            h('li', null, __alloT('stem.organismid.time_how_3', 'The dates are fossil-calibrated estimates from peer-reviewed studies, and a new fossil discovery can refine them.')),
            h('li', null, __alloT('stem.organismid.time_how_4', 'Think of 480 million years as a 100-meter running track. The asteroid hits 14 meters before the finish. Our own species, about 300,000 years old, starts 6 centimeters before the finish.')),
            h('li', null, __alloT('stem.organismid.time_how_5', "No animal on the right side is older than another. The shark's line and your line have been changing for exactly as long.")))),
        h('details', { 'data-time-dates': 'true' }, h('summary', { className: 'oid-summary' }, __alloT('stem.organismid.time_all', 'All fifteen dates')),
          h('ul', { className: 'oid-facts' }, CLADE_NODES.slice().sort(function (x, y) { return timeOf(y) - timeOf(x); }).map(function (node) {
            var r = TIME_SPLITS[node.id];
            return h('li', { key: node.id }, h('strong', null, words.branches[node.id][0] + ': '), fill(__alloT('stem.organismid.time_row_open', '{n} million years ago (range {lo} to {hi}, {src})'), { n: r[0], lo: r[1], hi: r[2], src: r[3] }));
          })),
          h('p', { className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.time_source_open', 'Open-literature fossil & phylogenomic calibrations: Benton et al. (2015) Palaeontologia Electronica; Simoes et al. (2018) Nature; Foley et al. (2023) Science; Parfrey et al. (2011) PNAS; ICS 2024 Chart.'))),
        h('details', { 'data-time-clock': 'true' }, h('summary', { className: 'oid-summary' }, __alloT('stem.organismid.time_clock', 'For older students: does a protein keep time?')),
          h('p', null, fill(__alloT('stem.organismid.time_clock_1', 'Evidence Lab compares one protein, cytochrome c, in ten species. Here is the number of different letters (out of {n}) against the time since the split.'), { n: EV_LENGTH })),
          h('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': __alloT('stem.organismid.time_clock_pic', 'Chart: differences go up with time, but not evenly. The list below has the numbers.'), style: { display: 'block', width: '100%', maxWidth: 520, background: C.raised, borderRadius: 10 } },
            [0, 10, 20, 30, 40].map(function (n) { return h('g', { key: n }, h('path', { d: 'M34 ' + Y(n) + ' H' + (W - 10), stroke: C.border, strokeWidth: 1 }), h('text', { x: 28, y: Y(n) + 4, textAnchor: 'end', fontSize: 11, fill: C.text }, n)); }),
            [0, 500, 1000, 1500].map(function (t) { return h('text', { key: t, x: X(t), y: H - 8, textAnchor: t === 1500 ? 'end' : 'middle', fontSize: 11, fill: C.text }, t); }),
            species.filter(function (id) { return id !== 'horse' && id !== 'monkey'; }).map(function (id) { return h('rect', { key: 'h' + id, x: X(TIME_PROTEIN[id]) - 4.5, y: Y(gap('horse', id)) - 4.5, width: 9, height: 9, fill: C.raised, stroke: C.CONTACT, strokeWidth: 2 }); }),
            species.map(function (id) { return h('circle', { key: id, cx: X(TIME_PROTEIN[id]), cy: Y(gap('human', id)), r: 4.5, fill: C.accent }); })),
          h('p', { className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.time_clock_key', 'Up: different letters. Across: million years since the split. Dots: compared with a human. Open squares: compared with a horse.')),
          h('ul', { className: 'oid-facts' }, species.map(function (id) {
            var values = { name: letters[id], t: TIME_PROTEIN[id], n: gap('human', id), m: gap('horse', id) };
            return h('li', { key: id }, id === 'horse' || id === 'monkey' ? fill(__alloT('stem.organismid.time_clock_row1', '{name}, {t} million years: {n} from the human'), values) : fill(__alloT('stem.organismid.time_clock_row', '{name}, {t} million years: {n} from the human, {m} from the horse'), values));
          })),
          h('p', null, fill(__alloT('stem.organismid.time_clock_2', 'More time, more differences: the clock works, roughly. But look closer. A human and a horse split from a chicken at the same moment, yet the human protein has {x} differences and the horse only {y}. The human line changed faster for a while. After a very long time the count levels off, because the same places change again and again. That is why scientists use many genes, not one.'), { x: gap('human', 'chicken'), y: gap('horse', 'chicken') }))));
    }
    function renderTimeGame(words) {
      var round = timeRound(d.timeGame);
      var branch = function (id) { return words.branches[id][0]; };
      function begin() {
        patchState({ timeGame: { seed: Math.floor(Math.random() * 1000000) + 1, done: [], seen: false }, timePick: 240, timeNo: null }, fill(__alloT('stem.organismid.time_q', 'Split {n} of {total}'), { n: 1, total: TIME_ROUND }));
        focusObservation('oid-time-ask');
      }
      if (!round) {
        return card({ 'aria-labelledby': 'oid-time-ask' }, [
          h('h2', { key: 't', id: 'oid-time-ask', tabIndex: -1, 'data-oid-focus': true }, __alloT('stem.organismid.time_g_title', 'Can you date the tree?')),
          h('p', { key: 'p' }, __alloT('stem.organismid.time_g_intro', 'You get two dates: the oldest split and the youngest one. Estimate five more. Nobody expects exact answers. Use the tree: an ancestor is always older than everyone that came after it.')),
          button(__alloT('stem.organismid.time_g_start', 'Start'), begin, { key: 'b', primary: true })
        ]);
      }
      var showing = round.seen;
      var index = showing ? round.rows.length - 1 : round.rows.length;
      var ask = round.asks[Math.min(index, TIME_ROUND - 1)];
      var range = timeWindow(ask.node, round.known.filter(function (id) { return id !== ask.node.id; }));
      var guess = typeof d.timePick === 'number' && d.timePick >= 0 && d.timePick <= TIME_SPAN ? Math.round(d.timePick) : 240;
      var no = showing ? null : d.timeNo === 'old' || d.timeNo === 'young' ? d.timeNo : null;
      var row = showing ? round.rows[index] : null;
      var facts = TIME_SPLITS[ask.node.id];
      var before = null, after = null;
      round.known.forEach(function (id) {
        if (id === ask.node.id) return;
        var node = CLADE_NODES.find(function (n) { return n.id === id; });
        if (timeOf(node) === range[1]) before = node;
        if (timeOf(node) === range[0]) after = node;
      });
      var limits = fill(after
        ? __alloT('stem.organismid.time_limits', 'This split came after "{old}" ({hi}) and before "{young}" ({lo}). So it is between {lo} and {hi}.')
        : __alloT('stem.organismid.time_limits_old', 'This split came after "{old}" ({hi}). So it is younger than {hi}.'), { old: before ? branch(before.id) : '', young: after ? branch(after.id) : '', lo: range[0], hi: range[1] });
      var grades = {
        inside: __alloT('stem.organismid.time_inside', 'Right inside the fossil-calibrated range!'), near: __alloT('stem.organismid.time_near', 'Close!'), far: __alloT('stem.organismid.time_far', 'Not close yet. Now you have one more date to use.')
      };
      function check() {
        if (guess <= range[0] || guess >= range[1]) {
          patchState({ timeNo: guess <= range[0] ? 'young' : 'old' });
          return;
        }
        var done = round.rows.map(function (r) { return r.guess; }).concat([guess]);
        var next = timeRound({ seed: round.seed, done: done, seen: true });
        var sharp = next.over && next.average < next.middle;
        patchState(Object.assign({ timeGame: { seed: round.seed, done: done, seen: true }, timeNo: null }, next.over ? { timeDone: true } : {}, sharp ? { timeSharp: true } : {}));
        if (next.over && !d.timeDone) award(10, __alloT('stem.organismid.time_xp', 'Dated five splits on the time tree'));
        if (sharp && !d.timeSharp) award(5, __alloT('stem.organismid.time_sharp_xp', 'Dated five splits better than the middle rule'));
        focusObservation('oid-time-ask');
      }
      function onward() { patchState({ timeGame: { seed: round.seed, done: round.rows.map(function (r) { return r.guess; }), seen: false }, timePick: 240, timeNo: null }); focusObservation('oid-time-ask'); }
      var finished = round.over && !showing;
      return h('div', { className: 'oid-clade-layout' },
        h('section', { className: 'oid-clade-board', 'aria-label': __alloT('stem.organismid.time_g_board', 'The tree with the dates you have'), style: { background: C.panel, borderColor: C.border, color: C.text } },
          h('div', { className: 'oid-time-grid' },
            h('div', { className: 'oid-time-plot' },
              renderCladogram(finished ? [] : [ask.a, ask.b], null),
              CLADE_NODES.map(function (node) {
                var known = round.known.indexOf(node.id) !== -1;
                var asked = !finished && node === ask.node;
                if (!known && !asked) return null;
                return h('span', { key: node.id, 'aria-hidden': 'true', className: 'oid-time-badge', style: { left: 4 + node.depth * 9.2 + '%', top: (node.row + 0.5) * 34, background: asked ? C.accent : C.panel, color: asked ? C.accentText : C.text, borderColor: asked ? C.accent : C.controlBorder } }, known ? timeOf(node) : '?');
              })),
            h('ul', { className: 'oid-plain-list' }, CLADE_TIPS.map(function (tip) {
              return h('li', { key: tip.id, className: 'oid-clade-tip' }, h('span', { 'aria-hidden': 'true' }, tip.icon), h('span', { style: { fontWeight: !finished && (tip.id === ask.a || tip.id === ask.b) ? 800 : 500 } }, words.tips[tip.id]));
            }))),
          h('p', { className: 'oid-small', style: { color: C.muted, margin: '6px 0 0' } }, __alloT('stem.organismid.time_g_note', 'This drawing shows the order of the splits, not a time scale. Numbers are million years ago.'))),
        h('div', { className: 'oid-clade-side' },
          card({ 'aria-labelledby': 'oid-time-ask', 'data-time-step': finished ? 'end' : showing ? 'answer' : 'ask' }, finished ? [
            h('h2', { key: 't', id: 'oid-time-ask', tabIndex: -1, 'data-oid-focus': true }, fill(__alloT('stem.organismid.time_avg', 'You missed by {n} million years on average.'), { n: round.average })),
            h('p', { key: 'm' }, round.average < round.middle
              ? fill(__alloT('stem.organismid.time_beat', 'Always choosing the middle of the possible dates would miss by {m}. You did better than that!'), { m: round.middle })
              : fill(__alloT('stem.organismid.time_not_beat', 'Always choosing the middle of the possible dates would miss by {m}. Can you do better than that next time?'), { m: round.middle })),
            h('ul', { key: 'l', className: 'oid-facts' }, round.rows.map(function (r, i) {
              return h('li', { key: i }, fill(__alloT('stem.organismid.time_sum', '{a} and {b}: you said {g}, the studies say {n}.'), { a: words.tips[r.ask.a], b: words.tips[r.ask.b], g: r.guess, n: timeOf(r.ask.node) }));
            })),
            h('div', { key: 'b', className: 'oid-row' }, button(__alloT('stem.organismid.time_again', 'Date five others'), begin, { primary: true }), button(__alloT('stem.organismid.time_see', 'See the tree on a time scale'), function () { patchState({ timeMode: 'travel' }); focusObservation('oid-view-panel'); }))
          ] : [
            h('p', { key: 'n', className: 'oid-small', style: { color: C.muted, margin: 0 } }, fill(__alloT('stem.organismid.time_q', 'Split {n} of {total}'), { n: index + 1, total: TIME_ROUND })),
            h('h2', { key: 't', id: 'oid-time-ask', tabIndex: -1, 'data-oid-focus': true }, fill(__alloT('stem.organismid.time_ask', 'When did the lines to {a} and {b} split?'), { a: words.tips[ask.a], b: words.tips[ask.b] })),
            showing ? h('div', { key: 'r', 'data-time-grade': row.kind },
              h('p', null, h('strong', null, grades[row.kind]), ' ', fill(__alloT('stem.organismid.time_answer', 'You said {g}. The studies say about {n} ({lo} to {hi}). You missed by {m} million years.'), { g: row.guess, n: facts[0], lo: facts[1], hi: facts[2], m: row.miss })),
              h('p', null, fill(__alloT('stem.organismid.time_branch', 'This split started the branch: {name}.'), { name: branch(ask.node.id) })),
              button(round.over ? __alloT('stem.organismid.time_end', 'See how you did') : __alloT('stem.organismid.time_next', 'Next split'), onward, { primary: true }))
            : h('div', { key: 'r' },
              timeSlider('oid-time-guess', __alloT('stem.organismid.time_guess', 'Your estimate:'), guess, function (next) { patchState({ timePick: next, timeNo: null }); }),
              h('div', { className: 'oid-row' }, button(__alloT('stem.organismid.time_check', 'Check'), check, { primary: true })),
              h('div', { role: 'status' }, no ? h('p', { className: 'oid-callout', 'data-time-no': no, style: { background: C.raised, borderColor: C.CONTACT } }, h('strong', null, __alloT('stem.organismid.time_no', 'That date cannot be right.')), ' ', limits) : null),
              h('details', null, h('summary', { className: 'oid-summary' }, __alloT('stem.organismid.time_hint', 'Hint: which dates are possible?')), h('p', null, limits)))
          ])));
    }
    function renderFossils(words) {
      var texts = {
        tiktaalik: ['Tiktaalik', __alloT('stem.organismid.fo_tik', 'Found in Arctic Canada. It had scales, gills and fins like a fish. But it also had a neck, and bones like a wrist inside its fins.'), __alloT('stem.organismid.fo_tik_h', 'Which living animals have a neck and wrists?'), __alloT('stem.organismid.fo_tik_w', 'A wrist inside a fin fits the line to animals with four limbs, after the lungfish line had split off. The team looked for it in rock of just the right age, between older fish and younger four-legged fossils. They found it in 2004.')],
        dimetrodon: ['Dimetrodon', __alloT('stem.organismid.fo_dim', 'A hunter with a tall sail on its back. It looks a bit like a dinosaur. But its skull had just one opening behind each eye.'), __alloT('stem.organismid.fo_dim_h', 'Dinosaurs and lizards come from a line with two openings behind each eye. The one-opening skull belongs to your own line.'), __alloT('stem.organismid.fo_dim_w', 'It is not a dinosaur. It lived more than 40 million years before the first known dinosaurs, and it is a closer relative of you than of any dinosaur.')],
        odontochelys: ['Odontochelys', __alloT('stem.organismid.fo_odo', 'Found in China. It had teeth and a hard shell on its belly, but no full shell on its back.'), __alloT('stem.organismid.fo_odo_h', 'Which living animal has a hard shell on its belly?'), __alloT('stem.organismid.fo_odo_w', 'It is an early relative of turtles. It suggests that the belly part of the shell came first. Turtles today have no teeth: their line lost them.')],
        archaeopteryx: ['Archaeopteryx', __alloT('stem.organismid.fo_arc', 'Found in Germany. It had feathers and wings, but also teeth, claws on its wings and a long bony tail.'), __alloT('stem.organismid.fo_arc_h', 'Which living animals have feathers?'), __alloT('stem.organismid.fo_arc_w', 'Feathers put it on the line to birds. Teeth and a long bony tail are old traits that birds have since lost.')],
        trex: ['Tyrannosaurus rex', __alloT('stem.organismid.fo_rex', 'A huge hunter that walked on two legs. It had a wishbone and air-filled bones, and some of its close relatives had feathers.'), __alloT('stem.organismid.fo_rex_h', 'A wishbone is two collarbones grown together. Which living animals have one?'), __alloT('stem.organismid.fo_rex_w', 'It belongs on the line to birds, not on the line to crocodiles. Birds are the one group of dinosaurs that is still alive.')],
        pakicetus: ['Pakicetus', __alloT('stem.organismid.fo_pak', 'Found in Pakistan. It walked on four long legs and was about as big as a wolf. It had a thick ear bone that only whales and dolphins have today.'), __alloT('stem.organismid.fo_pak_h', 'The ear bone is the best clue. Legs are an old trait that all mammals started with.'), __alloT('stem.organismid.fo_pak_w', "It is a whale relative that could walk, soon after the split from hippos. Its ankle bone matches the hippo's line. Later fossils on this line have shorter and shorter back legs.")]
      };
      var done = plainObject(d.fossilDone);
      var fossil = TIME_FOSSILS.find(function (f) { return f.id === d.fossilAt; }) || TIME_FOSSILS.find(function (f) { return !done[f.id]; }) || TIME_FOSSILS[0];
      var solved = !!done[fossil.id];
      var text = texts[fossil.id];
      var lines = timeLines(fossil.age);
      var miss = plainObject(d.fossilMiss);
      var wrong = !solved && miss.id === fossil.id && Array.isArray(miss.lines) ? miss.lines.filter(function (id) { return lines.some(function (node) { return node.id === id; }); }) : [];
      var left = TIME_FOSSILS.filter(function (f) { return !done[f.id] && f.id !== fossil.id; })[0];
      var lineName = function (node) { return node.kids ? words.branches[node.id][0] : words.tips[node.id]; };
      function open(id) { patchState({ fossilAt: id }); focusObservation('oid-fossil-title'); }
      function place(node) {
        if (solved) return;
        if (node.id === fossil.line) {
          patchState(function (current) { var next = Object.assign({}, plainObject(current.fossilDone)); next[fossil.id] = true; return { fossilDone: next, fossilAt: fossil.id, fossilMiss: null }; }, __alloT('stem.organismid.fo_right', 'Yes, that is its line.'));
          award(5, fill(__alloT('stem.organismid.fo_xp', 'Placed a fossil: {name}'), { name: text[0] }));
          focusObservation('oid-fossil-title');
        } else if (wrong.indexOf(node.id) === -1) patchState({ fossilAt: fossil.id, fossilMiss: { id: fossil.id, lines: wrong.concat([node.id]) } });
      }
      return h('div', null,
        card({ 'aria-labelledby': 'oid-fossil-title', 'data-fossil': fossil.id, 'data-fossil-done': solved ? 'yes' : 'no' }, [
          h('div', { key: 'r', className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.fo_pick', 'Choose a fossil') }, TIME_FOSSILS.map(function (f) {
            return button([h('span', { key: 'i', 'aria-hidden': 'true' }, done[f.id] ? '✓ ' : '🦴 '), texts[f.id][0], done[f.id] ? h('span', { key: 's', className: 'sr-only' }, ' ' + __alloT('stem.organismid.mission_done', '(done)')) : null], function () { open(f.id); }, { key: f.id, pressed: f === fossil });
          })),
          h('h2', { key: 't', id: 'oid-fossil-title', tabIndex: -1, 'data-oid-focus': true }, fill(__alloT('stem.organismid.fo_title', '{name}, about {n} million years ago'), { name: text[0], n: fossil.age })),
          h('p', { key: 'c' }, text[1]),
          solved ? h('p', { key: 'w', className: 'oid-callout', style: { background: C.raised, borderColor: C.accent } }, h('strong', null, __alloT('stem.organismid.fo_right', 'Yes, that is its line.') + ' '), text[3])
          : h('p', { key: 'q' }, h('strong', null, fill(__alloT('stem.organismid.fo_ask', 'Which of the {n} lines of that time does it belong to?'), { n: lines.length }))),
          solved && left ? button(fill(__alloT('stem.organismid.fo_next', 'Next fossil: {name}'), { name: texts[left.id][0] }), function () { open(left.id); }, { key: 'n', primary: true }) : null,
          solved && !left ? h('p', { key: 'a' }, h('strong', null, __alloT('stem.organismid.fo_all', 'All six fossils are on the tree.'))) : null
        ]),
        h('div', { className: 'oid-clade-layout' },
          h('section', { className: 'oid-clade-board', 'aria-label': __alloT('stem.organismid.time_board', 'Time tree'), style: { background: C.panel, borderColor: C.border, color: C.text } }, renderTimeTree(words, fossil.age, { numbers: true, mark: solved ? fossil.line : null })),
          h('div', { className: 'oid-clade-side' },
            card({ 'aria-labelledby': 'oid-fossil-lines' }, [
              h('h2', { key: 't', id: 'oid-fossil-lines' }, __alloT('stem.organismid.fo_lines', 'Lines at that time')),
              h('div', { key: 's', role: 'status' }, wrong.length ? h('p', { className: 'oid-callout', style: { background: C.raised, borderColor: C.CONTACT } }, h('strong', null, __alloT('stem.organismid.fo_wrong', 'Not that line.') + ' '), text[2]) : null),
              h('ol', { key: 'l', className: 'oid-time-lines' }, lines.map(function (node, i) {
                var out = wrong.indexOf(node.id) !== -1;
                var here = solved && node.id === fossil.line;
                return h('li', { key: node.id }, h('button', {
                  type: 'button', className: 'oid-btn', 'data-fossil-line': node.id, 'aria-disabled': out || solved ? 'true' : undefined, 'aria-pressed': here ? 'true' : undefined, onClick: function () { place(node); },
                  style: { background: here ? C.raised : C.panel, color: C.text, borderColor: here ? C.accent : C.controlBorder }
                }, h('span', { 'aria-hidden': 'true' }, i + 1 + '. ' + (here ? '🦴 ' : out ? '✗ ' : '')), node.kids ? fill(__alloT('stem.organismid.fo_to', 'Line to: {name}'), { name: lineName(node) }) : lineName(node)));
              })),
              h('p', { key: 'n', className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.fo_note', 'A fossil on a line may be a side twig that died out. Scientists can seldom tell if it was a direct ancestor.'))
            ]))));
    }
    function renderTimeView() {
      var words = cladeWords(__alloT);
      var mode = d.timeMode === 'guess' || d.timeMode === 'fossils' ? d.timeMode : 'travel';
      var names = { travel: __alloT('stem.organismid.time_m_travel', 'Travel through time'), guess: __alloT('stem.organismid.time_m_guess', 'Guess the dates'), fossils: __alloT('stem.organismid.time_m_fossils', 'Place the fossils') };
      return h('div', { 'data-oid-time': mode },
        h('p', { style: { margin: '0 0 8px', maxWidth: '72ch' } }, __alloT('stem.organismid.time_intro', 'The sixteen animals of Clade Lab again, now with fossil-calibrated dates. Each fork is a real split dated from peer-reviewed fossil and molecular studies.')),
        h('div', { className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.time_modes', 'Choose a time activity') }, ['travel', 'guess', 'fossils'].map(function (id) {
          return button(names[id], function () { patchState({ timeMode: id }); }, { key: id, pressed: mode === id });
        })),
        mode === 'guess' ? renderTimeGame(words) : mode === 'fossils' ? renderFossils(words) : renderTimeMachine(words));
    }

    // ── Evidence Lab ────────────────────────────────────────────────────────
    function evWords() {
      return {
        names: {
          shark: __alloT('stem.organismid.tip_shark', 'Shark'), salmon: __alloT('stem.organismid.tip_salmon', 'Salmon'), frog: __alloT('stem.organismid.tip_frog', 'Frog'),
          gecko: __alloT('stem.organismid.tip_gecko', 'Gecko'), dog: __alloT('stem.organismid.tip_dog', 'Dog'), bird: __alloT('stem.organismid.tip_bird', 'Bird'),
          bat: __alloT('stem.organismid.tip_bat', 'Bat'), crocodile: __alloT('stem.organismid.tip_crocodile', 'Crocodile'), cow: __alloT('stem.organismid.ev_cow', 'Cow'),
          hippo: __alloT('stem.organismid.tip_hippo', 'Hippo'), whale: __alloT('stem.organismid.tip_whale', 'Whale'), human: __alloT('stem.organismid.tip_human', 'Human'),
          monkey: __alloT('stem.organismid.ev_monkey', 'Rhesus monkey'), horse: __alloT('stem.organismid.ev_horse', 'Horse'), chicken: __alloT('stem.organismid.ev_chicken', 'Chicken'),
          turtle: __alloT('stem.organismid.ev_turtle', 'Snapping turtle'), bullfrog: __alloT('stem.organismid.ev_bullfrog', 'Bullfrog'), tuna: __alloT('stem.organismid.ev_tuna', 'Skipjack tuna'),
          fly: __alloT('stem.organismid.ev_fly', 'Fruit fly'), yeast: __alloT('stem.organismid.ev_yeast', 'Baker\'s yeast'), wheat: __alloT('stem.organismid.ev_wheat', 'Wheat')
        },
        traits: {
          bone: __alloT('stem.organismid.ev_t_bone', 'Skeleton made of bone'), limbs: __alloT('stem.organismid.ev_t_limbs', 'Four limbs with toes'),
          amnion: __alloT('stem.organismid.ev_t_amnion', 'Young grow inside a water-filled sac'), hair: __alloT('stem.organismid.ev_t_hair', 'Hair'),
          wings: __alloT('stem.organismid.ev_t_wings', 'Wings'), milk: __alloT('stem.organismid.ev_t_milk', 'Milk for the young'),
          cbp: __alloT('stem.organismid.ev_t_cbp', 'Scales or feathers made from one special protein family'), warm: __alloT('stem.organismid.ev_t_warm', 'Warm body'),
          skull: __alloT('stem.organismid.ev_t_skull', 'Skull plan with two openings behind each eye'), heart: __alloT('stem.organismid.ev_t_heart', 'Heart with four chambers'),
          gizzard: __alloT('stem.organismid.ev_t_gizzard', 'Gizzard: a stomach part that grinds food'), fins: __alloT('stem.organismid.ev_t_fins', 'Fins and a smooth, fish-like shape'),
          hooves: __alloT('stem.organismid.ev_t_hooves', 'Hooves or hoof-like toenails'), ankle: __alloT('stem.organismid.ev_t_ankle', 'Double-pulley ankle bone'),
          jumpA: __alloT('stem.organismid.ev_t_jump_a', 'Jumping DNA at place A'), jumpB: __alloT('stem.organismid.ev_t_jump_b', 'Jumping DNA at place B'), jumpC: __alloT('stem.organismid.ev_t_jump_c', 'Jumping DNA at place C')
        },
        puzzles: {
          agree: __alloT('stem.organismid.ev_p_agree', 'Clues that agree'), wings: __alloT('stem.organismid.ev_p_wings', 'The wings question'),
          croc: __alloT('stem.organismid.ev_p_croc', 'The crocodile question'), whale: __alloT('stem.organismid.ev_p_whale', 'The whale question')
        },
        asks: {
          agree: __alloT('stem.organismid.ev_a_agree', 'Five animals, four traits. Build the tree that explains them with the fewest changes.'),
          wings: __alloT('stem.organismid.ev_a_wings', 'A bat and a bird both have wings. Does that make them close relatives?'),
          croc: __alloT('stem.organismid.ev_a_croc', 'Is a crocodile a closer relative of the gecko or of the bird?'),
          whale: __alloT('stem.organismid.ev_a_whale', 'A whale is shaped like a shark. Where does it belong on the tree?')
        },
        stories: {
          agree: __alloT('stem.organismid.ev_s_agree', 'Each group sits inside a bigger one, like boxes inside boxes. Look at hair. Only the dog has it here, so it cannot tell you who the dog goes with. Shared traits do that work.'),
          wings: __alloT('stem.organismid.ev_s_wings', 'On the shortest tree, wings appear twice. A bat\'s wing is skin stretched over long fingers. A bird\'s wing is an arm with feathers. They do the same job but are built differently. Biologists call this convergence.'),
          croc: __alloT('stem.organismid.ev_s_croc', 'The crocodile looks like a big lizard, but it sits beside the bird. Two traits needed an extra change: the warm body and the heart. The count allows two stories for the heart: gained once and lost by the gecko, or gained twice. Both cost two changes. Other evidence points to twice.'),
          whale: __alloT('stem.organismid.ev_s_whale', 'The whale sits beside the hippo. Fins appear twice, and the whale\'s line lost its hooves. The jumping DNA settled it. Without those three rows, the shortest tree would put the cow beside the hippo and leave the whale outside.')
        },
        sets: { steps: __alloT('stem.organismid.ev_set_steps', 'Table 1: backbones and yeast'), clash: __alloT('stem.organismid.ev_set_clash', 'Table 2: a surprise') },
        bands: [
          __alloT('stem.organismid.ev_band_0', '0 to 5'), __alloT('stem.organismid.ev_band_1', '6 to 15'),
          __alloT('stem.organismid.ev_band_2', '16 to 25'), __alloT('stem.organismid.ev_band_3', '26 or more')
        ]
      };
    }

    function evLabel(words, tree) { return evTips(tree).map(function (id) { return words.names[id]; }).join(' + '); }
    function evIcons(tree) { return h('span', { 'aria-hidden': 'true', className: 'oid-ev-icons' }, evTips(tree).map(function (id) { return EV_ICONS[id]; }).join('')); }
    function evSpoken(words, tree) {
      return typeof tree === 'string' ? words.names[tree]
        : fill(__alloT('stem.organismid.ev_with', '({a} with {b})'), { a: evSpoken(words, tree[0]), b: evSpoken(words, tree[1]) });
    }

    // Forks sit left of their tips. With `value`, how far left shows how different they are.
    function evDraw(words, tree, options) {
      var o = options || {};
      var ROW = o.row || 36;
      var tips = evTips(tree);
      var parts = [];
      var marks = [];
      var deepest = 1;
      function measure(node) {
        if (typeof node === 'string') return { id: node, y: (tips.indexOf(node) + 0.5) * ROW, size: 0, key: node };
        var a = measure(node[0]);
        var b = measure(node[1]);
        var out = { y: (a.y + b.y) / 2, size: o.value ? o.value(node[0], node[1]) : Math.max(a.size, b.size) + 1, key: evKey(node), kids: [a, b] };
        deepest = Math.max(deepest, out.size);
        return out;
      }
      var root = measure(tree);
      var xOf = function (node) { return 100 - 88 * node.size / deepest; };
      function line(node, fromX) {
        var x = xOf(node);
        parts.push(h('path', { key: 'b' + node.key, d: 'M' + fromX + ' ' + node.y + ' H' + x, fill: 'none', stroke: C.accent, strokeWidth: 3, vectorEffect: 'non-scaling-stroke' }));
        var here = (o.changes || []).filter(function (change) { return change.branch === node.key; });
        if (here.length) marks.push(h('span', { key: node.key, className: 'oid-ev-marks' + (node === root ? ' is-root' : ''), style: { left: node === root ? 0 : (fromX + x) / 2 + '%', top: node.y } }, here.map(function (change) {
          return h('span', { key: change.number, style: { background: C.panel, color: C.text, borderColor: change.gain ? C.accent : C.DEADLY, borderStyle: change.gain ? 'solid' : 'dashed' } }, (change.gain ? '+' : '−') + change.number);
        })));
        if (!node.kids) return;
        parts.push(h('path', { key: 'v' + node.key, d: 'M' + x + ' ' + node.kids[0].y + ' V' + node.kids[1].y, fill: 'none', stroke: C.accent, strokeWidth: 3, strokeLinecap: 'square', vectorEffect: 'non-scaling-stroke' }));
        node.kids.forEach(function (kid) { line(kid, x); });
      }
      line(root, 0);
      return h('div', { key: o.key, className: 'oid-ev-draw', role: 'img', 'aria-label': fill(__alloT('stem.organismid.ev_tree_alt', 'Tree: {tree}'), { tree: evSpoken(words, tree) }) },
        h('div', { className: 'oid-ev-lines', style: { height: tips.length * ROW } },
          h('svg', { className: 'oid-clade-svg', viewBox: '0 0 100 ' + tips.length * ROW, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false', style: { height: tips.length * ROW } }, parts), marks),
        h('div', { 'aria-hidden': 'true' }, tips.map(function (id) {
          return h('div', { key: id, className: 'oid-ev-tip', style: { height: ROW } }, h('span', null, EV_ICONS[id]), h('span', null, words.names[id]));
        })));
    }

    function renderEvidenceView() {
      var mode = d.evMode === 'protein' ? 'protein' : 'traits';
      var words = evWords();
      return h('div', { className: 'oid-view', 'data-evidence': mode },
        h('div', { className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.ev_modes', 'Choose a kind of evidence') },
          button(__alloT('stem.organismid.ev_mode_traits', 'Trait clues'), function () { patchState({ evMode: 'traits' }); }, { pressed: mode === 'traits' }),
          button(__alloT('stem.organismid.ev_mode_protein', 'Protein clues'), function () { patchState({ evMode: 'protein' }); }, { pressed: mode === 'protein' })),
        mode === 'protein' ? renderProteinClues(words) : renderTraitClues(words));
    }

    function evSaveForest(id, forest, extra) {
      return function (current) {
        var all = Object.assign({}, plainObject(current.evTrees));
        all[id] = forest;
        return Object.assign({ evTrees: all, evPick: null, evHintFor: null, evMiss: null }, typeof extra === 'function' ? extra(current) : extra);
      };
    }
    function evMarkDone(current, id) {
      var done = Object.assign({}, plainObject(current.evDone));
      done[id] = true;
      return { evDone: done };
    }

    function renderTraitClues(words) {
      var puzzle = EV_PUZZLES.find(function (p) { return p.id === d.evPuzzle; }) || EV_PUZZLES[0];
      var done = plainObject(d.evDone);
      var forest = evForest(puzzle.taxa, plainObject(d.evTrees)[puzzle.id]);
      var complete = forest.length === 1;
      var score = complete ? evScore(forest[0], puzzle) : null;
      var solved = complete && score.total === puzzle.best;
      var pick = !complete && forest.some(function (tree) { return evKey(tree) === d.evPick; }) ? d.evPick : null;
      var hint = d.evHintFor === puzzle.id && !solved ? evHint(forest, puzzle) : null;
      var holders = {};
      puzzle.traits.forEach(function (trait) { holders[trait[0]] = trait[1]; });
      var changes = [];
      if (score) score.rows.forEach(function (row, index) { row.changes.forEach(function (change) { changes.push(Object.assign({ number: index + 1 }, change)); }); });
      function names(ids) { return ids.map(function (id) { return words.names[id]; }).join(', '); }

      function choose(key) {
        if (!pick) { patchState({ evPick: key }, __alloT('stem.organismid.ev_pick_partner', 'Now choose its partner.')); return; }
        if (pick === key) { patchState({ evPick: null }, __alloT('stem.organismid.ev_unpicked', 'Choice cleared.')); return; }
        var next = evJoin(forest, pick, key);
        var joined = next.find(function (tree) { return typeof tree !== 'string' && evKey(tree) === (pick + '-' + key).split('-').sort().join('-'); });
        var finished = next.length === 1;
        var total = finished ? evScore(next[0], puzzle).total : 0;
        var first = finished && total === puzzle.best && done[puzzle.id] !== true;
        patchState(evSaveForest(puzzle.id, next, function (current) { return first ? evMarkDone(current, puzzle.id) : {}; }),
          finished ? fill(__alloT('stem.organismid.ev_total', 'Your tree needs {count} changes.'), { count: total })
            : fill(__alloT('stem.organismid.ev_joined', 'Joined: {group}. Groups left: {count}.'), { group: evLabel(words, joined), count: next.length }));
        if (first) award(10, words.puzzles[puzzle.id]);
        focusObservation(finished ? 'oid-ev-result' : 'oid-ev-g-' + evKey(joined));
      }
      function takeApart(key) {
        var next = evSplit(forest, key);
        patchState(evSaveForest(puzzle.id, next), fill(__alloT('stem.organismid.ev_split_say', 'Taken apart. Groups: {count}.'), { count: next.length }));
        focusObservation('oid-ev-board');
      }
      function open(id) { patchState({ evPuzzle: id, evPick: null, evHintFor: null }); }

      return h('div', null,
        card({ 'aria-labelledby': 'oid-ev-title' }, [
          h('h2', { key: 't', id: 'oid-ev-title' }, __alloT('stem.organismid.ev_traits_title', 'Build the tree with the fewest changes')),
          h('p', { key: 'p', style: { color: C.muted } }, __alloT('stem.organismid.ev_traits_intro', 'Nobody watched these animals split into separate lines. Biologists work it out from clues. A good first rule is that the tree needing the fewest changes is the best guess.')),
          h('div', { key: 'b', className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.ev_puzzles', 'Choose a puzzle') }, EV_PUZZLES.map(function (p) {
            return button([done[p.id] === true ? '✓ ' : '', words.puzzles[p.id], done[p.id] === true ? h('span', { key: 's', className: 'sr-only' }, ' ' + __alloT('stem.organismid.ev_solved_tag', '(solved)')) : null], function () { open(p.id); }, { key: p.id, pressed: p === puzzle });
          })),
          h('p', { key: 'q', className: 'oid-callout', style: { background: C.raised, borderColor: C.accent } }, h('strong', null, words.asks[puzzle.id]))
        ]),
        h('div', { className: 'oid-ev-layout' },
          card({ 'aria-labelledby': 'oid-ev-clues' }, [
            h('h2', { key: 't', id: 'oid-ev-clues' }, __alloT('stem.organismid.ev_clues', 'The clues')),
            h('table', { key: 'g', className: 'oid-ev-table', style: { '--oid-line': C.border } },
              h('caption', { className: 'sr-only' }, __alloT('stem.organismid.ev_clues_caption', 'Which animal has which trait')),
              h('thead', null, h('tr', null, h('th', { scope: 'col' }, __alloT('stem.organismid.ev_trait', 'Trait')),
                puzzle.taxa.map(function (id) { return h('th', { key: id, scope: 'col', className: 'oid-ev-who' }, h('span', { 'aria-hidden': 'true' }, EV_ICONS[id]), h('span', { className: 'oid-ev-name' }, words.names[id])); }),
                complete ? h('th', { scope: 'col', className: 'oid-ev-who' }, __alloT('stem.organismid.ev_changes', 'Changes')) : null)),
              h('tbody', null, puzzle.traits.map(function (trait, index) {
                var row = score ? score.rows[index].changes : [];
                var glow = hint && hint.index === index ? { background: C.raised, outline: '2px solid ' + C.accent } : null;
                var line = h('tr', { key: trait[0], 'data-trait': trait[0], className: row.length ? 'has-how' : '', style: glow },
                  h('th', { scope: 'row' }, index + 1 + '. ' + words.traits[trait[0]]),
                  puzzle.taxa.map(function (id) {
                    var has = trait[1].indexOf(id) !== -1;
                    return h('td', { key: id, style: { color: has ? C.accent : C.muted } }, h('span', { 'aria-hidden': 'true' }, has ? '✓' : '·'), h('span', { className: 'sr-only' }, has ? __alloT('stem.organismid.ev_yes', 'yes') : __alloT('stem.organismid.ev_no', 'no')));
                  }),
                  complete ? h('td', null, row.length) : null);
                return !row.length ? line : [line, h('tr', { key: trait[0] + '-how', 'data-how': trait[0] }, h('td', { colSpan: puzzle.taxa.length + 2, className: 'oid-ev-how', style: { color: C.muted } }, row.map(function (change) {
                  var alone = change.tips.length === 1;
                  return fill(change.gain
                    ? (alone ? __alloT('stem.organismid.ev_gained', 'Gained by: {who}.') : __alloT('stem.organismid.ev_gained_group', 'Gained by the ancestor of: {who}.'))
                    : (alone ? __alloT('stem.organismid.ev_lost', 'Lost by: {who}.') : __alloT('stem.organismid.ev_lost_group', 'Lost by the ancestor of: {who}.')), { who: names(change.tips) });
                }).join(' ')))];
              }))),
            puzzle.id === 'whale' ? h('p', { key: 'j', className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.ev_whale_note', 'Jumping DNA is a piece that copies itself into a new place. It almost never lands in the same place twice by chance, so sharing one is a strong clue. Living whales have no ankles, but fossil whales with legs have the double-pulley bone.')) : null,
            h('p', { key: 'n', className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.ev_ancestor', 'Start with this in mind: the ancestor of all five had none of these traits. Each gain or loss counts as one change.'))
          ]),
          card({ id: 'oid-ev-board', tabIndex: -1, 'data-oid-focus': true, 'aria-labelledby': 'oid-ev-result' }, [
            h('h2', { key: 't', id: 'oid-ev-result', tabIndex: -1, 'data-oid-focus': true, 'data-solved': solved ? 'true' : 'false' },
              complete ? fill(__alloT('stem.organismid.ev_total', 'Your tree needs {count} changes.'), { count: score.total }) : __alloT('stem.organismid.ev_board', 'Your tree')),
            complete ? h('p', { key: 'v' }, h('strong', null, solved ? __alloT('stem.organismid.ev_best', 'That is the fewest possible. Of 105 trees, only this one does it.')
              : fill(__alloT('stem.organismid.ev_not_best', 'A shorter tree exists. It needs {best}.'), { best: puzzle.best }))) : null,
            solved ? h('p', { key: 's', className: 'oid-callout', style: { background: C.raised, borderColor: C.SAFE } }, words.stories[puzzle.id]) : null,
            complete ? null : h('p', { key: 'p' }, pick ? __alloT('stem.organismid.ev_pick_partner', 'Now choose its partner.') : __alloT('stem.organismid.ev_pick_first', 'Choose two groups that belong together. They join into one branch.')),
            complete ? null : h('div', { key: 'g', className: 'oid-ev-groups', role: 'group', 'aria-label': fill(__alloT('stem.organismid.ev_groups', 'Groups left: {count}'), { count: forest.length }) }, forest.map(function (tree) {
              var key = evKey(tree);
              return h('div', { key: key, className: 'oid-ev-group' },
                button([h('span', { key: 'i' }, evIcons(tree)), ' ' + evLabel(words, tree)], function () { choose(key); }, { id: 'oid-ev-g-' + key, pressed: pick === key }),
                typeof tree === 'string' ? null : h('button', { type: 'button', className: 'oid-btn', 'aria-label': fill(__alloT('stem.organismid.ev_split_name', 'Split {group}'), { group: evLabel(words, tree) }), onClick: function () { takeApart(key); }, style: { background: C.panel, color: C.text, borderColor: C.controlBorder } }, __alloT('stem.organismid.ev_split', 'Split')));
            })),
            h('div', { key: 'd' }, forest.filter(function (tree) { return typeof tree !== 'string'; }).map(function (tree) { return evDraw(words, tree, { key: evKey(tree), row: complete ? 46 : 34, changes: complete ? changes : null }); })),
            complete ? h('p', { key: 'k', className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.ev_marks', 'Numbers on the branches match the trait list. A plus means gained there. A minus means lost there.')) : null,
            hint ? h('p', { key: 'h', role: 'status', className: 'oid-callout', style: { background: C.raised, borderColor: C.accent } }, fill(__alloT('stem.organismid.ev_hint', 'Look at row {number}, "{trait}". These share it: {who}. Give them a branch of their own.'), { number: hint.index + 1, trait: words.traits[hint.id], who: names(hint.tips) })) : null,
            h('div', { key: 'r', className: 'oid-row' },
              solved ? button(puzzle === EV_PUZZLES[EV_PUZZLES.length - 1] ? __alloT('stem.organismid.ev_to_protein', 'Try the protein clues') : __alloT('stem.organismid.ev_next', 'Next puzzle'), function () {
                var after = EV_PUZZLES[EV_PUZZLES.indexOf(puzzle) + 1];
                patchState(after ? { evPuzzle: after.id, evPick: null, evHintFor: null } : { evMode: 'protein' });
                focusObservation('oid-view-panel');
              }, { primary: true }) : null,
              complete ? button(__alloT('stem.organismid.ev_undo', 'Take the last join apart'), function () { takeApart(evKey(forest[0])); }) : null,
              solved ? null : button(__alloT('stem.organismid.ev_hint_btn', 'Give me a hint'), function () { patchState({ evHintFor: puzzle.id }); }),
              forest.length < puzzle.taxa.length ? button(__alloT('stem.organismid.ev_restart', 'Start over'), function () { patchState(evSaveForest(puzzle.id, puzzle.taxa.slice()), __alloT('stem.organismid.ev_restarted', 'All five are apart again.')); focusObservation('oid-ev-board'); }) : null)
          ])),
        h('p', { className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.ev_traits_note', 'Fewest changes is a starting rule, not proof. Biologists test it with fossils and with long stretches of DNA from many genes. Those agree with all four answers here.'))
      );
    }

    function renderProteinClues(words) {
      return h('div', null, renderProteinPair(words), renderProteinTable(words),
        h('details', null, h('summary', { className: 'oid-summary' }, __alloT('stem.organismid.ev_sources', 'Where these letters come from')),
          h('p', { className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.ev_sources_body', 'The letters are real cytochrome c records from UniProt, a public protein database (license CC BY 4.0). They are cut to the 103 places that line up in all ten.')),
          h('ul', { className: 'oid-facts' }, EV_SPECIES.map(function (id) { return h('li', { key: id }, words.names[id] + ': ' + EV_PROTEIN[id][0]); }))));
    }

    function renderProteinPair(words) {
      var valid = function (id, fallback) { return EV_SPECIES.indexOf(id) !== -1 ? id : fallback; };
      var a = valid(d.evA, 'human');
      var b = valid(d.evB, 'horse');
      var spots = evSpots(a, b);
      var key = [a, b].sort().join('|');
      var guess = plainObject(d.evGuess);
      var guessed = guess.key === key && EV_BANDS[guess.band] ? guess.band : null;
      var always = d.evShow === true;
      var shown = a !== b && (always || guessed !== null);
      var right = guessed !== null && spots.length >= EV_BANDS[guessed][0] && spots.length <= EV_BANDS[guessed][1];
      var result = fill(__alloT('stem.organismid.ev_pair_result', '{a} and {b} differ at {count} of {total} places.'), { a: words.names[a], b: words.names[b], count: spots.length, total: EV_LENGTH });
      function picker(id, label, value, field) {
        return h('div', { className: 'oid-field' }, h('label', { htmlFor: id }, label),
          h('select', { id: id, value: value, onChange: function (event) { var patch = {}; patch[field] = event.target.value; patchState(patch); }, style: { background: C.raised, color: C.text, borderColor: C.controlBorder } },
            EV_SPECIES.map(function (one) { return h('option', { key: one, value: one }, words.names[one]); })));
      }
      var blocks = [];
      if (shown) for (var start = 0; start < EV_LENGTH; start += 10) blocks.push(start);
      return card({ 'aria-labelledby': 'oid-ev-pair' }, [
        h('h2', { key: 't', id: 'oid-ev-pair' }, __alloT('stem.organismid.ev_pair_title', 'Compare one protein, letter by letter')),
        h('p', { key: 'p', style: { color: C.muted } }, fill(__alloT('stem.organismid.ev_pair_intro', 'Cytochrome c is a protein that helps cells get energy from food. Animals, plants and yeast all make it. It is a chain of small parts called amino acids, and each letter stands for one part. {same} of these {total} places are the same in all ten living things here.'), { same: evNeverChanged(), total: EV_LENGTH })),
        h('div', { key: 'f', className: 'oid-fields' },
          picker('oid-ev-a', __alloT('stem.organismid.rel_first', 'First living thing'), a, 'evA'),
          picker('oid-ev-b', __alloT('stem.organismid.rel_second', 'Second living thing'), b, 'evB')),
        a === b ? h('p', { key: 's', className: 'oid-callout', style: { background: C.raised, borderColor: C.accent } }, __alloT('stem.organismid.rel_same', 'Those are the same living thing. Choose two different ones.'))
        : !shown ? h('div', { key: 'g' },
          h('h3', { id: 'oid-ev-guess' }, fill(__alloT('stem.organismid.ev_guess', 'Guess first: how many of the {total} letters differ?'), { total: EV_LENGTH })),
          h('div', { className: 'oid-row', role: 'group', 'aria-labelledby': 'oid-ev-guess' }, words.bands.map(function (label, band) {
            return button(label, function () { patchState({ evGuess: { key: key, band: band } }, result); focusObservation('oid-ev-count'); }, { key: band });
          })))
        : h('div', { key: 'r' },
          h('h3', { id: 'oid-ev-count', tabIndex: -1, 'data-oid-focus': true, 'data-count': spots.length }, result),
          guessed === null ? null : h('p', null, h('strong', null, right ? __alloT('stem.organismid.ev_guess_right', 'Your guess was right.') : fill(__alloT('stem.organismid.ev_guess_wrong', 'You guessed {band}.'), { band: words.bands[guessed] }))),
          h('p', { className: 'oid-small', style: { color: C.muted } }, fill(__alloT('stem.organismid.ev_letters_key', 'Top line: {a}. Bottom line: {b}. Boxes mark the places that differ.'), { a: words.names[a], b: words.names[b] })),
          h('div', { className: 'oid-ev-letters', 'aria-hidden': 'true' }, blocks.map(function (at) {
            return h('div', { key: at, className: 'oid-ev-block' }, h('span', { className: 'oid-ev-at', style: { color: C.muted } }, at + 1),
              h('div', null, EV_PROTEIN[a][1].slice(at, at + 10).split('').map(function (letter, i) {
                var differs = spots.indexOf(at + i) !== -1;
                return h('span', { key: i, className: 'oid-ev-pairing' + (differs ? ' is-different' : ''), style: differs ? { background: C.raised, borderColor: C.CONTACT, color: C.text } : { color: C.muted } }, h('span', null, letter), h('span', null, EV_PROTEIN[b][1][at + i]));
              })));
          })),
          spots.length ? h('details', null, h('summary', { className: 'oid-summary' }, __alloT('stem.organismid.ev_list', 'List the differences')),
            h('p', { className: 'oid-small' }, spots.map(function (at) { return fill(__alloT('stem.organismid.ev_list_row', '{place}: {x} and {y}'), { place: at + 1, x: EV_PROTEIN[a][1][at], y: EV_PROTEIN[b][1][at] }); }).join('; '))) : null),
        h('label', { key: 'c', className: 'oid-check' }, h('input', { type: 'checkbox', checked: always, style: { accentColor: C.accent }, onChange: function () { patchState({ evShow: !always }); } }), __alloT('stem.organismid.ev_always', 'Show the count without a guess'))
      ]);
    }

    function renderProteinTable(words) {
      var set = EV_SETS.find(function (s) { return s.id === d.evSet; }) || EV_SETS[0];
      var done = plainObject(d.evDone);
      var forest = evForest(set.taxa, plainObject(d.evTrees)[set.id]);
      var complete = forest.length === 1;
      var least = complete ? 0 : evSmallest(forest);
      var miss = plainObject(d.evMiss);
      var missed = !complete && miss.set === set.id && typeof miss.value === 'number' && isFinite(miss.value) ? miss.value : null;
      var grown = forest.filter(function (tree) { return typeof tree !== 'string'; });
      var newest = grown.find(function (tree) { return evKey(tree) === d.evNewest; }) || grown[0];
      var other = newest ? forest.find(function (tree) { return tree !== newest; }) : null;
      var answer = EV_QUIZ.indexOf(d.evQuiz) !== -1 ? d.evQuiz : null;
      function finish(id, points, reason) {
        if (done[id] === true) return;
        award(points, reason);
      }
      function press(a, b) {
        var value = evDistance(a, b);
        if (value > least + 1e-9) {
          patchState({ evMiss: { set: set.id, value: value } }, fill(__alloT('stem.organismid.ev_miss', '{value} is not the smallest number in the table. Look again.'), { value: evNumber(value) }));
          return;
        }
        var next = evJoin(forest, evKey(a), evKey(b));
        var over = next.length === 1;
        patchState(evSaveForest(set.id, next, function (current) { return Object.assign({ evNewest: evKey([a, b]) }, over ? evMarkDone(current, set.id) : {}); }),
          fill(__alloT('stem.organismid.ev_table_joined', 'Joined {a} and {b} at {value}.'), { a: evLabel(words, a), b: evLabel(words, b), value: evNumber(value) }));
        if (over) finish(set.id, 5, words.sets[set.id]);
        focusObservation('oid-ev-table');
      }
      function sum() {
        var terms = [];
        evTips(newest).forEach(function (x) { evTips(other).forEach(function (y) { terms.push(evSpots(x, y).length); }); });
        return '(' + terms.join(' + ') + ') ÷ ' + terms.length + ' = ' + evNumber(evDistance(newest, other));
      }
      var options = {
        more: [__alloT('stem.organismid.ev_q_more', 'Compare many more proteins and genes'), __alloT('stem.organismid.ev_w_more', 'Yes. One protein is one clue. With many genes, the horse sits with people and monkeys. The tuna shows why this protein fooled us: the horse is 17 from the tuna, but human and monkey are 20. This protein changed faster on the way to monkeys and people, so the horse ended up looking closer to the chicken.')],
        protein: [__alloT('stem.organismid.ev_q_protein', 'Trust this protein and move the horse next to birds'), __alloT('stem.organismid.ev_w_protein', 'That would let one protein outvote hair, milk and thousands of other genes. Try another answer.')],
        ignore: [__alloT('stem.organismid.ev_q_ignore', 'Stop using proteins as evidence'), __alloT('stem.organismid.ev_w_ignore', 'Proteins are good evidence. One alone can mislead, but many together are strong. Try another answer.')]
      };
      return h('div', null,
        card({ id: 'oid-ev-table', tabIndex: -1, 'data-oid-focus': true, 'aria-labelledby': 'oid-ev-table-title' }, [
          h('h2', { key: 't', id: 'oid-ev-table-title' }, __alloT('stem.organismid.ev_table_title', 'Build a tree from the numbers')),
          h('p', { key: 'p', style: { color: C.muted } }, __alloT('stem.organismid.ev_table_intro', 'Each number counts the letters that differ. Few differences suggest close relatives. Choose the smallest number to join those two. Repeat until one tree is left.')),
          h('div', { key: 'b', className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.ev_sets', 'Choose a table') }, EV_SETS.map(function (s) {
            return button([done[s.id] === true ? '✓ ' : '', words.sets[s.id], done[s.id] === true ? h('span', { key: 's', className: 'sr-only' }, ' ' + __alloT('stem.organismid.ev_solved_tag', '(solved)')) : null], function () { patchState({ evSet: s.id, evMiss: null, evNewest: null }); }, { key: s.id, pressed: s === set });
          })),
          complete ? null : h('table', { key: 'g', className: 'oid-ev-table is-numbers', style: { '--oid-line': C.border } },
            h('caption', { className: 'sr-only' }, fill(__alloT('stem.organismid.ev_table_caption', 'Letters that differ, out of {total}'), { total: EV_LENGTH })),
            h('thead', null, h('tr', null, h('td', null), forest.slice(0, -1).map(function (tree) { return h('th', { key: evKey(tree), scope: 'col', className: 'oid-ev-who' }, evIcons(tree), h('span', { className: 'oid-ev-name' }, evLabel(words, tree))); }))),
            h('tbody', null, forest.slice(1).map(function (row, r) {
              return h('tr', { key: evKey(row) }, h('th', { scope: 'row' }, evIcons(row), ' ' + evLabel(words, row)), forest.slice(0, -1).map(function (col, c) {
                if (c > r) return h('td', { key: evKey(col) });
                var value = evNumber(evDistance(row, col));
                return h('td', { key: evKey(col) }, h('button', {
                  type: 'button', className: 'oid-ev-cell', onClick: function () { press(col, row); }, style: { background: C.panel, color: C.text, borderColor: C.controlBorder },
                  'aria-label': fill(__alloT('stem.organismid.ev_cell', '{a} and {b}: {value}'), { a: evLabel(words, col), b: evLabel(words, row), value: value })
                }, value));
              }));
            }))),
          missed === null ? null : h('p', { key: 'm', className: 'oid-callout', style: { background: C.raised, borderColor: C.CONTACT } }, fill(__alloT('stem.organismid.ev_miss', '{value} is not the smallest number in the table. Look again.'), { value: evNumber(missed) })),
          newest && other ? h('p', { key: 'a', className: 'oid-small', style: { color: C.muted } }, fill(__alloT('stem.organismid.ev_average', 'A joined group uses averages. {a} to {b}: {sum}.'), { a: evLabel(words, newest), b: evLabel(words, other), sum: sum() })) : null,
          complete && set.id === 'steps' ? h('p', { key: 'e', className: 'oid-callout', style: { background: C.raised, borderColor: C.SAFE } }, __alloT('stem.organismid.ev_steps_done', 'Finished. This tree matches the one biologists get from many genes. You built it from counting alone.')) : null,
          h('div', { key: 'd', className: complete && set.id === 'clash' ? 'oid-ev-pairs' : '' },
            complete && set.id === 'clash' ? h('h3', { key: 'h1' }, __alloT('stem.organismid.ev_tree_one', 'Tree from this one protein')) : null,
            grown.map(function (tree) { return evDraw(words, tree, { key: evKey(tree), value: evDistance }); }),
            complete && set.id === 'clash' ? h('h3', { key: 'h2' }, __alloT('stem.organismid.ev_tree_many', 'Tree from many genes')) : null,
            complete && set.id === 'clash' ? evDraw(words, set.accepted, { key: 'accepted' }) : null),
          complete && set.id === 'steps' ? h('p', { key: 'f', className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.ev_forks', 'A fork farther to the left means more differences.')) : null,
          h('div', { key: 'r', className: 'oid-row' },
            complete && set.id === 'steps' ? button(words.sets.clash, function () { patchState({ evSet: 'clash', evMiss: null, evNewest: null }); focusObservation('oid-ev-table'); }, { primary: true, key: 'n' }) : null,
            grown.length ? button(__alloT('stem.organismid.ev_restart', 'Start over'), function () { patchState(evSaveForest(set.id, set.taxa.slice()), __alloT('stem.organismid.ev_restarted', 'All five are apart again.')); focusObservation('oid-ev-table'); }, { key: 's' }) : null)
        ]),
        complete && set.id === 'clash' ? card({ 'aria-labelledby': 'oid-ev-quiz', 'data-ev-quiz': answer || 'open' }, [
          h('h2', { key: 't', id: 'oid-ev-quiz' }, __alloT('stem.organismid.ev_quiz', 'The two trees disagree about the horse')),
          h('p', { key: 'p' }, __alloT('stem.organismid.ev_quiz_ask', 'This protein puts the horse with the chicken. But a horse has hair and makes milk, like people and monkeys. What should a scientist do next?')),
          h('div', { key: 'o', className: 'oid-stack' }, EV_QUIZ.map(function (id) {
            var mark = answer === id ? (id === 'more' ? '✓ ' : '✗ ') : '';
            return button(mark + options[id][0], function () {
              patchState(function (current) { return Object.assign({ evQuiz: id }, id === 'more' ? evMarkDone(current, 'quiz') : {}); }, options[id][1]);
              if (id === 'more') finish('quiz', 5, __alloT('stem.organismid.ev_quiz', 'The two trees disagree about the horse'));
            }, { key: id, pressed: answer === id });
          })),
          answer ? h('p', { key: 'w', className: 'oid-callout', style: { background: C.raised, borderColor: answer === 'more' ? C.SAFE : C.DEADLY } }, options[answer][1]) : null
        ]) : null);
    }

    // ── Key Builder ─────────────────────────────────────────────────────────
    function renderCritter(item, label) {
      var t = item.traits;
      var line = { stroke: C.text, strokeWidth: 3, strokeLinecap: 'round', fill: 'none' };
      return h('svg', { className: 'oid-critter', viewBox: '0 0 120 112', role: 'img', 'aria-label': label },
        t.tail ? h('path', Object.assign({ d: 'M90 72 C112 76 112 50 102 46' }, line, { strokeWidth: 5 })) : null,
        t.legs ? h('path', Object.assign({ d: 'M48 86 V104 H40 M72 86 V104 H80' }, line)) : null,
        t.wings ? h('g', { fill: C.INFO, fillOpacity: 0.35, stroke: C.text, strokeWidth: 2 }, h('ellipse', { cx: 21, cy: 50, rx: 18, ry: 11, transform: 'rotate(28 21 50)' }), h('ellipse', { cx: 99, cy: 50, rx: 18, ry: 11, transform: 'rotate(-28 99 50)' })) : null,
        t.antennae ? h('g', null, h('path', Object.assign({ d: 'M50 38 L40 14 M70 38 L80 14' }, line)), h('circle', { cx: 40, cy: 12, r: 5, fill: C.text }), h('circle', { cx: 80, cy: 12, r: 5, fill: C.text })) : null,
        h('ellipse', { cx: 60, cy: 62, rx: 33, ry: 28, fill: C.raised, stroke: C.text, strokeWidth: 3 }),
        t.spots ? h('g', { fill: C.CONTACT }, h('circle', { cx: 38, cy: 68, r: 5 }), h('circle', { cx: 82, cy: 68, r: 5 }), h('circle', { cx: 60, cy: 41, r: 4 })) : null,
        (t.oneEye ? [60] : [48, 72]).map(function (cx) {
          return h('g', { key: cx }, h('circle', { cx: cx, cy: 57, r: t.oneEye ? 10 : 7, fill: C.panel, stroke: C.text, strokeWidth: 2 }), h('circle', { cx: cx, cy: 57, r: 3.5, fill: C.text }));
        }),
        t.mouth ? h('path', Object.assign({ d: 'M50 76 Q60 84 70 76' }, line)) : null
      );
    }

    function renderKeysView() {
      if (d.keyMode === 'hunt') return h('div', { className: 'oid-view' }, renderKeyModes(), renderHunt());
      var setId = KEY_SET_IDS.indexOf(d.keySet) !== -1 ? d.keySet : 'critters';
      var set = KEY_SETS[setId];
      var words = traitWords(__alloT);
      var plan = plainObject(plainObject(d.keyPlans)[setId]);
      var score = scoreKey(setId, plan);
      var test = plainObject(d.keyTest);
      var target = test.set === setId ? set.items.find(function (item) { return item.id === test.target; }) : null;
      var decimal = function (value) { return String(Math.round(value * 100) / 100); };
      var traitsOf = function (item) { return set.traits.map(function (trait) { return words[trait][item.traits[trait] ? 1 : 2]; }).join(', '); };
      var namesOf = function (ids) { return keyItems(setId, ids).map(function (item) { return item.name; }).join(', '); };

      function changePlan(path, trait) {
        var next = {};
        Object.keys(plan).forEach(function (key) { if (key.indexOf('q' + path) !== 0) next[key] = plan[key]; });
        if (trait) next['q' + path] = trait;
        var outcome = scoreKey(setId, next);
        var wasDone = plainObject(d.keyDone);
        var wasBest = plainObject(d.keyBest);
        patchState(function (current) {
          var plans = Object.assign({}, plainObject(current.keyPlans));
          plans[setId] = next;
          var patch = { keyPlans: plans, keyTest: null };
          if (outcome.complete) { patch.keyDone = Object.assign({}, plainObject(current.keyDone)); patch.keyDone[setId] = true; }
          if (outcome.isBest) { patch.keyBest = Object.assign({}, plainObject(current.keyBest)); patch.keyBest[setId] = true; }
          return patch;
        }, outcome.complete ? __alloT('stem.organismid.key_done_say', 'Your key now sorts all eight.') : undefined);
        if (outcome.complete && !wasDone[setId]) award(10, __alloT('stem.organismid.key_done_xp', 'Built a key that sorts all eight'));
        if (outcome.isBest && !wasBest[setId]) award(5, __alloT('stem.organismid.key_best_xp', 'Built the shortest possible key'));
      }

      function renderStep(node, depth) {
        if (node.kind === 'end') {
          var only = keyItems(setId, node.ids)[0];
          return h('p', { className: 'oid-key-end', style: { borderColor: C.accent } }, '✓ ' + (only.icon ? only.icon + ' ' : '') + only.name);
        }
        var selectId = 'oid-key-q' + (node.path || 'start');
        return h('div', { className: 'oid-key-step', style: { background: depth % 2 ? C.panel : C.raised, borderColor: node.kind === 'stuck' ? C.DEADLY : C.border } },
          h('label', { htmlFor: selectId }, fill(__alloT('stem.organismid.key_ask', 'Question to sort {count}: {names}'), { count: node.ids.length, names: namesOf(node.ids) })),
          h('select', { id: selectId, value: node.trait || '', onChange: function (event) { changePlan(node.path, event.target.value); }, 'aria-describedby': node.kind === 'stuck' ? selectId + '-note' : undefined, style: { background: C.panel, color: C.text, borderColor: C.controlBorder } },
            h('option', { value: '' }, __alloT('stem.organismid.key_choose', 'Choose a question')),
            set.traits.map(function (trait) { return h('option', { key: trait, value: trait }, words[trait][0]); })),
          node.kind === 'stuck' ? h('p', { id: selectId + '-note', role: 'status', style: { color: C.DEADLY } }, __alloT('stem.organismid.key_stuck', 'Everyone left here gives the same answer, so this question sorts nobody. Choose another one.')) : null,
          node.kind === 'split' ? h('ul', { className: 'oid-key-branches', style: { borderColor: C.controlBorder } }, [['yes', 1], ['no', 2]].map(function (side) {
            return h('li', { key: side[0] },
              h('p', { className: 'oid-key-answer' }, words[node.trait][side[1]] + ' (' + node[side[0]].ids.length + ')'),
              renderStep(node[side[0]], depth + 1));
          })) : null
        );
      }

      function lineFor(row, side) {
        var target = row[side === 'a' ? 'yes' : 'no'];
        var where = target.name ? target.name : target.go ? fill(__alloT('stem.organismid.key_goto', 'go to {number}'), { number: target.go }) : __alloT('stem.organismid.key_unfinished', 'not finished yet');
        return row.number + side + '. ' + words[row.trait][side === 'a' ? 1 : 2] + ' → ' + where;
      }
      var couplets = keyCouplets(setId, plan);
      var couplet = function (row) { return [lineFor(row, 'a'), lineFor(row, 'b')]; };

      return h('div', { className: 'oid-view' },
        renderKeyModes(),
        card({ 'aria-labelledby': 'oid-key-title' }, [
          h('h2', { key: 't', id: 'oid-key-title' }, __alloT('stem.organismid.key_title', 'Write your own key')),
          h('p', { key: 'p', style: { color: C.muted } }, __alloT('stem.organismid.key_intro', 'A branching key asks yes-or-no questions until one answer is left. Choose the questions yourself. A good key needs few of them.')),
          h('div', { key: 'b', className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.key_sets', 'Choose what to sort') },
            button(__alloT('stem.organismid.key_set_critters', 'Invented critters'), function () { patchState({ keySet: 'critters' }); }, { pressed: setId === 'critters' }),
            button(__alloT('stem.organismid.key_set_living', 'Real living things'), function () { patchState({ keySet: 'living' }); }, { pressed: setId === 'living' })),
          h('ul', { key: 'g', className: 'oid-gallery' }, set.items.map(function (item) {
            return h('li', { key: item.id, style: { background: C.raised, borderColor: C.border } },
              setId === 'critters' ? renderCritter(item, item.name + ': ' + traitsOf(item)) : h('span', { className: 'oid-gallery-icon', 'aria-hidden': 'true' }, item.icon),
              h('span', null, item.name));
          })),
          h('details', { key: 'd' },
            h('summary', { className: 'oid-summary' }, __alloT('stem.organismid.key_facts', 'Facts about each one')),
            h('ul', { className: 'oid-facts' }, set.items.map(function (item) { return h('li', { key: item.id }, h('strong', null, item.name + ': '), traitsOf(item)); })))
        ]),
        card({ 'aria-labelledby': 'oid-key-build' }, [
          h('h2', { key: 't', id: 'oid-key-build' }, fill(__alloT('stem.organismid.key_progress', 'Your key: {sorted} of {size} sorted'), { sorted: score.sorted, size: score.size })),
          h('div', { key: 'k' }, renderStep(score.tree, 0)),
          h('div', { key: 'r', className: 'oid-row' }, button(__alloT('stem.organismid.key_clear', 'Clear this key'), function () { changePlan('', null); focusObservation('oid-key-qstart'); }, { disabled: !Object.keys(plan).length }))
        ]),
        score.complete ? card({ 'aria-labelledby': 'oid-key-score', 'data-key-average': decimal(score.average) }, [
          h('h2', { key: 't', id: 'oid-key-score' }, fill(__alloT('stem.organismid.key_average', 'Average: {average} questions'), { average: decimal(score.average) })),
          h('p', { key: 'p' }, score.isBest
            ? __alloT('stem.organismid.key_is_best', 'No key for these eight can do better. Each question splits its group evenly.')
            : fill(__alloT('stem.organismid.key_not_best', 'The longest route takes {longest} questions. The best possible average is {best}. Look for a first question that splits the eight into equal halves.'), { longest: score.longest, best: decimal(score.best) })),
          button(target ? __alloT('stem.organismid.key_test_again', 'Try another mystery') : __alloT('stem.organismid.key_test', 'Test my key on a mystery'), function () {
            var others = set.items.filter(function (item) { return !target || item.id !== target.id; });
            patchState({ keyTest: { set: setId, target: others[Math.floor(Math.random() * others.length)].id, answers: [] } });
            focusObservation('oid-key-mystery');
          }, { key: 'b', primary: true }),
          target ? renderMystery() : null
        ]) : null,
        couplets.length ? card({ 'aria-labelledby': 'oid-key-print' }, [
          h('h2', { key: 't', id: 'oid-key-print' }, __alloT('stem.organismid.key_print', 'Your key as a field guide prints it')),
          h('ul', { key: 'l', className: 'oid-couplets' }, couplets.map(function (row) { return h('li', { key: row.number }, couplet(row).map(function (text) { return h('span', { key: text }, text); })); })),
          h('p', { key: 'n', className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.key_limit', 'This key sorts only these eight. It cannot name anything you find outdoors.')),
          h('div', { key: 'r', className: 'oid-row' },
            button(__alloT('stem.organismid.key_copy', 'Copy this key'), function () {
              var say = function (ok) { patchState({ keyNotice: ok ? 'copied' : 'failed' }); };
              var text = couplets.map(function (row) { return couplet(row).join('\n'); }).join('\n\n');
              try {
                Promise.resolve((window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(text)).then(function (r) { say(r !== false); }, function () { say(false); });
              } catch (_) { say(false); }
            }),
            h('span', { role: 'status' }, d.keyNotice === 'copied' ? __alloT('stem.organismid.key_copied', 'Copied.') : d.keyNotice === 'failed' ? __alloT('stem.organismid.key_copy_failed', 'Copying is blocked here. Select the text above instead.') : ''))
        ]) : null
      );

      function renderMystery() {
        var walk = followKey(setId, plan, test.answers);
        var ended = walk.node.kind === 'end';
        var named = ended ? keyItems(setId, walk.node.ids)[0] : null;
        var right = named && named.id === target.id;
        var slip = walk.steps.find(function (s) { return (s.answer === 'y') !== (target.traits[s.trait] === 1); });
        return h('div', { key: 'm', id: 'oid-key-mystery', tabIndex: -1, 'data-oid-focus': true, className: 'oid-mystery', role: 'group', 'aria-label': __alloT('stem.organismid.mystery', 'Mystery specimen'), style: { background: C.raised, borderColor: C.border } },
          setId === 'critters' ? renderCritter(target, __alloT('stem.organismid.mystery', 'Mystery specimen') + ': ' + traitsOf(target)) : h('p', null, h('strong', null, __alloT('stem.organismid.mystery_facts', 'Facts:') + ' '), traitsOf(target)),
          h('div', null,
            walk.steps.length ? h('ol', { className: 'oid-small' }, walk.steps.map(function (s, i) { return h('li', { key: i }, words[s.trait][s.answer === 'y' ? 1 : 2]); })) : null,
            ended ? h('div', { role: 'status' },
              h('p', null, h('strong', null, fill(right ? __alloT('stem.organismid.mystery_right', 'Your key says {name}, and that is right.') : __alloT('stem.organismid.mystery_wrong', 'Your key says {name}, but this is {actual}.'), { name: named.name, actual: target.name }))),
              !right && slip ? h('p', null, fill(__alloT('stem.organismid.mystery_slip', 'The routes parted at: {question} Look again.'), { question: words[slip.trait][0] })) : null)
            : h('div', null,
              h('p', { id: 'oid-mystery-q' }, h('strong', null, words[walk.node.trait][0])),
              h('div', { className: 'oid-row', role: 'group', 'aria-labelledby': 'oid-mystery-q' }, [['y', __alloT('stem.organismid.yes', 'Yes')], ['n', __alloT('stem.organismid.no', 'No')]].map(function (answer) {
                return button(answer[1], function () {
                  patchState({ keyTest: { set: setId, target: target.id, answers: walk.steps.map(function (s) { return s.answer; }).concat([answer[0]]) } });
                  focusObservation('oid-key-mystery');
                }, { key: answer[0] });
              }))),
            walk.steps.length ? button(__alloT('stem.organismid.mystery_back', 'Go back one question'), function () {
              patchState({ keyTest: { set: setId, target: target.id, answers: walk.steps.slice(0, -1).map(function (s) { return s.answer; }) } });
              focusObservation('oid-key-mystery');
            }) : null));
      }
    }

    // ── Mystery hunt ────────────────────────────────────────────────────────
    function renderKeyModes() {
      var mode = d.keyMode === 'hunt' ? 'hunt' : 'write';
      return h('div', { className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.key_modes', 'Choose a key activity') },
        button(__alloT('stem.organismid.key_mode_write', 'Write a key'), function () { patchState({ keyMode: 'write' }); }, { pressed: mode === 'write' }),
        button(__alloT('stem.organismid.key_mode_hunt', 'Mystery hunt'), function () { patchState({ keyMode: 'hunt' }); }, { pressed: mode === 'hunt' }));
    }

    function renderHunt() {
      var words = huntQuestions(__alloT), names = huntNames(__alloT);
      var run = plainObject(d.hunt);
      var target = huntItem(run.target);
      var asking = d.huntRole !== 'answer';
      var log = plainObject(d.huntLog);
      var games = Number(log.n) > 0 ? Math.floor(Number(log.n)) : 0;
      var decimal = function (value) { return String(Math.round(value * 10) / 10); };
      var askText = function (q) { return q.slice(0, 3) === 'is:' ? fill(__alloT('stem.organismid.hunt_guess', 'Is it the {name}?'), { name: names[q.slice(3)] }) : words[q][0]; };
      var yes = __alloT('stem.organismid.yes', 'Yes'), no = __alloT('stem.organismid.no', 'No');
      var factsOf = function (item) { return HUNT_TRAITS.map(function (trait) { return words[trait][item.traits[trait] ? 1 : 2]; }).join(', '); };

      function newHunt() {
        var others = HUNT_IDS.filter(function (id) { return id !== run.target; });
        patchState({ hunt: { target: others[Math.floor(Math.random() * others.length)], steps: [] } }, __alloT('stem.organismid.hunt_hidden', 'A new living thing is hidden. Ask your first question.'));
        focusObservation('oid-hunt-status');
      }
      function ask(q) {
        var steps = huntSteps(run.steps);
        if (!target || huntLeft(steps).length < 2) return;
        var next = steps.concat([{ q: q, a: huntYes(target, q) ? 1 : 0 }]);
        var left = huntLeft(next), found = left.length === 1;
        var sharp = found && huntReview(next).every(function (row) { return row.grade === 'best' || row.grade === 'fine'; });
        patchState(function (current) {
          var patch = { hunt: { target: target.id, steps: next } };
          if (found) {
            var was = plainObject(current.huntLog);
            patch.huntLog = { n: (Number(was.n) || 0) + 1, q: (Number(was.q) || 0) + next.length };
            patch.huntDone = true;
            if (sharp) patch.huntSharp = true;
          }
          return patch;
        }, askText(q) + ' ' + (next[next.length - 1].a ? yes : no) + '. ' + (found
          ? fill(__alloT('stem.organismid.hunt_found', 'Found it: {name}. Questions used: {n}.'), { name: names[left[0]], n: next.length })
          : fill(__alloT('stem.organismid.hunt_left', '{n} left.'), { n: left.length })));
        if (found && !d.huntDone) award(10, __alloT('stem.organismid.hunt_xp', 'Found the hidden living thing'));
        if (sharp && !d.huntSharp) award(5, __alloT('stem.organismid.hunt_sharp_xp', 'A hunt with no wasted questions and no long shots'));
        focusObservation('oid-hunt-status');
      }

      var intro = card({ 'aria-labelledby': 'oid-hunt-title' }, [
        h('h2', { key: 't', id: 'oid-hunt-title' }, __alloT('stem.organismid.hunt_title', 'Mystery hunt')),
        h('p', { key: 'p', style: { color: C.muted } }, asking
          ? __alloT('stem.organismid.hunt_intro', 'One of these sixteen living things is hidden. Find it with yes-or-no questions. A good plan never needs more than five.')
          : __alloT('stem.organismid.hunt_intro_you', 'Now you hide one. Choose any of the sixteen in your head and answer the questions. The tool never needs more than five.')),
        h('div', { key: 'r', className: 'oid-row', role: 'group', 'aria-label': __alloT('stem.organismid.hunt_roles', 'Choose who asks') },
          button(__alloT('stem.organismid.hunt_you_ask', 'You ask'), function () { patchState({ huntRole: 'ask' }); }, { pressed: asking }),
          button(__alloT('stem.organismid.hunt_tool_asks', 'The tool asks'), function () { patchState({ huntRole: 'answer' }); }, { pressed: !asking }))
      ]);
      var facts = h('details', { key: 'facts' },
        h('summary', { className: 'oid-summary' }, __alloT('stem.organismid.key_facts', 'Facts about each one')),
        h('ul', { className: 'oid-facts' }, HUNT_ITEMS.map(function (item) { return h('li', { key: item.id }, h('strong', null, names[item.id] + ': '), factsOf(item)); })));

      function gallery(left, onPick) {
        return h('ul', { key: 'g', className: 'oid-gallery oid-hunt-gallery' }, HUNT_ITEMS.map(function (item) {
          var inIt = left.indexOf(item.id) !== -1;
          var face = [h('span', { key: 'i', className: 'oid-gallery-icon', 'aria-hidden': 'true' }, item.icon), h('span', { key: 'n' }, names[item.id])];
          if (inIt && onPick) return h('li', { key: item.id, className: 'has-button' }, h('button', { type: 'button', className: 'oid-hunt-pick', 'data-hunt-pick': item.id, 'aria-label': fill(__alloT('stem.organismid.hunt_guess', 'Is it the {name}?'), { name: names[item.id] }), onClick: function () { onPick(item.id); }, style: { background: C.raised, color: C.text, borderColor: C.controlBorder } }, face));
          return h('li', { key: item.id, className: inIt ? '' : 'is-out', style: { background: inIt ? C.raised : 'transparent', borderColor: C.border, color: inIt ? C.text : C.muted } }, face,
            inIt ? null : h('span', { className: 'oid-hunt-out' }, __alloT('stem.organismid.hunt_out', 'ruled out')));
        }));
      }
      function cutBar(row) {
        var pct = function (n) { return (100 * n / HUNT_IDS.length) + '%'; };
        return h('span', { className: 'oid-hunt-bar', 'aria-hidden': 'true', style: { borderColor: C.controlBorder } },
          h('span', { style: { width: pct(row.after), background: C.accent } }),
          h('span', { style: { width: pct(row.before - row.after), background: 'repeating-linear-gradient(135deg,' + C.controlBorder + ' 0 2px,transparent 2px 6px)' } }));
      }

      return h('div', { className: 'oid-hunt' }, intro, asking ? renderAsk() : renderAnswer());

      function renderAsk() {
        if (!target) {
          return card({}, [
            gallery(HUNT_IDS, null),
            h('div', { key: 'r', className: 'oid-row' }, button(__alloT('stem.organismid.hunt_start', 'Hide one and start'), newHunt, { primary: true, id: 'oid-hunt-start' })),
            facts
          ]);
        }
        var steps = huntSteps(run.steps).map(function (step) { return { q: step.q, a: huntYes(target, step.q) ? 1 : 0 }; });
        var left = huntLeft(steps), found = left.length === 1;
        var asked = steps.map(function (step) { return step.q; });
        var review = huntReview(steps);
        var GRADE = {
          best: __alloT('stem.organismid.hunt_g_best', 'Strong. No other question here cuts the list more evenly.'),
          fine: __alloT('stem.organismid.hunt_g_fine', 'Good. Close to an even cut.'),
          weak: __alloT('stem.organismid.hunt_g_weak', 'A long shot. It rules out a lot only if you are lucky.'),
          empty: __alloT('stem.organismid.hunt_g_empty', 'Wasted. Everyone left gives the same answer.')
        };
        var steady = review.filter(function (row) { return row.grade === 'best' || row.grade === 'fine'; }).length;
        return h('div', { className: 'oid-hunt' },
          card({ 'aria-labelledby': 'oid-hunt-status' }, [
            h('h2', { key: 's', id: 'oid-hunt-status', tabIndex: -1, 'data-oid-focus': true, 'data-hunt-left': left.length }, found
              ? fill(__alloT('stem.organismid.hunt_found', 'Found it: {name}. Questions used: {n}.'), { name: names[left[0]], n: steps.length })
              : fill(__alloT('stem.organismid.hunt_status', 'Question {n}: {left} could still be the one'), { n: steps.length + 1, left: left.length })),
            found ? h('div', { key: 'd' },
              h('p', null, steps.length <= 5
                ? __alloT('stem.organismid.hunt_in_five', 'Five questions or fewer: that is as good as the best plan can promise.')
                : __alloT('stem.organismid.hunt_over_five', 'The best plan never needs more than five. Look below for the questions that ruled out little.')),
              h('p', null, fill(__alloT('stem.organismid.hunt_steady', 'Even cuts: {n} of {all} questions. An even cut helps whatever the answer is.'), { n: steady, all: steps.length })),
              h('p', { className: 'oid-small', style: { color: C.muted } }, fill(__alloT('stem.organismid.hunt_average', 'Your average so far: {mine} questions (hunts: {n}). The best plan averages {best}.'), { mine: decimal(games ? Number(log.q) / games : steps.length), n: Math.max(1, games), best: decimal(huntPar()) })),
              h('div', { className: 'oid-row' }, button(__alloT('stem.organismid.hunt_again', 'Hide another one'), newHunt, { primary: true }), button(__alloT('stem.organismid.hunt_swap', 'Swap: let the tool ask'), function () { patchState({ huntRole: 'answer', huntYou: null }); focusObservation('oid-hunt-you'); }))
            ) : h('div', { key: 'q' },
              h('label', { className: 'oid-hunt-peek' }, h('input', { type: 'checkbox', checked: d.huntPeek === true, onChange: function (event) { patchState({ huntPeek: !!event.target.checked }); } }), ' ' + __alloT('stem.organismid.hunt_peek', 'Show how each question would cut the list')),
              h('ul', { className: 'oid-hunt-asks' }, HUNT_TRAITS.filter(function (q) { return asked.indexOf(q) === -1; }).map(function (q) {
                var y = huntCut(left, q);
                return h('li', { key: q }, button(h('span', null, words[q][0], d.huntPeek === true ? h('span', { className: 'oid-hunt-cut', style: { color: C.muted } }, fill(__alloT('stem.organismid.hunt_cut', 'yes {y}, no {n}'), { y: y, n: left.length - y })) : null), function () { ask(q); }));
              })),
              h('p', { className: 'oid-small', style: { color: C.muted } }, __alloT('stem.organismid.hunt_guess_help', 'Or choose a picture to guess. A guess counts as one question.')))
          ]),
          card({ 'aria-label': __alloT('stem.organismid.hunt_all', 'The sixteen living things') }, [gallery(left, found ? null : function (id) { ask('is:' + id); }), facts]),
          steps.length ? card({ 'aria-labelledby': 'oid-hunt-log' }, [
            h('h2', { key: 't', id: 'oid-hunt-log' }, __alloT('stem.organismid.hunt_log', 'Your questions')),
            h('ol', { key: 'l', className: 'oid-hunt-log' }, review.map(function (row, i) {
              return h('li', { key: i, 'data-hunt-grade': row.grade },
                h('p', null, h('strong', null, askText(row.q) + ' ' + (row.a ? yes : no) + '.'), ' ' + fill(__alloT('stem.organismid.hunt_from_to', '{before} left, then {after}.'), { before: row.before, after: row.after })),
                cutBar(row),
                found ? h('p', { className: 'oid-small', style: { color: C.muted } }, GRADE[row.grade] + ' ' + fill(__alloT('stem.organismid.hunt_split', 'It split them {a} and {b}.'), { a: Math.max(row.yes, row.no), b: Math.min(row.yes, row.no) })) : null);
            })),
            found ? h('p', { key: 'n' }, __alloT('stem.organismid.hunt_why', 'Why even cuts win: halving 16 again and again goes 8, 4, 2, 1. That is only four questions. Asking about one thing at a time could take fifteen.')) : null
          ]) : null);
      }

      function renderAnswer() {
        var steps = huntSteps(d.huntYou), left = huntLeft(steps);
        var q = huntBest(left);
        var claimed = huntItem(d.huntClaim);
        var setSteps = function (next, said) { patchState({ huntYou: next, huntClaim: null }, said); focusObservation('oid-hunt-you'); };
        var y = q ? huntCut(left, q) : 0;
        var clash = claimed ? steps.filter(function (step) { return huntYes(claimed, step.q) !== !!step.a; }) : [];
        return h('div', { className: 'oid-hunt' },
          card({ 'aria-labelledby': 'oid-hunt-you' }, [
            h('h2', { key: 'q', id: 'oid-hunt-you', tabIndex: -1, 'data-oid-focus': true, 'data-hunt-left': left.length }, q
              ? fill(__alloT('stem.organismid.hunt_tool_q', 'Question {n}: {question}'), { n: steps.length + 1, question: askText(q) })
              : fill(__alloT('stem.organismid.hunt_tool_found', 'You chose: {name}. Questions used: {n}.'), { name: names[left[0]], n: steps.length })),
            q ? h('div', { key: 'a', className: 'oid-row', role: 'group', 'aria-labelledby': 'oid-hunt-you' }, [[yes, 1], [no, 0]].map(function (side) {
              return button(side[0], function () { setSteps(steps.concat([{ q: q, a: side[1] }])); }, { key: side[1], primary: true, className: 'oid-hunt-answer' });
            })) : null,
            h('p', { key: 'w', style: { color: C.muted } }, q
              ? fill(__alloT('stem.organismid.hunt_tool_why', 'Why this question? {left} are left, and it splits them {a} and {b}.'), { left: left.length, a: Math.max(y, left.length - y), b: Math.min(y, left.length - y) })
              : __alloT('stem.organismid.hunt_tool_how', 'It did not know anything about you. It asked the question that cut the list most evenly, again and again.')),
            h('div', { key: 'r', className: 'oid-row' },
              steps.length ? button(__alloT('stem.organismid.mystery_back', 'Go back one question'), function () { setSteps(steps.slice(0, -1)); }) : null,
              steps.length ? button(__alloT('stem.organismid.hunt_tool_again', 'Start again'), function () { setSteps(null); }) : null),
            !q ? h('div', { key: 'c', className: 'oid-field' },
              h('label', { htmlFor: 'oid-hunt-claim' }, __alloT('stem.organismid.hunt_claim', 'Was it wrong? Choose what you really had:')),
              h('select', { id: 'oid-hunt-claim', value: claimed ? claimed.id : '', onChange: function (event) { patchState({ huntClaim: event.target.value }); }, style: { background: C.panel, color: C.text, borderColor: C.controlBorder } },
                h('option', { value: '' }, __alloT('stem.organismid.hunt_claim_none', 'It was right')),
                HUNT_ITEMS.filter(function (item) { return item.id !== left[0]; }).map(function (item) { return h('option', { key: item.id, value: item.id }, names[item.id]); })),
              h('div', { role: 'status' }, clash.length ? h('ul', { className: 'oid-facts' }, clash.map(function (step) {
                return h('li', { key: step.q }, fill(__alloT('stem.organismid.hunt_clash', 'You answered {said} to: {question} The facts here say: {fact}.'), { said: step.a ? yes : no, question: askText(step.q), fact: step.q.slice(0, 3) === 'is:' ? (step.a ? no : yes) : words[step.q][claimed.traits[step.q] ? 1 : 2] }));
              })) : null)) : null
          ]),
          card({ 'aria-label': __alloT('stem.organismid.hunt_all', 'The sixteen living things') }, [gallery(left, null), facts]));
      }
    }

    // ── Practice ────────────────────────────────────────────────────────────
    function renderPracticeView() {
      var log = plainObject(d.practiceLog);
      var mastered = plainObject(d.practiceMastered);
      var run = plainObject(d.practice);
      var round = (Array.isArray(run.round) ? run.round : []).filter(function (row) { return row && PRACTICE_SKILLS.indexOf(row.skill) !== -1; }).slice(0, PRACTICE_LENGTH);
      var skillNames = {
        closer: __alloT('stem.organismid.skill_closer', 'Closer relatives'),
        shared: __alloT('stem.organismid.skill_shared', 'Smallest shared group'),
        ranks: __alloT('stem.organismid.skill_ranks', 'How ranks nest'),
        names: __alloT('stem.organismid.skill_names', 'Writing scientific names'),
        clades: __alloT('stem.organismid.skill_clades', 'Kinds of groups')
      };
      var question = PRACTICE_SKILLS.indexOf(run.skill) !== -1 && isFinite(run.seed) && typeof run.seed === 'number' ? makeQuestion(run.skill, run.seed, __alloT) : null;
      var answered = question && question.options.some(function (o) { return o.id === run.chosen; }) ? run.chosen : null;
      var asked = answered ? round.length : round.length + 1;

      function begin() {
        var seed = 1 + Math.floor(Math.random() * 2000000000);
        patchState({ practice: { seed: seed, skill: nextSkill(log, seed), round: [], chosen: null } });
        focusObservation('oid-practice-q');
      }
      function answer(id) {
        if (answered) return;
        var right = id === question.answer;
        var row = plainObject(log[question.skill]);
        var streak = right ? (Number(row.streak) || 0) + 1 : 0;
        var newlyMastered = streak >= PRACTICE_MASTERY && !mastered[question.skill];
        patchState(function (current) {
          var active = plainObject(current.practice);
          if (active.seed !== run.seed || active.chosen) return {};
          var nextLog = Object.assign({}, plainObject(current.practiceLog));
          nextLog[question.skill] = { tries: (Number(row.tries) || 0) + 1, right: (Number(row.right) || 0) + (right ? 1 : 0), streak: streak };
          var patch = { practice: Object.assign({}, active, { chosen: id, round: round.concat([{ skill: question.skill, right: right }]) }), practiceLog: nextLog };
          if (newlyMastered) { patch.practiceMastered = Object.assign({}, plainObject(current.practiceMastered)); patch.practiceMastered[question.skill] = true; }
          return patch;
        }, right ? __alloT('stem.organismid.practice_right', 'Correct.') : __alloT('stem.organismid.practice_wrong', 'Not this time.'));
        if (newlyMastered) award(10, fill(__alloT('stem.organismid.mastered_xp', 'Four in a row: {skill}'), { skill: skillNames[question.skill] }));
        focusObservation('oid-practice-feedback');
      }
      function advance() {
        if (round.length >= PRACTICE_LENGTH) {
          patchState(function (current) { return { practice: { round: round, finished: true }, practiceRounds: (Number(current.practiceRounds) || 0) + 1 }; });
          focusObservation('oid-practice-summary');
          return;
        }
        var seed = (run.seed * 48271) % 2147483647 || 1;
        patchState({ practice: { seed: seed, skill: nextSkill(log, seed, run.skill), round: round, chosen: null } });
        focusObservation('oid-practice-q');
      }

      if (question) {
        return h('div', { className: 'oid-view' }, card({ 'aria-labelledby': 'oid-practice-q', 'data-practice-skill': question.skill }, [
          h('p', { key: 'n', className: 'oid-small', style: { color: C.muted } }, fill(__alloT('stem.organismid.practice_count', 'Question {number} of {total} · {skill}'), { number: Math.min(asked, PRACTICE_LENGTH), total: PRACTICE_LENGTH, skill: skillNames[question.skill] })),
          h('h2', { key: 'q', id: 'oid-practice-q', tabIndex: -1, 'data-oid-focus': true }, question.prompt),
          question.tips ? h('div', { key: 'c', className: 'oid-clade-grid is-small' }, renderCladogram(question.tips, answered ? classifyClade(question.tips) : null),
            h('ul', { className: 'oid-plain-list' }, CLADE_TIPS.map(function (tip) {
              var on = question.tips.indexOf(tip.id) !== -1;
              return h('li', { key: tip.id, className: 'oid-clade-tip', style: { fontWeight: on ? 800 : 400, color: on ? C.text : C.muted } }, h('span', { 'aria-hidden': 'true' }, on ? '●' : '○'), cladeWords(__alloT).tips[tip.id], on ? h('span', { className: 'sr-only' }, ' ' + __alloT('stem.organismid.in_group', '(in the group)')) : null);
            }))) : null,
          h('div', { key: 'o', className: 'oid-stack', role: 'group', 'aria-labelledby': 'oid-practice-q' }, question.options.map(function (option) {
            var isAnswer = answered && option.id === question.answer;
            var isMiss = answered && option.id === answered && !isAnswer;
            return h('button', {
              key: option.id, type: 'button', className: 'oid-btn' + (question.latin ? ' is-latin' : ''), 'aria-disabled': answered ? 'true' : undefined,
              onClick: function () { answer(option.id); },
              style: { background: isAnswer ? C.raised : C.panel, color: C.text, borderColor: isAnswer ? C.SAFE : isMiss ? C.DEADLY : C.controlBorder, borderWidth: isAnswer || isMiss ? 3 : 1 }
            }, (isAnswer ? '✓ ' : isMiss ? '✗ ' : '') + option.label);
          })),
          answered ? h('div', { key: 'f', id: 'oid-practice-feedback', tabIndex: -1, 'data-oid-focus': true, className: 'oid-callout', style: { background: C.raised, borderColor: answered === question.answer ? C.SAFE : C.DEADLY } },
            h('p', null, h('strong', null, answered === question.answer ? __alloT('stem.organismid.practice_right', 'Correct.') : __alloT('stem.organismid.practice_wrong', 'Not this time.')), ' ' + question.why),
            button(round.length >= PRACTICE_LENGTH ? __alloT('stem.organismid.practice_finish', 'See how it went') : __alloT('stem.organismid.practice_next', 'Next question'), advance, { primary: true })) : null
        ]));
      }

      var lookIn = { closer: ['relatives', 'finder'], shared: ['relatives', 'finder'], ranks: ['tree'], names: ['tree'], clades: ['relatives', 'clades'] };
      var missed = PRACTICE_SKILLS.filter(function (skill) { return round.some(function (row) { return row.skill === skill && !row.right; }); });
      return h('div', { className: 'oid-view' }, card({ 'aria-labelledby': 'oid-practice-summary' }, [
        h('h2', { key: 't', id: 'oid-practice-summary', tabIndex: -1, 'data-oid-focus': true }, run.finished && round.length
          ? fill(__alloT('stem.organismid.practice_score', '{right} of {total} correct'), { right: round.filter(function (row) { return row.right; }).length, total: round.length })
          : __alloT('stem.organismid.practice_title', 'Practice classifying')),
        h('p', { key: 'p', style: { color: C.muted } }, __alloT('stem.organismid.practice_intro', 'Eight questions a round, built fresh each time. Skills you miss come up more often.')),
        run.finished && missed.length ? h('div', { key: 'm' },
          h('h3', null, __alloT('stem.organismid.practice_look', 'Worth another look')),
          h('div', { className: 'oid-row' }, missed.map(function (skill) {
            return button(skillNames[skill], function () { patchState(lookIn[skill][1] ? { relMode: lookIn[skill][1] } : {}); selectView(lookIn[skill][0]); focusObservation('oid-view-panel'); }, { key: skill });
          }))) : null,
        button(run.finished ? __alloT('stem.organismid.practice_again', 'Practice again') : __alloT('stem.organismid.practice_start', 'Start practicing'), begin, { key: 'b', primary: true }),
        h('h3', { key: 'h' }, __alloT('stem.organismid.practice_skills', 'Your skills')),
        h('ul', { key: 'l', className: 'oid-skill-list' }, PRACTICE_SKILLS.map(function (skill) {
          var row = plainObject(log[skill]);
          var tries = Math.max(0, Number(row.tries) || 0);
          return h('li', { key: skill, style: { borderColor: C.border } }, h('span', null, skillNames[skill]),
            h('span', { style: { color: C.muted } }, (tries ? fill(__alloT('stem.organismid.skill_row', '{right} of {tries} right'), { right: Math.min(tries, Number(row.right) || 0), tries: tries }) : __alloT('stem.organismid.skill_new', 'Not tried yet')) + (mastered[skill] ? ' · ' + __alloT('stem.organismid.skill_mastered', 'four in a row ✓') : '')));
        }))
      ]));
    }

    var body;
    if (activeView === 'relatives') body = renderRelativesView();
    else if (activeView === 'evidence') body = renderEvidenceView();
    else if (activeView === 'keys') body = renderKeysView();
    else if (activeView === 'practice') body = renderPracticeView();
    else if (activeView === 'observe') body = renderObservationView();
    else if (activeView === 'groups') body = renderGroupsView();
    else if (activeView === 'lookalikes') body = renderLookalikesView();
    else if (activeView === 'learn') body = renderLearnView();
    else if (activeView === 'photo') body = renderPhotoView();
    else body = renderTreeView();

      var seenCount = seenTaxa(d);
      var journalCount = observationJournal(d && d.observationJournal).length;

      var exportOrganismSheetHtml = function () {
        var esc = function (s) {
          return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        };
        var selNode = NODE_BY_NAME[selectedName] || null;
        var lineage = selNode ? lineageOf(selectedName).map(function (n) { return n.name; }).join(' \u2192 ') : selectedName;
        var metaRows = [
          ['Active View', String(viewNames[activeView] || activeView || 'Tree')],
          ['Selected Taxon', String(selectedName || 'Amanita') + (selNode && selNode.rank ? ' (' + selNode.rank + ')' : '')],
          ['Lineage Path', String(lineage || selectedName)],
          ['Taxa Explored', String(seenCount) + ' / ' + String(ALL_NODES.length)],
          ['Lookalike Pairs Indexed', String(EDGES.length)],
          ['Field Notes Logged (Count Only)', String(journalCount)]
        ].map(function (r) {
          return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
        }).join('');
        var rankRows = RANK_LADDER.map(function (rk, idx) {
          return '<tr><td>' + esc(String(idx + 1)) + '</td><td><strong>' + esc(rk) + '</strong></td></tr>';
        }).join('');
        var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
          '<meta name="referrer" content="no-referrer"><title>Taxonomy Explorer Lab Sheet</title>' +
          '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.5;}h1{color:#14532d;margin:0 0 6px;}h2{color:#155e75;margin:18px 0 6px;font-size:16px;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top;}th{background:#ecfdf5;}.safety{border:1.5px solid #b91c1c;border-radius:8px;padding:10px 12px;background:#fef2f2;color:#7f1d1d;margin:12px 0;font-weight:600;}.box{border:1.5px solid #047857;border-radius:8px;padding:12px;background:#ecfdf5;margin-top:14px;}@media print{body{margin:0;}}@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important;}}@media (forced-colors: active){.box,.safety,th,td{border-color:CanvasText;}}</style></head><body>' +
          '<h1>AlloFlow Taxonomy Explorer Lab Sheet</h1><p>Zero-PII printable offline classification lab sheet \u00B7 Linnaean ranks, cladistics, open-citation divergence times, and lookalike safety.</p>' +
          '<div class="safety">Field Rule: ' + esc(SAFETY_BANNER) + '</div>' +
          '<table><tbody>' + metaRows + '</tbody></table>' +
          '<h2>Standard Taxonomic Rank Ladder</h2><table><thead><tr><th>Level</th><th>Rank</th></tr></thead><tbody>' + rankRows + '</tbody></table>' +
          '<div class="box"><strong>Student Classification Reflection</strong>' +
          '<p>1. Why do biologists prefer monophyletic clades (common ancestor plus all descendants) over lookalike groupings based only on appearance?<br>________________________________________________________________________</p>' +
          '<p>2. Give an example of a hazardous lookalike pair from your investigation and list two diagnostic traits that separate them:<br>________________________________________________________________________</p></div>' +
          '</body></html>';
        try {
          var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'alloflow-taxonomy-lab-sheet.html';
          a.rel = 'noopener noreferrer';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
          if (ctx && typeof ctx.announceToSR === 'function') ctx.announceToSR(__alloT('stem.organismid.sr_sheet_exported', 'Exported printable zero-PII Taxonomy Explorer Lab Sheet (.html).'));
          if (ctx && typeof ctx.addToast === 'function') ctx.addToast(__alloT('stem.organismid.toast_sheet_exported', 'Taxonomy Explorer Lab Sheet (.html) downloaded'), 'success');
        } catch (_) {}
      };

      return h('main', {
      className: 'organism-id-lab',
      'aria-label': __alloT('stem.organismid.aria_main', 'Taxonomy Explorer'),
      style: { background: C.bg, color: C.text, '--oid-focus': C.focus, '--oid-border': C.border, '--oid-muted': C.muted }
    },
      h('header', { className: 'oid-hero' },
        h('span', { className: 'oid-hero-icon', 'aria-hidden': 'true' }, '🧬'),
        h('div', { className: 'oid-hero-copy' },
          h('p', { className: 'oid-kicker' }, __alloT('stem.organismid.kicker', 'CLASSIFICATION')),
          h('h1', null, __alloT('stem.organismid.title', 'Taxonomy Explorer')),
          h('p', null, __alloT('stem.organismid.subtitle', 'How biologists sort life into boxes, why the boxes keep moving, and why a lookalike can be the difference between dinner and a liver transplant.')),
          h('div', { className: 'oid-hero-pills', role: 'list', 'aria-label': __alloT('stem.organismid.aria_stats', 'Field taxonomy summary') },
            h('span', { className: 'oid-hero-pill', role: 'listitem' }, seenCount + '/' + ALL_NODES.length + ' ' + __alloT('stem.organismid.stat_taxa', 'taxa explored')),
            h('span', { className: 'oid-hero-pill', role: 'listitem' }, EDGES.length + ' ' + __alloT('stem.organismid.stat_pairs', 'lookalike pairs')),
            h('span', { className: 'oid-hero-pill', role: 'listitem' }, journalCount + ' ' + __alloT('stem.organismid.stat_notes', 'field notes')),
            h('span', { role: 'listitem' }, h('button', {
              type: 'button',
              'data-organismid-export': 'sheet',
              onClick: exportOrganismSheetHtml,
              'aria-label': __alloT('stem.organismid.export_lab_sheet_aria', 'Export printable zero-PII Taxonomy Explorer Lab Sheet HTML'),
              className: 'oid-hero-pill',
              style: { minHeight: 44, padding: '6px 12px', fontWeight: 800, cursor: 'pointer', background: contrast ? '#000000' : 'rgba(15,23,42,0.45)', color: contrast ? '#ffff00' : '#ffffff', border: contrast ? '2px solid #facc15' : '1px solid rgba(255,255,255,0.45)', borderRadius: 999 }
            }, '\uD83D\uDDA8\uFE0F ' + __alloT('stem.organismid.export_lab_sheet', 'Lab Sheet (.html)')))
          ))
      ),

      // Not keyed for runtime translation on purpose — see the i18n policy at the
      // top of this file. English is safe; an unreviewed machine translation is not.
      h('p', { className: 'oid-safety', style: { background: C.raised, borderColor: C.DEADLY, color: C.text }, role: 'note' },
        h('strong', null, 'Field rule: '), SAFETY_BANNER),

      h('div', { className: 'oid-tabs', role: 'tablist', 'aria-label': __alloT('stem.organismid.aria_tabs', 'Taxonomy Explorer views') },
        VIEWS.map(function (view, index) {
          var isActive = view[0] === activeView;
          return h('button', {
            key: view[0], id: 'oid-tab-' + view[0], type: 'button', role: 'tab',
            'aria-selected': isActive, 'aria-controls': 'oid-view-panel', tabIndex: isActive ? 0 : -1,
            className: 'oid-tab' + (isActive ? ' is-active' : ''),
            onClick: function () { selectView(view[0]); },
            onKeyDown: function (event) { handleTabKeyDown(event, index); },
            style: {
              background: isActive ? C.raised : C.panel,
              borderColor: isActive ? C.accent : C.border,
              color: isActive ? C.text : C.muted
            }
          },
            h('span', { 'aria-hidden': 'true' }, view[1]),
            h('span', null, viewNames[view[0]]),
            view[0] === 'photo' && !PHOTO_ID_ENABLED
              ? h('span', { className: 'sr-only' }, ' ' + __alloT('stem.organismid.photo_unavailable', '(not available yet)'))
              : null);
        })),

      h('div', { id: 'oid-view-panel', role: 'tabpanel', tabIndex: 0, 'data-oid-focus': true, 'aria-labelledby': 'oid-tab-' + activeView }, body),

      h('div', { id: 'oid-live-region', className: 'sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, d._liveStatus || ''),

      h('p', { className: 'oid-footer', style: { color: C.muted } },
        __alloT('stem.organismid.footer', 'Taxonomy Explorer · Ranks are conventions · No photograph makes a wild organism safe'))
    );
  }

  function injectOrganismStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('organism-id-lab-styles')) return;
    var style = document.createElement('style');
    style.id = 'organism-id-lab-styles';
    style.textContent = [
      '.organism-id-lab{min-height:100%;padding:18px;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;line-height:1.55}',
      '.organism-id-lab *{box-sizing:border-box}',
      '.organism-id-lab button{font:inherit;cursor:pointer}',
      '.organism-id-lab :is(button,a,input,select,textarea,summary){touch-action:manipulation}',
      '.organism-id-lab :is(button,a,input,select,textarea,summary):focus-visible,.organism-id-lab [data-oid-focus]:focus{outline:3px solid var(--oid-focus);outline-offset:3px}',
      '@media(forced-colors:active){.organism-id-lab :is(button,a,input,select,textarea,summary):focus-visible,.organism-id-lab [data-oid-focus]:focus{outline-color:Highlight}}',
      '.organism-id-lab .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',
      '.organism-id-lab .is-latin{font-family:Georgia,"Iowan Old Style",Palatino,serif;font-style:italic}',
      '.oid-hero{display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:20px;border-radius:18px;background:linear-gradient(135deg,#14532d,#2f6b57 55%,#155e75);color:#fff;box-shadow:0 14px 30px rgba(20,83,45,.22)}',
      // The gradient makes axe mark the three hero text nodes INCOMPLETE, so the
      // contrast is verified by hand instead (2026-08-23): white text against every
      // stop, at the lowest opacity used, is 5.05:1 at worst (#fff@.85 on #2f6b57,
      // the lightest stop) and 9.11:1 at best -- all clear AA. The other 28
      // "incomplete" nodes are the caret/dot glyphs, which axe skips as non-text.
      '.oid-hero-icon{display:grid;place-items:center;width:64px;height:64px;flex:0 0 64px;border:1px solid rgba(255,255,255,.4);border-radius:16px;background:rgba(255,255,255,.14);font-size:34px}',
      '.oid-hero-copy{flex:1 1 14em;min-width:0;overflow-wrap:anywhere}.oid-kicker{margin:0;font-size:11px;font-weight:900;letter-spacing:.14em;opacity:.9}',
      '.oid-hero h1{margin:2px 0 4px;font-size:clamp(24px,4vw,38px);line-height:1.1}',
      '.oid-hero p{margin:0;max-width:720px;font-size:14px;opacity:.95}',
      '.oid-hero-pills{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}',
      '.oid-hero-pill{display:inline-flex;align-items:center;padding:3px 10px;border:1px solid rgba(255,255,255,.38);border-radius:999px;background:rgba(0,0,0,.22);color:#ffffff;font-size:11px;font-weight:800}',
      '.oid-plate{margin:0 0 12px;padding:8px;border:1px solid;border-radius:11px}',
      '.oid-plate svg{display:block;width:100%;height:auto}',
      '.oid-plate-cap{margin:6px 2px 0;font-size:11px;line-height:1.4;font-weight:600}',
      '.oid-filter-bar{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 14px}',
      '.oid-filter-chip{min-height:36px;padding:5px 12px;border:1px solid;border-radius:999px;font-size:12px;font-weight:750;transition:border-color .15s,background .15s}',
      '.oid-edge-viz-wrap{grid-column:1/-1;margin-bottom:4px}',
      '.oid-edge-viz{display:block;width:100%;max-width:440px;height:auto}',
      '.oid-example-preview{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:10px 0 12px;padding:10px 12px;border:1px solid;border-radius:10px}',
      '.oid-example-svg{width:110px;height:88px;flex:0 0 110px;display:block}',
      '.oid-key-diagram{margin:10px 0 12px;padding:10px;border:1px solid;border-radius:11px}',
      '.oid-key-diagram svg{display:block;width:100%;height:auto}',
      '.oid-safety{display:block;margin:14px 0 0;padding:11px 13px;border:1px solid;border-left-width:5px;border-radius:10px;font-size:13px}',
      '.oid-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 16px}',
      '.oid-tab{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:8px 14px;border:1px solid;border-radius:10px;font-size:13px;font-weight:700}',
      '.oid-tab.is-active{font-weight:900}',
      '.oid-intro{max-width:70ch;margin:0 0 14px;font-size:14px}',
      '.oid-legend{display:flex;gap:14px;flex-wrap:wrap;margin:0 0 14px;padding:0;list-style:none;font-size:11px}',
      '.oid-legend li{display:inline-flex;align-items:center;gap:6px}',
      '.oid-swatch{width:10px;height:10px;flex:0 0 10px;border-radius:3px}',
      '.oid-explorer{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:20px;align-items:start}',
      '.oid-tree-help{margin:0 0 14px;font-size:13px;max-width:75ch}',
      '.oid-treewrap{min-width:0;padding:6px}',
      '.oid-tree,.oid-tree ul{margin:0;padding:0;list-style:none}',
      '.oid-tree .oid-tree-children{margin-left:clamp(3px,1vw,10px);padding-left:clamp(3px,1vw,6px);border-left:1px solid}',
      '.oid-node-row{display:flex;align-items:center;gap:2px}',
      '.oid-caret{display:grid;place-items:center;width:26px;height:34px;flex:0 0 26px;border:1px solid transparent;border-radius:6px;background:none;font-size:11px;cursor:pointer}',
      '.oid-caret-empty{cursor:default}',
      '.oid-node{display:grid;grid-template-columns:9px minmax(0,1fr) auto;align-items:center;column-gap:9px;row-gap:2px;flex:1;min-width:0;min-height:34px;padding:4px 9px;border:1px solid;border-radius:8px;text-align:left}',
      '.oid-tier-dot{width:9px;height:9px;flex:0 0 9px;border-radius:50%}',
      '.oid-tier-dot-empty{background:transparent}',
      '.oid-node-name{min-width:0;overflow-wrap:anywhere;font-size:14px;font-weight:600}',
      '.oid-node-rank{min-width:0;overflow-wrap:anywhere;font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}',
      '.oid-detail{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow-y:auto;padding:16px;border:1px solid;border-radius:13px}',
      '.oid-detail-name{margin:0;font-size:19px;font-weight:700}',
      '.oid-detail-rank{margin:3px 0 12px;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}',
      '.oid-show-in-tree{display:block;max-width:100%;min-height:44px;padding:8px 12px;margin:0 0 12px;border:1px solid;border-radius:8px;white-space:normal;overflow-wrap:anywhere}',
      '.oid-detail-tier{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:12px}',
      '.oid-detail-rule{margin:0 0 8px;font-size:12px}',
      '.oid-badge{padding:2px 7px;border:1px solid;border-radius:5px;font-size:9px;font-weight:900;letter-spacing:.08em}',
      '.oid-note{margin:10px 0 0;padding:10px 12px;border:1px solid;border-radius:9px;font-size:13px;line-height:1.5}',
      '.oid-detail-block{margin-top:14px}',
      '.oid-detail-block h3{margin:0 0 6px;font-size:10px;font-weight:900;letter-spacing:.08em;text-transform:uppercase}',
      '.oid-species-list{margin:0;padding:0;list-style:none;font-size:13px}',
      '.oid-species-list li{margin:4px 0}',
      '.oid-link{display:inline-flex;align-items:center;min-width:24px;min-height:24px;padding:0;border:0;background:none;font-weight:700;text-decoration:underline;text-underline-offset:2px}',
      '.oid-lineage{margin:0;padding:0;list-style:none;font-size:12px}',
      '.oid-lineage li{display:flex;gap:8px;align-items:baseline;margin:3px 0}',
      '.oid-lineage-rank{flex:0 0 64px;font-size:9px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}',
      '.oid-lineage-name{font-weight:650}',
      '.oid-catgrid{display:grid;gap:13px}',
      '.oid-catblock{padding:15px 16px;border:1px solid;border-left-width:5px;border-radius:12px}',
      '.oid-catblock h2{display:flex;align-items:center;gap:9px;margin:0 0 4px;font-size:15px}',
      '.oid-cat-desc{margin:0 0 11px;font-size:13px}',
      '.oid-chips{display:flex;flex-wrap:wrap;gap:7px;margin:0;padding:0;list-style:none}',
      '.oid-chip{min-height:34px;padding:5px 11px;border:1px solid;border-radius:999px;font-size:12.5px}',
      '.oid-edges{display:grid;gap:11px;margin:0;padding:0;list-style:none}',
      '.oid-edge{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:center;padding:13px 15px;border:1px solid;border-radius:12px}',
      '.oid-edge-side{min-width:0;display:grid;gap:1px}',
      '.oid-edge-label{font-size:9px;font-weight:800;letter-spacing:.09em;text-transform:uppercase}',
      '.oid-edge-common{font-size:14px;font-weight:650}',
      '.oid-edge-latin{font-size:12.5px}',
      '.oid-edge-vs{display:grid;justify-items:center;gap:2px;font-size:9px;font-weight:800;letter-spacing:.07em}',
      '.oid-edge-arrow{font-size:17px}',
      '.oid-edge-tell{grid-column:1/-1;margin:3px 0 0;padding-top:9px;border-top:1px dashed;font-size:13px}',
      '.oid-explain{display:grid;gap:10px}',
      '.oid-expcard{border:1px solid;border-radius:12px;overflow:hidden}',
      '.oid-exp-heading{margin:0;font-size:inherit;font-weight:inherit}',
      '.oid-exp-head{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:14px 16px;border:0;background:none;color:inherit;text-align:left}',
      // Keep the ring inside the clipped card, including the host's important focus offset.
      '.organism-id-lab .oid-exp-head:focus-visible{outline-offset:-4px!important}',
      '.oid-exp-index{font-size:11px;font-weight:900;letter-spacing:.06em}',
      '.oid-exp-title{flex:1;font-size:15px;font-weight:700}',
      '.oid-exp-toggle{font-size:17px;font-weight:700}',
      '.oid-exp-body{padding:0 16px 16px;font-size:13.5px}',
      '.oid-exp-body p{margin:0 0 10px;line-height:1.6}',
      '.oid-callout{padding:11px 13px;border:1px solid;border-left-width:4px;border-radius:9px}',
      '.oid-ladder-card{margin-top:14px;padding:15px 16px;border:1px solid;border-radius:12px}',
      '.oid-ladder-card h2{margin:0 0 10px;font-size:15px}',
      '.oid-ladder{display:grid;gap:5px;margin:0 0 11px;padding:0;list-style:none}',
      '.oid-ladder li{display:flex;align-items:center;gap:10px}',
      '.oid-ladder-bar{height:13px;border-radius:4px}',
      '.oid-ladder-label{flex:0 0 auto;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}',
      '.oid-pending{padding:17px 18px;border:1px solid;border-left-width:5px;border-radius:13px}',
      '.oid-pending h2{margin:0 0 8px;font-size:17px}',
      '.oid-pending p{margin:0 0 10px;font-size:13.5px;line-height:1.6;max-width:72ch}',
      '.oid-pending-list{margin:0;padding-left:20px;font-size:13px;line-height:1.6}',
      '.oid-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;align-items:center}',
      '.oid-stack{display:grid;gap:8px;margin:12px 0;max-width:560px}',
      '.oid-small{font-size:12px;line-height:1.45}',
      '.oid-btn{min-height:44px;padding:8px 14px;border:1px solid;border-radius:9px;font-size:13.5px;font-weight:650;text-align:left;overflow-wrap:anywhere}',
      '.oid-btn[aria-pressed="true"]{border-width:2px;font-weight:800}',
      '.oid-btn:disabled{opacity:.55;cursor:not-allowed}',
      '.oid-btn[aria-disabled="true"]{cursor:default}',
      '.oid-card{margin:0 0 14px;padding:15px 16px;border:1px solid;border-radius:12px;min-width:0}',
      '.oid-card h2{margin:0 0 8px;font-size:17px;font-weight:800;line-height:1.35}',
      '.oid-card h3{margin:14px 0 6px;font-size:13.5px;font-weight:800}',
      '.oid-card p{margin:0 0 10px;max-width:72ch;font-size:14px}',
      '.oid-card p.oid-small{font-size:12px}',
      '.oid-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}',
      '.oid-field{display:grid;gap:4px;min-width:0;max-width:460px}',
      '.oid-field label,.oid-search label,.oid-key-step>label{font-size:13px;font-weight:700}',
      '.oid-field select,.oid-search input,.oid-key-step select{width:100%;min-height:44px;padding:8px 10px;border:1px solid;border-radius:8px;font:inherit;font-size:14px}',
      '.oid-tools{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:flex-start;margin:0 0 12px}.oid-tools>.oid-row{margin:20px 0 0}',
      '.oid-search{flex:1 1 260px;min-width:0;max-width:560px}.oid-search p{margin:4px 0 0;min-height:17px}',
      '.oid-results{display:grid;gap:5px;margin:6px 0 0;padding:0;list-style:none}',
      '.oid-result{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:baseline;width:100%;min-height:44px;padding:8px 12px;border:1px solid;border-radius:8px;text-align:left}',
      '.oid-split{max-width:680px;margin:6px auto 12px}',
      '.oid-split ol{margin:0;padding:0;list-style:none;display:grid;justify-items:center}',
      '.oid-split li{display:grid;justify-items:center;gap:1px;max-width:100%;padding:6px 14px;border:1px solid;border-radius:9px;font-size:14px;font-weight:650;text-align:center;overflow-wrap:anywhere;position:relative}',
      '.oid-split li.is-shared{border-width:3px}',
      '.oid-split .oid-trunk li{margin-bottom:14px}',
      '.oid-split .oid-trunk li::after{content:"";position:absolute;top:100%;left:50%;height:14px;border-left:3px solid var(--oid-line)}',
      '.oid-fork{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;position:relative}',
      '.oid-fork::before{content:"";position:absolute;top:0;left:25%;right:25%;border-top:3px solid var(--oid-line)}',
      '.oid-fork li{margin-top:14px}',
      '.oid-fork li::before{content:"";position:absolute;bottom:100%;left:50%;height:14px;border-left:3px solid var(--oid-line)}',
      '.oid-clade-layout{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px;align-items:start}',
      '.oid-clade-board{min-width:0;margin:0 0 14px;padding:10px 14px 14px;border:1px solid;border-radius:12px}',
      '.oid-clade-board legend{padding:0 6px;font-size:14px;font-weight:800}',
      '.oid-clade-grid{display:grid;grid-template-columns:minmax(84px,1fr) minmax(0,190px);gap:4px;align-items:start}',
      '.oid-clade-grid.is-small{max-width:460px;margin:8px 0}',
      '.oid-clade-svg{display:block;width:100%;overflow:visible}',
      '.oid-clade-tip{display:flex;align-items:center;gap:7px;height:34px;padding-left:8px;font-size:14px;line-height:1.1;cursor:pointer}',
      '.oid-clade-tip input{width:20px;height:20px;flex:0 0 20px;margin:0}',
      '.oid-plain-list{margin:0;padding:0;list-style:none}.oid-plain-list .oid-clade-tip{cursor:default}',
      '.oid-clade-side{min-width:0}',
      '.oid-check{display:flex;align-items:center;gap:9px;min-height:44px;margin:0 0 10px;font-size:13.5px;cursor:pointer}.oid-check input{width:20px;height:20px;flex:0 0 20px;margin:0}',
      '.oid-missions{display:grid;gap:9px;margin:0;padding:0;list-style:none;font-size:13.5px}.oid-missions li{display:grid;grid-template-columns:18px minmax(0,1fr);gap:7px}',
      '.oid-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:10px 0;padding:0;list-style:none}',
      '.oid-gallery li{display:grid;justify-items:center;gap:3px;padding:8px 6px;border:1px solid;border-radius:10px;font-size:13px;font-weight:700;text-align:center}',
      '.oid-gallery-icon{font-size:34px;line-height:1.3}',
      '.oid-critter{display:block;width:100%;max-width:110px;height:auto}',
      '.oid-summary{min-height:44px;padding:10px 2px;font-size:13.5px;font-weight:700;cursor:pointer}',
      '.oid-facts{display:grid;gap:7px;margin:0 0 6px;padding-left:18px;font-size:13px}',
      '.oid-key-step{min-width:0;padding:11px 12px;border:1px solid;border-radius:10px}',
      '.oid-key-step p{margin:6px 0 0;font-size:13px}',
      '.oid-key-branches{display:grid;gap:10px;margin:10px 0 0;padding:0 0 0 10px;border-left:3px solid;list-style:none}',
      '.oid-key-step p.oid-key-answer{margin:0 0 4px;font-size:13px;font-weight:800}',
      '.oid-key-step p.oid-key-end{display:inline-block;margin:0;padding:6px 12px;border:2px solid;border-radius:8px;font-size:14px;font-weight:700}',
      '.oid-couplets{display:grid;gap:10px;margin:0 0 10px;padding:0;list-style:none;font-size:14px}.oid-couplets span{display:block;overflow-wrap:anywhere}',
      '.oid-mystery{display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr);gap:14px;margin-top:12px;padding:12px;border:1px solid;border-radius:10px}.oid-mystery .oid-critter{max-width:150px}',
      '.oid-skill-list{display:grid;margin:0;padding:0;list-style:none;font-size:14px}.oid-skill-list li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 14px;padding:9px 0;border-top:1px solid}',
      '.oid-ev-layout{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:14px;align-items:start}',
      '.oid-ev-table{width:100%;border-collapse:collapse;font-size:13.5px}',
      '.oid-ev-table :is(th,td){padding:7px 4px;border-bottom:1px solid var(--oid-line);text-align:center;vertical-align:middle}',
      '.oid-ev-table tbody th,.oid-ev-table thead th:first-child{text-align:left;font-weight:650;overflow-wrap:anywhere}',
      '.oid-ev-table td{font-size:16px;font-weight:800}',
      '.oid-ev-who{min-width:30px;font-size:12px}.oid-ev-who>span{display:block}.oid-ev-who>span:first-child{font-size:20px;line-height:1.2}',
      '.oid-ev-table .has-how :is(th,td){padding-bottom:0;border-bottom:0}.oid-ev-table td.oid-ev-how{padding:1px 4px 8px;font-size:12.5px;font-weight:500;text-align:left}',
      '.oid-ev-icons{white-space:normal;overflow-wrap:anywhere}',
      '.oid-ev-table.is-numbers{width:auto;max-width:100%}.oid-ev-table.is-numbers :is(th,td){padding:3px;border-bottom:0}.oid-ev-table.is-numbers tbody th{padding-right:8px}.oid-ev-table.is-numbers .oid-ev-who{max-width:104px;vertical-align:bottom}',
      '.organism-id-lab .oid-ev-table.is-numbers td .oid-ev-cell{width:100%;min-width:46px;overflow-wrap:normal;min-height:44px;padding:4px 2px;border:1px solid;border-radius:8px;white-space:nowrap;font-size:15px!important;font-weight:750!important}',
      '.oid-ev-groups{display:grid;gap:8px;margin:0 0 12px}.oid-ev-group{display:flex;gap:6px;min-width:0}.oid-ev-group>.oid-btn:first-child{flex:1 1 auto;min-width:0}',
      '.oid-ev-draw{display:grid;grid-template-columns:minmax(0,1fr) max-content;gap:6px;max-width:560px;margin:8px 0 12px}',
      '.oid-ev-lines{position:relative;min-width:0}',
      '.oid-ev-tip{display:flex;align-items:center;gap:6px;max-width:150px;font-size:14px;line-height:1.1}',
      '.oid-ev-marks{position:absolute;transform:translate(-50%,-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:2px;width:max-content;max-width:54px}.oid-ev-marks.is-root{transform:translate(0,-50%);max-width:26px}',
      '.oid-ev-marks>span{padding:0 3px;border:1.5px solid;border-radius:5px;font-size:12px;line-height:16px;font-weight:800}',
      '.oid-ev-letters{display:flex;flex-wrap:wrap;gap:8px 12px;margin:8px 0 10px}',
      '.oid-ev-block>div{display:flex}.oid-ev-at{display:block;font-size:11px;line-height:1.2}',
      '.oid-ev-pairing{display:grid;justify-items:center;width:15px;border:1.5px solid transparent;border-radius:4px;font:600 13px/1.35 ui-monospace,SFMono-Regular,Consolas,monospace}.oid-ev-pairing.is-different{font-weight:900}',
      '.oid-hunt{display:grid;gap:12px;min-width:0}.oid-hunt>*{margin:0}',
      '.oid-hunt-gallery{grid-template-columns:repeat(auto-fill,minmax(96px,1fr))}.oid-hunt-gallery li.has-button{display:block;padding:0;border:0}.oid-hunt-gallery .oid-gallery-icon{font-size:28px}',
      '.oid-hunt-pick{display:grid;justify-items:center;align-content:start;gap:3px;width:100%;height:100%;min-height:78px;padding:8px 6px;border:1px solid;border-radius:10px;font:inherit;cursor:pointer}',
      '.oid-hunt-gallery li.is-out{border-style:dashed}.oid-hunt-gallery li.is-out .oid-gallery-icon{filter:grayscale(1);opacity:.45}.oid-hunt-out{font-size:12px;font-weight:500}',
      '.oid-hunt-asks{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin:8px 0;padding:0;list-style:none}.oid-hunt-asks .oid-btn{width:100%;height:100%}.oid-hunt-cut{display:block;font-size:12px;font-weight:500}',
      '.oid-hunt-peek{display:flex;align-items:center;gap:8px;min-height:44px;font-size:13.5px;font-weight:650}.oid-hunt-peek input{width:20px;height:20px;flex:0 0 20px}',
      '.oid-hunt-log{display:grid;gap:10px;margin:0 0 10px;padding-left:22px}.oid-hunt-log p{margin:0 0 4px}',
      '.oid-hunt-bar{display:flex;height:12px;max-width:420px;margin:0 0 4px;border:1px solid;border-radius:6px;overflow:hidden}.oid-hunt-bar>span{display:block;height:100%}',
      '.organism-id-lab .oid-btn.oid-hunt-answer{min-width:96px;text-align:center}',
      '.oid-time-grid{display:grid;grid-template-columns:minmax(0,1fr) max-content;align-items:start}.oid-time-plot{position:relative;min-width:0}',
      '.oid-time-tip{display:flex;align-items:center;gap:6px;height:30px;padding-left:8px;font-size:14px;line-height:1.1}',
      '.oid-time-axis{position:relative;height:20px}.oid-time-axis>span{position:absolute;transform:translateX(-50%)}',
      '.oid-time-spot,.oid-time-badge{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;min-width:22px;height:22px;padding:0 3px;border:1.5px solid;border-radius:11px;font-size:12px;line-height:1;font-weight:800}.oid-time-badge{border-radius:6px;height:20px}',
      '.oid-time-slider{margin:8px 0 4px}.oid-time-slider label{display:block;font-size:14px}.oid-time-slider input{display:block;width:100%;min-height:44px;margin:0}.oid-time-ends{display:flex;justify-content:space-between}',
      '.oid-time-lines{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:0 0 10px;padding:0;list-style:none}.oid-time-lines .oid-btn{width:100%;height:100%}',
      '@media(max-width:900px){.oid-clade-layout,.oid-ev-layout{grid-template-columns:minmax(0,1fr)}}',
      '@media(max-width:620px){.oid-ev-table:not(.is-numbers) .oid-ev-name,.oid-ev-table.is-numbers thead .oid-ev-name{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}.oid-ev-table{position:relative;font-size:13px}.organism-id-lab .oid-ev-table:not(.is-numbers) thead .oid-ev-who{min-width:27px;overflow-wrap:normal;word-break:normal;padding:4px 1px;font-size:11px;white-space:nowrap}.oid-ev-table.is-numbers :is(th,td){padding:2px}.oid-ev-table.is-numbers tbody th{width:88px;max-width:88px;padding-right:4px;font-size:12px;line-height:1.25}.oid-ev-tip{max-width:112px;font-size:13px}}',
      '@media(max-width:480px){.oid-card{padding:11px 11px}.oid-clade-board{padding:6px 8px 10px}.oid-clade-grid{grid-template-columns:minmax(70px,1fr) minmax(0,170px)}.oid-key-step{padding:8px}.oid-key-branches{padding-left:6px}.oid-mystery{grid-template-columns:minmax(0,1fr)}.oid-split li{padding:5px 8px;font-size:13px}}',
      '.oid-footer{margin:16px 0 0;text-align:center;font-size:10px}',
      '@media(max-width:900px){.oid-explorer{grid-template-columns:1fr}.oid-detail{position:static;max-height:none;overflow-y:visible}}',
      '@media(max-width:620px){.organism-id-lab{padding:8px}.oid-hero{align-items:flex-start;gap:10px;padding:11px 12px;border-radius:14px}.oid-hero-icon{width:40px;height:40px;flex:0 0 40px;border-radius:11px;font-size:21px}.oid-hero h1{margin:1px 0 3px;font-size:20px}.oid-hero p{font-size:12px;line-height:1.35}.oid-hero-pills{gap:5px;margin-top:6px}.oid-hero-pill{padding:2px 7px;font-size:10px}.oid-safety{margin-top:8px;padding:7px 10px;font-size:12px;line-height:1.35}.oid-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:8px 0 8px}.oid-tab{justify-content:center;padding:5px 7px;font-size:12px;line-height:1.2;gap:5px}.oid-edge{grid-template-columns:1fr}.oid-edge-vs{justify-items:start}.oid-lineage li{flex-wrap:wrap}.oid-node{grid-template-columns:9px minmax(0,1fr)}.oid-node-rank{grid-column:2}}',
      '@keyframes oidReticleOrbit{from{stroke-dashoffset:32}to{stroke-dashoffset:0}}',
      '@keyframes oidLensBloom{0%,100%{opacity:.52;transform:scale(.985)}50%{opacity:1;transform:scale(1.018)}}',
      '@keyframes oidFocusLock{0%,100%{opacity:.22;transform:scale(.975)}50%{opacity:.58;transform:scale(1.025)}}',
      '@keyframes oidBranchFlow{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}',
      '@keyframes oidSpecimenShimmer{0%,100%{opacity:.34}50%{opacity:.76}}',
      '@keyframes oidBeaconPulse{0%,100%{opacity:.16;transform:scale(.92)}50%{opacity:.52;transform:scale(1.24)}}',
      '.organism-id-lab .oid-reticle-orbit{animation:oidReticleOrbit 5.6s linear infinite}',
      '.organism-id-lab .oid-lens-bloom{transform-box:fill-box;transform-origin:center;animation:oidLensBloom 3.8s ease-in-out infinite}',
      '.organism-id-lab .oid-focus-lock{transform-box:fill-box;transform-origin:center;animation:oidFocusLock 2.8s ease-in-out infinite}',
      '.organism-id-lab .oid-branch-flow{animation:oidBranchFlow 2.2s linear infinite}',
      '.organism-id-lab .oid-specimen-shimmer{animation:oidSpecimenShimmer 3.4s ease-in-out infinite}',
      '.organism-id-lab .oid-beacon{transform-box:fill-box;transform-origin:center;animation:oidBeaconPulse 2.6s ease-in-out infinite}',
      '@media(prefers-reduced-motion:reduce){.organism-id-lab *{animation:none!important;transition:none!important}}',
      '.theme-contrast .organism-id-lab .oid-reticle-orbit,.theme-contrast .organism-id-lab .oid-lens-bloom,.theme-contrast .organism-id-lab .oid-focus-lock,.theme-contrast .organism-id-lab .oid-branch-flow,.theme-contrast .organism-id-lab .oid-specimen-shimmer,.theme-contrast .organism-id-lab .oid-beacon{animation:none!important}',
      '.theme-contrast .organism-id-lab .oid-motion-deco{opacity:0!important;display:none!important}',
      '.theme-contrast .oid-hero{background:#000000!important;border:2px solid #facc15;box-shadow:none;color:#ffff00}',
      '.theme-contrast .oid-hero-pill{background:#000000!important;border-color:#facc15;color:#ffff00}',
      '@media(forced-colors:active){.organism-id-lab *{forced-color-adjust:auto}.oid-hero{background:Canvas;color:CanvasText}.oid-tier-dot,.oid-swatch{border:1px solid CanvasText}}',
      '@media print{.organism-id-lab{background:#ffffff!important;color:#000000!important;padding:0!important}.oid-tabs,.oid-filter-bar,.oid-no-print,.oid-show-in-tree{display:none!important}.oid-hero{background:#ffffff!important;color:#000000!important;border:2px solid #000000!important;box-shadow:none!important}.oid-hero-pill{background:#ffffff!important;color:#000000!important;border-color:#000000!important}.oid-explorer{grid-template-columns:1fr!important}.oid-detail,.oid-compare-card,.oid-catblock,.oid-edge,.oid-expcard{break-inside:avoid;background:#ffffff!important;color:#000000!important;border-color:#000000!important;box-shadow:none!important}}'
    ].join('\n');
    document.head.appendChild(style);
  }

  window.StemLab.registerTool('organismId', {
    label: 'Taxonomy Explorer',
    title: 'Taxonomy Explorer',
    icon: '\uD83D\uDC1E',
    desc: 'Explore a ranked tree of life, find shared ancestors, test real and false groups in Clade Lab, solve Evidence Lab puzzles, write your own identification key, play Mystery hunt, and practice.',
    description: 'Explore a ranked tree of life, find shared ancestors, test real and false groups in Clade Lab, write your own identification key, and practice.',
    category: 'science',
    color: 'emerald',
    gradeRange: '4-12',
    themeMode: 'native',
    aliases: ['taxonomy', 'classification', 'organism id', 'identify organism', 'linnaean', 'cladistics', 'species', 'kingdom phylum class', 'lookalikes', 'mimicry', 'dichotomous key', 'tree of life', 'genus', 'mushroom identification', 'common ancestor', 'cladogram', 'clade', 'monophyletic', 'binomial names', 'scientific names'],
    questDataKey: 'organismId',
    questHooks: [
      {
        id: 'explore_tree', label: 'Open ten branches of the tree', icon: '🌳',
        check: function (d) { return seenTaxa(d) >= 10; },
        progress: function (d) { return Math.min(10, seenTaxa(d)) + '/10'; }
      },
      {
        id: 'find_amanita', label: 'Find the family where edible and deadly split apart', icon: '🍄',
        check: function (d) { return !!(d && d.seen && d.seen.Amanita && d.seen.Agaricus); },
        progress: function (d) {
          var seen = (d && d.seen) || {};
          return ((seen.Amanita ? 1 : 0) + (seen.Agaricus ? 1 : 0)) + '/2';
        }
      },
      {
        id: 'read_explainer', label: 'Read a Taxonomy 101 section', icon: '📖',
        // Folding a lesson away used to undo this quest.
        check: function (d) { return hasReadLesson(d); },
        progress: function (d) { return hasReadLesson(d) ? 'Done!' : 'Not yet'; }
      },
      {
        id: 'compare_pairs', label: 'Compare three pairs of living things', icon: '🔗',
        check: function (d) { return Object.keys(plainObject(d && d.relSeen)).length >= 3; },
        progress: function (d) { return Math.min(3, Object.keys(plainObject(d && d.relSeen)).length) + '/3'; }
      },
      {
        id: 'clade_missions', label: 'Finish three Clade Lab missions', icon: '🌿',
        check: function (d) { return missionsDone(d) >= 3; },
        progress: function (d) { return Math.min(3, missionsDone(d)) + '/3'; }
      },
      {
        id: 'place_fossils', label: 'Place three fossils on the time tree', icon: '🦴',
        check: function (d) { return timeFossilsDone(d) >= 3; },
        progress: function (d) { return Math.min(3, timeFossilsDone(d)) + '/3'; }
      },
      {
        id: 'evidence_trees', label: 'Solve two tree puzzles in Evidence Lab', icon: '🧬',
        check: function (d) { return evSolved(d) >= 2; },
        progress: function (d) { return Math.min(2, evSolved(d)) + '/2'; }
      },
      {
        id: 'build_key', label: 'Write a key that sorts all eight', icon: '🔑',
        check: function (d) { return Object.keys(plainObject(d && d.keyDone)).length > 0; },
        progress: function (d) { return Object.keys(plainObject(d && d.keyDone)).length > 0 ? 'Done!' : 'Not yet'; }
      },
      {
        id: 'practice_round', label: 'Finish a practice round', icon: '🎯',
        check: function (d) { return Number(d && d.practiceRounds) >= 1; },
        progress: function (d) { return Number(d && d.practiceRounds) >= 1 ? 'Done!' : 'Not yet'; }
      },
      {
        id: 'compare_taxa', label: 'Compare two taxa to find their common ancestor', icon: '🌿',
        check: function (d) { return Number(d && d.compareCount) >= 1; },
        progress: function (d) { return Number(d && d.compareCount) >= 1 ? 'Done!' : '0/1'; }
      }
    ],
    testHooks: {
      compareTaxaLineage: compareTaxaLineage,
      comparePresets: COMPARE_PRESETS,
      time: { splits: TIME_SPLITS, protein: TIME_PROTEIN, span: TIME_SPAN, fossils: TIME_FOSSILS, events: TIME_EVENTS, of: timeOf, lines: timeLines, shared: timeShared, asks: timeAsks, window: timeWindow, grade: timeGrade, round: timeRound },
      hunt: { items: HUNT_ITEMS, ids: HUNT_IDS, traits: HUNT_TRAITS, steps: huntSteps, left: huntLeft, cut: huntCut, yes: huntYes, item: huntItem, best: huntBest, par: huntPar, review: huntReview, words: huntQuestions },
      evidence: { puzzles: EV_PUZZLES, sets: EV_SETS, protein: EV_PROTEIN, tips: evTips, key: evKey, clades: evClades, forest: evForest, join: evJoin, split: evSplit, score: evScore, hint: evHint, spots: evSpots, distance: evDistance, smallest: evSmallest, neverChanged: evNeverChanged },
      observationEvidenceReview:observationEvidenceReview, observationExampleId:observationExampleId,
      observationRoute: observationRoute, compareObservations: compareObservations, observationJournal: observationJournal, observationMarkdown: observationMarkdown,
      photoIdEnabled: function () { return PHOTO_ID_ENABLED; },
      tierOrder: TIER_ORDER.slice(),
      rankLadder: RANK_LADDER.slice(),
      nodeNames: function () { return ALL_NODES.map(function (n) { return n.name; }); },
      nodeByName: function (name) { return NODE_BY_NAME[name] || null; },
      lineageOf: function (name) { return lineageOf(name).map(function (n) { return n.name; }); },
      tieredNodes: function (tier) { return tieredNodes(tier).map(function (n) { return n.name; }); },
      groupMembers: function (key, exclude) { return groupMembers(key, exclude).map(function (n) { return n.name; }); },
      visibleTreeNames: function (collapsedMap) { return visibleTreeNames(collapsedMap); },
      treeDomId: function (name) { return treeDomId(name); },
      leafNames: function () { return LEAF_NODES.map(function (n) { return n.name; }); },
      gbifRanks: GBIF_RANKS, defaultCollapsed: DEFAULT_COLLAPSED, fullLineage: fullLineage, sharedGroup: sharedGroup, searchTaxa: searchTaxa, relativePairs: RELATIVE_PAIRS,
      cladeTips: CLADE_TIPS, cladeNodes: CLADE_NODES, cladePresets: CLADE_PRESETS, cladeMissions: CLADE_MISSIONS, cladeWords: cladeWords, classifyClade: classifyClade, explainClade: explainClade,
      keySets: KEY_SETS, scoreKey: scoreKey, bestAverage: bestAverage, keyCouplets: keyCouplets, followKey: followKey, traitWords: traitWords,
      practiceSkills: PRACTICE_SKILLS, makeQuestion: makeQuestion, nextSkill: nextSkill, seenTaxa: seenTaxa,
      edgeCount: EDGES.length,
      edgeTiers: EDGES.map(function (e) { return e.tier; }),
      explainTitles: EXPLAIN.map(function (s) { return s.title; }),
      safetyBanner: SAFETY_BANNER,
      // Every tier used by the data must have a label and a blurb, or the legend
      // and the tier view silently render blanks.
      tiersInData: function () {
        var found = {};
        ALL_NODES.forEach(function (n) { if (n.tier) found[n.tier] = true; });
        EDGES.forEach(function (e) { found[e.tier] = true; });
        return Object.keys(found).sort();
      }
    },
    render: function (ctx) {
      return renderOrganismId(ctx || {});
    }
  });

  console.log('[StemLab Plugin] Loaded: stem_lab/stem_tool_organismid.js');
})();
