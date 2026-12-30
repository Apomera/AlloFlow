#!/usr/bin/env node
'use strict';

/**
 * AlloFlow — Custom Gemini Canvas TTS Pack Exporter (Wave 58).
 *
 * Exports portable `alloflow.canvas_tts_pack.v1` JSON job packs that load directly
 * via "Load Custom Pack JSON" inside `AlloFlow_Canvas_TTS_Studio.jsx` (zero JSX edits).
 *
 * Features:
 * - Complete-sentence splitting (protects decimals, abbreviations, § citations)
 * - Mode-independent shared-clip deduplication across Natural & Screen-Reader jobs
 * - Localized structural cue banks for all 12 PPS languages
 * - Advisory helper only (`complianceClaim: false`)
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const { parseWebVttCues } = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_udl_reader_bar.cjs'));

const PACK_SCHEMA = 'alloflow.canvas_tts_pack.v1';

const ALL_12_LANGS = ['en', 'es', 'fr', 'pt', 'ar', 'fa', 'so', 'km', 'vi', 'ln', 'rw', 'ach'];

const STRUCTURAL_CUES = {
  en: { h1: 'Heading level 1.', h2: 'Heading level 2.', table_start: 'Start of table.', table_end: 'End of table.', li: 'List item.' },
  es: { h1: 'Encabezado nivel 1.', h2: 'Encabezado nivel 2.', table_start: 'Inicio de tabla.', table_end: 'Fin de tabla.', li: 'Elemento de lista.' },
  fr: { h1: 'Titre niveau 1.', h2: 'Titre niveau 2.', table_start: 'Début du tableau.', table_end: 'Fin du tableau.', li: 'Élément de liste.' },
  pt: { h1: 'Título nível 1.', h2: 'Título nível 2.', table_start: 'Início da tabela.', table_end: 'Fim da tabela.', li: 'Item da lista.' },
  ar: { h1: 'عنوان المستوى 1.', h2: 'عنوان المستوى 2.', table_start: 'بداية الجدول.', table_end: 'نهاية الجدول.', li: 'عنصر قائمة.' },
  fa: { h1: 'عنوان سطح 1.', h2: 'عنوان سطح 2.', table_start: 'شروع جدول.', table_end: 'پایان جدول.', li: 'مورد فهرست.' },
  so: { h1: 'Cinwaanka heerka 1.', h2: 'Cinwaanka heerka 2.', table_start: 'Bilowga jadwalka.', table_end: 'Dhammaadka jadwalka.', li: 'Shay liiska ka mid ah.' },
  km: { h1: 'ចំណងជើងកម្រិត 1។', h2: 'ចំណងជើងកម្រិត 2។', table_start: 'ចាប់ផ្តើមតារាង។', table_end: 'បញ្ចប់តារាង។', li: 'ធាតុបញ្ជី។' },
  vi: { h1: 'Tiêu đề cấp 1.', h2: 'Tiêu đề cấp 2.', table_start: 'Bắt đầu bảng.', table_end: 'Kết thúc bảng.', li: 'Mục danh sách.' },
  ln: { h1: 'Motó ya likambo ya 1.', h2: 'Motó ya likambo ya 2.', table_start: 'Ebandeli ya etanda.', table_end: 'Suka ya etanda.', li: 'Eloko ya molɔngɔ.' },
  rw: { h1: 'Umutwe wo ku rwego rwa 1.', h2: 'Umutwe wo ku rwego rwa 2.', table_start: 'Itangira ry’imbonerahamwe.', table_end: 'Iherezo ry’imbonerahamwe.', li: 'Ikigize urutonde.' },
  ach: { h1: 'Wiye me rwom 1.', h2: 'Wiye me rwom 2.', table_start: 'Acakki me nyutu rekod.', table_end: 'Agikki me nyutu rekod.', li: 'Jami acel i nyig.' },
};

function clipHash(language, text, structural) {
  return crypto.createHash('sha256').update(JSON.stringify({ l: language, t: text, s: Boolean(structural) })).digest('hex').slice(0, 16);
}

function stripTags(raw) {
  return String(raw || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”').replace(/&ldquo;/g, '“')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, ' ').trim();
}

function splitIntoSentences(raw) {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const SENTINEL = '\uE000';
  const protectedText = clean
    .replace(/\b(U\.S|Dr|Mr|Mrs|Ms|Prof|Jr|Sr|St|Mt|No|Nos|Vol|Fig|Rev|Inc|Ltd|Corp|Dept|Gov|Est|vs|etc|e\.g|i\.e)\./gi, (m) => m.replace(/\./g, SENTINEL))
    .replace(/(\d)\.(\d)/g, `$1${SENTINEL}$2`)
    .replace(/(§\s*\d+)\.(\d+)/g, `$1${SENTINEL}$2`);

  const parts = protectedText
    .split(/(?<=[.!?។؟]["'”’)\]]?)\s+/)
    .map((s) => s.replaceAll(SENTINEL, '.').trim())
    .filter(Boolean);

  const merged = [];
  for (const part of parts) {
    const isSignoff = /^thank you\b/i.test(part);
    if (merged.length > 0 && part.length < 22 && !isSignoff) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${part}`;
    } else {
      merged.push(part);
    }
  }
  return merged;
}

function boundTextAtSentence(txt, maxLen = 340) {
  if (txt.length <= maxLen) return txt;
  const sents = splitIntoSentences(txt);
  if (sents.length > 1) {
    let acc = '';
    for (const s of sents) {
      const candidate = acc ? `${acc} ${s}` : s;
      if (candidate.length <= maxLen) acc = candidate;
      else break;
    }
    if (acc.length >= 40) return acc;
  }
  return txt.slice(0, maxLen - 3).replace(/\s+\S*$/, '') + '.';
}

function extractStructuredBlocks(html, maxBlocks = 10) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const scope = mainMatch ? mainMatch[1] : (html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i) || ['', html])[1];
  const blocks = [];
  const re = /<(h1|h2|h3|p|li|table)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(scope)) !== null && blocks.length < maxBlocks) {
    const tag = m[1].toLowerCase();
    const txt = stripTags(m[2]);
    if (!txt || txt.length < 4) continue;
    if (/skip to main|machine translation|automated checks never certify|alloflow open-source/i.test(txt)) continue;
    const bounded = boundTextAtSentence(txt, 340);
    let cueKind = null;
    if (tag === 'h1') cueKind = 'h1';
    else if (tag === 'h2' || tag === 'h3') cueKind = 'h2';
    else if (tag === 'li') cueKind = 'li';
    else if (tag === 'table') cueKind = 'table';
    blocks.push({ tag, cueKind, text: bounded });
  }
  return blocks;
}

function exportCanvasTtsPack(opts = {}) {
  const clipRegistry = new Map();
  const jobs = [];
  let rawUnsharedRefs = 0;
  let bodyClipsSharedCount = 0;
  let structuralCueCount = 0;

  function registerClip(language, text, structural, groupLabel) {
    const clean = String(text || '').trim();
    const id = clipHash(language, clean, structural);
    if (!clipRegistry.has(id)) {
      clipRegistry.set(id, { clipId: id, language, text: clean, structural: Boolean(structural), group: groupLabel });
      if (structural) structuralCueCount += 1;
    }
    return id;
  }

  // 1. Briefs (from explicit { jobId, title, outRel, vttPath } or plain text { text })
  const briefs = Array.isArray(opts.briefs) ? opts.briefs : [];
  for (const b of briefs) {
    let fullText = '';
    if (b.text) {
      fullText = String(b.text);
    } else if (b.vttPath && fs.existsSync(b.vttPath)) {
      const cues = parseWebVttCues(fs.readFileSync(b.vttPath, 'utf8'));
      fullText = cues.map((c) => c.text).join(' ');
    } else {
      continue;
    }
    const lang = String(b.language || 'en').trim() || 'en';
    const sentences = splitIntoSentences(fullText);
    const refs = sentences.map((s) => registerClip(lang, s, false, 'executive_briefs'));
    if (!refs.length) continue;
    rawUnsharedRefs += refs.length;
    jobs.push({
      jobId: String(b.jobId || `brief_${jobs.length + 1}`),
      title: String(b.title || b.jobId || 'Executive Audio Brief'),
      group: 'executive_briefs',
      language: lang,
      mode: 'natural',
      outRel: String(b.outRel || `briefs/${b.jobId || `brief_${jobs.length + 1}`}`),
      clipRefs: refs,
    });
  }

  // 2. Multilingual HTML documents (dual-mode shared body clips + structural cues)
  const mlRoot = opts.multilingualDir ? path.resolve(opts.multilingualDir) : '';
  const docs = Array.isArray(opts.docs) ? opts.docs : [];
  const langs = Array.isArray(opts.langs) && opts.langs.length ? opts.langs : ALL_12_LANGS;
  const maxBlocks = Number.isFinite(Number(opts.maxBlocks)) ? Math.max(1, Number(opts.maxBlocks)) : 8;

  if (mlRoot && docs.length) {
    const cueBankIds = {};
    for (const lang of langs) {
      const bank = STRUCTURAL_CUES[lang] || STRUCTURAL_CUES.en;
      cueBankIds[lang] = {};
      for (const [k, text] of Object.entries(bank)) {
        cueBankIds[lang][k] = registerClip(lang, text, true, 'structural_cues');
      }
    }

    for (const doc of docs) {
      const slug = typeof doc === 'string' ? doc : doc.slug;
      const short = typeof doc === 'string' ? slug.split('_')[0] : (doc.short || slug.split('_')[0]);
      const title = typeof doc === 'string' ? slug : (doc.title || slug);
      for (const lang of langs) {
        const htmlPath = path.join(mlRoot, slug, `accessible_${lang}.html`);
        if (!fs.existsSync(htmlPath)) continue;
        const html = fs.readFileSync(htmlPath, 'utf8');
        const blocks = extractStructuredBlocks(html, maxBlocks);
        if (!blocks.length) continue;
        const naturalRefs = [];
        const accessibleRefs = [];
        for (const blk of blocks) {
          const bodyId = registerClip(lang, blk.text, false, `pps_${short}`);
          naturalRefs.push(bodyId);
          bodyClipsSharedCount += 1;
          if (blk.cueKind === 'table') {
            accessibleRefs.push(cueBankIds[lang].table_start, bodyId, cueBankIds[lang].table_end);
          } else if (blk.cueKind && cueBankIds[lang][blk.cueKind]) {
            accessibleRefs.push(cueBankIds[lang][blk.cueKind], bodyId);
          } else {
            accessibleRefs.push(bodyId);
          }
        }
        rawUnsharedRefs += naturalRefs.length + accessibleRefs.length;
        jobs.push({
          jobId: `pps_${short}_${lang}_natural`,
          title: `${title} (${lang.toUpperCase()} · Natural)`,
          group: `pps_${short}`,
          language: lang,
          mode: 'natural',
          outRel: `pps/${slug}/audio_${lang}_natural`,
          clipRefs: naturalRefs,
        });
        jobs.push({
          jobId: `pps_${short}_${lang}_accessible`,
          title: `${title} (${lang.toUpperCase()} · Screen-Reader)`,
          group: `pps_${short}`,
          language: lang,
          mode: 'accessible',
          outRel: `pps/${slug}/audio_${lang}_accessible`,
          clipRefs: accessibleRefs,
        });
      }
    }
  }

  const clips = [...clipRegistry.values()];
  return {
    schema: PACK_SCHEMA,
    packName: String(opts.packName || 'AlloFlow Custom Canvas TTS Pack'),
    generatedAt: new Date().toISOString(),
    stats: {
      uniqueClips: clips.length,
      totalJobClipRefsWithoutDedup: rawUnsharedRefs,
      sharedBodyRefsReused: bodyClipsSharedCount,
      structuralCueClips: structuralCueCount,
      jobsTotal: jobs.length,
    },
    clips,
    jobs,
    advisoryOnly: true,
    complianceClaim: false,
  };
}

function parseCliArgs(argv) {
  const out = { outPath: '', packName: '', briefDirs: [], multilingualDir: '', slugs: [], langs: [], maxBlocks: 8 };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--out') out.outPath = argv[++i] || '';
    else if (a === '--name') out.packName = argv[++i] || '';
    else if (a === '--brief-dirs') out.briefDirs = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--multilingual-dir') out.multilingualDir = argv[++i] || '';
    else if (a === '--slugs') out.slugs = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--langs') out.langs = String(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--max-blocks') out.maxBlocks = Number(argv[++i]) || 8;
    else if (a === '--help' || a === '-h') out.help = true;
  }
  return out;
}

if (require.main === module) {
  const args = parseCliArgs(process.argv);
  if (args.help || !args.outPath || (!args.briefDirs.length && (!args.multilingualDir || !args.slugs.length))) {
    console.log('Usage: node dev-tools/export_canvas_tts_pack.cjs --out <pack.json> [--name <str>] [--brief-dirs <d1,d2>] [--multilingual-dir <dir> --slugs <s1,s2> --langs <en,es,...>]');
    process.exit(args.help ? 0 : 2);
  }
  const briefs = args.briefDirs.map((d) => {
    const abs = path.resolve(d);
    const slug = path.basename(abs).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    return {
      jobId: `brief_${slug}`,
      title: `${path.basename(abs)} Executive Audio Brief`,
      outRel: `briefs/${slug}_00_EXECUTIVE_AUDIO_BRIEF`,
      vttPath: path.join(abs, '00_EXECUTIVE_AUDIO_BRIEF.vtt'),
    };
  });
  const pack = exportCanvasTtsPack({
    packName: args.packName || undefined,
    briefs,
    multilingualDir: args.multilingualDir,
    docs: args.slugs,
    langs: args.langs,
    maxBlocks: args.maxBlocks,
  });
  fs.mkdirSync(path.dirname(path.resolve(args.outPath)), { recursive: true });
  fs.writeFileSync(path.resolve(args.outPath), JSON.stringify(pack, null, 2) + '\n', 'utf8');
  console.log(`Exported ${pack.stats.uniqueClips} unique clip(s) across ${pack.stats.jobsTotal} job(s) -> ${path.resolve(args.outPath)}`);
}

module.exports = {
  PACK_SCHEMA,
  ALL_12_LANGS,
  STRUCTURAL_CUES,
  clipHash,
  splitIntoSentences,
  boundTextAtSentence,
  extractStructuredBlocks,
  exportCanvasTtsPack,
};
