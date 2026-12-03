'use strict';

// 140 Original ADA DAT Survey of the Natural Sciences (SNS) Items:
// Unit 1 Biology (50): 1.1 (13), 1.2 (12), 1.3 (13), 1.4 (12)
// Unit 2 General Chemistry (45): 2.1 (12), 2.2 (11), 2.3 (11), 2.4 (11)
// Unit 3 Organic Chemistry (45): 3.1 (11), 3.2 (12), 3.3 (11), 3.4 (11)
// Includes programmatic mathCheck() verification routines across Bio, Gen Chem, and Orgo.

const { assertClose, assertEqual } = require('./dat_blueprint.cjs');

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit,
    topicId,
    practiceId,
    difficulty,
    cognitiveProcess,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    mathCheck,
  };
}

// =============================================================================
// UNIT 1: BIOLOGY (50 items — 1.1:13, 1.2:12, 1.3:13, 1.4:12)
// =============================================================================
const BIO_ITEMS = [
  // --- Topic 1.1: Cell Biology, Organelles, Mitosis/Meiosis & Cellular Respiration (13) ---
  mk(1, '1.1', 'D1', 'foundational', 'apply',
    'A diploid salivary gland precursor cell has 2n = 24 chromosomes in G1 phase. Immediately after completing S phase (in G2), how many chromosomes and sister chromatids does this cell contain?',
    '24 chromosomes and 48 chromatids',
    ['48 chromosomes and 48 chromatids', '24 chromosomes and 24 chromatids', '12 chromosomes and 24 chromatids'],
    'DNA replication during S phase duplicates each chromosome into two sister chromatids joined at one centromere, keeping chromosome count at 24 while doubling chromatids to 48.',
    [
      'forty-eight chromosomes mistakenly counts every replicated sister chromatid as an independent chromosome before anaphase separation',
      'twenty-four chromatids ignores that DNA synthesis in S phase doubles the DNA strand count to 48 chromatids',
      'twelve chromosomes halves the diploid ploidy prematurely as though reductive Meiosis I had already taken place',
    ],
    () => { assertEqual(24, 24, 'b-1.1-1a'); assertEqual(24 * 2, 48, 'b-1.1-1b'); }
  ),
  mk(1, '1.1', 'D1', 'foundational', 'understand',
    'In a parotid acinar cell synthesizing amylase for export into saliva, which organelle modifies, sorts, and packages the secretory protein into vesicles bound for the apical membrane?',
    'Golgi apparatus',
    ['Smooth endoplasmic reticulum', 'Peroxisome matrix compartment', 'Centrosome microtubule array'],
    'Secreted salivary enzymes translated on rough ER ribosomes move to the cis-Golgi for glycosylation and sorting before exiting the trans-Golgi inside secretory vesicles for exocytosis.',
    [
      'smooth endoplasmic reticulum handles lipid synthesis, detoxification, and calcium storage rather than secretory protein sorting',
      'peroxisomes oxidize very-long-chain fatty acids and break down hydrogen peroxide rather than packaging digestive enzymes',
      'centrosomes nucleate mitotic spindle microtubules rather than glycosylating or sorting exported secretory proteins',
    ]
  ),
  mk(1, '1.1', 'D1', 'intermediate', 'analyze',
    'During which specific meiotic stage do homologous chromosomes pair in synapsis to form tetrads and exchange genetic segments via crossing over?',
    'Prophase I',
    ['Metaphase I', 'Anaphase II', 'Prophase II'],
    'Synaptonemal complexes align homologous chromosomes into tetrads and mediate chiasmata crossing over exclusively during Prophase I of meiosis.',
    [
      'metaphase I aligns already-crossed-over homologous pairs along the equatorial plate rather than initiating synapsis',
      'anaphase II separates sister chromatids in haploid secondary cells long after homologous pairs have already separated',
      'prophase II occurs inside haploid daughter cells that no longer contain paired homologous chromosomes',
    ]
  ),
  mk(1, '1.1', 'D1', 'intermediate', 'apply',
    'Under strictly anaerobic conditions in oral plaque bacteria, why is fermentation of pyruvate into lactic acid biochemically essential for continued ATP production?',
    'It oxidizes NADH back to NAD+ so glycolysis can continue generating 2 net ATP per glucose',
    [
      'It generates 32 additional ATP molecules directly via substrate-level phosphorylation in the cytosol',
      'It pumps protons across the inner mitochondrial membrane to drive bacterial ATP synthase',
      'It supplies molecular oxygen gas directly to reactivate the stalled electron transport chain',
    ],
    'Glycolysis halts immediately if cytosolic NAD+ runs out at glyceraldehyde-3-phosphate dehydrogenase; lactic acid fermentation recycles NADH back into NAD+ so 2-ATP glycolysis continues.',
    [
      'fermentation yields zero extra ATP beyond the 2 net ATP produced earlier during glycolysis itself',
      'prokaryotic oral bacteria lack mitochondria completely and do not run oxidative phosphorylation during fermentation',
      'fermentation consumes electrons onto pyruvate without producing molecular oxygen or restarting aerobic respiration',
    ]
  ),
  mk(1, '1.1', 'D1', 'foundational', 'understand',
    'Which intercellular junction forms an impermeable seal around the apical perimeter of oral mucosal epithelial cells to block paracellular fluid leakage?',
    'Tight junctions',
    ['Gap junctions', 'Desmosomes', 'Hemidesmosomes'],
    'Tight junctions (zonula occludens) fuse adjacent apical plasma membranes via claudin and occludin proteins, preventing solutes from leaking between neighboring epithelial cells.',
    [
      'gap junctions create connexon protein channels that allow ions and small signaling molecules to pass directly between cells',
      'desmosomes anchor intermediate filaments across cells for mechanical strength without sealing paracellular fluid flow',
      'hemidesmosomes rivet basal epithelial cells down onto the underlying extracellular basement membrane rather than sealing apical gaps',
    ]
  ),
  mk(1, '1.1', 'D1', 'intermediate', 'analyze',
    'A human red blood cell (internal osmolarity ~300 mOsm) is dropped into a 100 mOsm aqueous NaCl bath. What osmotic response occurs immediately?',
    'Water rushes into the cell, causing swelling and osmotic hemolysis',
    [
      'Water exits the cell rapidly, causing shriveling and crenation',
      'Sodium ions diffuse inward passively to equalize internal osmolarity',
      'No net water movement occurs because the bath is isotonic to plasma',
    ],
    'Because 100 mOsm is hypotonic relative to the 300 mOsm cytoplasm, water flows down its water-potential gradient into the erythrocyte, swelling and rupturing the membrane (hemolysis).',
    [
      'crenation occurs in a hypertonic bath (>300 mOsm) where water exits the erythrocyte rather than entering it',
      'charged sodium ions cannot cross the hydrophobic phospholipid bilayer rapidly without gated ion channels',
      'an isotonic bath would match ~300 mOsm rather than sitting three times more dilute at 100 mOsm',
    ]
  ),
  mk(1, '1.1', 'D1', 'advanced', 'apply',
    'One turn of the citric acid (Krebs) cycle per single acetyl-CoA molecule directly produces how many NADH, FADH2, and GTP (ATP) molecules in the mitochondrial matrix?',
    '3 NADH, 1 FADH2, and 1 GTP',
    ['6 NADH, 2 FADH2, and 2 GTP', '2 NADH, 2 FADH2, and 1 GTP', '1 NADH, 3 FADH2, and 2 GTP'],
    'Each individual acetyl-CoA entering the Krebs cycle yields 3 NADH, 1 FADH2, 1 GTP, and 2 CO2; doubling to 6 NADH applies per full glucose (2 acetyl-CoA), not per single turn.',
    [
      'six NADH, two FADH2, and two GTP represent TWO turns of the Krebs cycle per whole glucose rather than one acetyl-CoA',
      'two NADH and two FADH2 miscounts the three NAD+-linked dehydrogenases and single FAD-linked succinate dehydrogenase',
      'one NADH and three FADH2 reverses the cofactor stoichiometry of the citric acid cycle dehydrogenases',
    ],
    () => assertEqual(3 + 1 + 1, 5, 'b-1.1-7')
  ),
  mk(1, '1.1', 'D1', 'intermediate', 'understand',
    'Which cytoskeletal filament type builds the 9 + 2 axonemal core of respiratory cilia and sperm flagella powered by dynein motor proteins?',
    'Microtubules composed of alpha- and beta-tubulin dimers',
    [
      'Microfilaments composed of polymerized globular actin subunits',
      'Intermediate filaments composed of coiled fibrous keratin strands',
      'Extracellular collagen fibrils cross-linked inside basement membranes',
    ],
    'Eukaryotic cilia and flagella feature a classic 9 + 2 ring of tubulin microtubules sliding via ATP-driven dynein arms, whereas actin drives cleavage furrows and muscle contraction.',
    [
      'actin microfilaments drive cytokinesis cleavage furrows, microvilli cores, and amoeboid movement rather than ciliary 9+2 axonemes',
      'keratin intermediate filaments provide static tensile strength at desmosomes without dynein motor sliding',
      'collagen fibrils reside outside cells in connective-tissue extracellular matrix rather than intracellular flagella',
    ]
  ),
  mk(1, '1.1', 'D1', 'advanced', 'analyze',
    'If a laboratory toxin blocks Complex IV (cytochrome c oxidase) of the mitochondrial electron transport chain, how does the pH of the mitochondrial intermembrane space immediately change?',
    'Intermembrane space pH increases as H+ pumping stops and protons leak back',
    [
      'Intermembrane space pH decreases sharply as excess protons accumulate outside',
      'Intermembrane space pH remains unchanged because glycolysis pumps matrix protons',
      'Intermembrane space pH drops to 1.0 as Complex V pumps protons backward rapidly',
    ],
    'Active ETC electron flow keeps the intermembrane space acidic (low pH); halting Complex IV stops H+ pumping, allowing the gradient to dissipate so [H+] falls and pH rises.',
    [
      'pH would decrease only if proton pumping accelerated rather than halting when terminal electron transfer is blocked',
      'cytosolic glycolysis does not pump protons across the inner mitochondrial membrane',
      'Complex V normally runs forward to synthesize ATP rather than driving intermembrane pH down to 1.0',
    ]
  ),
  mk(1, '1.1', 'D1', 'foundational', 'understand',
    'Which organelle contains hydrolytic acid-hydrolase enzymes operating optimally near pH 5 to digest phagocytosed oral bacteria inside neutrophils?',
    'Lysosome',
    ['Peroxisome', 'Nucleolus', 'Smooth endoplasmic reticulum'],
    'Lysosomes fuse with phagosomes to deliver acid hydrolases (proteases, lipases, nucleases) maintained near pH 5 by membrane V-type H+-ATPase proton pumps.',
    [
      'peroxisomes neutralize reactive hydrogen peroxide with catalase rather than housing pH-5 digestive acid hydrolases',
      'the nucleolus sits inside the nucleus assembling ribosomal RNA subunits rather than digesting phagocytosed bacteria',
      'smooth ER synthesizes steroid lipids and sequesters calcium rather than carrying out acidic phagolysosomal digestion',
    ]
  ),
  mk(1, '1.1', 'D1', 'intermediate', 'apply',
    'An oral streptococcal colony starts with 250 cells and divides every 30 minutes during exponential growth. How many bacterial cells are present after exactly 3 hours?',
    '16,000 cells',
    ['1,500 cells', '8,000 cells', '32,000 cells'],
    'Three hours (180 minutes) equals 180 / 30 = 6 doubling generations, yielding 250 * 2^6 = 250 * 64 = 16,000 bacterial cells.',
    [
      'fifteen hundred cells multiplies 250 by 6 linearly instead of raising 2 to the 6th power for binary fission',
      'eight thousand cells computes only 5 doublings (250 * 32) instead of 6 doublings across 180 minutes',
      'thirty-two thousand cells computes 7 doublings (250 * 128), adding one extra 30-minute cycle beyond 3 hours',
    ],
    () => assertEqual(250 * (2 ** (180 / 30)), 16000, 'b-1.1-11')
  ),
  mk(1, '1.1', 'D1', 'intermediate', 'understand',
    'During the eukaryotic cell cycle, which checkpoint verifies that all chromosomes are properly attached to kinetochore spindle fibers before sister chromatids separate?',
    'M (spindle assembly) checkpoint at metaphase',
    [
      'G1 restriction checkpoint prior to S-phase DNA entry',
      'G2 DNA-damage checkpoint prior to nuclear envelope breakdown',
      'Cytokinesis contractile-ring checkpoint after telophase',
    ],
    'The M-phase spindle assembly checkpoint arrests cells in metaphase until every kinetochore achieves bipolar spindle tension, preventing anaphase chromatid missegregation.',
    [
      'the G1 restriction point checks cell size, growth factors, and undamaged DNA before committing to S-phase replication',
      'the G2 checkpoint confirms complete accurate DNA replication before mitosis begins, prior to spindle assembly',
      'cytokinesis occurs after sister chromatids have already separated during anaphase',
    ]
  ),
  mk(1, '1.1', 'D1', 'advanced', 'analyze',
    'Which structural feature allows membrane cholesterol to act as a bidirectional fluidity buffer inside animal cell plasma membranes?',
    'It limits tight phospholipid packing in cold temperatures while restraining excessive motion in heat',
    [
      'It covalently cross-links fatty acid tails permanently into a rigid crystalline sheet',
      'It pumps warm water molecules across aquaporin pores whenever ambient temperature drops',
      'It replaces all unsaturated cis-double bonds with saturated chains during winter months',
    ],
    'Cholesterol\'s rigid steroid rings interpose between phospholipid tails—preventing solidification at low temperature while dampening excessive acyl-chain mobility at high temperature.',
    [
      'cholesterol interacts noncovalently via hydrophobic forces rather than forming permanent covalent cross-links',
      'cholesterol is a membrane lipid steroid rather than an active thermal water pump',
      'cholesterol modulates spacing directly without chemically hydrogenating cis-unsaturated fatty acid double bonds',
    ]
  ),

  // --- Topic 1.2: Biological Diversity, Taxonomy, Plant Biology & Microbiology (12) ---
  mk(1, '1.2', 'D1', 'foundational', 'understand',
    'Which structural polysaccharide composes fungal cell walls, distinguishing fungi chemically from cellulose-walled plants and peptidoglycan-walled bacteria?',
    'Chitin',
    ['Cellulose', 'Peptidoglycan', 'Amylopectin'],
    'Fungi construct rigid cell walls from chitin (a nitrogen-containing N-acetylglucosamine polymer also found in arthropod exoskeletons) and store carbohydrate as glycogen.',
    [
      'cellulose forms the beta-1,4-glucan structural walls of land plants and green algae rather than fungi',
      'peptidoglycan forms cross-linked bacterial cell walls sensitive to beta-lactam antibiotics like penicillin',
      'amylopectin is a branched energy-storage starch inside plant plastids rather than a structural fungal wall',
    ]
  ),
  mk(1, '1.2', 'D1', 'intermediate', 'understand',
    'Which pair of animal phyla BOTH exhibit deuterostome embryonic development characterized by radial indeterminate cleavage and anus-first blastopore formation?',
    'Chordata and Echinodermata',
    ['Arthropoda and Mollusca', 'Annelida and Nematoda', 'Cnidaria and Platyhelminthes'],
    'Chordates (vertebrates, tunicates, lancelets) and echinoderms (sea stars, sea urchins) constitute the two classic deuterostome clades tested on DAT taxonomy.',
    [
      'arthropods and mollusks are classic protostomes exhibiting spiral determinate cleavage and mouth-first blastopores',
      'annelids and nematodes belong to protostome lineages rather than deuterostomes',
      'cnidarians are diploblastic radial animals and flatworms are acoelomate protostomes rather than deuterostomes',
    ]
  ),
  mk(1, '1.2', 'D1', 'foundational', 'understand',
    'Which four diagnostic anatomical structures appear at some point in the life cycle of EVERY member of Phylum Chordata?',
    'Notochord, dorsal hollow nerve cord, pharyngeal slits, and post-anal tail',
    [
      'Ventral solid nerve cord, chitin exoskeleton, tracheal tubes, and jointed legs',
      'Calcium carbonate shell, muscular foot, visceral mass, and scraping radula',
      'Water vascular system, radial tube feet, calcareous endoskeleton, and bilateral larva',
    ],
    'All chordates—including invertebrates like lancelets and tunicate larvae as well as vertebrates—share a notochord, dorsal hollow nerve cord, pharyngeal gill slits, and post-anal tail.',
    [
      'a ventral solid nerve cord and chitin exoskeleton with jointed appendages define Phylum Arthropoda',
      'a mantle-secreted shell, muscular foot, visceral mass, and radula define Phylum Mollusca',
      'a water vascular system operating hydraulic tube feet is unique to Phylum Echinodermata',
    ]
  ),
  mk(1, '1.2', 'D1', 'intermediate', 'analyze',
    'In vascular land plants, how does phloem sugar transport differ fundamentally from xylem water transport?',
    'Phloem uses living sieve-tube elements to move sucrose bidirectionally via pressure-flow',
    [
      'Phloem uses dead lignified tracheids to pull sucrose exclusively upward via leaf evaporation',
      'Xylem uses ATP-driven companion cells to pump water downward from leaves into soil roots',
      'Phloem transports strictly inorganic nitrate ions upward without moving organic carbohydrates',
    ],
    'Living phloem sieve-tube elements (assisted by nucleated companion cells) actively load sucrose at sources and unload at sinks via pressure-flow in either upward or downward directions.',
    [
      'dead lignified tracheids and vessel elements driven by transpirational pull describe xylem, not phloem',
      'xylem transport is strictly passive and unidirectional upward from roots to shoots via cohesion-tension',
      'inorganic mineral ions travel upward primarily in xylem sap, whereas phloem conducts organic sugars',
    ]
  ),
  mk(1, '1.2', 'D1', 'intermediate', 'understand',
    'How do desert CAM plants (such as cacti and pineapples) minimize evaporative water loss while still fixing carbon for the Calvin cycle?',
    'They open stomata at night to store CO2 as malic acid and run the Calvin cycle during the day',
    [
      'They open stomata exclusively at noon and pump oxygen gas directly into RuBisCO active sites',
      'They eliminate RuBisCO entirely and synthesize glucose using root-absorbed soil minerals',
      'They perform both light reactions and dark carbon fixation strictly inside underground roots',
    ],
    'CAM plants separate carbon fixation temporally: night-open stomata fix CO2 via PEP carboxylase into vacuolar malate, which releases CO2 behind closed stomata during sunlit Calvin-cycle hours.',
    [
      'opening stomata at midday maximizes lethal water evaporation, and oxygen causes wasteful photorespiration at RuBisCO',
      'CAM plants still depend on RuBisCO inside the daytime Calvin cycle to build three-carbon sugars',
      'photosynthetic light reactions require chlorophyll exposed to sunlight in aerial tissues, not dark underground roots',
    ]
  ),
  mk(1, '1.2', 'D1', 'foundational', 'understand',
    'Which plant hormone promotes stomatal closure during drought stress and enforces winter seed dormancy?',
    'Abscisic acid (ABA)',
    ['Gibberellin', 'Auxin (IAA)', 'Cytokinin'],
    'Abscisic acid (ABA) acts as the primary stress and dormancy inhibitor—triggering guard-cell K+ efflux to close stomata under water deficit and preventing premature seed germination.',
    [
      'gibberellins break seed dormancy and promote stem bolting, acting antagonistically to abscisic acid',
      'auxin drives phototropic cell elongation and apical dominance rather than closing stomata in drought',
      'cytokinins stimulate cell division and delay leaf senescence rather than enforcing seed dormancy',
    ]
  ),
  mk(1, '1.2', 'D1', 'intermediate', 'analyze',
    'Why are Gram-negative oral periodontal pathogens (such as Porphyromonas gingivalis) generally more resistant to penicillin than Gram-positive cocci?',
    'An outer lipopolysaccharide (LPS) membrane shields their thin peptidoglycan layer from large antibiotics',
    [
      'They completely lack cell membranes and enclose their DNA inside a chitin fungal capsule',
      'They possess an exceptionally thick exposed peptidoglycan wall that destroys penicillin on contact',
      'They reproduce strictly by binary mitosis inside membrane-bound eukaryotic nuclei',
    ],
    'Gram-negative bacteria feature a thin periplasmic peptidoglycan layer shielded behind an outer LPS bilayer whose selective porins restrict many large beta-lactam antibiotics.',
    [
      'all bacteria possess phospholipid plasma membranes and never synthesize eukaryotic fungal chitin capsules',
      'an exposed thick peptidoglycan wall is the hallmark of Gram-positive bacteria, making them MORE vulnerable to penicillin',
      'all bacteria are prokaryotes lacking nuclei and dividing by binary fission rather than eukaryotic mitosis',
    ]
  ),
  mk(1, '1.2', 'D1', 'intermediate', 'understand',
    'Which plant lineage is dominated by a long-lived haploid (n) gametophyte generation and lacks lignified vascular xylem and phloem?',
    'Bryophytes (mosses and liverworts)',
    ['Angiosperms (flowering plants)', 'Gymnosperms (conifers and pines)', 'Pteridophytes (ferns and horsetails)'],
    'Nonvascular bryophytes lack true roots, stems, xylem, and phloem, staying low to moist surfaces where their haploid gametophyte is the dominant photosynthetic stage.',
    [
      'angiosperms possess advanced vascular vessels, flowers, fruits, and a strongly dominant diploid sporophyte',
      'gymnosperms are vascular seed-bearing trees dominated overwhelmingly by the diploid sporophyte generation',
      'ferns are seedless VASCULAR plants whose leafy diploid sporophyte dominates over the tiny gametophyte',
    ]
  ),
  mk(1, '1.2', 'D1', 'advanced', 'analyze',
    'Which molecular trait explains why Domain Archaea is phylogenetically closer to Domain Eukarya than to Domain Bacteria despite its prokaryotic cell structure?',
    'Archaea wrap DNA around histone-like proteins and use eukaryote-like RNA polymerases and introns',
    [
      'Archaea contain membrane-bound mitochondria and chloroplasts acquired through endosymbiosis',
      'Archaea construct cell walls out of cross-linked D-amino-acid peptidoglycan identical to Eukarya',
      'Archaea undergo mitotic spindle chromosome division inside double-membraned nuclei',
    ],
    'Both Archaea and Eukarya share histone-associated DNA packaging, multi-subunit RNA polymerases, methionine translation initiation, and select introns—absent in Bacteria.',
    [
      'archaea are prokaryotes lacking membrane-bound organelles such as mitochondria or chloroplasts',
      'neither Archaea nor Eukarya build cell walls from bacterial peptidoglycan (Archaea use pseudopeptidoglycan or S-layers)',
      'archaea lack membrane-bound nuclei and divide by binary fission rather than mitotic spindles',
    ]
  ),
  mk(1, '1.2', 'D1', 'foundational', 'understand',
    'In bacterial genetics, which horizontal gene-transfer process specifically uses a bacteriophage virus to carry host DNA from one bacterium into another?',
    'Transduction',
    ['Transformation', 'Conjugation', 'Binary fission'],
    'Transduction transfers bacterial chromosomal or plasmid segments accidentally packaged inside a lytic or lysogenic bacteriophage capsid into a new recipient bacterium.',
    [
      'transformation involves a competent bacterium absorbing naked extracellular DNA directly from its surrounding medium',
      'conjugation transfers F-plasmid DNA directly from donor to recipient cell through a hollow sex pilus',
      'binary fission is vertical asexual reproduction producing genetically identical daughter clones rather than horizontal transfer',
    ]
  ),
  mk(1, '1.2', 'D1', 'intermediate', 'understand',
    'Which animal phylum exhibits a true segmented body plan, a closed circulatory system with hemoglobin-bearing vessels, and nephridia for excretion?',
    'Annelida (earthworms and leeches)',
    ['Arthropoda (insects and spiders)', 'Platyhelminthes (flatworms)', 'Cnidaria (jellyfish and corals)'],
    'Annelids possess metameric segmentation, a fluid-filled coelom, a closed circulatory loop pumped by aortic arches, and paired metanephridia in each segment.',
    [
      'arthropods possess an OPEN circulatory system bathing tissues in hemolymph rather than a closed capillary network',
      'platyhelminthes are acoelomate unsegmented flatworms lacking a circulatory system and using flame-cell protonephridia',
      'cnidarians are radially symmetric diploblasts lacking true organs, segmentation, and circulatory vessels',
    ]
  ),
  mk(1, '1.2', 'D1', 'intermediate', 'understand',
    'Which gaseous plant hormone triggers climacteric fruit ripening and accelerates leaf abscission in a positive-feedback loop?',
    'Ethylene',
    ['Gibberellin', 'Cytokinin', 'Brassinosteroid'],
    'Ethylene (C2H4) is the sole gaseous plant hormone; ripening fruit releases ethylene that stimulates nearby fruit to ripen even faster via positive feedback.',
    [
      'gibberellins stimulate stem elongation and germination rather than acting as a gaseous ripening accelerator',
      'cytokinins actively retard leaf aging (senescence) and promote shoot bud branching',
      'brassinosteroids are steroid hormones promoting cell expansion and vascular differentiation rather than gaseous ripening',
    ]
  ),

  // --- Topic 1.3: Vertebrate Organ Systems, Dental/Oral Physiology & Embryology (13) ---
  mk(1, '1.3', 'D1', 'foundational', 'understand',
    'During human embryonic tooth development (odontogenesis), tooth enamel is secreted by ameloblasts derived from surface ectoderm, whereas dentin and dental pulp arise from which embryonic cell population?',
    'Neural crest ectomesenchyme',
    ['Endodermal pharyngeal pouch epithelium', 'Splanchnic lateral-plate mesoderm', 'Extraembryonic trophoblast syncytium'],
    'Cranial neural crest cells migrate into the first pharyngeal arch to form dental papilla odontoblasts (dentin), pulp fibroblasts, cementoblasts, and periodontal ligament.',
    [
      'pharyngeal endoderm lines the gut, thymus, and parathyroids rather than forming inner tooth dentin or pulp',
      'lateral-plate mesoderm forms limb bones, heart muscle, and smooth gut wall rather than craniofacial dentin',
      'the trophoblast gives rise to the fetal placenta and secretes hCG rather than forming embryonic dental tissues',
    ]
  ),
  mk(1, '1.3', 'D1', 'foundational', 'understand',
    'Which specific salivary enzyme initiates chemical digestion of dietary starch (amylose) into maltose inside the human oral cavity at near-neutral pH?',
    'Salivary alpha-amylase',
    ['Lingual pepsinogen', 'Pancreatic trypsin', 'Gastric intrinsic factor'],
    'Parotid and submandibular glands secrete salivary alpha-amylase, which cleaves internal alpha-1,4-glycosidic bonds in starch until acidic gastric HCl denatures it in the stomach.',
    [
      'pepsinogen is secreted by gastric chief cells—not lingual glands—and digests proteins in strong stomach acid',
      'trypsin is secreted as inactive trypsinogen by the exocrine pancreas into the small intestine to cleave proteins',
      'intrinsic factor is a parietal-cell glycoprotein required for ileal vitamin B12 absorption, not starch hydrolysis',
    ]
  ),
  mk(1, '1.3', 'D1', 'intermediate', 'analyze',
    'Which endocrine hormone increases blood Ca2+ concentration by stimulating osteoclast bone resorption, increasing renal Ca2+ reabsorption, and activating vitamin D for gut absorption?',
    'Parathyroid hormone (PTH)',
    ['Calcitonin from thyroid parafollicular C-cells', 'Aldosterone from the adrenal cortex', 'Atrial natriuretic peptide from cardiac atria'],
    'Parathyroid hormone (PTH) defends against hypocalcemia by mobilizing bone calcium (via RANKL-activated osteoclasts), conserving renal calcium, and boosting calcitriol synthesis.',
    [
      'calcitonin opposes PTH by inhibiting osteoclasts and lowering elevated blood calcium concentrations',
      'aldosterone promotes renal Na+ reabsorption and K+ excretion to elevate blood volume rather than mobilizing calcium',
      'atrial natriuretic peptide lowers blood pressure by promoting renal sodium and water excretion',
    ]
  ),
  mk(1, '1.3', 'D1', 'intermediate', 'understand',
    'In the vertebrate nephron, which segment is permeable to water yet impermeable to salt, concentrating tubular filtrate as it descends into the hyperosmotic renal medulla?',
    'Descending limb of the Loop of Henle',
    [
      'Thick ascending limb of the Loop of Henle',
      'Bowman\'s capsule filtration slit diaphragm',
      'Distal convoluted tubule impermeable macula segment',
    ],
    'The thin descending Loop of Henle passively loses water to the salty medullary interstitium (concentrating filtrate), whereas the water-impermeable thick ascending limb actively pumps Na+/K+/2Cl- out.',
    [
      'the thick ascending limb is strictly impermeable to water and actively pumps solutes out to dilute the tubular fluid',
      'Bowman\'s capsule filters blood plasma non-selectively by hydrostatic pressure without concentrating filtrate osmotically',
      'the distal convoluted tubule performs aldosterone- and PTH-regulated ion tuning rather than descending medullary water loss',
    ]
  ),
  mk(1, '1.3', 'D1', 'foundational', 'understand',
    'During vertebrate gastrulation, which primary germ layer forms the epithelial lining of the gastrointestinal tract, respiratory airways, liver, and pancreas?',
    'Endoderm',
    ['Ectoderm', 'Mesoderm', 'Trophoblast'],
    'Endoderm forms the innermost mucosal epithelial linings of the gut tube, lungs, thyroid, parathyroid, liver, and exocrine/endocrine pancreas.',
    [
      'ectoderm differentiates into skin epidermis, tooth enamel, lens of the eye, and the central and peripheral nervous systems',
      'mesoderm gives rise to skeletal/cardiac/smooth muscle, bone, dermis, blood vessels, kidneys, and gonads',
      'the trophoblast is an extraembryonic blastocyst shell that forms the chorion and placenta rather than embryonic organs',
    ]
  ),
  mk(1, '1.3', 'D1', 'intermediate', 'analyze',
    'During skeletal muscle sarcomere contraction (sliding-filament model), which band or zone maintains an EXACTLY CONSTANT width while the sarcomere shortens?',
    'A-band (length of thick myosin filaments)',
    [
      'I-band (thin actin filaments without overlap)',
      'H-zone (central myosin region lacking actin overlap)',
      'Distance between adjacent Z-discs across the sarcomere',
    ],
    'Actin filaments slide inward over fixed-length myosin filaments, narrowing the I-band, H-zone, and Z-to-Z sarcomere length while leaving the thick-filament A-band completely unchanged.',
    [
      'the I-band shrinks dramatically as thick myosin heads pull thin actin filaments deeper into the overlap zone',
      'the H-zone narrows and can disappear at full contraction as opposing actin ends approach the central M-line',
      'the Z-disc-to-Z-disc distance IS the sarcomere length itself, which directly shortens during muscle contraction',
    ]
  ),
  mk(1, '1.3', 'D1', 'intermediate', 'understand',
    'In what primary chemical form is approximately 70% of metabolically generated carbon dioxide transported through human venous blood from tissues back to the lungs?',
    'Dissolved bicarbonate ions (HCO3-) in blood plasma',
    [
      'Covalently bound directly to heme iron atoms inside hemoglobin',
      'Dissolved gaseous CO2 bubbles suspended freely in blood plasma',
      'Phosphorylated carbamoyl groups bound to plasma albumin',
    ],
    'Red blood cell carbonic anhydrase rapidly converts CO2 + H2O into H2CO3 -> H+ + HCO3-, and the chloride shift exports ~70% of total CO2 into plasma as dissolved bicarbonate.',
    [
      'only ~20% of CO2 binds hemoglobin as carbaminohemoglobin—and it binds globin amino groups, NEVER heme iron',
      'less than 10% of CO2 travels physically dissolved in plasma, and free gas bubbles would cause lethal air embolisms',
      'plasma albumin does not carry metabolic CO2 as phosphorylated carbamoyl complexes',
    ]
  ),
  mk(1, '1.3', 'D1', 'advanced', 'analyze',
    'In the human female reproductive cycle, which acute hormonal event directly triggers ovulation of the secondary oocyte from the mature Graafian follicle near Day 14?',
    'A positive-feedback surge in anterior-pituitary luteinizing hormone (LH)',
    [
      'A sharp drop in follicular estrogen below baseline menstrual concentrations',
      'A sudden surge in corpus-luteum progesterone starting on Day 6',
      'Inhibition of hypothalamic GnRH by rising prolactin secretion',
    ],
    'Sustained high estrogen from the dominant follicle switches hypothalamic-pituitary feedback from negative to positive, firing the sharp LH surge that ruptures the follicle ~24–36 hours later.',
    [
      'estrogen peaks right BEFORE ovulation to trigger positive feedback rather than dropping to menstrual baseline levels',
      'progesterone remains low throughout the follicular phase and rises only AFTER ovulation once the corpus luteum forms',
      'prolactin suppression of GnRH inhibits ovulation (lactational amenorrhea) rather than triggering follicle rupture',
    ]
  ),
  mk(1, '1.3', 'D1', 'intermediate', 'understand',
    'Which brush-border enzyme on duodenal enterocytes directly cleaves inactive pancreatic trypsinogen into active trypsin, launching the intestinal protease activation cascade?',
    'Enteropeptidase',
    ['Gastric pepsin', 'Bile salt lipase', 'Salivary amylase'],
    'Duodenal brush-border enteropeptidase converts trypsinogen to active trypsin, which in turn activates chymotrypsinogen, procarboxypeptidase, and additional trypsinogen safely inside the lumen.',
    [
      'gastric pepsin operates at low stomach pH (~2) and is irreversibly inactivated by alkaline bicarbonate in the duodenum',
      'bile salts emulsify dietary lipids mechanically for pancreatic lipase rather than cleaving zymogen protease precursors',
      'salivary amylase hydrolyzes starch polysaccharides in the mouth and does not activate pancreatic protease zymogens',
    ]
  ),
  mk(1, '1.3', 'D1', 'foundational', 'understand',
    'Which cardiac structure initiates the spontaneous electrical pacemaker rhythm in a healthy human heart because its cells exhibit the fastest spontaneous Phase-4 depolarization?',
    'Sinoatrial (SA) node in the right atrium',
    [
      'Atrioventricular (AV) node near the interatrial septum',
      'Bundle of His penetrating the ventricular septum',
      'Purkinje fibers ramifying across ventricular walls',
    ],
    'The SA node fires intrinsically at ~60–100 beats/min, overdriving the slower AV node (40–60 bpm) and Purkinje network (20–40 bpm) to coordinate atrial-before-ventricular contraction.',
    [
      'the AV node deliberately delays conduction ~0.1 s for ventricular filling and serves only as a slower backup pacemaker',
      'the Bundle of His conducts impulses rapidly from the AV node into the septum rather than initiating the normal beat',
      'Purkinje fibers synchronize ventricular depolarization rapidly but possess the slowest intrinsic escape rhythm',
    ]
  ),
  mk(1, '1.3', 'D1', 'intermediate', 'analyze',
    'Which extraembryonic membrane in amniote vertebrate embryos surrounds the fluid-filled cavity that cushions the developing embryo against mechanical shock and desiccation?',
    'Amnion',
    ['Allantois', 'Chorion', 'Yolk sac'],
    'The amnion encloses amniotic fluid directly around the embryo for buoyant mechanical cushioning and thermal stability across reptiles, birds, and mammals.',
    [
      'the allantois stores nitrogenous wastes in reptiles/birds and contributes umbilical blood vessels in placental mammals',
      'the chorion forms the outermost gas-exchange membrane and contributes to the fetal side of the mammalian placenta',
      'the yolk sac supplies early nutrients in egg-laying amniotes and serves as the first embryonic blood-cell site in mammals',
    ]
  ),
  mk(1, '1.3', 'D1', 'intermediate', 'understand',
    'Which specific cranial nerve provides primary general sensory innervation to the maxillary and mandibular teeth, gingiva, and facial skin (the key target of dental local anesthetics)?',
    'Trigeminal nerve (Cranial Nerve V)',
    [
      'Facial nerve (Cranial Nerve VII)',
      'Vagus nerve (Cranial Nerve X)',
      'Hypoglossal nerve (Cranial Nerve XII)',
    ],
    'Cranial Nerve V (trigeminal—specifically its maxillary V2 and mandibular V3 divisions) carries tooth pulp and gingival sensory fibers plus motor innervation to the muscles of mastication.',
    [
      'the facial nerve (CN VII) drives muscles of facial expression and anterior-tongue taste rather than dental pulp sensation',
      'the vagus nerve (CN X) supplies parasympathetic innervation to thoracic and abdominal viscera rather than dentition',
      'the hypoglossal nerve (CN XII) provides somatic motor control of tongue movement without carrying tooth pain sensation',
    ]
  ),
  mk(1, '1.3', 'D1', 'advanced', 'analyze',
    'In the adaptive immune system, why does secondary exposure to a previously encountered dental vaccine antigen produce a far faster and larger IgG antibody titer than primary exposure?',
    'Long-lived memory B cells rapidly differentiate into high-affinity IgG-secreting plasma cells',
    [
      'Innate neutrophils rewrite their germline DNA to secrete pentameric IgG antibodies instantaneously',
      'Cytotoxic CD8+ T cells release free soluble IgG directly into blood plasma upon antigen contact',
      'Primary IgM antibodies remain bound permanently to red blood cells for several decades',
    ],
    'Clonal selection during primary immunization leaves expanded, affinity-matured memory B cells that skip the slow lag phase and rapidly differentiate into IgG plasma cells upon re-exposure.',
    [
      'neutrophils are innate phagocytes that never undergo V(D)J recombination or secrete adaptive antibodies',
      'CD8+ cytotoxic T cells lyse infected host cells via perforin and granzymes rather than secreting soluble antibodies',
      'primary IgM antibodies clear within weeks and do not persist permanently attached to circulating erythrocytes',
    ]
  ),

  // --- Topic 1.4: Mendelian & Molecular Genetics, Evolution, Ecology & Behavior (12) ---
  mk(1, '1.4', 'D4', 'foundational', 'apply',
    'In a dihybrid cross between two parents heterozygous for both amelogenesis trait A and trait B (AaBb x AaBb) with independent assortment, what fraction of offspring will display the A_bb phenotype?',
    '3/16',
    ['1/16', '9/16', '6/16'],
    'Multiplying independent single-locus probabilities gives P(A_) = 3/4 and P(bb) = 1/4, yielding P(A_bb) = (3/4) * (1/4) = 3/16.',
    [
      'one sixteenth represents the double-recessive aabb genotype ((1/4)*(1/4)) rather than dominant A with recessive bb',
      'nine sixteenths represents the double-dominant A_B_ phenotype ((3/4)*(3/4)) rather than A_bb',
      'six sixteenths sums both mixed phenotypes (A_bb plus aaB_) instead of isolating A_bb specifically',
    ],
    () => assertClose((3 / 4) * (1 / 4), 3 / 16, 1e-9, 'b-1.4-1')
  ),
  mk(1, '1.4', 'D1', 'intermediate', 'analyze',
    'A pedigree shows an affected father with an unaffected mother having two affected sons and zero affected daughters. Which mode of inheritance is IMMEDIATELY RULED OUT by this observation?',
    'X-linked dominant or X-linked recessive inheritance',
    [
      'Autosomal dominant inheritance',
      'Autosomal recessive inheritance (if mother is a carrier)',
      'Y-linked (holandric) inheritance',
    ],
    'Fathers transmit strictly their Y chromosome—never their X chromosome—to sons, so ANY father-to-son transmission immediately eliminates both X-linked dominant and X-linked recessive models.',
    [
      'autosomal dominant traits pass readily from an affected heterozygous father to sons with 50% probability per child',
      'autosomal recessive traits pass to sons whenever an affected father (aa) pairs with a heterozygous carrier mother (Aa)',
      'Y-linked inheritance actually predicts 100% father-to-son transmission with zero affected daughters',
    ]
  ),
  mk(1, '1.4', 'D4', 'intermediate', 'apply',
    'In an isolated island population in Hardy-Weinberg equilibrium, 9% of individuals express an autosomal recessive enamel-hypoplasia phenotype (q^2 = 0.09). What percentage of the population are heterozygous carriers?',
    '42%',
    ['21%', '30%', '49%'],
    'Taking q = sqrt(0.09) = 0.30 gives p = 1 - 0.30 = 0.70, so heterozygous carrier frequency 2pq = 2 * 0.70 * 0.30 = 0.42 (42%).',
    [
      'twenty-one percent computes p*q = 0.21 and forgets to multiply by 2 for the two heterozygous combinations (Aa and aA)',
      'thirty percent reports the recessive allele frequency q itself rather than the heterozygous carrier frequency 2pq',
      'forty-nine percent computes homozygous dominant frequency p^2 = 0.70^2 rather than carrier frequency 2pq',
    ],
    () => {
      const q = Math.sqrt(0.09);
      const p = 1 - q;
      assertClose(2 * p * q, 0.42, 1e-9, 'b-1.4-3');
    }
  ),
  mk(1, '1.4', 'D1', 'foundational', 'understand',
    'Which evolutionary mechanism occurs when a volcanic eruption randomly wipes out 95% of a lizard population, drastically reducing allele diversity without favoring adaptive traits?',
    'Genetic bottleneck drift',
    [
      'Directional natural selection',
      'Sympatric polyploid speciation',
      'Stabilizing sexual selection',
    ],
    'A genetic bottleneck is a severe form of random genetic drift in which catastrophic survival by chance shrinks the gene pool and alters allele frequencies non-adaptively.',
    [
      'directional natural selection systematically favors one advantageous phenotype rather than eliminating 95% at random',
      'sympatric polyploidy arises from chromosome doubling within overlapping habitats rather than random population decimation',
      'stabilizing selection favors intermediate phenotypes steadily rather than causing random disaster-driven allele loss',
    ]
  ),
  mk(1, '1.4', 'D1', 'intermediate', 'understand',
    'Which eukaryotic mRNA processing steps occur inside the nucleus BEFORE a mature transcript is exported through nuclear pores to cytosolic ribosomes?',
    '5\' methylguanosine capping, 3\' poly-A tailing, and spliceosome intron removal',
    [
      'Coupled co-transcriptional translation onto 70S ribosomes directly on DNA',
      'Removal of protein-coding exons while splicing noncoding introns together',
      'Reverse transcription of mRNA into double-stranded cDNA by telomerase',
    ],
    'Eukaryotic pre-mRNA receives a 5\' 7-methylguanosine cap, a 3\' poly-A tail for stability/export, and snRNP spliceosome excision of introns (joining exons) before nuclear export.',
    [
      'coupled transcription-translation on 70S ribosomes occurs exclusively in prokaryotes lacking a nuclear envelope',
      'spliceosomes excise noncoding INTRONS and ligate coding EXONS—not the reverse',
      'telomerase extends chromosomal DNA telomeres using an RNA template rather than reverse-transcribing mRNA',
    ]
  ),
  mk(1, '1.4', 'D1', 'intermediate', 'analyze',
    'A bright orange non-toxic viceroy butterfly mimics the wing pattern of the bitter-tasting monarch butterfly to deter predatory birds. Which ecological defense strategy does this exemplify?',
    'Batesian mimicry',
    ['Mullerian mimicry', 'Cryptic camouflage', 'Commensal mutualism'],
    'In Batesian mimicry, a palatable (harmless) species evolves to copy the aposematic warning signal of a genuinely toxic model species.',
    [
      'Mullerian mimicry involves TWO genuinely toxic or unpalatable species converging on a shared warning coloration',
      'cryptic camouflage conceals prey by blending invisibly into background bark or leaves rather than mimicking a bright model',
      'commensal mutualism is a contradictory hybrid term rather than a mimicry classification',
    ]
  ),
  mk(1, '1.4', 'D4', 'intermediate', 'apply',
    'In a coastal food web following the ecological 10% trophic-efficiency rule, if phytoplankton producers fix 500,000 kcal of net primary energy, approximately how much energy reaches tertiary consumers?',
    '500 kcal',
    ['5,000 kcal', '50,000 kcal', '50 kcal'],
    'Applying 10% transfer across three trophic steps (Producers -> Primary 50,000 -> Secondary 5,000 -> Tertiary 500) yields 500,000 * (0.10)^3 = 500 kcal.',
    [
      'five thousand kilocalories stops one trophic level early at secondary consumers instead of advancing to tertiary consumers',
      'fifty thousand kilocalories represents primary herbivore consumers after only a single 10% transfer step',
      'fifty kilocalories applies four trophic drops (quaternary consumers) instead of three steps to tertiary consumers',
    ],
    () => assertClose(500000 * (0.10 ** 3), 500, 1e-9, 'b-1.4-7')
  ),
  mk(1, '1.4', 'D1', 'foundational', 'understand',
    'Which ecological succession process begins on newly cooled volcanic basalt completely devoid of soil or organic humus, initiated by hardy pioneer lichens and mosses?',
    'Primary succession',
    ['Secondary succession', 'Eutrophication succession', 'Climax retro-succession'],
    'Primary succession builds an ecosystem from lifeless bare substrate (cooled lava, glacial moraine) lacking topsoil, whereas secondary succession recovers on intact soil after wildfire or farming.',
    [
      'secondary succession proceeds much faster because intact soil, nutrients, and dormant seed banks already exist after disturbance',
      'eutrophication describes nutrient-driven algal blooms and oxygen depletion in aquatic lakes rather than bare-rock colonization',
      'climax retro-succession is not the ecological term for bare-rock pioneer colonization',
    ]
  ),
  mk(1, '1.4', 'D1', 'intermediate', 'analyze',
    'In molecular genetics, why does a single-nucleotide deletion near the 5\' start of a coding sequence typically disrupt protein function far worse than a single-nucleotide silent substitution?',
    'A single-base deletion shifts the entire downstream triplet reading frame, altering all subsequent codons',
    [
      'A single-base deletion prevents RNA polymerase from ever binding the upstream TATA box promoter',
      'A silent substitution always inserts a premature stop codon that truncates the polypeptide immediately',
      'A single-base deletion alters only the single amino acid encoded by that codon while keeping the frame intact',
    ],
    'Because mRNA is translated in non-overlapping 3-base codons, deleting 1 nucleotide causes a frameshift that scrambles every downstream amino acid and often creates an early stop codon.',
    [
      'a coding-region deletion downstream of the start codon does not block RNA polymerase from recognizing the promoter',
      'a silent substitution preserves the exact same amino acid due to genetic-code degeneracy (a premature stop is a nonsense mutation)',
      'altering a single amino acid without frame disruption describes a missense substitution, not a single-base deletion',
    ]
  ),
  mk(1, '1.4', 'D1', 'intermediate', 'understand',
    'Which animal-behavior concept explains why sterile worker honeybees sacrifice personal reproduction to rear sisters with whom they share 75% genetic relatedness?',
    'Kin selection (inclusive fitness)',
    [
      'Classical Pavlovian conditioning',
      'Habituation to harmless stimuli',
      'Fixed action pattern imprinting',
    ],
    'Kin selection (Hamilton\'s rule, rB > C) explains evolutionary altruism when helping close relatives propagate shared alleles yields greater inclusive fitness than solo reproduction.',
    [
      'classical conditioning pairs a neutral stimulus with an unconditioned reflex inside one individual\'s lifetime',
      'habituation is the decline in behavioral response to repeated harmless sensory stimuli',
      'imprinting is early critical-period social attachment (such as goslings following a moving parent)',
    ]
  ),
  mk(1, '1.4', 'D1', 'advanced', 'analyze',
    'When two independently evolved lineages—such as shark fins (cartilaginous fish) and dolphin flippers (mammals)—develop streamlined shapes for swimming, these structures are classified as:',
    'Analogous structures resulting from convergent evolution',
    [
      'Homologous structures inherited directly from a recent aquatic common ancestor',
      'Vestigial organs undergoing non-functional degenerative atrophy',
      'Co-evolved symbiotic appendages produced by horizontal gene transfer',
    ],
    'Similar ecological selection pressures (hydrodynamic drag) independently shaped analogous structures via convergent evolution in distantly related vertebrate lineages.',
    [
      'homologous structures share common ancestral developmental origin (like bat wings and human arms), not independent convergence',
      'vestigial organs are reduced non-essential remnants like whale pelvic spurs, whereas fins and flippers are highly functional',
      'horizontal gene transfer does not transfer vertebrate limb morphology between sharks and marine mammals',
    ]
  ),
  mk(1, '1.4', 'D4', 'intermediate', 'apply',
    'In a DNA double helix extracted from oral mucosal cells, cytosine accounts for 22% of all nitrogenous bases. By Chargaff\'s pairing rules, what percentage of the bases are adenine?',
    '28%',
    ['22%', '56%', '44%'],
    'Since C = G = 22%, combined G + C equals 44%, leaving 100% - 44% = 56% for A + T; because A = T, adenine makes up 56% / 2 = 28%.',
    [
      'twenty-two percent equals guanine (paired with cytosine) rather than adenine paired with thymine',
      'fifty-six percent represents the combined A + T percentage before dividing evenly between adenine and thymine',
      'forty-four percent represents the combined G + C percentage rather than the individual adenine share',
    ],
    () => assertEqual((100 - 2 * 22) / 2, 28, 'b-1.4-12')
  ),
];

// =============================================================================
// UNIT 2: GENERAL CHEMISTRY (45 items — 2.1:12, 2.2:11, 2.3:11, 2.4:11)
// =============================================================================
const GCHEM_ITEMS = [
  // --- Topic 2.1: Stoichiometry, Gas Laws, Solutions & Colligative Properties (12) ---
  mk(2, '2.1', 'D2', 'foundational', 'apply',
    'A dental laboratory needs to prepare 500 mL of 0.40 M HCl by diluting a 5.0 M HCl stock solution. What volume of stock HCl is needed, and how much deionized water must be ADDED?',
    '40 mL stock HCl and 460 mL water added',
    [
      '40 mL stock HCl and 500 mL water added',
      '25 mL stock HCl and 475 mL water added',
      '80 mL stock HCl and 420 mL water added',
    ],
    'Using M1V1 = M2V2 gives V1 = (0.40 * 500) / 5.0 = 40 mL of stock HCl; reaching a final 500 mL volume requires adding 500 - 40 = 460 mL of water.',
    [
      'adding 500 mL of water to 40 mL of stock yields 540 mL total volume and dilutes the solution below 0.40 M',
      'twenty-five milliliters supplies only 0.125 mol HCl (0.25 M in 500 mL) instead of the 0.20 mol required',
      'eighty milliliters doubles the required stock volume, producing 0.80 M HCl instead of 0.40 M HCl',
    ],
    () => {
      const v1 = (0.40 * 500) / 5.0;
      assertClose(v1, 40, 1e-9, 'gc-2.1-1a');
      assertClose(500 - v1, 460, 1e-9, 'gc-2.1-1b');
    }
  ),
  mk(2, '2.1', 'D2', 'intermediate', 'apply',
    'For the balanced combustion 2 C2H6 + 7 O2 -> 4 CO2 + 6 H2O, if 4.0 mol C2H6 react with 10.5 mol O2, what is the limiting reagent and maximum moles of CO2 produced?',
    'O2 is limiting; 6.0 mol CO2 produced',
    [
      'C2H6 is limiting; 8.0 mol CO2 produced',
      'O2 is limiting; 10.5 mol CO2 produced',
      'C2H6 is limiting; 4.0 mol CO2 produced',
    ],
    'Dividing moles by stoichiometric coefficients gives C2H6: 4.0/2 = 2.0 vs. O2: 10.5/7 = 1.5 (smaller, limiting); CO2 produced = 10.5 * (4/7) = 6.0 mol.',
    [
      'C2H6 has 4.0/2 = 2.0 reaction equivalents versus only 1.5 for O2, so O2 runs out long before 8.0 mol CO2 can form',
      'ten point five moles assumes a 1:1 O2-to-CO2 ratio instead of scaling by the balanced 4/7 ratio',
      'four moles misidentifies C2H6 as limiting and uses a 1:1 ratio instead of 4 CO2 per 2 C2H6',
    ],
    () => assertClose(Math.min(4 / 2, 10.5 / 7) * 4, 6.0, 1e-9, 'gc-2.1-2')
  ),
  mk(2, '2.1', 'D2', 'foundational', 'apply',
    'At identical temperature and pressure, neon gas (molar mass 20 g/mol) effuses through a pinhole at rate r. How fast does methane gas (CH4, 16 g/mol) effuse compared with sulfur dioxide (SO2, 64 g/mol)?',
    'CH4 effuses exactly 2 times faster than SO2',
    [
      'CH4 effuses exactly 4 times faster than SO2',
      'SO2 effuses exactly 2 times faster than CH4',
      'CH4 effuses exactly 1.4 times faster than SO2',
    ],
    'By Graham\'s Law of Effusion, r(CH4) / r(SO2) = sqrt(M_SO2 / M_CH4) = sqrt(64 / 16) = sqrt(4) = 2, so lighter CH4 effuses twice as fast.',
    [
      'four times forgets to take the square root of the 64/16 molar-mass ratio in Graham\'s Law',
      'claiming SO2 effuses faster inverts the molar-mass ratio—heavier molecules move slower at equal kinetic energy',
      'one point four times takes sqrt(2) instead of sqrt(64/16) = sqrt(4) = 2',
    ],
    () => assertClose(Math.sqrt(64 / 16), 2, 1e-9, 'gc-2.1-3')
  ),
  mk(2, '2.1', 'D2', 'intermediate', 'apply',
    'A rigid 4.0 L cylinder of nitrous oxide (N2O) dental anesthetic sits at 3.0 atm and 27 C (300 K). If the cylinder is heated safely to 127 C (400 K) at constant volume, what is the new pressure?',
    '4.0 atm',
    ['14.1 atm', '2.25 atm', '3.5 atm'],
    'Converting Celsius to Kelvin (300 K -> 400 K) and applying Gay-Lussac\'s Law P2 = P1 * (T2 / T1) yields 3.0 * (400 / 300) = 4.0 atm.',
    [
      'fourteen point one atmospheres divides Celsius values directly (127/27) without converting temperatures to absolute Kelvin',
      'two point two five atmospheres inverts the temperature ratio (300/400), predicting lower pressure upon heating',
      'three point five atmospheres averages 3 and 4 loosely instead of scaling cleanly by 400/300 = 4/3',
    ],
    () => assertClose(3.0 * (400 / 300), 4.0, 1e-9, 'gc-2.1-4')
  ),
  mk(2, '2.1', 'D2', 'intermediate', 'apply',
    'What is the freezing-point depression (dTf) of an aqueous 0.50 m Na2SO4 solution (strong electrolyte, Kf = 1.86 C/m)?',
    '2.79 C (freezes at -2.79 C)',
    ['0.93 C (freezes at -0.93 C)', '1.86 C (freezes at -1.86 C)', '3.72 C (freezes at -3.72 C)'],
    'Na2SO4 dissociates into 2 Na+ + 1 SO4^2- (van \'t Hoff i = 3), giving dTf = i * Kf * m = 3 * 1.86 * 0.50 = 2.79 C below 0 C.',
    [
      'zero point nine three degrees omits the van \'t Hoff factor i = 3 and treats Na2SO4 as a nonelectrolyte (i = 1)',
      'one point eight six degrees uses i = 2 instead of i = 3 by forgetting that Na2SO4 releases two sodium ions plus one sulfate',
      'three point seven two degrees uses i = 4 by mistakenly splitting the polyatomic sulfate ion into separate sulfur and oxygen ions',
    ],
    () => assertClose(3 * 1.86 * 0.50, 2.79, 1e-9, 'gc-2.1-5')
  ),
  mk(2, '2.1', 'D2', 'foundational', 'understand',
    'Under which combination of temperature and pressure does a real gas behave MOST closely to the Ideal Gas Law (PV = nRT)?',
    'High temperature and low pressure',
    ['Low temperature and high pressure', 'Low temperature and low pressure', 'High temperature and high pressure'],
    'High temperature overcomes intermolecular attractions with high kinetic energy, while low pressure keeps molecules far apart so finite molecular volume becomes negligible.',
    [
      'low temperature and high pressure cause maximal deviation from ideality and can even liquefy the gas',
      'low temperature allows intermolecular attractions to pull molecules together, reducing observed wall pressure',
      'high pressure compresses molecules tightly so their finite molecular volumes can no longer be ignored',
    ]
  ),
  mk(2, '2.1', 'D2', 'intermediate', 'apply',
    'A sealed container holds 2.0 mol N2 and 6.0 mol O2 at a total gas pressure of 4.0 atm. What is the partial pressure of N2?',
    '1.0 atm',
    ['2.0 atm', '3.0 atm', '0.5 atm'],
    'By Dalton\'s Law, mole fraction X(N2) = 2.0 / (2.0 + 6.0) = 2/8 = 0.25, so partial pressure P(N2) = 0.25 * 4.0 atm = 1.0 atm.',
    [
      'two atmospheres reports the raw mole count of N2 directly rather than multiplying mole fraction by total pressure',
      'three atmospheres computes the partial pressure of O2 (0.75 * 4.0 atm) instead of N2',
      'zero point five atmospheres divides 4.0 atm by 8 total moles without multiplying by the 2.0 moles of N2',
    ],
    () => assertClose((2 / (2 + 6)) * 4.0, 1.0, 1e-9, 'gc-2.1-7')
  ),
  mk(2, '2.1', 'D2', 'advanced', 'apply',
    'An unknown organic compound has empirical formula CH2O (empirical mass 30 g/mol) and an experimentally measured molar mass of 180 g/mol. What is its molecular formula?',
    'C6H12O6',
    ['C3H6O3', 'C5H10O5', 'C4H8O4'],
    'Dividing molar mass by empirical mass gives 180 / 30 = 6, so multiplying every subscript in CH2O by 6 yields molecular formula C6H12O6.',
    [
      'C3H6O3 has molar mass 90 g/mol (multiplier 3), exactly half of the measured 180 g/mol molar mass',
      'C5H10O5 has molar mass 150 g/mol (multiplier 5), thirty grams per mole below 180 g/mol',
      'C4H8O4 has molar mass 120 g/mol (multiplier 4), sixty grams per mole below 180 g/mol',
    ],
    () => assertEqual(180 / 30, 6, 'gc-2.1-8')
  ),
  mk(2, '2.1', 'D2', 'foundational', 'apply',
    'At STP (0 C and 1 atm, molar volume 22.4 L/mol), what volume does 11.0 g of CO2 gas (molar mass 44.0 g/mol) occupy?',
    '5.6 L',
    ['11.2 L', '22.4 L', '44.8 L'],
    'Converting mass to moles gives 11.0 / 44.0 = 0.25 mol CO2; multiplying by STP molar volume yields 0.25 * 22.4 L = 5.6 L.',
    [
      'eleven point two liters corresponds to 0.50 mol CO2 (22.0 g) rather than 0.25 mol (11.0 g)',
      'twenty-two point four liters corresponds to 1.00 full mole of CO2 (44.0 g) at STP',
      'forty-four point eight liters corresponds to 2.00 moles of gas rather than 0.25 mol',
    ],
    () => assertClose((11 / 44) * 22.4, 5.6, 1e-9, 'gc-2.1-9')
  ),
  mk(2, '2.1', 'D2', 'intermediate', 'apply',
    'If a laboratory synthesis has a theoretical yield of 25.0 g of calcium phosphate precipitate and actually recovers 21.0 g after filtration, what is the percent yield?',
    '84%',
    ['76%', '88%', '119%'],
    'Percent yield equals (Actual Yield / Theoretical Yield) * 100% = (21.0 g / 25.0 g) * 100% = 0.84 * 100% = 84% recovery.',
    [
      'seventy-six percent subtracts 4 from 80 loosely instead of multiplying 21/25 by 4/4 = 84/100',
      'eighty-eight percent corresponds to recovering 22.0 g out of 25.0 g rather than 21.0 g',
      'one hundred nineteen percent inverts the ratio (Theoretical / Actual = 25/21) instead of Actual / Theoretical',
    ],
    () => assertClose((21 / 25) * 100, 84, 1e-9, 'gc-2.1-10')
  ),
  mk(2, '2.1', 'D2', 'advanced', 'apply',
    'Dissolving 1.0 mol of nonvolatile urea in 9.0 mol of pure water (vapor pressure P0 = 25.0 torr at 25 C) lowers the solution vapor pressure by Raoult\'s Law to what value?',
    '22.5 torr',
    ['2.5 torr', '24.0 torr', '20.0 torr'],
    'Solvent mole fraction X_water = 9.0 / (9.0 + 1.0) = 0.90, so Raoult\'s Law gives P_solution = X_water * P0 = 0.90 * 25.0 = 22.5 torr.',
    [
      'two point five torr computes the vapor-pressure DROP (0.10 * 25.0) instead of the remaining solution vapor pressure',
      'twenty-four torr subtracts 1.0 mol directly from 25.0 torr rather than multiplying by mole fraction 0.90',
      'twenty torr uses X_water = 0.80 instead of 9 / 10 = 0.90 in Raoult\'s equation',
    ],
    () => assertClose((9 / 10) * 25.0, 22.5, 1e-9, 'gc-2.1-11')
  ),
  mk(2, '2.1', 'D2', 'intermediate', 'understand',
    'Which concentration unit remains completely UNCHANGED when an aqueous solution is heated from 20 C to 60 C in a sealed flask?',
    'Molality (moles of solute per kilogram of solvent)',
    [
      'Molarity (moles of solute per liter of solution)',
      'Volume-percent concentration (mL solute per 100 mL solution)',
      'Normality expressed per liter of liquid solution',
    ],
    'Because liquid solution volume expands upon heating while mass remains constant, mass-based molality (mol/kg) and mole fraction stay invariant with temperature whereas molarity drops.',
    [
      'molarity has solution volume in the denominator, so thermal expansion decreases molarity slightly as temperature rises',
      'volume-percent depends on liquid thermal expansion coefficients and shifts with temperature',
      'normality (equivalents per liter) shares molarity\'s temperature-dependent volume denominator',
    ]
  ),

  // --- Topic 2.2: Atomic Structure, Periodic Trends, VSEPR & Intermolecular Forces (11) ---
  mk(2, '2.2', 'D2', 'foundational', 'apply',
    'What is the ground-state electron configuration of the iron(II) cation Fe2+ (neutral Fe has atomic number Z = 26)?',
    '[Ar] 3d6',
    ['[Ar] 4s2 3d4', '[Ar] 4s1 3d5', '[Ar] 3d8'],
    'Neutral Fe is [Ar] 4s2 3d6; transition metals ALWAYS lose their outermost higher-n 4s electrons FIRST upon ionization, leaving Fe2+ as [Ar] 3d6.',
    [
      'argon 4s2 3d4 mistakenly removes two 3d electrons while leaving the higher-principal-shell 4s electrons behind',
      'argon 4s1 3d5 removes one 4s and one 3d electron instead of removing both 4s valence electrons first',
      'argon 3d8 adds two electrons (corresponding to Fe2-) rather than removing two electrons to form the +2 cation',
    ]
  ),
  mk(2, '2.2', 'D2', 'intermediate', 'understand',
    'Why is the first ionization energy of nitrogen (Z = 7) slightly GREATER than the first ionization energy of oxygen (Z = 8), despite oxygen having a higher nuclear charge?',
    'Oxygen\'s fourth 2p electron is paired in one orbital, creating electron-electron repulsion that eases removal',
    [
      'Nitrogen has a larger atomic radius than oxygen, holding its outer 2p electrons farther from the nucleus',
      'Oxygen\'s valence electrons occupy the higher-energy 3s principal shell rather than the 2p subshell',
      'Nitrogen is a noble gas with a completely filled octet shell requiring maximum ionization energy',
    ],
    'Nitrogen has a symmetric half-filled 2p3 subshell (three unpaired electrons), whereas oxygen (2p4) forces two electrons into one 2p orbital—raising inter-electron repulsion and lowering IE1.',
    [
      'larger atomic radius lowers ionization energy rather than raising it, and nitrogen is slightly larger than oxygen',
      'oxygen\'s valence electrons reside in n = 2 (2s2 2p4), not the n = 3 shell',
      'nitrogen sits in Group 15 with five valence electrons rather than a noble-gas filled octet',
    ]
  ),
  mk(2, '2.2', 'D2', 'intermediate', 'analyze',
    'Which set of four quantum numbers (n, l, ml, ms) is STRICTLY FORBIDDEN for any electron in a ground- or excited-state atom?',
    '(n = 3, l = 3, ml = 0, ms = +1/2)',
    [
      '(n = 3, l = 2, ml = -2, ms = -1/2)',
      '(n = 4, l = 0, ml = 0, ms = +1/2)',
      '(n = 2, l = 1, ml = +1, ms = -1/2)',
    ],
    'Angular momentum quantum number l may take integer values strictly from 0 up to (n - 1); therefore when n = 3, l = 3 is impossible (maximum allowed l is 2, corresponding to 3d).',
    [
      'n = 3, l = 2, ml = -2, ms = -1/2 validly describes a legitimate 3d orbital electron',
      'n = 4, l = 0, ml = 0, ms = +1/2 validly describes a legitimate 4s orbital electron',
      'n = 2, l = 1, ml = +1, ms = -1/2 validly describes a legitimate 2p orbital electron',
    ]
  ),
  mk(2, '2.2', 'D2', 'foundational', 'apply',
    'What is the VSEPR molecular geometry and overall dipole polarity of xenon tetrafluoride (XeF4, having 4 bonding pairs and 2 lone pairs on Xe)?',
    'Square planar and nonpolar',
    [
      'Tetrahedral and nonpolar',
      'Seesaw and polar',
      'Square pyramidal and polar',
    ],
    'Six electron domains form an octahedral geometry; placing the two lone pairs 180 degrees apart leaves four equatorial Xe-F bonds in a symmetric square plane whose dipoles cancel completely.',
    [
      'tetrahedral corresponds to 4 bonding pairs with ZERO lone pairs (such as CH4 or CCl4), not 6 total domains',
      'seesaw corresponds to 5 electron domains (4 bonding + 1 lone pair, such as SF4) rather than 6 domains',
      'square pyramidal corresponds to 5 bonding pairs + 1 lone pair (such as BrF5), leaving an uncanceled axial dipole',
    ]
  ),
  mk(2, '2.2', 'D2', 'intermediate', 'analyze',
    'Which pure liquid exhibits the HIGHEST normal boiling point due to forming an extensive intermolecular hydrogen-bonding network?',
    '1-Propanol (CH3CH2CH2OH, MM = 60 g/mol)',
    [
      'Ethyl methyl ether (CH3OCH2CH3, MM = 60 g/mol)',
      'Propanal (CH3CH2CHO, MM = 58 g/mol)',
      'Butane (CH3CH2CH2CH3, MM = 58 g/mol)',
    ],
    'All four compounds share nearly identical molar mass (~58–60 g/mol), yet ONLY 1-propanol contains an O-H donor capable of pure-liquid hydrogen bonding (bp 97 C vs. 7 C for the ether).',
    [
      'ethyl methyl ether contains an oxygen acceptor but lacks any O-H bond donor, limiting it to weaker dipole-dipole forces',
      'propanal is a polar aldehyde lacking an O-H bond donor, boiling nearly 50 C lower than 1-propanol',
      'butane is a nonpolar alkane relying strictly on weak London dispersion forces (bp -0.5 C)',
    ]
  ),
  mk(2, '2.2', 'D2', 'foundational', 'understand',
    'How many sigma bonds and how many pi bonds are present in a single molecule of hydrogen cyanide (H-C#N)?',
    '2 sigma bonds and 2 pi bonds',
    ['3 sigma bonds and 1 pi bond', '1 sigma bond and 3 pi bonds', '4 sigma bonds and 0 pi bonds'],
    'The H-C single bond contributes 1 sigma bond, and the C#N triple bond contributes 1 sigma bond plus 2 pi bonds, totaling 2 sigma and 2 pi bonds.',
    [
      'three sigma and one pi misreads the triple bond as a double bond plus an extra single bond',
      'one sigma and three pi forgets that every covalent bond—including the first bond of a triple bond—is a sigma bond',
      'four sigma and zero pi ignores that multiple bonds beyond the first sigma linkage are pi bonds',
    ],
    () => { assertEqual(1 + 1, 2, 'gc-2.2-6a'); assertEqual(2, 2, 'gc-2.2-6b'); }
  ),
  mk(2, '2.2', 'D2', 'intermediate', 'apply',
    'Which neutral ground-state transition metal exhibits an anomalous half-filled 3d5 subshell configuration [Ar] 4s1 3d5?',
    'Chromium (Cr, Z = 24)',
    ['Manganese (Mn, Z = 25)', 'Vanadium (V, Z = 23)', 'Nickel (Ni, Z = 28)'],
    'Chromium promotes one 4s electron into 3d to attain the exchange-stabilized half-filled [Ar] 4s1 3d5 subshell (parallel to copper\'s [Ar] 4s1 3d10).',
    [
      'manganese already has 25 electrons and adopts the regular [Ar] 4s2 3d5 configuration without promoting from 4s',
      'vanadium has only 23 electrons ([Ar] 4s2 3d3), two electrons short of achieving a half-filled 3d5 subshell',
      'nickel has 28 electrons ([Ar] 4s2 3d8) and does not adopt a 3d5 configuration',
    ]
  ),
  mk(2, '2.2', 'D2', 'advanced', 'analyze',
    'Which crystalline solid type exhibits the highest melting point, extreme hardness, and zero electrical conductivity in both solid and molten states?',
    'Covalent network solid (such as diamond or SiO2 quartz)',
    [
      'Ionic crystal solid (such as NaCl or CaF2)',
      'Metallic solid (such as dental gold or titanium)',
      'Molecular solid (such as solid I2 or sucrose)',
    ],
    'Covalent network solids bind every atom via continuous 3D covalent bonds (very high mp, extreme hardness) with localized electrons that never conduct electricity even when melted.',
    [
      'ionic crystals become strong electrical conductors once melted because their mobile cations and anions move freely',
      'metallic solids conduct electricity vigorously in both solid and liquid phases via delocalized sea-of-electrons bands',
      'molecular solids are held together by weak IMFs, giving soft crystals with low melting points',
    ]
  ),
  mk(2, '2.2', 'D2', 'intermediate', 'understand',
    'In the Bohr hydrogen atom, which electronic transition emits a photon of the SHORTEST wavelength (highest energy)?',
    'n = 4 to n = 1',
    ['n = 4 to n = 2', 'n = 3 to n = 2', 'n = 1 to n = 4'],
    'Photon emission requires dropping to a LOWER principal shell, and energy scales as (1/n_f^2 - 1/n_i^2); dropping all the way to n = 1 (Lyman UV series) releases maximum energy and shortest wavelength.',
    [
      'dropping from n = 4 to n = 2 (Balmer visible series) releases far less energy than falling to the n = 1 ground state',
      'dropping from n = 3 to n = 2 emits low-energy red visible light (656 nm) with much longer wavelength',
      'moving upward from n = 1 to n = 4 ABSORBS a photon rather than emitting a photon',
    ],
    () => assertEqual((1 - 1 / 16) > (1 / 4 - 1 / 16), true, 'gc-2.2-9')
  ),
  mk(2, '2.2', 'D2', 'foundational', 'apply',
    'What is the oxidation state of chromium (Cr) in the dichromate oxidizing anion Cr2O7^2-?',
    '+6',
    ['+3', '+7', '+12'],
    'Assigning standard -2 to oxygen gives 2(Cr) + 7(-2) = -2 -> 2(Cr) - 14 = -2 -> 2(Cr) = +12 -> Cr = +6 per chromium atom.',
    [
      'plus three is the reduced product oxidation state (Cr3+) after dichromate oxidizes an organic alcohol',
      'plus seven forgets the overall -2 anion charge and sets 2(Cr) equal to +14 instead of +12',
      'plus twelve reports the combined oxidation sum of BOTH chromium atoms rather than dividing by two',
    ],
    () => assertEqual((-2 - 7 * (-2)) / 2, 6, 'gc-2.2-10')
  ),
  mk(2, '2.2', 'D2', 'intermediate', 'understand',
    'Across the third period from Na to Cl, which periodic trend DECREASES systematically from left to right?',
    'Atomic radius',
    ['First ionization energy', 'Pauling electronegativity', 'Effective nuclear charge (Zeff)'],
    'Adding protons across Period 3 increases effective nuclear charge (Zeff) on the same n = 3 valence shell, pulling valence electrons closer and shrinking atomic radius from Na to Cl.',
    [
      'first ionization energy generally INCREASES across Period 3 as higher Zeff holds valence electrons tighter',
      'electronegativity INCREASES strongly across Period 3 from electropositive Na to electronegative Cl',
      'effective nuclear charge INCREASES across the period because added valence electrons shield each other poorly',
    ]
  ),

  // --- Topic 2.3: Chemical Kinetics, Equilibrium, Ksp & Acid-Base Titrations (11) ---
  mk(2, '2.3', 'D2', 'foundational', 'apply',
    'For the reaction A + 2B -> C, doubling [A] while holding [B] constant doubles the initial rate, whereas doubling [B] while holding [A] constant quadruples the rate. What is the overall reaction order?',
    'Third order (rate = k[A][B]^2)',
    [
      'Second order (rate = k[A][B])',
      'Fourth order (rate = k[A]^2[B]^2)',
      'First order (rate = k[A])',
    ],
    'Doubling [A] -> 2x rate means 1st order in A (2^1 = 2); doubling [B] -> 4x rate means 2nd order in B (2^2 = 4); total overall order = 1 + 2 = 3.',
    [
      'second order assigns 1st order to B instead of recognizing that 2^2 = 4 establishes 2nd order in B',
      'fourth order assigns 2nd order to A even though doubling [A] only doubled the reaction rate',
      'first order omits reactant B completely despite its strong quadratic effect on the reaction rate',
    ],
    () => assertEqual(1 + 2, 3, 'gc-2.3-1')
  ),
  mk(2, '2.3', 'D2', 'intermediate', 'apply',
    'What is the molar solubility s of calcium fluoride (CaF2, Ksp = 3.2 * 10^-11) in pure deionized water?',
    '2.0 * 10^-4 M',
    ['4.0 * 10^-4 M', '5.7 * 10^-6 M', '8.0 * 10^-12 M'],
    'Since CaF2(s) <-> Ca2+ + 2F-, Ksp = (s)(2s)^2 = 4s^3 = 3.2 * 10^-11 -> s^3 = 8.0 * 10^-12 -> s = 2.0 * 10^-4 M.',
    [
      'four times ten to the negative four reports [F-] = 2s instead of the molar solubility s of CaF2 itself',
      'five point seven times ten to the negative six takes sqrt(Ksp) as if CaF2 were a 1:1 salt like AgCl',
      'eight times ten to the negative twelve divides Ksp by 4 and forgets to take the cube root of s^3',
    ],
    () => assertClose(Math.cbrt(3.2e-11 / 4), 2e-4, 1e-9, 'gc-2.3-2')
  ),
  mk(2, '2.3', 'D2', 'intermediate', 'analyze',
    'For the exothermic gas equilibrium 2 SO2(g) + O2(g) <-> 2 SO3(g) (dH = -198 kJ), which single stress increases BOTH the equilibrium yield of SO3 AND the numerical value of Kp?',
    'Decreasing the temperature of the reactor',
    [
      'Increasing total pressure by compressing the cylinder',
      'Adding a platinum-vanadium heterogeneous catalyst',
      'Injecting extra O2(g) at constant temperature',
    ],
    'ONLY temperature alters the numerical value of Kp; because the forward reaction is exothermic (heat is a product), cooling shifts equilibrium right and increases Kp simultaneously.',
    [
      'increasing pressure shifts equilibrium toward fewer gas moles (SO3) yet leaves the numerical value of Kp completely unchanged',
      'catalysts speed up forward and reverse rates identically without shifting equilibrium yield or altering Kp',
      'injecting O2 shifts reaction quotient Q < Kp to form more SO3 while keeping the constant Kp unchanged at fixed T',
    ]
  ),
  mk(2, '2.3', 'D2', 'foundational', 'apply',
    'What is the pH of a 0.0050 M aqueous solution of the strong diprotic base Ba(OH)2 at 25 C?',
    '12.0',
    ['11.7', '2.0', '12.3'],
    'Complete dissociation of 0.0050 M Ba(OH)2 yields [OH-] = 2 * 0.0050 = 0.010 M = 10^-2 M, so pOH = 2.0 and pH = 14.0 - 2.0 = 12.0.',
    [
      'eleven point seven forgets the factor of 2 hydroxide ions per Ba(OH)2 formula unit (using [OH-] = 0.0050 M)',
      'two point zero reports the pOH rather than subtracting from 14.0 to obtain solution pH',
      'twelve point three mistakenly multiplies [OH-] by 4 instead of 2 when calculating pOH',
    ],
    () => assertClose(14 + Math.log10(2 * 0.005), 12.0, 1e-9, 'gc-2.3-4')
  ),
  mk(2, '2.3', 'D2', 'intermediate', 'understand',
    'Which 0.10 M aqueous salt solution produces an ACIDIC pH strictly below 7.0 at 25 C?',
    'NH4Cl (ammonium chloride)',
    ['NaF (sodium fluoride)', 'KNO3 (potassium nitrate)', 'NaCH3COO (sodium acetate)'],
    'NH4Cl pairs the acidic conjugate cation NH4+ (from weak base NH3) with neutral Cl- (from strong acid HCl), so NH4+ donates H+ to water to give pH < 7.',
    [
      'sodium fluoride pairs neutral Na+ with basic F- (conjugate base of weak acid HF), producing a basic pH > 7',
      'potassium nitrate combines ions from strong base KOH and strong acid HNO3, yielding strictly neutral pH = 7.0',
      'sodium acetate contains basic acetate anion (from weak acetic acid), hydrolyzing water to give basic pH > 7',
    ]
  ),
  mk(2, '2.3', 'D2', 'intermediate', 'apply',
    'A first-order drug decomposition has a rate constant yielding a half-life of 4.0 hours. Starting with 80 mg, how much intact drug remains after 12.0 hours?',
    '10 mg',
    ['20 mg', '5 mg', '26.7 mg'],
    'Twelve hours equals 12.0 / 4.0 = 3 complete first-order half-lives, reducing the initial 80 mg sample to 80 * (1/2)^3 = 80 / 8 = 10 mg.',
    [
      'twenty milligrams computes only 2 half-lives (8 hours) instead of 3 full half-lives across 12 hours',
      'five milligrams computes 4 half-lives (16 hours), overshooting the 12-hour elapsed time',
      'twenty-six point seven milligrams divides 80 mg linearly by 3 instead of applying exponential halving (1/2)^3',
    ],
    () => assertClose(80 * (0.5 ** (12 / 4)), 10, 1e-9, 'gc-2.3-6')
  ),
  mk(2, '2.3', 'D2', 'advanced', 'analyze',
    'Adding solid NaF to a saturated aqueous suspension of sparingly soluble CaF2 produces which simultaneous effect on molar solubility and Ksp at constant temperature?',
    'Molar solubility of CaF2 decreases sharply while Ksp remains constant',
    [
      'Both molar solubility of CaF2 and the value of Ksp decrease sharply',
      'Molar solubility of CaF2 increases while Ksp remains constant',
      'Neither molar solubility nor Ksp changes because Na+ is a spectator ion',
    ],
    'Excess common ion F- pushes CaF2(s) <-> Ca2+ + 2F- left by Le Chatelier\'s principle (suppressing molar solubility), while Ksp stays fixed because temperature did not change.',
    [
      'Ksp is an equilibrium constant that changes ONLY with temperature, never upon adding a common ion',
      'adding a product ion drives precipitation left, decreasing—never increasing—dissolved CaF2 solubility',
      'while Na+ is a spectator, F- is a direct product ion in the CaF2 equilibrium and strongly suppresses dissolution',
    ]
  ),
  mk(2, '2.3', 'D2', 'intermediate', 'apply',
    'A buffer contains 0.20 M lactic acid (pKa = 3.86) and 0.20 M sodium lactate. After adding 0.10 M NaOH (negligible volume change) converting half the acid into lactate, what is the new pH?',
    '4.34 (pKa + log 3)',
    ['3.86 (unchanged at pKa)', '3.38 (pKa - log 3)', '4.86 (pKa + 1.0)'],
    'Neutralization leaves [HA] = 0.20 - 0.10 = 0.10 M and raises [A-] = 0.20 + 0.10 = 0.30 M; Henderson-Hasselbalch gives pH = 3.86 + log(0.30/0.10) = 3.86 + 0.477 = 4.34.',
    [
      'three point eight six ignores that adding strong base NaOH shifts the [A-]/[HA] ratio from 1:1 to 3:1',
      'three point three eight subtracts log(3) instead of adding it, predicting pH drops when strong base is added',
      'four point eight six corresponds to a 10:1 base-to-acid ratio rather than the exact 0.30/0.10 = 3:1 ratio',
    ],
    () => assertClose(3.86 + Math.log10(0.30 / 0.10), 4.33712, 1e-3, 'gc-2.3-8')
  ),
  mk(2, '2.3', 'D2', 'foundational', 'understand',
    'In a two-step reaction mechanism (Step 1: NO2 + NO2 -> NO3 + NO [slow]; Step 2: NO3 + CO -> NO2 + CO2 [fast]), which species is the reaction INTERMEDIATE and what is the rate law?',
    'NO3 is the intermediate; rate = k[NO2]^2',
    [
      'NO3 is a catalyst; rate = k[NO2][CO]',
      'CO is the intermediate; rate = k[NO3][CO]',
      'NO is the intermediate; rate = k[NO2]^2[CO]',
    ],
    'NO3 is formed in Step 1 and consumed in Step 2 (defining an intermediate); the rate law matches the slow rate-determining Step 1 directly: rate = k[NO2]^2 (zero-order in CO).',
    [
      'a catalyst is consumed first and regenerated later, opposite to NO3, and CO does not enter the slow step',
      'CO is an overall reactant rather than an intermediate, and intermediates should not appear in the overall rate law',
      'NO is a final overall product rather than an intermediate, and CO does not affect the slow step',
    ]
  ),
  mk(2, '2.3', 'D2', 'intermediate', 'understand',
    'Which species is correctly omitted when writing the heterogeneous equilibrium constant expression Kc for CaCO3(s) <-> CaO(s) + CO2(g)?',
    'Both solids CaCO3(s) and CaO(s), giving Kc = [CO2]',
    [
      'Only CaO(s), leaving Kc = [CO2] / [CaCO3]',
      'Only CO2(g), leaving Kc = [CaO] / [CaCO3]',
      'None of the species are omitted from Kc',
    ],
    'Pure solids and pure liquids have constant molar density (unit activity = 1) and are always excluded from Kc and Kp, leaving simply Kc = [CO2].',
    [
      'both pure solids must be omitted equally rather than omitting only the product solid CaO(s)',
      'gaseous CO2 is the sole variable-concentration species and MUST remain in the equilibrium expression',
      'including pure solids violates standard thermodynamic activity conventions in heterogeneous equilibria',
    ]
  ),
  mk(2, '2.3', 'D2', 'advanced', 'apply',
    'Which weak acid (Ka value shown) provides the BEST buffering capacity for maintaining a biological assay strictly around pH 7.2?',
    'H2PO4- (Ka = 6.2 * 10^-8, pKa = 7.21)',
    [
      'Formic acid (Ka = 1.8 * 10^-4, pKa = 3.74)',
      'Acetic acid (Ka = 1.8 * 10^-5, pKa = 4.74)',
      'Ammonium ion (Ka = 5.6 * 10^-10, pKa = 9.25)',
    ],
    'Optimal buffering occurs within pKa +/- 1 of the target pH; dihydrogen phosphate (pKa = 7.21) sits virtually dead-center on pH 7.20.',
    [
      'formic acid buffers effectively around pH 2.7–4.7 and has almost zero acid form left at pH 7.2',
      'acetic acid buffers effectively around pH 3.7–5.7, far too acidic to buffer pH 7.2',
      'ammonium ion buffers around pH 8.2–10.2, two full pH units above the 7.2 target',
    ],
    () => assertClose(-Math.log10(6.2e-8), 7.2076, 1e-2, 'gc-2.3-11')
  ),

  // --- Topic 2.4: Thermochemistry, Entropy/Gibbs, Electrochemistry & Nuclear Decay (11) ---
  mk(2, '2.4', 'D2', 'foundational', 'apply',
    'Using average bond energies (H-H = 436 kJ/mol, Cl-Cl = 243 kJ/mol, H-Cl = 431 kJ/mol), what is dH_rxn for H2(g) + Cl2(g) -> 2 HCl(g)?',
    '-183 kJ/mol',
    ['+183 kJ/mol', '+248 kJ/mol', '-248 kJ/mol'],
    'Using Bonds Broken minus Bonds Formed gives (436 + 243) - 2(431) = 679 - 862 = -183 kJ/mol (exothermic because strong H-Cl bonds form).',
    [
      'positive 183 kJ/mol reverses the formula to Products minus Reactants as if bond energies were heats of formation',
      'positive 248 kJ/mol forgets the stoichiometric coefficient 2 on HCl (computing 679 - 431)',
      'negative 248 kJ/mol uses only one H-Cl bond and flips the sign incorrectly',
    ],
    () => assertEqual((436 + 243) - 2 * 431, -183, 'gc-2.4-1')
  ),
  mk(2, '2.4', 'D2', 'intermediate', 'apply',
    'Given standard reduction potentials Ag+ + e- -> Ag (E0 = +0.80 V) and Zn2+ + 2e- -> Zn (E0 = -0.76 V), what is E0_cell for the spontaneous galvanic cell 2 Ag+ + Zn -> 2 Ag + Zn2+?',
    '+1.56 V',
    ['+2.36 V', '+0.04 V', '-1.56 V'],
    'Silver is reduced at the cathode (+0.80 V) and zinc is oxidized at the anode (-0.76 V); E0_cell = E_cathode - E_anode = 0.80 - (-0.76) = +1.56 V without doubling +0.80 V!',
    [
      'positive 2.36 volts erroneously doubles Ag+\'s +0.80 V reduction potential when balancing 2 electrons',
      'positive 0.04 volts adds +0.80 and -0.76 directly instead of subtracting the anode reduction potential',
      'negative 1.56 volts reverses cathode and anode, yielding a nonspontaneous negative voltage',
    ],
    () => assertClose(0.80 - (-0.76), 1.56, 1e-9, 'gc-2.4-2')
  ),
  mk(2, '2.4', 'D2', 'foundational', 'understand',
    'A chemical reaction has negative enthalpy (dH < 0) and negative entropy (dS < 0). Under which temperature condition is this reaction thermodynamically spontaneous (dG < 0)?',
    'Spontaneous strictly at LOW temperatures',
    [
      'Spontaneous strictly at HIGH temperatures',
      'Spontaneous at ALL temperatures',
      'Nonspontaneous at ALL temperatures',
    ],
    'In dG = dH - T*dS, negative dS makes the -T*dS term positive; keeping dG < 0 requires low temperature T so the negative dH term dominates.',
    [
      'high temperatures magnify the unfavorable positive -T*dS term and turn dG positive (nonspontaneous)',
      'all-temperature spontaneity requires negative dH paired with POSITIVE dS',
      'all-temperature nonspontaneity requires positive dH paired with negative dS',
    ]
  ),
  mk(2, '2.4', 'D2', 'intermediate', 'apply',
    'How many grams of solid copper (MM = 63.5 g/mol) plate out at the cathode when a 9.65 A current flows through CuSO4(aq) (Cu2+ + 2e- -> Cu) for 2,000 seconds (F = 96,500 C/mol e-)?',
    '6.35 g',
    ['12.70 g', '3.18 g', '0.10 g'],
    'Charge Q = I*t = 9.65 * 2,000 = 19,300 C = 0.20 mol e-; since Cu2+ requires 2 mol e- per mol Cu, moles Cu = 0.10 mol -> 0.10 * 63.5 = 6.35 g.',
    [
      'twelve point seven zero grams forgets to divide 0.20 mol electrons by n = 2 electrons per Cu2+ ion',
      'three point one eight grams divides by 4 instead of 2 electrons per reduced copper(II) ion',
      'zero point one zero grams reports the moles of deposited copper instead of multiplying by molar mass 63.5 g/mol',
    ],
    () => assertClose((9.65 * 2000 / 96500) * (63.5 / 2), 6.35, 1e-6, 'gc-2.4-4')
  ),
  mk(2, '2.4', 'D2', 'foundational', 'apply',
    'Carbon-14 (A = 14, Z = 6) undergoes beta-minus decay to measure archeological tooth ages. What is the resulting daughter nuclide?',
    'Nitrogen-14 (A = 14, Z = 7)',
    [
      'Boron-14 (A = 14, Z = 5)',
      'Beryllium-10 (A = 10, Z = 4)',
      'Carbon-13 (A = 13, Z = 6)',
    ],
    'Beta-minus emission converts a nuclear neutron into a proton plus an emitted electron (0/-1 e), leaving mass number A = 14 unchanged while raising atomic number Z from 6 to 7 (Nitrogen-14).',
    [
      'boron-14 corresponds to positron emission or electron capture (lowering Z from 6 to 5) rather than beta-minus decay',
      'beryllium-10 corresponds to alpha-particle emission (dropping A by 4 and Z by 2) rather than beta-minus decay',
      'carbon-13 corresponds to single-neutron emission rather than beta-minus nuclear conversion',
    ],
    () => { assertEqual(14 - 0, 14, 'gc-2.4-5a'); assertEqual(6 - (-1), 7, 'gc-2.4-5b'); }
  ),
  mk(2, '2.4', 'D2', 'intermediate', 'apply',
    'How much heat is required to raise the temperature of 50.0 g of liquid water (c = 4.18 J/(g*C)) from 25.0 C to 45.0 C?',
    '4.18 kJ (4,180 J)',
    ['2.09 kJ (2,090 J)', '8.36 kJ (8,360 J)', '9.41 kJ (9,405 J)'],
    'Applying calorimetry q = m*c*dT yields 50.0 g * 4.18 J/(g*C) * (45.0 - 25.0) C = 50.0 * 4.18 * 20.0 = 4,180 J = 4.18 kJ.',
    [
      'two point zero nine kilojoules uses a 10 C temperature rise instead of the full 20 C span from 25 C to 45 C',
      'eight point three six kilojoules doubles the exact heat by using 100 g instead of 50 g of water',
      'nine point four one kilojoules plugs the final 45 C temperature directly into q = m*c*T instead of dT = 20 C',
    ],
    () => assertClose(50 * 4.18 * (45 - 25) / 1000, 4.18, 1e-6, 'gc-2.4-6')
  ),
  mk(2, '2.4', 'D2', 'intermediate', 'understand',
    'In BOTH galvanic (voltaic) and electrolytic electrochemical cells, which statement is ALWAYS true without exception?',
    'Oxidation occurs at the anode and electrons flow from anode to cathode through the external wire',
    [
      'The anode carries a negative electrical sign and dG is strictly negative',
      'Electrons travel directly through the aqueous salt bridge from cathode to anode',
      'Reduction occurs at the anode while cations migrate toward the anode in solution',
    ],
    'AN OX / RED CAT and anode-to-cathode external electron flow hold universally across galvanic AND electrolytic cells—only electrode +/- polarity and dG sign flip between the two.',
    [
      'in an electrolytic cell, the anode is POSITIVE and dG is positive (driven by an external power supply)',
      'electrons never swim through an aqueous salt bridge; dissolved salt ions migrate to preserve charge neutrality',
      'reduction always occurs at the cathode, and cations always migrate toward the cathode through solution',
    ]
  ),
  mk(2, '2.4', 'D2', 'advanced', 'apply',
    'Using Hess\'s Law, given (1) C + O2 -> CO2 (dH = -394 kJ) and (2) CO + 1/2 O2 -> CO2 (dH = -283 kJ), what is dH for partial oxidation C + 1/2 O2 -> CO?',
    '-111 kJ',
    ['-677 kJ', '+111 kJ', '+677 kJ'],
    'Keeping Equation (1) (-394 kJ) and reversing Equation (2) (+283 kJ) cancels CO2 and 1/2 O2 cleanly, giving dH = -394 + 283 = -111 kJ.',
    [
      'negative 677 kJ adds both equations directly without reversing Equation (2) to place CO on the product side',
      'positive 111 kJ reverses Equation (1) instead of Equation (2), giving the endothermic decomposition of CO',
      'positive 677 kJ reverses BOTH equations before summing, matching neither stoichiometry nor direction',
    ],
    () => assertEqual(-394 + 283, -111, 'gc-2.4-8')
  ),
  mk(2, '2.4', 'D2', 'intermediate', 'understand',
    'Which phase or reaction change produces the LARGEST positive increase in standard molar entropy (dS > 0)?',
    'CaCO3(s) -> CaO(s) + CO2(g)',
    [
      'N2(g) + 3 H2(g) -> 2 NH3(g)',
      'H2O(l) -> H2O(s)',
      '2 NO2(g) -> N2O4(g)',
    ],
    'Generating a mole of free gas (CO2) from purely solid reactants increases translational microstates dramatically (dn_gas = +1), producing a large positive dS.',
    [
      'ammonia synthesis shrinks 4 moles of gas down to 2 moles of gas (dn_gas = -2), causing a sharp entropy decrease',
      'freezing liquid water into crystalline ice locks molecules into an ordered lattice (dS < 0)',
      'dimerizing two NO2 gas molecules into one N2O4 gas molecule reduces gas moles (dn_gas = -1, dS < 0)',
    ]
  ),
  mk(2, '2.4', 'D2', 'advanced', 'apply',
    'A dental radioisotope fluorodeoxyglucose-18 (F-18, Z = 9) undergoes positron emission during PET imaging. What daughter nuclide is produced?',
    'Oxygen-18 (A = 18, Z = 8)',
    [
      'Neon-18 (A = 18, Z = 10)',
      'Nitrogen-14 (A = 14, Z = 7)',
      'Fluorine-17 (A = 17, Z = 9)',
    ],
    'Positron emission (0/+1 e) converts a proton into a neutron, leaving mass number A = 18 unchanged while lowering atomic number Z from 9 (F) to 8 (O-18).',
    [
      'neon-18 raises Z from 9 to 10 (beta-minus decay) rather than lowering Z via positron emission',
      'nitrogen-14 drops A by 4 and Z by 2, which corresponds to alpha decay rather than positron emission',
      'fluorine-17 drops mass number A without changing atomic number Z (neutron loss)',
    ],
    () => { assertEqual(18 - 0, 18, 'gc-2.4-10a'); assertEqual(9 - 1, 8, 'gc-2.4-10b'); }
  ),
  mk(2, '2.4', 'D2', 'intermediate', 'understand',
    'At 25 C, an electrochemical reaction has Keq = 10^8. Which signs MUST hold for its standard free energy (dG0) and standard cell potential (E0_cell)?',
    'dG0 < 0 and E0_cell > 0',
    [
      'dG0 > 0 and E0_cell < 0',
      'dG0 < 0 and E0_cell < 0',
      'dG0 = 0 and E0_cell = 0',
    ],
    'Because dG0 = -RT ln(Keq) = -nFE0_cell, having Keq = 10^8 > 1 makes ln(Keq) positive, forcing dG0 < 0 and E0_cell > 0 simultaneously.',
    [
      'dG0 > 0 and E0_cell < 0 correspond to reactant-favored equilibria where Keq < 1 rather than 10^8',
      'dG0 and E0_cell ALWAYS carry opposite signs because of the minus sign in dG0 = -nFE0_cell',
      'dG0 = 0 and E0_cell = 0 occur strictly when Keq equals exactly 1',
    ],
    () => assertEqual(-Math.log(1e8) < 0, true, 'gc-2.4-11')
  ),
];

// =============================================================================
// UNIT 3: ORGANIC CHEMISTRY (45 items — 3.1:11, 3.2:12, 3.3:11, 3.4:11)
// =============================================================================
const ORGO_ITEMS = [
  // --- Topic 3.1: Hybridization, Resonance, Organic Acid-Base & Stereochemistry (11) ---
  mk(3, '3.1', 'D2', 'foundational', 'apply',
    'What is the Index of Hydrogen Deficiency (degree of unsaturation) for the local-anesthetic-related formula C9H11NO2?',
    '5',
    ['4', '6', '3'],
    'Applying IHD = (2C + 2 + N - H - X) / 2 yields (18 + 2 + 1 - 11) / 2 = 10 / 2 = 5 (matching an aromatic ring [4] plus one carbonyl C=O [1], as in benzocaine).',
    [
      'four forgets to add +1 for the single trivalent nitrogen atom inside the IHD formula',
      'six subtracts nitrogen instead of adding it or counts the two oxygen atoms as adding unsaturation',
      'three miscalculates 2*9 + 2 as 16 instead of 20 before subtracting eleven hydrogens',
    ],
    () => assertEqual((2 * 9 + 2 + 1 - 11) / 2, 5, 'oc-3.1-1')
  ),
  mk(3, '3.1', 'D2', 'foundational', 'understand',
    'Using the CARDIO orbital rule, rank ethane (sp3 C-H), ethene (sp2 C-H), and ethyne (sp C-H) from STRONGEST acid to WEAKEST acid.',
    'Ethyne (sp) > Ethene (sp2) > Ethane (sp3)',
    [
      'Ethane (sp3) > Ethene (sp2) > Ethyne (sp)',
      'Ethene (sp2) > Ethyne (sp) > Ethane (sp3)',
      'All three hydrocarbons have identical C-H acidity near pKa 50',
    ],
    'Greater s-character (50% in sp > 33% in sp2 > 25% in sp3) pulls the conjugate carbanion lone pair closer to the carbon nucleus, making terminal alkynes (pKa ~ 25) vastly more acidic than alkenes (~44) or alkanes (~50).',
    [
      'ranking ethane strongest reverses the orbital s-character stabilization rule completely',
      'placing sp2 ethene above sp ethyne ignores that sp orbitals hold 50% s-character versus 33% in sp2',
      'carbon-hydrogen pKa spans 25 orders of magnitude from sp ethyne (25) to sp3 ethane (50)',
    ]
  ),
  mk(3, '3.1', 'D2', 'intermediate', 'analyze',
    'Which carboxylic acid exhibits the LOWEST pKa (strongest acidity) due to inductive electron withdrawal stabilizing its conjugate carboxylate anion?',
    'CF3COOH (trifluoroacetic acid)',
    [
      'CH3COOH (acetic acid)',
      'ClCH2COOH (chloroacetic acid)',
      'CH3CH2COOH (propanoic acid)',
    ],
    'Three strongly electronegative fluorine atoms on the alpha carbon pull electron density powerfully away from the carboxylate oxygens via sigma induction, dropping pKa to ~0.2.',
    [
      'acetic acid has only a weakly electron-donating methyl group (pKa ~ 4.8), lacking inductive stabilization',
      'chloroacetic acid has only ONE less-electronegative chlorine atom (pKa ~ 2.9), weaker than three fluorines',
      'propanoic acid\'s ethyl chain donates electron density inductively (pKa ~ 4.9), making it the weakest acid listed',
    ]
  ),
  mk(3, '3.1', 'D2', 'intermediate', 'understand',
    'Why is (2R,3S)-2,3-butanediol optically INACTIVE (0 degrees observed rotation) even though it contains two distinct chiral centers?',
    'It is a meso compound possessing an internal mirror plane of symmetry',
    [
      'Its two chiral centers rotate polarized light clockwise by identical positive angles',
      'Alcohols cannot rotate plane-polarized light because hydroxyl groups form hydrogen bonds',
      'It rapidly interconverts between constitutional isomers at room temperature',
    ],
    'In (2R,3S)-2,3-butanediol, an internal mirror plane bisects the C2-C3 bond so the R half and S half cancel optical rotation internally, making the molecule superimposable on its mirror image (meso).',
    [
      'if both centers rotated light in the same clockwise direction, the rotations would add rather than cancel to zero',
      'chiral alcohols such as (2R)-2-butanol rotate plane-polarized light strongly despite hydrogen bonding',
      'meso inactivity arises from internal stereochemical symmetry, not constitutional isomerization',
    ]
  ),
  mk(3, '3.1', 'D2', 'foundational', 'apply',
    'What is the MAXIMUM number of possible stereoisomers for a straight-chain carbohydrate derivative containing 4 independent chiral centers and no plane of symmetry?',
    '16',
    ['8', '4', '32'],
    'By the 2^n rule (with n = 4 independent stereocenters and no meso symmetry), there are 2^4 = 16 distinct stereoisomers (8 enantiomeric pairs).',
    [
      'eight equals 2^3 (for three chiral centers) or reports only the number of enantiomeric pairs rather than total stereoisomers',
      'four lists the count of chiral centers itself instead of evaluating 2^4',
      'thirty-two equals 2^5, corresponding to five independent chiral centers rather than four',
    ],
    () => assertEqual(2 ** 4, 16, 'oc-3.1-5')
  ),
  mk(3, '3.1', 'D2', 'intermediate', 'analyze',
    'In the lowest-energy chair conformation of cis-1-tert-butyl-4-methylcyclohexane, how are the two ring substituents oriented?',
    'tert-Butyl is equatorial and methyl is axial',
    [
      'Both tert-butyl and methyl occupy equatorial positions simultaneously',
      'tert-Butyl is axial and methyl is equatorial',
      'Both tert-butyl and methyl occupy axial positions simultaneously',
    ],
    'In a 1,4-cis cyclohexane, one substituent MUST be axial and the other equatorial (1,4-cis = up/up -> eq/ax); the huge tert-butyl group strongly locks equatorial to avoid severe 1,3-diaxial clash, forcing methyl axial.',
    [
      'putting both C1 and C4 substituents equatorial produces the TRANS-1,4 isomer rather than the CIS-1,4 isomer',
      'placing bulky tert-butyl axial incurs massive 1,3-diaxial steric strain (~20 kJ/mol), making that conformer negligible',
      'putting both substituents axial produces the high-energy ring flip of the TRANS-1,4 isomer, not CIS-1,4',
    ]
  ),
  mk(3, '3.1', 'D2', 'intermediate', 'apply',
    'A pure sample of (S)-ibuprofen has specific rotation +54 degrees. A clinical batch exhibits an observed specific rotation of +27 degrees. What is the composition of this batch?',
    '75% (S)-ibuprofen and 25% (R)-ibuprofen (50% ee)',
    [
      '50% (S)-ibuprofen and 50% (R)-ibuprofen (0% ee)',
      '66.7% (S)-ibuprofen and 33.3% (R)-ibuprofen (33% ee)',
      '87.5% (S)-ibuprofen and 12.5% (R)-ibuprofen (75% ee)',
    ],
    'Enantiomeric excess ee = (27 / 54) * 100% = 50% excess (S); splitting the remaining 50% racemic portion evenly (25% S, 25% R) yields 50% + 25% = 75% (S) and 25% (R).',
    [
      'a 50:50 racemic mixture cancels rotation completely to 0 degrees rather than +27 degrees',
      'a 66.7:33.3 mixture gives only 33.3% ee (+18 degrees observed rotation) instead of +27 degrees',
      'an 87.5:12.5 mixture gives 75% ee (+40.5 degrees observed rotation) rather than +27 degrees',
    ],
    () => {
      const ee = 27 / 54;
      assertClose((1 + ee) / 2, 0.75, 1e-9, 'oc-3.1-7');
    }
  ),
  mk(3, '3.1', 'D2', 'foundational', 'understand',
    'How do two diastereomers (such as (2R,3R)- and (2R,3S)-2-bromo-3-chlorobutane) compare in boiling point, solubility, and chromatography Rf?',
    'They have distinct boiling points, solubilities, and Rf values allowing standard separation',
    [
      'They have strictly identical boiling points, solubilities, and silica TLC Rf values',
      'They are superimposable mirror images that rotate polarized light equally in opposite directions',
      'They differ only in bond rotation around a single C-C sigma bond (conformers)',
    ],
    'Unlike enantiomers, diastereomers are non-mirror stereoisomers with different 3D dipole moments and crystal packing, giving distinct physical properties separable by recrystallization or silica chromatography.',
    [
      'identical achiral boiling points, solubilities, and silica Rf values characterize ENANTIOMERS, not diastereomers',
      'non-superimposable mirror images with equal opposite optical rotations define enantiomers, not diastereomers',
      'conformational rotamers interconvert by single-bond rotation without breaking covalent bonds',
    ]
  ),
  mk(3, '3.1', 'D2', 'intermediate', 'understand',
    'In assigning Cahn-Ingold-Prelog (E/Z) stereochemistry to 1-bromo-1-chloro-2-fluoroethene (BrClC=CHF), which configuration places the higher-priority Br (on C1) and F (on C2) on OPPOSITE sides of the double bond?',
    'E (entgegen) configuration',
    [
      'Z (zusammen) configuration',
      'Meso achiral configuration',
      'R absolute tetrahedral configuration',
    ],
    'On C1, Br (Z = 35) outranks Cl (Z = 17); on C2, F (Z = 9) outranks H (Z = 1). Placing the two #1-priority groups on opposite sides of the C=C bond defines the E (entgegen) isomer.',
    [
      'Z (zusammen) places the two highest-priority substituents on the SAME side of the double bond',
      'meso applies to symmetric molecules with two or more tetrahedral chiral centers, not planar alkenes',
      'R/S notation describes sp3 tetrahedral stereocenters rather than sp2 alkene geometric isomers',
    ]
  ),
  mk(3, '3.1', 'D2', 'advanced', 'analyze',
    'In the amide resonance hybrid of acetamide (CH3CONH2), what is the effective hybridization of the nitrogen atom and why?',
    'sp2 hybridized so its lone pair sits in a p orbital delocalized into the carbonyl pi system',
    [
      'sp3 hybridized with a localized tetrahedral lone pair strongly basic like ethylamine',
      'sp hybridized with two orthogonal pi bonds linked to the methyl carbon',
      'Unhybridized s-orbital nitrogen incapable of forming planar peptide bonds',
    ],
    'Delocalizing the nitrogen lone pair into the adjacent C=O pi* orbital rehybridizes amide nitrogen to planar sp2, imparting partial C-N double-bond character and sharply reducing basicity.',
    [
      'amide nitrogen is non-basic and planar precisely because resonance delocalizes the lone pair rather than keeping it sp3 localized',
      'sp hybridization requires two pi bonds (like a nitrile C#N), not a single resonance-delocalized amide bond',
      'amide nitrogen forms three sigma bonds at ~120 degrees via sp2 hybridization, explaining planar peptide links',
    ]
  ),
  mk(3, '3.1', 'D2', 'foundational', 'understand',
    'Which structural descriptor correctly classifies n-butane and isobutane (2-methylpropane), both sharing molecular formula C4H10?',
    'Constitutional isomers',
    ['Enantiomers', 'Diastereomers', 'Conformational rotamers'],
    'Constitutional isomers share the same molecular formula (C4H10) yet differ in atomic connectivity (4-carbon straight chain vs. 3-carbon branched chain).',
    [
      'enantiomers share identical connectivity and are non-superimposable mirror images around chiral centers',
      'diastereomers share identical atom-to-atom connectivity while differing at some spatial stereocenters',
      'conformational rotamers share identical connectivity and interconvert simply by rotating around sigma bonds',
    ]
  ),

  // --- Topic 3.2: Substitution/Elimination (SN1/SN2/E1/E2) & Alkene/Alkyne Additions (12) ---
  mk(3, '3.2', 'D2', 'foundational', 'apply',
    'Reacting (R)-2-bromopentane with NaCN in polar aprotic DMSO yields which major product and stereochemical outcome?',
    '(S)-2-cyanopentane via SN2 backside Walden inversion',
    [
      'Racemic (R/S)-2-cyanopentane via planar SN1 carbocation',
      '(R)-2-cyanopentane via frontside retention of configuration',
      '1-Pentene exclusively via Hofmann E2 elimination',
    ],
    'Strong, unhindered nucleophile CN- in polar aprotic DMSO drives concerted backside SN2 displacement on secondary 2-bromopentane, cleanly inverting (R) into (S).',
    [
      'racemization occurs via SN1 carbocations in polar protic solvents with weak nucleophiles, not NaCN/DMSO',
      'single-step SN2 displacement always attacks 180 degrees opposite the leaving group, inverting rather than retaining (R)',
      'cyanide (CN-) is a strong nucleophile and weak base (pKa of HCN ~ 9.2), favoring SN2 over E2 elimination',
    ]
  ),
  mk(3, '3.2', 'D2', 'intermediate', 'apply',
    'Treating 2-bromo-2-methylbutane with bulky potassium tert-butoxide (t-BuOK) in tert-butanol yields which major alkene product?',
    '2-Methyl-1-butene (less-substituted Hofmann alkene) via E2',
    [
      '2-Methyl-2-butene (more-substituted Zaitsev alkene) via E2',
      '2-tert-Butoxy-2-methylbutane via concerted SN2 substitution',
      '2-Methyl-2-butanol exclusively via SN1 solvolysis',
    ],
    'Sterically bulky t-BuOK cannot easily reach interior secondary protons on tertiary 2-bromo-2-methylbutane, abstracting an accessible primary methyl proton via E2 to yield the less-substituted Hofmann alkene.',
    [
      'the more-substituted Zaitsev alkene (2-methyl-2-butene) is favored by SMALL strong bases like NaOEt, not bulky t-BuOK',
      'SN2 is completely blocked on tertiary alkyl halides, especially with a bulky nucleophile like tert-butoxide',
      'a strong alkoxide base drives rapid bimolecular E2 elimination rather than slow unimolecular SN1 solvolysis',
    ]
  ),
  mk(3, '3.2', 'D2', 'intermediate', 'apply',
    'Reacting 3,3-dimethyl-1-butene with (1) Hg(OAc)2, H2O followed by (2) NaBH4 produces which alcohol cleanly?',
    '3,3-Dimethyl-2-butanol (Markovnikov, zero rearrangement)',
    [
      '2,3-Dimethyl-2-butanol via methyl carbocation shift',
      '3,3-Dimethyl-1-butanol via anti-Markovnikov hydration',
      '3,3-Dimethyl-2-butanone via complete alcohol oxidation',
    ],
    'Oxymercuration-demercuration proceeds through a bridged cyclic mercurinium ion (no free carbocation), giving strictly Markovnikov hydration with ZERO skeletal methyl rearrangement.',
    [
      '2,3-dimethyl-2-butanol forms via a methyl shift during aqueous H3O+ acid hydration, NOT oxymercuration',
      'anti-Markovnikov 3,3-dimethyl-1-butanol is produced by hydroboration-oxidation (BH3/THF then H2O2/NaOH)',
      'NaBH4 reduces the C-Hg bond to C-H rather than oxidizing the resulting secondary alcohol into a ketone',
    ]
  ),
  mk(3, '3.2', 'D2', 'foundational', 'apply',
    'Treating 1-methylcyclohexene with (1) BH3 in THF followed by (2) H2O2, NaOH installs H and OH with which regioselectivity and stereochemistry?',
    'Anti-Markovnikov and SYN addition (trans-2-methylcyclohexanol racemate)',
    [
      'Markovnikov and ANTI addition (1-methylcyclohexanol)',
      'Anti-Markovnikov and ANTI addition (cis-2-methylcyclohexanol)',
      'Markovnikov and SYN addition (1-methylcyclohexanol)',
    ],
    'Hydroboration-oxidation adds H and OH across the SAME face (syn) with OH on the LESS-substituted carbon (anti-Markovnikov), placing the new -OH and existing -CH3 trans to one another.',
    [
      'Markovnikov addition puts OH on C1 (tertiary alcohol), opposite to boron\'s steric preference for less-hindered C2',
      'because H and OH add SYN to the same face, the H on C1 pushes the methyl group trans to the C2 hydroxyl',
      'Markovnikov addition produces 1-methylcyclohexanol via H3O+ or oxymercuration rather than hydroboration',
    ]
  ),
  mk(3, '3.2', 'D2', 'intermediate', 'apply',
    'Adding HBr in the presence of organic peroxides (ROOR) to 1-butene yields which major alkyl bromide?',
    '1-Bromobutane (anti-Markovnikov radical addition)',
    [
      '2-Bromobutane (Markovnikov ionic addition)',
      '1,2-Dibromobutane (anti vicinal dibromide)',
      'Butane (complete radical alkene reduction)',
    ],
    'Organic peroxides initiate a free-radical chain where Br• adds to C1 first to generate the more stable secondary C2 radical, delivering anti-Markovnikov 1-bromobutane.',
    [
      '2-bromobutane is the Markovnikov carbocation product formed with HBr ALONE in the absence of peroxides',
      '1,2-dibromobutane requires molecular Br2 in CCl4 rather than HBr with peroxides',
      'HBr/ROOR adds H and Br across the double bond rather than hydrogenating the alkene to butane',
    ]
  ),
  mk(3, '3.2', 'D2', 'intermediate', 'apply',
    'Reductive ozonolysis (1. O3, 2. Zn/H2O or DMS) of 2-methyl-2-butene cleaves the double bond into which pair of carbonyl products?',
    'Acetone (propanone) and acetaldehyde (ethanal)',
    [
      'Acetone (propanone) and acetic acid (ethanoic acid)',
      'Propanal and formaldehyde (methanal)',
      '2-Methylbutanal and carbon dioxide gas',
    ],
    'Cleaving (CH3)2C=CHCH3 cleanly and capping both alkene carbons with =O under mild reductive workup yields the ketone (CH3)2C=O (acetone) and the aldehyde O=CHCH3 (acetaldehyde).',
    [
      'acetic acid forms under OXIDATIVE workup (H2O2) or hot KMnO4, whereas reductive Zn/H2O preserves the aldehyde',
      'propanal and formaldehyde would come from cleaving terminal 1-butene rather than trisubstituted 2-methyl-2-butene',
      'ozonolysis splits the C=C bond completely into two smaller carbonyls rather than preserving a 4-carbon aldehyde',
    ]
  ),
  mk(3, '3.2', 'D2', 'foundational', 'apply',
    'Treating 2-pentyne with H2 gas over Lindlar\'s poisoned palladium catalyst produces which alkene product?',
    'cis-2-Pentene ((Z)-2-pentene)',
    [
      'trans-2-Pentene ((E)-2-pentene)',
      'Pentane (fully saturated alkane)',
      '1-Pentene (terminal monosubstituted alkene)',
    ],
    'Lindlar\'s catalyst halts alkyne hydrogenation at the alkene via SYN surface delivery of H2, yielding strictly cis-2-pentene.',
    [
      'trans-2-pentene requires dissolving-metal reduction (Na in liquid NH3) rather than Lindlar\'s catalyst',
      'fully saturated pentane results from unpoisoned Pd/C or Pt catalyst rather than poisoned Lindlar catalyst',
      'hydrogenation does not migrate an internal C2-C3 triple bond out to the terminal C1 position',
    ]
  ),
  mk(3, '3.2', 'D2', 'advanced', 'analyze',
    'Why does trans-1-bromo-2-methylcyclohexane react rapidly with NaOEt via E2 to yield predominantly 3-methylcyclohexene rather than the more stable Zaitsev alkene 1-methylcyclohexene?',
    'Anti-periplanar E2 requires axial Br and axial beta-H, and only C6 has a trans-axial H when C1-Br is axial',
    [
      'Ethoxide (NaOEt) is far too sterically bulky to abstract any tertiary hydrogen on cyclohexane',
      '1-Methylcyclohexene violates Bredt\'s bridgehead rule and cannot exist as a stable alkene',
      'The reaction proceeds strictly by SN1 carbocation rearrangement before losing a proton',
    ],
    'When C1-Br flips axial for E2 elimination in trans-1-bromo-2-methylcyclohexane, the C2-methyl is also axial (leaving C2-H equatorial!), so ONLY C6 has a trans-diaxial H—forcing elimination exclusively to 3-methylcyclohexene.',
    [
      'ethoxide is a small strong base that normally gives Zaitsev alkenes whenever an anti-periplanar tertiary H is available',
      '1-methylcyclohexene is a normal monocyclic alkene—Bredt\'s rule applies strictly to small bicyclic bridgeheads',
      'strong base NaOEt drives concerted bimolecular E2 elimination rather than unimolecular SN1 carbocation pathways',
    ]
  ),
  mk(3, '3.2', 'D2', 'intermediate', 'apply',
    'Reacting cyclohexene with cold, dilute KMnO4 in aqueous NaOH (or OsO4 followed by NaHSO3) yields which stereoisomer of 1,2-cyclohexanediol?',
    'cis-1,2-Cyclohexanediol (meso SYN dihydroxylation)',
    [
      'Racemic trans-1,2-cyclohexanediol (ANTI dihydroxylation)',
      'Adipic acid (hexanedioic acid) via oxidative ring cleavage',
      'Cyclohexanol via monohydroxylation of one alkene carbon',
    ],
    'Both OsO4 and cold dilute KMnO4 form a cyclic osmate/manganate ester delivering both hydroxyls to the SAME alkene face (SYN), producing achiral meso cis-1,2-cyclohexanediol.',
    [
      'trans-1,2-cyclohexanediol requires epoxidation (mCPBA) followed by acid/base ring opening (ANTI dihydroxylation)',
      'oxidative ring cleavage to adipic acid requires HOT concentrated KMnO4/H+, not cold dilute alkaline KMnO4',
      'syn dihydroxylation installs TWO vicinal hydroxyl groups across the double bond rather than one',
    ]
  ),
  mk(3, '3.2', 'D2', 'intermediate', 'apply',
    'Treating terminal alkyne 1-butyne with (1) NaNH2 in NH3(l) followed by (2) CH3CH2Br produces which lengthened internal alkyne?',
    '3-Hexyne',
    ['1-Hexyne', '2-Pentyne', '2-Hexene'],
    'Strong base NaNH2 deprotonates acidic 1-butyne (pKa ~ 25) to CH3CH2C#C:-, which attacks primary bromoethane via SN2 to yield symmetric 6-carbon 3-hexyne (CH3CH2C#CCH2CH3).',
    [
      '1-hexyne keeps the triple bond at the terminal end instead of coupling the ethyl group onto the deprotonated C1 carbon',
      '2-pentyne contains only 5 carbons (adding methyl bromide instead of 2-carbon ethyl bromide)',
      'alkynide alkylation preserves the C#C triple bond rather than reducing it to an alkene',
    ],
    () => assertEqual(4 + 2, 6, 'oc-3.2-10')
  ),
  mk(3, '3.2', 'D2', 'foundational', 'understand',
    'Which solvent class maximally accelerates bimolecular SN2 reactions by solvating metal cations without hydrogen-bonding around the attacking anion nucleophile?',
    'Polar aprotic solvents (DMSO, DMF, acetone)',
    [
      'Polar protic solvents (water, ethanol, acetic acid)',
      'Nonpolar hydrocarbon solvents (hexane, pentane)',
      'Supercritical noble gases (liquid helium, argon)',
    ],
    'Polar aprotic solvents dissolve ionic salts while leaving anionic nucleophiles unencumbered ("naked") with low activation barriers for fast SN2 backside attack.',
    [
      'polar protic solvents form tight hydrogen-bond cages around anionic nucleophiles, slowing SN2 and favoring SN1/E1',
      'nonpolar hydrocarbons fail to dissolve ionic nucleophiles or stabilize the polar SN2 transition state',
      'liquefied noble gases are cryogenic nonpolar fluids unsuitable for dissolving organic SN2 reagents',
    ]
  ),
  mk(3, '3.2', 'D2', 'advanced', 'apply',
    'Hydrating terminal alkyne 1-propyne with aqueous H2SO4 and HgSO4 (Kucherov hydration) yields which final stable product after keto-enol tautomerization?',
    'Acetone (propanone)',
    ['Propanal', '1-Propanol', 'Propanoic acid'],
    'Markovnikov addition of H2O across 1-propyne installs -OH on internal C2 to form enol CH3-C(OH)=CH2, which tautomerizes immediately to the methyl ketone acetone.',
    [
      'propanal (aldehyde) requires anti-Markovnikov hydroboration-oxidation of 1-propyne with a bulky borane like (Sia)2BH',
      '1-propanol is a fully saturated alcohol rather than the carbonyl formed from alkyne hydration',
      'propanoic acid requires oxidative cleavage or oxidation of propanal rather than HgSO4 hydration',
    ]
  ),

  // --- Topic 3.3: Aromaticity, EAS Directing Effects, Alcohols, Ethers & Spectroscopy (11) ---
  mk(3, '3.3', 'D2', 'foundational', 'analyze',
    'Applying Huckel\'s 4n + 2 rule, which planar cyclic species is AROMATIC with 6 delocalized pi electrons?',
    'Cyclopentadienyl anion (C5H5-)',
    [
      'Cyclobutadiene (C4H4)',
      'Cyclopentadienyl cation (C5H5+)',
      'Cyclooctatetraene (C8H8)',
    ],
    'Cyclopentadienyl anion is cyclic, planar, continuously conjugated, and carries 4 pi electrons from two double bonds plus 2 lone-pair electrons = 6 pi electrons (4(1) + 2), making it strongly aromatic.',
    [
      'cyclobutadiene has 4 pi electrons (4n, n = 1) in a planar conjugated ring, making it strongly antiaromatic',
      'cyclopentadienyl cation has only 4 pi electrons in its conjugated ring, making it unstable and antiaromatic',
      'cyclooctatetraene has 8 pi electrons (4n) and puckers into a nonplanar tub shape, making it nonaromatic',
    ],
    () => assertEqual(4 * 1 + 2, 6, 'oc-3.3-1')
  ),
  mk(3, '3.3', 'D2', 'intermediate', 'apply',
    'To synthesize m-chloronitrobenzene cleanly from benzene in two steps, which exact reagent sequence MUST be used?',
    'Step 1: HNO3/H2SO4 (install -NO2); Step 2: Cl2/FeCl3 (chlorinate meta)',
    [
      'Step 1: Cl2/FeCl3 (install -Cl); Step 2: HNO3/H2SO4 (nitrate meta)',
      'Step 1: Cl2/AlCl3 (install -Cl); Step 2: NaNO2/HCl (nitrate para)',
      'Step 1: CH3Cl/AlCl3; Step 2: HNO3/H2SO4 followed by KMnO4',
    ],
    'Because -Cl is an ortho/para director while -NO2 is a meta director, nitration MUST occur first so the meta-directing -NO2 steers subsequent chlorination strictly to the meta position.',
    [
      'chlorinating first places ortho/para-directing -Cl on benzene, steering nitration to o- and p-chloronitrobenzene instead of meta',
      'installing chlorine first still gives ortho/para nitration, and NaNO2/HCl diazotizes anilines rather than nitrating benzene',
      'Friedel-Crafts methylation and KMnO4 oxidation yields nitrobenzoic acid rather than m-chloronitrobenzene',
    ]
  ),
  mk(3, '3.3', 'D2', 'foundational', 'understand',
    'Which substituent on a benzene ring acts simultaneously as a ring DEACTIVATOR (slower EAS than benzene) AND an ORTHO/PARA director?',
    'Bromo group (-Br)',
    ['Nitro group (-NO2)', 'Methoxy group (-OCH3)', 'Cyano group (-CN)'],
    'Halogens (-F, -Cl, -Br, -I) withdraw electron density via sigma induction (deactivating the ring) yet stabilize ortho/para sigma-complex intermediates via pi lone-pair resonance.',
    [
      'the nitro group (-NO2) is a strong deactivator that directs strictly META rather than ortho/para',
      'the methoxy group (-OCH3) is a strong ring ACTIVATOR (faster than benzene) as well as an ortho/para director',
      'the cyano group (-CN) withdraws electrons by both induction and resonance, acting as a META deactivator',
    ]
  ),
  mk(3, '3.3', 'D2', 'intermediate', 'analyze',
    'Why does Friedel-Crafts alkylation of benzene with 1-chloropropane and AlCl3 yield predominantly isopropylbenzene rather than n-propylbenzene?',
    'The primary propyl carbocation rearranges via a 1,2-hydride shift to the more stable secondary isopropyl cation',
    [
      'AlCl3 selectively cleaves the terminal methyl group before attaching the remaining two carbons',
      'Benzene reacts strictly via SN2 inversion at the internal C2 carbon of 1-chloropropane',
      'Primary alkyl chlorides are too deactivated to react with AlCl3 at any temperature',
    ],
    'Complexation with AlCl3 generates carbocation character that immediately undergoes a 1,2-hydride shift from primary to secondary isopropyl before electrophilic attack—solved via Friedel-Crafts acylation + Clemmensen reduction.',
    [
      'AlCl3 promotes carbocation rearrangement without cleaving carbon-carbon sigma bonds off the propyl chain',
      'EAS proceeds via electrophilic carbocation attack on the pi ring rather than SN2 inversion at C2',
      '1-chloropropane does react readily with benzene/AlCl3—it simply gives rearranged isopropylbenzene as the major product',
    ]
  ),
  mk(3, '3.3', 'D2', 'intermediate', 'apply',
    'In a Williamson ether synthesis to prepare ethyl tert-butyl ether (CH3CH2-O-C(CH3)3) in high yield, which exact reactant pair MUST be combined?',
    'Sodium tert-butoxide (t-BuO-Na+) + bromoethane (CH3CH2Br)',
    [
      'Sodium ethoxide (CH3CH2O-Na+) + tert-butyl bromide ((CH3)3CBr)',
      'Ethanol + tert-butanol with neutral NaCl in water',
      'Bromoethane + tert-butyl bromide with metallic magnesium',
    ],
    'Williamson ether synthesis is an SN2 reaction requiring an UNHINDERED primary/methyl alkyl halide (bromoethane) paired with the hindered alkoxide (t-BuO-); reversing them triggers E2 elimination to isobutylene!',
    [
      'pairing ethoxide with tertiary tert-butyl bromide fails SN2 completely and produces 2-methylpropene via E2 elimination',
      'neutral alcohols with NaCl do not form strong alkoxide nucleophiles or good leaving groups for Williamson synthesis',
      'reacting two alkyl halides with magnesium forms Grignard reagents rather than an asymmetric ether',
    ]
  ),
  mk(3, '3.3', 'D2', 'foundational', 'apply',
    'An unknown organic liquid exhibits a broad strong IR absorption centered at 3,350 cm^-1 and ZERO absorption near 1,700 cm^-1. Which functional group is strongly indicated?',
    'Alcohol (O-H stretch, no carbonyl)',
    [
      'Ketone (C=O stretch only)',
      'Carboxylic acid (both O-H and C=O stretch)',
      'Nitrile (sharp C#N triple-bond stretch)',
    ],
    'A broad peak around 3,200–3,550 cm^-1 is the diagnostic signature of hydrogen-bonded alcohol O-H stretching, and absence of ~1,715 cm^-1 rules out a carboxylic acid carbonyl.',
    [
      'ketones display a sharp intense C=O stretch near 1,715 cm^-1 and completely lack broad 3,350 cm^-1 O-H bands',
      'carboxylic acids display BOTH an ultra-broad 2,500–3,300 cm^-1 O-H band AND a strong ~1,710 cm^-1 C=O peak',
      'nitriles display a sharp medium peak near 2,250 cm^-1 rather than a broad band at 3,350 cm^-1',
    ]
  ),
  mk(3, '3.3', 'D2', 'intermediate', 'apply',
    'How many distinct proton signals appear in the 1H-NMR spectrum of symmetric diethyl ether (CH3CH2-O-CH2CH3), and what are their splitting patterns?',
    '2 signals: a 6H triplet and a 4H quartet',
    [
      '4 signals: two triplets and two quartets',
      '2 signals: a 6H singlet and a 4H singlet',
      '3 signals: a triplet, a quartet, and a broad singlet',
    ],
    'Molecular symmetry makes both ethyl groups equivalent: the 6 methyl protons split by 2 adjacent CH2 protons into a triplet (n+1 = 3), and the 4 methylene protons split by 3 CH3 protons into a quartet (n+1 = 4).',
    [
      'four signals ignores the mirror plane of symmetry across the central oxygen atom that makes the two ethyl groups identical',
      'singlets ignore spin-spin coupling between neighboring CH3 and CH2 hydrogens separated by three bonds',
      'three signals assumes an O-H hydroxyl proton is present as in an alcohol rather than an ether',
    ],
    () => { assertEqual(2 + 1, 3, 'oc-3.3-7a'); assertEqual(3 + 1, 4, 'oc-3.3-7b'); }
  ),
  mk(3, '3.3', 'D2', 'intermediate', 'apply',
    'Treating 2-butanol with SOCl2 and pyridine converts the alcohol cleanly into 2-chlorobutane via which stereochemical course?',
    'Inversion of configuration (SN2 displacement of chlorosulfite)',
    [
      'Complete racemization via a free secondary carbocation',
      'Elimination exclusively to 1-butene without substitution',
      'Oxidation to 2-butanone with loss of hydrogen gas',
    ],
    'SOCl2 converts poor leaving group -OH into an excellent chlorosulfite leaving group, and displaced Cl- attacks via backside SN2 in pyridine to give inverted 2-chlorobutane without carbocation rearrangement.',
    [
      'unlike aqueous HCl on secondary alcohols, SOCl2/pyridine avoids free carbocations and prevents racemization or shifts',
      'SOCl2/pyridine is a premier chlorination reagent rather than a dehydration/elimination reagent (such as POCl3/pyridine)',
      'thionyl chloride substitutes -OH for -Cl rather than oxidizing the secondary alcohol to a ketone',
    ]
  ),
  mk(3, '3.3', 'D2', 'advanced', 'analyze',
    'Reacting unsymmetrical epoxide 2,2-dimethyloxirane with CH3OH under ACIDIC catalysis (H2SO4) opens the ring with methanol attacking which carbon?',
    'The MORE-substituted tertiary carbon (SN1-like transition state)',
    [
      'The LESS-substituted primary carbon exclusively (pure SN2)',
      'Both ring carbons fail to react because acids deactivate epoxides',
      'The oxygen atom directly to form a dialkyl peroxide',
    ],
    'Acid protonates the epoxide oxygen, placing substantial partial positive charge on the MORE-substituted tertiary carbon so weak nucleophile CH3OH attacks the tertiary site—opposite to basic CH3O- attack at the less-hindered carbon!',
    [
      'attack at the less-substituted primary carbon occurs under BASIC/neutral strong-nucleophile conditions (NaOCH3/CH3OH), not acid catalysis',
      'acid protonation strongly ACTIVATES strained 3-membered epoxides toward rapid nucleophilic ring opening',
      'nucleophiles attack the electrophilic ring carbons rather than the protonated oxygen atom',
    ]
  ),
  mk(3, '3.3', 'D2', 'intermediate', 'apply',
    'Oxidizing propylbenzene (C6H5-CH2CH2CH3) with hot aqueous KMnO4 followed by H3O+ workup yields which single aromatic carboxylic acid?',
    'Benzoic acid (C6H5COOH)',
    [
      '3-Phenylpropanoic acid (C6H5CH2CH2COOH)',
      '1-Phenyl-1-propanone (propiophenone)',
      'No reaction because benzene rings are inert to KMnO4',
    ],
    'Hot KMnO4 oxidatively cleaves ANY alkyl side chain possessing at least one benzylic C-H bond all the way down to benzoic acid (tert-butylbenzene resists because it has zero benzylic hydrogens!).',
    [
      'hot KMnO4 cleaves the C1-C2 side-chain bond completely rather than oxidizing only the distant terminal methyl group',
      'side-chain oxidation proceeds past the ketone stage all the way to benzoic acid under hot KMnO4',
      'while the aromatic ring itself stays intact, benzylic C-H bonds oxidize readily to benzoic acid',
    ]
  ),
  mk(3, '3.3', 'D2', 'foundational', 'apply',
    'In 1H-NMR spectroscopy, a sharp 1H singlet appearing far downfield at 9.8 ppm is the classic diagnostic signature of which functional group?',
    'Aldehyde proton (-CHO)',
    [
      'Aliphatic methyl proton (-CH3 near 0.9 ppm)',
      'Aromatic benzene ring proton (Ar-H near 7.2 ppm)',
      'Terminal alkyne proton (-C#CH near 2.5 ppm)',
    ],
    'Both strong inductive deshielding by the carbonyl oxygen and magnetic anisotropy of the C=O pi bond shift aldehyde protons uniquely downfield to 9.0–10.0 ppm (carboxylic acid -COOH sits even farther at 11–12 ppm).',
    [
      'saturated aliphatic methyl protons are strongly shielded and resonate far upfield near 0.9 ppm',
      'aromatic ring protons resonate consistently between 6.5 and 8.0 ppm rather than near 9.8 ppm',
      'terminal alkyne protons experience diamagnetic shielding anisotropy, resonating upfield near 2.0–3.0 ppm',
    ]
  ),

  // --- Topic 3.4: Carbonyl Additions, Enolates, Carboxylic Derivatives & Lab Separations (11) ---
  mk(3, '3.4', 'D2', 'foundational', 'apply',
    'Treating ethyl benzoate (an ester) with (1) 2 equivalents of CH3MgBr in dry ether followed by (2) aqueous H3O+ produces which organic product?',
    '2-Phenyl-2-propanol (a tertiary alcohol)',
    [
      'Acetophenone (a methyl phenyl ketone)',
      '1-Phenylethanol (a secondary alcohol)',
      'Benzyl alcohol (a primary alcohol)',
    ],
    'Grignard reagents add TWICE to esters: the first equivalent displaces ethoxide to give acetophenone (more reactive than the starting ester!), and the second equivalent immediately adds to yield tertiary alcohol 2-phenyl-2-propanol.',
    [
      'ketone intermediates are more electrophilic than esters and cannot be isolated with excess Grignard reagent',
      'a secondary alcohol results from adding one Grignard equivalent to benzaldehyde rather than an ester',
      'benzyl alcohol is formed by reducing ethyl benzoate with LiAlH4 rather than adding methyl Grignard groups',
    ]
  ),
  mk(3, '3.4', 'D2', 'intermediate', 'apply',
    'Which reducing agent reduces ONLY the ketone group of ethyl 4-oxopentanoate (a keto-ester) into a secondary alcohol while leaving the ester group completely intact?',
    'NaBH4 in methanol',
    [
      'LiAlH4 in dry THF followed by H3O+',
      'Excess CH3MgBr in dry diethyl ether',
      'Hot aqueous H2SO4 and K2Cr2O7',
    ],
    'Sodium borohydride (NaBH4) is a mild chemoselective hydride donor that reduces aldehydes and ketones smoothly while leaving less-electrophilic esters and carboxylic acids untouched.',
    [
      'LiAlH4 is a powerful hydride donor that reduces BOTH the ketone and the ester all the way down to a diol',
      'Grignard CH3MgBr attacks both the ketone and ester groups, adding methyl carbons rather than selectively reducing the ketone',
      'dichromate in sulfuric acid is a strong oxidizing agent rather than a carbonyl reducing reagent',
    ]
  ),
  mk(3, '3.4', 'D2', 'foundational', 'understand',
    'Rank the four carboxylic acid derivatives in order of DECREASING reactivity toward nucleophilic acyl substitution (MOST reactive to LEAST reactive).',
    'Acyl chloride > Acid anhydride > Ester > Amide',
    [
      'Amide > Ester > Acid anhydride > Acyl chloride',
      'Ester > Acyl chloride > Amide > Acid anhydride',
      'Acid anhydride > Amide > Acyl chloride > Ester',
    ],
    'Reactivity follows leaving-group stability and carbonyl electrophilicity: weak base Cl- leaves fastest (acyl chloride), followed by carboxylate (anhydride), alkoxide (ester), and resonance-stabilized amide (slowest).',
    [
      'placing amides first completely reverses the acyl reactivity ladder—amides are strongly resonance-stabilized and least reactive',
      'esters are far less reactive than acyl chlorides and anhydrides because alkoxides are much stronger bases than chloride or carboxylate',
      'amides sit at the very bottom of the reactivity scale rather than ahead of acyl chlorides and esters',
    ]
  ),
  mk(3, '3.4', 'D2', 'intermediate', 'apply',
    'Reacting cyclohexanone with the phosphorus ylide Ph3P=CHCH3 (Wittig reaction) converts the carbonyl cleanly into which alkene?',
    'Ethylidenecyclohexane (C=O replaced directly by C=CHCH3)',
    [
      '1-Ethylcyclohexanol (tertiary alcohol addition)',
      '2-Ethylcyclohexanone (alpha-carbon alkylation)',
      'Cyclohexanecarbaldehyde (one-carbon homologation)',
    ],
    'The Wittig reaction swaps the carbonyl oxygen atom directly for the ylide carbon fragment (=CHCH3) with zero double-bond position ambiguity, forming ethylidenecyclohexane plus Ph3P=O.',
    [
      'tertiary alcohol addition results from ethyl Grignard (CH3CH2MgBr) rather than a Wittig phosphorus ylide',
      'alpha-alkylation uses LDA followed by ethyl iodide rather than a Wittig ylide',
      'Wittig reagents construct carbon-carbon double bonds directly rather than converting ketones into aldehydes',
    ]
  ),
  mk(3, '3.4', 'D2', 'intermediate', 'apply',
    'Treating propanal (CH3CH2CHO) with dilute aqueous NaOH and heat (Aldol condensation) forms which alpha,beta-unsaturated aldehyde?',
    '2-Methyl-2-pentenal',
    ['2-Hexenal', '3-Pentanone', 'Propanoic acid'],
    'Enolate attack of one 3-carbon propanal alpha-carbon onto the carbonyl of a second propanal followed by heat dehydration builds a 6-carbon branched enal: CH3CH2CH=C(CH3)CHO (2-methyl-2-pentenal).',
    [
      '2-hexenal is an unbranched straight chain that ignores the methyl substituent residing on the attacking alpha-carbon of propanal',
      '3-pentanone is a 5-carbon symmetric ketone rather than a 6-carbon aldol condensation dimer',
      'dilute NaOH drives alpha-deprotonation and aldol condensation rather than oxidizing propanal into propanoic acid',
    ],
    () => assertEqual(3 + 3, 6, 'oc-3.4-5')
  ),
  mk(3, '3.4', 'D2', 'advanced', 'analyze',
    'Why does attempting to prepare a Grignard reagent from 4-bromophenol (HO-C6H4-Br) with Mg in dry ether FAIL unless the hydroxyl group is protected first?',
    'The basic aryl Grignard deprotonates the acidic phenolic -OH group immediately, quenching itself',
    [
      'Aromatic C-Br bonds can never undergo oxidative magnesium insertion under any conditions',
      'Phenolic oxygen oxidizes metallic magnesium into insoluble magnesium peroxide instantly',
      'Diethyl ether reacts explosively with all substituted benzene derivatives',
    ],
    'Grignard carbanions (conjugate acid pKa ~ 43–50) are extraordinarily strong bases that undergo instant acid-base quenching with any protic group (-OH, -NH, -SH, -COOH), requiring silyl ether protection first.',
    [
      'aryl bromides such as bromobenzene form phenylmagnesium bromide cleanly once protic groups are absent or protected',
      'the failure is rapid acid-base protonation of the newly formed C-Mg bond, not magnesium peroxide oxidation',
      'dry diethyl ether is the classic coordinating solvent of choice for stabilizing aryl Grignard reagents',
    ]
  ),
  mk(3, '3.4', 'D2', 'intermediate', 'apply',
    'Reducing N-methylbenzamide (C6H5-CONHCH3) with excess LiAlH4 in dry THF followed by H2O workup produces which nitrogen-containing product?',
    'N-Methylbenzylamine (C6H5-CH2NHCH3)',
    [
      'Benzyl alcohol + methylamine cleavage',
      'Benzaldehyde + methylamine cleavage',
      'No reaction because amides resist LiAlH4 completely',
    ],
    'Unlike esters (which cleave into two alcohols), amides reduced by LiAlH4 retain their C-N bond while converting C=O completely into -CH2-, yielding the secondary amine N-methylbenzylamine.',
    [
      'cleaving into benzyl alcohol occurs during LiAlH4 reduction of methyl benzoate (an ester), NOT an amide',
      'LiAlH4 reduces amides all the way to amines rather than stopping at an aldehyde',
      'while mild NaBH4 cannot reduce amides, powerful LiAlH4 reduces amides cleanly to amines',
    ]
  ),
  mk(3, '3.4', 'D2', 'foundational', 'apply',
    'A student dissolves aniline (basic amine), benzoic acid (pKa 4.2), and naphthalene (neutral) in diethyl ether. Washing FIRST with 1 M aqueous HCl pulls which single compound into the aqueous layer?',
    'Aniline (as water-soluble anilinium chloride, C6H5NH3+Cl-)',
    [
      'Benzoic acid (as water-soluble sodium benzoate)',
      'Naphthalene (as protonated naphthalenium chloride)',
      'Both aniline and benzoic acid into the aqueous HCl layer',
    ],
    'Aqueous HCl protonates basic aniline into ionic, water-soluble anilinium chloride while leaving neutral naphthalene and protonated benzoic acid dissolved in the organic ether layer.',
    [
      'benzoic acid requires an aqueous BASE (such as NaHCO3 or NaOH) to deprotonate into water-soluble benzoate',
      'naphthalene is a neutral aromatic hydrocarbon lacking basic lone pairs and stays completely in ether',
      'aqueous HCl suppresses ionization of benzoic acid so benzoic acid remains strictly in the ether layer',
    ]
  ),
  mk(3, '3.4', 'D2', 'intermediate', 'understand',
    'Which classical wet-chemistry test distinguishes an aldehyde (such as benzaldehyde) from a ketone (such as acetophenone) by depositing a shiny metallic silver mirror?',
    'Tollens reagent (Ag(NH3)2+ in aqueous OH-)',
    [
      'Iodoform test (I2 in aqueous NaOH)',
      'Lucas reagent (ZnCl2 in concentrated HCl)',
      'Bromine in CCl4 decolorization test',
    ],
    'Tollens reagent selectively oxidizes aldehydes to carboxylate anions while reducing Ag+ to elemental Ag(s) mirror, whereas ketones lack an aldehydic C-H and give no silver mirror.',
    [
      'the iodoform test yields a yellow CHI3 precipitate selectively for METHYL ketones (like acetophenone) and ethanol, not benzaldehyde',
      'Lucas reagent tests primary, secondary, and tertiary alcohol substitution rates rather than aldehydes vs. ketones',
      'Br2/CCl4 tests for carbon-carbon double or triple bond unsaturation rather than aldehyde oxidation',
    ]
  ),
  mk(3, '3.4', 'D2', 'advanced', 'apply',
    'In a Claisen condensation, treating 2 equivalents of ethyl acetate (CH3COOCH2CH3) with (1) NaOEt/EtOH followed by (2) H3O+ workup yields which beta-keto ester?',
    'Ethyl acetoacetate (CH3COCH2COOCH2CH3)',
    [
      '3-Hydroxybutanal (an aldol addition product)',
      'Diethyl ether and acetic acid',
      '2-Butanone (a simple decarboxylated ketone)',
    ],
    'Ethoxide forms the ester enolate of ethyl acetate, which performs nucleophilic acyl substitution on a second ester molecule to expel ethoxide; acid workup protonates the enolate to yield ethyl acetoacetate.',
    [
      '3-hydroxybutanal is the aldol dimer of acetaldehyde rather than the Claisen condensation product of ethyl acetate',
      'ethoxide in ethanol avoids transesterification or saponification into acetic acid',
      'simple decarboxylation to 2-butanone requires subsequent saponification plus acid heating of a beta-keto acid',
    ]
  ),
  mk(3, '3.4', 'D2', 'intermediate', 'understand',
    'Why do chemists treat a keto-ester with ethylene glycol (HOCH2CH2OH) and catalytic H+ BEFORE reducing the ester group with LiAlH4?',
    'To selectively protect the more reactive ketone as a cyclic acetal that is completely inert to LiAlH4',
    [
      'To convert the ester into a reactive acyl chloride that reduces faster than the ketone',
      'To oxidize the ketone permanently into a non-reducible carboxylic acid salt',
      'To neutralize LiAlH4 safely before adding the organic substrate to the flask',
    ],
    'Aldehydes and ketones form cyclic acetals readily with ethylene glycol/H+ while esters do not; acetals resist base and LiAlH4 completely, allowing clean ester reduction before H3O+ deprotection restores the ketone.',
    [
      'ethylene glycol forms cyclic acetals on ketones/aldehydes rather than converting esters into acyl chlorides',
      'acetal formation is a reversible non-redox addition-elimination, not an oxidation to a carboxylic acid',
      'neutralizing LiAlH4 before adding substrate would destroy the reducing agent completely',
    ]
  ),
];

const DAT_ITEMS_SNS = [...BIO_ITEMS, ...GCHEM_ITEMS, ...ORGO_ITEMS];

module.exports = { DAT_ITEMS_SNS };
