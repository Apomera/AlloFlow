var _alloF2TFn = null;
function _alloF2T(key, english, params) {
  var fn = typeof _alloF2TFn === 'function'
    ? _alloF2TFn
    : (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var value = '';
  try { value = fn ? fn(key, params) : ''; } catch (_) { value = ''; }
  var out = (typeof value === 'string' && value && value !== key) ? value : english;
  if (params && typeof params === 'object') {
    return String(out).replace(/\{([^{}]+)\}/g, function (m, k) { return params[k] !== undefined && params[k] !== null ? String(params[k]) : m; });
  }
  return out;
}

/*
 * AlloFlow Walkthrough Copilot - Leadership Hub panel.
 *
 * Formative walkthrough and coaching support. Never assigns a rating, never
 * calculates a summative score, never makes an employment recommendation.
 * See CLAUDE_WALKTHROUGH_COPILOT_HANDOFF.md.
 *
 * This panel owns no rules. Every decision about what may be shown, approved,
 * or copied is asked of window.AlloModules.WalkthroughCopilot, the same core
 * the unit tests exercise, so the interface and the tests cannot drift apart.
 *
 * The built module bundles the core, the framework fixtures, and the practice
 * scenarios, so the panel can assume all three are on window by the time it
 * renders.
 */

/* global React */

const WCOP_ADVISORY_QUESTIONS = [
  'Which AI provider may process observation notes, and under what data agreement.',
  'Whether a walkthrough counts as one of the evidence collections in your evaluation system. If it does, this is not formative-only, whatever it is called.',
  'How long anything typed here is retained, where, and who can see it.'
];

const WCOP_STEPS = [
  ['Capture', 'Read the notes, then lock them so nothing can quietly rewrite them.'],
  ['Review', 'Work through each suggestion. Nothing moves forward until you decide on it.'],
  ['Read', 'See the feedback the way the teacher will read it.'],
  ['Copy', 'Paste it into the form your school already uses. Nothing is sent or saved.']
];

const WCOP_STAGES = [
  { id: 'capture', get n() { return _alloF2T("walkthrough_copilot.ui.step_1", "Step 1"); }, get label() { return _alloF2T("walkthrough_copilot.ui.capture_notes", "Capture notes"); } },
  { id: 'analyze', get n() { return _alloF2T("walkthrough_copilot.ui.step_2", "Step 2"); }, get label() { return _alloF2T("walkthrough_copilot.ui.your_call_on_each_suggestion", "Your call on each suggestion"); } },
  { id: 'feedback', get n() { return _alloF2T("walkthrough_copilot.ui.step_3", "Step 3"); }, get label() { return _alloF2T("walkthrough_copilot.ui.read_the_feedback", "Read the feedback"); } },
  { id: 'copy', get n() { return _alloF2T("walkthrough_copilot.ui.step_4", "Step 4"); }, get label() { return _alloF2T("walkthrough_copilot.ui.copy_to_your_form", "Copy to your form"); } }
];

const WCOP_STORE_KEY = 'allo_wcop_delivery_v1';
const WCOP_TOKEN_KEY = 'allo_wcop_delivery_token_v1';

const WCOP_TIERS = [
  {
    key: 'practice',
    get name() { return _alloF2T("walkthrough_copilot.ui.practice_on_this_device", "Practice, on this device"); },
    get cost() { return _alloF2T("walkthrough_copilot.ui.nothing_to_set_up", "Nothing to set up"); },
    get body() { return _alloF2T("walkthrough_copilot.ui.invented_scenarios_no_ai_contacted_nothing", "Invented scenarios, no AI contacted, nothing saved. This is what you are in now, and what to use for training or a staff meeting."); }
  },
  {
    key: 'deliver',
    get name() { return _alloF2T("walkthrough_copilot.ui.deliver_to_your_teachers", "Deliver to your teachers"); },
    get cost() { return _alloF2T("walkthrough_copilot.ui.you_deploy_a_script_about_three", "You deploy a script, about three minutes"); },
    get body() { return _alloF2T("walkthrough_copilot.ui.a_small_script_in_your_own", "A small script in your own Google account saves each finished note to your Drive and shares it with one named teacher. Your district permits it rather than administering it."); }
  },
  {
    key: 'district',
    get name() { return _alloF2T("walkthrough_copilot.ui.district_system_of_record", "District system of record"); },
    get cost() { return _alloF2T("walkthrough_copilot.ui.your_district_deploys_and_runs_it", "Your district deploys and runs it"); },
    get body() { return _alloF2T("walkthrough_copilot.ui.verified_identity_evaluator_assignments_teac", "Verified identity, evaluator assignments, teacher acknowledgment and a tamper-evident audit trail. A separate portal your district opens, not something this panel can switch on."); }
  }
];

function wcopCore() {
  return (window.AlloModules && window.AlloModules.WalkthroughCopilot) || null;
}
function wcopScriptSource() {
  return (window.AlloModules && window.AlloModules.WalkthroughScriptSource) || null;
}

// Apps Script answers exactly one request shape. A JSON content type triggers a
// CORS preflight it cannot respond to, so the body goes as text/plain.
function wcopPost(url, body) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : null;
  const opts = {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  };
  if (ctrl) opts.signal = ctrl.signal;
  return window.fetch(url, opts).then((response) => {
    if (!response || !response.ok) throw new Error('HTTP ' + (response ? response.status : 'error'));
    return response.json();
  }).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function wcopSafeJsonParse(raw, maxLen) {
  if (typeof raw !== 'string') return null;
  if (maxLen && raw.length > maxLen) return null;
  try {
    return JSON.parse(raw, (key, val) => (key === '__proto__' || key === 'constructor' || key === 'prototype') ? undefined : val);
  } catch (_) {
    return null;
  }
}

function wcopIsBlockedKey(key) {
  return key === '__proto__' || key === 'constructor' || key === 'prototype';
}

function wcopOwn(obj, key) {
  return !!obj && typeof key === 'string' && !wcopIsBlockedKey(key) && Object.prototype.hasOwnProperty.call(obj, key);
}

function wcopLoadConnection() {
  try {
    const raw = window.localStorage.getItem(WCOP_STORE_KEY);
    if (!raw) {
      try { if (window.sessionStorage) window.sessionStorage.removeItem(WCOP_TOKEN_KEY); } catch (err) { /* sessionStorage unavailable */ }
      return { execUrl: '', token: '', owner: '' };
    }
    let token = '';
    try {
      token = window.sessionStorage ? (window.sessionStorage.getItem(WCOP_TOKEN_KEY) || '') : '';
    } catch (err) { token = ''; }
    const saved = wcopSafeJsonParse(raw, 65536);
    let execUrl = saved && typeof saved.execUrl === 'string' ? saved.execUrl : '';
    if (execUrl) {
      const coreMod = wcopCore();
      if (coreMod && typeof coreMod.validateExecUrl === 'function') {
        const checked = coreMod.validateExecUrl(execUrl);
        execUrl = checked && checked.ok ? checked.value : '';
      }
    }
    const owner = saved && typeof saved.owner === 'string' ? saved.owner : '';
    const legacyToken = saved && typeof saved.token === 'string' ? saved.token : '';
    if (!token && legacyToken) {
      token = legacyToken;
      try { if (window.sessionStorage) window.sessionStorage.setItem(WCOP_TOKEN_KEY, legacyToken); } catch (err) { /* sessionStorage unavailable */ }
    }
    if (saved && typeof saved === 'object' && Object.prototype.hasOwnProperty.call(saved, 'token')) {
      try {
        window.localStorage.setItem(WCOP_STORE_KEY, JSON.stringify({ execUrl, owner }));
      } catch (err) { /* private browsing */ }
    }
    return { execUrl, token, owner };
  } catch (err) {
    return { execUrl: '', token: '', owner: '' };
  }
}

function wcopSaveConnection(connection) {
  const safeConn = connection && typeof connection === 'object' ? connection : {};
  try {
    window.localStorage.setItem(WCOP_STORE_KEY, JSON.stringify({
      execUrl: safeConn.execUrl || '', owner: safeConn.owner || ''
    }));
  } catch (err) { /* private browsing: the connection just will not persist */ }
  try {
    if (window.sessionStorage) {
      if (safeConn.token) window.sessionStorage.setItem(WCOP_TOKEN_KEY, String(safeConn.token));
      else window.sessionStorage.removeItem(WCOP_TOKEN_KEY);
    }
  } catch (err) { /* sessionStorage unavailable */ }
}
function wcopFixtures() {
  return (window.AlloModules && window.AlloModules.WalkthroughCopilotFixtures) || null;
}
function wcopScenarios() {
  return (window.AlloModules && window.AlloModules.WalkthroughCopilotScenarios) || null;
}

let _wcopAnnounceTimer = 0;
function wcopAnnounce(message) {
  try {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const region = document.getElementById('allo-live-wcop');
    if (!region || !region.isConnected) return;
    if (_wcopAnnounceTimer) window.clearTimeout(_wcopAnnounceTimer);
    region.textContent = '';
    _wcopAnnounceTimer = window.setTimeout(() => {
      _wcopAnnounceTimer = 0;
      if (region.isConnected) region.textContent = message;
    }, 30);
  } catch (err) { /* announcing must never break the panel */ }
}

/* ------------------------------------------------------------------ *
 * Presentational pieces. Declared at module scope so their identity is
 * stable across renders.
 * ------------------------------------------------------------------ */

function WcopFlag(props) {
  const tone = props.tone || 'warn';
  const cls = tone === 'stop'
    ? 'bg-rose-50 text-rose-800 border-rose-200'
    : tone === 'go'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : 'bg-amber-50 text-amber-900 border-amber-200';
  const roleAttr = tone === 'stop' ? 'alert' : (tone === 'go' ? 'status' : undefined);
  const liveAttr = tone === 'stop' ? 'assertive' : (tone === 'go' ? 'polite' : undefined);
  return React.createElement('p', {
    className: 'text-sm border rounded px-3 py-2 mt-2 ' + cls,
    role: roleAttr,
    'aria-live': liveAttr
  }, props.children);
}

function WcopFrozenNotes(props) {
  return React.createElement('div', { className: 'rounded-lg border border-stone-300 bg-stone-50 p-3' },
    React.createElement('p', { className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mb-2' },
      _alloF2T("walkthrough_copilot.ui.source_notes_locked", "Source notes, locked")),
    React.createElement('pre', { className: 'whitespace-pre-wrap break-words text-[13px] leading-relaxed text-slate-800 m-0 font-mono' },
      props.notes),
    React.createElement('p', { className: 'text-xs text-slate-600 mt-2' },
      _alloF2T("walkthrough_copilot.ui.these_are_never_edited_by_this", "These are never edited by this tool."))
  );
}

function WcopSuggestion(props) {
  const s = props.suggestion;
  const core = props.core;
  const titleId = 'wcop-sugg-' + s.id;
  const border = s.decision === 'accepted'
    ? 'border-l-4 border-l-emerald-500'
    : s.decision === 'edited'
      ? 'border-l-4 border-l-amber-500'
      : '';
  const faded = s.decision === 'rejected' ? ' bg-slate-50 border-dashed border-slate-400' : '';

  const body = [];
  if (s.result === 'insufficient_evidence') {
    body.push(React.createElement('p', {
      key: 'h', id: titleId, className: 'text-xs uppercase tracking-wider font-bold text-teal-700 mb-1'
    }, _alloF2T("walkthrough_copilot.ui.not_established_by_these_notes", "Not established by these notes")));
    body.push(React.createElement('p', { key: 'n', className: 'text-sm text-slate-700' }, s.note));
  } else {
    body.push(React.createElement('p', {
      key: 'h', id: titleId, className: 'text-xs uppercase tracking-wider font-bold text-teal-700 mb-1'
    }, props.componentLabel));
    body.push(React.createElement('p', { key: 'l1', className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mt-2' }, _alloF2T("walkthrough_copilot.ui.what_was_observed", "What was observed")));
    body.push(React.createElement('p', { key: 'e', className: 'text-sm text-slate-800' }, s.objectiveEvidence));
    if (s.interpretation) {
      body.push(React.createElement('p', { key: 'l2', className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mt-2' }, _alloF2T("walkthrough_copilot.ui.what_it_might_mean", "What it might mean")));
      body.push(React.createElement('p', { key: 'i', className: 'text-sm text-slate-700 italic' }, s.interpretation));
    }
    body.push(React.createElement('p', { key: 'l3', className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mt-2' }, _alloF2T("walkthrough_copilot.ui.cited_from_the_notes", "Cited from the notes")));
    s.sourceSpans.forEach((span, i) => {
      body.push(React.createElement('blockquote', {
        key: 'q' + i,
        className: 'text-[13px] italic bg-stone-50 border-s-2 border-stone-300 px-2 py-1 my-1'
      }, span.text));
    });
  }

  s.warnings.forEach((flag, i) => {
    body.push(React.createElement(WcopFlag, { key: 'w' + i }, flag.message));
  });

  if (s.decision === 'edited' && s.approvedText) {
    body.push(React.createElement('p', { key: 'l4', className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mt-2' }, _alloF2T("walkthrough_copilot.ui.your_wording", "Your wording")));
    body.push(React.createElement('p', { key: 'a', className: 'text-sm text-slate-800' }, s.approvedText));
  }

  if (props.editing) {
    body.push(React.createElement('div', { key: 'edit', className: 'mt-3' },
      React.createElement('label', {
        className: 'block text-xs font-semibold mb-1', htmlFor: 'wcop-edit-' + s.id
      }, _alloF2T("walkthrough_copilot.ui.your_wording_for_this_feedback", "Your wording for this feedback")),
      React.createElement('textarea', {
        id: 'wcop-edit-' + s.id,
        className: 'w-full rounded border border-slate-300 p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
        rows: 3,
        value: props.editText,
        onChange: (e) => props.onEditText(e.target.value)
      }),
      React.createElement('button', {
        type: 'button',
        className: 'mt-2 min-h-11 px-3 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
        onClick: () => props.onDecide(s.id, 'edited', props.editText)
      }, _alloF2T("walkthrough_copilot.ui.save_and_approve_this_wording", "Save and approve this wording"))
    ));
  }

  const controls = React.createElement('div', { className: 'flex flex-wrap gap-2 mt-3' },
    React.createElement('button', {
      type: 'button', 'aria-pressed': s.decision === 'accepted', 'aria-describedby': titleId,
      className: 'min-h-11 min-w-11 px-3 py-2 rounded border text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
        + (s.decision === 'accepted' ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'border-slate-300 text-slate-700'),
      onClick: () => props.onDecide(s.id, 'accepted')
    }, _alloF2T("walkthrough_copilot.ui.keep", "Keep")),
    React.createElement('button', {
      type: 'button', 'aria-pressed': s.decision === 'edited', 'aria-describedby': titleId,
      className: 'min-h-11 min-w-11 px-3 py-2 rounded border text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
        + (s.decision === 'edited' ? 'bg-amber-50 border-amber-600 text-amber-900' : 'border-slate-300 text-slate-700'),
      onClick: () => props.onStartEdit(s)
    }, _alloF2T("walkthrough_copilot.ui.reword", "Reword")),
    React.createElement('button', {
      type: 'button', 'aria-pressed': s.decision === 'rejected', 'aria-describedby': titleId,
      className: 'min-h-11 min-w-11 px-3 py-2 rounded border text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
        + (s.decision === 'rejected' ? 'bg-rose-50 border-rose-600 text-rose-800' : 'border-slate-300 text-slate-700'),
      onClick: () => props.onDecide(s.id, 'rejected')
    }, _alloF2T("walkthrough_copilot.ui.throw_out", "Throw out"))
  );

  return React.createElement('div', {
    className: 'rounded-lg border border-slate-200 bg-white p-3 mb-3 ' + border + faded
  }, body, controls);
}

function WcopIntro(props) {
  return React.createElement('div', { className: 'rounded-lg border border-slate-200 border-l-4 border-l-teal-600 bg-white p-4 mb-4' },
    React.createElement('div', { className: 'flex items-start justify-between gap-3' },
      React.createElement('h3', { className: 'font-bold text-slate-800' }, _alloF2T("walkthrough_copilot.ui.what_this_does", "What this does")),
      React.createElement('button', {
        type: 'button', className: 'min-h-11 min-w-11 text-sm px-3 py-2 rounded border border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1', onClick: props.onHide
      }, _alloF2T("walkthrough_copilot.ui.hide_this", "Hide this"))
    ),
    React.createElement('p', { className: 'text-sm text-slate-700 mt-2' },
      (_alloF2T("walkthrough_copilot.ui.you_type_the_shorthand_you_already", "You type the shorthand you already write during a walkthrough. This organizes it into") + " ")
      + (_alloF2T("walkthrough_copilot.ui.evidence_based_feedback_under_your_framework", "evidence-based feedback under your framework, shows you the exact line of your notes behind") + " ")
      + (_alloF2T("walkthrough_copilot.ui.every_claim_and_lets_you_keep", "every claim, and lets you keep, reword, or throw out each one. You write and approve the") + " ")
      + _alloF2T("walkthrough_copilot.ui.feedback_it_never_rates_anyone", "feedback. It never rates anyone.")),
    React.createElement('p', { className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mt-3' }, _alloF2T("walkthrough_copilot.ui.four_steps", "Four steps")),
    React.createElement('ol', { className: 'list-decimal ms-5 text-sm text-slate-700' },
      WCOP_STEPS.map((step) => React.createElement('li', { key: step[0], className: 'mb-1' },
        React.createElement('strong', null, step[0] + '. '), step[1]))),
    React.createElement('p', { className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mt-3' },
      _alloF2T("walkthrough_copilot.ui.before_using_this_with_a_real", "Before using this with a real staff member")),
    React.createElement('p', { className: 'text-sm text-slate-700' },
      (_alloF2T("walkthrough_copilot.ui.everything_built_in_here_is_invented", "Everything built in here is invented practice material, so you can explore it freely. Using it") + " ")
      + _alloF2T("walkthrough_copilot.ui.on_a_real_observation_is_a", "on a real observation is a district decision, not a settings change. Get answers to:")),
    React.createElement('ul', { className: 'list-disc ms-5 text-sm text-slate-700' },
      WCOP_ADVISORY_QUESTIONS.map((q, i) => React.createElement('li', { key: i, className: 'mb-1' }, q))),
    React.createElement('p', { className: 'text-xs text-slate-600 mt-2' },
      (_alloF2T("walkthrough_copilot.ui.this_build_analyzes_the_practice_scenarios", "This build analyzes the practice scenarios only. Analyzing notes you write yourself needs an") + " ")
      + _alloF2T("walkthrough_copilot.ui.approved_ai_provider_which_is_a", "approved AI provider, which is a separate decision.")),
    React.createElement('p', { className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mt-3' },
      _alloF2T("walkthrough_copilot.ui.three_ways_this_gets_used", "Three ways this gets used")),
    React.createElement('div', { className: 'grid gap-2 sm:grid-cols-3' },
      WCOP_TIERS.map((tier) => React.createElement('div', {
        key: tier.key,
        className: 'rounded border p-2 '
          + (tier.key === 'practice' ? 'border-teal-600 bg-teal-50'
            : tier.key === 'deliver' && props.connected ? 'border-emerald-600 bg-emerald-50'
              : 'border-slate-200 bg-white')
      },
        React.createElement('h4', { className: 'text-sm font-bold' }, tier.name),
        React.createElement('p', { className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold' }, tier.cost),
        React.createElement('p', { className: 'text-xs text-slate-600 mt-1' }, tier.body),
        tier.key === 'deliver' && props.connected
          ? React.createElement('p', { className: 'text-xs text-emerald-800 font-semibold mt-1' },
            (_alloF2T("walkthrough_copilot.ui.connected_to", "Connected to") + " ") + (props.owner || _alloF2T("walkthrough_copilot.ui.your_google_account", "your Google account")) + '.')
          : null,
        tier.key === 'deliver' && !props.connected
          ? React.createElement('button', {
            type: 'button',
            className: 'mt-2 min-h-11 px-3 py-2 rounded border border-slate-300 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
            onClick: props.onSetup
          }, _alloF2T("walkthrough_copilot.ui.set_up_delivery", "Set up delivery"))
          : null)))
  );
}

function WcopAffirm(props) {
  const described = props.described;
  return React.createElement('div', null,
    React.createElement('h3', { className: 'font-bold text-slate-800 mb-1' }, _alloF2T("walkthrough_copilot.ui.use_this_for_a_real_observation", "Use this for a real observation")),
    React.createElement('p', { className: 'text-xs text-slate-600 mb-3' }, described.note),
    React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mb-3' },
      React.createElement('p', { className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold mb-1' },
        _alloF2T("walkthrough_copilot.ui.confirm_each_of_these", "Confirm each of these")),
      described.terms.map((term) => React.createElement('label', {
        key: term.key, className: 'flex gap-2.5 items-center min-h-11 py-1 text-sm cursor-pointer'
      },
        React.createElement('input', {
          type: 'checkbox',
          className: 'w-5 h-5 flex-none rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
          checked: !!props.checks[term.key],
          onChange: (e) => props.onCheck(term.key, e.target.checked)
        }),
        React.createElement('span', null, term.text))),
      React.createElement('label', { className: 'block text-xs font-semibold mt-3 mb-1', htmlFor: 'wcop-affirm-name' },
        _alloF2T("walkthrough_copilot.ui.your_name_recorded_with_the_affirmation", "Your name, recorded with the affirmation")),
      React.createElement('input', {
        id: 'wcop-affirm-name',
        type: 'text',
        className: 'w-full min-h-11 rounded border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
        value: props.name,
        onChange: (e) => props.onName(e.target.value)
      }),
      props.message ? React.createElement(WcopFlag, { tone: 'stop' }, props.message) : null,
      React.createElement('div', { className: 'flex flex-wrap gap-2 mt-3' },
        React.createElement('button', {
          type: 'button',
          className: 'min-h-11 px-4 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
          onClick: props.onAffirm
        }, _alloF2T("walkthrough_copilot.ui.affirm_and_continue", "Affirm and continue")),
        React.createElement('button', {
          type: 'button',
          className: 'min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
          onClick: props.onCancel
        }, _alloF2T("walkthrough_copilot.ui.stay_in_practice_mode", "Stay in practice mode")))),
    React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4' },
      React.createElement('h4', { className: 'font-semibold text-sm mb-1' }, _alloF2T("walkthrough_copilot.ui.what_this_does_and_does_not", "What this does and does not change")),
      React.createElement('p', { className: 'text-xs text-slate-600' },
        (_alloF2T("walkthrough_copilot.ui.it_removes_the_practice_watermark_and", "It removes the practice watermark and lets you work from your own notes. It changes nothing about") + " ")
        + (_alloF2T("walkthrough_copilot.ui.how_evidence_is_checked_it_is", "how evidence is checked. It is not remembered after this session, and it is not a substitute for") + " ")
        + _alloF2T("walkthrough_copilot.ui.your_district_actually_having_approved_anyth", "your district actually having approved anything.")))
  );
}

function WcopManualEntry(props) {
  return React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-3 mb-3' },
    React.createElement('h4', { className: 'font-semibold text-sm mb-1' }, _alloF2T("walkthrough_copilot.ui.add_evidence", "Add evidence")),
    React.createElement('p', { className: 'text-xs text-slate-600 mb-2' },
      (_alloF2T("walkthrough_copilot.ui.pick_the_component_quote_the_line", "Pick the component, quote the line of your notes it rests on, then say what you observed.") + " ")
      + _alloF2T("walkthrough_copilot.ui.keep_any_conclusion_in_the_separate", "Keep any conclusion in the separate interpretation field.")),
    React.createElement('label', { className: 'block text-xs font-semibold mb-1', htmlFor: 'wcop-manual-component' },
      _alloF2T("walkthrough_copilot.ui.component", "Component")),
    React.createElement('select', {
      id: 'wcop-manual-component',
      className: 'w-full min-h-11 rounded border border-slate-300 px-3 py-2 text-sm mb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
      value: props.entry.componentId,
      onChange: (e) => props.onField('componentId', e.target.value)
    },
      React.createElement('option', { value: '' }, _alloF2T("walkthrough_copilot.ui.choose_a_component", "Choose a component")),
      props.components.map((component) => React.createElement('option', { key: component.id, value: component.id },
        component.id + ' ' + component.label))),
    [
      ['quote', 'Quote from your notes', 'Paste the exact line this rests on'],
      ['evidence', 'What you observed', 'Describe only what happened'],
      ['interpretation', 'What it might mean (optional)', 'Your reading of it, kept separate']
    ].map((spec) => React.createElement('div', { key: spec[0], className: 'mb-2' },
      React.createElement('label', { className: 'block text-xs font-semibold mb-1', htmlFor: 'wcop-manual-' + spec[0] },
        spec[1]),
      React.createElement('textarea', {
        id: 'wcop-manual-' + spec[0],
        className: 'w-full rounded border border-slate-300 p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
        rows: 2,
        placeholder: spec[2],
        value: props.entry[spec[0]],
        onChange: (e) => props.onField(spec[0], e.target.value)
      }))),
    props.message ? React.createElement(WcopFlag, { tone: 'stop' }, props.message) : null,
    React.createElement('button', {
      type: 'button',
      className: 'min-h-11 px-3 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
      onClick: props.onAdd
    }, _alloF2T("walkthrough_copilot.ui.add_this_evidence", "Add this evidence"))
  );
}

function WcopSetup(props) {
  const source = wcopScriptSource();
  if (!source) {
    return React.createElement('div', { className: 'p-1' },
      React.createElement(WcopFlag, { tone: 'stop' },
        _alloF2T("walkthrough_copilot.ui.the_script_could_not_be_loaded", "The script could not be loaded, so the copy button is unavailable. Close and reopen this tool.")),
      React.createElement('button', {
        type: 'button', className: 'mt-2 min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1', onClick: props.onBack
      }, _alloF2T("walkthrough_copilot.ui.back", "Back")));
  }
  return React.createElement('div', null,
    React.createElement('h3', { className: 'font-bold text-slate-800 mb-1' }, _alloF2T("walkthrough_copilot.ui.set_up_delivery_to_your_teachers", "Set up delivery to your teachers")),
    React.createElement('p', { className: 'text-xs text-slate-600 mb-3' },
      (_alloF2T("walkthrough_copilot.ui.this_runs_in_your_own_google", "This runs in your own Google account. Finished notes are saved to your Drive and shared with one") + " ")
      + _alloF2T("walkthrough_copilot.ui.named_teacher_at_a_time_nothing", "named teacher at a time. Nothing goes to an AlloFlow server, and there is no AlloFlow database.")),

    React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mb-3' },
      React.createElement('h4', { className: 'font-semibold text-sm mb-1' }, _alloF2T("walkthrough_copilot.ui.deploy_the_script", "Deploy the script")),
      React.createElement('ol', { className: 'list-decimal ms-5 text-sm text-slate-700' },
        source.steps.map((step) => React.createElement('li', { key: step.n, className: 'mb-1' }, step.text))),
      React.createElement('div', { className: 'flex flex-wrap gap-2 items-center mt-2' },
        React.createElement('button', {
          type: 'button',
          className: 'min-h-11 px-3 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
          onClick: () => props.onCopyScript(source.source)
        }, _alloF2T("walkthrough_copilot.ui.copy_script_code", "Copy script code")),
        React.createElement('button', {
          type: 'button',
          className: 'min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
          onClick: () => props.onCopyScript(source.manifest, 'Manifest')
        }, _alloF2T("walkthrough_copilot.ui.copy_manifest", "Copy manifest")),
        React.createElement('span', { className: 'text-xs text-slate-600' },
          source.source.length + (" " + _alloF2T("walkthrough_copilot.ui.characters_the_script_ships_inside_this", "characters. The script ships inside this tool, so this works offline."))))),

    React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mb-3' },
      React.createElement('h4', { className: 'font-semibold text-sm mb-1' }, _alloF2T("walkthrough_copilot.ui.connect_it", "Connect it")),
      React.createElement('label', { className: 'block text-xs font-semibold mb-1', htmlFor: 'wcop-exec-url' },
        _alloF2T("walkthrough_copilot.ui.web_app_url_ends_in_exec", "Web app URL (ends in /exec)")),
      React.createElement('input', {
        id: 'wcop-exec-url',
        type: 'text',
        className: 'w-full min-h-11 rounded border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
        placeholder: 'https://script.google.com/macros/s/.../exec',
        value: props.execUrl,
        onChange: (e) => props.onExecUrl(e.target.value)
      }),
      React.createElement('label', { className: 'block text-xs font-semibold mt-2 mb-1', htmlFor: 'wcop-owner-token' }, _alloF2T("walkthrough_copilot.ui.owner_token", "Owner token")),
      React.createElement('input', {
        id: 'wcop-owner-token', type: 'password', autoComplete: 'current-password', spellCheck: false,
        className: 'w-full min-h-11 rounded border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
        value: props.token || '', onChange: (e) => props.onToken(e.target.value)
      }),
      React.createElement('p', { className: 'text-xs text-slate-600 mt-1' },
        _alloF2T("walkthrough_copilot.ui.run_setupwalkthroughowner_in_the_apps_script", "Run setupWalkthroughOwner in the Apps Script editor as the deploying owner, then copy wr_admin_token from Project Settings > Script properties. Existing tokens still work.")),
      React.createElement('div', { className: 'flex flex-wrap gap-2 mt-2' },
        React.createElement('button', {
          type: 'button',
          disabled: props.busy,
          onClick: props.onConnect,
          className: 'min-h-11 px-3 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ' + (props.busy ? 'opacity-50' : '')
        }, props.connected ? _alloF2T("walkthrough_copilot.ui.reconnect", "Reconnect") : _alloF2T("walkthrough_copilot.ui.connect", "Connect")),
        props.connected ? React.createElement('button', {
          type: 'button',
          className: 'min-h-11 px-3 py-2 rounded border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
            + (props.armForget ? 'border-rose-600 bg-rose-50 text-rose-800 font-semibold' : 'border-slate-300'),
          onClick: props.onForget
        }, props.armForget ? _alloF2T("walkthrough_copilot.ui.confirm_forget_connection", "Confirm forget connection") : _alloF2T("walkthrough_copilot.ui.forget_this_connection", "Forget this connection")) : null),
      props.message ? React.createElement(WcopFlag, { tone: props.tone }, props.message) : null,
      props.selfTest ? React.createElement('p', { className: 'text-xs text-slate-600 mt-2' },
        (_alloF2T("walkthrough_copilot.ui.owner", "Owner:") + " ") + (props.selfTest.owner || 'unknown')
        + (" " + _alloF2T("walkthrough_copilot.ui.folder", "| folder:") + " ") + (props.selfTest.folderName || _alloF2T("walkthrough_copilot.ui.not_created_yet", "not created yet"))
        + (" " + _alloF2T("walkthrough_copilot.ui.email_quota_available", "| email quota available:") + " ") + (props.selfTest.canSendMail ? 'yes' : 'no')) : null),

    React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mb-3' },
      React.createElement('h4', { className: 'font-semibold text-sm mb-1' }, _alloF2T("walkthrough_copilot.ui.before_you_use_this_on_a", "Before you use this on a real staff member")),
      React.createElement('p', { className: 'text-xs text-slate-600' },
        (_alloF2T("walkthrough_copilot.ui.this_stores_feedback_you_wrote_and", "This stores feedback you wrote and approved. It does not rate anyone and it is not an evaluation") + " ")
        + _alloF2T("walkthrough_copilot.ui.system_of_record_using_it_on", "system of record. Using it on real staff is a district decision. Get answers to:")),
      React.createElement('ul', { className: 'list-disc ms-5 text-sm text-slate-700 mt-1' },
        WCOP_ADVISORY_QUESTIONS.map((q, i) => React.createElement('li', { key: i, className: 'mb-1' }, q)))),

    React.createElement('button', {
      type: 'button', className: 'min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1', onClick: props.onBack
    }, _alloF2T("walkthrough_copilot.ui.back_to_the_tool", "Back to the tool"))
  );
}

/* ------------------------------------------------------------------ *
 * The panel
 * ------------------------------------------------------------------ */

function _wcopWrapT(rawT) {
  return (k, fb, params) => {
    const p = (fb && typeof fb === 'object') ? fb : params;
    const fallback = typeof fb === 'string' ? fb : undefined;
    if (typeof rawT === 'function') {
      try {
        const v = p !== undefined ? rawT(k, p) : rawT(k);
        if (typeof v === 'string' && v.trim() && v !== k) return v;
      } catch (_) {}
    }
    let out = fallback !== undefined ? fallback : k;
    if (p && typeof p === 'object') {
      Object.keys(p).forEach((name) => { out = out.split('{' + name + '}').join(String(p[name])); });
    }
    return out;
  };
}

function _ensureWcopA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-wcop-a11y-css')) return;
  const st = document.createElement('style');
  st.id = 'allo-wcop-a11y-css';
  const SC = '[data-walkthrough-copilot="true"]';
  const RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
  const DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
  const HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
  const on = (ps, suf) => ps.map((p) => `${p} ${SC}${suf}`).join(', ');
  st.textContent = [
    '[data-walkthrough-copilot="true"] :where(button, a, input, select, textarea, summary, label) { touch-action: manipulation; }',
    '[data-walkthrough-copilot="true"] :where(button, a, input, select, textarea, summary, [tabindex]):focus-visible { outline: 2px solid #0f766e !important; outline-offset: 2px !important; }',
    '.theme-contrast [data-walkthrough-copilot="true"] :focus-visible, [data-walkthrough-copilot="true"][data-reading-theme="highContrast"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '[data-walkthrough-copilot="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) { background: var(--allo-rt-bg, #fafaf9) !important; color: var(--allo-rt-fg, #0f172a) !important; border: 1px solid var(--allo-rt-border, #cbd5e1) !important; }',
    '[data-walkthrough-copilot="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(.sticky, .bg-white, .bg-stone-50, .bg-slate-50, .bg-teal-50, .bg-amber-50, .bg-emerald-50, .bg-rose-50) { background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }',
    '[data-walkthrough-copilot="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(h2, h3, h4, p, span, label, summary, strong, li, pre):not(.bg-teal-700):not(.bg-teal-700 *):not(.bg-emerald-700):not(.bg-emerald-700 *) { color: var(--allo-rt-fg, #0f172a) !important; }',
    '[data-walkthrough-copilot="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(input, select, textarea) { background: var(--allo-rt-bg, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
    '@media (forced-colors: active) {',
    '  [data-walkthrough-copilot="true"] { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; }',
    '  [data-walkthrough-copilot="true"] :where(button, input, select, textarea) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }',
    '  [data-walkthrough-copilot="true"] :where(button, a, input, select, textarea, summary, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  [data-walkthrough-copilot="true"], [data-walkthrough-copilot="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }',
    '}',
    '@media print { [data-walkthrough-copilot-backdrop="true"], [data-walkthrough-copilot="true"] { display: none !important; } }',
    '@media screen {',
    `${RT} ${SC}, ${RT} ${SC} :where(div, section, article, aside, header, footer, details, li):is(.sticky, [class*="bg-"], [style*="background"]):not([class*="bg-teal-7"]):not([class*="bg-emerald-7"]) { background: var(--allo-rt-surface, #faf5eb) !important; background-color: var(--allo-rt-surface, #faf5eb) !important; background-image: none !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }`,
    `${RT} ${SC} :where(h1, h2, h3, h4, p, span, label, summary, strong, li, pre, small, div):not(.text-white):not(.bg-teal-700 *):not(.bg-emerald-700 *) { color: var(--allo-rt-fg, #1f2937) !important; }`,
    `${RT} ${SC} :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea) { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }`,
    `${RT} ${SC} button:not([class*="bg-teal-7"]):not([class*="bg-emerald-7"]):not([class*="bg-slate-9"]) { background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }`,
    `${RT} ${SC} button:is([class*="bg-teal-7"], [class*="bg-emerald-7"], [class*="bg-slate-9"]) { background: #0f766e !important; color: #ffffff !important; border-color: #115e59 !important; }`,
    `${on(DARK, '')} { background: #0f172a !important; background-color: #0f172a !important; color: #f1f5f9 !important; border-color: #334155 !important; color-scheme: dark; }`,
    `${on(DARK, ' :where(div, section, article, aside, header, footer, details, li):is(.sticky, [class*="bg-"], [style*="background"]):not([class*="bg-teal-7"]):not([class*="bg-emerald-7"])')} { background: #1e293b !important; background-color: #1e293b !important; background-image: none !important; color: #f1f5f9 !important; border-color: #475569 !important; }`,
    `${on(DARK, ' :where(h1, h2, h3, h4, p, span, label, summary, strong, li, pre, small, div):not(.text-white)')} { color: #f1f5f9 !important; }`,
    `${on(DARK, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea)')} { background: #020617 !important; color: #f8fafc !important; border-color: #64748b !important; }`,
    `${on(DARK, ' button:not([class*="bg-teal-7"]):not([class*="bg-emerald-7"])')} { background: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }`,
    `${on(DARK, ' button:is([class*="bg-teal-7"], [class*="bg-emerald-7"])')} { background: #0f766e !important; color: #ffffff !important; border-color: #2dd4bf !important; }`,
    `${on(HC, '')}, ${on(HC, ' :where(div, section, article, aside, header, footer, details, li):is(.sticky, [class*="bg-"], [style*="background"])')} { background: #000000 !important; background-color: #000000 !important; background-image: none !important; color: #ffffff !important; border-color: #ffff00 !important; color-scheme: dark; }`,
    `${on(HC, ' :where(h1, h2, h3, h4, p, span, label, summary, strong, li, pre, small, div)')} { color: #ffffff !important; }`,
    `${on(HC, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea)')} { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }`,
    `${on(HC, ' button')} { background: #000000 !important; background-image: none !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }`,
    `${on(HC, ' button *')} { color: #ffff00 !important; }`,
    `${on(HC, ' :focus-visible')} { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }`,
    `${on(DARK, ' button:is(:disabled,[aria-disabled="true"])')} { background-color: #1e293b !important; color: #cbd5e1 !important; border: 2px dashed #64748b !important; opacity: 1 !important; cursor: not-allowed !important; }`,
    `${on(HC, ' button:is(:disabled,[aria-disabled="true"])')}, ${on(HC, ' button:is(:disabled,[aria-disabled="true"]):hover')} { background-color: #000000 !important; background-image: none !important; color: #e2e8f0 !important; border: 2px dashed #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }`,
    '}',
  ].join('\n');
  document.head.appendChild(st);
}
_ensureWcopA11yCss();

function WalkthroughCopilotPanel(props) { if (typeof props?.t === "function") _alloF2TFn = props.t;
  const t = _wcopWrapT(props && props.t);
  const core = wcopCore();
  const fixtures = wcopFixtures();
  const scenarioLib = wcopScenarios();
  const isClosed = !!(props && props.isOpen === false);
  const hasModalShell = !isClosed && typeof (props && props.onClose) === 'function';

  const [stage, setStage] = React.useState('capture');
  const [scenario, setScenario] = React.useState(null);
  const [notes, setNotes] = React.useState('');
  const [draft, setDraft] = React.useState(null);
  const [introOpen, setIntroOpen] = React.useState(true);
  const [editingId, setEditingId] = React.useState(null);
  const [editText, setEditText] = React.useState('');
  const [comparison, setComparison] = React.useState(null);
  const [problem, setProblem] = React.useState('');
  const [connection, setConnection] = React.useState(wcopLoadConnection);
  const [setupState, setSetupState] = React.useState({ busy: false, message: '', tone: 'warn', selfTest: null });
  const [sendTo, setSendTo] = React.useState('');
  const [sendResult, setSendResult] = React.useState(null);
  // Session-only. Never persisted: a principal who affirmed in September
  // should be asked again in March.
  const [approval, setApproval] = React.useState(null);
  const [affirmChecks, setAffirmChecks] = React.useState({});
  const [affirmName, setAffirmName] = React.useState('');
  const [affirmMessage, setAffirmMessage] = React.useState('');
  const [manual, setManual] = React.useState({ componentId: '', quote: '', evidence: '', interpretation: '' });
  const [manualMessage, setManualMessage] = React.useState('');
  const [realNotes, setRealNotes] = React.useState('');
  const [armForget, setArmForget] = React.useState(false);
  const [armClearReal, setArmClearReal] = React.useState(false);
  const [copiedMap, setCopiedMap] = React.useState({});

  const dialogRef = React.useRef(null);
  const backdropDownRef = React.useRef(false);
  const mountedRef = React.useRef(true);
  const connEpochRef = React.useRef(0);
  const deliveringRef = React.useRef(false);
  const closeRef = React.useRef(props && props.onClose);
  closeRef.current = props && props.onClose;

  const wcopBionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
  let wcopBionicOn = false;
  try { wcopBionicOn = !!wcopBionicHookRef.current(); } catch (_) { wcopBionicOn = false; }
  const bt = (s) => (wcopBionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try {
      if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
        return (window.__alloReadingSettings.get() || {}).readingTheme || 'default';
      }
    } catch (_) {}
    return 'default';
  });
  const [rsReady, setRsReady] = React.useState(() => {
    try {
      return typeof window !== 'undefined' && (
        (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
        !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
      );
    } catch (_) { return false; }
  });
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const speakingRef = React.useRef(false);
  const isWcopGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const stopWcopSpeech = React.useCallback(() => {
    speakingRef.current = false;
    if (mountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }, []);
  const stopWcopSpeechRef = React.useRef(stopWcopSpeech);
  stopWcopSpeechRef.current = stopWcopSpeech;
  const handleWcopClose = () => {
    stopWcopSpeech();
    if (typeof closeRef.current === 'function') closeRef.current();
  };
  React.useEffect(() => {
    _ensureWcopA11yCss();
    mountedRef.current = true;
    const syncRs = () => {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
        }
        const avail = typeof window !== 'undefined' && (
          (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
          !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
        );
        setRsReady(avail);
      } catch (_) {}
    };
    const onMute = () => { if (isWcopGlobalMuted()) stopWcopSpeech(); };
    const onSpeechState = (ev) => {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (mountedRef.current) setIsSpeaking(false);
      }
    };
    syncRs();
    if (typeof window !== 'undefined') {
      window.addEventListener('alloflow:reading-settings-changed', syncRs);
      window.addEventListener('alloflow:module-registry-changed', syncRs);
      window.addEventListener('alloflow-mute-changed', onMute);
      window.addEventListener('allo-speech-state', onSpeechState);
    }
    return () => {
      mountedRef.current = false;
      connEpochRef.current += 1;
      if (typeof window !== 'undefined') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      stopWcopSpeech();
    };
  }, [stopWcopSpeech]);
  const openWcopReadingSettings = (event) => {
    const opts = { opener: event && event.currentTarget ? event.currentTarget : null, container: dialogRef.current, t: props && props.t };
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') { window.__alloOpenReadingSettings(opts); return; }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') { window.AlloModules.UIFontLibrary.openReadingSettings(opts); }
    } catch (_) {}
  };
  const toggleWcopSpeech = () => {
    if (speakingRef.current || isSpeaking) { stopWcopSpeech(); return; }
    if (isWcopGlobalMuted()) return;
    // STRICT FERPA/PRIVACY BOUNDARY: Speak ONLY static guidance — never read observation notes, teacher emails, Drive URLs, tokens, or suggestions.
    const stageHelp = stage === 'capture'
      ? _alloF2T("walkthrough_copilot.ui.speech_capture", "Step 1: Capture. Practice with a fictional scenario or enter your own shorthand observation notes.")
      : stage === 'analyze'
        ? _alloF2T("walkthrough_copilot.ui.speech_analyze", "Step 2: Analyze. Review each evidence-anchored coaching suggestion and accept, edit, or reject it.")
        : stage === 'feedback'
          ? _alloF2T("walkthrough_copilot.ui.speech_feedback", "Step 3: Feedback. Review your approved coaching feedback and disclosure statement.")
          : _alloF2T("walkthrough_copilot.ui.speech_copy", "Step 4: Copy or share. Copy your coaching feedback or save it to your own Google Drive.");
    const text = [
      _alloF2T("walkthrough_copilot.ui.walkthrough_copilot", "Walkthrough Copilot") + '.',
      stageHelp,
      _alloF2T("walkthrough_copilot.ui.formative_walkthrough_and_coaching_support_t", "Formative walkthrough and coaching support. This tool never assigns a rating, calculates a") + ' ' + _alloF2T("walkthrough_copilot.ui.summative_score_or_makes_an_employment", "summative score, or makes an employment recommendation."),
    ].filter(Boolean).join(' ').trim();
    if (!text) return;
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const p = window.AlloSpeechPlayer.speak(text, {
          onEnd: () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); },
          onError: () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); },
        });
        if (p && typeof p.then === 'function') {
          p.then(() => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); }).catch(() => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); });
        }
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.onend = () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); };
        u.onerror = () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (mountedRef.current) setIsSpeaking(false);
  };
  const canOpenWcopReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));

  const componentLabels = React.useMemo(() => {
    const map = Object.create(null);
    if (!fixtures || !fixtures.PORTLAND_FRAMEWORK) return map;
    fixtures.PORTLAND_FRAMEWORK.components.forEach((c) => {
      if (c && typeof c.id === 'string' && !wcopIsBlockedKey(c.id)) map[c.id] = c.id + ' ' + c.label;
    });
    return map;
  }, [fixtures]);

  React.useEffect(() => {
    if (!hasModalShell) return undefined;
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement && typeof document !== 'undefined') {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        isolated.push({ sibling, hadInert: sibling.hasAttribute('inert'), ariaHidden: sibling.getAttribute('aria-hidden') });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const scrollLock = typeof window !== 'undefined' ? (window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' })) : null;
    const body = typeof document !== 'undefined' ? document.body : null;
    let scrollLocked = false;
    if (body && scrollLock) {
      scrollLocked = true;
      if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; body.style.overflow = 'hidden'; }
    }
    const getFocusable = () => Array.from(dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'
    )).filter((el) => {
      if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = el.closest('details:not([open])');
      if (closedDetails) {
        const summary = closedDetails.querySelector(':scope > summary');
        if (!summary || (el !== summary && !summary.contains(el))) return false;
      }
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        try {
          for (let cur = el; cur && cur !== dialog.parentElement; cur = cur.parentElement) {
            const s = window.getComputedStyle(cur);
            if (s && (s.display === 'none' || s.visibility === 'hidden')) return false;
            if (cur === dialog) break;
          }
        } catch (_) {}
      }
      return true;
    });
    const initialTarget = getFocusable()[0] || dialog;
    if (initialTarget && typeof initialTarget.focus === 'function') {
      try { initialTarget.focus(); } catch (_) {}
    }
    const onKeyDown = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!isTopTrap()) return;
      if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229) return;
      if (event.key === 'Escape') {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault();
        event.stopPropagation();
        if (dialog.querySelector('[data-wcop-listen="true"][data-wcop-speaking="true"]')) {
          if (typeof stopWcopSpeechRef.current === 'function') stopWcopSpeechRef.current();
          return;
        }
        const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
          return;
        }
        if (typeof stopWcopSpeechRef.current === 'function') stopWcopSpeechRef.current();
        if (typeof closeRef.current === 'function') closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        try { dialog.focus(); } catch (_) {}
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement)) {
        event.preventDefault();
        try { (event.shiftKey ? last : first).focus(); } catch (_) {}
        return;
      }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        try { last.focus(); } catch (_) {}
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        try { first.focus(); } catch (_) {}
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (scrollLocked && body && scrollLock) {
        scrollLock.count = Math.max(0, scrollLock.count - 1);
        if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
      }
      isolated.forEach(({ sibling, hadInert, ariaHidden }) => {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try { sibling.inert = false; } catch (_) {}
          try { sibling.removeAttribute('inert'); } catch (_) {}
        }
        if (ariaHidden == null) { try { sibling.removeAttribute('aria-hidden'); } catch (_) {} }
        else if (ariaHidden !== 'true') { try { sibling.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      const wasTopTrap = trapStack[trapStack.length - 1] === trap;
      const idx = trapStack.lastIndexOf(trap);
      if (idx >= 0) trapStack.splice(idx, 1);
      if (
        wasTopTrap
        && previousFocus
        && previousFocus !== document.body
        && previousFocus !== document.documentElement
        && previousFocus.isConnected
        && typeof previousFocus.focus === 'function'
      ) {
        try { previousFocus.focus(); } catch (_) {}
      }
    };
  }, [hasModalShell]);

  if (isClosed) return null;

  if (!core || !fixtures || !scenarioLib) {
    const errPanel = React.createElement('div', { className: 'p-4 text-sm text-rose-800', role: 'alert' },
      _alloF2T("walkthrough_copilot.ui.the_walkthrough_copilot_modules_did_not", "The Walkthrough Copilot modules did not finish loading. Close and reopen this tool."));
    if (!hasModalShell) return errPanel;
    return React.createElement('div', {
      className: 'fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 p-4',
      role: 'presentation',
      onMouseDown: (e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; backdropDownRef.current = e.target === e.currentTarget; },
      onClick: (e) => {
        if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
        const startedOnBackdrop = backdropDownRef.current;
        backdropDownRef.current = false;
        if (startedOnBackdrop && e.target === e.currentTarget) handleWcopClose();
      }
    }, React.createElement('div', {
      ref: dialogRef,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'wcop-dialog-title',
      'data-walkthrough-copilot': 'true',
      'data-help-key': 'wcop_panel',
      'data-reading-theme': readingTheme && readingTheme !== 'default' ? readingTheme : undefined,
      tabIndex: -1,
      className: 'allo-docsuite relative w-full max-w-lg rounded-2xl bg-stone-50 p-4 shadow-2xl border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600'
    },
      React.createElement('div', { className: 'flex items-center justify-between gap-3 mb-2' },
        React.createElement('h2', { id: 'wcop-dialog-title', className: 'text-base font-bold text-slate-900' }, _alloF2T("walkthrough_copilot.ui.walkthrough_copilot", "Walkthrough Copilot")),
        React.createElement('button', {
          type: 'button',
          'aria-label': t('walkthrough_copilot.close', 'Close Walkthrough Copilot'),
          className: 'min-h-11 min-w-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
          onClick: () => { if (typeof closeRef.current === 'function') closeRef.current(); }
        }, _alloF2T("walkthrough_copilot.ui.close", "Close"))
      ),
      errPanel
    ));
  }

  const edited = !!scenario && notes !== scenario.notes;

  function pickScenario(id) {
    const next = scenarioLib.getScenario(id);
    setScenario(next);
    setNotes(next.notes);
    setDraft(null);
    setComparison(null);
    setProblem('');
    wcopAnnounce((_alloF2T("walkthrough_copilot.ui.scenario_selected", "Scenario selected:") + " ") + next.title + _alloF2T("walkthrough_copilot.ui.notes_loaded", ". Notes loaded."));
  }

  function lockAndAnalyze() {
    if (!scenario) return;
    const created = core.createDraft({
      framework: fixtures.PORTLAND_FRAMEWORK,
      sourceNotes: notes,
      collectionType: 'practice'
    });
    if (!created.ok) { setProblem(created.errors?.[0]?.message || 'Could not create draft.'); return; }
    const analyzed = core.validateSuggestions(created.value, scenario.candidates);
    if (!analyzed.ok) { setProblem(analyzed.errors?.[0]?.message || 'Could not validate suggestions.'); return; }
    setProblem('');
    setDraft(analyzed.value);
    setCopiedMap({});
    setStage('analyze');
    wcopAnnounce((_alloF2T("walkthrough_copilot.ui.notes_locked", "Notes locked.") + " ") + analyzed.value.suggestions.length + (" " + _alloF2T("walkthrough_copilot.ui.suggestions_to_review", "suggestions to review.")));
  }

  function decide(id, decision, text) {
    const report = core.decideSuggestion(draft, id, decision, text);
    if (!report.ok) { setProblem(report.errors?.[0]?.message || 'Could not record decision.'); return; }
    setProblem('');
    setDraft(report.value);
    setEditingId(null);
    const remaining = report.value.suggestions.filter((s) => s.decision === 'pending').length;
    wcopAnnounce((_alloF2T("walkthrough_copilot.ui.marked", "Marked") + " ") + decision + '. '
      + (remaining === 0 ? _alloF2T("walkthrough_copilot.ui.all_suggestions_decided", "All suggestions decided.") : remaining + (" " + _alloF2T("walkthrough_copilot.ui.still_to_decide", "still to decide."))));
  }

  function startEdit(suggestion) {
    setEditingId(suggestion.id);
    setEditText(suggestion.approvedText
      || (suggestion.result === 'insufficient_evidence' ? suggestion.note : suggestion.objectiveEvidence));
    wcopAnnounce(_alloF2T("walkthrough_copilot.ui.editing_the_cited_excerpt_does_not", "Editing. The cited excerpt does not change when you reword the feedback."));
  }

  function setDisclosureText(value) {
    if (!draft) return;
    const next = wcopSafeJsonParse(JSON.stringify(draft));
    if (!next || !next.disclosure) return;
    next.disclosure.text = value;
    setDraft(next);
  }

  function toggleFormative() {
    if (!draft) return;
    const next = wcopSafeJsonParse(JSON.stringify(draft));
    if (!next || !next.disclosure) return;
    next.disclosure.includeFormativeSentence = !next.disclosure.includeFormativeSentence;
    setDraft(next);
  }

  function compare() {
    const report = core.compareToReference(scenario, draft);
    if (!report.ok) { setProblem(report.errors?.[0]?.message || 'Could not compare to reference.'); return; }
    setProblem('');
    setComparison(report.value);
    wcopAnnounce((_alloF2T("walkthrough_copilot.ui.comparison_ready", "Comparison ready.") + " ") + report.value.agreements.length + (" " + _alloF2T("walkthrough_copilot.ui.agreements", "agreements,") + " ")
      + report.value.divergences.length + (" " + _alloF2T("walkthrough_copilot.ui.differences_to_talk_about", "differences to talk about.")));
  }

  function copyText(text, what) {
    const onCopied = () => {
      if (mountedRef.current && what && !wcopIsBlockedKey(what)) setCopiedMap((prev) => Object.assign({}, prev, { [what]: true }));
      wcopAnnounce(what + (" " + _alloF2T("walkthrough_copilot.ui.copied", "copied.")));
    };
    const onFail = () => wcopAnnounce(_alloF2T("walkthrough_copilot.ui.could_not_copy_select_the_text", "Could not copy. Select the text and copy manually."));
    const tryExecFallback = () => {
      let ta = null;
      try {
        if (typeof document === 'undefined' || !document.body) { onFail(); return; }
        ta = document.createElement('textarea');
        ta.value = text;
        ta.readOnly = true;
        ta.setAttribute('aria-hidden', 'true');
        ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        const ok = !!document.execCommand('copy');
        if (ok) onCopied(); else onFail();
      } catch (_) { onFail(); }
      finally { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); }
    };
    try {
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
        Promise.resolve(window.alloCopyText(text)).then((ok) => {
          if (ok) { onCopied(); return; }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(onCopied, tryExecFallback);
          } else { tryExecFallback(); }
        }, tryExecFallback);
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onCopied, tryExecFallback);
        return;
      }
    } catch (err) { /* fall through */ }
    tryExecFallback();
  }

  const connected = !!connection.execUrl && !!connection.token && connection.verified !== false;

  function deliveryClient(nextToken) {
    return core.createDelivery({
      execUrl: connection.execUrl,
      token: typeof nextToken === 'string' ? nextToken : connection.token,
      post: wcopPost
    });
  }

  function runSelfTest(token) {
    const built = deliveryClient(token);
    if (!built.ok) return;
    const reqEpoch = ++connEpochRef.current;
    built.value.selfTest().then((result) => {
      if (!mountedRef.current || connEpochRef.current !== reqEpoch) return;
      setSetupState(result.ok
        ? { busy: false, message: 'Self-test passed.', tone: 'go', selfTest: result.value }
        : { busy: false, message: result.errors[0].message, tone: 'stop', selfTest: null });
    }, () => {
      if (!mountedRef.current || connEpochRef.current !== reqEpoch) return;
      setSetupState({ busy: false, message: 'The self-test could not reach the script.', tone: 'stop', selfTest: null });
    });
  }

  function connect() {
    setArmForget(false);
    const check = core.validateExecUrl(connection.execUrl);
    if (!check.ok) {
      setSetupState({ busy: false, message: check.errors[0].message, tone: 'stop', selfTest: null });
      return;
    }
    const token = String(connection.token || '').trim();
    if (!token) {
      setSetupState({ busy: false, message: 'Paste the owner token from Apps Script Project Settings > Script properties.', tone: 'stop', selfTest: null });
      return;
    }
    const reqEpoch = ++connEpochRef.current;
    setSetupState({ busy: true, message: 'Connecting...', tone: 'warn', selfTest: null });
    const built = core.createDelivery({ execUrl: check.value, token, post: wcopPost });
    if (!built.ok) {
      setSetupState({ busy: false, message: built.errors[0].message, tone: 'stop', selfTest: null });
      return;
    }
    built.value.selfTest().then((result) => {
      if (!mountedRef.current || connEpochRef.current !== reqEpoch) return;
      if (!result.ok) {
        setSetupState({ busy: false, message: result.errors[0].message, tone: 'stop', selfTest: null });
        return;
      }
      const next = { execUrl: check.value, token, owner: result.value.owner || '' };
      setConnection(next);
      wcopSaveConnection(next);
      setSetupState({ busy: false, message: 'Connected to ' + (next.owner || 'your Google account') + '.', tone: 'go', selfTest: result.value });
      wcopAnnounce(_alloF2T("walkthrough_copilot.ui.connected", "Connected."));
    }, (err) => {
      if (!mountedRef.current || connEpochRef.current !== reqEpoch) return;
      setSetupState({
        busy: false,
        message: 'Could not reach the script. Check the URL, and that the deployment is set to "Anyone". ('
          + ((err && err.message) || 'network error') + ')',
        tone: 'stop',
        selfTest: null
      });
    });
  }

  function forget() {
    if (!armForget) {
      setArmForget(true);
      wcopAnnounce(_alloF2T("walkthrough_copilot.ui.click_forget_this_connection_again_to", "Click Forget this connection again to confirm."));
      return;
    }
    setArmForget(false);
    connEpochRef.current += 1;
    try { window.localStorage.removeItem(WCOP_STORE_KEY); } catch (err) { /* nothing to clear */ }
    try { if (window.sessionStorage) window.sessionStorage.removeItem(WCOP_TOKEN_KEY); } catch (err) { /* nothing to clear */ }
    setConnection({ execUrl: '', token: '', owner: '' });
    setSetupState({ busy: false, message: '', tone: 'warn', selfTest: null });
    wcopAnnounce(_alloF2T("walkthrough_copilot.ui.connection_forgotten_on_this_device_the", "Connection forgotten on this device. The script and your Drive files are untouched."));
  }

  function deliver() {
    if (deliveringRef.current || !draft) return;
    const built = deliveryClient();
    if (!built.ok) { setSendResult({ ok: false, message: built.errors[0].message }); return; }
    deliveringRef.current = true;
    const reqEpoch = connEpochRef.current;
    setSetupState((current) => Object.assign({}, current, { busy: true }));
    built.value.deliver(draft, fixtures.SAMPLE_FIELD_MAP, {
      teacherEmail: sendTo,
      allowedDomain: setupState.selfTest && setupState.selfTest.allowedDomain
    }).then((result) => {
      deliveringRef.current = false;
      if (!mountedRef.current || connEpochRef.current !== reqEpoch) return;
      setSetupState((current) => Object.assign({}, current, { busy: false }));
      const message = result.ok
        ? 'Saved and shared with ' + result.value.sharedWith
          + (result.value.notified ? '. A notification was sent.' : '. The notification could not be sent, so tell them directly.')
        : result.errors[0].message;
      setSendResult({ ok: result.ok, message: message });
      wcopAnnounce(message);
    }, (err) => {
      deliveringRef.current = false;
      if (!mountedRef.current || connEpochRef.current !== reqEpoch) return;
      setSetupState((current) => Object.assign({}, current, { busy: false }));
      setSendResult({ ok: false, message: 'Could not reach the script. Nothing was saved. (' + ((err && err.message) || 'network error') + ')' });
    });
  }

  function affirmApproval() {
    const described = core.describeApproval();
    const missing = described.terms.filter((term) => !affirmChecks[term.key]);
    const named = affirmName.trim();
    if (missing.length || !named) {
      setAffirmMessage(
        missing.length && !named ? 'Confirm each statement and enter your name.'
          : missing.length ? 'Confirm each statement. These are claims about your district, not settings.'
            : 'Enter your name so the affirmation records who made it.'
      );
      return;
    }
    const affirmed = { affirmedBy: named };
    described.terms.forEach((term) => { affirmed[term.key] = true; });
    setApproval(affirmed);
    setAffirmMessage('');
    setScenario(null);
    setNotes('');
    setRealNotes('');
    setDraft(null);
    setComparison(null);
    setStage('capture');
    wcopAnnounce((_alloF2T("walkthrough_copilot.ui.real_observation_mode_affirmed_by", "Real observation mode. Affirmed by") + " ") + named + (" " + _alloF2T("walkthrough_copilot.ui.for_this_session", "for this session.")));
  }

  function lockRealNotes() {
    const created = core.createDraft({
      framework: fixtures.PORTLAND_FRAMEWORK,
      sourceNotes: realNotes,
      mode: 'approved',
      approval: approval,
      collectionType: 'walkthrough'
    });
    if (!created.ok) { setProblem(created.errors[0].message); return; }
    setProblem('');
    setDraft(created.value);
    setCopiedMap({});
    setStage('analyze');
    wcopAnnounce(_alloF2T("walkthrough_copilot.ui.notes_locked_add_the_evidence_you", "Notes locked. Add the evidence you observed."));
  }

  function addManual() {
    const report = core.addManualSuggestion(draft, {
      componentId: manual.componentId,
      quote: manual.quote,
      objectiveEvidence: manual.evidence,
      interpretation: manual.interpretation
    });
    if (!report.ok) {
      setManualMessage(report.errors[0].message);
      wcopAnnounce(report.errors[0].message);
      return;
    }
    setDraft(report.value);
    setManual({ componentId: '', quote: '', evidence: '', interpretation: '' });
    setManualMessage('');
    wcopAnnounce((_alloF2T("walkthrough_copilot.ui.evidence_added", "Evidence added.") + " ") + report.value.suggestions.length + (" " + _alloF2T("walkthrough_copilot.ui.recorded_so_far", "recorded so far.")));
  }

  function clearAll() {
    if (draft && draft.mode === 'approved' && !armClearReal) {
      setArmClearReal(true);
      wcopAnnounce(_alloF2T("walkthrough_copilot.ui.click_clear_and_start_over_again", "Click Clear and start over again to clear this observation and teacher email."));
      return;
    }
    setArmClearReal(false);
    connEpochRef.current += 1;
    deliveringRef.current = false;
    core.clearDraft(draft);
    setDraft(null);
    setScenario(null);
    setNotes('');
    setRealNotes('');
    setSendTo('');
    setSendResult(null);
    setManual({ componentId: '', quote: '', evidence: '', interpretation: '' });
    setManualMessage('');
    setEditingId(null);
    setEditText('');
    setProblem('');
    setComparison(null);
    setCopiedMap({});
    setStage('capture');
    wcopAnnounce(_alloF2T("walkthrough_copilot.ui.cleared_nothing_was_kept", "Cleared. Nothing was kept."));
  }

  const readiness = draft ? core.exportReadiness(draft) : null;

  function stageReachable(id) {
    if (id === 'capture') return true;
    if (!draft) return false;
    if (id === 'analyze') return true;
    const decided = draft.suggestions.length > 0 && draft.suggestions.every((s) => s.decision !== 'pending');
    if (id === 'feedback') return decided;
    if (id === 'copy') return !!readiness && readiness.ok;
    return false;
  }

  const liveMode = draft ? draft.mode === 'approved' : !!approval;
  const affirmedBy = (draft && draft.approval && draft.approval.affirmedBy)
    || (approval && approval.affirmedBy) || 'you';

  const banner = React.createElement('div', {
    className: 'flex flex-wrap gap-x-4 gap-y-1 items-center rounded border px-3 py-2 text-sm font-semibold mb-3 '
      + (liveMode ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-violet-300 bg-violet-50 text-violet-800')
  },
    React.createElement('span', null, liveMode ? _alloF2T("walkthrough_copilot.ui.real_observation", "Real observation") : _alloF2T("walkthrough_copilot.ui.practice_mode", "Practice mode")),
    React.createElement('span', { className: 'opacity-60 font-normal', 'aria-hidden': 'true' }, '|'),
    React.createElement('span', { className: 'font-normal' },
      liveMode
        ? (_alloF2T("walkthrough_copilot.ui.affirmed_by", "Affirmed by") + " ") + affirmedBy + (" " + _alloF2T("walkthrough_copilot.ui.for_this_session_only", "for this session only."))
        : _alloF2T("walkthrough_copilot.ui.synthetic_practice_only_nothing_here_is", "Synthetic practice only. Nothing here is a record of a real observation.")),
    React.createElement('span', { className: 'opacity-60 font-normal', 'aria-hidden': 'true' }, '|'),
    React.createElement('span', { className: 'font-normal' }, _alloF2T("walkthrough_copilot.ui.nothing_is_saved_closing_discards_everything", "Nothing is saved. Closing discards everything."))
  );

  const nav = React.createElement('ol', { className: 'flex flex-wrap gap-2 mb-4 list-none p-0' },
    WCOP_STAGES.map((s) => React.createElement('li', { key: s.id, className: 'flex-1 min-w-[9rem]' },
      React.createElement('button', {
        type: 'button',
        disabled: !stageReachable(s.id) && stage !== s.id,
        'aria-current': stage === s.id ? 'step' : undefined,
        onClick: () => setStage(s.id),
        className: 'w-full min-h-11 text-start rounded border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
          + (stage === s.id ? 'border-teal-600 text-slate-800 bg-white' : 'border-slate-200 text-slate-600 bg-white')
          + (!stageReachable(s.id) && stage !== s.id ? ' opacity-50 cursor-not-allowed' : '')
      },
        React.createElement('span', { className: 'block text-xs uppercase tracking-wider opacity-75' }, s.n),
        React.createElement('span', null, s.label))
    ))
  );

  let bodyNode = null;

  if (stage === 'setup') {
    bodyNode = React.createElement(WcopSetup, {
      execUrl: connection.execUrl,
      connected: connected,
      token: connection.token,
      busy: setupState.busy,
      message: setupState.message,
      tone: setupState.tone,
      selfTest: setupState.selfTest,
      onExecUrl: (value) => setConnection((current) => Object.assign({}, current, { execUrl: value, verified: false })),
      onToken: (value) => setConnection((current) => Object.assign({}, current, { token: value, verified: false })),
      onConnect: connect,
      onForget: forget,
      armForget: armForget,
      onCopyScript: (text, label) => copyText(text, label || 'Script code'),
      onBack: () => setStage('capture')
    });
  } else if (stage === 'affirm') {
    bodyNode = React.createElement(WcopAffirm, {
      described: core.describeApproval(),
      checks: affirmChecks,
      name: affirmName,
      message: affirmMessage,
      onCheck: (key, value) => { if (!wcopIsBlockedKey(key)) setAffirmChecks((current) => Object.assign({}, current, { [key]: value })); },
      onName: setAffirmName,
      onAffirm: affirmApproval,
      onCancel: () => { setAffirmMessage(''); setStage('capture'); }
    });
  } else if (stage === 'capture' && approval) {
    bodyNode = React.createElement('div', null,
      React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mb-3' },
        React.createElement('h3', { className: 'font-bold text-slate-800 mb-1' }, _alloF2T("walkthrough_copilot.ui.your_observation_notes", "Your observation notes")),
        React.createElement('p', { className: 'text-xs text-slate-600 mb-2' },
          (_alloF2T("walkthrough_copilot.ui.type_the_shorthand_you_wrote_during", "Type the shorthand you wrote during the visit. Locking it keeps your original wording exactly as") + " ")
          + _alloF2T("walkthrough_copilot.ui.written_and_every_claim_you_record", "written, and every claim you record afterwards has to quote a line from it.")),
        React.createElement('textarea', {
          className: 'w-full rounded border border-slate-300 p-2 font-mono text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
          rows: 10,
          'aria-label': t('walkthrough_copilot.observation_notes', 'Observation notes'),
          value: realNotes,
          onChange: (e) => setRealNotes(e.target.value)
        }),
        React.createElement('p', {
          'data-wcop-notes-meta': 'real',
          className: 'mt-1 text-xs text-slate-600 tabular-nums'
        }, (realNotes.trim() ? realNotes.trim().split(/\r?\n/).filter((l) => l.trim()).length : 0) + (" " + _alloF2T("walkthrough_copilot.ui.lines", "lines ·") + " ") + (realNotes.trim() ? realNotes.trim().split(/\s+/).length : 0) + ' words'),
        React.createElement('div', { className: 'flex flex-wrap gap-2 mt-3' },
          React.createElement('button', {
            type: 'button',
            disabled: !realNotes.trim(),
            onClick: lockRealNotes,
            className: 'min-h-11 px-4 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
              + (!realNotes.trim() ? 'opacity-50 cursor-not-allowed' : '')
          }, _alloF2T("walkthrough_copilot.ui.lock_these_notes", "Lock these notes")),
          React.createElement('button', {
            type: 'button',
            className: 'min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
            onClick: () => {
              setApproval(null);
              setRealNotes('');
              setDraft(null);
              wcopAnnounce(_alloF2T("walkthrough_copilot.ui.back_in_practice_mode", "Back in practice mode."));
            }
          }, _alloF2T("walkthrough_copilot.ui.back_to_practice", "Back to practice")))),
      React.createElement('p', { className: 'text-xs text-slate-600' },
        (_alloF2T("walkthrough_copilot.ui.there_is_no_ai_connected_in", "There is no AI connected in this build, so you will write each piece of evidence yourself in the") + " ")
        + (_alloF2T("walkthrough_copilot.ui.next_step_the_tool_still_checks", "next step. The tool still checks that every claim quotes your notes, keeps what you observed") + " ")
        + _alloF2T("walkthrough_copilot.ui.separate_from_what_you_concluded_and", "separate from what you concluded, and flags language that reaches past the evidence."))
    );
  } else if (stage === 'capture') {
    bodyNode = React.createElement('div', null,
      React.createElement('div', { className: 'flex flex-wrap gap-2 items-center mb-3' },
        React.createElement('button', {
          type: 'button',
          className: 'min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
          onClick: () => setStage('affirm')
        }, _alloF2T("walkthrough_copilot.ui.use_this_for_a_real_observation", "Use this for a real observation")),
        React.createElement('span', { className: 'text-xs text-slate-600' },
          _alloF2T("walkthrough_copilot.ui.requires_confirming_what_your_district_has", "Requires confirming what your district has approved."))),
      introOpen
        ? React.createElement(WcopIntro, {
          onHide: () => setIntroOpen(false),
          connected: connected,
          owner: connection.owner,
          onSetup: () => setStage('setup')
        })
        : React.createElement('button', {
          type: 'button', className: 'mb-4 min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
          onClick: () => setIntroOpen(true)
        }, _alloF2T("walkthrough_copilot.ui.what_is_this", "What is this?")),
      React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mb-4' },
        React.createElement('h3', { className: 'font-bold text-slate-800 mb-1' }, _alloF2T("walkthrough_copilot.ui.choose_a_practice_scenario", "Choose a practice scenario")),
        React.createElement('p', { className: 'text-xs text-slate-600 mb-3' },
          (_alloF2T("walkthrough_copilot.ui.each_scenario_is_a_synthetic_observation", "Each scenario is a synthetic observation that teaches one habit of evidence-based feedback.") + " ")
          + _alloF2T("walkthrough_copilot.ui.they_carry_their_own_suggestions_so", "They carry their own suggestions, so nothing here calls an AI service.")),
        scenarioLib.listScenarios().map((meta) => React.createElement('button', {
          key: meta.id,
          type: 'button',
          'aria-pressed': !!scenario && scenario.id === meta.id,
          onClick: () => pickScenario(meta.id),
          className: 'block w-full min-h-11 text-start rounded border px-3 py-2 mb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
            + (scenario && scenario.id === meta.id ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white')
        },
          React.createElement('span', { className: 'block font-semibold text-sm text-slate-800' }, meta.title),
          React.createElement('span', { className: 'block text-xs text-slate-600' },
            meta.setting + (" " + _alloF2T("walkthrough_copilot.ui.about", "| about") + " ") + meta.minutes + (" " + _alloF2T("walkthrough_copilot.ui.minutes_teaches", "minutes | teaches:") + " ") + meta.teaches)))
      ),
      React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4' },
        React.createElement('h3', { className: 'font-bold text-slate-800 mb-1' }, _alloF2T("walkthrough_copilot.ui.the_observer_notes", "The observer notes")),
        React.createElement('p', { className: 'text-xs text-slate-600 mb-2' },
          (_alloF2T("walkthrough_copilot.ui.this_is_the_shorthand_someone_typed", "This is the shorthand someone typed during the visit. Locking it means your original wording") + " ")
          + (_alloF2T("walkthrough_copilot.ui.is_kept_exactly_as_written_for", "is kept exactly as written for the rest of the session, so nothing can quietly tidy it up,") + " ")
          + _alloF2T("walkthrough_copilot.ui.summarize_it_or_put_words_in", "summarize it, or put words in your mouth. Every claim later has to point back to a line in here.")),
        React.createElement('textarea', {
          className: 'w-full rounded border border-slate-300 p-2 font-mono text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
          rows: 10,
          'aria-label': t('walkthrough_copilot.observation_notes', 'Observation notes'),
          value: notes,
          onChange: (e) => setNotes(e.target.value)
        }),
        edited ? React.createElement(WcopFlag, null,
          (_alloF2T("walkthrough_copilot.ui.you_have_changed_the_scenario_notes", "You have changed the scenario notes. The prepared suggestions quote the original wording, so") + " ")
          + (_alloF2T("walkthrough_copilot.ui.they_no_longer_match_and_cannot", "they no longer match and cannot be used. Restore the notes to continue. Analyzing notes you") + " ")
          + _alloF2T("walkthrough_copilot.ui.write_yourself_needs_an_approved_ai", "write yourself needs an approved AI provider, which is not connected here.")) : null,
        React.createElement('div', { className: 'flex flex-wrap gap-2 mt-3' },
          React.createElement('button', {
            type: 'button',
            disabled: !scenario || edited,
            onClick: lockAndAnalyze,
            className: 'min-h-11 px-4 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
              + (!scenario || edited ? 'opacity-50 cursor-not-allowed' : '')
          }, _alloF2T("walkthrough_copilot.ui.lock_these_notes_and_see_suggestions", "Lock these notes and see suggestions")),
          edited ? React.createElement('button', {
            type: 'button',
            className: 'min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
            onClick: () => { setNotes(scenario.notes); wcopAnnounce(_alloF2T("walkthrough_copilot.ui.scenario_notes_restored", "Scenario notes restored.")); }
          }, _alloF2T("walkthrough_copilot.ui.restore_scenario_notes", "Restore scenario notes")) : null,
          !scenario ? React.createElement('span', { className: 'text-xs text-slate-600 self-center' },
            _alloF2T("walkthrough_copilot.ui.pick_a_scenario_first", "Pick a scenario first.")) : null)
      )
    );
  } else if (stage === 'analyze' && draft) {
    const total = draft.suggestions.length;
    const settled = draft.suggestions.filter((s) => s.decision !== 'pending').length;
    const keptCount = draft.suggestions.filter((s) => s.decision === 'accepted').length;
    const editedCount = draft.suggestions.filter((s) => s.decision === 'edited').length;
    const rejectedCount = draft.suggestions.filter((s) => s.decision === 'rejected').length;
    const decisionPct = total > 0 ? Math.round((settled / total) * 100) : 0;
    bodyNode = React.createElement('div', { className: 'grid gap-4 md:grid-cols-[22rem_minmax(0,1fr)] items-start' },
      React.createElement(WcopFrozenNotes, { notes: draft.sourceNotesOriginal }),
      React.createElement('div', null,
        React.createElement('h3', { className: 'font-bold text-slate-800' }, _alloF2T("walkthrough_copilot.ui.your_call_on_each_suggestion", "Your call on each suggestion")),
        React.createElement('p', { className: 'text-sm font-bold text-teal-700 mb-1', role: 'status', 'aria-live': 'polite' },
          total === 0 ? _alloF2T("walkthrough_copilot.ui.0_of_0_decided_add_at", "0 of 0 decided. Add at least one piece of evidence before continuing.")
            : (settled === total ? (_alloF2T("walkthrough_copilot.ui.all", "All") + " ") + total + (" " + _alloF2T("walkthrough_copilot.ui.decided_you_can_move_on", "decided. You can move on.")) : settled + ' of ' + total + (" " + _alloF2T("walkthrough_copilot.ui.decided", "decided.")))),
        total > 0 ? React.createElement('div', { 'data-wcop-decision-progress': 'true', className: 'mb-2' },
          React.createElement('div', { className: 'h-2 w-full rounded-full bg-slate-200 overflow-hidden', 'aria-hidden': 'true' },
            React.createElement('div', {
              className: 'h-full rounded-full bg-teal-600 transition-all motion-reduce:transition-none',
              style: { width: decisionPct + '%' }
            })),
          settled > 0 ? React.createElement('p', { className: 'mt-1 text-xs font-medium text-slate-600 tabular-nums' },
            keptCount + (" " + _alloF2T("walkthrough_copilot.ui.kept", "kept ·") + " ") + editedCount + (" " + _alloF2T("walkthrough_copilot.ui.edited", "edited ·") + " ") + rejectedCount + ' rejected') : null
        ) : null,
        React.createElement('p', { className: 'text-xs text-slate-600 mb-3' },
          (_alloF2T("walkthrough_copilot.ui.nothing_reaches_your_form_until_you", "Nothing reaches your form until you decide on it. Keep what the notes genuinely support, reword") + " ")
          + (_alloF2T("walkthrough_copilot.ui.anything_you_would_put_differently_and", "anything you would put differently, and throw out the rest. Rejecting a lot is a normal outcome,") + " ")
          + _alloF2T("walkthrough_copilot.ui.not_a_sign_something_went_wrong", "not a sign something went wrong.")),
        draft.mode === 'approved' ? React.createElement(WcopManualEntry, {
          entry: manual,
          message: manualMessage,
          components: draft.framework.components,
          onField: (key, value) => setManual((current) => Object.assign({}, current, { [key]: value })),
          onAdd: addManual
        }) : null,
        draft.suggestions.map((s) => React.createElement(WcopSuggestion, {
          key: s.id,
          suggestion: s,
          core: core,
          componentLabel: componentLabels[s.componentId] || s.componentId,
          editing: editingId === s.id,
          editText: editText,
          onEditText: setEditText,
          onStartEdit: startEdit,
          onDecide: decide
        })),
        draft.globalWarnings.map((w, i) => React.createElement(WcopFlag, { key: 'g' + i }, w.message)),
        React.createElement('button', {
          type: 'button',
          disabled: total === 0 || settled !== total,
          onClick: () => setStage('feedback'),
          className: 'mt-3 min-h-11 px-4 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
            + (total === 0 || settled !== total ? 'opacity-50 cursor-not-allowed' : '')
        }, _alloF2T("walkthrough_copilot.ui.continue_to_the_feedback", "Continue to the feedback"))
      )
    );
  } else if (stage === 'feedback' && draft) {
    const output = readiness.ok ? core.buildFormOutput(draft, fixtures.SAMPLE_FIELD_MAP) : null;
    bodyNode = React.createElement('div', null,
      React.createElement('h3', { className: 'font-bold text-slate-800 mb-2' }, _alloF2T("walkthrough_copilot.ui.the_feedback_as_the_teacher_will", "The feedback as the teacher will read it")),
      React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mb-3' },
        React.createElement('h4', { className: 'font-semibold text-sm mb-1' }, _alloF2T("walkthrough_copilot.ui.disclosure", "Disclosure")),
        React.createElement('p', { className: 'text-xs text-slate-600 mb-2' },
          (_alloF2T("walkthrough_copilot.ui.this_travels_with_every_field_you", "This travels with every field you copy. You can reword it, but it cannot be empty, and the last") + " ")
          + _alloF2T("walkthrough_copilot.ui.sentence_is_a_claim_only_your", "sentence is a claim only your school can make truthfully.")),
        React.createElement('label', { className: 'block text-xs font-semibold mb-1', htmlFor: 'wcop-disclosure' },
          _alloF2T("walkthrough_copilot.ui.disclosure_wording", "Disclosure wording")),
        React.createElement('textarea', {
          id: 'wcop-disclosure',
          className: 'w-full rounded border border-slate-300 p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
          rows: 3,
          value: draft.disclosure.text,
          onChange: (e) => setDisclosureText(e.target.value)
        }),
        React.createElement('div', { className: 'flex flex-wrap gap-2 items-center mt-2' },
          React.createElement('button', {
            type: 'button',
            'aria-pressed': draft.disclosure.includeFormativeSentence,
            onClick: toggleFormative,
            className: 'min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1'
          }, draft.disclosure.includeFormativeSentence ? _alloF2T("walkthrough_copilot.ui.formative_sentence_included", "Formative sentence included") : _alloF2T("walkthrough_copilot.ui.formative_sentence_removed", "Formative sentence removed")),
          React.createElement('span', { className: 'text-xs text-slate-600' }, draft.disclosure.formativeSentence))
      ),
      readiness.ok
        ? React.createElement(WcopFlag, { tone: 'go' },
          (_alloF2T("walkthrough_copilot.ui.ready_to_copy", "Ready to copy.") + " ") + readiness.value.approvedCount + (" " + _alloF2T("walkthrough_copilot.ui.approved_item_s", "approved item(s).")))
        : readiness.errors.map((e, i) => React.createElement(WcopFlag, { key: i, tone: 'stop' }, e.message)),
      output ? output.value.fields.map((f) => React.createElement('div', {
        key: f.domainId,
        className: 'rounded border border-slate-200 bg-white p-3 mt-2' + (f.empty ? ' border-dashed' : '')
      },
        React.createElement('h4', { className: 'font-semibold text-sm' }, f.key),
        React.createElement('pre', { className: 'whitespace-pre-wrap break-words text-[13px] mt-1 font-mono' }, f.text)
      )) : null,
      React.createElement('div', { className: 'flex flex-wrap gap-2 mt-4' },
        React.createElement('button', {
          type: 'button',
          disabled: !readiness.ok,
          onClick: () => setStage('copy'),
          className: 'min-h-11 px-4 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
            + (!readiness.ok ? 'opacity-50 cursor-not-allowed' : '')
        }, _alloF2T("walkthrough_copilot.ui.continue_to_copy", "Continue to copy")),
        scenario ? React.createElement('button', {
          type: 'button',
          onClick: compare,
          className: 'min-h-11 px-4 py-2 rounded border border-slate-300 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1'
        }, _alloF2T("walkthrough_copilot.ui.compare_with_the_reference_reading", "Compare with the reference reading")) : null),
      comparison ? React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mt-3' },
        React.createElement('h4', { className: 'font-semibold text-sm' }, _alloF2T("walkthrough_copilot.ui.your_reading_and_the_reference_reading", "Your reading and the reference reading")),
        React.createElement('p', { className: 'text-xs text-slate-600 mb-2' }, comparison.disclaimer),
        comparison.agreements.map((a, i) => React.createElement(WcopFlag, { key: 'a' + i, tone: 'go' },
          (a.componentId ? a.componentId + ': ' : '') + a.note)),
        comparison.divergences.map((d, i) => React.createElement(WcopFlag, { key: 'd' + i },
          (d.componentId ? d.componentId + ': ' : '') + d.note)),
        comparison.referenceNote ? React.createElement('p', { className: 'text-sm text-slate-700 mt-2' }, comparison.referenceNote) : null,
        comparison.discussion.length ? React.createElement('div', { className: 'mt-2' },
          React.createElement('p', { className: 'text-xs uppercase tracking-wider text-slate-600 font-semibold' }, _alloF2T("walkthrough_copilot.ui.worth_discussing", "Worth discussing")),
          React.createElement('ul', { className: 'list-disc ms-5 text-sm text-slate-700' },
            comparison.discussion.map((p, i) => React.createElement('li', { key: i }, p)))) : null
      ) : null
    );
  } else if (stage === 'copy' && draft) {
    const output = core.buildFormOutput(draft, fixtures.SAMPLE_FIELD_MAP);
    const copyFields = output.ok ? output.value.contextFields.concat(output.value.fields) : [];
    const copiedFieldCount = copyFields.filter((f) => !!(wcopOwn(copiedMap, f.key) && copiedMap[f.key])).length;
    bodyNode = output.ok
      ? React.createElement('div', null,
        React.createElement('h3', { className: 'font-bold text-slate-800 mb-1' }, _alloF2T("walkthrough_copilot.ui.copy_into_your_walkthrough_form", "Copy into your walkthrough form")),
        React.createElement('p', { className: 'text-xs text-slate-600 mb-3' },
          (_alloF2T("walkthrough_copilot.ui.this_tool_does_not_submit_anything", "This tool does not submit anything, send anything, or store anything. You paste these into the") + " ")
          + _alloF2T("walkthrough_copilot.ui.form_your_school_already_uses", "form your school already uses.")),
        React.createElement('div', { className: 'flex flex-wrap items-center gap-2 mb-3' },
          React.createElement('button', {
            type: 'button',
            'data-wcop-copy-all': 'true',
            onClick: () => copyText(output.value.copyAll, 'All fields'),
            className: 'min-h-11 px-4 py-2 rounded text-sm font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
              + (wcopOwn(copiedMap, 'All fields') && copiedMap['All fields'] ? 'bg-emerald-700 text-white' : 'bg-teal-700 text-white hover:bg-teal-800')
          }, wcopOwn(copiedMap, 'All fields') && copiedMap['All fields'] ? _alloF2T("walkthrough_copilot.ui.copy_everything_copied", "Copy everything · ✓ Copied") : _alloF2T("walkthrough_copilot.ui.copy_everything", "Copy everything")),
          copiedFieldCount > 0 ? React.createElement('span', {
            'data-wcop-copied-progress': 'true',
            className: 'rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 tabular-nums'
          }, copiedFieldCount + '/' + copyFields.length + (" " + _alloF2T("walkthrough_copilot.ui.fields_copied", "fields copied"))) : null
        ),
        copyFields.map((f, i) => {
          const isCopied = !!(wcopOwn(copiedMap, f.key) && copiedMap[f.key]);
          return React.createElement('div', {
            key: 'f' + i,
            className: 'rounded border p-3 mb-2 '
              + (isCopied ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white')
              + (f.empty ? ' border-dashed' : '')
          },
            React.createElement('div', { className: 'flex items-center justify-between gap-2' },
              React.createElement('h4', { className: 'font-semibold text-sm' }, f.key),
              React.createElement('button', {
                type: 'button',
                'data-wcop-copy-field': f.key,
                onClick: () => copyText(f.text, f.key),
                className: 'min-h-11 min-w-11 px-3 py-2 rounded border text-sm font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
                  + (isCopied ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')
              }, isCopied ? _alloF2T("walkthrough_copilot.ui.copy_copied", "Copy · ✓ Copied") : _alloF2T("walkthrough_copilot.ui.copy", "Copy"))),
            React.createElement('pre', { className: 'whitespace-pre-wrap break-words text-[13px] mt-1 font-mono' }, f.text)
          );
        }),
        React.createElement('div', { className: 'rounded-lg border border-slate-200 bg-white p-4 mt-3' },
          React.createElement('h4', { className: 'font-semibold text-sm mb-1' }, _alloF2T("walkthrough_copilot.ui.send_it_to_the_teacher", "Send it to the teacher")),
          !connected
            ? React.createElement('div', null,
              React.createElement('p', { className: 'text-xs text-slate-600 mb-2' },
                (_alloF2T("walkthrough_copilot.ui.you_can_paste_the_fields_above", "You can paste the fields above into whatever form your school uses. If you would rather have") + " ")
                + _alloF2T("walkthrough_copilot.ui.this_saved_to_your_drive_and", "this saved to your Drive and shared with the teacher directly, set that up once.")),
              React.createElement('button', {
                type: 'button', className: 'min-h-11 px-3 py-2 rounded border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
                onClick: () => setStage('setup')
              }, _alloF2T("walkthrough_copilot.ui.set_up_delivery", "Set up delivery")))
            : draft.mode === 'demo'
              ? React.createElement(WcopFlag, null,
                (_alloF2T("walkthrough_copilot.ui.delivery_is_connected_but_this_is", "Delivery is connected, but this is a practice scenario. Sending is only available for a real") + " ")
                + _alloF2T("walkthrough_copilot.ui.observation_so_nothing_here_can_reach", "observation, so nothing here can reach a colleague by accident."))
              : React.createElement('div', null,
                React.createElement('label', { className: 'block text-xs font-semibold mb-1', htmlFor: 'wcop-send-to' },
                  _alloF2T("walkthrough_copilot.ui.teacher_school_email", "Teacher school email")),
                React.createElement('input', {
                  id: 'wcop-send-to',
                  type: 'email',
                  autoComplete: 'email',
                  className: 'w-full min-h-11 rounded border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600',
                  placeholder: t('walkthrough_copilot.email_placeholder', 'teacher@yourschool.org'),
                  value: sendTo,
                  onChange: (e) => setSendTo(e.target.value)
                }),
                React.createElement('p', { className: 'text-xs text-slate-600 my-2' },
                  (_alloF2T("walkthrough_copilot.ui.the_note_is_saved_to_your", "The note is saved to your Drive and shared with that one address. Google asks them to sign in") + " ")
                  + _alloF2T("walkthrough_copilot.ui.to_open_it_so_a_forwarded", "to open it, so a forwarded link shows nothing. The notification email contains no feedback text.")),
                React.createElement('button', {
                  type: 'button',
                  disabled: setupState.busy,
                  onClick: deliver,
                  className: 'min-h-11 px-3 py-2 rounded bg-teal-700 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ' + (setupState.busy ? 'opacity-50' : '')
                }, _alloF2T("walkthrough_copilot.ui.save_to_my_drive_and_share", "Save to my Drive and share"))),
          sendResult ? React.createElement(WcopFlag, { tone: sendResult.ok ? 'go' : 'stop' }, sendResult.message) : null),
        React.createElement('button', {
          type: 'button',
          onClick: clearAll,
          className: 'mt-3 min-h-11 px-3 py-2 rounded border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 '
            + (armClearReal ? 'border-rose-600 bg-rose-50 text-rose-800 font-semibold' : 'border-slate-300')
        }, armClearReal ? _alloF2T("walkthrough_copilot.ui.confirm_clear_and_start_over", "Confirm clear and start over") : _alloF2T("walkthrough_copilot.ui.clear_and_start_over", "Clear and start over"))
      )
      : React.createElement(WcopFlag, { tone: 'stop' }, output.errors?.[0]?.message || _alloF2T("walkthrough_copilot.ui.could_not_build_form_output", "Could not build form output."));
  }

  const panelContent = React.createElement('div', {
    className: hasModalShell ? 'p-4' : 'allo-docsuite p-4',
    'data-testid': 'wcop-panel',
    'data-walkthrough-copilot': hasModalShell ? undefined : 'true',
    'data-help-key': hasModalShell ? undefined : 'wcop_panel',
    'data-reading-theme': !hasModalShell && readingTheme && readingTheme !== 'default' ? readingTheme : undefined
  },
    banner,
    nav,
    problem ? React.createElement(WcopFlag, { tone: 'stop' }, problem) : null,
    bodyNode,
    React.createElement('div', { className: 'mt-6 pt-3 border-t border-slate-200 text-xs text-slate-600' },
      React.createElement('p', null,
        bt((_alloF2T("walkthrough_copilot.ui.formative_walkthrough_and_coaching_support_t", "Formative walkthrough and coaching support. This tool never assigns a rating, calculates a") + " ")
        + _alloF2T("walkthrough_copilot.ui.summative_score_or_makes_an_employment", "summative score, or makes an employment recommendation."))),
      React.createElement('p', { className: 'mt-1' },
        (_alloF2T("walkthrough_copilot.ui.practice_material_here_is_invented_before", "Practice material here is invented. Before using this with a real staff member, confirm with your") + " ")
        + (_alloF2T("walkthrough_copilot.ui.district_which_ai_provider_may_process", "district which AI provider may process observation notes, whether a walkthrough counts as") + " ")
        + _alloF2T("walkthrough_copilot.ui.evidence_in_your_evaluation_system_and", "evidence in your evaluation system, and how long anything typed here is retained.")),
      React.createElement('p', { className: 'mt-1' }, scenarioLib.DISCLAIMER))
  );

  if (!hasModalShell) return panelContent;

  return React.createElement('div', {
    'data-walkthrough-copilot-backdrop': 'true',
    className: 'fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 p-4 no-print print:hidden',
    role: 'presentation',
    onMouseDown: (e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; backdropDownRef.current = e.target === e.currentTarget; },
    onClick: (e) => {
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
      const startedOnBackdrop = backdropDownRef.current;
      backdropDownRef.current = false;
      if (startedOnBackdrop && e.target === e.currentTarget) handleWcopClose();
    }
  },
    React.createElement('div', {
      ref: dialogRef,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'wcop-dialog-title',
      'data-walkthrough-copilot': 'true',
      'data-help-key': 'wcop_panel',
      'data-reading-theme': readingTheme && readingTheme !== 'default' ? readingTheme : undefined,
      tabIndex: -1,
      className: 'allo-docsuite relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-stone-50 shadow-2xl border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600'
    },
      React.createElement('div', { className: 'sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3' },
        React.createElement('h2', { id: 'wcop-dialog-title', className: 'text-base font-bold text-slate-900' }, _alloF2T("walkthrough_copilot.ui.walkthrough_copilot", "Walkthrough Copilot")),
        React.createElement('div', {
          'data-wcop-header-actions': 'true',
          onKeyDown: (e) => {
            if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
            const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
            const cur = btns.indexOf(e.target);
            if (cur < 0 || btns.length < 2) return;
            let rtl = false;
            try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
            let next = cur;
            if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = btns.length - 1;
            else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
            else next = (cur - 1 + btns.length) % btns.length;
            e.preventDefault();
            btns[next]?.focus();
          },
          className: 'flex items-center gap-1.5 shrink-0'
        },
          canOpenWcopReadingSettings ? React.createElement('button', {
            type: 'button',
            'data-wcop-reading-settings': 'true',
            'data-help-key': 'wcop_reading_settings',
            'aria-haspopup': 'dialog',
            'aria-label': t('reading_settings.title', 'Reading settings'),
            title: t('reading_settings.title', 'Reading settings'),
            className: 'min-h-11 min-w-11 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
            onClick: openWcopReadingSettings
          }, React.createElement('span', { 'aria-hidden': 'true' }, 'Aa')) : null,
          React.createElement('button', {
            type: 'button',
            'data-wcop-listen': 'true',
            'data-wcop-speaking': isSpeaking ? 'true' : undefined,
            'data-help-key': 'wcop_listen',
            className: 'min-h-11 px-3 py-2 rounded-lg border text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ' + (isSpeaking ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'),
            onClick: toggleWcopSpeech
          }, isSpeaking ? t('common.stop', 'Stop') : t('common.listen', 'Listen')),
          React.createElement('button', {
            type: 'button',
            'aria-label': t('walkthrough_copilot.close', 'Close Walkthrough Copilot'),
            className: 'min-h-11 min-w-11 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1',
            onClick: handleWcopClose
          }, _alloF2T("walkthrough_copilot.ui.close", "Close"))
        )
      ),
      panelContent
    )
  );
}
