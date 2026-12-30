// AlloFlow District Hub — Zero-Dependency OneRoster 1.1 CSV Importer with Pseudonymous Code Generator.
// Parses orgs.csv, classes.csv, users.csv, and enrollments.csv exported from PowerSchool,
// Infinite Campus, Clever, or ClassLink.
// When pseudonymousOnly=true, deterministically hashes sourcedId + salt into friendly nature codes
// (e.g., PineFox42) so zero real student PII enters the district hub SQLite database, while
// producing an ephemeral local Teacher Binder Lookup CSV for offline classroom reference.
'use strict';

const crypto = require('node:crypto');

const ADJECTIVES = [
  'Pine', 'Maple', 'Cedar', 'Birch', 'Harbor', 'River', 'Brook', 'Meadow',
  'Spruce', 'Acorn', 'Cove', 'Tide', 'Pebble', 'Clover', 'Willow', 'Linden',
  'Fern', 'Summit', 'Trail', 'Coast', 'Breeze', 'Coral', 'Granite', 'Moss',
  'Alder', 'Rowan', 'Lark', 'Marsh', 'Dune', 'Creek', 'Bay', 'Field',
];

const NOUNS = [
  'Fox', 'Owl', 'Finch', 'Wren', 'Loon', 'Seal', 'Hawk', 'Jay',
  'Deer', 'Otter', 'Heron', 'Crane', 'Gull', 'Bear', 'Hare', 'Star',
  'Swan', 'Robin', 'Mink', 'Duck', 'Trout', 'Shell', 'Leaf', 'Kite',
  'Bumble', 'Moth', 'Lynx', 'Puffin', 'Tern', 'Osprey', 'Newt', 'Toad',
];

function parseCsvText(raw) {
  const text = String(raw || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i += 1; }
        else inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(cell);
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== '')) rows.push(row);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim());
  const out = [];
  for (let r = 1; r < rows.length; r += 1) {
    const obj = Object.create(null);
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c];
      if (!key || key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      obj[key] = (rows[r][c] || '').trim();
    }
    out.push(obj);
  }
  return out;
}

function csvCell(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+@\t\r]|^-(?!\d+(?:\.\d+)?$)/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function deriveFriendlyCode(sourcedId, salt) {
  const digest = crypto.createHash('sha256')
    .update(String(salt || 'alloflow-district') + ':' + String(sourcedId || ''))
    .digest();
  const adj = ADJECTIVES[digest[0] % ADJECTIVES.length];
  const noun = NOUNS[digest[1] % NOUNS.length];
  const num = (digest[2] % 90) + 10;
  return adj + noun + String(num);
}

function isInactiveOneRosterRow(row) {
  const st = String((row && row.status) || '').trim().toLowerCase();
  return st === 'tobedeleted' || st === 'inactive';
}

function parseOneRosterBundle(files = {}, options = {}) {
  const pseudonymousOnly = options.pseudonymousOnly !== false;
  const salt = String(options.salt || 'district-salt');

  const orgRows = parseCsvText(files.orgsCsv || '');
  const classRows = parseCsvText(files.classesCsv || '');
  const userRows = parseCsvText(files.usersCsv || '');
  const enrollRows = parseCsvText(files.enrollmentsCsv || '');

  const isDeleted = (row) => String((row && row.status) || '').trim().toLowerCase() === 'tobedeleted';

  const schools = [];
  const schoolById = new Map();
  for (const r of orgRows) {
    if (!r.sourcedId || isInactiveOneRosterRow(r)) continue;
    const rec = { id: r.sourcedId, name: r.name || r.sourcedId };
    schools.push(rec);
    schoolById.set(r.sourcedId, rec);
  }

  // Find primary teacher per class from enrollments.csv
  const teacherByClass = new Map();
  const studentEnrollments = new Map();
  for (const e of enrollRows) {
    if (!e.classSourcedId || !e.userSourcedId || isInactiveOneRosterRow(e)) continue;
    const role = String(e.role || '').toLowerCase();
    if (role === 'teacher' && !teacherByClass.has(e.classSourcedId)) {
      teacherByClass.set(e.classSourcedId, e.userSourcedId);
    } else if (role === 'student' && !studentEnrollments.has(e.userSourcedId)) {
      studentEnrollments.set(e.userSourcedId, {
        classId: e.classSourcedId,
        schoolId: e.schoolSourcedId || '',
      });
    }
  }

  const classes = [];
  const classById = new Map();
  for (const c of classRows) {
    if (!c.sourcedId || isInactiveOneRosterRow(c)) continue;
    const schoolId = c.schoolSourcedId || (schools[0] ? schools[0].id : 'default_school');
    const rec = {
      id: c.sourcedId,
      schoolId,
      name: c.title || c.classCode || c.sourcedId,
      teacherId: teacherByClass.get(c.sourcedId) || '',
      gradeBand: c.grades || 'K-12',
    };
    classes.push(rec);
    classById.set(c.sourcedId, rec);
  }

  const students = [];
  const binderLines = ['learner_code,sourced_id,given_name,family_name,class_id,school_id'];
  const usedCodes = new Set();

  for (const u of userRows) {
    if (!u.sourcedId || isInactiveOneRosterRow(u)) continue;
    const role = String(u.role || '').toLowerCase();
    if (role && role !== 'student') continue;
    const enr = studentEnrollments.get(u.sourcedId) || {};
    const cls = classById.get(enr.classId);
    const classId = enr.classId || (classes[0] ? classes[0].id : 'default_class');
    const schoolId = enr.schoolId || (cls && cls.schoolId) || (schools[0] ? schools[0].id : 'default_school');

    const baseCode = String(pseudonymousOnly
      ? deriveFriendlyCode(u.sourcedId, salt)
      : (u.username || u.sourcedId)).slice(0, 36);
    let code = baseCode;
    let suffix = 1;
    while (usedCodes.has(code.toLowerCase())) {
      code = baseCode + String(suffix);
      suffix += 1;
    }
    usedCodes.add(code.toLowerCase());

    const alias = pseudonymousOnly
      ? code
      : ([u.givenName, u.familyName].filter(Boolean).join(' ') || code);

    students.push({
      code,
      schoolId,
      classId,
      displayAlias: alias,
      weeklyGoalMin: 45,
      currentStep: 1,
    });

    binderLines.push([
      code,
      u.sourcedId,
      u.givenName || '',
      u.familyName || '',
      classId,
      schoolId,
    ].map(csvCell).join(','));
  }

  return {
    roster: { schools, classes, students },
    binderLookupCsv: binderLines.join('\n') + '\n',
    counts: { schools: schools.length, classes: classes.length, students: students.length },
  };
}

module.exports = {
  parseCsvText,
  deriveFriendlyCode,
  parseOneRosterBundle,
};
