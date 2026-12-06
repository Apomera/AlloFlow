'use strict';

// Study Layers for NHA CET (Certified EKG Technician) (`nha-cet-ekg-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored clinical EKG workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { NHA_CET_UNITS, NHA_CET_TOPICS } = require('./nha_cet_ekg_blueprint.cjs');

function buildNhaCetStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cet-qr-01',
      unitId: NHA_CET_UNITS[0].id,
      title: 'D1 Quick Reference: Cardiac Conduction, Patient Safety, Skin Prep & EKG Calibration',
      formulas: [
        'Pacemaker Hierarchy: SA Node 60–100 bpm -> AV Junction 40–60 bpm -> Purkinje Fibers 20–40 bpm',
        'Heart Sounds: S1 ("lub") = Tricuspid & Mitral (AV) Closure · S2 ("dub") = Aortic & Pulmonic Closure',
        'Standard Paper Speed = 25 mm/s: 1 small box (1 mm) = 0.04 s · 1 large box (5 mm) = 0.20 s · 30 lb = 6.0 s',
        'Standard Gain = 10 mm/mV: 1 small box = 0.1 mV · Standard Calibration Mark = 10 mm tall x 5 mm wide',
        'Speed/Gain Shifts: 50 mm/s = 0.02 s/sb (double HR reading) · 5 mm/mV = half gain · 20 mm/mV = double gain',
      ],
      decisionRules: [
        'Verify 2 patient identifiers (full name + DOB/MRN) before every EKG; never use room/bed number.',
        'Resting EKG = implied consent; Exercise/Pharm Stress Test = signed written informed consent.',
        'Positioning: Supine default; Semi-Fowler (30–45°) for orthopnea/dyspnea; Left Lateral tilt for late pregnancy.',
      ],
      cautions: [
        'Never interpret EKG diagnoses directly to patients—escalate abnormal tracings immediately to the provider.',
        'Allow 70% alcohol to dry completely, lightly abrade with dry gauze, and CLIP excess chest hair (never shave).',
      ],
    },
    {
      id: 'cet-qr-02',
      unitId: NHA_CET_UNITS[1].id,
      title: 'D2 Quick Reference: 12-Lead Placement, Modified Leads, Artifacts, Holter & Stress Testing',
      formulas: [
        'Bipolar Limb (Einthoven): I (RA->LA) · II (RA->LL) · III (LA->LL) | Augmented: aVR, aVL, aVF | RL = Ground',
        'Precordial Landmarks: V1 4th ICS RSB · V2 4th ICS LSB · V3 mid V2–V4 · V4 5th MCL · V5 5th AAL · V6 5th MAL',
        'Modified Leads: Dextrocardia V1R–V6R · RV MI V4R · Posterior V7 (PAL), V8 (Midscap), V9 (Paraspinal)',
        'Stress Test HR: Predicted Max HR = 220 − Age · Standard Target HR = (220 − Age) × 0.85 · Bruce Stage = 3 min',
        '5-Lead Holter/Tele Colors: White (RA) · Black (LA) · Green (RL) · Red (LL) · Brown (V1 center chest)',
      ],
      decisionRules: [
        'Artifacts: Somatic = jagged uneven (warm/relax) · Wandering = slow drift (re-prep) · 60-Hz AC = uniform fuzz (unplug/separate).',
        'RA/LA Lead Swap = negative Lead I + positive aVR with NORMAL V1–V6 progression (Dextrocardia loses V1–V6 progression!).',
        'Stop Stress Test IMMEDIATELY for ST elevation >=1 mm, SBP drop >10 mmHg with ischemia, sustained VT, angina, or patient request.',
      ],
      cautions: [
        'Holter patients must NEVER shower/bathe/swim or approach magnets/electric blankets; maintain normal daily routines and diary.',
        'Amputee limb electrodes must be placed symmetrically on both sides at the exact same proximal torso or stump level.',
      ],
    },
    {
      id: 'cet-qr-03',
      unitId: NHA_CET_UNITS[2].id,
      title: 'D3 Quick Reference: 5-Step Rhythm Analysis, Normal Intervals, Supraventricular & AV Blocks',
      formulas: [
        'Normal Intervals: PR = 0.12–0.20 s (3–5 sb) · QRS = 0.06–0.10 s (1.5–2.5 sb) · QT < 1/2 R–R · Bazett QTc = QT / sqrt(RR)',
        'Heart Rate: Regular = 1500/small boxes (exact) or 300/large boxes · Irregular = 6-sec R-waves × 10',
        'Atrial Strips: WAP <=100 vs MAT >100 (>=3 P shapes) · SVT 150–250 · Flutter sawtooth 250–350 · A-Fib NO P + irregularly irregular',
        'Junctional Strips (Inv/Absent/After P, narrow QRS): Escape 40–60 · Accelerated 60–100 · Tachycardia >100 bpm',
        'AV Blocks: 1st (PR >0.20 const) · Mobitz I (PR lengthens->drop) · Mobitz II (CONST PR->drop) · 3rd (Total AV dissociation)',
      ],
      decisionRules: [
        'Always verify R–R regularity first before choosing a heart-rate formula (6-sec × 10 for irregular A-Fib).',
        'Measure PR interval from the ONSET of the P wave to the ONSET of the QRS complex, never from the P-wave end.',
        'Escalate Mobitz Type II and Third-Degree Complete Heart Block urgently due to high risk of sudden asystole.',
      ],
      cautions: [
        'Do not confuse Third-Degree AV Block (regular P–P, regular slow R–R, random PR) with Mobitz I (irregular R–R).',
        'Do not mistake Accelerated Junctional Rhythm (regular, absent/inverted P) for irregular Atrial Fibrillation.',
      ],
    },
    {
      id: 'cet-qr-04',
      unitId: NHA_CET_UNITS[3].id,
      title: 'D4 Quick Reference: Ventricular/Lethal Rhythms, ACS Walls, Pacemakers & K+/Drug Patterns',
      formulas: [
        'Ventricular Rates (Wide QRS >=0.12 s, No P): IVR 20–40 · AIVR 40–100 · VT >100 (3+ consecutive PVCs)',
        'Arrest Triage: SHOCKABLE = V-Fib & Pulseless VT (incl. Torsades) | NON-SHOCKABLE = Asystole (confirm 2 leads) & PEA',
        '3 I’s ACS: Ischemia (T inv / ST depr) · Injury (ST elev >=1 mm limb / >=2 mm V2–V3) · Infarction (Path Q >=0.04 s or >=25% R)',
        'Contiguous STEMI Walls: Inferior II/III/aVF (RCA) · Septal V1–V2 & Anterior V3–V4 (LAD) · Lateral I/aVL/V5–V6 (LCX)',
        'Electrolytes & Drugs: High K+ = Peaked T / Wide QRS · Low K+ = Flat T / U wave · Digoxin = Scooped ST · Class III = Long QT',
      ],
      decisionRules: [
        'ALWAYS check patient responsiveness and pulse BEFORE acting on any lethal monitor rhythm or flatline.',
        'Pacemaker Check: No spike = Failure to Pace · Spike w/o QRS = Failure to Capture · Spike on native beat = Failure to Sense.',
        'NEVER leave a patient unattended when acute ST elevation, sustained VT, or hemodynamic distress appears—alert STAT!',
      ],
      cautions: [
        'Confirm suspected Asystole in at least TWO leads and inspect lead connections to avoid missing loose wires or fine V-Fib.',
        'Recognize R-on-T PVCs immediately because an ectopic beat on the vulnerable T downslope can trigger instant V-Fib.',
      ],
    },
  ];

  const glossary = [
    { term: 'Sinoatrial (SA) Node', definition: 'Primary natural pacemaker located in the upper right atrium firing intrinsically at 60–100 bpm to initiate each normal sinus cardiac cycle.', unitId: NHA_CET_UNITS[0].id },
    { term: 'Atrioventricular (AV) Node', definition: 'Conduction relay at the lower atrial septum that briefly slows impulses to permit complete ventricular filling and serves as a 40–60 bpm backup pacemaker.', unitId: NHA_CET_UNITS[0].id },
    { term: 'Purkinje Fibers', definition: 'Specialized subendocardial conducting network distributing rapid excitation across both ventricles with an intrinsic tertiary escape rate of 20–40 bpm.', unitId: NHA_CET_UNITS[0].id },
    { term: 'Depolarization & Repolarization', definition: 'Depolarization is the rapid sodium-driven reversal of resting membrane polarity initiating contraction; repolarization restores the negative resting electrical state via potassium efflux.', unitId: NHA_CET_UNITS[0].id },
    { term: 'Relative Refractory Period', definition: 'Vulnerable window along the downslope of the T wave when cardiac cells are partially repolarized and a strong premature beat (R-on-T) can trigger ventricular fibrillation.', unitId: NHA_CET_UNITS[0].id },
    { term: 'Standardization Calibration Mark', definition: 'Rectangular reference pulse on the EKG printout measuring 10 mm high (1.0 mV at 10 mm/mV) and 5 mm wide (0.20 s at 25 mm/s) verifying accurate machine calibration.', unitId: NHA_CET_UNITS[0].id },
    { term: 'Semi-Fowler Position', definition: 'Elevated head-of-bed posture at 30°–45° used instead of flat supine positioning for EKG patients experiencing dyspnea, COPD, or orthopnea.', unitId: NHA_CET_UNITS[0].id },
    { term: 'Einthoven Triangle', definition: 'Imaginary equilateral electrical triangle formed by bipolar limb leads I (RA–LA), II (RA–LL), and III (LA–LL) across the frontal plane of the body.', unitId: NHA_CET_UNITS[1].id },
    { term: 'Precordial Leads (V1–V6)', definition: 'Six unipolar chest leads viewing the heart across the horizontal plane from the fourth and fifth intercostal spaces across the anterior and left lateral chest wall.', unitId: NHA_CET_UNITS[1].id },
    { term: 'Dextrocardia', definition: 'Rare congenital mirror-image placement of the heart in the right hemithorax requiring right-sided precordial leads (V1R–V6R) and reversed RA/LA limb leads.', unitId: NHA_CET_UNITS[1].id },
    { term: 'Somatic Tremor Artifact', definition: 'Irregular, jagged, uneven baseline deflections produced by skeletal muscle movement such as shivering, anxiety, talking, or Parkinsonian tremor.', unitId: NHA_CET_UNITS[1].id },
    { term: 'Wandering Baseline', definition: 'Slow undulating upward and downward drift of the isoelectric tracing caused by poor skin preparation, lotions, loose electrodes, cable tension, or deep respiration.', unitId: NHA_CET_UNITS[1].id },
    { term: '60-Hz AC Interference', definition: 'Uniform, regular, dense fuzzy baseline oscillation caused by nearby ungrounded electrical devices, wall outlets, bed motors, or power cables crossing lead wires.', unitId: NHA_CET_UNITS[1].id },
    { term: 'Holter Monitor', definition: 'Portable 5-lead continuous ambulatory EKG recorder worn for 24–48 hours paired with a patient symptom diary and event marker to detect intermittent arrhythmias.', unitId: NHA_CET_UNITS[1].id },
    { term: 'Bruce Protocol', definition: 'Standard graded treadmill exercise stress test advancing speed and incline every 3 minutes toward 85% of age-predicted maximum heart rate (220 − Age).', unitId: NHA_CET_UNITS[1].id },
    { term: 'PR Interval', definition: 'Horizontal duration from the onset of the P wave to the onset of the QRS complex representing atrial depolarization plus AV nodal delay; normal adult range is 0.12–0.20 seconds.', unitId: NHA_CET_UNITS[2].id },
    { term: 'QRS Complex', definition: 'Waveform representing rapid ventricular depolarization (normal adult width 0.06–0.10 seconds); widening >= 0.12 seconds indicates bundle branch block or ventricular origin.', unitId: NHA_CET_UNITS[2].id },
    { term: 'Bazett QTc Interval', definition: 'Heart-rate-corrected QT interval computed as QT / sqrt(RR) assessing total ventricular electrical systole; prolongation > 0.47–0.50 s elevates risk of Torsades de Pointes.', unitId: NHA_CET_UNITS[2].id },
    { term: 'Atrial Flutter', definition: 'Macro-reentrant atrial tachyarrhythmia firing regularly at 250–350 bpm with classic uniform sawtooth F-waves and fixed or variable AV conduction ratios.', unitId: NHA_CET_UNITS[2].id },
    { term: 'Atrial Fibrillation (A-Fib)', definition: 'Chaotic atrial rhythm featuring absent P waves, wavy fibrillatory baseline undulations, and an irregularly irregular ventricular R–R rhythm predisposing to thromboembolic stroke.', unitId: NHA_CET_UNITS[2].id },
    { term: 'Multifocal Atrial Tachycardia (MAT)', definition: 'Irregular narrow-complex tachycardia (>100 bpm) showing at least three distinct P-wave morphologies on the same tracing, strongly associated with severe COPD.', unitId: NHA_CET_UNITS[2].id },
    { term: 'Mobitz Type I (Wenckebach)', definition: 'Second-degree AV heart block showing progressive beat-to-beat PR interval prolongation culminating in a non-conducted P wave (dropped QRS) and irregular grouped beating.', unitId: NHA_CET_UNITS[2].id },
    { term: 'Mobitz Type II AV Block', definition: 'High-grade infranodal second-degree AV block characterized by strictly constant PR intervals on conducted beats punctuated by abrupt dropped QRS complexes.', unitId: NHA_CET_UNITS[2].id },
    { term: 'Third-Degree (Complete) AV Block', definition: 'Total failure of atrial-to-ventricular impulse transmission producing complete AV dissociation with independent regular P–P waves and a slow regular escape R–R rhythm.', unitId: NHA_CET_UNITS[2].id },
    { term: 'R-on-T Phenomenon', definition: 'Dangerous premature ventricular contraction landing directly upon the vulnerable relative refractory downslope of the preceding T wave, risking immediate ventricular fibrillation.', unitId: NHA_CET_UNITS[3].id },
    { term: 'Torsades de Pointes', definition: 'Life-threatening polymorphic ventricular tachycardia whose wide QRS axes twist smoothly around the isoelectric baseline, classically linked to prolonged QT interval or hypomagnesemia.', unitId: NHA_CET_UNITS[3].id },
    { term: 'Pulseless Electrical Activity (PEA)', definition: 'Non-shockable cardiac arrest state displaying an organized electrical rhythm on the EKG monitor despite complete absence of a palpable pulse or effective mechanical perfusion.', unitId: NHA_CET_UNITS[3].id },
    { term: 'Pathologic Q Wave', definition: 'Abnormally wide (>= 0.04 s) and/or deep (>= 25%–33% of R wave height) negative initial QRS deflection signifying transmural myocardial necrosis or prior infarction.', unitId: NHA_CET_UNITS[3].id },
    { term: 'Failure to Capture', definition: 'Pacemaker malfunction in which sharp vertical electrical pacing spikes appear on the EKG tracing without triggering any subsequent atrial P wave or ventricular QRS depolarization.', unitId: NHA_CET_UNITS[3].id },
    { term: 'Failure to Sense (Undersensing)', definition: 'Pacemaker malfunction in which the device fails to detect native cardiac complexes and discharges extraneous pacing spikes directly onto intrinsic QRS complexes or vulnerable T waves.', unitId: NHA_CET_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cet-pb-01',
      unitId: NHA_CET_UNITS[0].id,
      title: 'Separating 50 mm/s Speed Shifts & 5 mm/mV Gain Shifts Without Calculation Errors',
      misconception: 'Believing 50 mm/s doubles the time per small box to 0.08 s or forgetting to double standard heart-rate calculations on double-speed tracings.',
      remediationSteps: [
        'Anchor standard calibration first: 25 mm/s (1 mm = 0.04 s, 5 mm = 0.20 s) and 10 mm/mV (10 mm tall × 5 mm wide pulse).',
        'Visualize faster paper (50 mm/s) pulling waves wider apart: each small box holds HALF the time (0.02 s), so double any 300/large-box or 1500/small-box HR result.',
        'At half-gain (5 mm/mV), the calibration pulse stands 5 mm tall and true voltage equals measured mm divided by 5—always annotate non-standard settings!',
      ],
      practiceItemIds: [...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 4)],
    },
    {
      id: 'cet-pb-02',
      unitId: NHA_CET_UNITS[1].id,
      title: 'Eliminating Somatic vs. 60-Hz AC Artifact Confusion & RA/LA Swap vs. Dextrocardia Traps',
      misconception: 'Unplugging power cords for irregular shivering spikes or repeating limb leads without checking V1–V6 progression to rule out dextrocardia.',
      remediationSteps: [
        'Inspect artifact texture first: irregular jagged peaks = Somatic Tremor (blanket/calm/reposition); uniform thick hair-like fuzz = 60-Hz AC (unplug/separate cords); slow wave drift = Wandering Baseline (re-prep/fresh pads).',
        'Whenever Lead I is negative and aVR is positive, immediately inspect V1–V6 R-wave progression.',
        'Normal V1–V6 progression = accidental RA/LA limb reversal (swap back and repeat); diminishing V1–V6 R waves = true Dextrocardia (acquire labeled V1R–V6R!).',
      ],
      practiceItemIds: [...byTopic('2.2').slice(0, 3), ...byTopic('2.3').slice(0, 3)],
    },
    {
      id: 'cet-pb-03',
      unitId: NHA_CET_UNITS[1].id,
      title: 'Mastering Stress Test Hemodynamics, Target HR Math & Mandatory Stop Criteria',
      misconception: 'Stopping a treadmill test for a normal rise in systolic blood pressure or pushing past a >10 mmHg SBP drop to achieve 85% target heart rate.',
      remediationSteps: [
        'Compute Max HR = 220 − Age and 85% Target HR = round(0.85 × Max HR) before starting Stage 1 (3-minute Bruce increments).',
        'Verify systolic BP rises physiologically during graded exercise; a DROP >10 mmHg below baseline with ischemia signals acute LV failure requiring IMMEDIATE stop.',
        'Also terminate immediately for ST elevation >=1 mm, sustained VT, moderate-severe angina, cyanosis/ataxia, or patient request; withhold caffeine 12–24h before adenosine/regadenoson.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 2), ...byTopic('2.5').slice(0, 4)],
    },
    {
      id: 'cet-pb-04',
      unitId: NHA_CET_UNITS[2].id,
      title: 'Distinguishing Irregular Atrial Strips (A-Fib vs. MAT/WAP) & Regular Junctional Strips',
      misconception: 'Calling every irregular rhythm Atrial Fibrillation (missing MAT/WAP) or calling absent-P regular strips Atrial Fibrillation (missing Junctional rhythms).',
      remediationSteps: [
        'Test regularity first: Regular + narrow QRS + inverted/absent P = Junctional (Escape 40–60, Accelerated 60–100, Tachy >100)—NEVER Atrial Fibrillation!',
        'On irregular strips, search carefully for P waves: ZERO P waves + wavy baseline = A-Fib; >=3 distinct P shapes = WAP (<=100) or MAT (>100, COPD).',
        'Always calculate ventricular rate on irregular strips using the 6-Second Strip (30 large boxes) × 10 method—never 1500/small boxes!',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 2)],
    },
    {
      id: 'cet-pb-05',
      unitId: NHA_CET_UNITS[2].id,
      title: 'Zero-Error AV Heart Block Differentiation (Mobitz I vs. Mobitz II vs. Complete 3rd-Degree)',
      misconception: 'Confusing Third-Degree Complete AV Block with Mobitz I Wenckebach because PR intervals vary across beats.',
      remediationSteps: [
        'Step 1: Are any P waves dropped (missing QRS)? If NO and PR >0.20 s constant -> First-Degree AV Block.',
        'Step 2: If QRS complexes drop, measure R–R regularity and conducted PR intervals: progressive PR lengthening + irregular grouped R–R = Mobitz I (Wenckebach); strictly CONSTANT PR + dropped QRS = Mobitz II (urgent!).',
        'Step 3: If P–P marches regularly AND R–R marches regularly at a slow independent rate with totally random PR intervals -> Third-Degree Complete Heart Block (emergent alert!).',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 1), ...byTopic('3.5').slice(0, 5)],
    },
    {
      id: 'cet-pb-06',
      unitId: NHA_CET_UNITS[3].id,
      title: 'Separating Pacemaker Failure Modes, Shockable vs. Non-Shockable Arrest & K+ Mirror Patterns',
      misconception: 'Confusing Failure to Pace with Failure to Capture, shocking verified Asystole/PEA, or swapping Hyperkalemia peaked T waves with Hypokalemia U waves.',
      remediationSteps: [
        'Check pacing spikes systematically: missing spikes when rate falls = Failure to Pace; spikes present with no QRS = Failure to Capture; spikes landing on native beats/T waves = Failure to Sense.',
        'Check patient pulse FIRST: Shockable = V-Fib & Pulseless VT; Non-Shockable = Asystole (confirm in >=2 leads!) & PEA (organized rhythm, no pulse).',
        'Anchor K+ mirror cues: High K+ pushes T waves UP into tall narrow peaked tents and widens QRS; Low K+ flattens T waves and reveals prominent U waves.',
      ],
      practiceItemIds: [...byTopic('4.2').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cet-ws-01-prep-calibration-safety',
      title: 'Workshop 1: Patient Prep, Special Positioning, Calibration Verification & Scope-of-Practice Triage',
      chapterId: 'cet-ch-01',
      unitId: NHA_CET_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A 35-week pregnant outpatient with dense moisturizing lotion on her chest arrives for a routine resting 12-lead EKG because of intermittent palpitations. Upon reviewing her previous tracing, you notice the voltage standardization pulse measures only 5 mm tall and her resting QRS complexes overlap at standard settings. Before starting, she says, "Please tell me right after you print it if my heart is failing!" Draft a complete pre-acquisition safety, positioning, skin-prep, calibration, and communication protocol.',
      stimulus: 'Patient: 35 weeks gestation, chest lotion present | Prior strip: 5 mm tall calibration mark | Patient asks CET for immediate diagnostic interpretation.',
      taskParts: [
        'Specify mandatory patient verification (two identifiers), consent type, HIPAA privacy actions, and exact scope-of-practice verbal response.',
        'Detail optimal ergonomic positioning for 35 weeks gestation plus the exact step-by-step skin preparation sequence to eliminate lotion impedance.',
        'Interpret the 5 mm tall standardization pulse (5 mm/mV half-gain), explain when half-gain or 50 mm/s speed is used, and specify required strip documentation.',
      ],
      planningFrame: [
        { step: '1. Safety & Scope', guidance: 'Hand hygiene + 2 identifiers (full legal name + DOB); resting EKG = implied consent; close curtain for HIPAA; calmly defer diagnostic interpretation to the ordering provider.' },
        { step: '2. Position & Prep', guidance: 'Position in slight LEFT LATERAL TILT (wedge beneath right hip) to relieve IVC compression/supine hypotension; cleanse lotion with 70% isopropyl alcohol, wait until completely dry, gently abrade with dry gauze.' },
        { step: '3. Calibration Math', guidance: 'Standard = 25 mm/s & 10 mm/mV (10 mm tall × 5 mm wide pulse); 5 mm tall = HALF-GAIN (5 mm/mV, 10 mm = 2.0 mV), used only when giant QRS complexes overlap—reset to 10 mm/mV unless indicated and document clearly!' },
      ],
      sampleOutline: [
        'Verification & Scope: Perform hand hygiene, verify full legal name and date of birth against the order, confirm implied consent after explaining the painless procedure, maintain curtain privacy under HIPAA, and explain clearly that while the CET acquires a clean tracing, only the licensed provider interprets and discusses medical results.',
        'Positioning & Skin Prep: Avoid flat supine positioning at 35 weeks gestation—place a wedge beneath the right hip for a slight left lateral tilt to prevent inferior vena cava compression (supine hypotensive syndrome) and document the tilt. Remove chest lotion thoroughly with 70% isopropyl alcohol, allow complete air-drying, and gently buff electrode sites with dry 4×4 gauze.',
        'Calibration Control: Recognize that a 5 mm tall calibration pulse indicates half-standard gain (5 mm/mV), where each 5 mm vertical deflection equals 1.0 mV instead of 0.5 mV. Verify standard 25 mm/s and 10 mm/mV (10 mm tall × 5 mm wide mark) first; if half-gain is needed for overlapping tall QRS complexes, annotate "5 mm/mV half-standard" boldly on the printed tracing.',
      ],
      commonPitfalls: [
        'Placing a 35-week pregnant patient flat supine or offering casual reassurance like "your heart looks fine."',
        'Applying gel electrodes onto wet alcohol skin or failing to document non-standard 5 mm/mV gain settings.',
      ],
      successCriteria: [
        'Two approved patient identifiers, implied consent, HIPAA privacy, and CET scope-of-practice boundary are stated accurately.',
        'Left lateral tilt physiology and complete dry alcohol/gauze skin prep sequence are specified.',
        'Standard (10 mm × 5 mm) vs. half-gain (5 mm/mV) calibration pulse interpretation and labeling rules are exact.',
      ],
    },
    {
      id: 'cet-ws-02-lead-swap-artifact-stress',
      title: 'Workshop 2: Troubleshooting Lead Reversal vs. Dextrocardia, Artifacts & Bruce Stress Termination',
      chapterId: 'cet-ch-02',
      unitId: NHA_CET_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a busy cardiology clinic morning, you encounter three technical challenges: (A) A resting 12-lead EKG prints with an inverted P/QRS/T in Lead I and an upright P/QRS/T in Lead aVR, yet V1–V6 show normal progressive R-wave growth alongside uniform thick fuzzy oscillations across the baseline; (B) Another patient scheduled for a 24-hour Holter asks whether they can shower and skip daily activities to stay relaxed; and (C) A 60-year-old undergoing Stage 2 Bruce treadmill testing experiences a systolic BP drop from 138 mmHg to 120 mmHg with 2 mm ST elevation in V2–V4 and chest tightness. Draft a clinical action brief addressing all three scenarios.',
      stimulus: 'Case A: Neg Lead I, Pos aVR, normal V1–V6, thick uniform fuzzy baseline | Case B: 24h Holter home questions | Case C: 60yo Stage 2 Bruce, SBP 138->120 mmHg, 2 mm ST elev V2–V4.',
      taskParts: [
        'Diagnose BOTH defects in Case A (RA/LA limb reversal vs. dextrocardia proof, plus 60-Hz AC interference) and list exact corrective actions.',
        'Provide complete, accurate Holter home-care instructions for Case B covering bathing, daily activity, diary logging, event marker, and electromagnetic hazards.',
        'Calculate the 60-year-old patient’s max/target HR in Case C and identify all mandatory immediate stress-test termination triggers and emergency steps.',
      ],
      planningFrame: [
        { step: '1. Lead Swap + AC', guidance: 'Negative Lead I + Positive aVR + NORMAL V1–V6 = RA/LA Limb Lead Reversal (NOT dextrocardia, which loses V1–V6 progression!). Uniform thick fuzzy baseline = 60-Hz AC interference -> unplug/separate power cords, correct RA/LA, reprint.' },
        { step: '2. Holter Coaching', guidance: 'NO showering/bathing/swimming (sponge bath away from pads); perform NORMAL daily routines; log exact times/activities/meds/symptoms in diary; press event button on symptoms; avoid magnets/electric blankets.' },
        { step: '3. Stress Stop', guidance: '60yo Max HR = 220 − 60 = 160 bpm; 85% Target = 136 bpm. SBP fell 18 mmHg (>10 mmHg drop!) + 2 mm ST elevation + angina = THREE absolute termination criteria -> STOP treadmill immediately, alert supervising physician, monitor continuously, ready crash cart!' },
      ],
      sampleOutline: [
        'Case A Resolution: Because V1–V6 show normal progressive R-wave growth, the inverted Lead I and upright aVR prove an accidental RA/LA limb lead reversal rather than true dextrocardia. Simultaneously, the uniform thick fuzzy baseline indicates 60-Hz AC electrical interference. Move power cords away from patient cables, unplug non-essential nearby equipment, swap RA (white) and LA (black) back to their correct arms, and repeat the 12-lead recording.',
        'Case B Holter Instructions: Instruct the patient to keep the monitor and electrodes completely dry (no showers, tub baths, or swimming—sponge baths only), continue normal everyday activities rather than resting abnormally, log all activities, medications, sleep, and symptoms with exact clock times in the diary, press the event button whenever symptoms occur, and avoid magnets, metal detectors, and electric blankets.',
        'Case C Stress Termination: Although this 60-year-old has a predicted Max HR of 160 bpm (220 − 60) and 85% Target HR of 136 bpm, the 18 mmHg systolic BP drop (>10 mmHg threshold), 2 mm ST-segment elevation in V2–V4, and chest tightness are absolute termination indications. Stop the treadmill immediately, notify the supervising physician STAT, assist the patient safely to supine/seated rest, continue 12-lead and BP monitoring, and prepare emergency ACS/crash-cart support.',
      ],
      commonPitfalls: [
        'Labeling Case A as dextrocardia despite normal R-wave progression across V1–V6, or calling uniform 60-Hz AC fuzz "somatic tremor."',
        'Allowing the 60-year-old to continue walking toward the 136 bpm target HR despite acute ST elevation and hypotension.',
      ],
      successCriteria: [
        'RA/LA reversal (distinguished from dextrocardia via V1–V6) and 60-Hz AC resolution are exact.',
        'All five Holter care pillars (dry/no shower, normal activity, diary, event button, no magnets) are covered.',
        '60yo Max HR (160) / 85% Target HR (136) math and immediate Bruce termination actions are accurate.',
      ],
    },
    {
      id: 'cet-ws-03-rhythm-strip-avblock-audit',
      title: 'Workshop 3: 5-Step Rhythm Strip Audit, Rate Math & Differentiating Supraventricular vs. AV Blocks',
      chapterId: 'cet-ch-03',
      unitId: NHA_CET_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are auditing three sequential telemetry strips recorded at standard 25 mm/s speed: Strip 1 displays an irregularly irregular narrow QRS rhythm (0.08 s) with zero recognizable P waves, wavy chaotic baseline undulations, and 11 full R waves inside 30 large boxes; Strip 2 shows regular P waves marching at 75 bpm (4 large boxes apart) and regular wide QRS complexes (0.14 s) marching independently at 30 bpm (10 large boxes apart) with wildly varying PR intervals; Strip 3 displays narrow QRS complexes with PR intervals lengthening 0.16 s -> 0.22 s -> 0.28 s -> lone non-conducted P wave -> 0.16 s. Perform a complete 5-step analysis and escalation triage.',
      stimulus: '25 mm/s Standard Speed | Strip 1: Irreg narrow QRS, no P, wavy baseline, 11 R in 30 lb | Strip 2: P–P = 4 lb, R–R = 10 lb (QRS 0.14 s), random PR | Strip 3: PR 0.16->0.22->0.28->drop.',
      taskParts: [
        'Identify Strip 1, select the mandatory heart-rate formula for irregular rhythms, calculate exact ventricular rate, and note primary clinical risk.',
        'Analyze Strip 2 using exact large-box rate math for both atrial and ventricular rates, name the AV block, and explain why it is NOT Wenckebach.',
        'Identify Strip 3, contrast it sharply against Mobitz Type II, and prioritize clinician escalation across all three strips.',
      ],
      planningFrame: [
        { step: '1. Strip 1 (A-Fib)', guidance: 'No P waves + wavy baseline + irregularly irregular narrow QRS = Atrial Fibrillation with RVR! Must use 6-Second Strip (30 lb) × 10 -> 11 × 10 = 110 bpm. Stroke/thrombus & lost atrial kick risk!' },
        { step: '2. Strip 2 (3rd AVB)', guidance: 'Atrial rate = 300 / 4 lb = 75 bpm; Ventricular rate = 300 / 10 lb = 30 bpm (wide QRS 0.14 s ventricular escape). Regular P–P + Regular R–R + random PR = Third-Degree (Complete) AV Block (TOTAL AV DISSOCIATION — TOP PRIORITY EMERGENCY!).' },
        { step: '3. Strip 3 (Mobitz I)', guidance: 'Progressive PR lengthening (0.16->0.22->0.28 s) followed by dropped QRS and reset = Second-Degree AV Block Type I (Mobitz I / Wenckebach). Unlike Mobitz II (strictly CONSTANT PR before abrupt drops), Wenckebach usually has narrow QRS and lower arrest risk.' },
      ],
      sampleOutline: [
        'Strip 1 Analysis: Irregularly irregular narrow QRS complexes (0.08 s) with absent P waves and a chaotic fibrillatory baseline identify Atrial Fibrillation. Because the R–R interval is irregular, apply the 6-second strip method (30 large boxes = 6 s): 11 R waves × 10 = 110 bpm (A-Fib with rapid ventricular response), carrying reduced cardiac output from lost atrial kick and heightened thromboembolic stroke risk.',
        'Strip 2 Analysis: Using 300 / large boxes for regular intervals gives an independent atrial rate of 300 / 4 = 75 bpm and a slow ventricular escape rate of 300 / 10 = 30 bpm with wide QRS complexes (0.14 s). Regular P–P intervals, regular independent R–R intervals, and totally random PR intervals confirm Third-Degree (Complete) AV Block—NOT Wenckebach, which has irregular R–R spacing and predictable PR lengthening.',
        'Strip 3 & Triage Priority: Progressive PR lengthening (0.16 s -> 0.22 s -> 0.28 s) terminating in a dropped QRS defines Second-Degree AV Block Type I (Wenckebach), contrasting with Mobitz Type II where conducted PR intervals stay strictly constant. Escalation priority: Strip 2 (Complete Heart Block at 30 bpm) is the highest immediate emergency requiring instant bedside assessment and clinician/pacing alert, followed by prompt reporting of Strips 1 and 3.',
      ],
      commonPitfalls: [
        'Attempting to calculate Atrial Fibrillation ventricular rate with 1500/small boxes instead of the 6-second × 10 rule.',
        'Misclassifying Third-Degree Complete AV Block as Mobitz I simply because PR measurements vary.',
      ],
      successCriteria: [
        'Strip 1 is identified as Atrial Fibrillation at 110 bpm via 6-second × 10 method.',
        'Strip 2 atrial rate (75 bpm), ventricular rate (30 bpm), and Third-Degree AV Block dissociation are exact.',
        'Strip 3 (Mobitz I Wenckebach) vs. Mobitz II distinction and top triage priority for Strip 2 are accurate.',
      ],
    },
    {
      id: 'cet-ws-04-stemi-pacemaker-emergency',
      title: 'Workshop 4: Acute Inferior/RV STEMI Localization, Pacemaker Malfunction & Hyperkalemia Emergency',
      chapterId: 'cet-ch-04',
      unitId: NHA_CET_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'In an emergency department telemetry bay, you simultaneously review three urgent patient tracings: (1) A 64-year-old diaphoretic man with crushing substernal chest pain displays 3 mm ST-segment elevation in Leads II, III, and aVF with reciprocal ST depression in Leads I and aVL; (2) A pacemaker patient shows sharp vertical pacing spikes at 68/min, yet half of the spikes are followed by flat baseline with NO QRS complexes while the patient reports lightheadedness; and (3) A missed-dialysis patient displays tall, narrow, tented peaked T waves across V2–V5 with a widened QRS of 0.16 s. Draft an immediate CET clinical escalation, lead-modification, and documentation plan.',
      stimulus: 'Pt 1: 3 mm ST elev II/III/aVF + ST depr I/aVL | Pt 2: Pacer spikes 68/min, 50% NO following QRS | Pt 3: Dialysis missed, peaked T waves V2–V5, QRS 0.16 s.',
      taskParts: [
        'Localize Pt 1’s acute STEMI territory and culprit artery, specify the high-yield modified lead to prepare if ordered (V4R), and state mandatory bedside safety actions.',
        'Identify Pt 2’s exact pacemaker malfunction (contrasting it with Failure to Pace and Failure to Sense) and state immediate CET actions.',
        'Identify Pt 3’s critical electrolyte pattern (contrasting it with Hypokalemia), explain the impending lethal progression, and detail objective STAT escalation documentation.',
      ],
      planningFrame: [
        { step: '1. Inferior STEMI', guidance: 'II, III, aVF ST elevation + reciprocal ST depression I/aVL = Acute INFERIOR STEMI (Right Coronary Artery, RCA!). Prepare right-sided V4R (5th ICS right MCL) if provider orders RV MI check. NEVER leave patient unattended—call provider STAT!' },
        { step: '2. Pacer Capture', guidance: 'Pacing spikes PRESENT at 68/min, NO QRS depolarization after spikes = FAILURE TO CAPTURE (vs. Failure to Pace = no spikes; Failure to Sense = spikes on native beats). Keep patient seated/supine, notify physician/nurse STAT!' },
        { step: '3. Hyperkalemia', guidance: 'Missed dialysis + tall narrow tented peaked T waves + wide QRS 0.16 s = SEVERE HYPERKALEMIA (vs. Hypokalemia = flat T + prominent U waves). Risk of rapid sine-wave -> V-Fib/asystole! Stay/escalate STAT; log time, symptoms, vitals, and clinician notified!' },
      ],
      sampleOutline: [
        'Patient 1 (Inferior STEMI): 3 mm ST-segment elevation in contiguous leads II, III, and aVF with reciprocal ST depression in I and aVL localizes an acute Inferior Wall STEMI most often caused by Right Coronary Artery (RCA) occlusion. Never leave the diaphoretic patient unattended—flag the tracing STAT to the emergency physician immediately, keep leads attached, and stand ready to acquire right-sided V4R (5th ICS right midclavicular line) to screen for right ventricular involvement.',
        'Patient 2 (Pacemaker Malfunction): Sharp pacing spikes occurring on schedule without subsequent ventricular QRS depolarization confirm Failure to Capture (distinct from Failure to Pace where no spikes appear, and Failure to Sense where spikes fire onto native beats/T waves). Because the patient is symptomatic with lightheadedness, ensure safety in a recumbent position, maintain continuous rhythm monitoring, and alert the clinician immediately.',
        'Patient 3 (Hyperkalemia & Escalation): Tall, narrow, tented peaked T waves progressing to a 0.16 s wide QRS in a missed-dialysis patient signal life-threatening Hyperkalemia (the mirror opposite of Hypokalemia flat T waves and prominent U waves) that can rapidly deteriorate into a lethal sine-wave arrest. Alert the physician STAT without interpreting diagnoses to the patient, and document exact timestamp, vital signs, observed symptoms, and the name of the licensed clinician notified.',
      ],
      commonPitfalls: [
        'Assigning Leads II, III, and aVF to the anterior wall (LAD) instead of the inferior wall (RCA), or walking away from the STEMI patient.',
        'Mislabeling Patient 2 as Failure to Pace when spikes are clearly visible, or confusing Hyperkalemia peaked T waves with Hypokalemia U waves.',
      ],
      successCriteria: [
        'Inferior wall (II, III, aVF), RCA culprit, reciprocal I/aVL, and right-sided V4R modification are exact.',
        'Failure to Capture is distinguished accurately from Failure to Pace and Failure to Sense.',
        'Severe Hyperkalemia progression, Hypokalemia contrast, never-leave-patient rule, and objective STAT documentation are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cet-fc-01', unitId: NHA_CET_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Which valves close to generate the S1 ("lub") and S2 ("dub") heart sounds?', back: 'S1 ("lub") results from closure of the atrioventricular valves (tricuspid and mitral) at ventricular systole; S2 ("dub") results from closure of the semilunar valves (aortic and pulmonic) at diastole.' },
    { id: 'cet-fc-02', unitId: NHA_CET_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the intrinsic firing rates of the SA node, AV junction, and Purkinje fibers.', back: 'The SA node fires intrinsically at 60–100 bpm (primary pacemaker), the AV junction fires at 40–60 bpm (secondary backup), and ventricular Purkinje fibers fire at 20–40 bpm (tertiary escape).' },
    { id: 'cet-fc-03', unitId: NHA_CET_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What are the mandatory patient identification, consent, and CET scope-of-practice rules?', back: 'Verify at least two unique identifiers (full legal name + DOB/MRN, never room number); resting EKG uses implied consent while stress testing requires written informed consent; CETs never diagnose to patients.' },
    { id: 'cet-fc-04', unitId: NHA_CET_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How should you modify supine positioning for dyspnea/orthopnea versus late-stage pregnancy?', back: 'Elevate the head of the bed 30°–45° into Semi-Fowler position for dyspnea or orthopnea, and apply a slight left lateral tilt (wedge under right hip) during late pregnancy to relieve IVC compression.' },
    { id: 'cet-fc-05', unitId: NHA_CET_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give exact standard EKG speed, gain, small/large box time, and calibration pulse dimensions.', back: 'Standard speed is 25 mm/s (1 small box = 0.04 s, 1 large box = 0.20 s) and standard gain is 10 mm/mV (1 small box = 0.1 mV), producing a rectangular calibration mark 10 mm tall by 5 mm wide.' },
    { id: 'cet-fc-06', unitId: NHA_CET_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List exact anatomical landmarks for precordial electrodes V1 through V6.', back: 'V1: 4th ICS right sternal border; V2: 4th ICS left sternal border; V3: midway between V2 and V4; V4: 5th ICS left midclavicular line; V5: 5th ICS anterior axillary line; V6: 5th ICS midaxillary line.' },
    { id: 'cet-fc-07', unitId: NHA_CET_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you distinguish an accidental RA/LA limb lead reversal from congenital dextrocardia?', back: 'Both show negative Lead I and positive aVR, but RA/LA lead swap preserves normal R-wave growth across V1–V6 whereas dextrocardia loses V1–V6 R-wave progression and requires V1R–V6R.' },
    { id: 'cet-fc-08', unitId: NHA_CET_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast visual appearance and primary fixes for somatic tremor, wandering baseline, and 60-Hz AC.', back: 'Somatic tremor shows irregular jagged spikes (warm/relax patient); wandering baseline shows slow rolling drift (re-prep skin/fresh pads); 60-Hz AC shows uniform thick fuzz (unplug/separate power cords).' },
    { id: 'cet-fc-09', unitId: NHA_CET_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the essential home-care instructions for a patient wearing a 24–48 hour Holter monitor.', back: 'Keep the unit dry (no showering, bathing, or swimming), perform normal daily routines, log exact activity/medication/symptom times in the diary, press the event button on symptoms, and avoid magnets.' },
    { id: 'cet-fc-10', unitId: NHA_CET_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give the Bruce target heart-rate formula and four absolute exercise stress test stop criteria.', back: 'Target HR = (220 − Age) × 0.85; stop immediately for ST elevation >=1 mm, systolic BP drop >10 mmHg with ischemia, sustained VT, moderate-to-severe angina, cyanosis/ataxia, or patient request.' },
    { id: 'cet-fc-11', unitId: NHA_CET_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State normal adult PR interval and QRS complex durations in seconds and small boxes.', back: 'Normal PR interval measures 0.12–0.20 seconds (3 to 5 small boxes) from P-wave onset to QRS onset; normal QRS complex duration measures 0.06–0.10 seconds (1.5 to 2.5 small boxes).' },
    { id: 'cet-fc-12', unitId: NHA_CET_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Which heart-rate calculation method applies to regular versus irregular rhythm strips?', back: 'For strictly regular strips use 1500 / small boxes (most precise) or 300 / large boxes; for irregular strips like Atrial Fibrillation always count full R waves in a 6-second strip (30 large boxes) × 10.' },
    { id: 'cet-fc-13', unitId: NHA_CET_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Atrial Flutter, Atrial Fibrillation, and Multifocal Atrial Tachycardia (MAT).', back: 'Atrial Flutter shows uniform sawtooth waves (250–350 bpm); Atrial Fibrillation has zero P waves with chaotic baseline and irregularly irregular R–R; MAT exceeds 100 bpm with >=3 distinct P-wave shapes.' },
    { id: 'cet-fc-14', unitId: NHA_CET_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do P waves appear in Junctional rhythms, and what are the three junctional rate tiers?', back: 'Junctional P waves in Lead II are inverted before QRS (PR <0.12 s), buried inside QRS, or inverted after QRS; rates classify as Escape (40–60), Accelerated (60–100), and Junctional Tachycardia (>100 bpm).' },
    { id: 'cet-fc-15', unitId: NHA_CET_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare First-Degree, Mobitz Type I, Mobitz Type II, and Third-Degree AV Heart Blocks.', back: '1st-Degree: constant PR >0.20 s (no drops); Mobitz I: progressive PR lengthening then dropped QRS; Mobitz II: constant PR with abrupt drops; 3rd-Degree: total AV dissociation (independent regular P–P and R–R).' },
    { id: 'cet-fc-16', unitId: NHA_CET_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Ventricular Bigeminy, Couplets, R-on-T Phenomenon, IVR, and AIVR.', back: 'Bigeminy alternates every 2nd beat as a PVC; Couplets are 2 consecutive PVCs; R-on-T hits the vulnerable T downslope risking V-Fib; IVR runs 20–40 bpm and AIVR 40–100 bpm with wide QRS and no P waves.' },
    { id: 'cet-fc-17', unitId: NHA_CET_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Separate shockable versus non-shockable lethal arrest rhythms and state the Asystole rule.', back: 'Ventricular Fibrillation and Pulseless Ventricular Tachycardia (including Torsades) are shockable; Asystole and PEA are non-shockable—always check pulse/wires and confirm Asystole in at least two leads.' },
    { id: 'cet-fc-18', unitId: NHA_CET_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Map the 3 I’s of ACS and the four contiguous 12-lead STEMI wall territories with arteries.', back: 'Ischemia = T inv/ST depr; Injury = ST elev; Infarction = pathologic Q. Walls: Inferior II/III/aVF (RCA); Septal V1–V2 & Anterior V3–V4 (LAD); Lateral I/aVL/V5–V6 (LCX).' },
    { id: 'cet-fc-19', unitId: NHA_CET_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Pacemaker Failure to Pace, Failure to Capture, and Failure to Sense.', back: 'Failure to Pace shows missing spikes when native rate drops; Failure to Capture shows spikes with no following P/QRS depolarization; Failure to Sense (undersensing) fires spikes onto native QRS/T waves.' },
    { id: 'cet-fc-20', unitId: NHA_CET_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Hyperkalemia, Hypokalemia, and Digoxin therapeutic EKG waveform signatures.', back: 'Hyperkalemia produces tall narrow peaked T waves and widened QRS (risking sine wave); Hypokalemia flattens T waves and adds prominent U waves; therapeutic Digoxin causes scooped ST-segment sagging.' },
  ];

  const memoryAids = [
    {
      id: 'cet-aid-01',
      unitId: NHA_CET_UNITS[0].id,
      title: 'D1 Memory Anchor: "60-40-20 Conduction · Dry-Clip Prep · 25/10 Standard Box"',
      content: 'Intrinsic Rates drop by 20s: SA 60–100 -> AV 40–60 -> Purkinje 20–40. S1 = AV valves (Tricuspid/Mitral) shut; S2 = Semilunar (Aortic/Pulmonic) shut. Prep = 70% Alcohol -> Dry -> Gauze -> Clip (Never Shave!). Standard Grid = 25 mm/s (0.04/0.20 s) & 10 mm/mV (10×5 mm pulse).',
    },
    {
      id: 'cet-aid-02',
      unitId: NHA_CET_UNITS[1].id,
      title: 'D2 Memory Anchor: "Smoke Over Fire · 4th/5th V1–V6 · Jagged/Drift/Fuzz · 220-Age×85%"',
      content: '5-Lead Colors: White on Right, Smoke (Black) over Fire (Red) on Left, Snow (White) over Grass (Green) on Right, Chocolate (Brown) Center. V1–V2 = 4th ICS; V4–V6 = 5th ICS horizontal (V3 mid V2–V4). Somatic = Jagged, Wandering = Drift, 60-Hz AC = Uniform Fuzz. Stress Target = (220 − Age) × 0.85.',
    },
    {
      id: 'cet-aid-03',
      unitId: NHA_CET_UNITS[2].id,
      title: 'D3 Memory Anchor: "PR 3-5 / QRS 1.5-2.5 · Sawtooth vs No-P · AV Block 4-Line Poem"',
      content: 'Normal: PR 0.12–0.20 s (3–5 sb), QRS 0.06–0.10 s (1.5–2.5 sb). Regular Rate = 1500/sb; Irregular = 6s × 10. Flutter = Sawtooth 250–350; A-Fib = No P + Irregularly Irregular. AV Blocks: Constant PR >0.20 = 1st; Longer-Drop = Mobitz I; Constant-Drop = Mobitz II; Independent Regular P & R = 3rd Degree!',
    },
    {
      id: 'cet-aid-04',
      unitId: NHA_CET_UNITS[3].id,
      title: 'D4 Memory Anchor: "I See All Leads (ACS) · High K+ Peaked / Low K+ U · Pace/Capture/Sense"',
      content: 'STEMI Walls ("I See All Leads"): Inferior II/III/aVF (RCA), Septal V1–V2 & Anterior V3–V4 (LAD), Lateral I/aVL/V5–V6 (LCX). Shock V-Fib/pVT only; Confirm Asystole in 2 Leads. High K+ = Tented Peaked T + Wide QRS; Low K+ = Flat T + U Wave. Pacers: No Spike (Pace), Spike No QRS (Capture), Spike on Beat (Sense).',
    },
  ];

  const topicDiagnosticRoutes = NHA_CET_TOPICS.map((t) => {
    const unit = NHA_CET_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cet-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = NHA_CET_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cet-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted NHA CET items.`,
    };
  });

  const spacedReviewPlans = NHA_CET_UNITS.map((u, idx) => ({
    id: `cet-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = NHA_CET_UNITS.map((u, idx) => ({
    id: `cet-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cet-diag-0${idx + 1}-${['conduction-calibration', 'leads-artifacts-stress', 'intervals-supraventricular-avb', 'lethal-acs-pacers-electrolytes'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cet-ladder-foundation',
      title: 'Ladder 1: Cardiac Anatomy, Skin Prep, 12-Lead Landmarks & Normal Intervals (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cet-ladder-applied',
      title: 'Ladder 2: Artifacts, Holter/Stress Math, Supraventricular & AV Block Strips (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cet-ladder-mastery',
      title: 'Ladder 3: Lethal Arrhythmias, STEMI Territories, Pacemakers & Toxicity Escalation (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of NHA_CET_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 22, fIdx * 22 + 22));
    }
    return {
      id: `cet-form-${fIdx + 1}`,
      title: `NHA CET (Certified EKG Technician) Timed Form ${fIdx + 1} (88 Items · 120 Min)`,
      timeLimitMinutes: 120,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildNhaCetStudyLayers };
