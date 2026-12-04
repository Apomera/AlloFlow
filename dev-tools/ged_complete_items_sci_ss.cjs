#!/usr/bin/env node
'use strict';

// GED Complete — Subject 3: Science (70 items: GED3.1-GED3.5, 14 each)
// and Subject 4: Social Studies (65 items: GED4.1-GED4.5, 13 each).
// Total in this module: 135 original text-accessible 4-choice items.

function mk(chapter, topicId, practiceId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  return {
    chapter,
    topicId,
    practiceId,
    difficulty,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    verify,
  };
}

const GED_ITEMS_SCI_SS = [
  // =========================================================================
  // SUBJECT 3: SCIENCE (70 items: 14 per topic)
  // =========================================================================

  // --- GED3.1 Cell Structure, Photosynthesis/Respiration, Body Systems & Homeostasis (14) ---
  mk(3, 'GED3.1', 'GS5', 'foundational',
    'A microbiologist examines an organism lacking a membrane-bound nucleus or mitochondria, yet containing circular DNA and ribosomes inside a cell wall. Into which broad cellular group does this organism fall?',
    'Prokaryote (such as a bacterium)',
    [
      'Multicellular plant eukaryote with chloroplasts and a central vacuole',
      'Non-cellular viral capsid incapable of independent ribosome synthesis',
      'Mammalian animal eukaryote lacking both a nucleus and ribosomes',
    ],
    'Prokaryotic cells (Bacteria and Archaea) contain DNA and protein-building ribosomes in their cytoplasm without a membrane-bound nucleus or membrane-bound organelles.',
    [
      'plant cells are eukaryotes containing membrane-bound nuclei, chloroplasts, and mitochondria.',
      'viruses lack ribosomes and cellular walls entirely.',
      'all eukaryotic animal cells possess nuclei (except mature RBCs) and require ribosomes.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'foundational',
    'How do the overall chemical equations for chloroplast **photosynthesis** and mitochondrial **aerobic cellular respiration** relate in an ecosystem?',
    'Photosynthesis outputs (glucose and O2) serve as the direct reactants for aerobic respiration',
    [
      'Both processes consume oxygen gas and release glucose sugar into the atmosphere',
      'Photosynthesis occurs solely in animal muscle while respiration occurs solely in leaves',
      'Aerobic respiration converts sunlight directly into chlorophyll without using glucose',
    ],
    'Photosynthesis (`6CO2 + 6H2O + light -> C6H12O6 + 6O2`) builds glucose and releases `O2`, whereas aerobic respiration (`C6H12O6 + 6O2 -> 6CO2 + 6H2O + ATP`) oxidizes them back into `CO2` and `H2O`.',
    [
      'photosynthesis *releases* `O2` and *consumes* `CO2`, opposite of aerobic respiration.',
      'plants carry out BOTH photosynthesis (chloroplasts) and respiration (mitochondria); animals only respire.',
      'sunlight capture belongs to chloroplast photosynthesis, while respiration oxidizes chemical glucose.',
    ],
    () => 6 * 2 + 6 * 1 === 6 + 6 * 2),

  mk(3, 'GED3.1', 'GS5', 'moderate',
    'When a runner core body temperature climbs from `37.0 deg C` to `38.1 deg C`, hypothalamic sensors trigger skin vasodilation and sweat-gland evaporation until core temperature returns toward `37.0 deg C`. Which physiological mechanism does this illustrate?',
    'Negative feedback homeostasis counteracting the temperature rise',
    [
      'Positive feedback amplifying body heat higher toward 41 deg C',
      'Passive genetic mutation rewriting sweat-gland DNA mid-race',
      'Osmotic cell lysis shutting down skeletal muscle ATP production',
    ],
    'Because the effector response (vasodilation + evaporative cooling) opposes the upward temperature deviation to restore the `37.0 deg C` setpoint, it is a classic negative feedback loop.',
    [
      'positive feedback (like oxytocin contractions) intensifies a change rather than reversing it.',
      'autonomic thermoregulation adjusts blood flow and sweat, never DNA sequences.',
      'sweating cools skin blood safely without lysing muscle cells.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'moderate',
    'Freshwater *Elodea* plant cells (`0.9%` internal solute) are placed onto a microscope slide flooded with `5.0%` concentrated salt water. What happens to the cells, and why?',
    'Water diffuses out of the cells by osmosis into the hypertonic salt water, shrinking the cytoplasm',
    [
      'Salt ions pump water into the cells until the rigid cell walls burst open',
      'Zero water crosses the plasma membrane because plant cells are impermeable to H2O',
      'Chloroplasts convert the surrounding 5.0% sodium chloride directly into sucrose',
    ],
    'Because `5.0%` external salt has lower free-water concentration (**hypertonic**) than `0.9%` cytoplasm, water exits across the semi-permeable membrane via osmosis (plasmolysis).',
    [
      'net water influx occurs in *hypotonic* pure water, not hypertonic `5.0%` brine.',
      'plasma membranes with aquaporins are highly permeable to water.',
      'chloroplasts fix `CO2` and `H2O`, never `NaCl` salt.',
    ],
    () => 5.0 > 0.9),

  mk(3, 'GED3.1', 'GS5', 'foundational',
    'After a carbohydrate-rich lunch raises blood glucose, which hormone do pancreatic beta cells secrete to stimulate cellular glucose uptake and glycogen storage in the liver?',
    'Insulin',
    [
      'Glucagon (which raises blood sugar during fasting by breaking down glycogen)',
      'Epinephrine (which mobilizes glucose into blood during fight-or-flight stress)',
      'Thyroxine (which regulates basal metabolic rate from the thyroid gland)',
    ],
    '**Insulin** lowers elevated post-meal blood glucose by signaling muscle, fat, and liver cells to absorb glucose; pancreatic alpha cells release **glucagon** when blood sugar drops too low.',
    [
      'glucagon is the opposing fasting hormone that *raises* blood glucose.',
      'adrenal epinephrine elevates blood sugar acutely rather than storing post-meal glucose.',
      'thyroid thyroxine governs baseline metabolism rather than acute post-meal glucose uptake.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'moderate',
    'How do the human **respiratory** and **circulatory** systems partner directly at the microscopic pulmonary alveoli?',
    'Alveolar O2 diffuses into capillaries while blood CO2 diffuses out to exhale',
    [
      'Alveoli pump red blood cells directly into bronchial airways to trap dust',
      'Pulmonary veins carry deoxygenated blood from the lungs to the right atrium',
      'Digestive enzymes inside alveoli break inhaled nitrogen gas into amino acids',
    ],
    'Partial-pressure gradients across thin alveolar-capillary walls drive `O2` into hemoglobin for systemic delivery and vent metabolic `CO2` waste out of the lungs.',
    [
      'healthy alveoli exchange dissolved gases only; red blood cells remain inside capillaries.',
      'pulmonary veins are unique in carrying *oxygenated* blood from the lungs to the **left** atrium.',
      'human lungs cannot fix atmospheric `N2` gas into amino acids.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'moderate',
    'When a yeast culture is sealed inside an airtight grape-juice vat once dissolved oxygen is exhausted, how do yeast cells continue generating `ATP`?',
    'Anaerobic alcoholic fermentation yielding 2 ATP per glucose plus ethanol and CO2',
    [
      'Full mitochondrial electron transport yielding 36 ATP per glucose without O2',
      'Light-dependent chloroplast photophosphorylation splitting water into O2',
      'Complete metabolic arrest with zero glucose consumption or CO2 output',
    ],
    'Without `O2` as the terminal electron acceptor, yeast switch to **anaerobic fermentation** (glycolysis `2 ATP` regenerated via pyruvate -> ethanol + `CO2`).',
    [
      'the mitochondrial electron transport chain halts without `O2` to accept electrons.',
      'fungi (yeast) lack chloroplasts and cannot photosynthesize.',
      'fermenting yeast actively consume glucose and bubble `CO2` anaerobically.',
    ],
    () => 2 < 36),

  mk(3, 'GED3.1', 'GS5', 'foundational',
    'Match the eukaryotic cellular structure to its primary biochemical role: **Ribosome**, **Lysosome**, and **Plasma Membrane**.',
    'Ribosome = protein synthesis; Lysosome = enzymatic waste digestion; Plasma Membrane = selective transport',
    [
      'Ribosome = lipid storage; Lysosome = photosynthesis; Plasma Membrane = DNA replication',
      'Ribosome = ATP respiration; Lysosome = chromosome sorting; Plasma Membrane = rigid cellulose support',
      'Ribosome = waste digestion; Lysosome = protein translation; Plasma Membrane = mRNA splicing',
    ],
    'Ribosomes translate `mRNA` codons into polypeptide proteins, lysosomes use hydrolytic enzymes to recycle cellular debris, and the phospholipid bilayer regulates selective entry/exit.',
    [
      'chloroplasts perform photosynthesis and the nucleus replicates eukaryotic DNA.',
      'mitochondria run aerobic ATP synthesis and cell walls (not membranes) contain cellulose.',
      'this swaps ribosome translation and lysosome digestion.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'moderate',
    'Why does an mRNA or attenuated **vaccine** protect a patient against severe illness upon future exposure to the live pathogen?',
    'It trains adaptive B and T memory lymphocytes to mount a rapid, high-antibody secondary response',
    [
      'It permanently coats skin pores with antibiotic ointment that dissolves bacteria',
      'It lowers core human body temperature so viruses cannot attach to host receptors',
      'It replaces red blood cells with synthetic phagocytes that never expire',
    ],
    'Exposing the adaptive immune system safely to pathogen antigens generates long-lived **memory B and T cells**, enabling swift neutralizing antibody production upon real infection.',
    [
      'vaccines stimulate internal adaptive immunity rather than acting as topical antibiotics.',
      'vaccines do not chill core body temperature.',
      'vaccines train the body own native lymphocytes rather than replacing erythrocytes.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'challenging',
    'Human digestive enzyme **pepsin** peaks in activity at `pH 2.0` inside the acidic stomach, whereas **trypsin** peaks near `pH 8.0` in the small intestine. Why does pepsin lose activity once chyme enters the alkaline duodenum (`pH 8.0`)?',
    'Alkaline pH alters ionic bonds in pepsin, denaturing the 3D shape of its active site',
    [
      'Pepsin molecules evaporate into gas whenever intestinal temperature reaches 37 deg C',
      'Enzymes are consumed permanently after cleaving a single peptide bond in the stomach',
      'Bicarbonate in the duodenum freezes water molecules solid around protein substrates',
    ],
    'Shifting `6` pH units away from pepsin acidic optimum disrupts hydrogen and ionic interactions holding its tertiary protein fold, **denaturing** the active-site geometry.',
    [
      '`37 deg C` is normal body temperature where enzymes stay dissolved in aqueous chyme.',
      'biological catalysts are reusable and are never consumed by a single reaction cycle.',
      'alkaline bicarbonate neutralizes acid chemically without freezing intestinal fluid.',
    ],
    () => 8.0 - 2.0 === 6.0),

  mk(3, 'GED3.1', 'GS5', 'foundational',
    'Which structural sequence orders biological organization accurately from **simplest** to **most complex** in a multicellular animal?',
    'Cell -> Tissue -> Organ -> Organ System -> Organism',
    [
      'Tissue -> Cell -> Organ System -> Organ -> Organism',
      'Organ -> Tissue -> Cell -> Organ System -> Organism',
      'Cell -> Organ -> Tissue -> Organism -> Organ System',
    ],
    'Specialized **cells** group into **tissues** (e.g., cardiac muscle), tissues form **organs** (heart), organs partner in **organ systems** (circulatory), and systems compose the **organism**.',
    [
      'cells are simpler building blocks than tissues, and organs precede organ systems.',
      'this reverses the first three levels (`Organ -> Tissue -> Cell`).',
      'tissues build organs rather than organs building tissues, and systems sit inside an organism.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'moderate',
    'How do **sensory neurons**, **interneurons** (spinal cord/brain), and **motor neurons** coordinate a rapid withdrawal reflex when a cook touches a hot skillet?',
    'Sensory neurons carry pain impulses to spinal interneurons, which immediately signal motor neurons to contract arm muscles',
    [
      'Motor neurons detect skin heat first and wait for pituitary hormones before moving the hand',
      'Sensory neurons secrete adrenaline directly into finger muscles without involving the spinal cord',
      'Brainstem interneurons cool the skillet metal before sensory receptors fire action potentials',
    ],
    'A spinal reflex arc routes afferent **sensory** input straight through spinal **interneurons** to efferent **motor** neurons contracting biceps before conscious brain processing finishes.',
    [
      'sensory receptors—not motor neurons—detect heat, and neural reflexes act in milliseconds rather than slow hormones.',
      'reflex arcs require central spinal cord synapses to activate skeletal motor units.',
      'nervous reflexes withdraw the hand; they cannot alter the skillet temperature.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'moderate',
    'Inside human kidneys, millions of microscopic **nephrons** filter blood plasma. What homeostatic role does this filtration-and-reabsorption process serve?',
    'Filtering urea waste while balancing blood water, ions, and pH',
    [
      'Synthesizing bile salts to emulsify dietary fats inside the stomach',
      'Oxygenating hemoglobin so pulmonary lungs can rest during sleep',
      'Producing insulin to convert dietary starch into muscle glycogen',
    ],
    'Renal nephrons clear metabolic **urea** while selectively reabsorbing water, glucose, and `Na+/K+/HCO3-` ions to stabilize blood pressure, osmolarity, and acid-base balance.',
    [
      'the liver synthesizes bile (stored in the gallbladder) for small-intestine fat emulsification.',
      'gas exchange (`O2`/`CO2`) occurs continuously in lung alveoli, never in kidneys.',
      'the pancreas—not the kidney—secretes insulin.',
    ]),

  mk(3, 'GED3.1', 'GS5', 'challenging',
    'A greenhouse grower seals tomato plants in a chamber with bright light, optimal water, and `25 deg C` warmth, yet forgets to vent in fresh air. Over four hours, internal `CO2` drops from `420 ppm` to `65 ppm` and glucose synthesis stalls. What explains this plateau?',
    'Carbon dioxide became the limiting reactant starving the Calvin cycle of carbon atoms',
    [
      'Bright light destroyed all mitochondria inside the tomato root cells',
      'Tomato leaves ran out of nitrogen gas needed to split water molecules',
      'Warm 25 deg C air froze stomatal guard cells shut permanently',
    ],
    'Even with abundant light and water (light reactions), depleting `CO2` to `65 ppm` starves the **Calvin cycle** of carbon needed to build `C6H12O6` sugar.',
    [
      'root mitochondria remain shaded underground and were not destroyed by leaf light.',
      'water photolysis uses light energy and manganese enzymes, not `N2` gas.',
      '`25 deg C` (`77 deg F`) is mild optimal warmth, nowhere near freezing.',
    ],
    () => 420 > 65),

  // --- GED3.2 DNA, Mitosis/Meiosis, Genetics, Punnett Squares, Evolution & Ecology (14) ---
  mk(3, 'GED3.2', 'GS5', 'foundational',
    'If a template strand of DNA has the nucleotide sequence `3\'-T A C G G A-5\'`, what complementary **mRNA** sequence is transcribed (`5\'->3\'`)?',
    '5\'-A U G C C U-3\'',
    [
      '5\'-A T G C C T-3\' using thymine T instead of RNA uracil U',
      '5\'-U A C G G A-3\' copying the template strand instead of pairing complements',
      '5\'-G C A T T C-3\' mismatching purine and pyrimidine base pairs',
    ],
    'RNA polymerase pairs DNA `T -> A`, `A -> U` (RNA uses **uracil `U`**, never thymine `T`!), `C -> G`, and `G -> C`, yielding `5\'-A U G C C U-3\'`.',
    [
      'RNA molecules incorporate uracil (`U`) in place of thymine (`T`).',
      'transcription synthesizes the *complementary* base strand rather than copying `T->U` only.',
      '`T` pairs strictly with `A` and `C` pairs strictly with `G`.',
    ]),

  mk(3, 'GED3.2', 'GS5', 'foundational',
    'Contrast the cellular outcomes of **mitosis** versus **meiosis** in a human cell (`diploid 2n = 46` chromosomes):',
    'Mitosis produces 2 identical diploid (46) somatic cells; Meiosis produces 4 genetically unique haploid (23) gametes',
    [
      'Mitosis produces 4 haploid (23) sperm/egg cells; Meiosis produces 2 identical diploid (46) skin cells',
      'Both mitosis and meiosis produce 2 identical cells containing 92 chromosomes each',
      'Mitosis halves chromosome counts every skin division while meiosis doubles chromosomes',
    ],
    'Somatic growth/tissue repair uses **mitosis** (`1` division -> `2` identical `2n = 46` cells), whereas sexual gamete formation uses **meiosis** (`2` divisions + crossing-over -> `4` unique `n = 23` cells).',
    [
      'this reverses mitosis (somatic `2n`) and meiosis (gametic `n`).',
      '`92` chromatids exist only transiently before anaphase separation, never in final daughter cells.',
      'halving somatic chromosomes each division would destroy the genome; meiosis halves gametes so `23 + 23 = 46` at fertilization.',
    ],
    () => 46 / 2 === 23 && 23 + 23 === 46),

  mk(3, 'GED3.2', 'GS5', 'foundational',
    'In pea plants, purple flower allele `P` is completely dominant over white flower allele `p`. If two heterozygous purple plants (`Pp x Pp`) are crossed, what percentage of offspring are expected to have **white** flowers (`pp`)?',
    '25%',
    [
      '50% confusing heterozygous genotype Pp frequency with recessive pp',
      '75% reporting the purple dominant phenotype share instead of white',
      '0% assuming two purple parents can never carry hidden recessive alleles',
    ],
    'Punnett cross `Pp x Pp` yields `1 PP (25%) : 2 Pp (50%) : 1 pp (25%)` -> `75%` purple (`PP, Pp`) and **`25%` white (`pp`)**.',
    [
      '`50%` is the heterozygous `Pp` carrier share, which still displays purple flowers.',
      '`75%` is the dominant *purple* phenotype percentage, opposite of white.',
      'each `Pp` parent passes `p` half the time (`0.5 * 0.5 = 0.25 = 25%`).',
    ],
    () => 0.5 * 0.5 * 100 === 25),

  mk(3, 'GED3.2', 'GS5', 'moderate',
    'Cystic fibrosis is an autosomal recessive condition (`ff`). A healthy carrier mother (`Ff`) and a healthy carrier father (`Ff`) are expecting a child. What is the probability the child is a **healthy carrier (`Ff`)**?',
    '50% (1/2)',
    [
      '25% (1/4) counting only one Ff box instead of both Ff and fF boxes',
      '75% (3/4) counting all unaffected children including homozygous FF',
      '100% assuming every child of two carriers inherits one F and one f',
    ],
    'In `Ff x Ff`, the four equally likely Punnett boxes are `FF` (`25%` unaffected non-carrier), **`Ff` and `fF` (`50%` healthy carriers)**, and `ff` (`25%` affected).',
    [
      'two of the four Punnett cells (`Ff` from mom-`F`/dad-`f` and `fF` from mom-`f`/dad-`F`) yield `Ff` (`2/4 = 50%`).',
      '`75%` includes `FF` (`25%`), who is healthy but *not* a carrier of `f`.',
      'independent assortment produces `FF` (`25%`) and `ff` (`25%`) alongside `50% Ff`.',
    ],
    () => 2 / 4 === 0.5),

  mk(3, 'GED3.2', 'GS5', 'moderate',
    'Red-green color blindness (`X^c`) is **X-linked recessive**. If an unaffected non-carrier father (`X^C Y`) and a carrier mother (`X^C X^c`) have a **son**, what is the probability that son is color-blind (`X^c Y`)?',
    '50%',
    [
      '0% assuming the father healthy X^C protects his sons',
      '25% dividing by all four children instead of conditioning on sons',
      '100% assuming all sons of carrier mothers inherit X^c',
    ],
    'A father passes `Y` (not `X^C`!) to every son; the carrier mother (`X^C X^c`) has a `1/2 = 50%` chance of passing `X^C` (`X^C Y` unaffected) and a **`1/2 = 50%`** chance of passing `X^c` (`X^c Y` color-blind).',
    [
      'fathers pass their `X^C` strictly to *daughters*, passing `Y` to sons.',
      'given the child is a *son* (`2` male boxes: `X^C Y` and `X^c Y`), `1` of `2` (`50%`) is affected.',
      'half of sons receive the mother healthy `X^C` allele.',
    ],
    () => 1 / 2 === 0.5),

  mk(3, 'GED3.2', 'GS5', 'moderate',
    'After an agricultural valley sprayed Insecticide Z for five years, 92% of local beetles carried a detoxifying enzyme gene that was present in only 3% of beetles before spraying began. Which evolutionary explanation is scientifically accurate?',
    'Beetles already carrying the heritable enzyme allele survived spraying at higher rates and left more offspring',
    [
      'Individual beetles intentionally rewrote their own DNA after tasting Insecticide Z',
      'Insecticide Z taught adult beetles a learned behavior they taught to larvae verbally',
      'Every beetle in the valley mutated identically on the final day of Year 5',
    ],
    'Natural selection acts on **pre-existing heritable variation** (`3%` baseline): differential survival and reproduction under selective pressure shifted population allele frequency to `92%` over generations.',
    [
      'organisms cannot purposefully direct beneficial DNA mutations on demand (Lamarckian fallacy).',
      'biochemical enzyme detoxification is an inherited genetic trait, not learned behavior.',
      'the allele already existed at `3%` prior to spraying and increased gradually across generations.',
    ],
    () => 92 > 3),

  mk(3, 'GED3.2', 'GS5', 'foundational',
    'In a coastal kelp-forest ecosystem, phytoplankton and kelp capture **`80,000 kJ`** of solar energy. Using the ecological **10% trophic rule**, approximately how much stored energy reaches **tertiary consumers** (harbor seals eating rockfish that ate sea urchins that ate kelp)?',
    '80 kJ',
    [
      '800 kJ representing secondary consumers (rockfish) one trophic step lower',
      '8,000 kJ representing primary herbivorous consumers (sea urchins)',
      '26,667 kJ from dividing 80,000 by 3 instead of multiplying by 0.10^3',
    ],
    'Three trophic transfers (`Kelp 80,000 -> Urchins 8,000 -> Rockfish 800 -> Seals 80`): `80,000 * (0.10)^3 = 80 kJ`.',
    [
      '`800 kJ` stops after two transfers at secondary consumers (`rockfish`).',
      '`8,000 kJ` stops after one transfer at primary consumers (`urchins`).',
      'each trophic step retains `10%` (`* 0.10`), not `1/3`.',
    ],
    () => 80000 * 0.1 * 0.1 * 0.1 === 80),

  mk(3, 'GED3.2', 'GS5', 'moderate',
    'Nitrogen-fixing *Rhizobium* bacteria live inside soybean root nodules, converting atmospheric `N2` into plant-usable ammonia while receiving sugars synthesized by the soybean plant. Which ecological relationship does this represent?',
    'Mutualism (+ / +)',
    [
      'Parasitism (+ / - harming the host soybean roots)',
      'Commensalism (+ / 0 leaving one partner unaffected)',
      'Interspecific competition (- / - fighting over the same sunlight)',
    ],
    'Because **both** species gain a direct survival benefit (`Rhizobium` gets carbohydrates; soybean gets fixed nitrogen), the symbiosis is **mutualism** (`+ / +`).',
    [
      'parasitism harms the host (`-`), whereas nodulated soybeans thrive on fixed nitrogen.',
      'commensalism leaves one species neutral (`0`), whereas both organisms benefit here.',
      'bacteria and roots trade complementary resources rather than competing.',
    ]),

  mk(3, 'GED3.2', 'GS5', 'moderate',
    'When sea otters (which prey heavily on kelp-eating sea urchins) were hunted nearly to extinction along Pacific reefs, sea urchin populations exploded and stripped entire kelp forests into barren rock. What ecological role do sea otters play here?',
    'Keystone predator stabilizing community biodiversity via top-down control',
    [
      'Primary autotrophic producer converting sunlight into kelp biomass',
      'Decomposer fungus recycling dead driftwood into soil minerals',
      'Invasive herbivore outcompeting kelp for dissolved ocean carbon',
    ],
    'A **keystone species** exerts an outsized stabilizing effect on ecosystem structure relative to its abundance—removing otters triggered a trophic cascade (`urchin boom -> kelp collapse`).',
    [
      'kelp—not carnivorous sea otters—is the photosynthetic primary producer.',
      'bacteria and marine fungi/detritivores act as decomposers, not predatory mammals.',
      'sea otters are native carnivores whose *removal*—not arrival—destroyed the kelp.',
    ]),

  mk(3, 'GED3.2', 'GS5', 'foundational',
    'Whale flippers, bat wings, and human forearms contain the same underlying arrangement of humerus, radius, ulna, carpals, and phalanges despite serving swimming, flying, and grasping. What do these **homologous structures** indicate?',
    'Divergent evolution from a shared tetrapod common ancestor',
    [
      'Identical diets consumed in identical marine habitats today',
      'Spontaneous independent appearance of identical bones with zero shared ancestry',
      'Genetic identity proving whales, bats, and humans belong to one species',
    ],
    'Shared underlying skeletal anatomy repurposed for diverse environments (**homologous structures**) is classic anatomical evidence of descent with modification from a common ancestor.',
    [
      'whales (ocean), bats (air), and humans (land) occupy vastly different habitats and diets.',
      'convergent *analogous* structures (butterfly wing vs bird wing) lack shared bone architecture.',
      'they are distinct mammalian orders sharing distant tetrapod ancestry, not one species.',
    ]),

  mk(3, 'GED3.2', 'GS5', 'challenging',
    'In snapdragons exhibiting **incomplete dominance**, red (`C^R C^R`) crossed with white (`C^W C^W`) yields pink (`C^R C^W`). If two **pink** snapdragons (`C^R C^W x C^R C^W`) are crossed, what phenotypic ratio appears among offspring?',
    '25% Red : 50% Pink : 25% White (1 : 2 : 1)',
    [
      '75% Pink : 25% White (3 : 1 as in complete Mendelian dominance)',
      '100% Pink blending permanently with zero red or white reappearing',
      '50% Red : 50% White with zero pink heterozygotes produced',
    ],
    'Under incomplete dominance, genotype maps 1-to-1 to phenotype: `25% C^R C^R` (Red), **`50% C^R C^W` (Pink)**, and `25% C^W C^W` (White) (`1:2:1`).',
    [
      '`3 : 1` occurs only under *complete* dominance where heterozygotes look identical to homozygotes.',
      'alleles segregate intact (`Mendel 1st Law`) rather than blending away `C^R C^R` and `C^W C^W`.',
      'half of the Punnett grid (`2/4`) forms `C^R C^W` pink heterozygotes.',
    ],
    () => 25 + 50 + 25 === 100),

  mk(3, 'GED3.2', 'GS5', 'moderate',
    'A deer population introduced onto an island grows rapidly at first, then levels off around `1,400` deer as winter browse forage and shelter become limiting. What ecological threshold does `1,400` represent?',
    'Carrying capacity (K) of the island habitat under logistic growth',
    [
      'Exponential extinction floor where birth rate drops to zero permanently',
      'Primary productivity rate measured in kilojoules per square meter',
      'Biomagnification concentration of heavy metals in apex predators',
    ],
    'Under **logistic (`S-curve`) growth**, density-dependent limiting factors (food, space, disease) slow net growth until birth rate equals death rate around **carrying capacity (`K = 1,400`)**.',
    [
      'at carrying capacity, births balance deaths (`population ~1,400`), rather than going extinct.',
      '`1,400` counts individual deer, not solar kilojoules.',
      'biomagnification tracks toxin accumulation up food chains, not deer headcount limits.',
    ]),

  mk(3, 'GED3.2', 'GS5', 'moderate',
    'Why does a single-base **frameshift insertion** near the start of a gene coding region typically cause far worse protein damage than a silent point substitution?',
    'Shifting every downstream 3-base codon scrambles amino acids and hits early stops',
    [
      'Adding one nucleotide deletes all other chromosomes inside the cell nucleus',
      'Silent point substitutions stop RNA polymerase from binding any gene in the body',
      'Frameshift insertions affect only non-coding introns that are spliced out harmlessly',
    ],
    'Because ribosomes read `mRNA` in non-overlapping **3-letter codons**, inserting `1` (or `2`) bases inside an exon scrambles every subsequent triplet and usually introduces a premature stop codon.',
    [
      'a gene mutation alters one locus, never deleting unrelated chromosomes.',
      'by definition, a *silent* substitution codes for the exact same amino acid due to genetic-code redundancy.',
      'coding-region (exon) insertions remain in mature `mRNA` and corrupt translation.',
    ],
    () => 1 % 3 !== 0),

  mk(3, 'GED3.2', 'GS5', 'challenging',
    'Agricultural runoff rich in synthetic phosphate and nitrate fertilizers washes into a shallow freshwater lake during July. Trace the correct causal chain of **cultural eutrophication** that kills fish weeks later:',
    'Nutrients -> algal bloom -> dead algae sink -> bacteria deplete O2 -> fish suffocate',
    [
      'Nutrient surge -> algae produce excess O2 permanently -> fish die from oxygen toxicity at noon',
      'Fertilizer freezes lake water in July -> ice blocks fish gills -> bacteria turn into kelp',
      'Nitrates evaporate all lake water overnight -> fish are stranded on dry lakebeds',
    ],
    'Fertilizer sparks massive algal blooms; when dense algae die and sink, booming **decomposer bacteria** consume dissolved `O2` via cellular respiration, creating hypoxic dead zones.',
    [
      'fish die from nighttime/bottom **oxygen depletion (hypoxia)** during bacterial decomposition, not excess `O2`.',
      'fertilizer nutrients do not freeze summer lakes or turn bacteria into marine kelp.',
      'dissolved nitrates do not evaporate lakes overnight.',
    ]),

  // --- GED3.3 Kinematics, Newton Laws, Work, Energy, Waves & Electricity (14) ---
  mk(3, 'GED3.3', 'GS5', 'foundational',
    'A warehouse autonomous cart accelerates uniformly from `2 m/s` to `14 m/s` over `4 seconds` along a straight aisle. If the loaded cart has a mass of `25 kg`, what **net horizontal force** acts on it?',
    '75 N',
    [
      '100 N from using final speed 14 instead of change in speed 12 (`25 * 4`)',
      '300 N from multiplying mass 25 by speed change 12 without dividing by 4 s',
      '3 N reporting acceleration `3 m/s^2` without multiplying by mass `25 kg`',
    ],
    'Acceleration `a = (vf - vi) / t = (14 - 2) / 4 = 3 m/s^2`; by Newton Second Law, `F_net = m * a = 25 kg * 3 m/s^2 = 75 N`.',
    [
      '`a = (14 - 2) / 4 = 3 m/s^2` (`25 * 3 = 75 N`), not `4 m/s^2`.',
      '`25 * 12 = 300 kg*m/s` is the *impulse / momentum change*, before dividing by `4 s`.',
      '`3 m/s^2` is acceleration `a`, which must multiply `25 kg` to yield force in newtons.',
    ],
    () => 25 * ((14 - 2) / 4) === 75),

  mk(3, 'GED3.3', 'GS5', 'foundational',
    'During a low-speed parking-lot bump, a `2,400 kg` delivery van strikes a stationary `1,200 kg` compact sedan. Compare the magnitude of the collision force the van exerts on the sedan (`F_VS`) to the force the sedan exerts back on the van (`F_SV`):',
    'F_VS and F_SV are strictly equal in magnitude (sedan experiences twice the acceleration)',
    [
      'F_VS is twice as large as F_SV because the van has twice the mass',
      'F_SV is zero because the compact sedan was stationary prior to impact',
      'F_VS is four times as large as F_SV due to mass squared',
    ],
    'By **Newton Third Law**, action-reaction contact forces between any two interacting bodies are **always equal in magnitude** and opposite in direction (`a = F / m` makes the `1,200 kg` sedan accelerate `2x` more!).',
    [
      'mass differences make *accelerations* unequal (`a = F/m`), never the interaction force pair!',
      'stationary objects still exert an equal-and-opposite normal reaction force upon impact.',
      'interaction force magnitudes match 1-to-1 regardless of mass ratio.',
    ],
    () => (2400 / 1200) === 2),

  mk(3, 'GED3.3', 'GS5', 'moderate',
    'Compare the **kinetic energy** (`KE = 0.5 * m * v^2`) of a `1,000 kg` car traveling at `15 m/s` versus the same `1,000 kg` car traveling at `30 m/s`:',
    'At 30 m/s, kinetic energy is 4 times larger (450,000 J vs 112,500 J)',
    [
      'At 30 m/s, kinetic energy is 2 times larger (225,000 J vs 112,500 J)',
      'Kinetic energy stays identical because car mass stays fixed at 1,000 kg',
      'At 30 m/s, kinetic energy is 8 times larger from cubing the speed ratio',
    ],
    'At `15 m/s`, `KE = 0.5 * 1000 * 225 = 112,500 J`; at `30 m/s`, `KE = 0.5 * 1000 * 900 = 450,000 J` (`450,000 / 112,500 = 4x` because velocity is squared!).',
    [
      '`2x` applies to linear momentum `p = mv`, whereas `KE` scales with `v^2` (`2^2 = 4x`).',
      'kinetic energy depends on both mass and the square of speed.',
      '`v` is squared (`2^2 = 4`), not cubed (`2^3 = 8`).',
    ],
    () => (0.5 * 1000 * (30 ** 2)) / (0.5 * 1000 * (15 ** 2)) === 4),

  mk(3, 'GED3.3', 'GS5', 'foundational',
    'A dockworker pushes a crate `8 meters` horizontally across a warehouse floor using a constant horizontal force of `150 N` in `5 seconds`. How much mechanical **work** (`J`) and **power** (`W`) did the dockworker deliver?',
    'Work = 1,200 J; Power = 240 W',
    [
      'Work = 240 J; Power = 1,200 W swapping the work and power formulas',
      'Work = 6,000 J; Power = 1,200 W multiplying force, distance, and time for work',
      'Work = 18.75 J; Power = 3.75 W dividing 150 N by 8 m instead of multiplying',
    ],
    'Multiply parallel force by displacement for mechanical work (`W = 150 N * 8 m = 1,200 J`), then divide total work by elapsed time for power (`P = 1,200 J / 5 s = 240 W`).',
    [
      'joules measure work (`F * d = 1,200 J`) and watts measure power (`W / t = 240 W`).',
      'work `W = F * d` does not multiply by time `t`.',
      'work multiplies force by displacement (`150 * 8`), not `F / d`.',
    ],
    () => (150 * 8 === 1200) && ((150 * 8) / 5 === 240)),

  mk(3, 'GED3.3', 'GS5', 'moderate',
    'On a frictionless skate ramp (`g = 9.8 m/s^2`), a `50 kg` skater starts from rest at the top of a `4.0 m` ledge. Neglecting air resistance, what is the skater **kinetic energy** right at the bottom (`h = 0 m`)?',
    '1,960 J',
    [
      '980 J from inserting an extra 0.5 into m * g * h at the top',
      '200 J from multiplying mass 50 kg by height 4.0 m without gravity 9.8',
      '0 J assuming potential energy vanishes without converting to motion',
    ],
    'By conservation of mechanical energy (`PE_top + 0 = 0 + KE_bottom`), `KE_bottom = m * g * h = 50 * 9.8 * 4.0 = 1,960 J`.',
    [
      '`PE = m * g * h` (`1,960 J`) has no `0.5` factor; `100%` of that `1,960 J` converts into `KE` at `h = 0`.',
      'gravitational potential energy requires multiplying mass (`kg`) by `g = 9.8 m/s^2` to get newtons.',
      'energy is conserved—losing `1,960 J` of height `PE` gains `1,960 J` of motion `KE`.',
    ],
    () => Math.abs(50 * 9.8 * 4.0 - 1960) < 1e-9),

  mk(3, 'GED3.3', 'GS5', 'moderate',
    'On a smooth ice rink, a `60 kg` hockey player skating east at `4.0 m/s` collides with and holds onto a stationary `20 kg` equipment sled. What is their combined speed immediately after coupling?',
    '3.0 m/s east',
    [
      '4.0 m/s east ignoring the added 20 kg mass of the sled',
      '12.0 m/s east dividing 240 by 20 kg instead of combined 80 kg',
      '2.0 m/s east assuming speed always halves in every collision',
    ],
    'By conservation of linear momentum (`p_initial = p_final`): `(60 * 4.0) + (20 * 0) = (60 + 20) * v_f -> 240 = 80 * v_f -> v_f = 3.0 m/s` east.',
    [
      'adding `20 kg` of stationary mass slows the combined `80 kg` system below `4.0 m/s`.',
      'both the `60 kg` skater and `20 kg` sled move together (`m_total = 80 kg`, not `20 kg`).',
      'speed halves only when colliding with an *equal* stationary mass (`60 kg + 60 kg`).',
    ],
    () => (60 * 4.0) / (60 + 20) === 3.0),

  mk(3, 'GED3.3', 'GS5', 'foundational',
    'A marine sonar transducer emits an acoustic wave of frequency `2,500 Hz` that travels through seawater at `1,500 m/s`. What is the **wavelength** (`lambda`) of this sound wave?',
    '0.60 meters',
    [
      '1.67 meters from dividing frequency 2,500 by wave speed 1,500',
      '3,750,000 meters from multiplying wave speed by frequency',
      '1,000 meters from subtracting 1,500 from 2,500',
    ],
    'Rearranging the universal wave speed equation `v = f * lambda` isolates wavelength `lambda = v / f`: dividing `1,500 m/s` by `2,500 Hz` yields `0.60 meters` per cycle.',
    [
      '`f / v = 1.67` gives inverse waves per meter rather than meters per wave (`v / f`).',
      '`v = f * lambda` divides `v` by `f`, never multiplies.',
      'Hz (`1/s`) and `m/s` cannot be subtracted.',
    ],
    () => 1500 / 2500 === 0.6),

  mk(3, 'GED3.3', 'GS5', 'foundational',
    'Across the electromagnetic spectrum in vacuum (where all waves travel at `c = 3.0 * 10^8 m/s`), which sequence orders waves from **lowest photon energy / longest wavelength** to **highest photon energy / shortest wavelength**?',
    'Radio -> Microwave -> Infrared -> Visible -> Ultraviolet -> X-ray -> Gamma ray',
    [
      'Gamma ray -> X-ray -> Ultraviolet -> Visible -> Infrared -> Microwave -> Radio',
      'Visible -> Radio -> Infrared -> Ultraviolet -> Microwave -> X-ray -> Gamma ray',
      'Ultraviolet -> Infrared -> Radio -> Visible -> Microwave -> Gamma ray -> X-ray',
    ],
    'Electromagnetic frequency and photon energy rise steadily from long-wavelength **Radio** through Microwave, Infrared, Visible (`Red->Violet`), UV, and X-rays up to short-wavelength **Gamma rays**.',
    [
      'this lists the spectrum backward from highest energy (`Gamma`) down to lowest (`Radio`).',
      'Visible light sits between Infrared and Ultraviolet, not below Radio.',
      'this scrambles wavelength and frequency order.',
    ]),

  mk(3, 'GED3.3', 'GS5', 'moderate',
    'A `12-volt` automotive battery powers a defroster heating element having `4.0 ohms` of electrical resistance. Using Ohm Law (`V = I * R`) and `P = V * I`, what current flows and how much power is dissipated?',
    'Current = 3.0 A; Power = 36 W',
    [
      'Current = 48.0 A; Power = 576 W multiplying 12 V by 4 ohms for current',
      'Current = 0.33 A; Power = 4 W dividing 4 ohms by 12 V',
      'Current = 3.0 A; Power = 12 W forgetting to multiply 12 V by 3.0 A',
    ],
    'Current `I = V / R = 12 V / 4.0 ohms = 3.0 A`; electrical power `P = V * I = 12 V * 3.0 A = 36 W` (check: `I^2 * R = 9 * 4 = 36 W`).',
    [
      'Ohm Law solves `I = V / R` (`12 / 4 = 3 A`), not `V * R`.',
      '`R / V = 0.33` inverts `I = V / R`.',
      'power `P = V * I = 12 * 3 = 36 W`, not `12 W`.',
    ],
    () => (12 / 4 === 3) && (12 * (12 / 4) === 36)),

  mk(3, 'GED3.3', 'GS5', 'foundational',
    'A cargo parachute crate falls straight downward through the air at a **constant terminal velocity of `8 m/s`**. What is the **net vertical force** acting on the crate during this steady descent?',
    '0 N (upward air drag exactly balances downward gravitational weight)',
    [
      'Equal to its downward weight `m * g` because it is moving downward',
      'Pointing upward because the parachute is open above the crate',
      'Increasing every second by `8 N` as long as the crate descends',
    ],
    'Constant velocity (`8 m/s` steady -> `acceleration a = 0 m/s^2`) means **net force `F_net = m * 0 = 0 N`** by Newton First and Second Laws (`F_drag = F_gravity`).',
    [
      'if net force equaled downward `m*g`, the crate would still be accelerating at `9.8 m/s^2`!',
      'a net upward force would decelerate/slow the crate rather than holding steady `8 m/s`.',
      'steady speed means zero acceleration and constant `0 N` net force.',
    ],
    () => 8 - 8 === 0),

  mk(3, 'GED3.3', 'GS5', 'moderate',
    'Contrast the three modes of thermal heat transfer when boiling soup on a campfire: (1) heat traveling up the solid metal ladle handle, (2) hot broth circulating upward inside the pot, and (3) infrared warmth felt beside the flames:',
    '(1) Conduction, (2) Convection, (3) Radiation',
    [
      '(1) Convection, (2) Conduction, (3) Evaporation',
      '(1) Radiation, (2) Conduction, (3) Convection',
      '(1) Conduction, (2) Radiation, (3) Convection',
    ],
    'Direct particle-to-particle collisions through a solid metal spoon = **conduction**; bulk density-driven fluid currents in liquid/air = **convection**; electromagnetic infrared waves needing no medium = **radiation**.',
    [
      'solids cannot flow in bulk convection currents; ladle handles heat via conduction.',
      'infrared waves from fire are radiation, while metal spoon heating is conduction.',
      'circulating broth currents are fluid convection, while infrared heat across air/vacuum is radiation.',
    ]),

  mk(3, 'GED3.3', 'GS5', 'moderate',
    'Why are household `120 V` wall outlets wired in **parallel** rather than in **series**?',
    'Parallel branches give every appliance full 120 V independently so unplugging one lamp never shuts off the room',
    [
      'Series wiring supplies 120 V to every outlet even when three bulbs burn out',
      'Parallel wiring blocks all electric current until every wall outlet has a plug inserted',
      'Series circuits decrease total resistance whenever extra appliances are added',
    ],
    'In a **parallel circuit**, each branch connects directly across the `120 V` source and operates independently; in a **series circuit**, opening any single switch or bulb breaks the single loop for every device!',
    [
      'one open/burned bulb in a series loop cuts current to `0 A` everywhere in the loop.',
      'that describes a *series* loop requiring all switches closed, opposite of parallel outlets.',
      'adding resistors in *series* increases `R_total = R1 + R2 + ...`.',
    ]),

  mk(3, 'GED3.3', 'GS5', 'challenging',
    'A crane lifts a `400 kg` steel beam vertically `15 meters` at constant speed (`g = 9.8 m/s^2`). If the electric hoist motor consumes `75,000 J` of electrical energy during the lift, what is the mechanical **efficiency** (`W_out / E_in * 100%`) of the hoist?',
    '78.4%',
    [
      '8.0% from omitting gravity 9.8 when computing gravitational work (`6,000 / 75,000`)',
      '127.6% from inverting `E_in / W_out` above the 100% thermodynamic ceiling',
      '100.0% assuming zero heat or friction loss occurs inside electric hoist gears',
    ],
    'Useful lifting work `W_out = m * g * h = 400 * 9.8 * 15 = 58,800 J`; efficiency `= (58,800 / 75,000) * 100% = 78.4%` (`16,200 J` dissipated as motor/gear heat).',
    [
      'weight force requires `m * g = 400 * 9.8 = 3,920 N`, not `400 N`.',
      'by conservation of energy, real machine efficiency can never exceed `100%` (`W_out <= E_in`).',
      '`75,000 J` input exceeded `58,800 J` useful output due to thermal and frictional losses.',
    ],
    () => Math.abs(((400 * 9.8 * 15) / 75000) * 100 - 78.4) < 1e-9),

  mk(3, 'GED3.3', 'GS5', 'moderate',
    'An ambulance approaches a pedestrian standing on a sidewalk with its `800 Hz` siren blaring, then speeds away past the pedestrian. According to the **Doppler effect**, what pitch change does the pedestrian hear?',
    'Higher than 800 Hz while approaching, then lower than 800 Hz after passing',
    [
      'Lower than 800 Hz while approaching, then higher than 800 Hz after passing',
      'Constant 800 Hz pitch while only sound wave speed in air doubles',
      'Complete silence until the ambulance comes to a full stop',
    ],
    'Motion toward the listener compresses wavefronts together (shorter `lambda` -> **higher frequency/pitch `> 800 Hz`**), while motion away stretches wavefronts apart (**lower pitch `< 800 Hz`**; air sound speed stays constant!).',
    [
      'this reverses wavefront compression on approach and stretching on recession.',
      'wave speed in air depends on air temperature, while listener frequency shifts.',
      'sound waves propagate continuously at `~343 m/s` far faster than an ambulance.',
    ]),

  // --- GED3.4 Atomic Structure, Bonding, Conservation of Mass & pH (14) ---
  mk(3, 'GED3.4', 'GS5', 'foundational',
    'A neutral atom of **Potassium-39** (`atomic number = 19`, `mass number = 39`) contains how many protons, neutrons, and electrons?',
    '19 protons, 20 neutrons, and 19 electrons',
    [
      '19 protons, 39 neutrons, and 19 electrons confusing mass number with neutrons',
      '20 protons, 19 neutrons, and 20 electrons swapping protons and neutrons',
      '39 protons, 19 neutrons, and 20 electrons',
    ],
    'Atomic number `= 19` fixes `19` protons (and `19` electrons in a neutral atom); `Neutrons = Mass Number - Protons = 39 - 19 = 20`.',
    [
      '`39` is `Protons + Neutrons` combined, so neutrons equal `39 - 19 = 20`.',
      'changing protons to `20` changes the element from Potassium (`K`) to Calcium (`Ca`)!',
      'atomic number `19`—never mass number `39`—gives proton count.',
    ],
    () => 39 - 19 === 20),

  mk(3, 'GED3.4', 'GS5', 'foundational',
    'How do an **ionic bond** in sodium chloride (`NaCl`) and a **covalent bond** in methane (`CH4`) differ at the valence-electron level?',
    'Na transfers an electron to Cl (ionic), whereas C and H share electron pairs',
    [
      'Sodium and chlorine share four electron pairs, whereas carbon transfers protons to hydrogen',
      'Both NaCl and CH4 bond by fusing atomic nuclei together at room temperature',
      'Ionic bonds occur strictly between two nonmetals while covalent bonds require two metals',
    ],
    'Metal `Na` loses `1` valence electron to nonmetal `Cl` (electrostatic `Na+` / `Cl-` **ionic** attraction), whereas nonmetals `C` and `H` **share** four valence electron pairs (**covalent**).',
    [
      'chemical bonding involves valence *electrons* only—never proton transfer—and reverses `NaCl`/`CH4`.',
      'nuclear fusion occurs in stars at millions of degrees, never in chemical bonding.',
      'this reverses metal + nonmetal (ionic) and nonmetal + nonmetal (covalent).',
    ]),

  mk(3, 'GED3.4', 'GS5', 'foundational',
    'Balance the synthesis of ammonia (Haber process) using smallest whole-number coefficients: `_N2 + _H2 -> _NH3`.',
    '1 N2 + 3 H2 -> 2 NH3',
    [
      '1 N2 + 1 H2 -> 1 N2H2 altering the chemical formula of ammonia',
      '2 N2 + 3 H2 -> 2 NH3 leaving 4 nitrogens on the left vs 2 on the right',
      '1 N2 + 2 H2 -> 2 NH3 leaving 4 hydrogens on the left vs 6 on the right',
    ],
    '`1 N2` supplies `2 N` atoms -> `2 NH3` (`2 N` and `2 * 3 = 6 H` atoms); `3 H2` (`3 * 2 = 6 H` atoms) balances both elements cleanly (`1, 3, 2`).',
    [
      'changing subscripts (`NH3 -> N2H2`) invents a different chemical substance instead of balancing!',
      '`2 N2` has `4` nitrogen atoms while `2 NH3` has only `2`.',
      '`2 H2` provides `4` hydrogen atoms, short of the `6` hydrogens in `2 NH3`.',
    ],
    () => (1 * 2 === 2 * 1) && (3 * 2 === 2 * 3)),

  mk(3, 'GED3.4', 'GS5', 'moderate',
    'Inside a **sealed** glass flask sitting on a digital balance (`total initial mass = 185.0 g`), vinegar reacts with baking soda, inflating a balloon attached tightly over the flask neck with `CO2` gas. Ignoring tiny air buoyancy on the balloon, what happens to the total mass of the sealed system?',
    'Total system mass remains 185.0 g by Conservation of Mass',
    [
      'Total mass drops to 160.0 g because gases have zero mass',
      'Total mass rises to 210.0 g because chemical reactions create new matter',
      'Total mass doubles whenever a solid reactant dissolves into liquid',
    ],
    'Because the flask-and-balloon system is **closed**, zero atoms enter or escape—every `C`, `H`, `O`, and `Na` atom is conserved at `185.0 g` (note: in an *open* beaker, escaping `CO2` gas would lower the scale reading).',
    [
      '`CO2` gas consists of carbon and oxygen atoms (`44 g/mol`) possessing real mass.',
      'chemical reactions rearrange existing atoms without creating or destroying mass.',
      'dissolving and reacting rearrange molecules while conserving exact mass.',
    ],
    () => 185.0 === 185.0),

  mk(3, 'GED3.4', 'GS5', 'foundational',
    'Which of the following everyday processes is a **chemical change** (producing new substances with new bonds) rather than a **physical change**?',
    'Iron garden tools rusting in damp air to form iron(III) oxide (Fe2O3)',
    [
      'Crushing a block of ice and melting it into liquid water at 0 deg C',
      'Dissolving table sugar crystals into warm tea without caramelizing',
      'Boiling liquid rubbing alcohol into isopropyl vapor',
    ],
    'Rusting (`4Fe + 3O2 -> 2Fe2O3`) breaks `Fe` and `O=O` bonds to form a brand-new reddish compound (`Fe2O3`), whereas melting, dissolving, and boiling preserve original molecular formulas.',
    [
      'solid `H2O(s)` melting to `H2O(l)` is a reversible phase change.',
      'aqueous sucrose `C12H22O11(aq)` retains intact sugar molecules recoverable by evaporation.',
      'boiling liquid alcohol into gas is a physical phase transition.',
    ]),

  mk(3, 'GED3.4', 'GS5', 'moderate',
    'When solid ammonium nitrate (`NH4NO3`) dissolves in a first-aid instant cold pack, the pack temperature drops sharply from `22 deg C` to `3 deg C` as heat flows *in* from the injured ankle. How is this process classified thermally?',
    'Endothermic process absorbing thermal energy from its surroundings',
    [
      'Exothermic combustion releasing stored bond energy as heat',
      'Nuclear fission splitting nitrogen nuclei inside the plastic pouch',
      'Isothermal equilibrium transferring zero heat across the pouch wall',
    ],
    'A process that **absorbs** heat from its surroundings (`+delta H`), making the surroundings/pack feel cold (`22 -> 3 deg C`), is **endothermic** (whereas hand-warmers releasing heat are *exothermic*).',
    [
      'exothermic processes release heat and *raise* pack temperature (like `CaCl2` or iron hand-warmers).',
      'cold packs involve simple ionic dissolution in water, never nuclear fission.',
      'dropping `19 deg C` proves substantial heat transfer occurred, not isothermal `0` change.',
    ],
    () => 3 < 22),

  mk(3, 'GED3.4', 'GS5', 'moderate',
    'Rainwater sample A has **`pH 4.0`** and pristine stream sample B has **`pH 6.0`**. How do their acidities (`[H+]` hydrogen-ion concentrations) compare?',
    'Sample A is acidic and has 100 times the H+ concentration of Sample B',
    [
      'Sample A is basic and has 2 times the OH- concentration of Sample B',
      'Sample B is more acidic than Sample A because 6.0 is larger than 4.0',
      'Sample A has 20 times the H+ concentration of Sample B (`10 * 2`)',
    ],
    'Each `1-unit` step **down** the logarithmic `pH` scale (`< 7` = acidic) multiplies `[H+]` by `10x`: `pH 4.0` vs `pH 6.0` is `10^(6 - 4) = 10^2 = 100 times` more `[H+]`.',
    [
      'both `pH 4` and `pH 6` sit below `7` (acidic), and logarithmic steps multiply `10^2 = 100x`.',
      'lower `pH` numbers mean *higher* `[H+]` acidity!',
      'two logarithmic decades multiply `10 * 10 = 100x`, not `10 * 2 = 20x`.',
    ],
    () => 10 ** (6 - 4) === 100),

  mk(3, 'GED3.4', 'GS5', 'moderate',
    'A lab technician reacts marble chips (`CaCO3`) with hydrochloric acid (`HCl`). Which combination of changes will produce the **fastest** initial rate of `CO2` gas evolution?',
    'Powdered CaCO3, concentrated 2.0 M HCl, and warm 45 deg C temperature',
    [
      'One large solid chunk of CaCO3, dilute 0.1 M HCl, and chilled 5 deg C ice bath',
      'One large chunk of CaCO3, concentrated 2.0 M HCl, and chilled 5 deg C ice bath',
      'Powdered CaCO3, pure distilled water (0 M HCl), and warm 45 deg C temperature',
    ],
    'Collision theory shows reaction rate rises with **greater surface area** (powdered > chunk), **higher reactant concentration** (`2.0 M > 0.1 M`), and **higher temperature** (`45 deg C` increases kinetic energy & successful collisions).',
    [
      'low surface area, low molarity, and cold temperature minimize molecular collision frequency.',
      'a single chunk at `5 deg C` reacts far slower than powder at `45 deg C`.',
      'pure water (`0 M HCl`) lacks the acid reactant needed to react with `CaCO3`!',
    ],
    () => 2.0 > 0.1 && 45 > 5),

  mk(3, 'GED3.4', 'GS5', 'foundational',
    'Elements located in the same vertical **Group (column)** of the Periodic Table—such as Lithium (`Li`), Sodium (`Na`), and Potassium (`K`) in Group 1—exhibit strikingly similar chemical reactivity primarily because they share:',
    'The same number of outer-shell valence electrons (1 valence electron in Group 1)',
    [
      'The exact same atomic mass and neutron count in their nuclei',
      'The same number of occupied electron energy shells (periods)',
      'Complete noble-gas octets that prevent any chemical bonding',
    ],
    'Vertical **Groups** share identical **valence electron counts** (`Group 1 = 1` valence `e-`), which govern chemical bonding; horizontal **Periods** share occupied shell counts.',
    [
      'atomic mass rises sharply down a column (`Li ~7`, `Na ~23`, `K ~39`).',
      '`Li` (`Period 2`), `Na` (`Period 3`), and `K` (`Period 4`) have *different* shell counts.',
      'Group 18 noble gases—not reactive Group 1 alkali metals—have full valence octets.',
    ]),

  mk(3, 'GED3.4', 'GS5', 'moderate',
    'Looking at a solubility curve where `KNO3` solubility in `100 g` of water is `32 g` at `20 deg C` and `110 g` at `60 deg C`: if `90 g` of `KNO3` is dissolved completely in `100 g` of water at `60 deg C` and then cooled slowly to `20 deg C` until equilibrium returns, how much solid `KNO3` crystallizes out?',
    '58 g',
    [
      '32 g reporting the amount remaining dissolved at 20 deg C rather than precipitated',
      '20 g subtracting 90 g from the 60 deg C limit of 110 g',
      '78 g subtracting 32 g from the 110 g limit instead of from 90 g added',
    ],
    'At `20 deg C`, `100 g` of water holds at most `32 g` of dissolved `KNO3`; cooling a `90 g` solution precipitates `90 g - 32 g = 58 g` of solid crystals.',
    [
      '`32 g` stays *dissolved* in the `20 deg C` water, leaving `90 - 32 = 58 g` crystallized.',
      '`110 - 90 = 20 g` just shows the `60 deg C` solution started unsaturated.',
      'only `90 g`—not `110 g`—was originally dissolved in the beaker.',
    ],
    () => 90 - 32 === 58),

  mk(3, 'GED3.4', 'GS5', 'foundational',
    'How does adding a **catalyst** (such as platinum in a catalytic converter or catalase enzyme in cells) accelerate a chemical reaction?',
    'It lowers activation energy along a new pathway without being consumed',
    [
      'It increases the net enthalpy difference between reactants and products',
      'It raises the activation energy barrier so fewer molecules can react',
      'It burns up as an extra fuel reactant to heat the beaker by 200 deg C',
    ],
    'Catalysts lower the **activation energy (`E_a`)** barrier so a far larger fraction of colliding molecules cross the transition state at the same temperature, emerging regenerated at the end.',
    [
      'overall `delta H` (`E_products - E_reactants`) is a state function unchanged by catalysts.',
      'raising activation energy *slows* a reaction (an inhibitor), opposite of a catalyst.',
      'true catalysts are never permanently consumed as fuel.',
    ]),

  mk(3, 'GED3.4', 'GS5', 'moderate',
    'Carbon-12 (`6 protons, 6 neutrons`) and Carbon-14 (`6 protons, 8 neutrons`, used in radiocarbon dating) are classified as what?',
    'Isotopes of the same element (carbon)',
    [
      'Different chemical elements located two columns apart on the Periodic Table',
      'Oppositely charged ions (`C^2+` and `C^2-`) formed by electron transfer',
      'Allotropes having identical mass numbers of 12 atomic mass units',
    ],
    'Atoms with the **same atomic number (`6` protons = Carbon)** but **different neutron counts (`6` vs `8`)** and mass numbers (`12` vs `14`) are **isotopes**.',
    [
      'both have `6` protons, locking both firmly in Atomic Number `6` (`Carbon`).',
      'neutral `C-12` and `C-14` both have `6` electrons (`0` net charge), differing in nuclear neutrons.',
      'allotropes (diamond vs graphite) are structural bonding forms, whereas `12` vs `14` are nuclear isotopes.',
    ],
    () => (6 + 6 === 12) && (6 + 8 === 14)),

  mk(3, 'GED3.4', 'GS5', 'challenging',
    'Given atomic masses `C = 12 g/mol` and `O = 16 g/mol`, when `24 grams` of pure carbon (`2 moles C`) undergo complete combustion (`C + O2 -> CO2`) with excess oxygen, how many grams of `CO2` (`44 g/mol`) are produced?',
    '88 grams',
    [
      '44 grams forgetting that 24 g of carbon equals 2.0 moles rather than 1.0 mole',
      '56 grams from adding `24 g C + 32 g O2` (1 mole O2 instead of 2 moles O2)',
      '28 grams forming carbon monoxide CO instead of complete combustion CO2',
    ],
    '`24 g C / (12 g/mol) = 2.0 mol C`; 1:1 stoichiometry produces `2.0 mol CO2`, and `2.0 mol * 44 g/mol = 88 grams` (`24 g C + 64 g O2 = 88 g CO2`).',
    [
      '`44 g` comes from `1 mol` (`12 g`) of carbon; `24 g` (`2 mol`) yields `2 * 44 = 88 g`.',
      '`2 mol C` reacts with `2 mol O2` (`64 g`), not `1 mol O2` (`32 g`).',
      'complete combustion in excess oxygen forms `CO2` (`44 g/mol`), not `1 mol CO` (`28 g`).',
    ],
    () => (24 / 12) * (12 + 2 * 16) === 88),

  mk(3, 'GED3.4', 'GS5', 'foundational',
    'In a pitcher of saline mouthwash made by stirring `9 grams` of sodium chloride (`NaCl`) into `991 grams` of warm purified water (`H2O`), identify the **solute**, the **solvent**, and the **mass percent** concentration:',
    'Solute = NaCl; Solvent = H2O; Concentration = 0.9%',
    [
      'Solute = H2O; Solvent = NaCl; Concentration = 0.91%',
      'Solute = NaCl; Solvent = H2O; Concentration = 9.0%',
      'Solute = NaCl; Solvent = H2O; Concentration = 0.909% dividing by 991 g only',
    ],
    'Minor dissolved substance `= NaCl` (**solute**), major dissolving liquid `= H2O` (**solvent**), and mass percent `= 9 g / (9 + 991) g * 100% = 9 / 1,000 * 100% = 0.9%`.',
    [
      'water (`991 g`) is the solvent and `NaCl` (`9 g`) is the solute.',
      '`9 / 1,000` equals `0.009 = 0.9%`, whereas `9.0%` would require `90 g` in `1,000 g`.',
      'mass percent divides solute mass by **total solution mass** (`9 + 991 = 1,000 g`), not solvent alone.',
    ],
    () => Math.abs((9 / (9 + 991)) * 100 - 0.9) < 1e-9),

  // --- GED3.5 Plate Tectonics, Climate, Biogeochemical Cycles, Space & Experimental Design (14) ---
  mk(3, 'GED3.5', 'GS5', 'foundational',
    'A botanist tests whether blue LED wavelengths increase basil leaf mass compared with full-spectrum white LEDs. Four trays of 25 basil seedlings receive identical water, soil, fertilizer, and `22 deg C` air; two trays sit under blue LEDs and two sit under white LEDs at equal wattage for 30 days. What are the **independent** and **dependent** variables?',
    'Independent = LED light wavelength (blue vs white); Dependent = basil leaf mass after 30 days',
    [
      'Independent = basil leaf mass; Dependent = LED light wavelength',
      'Independent = 22 deg C air temperature; Dependent = daily water volume',
      'Independent = number of seedlings (25); Dependent = fertilizer brand',
    ],
    'The researcher deliberately varies **LED wavelength** (**independent variable**) and measures resulting **basil leaf mass** (**dependent variable**), while water, soil, fertilizer, and `22 deg C` are **constants**.',
    [
      'this reverses manipulated cause (`LED color`) and measured effect (`leaf mass`).',
      'temperature (`22 deg C`) and water were held constant across all four trays.',
      'seedling count (`25`) and fertilizer were standardized constants, not tested variables.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'foundational',
    'In a clinical sleep trial, `150` insomnia volunteers receive a `3 mg` melatonin tablet nightly and `150` matched volunteers receive an identical-looking sugar pill containing `0 mg` melatonin. Both groups avoid caffeine after noon and wear wrist sleep trackers. What role does the `0 mg` sugar-pill group serve?',
    'Placebo control group isolating the biochemical effect of melatonin from expectation bias',
    [
      'Dependent variable measuring how many hours volunteers slept nightly',
      'Confounding error that invalidates the melatonin group wrist-tracker data',
      'Independent variable testing caffeine metabolism in healthy athletes',
    ],
    'A **placebo control group** experiences identical pill-taking expectations and study conditions without the active ingredient, proving whether sleep gains exceed the placebo effect.',
    [
      'hours slept (`tracker output`) is the dependent variable, not the `0 mg` group.',
      'matched placebo controls *strengthen* internal validity rather than confounding it!',
      'both groups avoided afternoon caffeine equally as a controlled constant.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'moderate',
    'Why does the Northern Hemisphere experience **summer in July** and **winter in January**?',
    'Earth 23.5-degree axial tilt gives the north steeper sunlight and longer July days',
    [
      'Earth elliptical orbit brings the planet millions of miles closer to the Sun every July',
      'Solar nuclear fusion output increases by 40% every July and dims every January',
      'Ocean currents reverse direction every six months to warm northern continents',
    ],
    'Earth **`23.5 deg` axial tilt** concentrates solar radiation per square meter (higher sun angle + longer daylight hours) on the Northern Hemisphere in June–August (Earth is actually *closest* to the Sun in early January, when the Southern Hemisphere has summer!).',
    [
      'if Earth-Sun distance caused seasons, Northern and Southern Hemispheres would have summer at the *same* time!',
      'solar luminosity varies by `< 0.1%` over an 11-year sunspot cycle, not `40%` semiannually.',
      'major ocean gyres are driven by trade winds and Coriolis rotation rather than flipping semiannually.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'foundational',
    'At which type of tectonic plate boundary does dense oceanic crust sink beneath continental crust (**subduction**), forming deep ocean trenches and coastal volcanic mountain arcs like the Andes and Cascades?',
    'Convergent ocean-continent boundary',
    [
      'Divergent mid-ocean ridge boundary where magma spreads plates apart',
      'Transform strike-slip boundary where plates grind horizontally without magma',
      'Intraplate passive continental shelf far from any plate margin',
    ],
    'At a **convergent** boundary, denser basaltic oceanic lithosphere subducts beneath buoyant granitic continental crust, creating a trench and flux-melting magma into a volcanic arc.',
    [
      'divergent ridges (Mid-Atlantic Ridge) pull apart to create *new* oceanic crust without trenches.',
      'transform faults (San Andreas) slide laterally, generating shallow earthquakes without subduction volcanoes.',
      'passive margins lack active plate collisions, trenches, and volcanic arcs.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'moderate',
    'How do **weather** and **climate** differ in atmospheric science?',
    'Weather tracks short-term daily conditions; climate tracks 30-year regional averages',
    [
      'Weather measures temperature only, whereas climate measures barometric pressure only',
      'One unusually snowy Tuesday in Atlanta disproves thirty-year regional warming trends',
      'Climate changes hourly with passing cold fronts while weather stays fixed for centuries',
    ],
    'A single afternoon thunderstorm or cold snap is **weather**, whereas 30-year statistical distributions of temperature, precipitation, and extremes define **climate**.',
    [
      'both weather and climate track temperature, precipitation, wind, humidity, and pressure.',
      'confusing one cold day with multi-decade climate averages is the classic weather-vs-climate error.',
      'this reverses short-term weather fronts and multi-decade climate patterns.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'moderate',
    'How does large-scale burning of coal, oil, and natural gas combined with tropical deforestation alter the global **carbon cycle**?',
    'It adds fossil carbon to air while cutting forest CO2 sinks, trapping more heat',
    [
      'It permanently destroys carbon atoms so Earth total carbon mass shrinks each year',
      'It blocks shortwave visible sunlight from entering Earth upper stratosphere',
      'It converts atmospheric nitrogen (78%) into ozone that cools the troposphere',
    ],
    'Fossil-fuel combustion oxidizes buried hydrocarbons into atmospheric `CO2` faster than oceans and diminished forests absorb it, trapping outgoing **longwave infrared** heat.',
    [
      'by conservation of matter, carbon atoms move between reservoirs without being destroyed.',
      'greenhouse `CO2` transmits incoming visible sunlight while absorbing *outgoing infrared* radiation!',
      '`CO2` and `CH4`—not bulk `N2`—drive greenhouse warming.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'moderate',
    'An engineer hypothesizes that adding `2%` graphene flakes doubles concrete compressive strength. Across `30` test cylinders, `2%` graphene cylinders average `44 MPa` (`+/- 1 MPa`) versus `41 MPa` (`+/- 1 MPa`) for standard control concrete (`+7.3%` gain, not `100%`). Under the scientific method, what should the engineer conclude?',
    'Revise the original doubling hypothesis to reflect the modest ~7% strength gain observed under tested conditions',
    [
      'Discard the 27 cylinders below 82 MPa so the remaining report appears to confirm doubling',
      'Declare that graphene weakened concrete below the 41 MPa control baseline',
      'Keep the original doubling claim unchanged because hypotheses outrank experimental data',
    ],
    'Empirical measurements (`44 MPa` vs `41 MPa`) outrank initial predictions: the data refute *doubling* (`82 MPa`) while supporting a revised, narrower hypothesis of a `~7.3%` strength increase.',
    [
      'cherry-picking or deleting valid trials to fit a preconception is scientific fraud.',
      '`44 MPa` exceeded the `41 MPa` control rather than weakening it.',
      'when reproducible data contradict a hypothesis, the hypothesis must be revised or rejected.',
    ],
    () => Math.round(((44 - 41) / 41) * 1000) / 10 === 7.3),

  mk(3, 'GED3.5', 'GS5', 'foundational',
    'Trace how **metamorphic** rock forms from pre-existing sedimentary shale deep beneath a mountain belt, and how it differs from **igneous** rock:',
    'Heat and pressure recrystallize solid shale; melting into magma forms igneous rock',
    [
      'Rainwater erosion compacts loose sand at the surface directly into metamorphic marble',
      'Metamorphic rock cools from surface lava flows while igneous rock forms from compressed seashells',
      'Once an igneous granite forms, it can never weather into sediment or metamorphose',
    ],
    'Solid-state heat and pressure produce **metamorphic** rock (shale -> slate/schist); melting into magma/lava and solidifying forms **igneous** rock; weathering/compaction/cementation forms **sedimentary** rock.',
    [
      'surface compaction/cementation of sand forms *sedimentary* sandstone, not metamorphic rock.',
      'cooling lava forms extrusive *igneous* basalt, and compressed shells form *sedimentary* limestone.',
      'the rock cycle is bidirectional—any rock type can transform into any other over geologic time.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'moderate',
    'Why do coastal regions experience **two high tides and two low tides** roughly every `24 hours 50 minutes`?',
    'Moon and Sun gravity create dual tidal bulges as rotating coastlines pass through',
    [
      'Prevailing trade winds blow ocean water east for 6 hours and west for 6 hours',
      'Submarine mid-ocean volcanoes erupt water every 12 hours on a thermal timer',
      'Earth magnetic poles pull saltwater iron ions toward the equator twice daily',
    ],
    'Differential **gravitational attraction** primarily from the **Moon** (modulated by the Sun during spring and neap tides) produces near-side and far-side tidal bulges as Earth rotates.',
    [
      'winds generate surface waves and gyres, whereas the `24h 50m` lunar cycle proves gravitational tides.',
      'hydrothermal vents do not drive global semidiurnal tides.',
      'water is non-ferromagnetic; gravity—not geomagnetism—drives ocean tides.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'challenging',
    'Ice-core bubbles drilled from `3,000 meters` deep in Antarctica show atmospheric `CO2` and temperature tracking tightly across `800,000` years, rising from `~180–280 ppm` pre-industrially to **`420+ ppm`** today. Why do paleoclimatologists drill deep polar ice cores?',
    'Layered ice traps ancient air bubbles and isotope temperature records over time',
    [
      'Antarctic ice cores contain living dinosaurs preserved from 800,000 years ago',
      'Deeper ice layers formed more recently than shallow surface snow layers',
      'Polar ice absorbs all global CO2 so equatorial air contains zero carbon dioxide',
    ],
    'By **superposition**, deeper ice layers are older (`up to 800,000+ yr`), physically sealing genuine ancient air bubbles (`CO2`, `CH4`) alongside `O-18/H-2` isotopic temperature records.',
    [
      'non-avian dinosaurs went extinct `66 million` years ago, and no living animals survive inside glacial ice.',
      'under superposition, shallow surface snow is youngest and deepest ice is oldest!',
      'tropospheric `CO2` mixes globally (`~420+ ppm` worldwide).',
    ],
    () => 420 > 280),

  mk(3, 'GED3.5', 'GS5', 'foundational',
    'Which sequence orders these astronomical structures accurately from **smallest** to **largest** spatial scale?',
    'Earth -> Solar System -> Milky Way Galaxy -> Observable Universe',
    [
      'Solar System -> Milky Way Galaxy -> Earth -> Observable Universe',
      'Milky Way Galaxy -> Solar System -> Observable Universe -> Earth',
      'Earth -> Milky Way Galaxy -> Solar System -> Observable Universe',
    ],
    'Planet **Earth** orbits one star inside our **Solar System**, which is one of hundreds of billions of star systems inside the **Milky Way Galaxy**, among trillions of galaxies in the **Universe**.',
    [
      'Earth is a single planet inside the Solar System, far smaller than a galaxy.',
      'the Milky Way Galaxy is vastly larger than our single Solar System.',
      'this swaps our single-star Solar System and the 100,000-light-year Milky Way Galaxy.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'moderate',
    'Five trials measuring the boiling point of a mystery liquid on Lab Thermometer A yield `78.1, 78.2, 78.1, 78.2, and 78.1 deg C`, yet pure ethanol reference calibration shows Thermometer A reads **`4.0 deg C` too low** (true boiling point `= 82.1 deg C`). How are Thermometer A measurements described?',
    'High precision (repeatable) but low accuracy (4.0 deg C offset)',
    [
      'High accuracy and low precision due to wide random scatter',
      'Both high accuracy and high precision matching 82.1 deg C',
      'Random human blunders with zero systematic calibration bias',
    ],
    '**Precision** measures repeatability/tight clustering (`78.1–78.2 deg C`), while **accuracy** measures closeness to the true reference value (`82.1 deg C`—off by systematic `-4.0 deg C` bias).',
    [
      'spread is only `0.1 deg C` (high precision), while missing `82.1` by `4.0 deg C` is low accuracy.',
      '`78.15 deg C` misses the true `82.1 deg C` value by `4 deg C`.',
      'a consistent `-4.0 deg C` shift across every tight reading is classic *systematic calibration error*.',
    ],
    () => Math.abs(82.1 - 78.1) === 4.0),

  mk(3, 'GED3.5', 'GS5', 'moderate',
    'In the hydrologic (**water**) cycle, what are the roles of **transpiration** and **condensation**?',
    'Transpiration vents vapor from leaves; condensation cools vapor into cloud droplets',
    [
      'Transpiration freezes groundwater into glaciers; condensation boils ocean water into steam',
      'Transpiration rains liquid water onto soil; condensation pumps groundwater into aquifers',
      'Both transpiration and condensation convert water molecules into hydrogen and oxygen gas',
    ],
    'Plants draw soil water through xylem and evaporate it out leaf stomata (**transpiration**); rising moist air cools past its dew point so vapor forms liquid cloud droplets (**condensation**).',
    [
      'boiling/evaporation turns liquid to gas, whereas condensation turns gas *back to liquid*.',
      'rain is *precipitation* and aquifer entry is *infiltration/percolation*.',
      'hydrologic phase changes are physical (`H2O` stays `H2O`), never electrolysis.',
    ]),

  mk(3, 'GED3.5', 'GS5', 'challenging',
    'Why do pharmaceutical trials use a **double-blind** protocol alongside random assignment of `2,000` participants?',
    'Blinding both patients and clinicians blocks placebo and observer-scoring bias',
    [
      'Double-blind means participants wear eye masks twice daily while taking medication',
      'Only participants know who got the active drug while doctors guess afterward',
      'Random assignment of 2,000 people guarantees every participant is identical in age and weight',
    ],
    'In a **double-blind** randomized trial, *neither* subjects *nor* clinicians assessing symptoms know who received active drug vs placebo until codes are unblinded, blocking subjective bias on both sides.',
    [
      '"blind" refers to concealing treatment-group allocation, not physical blindfolds.',
      'if participants know they got the active drug, it is *unblinded* (open-label)!',
      'randomization balances baseline traits *on average across groups*, not making individuals identical.',
    ]),

  // =========================================================================
  // SUBJECT 4: SOCIAL STUDIES (65 items: 13 per topic)
  // =========================================================================

  // --- GED4.1 U.S. Constitution, Separation of Powers, Checks, Federalism & Rights (13) ---
  mk(4, 'GED4.1', 'GS6', 'foundational',
    'Congress passes an infrastructure bill by simple majorities, the President vetoes it, and two weeks later both the House and Senate vote **`2/3` in favor** to enact the law over the veto. Which constitutional principle is illustrated?',
    'Checks and balances between the Legislative and Executive branches',
    [
      'Judicial review exercised by the nine U.S. Supreme Court justices',
      'Tenth Amendment reservation of highway powers exclusively to towns',
      'Unrestricted executive supremacy overriding congressional statutes',
    ],
    'Article I Section 7 balances the President **veto** check against Congress **`2/3` bicameral override** check so neither branch holds unchecked legislative monopoly.',
    [
      'neither federal courts nor judicial review participated in the veto override.',
      'interstate federal appropriations are an Article I congressional power, not a town monopoly.',
      'the successful `2/3` override proves executive power is constitutionally limited, not supreme.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'foundational',
    'Under U.S. **federalism**, classify these three governmental powers: (1) coining currency and negotiating foreign treaties, (2) levying income taxes and maintaining courts, and (3) issuing driver licenses and operating K–12 public school districts:',
    '(1) Enumerated federal, (2) Concurrent shared, (3) Reserved state (10th Amendment)',
    [
      '(1) Reserved state, (2) Enumerated federal, (3) Concurrent shared',
      '(1) Concurrent shared, (2) Reserved state, (3) Enumerated federal',
      'All three are exclusive federal powers under the Supremacy Clause',
    ],
    'Article I grants currency/treaties exclusively to the **federal** government (and bars states); **both** federal and state governments tax (**concurrent**); the **10th Amendment** reserves schools/licensing to **states**.',
    [
      'Article I Section 10 explicitly forbids states from coining money or entering foreign treaties!',
      'states cannot negotiate foreign treaties, and Congress does not run local school boards.',
      'the Supremacy Clause resolves federal-state conflicts within federal authority without abolishing 10th Amendment state powers.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'foundational',
    'Why did the Framers structure the U.S. Congress as a **bicameral** legislature under the **Great (Connecticut) Compromise** of 1787?',
    'To balance population-based representation in the House with equal two-per-state representation in the Senate',
    [
      'To give the House sole control over treaties and the Senate sole control over local police',
      'To let large states appoint federal judges while small states elect the President alone',
      'To create one chamber for lifetime aristocrats and one chamber for Supreme Court clerks',
    ],
    'Resolving the deadlock between the Virginia Plan (population) and New Jersey Plan (state equality), Article I apportions the **House (`435`)** by population and gives every state **`2` Senators (`100`)**.',
    [
      'the *Senate*—not the House—ratifies treaties, and local policing is a state/municipal power.',
      'the President nominates judges (confirmed by the full Senate) and all states vote in the Electoral College.',
      'Article I prohibits titles of nobility and requires periodic elections for both chambers.',
    ],
    () => 50 * 2 === 100),

  mk(4, 'GED4.1', 'GS6', 'moderate',
    'Police officers wish to search a locked residential garage for stolen tools when no emergency is occurring and the homeowner refuses consent. Under the **Fourth Amendment**, what must officers generally obtain first?',
    'A judicially signed warrant supported by probable cause and describing the place and items',
    [
      'A verbal permission slip from a neighbor living across the street',
      'A majority vote of the city council suspending the Bill of Rights',
      'Proof beyond a reasonable doubt presented to a twelve-person trial jury',
    ],
    'The **Fourth Amendment** protects against unreasonable searches and seizures by requiring a neutral judge warrant backed by **probable cause** particularly describing the premises and items sought.',
    [
      'a neighbor across the street lacks legal authority to waive a homeowner Fourth Amendment privacy.',
      'city councils cannot suspend constitutional Bill of Rights protections.',
      '`"beyond a reasonable doubt"` is the criminal *conviction* standard at trial (5th/6th), higher than *probable cause* for a search warrant.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'moderate',
    'Which pair of **First Amendment** clauses protects Americans both from government establishment of an official national church AND from government bans on peaceful religious worship?',
    'The Establishment Clause and the Free Exercise Clause',
    [
      'The Necessary and Proper Clause and the Commerce Clause',
      'The Takings Clause and the Double Jeopardy Clause',
      'The Full Faith and Credit Clause and the Extradition Clause',
    ],
    'The opening words of the First Amendment bar laws *"respecting an establishment of religion"* (**Establishment Clause**) *"or prohibiting the free exercise thereof"* (**Free Exercise Clause**).',
    [
      'Article I Section 8 Elastic and Commerce Clauses define congressional legislative powers.',
      'Takings (eminent domain) and Double Jeopardy sit inside the **Fifth Amendment**.',
      'Full Faith and Credit and Extradition govern interstate relations in **Article IV**.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'moderate',
    'Contrast the constitutional roles of the **House of Representatives** and the **Senate** during a federal **impeachment** proceeding:',
    'The House impeaches by simple majority; the Senate convicts by 2/3 supermajority',
    [
      'The Senate impeaches by simple majority; the Supreme Court convicts by a 5-4 vote',
      'The President impeaches members of Congress; state governors hold the removal trial',
      'Both chambers vote together in one joint session requiring unanimous approval',
    ],
    'Article I grants the **House** sole power of impeachment (formal charges, `> 50%` vote) and grants the **Senate** sole power to try impeachments, requiring **`2/3` (`67` of `100` if all present)** to convict and remove.',
    [
      'the House—not the Senate—impeaches, and the Senate—not the Supreme Court—renders the verdict.',
      'the Executive branch cannot impeach legislators.',
      'each chamber acts separately under distinct majority (`House`) vs `2/3` (`Senate`) thresholds.',
    ],
    () => Math.ceil(100 * (2 / 3)) === 67),

  mk(4, 'GED4.1', 'GS6', 'foundational',
    'What fundamental democratic principle is expressed in the opening words of the U.S. Constitution Preamble, **"We the People of the United States..."**?',
    'Popular sovereignty — legitimate governmental authority derives from the consent of the governed',
    [
      'Divine right of hereditary monarchs to rule without legislative oversight',
      'Confederal sovereignty allowing any county to nullify federal treaties at will',
      'Unitary centralization abolishing all fifty state governments permanently',
    ],
    '**Popular sovereignty** grounds all constitutional power in the citizenry ("We the People"), echoing the Declaration of Independence principle of *consent of the governed*.',
    [
      'the Constitution explicitly repudiated hereditary monarchy.',
      'Article VI makes federal treaties and constitutional laws the supreme law of the land.',
      'constitutional federalism preserves state governments alongside the national union.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'moderate',
    'Match the three **Reconstruction Amendments** (`13th, 14th, and 15th`) to their landmark constitutional provisions:',
    '13th ended slavery; 14th set citizenship & equal protection; 15th barred race vote bans',
    [
      '13th granted women suffrage; 14th created the income tax; 15th lowered voting age to 18',
      '13th banned poll taxes; 14th limited presidents to two terms; 15th repealed Prohibition',
      '13th guaranteed jury trials; 14th protected gun ownership; 15th abolished slavery',
    ],
    'Ratified 1865–1870 after the Civil War: **13th** ended slavery, **14th** defined national citizenship and bound states to Due Process + Equal Protection, and **15th** prohibited race-based voting denial.',
    [
      'women suffrage = **19th** (1920), federal income tax = **16th** (1913), voting age `18` = **26th** (1971).',
      'poll-tax ban = **24th**, two-term limit = **22nd**, Prohibition repeal = **21st**.',
      'civil/criminal juries = **6th/7th**, arms = **2nd**, and abolition = **13th**.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'foundational',
    'Which three constitutional amendments expanded the **right to vote** by prohibiting denial based on **sex (women suffrage)**, abolishing **federal poll taxes**, and lowering the national voting age to **`18`**?',
    '19th Amendment, 24th Amendment, and 26th Amendment',
    [
      '16th Amendment, 18th Amendment, and 21st Amendment',
      '1st Amendment, 4th Amendment, and 8th Amendment',
      '11th Amendment, 12th Amendment, and 25th Amendment',
    ],
    'Suffrage milestones: **19th** (1920, sex), **24th** (1964, abolished poll taxes in federal elections), and **26th** (1971, age `18` during the Vietnam era).',
    [
      '`16th` = income tax, `18th` = Prohibition, `21st` = repeal of Prohibition.',
      '`1st/4th/8th` protect expression, search/seizure privacy, and against cruel punishment.',
      '`11th/12th/25th` address state sovereign immunity, Electoral College ballots, and presidential succession.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'moderate',
    'If a state legislature passes a statute that directly contradicts a valid federal environmental law enacted under Congress constitutional Commerce power, which clause resolves the conflict?',
    'Article VI Supremacy Clause — valid federal law preempts conflicting state law',
    [
      'Third Amendment Quartering Clause',
      'Article I Bill of Attainder Clause giving state laws priority over Congress',
      'Seventh Amendment Civil Jury Clause letting governors veto federal statutes',
    ],
    'Under the **Article VI Supremacy Clause**, the U.S. Constitution, federal laws made pursuant to it, and treaties constitute *"the supreme Law of the Land,"* preempting conflicting state laws.',
    [
      'the Third Amendment restricts peacetime quartering of soldiers in private homes.',
      'both federal and state governments are barred from bills of attainder; state statutes never trump valid federal laws.',
      'state governors possess zero veto power over acts of Congress.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'moderate',
    'A criminal defendant faces felony charges in court. Which **Fifth and Sixth Amendment** protections safeguard the accused before and during trial?',
    'No forced self-incrimination or double jeopardy (5th); jury trial & counsel (6th)',
    [
      'Unrestricted right to refuse all state property taxes and traffic citations',
      'Right to select the prosecuting attorney and rewrite state criminal statutes',
      'Guarantee of automatic pardon by the Speaker of the House before sentencing',
    ],
    'The **5th Amendment** bars forced self-incrimination and double jeopardy while mandating due process; the **6th Amendment** guarantees a speedy/public impartial jury, witness confrontation, and defense counsel.',
    [
      'due-process trial rights do not exempt citizens from lawful taxation or traffic codes.',
      'prosecutors represent the public and legislatures enact statutes.',
      'federal pardons belong to the President (Article II), never the Speaker, and are discretionary.',
    ]),

  mk(4, 'GED4.1', 'GS6', 'challenging',
    'Why did the Framers insulate federal **Article III judges** with **tenure "during good Behaviour" (life appointment)** and protection against salary reductions?',
    'To shield judicial constitutional interpretation from short-term partisan retaliation or election pressure',
    [
      'To allow Supreme Court justices to levy federal taxes without congressional votes',
      'To ensure every Supreme Court ruling can be overturned by a 51% White House poll',
      'To prevent Congress from ever impeaching a judge convicted of bribery',
    ],
    'Alexander Hamilton (*Federalist No. 78*) explained that life tenure during good behavior empowers an **independent judiciary** to uphold constitutional rights even when unpopular with transient majorities.',
    [
      'taxing and spending belong strictly to Congress under Article I.',
      'Supreme Court constitutional holdings are overturned only by subsequent Court precedent or constitutional amendment.',
      '"during good Behaviour" explicitly *permits* House impeachment and `2/3` Senate removal for bribery or high crimes!',
    ]),

  mk(4, 'GED4.1', 'GS6', 'moderate',
    'Although the U.S. President is **Commander-in-Chief** of the Armed Forces under Article II, how does **Article I** divide war-making and military authority to prevent unilateral dictatorship?',
    'Congress holds the sole power to declare war and controls military funding ("power of the purse")',
    [
      'State governors command active-duty U.S. Navy fleets in international waters',
      'The Supreme Court drafts battlefield troop maneuvers before deployment',
      'The President may levy special war income taxes by executive order alone',
    ],
    'Splitting operational command (**Article II President**) from formal **declarations of war** and **military appropriations** (**Article I Congress**) embeds civilian legislative checks over armed conflict.',
    [
      'active-duty U.S. Navy forces report to the federal Commander-in-Chief, never state governors.',
      'Article III courts adjudicate legal cases/controversies rather than commanding troops.',
      'only Congress can levy federal taxes (`Article I, Section 8`).',
    ]),

  // --- GED4.2 Elections, Legislative/Judicial Processes, SCOTUS Cases & Civic Life (13) ---
  mk(4, 'GED4.2', 'GS6', 'foundational',
    'State W has `11` seats in the U.S. House of Representatives based on its decennial census population. How many **Electoral College** votes does State W cast in a presidential election, and how many total electoral votes (`out of 538`) are required nationwide to win?',
    '13 electoral votes for State W; 270 required nationwide to win',
    [
      '11 electoral votes for State W; 269 required nationwide to win',
      '22 electoral votes for State W; 270 required nationwide to win',
      '13 electoral votes for State W; 360 required (`2/3` supermajority) to win',
    ],
    'Each state casts `House Representatives + 2 Senators = 11 + 2 = 13` electoral votes; nationwide, a simple majority of `538` (`538 / 2 + 1 = 270`) wins the presidency.',
    [
      '`11` omits the state `2` U.S. Senators, and `269–269` is a tie sent to the House!',
      'states add `+ 2` Senators (`11 + 2 = 13`), rather than doubling `11 * 2 = 22`.',
      'Electoral College victory requires a majority (`270`), not two-thirds (`360`).',
    ],
    () => (11 + 2 === 13) && (Math.floor(538 / 2) + 1 === 270)),

  mk(4, 'GED4.2', 'GS6', 'foundational',
    'What landmark constitutional power did Chief Justice John Marshall affirm in ***Marbury v. Madison* (1803)**?',
    'Judicial review — federal courts can strike down statutes that violate the U.S. Constitution',
    [
      'Presidential executive privilege to withhold Oval Office tape recordings in criminal trials',
      'State nullification allowing legislatures to ignore federal customs tariffs',
      'Direct popular election of U.S. Senators replacing state legislative selection',
    ],
    '***Marbury v. Madison*** established **judicial review**, holding that *"it is emphatically the province and duty of the judicial department to say what the law is"* when a statute conflicts with the Constitution.',
    [
      'Oval Office tape privilege was limited in *United States v. Nixon* (1974).',
      'federal courts rejected state nullification under the Supremacy Clause.',
      'direct election of Senators was enacted by the **17th Amendment** (1913).',
    ]),

  mk(4, 'GED4.2', 'GS6', 'foundational',
    'In ***Brown v. Board of Education* (1954)**, a unanimous Supreme Court overturned *Plessy v. Ferguson* (1896) by ruling that state-mandated racial segregation in public schools violates which constitutional provision?',
    'The Fourteenth Amendment Equal Protection Clause',
    [
      'The Second Amendment Right to Bear Arms Clause',
      'The Tenth Amendment Reserved State Powers Clause',
      'The Article I Interstate Copyright and Patent Clause',
    ],
    '*Brown* held that *"in the field of public education the doctrine of \'separate but equal\' has no place,"* violating the **14th Amendment Equal Protection Clause**.',
    [
      'the Second Amendment addresses arms rather than equal protection in public education.',
      'states had invoked the 10th Amendment *defending* segregation, which the 14th Amendment overrides.',
      'patents and copyrights have zero connection to public-school desegregation.',
    ]),

  mk(4, 'GED4.2', 'GS6', 'moderate',
    'How did ***Gideon v. Wainwright* (1963)** and ***Miranda v. Arizona* (1966)** transform state criminal justice procedures across the United States?',
    'Gideon guaranteed indigent felony counsel; Miranda required custodial rights warnings',
    [
      'Gideon abolished trial juries nationwide; Miranda eliminated search warrants for automobiles',
      'Both rulings restricted Bill of Rights protections strictly to federal Washington, D.C. courts',
      'Gideon created the Electoral College; Miranda lowered the federal voting age to eighteen',
    ],
    'Incorporating the **5th and 6th Amendments** via the 14th Amendment, *Gideon* mandated public defenders for defendants unable to afford a lawyer, and *Miranda* safeguarded custodial suspects against coerced confessions.',
    [
      'both cases *expanded*—never abolished—constitutional trial and interrogation safeguards.',
      'both cases **incorporated** federal Bill of Rights protections *against state courts and police*!',
      'neither case involved elections or voting age (`26th Amendment`).',
    ]),

  mk(4, 'GED4.2', 'GS6', 'moderate',
    'In ***McCulloch v. Maryland* (1819)**, Maryland tried to tax a branch of the Second Bank of the United States. What two foundational principles did the Supreme Court establish?',
    'Congress holds Necessary-and-Proper implied powers, and states cannot tax federal banks',
    [
      'Congress may exercise strictly powers spelled out word-for-word, and state taxes outrank federal banks',
      'Only private corporations—never Congress—may regulate interstate banking or currency',
      'State governors must approve every federal reserve branch before it opens',
    ],
    '*McCulloch* affirmed **implied congressional powers** (*Necessary and Proper / Elastic Clause*) to charter a national bank and barred states from taxing federal operations (*"the power to tax involves the power to destroy"*).',
    [
      'this was *Maryland losing argument*, which the Supreme Court unanimously rejected.',
      'Congress explicitly regulates currency and commerce under Article I.',
      'federal supremacy bars state vetoes or punitive taxes on constitutional federal functions.',
    ]),

  mk(4, 'GED4.2', 'GS6', 'foundational',
    'Distinguish legally **mandatory civic duties** of U.S. citizens from **voluntary civic responsibilities**:',
    'Jury service and taxes are mandatory duties; voting and town halls are voluntary',
    [
      'Voting in primary elections and donating to campaigns are legally mandatory under federal fines',
      'Serving on a trial jury when summoned by a court is strictly optional if inconvenient',
      'Obeying traffic laws is optional whereas joining a political party is required by law',
    ],
    '**Civic duties** carry legal penalties if disobeyed (obeying laws, paying taxes, answering a jury summons, Selective Service registration); **civic responsibilities** (voting, volunteering, staying informed) are vital yet legally voluntary.',
    [
      'the U.S. does not impose compulsory-voting fines or mandatory campaign donations.',
      'ignoring an official court jury summons carries contempt-of-court penalties.',
      'obeying laws is mandatory for everyone, whereas party membership is purely voluntary.',
    ]),

  mk(4, 'GED4.2', 'GS6', 'moderate',
    'When the House and Senate pass **different versions** of the same energy bill, what legislative step must occur before the bill can be sent to the President desk?',
    'A bicameral Conference Committee reconciles differences, and BOTH chambers must pass the identical final text',
    [
      'The President chooses whichever chamber version he prefers and signs only that half',
      'The Supreme Court edits the two bills together before any floor vote occurs',
      'The House version automatically becomes law because the House has 435 members',
    ],
    'Under Article I Presentment rules, the **exact same text** must pass both the House and the Senate—typically negotiated in a joint **Conference Committee** and re-approved by both chambers.',
    [
      'the President can sign or veto only a single bill passed in identical form by both chambers.',
      'federal courts never draft or merge pending legislation (no advisory opinions).',
      'neither chamber can enact a federal statute without the other chamber concurrence.',
    ]),

  mk(4, 'GED4.2', 'GS6', 'moderate',
    'What occurs every ten years following the **U.S. Decennial Census** (`Article I, Section 2`)?',
    'The 435 U.S. House seats and electoral votes are reapportioned by population',
    [
      'States gaining population receive additional U.S. Senators above two per state',
      'Supreme Court justices stand for national retention elections across all fifty states',
      'The total size of the U.S. Senate shrinks whenever rural states lose residents',
    ],
    '**Reapportionment** reallocates the `435` House seats across states based on decennial resident counts (followed by state **redistricting** of district lines), while every state keeps exactly `2` Senators.',
    [
      'Article V guarantees no state can be deprived of its equal `2-Senator` suffrage.',
      'Article III federal judges hold life tenure during good behavior without retention elections.',
      'the U.S. Senate remains fixed at `2` per state (`100` total) regardless of population shifts.',
    ]),

  mk(4, 'GED4.2', 'GS6', 'moderate',
    'In ***Tinker v. Des Moines* (1969)**, students wore black armbands peacefully to protest the Vietnam War without disrupting classes. What standard did the Supreme Court set for public-school student speech?',
    'Students keep peaceful symbolic-speech rights unless they substantially disrupt school',
    [
      'Public-school principals may ban any political viewpoint they personally dislike even when silent',
      'Minors under age eighteen possess zero constitutional rights inside public buildings',
      'Students have an unlimited right to interrupt exams with megaphones during class',
    ],
    '*Tinker* famously declared students do not *"shed their constitutional rights to freedom of speech or expression at the schoolhouse gate,"* protecting peaceful non-disruptive symbolic speech.',
    [
      'viewpoint suppression without evidence of substantial disruption violated the First Amendment.',
      '*Tinker* explicitly affirmed constitutional protections for public-school minors.',
      '*Tinker* explicitly *excluded* conduct that materially disrupts classwork or invades others rights!',
    ]),

  mk(4, 'GED4.2', 'GS6', 'challenging',
    'Why can a presidential candidate win the **national popular vote** by millions of ballots yet still lose the presidency under the U.S. **Electoral College** system?',
    'Winner-take-all rules in 48 states let narrow swing-state wins outweigh blowouts',
    [
      'Only landowners and members of Congress are permitted to cast ballots in November',
      'Small rural states cast more total Electoral College votes than California and Texas',
      'The Senate chooses the President after every election regardless of state popular votes',
    ],
    'Under **winner-take-all** allocation (`48` states + D.C.; Maine and Nebraska split by district), winning State A by `3,000,000` votes yields the exact same electors as winning it by `1` vote.',
    [
      'universal adult citizen suffrage (`15th, 19th, 24th, 26th`) governs presidential voting.',
      'California (`54`) and Texas (`40`) cast far more total electors than Wyoming (`3`), though small states have higher electors *per resident*.',
      'contingent elections go to the *House* (`1` vote/state; VP to Senate) ONLY if nobody reaches `270`.',
    ],
    () => 54 > 3 && 40 > 3),

  mk(4, 'GED4.2', 'GS6', 'moderate',
    'What is **gerrymandering**, and why do civic reformers criticize both partisan and racial gerrymandering?',
    'Manipulating district lines to pack or crack rival voters and entrench party seats',
    [
      'Requiring every congressional district within a state to have roughly equal population (`one person, one vote`)',
      'Holding nonpartisan open town meetings in New England villages every March',
      'Rotating committee chairs in the Senate based on years of legislative seniority',
    ],
    '**Gerrymandering** manipulates district maps via **packing** (concentrating opposition voters into a few `85%` districts) and **cracking** (splitting the rest across many `45%` districts) to dilute representation; racial gerrymandering violates the Voting Rights Act & 14th/15th Amendments.',
    [
      'equal-population redistricting (*Baker v. Carr*, *Reynolds v. Sims*) is a constitutional requirement, distinct from partisan boundary distortion.',
      'local direct-democracy town meetings do not draw congressional districts.',
      'committee seniority rules occur inside Congress rather than on electoral maps.',
    ]),

  mk(4, 'GED4.2', 'GS6', 'foundational',
    'How do **interest groups** and **political action committees (PACs)** differ in primary function from **political parties**?',
    'Parties nominate candidates to win office; interest groups lobby on specific issues',
    [
      'Interest groups enact federal statutes directly without congressional floor votes',
      'Political parties are barred by the First Amendment from endorsing candidates',
      'Only interest groups appear on general-election ballots for Governor and Senator',
    ],
    '**Political parties** seek to win elective office by nominating candidates and building governing majorities, whereas **interest groups** (unions, trade associations, advocacy nonprofits) petition and influence officials on focused policy goals.',
    [
      'only elected legislatures can enact statutes; lobbying is First Amendment petitioning.',
      'nominating and endorsing candidates is the core constitutional role of political parties.',
      'party nominees and independents—not interest groups—run as candidates on ballots.',
    ]),

  mk(4, 'GED4.2', 'GS6', 'challenging',
    'During severe national emergencies, tension often arises between **executive national-security actions** and **individual civil liberties** (such as *Korematsu v. United States* during WWII, later repudiated by Congress in the Civil Liberties Act of 1988 and criticized by the Supreme Court). What constitutional lesson emerges from that history?',
    'Wartime fear threatens civil liberties unless courts and Congress enforce due process',
    [
      'The Bill of Rights automatically expires the day Congress declares war',
      'Executive orders during wartime permanently amend the Fourteenth Amendment',
      'Congress is constitutionally forbidden from apologizing or paying redress to citizens',
    ],
    'Mass internment of Japanese Americans without individualized hearings demonstrated how fragile 5th/14th Amendment due process becomes when courts defer uncritically to unverified wartime claims.',
    [
      'constitutional rights remain binding in wartime as well as peacetime.',
      'no executive order can amend the Constitution (`Article V` governs amendments).',
      'Congress lawfully enacted formal apology and redress in the Civil Liberties Act of 1988.',
    ]),

  // --- GED4.3 U.S. History Primary Sources, Founding -> Civil Rights (13) ---
  mk(4, 'GED4.3', 'GS6', 'foundational',
    'Excerpt from the **Declaration of Independence (1776)**: *"That to secure these rights, Governments are instituted among Men, deriving their just powers from the consent of the governed..."* Which Enlightenment political philosophy does Thomas Jefferson invoke here?',
    'John Locke social-contract theory of natural rights and government by popular consent',
    [
      'Mercantilist colonial monopoly subordinating colonies permanently to royal trade boards',
      'Absolute hereditary monarchy answerable strictly to the Crown',
      'Twentieth-century Keynesian deficit-spending macroeconomic stabilization',
    ],
    'Jefferson drew directly on **Enlightenment social-contract theory** (Locke): individuals possess unalienable **natural rights** (life, liberty, pursuit of happiness), and governments exist to protect those rights by popular consent.',
    [
      'British mercantilism was a grievance the Declaration fought *against*, not its philosophical basis.',
      'the Declaration explicitly rejected King George III arbitrary hereditary rule.',
      'Keynesian macroeconomics emerged in the 1930s Great Depression, 160 years later.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'foundational',
    'Why did delegates convene in Philadelphia in 1787 to replace the **Articles of Confederation** with the U.S. Constitution?',
    'Congress lacked power to tax or regulate interstate trade, leaving the union broke',
    [
      'The Articles gave the Confederation President dictatorial veto and taxing powers',
      'The Articles outlawed all thirteen state legislatures immediately after Yorktown',
      'The Articles imposed high federal income taxes on western farmers',
    ],
    'Fear of monarchy led the **Articles of Confederation** to omit an executive branch, national courts, federal taxing power, and commerce regulation—weaknesses exposed by war debt, interstate tariffs, and Shays Rebellion.',
    [
      'no separate national executive president existed under the Articles of Confederation!',
      'state legislatures held almost *all* sovereignty under the loose confederation.',
      'Congress under the Articles could only *request* voluntary state requisitions, lacking any taxing power.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'foundational',
    'A GED historian studies the 1869 completion of the Transcontinental Railroad. Which of the following is a **secondary source** rather than a **primary source**?',
    'A 2021 university history book analyzing Chinese and Irish rail workers wages and strike records',
    [
      'An 1868 payroll ledger recorded at a Central Pacific Sierra Nevada tunnel camp',
      'A photograph taken at Promontory Summit, Utah, on May 10, 1869',
      'An 1867 letter mailed home by a Union Pacific tracklayer in Nebraska',
    ],
    'A **2021 scholarly book** synthesizing past records 152 years after the event is a **secondary source**, whereas 1867–1869 camp ledgers, summit photographs, and worker letters are firsthand **primary sources**.',
    [
      'an 1868 original camp payroll ledger is a contemporaneous primary archival record.',
      'a photograph captured on site on May 10, 1869 is a visual primary source.',
      'a tracklayer 1867 firsthand letter is a classic primary source.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'moderate',
    'Read these two sentences from an 1894 labor editorial:\nSentence 1: *"Pullman Palace Car Company cut piecework wages by 25% while keeping company-town house rents unchanged."*\nSentence 2: *"No decent republic can tolerate such heartless corporate greed."*\nHow should a critical reader classify Sentence 1 versus Sentence 2?',
    'Sentence 1 states a verifiable factual claim; Sentence 2 expresses a normative value judgment (opinion)',
    [
      'Sentence 1 is a pure opinion; Sentence 2 is a neutral mathematical measurement',
      'Both sentences are objective statistical facts requiring zero payroll verification',
      'Both sentences are secondary-source summaries written in the twenty-first century',
    ],
    'Wage and rent schedules (`-25%` wages, `0%` rent change) can be checked objectively against 1894 payroll/lease ledgers (**factual claim**), whereas *"decent"* and *"heartless greed"* express moral evaluation (**opinion**).',
    [
      'this reverses checkable payroll percentages and moral adjectives (`heartless`).',
      'Sentence 2 uses value-laden moral language that cannot be proven true or false by arithmetic.',
      'both sentences come from an 1894 contemporaneous editorial.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'moderate',
    'President Abraham Lincoln **Emancipation Proclamation** (effective January 1, 1863) transformed the Union war aim and diplomatic standing. What were its immediate legal scope and strategic effects?',
    'Under war powers, it freed enslaved people in rebelling areas and opened Black Union enlistment',
    [
      'It immediately freed enslaved people inside loyal Union border states like Kentucky and Delaware while exempting the Confederacy',
      'It repealed the U.S. Constitution and ended the Civil War peacefully on January 2, 1863',
      'It replaced the Thirteenth Amendment so no constitutional amendment was ever needed',
    ],
    'Grounded in Commander-in-Chief war powers, the Proclamation applied specifically to states/areas **in active rebellion**, opened Union ranks to ~200,000 Black soldiers/sailors, and paved the way for nationwide abolition via the **13th Amendment (1865)**.',
    [
      'loyal Union border states not in rebellion were legally *outside* war-powers confiscation until the 13th Amendment.',
      'two more years of Civil War fighting continued until April 1865.',
      'Lincoln championed the **13th Amendment** specifically to make abolition permanent nationwide!',
    ]),

  mk(4, 'GED4.3', 'GS6', 'moderate',
    'Between 1880 and 1920, rapid U.S. **industrialization** (steel, railroads, meatpacking, textiles) sparked **Progressive Era** reforms. Which legislative milestones directly addressed Gilded Age monopolies, unsafe food/drugs, and workplace hazards?',
    'Sherman/Clayton Antitrust Acts, 1906 Food/Meat Acts, and labor-safety laws',
    [
      'Social Security Medicare Act (1965) and Clean Air Act Amendments (1990)',
      'Homestead Act (1862) and Missouri Compromise (1820)',
      'Taft-Hartley Act (1947) and North American Free Trade Agreement (1994)',
    ],
    'Muckraking journalism (e.g., Upton Sinclair *The Jungle*) and labor/civic activism drove Progressive Era trust-busting (**Sherman/Clayton Acts**), consumer safety (**1906 Pure Food & Drug / Meat Inspection**), and factory safety reforms.',
    [
      'Medicare (`1965` Great Society) and `1990` Clean Air came half a century later.',
      '`1820` and `1862` preceded late-nineteenth-century Gilded Age urban industrialization.',
      '`1947` post-WWII labor rules and `1994` NAFTA belong to later twentieth-century eras.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'moderate',
    'During the **Great Depression (1930s)**, how did President Franklin D. Roosevelt **New Deal** fundamentally reshape the role of the U.S. federal government?',
    'It built federal regulation, FDIC bank insurance, public jobs, and Social Security',
    [
      'It abolished private banking and nationalized all American farms into state collectives',
      'It eliminated federal agencies so private charities alone handled 25% unemployment',
      'It returned the United States to the 1781 Articles of Confederation currency system',
    ],
    'New Deal programs (**FDIC** protecting bank deposits, **SEC** policing Wall Street, **CCC/WPA** jobs, **NLRA** collective bargaining, **Social Security Act of 1935**) established permanent federal macroeconomic and social-insurance stabilizers.',
    [
      'the New Deal regulated and stabilized *capitalist* banking (`FDIC`) rather than abolishing private property.',
      'leaving relief strictly to overwhelmed local charities was the *pre-1933* policy that the New Deal replaced.',
      'no return to Confederation governance occurred.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'moderate',
    'Between `1916` and `1970`, approximately **six million Black Americans** relocated from the rural Jim Crow South to northern, midwestern, and western cities (`Chicago, Detroit, Harlem, Los Angeles`). Historians call this movement the **Great Migration**. What combined push and pull factors drove it?',
    'Fleeing Jim Crow violence and debt (push) for northern factory jobs and voting (pull)',
    [
      'Federal Homestead land grants offering free 160-acre cotton plantations in New England',
      'Sudden closure of all northern automobile and steel factories during World War I and II',
      'Supreme Court rulings outlawing railroad passenger travel south of the Ohio River',
    ],
    'Jim Crow segregation, lynching, and boll-weevil/sharecropping poverty acted as powerful Southern **push factors**, while wartime labor shortages in northern factories and civic voice acted as **pull factors**.',
    [
      'New England had no Homestead cotton frontier; migrants moved to *urban industrial* centers.',
      'northern wartime factories expanded production massively and actively recruited labor.',
      'migrants rode rail lines (`Illinois Central`, `Pennsylvania RR`) northward in huge numbers.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'moderate',
    'Following World War II (`1947–1991`), U.S. foreign policy centered on **containment**—preventing the geopolitical expansion of Soviet communism. Which combination of initiatives exemplified Cold War containment?',
    'The Truman Doctrine, the Marshall Plan rebuilding Western Europe, and the NATO collective-defense alliance',
    [
      'The Monroe Doctrine (1823) and the Louisiana Purchase (1803)',
      'Refusal to join the United Nations and dismantling all U.S. overseas alliances in 1948',
      'Signing the Treaty of Versailles (1919) and joining the League of Nations',
    ],
    'Cold War **containment** paired economic recovery aid (**Marshall Plan**, `$13B+` stabilizing Western European democracies), military/economic aid (**Truman Doctrine** in Greece/Turkey), and collective security (**NATO**, 1949).',
    [
      '`1803` and `1823` are early nineteenth-century milestones long before the USSR existed.',
      'the U.S. co-founded both the **United Nations (1945)** and **NATO (1949)**, abandoning interwar isolationism!',
      'the U.S. Senate actually *rejected* the 1919 Treaty of Versailles / League of Nations after WWI.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'foundational',
    'How did the **Civil Rights Act of 1964** and the **Voting Rights Act of 1965** work together to dismantle legalized Jim Crow discrimination?',
    'The 1964 Act banned public/job segregation; the 1965 Act ended voting literacy tests',
    [
      'Both statutes applied strictly to federal employees working inside Washington, D.C.',
      'The 1964 Act repealed the 14th Amendment while the 1965 Act restored poll taxes',
      'Both laws were vetoed by President Lyndon Johnson and struck down in 1966',
    ],
    'Enforcing the 14th and 15th Amendments plus Commerce power, the **1964 Civil Rights Act** banned public-accommodation segregation and Title VII job bias, while the **1965 Voting Rights Act** ended discriminatory literacy tests and skyrocketed Southern voter registration.',
    [
      'both landmark federal laws applied nationwide across private interstate businesses and state election boards.',
      'they *enforced* the 14th and 15th Amendments (and the 24th Amendment + *Harper* banned poll taxes).',
      'President Johnson signed both acts into law, and the Supreme Court upheld both (*Heart of Atlanta*, *South Carolina v. Katzenbach*).',
    ]),

  mk(4, 'GED4.3', 'GS6', 'challenging',
    'A historian examines a **1943 U.S. Office of War Information poster** urging citizens to plant Victory Gardens and conserve rationed canned goods so troops overseas Stay Fed. When using this poster as historical evidence, what sourcing caution is essential?',
    'Treat it as wartime persuasion urging compliance, not an audit of actual behavior',
    [
      'Reject it as a modern forgery because color printing did not exist during World War II',
      'Treat its slogan as statistical proof that 100% of Americans grew vegetables in 1943',
      'Classify it as a secondary textbook written decades after World War II ended',
    ],
    'A 1943 OWI poster is a genuine **primary source** revealing official wartime messaging and rationing priorities, yet persuasive propaganda tells us *what the government urged* rather than exact compliance rates.',
    [
      'chromolithography and four-color offset posters were ubiquitous throughout WWII.',
      'persuasive posters express campaign goals, never audited `100%` participation rates.',
      'created in 1943 during the war, the poster is a firsthand primary artifact.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'moderate',
    'In **Dr. Martin Luther King Jr. "Letter from Birmingham Jail" (April 1963)**, written in response to eight local clergymen who called peaceful sit-ins and marches "unwise and untimely," what core civic argument did King advance?',
    'Nonviolent direct action creates constructive tension to confront unjust segregation laws',
    [
      'Civil-rights advocates should abandon court challenges and wait quietly for decades without protest',
      'Citizens are morally obligated to obey every segregation ordinance until unanimous city councils repeal it',
      'Violent armed insurrection is the sole effective path to desegregating municipal businesses',
    ],
    'King defended **nonviolent civil disobedience**—willingly accepting arrest with discipline to awaken public conscience against **unjust laws** imposed on disenfranchised minorities ("justice too long delayed is justice denied").',
    [
      '"Wait" was the exact counsel of delay from the eight clergymen that King systematically refuted!',
      'King distinguished *just* laws (binding majority and minority equally) from *unjust* segregation codes.',
      'King championed disciplined *nonviolent* direct action, explicitly rejecting violence.',
    ]),

  mk(4, 'GED4.3', 'GS6', 'moderate',
    'How did mobilization for **World War II (`1941–1945`)** transform the U.S. domestic economy and workforce on the home front?',
    'Defense output ended Depression joblessness, expanded female/minority labor, and rationed goods',
    [
      'Unemployment rose from 14% to 35% as automobile plants closed without replacement contracts',
      'Women were barred from factory, shipyard, and clerical employment throughout the war',
      'Consumer production of civilian cars and appliances tripled between 1942 and 1944',
    ],
    'Converting Detroit auto plants and coastal shipyards to aircraft, tanks, and Liberty ships drove U.S. unemployment below **`2%`**, expanded female and minority industrial labor, and paired high wages with rationing and War Bonds.',
    [
      'wartime industrial mobilization *eliminated* mass Depression unemployment (`~1.2%` by 1944)!',
      'over six million women entered defense manufacturing, shipyards, and logistics.',
      'civilian car manufacturing was *halted* (`1942–1945`) to divert steel and rubber to military output.',
    ]),

  // --- GED4.4 Scarcity, Opportunity Cost, Supply/Demand, Policy & CPI (13) ---
  mk(4, 'GED4.4', 'GS6', 'foundational',
    'Rosa has Saturday free and ranks her three mutually exclusive options in order of preference: (1st choice) working an `$180` catering shift, (2nd choice) attending a free welding workshop she values at `$130`, or (3rd choice) watching movies at home valued at `$40`. If Rosa chooses the **catering shift**, what is her **opportunity cost**?',
    'Attending the welding workshop (her single highest-valued next-best alternative)',
    [
      'Both the welding workshop AND watching movies combined ($170 total)',
      'Zero cost because she earned $180 cash working the catering shift',
      'Watching movies at home (her lowest-ranked third option)',
    ],
    'Because time is scarce and she could only have done *one* alternative on Saturday, **opportunity cost** is strictly the **single next-best foregone option** (2nd choice: the welding workshop), never the sum of all rejected options!',
    [
      'Rosa could not have attended the workshop *and* stayed home simultaneously during the same hours.',
      'even profitable choices carry an opportunity cost equal to the best foregone alternative.',
      'opportunity cost is the *highest-valued* runner-up (`2nd`), not the `3rd` choice.',
    ],
    () => 130 > 40),

  mk(4, 'GED4.4', 'GS6', 'foundational',
    'In a competitive market for laptop computers, a breakthrough in microchip lithography **lowers manufacturing costs** for producers while consumer preferences remain unchanged. How do the supply curve, equilibrium price, and equilibrium quantity shift?',
    'Supply shifts right (increases); equilibrium price falls and equilibrium quantity rises',
    [
      'Supply shifts left (decreases); equilibrium price rises and equilibrium quantity falls',
      'Demand shifts right; both equilibrium price and equilibrium quantity rise',
      'Supply shifts right; both equilibrium price and equilibrium quantity fall',
    ],
    'Lower input production costs shift the **supply curve rightward** (`more laptops supplied at every price`); moving down along the unchanged demand curve lowers **equilibrium price** and expands **equilibrium quantity**.',
    [
      'cheaper manufacturing *increases* (rightward)—not decreases—producer supply.',
      'production technology is a *supply* shifter, not a consumer *demand* shifter.',
      'at a lower equilibrium price, consumers purchase a *larger*—not smaller—quantity.',
    ]),

  mk(4, 'GED4.4', 'GS6', 'moderate',
    'Coffee and tea are consumer **substitutes**. If a severe blight in Brazil causes retail **coffee prices to double**, what happens in the **tea market**?',
    'Tea demand shifts right, raising both equilibrium tea price and quantity',
    [
      'Demand for tea shifts left (decreases), lowering tea price and quantity',
      'Supply of tea leaves shrinks immediately on farms in India and Kenya',
      'Equilibrium tea price falls while equilibrium tea quantity rises',
    ],
    'When the price of a **substitute** (`coffee`) rises sharply, consumers switch toward `tea`, shifting the **tea demand curve rightward** and pushing both tea equilibrium **price** and **quantity** upward.',
    [
      'demand shifts *left* for **complements** (like coffee filters or creamer), whereas tea is a substitute!',
      'a coffee blight in Brazil does not destroy tea bushes in Asia/Africa.',
      'an increase in demand (`+D`) raises *both* equilibrium price and quantity.',
    ]),

  mk(4, 'GED4.4', 'GS6', 'moderate',
    'Suppose a city council imposes a binding **price ceiling** of `$900/month` on one-bedroom apartments in a neighborhood where the market-clearing equilibrium rent is `$1,350/month`. According to supply-and-demand analysis, what market imbalance results?',
    'A housing shortage, because quantity demanded exceeds quantity supplied at $900',
    [
      'A housing surplus of empty apartments sitting unrented across the neighborhood',
      'No market effect because $900 sits below the $1,350 equilibrium rent',
      'An immediate rightward shift in private developers building new apartments',
    ],
    'At `$900 < $1,350` equilibrium, more renters seek apartments (**higher `Q_d`**) while fewer landlords offer units (**lower `Q_s`**), creating a persistent **shortage (`Q_d - Q_s > 0`)**.',
    [
      'surpluses (`Q_s > Q_d`) come from binding **price floors** set *above* equilibrium, not ceilings below!',
      'a price ceiling *below* equilibrium is **binding** (a ceiling *above* `$1,350` would have no effect).',
      'capping rents below market returns discourages—rather than boosts—unsubsidized construction.',
    ],
    () => 900 < 1350),

  mk(4, 'GED4.4', 'GS6', 'foundational',
    'During a period of `7.5%` high inflation, the **Federal Reserve** raises its benchmark federal funds interest rate. Classify this policy type and its intended macroeconomic effect:',
    'Contractionary monetary policy aimed at slowing borrowing and aggregate spending to cool inflation',
    [
      'Expansionary fiscal policy enacted by Congress to stimulate consumer borrowing',
      'Contractionary fiscal policy raising corporate income tax rates on manufacturers',
      'Expansionary monetary policy lowering mortgage rates to boost home buying',
    ],
    'Interest-rate and money-supply actions by the **Federal Reserve** are **monetary policy**; *raising* interest rates makes credit costlier, cooling spending and price pressures (**contractionary**).',
    [
      'Congress conducts *fiscal* policy (taxes/spending), and raising rates is *contractionary*, not expansionary.',
      'interest-rate adjustments by the central bank are monetary policy, not tax legislation.',
      'raising the federal funds rate pushes mortgage/loan rates *up*, slowing—not expanding—borrowing.',
    ]),

  mk(4, 'GED4.4', 'GS6', 'moderate',
    'During a sharp recession with rising unemployment, **Congress and the President** enact temporary middle-class tax cuts and fund highway bridge repairs. Which macroeconomic tool is being used?',
    'Expansionary fiscal policy boosting disposable income and aggregate demand',
    [
      'Contractionary monetary policy shrinking commercial bank reserves',
      'Contractionary fiscal policy creating a budget surplus to slow GDP',
      'Open-market bond sales conducted by the Federal Reserve Board',
    ],
    'Tax cuts + increased government infrastructure spending enacted by Congress/President constitute **expansionary fiscal policy**, injecting demand and jobs to counter a recession.',
    [
      'neither commercial bank reserves nor contractionary tightening applies here.',
      'cutting taxes and raising spending *expands* demand rather than contracting it.',
      'open-market bond operations belong to the Federal Reserve (monetary policy).',
    ]),

  mk(4, 'GED4.4', 'GS6', 'moderate',
    'The Consumer Price Index (**CPI**) stood at `250.0` in Year 1 and rose to `265.0` in Year 2. Over that same year, a machinist hourly wage increased from `$28.00` to `$29.12`. What was the CPI inflation rate, and what happened to the machinist **real (inflation-adjusted) purchasing power**?',
    'CPI inflation was 6.0%, while nominal pay rose 4.0% — so real purchasing power fell',
    [
      'CPI inflation was 15.0%, while nominal pay rose 11.2% — so real pay fell',
      'CPI inflation was 6.0%, and real purchasing power rose because $29.12 exceeds $28.00',
      'CPI inflation was 5.66%, while nominal pay rose 6.0% — so real pay rose',
    ],
    'CPI inflation `= (265 - 250) / 250 * 100% = 15 / 250 * 100% = 6.0%`; nominal wage growth `= (29.12 - 28.00) / 28.00 * 100% = 1.12 / 28 = 4.0%`. Because prices rose faster (`6%`) than pay (`4%`), **real purchasing power declined**!',
    [
      '`15` is the raw index-point gain prior to dividing by the `250` Year-1 baseline (`15/250 = 6.0%`).',
      'comparing nominal dollars (`$29.12 > $28.00`) ignores that `6%` inflation needed `$29.68` just to break even!',
      'dividing `15` by `265` (`5.66%`) uses the wrong Year-2 denominator.',
    ],
    () => ((265 - 250) / 250) * 100 === 6 && Math.abs(((29.12 - 28) / 28) * 100 - 4) < 1e-9),

  mk(4, 'GED4.4', 'GS6', 'foundational',
    'Contrast a **pure monopoly** (one sole seller with high barriers to entry) against **perfect/monopolistic competition** with many rival sellers:',
    'Facing no rivals, an unregulated monopoly restricts output and raises prices',
    [
      'Monopolies always charge lower prices than competitive markets to help consumers',
      'Competitive markets have strictly one seller protected by government patents',
      'Barriers to entry are zero in a pure monopoly and insurmountable in perfect competition',
    ],
    'Lacking competitive price pressure, a profit-maximizing **monopoly** acts as a *price maker* (lower output, higher price), which is why antitrust laws block anti-competitive mergers and utility commissions regulate natural monopolies.',
    [
      'competition—not monopoly—drives prices down toward marginal cost.',
      'a single patent-protected seller defines a *monopoly*, not a competitive market.',
      'this reverses high monopoly entry barriers and low competitive entry barriers.',
    ]),

  mk(4, 'GED4.4', 'GS6', 'moderate',
    'How is the contemporary **United States economy** most accurately classified among global economic systems?',
    'A mixed market economy combining private enterprise with regulation and safety nets',
    [
      'A pure command economy where federal planners set every retail bread and shoe price',
      'A traditional subsistence barter economy operating without currency or banks',
      'A completely unregulated laissez-faire market with zero labor, safety, or tax laws',
    ],
    'Private individuals and firms own most productive assets and respond to market supply/demand, while government enforces contracts, antitrust/environmental/safety rules, infrastructure, and Social Security (**mixed market economy**).',
    [
      'central state ownership and price fixing describe a *command* economy.',
      'the U.S. uses modern financial banking and currency rather than subsistence barter.',
      'minimum-wage, OSHA, EPA, FDA, and antitrust laws distinguish the U.S. from pure laissez-faire.',
    ]),

  mk(4, 'GED4.4', 'GS6', 'moderate',
    'Country Alpha can produce `10 tons` of wheat OR `10 tons` of steel per worker-month (`1 wheat = 1 steel`); Country Beta can produce `12 tons` of wheat OR `4 tons` of steel per worker-month (`1 steel = 3 wheat`, `1 wheat = 1/3 steel`). According to **comparative advantage**, how should Alpha and Beta specialize and trade?',
    'Alpha specializes in lower-cost steel (1 wheat); Beta specializes in wheat (1/3 steel)',
    [
      'Beta should refuse all trade because 12 tons of wheat exceeds Alpha 10 tons',
      'Alpha should produce strictly wheat while Beta produces strictly steel',
      'Trade can never benefit both nations unless their productivity numbers are identical',
    ],
    '**Comparative advantage** depends on **lowest opportunity cost**: Beta gives up only `1/3` steel per ton of wheat (`< Alpha 1`), while Alpha gives up only `1` wheat per ton of steel (`< Beta 3`)—so specializing and trading at `1 steel : 2 wheat` enriches BOTH!',
    [
      'Beta has *absolute* advantage in wheat (`12 > 10`), yet still gains steel far more cheaply by trading with Alpha!',
      'that reverses comparative advantage and would shrink combined output.',
      '*differences* in opportunity cost—not identical ratios—create mutually beneficial trade!',
    ],
    () => (1 / 3) < 1 && 1 < 3),

  mk(4, 'GED4.4', 'GS6', 'foundational',
    'Which three categories of workers demonstrate **structural**, **cyclical**, and **frictional** unemployment, respectively?',
    'Structural: automated toll jobs; Cyclical: recession layoffs; Frictional: brief job search after moving',
    [
      'Structural: a recent graduate interviewing for two weeks; Cyclical: automated toll booths; Frictional: recession factory layoffs',
      'All three workers are counted as "out of the labor force" like full-time retirees',
      'Structural: summer lifeguards in January; Cyclical: retirees; Frictional: children under age 16',
    ],
    '**Structural** = skill/technology mismatch (automation); **Cyclical** = business-cycle recession downturn; **Frictional** = brief voluntary job-search transition (all three actively seeking work are counted in the unemployed labor force).',
    [
      'this scrambles frictional (brief search), structural (automation), and cyclical (recession).',
      'anyone jobless and *actively seeking work* is counted as unemployed, unlike retirees.',
      'off-season lifeguards are *seasonal*, and retirees/children are outside the labor force.',
    ]),

  mk(4, 'GED4.4', 'GS6', 'moderate',
    'Why do economists prefer **Real GDP per capita** over **Nominal GDP** when comparing living standards across two decades or two countries?',
    'Real GDP strips out price inflation, and dividing by population adjusts for country size',
    [
      'Nominal GDP already adjusts for both inflation and income inequality automatically',
      'Real GDP counts unpaid household chores and underground cash barter exclusively',
      'Countries with 1 billion residents always have higher per-capita income than small nations',
    ],
    '**Nominal GDP** can double purely from `100%` inflation with zero extra goods produced! **Real GDP** uses constant base-year prices, and **per capita** (`Real GDP / Population`) normalizes output per resident.',
    [
      '*Nominal* GDP uses unadjusted current prices and ignores population size.',
      'neither Nominal nor Real GDP directly counts unpaid household chores.',
      'a small high-output nation (Switzerland) often has far higher GDP *per capita* than a populous developing nation.',
    ]),

  mk(4, 'GED4.4', 'GS6', 'challenging',
    'If the U.S. government places a `25%` protective **tariff** on imported foreign steel, which domestic groups typically **gain** in the short run and which domestic groups **bear higher costs**?',
    'Domestic steelmakers gain shelter, while steel-using manufacturers and consumers pay more',
    [
      'Foreign steel mills receive the 25% tariff revenue directly from the U.S. Treasury',
      'Domestic automakers pay cheaper steel prices while domestic steel mills lose market share',
      'Tariffs lower domestic consumer prices across both steel and automobiles simultaneously',
    ],
    'Import **tariffs** tax foreign goods entering the country, raising domestic steel prices: sheltered domestic steelmakers expand revenue, U.S. Customs collects tariff duties, and downstream steel buyers/consumers face higher input and retail costs.',
    [
      'tariff duties are collected by the *importing* government (`U.S. Customs`), never paid to foreign mills.',
      'tariffs *raise*—never lower—domestic steel prices paid by automakers and builders.',
      'restricting cheaper imports raises domestic prices rather than lowering them.',
    ]),

  // --- GED4.5 Geography, Migration, Sustainability & Civic Data Charts (13) ---
  mk(4, 'GED4.5', 'GS6', 'foundational',
    'Historically, why did major commercial cities like **New Orleans, New York, Rotterdam, and Shanghai** grow at the mouths of navigable rivers meeting ocean harbors?',
    'River-to-ocean harbors linked inland barge freight to global sea trade cheaply',
    [
      'Low-lying river deltas were completely immune to hurricanes, tides, and seasonal flooding',
      'High-altitude mountain peaks surrounded all four cities to block foreign ships',
      'Nineteenth-century interstate trucking highways preceded river navigation by two centuries',
    ],
    'Estuaries and river mouths serve as natural **transshipment hubs** connecting vast interior river watersheds to deep-water ocean shipping—the cheapest bulk freight mode in history.',
    [
      'low-lying deltas actually face recurring flood and storm-surge hazards despite trade advantages!',
      'all four cities sit on flat coastal/estuarine lowlands, not mountain peaks.',
      'waterborne river/canal/ocean commerce flourished millennia before twentieth-century highways.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'foundational',
    'Classify each migration driver as either a **push factor** or a **pull factor**:\n(1) Prolonged multi-year crop failure and hyperinflation in the home region\n(2) Expanding nursing scholarships and hospital hiring in a destination city',
    '(1) Push factor driving emigration out; (2) Pull factor attracting migrants in',
    [
      '(1) Pull factor; (2) Push factor',
      'Both (1) and (2) are pull factors operating inside the destination city',
      'Both (1) and (2) are physical tectonic boundaries rather than human migration drivers',
    ],
    'Adverse home conditions forcing people to leave = **push factors**; favorable destination opportunities drawing people to relocate = **pull factors**.',
    [
      'this reverses local hardship (`push`) and destination opportunity (`pull`).',
      'crop failure and hyperinflation occur in the *origin* region pushing residents away.',
      'crop economics, inflation, and job markets are socioeconomic migration forces.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'moderate',
    'Demographic Comparison: Country P age-sex **population pyramid** has a very **wide base** (`ages 0–14`) tapering sharply upward; Country Q pyramid is nearly **top-heavy / inverted** with a narrow `0–14` base and wide `60+` cohorts. Which policy challenge faces each country over the next twenty years?',
    'Country P needs youth schools and jobs; Country Q faces aging pension and care costs',
    [
      'Country P faces an immediate shortage of young workers; Country Q needs triple its elementary classrooms',
      'Both countries have identical median ages of 48 and zero population momentum',
      'Country P has a negative birth rate while Country Q is doubling its population every decade',
    ],
    'A **wide youth base** (`Country P`) signals high fertility and rapid young-cohort growth needing schools/entry jobs; a **narrow base / wide elderly top** (`Country Q`) signals sub-replacement fertility and an aging dependency ratio.',
    [
      'this swaps youth-heavy `Country P` and elderly-heavy `Country Q` infrastructure needs.',
      'wide-base `Country P` has a young median age (`~18–22`), far below `Country Q` (`~45+`).',
      '`Country P` has *high* birth rates and momentum, while `Country Q` faces population stabilization/decline.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'moderate',
    'Civic Data Table (2025):\n• State Alpha: `8,000,000` residents, `240,000` solar-rooftop homes\n• State Beta: `1,200,000` residents, `72,000` solar-rooftop homes\nWhich statement accurately compares solar adoption across the two states?',
    'Alpha leads in raw count (240k vs 72k), while Beta has double the rate (6% vs 3%)',
    [
      'State Alpha leads in both total solar homes and per-capita adoption percentage',
      'State Beta has more total solar homes because 6.0% is larger than 3.0%',
      'Both states have identical per-capita rates of 3.0% per resident',
    ],
    'Raw count: Alpha `240,000 > 72,000`; Per-capita rate: Alpha `= 240,000 / 8,000,000 = 3.0%`, whereas Beta `= 72,000 / 1,200,000 = 6.0%` (`2x` Alpha rate!).',
    [
      'Alpha `3.0%` per-capita rate is *half* of Beta `6.0%` rate.',
      '`6.0%` of `1.2M` is `72,000` homes, which is still fewer raw homes than `240,000`.',
      '`72,000 / 1,200,000` equals `6.0%`, not `3.0%`.',
    ],
    () => (240000 / 8000000 === 0.03) && (72000 / 1200000 === 0.06)),

  mk(4, 'GED4.5', 'GS6', 'foundational',
    'Which energy portfolio consists **exclusively** of **renewable** resources replenished on human timescales rather than finite geologic fossil/nuclear fuels?',
    'Solar photovoltaic, onshore wind, hydroelectric, and geothermal energy',
    [
      'Natural gas, bituminous coal, onshore wind, and solar thermal',
      'Crude petroleum, uranium-235 fission, and hydroelectric dams',
      'Liquefied propane, oil-shale kerogen, and rooftop solar panels',
    ],
    'Sunlight, wind currents, hydrologic river flow, and Earth internal crust heat replenish continuously (**renewable**), whereas coal, oil, natural gas/propane, and mined `U-235` ore are finite **nonrenewable** stocks.',
    [
      'natural gas and bituminous coal are finite fossil hydrocarbons formed over millions of years.',
      'crude petroleum and mined `U-235` are nonrenewable.',
      'propane and oil shale are nonrenewable fossil fuels.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'moderate',
    'A municipal scatterplot across `50` summer days shows a strong positive correlation (`r = +0.86`) between **daily iced-tea sales** and **municipal swimming-pool lifeguard rescues**. Which interpretation is valid?',
    'Hot summer weather acts as a confounding variable driving up both tea and pool rescues',
    [
      'Drinking iced tea directly impairs swimming ability and causes drowning rescues',
      'Lifeguard rescues cause bystanders on the street to buy more iced tea',
      'Positive correlation r = +0.86 proves iced-tea sales decrease on hot days',
    ],
    'Correlation does NOT imply direct causation (`A -> B`): a shared **lurking/confounding variable** (`95 deg F` heat waves) simultaneously boosts cold-drink demand and pool attendance!',
    [
      'iced tea does not cause swimming emergencies; hot weather drives both variables.',
      'pool rescues do not drive citywide beverage sales.',
      '`r = +0.86` means both variables *rise together* on hot days.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'moderate',
    'What environmental hazard threatens semi-arid farmlands (such as California Central Valley or the High Plains Ogallala region) when **groundwater pumping exceeds natural rainwater recharge** AND irrigation water evaporates from poorly drained fields?',
    'Aquifer depletion/land subsidence paired with topsoil salinization from left-behind mineral salts',
    [
      'Permanent transformation of desert valleys into freshwater glacial fjords',
      'Complete removal of all dissolved minerals leaving soil too pure for roots',
      'Rapid rise of the underground water table flooding hilltop barns',
    ],
    'Over-drafting aquifers drops water tables and compacts clay layers (**subsidence**), while evaporating irrigation water leaves dissolved calcium/sodium salts crusted in upper root zones (**salinization**).',
    [
      'pumping groundwater in semi-arid valleys dries aquifers rather than forming glaciers.',
      'evaporation removes *pure `H2O` vapor*, concentrating—never removing—dissolved salts in topsoil!',
      'pumping faster than recharge *lowers*—never raises—the water table.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'foundational',
    'Why do large paved metropolitan areas experience the **Urban Heat Island** effect (`3–8 deg F` warmer evening temperatures than surrounding wooded countryside)?',
    'Dark pavement stores solar heat while sparse tree cover cuts evaporative cooling',
    [
      'Rural forests sit closer to the equator than neighboring downtown skyscrapers',
      'Concrete sidewalks reflect 100% of sunlight and generate nuclear heat underground',
      'Suburban trees trap industrial carbon monoxide to warm rural meadows at midnight',
    ],
    'Low-albedo asphalt/brick thermal mass stores daytime heat, tall buildings trap outgoing infrared in street canyons, waste heat vents from cars/AC, and lost tree canopy cuts evaporative cooling.',
    [
      'a city and its adjacent rural ring sit at virtually the *exact same latitude*!',
      'dark pavement has *low* albedo (absorbs sunlight), and sidewalks contain zero nuclear heat.',
      'rural forests cool faster at night than paved urban cores, not warmer.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'moderate',
    'Dual-Axis Chart Summary (1990 -> 2020 in Nation K):\n• Left Axis (Total CO2 Emissions): rose from `400 million tons` to `450 million tons` (`+12.5%`)\n• Population: grew from `50 million` to `75 million` (`+50.0%`)\nWhat happened to **per-capita CO2 emissions** per resident in Nation K between 1990 and 2020?',
    'Per-capita emissions fell by 25% (from 8.0 tons per person down to 6.0 tons per person)',
    [
      'Per-capita emissions rose by 12.5% matching the total emissions line',
      'Per-capita emissions rose by 50.0% matching the population growth rate',
      'Per-capita emissions stayed unchanged at 8.0 tons per resident',
    ],
    '1990 per capita `= 400M / 50M = 8.0 tons/person`; 2020 per capita `= 450M / 75M = 6.0 tons/person`; percent change `= (6.0 - 8.0) / 8.0 = -25%` (population grew much faster than total emissions!).',
    [
      '`+12.5%` is *total national* emissions before dividing by the `50%` larger population.',
      'when denominator (`population +50%`) grows faster than numerator (`CO2 +12.5%`), the per-capita ratio *falls*.',
      '`450 / 75 = 6.0`, down from `400 / 50 = 8.0`.',
    ],
    () => (400 / 50 === 8) && (450 / 75 === 6) && (((6 - 8) / 8) * 100 === -25)),

  mk(4, 'GED4.5', 'GS6', 'foundational',
    'How does a **choropleth thematic map** communicate statistical patterns across counties—and why should a reader check whether it shades **rates** rather than **raw counts**?',
    'It shades regions by value; mapping raw counts instead of rates just mirrors population',
    [
      'It uses contour lines strictly to show mountain elevation in meters above sea level',
      'It distorts continent shapes so ocean shipping lanes appear as straight lines',
      'It plots hourly wind-speed barbs and cold-front triangles for aviation pilots',
    ],
    'A **choropleth map** colors/shades administrative areas (states, counties) proportional to a variable; mapping *raw counts* (e.g., total flu cases) just mirrors population density unless normalized per `100,000` residents!',
    [
      'elevation contour lines define a *topographic* map, not a statistical choropleth map.',
      'straight compass rhumb lines describe a *Mercator nautical projection*, not choropleth shading.',
      'wind barbs and frontal symbols belong to *synoptic weather* maps.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'moderate',
    'In fishery and forestry management, what problem did ecologist Garrett Hardin term the **"Tragedy of the Commons"**?',
    'Open-access shared resources get depleted as users take private gains and share losses',
    [
      'Private fenced orchards are always overharvested faster than open international waters',
      'Fish and timber populations multiply indefinitely whenever catch limits are repealed',
      'Public parks shut down whenever cities plant drought-resistant native trees',
    ],
    'When a rival resource (open-ocean cod fishery, shared grazing pasture, groundwater) lacks enforceable quotas or property/stewardship rules, individual self-interest drives collective overexploitation.',
    [
      'open-access commons—not privately stewarded plots—suffer classic shared-depletion incentives.',
      'harvesting beyond maximum sustainable yield collapses breeding stocks (as seen in Grand Banks cod).',
      'native landscaping conserves public park resources rather than causing a commons collapse.',
    ]),

  mk(4, 'GED4.5', 'GS6', 'challenging',
    'Media Graph Audit: A campaign flyer prints a bar chart of county property-tax rates (`2022 = 1.82%`, `2023 = 1.85%`, `2024 = 1.88%`) with the vertical y-axis **truncated to start at `1.80%`** instead of `0.00%`. How does this y-axis truncation affect visual perception?',
    'The 2024 bar looks 4x taller (`0.08` vs `0.02`), exaggerating a small 3.3% increase',
    [
      'Starting the y-axis at 1.80% makes all three bars appear identical in height',
      'Truncating the y-axis falsifies the printed numbers 1.82%, 1.85%, and 1.88% into negative values',
      'Bar charts are mathematically required to start at the minimum data value rather than zero',
    ],
    'Above a `1.80%` baseline, `1.88%` rises `0.08` units while `1.82%` rises `0.02` units (`4x` visual bar height!), making a small `+0.06` percentage-point (`+3.3%`) creep look like a `400%` tax explosion!',
    [
      'heights above `1.80%` are `0.02, 0.05, 0.08`, looking steeply unequal rather than identical.',
      'the underlying numbers remain `1.82%–1.88%`, while *visual bar proportionality* is distorted.',
      'standard statistical practice anchors bar-chart baselines at **`0`** so bar area stays proportional to magnitude!',
    ],
    () => Math.round(((1.88 - 1.80) / (1.82 - 1.80)) * 10) / 10 === 4.0),

  mk(4, 'GED4.5', 'GS6', 'moderate',
    'Following the post-WWII Interstate Highway Act (`1956`) and FHA mortgage expansion, millions of middle-class residents and retail centers shifted from central cities into outer **suburban** rings. What metropolitan fiscal and transit consequences accompanied rapid **suburban sprawl**?',
    'Longer car commutes, lost outer farmland, and eroded central-city tax bases',
    [
      'Complete elimination of personal automobile ownership across metropolitan regions',
      'Higher population density per acre in outer subdivisions than in downtown apartment towers',
      'Automatic merging of all suburban school districts into one federal tax pool',
    ],
    'Low-density **suburban sprawl** converted outer agricultural/wetland belts into car-dependent subdivisions while shrinking municipal tax revenues in central cities and fragmenting local school-district tax bases.',
    [
      'post-1956 suburbanization *accelerated* automobile ownership and VMT dramatically.',
      'single-family cul-de-sac subdivisions have far *lower* population density than urban apartment cores.',
      'suburban municipalities typically retained separate local property-tax school districts.',
    ]),
];

module.exports = { GED_ITEMS_SCI_SS };
