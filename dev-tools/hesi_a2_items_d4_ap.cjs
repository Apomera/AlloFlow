#!/usr/bin/env node
'use strict';

// HESI A2 — Domain 4: Anatomy & Physiology (60 original items: HESI4.1=15, HESI4.2=15, HESI4.3=15, HESI4.4=15)
// Includes >= 16 Node-verified physiological calculation routines.

function mk(topicId, difficulty, prompt, answer, distractors, rationale, wrongReasons, verify) {
  return {
    unit: 4,
    topicId,
    practiceId: 'HESI-P4',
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

const HESI_ITEMS_D4 = [
  // =========================================================================
  // HESI4.1 Planes, Tissues, Integumentary & Musculoskeletal Systems (15)
  // =========================================================================
  mk('HESI4.1', 'foundational',
    'A CT scan slices the thorax horizontally into **superior** and **inferior** sections. Along which anatomical plane were these images acquired?',
    'Transverse (axial) plane',
    [
      'Midsagittal plane dividing equal right and left halves',
      'Coronal (frontal) plane dividing anterior from posterior',
      'Parasagittal plane dividing unequal right and left sides',
    ],
    'The **transverse (horizontal or axial) plane** runs perpendicular to the body\'s long axis, separating **superior (cranial)** structures from **inferior (caudal)** structures.',
    [
      'sagittal planes divide the body vertically into right and left portions.',
      'the frontal/coronal plane divides ventral (anterior) from dorsal (posterior) portions.',
      'parasagittal planes run vertically off-midline, still producing right and left sections.',
    ]),

  mk('HESI4.1', 'foundational',
    'In standard anatomical position (`erect, palms facing forward`), how is the **olecranon (elbow)** positioned relative to the **carpus (wrist)** and **acromion (shoulder)**?',
    'Proximal to the wrist and distal to the shoulder',
    [
      'Distal to the wrist and proximal to the shoulder',
      'Medial to the sternum and superficial to the epidermis',
      'Inferior to the tarsals and anterior to the patella',
    ],
    'Along appendicular limbs, **proximal** means closer to the point of trunk attachment (`shoulder -> elbow -> wrist -> fingers`), so the elbow is **proximal to the wrist** and **distal to the shoulder**.',
    [
      'this reverses proximal (nearer trunk attachment) and distal (farther from trunk).',
      'the sternum defines the anterior midline (`medial` to the arm), and epidermis is the outermost layer.',
      'tarsals (ankle) and patella (kneecap) are lower-extremity landmarks.',
    ]),

  mk('HESI4.1', 'foundational',
    'Which epithelial tissue lines pulmonary **alveoli** and glomerular **capillaries** to permit rapid passive diffusion of gases and solutes across a minimal barrier?',
    'Simple squamous epithelium',
    [
      'Keratinized stratified squamous epithelium',
      'Transitional urothelium stretching with volume',
      'Pseudostratified ciliated columnar epithelium',
    ],
    'A single ultra-thin flat cell layer—**simple squamous epithelium** (`endothelium` in vessels, `Type I pneumocytes` in alveoli)—minimizes diffusion distance (`Fick\'s Law`).',
    [
      'thick multi-layered keratinized stratified squamous forms tough protective *epidermis*, blocking rapid gas diffusion.',
      'transitional epithelium lines the *urinary bladder and ureters* to stretch without tearing.',
      'pseudostratified ciliated columnar lines the *trachea and upper respiratory tract* (`mucociliary escalator`).',
    ]),

  mk('HESI4.1', 'foundational',
    'Why does a shallow paper cut confined strictly to the **epidermis** cause pain without bleeding?',
    'The epidermis contains free nerve endings yet is completely avascular.',
    [
      'Epidermal keratinocytes rapidly phagocytose extravasated red blood cells.',
      'Arteries and veins run exclusively inside the outermost stratum corneum.',
      'Blood clotting platelets circulate only inside sebaceous hair follicles.',
    ],
    'Like all epithelia, the **epidermis is avascular** (lacking blood vessels, nourished by diffusion from dermal papillae capillaries)—bleeding occurs only if a cut penetrates into the vascular **dermis**!',
    [
      'keratinocytes synthesize waterproofing keratin rather than phagocytosing RBCs.',
      'stratum corneum consists of dead anucleate keratinized cells with zero blood vessels.',
      'platelets circulate intravascularly inside dermal and systemic vessels.',
    ]),

  mk('HESI4.1', 'moderate',
    'Which cutaneous glands secrete watery hypotonic sweat directly onto skin surfaces across the forehead, palms, and trunk to cool core body temperature via **evaporative heat loss**?',
    'Eccrine (merocrine) sudoriferous glands',
    [
      'Sebaceous holocrine glands secreting oily lipid sebum',
      'Ceruminous glands secreting protective earwax in the ear canal',
      'Apocrine axillary glands activating first at puberty',
    ],
    '**Eccrine sweat glands** distribute widely across the skin and release `99%`-water electrolyte sweat through pores for **thermoregulation**.',
    [
      'sebaceous glands empty lipid **sebum** into hair follicles to lubricate skin/hair rather than cool by evaporation.',
      'ceruminous glands are modified glands in the external auditory meatus making earwax.',
      'apocrine glands empty protein/lipid-rich secretions into axillary/groin hair follicles after puberty.',
    ]),

  mk('HESI4.1', 'foundational',
    'An adult human skeleton normally contains **`206` named bones**: **`80` in the axial skeleton** and **`126` in the appendicular skeleton**. Which bone listed below belongs to the **appendicular** skeleton?',
    'Clavicle (collarbone)',
    [
      'Sternum (breastbone)',
      'Sacrum at the vertebral base',
      'Hyoid bone in the anterior neck',
    ],
    'The **pectoral girdle (`clavicle + scapula`)**, pelvic girdle (`os coxae`), and upper/lower limb bones make up the `126`-bone **appendicular skeleton**, whereas skull, hyoid, auditory ossicles, vertebral column (`including sacrum`), sternum, and ribs make up the `80`-bone **axial skeleton**.',
    [
      'the sternum lies on the central thoracic axis (`axial skeleton`).',
      'the sacrum is part of the axial vertebral column (`pelvic hip bones are appendicular, sacrum is axial!`).',
      'the hyoid bone (supporting the tongue, articulating with no other bone!) is axial.',
    ],
    () => 80 + 126 === 206),

  mk('HESI4.1', 'moderate',
    'When serum ionized calcium (`Ca2+`) drops below homeostatic range, **parathyroid hormone (PTH)** activates which bone-remodeling cell type to resorb calcified matrix and liberate `Ca2+` into blood?',
    'Osteoclasts',
    [
      'Osteoblasts depositing fresh osteoid matrix',
      'Chondrocytes synthesizing avascular ear cartilage',
      'Melanocytes transferring pigment granules in skin',
    ],
    'Multinucleated ruffled-border **osteoclasts** secrete `HCl` and lysosomal proteases to dissolve hydroxyapatite bone mineral and release `Ca2+` into plasma (`whereas osteoblasts build bone`).',
    [
      '**osteoblasts** *build* bone (`depositing calcium from blood into bone` under calcitonin/mechanical load).',
      'chondrocytes maintain cartilage extracellular matrix, not bone mineral resorption.',
      'melanocytes synthesize UV-protective melanin in the stratum basale.',
    ]),

  mk('HESI4.1', 'foundational',
    'Where does adult **hematopoiesis** (production of erythrocytes, leukocytes, and platelets) occur primarily?',
    'Red bone marrow within axial spongy bone and proximal epiphyses',
    [
      'Yellow adipose marrow inside adult tibial diaphyseal shafts',
      'Dense cortical Haversian canals of mid-shaft compact bone',
      'Synovial joint fluid inside articular hyaline capsules',
    ],
    'In adults, active **red bone marrow** resides within trabecular **spongy (cancellous) bone** of the pelvis (`iliac crest`), sternum, vertebrae, ribs, skull, and proximal femur/humerus epiphyses.',
    [
      'yellow marrow in adult medullary cavities (`diaphysis`) stores triglycerides (`fat`) rather than active hematopoiesis.',
      'osteons (Haversian systems) carry blood vessels through compact cortical bone.',
      'synovial fluid lubricates diarthrodial joints and never produces blood cells.',
    ]),

  mk('HESI4.1', 'moderate',
    'During **skeletal muscle excitation-contraction coupling**, acetylcholine (`ACh`) triggers an action potential down T-tubules, releasing **`Ca2+`** from the sarcoplasmic reticulum. What protein does `Ca2+` bind directly to uncover myosin-binding sites on actin?',
    'Troponin',
    [
      'Collagen fibers inside the outer epimysium',
      'Acetylcholinesterase inside the synaptic cleft',
      'Keratin intermediate filaments along the Z-disc',
    ],
    '`Ca2+` binds **`troponin`**, inducing a conformational shift that pulls **`tropomyosin`** off the active sites on **`actin`** thin filaments so energized **`myosin`** heads form cross-bridges!',
    [
      'collagen transmits passive tension to tendons rather than gating sarcomere cross-bridges.',
      'acetylcholinesterase *breaks down* ACh in the neuromuscular junction to *end* stimulation.',
      'keratin is an epithelial structural protein absent from sarcomere cross-bridge gating.',
    ]),

  mk('HESI4.1', 'foundational',
    'Which structural features uniquely identify **cardiac muscle tissue** under microscopy compared with skeletal and visceral smooth muscle?',
    'Branched, striated, involuntary fibers joined by intercalated discs (gap junctions & desmosomes)',
    [
      'Multinucleated, unbranched cylindrical fibers under somatic voluntary control',
      'Spindle-shaped, non-striated fibers lining hollow digestive and vascular walls',
      'Calcified lacunae arranged concentrically around central Haversian canals',
    ],
    '**Cardiac muscle (`myocardium`)** consists of branched, striated, involuntary cardiocytes electrically and mechanically coupled by **intercalated discs** so the chambers contract as a functional syncytium.',
    [
      'long multinucleated voluntary striated fibers describe **skeletal muscle**.',
      'spindle-shaped (fusiform) non-striated involuntary cells describe **smooth muscle**.',
      'concentric calcified lamellae with osteocytes in lacunae describe **compact bone**.',
    ]),

  mk('HESI4.1', 'moderate',
    'Contrast a **ball-and-socket synovial joint** (`glenohumeral shoulder, acetabulofemoral hip`) with a **hinge synovial joint** (`humeroulnar elbow, tibiofemoral knee`).',
    'Ball-and-socket allows triaxial rotation/circumduction; hinge allows uniaxial flexion-extension.',
    [
      'Ball-and-socket is an immovable fibrous suture; hinge is a cartilaginous symphysis.',
      'Hinge joints offer wider 360-degree multi-planar rotation than the shoulder joint.',
      'Both joint classes lack synovial fluid, articular hyaline cartilage, and joint capsules.',
    ],
    '**Ball-and-socket** diarthroses move across **all three planes** (`flexion/extension, abduction/adduction, medial/lateral rotation`), whereas **hinge** diarthroses move primarily in **one plane** (`flexion/extension`).',
    [
      'cranial sutures are *synarthroses* and pubic symphyses are *amphiarthroses*; shoulders and elbows are freely movable synovial *diarthroses*.',
      'the glenohumeral shoulder is the body\'s most mobile triaxial joint, far exceeding uniaxial elbow motion.',
      'all synovial joints possess a joint cavity, synovial fluid, fibrous capsule, and hyaline articular cartilage.',
    ]),

  mk('HESI4.1', 'foundational',
    'Moving an injured arm **away from the body\'s midline** laterally in the frontal plane is called ______, whereas returning it **toward the midline** is called ______.',
    '`Abduction`; `adduction`',
    [
      '`Adduction`; `abduction` reversing away and toward midline',
      '`Pronation`; `supination` describing forearm radius rotation',
      '`Dorsiflexion`; `plantarflexion` describing ankle joint motion',
    ],
    '**`Abduction`** moves a limb *away* from midline ("abduct = take away"), whereas **`adduction`** *adds* the limb back *toward* the midline.',
    [
      'this reverses `ab-` (away) and `ad-` (toward/add).',
      'pronation (palm posterior/down) and supination ("holding a bowl of soup", palm anterior/up) rotate the radioulnar joint.',
      'dorsiflexion (toes up) and plantarflexion (gas-pedal toes down) occur at the talocrural ankle joint.',
    ]),

  mk('HESI4.1', 'moderate',
    'Counting the `24` presacral movable vertebrae of the adult vertebral column from superior to inferior, what are the exact regional counts for **cervical**, **thoracic**, and **lumbar** vertebrae?',
    '`7` cervical (`C1–C7`), `12` thoracic (`T1–T12`), and `5` lumbar (`L1–L5`)',
    [
      '`5` cervical, `12` thoracic, and `7` lumbar swapping neck and lower back',
      '`8` cervical, `10` thoracic, and `6` lumbar mismatching rib attachments',
      '`7` cervical, `10` thoracic, and `7` lumbar omitting two rib-bearing segments',
    ],
    'Memorize mealtime vertebral counts (`7 a.m. breakfast, 12 noon lunch, 5 p.m. dinner`!): **`7` cervical + `12` thoracic (articulating with `12` pairs of ribs!) + `5` lumbar = `24` movable vertebrae** (plus fused sacrum & coccyx).',
    [
      'swaps the `7` cervical neck vertebrae (`C1 atlas, C2 axis`) with the `5` heavy weight-bearing lumbar vertebrae.',
      'there are `8` pairs of cervical *spinal nerves* (`C1–C8`), yet strictly **`7` cervical vertebrae** and **`12` thoracic**!',
      'all `12` pairs of ribs articulate posteriorly with `12` thoracic vertebrae.',
    ],
    () => 7 + 12 + 5 === 24),

  mk('HESI4.1', 'moderate',
    'In the **Rule of Nines** for estimating adult total body surface area (`TBSA`) burned, an adult suffers circumferential full-thickness burns covering the **entire right upper extremity** and the **anterior trunk (chest + abdomen)**. What `% TBSA` is burned?',
    '`27%` (`9%` entire right arm + `18%` anterior trunk)',
    [
      '`18%` counting `4.5%` for the entire arm plus `13.5%` trunk',
      '`36%` counting both anterior and posterior trunk (`36%`) alone',
      '`45%` counting `9%` arm plus `36%` circumferential trunk',
    ],
    'Adult **Rule of Nines**: Head/neck `= 9%`, **each entire upper limb `= 9%`** (`4.5%` anterior + `4.5%` posterior), **anterior trunk `= 18%`**, posterior trunk `= 18%`, each entire lower limb `= 18%`, perineum `= 1%` (`9+18+36+36+1 = 100%`) -> `9% + 18% = 27%`!',
    [
      '`4.5%` covers only *one side* (anterior OR posterior) of an arm, whereas the stem states **circumferential (entire)** right arm (`9%`).',
      '`36%` equals anterior + posterior trunk without the arm.',
      '`45%` counts the posterior back (`18%`) even though only the *anterior* trunk was burned.',
    ],
    () => 9 + 18 === 27 && (9 + 9 * 2 + 18 * 2 + 18 * 2 + 1) === 100),

  mk('HESI4.1', 'foundational',
    'Which serous membrane lines the **abdominal cavity walls** and reflects over digestive organs (`stomach, jejunum, transverse colon`), as opposed to the **pleura** or **pericardium**?',
    'Peritoneum (`parietal` and `visceral`)',
    [
      'Visceral pleura investing the lung parenchyma',
      'Fibrous pericardium surrounding the heart chambers',
      'Arachnoid mater cushioning the spinal cord',
    ],
    'Three ventral cavity serosae prevent organ friction: **pleura** (`lungs`), **pericardium** (`heart`), and **peritoneum** (`abdominopelvic viscera`; `parietal` lines cavity wall, `visceral` covers organ surface!).',
    [
      'pleura encloses the thoracic pleural cavities around the lungs.',
      'pericardium encloses the mediastinal heart sac.',
      'meninges (`dura, arachnoid, pia mater`) surround the dorsal CNS brain and spinal cord.',
    ]),

  // =========================================================================
  // HESI4.2 Nervous, Sensory & Endocrine Homeostatic Systems (15)
  // =========================================================================
  mk('HESI4.2', 'foundational',
    'During the rapid **depolarization** upstroke of a neuronal action potential (`-70 mV` across `-55 mV` threshold toward `+30 mV`), which voltage-gated ion shift occurs?',
    'Rapid influx of sodium ions (`Na+`) into the axon',
    [
      'Rapid efflux of potassium ions (`K+`) out of the axon',
      'Active pumping of `3 Na+` in and `2 K+` out via ATP hydrolysis',
      'Influx of negatively charged chloride (`Cl-`) hyperpolarizing the soma',
    ],
    'Crossing threshold (`~-55 mV`) opens fast voltage-gated **`Na+` channels**, allowing extracellular **`Na+` to rush INTO the cell** down its electrochemical gradient (**depolarization**); subsequent **`K+` efflux** causes **repolarization**.',
    [
      '`K+` rushing *out* of the neuron restores negative intracellular charge (**repolarization**), not depolarization.',
      'the `Na+/K+` ATPase pumps **`3 Na+` OUT and `2 K+` IN** continuously to maintain resting gradients.',
      '`Cl-` influx makes the interior *more negative* (**inhibitory IPSP hyperpolarization**).',
    ]),

  mk('HESI4.2', 'moderate',
    'Compare myelination in the **central nervous system (CNS)** versus the **peripheral nervous system (PNS)**—and identify which autoimmune disease demyelinates **CNS** tracts.',
    'Oligodendrocytes myelinate CNS tracts (multiple sclerosis); Schwann cells myelinate PNS nerves.',
    [
      'Schwann cells myelinate brain tracts; oligodendrocytes myelinate sciatic nerves.',
      'Astrocytes form peripheral myelin sheaths; microglia conduct saltatory impulses.',
      'Unmyelinated C-fibers conduct impulses faster than myelinated nodes of Ranvier.',
    ],
    'One **oligodendrocyte** wraps multiple **CNS** axons (`demyelinated in Multiple Sclerosis`), whereas **Schwann cells** wrap individual **PNS** axon segments (`targeted in Guillain-Barré syndrome`), enabling fast saltatory conduction across nodes of Ranvier!',
    [
      'this reverses CNS oligodendrocytes and PNS Schwann cells.',
      'astrocytes maintain the blood-brain barrier, and microglia act as CNS resident phagocytes.',
      'myelinated saltatory conduction (`A-alpha` fibers, up to `120 m/s`) is up to `100x` faster than unmyelinated `C-fibers` (`~1 m/s`).',
    ]),

  mk('HESI4.2', 'foundational',
    'A neurologist observes wide-based staggering gait (**ataxia**), intention tremor on finger-to-nose testing, and impaired balance (`dysmetria`) with **preserved muscle strength**. Which brain region is affected?',
    'Cerebellum',
    [
      'Precentral motor cortex of the frontal lobe (`causes contralateral weakness`)',
      'Occipital primary visual cortex (`causes cortical blindness`)',
      'Hypothalamic supraoptic nucleus (`causes diabetes insipidus`)',
    ],
    'The **cerebellum** coordinates smooth timing of voluntary movements, balance, equilibrium, and posture—cerebellar lesions produce **ataxia and intention tremor** without primary motor paralysis.',
    [
      'frontal precentral gyrus damage produces upper-motor-neuron *weakness/paralysis* (`hemiparesis`).',
      'occipital cortex lesions impair visual processing (`hemianopsia`) rather than fine motor coordination.',
      'hypothalamic nuclei regulate autonomic/endocrine homeostasis rather than gait coordination.',
    ]),

  mk('HESI4.2', 'foundational',
    'Stimulation of the **parasympathetic nervous system** (`craniosacral "rest-and-digest"`, mediated largely via **Cranial Nerve X — the Vagus nerve**) produces which set of physiological responses?',
    'Decreased heart rate, pupillary constriction (`miosis`), and increased GI peristalsis',
    [
      'Increased heart rate, pupillary dilation (`mydriasis`), and bronchodilation',
      'Hepatic glycogenolysis, palmar sweating, and inhibited gastric motility',
      'Adrenal medullary surge of epinephrine and skeletal muscle vasodilation',
    ],
    'Parasympathetic cholinergic (`muscarinic ACh`) outflow **slows SA/AV node heart rate**, **constricts pupils (`miosis`)** for near accommodation, mildly constricts bronchioles, and **stimulates salivation, GI motility, and urination (`SLUDD`)**.',
    [
      'tachycardia, mydriasis, and beta-2 bronchodilation are classic **sympathetic** ("fight-or-flight") responses.',
      'glycogenolysis and suppressed digestion are **sympathetic** stress responses.',
      'adrenal epinephrine release is driven exclusively by **sympathetic** preganglionic fibers.',
    ]),

  mk('HESI4.2', 'moderate',
    'In the human eye, **photoreceptor cones** concentrate densely within the macular **fovea centralis**, whereas **rods** predominate in the peripheral retina. What are their respective visual functions?',
    'Cones mediate high-acuity color vision in bright light; rods mediate dim-light monochrome vision.',
    [
      'Rods detect red-green-blue color wavelengths; cones operate only in total darkness.',
      'The optic disc (blind spot) contains the highest concentration of both rods and cones.',
      'Aqueous humor inside the anterior chamber converts photons into optic-nerve impulses.',
    ],
    'Three classes of **cones** deliver sharp central **photopic color acuity**, while rhodopsin-rich **rods** provide high-sensitivity **scotopic (low-light/night) peripheral monochrome vision** (`vitamin A deficiency -> night blindness!`).',
    [
      'this reverses rod (dim monochrome) and cone (bright color) physiology.',
      'the **optic disc** (`CN II` exit) contains **zero** photoreceptors—which is why it is the physiological blind spot!',
      'aqueous humor maintains intraocular pressure (`glaucoma if drainage blocks`); **retinal photoreceptors** transduce light.',
    ]),

  mk('HESI4.2', 'foundational',
    'Inside the inner ear, which snail-shaped fluid-filled structure houses the **Organ of Corti** hair cells for **hearing**, as opposed to the **semicircular canals and vestibule**?',
    'Cochlea',
    [
      'Eustachian (pharyngotympanic) tube equalizing middle-ear pressure',
      'Semicircular canals sensing rotational head angular acceleration',
      'Pinna (auricle) elastic cartilage funneling external sound waves',
    ],
    'Stapes vibrations at the oval window set up basilar-membrane fluid waves inside the **cochlea**, bending **Organ of Corti** stereocilia (`CN VIII cochlear branch` = hearing; `vestibule + semicircular canals` = balance/equilibrium!).',
    [
      'the Eustachian tube connects the middle ear to the nasopharynx to equalize air pressure (`yawning/swallowing`).',
      'semicircular canals detect rotational head balance (`vertigo`), not pitch/sound transduction.',
      'the outer auricle collects sound waves externally before the tympanic membrane.',
    ]),

  mk('HESI4.2', 'moderate',
    'Which two hormones are synthesized by hypothalamic magnocellular neurons and transported down axons to be **stored and secreted by the posterior pituitary (`neurohypophysis`)**?',
    'Antidiuretic hormone (`ADH / vasopressin`) and oxytocin',
    [
      'Thyroid-stimulating hormone (`TSH`) and adrenocorticotropic hormone (`ACTH`)',
      'Growth hormone (`GH`) and prolactin (`PRL`)',
      'Follicle-stimulating hormone (`FSH`) and luteinizing hormone (`LH`)',
    ],
    'Only **`ADH` (vasopressin)** and **`oxytocin`** release from the **posterior pituitary**; the **anterior pituitary (`adenohypophysis`)** synthesizes and secretes the six `FLAT PiG` tropic/direct hormones (`FSH, LH, ACTH, TSH, Prolactin, GH`)!',
    [
      '`TSH` and `ACTH` are synthesized and secreted by the **anterior pituitary**.',
      '`GH` and `prolactin` are synthesized and secreted by the **anterior pituitary**.',
      'gonadotropins `FSH` and `LH` are synthesized and secreted by the **anterior pituitary**.',
    ]),

  mk('HESI4.2', 'foundational',
    'After a carbohydrate-rich meal raises blood glucose from `85 mg/dL` to `155 mg/dL`, which pancreatic endocrine cells secrete which hormone to promote cellular glucose uptake and hepatic **glycogenesis**?',
    'Pancreatic beta (`β`) islet cells secrete insulin',
    [
      'Pancreatic alpha (`α`) islet cells secrete glucagon',
      'Pancreatic acinar exocrine cells secrete trypsinogen into blood',
      'Adrenal zona fasciculata cells secrete cortisol to lower glucose',
    ],
    'Islets of Langerhans **beta (`β`) cells** release **insulin** in response to hyperglycemia, inserting `GLUT4` transporters into muscle/adipose membranes and converting glucose into stored liver/muscle **glycogen** (`lowering blood glucose`).',
    [
      '**alpha (`α`) cells** secrete **glucagon** during *fasting/hypoglycemia* to break glycogen down (`glycogenolysis`) and *raise* blood glucose!',
      'pancreatic acini are *exocrine* cells secreting digestive enzymes into the duodenum via ducts, not bloodstream hormones.',
      'cortisol is a stress *glucocorticoid* that *raises* blood glucose (`gluconeogenesis`).',
    ]),

  mk('HESI4.2', 'moderate',
    'Most human endocrine pathways use **negative feedback** (`output suppresses further stimulus`). Which physiological event is a classic example of **positive feedback** (`output amplifies the stimulus until endpoint completion`)?',
    'Oxytocin intensifying uterine contractions during active labor until delivery',
    [
      'Insulin lowering postprandial blood glucose back to `90 mg/dL`',
      'Elevated free `T3` and `T4` inhibiting hypothalamic `TRH` and pituitary `TSH`',
      'Parathyroid hormone shutting off once serum `Ca2+` returns to `9.8 mg/dL`',
    ],
    'Cervical stretch by the fetal head triggers posterior-pituitary **oxytocin** -> stronger uterine contractions -> *greater* cervical stretch -> *more* oxytocin in a self-amplifying **positive feedback** loop (`blood clotting platelet cascade and LH ovulatory surge are the other two classic HESI examples!`).',
    [
      'falling glucose *halts* further insulin release (**negative feedback**).',
      '`T3/T4` suppressing `TRH` and `TSH` is textbook **negative feedback** (`which causes low TSH in Graves hyperthyroidism!`).',
      'restored normocalcemia turning off `PTH` is **negative feedback**.',
    ]),

  mk('HESI4.2', 'moderate',
    'A patient with primary **hypothyroidism (`Hashimoto thyroiditis`)** has abnormally low circulating `T3` and `T4`. By negative-feedback loss on the anterior pituitary, what lab pattern and symptoms are expected?',
    'Elevated `TSH`, bradycardia, weight gain, cold intolerance, and lethargy',
    [
      'Suppressed `TSH`, tachycardia, weight loss, heat intolerance, and exophthalmos',
      'Elevated `ACTH`, moon facies, truncal obesity, and purple abdominal striae',
      'Suppressed `ADH`, extreme thirst, and `12 L/day` of dilute urine (`SG 1.002`)',
    ],
    'Low thyroid hormone (`T3/T4`) slows basal metabolic rate (**cold intolerance, weight gain, bradycardia, constipation, fatigue**) AND removes negative inhibition on the anterior pituitary, driving **`TSH` HIGH**!',
    [
      'low `TSH` + hypermetabolic weight loss, heat intolerance, and tachycardia describe **hyperthyroidism (`Graves disease`)**.',
      'moon face, buffalo hump, hyperglycemia, and striae describe **Cushing syndrome (`excess cortisol`)**.',
      'massive dilute polyuria from low `ADH` describes **diabetes insipidus**.',
    ]),

  mk('HESI4.2', 'moderate',
    'Contrast how **steroid/thyroid lipid-soluble hormones** (`cortisol, aldosterone, estrogen, testosterone, T3`) signal target cells versus **water-soluble peptide/catecholamine hormones** (`insulin, glucagon, epinephrine, ADH`).',
    'Steroids cross membranes to bind intracellular receptors; peptides bind surface receptors (`cAMP`).',
    [
      'Peptide hormones diffuse freely across nonpolar lipid bilayers to bind DNA directly.',
      'Steroid hormones dissolve unbound in plasma water without carrier proteins.',
      'Water-soluble epinephrine alters gene transcription slowly over days rather than seconds.',
    ],
    'Derived from **cholesterol**, hydrophobic **steroid hormones** cross the phospholipid bilayer to bind cytoplasmic/nuclear receptors and directly regulate **mRNA transcription**, whereas hydrophilic **peptide hormones** cannot cross the membrane and bind **surface receptors** coupled to fast second-messenger cascades (`cAMP, IP3/Ca2+`).',
    [
      'large polar peptide hormones (`insulin`) are blocked by the hydrophobic membrane core.',
      'hydrophobic steroids require plasma transport proteins (`albumin, SHBG, CBG`) in blood.',
      'epinephrine acts in *seconds* via beta/alpha GPCR `cAMP` cascades!',
    ]),

  mk('HESI4.2', 'foundational',
    'When a nurse taps the patellar tendon, sensory `Ia` afferents enter the spinal cord via the **dorsal root** and synapse directly onto alpha motor neurons exiting via the **ventral root** to contract the quadriceps—before the brain even perceives the tap! What structure integrates this **monosynaptic stretch reflex**?',
    'Spinal cord gray matter',
    [
      'Primary somatosensory cortex of the parietal lobe',
      'Pineal gland epithalamus secreting melatonin',
      'Prefrontal executive association cortex',
    ],
    'Spinal somatic reflexes (`patellar knee-jerk`, flexor withdrawal from a hot stove) integrate directly within **spinal cord gray matter** (`sensory dorsal root -> ventral horn motor neuron`), minimizing synaptic delay to protect tissues.',
    [
      'conscious sensation reaches the parietal cortex *after* the spinal reflex arc has already fired.',
      'the pineal gland regulates sleep-wake melatonin cycles.',
      'voluntary prefrontal planning is bypassed during rapid spinal reflexes.',
    ]),

  mk('HESI4.2', 'moderate',
    'In **Addison disease** (primary adrenal cortical insufficiency destroying both **aldosterone** and **cortisol** secretion), which dangerous electrolyte + blood-pressure triad must the nurse anticipate?',
    'Hyponatremia (`low Na+`), hyperkalemia (`high K+`), and hypotension',
    [
      'Hypernatremia (`high Na+`), hypokalemia (`low K+`), and severe hypertension',
      'Hypercalcemia (`high Ca2+`), kidney stones, and pathologic bone fractures',
      'Severe hyperglycemia (`> 500 mg/dL`) with fruity ketotic breath',
    ],
    'Without **aldosterone** (`which normally saves Na+/water and excretes K+`), the kidneys waste sodium and water (**hyponatremia + hypovolemic hypotension**) while retaining potassium (**life-threatening hyperkalemia**), alongside **hypoglycemia** from lost cortisol!',
    [
      'high `Na+`, low `K+`, and hypertension describe **Conn syndrome (primary hyperaldosteronism)**—the exact opposite of Addison!',
      'hypercalcemia ("stones, bones, groans") describes **hyperparathyroidism**.',
      'Addison cortisol deficiency causes *hypoglycemia*, whereas `> 500 mg/dL` + ketoacidosis describes **Type 1 DKA**.',
    ]),

  mk('HESI4.2', 'foundational',
    'Which division of the peripheral nervous system carries **conscious, voluntary motor commands** from the CNS exclusively to **skeletal muscles** using a single myelinated motor neuron releasing acetylcholine?',
    'Somatic motor nervous system',
    [
      'Sympathetic thoracolumbar autonomic division',
      'Enteric submucosal plexus of the small intestine',
      'Parasympathetic craniosacral autonomic division',
    ],
    'The **somatic motor division** innervates voluntary **skeletal muscle** via a `1-neuron` lower-motor-neuron pathway (`ACh -> nicotinic NMJ receptors`), whereas the **autonomic (`sympathetic + parasympathetic`)** division innervates involuntary cardiac muscle, smooth muscle, and glands via a `2-neuron` (`preganglionic -> postganglionic`) chain.',
    [
      'sympathetic pathways use two neurons (`pre + postganglionic`) targeting involuntary viscera.',
      'the enteric plexus regulates involuntary local gut peristalsis and secretion.',
      'parasympathetic pathways regulate involuntary rest-and-digest smooth/cardiac effectors.',
    ]),

  mk('HESI4.2', 'moderate',
    'Calculate **Cerebral Perfusion Pressure (`CPP`)** for a neuro-trauma client with a **Mean Arterial Pressure (`MAP`) of `88 mmHg`** and an **Intracranial Pressure (`ICP`) of `16 mmHg`** (`Formula: CPP = MAP - ICP`).',
    '`72 mmHg`',
    [
      '`104 mmHg` adding intracranial pressure to mean arterial pressure',
      '`5.5 mmHg` dividing mean arterial pressure by intracranial pressure',
      '`56 mmHg` subtracting twice the intracranial pressure from `88`',
    ],
    'Apply `CPP = MAP - ICP = 88 mmHg - 16 mmHg = 72 mmHg` (safely within the normal adult target `60–80+ mmHg`; rising ICP compresses cerebral vessels and drops CPP!).',
    [
      'elevated ICP *opposes* arterial inflow, so ICP is subtracted (`MAP - ICP`), never added.',
      'perfusion pressure is a pressure gradient difference in `mmHg`, not a ratio.',
      '`88 - 16` equals `72 mmHg`, not `56 mmHg`.',
    ],
    () => 88 - 16 === 72),

  // =========================================================================
  // HESI4.3 Cardiovascular, Blood, Lymphatic/Immune & Respiratory (15)
  // =========================================================================
  mk('HESI4.3', 'foundational',
    'Deoxygenated blood pumped out of the **right ventricle** crosses which valve to enter the **pulmonary trunk**?',
    'Pulmonic semilunar valve',
    [
      'Tricuspid atrioventricular valve (`between right atrium and right ventricle`)',
      'Mitral (bicuspid) valve (`between left atrium and left ventricle`)',
      'Aortic semilunar valve (`between left ventricle and ascending aorta`)',
    ],
    'Tracing the right heart: `Right Atrium -> Tricuspid Valve -> Right Ventricle -> Pulmonic Semilunar Valve -> Pulmonary Trunk -> Left/Right Pulmonary Arteries`.',
    [
      'the tricuspid valve guards the *inlet* into the right ventricle from the right atrium.',
      'the mitral (bicuspid) valve separates the left atrium and left ventricle.',
      'the aortic semilunar valve guards the *left* ventricular outflow into the systemic aorta.',
    ]),

  mk('HESI4.3', 'foundational',
    'Why is the muscular wall (**myocardium**) of the **left ventricle** roughly three times thicker than the wall of the **right ventricle**, even though both ventricles eject the exact same stroke volume (`~70 mL`) per beat?',
    'The left ventricle pumps at ~5x higher pressure (`~120 mmHg`) against systemic resistance.',
    [
      'The left ventricle holds three times more blood volume (`210 mL`) per heartbeat.',
      'The right ventricle receives oxygenated coronary blood while the left does not.',
      'Pulmonary capillary resistance is five times higher than systemic arterial resistance.',
    ],
    'Both ventricles pump equal stroke volumes in series (`~70 mL/beat`), but the **right ventricle** pumps only to nearby low-resistance lungs (`~25/10 mmHg`), whereas the **left ventricle** pumps against high-resistance systemic vasculature (`~120/80 mmHg`)!',
    [
      'if LV stroke volume exceeded RV stroke volume by `3x`, the pulmonary vessels would empty in seconds!',
      'both ventricles are richly perfused by left and right coronary arteries arising from the aortic root during diastole.',
      'pulmonary circulation is a *low-pressure, low-resistance* circuit compared with systemic circulation.',
    ],
    () => 120 / 24 === 5),

  mk('HESI4.3', 'moderate',
    'In the post-anesthesia care unit, a surgical client compensating for mild blood loss exhibits sinus tachycardia at **`110 beats/min`** with a reduced left-ventricular ejection **stroke volume of `45 mL/beat`**. Calculate **Cardiac Output (`CO`)** in **`L/min`**:',
    '`4.95 L/min`',
    [
      '`4,950 L/min` omitting the thousand-milliliter-per-liter conversion',
      '`2.44 L/min` dividing heart rate by stroke volume instead of multiplying',
      '`5.50 L/min` miscalculating `110 × 45` as `5,500 mL/min`',
    ],
    'Multiply `CO = HR × SV = 110 beats/min × 45 mL/beat = 4,950 mL/min`, then divide by `1,000 mL/L` to obtain **`4.95 L/min`** (showing how compensatory tachycardia sustains near-normal systemic perfusion).',
    [
      '`4,950` represents `mL/min`, which must be divided by `1,000` to report `L/min`.',
      'cardiac output is the product `HR × SV`, never a quotient.',
      '`110 × 45` equals `4,950 mL/min` (`4.95 L/min`), whereas `5.50 L/min` assumes `50 mL/beat`.',
    ],
    () => Math.abs((110 * 45) / 1000 - 4.95) < 1e-9),

  mk('HESI4.3', 'moderate',
    'Calculate **Pulse Pressure** and **Mean Arterial Pressure (`MAP`)** for an adult with a blood pressure of **`122 / 74 mmHg`** (`MAP = DBP + (SBP - DBP) / 3`).',
    'Pulse pressure `= 48 mmHg`; `MAP = 90 mmHg`',
    [
      'Pulse pressure `= 48 mmHg`; `MAP = 98 mmHg` taking simple `(122 + 74) ÷ 2`',
      'Pulse pressure `= 196 mmHg`; `MAP = 90 mmHg` adding systolic and diastolic',
      'Pulse pressure `= 48 mmHg`; `MAP = 106 mmHg` adding two-thirds to `74`',
    ],
    '`Pulse Pressure = SBP - DBP = 122 - 74 = 48 mmHg`; because diastole lasts roughly twice as long as systole at rest, `MAP = DBP + (Pulse Pressure ÷ 3) = 74 + (48 ÷ 3) = 74 + 16 = 90 mmHg` (`normal perfusion >= 65 mmHg`).',
    [
      '`(122 + 74) ÷ 2 = 98` ignores that the heart spends `2/3` of the cardiac cycle in diastole and `1/3` in systole!',
      'pulse pressure is the *difference* `SBP - DBP` (`48`), not the sum.',
      '`106 mmHg` weights systole `2/3` instead of diastole `2/3` (`MAP = (SBP + 2×DBP) ÷ 3 = 90`).',
    ],
    () => (122 - 74 === 48) && (74 + 48 / 3 === 90)),

  mk('HESI4.3', 'foundational',
    'Trace the intrinsic **cardiac electrical conduction pathway** in exact sequence from primary pacemaker firing to ventricular myocardial contraction:',
    'SA node -> AV node -> Bundle of His -> Bundle branches -> Purkinje fibers',
    [
      'AV node -> SA node -> Purkinje fibers -> Bundle of His -> Coronary sinus',
      'Purkinje fibers -> Bundle branches -> SA node -> AV node -> Mitral valve',
      'SA node -> Pulmonary veins -> Vagus nerve -> Aortic arch baroreceptors',
    ],
    'Impulse originates in the **sinoatrial (`SA`) node** (`right atrial wall, 60–100 bpm`), pauses `~0.1s` at the **`AV` node** so atria finish emptying (`atrial kick`), travels down the **Bundle of His** and **septal bundle branches**, and depolarizes ventricles rapidly via **Purkinje fibers**.',
    [
      'the `SA` node (not `AV` node) is the normal primary pacemaker, and `His` precedes `Purkinje`.',
      'Purkinje fibers are the terminal ventricular conduction fibers, never the origin.',
      'pulmonary veins and baroreceptors are vascular/sensory structures, not the myocardial conduction system.',
    ]),

  mk('HESI4.3', 'foundational',
    'On a standard Lead II **electrocardiogram (`ECG`)**, what physiological event produces the **`QRS` complex**?',
    'Ventricular depolarization (masking simultaneous atrial repolarization)',
    [
      'Atrial depolarization initiated by the sinoatrial node (`P wave`)',
      'Ventricular repolarization during early diastole (`T wave`)',
      'Mechanical opening of the aortic and pulmonic valves (`silent electrically`)',
    ],
    '`P wave` = **atrial depolarization**; **`QRS` complex = ventricular depolarization** (triggering ventricular systolic contraction); `T wave` = **ventricular repolarization**.',
    [
      'atrial depolarization generates the smaller preceding **`P` wave**.',
      'ventricular repolarization generates the following **`T` wave**.',
      'ECG electrodes measure *electrical* membrane potential currents, never mechanical valve clicks.',
    ]),

  mk('HESI4.3', 'moderate',
    'Hypoxia in high-altitude climbers or chronic COPD stimulates peritubular interstitial cells of which organ to secrete **erythropoietin (`EPO`)**, boosting red blood cell production?',
    'Kidneys',
    [
      'Spleen (`removes aged 120-day erythrocytes`)',
      'Thymus gland (`matures T-lymphocytes`)',
      'Gallbladder (`concentrates bile salts`)',
    ],
    'The **kidneys** act as the body\'s primary oxygen sensor (`~85–90%` of adult **erythropoietin**; liver makes `~10%`), releasing `EPO` to stimulate red bone marrow **erythropoiesis**—which is why end-stage renal disease causes anemia!',
    [
      'red pulp of the spleen *destroys/recycles* senescent RBCs (`culling`), rather than secreting `EPO`.',
      'the mediastinal thymus educates `CD4+/CD8+` T-cells.',
      'the gallbladder stores hepatic bile and plays zero role in erythropoiesis.',
    ]),

  mk('HESI4.3', 'moderate',
    'In **ABO and Rh blood compatibility**, a trauma patient arrives in hemorrhagic shock before type-and-crossmatch completes. Which packed **red blood cell (`pRBC`)** unit is the **universal RBC donor**, and why?',
    'Type `O-negative`, because its RBCs lack `A`, `B`, and `Rh(D)` surface antigens',
    [
      'Type `AB-positive`, because its RBCs carry every surface antigen (`A`, `B`, and `D`)',
      'Type `O-positive`, because `Rh(D)` antigen prevents reactions in `Rh-negative` mothers',
      'Type `A-negative`, because recipient anti-A antibodies ignore donor `A` antigens',
    ],
    'Transfusion hemolysis occurs when **recipient plasma antibodies** attack **donor RBC surface antigens**: **`O-negative` RBCs carry ZERO `A`, `B`, or `Rh(D)` antigens** for recipient antibodies to attack (`whereas AB+ is the universal RBC recipient!`).',
    [
      '`AB-positive` is the **universal pRBC recipient** (`zero anti-A/B/D antibodies in plasma`), and would trigger fatal ABO hemolysis if given to Type `O, A, or B` patients!',
      'giving `Rh+` blood to an `Rh-` female of childbearing potential sensitizes anti-D antibodies (`hemolytic disease of the newborn`).',
      'Type `O` and Type `B` recipients carry preformed IgM `anti-A` antibodies that lyse `Type A` RBCs.',
    ]),

  mk('HESI4.3', 'foundational',
    'Receiving an intramuscular **hepatitis B recombinant vaccine series** confers which specific category of immunity, versus a newborn receiving **maternal `IgG` across the placenta**?',
    'Vaccine = Artificial active immunity; Maternal `IgG` = Natural passive immunity',
    [
      'Vaccine = Artificial passive immunity; Maternal `IgG` = Natural active immunity',
      'Vaccine = Natural active immunity; Maternal `IgG` = Artificial passive immunity',
      'Both confer lifelong active memory B-cell proliferation in the recipient',
    ],
    '**Vaccination** introduces harmless antigen via medical injection (**artificial**) so the host\'s own immune system builds antibodies and memory cells (**active**); **transplacental `IgG`** (and breastmilk `IgA`) transfers ready-made maternal antibodies (**passive**, temporary, no infant memory cells) biologically (**natural**).',
    [
      'artificial *passive* would be injected preformed immune globulin (`HBIG` or antivenom), and infants do not actively make transplacental `IgG`.',
      '*natural* active comes from recovering from wild infection (`chickenpox`), not a syringe vaccine.',
      'passive maternal `IgG` degrades over 3–6 months without generating infant memory B cells.',
    ]),

  mk('HESI4.3', 'foundational',
    'During **quiet normal inspiration**, contraction and flattening of the dome-shaped **diaphragm** (and external intercostals) moves air into the lungs by which physical mechanism (**Boyle\'s Law: `P1V1 = P2V2`**)?',
    'Thoracic volume expands, dropping alveolar pressure below atmospheric (`759 < 760 mmHg`)',
    [
      'Thoracic cavity volume decreases, squeezing atmospheric air downward into alveoli',
      'Alveolar smooth muscle actively pumps oxygen molecules inward using ATP',
      'Intrapleural pressure rises above atmospheric pressure (`+765 mmHg`) to inflate lungs',
    ],
    'By **Boyle\'s Law** (`at constant temperature, pressure varies inversely with volume`), contracting the diaphragm **enlarges thoracic volume**, lowering alveolar pressure `~1 mmHg` below outside air so air flows passively down its pressure gradient into the lungs!',
    [
      'decreasing thoracic volume *raises* intrapulmonary pressure above atmospheric (**expiration**!).',
      'gas movement into alveoli is bulk pressure flow + passive diffusion (`zero ATP gas pumps exist!`).',
      'positive intrapleural pressure collapses the lung (**pneumothorax**!); intrapleural pressure must stay *subatmospheric/negative* (`~-4 to -6 mmHg`).',
    ],
    () => 760 * 1.0 === 759 * (760 / 759) && 759 < 760),

  mk('HESI4.3', 'moderate',
    'How is the **majority (`~70%`) of carbon dioxide (`CO2`)** transported from systemic tissues back to the lungs in venous blood?',
    'Dissolved in plasma as bicarbonate ions (`HCO3-`) after erythrocytic carbonic anhydrase conversion',
    [
      'Bound competitively to the central ferrous iron (`Fe2+`) heme site of hemoglobin (`like CO`)',
      'Bubbled as undissolved gaseous `CO2` micro-emboli through systemic veins',
      'Carried inside platelet dense granules alongside serotonin and ADP',
    ],
    'Roughly **`70%`** of `CO2` enters RBCs where **carbonic anhydrase** catalyzes `CO2 + H2O <-> H2CO3 <-> H+ + HCO3-` (`HCO3-` exits into plasma via the chloride shift); `~20–23%` binds globin amino groups (`carbaminohemoglobin`, NOT heme iron!), and `~7–10%` dissolves directly in plasma!',
    [
      '`O2` (and toxic carbon monoxide `CO`) binds `Fe2+` heme; `CO2` (`~20%`) binds *globin protein chains* (`carbaminohemoglobin`).',
      'gas bubbles in blood cause fatal gas embolism!',
      'platelets mediate primary hemostasis, not blood gas transport.',
    ],
    () => 70 + 23 + 7 === 100),

  mk('HESI4.3', 'moderate',
    'An adult breathes at a **respiratory rate (`RR`) of `16 breaths/min`** with a **tidal volume (`VT`) of `500 mL`** and an **anatomical dead space (`VD`) of `150 mL`**. Calculate **Minute Ventilation (`VE`)** and **effective Alveolar Ventilation (`VA`)**!',
    '`VE = 8,000 mL/min` (`8.0 L/min`); `VA = 5,600 mL/min` (`5.6 L/min`)',
    [
      '`VE = 5,600 mL/min`; `VA = 8,000 mL/min` swapping total and alveolar ventilation',
      '`VE = 8,000 mL/min`; `VA = 7,850 mL/min` subtracting `150 mL` only once per minute',
      '`VE = 10,400 mL/min` adding dead space `(500 + 150) × 16`',
    ],
    '`Minute Ventilation VE = VT × RR = 500 × 16 = 8,000 mL/min (8.0 L/min)`; because `150 mL` of *every single breath* stays in non-exchanging conducting airways (`dead space`), **`Alveolar Ventilation VA = (VT - VD) × RR = (500 - 150) × 16 = 350 × 16 = 5,600 mL/min (5.6 L/min)`**!',
    [
      'alveolar ventilation is always *smaller* than total minute ventilation because dead space never participates in gas exchange.',
      '`150 mL` dead space occurs on *each* of the `16` breaths (`16 × 150 = 2,400 mL/min`), not once!',
      'dead space is part of tidal volume (`subtracted`), never added.',
    ],
    () => 500 * 16 === 8000 && (500 - 150) * 16 === 5600),

  mk('HESI4.3', 'foundational',
    'Which cartilaginous leaf-shaped flap folds inferiorly over the laryngeal **glottis** during swallowing (`deglutition`) to route food into the posterior **esophagus** instead of the **trachea**?',
    'Epiglottis',
    [
      'Uvula hanging from the posterior soft palate (`blocks nasopharynx`)',
      'Cricoid cartilage forming a complete tracheal support ring',
      'Carina ridge at the bifurcation of primary bronchi (`triggers cough`)',
    ],
    'As the larynx elevates during swallowing, the elastic-cartilage **epiglottis** tips over the glottic opening to protect the lower respiratory tract from aspiration.',
    [
      'the soft palate and *uvula* elevate to close off the superior *nasopharynx* (preventing nasal regurgitation), not the trachea!',
      'the hyaline cricoid ring maintains open airway patency below the thyroid cartilage.',
      'the carina (`T4–T5`) is the sensitive internal ridge where the trachea splits into right and left mainstem bronchi.',
    ]),

  mk('HESI4.3', 'moderate',
    'Why is an aspirated peanut or misplaced deep endotracheal tube in an upright adult statistically more likely to enter the **right mainstem bronchus** than the **left mainstem bronchus**?',
    'The right mainstem bronchus is wider, shorter, and descends more vertically than the left.',
    [
      'The left lung lacks functional pulmonary alveoli and receives zero airflow.',
      'The cardiac apex pushes the right bronchus ninety degrees horizontally.',
      'Only the right mainstem bronchus contains mucociliary hyaline cartilage.',
    ],
    'Anatomically, the **right primary bronchus** is **wider, shorter, and more vertical** (`~25°` off midline vs. `~45°` on the left where the heart\'s cardiac notch deflects the left bronchus), creating a straighter path for aspirated objects (`auscultate for absent left breath sounds if intubated too deep!`).',
    [
      'the left lung (`2 lobes: superior & inferior`) exchanges nearly half of pulmonary gas volume.',
      'the heart sits toward the *left* (`cardiac notch`), making the *left* bronchus more horizontal!',
      'both primary bronchi possess hyaline C-rings and pseudostratified ciliated epithelium.',
    ]),

  mk('HESI4.3', 'moderate',
    'What are the two essential physiological functions of the **lymphatic system** (`lymph capillaries -> lymph nodes -> thoracic/right lymphatic ducts -> subclavian veins`)?',
    'Returning ~3 L/day interstitial fluid to veins and housing immune lymphocytes',
    [
      'Pumping oxygenated arterial blood to skeletal muscles and secreting insulin',
      'Filtering urea directly into the urinary bladder and synthesizing bile salts',
      'Synthesizing erythropoietin and storing calcium phosphate mineral crystals',
    ],
    'Starling capillary filtration leaves **`~3 L/day`** of net interstitial fluid (plus leaked plasma proteins and intestinal **lacteal chylomicron lipids**!) that **lymphatics** return to the **subclavian veins**—preventing **lymphedema** while filtering pathogens through macrophage/lymphocyte-packed **lymph nodes**!',
    [
      'arteries carry oxygenated blood and pancreatic islets secrete insulin.',
      'nephrons excrete urea and hepatocytes synthesize bile.',
      'kidneys synthesize EPO and bone matrix stores hydroxyapatite calcium.',
    ],
    () => 20 - 17 === 3),

  // =========================================================================
  // HESI4.4 Digestive, Renal/Urinary, Fluid-Electrolyte & Reproductive (15)
  // =========================================================================
  mk('HESI4.4', 'foundational',
    'In which segment of the gastrointestinal tract does the **vast majority (`~90%`) of chemical enzymatic digestion AND nutrient absorption** into blood and lacteals take place?',
    'Small intestine (`duodenum, jejunum, and ileum`)',
    [
      'Stomach (`fundus, body, and pyloric antrum`)',
      'Ascending and transverse large intestine (`colon`)',
      'Esophagus via stratified squamous peristalsis',
    ],
    'Pancreatic enzymes and bile enter the **duodenum**, brush-border enzymes (`maltase, lactase, peptidases`) finish hydrolysis, and circular folds + **villi + microvilli** across the **jejunum and ileum** absorb monosaccharides, amino acids, electrolytes, vitamins, and chylomicrons!',
    [
      'the stomach initiates protein cleavage (`pepsin`) and churns acid chyme, absorbing almost no macronutrients (`only small lipid-soluble molecules like aspirin/alcohol`).',
      'the colon absorbs remaining water, electrolytes (`Na+/Cl-`), and bacterial vitamin K while compacting feces.',
      'the esophagus is purely a muscular transport conduit with zero nutrient absorption.',
    ]),

  mk('HESI4.4', 'foundational',
    'Distinguish the physiological roles of **gastric parietal cells** versus **gastric chief cells** in the stomach mucosa:',
    'Parietal cells secrete `HCl` and intrinsic factor; chief cells secrete inactive `pepsinogen`.',
    [
      'Chief cells secrete alkaline bicarbonate; parietal cells secrete pancreatic lipase.',
      'Parietal cells synthesize bile salts; chief cells absorb vitamin `B12` directly.',
      'Both cell types secrete insulin directly into the hepatic portal vein.',
    ],
    '**Parietal cells** secrete **`HCl`** (denatures proteins, kills bacteria, and cleaves **`pepsinogen` from chief cells** into active **`pepsin`**!) PLUS **intrinsic factor** (essential for **Vitamin `B12`** absorption down in the **terminal ileum**!).',
    [
      'duodenal/pancreatic ducts secrete alkaline bicarbonate (`secretin`), and pancreas secretes main lipase.',
      'hepatocytes make bile, and intrinsic factor–bound `B12` is absorbed downstream in the *ileum*, not chief cells.',
      'pancreatic endocrine beta cells secrete insulin.',
    ]),

  mk('HESI4.4', 'moderate',
    'When fatty, acidic chyme enters the duodenum from the stomach, intestinal enteroendocrine cells release **cholecystokinin (`CCK`)** and **secretin**. What are their primary actions?',
    '`CCK` contracts gallbladder & releases enzymes; `secretin` stimulates pancreatic bicarbonate.',
    [
      '`CCK` stimulates gastric `HCl` acid surge; `secretin` halts all pancreatic duct flow.',
      '`CCK` synthesizes new bile inside the spleen; `secretin` digests starch in the mouth.',
      'Both hormones raise blood glucose by breaking down skeletal muscle glycogen.',
    ],
    'Fats/amino acids trigger **`CCK`** -> squeezes stored **bile** out of the gallbladder (and relaxes Sphincter of Oddi) + releases enzyme-rich pancreatic juice; `H+` acid triggers **`secretin`** -> releases **bicarbonate-rich (`HCO3-`)** pancreatic fluid to neutralize duodenal pH to `~7–8` so pancreatic enzymes work!',
    [
      '*gastrin* stimulates gastric `HCl`, whereas both `CCK` and `secretin` *slow* gastric emptying/acid so the duodenum isn\'t overwhelmed!',
      'the *liver* makes bile (`gallbladder stores it`), and salivary amylase acts in the mouth.',
      '`CCK` and `secretin` regulate duodenal digestion rather than muscle glycogenolysis.',
    ]),

  mk('HESI4.4', 'moderate',
    'Nutrient-rich venous blood draining capillaries of the **stomach, small intestine, colon, pancreas, and spleen** does NOT empty straight into the inferior vena cava—instead, which vessel routes it **through the liver first** (`first-pass metabolism & detoxification`)?',
    'Hepatic portal vein',
    [
      'Thoracic lymphatic duct (`carries chylomicron fats to left subclavian vein`)',
      'Renal efferent arteriole (`perfuses peritubular vasa recta`)',
      'Pulmonary trunk (`delivers systemic venous blood to alveoli`)',
    ],
    'The **hepatic portal system (`hepatic portal vein`)** carries absorbed monosaccharides, amino acids, and oral drugs from GI capillaries directly into **liver sinusoids** so hepatocytes store glycogen, detoxify ammonia (`-> urea`), and metabolize drugs (`hepatic veins` then drain into the IVC!).',
    [
      'long-chain dietary fats (`chylomicrons`) enter intestinal *lacteals -> thoracic duct*, bypassing the hepatic portal vein.',
      'efferent arterioles belong to the renal nephron vascular bed.',
      'the pulmonary trunk carries blood from the right ventricle to the lungs.',
    ]),

  mk('HESI4.4', 'foundational',
    'Which substances are **normally retained in glomerular capillary blood** and **absent** (or only trace) in healthy Bowman\'s capsule glomerular filtrate and final urine?',
    'Erythrocytes, leukocytes, platelets, and large plasma proteins (`albumin`)',
    [
      'Water, sodium ions (`Na+`), potassium ions (`K+`), and chloride (`Cl-`)',
      'Glucose and free amino acids (`filtered freely, then 100% reabsorbed in PCT!`)',
      'Nitrogenous waste products including urea, uric acid, and creatinine',
    ],
    'Fenestrated glomerular endothelium + negatively charged basement membrane + podocyte filtration slits block **blood cells and large anionic proteins like `albumin`** (`proteinuria/hematuria signals glomerular injury!`), while freely filtering water, electrolytes, glucose (`reclaimed in PCT`), and urea.',
    [
      'water and small electrolytes pass freely into Bowman\'s space (`~180 L/day` filtrate, `~99%` reabsorbed!).',
      'crucial HESI distinction: glucose *IS* freely filtered at the glomerulus—it is absent from urine only because the **PCT reabsorbs `100%`** of it!',
      'urea and creatinine filter freely so the kidneys excrete nitrogenous metabolic waste.',
    ]),

  mk('HESI4.4', 'moderate',
    'Healthy adult kidneys maintain a **Glomerular Filtration Rate (`GFR`) of `125 mL/min`**. How many **liters of filtrate** do both kidneys form over **`24 hours` (`1,440 minutes`)**—and if **`99%`** is tubularly reabsorbed, what daily urine volume is excreted?',
    '`180 L/day` filtered; `1.8 L/day` (`1,800 mL`) excreted as urine',
    [
      '`18 L/day` filtered; `1.8 L/day` excreted (`90%` reabsorption)',
      '`180 L/day` filtered; `18 L/day` excreted (`severe diabetes insipidus`)',
      '`7.5 L/day` filtered (`computing only 1 hour instead of 24 hours`)',
    ],
    'Multiply `125 mL/min × 60 min/hr × 24 hr/day = 180,000 mL/day = 180 L/day` of glomerular filtrate! Reabsorbing `99%` (`178.2 L`) leaves `1% = 1.8 L/day` (`1,800 mL`) of excreted urine.',
    [
      '`125 × 1,440 = 180,000 mL = 180 L`, ten times larger than `18 L`.',
      '`1%` remaining of `180 L` is `1.8 L`, not `18 L` (`10%`).',
      '`125 × 60 = 7,500 mL = 7.5 L` is **hourly** filtration, not 24-hour filtration.',
    ],
    () => (125 * 60 * 24) / 1000 === 180 && Math.abs(180 * 0.01 - 1.8) < 1e-9),

  mk('HESI4.4', 'moderate',
    'Calculate **Net Glomerular Filtration Pressure (`NFP`)** given: **Glomerular Hydrostatic Pressure (`GHP`) `= 55 mmHg`** pushing fluid OUT of capillary, **Blood Colloid Osmotic Pressure (`BCOP` from plasma albumin) `= 30 mmHg`** pulling fluid IN, and **Capsular Hydrostatic Pressure (`CHP`) `= 15 mmHg`** pushing back (`NFP = GHP - BCOP - CHP`).',
    '`+10 mmHg` favoring filtration into Bowman\'s space',
    [
      '`+40 mmHg` subtracting `CHP` while forgetting plasma albumin `BCOP`',
      '`+100 mmHg` summing all three pressures in the same direction',
      '`-10 mmHg` reversing outward hydrostatic and inward oncotic forces',
    ],
    'Outward force (`GHP = 55 mmHg`) minus the two opposing inward forces (`BCOP 30 mmHg + CHP 15 mmHg = 45 mmHg`) yields **`NFP = 55 - 45 = +10 mmHg`** driving filtration (and shows why severe hypotension dropping `GHP` to `40 mmHg` halts filtration -> **prerenal acute kidney injury / anuria**!).',
    [
      'plasma albumin oncotic pressure (`30 mmHg`) strongly opposes filtration and cannot be omitted.',
      '`BCOP` and `CHP` oppose `GHP` rather than adding to it.',
      'because `55 > 45`, net pressure is `+10 mmHg` outward into Bowman\'s capsule.',
    ],
    () => 55 - 30 - 15 === 10),

  mk('HESI4.4', 'moderate',
    'In the **Renin-Angiotensin-Aldosterone System (`RAAS`)**, where is **angiotensinogen** synthesized, what enzyme released by the **kidney** cleaves it to **Angiotensin I**, and where does **ACE** convert it to **Angiotensin II**?',
    'Liver makes angiotensinogen; renal renin cleaves -> Ang I; pulmonary endothelial ACE -> Ang II',
    [
      'Adrenal medulla makes angiotensinogen; lung ACE -> Ang I; hepatic renin -> Ang II',
      'Posterior pituitary makes renin; gallbladder -> Ang I; bladder -> Ang II',
      'Pancreas makes angiotensinogen; thyroid -> Ang I; spleen -> Ang II',
    ],
    'Constitutive plasma precursor **angiotensinogen** comes from the **liver**; low renal perfusion triggers juxtaglomerular **renin** (`Angiotensinogen -> Angiotensin I`); **Angiotensin-Converting Enzyme (`ACE`)** on **pulmonary (lung) capillary endothelium** converts `Ang I -> Ang II` (`blocked by -pril ACE inhibitors!`).',
    [
      'reverses the organs for angiotensinogen (`liver`), renin (`kidney`), and ACE (`lungs`).',
      'posterior pituitary, gallbladder, and urinary bladder play zero enzymatic steps in Ang II synthesis.',
      'pancreas, thyroid, and spleen do not form the RAAS enzymatic cascade.',
    ]),

  mk('HESI4.4', 'foundational',
    'Compare the **female urethra (`~4 cm`)** with the **male urethra (`~20 cm`: prostatic, membranous, spongy)**—what two clinical implications follow directly from this anatomical difference?',
    'Females face higher ascending `UTI` risk; the male urethra carries both urine and semen.',
    [
      'Males have shorter straight urethras and develop ascending cystitis five times more often.',
      'In females, the urethra passes through the uterus and carries menstrual flow.',
      'Prostatic hyperplasia (`BPH`) obstructs urinary outflow exclusively in biological females.',
    ],
    'A short (`~4 cm`) straight **female urethra** located close to the vaginal and perianal openings facilitates ascending `E. coli` **UTIs**, whereas the longer (`~20 cm`) **male urethra** traverses the **prostate (`obstructed in BPH!`)** and serves as a shared passageway for **both urine and semen**.',
    [
      'the male urethra (`~20 cm`) is roughly `5x` longer than the female urethra (`~4 cm`).',
      'in females, the urinary urethra is completely separate anterior to the reproductive vaginal opening!',
      'only biological males possess a prostate gland surrounding the prostatic urethra.',
    ],
    () => 20 / 4 === 5),

  mk('HESI4.4', 'foundational',
    'In the male reproductive tract, **seminiferous tubules** produce spermatozoa (`under FSH + local testosterone`), while interstitial **Leydig cells** secrete **testosterone** (`under LH`). In which coiled comma-shaped duct resting atop the posterior testis do sperm acquire **motility and maturation**?',
    'Epididymis',
    [
      'Seminal vesicles (`contribute ~60–70% alkaline fructose fluid`)',
      'Bulbourethral Cowper glands (`secrete pre-ejaculatory mucus`)',
      'Glans penis corpus spongiosum (`erectile vascular tissue`)',
    ],
    'Memorize **`SEVEN UP`** for the male duct pathway: **`S`eminiferous tubules -> `E`pididymis (maturation & motility storage!) -> `V`as deferens (`cut in vasectomy`) -> `E`jaculatory duct -> (`N`othing) -> `U`rethra -> `P`enis**.',
    [
      'seminal vesicles add alkaline fructose-rich fluid *during ejaculation* rather than storing maturing sperm.',
      'bulbourethral glands neutralize acidic urethral urine traces prior to ejaculation.',
      'corpus spongiosum keeps the spongy urethra open during erection.',
    ]),

  mk('HESI4.4', 'foundational',
    'During a standard 28-day ovarian cycle, an abrupt mid-cycle surge of which anterior-pituitary hormone triggers **Day-14 ovulation** (`rupture of the mature Graafian follicle`)?',
    'Luteinizing hormone (`LH`) surge',
    [
      'Prolactin (`PRL`, stimulates postpartum milk synthesis)',
      'Human chorionic gonadotropin (`hCG`, secreted after embryo implantation)',
      'Oxytocin (`stimulates labor contractions and milk let-down`)',
    ],
    'Sustained high follicular estradiol switches transiently to positive feedback on Day ~12–13, triggering the **`LH` surge** that causes **ovulation (`~Day 14`)** and transforms the ruptured follicle into the **progesterone-secreting corpus luteum**!',
    [
      'prolactin drives mammary alveolar lactogenesis rather than ovulation.',
      '`hCG` is produced later by the implanting blastocyst\'s *trophoblast* (`the hormone detected by pregnancy tests!`).',
      'oxytocin comes from the posterior pituitary during labor/lactation, not Day-14 ovulation.',
    ]),

  mk('HESI4.4', 'moderate',
    'Where in the female reproductive tract does **fertilization** of the secondary oocyte by a capacitated sperm normally occur, and where does the resulting **blastocyst implant** ~6–7 days later?',
    'Fertilization in the fallopian (uterine) tube ampulla; implantation in the uterine endometrium',
    [
      'Fertilization inside the ovarian cortex; implantation inside the cervical canal',
      'Fertilization in the uterine fundus; implantation in the vaginal fornix',
      'Both fertilization and nine-month fetal gestation occur inside the fallopian tube',
    ],
    'Sperm meet the ovulated oocyte inside the **ampulla of the fallopian (uterine) tube (`oviduct`)**, forming a diploid **zygote** (`2n = 46`) that undergoes cleavage (`morula -> blastocyst`) while cilia sweep it into the **uterus** to implant into the progesterone-primed **endometrium**!',
    [
      'cervical implantation causes placenta previa/ectopic complications, and fertilization occurs in the tube after ovulation.',
      'oocytes lose viability within ~12–24 hours—well before reaching the uterus if unfertilized.',
      'implantation inside the fallopian tube is a life-threatening **tubal ectopic pregnancy**!',
    ]),

  mk('HESI4.4', 'moderate',
    'During pregnancy, which hormone secreted by the embryonic **syncytiotrophoblast (developing placenta)** rescues the maternal **corpus luteum** so progesterone levels do not drop and trigger menses—and serves as the basis of **urine and serum pregnancy tests**?',
    'Human chorionic gonadotropin (`hCG`)',
    [
      'Follicle-stimulating hormone (`FSH`, suppressed during pregnancy)',
      'Antidiuretic hormone (`ADH`)',
      'Calcitonin from thyroid parafollicular C-cells',
    ],
    '**`hCG`** mimics `LH` to sustain corpus-luteum **progesterone** production through the first trimester (`8–10 weeks`, until the **placenta** takes over progesterone/estrogen synthesis directly!) and appears in maternal blood/urine within `8–11 days` of conception.',
    [
      'high progesterone and estrogen *inhibit* maternal pituitary `FSH` and `LH` throughout pregnancy so no new follicles ovulate.',
      '`ADH` regulates renal water balance.',
      'calcitonin regulates bone calcium metabolism.',
    ]),

  mk('HESI4.4', 'moderate',
    'Adult total body water (`~60%` of body weight = `~42 L` in a `70 kg` adult) partitions into **`2/3` Intracellular Fluid (`ICF = 28 L`)** and **`1/3` Extracellular Fluid (`ECF = 14 L`: interstitial + plasma)**. Which **major cation** dominates **ICF** versus **ECF**?',
    '`ICF` major cation = Potassium (`K+`); `ECF` major cation = Sodium (`Na+`)',
    [
      '`ICF` major cation = Sodium (`Na+`); `ECF` major cation = Potassium (`K+`)',
      '`ICF` major cation = Chloride (`Cl-`); `ECF` major cation = Bicarbonate (`HCO3-`)',
      '`ICF` and `ECF` contain identical `140 mEq/L` concentrations of both `Na+` and `K+`',
    ],
    'Maintained tirelessly by the **`Na+/K+` ATPase pump** (`3 Na+ out, 2 K+ in`), **potassium (`K+ ~140–150 mEq/L`, plus `Mg2+` and phosphates/proteins)** is the dominant **intracellular** cation, while **sodium (`Na+ ~135–145 mEq/L`, paired with anions `Cl-` and `HCO3-`)** is the dominant **extracellular** cation!',
    [
      'this reverses intracellular `K+` (`~98%` of body K+ is inside cells!) and extracellular `Na+`.',
      '`Cl-` and `HCO3-` are negatively charged **anions**, not cations!',
      'equalizing `Na+` and `K+` across membranes abolishes resting membrane potential (`cell death!`).',
    ],
    () => 70 * 0.60 === 42 && (42 * 2) / 3 === 28 && 42 / 3 === 14),

  mk('HESI4.4', 'challenging',
    'Estimate **creatinine clearance (`CrCl`)** using the Cockcroft-Gault equation for a **`60-year-old` male** weighing **`72 kg`** with a steady-state **serum creatinine (`SCr`) of `1.6 mg/dL`** (`Male CrCl = [(140 - age) × weight_kg] ÷ (72 × SCr)`):',
    '`50 mL/min`',
    [
      '`80 mL/min` forgetting to divide by `1.6 mg/dL` serum creatinine',
      '`42.5 mL/min` multiplying unnecessarily by the `0.85` female factor',
      '`128 mL/min` multiplying by `1.6` instead of dividing in the denominator',
    ],
    'Plug into Cockcroft-Gault (male): `[(140 - 60) × 72] ÷ (72 × 1.6) = (80 × 72) ÷ (72 × 1.6) = 80 ÷ 1.6 = 50 mL/min` (`indicating moderate renal dose-adjustment territory!`).',
    [
      '`80` cancels `72 ÷ 72` without dividing by `SCr = 1.6`.',
      'the `× 0.85` muscle-mass adjustment (`50 × 0.85 = 42.5`) applies strictly to **female** patients.',
      '`SCr` sits in the *denominator* because higher serum creatinine reflects *lower* glomerular clearance!',
    ],
    () => Math.abs(((140 - 60) * 72) / (72 * 1.6) - 50) < 1e-9),
];

module.exports = { HESI_ITEMS_D4 };
