import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const HOSTS = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
];

describe('Live session & student UI polish (2026-12-17)', () => {
  it('reuses cached Mailbox Lite student identity and restores nickname/work from sessionStorage on refresh across all 3 hosts', () => {
    for (const host of HOSTS) {
      const src = readFileSync(host, 'utf8');
      expect(src, host).toContain("const mbSessionCacheKey = 'allo_mb_student_session_' + mbJoinCode;");
      expect(src, host).toContain("sessionStorage.getItem('allo_live_student_work_' + mbJoinCode)");
      expect(src, host).toContain("sessionStorage.removeItem('allo_mb_student_session_' + activeSessionCode);");
      expect(src, host).toContain("sessionStorage.removeItem('allo_live_student_work_' + activeSessionCode);");
    }
  });

  it('supports teacher Forget / Remove student controls across host, Mailbox Lite, Live Dashboard, and mailbox_live_module', () => {
    const mbLive = readFileSync('mailbox_live_module.js', 'utf8');
    const shareSurfaces = readFileSync('view_share_session_surfaces_source.jsx', 'utf8');
    const liveDock = readFileSync('view_live_session_dock_source.jsx', 'utf8');

    expect(mbLive).toContain('if (removedLiveStudentsRef?.current?.has(String(v.uid))) return;');
    expect(mbLive).toContain("if (v.kind === 'removed_from_session')");
    expect(mbLive).toContain("if (v.kind === 'live_timer')");
    expect(shareSurfaces).toContain('data-mailbox-remove-student={uid}');
    expect(liveDock).toContain('data-live-dock-remove-student={uid}');

    for (const host of HOSTS) {
      const src = readFileSync(host, 'utf8');
      expect(src, host).toContain('const handleRemoveLiveStudent = useCallback(');
      expect(src, host).toContain('removedLiveStudentsRef');
    }
  });

  it('hides student resource switcher and top pane tabs in teacher-led sync mode', () => {
    for (const host of HOSTS) {
      const src = readFileSync(host, 'utf8');
      expect(src, host).toContain('{!isWide && !isFullscreen && !isZenMode && !(isTeacherMode && lessonMapMode) && !isSyncMode && (');
      expect(src, host).toContain("hideNavButtons:Boolean((isTeacherMode && lessonMapMode && lessonMapSurface === 'viewer') || isSyncMode)");
      expect(src, host).toContain("Following teacher's screen");
    }
  });

  it('keeps Live Dashboard free of floating P2P dock & AlloBot overlap and prevents duplicate Direct P2P sessions', () => {
    const liveShare = readFileSync('live_share_source.jsx', 'utf8');
    const allobot = readFileSync('allobot_source.jsx', 'utf8');

    expect(liveShare).toContain('if (props.hideMinimizedDock || props.unifiedDockMode) return liveAnnouncerNode;');
    expect(allobot).toContain('lowerBehindModal ? 9000');

    for (const host of HOSTS) {
      const src = readFileSync(host, 'utf8');
      expect(src, host).toContain('hideMinimizedDock: !!showLiveDock,');
      expect(src, host).toContain('lowerBehindModal={showLiveDock}');
      expect(src, host).toContain("toasts.live_session_already_active");
    }
  });

  it('defaults student Reading Tools to compact edge tab, clears mobile Raise Hand overlap, and broadcasts teacher timer to students', () => {
    const fabStack = readFileSync('view_fab_stack_source.jsx', 'utf8');
    const header = readFileSync('view_header_source.jsx', 'utf8');
    const mbLive = readFileSync('mailbox_live_module.js', 'utf8');

    expect(fabStack).toContain("if (saved === '1') return true;");
    expect(fabStack).toContain("if (saved === '0') return false;");
    expect(fabStack).toContain('return !isTeacherMode;');
    expect(header).toContain('data-live-status-start-fresh="true"');
    expect(mbLive).toContain("typeof getActiveLiveTimer === 'function'");

    for (const host of HOSTS) {
      const src = readFileSync(host, 'utf8');
      // The hand and the timer used to cover the footer and class button.
      // They now share a normal layout row above the live workspace.
      const start = src.indexOf('data-student-live-controls="true"');
      const end = src.indexOf('<MailboxImageDeliveryMonitor', start);
      expect(start, host).toBeGreaterThan(0);
      expect(end, host).toBeGreaterThan(start);
      const controls = src.slice(start, end);
      expect(controls, host).toContain('data-student-live-hand="true"');
      expect(controls, host).toContain('aria-pressed={mbHandUp}');
      expect(controls, host).toContain('data-student-live-timer="true"');
      expect(controls, host).toContain('data-student-live-timer-dismiss="true"');
      expect(controls, host).not.toMatch(/\b(?:fixed|absolute)\b/);
      expect(src, host).toContain("{ kind: 'live_timer', timer: timerPayload }");
      expect(src, host).toContain('const startFreshLiveStudent = React.useCallback(');
      expect(src, host).toContain('startFresh: startFreshLiveStudent');
      expect(src, host).toContain('getActiveLiveTimer: () => activeLiveTimerRef.current');
    }
  });

  it('enforces mutual exclusion between Direct P2P and Mailbox/Firebase and shares one top-bar Live pill (Phase 1)', () => {
    const liveShare = readFileSync('live_share_source.jsx', 'utf8');
    const header = readFileSync('view_header_source.jsx', 'utf8');
    expect(liveShare).toContain("typeof props.onLiveRoomStateChange !== 'function'");
    expect(liveShare).toContain('if (props.expandRequestId && minimized) setMinimized(false);');
    expect(header).toContain("const _hdrLiveCode = activeSessionCode || p2pLiveRoomCode || '';");

    for (const host of HOSTS) {
      const src = readFileSync(host, 'utf8');
      expect(src, host).toContain('const handleP2pLiveRoomStateChange = useCallback(');
      expect(src, host).toContain("toasts.p2p_session_already_active");
      expect(src, host).toContain("liveShareRoomCode={liveShareStudentParams?.code || ''} p2pLiveRoomCode={p2pLiveRoomCode}");
    }
  });

  it('adds Eyes Up pause, Lock Room, and Hand Chime controls to Live Dashboard and student screens (Phase 2)', () => {
    const liveDock = readFileSync('view_live_session_dock_source.jsx', 'utf8');
    const mbLive = readFileSync('mailbox_live_module.js', 'utf8');
    expect(liveDock).toContain('data-live-dock-eyes-up="true"');
    expect(liveDock).toContain('data-live-dock-lock-room="true"');
    expect(liveDock).toContain('data-live-dock-hand-chime="true"');
    expect(mbLive).toContain("if (v.kind === 'attention_pause')");
    expect(mbLive).toContain("typeof getAttentionPaused === 'function'");

    for (const host of HOSTS) {
      const src = readFileSync(host, 'utf8');
      expect(src, host).toContain('data-student-eyes-up-overlay="true"');
      expect(src, host).toContain('const handleToggleLiveAttentionPause = useCallback(');
      expect(src, host).toContain('const handleToggleLiveRoomLock = useCallback(');
      expect(src, host).toContain('const handleToggleLiveHandChime = useCallback(');
    }
  });

  it('bridges Direct P2P into the unified Live Dashboard via Live Transport Adapter and retires the duplicate bottom bar (Phase 3)', () => {
    const liveShare = readFileSync('live_share_source.jsx', 'utf8');
    const liveDock = readFileSync('view_live_session_dock_source.jsx', 'utf8');
    expect(liveShare).toContain("typeof props.onLiveAdapterChange !== 'function'");
    expect(liveShare).toContain('if (props.hideMinimizedDock || props.unifiedDockMode) return liveAnnouncerNode;');
    expect(liveDock).toContain('data-live-dock-transport={liveTransportLabel}');
    expect(liveDock).toContain('data-live-dock-connection-drawer="true"');

    for (const host of HOSTS) {
      const src = readFileSync(host, 'utf8');
      expect(src, host).toContain('const [p2pLiveAdapter, setP2pLiveAdapter] = useState(null);');
      expect(src, host).toContain('unifiedDockMode: true,');
      expect(src, host).toContain('const isP2pUnifiedMode = !activeSessionCode && !!(p2pLiveAdapter && p2pLiveAdapter.code);');
      expect(src, host).toContain("const liveTransportLabel = isP2pUnifiedMode ? 'Direct P2P' : (mbLive ? 'Class Mailbox' : 'Firebase');");
    }
  });

  it('keeps ShareSessionSurfaces theme selector balanced with RTL logical positioning, disabled states, and 44px roster remove buttons', () => {
    const shareSurfaces = readFileSync('view_share_session_surfaces_source.jsx', 'utf8');
    expect(shareSurfaces).toContain('[data-reading-theme="highContrast"])');
    expect(shareSurfaces).toContain('button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important;');
    expect(shareSurfaces).toContain('[data-share-close]{inset-inline-end:0.75rem}');
    expect(shareSurfaces).toContain('[data-mailbox-title]{padding-inline-end:3.75rem}');
    expect(shareSurfaces).not.toMatch(/\btext-left\b/);
    expect(shareSurfaces).not.toMatch(/\bml-[145]\b/);
    expect(shareSurfaces).toContain('ms-1 min-h-11 rounded border px-2.5 py-1 text-xs font-bold');
    expect(shareSurfaces).toContain('data-allo-qr-preserve="true" role="img" aria-label={t(\'mailbox.qr_aria\')');
  });
});
