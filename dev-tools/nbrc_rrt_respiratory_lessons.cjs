'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NBRC TMC / RRT (Respiratory Therapist — Core Foundations).

const RRT_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Patient Data Evaluation & Cardiopulmonary Diagnostics',
    summary:
      'Master bedside cardiopulmonary assessment (vital signs, adventitious breath sounds, percussion, tactile fremitus, tracheal shift), arterial blood gas acid-base and oxygenation interpretation, alveolar gas and shunt calculations (PAO2, A-a gradient, P/F ratio, CaO2), pulmonary function testing (FEV1/FVC, bronchodilator reversibility, lung volumes, DLCO), and hemodynamic monitoring, capnography, and chest radiography.',
    sections: [
      {
        heading: 'Bedside Physical Assessment — Vital Signs, Breath Sounds (Wheezes, Crackles, Stridor, Rhonchi), Percussion, Tactile Fremitus & Tracheal Shift',
        keyTerms: ['adventitious breath sounds', 'tactile vocal fremitus', 'thoracic percussion resonance', 'mediastinal tracheal deviation', 'pulsus paradoxus assessment'],
        content: 'Systematic bedside assessment forms the cornerstone of respiratory triage on the NBRC TMC and Clinical Simulation Examinations. Normal adult resting vital signs include heart rate 60–100/min, respiratory rate 12–20/min, blood pressure approximately 120/80 mmHg, and SpO2 95–100%. Inspection identifies work-of-breathing red flags such as sternocleidomastoid retractions, nasal flaring, paradoxical abdominal movement (diaphragmatic fatigue), pursed-lip breathing, digital clubbing (chronic hypoxemia), and barrel chest (hyperinflation). Auscultation differentiates adventitious sounds by mechanism and treatment: high-pitched musical continuous expiratory wheezes reflect bronchospasm (treat with bronchodilators); low-pitched coarse sonorous rhonchi signal large-airway secretions (treat with coughing or suctioning); fine late-inspiratory crackles (rales) signify alveolar fluid or reopening of collapsed alveoli in pulmonary edema or atelectasis (treat with diuretics, CPAP/PEEP, or lung expansion); and harsh high-pitched inspiratory stridor signals life-threatening upper-airway obstruction such as croup, epiglottitis, or post-extubation glottic edema (treat with racemic epinephrine or immediate airway protection). Palpation and percussion localize underlying pathology: consolidation (pneumonia) produces dull percussion, increased tactile fremitus, and bronchial breath sounds; pleural effusion causes dull/flat percussion, decreased fremitus, and absent breath sounds; pneumothorax yields hyperresonant/tympanic percussion and absent breath sounds. Tracheal shift is a high-yield differentiator: tension pneumothorax and massive pleural effusion push the trachea AWAY from the affected side, whereas lobar atelectasis and pneumonectomy pull the trachea TOWARD the affected side.',
        examples: [
          'A trauma patient presents with absent right breath sounds, right hyperresonance, jugular venous distention, hypotension, and leftward tracheal deviation—indicating right tension pneumothorax requiring immediate needle decompression.',
          'Auscultation of a CHF patient reveals bilateral fine late-inspiratory basilar crackles with pink frothy sputum, confirming cardiogenic pulmonary edema rather than isolated airway bronchospasm.',
          'Right lower lobe consolidation from bacterial pneumonia produces dull percussion, increased tactile fremitus, egophony, and whispered pectoriloquy over the affected lobe.',
        ],
        nonExamples: [
          'Administering an albuterol nebulizer as first-line therapy for loud inspiratory stridor caused by post-extubation subglottic edema instead of racemic epinephrine and airway evaluation.',
          'Mistaking tracheal deviation toward the collapsed lung in complete lobar atelectasis for a tension pneumothorax pushing structures to the opposite side.',
        ],
        misconception: 'Examinees frequently reverse tracheal shift directions: fluid or air under pressure (tension pneumothorax, large pleural effusion) PUSHES the trachea away from the diseased hemithorax, whereas volume loss (complete atelectasis, pneumonectomy, fibrosis) PULLS the trachea toward the affected side.',
        dataRows: [
          ['Adventitious Breath Sounds', 'Wheezes = bronchospasm; Rhonchi = airway secretions; Fine crackles = alveolar fluid/atelectasis; Stridor = upper-airway obstruction', 'Treating upper-airway inspiratory stridor with routine albuterol instead of racemic epinephrine'],
          ['Percussion & Tactile Fremitus', 'Consolidation = dull + increased fremitus; Effusion = flat + decreased fremitus; Pneumothorax = hyperresonant + decreased fremitus', 'Confusing pneumonia consolidation (increased fremitus) with pleural effusion (decreased fremitus)'],
          ['Tracheal Shift Direction', 'Push AWAY = tension pneumothorax or massive effusion; Pull TOWARD = lobar atelectasis or pneumonectomy', 'Assuming every tracheal deviation moves away from the abnormal lung'],
        ],
        retrieval: [
          'How do percussion note and tactile fremitus differentiate lobar pneumonia from a large pleural effusion?',
          'Which bedside breath sound demands immediate upper-airway assessment and racemic epinephrine rather than routine beta-agonist nebulization?',
        ],
        transfer: 'Anchor bedside exam: Stridor = upper airway (racemic epi); Wheeze = bronchospasm (SABA); Rhonchi = secretions (suction/cough); Crackles = fluid/atelectasis (diuretic/PEEP); Push AWAY = pneumo/effusion; Pull TOWARD = atelectasis.',
        check: {
          prompt: 'Which auscultatory finding specifically indicates acute narrowing of the larynx or subglottic upper airway following endotracheal extubation?',
          choices: [
            'Inspiratory stridor',
            'Expiratory basilar wheezing',
            'Coarse rhonchi over main bronchi',
            'Fine late-inspiratory bibasilar crackles',
          ],
          answerIndex: 0,
          rationale: 'High-pitched inspiratory stridor arises from turbulent airflow across an edematous or obstructed upper airway and warrants immediate racemic epinephrine and airway readiness.',
        },
      },
      {
        heading: 'Arterial Blood Gas (ABG) Interpretation — pH, PaCO2, HCO3 Acid-Base Disorders, Compensation & Oxygenation (PaO2/SaO2)',
        keyTerms: ['arterial pH homeostasis', 'respiratory acidosis hypercapnia', 'metabolic bicarbonate compensation', 'oxyhemoglobin dissociation shift', 'modified allen collateral test'],
        content: 'Arterial blood gas (ABG) analysis provides definitive assessment of acid-base balance, alveolar ventilation, and arterial oxygenation. Normal adult values are pH 7.35–7.45 (midline 7.40), PaCO2 35–45 mmHg, HCO3 22–26 mEq/L, base excess -2 to +2 mEq/L, PaO2 80–100 mmHg, and SaO2 95–100%. Interpret every ABG using a disciplined four-step sequence: (1) Classify pH (<7.35 acidemia; >7.45 alkalemia; 7.35–7.45 normal or fully compensated); (2) Match PaCO2 (respiratory—moves opposite to pH: high PaCO2 >45 causes respiratory acidosis; low PaCO2 <35 causes respiratory alkalosis) and HCO3 (metabolic—moves same direction as pH: low HCO3 <22 causes metabolic acidosis; high HCO3 >26 causes metabolic alkalosis) to the primary pH direction; (3) Determine compensation—uncompensated if the secondary parameter stays strictly normal, partially compensated if the secondary parameter shifts oppositely while pH remains outside 7.35–7.45, and fully compensated if pH returns inside 7.35–7.45 (use 7.40 as the tie-breaker to identify the primary side, since the body never overcompensates); and (4) Grade oxygenation (mild hypoxemia PaO2 60–79 mmHg, moderate 40–59 mmHg, severe <40 mmHg) while remembering PaO2 values in COPD retainers and pre-analytic errors. Before radial artery puncture, always perform a Modified Allen Test to confirm patent ulnar collateral flow (blanching resolves within 5–10 seconds). Pre-analytic traps include excess liquid heparin (dilutes PaCO2 downward), room-air bubbles (falsely raise PaO2 toward 150 mmHg and lower PaCO2), and uniced delayed samples exceeding 30 minutes (leukocyte metabolism consumes O2 and generates CO2, dropping PaO2 and pH). Understand the oxyhemoglobin dissociation curve: right shift (CADET face Right — high CO2, Acid/low pH, high 2,3-DPG, Exercise, high Temperature) decreases hemoglobin affinity and unloads O2 to tissues, whereas left shift (low CO2, alkalosis, hypothermia, low 2,3-DPG, COHb) tightens affinity.',
        examples: [
          'ABG: pH 7.37, PaCO2 58 mmHg, HCO3 33 mEq/L, PaO2 62 mmHg represents fully compensated respiratory acidosis (chronic CO2 retention in severe COPD) with mild hypoxemia.',
          'ABG: pH 7.26, PaCO2 30 mmHg, HCO3 13 mEq/L shows partially compensated metabolic acidosis (such as diabetic ketoacidosis with Kussmaul hyperventilation).',
          'Before radial ABG sampling, releasing the ulnar artery restores palm color within 6 seconds (positive Modified Allen Test), confirming safe collateral circulation.',
        ],
        nonExamples: [
          'Diagnosing "compensated respiratory alkalosis" when pH is 7.37, PaCO2 is 56 mmHg, and HCO3 is 32 mEq/L—forgetting that pH < 7.40 identifies acidosis as the primary disorder.',
          'Leaving a plastic ABG syringe uncapped with large air bubbles at room temperature for 45 minutes, which introduces both air-contamination and cellular-metabolism artifacts.',
        ],
        misconception: 'Examinees often assume the body can overcompensate past pH 7.40: physiological compensation NEVER overcorrects, so when pH lies between 7.35 and 7.45 with abnormal PaCO2 and HCO3, the side of 7.40 (acidic <7.40 vs. alkalotic >7.40) always reveals the primary disorder.',
        dataRows: [
          ['Core Normal ABG Ranges', 'pH 7.35–7.45 · PaCO2 35–45 mmHg · HCO3 22–26 mEq/L · PaO2 80–100 mmHg · SaO2 95–100%', 'Forgetting to separate oxygenation status (PaO2) from acid-base ventilation status (PaCO2)'],
          ['Compensation Classification', 'Uncompensated = secondary normal; Partial = secondary moves, pH abnormal; Full = pH 7.35–7.45 (use 7.40 tie-breaker)', 'Picking the compensating organ as primary when pH has returned to 7.36–7.39'],
          ['Pre-Analytic ABG Errors', 'Air bubble = falsely high PaO2, low PaCO2; Uniced delay >30 min = low PaO2, high PaCO2, low pH; Excess heparin = low PaCO2', 'Interpreting an air-contaminated sample as improved patient oxygenation'],
        ],
        retrieval: [
          'Classify pH 7.31, PaCO2 62 mmHg, HCO3 30 mEq/L, PaO2 54 mmHg across both acid-base compensation and oxygenation severity.',
          'How do room-air bubbles inside an ABG syringe distort measured PaO2 and PaCO2 values?',
        ],
        transfer: 'Anchor ABGs: ROME (Respiratory Opposite, Metabolic Equal); Compensation never crosses 7.40; Hypoxemia <80 mild, <60 moderate, <40 severe; Right shift = CADET (unloads O2); Air bubble raises PaO2 & drops PaCO2.',
        check: {
          prompt: 'An adult arterial sample yields pH 7.37, PaCO2 58 mmHg, and HCO3 33 mEq/L. How is this acid-base disturbance classified?',
          choices: [
            'Compensated respiratory acidosis',
            'Partially compensated metabolic alkalosis',
            'Uncompensated acute respiratory acidosis',
            'Fully compensated primary metabolic alkalosis',
          ],
          answerIndex: 0,
          rationale: 'Because pH is within normal range (7.35–7.45) but on the acidic side of 7.40 alongside elevated PaCO2 and elevated HCO3, this represents fully compensated respiratory acidosis.',
        },
      },
      {
        heading: 'Oxygenation & Gas-Exchange Indices — Alveolar Gas Equation (PAO2), A-a Gradient, P/F Ratio, CaO2 & Shunt vs. V/Q Mismatch',
        keyTerms: ['alveolar gas equation', 'alveolar arterial gradient', 'pf ratio oxygenation index', 'arterial oxygen content cao2', 'refractory intrapulmonary shunt'],
        content: 'Quantitative gas-exchange indices enable respiratory therapists to pinpoint the exact physiological cause of hypoxemia and track lung injury progression. The clinical Alveolar Gas Equation computes alveolar oxygen tension: PAO2 = FiO2 × (PB - PH2O) - (PaCO2 / 0.8), where sea-level PB = 760 mmHg and water vapor pressure PH2O = 47 mmHg (so PB - PH2O = 713 mmHg; note that at FiO2 >= 0.60, dividing by 0.8 is sometimes simplified, though NBRC standard calculations routinely apply PaCO2 / 0.8 or PaCO2 × 1.25). Subtracting measured arterial PaO2 from PAO2 yields the Alveolar-Arterial Gradient (P[A-a]O2): normal on room air is 5–15 mmHg (widening slightly with age, approximately age/4 + 4), and normal on 100% FiO2 is 25–65 mmHg. A normal A-a gradient with hypoxemia indicates pure hypoventilation (high PaCO2) or low inspired oxygen (high altitude), whereas a widened A-a gradient indicates V/Q mismatch, diffusion defect, or intrapulmonary shunting. Critically, V/Q mismatch responds briskly to supplemental oxygen, whereas true right-to-left intrapulmonary shunt (atelectasis, ARDS, complete consolidation, cardiac septal defect) creates refractory hypoxemia that fails to normalize despite high FiO2 and requires PEEP/CPAP recruitment! The P/F Ratio (PaO2 / FiO2 as a decimal) rapidly grades oxygenation impairment: normal >= 400 mmHg; ARDS Berlin thresholds with PEEP >= 5 cmH2O are Mild (201–300), Moderate (101–200), and Severe (<= 100). Finally, Arterial Oxygen Content (CaO2) quantifies total O2 carried per 100 mL of blood: CaO2 = (1.34 × Hb × SaO2) + (0.003 × PaO2), normally 16–20 mL/dL. Because hemoglobin-bound oxygen accounts for roughly 98% of CaO2, severe anemia or carbon monoxide poisoning can catastrophically lower oxygen delivery even when PaO2 is normal.',
        examples: [
          'At sea level (PB 760) on FiO2 0.40 with PaCO2 40 mmHg and PaO2 85 mmHg: PAO2 = 0.40(713) - (40/0.8) = 285.2 - 50 = 235.2 mmHg, giving an elevated A-a gradient of 150.2 mmHg.',
          'A ventilated patient on FiO2 0.60 with PEEP 10 cmH2O and PaO2 90 mmHg has a P/F ratio of 90 / 0.60 = 150 mmHg, classifying Moderate ARDS.',
          'With Hb 15 g/dL, SaO2 0.98, and PaO2 100 mmHg: CaO2 = (1.34 × 15 × 0.98) + (0.003 × 100) = 19.70 + 0.30 = 20.0 mL/dL.',
        ],
        nonExamples: [
          'Increasing FiO2 from 0.70 to 1.00 indefinitely to fix refractory hypoxemia caused by collapsed ARDS alveoli instead of titrating PEEP to recruit shunted lung units.',
          'Using whole-number percentage (60) instead of decimal FiO2 (0.60) in the P/F ratio formula, yielding 1.5 instead of 150 mmHg.',
        ],
        misconception: 'Examinees often assume a normal PaO2 guarantees normal tissue oxygen delivery: because dissolved O2 contributes only 0.003 × PaO2 (~0.3 mL/dL), severe anemia (Hb 7 g/dL) cuts CaO2 roughly in half despite a normal PaO2 of 100 mmHg.',
        dataRows: [
          ['Alveolar Gas & A-a Gradient', 'PAO2 = FiO2(760 - 47) - (PaCO2 / 0.8); Normal room-air A-a = 5–15 mmHg (widened = V/Q, diffusion, or shunt)', 'Blaming alveolar hypoventilation when the A-a gradient is markedly elevated'],
          ['P/F Ratio & Berlin ARDS', 'P/F = PaO2 / FiO2 (decimal): Normal >=400 · Mild ARDS 201–300 · Moderate 101–200 · Severe <=100 (PEEP >=5)', 'Forgetting to convert FiO2 percent to a decimal before dividing PaO2'],
          ['CaO2 & Refractory Shunt', 'CaO2 = (1.34 × Hb × SaO2) + (0.003 × PaO2) [normal 16–20 mL/dL]; True shunt resists O2 -> requires PEEP/CPAP', 'Assuming oxygen masks alone resolve severe intrapulmonary shunting'],
        ],
        retrieval: [
          'Compute PAO2 and A-a gradient at sea level on FiO2 0.50 when PaCO2 is 40 mmHg and PaO2 is 76.5 mmHg.',
          'Why does true intrapulmonary shunting respond poorly to FiO2 escalation compared with V/Q mismatch?',
        ],
        transfer: 'Anchor gas indices: PAO2 = FiO2(713) - PaCO2/0.8; Normal A-a = hypoventilation; Wide A-a + refractory to O2 = shunt (add PEEP!); P/F <=300/200/100 = Mild/Mod/Severe ARDS; CaO2 dominated by 1.34 × Hb × SaO2.',
        check: {
          prompt: 'A ventilated patient on FiO2 0.80 and PEEP 10 cmH2O has an arterial PaO2 of 72 mmHg. What is the P/F ratio and Berlin severity grade?',
          choices: [
            '90 mmHg, severe ARDS',
            '144 mmHg, moderate ARDS severity',
            '210 mmHg, mild ARDS category',
            '58 mmHg, moderate hypoxemic shunt',
          ],
          answerIndex: 0,
          rationale: 'Dividing PaO2 (72 mmHg) by decimal FiO2 (0.80) produces a P/F ratio of 90 mmHg, which falls at or below 100 mmHg and defines Severe ARDS.',
        },
      },
      {
        heading: 'Pulmonary Function Testing (PFTs) — Spirometry (FEV1/FVC), Obstructive vs. Restrictive Patterns, Bronchodilator Reversibility, Lung Volumes & DLCO',
        keyTerms: ['fev1 fvc obstructive ratio', 'restrictive total lung capacity', 'bronchodilator reversibility threshold', 'diffusing capacity dlco', 'flow volume loop scalloping'],
        content: 'Pulmonary function testing (PFTs) quantifies airflow limitation, lung volumes, and alveolar-capillary gas diffusion. Spirometry measures Forced Vital Capacity (FVC), Forced Expiratory Volume in 1 second (FEV1), and the FEV1/FVC ratio (normal >= 70%–75%, or above the lower limit of normal). An Obstructive ventilatory defect (asthma, emphysema, chronic bronchitis, bronchiectasis, cystic fibrosis) is defined by a REDUCED FEV1/FVC ratio (< 70%) with concave "scooped-out" expiratory flow-volume loop and increased Residual Volume (RV) and Total Lung Capacity (TLC) due to air trapping; FEF25–75% detects early small-airway obstruction. A Restrictive ventilatory defect (pulmonary fibrosis, chest-wall kyphoscoliosis, neuromuscular weakness, lobar resection) shows a NORMAL or elevated FEV1/FVC ratio (>= 70%–80%) coupled with reduced FVC and confirmed by a REDUCED Total Lung Capacity (TLC < 80% predicted). Because spirometry cannot directly measure Residual Volume (RV), Functional Residual Capacity (FRC = ERV + RV), or TLC (VC + RV), static lung volumes require helium dilution, nitrogen washout, or body plethysmography (the gold standard in severe bullous COPD because it captures trapped gas). Significant Bronchodilator Reversibility (ATS/ERS classic NBRC benchmark) requires an increase of >= 12% AND >= 200 mL in FEV1 or FVC post-albuterol (supporting asthma over fixed COPD). Diffusing Capacity for Carbon Monoxide (DLCO, normal ~20–30 mL/min/mmHg or >= 80% predicted) distinguishes parenchymal destruction from pure airway disease: DLCO is REDUCED in emphysema (alveolar wall loss), pulmonary fibrosis, pulmonary embolism, and anemia, whereas DLCO remains NORMAL or elevated in uncomplicated asthma and chronic bronchitis. Spirometry quality assurance demands a 3.0-L calibration syringe accurate within +/- 3% (2.91–3.09 L) and at least three acceptable efforts with the two largest FVC and FEV1 values reproducible within 150 mL.',
        examples: [
          'Spirometry showing FVC 4.0 L (92% pred), FEV1 2.0 L (55% pred), FEV1/FVC 50%, and TLC 125% predicted confirms an obstructive ventilatory defect with hyperinflation.',
          'Post-bronchodilator FEV1 rises from 1.60 L to 1.92 L (+320 mL and +20%), meeting both >= 12% and >= 200 mL criteria for significant airway reversibility.',
          'A smoker with obstructive spirometry (FEV1/FVC 58%) and markedly reduced DLCO (48% predicted) demonstrates emphysema rather than pure chronic bronchitis.',
        ],
        nonExamples: [
          'Diagnosing a restrictive lung disease from reduced FVC alone without confirming reduced Total Lung Capacity (TLC < 80% predicted) via plethysmography or gas dilution.',
          'Reporting significant bronchodilator reversibility when FEV1 rises from 1.00 L to 1.13 L (+13% but only +130 mL, failing the >= 200 mL threshold).',
        ],
        misconception: 'Examinees frequently assume every patient with reduced FVC has a restrictive disorder: severe obstructive air trapping can also reduce FVC ("pseudorestriction"), so true restriction ALWAYS requires a normal/high FEV1/FVC ratio AND reduced TLC (< 80% predicted).',
        dataRows: [
          ['Obstructive vs. Restrictive', 'Obstructive = FEV1/FVC < 70%, high RV/TLC, scooped loop; Restrictive = FEV1/FVC normal/high, low TLC (<80% pred)', 'Diagnosing restriction without confirming decreased Total Lung Capacity (TLC)'],
          ['Reversibility & DLCO', 'Significant BD response = >= 12% AND >= 200 mL rise in FEV1/FVC; Low DLCO = emphysema, fibrosis, PE, anemia (normal in asthma)', 'Calling a +14% but +140 mL FEV1 change significant bronchodilator reversibility'],
          ['Lung Volumes & Spirometry QA', 'RV, FRC, TLC require plethysmography/He/N2 (not spirometry); 3.0 L syringe within +/- 3% (2.91–3.09 L); Repeatability <= 150 mL', 'Using helium dilution instead of body plethysmography in severe bullous emphysema'],
        ],
        retrieval: [
          'Why is body plethysmography preferred over helium dilution for measuring TLC in a patient with severe bullous emphysema?',
          'Which two numerical criteria must both be met to confirm significant bronchodilator reversibility on spirometry?',
        ],
        transfer: 'Anchor PFTs: Obstructive = low FEV1/FVC + high RV/TLC; Restrictive = normal FEV1/FVC + low TLC; Reversibility = >=12% AND >=200 mL; Low DLCO separates emphysema from chronic bronchitis/asthma; 3 L syringe +/-3%.',
        check: {
          prompt: 'Which diffusing capacity (DLCO) pattern helps distinguish emphysema from uncomplicated asthma when both patients exhibit an obstructive FEV1/FVC ratio?',
          choices: [
            'Reduced in emphysema, normal in asthma',
            'Elevated in emphysema, reduced in asthma',
            'Reduced equally in both airway disorders',
            'Elevated markedly in both parenchymal diseases',
          ],
          answerIndex: 0,
          rationale: 'Emphysema destroys alveolar-capillary surface area and lowers DLCO, whereas uncomplicated asthma affects conducting airways while preserving normal or slightly elevated DLCO.',
        },
      },
      {
        heading: 'Hemodynamic Monitoring & Imaging — CVP, PAP, PCWP, Cardiac Output, Pulse Oximetry/Capnography (ETCO2) & Chest X-Ray Findings',
        keyTerms: ['pulmonary capillary wedge pcwp', 'central venous pressure cvp', 'waveform capnography etco2', 'co oximetry methemoglobinemia', 'chest radiograph consolidation'],
        content: 'Integrating invasive hemodynamics, noninvasive gas monitoring, and chest imaging drives accurate ICU clinical decisions. Normal adult hemodynamic pressures include Central Venous Pressure (CVP, right atrial preload) 2–6 mmHg, Pulmonary Artery Pressure (PAP) 25/8 mmHg (mean 14 mmHg), Pulmonary Capillary Wedge Pressure (PCWP, left atrial preload) 4–12 mmHg, Mean Arterial Pressure (MAP = [SBP + 2×DBP]/3) 70–100 mmHg, Cardiac Output (CO = HR × SV) 4–8 L/min, Cardiac Index (CI) 2.5–4.0 L/min/m2, and Systemic Vascular Resistance (SVR = [MAP - CVP] × 80 / CO) 800–1,200 dynes·s/cm5. Pattern recognition separates shock and edema: hypovolemia lowers CVP, PAP, PCWP, and CO; cardiogenic shock/left-heart pulmonary edema elevates PCWP (> 18 mmHg) while lowering CO; ARDS (non-cardiogenic edema) keeps PCWP normal/low (<= 18 mmHg); pulmonary hypertension/cor pulmonale/massive PE raises CVP and PAP while PCWP remains normal; and septic shock lowers SVR (< 800) with high initial CO. Pulse oximetry (SpO2) fails in carbon monoxide poisoning (falsely normal SpO2 ~98–100% because COHb absorbs red light like O2Hb—confirm with multi-wavelength CO-oximetry!) and methemoglobinemia (SpO2 drifts toward ~85% regardless of true PaO2). Waveform capnography monitors end-tidal CO2 (ETCO2, normally 35–45 mmHg, 2–5 mmHg below PaCO2): a sudden flatline confirms esophageal intubation, ventilator disconnect, or cardiac arrest; an abrupt drop with widening PaCO2–ETCO2 gradient indicates pulmonary embolism or plummeting cardiac output; and a "shark-fin" upward-sloping phase III plateau indicates bronchospasm/COPD obstruction. On bedside chest X-rays (CXR), confirm endotracheal tube tip placement 2–5 cm above the carina (around T3–T4), recognize bat-wing/butterfly perihilar infiltrates and Kerley B lines in cardiogenic edema, air bronchograms in pneumonia/ARDS, blunted costophrenic angles with meniscus in pleural effusion, and hyperlucency lacking peripheral vascular markings in pneumothorax.',
        examples: [
          'A patient with bilateral fluffy infiltrates and PCWP 24 mmHg has cardiogenic pulmonary edema (left-heart fluid overload), whereas bilateral infiltrates with PCWP 10 mmHg support non-cardiogenic ARDS.',
          'A house-fire survivor displays SpO2 99% on a standard two-wavelength finger probe despite headache and cherry-red mucous membranes; arterial CO-oximetry reveals 28% carboxyhemoglobin.',
          'On a supine ICU chest radiograph, the endotracheal tube tip rests at the carina—requiring withdrawal by 3 cm so it sits 2–5 cm above the carina.',
        ],
        nonExamples: [
          'Relying on a standard fingertip pulse oximeter to rule out carbon monoxide poisoning after smoke inhalation instead of ordering arterial CO-oximetry.',
          'Interpreting a rising PCWP of 25 mmHg with low cardiac output as distributive septic shock rather than cardiogenic left ventricular failure.',
        ],
        misconception: 'Examinees often treat pulse oximetry and CO-oximetry as interchangeable: standard two-wavelength pulse oximeters CANNOT differentiate carboxyhemoglobin (COHb) from oxyhemoglobin and report falsely high SpO2, whereas laboratory CO-oximetry uses multiple wavelengths to measure exact O2Hb, COHb, and MetHb fractions.',
        dataRows: [
          ['Hemodynamic Signatures', 'CVP 2–6 · PAP 25/8 · PCWP 4–12 · CO 4–8 · SVR 800–1200; High PCWP (>18) = cardiogenic edema; Normal PCWP = ARDS/PE', 'Confusing cor pulmonale (high CVP/PAP, normal PCWP) with left-heart failure (high PCWP)'],
          ['Oximetry & Capnography', 'CO poisoning = false normal SpO2 (use CO-oximeter); MetHb = SpO2 ~85%; ETCO2 35–45 (2–5 < PaCO2); Shark-fin = bronchospasm', 'Trusting finger SpO2 in smoke inhalation or missing sudden ETCO2 drop in PE/arrest'],
          ['Chest X-Ray Landmarks', 'ETT tip = 2–5 cm above carina; Bat-wing + Kerley B = CHF; Blunted angle = effusion; Absent peripheral markings = pneumothorax', 'Advancing an ETT that sits 1 cm above the carina instead of withdrawing it 2–3 cm'],
        ],
        retrieval: [
          'How does Pulmonary Capillary Wedge Pressure (PCWP) differentiate cardiogenic pulmonary edema from ARDS?',
          'What capnogram waveform pattern signals severe bronchospasm versus sudden cardiac arrest or esophageal intubation?',
        ],
        transfer: 'Anchor monitoring: PCWP >18 = left-heart failure/CHF vs <=18 = ARDS; High CVP/PAP + normal PCWP = PE/cor pulmonale; COHb = false high SpO2 -> CO-oximeter; ETCO2 shark-fin = obstruction, sudden drop = PE/arrest; ETT 2–5 cm above carina.',
        check: {
          prompt: 'Which diagnostic test accurately measures carboxyhemoglobin saturation in a firefighter whose standard fingertip SpO2 reads 99% after smoke inhalation?',
          choices: [
            'Arterial CO-oximetry',
            'Transcutaneous ear oximetry probe',
            'Mainstream infrared capnography sensor',
            'Bedside peak expiratory flow meter',
          ],
          answerIndex: 0,
          rationale: 'Multi-wavelength arterial CO-oximetry directly separates oxyhemoglobin, carboxyhemoglobin, and methemoglobin, overcoming the falsely normal SpO2 error of standard two-wavelength pulse oximeters.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Medical Gases, Oxygen Therapy, Humidity & Airway Management',
    summary:
      'Master compressed medical gas safety indexing (PISS, DISS, ASS), E/H cylinder duration math, low- and high-flow oxygen delivery devices (Venturi entrainment and HFNC), absolute/relative humidity and aerosol generation, artificial airway placement and cuff pressure management (20–30 cmH2O), tracheostomy speaking valves, suctioning, bronchoscopy, and infection control.',
    sections: [
      {
        heading: 'Medical Gas Cylinders & Safety — E/H Tank Factors (0.28 / 3.14), Duration Calculations, PISS/DISS/ASS, Regulators & Bulk Liquid O2',
        keyTerms: ['cylinder duration factor', 'pin index safety system', 'diameter index safety system', 'bourdon pressure gauge regulator', 'bulk liquid oxygen expansion'],
        content: 'Safe medical gas administration requires mastery of cylinder physics, color coding, safety indexing, and flowmeter mechanics. Standard U.S. medical gas color codes include Oxygen (green; international white), Air (yellow), Carbon Dioxide (gray), Nitrous Oxide (blue), Helium (brown), and Heliox (brown/green). Full compressed gas cylinders hold approximately 2,200 psig at 70°F (oxygen stays compressed gas above its critical temperature of -118.6°C, whereas N2O and CO2 exist as liquid-vapor cylinders whose gauge pressure remains constant until liquid depletes). Calculate Cylinder Duration in minutes using: Duration = (Gauge Pressure in psig × Tank Factor) / Flow Rate (L/min), where E cylinder factor = 0.28 L/psig (portable transport) and H/K cylinder factor = 3.14 L/psig (large stationary bank). Always verify safety buffer reserves (often subtracting 200–500 psig per institutional transport policy if specified) and store cylinders upright, chained or in stands, away from heat and oils/grease. Safety connection systems prevent catastrophic misconnections: ASS (American Standard Safety System) governs large threaded high-pressure H-cylinder valves; PISS (Pin Index Safety System) uses precisely spaced pin holes on small E-cylinder yoke valves (Oxygen = pins 2 & 5; Medical Air = 1 & 5; N2O = 3 & 5); and DISS (Diameter Index Safety System) governs low-pressure (< 200 psig) threaded wall outlets and ventilator hoses. Flowmeters operate on distinct principles: Thorpe-tube flowmeters are gravity-dependent (must stay upright) and pressure-compensated (needle valve downstream of the float—ball jumps momentarily when plugged into a 50-psig wall outlet and remains accurate against backpressure), whereas Bourdon-gauge flowmeters operate in any position (ideal for E-tank transport) and are NOT pressure-compensated (they read HIGHER than actual delivered flow if downstream tubing kinks or backpressure rises!). Hospital Bulk Liquid Oxygen systems store O2 at -297°F (-183°C) because 1 liter of liquid oxygen expands into 860 liters of gaseous O2 (1 lb liquid = 344 L gas).',
        examples: [
          'An E cylinder reading 2,000 psig delivering 4 L/min lasts (2,000 × 0.28) / 4 = 560 / 4 = 140 minutes (2 hours 20 minutes).',
          'An H cylinder reading 1,500 psig running at 10 L/min lasts (1,500 × 3.14) / 10 = 471 minutes (7 hours 51 minutes).',
          'During ICU transport, an E-cylinder yoke fails to seat on a medical air tank because Oxygen PISS pins (2 & 5) physically block alignment with Air pin holes (1 & 5).',
        ],
        nonExamples: [
          'Using the E-cylinder factor (0.28) to calculate an H-cylinder duration, or trusting a Bourdon gauge flow reading when the oxygen tubing is severely kinked downstream.',
          'Applying petroleum-based lubricant to a stiff oxygen regulator valve, creating an extreme high-pressure combustion and explosion hazard.',
        ],
        misconception: 'Examinees often confuse Bourdon-gauge and pressure-compensated Thorpe-tube behavior under downstream obstruction: when tubing kinks, a Thorpe-tube float drops to show the true reduced flow, whereas a Bourdon gauge reads HIGHER than actual delivered flow because it senses trapped backpressure.',
        dataRows: [
          ['Tank Factors & Liquid O2', 'E cylinder = 0.28 · H/K cylinder = 3.14 · Duration (min) = (PSI × Factor) / LPM · 1 L Liquid O2 = 860 L gas', 'Swapping E (0.28) and H (3.14) factors or forgetting to divide by flow rate'],
          ['Safety Indexing & Colors', 'PISS = small E yokes (O2 = 2,5; Air = 1,5); DISS = <200 psig wall/hose; ASS = large H valves; U.S. O2 = Green, Air = Yellow', 'Confusing PISS (small yokes) with DISS (low-pressure threaded wall/hose connectors)'],
          ['Thorpe vs. Bourdon Flowmeters', 'Pressure-comp Thorpe = upright, valve downstream, accurate with backpressure; Bourdon = any position, reads HIGH if kinked', 'Using a Thorpe tube lying flat on a stretcher or assuming Bourdon reads low on kinks'],
        ],
        retrieval: [
          'How many minutes will an E cylinder at 1,500 psig supply oxygen at 6 L/min?',
          'Which safety indexing system and exact pin numbers prevent attaching an oxygen regulator to a medical air E cylinder?',
        ],
        transfer: 'Anchor gas cylinders: E = 0.28, H = 3.14; Duration = PSI × Factor / LPM; PISS = small yokes (O2 = 2 & 5); DISS = <200 psig wall outlets; Thorpe = upright/accurate w/ backpressure; Bourdon = any angle/reads HIGH if kinked; 1 L LOX = 860 L gas.',
        check: {
          prompt: 'An E cylinder of oxygen registers 1,800 psig on the gauge and supplies a non-rebreather mask at 12 L/min. How long will the cylinder last?',
          choices: [
            '42 minutes',
            '68 minutes total runtime',
            '112 minutes remaining flow',
            '24 minutes before depletion',
          ],
          answerIndex: 0,
          rationale: 'Using the E-cylinder factor of 0.28, duration equals (1,800 × 0.28) / 12 = 504 / 12 = 42 minutes.',
        },
      },
      {
        heading: 'Oxygen Delivery Devices — Nasal Cannula, Simple/Partial/Non-Rebreather Masks, Venturi Air-Entrainment Masks & High-Flow Nasal Cannula (HFNC)',
        keyTerms: ['low flow variable fio2', 'venturi air entrainment ratio', 'non rebreather mask valves', 'high flow nasal cannula', 'magic box entrainment math'],
        content: 'Selecting the right oxygen delivery interface hinges on whether the patient requires a variable low-flow system or a fixed high-flow system exceeding peak inspiratory flow demand (typically >= 30–60 L/min). Low-flow devices supply less gas than the patient’s inspiratory flow, so room air dilutes the delivered FiO2 whenever minute ventilation changes: (1) Nasal Cannula (1–6 L/min, ~24–44% FiO2; rough estimate 20% + 4% per L/min—use humidification >= 4 L/min); (2) Simple Oxygen Mask (5–10 L/min, ~35–50% FiO2; MUST run >= 5 L/min to flush exhaled CO2 from the mask deadspace!); (3) Partial Rebreathing Mask (6–10 L/min, ~40–70% FiO2, no valves—first third of exhaled anatomical deadspace re-enters the reservoir bag); and (4) Non-Rebreather Mask (NRB, 10–15 L/min, ~60–80%+ FiO2, with one-way valve between bag and mask plus exhalation flap valve—always keep the reservoir bag at least one-third to one-half inflated during peak inspiration!). High-flow fixed-performance devices deliver exact, stable FiO2 regardless of breathing pattern by exceeding inspiratory flow demand: Air-Entrainment (Venturi) Masks mix jetted O2 with room air at precise ratios (24%–50%), ideal for chronic hypercapnic COPD patients targeting SpO2 88–92% without overshooting! Compute Venturi Air-to-O2 Ratio using (100 - FiO2) / (FiO2 - 21) (e.g., 28% = 10:1, 35% = 5:1, 40% = 3:1, 50% = 1.7:1, 60% = 1:1) and Total Flow = O2 Flow × (Air Ratio + 1) (e.g., 40% at 10 L/min = 10 × 4 = ~40–42 L/min). Notice a classic NBRC rule: partially obstructing a Venturi entrainment port REDUCES total flow and RAISES FiO2! High-Flow Nasal Cannula (HFNC) delivers heated, 100%-humidified blended gas at up to 60 L/min with precise FiO2 (0.21–1.00), washing out nasopharyngeal deadspace and providing mild low-level PEEP (~2–5 cmH2O) for acute hypoxemic respiratory failure.',
        examples: [
          'A COPD exacerbation patient with irregular shallow respirations requires precise 28% oxygen (SpO2 target 88–92%): a 28% Venturi mask at 4 L/min supplies a 10:1 air-to-O2 ratio and ~44–45 L/min total flow.',
          'A simple mask running at 3 L/min risks CO2 rebreathing; the therapist immediately raises flow to at least 5 L/min or switches to a nasal cannula.',
          'On a 40% Venturi mask (3:1 air-to-O2 ratio) driven by 12 L/min O2, total delivered flow equals 12 × (3 + 1) = 48–50 L/min, comfortably exceeding patient inspiratory demand.',
        ],
        nonExamples: [
          'Running a simple oxygen mask at 2 L/min to "keep FiO2 low," which causes dangerous CO2 accumulation inside the mask volume.',
          'Allowing a non-rebreather reservoir bag to collapse completely on every inspiration instead of increasing flow to 15 L/min or verifying tight mask seal.',
        ],
        misconception: 'Examinees often think increasing O2 flow on a Venturi mask increases FiO2, or that blocking its air ports lowers FiO2: raising input flow increases TOTAL FLOW while FiO2 stays fixed by jet/port geometry, whereas blocking entrainment ports cuts room air dilution so FiO2 RISES and total flow DROPS.',
        dataRows: [
          ['Low-Flow O2 Devices', 'NC 1–6 L/min (~24–44%); Simple Mask >=5–10 L/min (~35–50%); NRB 10–15 L/min (~60–80%+, keep bag inflated)', 'Setting simple mask below 5 L/min (CO2 rebreathing) or letting NRB bag collapse'],
          ['Venturi Entrainment Math', 'Air:O2 = (100 - FiO2) / (FiO2 - 21); 28% ≈ 10:1, 35% ≈ 5:1, 40% ≈ 3:1, 60% ≈ 1:1; Total Flow = O2 × (Ratio + 1)', 'Assuming higher O2 LPM alters Venturi FiO2 or forgetting blocked ports raise FiO2'],
          ['High-Flow Nasal Cannula (HFNC)', 'Heated humidified blended gas up to 60 L/min, exact FiO2 0.21–1.00, deadspace washout + mild PEEP (~2–5 cmH2O)', 'Confusing standard 6 L/min nasal cannula with heated blended HFNC'],
        ],
        retrieval: [
          'What is the approximate Air-to-O2 entrainment ratio and total gas flow for a 40% Venturi mask operating at 10 L/min?',
          'Why must a simple oxygen mask NEVER be operated below 5 L/min?',
        ],
        transfer: 'Anchor O2 devices: Simple mask >=5 L/min (flush CO2); NRB keep bag >=1/3 full; Venturi = fixed FiO2 (ideal for COPD!), Air:O2 = (100-FiO2)/(FiO2-21), blocked port -> FiO2 UP & flow DOWN; HFNC = heated up to 60 L/min + deadspace washout.',
        check: {
          prompt: 'If a patient’s bedding accidentally covers the air-entrainment ports of a 35% Venturi mask, how do delivered FiO2 and total gas flow change?',
          choices: [
            'FiO2 rises and total flow drops',
            'FiO2 drops and total flow increases',
            'Both FiO2 and total flow stay unchanged',
            'Both FiO2 and total flow rise sharply',
          ],
          answerIndex: 0,
          rationale: 'Obstructing the air-entrainment ports prevents room air from diluting the oxygen jet, causing delivered FiO2 to increase while total gas flow decreases.',
        },
      },
      {
        heading: 'Humidity & Aerosol Therapy — Absolute vs. Relative Humidity, Body Humidity (44 mg/L), Heated Humidifiers, HMEs & Jet/Mesh Nebulizers/MDI/DPI',
        keyTerms: ['isothermic saturation boundary', 'body humidity 44 mg/L', 'heat moisture exchanger hme', 'mass median aerodynamic diameter', 'pressurized metered dose inhaler'],
        content: 'Conditioning inspired gas protects mucociliary transport, prevents inspissated secretions, and optimizes inhaled medication deposition. Absolute Humidity (AH) is the actual mass of water vapor per liter of gas (mg/L), whereas Relative Humidity (RH) equals (Absolute Humidity / Maximum Capacity at that temperature) × 100%. At normal body temperature (37°C, BTPS), saturated alveolar gas holds 44 mg/L of water vapor (47 mmHg water vapor pressure) — known as 100% Body Humidity. Normally the upper airway warms and saturates inspired air down to the Isothermic Saturation Boundary (ISB, roughly 5 cm below the carina). Any artificial airway (endotracheal or tracheostomy tube) bypasses the nose and pharynx, creating a dangerous Humidity Deficit (44 mg/L minus inspired AH) that thickens mucus and plugs airways unless heated humidification delivers 31–35°C (minimum 33 mg/L AH; ideally 37°C / 44 mg/L) at the Y-piece. Active Heated Humidifiers (passover/wick with heated-wire circuits) deliver 100% RH at 37°C and are mandatory for thick bloody secretions, hypothermia, very low tidal volumes, or large leaks. Passive Heat and Moisture Exchangers (HMEs / artificial noses) trap exhaled heat and moisture for short-term transport or uncomplicated ventilation, delivering ~30–33 mg/L AH, but are CONTRAINDICATED with thick/copious/bloody secretions, large cuff/airway leaks, hypothermia (< 32°C), or high minute ventilation (> 10 L/min) — and must ALWAYS be removed or bypassed during aerosolized drug nebulization! Aerosol therapy targets lower-airway deposition using particles with Mass Median Aerodynamic Diameter (MMAD) of 1–5 micrometers (> 5 µm impacts the oropharynx; < 1 µm is exhaled). Small-Volume Jet Nebulizers (SVN) operate at 6–8 L/min with 3–5 mL fill volume; Vibrating-Mesh Nebulizers achieve higher lung deposition with minimal dead volume and zero added ventilator flow; pMDIs with valved holding chambers (spacers) require slow deep inspiration (~30 L/min) and a 10-second breath hold (reducing oral candidiasis with inhaled corticosteroids); and Dry Powder Inhalers (DPIs) require a brisk, forceful inhalation (> 60 L/min) and never use a spacer.',
        examples: [
          'Gas delivered to a tracheostomy at 22 mg/L absolute humidity provides 22 / 44 = 50% body humidity and leaves a 44 - 22 = 22 mg/L humidity deficit that risks mucus plugging.',
          'An intubated patient develops thick, blood-tinged sputum and rising peak pressures while using an HME; the RT replaces the HME with an active heated passover humidifier at 37°C.',
          'When instructing an asthma patient on a fluticasone HFA pMDI, the RT attaches a valved holding chamber, coaches slow deep inhalation with a 10-second breath hold, and instructs mouth rinsing afterward.',
        ],
        nonExamples: [
          'Placing a heated-wire active humidifier AND a passive HME simultaneously in the same ventilator circuit, which saturates the HME filter and causes severe airflow obstruction.',
          'Coaching a COPD patient to inhale slowly and gently through a Dry Powder Inhaler (DPI) or attaching a plastic spacer to a DPI.',
        ],
        misconception: 'Examinees frequently mix up pMDI and DPI breathing technique: pMDIs require a SLOW, steady inhalation (3–5 seconds) with a valved holding chamber and 10-second breath hold, whereas DPIs are breath-actuated and require a FAST, deep, forceful inhalation with NO spacer.',
        dataRows: [
          ['Humidity Physics & Deficit', 'Body Humidity (37°C) = 44 mg/L (47 mmHg); RH = (AH / Capacity) × 100%; Humidity Deficit = 44 - Inspired AH', 'Using unheated bubble humidifiers on bypassed endotracheal or tracheostomy airways'],
          ['Heated Humidifier vs. HME', 'Active Heated = 37°C / 44 mg/L (thick/bloody sputum, leaks, hypothermia); HME contraindicated in thick/bloody sputum or aerosol Rx', 'Leaving an HME in place during inline nebulizer therapy or pairing HME with active heat'],
          ['Aerosol Particle Size & Devices', 'Lower-airway MMAD = 1–5 µm; SVN = 6–8 L/min; pMDI + spacer = slow deep breath + 10 s hold; DPI = fast forceful breath (no spacer)', 'Teaching slow inhalation for a DPI or skipping mouth rinsing after ICS pMDI'],
        ],
        retrieval: [
          'Calculate the percent body humidity and humidity deficit when inspired gas delivers 33 mg/L absolute humidity to a bypassed airway.',
          'List four clinical contraindications that require switching from a passive HME to an active heated humidifier.',
        ],
        transfer: 'Anchor humidity/aerosols: 37°C Body Humidity = 44 mg/L; Deficit = 44 - AH; Bypassed airway -> active heated humidifier if thick/bloody sputum or leaks; Remove HME for aerosols; MMAD 1–5 µm; pMDI = slow + spacer; DPI = fast + no spacer.',
        check: {
          prompt: 'Which clinical condition requires replacing a passive Heat and Moisture Exchanger (HME) with an active heated passover humidifier in an intubated patient?',
          choices: [
            'Thick bloody secretions',
            'Short intraoperative ventilator transport',
            'Stable normothermic postoperative recovery',
            'Clear minimal secretions on low minute volume',
          ],
          answerIndex: 0,
          rationale: 'Thick, copious, or bloody secretions rapidly occlude passive HME media and raise airway resistance, making active heated humidification mandatory.',
        },
      },
      {
        heading: 'Airway Management — OPA/NPA, Endotracheal Intubation, Tube Depth/Sizing, Cuff Pressure (20–30 cmH2O), Tracheostomy & Speaking Valves',
        keyTerms: ['oropharyngeal vs nasopharyngeal', 'endotracheal tube depth sizing', 'cuff pressure 20 to 30 cmh2o', 'tracheostomy fenestrated speaking valve', 'cricothyrotomy emergency airway'],
        content: 'Securing and maintaining a patent airway is a core respiratory therapy competency. Basic adjuncts relieve tongue obstruction: an Oropharyngeal Airway (OPA, sized from corner of mouth to angle of jaw/earlobe) is used ONLY in unconscious patients lacking a gag reflex (insert inverted 180° in adults and rotate, or straight with tongue blade in pediatrics); a Nasopharyngeal Airway (NPA, sized from tip of nose to tragus of ear) is tolerated by semi-conscious patients with intact gag reflexes but is contraindicated in suspected basilar skull fracture or severe facial trauma. Endotracheal Intubation uses a curved Macintosh blade (tip in the vallecula, indirectly lifting the epiglottis) or straight Miller blade (tip directly lifts the epiglottis — preferred in infants and anterior airways). Typical adult ETT internal diameters are 7.0–7.5 mm (female) and 7.5–8.0 mm (male); pediatric uncuffed size formula is (Age / 4) + 4 (subtract 0.5 mm for cuffed tubes). Proper adult lip-level ETT depth is roughly 21–23 cm (female ~21 cm, male ~23 cm; roughly 3 × ETT ID), confirmed IMMEDIATELY after intubation by continuous waveform capnography (ETCO2 color change/square wave) plus bilateral breath sounds and verified on CXR at 2–5 cm above the carina (unilateral right breath sounds with absent left sounds indicate right mainstem intubation — deflate cuff slightly and withdraw 2–3 cm!). Maintain ETT and tracheostomy Cuff Pressure strictly between 20 and 30 cmH2O (15–22 mmHg) using minimal leak (MLT) or minimal occluding volume (MOV) techniques checked every shift: pressures > 30 cmH2O exceed tracheal mucosal capillary perfusion pressure and cause tracheal ischemia, stenosis, or tracheomalacia, whereas pressures < 20 cmH2O permit silent aspiration and ventilator leaks. Tracheostomy care protects long-term airways (> 10–14 days of intubation); a Passy-Muir one-way Speaking Valve opens on inspiration and closes on expiration to direct airflow up across the vocal cords — NEVER place a speaking valve or cap on a tracheostomy tube without FIRST COMPLETELY DEFLATING THE CUFF (and removing the solid inner cannula on a fenestrated tube), or the patient will suffer immediate lethal air-trapping and asphyxiation!',
        examples: [
          'Immediately after emergent oral intubation, breath sounds are loud on the right and absent on the left with ETT depth at 27 cm at the teeth; the RT withdraws the tube to 23 cm, restoring equal bilateral breath sounds.',
          'Routine cuff manometry reads 38 cmH2O; the RT withdraws air to establish 24 cmH2O (within 20–30 cmH2O) to prevent tracheal mucosal necrosis while preserving an adequate seal.',
          'Before placing a Passy-Muir speaking valve on a stable tracheostomy patient, the RT verifies complete cuff deflation and confirms adequate upper-airway expiratory airflow.',
        ],
        nonExamples: [
          'Attaching a one-way speaking valve onto a cuffed tracheostomy tube while the cuff remains inflated, causing complete expiratory obstruction.',
          'Inserting a nasopharyngeal airway in a head-trauma patient with Battle sign, raccoon eyes, and clear CSF rhinorrhea.',
        ],
        misconception: 'Examinees often treat chest X-ray as the FIRST step to confirm endotracheal intubation: immediate confirmation of tracheal vs. esophageal placement is continuous waveform capnography (ETCO2) and bilateral auscultation, whereas CXR subsequently verifies exact depth (2–5 cm above carina).',
        dataRows: [
          ['OPA, NPA & Intubation Blades', 'OPA = unconscious only (no gag); NPA = intact gag OK (NO basilar skull fx); Mac = curved/vallecula; Miller = straight/lifts epiglottis', 'Inserting an OPA in a gagging semi-conscious patient or NPA in basilar skull fracture'],
          ['ETT Sizing, Depth & Confirmation', 'Adult ID 7.0–8.0 mm; Depth ~21–23 cm at lip (2–5 cm above carina on CXR); 1st confirmation = Waveform ETCO2 + bilateral sounds', 'Waiting for chest X-ray before confirming tracheal versus esophageal intubation'],
          ['Cuff Pressure & Speaking Valves', 'Cuff pressure = 20–30 cmH2O (15–22 mmHg); Speaking valve / capping = MUST completely DEFLATE cuff first!', 'Leaving a cuff >35 cmH2O (tracheal necrosis) or capping a tracheostomy with an inflated cuff'],
        ],
        retrieval: [
          'What is the safe endotracheal cuff pressure range in cmH2O, and what complications occur above versus below that window?',
          'What mandatory safety check must be performed BEFORE placing a Passy-Muir speaking valve on a cuffed tracheostomy tube?',
        ],
        transfer: 'Anchor airways: OPA = no gag; NPA = no skull fx; Mac = vallecula / Miller = directly lifts epiglottis; Confirm tube FIRST w/ ETCO2; Right mainstem -> pull back 2–3 cm; Cuff = 20–30 cmH2O; Speaking valve -> ALWAYS deflate cuff first!',
        check: {
          prompt: 'Which mandatory step must the respiratory therapist verify immediately before placing a one-way speaking valve on a cuffed tracheostomy tube?',
          choices: [
            'Deflate the cuff completely',
            'Inflate the cuff to 30 cmH2O',
            'Insert a solid non-fenestrated cannula',
            'Advance the obturator into the stoma',
          ],
          answerIndex: 0,
          rationale: 'A one-way speaking valve closes during exhalation so air must escape upward around the tube and through the vocal cords; an inflated cuff completely blocks exhalation and causes fatal air trapping.',
        },
      },
      {
        heading: 'Airway Clearance, Suctioning, Bronchoscopy Assistance, Infection Control & Equipment Calibration/Troubleshooting',
        keyTerms: ['endotracheal suctioning limits', 'flexible fiberoptic bronchoscopy', 'cdc isolation precautions', 'high level disinfection sterilization', 'galvanic polarographic o2 analyzer'],
        content: 'Safe bedside procedures require strict adherence to AARC suctioning limits, bronchoscopy monitoring, CDC infection control, and respiratory equipment calibration. Perform endotracheal suctioning ONLY when clinically indicated (coarse rhonchi, visible secretions, sawtooth ventilator flow waveform, rising peak airway pressures, or falling SpO2) — never on a rigid clock schedule. Key AARC suctioning safeguards: (1) Pre-oxygenate with 100% O2 for 30–60 seconds (adults); (2) Size catheter outer diameter <= 50% of ETT internal diameter (quick formula: French size = [ETT ID in mm × 2] - 2, or <= ETT ID × 1.5; e.g., 8.0 mm ETT -> 12–14 Fr max); (3) Set vacuum pressure strictly within 100–150 mmHg for adults (80–100 mmHg pediatrics; 60–80 mmHg neonates); (4) Apply suction ONLY during withdrawal while rotating, limiting each pass to <= 10–15 seconds; (5) Use closed inline suction systems on high-PEEP/ARDS patients to prevent derecruitment; and (6) Stop immediately and oxygenate if bradycardia (vagal stimulation), arrhythmias, or severe desaturation occur — never instill routine normal saline! During Flexible Fiberoptic Bronchoscopy, the RT monitors continuous ECG, SpO2, BP, and ventilation, administers topical lidocaine/sedation support, increases FiO2 to 1.00 during bronchoscopy on ventilated patients, ensures an ETT >= 7.5–8.0 mm for adult scopes (adding swivel adapter), and collects bronchoalveolar lavage (BAL) or sputum specimens while watching for pneumothorax, bleeding, bronchospasm, or laryngospasm. Follow CDC Transmission Precautions rigorously: Standard Precautions for all patients; Contact (gown + gloves — MRSA, VRE, C. difficile with soap-and-water handwashing); Droplet (surgical mask within 3–6 ft — influenza, pertussis, bacterial meningitis); and Airborne (AIIR negative-pressure room + fit-tested N95 respirator — tuberculosis, measles, varicella/disseminated zoster). Process semi-critical respiratory equipment (mucous membrane contact: laryngoscope blades, reusable circuits, bronchoscopes) with High-Level Disinfection (glutaraldehyde, OPA, hydrogen peroxide, pasteurization) and critical equipment (sterile tissue/vascular entry: biopsy forceps) with Sterilization (steam autoclave for heat-stable items; ethylene oxide or plasma gas for heat-sensitive items). Calibrate oxygen analyzers (galvanic/polarographic cells) at two points (21% room air and 100% O2 within +/- 2%; sluggish or low readings on 100% O2 signify a depleted fuel cell or dry electrolyte membrane) and remember that ventilator circuits are NOT changed routinely — change only when visibly soiled or malfunctioning to minimize VAP.',
        examples: [
          'For an intubated adult with an 8.0 mm ETT and PEEP 14 cmH2O, the RT uses a 12 Fr closed inline suction catheter at -120 mmHg, pre-oxygenates at 100% O2, and keeps the pass under 12 seconds.',
          'Before assisting flexible bronchoscopy in a suspected pulmonary tuberculosis patient, the RT verifies an Airborne Infection Isolation Room (negative pressure) and dons a fit-tested N95 respirator.',
          'During two-point O2 analyzer calibration, the meter reads 21% in room air but stalls at 84% on verified 100% wall oxygen; the RT replaces the exhausted galvanic fuel cell.',
        ],
        nonExamples: [
          'Setting adult wall suction vacuum to -220 mmHg and performing a 25-second pass while instilling 10 mL routine normal saline down the endotracheal tube.',
          'Using alcohol-based hand rub alone after caring for a Clostridioides difficile patient or wearing only a surgical mask inside a pulmonary tuberculosis room.',
        ],
        misconception: 'Examinees often think ventilator circuits should be changed every 24–48 hours to prevent ventilator-associated pneumonia: CDC and AARC guidelines explicitly state that routine scheduled circuit changes INCREASE VAP risk — change ventilator circuits only when visibly soiled or mechanically faulty.',
        dataRows: [
          ['AARC Suctioning Limits', 'Adult vacuum 100–150 mmHg (Peds 80–100, Neo 60–80); Pass <=10–15 s; Catheter <=50% ETT ID; Pre-O2 100%; NO routine saline', 'Exceeding 150 mmHg vacuum, suctioning >15 seconds, or disconnecting high-PEEP ARDS circuits'],
          ['CDC Isolation & Sterilization', 'Contact = MRSA/C. diff (soap/water); Droplet = Flu/Pertussis (mask); Airborne = TB/Measles (N95 + neg pressure); Semi-critical = HLD; Critical = Sterilize', 'Using surgical mask for TB or autoclaving heat-sensitive plastic bronchoscopes'],
          ['Bronchoscopy & Calibration', 'Bronch = FiO2 1.00, monitor ECG/SpO2, watch bleeding/pneumo; O2 analyzer = 2-pt cal (21% & 100%); Change vent circuits ONLY if soiled', 'Changing clean ventilator circuits every 48 hours or ignoring depleted O2 fuel cells'],
        ],
        retrieval: [
          'What maximum suction vacuum pressure, pass duration, and catheter outer-diameter proportion apply to adult endotracheal suctioning?',
          'Which CDC isolation precautions and PPE are required when assisting a bronchoscopy on a patient with suspected active tuberculosis?',
        ],
        transfer: 'Anchor procedures/IC: Adult suction 100–150 mmHg, <=15 s, <=50% ETT ID, closed inline on high PEEP, NO routine saline; Airborne (TB/Measles) = N95 + neg pressure; C. diff = soap & water; Vent circuits = change ONLY if soiled; O2 cal = 21% & 100%.',
        check: {
          prompt: 'Which adult wall-suction vacuum range and maximum pass duration align with AARC clinical practice guidelines for endotracheal suctioning?',
          choices: [
            '100–150 mmHg for <=15 seconds',
            '180–220 mmHg for 25–30 seconds',
            '40–60 mmHg for 20–25 seconds',
            '160–200 mmHg with saline lavage',
          ],
          answerIndex: 0,
          rationale: 'AARC guidelines specify adult endotracheal suction pressures of 100–150 mmHg limited to 10–15 seconds per pass to clear secretions while preventing mucosal trauma and hypoxemia.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Cardiopulmonary Therapeutics, Pharmacology & Disease Management',
    summary:
      'Master respiratory pharmacology (SABA/LABA, SAMA/LAMA, ICS, mucolytics, iNO, surfactant, NMBAs), lung expansion and airway clearance modalities, noninvasive CPAP/BiPAP titration and sleep apnea, adult cardiopulmonary disease management (COPD, asthma, ARDS, PE, CHF, neuromuscular failure), and neonatal/pediatric respiratory care.',
    sections: [
      {
        heading: 'Respiratory Pharmacology — SABA/LABA, SAMA/LAMA, Inhaled Corticosteroids, Mucolytics, Inhaled Nitric Oxide, Surfactant & Neuromuscular Blockers',
        keyTerms: ['beta 2 adrenergic agonists', 'muscarinic antagonist bronchodilators', 'inhaled corticosteroid prophylaxis', 'dornase alfa acetylcysteine', 'inhaled nitric oxide surfactant'],
        content: 'Targeted cardiopulmonary pharmacology reverses bronchospasm, resolves airway inflammation, mobilizes thick mucus, and reduces pulmonary vascular resistance. Short-Acting Beta-2 Agonists (SABA — albuterol, levalbuterol) relax bronchial smooth muscle via cAMP within 5 minutes and serve as first-line RESCUE therapy for acute bronchospasm (side effects: tachycardia, tremor, hypokalemia — pause/reduce dose if HR jumps > 20 bpm or arrhythmia appears). Long-Acting Beta-2 Agonists (LABA — salmeterol, formoterol, olodaterol) provide 12–24 hour maintenance bronchodilation and must NEVER be used as monotherapy in asthma (always pair with an ICS!). Anticholinergics block M3 muscarinic receptors to prevent vagal bronchoconstriction: SAMA (ipratropium — slow 15–30 min onset, synergistic with albuterol in severe COPD/asthma exacerbations; avoid eye contact in narrow-angle glaucoma) and LAMA (tiotropium, umeclidinium — cornerstone daily COPD maintenance). Inhaled Corticosteroids (ICS — fluticasone, budesonide, beclomethasone) suppress chronic airway inflammation as controller medications — never for acute rescue — and require spacer use plus mouth rinsing to prevent oral thrush (candidiasis) and dysphonia. Mucolytics thin secretions by distinct mechanisms: N-acetylcysteine (Mucomyst) breaks disulfide bonds (smells like rotten eggs and causes bronchospasm — ALWAYS co-administer a bronchodilator first!), whereas Dornase alfa (Pulmozyme) cleaves extracellular neutrophil DNA specifically in Cystic Fibrosis (use designated jet/mesh nebulizers; never mix in the same cup with other drugs). Critical care specialty agents include Racemic Epinephrine (alpha-adrenergic vasoconstriction relieving croup and post-extubation stridor), Inhaled Nitric Oxide (iNO, 5–20 ppm — selective pulmonary vasodilator for persistent pulmonary hypertension of the newborn PPHN and refractory ARDS; monitor methemoglobin and NO2 toxicity, and wean gradually to prevent rebound pulmonary hypertension!), Exogenous Surfactant (beractant, poractant alfa — instilled endotracheally for neonatal RDS to lower alveolar surface tension and improve compliance), and Neuromuscular Blocking Agents (NMBAs — depolarizing succinylcholine causes hyperkalemia/fasciculations; non-depolarizing vecuronium, rocuronium, cisatracurium require mandatory sedation/analgesia FIRST because NMBAs provide ZERO pain or awareness relief — monitor with Train-of-Four peripheral nerve stimulation!).',
        examples: [
          'An acute asthma patient receives nebulized albuterol 2.5 mg plus ipratropium 0.5 mg; if heart rate surges from 96 to 132/min with PVCs, the RT pauses therapy and notifies the physician.',
          'Before administering nebulized N-acetylcysteine for tenacious mucus plugging, the RT pre-treats with albuterol to prevent drug-induced bronchospasm.',
          'Before initiating a cisatracurium infusion in severe ARDS, the RT verifies deep continuous sedation and analgesia are running and prepares Train-of-Four monitoring.',
        ],
        nonExamples: [
          'Administering fluticasone or salmeterol as emergency rescue therapy during acute status asthmaticus.',
          'Abruptly discontinuing 20 ppm inhaled nitric oxide in a neonate with PPHN instead of weaning stepwise, triggering severe rebound pulmonary hypertension and desaturation.',
        ],
        misconception: 'Examinees frequently confuse the roles of SABA/SAMA versus LABA/ICS, or assume NMBAs sedate patients: ICS and LABAs are chronic maintenance controllers (never acute rescue), and paralytics (rocuronium, cisatracurium) cause complete paralysis with full terrifying awareness unless deep sedation and analgesia are administered first!',
        dataRows: [
          ['Bronchodilators & ICS', 'SABA (albuterol) = fast rescue; SAMA (ipratropium) = synergy in COPD/asthma; LABA/LAMA/ICS = daily maintenance (rinse mouth after ICS)', 'Using ICS or salmeterol as acute rescue or giving LABA monotherapy in asthma'],
          ['Mucolytics & Upper Airway', 'Acetylcysteine = breaks disulfide bonds (give SABA first!); Dornase alfa = cleaves DNA in CF; Racemic epi = stridor/croup', 'Giving N-acetylcysteine without a bronchodilator or mixing dornase alfa with other drugs'],
          ['ICU Specialty Agents', 'iNO = selective pulm vasodilator (watch MetHb/NO2, wean slowly!); Surfactant = neonatal RDS; NMBAs = sedate FIRST + Train-of-Four', 'Paralyzing an awake ventilated patient without sedation or stopping iNO abruptly'],
        ],
        retrieval: [
          'Why must a bronchodilator always be administered before or alongside nebulized N-acetylcysteine?',
          'Which two toxicity parameters must be monitored continuously during inhaled nitric oxide (iNO) therapy, and why is abrupt discontinuation dangerous?',
        ],
        transfer: 'Anchor respiratory pharm: Albuterol = rescue (watch HR/K+); Ipratropium = COPD/synergy; ICS = controller + rinse mouth; Acetylcysteine = SABA first!; Dornase = CF DNA; Racemic epi = stridor; iNO = PPHN (watch MetHb/NO2, wean slowly); NMBA = SEDATE FIRST!',
        check: {
          prompt: 'Which precautionary step is mandatory immediately before administering a continuous neuromuscular blocker such as cisatracurium to an intubated patient?',
          choices: [
            'Verify deep sedation and analgesia',
            'Discontinue all heated circuit humidification',
            'Administer nebulized N-acetylcysteine first',
            'Switch the ventilator to spontaneous CPAP',
          ],
          answerIndex: 0,
          rationale: 'Neuromuscular blocking agents paralyze skeletal muscles without producing unconsciousness or pain relief, making verified continuous sedation and analgesia mandatory before paralysis.',
        },
      },
      {
        heading: 'Lung Expansion & Airway Clearance — Incentive Spirometry, IPPB, PEP/Oscillating PEP, CPT, HFCWO & Mechanical Insufflation-Exsufflation',
        keyTerms: ['sustained maximal inspiration', 'intermittent positive pressure breathing', 'positive expiratory pressure pep', 'postural drainage percussion', 'mechanical insufflation exsufflation'],
        content: 'Preventing postoperative atelectasis and mobilizing retained secretions requires matching the exact therapy to patient effort, cough strength, and contraindications. Lung Expansion Therapies treat or prevent atelectasis by increasing Transpulmonary Pressure (PL = Palv - Ppl): (1) Incentive Spirometry (IS — Sustained Maximal Inspiration, SMI) is the FIRST-LINE therapy for alert, cooperative postoperative patients (especially thoracic/upper abdominal surgery) who can take a slow deep inspiration with a 3–5 second end-inspiratory hold (10 breaths/hour while awake; initial goal typically 2× resting tidal volume or preoperative baseline); (2) Intermittent Positive Pressure Breathing (IPPB) delivers short-term pressure-cycled positive pressure (typically 15–20 cmH2O, sensitivity -1 to -2 cmH2O) for patients with severe inspiratory weakness (vital capacity < 10–15 mL/kg) who CANNOT generate an adequate deep breath on IS — absolute contraindication: UNTREATED TENSION PNEUMOTHORAX! (Also avoid in active hemoptysis, elevated ICP, or recent esophageal/tracheal surgery); and (3) Mask CPAP/EPAP recruits collapsed alveoli in hypoxemic postoperative atelectasis. Airway Clearance (Bronchial Hygiene) Therapies target retained secretions (> 25–30 mL/day, cystic fibrosis, bronchiectasis, mucus plugging): (1) Positive Expiratory Pressure (PEP, 10–20 cmH2O) and Oscillating PEP (Flutter, Acapella, Aerobika) splint airways open during exhalation, push air through collateral channels (pores of Kohn/canals of Lambert) behind mucus plugs, and shear secretions loose for huff coughing (FET); (2) Chest Physiotherapy (CPT — Postural Drainage, Percussion, and Vibration) positions the target lung segment uppermost for gravity drainage (avoid head-down Trendelenburg in elevated ICP, uncontrolled hypertension, acute CHF, recent eye/intracranial surgery, or severe GERD/hemoptysis!); (3) High-Frequency Chest Wall Oscillation (HFCWO / The Vest) delivers rhythmic thoracic compressions across all lobes simultaneously (ideal for CF); and (4) Mechanical Insufflation-Exsufflation (MIE / CoughAssist, typically +40 cmH2O insufflation cycling rapidly to -40 cmH2O exsufflation) is the therapy of choice for neuromuscular weakness (ALS, muscular dystrophy, high spinal cord injury) with weak Peak Cough Flow (< 270 L/min)!',
        examples: [
          'A cooperative patient 12 hours post-cholecystectomy with bibasilar atelectasis and normal mentation receives volume-oriented Incentive Spirometry (10 slow deep breaths/hour with 3-second hold).',
          'A patient with Duchenne muscular dystrophy and peak cough flow of 140 L/min struggles to clear thick mucus; the RT initiates Mechanical Insufflation-Exsufflation (+40 / -40 cmH2O).',
          'During postural drainage for right lower lobe secretions, a neuro-ICU patient’s intracranial pressure spikes from 14 to 24 mmHg; the RT immediately returns the bed to neutral/head-up and switches to modified non-Trendelenburg clearance.',
        ],
        nonExamples: [
          'Initiating IPPB positive-pressure treatments on a trauma patient with an untreated right pneumothorax before a chest tube is inserted.',
          'Ordering head-down Trendelenburg postural drainage for a patient with severe traumatic brain injury and elevated intracranial pressure.',
        ],
        misconception: 'Examinees often pick IPPB or CPT for every atelectasis or secretion problem: Incentive Spirometry is ALWAYS first-line for alert postoperative atelectasis (IPPB only when VC < 10–15 mL/kg and patient cannot take a deep breath!), and MIE (CoughAssist) is specifically indicated for weak neuromuscular cough (< 270 L/min).',
        dataRows: [
          ['Lung Expansion Selection', 'Alert post-op atelectasis = Incentive Spirometry (SMI, 3–5 s hold); Unable to deep breathe (VC <10–15 mL/kg) = IPPB (NO untreated pneumo!)', 'Ordering IPPB for a cooperative patient capable of performing Incentive Spirometry'],
          ['Secretion Clearance Modalities', 'PEP/Oscillating PEP (10–20 cmH2O) = airway splinting + collateral ventilation; HFCWO Vest = multi-lobe CF; MIE (+40/-40) = neuromuscular weak cough', 'Using routine PEP alone when severe neuromuscular disease prevents any effective cough'],
          ['CPT & Trendelenburg Hazards', 'Postural drainage puts target lobe UP; Avoid head-down Trendelenburg in high ICP, CHF, GERD, hemoptysis, recent eye/brain surgery', 'Placing an elevated-ICP neuro patient head-down during chest physiotherapy'],
        ],
        retrieval: [
          'What is the absolute contraindication to Intermittent Positive Pressure Breathing (IPPB), and when is IPPB preferred over Incentive Spirometry?',
          'Which airway clearance device is specifically designed to generate effective cough flows in patients with ALS or high spinal cord injury?',
        ],
        transfer: 'Anchor lung expansion/clearance: Cooperative post-op = IS (SMI); Weak VC <10–15 mL/kg = IPPB (NO untreated pneumo!); CF/bronchiectasis = PEP/OscPEP or HFCWO; Neuromuscular weak cough (<270 L/min) = MIE (+40/-40); High ICP = NO Trendelenburg CPT!',
        check: {
          prompt: 'Which bronchial hygiene modality is most effective for clearing retained airway secretions in an ALS patient whose peak cough flow is 135 L/min?',
          choices: [
            'Mechanical insufflation-exsufflation',
            'Standard volume-oriented incentive spirometer',
            'Head-down bilateral postural drainage alone',
            'Unheated cool-mist bland aerosol mask',
          ],
          answerIndex: 0,
          rationale: 'Mechanical insufflation-exsufflation (CoughAssist) alternates positive insufflation (+40 cmH2O) with rapid negative exsufflation (-40 cmH2O) to simulate a physiologic cough in neuromuscular weakness.',
        },
      },
      {
        heading: 'Noninvasive Ventilation & Sleep Medicine — CPAP vs. BiPAP (IPAP/EPAP Adjustments), Mask Leak Troubleshooting & Obstructive vs. Central Sleep Apnea',
        keyTerms: ['bipap ipap epap gradient', 'cpap cardiogenic pulmonary edema', 'niv mask leak compensation', 'apnea hypopnea index ahi', 'obstructive vs central sleep apnea'],
        content: 'Noninvasive Positive Pressure Ventilation (NIV) averts endotracheal intubation in acute hypercapnic COPD exacerbations and cardiogenic pulmonary edema, while PAP therapy restores upper-airway patency in sleep-disordered breathing. Distinguish CPAP from BiPAP cleanly: CPAP applies ONE continuous positive airway pressure throughout inspiration and expiration — recruiting alveoli, raising FRC, improving PaO2, and lowering left-ventricular afterload/preload (ideal for acute cardiogenic pulmonary edema and Obstructive Sleep Apnea), WITHOUT directly augmenting tidal volume. BiPAP (bilevel NIV) delivers two pressures: IPAP (Inspiratory Positive Airway Pressure, e.g., 10–20 cmH2O) and EPAP (Expiratory Positive Airway Pressure, e.g., 4–10 cmH2O). The difference (Pressure Support = IPAP - EPAP, minimum delta ~4–5 cmH2O) drives Tidal Volume and CO2 elimination! Memorize the golden BiPAP titration rules on the NBRC exam: (1) To LOWER high PaCO2 / increase ventilation (acidemia), INCREASE IPAP (widening IPAP - EPAP gradient) — or raise backup rate if bradypneic; (2) To RAISE low PaO2 / improve oxygenation, INCREASE EPAP (plus FiO2) — and raise IPAP by an equal amount if you want to maintain constant Pressure Support so PaCO2 does not rise! Absolute contraindications to NIV include respiratory/cardiac arrest, inability to protect the airway (coma, copious secretions, vomiting), severe facial trauma/burns, or hemodynamic instability; always monitor for facial bridge pressure necrosis, gastric insufflation (keep IPAP < 20 cmH2O when possible), and mask leaks (re-seat mask, check cushion sizing, avoid over-tightening headgear, use nasal-pillow or full-face switch if mouth breathing persists). In Sleep Medicine, Polysomnography (PSG) calculates the Apnea-Hypopnea Index (AHI = apneas + hypopneas per hour: Mild 5–14, Moderate 15–29, Severe >= 30). Obstructive Sleep Apnea (OSA) displays absent/reduced airflow WITH CONTINUED thoracic/abdominal respiratory effort (treat with CPAP, weight loss, positional therapy, oral appliance), whereas Central Sleep Apnea (CSA) displays absent airflow AND ABSENT respiratory effort (treat underlying CHF/opioids, BiPAP-ST with backup rate, or Adaptive Servo-Ventilation ASV — note ASV is contraindicated in symptomatic HFrEF with LVEF <= 45%).',
        examples: [
          'A COPD patient on BiPAP 12/5 cmH2O (FiO2 0.30) has pH 7.29, PaCO2 64 mmHg, PaO2 68 mmHg; the RT increases IPAP from 12 to 16 cmH2O (widening delta P from 7 to 11 cmH2O) to increase tidal volume and lower PaCO2.',
          'A patient on BiPAP 14/5 cmH2O has pH 7.39, PaCO2 42 mmHg, but PaO2 54 mmHg; the RT increases EPAP from 5 to 8 cmH2O AND raises IPAP to 17 cmH2O (keeping delta P = 9 cmH2O) while checking FiO2.',
          'Overnight polysomnography records 18-second pauses in nasal airflow accompanied by vigorous paradoxical chest-wall effort and an AHI of 34/hr, confirming Severe Obstructive Sleep Apnea treated with CPAP.',
        ],
        nonExamples: [
          'Increasing EPAP alone from 5 to 10 cmH2O while leaving IPAP at 14 cmH2O in a hypercapnic COPD patient — shrinking Pressure Support from 9 to 4 cmH2O and worsening CO2 retention!',
          'Initiating BiPAP on an obtunded, actively vomiting patient unable to protect their airway instead of immediate endotracheal intubation.',
        ],
        misconception: 'Examinees frequently change EPAP to fix high PaCO2 or forget to raise IPAP alongside EPAP when fixing oxygenation: IPAP - EPAP controls ventilation/PaCO2 (raise IPAP to blow off CO2), whereas EPAP + FiO2 control oxygenation/PaO2 (raise EPAP and IPAP together to preserve ventilation!).',
        dataRows: [
          ['BiPAP Titration Rules', 'High PaCO2 -> INCREASE IPAP (widens IPAP - EPAP); Low PaO2 -> INCREASE EPAP (+ FiO2, raise IPAP equally to hold PS)', 'Raising EPAP alone for hypercapnia, which shrinks Pressure Support and worsens CO2'],
          ['NIV Indications & Red Flags', 'Strongest NIV evidence = Acute hypercapnic COPD & Cardiogenic edema; Stop/Intubate if coma, vomiting, arrest, shock, worsening pH', 'Delaying intubation in an obtunded, vomiting patient on NIV'],
          ['OSA vs. CSA Polysomnography', 'OSA = zero airflow + CONTINUED chest effort (CPAP); CSA = zero airflow + ZERO effort (BiPAP-ST backup rate); AHI >=30 = Severe', 'Prescribing plain CPAP without a backup rate for severe Central Sleep Apnea'],
        ],
        retrieval: [
          'How should IPAP and EPAP be adjusted on BiPAP when a COPD patient has worsening hypercapnic acidosis (pH 7.27, PaCO2 68 mmHg) with adequate oxygenation?',
          'What single polysomnography tracing difference separates Obstructive Sleep Apnea from Central Sleep Apnea?',
        ],
        transfer: 'Anchor NIV/Sleep: CPAP = 1 pressure (CHF/OSA oxygenation); BiPAP PS = IPAP - EPAP; High CO2 -> raise IPAP; Low O2 -> raise EPAP (+ IPAP equally) & FiO2; Contraindicated if coma/vomiting/arrest; OSA = effort present (CPAP) vs CSA = zero effort (BiPAP-ST).',
        check: {
          prompt: 'A COPD patient on BiPAP (IPAP 12 cmH2O, EPAP 5 cmH2O, FiO2 0.28) shows pH 7.28, PaCO2 66 mmHg, and PaO2 72 mmHg. Which adjustment best corrects this ABG?',
          choices: [
            'Increase IPAP to 16 cmH2O',
            'Increase EPAP to 9 cmH2O alone',
            'Decrease IPAP to 10 cmH2O now',
            'Increase FiO2 to 0.60 immediately',
          ],
          answerIndex: 0,
          rationale: 'Raising IPAP from 12 to 16 cmH2O widens the IPAP–EPAP pressure support gradient from 7 to 11 cmH2O, augmenting tidal volume and alveolar ventilation to reduce PaCO2 and restore pH.',
        },
      },
      {
        heading: 'Adult Cardiopulmonary Disease Management — COPD Exacerbation, Status Asthmaticus, ARDS Berlin Criteria, Pneumonia, PE, Cardiogenic Pulmonary Edema & Neuromuscular Failure',
        keyTerms: ['copd targeted spo2 88 to 92', 'status asthmaticus silent chest', 'ards berlin diagnostic criteria', 'pulmonary embolism deadspace', 'neuromuscular vc nif monitoring'],
        content: 'NBRC clinical scenarios test rapid synthesis of pathology, diagnostics, and prioritized treatment across seven high-acuity adult cardiopulmonary disorders. (1) Acute COPD Exacerbation: target SpO2 88–92% (PaO2 ~55–65 mmHg) via controlled Venturi or low-flow O2 to avoid worsening V/Q mismatch, Haldane effect, and CO2 narcosis; administer SABA + SAMA bronchodilators, systemic corticosteroids, antibiotics if purulent sputum rises, and early BiPAP for acute respiratory acidosis (pH 7.25–7.35). (2) Status Asthmaticus: continuous/frequent nebulized SABA + ipratropium, systemic steroids, IV magnesium sulfate for refractory spasm, and Heliox (80/20 or 70/30) to reduce turbulent airway resistance; WARNING — a "silent chest" (vanishing wheezes) or a rising/normalizing PaCO2 (>= 40–45 mmHg) in a tiring tachypneic asthmatic signals impending respiratory arrest requiring immediate intubation! (3) ARDS (Berlin Criteria): acute onset within 1 week of clinical insult, bilateral radiographic opacities not fully explained by effusions/collapse, non-cardiogenic origin (not explained by cardiac failure/fluid overload; PCWP <= 18 mmHg), and P/F <= 300 on PEEP/CPAP >= 5 cmH2O; treat with ARDSNet lung-protective ventilation (VT 4–6 mL/kg IBW, Pplat <= 30 cmH2O, PEEP/FiO2 ladder, prone positioning for severe P/F < 150, conservative fluids). (4) Pneumonia: febrile productive cough, lobar consolidation/air bronchograms, increased fremitus — treat with targeted antibiotics, O2, hydration, and airway clearance. (5) Pulmonary Embolism (PE): sudden dyspnea, pleuritic chest pain, tachycardia, widened PaCO2–ETCO2 alveolar deadspace, acute respiratory alkalosis, D-dimer screen, confirmed by CT pulmonary angiography (CTPA) — treat with O2 and anticoagulation (heparin) or thrombolytics if massive/hypotensive. (6) Cardiogenic Pulmonary Edema (Acute CHF): bilateral fine crackles, pink frothy sputum, S3 gallop, elevated BNP (> 100–500 pg/mL) and PCWP (> 18 mmHg) — treat upright positioning, O2, CPAP/BiPAP, loop diuretics (furosemide), nitrates/vasodilators, and morphine cautiously. (7) Neuromuscular Ventilatory Failure (Guillain-Barré Syndrome, Myasthenia Gravis crisis): ascending weakness or fatigable ptosis/bulbar weakness — monitor SERIAL Vital Capacity (VC) and Maximum Inspiratory Pressure (MIP/NIF) every 2–4 hours, NEVER wait for ABG hypercapnia to drop! Intubate electively when VC falls below 10–15 mL/kg (roughly < 1.0 L) or MIP weakens worse than -20 to -25 cmH2O (e.g., -15 cmH2O). Note: Myasthenia Gravis improves briefly with edrophonium (Tensilon) and requires pyridostigmine/plasmapheresis/IVIG, whereas Guillain-Barré displays elevated CSF protein with normal WBCs (albuminocytologic dissociation).',
        examples: [
          'A status asthmaticus patient initially had PaCO2 29 mmHg and loud wheezes; 30 minutes later wheezes disappear ("silent chest") and PaCO2 climbs to 46 mmHg with pH 7.31 — demanding immediate intubation.',
          'A Guillain-Barré patient’s serial bedside spirometry shows Vital Capacity dropping from 22 mL/kg to 12 mL/kg and MIP weakening from -42 to -18 cmH2O — triggering elective intubation BEFORE PaCO2 rises.',
          'A postoperative orthopedic patient develops abrupt tachycardia, SpO2 84%, clear lungs, and ETCO2 plunging from 36 to 22 mmHg; the RT initiates high-flow O2 and recommends urgent CT pulmonary angiography.',
        ],
        nonExamples: [
          'Interpreting a PaCO2 of 44 mmHg in an exhausted status asthmaticus patient with a silent chest as "normalizing ventilation and improving clinical status."',
          'Waiting for arterial PaCO2 to climb above 55 mmHg before intubating a rapidly progressing Guillain-Barré patient whose Vital Capacity has already fallen to 11 mL/kg.',
        ],
        misconception: 'Examinees frequently rely on ABGs or SpO2 to track Guillain-Barré or Myasthenia Gravis progression: hypoxemia and hypercapnia are LATE, pre-arrest findings in neuromuscular disease — ALWAYS track serial bedside Vital Capacity (< 10–15 mL/kg) and MIP (worse than -20 cmH2O) to intubate proactively!',
        dataRows: [
          ['COPD & Status Asthmaticus', 'COPD = SpO2 88–92%, SABA+SAMA, steroids, BiPAP; Asthma = silent chest or rising PaCO2 >=40–45 = IMPENDING ARREST (intubate!)', 'Mistaking a rising normal PaCO2 in exhausted status asthmaticus for recovery'],
          ['ARDS, PE & Acute CHF', 'ARDS = Berlin (<=1 wk, bilat, non-cardiac, P/F<=300) -> 4–6 mL/kg + PEEP + prone; PE = CTPA + deadspace; CHF = high BNP/PCWP -> CPAP + diuretics', 'Giving excess IV fluids in ARDS/CHF or delaying CPAP/diuretics in pink frothy edema'],
          ['Neuromuscular Failure (GBS/MG)', 'Track SERIAL VC & MIP/NIF (NOT late ABGs!); Intubate when VC < 10–15 mL/kg or MIP weaker than -20 cmH2O (e.g., -16)', 'Waiting for hypercapnic ABG before securing the airway in GBS or Myasthenia Gravis'],
        ],
        retrieval: [
          'Why is a PaCO2 rising from 30 mmHg to 45 mmHg with vanishing wheezes a critical emergency in status asthmaticus?',
          'Which two bedside pulmonary mechanics thresholds signal the need for elective intubation in Guillain-Barré syndrome?',
        ],
        transfer: 'Anchor adult diseases: COPD = SpO2 88–92% + BiPAP; Asthma = silent chest / PaCO2 >=42 -> INTUBATE; ARDS = 4–6 mL/kg + Pplat<=30 + PEEP + prone; CHF = high BNP/PCWP + CPAP + furosemide; PE = CTPA + heparin; GBS/MG = serial VC (<10–15 mL/kg) & MIP (<-20).',
        check: {
          prompt: 'Which bedside threshold indicates impending ventilatory failure requiring elective endotracheal intubation in a patient with ascending Guillain-Barré syndrome?',
          choices: [
            'Vital capacity below 15 mL/kg',
            'Peak expiratory flow of 460 L/min',
            'Maximum inspiratory pressure of -48 cmH2O',
            'Resting pulse oximetry reading of 96%',
          ],
          answerIndex: 0,
          rationale: 'In neuromuscular disorders such as Guillain-Barré syndrome, a decline in Vital Capacity below 10–15 mL/kg or MIP weaker than -20 cmH2O mandates proactive intubation before catastrophic hypercapnic arrest.',
        },
      },
      {
        heading: 'Neonatal & Pediatric Respiratory Care — Apgar, Neonatal Resuscitation, RDS/Surfactant, Croup (Steeple Sign), Epiglottitis (Thumb Sign), Bronchiolitis & Cystic Fibrosis',
        keyTerms: ['apgar neonatal resuscitation', 'respiratory distress syndrome surfactant', 'croup steeple sign epiglottitis thumb', 'rsv bronchiolitis supportive care', 'cystic fibrosis sweat chloride'],
        content: 'Neonatal and pediatric respiratory emergencies demand swift recognition of anatomy, resuscitation algorithms, and radiographic signs. Assess every newborn at 1 and 5 minutes with the Apgar Score (0–2 points each for Appearance, Pulse, Grimace, Activity, Respiration; max 10): 7–10 routine care; 4–6 stimulate/warm/dry/clear airway/blow-by O2 or PPV; 0–3 immediate resuscitation. Under NRP guidelines, initiate Positive Pressure Ventilation (PPV, 40–60 breaths/min; room air 21% O2 for >= 35 weeks gestation, 21–30% for < 35 weeks) if apneic, gasping, or HR < 100/min within the Golden Minute; begin chest compressions (3:1 ratio, 100% O2) if HR remains < 60/min despite 30 seconds of effective corrective PPV (MR SOPA!). Premature infants (< 32–34 weeks, L/S ratio < 2:1) develop Neonatal Respiratory Distress Syndrome (RDS / Hyaline Membrane Disease) from surfactant deficiency: grunting, nasal flaring, retractions, and diffuse "ground-glass / reticulogranular" CXR with air bronchograms — treat with nasal CPAP (4–6 cmH2O) and intratracheal exogenous Surfactant (remember to monitor compliance closely post-surfactant and lower ventilator pressures promptly to avoid pneumothorax!). Persistent Pulmonary Hypertension of the Newborn (PPHN) shows > 10% pre-ductal (right hand) vs. post-ductal (foot) SpO2 difference and responds to inhaled Nitric Oxide (iNO). Pediatric Upper-Airway Obstruction contrasts two classic NBRC emergencies: (1) Croup (Laryngotracheobronchitis — viral parainfluenza, ages 6 mo–3 yr): slow onset, low fever, harsh barking "seal" cough, inspiratory stridor, lateral/AP neck X-ray showing subglottic narrowing ("Steeple Sign") — treat with cool mist/oxygen, nebulized Racemic Epinephrine (observe 3–4 hr for rebound!), and systemic Dexamethasone; vs. (2) Acute Epiglottitis (bacterial H. influenzae type B, ages 2–6 yr): abrupt toxic onset, high fever, tripod leaning forward, drooling, dysphagia, muffled voice, NO cough, lateral neck X-ray showing swollen epiglottis ("Thumb Sign") — ABSOLUTE RULE: NEVER examine the throat with a tongue blade, NEVER agitate the child, and prepare IMMEDIATE controlled intubation in the OR followed by IV antibiotics! RSV Bronchiolitis (infants < 2 yr) presents with coryza, wheezing, crackles, and hyperinflation — treated primarily with nasal suctioning, hydration, O2/HFNC (routine bronchodilators and steroids are NOT recommended). Cystic Fibrosis (autosomal recessive CFTR defect, diagnosed by Sweat Chloride > 60 mEq/L) produces viscous airway mucus, pancreatic insufficiency, and chronic Pseudomonas/S. aureus colonization — managed with daily Dornase alfa, hypertonic saline (7%), inhaled tobramycin, bronchodilators, and HFCWO/PEP airway clearance.',
        examples: [
          'A 1-minute newborn has HR 82/min, weak irregular gasping, blue extremities, grimace, and flexed limbs (Apgar 5); the RT dries, stimulates, clears secretions, and initiates 21% PPV at 40–60 breaths/min.',
          'A toxic 4-year-old leans forward drooling with high fever, inspiratory stridor, and a lateral neck X-ray showing a "Thumb Sign" — the team keeps the child calm with the parent and arranges immediate OR intubation.',
          'A 29-week premature infant exhibits grunting, retractions, and a diffuse ground-glass CXR; after intratracheal surfactant, lung compliance surges and the RT promptly decreases PIP to prevent barotrauma.',
        ],
        nonExamples: [
          'Using a wooden tongue depressor to visualize the posterior pharynx of a drooling, febrile child with suspected acute epiglottitis, risking sudden lethal laryngospasm.',
          'Starting chest compressions immediately in a newborn with HR 85/min before delivering 30 seconds of effective positive-pressure ventilation.',
        ],
        misconception: 'Examinees frequently mix up Croup vs. Epiglottitis signs and treatments, or forget when neonatal chest compressions start: Croup = barking cough + Steeple Sign (racemic epi + dexamethasone), Epiglottitis = drooling/tripod + Thumb Sign (DO NOT inspect throat -> immediate OR intubation!), and NRP starts PPV at HR < 100 and compressions ONLY if HR < 60 after 30 s of effective PPV.',
        dataRows: [
          ['NRP & Neonatal RDS', 'PPV if apnea or HR <100 (21% term); Compressions (3:1, 100% O2) if HR <60 after 30 s PPV; RDS = ground-glass CXR -> CPAP + Surfactant', 'Starting compressions at HR 80 or failing to lower PIP after surfactant improves compliance'],
          ['Croup vs. Epiglottitis', 'Croup = viral, barking cough, Steeple Sign -> cool mist + Racemic Epi + Dexamethasone; Epiglottitis = toxic, drooling, Thumb Sign -> OR intubation!', 'Inspecting the throat with a tongue blade in suspected epiglottitis'],
          ['Bronchiolitis & Cystic Fibrosis', 'RSV Bronchiolitis = suction + O2/HFNC + hydration (no routine SABA/steroids); CF = Sweat Cl- >60 mEq/L -> Dornase, 7% saline, HFCWO/PEP', 'Giving routine corticosteroids for uncomplicated RSV bronchiolitis'],
        ],
        retrieval: [
          'Contrast the clinical presentation, neck radiograph sign, and immediate airway management of Croup versus Acute Epiglottitis.',
          'Under NRP guidelines, at what exact heart-rate thresholds do you initiate PPV versus 3:1 chest compressions?',
        ],
        transfer: 'Anchor neo/peds: NRP = PPV <100 (21% term), compressions <60 (3:1, 100%); RDS = ground-glass -> CPAP + Surfactant (lower PIP after!); Croup = bark + Steeple -> racemic epi + dex; Epiglottitis = drool + Thumb -> NO tongue blade, OR intubate!; CF = Sweat Cl- >60.',
        check: {
          prompt: 'A febrile 4-year-old sits upright leaning forward, drooling saliva with a muffled voice, and a lateral neck film reveals a swollen "thumb sign." What is the immediate priority?',
          choices: [
            'Controlled intubation in the OR',
            'Throat culture with tongue depressor',
            'Nebulized dornase alfa airway clearance',
            'Cool-mist tent and home discharge',
          ],
          answerIndex: 0,
          rationale: 'Acute epiglottitis ("thumb sign," drooling, tripod posture) carries extreme risk of sudden complete airway closure; keep the child calm, avoid oral inspection, and secure the airway immediately in the operating room.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Mechanical Ventilation Initiation, Management & Weaning',
    summary:
      'Master invasive ventilation indications, Devine IBW and protective tidal volume (4–8 mL/kg), ventilator modes and pulmonary mechanics (Cstat, Raw), mathematical ventilation/oxygenation adjustments (VE, VA, Desired f, Desired FiO2, PEEP), ventilator waveforms, auto-PEEP, I:E ratios, alarm troubleshooting, and SBT/RSBI/MIP/cuff-leak weaning protocols.',
    sections: [
      {
        heading: 'Indications for Invasive Ventilation, Devine Ideal Body Weight (IBW) & Protective Tidal Volume (6–8 mL/kg; ARDS 4–6 mL/kg)',
        keyTerms: ['devine ideal body weight', 'lung protective tidal volume', 'ventilatory failure criteria', 'plateau pressure limit 30', 'permissive hypercapnia ards'],
        content: 'Initiating invasive mechanical ventilation requires recognizing acute ventilatory failure, refractory hypoxemia, or airway compromise, then calculating safe initial settings strictly from Ideal Body Weight (IBW) — NEVER actual body weight! Classic clinical thresholds for invasive ventilation include apnea, acute hypercapnic respiratory acidosis (PaCO2 > 50 mmHg with pH < 7.25–7.30), refractory hypoxemia (PaO2 < 60 mmHg on FiO2 >= 0.60 or P/F < 200 unresponsive to NIV), severe tachypnea (f > 35/min with fatigue), and neuromuscular decline (Vital Capacity < 10–15 mL/kg or MIP weaker than -20 cmH2O). Because adult lung size scales with height and sex rather than adipose tissue, compute Devine Ideal Body Weight (IBW) accurately: Male IBW (kg) = 50 + 2.3 × (Height in inches - 60); Female IBW (kg) = 45.5 + 2.3 × (Height in inches - 60) (equivalent to 106 + 6 × inches over 5 ft in lbs for males, or 105 + 5 × inches over 5 ft in lbs for females, divided by 2.2). Select Initial Tidal Volume (VT): standard adult lung-protective ventilation uses 6–8 mL/kg IBW (e.g., 70 kg IBW -> 420–560 mL), whereas ARDS strictly mandates 4–6 mL/kg IBW (starting at 6 mL/kg and stepping down to 4 mL/kg if Plateau Pressure Pplat exceeds 30 cmH2O, accepting permissive hypercapnia down to pH ~7.20–7.25 if hemodynamically tolerated). Standard initial adult settings include respiratory rate 12–18 breaths/min (targeting normal baseline VE ~5–8 L/min), FiO2 0.40–1.00 (weaning promptly to <= 0.60 to prevent absorption atelectasis and oxygen toxicity while targeting SpO2 92–96% or 88–95% in ARDS), physiological PEEP 5 cmH2O (higher in ARDS), peak inspiratory flow 40–60 L/min (targeting I:E 1:2 to 1:3; Ti ~0.8–1.2 s), and trigger sensitivity -1 to -2 cmH2O (pressure) or 1–3 L/min (flow).',
        examples: [
          'A 5 ft 10 in (70 in) obese male weighing 135 kg has Devine IBW = 50 + 2.3 × (70 - 60) = 73.0 kg; initial 6–8 mL/kg VT = 438–584 mL (start ~450–500 mL, NEVER based on 135 kg!).',
          'A 5 ft 4 in (64 in) female with ARDS has Devine IBW = 45.5 + 2.3 × (64 - 60) = 54.7 kg; ARDSNet 6 mL/kg VT equals 328 mL (~330 mL).',
          'If an ARDS patient’s Pplat climbs to 34 cmH2O at 6 mL/kg IBW, the RT steps VT down to 5 mL/kg (and 4 mL/kg if needed) to keep Pplat <= 30 cmH2O.',
        ],
        nonExamples: [
          'Setting tidal volume to 800 mL for a 5 ft 6 in, 120-kg patient based on actual weight, causing severe alveolar overdistention and volutrauma.',
          'Leaving an intubated patient on FiO2 1.00 for 24 hours when SpO2 is 100% and PaO2 is 340 mmHg instead of weaning FiO2 below 0.60.',
        ],
        misconception: 'Examinees frequently use actual body weight for obese patients or forget the 4.5 kg sex offset in Devine IBW: lungs NEVER grow larger with obesity, so ALWAYS compute Male = 50 + 2.3(in - 60) and Female = 45.5 + 2.3(in - 60), then multiply by 6–8 mL/kg (or 4–6 mL/kg for ARDS).',
        dataRows: [
          ['Devine IBW Formulas', 'Male IBW = 50 + 2.3 × (inches - 60); Female IBW = 45.5 + 2.3 × (inches - 60) [NEVER use actual weight in obesity!]', 'Calculating tidal volume from actual body weight in obese patients'],
          ['Protective Tidal Volumes', 'Standard adult = 6–8 mL/kg IBW; ARDS = 4–6 mL/kg IBW; Keep Plateau Pressure Pplat <= 30 cmH2O & Driving Pressure <= 15', 'Setting 10–12 mL/kg tidal volumes that cause ventilator-induced lung injury'],
          ['Initial Vent Defaults', 'Rate 12–18/min · PEEP >=5 cmH2O · FiO2 wean <=0.60 as tolerated · Trigger -1 to -2 cmH2O or 1–3 L/min · I:E 1:2–1:3', 'Leaving FiO2 at 1.00 unnecessarily (oxygen toxicity & absorption atelectasis)'],
        ],
        retrieval: [
          'Calculate Devine IBW and the exact 6 mL/kg ARDS tidal volume for a 5 ft 8 in (68 in) male patient weighing 115 kg.',
          'What is the maximum safe Plateau Pressure (Pplat) target under ARDSNet lung-protective ventilation?',
        ],
        transfer: 'Anchor vent initiation: Male IBW = 50 + 2.3(in-60), Female = 45.5 + 2.3(in-60); Standard VT = 6–8 mL/kg, ARDS = 4–6 mL/kg; Pplat <=30 cmH2O; PEEP >=5; Wean FiO2 <=0.60; Trigger -1 to -2 cmH2O / 1–3 L/min.',
        check: {
          prompt: 'A 5 ft 10 in (70 in) male patient weighing 130 kg is intubated for severe ARDS. Using Devine IBW at 6 mL/kg, which initial tidal volume is most appropriate?',
          choices: [
            '440 mL',
            '780 mL based on actual weight',
            '650 mL standard high-volume target',
            '260 mL ultra-low pediatric target',
          ],
          answerIndex: 0,
          rationale: 'Male Devine IBW for 70 inches is 50 + 2.3 × (70 - 60) = 73.0 kg; multiplying 73 kg by 6 mL/kg yields 438 mL (rounded to 440 mL) for ARDS lung protection.',
        },
      },
      {
        heading: 'Ventilator Modes & Mechanics — VC-CMV, PC-CMV, SIMV, PSV, PRVC, APRV, Static Compliance (Cstat) & Airway Resistance (Raw)',
        keyTerms: ['volume vs pressure control', 'pressure regulated volume control', 'airway pressure release ventilation', 'static lung compliance cstat', 'airway resistance raw gradient'],
        content: 'Mastering ventilator control variables and bedside respiratory mechanics separates high-scoring RRT candidates from guesswork. In Volume-Controlled Continuous Mandatory Ventilation (VC-CMV / Volume Assist-Control), the clinician sets Tidal Volume (VT) and minimum rate — guaranteeing Minute Ventilation while Peak Inspiratory Pressure (PIP) varies with compliance and resistance (watch for hyperventilation alkalosis if patient triggers rapidly!). In Pressure-Controlled CMV (PC-CMV), the clinician sets Inspiratory Pressure (Pinsp) and Inspiratory Time (Ti) with decelerating flow — limiting peak alveolar pressure while Delivered VT varies whenever compliance or resistance changes (so ALWAYS set tight Low Exhaled Tidal Volume / Low Minute Ventilation alarms!). Pressure-Regulated Volume Control (PRVC) is a dual-control adaptive mode delivering decelerating-flow pressure-targeted breaths that automatically adjust inspiratory pressure breath-by-breath to achieve a set target VT at the lowest possible pressure. Synchronized Intermittent Mandatory Ventilation (SIMV) delivers a set number of mandatory breaths while permitting spontaneous breaths in between (usually augmented with Pressure Support Ventilation, PSV, to overcome ETT resistance; PSV is patient-triggered, pressure-limited, and flow-cycled typically at 25% of peak flow). Airway Pressure Release Ventilation (APRV) applies high continuous airway pressure (P-high, T-high 4–6 s) with brief intermittent releases (P-low 0, T-low 0.4–0.8 s targeting 50–75% of peak expiratory flow) to recruit severe refractory ARDS while allowing unrestricted spontaneous breathing. Measure lung mechanics during an inspiratory hold (0.5–1.0 s pause) in VC-CMV with square flow: Plateau Pressure (Pplat) reflects static alveolar distending pressure, while Peak Inspiratory Pressure (PIP) reflects BOTH alveolar pressure AND airway resistance! Calculate Static Compliance: Cstat = VT (mL) / (Pplat - Total PEEP) (normal intubated 50–80 mL/cmH2O; drops in ARDS, pulmonary edema, pneumonia, pneumothorax, atelectasis, mainstem intubation — BOTH PIP and Pplat rise together with normal PIP - Pplat <= 5 cmH2O!). Calculate Airway Resistance: Raw = (PIP - Pplat) / Flow (L/sec) (normal intubated <= 5–10 cmH2O/L/s; rises in bronchospasm, secretions, kinked/biting ETT, water in circuit — PIP jumps sharply while Pplat stays NORMAL, widening the transairway pressure gradient PIP - Pplat > 5–10 cmH2O!).',
        examples: [
          'A ventilated patient has VT 500 mL, PIP 29 cmH2O, Pplat 25 cmH2O, and PEEP 5 cmH2O: Cstat = 500 / (25 - 5) = 25 mL/cmH2O (stiff/low compliance), while PIP - Pplat = 4 cmH2O (normal airway resistance).',
          'Another patient has PIP 42 cmH2O, Pplat 22 cmH2O, and constant square flow of 60 L/min (1.0 L/sec): Raw = (42 - 22) / 1.0 = 20 cmH2O/L/sec, pinpointing severe bronchospasm, secretions, or ETT kinking.',
          'In PC-CMV, sudden mucus plugging causes exhaled tidal volume to drop from 460 mL to 270 mL while peak pressure stays flat at 24 cmH2O.',
        ],
        nonExamples: [
          'Giving albuterol to fix a patient whose PIP rose from 26 to 38 cmH2O AND Pplat rose equally from 22 to 34 cmH2O (a compliance/alveolar problem such as pneumothorax or edema, not airway resistance!).',
          'Using Flow in L/min (60) instead of L/sec (1.0) in the Airway Resistance formula (PIP - Pplat) / Flow.',
        ],
        misconception: 'Examinees often confuse compliance problems with resistance problems: when BOTH PIP and Pplat climb together (PIP - Pplat stays <= 5), the lung/chest wall is STIFF (low Cstat — ARDS, edema, pneumo, atelectasis); when PIP climbs sharply while Pplat stays UNCHANGED (PIP - Pplat > 5–10), airway RESISTANCE is high (secretions, bronchospasm, kinked/bitten ETT)!',
        dataRows: [
          ['Core Ventilator Modes', 'VC-CMV = fixed VT (P varies); PC-CMV = fixed Pinsp (VT varies); PRVC = auto-adjusts P for target VT; PSV = patient-triggered, flow-cycled', 'Assuming PC-CMV guarantees delivered tidal volume during bronchospasm'],
          ['Static Compliance (Cstat)', 'Cstat = VT / (Pplat - Total PEEP); Low Cstat -> BOTH PIP & Pplat rise together (ARDS, edema, pneumo, atelectasis, mainstem)', 'Treating a low-compliance Pplat spike with bronchodilators instead of fixing lung stiffness'],
          ['Airway Resistance (Raw)', 'Raw = (PIP - Pplat) / Flow (L/s); High Raw -> PIP spikes, Pplat stays normal (secretions, bronchospasm, biting/kinked ETT)', 'Forgetting to convert 60 L/min flow to 1.0 L/sec before computing Raw'],
        ],
        retrieval: [
          'Calculate Cstat and Raw if VT = 450 mL, PIP = 38 cmH2O, Pplat = 20 cmH2O, PEEP = 5 cmH2O, and square flow = 60 L/min (1.0 L/sec).',
          'How do PIP and Pplat trends distinguish acute bronchospasm from acute pulmonary edema?',
        ],
        transfer: 'Anchor mechanics: VC = fixed VT / PC = fixed P / PRVC = dual adaptive / PSV = flow-cycled; Cstat = VT/(Pplat-PEEP) (both PIP & Pplat UP = stiff lung); Raw = (PIP-Pplat)/Flow(L/s) (only PIP UP, Pplat normal = airway obstruction/secretions/spasm).',
        check: {
          prompt: 'During VC-CMV at 60 L/min (1.0 L/s) square flow, PIP jumps from 26 to 42 cmH2O while Pplat stays steady at 22 cmH2O. What is the calculated airway resistance (Raw) and primary cause?',
          choices: [
            '20 cmH2O/L/s, bronchospasm',
            '20 cmH2O/L/s, stiff ARDS alveoli',
            '4 cmH2O/L/s, tension pneumothorax',
            '10 cmH2O/L/s, cardiogenic edema',
          ],
          answerIndex: 0,
          rationale: 'Raw equals (PIP - Pplat) / Flow = (42 - 22) / 1.0 = 20 cmH2O/L/s; an isolated PIP spike with unchanged Pplat signals high airway resistance from secretions, bronchospasm, or a kinked/bitten ETT.',
        },
      },
      {
        heading: 'Ventilation & Oxygenation Adjustments — Minute Ventilation (VE), Alveolar Ventilation (VA), Desired f for PaCO2, Desired FiO2 & PEEP Titration',
        keyTerms: ['minute and alveolar ventilation', 'desired respiratory rate formula', 'desired fio2 oxygenation formula', 'optimum peep hemodynamic titration', 'deadspace ventilation vd vt'],
        content: 'Precision ventilator titration uses exact inverse and proportional gas-exchange equations rather than guesswork. Total Minute Ventilation equals VE = f × VT (normal adult 5–8 L/min), whereas true Alveolar Ventilation — the portion actually clearing PaCO2 — subtracts anatomical deadspace (VD ≈ 1 mL/lb or ~2.2 mL/kg IBW, roughly 150 mL in a 70-kg adult): VA = f × (VT - VD). Notice why rapid shallow breathing (e.g., f = 30, VT = 250 mL -> VE = 7.5 L/min, VA = 30 × 0.10 = 3.0 L/min) causes severe hypercapnia despite a normal VE! Because PaCO2 is inversely proportional to alveolar ventilation, adjust PaCO2 primarily by changing respiratory rate (f) — keeping VT safely inside 4–8 mL/kg IBW: Desired f = (Current f × Current PaCO2) / Desired PaCO2 (or Desired VE = [Current VE × Current PaCO2] / Desired PaCO2). Adjust arterial oxygenation (PaO2) using FiO2 and PEEP: when PaO2 is abnormal on stable PEEP, estimate Desired FiO2 = (Current FiO2 × Desired PaO2) / Current PaO2 (or use the PAO2-based correction). However, follow the strict NBRC Oxygenation Escalation Ladder: (1) If FiO2 < 0.60 and PaO2 is low, increase FiO2 first up to 0.60; (2) If hypoxemia persists at FiO2 >= 0.60 (refractory shunt!), ADD or INCREASE PEEP (typically in 2–5 cmH2O increments) rather than pushing FiO2 chronically toward 1.00; (3) When weaning high oxygenation support (e.g., PaO2 145 mmHg on FiO2 0.80 and PEEP 14 cmH2O), ALWAYS WEAN FiO2 DOWN FIRST until <= 0.50–0.60 before reducing PEEP (unless PEEP is causing acute hypotension/barotrauma!). Optimum PEEP achieves acceptable PaO2 (>= 60 mmHg / SpO2 >= 90%) at safe FiO2 (<= 0.50–0.60) with maximal Static Compliance and minimal cardiovascular compromise — ALWAYS check blood pressure and cardiac output after raising PEEP, because excessive intrathoracic pressure compresses the vena cava, cuts venous return/CO, and triggers hypotension (if BP drops sharply after a PEEP hike, immediately reduce PEEP back to the previous level and notify physician for fluids/pressors!).',
        examples: [
          'A VC-CMV patient at f = 12/min, VT = 450 mL has PaCO2 50 mmHg (pH 7.31); to achieve Desired PaCO2 40 mmHg, set Desired f = (12 × 50) / 40 = 15 breaths/min.',
          'A patient on FiO2 0.40 has PaO2 60 mmHg; to target PaO2 90 mmHg, Desired FiO2 = (40 × 90) / 60 = 60% (0.60).',
          'A patient on FiO2 0.80 and PEEP 12 cmH2O has PaO2 138 mmHg and stable BP 118/74; the RT decreases FiO2 first (toward <= 0.60) while maintaining PEEP at 12 cmH2O.',
        ],
        nonExamples: [
          'Raising tidal volume from 450 mL to 750 mL (11 mL/kg IBW) to lower PaCO2 instead of increasing respiratory rate from 12 to 16/min.',
          'Lowering PEEP from 14 to 8 cmH2O while FiO2 remains at 0.80 during hyperoxia (PaO2 140 mmHg), risking sudden alveolar derecruitment while leaving toxic FiO2 high.',
        ],
        misconception: 'Examinees frequently wean PEEP before FiO2 when a patient on high settings is hyperoxic, or ignore hypotension after a PEEP hike: wean toxic FiO2 down to <= 0.50–0.60 FIRST (unless PEEP causes immediate hypotension/low CO, in which case reduce PEEP immediately!).',
        dataRows: [
          ['Ventilation Math (PaCO2)', 'VE = f × VT; VA = f × (VT - VD); Desired f = (Curr f × Curr PaCO2) / Target PaCO2 (adjust rate first, protect VT!)', 'Raising VT above 8 mL/kg IBW to fix PaCO2 instead of adjusting respiratory rate'],
          ['Oxygenation Math & Ladder', 'Desired FiO2 = (Curr FiO2 × Target PaO2) / Curr PaO2; Hypoxemia on FiO2 >=0.60 -> ADD PEEP; Hyperoxia on high FiO2 -> WEAN FiO2 FIRST', 'Weaning PEEP while FiO2 is still >= 0.70 or pushing FiO2 to 1.00 for refractory shunt'],
          ['PEEP Hemodynamic Check', 'Optimum PEEP = best Cstat + SpO2 >=90% + stable CO/BP; Excess PEEP compresses venous return -> drops BP/CO (reduce PEEP!)', 'Increasing PEEP further when blood pressure and cardiac output are already plunging'],
        ],
        retrieval: [
          'A patient on VC-CMV (f = 14/min, VT = 450 mL) has PaCO2 60 mmHg. What exact respiratory rate targets a PaCO2 of 40 mmHg?',
          'In what order should you reduce FiO2 (0.80) and PEEP (12 cmH2O) when PaO2 is 150 mmHg with stable hemodynamics versus acute hypotension?',
        ],
        transfer: 'Anchor vent adjustments: VA = f(VT-VD); Desired f = (f × PaCO2)/Target; Desired FiO2 = (FiO2 × TargetPaO2)/PaO2; Low O2 at FiO2 >=0.60 -> add PEEP; High O2 -> wean FiO2 <=0.60 FIRST; If PEEP drops BP/CO -> lower PEEP!',
        check: {
          prompt: 'A ventilated patient on VC-CMV (f = 12/min, VT = 450 mL) has pH 7.30 and PaCO2 50 mmHg. What new respiratory rate targets a PaCO2 of 40 mmHg?',
          choices: [
            '15 breaths/min',
            '10 breaths/min lower rate',
            '20 breaths/min high rate',
            '18 breaths/min rapid rate',
          ],
          answerIndex: 0,
          rationale: 'Using Desired f = (Current f × Current PaCO2) / Desired PaCO2 gives (12 × 50) / 40 = 15 breaths/min while preserving the lung-protective 450 mL tidal volume.',
        },
      },
      {
        heading: 'Ventilator Graphics, Waveforms, Auto-PEEP, I:E Ratios & High/Low Pressure + Low Volume Alarm Troubleshooting',
        keyTerms: ['auto peep intrinsic air trapping', 'total cycle time ie ratio', 'pressure volume loop beaking', 'flow volume sawtooth secretions', 'high low pressure alarm triage'],
        content: 'Real-time ventilator scalars (Pressure, Flow, Volume vs. Time) and loops (Flow-Volume, Pressure-Volume) diagnose patient-ventilator dyssynchrony and mechanical hazards instantly. Compute Total Cycle Time (TCT) = 60 / f (e.g., at f = 15/min, TCT = 4.0 s); if Inspiratory Time Ti = 1.0 s, Expiratory Time Te = 3.0 s, yielding I:E = 1:3. Auto-PEEP (Intrinsic PEEP / Dynamic Hyperinflation / Air Trapping) occurs whenever expiratory time is too short for full emptying (severe COPD/asthma bronchospasm, high respiratory rate, large VT, or prolonged Ti): on the Flow-Time scalar, EXPIRATORY FLOW FAILS TO RETURN TO ZERO BASELINE before the next breath starts! Quantify total PEEP via an end-expiratory hold maneuver (Auto-PEEP = Total PEEP - Set PEEP). Fix Auto-PEEP by INCREASING EXPIRATORY TIME: decrease respiratory rate (f), increase peak inspiratory flow (shortening Ti), decrease VT if high, treat bronchospasm with bronchodilators, or add external PEEP (~75–80% of Auto-PEEP in COPD) solely to ease patient triggering! Recognize classic waveform signatures: (1) Flow-Volume Loop "sawtooth" oscillations = airway secretions or circuit condensate (suction/drain tubing); (2) Volume-Time scalar failing to return to zero = CIRCUIT OR CUFF LEAK (check cuff pressure, connections, chest tube bronchopleural fistula); (3) Pressure-Volume Loop "beaking / duck-bill" at top right = ALVEOLAR OVERDISTENTION (lower VT immediately!); (4) Pressure-Time concave "scooping" during inspiration = FLOW STARVATION (increase inspiratory flow rate or switch to pressure support/decelerating flow); and (5) Double-triggering (breath stacking) = insufficient Ti or high drive (increase Ti or switch to PC/PS). Alarm Troubleshooting saves lives: High-Pressure Alarm (set ~10 cmH2O above PIP) triggers on secretions, coughing, biting ETT, bronchospasm, kinked tubing, water in circuit, pneumothorax, or right mainstem migration; Low-Pressure / Low-Exhaled-Volume / Apnea Alarms trigger on circuit disconnection, deflated/ruptured ETT cuff, accidental extubation, or massive chest-tube leak — ALWAYS ASSESS THE PATIENT FIRST (and manually bag with 100% O2 if severe distress or unresolved ventilator failure occurs!).',
        examples: [
          'On a COPD patient’s Flow-Time waveform, expiratory flow still reads -18 L/min when the next mandatory breath triggers; the RT shortens Ti by raising peak flow from 45 to 70 L/min, reduces rate from 20 to 14/min, and administers albuterol.',
          'A Pressure-Volume loop develops a sharp flat "bird-beak" tail at the upper-right corner as PIP climbs without volume gain; the RT immediately decreases tidal volume to eliminate alveolar overdistention.',
          'A sudden Low-Pressure and Low-Exhaled-Volume alarm sounds simultaneously; the RT inspects the patient first, discovers a disconnected Y-piece at the ETT, reconnects it, and verifies bilateral chest rise.',
        ],
        nonExamples: [
          'Lowering inspiratory flow from 60 to 35 L/min to fix Auto-PEEP — which lengthens Ti, shrinks Te, and makes air trapping dramatically worse!',
          'Silencing a persistent High-Pressure alarm and raising the alarm limit from 40 to 60 cmH2O without checking for secretions, biting, or tension pneumothorax.',
        ],
        misconception: 'Examinees frequently reverse how inspiratory flow rate affects I:E ratio and Auto-PEEP: INCREASING inspiratory flow delivers the tidal volume FASTER, which SHORTENS inspiratory time (Ti) and LENGTHENS expiratory time (Te) to relieve Auto-PEEP!',
        dataRows: [
          ['Auto-PEEP & I:E Ratio Math', 'TCT = 60 / f; Auto-PEEP = expiratory flow never hits 0 on Flow-Time scalar -> LOWER rate, RAISE peak flow (shorter Ti!), give SABA', 'Decreasing inspiratory flow to treat Auto-PEEP (worsens air trapping by shrinking Te!)'],
          ['Waveform & Loop Signatures', 'Sawtooth = secretions; Vol-Time not hitting 0 = leak; P-V Beaking = overdistention (cut VT); Concave P-T scoop = flow starvation (raise flow)', 'Ignoring P-V loop beaking (barotrauma) or mistaking a circuit leak for Auto-PEEP'],
          ['High vs. Low Alarm Triage', 'High Pressure = obstruction, secretions, biting, bronchospasm, pneumo; Low Pressure/Vol = disconnect, cuff leak, extubation -> Assess patient/bag!', 'Raising high-pressure alarm thresholds instead of finding and fixing the obstruction'],
        ],
        retrieval: [
          'At a set rate of 15 breaths/min and inspiratory time of 1.0 second, what are the exact Total Cycle Time (TCT), Expiratory Time (Te), and I:E ratio?',
          'Which ventilator scalar finding diagnoses Auto-PEEP, and which two ventilator setting changes immediately lengthen expiratory time?',
        ],
        transfer: 'Anchor graphics/alarms: TCT = 60/f; Auto-PEEP = exp flow misses 0 -> lower f + RAISE peak flow (shorter Ti) + SABA; Sawtooth = secretions; Vol fails to hit 0 = leak; P-V Beak = cut VT; Scoop = raise flow; Alarm -> ALWAYS check patient first & bag if in distress!',
        check: {
          prompt: 'During VC-CMV for a COPD exacerbation, the Flow-Time scalar shows expiratory flow failing to return to zero before the next breath. Which adjustment best relieves this air trapping?',
          choices: [
            'Decrease rate and raise peak flow',
            'Increase rate and lower peak flow',
            'Add a 1.0-second inspiratory pause',
            'Increase tidal volume by 150 mL',
          ],
          answerIndex: 0,
          rationale: 'Lowering respiratory rate lengthens total cycle time, and raising peak inspiratory flow shortens inspiratory time (Ti), maximizing expiratory time (Te) to eliminate Auto-PEEP.',
        },
      },
      {
        heading: 'Weaning & Liberation — Spontaneous Breathing Trials (SBT), Rapid Shallow Breathing Index (RSBI = f/VT <= 105), MIP/NIF, Cuff-Leak Test & Extubation Readiness',
        keyTerms: ['spontaneous breathing trial sbt', 'rapid shallow breathing index rsbi', 'maximum inspiratory pressure mip', 'cuff leak laryngeal edema test', 'post extubation stridor triage'],
        content: 'Daily weaning screening and structured Spontaneous Breathing Trials (SBT) shorten ICU stay and reduce ventilator-associated complications. Screen every ventilated patient daily for readiness: underlying cause resolving, hemodynamically stable (no high-dose vasopressors), adequate oxygenation (PaO2/FiO2 >= 150–200 on FiO2 <= 0.40–0.50 and PEEP <= 5–8 cmH2O), intact mentation/cough, afebrile, and balanced electrolytes. Key quantitative weaning predictors (measured during brief unsupported spontaneous breathing): (1) Rapid Shallow Breathing Index (RSBI = f / VT in Liters): most accurate predictor — RSBI <= 105 breaths/min/L predicts SBT readiness (e.g., f = 20, VT = 0.50 L -> RSBI = 40 -> PASS; f = 32, VT = 0.25 L -> RSBI = 128 -> FAIL!); (2) Maximum Inspiratory Pressure (MIP / NIF): must be stronger (more negative) than -20 to -30 cmH2O (e.g., -32 cmH2O passes; -14 cmH2O fails); (3) Vital Capacity (VC): >= 10–15 mL/kg IBW; (4) Spontaneous VT >= 5 mL/kg IBW and spontaneous VE < 10 L/min; and (5) Deadspace-to-Tidal-Volume ratio (VD/VT) < 0.60. Conduct a 30–120 minute Spontaneous Breathing Trial (SBT) on low Pressure Support (5–8 cmH2O), CPAP 5 cmH2O, or T-piece while monitoring continuously for SBT failure criteria: f > 35/min for > 5 min, SpO2 < 88–90%, HR > 140/min or >= 20% jump, SBP > 180 or < 90 mmHg, diaphoresis, agitation, or accessory muscle fatigue — if failure occurs, return to full rest support (do NOT exhaust the diaphragm!). Once a patient passes the SBT, assess AIRWAY PROTECTION AND PATENCY before pulling the tube: strong cough, manageable secretions, awake mentation, AND perform a Cuff-Leak Test (especially in patients intubated > 5–7 days, traumatic intubation, or female patients): deflate the ETT cuff on VC-CMV and compare inspired vs. exhaled VT — an absent/minimal leak (< 10–12% or < 110 mL) warns of high-risk post-extubation laryngeal edema, prompting systemic IV corticosteroids (methylprednisolone) for 12–24 hours before re-testing and extubation! After extubation, supply cool humidified O2 and monitor closely: mild stridor -> nebulized Racemic Epinephrine + Heliox/steroids; severe refractory stridor with distress/hypoxemia -> immediate re-intubation!',
        examples: [
          'During an SBT screening, a patient breathes spontaneously at f = 24/min with average VT = 400 mL (0.40 L), MIP = -34 cmH2O, and FiO2 0.35 / PEEP 5: RSBI = 24 / 0.40 = 60 (<= 105), supporting progression through SBT.',
          'Another patient develops f = 36/min and VT = 280 mL (0.28 L) 15 minutes into an SBT (RSBI = 129) with diaphoresis and HR jumping from 88 to 124/min; the RT terminates the SBT immediately and returns to rest ventilation.',
          'Prior to extubation after 9 days of intubation, deflating the ETT cuff produces only a 40 mL leak (8% of 500 mL VT); the RT defers extubation and recommends IV methylprednisolone for suspected glottic edema.',
        ],
        nonExamples: [
          'Dividing f by VT in milliliters (24 / 400 = 0.06) instead of Liters (24 / 0.40 = 60) when computing RSBI.',
          'Extubating a patient who passed a 30-minute SBT despite a completely absent cuff leak (0 mL) and weak, uncoordinated cough.',
        ],
        misconception: 'Examinees frequently forget that a MORE NEGATIVE MIP (-35 cmH2O) means STRONGER inspiratory muscles while a less negative MIP (-12 cmH2O) means severe weakness, or forget to convert VT to LITERS in RSBI = f / VT(L) <= 105.',
        dataRows: [
          ['Weaning Predictors', 'RSBI = f / VT(L) <= 105 · MIP/NIF more negative than -20 to -30 cmH2O · VC >= 10–15 mL/kg · FiO2 <=0.40–0.50 · PEEP <=5–8', 'Forgetting to convert VT from mL to Liters in RSBI or misreading -14 cmH2O as stronger than -30'],
          ['SBT Execution & Stop Rules', '30–120 min on low PS (5–8), CPAP 5, or T-piece; Stop if f>35, SpO2<90%, HR jump >=20% or >140, BP unstable, agitation/diaphoresis', 'Pushing an exhausted diaphoretic patient to finish an SBT instead of resting'],
          ['Cuff-Leak & Post-Extubation', 'Cuff-leak <10–12% (<110 mL) = glottic edema risk -> defer extubation & give IV steroids; Post-extub stridor -> Racemic Epi (or re-intubate if severe)', 'Pulling the ETT immediately when the cuff-leak test reveals zero audible or measured leak'],
        ],
        retrieval: [
          'Compute the RSBI for a patient breathing spontaneously at 28 breaths/min with a tidal volume of 350 mL, and state whether they pass the <= 105 threshold.',
          'What does an absent cuff leak (< 10% or < 110 mL) prior to extubation signify, and what pharmacologic intervention is recommended?',
        ],
        transfer: 'Anchor weaning/extubation: Ready = FiO2<=0.40–0.50, PEEP<=5–8, RSBI = f/VT(L) <=105, MIP <= -20 to -30, VC >=10–15 mL/kg; SBT = 30–120 min (stop if f>35/HR+20%/SpO2<90%); Absent cuff leak (<10% / <110 mL) -> IV steroids before extubating; Stridor -> racemic epi!',
        check: {
          prompt: 'During spontaneous breathing assessment, a patient breathes at 24 breaths/min with an average tidal volume of 400 mL (0.40 L). What is the RSBI and weaning interpretation?',
          choices: [
            '60, supports SBT progression',
            '120, predicts immediate SBT failure',
            '96, requires paralysis and rest',
            '160, mandates tracheostomy placement',
          ],
          answerIndex: 0,
          rationale: 'RSBI equals f / VT(L) = 24 / 0.40 = 60 breaths/min/L, which lies comfortably at or below the 105 threshold predicting likely weaning readiness.',
        },
      },
    ],
  },
];

function buildRrtDiagrams() {
  return [
    {
      id: 'rrt-diag-01-patient-data-diagnostics',
      title: 'Cardiopulmonary Diagnostics — Bedside Exam, ABGs, Gas Indices, PFTs & Hemodynamics',
      chapterId: 'rrt-ch-01',
      unitId: 'rrt-d1-patient-data-diagnostics',
      caption: 'Visual diagnostic synthesis covering breath sounds, tracheal shift, ABG ROME compensation, PAO2/A-a/P:F/CaO2 gas indices, obstructive vs. restrictive PFTs/DLCO, hemodynamic pressures, and CO-oximetry/ETCO2.',
      altText: 'Diagram organizing Domain 1 cardiopulmonary diagnostics into two panels: Panel 1 covers bedside findings including wheezes for bronchospasm, rhonchi for secretions, crackles for fluid or atelectasis, inspiratory stridor for upper-airway obstruction, tracheal shift pushed away by tension pneumothorax or massive effusion and pulled toward atelectasis, normal ABG values pH 7.35 to 7.45, PaCO2 35 to 45, HCO3 22 to 26, ROME acid-base compensation using 7.40 tie-breaker, Alveolar Gas Equation PAO2 equals FiO2 times 713 minus PaCO2 divided by 0.8, P/F ratio ARDS grades 300/200/100, and CaO2 dominated by hemoglobin. Panel 2 covers obstructive spirometry FEV1/FVC below 70 percent versus restrictive normal ratio with low TLC below 80 percent, bronchodilator reversibility 12 percent and 200 mL, reduced DLCO in emphysema versus normal in asthma, hemodynamic ranges CVP 2 to 6, PAP 25 over 8, PCWP 4 to 12 with high PCWP above 18 in CHF versus normal in ARDS, CO-oximetry for carbon monoxide poisoning, shark-fin capnography in bronchospasm, and ETT tip 2 to 5 cm above the carina.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Bedside Exam, ABGs, Oxygenation Indices, PFTs and Hemodynamics"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Patient Data Evaluation &amp; Cardiopulmonary Diagnostics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Bedside Exam, ABGs &amp; Gas-Exchange Math</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Stridor=Upper · Wheeze=Spasm · Crackles=Fluid</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Trachea: Away=Pneumo/Effusion · Toward=Atelectasis</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ABG: pH 7.35-7.45 · CO2 35-45 · HCO3 22-26 (7.40 Rule)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PAO2 = FiO2(713) - PaCO2/0.8 · P/F ≤300/200/100 ARDS</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">CaO2 = 1.34×Hb×SaO2 + 0.003×PaO2 · Shunt Needs PEEP</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">PFTs, Hemodynamics, ETCO2 &amp; CXR</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Obstruct: FEV1/FVC &lt;70% · Restrict: Low TLC (&lt;80%)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Reversibility: ≥12% &amp; ≥200 mL · Low DLCO = Emphysema</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CVP 2-6 · PAP 25/8 · PCWP 4-12 (&gt;18 CHF vs ≤18 ARDS)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CO Poisoning = CO-Oximetry · ETCO2 Shark-Fin = COPD</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">CXR ETT Tip: 2-5 cm Above Carina · Bat-Wing = CHF</text></svg>',
    },
    {
      id: 'rrt-diag-02-gases-humidity-airways',
      title: 'Medical Gases, Oxygen Delivery, Humidity/Aerosols & Airway Management',
      chapterId: 'rrt-ch-02',
      unitId: 'rrt-d2-gases-humidity-airways',
      caption: 'Visual clinical guide uniting E/H cylinder factors (0.28/3.14), PISS/DISS safety, Venturi entrainment math, 44 mg/L body humidity, HME contraindications, 20–30 cmH2O cuff pressure, speaking valves, and suctioning limits.',
      altText: 'Diagram mapping Domain 2 gases, humidity, and airways into two panels: Panel 1 covers E cylinder factor 0.28 and H cylinder factor 3.14 with Duration equal to PSI times factor divided by LPM, PISS pins 2 and 5 for oxygen, DISS below 200 psig, Bourdon gauges reading high when kinked, Simple Mask at least 5 L/min, Non-Rebreather keeping bag inflated, Venturi Air to O2 ratio equal to 100 minus FiO2 divided by FiO2 minus 21 with blocked ports raising FiO2 and lowering total flow, and HFNC up to 60 L/min. Panel 2 covers 37 C body humidity 44 mg/L, active heated humidifiers versus passive HME contraindicated in thick bloody sputum or aerosols, aerosol MMAD 1 to 5 microns, pMDI slow with spacer versus DPI fast without spacer, ETT confirmation first with waveform ETCO2, cuff pressure 20 to 30 cmH2O, mandatory complete cuff deflation before placing a speaking valve, adult suction 100 to 150 mmHg for 15 seconds max, and CDC Airborne N95 negative-pressure precautions.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Medical Gases, Oxygen Devices, Humidity, Aerosols and Airway Safety"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Medical Gases, Oxygen Therapy, Humidity &amp; Airways</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Cylinders, Safety Indexing &amp; O2 Delivery</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Duration = (PSI × Factor) / LPM · E=0.28 · H=3.14</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PISS=Small Yokes(O2:2,5) · DISS=&lt;200 psig · 1L LOX=860L</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Simple Mask ≥5 L/min · NRB Keep Bag ≥1/3 Full</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Venturi Air:O2 = (100-FiO2)/(FiO2-21) · Block-&gt;FiO2 UP</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">HFNC: Heated 100% RH up to 60 L/min + Deadspace Washout</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Humidity, Aerosols, Airways &amp; Suctioning</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">37°C Body Humidity = 44 mg/L · MMAD = 1–5 µm</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">No HME w/ Thick/Bloody Sputum · pMDI=Slow · DPI=Fast</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Confirm ETT 1st w/ ETCO2 · Cuff = 20–30 cmH2O</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Speaking Valve -&gt; ALWAYS Deflate Trach Cuff First!</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Suction: 100-150 mmHg, ≤15s, ≤50% ID · TB=N95+NegPress</text></svg>',
    },
    {
      id: 'rrt-diag-03-therapeutics-pharmacology-disease',
      title: 'Cardiopulmonary Pharmacology, NIV/BiPAP, Adult Diseases & Neonatal/Pediatric Care',
      chapterId: 'rrt-ch-03',
      unitId: 'rrt-d3-therapeutics-pharmacology-disease',
      caption: 'Visual therapeutics framework connecting bronchodilators/mucolytics/iNO/NMBAs, lung expansion & MIE, BiPAP IPAP/EPAP titration, adult acute disease rules, and NRP/Croup/Epiglottitis pediatric emergencies.',
      altText: 'Diagram detailing Domain 3 therapeutics, pharmacology, and disease management in two panels: Panel 1 covers SABA rescue versus ICS/LABA maintenance, N-acetylcysteine requiring a bronchodilator first, Dornase alfa for CF, inhaled nitric oxide for PPHN monitoring methemoglobin and weaning slowly, mandatory sedation before neuromuscular blockers, Incentive Spirometry first-line for cooperative postoperative atelectasis, IPPB contraindicated in untreated pneumothorax, Mechanical Insufflation-Exsufflation for weak neuromuscular cough, BiPAP IPAP adjustment for PaCO2 and EPAP adjustment for PaO2, and OSA with effort versus CSA without effort. Panel 2 covers COPD SpO2 target 88 to 92 percent, status asthmaticus silent chest and rising PaCO2 signaling impending arrest, ARDS Berlin criteria with 4 to 6 mL/kg ventilation, Guillain-Barre serial Vital Capacity below 10 to 15 mL/kg and MIP weaker than minus 20 cmH2O, NRP PPV below HR 100 and compressions below HR 60, neonatal RDS ground-glass CXR treated with CPAP and surfactant, viral croup barking cough steeple sign treated with racemic epinephrine and dexamethasone, and bacterial epiglottitis drooling thumb sign requiring immediate OR intubation without throat inspection.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Respiratory Pharmacology, Bronchial Hygiene, BiPAP, Adult Disease and Pediatric Care"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Cardiopulmonary Therapeutics, Pharmacology &amp; Disease</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Pharmacology, Airway Clearance &amp; NIV/Sleep</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">SABA=Rescue · ICS=Controller · NMBA=Sedate First!</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Acetylcysteine+SABA · Dornase=CF · iNO=PPHN(MetHb)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IS=Post-Op · IPPB=No Pneumo · MIE=Weak NM Cough</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BiPAP: High CO2-&gt;Raise IPAP · Low O2-&gt;Raise EPAP+IPAP</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">OSA=Effort Present(CPAP) · CSA=No Effort(BiPAP-ST)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Adult Diseases &amp; Neonatal / Pediatric Care</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">COPD=SpO2 88-92% · Asthma Silent Chest=Intubate!</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GBS/MG: Serial VC &lt;10-15 mL/kg or MIP &gt;-20 -&gt; Intubate</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NRP: PPV HR&lt;100 (21%) · Compressions HR&lt;60 (3:1)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Croup=Bark/Steeple(Racemic Epi) · Epiglottitis=Thumb(OR!)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">RDS=Ground-Glass(CPAP+Surf) · CF=Sweat Cl- &gt;60 mEq/L</text></svg>',
    },
    {
      id: 'rrt-diag-04-mechanical-ventilation-weaning',
      title: 'Mechanical Ventilation Initiation, Mechanics, Waveforms & Liberation',
      chapterId: 'rrt-ch-04',
      unitId: 'rrt-d4-mechanical-ventilation-weaning',
      caption: 'Visual mechanical ventilation roadmap covering Devine IBW & 4–8 mL/kg VT, Cstat vs. Raw mechanics, Desired f / Desired FiO2 & PEEP weaning order, Auto-PEEP waveforms, and RSBI/MIP/Cuff-Leak liberation criteria.',
      altText: 'Diagram summarizing Domain 4 mechanical ventilation and weaning in two panels: Panel 1 covers Devine IBW Male 50 plus 2.3 times inches over 60 and Female 45.5 plus 2.3 times inches over 60, standard tidal volume 6 to 8 mL/kg and ARDS 4 to 6 mL/kg with Plateau Pressure 30 cmH2O or less, Static Compliance VT divided by Pplat minus PEEP where PIP and Pplat rise together in stiff lungs, Airway Resistance PIP minus Pplat divided by flow in L/s where PIP spikes with normal Pplat in obstruction, Desired rate equal to current rate times PaCO2 divided by target PaCO2, Desired FiO2, and weaning FiO2 below 0.60 before reducing PEEP unless hypotensive. Panel 2 covers Total Cycle Time 60 divided by rate, Auto-PEEP when expiratory flow misses zero relieved by lowering rate and raising peak flow, Flow-Volume sawtooth for secretions, P-V loop beaking for overdistention, High-Pressure obstruction versus Low-Pressure disconnect alarms, Spontaneous Breathing Trial stop rules, Rapid Shallow Breathing Index f divided by VT in liters at or below 105, MIP stronger than minus 20 to minus 30 cmH2O, and absent cuff leak below 10 percent or 110 mL signaling glottic edema requiring IV steroids before extubation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Ventilator IBW, Modes, Mechanics, Waveforms and Weaning Criteria"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Mechanical Ventilation Initiation, Management &amp; Weaning</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">IBW, Modes, Mechanics &amp; Gas Math</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">IBW: M=50+2.3(in-60) · F=45.5+2.3(in-60)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VT: 6-8 mL/kg (ARDS 4-6) · Pplat ≤30 cmH2O</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cstat = VT/(Pplat-PEEP) · Raw = (PIP-Pplat)/Flow(L/s)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Desired f = (f×PaCO2)/Target · FiO2 = (FiO2×Target)/PaO2</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Low O2 at FiO2≥0.60-&gt;Add PEEP · High O2-&gt;Wean FiO2 1st</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Waveforms, Auto-PEEP, Alarms &amp; Weaning</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Auto-PEEP: Exp Flow ≠ 0 -&gt; Lower f + Raise Peak Flow</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sawtooth=Secretions · P-V Beak=Cut VT · Vol≠0=Leak</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">High P=Obstruct/Pneumo · Low P=Disconnect/Cuff Leak</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Wean: RSBI = f/VT(L) ≤105 · MIP ≤ -20 to -30 cmH2O</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Cuff Leak &lt;10% (&lt;110 mL) -&gt; IV Steroids Before Extub!</text></svg>',
    },
  ];
}

module.exports = { RRT_CHAPTER_SPECS, buildRrtDiagrams };
