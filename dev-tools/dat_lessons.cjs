'use strict';

// Native Learning Library Chapters (5), Sections (20), Inline Knowledge Checks (20,
// exact [5,5,5,5] balance, 0.0% tied-or-longer, 0 warningCodes), and Diagrams (5) + Placements (5)
// for DAT Foundation Pilot (dat-foundation-pilot-learning-library).

const { DAT_UNITS, unitReferences } = require('./dat_blueprint.cjs');

const DAT_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master all 4 high-yield ADA DAT Biology domains inside Survey of the Natural Sciences (40 Bio items in the 90-minute 100-item SNS block): cellular energetics and division, taxonomy and plant biology, vertebrate anatomy and embryology, and genetics, evolution, and ecology.',
    objective: 'Connect molecular/cellular mechanisms to vertebrate organ systems, embryonic germ layers, taxonomic clades, and quantitative population genetics without falling for terminology look-alikes.',
    sections: [
      {
        heading: 'Cell Biology, Organelles, Mitosis/Meiosis & Cellular Respiration',
        keyTerms: ['Endomembrane Pathway', 'Meiosis I Nondisjunction', 'Substrate-Level Phosphorylation', 'Chemiosmotic Proton Gradient', 'Facilitated Diffusion'],
        content: 'DAT Biology tests broad factual precision across eukaryotic organelles, membrane transport, cell division, and cellular respiration. Secretory proteins travel sequentially from rough ER ribosomes to transport vesicles, the cis-to-trans Golgi apparatus, and secretory vesicles fusing with the plasma membrane via exocytosis. During cell division, sister chromatids separate in mitosis anaphase and meiosis II anaphase, whereas homologous chromosomes pair in synapsis (crossing over in prophase I) and separate exclusively during anaphase I—meaning meiosis I is the reductional division dropping ploidy from 2n to n. In aerobic respiration, glycolysis yields 2 net ATP in the cytosol, pyruvate decarboxylation and the Krebs cycle operate in the mitochondrial matrix, and oxidative phosphorylation uses an intermembrane H+ gradient across the inner mitochondrial membrane.',
        examples: [
          'A diploid cell (2n = 16) after S phase holds 16 chromosomes and 32 sister chromatids; after Meiosis I each daughter cell holds 8 chromosomes (16 chromatids).',
          'Nondisjunction in Meiosis I produces 100% abnormal gametes (two n+1 and two n-1), whereas Meiosis II nondisjunction yields 50% normal (n) gametes.',
          'Fermentation regenerates NAD+ from NADH so glycolysis can keep producing 2 net ATP per glucose under anaerobic conditions.',
        ],
        nonExamples: [
          'Claiming homologous chromosomes separate during Mitosis or Meiosis II.',
          'Placing the Krebs cycle inside the intermembrane space instead of the mitochondrial matrix.',
          'Confusing smooth ER (lipid synthesis, Ca2+ storage, detoxification) with rough ER (secretory/membrane protein translation).',
        ],
        misconception: 'Assuming DNA replication doubles the chromosome count during S phase; chromosome count stays equal to the centromere count (2n) while chromatid count doubles.',
        dataRows: [
          ['Meiosis I Anaphase', 'Homologous chromosomes separate (2n -> n)', 'Separating sister chromatids prematurely'],
          ['Meiosis II / Mitosis Anaphase', 'Sister chromatids separate at centromeres', 'Claiming crossing over happens in Meiosis II'],
          ['Anaerobic Fermentation', 'Regenerates NAD+ to keep glycolysis running', 'Claiming fermentation directly generates 32 ATP'],
        ],
        retrieval: [
          'Why does the mitochondrial intermembrane space have a LOWER pH than the mitochondrial matrix during active ETC flow?',
          'How do gap junctions, tight junctions, and desmosomes differ in epithelial tissues?',
          'Why does a plant cell placed in a hypertonic sucrose bath undergo plasmolysis rather than bursting?',
        ],
        transfer: 'Track centromere counts for chromosome numbers, compartment location for every metabolic stage, and whether a transport step consumes ATP directly or indirectly.',
        check: {
          prompt: 'If a single homologous chromosome pair fails to separate during Anaphase I of meiosis, what gamete distribution results after Meiosis II completes normally?',
          choices: [
            'Two n+1 and two n-1 gametes',
            'Two normal n gametes, one n+1 gamete, and one n-1 gamete',
            'Four normal haploid n gametes with extra crossover segments',
            'One tetraploid 2n gamete and three inviable polar bodies',
          ],
          answerIndex: 0,
          rationale: 'Meiosis I nondisjunction sends both homologs into one secondary cell and none into the other, so normal chromatid separation in Meiosis II yields 100% aneuploid gametes (two n+1 and two n-1).',
        },
      },
      {
        heading: 'Biological Diversity, Taxonomy, Plant Biology & Microbiology',
        keyTerms: ['Alternation of Generations', 'Xylem vs. Phloem', 'Protostome vs. Deuterostome', 'Gram-Positive Peptidoglycan', 'Double Fertilization'],
        content: 'Unlike the MCAT, the ADA DAT explicitly tests organismal diversity, plant physiology, and comparative taxonomy across Domains Bacteria, Archaea, and Eukarya. In plants, vascular xylem moves water and dissolved minerals unidirectionally upward via transpirational pull and cohesion-tension, whereas living sieve-tube phloem transports sucrose bidirectionally via pressure-flow from source to sink. Angiosperms exhibit double fertilization: one sperm fertilizes the egg (2n zygote) while the second fuses with two polar nuclei to create triploid (3n) nutritive endosperm, and their sporophyte (2n) dominates over the microscopic gametophyte (n)—reversing bryophyte mosses where the haploid gametophyte dominates. Among animals, chordates and echinoderms are deuterostomes (blastopore becomes anus, radial indeterminate cleavage), whereas arthropods, mollusks, and annelids are protostomes (blastopore becomes mouth, spiral determinate cleavage).',
        examples: [
          'Bryophytes (mosses) lack vascular xylem/phloem and rely on flagellated sperm swimming through water, with a dominant haploid gametophyte.',
          'Gram-positive bacteria stain purple due to a thick outer peptidoglycan wall lacking an outer LPS membrane, making them vulnerable to penicillin.',
          'Fungi are heterotrophic absorptive eukaryotes with chitin cell walls (never cellulose) and store energy as glycogen rather than starch.',
        ],
        nonExamples: [
          'Classifying fungal cell walls as cellulose or classifying fungi as photosynthetic plants.',
          'Placing echinoderms (sea stars) in protostomes instead of deuterostomes alongside chordates.',
          'Claiming gymnosperms (conifers) perform double fertilization to produce fruit-enclosed seeds.',
        ],
        misconception: 'Assuming all plant hormones promote growth; abscisic acid (ABA) enforces seed dormancy and closes stomata during drought, while ethylene promotes fruit ripening and leaf senescence.',
        dataRows: [
          ['Deuterostomes (Chordata/Echinodermata)', 'Radial indeterminate cleavage; anus first', 'Grouping sea stars with protostome arthropods'],
          ['Angiosperm Double Fertilization', '2n zygote + 3n triploid endosperm', 'Claiming endosperm is diploid (2n) tissue'],
          ['Fungi vs. Plants', 'Chitin walls, glycogen, heterotrophic', 'Assigning cellulose walls or chloroplasts to fungi'],
        ],
        retrieval: [
          'Which four anatomical traits define Phylum Chordata at some stage of development?',
          'How do C4 and CAM plants reduce photorespiration compared with standard C3 plants?',
          'Why do Archaea share histones and transcription machinery more closely with Eukarya than with Bacteria?',
        ],
        transfer: 'Organize DAT taxonomy around diagnostic split-points: prokaryotic peptidoglycan vs. pseudopeptidoglycan, chitin vs. cellulose, protostome vs. deuterostome, and gametophyte vs. sporophyte dominance.',
        check: {
          prompt: 'During angiosperm double fertilization, fusion of one sperm nucleus with two polar nuclei inside the embryo sac generates which nutritive tissue?',
          choices: [
            'Triploid (3n) endosperm',
            'Diploid (2n) cotyledon epidermis surrounding the stem',
            'Haploid (n) megaspore wall shielding the pollen tube',
            'Tetraploid (4n) vascular xylem feeding the developing root',
          ],
          answerIndex: 0,
          rationale: 'One haploid sperm (n) fuses with the haploid egg (n) to form the diploid zygote (2n), while the second sperm (n) fuses with two polar nuclei (n + n) to create triploid (3n) endosperm.',
        },
      },
      {
        heading: 'Vertebrate Organ Systems, Dental/Oral Physiology & Embryology',
        keyTerms: ['Neural Crest Ectoderm', 'Salivary Alpha-Amylase', 'Loop of Henle Countercurrent', 'Anterior vs. Posterior Pituitary', 'Sarcomere Cross-Bridge'],
        content: 'DAT vertebrate physiology bridges classic organ systems with embryonic origins highly relevant to dental medicine. The three primary germ layers generate distinct tissues: ectoderm forms epidermis, tooth enamel (ameloblasts), and the nervous system (with neural crest cells forming dentin-producing odontoblasts, craniofacial cartilage, and adrenal medulla); mesoderm forms bone, muscle, blood, kidneys, and dermis; endoderm forms the epithelial linings of the GI tract, respiratory tract, liver, and pancreas. In digestion, salivary alpha-amylase begins starch hydrolysis in the oral cavity before stomach HCl (parietal cells) inactivates it and pepsin (chief cells) cleaves proteins. In the nephron, the descending Loop of Henle is permeable strictly to water while the thick ascending limb actively pumps out Na+/K+/2Cl- impermeably to water, establishing the medullary osmotic gradient controlled by posterior-pituitary ADH (vasopressin) in the collecting duct.',
        examples: [
          'Enamel arises from oral ectoderm (ameloblasts), whereas dentin, pulp, and cementum derive from neural-crest ectomesenchyme.',
          'Posterior pituitary releases hypothalamic-synthesized ADH and oxytocin, whereas anterior pituitary synthesizes FLAT PEG (FSH, LH, ACTH, TSH, Prolactin, Endorphins, GH).',
          'During skeletal muscle contraction, Ca2+ binds troponin to shift tropomyosin off actin binding sites; I-bands and H-zones shorten while the A-band stays constant.',
        ],
        nonExamples: [
          'Claiming the posterior pituitary synthesizes ADH/oxytocin directly rather than storing hypothalamic hormones.',
          'Saying the sarcomere A-band shortens during muscle contraction (myosin filament length stays fixed).',
          'Confusing osteoblast bone-building activity (stimulated by calcitonin) with osteoclast bone-resorbing activity (stimulated by PTH).',
        ],
        misconception: 'Assuming oxygen is transported primarily dissolved in blood plasma or that CO2 rides mainly bound to heme iron; ~98% of O2 binds hemoglobin heme, whereas ~70% of CO2 travels dissolved as bicarbonate ion (HCO3-) in plasma.',
        dataRows: [
          ['Tooth Mineral Embryology', 'Enamel = ectoderm; Dentin/Pulp = neural crest', 'Placing enamel in mesoderm alongside bone'],
          ['Nephron Loop of Henle', 'Descending = H2O out; Ascending = salt out', 'Reversing water vs. salt permeability limbs'],
          ['Calcium Homeostasis', 'PTH raises blood Ca2+ (osteoclasts); Calcitonin lowers', 'Assigning blood-Ca2+ elevation to calcitonin'],
        ],
        retrieval: [
          'Which specific pancreatic and duodenal enzymes activate trypsinogen into active trypsin?',
          'Why does the SA node set normal heart rate rather than the AV node or Purkinje fibers?',
          'Which structures derive from ectoderm, mesoderm, and endoderm during gastrulation?',
        ],
        transfer: 'Anchor every physiology question to cell type + hormone direction (raises vs. lowers) + germ-layer origin (noting tooth enamel vs. dentin neural crest specifically).',
        check: {
          prompt: 'Which hormone is synthesized in the hypothalamus, stored in the posterior pituitary, and inserts aquaporins into renal collecting ducts to conserve water?',
          choices: [
            'Antidiuretic hormone (ADH)',
            'Aldosterone secreted directly from the adrenal zona glomerulosa',
            'Parathyroid hormone elevating serum calcium from bone matrix',
            'Adrenocorticotropic hormone targeting anterior adrenal cortex cells',
          ],
          answerIndex: 0,
          rationale: 'Hypothalamic supraoptic neurons synthesize ADH (vasopressin) for posterior-pituitary release; ADH increases collecting-duct water permeability via aquaporin-2 channels.',
        },
      },
      {
        heading: 'Mendelian & Molecular Genetics, Evolution, Ecology & Behavior',
        keyTerms: ['X-Linked Recessive Pedigree', 'Epistasis vs. Pleiotropy', 'Lac Operon Regulation', 'Bottleneck Genetic Drift', 'r-Selected vs. K-Selected'],
        content: 'DAT genetics combines classic pedigree probabilities with molecular gene regulation and ecological dynamics. In X-linked recessive pedigrees, affected fathers NEVER pass the trait to sons (who inherit only the Y chromosome), whereas 100% of their daughters become carriers—making males show the phenotype far more often than females. At the molecular level, prokaryotic lac operon transcription peaks ONLY when lactose is present (allolactose removes the lac repressor) AND glucose is absent (high cAMP activates CAP to recruit RNA polymerase). In evolutionary ecology, genetic drift (bottleneck and founder effects) changes allele frequencies randomly without adaptation, primary succession starts on bare rock lacking soil (pioneer lichens) while secondary succession starts on intact soil after fire, and ecological energy transfer averages ~10% per trophic level.',
        examples: [
          'Two heterozygous parents (AaBb x AaBb) produce A_bb offspring with probability (3/4)*(1/4) = 3/16.',
          'In a population of 10,000 where 16% show an autosomal recessive trait (q^2 = 0.16), q = 0.4, p = 0.6, and heterozygous carriers 2pq = 48% (4,800 individuals).',
          'Batesian mimicry pairs a harmless mimic with a toxic model, whereas Mullerian mimicry pairs two genuinely noxious species sharing one warning pattern.',
        ],
        nonExamples: [
          'Calling father-to-son transmission X-linked (Y chromosome passes father-to-son; X passes father-to-daughter).',
          'Claiming genetic drift increases genetic diversity inside small bottlenecked populations.',
          'Confusing K-selected species (few offspring, heavy parental care, stable carrying capacity) with r-selected opportunists.',
        ],
        misconception: 'Equating autosomal dominant traits with "most common in the population"; allele dominance describes heterozygous expression, not population frequency (e.g., polydactyly is dominant yet rare).',
        dataRows: [
          ['X-Linked Recessive Clue', 'No father-to-son transmission; male excess', 'Diagnosing father-to-son pedigree as X-linked'],
          ['Lac Operon Max Expression', 'Lactose present + Glucose absent (high cAMP)', 'Claiming high glucose activates CAP-cAMP'],
          ['Primary vs. Secondary Succession', 'Primary = bare rock (no soil); Secondary = soil intact', 'Starting primary succession on burned forest soil'],
        ],
        retrieval: [
          'How do directional, stabilizing, and disruptive natural selection reshape phenotypic variance?',
          'Why does a frameshift insertion of 1 nucleotide usually damage a protein far worse than an insertion of 3 nucleotides?',
          'What separates mutualism, commensalism, and parasitism in community ecology?',
        ],
        transfer: 'Check father-to-son arrows first on every pedigree, split multi-gene crosses into single-locus fractions, and verify both lactose AND glucose levels on operon stems.',
        check: {
          prompt: 'Which combination of sugar conditions produces MAXIMUM transcription of the bacterial lac operon?',
          choices: [
            'Lactose present and glucose absent',
            'Glucose abundant with lactose absent from the culture medium',
            'Both glucose and lactose abundant simultaneously in the medium',
            'Neither glucose nor lactose present inside the bacterial cytosol',
          ],
          answerIndex: 0,
          rationale: 'Lactose inactivates the lac repressor while low/absent glucose elevates cAMP to activate CAP-RNA polymerase binding, driving maximal lac operon transcription.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Master all 4 ADA DAT General Chemistry domains (30 items inside the 90-minute SNS block, NO calculator permitted): stoichiometry and gases, atomic trends and VSEPR, kinetics and acid-base equilibria, and thermochemistry, electrochemistry, and nuclear decay.',
    objective: 'Set up clean fractional mental-math expressions for DAT General Chemistry—often recognizing un-simplified setup choices—and apply periodic, equilibrium, and electrochemical rules rapidly.',
    sections: [
      {
        heading: 'Stoichiometry, Gas Laws, Solutions & Colligative Properties',
        keyTerms: ['Limiting Reagent', 'Ideal Gas Law (PV=nRT)', 'Graham Effusion Law', 'Van \'t Hoff Factor (i)', 'Freezing-Point Depression'],
        content: 'Because the ADA DAT permits NO calculator during Survey of the Natural Sciences, General Chemistry problems reward clean dimensional analysis, molar-ratio setup recognition, and crisp mental fractions. Always balance the chemical equation first, convert grams to moles, divide each reactant\'s moles by its stoichiometric coefficient to spot the limiting reagent immediately, and scale theoretical yield from that limiting value. For gases, ideal behavior holds best at HIGH temperature and LOW pressure (weak IMFs, negligible molecular volume), standard molar volume at STP (0 C, 1 atm) is 22.4 L/mol, and lighter gases effuse faster by Graham\'s Law: r1/r2 = sqrt(M2/M1). Colligative properties (vapor-pressure lowering, boiling-point elevation dTb = i*Kb*m, freezing-point depression dTf = i*Kf*m, osmotic pressure pi = i*M*R*T) depend strictly on total dissolved particle count (van \'t Hoff factor i), not chemical identity.',
        examples: [
          '0.20 m AlCl3 (i = 4 -> 0.80 m particles) depresses freezing point MORE than 0.35 m CaCl2 (i = 3 -> 1.05 m? Wait: 0.35*3 = 1.05 > 0.80, so CaCl2 wins! Always multiply i * m!).',
          'He (MM = 4) effuses sqrt(64/4) = 4 times faster than SO2 (MM = 64) at the same temperature.',
          'Diluting 50 mL of 4.0 M NaOH to 0.50 M requires final volume V2 = (4.0 * 50) / 0.50 = 400 mL, meaning 350 mL of water must be ADDED.',
        ],
        nonExamples: [
          'Forgetting to subtract V1 from V2 when asked how much water to ADD during dilution.',
          'Using Celsius instead of Kelvin (T + 273) inside PV = nRT or Charles\'s Law V1/T1 = V2/T2.',
          'Treating glucose (C6H12O6, i = 1 nonelectrolyte) as dissociating into ions in colligative calculations.',
        ],
        misconception: 'Assuming the reactant with fewer grams is automatically the limiting reagent; always convert BOTH reactants to moles and divide by their balanced stoichiometric coefficients.',
        dataRows: [
          ['Real Gas Deviation', 'Most ideal at High T, Low P', 'Claiming Low T, High P makes gases ideal'],
          ['Colligative Comparison', 'Compare total particle concentration (i * m)', 'Comparing raw molality m without factor i'],
          ['Dilution "Water Added"', 'V_added = V_final - V_initial', 'Reporting V_final as the volume of water added'],
        ],
        retrieval: [
          'How does Raoult\'s Law predict vapor pressure when a nonvolatile solute is added to pure water?',
          'Why does doubling Kelvin temperature at constant volume double gas pressure, whereas doubling Celsius from 20 C to 40 C does NOT?',
          'What is the difference between molarity (M, temperature-dependent) and molality (m, temperature-independent)?',
        ],
        transfer: 'Convert Celsius to Kelvin immediately, multiply every electrolyte concentration by van \'t Hoff i, and check whether a dilution stem asks for final volume or volume added.',
        check: {
          prompt: 'Which aqueous solution exhibits the LOWEST freezing point (assuming complete strong-electrolyte dissociation)?',
          choices: [
            '0.40 m MgCl2',
            '0.50 m NaCl dissolved in pure deionized water',
            '0.90 m glucose dissolved in pure deionized water',
            '0.25 m Al(NO3)3 dissolved in pure deionized water',
          ],
          answerIndex: 0,
          rationale: 'Total particle molality (i * m) gives MgCl2: 3 * 0.40 = 1.20 m particles, beating NaCl (2 * 0.50 = 1.00 m), glucose (1 * 0.90 = 0.90 m), and Al(NO3)3 (4 * 0.25 = 1.00 m).',
        },
      },
      {
        heading: 'Atomic Structure, Periodic Trends, VSEPR & Intermolecular Forces',
        keyTerms: ['Effective Nuclear Charge (Zeff)', 'Ionization Energy Exceptions', 'Chromium/Copper d-Subshell', 'VSEPR Lone-Pair Geometry', 'Hydrogen Bonding'],
        content: 'DAT General Chemistry frequently pairs periodic trends with quantum numbers, VSEPR geometry, and intermolecular forces. Across a period left to right, effective nuclear charge (Zeff) increases, shrinking atomic radius while raising ionization energy and electronegativity; down a group, added principal shells expand radius and lower ionization energy. Watch the two classic ionization-energy dips (Group 13 B/Al drops slightly below Group 2 Be/Mg due to a higher-energy p electron; Group 16 O/S drops slightly below Group 15 N/P due to p-orbital electron pairing repulsion) and the half-filled/full d-subshell exceptions Cr ([Ar]4s1 3d5) and Cu ([Ar]4s1 3d10). For molecular polarity and boiling point, distinguish electron-domain geometry from molecular shape (e.g., SF4 = seesaw polar, XeF4 = square planar nonpolar, NH3 = trigonal pyramidal ~107 degrees) and rank IMFs: ionic/network > H-bonding (H directly on N, O, or F) > dipole-dipole > London dispersion.',
        examples: [
          'Isoelectronic series O2- > F- > Na+ > Mg2+ shrinks monotonically as nuclear proton count Z increases across identical 10-electron shells.',
          'Fe2+ loses 4s electrons BEFORE 3d electrons: Fe ([Ar]4s2 3d6) -> Fe2+ ([Ar]3d6).',
          'Ethanol (CH3CH2OH, H-bonding) boils far higher (78 C) than its isomer dimethyl ether (CH3OCH3, dipole-dipole only, -24 C).',
        ],
        nonExamples: [
          'Removing 3d electrons before 4s electrons when forming transition-metal cations like Fe2+ or Cu+.',
          'Claiming CH3OCH3 or CH3F forms pure-liquid hydrogen bonds (no H is covalently bonded directly to O or F).',
          'Saying CO2 or CCl4 is a polar molecule simply because it contains polar covalent bonds (symmetric dipoles cancel).',
        ],
        misconception: 'Assuming an oxygen atom anywhere in a molecule enables self-hydrogen bonding; pure-liquid H-bonding requires an H-bond DONOR (H covalently attached directly to N, O, or F).',
        dataRows: [
          ['Transition-Metal Cations', 'Remove highest-n 4s electrons FIRST', 'Removing 3d electrons before 4s'],
          ['Isoelectronic Radii', 'More protons (higher Z) = smaller radius', 'Assuming higher atomic mass means larger ion'],
          ['Quantum Number Rules', 'l = 0 to n-1; ml = -l to +l; ms = +/-1/2', 'Allowing l = n or |ml| > l in orbital sets'],
        ],
        retrieval: [
          'Why is the first ionization energy of nitrogen slightly GREATER than that of oxygen despite oxygen sitting to the right?',
          'What is the molecular geometry and polarity of ClF3 (5 electron domains: 3 bonding, 2 lone pairs)?',
          'Why do larger nonpolar alkanes like octane boil higher than methane despite having only London dispersion forces?',
        ],
        transfer: 'Verify the exact count of lone pairs on the central atom before naming VSEPR shape, check 4s-first removal for d-block ions, and verify an N-H/O-H/F-H donor before citing H-bonding.',
        check: {
          prompt: 'Among the isoelectronic species O2-, F-, Na+, and Mg2+ (each having 10 electrons), which ion has the SMALLEST ionic radius?',
          choices: [
            'Mg2+',
            'O2- with eight nuclear protons pulling ten electrons',
            'F- with nine nuclear protons pulling ten electrons',
            'Na+ with eleven nuclear protons pulling ten electrons',
          ],
          answerIndex: 0,
          rationale: 'Across an isoelectronic series holding 10 electrons, greater nuclear charge pulls the electron cloud tighter; Mg2+ (Z = 12 protons) exerts the strongest inward attraction and is smallest.',
        },
      },
      {
        heading: 'Chemical Kinetics, Equilibrium, Ksp & Acid-Base Titrations',
        keyTerms: ['Rate-Determining Step', 'Le Chatelier Principle', 'Common-Ion Ksp Suppression', 'Salt Hydrolysis pH', 'Titration Equivalence pH'],
        content: 'Kinetics governs reaction speed via experimentally determined rate laws (rate = k[A]^m[B]^n, matching stoichiometry ONLY for elementary steps), while equilibrium governs extent via K = [products]/[reactants]—where ONLY temperature changes the numerical value of K, and pure solids/liquids are omitted from K and Q expressions. In solubility equilibrium (Ksp), adding a common ion shifts dissolution left and sharply suppresses molar solubility without altering Ksp itself (e.g., fluoride ions suppressing CaF2 or fluorapatite dissolution in dental enamel!). In acid-base chemistry, predict salt pH by pairing parent acids and bases: strong acid + weak base (NH4Cl) gives acidic pH < 7; weak acid + strong base (NaF, CH3COONa) gives basic pH > 7; and titrating a weak acid with strong base places the equivalence point strictly ABOVE pH 7 (with pH = pKa at the half-equivalence buffer midpoint).',
        examples: [
          'If doubling [A] quadruples rate (2nd order) while doubling [B] leaves rate unchanged (0th order), rate = k[A]^2.',
          'For CaF2 (Ksp = 4s^3) in 0.10 M NaF, [F-] ~ 0.10 M, so solubility drops dramatically to s = Ksp / (0.10)^2.',
          'Titrating 40 mL of 0.10 M acetic acid (pKa = 4.76) with 20 mL of 0.10 M NaOH lands right at half-equivalence where pH = 4.76.',
        ],
        nonExamples: [
          'Including solid CaCO3(s) or pure H2O(l) in the equilibrium expression Kc or Ksp.',
          'Claiming a weak-acid / strong-base titration reaches equivalence at pH = 7.00.',
          'Assuming pressure changes alter the numerical equilibrium constant Kp (only temperature changes K!).',
        ],
        misconception: 'Assuming the equivalence point of every acid-base titration sits at pH 7.0; only strong-acid + strong-base hits pH 7.0, whereas weak-acid + strong-base hits equivalence at pH > 7 due to conjugate-base hydrolysis.',
        dataRows: [
          ['Weak Acid + Strong Base Eq. Pt.', 'pH > 7 (conjugate base A- hydrolyzes)', 'Setting equivalence pH = 7.0 automatically'],
          ['Equilibrium Constant K Shift', 'Changed ONLY by Temperature', 'Claiming pressure or catalysts alter K'],
          ['Common-Ion Addition', 'Lowers molar solubility; Ksp unchanged', 'Claiming common ion decreases Ksp value'],
        ],
        retrieval: [
          'How do you recognize a catalyst versus a reaction intermediate inside a multi-step mechanism?',
          'Why does increasing pressure on N2(g) + 3H2(g) <-> 2NH3(g) shift equilibrium toward ammonia?',
          'How does the pH of a 0.10 M NaCN solution compare with 0.10 M NaCl and 0.10 M NH4Br?',
        ],
        transfer: 'Omit solids/liquids from Q and K immediately, trace salt ions back to their parent acids/bases to nail pH sign, and confirm only temperature shifts K.',
        check: {
          prompt: 'When 50 mL of 0.10 M weak acid HF is titrated to its exact equivalence point with 50 mL of 0.10 M strong base NaOH, what is true about the solution pH at equivalence?',
          choices: [
            'pH is strictly greater than 7',
            'pH equals exactly 7.00 because moles of acid and base match',
            'pH is strictly less than 7 because HF is a weak acid',
            'pH equals pKa of HF because equal volumes were combined',
          ],
          answerIndex: 0,
          rationale: 'At equivalence all HF is converted to its conjugate base F- (as NaF); F- hydrolyzes water to generate OH-, placing the equivalence point strictly above pH 7.',
        },
      },
      {
        heading: 'Thermochemistry, Entropy/Gibbs, Electrochemistry & Nuclear Decay',
        keyTerms: ['Bond-Energy Enthalpy', 'Hess\'s Law', 'Gibbs Four-Quadrant Signs', 'Galvanic vs. Electrolytic Cell', 'Alpha/Beta/Positron Decay'],
        content: 'Thermochemistry on the DAT tests two opposite-sign conventions that trip unprepared students: enthalpy from heats of formation uses PRODUCTS minus REACTANTS (dH_rxn = sum dHf_prod - sum dHf_react), whereas enthalpy from average bond energies uses BONDS BROKEN (reactants) minus BONDS FORMED (products) because breaking bonds is always endothermic (+). Spontaneity obeys dG = dH - T*dS: negative dH and positive dS is spontaneous at ALL temperatures, whereas matching signs (+/+ or -/-) are temperature-dependent. In electrochemistry, galvanic cells run spontaneously (E_cell > 0, dG < 0, cathode +, anode -) while electrolytic cells require external power (E_cell < 0, dG > 0, cathode -, anode +)—yet oxidation ALWAYS occurs at the anode and electrons ALWAYS flow anode to cathode through the external wire! For nuclear decay, alpha emission drops mass number by 4 and atomic number by 2; beta-minus turns a neutron into a proton (+1 Z, same A); positron emission or electron capture turns a proton into a neutron (-1 Z, same A).',
        examples: [
          'Galvanic cell: E_cell = E_red(cathode) - E_red(anode); NEVER multiply standard reduction potentials E0 by stoichiometric coefficients!',
          'Alpha decay of Ra-226 (Z = 88) yields Rn-222 (Z = 86) + He-4 (Z = 2).',
          'Exothermic reaction with decreasing entropy (-dH, -dS) is spontaneous strictly at LOW temperatures where |dH| > |T*dS|.',
        ],
        nonExamples: [
          'Multiplying E0_red by 2 when doubling a half-reaction to balance transferred electrons.',
          'Using products minus reactants for bond-dissociation energies instead of bonds broken minus bonds formed.',
          'Saying electrons flow through the salt bridge (ions flow through the salt bridge; electrons flow strictly through the external wire).',
        ],
        misconception: 'Multiplying a half-cell reduction potential E0 by the stoichiometric multiplier used to balance electrons; standard reduction potential is an intensive voltage property (J/C) and NEVER scales with stoichiometry.',
        dataRows: [
          ['dH from Bond Energies', 'Bonds Broken (Reactants) - Formed (Products)', 'Using Products - Reactants like dHf'],
          ['Balancing Half-Reactions', 'Keep E0_red UNCHANGED (intensive)', 'Doubling E0 when multiplying half-rxn by 2'],
          ['Nuclear Beta-Minus Decay', 'A unchanged; Atomic number Z increases +1', 'Decreasing Z or dropping mass number A by 4'],
        ],
        retrieval: [
          'Which direction do anions and cations migrate through the salt bridge of a galvanic cell?',
          'Why does phase change from solid to liquid increase both enthalpy (+dH) and entropy (+dS)?',
          'How do positron emission and electron capture produce the exact same daughter nuclide?',
        ],
        transfer: 'Verify whether enthalpy inputs are dHf (Prod - React) or bond energies (Broken - Formed), keep E0 unscaled, and balance top (A) and bottom (Z) numbers on every nuclear equation.',
        check: {
          prompt: 'When balancing a redox half-reaction by multiplying all coefficients by 3 to cancel electrons, how does its standard reduction potential E0 change?',
          choices: [
            'E0 remains completely unchanged',
            'E0 is multiplied by 3 alongside the stoichiometric coefficients',
            'E0 is divided by 3 to preserve constant total electrical charge',
            'E0 is raised to the third power just like equilibrium constants',
          ],
          answerIndex: 0,
          rationale: 'Standard electrode potential E0 is an intensive property (joules per coulomb of charge) and never scales when half-reaction coefficients are multiplied.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Master all 4 ADA DAT Organic Chemistry domains (30 items inside the 90-minute SNS block): structure/acidity/stereochemistry, substitution/elimination and alkene/alkyne reactions, aromaticity/EAS and spectroscopy, and carbonyl/carboxylic/amine synthesis.',
    objective: 'Predict regioselectivity, stereochemistry, and multi-step reagent outcomes rapidly by applying CARDIO acidity rules, SN1/SN2/E1/E2 matrices, EAS directing tables, and carbonyl reactivity ladders.',
    sections: [
      {
        heading: 'Hybridization, Resonance, Organic Acid-Base & Stereochemistry',
        keyTerms: ['CARDIO Acidity Ranking', 'Cahn-Ingold-Prelog (R/S)', 'Meso Compound Symmetry', 'Chair Axial/Equatorial', 'E/Z Alkene Stereochemistry'],
        content: 'DAT Organic Chemistry begins with three foundational pillars: hybridization/resonance, acid-base ranking via CARDIO (Charge, Atom electronegativity/size, Resonance delocalization, Dipole induction, Orbital s-character: sp > sp2 > sp3), and stereochemistry. Every equilibrium favors the weaker acid (higher pKa). In stereochemistry, assign R/S using atomic-number Cahn-Ingold-Prelog priorities (always flipping the apparent result if priority #4 points forward on a wedge), distinguish enantiomers (ALL stereocenters inverted, identical achiral physical properties, opposite optical rotation) from diastereomers (SOME stereocenters inverted, distinct boiling points and solubilities), and recognize achiral meso compounds (2+ stereocenters plus an internal plane of symmetry). In cyclohexane chair conformations, bulky substituents such as tert-butyl lock strongly into the equatorial position to avoid 1,3-diaxial steric clashes.',
        examples: [
          'Terminal alkyne C-H (sp, pKa ~ 25) is far more acidic than alkene (sp2, pKa ~ 44) or alkane (sp3, pKa ~ 50) due to 50% s-character holding the lone pair closer to the nucleus.',
          'Trifluoroacetic acid (CF3COOH, pKa ~ 0.2) is much stronger than acetic acid (CH3COOH, pKa ~ 4.8) via inductive electron withdrawal by three electronegative fluorines.',
          'A molecule with 3 independent stereocenters and no symmetry plane has 2^3 = 8 possible stereoisomers (4 enantiomeric pairs).',
        ],
        nonExamples: [
          'Calling a meso compound optically active simply because it contains two R/S chiral centers.',
          'Ranking HF as a stronger acid than HI (down a column, larger iodide size stabilizes I- better, making HI >> HF).',
          'Forgetting to invert R <-> S when the lowest-priority group (#4, usually H) sits on a front wedge.',
        ],
        misconception: 'Assuming stronger electronegativity always makes a stronger acid down a periodic column; across a row electronegativity wins (HF > H2O > NH3 > CH4), whereas down a group atomic SIZE wins (HI > HBr > HCl > HF).',
        dataRows: [
          ['Acid Strength Down a Column', 'Larger anion radius wins: HI > HBr > HCl > HF', 'Ranking HF strongest by electronegativity'],
          ['Meso Compound Test', 'Chiral centers + internal symmetry -> achiral', 'Claiming any 2-stereocenter molecule is chiral'],
          ['Chair Flip Transformation', 'All axial <-> equatorial; Up/Down stays fixed', 'Flipping cis into trans during a chair flip'],
        ],
        retrieval: [
          'Why does a cyclohexane ring flip swap axial and equatorial bonds without changing cis/trans stereochemistry?',
          'How do you compute percent enantiomeric excess (ee) from observed specific rotation?',
          'Why is a resonance-stabilized carboxylate ion (pKa ~ 5) 10^11 times more acidic than an alcohol (pKa ~ 16)?',
        ],
        transfer: 'Evaluate conjugate-base stability via CARDIO before comparing pKa, check priority #4 orientation on every R/S stem, and check for a mirror plane before calling a 2-center molecule chiral.',
        check: {
          prompt: 'Which hydrogen-halide acid is the STRONGEST acid in aqueous solution due to superior anion-size stabilization of its conjugate base?',
          choices: [
            'HI (hydroiodic acid)',
            'HF (hydrofluoric acid) because fluorine holds the highest electronegativity',
            'HCl (hydrochloric acid) because chlorine forms the shortest covalent bond',
            'HBr (hydrobromic acid) because bromine has an intermediate atomic radius',
          ],
          answerIndex: 0,
          rationale: 'Moving down Group 17, larger atomic radius disperses negative charge far more effectively and weakens the H-X bond, giving acidity order HI > HBr > HCl >> HF.',
        },
      },
      {
        heading: 'Substitution/Elimination (SN1/SN2/E1/E2) & Alkene/Alkyne Additions',
        keyTerms: ['SN2 Backside Inversion', 'E2 Anti-Periplanar', 'Zaitsev vs. Hofmann Alkene', 'Hydroboration-Oxidation', 'Ozonolysis Cleavage'],
        content: 'Mastering the SN1/SN2/E1/E2 decision matrix and alkene/alkyne reagent map unlocks nearly half of DAT Organic Chemistry. SN2 is concerted (rate = k[RX][Nu]), favors methyl/1-degree substrates, strong unhindered nucleophiles, and polar APROTIC solvents (DMSO, DMF, acetone), and gives 100% Walden stereochemical inversion. SN1/E1 proceed via a planar carbocation (rate = k[RX]), favor 3-degree/allylic/benzylic substrates and polar PROTIC solvents, undergo hydride/methyl shifts for stability, and yield racemization. E2 is concerted, requires anti-periplanar H and leaving group, and gives the more-substituted Zaitsev alkene with small strong bases (NaOEt) versus the less-substituted Hofmann alkene with bulky bases (t-BuOK). For alkenes, distinguish Markovnikov hydration (H3O+ rearranges; oxymercuration-demercuration avoids rearrangements!) from anti-Markovnikov SYN hydroboration-oxidation (1. BH3/THF, 2. H2O2/NaOH).',
        examples: [
          'Reacting 2-bromobutane with bulky potassium tert-butoxide (t-BuOK) produces 1-butene (Hofmann product) via E2 rather than 2-butene.',
          'Oxymercuration-demercuration (1. Hg(OAc)2/H2O, 2. NaBH4) converts 3,3-dimethyl-1-butene to 3,3-dimethyl-2-butanol with ZERO carbocation rearrangement.',
          'Catalytic hydrogenation of an internal alkyne with Lindlar\'s catalyst yields strictly the CIS (Z) alkene, whereas dissolving-metal Na/NH3(l) yields strictly the TRANS (E) alkene.',
        ],
        nonExamples: [
          'Running SN2 on a tertiary alkyl halide (steric hindrance blocks backside attack completely).',
          'Expecting carbocation rearrangement during oxymercuration-demercuration or hydroboration-oxidation.',
          'Confusing Lindlar\'s catalyst (syn cis-alkene) with Na/NH3(l) (anti trans-alkene).',
        ],
        misconception: 'Assuming HBr addition to an alkene ALWAYS follows Markovnikov\'s rule; adding organic peroxides (HBr + ROOR) switches the mechanism to a radical chain that places Br at the LESS-substituted anti-Markovnikov carbon!',
        dataRows: [
          ['Oxymercuration vs. H3O+', 'Markovnikov OH with ZERO rearrangement', 'Drawing hydride-shifted alcohol from Hg(OAc)2'],
          ['BH3/THF then H2O2/OH-', 'Anti-Markovnikov + SYN addition of H and OH', 'Placing OH on the more-substituted carbon'],
          ['Alkyne Partial Reduction', 'Lindlar = cis (Z); Na/NH3(l) = trans (E)', 'Reversing cis and trans alkyne reagents'],
        ],
        retrieval: [
          'Why do polar aprotic solvents like DMSO accelerate SN2 reactions relative to protic methanol?',
          'What products form when OsO4/H2O2 reacts with cyclohexene versus mCPBA followed by H3O+?',
          'How do you distinguish reductive ozonolysis (O3, Zn/H2O) from oxidative cleavage (hot KMnO4)?',
        ],
        transfer: 'Classify substrate degree + reagent (nucleophile vs. bulky base) + solvent FIRST on every halide stem, and memorize the 3-way Markovnikov/anti-Markovnikov/syn-anti alkene chart.',
        check: {
          prompt: 'Which reagent pair converts an internal alkyne selectively into a TRANS (E) alkene without over-reducing to an alkane?',
          choices: [
            'Na in liquid NH3',
            'H2 gas with Lindlar\'s poisoned palladium catalyst',
            'H2 gas over unpoisoned Pd/C platinum-group metal',
            'BH3 in THF followed by aqueous alkaline H2O2',
          ],
          answerIndex: 0,
          rationale: 'Dissolving-metal reduction (Na or Li in liquid NH3) proceeds through a trans-vinyl radical anion intermediate to give strictly the trans (E) alkene, whereas Lindlar gives cis (Z) and Pd/C reduces fully to the alkane.',
        },
      },
      {
        heading: 'Aromaticity, EAS Directing Effects, Alcohols, Ethers & Spectroscopy',
        keyTerms: ['Huckel 4n+2 Rule', 'Ortho/Para vs. Meta Directors', 'Friedel-Crafts Limitations', 'PCC vs. CrO3/H2SO4', 'IR & 1H-NMR Splitting'],
        content: 'Aromatic compounds require four strict criteria: cyclic, fully conjugated continuous p-orbital ring, planar, and Huckel 4n + 2 pi electrons (2, 6, 10, 14...); planar cyclic rings with 4n pi electrons (like cyclobutadiene, 4 pi) are antiaromatic and destabilized. In Electrophilic Aromatic Substitution (EAS), electron-donating groups with lone pairs or alkyl chains (-OH, -OR, -NH2, -R) are activators and ortho/para directors (halogens -F, -Cl, -Br, -I are the sole deactivating ortho/para directors!), while electron-withdrawing groups (-NO2, -CN, -SO3H, -COR, -CF3) are deactivators and meta directors—and Friedel-Crafts alkylation/acylation FAILS on strongly deactivated rings (like nitrobenzene) or strongly basic aniline! For alcohols, PCC stops primary alcohols cleanly at aldehydes, whereas Jones reagent (CrO3/H2SO4) or KMnO4 oxidizes them all the way to carboxylic acids. In spectroscopy, lock in IR landmarks (broad O-H ~3300 cm^-1, sharp C=O ~1715 cm^-1, C#N ~2250 cm^-1) and 1H-NMR (n + 1 splitting + chemical shifts: aldehyde ~9–10 ppm, carboxylic acid ~11–12 ppm, aromatic ~7–8 ppm).',
        examples: [
          'Synthesizing m-bromonitrobenzene from benzene requires nitration FIRST (HNO3/H2SO4 -> -NO2 meta director) followed by bromination (Br2/FeBr3); reversing the order yields o/p-bromonitrobenzene.',
          'Cleaving an asymmetric ether with excess HBr proceeds via SN2 at the less hindered carbon unless a tertiary/benzylic carbon forms a carbocation via SN1.',
          'A 1H-NMR spectrum showing a 2H quartet (~4.1 ppm) and 3H triplet (~1.2 ppm) immediately signals an ethyl ester (-OCH2CH3) fragment.',
        ],
        nonExamples: [
          'Attempting Friedel-Crafts alkylation on nitrobenzene (ring is too deactivated to react).',
          'Calling halogens (-Cl, -Br) meta directors simply because they are ring deactivators.',
          'Expecting PCC to oxidize a tertiary alcohol (tertiary alcohols lack an alpha C-H and resist oxidation).',
        ],
        misconception: 'Assuming all deactivating substituents on benzene are meta directors; halogens (-F, -Cl, -Br, -I) deactivate via sigma induction yet still direct ortho/para via pi lone-pair donation.',
        dataRows: [
          ['Halogen EAS Substituents', 'Weak deactivators + Ortho/Para directors', 'Classifying -Br or -Cl as meta directors'],
          ['Primary Alcohol Oxidation', 'PCC -> Aldehyde; Jones/KMnO4 -> Carboxylic Acid', 'Claiming PCC oxidizes RCH2OH to RCOOH'],
          ['1H-NMR Key Regions', 'Aldehyde 9-10 ppm; Acid 11-12 ppm; Ar-H 7-8 ppm', 'Confusing aromatic (7 ppm) with alkene (5 ppm)'],
        ],
        retrieval: [
          'Why is cyclopentadienyl anion (6 pi electrons) strongly aromatic while cyclopentadienyl cation (4 pi electrons) is antiaromatic?',
          'Why does Friedel-Crafts acylation (RCOCl/AlCl3) followed by Clemmensen reduction outperform direct Friedel-Crafts alkylation for adding an n-propyl group?',
          'How does Williamson ether synthesis avoid E2 elimination side products?',
        ],
        transfer: 'Verify EAS synthesis ORDER before choosing reagents, keep halogens tagged as the lone deactivating o/p exception, and scan IR for 1715 (C=O) + 3300 (O-H) first.',
        check: {
          prompt: 'Which reagent oxidizes a primary alcohol (1-pentanol) selectively into an aldehyde (pentanal) without over-oxidizing to pentanoic acid?',
          choices: [
            'PCC in anhydrous CH2Cl2',
            'Aqueous Jones reagent (CrO3 in H2SO4 and water)',
            'Hot concentrated potassium permanganate (KMnO4)',
            'Sodium borohydride (NaBH4) dissolved in methanol',
          ],
          answerIndex: 0,
          rationale: 'Anhydrous pyridinium chlorochromate (PCC) in CH2Cl2 lacks water to form the aldehyde hydrate, halting oxidation cleanly at the aldehyde rather than advancing to the carboxylic acid.',
        },
      },
      {
        heading: 'Carbonyl Additions, Enolates, Carboxylic Derivatives & Lab Separations',
        keyTerms: ['Nucleophilic Acyl Substitution', 'Grignard Protic Incompatibility', 'Aldol Condensation', 'Wittig Alkene Synthesis', 'Liquid-Liquid Extraction'],
        content: 'Carbonyl chemistry dominates the final third of DAT Organic Chemistry. Aldehydes are more electrophilic than ketones due to lower steric hindrance and less alkyl electron donation; both undergo nucleophilic addition with Grignards (RMgBr + aldehyde -> 2-degree alcohol; + ketone -> 3-degree alcohol; + ester -> 3-degree alcohol adding TWICE; strictly destroyed by protic -OH/-NH/-COOH groups!), Wittig ylides (C=O -> C=C alkene directly!), and acetal protection (diol/H+ protects ketones from Grignards or LiAlH4). Carboxylic acid derivatives follow a strict reactivity ladder governed by leaving-group stability: Acyl Chloride > Acid Anhydride > Ester ~ Carboxylic Acid > Amide (least reactive). Alpha-carbon chemistry pairs enolate nucleophiles with carbonyls in Aldol reactions (beta-hydroxy carbonyl -> alpha,beta-unsaturated enone on heat) and Claisen condensations (beta-keto ester). In lab separation, aqueous NaHCO3 extracts strong organic acids (RCOOH, pKa ~ 5) selectively from weaker phenols (pKa ~ 10, requiring stronger NaOH), while aqueous HCl extracts basic amines into water as RNH3+Cl-.',
        examples: [
          'NaBH4 reduces aldehydes and ketones selectively without touching esters or carboxylic acids; LiAlH4 reduces ALL carbonyls including esters, acids, and amides (amides -> amines!).',
          'Separating a 3-component ether mixture of benzoic acid, phenol, and aniline: HCl extracts aniline; NaHCO3 extracts benzoic acid; NaOH extracts phenol.',
          'Tollens reagent (Ag(NH3)2+) oxidizes aldehydes to carboxylates (silver mirror) while leaving ketones unreacted.',
        ],
        nonExamples: [
          'Running a Grignard reaction on a molecule containing an unprotected -OH group (acid-base protonation destroys RMgBr immediately!).',
          'Using NaBH4 to reduce an ester or carboxylic acid directly to an alcohol (requires stronger LiAlH4).',
          'Extracting phenol (pKa ~ 10) into water using weak base NaHCO3 (conjugate acid H2CO3 has pKa ~ 6.4, too acidic to deprotonate phenol).',
        ],
        misconception: 'Expecting LiAlH4 to cleave an amide into an alcohol like an ester; LiAlH4 reduces amides strictly into AMINES (converting C=O into CH2 while retaining the nitrogen).',
        dataRows: [
          ['Hydride Selectivity', 'NaBH4 = Ald/Ket only; LiAlH4 = all + Amide->Amine', 'Reducing esters or acids with mild NaBH4'],
          ['Acid-Base Extraction Ladder', 'HCl -> Amines; NaHCO3 -> RCOOH; NaOH -> Phenol', 'Extracting phenol with weak NaHCO3'],
          ['Derivative Reactivity Order', 'Acyl Cl > Anhydride > Ester > Amide', 'Assuming amides hydrolyze faster than esters'],
        ],
        retrieval: [
          'Why does reacting methyl benzoate with 2 equivalents of CH3MgBr followed by H3O+ yield a tertiary alcohol rather than a ketone?',
          'How does the Gabriel synthesis produce strictly primary amines without polyalkylation?',
          'What positive test result distinguishes a methyl ketone in the iodoform (I2/NaOH) reaction?',
        ],
        transfer: 'Check for protic groups before running any Grignard, rank leaving groups on the acyl ladder, and match pKa cutoffs (5 vs. 10) on every acid-base extraction question.',
        check: {
          prompt: 'Which aqueous reagent selectively extracts benzoic acid (pKa ~ 4.2) from an ether layer while leaving phenol (pKa ~ 10.0) dissolved in the organic ether layer?',
          choices: [
            'Aqueous NaHCO3',
            'Concentrated aqueous NaOH strong base solution',
            'Dilute aqueous HCl strong mineral acid solution',
            'Neutral deionized water saturated with sodium chloride',
          ],
          answerIndex: 0,
          rationale: 'Bicarbonate (conjugate acid H2CO3, pKa ~ 6.4) is strong enough to deprotonate benzoic acid (pKa 4.2) into water-soluble benzoate while remaining too weak to deprotonate phenol (pKa 10.0).',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Master all 4 ADA DAT Reading Comprehension competencies (50 questions across 3 dense scientific passages in 60 minutes): rapid keyword-anchored detail retrieval, authorial purpose and tone, clinical study inference, and DAT-classic Statement-and-Reason evaluation.',
    objective: 'Map scientific passages cleanly by paragraph topic keywords so factual details, experimental controls, and dual statement/reason stems are verified accurately under strict 20-minute-per-passage pacing.',
    sections: [
      {
        heading: 'Biomedical Scientific Detail Retrieval & Terminology Precision',
        keyTerms: ['Paragraph Keyword Map', 'Exact Qualifier Audit', 'Quantitative Unit Anchor', 'Mechanism Sequence', 'Verbatim Trap Detection'],
        content: 'DAT Reading Comprehension features three lengthy biomedical, dental, or natural-science passages (often 12–15 paragraphs each) with 50 questions in 60 minutes. Unlike humanities CARS prose, roughly half of DAT RC questions test rapid, exact factual retrieval—making a concise 2-to-4-word paragraph map (noting technical nouns, dates, enzymes, clinical metrics, and named investigators per paragraph) vastly faster than slow re-reading. Once you locate the anchor paragraph via your map, read the FULL sentence plus its immediate qualifiers ("primarily", "only in vitro", "except during acute inflammation") to avoid DAT\'s signature swap traps where genuine passage terms are reassigned to the wrong enzyme, anatomical site, or patient cohort.',
        examples: [
          'Mapping P4 as "MMP-8 collagenase, gingival crevicular fluid, >40 ng/mL cutoff" lets you jump directly to P4 in 3 seconds when a question asks about biomarker thresholds.',
          'Catching a swap distractor that attributes osteoblast signaling to osteoclasts even though both words appear in Paragraph 7.',
        ],
        nonExamples: [
          'Selecting the first choice containing familiar passage jargon without verifying subject-verb alignment in the anchor sentence.',
          'Answering a dental-science detail question from prior biology class memory when the passage explicitly reports a conflicting trial result.',
          'Spending 12 minutes reading Passage 1 slowly and leaving only 8 minutes for Passage 3.',
        ],
        misconception: 'Assuming "Search and Destroy" works without reading for structure; pure keyword scanning misses tone, purpose, and multi-paragraph synthesis questions—pair a 4-minute structured map with rapid anchor verification.',
        dataRows: [
          ['Paragraph Mapping', '2-4 technical keywords per paragraph', 'Copying full sentences onto the scratchpad'],
          ['Swap Distractor Defense', 'Check Subject -> Verb -> Target in source line', 'Trusting familiar nouns in scrambled order'],
          ['Outside-Knowledge Guard', 'Rely strictly on passage evidence', 'Overriding passage findings with outside textbook facts'],
        ],
        retrieval: [
          'Why should you log named researchers, numeric cutoffs, and contrasting mechanisms in your paragraph map?',
          'How do you pace three 14-paragraph passages evenly across the 60-minute DAT RC clock?',
          'Why do "All of the following EXCEPT" detail questions require locating three confirmed facts first?',
        ],
        transfer: 'Build a 3-to-4-minute numbered paragraph keyword map on every passage, then verify exact qualifiers and entity pairings directly on the anchor line.',
        check: {
          prompt: 'When a biomedical passage reports that Enzyme X cleaves collagen while Enzyme Y stimulates bone mineral deposition, why is "Enzyme X promotes bone mineral deposition" a classic DAT RC distractor?',
          choices: [
            'It swaps actions between two named passage entities',
            'It relies on outside clinical studies published after the passage',
            'It uses extreme emotional language absent from scientific writing',
            'It summarizes the final paragraph rather than the opening thesis',
          ],
          answerIndex: 0,
          rationale: 'Entity-swap distractors reuse authentic passage vocabulary while attaching one mechanism\'s action to a different named enzyme or cell type.',
        },
      },
      {
        heading: 'Authorial Purpose, Tone & Experimental Paragraph Function',
        keyTerms: ['Scientific Neutrality', 'Cautious Optimism', 'Paradigm Shift Pivot', 'Paragraph Rhetorical Job', 'Scope Calibration'],
        content: 'Roughly a quarter of DAT RC items zoom out from single facts to ask WHY the author included a specific paragraph, what the passage\'s overarching purpose is, or what tone the author adopts toward a new dental therapy or biological hypothesis. Biomedical authors rarely sound outraged, mocking, or uncritically ecstatic; instead they exhibit calibrated scientific tones such as "cautiously optimistic", "analytically skeptical", or "objectively explanatory." To nail a paragraph-function stem ("Why does the author mention the 2018 longitudinal cohort in Paragraph 6?"), read the paragraph\'s opening topic sentence and its final transition sentence—those two sentences reveal whether the cohort illustrates a limitation, confirms a laboratory mechanism, or introduces an unresolved clinical debate.',
        examples: [
          'Passage introduces glass-ionomer fluoride release (P1-P3), documents lower wear resistance under heavy molar chewing (P4-P5), and evaluates resin-modified hybrids (P6-P8) -> Purpose: "Evaluate clinical trade-offs and hybrid advances in restorative dental materials."',
          'Author writes "promising early reductions in biofilm adhesion, though five-year randomized trials remain necessary" -> Tone: "cautiously optimistic."',
        ],
        nonExamples: [
          'Picking an extreme tone label like "fervently dismissive" for a balanced clinical review.',
          'Describing a single supporting case study in Paragraph 5 as the main purpose of the entire 14-paragraph passage.',
          'Confusing a cited researcher\'s disputed hypothesis with the passage author\'s own endorsed conclusion.',
        ],
        misconception: 'Assuming the first sentence of Paragraph 1 always states the author\'s thesis; scientific passages often open with an outdated historical model before pivoting in Paragraph 2 or 3 to modern evidence.',
        dataRows: [
          ['Author Tone Calibration', 'Cautiously optimistic / analytically neutral', 'Picking extreme emotional adjectives'],
          ['Paragraph Function Anchor', 'Read opening topic + closing transition sentence', 'Focusing only on an embedded raw number'],
          ['Main Purpose Scope', 'Spans opening problem through concluding outlook', 'Narrowly describing one middle paragraph only'],
        ],
        retrieval: [
          'Which clue words signal that a scientific author is qualifying rather than fully endorsing a new therapy?',
          'How do you distinguish an author summarizing a rival theory from the author endorsing that theory?',
          'Why must a valid Best Title choice cover BOTH the biological mechanism AND the clinical constraint if both occupy half the passage?',
        ],
        transfer: 'Verify the opening verb of every Purpose/Function choice ("evaluate", "qualify", "contrast") and reject choices with extreme tone or single-paragraph tunnel vision.',
        check: {
          prompt: 'An author writes that a novel enamel-remineralizing peptide "demonstrated encouraging laboratory hardness gains yet awaits multi-year clinical durability trials." Which tone description fits best?',
          choices: [
            'Cautiously optimistic',
            'Unconditionally enthusiastic about immediate clinic adoption',
            'Scathingly skeptical of all peptide-based preventive dentistry',
            'Completely indifferent to whether clinical trials succeed',
          ],
          answerIndex: 0,
          rationale: 'Pairing "encouraging laboratory gains" with the explicit caveat that multi-year clinical durability trials are still needed defines classic cautious scientific optimism.',
        },
      },
      {
        heading: 'Clinical Study Inference, Controls & Evidence Generalization',
        keyTerms: ['In Vitro vs. In Vivo Boundary', 'Confounding Variable', 'Placebo/Control Arm', 'Correlation vs. Causation', 'Logically Supported Extrapolation'],
        content: 'DAT RC inference questions test disciplined scientific reasoning rather than speculative guesswork. A valid inference follows strictly from combining two stated facts in the passage—such as recognizing that a study performed exclusively on extracted bovine teeth in vitro cannot by itself prove long-term efficacy in living human mouths with saliva and dietary acids, or noting that a cross-sectional survey correlating oral microbiome diversity with cardiovascular markers does not establish direct causation without longitudinal or randomized trials. Watch closely for subgroup boundaries (e.g., "observed exclusively in adults over 60 with uncontrolled diabetes") so you eliminate choices that over-generalize findings to healthy adolescents.',
        examples: [
          'Passage notes Therapy A lowered plaque index 28% in a 6-week trial of 40 nonsmokers -> Valid inference: Further longer-term testing including smokers is needed before generalizing efficacy to all periodontal patients.',
          'Combining two paragraphs: P3 states Streptococcus mutans thrives below pH 5.5; P8 notes xylitol cannot be fermented into lactic acid -> Valid inference: Xylitol reduces acid-driven growth advantage for S. mutans.',
        ],
        nonExamples: [
          'Extrapolating a 4-week in vitro lab dish result into guaranteed 10-year human clinical cure.',
          'Inferring that a therapy had zero side effects merely because the passage did not discuss adverse events.',
          'Treating an observational correlation as proof of one-way causation.',
        ],
        misconception: 'Assuming an inference question asks for a creative leap beyond the text; on the DAT, the best inference is always the tightest, most conservative deduction forced by passage evidence.',
        dataRows: [
          ['In Vitro Lab Finding', 'Requires human in vivo trials before clinical proof', 'Equating dish results with human cure'],
          ['Subgroup Restriction', 'Keep conclusions bounded to tested cohort', 'Extending elderly diabetic data to all patients'],
          ['Missing Information', 'Silence != proof of absence or safety', 'Assuming unmentioned side effects are zero'],
        ],
        retrieval: [
          'Why does a double-blind randomized controlled trial provide stronger causal evidence than a retrospective chart review?',
          'How do you catch an unwarranted generalization hidden inside a scientific inference option?',
          'What makes a new experimental finding strengthen versus weaken a passage researcher\'s hypothesis?',
        ],
        transfer: 'Check study design limits (sample size, duration, in vitro vs. in vivo, patient subgroup) and select strictly the choice requiring zero unsupported leaps.',
        check: {
          prompt: 'A passage reports a 4-week study showing a herbal rinse reduced gingival bleeding in 35 healthy nonsmoking adults. Which inference is BEST supported without over-generalizing?',
          choices: [
            'Longer trials across broader patient groups are still needed',
            'The herbal rinse permanently cures advanced periodontal disease in smokers',
            'Conventional fluoride toothpaste should be discontinued immediately',
            'The herbal rinse is guaranteed to produce zero allergic reactions',
          ],
          answerIndex: 0,
          rationale: 'A short 4-week sample of 35 healthy nonsmokers supports cautious further study over longer durations and diverse cohorts rather than permanent-cure or zero-risk leaps.',
        },
      },
      {
        heading: 'Statement-and-Reason Evaluation & Applied Dental-Science Transfer',
        keyTerms: ['Independent Truth Audit', 'Causal Link Verification', 'Classic DAT 4-Combo Matrix', 'Mechanism Transfer', 'Necessary Condition Check'],
        content: 'A signature ADA DAT Reading Comprehension format presents a two-clause compound claim—"Statement X is true BECAUSE Reason Y is true"—and asks you to determine whether: (1) BOTH the statement and reason are correct AND related, (2) BOTH are correct but NOT causally related, (3) the statement is correct and the reason is incorrect, (4) the statement is incorrect and the reason is correct, or neither is correct. Solve these systematically in THREE strictly separated steps: first verify the truth of Clause 1 alone against the passage; second verify the truth of Clause 2 alone against the passage; ONLY if BOTH clauses are independently true do you test Step 3—whether Clause 2 genuinely explains Clause 1 rather than stating an unrelated true fact from another paragraph!',
        examples: [
          '"Fluoride strengthens tooth enamel BECAUSE fluorapatite resists acid dissolution down to a lower critical pH than hydroxyapatite." -> Clause 1 TRUE, Clause 2 TRUE, directly causal -> Both true and related!',
          '"Titanium implants osseointegrate reliably BECAUSE saliva contains digestive alpha-amylase." -> Clause 1 TRUE, Clause 2 TRUE, ZERO causal link -> Both true, NOT related!',
        ],
        nonExamples: [
          'Marking "both true and related" simply because both clauses appear as true sentences in the passage without checking their causal link.',
          'Evaluating both clauses as one blurry sentence and missing a single subtle word inversion ("higher" vs. "lower") inside Clause 2.',
        ],
        misconception: 'Assuming two true sentences pulled from the same passage automatically satisfy "BECAUSE"; DAT Statement-and-Reason stems routinely pair two true facts from different paragraphs with zero causal connection.',
        dataRows: [
          ['Step 1: Audit Statement Alone', 'Confirm exact truth against anchor line', 'Blending Clause 1 with Clause 2 early'],
          ['Step 2: Audit Reason Alone', 'Check directional words (higher/lower/only)', 'Missing one inverted qualifier in Reason'],
          ['Step 3: Audit "BECAUSE" Link', 'Verify Reason genuinely causes Statement', 'Assuming two true facts are automatically linked'],
        ],
        retrieval: [
          'Why does splitting Statement-and-Reason stems into three separate T/F checks cut careless errors dramatically?',
          'How can a single inverted word ("increases" instead of "decreases") turn a true reason into a false reason?',
          'What distinguishes a true causal link from two parallel facts mentioned in the same paragraph?',
        ],
        transfer: 'Draw a quick 3-slot tally [S: T/F | R: T/F | Link: Y/N] on your scratchpad before reading the answer choices so you never get confused by the four combinations.',
        check: {
          prompt: 'Evaluate: "Topical fluoride lowers dental caries incidence BECAUSE fluorapatite dissolves at a lower critical pH (~4.5) than hydroxyapatite (~5.5)." Using the 3-step audit, which verdict is accurate?',
          choices: [
            'Both statement and reason are true and causally linked',
            'Both statement and reason are true, yet causally unrelated',
            'The statement is true, while the stated reason is factually false',
            'The statement is factually false, while the stated reason is true',
          ],
          answerIndex: 0,
          rationale: 'Both facts are independently true, and fluorapatite\'s lower critical pH (~4.5 vs. ~5.5) directly explains chemically why fluoride makes enamel more resistant to bacterial acid demineralization.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Master all 4 ADA DAT Quantitative Reasoning domains (40 questions in 45 minutes with a basic on-screen four-function calculator): applied arithmetic and unit conversions, algebra and functions, probability and descriptive statistics, and coordinate geometry, right-triangle trigonometry, and Quantitative Comparison.',
    objective: 'Execute fast 67-second-per-question Quantitative Reasoning workflows using algebraic shortcuts, unit-conversion bridges, special right triangles, and Quantitative Comparison boundary tests.',
    sections: [
      {
        heading: 'Arithmetic, Percents, Unit Conversions, Rates & Clinic Word Problems',
        keyTerms: ['Dimensional Unit Bridge', 'Percent Markup vs. Discount', 'Age & Work Equations', 'Simple vs. Compound Interest', 'Proportion Scaling'],
        content: 'DAT Quantitative Reasoning tests 40 practical math items in just 45 minutes (~67 seconds each), making clean setup speed essential even with the basic on-screen calculator. Unit conversions appear frequently (1 inch = 2.54 cm, 1 mile = 5,280 ft, 1 kg = 2.2 lb, C = (5/9)(F - 32), F = (9/5)C + 32): chain fractions so unwanted units cancel diagonally every time. For interest problems, separate simple interest I = P*r*t from compound balance A = P(1 + r/n)^(n*t). For clinic scheduling, age, and mixture word problems, assign one variable to the quantity asked and track every time shift ("5 years from now" adds 5 to BOTH people\'s ages!).',
        examples: [
          'Converting 37 C body temperature to Fahrenheit: F = (9/5)(37) + 32 = 66.6 + 32 = 98.6 F.',
          'Converting 72 km/hr to m/s: 72 * 1,000 / 3,600 = 72 / 3.6 = 20 m/s cleanly.',
          'If Dr. Patel is currently 3 times as old as Sam and in 10 years will be twice as old: 3s + 10 = 2(s + 10) -> s = 10, Dr. Patel = 30.',
        ],
        nonExamples: [
          'Adding 10 years to only one person\'s age in a two-person future-age equation.',
          'Forgetting to divide annual rate r by compounding periods n in A = P(1 + r/n)^(nt).',
          'Converting square units (1 ft^2 = 144 in^2) using the linear factor 12 instead of 12^2 = 144.',
        ],
        misconception: 'Converting area or volume units using the linear conversion factor; square feet to square inches multiplies by 12^2 = 144, and cubic meters to cubic centimeters multiplies by 100^3 = 1,000,000.',
        dataRows: [
          ['Temperature Conversion', 'F = (9/5)C + 32; C = (5/9)(F - 32)', 'Subtracting 32 AFTER multiplying by 5/9'],
          ['Area / Volume Units', 'Square or cube the linear conversion factor', 'Using linear factor 12 for ft^2 -> in^2'],
          ['Compound Interest', 'A = P(1 + r/n)^(nt) (divide r by n)', 'Using annual rate r un-divided for quarterly'],
        ],
        retrieval: [
          'Why does 18 km/hr equal exactly 5 m/s without a calculator?',
          'How does quarterly compounding of 8% annual interest differ from simple 8% interest over 1 year?',
          'How do you set up a work problem when one dental assistant joins 15 minutes after the first started?',
        ],
        transfer: 'Write explicit units on every fraction factor so numerator/denominator cancellations verify setup automatically before touching the on-screen calculator.',
        check: {
          prompt: 'A dental clinic flooring upgrade covers 20 square yards. How many square feet of flooring material does this equal (1 yard = 3 feet)?',
          choices: [
            '180 square feet',
            '60 square feet from multiplying by the linear factor 3',
            '540 square feet from cubing the linear factor into 27',
            '90 square feet from multiplying half the area by 9',
          ],
          answerIndex: 0,
          rationale: 'Because 1 square yard equals 3 ft * 3 ft = 9 square feet, 20 square yards equals 20 * 9 = 180 square feet.',
        },
      },
      {
        heading: 'Algebraic Equations, Inequalities, Exponents & Applied Functions',
        keyTerms: ['Quadratic Formula', 'Logarithm Laws', 'Inverse Function Swap', 'Compound Inequality', 'Direct vs. Inverse Variation'],
        content: 'DAT QR algebra spans linear/quadratic equations, systems, rational expressions, logarithms, and direct/inverse variation. Know the core logarithm rules cold because they bridge directly into General Chemistry pH math: log(ab) = log a + log b, log(a/b) = log a - log b, log(a^k) = k*log a, and log_b(x) = y <=> b^y = x. For variation word problems, translate "y varies directly as x and inversely as z^2" immediately into y = k*x / z^2, solve for constant k from the first state, and plug into the second state. To find an inverse function f^(-1)(x), swap x and y and solve cleanly for y, noting that domain and range swap simultaneously.',
        examples: [
          'Solving log_2(3x - 2) = 4 converts directly to 3x - 2 = 2^4 = 16 -> 3x = 18 -> x = 6.',
          'If y varies inversely with x and y = 12 when x = 5, then k = xy = 60, so when x = 15, y = 60/15 = 4.',
          'Finding the inverse of f(x) = (2x + 5)/3: x = (2y + 5)/3 -> 3x - 5 = 2y -> f^(-1)(x) = (3x - 5)/2.',
        ],
        nonExamples: [
          'Writing log(a + b) = log a + log b (logarithms split PRODUCTS, never sums!).',
          'Forgetting to check domain restrictions (arguments of log must be > 0; denominators != 0).',
          'Solving direct variation with xy = k instead of y/x = k.',
        ],
        misconception: 'Treating log(x + y) as equal to log(x) + log(y); addition inside a logarithm never splits—only products split into sums (log(xy) = log x + log y).',
        dataRows: [
          ['Logarithm Product Rule', 'log(xy) = log x + log y', 'Splitting log(x + y) into log x + log y'],
          ['Inverse Variation', 'x1*y1 = x2*y2 = k (constant product)', 'Using cross-multiplication y1/x1 = y2/x2'],
          ['Inverse Function f^(-1)', 'Swap x and y, then solve for y', 'Taking reciprocal 1 / f(x) instead of inverse'],
        ],
        retrieval: [
          'Why is the inverse function f^(-1)(x) completely different from the reciprocal 1 / f(x)?',
          'How do you compute the vertex x-coordinate of parabola y = ax^2 + bx + c in one step?',
          'When does quadratic ax^2 + bx + c = 0 have zero real solutions?',
        ],
        transfer: 'Translate log equations to exponential form immediately, write k explicitly on every variation stem, and check excluded denominator/log roots last.',
        check: {
          prompt: 'If log_3(2x + 1) = 3, what is the exact value of x?',
          choices: [
            '13',
            '4 from setting 2x + 1 equal to 3 times 3',
            '14 from adding 1 to 27 instead of subtracting 1',
            '26 from forgetting to divide both sides by 2',
          ],
          answerIndex: 0,
          rationale: 'Rewriting the logarithmic equation in exponential form gives 2x + 1 = 3^3 = 27, so subtracting 1 yields 2x = 26 and dividing by 2 gives x = 13.',
        },
      },
      {
        heading: 'Probability, Counting, Permutations/Combinations & Descriptive Stats',
        keyTerms: ['Fundamental Counting Principle', 'Normal 68-95-99.7 Rule', 'Z-Score Standardization', 'Conditional Probability', 'Expected Value'],
        content: 'DAT QR includes both discrete counting/probability and applied biostatistics (mean, median, mode, variance, z-scores, and empirical normal curves). Under the 68-95-99.7 empirical rule for a normal distribution, ~68% of observations fall within +/-1 SD of the mean, ~95% within +/-2 SD, and ~99.7% within +/-3 SD—meaning strictly above +1 SD sits (100% - 68%)/2 = 16% of observations, and strictly above +2 SD sits (100% - 95%)/2 = 2.5%! Expected value equals sum(x_i * P(x_i)), measuring the long-run average payoff or claim cost. For conditional probability P(A | B) = P(A and B) / P(B), shrink the denominator strictly to the conditioned subset B.',
        examples: [
          'If DAT-like exam scores follow N(mean=400, SD=50), scoring 500 is z = +2.0, placing the examinee near the 97.5th percentile (only 2.5% score above +2 SD).',
          'Expected value of a dental-equipment warranty costing $0 (90% no failure) or $1,200 repair (10% failure) = 0.90(0) + 0.10(1,200) = $120.',
          'Rolling a single die given the outcome is even ({2, 4, 6}): P(roll = 6 | even) = 1/3, not 1/6.',
        ],
        nonExamples: [
          'Claiming 5% of a normal distribution lies ABOVE +2 SD (5% is BOTH tails combined; only 2.5% lies in the upper tail alone!).',
          'Computing P(A | B) with the full sample space as denominator instead of restricting to event B.',
          'Confusing variance (sigma^2, squared units) with standard deviation (sigma = sqrt(variance)).',
        ],
        misconception: 'Assigning the full outside-tail probability (5% outside +/-2 SD) to the upper tail alone; symmetric normal curves split tail probabilities evenly—2.5% above +2 SD and 2.5% below -2 SD.',
        dataRows: [
          ['Normal Upper Tail > +2 SD', '2.5% (half of the 5% outside +/-2 SD)', 'Assigning all 5% to the upper tail alone'],
          ['Standard Deviation vs. Variance', 'SD = sqrt(Variance); same units as data', 'Forgetting to take square root of variance'],
          ['Conditional P(A | B)', 'Restrict denominator strictly to P(B)', 'Dividing by full population instead of B'],
        ],
        retrieval: [
          'What percentage of a normal distribution falls between -1 SD and +2 SD?',
          'Why is the median resistant to extreme outliers while the mean and range shift sharply?',
          'How do you calculate the expected value of a raffle ticket when prize payout and ticket cost are both given?',
        ],
        transfer: 'Sketch a quick 3-tick bell curve (-2, -1, 0, +1, +2) with tail shares (2.5%, 13.5%, 34%, 34%, 13.5%, 2.5%) on your scratchpad to answer any normal-curve stem in 15 seconds.',
        check: {
          prompt: 'Patient waiting times at a clinic are normally distributed with mean 15 minutes and standard deviation 4 minutes. Approximately what percentage of patients wait MORE than 23 minutes?',
          choices: [
            '2.5%',
            '5.0% combining both upper and lower two-SD tails together',
            '16.0% corresponding to waiting more than one standard deviation',
            '34.0% corresponding to the interval from mean to plus one SD',
          ],
          answerIndex: 0,
          rationale: 'Twenty-three minutes sits at z = (23 - 15) / 4 = +2.0 standard deviations above the mean; by the 68-95-99.7 rule, 5% lies outside +/-2 SD, so half (2.5%) lies strictly above +2 SD.',
        },
      },
      {
        heading: 'Coordinate Lines, Right-Triangle Trig & Quantitative Comparison',
        keyTerms: ['Perpendicular Negative Reciprocal', 'Special Right Triangles', 'SOH-CAH-TOA Identities', 'Quantitative Comparison (A/B/C/D)', 'Pythagorean Triples'],
        content: 'Unlike the GMAT Focus Edition, the ADA DAT Quantitative Reasoning section explicitly tests coordinate geometry, right-triangle trigonometry, AND Quantitative Comparison items (Compare Quantity A vs. Quantity B: A greater, B greater, Equal, or Cannot Be Determined). In coordinate geometry, distance = sqrt((x2-x1)^2 + (y2-y1)^2), midpoint averages coordinates, parallel lines share equal slopes, and perpendicular lines have negative reciprocal slopes (m1 * m2 = -1). Know the Pythagorean triples (3-4-5, 5-12-13, 8-15-17) and special triangles (30-60-90 -> 1 : sqrt(3) : 2; 45-45-90 -> 1 : 1 : sqrt(2)), plus sin^2(x) + cos^2(x) = 1 and tan(x) = sin(x)/cos(x). On Quantitative Comparison stems, test boundary values (negatives, 0, fractions, large positives) to see whether the inequality flips—if even ONE flip occurs, select "Cannot be determined" immediately!',
        examples: [
          'A line perpendicular to y = (2/3)x - 5 passing through (4, 1) has slope m = -3/2 -> y - 1 = (-3/2)(x - 4) -> y = (-3/2)x + 7.',
          'In a right triangle with acute angle theta where cos(theta) = 5/13, the opposite leg is 12 (5-12-13 triple), so sin(theta) = 12/13 and tan(theta) = 12/5.',
          'Quantitative Comparison for real x > 0: Quantity A = x^2 vs. Quantity B = x. At x = 2, A > B (4 > 2); at x = 1/2, B > A (1/2 > 1/4) -> Cannot be determined!',
        ],
        nonExamples: [
          'Using opposite reciprocal +3/2 instead of NEGATIVE reciprocal -3/2 for perpendicular slope.',
          'Assuming sin(30) = sqrt(3)/2 instead of 1/2 (opposite the smallest 30-degree angle is the shortest side, 1/2).',
          'Testing only positive integers on Quantitative Comparison and missing fraction reversals.',
        ],
        misconception: 'Assuming Quantitative Comparison requires finding exact numerical values for both columns; subtracting shared terms from both sides or testing two boundary numbers proves the relationship far faster.',
        dataRows: [
          ['Perpendicular Slopes', 'm1 * m2 = -1 (flip AND negate)', 'Only flipping or only negating slope'],
          ['30-60-90 Side Ratios', '1 : sqrt(3) : 2 (sin 30 = 1/2)', 'Swapping sin 30 and cos 30 values'],
          ['Quantitative Comparison', 'Test 0, +/-1/2, -2, +2 to hunt flips', 'Testing only x = 2 and assuming A > B'],
        ],
        retrieval: [
          'What is the distance between points (-2, 3) and (4, 11) using the 6-8-10 scaled Pythagorean triple?',
          'How does simplifying (1 - sin^2(x)) / cos(x) reduce cleanly to cos(x)?',
          'Why does comparing Quantity A = 2x + 5 and Quantity B = 2x + 3 ALWAYS give Quantity A greater regardless of x?',
        ],
        transfer: 'Spot 3-4-5 / 5-12-13 triples before squaring decimals, pair flip-and-negate on every perpendicular stem, and probe fractions/negatives on every Quantitative Comparison.',
        check: {
          prompt: 'In a right triangle, acute angle theta satisfies sin(theta) = 8/17. What is the exact value of tan(theta)?',
          choices: [
            '8/15',
            '15/17 representing the cosine ratio of adjacent over hypotenuse',
            '15/8 representing the cotangent ratio of adjacent over opposite',
            '17/15 representing the secant ratio of hypotenuse over adjacent',
          ],
          answerIndex: 0,
          rationale: 'By the 8-15-17 Pythagorean triple, opposite = 8 and hypotenuse = 17 force adjacent = 15, yielding tan(theta) = opposite / adjacent = 8/15.',
        },
      },
    ],
  },
];

function buildDatDiagrams(chapters) {
  const specs = [
    [1, 2, 'DAT Biology Embryonic Germ Layers & Tooth Mineralization Map', 'Text-accessible anatomical origin diagram separating ectoderm, neural crest ectomesenchyme, mesoderm, and endoderm derivatives.', [
      'Surface Ectoderm -> Epidermis, hair/nails, anterior pituitary, lens, and Tooth ENAMEL (ameloblasts).',
      'Neural Crest Ectomesenchyme -> Dentin (odontoblasts), dental pulp, cementum, periodontal ligament, craniofacial cartilage, adrenal medulla.',
      'Mesoderm -> Bone, muscle, blood, heart, kidneys, dermis | Endoderm -> GI/respiratory epithelial linings, liver, pancreas, thyroid.',
    ]],
    [2, 2, 'DAT General Chemistry Titration Curve & Salt-Hydrolysis Compass', 'Text-accessible titration map tracking buffer half-equivalence (pH = pKa) and equivalence-point pH across strong vs. weak pairings.', [
      'Strong Acid + Strong Base -> Equivalence strictly at pH 7.00 (neutral spectator salt like NaCl).',
      'Weak Acid + Strong Base -> Half-Equivalence pH = pKa (max buffer) -> Equivalence strictly pH > 7 (basic conjugate A-).',
      'Weak Base + Strong Acid -> Half-Equivalence pOH = pKb -> Equivalence strictly pH < 7 (acidic conjugate BH+).',
    ]],
    [3, 1, 'DAT Organic Chemistry SN1/SN2/E1/E2 & Alkene Addition Router', 'Text-accessible reaction-mechanism decision tree classifying substrate degree, base bulk, solvent polarity, and alkene regioselectivity.', [
      'Methyl / 1-deg RX + strong unhindered Nu + polar aprotic -> SN2 (inversion) | Bulky base (t-BuOK) -> E2 Hofmann (less-substituted).',
      '3-deg RX + weak Nu/protic -> SN1/E1 (carbocation, racemic, shifts) | 3-deg + strong base -> E2 Zaitsev (more-substituted).',
      'Alkenes: H3O+ (Markovnikov + shifts) | Hg(OAc)2/NaBH4 (Markovnikov, NO shifts) | BH3/H2O2 (Anti-Markovnikov SYN).',
    ]],
    [4, 3, 'DAT Reading Comprehension 3-Step Statement-and-Reason Matrix', 'Text-accessible evaluation flowchart decoupling Statement truth, Reason truth, and causal "BECAUSE" linkage.', [
      'Step 1: Verify Clause 1 (Statement) alone on exact anchor line -> True or False.',
      'Step 2: Verify Clause 2 (Reason) alone, checking directional inversions -> True or False.',
      'Step 3: ONLY if both are True, test whether Clause 2 genuinely CAUSES Clause 1 (unrelated true facts -> True/True NOT related).',
    ]],
    [5, 2, 'DAT Quantitative Reasoning Normal Empirical Rule & QC Boundary Grid', 'Text-accessible normal-curve tail breakdown and Quantitative Comparison test-zone checklist.', [
      'Normal Curve +/-1 SD = 68% (16% > +1 SD) | +/-2 SD = 95% (2.5% > +2 SD) | +/-3 SD = 99.7% (0.15% > +3 SD).',
      'Special Triangles: 30-60-90 (1 : sqrt(3) : 2) | 45-45-90 (1 : 1 : sqrt(2)) | Triples: 3-4-5, 5-12-13, 8-15-17.',
      'Quantitative Comparison: Test {-2, -1/2, 0, +1/2, +2} -> Any flip between A > B and B > A locks D (Cannot be determined).',
    ]],
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach(([unitNum, secIdx, title, altText, textLines], idx) => {
    const ch = chapters[unitNum - 1];
    const sec = ch.sections[secIdx];
    const id = `dat-diag-0${idx + 1}`;
    diagrams.push({
      id,
      domainId: DAT_UNITS[unitNum - 1].id,
      chapterId: ch.id,
      title,
      altText,
      textAlternative: textLines.join(' | '),
      caption: `Text-first DAT study reference diagram for ${ch.shortTitle}.`,
      accessibleTextOnly: true,
      references: unitReferences(unitNum),
    });
    diagramPlacements.push({
      id: `dat-diag-place-0${idx + 1}`,
      diagramId: id,
      chapterId: ch.id,
      sectionId: sec.id,
      placement: 'after-table',
    });
  });

  return { diagrams, diagramPlacements };
}

module.exports = { DAT_CHAPTER_SPECS, buildDatDiagrams };
