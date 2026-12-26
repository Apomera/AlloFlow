'use strict';

// The field sheets are blank planning artifacts. Only the HTML demonstration
// presents fictional examples. The text template has no storage or submit step.
const { JSDOM } = require('jsdom');

const orders = {
  caption: 'Order of first attempts for each pair of participants',
  columns: ['Pair', 'First task', 'Second task'],
  rows: [
    ['Pair 1', '1', 'Contact, current', 'Class, revised'],
    ['Pair 2', '2', 'Class, revised', 'Contact, current'],
    ['Pair 3', '3', 'Class, current', 'Contact, revised'],
    ['Pair 4', '4', 'Contact, revised', 'Class, current'],
  ],
};
const record = {
  caption: 'Private worksheet for one approved visit',
  columns: ['Record', 'First task', 'Second task'],
  rows: [
    ['Task and version', 'Task, edition, date'], ['Access arrangement', 'Format and usual tools'],
    ['Outcome', 'One code'], ['Evidence', 'Fact found or missed'],
    ['Support or barrier', 'Hint or obstacle'], ['Next action', 'Alternative or fix'],
  ].map(([field, help]) => ['Visit', field, help, help]),
};
const counts = {
  caption: 'First visits only · Four planned tasks per column',
  columns: ['Outcome', 'Contact, current', 'Contact, revised', 'Class, current', 'Class, revised'],
  rows: ['I · Correct without coaching', 'H · Correct with help', 'W · Incorrect',
    'B · Blocked', 'S · Stopped', 'M · Missing'].map(label => ['Summary', label, '____', '____', '____', '____']),
};
const rules = [
  '7 of 8 independent correct first attempts', 'at least 3 of 4 per task',
  'no unresolved critical errors', '90-day check',
];
const prompts = [
  'You would like to ask about support in writing. Who would you contact, and how?',
  'Find a caregiver class. How much time would you need? Where would you check dates?',
];

function compareFieldGuide(data, pilot, format) {
  const { compareTables } = require('./verify_review_kit_fidelity.cjs');
  const issues = compareTables([orders, record, counts], data.tables);
  if (pilot) {
    const orderTables = pilot.tables.filter(t => t.caption === orders.caption);
    issues.push(...compareTables([orders], orderTables));
  }
  const proposal = pilot?.text.replace('at least 3 of 4 for each task', 'at least 3 of 4 per task');
  for (const text of [...rules, ...prompts]) {
    if (!data.text.includes(text) || (pilot && !proposal.includes(text))) issues.push('Pilot mismatch for ' + text);
  }
  for (const phrase of ['No partner has committed', 'Leave out names', 'usual supports', 'Keep the first outcome',
    'Keep missing tasks separate', 'Four were planned per column', 'Keep follow-up outcomes separate']) {
    if (!data.text.includes(phrase)) issues.push('Missing safeguard ' + phrase);
  }
  if (format === 'PDF' && (data.pageCount !== 3 || data.tables.some((t, i) => t.pageNo !== i + 1) ||
      data.text.includes('Practice case') || data.text.includes('date picker'))) {
    issues.push('Expected three separate field sheets without rehearsal cases');
  }
  return issues;
}

function fieldText(html) {
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    doc.querySelectorAll('.noprint').forEach(el => el.remove());
    const text = el => el.textContent.replace(/\s+/g, ' ').trim();
    const sections = ['CAREGIVER PILOT FIELD GUIDE', 'Editable copy for offline use. Save completed records only in a location approved by the host.'];
    const blank = ' [enter here]';
    for (const el of doc.querySelectorAll('.sheet > *')) {
      if (el.matches('.prompt-pair')) {
        for (const item of el.children) sections.push([...item.children].map(text).join('\n'));
      } else if (el.matches('.plan')) {
        sections.push(text(el.caption));
        for (const row of [...el.rows].slice(1)) {
          const [id, first, second] = [...row.cells].map(text);
          sections.push('Pair ' + id + '\n1. ' + first + '\n2. ' + second);
        }
      } else if (el.matches('.write, .counts')) {
        // Read by task. Each blank stays with both its row and column names.
        sections.push(text(el.caption));
        for (const header of [...el.rows[0].cells].slice(1)) {
          const lines = [text(header).toUpperCase()];
          for (const row of [...el.rows].slice(1)) {
            const help = el.matches('.write') ? ' (' + text(row.cells[header.cellIndex]) + ')' : '';
            lines.push(text(row.cells[0]) + help + blank);
          }
          sections.push(lines.join('\n\n'));
        }
      } else if (el.matches('ul')) sections.push([...el.children].map(li => '- ' + text(li)).join('\n'));
      else if (el.matches('h2,h3')) sections.push(text(el).toUpperCase());
      else if (el.matches('p')) sections.push(text(el));
      else throw new Error('Check field template element ' + el.localName);
    }
    return sections.join('\n\n') + '\n';
  } finally {
    dom.window.close();
  }
}

module.exports = { fieldText, compareFieldGuide };
