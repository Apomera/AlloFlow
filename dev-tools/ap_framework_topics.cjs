#!/usr/bin/env node
'use strict';

// Public AP framework topic ids, transcribed from the official Course and Exam
// Descriptions on 2026-09-06.
//
// Only the topic NUMBERING is recorded here. No topic titles, learning
// objectives, essential knowledge statements, or any other CED prose is
// reproduced: the numbering is the factual index a pack needs in order to state
// which public framework topics it targets, which is what
// `blueprint.officialFrameworkTopicIds` means in the packs that already declare
// one (Calculus AB, Statistics, U.S. Government, U.S. History).
//
// Each list below was verified two ways before being recorded: the id set was
// read out of the official CED PDF, and it was compared against the topic ids
// the pack's items already carry. All three matched exactly, so declaring the
// universe records what the pack already does rather than changing its scope.
//
// AP Physics 1 is deliberately absent. Its pack numbers topics on an internal
// scheme that does not correspond to the CED: the pack's "2.6 Circular Motion"
// is the CED's 2.9, its "3.4 Power" is the CED's 3.5, it carries a topic 4.5
// ("Collisions") where the CED's Unit 4 ends at 4.4, and it has no items for
// five real CED topics (2.8 Spring Forces, 2.9 Circular Motion, 5.6, 6.5, 6.6).
// Declaring an official universe for it would report a coverage figure against
// ids that do not mean what they appear to mean. It needs a crosswalk from its
// internal numbering to the framework first; see `topicIdScheme` on that pack.

const AP_FRAMEWORK_TOPIC_SOURCES = Object.freeze({
  'ap-biology-foundation-pilot': {
    cedLabel: 'AP Biology Course and Exam Description, Effective Fall 2025',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-biology-course-and-exam-description.pdf',
    transcribedAt: '2026-09-06',
    // Units 1-8. Topics per unit: 7, 10, 5, 6, 5, 8, 12, 7.
    topicsPerUnit: [7, 10, 5, 6, 5, 8, 12, 7],
  },
  'ap-chemistry-foundation-pilot': {
    cedLabel: 'AP Chemistry Course and Exam Description, Effective Fall 2024',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-chemistry-course-and-exam-description.pdf',
    transcribedAt: '2026-09-06',
    // Units 1-9. Topics per unit: 8, 7, 13, 9, 11, 9, 12, 11, 11.
    topicsPerUnit: [8, 7, 13, 9, 11, 9, 12, 11, 11],
  },
  'ap-psychology-pilot': {
    cedLabel: 'AP Psychology Course and Exam Description, Effective Fall 2025',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-psychology-course-and-exam-description.pdf',
    transcribedAt: '2026-09-06',
    // Units 1-5. Topics per unit: 6, 8, 9, 7, 5.
    topicsPerUnit: [6, 8, 9, 7, 5],
  },
  'ap-environmental-science-foundation-pilot': {
    cedLabel: 'AP Environmental Science Course and Exam Description, Effective Fall 2020',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-environmental-science-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Units 1-9. Topics per unit: 11, 7, 9, 9, 17, 13, 8, 15, 10 (99 topics).
    topicsPerUnit: [11, 7, 9, 9, 17, 13, 8, 15, 10],
  },
  'ap-human-geography-foundation-pilot': {
    cedLabel: 'AP Human Geography Course and Exam Description, Effective Fall 2020',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-human-geography-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Units 1-7. Topics per unit: 7, 12, 8, 10, 12, 11, 8 (68 topics).
    topicsPerUnit: [7, 12, 8, 10, 12, 11, 8],
  },
  'ap-world-history-modern-foundation-pilot': {
    cedLabel: 'AP World History: Modern Course and Exam Description, Effective Fall 2020',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-world-history-modern-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Units 1-9. Topics per unit: 7, 7, 4, 8, 10, 8, 9, 9, 9 (71 topics).
    topicsPerUnit: [7, 7, 4, 8, 10, 8, 9, 9, 9],
  },
  'ap-macroeconomics-foundation-pilot': {
    cedLabel: 'AP Macroeconomics Course and Exam Description, Effective Fall 2022 (Ample Reserves Updated)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-macroeconomics-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Units 1-6. Topics per unit: 6, 7, 9, 7, 7, 6 (42 topics).
    topicsPerUnit: [6, 7, 9, 7, 7, 6],
  },
  'ap-microeconomics-foundation-pilot': {
    cedLabel: 'AP Microeconomics Course and Exam Description, Effective Fall 2022',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-microeconomics-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Units 1-6. Topics per unit: 6, 9, 7, 5, 4, 5 (36 topics).
    topicsPerUnit: [6, 9, 7, 5, 4, 5],
  },
  'ap-english-language-foundation-pilot': {
    cedLabel: 'AP English Language and Composition Course and Exam Description, Effective Fall 2020',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-english-language-and-composition-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Units 1-9. Topics per unit: 4 each (36 topics: 1.1-9.4).
    topicsPerUnit: [4, 4, 4, 4, 4, 4, 4, 4, 4],
  },
  'ap-computer-science-principles-foundation-pilot': {
    cedLabel: 'AP Computer Science Principles Course and Exam Description, Effective Fall 2023',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-computer-science-principles-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Big Ideas 1-5. Topics per Big Idea: 4, 4, 18, 3, 6 (35 topics).
    topicsPerUnit: [4, 4, 18, 3, 6],
  },
  'ap-computer-science-a-foundation-pilot': {
    cedLabel: 'AP Computer Science A Course and Exam Description, Effective Fall 2025 (4-Unit Revision)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-computer-science-a-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Revised 4-Unit Fall 2025/2026 CED. Topics per unit: 15, 12, 9, 17 (53 topics).
    topicsPerUnit: [15, 12, 9, 17],
  },
  'ap-english-literature-foundation-pilot': {
    cedLabel: 'AP English Literature and Composition Course and Exam Description, Effective Fall 2020',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-english-literature-and-composition-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // 9 Units (Short Fiction I-III, Poetry I-III, Longer Fiction/Drama I-III), 4 topics each (36 topics).
    topicsPerUnit: [4, 4, 4, 4, 4, 4, 4, 4, 4],
  },
  'ap-precalculus-foundation-pilot': {
    cedLabel: 'AP Precalculus Course and Exam Description, Effective Fall 2023 (Units 1-3 Exam-Assessed Scope)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // Exam-assessed Units 1-3 (Unit 4 is optional and not assessed on the AP Exam): 14, 15, 15 (44 topics).
    topicsPerUnit: [14, 15, 15],
  },
  'ap-calculus-bc-foundation-pilot': {
    cedLabel: 'AP Calculus AB and BC Course and Exam Description, Effective Fall 2020',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-calculus-ab-and-bc-course-and-exam-description.pdf',
    transcribedAt: '2026-11-26',
    // All 10 AP Calculus BC units (Units 1-8 including BC-only extensions + Units 9-10): 111 topics.
    topicsPerUnit: [16, 10, 6, 7, 12, 14, 9, 13, 9, 15],
  },
  'ap-european-history-foundation-pilot': {
    cedLabel: 'AP European History Course and Exam Description, Effective Fall 2020',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-european-history-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 9 Units (c. 1450 to Present): 11, 8, 8, 7, 9, 10, 9, 11, 15 (88 topics).
    topicsPerUnit: [11, 8, 8, 7, 9, 10, 9, 11, 15],
  },
  'ap-physics-2-foundation-pilot': {
    cedLabel: 'AP Physics 2: Algebra-Based Course and Exam Description, Effective Fall 2024 (Units 9-15)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-physics-2-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // Revised Fall 2024 7-Unit CED numbered Units 9-15 (Fluids moved to Physics 1; Waves/Sound in Unit 14): 45 topics.
    firstUnitNumber: 9,
    topicsPerUnit: [5, 7, 8, 4, 4, 9, 8],
  },
  'ap-physics-c-mechanics-foundation-pilot': {
    cedLabel: 'AP Physics C: Mechanics Course and Exam Description, Effective Fall 2024 (7 Calculus Units)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-physics-c-mechanics-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // Revised Fall 2024 7-Unit Calculus-Based CED (Units 1-7): 5, 10, 5, 4, 6, 6, 5 (41 topics).
    topicsPerUnit: [5, 10, 5, 4, 6, 6, 5],
  },
  'ap-art-history-foundation-pilot': {
    cedLabel: 'AP Art History Course and Exam Description, Effective Fall 2020 (10 Content Areas)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-art-history-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 10 Official Content Areas (Units 1-10): 3, 4, 5, 4, 4, 4, 3, 4, 4, 4 (39 topics).
    topicsPerUnit: [3, 4, 5, 4, 4, 4, 3, 4, 4, 4],
  },
  'ap-physics-c-em-foundation-pilot': {
    cedLabel: 'AP Physics C: Electricity and Magnetism Course and Exam Description, Effective Fall 2024 (Units 8-13)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-physics-c-electricity-and-magnetism-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // Revised Fall 2024 6-Unit Calculus-Based CED numbered Units 8-13: 6, 3, 4, 5, 4, 6 (28 topics).
    firstUnitNumber: 8,
    topicsPerUnit: [6, 3, 4, 5, 4, 6],
  },
  'ap-comparative-government-foundation-pilot': {
    cedLabel: 'AP Comparative Government and Politics Course and Exam Description (5 Units, 6 Core Countries)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-comparative-government-and-politics-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 5 Official CED Units (Units 1-5): 10, 9, 9, 6, 9 (43 topics).
    topicsPerUnit: [10, 9, 9, 6, 9],
  },
  'ap-african-american-studies-foundation-pilot': {
    cedLabel: 'AP African American Studies Course and Exam Description (4 Official Units)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-african-american-studies-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 4 Official CED Units (Units 1-4): 11, 24, 18, 21 (74 topics).
    topicsPerUnit: [11, 24, 18, 21],
  },
  'ap-music-theory-foundation-pilot': {
    cedLabel: 'AP Music Theory Course and Exam Description (8 Official Units)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-music-theory-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 8 Official CED Units (Units 1-8): 6, 8, 5, 7, 7, 7, 5, 3 (48 topics).
    topicsPerUnit: [6, 8, 5, 7, 7, 7, 5, 3],
  },
  'ap-seminar-foundation-pilot': {
    cedLabel: 'AP Seminar Course and Exam Description (5 Official QUEST Big Ideas)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-seminar-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 5 Official QUEST Big Ideas (Units 1-5): 3, 3, 3, 3, 3 (15 Enduring-Understanding topics).
    topicsPerUnit: [3, 3, 3, 3, 3],
  },
  'ap-spanish-language-foundation-pilot': {
    cedLabel: 'AP Spanish Language and Culture Course and Exam Description (6 Official Cultural Themes)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-spanish-language-and-culture-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 6 Official CED Cultural Themes (Units 1-6): 6, 6, 6, 6, 6, 6 (36 topics 1.1-6.6).
    topicsPerUnit: [6, 6, 6, 6, 6, 6],
  },
  'ap-french-language-foundation-pilot': {
    cedLabel: 'AP French Language and Culture Course and Exam Description (6 Official Cultural Themes)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-french-language-and-culture-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 6 Official CED Cultural Themes (Units 1-6): 6, 6, 6, 6, 6, 6 (36 topics 1.1-6.6).
    topicsPerUnit: [6, 6, 6, 6, 6, 6],
  },
  'ap-research-foundation-pilot': {
    cedLabel: 'AP Research Course and Exam Description (5 Official QUEST Big Ideas)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-research-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 5 Official QUEST Big Ideas (Units 1-5): 4, 4, 4, 4, 4 (20 topics 1.1-5.4).
    topicsPerUnit: [4, 4, 4, 4, 4],
  },
  'ap-spanish-literature-foundation-pilot': {
    cedLabel: 'AP Spanish Literature and Culture Course and Exam Description (8 Official Chronological Units)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-spanish-literature-and-culture-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 8 Official Chronological Units (Units 1-8): 3, 4, 5, 4, 5, 5, 5, 5 (36 topics 1.1-8.5).
    topicsPerUnit: [3, 4, 5, 4, 5, 5, 5, 5],
  },
  'ap-german-language-foundation-pilot': {
    cedLabel: 'AP German Language and Culture Course and Exam Description (6 Official Cultural Themes)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-german-language-and-culture-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 6 Official CED Cultural Themes (Units 1-6): 6, 6, 6, 6, 6, 6 (36 topics 1.1-6.6).
    topicsPerUnit: [6, 6, 6, 6, 6, 6],
  },
  'ap-latin-foundation-pilot': {
    cedLabel: 'AP Latin Course and Exam Description — Revised 2025/2026 CED (6 Official Units)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-latin-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 6 Revised 2025/2026 CED Units (Units 1-6: Prose, Pliny, Vergil): 5, 5, 5, 5, 5, 5 (30 topics 1.1-6.5).
    topicsPerUnit: [5, 5, 5, 5, 5, 5],
  },
  'ap-italian-language-foundation-pilot': {
    cedLabel: 'AP Italian Language and Culture Course and Exam Description (6 Official Cultural Themes)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-italian-language-and-culture-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 6 Official CED Cultural Themes (Units 1-6): 6, 6, 6, 6, 6, 6 (36 topics 1.1-6.6).
    topicsPerUnit: [6, 6, 6, 6, 6, 6],
  },
  'ap-chinese-language-foundation-pilot': {
    cedLabel: 'AP Chinese Language and Culture Course and Exam Description (6 Official Cultural Themes)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-chinese-language-and-culture-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 6 Official CED Cultural Themes (Units 1-6): 6, 6, 6, 6, 6, 6 (36 topics 1.1-6.6).
    topicsPerUnit: [6, 6, 6, 6, 6, 6],
  },
  'ap-japanese-language-foundation-pilot': {
    cedLabel: 'AP Japanese Language and Culture Course and Exam Description (6 Official Cultural Themes)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-japanese-language-and-culture-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 6 Official CED Cultural Themes (Units 1-6): 6, 6, 6, 6, 6, 6 (36 topics 1.1-6.6).
    topicsPerUnit: [6, 6, 6, 6, 6, 6],
  },
  'ap-2d-art-and-design-foundation-pilot': {
    cedLabel: 'AP Art and Design Course and Exam Description — 2-D Art and Design Portfolio (5 Studio & Portfolio Domains)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-art-and-design-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 5 Structured Studio & Portfolio Inquiry Domains (Units 1-5): 5, 5, 5, 5, 5 (25 topics 1.1-5.5).
    topicsPerUnit: [5, 5, 5, 5, 5],
  },
  'ap-3d-art-and-design-foundation-pilot': {
    cedLabel: 'AP Art and Design Course and Exam Description — 3-D Art and Design Portfolio (5 Studio & Portfolio Domains)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-art-and-design-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 5 Structured Studio & Portfolio Inquiry Domains (Units 1-5): 5, 5, 5, 5, 5 (25 topics 1.1-5.5).
    topicsPerUnit: [5, 5, 5, 5, 5],
  },
  'ap-drawing-foundation-pilot': {
    cedLabel: 'AP Art and Design Course and Exam Description — AP Drawing Portfolio (5 Studio & Portfolio Domains)',
    url: 'https://apcentral.collegeboard.org/media/pdf/ap-art-and-design-course-and-exam-description.pdf',
    transcribedAt: '2026-11-27',
    // 5 Structured Studio & Portfolio Inquiry Domains (Units 1-5): 5, 5, 5, 5, 5 (25 topics 1.1-5.5).
    topicsPerUnit: [5, 5, 5, 5, 5],
  },
});

function topicIdsFor(packId) {
  const source = AP_FRAMEWORK_TOPIC_SOURCES[packId];
  if (!source) return null;
  const ids = [];
  const startUnit = Number(source.firstUnitNumber) || 1;
  source.topicsPerUnit.forEach((count, index) => {
    for (let topic = 1; topic <= count; topic += 1) ids.push((startUnit + index) + '.' + topic);
  });
  return ids;
}

const AP_FRAMEWORK_TOPIC_IDS = Object.freeze(Object.keys(AP_FRAMEWORK_TOPIC_SOURCES)
  .reduce((all, packId) => Object.assign(all, { [packId]: Object.freeze(topicIdsFor(packId)) }), {}));

// The provenance stamp a pack records next to its declared topic ids.
function frameworkSourceFor(packId) {
  const source = AP_FRAMEWORK_TOPIC_SOURCES[packId];
  if (!source) return null;
  return {
    cedLabel: source.cedLabel,
    url: source.url,
    transcribedAt: source.transcribedAt,
    note: 'Public framework topic numbering only; no CED prose, titles, or learning objectives are reproduced.',
  };
}

// AP Physics 1's own numbering, recorded so its coverage reads as unmeasured
// rather than silently passing against ids that do not mean what they look like.
const AP_PHYSICS_1_TOPIC_SCHEME = Object.freeze({
  topicIdScheme: 'internal-pack-numbering',
  officialFrameworkTopicCountReference: 43,
  topicIdSchemeNote: 'Item topicIds use an internal numbering that does not correspond to the public AP Physics 1 framework topic numbers. Verified 2026-09-06 against the AP Physics 1: Algebra-Based Course and Exam Description, Effective Fall 2024: the pack’s 2.6 Circular Motion is framework 2.9, its 3.4 Power is framework 3.5, its 2.4 Gravitational Force is framework 2.6, and it carries a topic 4.5 where framework Unit 4 ends at 4.4. A draft label-based crosswalk in dev-tools/ap_physics_1_topic_crosswalk.cjs maps the pack’s 39 topics onto 37 of the 43 framework topics and leaves six with no mapped pack topic: 2.8 Spring Forces, 3.4 Conservation of Energy, 5.2 Connecting Linear and Rotational Motion, 5.6 Newton’s Second Law in Rotational Form, 6.2 Torque and Work, and 6.6 Motion of Orbiting Satellites. That crosswalk is a draft pending AP Physics subject-expert review, so no official framework topic universe is declared and framework coverage for this pack remains unmeasured.',
  topicCrosswalkModule: 'dev-tools/ap_physics_1_topic_crosswalk.cjs',
  topicCrosswalkStatus: 'draft-pending-subject-expert-review',
});

module.exports = { AP_FRAMEWORK_TOPIC_IDS, AP_FRAMEWORK_TOPIC_SOURCES, AP_PHYSICS_1_TOPIC_SCHEME, topicIdsFor, frameworkSourceFor };
