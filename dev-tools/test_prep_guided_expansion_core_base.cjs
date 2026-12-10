'use strict';

// Single source of truth for guided-review derivation and answer-choice clue
// resistance. This file is embedded into the browser release by its factory
// source, so keep the factory self-contained and deterministic.

function createTestPrepGuidedExpansion() {
  'use strict';
  const compact = (value, max = 260) => {
    const normalized = String(value || '')
      .replace(/^(Correct|Not the best answer)\.\s*/i, '')
      .replace(/\s+/g, ' ').trim();
    if (normalized.length <= max) return normalized;
    // Keep whole sentences only. Clipping at a word and adding a period showed learners
    // "...answers the exact question without." (29 texts, 2026-12-09). If no sentence end
    // fits, keep the whole text: source rationales are short enough (max 361 chars).
    const boundary = /[.?!]["”’)\]]*(?=\s)/g;
    let keep = 0;
    let match;
    while ((match = boundary.exec(normalized))) {
      const end = match.index + match[0].length;
      if (end > max) break;
      const before = normalized.slice(0, match.index + 1);
      if (/(?:\b(?:e\.g|i\.e|etc|vs|cf|al|approx|Dr|Mr|Mrs|Ms|St|No|Fig)\.|(?:^|[\s(])[A-Z]\.)$/.test(before)) continue;
      keep = end;
    }
    return keep > 80 ? normalized.slice(0, keep).trim() : normalized;
  };
  // Only strip marks that would break the surrounding double quotes. An
  // apostrophe between two letters (child's, don't) or closing a plural
  // possessive (students') is prose, not a quotation mark. Removing it wrote
  // "young childs" into 104 learner-visible rationales in 5692 alone, and the
  // same damage to every other possessive across all 22 packs.
  const quoteMarkOnly = value => String(value || '')
    .replace(/["“”]/g, '')
    .replace(/['‘’]/gu, (mark, offset, text) => {
      const before = text[offset - 1] || '';
      const after = text[offset + 1] || '';
      const isLetter = /\p{L}/u;
      // Return `mark` unchanged, never a normalized substitute: the quoted span
      // must stay byte-identical to the source prose it was taken from, or
      // containment checks against that source stop matching.
      if (isLetter.test(before) && isLetter.test(after)) return mark;
      if (/s/i.test(before) && !isLetter.test(after)) return mark;
      return '';
    });
  const quote = value => '"' + quoteMarkOnly(value).replace(/\s+/g, ' ').trim() + '"';
  const inlineQuote = value => quote(String(value || '').replace(/[.?!]+$/, '').trim());
  const EVIDENCE_PAIR_VERSION = 'evidence-comparison-parallel-v2';
  const answerOptionsSentence = choices => 'The answer options are ' + choices.map(choice => inlineQuote(choice))
    .map((text, index, all) => (index === all.length - 1 ? 'and ' + text : text)).join(', ') + '.';
  // Fixed per item (FNV-1a of the source id), about half each way across a bank.
  function evidencePairKeyFirst(id) {
    let hash = 0x811c9dc5;
    for (const ch of String(id || '')) { hash ^= ch.codePointAt(0); hash = Math.imul(hash, 0x01000193) >>> 0; }
    return (hash & 1) === 0;
  }
  function placeAnswer(correct, distractors, answerIndex) {
    const choices = [], wrong = [...distractors];
    for (let index = 0; index < 4; index += 1) choices.push(index === answerIndex ? correct : wrong.shift());
    return choices;
  }

  const clueStopwords = new Set([
    'about', 'among', 'because', 'being', 'between', 'could', 'each', 'from',
    'have', 'into', 'more', 'most', 'other', 'should', 'than', 'that', 'their',
    'them', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'under',
    'until', 'what', 'when', 'where', 'which', 'while', 'with', 'within', 'would',
  ]);
  const clueCanonical = value => String(value == null ? '' : value).normalize('NFKC').toLowerCase()
    .replace(/["']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const clueTokens = value => new Set(clueCanonical(value).split(' ')
    .filter(token => token.length > 3 && !clueStopwords.has(token)));
  const clueRaw = value => String(value == null ? '' : value).normalize('NFKC').replace(/\s+/g, ' ').trim();
  // clueCanonical output is a COMPARISON key, not prose: it is lowercased and
  // stripped of apostrophes, so splicing it into a learner-visible choice printed
  // tokenizer artefacts such as "young childs personality type". Recover each
  // token's surface form from the text it was taken from before displaying it.
  const clueSurfaceForm = (text, token) => {
    for (const word of clueRaw(text).split(' ')) {
      const bare = word.replace(/^[^A-Za-z0-9'’]+|[^A-Za-z0-9'’]+$/g, '');
      if (clueCanonical(bare) === token) return bare;
    }
    return token;
  };
  const clueExtremeReplacements = [
    [/\ball students\b/gi, 'students generally'],
    [/\bno students\b/gi, 'few students'],
    [/\balways\b/gi, 'typically'],
    [/\bnever\b/gi, 'rarely'],
    [/\bonly\b/gi, 'primarily'],
    [/\bentirely\b/gi, 'largely'],
    [/\bcompletely\b/gi, 'substantially'],
    [/\bguarantees?\b/gi, 'supports'],
    [/\bimmediately\b/gi, 'promptly'],
    [/\bautomatically\b/gi, 'as a routine step'],
  ];
  const cluePadding = [
    ' in this case', ' as presented', ' for this item', ' in context',
    ' under these facts', ' as described', ' for the scenario',
  ];
  function cluePadChoice(value, targetLength, index) {
    let output = clueRaw(value), suffixIndex = index % cluePadding.length;
    while (clueCanonical(output).length < targetLength) {
      output = output.replace(/[.!?]+$/, '') + cluePadding[suffixIndex % cluePadding.length];
      suffixIndex += 1;
    }
    return output;
  }
  function normalizeItem(item) {
    const isGuided = item?.expansionStatus === 'assistant-authored-guided-reasoning-task';
    if (!item || !Array.isArray(item.choices) || item.choices.length !== 4
        || !Number.isInteger(item.answerIndex) || item.answerIndex < 0 || item.answerIndex > 3
        || (item.answerChoiceClueNormalizationVersion === 'answer-choice-clue-normalization-v1' && !isGuided)) return item;
    const choices = item.choices.map(choice => clueRaw(choice));
    const wrongIndexes = choices.map((_, index) => index).filter(index => index !== item.answerIndex);
    let changed = false;
    // v2 evidence comparisons are built from identical pieces; softening words in the wrong
    // choices only would make the key the one choice that still says "always" or "only".
    const evidencePair = item.taskFormVersion === EVIDENCE_PAIR_VERSION;
    for (const index of evidencePair ? [] : wrongIndexes) {
      let next = choices[index];
      for (const [pattern, replacement] of clueExtremeReplacements) next = next.replace(pattern, replacement);
      if (next !== choices[index]) { choices[index] = next; changed = true; }
    }
    const closeLexicalLeakage = () => {
      const stem = clueTokens(item.prompt), key = clueTokens(choices[item.answerIndex]);
      const leaked = [...stem].filter(token => key.has(token)
        && wrongIndexes.some(index => !clueTokens(choices[index]).has(token)));
      if (!leaked.length) return false;
      const label = leaked.map(token => clueSurfaceForm(item.prompt, token)).join(' ');
      let localChanged = false;
      for (const index of wrongIndexes) {
        if (leaked.some(token => !clueTokens(choices[index]).has(token))) {
          choices[index] = clueRaw(choices[index]).replace(/[.!?]+$/, '')
            + ' (in the context of ' + label + ')';
          localChanged = true;
        }
      }
      return localChanged;
    };
    // 2026-11-29: the two steps that APPENDED text to the wrong choices are off.
    //   closeLexicalLeakage  added "(in the context of <stem words>)" to wrong choices
    //   cluePadChoice        added " for this item in context under these facts ..." until a
    //                        wrong choice was as long as the longest option, dropping its full stop
    // Both satisfied a checker by marking the wrong answers: the filler sat on 10,461 wrong
    // choices and on no key, so a choice ending in it was wrong every time, and "always pick the
    // shortest option" scored 50.6% across the banks. The same padding was reverted by the owner
    // on 2026-08-04 (f6e08fe43e) and came back through this function. Parallel-length
    // distractors are authoring work; do not turn these back on. tests/
    // test_prep_no_padded_choices.test.js fails if the filler reaches a bank again.
    const APPEND_FILLER_TO_WRONG_CHOICES = false;
    if (APPEND_FILLER_TO_WRONG_CHOICES) {
      if (closeLexicalLeakage()) changed = true;
      const targetLength = Math.max(...choices.map(choice => clueCanonical(choice).length));
      const balancedTarget = targetLength >= 20 ? targetLength : 0;
      for (let index = 0; index < choices.length; index += 1) {
        if ((!isGuided || index !== item.answerIndex)
            && clueCanonical(choices[index]).length < balancedTarget) {
          choices[index] = cluePadChoice(choices[index], balancedTarget, index);
          changed = true;
        }
      }
      if (closeLexicalLeakage()) changed = true;
    }
    if (!changed) return item;
    return { ...item, choices, answerChoiceClueNormalizationVersion: 'answer-choice-clue-normalization-v1' };
  }

  function taskContext(source) {
    const prompt = String(source.prompt || '').replace(/\s+/g, ' ').trim();
    const declarative = prompt.match(/^(.+?[.!])\s+(?:Which|What|How|Why|When|Where|Who|Select|Determine|Identify|Based\b)/i);
    if (declarative) return declarative[1];
    return 'A learner is working through this task: ' + quote(prompt);
  }
  function sourceFeedback(source, choiceIndex, principle) {
    const authored = source.choiceRationales && source.choiceRationales[choiceIndex];
    const choice = source.choices[choiceIndex];
    return compact(authored || (choiceIndex === source.answerIndex
      ? principle : inlineQuote(choice) + ' does not satisfy the item-specific evidence or decision rule.'), 260);
  }
  function expandedItem(source, batch) {
    const correctIndex = source.answerIndex;
    const correct = source.choices[correctIndex];
    const wrongIndexes = source.choices.map((_, choiceIndex) => choiceIndex)
      .filter(choiceIndex => choiceIndex !== correctIndex);
    const wrong = wrongIndexes.map(choiceIndex => source.choices[choiceIndex]);
    const principle = compact(source.rationale, 300);
    const feedbacks = source.choices.map((_, choiceIndex) => sourceFeedback(source, choiceIndex, principle));
    const context = taskContext(source);
    const taskForm = batch === 3 ? 'misconception-correction' : batch === 4 ? 'principle-justification' : 'evidence-comparison';
    let prompt, correctChoice, distractors, rationale, wrongFeedbackReason, answerDerivation, evidencePairReasons = null;
    if (batch === 3) {
      // All four options are listed (2026-11-29). When only the selected answer was quoted, the
      // right feedback was the one choice echoing the question's words: 55.5% by "pick the
      // choice sharing the most question words". Each feedback now echoes a listed option.
      prompt = context + ' ' + answerOptionsSentence(source.choices) + ' A candidate selects ' + inlineQuote(wrong[0]) + '. Which feedback most directly identifies the problem with that selection?';
      correctChoice = feedbacks[wrongIndexes[0]];
      distractors = [feedbacks[correctIndex], feedbacks[wrongIndexes[1]], feedbacks[wrongIndexes[2]]];
      rationale = 'The candidate selected ' + inlineQuote(wrong[0]) + '. ' + correctChoice + ' This feedback directly evaluates the selected response. ' + inlineQuote(correct) + ' remains the source-supported response. ' + principle;
      wrongFeedbackReason = 'This feedback evaluates a different response rather than the candidate response named in the prompt.';
      answerDerivation = 'source-choice-feedback:' + wrongIndexes[0];
    } else if (batch === 4) {
      prompt = context + ' Which response-and-evidence pairing is internally consistent with the case?';
      correctChoice = inlineQuote(correct) + ' — ' + feedbacks[correctIndex];
      distractors = wrongIndexes.map(choiceIndex => inlineQuote(source.choices[choiceIndex]) + ' — ' + feedbacks[correctIndex]);
      rationale = 'The evidence statement accurately describes ' + inlineQuote(correct) + '. Pairing that same evidence with another response creates a mismatch. ' + principle;
      wrongFeedbackReason = 'This pairing assigns the affirmative evidence to a response that the evidence statement does not describe.';
      answerDerivation = 'source-correct-feedback:' + correctIndex;
    } else {
      // Evidence comparison, v2 (2026-11-29). v1 gave the answer away three ways: the question
      // always quoted the correct response first (pick it: 99.6%), only the key named a second
      // quoted response, and two distractors named responses the question never mentioned. Now
      // the question quotes the pair in a fixed per-item order, and all four evaluations are
      // built from the SAME four pieces (both responses, the affirmative evidence, the limitation)
      // arranged differently, so length and vocabulary are identical across the choices and only
      // matching each piece of evidence to the response it describes separates them.
      const affirm = feedbacks[correctIndex];
      const limit = feedbacks[wrongIndexes[0]];
      const keyed = inlineQuote(correct);
      const rival = inlineQuote(wrong[0]);
      const evaluation = (better, betterWhy, weaker, weakerWhy) => better + ' is better supported: ' + betterWhy
        + ' In contrast, ' + weaker + ' is not supported: ' + weakerWhy;
      // The question states both criteria. Without them, "right verdict, evidence swapped" is
      // defensible: citing the weaker response's flaw does argue for the stronger one.
      prompt = context + ' A team compares ' + (evidencePairKeyFirst(source.id) ? keyed + ' with ' + rival : rival + ' with ' + keyed)
        + '. Which evaluation both reaches the better-supported verdict and pairs each piece of evidence with the response it describes?';
      correctChoice = evaluation(keyed, affirm, rival, limit);
      distractors = [
        evaluation(rival, affirm, keyed, limit),
        evaluation(keyed, limit, rival, affirm),
        evaluation(rival, limit, keyed, affirm),
      ];
      rationale = 'The accurate evaluation reaches the better-supported verdict for ' + keyed + ' and pairs each piece of evidence with the response it describes: the affirmative evidence with '
        + keyed + ', and the limitation with ' + rival + '. ' + principle;
      evidencePairReasons = [
        'This evaluation reaches the wrong verdict. It names ' + rival + ' as better supported and attaches to it the affirmative evidence, which describes '
          + keyed + '; the limitation it attaches to ' + keyed + ' describes ' + rival + '.',
        'This evaluation reaches the right verdict but pairs the evidence with the wrong responses: the limitation it gives as support for ' + keyed
          + ' describes ' + rival + ', and the affirmative evidence it cites against ' + rival + ' describes ' + keyed + '.',
        'This evaluation pairs each piece of evidence with the response it describes but draws the wrong verdict from it: the limitation of ' + rival
          + ' cannot make it better supported, and the affirmative evidence for ' + keyed + ' cannot count against it.',
      ];
      answerDerivation = 'source-evidence-comparison-v2:' + correctIndex + ':' + wrongIndexes[0];
    }
    const choices = placeAnswer(correctChoice, distractors, correctIndex);
    const reasonQueue = evidencePairReasons ? [...evidencePairReasons] : null;
    const choiceRationales = choices.map((choice, choiceIndex) => choiceIndex === correctIndex
      ? 'Correct. ' + rationale : 'Not the best answer. ' + (reasonQueue ? reasonQueue.shift() : wrongFeedbackReason) + ' ' + rationale);
    return normalizeItem({ ...source, id: source.id + '-exp' + batch, prompt, choices, choiceRationales,
      answerIndex: correctIndex, rationale, difficulty: batch === 3 ? 'application' : 'analysis',
      reviewStatus: 'assistant-reviewed-guided-practice-only', qaStatus: 'structural-qa-passed-guided-practice-only',
      qaReviewedAt: source.qaReviewedAt || '2026-07-16', sourceItemId: source.id, sourceAnswerIndex: correctIndex,
      expansionBatch: batch, taskForm, ...(batch === 5 ? { taskFormVersion: EVIDENCE_PAIR_VERSION } : {}),
      answerDerivation, expansionStatus: 'assistant-authored-guided-reasoning-task',
      authorship: 'assistant-authored-derived-from-reviewed-core', editorialReviewer: 'OpenAI Codex',
      assistantReviewStatus: 'reviewed-guided-practice-only', examItemStatus: 'not-approved-as-independent-exam-item',
      assistantReviewedAt: '2026-07-16',
      reviewMethod: 'guided-practice-source-answer-key-option-feedback-distractor-editorial-and-structural-review-v1' });
  }
  function deriveGuidedReviewItems(baseItems) {
    const base = Array.isArray(baseItems) ? baseItems : [];
    const batch1 = base.slice(0, 100), batch2 = base.slice(100, 200);
    return [...batch1.map(item => expandedItem(item, 3)),
      ...batch2.map(item => expandedItem(item, 4)),
      ...batch1.map(item => expandedItem(item, 5))];
  }
  return { compact, quote, inlineQuote, placeAnswer, taskContext, sourceFeedback,
    expandedItem, deriveGuidedReviewItems, normalizeItem };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = createTestPrepGuidedExpansion();
  module.exports.factorySource = createTestPrepGuidedExpansion.toString();
}
