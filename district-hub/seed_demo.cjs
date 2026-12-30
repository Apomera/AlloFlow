#!/usr/bin/env node
// One-Command Live Demo Launcher for AlloFlow District Progress Hub.
// Starts a self-hosted in-memory SQLite District Hub on http://127.0.0.1:8787 pre-seeded
// with 2 schools, 3 classes, 12 pseudonymous students, multi-week active reading minutes,
// skill-grouped 5-minute DI alerts, and Spanish/Somali L1 transfer notes.
//
// Usage: node district-hub/seed_demo.cjs
'use strict';

const { createDistrictHubServer } = require('./server.cjs');

const PORT = Number(process.env.PORT || 8787);
const ALLOWED_ORIGINS = String(process.env.ALLOWED_ORIGINS || 'http://127.0.0.1:8080,http://localhost:8080,http://127.0.0.1:4173,http://localhost:4173')
  .split(',').map((s) => s.trim()).filter(Boolean);

const DEMO_TOKENS = {
  'demo-admin': { id: 'admin_pps', role: 'district_admin' },
  'demo-principal-east': { id: 'prin_east', role: 'principal', schoolId: 'sch_east' },
  'demo-teacher-104': { id: 't_morales', role: 'teacher', schoolId: 'sch_east', classIds: ['cls_rm104'] },
  'demo-student-fox': { id: 'RiverFox4', role: 'student', schoolId: 'sch_east', classIds: ['cls_rm104'], studentCode: 'RiverFox4' },
};

const { server, store } = createDistrictHubServer({
  dbPath: ':memory:',
  districtName: 'Casco Bay Demo School District',
  pseudonymousOnly: true,
  allowedOrigins: ALLOWED_ORIGINS,
  tokens: DEMO_TOKENS,
});

store.importRoster({
  schools: [
    { id: 'sch_east', name: 'Eastside Elementary' },
    { id: 'sch_harbor', name: 'Harbor Middle & High' },
  ],
  classes: [
    { id: 'cls_rm104', schoolId: 'sch_east', name: 'Room 104 — Foundational Readers', teacherId: 't_morales', gradeBand: 'Early Elementary' },
    { id: 'cls_rm208', schoolId: 'sch_east', name: 'Room 208 — Word Builders', teacherId: 't_chen', gradeBand: 'Upper Elementary' },
    { id: 'cls_ms_lab', schoolId: 'sch_harbor', name: 'Harbor Reading Lab (Section B)', teacherId: 't_hassan', gradeBand: 'Secondary Bridge' },
  ],
  students: [
    { code: 'RiverFox4', schoolId: 'sch_east', classId: 'cls_rm104', weeklyGoalMin: 45, initialStep: 2, currentStep: 4 },
    { code: 'CedarOwl2', schoolId: 'sch_east', classId: 'cls_rm104', weeklyGoalMin: 45, initialStep: 3, currentStep: 4 },
    { code: 'MapleFinch3', schoolId: 'sch_east', classId: 'cls_rm104', weeklyGoalMin: 45, initialStep: 3, currentStep: 5 },
    { code: 'BirchJay7', schoolId: 'sch_east', classId: 'cls_rm104', weeklyGoalMin: 45, initialStep: 2, currentStep: 3 },
    { code: 'PineHawk5', schoolId: 'sch_east', classId: 'cls_rm208', weeklyGoalMin: 45, initialStep: 7, currentStep: 9 },
    { code: 'BrookWren8', schoolId: 'sch_east', classId: 'cls_rm208', weeklyGoalMin: 45, initialStep: 8, currentStep: 9 },
    { code: 'SpruceSeal6', schoolId: 'sch_east', classId: 'cls_rm208', weeklyGoalMin: 45, initialStep: 8, currentStep: 10 },
    { code: 'HarborStar9', schoolId: 'sch_harbor', classId: 'cls_ms_lab', weeklyGoalMin: 45, initialStep: 9, currentStep: 10, secondaryTrack: 'bridge' },
  ],
}, { id: 'seed_demo', role: 'district_admin' });

const nowIso = new Date().toISOString();
const weekAgoIso = new Date(Date.now() - 9 * 86400000).toISOString();

const sampleSessions = [
  {
    sessionId: 'demo-fox-1', learner: 'RiverFox4', lessonTitle: 'Guided Reading Pathway — Step 4',
    finishedLocal: nowIso, activeMs: 48 * 60000, score: { measure: 'guided_pathway', value: 4 },
    items: [
      { activity: 'pathway_step', word: 'shop', target: 'step_4:digraph_sh', correct: true, attempts: 1 },
      { activity: 'pathway_needs_teacher', word: 'ship', target: 'step_4:digraph_sh_ch', correct: false, attempts: 3, teach_kind: 'needs_teacher', l1_transfer: 'Spanish: Short /i/ vs. long /ee/ (ship / sheep)' },
    ],
  },
  {
    sessionId: 'demo-fox-0', learner: 'RiverFox4', lessonTitle: 'Guided Reading Pathway — Step 3',
    finishedLocal: weekAgoIso, activeMs: 42 * 60000, score: { measure: 'guided_pathway', value: 3 },
    items: [{ activity: 'pathway_step', word: 'cat', target: 'step_3:cvc_short_a', correct: true, attempts: 1 }],
  },
  {
    sessionId: 'demo-owl-1', learner: 'CedarOwl2', lessonTitle: 'Guided Reading Pathway — Step 4',
    finishedLocal: nowIso, activeMs: 36 * 60000, score: { measure: 'guided_pathway', value: 4 },
    items: [
      { activity: 'pathway_needs_teacher', word: 'chin', target: 'step_4:digraph_sh_ch', correct: false, attempts: 3, teach_kind: 'needs_teacher', l1_transfer: 'Spanish: /sh/ vs. /ch/ contrast (ship / chip)' },
    ],
  },
  {
    sessionId: 'demo-finch-1', learner: 'MapleFinch3', lessonTitle: 'Guided Reading Pathway — Step 5',
    finishedLocal: nowIso, activeMs: 52 * 60000, score: { measure: 'guided_pathway', value: 5 },
    items: [{ activity: 'pathway_step', word: 'plant', target: 'step_5:blends', correct: true, attempts: 1 }],
  },
  {
    sessionId: 'demo-jay-1', learner: 'BirchJay7', lessonTitle: 'Guided Reading Pathway — Step 3',
    finishedLocal: nowIso, activeMs: 16 * 60000, score: { measure: 'guided_pathway', value: 3 },
    items: [{ activity: 'pathway_step', word: 'bed', target: 'step_3:cvc_short_e', correct: true, attempts: 1 }],
  },
  {
    sessionId: 'demo-hawk-1', learner: 'PineHawk5', lessonTitle: 'Guided Reading Pathway — Step 9',
    finishedLocal: nowIso, activeMs: 47 * 60000, score: { measure: 'guided_pathway', value: 9 },
    items: [{ activity: 'pathway_needs_teacher', word: 'maple', target: 'step_9:syllable_cle', correct: false, attempts: 3, teach_kind: 'needs_teacher' }],
  },
  {
    sessionId: 'demo-star-1', learner: 'HarborStar9', lessonTitle: 'Guided Reading Pathway — Step 10',
    finishedLocal: nowIso, activeMs: 54 * 60000, score: { measure: 'guided_pathway', value: 10 },
    items: [{ activity: 'pathway_step', word: 'predictable', target: 'step_10:morphology', correct: true, attempts: 1 }],
  },
];

for (const s of sampleSessions) {
  store.upsertSession(s, {}, { id: 'seed_demo', role: 'district_admin' });
}

server.listen(PORT, '127.0.0.1', () => {
  console.log('AlloFlow District Hub Demo running at http://127.0.0.1:' + PORT);
  console.log('Allowed browser origins:', ALLOWED_ORIGINS.join(', '));
  console.log('Demo tokens -> admin: "demo-admin" | principal: "demo-principal-east" | teacher: "demo-teacher-104"');
});
