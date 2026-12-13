/** Auto-generated first-wave cold-path CDN module. */
(function() {
'use strict';
if (typeof window === 'undefined') return;
var React = window.React;
if (!React) { console.error('[ResourceContext] React not found on window'); return; }
window.AlloModules = window.AlloModules || {};
if (window.AlloModules.ResourceContext) return;
function ResourceClarityFooter({
  resource,
  history,
  index,
  teacher,
  sync,
  hasPrev,
  hasNext,
  onNavigate,
  hideNavButtons = false,
  t
}) {
  const text = (key, fallback, params) => {
    const value = typeof t === 'function' ? t(key, params) : '';
    let result = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
    Object.keys(params || {}).forEach(key => {
      result = result.split('{' + key + '}').join(String(params[key]));
    });
    return result;
  };
  const title = item => String(item?.title || item?.data?.title || item?.type || text('resource_nav.untitled', 'Untitled resource')).trim();
  const previous = history[index - 1],
    next = history[index + 1];
  const navigate = direction => {
    if (sync || direction === 'prev' && !hasPrev || direction === 'next' && !hasNext) return;
    onNavigate(direction);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const heading = document.getElementById('alloflow-resource-heading');
      const target = heading?.getClientRects().length ? heading : document.getElementById('allo-resource');
      target?.focus();
    }));
  };
  const issues = [];
  let images = 0,
    missing = 0,
    stale = 0,
    visited = 0;
  const stack = [resource?.data],
    seen = new Set();
  while (stack.length && visited < 3000) {
    const item = stack.pop();
    if (!item || typeof item !== 'object' || seen.has(item)) continue;
    seen.add(item);
    visited++;
    const image = typeof item.imageUrl === 'string' ? item.imageUrl : typeof item.image === 'string' ? item.image : typeof item.iconUrl === 'string' ? item.iconUrl : '';
    if (image && item.decorative !== true && item.iconDecorative !== true) {
      images++;
      const alt = typeof item.altText === 'string' ? item.altText : typeof item.alt === 'string' ? item.alt : typeof item.iconAlt === 'string' ? item.iconAlt : '';
      if (!alt.trim()) missing++;else if (item.altHash && typeof window.AlloModules?.AltText?.hashImage === 'function' && window.AlloModules.AltText.hashImage(image) !== item.altHash) stale++;
    }
    for (const key of Object.keys(item)) if (item[key] && typeof item[key] === 'object') stack.push(item[key]);
  }
  if (missing) issues.push(text(missing === 1 ? 'resource_check.missing_image' : 'resource_check.missing_images', missing === 1 ? '1 informative image needs a description.' : '{count} informative images need descriptions.', {
    count: missing
  }));
  if (stale) issues.push(text(stale === 1 ? 'resource_check.stale_image' : 'resource_check.stale_images', stale === 1 ? '1 image description needs review after an image change.' : '{count} image descriptions need review after an image change.', {
    count: stale
  }));
  if (stack.length) issues.push(text('resource_check.partial_scan', 'This large resource was only partly checked. Review the remaining content.'));
  const scope = resource?.data?.feedback?.sourceScope;
  if (resource?.type === 'note-taking' && resource.data?.feedback && scope?.status !== 'full') issues.push(text('resource_check.notes_scope', 'Saved notes feedback did not record full-source coverage. Review its source scope.'));
  if (resource?.type === 'timeline') {
    const items = Array.isArray(resource.data) ? resource.data : Array.isArray(resource.data?.items) ? resource.data.items : [];
    const unchecked = items.filter(item => typeof item?.verification?.factual !== 'boolean' || typeof item?.verification?.position !== 'boolean').length;
    const flagged = items.filter(item => item?.verification?.factual === false || item?.verification?.position === false).length;
    if (unchecked) issues.push(text(unchecked === 1 ? 'resource_check.timeline_one_unchecked' : 'resource_check.timeline_unchecked', unchecked === 1 ? '1 timeline item has no saved AI review.' : '{count} timeline items have no saved AI review.', {
      count: unchecked
    }));
    if (flagged) issues.push(text('resource_check.timeline_flagged', 'AI flagged {count} timeline items for review.', {
      count: flagged
    }));
    if (resource?.data?.research?.hasGrounding === false) issues.push(text('resource_check.timeline_ungrounded', 'This topic timeline was drafted without grounded web sources. Verify dates and facts before sharing.'));
  }
  if (resource?.type === 'simplified' || resource?.type === 'same-text-supported') {
    if (Number.isFinite(resource?.levelCheck?.checkedChars) && Number.isFinite(resource?.levelCheck?.totalChars) && resource.levelCheck.checkedChars < resource.levelCheck.totalChars) {
      issues.push(text('resource_check.simplified_level_partial', 'Reading-level check only reviewed {checked} of {total} characters. Review the rest of the passage.', {
        checked: resource.levelCheck.checkedChars,
        total: resource.levelCheck.totalChars
      }));
    }
    if (Number.isFinite(resource?.alignmentCheck?.checkedChars) && Number.isFinite(resource?.alignmentCheck?.totalChars) && resource.alignmentCheck.checkedChars < resource.alignmentCheck.totalChars) {
      issues.push(text('resource_check.simplified_rigor_partial', 'Rigor alignment check only reviewed {checked} of {total} characters. Review the rest of the passage.', {
        checked: resource.alignmentCheck.checkedChars,
        total: resource.alignmentCheck.totalChars
      }));
    }
  }
  if (resource?.type === 'math' && resource?.data?._verification?.reviewRequired === true) {
    issues.push(text('resource_check.math_review_required', 'This math set was edited and needs teacher review before sharing.'));
  }
  if (resource?.type === 'glossary') {
    const rawGlossary = resource.data;
    const terms = Array.isArray(rawGlossary) ? rawGlossary : Array.isArray(rawGlossary?.terms) ? rawGlossary.terms : Array.isArray(rawGlossary?.items) ? rawGlossary.items : [];
    const activeTerms = terms.filter(entry => entry && typeof entry === 'object' && entry.isSelected !== false && entry.selected !== false);
    const missingDef = activeTerms.filter(entry => !String(entry.def || entry.definition || entry.meaning || '').trim()).length;
    if (missingDef) issues.push(text(missingDef === 1 ? 'resource_check.glossary_one_missing_def' : 'resource_check.glossary_missing_defs', missingDef === 1 ? '1 glossary term is missing a definition.' : '{count} glossary terms are missing definitions.', {
      count: missingDef
    }));
    const AD = typeof window !== 'undefined' ? window.AlloDictionary : null;
    if (AD && typeof AD.getCached === 'function') {
      const unmatched = activeTerms.filter(entry => {
        const word = String(entry.term || entry.word || '').trim();
        const def = String(entry.def || entry.definition || '').trim();
        if (!word || !def) return false;
        const cached = AD.getCached(word);
        if (!cached) return false;
        const sense = typeof AD.matchPassageSense === 'function' ? AD.matchPassageSense(cached, def) : typeof AD.pickSense === 'function' ? AD.pickSense(cached, def) : null;
        return !sense || !sense.definition || typeof sense.score === 'number' && sense.score <= 0;
      }).length;
      if (unmatched) issues.push(text(unmatched === 1 ? 'resource_check.glossary_one_unmatched_sense' : 'resource_check.glossary_unmatched_senses', unmatched === 1 ? '1 glossary term has a dictionary entry that did not match the lesson meaning. Review it before sharing.' : '{count} glossary terms have dictionary entries that did not match the lesson meaning. Review them before sharing.', {
        count: unmatched
      }));
    }
  }
  const seedKind = resource?.lessonPath?.seed?.kind;
  if (seedKind === 'topic' || seedKind === 'word-list') {
    issues.push(text('resource_check.non_passage_start', 'Generated without a pasted source passage ({kind} start). Verify factual accuracy before sharing.', {
      kind: seedKind
    }));
  }
  // Slim: one row of navigation; checks open above it. Hide is remembered on this device.
  const attention = teacher && issues.length ? text(issues.length === 1 ? 'resource_check.one_attention' : 'resource_check.attention', issues.length === 1 ? '1 check needs attention' : '{count} checks need attention', {
    count: issues.length
  }) : '';
  let navHidden = false;
  try {
    navHidden = !sync && localStorage.getItem('alloflow_resource_nav_hidden') === '1';
  } catch (_) {}
  const setNavHidden = (event, value) => {
    const footer = event.currentTarget.closest('[data-resource-clarity-footer]');
    try {
      localStorage.setItem('alloflow_resource_nav_hidden', value ? '1' : '0');
    } catch (_) {}
    if (!footer) return;
    footer.querySelector('[data-resource-nav-full]').hidden = value;
    footer.querySelector('[data-resource-nav-mini]').hidden = !value;
    footer.querySelector(value ? '[data-resource-nav-show]' : '[data-resource-nav-hide]')?.focus();
  };
  const button = 'min-h-11 min-w-0 rounded-lg px-2 py-1 text-sm font-bold text-indigo-800 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-indigo-600';
  return /*#__PURE__*/React.createElement("div", {
    key: resource?.id,
    "data-resource-clarity-footer": true,
    className: "relative shrink-0 border-t border-slate-300 bg-slate-50 px-2 py-1 pe-2 sm:pe-28 no-print"
  }, /*#__PURE__*/React.createElement("div", {
    "data-resource-nav-full": true,
    hidden: navHidden
  }, /*#__PURE__*/React.createElement("nav", {
    "aria-label": text('resource_nav.label', 'Resource navigation')
  }, /*#__PURE__*/React.createElement("div", {
    "data-resource-nav-row": true,
    className: hideNavButtons && !sync ? 'flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5' : 'grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5'
  }, (!hideNavButtons || !!sync) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: !hasPrev || !!sync,
    onClick: () => navigate('prev'),
    className: button + ' order-2 sm:order-1 text-start truncate',
    "aria-label": previous ? text('resource_nav.previous_named', 'Previous resource: {title}', {
      title: title(previous)
    }) : text('resource_nav.previous', 'Previous resource')
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u2039 "), previous ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, title(previous)) : text('resource_nav.previous', 'Previous resource')), /*#__PURE__*/React.createElement("div", {
    className: hideNavButtons && !sync ? 'flex flex-wrap items-center justify-center gap-x-3 text-center min-w-0' : 'order-1 col-span-2 sm:order-2 sm:col-span-1 flex flex-wrap sm:flex-col items-center justify-center gap-x-2 text-center min-w-0'
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-semibold text-slate-700 whitespace-nowrap"
  }, text('resource_nav.counter', 'Resource {current} of {total}', {
    current: index >= 0 ? index + 1 : '—',
    total: history.length
  })), teacher && /*#__PURE__*/React.createElement("details", {
    "data-resource-sharing-check": true,
    className: "text-xs text-slate-900"
  }, /*#__PURE__*/React.createElement("summary", {
    className: 'min-h-11 inline-flex items-center cursor-pointer rounded px-2 font-semibold focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (attention ? 'text-amber-900' : 'text-slate-700')
  }, text('resource_check.title', 'Before sharing'), attention ? ' · ' + attention : ''), /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-x-2 bottom-full z-20 mb-1 max-h-[50vh] overflow-auto rounded-lg border border-slate-300 bg-white p-3 text-start text-sm shadow-lg"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-700"
  }, text('resource_check.scope', 'Checks cover detected image descriptions, partial checks, unreviewed edits, non-passage starts, and saved Notes/Timeline review states. This is not a complete accessibility or accuracy review.')), issues.length ? /*#__PURE__*/React.createElement("ul", {
    "data-resource-check-issues": true,
    className: "mt-2 list-disc space-y-1 ps-5"
  }, issues.map((issue, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, issue))) : /*#__PURE__*/React.createElement("p", {
    className: "mt-2"
  }, text('resource_check.no_flags', 'No concerns were found by these limited checks.')), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs text-slate-700"
  }, text('resource_check.manual', 'Preview the student view. Confirm that instructions, linked activities, audio, and sharing settings work for your learners.'))))), /*#__PURE__*/React.createElement("div", {
    className: hideNavButtons && !sync ? 'flex items-center justify-end gap-1' : 'order-3 flex min-w-0 items-center justify-end gap-1'
  }, (!hideNavButtons || !!sync) && /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: !hasNext || !!sync,
    onClick: () => navigate('next'),
    className: button + ' text-end truncate',
    "aria-label": next ? text('resource_nav.next_named', 'Next resource: {title}', {
      title: title(next)
    }) : text('resource_nav.next', 'Next resource')
  }, next ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, title(next)) : text('resource_nav.next', 'Next resource'), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, " \u203A")), !sync && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-resource-nav-hide": true,
    onClick: e => setNavHidden(e, true),
    "aria-label": text('resource_nav.hide', 'Hide resource navigation'),
    title: text('resource_nav.hide', 'Hide resource navigation'),
    className: "min-h-11 min-w-11 shrink-0 rounded-lg text-slate-600 hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u2304"))))), sync && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-1 text-center text-xs text-slate-700"
  }, text('resource_nav.following', 'Following your teacher’s resource. Your teacher controls navigation during this live lesson.'))), !sync && /*#__PURE__*/React.createElement("div", {
    "data-resource-nav-mini": true,
    hidden: !navHidden,
    className: "text-center"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-resource-nav-show": true,
    onClick: e => setNavHidden(e, false),
    className: "min-h-11 inline-flex items-center rounded px-3 text-xs font-semibold text-indigo-800 hover:underline focus-visible:ring-2 focus-visible:ring-indigo-600"
  }, text('resource_nav.show', 'Show resource navigation'), attention ? ' · ' + attention : '')));
}
function ResourceSeedNotice(props) {
  const {
    isTeacherMode,
    generatedContent,
    activeView,
    t,
    inputText,
    history,
    handleRestoreView,
    aiCapability,
    AlloAiSetupNotice,
    setSourceTopic,
    setActiveSidebarTab,
    setWorkspacePane,
    setShowSourceGen,
    setExpandedTools,
    addToast,
    _alloAiSetupDoorway,
    isProcessing,
    handleGenerate,
    setSourceVocabulary,
    seedFactCheckId,
    seedDataSignature,
    handleCheckSeedFacts
  } = props;
  const renderSeedFactCheck = item => {
    const check = item?.lessonPath?.factCheck;
    const busy = seedFactCheckId === item?.id;
    const claims = Array.isArray(check?.claims) ? check.claims : [];
    const groups = [['incorrect', t('common.seed_check_incorrect') || 'Likely wrong'], ['uncertain', t('common.seed_check_uncertain') || 'Can’t verify'], ['supported', t('common.seed_check_supported') || 'Supported']].map(([verdict, label]) => [verdict, label, claims.filter(c => c.verdict === verdict)]).filter(group => group[2].length);
    return /*#__PURE__*/React.createElement("div", {
      "data-seed-check": true,
      className: "mt-2"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "data-seed-check-run": true,
      disabled: busy || !!seedFactCheckId || isProcessing,
      "aria-busy": busy || undefined,
      onClick: handleCheckSeedFacts,
      className: "min-h-11 rounded-lg border border-sky-700 bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2"
    }, busy ? t('common.seed_check_running') || 'Checking the facts…' : claims.length ? t('common.seed_check_again') || 'Check the facts again' : t('common.seed_check_run') || 'Check the facts'), /*#__PURE__*/React.createElement("span", {
      role: "status",
      "aria-live": "polite",
      className: "sr-only"
    }, busy ? t('common.seed_check_running') || 'Checking the facts…' : ''), claims.length > 0 && /*#__PURE__*/React.createElement("div", {
      "data-seed-check-results": true,
      className: "mt-2 rounded-lg border border-sky-200 bg-white p-3 text-slate-900"
    }, check.signature !== seedDataSignature(item.data) && /*#__PURE__*/React.createElement("p", {
      "data-seed-check-stale": true,
      className: "m-0 mb-2 text-xs font-semibold text-amber-900"
    }, t('common.seed_check_stale') || 'This resource changed after the check. Check again to include your edits.'), groups.map(([verdict, label, list]) => /*#__PURE__*/React.createElement("section", {
      key: verdict,
      "data-seed-check-group": verdict,
      className: "mb-2"
    }, /*#__PURE__*/React.createElement("h4", {
      className: "m-0 text-xs font-bold"
    }, label, " (", list.length, ")"), verdict === 'uncertain' && /*#__PURE__*/React.createElement("p", {
      className: "m-0 text-xs italic text-slate-700"
    }, t('common.seed_check_insufficient') || 'There is as yet insufficient data for a meaningful answer.', ' ', /*#__PURE__*/React.createElement("span", {
      className: "not-italic"
    }, '— ', t('common.seed_check_insufficient_by') || 'Isaac Asimov, “The Last Question”')), /*#__PURE__*/React.createElement("ul", {
      className: "m-0 mt-1 list-disc pl-5 text-xs"
    }, list.map((c, i) => /*#__PURE__*/React.createElement("li", {
      key: i
    }, /*#__PURE__*/React.createElement("span", {
      className: "font-semibold"
    }, c.claim), c.note ? ' — ' + c.note : ''))))), /*#__PURE__*/React.createElement("p", {
      className: "m-0 text-xs text-slate-700"
    }, t('common.seed_check_caveat') || 'AI checked this against its own knowledge, not a source, and it can be wrong too. Use it as a starting point for your review.')));
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, isTeacherMode && generatedContent && activeView === generatedContent.type && generatedContent.lessonPath?.seed?.kind === 'topic' && /*#__PURE__*/React.createElement("div", {
    role: "note",
    "data-help-key": "topic_seed_notice",
    className: "mb-4 rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-sm text-sky-950"
  }, t('common.topic_seed_notice', {
    topic: generatedContent.lessonPath.seed.text || ''
  }) || 'Made from the topic "' + (generatedContent.lessonPath.seed.text || '') + '", not from source material. Check the facts before sharing.', String(inputText || '').trim() && /*#__PURE__*/React.createElement("span", {
    "data-seed-source-unused": true,
    className: "block mt-1 text-xs"
  }, t('common.seed_source_unused') || 'Any passage in your source box was not used.'), /*#__PURE__*/React.createElement("span", {
    "data-path-less-traveled": true,
    className: "block mt-1 text-xs italic font-semibold"
  }, t('sidebar.path_fork_badge') || 'The path less traveled · experimental'), renderSeedFactCheck(generatedContent), (() => {
    const seedPath = (Array.isArray(history) ? history : []).filter(item => item && (item.lessonPath?.seed?.kind === 'topic' && item.lessonPath.seed.text === generatedContent.lessonPath.seed.text || item.lessonPath?.seed?.kind === 'word-list' && !!item.lessonPath.seed.topic && item.lessonPath.seed.topic === generatedContent.lessonPath.seed.text)).slice(-12);
    return seedPath.length > 1 && /*#__PURE__*/React.createElement("nav", {
      "data-seed-path": true,
      "aria-label": t('common.seed_path_aria') || 'Resources made from this topic',
      className: "mt-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-semibold"
    }, t('common.seed_path_label') || 'On this path:'), /*#__PURE__*/React.createElement("ul", {
      className: "m-0 mt-1 flex list-none flex-wrap gap-2 p-0"
    }, seedPath.map(item => /*#__PURE__*/React.createElement("li", {
      key: item.id
    }, item.id === generatedContent.id ? /*#__PURE__*/React.createElement("span", {
      "aria-current": "true",
      className: "inline-flex min-h-11 items-center rounded-full border border-sky-700 bg-sky-700 px-3 text-xs font-bold text-white"
    }, item.title || item.type, ' · ', t('common.seed_path_here') || 'here') : /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => handleRestoreView(item),
      className: "min-h-11 rounded-full border border-sky-400 bg-white px-3 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
    }, item.title || item.type)))));
  })(), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-wrap gap-2"
  }, !aiCapability.text && /*#__PURE__*/React.createElement(AlloAiSetupNotice, {
    t: t
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-seed-next": "topic",
    onClick: () => {
      setSourceTopic(generatedContent.lessonPath.seed.text || '');
      setActiveSidebarTab('create');
      setWorkspacePane('create');
      setShowSourceGen(true);
      setExpandedTools(prev => prev.includes('source-input') ? prev : ['source-input', ...prev]);
      addToast(t('common.seed_next_toast') || 'The Road goes ever on and on. Add any details, then write your passage.', 'info');
    },
    className: "min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
  }, t('common.seed_next_passage_topic') || 'Write a passage on this topic'), typeof window.__alloRequestSourceStart === 'function' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-seed-next": "words",
    disabled: !aiCapability.text,
    title: _alloAiSetupDoorway('text', t).title || undefined,
    onClick: () => {
      setActiveSidebarTab('create');
      setWorkspacePane('create');
      setExpandedTools(prev => prev.includes('source-input') ? prev : ['source-input', ...prev]);
      window.__alloRequestSourceStart('word-list', {
        topic: generatedContent.lessonPath.seed.text || ''
      });
    },
    className: "min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
  }, t('common.seed_next_words_topic') || 'Pick key words for this topic'), [['anchor-chart', t('common.seed_also_anchor_chart') || 'Also make an Anchor Chart'], ['concept-sort', t('common.seed_also_concept_sort') || 'Also make a Concept Sort'], ['quiz', t('common.seed_also_quiz') || 'Also make a Quick Quiz'], ['faq', t('common.seed_also_faq') || 'Also make a Study Guide / FAQ'], ['persona', t('common.seed_also_persona') || 'Also find interview candidates'], ['timeline', t('common.seed_also_timeline') || 'Also make a Sequence Builder']].filter(([type]) => type !== generatedContent.type).map(([type, label]) => /*#__PURE__*/React.createElement("button", {
    key: type,
    type: "button",
    "data-seed-sibling": type,
    disabled: isProcessing || !aiCapability.text,
    title: _alloAiSetupDoorway('text', t).title || undefined,
    onClick: () => handleGenerate(type, null, false, null, {
      seed: {
        kind: 'topic',
        text: generatedContent.lessonPath.seed.text || ''
      }
    }),
    className: "min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
  }, label)))), isTeacherMode && generatedContent && activeView === generatedContent.type && generatedContent.lessonPath?.seed?.kind === 'word-list' && /*#__PURE__*/React.createElement("div", {
    role: "note",
    "data-help-key": "word_list_seed_notice",
    className: "mb-4 rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-sm text-sky-950"
  }, generatedContent.type === 'sentence-frames' ? t('common.word_list_scaffolds_notice') || 'Made from your word list, not from source material. Check the prompts before sharing.' : generatedContent.type === 'concept-sort' ? t('common.word_list_sort_notice') || 'Made from your word list, not from source material. Check the categories before sharing.' : generatedContent.type === 'memory-aid' ? t('common.word_list_memory_aid_notice') || 'Made from your word list, not from source material. Check the memory cues before sharing.' : t('common.word_list_seed_notice') || 'Made from your word list, not from source material. Check the definitions before sharing.', generatedContent.lessonPath.seed.topic && /*#__PURE__*/React.createElement("span", {
    "data-seed-topic": true,
    className: "block mt-1 text-xs"
  }, t('common.word_list_topic', {
    topic: generatedContent.lessonPath.seed.topic
  }) || 'Words for the topic "' + generatedContent.lessonPath.seed.topic + '"'), String(inputText || '').trim() && /*#__PURE__*/React.createElement("span", {
    "data-seed-source-unused": true,
    className: "block mt-1 text-xs"
  }, t('common.seed_source_unused') || 'Any passage in your source box was not used.'), /*#__PURE__*/React.createElement("span", {
    "data-path-less-traveled": true,
    className: "block mt-1 text-xs italic font-semibold"
  }, t('sidebar.path_fork_badge') || 'The path less traveled · experimental'), renderSeedFactCheck(generatedContent), generatedContent.type === 'sentence-frames' && (() => {
    const frames = generatedContent.data || {};
    const written = (String(frames.text || '') + ' ' + (Array.isArray(frames.items) ? frames.items.map(item => item && item.text || '').join(' ') : '')).toLowerCase();
    const unused = (generatedContent.lessonPath.seed.terms || []).filter(term => !written.includes(String(term).toLowerCase()));
    return unused.length > 0 && /*#__PURE__*/React.createElement("p", {
      "data-seed-unused": true,
      className: "mb-0 mt-1 text-xs"
    }, t('common.word_list_unused', {
      terms: unused.join(', ')
    }) || 'Not used in a prompt yet: ' + unused.join(', ') + '. These words are still in the word bank.');
  })(), (() => {
    const wordKey = JSON.stringify(generatedContent.lessonPath.seed.terms || []);
    const wordTopic = generatedContent.lessonPath.seed.topic || '';
    const seedPath = (Array.isArray(history) ? history : []).filter(item => {
      const seed = item && item.lessonPath?.seed;
      if (!seed) return false;
      if (seed.kind === 'word-list' && JSON.stringify(seed.terms || []) === wordKey) return true;
      return !!wordTopic && (seed.kind === 'topic' && seed.text === wordTopic || seed.kind === 'word-list' && seed.topic === wordTopic);
    }).slice(-12);
    return seedPath.length > 1 && /*#__PURE__*/React.createElement("nav", {
      "data-seed-path": true,
      "aria-label": wordTopic ? t('common.seed_path_aria') || 'Resources made from this topic' : t('common.seed_path_words_aria') || 'Resources made from this word list',
      className: "mt-2"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs font-semibold"
    }, t('common.seed_path_label') || 'On this path:'), /*#__PURE__*/React.createElement("ul", {
      className: "m-0 mt-1 flex list-none flex-wrap gap-2 p-0"
    }, seedPath.map(item => /*#__PURE__*/React.createElement("li", {
      key: item.id
    }, item.id === generatedContent.id ? /*#__PURE__*/React.createElement("span", {
      "aria-current": "true",
      className: "inline-flex min-h-11 items-center rounded-full border border-sky-700 bg-sky-700 px-3 text-xs font-bold text-white"
    }, item.title || item.type, ' · ', t('common.seed_path_here') || 'here') : /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => handleRestoreView(item),
      className: "min-h-11 rounded-full border border-sky-400 bg-white px-3 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
    }, item.title || item.type)))));
  })(), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-wrap gap-2"
  }, !aiCapability.text && /*#__PURE__*/React.createElement(AlloAiSetupNotice, {
    t: t
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-seed-next": "word-list",
    onClick: () => {
      setSourceVocabulary((generatedContent.lessonPath.seed.terms || []).join(', '));
      if (generatedContent.lessonPath.seed.topic) setSourceTopic(generatedContent.lessonPath.seed.topic);
      setActiveSidebarTab('create');
      setWorkspacePane('create');
      setShowSourceGen(true);
      setExpandedTools(prev => prev.includes('source-input') ? prev : ['source-input', ...prev]);
      addToast(t('common.seed_next_toast') || 'The Road goes ever on and on. Add any details, then write your passage.', 'info');
    },
    className: "min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
  }, t('common.seed_next_passage_words') || 'Write a passage that uses these words'), [['glossary', t('common.seed_also_glossary_words') || 'Also make a Glossary of these words'], ['concept-sort', t('common.seed_also_concept_sort_words') || 'Also make a Concept Sort with these words'], ['sentence-frames', t('common.seed_also_scaffolds_words') || 'Also make Writing Scaffolds with these words'], ['memory-aid', t('common.seed_also_memory_aid_words') || 'Also make Memory Aids with these words']].filter(([type]) => type !== generatedContent.type).map(([type, label]) => /*#__PURE__*/React.createElement("button", {
    key: type,
    type: "button",
    "data-seed-sibling": 'words-' + type,
    disabled: isProcessing || !aiCapability.text,
    title: _alloAiSetupDoorway('text', t).title || undefined,
    onClick: () => handleGenerate(type, null, false, null, {
      seed: generatedContent.lessonPath.seed
    }),
    className: "min-h-11 rounded-lg border border-sky-400 bg-white px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700"
  }, label)))));
}
const ResourceContext = {
  ResourceClarityFooter,
  ResourceSeedNotice
};
window.AlloModules.ResourceContext = ResourceContext;
window.AlloModules.ResourceContext = window.AlloModules.ResourceContext;
console.log('[CDN] ResourceContext loaded');
})();
