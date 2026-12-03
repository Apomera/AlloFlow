'use strict';

// 110 original, text-accessible ATI TEAS 7 items:
// - Unit 3 (teas7-d3-science): 70 items (3.1=16, 3.2=16, 3.3=14, 3.4=14, 3.5=10)
// - Unit 4 (teas7-d4-english): 40 items (4.1=9, 4.2=8, 4.3=8, 4.4=8, 4.5=7)
// Includes >= 12 embedded programmatic Node mathCheck routines (Cardiac Output, Vital Capacity,
// MAP, Punnett squares, Atomic neutrons, pH log scale, Molarity/Dilution, Balancing).

const assert = (cond, msg) => { if (!cond) throw new Error(`TEAS 7 Sci/Eng check failed: ${msg}`); };
const approx = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;

const TEAS_ITEMS_SCI_ENG = [
  // ===================== UNIT 3: SCIENCE (70 items) =====================
  // --- Topic 3.1: Human A&P I — Cardiopulmonary, Nervous, Muscular & Skeletal (16 items) ---
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which major blood vessel carries DEOXYGENATED blood directly out of the right ventricle toward the lungs for gas exchange?',
    answer: 'Pulmonary artery',
    distractors: [
      'Pulmonary vein returning freshly oxygenated blood to the heart',
      'Ascending aorta distributing systemic oxygenated blood to tissues',
      'Superior vena cava draining venous blood into the right atrium',
    ],
    rationale: 'Arteries always carry blood AWAY from the heart; the Pulmonary Artery is the key adult exception that transports deoxygenated blood from the right ventricle to pulmonary capillaries.',
    wrongReasons: [
      'Pulmonary veins carry OXYGENATED blood back from the lungs into the left atrium.',
      'The aorta carries oxygenated blood out of the left ventricle to systemic body organs.',
      'The superior vena cava empties deoxygenated systemic blood into the right atrium rather than leaving the right ventricle.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which heart valve separates the left atrium from the left ventricle and prevents backward regurgitation during ventricular systole?',
    answer: 'Bicuspid (mitral) valve',
    distractors: [
      'Tricuspid valve positioned on the right side of the heart',
      'Pulmonary semilunar valve guarding the right ventricular outflow',
      'Aortic semilunar valve leading into the systemic aorta',
    ],
    rationale: 'The left atrioventricular valve is the Bicuspid (Mitral) valve, whereas the Tricuspid valve separates the right atrium from the right ventricle.',
    wrongReasons: [
      'The tricuspid valve sits between the RIGHT atrium and RIGHT ventricle, not on the left side.',
      'The pulmonary semilunar valve separates the right ventricle from the pulmonary artery.',
      'The aortic semilunar valve sits between the left ventricle and the aorta, not between atrium and ventricle.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A resting athlete has a heart rate of 60 beats per minute and a stroke volume of 85 mL per beat. What is the athlete\'s exact Cardiac Output (CO = HR x SV) in liters per minute?',
    answer: '5.10 L/min',
    distractors: [
      '1.42 L/min dividing stroke volume by heart rate',
      '51.0 L/min misplacing the milliliter-to-liter decimal',
      '3.60 L/min assuming a fixed 60 mL stroke volume',
    ],
    rationale: 'Applying Cardiac Output = Heart Rate x Stroke Volume gives 60 bpm x 85 mL/beat = 5,100 mL/min; dividing by 1,000 mL/L yields exactly 5.10 L/min.',
    wrongReasons: [
      '1.42 divides 85 by 60 instead of multiplying heart rate times stroke volume.',
      '51.0 L/min divides 5,100 mL by 100 instead of 1,000 mL/L.',
      '3.60 L/min ignores the athlete\'s enhanced 85 mL stroke volume.',
    ],
    mathCheck: () => {
      assert(approx((60 * 85) / 1000, 5.1, 1e-4), 'teas-co-510lmin');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which specialized cardiac conduction structure in the upper right atrium acts as the heart\'s primary natural pacemaker?',
    answer: 'Sinoatrial (SA) node',
    distractors: [
      'Purkinje fibers lining the outer ventricular myocardium',
      'Left bundle branch descending the interventricular septum',
      'Coronary sinus draining venous blood from heart muscle',
    ],
    rationale: 'The Sinoatrial (SA) node spontaneously depolarizes fastest (60–100 bpm), initiating each normal electrical heartbeat before firing the AV node, Bundle of His, and Purkinje fibers.',
    wrongReasons: [
      'Purkinje fibers conduct rapid depolarization across ventricles at the end of the electrical pathway.',
      'Bundle branches relay impulses downward after the SA and AV nodes fire.',
      'The coronary sinus is a venous blood vessel rather than an electrical pacemaker node.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'During normal quiet inhalation, how does diaphragm contraction draw atmospheric air into human lungs according to Boyle\'s Law?',
    answer: 'Flattens downward, raising volume and lowering pressure',
    distractors: [
      'Relaxes upward, shrinking chest volume and raising pressure',
      'Pumps oxygen actively across bronchioles using ATP channels',
      'Seals the epiglottis tightly so air enters through the esophagus',
    ],
    rationale: 'Diaphragm contraction flattens it downward while external intercostals lift the ribs, increasing thoracic volume and lowering intrapulmonary pressure below atmospheric pressure so air flows inward.',
    wrongReasons: [
      'Upward diaphragm relaxation shrinks chest volume and drives EXHALATION, not inhalation.',
      'Air moves into alveoli passively down a pressure gradient rather than via ATP-driven bronchial pumps.',
      'Closing the epiglottis seals the trachea during swallowing and would block breathing completely.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Spirometry measures an adult\'s Tidal Volume (TV) = 500 mL, Inspiratory Reserve Volume (IRV) = 2,900 mL, Expiratory Reserve Volume (ERV) = 1,100 mL, and Residual Volume (RV) = 1,200 mL. What are the exact Vital Capacity (VC) and Total Lung Capacity (TLC)?',
    answer: 'VC = 4,500 mL; TLC = 5,700 mL',
    distractors: [
      'VC = 5,700 mL; TLC = 4,500 mL',
      'VC = 3,400 mL; TLC = 4,600 mL',
      'VC = 4,000 mL; TLC = 5,200 mL',
    ],
    rationale: 'Vital Capacity = TV + IRV + ERV = 500 + 2,900 + 1,100 = 4,500 mL; Total Lung Capacity adds Residual Volume: TLC = 4,500 + 1,200 = 5,700 mL.',
    wrongReasons: [
      'Total Lung Capacity is always larger than Vital Capacity because TLC includes trapped Residual Volume.',
      '3,400 mL equals Inspiratory Capacity (TV + IRV), omitting Expiratory Reserve Volume (1,100 mL).',
      '4,000 mL omits Tidal Volume (500 mL) from Vital Capacity.',
    ],
    mathCheck: () => {
      const vc = 500 + 2900 + 1100;
      const tlc = vc + 1200;
      assert(vc === 4500 && tlc === 5700, 'teas-spirometry-vc-tlc');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What vital role does **pulmonary surfactant** secreted by Type II alveolar cells play inside human lungs?',
    answer: 'Lowers alveolar surface tension to prevent collapse',
    distractors: [
      'Digests inhaled starch molecules inside the bronchioles',
      'Converts dissolved nitrogen gas directly into hemoglobin',
      'Hardens alveolar walls with calcium carbonate crystals',
    ],
    rationale: 'Pulmonary surfactant is a lipoprotein film that reduces water surface tension lining alveoli, keeping tiny air sacs open and reducing the work of breathing.',
    wrongReasons: [
      'Amylase digests starches in the mouth and small intestine, not surfactant in the lungs.',
      'Nitrogen gas is inert in normal respiration and is never converted into hemoglobin.',
      'Alveolar walls must stay paper-thin and flexible for passive gas diffusion, not calcified.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which brain region controls involuntary life-sustaining autonomic functions including breathing rhythm, heart rate, and blood-vessel tone?',
    answer: 'Medulla oblongata (brainstem)',
    distractors: [
      'Cerebellum coordinating fine balance and skeletal posture',
      'Occipital lobe processing visual color and edge patterns',
      'Prefrontal cortex planning abstract long-term decisions',
    ],
    rationale: 'The Medulla Oblongata at the base of the brainstem houses the core respiratory, cardiac, and vasomotor autonomic control centers.',
    wrongReasons: [
      'The cerebellum refines motor coordination and balance rather than driving automatic breathing rhythm.',
      'The occipital lobe processes primary visual input rather than heart rate or ventilation.',
      'The prefrontal cortex governs executive reasoning rather than involuntary brainstem reflexes.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Activating the **Sympathetic** division of the Autonomic Nervous System ("fight-or-flight") triggers which combined physiological response?',
    answer: 'Higher heart rate, dilated bronchioles and pupils',
    distractors: [
      'Slower heart rate, constricted pupils, active digestion',
      'Immediate skeletal paralysis and halted epinephrine release',
      'Bronchoconstriction paired with increased gastric motility',
    ],
    rationale: 'Sympathetic stimulation (norepinephrine/epinephrine) prepares the body for threat by raising heart rate, dilating bronchioles for oxygen intake, dilating pupils, and slowing GI digestion.',
    wrongReasons: [
      'Slower heart rate, constricted pupils, and active digestion are hallmark Parasympathetic ("rest-and-digest") responses.',
      'Sympathetic activation increases alertness and releases adrenal epinephrine rather than causing paralysis.',
      'Bronchoconstriction and high gut motility reflect Parasympathetic dominance, not Sympathetic arousal.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What function does the lipid-rich **myelin sheath** wrapping neuronal axons serve during nerve impulse transmission?',
    answer: 'Insulates axons to speed saltatory action potentials',
    distractors: [
      'Synthesizes red blood cells directly inside peripheral nerves',
      'Blocks all sodium ions permanently to halt nerve signals',
      'Replaces synaptic neurotransmitters between adjacent neurons',
    ],
    rationale: 'Myelin sheaths (formed by Schwann cells in PNS and oligodendrocytes in CNS) electrically insulate axons so impulses leap rapidly between Nodes of Ranvier (saltatory conduction).',
    wrongReasons: [
      'Red blood cells are produced in red bone marrow (hematopoiesis), not by axonal myelin.',
      'Myelin speeds signal propagation by concentrating voltage-gated sodium channels at Nodes of Ranvier.',
      'Chemical neurotransmitters are still required to bridge synaptic clefts between neurons.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which comparison accurately distinguishes Skeletal, Cardiac, and Smooth muscle tissue in the human body?',
    answer: 'Skeletal=voluntary striated; Cardiac=involuntary; Smooth=non-striated',
    distractors: [
      'Smooth muscle is voluntary and striated inside upper arm biceps',
      'Cardiac muscle is non-striated and controlled voluntarily on demand',
      'Skeletal muscle lacks striations and lines digestive organ walls',
    ],
    rationale: 'Skeletal muscle is voluntary, striated, and multinucleated; Cardiac muscle is involuntary, striated, and branched with intercalated discs; Smooth muscle is involuntary and non-striated inside hollow organs.',
    wrongReasons: [
      'Upper-arm biceps consist of voluntary striated skeletal muscle, not smooth muscle.',
      'Cardiac muscle is striated and involuntary—driven autonomously by the SA node.',
      'Digestive organ walls are lined by non-striated involuntary smooth muscle, not skeletal muscle.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'During the sliding-filament mechanism of skeletal muscle contraction, which ion released from the sarcoplasmic reticulum binds to troponin to expose actin binding sites for myosin?',
    answer: 'Calcium ions (Ca2+)',
    distractors: [
      'Iron ions (Fe2+) bound inside circulating erythrocytes',
      'Chloride ions (Cl-) dissolved in extracellular plasma',
      'Iodide ions (I-) concentrated inside thyroid follicles',
    ],
    rationale: 'Action potentials trigger sarcoplasmic reticulum release of Ca2+, which binds troponin, shifts tropomyosin off actin active sites, and enables ATP-powered myosin cross-bridge cycling.',
    wrongReasons: [
      'Iron ions bind oxygen inside hemoglobin rather than triggering sarcomere troponin shifts.',
      'Chloride ions help maintain osmotic and inhibitory membrane balance rather than binding troponin.',
      'Iodide ions are used to synthesize thyroid hormones T3 and T4, not skeletal muscle contraction.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How do **Osteoblasts** and **Osteoclasts** maintain healthy skeletal remodeling and serum calcium balance?',
    answer: 'Osteoblasts build bone matrix; Osteoclasts resorb bone',
    distractors: [
      'Osteoblasts break down bone; Osteoclasts build new bone matrix',
      'Both cells exclusively synthesize elastic cartilage inside ears',
      'Osteoblasts dissolve calcium while Osteoclasts pump blood',
    ],
    rationale: 'Osteoblasts ("Build") secrete osteoid and mineralize new bone matrix, whereas large multinucleated Osteoclasts ("Crush") break down old bone matrix and release Ca2+ into blood.',
    wrongReasons: [
      'This swaps the two bone cell lineages: Osteoblasts build matrix while Osteoclasts resorb it.',
      'Chondroblasts/chondrocytes maintain cartilage; osteoblasts and osteoclasts remodel mineralized bone.',
      'Neither bone cell type pumps blood, and osteoclasts (not osteoblasts) release calcium via bone resorption.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is the structural distinction between a **Tendon** and a **Ligament** in the musculoskeletal system?',
    answer: 'Tendons connect muscle to bone; ligaments join bone to bone',
    distractors: [
      'Tendons join bone to bone; ligaments connect muscle to skin',
      'Ligaments generate contractile force while tendons store marrow',
      'Both terms refer strictly to synovial lubricating joint fluid',
    ],
    rationale: 'Dense regular connective tissue forms Tendons anchoring skeletal muscles onto bones to transmit pull, whereas Ligaments stabilize joints by linking bone directly to bone.',
    wrongReasons: [
      'This reverses the classic attachment rule: Tendons link muscle-to-bone and Ligaments link bone-to-bone.',
      'Skeletal muscle fibers generate contractile force and bone cavities hold marrow, not ligaments or tendons.',
      'Synovial fluid lubricates diarthrodial joints and is distinct from fibrous tendons and ligaments.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A patient\'s arterial blood pressure reads 126/78 mmHg. Using Mean Arterial Pressure MAP = (SBP + 2 x DBP) / 3, what is the exact MAP?',
    answer: '94 mmHg',
    distractors: [
      '102 mmHg averaging systolic and diastolic equally',
      '48 mmHg computing pulse pressure instead of MAP',
      '110 mmHg weighting systolic pressure twice instead of diastolic',
    ],
    rationale: 'Because the heart spends ~2/3 of each cycle in diastole, MAP = (126 + 2 x 78) / 3 = (126 + 156) / 3 = 282 / 3 = 94 mmHg.',
    wrongReasons: [
      '102 mmHg takes a simple 50/50 average instead of weighting diastolic pressure twice.',
      '48 mmHg is Pulse Pressure (SBP - DBP = 126 - 78), not Mean Arterial Pressure.',
      '110 mmHg computes (2 x 126 + 78) / 3, wrongly double-weighting systole.',
    ],
    mathCheck: () => {
      assert(approx((126 + 2 * 78) / 3, 94, 1e-6), 'teas-map-94');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In standard anatomical directional terminology, the human wrist is **distal** to the elbow, and the sternum is **anterior** to the vertebral column. What do "distal" and "anterior" mean?',
    answer: 'Farther from trunk attachment; toward the front',
    distractors: [
      'Closer to the shoulder joint; toward the back surface',
      'Above the head level; closer to the vertical midline',
      'Deep beneath the ribs; strictly on the left side only',
    ],
    rationale: 'Distal means farther along a limb from its point of trunk attachment (opposite of proximal), while anterior (ventral) means toward the front of the body (opposite of posterior/dorsal).',
    wrongReasons: [
      'Closer to the trunk is proximal and toward the back is posterior—reversing both terms.',
      'Above is superior and toward the midline is medial rather than distal and anterior.',
      'Deep describes distance from body surface and left/right denotes laterality rather than distal/anterior.',
    ],
  },

  // --- Topic 3.2: Human A&P II — Endocrine, GI, Renal, Immune, Integumentary & Repro (16 items) ---
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'After a high-carbohydrate meal raises blood glucose, which pancreatic cells and hormone lower glucose back toward normal via Negative Feedback?',
    answer: 'Pancreatic beta cells secreting Insulin',
    distractors: [
      'Pancreatic alpha cells secreting Glucagon to release glycogen',
      'Adrenal cortex secreting Aldosterone to retain sodium ions',
      'Parathyroid glands secreting PTH to resorb bone calcium',
    ],
    rationale: 'Elevated blood glucose stimulates pancreatic islet beta cells to release Insulin, which prompts muscle, adipose, and liver cells to absorb glucose and store glycogen.',
    wrongReasons: [
      'Glucagon from alpha cells RAISES low blood glucose during fasting rather than lowering post-meal glucose.',
      'Aldosterone regulates renal sodium reabsorption and potassium excretion, not post-meal glucose.',
      'Parathyroid hormone elevates low serum calcium rather than regulating blood glucose.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Where are Antidiuretic Hormone (ADH / vasopressin) and Oxytocin synthesized, and which gland stores and releases them into the bloodstream?',
    answer: 'Synthesized in Hypothalamus; released by Posterior Pituitary',
    distractors: [
      'Synthesized inside the Kidneys; released by the Thyroid gland',
      'Synthesized in Posterior Pituitary; stored inside the Spleen',
      'Synthesized in Pancreatic islets; released by the Gallbladder',
    ],
    rationale: 'Hypothalamic neurosecretory cells manufacture both ADH and Oxytocin and transport them down axons to the Posterior Pituitary for storage and release on demand.',
    wrongReasons: [
      'Kidneys are a target organ for ADH (collecting ducts) and do not synthesize ADH or Oxytocin.',
      'The Posterior Pituitary stores and secretes these hormones without synthesizing them, and the spleen is lymphatic.',
      'Pancreatic islets make insulin/glucagon and the gallbladder stores bile, unrelated to ADH/Oxytocin.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which segment of the human gastrointestinal tract performs the VAST MAJORITY of chemical digestion and nutrient absorption via finger-like Villi and microvilli?',
    answer: 'Small intestine (duodenum, jejunum, ileum)',
    distractors: [
      'Esophagus propelling swallowed boluses via peristalsis',
      'Large intestine (colon) absorbing remaining water and electrolytes',
      'Stomach churning chyme exclusively with hydrochloric acid',
    ],
    rationale: 'The Small Intestine combines pancreatic enzymes and bile with enormous surface area created by circular folds, villi, and microvilli to absorb over 90% of digested nutrients.',
    wrongReasons: [
      'The esophagus serves strictly as a muscular transport conduit with virtually no nutrient absorption.',
      'The large intestine reclaims water, absorbs vitamin K from flora, and compacts feces after nutrients are absorbed.',
      'The stomach initiates protein digestion via pepsin/HCl but absorbs almost no macronutrients.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the distinct digestive relationship between the **Liver** and the **Gallbladder** regarding bile?',
    answer: 'Liver produces bile; Gallbladder stores and concentrates it',
    distractors: [
      'Gallbladder manufactures bile; Liver digests it into starch',
      'Both organs exclusively secrete hydrochloric acid into the stomach',
      'Liver stores insulin while Gallbladder filters urinary urea',
    ],
    rationale: 'Hepatocytes in the Liver synthesize bile (which emulsifies dietary fats into tiny droplets), and the Gallbladder stores, concentrates, and releases bile into the duodenum when fatty chyme arrives.',
    wrongReasons: [
      'The gallbladder only stores and concentrates bile—hepatocytes in the liver actually synthesize it.',
      'Parietal cells in the stomach lining secrete hydrochloric acid, not the liver or gallbladder.',
      'Pancreatic beta cells secrete insulin and kidneys filter urinary urea.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which digestive enzyme present in human saliva begins chemical breakdown of complex starches into maltose inside the mouth?',
    answer: 'Salivary amylase',
    distractors: [
      'Gastric pepsin activated strictly at pH 2 in the stomach',
      'Pancreatic lipase digesting triglycerides in the duodenum',
      'Renal renin regulating systemic arterial blood pressure',
    ],
    rationale: 'Salivary amylase initiates carbohydrate (starch) hydrolysis right in the oral cavity during chewing before being inactivated by stomach acid.',
    wrongReasons: [
      'Pepsin digests proteins inside the strongly acidic stomach, not starches in the mouth.',
      'Lipase breaks down fats primarily in the small intestine rather than starches in saliva.',
      'Renin is a kidney enzyme activating the RAAS blood-pressure pathway, not a salivary enzyme.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Inside each kidney Nephron, where does initial non-selective pressure filtration of water, glucose, ions, and urea out of blood plasma occur?',
    answer: 'Glomerulus inside Bowman\'s capsule',
    distractors: [
      'Urinary bladder storing finished urine prior to voiding',
      'Urethra conducting urine out of the lower pelvic floor',
      'Renal calyx collecting final filtrate from collecting ducts',
    ],
    rationale: 'High hydrostatic pressure in the Glomerular capillary tuft forces water and small solutes into Bowman\'s capsule while keeping large plasma proteins and blood cells inside circulation.',
    wrongReasons: [
      'The urinary bladder is a muscular storage reservoir located far downstream of nephron filtration.',
      'The urethra is the final exit tube carrying finished urine out of the body.',
      'Renal calyces funnel finished urine from collecting ducts into the renal pelvis and ureters.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'When arterial blood pressure drops sharply during hemorrhage, the kidneys release **Renin** to activate the RAAS cascade, culminating in **Aldosterone** secretion. How does Aldosterone raise blood pressure?',
    answer: 'Promotes renal sodium and water reabsorption',
    distractors: [
      'Triggers massive urinary water loss to shrink blood volume',
      'Dilates systemic arterioles widely to drop vascular resistance',
      'Halts red blood cell oxygen binding across pulmonary capillaries',
    ],
    rationale: 'Aldosterone from the adrenal cortex stimulates renal distal tubules and collecting ducts to reabsorb Na+ (water follows osmotically) while excreting K+, expanding plasma volume and raising blood pressure.',
    wrongReasons: [
      'Losing urinary water would lower blood volume and worsen hypotension rather than correcting it.',
      'The RAAS hormone Angiotensin II strongly CONSTRICTS arterioles rather than dilating them.',
      'Aldosterone regulates fluid/electrolyte balance without impairing hemoglobin oxygen binding.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which immune defense belongs to **Innate (non-specific)** immunity rather than **Adaptive (specific)** immunity?',
    answer: 'Intact skin, stomach acid, and phagocytic neutrophils',
    distractors: [
      'Memory B-lymphocytes producing measles-specific IgG antibodies',
      'Cytotoxic CD8+ T-cells recognizing a specific viral peptide',
      'Plasma cells cloned after receiving an annual mRNA vaccine',
    ],
    rationale: 'Innate immunity provides immediate, non-specific first- and second-line defense via physical barriers (skin/mucus), chemical barriers (HCl/lysozyme), inflammation, fever, NK cells, and phagocytes.',
    wrongReasons: [
      'Antigen-specific memory B-cells and IgG antibodies are hallmarks of Adaptive Humoral immunity.',
      'Antigen-specific Cytotoxic CD8+ T-cells belong to Adaptive Cell-Mediated immunity rather than rapid nonspecific Innate defenses.',
      'Vaccine-induced plasma cell antibody responses exemplify acquired Adaptive immunity.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which lymphocytes mature in bone marrow and differentiate into Plasma Cells that secrete pathogen-specific **Antibodies (Immunoglobulins)**?',
    answer: 'B-lymphocytes (B-cells)',
    distractors: [
      'Cytotoxic T-lymphocytes maturing inside the thymus gland',
      'Erythrocytes carrying iron-rich hemoglobin molecules',
      'Platelets (thrombocytes) forming fibrin clotting plugs',
    ],
    rationale: 'B-cells mediate Humoral Adaptive Immunity by maturing in red bone marrow and differentiating into antibody-secreting Plasma Cells and long-lived Memory B-cells upon antigen activation.',
    wrongReasons: [
      'T-cells mature in the thymus and mediate cell-mediated immunity without secreting free antibodies.',
      'Erythrocytes are enucleated red blood cells specialized for O2/CO2 transport, not immunity.',
      'Platelets initiate hemostasis and blood clotting rather than secreting immunoglobulins.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Receiving ready-made maternal IgG antibodies across the placenta or via breast milk provides a newborn with which exact class of immunity?',
    answer: 'Naturally acquired passive immunity',
    distractors: [
      'Artificially acquired active immunity via vaccination',
      'Naturally acquired active immunity after surviving infection',
      'Artificially acquired passive immunity via IV antivenom',
    ],
    rationale: 'Because the infant receives preformed antibodies naturally from the mother without generating its own memory cells, this protection is Naturally Acquired Passive Immunity.',
    wrongReasons: [
      'Vaccines stimulate the recipient\'s own immune system artificially (Artificially Acquired Active Immunity).',
      'Naturally Acquired Active Immunity requires the recipient to mount an immune response to a natural infection.',
      'IV antivenom or monoclonal antibody infusions represent Artificially Acquired Passive Immunity.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In the Integumentary System, what key structural difference separates the outermost **Epidermis** from the underlying **Dermis**?',
    answer: 'Epidermis is avascular epithelium; Dermis holds vessels & glands',
    distractors: [
      'Epidermis holds deep sweat glands and dense blood capillaries',
      'Dermis consists solely of dead keratin scales without any nerves',
      'Hypodermis sits above the epidermis exposed directly to air',
    ],
    rationale: 'The Epidermis is avascular stratified squamous epithelium rich in keratin and melanocytes, whereas the thicker Dermis beneath it contains blood vessels, sensory nerves, hair follicles, and sweat/sebaceous glands.',
    wrongReasons: [
      'Sweat glands, hair roots, and capillary beds reside in the Dermis rather than the avascular Epidermis.',
      'Dead keratinized cells form the Epidermal stratum corneum, not the vascular, innervated Dermis.',
      'The Hypodermis (subcutaneous adipose layer) lies deepest beneath the Dermis, not on the outside.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does human skin regulate body temperature when core temperature climbs above 37°C during summer exercise?',
    answer: 'Cutaneous vasodilation and evaporative eccrine sweating',
    distractors: [
      'Cutaneous vasoconstriction and rapid skeletal shivering',
      'Closing all sweat pores to trap metabolic heat internally',
      'Halting blood flow to the dermis while increasing thyroid output',
    ],
    rationale: 'Cooling relies on Negative Feedback: dermal blood vessels dilate (vasodilation) to radiate heat at the skin surface while eccrine sweat glands secrete watery sweat that absorbs heat upon evaporation.',
    wrongReasons: [
      'Vasoconstriction and shivering conserve and generate heat during cold exposure, not overheating.',
      'Trapping heat internally would rapidly precipitate dangerous hyperthermia or heat stroke.',
      'Reducing dermal perfusion and raising metabolic thyroid output would worsen overheating.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'During the human menstrual cycle, a sharp mid-cycle surge of which anterior pituitary hormone directly triggers **Ovulation** (release of the mature oocyte from the ovary)?',
    answer: 'Luteinizing Hormone (LH)',
    distractors: [
      'Calcitonin lowering circulating blood calcium levels',
      'Erythropoietin stimulating bone marrow red-cell growth',
      'Gastrin prompting parietal hydrochloric acid release',
    ],
    rationale: 'Rising estrogen switches to brief positive feedback around Day 14, triggering a dramatic anterior pituitary LH surge that ruptures the mature ovarian follicle to release the oocyte.',
    wrongReasons: [
      'Calcitonin from the thyroid regulates bone calcium homeostasis rather than ovarian cycles.',
      'Erythropoietin from the kidneys stimulates red blood cell production during hypoxia.',
      'Gastrin stimulates gastric acid secretion inside the stomach rather than ovulation.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Where in the female reproductive tract does fertilization of an oocyte by a sperm cell normally occur?',
    answer: 'Fallopian tube (oviduct / uterine tube)',
    distractors: [
      'Cervical canal opening into the vaginal vault',
      'Myometrial smooth muscle wall of the lower uterus',
      'Ovarian medullary cortex prior to follicle rupture',
    ],
    rationale: 'Fertilization typically takes place in the ampulla of the Fallopian tube before the dividing zygote travels down to implant in the uterine endometrium.',
    wrongReasons: [
      'Sperm traverse the cervix to ascend into the uterus and fallopian tubes rather than fertilizing inside the cervix.',
      'The blastocyst implants into the inner uterine endometrium after fertilization has already occurred in the tube.',
      'The oocyte must be ovulated out of the ovary into the fallopian tube before meeting sperm.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Unlike most endocrine loops that use Negative Feedback, childbirth contractions (Oxytocin) and blood clotting represent **Positive Feedback**. How does Positive Feedback behave?',
    answer: 'Amplifies the initial stimulus until a clear endpoint',
    distractors: [
      'Reverses the initial deviation immediately back to baseline',
      'Operates exclusively during nighttime sleep deprivation',
      'Prevents platelet aggregation during arterial lacerations',
    ],
    rationale: 'Positive feedback amplifies a physiological cascade—such as stronger cervical stretch triggering more Oxytocin and stronger contractions—until an abrupt endpoint (delivery of the baby) breaks the loop.',
    wrongReasons: [
      'Reversing a deviation back toward a set point defines Negative Feedback, not Positive Feedback.',
      'Positive feedback acts in specific physiological endpoints like labor, lactation, and clotting, not sleep deprivation.',
      'Clotting is a classic Positive Feedback cascade that accelerates platelet plug and fibrin formation.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What vital circulatory and immune functions does the **Lymphatic System** perform across human tissues?',
    answer: 'Returns excess interstitial fluid and filters pathogens',
    distractors: [
      'Pumps oxygenated arterial blood directly under high pressure',
      'Synthesizes digestive pepsin and hydrochloric acid in lymph nodes',
      'Transmits rapid electrical nerve impulses across skeletal muscles',
    ],
    rationale: 'Lymphatic vessels reclaim leaked interstitial fluid (plus dietary fats via intestinal lacteals), filter pathogens through lymphocyte-rich lymph nodes, and return lymph to subclavian veins.',
    wrongReasons: [
      'The heart and arterial tree pump high-pressure oxygenated blood; lymph moves gently via low-pressure valves.',
      'Gastric glands in the stomach secrete pepsin and HCl, not lymph nodes.',
      'Peripheral motor neurons transmit electrical action potentials to skeletal muscles.',
    ],
  },

  // --- Topic 3.3: Cell Biology, Macromolecules, Mitosis/Meiosis & Punnett Genetics (14 items) ---
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which cellular organelle converts energy from glucose and oxygen into usable **ATP** during aerobic cellular respiration?',
    answer: 'Mitochondrion',
    distractors: [
      'Lysosome digesting worn-out organelles with hydrolytic enzymes',
      'Centriole organizing mitotic spindle fibers during division',
      'Smooth endoplasmic reticulum synthesizing membrane phospholipids',
    ],
    rationale: 'Mitochondria carry out the Krebs (citric acid) cycle and oxidative phosphorylation across inner cristae membranes to generate the bulk of cellular ATP.',
    wrongReasons: [
      'Lysosomes degrade cellular debris and pathogens rather than synthesizing bulk aerobic ATP.',
      'Centrioles anchor spindle microtubules during cell division rather than running the Krebs cycle.',
      'Smooth ER synthesizes lipids, stores Ca2+, and detoxifies drugs rather than running oxidative phosphorylation.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which match correctly pairs ALL four major biological macromolecules with their fundamental monomer building blocks?',
    answer: 'Carbs=monosaccharides; Lipids=fatty acids; Proteins=amino acids; Nucleic=nucleotides',
    distractors: [
      'Carbs=amino acids; Proteins=monosaccharides; Lipids=nucleotides; Nucleic=glycerol',
      'Carbs=nucleotides; Lipids=amino acids; Proteins=fatty acids; Nucleic=glucose',
      'All four macromolecules are assembled strictly from identical glucose chains',
    ],
    rationale: 'Carbohydrates polymerize monosaccharides (glucose), Lipids assemble glycerol + fatty acids, Proteins fold amino acid chains, and Nucleic Acids (DNA/RNA) link nucleotides.',
    wrongReasons: [
      'This scrambles amino acids onto carbs and monosaccharides onto proteins.',
      'Nucleotides belong to DNA/RNA and amino acids belong to proteins, not vice versa.',
      'Glucose forms polysaccharides like glycogen and starch, not proteins, lipids, or DNA.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How do human **Mitosis** and **Meiosis** differ in daughter-cell count and chromosome number?',
    answer: 'Mitosis: 2 identical diploid (46); Meiosis: 4 unique haploid (23)',
    distractors: [
      'Mitosis: 4 unique haploid (23); Meiosis: 2 identical diploid (46)',
      'Both divisions yield 2 identical haploid cells containing 23 chromosomes',
      'Mitosis doubles chromosomes to 92 while Meiosis keeps 46 identical',
    ],
    rationale: 'Mitosis performs one division for somatic tissue repair/growth (2 genetically identical diploid cells, 2n = 46), whereas Meiosis performs two divisions with crossing-over to produce 4 unique haploid gametes (n = 23).',
    wrongReasons: [
      'This statement completely reverses the daughter-cell count and ploidy outcomes of Mitosis and Meiosis.',
      'Mitosis preserves diploid 46 chromosomes and Meiosis yields 4 unique cells rather than 2 identical ones.',
      'Normal human somatic cells remain 46 (not 92) and gametes halve to 23 (not 46).',
    ],
    mathCheck: () => {
      assert(46 / 2 === 23, 'teas-meiosis-haploid-23');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A segment of a DNA template strand reads 3\'-TAC-GGT-CTA-5\'. What exact complementary **mRNA** sequence is synthesized during Transcription?',
    answer: '5\'-AUG-CCA-GAU-3\'',
    distractors: [
      '5\'-ATG-CCA-GAT-3\' retaining Thymine inside mRNA',
      '5\'-UAC-GGU-CUA-3\' copying the identical strand instead of complementing',
      '5\'-AUG-GGU-GAU-3\' mispairing guanine with guanine',
    ],
    rationale: 'RNA pairs A->U, T->A, C->G, and G->C: TAC -> AUG, GGT -> CCA, CTA -> GAU, yielding 5\'-AUG-CCA-GAU-3\' with Uracil replacing Thymine.',
    wrongReasons: [
      'RNA never contains Thymine (T); Adenine on DNA always transcribes to Uracil (U) in mRNA.',
      '5\'-UAC-GGU-CUA-3\' simply swaps T for U without forming complementary base pairs.',
      'Guanine always pairs with Cytosine (G -> C), never with Guanine.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Cystic fibrosis is inherited as an autosomal recessive trait (ff). If TWO unaffected heterozygous carrier parents (Ff x Ff) have a child, what is the exact probability their child inherits cystic fibrosis?',
    answer: '25% (1 in 4 chance)',
    distractors: [
      '50% (2 in 4 chance)',
      '75% (3 in 4 chance)',
      '0% because neither parent displays symptoms',
    ],
    rationale: 'A monohybrid Punnett square for Ff x Ff yields 1 FF (unaffected) : 2 Ff (unaffected carriers) : 1 ff (affected)—an exact 1/4 = 25% probability.',
    wrongReasons: [
      '50% is the probability of producing an unaffected heterozygous carrier (Ff), not affected ff.',
      '75% is the probability of an unaffected dominant phenotype (FF or Ff).',
      'Two asymptomatic heterozygous carriers can each pass a recessive f allele to produce an affected ff child.',
    ],
    mathCheck: () => {
      const outcomes = ['FF', 'Ff', 'Ff', 'ff'];
      assert(approx(outcomes.filter((g) => g === 'ff').length / outcomes.length, 0.25, 1e-6), 'teas-punnett-ff-25pct');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'In an autosomal dominant disorder (Dd = affected; dd = unaffected), an affected heterozygous father (Dd) and an unaffected mother (dd) plan a pregnancy. What percentage of their children are expected to inherit the disorder?',
    answer: '50% expected affected (Dd)',
    distractors: [
      '25% expected affected',
      '75% expected affected',
      '100% expected affected',
    ],
    rationale: 'Crossing Dd x dd yields two Dd (affected) and two dd (unaffected) outcomes—an exact 2/4 = 50% probability per pregnancy.',
    wrongReasons: [
      '25% applies to two heterozygous recessive carriers (Aa x Aa -> aa), not a Dd x dd test cross.',
      '75% requires two heterozygous dominant parents (Dd x Dd).',
      '100% requires a homozygous dominant parent (DD x dd).',
    ],
    mathCheck: () => {
      const outcomes = ['Dd', 'Dd', 'dd', 'dd'];
      assert(approx(outcomes.filter((g) => g.includes('D')).length / 4, 0.50, 1e-6), 'teas-punnett-dom-50pct');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'In human ABO blood types (codominant I^A and I^B, recessive i), a parent with heterozygous Type A blood (I^A i) and a parent with heterozygous Type B blood (I^B i) can produce children with which possible blood phenotypes?',
    answer: 'Types A, B, AB, or O (all four types)',
    distractors: [
      'Strictly Type AB blood only across every pregnancy',
      'Strictly Type A or Type B with zero chance of Type O',
      'Strictly Type O blood because both parents carry allele i',
    ],
    rationale: 'Crossing I^A i x I^B i yields four equally likely genotypes: 25% I^A I^B (Type AB), 25% I^A i (Type A), 25% I^B i (Type B), and 25% ii (Type O).',
    wrongReasons: [
      'Type AB (I^A I^B) represents only 25% of possible genotypes from this cross.',
      'Because both parents carry a recessive i allele, there is a 25% chance of Type O (ii).',
      'Type O (ii) occurs in 25% of outcomes, alongside Types A, B, and AB.',
    ],
    mathCheck: () => {
      const genotypes = ['AB', 'Ai', 'Bi', 'ii'];
      assert(genotypes.length === 4 && new Set(genotypes).size === 4, 'teas-abo-4-phenotypes');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What happens to a human red blood cell placed inside a strongly **hypertonic** (high-salt) extracellular solution?',
    answer: 'Water exits by osmosis, causing the cell to crenate (shrivel)',
    distractors: [
      'Water rushes inward rapidly until the red blood cell lyses (bursts)',
      'Zero net water movement occurs because concentrations stay equal',
      'The cell divides immediately by mitosis to double its volume',
    ],
    rationale: 'Water moves osmotically from lower solute concentration (inside the RBC) toward higher solute concentration (the hypertonic salt solution), dehydrating and shriveling (crenating) the cell.',
    wrongReasons: [
      'Water rushing inward to burst (lyse) a red blood cell happens in a HYPOTONIC solution, not hypertonic.',
      'Zero net water movement defines an ISOTONIC solution such as 0.9% normal saline.',
      'Mature human red blood cells lack nuclei and cannot undergo mitosis.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does **Active Transport** across a cell\'s plasma membrane differ from **Passive Diffusion** (or Facilitated Diffusion)?',
    answer: 'Uses ATP to pump solutes against a concentration gradient',
    distractors: [
      'Moves solutes down a gradient with zero cellular ATP energy',
      'Occurs exclusively through simple lipid gaps without proteins',
      'Operates solely on water molecules moving toward high salt',
    ],
    rationale: 'Active transport (such as the Na+/K+ ATPase pump) expends ATP energy to move ions or molecules UPHILL from lower to higher concentration, whereas passive diffusion moves downhill energy-free.',
    wrongReasons: [
      'Moving downhill from high to low concentration without ATP defines Passive or Facilitated Diffusion.',
      'Active transport requires specialized membrane carrier pump proteins fueled by ATP.',
      'Passive water movement down its osmotic gradient defines Osmosis, not Active Transport.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which phase of Mitosis aligns duplicated sister chromatids cleanly along the cell\'s central equatorial plate prior to separation?',
    answer: 'Metaphase',
    distractors: [
      'Prophase condensing chromatin as the nuclear envelope dissolves',
      'Anaphase pulling separated chromosomes toward opposite poles',
      'Telophase rebuilding two new nuclear membranes around poles',
    ],
    rationale: 'Remember PMAT: Prophase (prepare/condense), Metaphase ("Middle" equatorial alignment), Anaphase ("Apart" toward poles), and Telophase (two new nuclei).',
    wrongReasons: [
      'Prophase precedes Metaphase and condenses DNA before chromosomes align at the equator.',
      'Anaphase follows Metaphase by pulling sister chromatids apart toward opposite poles.',
      'Telophase is the final mitotic phase reforming nuclear envelopes after separation.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which fundamental feature distinguishes **Prokaryotic** cells (such as bacteria) from **Eukaryotic** cells (such as human hepatocytes)?',
    answer: 'Prokaryotes lack a membrane-bound nucleus and organelles',
    distractors: [
      'Prokaryotes contain zero DNA and zero protein-making ribosomes',
      'Eukaryotes lack plasma membranes surrounding their cytoplasm',
      'Prokaryotes carry multiple mitochondria inside a double nucleus',
    ],
    rationale: 'Prokaryotes possess circular DNA in a nucleoid, plasma membranes, and ribosomes, but lack a membrane-bound nucleus, mitochondria, ER, and Golgi apparatus present in Eukaryotes.',
    wrongReasons: [
      'Prokaryotes definitely contain genomic DNA and ribosomes to synthesize their own proteins.',
      'Every living cell—both prokaryotic and eukaryotic—is enclosed by a phospholipid plasma membrane.',
      'Mitochondria and a double-membraned nucleus are defining features of Eukaryotic cells, not Prokaryotes.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why are **antibiotics** such as penicillin effective against bacterial strep throat yet completely ineffective against viral influenza?',
    answer: 'Antibiotics target bacterial cell walls/ribosomes absent in viruses',
    distractors: [
      'Viruses possess thick peptidoglycan walls impenetrable to all drugs',
      'Bacteria are non-living protein capsules lacking any metabolism',
      'Antibiotics destroy human red blood cells rather than pathogens',
    ],
    rationale: 'Antibiotics disrupt prokaryotic structures like bacterial peptidoglycan cell walls or 70S ribosomes; viruses are acellular particles that lack cell walls and hijack host cells instead.',
    wrongReasons: [
      'Peptidoglycan cell walls belong to bacteria—viruses lack cell walls completely.',
      'Viruses (not bacteria) are acellular obligate intracellular parasites lacking independent metabolism.',
      'Therapeutic antibiotics target prokaryotic bacterial structures selectively rather than destroying human RBCs.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Where in a eukaryotic cell do **Transcription** (DNA -> mRNA) and **Translation** (mRNA -> polypeptide) occur respectively?',
    answer: 'Transcription in the nucleus; Translation at ribosomes',
    distractors: [
      'Transcription inside lysosomes; Translation inside the Golgi',
      'Both Transcription and Translation occur strictly inside mitochondria',
      'Translation in the nucleus; Transcription at smooth ER lipids',
    ],
    rationale: 'Nuclear DNA is transcribed into mRNA inside the Nucleus, then exported through nuclear pores to cytosolic or Rough-ER Ribosomes where tRNA decodes codons into proteins (Translation).',
    wrongReasons: [
      'Lysosomes digest cellular waste and Golgi packages vesicles; neither performs Transcription or Translation.',
      'Nuclear genes transcribe in the nucleus and translate on ribosomes (mitochondria handle only tiny mtDNA).',
      'This reverses the two steps and assigns Transcription incorrectly to lipid-making Smooth ER.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'In a classic Mendelian dihybrid cross between two doubly heterozygous individuals (AaBb x AaBb) with independent assortment, what fraction of offspring express BOTH dominant phenotypes?',
    answer: '9/16 (56.25%)',
    distractors: [
      '3/16 (18.75%)',
      '1/16 (6.25%)',
      '12/16 (75.00%)',
    ],
    rationale: 'Independent assortment produces the classic 9 : 3 : 3 : 1 phenotypic ratio (3/4 x 3/4 = 9/16 = 56.25% displaying both dominant traits).',
    wrongReasons: [
      '3/16 represents offspring showing one dominant trait and one recessive trait.',
      '1/16 represents only the doubly homozygous recessive phenotype (aabb) rather than the double-dominant 9/16 class.',
      '12/16 (75%) applies to a single-trait monohybrid cross (Aa x Aa), not two independent traits.',
    ],
    mathCheck: () => {
      assert(approx((3 / 4) * (3 / 4), 9 / 16, 1e-6), 'teas-dihybrid-9-16');
    },
  },

  // --- Topic 3.4: General Chemistry — Atoms, Bonding, pH, Molarity & Reactions (14 items) ---
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A neutral atom of Sodium-23 has Atomic Number 11 and Mass Number 23. How many protons, neutrons, and electrons does it contain?',
    answer: '11 protons, 12 neutrons, 11 electrons',
    distractors: [
      '11 protons, 23 neutrons, 11 electrons',
      '12 protons, 11 neutrons, 12 electrons',
      '23 protons, 11 neutrons, 23 electrons',
    ],
    rationale: 'Atomic Number = 11 protons (and 11 electrons in a neutral atom); Neutrons = Mass Number - Atomic Number = 23 - 11 = 12 neutrons.',
    wrongReasons: [
      '23 is the combined Mass Number (protons + neutrons), not the neutron count alone.',
      '12 protons defines Magnesium, not Sodium (Atomic Number 11).',
      'An atomic number of 23 protons defines Vanadium (V) rather than Sodium (Na, 11 protons).',
    ],
    mathCheck: () => {
      assert(23 - 11 === 12, 'teas-na23-neutrons-12');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Carbon-12 and Carbon-14 are **isotopes** of carbon. What subatomic count is identical between them, and what differs?',
    answer: 'Same 6 protons; different neutron counts (6 vs. 8)',
    distractors: [
      'Same neutron counts; different proton numbers (6 vs. 8)',
      'Different atomic numbers giving two separate elements',
      'Identical mass numbers differing only in electron shells',
    ],
    rationale: 'Isotopes of an element always share the exact same Atomic Number (6 protons for Carbon) while differing strictly in their number of Neutrons (12 - 6 = 6 vs. 14 - 6 = 8).',
    wrongReasons: [
      'Changing proton count from 6 to 8 transforms Carbon into Oxygen rather than creating an isotope.',
      'Isotopes belong to the same element and therefore share the exact same atomic number.',
      'Differing only in electrons creates an Ion rather than an Isotope.',
    ],
    mathCheck: () => {
      assert(12 - 6 === 6 && 14 - 6 === 8, 'teas-c12-c14-isotopes');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Lemon juice measures pH 2 while rainwater measures pH 5. How many times greater is the hydrogen-ion [H+] concentration in lemon juice than in rainwater?',
    answer: '1,000 times greater [H+]',
    distractors: [
      '3 times greater [H+]',
      '30 times greater [H+]',
      '100 times greater [H+]',
    ],
    rationale: 'Because pH is a base-10 logarithmic scale, a 3-unit drop from pH 5 to pH 2 represents 10^(5 - 2) = 10^3 = 1,000 times higher [H+] concentration.',
    wrongReasons: [
      '3 times treats the logarithmic pH scale linearly instead of raising 10 to the 3rd power.',
      '30 times multiplies 3 by 10 instead of computing 10^3 = 1,000.',
      '100 times corresponds to a 2-unit pH difference (10^2), not a 3-unit difference.',
    ],
    mathCheck: () => {
      assert(Math.pow(10, 5 - 2) === 1000, 'teas-ph-1000x');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A lab technician dilutes 60 mL of a 3.0 M HCl stock solution with water to prepare a 0.5 M working solution (M1V1 = M2V2). What is the final total volume V2?',
    answer: '360 mL final total volume',
    distractors: [
      '180 mL final total volume',
      '10 mL final total volume',
      '300 mL final total volume',
    ],
    rationale: 'Applying M1V1 = M2V2: (3.0 M)(60 mL) = (0.5 M)(V2) -> 180 = 0.5 * V2 -> V2 = 180 / 0.5 = 360 mL total solution (requiring 300 mL of added water).',
    wrongReasons: [
      '180 mL multiplies 3.0 x 60 without dividing by the target 0.5 M concentration.',
      '10 mL divides 60 by 6 instead of multiplying 60 by 6 when diluting from 3.0 M down to 0.5 M.',
      '300 mL is the volume of ADDED water (360 - 60), not the final total solution volume V2.',
    ],
    mathCheck: () => {
      assert(approx((3.0 * 60) / 0.5, 360, 1e-4), 'teas-m1v1-360ml');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does an **Ionic Bond** (as in NaCl) differ fundamentally from a **Covalent Bond** (as in H2O or O2)?',
    answer: 'Ionic transfers electrons; Covalent shares electron pairs',
    distractors: [
      'Ionic shares protons equally; Covalent transfers neutrons',
      'Covalent bonds form exclusively between two alkali metals',
      'Ionic bonds never dissolve in polar liquid water',
    ],
    rationale: 'Ionic bonds form via electrostatic attraction after a metal transfers valence electrons to a nonmetal, whereas Covalent bonds share valence electron pairs between nonmetals.',
    wrongReasons: [
      'Chemical bonds involve valence electrons, never transferring nuclear protons or neutrons.',
      'Covalent bonds join nonmetal atoms (such as C, H, O, N) rather than two alkali metals.',
      'Many ionic salts like NaCl readily dissociate into ions inside polar water.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why does liquid water exhibit unusually high specific heat capacity, strong cohesion, and lower density as solid ice than liquid water?',
    answer: 'Extensive intermolecular Hydrogen Bonding between polar H2O',
    distractors: [
      'Nonpolar covalent symmetry eliminating all partial charges',
      'Metallic sea-of-electrons conduction across oxygen atoms',
      'Complete absence of dipole moments in liquid water',
    ],
    rationale: 'Oxygen\'s high electronegativity creates polar H2O dipoles that form extensive Hydrogen Bonds—absorbing large thermal energy and locking ice into a spacious open crystal lattice.',
    wrongReasons: [
      'Water is strongly POLAR (bent geometry), not nonpolar or symmetrically uncharged.',
      'Metallic bonding occurs in metals like copper and iron, not in molecular H2O.',
      'Water possesses a strong permanent molecular dipole essential for hydrogen bonding.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which set of whole-number coefficients balances the combustion equation: ___ CH4 + ___ O2 -> ___ CO2 + ___ H2O?',
    answer: '1 CH4 + 2 O2 -> 1 CO2 + 2 H2O',
    distractors: [
      '1 CH4 + 1 O2 -> 1 CO2 + 2 H2O',
      '2 CH4 + 2 O2 -> 2 CO2 + 4 H2O',
      '1 CH4 + 3 O2 -> 1 CO2 + 2 H2O',
    ],
    rationale: 'Balancing C (1 = 1), H (4 = 2 x 2), and O (2 x 2 = 4 on left; 2 + 2 = 4 on right) yields 1 CH4 + 2 O2 -> 1 CO2 + 2 H2O obeying Conservation of Mass.',
    wrongReasons: [
      '1 O2 supplies only 2 oxygen atoms on the left while products require 4 oxygen atoms.',
      '2 O2 supplies only 4 oxygen atoms while 2 CO2 + 4 H2O require 8 oxygen atoms.',
      '3 O2 supplies 6 oxygen atoms on the left versus only 4 oxygen atoms on the right.',
    ],
    mathCheck: () => {
      // C: 1=1, H: 4=4, O: 2*2 = 2 + 2*1
      assert(1 === 1 && 4 === 2 * 2 && 2 * 2 === 2 + 2, 'teas-balance-ch4');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which phase change converts a solid directly into a gas (such as dry ice CO2 forming vapor at room temperature) without passing through a liquid state?',
    answer: 'Sublimation',
    distractors: [
      'Condensation cooling vapor into liquid droplets',
      'Deposition converting gas directly into solid frost',
      'Evaporation vaporizing a surface liquid into gas',
    ],
    rationale: 'Sublimation is the direct phase transition from Solid -> Gas bypassing liquid, whereas its reverse (Gas -> Solid) is Deposition.',
    wrongReasons: [
      'Condensation describes the Gas -> Liquid transition rather than Solid -> Gas.',
      'Deposition is the exact reverse process (Gas -> Solid), such as frost forming on cold glass.',
      'Evaporation transitions an existing Liquid into Gas rather than starting from a Solid.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What occurs during an **acid-base neutralization reaction** such as HCl + NaOH -> NaCl + H2O?',
    answer: 'Acid and base react to yield a salt and water',
    distractors: [
      'Hydrogen gas explodes to create pure elemental sodium metal',
      'Solution pH always drops strictly to zero regardless of amounts',
      'Total mass doubles as new oxygen atoms materialize spontaneously',
    ],
    rationale: 'Strong acids (H+ donors) and strong bases (OH- donors) neutralize each other to form liquid water (H2O) plus an ionic salt (NaCl), moving pH toward 7.',
    wrongReasons: [
      'Neutralization forms stable ionic NaCl salt and water, never explosive sodium metal or H2 gas.',
      'Mixing equivalent strong acid and strong base shifts pH toward neutral 7 rather than dropping to 0.',
      'Law of Conservation of Mass forbids creating extra atoms or doubling total mass.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which change represents a **Chemical Change** rather than a reversible **Physical Change**?',
    answer: 'Iron rusting into iron oxide in moist air',
    distractors: [
      'Liquid water boiling into steam at 100°C',
      'Table salt dissolving completely into warm water',
      'Crushing a solid antacid tablet into fine white powder',
    ],
    rationale: 'Rusting (oxidation of Fe with O2 to form Fe2O3) breaks and forms chemical bonds to produce a brand-new substance, whereas boiling, dissolving, and crushing keep chemical identities unchanged.',
    wrongReasons: [
      'Boiling changes physical state from liquid to vapor while every molecule remains H2O.',
      'Dissolving salt separates ions physically; evaporating water recovers original NaCl.',
      'Crushing alters particle size physically without changing chemical composition.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'How many moles of glucose are dissolved in 2.5 liters of a 0.40 M (molar) intravenous glucose solution?',
    answer: '1.0 mole of glucose',
    distractors: [
      '6.25 moles of glucose dividing volume by molarity',
      '0.16 moles of glucose dividing molarity by volume',
      '2.90 moles of glucose adding molarity plus liters',
    ],
    rationale: 'Because Molarity M = moles / Liters, rearranging gives moles = M x L = 0.40 mol/L x 2.5 L = 1.0 mole of glucose.',
    wrongReasons: [
      '6.25 divides 2.5 L by 0.40 M instead of multiplying M x L.',
      '0.16 divides 0.40 M by 2.5 L instead of multiplying.',
      'Adding 0.40 + 2.5 mixes incompatible units (mol/L and L).',
    ],
    mathCheck: () => {
      assert(approx(0.40 * 2.5, 1.0, 1e-6), 'teas-molarity-1mol');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why do elements positioned in the SAME vertical column (Group / Family) of the Periodic Table—such as Lithium, Sodium, and Potassium in Group 1—exhibit similar chemical reactivity?',
    answer: 'They share the same number of valence electrons',
    distractors: [
      'They possess identical total atomic mass and neutron counts',
      'They all occupy the exact same single electron energy shell',
      'They share identical proton numbers as isotopes of one atom',
    ],
    rationale: 'Elements in the same Periodic Group possess identical outer-shell Valence Electron counts (e.g., 1 valence electron in Group 1 alkali metals), governing how they form ions and bonds.',
    wrongReasons: [
      'Atomic mass increases substantially moving down a group from Lithium to Potassium.',
      'Horizontal Periods (rows)—not vertical Groups—share the same outermost electron energy shell.',
      'Each element has a unique Atomic Number (proton count); different elements are never isotopes of one another.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How does the **bicarbonate buffer system** (H2CO3 <-> H+ + HCO3-) stabilize human arterial blood pH tightly near 7.35–7.45?',
    answer: 'Absorbs excess H+ or OH- to resist sharp pH swings',
    distractors: [
      'Converts arterial blood into strong stomach hydrochloric acid',
      'Eliminates all dissolved carbon dioxide permanently from plasma',
      'Raises blood pH steadily above 11.0 during heavy exercise',
    ],
    rationale: 'Chemical buffer pairs contain a weak acid and conjugate base that reversibly bind excess H+ ions (forming H2CO3) or donate H+ ions to neutralize bases, keeping blood pH narrowly buffered.',
    wrongReasons: [
      'Blood pH must stay slightly alkaline (7.35–7.45); stomach acid pH 2 would be instantly fatal in blood.',
      'Plasma requires dissolved CO2/bicarbonate specifically to maintain acid-base buffering.',
      'Blood pH above 7.8 is lethal alkalosis; buffers prevent pH from climbing toward 11.0.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What happens to the rate of a chemical reaction inside a test tube when you INCREASE reactant temperature and reactant concentration?',
    answer: 'Reaction rate speeds up via more energetic collisions',
    distractors: [
      'Reaction rate stops completely because molecules freeze in place',
      'Activation energy doubles while molecular kinetic energy falls',
      'Products vanish as mass disappears from the closed test tube',
    ],
    rationale: 'Higher temperature boosts average kinetic energy (more collisions exceed Activation Energy), while higher concentration packs more reactant particles per volume—both accelerating collision frequency and reaction rate.',
    wrongReasons: [
      'Raising temperature accelerates molecular motion rather than freezing molecules.',
      'Heating increases kinetic energy without raising the reaction\'s intrinsic activation energy barrier.',
      'Reaction kinetics change speed without violating Conservation of Mass.',
    ],
  },

  // --- Topic 3.5: Scientific Reasoning & Experimental Design (10 items) ---
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A researcher tests whether 30 minutes of daily brisk walking lowers fasting blood glucose across 120 adults compared to 120 sedentary controls eating the exact same diet. Identify the **Independent Variable**.',
    answer: 'Daily brisk walking intervention',
    distractors: [
      'Measured fasting blood glucose level after 8 weeks',
      'Standardized daily diet held constant across all 240 adults',
      'The 120 sedentary adults serving as the baseline comparison group',
    ],
    rationale: 'The Independent Variable (IV) is the single experimental factor intentionally manipulated by the investigator (daily walking vs. none), whereas fasting glucose is the Dependent Variable.',
    wrongReasons: [
      'Fasting blood glucose is the measured outcome—the Dependent Variable.',
      'The uniform diet kept identical for everyone is a Controlled Variable (constant), not the IV.',
      'The sedentary cohort represents the Control Group rather than the manipulated variable itself.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why do clinical trials include a **Placebo Control Group** alongside the active-medication treatment group?',
    answer: 'Isolates true drug efficacy from expectation or natural recovery',
    distractors: [
      'Reduces total trial cost by measuring outcomes on zero participants',
      'Guarantees the experimental drug receives FDA approval automatically',
      'Eliminates the need to standardize patient dosage timing',
    ],
    rationale: 'A placebo control group provides an untreated baseline matching psychological expectation and natural healing over time, proving whether the active drug outperforms placebo.',
    wrongReasons: [
      'Placebo participants are carefully measured identically to treatment participants.',
      'Control groups frequently reveal that experimental drugs perform NO better than placebo.',
      'Standardizing dosing schedules and constants across both arms remains mandatory.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A student tests a new plant nutrient by giving Plant A nutrient + 12 hours of sunlight and Plant B plain water + 4 hours of sunlight. Why is this experimental conclusion scientifically invalid?',
    answer: 'Sunlight acts as a Confounding Variable alongside nutrient',
    distractors: [
      'Plants require zero sunlight to perform cellular photosynthesis',
      'Plain water cannot serve as a baseline comparison treatment',
      'Two plants are always too large a sample to measure accurately',
    ],
    rationale: 'Varying BOTH nutrient AND sunlight simultaneously creates a Confounding Variable—it is impossible to determine whether growth differences came from the nutrient or the extra 8 hours of sunlight.',
    wrongReasons: [
      'Sunlight directly drives photosynthesis and heavily influences plant growth.',
      'Plain water is an ideal baseline control as long as sunlight and soil remain identical.',
      'Two plants is far too SMALL a sample (not too large), alongside the confounding sunlight flaw.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the essential characteristic of a valid scientific **Hypothesis**?',
    answer: 'Testable and falsifiable prediction linking variables',
    distractors: [
      'Unquestionable personal belief incapable of being disproven',
      'Vague poetic statement containing zero measurable outcomes',
      'Final mathematical law accepted without ever collecting data',
    ],
    rationale: 'A scientific hypothesis must make a clear, testable, and falsifiable "if-then" prediction that empirical data can either support or refute.',
    wrongReasons: [
      'Claims that cannot be tested or falsified fall outside empirical scientific inquiry.',
      'Scientific hypotheses require concrete, measurable dependent outcomes rather than vague poetry.',
      'Hypotheses precede data collection and are tested empirically before broader theories form.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why does **Double-Blinding** (neither participants nor evaluating clinicians know who receives active drug vs. placebo) strengthen a medical trial?',
    answer: 'Prevents both participant placebo and researcher observer bias',
    distractors: [
      'Prevents scientists from ever analyzing the final collected numbers',
      'Eliminates informed consent paperwork before patient enrollment',
      'Doubles the physical medication dose given to every volunteer',
    ],
    rationale: 'Double-blinding blocks expectations from distorting symptom reporting (participant bias) AND blocks clinicians from subconsciously scoring treatment patients more favorably (observer bias).',
    wrongReasons: [
      'Blinding codes are safely unmasked for statistical analysis once data collection concludes.',
      'Ethical double-blind trials strictly require full voluntary informed consent beforehand.',
      'Blinding conceals group assignment without altering medication dosage strength.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'On a standard scientific line graph following the DRY MIX convention, which axis plots the **Independent Variable** and which axis plots the **Dependent Variable**?',
    answer: 'Independent on x-axis (horizontal); Dependent on y-axis (vertical)',
    distractors: [
      'Independent on y-axis (vertical); Dependent on x-axis (horizontal)',
      'Both variables plotted simultaneously along the horizontal x-axis',
      'Independent placed inside the title; Dependent omitted completely',
    ],
    rationale: 'The DRY MIX mnemonic encodes Dependent/Responding on the Y-axis (vertical) and Manipulated/Independent on the X-axis (horizontal).',
    wrongReasons: [
      'Putting Independent on the y-axis reverses standard scientific graphing conventions.',
      'Two-variable plots require separate perpendicular horizontal (x) and vertical (y) axes.',
      'Both variables must be plotted clearly on labeled axes rather than omitting the Dependent Variable.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How does **Accuracy** differ from **Precision** when evaluating three repeated readings of a calibrated 10.0 g lab weight yielding 8.11 g, 8.12 g, and 8.11 g?',
    answer: 'High Precision (tightly clustered), Low Accuracy (far from 10.0 g)',
    distractors: [
      'High Accuracy (on target), Low Precision (widely scattered)',
      'Both High Accuracy and High Precision matching 10.0 g',
      'Neither Accurate nor Precise because readings cluster closely',
    ],
    rationale: 'Readings of 8.11, 8.12, and 8.11 g agree tightly with each other (High Precision / reproducibility) yet miss the true 10.0 g mark by ~1.9 g (Low Accuracy—indicating a miscalibrated scale).',
    wrongReasons: [
      'Missing 10.0 g by nearly 2 grams means Low Accuracy, while 0.01 g spread means High Precision.',
      'The readings are nearly 20% off the true 10.0 g standard, ruling out High Accuracy.',
      'Tight clustering within 0.01 g specifically defines High Precision.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is a study enrolling 1,500 randomly assigned patients far more statistically reliable than an otherwise identical pilot study enrolling only 8 patients?',
    answer: 'Larger sample size shrinks random sampling error',
    distractors: [
      'Small 8-patient studies always falsify laboratory glassware measurements',
      'Large samples eliminate the need for a placebo control group',
      'Random assignment works only when sample sizes exceed 10,000',
    ],
    rationale: 'Increasing sample size n minimizes random chance fluctuation and outlier distortion, tightening confidence intervals and improving generalizability to the broader population.',
    wrongReasons: [
      'Small pilots suffer from high random sampling variance rather than broken laboratory glassware.',
      'Even huge trials still require control groups to separate treatment effects from natural trends.',
      'Random assignment works across moderate and large trials alike without requiring 10,000 subjects.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In scientific method terminology, what should a researcher do when well-controlled experimental data repeatedly CONTRADICTS their original hypothesis?',
    answer: 'Reject or revise the hypothesis to fit verified evidence',
    distractors: [
      'Delete unfavorable trials until the remaining subset fits the guess',
      'Ignore the data and publish the original hypothesis as proven law',
      'Alter raw thermometer numbers slightly to match expectations',
    ],
    rationale: 'Scientific integrity requires letting empirical evidence drive conclusions—contradictory data refutes the initial hypothesis and prompts designing a revised hypothesis.',
    wrongReasons: [
      'Deleting unfavorable measurements after data collection constitutes scientific misconduct (cherry-picking) and invalidates experimental integrity.',
      'Publishing a contradicted hypothesis as proven law violates every norm of scientific validity.',
      'Fabricating or altering raw measurements is severe research fraud.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'T3', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A lab measures enzyme reaction velocity across pH 2, 4, 6, 7, 8, and 10, peaking sharply at pH 7.0 (120 units/min) and dropping to 0 units/min at pH 2 and pH 10. What biochemical conclusion does the data support?',
    answer: 'Extreme acidity or alkalinity denatures this pH-7 optimal enzyme',
    distractors: [
      'This enzyme operates fastest inside pH 2 gastric stomach acid',
      'pH has zero measurable impact on protein enzyme folding',
      'Raising pH to 14 would double reaction speed to 240 units/min',
    ],
    rationale: 'Peak activity at pH 7.0 with total loss at pH 2 and pH 10 demonstrates an optimal neutral pH near 7.0 and loss of active-site shape (denaturation) at extreme pH values.',
    wrongReasons: [
      'Activity fell completely to 0 units/min at pH 2, disproving optimal performance in stomach acid.',
      'A swing from 120 down to 0 units/min proves pH strongly governs this enzyme\'s activity.',
      'Activity already dropped to 0 at pH 10, so extreme pH 14 would remain denatured at zero.',
    ],
  },

  // ===================== UNIT 4: ENGLISH & LANGUAGE USAGE (40 items) =====================
  // --- Topic 4.1: Spelling, Capitalization & Punctuation Conventions (9 items) ---
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which sentence uses apostrophes correctly for BOTH possession and contractions?',
    answer: 'It\'s clear the hospital updated its triage policy.',
    distractors: [
      'Its clear the hospital updated it\'s triage policy.',
      'It\'s clear the hospitals\' updated its\' triage policy.',
      'Its\' clear the hospital updated it\'s triage policy.',
    ],
    rationale: '"It\'s" contracts "It is," whereas the possessive pronoun "its" (belonging to the hospital) NEVER takes an apostrophe.',
    wrongReasons: [
      'This swaps the two forms: "Its" cannot mean "It is," and "it\'s" is never possessive.',
      '"Its\'" is never a valid English word, and singular "hospital" should not take plural possessive.',
      'Both "Its\'" and possessive "it\'s" are invalid apostrophe errors.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which sentence uses a **colon (:)** properly according to standard English punctuation conventions?',
    answer: 'Bring three items to clinicals: a watch, a pen, and a stethoscope.',
    distractors: [
      'Please bring: a watch, a pen, and a stethoscope to clinicals.',
      'The supplies required for clinicals are: a watch, a pen, and a stethoscope.',
      'Bring three items: to clinicals, including a watch and a stethoscope.',
    ],
    rationale: 'A formal colon must follow a COMPLETE independent clause ("Bring three items to clinicals") before introducing the explanatory list.',
    wrongReasons: [
      'Placing a colon directly after the transitive verb "bring" breaks the sentence before completing a clause.',
      'Placing a colon directly after the linking verb "are" splits the verb from its complement.',
      'Inserting a colon before the prepositional phrase "to clinicals" interrupts the main clause improperly.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Select the sentence that applies **affect** and **effect** accurately in a clinical pharmacology note.',
    answer: 'Dehydration can affect blood pressure, creating a dizzying effect.',
    distractors: [
      'Dehydration can effect blood pressure, creating a dizzying affect.',
      'Dehydration can affect blood pressure, creating a dizzying affect.',
      'Dehydration can effect blood pressure, creating a dizzying effect.',
    ],
    rationale: 'Use the RAVEN mnemonic: Affect = Verb ("to influence blood pressure") and Effect = Noun ("a dizzying outcome/effect").',
    wrongReasons: [
      'This option completely reverses the verb "affect" (to influence) and the noun "effect" (the clinical outcome).',
      'Using "affect" as the noun after "a dizzying" misuses the verb form.',
      'Using "effect" after "can" misuses the noun where the verb "affect" (influence) belongs.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which sentence follows standard English **capitalization** rules for medical titles and institutions?',
    answer: 'Dr. Rivera works as a cardiologist at Mercy General Hospital.',
    distractors: [
      'dr. Rivera works as a Cardiologist at Mercy general hospital.',
      'Dr. Rivera works as a Cardiologist at a Local Hospital in Spring.',
      'Doctor rivera works as a cardiologist at mercy general hospital.',
    ],
    rationale: 'Capitalize official titles directly before a proper name ("Dr. Rivera") and full proper institution names ("Mercy General Hospital"), while keeping generic occupation roles ("cardiologist") and seasons lowercase.',
    wrongReasons: [
      'Title "Dr." and every major word of "Mercy General Hospital" must be capitalized, while generic "cardiologist" stays lowercase.',
      'Generic nouns "cardiologist," "local hospital," and seasons ("spring") should not be capitalized.',
      'Proper names "Rivera" and "Mercy General Hospital" require initial capital letters.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which set of four commonly misspelled academic and clinical words is spelled 100% CORRECTLY?',
    answer: 'Receive, separate, accommodate, hemorrhage',
    distractors: [
      'Recieve, seperate, accomodate, hemorrage',
      'Receive, seperate, accommodate, hemmorhage',
      'Recieve, separate, acommodate, hemorrhage',
    ],
    rationale: 'Standard spelling rules yield: "receive" (i before e except after c), "separate" (a-r-a), "accommodate" (double c, double m), and "hemorrhage" (double r, h).',
    wrongReasons: [
      'All four words contain classic TEAS spelling traps ("ie" after c, "er," single m, missing h).',
      '"Seperate" and "hemmorhage" are misspelled forms of separate and hemorrhage.',
      '"Recieve" and "acommodate" violate the c-ei rule and double-c rule.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which sentence correctly repairs the **comma splice** in: "The thermometer beeped loudly, the nurse recorded 37.2°C in the chart"?',
    answer: 'The thermometer beeped loudly, so the nurse recorded 37.2°C.',
    distractors: [
      'The thermometer beeped loudly the nurse recorded 37.2°C.',
      'The thermometer beeped loudly, therefore, the nurse recorded 37.2°C.',
      'The thermometer beeped loudly; so the nurse recorded 37.2°C.',
    ],
    rationale: 'Joining two independent clauses with a comma plus a FANBOYS coordinating conjunction (", so") cleanly resolves a comma splice without creating a fused run-on.',
    wrongReasons: [
      'Removing the comma entirely creates a fused run-on sentence jamming two independent clauses together.',
      'Using ", therefore," between two complete clauses leaves a comma splice—conjunctive adverbs need a semicolon ("; therefore,").',
      'Pairing a semicolon directly with coordinating conjunction "so" is nonstandard punctuation.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which sentence punctuates a **complex list containing internal commas** cleanly using semicolons as super-commas?',
    answer: 'We visited clinics in Austin, Texas; Denver, Colorado; and Boise, Idaho.',
    distractors: [
      'We visited clinics in Austin, Texas, Denver, Colorado, and Boise, Idaho.',
      'We visited clinics in Austin; Texas, Denver; Colorado, and Boise; Idaho.',
      'We visited clinics in: Austin, Texas; Denver, Colorado; and Boise, Idaho.',
    ],
    rationale: 'When list items already contain internal commas (city, state), semicolons cleanly separate the major list items so readers never confuse cities and states.',
    wrongReasons: [
      'Using only commas blurs six place names together without showing clear city-state pairs.',
      'Putting semicolons between each city and its own state splits each pair incorrectly.',
      'Placing a colon directly after the preposition "in" violates formal colon rules.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Select the sentence that uses **there, their, and they\'re** accurately.',
    answer: 'They\'re placing their clipboards over there by the sink.',
    distractors: [
      'Their placing they\'re clipboards over there by the sink.',
      'There placing their clipboards over they\'re by the sink.',
      'They\'re placing there clipboards over their by the sink.',
    ],
    rationale: '"They\'re" = they are, "their" = possessive ownership of clipboards, and "there" = physical location by the sink.',
    wrongReasons: [
      'This swaps possessive "their" and contraction "they\'re" in the first two slots.',
      'Location "there" cannot start "they are placing," and "they\'re" cannot mark physical location.',
      'Possessive "their" and location "there" are inverted in the second half.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which plural possessive form correctly refers to a lounge shared by multiple nurses?',
    answer: 'The nurses\' lounge',
    distractors: [
      'The nurse\'s lounge (singular ownership by one nurse)',
      'The nurses lounge (omitting possessive apostrophe completely)',
      'The nurs\'es lounge (splitting the plural root word)',
    ],
    rationale: 'For regular plural nouns ending in -s ("nurses"), form the plural possessive by adding an apostrophe AFTER the final s ("nurses\'").',
    wrongReasons: [
      '"Nurse\'s" is singular possessive, indicating a lounge belonging to only one individual nurse.',
      'Omitting the apostrophe from "nurses" fails to mark grammatical plural possession over the locker room.',
      'Splitting "nurses" into "nurs\'es" is a nonstandard spelling error.',
    ],
  },

  // --- Topic 4.2: Sentence Structure, Clauses, Modifiers & Agreement (8 items) ---
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Choose the verb that agrees grammatically with the true subject: "Neither the head pharmacist nor the two lab technicians ___ aware of the freezer alarm."',
    answer: 'were',
    distractors: [
      'was matching the farther singular noun pharmacist',
      'is using singular present tense for a past event',
      'has been agreeing with singular pharmacist instead of technicians',
    ],
    rationale: 'With correlative pairs ("neither ... nor" / "either ... or"), the verb strictly matches the CLOSER subject—"two lab technicians" (plural) -> "were."',
    wrongReasons: [
      'Matching "was" to "head pharmacist" ignores the proximity rule for "neither ... nor."',
      '"Is" is singular and mismatches the plural nearer subject "technicians."',
      '"Has been" is singular and agrees incorrectly with the farther noun rather than "technicians."',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which revision eliminates the **dangling modifier** in: "Reviewing the EKG strip carefully, an irregular rhythm was spotted"?',
    answer: 'Reviewing the EKG strip carefully, the nurse spotted an irregular rhythm.',
    distractors: [
      'Reviewing the EKG strip carefully, an irregular rhythm appeared suddenly.',
      'Carefully reviewing the EKG strip, the monitor displayed an irregular rhythm.',
      'An irregular rhythm was spotted, reviewing the EKG strip carefully.',
    ],
    rationale: 'An EKG rhythm cannot "review" a strip; placing the human actor ("the nurse") directly after the introductory participial phrase fixes the dangling modifier cleanly.',
    wrongReasons: [
      'This still implies that "an irregular rhythm" itself was reviewing the EKG strip.',
      'A wall monitor does not "carefully review" its own strip—only a clinician does.',
      'Moving the participial phrase to the end leaves it dangling with no human reviewer named.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Identify the sentence classification of: "Although the emergency room was crowded, the triage nurse remained calm."',
    answer: 'Complex sentence (1 dependent + 1 independent clause)',
    distractors: [
      'Simple sentence containing only one single independent clause',
      'Compound sentence joining two independent clauses with FANBOYS',
      'Sentence fragment lacking any complete independent main clause',
    ],
    rationale: '"Although the emergency room was crowded" is a Dependent Clause (introduced by subordinator "although") paired with the Independent Clause "the triage nurse remained calm"—forming a Complex sentence.',
    wrongReasons: [
      'A Simple sentence contains zero dependent clauses, whereas "Although..." is a dependent clause.',
      'A Compound sentence joins two standalone independent clauses rather than one dependent and one independent.',
      'The second half ("the triage nurse remained calm") supplies a full independent main clause.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which sentence maintains strict **parallel structure** across all three listed clinical duties?',
    answer: 'The aide checks vitals, updates charts, and sanitizes rooms.',
    distractors: [
      'The aide checks vitals, updating charts, and to sanitize rooms.',
      'The aide checks vitals, charts are updated, and sanitizing rooms.',
      'The aide is checking vitals, updated charts, and room sanitization.',
    ],
    rationale: 'Matching all three list items in identical active present-tense verb form ("checks ..., updates ..., and sanitizes ...") achieves crisp parallel structure.',
    wrongReasons: [
      'Mixing present tense ("checks"), participle ("updating"), and infinitive ("to sanitize") breaks parallelism.',
      'Shifting into passive voice ("charts are updated") and gerund ("sanitizing") breaks parallel syntax.',
      'Mixing progressive verb, past verb, and noun phrase destroys grammatical symmetry.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which group of words is a **sentence fragment** rather than a complete English sentence?',
    answer: 'Because the lab courier arrived thirty minutes late.',
    distractors: [
      'The lab courier arrived thirty minutes late.',
      'Verify the patient\'s date of birth.',
      'After the shift ended, Jordan drove home.',
    ],
    rationale: 'Opening with subordinating conjunction "Because" turns the clause into a Dependent Clause that cannot stand alone without an attached Independent Clause.',
    wrongReasons: [
      'This contains a complete subject ("courier") and finite verb ("arrived") expressing a full thought.',
      'Imperative commands carry an understood subject ("You") and are grammatically complete sentences.',
      'This pairs the dependent clause cleanly with the independent clause "Jordan drove home."',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Select the sentence with correct **subject-verb agreement** involving an indefinite pronoun.',
    answer: 'Everyone on the surgical floor follows sterile protocol.',
    distractors: [
      'Everyone on the surgical floor follow sterile protocol.',
      'Each of the pediatric beds have freshly laundered linens.',
      'Somebody in the waiting rooms are asking for directions.',
    ],
    rationale: 'Singular indefinite pronouns ("everyone," "each," "somebody," "neither") ALWAYS take singular verbs ("follows," "has," "is") regardless of nearby plural nouns inside prepositional phrases.',
    wrongReasons: [
      'The singular indefinite pronoun "Everyone" requires the singular verb "follows," not the plural verb "follow."',
      'Singular "Each" (not plural "beds") is the true subject and requires "has."',
      'The singular indefinite pronoun "Somebody" (ignoring the prepositional phrase "rooms") requires the singular verb "is."',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which revision replaces wordy passive voice with clear, direct **active voice**?',
    answer: 'The respiratory therapist adjusted the oxygen flow rate.',
    distractors: [
      'The oxygen flow rate was adjusted by the respiratory therapist.',
      'An adjustment to the oxygen flow rate was being made.',
      'It was decided that the oxygen flow rate should be adjusted.',
    ],
    rationale: 'Active voice puts the actor ("The respiratory therapist") directly in the subject slot performing the clear verb ("adjusted"), improving clinical accountability and conciseness.',
    wrongReasons: [
      '"Was adjusted by" keeps the sentence in passive voice with the receiver as subject.',
      '"Was being made" uses passive voice and hides who adjusted the oxygen entirely.',
      '"It was decided ... should be adjusted" stacks two vague passive clauses with zero named actor.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which sentence uses the relative pronouns **who** versus **whom** correctly?',
    answer: 'The surgeon who performed the biopsy spoke with the family.',
    distractors: [
      'The surgeon whom performed the biopsy spoke with the family.',
      'Whom is scheduled to cover the overnight triage desk tonight?',
      'Give the lab slip to whomever arrives at the window first.',
    ],
    rationale: 'Test with he/him: "HE performed the biopsy" takes subject pronoun "who," whereas object positions ("spoke with HIM") take "whom."',
    wrongReasons: [
      '"Whom" is an object pronoun and cannot serve as the subject performing "performed."',
      '"HE is scheduled" requires subject pronoun "Who," not object pronoun "Whom."',
      '"HE arrives first" is the subject of the clause "whoever arrives first," requiring "whoever."',
    ],
  },

  // --- Topic 4.3: Writing Process, Cohesion, Transitions & Tone (8 items) ---
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Arrange the four core stages of the academic and clinical writing process in logical chronological order.',
    answer: 'Prewriting -> Drafting -> Revising -> Editing',
    distractors: [
      'Editing -> Drafting -> Prewriting -> Revising',
      'Drafting -> Editing -> Prewriting -> Revising',
      'Prewriting -> Editing -> Drafting -> Revising',
    ],
    rationale: 'Writers plan ideas and outlines first (Prewriting), compose full sentences (Drafting), refine macro structure/clarity (Revising), and polish surface grammar/spelling last (Editing).',
    wrongReasons: [
      'Editing spelling before drafting or brainstorming reverses the entire writing workflow.',
      'Brainstorming and outlining (Prewriting) belong at the start rather than after Editing.',
      'Polishing commas and spelling (Editing) happens last—after Drafting and Revising are complete.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Read this draft paragraph: "(1) Regular handwashing remains the simplest barrier against clinic infections. (2) Scrubbing with soap for 20 seconds removes transient pathogens effectively. (3) The hospital parking garage added thirty visitor spaces last April. (4) Alcohol rubs offer a rapid backup when hands are not visibly soiled." Which sentence violates paragraph unity and should be cut?',
    answer: 'Sentence 3 (about parking spaces)',
    distractors: [
      'Sentence 1 introducing the central hand-hygiene topic',
      'Sentence 2 specifying the 20-second soap-scrubbing mechanism',
      'Sentence 4 describing alcohol hand-rub alternatives',
    ],
    rationale: 'Sentence 3 jumps abruptly to parking garage spaces unrelated to the paragraph\'s hand-hygiene topic sentence and must be deleted during Revising to preserve unity.',
    wrongReasons: [
      'Sentence 1 serves as the essential topic sentence anchoring the entire paragraph.',
      'Sentence 2 directly explains how soap scrubbing prevents infection.',
      'Sentence 4 adds a directly relevant hand-hygiene alternative supporting Sentence 1.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Select the transition that best connects these two contrasting sentences: "Flu vaccination cannot prevent every respiratory cold; ___, it dramatically lowers severe influenza hospitalization rates."',
    answer: 'however',
    distractors: [
      'consequently signaling a direct cause-and-effect outcome',
      'similarly signaling two identical parallel effects',
      'for example introducing an illustration of colds',
    ],
    rationale: 'The second clause contrasts sharply with the limitation stated in the first clause, making the contrast transition "however" the exact logical connector.',
    wrongReasons: [
      '"Consequently" wrongly implies that failing to stop colds CAUSES lower flu hospitalizations.',
      '"Similarly" signals parallel agreement between two ideas rather than the direct contrast required in context.',
      '"For example" introduces a specific instance rather than contrasting a limitation with a major benefit.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which revision eliminates wordy redundancy in: "At this exact point in time, the clinic will repeat the blood test again due to the fact that the sample clotted"?',
    answer: 'The clinic will repeat the blood test because the sample clotted.',
    distractors: [
      'At this exact moment in time, the clinic will repeat again because it clotted.',
      'The clinic will repeat back the blood test again owing to the fact of clotting.',
      'Currently at this point in time now, repeating the test again is required.',
    ],
    rationale: 'Cutting filler ("At this exact point in time," "again" after "repeat," and "due to the fact that" -> "because") preserves 100% of the clinical meaning in half the words.',
    wrongReasons: [
      'Keeping "At this exact moment in time" and "repeat again" preserves wordy tautologies.',
      '"Repeat back ... again" and "owing to the fact of" remain needlessly redundant.',
      '"Currently at this point in time now" stacks four redundant time expressions together.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which wording maintains an appropriate **formal clinical register** for an official nursing incident report?',
    answer: 'The patient slipped on damp tile and sustained a minor wrist abrasion.',
    distractors: [
      'The patient totally wiped out on the wet floor and scraped up his wrist bad.',
      'Whoa, that hallway floor was crazy slick so the guy took a nasty spill!',
      'Our patient kinda tripped on damp tile, which was super unfortunate.',
    ],
    rationale: 'Formal clinical documentation requires objective, precise, slang-free language ("slipped on damp tile," "minor wrist abrasion") devoid of exclamations or colloquialisms.',
    wrongReasons: [
      'Colloquial slang ("totally wiped out," "scraped up bad") violates professional documentation standards.',
      'Interjections ("Whoa"), slang ("crazy slick," "nasty spill"), and exclamation points are informal.',
      'Casual hedges ("kinda," "super unfortunate") undermine objective clinical charting.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which task occurs strictly during the **Editing / Proofreading** stage rather than the **Revising** stage?',
    answer: 'Correcting misspelled words, comma splices, and capitalization',
    distractors: [
      'Reorganizing body paragraphs into chronological clinical order',
      'Deleting an off-topic paragraph to sharpen the central thesis',
      'Adding stronger peer-reviewed statistics to back a weak claim',
    ],
    rationale: 'Editing/Proofreading polishes surface mechanics (spelling, punctuation, capitalization, verb agreement), whereas Revising restructures paragraphs, unity, and supporting evidence.',
    wrongReasons: [
      'Reordering paragraphs for logical flow is a big-picture Revising task.',
      'Cutting off-topic content to strengthen thesis focus belongs to Revising.',
      'Expanding evidence to fortify an argument is a substantive Revising improvement.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A nurse educator writes a discharge leaflet explaining heart-failure fluid limits for elderly patients with sixth-grade reading fluency. Which sentence best adapts style for that audience?',
    answer: 'Weigh yourself every morning and call your clinic if you gain 2 pounds in one day.',
    distractors: [
      'Monitor diurnal mass fluctuations to detect acute hypervolemic decompensation.',
      'Assess quotidian edematous accrual secondary to diminished cardiac ejection fraction.',
      'Record somatic gravimetric indices to avert pulmonary interstitial transudation.',
    ],
    rationale: 'Short active sentences with concrete everyday words ("weigh yourself," "call your clinic," "2 pounds in one day") maximize patient comprehension and safety.',
    wrongReasons: [
      'Dense jargon ("diurnal mass fluctuations," "hypervolemic decompensation") obscures life-saving instructions.',
      '"Quotidian edematous accrual" is impenetrable to general patients at a sixth-grade reading level.',
      '"Somatic gravimetric indices" fails plain-language health literacy standards completely.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which transition accurately introduces a **cause-and-effect result** in: "Ice storms closed three rural access roads; ___, outpatient physical therapy visits moved to telehealth"?',
    answer: 'consequently',
    distractors: [
      'nevertheless implying visits moved despite clear sunny highways',
      'meanwhile suggesting two unrelated events happened by coincidence',
      'conversely signaling an exact opposite outcome',
    ],
    rationale: 'Road closures directly caused the shift to telehealth, so the causal-result transition "consequently" (or "therefore") expresses the relationship accurately.',
    wrongReasons: [
      '"Nevertheless" signals unexpected contrast rather than a direct logical consequence.',
      '"Meanwhile" indicates simultaneous timing without capturing the causal link.',
      '"Conversely" introduces a reversed counterpart rather than a direct result.',
    ],
  },

  // --- Topic 4.4: Vocabulary Acquisition, Context Clues & Word Precision (8 items) ---
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Read: "The rash proved **transient**, fading completely within three hours without leaving any scar." What does "transient" mean based on the context clue?',
    answer: 'Temporary and brief',
    distractors: [
      'Permanent and lifelong across decades',
      'Contagious through airborne respiratory droplets',
      'Painfully infected requiring surgical drainage',
    ],
    rationale: 'The restatement clue "fading completely within three hours" directly defines "transient" as short-lived and temporary.',
    wrongReasons: [
      'Fading in three hours is the exact opposite of permanent or lifelong.',
      'No mention of airborne contagion appears in the sentence.',
      'Healing cleanly without scarring directly contradicts the surrounding context clues describing severe surgical wound infection.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Read: "Unlike his **loquacious** colleague who chatted nonstop through orientation, Sam spoke only when asking concise clinical questions." What does "loquacious" mean?',
    answer: 'Very talkative',
    distractors: [
      'Shy and reluctant to speak aloud',
      'Forgetful about hospital safety codes',
      'Exhausted after overnight shift work',
    ],
    rationale: 'Both the contrast marker "Unlike" (contrasted with concise Sam) and the direct clue "chatted nonstop" establish that "loquacious" means excessively talkative.',
    wrongReasons: [
      'Shy and quiet describes Sam—the exact antonym of his loquacious colleague.',
      'Nothing in the sentence links talkativeness to forgetting safety codes.',
      'Exhaustion from overnight shifts is never suggested by the context clues.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which sentence uses the commonly confused pair **elicit** and **illicit** accurately?',
    answer: 'Calm open-ended questions help nurses elicit honest symptom histories.',
    distractors: [
      'Calm open-ended questions help nurses illicit honest symptom histories.',
      'Hospital security confiscated elicit prescription pads from the locked drawer.',
      'The screening questionnaire aims to illicit allergies before administering dye.',
    ],
    rationale: '"Elicit" is a verb meaning to draw out or evoke information, whereas "illicit" is an adjective meaning unlawful or forbidden.',
    wrongReasons: [
      '"Illicit" is an adjective meaning illegal and cannot act as the verb "draw out."',
      'Unlawful contraband requires the adjective "illicit," not the verb "elicit."',
      'Drawing out allergy history requires the verb "elicit," not "illicit."',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Choose the sentence that uses **principle** and **principal** accurately.',
    answer: 'Patient autonomy is a foundational ethical principle of modern nursing.',
    distractors: [
      'Patient autonomy is a foundational ethical principal of modern nursing.',
      'The principle investigator signed the grant budget before noon.',
      'We paid down the loan principle while following accounting principals.',
    ],
    rationale: '"Principle" (ending in -le like "rule") means a fundamental truth or moral rule, whereas "principal" means main/primary, school head, or loan balance.',
    wrongReasons: [
      'A foundational ethical standard or rule requires the spelling "principle," not "principal" (head or main).',
      'The primary ("main") research lead is the "principal investigator," not "principle."',
      'This swaps both words: loan balance is "principal" and accounting rules are "principles."',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Read: "Although the early chest X-ray findings were **ambiguous**, the high-resolution CT scan provided a clear, definitive diagnosis." What does "ambiguous" mean?',
    answer: 'Unclear or open to multiple interpretations',
    distractors: [
      'Unmistakably clear and certain on first glance',
      'Completely normal with zero visible shadows',
      'Rapidly spreading across both lung lobes',
    ],
    rationale: 'The contrast word "Although" pits "ambiguous" directly against "clear, definitive diagnosis," signaling that "ambiguous" means uncertain or unclear.',
    wrongReasons: [
      '"Clear and certain" defines the CT scan—the exact opposite of ambiguous.',
      'Ambiguous means open to more than one interpretation or clinically inconclusive, not confirmed completely normal.',
      'Rapid disease spread describes transmission velocity rather than unclear or inconclusive diagnostic test findings.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Select the sentence that distinguishes **compliment** from **complement** correctly.',
    answer: 'Physical therapy exercises complement surgical repair to speed recovery.',
    distractors: [
      'Physical therapy exercises compliment surgical repair to speed recovery.',
      'The charge nurse gave Eli a warm complement on his calm bedside manner.',
      'Her steady triage skills nicely compliment the team\'s clinical workflow.',
    ],
    rationale: '"Complement" (with an e, like "complete") means to enhance or complete together, whereas "compliment" (with an i) means praise or flattery.',
    wrongReasons: [
      'Exercises enhance and complete surgical recovery ("complement"), rather than praising surgery.',
      'Warm praise for bedside manner requires "compliment" with an i.',
      'Enhancing or completing clinical team workflow requires "complement" (with an e) rather than praising "compliment."',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Read: "Repeated antibiotic overuse can **exacerbate** drug resistance, making routine bacterial infections far harder to treat." What does "exacerbate" mean?',
    answer: 'Make a bad problem worse',
    distractors: [
      'Eliminate a clinical problem permanently',
      'Measure laboratory counts accurately',
      'Postpone treatment until symptoms vanish',
    ],
    rationale: 'The causal result "making routine infections far harder to treat" directly shows that "exacerbate" means to intensify or worsen an already negative condition.',
    wrongReasons: [
      'Eliminating a problem is the exact antonym of exacerbating it.',
      'Measuring counts has no connection to making infections harder to treat.',
      'Postponing scheduled care does not match the context clue of worsening or intensifying antibiotic resistance.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Read: "The nurse checked that the wheel locks remained **stationary** before helping the patient stand, then logged the transfer on clinic **stationery**." Which statement explains this homophone pair?',
    answer: 'Stationary = still/unmoving; Stationery = writing paper',
    distractors: [
      'Stationary = writing paper; Stationery = locked wheel position',
      'Both spellings are interchangeable synonyms for hospital furniture',
      'Stationary is plural while stationery is singular',
    ],
    rationale: 'Use the classic spelling cue: "stationAry" (A = At rest, unmoving object) versus "stationEry" (E = Envelopes and clinic writing paper).',
    wrongReasons: [
      'This reverses the two definitions of the homophone pair.',
      'The two spellings have completely distinct meanings and are never interchangeable.',
      'Neither word is a plural or singular inflection of the other.',
    ],
  },

  // --- Topic 4.5: Medical Greek & Latin Prefixes, Roots & Suffixes (7 items) ---
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Decoding from the suffix backward, what clinical condition does the medical term **tachycardia** denote?',
    answer: 'Abnormally fast heart rate',
    distractors: [
      'Abnormally slow resting heart rate',
      'Surgical removal of an inflamed heart valve',
      'Chronic inflammation of the liver parenchyma',
    ],
    rationale: 'Breaking apart tachy- (fast) + cardi (heart) + -ia (condition) translates cleanly to an abnormally rapid heart rate (> 100 bpm in resting adults).',
    wrongReasons: [
      'An abnormally slow heart rate is BRADYcardia (brady- = slow), not tachycardia.',
      'Surgical removal uses the suffix -ectomy rather than -ia.',
      'Liver inflammation is hepatitis (hepat- = liver + -itis = inflammation).',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What exact surgical distinction separates the three Greek suffixes **-ectomy**, **-otomy**, and **-ostomy**?',
    answer: '-ectomy=remove; -otomy=cut into; -ostomy=create opening',
    distractors: [
      '-ectomy=create opening; -otomy=remove; -ostomy=visual camera exam',
      'All three suffixes mean non-invasive ultrasound imaging',
      '-ectomy=inflammation; -otomy=enlargement; -ostomy=blood deficiency',
    ],
    rationale: 'Surgical suffixes encode exact procedures: -ectomy (excision/removal, e.g., appendectomy), -otomy (incision/cutting into, e.g., tracheotomy), and -ostomy (forming a new permanent/semi-permanent opening, e.g., colostomy).',
    wrongReasons: [
      'Visual endoscopic examination uses the suffix -scopy, and this swaps -ectomy and -ostomy.',
      'Ultrasound imaging uses -graphy/-gram rather than surgical cutting suffixes.',
      'Inflammation is -itis, enlargement is -megaly, and deficiency is -penia.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Using Greek roots, what does **hematuria** mean on a patient\'s urinalysis report?',
    answer: 'Presence of blood in the urine',
    distractors: [
      'Excessive glucose circulating in liver bile',
      'Inflammation of the outer rib periosteum',
      'Complete absence of urine production by kidneys',
    ],
    rationale: 'Combining hemat- (blood) + -uria (urine condition) defines the presence of red blood cells/blood in the urine.',
    wrongReasons: [
      'Excess glucose excreted in urine is called glycosuria, whereas hematuria specifically denotes blood in the urine.',
      'Inflammation of bone tissue combines the root oste- and suffix -itis (osteitis or osteomyelitis), not hematuria.',
      'Complete absence of urine production is anuria (an- = without + -uria = urine).',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Decode the symptom term **dyspnea** using its prefix and root word parts.',
    answer: 'Difficult or labored breathing',
    distractors: [
      'Complete temporary cessation of breathing',
      'Abnormally rapid heart rhythm during rest',
      'Severe joint pain affecting multiple fingers',
    ],
    rationale: 'Combining dys- (difficult, painful, labored) + -pnea (breathing) defines shortness of breath or labored breathing.',
    wrongReasons: [
      'Temporary cessation of breathing is APNEA (a- = without + -pnea = breathing).',
      'Rapid heart rhythm is tachycardia rather than a breathing (-pnea) symptom.',
      'Joint pain uses arthr- (joint) + -algia (pain) -> arthralgia.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A clinician notes **subcutaneous** injection and **hypoglycemia** on a chart. What do the Latin/Greek prefixes **sub-** and **hypo-** both indicate?',
    answer: 'Under, beneath, or below normal',
    distractors: [
      'Above, excessive, or beyond normal bounds',
      'Around, surrounding, or enclosing an organ',
      'Inside, within, or piercing the bloodstream',
    ],
    rationale: 'Latin "sub-" (under/beneath -> beneath the skin) and Greek "hypo-" (below/deficient -> low blood sugar) both express "under" or "below normal."',
    wrongReasons: [
      'Above or excessive corresponds to hyper- / super- / supra-, the exact opposite.',
      'Around or surrounding corresponds to peri- (as in pericardium) or circum-.',
      'Inside or within corresponds to endo- or intra- (as in intravenous).',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Decode the compound medical term **osteoarthritis** by breaking apart its root words and suffix.',
    answer: 'Inflammation of bone and joint',
    distractors: [
      'Surgical fusion of two spinal vertebrae',
      'Abnormal softening of hepatic liver tissue',
      'Visual inspection inside the bronchial airways',
    ],
    rationale: 'Reading from suffix backward: -itis (inflammation) + arthr- (joint) + oste/o (bone) = degenerative inflammation involving bone and joint.',
    wrongReasons: [
      'Surgical fixation/fusion uses the suffix -desis (arthrodesis), not -itis.',
      'Liver softening would combine hepat/o + -malacia, not osteo- or arthr-.',
      'Visual airway inspection is bronchoscopy (-scopy = visual exam).',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'T4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which pair correctly distinguishes the frequently confused roots **hepat/o** and **hemat/o**?',
    answer: 'hepat/o = liver; hemat/o = blood',
    distractors: [
      'hepat/o = blood; hemat/o = liver',
      'hepat/o = kidney; hemat/o = stomach',
      'hepat/o = lung; hemat/o = nerve',
    ],
    rationale: 'Hepat/o refers strictly to the liver (hepatitis, hepatomegaly), whereas hemat/o refers strictly to blood (hematology, hematoma).',
    wrongReasons: [
      'This reverses the two roots—hepatitis inflames the liver while hematology studies blood.',
      'Kidney uses nephr/o or ren/o, and stomach uses gastr/o.',
      'Lung uses pneum/o or pulmon/o, and nerve uses neur/o.',
    ],
  },
];

module.exports = { TEAS_ITEMS_SCI_ENG };
