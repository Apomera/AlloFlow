// Deterministic pedagogical quality, quote sanitization, diagnostic feedback,
// option balancing, and post-escape retrieval helpers for Connected Escape Room.

const META_PREFIX = /^(?:Answer key|Correct answer|Choices\s*\(including distractors\)|Prompt|Explanation)\s*:\s*/i;

export function cleanQuote(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !/^(?:Answer key|Correct answer|Choices\s*\(including distractors\))\s*:/i.test(line))
    .map(line => line.replace(META_PREFIX, '').trim())
    .filter(Boolean)
    .join(' ')
    .trim();
}

export function sanitizeSourceForDisplay(raw, learnerMode = false) {
  if (typeof raw !== 'string') return '';
  if (!learnerMode) return raw;
  return raw
    .split(/\r?\n/)
    .filter(line => !/^\s*(?:Answer key|Correct answer|Explanation)\s*:/i.test(line))
    .join('\n')
    .trim();
}

const normLower = v => String(v == null ? '' : v).normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
const _cerNormFold = v => String(v == null ? '' : v)
  .normalize('NFKC')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '')
  .normalize('NFC')
  .replace(/\s+/g, ' ')
  .trim()
  .toLowerCase();
const _CER_UNSPACED_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/gu;
const _CER_UNSPACED_TEST_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

export function auditRoomQuality(room) {
  const issues = [], warnings = [];
  if (!room || !Array.isArray(room.nodes)) return { issues, warnings, ok: true };
  const rewardNames = new Map();
  const configurePositions = [];

  for (const node of room.nodes) {
    if (!node || typeof node !== 'object') continue;
    const label = node.name || node.id || 'object';
    const rName = normLower(node.reward?.name);
    if (rName) {
      if (rewardNames.has(rName)) warnings.push({ nodeId: node.id, code: 'duplicate-reward-name', text: `${label}: discovery name duplicates "${rewardNames.get(rName)}".` });
      else rewardNames.set(rName, label);
    }

    // Duplicate hints on a node
    if (Array.isArray(node.hints)) {
      const seen = new Set();
      for (const h of node.hints) {
        const key = normLower(h);
        if (key && seen.has(key)) { warnings.push({ nodeId: node.id, code: 'duplicate-hint', text: `${label}: two hints have identical text.` }); break; }
        seen.add(key);
      }
    }

    // Reading-load check
    const totalChars = [node.description, node.instruction, node.reward?.text, node.explanation].reduce((sum, s) => sum + (typeof s === 'string' ? s.length : 0), 0);
    if (totalChars > 2200) warnings.push({ nodeId: node.id, code: 'heavy-reading-load', text: `${label}: high reading load (${totalChars} chars) — consider shortening clues.` });

    if (['configure', 'sequence', 'route'].includes(node.type)) {
      if (node.explanation && node.sourceQuote && normLower(node.explanation) === normLower(node.sourceQuote)) {
        warnings.push({ nodeId: node.id, code: 'quote-equals-explanation', text: `${label}: explanation repeats the lesson quote verbatim instead of explaining why the solution works.` });
      }
      if (typeof node.sourceQuote === 'string' && /(?:Answer key|Choices\s*\(including distractors\))\s*:/i.test(node.sourceQuote)) {
        issues.push({ nodeId: node.id, code: 'quote-metadata-leak', text: `${label}: lesson quote includes assessment metadata labels (sanitized automatically for learners).` });
      }
    }

    if (node.type === 'configure' && Array.isArray(node.controls)) {
      const instrLower = normLower(`${node.description || ''} ${node.instruction || ''}`);
      const earlyHintsLower = Array.isArray(node.hints) ? normLower(`${node.hints[0] || ''} ${node.hints[1] || ''}`) : '';
      node.controls.forEach((ctrl, idx) => {
        if (!ctrl || !Array.isArray(ctrl.options)) return;
        const lowerOpts = ctrl.options.map(normLower);
        if (new Set(lowerOpts).size !== lowerOpts.length) {
          issues.push({ nodeId: node.id, code: 'duplicate-options', text: `${label} (${ctrl.label || 'control ' + (idx + 1)}): options differ only by capitalization or spacing.` });
        }
        const correctOpt = ctrl.options[ctrl.correctIndex];
        configurePositions.push(ctrl.correctIndex);
        const correctNorm = normLower(correctOpt);
        if (correctNorm.length >= 12 && instrLower.includes(correctNorm)) {
          warnings.push({ nodeId: node.id, code: 'giveaway-instruction', text: `${label}: instruction or description contains the exact winning option "${correctOpt}".` });
        }
        if (correctNorm.length >= 12 && earlyHintsLower.includes(correctNorm)) {
          warnings.push({ nodeId: node.id, code: 'early-hint-leak', text: `${label}: Hint 1 or Hint 2 names the exact winning option "${correctOpt}".` });
        }
      });
    }

    if (node.type === 'sequence' && Array.isArray(node.items) && Array.isArray(node.order)) {
      const lowerItems = node.items.map(normLower);
      if (new Set(lowerItems).size !== lowerItems.length) {
        issues.push({ nodeId: node.id, code: 'duplicate-items', text: `${label}: sequence items differ only by capitalization or spacing.` });
      }
      if (node.order.every((v, i) => v === i)) {
        warnings.push({ nodeId: node.id, code: 'identity-sequence', text: `${label}: items are stored in already-solved order [0,1,2...].` });
      }
    }
  }

  if (configurePositions.length >= 3 && new Set(configurePositions).size === 1) {
    warnings.push({ nodeId: null, code: 'positional-bias', text: `All device controls use option #${configurePositions[0] + 1} as the correct setting — rebalance option order to prevent pattern guessing.` });
  }

  return { issues, warnings, ok: issues.length === 0 };
}

export function balanceRoomOptionPositions(room) {
  if (!room || !Array.isArray(room.nodes)) return room;
  let slot = 0;
  const nodes = room.nodes.map(node => {
    if (!node || node.type !== 'configure' || !Array.isArray(node.controls)) return node;
    const controls = node.controls.map(ctrl => {
      if (!ctrl || !Array.isArray(ctrl.options) || ctrl.options.length < 2 || !Number.isInteger(ctrl.correctIndex)) return ctrl;
      const len = ctrl.options.length;
      const targetIndex = slot % len;
      slot += 1;
      const shift = (ctrl.correctIndex - targetIndex + len) % len;
      if (shift === 0) return ctrl;
      const rotated = ctrl.options.slice(shift).concat(ctrl.options.slice(0, shift));
      return { ...ctrl, options: rotated, correctIndex: targetIndex };
    });
    return { ...node, controls };
  });
  return { ...room, nodes };
}

export function diagnosticFeedback(room, node, submittedValue) {
  if (!room || !node) return '';
  if (node.type === 'use-tool') {
    return 'That tool did not work on this object. Check your clues to see which tool fits this task.';
  }
  if (node.type === 'configure' && Array.isArray(node.controls)) {
    if (!node.controls.every(ctrl => Number.isInteger(ctrl?.correctIndex))) return '';
    const parts = String(submittedValue || '').split(',');
    const total = node.controls.length;
    if (parts.length === total) {
      const matched = node.controls.filter((ctrl, idx) => String(ctrl.correctIndex) === parts[idx]).length;
      if (matched === 0) return `0 of ${total} settings match yet. Compare each control with the evidence in your journal.`;
      if (matched < total) return `${matched} of ${total} settings match. Keep what fits the evidence and adjust the remaining ${total - matched === 1 ? 'control' : 'controls'}.`;
    }
    return 'Those settings did not activate the device. Compare each control with the evidence in your journal and try again.';
  }
  if (node.type === 'sequence' && Array.isArray(node.order)) {
    const parts = String(submittedValue || '').split(',').map(Number);
    const total = node.order.length;
    if (parts.length === total && parts.every(Number.isInteger)) {
      const matched = node.order.filter((expected, idx) => parts[idx] === expected).length;
      if (matched === 0) return `0 of ${total} items are in the right position yet. Check the ordering rule in your clues.`;
      if (matched < total) return `${matched} of ${total} items are in the right position. Re-check the order criterion in your clues and adjust the rest.`;
    }
    return 'That order did not activate the mechanism. Re-check the ordering rule in your journal and try again.';
  }
  if (node.type === 'route' && node.grid && Number.isInteger(node.grid.dx) && Number.isInteger(node.grid.dy)) {
    const [x, y] = String(submittedValue || '').split(',').map(Number);
    const tx = node.grid.originX + node.grid.dx;
    const ty = node.grid.originY + node.grid.dy;
    if (Number.isInteger(x) && Number.isInteger(y)) {
      if (x === ty && y === tx && tx !== ty) {
        return 'Columns (East) and rows (North) look swapped. Remember: East increases columns (first number); North increases rows (second number).';
      }
      if (x === tx && y !== ty) return 'Your column (East–West) is right, but the row (North–South) needs adjustment.';
      if (y === ty && x !== tx) return 'Your row (North–South) is right, but the column (East–West) needs adjustment.';
      return 'Neither column nor row matches yet. Re-check both the starting coordinate and the East/North shift in your clues.';
    }
  }
  return '';
}

export function solutionSummary(room, node) {
  if (!room || !node) return '';
  if (node.type === 'inspect') return 'Inspect to collect ' + (node.reward?.name || 'discovery') + '.';
  if (node.type === 'unlock') return 'Open after collecting all required branch discoveries.';
  if (node.type === 'use-tool') {
    const origin = (room.nodes || []).find(n => n?.reward?.id === node.toolId);
    return 'Use tool: ' + (origin?.reward?.name || node.toolId || '');
  }
  if (node.type === 'configure' && Array.isArray(node.controls)) {
    return node.controls.map(c => `${c.label}: ${c.options?.[c.correctIndex] ?? ''}`).join(' · ');
  }
  if (node.type === 'sequence' && Array.isArray(node.items) && Array.isArray(node.order)) {
    return node.order.map((idx, pos) => `${pos + 1}. ${node.items[idx] ?? ''}`).join(' → ');
  }
  if (node.type === 'route' && node.grid) {
    const tx = node.grid.originX + node.grid.dx;
    const ty = node.grid.originY + node.grid.dy;
    return `Target: column ${tx}, row ${ty} (from (${node.grid.originX}, ${node.grid.originY}) shifted by dx ${node.grid.dx}, dy ${node.grid.dy})`;
  }
  return '';
}

export function buildRetrievalCheck(room) {
  if (!room || !Array.isArray(room.nodes)) return [];
  const reasoning = room.nodes.filter(n => n && ['configure', 'sequence', 'route'].includes(n.type));
  return reasoning.slice(0, 2).map(node => {
    if (node.type === 'configure' && Array.isArray(node.controls) && node.controls.length) {
      const ctrl = node.controls[0];
      if (!Number.isInteger(ctrl?.correctIndex)) return null;
      return {
        id: node.id,
        prompt: `Quick recall (${node.name}): Which setting worked for "${ctrl.label}"?`,
        options: Array.isArray(ctrl.options) ? ctrl.options.slice() : [],
        correctIndex: ctrl.correctIndex,
        explanation: node.explanation || ''
      };
    }
    if (node.type === 'sequence' && Array.isArray(node.items) && Array.isArray(node.order) && node.order.length >= 2) {
      const firstIndex = node.order[0];
      return {
        id: node.id,
        prompt: `Quick recall (${node.name}): Which step came FIRST in the correct order?`,
        options: node.items.slice(),
        correctIndex: firstIndex,
        explanation: node.explanation || ''
      };
    }
    if (node.type === 'route' && node.grid && Number.isInteger(node.grid.dx) && Number.isInteger(node.grid.dy)) {
      const tx = node.grid.originX + node.grid.dx;
      const ty = node.grid.originY + node.grid.dy;
      const size = node.grid.size || 4;
      const choices = [`Column ${tx}, Row ${ty}`];
      const distractors = [
        tx !== ty ? `Column ${ty}, Row ${tx}` : `Column ${Math.min(size, tx + 1)}, Row ${ty}`,
        `Column ${node.grid.originX}, Row ${node.grid.originY}`,
        `Column ${Math.max(1, tx - 1)}, Row ${Math.min(size, ty + 1)}`
      ];
      for (const d of distractors) if (!choices.includes(d) && choices.length < 3) choices.push(d);
      return {
        id: node.id,
        prompt: `Quick recall (${node.name}): Which coordinate was the destination?`,
        options: choices,
        correctIndex: 0,
        explanation: node.explanation || ''
      };
    }
    return null;
  }).filter(Boolean);
}

const _cerEscHtml = (value) => String(value == null ? '' : value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const _cerStopWords = new Set(['about', 'above', 'after', 'again', 'against', 'because', 'before', 'between', 'could', 'during', 'every', 'first', 'found', 'great', 'house', 'large', 'might', 'never', 'other', 'place', 'point', 'right', 'should', 'since', 'small', 'sound', 'still', 'study', 'their', 'there', 'these', 'thing', 'think', 'those', 'three', 'through', 'under', 'water', 'where', 'which', 'while', 'without', 'world', 'would', 'write']);

const _CER_FILLER_PHRASE_RE = /^(?:idk|i\s*don'?t\s*know|i\s*dont\s*know|dunno|no\s*idea|i\s*have\s*no\s*idea|not\s*sure|nothing|none|n\/?a|nope|nah|pass|skip|blank|whatever|idk\s*bro|idk\s*tbh|ok|okay|k|yes|no|yep|hi|hello|test|testing|asdf+|qwerty+|zxcv+|blah+|lol|lmao|bruh|hmm+|no\s+s[eé]|je\s+ne\s+sais\s+pas|wei[ßs]+\s+nicht|わからない|不知道|لا\s+أعرف|не\s+знаю|모르겠어요|[^\p{L}\p{N}]+)$/iu;
const _CER_FILLER_TOKEN_RE = /^(?:idk|dunno|nothing|none|n\/?a|nope|nah|pass|skip|blank|whatever|ok|okay|k|yes|no|yep|hi|hello|test|testing|asdf+|qwerty+|zxcv+|blah+|lol|lmao|bruh|hmm+|because|so|and|the|[\W_]+)$/i;
const _CER_MULTILINGUAL_TRANSFER_RE = /(?:porque|por\s+ejemplo|por\s+lo\s+tanto|como\s+resultado|se\s+conecta|en\s+la\s+vida\s+real|similar\s+a|lleva\s+a|caus[aó]|parce\s+que|par\s+exemple|donc|en\s+cons[eé]quence|se\s+connecte|dans\s+la\s+vie\s+r[eé]elle|similaire\s+[aà]|provoque|weil|zum\s+beispiel|deshalb|dadurch|verbindet|im\s+alltag|[äa]hnlich\s+wie|por\s+exemplo|portanto|conecta|na\s+vida\s+real|لأن|على\s+سبيل\s+المثال|لذلك|نتيجة|يرتبط|في\s+الحياة\s+اليومية|يؤدي\s+إلى|因为|例如|比如|因此|所以|导致|连接|在生活中|类似|なぜなら|例えば|たとえば|そのため|だから|つなが|実生活|原因|왜냐하면|예를\s+들어|따라서|그래서|연결|실생활|때문|потому\s+что|например|поэтому|в\s+результате|связан|в\s+реальной\s+жизни|приводит\s+к|क्योंकि|उदाहरण\s+के\s+लिए|इसलिए|परिणामस्वरूप|जुड़ता|वास्तविक\s+जीवन)/iu;

function _cerIsNonEffort(text) {
  const raw = String(text == null ? '' : text).normalize('NFC').trim();
  if (!raw) return true;
  const nonSpace = raw.replace(/\s+/g, '');
  if (/(.)\1{5,}/u.test(nonSpace) && new Set(Array.from(nonSpace.toLowerCase())).size <= 2) return true;
  if (nonSpace.length >= 4 && new Set(Array.from(nonSpace.toLowerCase())).size <= 1) return true;
  const cleanedPhrase = raw.replace(/[.!?,\-_;:\u3002\uff01\uff1f\u060c\u061b]+$/g, '').trim();
  if (!cleanedPhrase) return true;
  if (_CER_FILLER_PHRASE_RE.test(cleanedPhrase)) return true;
  const nonAsciiLetters = (raw.match(/\p{L}/gu) || []).filter(ch => ch.charCodeAt(0) > 0x7f).length;
  if (nonAsciiLetters >= 3) return false;
  const tokens = raw.split(/\s+/).filter(Boolean);
  if (tokens.length > 0 && tokens.length <= 8 && tokens.every(tok => _CER_FILLER_TOKEN_RE.test(tok.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '') || tok))) {
    return true;
  }
  const asciiLetters = (raw.match(/[a-zA-Z]/g) || []).length;
  const digits = (raw.match(/\d/g) || []).length;
  if (asciiLetters < 3 && digits < 2) return true;
  const alphaWords = raw.toLowerCase().match(/[a-z]+/g) || [];
  if (alphaWords.length > 0 && digits === 0 && alphaWords.every(w => w.length >= 6 && !/[aeiouy]/.test(w))) {
    return true;
  }
  return false;
}

function _cerDetectVerbatimCopy(reflectionText, room) {
  const prose = String(reflectionText || '').trim();
  const nodes = room && Array.isArray(room.nodes) ? room.nodes.filter(n => n && typeof n === 'object') : [];
  const refParts = [
    room && room.mission,
    room && room.debrief,
    ...nodes.flatMap(n => [n.learningObjective || n.objective, n.explanation, cleanQuote(n.sourceQuote || ''), n.reward && n.reward.text])
  ].map(s => String(s || '').trim()).filter(Boolean);
  const refText = refParts.join(' ');
  if (!prose || !refText) {
    return { isExcessiveCopy: false, overlapRatio: 0, maxConsecutiveCopied: 0, unquotedWordCount: 0 };
  }
  const unquoted = prose
    .replace(/"[^"\n]{3,}"/g, ' ')
    .replace(/\u201c[^\u201d\n]{3,}\u201d/g, ' ')
    .replace(/\u00ab[^\u00bb\n]{3,}\u00bb/g, ' ')
    .replace(/\u300c[^\u300d\n]{3,}\u300d/g, ' ')
    .replace(/\u300e[^\u300f\n]{3,}\u300f/g, ' ')
    .replace(/(^|\s)'[^'\n]{15,}'(?=\s|[.,;!?]|$)/g, ' ');
  const tokenize = (s) => (_cerNormFold(s).match(/[\p{L}\p{M}\p{N}]+(?:['\u2019][\p{L}\p{M}]+)*/gu) || []);
  const refWords = tokenize(refText);
  const stuWords = tokenize(unquoted);
  let overlapRatio = 0;
  let maxConsecutiveCopied = 0;
  let isExcessiveCopy = false;
  if (refWords.length >= 10 && stuWords.length >= 10) {
    const K = 5;
    const refShingles = new Set();
    for (let i = 0; i <= refWords.length - K; i++) refShingles.add(refWords.slice(i, i + K).join(' '));
    const totalShingles = Math.max(0, stuWords.length - K + 1);
    if (totalShingles > 0) {
      let matched = 0, run = 0, bestRun = 0;
      for (let i = 0; i <= stuWords.length - K; i++) {
        if (refShingles.has(stuWords.slice(i, i + K).join(' '))) {
          matched += 1;
          run += 1;
          if (run > bestRun) bestRun = run;
        } else {
          run = 0;
        }
      }
      overlapRatio = matched / totalShingles;
      maxConsecutiveCopied = bestRun > 0 ? bestRun + K - 1 : 0;
      isExcessiveCopy = stuWords.length >= 10 && (overlapRatio >= 0.55 || maxConsecutiveCopied >= 18);
    }
  }
  const refUnspaced = (refText.match(_CER_UNSPACED_RE) || []).join('');
  const stuUnspaced = (unquoted.match(_CER_UNSPACED_RE) || []).join('');
  if (!isExcessiveCopy && refUnspaced.length >= 16 && stuUnspaced.length >= 16) {
    const CK = 8;
    const refChars = new Set();
    for (let i = 0; i <= refUnspaced.length - CK; i++) refChars.add(refUnspaced.slice(i, i + CK));
    const totalChars = Math.max(0, stuUnspaced.length - CK + 1);
    if (totalChars > 0) {
      let matched = 0, run = 0, bestRun = 0;
      for (let i = 0; i <= stuUnspaced.length - CK; i++) {
        if (refChars.has(stuUnspaced.slice(i, i + CK))) {
          matched += 1;
          run += 1;
          if (run > bestRun) bestRun = run;
        } else {
          run = 0;
        }
      }
      const cjkRatio = matched / totalChars;
      const cjkRun = bestRun > 0 ? bestRun + CK - 1 : 0;
      if (cjkRatio >= 0.55 || cjkRun >= 24) {
        isExcessiveCopy = true;
        overlapRatio = Math.max(overlapRatio, cjkRatio);
        maxConsecutiveCopied = Math.max(maxConsecutiveCopied, cjkRun);
      }
    }
  }
  return {
    isExcessiveCopy,
    overlapRatio: Number(overlapRatio.toFixed(3)),
    maxConsecutiveCopied,
    unquotedWordCount: stuWords.length
  };
}

export function auditEscapeReflectionEvidence(reflectionText, room) {
  const text = String(reflectionText || '').trim();
  const normText = _cerNormFold(text);
  const words = text ? text.split(/\s+/).filter(Boolean) : [];
  const unspacedChars = text ? (text.match(_CER_UNSPACED_RE) || []) : [];
  const effectiveUnits = Math.max(words.length, Math.floor(unspacedChars.length / 2));
  const nodes = room && Array.isArray(room.nodes) ? room.nodes.filter(n => n && typeof n === 'object') : [];
  const totalDiscoveries = nodes.filter(n => n && (n.reward?.name || n.name)).length;
  const targetCount = Math.min(2, totalDiscoveries);
  const isNonEffort = _cerIsNonEffort(text);
  const copyOverlap = isNonEffort
    ? { isExcessiveCopy: false, overlapRatio: 0, maxConsecutiveCopied: 0, unquotedWordCount: 0 }
    : _cerDetectVerbatimCopy(text, room);
  const verbatimCopyWarning = copyOverlap.isExcessiveCopy;
  const capsApplied = [];
  if (isNonEffort && text.length > 0) capsApplied.push('non_effort_cap');
  if (verbatimCopyWarning) capsApplied.push('verbatim_source_copy_cap');

  const matchedDiscoveries = [];
  const seen = new Set();

  if (!isNonEffort) {
    nodes.forEach(node => {
      const label = String(node.reward?.name || node.name || '').trim();
      const id = String(node.id || label);
      if (!label || seen.has(id)) return;
      const candidates = [node.reward?.name, node.name]
        .map(_cerNormFold)
        .filter(s => s.length >= 3 || (s.length >= 2 && _CER_UNSPACED_TEST_RE.test(s)));
      const quoteStr = _cerNormFold(cleanQuote(node.sourceQuote || ''));
      const quoteTokens = (quoteStr.match(/[\p{L}\p{M}\p{N}-]+/gu) || [])
        .filter(w => {
          const isNonAscii = Array.from(w).some(ch => ch.charCodeAt(0) > 0x7f);
          return (isNonAscii ? w.length >= 4 : w.length >= 6) && !_cerStopWords.has(w);
        });
      const uniqueQuoteTokens = [...new Set(quoteTokens)];
      const directHit = candidates.some(c => normText.includes(c));
      const phraseTokens = (candidates.join(' ').match(/[\p{L}\p{M}\p{N}]+/gu) || [])
        .filter(w => {
          const isNonAscii = Array.from(w).some(ch => ch.charCodeAt(0) > 0x7f);
          return (isNonAscii ? w.length >= 3 : w.length >= 5) && !_cerStopWords.has(w);
        });
      const tokenHits = phraseTokens.length >= 2 && phraseTokens.filter(w => normText.includes(w)).length >= 2;
      const quoteHit = uniqueQuoteTokens.length >= 2 && uniqueQuoteTokens.filter(w => normText.includes(w)).length >= 2;
      let cjkQuoteHit = false;
      if (!directHit && !tokenHits && !quoteHit && unspacedChars.length >= 4) {
        const qUnspaced = (quoteStr.match(_CER_UNSPACED_RE) || []).join('');
        if (qUnspaced.length >= 6) {
          const chunks = new Set();
          for (let i = 0; i <= qUnspaced.length - 3; i += 3) chunks.add(qUnspaced.slice(i, i + 3));
          let cjkHits = 0;
          chunks.forEach(chunk => { if (normText.includes(chunk)) cjkHits += 1; });
          cjkQuoteHit = cjkHits >= 2;
        }
      }
      if (directHit || tokenHits || quoteHit || cjkQuoteHit) {
        seen.add(id);
        matchedDiscoveries.push({ id, name: label });
      }
    });
  }

  const rawTransfer = !isNonEffort && (
    /\b(for example|for instance|such as|in real life|real-world|similar to|another example|like when|connects? to|worked together|combined|because|therefore|leads? to|caused|as a result|which shows|applies? to)\b/i.test(text)
    || _CER_MULTILINGUAL_TRANSFER_RE.test(text)
  );
  const meetsTwoDiscoveryGoal = !isNonEffort && !verbatimCopyWarning && (targetCount > 0 ? matchedDiscoveries.length >= targetCount : effectiveUnits >= 12);
  const hasTransferOrReasoning = !isNonEffort && !verbatimCopyWarning && rawTransfer;
  const band = (isNonEffort || effectiveUnits === 0) ? 'not_yet'
    : verbatimCopyWarning ? 'developing'
    : (meetsTwoDiscoveryGoal && hasTransferOrReasoning && effectiveUnits >= 15) ? 'proficient'
    : (matchedDiscoveries.length >= 1 || hasTransferOrReasoning) ? 'developing'
    : 'not_yet';
  return {
    wordCount: (unspacedChars.length >= 6 && words.length <= 3) ? effectiveUnits : words.length,
    matchedDiscoveries,
    totalDiscoveries,
    targetCount,
    meetsTwoDiscoveryGoal,
    hasTransferOrReasoning,
    isNonEffort,
    verbatimCopyWarning,
    copyOverlap,
    capsApplied,
    band
  };
}

export function buildEscapeDebriefPortfolioHtml(opts) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const room = cfg.room && typeof cfg.room === 'object' ? cfg.room : {};
  const progress = cfg.progress && typeof cfg.progress === 'object' ? cfg.progress : {};
  const reflectionText = String(cfg.reflectionText || '').trim();
  const studentName = String(cfg.studentName || '').trim();
  const teacherOverride = cfg.teacherOverride && typeof cfg.teacherOverride === 'object' ? cfg.teacherOverride : null;
  const audit = cfg.evidenceAudit && typeof cfg.evidenceAudit === 'object'
    ? cfg.evidenceAudit
    : auditEscapeReflectionEvidence(reflectionText, room);
  const nodes = Array.isArray(room.nodes) ? room.nodes.filter(Boolean) : [];
  const solvedCount = nodes.filter(n => progress.solved && progress.solved[n.id] === true).length;
  const _cerCountHintEntry = (v) => {
    if (typeof v === 'number') return Math.max(0, v);
    if (v && typeof v === 'object') return Object.values(v).filter(Boolean).length;
    return Math.max(0, Number(v) || 0);
  };
  const hintsUsed = progress.hints && typeof progress.hints === 'object'
    ? Object.values(progress.hints).reduce((sum, v) => sum + _cerCountHintEntry(v), 0)
    : 0;
  const retriesTotal = progress.attempts && typeof progress.attempts === 'object'
    ? Object.values(progress.attempts).reduce((sum, v) => sum + Math.max(0, Number(v) || 0), 0)
    : 0;
  let exportedDate = '';
  try { exportedDate = new Date().toLocaleDateString(((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || undefined), { year: 'numeric', month: 'long', day: 'numeric' }); } catch (_) { exportedDate = ''; }
  const esc = _cerEscHtml;

  const trailHtml = nodes.filter(n => ['configure', 'sequence', 'route', 'use-tool'].includes(n.type)).map(node => {
    const q = cleanQuote(node.sourceQuote || '');
    const nodeObjective = node.learningObjective || node.objective;
    const nHints = _cerCountHintEntry(progress.hints && progress.hints[node.id]);
    const nTries = Math.max(0, Number(progress.attempts && progress.attempts[node.id]) || 0);
    return `<div class="trail-item" dir="auto"><h3>${esc(node.name || node.id)}${node.reward?.name ? ' &rarr; ' + esc(node.reward.name) : ''}</h3><p class="meta-line">Retries: ${nTries} &bull; Hints revealed: ${nHints}/3</p>${nodeObjective ? `<p><strong>Learning connection:</strong> ${esc(nodeObjective)}</p>` : ''}${node.explanation ? `<p><strong>Why it worked:</strong> ${esc(node.explanation)}</p>` : ''}${q ? `<blockquote>${esc(q)}</blockquote>` : ''}</div>`;
  }).join('');

  const overrideHtml = teacherOverride && (teacherOverride.score || teacherOverride.grade || teacherOverride.note)
    ? `<section class="card override-card"><h2>Teacher Grade Override</h2><p><strong>Final Grade:</strong> ${esc(teacherOverride.score || teacherOverride.grade || 'Reviewed')}${teacherOverride.note ? ' &mdash; ' + esc(teacherOverride.note) : ''}</p></section>`
    : '';
  const integrityNoticeHtml = audit.verbatimCopyWarning
    ? `<p style="margin-top:8px;padding:8px 10px;background:#fffbeb;border:1px solid #f59e0b;border-radius:6px;font-size:12px;color:#78350f"><strong>Originality Notice:</strong> A large share of this reflection matches the room text word-for-word without quotation marks. Ask the learner to explain how the discoveries connect in their own words.</p>`
    : (audit.isNonEffort && reflectionText
      ? `<p style="margin-top:8px;padding:8px 10px;background:#fff1f2;border:1px solid #fda4af;border-radius:6px;font-size:12px;color:#881337"><strong>Effort Check:</strong> Reflection appears to be placeholder or non-effort text rather than a substantive explanation.</p>`
      : '');

  const teacherMode = cfg.teacherMode === true;
  const rawLang = String(cfg.lang || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
  const safeLang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(rawLang) ? rawLang : 'en';
  const isRtl = cfg.dir === 'rtl' || (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(safeLang);
  const reflectionSectionHtml = teacherMode
    ? `<section class="card"><h2>Class Debrief Discussion Prompts</h2><ul><li>Which clue helped most? Explain how it changed your thinking.</li><li>Choose two discoveries from different parts of the room. How did they work together to open the exit?</li><li>Where else could you use an idea from this lesson? Give an example.</li></ul></section>`
    : `<section class="card" dir="auto"><h2>Student Evidence &amp; Connection Reflection</h2><div class="reflection" dir="auto">${reflectionText ? esc(reflectionText) : '(No reflection written yet.)'}</div>${integrityNoticeHtml}<div class="pills"><span class="pill">Words: ${audit.wordCount}</span><span class="pill">Discoveries Referenced: ${audit.matchedDiscoveries.length}/${audit.totalDiscoveries}</span><span class="pill">${audit.hasTransferOrReasoning ? '&#10003; Includes Reasoning / Example' : 'Tip: Add a connection or real-world example'}</span><span class="pill">UDL: 0% spelling/mechanics penalty</span></div>${audit.matchedDiscoveries.length > 0 ? `<p class="meta-line" style="margin-top:8px"><strong>Matched discoveries:</strong> ${audit.matchedDiscoveries.map(d => esc(d.name)).join(', ')}</p>` : ''}</section>`;

  return `<!DOCTYPE html><html lang="${esc(safeLang)}"${isRtl ? ' dir="rtl"' : ''}><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none';"><meta name="referrer" content="no-referrer"><title>Escape Room Debrief Portfolio: ${esc(room.title || 'Escape Room')}</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;background:#ffffff}header{border-bottom:3px solid #0f766e;padding-bottom:12px;margin-bottom:18px}h1{font-size:21px;margin:0 0 6px;color:#0f172a}h2{font-size:15px;margin:0 0 10px;color:#115e59;border-inline-start:4px solid #14b8a6;padding-inline-start:8px}h3{font-size:13px;margin:0 0 4px;color:#1e293b}.meta{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:#475569}.card{border:1px solid #cbd5e1;border-radius:10px;padding:14px 16px;margin-bottom:16px;page-break-inside:avoid}.override-card{background:#ecfdf5;border:2px solid #059669}.reflection{white-space:pre-wrap;font-family:Georgia,serif;background:#f8fafc;border-inline-start:3px solid #0d9488;padding:12px;border-radius:6px}.pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.pill{background:#f0fdfa;border:1px solid #99f6e4;color:#115e59;font-weight:700;font-size:11px;padding:2px 9px;border-radius:999px}.trail-item{border-top:1px solid #e2e8f0;padding-top:10px;margin-top:10px}.trail-item:first-child{border-top:none;padding-top:0;margin-top:0}.meta-line{font-size:11px;color:#64748b;margin:0 0 4px}blockquote{margin:6px 0 0;padding:6px 10px;background:#fffbeb;border-inline-start:3px solid #f59e0b;font-size:12px;color:#78350f}footer{margin-top:18px;padding-top:8px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;text-align:center}@media print{body{padding:0.4in;font-size:11px}}</style></head><body><main><header><h1>&#128275; ${esc(room.title || 'Connected Escape Room Debrief')}</h1><div class="meta">${studentName ? `<span><strong>Student:</strong> ${esc(studentName)}</span>` : ''}<span><strong>Exported:</strong> ${esc(exportedDate)}</span><span><strong>Discoveries:</strong> ${solvedCount}/${nodes.length}</span><span><strong>Hints Revealed:</strong> ${hintsUsed}</span><span><strong>Retries:</strong> ${retriesTotal}</span></div></header>${overrideHtml}${room.mission ? `<section class="card"><h2>Mission &amp; Debrief</h2><p>${esc(room.mission)}</p>${room.debrief ? `<p>${esc(room.debrief)}</p>` : ''}</section>` : ''}${reflectionSectionHtml}${trailHtml ? `<section class="card"><h2>Discovery &amp; Concept Trail</h2>${trailHtml}</section>` : ''}</main><footer>Generated by AlloFlow Escape Room &bull; Offline-safe CSP Export &bull; ${esc(exportedDate)}</footer></body></html>`;
}
