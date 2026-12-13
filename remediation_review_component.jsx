// Preservation history and source references are navigation metadata, never verification proof.
const _PdfPreservationReview = ({ result, captureToken, commitMetadata, onWorkbench, onReviewDecisionsChange }) => {
  const api = window.AlloModules && window.AlloModules.RemediationReview;
  const [expanded, setExpanded] = React.useState(false);
  const [model, setModel] = React.useState(() => api && api.normalizeSourceModel(result && result.sourceStructure));
  const [selected, setSelected] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [frameReady, setFrameReady] = React.useState(false);
  const [reviewActionState, setReviewActionState] = React.useState(() => (api && typeof api.createReviewActionState === 'function')
    ? api.createReviewActionState(result && result.preservationReviewDecisions)
    : { decisions: {}, undoStack: [] });
  const [editingCorrectKey, setEditingCorrectKey] = React.useState('');
  const [correctionDraft, setCorrectionDraft] = React.useState('');
  const [actionFeedback, setActionFeedback] = React.useState('');
  const frame = React.useRef(null);
  const inspectButton = React.useRef(null);
  const operation = React.useRef(0);
  const focusCleanup = React.useRef(null);
  const returnPreviewFocus = React.useRef(false);
  const [busy, setBusy] = React.useState(false);
  const generation = React.useRef(0);
  const html = String(result && result.accessibleHtml || '');
  React.useLayoutEffect(() => {
    // Cleanup remembers ownership before React replaces the iframe document.
    // Only a surviving instance consumes this flag; document replacement uses a new key.
    const restorePreviewFocus = returnPreviewFocus.current;
    returnPreviewFocus.current = false;
    if (restorePreviewFocus && inspectButton.current && (document.activeElement === document.body || document.activeElement === frame.current)) inspectButton.current.focus();
    generation.current += 1; operation.current += 1;
    setBusy(false);
    setFrameReady(false);
    setModel(api && api.normalizeSourceModel(result && result.sourceStructure));
    setReviewActionState((api && typeof api.createReviewActionState === 'function')
      ? api.createReviewActionState(result && result.preservationReviewDecisions)
      : { decisions: {}, undoStack: [] });
    setEditingCorrectKey(''); setCorrectionDraft(''); setActionFeedback('');
    setSelected(''); setMessage(''); setExpanded(false);
    return () => {
      returnPreviewFocus.current = !!(frame.current && document.activeElement === frame.current);
      generation.current += 1; operation.current += 1;
      if (focusCleanup.current) focusCleanup.current();
    };
  }, [html]);
  const previewCspContent = "default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data:;";
  const previewCspMeta = '<meta http-equiv="Content-Security-Policy" content="' + previewCspContent + '">';
  const previewHtml = React.useMemo(() => {
    if (!expanded || !html) return '';
    try {
      if (typeof DOMParser === 'function') {
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        if (parsed && parsed.documentElement) {
          Array.from(parsed.querySelectorAll('meta[http-equiv]')).forEach(el => {
            if (/^\s*refresh\s*$/i.test(el.getAttribute('http-equiv') || '')) el.remove();
          });
          let head = parsed.head;
          if (!head) {
            head = parsed.createElement('head');
            parsed.documentElement.insertBefore(head, parsed.documentElement.firstChild);
          }
          const meta = parsed.createElement('meta');
          meta.setAttribute('http-equiv', 'Content-Security-Policy');
          meta.setAttribute('content', previewCspContent);
          head.insertBefore(meta, head.firstChild);
          return '<!DOCTYPE html>\n' + parsed.documentElement.outerHTML;
        }
      }
    } catch (_) {}
    const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '');
    const strippedHtml = withoutComments.replace(/<meta\b[^>]*http-equiv\s*=\s*(?:"\s*refresh\s*"|'\s*refresh\s*'|refresh\b)[^>]*>/gi, '');
    return /<head\b[^>]*>/i.test(strippedHtml)
      ? strippedHtml.replace(/<head\b[^>]*>/i, match => match + previewCspMeta)
      : previewCspMeta + strippedHtml;
  }, [expanded, html]);
  if (!api || !result || !html) return null;
  const evidence = api.evidence(result);
  const items = api.reviewItems(result, result.preservationAcknowledgments, reviewActionState.decisions);
  const pending = items.filter(item => !item.reviewed).length;
  const queueSummary = typeof api.summarizeReviewQueue === 'function'
    ? api.summarizeReviewQueue(items, reviewActionState.decisions, result.preservationAcknowledgments)
    : { total: items.length, pending, resolved: items.length - pending, acknowledged: items.length - pending, keepSource: 0, corrected: 0, specialist: 0, byTier: { 1: 0, 2: 0, 3: 0 }, pendingByTier: { 1: 0, 2: 0, 3: 0 } };
  const applyItemDecision = (item, action, note) => {
    if (!api || typeof api.applyReviewAction !== 'function') return;
    const outcome = api.applyReviewAction(reviewActionState, item.key, action, { note, impactTier: item.impactTier });
    if (!outcome.ok) {
      setActionFeedback(outcome.error || 'Could not record review action.');
      return;
    }
    setReviewActionState(outcome.state);
    if (action === 'correct') {
      setEditingCorrectKey('');
      setCorrectionDraft('');
      setActionFeedback('Saved correction note.');
    } else if (action === 'keep-source') {
      setEditingCorrectKey('');
      setActionFeedback('Marked to keep source wording.');
    } else if (action === 'specialist') {
      setEditingCorrectKey('');
      setActionFeedback('Marked for accessibility specialist review.');
    }
    if (typeof onReviewDecisionsChange === 'function') {
      try { onReviewDecisionsChange(outcome.state.decisions); } catch (_) {}
    }
  };
  const undoLastDecision = () => {
    if (!api || typeof api.undoReviewAction !== 'function') return;
    const outcome = api.undoReviewAction(reviewActionState);
    if (!outcome.ok) return;
    setReviewActionState(outcome.state);
    setActionFeedback('Undid last review action.');
    if (typeof onReviewDecisionsChange === 'function') {
      try { onReviewDecisionsChange(outcome.state.decisions); } catch (_) {}
    }
  };
  const tierBadgeStyle = tier => tier === 1
    ? { background: '#fee2e2', borderColor: '#f87171', color: '#991b1b' }
    : tier === 2
      ? { background: '#fef3c7', borderColor: '#fbbf24', color: '#92400e' }
      : { background: '#f1f5f9', borderColor: '#cbd5e1', color: '#334155' };
  const decisionBadgeLabel = decision => !decision ? ''
    : decision.action === 'keep-source' ? 'Keep source'
    : decision.action === 'correct' ? 'Corrected'
    : decision.action === 'specialist' ? 'Marked for specialist'
    : '';
  const openStructure = async (preferredLabel) => {
    const token = captureToken(), run = generation.current, request = ++operation.current;
    const current = () => run === generation.current && request === operation.current;
    setBusy(true);
    try {
      let next = model;
      if (!next) {
        setMessage('Preparing document references…');
        next = await api.createSourceModel(html);
        if (!current()) return;
        if (!next) { setMessage('Document references are unavailable in this browser.'); return; }
        if (!commitMetadata(token, prev => ({ ...prev, sourceStructure: next }))) { setMessage('The document changed. Open its references again.'); return; }
        setModel(next);
      }
      setExpanded(true);
      if (typeof preferredLabel === 'string' && preferredLabel.trim() && Array.isArray(next.references) && next.references.length) {
        const needle = preferredLabel.trim().toLowerCase();
        const match = next.references.find((r) => String(r.label || '').toLowerCase().includes(needle) || needle.includes(String(r.label || '').toLowerCase()));
        if (match) {
          setSelected(match.id);
          setMessage('Matched "' + match.label + '". Choose Locate in preview to jump there.');
          return;
        }
      }
      setMessage('Choose a table, cell, or image to inspect.');
    } catch (_) {
      if (current()) setMessage('Document references could not be prepared. Try again.');
    } finally { if (current()) setBusy(false); }
  };
  const cancelNavigation = () => {
    operation.current += 1; setBusy(false);
    if (focusCleanup.current) focusCleanup.current();
  };
  const focusReference = async event => {
    const run = generation.current, request = ++operation.current, preview = frame.current;
    const trigger = event.currentTarget;
    const activeAtClick = typeof document !== 'undefined' ? document.activeElement : null;
    const current = () => run === generation.current && request === operation.current && preview === frame.current;
    setBusy(true); setMessage('Locating the selected element…');
    try {
      const doc = preview && preview.contentDocument;
      if (!doc || (!frameReady && doc.readyState && doc.readyState !== 'complete')) {
        setMessage('The preview is still loading. Try locating the element again in a moment.');
        return;
      }
      const found = await api.resolveSourceReference(doc, model, selected);
      if (!current()) return;
      if (!doc || preview.contentDocument !== doc) { setMessage('The preview changed. Try locating the element again.'); return; }
      if (found.reason === 'reference-inventory-truncated') { setMessage('This reference index is incomplete. Inspect the document manually.'); return; }
      if (found.status !== 'matched' || !found.node || !found.node.isConnected || found.node.ownerDocument !== doc) {
        setMessage(found.status === 'ambiguous' ? 'This reference has multiple possible matches. Inspect the document manually.' : 'This reference cannot be matched safely to the current document. Inspect the document manually.');
        return;
      }
      // A delayed hash calculation must not steal focus after the reviewer moves elsewhere
      // (allow macOS Safari/Firefox mouse clicks where clicking a button leaves focus on activeAtClick).
      if (document.activeElement !== trigger && document.activeElement !== activeAtClick) { setMessage('The element is ready. Choose Locate in preview to move focus.'); return; }
      if (focusCleanup.current) focusCleanup.current();
      const node = found.node, previous = node.getAttribute('tabindex');
      const styles = ['outline', 'outline-offset'].map(name => [name, node.style.getPropertyValue(name), node.style.getPropertyPriority(name)]);
      const restore = () => {
        node.removeEventListener('blur', restore);
        if (previous === null) node.removeAttribute('tabindex'); else node.setAttribute('tabindex', previous);
        styles.forEach(([name, value, priority]) => { if (value) node.style.setProperty(name, value, priority); else node.style.removeProperty(name); });
        if (focusCleanup.current === restore) focusCleanup.current = null;
      };
      focusCleanup.current = restore;
      node.setAttribute('tabindex', '-1');
      node.style.setProperty('outline', '3px solid #1d4ed8', 'important');
      node.style.setProperty('outline-offset', '2px', 'important');
      node.addEventListener('blur', restore, { once: true });
      node.scrollIntoView({ block: 'center' }); node.focus();
      if (doc.activeElement !== node) { restore(); setMessage('The element was located, but could not receive keyboard focus.'); return; }
      setMessage('Located ' + found.reference.label + '.');
    } catch (_) {
      if (current()) setMessage('The reference could not be located. Try again.');
    } finally { if (current()) setBusy(false); }
  };
  const actionBtnClass = 'min-h-11 rounded border px-3 py-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1';
  return <section aria-label="Preservation review" className="mt-3 rounded-lg border p-3" style={{ background: 'var(--pw-soft, #fffbeb)', borderColor: 'var(--pw-line, #fcd34d)', color: 'var(--pw-ink, #0f172a)' }}>
    <h3 className="text-sm font-bold">Preservation review</h3>
    <p className="text-xs mt-1">{evidence.candidateRejectionCount ? `${evidence.candidateRejectionCount} suggestions were rejected to protect the document. ${pending} recorded items need acknowledgment.` : 'Inspect stable references for tables, cells, and images.'} Acknowledging an item does not resolve accessibility findings or change verification.</p>
    {items.length > 0 && <details className="mt-2"><summary className="min-h-11 inline-flex items-center cursor-pointer text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded">Review rejected suggestions ({items.length})</summary>
      <div data-review-impact-summary className="mt-2 flex flex-wrap gap-2 text-[11px]" style={{ color: 'var(--pw-muted, #475569)' }}>
        <span className="font-semibold" style={{ color: 'var(--pw-ink, #0f172a)' }}>Ordered by learner impact:</span>
        <span>Tier 1 (High): {queueSummary.byTier[1]}</span>
        <span>Tier 2 (Structure): {queueSummary.byTier[2]}</span>
        <span>Tier 3 (Cosmetic): {queueSummary.byTier[3]}</span>
        <span>·</span>
        <span>Pending: {queueSummary.pending}</span>
        <span>Keep source: {queueSummary.keepSource}</span>
        <span>Corrected: {queueSummary.corrected}</span>
        <span>Specialist: {queueSummary.specialist}</span>
      </div>
      <ol className="mt-2 space-y-2">{items.map(item => <li key={item.key} data-impact-tier={item.impactTier} className="rounded border p-2 text-xs" style={{ background: 'var(--pw-bg, #ffffff)', borderColor: 'var(--pw-line, #fde68a)', color: 'var(--pw-ink, #0f172a)' }}>
        <div className="flex flex-wrap items-center gap-1.5 mb-1">
          <span className="inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold" style={tierBadgeStyle(item.impactTier)}>{item.impactShortLabel || ('Tier ' + item.impactTier)}</span>
          {item.decision && <span data-review-decision-badge={item.key} className="inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold" style={{ background: '#ecfdf5', borderColor: '#34d399', color: '#065f46' }}>{decisionBadgeLabel(item.decision)}</span>}
        </div>
        <p>{item.description}</p>{item.locationLabel && <p className="mt-1" style={{ color: 'var(--pw-muted, #475569)' }}>{item.locationLabel} <button type="button" className="ml-1 underline font-semibold text-indigo-700 hover:text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded" onClick={() => { if (!busy) openStructure(item.locationLabel); }}>Inspect location</button></p>}<p className="mt-1" style={{ color: 'var(--pw-muted, #475569)' }}>{item.pass ? `Pass ${item.pass} · ` : ''}{item.chunkId === 'all' ? 'Whole document' : `Section ${item.chunkId}`} · {item.phase}</p>
        {item.decision && item.decision.note && <p data-review-decision-note={item.key} className="mt-1 font-medium">{item.decision.action === 'correct' ? 'Correction: ' : 'Note: '}{item.decision.note}</p>}
        <div className="flex flex-wrap gap-2 mt-2">
          <button type="button" className={actionBtnClass} aria-pressed={item.reviewed} onClick={() => {
            const token = captureToken();
            commitMetadata(token, prev => { const acknowledgments = { ...(prev.preservationAcknowledgments || {}) }; if (acknowledgments[item.key]) delete acknowledgments[item.key]; else acknowledgments[item.key] = Date.now(); return { ...prev, preservationAcknowledgments: acknowledgments }; });
          }}>{item.reviewed ? 'Acknowledged — undo' : 'Acknowledge'}</button>
          <button type="button" className={actionBtnClass} onClick={() => onWorkbench(`Review accessibility issues in ${item.chunkId === 'all' ? 'the document' : 'section ' + item.chunkId}. A previous suggestion was rejected: ${item.description} ${item.locationLabel || ""}${item.decision && item.decision.action === 'correct' && item.decision.note ? ' Requested correction: ' + item.decision.note + '.' : ''} Preserve the source wording, table values, and image identity.`)}>Prepare Workbench review</button>
          <button type="button" data-review-decision-action="keep-source" className={actionBtnClass} aria-pressed={!!(item.decision && item.decision.action === 'keep-source')} onClick={() => applyItemDecision(item, 'keep-source', '')}>Keep source</button>
          <button type="button" data-review-decision-action="correct" className={actionBtnClass} aria-pressed={editingCorrectKey === item.key || !!(item.decision && item.decision.action === 'correct')} onClick={() => {
            if (editingCorrectKey === item.key) { setEditingCorrectKey(''); setCorrectionDraft(''); setActionFeedback(''); return; }
            setEditingCorrectKey(item.key);
            setCorrectionDraft((item.decision && item.decision.action === 'correct' && item.decision.note) || '');
            setActionFeedback('');
          }}>Correct</button>
          <button type="button" data-review-decision-action="specialist" className={actionBtnClass} aria-pressed={!!(item.decision && item.decision.action === 'specialist')} onClick={() => applyItemDecision(item, 'specialist', '')}>Mark for specialist</button>
        </div>
        {editingCorrectKey === item.key && <div className="mt-2 flex flex-wrap items-end gap-2 rounded border p-2" style={{ borderColor: 'var(--pw-line, #cbd5e1)', background: 'var(--pw-soft, #f8fafc)' }}>
          <label className="flex-1 min-w-[180px] text-xs font-semibold">Correction value or note
            <input type="text" value={correctionDraft} onChange={event => setCorrectionDraft(event.target.value)} placeholder="Enter corrected value or note (e.g. -5 °C)" className="mt-1 block w-full min-h-11 rounded border px-2 py-1 text-xs font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" style={{ background: 'var(--pw-bg, #ffffff)', color: 'var(--pw-ink, #0f172a)', borderColor: 'var(--pw-line, #cbd5e1)' }} />
          </label>
          <button type="button" data-review-decision-action="save-correction" className={actionBtnClass} onClick={() => applyItemDecision(item, 'correct', correctionDraft)}>Save correction</button>
          <button type="button" className={actionBtnClass} onClick={() => { setEditingCorrectKey(''); setCorrectionDraft(''); setActionFeedback(''); }}>Cancel</button>
        </div>}
      </li>)}</ol>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" data-review-decision-action="undo" className={actionBtnClass} disabled={!reviewActionState.undoStack.length} onClick={undoLastDecision}>Undo{reviewActionState.undoStack.length ? ` (${reviewActionState.undoStack.length})` : ''}</button>
        {actionFeedback && <p data-review-action-feedback aria-live="polite" className="text-xs font-medium">{actionFeedback}</p>}
      </div>
    </details>}
    {evidence.candidateRejectionCount > items.length && <p className="text-xs mt-2">Showing {items.length} of {evidence.candidateRejectionCount} rejection records. Additional details were not retained.</p>}
    <button ref={inspectButton} type="button" aria-expanded={expanded} aria-controls="allo-preservation-preview-panel" aria-disabled={busy} className={'mt-2 ' + actionBtnClass} onClick={() => { if (!busy) openStructure(); }}>Inspect document references</button>
    <p role="status" className="text-xs mt-1">{message}</p>
    {expanded && model && <div id="allo-preservation-preview-panel" className="mt-2">
      <p className="text-xs mb-2">References describe the document when this index was created. Rejection locations describe the input for that attempt; they are not automatically matched to this preview. Changed or ambiguous elements cannot be located automatically.</p>
      <label className="text-xs">Document element <select value={selected} onChange={event => { cancelNavigation(); setSelected(event.target.value); setMessage(''); }} className="min-h-11 border rounded max-w-full px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" style={{ background: 'var(--pw-bg, #ffffff)', color: 'var(--pw-ink, #0f172a)', borderColor: 'var(--pw-line, #cbd5e1)' }}>
        <option value="">Choose an element</option>{model.references.map(ref => <option key={ref.id} value={ref.id}>{ref.label}</option>)}
      </select></label>
      <button type="button" className={'ml-2 ' + actionBtnClass} disabled={!selected || model.truncated} aria-disabled={busy || !selected || model.truncated} onClick={event => { if (!busy) focusReference(event); }}>Locate in preview</button>
      <button type="button" className={'ml-2 ' + actionBtnClass} onClick={() => { cancelNavigation(); setFrameReady(false); setExpanded(false); setMessage('Reference preview closed.'); if (inspectButton.current) inspectButton.current.focus(); }}>Close reference preview</button>
      {model.truncated && <p className="text-xs">This reference index is incomplete. Automatic location is unavailable; inspect the preview manually.</p>}
      {!model.references.length && <p className="text-xs">No tables, cells, or images were found.</p>}
      <iframe ref={frame} title="Document preservation review preview" sandbox="allow-same-origin" srcDoc={previewHtml} onLoad={() => setFrameReady(true)} className="mt-2 w-full h-80 border bg-white" />
    </div>}
  </section>;
};
