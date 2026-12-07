'use strict';

// 150 Original NBRC TMC / RRT Items — Domains 1 & 2 (75 each = 150)
// D1: Patient Data Evaluation & Cardiopulmonary Diagnostics (Topics 1.1–1.5 x 15 = 75)
// D2: Medical Gases, Oxygen Therapy, Humidity & Airway Management (Topics 2.1–2.5 x 15 = 75)

const RRT_ITEMS_D1_D2 = [
  // =========================================================================
  // DOMAIN 1 — TOPIC 1.1: Bedside Physical Assessment (15 items)
  // =========================================================================
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "During auscultation of a patient experiencing an acute asthma flare, which high-pitched musical adventitious sound reflects turbulent airflow through narrowed bronchial airways?",
    answer: "Expiratory wheezes",
    distractors: ["Bibasilar fine crackles", "Pleural friction rubs", "Coarse inspiratory stridor"],
    rationale: "High-pitched continuous musical wheezes arise from oscillating walls of constricted small-to-medium bronchi during bronchospasm and warrant immediate inhaled beta-2 agonist therapy.",
    wrongReasons: [
      "Fine crackles reflect sudden reopening of fluid-filled or collapsed peripheral alveoli in pulmonary edema or atelectasis rather than smooth-muscle bronchial constriction.",
      "Pleural friction rubs produce a rough leather-creaking sound on both inspiration and expiration caused by inflamed parietal and visceral pleura rubbing together.",
      "Harsh high-pitched inspiratory stridor localizes airflow obstruction to the extrathoracic larynx or trachea rather than diffuse lower-airway bronchospasm.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Bedside thoracic auscultation reveals low-pitched, coarse, snoring sounds over the central airways that clear partially after a vigorous cough. What underlying condition is most likely present?",
    answer: "Retained airway secretions",
    distractors: ["Diffuse interstitial fibrosis", "Acute tension pneumothorax", "Vocal cord paralysis"],
    rationale: "Low-pitched coarse rhonchi are produced by air vibrating across pooled mucus in large conducting bronchi and typically improve following effective coughing or airway suctioning.",
    wrongReasons: [
      "Interstitial fibrosis creates dry, Velcro-like late-inspiratory fine crackles at the lung bases rather than coarse central snoring noises that clear with coughing.",
      "Tension pneumothorax eliminates breath sounds over the affected hemithorax with hyperresonant percussion rather than generating coarse central airway vibrations.",
      "Vocal cord paralysis narrows the glottic aperture and generates high-pitched inspiratory stridor rather than low-pitched snoring vibrations clearing after expectoration.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Twenty minutes after extubation, a patient develops harsh, high-pitched inspiratory noise audible without a stethoscope and suprasternal retractions. Which clinical condition requires immediate therapy?",
    answer: "Acute subglottic laryngeal edema",
    distractors: ["Mild basilar microatelectasis", "Chronic emphysematous hyperinflation", "Uncomplicated pleural effusion"],
    rationale: "Audible inspiratory stridor with suprasternal retractions shortly after extubation signals critical laryngeal or subglottic swelling requiring urgent nebulized racemic epinephrine and airway readiness.",
    wrongReasons: [
      "Mild basilar microatelectasis produces diminished vesicular breath sounds and fine basilar crackles rather than loud upper-airway inspiratory noise and suprasternal indrawing.",
      "Emphysematous hyperinflation manifests with distant diminished breath sounds and prolonged expiration rather than acute high-pitched extrathoracic inspiratory obstruction.",
      "Pleural effusion dampens breath sounds and flattens percussion over the dependent chest base rather than producing acute audible laryngeal airflow turbulence.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "A motor-vehicle collision victim presents with absent left breath sounds, left thoracic hyperresonance, distended neck veins, hypotension, and rightward mediastinal shift. Which emergency exists?",
    answer: "Left tension pneumothorax",
    distractors: ["Left lobar atelectasis", "Right bacterial pneumonia", "Bilateral cardiogenic edema"],
    rationale: "Air trapped under pressure in the left pleural space collapses the lung, produces hyperresonance, impairs venous return causing JVD and shock, and pushes the trachea away to the right.",
    wrongReasons: [
      "Complete lobar atelectasis creates dull percussion and pulls the trachea toward the affected left side rather than pushing mediastinal structures contralaterally with hyperresonance.",
      "Right bacterial pneumonia yields dull percussion, bronchial breath sounds, and increased tactile fremitus on the right without contralateral tracheal shift or hyperresonance.",
      "Cardiogenic pulmonary edema produces bilateral fine basilar crackles and symmetric lung expansion rather than unilateral absent breath sounds and mediastinal displacement.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "A postoperative patient with an obstructing right mainstem mucus plug exhibits absent right breath sounds and dull right percussion. In which direction will the trachea deviate on palpation?",
    answer: "Ipsilaterally toward the collapsed lung",
    distractors: ["Contralaterally away from the plug", "Anteriorly toward the sternal body", "Inferiorly toward the abdominal dome"],
    rationale: "Complete absorption atelectasis behind a mucus plug causes marked loss of right lung volume, pulling the trachea and mediastinum ipsilaterally toward the collapsed right side.",
    wrongReasons: [
      "Contralateral leftward shift occurs when excess pressure from air or massive fluid fills the right pleural space, not when lung volume collapses inward.",
      "Anterior sternal displacement is not a characteristic anatomical vector of unilateral lung volume loss or mediastinal pressure imbalance during physical examination.",
      "Inferior diaphragmatic traction describes inspiratory descent during hyperinflation rather than lateral tracheal shift seen with unilateral lobar collapse.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which pairing of chest percussion note and tactile vocal fremitus best characterizes dense right lower lobe bacterial pneumonia consolidation?",
    answer: "Dull percussion with increased fremitus",
    distractors: ["Hyperresonant percussion with absent fremitus", "Flat percussion with decreased fremitus", "Normal resonance with absent fremitus"],
    rationale: "Fluid- and exudate-filled consolidated lung parenchyma conducts sound vibrations more efficiently than air-filled alveoli, yielding dull percussion, increased tactile fremitus, and egophony.",
    wrongReasons: [
      "Hyperresonance with absent tactile fremitus indicates excess air trapped within the pleural space or severe bullous emphysema rather than dense alveolar consolidation.",
      "Flat percussion paired with decreased or absent tactile fremitus occurs when pleural effusion fluid insulates the chest wall from underlying bronchial vibrations.",
      "Normal lung resonance with absent fremitus contradicts dense inflammatory infiltration and suggests technical exam error or severe airway blockage without consolidation.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "How do bedside palpation and percussion distinguish a large left pleural effusion from dense left lower lobe pneumonia consolidation?",
    answer: "Effusion decreases fremitus; consolidation increases it",
    distractors: ["Effusion causes hyperresonance; consolidation causes tympany", "Effusion pulls trachea ipsilaterally; consolidation pushes away", "Effusion creates wheezing; consolidation creates stridor"],
    rationale: "Although both conditions dull percussion, pleural fluid separates the lung from the chest wall and dampens tactile fremitus, whereas solid consolidation amplifies vocal vibrations.",
    wrongReasons: [
      "Neither pleural fluid nor alveolar exudate creates hyperresonant or tympanic percussion tones, both of which reflect trapped air in pneumothorax or severe hyperinflation.",
      "A massive pleural effusion pushes the trachea away from the affected hemithorax, whereas uncomplicated lobar consolidation leaves the trachea midline.",
      "Wheezing indicates narrowed airways and stridor signals upper-airway narrowing, neither of which serves as the primary tactile discriminator between effusion and consolidation.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "A patient with decompensated heart failure presents with orthopnea, pink frothy sputum, and bilateral high-pitched late-inspiratory popping sounds at the lung bases. What is the accurate term for these sounds?",
    answer: "Fine crackles",
    distractors: ["Sonorous rhonchi", "Monophonic wheezes", "Vesicular murmurs"],
    rationale: "Fine late-inspiratory crackles (rales) are short, discontinuous high-pitched popping sounds generated as fluid-laden basilar alveoli snap open during cardiogenic pulmonary edema.",
    wrongReasons: [
      "Sonorous rhonchi are continuous low-pitched rattling noises originating from thick secretions in large central bronchi rather than alveolar edema fluid.",
      "Monophonic wheezes reflect fixed focal narrowing of a single conducting airway such as a tumor or foreign body rather than bilateral basilar alveolar fluid.",
      "Vesicular murmurs represent normal soft, low-pitched rustling airflow heard over healthy peripheral lung tissue rather than abnormal fluid-filled alveoli.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "While monitoring a severely dyspneic patient in status asthmaticus, systolic blood pressure falls from 128 mmHg during expiration to 110 mmHg during inspiration. What does this 18 mmHg drop represent?",
    answer: "Pulsus paradoxus",
    distractors: ["Orthostatic hypotension", "Wide pulse pressure", "Electrical alternans"],
    rationale: "An inspiratory drop in systolic blood pressure exceeding 10 mmHg defines pulsus paradoxus, caused by extreme negative intrathoracic swings impairing left ventricular filling in severe asthma or tamponade.",
    wrongReasons: [
      "Orthostatic hypotension describes a sustained blood pressure decline upon standing from a supine posture due to volume depletion or autonomic dysfunction.",
      "Wide pulse pressure reflects a large static gap between systolic and diastolic readings such as in aortic regurgitation rather than phasic respiratory blood pressure drops.",
      "Electrical alternans is an electrocardiographic QRS amplitude oscillation seen in massive pericardial effusion rather than a sphygmomanometer pressure measurement.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "During inspection of a tiring COPD patient breathing at 34/min, the abdomen moves inward on inspiration while the rib cage expands outward. What critical sign is observed?",
    answer: "Abdominal paradox (diaphragmatic fatigue)",
    distractors: ["Normal abdominal diaphragmatic excursion", "Kussmaul deep compensatory hyperpnea", "Biot irregular brainstem apnea"],
    rationale: "Inward abdominal retraction during inspiration (abdominal paradox) demonstrates that a fatigued diaphragm is being passively pulled upward by accessory inspiratory muscles, signaling imminent ventilatory failure.",
    wrongReasons: [
      "Normal diaphragmatic descent pushes the abdominal wall outward during inspiration rather than sucking it inward against negative pleural pressure.",
      "Kussmaul respirations consist of deep, rapid, regular breaths compensating for metabolic acidosis without paradoxical inward abdominal collapse.",
      "Biot respirations display erratic clusters of breaths separated by abrupt apneic pauses due to medullary injury rather than continuous diaphragmatic fatigue.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which chronic physical finding on examination of the fingers is strongly associated with long-standing hypoxemia in cystic fibrosis, bronchiectasis, or interstitial lung disease?",
    answer: "Digital clubbing",
    distractors: ["Peripheral acrocyanosis", "Pitting pretibial edema", "Capillary refill delay"],
    rationale: "Loss of the normal nail-bed angle and bulbous enlargement of distal phalanges (digital clubbing) develops from chronic tissue hypoxia and platelet-derived growth factor release in chronic cardiopulmonary disease.",
    wrongReasons: [
      "Peripheral acrocyanosis represents transient bluish discoloration of the extremities from cold-induced vasoconstriction rather than structural phalangeal enlargement.",
      "Pitting pretibial edema reflects elevated systemic venous hydrostatic pressure in right-sided heart failure rather than structural nail-bed remodeling.",
      "Delayed capillary refill exceeding two to three seconds indicates acute peripheral hypoperfusion or shock rather than chronic hypoxemic bone and nail changes.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "A patient with severe chronic heart failure exhibits cyclic breathing that gradually waxes deeper, wanes shallower, and pauses in apnea for 15 seconds before repeating. Which pattern is present?",
    answer: "Cheyne-Stokes respiration",
    distractors: ["Kussmaul acidotic breathing", "Apneustic prolonged pause", "Pursed-lip expiratory breathing"],
    rationale: "Cheyne-Stokes respiration features smooth crescendo-decrescendo tidal volume cycles alternating with central apnea, commonly caused by delayed circulatory feedback in severe heart failure or neurologic injury.",
    wrongReasons: [
      "Kussmaul breathing consists of persistently deep, rapid, non-apneic respirations driven by severe metabolic acidosis such as diabetic ketoacidosis.",
      "Apneustic breathing involves prolonged inspiratory gasps followed by brief expiratory releases localized to pontine brainstem damage rather than cyclic waxing-waning apnea.",
      "Pursed-lip breathing is a voluntary COPD strategy creating mild expiratory backpressure to prevent small-airway collapse rather than an involuntary cyclic apneic pattern.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "When evaluating an emphysema patient with an increased anteroposterior chest diameter, how does pursed-lip breathing physiologically improve expiration?",
    answer: "Generates backpressure keeping airways open",
    distractors: ["Raises alveolar surface tension rapidly", "Increases inspiratory deadspace volume", "Eliminates hypoxic pulmonary vasoconstriction"],
    rationale: "Exhaling slowly through pursed lips creates mild intrinsic positive airway pressure that splints floppy emphysematous small airways open, reducing air trapping and dynamic collapse.",
    wrongReasons: [
      "Alveolar surface tension is regulated by pulmonary surfactant molecules rather than voluntary lip resistance during controlled exhalation.",
      "Pursed-lip breathing reduces functional deadspace fraction by promoting deeper, slower breaths rather than expanding anatomical deadspace volume.",
      "Hypoxic pulmonary vasoconstriction responds to local alveolar oxygen tension rather than mechanical positive expiratory lip pressure.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "While auscultating over the right mid-lung field, the therapist asks the patient to say 'E' and hears a distinct nasal 'A' sound through the stethoscope. What does this finding confirm?",
    answer: "Egophony from parenchymal consolidation",
    distractors: ["Normal vesicular sound filtering", "Subcutaneous air crepitus", "Bilateral pleural space air"],
    rationale: "Egophony (E-to-A vocal change) occurs when fluid-consolidated alveolar tissue selectively transmits higher-frequency vocal overtones, confirming pneumonia consolidation beneath the stethoscope.",
    wrongReasons: [
      "Healthy air-filled lung parenchyma muffles high-frequency voice components so the spoken letter E remains a soft muffled E rather than shifting to A.",
      "Subcutaneous emphysema produces tactile crackling bubbles felt on skin palpation rather than altered acoustic pitch of spoken vowels.",
      "Pleural space air in pneumothorax blocks sound transmission completely, producing diminished or absent voice sounds rather than sharp nasal E-to-A resonance.",
    ],
  },
  {
    unit: 1, topicId: "1.1", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "A chest-trauma patient with rib fractures exhibits asymmetric chest wall movement where the injured lateral segment sinks inward during inspiration and bulges outward during expiration. What injury is present?",
    answer: "Unstable flail thorax",
    distractors: ["Simple apical bleb rupture", "Chronic kyphoscoliotic deformity", "Right mainstem intubation"],
    rationale: "Fracture of two or more adjacent ribs in at least two places detaches a free-floating flail segment that moves paradoxically inward under negative inspiratory pleural pressure.",
    wrongReasons: [
      "An apical bleb rupture allows air into the pleural cavity causing unilateral decreased excursion rather than localized inward bony paradox.",
      "Kyphoscoliosis causes fixed spinal curvature and chronic restrictive chest-wall stiffness without acute paradoxical inward rib movement on inspiration.",
      "Right mainstem intubation causes diminished overall left-sided chest expansion rather than localized paradoxical rib-cage collapse during inspiration.",
    ],
  },

  // =========================================================================
  // DOMAIN 1 — TOPIC 1.2: Arterial Blood Gas (ABG) Interpretation (15 items)
  // =========================================================================
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A postoperative patient given excess opioid analgesia has an arterial blood gas showing pH 7.25, PaCO2 64 mmHg, HCO3 25 mEq/L, and PaO2 62 mmHg. How should this ABG be classified?",
    answer: "Uncompensated respiratory acidosis with hypoxemia",
    distractors: ["Fully compensated metabolic alkalosis", "Partially compensated respiratory alkalosis", "Uncompensated primary metabolic acidosis"],
    rationale: "Acidemic pH (< 7.35) paired with markedly elevated PaCO2 (> 45) and completely normal HCO3 (22–26) defines acute uncompensated respiratory acidosis from hypoventilation, plus mild hypoxemia.",
    wrongReasons: [
      "Compensated metabolic alkalosis requires an elevated bicarbonate and a pH above 7.40 rather than acidemia with normal bicarbonate and high PaCO2.",
      "Respiratory alkalosis presents with alkalemic pH above 7.45 and low PaCO2 below 35 mmHg from hyperventilation rather than opioid-induced CO2 retention.",
      "Uncompensated metabolic acidosis exhibits a low HCO3 below 22 mEq/L with a normal PaCO2 rather than an acutely elevated PaCO2 of 64 mmHg.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "An outpatient with severe end-stage emphysema has a baseline room-air ABG of pH 7.38, PaCO2 56 mmHg, HCO3 32 mEq/L, and PaO2 61 mmHg. What acid-base state does this reflect?",
    answer: "Fully compensated respiratory acidosis",
    distractors: ["Uncompensated chronic metabolic alkalosis", "Partially compensated metabolic acidosis", "Fully compensated respiratory alkalosis"],
    rationale: "Because pH has returned into the normal 7.35–7.45 window on the acidic side of 7.40 while both PaCO2 and renal HCO3 are elevated, this confirms chronic fully compensated respiratory acidosis.",
    wrongReasons: [
      "Uncompensated metabolic alkalosis produces an elevated pH exceeding 7.45 alongside normal PaCO2 rather than normal pH on the acidic side of 7.40.",
      "Metabolic acidosis drives bicarbonate below 22 mEq/L and pH downward rather than elevating bicarbonate to 32 mEq/L to buffer chronic hypercapnia.",
      "Compensated respiratory alkalosis displays low PaCO2 and low HCO3 with pH sitting between 7.41 and 7.45 rather than elevated carbon dioxide.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A diabetic ketoacidosis patient breathing rapidly at 28/min yields pH 7.28, PaCO2 26 mmHg, HCO3 12 mEq/L, and PaO2 98 mmHg. Which classification matches these results?",
    answer: "Partially compensated metabolic acidosis",
    distractors: ["Uncompensated acute respiratory alkalosis", "Fully compensated metabolic acidosis", "Mixed respiratory and metabolic alkalosis"],
    rationale: "Low pH (< 7.35) matches the severely depleted HCO3 (12 mEq/L), while hyperventilation has lowered PaCO2 to 26 mmHg without yet normalizing pH, defining partial respiratory compensation.",
    wrongReasons: [
      "Acute respiratory alkalosis raises arterial pH above 7.45 rather than leaving the patient acidemic at pH 7.28 with severely depleted serum bicarbonate.",
      "Full compensation requires arterial pH to return into the normal 7.35–7.45 range, whereas this patient remains distinctly acidemic at 7.28.",
      "Mixed alkalosis combines elevated bicarbonate with low carbon dioxide to drive pH markedly above 7.45 rather than causing severe ketoacidemia.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "An anxious trauma patient hyperventilating at 30/min has pH 7.53, PaCO2 27 mmHg, HCO3 23 mEq/L, and PaO2 104 mmHg. What primary acid-base disturbance is present?",
    answer: "Uncompensated respiratory alkalosis",
    distractors: ["Partially compensated metabolic alkalosis", "Fully compensated respiratory acidosis", "Acute mixed metabolic acidosis"],
    rationale: "Alkalemic pH (> 7.45) accompanied by low PaCO2 (< 35 mmHg) and normal HCO3 (22–26 mEq/L) indicates acute uncompensated respiratory alkalosis caused by excessive alveolar ventilation.",
    wrongReasons: [
      "Metabolic alkalosis requires an elevated serum bicarbonate above 26 mEq/L rather than a normal bicarbonate paired with acute hypocapnia.",
      "Compensated respiratory acidosis features elevated PaCO2 and elevated HCO3 with pH inside 7.35–7.40 rather than acute alkalemia at 7.53.",
      "Metabolic acidosis lowers both arterial pH below 7.35 and serum bicarbonate below 22 mEq/L rather than creating alkalemia with normal bicarbonate.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "A patient receiving aggressive loop diuretics with persistent nasogastric suctioning shows pH 7.51, PaCO2 49 mmHg, HCO3 38 mEq/L, and PaO2 76 mmHg. How should this ABG be interpreted?",
    answer: "Partially compensated metabolic alkalosis",
    distractors: ["Uncompensated chronic respiratory acidosis", "Fully compensated metabolic alkalosis", "Acute uncompensated respiratory alkalosis"],
    rationale: "Alkalemic pH (> 7.45) tracks the markedly elevated HCO3 (38 mEq/L) from acid/potassium loss, while mild hypoventilation (PaCO2 49 mmHg) provides partial respiratory compensation.",
    wrongReasons: [
      "Respiratory acidosis shifts pH below 7.35 rather than creating alkalemia of 7.51 driven by a markedly elevated serum bicarbonate of 38 mEq/L.",
      "Full compensation would bring arterial pH back within 7.35–7.45, whereas this patient remains distinctly alkalemic at 7.51.",
      "Acute respiratory alkalosis reduces PaCO2 below 35 mmHg while leaving bicarbonate near normal rather than raising both PaCO2 and HCO3.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "Following cardiac arrest resuscitation, a patient’s ABG reads pH 7.12, PaCO2 58 mmHg, HCO3 18 mEq/L, and PaO2 88 mmHg. Which disturbance explains these simultaneous abnormalities?",
    answer: "Combined respiratory and metabolic acidosis",
    distractors: ["Compensated chronic respiratory acidosis", "Partially compensated metabolic alkalosis", "Isolated acute hypercapnic hypoventilation"],
    rationale: "Both elevated PaCO2 (> 45) and reduced HCO3 (< 22) push pH severely downward to 7.12 without either system compensating, defining a mixed respiratory and metabolic acidosis.",
    wrongReasons: [
      "Compensated respiratory acidosis raises renal bicarbonate above 26 mEq/L to buffer pH back toward normal rather than depleting bicarbonate to 18 mEq/L.",
      "Metabolic alkalosis elevates both pH above 7.45 and bicarbonate above 26 mEq/L, directly opposite to severe combined acidemia at pH 7.12.",
      "Isolated acute hypoventilation leaves serum bicarbonate inside the normal 22–26 mEq/L range rather than superimposing lactic metabolic acid accumulation.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Before puncturing the radial artery for blood gas sampling, the therapist compresses both wrist arteries, has the patient clench a fist, and releases the ulnar side. What confirms adequate collateral circulation?",
    answer: "Palm color returns within 10 seconds",
    distractors: ["Radial pulse disappears for 30 seconds", "Fingers remain blanched beyond 20 seconds", "Ulnar artery produces visible bruising"],
    rationale: "A positive Modified Allen Test shows brisk palmar flushing within 5–10 seconds of ulnar artery release, proving collateral flow can perfuse the hand if radial spasm or thrombosis occurs.",
    wrongReasons: [
      "Prolonged disappearance of arterial pulsation does not verify collateral perfusion and instead indicates impaired vascular patency requiring another sampling site.",
      "Persistent palmar blanching beyond 10–15 seconds represents a negative Modified Allen Test indicating inadequate ulnar collateral flow and contraindicating radial puncture.",
      "Visible wrist bruising reflects traumatic venous puncture or hematoma formation rather than intact arterial palmar arch perfusion.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "An arterial blood gas syringe contains a large trapped room-air bubble left unexpelled for 15 minutes before analysis. How will this pre-analytic error distort a hypoxemic patient’s results?",
    answer: "Falsely raises PaO2 and lowers PaCO2",
    distractors: ["Falsely lowers PaO2 and raises PaCO2", "Falsely raises both PaO2 and PaCO2", "Leaves PaO2 accurate while doubling HCO3"],
    rationale: "Room air has a PO2 near 150 mmHg and PCO2 near 0 mmHg, so gas equilibration with air bubbles drives measured PaO2 artificially upward and pulls PaCO2 artificially downward.",
    wrongReasons: [
      "Falling PaO2 and rising PaCO2 occur during delayed uniced leukocyte metabolism rather than gas equilibration with ambient room-air bubbles.",
      "Because room air contains essentially zero carbon dioxide, an air bubble cannot elevate blood PaCO2 while raising PaO2.",
      "Air exposure alters dissolved O2 and CO2 gas tensions rapidly rather than doubling measured serum bicarbonate while leaving PaO2 untouched.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "An uniced arterial blood sample from a patient with severe leukocytosis sits on a counter for 50 minutes prior to blood gas analysis. What artifact occurs?",
    answer: "PaO2 and pH drop; PaCO2 rises",
    distractors: ["PaO2 and pH rise; PaCO2 drops", "Only HCO3 drops while gases stay steady", "PaO2 jumps toward 150 mmHg rapidly"],
    rationale: "Ongoing cellular metabolism by leukocytes at room temperature consumes dissolved oxygen and generates carbon dioxide and lactic acid, lowering PaO2 and pH while elevating PaCO2.",
    wrongReasons: [
      "Rising PaO2 and falling PaCO2 result from room-air bubble contamination rather than unchilled cellular respiration inside a sealed syringe.",
      "White blood cell metabolism actively consumes dissolved O2 and produces CO2 rather than leaving arterial gas tensions unchanged.",
      "PaO2 climbing toward 150 mmHg reflects equilibration with trapped atmospheric air bubbles rather than sealed room-temperature metabolic delay.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How does excess liquid sodium heparin left inside an arterial blood gas syringe distort measured blood gas values?",
    answer: "Dilutes PaCO2 and HCO3 downward",
    distractors: ["Elevates PaCO2 and hemoglobin upward", "Eliminates dissolved oxygen completely", "Forces arterial pH above 7.65"],
    rationale: "Excess liquid heparin dilutes the arterial blood sample, artificially lowering measured PaCO2 and calculated HCO3; pre-heparinized dry lyophilized syringes eliminate this dilution error.",
    wrongReasons: [
      "Liquid heparin adds aqueous volume to the blood sample, which dilutes rather than concentrates carbon dioxide and hemoglobin levels.",
      "Liquid heparin equilibrates modestly with room air rather than removing dissolved oxygen molecules completely from the blood plasma.",
      "Because liquid heparin is slightly acidic, dilution tends to shift pH minimally or downward rather than producing severe alkalemia above 7.65.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which physiological combination shifts the oxyhemoglobin dissociation curve to the RIGHT, decreasing hemoglobin affinity and promoting oxygen unloading to active tissues?",
    answer: "Fever, acidemia, and high PaCO2",
    distractors: ["Hypothermia, alkalemia, and low PaCO2", "Carbon monoxide and low 2,3-DPG", "Fetal hemoglobin and mild alkalosis"],
    rationale: "Remember CADET face Right: elevated CO2, Acidemia (low pH), elevated 2,3-DPG, Exercise, and elevated Temperature shift the curve right so hemoglobin unloads oxygen readily to tissues.",
    wrongReasons: [
      "Hypothermia, alkalemia, and hypocapnia shift the oxyhemoglobin curve to the left, tightening hemoglobin binding and impairing peripheral tissue oxygen release.",
      "Carboxyhemoglobin and depleted 2,3-DPG strongly shift the curve leftward, locking oxygen onto hemoglobin and worsening cellular hypoxia.",
      "Fetal hemoglobin and alkalosis both increase oxygen affinity, producing a leftward shift that holds oxygen tightly rather than promoting unloading.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "On the classic adult hypoxemia grading scale at sea level, how is a room-air arterial PaO2 of 52 mmHg categorized?",
    answer: "Moderate hypoxemia",
    distractors: ["Mild hypoxemia", "Severe hypoxemia", "Normal oxygenation"],
    rationale: "Standard adult oxygenation grading defines mild hypoxemia as PaO2 60–79 mmHg, moderate hypoxemia as 40–59 mmHg, and severe hypoxemia as below 40 mmHg.",
    wrongReasons: [
      "Mild hypoxemia spans arterial PaO2 values between 60 and 79 mmHg, placing a PaO2 of 52 mmHg below the mild threshold.",
      "Severe hypoxemia denotes critically low arterial oxygen tensions falling below 40 mmHg rather than values in the low fifties.",
      "Normal sea-level adult PaO2 ranges from 80 to 100 mmHg, so 52 mmHg represents clinically significant hypoxemia requiring supplemental oxygen.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "A chronic liver disease patient with hyperventilation has pH 7.43, PaCO2 30 mmHg, and HCO3 19 mEq/L. Using the 7.40 tie-breaker rule, what is the primary acid-base disorder?",
    answer: "Fully compensated respiratory alkalosis",
    distractors: ["Fully compensated metabolic acidosis", "Uncompensated acute metabolic alkalosis", "Partially compensated respiratory acidosis"],
    rationale: "Because the body never overcompensates past 7.40, a normal pH of 7.43 (alkalotic side) paired with low PaCO2 and compensating low HCO3 confirms fully compensated respiratory alkalosis.",
    wrongReasons: [
      "Fully compensated metabolic acidosis settles on the acidic side of 7.40 (pH 7.35–7.39) rather than resting on the alkalotic side at 7.43.",
      "Uncompensated metabolic alkalosis displays an elevated bicarbonate above 26 mEq/L and pH exceeding 7.45 rather than low HCO3 of 19 mEq/L.",
      "Partially compensated respiratory acidosis features acidemic pH below 7.35 with elevated PaCO2 and elevated bicarbonate rather than low PaCO2.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Why does the respiratory therapist hold firm direct pressure over a radial arterial puncture site for at least 3–5 minutes (longer if anticoagulated) after drawing an ABG?",
    answer: "To prevent hematoma and vascular occlusion",
    distractors: ["To warm blood inside the collection syringe", "To stimulate ulnar collateral vasodilation", "To accelerate venous carbon dioxide clearance"],
    rationale: "Arteries carry high pulsatile systolic pressure; uninterrupted firm compression for 3–5 minutes (or 10+ minutes on anticoagulants) prevents painful hematoma formation, nerve compression, and arterial compromise.",
    wrongReasons: [
      "Once drawn, the blood sample is separated from the puncture site and cooled on ice if delayed rather than warmed by wrist compression.",
      "Collateral ulnar perfusion is verified before puncture via the Modified Allen Test rather than stimulated by post-puncture radial pressure.",
      "Manual wrist compression stops local arterial puncture bleeding without altering systemic pulmonary alveolar carbon dioxide elimination.",
    ],
  },
  {
    unit: 1, topicId: "1.2", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "A patient has a low arterial PaO2 of 60 mmHg on a normal oxyhemoglobin curve. Approximately what arterial oxygen saturation (SaO2) corresponds to the 'shoulder' point at PaO2 60 mmHg?",
    answer: "90% SaO2",
    distractors: ["75% SaO2", "60% SaO2", "98% SaO2"],
    rationale: "On the classic 40-50-60 / 75-85-90 oxyhemoglobin dissociation curve rule, PaO2 60 mmHg aligns with ~90% SaO2; below 60 mmHg, the steep curve causes SaO2 to plummet rapidly.",
    wrongReasons: [
      "An oxygen saturation near 75% corresponds to mixed venous blood at a PO2 of approximately 40 mmHg rather than an arterial PaO2 of 60 mmHg.",
      "A saturation near 60% reflects severe hypoxemia with a PO2 close to 30 mmHg along the steep lower segment of the dissociation curve.",
      "An arterial saturation of 98% requires a PaO2 near 100 mmHg along the flat upper plateau rather than sitting at the 60 mmHg inflection shoulder.",
    ],
  },

  // =========================================================================
  // DOMAIN 1 — TOPIC 1.3: Oxygenation & Gas-Exchange Indices (15 items)
  // =========================================================================
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "At sea level (PB 760 mmHg, PH2O 47 mmHg), a patient breathes room air (FiO2 0.21) with PaCO2 40 mmHg and RQ 0.8. Using the Alveolar Gas Equation, what is the approximate PAO2?",
    answer: "100 mmHg",
    distractors: ["150 mmHg", "75 mmHg", "125 mmHg"],
    rationale: "Applying PAO2 = FiO2(PB - PH2O) - (PaCO2 / 0.8) gives 0.21 × (760 - 47) - (40 / 0.8) = 149.7 - 50 = 99.7 mmHg, rounding to 100 mmHg.",
    wrongReasons: [
      "A value near 150 mmHg equals inspired tracheal oxygen tension (PiO2 = 0.21 × 713) before subtracting the alveolar carbon dioxide displacement term.",
      "A PAO2 near 75 mmHg occurs during significant room-air hypoventilation (PaCO2 60 mmHg) rather than normal ventilation at PaCO2 40 mmHg.",
      "A value of 125 mmHg underestimates alveolar carbon dioxide pressure by failing to divide PaCO2 by the respiratory quotient of 0.8.",
    ],
    mathCheck: () => {
      const pao2 = 0.21 * (760 - 47) - 40 / 0.8;
      if (Math.abs(pao2 - 99.73) > 0.2) throw new Error(`Expected PAO2 ~99.7, got ${pao2}`);
    },
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "An ICU patient at sea level (PB 760 mmHg) on FiO2 0.40 has PaCO2 40 mmHg and PaO2 85 mmHg (RQ 0.8). What is the calculated Alveolar-Arterial (A-a) gradient?",
    answer: "150 mmHg",
    distractors: ["235 mmHg", "85 mmHg", "45 mmHg"],
    rationale: "First compute PAO2 = 0.40 × 713 - (40 / 0.8) = 285.2 - 50 = 235.2 mmHg; subtracting PaO2 (85 mmHg) yields an elevated A-a gradient of 150.2 mmHg (~150 mmHg).",
    wrongReasons: [
      "A value of 235 mmHg represents the calculated alveolar oxygen tension (PAO2) alone before subtracting the measured arterial PaO2 of 85 mmHg.",
      "A figure of 85 mmHg merely restates the arterial oxygen tension without calculating alveolar oxygen tension or the alveolar-arterial gap.",
      "An A-a gradient of 45 mmHg dramatically underestimates the gas-exchange impairment present on 40% supplemental oxygen with a PaO2 of only 85 mmHg.",
    ],
    mathCheck: () => {
      const aa = 0.40 * (760 - 47) - 40 / 0.8 - 85;
      if (Math.abs(aa - 150.2) > 0.2) throw new Error(`Expected A-a ~150.2, got ${aa}`);
    },
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "At sea level (PB 760 mmHg), a ventilated patient receives FiO2 0.50 with PaCO2 40 mmHg and PaO2 76.5 mmHg (RQ 0.8). Calculate the exact A-a oxygen gradient.",
    answer: "230 mmHg",
    distractors: ["307 mmHg", "165 mmHg", "115 mmHg"],
    rationale: "PAO2 = 0.50 × 713 - (40 / 0.8) = 356.5 - 50 = 306.5 mmHg; subtracting arterial PaO2 (76.5 mmHg) yields an A-a gradient of exactly 230 mmHg indicating major shunt or V/Q mismatch.",
    wrongReasons: [
      "A value near 307 mmHg equals alveolar oxygen tension (PAO2) alone without subtracting the measured arterial PaO2 of 76.5 mmHg.",
      "A figure of 165 mmHg results from miscalculating inspired oxygen pressure at 50% FiO2 or misapplying the respiratory quotient term.",
      "An estimate of 115 mmHg cuts the true 230 mmHg alveolar-arterial oxygen gap in half and understates the severity of hypoxemia.",
    ],
    mathCheck: () => {
      const aa = 0.50 * (760 - 47) - 40 / 0.8 - 76.5;
      if (Math.abs(aa - 230) > 0.1) throw new Error(`Expected A-a 230, got ${aa}`);
    },
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "A sedated patient breathing room air develops hypoxemia (PaO2 64 mmHg) with PaCO2 60 mmHg and a completely normal A-a gradient of 11 mmHg. What mechanism explains this hypoxemia?",
    answer: "Pure alveolar hypoventilation",
    distractors: ["Severe right-to-left anatomic shunt", "Interstitial alveolar diffusion block", "Extensive pulmonary thromboembolism"],
    rationale: "When elevated PaCO2 displaces alveolar O2 while the A-a gradient remains normal (5–15 mmHg on room air), the lung parenchyma is intact and pure hypoventilation causes the hypoxemia.",
    wrongReasons: [
      "Right-to-left shunting allows deoxygenated venous blood to bypass ventilated alveoli, producing a markedly widened A-a gradient refractory to oxygen.",
      "Alveolar-capillary diffusion impairment from interstitial fibrosis widens the A-a gradient significantly rather than maintaining a normal 11 mmHg difference.",
      "Pulmonary embolism creates substantial V/Q mismatch and widened A-a gradients alongside hypocapnia rather than pure hypercapnia with normal A-a.",
    ],
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "An ICU patient’s PaO2 rises only from 52 mmHg on FiO2 0.60 to 58 mmHg on FiO2 1.00. What underlying physiological defect causes this poor oxygen response?",
    answer: "Refractory intrapulmonary shunting",
    distractors: ["Simple regional V/Q mismatch", "Isolated opioid hypoventilation", "High-altitude low inspired oxygen"],
    rationale: "True intrapulmonary shunt (blood perfusing completely collapsed or fluid-filled alveoli in ARDS or atelectasis) fails to respond appreciably to 100% FiO2 and requires PEEP/CPAP recruitment.",
    wrongReasons: [
      "Simple V/Q mismatch improves substantially when FiO2 increases from 0.60 to 1.00 because poorly ventilated alveoli still receive high-concentration oxygen.",
      "Pure opioid hypoventilation corrects rapidly with supplemental oxygen and ventilatory support rather than displaying refractory hypoxemia on 100% FiO2.",
      "Low barometric inspired oxygen tension at high altitude resolves promptly once FiO2 is elevated above ambient 0.21.",
    ],
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A septic patient on FiO2 0.60 and PEEP 8 cmH2O has bilateral infiltrates and an arterial PaO2 of 90 mmHg. What is the P/F ratio and corresponding Berlin ARDS category?",
    answer: "150 mmHg — moderate ARDS",
    distractors: ["250 mmHg — mild ARDS", "90 mmHg — severe ARDS", "360 mmHg — normal oxygenation"],
    rationale: "Dividing PaO2 (90 mmHg) by decimal FiO2 (0.60) equals 150 mmHg, which falls within the Berlin Moderate ARDS bracket (101–200 mmHg with PEEP >= 5 cmH2O).",
    wrongReasons: [
      "A P/F ratio of 250 mmHg falls in the mild ARDS bracket (201–300 mmHg) and would require a PaO2 of 150 mmHg on FiO2 0.60.",
      "A P/F ratio of 90 mmHg occurs when PaO2 is 90 mmHg on FiO2 1.00, not on FiO2 0.60 where dividing by 0.60 raises the ratio to 150.",
      "Normal adult P/F ratios exceed 400 mmHg, whereas 150 mmHg reflects severe impairment of pulmonary oxygen transfer.",
    ],
    mathCheck: () => {
      if (Math.round(90 / 0.60) !== 150) throw new Error('Expected P/F 150');
    },
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A trauma patient on FiO2 0.40 and PEEP 5 cmH2O has acute bilateral pulmonary opacities (non-cardiogenic) with PaO2 100 mmHg. Calculate the P/F ratio and ARDS severity.",
    answer: "250 mmHg — mild ARDS",
    distractors: ["140 mmHg — moderate ARDS", "40 mmHg — severe ARDS", "400 mmHg — normal lung"],
    rationale: "P/F ratio equals 100 / 0.40 = 250 mmHg; with acute bilateral non-cardiogenic opacities on PEEP >= 5 cmH2O, a P/F between 201 and 300 classifies Mild ARDS.",
    wrongReasons: [
      "Moderate ARDS spans P/F ratios from 101 to 200 mmHg, whereas 100 divided by 0.40 yields 250 mmHg.",
      "Multiplying 100 by 0.40 produces 40 rather than dividing PaO2 by decimal FiO2 as required by the P/F index.",
      "A P/F ratio of 400 mmHg would require a PaO2 of 160 mmHg on FiO2 0.40 rather than 100 mmHg.",
    ],
    mathCheck: () => {
      if (Math.round(100 / 0.40) !== 250) throw new Error('Expected P/F 250');
    },
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "Calculate Arterial Oxygen Content (CaO2) for a healthy adult with hemoglobin 15 g/dL, SaO2 98% (0.98), and PaO2 100 mmHg.",
    answer: "20.0 mL/dL",
    distractors: ["14.8 mL/dL", "25.4 mL/dL", "11.2 mL/dL"],
    rationale: "Using CaO2 = (1.34 × Hb × SaO2) + (0.003 × PaO2) yields (1.34 × 15 × 0.98) + (0.003 × 100) = 19.70 + 0.30 = 20.0 mL/dL, the top of normal adult oxygen content.",
    wrongReasons: [
      "A value near 14.8 mL/dL reflects mild anemia (hemoglobin around 11 g/dL) rather than normal 15 g/dL hemoglobin saturated at 98%.",
      "A content of 25.4 mL/dL corresponds to polycythemia (hemoglobin near 19 g/dL) rather than normal adult hematologic values.",
      "An oxygen content of 11.2 mL/dL occurs in severe anemia (Hb ~8 g/dL) or profound arterial desaturation rather than normal Hb 15 g/dL.",
    ],
    mathCheck: () => {
      const cao2 = 1.34 * 15 * 0.98 + 0.003 * 100;
      if (Math.abs(cao2 - 20.0) > 0.05) throw new Error(`Expected CaO2 ~20.0, got ${cao2}`);
    },
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "A gastrointestinal bleed patient has hemoglobin 8 g/dL, SaO2 98% (0.98), and PaO2 100 mmHg on nasal oxygen. What is the approximate Arterial Oxygen Content (CaO2)?",
    answer: "10.8 mL/dL",
    distractors: ["19.8 mL/dL", "15.6 mL/dL", "6.2 mL/dL"],
    rationale: "CaO2 = (1.34 × 8 × 0.98) + (0.003 × 100) = 10.51 + 0.30 = 10.81 mL/dL, showing how severe anemia nearly halves oxygen delivery despite normal PaO2 and SaO2.",
    wrongReasons: [
      "A content near 19.8 mL/dL assumes normal 15 g/dL hemoglobin and overlooks the catastrophic drop caused by severe anemia at 8 g/dL.",
      "A value near 15.6 mL/dL corresponds to a hemoglobin near 12 g/dL rather than acute hemorrhage down to 8 g/dL.",
      "A value of 6.2 mL/dL underestimates hemoglobin-bound oxygen by omitting nearly half of the 1.34 × 8 × 0.98 bound capacity.",
    ],
    mathCheck: () => {
      const cao2 = 1.34 * 8 * 0.98 + 0.003 * 100;
      if (Math.abs(cao2 - 10.81) > 0.05) throw new Error(`Expected CaO2 ~10.81, got ${cao2}`);
    },
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "evaluate",
    prompt: "Why does raising FiO2 from 0.40 to 1.00 yield minimal improvement in oxygen content for an anemic patient whose hemoglobin is 6.5 g/dL and SaO2 is already 99%?",
    answer: "Dissolved plasma oxygen adds negligible volume",
    distractors: ["Hemoglobin drops affinity when FiO2 exceeds 0.60", "High oxygen destroys circulating red blood cells", "Alveolar ventilation stops when SaO2 reaches 99%"],
    rationale: "Because hemoglobin is already 99% saturated and plasma dissolves only 0.003 mL O2/dL per mmHg PaO2, extra FiO2 adds negligible CaO2; red-cell transfusion is required to restore oxygen capacity.",
    wrongReasons: [
      "Elevated inspired oxygen tension does not lower hemoglobin binding affinity; instead, saturation reaches its plateau near 100% leaving little room for bound gains.",
      "Short-term high FiO2 causes absorption atelectasis and oxidative lung injury rather than immediate intravascular destruction of red blood cells.",
      "A high arterial saturation of 99% does not halt medullary respiratory drive in an otherwise healthy non-hypercapnic anemic patient.",
    ],
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which physiological extreme describes alveoli that are actively ventilated by fresh gas but receive zero pulmonary capillary blood perfusion, such as after a massive pulmonary embolism?",
    answer: "Alveolar deadspace",
    distractors: ["Absolute capillary shunt", "Physiologic diffusion equilibrium", "Silent venous admixture"],
    rationale: "Ventilation without perfusion (V/Q approaching infinity) defines alveolar deadspace, wasting minute ventilation and widening the PaCO2–ETCO2 gradient as seen in pulmonary embolism.",
    wrongReasons: [
      "Absolute capillary shunt represents the opposite extreme (V/Q = 0), where blood perfuses completely unventilated alveoli rather than unperfused ventilated alveoli.",
      "Diffusion equilibrium describes normal complete transfer of oxygen across healthy alveolar-capillary membranes rather than blocked pulmonary arterial blood flow.",
      "Venous admixture refers to poorly oxygenated blood mixing into arterial circulation through shunts or low-V/Q units rather than unperfused alveoli.",
    ],
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "Using the Bohr physiological deadspace equation, a ventilated patient has PaCO2 50 mmHg and mixed expired PECO2 35 mmHg. What is the calculated deadspace-to-tidal-volume ratio (VD/VT)?",
    answer: "30%",
    distractors: ["70%", "15%", "45%"],
    rationale: "Applying VD/VT = (PaCO2 - PECO2) / PaCO2 yields (50 - 35) / 50 = 15 / 50 = 0.30 (30%), falling within the normal spontaneous adult range of 20–40%.",
    wrongReasons: [
      "Seventy percent reflects the alveolar ventilation fraction (PECO2 / PaCO2) rather than the wasted deadspace proportion.",
      "Fifteen percent merely states the raw numerical difference (50 - 35) without dividing by PaCO2 of 50 mmHg.",
      "Forty-five percent overstates the deadspace fraction and would require a much lower mixed expired CO2 near 27.5 mmHg.",
    ],
    mathCheck: () => {
      if (Math.round(((50 - 35) / 50) * 100) !== 30) throw new Error('Expected VD/VT 30%');
    },
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "When evaluating an ICU patient’s mixed venous oxygen saturation (SvO2) from a pulmonary artery catheter, what does a sudden drop from 72% down to 48% indicate?",
    answer: "Increased tissue extraction or falling delivery",
    distractors: ["Excessive arterial hyperoxia from high FiO2", "Improved cardiac output with rest", "Severe cyanide cellular poisoning"],
    rationale: "Normal SvO2 is 60–80%; a drop below 60% shows tissues are extracting more oxygen from each deciliter of blood due to falling cardiac output, severe anemia, hypoxemia, or spiking metabolic demand.",
    wrongReasons: [
      "Excessive arterial hyperoxia elevates dissolved oxygen delivery and raises rather than drops mixed venous oxygen saturation.",
      "Improved cardiac output and physical rest increase oxygen supply relative to consumption, keeping SvO2 safely within or above 70%.",
      "Cyanide poisoning blocks mitochondrial oxygen utilization so tissues fail to extract O2, driving SvO2 abnormally high (> 85%) rather than low.",
    ],
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "At standard body temperature of 37°C, what constant water vapor pressure (PH2O) must be subtracted from barometric pressure in the Alveolar Gas Equation?",
    answer: "47 mmHg",
    distractors: ["21 mmHg", "76 mmHg", "100 mmHg"],
    rationale: "Air fully saturated with water vapor at 37°C inside the conducting airways exerts a constant partial pressure of 47 mmHg, leaving 760 - 47 = 713 mmHg of dry gas pressure at sea level.",
    wrongReasons: [
      "Twenty-one represents the fractional percentage of oxygen in ambient room air rather than saturated tracheal water vapor tension at body temperature.",
      "Seventy-six mmHg overestimates saturated water vapor tension at 37°C and would erroneously understate alveolar oxygen pressure.",
      "One hundred mmHg corresponds to normal sea-level arterial oxygen tension rather than the water vapor partial pressure of humidified tracheal gas.",
    ],
  },
  {
    unit: 1, topicId: "1.3", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "Which clinical scenario best exemplifies a physiological low V/Q ratio unit (between 0 and 0.8) that responds favorably to moderate supplemental oxygen?",
    answer: "Partial airway narrowing in acute asthma",
    distractors: ["Complete lobar collapse with zero airflow", "Massive saddle pulmonary embolus", "Intracardiac right-to-left septal defect"],
    rationale: "Partially obstructed bronchospastic airways still allow reduced airflow to perfused alveoli (low V/Q mismatch), so raising FiO2 enriches alveolar oxygen and markedly improves PaO2.",
    wrongReasons: [
      "Complete alveolar collapse provides zero ventilation (V/Q = 0 absolute shunt), preventing supplemental oxygen from reaching the perfusing capillary blood.",
      "A massive saddle pulmonary embolus cuts blood flow to ventilated alveoli, creating high V/Q alveolar deadspace rather than low V/Q venous admixture.",
      "An intracardiac right-to-left anatomic shunt bypasses the lungs completely so supplemental inspired oxygen cannot oxygenate the shunted venous stream.",
    ],
  },

  // =========================================================================
  // DOMAIN 1 — TOPIC 1.4: Pulmonary Function Testing (PFTs) (15 items)
  // =========================================================================
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "An adult smoker’s spirometry shows FVC 4.0 L (92% predicted) and FEV1 2.0 L (56% predicted). What is the FEV1/FVC ratio and primary ventilatory pattern?",
    answer: "50% — obstructive defect",
    distractors: ["80% — normal spirometry", "50% — pure restrictive defect", "92% — neuromuscular weakness"],
    rationale: "Dividing FEV1 (2.0 L) by FVC (4.0 L) equals 50% (< 70%), diagnosing airflow obstruction with a normal FVC characteristic of COPD or asthma.",
    wrongReasons: [
      "An 80% ratio would require an FEV1 of 3.2 L on a 4.0 L FVC, whereas 2.0 divided by 4.0 equals 50%.",
      "Restrictive defects maintain a normal or elevated FEV1/FVC ratio (>= 70–80%) with reduced FVC and TLC rather than a 50% obstructive ratio.",
      "Ninety-two percent is the FVC percent-predicted value, not the FEV1/FVC ratio, and neuromuscular weakness yields a restrictive pattern.",
    ],
    mathCheck: () => {
      if (Math.round((2.0 / 4.0) * 100) !== 50) throw new Error('Expected 50%');
    },
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "A patient with idiopathic pulmonary fibrosis yields FVC 2.5 L (62% predicted), FEV1 2.1 L (66% predicted), FEV1/FVC 84%, and TLC 64% predicted. How is this PFT classified?",
    answer: "Restrictive ventilatory defect",
    distractors: ["Severe obstructive airway disease", "Combined mixed obstruction and trapping", "Normal baseline adult spirometry"],
    rationale: "A normal-to-elevated FEV1/FVC ratio (84%) paired with proportionately reduced FVC and confirmed low Total Lung Capacity (64%, < 80% predicted) defines true pulmonary restriction.",
    wrongReasons: [
      "Obstructive airway disease reduces the FEV1/FVC ratio below 70% and elevates TLC/RV due to air trapping rather than lowering TLC to 64%.",
      "Mixed obstructive-restrictive defects show BOTH a reduced FEV1/FVC ratio (< 70%) and a reduced TLC (< 80%), whereas this ratio is high at 84%.",
      "Both FVC (62%) and TLC (64%) lie well below the 80% lower limit of normal, ruling out healthy baseline pulmonary function.",
    ],
    mathCheck: () => {
      if (Math.round((2.1 / 2.5) * 100) !== 84) throw new Error('Expected 84%');
    },
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "During pre- and post-bronchodilator spirometry, a patient’s FEV1 increases from 1.60 L to 1.92 L after albuterol. Does this satisfy ATS/ERS reversibility criteria?",
    answer: "Yes — improves 20% and 320 mL",
    distractors: ["No — falls short of 25% threshold", "No — fails the 400 mL volume rule", "Yes — solely because FVC exceeded 10%"],
    rationale: "The absolute gain is 320 mL (>= 200 mL) and the relative gain is (0.32 / 1.60) × 100 = 20% (>= 12%), meeting both ATS/ERS benchmarks for significant bronchodilator reversibility.",
    wrongReasons: [
      "Standard bronchodilator reversibility requires a 12% relative increase paired with 200 mL absolute volume gain rather than a 25% cutoff.",
      "The minimum volume threshold for significant reversibility is 200 mL, not 400 mL, so a 320 mL improvement clearly qualifies.",
      "Reversibility is demonstrated directly here by the 20% and 320 mL FEV1 gain rather than relying on a 10% FVC cutoff.",
    ],
    mathCheck: () => {
      const pct = ((1.92 - 1.60) / 1.60) * 100;
      if (Math.abs(pct - 20) > 0.1 || Math.round((1.92 - 1.60) * 1000) !== 320) throw new Error('Expected 20% and 320 mL');
    },
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "After nebulized albuterol, a patient’s FEV1 improves from 1.00 L to 1.14 L (+14% and +140 mL). How should the respiratory therapist report the bronchodilator response?",
    answer: "Not significant — volume gain under 200 mL",
    distractors: ["Significant — relative rise exceeds 12%", "Significant — meets both ATS criteria", "Invalid — requires doubling baseline FEV1"],
    rationale: "Both conditions (>= 12% AND >= 200 mL) must be satisfied simultaneously; although +14% exceeds 12%, the +140 mL gain falls below the mandatory 200 mL floor.",
    wrongReasons: [
      "Meeting the 12% relative cutoff alone is insufficient in patients with very low baseline FEV1 because small random measurement noise can produce > 12% shifts.",
      "Because 140 mL is below the required 200 mL absolute increase, the result fails rather than meets both ATS/ERS reversibility thresholds.",
      "Doubling baseline FEV1 (100% increase) is not required for bronchodilator responsiveness; 12% and 200 mL constitute the established criteria.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which static lung volume or capacity CANNOT be measured directly by simple bedside spirometry because air remains in the lungs after maximal exhalation?",
    answer: "Residual Volume (RV)",
    distractors: ["Inspiratory Reserve Volume", "Forced Vital Capacity", "Expiratory Reserve Volume"],
    rationale: "Because Residual Volume cannot be exhaled into a spirometer, RV — as well as FRC (ERV + RV) and TLC (VC + RV) — requires body plethysmography, helium dilution, or nitrogen washout.",
    wrongReasons: [
      "Inspiratory Reserve Volume is measured directly on spirometry as the maximal volume inhaled above a normal resting tidal inspiration.",
      "Forced Vital Capacity is the core direct maneuver of spirometry measuring maximal air forcefully exhaled after a full inspiration.",
      "Expiratory Reserve Volume is directly recorded by spirometry as the maximal air exhaled below resting end-expiration.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "Why is body plethysmography more accurate than closed-circuit helium dilution when measuring Total Lung Capacity in a patient with severe bullous emphysema?",
    answer: "Measures both ventilated and trapped alveolar gas",
    distractors: ["Requires no patient panting maneuver inside", "Eliminates carbon monoxide hemoglobin binding", "Replaces spirometry for FEV1 calculation"],
    rationale: "Body plethysmography applies Boyle’s Law to measure ALL compressible intrathoracic gas, whereas helium dilution only equilibrates with communicating airways and underestimates non-communicating bullae.",
    wrongReasons: [
      "Body plethysmography specifically requires a brief gentle panting maneuver against a closed shutter to calculate thoracic gas volume via Boyle’s Law.",
      "Carbon monoxide hemoglobin binding pertains to DLCO diffusion testing rather than helium dilution versus plethysmographic lung volume measurement.",
      "Plethysmography supplements spirometry to determine FRC, RV, and TLC rather than replacing forced expiratory FEV1 spirometry.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "A patient with obstructive spirometry displays a concave, 'scooped-out' expiratory limb on the flow-volume loop alongside reduced FEF25–75%. Which anatomical region is primarily impaired early?",
    answer: "Small peripheral conducting airways",
    distractors: ["Extrathoracic glottic vocal folds", "Bony rib cage and diaphragm", "Pulmonary arterial main trunk"],
    rationale: "Effort-independent mid-expiratory flow (FEF25–75%) and scooping of the descending expiratory flow-volume curve sensitively reflect early narrowing and dynamic collapse of small airways.",
    wrongReasons: [
      "Extrathoracic upper-airway obstruction flattens the inspiratory limb of the flow-volume loop rather than scooping out the mid-to-late expiratory curve.",
      "Chest-wall or diaphragmatic restriction shrinks the overall width of the loop symmetrically while maintaining a steep, convex expiratory slope.",
      "Pulmonary arterial narrowing affects vascular perfusion and DLCO rather than producing concave expiratory airflow scooping.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "A flow-volume loop shows symmetrical flattening (box-like truncation) of BOTH the inspiratory and expiratory limbs. Which structural abnormality produces this classic pattern?",
    answer: "Fixed upper-airway obstruction",
    distractors: ["Variable extrathoracic vocal cord palsy", "Diffuse asthmatic small-airway spasm", "Mild basilar pulmonary fibrosis"],
    rationale: "A rigid lesion such as tracheal stenosis or an obstructing tracheal tumor resists pressure changes equally during inhalation and exhalation, flattening both limbs into a box-like loop.",
    wrongReasons: [
      "Variable extrathoracic obstruction (such as vocal cord paralysis) collapses inward on inspiration, flattening ONLY the inspiratory limb while sparing expiration.",
      "Asthmatic small-airway bronchospasm scoops the expiratory curve downward without flattening the peak of the inspiratory limb.",
      "Pulmonary fibrosis produces a tall, narrow 'witch’s hat' flow-volume loop with preserved peak flows rather than symmetric box-like truncation.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Before testing clinic patients, a therapist injects air from a certified 3.0-L calibration syringe into a spirometer. What measured volume range confirms acceptable +/- 3% calibration accuracy?",
    answer: "2.91 to 3.09 L",
    distractors: ["2.70 to 3.30 L", "2.85 to 3.15 L", "2.99 to 3.01 L"],
    rationale: "ATS/ERS spirometry quality standards mandate daily verification with a 3.0-L syringe within +/- 3% (3.0 × 0.03 = 0.09 L), corresponding to 2.91–3.09 L.",
    wrongReasons: [
      "A span of 2.70 to 3.30 L permits a +/- 10% volume error, which would grossly distort clinical FVC and FEV1 classification.",
      "A window of 2.85 to 3.15 L corresponds to a +/- 5% tolerance that exceeds the strict +/- 3% ATS spirometer calibration limit.",
      "A +/- 0.3% tolerance (2.99–3.01 L) is far tighter than practical mechanical syringe tolerances required by ATS guidelines.",
    ],
    mathCheck: () => {
      if (Math.round(3.0 * 0.97 * 100) !== 291 || Math.round(3.0 * 1.03 * 100) !== 309) throw new Error('Expected 2.91-3.09');
    },
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "According to ATS/ERS spirometry repeatability criteria, what maximum difference is permitted between the two largest acceptable FVC and FEV1 efforts?",
    answer: "150 mL or less",
    distractors: ["400 mL or less", "500 mL or less", "25 mL or less"],
    rationale: "After obtaining at least three acceptable forced maneuvers, the two highest FVC values and two highest FEV1 values must each agree within 150 mL (or 100 mL if FVC <= 1.0 L).",
    wrongReasons: [
      "A 400 mL discrepancy between top efforts signals inconsistent patient effort, air leak, or submaximal inspiration requiring additional coaching.",
      "Permitting a half-liter (500 mL) gap invalidates clinical comparisons and could falsely mimic a bronchodilator response.",
      "Demanding agreement within 25 mL is unrealistically strict for voluntary human forced expiratory maneuvers and would reject valid tests.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient’s lung volume study reports Vital Capacity (VC) 4.2 L, Expiratory Reserve Volume (ERV) 1.2 L, and Residual Volume (RV) 1.8 L. What are Total Lung Capacity (TLC) and FRC?",
    answer: "TLC 6.0 L and FRC 3.0 L",
    distractors: ["TLC 5.4 L and FRC 2.4 L", "TLC 7.2 L and FRC 3.0 L", "TLC 6.0 L and FRC 5.4 L"],
    rationale: "TLC equals VC + RV = 4.2 + 1.8 = 6.0 L, and Functional Residual Capacity (FRC) equals ERV + RV = 1.2 + 1.8 = 3.0 L.",
    wrongReasons: [
      "Subtracting or mispairing ERV with VC yields incorrect capacities; TLC specifically sums VC and RV (6.0 L), while FRC sums ERV and RV (3.0 L).",
      "Adding ERV twice into VC (4.2 + 1.2 + 1.8 = 7.2 L) double-counts expiratory reserve volume because ERV is already included inside Vital Capacity.",
      "Summing VC and ERV (5.4 L) does not represent FRC, which is defined strictly as the gas remaining after normal quiet exhalation (ERV + RV).",
    ],
    mathCheck: () => {
      if (Math.round((4.2 + 1.8) * 10) !== 60 || Math.round((1.2 + 1.8) * 10) !== 30) throw new Error('Expected TLC 6.0 and FRC 3.0');
    },
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which clinical factor causes an artificially ELEVATED Diffusing Capacity for Carbon Monoxide (DLCO) rather than a decreased measurement?",
    answer: "Polycythemia or alveolar hemorrhage",
    distractors: ["Severe panlobular emphysema", "Idiopathic interstitial lung fibrosis", "Moderate iron-deficiency anemia"],
    rationale: "Excess circulating hemoglobin in polycythemia or free red blood cells inside alveoli during pulmonary hemorrhage bind extra inhaled carbon monoxide, elevating measured DLCO.",
    wrongReasons: [
      "Panlobular emphysema permanently destroys alveolar-capillary surface area, causing a marked reduction in measured diffusing capacity.",
      "Interstitial pulmonary fibrosis thickens the alveolar-capillary membrane barrier and impairs gas diffusion, lowering diffusing capacity significantly.",
      "Anemia reduces total hemoglobin available to bind carbon monoxide inside pulmonary capillaries, lowering uncorrected DLCO.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "During a methacholine bronchial challenge test for suspected occult asthma, what standard spirometric drop confirms a positive airway hyperresponsiveness result?",
    answer: "FEV1 falls by 20% or more",
    distractors: ["FVC rises by 15% or more", "TLC decreases by 30% or more", "DLCO drops by 10% or more"],
    rationale: "A positive methacholine bronchoprovocation challenge (PC20) is defined by a >= 20% decrease in FEV1 from baseline, after which a short-acting bronchodilator is administered to reverse bronchospasm.",
    wrongReasons: [
      "Methacholine provokes acute bronchial smooth-muscle constriction that lowers airflow rather than raising Forced Vital Capacity by 15%.",
      "Total Lung Capacity is not used to score bronchoprovocation endpoints and typically rises slightly with acute air trapping rather than dropping 30%.",
      "Diffusing capacity is not measured serially during methacholine provocation testing and remains unaffected by brief bronchoconstriction.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which bedside lung capacity equals the sum of Tidal Volume (VT) plus maximal inhaled reserve volume (IRV)?",
    answer: "Inspiratory Capacity (IC)",
    distractors: ["Vital Capacity (VC)", "Functional Residual Capacity (FRC)", "Total Lung Capacity (TLC)"],
    rationale: "Inspiratory Capacity represents the maximal volume of air that can be inhaled starting from resting end-expiratory level, equaling VT + IRV.",
    wrongReasons: [
      "Vital Capacity includes Expiratory Reserve Volume in addition to Tidal Volume and Inspiratory Reserve Volume (VT + IRV + ERV).",
      "Functional Residual Capacity sums the volumes remaining in the lungs after normal quiet expiration (ERV + RV) rather than inspiratory volumes.",
      "Total Lung Capacity encompasses all four primary lung volumes together (VT + IRV + ERV + RV) rather than only the two inspiratory components.",
    ],
  },
  {
    unit: 1, topicId: "1.4", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "A severely obstructed COPD patient has FEV1/FVC 46%, FVC 68% predicted, and TLC 128% predicted. Why should this pattern NOT be labeled a mixed restrictive disorder?",
    answer: "Elevated TLC excludes true restriction",
    distractors: ["Reduced FVC alone rules out obstruction", "Low FEV1/FVC confirms pulmonary fibrosis", "High TLC proves normal airway caliber"],
    rationale: "Severe air trapping (high RV) can compress FVC below 80% predicted ('pseudorestriction'), but an elevated TLC of 128% proves hyperinflation and excludes a true restrictive defect (TLC < 80%).",
    wrongReasons: [
      "Reduced FVC occurs in both restriction and severe air-trapping obstruction, so low FVC alone never rules out an obstructive disorder.",
      "A markedly low FEV1/FVC ratio of 46% defines severe airflow obstruction rather than interstitial fibrosis, which preserves or raises the ratio.",
      "An elevated Total Lung Capacity of 128% signifies pathologic hyperinflation from trapped air rather than normal conducting airway caliber.",
    ],
  },

  // =========================================================================
  // DOMAIN 1 — TOPIC 1.5: Hemodynamic Monitoring & Imaging (15 items)
  // =========================================================================
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "What is the normal adult resting range for Pulmonary Capillary Wedge Pressure (PCWP), reflecting left atrial and left ventricular end-diastolic preload?",
    answer: "4 to 12 mmHg",
    distractors: ["18 to 28 mmHg", "70 to 100 mmHg", "25 to 40 mmHg"],
    rationale: "Normal PCWP measures 4–12 mmHg when the Swan-Ganz balloon occludes a pulmonary artery branch; readings > 18 mmHg indicate left-heart fluid overload or cardiogenic pulmonary edema.",
    wrongReasons: [
      "Readings between 18 and 28 mmHg indicate pathological left atrial hypertension and cardiogenic pulmonary edema rather than normal resting preload.",
      "Pressures of 70 to 100 mmHg represent normal systemic Mean Arterial Pressure (MAP) rather than low-pressure pulmonary venous wedge readings.",
      "Values of 25 to 40 mmHg correspond to pulmonary artery systolic pressures or mild pulmonary hypertension rather than normal capillary wedge pressure.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "A hypotensive ICU patient has CVP 1 mmHg, PAP 14/5 mmHg, PCWP 3 mmHg, CO 3.0 L/min, and SVR 1,550 dynes·s/cm5. Which shock state matches this hemodynamic profile?",
    answer: "Hypovolemic shock",
    distractors: ["Early hyperdynamic septic shock", "Left-heart cardiogenic shock", "Acute massive pulmonary embolism"],
    rationale: "Uniformly low preload pressures (CVP, PAP, PCWP) combined with low cardiac output and compensatory high systemic vascular resistance (SVR > 1,200) define hypovolemic shock needing fluid resuscitation.",
    wrongReasons: [
      "Early septic shock presents with profound vasodilation yielding low SVR (< 800) and elevated cardiac output rather than intense vasoconstriction with low CO.",
      "Cardiogenic shock from left ventricular failure elevates PCWP above 18 mmHg rather than dropping wedge pressure to 3 mmHg.",
      "Massive pulmonary embolism spikes CVP and pulmonary artery pressure sharply while leaving PCWP normal rather than dropping both CVP and PAP.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "A patient with acute bilateral alveolar infiltrates shows CVP 11 mmHg, PAP 42/22 mmHg, PCWP 24 mmHg, and Cardiac Output 3.2 L/min. What diagnosis do these pressures confirm?",
    answer: "Cardiogenic pulmonary edema",
    distractors: ["Non-cardiogenic acute ARDS", "Severe intravascular hypovolemia", "Distributive neurogenic shock"],
    rationale: "An elevated PCWP exceeding 18 mmHg paired with reduced cardiac output demonstrates left ventricular pump failure backing pressure into the pulmonary capillaries (cardiogenic pulmonary edema).",
    wrongReasons: [
      "Non-cardiogenic ARDS results from alveolar-capillary membrane permeability injury with a normal or low PCWP (<= 18 mmHg) rather than 24 mmHg.",
      "Intravascular hypovolemia lowers CVP, PAP, and PCWP simultaneously below normal rather than elevating all filling pressures.",
      "Neurogenic shock causes loss of sympathetic tone with low SVR, bradycardia, and low filling pressures rather than left atrial hypertension.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "Hemodynamic data from a dyspneic postoperative patient show CVP 14 mmHg, PAP 48/24 mmHg, and PCWP 8 mmHg. Which vascular disorder explains high right-sided pressures with a normal wedge pressure?",
    answer: "Pulmonary hypertension or embolism",
    distractors: ["Severe mitral valve stenosis", "Left ventricular systolic failure", "Acute isotonic volume depletion"],
    rationale: "Obstruction or vasoconstriction within the pulmonary arterial bed raises right atrial (CVP) and pulmonary artery pressures (PAP) upstream while leaving downstream left atrial PCWP normal (8 mmHg).",
    wrongReasons: [
      "Mitral stenosis impedes blood leaving the left atrium, driving PCWP markedly above 18 mmHg rather than keeping wedge pressure normal at 8 mmHg.",
      "Left ventricular systolic failure elevates left-sided filling pressure (PCWP > 18 mmHg) before backing pressure up to the right heart.",
      "Acute volume depletion drops CVP below 2 mmHg and lowers PAP rather than raising right atrial pressure to 14 mmHg.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "An ICU patient has MAP 60 mmHg, CVP 4 mmHg, and Cardiac Output 7.0 L/min. Calculate Systemic Vascular Resistance (SVR) and identify the probable shock pattern.",
    answer: "640 dynes·s/cm5 — distributive septic shock",
    distractors: ["1,450 dynes·s/cm5 — hypovolemic shock", "1,120 dynes·s/cm5 — normal vascular tone", "1,680 dynes·s/cm5 — cardiogenic shock"],
    rationale: "Applying SVR = [(MAP - CVP) × 80] / CO gives [(60 - 4) × 80] / 7.0 = 4,480 / 7 = 640 dynes·s/cm5 (< 800), confirming profound vasodilation with high CO typical of early septic shock.",
    wrongReasons: [
      "An SVR of 1,450 dynes·s/cm5 reflects compensatory vasoconstriction seen in hypovolemia rather than low-resistance septic vasodilation.",
      "Normal resting adult SVR spans 800–1,200 dynes·s/cm5; a calculated reading of 640 sits substantially below the normal lower limit.",
      "Cardiogenic shock combines low cardiac output with elevated compensatory SVR exceeding 1,200 rather than high output and low SVR.",
    ],
    mathCheck: () => {
      if (Math.round(((60 - 4) * 80) / 7) !== 640) throw new Error('Expected SVR 640');
    },
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Compute Mean Arterial Pressure (MAP) for an adult patient whose arterial line reads 120/60 mmHg.",
    answer: "80 mmHg",
    distractors: ["90 mmHg", "100 mmHg", "60 mmHg"],
    rationale: "Using MAP = [SBP + (2 × DBP)] / 3 yields [120 + (2 × 60)] / 3 = 240 / 3 = 80 mmHg, safely within the normal 70–100 mmHg perfusion range.",
    wrongReasons: [
      "Ninety mmHg results from taking a simple arithmetic average of systolic and diastolic pressures, ignoring that diastole lasts twice as long as systole.",
      "One hundred mmHg erroneously weights systolic pressure twice instead of diastolic pressure in the mean arterial equation.",
      "Sixty mmHg reflects only the isolated diastolic arterial pressure without incorporating the essential systolic perfusion contribution.",
    ],
    mathCheck: () => {
      if (Math.round((120 + 2 * 60) / 3) !== 80) throw new Error('Expected MAP 80');
    },
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient with head trauma has MAP 85 mmHg and intracranial pressure (ICP) 15 mmHg. What is the Cerebral Perfusion Pressure (CPP)?",
    answer: "70 mmHg",
    distractors: ["100 mmHg", "55 mmHg", "42 mmHg"],
    rationale: "Cerebral Perfusion Pressure equals MAP minus ICP (85 - 15 = 70 mmHg), meeting the target range (>= 60–70 mmHg) required to preserve brain oxygenation.",
    wrongReasons: [
      "Adding ICP to MAP (85 + 15 = 100 mmHg) reverses the physiological gradient because intracranial pressure opposes rather than assists cerebral blood flow.",
      "Fifty-five mmHg subtracts twice the measured intracranial pressure and would falsely suggest critically inadequate cerebral perfusion.",
      "Forty-two mmHg divides MAP in half rather than subtracting intracranial pressure from Mean Arterial Pressure.",
    ],
    mathCheck: () => {
      if (85 - 15 !== 70) throw new Error('Expected CPP 70');
    },
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "A patient receiving benzocaine topical throat spray before bronchoscopy develops chocolate-brown blood and a pulse oximetry reading hovering stubbornly near 85% despite 100% FiO2. What condition occurred?",
    answer: "Methemoglobinemia",
    distractors: ["Carboxyhemoglobin toxicity", "Severe venous vasoconstriction", "Acute polycythemia vera"],
    rationale: "Topical anesthetics (benzocaine) and inhaled nitric oxide can oxidize ferrous iron to methemoglobin, which absorbs red and infrared light equally and drives SpO2 toward ~85% (treat with methylene blue).",
    wrongReasons: [
      "Carboxyhemoglobin from smoke inhalation mimics oxyhemoglobin at red wavelengths and forces standard pulse oximeters falsely high near 98–100% rather than 85%.",
      "Severe vasoconstriction causes low-perfusion erratic signal loss on pulse oximetry rather than chocolate-brown blood and a fixed 85% reading.",
      "Polycythemia increases red-cell mass without oxidizing hemoglobin iron or locking pulse oximetry readings near 85%.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "On continuous waveform capnography, what characteristic shape of the phase III alveolar plateau signals severe bronchospasm or COPD airflow obstruction?",
    answer: "Upward-sloping shark-fin plateau",
    distractors: ["Flat horizontal zero baseline", "Abrupt square rectangular plateau", "Progressive exponential step-down"],
    rationale: "Uneven alveolar emptying in severe asthma or COPD delays CO2 arrival from obstructed lung units, converting the flat phase III plateau into a steep upward 'shark-fin' slope.",
    wrongReasons: [
      "A flat zero-mmHg baseline indicates esophageal intubation, circuit disconnection, apnea, or complete cardiac arrest rather than bronchospasm.",
      "A crisp rectangular square plateau with a sharp drop represents normal uniform alveolar emptying without significant airway obstruction.",
      "A progressive step-down to low ETCO2 reflects plummeting cardiac output, massive pulmonary embolism, or hyperventilation rather than airway narrowing.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "During mechanical ventilation of a stable patient, waveform capnography drops abruptly from 38 mmHg to 16 mmHg while arterial PaCO2 rises to 48 mmHg and heart rate spikes. What event is most likely?",
    answer: "Acute pulmonary embolism",
    distractors: ["Accidental circuit water condensation", "Mild metabolic alkalosis resolution", "Normal spontaneous weaning transition"],
    rationale: "A sudden widening of the PaCO2–ETCO2 gradient (from normal 2–5 mmHg to 32 mmHg) with abrupt ETCO2 drop and tachycardia signals sudden alveolar deadspace from pulmonary embolism or falling perfusion.",
    wrongReasons: [
      "Circuit condensate causes oscillatory artifacts or sensor fogging rather than an abrupt sustained 32 mmHg PaCO2–ETCO2 gap with acute tachycardia.",
      "Metabolic alkalosis resolution does not create acute massive alveolar deadspace or cause end-tidal CO2 to plummet suddenly by more than half.",
      "Normal weaning maintains a narrow 2–5 mmHg PaCO2–ETCO2 difference rather than causing abrupt hemodynamic instability and deadspace widening.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "On an anteroposterior chest radiograph taken after oral intubation, where should the distal tip of the endotracheal tube ideally be positioned?",
    answer: "2 to 5 cm above the carina",
    distractors: ["Directly touching the main carina", "2 cm inside the right mainstem bronchus", "Level with the first cervical vertebra"],
    rationale: "Positioning the ETT tip 2–5 cm above the carina (approximately T3–T4 with neutral head position) prevents right mainstem migration on neck flexion and accidental extubation on neck extension.",
    wrongReasons: [
      "Resting directly on the carina triggers severe coughing, mucosal ulceration, and immediate right mainstem slip whenever the patient flexes their neck.",
      "Placing the tube inside the right mainstem bronchus leaves the entire left lung unventilated, causing rapid left lung collapse and hypoxemia.",
      "Positioning the tip at C1 places the cuff above the vocal cords in the pharynx, resulting in imminent accidental extubation and aspiration.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which classic chest radiograph triad strongly supports acute cardiogenic pulmonary edema from left ventricular failure?",
    answer: "Cardiomegaly, bat-wing infiltrates, Kerley B lines",
    distractors: ["Hyperlucency, flattened diaphragm, narrow heart", "Unilateral white-out with ipsilateral shift", "Apical cavitary lesions with mediastinal nodes"],
    rationale: "Enlarged cardiac silhouette, symmetric perihilar 'bat-wing/butterfly' alveolar opacities, and horizontal peripheral septal Kerley B lines represent hallmark radiographic features of CHF pulmonary edema.",
    wrongReasons: [
      "Hyperlucency, flattened hemidiaphragms, and a narrow vertical teardrop heart describe chronic hyperinflation in severe emphysema rather than acute CHF.",
      "Unilateral hemithorax white-out with ipsilateral tracheal shift indicates complete lobar atelectasis or pneumonectomy rather than bilateral cardiogenic edema.",
      "Upper-lobe cavitary opacities with hilar lymphadenopathy suggest pulmonary tuberculosis rather than acute left ventricular hydrostatic edema.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "An upright chest radiograph shows blunting of the right costophrenic angle with a concave upward fluid border (meniscus sign). Which bedside imaging view best confirms whether this fluid is free-flowing?",
    answer: "Affected-side lateral decubitus view",
    distractors: ["Expiratory apical lordotic view", "Supine portable abdominal view", "Cervical lateral soft-tissue view"],
    rationale: "Placing the patient in a right lateral decubitus position allows free-flowing pleural effusion fluid to layer evenly along the dependent lateral chest wall before thoracentesis.",
    wrongReasons: [
      "An apical lordotic projection elevates the clavicles to inspect upper-lobe lung apices rather than demonstrating gravity-dependent pleural fluid layering.",
      "A supine abdominal radiograph focuses below the diaphragm and allows pleural fluid to spread diffusely posteriorly without confirming free layering.",
      "A lateral neck film evaluates supraglottic and subglottic pediatric airways rather than dependent pleural space fluid collections.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which radiographic finding distinguishes a simple pneumothorax from severe bullous emphysema on an upright expiratory chest film?",
    answer: "Visible visceral pleural line lacking peripheral markings",
    distractors: ["Diffuse bilateral air bronchograms in bases", "Enlarged pulmonary hilar vascular trunks", "Elevated ipsilateral hemidiaphragm with crowding"],
    rationale: "A sharp thin white visceral pleural edge separated from the chest wall by a hyperlucent zone devoid of distal bronchovascular markings definitively identifies a pneumothorax.",
    wrongReasons: [
      "Air bronchograms represent air-filled conducting bronchi silhouetted against fluid-filled consolidated alveoli in pneumonia or ARDS rather than pleural air.",
      "Engorged pulmonary hilar trunks indicate pulmonary hypertension or left-heart venous congestion rather than free air in the pleural cavity.",
      "Elevated hemidiaphragm and rib crowding occur with volume loss in atelectasis rather than pleural air expansion.",
    ],
  },
  {
    unit: 1, topicId: "1.5", practiceId: "rrt-p1-patient-data-diagnostics", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "During Swan-Ganz monitoring, the pulmonary artery tracing suddenly stays permanently wedged without balloon inflation. What immediate complication must the therapist suspect and address?",
    answer: "Distal wedging risking lung infarction",
    distractors: ["Normal spontaneous calibration drift", "Acute systemic arterial hypertension", "Inadvertent catheter pullback to atrium"],
    rationale: "A persistently damped wedge waveform with a deflated balloon indicates spontaneous distal catheter advancement into a small pulmonary arteriole, risking thrombosis and pulmonary infarction unless promptly pulled back slightly.",
    wrongReasons: [
      "Transducer calibration drift shifts numerical zero offset gradually rather than transforming a sharp pulsatile PA waveform into a flat wedged tracing.",
      "Systemic arterial hypertension elevates radial arterial pressure lines without causing spontaneous wedging of a right-heart pulmonary artery catheter.",
      "Catheter pullback into the right ventricle produces wide high-systolic / near-zero-diastolic ventricular spikes rather than a low damped wedge tracing.",
    ],
  },

  // =========================================================================
  // DOMAIN 2 — TOPIC 2.1: Medical Gas Cylinders & Safety (15 items)
  // =========================================================================
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A portable E cylinder of oxygen registers 2,000 psig and supplies a nasal cannula at 4 L/min. Using the E-tank factor of 0.28, how long will this cylinder last?",
    answer: "140 minutes",
    distractors: ["70 minutes", "280 minutes", "112 minutes"],
    rationale: "Applying Duration (min) = (Gauge PSI × 0.28) / Flow yields (2,000 × 0.28) / 4 = 560 / 4 = 140 minutes (2 hours 20 minutes).",
    wrongReasons: [
      "Seventy minutes represents runtime at 8 L/min rather than 4 L/min for a 2,000 psig portable E cylinder.",
      "Two hundred eighty minutes corresponds to a 2 L/min flow rate, cutting gas consumption in half compared to 4 L/min.",
      "One hundred twelve minutes would occur at 5 L/min (560 / 5 = 112 min) rather than at 4 L/min.",
    ],
    mathCheck: () => {
      if (Math.floor((2000 * 0.28) / 4) !== 140) throw new Error('Expected 140 min');
    },
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "An H cylinder of oxygen reads 1,500 psig and delivers 10 L/min to a bedside oxygen blender backup. Using the H-tank factor of 3.14, what is the runtime in minutes?",
    answer: "471 minutes",
    distractors: ["42 minutes", "628 minutes", "314 minutes"],
    rationale: "Duration equals (1,500 × 3.14) / 10 = 4,710 / 10 = 471 minutes (7 hours 51 minutes), showing why large H cylinders sustain high flows far longer than E tanks.",
    wrongReasons: [
      "Forty-two minutes results from erroneously applying the small E-cylinder factor (0.28) instead of the large H-cylinder factor (3.14).",
      "Six hundred twenty-eight minutes corresponds to a 2,000 psig H cylinder at 10 L/min rather than 1,500 psig.",
      "Three hundred fourteen minutes reflects a 1,000 psig H tank at 10 L/min rather than one pressurized to 1,500 psig.",
    ],
    mathCheck: () => {
      if (Math.floor((1500 * 3.14) / 10) !== 471) throw new Error('Expected 471 min');
    },
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "An E oxygen cylinder shows 1,500 psig while running a non-rebreather mask at 15 L/min during ICU transport. How many minutes remain until empty?",
    answer: "28 minutes",
    distractors: ["56 minutes", "70 minutes", "18 minutes"],
    rationale: "Using (1,500 × 0.28) / 15 gives 420 / 15 = 28 minutes, underscoring the need to carry a spare cylinder or connect to wall O2 immediately upon arrival.",
    wrongReasons: [
      "Fifty-six minutes assumes half the actual oxygen consumption (7.5 L/min) rather than the full 15 L/min non-rebreather demand.",
      "Seventy minutes represents the runtime of a 1,500 psig E tank at 6 L/min rather than high-flow 15 L/min delivery.",
      "Eighteen minutes reflects a lower tank pressure near 1,000 psig rather than the full 1,500 psig reading on the gauge.",
    ],
    mathCheck: () => {
      if (Math.floor((1500 * 0.28) / 15) !== 28) throw new Error('Expected 28 min');
    },
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "Hospital policy mandates leaving a 200 psig safety reserve in transport tanks. An E cylinder currently reads 2,000 psig and supplies 6 L/min. How many usable minutes remain before hitting 200 psig?",
    answer: "84 minutes",
    distractors: ["93 minutes", "56 minutes", "126 minutes"],
    rationale: "Subtracting the 200 psig reserve leaves 1,800 usable psig; (1,800 × 0.28) / 6 = 504 / 6 = 84 usable minutes before reaching the safety threshold.",
    wrongReasons: [
      "Ninety-three minutes calculates total runtime all the way down to zero psig (2,000 × 0.28 / 6), ignoring the mandatory 200 psig safety buffer.",
      "Fifty-six minutes corresponds to only 1,200 usable psig rather than 1,800 usable psig above the 200 psig floor.",
      "One hundred twenty-six minutes reflects a 4 L/min flow rate instead of 6 L/min across the 1,800 usable psig drop.",
    ],
    mathCheck: () => {
      if (Math.floor(((2000 - 200) * 0.28) / 6) !== 84) throw new Error('Expected 84 min');
    },
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which safety indexing mechanism uses unique pin-hole spacing on small E-cylinder yoke valves to prevent connecting an oxygen regulator onto a nitrous oxide or air tank?",
    answer: "Pin Index Safety System (PISS)",
    distractors: ["Diameter Index Safety System", "American Standard Safety System", "Compressed Gas Manifold Code"],
    rationale: "The Pin Index Safety System (PISS) governs small cylinders (sizes A–E), requiring exact pin alignment—such as pins 2 and 5 for oxygen—before the yoke seats.",
    wrongReasons: [
      "The Diameter Index Safety System (DISS) applies to threaded low-pressure (< 200 psig) wall outlets and ventilator hoses rather than high-pressure small cylinder yokes.",
      "The American Standard Safety System (ASS) uses threaded outlet diameters on large stationary H and K cylinders rather than pins on small E tanks.",
      "Compressed Gas Manifold Codes govern central hospital supply room piping rather than portable small-tank yoke valve pin geometry.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "remember",
    prompt: "Which exact Pin Index Safety System (PISS) hole positions correspond to a standard medical Oxygen E cylinder?",
    answer: "Positions 2 and 5",
    distractors: ["Positions 1 and 5", "Positions 3 and 5", "Positions 2 and 6"],
    rationale: "Under PISS specifications, medical Oxygen uses pin positions 2 and 5, whereas Medical Air uses 1 and 5 and Nitrous Oxide uses 3 and 5.",
    wrongReasons: [
      "Pin positions 1 and 5 designate compressed Medical Air cylinders rather than pure medical Oxygen cylinders.",
      "Pin positions 3 and 5 designate Nitrous Oxide cylinders used in anesthesia rather than medical Oxygen.",
      "Pin positions 2 and 6 designate carbon dioxide/oxygen mixtures (> 7% CO2) rather than 100% medical Oxygen.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Where in the hospital oxygen supply network is the Diameter Index Safety System (DISS) used to prevent accidental gas cross-connections?",
    answer: "Low-pressure (<200 psig) wall and hose fittings",
    distractors: ["High-pressure 2,200 psig E-tank post valves", "Large stationary H-cylinder threaded stems", "Outdoor cryogenic bulk liquid fill ports"],
    rationale: "DISS matches unique concentric body and nipple diameters on low-pressure (< 200 psig) threaded outlets such as 50-psig wall stations, blenders, and ventilator supply hoses.",
    wrongReasons: [
      "High-pressure 2,200 psig E-cylinder post valves use the Pin Index Safety System (PISS) rather than threaded low-pressure DISS connectors.",
      "Large stationary H-cylinder valves operate at 2,200 psig and utilize the American Standard Safety System (ASS) rather than DISS.",
      "Bulk cryogenic liquid oxygen delivery trucks use specialized cryogenic tank couplings distinct from low-pressure clinical DISS wall fittings.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "During intrahospital transport with an E cylinder fitted with a Bourdon-gauge flowmeter, the oxygen tubing becomes sharply kinked underneath a bed rail. How does the Bourdon dial react?",
    answer: "Reads higher than actual delivered flow",
    distractors: ["Drops smoothly to zero indicating blockage", "Displays exact reduced flow automatically", "Vents excess gas while holding exact flow"],
    rationale: "Because a Bourdon gauge is an uncompensated pressure gauge calibrated in L/min, downstream tubing obstruction builds backpressure upstream of the kink, making the needle read artificially HIGH.",
    wrongReasons: [
      "A flowmeter dropping accurately to reflect reduced downstream flow describes a gravity-dependent pressure-compensated Thorpe tube rather than a Bourdon gauge.",
      "Bourdon gauges lack downstream needle-valve compensation and cannot show true reduced flow when distal resistance rises.",
      "Safety pop-off valves open only at extreme pressures near 50–100 psig and do not maintain accurate calibrated flow readings across kinked tubing.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How can a respiratory therapist immediately confirm at the bedside that a wall Thorpe-tube flowmeter is pressure-compensated?",
    answer: "Needle valve sits downstream and ball jumps when plugged",
    distractors: ["Needle valve sits upstream and ball stays motionless", "Flow tube works accurately when laid completely flat", "Dial gauge replaces the glass tube and float ball"],
    rationale: "In a pressure-compensated Thorpe tube, 50 psig wall gas pressurizes the tube immediately upon insertion (causing the float ball to jump briefly) because the control valve is located downstream of the float.",
    wrongReasons: [
      "An upstream needle valve describes an uncompensated Thorpe tube whose float stays still when plugged in and reads falsely low against downstream backpressure.",
      "All Thorpe-tube flowmeters rely on gravity pulling the float downward and must stay strictly vertical; only Bourdon gauges operate accurately at any angle.",
      "A circular dial gauge with no glass tube or ball describes a Bourdon-gauge flowmeter rather than a Thorpe-tube flowmeter.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "What are the official United States medical gas cylinder color codes for Oxygen, Medical Air, and Heliox (helium-oxygen mixture)?",
    answer: "Green, yellow, and brown-green",
    distractors: ["White, black, and solid blue", "Blue, gray, and solid yellow", "Green, gray, and solid brown"],
    rationale: "In the United States, Oxygen is green (international white), Medical Air is yellow, and Heliox carries a combined brown-and-green color code (pure helium is brown; CO2 is gray; N2O is blue).",
    wrongReasons: [
      "White is the international (ISO) color for oxygen rather than the U.S. standard, and solid blue designates nitrous oxide rather than Heliox.",
      "Blue designates nitrous oxide and gray designates carbon dioxide, neither matching U.S. Oxygen or Medical Air cylinder standards.",
      "Gray represents carbon dioxide rather than medical air, and solid brown represents pure 100% helium rather than an oxygen-containing Heliox mixture.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "One liter of cryogenic liquid oxygen (stored at -297°F / -183°C) vaporizes inside a hospital bulk supply system. How many liters of gaseous oxygen does it produce?",
    answer: "860 liters of gas",
    distractors: ["344 liters of gas", "220 liters of gas", "1,250 liters of gas"],
    rationale: "Liquid oxygen exhibits an enormous 860:1 liquid-to-gas expansion ratio, enabling compact bulk outdoor tanks to supply an entire hospital’s 50-psig piped oxygen system.",
    wrongReasons: [
      "Three hundred forty-four liters represents the gaseous expansion of one POUND of liquid oxygen rather than one LITER of liquid oxygen.",
      "Two hundred twenty liters dramatically underestimates cryogenic oxygen expansion and is closer to small portable tank volumes.",
      "One thousand two hundred fifty liters overstates the physical expansion ratio of liquid oxygen at standard ambient temperature and pressure.",
    ],
    mathCheck: () => {
      if (1 * 860 !== 860) throw new Error('Expected 860 L');
    },
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "Why does the pressure gauge on a Nitrous Oxide or Carbon Dioxide cylinder remain steady near 745 psig until nearly empty, unlike an Oxygen cylinder whose pressure drops linearly?",
    answer: "N2O and CO2 exist as liquid-vapor cylinders",
    distractors: ["N2O regulators lock needles until 200 psig", "Oxygen boils into liquid at room temperature", "Carbon dioxide weighs less than pure oxygen"],
    rationale: "Because the critical temperatures of N2O and CO2 exceed room temperature, they are stored mostly as liquid with equilibrium vapor pressure above; gauge pressure stays constant until the last liquid evaporates (weigh tank to measure content!).",
    wrongReasons: [
      "Standard regulators read actual cylinder pressure continuously and do not mechanically lock their gauge needles above 200 psig.",
      "Oxygen’s critical temperature is -118.6°C, so oxygen can NEVER be liquefied at room temperature regardless of cylinder pressure.",
      "Molecular weight does not determine constant vapor pressure; phase equilibrium between liquid and vapor states governs gauge behavior.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "What essential safety step should the therapist perform on a brand-new compressed oxygen cylinder valve BEFORE attaching the pressure regulator?",
    answer: "Briefly crack the outlet pointed away",
    distractors: ["Coat the brass threads with petroleum jelly", "Drain half the gas to lower pressure", "Submerge the brass stem in warm water"],
    rationale: "Briefly opening and closing ('cracking') the valve while pointing the outlet away from people clears dust or metal shavings that could ignite or damage regulator diaphragms; NEVER apply oil or grease!",
    wrongReasons: [
      "Hydrocarbon oils or petroleum grease can spontaneously ignite and explode violently upon contact with high-pressure pure oxygen.",
      "Venting half the cylinder wastes vital medical gas and serves no safety purpose because regulators are engineered for full 2,200 psig cylinder pressure.",
      "Submerging the cylinder valve in water introduces moisture contamination and corrosion inside high-pressure oxygen connections.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "What standard working pipeline pressure powers hospital wall oxygen outlets, air blenders, and ICU mechanical ventilators?",
    answer: "50 psig",
    distractors: ["15 psig", "200 psig", "2,200 psig"],
    rationale: "Central hospital bulk systems and bedside cylinder reducing valves step pressure down to a universal working pressure of 50 psig to power clinical flowmeters, blenders, and ventilators safely.",
    wrongReasons: [
      "Fifteen psig is far below the required driving pressure needed to operate mechanical ventilator proportioning valves and high-flow oxygen blenders.",
      "Two hundred psig represents the upper threshold of the DISS classification rather than normal hospital wall pipeline working pressure.",
      "Two thousand two hundred psig represents internal full compressed-cylinder pressure before step-down regulation, which would rupture bedside devices.",
    ],
  },
  {
    unit: 2, topicId: "2.1", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "If a 50-psig hospital air-oxygen blender’s compressed air wall supply suddenly drops to 0 psig while oxygen stays at 50 psig, what built-in safety mechanism activates?",
    answer: "Audible bypass alarm sounds delivering 100% O2",
    distractors: ["Blender shuts all gas output off abruptly", "Device switches silently to room-air entrainment", "Oxygen flow drops directly down to 2 L/min"],
    rationale: "When inlet pressures differ by > 20 psig, the blender’s pneumatic bypass alarm emits a loud whistle and routes the remaining intact gas (100% O2) straight to the patient so ventilation never halts.",
    wrongReasons: [
      "Halting all gas output during a wall-air failure would cause immediate fatal asphyxiation on a ventilator or high-flow oxygen circuit.",
      "Standard 50-psig pneumatic blenders do not silently entrain unpressurized ambient room air without sounding an immediate differential-pressure alarm.",
      "Dropping oxygen flow to 2 L/min during air-supply failure would starve high-flow devices and ventilators of driving volume.",
    ],
  },

  // =========================================================================
  // DOMAIN 2 — TOPIC 2.2: Oxygen Delivery Devices (15 items)
  // =========================================================================
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A floor nurse places a hypoxemic patient on a simple oxygen mask set at 3 L/min. What immediate hazard does this setting create, and what minimum flow is required?",
    answer: "CO2 rebreathing — increase flow to >=5 L/min",
    distractors: ["Severe oxygen toxicity — lower to 1 L/min", "Mask collapse — increase flow to 15 L/min", "Gastric insufflation — switch to 2 L/min"],
    rationale: "Simple oxygen masks require a minimum flow of 5 L/min (range 5–10 L/min) to flush exhaled CO2 continuously out through the side exhalation ports and prevent rebreathing.",
    wrongReasons: [
      "A 3 L/min simple mask delivers low oxygen concentration and poses zero oxygen toxicity risk; lowering flow further worsens hypercapnia.",
      "Simple masks do not collapse at low flows and do not require 15 L/min; raising flow to 5–10 L/min resolves CO2 accumulation safely.",
      "Low-flow simple face masks generate negligible airway pressure and cannot push gas down the esophagus into the stomach.",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A trauma patient on a non-rebreather mask at 10 L/min inhales deeply, collapsing the reservoir bag completely flat on every breath. What is the immediate respiratory therapist action?",
    answer: "Increase O2 flow to 15 L/min and check seal",
    distractors: ["Remove the side exhalation flap valve", "Reduce O2 flow to 6 L/min immediately", "Switch directly to a 2 L/min nasal cannula"],
    rationale: "A non-rebreather reservoir bag must remain at least one-third to one-half inflated throughout inspiration so the patient inspires pure stored oxygen; raise flow to 15 L/min and inspect mask fit.",
    wrongReasons: [
      "Removing the exhalation flap increases room-air entrainment and lowers delivered FiO2 rather than correcting inadequate oxygen supply to the reservoir bag.",
      "Lowering oxygen flow to 6 L/min starves the reservoir bag even further and risks severe hypoxemia and carbon dioxide retention.",
      "Downgrading an acutely hypoxemic trauma patient to a 2 L/min nasal cannula drastically drops FiO2 from >60% down to ~28%.",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Calculate the approximate Air-to-Oxygen entrainment ratio and total gas flow delivered by a 40% Venturi mask powered by 10 L/min of oxygen.",
    answer: "3:1 ratio and ~42 L/min total flow",
    distractors: ["10:1 ratio and ~110 L/min total flow", "1:1 ratio and ~20 L/min total flow", "5:1 ratio and ~60 L/min total flow"],
    rationale: "Air:O2 = (100 - 40) / (40 - 21) = 60 / 19 = 3.16:1 (~3:1); Total Flow = 10 × (3.16 + 1) = 41.6 L/min (~42 L/min), meeting adult peak inspiratory flow demands.",
    wrongReasons: [
      "A 10:1 air-to-oxygen ratio corresponds to a 28% Venturi mask rather than a 40% air-entrainment mask.",
      "A 1:1 entrainment ratio yields 60% oxygen rather than 40% oxygen, cutting total flow to roughly 20 L/min at 10 L/min input.",
      "A 5:1 air-to-oxygen ratio corresponds roughly to a 35% Venturi mask (4.6:1) rather than a 40% Venturi setting.",
    ],
    mathCheck: () => {
      const ratio = (100 - 40) / (40 - 21);
      const total = 10 * (1 + ratio);
      if (Math.abs(ratio - 3.16) > 0.1 || Math.abs(total - 41.6) > 0.2) throw new Error('Expected 3.16:1 and 41.6 L/min');
    },
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A chronic CO2-retaining COPD patient requires a fixed 28% Venturi mask set at the recommended 4 L/min oxygen flow. What is the approximate Air-to-O2 ratio and total delivered flow?",
    answer: "10:1 ratio and ~45 L/min total flow",
    distractors: ["3:1 ratio and ~16 L/min total flow", "25:1 ratio and ~104 L/min total flow", "1.7:1 ratio and ~11 L/min total flow"],
    rationale: "At 28% FiO2, Air:O2 = (100 - 28) / (28 - 21) = 72 / 7 = 10.3:1 (~10:1), and Total Flow = 4 × (10.3 + 1) = 45.1 L/min (~45 L/min), guaranteeing fixed 28% O2.",
    wrongReasons: [
      "A 3:1 ratio produces 40% oxygen and only ~16 L/min total flow at 4 L/min, failing both the 28% FiO2 target and high-flow requirement.",
      "A 25:1 air-to-oxygen ratio corresponds specifically to a 24% Venturi mask rather than a 28% air-entrainment mask.",
      "A 1.7:1 ratio corresponds to a 50% Venturi mask rather than a controlled 28% COPD device.",
    ],
    mathCheck: () => {
      const ratio = (100 - 28) / (28 - 21);
      const total = 4 * (1 + ratio);
      if (Math.abs(ratio - 10.29) > 0.1 || Math.abs(total - 45.1) > 0.3) throw new Error('Expected 10.3:1 and 45.1 L/min');
    },
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "Why is a 24% or 28% Venturi mask superior to a 2 L/min nasal cannula for an acutely dyspneic, tachypneic COPD patient with erratic breathing patterns?",
    answer: "Supplies fixed FiO2 regardless of ventilatory pattern",
    distractors: ["Delivers 100% body humidity without a heater", "Raises FiO2 whenever tidal volume increases", "Eliminates need for pulse oximetry monitoring"],
    rationale: "Because a Venturi mask exceeds the patient’s peak inspiratory flow demand (> 40 L/min), delivered FiO2 stays exact even when respiratory rate and tidal volume fluctuate erratically.",
    wrongReasons: [
      "Unheated Venturi masks entrain dry ambient room air and do not deliver 100% body humidity (44 mg/L) without heated humidification.",
      "Venturi masks keep FiO2 constant rather than raising FiO2 with larger tidal volumes—in fact, low-flow cannulas drop FiO2 when tidal volume increases.",
      "Continuous SpO2 monitoring (targeting 88–92% in COPD) remains mandatory regardless of which oxygen mask is applied.",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "A patient on a 4 L/min nasal cannula suddenly becomes anxious and doubles their tidal volume and respiratory rate. How does the actual delivered FiO2 change?",
    answer: "FiO2 decreases due to greater room-air dilution",
    distractors: ["FiO2 increases proportionally with minute volume", "FiO2 stays locked strictly at 36%", "FiO2 drops immediately to 15%"],
    rationale: "With any low-flow oxygen device, fixed oxygen input mixes with a much larger volume of entrained 21% room air during rapid deep breathing, diluting delivered FiO2 downward.",
    wrongReasons: [
      "Increasing minute ventilation while keeping oxygen flow fixed at 4 L/min lowers rather than raises the fraction of inspired oxygen.",
      "Only a high-flow fixed-performance device exceeding peak inspiratory flow keeps FiO2 locked constant during changing ventilatory patterns.",
      "Ambient room air contains 21% oxygen, so adding 4 L/min of supplemental oxygen can never dilute inspired gas below 21%.",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "What approximate FiO2 does a standard adult nasal cannula deliver at 4 L/min during normal quiet breathing (assuming ~20% + 4% per L/min)?",
    answer: "36% FiO2",
    distractors: ["24% FiO2", "52% FiO2", "60% FiO2"],
    rationale: "Using the standard clinical approximation of 20% + (4% × L/min) for quiet breathing yields 20% + 16% = 36% FiO2 at 4 L/min (and humidification is recommended at >= 4 L/min).",
    wrongReasons: [
      "Twenty-four percent oxygen corresponds to approximately 1 L/min flow on a nasal cannula rather than 4 L/min.",
      "Fifty-two percent exceeds the maximum ~44% achievable with a standard adult nasal cannula operating at its 6 L/min ceiling.",
      "Sixty percent requires a high-concentration mask (partial/non-rebreather) or high-flow blended system rather than a 4 L/min cannula.",
    ],
    mathCheck: () => {
      if (20 + 4 * 4 !== 36) throw new Error('Expected 36%');
    },
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "At what oxygen flow rate on a standard adult nasal cannula should a bubble humidifier typically be added to reduce nasal mucosal drying and epistaxis?",
    answer: "Above 4 L/min",
    distractors: ["Starting at 0.5 L/min flow", "Above 10 L/min flow rate", "Unnecessary on nasal cannulas"],
    rationale: "AARC oxygen therapy guidelines indicate routine humidification is unnecessary at 1–4 L/min on a nasal cannula, whereas flows > 4 L/min (up to 6 L/min) dry nasal mucosa and warrant humidification.",
    wrongReasons: [
      "Flows of 0.5 to 4 L/min are easily humidified by the intact upper airway without adding infection-prone bubble water bottles.",
      "Standard adult nasal cannulas are capped at 6 L/min because higher unheated flows cause severe sinus pain and epistaxis.",
      "Dry high flows above 4 L/min cause mucosal crusting and bleeding unless moisture is added or heated HFNC is used.",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which physiological advantage distinguishes heated High-Flow Nasal Cannula (HFNC) at 50 L/min from a traditional non-rebreather mask in acute hypoxemic respiratory failure?",
    answer: "Washes out deadspace, adds mild PEEP, delivers 100% RH",
    distractors: ["Generates 18 cmH2O inspiratory pressure support", "Operates solely off unheated dry wall gas", "Guarantees complete airway protection in coma"],
    rationale: "HFNC supplies heated, 100%-humidified blended gas up to 60 L/min at precise FiO2 (0.21–1.00), flushing nasopharyngeal CO2 deadspace, improving comfort, and generating mild PEEP (~2–5 cmH2O).",
    wrongReasons: [
      "Delivering high targeted inspiratory pressure support (such as 18 cmH2O) requires tight-fitting BiPAP or invasive ventilation rather than open HFNC prongs.",
      "Unheated dry gas at 50 L/min would severely injure nasal mucosa; active heated humidification at 37°C is an essential core component of HFNC.",
      "HFNC provides zero mechanical airway protection against aspiration or apnea in comatose patients, who require endotracheal intubation.",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How does a Partial Rebreathing Mask differ structurally from a Non-Rebreather Mask?",
    answer: "Lacks one-way flap valves on reservoir bag",
    distractors: ["Uses color-coded air-entrainment jets below chin", "Requires minimum flow of 15 L/min always", "Connects directly to an endotracheal tube"],
    rationale: "A partial rebreather has no one-way valves, allowing the oxygen-rich first third of exhaled anatomical deadspace to refill the reservoir bag (~40–70% FiO2 at 6–10 L/min).",
    wrongReasons: [
      "Color-coded air-entrainment jets define a fixed-performance Venturi mask rather than a low-flow reservoir partial rebreathing mask.",
      "Partial rebreathing masks run at 6–10 L/min (enough to prevent bag collapse), whereas non-rebreathers typically run 10–15 L/min.",
      "Both partial and non-rebreather masks are noninvasive facial masks rather than adapters for endotracheal tubes (which use T-pieces).",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "A patient using a 50% Venturi mask at 15 L/min has an estimated Air-to-O2 ratio of 1.7:1. What is the approximate total gas flow delivered to the mask?",
    answer: "41 L/min",
    distractors: ["25 L/min", "60 L/min", "15 L/min"],
    rationale: "Applying Total Flow = O2 Flow × (Air Ratio + 1) yields 15 × (1.72 + 1) = 40.8 L/min (~41 L/min), confirming why high-FiO2 Venturi masks require higher O2 input flow to stay high-flow.",
    wrongReasons: [
      "Twenty-five L/min calculates only the entrained room air (15 × 1.7 = 25.5 L/min) while forgetting to add the 15 L/min source oxygen stream.",
      "Sixty L/min corresponds to a 3:1 ratio (40% Venturi) at 15 L/min input rather than a 1.7:1 ratio at 50% FiO2.",
      "Fifteen L/min reflects only the oxygen flowmeter reading without counting any entrained ambient room air.",
    ],
    mathCheck: () => {
      const total = 15 * (1 + (100 - 50) / (50 - 21));
      if (Math.abs(total - 40.86) > 0.3) throw new Error(`Expected ~40.9, got ${total}`);
    },
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "While inspecting a large-volume heated aerosol mask set at 40% FiO2 (10 L/min O2), you notice that the mist disappears completely from the mask exhalation ports every time the patient inhales. What is the correct fix?",
    answer: "Increase total gas flow or add reservoir tubing",
    distractors: ["Lower oxygen flow to 4 L/min immediately", "Tape the side exhalation ports shut tightly", "Turn off the heated water reservoir element"],
    rationale: "Vanishing aerosol mist during inspiration proves the patient’s peak inspiratory flow exceeds total mask flow, pulling room air in and dropping FiO2; raise flow (or tandem nebulizers) to keep visible mist throughout inspiration.",
    wrongReasons: [
      "Lowering oxygen flow reduces total gas delivery even further, worsening room-air dilution and causing delivered FiO2 to plunge.",
      "Taping side exhalation ports shut traps exhaled carbon dioxide and creates dangerous airway resistance during patient exhalation.",
      "Turning off the heater eliminates therapeutic warming and moisture without solving the deficit in total inspiratory gas flow.",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient with severe tracheal narrowing receives 80/20 Heliox (80% helium, 20% oxygen) through a standard oxygen-calibrated Thorpe-tube flowmeter set to read 10 L/min. What is the true delivered Heliox flow?",
    answer: "18 L/min",
    distractors: ["10 L/min", "5.5 L/min", "14 L/min"],
    rationale: "Because 80/20 Heliox is far less dense than pure oxygen, multiply an O2-calibrated flowmeter reading by the correction factor 1.8: 10 × 1.8 = 18 L/min actual flow (70/30 uses factor 1.6).",
    wrongReasons: [
      "Reading 10 L/min directly ignores helium’s low density and underestimates true gas flow by nearly half on an oxygen flowmeter.",
      "Dividing by 1.8 (5.5 L/min) reverses the density correction; lighter helium flows FASTER through an orifice than heavier oxygen at identical indicator height.",
      "Multiplying the reading by 1.4 underestimates both 80/20 (1.8) and 70/30 (1.6) Heliox gas density conversion factors.",
    ],
    mathCheck: () => {
      if (Math.round(10 * 1.8) !== 18) throw new Error('Expected 18 L/min');
    },
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Which long-term complication is directly associated with prolonged administration of FiO2 > 0.60–0.80 in mechanically ventilated adults?",
    answer: "Absorption atelectasis and oxygen toxicity",
    distractors: ["Primary methemoglobin iron oxidation", "Severe carbon monoxide poisoning", "Acute tracheal cuff overinflation"],
    rationale: "High FiO2 washes nitrogen out of alveoli (allowing rapid oxygen absorption and alveolar collapse—absorption atelectasis) and generates reactive oxygen free radicals damaging alveolar-capillary membranes.",
    wrongReasons: [
      "Methemoglobinemia is triggered by oxidizing agents like benzocaine or nitric oxide rather than high concentrations of inspired oxygen.",
      "Carbon monoxide poisoning results from incomplete combustion smoke inhalation and is actually TREATED with 100% FiO2 rather than caused by it.",
      "Endotracheal cuff pressure rises from overinflation or nitrous oxide diffusion rather than high inspired oxygen fractions.",
    ],
  },
  {
    unit: 2, topicId: "2.2", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "A tracheostomy patient breathing spontaneously on a heated T-piece (Briggs adapter) shows SpO2 falling from 95% to 88% during deep breaths despite 40% FiO2 at 10 L/min. What simple adjustment stabilizes FiO2?",
    answer: "Attach a 6-inch corrugated expiratory reservoir",
    distractors: ["Disconnect the heated passover humidifier", "Reduce O2 flow down to 5 L/min", "Cap the open end of the T-piece tightly"],
    rationale: "Adding a 50–100 mL corrugated tubing extension (reservoir) onto the open exhalation arm of the T-piece stores 40% gas so deep inspirations entrain enriched gas rather than ambient 21% room air.",
    wrongReasons: [
      "Disconnecting the heated humidifier exposes the bypassed tracheostomy directly to dry air, risking thick secretions without fixing room-air entrainment.",
      "Reducing flow to 5 L/min shrinks total gas delivery and causes even greater ambient room-air dilution during deep inspirations.",
      "Capping the open exhalation arm of a T-piece completely blocks exhalation and causes immediate catastrophic barotrauma and asphyxiation.",
    ],
  },

  // =========================================================================
  // DOMAIN 2 — TOPIC 2.3: Humidity & Aerosol Therapy (15 items)
  // =========================================================================
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "At normal body temperature of 37°C (BTPS), what exact absolute humidity defines 100% Body Humidity inside healthy lower airways?",
    answer: "44 mg/L",
    distractors: ["22 mg/L", "33 mg/L", "60 mg/L"],
    rationale: "Fully saturated alveolar gas at 37°C contains 44 mg/L of water vapor (exerting 47 mmHg water vapor pressure), serving as the reference point for calculating humidity deficits.",
    wrongReasons: [
      "Twenty-two mg/L represents only 50% body humidity at 37°C, leaving a substantial 22 mg/L humidity deficit that desiccates airway mucosa.",
      "Thirty-three mg/L is the minimum acceptable absolute humidity output standard for artificial airways (roughly 75% body humidity), not 100% body humidity.",
      "Sixty mg/L exceeds the physical water-vapor saturation capacity of air at 37°C and would only exist at hyperthermic gas temperatures above 43°C.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Inspired gas entering a tracheostomy carries 22 mg/L of absolute humidity at 37°C (maximum capacity 44 mg/L). What are the relative (body) humidity and the humidity deficit?",
    answer: "50% body humidity and 22 mg/L deficit",
    distractors: ["75% body humidity and 11 mg/L deficit", "25% body humidity and 33 mg/L deficit", "100% body humidity and 0 mg/L deficit"],
    rationale: "Body humidity equals (22 / 44) × 100% = 50%, and Humidity Deficit equals 44 - 22 = 22 mg/L, exposing the bypassed trachea to severe mucosal drying and mucus plugging.",
    wrongReasons: [
      "Seventy-five percent body humidity with an 11 mg/L deficit requires 33 mg/L inspired absolute humidity rather than 22 mg/L.",
      "Twenty-five percent body humidity with a 33 mg/L deficit occurs at 11 mg/L inspired humidity rather than 22 mg/L.",
      "One hundred percent body humidity with zero deficit requires full saturation at 44 mg/L rather than half-saturated 22 mg/L gas.",
    ],
    mathCheck: () => {
      if (Math.round((22 / 44) * 100) !== 50 || 44 - 22 !== 22) throw new Error('Expected 50% and 22 mg/L');
    },
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A passive Heat and Moisture Exchanger (HME) delivers 33 mg/L of absolute humidity at the endotracheal Y-piece. Calculate the percentage of 37°C body humidity and remaining humidity deficit.",
    answer: "75% body humidity and 11 mg/L deficit",
    distractors: ["50% body humidity and 22 mg/L deficit", "85% body humidity and 6 mg/L deficit", "60% body humidity and 18 mg/L deficit"],
    rationale: "Dividing 33 mg/L by 44 mg/L yields 75% body humidity, leaving an 11 mg/L deficit (44 - 33 = 11 mg/L) — meeting the 33 mg/L minimum standard for uncomplicated short-term ventilation.",
    wrongReasons: [
      "Fifty percent body humidity with a 22 mg/L deficit corresponds to 22 mg/L inspired humidity rather than 33 mg/L.",
      "Eighty-five percent body humidity equals approximately 37.4 mg/L inspired water content rather than 33 mg/L.",
      "Sixty percent body humidity corresponds to roughly 26.4 mg/L rather than 33 mg/L delivered by a high-efficiency HME.",
    ],
    mathCheck: () => {
      if (Math.round((33 / 44) * 100) !== 75 || 44 - 33 !== 11) throw new Error('Expected 75% and 11 mg/L');
    },
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "In healthy adults breathing through an intact nose, where does the Isothermic Saturation Boundary (ISB — 37°C and 100% RH) normally reside?",
    answer: "About 5 cm below the main carina",
    distractors: ["Inside the anterior nasal vestibule", "At the level of the vocal cords", "Deep inside terminal alveolar sacs"],
    rationale: "Normally the nose and pharynx heat and humidify air so the ISB sits roughly 5 cm below the carina; bypassing the upper airway shifts the ISB deeper into fragile lower airways unless heated humidity is supplied.",
    wrongReasons: [
      "Ambient room air entering the anterior nasal vestibule is cool and dry, far below 37°C and 44 mg/L saturation.",
      "Air passing the vocal cords has warmed to roughly 32–34°C and has not yet reached full 37°C / 44 mg/L isothermic saturation.",
      "If saturation were delayed until terminal alveoli, conducting bronchi would suffer severe ciliary paralysis and desiccation.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "An intubated ICU patient using a passive HME develops copious thick secretions, a 25% bronchopleural cuff leak, and hypothermia (31.5°C). What humidification change is indicated?",
    answer: "Remove HME and switch to heated passover humidifier",
    distractors: ["Add a second HME in series at the Y-piece", "Keep HME and turn on heated-wire water chamber", "Switch to an unheated wall bubble humidifier"],
    rationale: "Thick secretions, large air leaks (which lose exhaled moisture), and hypothermia (< 32°C) are all strict HME contraindications; convert immediately to an active heated passover humidifier (37°C / 44 mg/L).",
    wrongReasons: [
      "Stacking two passive HMEs in series doubles mechanical deadspace and airflow resistance while accelerating dangerous mucus occlusion.",
      "Combining an active heated humidifier with a passive HME saturates the HME filter with condensate, causing catastrophic circuit obstruction.",
      "Unheated bubble humidifiers deliver far less than 20 mg/L absolute humidity and are strictly contraindicated for bypassed endotracheal airways.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Before administering an inline small-volume jet nebulizer treatment through a ventilator circuit equipped with an HME filter (HMEF), what step is mandatory?",
    answer: "Remove or bypass the HMEF during nebulization",
    distractors: ["Place the nebulizer upstream of the HMEF", "Double the medication volume leaving HMEF intact", "Disconnect the ventilator alarm during delivery"],
    rationale: "An HMEF traps virtually all aerosolized drug particles inside its hydrophobic/hygroscopic media and becomes waterlogged; always remove or switch to bypass mode during nebulizer treatments.",
    wrongReasons: [
      "Placing a nebulizer upstream of an HMEF guarantees the filter intercepts nearly 100% of the medication before it ever reaches the patient’s endotracheal tube.",
      "Doubling drug volume still deposits medication into the HMEF media, raising expiratory resistance without delivering effective bronchodilator to the lungs.",
      "Disconnecting ventilator alarms creates an extreme patient-safety hazard and does nothing to overcome HMEF aerosol filtration.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "What Mass Median Aerodynamic Diameter (MMAD) particle size range optimizes therapeutic aerosol deposition in the lower conducting bronchi and alveoli?",
    answer: "1 to 5 micrometers",
    distractors: ["10 to 25 micrometers", "0.05 to 0.3 micrometers", "15 to 40 micrometers"],
    rationale: "Aerosol droplets between 1 and 5 µm bypass upper-airway inertial impaction (> 5 µm deposits in mouth/throat) and settle effectively in bronchioles and alveoli (< 1 µm is largely exhaled).",
    wrongReasons: [
      "Large droplets measuring 10 to 25 µm impact rapidly in the nose and posterior oropharynx by inertial impaction, causing systemic/oral side effects without reaching bronchi.",
      "Sub-micron particles under 0.3 µm remain suspended in Brownian motion and are predominantly exhaled back out without depositing in airways.",
      "Particles measuring 15 to 40 µm behave like coarse nasal sprays that cannot navigate past the upper pharynx and glottis.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "What standard driving gas flow rate and liquid fill volume optimize aerosol output from a typical pneumatic Small-Volume Jet Nebulizer (SVN)?",
    answer: "6 to 8 L/min with 3 to 5 mL fill",
    distractors: ["2 to 3 L/min with 1 mL fill", "15 L/min with 12 mL fill", "1 L/min with 10 mL fill"],
    rationale: "Operating an SVN at 6–8 L/min with 3–5 mL total volume generates ideal 1–5 µm therapeutic particles and minimizes the proportional drug lost in dead volume.",
    wrongReasons: [
      "Running a jet nebulizer at 2–3 L/min produces overly large droplets (> 5 µm) and leaves most of a 1 mL dose trapped in cup dead volume.",
      "Fifteen L/min exceeds optimal baffle velocities and 12 mL prolongs treatment times unnecessarily past 25 minutes.",
      "One L/min fails to generate adequate Bernoulli suction to shear liquid into an inhalable therapeutic mist.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why is a vibrating-mesh nebulizer preferred over a pneumatic jet nebulizer during mechanical ventilation of an infant or fragile ARDS patient?",
    answer: "Adds zero external flow and minimal deadspace",
    distractors: ["Requires 10 L/min external oxygen flow input", "Heats medication solutions above 50°C", "Operates solely inside passive HME filters"],
    rationale: "Vibrating-mesh nebulizers pump drug across microscopic apertures electronically without injecting extra gas flow into the ventilator circuit (preserving trigger sensitivity and VT) and leave negligible residual waste.",
    wrongReasons: [
      "Requiring external high-flow driving gas is the defining limitation of pneumatic jet nebulizers, which can alter ventilator tidal volume and trigger thresholds.",
      "Heating bronchodilators or proteins above 50°C denatures active drugs and risks thermal airway burns; vibrating-mesh units operate without boiling solutions.",
      "Vibrating-mesh devices are placed directly in the inspiratory limb and still require removing passive HME filters during aerosol therapy.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "When coaching an asthma patient to use a pressurized Metered-Dose Inhaler (pMDI) attached to a valved holding chamber (spacer), what breathing pattern maximizes lung deposition?",
    answer: "Slow deep inhalation with 10-second hold",
    distractors: ["Forceful rapid gasp with immediate exhalation", "Multiple rapid shallow panting breaths", "Holding breath before actuating canister"],
    rationale: "A slow, steady deep inhalation (~30 L/min over 3–5 seconds) minimizes throat impaction, and a 10-second end-inspiratory breath hold allows gravitational sedimentation of 1–5 µm particles in peripheral airways.",
    wrongReasons: [
      "Forceful rapid inhalation increases turbulent throat impaction on pMDIs (that technique is reserved for breath-actuated Dry Powder Inhalers).",
      "Rapid shallow panting limits inhaled medication entry to upper anatomical deadspace with very poor lower-bronchial deposition.",
      "Holding the breath before depressing the canister leaves the medication suspended inside the chamber rather than drawing it into the lungs.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "How does proper patient inhalation technique for a Dry Powder Inhaler (DPI) differ fundamentally from a pressurized Metered-Dose Inhaler (pMDI)?",
    answer: "Requires fast deep inhalation with no spacer",
    distractors: ["Requires slow gentle inhalation through a spacer", "Requires shaking canister vigorously for 60 seconds", "Requires exhaling forcibly directly into mouthpiece"],
    rationale: "DPIs are breath-actuated and rely on high inspiratory flow (> 60 L/min) to de-aggregate dry drug powder from lactose carrier particles; spacers block delivery and exhaling into a DPI clumps powder with moisture.",
    wrongReasons: [
      "Slow inhalation through a valved spacer is correct for pressurized MDIs, not DPIs, which fail to disperse powder at low inspiratory flows.",
      "Shaking vigorously disperses propellant suspensions inside pMDIs, whereas shaking an open DPI can spill the loaded dry powder dose.",
      "Exhaling into a DPI introduces warm humidity that clumps the dry powder inside the mouthpiece and destroys the dose.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient using a daily inhaled corticosteroid (fluticasone) via pMDI complains of white patches on the tongue and hoarseness. What two interventions prevent this adverse effect?",
    answer: "Use a valved holding chamber and rinse mouth",
    distractors: ["Switch to rapid inhalation without a spacer", "Double the daily corticosteroid puff count", "Stop all bronchodilator rescue therapy"],
    rationale: "Oropharyngeal candidiasis (thrush) and dysphonia stem from steroid impaction in the mouth and larynx; attaching a valved holding chamber and rinsing/spitting with water after every dose dramatically reduces oral deposition.",
    wrongReasons: [
      "Rapid inhalation without a spacer worsens throat impaction and increases local mucosal immunosuppression and fungal overgrowth.",
      "Doubling daily corticosteroid puffs intensifies local mucosal immunosuppression and oral fungal colonization rather than protecting the oropharyngeal lining.",
      "Stopping rescue bronchodilators leaves the patient unprotected against acute asthma attacks without resolving steroid-induced oral thrush.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "While inspecting a ventilator circuit with an active heated-wire humidifier, you observe excessive water condensate pooling heavily inside the inspiratory tubing. What is the safest management step?",
    answer: "Drain condensate away from patient and check probe",
    distractors: ["Drain tubing water back into the humidifier pot", "Unplug the heated humidifier power cord completely", "Allow condensate to flush into the endotracheal tube"],
    rationale: "Draining condensate into a sterile water trap away from the patient (never back into the clean humidifier reservoir!) and verifying temperature probe placement prevents bacterial contamination and circuit auto-triggering.",
    wrongReasons: [
      "Pouring tubing condensate back into the heated humidifier chamber contaminates the sterile water reservoir and promotes ventilator-associated pneumonia.",
      "Unplugging the humidifier exposes the intubated airway to cold dry gas that thickens secretions and plugs the endotracheal tube.",
      "Allowing pooled condensate to drain into the patient’s trachea triggers violent coughing, bronchospasm, hypoxemia, and bacterial aspiration.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "Why is a cool-mist bland aerosol (large-volume ultrasonic or jet nebulizer) sometimes hazardous in patients with severe hyperreactive asthma?",
    answer: "Dense cold water droplets can provoke bronchospasm",
    distractors: ["Cool water droplets absorb all arterial oxygen", "Bland aerosols cause instant pulmonary embolism", "Cool mist disables pulse oximetry sensors"],
    rationale: "Dense, cold hypotonic or hypertonic bland aerosol droplets stimulate subepithelial irritant receptors in hyperreactive airways, triggering acute bronchospasm and increased airway resistance.",
    wrongReasons: [
      "Water droplets do not chemically bind or remove dissolved oxygen from arterial blood passing through pulmonary capillaries.",
      "Pulmonary embolism arises from venous thromboemboli migrating from deep leg veins rather than inhaled cool bland mist.",
      "Pulse oximetry accuracy depends on arterial perfusion and hemoglobin species rather than cool inhaled aerosol droplets.",
    ],
  },
  {
    unit: 2, topicId: "2.3", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "During routine ventilator nebulizer setup with a jet nebulizer in a heated-wire circuit, where should the nebulizer ideally be positioned to maximize lower-airway drug delivery?",
    answer: "Inspiratory limb roughly 18 inches back from Y-piece",
    distractors: ["Expiratory limb directly ahead of exhalation valve", "Inside the expiratory water-trap reservoir", "Directly downstream of an inline HME filter"],
    rationale: "Placing a continuous jet nebulizer ~15–18 inches upstream of the Y-piece uses the inspiratory tubing as an aerosol reservoir between breaths, boosting patient lung deposition substantially.",
    wrongReasons: [
      "Mounting a nebulizer in the expiratory limb directs aerosolized medication straight out the exhaust valve without ever entering the patient’s lungs.",
      "Placing a nebulizer inside a water trap submerges the jet baffles and prevents aerosol from reaching the inspiratory stream.",
      "Installing an inline HME filter downstream of any nebulizer blocks nearly all medication particles from entering the endotracheal tube.",
    ],
  },

  // =========================================================================
  // DOMAIN 2 — TOPIC 2.4: Airway Management (15 items)
  // =========================================================================
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A semi-conscious overdose patient with noisy snoring respirations retains an intact gag reflex and has no facial trauma. Which basic airway adjunct is indicated?",
    answer: "Nasopharyngeal airway (NPA)",
    distractors: ["Oropharyngeal airway (OPA)", "Uncuffed oral endotracheal tube", "Emergency surgical cricothyrotomy"],
    rationale: "A soft, lubricated nasopharyngeal airway (sized from tip of nose to tragus of ear) relieves posterior tongue obstruction while being well tolerated by semi-conscious patients with intact gag reflexes.",
    wrongReasons: [
      "An oropharyngeal airway stimulates the posterior pharynx in patients with an intact gag reflex, provoking vomiting, laryngospasm, and aspiration.",
      "Uncuffed endotracheal tubes are reserved for small pediatric airways and intubation requires sedation rather than being a first-step adjunct for simple tongue snoring.",
      "Surgical cricothyrotomy is a last-resort rescue airway for 'cannot intubate, cannot ventilate' complete upper-airway obstruction.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A head-trauma patient exhibits clear cerebrospinal fluid leaking from the nose, bruising behind the ears (Battle sign), and periorbital ecchymosis. Which airway adjunct is STRICTLY contraindicated?",
    answer: "Nasopharyngeal airway (NPA)",
    distractors: ["Oropharyngeal airway in coma", "Jaw-thrust manual maneuver", "Oral video laryngoscopy intubation"],
    rationale: "Signs of basilar skull fracture strictly contraindicate blind nasal airway or nasotracheal tube insertion because the tube can penetrate the fractured cribriform plate into the cranial vault.",
    wrongReasons: [
      "An oropharyngeal airway enters orally without crossing the nasal passages or cribriform plate and is safe in deeply comatose patients without a gag reflex.",
      "The jaw-thrust maneuver opens the airway without extending the cervical spine or entering the fractured nasal vault.",
      "Oral endotracheal intubation under video laryngoscopy with manual in-line cervical stabilization is the preferred definitive airway in severe head trauma.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "How do the curved Macintosh and straight Miller laryngoscope blades differ in anatomical tip placement during direct endotracheal intubation?",
    answer: "Macintosh sits in vallecula; Miller lifts epiglottis directly",
    distractors: ["Macintosh lifts epiglottis directly; Miller sits in vallecula", "Both blades advance past vocal cords into trachea", "Macintosh is for neonates; Miller is solely for adults"],
    rationale: "The curved Macintosh blade tip seats in the vallecula to lift the epiglottis indirectly via the hyoepiglottic ligament, whereas the straight Miller blade directly lifts the floppy epiglottis (ideal for infants).",
    wrongReasons: [
      "Reversing the two placements swaps their fundamental mechanical designs and causes poor glottic visualization or epiglottic trauma.",
      "Neither laryngoscope blade should ever advance past the vocal cords into the trachea, which causes severe laryngeal injury.",
      "Straight Miller blades are specifically favored in infants and neonates because their large floppy epiglottis is easier to lift directly.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Immediately after emergent oral endotracheal intubation, what is the single most reliable FIRST-LINE confirmation of tracheal versus esophageal tube placement?",
    answer: "Continuous waveform capnography (ETCO2)",
    distractors: ["Portable supine chest radiograph", "Fingertip pulse oximetry saturation", "Observation of tube vapor fogging"],
    rationale: "Continuous waveform capnography provides instant, definitive confirmation of exhaled alveolar CO2 from the trachea; esophageal placement yields a flatline zero-CO2 tracing immediately.",
    wrongReasons: [
      "Chest radiography confirms exact tube depth above the carina later but cannot be waited for to rule out lethal esophageal intubation immediately.",
      "Pulse oximetry remains falsely normal for minutes after pre-oxygenation even when the tube sits mistakenly in the esophagus.",
      "Water vapor condensation inside the tube can occur from warm gastric air in the esophagus and is unreliable for confirming tracheal placement.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Right after intubation, the therapist hears loud breath sounds over the right chest, absent breath sounds over the left chest, and notes the ETT taped at 27 cm at the teeth. What is the immediate action?",
    answer: "Deflate cuff slightly and withdraw tube 2–4 cm",
    distractors: ["Advance tube 3 cm deeper toward carina", "Perform immediate left needle thoracostomy", "Increase ventilator tidal volume by 200 mL"],
    rationale: "An adult ETT at 27 cm with unilateral right breath sounds indicates right mainstem bronchus intubation (ideal lip depth ~21–23 cm); gently deflate the cuff, pull back 2–4 cm, re-inflate, and confirm equal bilateral sounds.",
    wrongReasons: [
      "Advancing the tube deeper pushes it further down the right bronchus and increases risk of right upper lobe occlusion and barotrauma.",
      "Needle thoracostomy treats tension pneumothorax (hyperresonance + shock + contralateral shift), whereas a 27 cm ETT indicates simple right mainstem placement.",
      "Pushing 200 mL extra tidal volume solely into the right lung causes severe unilateral barotrauma and pneumothorax.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "What safe endotracheal or tracheostomy tube cuff pressure window protects against both aspiration leaks and tracheal mucosal capillary ischemia?",
    answer: "20 to 30 cmH2O (15 to 22 mmHg)",
    distractors: ["5 to 12 cmH2O (4 to 9 mmHg)", "35 to 50 cmH2O (26 to 37 mmHg)", "60 to 80 cmH2O (44 to 59 mmHg)"],
    rationale: "Keeping cuff pressure strictly between 20 and 30 cmH2O (15–22 mmHg) seals the airway against aspiration and ventilator leaks without exceeding tracheal mucosal capillary perfusion pressure.",
    wrongReasons: [
      "Pressures between 5 and 12 cmH2O fail to seal the trachea against positive-pressure ventilation and allow silent microaspiration of subglottic secretions.",
      "Pressures from 35 to 50 cmH2O compress tracheal capillary blood flow, leading to mucosal necrosis, tracheomalacia, and post-intubation tracheal stenosis.",
      "Pressures of 60 to 80 cmH2O cause rapid severe tracheal wall ischemia and risk tracheoesophageal fistula formation.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Using the standard pediatric endotracheal sizing formula, what internal diameter (ID) uncuffed and cuffed tubes fit an average 4-year-old child?",
    answer: "5.0 mm uncuffed or 4.5 mm cuffed",
    distractors: ["7.0 mm uncuffed or 6.5 mm cuffed", "3.0 mm uncuffed or 2.5 mm cuffed", "6.0 mm uncuffed or 5.5 mm cuffed"],
    rationale: "Pediatric uncuffed ETT ID = (Age / 4) + 4 = (4 / 4) + 4 = 5.0 mm; for a cuffed tube, subtract 0.5 mm ((Age / 4) + 3.5 = 4.5 mm) to accommodate cuff bulk.",
    wrongReasons: [
      "A 7.0 mm or 6.5 mm tube is sized for an adolescent or adult female and would cause catastrophic subglottic trauma in a 4-year-old.",
      "A 3.0 mm or 2.5 mm tube fits a preterm or term newborn rather than a 4-year-old child, creating extreme airway resistance.",
      "A 6.0 mm uncuffed tube matches an 8-year-old child ((8 / 4) + 4 = 6.0 mm) rather than a 4-year-old.",
    ],
    mathCheck: () => {
      if (4 / 4 + 4 !== 5.0 || 4 / 4 + 3.5 !== 4.5) throw new Error('Expected 5.0 / 4.5 mm');
    },
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "An ICU patient’s ventilator alarms for low exhaled tidal volume while an audible gurgling leak is heard over the larynx. Cuff manometry reads 10 cmH2O, and adding 8 mL of air fails to raise pressure above 10 cmH2O. What is the problem?",
    answer: "Ruptured cuff or leaking pilot valve — replace tube",
    distractors: ["Normal cuff compliance — leave at 10 cmH2O", "Excessive tracheal dilation — inject 30 mL air", "Right mainstem migration — advance 3 cm"],
    rationale: "Inability to sustain cuff pressure despite repeated air injection indicates a torn cuff or broken one-way pilot valve; clamp the pilot line temporarily only if the valve itself leaks, otherwise prepare to replace the tube over an airway exchanger.",
    wrongReasons: [
      "Leaving a ruptured cuff at 10 cmH2O compromises minute ventilation, PEEP maintenance, and aspiration protection.",
      "Pumping 30 mL of air into a leaking cuff cannot seal a torn balloon and risks herniating a faulty cuff over the distal tube bevel.",
      "Advancing the tube into the right mainstem bronchus causes left lung collapse and fails to repair a ruptured cuff balloon.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "Immediately after placing a Passy-Muir speaking valve on a stable tracheostomy patient, the patient becomes panicky, silent, and cyanotic with SpO2 plunging to 78%. What is the FIRST bedside action?",
    answer: "Remove the one-way valve and check cuff deflation",
    distractors: ["Inflate the tracheostomy cuff tightly to 30 cmH2O", "Insert the plastic obturator through the tube", "Administer nebulized ipratropium over the valve"],
    rationale: "Acute distress after speaking-valve placement signals blocked upper-airway exhalation (usually an accidentally inflated cuff or upper-airway edema); immediately pull the valve off to restore expiratory flow and confirm complete cuff deflation!",
    wrongReasons: [
      "Inflating the tracheostomy cuff completely seals off exhalation around the tube, making lethal air trapping even worse.",
      "Inserting a solid obturator blocks the tracheostomy lumen completely; obturators are only used momentarily during initial tube insertion.",
      "Nebulizing a slow-onset anticholinergic fails to relieve mechanical expiratory obstruction caused by a blocked speaking valve.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "When using a fenestrated tracheostomy tube for speech and spontaneous airway weaning, what exact configuration allows the patient to breathe and talk safely through the upper airway?",
    answer: "Cuff deflated, inner cannula removed, cap or valve placed",
    distractors: ["Cuff inflated to 25 cmH2O with solid inner cannula", "Cuff deflated with solid non-fenestrated cannula locked", "Cuff inflated tightly with fenestrated cannula and cap"],
    rationale: "To route air through the tube fenestration and vocal cords, you MUST completely deflate the cuff AND remove the solid inner cannula before placing a speaking valve or decannulation cap.",
    wrongReasons: [
      "An inflated cuff paired with a solid inner cannula blocks both peritubal and fenestrated airflow, preventing speech and causing asphyxia if capped.",
      "A solid inner cannula physically covers the fenestration opening, sharply raising expiratory resistance during capping trials.",
      "Leaving the cuff inflated while capping a tracheostomy traps exhaled air if upper-airway resistance rises and is strictly forbidden.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Three days after a fresh surgical tracheostomy, the tube accidentally dislodges completely while turning the patient, who develops severe stridor and hypoxemia. Re-insertion meets firm resistance. What is the safest action?",
    answer: "Ventilate by bag-mask and prepare oral intubation",
    distractors: ["Force the tracheostomy tube blindly through tissue", "Pack dry gauze deeply inside the fresh stoma", "Leave the stoma open and wait 10 minutes"],
    rationale: "A fresh tracheostomy tract (< 7 days) is immature and easily creates a fatal false subcutaneous passage if forced; cover the stoma lightly, bag-mask ventilate orally, and secure the airway via oral endotracheal intubation.",
    wrongReasons: [
      "Forcing a tracheostomy tube blindly into an immature fresh tract can pierce the anterior mediastinum or paratracheal soft tissue, causing fatal pneumomediastinum.",
      "Packing dry gauze deeply into the fresh stoma obstructs any residual tracheal airflow and risks accidental gauze aspiration.",
      "Waiting passively for ten minutes while a patient suffers severe stridor and hypoxemia guarantees anoxic cardiac arrest.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which two bedside emergency items MUST remain immediately visible at the head of the bed for every hospitalized tracheostomy patient?",
    answer: "Obturator plus same-size and smaller spare tubes",
    distractors: ["Stylet wire and size 9.0 oral ETT only", "Spare heated passover humidifier and water bag", "Peak flow meter and dry powder inhaler"],
    rationale: "Keeping the original obturator plus both an identical-size and one-size-smaller spare tracheostomy tube at bedside ensures rapid re-cannulation if accidental decannulation occurs in a mature stoma.",
    wrongReasons: [
      "A 9.0 mm oral ETT is too large for most stomas and adults and does not replace dedicated bedside replacement tracheostomy tubes.",
      "Although heated humidity supports long-term care, spare water chambers cannot rescue an accidentally dislodged tracheostomy airway.",
      "Peak flow meters and dry powder inhalers are outpatient asthma tools with zero role in emergent tracheostomy re-insertion.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How is the Minimal Occluding Volume (MOV) technique performed to establish a safe endotracheal tube cuff seal?",
    answer: "Inflate slowly during positive breath until leak stops",
    distractors: ["Inject fixed 15 mL air regardless of tube size", "Deflate cuff fully while listening for wheezes", "Inflate until peak airway pressure doubles"],
    rationale: "During MOV, air is slowly injected into the pilot balloon while auscultating over the larynx during positive-pressure inspiration until the audible leak just disappears, then cuff pressure is verified within 20–30 cmH2O.",
    wrongReasons: [
      "Injecting an arbitrary 15 mL bolus frequently drives cuff pressures above 50 cmH2O, causing severe tracheal mucosal ischemia.",
      "Deflating the endotracheal cuff completely eliminates the tracheal seal needed for positive-pressure ventilation and effective aspiration protection.",
      "Doubling peak inspiratory pressure indicates extreme airway obstruction or cuff herniation rather than an appropriate cuff seal.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "understand",
    prompt: "What clinical indication typically prompts transitioning a mechanically ventilated patient from an oral endotracheal tube to a surgical or percutaneous tracheostomy?",
    answer: "Anticipated prolonged ventilation beyond 10–14 days",
    distractors: ["Single 12-hour postoperative recovery stay", "Mild transient hypoxemia on 30% Venturi mask", "Need for one inline albuterol treatment"],
    rationale: "Tracheostomy is indicated when prolonged mechanical ventilation (> 10–14 days) is expected, reducing laryngeal trauma, lowering airway resistance/deadspace, improving patient comfort, and facilitating weaning.",
    wrongReasons: [
      "A short 12-hour postoperative ventilation period is safely managed with an oral ETT without exposing the patient to surgical tracheostomy risks.",
      "Mild transient hypoxemia easily controlled on a 30% Venturi mask requires no invasive artificial airway or tracheostomy.",
      "Inline albuterol nebulization is easily administered through an existing oral endotracheal tube or noninvasive mask.",
    ],
  },
  {
    unit: 2, topicId: "2.4", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "During emergent resuscitation of a patient with severe facial crush injuries where oral intubation and bag-mask ventilation both fail ('cannot intubate, cannot ventilate'), what emergency airway procedure is indicated?",
    answer: "Surgical cricothyrotomy",
    distractors: ["Elective nasal intubation", "Insertion of size 8 OPA", "Placement of 40% Venturi mask"],
    rationale: "When upper-airway distortion prevents both oral intubation and adequate oxygenation/ventilation, penetrating the cricothyroid membrane via emergency cricothyrotomy rapidly re-establishes tracheal airflow.",
    wrongReasons: [
      "Nasal intubation is strictly contraindicated in severe mid-face trauma due to basilar skull fracture risk and poor visualization.",
      "An oropharyngeal airway cannot bypass severe laryngeal trauma or restore oxygenation when bag-mask ventilation has already failed.",
      "A passive Venturi mask provides zero positive-pressure ventilation or airway patency in complete upper-airway obstruction.",
    ],
  },

  // =========================================================================
  // DOMAIN 2 — TOPIC 2.5: Suctioning, Bronchoscopy, Infection Control & Calibration (15 items)
  // =========================================================================
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "What is the largest safe French suction catheter size for an intubated adult with an 8.0 mm internal diameter (ID) endotracheal tube (keeping catheter OD <= 50% of ETT ID)?",
    answer: "12 Fr (maximum 14 Fr)",
    distractors: ["18 Fr catheter", "20 Fr catheter", "6 Fr neonatal catheter"],
    rationale: "Since 1 Fr ≈ 0.33 mm, an 8.0 mm ETT has 50% ID = 4.0 mm = 12 Fr (or quick rule [ETT ID × 2] - 2 = 14 Fr max), preventing dangerous negative-pressure atelectasis during suctioning.",
    wrongReasons: [
      "An 18 Fr catheter has a 6.0 mm outer diameter (75% of an 8.0 mm ETT), severely obstructing airflow and causing profound suction-induced alveolar collapse.",
      "A 20 Fr catheter (~6.7 mm OD) nearly occludes an 8.0 mm ETT lumen and risks severe hypoxemia and mucosal trauma.",
      "A tiny 6 Fr neonatal catheter is far too narrow to evacuate thick adult bronchial secretions effectively.",
    ],
    mathCheck: () => {
      if (8 * 2 - 2 !== 14 || Math.round((8 * 0.5) * 3) !== 12) throw new Error('Expected 12-14 Fr');
    },
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "What safe wall-suction vacuum range applies specifically to pediatric versus neonatal endotracheal suctioning?",
    answer: "Pediatrics 80–100 mmHg; neonates 60–80 mmHg",
    distractors: ["Pediatrics 140–180 mmHg; neonates 100–120 mmHg", "Pediatrics 40–60 mmHg; neonates 20–40 mmHg", "Both groups use adult 150 mmHg vacuum"],
    rationale: "AARC suctioning guidelines scale negative pressure strictly by age to protect fragile mucosa and prevent atelectasis: Adults 100–150 mmHg, Pediatrics 80–100 mmHg, and Neonates 60–80 mmHg.",
    wrongReasons: [
      "Pressures of 140–180 mmHg exceed even safe adult limits and rapidly cause tracheal mucosal hemorrhage and severe alveolar derecruitment in children.",
      "Setting vacuum as low as 20–40 mmHg fails to generate enough shear force to remove viscous pediatric secretions.",
      "Using adult 150 mmHg vacuum on neonatal airways strips delicate epithelium and triggers severe bradycardia and hypoxemia.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Midway through endotracheal suctioning of an ICU patient, the ECG monitor shows heart rate plummeting from 86/min to 44/min with new premature ventricular contractions. What is the immediate action?",
    answer: "Stop the pass immediately and deliver 100% O2",
    distractors: ["Instill 10 mL normal saline and continue pass", "Increase wall vacuum to 180 mmHg to finish fast", "Advance catheter deeper past carina for 10 seconds"],
    rationale: "Catheter contact near the carina triggers vagal bradycardia, and hypoxemia provokes ventricular ectopy; withdraw the catheter immediately, hyperoxygenate with 100% O2, and monitor ECG recovery.",
    wrongReasons: [
      "Instilling normal saline worsens desaturation, dislodges bacterial biofilm, and prolongs dangerous vagal stimulation during active bradycardia.",
      "Increasing vacuum pressure intensifies airway collapse and hypoxemia, pushing the patient toward bradycardic cardiac arrest.",
      "Advancing the catheter further onto the main carina amplifies vagal nerve firing and deepens life-threatening bradycardia.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why is a closed inline suction system strongly recommended over open suctioning for an ARDS patient ventilated on PEEP 16 cmH2O and FiO2 0.70?",
    answer: "Preserves airway pressure and prevents derecruitment",
    distractors: ["Eliminates need to pre-oxygenate before passes", "Allows wall vacuum settings up to 250 mmHg", "Replaces active heated circuit humidification"],
    rationale: "Disconnecting a high-PEEP ARDS circuit for open suctioning drops airway pressure to zero, causing instant massive alveolar collapse and severe refractory desaturation; closed inline suction preserves PEEP and oxygenation.",
    wrongReasons: [
      "Pre-oxygenation with 100% FiO2 prior to suctioning remains recommended in hypoxemic ARDS patients even when using a closed inline catheter.",
      "Adult vacuum limits remain strictly 100–150 mmHg for both closed and open suction systems to prevent mucosal injury.",
      "Closed suction catheters do not generate heat or water vapor and still require active heated humidification in ARDS.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "evaluate",
    prompt: "Why do AARC clinical practice guidelines discourage routine instillation of normal saline down an endotracheal tube before suctioning?",
    answer: "Worsens hypoxemia and flushes biofilm into alveoli",
    distractors: ["Dissolves thick mucus instantly into clear water", "Reduces ventilator-associated pneumonia rates by half", "Prevents vagal bradycardia during suction passes"],
    rationale: "Saline does not chemically thin mucus (mucus and water are immiscible like oil and water); instillation lowers SpO2, elevates ICP, triggers severe coughing, and washes ETT biofilm bacteria deep into the lower lungs.",
    wrongReasons: [
      "Normal saline fails to break mucin polymer bonds and does not dissolve tenacious secretions into thin water; proper systemic hydration and 37°C humidification thin mucus.",
      "Studies demonstrate saline instillation increases rather than decreases bacterial colonization of the lower respiratory tract and VAP risk.",
      "Cold fluid hitting the carina provokes violent coughing and vagal stimulation rather than protecting against bradycardia.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "While assisting a physician performing flexible fiberoptic bronchoscopy through an intubated patient’s 8.0 mm ETT, what FiO2 and monitoring steps should the therapist maintain?",
    answer: "Set FiO2 1.00 and monitor ECG, SpO2, and ventilation",
    distractors: ["Keep FiO2 0.21 and turn off pressure alarms", "Set ETT cuff to 0 cmH2O during bronchoscopy", "Switch ventilator to spontaneous T-piece immediately"],
    rationale: "The bronchoscope narrows the ETT cross-section, raising resistance and risking hypoxemia and auto-PEEP; increase FiO2 to 1.00, monitor continuous ECG/SpO2/BP/exhaled VT, and adjust pressure limits cautiously.",
    wrongReasons: [
      "Room-air FiO2 0.21 combined with scope suctioning causes severe hypoxemia, and disabling alarms masks catastrophic airway obstruction or disconnect.",
      "Deflating the ETT cuff causes massive ventilation leaks and loss of PEEP during positive-pressure bronchoscopy.",
      "Removing a critically ill intubated patient onto a T-piece during sedated bronchoscopy risks severe hypoventilation and desaturation.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "Thirty minutes after a transbronchial lung biopsy during flexible bronchoscopy, the patient develops acute unilateral pleuritic chest pain, dyspnea, and falling SpO2 with diminished right breath sounds. What complication must be ruled out urgently?",
    answer: "Iatrogenic pneumothorax — order stat portable CXR",
    distractors: ["Benign topical lidocaine throat numbness", "Routine post-biopsy mucus clearance", "Mild transient sinus tachycardia"],
    rationale: "Transbronchial biopsy samples peripheral alveolar parenchyma adjacent to the visceral pleura, carrying significant risk of iatrogenic pneumothorax requiring stat bedside chest radiograph and possible chest tube.",
    wrongReasons: [
      "Topical lidocaine temporarily blunts the gag reflex (requiring NPO until gag returns) but does not cause unilateral absent breath sounds and acute desaturation.",
      "Normal post-bronchoscopy secretions produce coarse rhonchi rather than acute unilateral pleuritic pain with diminished breath sounds.",
      "Isolated mild sinus tachycardia would not eliminate right-sided breath sounds or produce acute pleuritic chest pain and hypoxemia.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Which CDC transmission-based precautions and PPE are required when delivering respiratory care to a patient with suspected active pulmonary tuberculosis or measles?",
    answer: "Airborne precautions: AIIR room and fit-tested N95",
    distractors: ["Droplet precautions: surgical mask and face shield", "Contact precautions: gown and non-sterile gloves", "Standard precautions: alcohol hand rub only"],
    rationale: "Tuberculosis, measles, and varicella transmit via tiny airborne droplet nuclei (< 5 µm) suspended across rooms, requiring a negative-pressure Airborne Infection Isolation Room (AIIR) and fit-tested N95/PAPR respirator.",
    wrongReasons: [
      "Standard surgical masks for droplet precautions (influenza, pertussis) lack a tight facial seal and fail to filter < 5 µm airborne tuberculosis nuclei.",
      "Contact precautions protect against surface-borne pathogens like MRSA and VRE but provide zero respiratory protection against airborne bacilli.",
      "Standard precautions alone do not guard healthcare workers from inhaling infectious airborne aerosols in an unisolated room.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "After completing an albuterol treatment for a patient on Contact Precautions for Clostridioides difficile (C. diff) diarrhea, what hand-hygiene method is strictly required?",
    answer: "Wash thoroughly with soap and water",
    distractors: ["Apply 70% alcohol foam hand sanitizer alone", "Wipe gloved hands with alcohol prep pads", "Rinse hands briefly with cold tap water"],
    rationale: "Alcohol-based hand rubs fail to kill resilient C. difficile bacterial spores; physical mechanical washing with soap and water is mandatory to remove spores from skin.",
    wrongReasons: [
      "Alcohol hand gel is ineffective against hardy C. difficile spores and leaves infectious spores on the therapist’s hands.",
      "Gloves must always be removed and discarded after patient contact; wiping used gloves with alcohol violates infection control standards.",
      "Brief rinsing without soap and mechanical friction fails to lift and wash bacterial spores off skin folds.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Under Spaulding’s infection-control classification, what reprocessing level is required for reusable semi-critical respiratory devices that touch mucous membranes (such as laryngoscope blades and bronchoscopes)?",
    answer: "High-level disinfection (glutaraldehyde/OPA)",
    distractors: ["Simple soap-and-water surface wiping only", "Low-level quaternary ammonium spray wipe", "Immediate incineration after single check"],
    rationale: "Semi-critical equipment contacting intact mucous membranes requires High-Level Disinfection (alkaline glutaraldehyde, ortho-phthalaldehyde, hydrogen peroxide, or pasteurization) to eliminate vegetative bacteria, viruses, fungi, and mycobacteria.",
    wrongReasons: [
      "Simple soap-and-water cleaning removes gross soil as a prerequisite step but does not kill dangerous respiratory pathogens on mucous-membrane instruments.",
      "Low-level surface wipes are reserved for non-critical items touching intact skin (blood pressure cuffs, stethoscopes), not mucosal scopes.",
      "Reusable metal laryngoscope blades and flexible bronchoscopes are validated for structured high-level disinfection or sterilization rather than single-use incineration.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which sterilization method safely sterilizes heat- and moisture-sensitive critical medical plastics that would melt inside a 121°C steam autoclave?",
    answer: "Ethylene oxide gas or hydrogen peroxide plasma",
    distractors: ["Boiling water immersion for 10 minutes", "70% isopropyl alcohol soak for 5 minutes", "Dry-heat oven baking at 170°C"],
    rationale: "Low-temperature Ethylene Oxide (EtO — requires thorough aeration to remove toxic residue) or hydrogen peroxide gas plasma achieves true sporicidal sterilization without melting delicate plastics.",
    wrongReasons: [
      "Boiling water neither achieves reliable sporicidal sterilization nor protects delicate heat-labile medical polymers from thermal warping.",
      "Isopropyl alcohol is an intermediate-level disinfectant that cannot destroy bacterial spores and hardens plastic tubing.",
      "Dry-heat ovens operating at 170°C rapidly melt and destroy heat-sensitive plastic respiratory tubing and delicate polymer components.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "According to CDC and AARC Ventilator-Associated Event (VAE) prevention guidelines, how often should an intubated patient’s disposable ventilator circuit be changed?",
    answer: "Only when visibly soiled or malfunctioning",
    distractors: ["Routinely every 24 hours without exception", "Scheduled strictly every 48 hours", "After every single nebulizer treatment"],
    rationale: "Routine scheduled circuit changes break the closed sterile airway, spill condensate, and INCREASE ventilator-associated pneumonia rates; change circuits ONLY when visibly soiled or mechanically damaged.",
    wrongReasons: [
      "Daily circuit replacement increases handling contamination and derecruitment events while offering zero reduction in VAP.",
      "Changing clean circuits every 48 hours is an outdated practice proven to raise rather than lower nosocomial pneumonia incidence.",
      "Inline nebulizer adapters permit repeated aerosol treatments without breaking down and discarding the entire ventilator circuit.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "During pre-use calibration of a galvanic fuel-cell oxygen analyzer, the sensor calibrates smoothly to 21% in room air but climbs slowly and stops at 82% on verified 100% wall oxygen. What is the cause?",
    answer: "Exhausted electrochemical cell needing replacement",
    distractors: ["Normal slight high-altitude barometric offset", "Wall oxygen line contains 18% nitrogen", "Excessive battery voltage powering cell"],
    rationale: "Galvanic oxygen analyzers generate current proportional to PO2 without external batteries; sluggish response and inability to reach 100% indicate an exhausted fuel cell that must be replaced.",
    wrongReasons: [
      "High altitude lowers barometric pressure proportionally across both room air and 100% O2 but still allows two-point calibration to 100% FiO2.",
      "Hospital bulk medical oxygen exceeds 99% purity; a sudden drop to 82% on one analyzer points first to a spent sensor cell.",
      "Galvanic fuel cells are self-generating electrochemical batteries (unlike polarographic cells that require external power), so excess battery voltage does not apply.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which evidence-based ICU Ventilator-Associated Pneumonia (VAP) bundle intervention reduces microaspiration of gastric contents in mechanically ventilated adults?",
    answer: "Elevate head of bed 30 to 45 degrees",
    distractors: ["Keep bed strictly flat supine at 0 degrees", "Administer routine saline lavage every 2 hours", "Maintain cuff pressure below 12 cmH2O"],
    rationale: "Elevating the head of the bed to 30–45 degrees, paired with daily sedation interruption/SBT screening and subglottic secretion drainage, significantly lowers gastroesophageal reflux and VAP incidence.",
    wrongReasons: [
      "Flat supine positioning promotes reflux of colonized gastric secretions into the posterior pharynx and dramatically raises VAP risk.",
      "Routine saline lavage washes endotracheal biofilm bacteria down into peripheral alveoli and increases pneumonia rather than preventing it.",
      "Sub-therapeutic cuff pressures below 12 cmH2O permit silent aspiration of pooled oral secretions past the cuff into the lower trachea.",
    ],
  },
  {
    unit: 2, topicId: "2.5", practiceId: "rrt-p2-gases-humidity-airways", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "How does a polarographic (Clark electrode) oxygen analyzer differ mechanically from a galvanic fuel-cell oxygen analyzer during bedside troubleshooting?",
    answer: "Polarographic needs battery power and electrolyte gel",
    distractors: ["Polarographic lasts five years without maintenance", "Galvanic requires 120-volt AC wall power", "Polarographic measures carbon dioxide instead of O2"],
    rationale: "Polarographic oxygen analyzers require a polarizing battery and replaceable electrolyte gel/membrane (replace batteries or electrolyte if readings drift), whereas galvanic cells self-generate current until the sealed cell depletes.",
    wrongReasons: [
      "Polarographic sensors have shorter electrolyte/membrane service intervals than sealed galvanic cells and require regular fluid and battery checks.",
      "Galvanic fuel cells are passive electrochemical cells generating microamps directly from oxygen reduction and never require 120-volt wall power.",
      "Both polarographic (Clark) and galvanic analyzers specifically measure oxygen concentration; carbon dioxide is measured by Severinghaus or infrared sensors.",
    ],
  },
];

module.exports = { RRT_ITEMS_D1_D2 };

