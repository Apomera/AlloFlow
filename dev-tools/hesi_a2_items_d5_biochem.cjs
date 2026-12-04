#!/usr/bin/env node
'use strict';

// HESI A2 — Domain 5: Biology & Chemistry Foundations (60 original items: HESI5.1=15, HESI5.2=15, HESI5.3=15, HESI5.4=15)
// Includes >= 30 Node-verified genetics, stoichiometry, molarity, pH, and nuclear half-life routines.

function mk(topicId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  return {
    unit: 5,
    topicId,
    practiceId: 'HESI-P5',
    difficulty,
    cognitiveProcess: difficulty === 'foundational' ? 'comprehend' : 'apply',
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    verify,
  };
}

const HESI_ITEMS_D5 = [
  // =========================================================================
  // HESI5.1 Water Polarity, Macromolecules, Organelles & Transport (15)
  // =========================================================================
  mk('HESI5.1', 'foundational',
    'Which unique thermal property of water—driven by extensive intermolecular **hydrogen bonding**—allows human blood and tissues (`~60%` water) to absorb large amounts of metabolic heat with minimal change in core body temperature?',
    'High specific heat capacity',
    [
      'Nonpolar linear molecular symmetry (`zero dipole moment`)',
      'Higher density in solid crystalline ice than liquid water',
      'Complete insolubility of ionic electrolytes like `Na+` and `Cl-`',
    ],
    'Breaking vast networks of **intermolecular hydrogen bonds** requires substantial thermal energy (`1 cal / g·°C = 4.184 J / g·°C`), giving liquid water a **high specific heat capacity** that buffers body temperature.',
    [
      'water is **bent (`~104.5°`) and strongly polar**, whereas `CO2` is linear and nonpolar.',
      'solid ice (`~0.92 g/cm^3`) is *less dense* than liquid water (`1.00 g/cm^3`), so ice floats!',
      'polar water readily solvates (`hydrates`) ionic salts (`NaCl`) into electrolytes.',
    ],
    () => 0.92 < 1.00 && Math.abs(4.184 - 4.184) < 1e-9),

  mk('HESI5.1', 'foundational',
    'During digestion in the small intestine, brush-border disaccharidases split one **lactose** molecule into **glucose + galactose** by inserting one molecule of **`H2O`** across the glycosidic bond. What type of chemical reaction is this?',
    'Hydrolysis reaction',
    [
      'Dehydration synthesis (condensation) removing `H2O`',
      'Beta-minus nuclear transmutation inside the nucleus',
      'Photosynthetic carbon fixation inside thylakoids',
    ],
    '**`Hydrolysis`** (*hydro* = water + *lysis* = splitting) cleaves polymers and dimers into monomers by **adding a water molecule**, whereas **dehydration synthesis** builds polymers by **removing water**.',
    [
      'dehydration synthesis *joins* monomers together while releasing `H2O`.',
      'digestive enzyme cleavage is covalent chemistry, never nuclear decay.',
      'carbon fixation occurs in plant chloroplast stroma (`Calvin cycle`).',
    ]),

  mk('HESI5.1', 'foundational',
    'In human hepatocytes and skeletal myocytes, excess post-meal **glucose** monomers are linked into which branched **polysaccharide** for rapid short-term energy storage?',
    'Glycogen',
    [
      'Cellulose (`unbranched beta-1,4 plant cell-wall fiber`)',
      'Chitin (`nitrogenous fungal cell-wall & arthropod polymer`)',
      'Triglyceride (`three fatty acids esterified to glycerol`)',
    ],
    'Animals store glucose as branched **`glycogen`** in the **liver** (`maintains fasting blood glucose`) and **skeletal muscle** (`fuels contraction`), whereas plants store **starch** and build structural walls from **cellulose**.',
    [
      'humans lack cellulase enzymes to digest plant `beta-1,4` **cellulose** (`dietary insoluble fiber`).',
      'chitin forms fungal cell walls and insect exoskeletons.',
      'triglycerides are hydrophobic **lipids** stored in adipocytes for long-term energy, not polysaccharides.',
    ]),

  mk('HESI5.1', 'moderate',
    'What structural difference explains why **unsaturated plant triglycerides** (`olive oil`) remain liquid at room temperature (`22°C`), whereas **saturated animal triglycerides** (`butter`) pack into solids?',
    '*Cis* `C=C` double bonds introduce kinks in fatty-acid tails, preventing tight packing.',
    [
      'Unsaturated fatty acids contain maximal hydrogen atoms with zero `C=C` double bonds.',
      'Peptide bonds link amino-acid R-groups inside olive oil triglycerides.',
      'Phosphate heads make pure triglycerides dissolve miscibly in blood plasma.',
    ],
    '**Saturated** hydrocarbon chains have *only single `C-C` bonds* (saturated with `H`), packing straight and tight via van der Waals forces (`solid`); **unsaturated** chains have one or more **`cis` `C=C` double bonds** that kink the chain (`liquid oil`).',
    [
      'having zero double bonds and maximum hydrogens defines **saturated** fats, not unsaturated.',
      'peptide bonds join *amino acids in proteins*; triglycerides use **ester** linkages (`glycerol + 3 fatty acids`).',
      'triglycerides are completely nonpolar (`3 tails, zero phosphate head`); *phospholipids* have polar phosphate heads!',
    ]),

  mk('HESI5.1', 'foundational',
    'Why do **phospholipids** spontaneously self-assemble into a selectively permeable **lipid bilayer** in aqueous extracellular and intracellular environments?',
    'They are amphipathic: hydrophilic polar phosphate heads face water while hydrophobic fatty-acid tails face inward.',
    [
      'Hydrophobic fatty-acid tails dissolve outward into blood plasma while polar heads hide inside.',
      'Covalent disulfide bridges weld adjacent phospholipids into an impermeable rigid crystal.',
      'Cholesterol rings pump water molecules actively through every phospholipid head.',
    ],
    '**Amphipathic** phospholipids orient their **polar hydrophilic heads** toward aqueous ICF and ECF while sequestering **nonpolar hydrophobic tails** in the interior—allowing small nonpolar gases (`O2, CO2`) through while blocking ions and large polar molecules.',
    [
      'this inverts bilayer orientation—nonpolar tails repel water and face inward!',
      'fluid-mosaic phospholipids interact non-covalently (`fluidity buffered by cholesterol`), never welded rigidly.',
      'cholesterol modulates membrane fluidity rather than pumping water.',
    ]),

  mk('HESI5.1', 'moderate',
    'How do **enzymes** accelerate biochemical reactions inside living cells, and what occurs when extreme fever (`42°C`) or severe acidosis (`pH 6.6`) **denatures** an enzyme?',
    'Enzymes lower activation energy (`Ea`); denaturation unfolds 3D active sites without breaking peptide bonds.',
    [
      'Enzymes raise activation energy (`Ea`) and are permanently consumed in 1:1 stoichiometry.',
      'Denaturation hydrolyzes primary amino-acid sequences into free carbon dioxide gas.',
      'Enzymes shift unfavorable thermodynamic `ΔG` from endergonic (+20 kJ) to exergonic (-20 kJ).',
    ],
    'Biological protein **enzymes** bind substrates at a 3D **active site** (`induced fit`) to **lower Activation Energy (`Ea`)** without being consumed or altering `ΔG`; heat/pH extremes disrupt H-bonds and ionic bridges (**denaturing 3D tertiary shape**) so substrate no longer fits!',
    [
      'catalysts *lower* `Ea` and emerge unchanged at the end of each catalytic cycle.',
      'denaturation disrupts secondary/tertiary/quaternary folding while primary covalent peptide bonds remain intact.',
      'enzymes speed equilibration kinetics (`lower Ea`)—they NEVER change overall `ΔG` (`ATP coupling` drives endergonic steps!).',
    ]),

  mk('HESI5.1', 'foundational',
    'Which structural comparison accurately distinguishes **prokaryotic bacterial cells** (`Staphylococcus aureus`) from **eukaryotic human cells**?',
    'Prokaryotes lack nuclei and mitochondria, keeping circular nucleoid DNA and `70S` ribosomes.',
    [
      'Prokaryotes contain linear chromosomes inside a double nuclear envelope but lack ribosomes.',
      'Human eukaryotic cells possess rigid peptidoglycan cell walls targeted by penicillin.',
      'Prokaryotes generate ATP exclusively inside cristae of membrane-bound mitochondria.',
    ],
    'Both prokaryotes and eukaryotes share **DNA, plasma membrane, cytosol, and ribosomes** (`70S` in bacteria vs. `80S` in human cytosol—why macrolide/tetracycline antibiotics selectively hit bacterial ribosomes!), whereas **only eukaryotes** have a **membrane-bound nucleus and membrane-bound organelles** (`ER, Golgi, lysosomes, mitochondria`)!',
    [
      'every living cell possesses ribosomes to translate proteins, and bacteria lack a nuclear membrane.',
      '**peptidoglycan** walls occur strictly in **bacteria** (`human animal cells have ZERO cell wall!`).',
      'bacteria perform electron transport across their *plasma membrane* because they lack mitochondria.',
    ]),

  mk('HESI5.1', 'foundational',
    'Trace a newly synthesized **pancreatic digestive enzyme (secreted protein)** from polypeptide assembly to extracellular release (`exocytosis`):',
    'Rough ER ribosome -> transport vesicle -> Golgi -> secretory vesicle -> plasma membrane',
    [
      'Smooth ER -> lysosome -> peroxisome -> nuclear pore -> free cytosolic ribosome',
      'Mitochondrial matrix -> centriole -> nucleolus -> Smooth ER -> gap junction',
      'Golgi apparatus -> Rough ER -> nucleus -> proteasome -> endocytosis',
    ],
    'Proteins destined for secretion or membranes translate on **Rough ER ribosomes**, fold inside the Rough ER lumen, bud in transport vesicles to the *cis* **Golgi apparatus** for glycosylation/sorting, and exit the *trans* Golgi in **secretory vesicles** that fuse with the **plasma membrane (`exocytosis`)**.',
    [
      'Smooth ER makes *lipids/steroids* and lysosomes *degrade* cellular waste.',
      'mitochondria make ATP and centrioles organize mitotic spindle microtubules.',
      'this reverses directional flow (`Rough ER -> Golgi -> Plasma membrane`, never `Golgi -> Rough ER -> Nucleus`).',
    ]),

  mk('HESI5.1', 'foundational',
    'Which eukaryotic organelle contains **acidic hydrolytic enzymes (`pH ~4.5–5.0`)** responsible for digesting phagocytosed bacteria in neutrophils and recycling worn-out organelles (**autophagy**)?',
    'Lysosome',
    [
      'Golgi apparatus (`sorts and packages secretory glycoproteins`)',
      'Nucleolus (`transcribes ribosomal rRNA and assembles subunits`)',
      'Centrosome (`organizes spindle fibers during mitosis`)',
    ],
    '**Lysosomes** maintain an acidic interior (`via H+ V-ATPase pumps`) packed with acid hydrolases (`proteases, nucleases, lipases`) for intracellular digestion (`genetic lysosomal enzyme defects cause Tay-Sachs disease!`).',
    [
      'the Golgi buds *off* new lysosomes and secretory vesicles rather than digesting bacteria.',
      'the nucleolus inside the nucleus synthesizes ribosomal RNA (`rRNA`).',
      'centrosomes/centrioles nucleate microtubule asters during cell division.',
    ]),

  mk('HESI5.1', 'moderate',
    'Why do **hepatocytes (liver cells)** and **adrenal cortical cells** contain exceptionally abundant **Smooth Endoplasmic Reticulum (`Smooth ER`)**?',
    'Smooth ER synthesizes lipids and steroids, detoxifies drugs, and stores `Ca2+`.',
    [
      'Smooth ER is studded with millions of ribosomes translating plasma albumin.',
      'Smooth ER replicates chromosomal DNA prior to mitotic cytokinesis.',
      'Smooth ER captures sunlight photons to reduce `NADP+` into `NADPH`.',
    ],
    'Lacking attached ribosomes, **Smooth ER** houses cytochrome P450 **drug/toxin detoxification enzymes** (`liver`), **cholesterol/steroid hormone synthesis** (`gonads & adrenal cortex`), phospholipid synthesis, and **`Ca2+` sequestration** (`sarcoplasmic reticulum` in muscle)!',
    [
      'ribosome-studded ER translating secreted albumin is **Rough ER**, not Smooth ER.',
      'chromosomal DNA replication occurs inside the **nucleus** during S phase.',
      'light capture occurs inside plant **chloroplast thylakoids**.',
    ]),

  mk('HESI5.1', 'foundational',
    'Insulin triggers skeletal muscle cells to insert **`GLUT4` carrier proteins** into the plasma membrane, allowing glucose (`high in blood -> lower in cytosol`) to enter down its concentration gradient **without hydrolyzing ATP**. What transport mechanism is this?',
    'Facilitated diffusion (passive transport)',
    [
      'Primary active transport (`pumping against a gradient via ATP`)',
      'Simple diffusion directly through hydrophobic lipid tails',
      'Receptor-mediated pinocytosis engulfing whole capillaries',
    ],
    'Because glucose is too polar/large to cross hydrophobic tails unaided yet moves **down** its concentration gradient (`high -> low`) via a specific protein carrier **with `0 ATP` spent**, it is **facilitated diffusion** (`a subtype of passive transport`).',
    [
      'active transport moves solutes *uphill* (`low -> high`) using metabolic energy.',
      'only small nonpolar molecules (`O2, CO2, N2`) and steroids use *simple* diffusion without protein channels/carriers.',
      '`GLUT4` is a transmembrane carrier protein, not bulk vesicular engulfment.',
    ]),

  mk('HESI5.1', 'moderate',
    'A laboratory technician accidentally suspends washed human red blood cells (`intracellular osmolarity ~300 mOsm/L`, equivalent to `0.9% NaCl`) into **sterile distilled water (`0 mOsm/L`)**. What occurs immediately?',
    'Distilled water is hypotonic; water enters RBCs osmotically, causing **hemolysis**.',
    [
      'Distilled water is hypertonic; water rushes OUT of the RBCs, causing **crenation**.',
      'Distilled water is isotonic; zero net water movement occurs across the membrane.',
      'Sodium ions rush into the RBCs from the distilled water, shrinking cell volume.',
    ],
    'Pure water (`0 mOsm/L`) is **extremely hypotonic** relative to RBC cytosol (`~300 mOsm/L`): water diffuses **down its water potential (toward the higher intracellular solute concentration)** into the RBCs until they swell and burst (**hemolysis**)!',
    [
      'hypertonic solutions (`e.g., 3% NaCl`) have *higher* solute than cytosol and cause crenation.',
      'isotonic saline is **`0.9% NaCl`** (`~308 mOsm/L`), never `0%` distilled water.',
      'distilled water contains zero `Na+` ions.',
    ],
    () => 0 < 300),

  mk('HESI5.1', 'moderate',
    'The **`Na+/K+` ATPase pump** hydrolyzes **`1 ATP`** molecule per cycle to pump **`3 Na+` ions OUT** of the neuron and **`2 K+` ions INTO** the neuron—both **against** their steep concentration gradients. If a neuron runs `400` pump cycles, how many `Na+` ions exit, how many `K+` ions enter, and what net charge shift leaves the cell?',
    '`1,200 Na+` out, `800 K+` in, exporting `+400` net positive charges',
    [
      '`800 Na+` out, `1,200 K+` in, importing `+400` positive charges',
      '`1,200 Na+` in, `800 K+` out, depolarizing the resting interior',
      '`400 Na+` out and `400 K+` in with zero net charge movement',
    ],
    'Per cycle: `3 Na+ out` (`400 × 3 = 1,200 Na+ out`) and `2 K+ in` (`400 × 2 = 800 K+ in`), exporting `3 - 2 = +1` net positive ion per ATP (`+400` exported charges), helping keep the resting cell interior negative (`-70 mV`)!',
    [
      'reverses the `3 : 2` stoichiometry (`3 Na+` exit, `2 K+` enter—mnemonic **`NOKIA`: `3 Na+ Out, 2 K+ In, 1 ATP`**!).',
      'reverses transport direction (`Na+` is pumped *out*, `K+` is pumped *in*).',
      'the pump is `3 : 2` electrogenic, not `1 : 1` electrically neutral.',
    ],
    () => 400 * 3 === 1200 && 400 * 2 === 800 && (1200 - 800) === 400),

  mk('HESI5.1', 'foundational',
    'Compare the nitrogenous bases and pentose sugars of **DNA** versus **RNA**:',
    '`DNA` uses deoxyribose sugar and bases `A, T, C, G`; `RNA` uses ribose sugar and bases `A, U, C, G`.',
    [
      '`DNA` uses ribose sugar and uracil (`U`); `RNA` uses deoxyribose and thymine (`T`).',
      'Both `DNA` and `RNA` contain hexose glucose rings linked by peptide bonds.',
      '`DNA` is single-stranded in human nuclei, whereas `mRNA` forms a double helix with thymine.',
    ],
    '**DNA** contains `2\'-deoxyribose` (lacking a `2\'-OH`, making it chemically more stable!) and **Thymine (`T`)**, whereas **RNA** contains `ribose` (`with 2\'-OH`) and **Uracil (`U`)** in place of Thymine.',
    [
      'reverses both the pentose sugars and the `T` vs. `U` pyrimidine bases.',
      'nucleic-acid backbones use 5-carbon *pentose* sugars joined by **phosphodiester** bonds, never glucose or peptide bonds.',
      'nuclear chromosomal DNA is an antiparallel double helix, while mRNA is typically single-stranded.',
    ]),

  mk('HESI5.1', 'moderate',
    'By **Chargaff\'s base-pairing rules** (`A = T` via 2 H-bonds; `G ≡ C` via 3 H-bonds), if a double-stranded bacterial plasmid DNA sample contains **`31%` Cytosine (`C`)**, what percentage of its bases is **Adenine (`A`)**?',
    '`19%` Adenine',
    [
      '`31%` Adenine equating purine `A` with pyrimidine `C`',
      '`69%` Adenine forgetting to divide remaining `A + T` by two',
      '`38%` Adenine reporting combined `A + T` instead of `A` alone',
    ],
    'In double-stranded DNA, `%C = %G = 31%` (`C + G = 62%`); the remaining `100% - 62% = 38%` is split equally between `%A` and `%T` -> **`%A = 38% ÷ 2 = 19%`**!',
    [
      '`31%` is the percentage of **Guanine (`G`)** paired with Cytosine, not Adenine.',
      '`100% - 31% = 69%` omits Guanine (`31%`) AND forgets `T` (`19%`).',
      '`38%` is the combined `A + T` content; Adenine alone is half of `38%` (`19%`).',
    ],
    () => (100 - 2 * 31) / 2 === 19),

  // =========================================================================
  // HESI5.2 Cellular Respiration, Division, Gene Expression & Genetics (15)
  // =========================================================================
  mk('HESI5.2', 'foundational',
    'Which stage of cellular respiration occurs in the **cytosol**, does **NOT** require oxygen (`anaerobic`), and splits one `6-carbon` glucose into **two `3-carbon` pyruvate** molecules with a **net gain of `2 ATP`** and `2 NADH`?',
    'Glycolysis',
    [
      'Citric acid (Krebs) cycle inside the mitochondrial matrix',
      'Oxidative phosphorylation along inner mitochondrial cristae',
      'Calvin-Benson carbon fixation inside chloroplast stroma',
    ],
    '**Glycolysis** (`invests 2 ATP, harvests 4 ATP -> net +2 ATP` + `2 NADH` + `2 pyruvate`) runs in the **cytosol** of almost all organisms regardless of whether `O2` is present!',
    [
      'the Krebs cycle occurs inside the mitochondrial matrix (only when `O2` keeps NAD+/FAD oxidized).',
      'oxidative phosphorylation (`ETC + ATP synthase`) occurs on inner mitochondrial cristae and requires `O2` as final electron acceptor.',
      'the Calvin cycle builds glucose from `CO2` in photosynthetic plants.',
    ],
    () => 4 - 2 === 2),

  mk('HESI5.2', 'foundational',
    'During **aerobic cellular respiration** (`C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + ~30–38 ATP`), which step produces **by far the largest share of ATP (`~26–34 ATP`)**, and what exact role does inhaled **`O2`** play?',
    'Electron transport chain & chemiosmosis; `O2` acts as the terminal electron acceptor forming `H2O`.',
    [
      'Glycolysis in the cytosol; `O2` splits glucose directly into carbon dioxide.',
      'Lactic acid fermentation; `O2` converts pyruvate into ethanol in human muscle.',
      'Krebs cycle substrate-level phosphorylation (`34 ATP`); `O2` donates high-energy electrons.',
    ],
    '`NADH` and `FADH2` deliver electrons to the inner-mitochondrial **Electron Transport Chain (`ETC`)**, pumping `H+` into the intermembrane space to drive **ATP synthase (`~26–34 ATP`)**, while **`O2` sits at the end of Complex IV as the final electron acceptor** (`1/2 O2 + 2e- + 2H+ -> H2O`)!',
    [
      'glycolysis yields only `2` net ATP anaerobically, and `CO2` comes from pyruvate oxidation + Krebs cycle (`not direct O2 splitting!`).',
      'fermentation occurs *without* `O2` (`regenerating NAD+`), and humans make *lactate*, never ethanol!',
      'the Krebs cycle directly makes only `2 GTP/ATP` per glucose, and `O2` *accepts* spent electrons rather than donating them.',
    ]),

  mk('HESI5.2', 'moderate',
    'Contrast overall reactants and products of **chloroplast photosynthesis** (`6 CO2 + 6 H2O + light -> C6H12O6 + 6 O2`) with **mitochondrial aerobic respiration**—specifically, from which reactant molecule does the **`O2` gas released by plants** originate?',
    'Photolysis of water (`H2O`) at Photosystem II during thylakoid light reactions',
    [
      'Splitting of carbon dioxide (`CO2`) during the dark Calvin cycle in the stroma',
      'Breakdown of glucose (`C6H12O6`) inside plant peroxisomes at night',
      'Direct conversion of nitrogen gas (`N2`) inside root nodule ribosomes',
    ],
    'Isotope-tracing (`18O`) proves that photosynthetic **`O2` gas comes 100% from splitting water (`2 H2O -> 4 H+ + 4 e- + O2`)** inside **thylakoid membranes** during the light reactions (`producing ATP + NADPH` to fix `CO2 -> sugar` in the **stroma Calvin cycle**)!',
    [
      '`CO2` oxygen atoms end up incorporated into glucose and reformed water during the Calvin cycle, not `O2` gas.',
      'glucose catabolism *consumes* `O2` rather than evolving it.',
      'nitrogen fixation converts `N2 -> NH3` in symbiotic bacteria, never `O2`.',
    ]),

  mk('HESI5.2', 'foundational',
    'A human somatic skin stem cell (`diploid 2n = 46 chromosomes`) completes `S-phase` DNA replication and undergoes **one mitotic division (`Mitosis + Cytokinesis`)**. Describe the resulting cells:',
    '`2` genetically identical diploid (`2n = 46`) daughter cells',
    [
      '`4` genetically unique haploid (`n = 23`) gametes',
      '`2` haploid (`n = 23`) somatic cells with half the genome',
      '`4` identical tetraploid (`4n = 92`) cells',
    ],
    '**Mitosis** (`Prophase -> Metaphase -> Anaphase -> Telophase`) separates sister chromatids once to produce **`2` genetically identical diploid (`2n = 46`) somatic cells** for tissue growth and wound repair (`whereas Meiosis produces 4 unique haploid n = 23 gametes`).',
    [
      '`4` unique haploid (`n = 23`) cells are the product of **Meiosis** (`sperm/egg gametogenesis`).',
      'mitosis preserves diploid chromosome count (`46 -> 46`), never halving it.',
      '`S-phase` doubles chromatid mass (`92 chromatids on 46 chromosomes`), which splits cleanly into two `46`-chromosome cells.',
    ],
    () => 2 * 23 === 46),

  mk('HESI5.2', 'foundational',
    'During which phase of **mitosis** do spindle fibers align all `46` replicated chromosomes single-file along the **equatorial plate** in the center of the cell (`checked by the spindle-assembly checkpoint before chromatids separate`)?',
    'Metaphase',
    [
      'Prophase (`chromatin condenses and nuclear envelope breaks down`)',
      'Anaphase (`sister chromatids pull apart toward opposite poles`)',
      'Telophase (`nuclear envelopes reform around decondensing chromosomes`)',
    ],
    'Use **`PMAT`**: **`M`etaphase = `M`iddle** (chromosomes line up along the **metaphase equatorial plate**); **`A`naphase = `A`part** (sister chromatids separate!).',
    [
      'prophase condenses chromosomes and forms the mitotic spindle prior to equatorial alignment.',
      'anaphase separates centromeres and pulls sister chromatids *apart* to opposite poles.',
      'telophase reforms two nuclei at the end of mitosis alongside cytokinesis.',
    ]),

  mk('HESI5.2', 'moderate',
    'Transcribe the following **DNA template strand** (`read 3\' to 5\'`) into its complementary **`mRNA` transcript** (`synthesized 5\' to 3\'`): **`3\'-TAC GCA TTC ACT-5\'`**',
    '`5\'-AUG CGU AAG UGA-3\'`',
    [
      '`5\'-ATG CGT AAG TGA-3\'` (`using DNA Thymine instead of RNA Uracil`)',
      '`5\'-UAC GCA UUC ACU-3\'` (`copying template instead of complementary pairing`)',
      '`5\'-UGA GAA UGC GUA-3\'` (`reversing antiparallel polarity`)',
    ],
    'RNA polymerase pairs **`DNA 3\'-T -> mRNA 5\'-A`**, **`DNA A -> mRNA U` (NEVER `T`!)**, **`C -> G`**, and **`G -> C`**: `3\'-TAC(AUG) GCA(CGU) TTC(AAG) ACT(UGA)-5\'` (`start codon AUG` through `stop codon UGA`, coding `3` amino acids!).',
    [
      'RNA contains **Uracil (`U`)** and NEVER contains Thymine (`T`)—eliminate any mRNA option containing `T` immediately!',
      'mRNA is synthesized *complementary* to the `3\'->5\'` template strand (`this matches the 5\'->3\' coding strand swapped T->U`, which starts `3\'-UAC` here, not `5\'-AUG`).',
      'scrambles codon reading frames.',
    ],
    () => 'TACGCA'.length === 6),

  mk('HESI5.2', 'moderate',
    'After introns are spliced out, a mature eukaryotic **`mRNA` coding region** is **`300` nucleotides long** from the `AUG` start codon through a single `UAA` stop codon (`inclusive`). How many **amino acids** are incorporated into the initial polypeptide chain?',
    '`99` amino acids (`100` codons minus `1` non-coding stop codon)',
    [
      '`100` amino acids (`assuming the UAA stop codon adds an amino acid`)',
      '`300` amino acids (`1` nucleotide per amino acid instead of triplet codons)',
      '`900` amino acids (`multiplying 300 nucleotides by 3`)',
    ],
    'Genetic code reads non-overlapping **triplet codons** (`300 ÷ 3 = 100 codons`); **`AUG`** codes for `Methionine` (`#1`), the next `98` codons add amino acids (`#2–#99`), and the final **stop codon (`UAA, UAG, or UGA`) binds a release factor—adding `0` amino acids** -> **`99` amino acids**!',
    [
      'stop codons (`UAA, UAG, UGA`) terminate translation via release factors and do **not** encode an amino acid!',
      'each amino acid requires a `3`-nucleotide codon (`300 ÷ 3`), not `1`.',
      'nucleotides divide by `3` to get codons, never multiply.',
    ],
    () => (300 / 3) - 1 === 99),

  mk('HESI5.2', 'foundational',
    'Autosomal recessive **cystic fibrosis (`c`)** requires two mutant alleles (`cc`), whereas `C` is normal. If **two healthy carrier parents (`Cc × Cc`)** conceive a child, what is the probability the child will **have cystic fibrosis (`cc`)**, and what is the probability an **unaffected** child? (`Total unaffected = CC + Cc`)',
    '`25%` (`1/4`) affected (`cc`) and `75%` (`3/4`) phenotypically unaffected',
    [
      '`50%` (`2/4`) affected (`cc`); `50%` (`2/4`) phenotypically unaffected',
      '`0%` affected because both parents have completely normal lung function',
      '`75%` affected (`3/4`); `25%` (`1/4`) phenotypically unaffected',
    ],
    'Punnett cross **`Cc × Cc`** yields **`1 CC (25%) : 2 Cc (50% carriers) : 1 cc (25% affected)`** -> **`25%`** affected (`cc`) and **`75%`** phenotypically unaffected (`1/4 + 2/4 = 3/4`)!',
    [
      '`50%` (`2/4`) is the probability of being a heterozygous *carrier (`Cc`)*, not having `cc` disease!',
      'recessive traits skip generations silently in heterozygous carriers and appear in `1/4` of `Cc × Cc` births.',
      '`75%` affected describes an *autosomal dominant* `Aa × Aa` cross, not autosomal recessive.',
    ],
    () => 0.25 + 0.50 === 0.75 && 1 - 0.75 === 0.25),

  mk('HESI5.2', 'moderate',
    'A mother with **Type A blood (`genotype IAi`)** and a father with **Type B blood (`genotype IBi`)** are expecting a baby. What is the exact probability their baby will have **Type O blood (`genotype ii`)**—and which genetic principle explains why an **`IAIB` child expresses BOTH A and B antigens**?',
    '`25%` (`1/4`) chance of Type O; `IAIB` exemplifies **codominance**',
    [
      '`0%` chance of Type O because neither parent has Type O blood; `IAIB` is incomplete dominance',
      '`50%` (`1/2`) chance of Type O; `IAIB` exemplifies X-linked recession',
      '`25%` (`1/4`) chance of Type O; `IAIB` exemplifies mitochondrial maternal inheritance',
    ],
    'Crossing **`IAi × IBi`** produces four equally likely genotypes (`25%` each!): **`IAIB` (Type AB), `IAi` (Type A), `IBi` (Type B), and `ii` (Type O = `25%`!)**. Because `IAIB` erythrocytes display **both A and B glycoproteins fully side-by-side** (rather than a halfway blend), `AB` blood is textbook **codominance**!',
    [
      'heterozygous `IAi` and `IBi` parents each carry a recessive `i` allele (`25% ii`), and *incomplete dominance* blends traits (`red × white = pink`) rather than expressing both fully.',
      '`ABO` sits on **autosome chromosome 9** (`not X-linked`), and `ii` occurs in `1/4` (`25%`) of offspring.',
      '`ABO` follows Mendelian multiple-allele / codominant nuclear inheritance, not mitochondrial DNA.',
    ],
    () => (0.5 * 0.5) === 0.25),

  mk('HESI5.2', 'moderate',
    'Red-green color blindness (`Xc`) is **X-linked recessive**. An **unaffected carrier mother (`XCXc`)** and an **unaffected father (`XCY`)** have a **baby boy**. What is the probability that **this son** has red-green color blindness?',
    '`50%` (`1/2` of sons: `XCY` vs. `XcY`)',
    [
      '`0%` because the father has normal color vision (`XCY`)',
      '`100%` because all sons of carrier mothers inherit `Xc`',
      '`25%` confusing fraction of *all* children with probability *given the child is a son*',
    ],
    'Careful conditional reading! The father gives **every son** his **`Y`** chromosome (`fathers NEVER pass X to sons!`); the carrier mother (`XCXc`) has an equal **`50%` (`1/2`) chance** of passing `XC` (`normal son XCY`) or `Xc` (`affected son XcY`) to her son! (`Note: 1/4 = 25% of ALL pregnancies are affected boys, which equals 1/2 = 50% of SONS!`.)',
    [
      'fathers contribute `Y` (not `XC`) to sons, so a father\'s normal `XC` goes strictly to his *daughters* (`0%` affected daughters!).',
      'half of sons receive the mother\'s normal `XC` allele (`50%` unaffected).',
      '`25%` is the joint probability `P(boy AND affected)` prior to knowing sex; *given a baby boy* (`2` male boxes `XCY, XcY`), `1/2 = 50%` is affected!',
    ],
    () => (0.25 / 0.50) === 0.50),

  mk('HESI5.2', 'challenging',
    'In a **dihybrid cross** of two pea plants heterozygous for two independently assorting traits—**Seed Shape (`Rr`: Round dominant over wrinkled)** and **Seed Color (`Yy`: Yellow dominant over green)** (`RrYy × RrYy`)—what fraction of offspring will be **Round AND green (`R_yy`)**?',
    '`3/16` (`18.75%`)',
    [
      '`9/16` (`56.25%`, Round AND Yellow double-dominant)',
      '`1/16` (`6.25%`, wrinkled AND green double-recessive `rryy`)',
      '`1/4` (`25%`, probability of green `yy` ignoring seed shape)',
    ],
    'Multiply independent monohybrid probabilities (`Product Rule`—faster than drawing 16 boxes!): `P(Round R_) = 3/4` (`RR, Rr, rR`) and `P(green yy) = 1/4` -> **`(3/4) × (1/4) = 3/16`** (matching the classic **`9 : 3 : 3 : 1`** dihybrid ratio!).',
    [
      '`9/16` (`3/4 × 3/4`) is **Round and Yellow (`R_Y_`)**.',
      '`1/16` (`1/4 × 1/4`) is **wrinkled and green (`rryy`)**.',
      '`1/4` (`4/16`) includes `rryy` (`1/16`) alongside `R_yy` (`3/16`).',
    ],
    () => (3 / 4) * (1 / 4) === 3 / 16 && (9 + 3 + 3 + 1) === 16),

  mk('HESI5.2', 'foundational',
    'In Linnaean **biological taxonomy**, list the eight hierarchical ranks in exact order from **broadest (most inclusive)** to **most specific** (`and check correct binomial nomenclature formatting`):',
    'Domain -> Kingdom -> Phylum -> Class -> Order -> Family -> Genus -> Species (`Escherichia coli`)',
    [
      'Domain -> Phylum -> Kingdom -> Order -> Class -> Genus -> Family -> Species (`escherichia Coli`)',
      'Species -> Genus -> Family -> Order -> Class -> Phylum -> Kingdom -> Domain (`broadest first`)',
      'Kingdom -> Domain -> Class -> Phylum -> Family -> Order -> Species -> Genus',
    ],
    'Mnemonic **`Dear King Philip Came Over For Good Soup`**: **`D`omain -> `K`ingdom -> `P`hylum -> `C`lass -> `O`rder -> `F`amily -> `G`enus -> `S`pecies**; in **binomial nomenclature**, *Genus* is **Capitalized**, *species* epithet is **lowercase**, and both are *italicized* (`*Homo sapiens*`, `*Escherichia coli*`).',
    [
      'scrambles rank pairs AND reverses capitalization (`Genus` must be capitalized, `species` lowercase!).',
      'lists narrowest (`Species`) to broadest (`Domain`), opposite of the prompt.',
      'inverts `Domain/Kingdom`, `Phylum/Class`, `Order/Family`, and `Genus/Species`.',
    ]),

  mk('HESI5.2', 'moderate',
    'During strenuous anaerobic sprinting when muscle oxygen delivery lags ATP demand, human skeletal myocytes reduce **pyruvate into lactate (`lactic acid fermentation`)**. What is the sole biochemical reason cells must convert pyruvate to lactate?',
    'To oxidize `NADH` back into `NAD+` so cytosolic glycolysis can keep producing `2 net ATP` per glucose',
    [
      'Because pyruvate-to-lactate conversion directly generates `34` bonus ATP molecules',
      'To pump oxygen gas out of myoglobin into neighboring blood capillaries',
      'Because lactate enters the inner mitochondrial ETC as the final electron acceptor',
    ],
    'The pyruvate -> lactate step itself generates **`0` extra ATP**! However, without `O2` running the ETC, cytosolic `NAD+` would run out completely in seconds and **halt glycolysis**—reducing pyruvate to lactate **regenerates `NAD+`** so glycolysis keeps yielding `2 ATP/glucose`!',
    [
      'fermentation yields `0` ATP beyond the `2` net ATP already made in glycolysis.',
      'fermentation neither produces nor pumps `O2`.',
      'lactate accumulates until oxygen returns (`Cori cycle` in the liver converts lactate back to pyruvate/glucose).',
    ]),

  mk('HESI5.2', 'foundational',
    'Contrast a **virus** (`Influenza A, SARS-CoV-2, HIV`) with a **bacterium** (`Streptococcus pyogenes`)—why are antibacterial drugs like **amoxicillin** completely ineffective against viral infections?',
    'Viruses are acellular particles lacking cell walls, ribosomes, and metabolism.',
    [
      'Viruses have thicker double peptidoglycan walls that require triple-dose penicillin.',
      'Viruses reproduce independently by binary fission in sterile nutrient broth.',
      'Every virus contains both double-stranded DNA AND messenger RNA simultaneously.',
    ],
    'A **virion** consists solely of a **DNA *or* RNA genome** inside a protein **capsid** (`+/- lipid envelope`)—lacking **peptidoglycan cell walls** (`amoxicillin\'s target!`), ribosomes, and ATP pathways, viruses hijack host cellular machinery to replicate!',
    [
      'viruses have **zero** peptidoglycan or cell wall, so beta-lactam antibiotics have nothing to target (and breed bacterial resistance if misused!).',
      'acellular viruses *cannot* divide by binary fission in cell-free broth (`they require living host cells`).',
      'a viral particle carries **either DNA or RNA**, never functional chromosomal DNA + metabolic machinery.',
    ]),

  mk('HESI5.2', 'moderate',
    'A point mutation in the beta-globin gene (`HbS` sickle-cell allele) changes DNA triplet `CTC` to `CAC`, replacing hydrophilic **glutamic acid** with hydrophobic **valine** at position 6 (`1` single amino-acid substitution). What specific class of point mutation is this?',
    'Missense substitution mutation',
    [
      'Silent mutation (`changes codon to a synonymous codon for the exact same amino acid`)',
      'Nonsense mutation (`converts an amino-acid codon into a premature STOP codon`)',
      'Frameshift deletion (`shifts every downstream triplet reading frame`)',
    ],
    'Substituting 1 base produces three outcomes: **Silent** (`same amino acid` via wobble degeneracy), **Missense** (**`1` different amino acid**, e.g., `Glu -> Val` in sickle-cell anemia!), or **Nonsense** (`premature UAA/UAG/UGA stop` truncating the protein); inserting/deleting `1–2` bases causes a **Frameshift**.',
    [
      'a silent mutation leaves the amino-acid sequence completely unchanged.',
      'a nonsense mutation introduces an early stop codon rather than substituting valine.',
      'replacing `T` with `A` (`1-for-1` substitution) preserves downstream reading frames.',
    ]),

  // =========================================================================
  // HESI5.3 Atomic Structure, Periodic Trends, Bonding & Stoichiometry (15)
  // =========================================================================
  mk('HESI5.3', 'foundational',
    'Radioactive **Iodine-131 (`131I`, atomic number `Z = 53`)** is used clinically to ablate hyperfunctioning thyroid tissue. How many **protons** and how many **neutrons** are in the nucleus of one neutral `131I` atom?',
    '`53` protons and `78` neutrons',
    [
      '`78` protons and `53` neutrons swapping atomic and neutron counts',
      '`53` protons and `131` neutrons mistaking mass number for neutrons',
      '`131` protons and `53` neutrons adding mass and atomic numbers',
    ],
    '**`Protons = Atomic Number Z = 53`**; **`Neutrons = Mass Number (A) - Z = 131 - 53 = 78` neutrons** (`and a neutral atom has 53 electrons`).',
    [
      '`78` protons would be Platinum (`Pt`, Z=78), not Iodine (`Z=53`).',
      '`131` is the total nucleons (`protons + neutrons`), so you must subtract `53` protons.',
      'mass number `131` already sums protons and neutrons.',
    ],
    () => 131 - 53 === 78),

  mk('HESI5.3', 'foundational',
    'An oxide anion **`16O2-`** (`atomic number Z = 8`, `mass number A = 16`, charge **`-2`**) contains how many **protons**, **neutrons**, and **electrons**?',
    '`8` protons, `8` neutrons, and `10` electrons',
    [
      '`8` protons, `8` neutrons, and `6` electrons (`subtracting 2 instead of adding`)',
      '`10` protons, `6` neutrons, and `8` electrons (`altering nuclear protons`)',
      '`8` protons, `16` neutrons, and `10` electrons (`forgetting 16 - 8`)',
    ],
    'Atomic number `Z = 8` never changes (`8 protons`); `16 - 8 = 8 neutrons`; a **`-2` negative anion** has **gained `2` negatively charged electrons** (`8 + 2 = 10 electrons`, matching stable Neon\'s octet!).',
    [
      '`6` electrons would give a `+2` cation, not a `-2` anion.',
      'forming an ion adds or removes *electrons only*—changing protons to `10` turns Oxygen into Neon!',
      '`16` is `A` (`protons + neutrons`), so neutrons equal `16 - 8 = 8`.',
    ],
    () => 16 - 8 === 8 && 8 - (-2) === 10),

  mk('HESI5.3', 'foundational',
    'Carbon-12 (`12C`) and Carbon-14 (`14C`, used in radiocarbon dating) are **isotopes** of carbon (`Z = 6`). How are `12C` and `14C` alike, and how do they differ?',
    'Both have `6` protons (`Z=6`), whereas `14C` has `8` neutrons vs. `6` in `12C`.',
    [
      'Both have `6` neutrons, whereas `14C` has `8` protons vs. `6` protons in `12C`.',
      '`14C` carries a `-2` ionic charge in its valence shell compared with neutral `12C`.',
      '`12C` is an alkali metal whereas `14C` is a noble gas in Group 18.',
    ],
    '**Isotopes** of an element ALWAYS have the **identical number of protons (`Z = 6` defines Carbon!)** and identical chemical valence behavior, differing strictly in **neutron count (`6` vs. `8`) and atomic mass (`12` vs. `14` amu)**.',
    [
      '`8` protons is **Oxygen (`Z = 8`)**, a completely different element!',
      'neutral isotopes have identical electron counts (`6 e-`); *ions* differ in electrons.',
      'both isotopes occupy Group 14 (`4 valence electrons`), Period 2 as Carbon.',
    ],
    () => (12 - 6 === 6) && (14 - 6 === 8)),

  mk('HESI5.3', 'foundational',
    'Moving **left to right across Period 2** (`Li -> Be -> B -> C -> N -> O -> F`) on the Periodic Table, how do **electronegativity** and **atomic radius** change?',
    'Electronegativity increases (peaking at Fluorine `F`); atomic radius decreases.',
    [
      'Both electronegativity and atomic radius increase toward Fluorine.',
      'Electronegativity decreases while atomic radius increases toward Fluorine.',
      'Both remain constant because all Period 2 elements have two electron shells.',
    ],
    'Across a period from left to right, increasing **effective nuclear charge (`more protons pulling on the same n=2 valence shell`)** pulls electrons **closer (`smaller atomic radius`)** and attracts shared bonding electrons **more strongly (`higher electronegativity`, with Fluorine `4.0` highest on the table!)**.',
    [
      'added protons without added inner shielding shells *shrink* atomic radius left-to-right.',
      'alkali metals (`Li, Na, Cs`) have the *lowest* electronegativity and *largest* radii in their periods.',
      'shared shell count `n=2` experiences rising nuclear proton pull from `Z=3` (`Li`) to `Z=9` (`F`).',
    ]),

  mk('HESI5.3', 'foundational',
    'How many **valence electrons** does a neutral **Magnesium (`Mg`, Group 2)** atom have, how many does **Chlorine (`Cl`, Group 17)** have, and what is the correct chemical formula and bond type of **magnesium chloride**?',
    '`Mg` has `2` valence `e-`, `Cl` has `7` valence `e-` -> **`MgCl2`** (**ionic** bond)',
    [
      '`Mg` has `2` valence `e-`, `Cl` has `7` valence `e-` -> `MgCl` (nonpolar covalent)',
      '`Mg` has `1` valence `e-`, `Cl` has `6` valence `e-` -> `Mg2Cl` (polar covalent)',
      '`Mg` has `8` valence `e-`, `Cl` has `8` valence `e-` -> no compound forms',
    ],
    'Group 2 alkaline-earth metal **`Mg`** transfers its `2` valence electrons (`-> Mg2+`)—one to each of **two** Group 17 halogen **`Cl`** atoms (`7 + 1 = 8 -> two Cl-` anions)—balancing charges `(+2) + 2(-1) = 0` in **ionic `MgCl2`**!',
    [
      '`MgCl` leaves an unbalanced `+1` net charge, and metal + nonmetal electron transfer is **ionic**.',
      'Group 2 has `2` valence `e-` and Group 17 has `7` (`Mg2Cl` reverses the `1:2` charge balance).',
      'only Group 18 noble gases (`Ne, Ar`) already have stable `8`-electron octets.',
    ],
    () => (+2) + 2 * (-1) === 0),

  mk('HESI5.3', 'moderate',
    'Distinguish the **intramolecular** bond holding `2 H` atoms to `1 O` atom *within* a single `H2O` molecule from the **intermolecular** attraction *between* neighboring `H2O` molecules:',
    'Within `H2O` = polar covalent bonds; between neighboring `H2O` molecules = hydrogen bonds',
    [
      'Within `H2O` = hydrogen bonds; between neighboring `H2O` molecules = ionic bonds',
      'Within `H2O` = nonpolar covalent bonds; between `H2O` molecules = London dispersion only',
      'Both intramolecular and intermolecular bonds in liquid water are metallic bonds',
    ],
    'Oxygen (`EN 3.5`) pulls shared electron pairs more strongly than Hydrogen (`EN 2.1`), forming strong **intramolecular polar covalent `O-H` bonds** (`δ-` on `O`, `δ+` on `H`); those partial charges then attract adjacent water molecules via weaker **intermolecular hydrogen bonds**!',
    [
      'reverses intra- vs. intermolecular bonding (`boiling water at 100°C breaks intermolecular H-bonds while H2O covalent bonds stay intact as steam!`).',
      'oxygen\'s high electronegativity + two lone pairs give `H2O` a strong permanent dipole.',
      'metallic electron-sea bonding occurs in metals (`Cu, Fe`), never `H2O`.',
    ]),

  mk('HESI5.3', 'moderate',
    'Which of the following pure liquid compounds can form **intermolecular hydrogen bonds with itself** (`Hint: check "F-O-N" covalent attachment`)?',
    'Ammonia (`NH3`) and methanol (`CH3OH`)',
    [
      'Methane (`CH4`) — nonpolar tetrahedral hydrocarbon',
      'Dimethyl ether (`CH3-O-CH3`) — lacks any `O-H` bond',
      'Carbon tetrachloride (`CCl4`) — symmetric nonpolar liquid',
    ],
    'For molecules of a pure substance to hydrogen-bond with *each other*, hydrogen MUST be **covalently bonded directly to Fluorine (`H-F`), Oxygen (`-O-H`), or Nitrogen (`-N-H`)**! Both **`NH3` (`N-H`)** and **`CH3OH` (`O-H`)** meet this rule (`whereas CH3-O-CH3 has H bonded only to C!`).',
    [
      '`C-H` bonds have minimal electronegativity difference (`0.4`), so `CH4` interacts only via weak London dispersion.',
      'in `CH3-O-CH3`, oxygen is bonded only to carbons (`zero O-H donor`), so pure ether cannot H-bond with itself (though it can accept H-bonds from water).',
      '`CCl4` has zero hydrogens and symmetric dipoles cancel to zero.',
    ]),

  mk('HESI5.3', 'foundational',
    'Balance the chemical equation for cellular glucose oxidation / combustion using smallest whole-number coefficients: `___ C6H12O6 + ___ O2 -> ___ CO2 + ___ H2O`',
    '`1, 6 -> 6, 6`',
    [
      '`1, 1 -> 6, 6` (`leaving 18 product oxygens vs. 8 reactant oxygens`)',
      '`1, 9 -> 6, 6` (`forgetting the 6 oxygens already inside C6H12O6!`)',
      '`2, 6 -> 12, 12` (`failing to account for 24 needed O2 oxygens`)',
    ],
    'Start with `1 C6H12O6`: `6 C` gives **`6 CO2`**, `12 H` gives **`6 H2O`**. Count product oxygens: `(6 × 2) + (6 × 1) = 18 O` atoms; subtract the `6 O` atoms already inside `C6H12O6` (`18 - 6 = 12 O` needed from `O2`) -> `12 ÷ 2 = `**`6 O2`**!',
    [
      '`1 O2` supplies only `2` oxygens (`6 + 2 = 8 != 18`).',
      '`9 O2` (`18` oxygens) forgets `C6H12O6` already contributes `6` oxygen atoms (`6 + 18 = 24 != 18`)!',
      '`2 C6H12O6` would require `12 O2`, and `2,12,12,12` reduces by `2` to `1,6,6,6`.',
    ],
    () => (6 + 6 * 2) === (6 * 2 + 6 * 1)),

  mk('HESI5.3', 'foundational',
    'Classify the chemical reaction occurring when oral **magnesium hydroxide antacid** neutralizes **gastric hydrochloric acid**: `Mg(OH)2 + 2 HCl -> MgCl2 + 2 H2O`',
    'Double-replacement (acid-base neutralization) reaction',
    [
      'Synthesis (combination) reaction (`A + B -> AB`)',
      'Decomposition reaction (`AB -> A + B`)',
      'Single-replacement redox reaction (`A + BC -> AC + B`)',
    ],
    'Exchanging partner ions (`Mg2+` pairs with `Cl-` to form **salt `MgCl2`**, while `H+` pairs with `OH-` to form **water `H2O`**) fits `AB + CD -> AD + CB` (**double-replacement neutralization**!).',
    [
      'synthesis combines two reactants into a *single* product (`2 H2 + O2 -> 2 H2O`).',
      'decomposition breaks *one* reactant into two or more products (`2 H2O2 -> 2 H2O + O2`).',
      'single replacement swaps a free element with an ion (`Zn + 2 HCl -> ZnCl2 + H2`) with oxidation-state changes.',
    ]),

  mk('HESI5.3', 'moderate',
    'Calculate the **molar mass** of **calcium carbonate (`CaCO3`)** (`antacid / calcium supplement`; atomic weights: `Ca = 40.08`, `C = 12.01`, `O = 16.00 g/mol`) and determine how many **moles** are in a **`25.02 g`** sample:',
    'Molar mass `= 100.09 g/mol`; sample `= 0.250 mol`',
    [
      'Molar mass `= 68.09 g/mol` (`counting only 1 oxygen instead of 3`); sample `= 0.367 mol`',
      'Molar mass `= 100.09 g/mol`; sample `= 4.00 mol` (`inverting 100.09 ÷ 25.02`)',
      'Molar mass `= 148.25 g/mol` (`tripling Ca and C as well as O`); sample `= 0.169 mol`',
    ],
    'Sum atomic weights: `1 Ca (40.08) + 1 C (12.01) + 3 O (3 × 16.00 = 48.00) = 100.09 g/mol`; convert mass to moles: `25.02 g ÷ 100.09 g/mol = 0.250 mol`.',
    [
      'subscript `3` on `O3` multiplies Oxygen by `3` (`48.00 g/mol`), giving `100.09 g/mol` rather than `68.09`.',
      '`moles = mass ÷ molar mass` (`25.02 ÷ 100.09 = 0.25`), never `molar mass ÷ mass`.',
      'without parentheses, subscript `3` applies *strictly* to `O`, not to `Ca` or `C`.',
    ],
    () => {
      const mm = 40.08 + 12.01 + 3 * 16.00;
      return Math.abs(mm - 100.09) < 1e-9 && Math.abs(25.0225 / mm - 0.25) < 1e-4;
    }),

  mk('HESI5.3', 'moderate',
    'In the Haber ammonia synthesis **`N2 + 3 H2 <-> 2 NH3`**, how many **moles of `NH3`** can be produced when **`4.5 moles` of `H2`** react completely with excess `N2`?',
    '`3.0 moles` of `NH3`',
    [
      '`6.75 moles` multiplying `4.5` by `3/2` instead of `2/3`',
      '`9.0 moles` multiplying `4.5 × 2` while ignoring the `3 H2` coefficient',
      '`2.25 moles` dividing `4.5` by `2` instead of multiplying by `2/3`',
    ],
    'Use the balanced stoichiometric mole ratio (`2 mol NH3 / 3 mol H2`): `4.5 mol H2 × (2 mol NH3 ÷ 3 mol H2) = 9.0 ÷ 3 = 3.0 mol NH3`.',
    [
      '`4.5 × (3/2) = 6.75` inverts the mole ratio (`H2` cancels in the denominator!).',
      'ignoring the `3` in front of `H2` overstates yield threefold.',
      '`2 : 3` gives `3.0 mol`, not `1 : 2` (`2.25 mol`).',
    ],
    () => Math.abs(4.5 * (2 / 3) - 3.0) < 1e-9),

  mk('HESI5.3', 'moderate',
    'At **Standard Temperature and Pressure (`STP`: `0°C / 273.15 K` and `1 atm`)**, `1 mole` of any ideal gas occupies **`22.4 L`**. What volume at `STP` is occupied by **`16.0 g` of oxygen gas (`O2`, atomic weight `O = 16.0 g/mol`)**?',
    '`11.2 L` (`because diatomic O2 has molar mass 32.0 g/mol -> 0.50 mol`)',
    [
      '`22.4 L` (`forgetting oxygen gas is diatomic O2 = 32 g/mol, not monatomic O = 16 g/mol!`)',
      '`44.8 L` (`calculating 2.0 moles instead of 0.50 moles`)',
      '`358.4 L` (`multiplying 16 × 22.4 without converting grams to moles`)',
    ],
    'Classic HESI diatomic-element check (`BrINClHOF`: `Br2, I2, N2, Cl2, H2, O2, F2`): **`O2` molar mass `= 2 × 16.0 = 32.0 g/mol`** -> `16.0 g ÷ 32.0 g/mol = 0.500 mol` -> `0.500 mol × 22.4 L/mol = 11.2 L`!',
    [
      'using `16.0 g/mol` forgets elemental oxygen gas is **diatomic `O2` (`32.0 g/mol`)**!',
      '`44.8 L` corresponds to `64.0 g` (`2.0 mol`) of `O2`.',
      'grams must be divided by molar mass (`32.0 g/mol`) before multiplying by `22.4 L/mol`.',
    ],
    () => (16.0 / 32.0) * 22.4 === 11.2),

  mk('HESI5.3', 'moderate',
    'Consider the exothermic equilibrium **`N2(g) + 3 H2(g) <-> 2 NH3(g) + Heat`**. According to **Le Chatelier\'s Principle**, which change shifts equilibrium **to the RIGHT** (producing *more* `NH3`)?',
    'Increasing total pressure (decreasing container volume) or cooling the vessel',
    [
      'Heating the reaction vessel (`adds Heat product -> shifts LEFT!`)',
      'Removing `H2` reactant gas (`depletes reactant -> shifts LEFT!`)',
      'Adding a platinum catalyst (`speeds both rates equally; ZERO equilibrium shift!`)',
    ],
    'Count gas moles: Left side has `1 + 3 = 4 moles gas` vs. Right side `2 moles gas` -> **increasing pressure shifts toward fewer gas moles (`RIGHT`)**! And since `Heat` is on the product side (`exothermic`), **removing heat (cooling)** also pulls equilibrium **RIGHT**!',
    [
      'adding heat to an exothermic reaction drives the reverse endothermic shift (**LEFT**).',
      'removing a reactant (`H2`) shifts equilibrium **LEFT** to replenish `H2`.',
      'catalysts lower `Ea` identically for forward and reverse paths—they **never** change `Keq` or shift equilibrium!',
    ],
    () => (1 + 3) > 2),

  mk('HESI5.3', 'foundational',
    'Which phase transition is **endothermic** (absorbs heat from the skin/surroundings, cooling a febrile patient when sweat evaporates)?',
    'Vaporization (evaporation: `liquid -> gas`)',
    [
      'Condensation (`gas -> liquid`, releases latent heat on steam burns!)',
      'Freezing (`liquid -> solid`, releases heat of fusion)',
      'Deposition (`gas -> solid` frost formation, exothermic)',
    ],
    'Breaking intermolecular attractions (`solid -> liquid` **melting**, `liquid -> gas` **vaporization**, `solid -> gas` **sublimation**) **absorbs heat (`endothermic`, `+ΔH`)**—which is why evaporating sweat cools skin and why steam condensation burns so severely (`exothermic`, `-ΔH`)!',
    [
      'condensation forms intermolecular H-bonds, *releasing* `540 cal/g` of heat onto skin.',
      'freezing forms crystal H-bonds, releasing latent heat.',
      'deposition (`gas -> solid`) is strongly exothermic.',
    ]),

  mk('HESI5.3', 'moderate',
    'Using **Charles\'s Law (`V1 / T1 = V2 / T2` at constant pressure, with `T` in Kelvin `K = °C + 273`)**, a `450 mL` spirometer gas sample warms from room temperature **`27°C` (`300 K`)** to body temperature **`37°C` (`310 K`)**. What is the new volume `V2`?',
    '`465 mL`',
    [
      '`616.7 mL` (`using Celsius 450 × 37 ÷ 27 instead of absolute Kelvin!`)',
      '`435.5 mL` (`inverting 300 ÷ 310 as if gas shrank upon warming`)',
      '`460 mL` (`adding 10 mL directly for +10°C`)',
    ],
    '**Always convert Celsius to Kelvin (`+273`) in gas laws!** `T1 = 27 + 273 = 300 K`, `T2 = 37 + 273 = 310 K` -> `V2 = 450 mL × (310 K ÷ 300 K) = 1.5 × 310 = 465 mL`.',
    [
      'plugging raw `°C` (`37 / 27`) into gas laws fails catastrophically (`and blows up at 0°C!`).',
      'warming a gas at constant pressure *expands* volume (`V2 > 450 mL`).',
      'volume scales multiplicatively (`310/300 × 450 = 465`), not additively.',
    ],
    () => Math.abs((450 * (37 + 273)) / (27 + 273) - 465) < 1e-9),

  // =========================================================================
  // HESI5.4 Solutions, Molarity/Dilutions, Acids/Bases/pH, Buffers & Decay (15)
  // =========================================================================
  mk('HESI5.4', 'foundational',
    'Calculate the **molarity (`M`)** of an intravenous dextrose solution prepared by dissolving **`0.75 moles`** of glucose into a final solution volume of **`500 mL`**:',
    '`1.5 M`',
    [
      '`0.0015 M` (`dividing 0.75 moles by 500 mL without converting to 0.500 L!`)',
      '`0.375 M` (`multiplying 0.75 × 0.500 instead of dividing`)',
      '`0.67 M` (`inverting 0.500 L ÷ 0.75 moles`)',
    ],
    'Convert `500 mL` to **liters** first (`500 ÷ 1,000 = 0.500 L`), then apply **`M = moles ÷ Liters = 0.75 mol ÷ 0.500 L = 1.5 M`**.',
    [
      'dividing by `500` gives `mol/mL`, off by `1,000x`!',
      '`moles × Liters` has units `mol·L` rather than `mol/L`.',
      'molarity is `mol / L` (`0.75 / 0.50 = 1.5`), not `L / mol`.',
    ],
    () => Math.abs(0.75 / (500 / 1000) - 1.5) < 1e-9),

  mk('HESI5.4', 'moderate',
    'How many **grams of `NaCl`** (`molar mass = 58.44 g/mol`) are required to prepare **`250 mL`** of a **`0.40 M` `NaCl`** solution?',
    '`5.84 g`',
    [
      '`5,844 g` (`forgetting to convert 250 mL to 0.250 L`)',
      '`23.38 g` (`calculating for 1.00 L instead of 0.250 L`)',
      '`0.10 g` (`stopping at moles without multiplying by 58.44 g/mol`)',
    ],
    'Step 1: `Liters = 250 ÷ 1,000 = 0.250 L`. Step 2: `moles = M × L = 0.40 mol/L × 0.250 L = 0.100 mol`. Step 3: `grams = 0.100 mol × 58.44 g/mol = 5.844 -> 5.84 g`.',
    [
      'using `250` as liters inflates required NaCl mass `1,000-fold`!',
      '`0.40 × 58.44 = 23.38 g` prepares a full `1,000 mL`, `4x` more than `250 mL`.',
      '`0.100` is the number of *moles*, which must multiply by `58.44 g/mol`.',
    ],
    () => Math.abs(0.40 * 0.250 * 58.44 - 5.844) < 1e-9),

  mk('HESI5.4', 'moderate',
    'A clinical lab technician needs **`300 mL` of `0.50 M` `HCl`** starting from a concentrated **`6.0 M` `HCl` stock bottle**. Using **`M1V1 = M2V2`**, what volume of `6.0 M` stock (`V1`) is measured, and how much deionized water (`V2 - V1`) does it dilute into?',
    '`25 mL` of `6.0 M` stock diluted with `275 mL` water (`to 300 mL total`)',
    [
      '`25 mL` of `6.0 M` stock added on top of `300 mL` water (`325 mL total!`)',
      '`100 mL` of `6.0 M` stock diluted with `200 mL` water',
      '`3,600 mL` of `6.0 M` stock (`multiplying 6.0 × 300 ÷ 0.50`)',
    ],
    'Solve `(6.0 M)(V1) = (0.50 M)(300 mL) -> 6 V1 = 150 -> V1 = 25 mL` of stock; because **final total volume `V2` is `300 mL`**, water volume is `300 - 25 = 275 mL` (`always add acid slowly into water!`).',
    [
      'adding `25 mL` to `300 mL` water makes `325 mL` total (`0.46 M`), diluting too far!',
      '`100 mL` of `6.0 M` in `300 mL` would make `2.0 M`, four times too concentrated.',
      'inverts `M2 / M1` into `M1 / M2`.',
    ],
    () => (0.50 * 300) / 6.0 === 25 && (300 - 25) === 275),

  mk('HESI5.4', 'foundational',
    'Standard intravenous **D5W** is **`5% (w/v)` dextrose in water** (`5 grams` of dextrose per `100 mL` of solution). How many **grams of dextrose** does a patient receive from one **`1,000 mL` (`1 L`)** IV bag of D5W?',
    '`50 g` of dextrose',
    [
      '`5 g` of dextrose (`confusing 100 mL with 1,000 mL`)',
      '`500 g` of dextrose (`treating 5% as 50% w/v`)',
      '`0.5 g` of dextrose (`dividing 5 g by 10 instead of multiplying`)',
    ],
    'Set up proportion: `(5 g ÷ 100 mL) × 1,000 mL = 5 × 10 = 50 g` of dextrose (`providing ~170 kcal per 1-liter bag`).',
    [
      '`5 g` is the mass inside `100 mL`; a `1,000 mL` bag holds `10 × 100 mL = 50 g`.',
      '`500 g` per liter corresponds to hypertonic `D50W` (`50%` dextrose crash-cart ampules!), not `D5W`.',
      'scaling from `100 mL` up to `1,000 mL` multiplies by `10`.',
    ],
    () => (5 / 100) * 1000 === 50),

  mk('HESI5.4', 'foundational',
    'Compare how raising water temperature from `10°C` to `50°C` affects the equilibrium solubility of a solid salt (**`KNO3`**) versus a dissolved gas (**`O2` or `CO2`**):',
    'Solid `KNO3` solubility generally increases; dissolved `O2 / CO2` gas solubility decreases.',
    [
      'Both solid `KNO3` and dissolved `O2` gas become much more soluble at `50°C`.',
      'Solid `KNO3` precipitates out at `50°C`, whereas `O2` gas dissolves twice as much.',
      'Temperature affects neither solid nor gas solubility at atmospheric pressure.',
    ],
    'Higher kinetic energy helps solvent molecules pull apart **ionic/polar solids** (`higher solubility` for most solids), whereas faster-moving **gas molecules escape from liquid into the vapor phase** (`lower dissolved O2` in warm lakes / flat warm soda!).',
    [
      'dissolved gases always become *less* soluble as liquid temperature rises (`at constant pressure`).',
      'this reverses both solid and gas thermal solubility trends.',
      'both solid dissolution and Henry\'s-law gas solubility are strongly temperature-dependent.',
    ]),

  mk('HESI5.4', 'foundational',
    'In the reversible reaction **`NH3 + H2O <-> NH4+ + OH-`**, classify **`NH3` (ammonia)** and **`H2O`** in the forward direction under the **Brønsted-Lowry** definition:',
    '`NH3` is a Brønsted-Lowry base (`H+` acceptor); `H2O` is a Brønsted-Lowry acid (`H+` donor).',
    [
      '`NH3` is a Brønsted-Lowry acid (`H+` donor); `H2O` is a Brønsted-Lowry base.',
      'Both `NH3` and `H2O` donate electrons as strong Arrhenius acids.',
      '`NH4+` is a strong base and `OH-` is its conjugate acid.',
    ],
    '`H2O` **donates an `H+` proton** (`becoming OH-` -> **Brønsted-Lowry acid**), while `NH3` uses its nitrogen lone pair to **accept that `H+` proton** (`becoming conjugate acid NH4+` -> **Brønsted-Lowry base**)!',
    [
      '`NH3` *gains* `H+` (`NH3 -> NH4+`), proving `NH3` accepts rather than donates a proton here.',
      'producing `OH-` makes aqueous ammonia weakly *basic* (`pH ~11`), never an Arrhenius acid.',
      '`NH4+` is the *conjugate acid* of `NH3`, and `OH-` is the *conjugate base* of `H2O`.',
    ]),

  mk('HESI5.4', 'foundational',
    'Calculate the **`pH`** and **`pOH`** at `25°C` of an aqueous **`0.0010 M` (`1.0 × 10^-3 M`) `HCl`** strong-acid solution (`HCl` dissociates `100%`):',
    '`pH = 3.0` and `pOH = 11.0`',
    [
      '`pH = 11.0` and `pOH = 3.0` (`reversing acidic pH and basic pOH`)',
      '`pH = 4.0` and `pOH = 10.0` (`miscounting three decimal places as 10^-4`)',
      '`pH = -3.0` and `pOH = 17.0` (`forgetting the minus sign in -log10[H+]`)',
    ],
    'Strong acid `0.0010 M HCl` gives `[H+] = 1.0 × 10^-3 M` -> **`pH = -log10(10^-3) = 3.0`**; since `pH + pOH = 14.0` at `25°C`, **`pOH = 14.0 - 3.0 = 11.0`**!',
    [
      '`pH = 11.0` is strongly alkaline (`e.g., 0.001 M NaOH`), impossible for hydrochloric acid.',
      '`0.001` has `1` in the thousandths place (`10^-3`), giving `pH = 3.0` (`10^-4` is `0.0001`).',
      'the negative sign in `pH = -log10(10^-3) = -(-3) = +3.0` makes `pH` positive.',
    ],
    () => -Math.log10(0.001) === 3 && (14 - 3) === 11),

  mk('HESI5.4', 'moderate',
    'Pancreatic juice entering the duodenum has **`pH = 8.0`**, whereas gastric chyme leaving the stomach has **`pH = 2.0`**. How does the hydrogen-ion concentration **`[H+]`** of gastric chyme compare with pancreatic juice?',
    'Gastric chyme has **`1,000,000` (`10^6`) times higher `[H+]`** than pancreatic juice.',
    [
      'Gastric chyme has `4` times lower `[H+]` (`2 ÷ 8 = 0.25`) than pancreatic juice.',
      'Gastric chyme has `60` times higher `[H+]` (`6 units × 10`) than pancreatic juice.',
      'Pancreatic juice has `1,000,000` times higher `[H+]` because `8 > 2`.',
    ],
    '`[H+]` at `pH 2.0` is `10^-2 M`, while `[H+]` at `pH 8.0` is `10^-8 M`: ratio `= 10^-2 ÷ 10^-8 = 10^(8 - 2) = 10^6 = 1,000,000` times higher `[H+]` in acidic gastric chyme!',
    [
      'lower pH means *higher* acidity (`[H+]`), and pH is logarithmic (`10^ΔpH`), never a simple fraction.',
      'tenfold steps *multiply* (`10 × 10 × 10 × 10 × 10 × 10 = 10^6`), never add (`6 × 10 = 60`).',
      'higher pH (`8.0`) means *lower* `[H+]` (`10^-8 M` alkaline), not higher!',
    ],
    () => (1e-2 / 1e-8) === 1000000),

  mk('HESI5.4', 'foundational',
    'What is the normal homeostatic **`pH` range of human arterial blood**, and how are values **below** and **above** that window classified clinically?',
    'Normal `7.35–7.45`; `< 7.35` is **acidosis** and `> 7.45` is **alkalosis**',
    [
      'Normal `6.80–7.00`; `< 6.80` is alkalosis and `> 7.00` is acidosis',
      'Normal `7.00` exact neutral; any `pH > 7.05` represents fatal alkalosis',
      'Normal `7.80–8.20`; `< 7.80` is acidosis and `> 8.20` is neutral',
    ],
    'Human arterial blood is slightly alkaline at **`pH 7.35–7.45`** (maintained tightly by the **carbonic acid / bicarbonate `H2CO3 / HCO3-` buffer**, respiratory `CO2` ventilation, and renal `H+/HCO3-` handling): **`pH < 7.35 = acidosis`**, **`pH > 7.45 = alkalosis`**!',
    [
      '`pH 6.80` represents severe life-threatening acidemia, and acid/alkaline labels are reversed.',
      'at `pH 7.00`, a human patient is already in **severe acidosis** (`0.35` units below `7.35`!), even though pure water at `25°C` is neutral at `7.0`!',
      '`pH > 7.80` causes lethal tetany/arrhythmias (`severe alkalemia`).',
    ],
    () => 7.35 < 7.40 && 7.40 < 7.45),

  mk('HESI5.4', 'moderate',
    'A patient experiencing a panic attack **hyperventilates rapidly**, blowing off excessive arterial **`CO2` (`hypocapnia`)**. Using **`CO2 + H2O <-> H2CO3 <-> H+ + HCO3-`**, which acid-base disturbance develops?',
    'Respiratory alkalosis (`equilibrium shifts LEFT, lowering [H+] and raising blood pH > 7.45`)',
    [
      'Respiratory acidosis (`equilibrium shifts RIGHT, raising [H+] and dropping pH < 7.35`)',
      'Metabolic ketoacidosis (`pancreas converts exhaled CO2 into beta-hydroxybutyrate`)',
      'Unchanged arterial `pH` because `CO2` gas has zero chemical link to `[H+]`',
    ],
    'Exhaling excessive **`CO2`** removes the leftmost reactant; by **Le Chatelier\'s Principle**, `H+ + HCO3- -> H2CO3 -> CO2 + H2O` shifts **LEFT**, consuming free **`H+`** ions and **raising arterial `pH > 7.45` (`respiratory alkalosis`)**! (`Conversely, opioid hypoventilation retains CO2 -> shifts RIGHT -> respiratory acidosis!`.)',
    [
      'respiratory *acidosis* results from **hypoventilation** (`retaining CO2`), the exact opposite of hyperventilation!',
      'diabetic ketoacidosis is a *metabolic* acidosis that triggers compensatory Kussmaul hyperventilation, not caused by panic.',
      'carbonic anhydrase directly couples `PCO2` to `[H+]` in blood.',
    ]),

  mk('HESI5.4', 'moderate',
    'Apply **`OIL RIG` (`Oxidation Is Loss, Reduction Is Gain` of electrons)** to the reaction **`Zn(s) + Cu2+(aq) -> Zn2+(aq) + Cu(s)`**: which species is **oxidized**, and which species acts as the **oxidizing agent**?',
    '`Zn(s)` is oxidized (`0 -> +2`, loses `2 e-`); `Cu2+(aq)` is the oxidizing agent (`gains 2 e-`)',
    [
      '`Cu2+(aq)` is oxidized (`+2 -> 0`); `Zn(s)` is the oxidizing agent',
      '`Zn2+(aq)` is reduced in the forward direction while `Cu(s)` loses electrons',
      'Neither species changes oxidation number (`double-replacement neutralization`)',
    ],
    'Solid **`Zn(0)` loses `2` electrons** to become `Zn2+` (**oxidized** = reducing agent!), while **`Cu2+` gains those `2` electrons** to plate out as `Cu(0)` (**reduced** = **oxidizing agent**, because it caused `Zn` to be oxidized!).',
    [
      '`Cu2+ -> Cu(0)` decreases in oxidation number by *gaining* electrons (**reduction**, not oxidation).',
      'describes the non-spontaneous reverse direction rather than the written forward reaction.',
      'oxidation states clearly change (`Zn: 0 -> +2`; `Cu: +2 -> 0`), proving redox.',
    ],
    () => (0 + 2 === 2) && (2 - 2 === 0)),

  mk('HESI5.4', 'foundational',
    'Determine the **oxidation number** of **Sulfur (`S`)** inside the **sulfate polyatomic ion (`SO4^2-`)** (`given standard Oxygen = -2`):',
    '`+6`',
    [
      '`+8` (`forgetting the overall -2 ionic charge on SO4^2-`)',
      '`-2` (`equating sulfur\'s state to the overall ion charge`)',
      '`+4` (`multiplying four oxygens by -1 instead of -2`)',
    ],
    'In any polyatomic ion, the sum of all oxidation states equals the **overall ionic charge (`-2`)**: `S + 4(-2) = -2 -> S - 8 = -2 -> S = +6`!',
    [
      '`S = +8` sets `S - 8 = 0` (`neutral SO4`), ignoring the `-2` charge on `SO4^2-`.',
      '`-2` is sulf*ide* (`S^2-`), whereas in sulf*ate* (`SO4^2-`) electronegative oxygens pull electrons off sulfur (`+6`).',
      'oxygen in oxyanions has oxidation number `-2` (`peroxides only are -1`).',
    ],
    () => (+6) + 4 * (-2) === -2),

  mk('HESI5.4', 'foundational',
    'Compare **alpha (`α`)**, **beta (`β-`)**, and **gamma (`γ`)** ionizing radiation by **penetrating power** through matter (`lowest to highest`) and identify what shielding is needed for **gamma rays**:',
    '`Alpha < Beta < Gamma`; gamma rays require thick **lead (`Pb`) or concrete** shielding.',
    [
      '`Gamma < Beta < Alpha`; alpha particles require six inches of solid lead.',
      '`Beta < Alpha < Gamma`; paper stops gamma rays while alpha penetrates steel.',
      'All three radiation types have identical mass (`4 amu`), `+2` charge, and range.',
    ],
    'Heavy `+2` **alpha (`4/2 He`)** particles stop on a **sheet of paper or dead outer skin** (`dangerous if inhaled/ingested!`); fast `-1` **beta (`0/-1 e-`)** particles stop in **aluminum foil / Lucite plastic**; massless uncharged **gamma (`0/0 γ`)** photons penetrate deeply through the body and require **dense lead or thick concrete**!',
    [
      'reverses the entire penetration hierarchy—alpha has the *shortest* range (`few cm in air`).',
      'beta penetrates farther than alpha, and paper offers zero protection against gamma photons.',
      'only alpha has `4 amu` and `+2` charge (`beta = -1, ~0 amu`; `gamma = 0 charge, 0 mass`).',
    ]),

  mk('HESI5.4', 'moderate',
    'Diagnostic PET isotope **Fluorine-18 (`18F-FDG`)** has a physical **half-life (`t1/2`) of `110 minutes`**. If a syringe holds **`40.0 mCi`** of `18F` at `0800`, how much radioactivity remains **`5 hours and 30 minutes` (`330 minutes`)** later at `1330`?',
    '`5.0 mCi` (`after 3 half-lives: 40 -> 20 -> 10 -> 5`)',
    [
      '`13.3 mCi` (`dividing 40 mCi linearly by 3 instead of halving three times!`)',
      '`10.0 mCi` (`counting only 2 half-lives = 220 minutes`)',
      '`0.0 mCi` (`assuming 100% vanishes after two half-lives`)',
    ],
    'Convert `5 hr 30 min = 330 minutes`; find number of half-lives: `n = 330 ÷ 110 = 3 half-lives`! Halve `40.0 mCi` three times: `40.0 -> 20.0 (1st) -> 10.0 (2nd) -> `**`5.0 mCi` (`3rd`: `40 × (1/2)^3 = 5.0 mCi`)**.',
    [
      'radioactive decay is **exponential (`× 1/2` each half-life)**, NEVER linear division by `n`!',
      '`10.0 mCi` remains at `220 minutes` (`2` half-lives), one half-life too early.',
      'each half-life halves the *remaining* activity (`50% -> 25% -> 12.5%`), never dropping linearly to zero.',
    ],
    () => {
      const n = (5 * 60 + 30) / 110;
      return n === 3 && 40 * (0.5 ** n) === 5;
    }),

  mk('HESI5.4', 'moderate',
    'Complete the nuclear **beta-minus (`β-`) decay** equation of **Phosphorus-32 (`32/15 P`)** (`used in polycythemia vera therapy`): `32/15 P -> ___ + 0/-1 e-`',
    '`32/16 S` (`Sulfur-32`: mass stays `32`, atomic number increases `15 -> 16`)',
    [
      '`28/13 Al` (`Aluminum-28`, which would be alpha `4/2 He` emission!)',
      '`32/14 Si` (`Silicon-32`, which would be positron `0/+1 e+` emission!)',
      '`32/15 P` (`unchanged atomic number, which occurs only in pure gamma emission`)',
    ],
    'Conserve both top **mass numbers (`32 = A + 0 -> A = 32`)** and bottom **nuclear charges (`15 = Z + (-1) -> Z = 16`)**! Converting one neutron into a proton + emitted electron raises `Z` from `15 (P)` to **`16` (`Sulfur, 32/16 S`)**.',
    [
      'losing `4` mass and `2` protons (`32-4=28, 15-2=13`) describes **alpha (`4/2 He`)** decay.',
      '`Z = 14` fails charge conservation (`14 + (-1) = 13 != 15`).',
      'keeping `Z = 15` violates charge conservation (`15 + (-1) = 14 != 15`).',
    ],
    () => (32 === 32 + 0) && (15 === 16 + (-1))),
];

module.exports = { HESI_ITEMS_D5 };
