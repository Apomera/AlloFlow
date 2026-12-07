'use strict';

// 150 Original NBRC TMC / RRT Items — Domains 3 & 4 (75 each = 150)
// D3: Cardiopulmonary Therapeutics, Pharmacology & Disease Management (Topics 3.1–3.5 x 15 = 75)
// D4: Mechanical Ventilation Initiation, Management & Weaning (Topics 4.1–4.5 x 15 = 75)

const RRT_ITEMS_D3_D4 = [
  // =========================================================================
  // DOMAIN 3 — TOPIC 3.1: Respiratory Pharmacology (15 items)
  // =========================================================================
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which rapid-onset bronchodilator class stimulates airway smooth-muscle receptors via intracellular cAMP within 5 minutes as first-line rescue therapy for acute bronchospasm?",
    answer: "Short-acting beta-2 agonist (albuterol)",
    distractors: ["Inhaled corticosteroid (fluticasone)", "Long-acting muscarinic antagonist (tiotropium)", "Recombinant DNA mucolytic (dornase alfa)"],
    rationale: "Short-acting beta-2 agonists (albuterol, levalbuterol) relax bronchial smooth muscle rapidly via adenyl cyclase/cAMP elevation and serve as the primary acute rescue agent.",
    wrongReasons: [
      "Inhaled corticosteroids suppress chronic eosinophilic airway inflammation over days to weeks and provide zero immediate acute bronchodilation.",
      "Long-acting muscarinic antagonists like tiotropium provide slow-onset 24-hour COPD maintenance rather than 5-minute acute asthma rescue.",
      "Dornase alfa enzymatically cleaves thick extracellular DNA strands in cystic fibrosis mucus without directly relaxing bronchial smooth muscle.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Midway through a 2.5 mg nebulized albuterol treatment, an elderly COPD patient’s heart rate jumps from 88/min to 124/min with new tremors and palpitations. What is the immediate respiratory therapist action?",
    answer: "Stop therapy, monitor ECG, and notify physician",
    distractors: ["Double albuterol dose to finish quickly", "Switch immediately to nebulized racemic epinephrine", "Ignore tachycardia unless heart rate hits 180"],
    rationale: "A heart-rate jump exceeding 20 bpm (or > 120/min with palpitations/arrhythmias) signals clinically significant beta-1 sympathetic toxicity; pause the treatment, monitor closely, and discuss dose reduction or levalbuterol/ipratropium with the physician.",
    wrongReasons: [
      "Doubling the albuterol dose amplifies beta-adrenergic cardiac stimulation, dangerously worsening tachyarrhythmias, myocardial oxygen demand, and hypokalemia.",
      "Racemic epinephrine carries potent non-selective beta-1 and alpha stimulation that drives heart rate and blood pressure even higher.",
      "Waiting until heart rate hits 180/min exposes an elderly cardiopulmonary patient to acute myocardial ischemia or ventricular arrhythmias.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why does FDA asthma safety guidance strictly warn against prescribing a Long-Acting Beta-2 Agonist (LABA such as salmeterol) as standalone monotherapy in persistent asthma?",
    answer: "Masks worsening inflammation and raises mortality risk",
    distractors: ["Triggers immediate fatal pulmonary embolism", "Destroys endogenous alveolar surfactant stores", "Causes severe irreversible bradycardia in adults"],
    rationale: "LABA monotherapy relaxes smooth muscle without treating underlying airway inflammation, masking silent exacerbation progression and increasing asthma-related hospitalizations and deaths; always pair a LABA with an ICS in asthma.",
    wrongReasons: [
      "Long-acting beta-2 agonists relax bronchial airways and do not promote venous thromboembolism or acute pulmonary artery clots.",
      "Surfactant depletion occurs in premature neonatal RDS and acute lung injury rather than from inhaled maintenance beta-agonist therapy.",
      "Beta-adrenergic agonists stimulate sympathetic cardiac receptors and tend to cause mild tachycardia rather than irreversible bradycardia.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Which inhaled anticholinergic agent blocks M3 muscarinic receptors to prevent vagal bronchoconstriction and is commonly combined with albuterol in severe COPD exacerbations?",
    answer: "Ipratropium bromide (SAMA)",
    distractors: ["Budesonide suspension (ICS)", "Acetylcysteine solution (mucolytic)", "Vecuronium bromide (paralytic)"],
    rationale: "Ipratropium (short-acting muscarinic antagonist) blocks acetylcholine-mediated bronchoconstriction and mucus hypersecretion, providing synergistic bronchodilation alongside albuterol in acute COPD and severe asthma.",
    wrongReasons: [
      "Budesonide is an anti-inflammatory inhaled corticosteroid acting on nuclear glucocorticoid receptors rather than M3 cholinergic receptors.",
      "N-acetylcysteine chemically splits mucus disulfide bonds and can actually provoke acute bronchospasm rather than blocking vagal tone.",
      "Vecuronium is an intravenous skeletal-muscle neuromuscular blocker at the nicotinic motor endplate rather than an inhaled bronchodilator.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient with narrow-angle glaucoma receives nebulized ipratropium via an ill-fitting face mask and complains of sudden blurred vision and unilateral eye pain. What caused this adverse effect?",
    answer: "Anticholinergic mist dilated the pupil",
    distractors: ["Oxygen flow dried out the retinal artery", "Beta-2 stimulation constricted the iris", "Alveolar hypoxia triggered optic neuritis"],
    rationale: "Ipratropium aerosol escaping from a leaky face mask onto the cornea blocks ocular muscarinic receptors, causing mydriasis and acute angle-closure glaucoma; use a mouthpiece or protective eye goggles!",
    wrongReasons: [
      "Low-flow nebulizer oxygen cannot dry the internal retinal artery behind the eye or trigger sudden unilateral angle-closure ocular pain.",
      "Ipratropium is an antimuscarinic agent causing pupil dilation (mydriasis), not a beta-2 agonist causing pupillary constriction.",
      "Transient nebulizer hypoxemia does not produce acute unilateral painful blurred vision immediately after mask anticholinergic leakage.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A physician orders nebulized N-acetylcysteine (Mucomyst) for a patient with severe tenacious mucus plugging. Which medication MUST be administered beforehand or concurrently?",
    answer: "A short-acting bronchodilator such as albuterol",
    distractors: ["Intravenous succinylcholine muscle relaxant", "Nebulized hypertonic 10% sodium chloride", "Inhaled nitric oxide at 20 ppm"],
    rationale: "N-acetylcysteine breaks disulfide mucus bonds effectively but is a potent airway irritant that triggers acute bronchospasm; ALWAYS pre-treat or co-administer a bronchodilator!",
    wrongReasons: [
      "Succinylcholine causes total skeletal muscle paralysis and apnea for emergent intubation and has zero role in routine mucolytic nebulization.",
      "Hypertonic saline is itself an osmotic airway irritant that can worsen rather than prevent N-acetylcysteine-induced bronchospasm.",
      "Inhaled nitric oxide dilates pulmonary capillaries rather than preventing bronchial smooth-muscle constriction from irritant mucolytics.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "How does Dornase alfa (Pulmozyme) thin viscous airway secretions specifically in patients with Cystic Fibrosis?",
    answer: "Cleaves extracellular neutrophil DNA strands",
    distractors: ["Splits mucoprotein sulfhydryl disulfide bonds", "Blocks muscarinic submucosal gland secretion", "Lowers alveolar phospholipid surface tension"],
    rationale: "Dornase alfa is recombinant human DNase that hydrolyzes sticky extracellular DNA released by degenerating neutrophils in purulent cystic fibrosis sputum (administer alone in approved nebulizers; never mix with other drugs).",
    wrongReasons: [
      "Breaking mucoprotein disulfide bonds is the chemical mechanism of N-acetylcysteine rather than recombinant human DNase.",
      "Inhibiting submucosal cholinergic gland stimulation describes anticholinergic agents like ipratropium or tiotropium rather than dornase alfa.",
      "Lowering alveolar surface tension is the biophysical action of exogenous pulmonary surfactant in neonatal RDS rather than dornase alfa.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A term newborn with Persistent Pulmonary Hypertension of the Newborn (PPHN) receives 20 ppm Inhaled Nitric Oxide (iNO). Which two toxicities must the respiratory therapist monitor continuously?",
    answer: "Methemoglobin levels and nitrogen dioxide (NO2)",
    distractors: ["Serum digoxin levels and carbon monoxide", "Carboxyhemoglobin and serum potassium spikes", "Platelet counts and systemic hypertension"],
    rationale: "iNO selectively dilates ventilated pulmonary capillaries via cGMP, but oxidizes hemoglobin into methemoglobin (keep < 2–5%) and reacts with O2 to form toxic lung-injuring NO2 (keep < 2–3 ppm); always wean gradually!",
    wrongReasons: [
      "Digoxin toxicity and carbon monoxide have no biochemical link to inhaled nitric oxide delivery in neonatal pulmonary hypertension.",
      "Nitric oxide generates methemoglobin rather than carboxyhemoglobin and does not trigger acute life-threatening serum potassium surges.",
      "iNO acts locally in pulmonary vessels without causing systemic arterial hypertension because hemoglobin rapidly inactivates it in blood.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "Why must Inhaled Nitric Oxide (iNO) be weaned gradually downward (down to 1–5 ppm) rather than shut off abruptly once a neonate’s oxygenation improves?",
    answer: "Abrupt stop triggers rebound pulmonary hypertension",
    distractors: ["Sudden shutoff causes instant alveolar surfactant loss", "Gradual weaning prevents acute systemic hypertension", "Abrupt cessation induces severe metabolic alkalosis"],
    rationale: "Exogenous iNO downregulates endogenous endothelial nitric oxide synthase; abruptly discontinuing iNO causes violent rebound pulmonary vasoconstriction, right-to-left shunting, and profound hypoxemia.",
    wrongReasons: [
      "Discontinuing nitric oxide affects pulmonary vascular smooth muscle tone rather than destroying alveolar phospholipid surfactant layers.",
      "Because iNO is inactivated immediately by hemoglobin, stopping it causes pulmonary rather than systemic arterial pressure surges.",
      "Acid-base rebound during sudden iNO withdrawal produces hypoxemic lactic acidosis rather than severe metabolic alkalosis.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Immediately after instilling exogenous intratracheal surfactant (poractant alfa) into a 28-week preterm infant on PC-CMV, tidal volumes jump sharply and SpO2 reaches 100%. What ventilator adjustment is urgent?",
    answer: "Promptly decrease PIP and wean FiO2",
    distractors: ["Increase PIP by 8 cmH2O to expand bases", "Discontinue PEEP completely to prevent collapse", "Turn off ventilator and suction deeply now"],
    rationale: "Surfactant lowers alveolar surface tension and boosts lung compliance rapidly; failure to promptly step down Peak Inspiratory Pressure (PIP) and FiO2 risks pneumothorax, volutrauma, and retinopathy of prematurity!",
    wrongReasons: [
      "Increasing PIP further after compliance suddenly improves delivers massive overdistending tidal volumes and causes immediate neonatal pneumothorax.",
      "Removing PEEP completely allows newly recruited surfactant-treated premature alveoli to collapse back down rapidly at end-expiration.",
      "Deep tracheal suctioning immediately after surfactant instillation removes the expensive instilled drug before it distributes across alveoli (delay suctioning >= 1–2 hr unless obstructed).",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which electrolyte disturbance is a classic high-risk complication of continuous high-dose beta-2 agonist nebulization (such as 10–15 mg/hr albuterol) in status asthmaticus?",
    answer: "Hypokalemia (intracellular potassium shift)",
    distractors: ["Severe life-threatening hyperkalemia", "Profound acute hypercalcemia", "Rapid serum sodium elevation"],
    rationale: "Beta-2 stimulation activates Na+/K+-ATPase pumps that drive extracellular potassium into skeletal muscle cells, causing hypokalemia (and mild hyperglycemia) that can trigger cardiac arrhythmias.",
    wrongReasons: [
      "Beta-2 agonists LOWER rather than raise serum potassium (in fact, high-dose albuterol is clinically used to treat hyperkalemia); succinylcholine causes hyperkalemia.",
      "Albuterol does not mobilize bone calcium stores or induce acute hypercalcemia during status asthmaticus treatment.",
      "Continuous beta-agonist therapy primarily shifts serum potassium and glucose levels rather than causing acute hypernatremia in asthma.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "A patient with 45% total body surface area burns from 5 days ago requires rapid-sequence intubation. Why is the depolarizing paralytic succinylcholine CONTRAINDICATED?",
    answer: "Risks catastrophic hyperkalemic cardiac arrest",
    distractors: ["Fails to cross normal blood-brain barriers", "Induces permanent irreversible airway bronchospasm", "Eliminates all sedative activity of propofol"],
    rationale: "Major burns (> 24–48 hr old), crush injuries, and denervation upregulate extrajunctional nicotinic receptors; depolarizing them with succinylcholine floods massive potassium into blood, causing fatal hyperkalemic arrest (use rocuronium instead!).",
    wrongReasons: [
      "Neuromuscular blockers act peripherally at skeletal motor endplates rather than requiring central nervous system penetration across the blood-brain barrier.",
      "Succinylcholine’s primary lethal hazard in subacute burn victims is massive potassium efflux and ventricular fibrillation rather than irreversible bronchospasm.",
      "Succinylcholine acts solely on skeletal muscle receptors and does not pharmacologically antagonize intravenous sedatives like propofol.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "What bedside monitoring method quantifies depth of neuromuscular blockade during a continuous cisatracurium or vecuronium infusion in severe ARDS?",
    answer: "Train-of-Four peripheral nerve stimulation",
    distractors: ["Peak expiratory flow spirometry", "Bilateral radial Modified Allen testing", "Serial sweat chloride iontophoresis"],
    rationale: "Train-of-Four (TOF) stimulation delivers four electrical pulses to the ulnar or facial nerve and counts muscle twitches (typically targeting 1–2 of 4 twitches) to avoid excessive overdose and prolonged ICU weakness.",
    wrongReasons: [
      "Peak expiratory flow requires voluntary maximal patient coughing effort, which is impossible in a completely paralyzed ventilated patient.",
      "The Modified Allen Test checks ulnar artery collateral hand perfusion prior to arterial puncture rather than neuromuscular junction blockade.",
      "Sweat chloride iontophoresis diagnoses cystic fibrosis CFTR dysfunction and has no role in monitoring ICU paralytic infusions.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why is nebulized Racemic Epinephrine uniquely effective for acute viral croup and post-extubation subglottic stridor?",
    answer: "Alpha vasoconstriction shrinks mucosal edema",
    distractors: ["Cleaves thick bacterial DNA strands in larynx", "Paralyzes laryngeal vocal folds open permanently", "Blocks histaminic receptors for 48 hours"],
    rationale: "Racemic epinephrine stimulates alpha-1 vascular receptors in swollen subglottic mucosa, rapidly constricting capillaries and shrinking airway edema (monitor patient 3–4 hours afterward for rebound swelling!).",
    wrongReasons: [
      "Enzymatic cleavage of extracellular neutrophil DNA is the action of dornase alfa in cystic fibrosis rather than racemic epinephrine.",
      "Racemic epinephrine reduces submucosal vascular swelling through alpha constriction without paralyzing intrinsic laryngeal airway musculature.",
      "Racemic epinephrine is a short-acting adrenergic vasoconstrictor (lasting ~1–2 hours with rebound risk), not a 48-hour antihistamine.",
    ],
  },
  {
    unit: 3, topicId: "3.1", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which pharmacologic agent is administered intravenously in severe refractory status asthmaticus to relax bronchial smooth muscle by inhibiting calcium influx?",
    answer: "Intravenous magnesium sulfate",
    distractors: ["Intravenous furosemide loop diuretic", "Intravenous naloxone opioid antagonist", "Intravenous heparin anticoagulant"],
    rationale: "IV magnesium sulfate (typically 2 g over 20 minutes in adults) antagonizes smooth-muscle calcium channels, providing valuable adjunctive bronchodilation in life-threatening asthma unresponsive to initial SABA/steroids.",
    wrongReasons: [
      "Furosemide induces diuresis to relieve cardiogenic pulmonary edema rather than relaxing severe asthmatic bronchial smooth muscle.",
      "Naloxone competitively reverses acute opioid-induced medullary respiratory center depression rather than treating inflammatory asthmatic bronchial smooth-muscle constriction.",
      "Heparin prevents clot propagation in pulmonary embolism and has no bronchodilating effect in status asthmaticus.",
    ],
  },

  // =========================================================================
  // DOMAIN 3 — TOPIC 3.2: Lung Expansion & Airway Clearance (15 items)
  // =========================================================================
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "An alert, cooperative adult 8 hours after open abdominal surgery exhibits mild bibasilar atelectasis and decreased breath sounds. Which FIRST-LINE lung expansion therapy should the RT initiate?",
    answer: "Incentive spirometry (Sustained Maximal Inspiration)",
    distractors: ["Intermittent positive pressure breathing (IPPB)", "Mechanical insufflation-exsufflation device", "High-frequency chest wall oscillation vest"],
    rationale: "Incentive spirometry encourages slow, deep Sustained Maximal Inspirations (3–5 second hold, 10 breaths/hr) that increase transpulmonary pressure physiologically and is first-line for cooperative postoperative atelectasis.",
    wrongReasons: [
      "IPPB is reserved only for patients unable to generate an adequate deep breath on their own (Vital Capacity < 10–15 mL/kg) and carries positive-pressure hazards.",
      "Mechanical insufflation-exsufflation clears secretions in weak neuromuscular cough rather than serving as first-line postoperative atelectasis prophylaxis.",
      "HFCWO vests mobilize copious secretions in cystic fibrosis or bronchiectasis and are painful and unindicated over a fresh open abdominal incision.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "When instructing a postoperative patient on a volume-oriented incentive spirometer, what breathing maneuver produces maximal alveolar recruitment?",
    answer: "Slow deep inspiration with 3–5 second hold",
    distractors: ["Rapid forceful exhalation through mouthpiece", "Fast shallow panting at 35 breaths/min", "Quick gasp followed by immediate hard cough"],
    rationale: "Slow laminar inspiration through the mouthpiece prevents turbulent airway resistance and maximizes volume distribution to dependent bases, while a 3–5 second end-inspiratory hold recruits collapsed alveoli.",
    wrongReasons: [
      "Incentive spirometry is strictly an INSPIRATORY sustained maximal inflation maneuver; forcefully blowing out through the mouthpiece does not recruit alveoli.",
      "Fast shallow panting ventilates only upper conducting deadspace without generating the transpulmonary pressure required to reopen collapsed basilar alveoli.",
      "A quick gasp without an end-inspiratory pause fails to sustain alveolar opening long enough for collateral ventilation recruitment.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which clinical finding constitutes an ABSOLUTE contraindication to initiating Intermittent Positive Pressure Breathing (IPPB)?",
    answer: "Untreated tension pneumothorax",
    distractors: ["Mild postoperative bibasilar atelectasis", "Stable neuromuscular Vital Capacity of 11 mL/kg", "History of controlled seasonal allergic rhinitis"],
    rationale: "Delivering positive airway pressure into a patient with an untreated pneumothorax forces additional air across the pleural tear, rapidly converting it into a lethal tension pneumothorax unless a chest tube is first placed.",
    wrongReasons: [
      "Postoperative atelectasis in a weak patient unable to perform incentive spirometry is actually a classic clinical indication for IPPB.",
      "Reduced Vital Capacity (< 10–15 mL/kg) from neuromuscular weakness preventing deep inspiration is a primary indication for IPPB.",
      "Controlled allergic rhinitis poses zero barotrauma risk and is not a contraindication to positive-pressure lung expansion therapy.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "During an IPPB treatment for severe atelectasis, the patient’s delivered tidal volume is far lower than target because the machine cycles off prematurely as soon as peak pressure reaches 15 cmH2O. How should the RT adjust IPPB settings?",
    answer: "Decrease inspiratory flow or raise cycling limit",
    distractors: ["Increase inspiratory flow to maximum speed", "Make trigger sensitivity harder at -6 cmH2O", "Disconnect mouthpiece seal to create a leak"],
    rationale: "Excessive inspiratory flow creates high airway resistance spikes that hit the pressure-cycling limit early before adequate volume enters; slowing flow (or cautiously raising pressure toward 20 cmH2O) boosts delivered VT.",
    wrongReasons: [
      "Increasing inspiratory flow further raises frictional pressure spikes, making the pressure-cycled IPPB unit terminate even sooner with smaller tidal volume.",
      "Making trigger sensitivity harder (-6 cmH2O) forces excessive inspiratory work of breathing without increasing volume once the breath starts.",
      "Creating a mouthpiece leak prevents the IPPB machine from ever reaching its cycling pressure, causing prolonged continuous gas flow instead of normal cycling.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "While administering IPPB, the machine fails to cycle off into exhalation and continues blowing steady gas into the circuit indefinitely. What is the most common bedside cause?",
    answer: "System or mouthpiece air leak",
    distractors: ["Severe patient bronchospasm obstructing flow", "Mucus plug occluding the main bronchus", "Pressure limit dialed too low at 8 cmH2O"],
    rationale: "Because IPPB is pressure-cycled, a loose mouthpiece seal, nose leak, deflated cuff, or cracked tubing prevents circuit pressure from reaching the preset peak cycling threshold, stalling the breath in inspiration.",
    wrongReasons: [
      "Severe bronchospasm spikes airway pressure rapidly, causing the IPPB machine to cycle OFF prematurely rather than staying stuck in inspiration.",
      "A mainstem mucus plug dramatically raises resistance and terminates inspiration early at tiny volumes rather than preventing cycling.",
      "A very low cycling pressure limit (8 cmH2O) is reached almost instantly, causing premature short breaths rather than continuous non-cycling flow.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How does Positive Expiratory Pressure (PEP, 10–20 cmH2O) therapy mobilize deep peripheral mucus plugs in bronchiectasis and cystic fibrosis?",
    answer: "Splints airways and drives collateral airflow",
    distractors: ["Applies -40 cmH2O negative tracheal suction", "Injects hypertonic fluid directly into alveoli", "Triggers rapid reflexive glottic closure"],
    rationale: "Exhaling against 10–20 cmH2O resistance prevents premature small-airway collapse and forces air through collateral channels (pores of Kohn and canals of Lambert) behind secretions to push plugs centrally toward huff coughing.",
    wrongReasons: [
      "Generating -40 cmH2O negative exsufflation describes Mechanical Insufflation-Exsufflation (CoughAssist) devices rather than passive PEP expiratory valves.",
      "PEP devices are purely mechanical expiratory resistors that inject no liquid directly into alveolar spaces.",
      "PEP therapy promotes controlled open-glottis forced expiration (huff coughing) rather than triggering rapid reflexive glottic closure.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which hand-held oscillating PEP airway clearance devices combine positive expiratory pressure with high-frequency intraluminal airway vibrations to shear loose tenacious secretions?",
    answer: "Acapella, Flutter, and Aerobika",
    distractors: ["Wright respirometer and Haloscale meter", "Passy-Muir valve and Biggs T-piece", "Bourdon gauge and Thorpe flowmeter"],
    rationale: "Oscillating PEP devices (Flutter gravity-dependent steel ball; Acapella and Aerobika position-independent rocker/vane valves) deliver both splinting backpressure and shearing oscillations during exhalation.",
    wrongReasons: [
      "Wright and Haloscale respirometers measure exhaled tidal volumes and minute ventilation rather than delivering oscillating airway clearance.",
      "Passy-Muir speaking valves aid tracheostomy phonation and Briggs T-pieces deliver oxygen/humidity without generating oscillating PEP.",
      "Bourdon gauges and Thorpe tubes regulate compressed medical gas flow rather than mobilizing retained bronchial mucus.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "During postural drainage for retained left lower lobe basal secretions, a neuro-ICU patient’s intracranial pressure (ICP) climbs from 15 to 26 mmHg in Trendelenburg head-down positioning. What is the immediate action?",
    answer: "Abort head-down tilt and elevate head to neutral/up",
    distractors: ["Increase manual chest percussion intensity", "Tilt bed further head-down to finish faster", "Administer nebulized N-acetylcysteine alone"],
    rationale: "Head-down Trendelenburg impairs cerebral venous drainage and spikes ICP dangerously; abort head-down positioning immediately, raise the head of bed >= 30 degrees, and switch to non-Trendelenburg modified clearance.",
    wrongReasons: [
      "Vigorous manual percussion during elevated ICP spikes intrathoracic pressure further and risks catastrophic acute cerebral herniation.",
      "Tilting the patient further head-down accelerates venous congestion inside the skull and drops Cerebral Perfusion Pressure dangerously.",
      "Nebulized N-acetylcysteine without a bronchodilator provokes violent coughing and bronchospasm that spike intracranial pressure even higher.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "To drain retained secretions specifically from the posterior basal segments of BOTH lower lobes during standard Chest Physiotherapy (CPT), how should an otherwise stable patient be positioned?",
    answer: "Prone with hips elevated ~18 inches (Trendelenburg)",
    distractors: ["Sitting upright leaning slightly backward", "Supine flat on back with knees flexed", "High Fowler’s upright leaning over table"],
    rationale: "Gravity postural drainage places the target lung segment uppermost; posterior basal lower lobe segments require prone head-down positioning (~30° Trendelenburg / 18-inch bed elevation) when no contraindications exist.",
    wrongReasons: [
      "Sitting upright leaning backward drains the anterior segments of the upper lobes rather than posterior basal lower lobes.",
      "Supine flat positioning drains anterior upper-lobe segments and fails to place posterior lower bases above the main bronchi.",
      "High Fowler’s upright leaning forward drains posterior upper-lobe lung segments rather than gravity-dependent lower-lobe basal segments.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Which airway clearance modality uses an inflatable garment pulsing rapid external thoracic compressions to mobilize secretions simultaneously across all lung lobes regardless of patient positioning, especially in Cystic Fibrosis?",
    answer: "High-Frequency Chest Wall Oscillation (HFCWO)",
    distractors: ["Single-lobe manual postural drainage", "Volume-oriented incentive spirometry", "Continuous positive airway pressure mask"],
    rationale: "HFCWO ('The Vest') generates rhythmic external chest-wall oscillations (5–20 Hz) that shear mucus off airway walls throughout every lobe simultaneously without requiring Trendelenburg positioning.",
    wrongReasons: [
      "Manual postural drainage treats one or two anatomical segments at a time and relies heavily on gravity-assisted positioning.",
      "Incentive spirometry promotes slow deep inhalation for atelectasis prevention rather than oscillating chest-wall secretion clearance.",
      "CPAP splints alveoli open statically with continuous pressure rather than delivering rhythmic high-frequency thoracic wall vibrations.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A C5 quadriplegic patient with Peak Cough Flow of 150 L/min struggles to clear thick mucus despite regular suctioning. Which therapy generates simulated effective cough flows (+40 / -40 cmH2O)?",
    answer: "Mechanical Insufflation-Exsufflation",
    distractors: ["Unheated bland aerosol face tent", "Standard volume incentive spirometer", "10 cmH2O passive PEP mouthpiece alone"],
    rationale: "Mechanical Insufflation-Exsufflation inflates the lungs deeply (+30 to +40 cmH2O) and shifts rapidly to negative pressure (-30 to -40 cmH2O), generating high expiratory cough velocities (> 270 L/min) in neuromuscular weakness.",
    wrongReasons: [
      "A bland aerosol face tent supplies only cool mist and adds zero expiratory velocity to compensate for paralyzed abdominal cough muscles.",
      "An incentive spirometer requires intact deep inspiratory effort and cannot generate forceful expiratory mucus expulsion in quadriplegia.",
      "Passive PEP requires strong voluntary huff coughing afterward, which fails when Peak Cough Flow sits well below 270 L/min.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "What is the key technique difference between a Forced Expiration Technique ('huff cough') and a traditional hard closed-glottis cough in a patient with severe COPD or bronchiectasis?",
    answer: "Huffing keeps vocal cords open preventing collapse",
    distractors: ["Huffing uses maximal Valsalva straining pressure", "Huffing requires exhaling strictly through the nose", "Huffing doubles pleural pressure to snap airways shut"],
    rationale: "Open-glottis huffing ('fogging a mirror') generates lower peak pleural pressures than violent closed-glottis coughing, minimizing dynamic airway compression and fatigue while moving secretions centrally.",
    wrongReasons: [
      "Maximal closed-glottis Valsalva straining occurs during violent traditional coughing, which collapses floppy emphysematous bronchi and causes syncope.",
      "Huff coughing is performed forcefully through an open mouth and open glottis rather than through narrow nasal passages.",
      "Doubling pleural pressure collapses unstable airways ahead of secretions, directly contradicting the protective mechanics of open-glottis huffing.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "In what optimal sequence should a Cystic Fibrosis patient combine daily inhaled medications and airway clearance therapy (HFCWO/PEP)?",
    answer: "Bronchodilator -> Hypertonic saline -> Clearance -> Inhaled antibiotic",
    distractors: ["Inhaled antibiotic -> Clearance -> Bronchodilator -> Saline", "Clearance -> Inhaled antibiotic -> Bronchodilator -> Saline", "Hypertonic saline -> Antibiotic -> Bronchodilator -> Clearance"],
    rationale: "Opening airways first (SABA), hydrating/thinning mucus (hypertonic saline/dornase), clearing secretions (HFCWO/PEP), and administering inhaled antibiotics (tobramycin) LAST ensures maximal drug penetration into clean airways!",
    wrongReasons: [
      "Administering expensive inhaled antibiotics first causes most of the drug to sit on thick mucus and be coughed right back out during clearance.",
      "Performing airway clearance before bronchodilators and hydrating aerosols makes mucus harder to shear loose and increases bronchospasm risk.",
      "Inhaling hypertonic saline without pre-treating with a bronchodilator frequently triggers acute airway narrowing in cystic fibrosis.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "Which clinical scenario represents a clear contraindication to manual chest percussion and HFCWO vest compression over the thorax?",
    answer: "Active hemoptysis and unstable flail rib fractures",
    distractors: ["Stable chronic cystic fibrosis with daily sputum", "Chronic bronchiectasis producing 45 mL/day mucus", "Mild stable outpatient asthma in remission"],
    rationale: "Active frank hemoptysis, unstable thoracic spine/rib fractures, severe thrombocytopenia/coagulopathy, and recent thoracic surgical flaps contraindicate percussive chest-wall vibration due to hemorrhage and injury risk.",
    wrongReasons: [
      "Stable cystic fibrosis with copious daily sputum is the primary evidence-based indication for HFCWO vest therapy.",
      "Chronic bronchiectasis producing over 25–30 mL/day of retained secretions benefits directly from regular airway clearance modalities.",
      "Stable asthma without copious secretions simply lacks an indication rather than presenting a traumatic hemorrhagic contraindication.",
    ],
  },
  {
    unit: 3, topicId: "3.2", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How does Autogenic Drainage mobilize secretions without requiring any external mechanical device?",
    answer: "Uses controlled breathing at low, mid, and high lung volumes",
    distractors: ["Applies 25 cmH2O continuous facial mask pressure", "Relies solely on gravity head-down tilting", "Alternates mechanical +40 and -40 cmH2O pressures"],
    rationale: "Autogenic Drainage uses three disciplined self-guided breathing phases—unsticking (low lung volumes), collecting (tidal mid volumes), and evacuating (high volumes)—to shear secretions smoothly to central airways.",
    wrongReasons: [
      "Applying 25 cmH2O external mask pressure requires a powered positive-pressure ventilator or BiPAP unit rather than unassisted breathing.",
      "Gravity-assisted head-down tilting defines classic postural drainage rather than unassisted active volume-tiered autogenic breathing control.",
      "Alternating mechanical +40 and -40 cmH2O airway pressures describes Mechanical Insufflation-Exsufflation rather than unassisted Autogenic Drainage.",
    ],
  },

  // =========================================================================
  // DOMAIN 3 — TOPIC 3.3: Noninvasive Ventilation & Sleep Medicine (15 items)
  // =========================================================================
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A patient with acute hypercapnic COPD exacerbation is placed on BiPAP (IPAP 14 cmH2O, EPAP 5 cmH2O, FiO2 0.30). Repeat ABG shows pH 7.29, PaCO2 64 mmHg, PaO2 70 mmHg. What adjustment is indicated?",
    answer: "Increase IPAP to 18 cmH2O",
    distractors: ["Increase EPAP to 10 cmH2O alone", "Decrease IPAP to 10 cmH2O", "Increase FiO2 to 0.70 alone"],
    rationale: "Raising IPAP from 14 to 18 cmH2O widens the Pressure Support gradient (IPAP - EPAP) from 9 to 13 cmH2O, boosting tidal volume and alveolar ventilation to clear excess PaCO2 and normalize pH.",
    wrongReasons: [
      "Raising EPAP alone from 5 to 10 cmH2O shrinks Pressure Support from 9 to 4 cmH2O, worsening hypoventilation and driving PaCO2 dangerously higher.",
      "Lowering IPAP reduces delivered tidal volume support directly and deepens acute hypercapnic respiratory acidosis rapidly.",
      "PaO2 is already adequate at 70 mmHg for COPD; escalating FiO2 to 0.70 fails to address hypercapnia and risks worsening V/Q mismatch and CO2 retention.",
    ],
    mathCheck: () => {
      if (18 - 5 !== 13 || 14 - 5 !== 9) throw new Error('Expected PS 9 -> 13');
    },
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient on BiPAP (IPAP 14 cmH2O, EPAP 5 cmH2O, FiO2 0.40) has pH 7.39, PaCO2 42 mmHg, and PaO2 52 mmHg. Which adjustment improves oxygenation while preserving current ventilation?",
    answer: "Raise EPAP to 8 and IPAP to 17",
    distractors: ["Raise EPAP to 8 while keeping IPAP at 14", "Lower EPAP to 3 and raise IPAP to 18", "Keep EPAP at 5 and drop IPAP to 10"],
    rationale: "Increasing EPAP (+3 cmH2O) recruits alveoli to raise PaO2, while simultaneously raising IPAP by the exact same +3 cmH2O (14 -> 17) keeps Pressure Support steady at 9 cmH2O so PaCO2 stays normal!",
    wrongReasons: [
      "Raising EPAP to 8 without adjusting IPAP cuts Pressure Support from 9 to 6 cmH2O, causing tidal volume to drop and PaCO2 to climb.",
      "Lowering EPAP collapses alveoli further and worsens hypoxemia, while widening PS unnecessarily causes respiratory alkalosis.",
      "Dropping IPAP lowers ventilation without providing alveolar PEEP/EPAP recruitment to fix the low PaO2 of 52 mmHg.",
    ],
    mathCheck: () => {
      if (14 - 5 !== 17 - 8) throw new Error('Expected constant PS = 9');
    },
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Which acute adult cardiopulmonary condition has the strongest evidence for initial Continuous Positive Airway Pressure (CPAP 5–10 cmH2O) to lower preload/afterload and clear alveolar fluid?",
    answer: "Cardiogenic pulmonary edema",
    distractors: ["Massive upper gastrointestinal bleeding", "Apneic opioid overdose coma", "Untreated bilateral tension pneumothorax"],
    rationale: "In acute cardiogenic pulmonary edema, mask CPAP recruits flooded alveoli, increases FRC, and elevates intrathoracic pressure to reduce left ventricular preload and transmural afterload rapidly.",
    wrongReasons: [
      "Active upper gastrointestinal hemorrhage risks massive vomiting and lethal pulmonary aspiration under a sealed positive-pressure mask.",
      "Apneic opioid coma requires naloxone and bag-mask/endotracheal ventilation because CPAP supplies zero mandatory breaths or airway protection.",
      "Untreated pneumothorax is an absolute contraindication to any positive airway pressure prior to chest tube decompression.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "After 45 minutes on BiPAP for COPD exacerbation, the patient becomes increasingly somnolent, unable to clear copious secretions, and repeat ABG worsens to pH 7.21, PaCO2 78 mmHg. What is the mandatory action?",
    answer: "Discontinue NIV and prepare immediate intubation",
    distractors: ["Increase IPAP to 28 cmH2O and wait 2 hours", "Switch BiPAP mask to a 2 L/min nasal cannula", "Administer IV lorazepam to reduce anxiety"],
    rationale: "Worsening encephalopathy, inability to protect the airway/clear secretions, and deteriorating acidemia (pH 7.21) signify NIV failure; never delay endotracheal intubation once NIV fails!",
    wrongReasons: [
      "Driving IPAP to 28 cmH2O exceeds lower esophageal sphincter pressure (~20 cmH2O), causing severe gastric distention, vomiting, and aspiration in an obtunded patient.",
      "Downgrading a failing hypercapnic patient to a nasal cannula eliminates all ventilatory support and precipitates rapid hypercapnic arrest.",
      "Administering benzodiazepines further depresses central respiratory drive and mental status in a patient already heading toward respiratory arrest.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "During nocturnal BiPAP, the ventilator shows a persistent 55 L/min leak, auto-triggering, and conjunctival eye irritation around the nasal bridge. What is the optimal troubleshooting step?",
    answer: "Re-seat and properly size mask cushion gently",
    distractors: ["Pull headgear straps tightly until skin blanches", "Tape over the intentional exhalation vent holes", "Disable all disconnect and low-volume alarms"],
    rationale: "Properly sizing the cushion, floating the silicone seal gently over the face (allowing two fingers under straps), and adding a hydrocolloid nasal bridge dressing stops leaks while preventing bridge pressure ulcers.",
    wrongReasons: [
      "Over-tightening headgear crushes the silicone air cushion, paradoxically worsening leaks while causing rapid nasal-bridge skin necrosis.",
      "Blocking the intentional mask exhalation port traps exhaled CO2 inside the single-limb NIV circuit, causing lethal acute hypercapnia.",
      "Turning off NIV safety alarms blinds staff to accidental mask removal or sudden apnea without resolving the leak.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why should BiPAP IPAP generally be kept at or below 20 cmH2O whenever clinically feasible during noninvasive mask ventilation?",
    answer: "Higher pressures exceed lower esophageal sphincter tone",
    distractors: ["BiPAP turbines physically cannot exceed 20 cmH2O", "Pressures over 20 cmH2O freeze the heated humidifier", "Airways close completely when IPAP passes 20 cmH2O"],
    rationale: "Pressures exceeding ~20–25 cmH2O overcome lower esophageal sphincter opening pressure, forcing air into the stomach (aerophagia/gastric insufflation) and raising vomiting and aspiration risk.",
    wrongReasons: [
      "Hospital noninvasive ventilators can mechanically generate 30–40 cmH2O, but physiological esophageal opening pressure limits safe mask ceilings.",
      "Elevated positive mask pressure has no direct thermal effect on heated humidifier elements or water-vapor output.",
      "Positive airway pressure splints upper and lower airways OPEN rather than forcing them closed above 20 cmH2O.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "During overnight diagnostic polysomnography (PSG), airflow stops completely for 22 seconds while thoracic and abdominal effort belts continue moving vigorously inward and outward. Which sleep disorder is shown?",
    answer: "Obstructive Sleep Apnea (OSA)",
    distractors: ["Central Sleep Apnea (CSA)", "Normal REM dreaming variation", "Primary nocturnal asthma attack"],
    rationale: "Absent airflow paired with CONTINUED thoracoabdominal respiratory effort definitively identifies Obstructive Sleep Apnea caused by pharyngeal soft-tissue collapse.",
    wrongReasons: [
      "Central Sleep Apnea exhibits absent airflow accompanied by completely ABSENT chest and abdominal effort due to lost brainstem output.",
      "Complete 22-second cessation of nasal airflow with oxygen desaturation is pathological apnea, never a benign REM sleep variant.",
      "Nocturnal asthma produces prolonged expiratory wheezing and chest tightness rather than repetitive 22-second zero-airflow obstructive pauses.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "A chronic heart failure patient’s polysomnogram demonstrates repetitive 20-second cessations of nasal airflow with completely FLAT thoracic and abdominal effort channels. What condition is diagnosed?",
    answer: "Central Sleep Apnea (CSA)",
    distractors: ["Obstructive Sleep Apnea (OSA)", "Primary snoring without hypopnea", "Obesity hypoventilation hyperpnea"],
    rationale: "Simultaneous cessation of both nasal airflow and thoracoabdominal effort reflects temporary loss of medullary respiratory drive, defining Central Sleep Apnea (often tied to Cheyne-Stokes CHF or opioids).",
    wrongReasons: [
      "Obstructive Sleep Apnea preserves active paradoxical chest and abdominal muscular effort throughout the apneic airflow pause.",
      "Primary benign snoring involves continuous noisy pharyngeal airflow without complete 20-second flat-effort central apneic pauses.",
      "Obesity hypoventilation involves daytime hypercapnia and predominantly obstructive sleep hypoventilation rather than pure flat-effort central apneas.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "An adult’s 6-hour diagnostic polysomnogram records 132 obstructive apneas and 78 hypopneas. Calculate the Apnea-Hypopnea Index (AHI) and classify severity.",
    answer: "35 events/hr — severe OSA",
    distractors: ["22 events/hr — moderate OSA", "13 events/hr — mild OSA", "4 events/hr — normal study"],
    rationale: "AHI = (132 + 78) / 6 hours = 210 / 6 = 35 events/hr; standard adult cutoffs classify Mild 5–14, Moderate 15–29, and Severe >= 30 events/hr.",
    wrongReasons: [
      "Twenty-two events/hr divides only the 132 apneas by 6 hours while erroneously omitting the 78 hypopneas.",
      "Thirteen events/hr counts only the 78 hypopneas divided by 6 hours while dropping all 132 obstructive apneas.",
      "Four events/hr falls in the normal range (< 5/hr) and wildly underestimates 210 total respiratory events over 6 hours.",
    ],
    mathCheck: () => {
      if ((132 + 78) / 6 !== 35) throw new Error('Expected AHI 35');
    },
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "What is the gold-standard first-line medical therapy for Moderate-to-Severe Obstructive Sleep Apnea (AHI >= 15/hr) to maintain pneumatic upper-airway splinting?",
    answer: "Nocturnal CPAP mask",
    distractors: ["Nocturnal 2 L/min nasal oxygen alone", "Daily nebulized albuterol at bedtime", "Emergency surgical tracheostomy first"],
    rationale: "Continuous Positive Airway Pressure (CPAP) creates a continuous pneumatic splint across the collapsing oropharynx, eliminating apneas, arousals, daytime somnolence, and nocturnal hypoxemia.",
    wrongReasons: [
      "Low-flow supplemental oxygen alone fails to prevent mechanical upper-airway collapse and can prolong apneic episodes and worsen hypercapnia.",
      "Bronchodilators act on lower bronchial smooth muscle and cannot splint open redundant pharyngeal soft tissue during sleep.",
      "Tracheostomy is an extreme last resort rarely needed today because noninvasive CPAP effectively resolves pharyngeal obstruction.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A home CPAP user complains of severe dry mouth, nasal congestion, and air rushing out of the mouth every night while wearing a nasal-only mask. Which two adjustments best restore adherence?",
    answer: "Add heated humidification and chin strap or full-face mask",
    distractors: ["Eliminate humidifier and raise CPAP to 20 cmH2O", "Switch off CPAP during REM sleep hours", "Tape the mask exhalation port completely shut"],
    rationale: "Mouth leaks strip nasal moisture and drop effective pharyngeal splinting pressure; adding heated humidification plus a chin strap (or switching to an oronasal full-face mask) fixes dryness and restores pressure.",
    wrongReasons: [
      "Removing humidity and hiking pressure to 20 cmH2O worsens mouth leakage, mucosal drying, and patient intolerance.",
      "REM sleep carries maximal pharyngeal muscle atonia and the worst obstructive apneas, making CPAP most critical during REM.",
      "Sealing the intentional mask exhalation vent causes dangerous CO2 rebreathing and violates basic single-limb PAP safety.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "Why is Adaptive Servo-Ventilation (ASV) CONTRAINDICATED in a patient with Central Sleep Apnea and symptomatic chronic heart failure with Left Ventricular Ejection Fraction (LVEF) <= 45%?",
    answer: "Associated with increased cardiovascular mortality",
    distractors: ["Fails to deliver positive pressure above 4 cmH2O", "Induces acute severe bronchial asthma attacks", "Causes rapid systemic hyperkalemia overnight"],
    rationale: "Landmark clinical trial data (SERVE-HF) demonstrated higher all-cause and cardiovascular mortality with ASV in symptomatic HFrEF patients with LVEF <= 45%, making it contraindicated in this subgroup.",
    wrongReasons: [
      "ASV dynamically varies pressure support well above 4 cmH2O across breath cycles rather than being pressure-limited.",
      "Adaptive Servo-Ventilation does not provoke allergic or inflammatory bronchial smooth-muscle constriction in heart failure patients.",
      "Noninvasive nocturnal servo-ventilation does not directly drive extracellular serum potassium concentrations into acute toxic ranges.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why is BiPAP-ST (Spontaneous/Timed mode with a backup rate) required rather than plain CPAP for a patient with severe Central Sleep Apnea or Obesity Hypoventilation Syndrome?",
    answer: "Delivers mandatory breaths during apneic pauses",
    distractors: ["Uses zero expiratory positive airway pressure", "Operates without any facial mask interface", "Eliminates need for any humidification"],
    rationale: "Because central apnea involves zero patient inspiratory effort, plain CPAP cannot initiate a breath; BiPAP-ST triggers timed IPAP breaths automatically whenever spontaneous rate falls below the backup setting.",
    wrongReasons: [
      "BiPAP-ST retains baseline EPAP (>= 4 cmH2O) to prevent concurrent upper-airway collapse and flush CO2 through the single-limb vent.",
      "BiPAP-ST delivers positive pressure through a snug nasal or full-face mask interface just like standard CPAP.",
      "Heated humidification remains highly beneficial on BiPAP-ST to prevent mucosal drying during elevated inspiratory flows.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which bedside screening questionnaire (Snoring, Tired, Observed apnea, high blood Pressure, BMI, Age, Neck size, Gender) identifies high-risk Obstructive Sleep Apnea patients prior to surgery?",
    answer: "STOP-BANG score",
    distractors: ["APGAR newborn index", "Glasgow Coma Scale", "Mallampati IV chest index"],
    rationale: "The 8-item STOP-BANG tool rapidly screens perioperative and clinic adults for OSA risk (scores >= 3 indicate intermediate-to-high OSA risk warranting polysomnography and postoperative oximetry vigilance).",
    wrongReasons: [
      "Apgar evaluates newborn vitality at 1 and 5 minutes after delivery rather than adult perioperative sleep apnea risk.",
      "The Glasgow Coma Scale grades neurological consciousness (eye, verbal, motor responses) rather than sleep-disordered breathing.",
      "Mallampati scoring visually grades oropharyngeal visibility for intubation difficulty rather than combining snoring, BMI, neck circumference, and hypertension.",
    ],
  },
  {
    unit: 3, topicId: "3.3", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "During single-limb hospital BiPAP ventilation, why MUST an intentional exhalation leak port (whisper swivel or vented mask) remain unobstructed in the circuit?",
    answer: "Flushes exhaled CO2 continuously to prevent rebreathing",
    distractors: ["Allows room air entrainment to raise FiO2 to 1.00", "Equalizes barometric pressure during helicopter flight", "Prevents heated wire condensation inside tubing"],
    rationale: "Single-limb NIV circuits lack a separate expiratory hose back to the machine; baseline EPAP (>= 4 cmH2O) continuously washes exhaled CO2 out through the calibrated exhalation port so the patient does not rebreathe CO2.",
    wrongReasons: [
      "Entraining ambient 21% room air would dilute rather than raise FiO2 toward 1.00, and the port serves to exhaust exhaled CO2 outward.",
      "The calibrated leak port is essential at sea level on every single-limb NIV circuit for CO2 washout rather than altitude equalization.",
      "Condensation control is governed by heated-wire temperature feedback rather than the mask exhalation vent port.",
    ],
  },

  // =========================================================================
  // DOMAIN 3 — TOPIC 3.4: Adult Cardiopulmonary Disease Management (15 items)
  // =========================================================================
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "What targeted pulse oximetry (SpO2) range is recommended during an acute COPD exacerbation to correct hypoxemia safely without worsening V/Q mismatch or hypercapnic acidosis?",
    answer: "88% to 92%",
    distractors: ["98% to 100%", "78% to 82%", "95% to 100%"],
    rationale: "Titrating controlled oxygen (e.g., 24–28% Venturi mask) to SpO2 88–92% relieves dangerous hypoxemia while avoiding reversal of hypoxic pulmonary vasoconstriction, Haldane CO2 release, and worsening hypercapnia.",
    wrongReasons: [
      "Pushing SpO2 to 98–100% in chronic CO2-retaining COPD increases deadspace V/Q mismatch, triggers the Haldane effect, and raises mortality from hypercapnic acidosis.",
      "Leaving SpO2 at 78–82% exposes the patient to dangerous tissue hypoxia, pulmonary hypertension, and hypoxic cardiac arrhythmias.",
      "Targeting an SpO2 of 95–100% applies to healthy non-hypercapnic adults rather than chronic hypercapnic COPD exacerbations.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "evaluate",
    prompt: "A patient in severe status asthmaticus had loud diffuse wheezing and PaCO2 29 mmHg on arrival. Forty minutes later, wheezing vanishes ('silent chest'), the patient looks exhausted, and PaCO2 climbs to 45 mmHg (pH 7.31). What does this signify?",
    answer: "Impending respiratory arrest requiring immediate intubation",
    distractors: ["Successful bronchodilation normalizing ventilation", "Mild anxiety requiring room-air observation", "Transition into stable chronic bronchitis"],
    rationale: "In severe tachypneic status asthmaticus, vanishing breath sounds ('silent chest' from minimal air movement) and a rising/normalizing PaCO2 (>= 40–45 mmHg) signal severe ventilatory fatigue and imminent arrest!",
    wrongReasons: [
      "Successful bronchodilation relieves dyspnea and improves air entry with louder vesicular breath sounds, not silent airflow and acidemic CO2 retention.",
      "Exhaustion with pH 7.31 and a silent chest is a life-threatening airway emergency rather than benign anxiety.",
      "Status asthmaticus represents acute severe reversible airway inflammation and bronchospasm rather than instant conversion into chronic bronchitis.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "remember",
    prompt: "Under the Berlin Definition of ARDS, which four core diagnostic criteria must be satisfied simultaneously?",
    answer: "Onset <=1 wk, bilateral opacities, non-cardiac, P/F <=300 (PEEP >=5)",
    distractors: ["Onset >1 mo, unilateral lobe, PCWP >25, P/F <=400", "Chronic smoker, hyperinflation, FEV1/FVC <70%, normal PaO2", "Sudden pleuritic pain, clear CXR, elevated D-dimer, normal P/F"],
    rationale: "Berlin ARDS requires: (1) onset within 1 week of known insult, (2) bilateral chest imaging opacities, (3) respiratory failure not fully explained by cardiac failure/fluid overload, and (4) P/F <= 300 on PEEP/CPAP >= 5 cmH2O.",
    wrongReasons: [
      "Chronic onset exceeding one month, unilateral disease, and elevated PCWP > 25 mmHg point to chronic pneumonia or cardiogenic heart failure rather than ARDS.",
      "Smoking history with hyperinflation and FEV1/FVC < 70% defines chronic obstructive pulmonary disease rather than acute lung injury.",
      "Sudden pleuritic chest pain with a clear chest X-ray and elevated D-dimer describes acute pulmonary embolism rather than ARDS.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient with Severe ARDS (P/F ratio 88 mmHg) remains severely hypoxemic despite 6 mL/kg IBW tidal volume, Pplat 28 cmH2O, and PEEP 16 cmH2O. Which evidence-based positioning intervention reduces mortality?",
    answer: "Prone positioning 12–16 hours daily",
    distractors: ["Flat supine Trendelenburg positioning", "Left lateral decubitus rest only", "Upright sitting at 90 degrees continuously"],
    rationale: "Prone positioning (>= 12–16 hr/day) in severe ARDS (P/F < 150) recruits collapsed dorsal lung units, homogenizes pleural pressure gradients and V/Q matching, and provenly lowers ICU mortality.",
    wrongReasons: [
      "Trendelenburg pushes abdominal contents up against the diaphragm, compressing dependent dorsal alveoli and worsening severe ARDS hypoxemia.",
      "Lateral decubitus positioning is used for unilateral lung injury ('good lung down') rather than diffuse bilateral severe ARDS.",
      "Upright 90-degree sitting alone fails to reverse posterior dorsal alveolar collapse driven by cardiac and mediastinal weight in severe ARDS.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient with acute Guillain-Barré syndrome has ascending leg weakness. Serial bedside spirometry drops from VC 25 mL/kg and MIP -48 cmH2O down to VC 12 mL/kg and MIP -17 cmH2O while SpO2 is still 97%. What is the priority recommendation?",
    answer: "Elective endotracheal intubation and ventilation now",
    distractors: ["Wait until PaCO2 exceeds 60 mmHg before acting", "Start 2 L/min nasal cannula and recheck tomorrow", "Administer nebulized albuterol every 4 hours"],
    rationale: "Neuromuscular ventilatory failure demands proactive airway protection once Vital Capacity drops below 10–15 mL/kg or MIP weakens worse than -20 cmH2O — NEVER wait for late pre-arrest hypoxemia or hypercapnia!",
    wrongReasons: [
      "Waiting for arterial PaCO2 to climb past 60 mmHg risks sudden apneic cardiac arrest once the exhausted diaphragm collapses completely.",
      "A 2 L/min nasal cannula treats mild oxygenation deficits without supporting failing inspiratory respiratory muscles, and waiting 24 hours is fatal.",
      "Guillain-Barré causes demyelinating phrenic nerve paralysis rather than bronchial smooth-muscle constriction, so albuterol offers no benefit.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How do the diagnostic confirmations of Myasthenia Gravis crisis and Guillain-Barré syndrome differ classically on NBRC clinical simulations?",
    answer: "MG responds to edrophonium/AChR Ab; GBS shows high CSF protein",
    distractors: ["MG shows high CSF protein; GBS improves with edrophonium", "Both require sweat chloride > 60 mEq/L", "Both respond permanently to inhaled albuterol"],
    rationale: "Myasthenia Gravis attacks postsynaptic acetylcholine receptors (brief improvement with edrophonium/Tensilon, positive AChR antibodies, treated with pyridostigmine/IVIG/plasmapheresis), whereas GBS causes ascending paralysis with elevated CSF protein and normal WBCs.",
    wrongReasons: [
      "Reversing these hallmark findings confuses neuromuscular junction receptor blockade (MG) with peripheral nerve myelin inflammation (GBS).",
      "Sweat chloride > 60 mEq/L diagnoses autosomal recessive Cystic Fibrosis rather than autoimmune neuromuscular paralysis.",
      "Inhaled beta-2 agonists do not restore skeletal muscle transmission at the motor endplate or remyelinate peripheral nerves.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A postoperative knee-replacement patient develops sudden dyspnea, sharp pleuritic chest pain, tachycardia (124/min), SpO2 85%, and clear lung sounds. Which definitive diagnostic scan is ordered?",
    answer: "CT pulmonary angiography (CTPA)",
    distractors: ["Pre- and post-bronchodilator spirometry", "Overnight diagnostic polysomnography", "Lateral soft-tissue neck radiograph"],
    rationale: "Acute pleuritic pain, hypoxemia, tachycardia, and clear lungs after orthopedic surgery strongly indicate Pulmonary Embolism; CT Pulmonary Angiography (CTPA) is the gold-standard confirmatory test (or V/Q scan if contrast contraindicated).",
    wrongReasons: [
      "Spirometry evaluates chronic obstructive or restrictive airflow patterns and cannot visualize acute thromboemboli obstructing pulmonary arteries.",
      "Overnight polysomnography monitors nocturnal sleep apnea events rather than diagnosing an acute life-threatening pulmonary artery thromboembolism.",
      "Lateral soft-tissue neck films identify pediatric epiglottitis or croup rather than acute intrathoracic pulmonary vascular clots.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which serum biomarker helps rapidly differentiate acute Cardiogenic Pulmonary Edema (CHF) from non-cardiogenic pulmonary causes of dyspnea such as COPD or ARDS?",
    answer: "B-type Natriuretic Peptide (BNP)",
    distractors: ["Serum alpha-1 antitrypsin level", "Arterial carboxyhemoglobin fraction", "Sweat sodium-chloride concentration"],
    rationale: "Ventricular wall stretch during fluid overload releases BNP (> 100–500 pg/mL strongly supports CHF), whereas normal BNP (< 100 pg/mL) helps exclude acute decompensated heart failure.",
    wrongReasons: [
      "Alpha-1 antitrypsin deficiency is a genetic cause of panlobular emphysema in young nonsmokers rather than acute left ventricular stretch.",
      "Arterial carboxyhemoglobin measures toxic carbon monoxide smoke inhalation rather than acute cardiac ventricular volume overload.",
      "Pilocarpine sweat chloride testing diagnoses Cystic Fibrosis rather than differentiating acute cardiogenic pulmonary edema from COPD.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "An anxious CHF patient arrives upright gasping with pink frothy sputum, bibasilar fine crackles, SpO2 83%, and BP 168/96 mmHg. Alongside high-flow O2 and CPAP, which immediate medications relieve pulmonary edema?",
    answer: "IV loop diuretic (furosemide) and vasodilator (nitroglycerin)",
    distractors: ["Rapid 2-liter isotonic normal saline bolus", "Nebulized dornase alfa and oral antibiotics", "Continuous beta-blocker infusion and flat bedrest"],
    rationale: "Furosemide reduces intravascular volume/preload and nitroglycerin dilates venous capacitance and arterial afterload, rapidly clearing hydrostatic alveolar flooding alongside upright posture and CPAP.",
    wrongReasons: [
      "Infusing two liters of IV crystalloid fluid drastically worsens left atrial pressure and drowns alveoli further in hydrostatic pulmonary edema.",
      "Dornase alfa targets cystic fibrosis mucus DNA and oral antibiotics treat bacterial infections rather than acute left-heart fluid overload.",
      "Laying a cardiogenic edema patient flat worsens venous return/orthopnea, and aggressive beta-blockers can depress failing ventricular contractility acutely.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which adult COPD phenotype is classically associated with persistent productive cough for >= 3 months/year over 2 consecutive years, cyanosis, peripheral edema (cor pulmonale), and polycythemia?",
    answer: "Chronic bronchitis",
    distractors: ["Pure panlobular emphysema", "Allergic intermittent asthma", "Idiopathic pulmonary fibrosis"],
    rationale: "Chronic bronchitis features bronchial mucous gland hypertrophy, chronic productive cough, V/Q hypoxemia, secondary polycythemia, and hypoxic pulmonary vasoconstriction leading to right-heart failure (cor pulmonale).",
    wrongReasons: [
      "Pure emphysema involves alveolar septal destruction, barrel chest, pursed-lip breathing, cachexia, and severely reduced DLCO rather than chronic productive sputum.",
      "Intermittent allergic asthma causes episodic reversible wheezing without chronic daily sputum for two years or cor pulmonale.",
      "Idiopathic pulmonary fibrosis causes dry cough, Velcro crackles, and restrictive spirometry rather than obstructive chronic productive bronchitis.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient with unilateral massive right-sided community-acquired pneumonia develops refractory hypoxemia (SpO2 84%) while lying flat on their back. Which bedside positioning rule maximizes oxygenation?",
    answer: "Place the healthy left lung down (dependent)",
    distractors: ["Place the diseased right lung down (dependent)", "Tilt bed into 30-degree head-down Trendelenburg", "Keep patient strictly flat on back"],
    rationale: "Remember 'good lung down': gravity directs greater pulmonary capillary blood flow to the dependent lung, so placing the healthy left lung down matches maximal perfusion with best ventilation and improves PaO2.",
    wrongReasons: [
      "Placing the consolidated right lung down directs extra gravity-driven blood flow through unventilated alveoli, worsening intrapulmonary shunt and hypoxemia.",
      "Head-down Trendelenburg tilts abdominal contents against the diaphragm, compressing both lung bases and impairing arterial oxygenation.",
      "Flat supine positioning fails to exploit gravity-driven V/Q perfusion optimization in severe unilateral parenchymal bacterial pneumonia.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "A young 36-year-old nonsmoker develops severe basilar panlobular emphysema with markedly reduced DLCO and mild hepatic cirrhosis. Which inherited disorder explains this presentation?",
    answer: "Alpha-1 antitrypsin deficiency",
    distractors: ["CFTR chloride channel mutation", "Acquired myasthenia receptor antibody", "Primary ciliary dyskinesia defect"],
    rationale: "Alpha-1 antitrypsin (AAT) normally neutralizes neutrophil elastase; genetic AAT deficiency allows unchecked elastase destruction of lower-lobe alveoli in young nonsmokers alongside hepatic polymer accumulation.",
    wrongReasons: [
      "CFTR mutations cause cystic fibrosis with thick viscous secretions, bronchiectasis, and pancreatic insufficiency rather than isolated panlobular emphysema.",
      "Myasthenia Gravis antibodies impair postsynaptic skeletal neuromuscular junctions without destroying alveolar walls or causing hepatic cirrhosis.",
      "Primary ciliary dyskinesia impairs mucociliary clearance causing chronic sinusitis, bronchiectasis, and situs inversus rather than alpha-1 cirrhosis.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "In an acute COPD exacerbation, which triad of clinical findings (Anthonisen criteria) supports adding systemic antibiotics alongside bronchodilators and corticosteroids?",
    answer: "Worsening dyspnea, increased sputum volume, and purulence",
    distractors: ["Clear watery sputum, afebrile status, normal WBC", "Bilateral leg swelling, weight gain, elevated BNP", "Sharp pleuritic pain, normal CXR, unilateral leg calf swelling"],
    rationale: "Increased sputum purulence (especially coupled with increased sputum volume and worsening dyspnea) or need for mechanical ventilation strongly supports bacterial infection warranting antibiotic therapy in COPD exacerbations.",
    wrongReasons: [
      "Clear watery sputum without fever or leukocytosis suggests viral or non-infectious triggers that typically do not require empiric antibiotics.",
      "Peripheral edema, weight gain, and high BNP indicate decompensated heart failure fluid overload rather than bacterial airway infection.",
      "Unilateral calf swelling with pleuritic pain and a clear chest film points to deep vein thrombosis and pulmonary embolism rather than bacterial bronchitis.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "A patient with severe blunt chest trauma and a large left pneumothorax has a water-seal chest tube placed. The RT observes continuous vigorous bubbling in the water-seal chamber during BOTH inspiration and expiration. What does this signify?",
    answer: "Persistent air leak (fistula or loose tubing)",
    distractors: ["Normal expected suction regulator function", "Complete re-expansion of the left lung", "Obstructed kinked chest tube needing clamping"],
    rationale: "Continuous bubbling in the WATER-SEAL chamber (unlike gentle continuous bubbling in the suction-control chamber!) indicates an active air leak from a bronchopleural fistula or loose tubing connection — NEVER clamp a chest tube with an active air leak!",
    wrongReasons: [
      "Gentle continuous bubbling belongs in the SUCTION-CONTROL chamber, whereas continuous bubbling in the water-seal chamber always indicates an air leak.",
      "Complete lung re-expansion halts air escape so water-seal bubbling stops completely while mild respiratory tidaling remains.",
      "Clamping a chest tube during an active air leak traps escaping air inside the pleura and rapidly triggers a fatal tension pneumothorax.",
    ],
  },
  {
    unit: 3, topicId: "3.4", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "Which pharmacologic maintenance regimen aligns with NHLBI/GINA guidelines for moderate persistent asthma showing daily symptoms and nocturnal awakenings?",
    answer: "Daily ICS plus LABA controller with SABA rescue",
    distractors: ["As-needed oral prednisone tablets only", "Standalone LABA inhaler without steroid", "Daily nebulized N-acetylcysteine alone"],
    rationale: "Combining a daily Inhaled Corticosteroid (suppressing airway inflammation) with a Long-Acting Beta-2 Agonist (sustained bronchodilation) plus fast-acting rescue therapy is standard guideline-directed care for moderate persistent asthma.",
    wrongReasons: [
      "Chronic systemic oral corticosteroids carry severe long-term toxicity and are reserved for short acute exacerbation bursts or refractory severe disease.",
      "Standalone LABA monotherapy without an ICS increases severe asthma exacerbation and mortality risk and is strictly contraindicated.",
      "Nebulized N-acetylcysteine lacks anti-inflammatory asthma controller activity and commonly provokes acute bronchospasm in hyperreactive asthmatics.",
    ],
  },

  // =========================================================================
  // DOMAIN 3 — TOPIC 3.5: Neonatal & Pediatric Respiratory Care (15 items)
  // =========================================================================
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "At 1 minute of life, a term newborn has a pink trunk with blue hands/feet (acrocyanosis), heart rate 126/min, grimaces when stimulated, some limb flexion, and a slow weak cry. Calculate the Apgar score.",
    answer: "Apgar 6",
    distractors: ["Apgar 9", "Apgar 3", "Apgar 10"],
    rationale: "Scoring each component (0–2): Appearance 1 (acrocyanosis), Pulse 2 (>100/min), Grimace 1 (grimace), Activity 1 (some flexion), Respiration 1 (weak cry) = 1 + 2 + 1 + 1 + 1 = 6 (requires stimulation/airway clearing/support).",
    wrongReasons: [
      "An Apgar score of 9 would require vigorous crying, active motion, and cough/sneeze reflex (2 points each) with only acrocyanosis deducting 1 point.",
      "An Apgar score of 3 reflects severe newborn depression (heart rate < 100, limp tone, blue body, apnea) requiring full resuscitation.",
      "A perfect score of 10 requires a completely pink body and extremities plus full 2-point vigorous responses across all five categories.",
    ],
    mathCheck: () => {
      if (1 + 2 + 1 + 1 + 1 !== 6) throw new Error('Expected Apgar 6');
    },
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Within the Golden Minute of delivery, a 39-week term newborn remains apneic with a heart rate of 82/min despite warming, drying, and stimulation. What is the immediate NRP intervention?",
    answer: "Start 21% room-air PPV at 40–60 breaths/min",
    distractors: ["Begin 3:1 chest compressions on 100% O2 immediately", "Administer IV epinephrine before starting ventilation", "Place infant under a 100% oxygen hood passively"],
    rationale: "Under NRP guidelines, apnea, gasping, or HR < 100/min mandates immediate Positive Pressure Ventilation (40–60/min) initiated with 21% oxygen for term infants (>= 35 weeks) while monitoring pre-ductal right-hand SpO2.",
    wrongReasons: [
      "Chest compressions are reserved ONLY for persistent HR < 60/min AFTER 30 seconds of effective corrective PPV, never started initially at HR 82/min.",
      "IV epinephrine is indicated only if HR remains < 60/min despite 60 seconds of coordinated effective ventilation and chest compressions.",
      "Passive oxygen hood delivery provides zero lung inflation in an apneic newborn and fails to restore functional residual capacity or heart rate.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A newborn’s heart rate stays at 52/min despite 30 seconds of effective corrective Positive Pressure Ventilation (MR SOPA completed with good chest rise). What are the next NRP actions?",
    answer: "Start 3:1 compressions and raise FiO2 to 100%",
    distractors: ["Continue room-air PPV alone for 5 more minutes", "Switch to 15:2 adult compression ratio on 40% O2", "Administer nebulized albuterol via face mask"],
    rationale: "Persistent severe bradycardia (HR < 60/min) after 30 seconds of verified effective ventilation mandates coordinated 3:1 chest compressions (90 compressions + 30 breaths = 120 events/min), FiO2 escalation to 100%, and intubation consideration.",
    wrongReasons: [
      "Delaying chest compressions for 5 minutes at HR 52/min allows profound hypoxic myocardial arrest and severe brain injury.",
      "A 15:2 ratio applies to two-rescuer pediatric/child CPR rather than the 3:1 neonatal resuscitation standard prioritizing ventilation.",
      "Nebulized beta-2 agonists play zero clinical role during acute delivery-room neonatal bradycardia or cardiopulmonary resuscitation efforts.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "remember",
    prompt: "When PPV fails to move the chest of a depressed newborn, what exact sequence of ventilation corrective steps does the NRP acronym 'MR SOPA' represent?",
    answer: "Mask adjustment, Reposition, Suction, Open mouth, Pressure increase, Alternative airway",
    distractors: ["Monitor SpO2, Rate increase, Saline lavage, Oxygen 100%, PEEP, Atropine", "Manual compressions, Re-warm, Surfactant, Oral airway, Pressors, ABG", "Mask seal, Rapid bagging, Steroids, Oximetry, Prone, Albuterol"],
    rationale: "MR SOPA systematically resolves poor newborn chest rise: Mask adjustment, Reposition airway (sniffing), Suction mouth then nose, Open mouth, Pressure increase (up to 40 cmH2O), and Alternative airway (ETT or LMA).",
    wrongReasons: [
      "Saline lavage and atropine are not part of NRP ventilation corrective steps and delay securing effective chest movement.",
      "Chest compressions and surfactant never precede verifying basic mask seal, airway alignment, and adequate inflating pressure.",
      "Systemic steroids, prone positioning, and inhaled albuterol have no role in immediate delivery-room neonatal PPV troubleshooting.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "A 29-week premature infant exhibits expiratory grunting, nasal flaring, subcostal retractions, and a chest X-ray showing a diffuse 'ground-glass / reticulogranular' pattern with air bronchograms. What is the diagnosis and primary therapy?",
    answer: "Neonatal RDS — CPAP and exogenous surfactant",
    distractors: ["Transient tachypnea — antibiotics and chest tube", "Meconium aspiration — routine oral dexamethasone", "Viral bronchiolitis — high-dose IV furosemide"],
    rationale: "Surfactant deficiency in preterm neonates (< 32–34 weeks, L/S ratio < 2:1) produces alveolar collapse (ground-glass CXR and grunting to create auto-PEEP), treated with nasal CPAP (4–6 cmH2O) and intratracheal surfactant.",
    wrongReasons: [
      "Transient tachypnea of the newborn (TTN) occurs in full-term/C-section babies with streaky perihilar fluid fissures that clear within 24–72 hours without surfactant or chest tubes.",
      "Meconium aspiration occurs predominantly in post-term infants with patchy hyperinflation/atelectasis rather than preterm ground-glass surfactant deficiency.",
      "Viral bronchiolitis affects older infants (1–24 months) in winter rather than a 29-week premature newborn immediately at birth.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "A newborn with severe hypoxemia has a pre-ductal (right wrist) SpO2 of 94% and a simultaneous post-ductal (left foot) SpO2 of 78%. What hemodynamic abnormality does this 16% gradient prove?",
    answer: "Right-to-left vascular shunting (PPHN)",
    distractors: ["Normal expected newborn limb perfusion lag", "Simple left-to-right ventricular septal defect", "Isolated mild transient nasal congestion"],
    rationale: "A pre-ductal to post-ductal SpO2 drop exceeding 5–10% proves deoxygenated pulmonary arterial blood is shunting right-to-left across the patent ductus arteriosus due to high pulmonary vascular resistance in PPHN (treat with iNO and O2!).",
    wrongReasons: [
      "Healthy newborns do not exhibit a 16% arterial saturation gradient between right wrist and lower extremity once fetal transition completes.",
      "A left-to-right shunt sends oxygenated blood back into the lungs without dropping post-ductal foot oxygen saturation below right-hand saturation.",
      "Simple nasal congestion causes mild upper-airway noise without creating a differential pre- versus post-ductal cardiac shunt.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "An 18-month-old toddler develops a low-grade fever, hoarse voice, barking 'seal-like' cough, and inspiratory stridor at rest. An AP neck radiograph reveals subglottic narrowing ('Steeple Sign'). What is the diagnosis and treatment?",
    answer: "Viral croup — cool mist, racemic epinephrine, dexamethasone",
    distractors: ["Bacterial epiglottitis — emergency OR intubation immediately", "Foreign body aspiration — IV furosemide diuresis", "RSV bronchiolitis — daily nebulized dornase alfa"],
    rationale: "Laryngotracheobronchitis (viral croup, usually parainfluenza) inflames the subglottic trachea ('Steeple Sign'); treat stridor at rest with cool humidified oxygen, nebulized racemic epinephrine (observe 3–4 hr for rebound!), and dexamethasone.",
    wrongReasons: [
      "Bacterial epiglottitis presents abruptly with toxic high fever, drooling, tripod posture, absent cough, and a lateral neck 'Thumb Sign' rather than barking cough and Steeple Sign.",
      "Aspirated airway foreign bodies require urgent rigid bronchoscopy extraction rather than intravenous loop diuretic therapy.",
      "Dornase alfa is specific to cystic fibrosis DNA-rich mucus and provides zero relief for subglottic viral croup edema.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A toxic 4-year-old with high fever (39.8°C) sits leaning forward in tripod position, drooling saliva with dysphagia and muffled voice, with NO barking cough. Which bedside action is STRICTLY FORBIDDEN?",
    answer: "Inspecting the throat with a wooden tongue blade",
    distractors: ["Allowing the parent to hold child calmly upright", "Notifying anesthesia and ENT for OR intubation", "Offering blow-by humidified oxygen gently"],
    rationale: "Agitating a child with suspected acute bacterial epiglottitis ('Thumb Sign') or touching the swollen epiglottis with a tongue blade can precipitate sudden complete laryngospasm and fatal airway obstruction!",
    wrongReasons: [
      "Keeping the child calm and upright in the parent’s arms minimizes crying, turbulent airflow, and airway collapse risk while mobilizing the OR team.",
      "Immediate anesthesia and ENT mobilization for controlled operating-room endotracheal intubation is the life-saving standard of care.",
      "Gentle non-threatening blow-by humidified oxygen supports arterial oxygenation safely without provoking crying tears or sudden pharyngeal laryngospasm.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why does the American Academy of Pediatrics emphasize supportive care (nasal suctioning, hydration, oxygen/HFNC) rather than routine albuterol or corticosteroids for hospitalized infants with RSV Bronchiolitis?",
    answer: "Pathology is airway edema and mucus plugs, not smooth-muscle spasm",
    distractors: ["Albuterol causes immediate fatal surfactant destruction", "RSV infants possess zero beta-2 airway receptors", "Corticosteroids cure RSV within 60 minutes"],
    rationale: "RSV bronchiolitis obstructs tiny infant bronchioles primarily with viral epithelial sloughing, submucosal edema, and mucus debris; clinical trials show routine bronchodilators and steroids do not shorten length of stay.",
    wrongReasons: [
      "Beta-2 agonists do not destroy alveolar surfactant; they simply lack consistent efficacy against mucus-and-edema bronchiolar obstruction in RSV.",
      "Infants do possess bronchial beta receptors, but airway obstruction in viral bronchiolitis is predominantly inflammatory debris rather than smooth-muscle spasm.",
      "Systemic corticosteroids have not demonstrated clinical benefit or rapid viral cure in uncomplicated RSV bronchiolitis.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which diagnostic laboratory test and threshold confirm Cystic Fibrosis in a child presenting with chronic purulent cough, steatorrhea, nasal polyps, and failure to thrive?",
    answer: "Sweat chloride > 60 mEq/L",
    distractors: ["Amniotic fluid L/S ratio < 2.0", "Serum BNP exceeding 500 pg/mL", "Arterial methemoglobin > 15%"],
    rationale: "Defective CFTR epithelial chloride channels impair sweat-duct salt reabsorption, producing two positive pilocarpine iontophoresis sweat chloride readings > 60 mEq/L (plus CFTR genetic confirmation).",
    wrongReasons: [
      "An amniotic fluid lecithin-to-sphingomyelin (L/S) ratio below 2:1 predicts fetal lung immaturity and neonatal RDS rather than Cystic Fibrosis.",
      "Elevated BNP reflects ventricular myocardial stretch in congestive heart failure rather than CFTR ion-channel dysfunction.",
      "Elevated methemoglobin arises from topical anesthetics or nitric oxide exposure rather than inherited Cystic Fibrosis.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "What chronic pulmonary complication affects very preterm infants (< 28 weeks) who require prolonged high oxygen and mechanical ventilation beyond 28 days of life (or past 36 weeks postmenstrual age)?",
    answer: "Bronchopulmonary Dysplasia (BPD)",
    distractors: ["Acute viral laryngotracheobronchitis", "Transient tachypnea of the newborn", "Primary acute epiglottitis"],
    rationale: "Barotrauma, volutrauma, and oxygen-radical injury in immature preterm lungs cause alveolar hypoplasia, airway fibrosis, and ongoing oxygen dependence known as Bronchopulmonary Dysplasia (BPD) — prevented via gentle ventilation and targeted SpO2 90–95%.",
    wrongReasons: [
      "Viral laryngotracheobronchitis (croup) is an acute viral subglottic infection occurring in older infants and toddlers rather than chronic neonatal ventilator lung injury.",
      "Transient tachypnea of the newborn resolves spontaneously within 48–72 hours of delivery rather than causing chronic 36-week oxygen dependence.",
      "Acute epiglottitis is a fulminant bacterial supraglottic infection in older children rather than chronic preterm parenchymal injury.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why are preterm newborns maintained within a targeted SpO2 ceiling of roughly 90–95% rather than 98–100% during NICU oxygen therapy?",
    answer: "Prevents Retinopathy of Prematurity (ROP) and BPD",
    distractors: ["Prevents acute carbon monoxide accumulation", "Triggers faster closure of ventricular septal defects", "Eliminates need for umbilical venous catheters"],
    rationale: "Excessive arterial hyperoxia (PaO2 > 80–100 mmHg / SpO2 99–100%) triggers retinal vasoconstriction followed by abnormal neovascularization causing blindness (Retinopathy of Prematurity) and accelerates BPD lung damage.",
    wrongReasons: [
      "Oxygen therapy does not generate carbon monoxide; excessive arterial PaO2 injures immature developing retinal blood vessels instead.",
      "High inspired oxygen promotes ductus arteriosus constriction rather than repairing structural muscular ventricular septal defects.",
      "Targeted pulse oximetry ceilings guide safe FiO2 weaning and do not eliminate central venous access needs in critical neonates.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "A newborn delivered with scaphoid sunken abdomen, severe cyanosis, absent left breath sounds, heart sounds shifted right, and bowel loops visible in the left chest on X-ray requires resuscitation. What airway rule is CRITICAL?",
    answer: "Intubate immediately and avoid bag-mask ventilation",
    distractors: ["Deliver aggressive prolonged bag-mask PPV at 40 cmH2O", "Insert left chest tube immediately for bowel loops", "Place infant on a simple face mask at 4 L/min"],
    rationale: "Congenital Diaphragmatic Hernia (CDH) allows abdominal viscera into the chest; bag-mask ventilation inflates the intrathoracic stomach/bowel and crushes the hypoplastic lungs further — intubate immediately and insert an orogastric decompression tube!",
    wrongReasons: [
      "Aggressive bag-mask ventilation forces gas into herniated gastric and intestinal loops inside the thorax, causing immediate lethal pulmonary and mediastinal compression.",
      "Inserting a chest tube into bowel-filled pleural space risks catastrophic intestinal perforation; the herniated loops require surgical repair after stabilization.",
      "A low-flow simple face mask fails to oxygenate or ventilate a critically cyanotic CDH newborn with severe pulmonary hypoplasia.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A 2-year-old suddenly begins coughing violently and develops unilateral right-sided monophonic wheezing while eating peanuts. An expiratory chest X-ray shows right lung hyperinflation with leftward mediastinal shift. What is the definitive treatment?",
    answer: "Rigid bronchoscopy foreign-body extraction",
    distractors: ["Continuous nebulized albuterol for 6 hours", "Daily oral montelukast and home discharge", "High-frequency chest wall oscillation vest"],
    rationale: "Ball-valve air trapping behind an aspirated peanut causes unilateral hyperinflation and expiratory mediastinal shift away from the obstructed right bronchus; rigid bronchoscopy is the definitive treatment for pediatric foreign-body removal.",
    wrongReasons: [
      "Beta-2 agonists cannot dissolve or dislodge a solid aspirated peanut obstructing the right mainstem bronchus.",
      "Sending a toddler home on an oral leukotriene blocker risks complete tracheal obstruction and sudden asphyxiation if the peanut shifts.",
      "External chest-wall oscillation can dislodge an impacted foreign body upward into the subglottic trachea, causing total fatal airway blockage.",
    ],
  },
  {
    unit: 3, topicId: "3.5", practiceId: "rrt-p3-therapeutics-pharmacology-disease", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "Under current NRP guidelines, if a vigorous newborn is delivered through thick meconium-stained amniotic fluid with strong cry, good muscle tone, and HR > 100/min, what is the recommended management?",
    answer: "Stay with mother for routine care — no routine intubation",
    distractors: ["Immediate endotracheal intubation and tracheal suctioning", "Immediate 3:1 chest compressions on 100% O2", "Routine gastric lavage with normal saline"],
    rationale: "Updated NRP guidelines eliminated routine endotracheal suctioning for both vigorous AND non-vigorous meconium-stained newborns; vigorous infants receive routine drying and observation with the mother, while non-vigorous infants receive timely initial steps and PPV.",
    wrongReasons: [
      "Routine tracheal intubation and meconium suctioning delays necessary care, causes laryngeal trauma/vagal bradycardia, and showed zero reduction in Meconium Aspiration Syndrome.",
      "A vigorous infant with heart rate > 100/min and strong cry has zero indication for chest compressions or 100% oxygen.",
      "Routine saline gastric lavage is not an NRP resuscitation step and provokes vagal bradycardia and vomiting.",
    ],
  },

  // =========================================================================
  // DOMAIN 4 — TOPIC 4.1: Invasive Indications, Devine IBW & Protective VT (15 items)
  // =========================================================================
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Calculate Devine Ideal Body Weight (IBW) for a 5 ft 10 in (70 in) adult male weighing 132 kg who requires emergent intubation for acute respiratory failure.",
    answer: "73.0 kg",
    distractors: ["132.0 kg", "68.5 kg", "84.0 kg"],
    rationale: "Male Devine IBW equals 50 + 2.3 × (inches - 60) = 50 + 2.3 × 10 = 73.0 kg; adult lungs scale strictly with height and sex, NEVER with excess adipose body weight!",
    wrongReasons: [
      "Using actual body weight of 132 kg dramatically overestimates lung size and leads to catastrophic ventilator-induced volutrauma.",
      "A value of 68.5 kg corresponds to the female Devine formula (45.5 + 2.3 × 10) rather than the male base constant of 50 kg.",
      "Eighty-four kg corresponds roughly to a 6 ft 3 in (75 in) male rather than a 5 ft 10 in (70 in) male.",
    ],
    mathCheck: () => {
      if (Math.round((50 + 2.3 * (70 - 60)) * 10) !== 730) throw new Error('Expected 73.0 kg');
    },
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Calculate Devine Ideal Body Weight (IBW) for a 5 ft 4 in (64 in) adult female weighing 98 kg admitted with severe septic pneumonia.",
    answer: "54.7 kg",
    distractors: ["59.2 kg", "98.0 kg", "45.5 kg"],
    rationale: "Female Devine IBW equals 45.5 + 2.3 × (inches - 60) = 45.5 + 2.3 × 4 = 45.5 + 9.2 = 54.7 kg (supporting 6–8 mL/kg standard VT of ~330–440 mL).",
    wrongReasons: [
      "A figure of 59.2 kg applies the male base constant of 50 kg (50 + 9.2) instead of the female base constant of 45.5 kg.",
      "Ninety-eight kg represents actual body weight and cannot be used safely to size lung-protective mechanical ventilation tidal volumes.",
      "A weight of 45.5 kg represents a 5 ft 0 in (60 in) female without adding 2.3 kg per inch over five feet.",
    ],
    mathCheck: () => {
      if (Math.round((45.5 + 2.3 * (64 - 60)) * 10) !== 547) throw new Error('Expected 54.7 kg');
    },
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A 5 ft 6 in (66 in) female (Devine IBW 59.3 kg, actual weight 110 kg) is intubated for severe ARDS. What is her recommended initial ARDSNet tidal volume at 6 mL/kg IBW?",
    answer: "355 mL (~350–360 mL)",
    distractors: ["660 mL (~650–670 mL)", "480 mL (~475–485 mL)", "240 mL (~235–245 mL)"],
    rationale: "Multiplying Devine IBW (59.3 kg) by the ARDSNet initial target of 6 mL/kg yields 355.8 mL (~355–360 mL), keeping alveolar distention low and Plateau Pressure <= 30 cmH2O.",
    wrongReasons: [
      "Six hundred sixty mL multiplies 6 mL/kg by actual body weight (110 kg), exposing this patient’s 59-kg lungs to severe barotrauma and volutrauma.",
      "Four hundred eighty mL represents 8 mL/kg IBW, which exceeds the strict 4–6 mL/kg ARDSNet protective lung threshold.",
      "Two hundred forty mL equals 4 mL/kg IBW, which is stepped down to only if Pplat exceeds 30 cmH2O rather than being the initial starting volume.",
    ],
    mathCheck: () => {
      const ibw = 45.5 + 2.3 * (66 - 60);
      if (Math.round(ibw * 6) !== 356) throw new Error(`Expected ~356 mL, got ${ibw * 6}`);
    },
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A 6 ft 0 in (72 in) male with normal lungs (Devine IBW 77.6 kg) undergoes intubation for elective neurosurgery. Which initial tidal volume range matches standard 6–8 mL/kg IBW protection?",
    answer: "465 to 620 mL",
    distractors: ["780 to 950 mL", "300 to 360 mL", "650 to 800 mL"],
    rationale: "Male Devine IBW for 72 inches is 50 + 2.3 × 12 = 77.6 kg; multiplying by 6 mL/kg gives 465.6 mL and by 8 mL/kg gives 620.8 mL.",
    wrongReasons: [
      "Volumes of 780 to 950 mL correspond to outdated 10–12 mL/kg settings proven to cause alveolar overdistention and ventilator-induced lung injury.",
      "Volumes of 300 to 360 mL sit near 4 mL/kg, risking progressive atelectasis and unnecessary hypercapnia in normal surgical lungs (especially harmful with neurosurgical ICP control).",
      "Six hundred fifty to 800 mL exceed 8 mL/kg IBW for a 77.6 kg patient and elevate shear stress unnecessarily.",
    ],
    mathCheck: () => {
      const ibw = 50 + 2.3 * (72 - 60);
      if (Math.round(ibw * 6) !== 466 || Math.round(ibw * 8) !== 621) throw new Error('Expected 466-621 mL');
    },
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Under NHLBI ARDSNet lung-protective mechanical ventilation protocols, what is the maximum safe Plateau Pressure (Pplat) ceiling to minimize barotrauma and mortality?",
    answer: "30 cmH2O or less",
    distractors: ["45 cmH2O or less", "15 cmH2O or less", "50 cmH2O or less"],
    rationale: "Maintaining end-inspiratory Plateau Pressure <= 30 cmH2O (and Driving Pressure Pplat - PEEP <= 15 cmH2O) limits transpulmonary alveolar overdistention and is a core ARDSNet survival target.",
    wrongReasons: [
      "Allowing Pplat up to 45 cmH2O exposes stiff ARDS alveoli to severe volutrauma, pneumothorax, and heightened mortality.",
      "Fifteen cmH2O is the target ceiling for Driving Pressure (Pplat minus PEEP), not total static Plateau Pressure (which includes PEEP of 10–16 cmH2O).",
      "A 50 cmH2O static alveolar pressure risks immediate alveolar rupture, subcutaneous emphysema, and hemodynamic collapse.",
    ],
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "An ARDS patient ventilated at 6 mL/kg IBW (420 mL) and PEEP 14 cmH2O registers a Plateau Pressure (Pplat) of 34 cmH2O with pH 7.36. What is the priority ARDSNet adjustment?",
    answer: "Step tidal volume down toward 4–5 mL/kg IBW",
    distractors: ["Increase tidal volume to 8 mL/kg immediately", "Drop PEEP straight to 0 cmH2O instantly", "Raise high-pressure alarm limit to 55 cmH2O"],
    rationale: "When Pplat exceeds 30 cmH2O in ARDS, step VT down in 1 mL/kg increments (to a floor of 4 mL/kg) to bring Pplat <= 30 cmH2O while raising rate cautiously and accepting permissive hypercapnia if needed.",
    wrongReasons: [
      "Increasing tidal volume to 8 mL/kg drives Plateau Pressure even higher above 38 cmH2O and worsens ventilator-induced lung injury.",
      "Dropping PEEP from 14 straight to 0 cmH2O causes catastrophic alveolar derecruitment and lethal refractory hypoxemia.",
      "Simply raising the high-pressure alarm ignores dangerous alveolar overdistention rather than lowering Pplat safely below 30 cmH2O.",
    ],
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "During ARDSNet low-tidal-volume ventilation (4–5 mL/kg IBW), a patient’s ABG reads pH 7.26, PaCO2 58 mmHg, PaO2 76 mmHg with Pplat 29 cmH2O and stable hemodynamics. What clinical strategy allows accepting this ABG?",
    answer: "Permissive hypercapnia",
    distractors: ["Therapeutic hypocapnic alkalosis", "Inverse-ratio alveolar derecruitment", "Uncorrected metabolic acidemia"],
    rationale: "Permissive hypercapnia accepts elevated PaCO2 and mild respiratory acidemia (typically pH >= 7.20–7.25, barring elevated ICP or severe pulmonary hypertension) to protect injured ARDS lungs from high tidal volumes and Pplat > 30.",
    wrongReasons: [
      "Hypocapnic alkalosis lowers PaCO2 below 35 mmHg via excessive minute ventilation, directly opposing lung-protective ARDS volume limits.",
      "Alveolar derecruitment describes lung collapse from inadequate PEEP rather than tolerating mild hypercapnia under low tidal volumes.",
      "Here pH 7.26 is driven by elevated PaCO2 (58 mmHg) rather than uncompensated primary metabolic acidemia.",
    ],
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "In which specific critically ill patient population is permissive hypercapnia (PaCO2 55–65 mmHg) generally CONTRAINDICATED because elevated CO2 worsens the primary organ injury?",
    answer: "Severe traumatic head trauma with high ICP",
    distractors: ["Uncomplicated severe sepsis-induced ARDS", "Acute COPD exacerbation with chronic retention", "Postoperative knee arthroplasty pneumonia"],
    rationale: "Hypercapnia causes potent cerebral vasodilation, surging intracranial blood volume and spiking intracranial pressure (ICP); neuro-trauma patients with high ICP require normocapnia (PaCO2 ~35–40 mmHg).",
    wrongReasons: [
      "Sepsis-induced ARDS without intracranial pathology is the primary setting where permissive hypercapnia improves survival by protecting alveoli.",
      "Chronic COPD retainers already tolerate elevated baseline PaCO2 safely as long as arterial pH stays near their compensated range.",
      "Pneumonia without brain injury tolerates gentle permissive hypercapnia safely if needed to protect plateau pressures.",
    ],
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which ABG threshold in an acutely fatigued, somnolent adult without chronic CO2 retention indicates acute ventilatory failure warranting invasive mechanical ventilation?",
    answer: "PaCO2 >50 and pH <7.25–7.30",
    distractors: ["PaCO2 38 mmHg with pH 7.41", "PaCO2 30 mmHg with pH 7.48", "PaCO2 44 mmHg with pH 7.36"],
    rationale: "Acute hypercapnic respiratory acidosis (PaCO2 > 50 mmHg paired with falling pH < 7.25–7.30) alongside fatigue or encephalopathy defines acute ventilatory failure requiring mechanical support.",
    wrongReasons: [
      "PaCO2 38 mmHg with pH 7.41 reflects completely normal adult alveolar ventilation and acid-base balance.",
      "PaCO2 30 mmHg with pH 7.48 indicates mild respiratory alkalosis from hyperventilation rather than hypercapnic ventilatory failure.",
      "PaCO2 44 mmHg with pH 7.36 lies fully within normal adult limits and does not signal acute ventilatory failure.",
    ],
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "What initial physiological PEEP setting is standard when initiating invasive mechanical ventilation on an adult with normal lungs to preserve Functional Residual Capacity (FRC)?",
    answer: "5 cmH2O",
    distractors: ["0 cmH2O (ZEEP)", "16 cmH2O", "22 cmH2O"],
    rationale: "Because an endotracheal tube bypasses the glottis (which naturally maintains ~3–5 cmH2O intrinsic glottic backpressure), setting initial physiological PEEP at 5 cmH2O prevents basilar atelectasis and preserves FRC.",
    wrongReasons: [
      "Zero PEEP (ZEEP) allows progressive dependent alveolar collapse and cyclic opening-closing atelectrauma in intubated adults.",
      "Starting normal lungs at 16 cmH2O PEEP creates unnecessary venous-return compression, hypotension, and alveolar overdistention.",
      "PEEP of 22 cmH2O is reserved exclusively for extreme refractory severe ARDS recruitment rather than routine ventilation initiation.",
    ],
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "What standard ventilator trigger sensitivity settings allow an awake patient to initiate assisted breaths easily without causing false auto-triggering?",
    answer: "Pressure -1 to -2 cmH2O or flow 1 to 3 L/min",
    distractors: ["Pressure -8 to -10 cmH2O or flow 10 L/min", "Pressure +5 cmH2O or flow 0 L/min", "Pressure -15 cmH2O with trigger locked off"],
    rationale: "Setting pressure trigger at -1 to -2 cmH2O below baseline PEEP or flow trigger at 1–3 L/min minimizes inspiratory work of breathing while preventing false triggering from cardiac oscillations or water condensate.",
    wrongReasons: [
      "Setting -8 to -10 cmH2O forces extreme diaphragmatic fatigue just to open the inspiratory demand valve.",
      "Positive trigger settings above baseline or zero L/min cause continuous runaway auto-triggering and severe respiratory alkalosis.",
      "Locking trigger sensitivity off at -15 cmH2O creates severe patient-ventilator dyssynchrony and distress in any spontaneously breathing patient.",
    ],
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A ventilated ARDS patient has Plateau Pressure (Pplat) 24 cmH2O and PEEP 10 cmH2O. Calculate Driving Pressure (Delta P) and state whether it satisfies lung-protective limits.",
    answer: "14 cmH2O — within safe <=15 cmH2O limit",
    distractors: ["34 cmH2O — dangerously above limit", "10 cmH2O — below physiological minimum", "24 cmH2O — exceeds safe driving target"],
    rationale: "Driving Pressure equals Pplat minus PEEP (24 - 10 = 14 cmH2O), representing cyclic tidal strain (VT / Cstat); keeping Driving Pressure <= 15 cmH2O strongly correlates with improved ARDS survival.",
    wrongReasons: [
      "Thirty-four cmH2O erroneously adds PEEP to Pplat rather than subtracting PEEP from end-inspiratory Plateau Pressure.",
      "Ten cmH2O simply restates the baseline PEEP setting without computing the cyclic pressure swing from PEEP up to Pplat.",
      "Twenty-four cmH2O represents total static Plateau Pressure rather than cyclic Driving Pressure above baseline PEEP.",
    ],
    mathCheck: () => {
      if (24 - 10 !== 14) throw new Error('Expected Driving Pressure 14');
    },
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "What initial adult ventilator respiratory rate and inspiratory peak flow are typically selected to establish physiologic minute ventilation (5–8 L/min) and an I:E ratio near 1:2 to 1:3?",
    answer: "Rate 12–18/min and peak flow 40–60 L/min",
    distractors: ["Rate 6–8/min and peak flow 15 L/min", "Rate 28–34/min and peak flow 20 L/min", "Rate 22–26/min and peak flow 120 L/min"],
    rationale: "An initial rate of 12–18 breaths/min paired with 40–60 L/min peak inspiratory flow delivers protective tidal volumes in ~0.8–1.0 seconds, maintaining a comfortable I:E ratio of 1:2 to 1:3 without air trapping.",
    wrongReasons: [
      "A rate of 6–8/min causes severe initial hypoventilation, and 15 L/min flow triggers agonizing patient flow starvation and inverse I:E ratios.",
      "Starting at 28–34/min with sluggish 20 L/min flow guarantees severe inverse-ratio breath stacking and life-threatening Auto-PEEP.",
      "Excessive 120 L/min flow in normal lungs spikes peak airway pressures unnecessarily and worsens gas maldistribution.",
    ],
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "A ventilator circuit has a tubing compliance factor of 3 mL/cmH2O. During a breath where PIP minus PEEP equals 25 cmH2O on an older transport ventilator without automatic compliance compensation, how much volume is compressed inside the tubing?",
    answer: "75 mL lost to tubing compression",
    distractors: ["25 mL lost to tubing compression", "150 mL lost to tubing compression", "12 mL lost to tubing compression"],
    rationale: "Compressible volume equals Tubing Compliance × (PIP - PEEP) = 3 mL/cmH2O × 25 cmH2O = 75 mL; modern ICU ventilators measure and automatically compensate for tubing compliance during pre-use leak checks.",
    wrongReasons: [
      "Twenty-five mL assumes a 1 mL/cmH2O compliance factor rather than the stated 3 mL/cmH2O adult circuit compliance.",
      "One hundred fifty mL doubles the actual compressed volume by multiplying by 50 cmH2O instead of the 25 cmH2O delta pressure.",
      "Twelve mL dramatically understates actual ventilator circuit compression loss across a 25 cmH2O inspiratory pressure rise.",
    ],
    mathCheck: () => {
      if (3 * 25 !== 75) throw new Error('Expected 75 mL');
    },
  },
  {
    unit: 4, topicId: "4.1", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "After initiating invasive ventilation on FiO2 1.00 during emergent intubation, SpO2 immediately stabilizes at 100%. What should the therapist do next regarding FiO2?",
    answer: "Wean FiO2 promptly down toward <=0.60 targeting 92–96%",
    distractors: ["Maintain FiO2 1.00 strictly for 24 hours post-intubation", "Drop FiO2 abruptly to 0.21 without checking pulse oximetry", "Turn off PEEP completely before adjusting FiO2"],
    rationale: "Once stabilization is confirmed, promptly titrate FiO2 downward to <= 0.50–0.60 (maintaining target SpO2 92–96%, or 88–92% in COPD) to prevent absorption atelectasis and pulmonary oxygen toxicity.",
    wrongReasons: [
      "Leaving FiO2 at 1.00 unnecessarily for 24 hours washes out alveolar nitrogen, causes absorption atelectasis, and generates toxic oxygen free radicals.",
      "Dropping straight to room air 0.21 without stepwise oximetry monitoring risks sudden severe rebound hypoxemia.",
      "Maintaining physiological PEEP of 5 cmH2O prevents alveolar collapse while FiO2 is safely weaned down first.",
    ],
  },

  // =========================================================================
  // DOMAIN 4 — TOPIC 4.2: Ventilator Modes & Mechanics (Cstat & Raw) (15 items)
  // =========================================================================
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "In Volume-Controlled Continuous Mandatory Ventilation (VC-CMV / Volume A/C), which variable is GUARANTEED by the clinician and which variable fluctuates when lung stiffness changes?",
    answer: "Tidal volume is guaranteed; airway pressure fluctuates",
    distractors: ["Peak pressure is guaranteed; tidal volume fluctuates", "Minute ventilation stays fixed regardless of patient rate", "Inspiratory flow varies randomly on every breath"],
    rationale: "In VC-CMV, the ventilator delivers the exact preset Tidal Volume on every mandatory and patient-triggered breath (guaranteeing minimum VE), while Peak and Plateau Pressures rise or fall with compliance and resistance.",
    wrongReasons: [
      "Fixed inspiratory pressure with fluctuating delivered tidal volume defines Pressure-Controlled CMV (PC-CMV), not Volume-Controlled CMV.",
      "Because every patient trigger receives a full preset tidal volume in A/C mode, rapid patient triggering can markedly increase total minute ventilation and cause alkalosis.",
      "Clinicians explicitly select a fixed flow waveform (square or decelerating) and peak flow rather than letting flow vary randomly.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Which ventilator alarm is MOST CRITICAL to set tightly when ventilating a patient in Pressure-Controlled CMV (PC-CMV) to catch sudden bronchospasm or mucus plugging?",
    answer: "Low exhaled tidal volume / minute volume",
    distractors: ["High peak inspiratory pressure alarm", "High respiratory rate apnea backup", "Low oxygen tank cylinder pressure gauge"],
    rationale: "Because PC-CMV caps inspiratory pressure constantly, rising airway resistance or falling lung compliance does NOT spike PIP—instead, delivered Tidal Volume drops silently unless tight Low VT / Low VE alarms sound!",
    wrongReasons: [
      "In PC-CMV, pressure is fixed at the preset Pinsp ceiling, so mucus plugging drops tidal volume without tripping a high-pressure alarm.",
      "High respiratory rate alarms detect tachypnea rather than directly catching a sudden drop in delivered tidal volume during pressure control.",
      "Cylinder pressure gauges apply to portable transport tanks rather than hospital piped ICU pressure-control ventilation monitoring.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How does Pressure-Regulated Volume Control (PRVC) combine the advantages of volume-targeted and pressure-targeted ventilation?",
    answer: "Auto-adjusts decelerating inspiratory pressure to hit target VT",
    distractors: ["Delivers fixed square-wave flow with zero pressure ceiling", "Cycles solely when patient inspiratory flow hits 25%", "Locks airway pressure at 30 cmH2O without volume feedback"],
    rationale: "PRVC is a dual-control adaptive mode that measures breath-by-breath lung compliance and automatically titrates the lowest decelerating-flow inspiratory pressure needed to achieve the clinician’s set target Tidal Volume.",
    wrongReasons: [
      "Fixed square-wave inspiratory flow without adaptive pressure titration describes classic Volume-Controlled CMV rather than PRVC.",
      "Pressure Support Ventilation is patient-triggered, pressure-limited, and flow-cycled at 25% peak flow rather than adaptive mandatory PRVC.",
      "Locking inspiratory pressure statically without volume feedback describes plain PC-CMV rather than closed-loop adaptive PRVC.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "What exact trigger, limit, and cycling variables define Pressure Support Ventilation (PSV) during spontaneous breathing or weaning?",
    answer: "Patient-triggered, pressure-limited, flow-cycled",
    distractors: ["Time-triggered, volume-limited, time-cycled", "Time-triggered, pressure-limited, time-cycled", "Patient-triggered, volume-limited, pressure-cycled"],
    rationale: "PSV augments spontaneous breaths only: the patient triggers each breath, pressure rises to the preset PS level above PEEP, and exhalation cycles automatically when inspiratory flow decelerates to a threshold (commonly 25% of peak flow).",
    wrongReasons: [
      "A time-triggered, volume-limited, and time-cycled breath delivery pattern defines mandatory VC-CMV rather than spontaneous Pressure Support.",
      "A time-triggered, pressure-limited, and time-cycled breath delivery pattern defines mandatory PC-CMV rather than flow-cycled Pressure Support.",
      "PSV controls inspiratory pressure rather than limiting volume, and cycles off by decelerating flow rather than hitting a peak pressure pop-off.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "During an inspiratory hold in VC-CMV, a patient shows VT 500 mL, PIP 29 cmH2O, Pplat 25 cmH2O, and Total PEEP 5 cmH2O. Calculate Static Compliance (Cstat).",
    answer: "25 mL/cmH2O",
    distractors: ["21 mL/cmH2O", "50 mL/cmH2O", "20 mL/cmH2O"],
    rationale: "Applying Cstat = VT / (Pplat - Total PEEP) gives 500 / (25 - 5) = 500 / 20 = 25 mL/cmH2O, confirming markedly stiff/low-compliance lungs (normal intubated 50–80 mL/cmH2O).",
    wrongReasons: [
      "Twenty-one mL/cmH2O computes Dynamic Compliance using PIP (500 / [29 - 5] = 20.8) instead of Static Compliance using Plateau Pressure.",
      "Fifty mL/cmH2O would require a much lower Plateau Pressure of only 15 cmH2O (500 / 10) rather than 25 cmH2O.",
      "Twenty mL/cmH2O omits subtracting PEEP from Pplat (500 / 25 = 20), which falsely underestimates true static lung compliance.",
    ],
    mathCheck: () => {
      if (500 / (25 - 5) !== 25) throw new Error('Expected Cstat 25');
    },
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "An intubated patient on VC-CMV with constant square flow of 60 L/min (1.0 L/sec) exhibits PIP 35 cmH2O and Pplat 25 cmH2O. Calculate Airway Resistance (Raw).",
    answer: "10 cmH2O/L/sec",
    distractors: ["25 cmH2O/L/sec", "0.17 cmH2O/L/sec", "35 cmH2O/L/sec"],
    rationale: "Applying Raw = (PIP - Pplat) / Flow (L/sec) gives (35 - 25) / 1.0 = 10 cmH2O/L/sec (borderline elevated for an intubated airway; check for secretions, bronchospasm, or ETT kinking).",
    wrongReasons: [
      "Twenty-five cmH2O/L/sec uses Plateau Pressure alone instead of the transairway resistance gradient (PIP minus Pplat).",
      "Zero point seventeen results from forgetting to convert 60 L/min into 1.0 L/sec before dividing (10 / 60 = 0.17).",
      "Thirty-five cmH2O/L/sec uses raw Peak Inspiratory Pressure alone without subtracting static alveolar Plateau Pressure first.",
    ],
    mathCheck: () => {
      if ((35 - 25) / 1.0 !== 10) throw new Error('Expected Raw 10');
    },
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "During VC-CMV with constant square flow of 48 L/min (0.8 L/sec), a patient shows PIP 38 cmH2O and Pplat 26 cmH2O. What is the exact Airway Resistance (Raw)?",
    answer: "15 cmH2O/L/sec",
    distractors: ["12 cmH2O/L/sec", "9.6 cmH2O/L/sec", "20 cmH2O/L/sec"],
    rationale: "First convert 48 L/min to 0.8 L/sec (48 / 60); then Raw = (38 - 26) / 0.8 = 12 / 0.8 = 15.0 cmH2O/L/sec, indicating elevated airway resistance.",
    wrongReasons: [
      "Twelve cmH2O/L/sec represents only the raw PIP–Pplat gradient without dividing by the 0.8 L/sec inspiratory flow rate.",
      "Nine point six results from erroneously multiplying 12 by 0.8 instead of dividing the transairway pressure gradient by flow.",
      "Twenty cmH2O/L/sec would require a wider PIP–Pplat gap of 16 cmH2O at 0.8 L/sec flow rather than 12 cmH2O.",
    ],
    mathCheck: () => {
      if ((38 - 26) / (48 / 60) !== 15) throw new Error('Expected Raw 15');
    },
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "Over two hours in VC-CMV, a patient’s PIP climbs from 26 to 39 cmH2O AND Pplat climbs identically from 22 to 35 cmH2O (keeping PIP - Pplat steady at 4 cmH2O). What category of problem developed?",
    answer: "Decreased static compliance (e.g., ARDS, edema, pneumothorax)",
    distractors: ["Increased airway resistance (e.g., bronchospasm or biting)", "Endotracheal cuff rupture causing air leak", "Circuit disconnection at the ventilator Y-piece"],
    rationale: "When BOTH PIP and Pplat climb together while the transairway gradient (PIP - Pplat) remains <= 5 cmH2O, airway resistance is normal and lung/chest-wall Static Compliance has dropped sharply!",
    wrongReasons: [
      "Airway resistance issues (bronchospasm, secretions, kinked/bitten ETT) spike PIP sharply while leaving Pplat unchanged, widening PIP - Pplat well above 5–10 cmH2O.",
      "A ruptured endotracheal cuff drops both peak and plateau pressures downward alongside low exhaled volume alarms.",
      "A circuit disconnection causes airway pressure to plunge to zero immediately rather than elevating both PIP and Pplat.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "In VC-CMV, a patient’s PIP abruptly spikes from 28 to 46 cmH2O while Pplat measured during an inspiratory hold remains completely normal at 22 cmH2O. Which list contains the most likely causes?",
    answer: "Secretions, bronchospasm, kinked or bitten ETT",
    distractors: ["Worsening pulmonary edema, ARDS, or lobar collapse", "Tension pneumothorax or pleural effusion", "Abdominal compartment syndrome or tight chest dressing"],
    rationale: "An isolated jump in PIP with normal Pplat widens the transairway pressure gradient (46 - 22 = 24 cmH2O), pinpointing acute airway obstruction/resistance (suction, give SABA, insert bite block, check tubing).",
    wrongReasons: [
      "Pulmonary edema, ARDS, and lobar atelectasis stiffen the alveolar parenchyma, pushing Pplat upward alongside PIP rather than leaving Pplat normal at 22 cmH2O.",
      "Tension pneumothorax and large pleural effusions compress lung volume and raise Pplat sharply alongside PIP.",
      "Abdominal compartment syndrome and restrictive chest dressings reduce chest-wall compliance, raising Pplat and PIP equally.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "Calculate Static Compliance (Cstat) for an ARDS patient receiving VT 400 mL, Pplat 28 cmH2O, and PEEP 8 cmH2O.",
    answer: "20 mL/cmH2O",
    distractors: ["14 mL/cmH2O", "40 mL/cmH2O", "50 mL/cmH2O"],
    rationale: "Cstat = VT / (Pplat - PEEP) = 400 / (28 - 8) = 400 / 20 = 20 mL/cmH2O, quantifying severe parenchymal lung stiffness typical of moderate-to-severe ARDS.",
    wrongReasons: [
      "Fourteen mL/cmH2O forgets to subtract PEEP (400 / 28 = 14.3), distorting static compliance downward.",
      "Forty mL/cmH2O requires a Driving Pressure of only 10 cmH2O (Pplat 18 with PEEP 8) rather than 20 cmH2O.",
      "Fifty mL/cmH2O represents normal lung compliance and would require a Pplat of 16 cmH2O at 8 cmH2O PEEP.",
    ],
    mathCheck: () => {
      if (400 / (28 - 8) !== 20) throw new Error('Expected Cstat 20');
    },
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "How does Airway Pressure Release Ventilation (APRV) recruit severely hypoxemic ARDS alveoli while allowing unrestricted spontaneous breathing?",
    answer: "Prolonged P-high (4–6 s) with brief P-low releases",
    distractors: ["Uses zero PEEP with rapid 12 mL/kg volume breaths", "Eliminates all spontaneous breaths via paralysis", "Cycles off every 0.3 seconds at 60 breaths/min"],
    rationale: "APRV applies sustained high continuous CPAP (P-high for T-high 4–6 s) to maximize mean airway pressure and recruitment while allowing spontaneous breathing throughout, punctuated by brief releases (T-low 0.4–0.8 s) to clear CO2.",
    wrongReasons: [
      "Zero PEEP with massive 12 mL/kg volumes causes severe atelectrauma and volutrauma, the exact opposite of APRV open-lung recruitment.",
      "APRV is specifically engineered to preserve spontaneous diaphragmatic breathing during P-high rather than requiring full paralysis.",
      "Rapid 0.3-second cycling at 60 breaths/min describes conventional infant or high-frequency ventilation rather than APRV’s prolonged T-high phases.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "When titrating the brief release phase (T-low) in APRV to prevent alveolar collapse while still clearing CO2, where should the expiratory flow waveform terminate?",
    answer: "At 50% to 75% of Peak Expiratory Flow Rate",
    distractors: ["Only after flow reaches zero for 2 seconds", "At 5% to 10% of Peak Expiratory Flow Rate", "Before any negative expiratory flow begins"],
    rationale: "Terminating T-low at 50–75% of PEFR intentionally traps controlled intrinsic PEEP to keep stiff ARDS alveoli from derecruiting while permitting effective bulk CO2 clearance.",
    wrongReasons: [
      "Allowing expiratory flow to hit zero for 2 seconds drops alveolar pressure completely to P-low (0 cmH2O), causing massive alveolar derecruitment and desaturation.",
      "Waiting until flow falls to 5–10% of PEFR empties alveoli nearly completely and loses the protective intrinsic PEEP of APRV.",
      "Ending T-low before any expiratory flow occurs blocks all carbon dioxide elimination and triggers severe acute hypercapnia.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Why is a low level of Pressure Support (typically 5–8 cmH2O) commonly added to spontaneous breaths during Synchronized Intermittent Mandatory Ventilation (SIMV)?",
    answer: "Overcomes endotracheal tube and circuit airflow resistance",
    distractors: ["Prevents the ventilator from delivering mandatory breaths", "Raises baseline PEEP automatically above 18 cmH2O", "Replaces heated wire circuit humidification"],
    rationale: "Breathing spontaneously through a narrow 7.0–8.0 mm ETT and ventilator demand valve creates significant work of breathing; adding 5–8 cmH2O PS offsets tube resistance and prevents diaphragmatic fatigue.",
    wrongReasons: [
      "SIMV continues delivering all preset mandatory breaths synchronously while applying Pressure Support solely to intervening spontaneous breaths.",
      "Pressure Support boosts inspiratory pressure above PEEP during inhalation and returns cleanly to set PEEP during expiration.",
      "Pressure Support is an inspiratory flow-assist mode and does not condition gas heat or moisture.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Why MUST the clinician perform a 0.5-to-1.0-second end-inspiratory hold (zero-flow pause) to measure an accurate Plateau Pressure (Pplat) and Static Compliance?",
    answer: "Zero flow removes resistance so reading equals alveolar recoil",
    distractors: ["Pausing doubles inspiratory flow velocity through bronchi", "Holding inspiration empties all Auto-PEEP out of lungs", "Zero flow lowers FiO2 to 0.21 for calibration"],
    rationale: "Because frictional resistance pressure equals Flow × Raw, halting gas flow briefly at end-inspiration reduces resistance pressure to zero so the circuit manometer equilibrates with static alveolar elastic recoil (Pplat).",
    wrongReasons: [
      "An inspiratory hold stops airflow completely (zero L/min) rather than doubling flow velocity through the conducting airways.",
      "Measuring intrinsic Auto-PEEP requires an end-EXPIRATORY hold, whereas an end-INSPIRATORY hold measures static alveolar Plateau Pressure.",
      "An end-inspiratory pause closes both ventilator valves briefly without altering the delivered FiO2 oxygen concentration.",
    ],
  },
  {
    unit: 4, topicId: "4.2", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "In Pressure-Controlled CMV (Pinsp 18 cmH2O above PEEP 8 cmH2O), a patient’s lungs stiffen markedly from worsening pulmonary edema. How do Peak Airway Pressure and Delivered Tidal Volume respond?",
    answer: "Peak pressure stays constant at 26 cmH2O; tidal volume drops",
    distractors: ["Peak pressure jumps to 40 cmH2O; tidal volume stays fixed", "Both peak pressure and tidal volume rise sharply", "Peak pressure drops to 12 cmH2O; tidal volume doubles"],
    rationale: "In PC-CMV, total peak pressure remains fixed at Pinsp + PEEP (18 + 8 = 26 cmH2O); stiffer lungs (lower Cstat) therefore accept less volume at that fixed pressure, causing delivered VT to drop.",
    wrongReasons: [
      "Fixed tidal volume paired with a peak pressure jump to 40 cmH2O describes Volume-Controlled CMV rather than Pressure-Controlled CMV.",
      "Worsening parenchymal lung stiffness never increases delivered tidal volume under a constant fixed driving pressure.",
      "Pressure control locks peak pressure at 26 cmH2O rather than dropping pressure or doubling tidal volume during pulmonary edema.",
    ],
  },

  // =========================================================================
  // DOMAIN 4 — TOPIC 4.3: Ventilation & Oxygenation Adjustments (15 items)
  // =========================================================================
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A ventilated adult breathes at 16 breaths/min with a delivered tidal volume of 500 mL (0.50 L) and anatomical deadspace of 150 mL (0.15 L). Calculate Minute Ventilation (VE) and Alveolar Ventilation (VA).",
    answer: "VE 8.0 L/min and VA 5.6 L/min",
    distractors: ["VE 5.6 L/min and VA 8.0 L/min", "VE 8.0 L/min and VA 2.4 L/min", "VE 6.4 L/min and VA 4.0 L/min"],
    rationale: "VE = f × VT = 16 × 0.50 = 8.0 L/min; Alveolar Ventilation VA = f × (VT - VD) = 16 × (0.50 - 0.15) = 16 × 0.35 = 5.6 L/min.",
    wrongReasons: [
      "Alveolar ventilation can never exceed total minute ventilation because anatomical deadspace is subtracted from every tidal breath.",
      "Two point four L/min equals wasted deadspace ventilation (16 × 0.15) rather than effective alveolar ventilation (5.6 L/min).",
      "Values of 6.4 and 4.0 L/min correspond to a 400 mL tidal volume rather than the stated 500 mL tidal volume.",
    ],
    mathCheck: () => {
      if (Math.round(16 * 0.5 * 10) !== 80 || Math.round(16 * (0.5 - 0.15) * 10) !== 56) throw new Error('Expected VE 8.0, VA 5.6');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "Compare two breathing patterns yielding identical 7.5 L/min Minute Ventilation (assuming VD 150 mL): Pattern A (f 15, VT 500 mL) vs. Pattern B (f 30, VT 250 mL). What happens to Alveolar Ventilation (VA) in Pattern B?",
    answer: "VA drops from 5.25 L/min down to 3.0 L/min",
    distractors: ["VA stays identical at 5.25 L/min in both", "VA rises to 6.5 L/min due to fast rate", "VA drops to 0.0 L/min causing immediate apnea"],
    rationale: "Pattern A yields VA = 15 × (0.50 - 0.15) = 5.25 L/min, whereas rapid shallow Pattern B wastes 150 mL deadspace 30 times per minute: VA = 30 × (0.25 - 0.15) = 3.0 L/min, causing severe hypercapnia!",
    wrongReasons: [
      "Identical minute ventilation does NOT produce identical CO2 clearance when tidal volume shrinks close to anatomical deadspace.",
      "Doubling respiratory rate while halving tidal volume wastes far more ventilation in conducting deadspace, lowering rather than raising VA.",
      "Because 250 mL still exceeds 150 mL deadspace by 100 mL per breath, VA drops to 3.0 L/min rather than absolute zero.",
    ],
    mathCheck: () => {
      const vaA = 15 * (0.5 - 0.15);
      const vaB = 30 * (0.25 - 0.15);
      if (Math.abs(vaA - 5.25) > 0.01 || Math.abs(vaB - 3.0) > 0.01) throw new Error('Expected 5.25 vs 3.0');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A patient on VC-CMV (f 14/min, VT 450 mL) has pH 7.26 and PaCO2 60 mmHg. Keeping lung-protective VT fixed at 450 mL, what exact respiratory rate targets a PaCO2 of 40 mmHg?",
    answer: "21 breaths/min",
    distractors: ["10 breaths/min", "18 breaths/min", "28 breaths/min"],
    rationale: "Applying Desired f = (Current f × Current PaCO2) / Desired PaCO2 yields (14 × 60) / 40 = 840 / 40 = 21 breaths/min.",
    wrongReasons: [
      "Lowering rate to 10 breaths/min would drive PaCO2 upward toward 84 mmHg and cause catastrophic respiratory acidosis.",
      "Eighteen breaths/min lowers PaCO2 only to roughly 47 mmHg rather than reaching the target of 40 mmHg.",
      "Twenty-eight breaths/min doubles minute ventilation, overshooting downward to PaCO2 30 mmHg and risking respiratory alkalosis and Auto-PEEP.",
    ],
    mathCheck: () => {
      if ((14 * 60) / 40 !== 21) throw new Error('Expected 21/min');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A sedated, non-triggering patient on VC-CMV (f 16/min, VT 460 mL) has an ABG showing acute respiratory alkalosis: pH 7.51, PaCO2 30 mmHg. What exact respiratory rate corrects PaCO2 to 40 mmHg?",
    answer: "12 breaths/min",
    distractors: ["21 breaths/min", "16 breaths/min unchanged", "8 breaths/min"],
    rationale: "Desired f = (16 × 30) / 40 = 480 / 40 = 12 breaths/min, smoothly reducing minute ventilation to restore normocapnia and normal pH without changing protective VT.",
    wrongReasons: [
      "Increasing rate to 21 breaths/min worsens hyperventilation and drives arterial pH dangerously higher into severe alkalemia.",
      "Leaving the rate unchanged at 16/min allows ongoing iatrogenic alkalosis, risking cerebral vasoconstriction and arrhythmias.",
      "Dropping rate all the way down to 8/min would overcorrect PaCO2 upward to ~60 mmHg and create respiratory acidosis.",
    ],
    mathCheck: () => {
      if ((16 * 30) / 40 !== 12) throw new Error('Expected 12/min');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A patient on VC-CMV (f 10/min, VT 480 mL) has PaCO2 56 mmHg. Calculate the new mandatory respiratory rate required to achieve a target PaCO2 of 40 mmHg.",
    answer: "14 breaths/min",
    distractors: ["7 breaths/min", "18 breaths/min", "20 breaths/min"],
    rationale: "Desired f = (10 × 56) / 40 = 560 / 40 = 14 breaths/min, raising minute ventilation by 40% to normalize PaCO2 cleanly.",
    wrongReasons: [
      "Seven breaths/min divides incorrectly (10 × 40 / 56 = 7.1) and would drive PaCO2 upward toward 80 mmHg instead of down to 40.",
      "Eighteen breaths/min overshoots the PaCO2 target and drops carbon dioxide to roughly 31 mmHg causing respiratory alkalosis.",
      "Twenty breaths/min doubles ventilation, cutting PaCO2 in half to 28 mmHg rather than reaching 40 mmHg.",
    ],
    mathCheck: () => {
      if ((10 * 56) / 40 !== 14) throw new Error('Expected 14/min');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A ventilated patient on FiO2 0.40 and PEEP 5 cmH2O has an arterial PaO2 of 60 mmHg. Using the proportional Desired FiO2 equation, what FiO2 targets a PaO2 of 90 mmHg?",
    answer: "0.60 (60%)",
    distractors: ["0.27 (27%)", "0.80 (80%)", "0.45 (45%)"],
    rationale: "Desired FiO2 = (Current FiO2 × Desired PaO2) / Current PaO2 = (40 × 90) / 60 = 3,600 / 60 = 60% (0.60), staying at the safe non-toxic FiO2 threshold.",
    wrongReasons: [
      "Twenty-seven percent inverts the ratio (40 × 60 / 90) and would drop arterial oxygenation into severe life-threatening hypoxemia.",
      "Eighty percent exceeds the safe 0.60 toxicity ceiling unnecessarily when 0.60 reaches the 90 mmHg target.",
      "Forty-five percent provides only a slight increase to roughly 68 mmHg PaO2 rather than achieving 90 mmHg.",
    ],
    mathCheck: () => {
      if ((40 * 90) / 60 !== 60) throw new Error('Expected 60%');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A postoperative ventilated patient on FiO2 0.50 and PEEP 5 cmH2O has an excessively high PaO2 of 100 mmHg. What new FiO2 targets a physiological PaO2 of 80 mmHg?",
    answer: "0.40 (40%)",
    distractors: ["0.63 (63%)", "0.25 (25%)", "0.55 (55%)"],
    rationale: "Desired FiO2 = (50 × 80) / 100 = 4,000 / 100 = 40% (0.40), cleanly weaning inspired oxygen while keeping arterial oxygenation safely normal.",
    wrongReasons: [
      "Sixty-three percent inverts the numerator and denominator (50 × 100 / 80), mistakenly RAISING oxygen for a hyperoxic patient.",
      "Twenty-five percent oxygen overshoots far too low, dropping arterial PaO2 toward 50 mmHg and inducing dangerous hypoxemia.",
      "Fifty-five percent raises inspired FiO2 even higher above 0.50 instead of safely weaning oxygen concentration downward.",
    ],
    mathCheck: () => {
      if ((50 * 80) / 100 !== 40) throw new Error('Expected 40%');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A ventilated ARDS patient on FiO2 0.60 and PEEP 5 cmH2O continues to exhibit hypoxemia with PaO2 54 mmHg and SpO2 87%. What is the guideline-directed next oxygenation adjustment?",
    answer: "Increase PEEP (e.g., to 8–10 cmH2O)",
    distractors: ["Increase FiO2 straight to 1.00 and leave PEEP at 5", "Lower PEEP to 0 cmH2O to improve venous flow", "Double tidal volume to 12 mL/kg IBW"],
    rationale: "When hypoxemia persists at FiO2 >= 0.60, intrapulmonary shunt is present; titrating PEEP upward recruits collapsed alveoli and restores FRC while avoiding prolonged toxic FiO2 > 0.60.",
    wrongReasons: [
      "Pushing FiO2 chronically toward 1.00 while leaving PEEP at 5 fails to reopen shunted alveoli and accelerates absorption atelectasis and oxygen toxicity.",
      "Removing baseline PEEP completely collapses additional dependent alveoli and triggers catastrophic refractory arterial oxygen desaturation.",
      "Doubling tidal volume to 12 mL/kg causes lethal barotrauma and volutrauma without recruiting end-expiratory collapsed alveoli.",
    ],
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "An improving pneumonia patient on FiO2 0.80 and PEEP 12 cmH2O has a blood pressure of 124/76 mmHg and an arterial PaO2 of 152 mmHg. Which oxygenation parameter should be weaned FIRST?",
    answer: "Wean FiO2 down toward <=0.50–0.60 first",
    distractors: ["Drop PEEP straight down to 5 cmH2O first", "Decrease both FiO2 and PEEP by half together", "Reduce tidal volume to 3 mL/kg immediately"],
    rationale: "With stable hemodynamics and hyperoxia on high FiO2 (> 0.60), ALWAYS wean toxic FiO2 down to <= 0.50–0.60 BEFORE reducing PEEP so recruited alveoli do not collapse while high oxygen remains.",
    wrongReasons: [
      "Dropping PEEP while FiO2 stays toxic at 0.80 derecruits stable alveoli rapidly and risks rebound severe hypoxemia.",
      "Slashing both parameters simultaneously makes it impossible to isolate which change caused derecruitment if SpO2 suddenly plunges.",
      "Dropping tidal volume to 3 mL/kg induces severe hypercapnia and atelectasis without addressing high toxic FiO2.",
    ],
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Immediately after increasing PEEP from 10 to 16 cmH2O in a hypoxemic trauma patient, arterial blood pressure drops abruptly from 112/68 to 76/44 mmHg and cardiac output falls from 5.2 to 3.4 L/min. What is the immediate action?",
    answer: "Decrease PEEP back to 10 cmH2O and alert physician",
    distractors: ["Increase PEEP further to 20 cmH2O to raise SpO2", "Wean FiO2 from 0.60 to 0.30 immediately", "Administer IV furosemide loop diuretic now"],
    rationale: "High intrathoracic PEEP compresses the vena cava and right atrium, slashing venous return and cardiac output; immediately step PEEP back down (and notify physician for volume/vasopressor support if high PEEP is still required).",
    wrongReasons: [
      "Raising PEEP to 20 cmH2O compresses venous return even harder and precipitates imminent obstructive cardiac arrest.",
      "Dropping FiO2 while oxygen delivery is already collapsing from low cardiac output worsens systemic tissue hypoxia.",
      "Administering an intravenous loop diuretic depletes intravascular preload further and worsens PEEP-induced systemic hypotension catastrophically.",
    ],
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "During a bedside PEEP titration trial (5 -> 8 -> 12 -> 15 cmH2O), which combination of findings identifies 'Optimum PEEP'?",
    answer: "Highest static compliance, adequate PaO2, stable cardiac output",
    distractors: ["Highest Plateau Pressure above 36 cmH2O with falling BP", "Lowest possible SpO2 at FiO2 1.00", "Highest Auto-PEEP with lowest tidal volume"],
    rationale: "Optimum PEEP recruits maximal alveolar units without overdistending them—marked by peak Static Compliance, PaO2 >= 60 mmHg (SpO2 >= 90%) on FiO2 <= 0.50–0.60, and preserved blood pressure/cardiac output.",
    wrongReasons: [
      "Plateau pressures above 36 cmH2O with falling blood pressure signify dangerous alveolar overdistention and impaired venous return (excessive PEEP).",
      "Poor arterial oxygenation despite FiO2 1.00 signals failed alveolar recruitment rather than achieving optimum therapeutic PEEP.",
      "Severe Auto-PEEP with falling tidal volume indicates dangerous dynamic air trapping rather than optimal alveolar recruitment.",
    ],
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "A patient on VC-CMV (f 15/min, VT 480 mL) has PaCO2 48 mmHg and pH 7.33. What exact respiratory rate targets a PaCO2 of 40 mmHg?",
    answer: "18 breaths/min",
    distractors: ["12 breaths/min", "22 breaths/min", "16 breaths/min"],
    rationale: "Applying Desired f = (15 × 48) / 40 = 720 / 40 = 18 breaths/min restores PaCO2 to 40 mmHg while keeping tidal volume safely locked at 480 mL.",
    wrongReasons: [
      "Twelve breaths/min lowers minute ventilation and drives PaCO2 upward toward 60 mmHg instead of down to 40.",
      "Twenty-two breaths/min overshoots downward to roughly PaCO2 33 mmHg, inducing mild iatrogenic acute respiratory alkalosis.",
      "Sixteen breaths/min raises alveolar minute ventilation only minimally, leaving arterial PaCO2 elevated around 45 mmHg.",
    ],
    mathCheck: () => {
      if ((15 * 48) / 40 !== 18) throw new Error('Expected 18/min');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "apply",
    prompt: "A ventilated patient on FiO2 0.70 and PEEP 8 cmH2O has a hyperoxic PaO2 of 140 mmHg with stable blood pressure. What exact FiO2 targets a PaO2 of 80 mmHg?",
    answer: "0.40 (40%)",
    distractors: ["0.55 (55%)", "0.25 (25%)", "0.85 (85%)"],
    rationale: "Desired FiO2 = (70 × 80) / 140 = 5,600 / 140 = 40% (0.40), cleanly bringing FiO2 well below the 0.60 oxygen-toxicity threshold while preserving safe PEEP.",
    wrongReasons: [
      "Fifty-five percent keeps arterial PaO2 unnecessarily elevated near 110 mmHg rather than hitting the 80 mmHg target.",
      "Twenty-five percent cuts inspired oxygen fraction far too aggressively and risks dropping PaO2 down near 50 mmHg.",
      "Eighty-five percent increases inspired FiO2 further above 0.70 in a patient who is already significantly hyperoxic.",
    ],
    mathCheck: () => {
      if ((70 * 80) / 140 !== 40) throw new Error('Expected 40%');
    },
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "An awake, anxious, febrile trauma patient in VC-CMV (set rate 12/min, VT 500 mL) is spontaneously triggering 28 breaths/min, yielding pH 7.54 and PaCO2 25 mmHg. Reducing the set rate to 10/min has zero effect. Why, and what fixes it?",
    answer: "Spontaneous triggers drive rate — treat pain/fever/anxiety",
    distractors: ["Ventilator flow sensor failed — raise VT to 700 mL", "PEEP is too high — drop PEEP to 0 cmH2O", "Rate was set too low — raise set rate to 30/min"],
    rationale: "In Assist-Control (VC-CMV), lowering the backup rate below the patient’s spontaneous trigger rate (28/min) changes nothing because every patient effort delivers a full 500 mL breath; treat underlying pain, fever, anxiety, or acidosis (or add sedation/adjust mode).",
    wrongReasons: [
      "Raising tidal volume to 700 mL blows off even more carbon dioxide and drives alkalemia to life-threatening levels.",
      "Dropping PEEP to zero causes basilar atelectasis and hypoxemia, which stimulates medullary respiratory drive even faster.",
      "Raising the set rate to 30/min forces even higher mandatory minute ventilation and deepens severe respiratory alkalosis.",
    ],
  },
  {
    unit: 4, topicId: "4.3", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "How does increasing Mean Airway Pressure (mPaw) via PEEP, prolonged inspiratory time, or elevated PIP affect arterial oxygenation (PaO2) versus venous return?",
    answer: "Higher mPaw improves PaO2 recruitment but lowers cardiac preload",
    distractors: ["Higher mPaw lowers PaO2 while boosting cardiac preload", "Higher mPaw clears PaCO2 directly with zero BP impact", "Higher mPaw prevents barotrauma at any plateau pressure"],
    rationale: "Mean Airway Pressure drives alveolar recruitment and PaO2 directly, yet excessive mPaw compresses intrathoracic venae cavae and pulmonary capillaries—lowering venous return, cardiac output, and blood pressure.",
    wrongReasons: [
      "Raising mean airway pressure generally improves alveolar oxygenation while IMPEDING rather than boosting venous cardiac preload.",
      "PaCO2 clearance depends on alveolar minute ventilation rather than static mean airway pressure, and high mPaw significantly impacts blood pressure.",
      "Excessively high mean airway pressures increase barotrauma and pneumothorax risk rather than eliminating mechanical injury.",
    ],
  },

  // =========================================================================
  // DOMAIN 4 — TOPIC 4.4: Ventilator Graphics, Auto-PEEP, I:E & Alarms (15 items)
  // =========================================================================
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A ventilator operates at a respiratory rate of 15 breaths/min with an inspiratory time (Ti) of 1.0 second. Calculate Total Cycle Time (TCT), Expiratory Time (Te), and the I:E ratio.",
    answer: "TCT 4.0 s, Te 3.0 s, I:E 1:3",
    distractors: ["TCT 3.0 s, Te 2.0 s, I:E 1:2", "TCT 5.0 s, Te 4.0 s, I:E 1:4", "TCT 4.0 s, Te 1.0 s, I:E 1:1"],
    rationale: "Total Cycle Time = 60 / 15 = 4.0 seconds; subtracting Ti (1.0 s) leaves Te = 3.0 seconds, producing a physiological I:E ratio of 1.0 : 3.0 (1:3).",
    wrongReasons: [
      "A 3.0-second total cycle time corresponds to a respiratory rate of 20 breaths/min (60 / 20) rather than 15 breaths/min.",
      "A 5.0-second total cycle time corresponds to 12 breaths/min (60 / 12) rather than 15 breaths/min.",
      "An I:E ratio of 1:1 at 15 breaths/min would require Ti = 2.0 s and Te = 2.0 s rather than Ti = 1.0 s.",
    ],
    mathCheck: () => {
      const tct = 60 / 15;
      if (tct !== 4 || tct - 1 !== 3) throw new Error('Expected TCT 4, Te 3, I:E 1:3');
    },
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "At a set rate of 20 breaths/min and inspiratory time (Ti) of 1.0 second, what are Total Cycle Time (TCT), Expiratory Time (Te), and the I:E ratio?",
    answer: "TCT 3.0 s, Te 2.0 s, I:E 1:2",
    distractors: ["TCT 4.0 s, Te 3.0 s, I:E 1:3", "TCT 3.0 s, Te 1.0 s, I:E 2:1", "TCT 2.0 s, Te 1.0 s, I:E 1:1"],
    rationale: "TCT = 60 / 20 = 3.0 seconds; Te = 3.0 - 1.0 = 2.0 seconds, giving an I:E ratio of 1:2 (note that in COPD, 2.0 s Te may still cause Auto-PEEP, requiring lower f or shorter Ti!).",
    wrongReasons: [
      "Four seconds total cycle time with a 1:3 ratio corresponds to 15 breaths/min rather than 20 breaths/min.",
      "An inverse 2:1 I:E ratio at 20 breaths/min would require a 2.0-second inspiratory time rather than 1.0 second.",
      "A 2.0-second TCT corresponds to a rapid rate of 30 breaths/min (60 / 30) rather than 20 breaths/min.",
    ],
    mathCheck: () => {
      const tct = 60 / 20;
      if (tct !== 3 || tct - 1 !== 2) throw new Error('Expected TCT 3, Te 2, I:E 1:2');
    },
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "Which real-time ventilator Flow-Time scalar abnormality definitively identifies Auto-PEEP (intrinsic PEEP / dynamic hyperinflation) at the bedside?",
    answer: "Expiratory flow fails to return to zero before next breath",
    distractors: ["Inspiratory square flow stays flat throughout inhalation", "Volume-Time curve drops cleanly back to zero baseline", "Pressure-Time curve reaches a flat plateau during pause"],
    rationale: "When the next breath triggers while negative expiratory flow is still flowing (has not returned to the zero-flow horizontal axis), alveoli have not finished emptying and Auto-PEEP is trapped inside the lungs!",
    wrongReasons: [
      "A flat constant inspiratory flow waveform is simply a normal square-wave VC-CMV breath and does not indicate air trapping.",
      "A Volume-Time curve returning cleanly to zero confirms complete circuit integrity without air leak rather than diagnosing Auto-PEEP.",
      "A flat end-inspiratory plateau during an inspiratory hold is normal mechanics used to measure static Pplat, not Auto-PEEP.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "To quantify the exact numerical amount of Auto-PEEP in cmH2O on a COPD patient receiving set PEEP of 5 cmH2O, which ventilator hold maneuver is performed?",
    answer: "End-expiratory hold (Auto-PEEP = Total PEEP - Set PEEP)",
    distractors: ["End-inspiratory hold (Auto-PEEP = PIP - Pplat)", "Continuous 100% suction pause for 15 seconds", "Brief cuff deflation to zero cmH2O"],
    rationale: "An end-expiratory pause closes both valves right before the next breath so trapped alveolar pressure equilibrates with the manometer as Total PEEP; subtracting Set PEEP yields exact Auto-PEEP (e.g., 13 - 5 = 8 cmH2O).",
    wrongReasons: [
      "An end-inspiratory hold measures static alveolar Plateau Pressure (Pplat) for Static Compliance rather than trapped end-expiratory Auto-PEEP.",
      "Endotracheal suctioning introduces negative pressure and removes gas rather than measuring trapped end-expiratory static pressure.",
      "Deflating the endotracheal cuff leaks airway pressure into the pharynx and prevents measuring true intrathoracic Total PEEP.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A COPD patient in VC-CMV develops 9 cmH2O of Auto-PEEP with mild hypotension. Why does INCREASING peak inspiratory flow (e.g., from 45 to 75 L/min) help eliminate Auto-PEEP?",
    answer: "Delivers VT faster, shortening Ti and lengthening Te",
    distractors: ["Slows exhalation down so alveoli trap more oxygen", "Raises total respiratory rate automatically", "Doubles tidal volume to stretch stiff alveoli"],
    rationale: "Higher peak inspiratory flow pushes the preset tidal volume into the lungs in less time (shorter Ti), giving the obstructed lungs MORE expiratory time (longer Te) to empty trapped gas before the next breath!",
    wrongReasons: [
      "Relieving Auto-PEEP requires MORE alveolar emptying time during exhalation, not slower exhalation or increased gas trapping.",
      "Raising peak flow changes inspiratory duration within the same total cycle time without raising the set respiratory rate.",
      "Doubling tidal volume increases the volume that must be exhaled and dramatically worsens Auto-PEEP and barotrauma.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "On a ventilator’s Flow-Volume loop, rapid jagged 'sawtooth' oscillations appear across BOTH the expiratory and inspiratory curves. What bedside action resolves this waveform pattern?",
    answer: "Suction secretions and drain circuit water",
    distractors: ["Increase tidal volume by 200 mL immediately", "Raise PEEP from 5 to 14 cmH2O now", "Administer IV cisatracurium paralytic bolus"],
    rationale: "A rhythmic sawtooth pattern on Flow-Volume or Flow-Time graphics results from gas bubbling over pooled bronchial secretions or water condensate sloshing in the circuit tubing; suction the ETT and drain water traps.",
    wrongReasons: [
      "Increasing tidal volume does not clear secretions or drain water traps and increases barotrauma risk.",
      "Raising PEEP recruits alveoli in hypoxemic shunt rather than clearing pooled airway secretions or tubing condensate.",
      "Paralyzing a patient with cisatracurium never removes secretions or tubing condensate causing sawtooth flow vibrations.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "understand",
    prompt: "On the Volume-Time scalar (and Pressure-Volume loop), the expiratory volume curve fails to return all the way back to zero baseline, leaving an open horizontal gap. What mechanical fault is indicated?",
    answer: "Air leak in circuit, ETT cuff, or chest tube",
    distractors: ["Severe bronchial smooth-muscle bronchospasm", "Excessive inspiratory peak flow starvation", "Elevated static alveolar compliance"],
    rationale: "When exhaled volume measured by the ventilator is less than inspired volume, the Volume-Time trace stops short of zero (and the P-V loop fails to close), pinpointing a circuit leak, underinflated/ruptured cuff, or bronchopleural fistula.",
    wrongReasons: [
      "Bronchospasm scoops out the expiratory flow curve and causes Auto-PEEP on the Flow-Time scalar rather than missing exhaled volume on Volume-Time.",
      "Flow starvation produces a concave downward scoop in the inspiratory Pressure-Time scalar rather than an open Volume-Time leak gap.",
      "High static compliance tilts the Pressure-Volume loop slope steeply upward without causing missing exhaled gas volume.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "The upper-right tip of a ventilated ARDS patient’s Pressure-Volume loop flattens horizontally into a sharp 'bird-beak' (duck-bill) tail where pressure climbs steeply with almost zero added volume. What is the urgent fix?",
    answer: "Decrease tidal volume to stop alveolar overdistention",
    distractors: ["Increase tidal volume to expand the loop further", "Add a 1.5-second inspiratory hold pause", "Increase PEEP by 6 cmH2O immediately"],
    rationale: "Upper-right 'beaking' shows the lung has exceeded its upper inflection point (maximal stretch), so further volume spikes pressure sharply risking barotrauma; reduce VT (or excess PEEP) immediately!",
    wrongReasons: [
      "Increasing tidal volume pushes the alveoli even further beyond their elastic limit into catastrophic pneumothorax and volutrauma.",
      "Adding a 1.5-second end-inspiratory hold prolongs high alveolar distending pressure dangerously without relieving tidal overdistention.",
      "Hiking PEEP by 6 cmH2O lifts the entire breath higher onto the overdistended upper-beak zone.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "analyze",
    prompt: "An awake dyspneic patient in VC-CMV shows a deep concave downward 'scooping' dip along the rising inspiratory limb of the Pressure-Time scalar. What patient-ventilator dyssynchrony is occurring, and how do you fix it?",
    answer: "Flow starvation — increase peak flow rate",
    distractors: ["Circuit disconnection — check Y-piece seal", "Excessive flow delivery — cut peak flow in half", "Mucus plugging — deflate ETT cuff fully"],
    rationale: "When the patient’s inspiratory effort pulls harder than the fixed ventilator flow rate, airway pressure drops inward creating a concave scoop ('flow starvation'); increase peak flow or switch to pressure-targeted/decelerating flow!",
    wrongReasons: [
      "Circuit disconnection drops airway pressure flat to zero with immediate low-pressure alarms rather than concave inspiratory scooping.",
      "Cutting peak inspiratory flow in half severely worsens air hunger and deepens the painful negative pressure scoop.",
      "Deflating the endotracheal cuff creates a massive ventilation leak and fails to satisfy high patient inspiratory flow demand.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "A High-Pressure Alarm sounds continuously on a VC-CMV ventilator while the patient coughs violently and bites down on the oral endotracheal tube. What immediate actions resolve the alarm safely?",
    answer: "Insert bite block, suction if needed, and calm/sedate",
    distractors: ["Raise high-pressure alarm ceiling from 40 to 70 cmH2O", "Disconnect ventilator and leave patient unventilated", "Decrease peak inspiratory flow to 20 L/min"],
    rationale: "A bitten ETT creates massive airway resistance triggering high-pressure cutoffs (truncating tidal volume); insert a bite block/OPA, suction secretions, and evaluate analgesia/sedation — NEVER silence/ignore the root cause!",
    wrongReasons: [
      "Cranking the high-pressure limit to 70 cmH2O masks acute airway occlusion and risks lethal barotrauma if the obstruction shifts.",
      "Leaving an intubated critically ill patient disconnected from ventilation causes rapid severe hypoxemia and hypercapnic arrest.",
      "Dropping flow to 20 L/min induces severe air hunger and worsens coughing and tube biting.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "Simultaneous Low-Pressure, Low-Exhaled-Tidal-Volume, and Low-Minute-Ventilation alarms blare in an ICU room while SpO2 drops rapidly to 82%. What is the FIRST bedside rule?",
    answer: "Assess patient immediately, check disconnect, bag with 100% O2 if distressed",
    distractors: ["Troubleshoot internal ventilator software menus for 5 minutes", "Silence all alarms and recheck arterial blood gas in 30 minutes", "Increase tidal volume setting by 300 mL without inspecting circuit"],
    rationale: "Low-pressure + low-volume alarms signal total circuit disconnection, accidental extubation, or massive cuff rupture; ALWAYS look at the patient first, reconnect obvious disconnections instantly, or manually ventilate with 100% O2 BVM if unresolved!",
    wrongReasons: [
      "Staring at ventilator diagnostic menus while a patient desaturates to 82% risks anoxic brain injury and cardiac arrest.",
      "Silencing critical circuit-disconnect alarms without correcting total loss of ventilation leads rapidly to fatal anoxic arrest.",
      "Cranking ventilator tidal volume upward pushes extra gas out into the room through an open disconnect without ventilating the patient.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "A COPD patient with 10 cmH2O of Auto-PEEP on set PEEP 5 cmH2O repeatedly makes visible chest efforts that FAIL to trigger ventilator breaths (ineffective triggering). How does raising set PEEP carefully to 8–9 cmH2O (~75–80% of Auto-PEEP) help?",
    answer: "Lowers the effort gradient needed to initiate cycling",
    distractors: ["Eliminates airway bronchospasm immediately without drugs", "Prevents all patient spontaneous triggering permanently", "Doubles trapped Auto-PEEP up to 20 cmH2O"],
    rationale: "To trigger a breath, the patient must overcome the ENTIRE gap between Auto-PEEP (10) and set PEEP (5) plus trigger sensitivity (~7 cmH2O pull!); matching external PEEP to ~75–80% of Auto-PEEP narrows that triggering threshold without worsening hyperinflation.",
    wrongReasons: [
      "External PEEP relieves triggering work mechanically (waterfall effect) but does not pharmacologically relax bronchial smooth muscle like albuterol.",
      "Matching external PEEP to ~75–80% of Auto-PEEP RESTORES synchronous patient triggering rather than blocking spontaneous efforts.",
      "Keeping external PEEP strictly BELOW intrinsic Auto-PEEP (~75–80%) avoids adding downstream backpressure and does not double Auto-PEEP.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "On a ventilator scalar monitor, two mandatory breaths fire back-to-back with almost zero exhalation in between ('double-triggering / breath stacking'), delivering nearly 900 mL to an ARDS patient set at 440 mL. What causes this, and how is it fixed?",
    answer: "Set Ti too short — lengthen Ti or optimize analgesia",
    distractors: ["Set Ti too long — cut Ti down to 0.3 seconds", "Circuit detached — tape the Y-piece tightly", "Excessive sedation — hold all opioid analgesics"],
    rationale: "When the ventilator cycles off before the patient’s strong neural inspiratory effort finishes, the continuing pull immediately triggers a second stacked breath; lengthen Ti slightly, switch to PC/PS, or optimize analgesia/sedation!",
    wrongReasons: [
      "Cutting inspiratory time shorter to 0.3 seconds widens the mismatch with neural inspiratory time and triggers even more severe breath stacking.",
      "A disconnected circuit drops pressure to zero rather than stacking two positive-pressure tidal volumes together.",
      "Holding all opioid analgesia intensifies acute pain and central respiratory drive, making double-triggering far worse.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Where should the High Peak Inspiratory Pressure (PIP) alarm limit normally be set relative to a ventilated patient’s stable baseline PIP?",
    answer: "10 cmH2O above baseline PIP",
    distractors: ["2 cmH2O above baseline PIP", "35 cmH2O above baseline PIP", "Equal to baseline PEEP setting"],
    rationale: "Setting the High-Pressure alarm ~10 cmH2O above stable baseline PIP (and Low-Pressure alarm ~5–10 cmH2O below baseline PIP) prevents constant nuisance alarms while instantly catching acute obstruction or pneumothorax.",
    wrongReasons: [
      "A 2 cmH2O margin triggers constant false alarms during minor sighs or repositioning and clips tidal volumes prematurely.",
      "A 35 cmH2O margin allows peak pressures to climb dangerously past 60 cmH2O before warning the clinician of obstruction or pneumothorax.",
      "Setting the high-pressure alarm equal to PEEP would terminate every single inspiratory breath instantly at zero tidal volume.",
    ],
  },
  {
    unit: 4, topicId: "4.4", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "On a Pressure-Volume loop, the entire slope of the loop shifts downward and flatter toward the horizontal pressure axis (more pressure needed for the same volume). What physiological change occurred?",
    answer: "Decreased lung compliance (stiffer lungs)",
    distractors: ["Improved lung compliance after surfactant", "Massive circuit leak at endotracheal cuff", "Normal spontaneous extubation readiness"],
    rationale: "Since Compliance = Delta Volume / Delta Pressure (rise over run on a P-V loop), a flatter loop tilting down toward the pressure axis directly visualizes worsening/stiffer lung compliance.",
    wrongReasons: [
      "Improved compliance tilts the P-V loop STEEPER upward toward the vertical volume axis (more volume achieved for less pressure).",
      "A massive cuff leak leaves the bottom of the P-V loop open (failing to return to zero volume) rather than simply flattening a closed compliance slope.",
      "A flattening Pressure-Volume compliance slope reflects worsening ARDS, edema, or atelectasis rather than readiness for ventilator liberation.",
    ],
  },

  // =========================================================================
  // DOMAIN 4 — TOPIC 4.5: Weaning & Liberation (SBT, RSBI, MIP, Cuff-Leak) (15 items)
  // =========================================================================
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "During a daily weaning screen, a patient breathes spontaneously at f = 20 breaths/min with an average tidal volume of 500 mL (0.50 L). Calculate the Rapid Shallow Breathing Index (RSBI) and weaning prediction.",
    answer: "40 — predicts likely SBT readiness",
    distractors: ["100 — predicts borderline failure only", "125 — predicts immediate SBT failure", "10 — requires urgent re-sedation"],
    rationale: "RSBI = f / VT (in Liters) = 20 / 0.50 = 40 breaths/min/L; values <= 105 predict favorable Spontaneous Breathing Trial tolerance and extubation readiness.",
    wrongReasons: [
      "An RSBI of 100 occurs at a faster shallower pattern (such as f = 25, VT = 0.25 L) rather than f = 20 and VT = 0.50 L.",
      "An RSBI of 125 exceeds the 105 threshold and predicts weaning failure rather than matching 20 / 0.50 = 40.",
      "Multiplying 20 by 0.50 equals 10 (Minute Ventilation in L/min), not RSBI, which divides rate by tidal volume in Liters.",
    ],
    mathCheck: () => {
      if (Math.round(20 / 0.5) !== 40) throw new Error('Expected RSBI 40');
    },
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Ten minutes into a spontaneous trial, a patient breathes rapidly at f = 32 breaths/min with shallow tidal volumes of 250 mL (0.25 L). Compute RSBI and determine the appropriate clinical action.",
    answer: "128 — fail SBT and return to rest ventilation",
    distractors: ["64 — proceed immediately to extubation", "80 — continue trial for 2 more hours", "8 — extubate onto room air now"],
    rationale: "RSBI = 32 / 0.25 L = 128 breaths/min/L (> 105 cutoff), indicating rapid shallow breathing fatigue; terminate the SBT promptly and return the patient to comfortable rest ventilation!",
    wrongReasons: [
      "An RSBI of 64 halves the true value and would wrongly extubate an acutely fatiguing patient into rapid post-extubation failure.",
      "An RSBI of 80 would require a tidal volume of 400 mL at 32/min rather than 250 mL, and pushing a fatiguing patient for 2 hours worsens diaphragmatic exhaustion.",
      "Multiplying 32 × 0.25 equals 8 L/min minute ventilation rather than RSBI = 32 / 0.25 = 128.",
    ],
    mathCheck: () => {
      if (Math.round(32 / 0.25) !== 128) throw new Error('Expected RSBI 128');
    },
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A weaning candidate breathes spontaneously at f = 28/min with VT = 350 mL (0.35 L). Calculate the RSBI.",
    answer: "80 breaths/min/L (passes <=105 screen)",
    distractors: ["120 breaths/min/L (fails screen)", "98 breaths/min/L (fails screen)", "140 breaths/min/L (fails screen)"],
    rationale: "Dividing rate (28) by tidal volume in Liters (0.35) equals 28 / 0.35 = 80 breaths/min/L, which lies below the 105 threshold and supports continuing the SBT while monitoring closely.",
    wrongReasons: [
      "One hundred twenty would require a respiratory rate of 42/min at 0.35 L rather than 28/min.",
      "Ninety-eight results from multiplying 28 by 3.5 instead of dividing 28 by 0.35, and 98 is still below 105 rather than failing.",
      "One hundred forty corresponds to a tiny 200 mL tidal volume at 28/min rather than 350 mL.",
    ],
    mathCheck: () => {
      if (Math.round(28 / 0.35) !== 80) throw new Error('Expected RSBI 80');
    },
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Which Maximum Inspiratory Pressure (MIP / Negative Inspiratory Force, NIF) reading demonstrates sufficient diaphragmatic strength for successful ventilator weaning?",
    answer: "-32 cmH2O (more negative than -20 to -30)",
    distractors: ["-10 cmH2O (less negative than -20)", "-14 cmH2O (weak inspiratory pull)", "+25 cmH2O (positive expiratory force)"],
    rationale: "MIP/NIF measures maximal negative pressure pulled against an occluded one-way valve; values MORE NEGATIVE than -20 to -30 cmH2O (such as -32 cmH2O) confirm strong inspiratory muscle reserve.",
    wrongReasons: [
      "A weak pull of only -10 cmH2O fails the -20 cmH2O minimum strength threshold and strongly predicts rapid weaning fatigue.",
      "A reading of -14 cmH2O indicates inadequate diaphragmatic force (weaker than -20 cmH2O) and predicts extubation failure.",
      "Positive +25 cmH2O represents positive pressure rather than negative inspiratory force (MIP is always expressed as a negative cmH2O pressure).",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "remember",
    prompt: "Before initiating a daily Spontaneous Breathing Trial (SBT), what baseline oxygenation settings confirm a patient meets standard readiness screening criteria?",
    answer: "FiO2 <= 0.40–0.50 and PEEP <= 5–8 cmH2O (P/F >= 150–200)",
    distractors: ["FiO2 0.80 and PEEP 14 cmH2O with active shock", "FiO2 1.00 and PEEP 18 cmH2O in severe ARDS", "FiO2 0.70 and PEEP 12 cmH2O on high pressors"],
    rationale: "Daily SBT screening verifies resolving illness, hemodynamic stability without escalating vasopressors, adequate oxygenation on modest support (FiO2 <= 0.40–0.50, PEEP <= 5–8 cmH2O, P/F >= 150–200), and spontaneous drive.",
    wrongReasons: [
      "Requiring FiO2 0.80 and PEEP 14 cmH2O during active shock indicates severe unresolved cardiopulmonary failure unsuitable for weaning.",
      "Severe ARDS on 100% oxygen and 18 cmH2O PEEP requires ongoing protective ventilation rather than an unsupported spontaneous trial.",
      "High FiO2 and PEEP support requirements alongside escalating vasopressors violate both oxygenation and hemodynamic readiness screening gates.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Twenty-five minutes into a low-PS (6 cmH2O) Spontaneous Breathing Trial, a patient’s heart rate jumps from 84 to 122/min (+45%), respiratory rate hits 37/min, SpO2 dips to 87%, and forehead diaphoresis appears. What is the immediate action?",
    answer: "Terminate SBT immediately and resume comfortable rest mode",
    distractors: ["Extubate quickly so ETT resistance disappears", "Coach patient to push through 35 more minutes", "Turn off pulse oximetry alarm and check ABG later"],
    rationale: "Tachypnea > 35/min, SpO2 < 88–90%, heart-rate rise >= 20% (or > 140/min), hemodynamic swings, and diaphoresis are definitive SBT failure criteria; stop immediately and rest the fatigued respiratory muscles for ~24 hours!",
    wrongReasons: [
      "Extubating a diaphoretic, tachycardic, hypoxemic patient who failed an SBT leads to emergent high-risk re-intubation and increased mortality.",
      "Forcing an exhausted diaphragm to struggle another 35 minutes induces prolonged structural muscle fatigue that delays future weaning by days.",
      "Ignoring clear objective clinical SBT failure signs risks acute hypoxemic cardiac arrest during an unsuccessful spontaneous trial.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "A female patient intubated for 10 days after a traumatic airway passes a 60-minute SBT with RSBI 52 and MIP -36 cmH2O. On VC-CMV (VT 500 mL), deflating the ETT cuff yields an exhaled VT of 475 mL (only 25 mL / 5% leak). What is the safest management?",
    answer: "Defer extubation and give IV steroids 12–24 hr",
    distractors: ["Extubate immediately onto room air", "Cut cuff pilot line and pull tube out fast", "Switch directly to surgical tracheostomy today"],
    rationale: "A cuff leak < 10–12% of VT (or < 110 mL) signals significant subglottic/laryngeal edema carrying high risk of severe post-extubation stridor; defer extubation, administer systemic IV corticosteroids (methylprednisolone) for 12–24 hr, and repeat the cuff-leak test!",
    wrongReasons: [
      "Immediate extubation despite a 5% failed cuff-leak test carries high probability of acute upper-airway obstruction and difficult emergent re-intubation.",
      "Pulling an endotracheal tube hastily when severe laryngeal swelling is present can result in a 'cannot re-intubate' airway catastrophe.",
      "Most post-intubation glottic edema resolves within 12–24 hours of IV steroids, avoiding unnecessary invasive surgical tracheostomy.",
    ],
    mathCheck: () => {
      if (500 - 475 !== 25 || Math.round((25 / 500) * 100) !== 5) throw new Error('Expected 25 mL / 5% leak');
    },
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which two ICU daily bundle practices paired together ('Wake Up and Breathe') shorten mechanical ventilation duration more effectively than gradual SIMV rate reduction?",
    answer: "Spontaneous awakening trial (SAT) plus SBT",
    distractors: ["Continuous deep sedation plus weekly T-piece attempts", "Nightly neuromuscular paralysis plus routine saline lavage", "High tidal volumes plus 48-hour circuit replacement"],
    rationale: "Pairing daily sedation interruption (Spontaneous Awakening Trial) with immediate daily Spontaneous Breathing Trials (ABC trial) significantly reduces ventilator days, ICU length of stay, and mortality.",
    wrongReasons: [
      "Continuous deep sedation and infrequent weekly weaning checks prolong ventilator dependence and increase delirium and VAP.",
      "Nightly paralytic infusions cause severe ICU-acquired diaphragmatic muscle weakness and routine saline lavage increases nosocomial pneumonia.",
      "High tidal volumes injure lungs and routine 48-hour circuit changes raise VAP without accelerating ventilator liberation.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "easy", cognitiveProcess: "apply",
    prompt: "What exact sequence of bedside steps should the respiratory therapist follow when performing an elective endotracheal extubation?",
    answer: "Suction ETT/mouth -> deflate cuff -> pull at peak inhalation",
    distractors: ["Pull tube with cuff inflated -> suction pharynx afterward", "Deflate cuff first -> wait 10 minutes -> suction trachea", "Turn off oxygen completely -> pull tube during hard cough"],
    rationale: "Always suction the trachea AND subglottic/oral pharynx first (removing pooled secretions above the cuff), completely deflate the cuff, ask the patient to take a deep breath (abducting vocal cords), withdraw smoothly at peak inspiration, and apply cool humidified oxygen.",
    wrongReasons: [
      "Pulling an endotracheal tube with an inflated cuff causes severe vocal cord avulsion, arytenoid dislocation, and massive laryngeal trauma.",
      "Deflating the cuff BEFORE suctioning the oropharynx dumps bacteria-laden pooled pharyngeal secretions directly down the trachea.",
      "Withdrawing the tube during closed-glottis coughing drags the tip across adducted vocal cords and risks laryngospasm.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "apply",
    prompt: "Ten minutes after planned extubation, a patient develops mild audible inspiratory stridor with normal SpO2 95% and calm mentation. What is the immediate FIRST-LINE pharmacologic treatment?",
    answer: "Nebulized racemic epinephrine with cool humidified O2",
    distractors: ["Immediate blind emergency cricothyrotomy", "Nebulized dornase alfa and postural drainage", "Intravenous vecuronium without airway gear"],
    rationale: "Mild-to-moderate post-extubation glottic edema responds rapidly to alpha-adrenergic vasoconstriction from nebulized racemic epinephrine plus cool mist (plus steroids/Heliox if needed), while keeping re-intubation gear immediately at bedside!",
    wrongReasons: [
      "Emergency surgical cricothyrotomy is reserved for failed intubation with complete airway obstruction, not mild stridor with SpO2 95%.",
      "Dornase alfa targets cystic fibrosis sputum DNA and does nothing to shrink swollen post-extubation laryngeal mucosa.",
      "Administering a paralytic without immediate intubation readiness causes fatal apnea in an already narrowed upper airway.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "evaluate",
    prompt: "Despite two doses of nebulized racemic epinephrine and IV steroids, a post-extubation patient develops worsening loud stridor, severe sternal retractions, agitation, and SpO2 plunging to 82%. What is the definitive action?",
    answer: "Immediate endotracheal re-intubation",
    distractors: ["Wait another 2 hours for steroids to take effect", "Place patient on 2 L/min nasal cannula", "Administer nebulized albuterol and discharge to floor"],
    rationale: "Refractory worsening stridor with severe work of breathing and desaturation signals impending complete upper-airway closure; secure the airway immediately via re-intubation (preparing a slightly smaller ETT due to glottic swelling!).",
    wrongReasons: [
      "Waiting 2 hours while a patient suffers severe stridor and SpO2 82% leads directly to hypoxic cardiac arrest.",
      "A low-flow 2 L/min nasal cannula cannot overcome critical mechanical laryngeal swelling or restore arterial oxygenation.",
      "Albuterol treats lower-airway bronchospasm rather than swollen vocal cords, and floor transfer would be fatal.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Which bedside physiological criterion distinguishes a patient who is ready for SBT weaning from one who is ready for ACTUAL EXTUBATION?",
    answer: "Airway protection: awake, strong cough, low secretions",
    distractors: ["Ability to run 60 L/min peak inspiratory ventilator flow", "Presence of high Auto-PEEP above 10 cmH2O", "Need for continuous IV neuromuscular blockade"],
    rationale: "Passing an SBT proves the patient can sustain gas exchange without a ventilator, whereas EXTUBATION additionally requires airway patency (cuff leak) and airway protection (alertness, effective cough, low secretion burden).",
    wrongReasons: [
      "Ventilator inspiratory flow settings pertain solely to mechanical delivery and do not assess post-extubation swallowing or cough protection.",
      "Elevated intrinsic Auto-PEEP above 10 cmH2O represents severe obstructive air trapping that contraindicates immediate safe extubation.",
      "Patients receiving continuous intravenous neuromuscular blockers cannot breathe spontaneously or protect their upper airway at all.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "understand",
    prompt: "Why does clinical evidence recommend prophylactic noninvasive BiPAP or HFNC immediately AFTER extubation in high-risk hypercapnic COPD or CHF patients?",
    answer: "Reduces post-extubation respiratory failure and re-intubation rates",
    distractors: ["Eliminates need to assess cuff leak prior to extubation", "Replaces all bronchodilators and loop diuretics permanently", "Allows extubating patients while deeply comatose"],
    rationale: "Applying planned preventive NIV (especially in hypercapnic COPD/CHF) or HFNC immediately post-extubation offloads respiratory muscles, maintains FRC/alveolar recruitment, and sharply lowers re-intubation mortality.",
    wrongReasons: [
      "Prophylactic post-extubation NIV does not replace pre-extubation cuff-leak airway patency screening for acute laryngeal edema.",
      "Disease-specific medical pharmacology including bronchodilators, steroids, and diuretics remains essential alongside preventive post-extubation NIV therapy.",
      "Deeply comatose patients cannot protect their airway from aspiration and are strictly contraindicated for both extubation and NIV.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "medium", cognitiveProcess: "remember",
    prompt: "What standard duration is recommended for a clinical Spontaneous Breathing Trial (SBT) on low Pressure Support (5–8 cmH2O), CPAP 5 cmH2O, or T-piece before deciding on extubation?",
    answer: "30 to 120 minutes",
    distractors: ["2 to 5 minutes", "12 to 24 continuous hours", "Exactly 10 seconds"],
    rationale: "Evidence-based weaning protocols run an initial SBT for 30 minutes (up to 120 minutes in prolonged ventilation/COPD) — long enough to detect endurance failure without needlessly exhausting the diaphragm.",
    wrongReasons: [
      "Two to five minutes is only sufficient to measure initial screening indices like RSBI, not true spontaneous respiratory endurance.",
      "Running an unsupported trial for 12–24 hours risks severe diaphragmatic fatigue and unnecessary airway irritation.",
      "Ten seconds measures only a single MIP or Vital Capacity maneuver rather than sustained spontaneous breathing endurance.",
    ],
  },
  {
    unit: 4, topicId: "4.5", practiceId: "rrt-p4-mechanical-ventilation-weaning", difficulty: "hard", cognitiveProcess: "analyze",
    prompt: "A chronically ventilated patient repeatedly fails Spontaneous Breathing Trials despite normal oxygenation (PaO2 88 on FiO2 0.35), clear chest X-ray, and low secretions. Which metabolic/laboratory abnormality commonly causes reversible diaphragmatic weaning failure?",
    answer: "Low phosphate, magnesium, potassium, or thyroid",
    distractors: ["Mildly elevated serum HDL cholesterol", "Normal hematocrit of 42% on room air", "Physiologic PaCO2 of 40 mmHg and pH 7.40"],
    rationale: "Depleted intracellular ATP electrolytes (low phosphate, potassium, magnesium, calcium), malnutrition, metabolic alkalosis, and severe hypothyroidism weaken diaphragmatic contractility and must be corrected to unlock liberation!",
    wrongReasons: [
      "Elevated HDL cholesterol has no acute impact on diaphragmatic muscle ATP generation or ventilator weaning mechanics.",
      "A normal hematocrit of 42% supports healthy oxygen-carrying capacity (CaO2) and facilitates rather than impairs weaning.",
      "Normal PaCO2 (40 mmHg) and normal arterial pH (7.40) reflect ideal acid-base status without impairing respiratory drive.",
    ],
  },
];

module.exports = { RRT_ITEMS_D3_D4 };

