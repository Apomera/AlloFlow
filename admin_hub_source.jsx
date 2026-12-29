/**
 * AlloFlow — Leadership Hub (admin tools container) — Aug 2026.
 *
 * One entry point for the school-leadership tool suite, mirroring the
 * STEAM Lab / SEL Hub container pattern: the Educator Hub shows ONE
 * "Leadership Hub" card, and this shell's grid lazy-opens the individual
 * admin tools (each stays its own CDN module with its own tests + pin).
 *
 * The suite covenant is stated ONCE here instead of per-tool: aggregate
 * or de-identified data, computed on this device, descriptive and
 * growth-framed — never an automated verdict about a teacher or student.
 */

/**
 * Backup manifest (2026-08-17): every localStorage namespace the hub's tools
 * write, by PREFIX so version bumps (…_v2) stay covered. Enumerated from the
 * sources and pinned by tests/leadership_hub_backup.test.js, which fails if a
 * tool ever writes an allo_* key outside this list. Diagnosis & Eligibility
 * keeps no local storage (reference tool) — nothing to back up there.
 * SECURITY: restore writes ONLY keys matching these prefixes — a crafted
 * backup file must never be able to write outside the hub's namespace.
 */
const ADMIN_HUB_STORAGE_MANIFEST = [
  { prefix: 'allo_udlwalk_', tool: 'UDL Walkthrough' },                 // config, roster, sessions, draft
  { prefix: 'allo_wcop_', tool: 'Walkthrough Copilot' },                // delivery log
  { prefix: 'allo_dispro_', tool: 'Disproportionality Analyzer' },      // analyses, draft
  { prefix: 'allo_mtss_', tool: 'MTSS Triage' },                        // datasets, groups
  { prefix: 'allo_sped_', tool: 'SpEd Timelines' },                     // cases, config
  { prefix: 'allo_meetdocs_', tool: 'Meeting Documentation' },          // meetings, templates, draft
  { prefix: 'allo_famann_', tool: 'Family Announcements' },             // saved, config, draft
  { prefix: 'allo_educator_evaluation_', tool: 'Educator Evaluation' }, // local workspace, onboarding
  { prefix: 'allo_school_rewards_', tool: 'School Rewards & Store' },   // launcher URL, setup checklist
];
// ONE structure feeds both the security check and the restore breakdown: a
// parallel label map would be free to drift from the prefixes that actually
// gate writes, which is exactly the class of bug this repo keeps re-learning.
const ADMIN_HUB_STORAGE_PREFIXES = ADMIN_HUB_STORAGE_MANIFEST.map((entry) => entry.prefix);
const ADMIN_HUB_BACKUP_FORMAT = 'alloflow-leadership-hub-backup';

/** Group backup keys by the tool that owns them, for an honest confirmation. */
function _adminHubGroupByTool(keys) {
  const counts = [];
  for (const entry of ADMIN_HUB_STORAGE_MANIFEST) {
    const n = keys.filter((k) => k.indexOf(entry.prefix) === 0).length;
    if (n > 0) counts.push({ tool: entry.tool, count: n });
  }
  return counts;
}

function _adminHubKeyAllowed(key) {
  return typeof key === 'string' && ADMIN_HUB_STORAGE_PREFIXES.some((p) => key.indexOf(p) === 0);
}

function _adminHubEvalInSampleMode() {
  try {
    const raw = localStorage.getItem('allo_educator_evaluation_workspace_v1');
    if (!raw) return true;
    const parsed = JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    return !!(parsed && parsed.config && parsed.config.sampleMode === true);
  } catch (_) { return true; }
}

const ADMIN_HUB_VAULT_FEATURES = [
  { prefix: 'allo_mtss_', feature: 'mtss-triage' },
  { prefix: 'allo_sped_', feature: 'sped-timelines' },
  { prefix: 'allo_educator_evaluation_', feature: 'educator-evaluation' },
  { prefix: 'allo_meetdocs_', feature: 'meeting-docs' },
];

function _adminHubVaultInfo() {
  try {
    const sw = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SensitiveWorkspace;
    if (!sw || typeof sw.getStatus !== 'function') return { active: false, phase: 'none', sw: null };
    const phase = (sw.getStatus() || {}).phase || 'locked';
    return { active: phase !== 'new', phase, sw };
  } catch (_) {
    return { active: true, phase: 'locked', sw: null };
  }
}

function _adminHubVaultFeatureFor(key) {
  if (typeof key !== 'string') return null;
  const hit = ADMIN_HUB_VAULT_FEATURES.find((entry) => key.indexOf(entry.prefix) === 0);
  return hit ? hit.feature : null;
}

function _adminHubCollectBackup() {
  const keys = {};
  let count = 0;
  const skippedVaultFeatures = [];
  const vault = _adminHubVaultInfo();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!_adminHubKeyAllowed(key)) continue;
      // Unconditionally exclude SensitiveWorkspace-protected prefixes (MTSS, SpEd, Educator Eval, Meeting Docs)
      // from plaintext backups and auto-Drive uploads — even before SensitiveWorkspace finishes loading or in 'new' phase.
      const vaultFeat = _adminHubVaultFeatureFor(key);
      if (vaultFeat) {
        if (skippedVaultFeatures.indexOf(vaultFeat) === -1) skippedVaultFeatures.push(vaultFeat);
        continue;
      }
      if (key === 'allo_educator_evaluation_real_stash_v1' && _adminHubEvalInSampleMode()) continue;
      let value = localStorage.getItem(key);
      if (typeof value !== 'string') continue;
      if (key === 'allo_wcop_delivery_v1') {
        try {
          const parsed = JSON.parse(value, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const clean = { ...parsed };
            delete clean.token;
            delete clean.wr_admin_token;
            value = JSON.stringify(clean);
          }
        } catch (_) {}
      }
      keys[key] = value; count++;
    }
  } catch (_) {}
  const hasSensitive = Object.keys(keys).some((k) => /^(?:allo_sped_|allo_mtss_|allo_educator_evaluation_|allo_meetdocs_)/.test(k));
  return { format: ADMIN_HUB_BACKUP_FORMAT, version: 1, exportedAt: new Date().toISOString(), keyCount: count, hasSensitive, skippedVaultFeatures, keys };
}

/**
 * Drive auto-backup (2026-08-17, Aaron's design): the connection config lives
 * under a prefix that is DELIBERATELY absent from ADMIN_HUB_STORAGE_PREFIXES,
 * so the backup file never carries the write token — on a new device the
 * leader reconnects by hand (the Class Mailbox "setup file" lesson, inverted).
 * The account is the leader's school-managed Education account, covered by
 * the district's DPA; handing records to the official store stays a manual
 * download-and-share, never something this code does.
 */
const ADMIN_HUB_DRIVE_CFG_KEY = 'allo_adminhubdrive_config_v1';
const ADMIN_HUB_DRIVE_TOKEN_KEY = 'allo_adminhubdrive_token_v1';
const _adminHubSafeReviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;

function _adminHubSafeDriveUrl(raw) {
  try {
    const url = new URL(String(raw || '').trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.search) return '';
    if (url.hostname !== 'script.google.com') return '';
    const p = url.pathname || '';
    if (/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(p)) return url.origin + p;
    if (/^\/a\/macros\/[a-z0-9.-]+\/s\/[A-Za-z0-9_-]+\/exec$/i.test(p)) return url.origin + p;
    return '';
  } catch (_) { return ''; }
}

function _adminHubSaveDriveCfg(next) {
  try {
    if (!next) {
      localStorage.removeItem(ADMIN_HUB_DRIVE_CFG_KEY);
      try { if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(ADMIN_HUB_DRIVE_TOKEN_KEY); } catch (_) {}
      return;
    }
    const { token, ...meta } = next;
    if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem(ADMIN_HUB_DRIVE_CFG_KEY, JSON.stringify(meta));
    else localStorage.setItem(ADMIN_HUB_DRIVE_CFG_KEY, JSON.stringify(meta));
    try {
      if (typeof sessionStorage !== 'undefined') {
        if (typeof token === 'string' && token) sessionStorage.setItem(ADMIN_HUB_DRIVE_TOKEN_KEY, token);
        else sessionStorage.removeItem(ADMIN_HUB_DRIVE_TOKEN_KEY);
      }
    } catch (_) {}
  } catch (_) {}
}

function _adminHubDriveCfg() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ADMIN_HUB_DRIVE_CFG_KEY) || 'null', _adminHubSafeReviver);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.url !== 'string') return null;
    let token = '';
    try {
      if (typeof sessionStorage !== 'undefined') token = sessionStorage.getItem(ADMIN_HUB_DRIVE_TOKEN_KEY) || '';
    } catch (_) {}
    if (!token && typeof parsed.token === 'string' && parsed.token) {
      // One-time migration: move legacy localStorage token into sessionStorage and scrub plaintext localStorage.
      token = parsed.token;
      try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(ADMIN_HUB_DRIVE_TOKEN_KEY, token); } catch (_) {}
    }
    if (Object.prototype.hasOwnProperty.call(parsed, 'token')) {
      const { token: _legacyTok, ...metaOnly } = parsed;
      try { if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem(ADMIN_HUB_DRIVE_CFG_KEY, JSON.stringify(metaOnly)); else localStorage.setItem(ADMIN_HUB_DRIVE_CFG_KEY, JSON.stringify(metaOnly)); } catch (_) {}
    }
    if (!token) return null;
    const safeUrl = _adminHubSafeDriveUrl(parsed.url);
    return safeUrl ? { ...parsed, url: safeUrl, token } : null;
  } catch (_) { return null; }
}

function _adminHubHash(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) { h = ((h << 5) + h + text.charCodeAt(i)) | 0; }
  return String(h);
}

async function _adminHubDrivePost(url, body) {
  const safeUrl = _adminHubSafeDriveUrl(url);
  if (!safeUrl) throw new Error('Invalid Drive backup script URL.');
  // String body on purpose: text/plain avoids a CORS preflight the Apps
  // Script web app cannot answer (the Class Mailbox transport pattern).
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 20000) : null;
  try {
    const res = await fetch(safeUrl, {
      method: 'POST',
      body: JSON.stringify(body),
      ...(controller ? { signal: controller.signal } : {})
    });
    if (res && res.ok === false) throw new Error('Drive backup request failed (HTTP ' + res.status + ').');
    if (res && typeof res.text === 'function') {
      const rawText = await res.text();
      return rawText ? JSON.parse(rawText, _adminHubSafeReviver) : null;
    }
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * The one Drive-save path, at module level so it can run when the HUB IS NOT
 * MOUNTED: the data changes inside the tools, so the host calls this (via
 * window.AlloModules.AdminHub.maybeDriveBackup) whenever a hub tool closes.
 * Hash-gated — unchanged data never uploads. Never throws; returns
 * {status: 'no-config'|'empty'|'unchanged'|'saved'|'error', ...} so callers
 * decide what deserves a toast. `force` skips the hash gate (the manual
 * "Back up to Drive now" button).
 */
async function _adminHubMaybeDriveBackup(opts) {
  const force = !!(opts && opts.force);
  try {
    const cfg = _adminHubDriveCfg();
    if (!cfg) return { status: 'no-config' };
    const backup = _adminHubCollectBackup();
    if (backup.keyCount === 0) return { status: 'empty' };
    const hash = _adminHubHash(JSON.stringify(backup.keys));
    if (!force && cfg.lastHash === hash) return { status: 'unchanged', lastSavedAt: cfg.lastSavedAt };
    const reply = await _adminHubDrivePost(cfg.url, { token: cfg.token, action: 'save', payload: backup });
    if (!reply || reply.ok !== true) return { status: 'error', error: String((reply && reply.error) || 'save-failed') };
    // Verify the Drive connection was not disconnected or replaced while the POST was in flight.
    const latest = _adminHubDriveCfg();
    if (!latest || latest.url !== cfg.url || latest.token !== cfg.token) return { status: 'cancelled' };
    const next = { ...latest, lastSavedAt: new Date().toISOString(), lastHash: hash };
    _adminHubSaveDriveCfg(next);
    return { status: 'saved', keyCount: backup.keyCount, lastSavedAt: next.lastSavedAt };
  } catch (err) {
    return { status: 'error', error: String((err && err.message) || err) };
  }
}

function AdminHubDriveBackup({ tt, addToast }) {
  const [cfg, setCfg] = React.useState(() => _adminHubDriveCfg());
  const [setupOpen, setSetupOpen] = React.useState(false);
  const [urlInput, setUrlInput] = React.useState('');
  const [tokenInput, setTokenInput] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [autoNote, setAutoNote] = React.useState('');
  const mountedRef = React.useRef(true);
  React.useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);

  const writeCfg = (next) => {
    _adminHubSaveDriveCfg(next);
    setCfg(next);
  };

  // One save path for every trigger (module-level _adminHubMaybeDriveBackup —
  // also called by the host when a hub TOOL closes, since that is when the
  // data actually changes). This wrapper maps outcomes to UI.
  const saveToDrive = React.useCallback(async ({ auto, force } = {}) => {
    const result = await _adminHubMaybeDriveBackup({ force: !!force });
    if (!mountedRef.current || result.status === 'cancelled') return result;
    if (result.status === 'saved') {
      setCfg(_adminHubDriveCfg());
      setAutoNote('');
      if (!auto) addToast(tt('adminhub.drive_saved', 'Backup saved to your school Drive ({count} items).').replace('{count}', String(result.keyCount)), 'success');
    } else if (result.status === 'unchanged') {
      if (auto) setAutoNote(tt('adminhub.drive_unchanged', 'No changes since the last Drive backup.'));
    } else if (result.status === 'empty') {
      if (!auto) addToast(tt('adminhub.backup_empty', 'Nothing to back up yet — the hub tools have no saved data on this device.'), 'info');
    } else if (result.status === 'error') {
      addToast((auto
        ? tt('adminhub.drive_auto_failed', 'Automatic Drive backup failed: ')
        : tt('adminhub.drive_save_failed', 'Drive backup failed: ')) + result.error, 'error');
    }
    return result;
  }, [addToast, tt]);

  // Visible auto-save: runs when the hub opens, skips when nothing changed,
  // and reports failure loudly. The status line below is the visibility.
  React.useEffect(() => {
    if (!_adminHubDriveCfg()) return;
    saveToDrive({ auto: true });
  }, [saveToDrive]);

  if (!cfg) {
    return (
      <div className="mt-2 border-t border-slate-200 pt-2" data-help-key="adminhub_drive_section">
        {!setupOpen ? (
          <button type="button" data-help-key="adminhub_drive_setup_open" onClick={() => setSetupOpen(true)}
            className="min-h-11 inline-flex items-center text-xs font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
            {tt('adminhub.drive_setup_open', 'Set up automatic Drive backup (school Google account)')}
            <span aria-hidden="true">{' →'}</span>
          </button>
        ) : (
          <div>
            <p className="text-xs text-slate-600">{tt('adminhub.drive_setup_intro', 'A 3-minute script on your school-managed Google account saves this hub to your Drive automatically — covered by your district’s data agreement. Follow the setup steps in the leader’s guide, then paste the web-app URL and token here.')}</p>
            {/* Visible <label for>, not placeholder-only naming: this form is
                filled once, under mild stress, from a README in another window
                — and a placeholder disappears the moment typing starts. */}
            <div className="mt-2 flex flex-col sm:flex-row gap-2 sm:items-end">
              <div className="flex-1 min-w-0">
                <label htmlFor="adminhub-drive-url" className="block text-xs font-bold text-slate-700 mb-0.5">
                  {tt('adminhub.drive_url_label', 'Web app URL')}
                </label>
                <input id="adminhub-drive-url" type="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={tt('adminhub.drive_url_placeholder', 'Web app URL ending in /exec')}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs" />
              </div>
              <div className="w-full sm:w-40">
                <label htmlFor="adminhub-drive-token" className="block text-xs font-bold text-slate-700 mb-0.5">
                  {tt('adminhub.drive_token_label', 'Backup token')}
                </label>
                <input id="adminhub-drive-token" type="password" autoComplete="current-password" value={tokenInput} onChange={(e) => setTokenInput(e.target.value)}
                  placeholder={tt('adminhub.drive_token_placeholder', 'From setup()')}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs" />
              </div>
              <button type="button" data-help-key="adminhub_drive_connect" disabled={busy || !urlInput.trim() || !tokenInput.trim()}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const url = urlInput.trim();
                    const reply = await _adminHubDrivePost(url, { token: tokenInput.trim(), action: 'ping' });
                    if (!mountedRef.current) return;
                    if (!reply || reply.ok !== true) throw new Error((reply && reply.error) || 'no-reply');
                    const next = { url, token: tokenInput.trim(), folder: String(reply.folder || ''), lastSavedAt: null, lastHash: null };
                    writeCfg(next);
                    setSetupOpen(false); setUrlInput(''); setTokenInput('');
                    addToast(tt('adminhub.drive_connected', 'Drive backup connected. Saving a first backup now…'), 'success');
                    await saveToDrive({ force: true });
                  } catch (err) {
                    if (mountedRef.current) addToast(tt('adminhub.drive_connect_failed', 'Could not connect: ') + String((err && err.message) || err) + tt('adminhub.drive_connect_hint', ' — check the URL ends in /exec, the token matches setup(), and the deployment allows Anyone.'), 'error');
                  } finally { if (mountedRef.current) setBusy(false); }
                }}
                className="min-h-11 px-3 rounded-lg border border-indigo-300 bg-white text-xs font-bold text-indigo-800 hover:bg-indigo-50 disabled:opacity-50">
                {busy ? tt('adminhub.drive_connecting', 'Connecting…') : tt('adminhub.drive_connect', 'Connect & test')}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-2 border-t border-slate-200 pt-2 flex flex-wrap items-center justify-between gap-2" data-help-key="adminhub_drive_section">
      {/* role=status + polite: a backup that happens silently is invisible to
          a screen-reader user, who otherwise has no way to know the save
          occurred. The text changes, so the change is the announcement. */}
      <p role="status" aria-live="polite" className="text-xs text-slate-600 min-w-0" data-help-key="adminhub_drive_status">
        <span className="font-bold text-emerald-800">{tt('adminhub.drive_on', 'Drive auto-backup on')}</span>
        {cfg.folder ? ' · ' + cfg.folder : ''}
        {' · '}
        {cfg.lastSavedAt
          ? tt('adminhub.drive_last_saved', 'last saved {time}').replace('{time}', new Date(cfg.lastSavedAt).toLocaleString())
          : tt('adminhub.drive_not_yet', 'no backup saved yet')}
        {autoNote ? ' · ' + autoNote : ''}
      </p>
      <div className="flex flex-wrap gap-2 shrink-0 max-w-full">
        <button type="button" data-help-key="adminhub_drive_save_now" disabled={busy}
          onClick={async () => {
            setBusy(true);
            try { await saveToDrive({ force: true }); } finally { if (mountedRef.current) setBusy(false); }
          }}
          className="min-h-11 px-3 rounded-lg border border-emerald-300 bg-white text-xs font-bold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50">
          {busy ? tt('adminhub.drive_saving', 'Saving…') : tt('adminhub.drive_save_now', 'Back up to Drive now')}
        </button>
        <button type="button" data-help-key="adminhub_drive_disconnect"
          onClick={async () => {
            const msg = tt('adminhub.drive_disconnect_confirm', 'Stop backing up to Drive? Existing backups stay in your Drive folder; only the connection on this device is removed.');
            const ok = (typeof window !== 'undefined' && window.AlloFlowUX && typeof window.AlloFlowUX.confirm === 'function')
              ? await window.AlloFlowUX.confirm(msg, { title: tt('adminhub.drive_disconnect', 'Disconnect'), confirmText: tt('adminhub.drive_disconnect', 'Disconnect'), cancelText: tt('common.cancel', 'Cancel'), tone: 'warning' }).catch(() => false)
              : (typeof window !== 'undefined' && window.self === window.top && typeof window.confirm === 'function' ? window.confirm(msg) : false);
            if (!mountedRef.current) return;
            if (ok) {
              writeCfg(null);
              addToast(tt('adminhub.drive_disconnected', 'Drive backup disconnected.'), 'info');
            }
          }}
          className="min-h-11 px-3 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-600 hover:bg-slate-100">
          {tt('adminhub.drive_disconnect', 'Disconnect')}
        </button>
      </div>
    </div>
  );
}

const ADMIN_HUB_A11Y_CSS_ID = 'allo-admin-hub-a11y-css';
function _ensureAdminHubA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(ADMIN_HUB_A11Y_CSS_ID)) return;
  const style = document.createElement('style');
  style.id = ADMIN_HUB_A11Y_CSS_ID;
  style.textContent = [
    '[data-admin-hub="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }',
    '[data-admin-hub="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }',
    '.theme-contrast [data-admin-hub="true"] :focus-visible, [data-admin-hub="true"] .allo-docsuite[data-reading-theme="highContrast"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '[data-admin-hub="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) { background: var(--allo-rt-bg, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; border: 1px solid var(--allo-rt-border, #cbd5e1) !important; }',
    '[data-admin-hub="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is([data-hub-id], [data-help-key="adminhub_backup_section"], .bg-slate-50) { background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important; background-image: none !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }',
    '[data-admin-hub="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(h2, h3, p, span, strong, label):not(.bg-indigo-700):not(.bg-indigo-700 *) { color: var(--allo-rt-fg, #0f172a) !important; }',
    '[data-admin-hub="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(input, select, textarea) { background: var(--allo-rt-bg, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
    '@media (forced-colors: active) {',
    '  [data-admin-hub="true"] [role="dialog"] { border: 2px solid CanvasText !important; }',
    '  [data-admin-hub="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  [data-admin-hub="true"], [data-admin-hub="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }',
    '}',
    '@media print { [data-admin-hub="true"] { display: none !important; } }',
    '@media screen {',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-admin-hub="true"] .allo-docsuite { background: var(--allo-rt-surface, #faf3e0) !important; color: var(--allo-rt-fg, #1f2937) !important; border: 1px solid var(--allo-rt-border, #d6cbb3) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-admin-hub="true"] :where([data-hub-id], [data-help-key="adminhub_backup_section"], div, section, span, p)[class*="bg-"]:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]) { background-color: var(--allo-rt-surface-raised, #f4ead1) !important; background-image: none !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #d6cbb3) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-admin-hub="true"] :where(h1, h2, h3, h4, p, span, strong, label, a):not(.text-white):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]) { color: var(--allo-rt-fg, #1f2937) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-admin-hub="true"] :where(button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"])) { background-color: var(--allo-rt-surface-raised, #f4ead1) !important; background-image: none !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #d6cbb3) !important; }',
    '  [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-admin-hub="true"] :where(input, select, textarea) { background: var(--allo-rt-surface, #faf3e0) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-admin-hub="true"] .allo-docsuite { background: #0f172a !important; color: #f1f5f9 !important; border: 1px solid #334155 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-admin-hub="true"] :where([data-hub-id], [data-help-key="adminhub_backup_section"], div, section, span, p)[class*="bg-"]:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]) { background-color: #1e293b !important; background-image: none !important; color: #f1f5f9 !important; border-color: #334155 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-admin-hub="true"] :where([class*="text-slate-"], [class*="text-gray-"], [class*="text-indigo-"], [class*="text-violet-"], [class*="text-emerald-"], [class*="text-amber-"], [class*="text-teal-"], [class*="text-blue-"], [class*="text-rose-"]):not(.text-white) { color: #e2e8f0 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-admin-hub="true"] :where(button:not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"])) { background-color: #1e293b !important; background-image: none !important; color: #f1f5f9 !important; border-color: #475569 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-admin-hub="true"] :where(input, select, textarea) { background: #020617 !important; color: #f8fafc !important; border-color: #475569 !important; }',
    '  :is(.theme-dark, html.dark, [data-reading-theme="dark"]) [data-admin-hub="true"] a { color: #93c5fd !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] .allo-docsuite { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] :where([data-hub-id], [data-help-key="adminhub_backup_section"], div, section, span, p)[class*="bg-"] { background-color: #000000 !important; background-image: none !important; color: #ffffff !important; border-color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] :where(h1, h2, h3, h4, p, span, strong, label, div) { color: #ffffff !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] a { color: #ffff00 !important; text-decoration: underline !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] button { background-color: #000000 !important; background-image: none !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] button * { color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] button:is([aria-pressed="true"], [class*="bg-indigo-6"], [class*="bg-indigo-7"]) { background-color: #ffff00 !important; color: #000000 !important; border-color: #ffff00 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] button:is([aria-pressed="true"], [class*="bg-indigo-6"], [class*="bg-indigo-7"]) * { color: #000000 !important; }',
    '  :is(.theme-contrast, [data-reading-theme="highContrast"]) [data-admin-hub="true"] :where(input, select, textarea) { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }',
    '}',
  ].join('\n');
  document.head.appendChild(style);
}
try { _ensureAdminHubA11yCss(); } catch (_) {}

function AdminHubPanel(props) {
  const { onClose, t, openTool = (() => {}), addToast = (() => {}), onOpenSchoolRewards } = props;
  const tt = React.useCallback((key, fallback) => {
    if (typeof t === 'function') {
      try { const v = t(key); if (v) return v; } catch (_) {}
    }
    return fallback;
  }, [t]);
  const openHubTool = React.useCallback((toolId) => {
    if (toolId !== 'rewards') { openTool(toolId); return; }
    // 2026-09-01: the host owns School Rewards routing when it passes this
    // prop (connected: the Google-hosted portal; not yet connected: Project
    // Settings scrolled to the connect form). Before, an unconnected card
    // only toasted and stayed put, which read as a card that does nothing.
    // The inline path below remains for hosts without the prop.
    if (typeof onOpenSchoolRewards === 'function') { onClose(); onOpenSchoolRewards(); return; }
    let portalUrl = '';
    try {
      const candidate = new URL(String(window.localStorage.getItem('allo_school_rewards_portal_url_v1') || '').trim());
      if (candidate.protocol === 'https:' && candidate.hostname === 'script.google.com' && !candidate.port && !candidate.username && !candidate.password && !candidate.search && !candidate.hash && /^\/(?:a\/macros\/[A-Za-z0-9.-]+\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/.test(candidate.pathname)) portalUrl = candidate.origin + candidate.pathname;
    } catch (_) {}
    if (!portalUrl) {
      addToast(tt('adminhub.rewards_connect_first', 'Connect School Rewards in Project Settings first.'), 'info');
      return;
    }
    try {
      // window.open(..., 'noopener,noreferrer') always returns null per HTML spec even on success.
      window.open(portalUrl, '_blank', 'noopener,noreferrer');
      onClose();
    } catch (_) { addToast(tt('adminhub.rewards_open_failed', 'School Rewards could not open.'), 'error'); }
  }, [addToast, onClose, onOpenSchoolRewards, openTool, tt]);
  const dialogRef = React.useRef(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;
  const [toolCategory, setToolCategory] = React.useState('all');
  const [toolQuery, setToolQuery] = React.useState('');
  const toolQueryComposingRef = React.useRef(false);
  const [backupCountTick, setBackupCountTick] = React.useState(0);
  const mountedRef = React.useRef(true);
  const bionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
  let bionicOn = false;
  try { bionicOn = !!bionicHookRef.current(); } catch (_) { bionicOn = false; }
  const bt = (s) => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s;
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
  const isAhGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const stopAhSpeech = React.useCallback(() => {
    speakingRef.current = false;
    if (mountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }, []);
  const handleAhClose = React.useCallback(() => {
    stopAhSpeech();
    if (typeof onCloseRef.current === 'function') onCloseRef.current();
  }, [stopAhSpeech]);
  React.useEffect(() => {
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
    const onMute = () => { if (isAhGlobalMuted()) stopAhSpeech(); };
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
      if (typeof window !== 'undefined') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      stopAhSpeech();
    };
  }, [stopAhSpeech]);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    _ensureAdminHubA11yCss();
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        isolated.push({
          sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevInert: sibling.inert,
          ariaHidden: sibling.getAttribute('aria-hidden'),
        });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const body = document.body;
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    let scrollLocked = false;
    try {
      if (body) {
        scrollLocked = true;
        if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; body.style.overflow = 'hidden'; }
      }
    } catch (_) {}
    const getFocusable = () => Array.from(dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
    )).filter((el) => {
      if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = el.closest('details:not([open])');
      if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        for (let cur = el; cur && cur !== dialog.parentElement; cur = cur.parentElement) {
          const st = window.getComputedStyle(cur);
          if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
          if (cur === dialog) break;
        }
      }
      return true;
    });
    const first = getFocusable()[0];
    if (!dialog.contains(document.activeElement)) (first || dialog).focus();
    const onKeyDown = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented || !dialog.isConnected || !isTopTrap()) return;
      if ((event.nativeEvent && event.nativeEvent.isComposing) || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault();
        event.stopPropagation();
        if (speakingRef.current) {
          stopAhSpeech();
          return;
        }
        const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
          return;
        }
        stopAhSpeech();
        if (typeof onCloseRef.current === 'function') onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) { event.preventDefault(); dialog.focus(); return; }
      const firstItem = focusable[0], lastItem = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) { event.preventDefault(); (event.shiftKey ? lastItem : firstItem).focus(); }
      else if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked && body) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
        }
      } catch (_) {}
      isolated.forEach(({ sibling, hadInert, prevInert, ariaHidden }) => {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try { sibling.inert = false; } catch (_) {}
          try { sibling.removeAttribute('inert'); } catch (_) {}
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (ariaHidden == null) { try { sibling.removeAttribute('aria-hidden'); } catch (_) {} }
        else { try { if (ariaHidden !== 'true') sibling.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      const wasTop = isTopTrap();
      const idx = trapStack.lastIndexOf(trap);
      if (idx !== -1) trapStack.splice(idx, 1);
      if (wasTop && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, []);

  const TOOLS = [
    {
      id: 'mtss', category: 'equity', icon: '🧮',
      title: tt('adminhub.mtss_title', 'MTSS Triage'),
      desc: tt('adminhub.mtss_desc', 'Screening scores against YOUR benchmark cut points: suggested risk bands for team review (never automatic placement), intervention grouping, and window-over-window progress.'),
      accent: 'from-violet-50 to-purple-50 border-violet-600', titleCls: 'text-violet-800', descCls: 'text-violet-700',
    },
    {
      id: 'announcements', category: 'sped', icon: '📣',
      title: tt('adminhub.announcements_title', 'Family Announcements'),
      desc: tt('adminhub.announcements_desc', 'One announcement, every family language: AI-translated with human review, exported as accessible lang-tagged documents with a translation disclosure — the whole-building packet the Bridge’s live messaging doesn’t cover.'),
      accent: 'from-emerald-50 to-lime-50 border-emerald-700', titleCls: 'text-emerald-900', descCls: 'text-emerald-800',
    },
    {
      id: 'evaluation', category: 'coaching', icon: '\u2705',
      title: tt('adminhub.evaluation_title', 'Educator Evaluation'),
      desc: tt('adminhub.evaluation_desc', 'Opens your connected district evaluation portal; otherwise your private on-device workspace — completion and weighting views, walkthroughs, formal observations, SPM / SLO, dialogue, receipts, and audit history, with framework profiles for PA Act 13 and Maine PEPG.'),
      accent: 'from-blue-50 to-indigo-50 border-blue-700', titleCls: 'text-blue-900', descCls: 'text-blue-800',
    },
    {
      id: 'rewards', category: 'coaching', icon: '\uD83C\uDF9F\uFE0F',
      title: tt('adminhub.rewards_title', 'School Rewards & Store'),
      desc: tt('adminhub.rewards_desc', 'Open the connected Google Education rewards ledger for staff recognition, private student balance emails, prize previews, and locked trimester store checkout.'),
      accent: 'from-emerald-50 to-teal-50 border-emerald-700', titleCls: 'text-emerald-900', descCls: 'text-emerald-800',
    },
    {
      id: 'walkthrough', category: 'coaching', icon: '🚪',
      title: tt('adminhub.walkthrough_title', 'UDL Walkthrough'),
      desc: tt('adminhub.walkthrough_desc', 'Growth-framed classroom visits scored against UDL 3.0 look-fors — feedback cards for teachers, a building heatmap, trends, and inter-rater checks for research use.'),
      accent: 'from-cyan-50 to-sky-50 border-cyan-600', titleCls: 'text-cyan-800', descCls: 'text-cyan-700',
    },
    {
      id: 'walkthroughCopilot', category: 'coaching', icon: '📝',
      title: tt('adminhub.walkthrough_copilot_title', 'Walkthrough Copilot'),
      desc: tt('adminhub.walkthrough_copilot_desc', 'Turn shorthand walkthrough notes into evidence-based coaching feedback you write and approve — every claim cited back to your own notes, with practice scenarios for building the habit. Formative coaching only; never rates anyone.'),
      accent: 'from-teal-50 to-emerald-50 border-teal-600', titleCls: 'text-teal-800', descCls: 'text-teal-700',
    },
    {
      id: 'dispro', category: 'equity', icon: '⚖️',
      title: tt('adminhub.dispro_title', 'Disproportionality Analyzer'),
      desc: tt('adminhub.dispro_desc', 'Risk indexes, risk ratios, and composition from aggregate discipline or identification counts — stability cautions, alternate ratios for small groups, multi-year trends.'),
      accent: 'from-slate-50 to-indigo-50 border-slate-600', titleCls: 'text-slate-800', descCls: 'text-slate-600',
    },
    {
      id: 'timelines', category: 'sped', icon: '⏰',
      title: tt('adminhub.timelines_title', 'SpEd Timelines'),
      desc: tt('adminhub.timelines_desc', 'Evaluation clocks, IEP annuals, and triennials on one urgency dashboard with per-provider caseloads — student codes only; due dates are editable prefills you confirm against your state rule.'),
      accent: 'from-amber-50 to-orange-50 border-amber-600', titleCls: 'text-amber-800', descCls: 'text-amber-700',
    },
    {
      id: 'maineSldPractice', category: 'sped', icon: '📂',
      title: tt('adminhub.maine_sld_title', 'Maine SLD Case Lab'),
      desc: tt('adminhub.maine_sld_desc', 'Practice with fictional Maine SLD cases: review the full score profile, weigh evidence, follow the form, distinguish SLD from the need for specially designed instruction, and compare your reasoning with a facilitator debrief.'),
      accent: 'from-sky-50 to-indigo-50 border-sky-700', titleCls: 'text-sky-900', descCls: 'text-sky-800',
    },
    {
      id: 'diagnosisEligibility', category: 'sped', icon: '🧩',
      title: tt('adminhub.eligibility_title', 'Diagnosis, Evaluation & School Eligibility'),
      desc: tt('adminhub.eligibility_desc', 'Compare clinical diagnosis, IDEA, and Section 504; follow the evaluation path; review federal definitions, safeguards, and timelines; explore open-question cases; and build a privacy-safe meeting-preparation guide. Never decides eligibility, services, or placement.'),
      accent: 'from-fuchsia-50 to-violet-50 border-fuchsia-700', titleCls: 'text-fuchsia-900', descCls: 'text-fuchsia-800',
    },
    {
      id: 'meetings', category: 'sped', icon: '📋',
      title: tt('adminhub.meetings_title', 'Meeting Documentation'),
      desc: tt('adminhub.meetings_desc', 'Turn notes or a transcript into your district’s meeting format — SST, IEP team, 504, and custom templates — with source-anchored decisions, an action-item tracker, and local name masking before any AI call.'),
      accent: 'from-emerald-50 to-teal-50 border-emerald-600', titleCls: 'text-emerald-800', descCls: 'text-emerald-700',
    },
  ];

  const TOOL_CATEGORIES = [
    { id: 'all', label: tt('adminhub.cat_all', 'All tools'), count: TOOLS.length },
    { id: 'coaching', label: tt('adminhub.cat_coaching', 'Instruction & Coaching'), count: TOOLS.filter((x) => x.category === 'coaching').length },
    { id: 'equity', label: tt('adminhub.cat_equity', 'MTSS & Equity'), count: TOOLS.filter((x) => x.category === 'equity').length },
    { id: 'sped', label: tt('adminhub.cat_sped', 'SpEd, Meetings & Family'), count: TOOLS.filter((x) => x.category === 'sped').length },
  ];

  const normalizedQuery = toolQuery.trim().toLowerCase();
  const visibleTools = TOOLS.filter((tool) => {
    if (toolCategory !== 'all' && tool.category !== toolCategory) return false;
    if (!normalizedQuery) return true;
    return (tool.title + ' ' + tool.desc).toLowerCase().includes(normalizedQuery);
  });

  const localBackupCount = React.useMemo(() => {
    try { return _adminHubCollectBackup().keyCount; } catch (_) { return 0; }
  }, [backupCountTick]);

  const openAhReadingSettings = (event) => {
    const opts = { opener: event && event.currentTarget ? event.currentTarget : null, container: dialogRef.current, t };
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') { window.__alloOpenReadingSettings(opts); return; }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') { window.AlloModules.UIFontLibrary.openReadingSettings(opts); }
    } catch (_) {}
  };
  const toggleAhSpeech = () => {
    if (speakingRef.current || isSpeaking) { stopAhSpeech(); return; }
    if (isAhGlobalMuted()) return;
    // Privacy-safe static UI guidance only — never read Drive folder URLs, tokens, or backup storage contents.
    const toolTitles = visibleTools.map((tool) => tool.title).join(', ');
    const text = [
      tt('adminhub.title', 'Leadership Hub') + '.',
      tt('adminhub.subtitle', 'Tools for principals, coaches, and student-services leaders') + '.',
      toolTitles ? ('Available tools: ' + toolTitles + '.') : '',
      tt('adminhub.covenant', 'How this suite handles information: analysis tools use aggregate counts or de-identified codes. Everything you enter stays in your signed-in profile on this device and is never uploaded, protected by your device sign-in rather than by separate encryption. Connecting a district portal adds shared, authenticated records staff can see and acknowledge. Apply your district’s retention rules, and keep a backup so a lost device is not a lost year. Human review stays in control—never an automated verdict about a teacher or student.'),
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
        u.lang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en';
        u.onend = () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); };
        u.onerror = () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (mountedRef.current) setIsSpeaking(false);
  };
  const canOpenAhReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));
  const backdropDownRef = React.useRef(false);
  return (
    <div
      data-admin-hub="true"
      className="fixed inset-0 z-[260] bg-black/40 flex items-center justify-center overflow-y-auto p-3 sm:p-4"
      style={{ zIndex: 260 }}
      role="presentation"
      onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; backdropDownRef.current = (e.target === e.currentTarget); }}
      onClick={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; const allow = backdropDownRef.current; backdropDownRef.current = false; if (allow && e.target === e.currentTarget) handleAhClose(); }}
    >
      <div ref={dialogRef} tabIndex={-1} data-help-key="adminhub_panel" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className="allo-docsuite bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-5 sm:p-8 max-h-[90vh] overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 focus:ring-2 focus:ring-indigo-500" style={{ maxHeight: '90vh' }} role="dialog" aria-modal="true" aria-labelledby="adminhub-title" aria-describedby="adminhub-subtitle" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="min-w-0">
            <h2 id="adminhub-title" className="text-xl font-bold text-slate-800 flex items-center gap-2"><span aria-hidden="true">🏛️</span> {tt('adminhub.title', 'Leadership Hub')}</h2>
            <p id="adminhub-subtitle" className="text-sm text-slate-600 mt-1">{bt(tt('adminhub.subtitle', 'Tools for principals, coaches, and student-services leaders'))}</p>
          </div>
          <div data-admin-hub-header-actions="true" onKeyDown={(e) => {
            if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
            const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[hidden], [inert]'));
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
          }} className="flex items-center gap-1.5 shrink-0">
            {canOpenAhReadingSettings && (
              <button type="button" data-admin-hub-reading-settings="true" data-help-key="adminhub_reading_settings" aria-haspopup="dialog" onClick={openAhReadingSettings} aria-label={tt('reading_settings.title', 'Reading settings')} title={tt('reading_settings.title', 'Reading settings')} className="min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors motion-reduce:transition-none"><span aria-hidden="true">Aa</span></button>
            )}
            <button type="button" data-admin-hub-listen="true" data-help-key="adminhub_listen" aria-pressed={isSpeaking} onClick={toggleAhSpeech} className={'min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors motion-reduce:transition-none ' + (isSpeaking ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}>{isSpeaking ? tt('common.stop', 'Stop') : tt('common.listen', 'Listen')}</button>
            <button type="button" onClick={handleAhClose} className="min-w-11 min-h-11 p-2 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors motion-reduce:transition-none text-xl" aria-label={tt('adminhub.close_aria', 'Close Leadership Hub')}>✕</button>
          </div>
        </div>
        <div className="mb-4 flex flex-col gap-2" data-testid="adminhub-filter-bar" data-help-key="adminhub_filter_bar">
          <div data-admin-hub-categories="true" onKeyDown={(e) => {
            if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
            if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
            const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[hidden], [inert]'));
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
          }} className="flex flex-wrap items-center gap-1.5" role="group" aria-label={tt('adminhub.filter_categories', 'Filter leadership tools by focus area')}>
            {TOOL_CATEGORIES.map((cat) => {
              const active = toolCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setToolCategory(cat.id)}
                  className={'min-h-11 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500 ' + (active ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}
                >
                  {cat.label} ({cat.count})
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="search"
              data-help-key="adminhub_search"
              value={toolQuery}
              aria-label={tt('adminhub.search_tools', 'Filter leadership tools by name or description')}
              placeholder={tt('adminhub.search_tools_ph', 'Find a leadership tool…')}
              onCompositionStart={() => { toolQueryComposingRef.current = true; }}
              onCompositionEnd={() => { toolQueryComposingRef.current = false; }}
              onChange={(e) => setToolQuery(e.target.value)}
              onKeyDown={(e) => {
                if (toolQueryComposingRef.current || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                if (e.key === 'Escape' && toolQuery) {
                  e.preventDefault();
                  e.stopPropagation();
                  setToolQuery('');
                }
              }}
              className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
            {(toolQuery || toolCategory !== 'all') && (
              <button
                type="button"
                onClick={() => { setToolQuery(''); setToolCategory('all'); }}
                className="min-h-11 px-3 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors motion-reduce:transition-none shrink-0"
              >
                {tt('adminhub.clear_filters', 'Show all')}
              </button>
            )}
          </div>
        </div>
        {visibleTools.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center" role="status">
            <p className="text-sm font-semibold text-slate-700">{tt('adminhub.no_matches', 'No leadership tools match that filter.')}</p>
            <button
              type="button"
              onClick={() => { setToolQuery(''); setToolCategory('all'); }}
              className="mt-3 min-h-11 px-4 rounded-lg border border-indigo-300 bg-white text-xs font-bold text-indigo-800 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors motion-reduce:transition-none"
            >
              {tt('adminhub.show_all_tools', 'Show all tools')}
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visibleTools.map((tool) => {
            // The CDN Hub can be newer than a saved Canvas or cached app shell.
            // Older shells close the Hub for unknown IDs without opening a tool.
            const isMaineCase = tool.id === 'maineSldPractice';
            const Card = isMaineCase ? 'a' : 'button';
            return <Card key={tool.id} type={isMaineCase ? undefined : 'button'} data-hub-id={tool.id} data-help-key="adminhub_tool_card"
              href={isMaineCase ? 'https://alloflow-cdn.pages.dev/app/?tool=maine-sld-practice' : undefined}
              target={isMaineCase ? '_blank' : undefined} rel={isMaineCase ? 'noopener noreferrer' : undefined}
              onClick={(event) => {
                if (isMaineCase) {
                  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof window.__alloOpenMaineSldPractice !== 'function') return;
                  try {
                    if (window.__alloOpenMaineSldPractice({ fromLeadership: true }) !== false) event.preventDefault();
                  } catch (error) {
                    console.warn('[AdminHub] Maine SLD launch failed; opening the hosted activity.', error);
                  }
                  return;
                }
                openHubTool(tool.id);
              }}
              className={'min-w-0 flex items-start gap-3 p-4 bg-gradient-to-br border rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-start ' + tool.accent}>
              <span className="text-3xl mt-1 shrink-0" aria-hidden="true">{tool.icon}</span>
              <span className="block min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                <span className={'block font-bold break-words ' + tool.titleCls}>{tool.title}</span>
                <span className={'block text-xs mt-1 break-words ' + tool.descCls}>{bt(tool.desc)}</span>
                {isMaineCase && typeof window.__alloOpenMaineSldPractice !== 'function' && <span className="block text-xs font-semibold mt-2">{tt('adminhub.opens_in_new_tab', 'Opens in a new tab ↗')}</span>}
              </span>
            </Card>;
          })}
        </div>
        )}
        {/* Backup & restore (2026-08-17): nine tools' data lives in ONE
            browser's storage — a lost or reimaged laptop was a lost
            walkthrough year. One file out, one file in. */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3" data-help-key="adminhub_backup_section">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xs font-black uppercase tracking-wide text-slate-700">{tt('adminhub.backup_title', 'Back up this hub')}</h3>
                <span data-testid="adminhub-backup-count" className={'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold ' + (localBackupCount > 0 ? 'bg-indigo-100 text-indigo-900' : 'border border-slate-300 bg-slate-100 text-slate-700')}>
                  {localBackupCount > 0
                    ? (localBackupCount === 1 ? tt('adminhub.backup_count_one', '1 saved item on this device') : tt('adminhub.backup_count_many', '{count} saved items on this device').replace('{count}', String(localBackupCount)))
                    : tt('adminhub.backup_count_none', 'No local hub data yet')}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{bt(tt('adminhub.backup_desc', 'Everything above lives only in this browser. Download one file with all of it, and restore on a new device or after a wipe.'))}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0 max-w-full">
              <button type="button" data-help-key="adminhub_backup_export"
                onClick={() => {
                  try {
                    const backup = _adminHubCollectBackup();
                    if (backup.keyCount === 0) {
                      const vaultNote = backup.skippedVaultFeatures && backup.skippedVaultFeatures.length
                        ? ' Vault-protected tools (' + backup.skippedVaultFeatures.join(', ') + ') must be backed up inside Sensitive Workspace.'
                        : '';
                      addToast(tt('adminhub.backup_empty', 'Nothing to back up yet — the hub tools have no saved data on this device.') + vaultNote, 'info');
                      return;
                    }
                    const payload = { format: backup.format, version: backup.version, exportedAt: backup.exportedAt, keyCount: backup.keyCount, keys: backup.keys };
                    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'alloflow-leadership-hub-backup-' + (backup.hasSensitive ? 'CONFIDENTIAL-' : '') + backup.exportedAt.slice(0, 10) + '.json';
                    document.body.appendChild(a); a.click(); a.remove();
                    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 5000);
                    const skippedMsg = backup.skippedVaultFeatures && backup.skippedVaultFeatures.length
                      ? ' Note: vault-protected tools (' + backup.skippedVaultFeatures.join(', ') + ') were excluded — back them up from Sensitive Workspace.'
                      : '';
                    addToast(tt('adminhub.backup_done', 'Backup downloaded ({count} saved items). Keep it where you keep confidential files.').replace('{count}', String(backup.keyCount)) + skippedMsg, 'success');
                  } catch (err) { addToast(tt('adminhub.backup_failed', 'Backup failed: ') + String((err && err.message) || err), 'error'); }
                }}
                className="min-h-11 px-3 rounded-lg border border-indigo-300 bg-white text-xs font-bold text-indigo-800 hover:bg-indigo-50">
                {tt('adminhub.backup_export', 'Download backup')}
              </button>
              <button type="button" data-help-key="adminhub_backup_restore"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'application/json,.json';
                  input.setAttribute('aria-hidden', 'true');
                  input.setAttribute('aria-label', tt('adminhub.restore_file_label', 'Choose Leadership Hub backup file'));
                  input.onchange = () => {
                    const file = input.files && input.files[0];
                    if (!file) return;
                    if (file.size > 10 * 1024 * 1024) {
                      addToast(tt('adminhub.restore_too_large', 'Backup file exceeds the 10 MB safety limit.'), 'error');
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = async () => {
                      try {
                        const _safeReviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
                        const data = JSON.parse(String(reader.result || ''), _safeReviver);
                        if (!data || data.format !== ADMIN_HUB_BACKUP_FORMAT || typeof data.keys !== 'object' || data.keys === null) {
                          addToast(tt('adminhub.restore_not_backup', 'That file is not a Leadership Hub backup.'), 'error'); return;
                        }
                        const entries = Object.entries(data.keys).filter(([k, v]) => _adminHubKeyAllowed(k) && typeof v === 'string');
                        const rejected = Object.keys(data.keys).length - entries.length;
                        if (entries.length === 0) { addToast(tt('adminhub.restore_empty', 'The backup contains no hub data.'), 'error'); return; }
                        const stamp = typeof data.exportedAt === 'string' ? data.exportedAt.slice(0, 10) : '?';
                        // Name what is about to be overwritten, per tool: a bare
                        // count asks the leader to take a leap of faith about
                        // their own records.
                        const breakdown = _adminHubGroupByTool(entries.map(([k]) => k))
                          .map((g) => '· ' + g.tool + ': ' + g.count
                            + ' ' + (g.count === 1 ? tt('adminhub.restore_item_one', 'item') : tt('adminhub.restore_item_many', 'items')))
                          .join('\n');
                        const restoreMsg =
                          tt('adminhub.restore_confirm', 'Restore this backup, dated {date}?')
                            .replace('{date}', stamp)
                          + '\n\n' + breakdown + '\n\n'
                          + tt('adminhub.restore_confirm_effect', 'Data for these tools on this device will be replaced by the backup. Tools not listed are left alone, and nothing outside the Leadership Hub is touched.');
                        const ok = (typeof window !== 'undefined' && window.AlloFlowUX && typeof window.AlloFlowUX.confirm === 'function')
                          ? await window.AlloFlowUX.confirm(restoreMsg, { title: tt('adminhub.restore_backup_title', 'Restore Leadership Hub backup?'), confirmText: tt('adminhub.restore_confirm_btn', 'Restore backup'), cancelText: tt('common.cancel', 'Cancel'), tone: 'warning' }).catch(() => false)
                          : (typeof window !== 'undefined' && window.self === window.top && typeof window.confirm === 'function' ? window.confirm(restoreMsg) : false);
                        if (!ok) return;
                        const vault = _adminHubVaultInfo();
                        let restoredCount = 0;
                        let vaultSkipped = 0;
                        for (const [k, v] of entries) {
                          const vaultFeature = _adminHubVaultFeatureFor(k);
                          if (vaultFeature) {
                            const sess = vault.phase === 'ready' && vault.sw && typeof vault.sw.getSession === 'function'
                              ? vault.sw.getSession(vaultFeature)
                              : null;
                            if (sess && sess.storage && typeof sess.storage.setItem === 'function') {
                              sess.storage.setItem(k, v);
                              try { localStorage.removeItem(k); } catch (_) {}
                              restoredCount += 1;
                            } else {
                              vaultSkipped += 1;
                            }
                            continue;
                          }
                          if (k === 'allo_wcop_delivery_v1') {
                            try {
                              const incoming = JSON.parse(v, _safeReviver);
                              const current = JSON.parse(localStorage.getItem(k) || 'null', _safeReviver);
                              if (incoming && typeof incoming === 'object' && !incoming.token && current && current.token && (!incoming.execUrl || incoming.execUrl === current.execUrl)) {
                                incoming.token = current.token;
                                if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem(k, JSON.stringify(incoming));
      else localStorage.setItem(k, JSON.stringify(incoming));
                                restoredCount += 1;
                                continue;
                              }
                            } catch (_) {}
                          }
                          if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem(k, v);
      else localStorage.setItem(k, v);
                          restoredCount += 1;
                        }
                        const totalSkipped = rejected + vaultSkipped;
                        setBackupCountTick((n) => n + 1);
                        addToast(
                          (totalSkipped > 0
                            ? tt('adminhub.restore_done_skipped', 'Restored {count} items; {skipped} entries outside the hub or locked in the vault were ignored. Reopen a tool to see its data.').replace('{skipped}', String(totalSkipped))
                            : tt('adminhub.restore_done', 'Restored {count} items. Reopen a tool to see its data.'))
                            .replace('{count}', String(restoredCount)),
                          vaultSkipped > 0 ? 'warning' : 'success');
                      } catch (err) { addToast(tt('adminhub.restore_failed', 'Restore failed: ') + String((err && err.message) || err), 'error'); }
                    };
                    reader.onerror = () => addToast(tt('adminhub.restore_failed', 'Restore failed: ') + 'read error', 'error');
                    reader.readAsText(file);
                  };
                  input.click();
                }}
                className="min-h-11 px-3 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100">
                {tt('adminhub.backup_restore', 'Restore from backup')}
              </button>
            </div>
          </div>
          <p className="text-xs text-amber-800 mt-2">{tt('adminhub.backup_caveat', 'The file contains whatever the tools store — codes, notes, and settings. Treat it like the confidential records it may describe, and delete old copies per your retention policy.')}</p>
          <AdminHubDriveBackup tt={tt} addToast={addToast} />
        </div>
        <p className="mt-3 text-xs text-slate-600 border-t border-slate-200 pt-3">
          {/* Revised 2026-08-17 (Aaron's call, and he is right): the old text
              forbade real personnel or student information on-device. That was
              written as if the risk were a shared machine. On a managed 1:1
              fleet it is not — browser storage is scoped to the signed-in
              profile, the OS encrypts that profile at rest, and nothing here
              is uploaded at all, which is a stronger posture than most cloud
              vendors offer. What actually remains is records MANAGEMENT
              (retention, discoverability, continuity), not confidentiality —
              so the covenant now says that instead of pretending otherwise.
              The one honest caveat kept: AlloFlow adds no encryption of its
              own; it inherits the device's. */}
          {bt(tt('adminhub.covenant', 'How this suite handles information: analysis tools use aggregate counts or de-identified codes. Everything you enter stays in your signed-in profile on this device and is never uploaded, protected by your device sign-in rather than by separate encryption. Connecting a district portal adds shared, authenticated records staff can see and acknowledge. Apply your district’s retention rules, and keep a backup so a lost device is not a lost year. Human review stays in control—never an automated verdict about a teacher or student.'))}
        </p>
        {/* The written manual for this suite (2026-08-17): per-tool first
            sessions, the integrity boundaries, and a year-rhythm. Absolute URL
            on purpose — the guide lives at the origin root, the app under
            /app/, and the desktop build serves neither (it_coach precedent). */}
        <p className="mt-2 text-xs">
          <a href="https://alloflow-cdn.pages.dev/guide/for-school-leaders.html" target="_blank" rel="noopener noreferrer"
            data-help-key="adminhub_guide_link"
            /* The accessible name says where it goes: a link that silently
               opens a new tab disorients screen-reader and magnifier users. */
            aria-label={tt('adminhub.guide_link_aria', 'Leader’s guide: how to use these tools (opens in a new tab)')}
            className="inline-flex min-h-11 items-center font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
            {tt('adminhub.guide_link', 'Leader’s guide: how to use these tools')}
            {/* Non-breaking space binds the arrow to the last word: on a phone
                it otherwise wrapped alone onto its own line (caught by a
                screenshot, 2026-08-17). Decorative, so hidden from readers. */}
            <span aria-hidden="true">{' →'}</span>
          </a>
        </p>
      </div>
    </div>
  );
}
