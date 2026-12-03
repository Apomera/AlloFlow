#!/usr/bin/env node
'use strict';

// Public NCLEX-RN Next Generation (NGN) Foundation Pilot blueprint metadata:
// 4 Official NCSBN Client Needs Categories (95 + 45 + 45 + 155 = 340 items),
// 6 Native Chapters / 24 Topics (4 per chapter), 6 NGN Clinical Judgment Skills (CJ1-CJ6),
// and reputable public HTTPS clinical, pharmacology, and patient-safety references.
// 100% original study framework; zero copyrighted NCSBN questions, case studies, or exam text.

const NCSBN_TEST_PLAN_URL = 'https://www.nclex.com/test-plans.page';
const CDC_ISOLATION_URL = 'https://www.cdc.gov/infection-control/hcp/isolation-precautions/index.html';
const CDC_IMMUNIZATION_URL = 'https://www.cdc.gov/vaccines/hcp/imz-schedules/index.html';
const MEDLINEPLUS_LABS_URL = 'https://medlineplus.gov/lab-tests/';
const MEDLINEPLUS_DRUGS_URL = 'https://medlineplus.gov/druginformation.html';
const AHRQ_SAFETY_URL = 'https://www.ahrq.gov/patient-safety/index.html';
const AHA_ECC_URL = 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines';
const ISMP_HIGH_ALERT_URL = 'https://www.ismp.org/recommendations/high-alert-medications-acute-list';

const ALLOWED_HOSTS = new Set([
  'www.nclex.com',
  'www.cdc.gov',
  'medlineplus.gov',
  'www.ahrq.gov',
  'cpr.heart.org',
  'www.ismp.org',
]);

const NCLEX_SKILLS = [
  { id: 'CJ1', label: 'Recognize Cues: Identify significant assessment findings, vital sign shifts, lab abnormalities, and client safety hazards.' },
  { id: 'CJ2', label: 'Analyze Cues: Link clinical findings to underlying pathophysiology, pharmacology, psychosocial risk, and client needs.' },
  { id: 'CJ3', label: 'Prioritize Hypotheses: Rank clinical urgency using ABCs, unstable-versus-stable status, Maslow hierarchy, and acute risk.' },
  { id: 'CJ4', label: 'Generate Solutions: Plan safe delegation, transmission precautions, dosage and fluid therapy, and therapeutic nursing actions.' },
  { id: 'CJ5', label: 'Take Action: Execute high-alert medication safety, emergency escalation, sterile technique, and legal or ethical advocacy.' },
  { id: 'CJ6', label: 'Evaluate Outcomes: Verify treatment effectiveness, therapeutic drug ranges, ABG compensation, and rapid reassessment triggers.' },
];

// 4 Official NCSBN Client Needs Categories
const NCLEX_DOMAINS = [
  {
    id: 'nclex-safe-effective-care',
    label: 'Safe and Effective Care Environment',
    shortLabel: 'Safe & Effective Care',
    examWeightRange: '25%-37% of NCLEX-RN (Management of Care 15%-21% + Safety and Infection Control 10%-16%)',
    weight: 95 / 340,
    expectedItems: 95,
  },
  {
    id: 'nclex-health-promotion',
    label: 'Health Promotion and Maintenance',
    shortLabel: 'Health Promotion',
    examWeightRange: '6%-12% of NCLEX-RN (antepartum, intrapartum, postpartum, newborn, lifespan milestones, screenings)',
    weight: 45 / 340,
    expectedItems: 45,
  },
  {
    id: 'nclex-psychosocial-integrity',
    label: 'Psychosocial Integrity',
    shortLabel: 'Psychosocial Integrity',
    examWeightRange: '6%-12% of NCLEX-RN (therapeutic communication, crisis/suicide safety, substance withdrawal, psychopharmacology)',
    weight: 45 / 340,
    expectedItems: 45,
  },
  {
    id: 'nclex-physiological-integrity',
    label: 'Physiological Integrity',
    shortLabel: 'Physiological Integrity',
    examWeightRange: '43%-67% of NCLEX-RN (Basic Care 6%-12%, Pharm 13%-19%, Risk Reduction 9%-15%, Adaptation 11%-17%)',
    weight: 155 / 340,
    expectedItems: 155,
  },
];

// 6 Native Chapters (24 Topics / 24 Sections) mapped cleanly to the 4 Official NCSBN Client Needs Categories
const NCLEX_CHAPTER_UNITS = [
  {
    number: 1,
    domainId: 'nclex-safe-effective-care',
    sectionGroup: 'management-of-care',
    label: 'Chapter 1: Safe & Effective Care — Management of Care',
    shortLabel: 'Management of Care',
    examWeightRange: '15%-21% of NCLEX-RN (delegation, prioritization, NGN judgment, legal rights, ethics, disaster triage)',
    topics: [
      'RN1.1 Delegation, Supervision, and Scope of Practice (RN vs LPN/VN vs UAP)',
      'RN1.2 Clinical Prioritization (ABCs, Unstable vs Stable) and NGN Clinical Judgment',
      'RN1.3 Informed Consent, Advance Directives, Legal Rights, and HIPAA Confidentiality',
      'RN1.4 Ethics, Advocacy, Continuity of Care, Quality Improvement, and Disaster Triage',
    ],
    sectionMap: { 'RN1.1': 0, 'RN1.2': 1, 'RN1.3': 2, 'RN1.4': 3 },
  },
  {
    number: 2,
    domainId: 'nclex-safe-effective-care',
    sectionGroup: 'safety-infection-control',
    label: 'Chapter 2: Safe & Effective Care — Safety and Infection Control',
    shortLabel: 'Safety & Infection Control',
    examWeightRange: '10%-16% of NCLEX-RN (isolation precautions, PPE, fall/restraint/seizure safety, fire/hazmat, sterile technique)',
    topics: [
      'RN2.1 Transmission-Based Precautions (Airborne, Droplet, Contact) and PPE Order',
      'RN2.2 Fall Prevention, Safe Mobility, Restraint Alternatives, and Seizure Precautions',
      'RN2.3 Emergency Response (RACE/PASS Fire Safety), Hazmat, and Incident Reporting',
      'RN2.4 Surgical Asepsis, Sterile Field Integrity, and Medical Device Safety',
    ],
    sectionMap: { 'RN2.1': 0, 'RN2.2': 1, 'RN2.3': 2, 'RN2.4': 3 },
  },
  {
    number: 3,
    domainId: 'nclex-health-promotion',
    sectionGroup: 'health-promotion-maintenance',
    label: 'Chapter 3: Health Promotion and Maintenance',
    shortLabel: 'Health Promotion & Maintenance',
    examWeightRange: '6%-12% of NCLEX-RN (antepartum, intrapartum, postpartum, newborn Apgar, lifespan growth, immunizations)',
    topics: [
      'RN3.1 Antepartum Care, Naegele Rule, Prenatal Screening, and High-Risk Pregnancy',
      'RN3.2 Intrapartum Fetal Monitoring (VEAL CHOP), Postpartum Recovery, and Newborn Apgar',
      'RN3.3 Lifespan Developmental Milestones (Pediatric, Adolescent, and Older Adult Care)',
      'RN3.4 Immunizations, Preventive Cancer Screenings, and Risk-Reduction Teaching',
    ],
    sectionMap: { 'RN3.1': 0, 'RN3.2': 1, 'RN3.3': 2, 'RN3.4': 3 },
  },
  {
    number: 4,
    domainId: 'nclex-psychosocial-integrity',
    sectionGroup: 'psychosocial-integrity',
    label: 'Chapter 4: Psychosocial Integrity',
    shortLabel: 'Psychosocial Integrity',
    examWeightRange: '6%-12% of NCLEX-RN (therapeutic communication, crisis/suicide safety, withdrawal, psychopharmacology)',
    topics: [
      'RN4.1 Therapeutic Communication, Nonjudgmental Listening, and Boundary Maintenance',
      'RN4.2 Crisis Intervention, Suicide and Self-Harm Safety, Abuse Reporting, and Grief',
      'RN4.3 Substance Use Disorders, Alcohol and Opioid Withdrawal, and Overdose Response',
      'RN4.4 Psychopharmacology Safety (Lithium, SSRIs, MAOIs, Clozapine, EPS/NMS)',
    ],
    sectionMap: { 'RN4.1': 0, 'RN4.2': 1, 'RN4.3': 2, 'RN4.4': 3 },
  },
  {
    number: 5,
    domainId: 'nclex-physiological-integrity',
    sectionGroup: 'basic-care-and-pharmacology',
    label: 'Chapter 5: Physiological Integrity — Basic Care, Comfort & Pharmacology',
    shortLabel: 'Basic Care & Pharmacology',
    examWeightRange: '19%-31% of NCLEX-RN (Basic Care & Comfort 6%-12% + Pharmacological & Parenteral Therapies 13%-19%)',
    topics: [
      'RN5.1 Basic Care and Comfort: Pain Control, Enteral Feeding, Mobility, and Pressure Injury',
      'RN5.2 Dosage Calculations, IV Drip Rates (gtt/min, mL/hr), Weight-Based & Parkland Math',
      'RN5.3 High-Alert Medications, Antidotes, Anticoagulants (INR/aPTT), and Drug Levels',
      'RN5.4 IV Fluids, Central Venous Access, Blood Transfusion Reactions, and TPN Safety',
    ],
    sectionMap: { 'RN5.1': 0, 'RN5.2': 1, 'RN5.3': 2, 'RN5.4': 3 },
  },
  {
    number: 6,
    domainId: 'nclex-physiological-integrity',
    sectionGroup: 'risk-reduction-adaptation',
    label: 'Chapter 6: Physiological Integrity — Risk Reduction & Physiological Adaptation',
    shortLabel: 'Risk Reduction & Adaptation',
    examWeightRange: '20%-32% of NCLEX-RN (Reduction of Risk Potential 9%-15% + Physiological Adaptation 11%-17%)',
    topics: [
      'RN6.1 Acid-Base Balance (ABG Compensation, Anion Gap), Electrolytes, and Critical Labs',
      'RN6.2 Cardiac Telemetry, Hemodynamics (MAP), Perioperative Care, and Diagnostic Prep',
      'RN6.3 Shock, Sepsis Escalation, Heart Failure, and Acute Respiratory Failure (COPD/PE)',
      'RN6.4 Endocrine Crises (DKA/HHS/Thyroid), Neurologic Stroke/ICP/GCS, and Burn Care',
    ],
    sectionMap: { 'RN6.1': 0, 'RN6.2': 1, 'RN6.3': 2, 'RN6.4': 3 },
  },
];

const OFFICIAL_TOPIC_IDS = NCLEX_CHAPTER_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const NCLEX_SOURCE_CATALOG = [
  {
    id: 'ncsbn-nclex-rn-test-plan',
    title: 'NCSBN NCLEX-RN Test Plan and Next Generation NCLEX Clinical Judgment Measurement Model',
    organization: 'National Council of State Boards of Nursing (NCSBN)',
    url: NCSBN_TEST_PLAN_URL,
    credibility: 'Official public licensure test plan defining the four Client Needs categories, eight subcategories, and six-step NGN Clinical Judgment Measurement Model.',
  },
  {
    id: 'cdc-isolation-precautions',
    title: 'CDC Guideline for Isolation Precautions: Preventing Transmission of Infectious Agents in Healthcare Settings',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: CDC_ISOLATION_URL,
    credibility: 'Authoritative public federal infection-control guideline specifying Standard, Contact, Droplet, and Airborne precautions plus PPE donning and doffing sequence.',
  },
  {
    id: 'cdc-immunization-schedules',
    title: 'CDC Recommended Child, Adolescent, and Adult Immunization Schedules',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: CDC_IMMUNIZATION_URL,
    credibility: 'Official U.S. public health vaccination schedule detailing live-attenuated contraindications, childhood milestones, and adult preventive vaccines.',
  },
  {
    id: 'nih-medlineplus-labs',
    title: 'NIH MedlinePlus Medical Tests and Clinical Laboratory Reference Guide',
    organization: 'National Library of Medicine (NIH)',
    url: MEDLINEPLUS_LABS_URL,
    credibility: 'Public federal clinical laboratory guide covering electrolytes, arterial blood gases, coagulation indices, renal panels, and diagnostic preparation.',
  },
  {
    id: 'nih-medlineplus-drugs',
    title: 'NIH MedlinePlus Drug Information and Medication Safety Reference',
    organization: 'National Library of Medicine (NIH)',
    url: MEDLINEPLUS_DRUGS_URL,
    credibility: 'Authoritative public pharmacology resource detailing therapeutic monitoring windows, adverse reactions, contraindications, and reversal agents.',
  },
  {
    id: 'ahrq-patient-safety',
    title: 'AHRQ Patient Safety Network, Fall Prevention, and Healthcare Quality Resources',
    organization: 'Agency for Healthcare Research and Quality (AHRQ)',
    url: AHRQ_SAFETY_URL,
    credibility: 'Federal patient-safety authority publishing evidence-based toolkits on fall reduction, SBAR handoffs, root-cause analysis, and medication reconciliation.',
  },
  {
    id: 'aha-ecc-guidelines',
    title: 'American Heart Association Guidelines for CPR and Emergency Cardiovascular Care',
    organization: 'American Heart Association (AHA)',
    url: AHA_ECC_URL,
    credibility: 'Authoritative national resuscitation and acute cardiovascular care guidelines covering rhythm recognition, defibrillation, stroke, and hemodynamic stabilization.',
  },
  {
    id: 'ismp-high-alert-meds',
    title: 'ISMP List of High-Alert Medications in Acute Care Settings',
    organization: 'Institute for Safe Medication Practices (ISMP)',
    url: ISMP_HIGH_ALERT_URL,
    credibility: 'Recognized clinical medication-safety reference specifying independent double-checks and safeguards for insulin, anticoagulants, opioids, electrolytes, and magnesium sulfate.',
  },
];

const SECTION_HEADINGS_BY_CHAPTER = {
  1: [
    'Delegation, Supervision, and Scope of Practice (RN vs LPN/VN vs UAP)',
    'Clinical Prioritization (ABCs, Unstable vs Stable) and NGN Clinical Judgment',
    'Informed Consent, Advance Directives, Legal Rights, and HIPAA Confidentiality',
    'Ethics, Advocacy, Continuity of Care, Quality Improvement, and Disaster Triage',
  ],
  2: [
    'Transmission-Based Precautions (Airborne, Droplet, Contact) and PPE Order',
    'Fall Prevention, Safe Mobility, Restraint Alternatives, and Seizure Precautions',
    'Emergency Response (RACE/PASS Fire Safety), Hazmat, and Incident Reporting',
    'Surgical Asepsis, Sterile Field Integrity, and Medical Device Safety',
  ],
  3: [
    'Antepartum Care, Naegele Rule, Prenatal Screening, and High-Risk Pregnancy',
    'Intrapartum Fetal Monitoring (VEAL CHOP), Postpartum Recovery, and Newborn Apgar',
    'Lifespan Developmental Milestones (Pediatric, Adolescent, and Older Adult Care)',
    'Immunizations, Preventive Cancer Screenings, and Risk-Reduction Teaching',
  ],
  4: [
    'Therapeutic Communication, Nonjudgmental Listening, and Boundary Maintenance',
    'Crisis Intervention, Suicide and Self-Harm Safety, Abuse Reporting, and Grief',
    'Substance Use Disorders, Alcohol and Opioid Withdrawal, and Overdose Response',
    'Psychopharmacology Safety (Lithium, SSRIs, MAOIs, Clozapine, EPS/NMS)',
  ],
  5: [
    'Basic Care and Comfort: Pain Control, Enteral Feeding, Mobility, and Pressure Injury',
    'Dosage Calculations, IV Drip Rates (gtt/min, mL/hr), Weight-Based & Parkland Math',
    'High-Alert Medications, Antidotes, Anticoagulants (INR/aPTT), and Drug Levels',
    'IV Fluids, Central Venous Access, Blood Transfusion Reactions, and TPN Safety',
  ],
  6: [
    'Acid-Base Balance (ABG Compensation, Anion Gap), Electrolytes, and Critical Labs',
    'Cardiac Telemetry, Hemodynamics (MAP), Perioperative Care, and Diagnostic Prep',
    'Shock, Sepsis Escalation, Heart Failure, and Acute Respiratory Failure (COPD/PE)',
    'Endocrine Crises (DKA/HHS/Thyroid), Neurologic Stroke/ICP/GCS, and Burn Care',
  ],
};

const sectionMetaByTopic = new Map();
for (const unit of NCLEX_CHAPTER_UNITS) {
  const chId = `nclex-ch-${String(unit.number).padStart(2, '0')}`;
  const headings = SECTION_HEADINGS_BY_CHAPTER[unit.number];
  for (const topicLabel of unit.topics) {
    const topicId = topicLabel.split(' ')[0];
    const secIdx = unit.sectionMap[topicId] ?? 0;
    sectionMetaByTopic.set(topicId, {
      chapterNumber: unit.number,
      domainId: unit.domainId,
      sectionGroup: unit.sectionGroup,
      chapterId: chId,
      sectionIndex: secIdx,
      sectionId: `${chId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: headings[secIdx],
    });
  }
}

function chapterReferences(chapterNumber) {
  if (chapterNumber === 1) return [NCSBN_TEST_PLAN_URL, AHRQ_SAFETY_URL, AHA_ECC_URL];
  if (chapterNumber === 2) return [NCSBN_TEST_PLAN_URL, CDC_ISOLATION_URL, AHRQ_SAFETY_URL];
  if (chapterNumber === 3) return [NCSBN_TEST_PLAN_URL, CDC_IMMUNIZATION_URL, MEDLINEPLUS_LABS_URL];
  if (chapterNumber === 4) return [NCSBN_TEST_PLAN_URL, MEDLINEPLUS_DRUGS_URL, AHRQ_SAFETY_URL];
  if (chapterNumber === 5) return [NCSBN_TEST_PLAN_URL, ISMP_HIGH_ALERT_URL, MEDLINEPLUS_DRUGS_URL, AHRQ_SAFETY_URL];
  return [NCSBN_TEST_PLAN_URL, MEDLINEPLUS_LABS_URL, AHA_ECC_URL, ISMP_HIGH_ALERT_URL];
}

function sourceDetailsForChapter(chapterNumber) {
  const urls = new Set(chapterReferences(chapterNumber));
  return NCLEX_SOURCE_CATALOG.filter((src) => urls.has(src.url)).slice(0, 3);
}

module.exports = {
  NCSBN_TEST_PLAN_URL,
  CDC_ISOLATION_URL,
  CDC_IMMUNIZATION_URL,
  MEDLINEPLUS_LABS_URL,
  MEDLINEPLUS_DRUGS_URL,
  AHRQ_SAFETY_URL,
  AHA_ECC_URL,
  ISMP_HIGH_ALERT_URL,
  ALLOWED_HOSTS,
  NCLEX_SKILLS,
  NCLEX_DOMAINS,
  NCLEX_CHAPTER_UNITS,
  OFFICIAL_TOPIC_IDS,
  NCLEX_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_CHAPTER,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
};
