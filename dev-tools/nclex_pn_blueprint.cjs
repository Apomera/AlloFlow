#!/usr/bin/env node
'use strict';

// Public NCLEX-PN (Practical Nurse — NGN) Foundation Pilot blueprint metadata:
// 4 Official NCSBN NCLEX-PN Client Needs Categories (90 + 40 + 40 + 130 = 300 items),
// 5 Native Chapters / 20 Topics (4 per chapter), 6 NGN Clinical Judgment Skills (CJ1-CJ6),
// and reputable public HTTPS clinical, pharmacology, and patient-safety references (all existing catalog URLs).
// 100% original LPN/LVN scope-of-practice study framework; zero copyrighted NCSBN questions or exam text.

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

const NCLEX_PN_SKILLS = [
  { id: 'CJ1', label: 'Recognize Cues: Collect focused LPN/LVN data, vital-sign shifts, abnormal lab thresholds, and bedside safety hazards.' },
  { id: 'CJ2', label: 'Analyze Cues: Distinguish expected chronic findings from acute exacerbations requiring prompt RN or provider escalation.' },
  { id: 'CJ3', label: 'Prioritize Hypotheses: Rank practical-nursing bedside urgency using ABCs, client stability, and immediate physical safety.' },
  { id: 'CJ4', label: 'Generate Solutions: Select LPN-scope interventions, UAP delegation assignments, isolation precautions, and comfort measures.' },
  { id: 'CJ5', label: 'Take Action: Execute safe PO/IM/SubQ/topical medication administration, sterile dressings, tracheostomy care, and SBAR reporting.' },
  { id: 'CJ6', label: 'Evaluate Outcomes: Monitor client response to therapy, net fluid I&O balance, blood glucose trends, and reinforcement of teaching.' },
];

// 4 Official NCSBN NCLEX-PN Client Needs Categories
const NCLEX_PN_DOMAINS = [
  {
    id: 'pn-safe-effective-care',
    label: 'Safe and Effective Care Environment',
    shortLabel: 'Safe & Effective Care',
    examWeightRange: '28%-40% of NCLEX-PN (Coordinated Care 18%-24% + Safety and Infection Control 10%-16%)',
    weight: 90 / 300,
    expectedItems: 90,
  },
  {
    id: 'pn-health-promotion',
    label: 'Health Promotion and Maintenance',
    shortLabel: 'Health Promotion',
    examWeightRange: '6%-12% of NCLEX-PN (prenatal/postpartum/newborn data collection, milestones, immunizations, reinforcement)',
    weight: 40 / 300,
    expectedItems: 40,
  },
  {
    id: 'pn-psychosocial-integrity',
    label: 'Psychosocial Integrity',
    shortLabel: 'Psychosocial Integrity',
    examWeightRange: '9%-15% of NCLEX-PN (therapeutic communication, grief/coping, dementia/delirium safety, behavioral crisis reporting)',
    weight: 40 / 300,
    expectedItems: 40,
  },
  {
    id: 'pn-physiological-integrity',
    label: 'Physiological Integrity',
    shortLabel: 'Physiological Integrity',
    examWeightRange: '39%-63% of NCLEX-PN (Basic Care 7%-13%, Pharm 10%-16%, Risk Reduction 9%-15%, Adaptation 7%-13%)',
    weight: 130 / 300,
    expectedItems: 130,
  },
];

// 5 Native Chapters (20 Topics / 20 Sections) mapped cleanly to the 4 Official NCSBN NCLEX-PN Client Needs
const NCLEX_PN_CHAPTER_UNITS = [
  {
    number: 1,
    domainId: 'pn-safe-effective-care',
    sectionGroup: 'safe-effective-care',
    label: 'Chapter 1: Safe & Effective Care — Coordinated Care & Infection Control',
    shortLabel: 'Coordinated Care & Safety',
    examWeightRange: '28%-40% of NCLEX-PN (LPN/LVN scope, data collection, UAP delegation, SBAR, HIPAA, isolation & fall safety)',
    topics: [
      'PN1.1 LPN/LVN Scope of Practice, Focused Data Collection, and UAP Delegation',
      'PN1.2 Teaching Reinforcement, SBAR Escalation, HIPAA Privacy, and Client Rights',
      'PN1.3 Standard and Transmission-Based Precautions, PPE Sequence, and Sterile Technique',
      'PN1.4 Fall Prevention, Restraint Safety, Fire Response (RACE/PASS), and Hazard Control',
    ],
    sectionMap: { 'PN1.1': 0, 'PN1.2': 1, 'PN1.3': 2, 'PN1.4': 3 },
  },
  {
    number: 2,
    domainId: 'pn-health-promotion',
    sectionGroup: 'health-promotion',
    label: 'Chapter 2: Health Promotion and Maintenance',
    shortLabel: 'Health Promotion',
    examWeightRange: '6%-12% of NCLEX-PN (maternal-newborn data collection, lifespan milestones, vaccines, self-care reinforcement)',
    topics: [
      'PN2.1 Prenatal, Intrapartum, and Postpartum Data Collection and Warning Signs',
      'PN2.2 Newborn Transition, Feeding Support, Jaundice Screening, and Safe Sleep',
      'PN2.3 Lifespan Growth Milestones from Infancy Through Healthy Aging',
      'PN2.4 Immunization Schedules, Preventive Screenings, and Self-Care Reinforcement',
    ],
    sectionMap: { 'PN2.1': 0, 'PN2.2': 1, 'PN2.3': 2, 'PN2.4': 3 },
  },
  {
    number: 3,
    domainId: 'pn-psychosocial-integrity',
    sectionGroup: 'psychosocial-integrity',
    label: 'Chapter 3: Psychosocial Integrity',
    shortLabel: 'Psychosocial Integrity',
    examWeightRange: '9%-15% of NCLEX-PN (therapeutic communication, grief/coping, dementia/delirium safety, behavioral reporting)',
    topics: [
      'PN3.1 Therapeutic Communication, Active Listening, and Professional Boundaries',
      'PN3.2 Grief Support, Adaptive Coping, Stress Reduction, and Cultural Humility',
      'PN3.3 Dementia Care, Delirium Recognition, Sundowning, and Long-Term Care Safety',
      'PN3.4 Behavioral Health Data Collection, Withdrawal Cues, and Crisis Escalation',
    ],
    sectionMap: { 'PN3.1': 0, 'PN3.2': 1, 'PN3.3': 2, 'PN3.4': 3 },
  },
  {
    number: 4,
    domainId: 'pn-physiological-integrity',
    sectionGroup: 'basic-care-pharmacology',
    label: 'Chapter 4: Physiological Integrity I — Basic Care, Comfort & Pharmacology',
    shortLabel: 'Basic Care & Pharmacology',
    examWeightRange: '17%-29% of NCLEX-PN (ADLs, mobility, nutrition, skin/ostomy, PO/IM/SubQ meds, LPN IV scope, dosage math)',
    topics: [
      'PN4.1 ADLs, Safe Mobility, Assistive Devices, Therapeutic Diets, and Ostomy Care',
      'PN4.2 Skin Integrity, Pressure Injury Staging, Pain Comfort, and Restorative Sleep',
      'PN4.3 Safe Medication Administration (6 Rights, PO/IM/SubQ/Topical, and LPN IV Scope)',
      'PN4.4 Practical Nurse Dosage Calculations, Insulin Profiles, and Adverse Effect Reporting',
    ],
    sectionMap: { 'PN4.1': 0, 'PN4.2': 1, 'PN4.3': 2, 'PN4.4': 3 },
  },
  {
    number: 5,
    domainId: 'pn-physiological-integrity',
    sectionGroup: 'risk-reduction-adaptation',
    label: 'Chapter 5: Physiological Integrity II — Risk Reduction & Adaptation',
    shortLabel: 'Risk Reduction & Adaptation',
    examWeightRange: '16%-28% of NCLEX-PN (vitals, glucometry, labs/specimens, chronic exacerbations, wound/trach/O2/I&O)',
    topics: [
      'PN5.1 Vital Sign Trends, Neuro Checks, Point-of-Care Glucometry, and Specimen Collection',
      'PN5.2 Diagnostic Prep, Therapeutic Lab Thresholds, and Post-Operative Data Collection',
      'PN5.3 Stable Chronic Disease Monitoring (COPD, Heart Failure, Diabetes, CKD) and Escalation',
      'PN5.4 Sterile Wound Care, Tracheostomy Suctioning, Oxygen Delivery, and Fluid Balance',
    ],
    sectionMap: { 'PN5.1': 0, 'PN5.2': 1, 'PN5.3': 2, 'PN5.4': 3 },
  },
];

const OFFICIAL_TOPIC_IDS = NCLEX_PN_CHAPTER_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const NCLEX_PN_SOURCE_CATALOG = [
  {
    id: 'ncsbn-nclex-pn-test-plan',
    title: 'NCSBN NCLEX-PN Examination Test Plan and Next Generation Clinical Judgment Model',
    organization: 'National Council of State Boards of Nursing (NCSBN)',
    url: NCSBN_TEST_PLAN_URL,
    credibility: 'Official public licensure test plan defining the four NCLEX-PN Client Needs categories, LPN/VN practice boundaries, and clinical judgment framework.',
  },
  {
    id: 'cdc-isolation-precautions',
    title: 'CDC Guideline for Isolation Precautions: Preventing Transmission of Infectious Agents',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: CDC_ISOLATION_URL,
    credibility: 'Authoritative U.S. public health standard defining Standard, Contact, Droplet, and Airborne precautions and PPE sequences.',
  },
  {
    id: 'cdc-immunization-schedules',
    title: 'CDC Recommended Child, Adolescent, and Adult Immunization Schedules',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: CDC_IMMUNIZATION_URL,
    credibility: 'Official national public immunization schedule guiding routine pediatric, maternal, and older-adult vaccine reinforcement.',
  },
  {
    id: 'medlineplus-lab-tests',
    title: 'MedlinePlus Medical Encyclopedia: Laboratory Tests and Reference Values',
    organization: 'U.S. National Library of Medicine (NIH)',
    url: MEDLINEPLUS_LABS_URL,
    credibility: 'Peer-reviewed NIH public reference for electrolyte, renal, hematology, coagulation, and blood glucose thresholds.',
  },
  {
    id: 'medlineplus-drugs',
    title: 'MedlinePlus Drug Information and Patient Medication Safety Guides',
    organization: 'U.S. National Library of Medicine (NIH)',
    url: MEDLINEPLUS_DRUGS_URL,
    credibility: 'Authoritative NIH public pharmacology database detailing administration routes, therapeutic monitoring, and adverse-effect warnings.',
  },
  {
    id: 'ahrq-patient-safety',
    title: 'AHRQ Patient Safety Network (PSNet): Fall Prevention, Hand Hygiene, and SBAR Communication',
    organization: 'Agency for Healthcare Research and Quality (AHRQ)',
    url: AHRQ_SAFETY_URL,
    credibility: 'Federal healthcare quality agency publishing evidence-based inpatient and long-term care safety practices.',
  },
  {
    id: 'aha-ecc-guidelines',
    title: 'American Heart Association CPR and Emergency Cardiovascular Care (ECC) Guidelines',
    organization: 'American Heart Association (AHA)',
    url: AHA_ECC_URL,
    credibility: 'Widely adopted clinical consensus standard for BLS response, airway positioning, and emergency escalation.',
  },
  {
    id: 'ismp-high-alert',
    title: 'ISMP List of High-Alert Medications in Acute and Long-Term Care Settings',
    organization: 'Institute for Safe Medication Practices (ISMP)',
    url: ISMP_HIGH_ALERT_URL,
    credibility: 'Independent medication-safety organization establishing independent double-check safeguards for insulin, anticoagulants, and opioids.',
  },
];

const sourceByUrl = new Map(NCLEX_PN_SOURCE_CATALOG.map((s) => [s.url, s]));

const sectionMetaByTopic = new Map();
for (const ch of NCLEX_PN_CHAPTER_UNITS) {
  const chapterId = `nclexpn-ch-${String(ch.number).padStart(2, '0')}`;
  for (const [topicId, secIdx] of Object.entries(ch.sectionMap)) {
    const topicLabel = ch.topics.find((t) => t.startsWith(topicId + ' ')) || topicId;
    sectionMetaByTopic.set(topicId, {
      chapterNumber: ch.number,
      chapterId,
      domainId: ch.domainId,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: topicLabel.slice(topicId.length + 1),
    });
  }
}

function chapterReferences(chapterNum) {
  const map = {
    1: [NCSBN_TEST_PLAN_URL, CDC_ISOLATION_URL, AHRQ_SAFETY_URL],
    2: [NCSBN_TEST_PLAN_URL, CDC_IMMUNIZATION_URL, MEDLINEPLUS_LABS_URL],
    3: [NCSBN_TEST_PLAN_URL, AHRQ_SAFETY_URL, MEDLINEPLUS_DRUGS_URL],
    4: [NCSBN_TEST_PLAN_URL, ISMP_HIGH_ALERT_URL, MEDLINEPLUS_DRUGS_URL],
    5: [NCSBN_TEST_PLAN_URL, MEDLINEPLUS_LABS_URL, AHA_ECC_URL],
  };
  return map[chapterNum] || map[1];
}

function sourceDetailsForChapter(chapterNum) {
  return chapterReferences(chapterNum).map((url) => {
    const s = sourceByUrl.get(url);
    return { title: s.title, organization: s.organization, url: s.url, credibility: s.credibility };
  });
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
  NCLEX_PN_SKILLS,
  NCLEX_PN_DOMAINS,
  NCLEX_PN_CHAPTER_UNITS,
  OFFICIAL_TOPIC_IDS,
  NCLEX_PN_SOURCE_CATALOG,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
};
