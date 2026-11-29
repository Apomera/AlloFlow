#!/usr/bin/env node
'use strict';

// Coverage report for AlloFlow's offline SymbolBank (Mulberry Symbols 3.6.1 + OpenMoji 17.0.0).
// Usage: node dev-tools/report_symbol_coverage.cjs
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const base = require(path.join(ROOT, 'word_sounds_symbols_en.js'));
const ext = require(path.join(ROOT, 'reading_symbols_ext_en.js'));
const bank = require(path.join(ROOT, 'symbol_bank.js'));

for (const sh of base.shards) {
  base.add(JSON.parse(fs.readFileSync(path.join(ROOT, sh.url), 'utf8')));
}
for (const sh of ext.shards) {
  ext.add(JSON.parse(fs.readFileSync(path.join(ROOT, sh.url), 'utf8')));
}

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'than', 'that', 'this', 'these', 'those',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'to', 'of', 'in', 'on', 'at', 'by',
  'for', 'with', 'from', 'as', 'it', 'its', 'he', 'she', 'they', 'we', 'you', 'i', 'my', 'your',
  'his', 'her', 'our', 'their', 'me', 'him', 'us', 'them', 'do', 'does', 'did', 'have', 'has',
  'had', 'will', 'would', 'can', 'could', 'should', 'may', 'might', 'must', 'so', 'not', 'no',
  'yes', 'into', 'onto', 'very', 'just', 'also', 'about', 'because', 'while', 'when', 'where',
]);

const SAMPLE_PASSAGES = [
  {
    name: 'Grade 1-2 Narrative (Park & Animals)',
    text: 'The happy dog ran across the green grass to catch the red ball. A little bird sat in the tall tree near the pond. Mom packed apples, bread, cheese, and cold milk in the basket for our picnic. After lunch we saw a frog jump into the water and a butterfly land on a bright yellow flower.',
  },
  {
    name: 'Grade 3-5 Science (Weather & Plants)',
    text: 'Green plants need sunlight, water, air, and soil to grow strong roots, stems, and leaves. In spring, rain falls from gray clouds and fills the river and pond. Seeds sprout underground and push toward the warm sun. Bees visit bright flowers to collect sweet nectar and carry pollen.',
  },
  {
    name: 'Grade 4-5 Everyday & School',
    text: 'Every morning the school bus stops near the library and the bakery. Students carry backpacks filled with books, pencils, notebooks, and lunches. In music class they play drums, guitars, and pianos, and in science they look through a microscope at tiny leaves and water drops.',
  },
];

const st = bank.stats();
console.log('=== AlloFlow Offline SymbolBank Coverage Report ===');
console.log(`Unique words indexed: ${st.words}`);
console.log(`Unique SVGs:          ${st.symbols}`);
console.log(`Shards:               ${st.shards} (${st.megabytes} MB total, budget <= 20 MB)`);
console.log('');

for (const p of SAMPLE_PASSAGES) {
  const tokens = p.text.toLowerCase().match(/[a-z]+/g) || [];
  const content = [...new Set(tokens.filter((t) => t.length > 1 && !STOPWORDS.has(t)))];
  const hit = content.filter((w) => !!bank.pictureForWord(w));
  const missed = content.filter((w) => !bank.pictureForWord(w));
  const pct = content.length ? Math.round((hit.length / content.length) * 100) : 0;
  console.log(`${p.name}: ${hit.length}/${content.length} content words covered (${pct}%)`);
  console.log(`  Missed: ${missed.join(', ') || '(none)'}`);
}
