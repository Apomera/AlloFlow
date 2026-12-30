// Live Class Mailbox transport. Loaded on first session, shared by both roles.
// React owns each subscription's lifetime. Session refs and mutable host
// services are read at use time, including after asynchronous transfers.
(function () {
  'use strict';
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.MailboxLive) return;

  function _ensureMailboxLiveA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-mailbox-live-a11y-css')) return;
    try {
      const st = document.createElement('style');
      st.id = 'allo-mailbox-live-a11y-css';
      st.textContent =
        '[data-mailbox-live-ui="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible, .allo-mailbox-live :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }\n' +
        '@media (prefers-reduced-motion: reduce) { [data-mailbox-live-ui="true"], [data-mailbox-live-ui="true"] *, .allo-mailbox-live, .allo-mailbox-live * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }\n' +
        '@media (forced-colors: active) { [data-mailbox-live-ui="true"], .allo-mailbox-live { background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; } [data-mailbox-live-ui="true"] :where(button, summary, input, select), .allo-mailbox-live :where(button, summary, input, select) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; } [data-mailbox-live-ui="true"] :focus-visible, .allo-mailbox-live :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } }';
      document.head.appendChild(st);
    } catch (_) {}
  }

  function _announceMailboxLiveStatus(message) {
    const text = typeof message === 'string' ? message.trim() : '';
    if (!text) return;
    try {
      if (typeof document !== 'undefined' && document.body) {
        let region = document.getElementById('allo-mailbox-live-status');
        if (!region) {
          region = document.createElement('div');
          region.id = 'allo-mailbox-live-status';
          region.setAttribute('role', 'status');
          region.setAttribute('aria-live', 'polite');
          region.setAttribute('aria-atomic', 'true');
          region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
          document.body.appendChild(region);
        }
        region.textContent = '';
        region.textContent = text;
      }
      if (typeof window !== 'undefined' && typeof window.announceToSR === 'function') window.announceToSR(text);
    } catch (_) {}
  }
  _ensureMailboxLiveA11yCss();

  function tr(tFn, key, fallback, params) {
    const val = typeof tFn === 'function' ? (params ? tFn(key, params) : tFn(key)) : '';
    if (typeof val === 'string' && val && val !== key) return val;
    if (!params || typeof fallback !== 'string') return fallback;
    return fallback.replace(/\{([^{}\r\n]+)\}/g, (tok, k) => (Object.prototype.hasOwnProperty.call(params, k) ? String(params[k]) : tok));
  }

  async function compressImage(rawUrl) {
    if (typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (/^https:\/\/\S+$/i.test(trimmed)) return trimmed.slice(0, 4096);
    if (!/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) return null;
    if (trimmed.length <= 180000 || typeof document === 'undefined' || typeof Image === 'undefined') {
        return trimmed.length <= 1100000 ? trimmed : null;
    }
    try {
        const img = await new Promise((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = reject;
            el.src = trimmed;
        });
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
        canvas.height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return trimmed.length <= 1100000 ? trimmed : null;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const jpg = canvas.toDataURL('image/jpeg', 0.78);
        return jpg.length <= 1100000 ? jpg : canvas.toDataURL('image/jpeg', 0.58);
    } catch (_) {
        return trimmed.length <= 1100000 ? trimmed : null;
    }
  }

  async function sendImage(deps, channel, imagePayload, isCurrent) {
    const {
      _alloEncodeAlloPack, _alloSplitPackChunks, _alloDcSendDrained,
    } = deps;
    if (!channel || channel.readyState !== 'open' || !imagePayload?.dataUrl) return false;
    const encoded = await _alloEncodeAlloPack(JSON.stringify({
        sceneImage: imagePayload.dataUrl,
        turnCount: imagePayload.turnCount || 0,
        sceneHash: imagePayload.sceneHash || '',
    }));
    if (isCurrent && !isCurrent()) return false;
    const parts = _alloSplitPackChunks(encoded);
    const rid = 'AI' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    for (let i = 0; i < parts.length; i += 1) {
        if (isCurrent && !isCurrent()) return false;
        await _alloDcSendDrained(channel, JSON.stringify({ kind: 'adv_img', rid, part: i + 1, of: parts.length, data: parts[i] }), 4 * 1024 * 1024, isCurrent);
    }
    return true;
  }

  async function broadcastImage(deps, force = false) {
    const {
      isTeacherMode, mbLive, activeView, adventureState, _alloQuickHash, liveAdventureP2pImageSigRef,
      liveAdventureSceneImageRef, mbPeersRef, _mbSendAdventureSceneImageToChannel,
    } = deps;
    if (!isTeacherMode || !mbLive || activeView !== 'adventure') return 0;
    const rawUrl = adventureState?.sceneImage;
    if (!rawUrl || typeof rawUrl !== 'string') return 0;
    const turnCount = Math.max(0, Number(adventureState?.turnCount) || 0);
    const sceneHash = _alloQuickHash(String(adventureState?.currentScene?.text || ''));
    const sig = String(mbLive.code || '') + '|' + turnCount + '|' + sceneHash + '|' + _alloQuickHash(rawUrl);
    if (!force && liveAdventureP2pImageSigRef.current === sig) return 0;
    const dataUrl = await compressImage(rawUrl);
    if (!dataUrl) return 0;
    const imagePayload = { key: turnCount + '|' + sceneHash, dataUrl, turnCount, sceneHash };
    liveAdventureSceneImageRef.current = imagePayload;
    liveAdventureP2pImageSigRef.current = sig;
    const openPeers = Object.entries(mbPeersRef.current || {}).filter(([, peer]) => peer.dc && peer.dc.readyState === 'open');
    let sent = 0;
    for (const [, peer] of openPeers) {
        try {
            if (await _mbSendAdventureSceneImageToChannel(peer.dc, imagePayload)) sent += 1;
        } catch (_) {}
    }
    return sent;
  }

  function syncPack(deps) {
    const {
      mbLive, isTeacherMode, mbConfig, activeSessionAppId, _alloSessionSyncTrace,
      createLiveSessionRetryController, enqueueLiveSessionResourcePublish,
      mailboxResourcePublishQueuesRef, _alloStudentSafeResources, history, prepareMailboxResourceImages,
      mbPackItemsRef, TEACHER_ONLY_TYPES, _alloProjectStudentActivityResource, mbSentPacksRef,
      _alloQuickHash, _alloSerializeResourceForStudentPack, _mbPushOneResource, warnLog,
      _alloMailboxCallWithRetry, mbHostedPackFpRef, mbLivePackRef, generateUUID, _alloRandomToken,
      _alloEncodeAlloPack, _alloSplitPackChunks, db, _alloWithoutTeacherReviewCopies,
    } = deps;
    let cancelled = false;
    const isCurrent = () => !cancelled;
    const assertCurrent = () => { if (cancelled) { const error = new Error('Mailbox publication superseded'); error.name = 'AbortError'; throw error; } };
    const sessionKey = JSON.stringify([mbConfig.url, activeSessionAppId, mbLive.code]);
    const traceSession = (event, detail) => _alloSessionSyncTrace(event, { ...detail, sessionPath: 'artifacts/' + activeSessionAppId + '/public/data/sessions/' + mbLive.code });
    const retry = createLiveSessionRetryController({
        publish: () => enqueueLiveSessionResourcePublish({ queues: mailboxResourcePublishQueuesRef.current, sessionKey, publish: async () => {
            assertCurrent();
            const candidates = _alloStudentSafeResources(history);
            for (const item of candidates) { assertCurrent(); await prepareMailboxResourceImages(item); }
            assertCurrent();
            mbPackItemsRef.current = candidates;
            // Unified content channel (SessionTransport stage 2): the pack
            // CYCLE ALGORITHM (removals, fingerprint dedupe with per-item
            // failure isolation, fingerprint-gated hosted-pack refresh) now
            // lives in the module; this host supplies only the primitives.
            const _stMb = window.AlloModules && window.AlloModules.SessionTransport;
            if (_stMb && typeof _stMb.createMailboxTransport === 'function' && typeof _stMb.runMailboxPackCycle === 'function') {
                const transport = _stMb.createMailboxTransport({
                    teacherOnlyTypes: TEACHER_ONLY_TYPES,
                    projectStudentActivityResource: _alloProjectStudentActivityResource,
                    seen: mbSentPacksRef.current,
                    isCurrent,
                    fingerprint: (item) => _alloQuickHash(JSON.stringify(_alloSerializeResourceForStudentPack(item)) || ''),
                    packFingerprint: (items) => _alloQuickHash(items.map(it => it.id + ':' + (_alloQuickHash(JSON.stringify(_alloSerializeResourceForStudentPack(it)) || '') || '')).join('|')),
                    pushItem: (item) => _mbPushOneResource(item, { open: false, quiet: true, isCurrent }),
                    onItemError: (item, itemErr) => warnLog('Mailbox pack sync: one resource failed, continuing:', itemErr?.message),
                    sendRemovals: (ids) => _alloMailboxCallWithRetry(mbConfig.url, { a: 'send', admin: mbConfig.admin, c: mbLive.code, from: 'teacher', box: 'down', v: { kind: 'res-remove', ids } }),
                    getHostedFp: () => mbHostedPackFpRef.current,
                    setHostedFp: (fp) => { mbHostedPackFpRef.current = fp; },
                    hostPack: async (items) => {
                        if (String(mbConfig.admin).startsWith('lite1_')) return null;
                        assertCurrent();
                        if (!mbLivePackRef.current) mbLivePackRef.current = { id: 'PK-' + generateUUID(), k: _alloRandomToken(16) };
                        const { id, k } = mbLivePackRef.current;
                        const packet = deps.stripUndefined({ v: 1, kind: 'assignment', currentResourceId: items[0]?.id || null, resources: items.map(it => _alloSerializeResourceForStudentPack(it)).filter(Boolean) });
                        const encoded = await _alloEncodeAlloPack(JSON.stringify(packet));
                        const parts = _alloSplitPackChunks(encoded);
                        for (let i = 0; i < parts.length; i += 1) {
                            assertCurrent();
                            await _alloMailboxCallWithRetry(mbConfig.url, { a: 'putpack', admin: mbConfig.admin, id, k, part: i + 1, of: parts.length, title: 'Live pack', data: parts[i] });
                        }
                        return { id, k };
                    },
                    publishPackRef: async (ref) => {
                        assertCurrent();
                        const sessionRef = deps.doc(db, 'artifacts', activeSessionAppId, 'public', 'data', 'sessions', mbLive.code);
                        await deps.updateDoc(sessionRef, { packRef: { id: ref.id, k: ref.k, n: ref.n, t: ref.t } });
                    },
                    onPackRefError: (prefErr) => warnLog('packRef publish failed:', prefErr?.message),
                    trace: traceSession,
                });
                return transport.publishResources(_alloWithoutTeacherReviewCopies(history));
            }
            traceSession('sync:transport-unavailable', { channel: 'mailbox' });
            throw new Error('SessionTransport module is not loaded yet');
        } }),
        onError: e => {
            traceSession('sync:write-failed', { channel: 'mailbox', code: String(e?.code || 'pack-sync-failed').slice(0, 80) });
            warnLog('Mailbox auto pack sync failed:', e?.message);
        },
        onRetry: detail => traceSession('mailbox:retry-scheduled', detail),
    });
    return () => { cancelled = true; retry.dispose(); };
  }

  function pollTeacher(deps) {
    const {
      mbLive, mbConfig, setMbRoster, mbPeersRef, setMbHwEvidence, _alloMailboxRtcConfig, _alloMbNudge,
      setP2pAdventureProposals, p2pAdventureBallotRef, setP2pAdventureBallotVotes, mbPackItemsRef,
      prepareMailboxResourceImages, _alloEncodeAlloPack, _alloSplitPackChunks, _alloDcSendDrained,
      liveAdventureSceneImageRef, _mbSendAdventureSceneImageToChannel, warnLog, _alloWaitIceComplete,
      _alloMailboxCallWithRetry, mbUpCursorRef, _alloMbRecvDocPs, _alloMailboxCall, setMbNow,
      _alloMbRecvDocsDelivered, setMbLive, ALLO_MB_LIVE_KEY, setMbStatus, t, _alloNextPollDelay,
      _alloMbReadDelay, _alloMbSetNudgeSender, _mbCloseTeacherPeers, removedLiveStudentsRef, getActiveLiveTimer, getLiveTimerVersion, getAttentionPaused,
    } = deps;
    let cancelled = false;
    let timer = null;
    let polling = false;
    let pollAgain = false;
    let errorCount = 0;
    let lastActivity = Date.now();
    const applyStudentUpdate = (v, at) => {
        if (cancelled || !v || v.kind !== 'student' || !v.uid) return;
        if (removedLiveStudentsRef?.current?.has(String(v.uid))) return;
        setMbRoster(prev => ({ ...prev, [v.uid]: { ...(prev[v.uid] || {}), name: String(v.name || 'Student').slice(0, 40), hand: !!v.hand, at: at || Date.now(), rtc: (mbPeersRef.current[v.uid]?.dc?.readyState === 'open') } }));
    };
    // Phase 2 return path: homework evidence reported by the student's DEVICE (formative,
    // never a grade). Keyed uid+directionsId so a re-send with more goals done replaces
    // the earlier snapshot instead of duplicating it.
    const applyHwEvidence = (v) => {
        if (cancelled || !v || v.kind !== 'hw-evidence' || !v.uid || !v.directionsId) return;
        const raw = v.boardEvidence;
        const labels = values => Array.isArray(values) ? values.slice(0, 6)
            .filter(x => typeof x === 'string').map(x => x.trim().slice(0, 120)).filter(Boolean) : [];
        const mode = raw?.response?.mode;
        const answer = mode === 'written' && typeof raw.response.answer === 'string' ? raw.response.answer.trim().slice(0, 1000) : '';
        const boardEvidence = raw && Number.isInteger(raw.required) && raw.required > 0 && raw.required <= 6 ? {
            required: raw.required, observed: labels(raw.observed), paper: labels(raw.paper), reported: labels(raw.reported),
            unavailable: raw.unavailable === true,
            ...(answer || ['spoken', 'visual', 'paper'].includes(mode) ? { response: { mode, answer } } : {}),
        } : null;
        setMbHwEvidence(prev => ({
            ...prev,
            [v.uid + '|' + v.directionsId]: {
                uid: String(v.uid).slice(0, 60),
                name: String(v.name || 'Student').slice(0, 40),
                directionsId: String(v.directionsId).slice(0, 60),
                title: String(v.title || 'Homework').slice(0, 140),
                doneCount: Math.max(0, Number(v.doneCount) || 0),
                total: Math.max(0, Number(v.total) || 0),
                xpEarned: Math.max(0, Number(v.xpEarned) || 0),
                // confirmed=false means the student ticked it themselves. Older
                // students' devices send no flag at all; treat that as unconfirmed
                // rather than silently promoting it to device-observed.
                objectives: (Array.isArray(v.objectives) ? v.objectives : []).slice(0, 20).map(o => ({ label: String(o && o.label || '').slice(0, 80), kind: String(o && o.kind || '').slice(0, 10), done: !!(o && o.done), confirmed: !!(o && o.kind !== 'manual' && o.confirmed === true) })),
                ...(boardEvidence ? { boardEvidence } : {}),
                ...(v.choice && typeof v.choice === 'object' && v.choice.label ? { choice: { resourceId: String(v.choice.resourceId || '').slice(0, 120), label: String(v.choice.label).slice(0, 120) } } : {}),
                at: Date.now(),
            },
        }));
    };
    const answerRtcOffer = async (v) => {
        const uid = String(v.uid || '');
        if (cancelled || !uid || !v.sdp || v.sdp.type !== 'offer' || typeof RTCPeerConnection !== 'function') return;
        if (removedLiveStudentsRef?.current?.has(uid)) return;
        const existing = mbPeersRef.current[uid];
        // Re-offer replaces the old peer (student reconnected/refreshed).
        if (mbPeersRef.current[uid] === existing) delete mbPeersRef.current[uid];
        if (existing) { try { existing.dc?.close(); } catch (_) {} try { existing.pc?.close(); } catch (_) {} }
        let peer = null;
        try {
            const pc = new RTCPeerConnection(_alloMailboxRtcConfig());
            peer = { pc, dc: null };
            const isCurrentPeer = () => !cancelled && mbPeersRef.current[uid] === peer;
            mbPeersRef.current[uid] = peer;
            pc.ondatachannel = (ev) => {
                if (!isCurrentPeer()) { try { ev.channel?.close(); } catch (_) {} return; }
                peer.dc = ev.channel;
                const channel = peer.dc;
                const isCurrentChannel = () => isCurrentPeer() && peer.dc === channel;
                let lastTimerProbe = 0;
                peer.dc.onmessage = (msgEv) => {
                    if (!isCurrentChannel()) return;
                    try {
                        const parsed = JSON.parse(msgEv.data);
                        // Bridge nudge: a student just wrote to the session
                        // doc store — pull it now, not on the next poll.
                        if (parsed && parsed.kind === 'sdocv') { _alloMbNudge(); return; }
                        if (parsed && parsed.kind === 'live_timer_probe') {
                            const now = Date.now();
                            if (Number.isSafeInteger(parsed.at) && parsed.at > 0 && now - lastTimerProbe >= 250 && typeof getActiveLiveTimer === 'function') {
                                lastTimerProbe = now;
                                channel.send(JSON.stringify({ kind: 'live_timer', timer: getActiveLiveTimer() || null, at: getLiveTimerVersion?.() || 0, sentAt: now, echo: parsed.at }));
                            }
                            return;
                        }
                        if (parsed && parsed.kind === 'hw-evidence') { applyHwEvidence(parsed); return; }
                        if (parsed && parsed.kind === 'adv_proposal' && typeof parsed.text === 'string' && parsed.text.trim()) {
                            const entry = {
                                id: String(parsed.id || ('P' + Date.now().toString(36))).slice(0, 40),
                                uid: String(parsed.uid || uid || 'student').slice(0, 60),
                                name: String(parsed.name || 'Student').slice(0, 40),
                                text: parsed.text.trim().slice(0, 280),
                            };
                            setP2pAdventureProposals(prev => [...prev.filter(p => p.id !== entry.id), entry].slice(-50));
                            return;
                        }
                        if (parsed && parsed.kind === 'adv_ballot_vote' && Array.isArray(parsed.ranking)) {
                            const activeBallot = p2pAdventureBallotRef.current;
                            if (activeBallot && activeBallot.open && String(parsed.roundId || '') === String(activeBallot.roundId || '')) {
                                const voterKey = String(parsed.uid || uid || 'student').slice(0, 60);
                                const cleanRanking = parsed.ranking.map(Number).filter(Number.isInteger).slice(0, 3);
                                if (cleanRanking.length) {
                                    setP2pAdventureBallotVotes(prev => ({ ...prev, [voterKey]: cleanRanking }));
                                }
                            }
                            return;
                        }
                        applyStudentUpdate(parsed, Date.now());
                    } catch (_) {}
                };
                peer.dc.onopen = () => {
                    if (!isCurrentChannel()) return;
                    setMbRoster(prev => (prev[uid] ? { ...prev, [uid]: { ...prev[uid], rtc: true, at: Date.now() } } : prev));
                    // Late-joiner welcome: hand this student the current
                    // pack directly over their own channel — covers joins
                    // after the 45-minute mailbox replay window without
                    // re-spamming the mailbox for the whole class.
                    (async () => {
                        try {
                            for (const item of (mbPackItemsRef.current || [])) {
                                if (!isCurrentChannel()) return;
                                const packItem = await prepareMailboxResourceImages(item);
                                if (!isCurrentChannel()) return;
                                if (!packItem) continue;
                                const encoded = await _alloEncodeAlloPack(JSON.stringify(packItem));
                                if (!isCurrentChannel()) return;
                                const parts = _alloSplitPackChunks(encoded);
                                const rid = 'W' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
                                for (let i = 0; i < parts.length; i += 1) {
                                    if (!isCurrentChannel()) return;
                                    await _alloDcSendDrained(channel, JSON.stringify({ kind: 'res', rid, part: i + 1, of: parts.length, data: parts[i], open: false, quiet: true }), 4 * 1024 * 1024, isCurrentChannel);
                                }
                            }
                            if (isCurrentChannel() && liveAdventureSceneImageRef.current?.dataUrl) {
                                await _mbSendAdventureSceneImageToChannel(channel, liveAdventureSceneImageRef.current, isCurrentChannel);
                            }
                            if (isCurrentChannel() && p2pAdventureBallotRef.current?.open) {
                                try { channel.send(JSON.stringify({ kind: 'adv_ballot', ...p2pAdventureBallotRef.current })); } catch (_) {}
                            }
                            if (isCurrentChannel() && typeof getActiveLiveTimer === 'function') {
                                const activeTimer = getActiveLiveTimer();
                                if (activeTimer && (activeTimer.paused || activeTimer.endsAt > Date.now())) {
                                    try { channel.send(JSON.stringify({ kind: 'live_timer', timer: activeTimer, at: getLiveTimerVersion?.() || 0, sentAt: Date.now() })); } catch (_) {}
                                }
                            }
                            if (isCurrentChannel() && typeof getAttentionPaused === 'function' && getAttentionPaused()) {
                                try { channel.send(JSON.stringify({ kind: 'attention_pause', paused: true })); } catch (_) {}
                            }
                        } catch (welcomeErr) {
                            if (!isCurrentChannel()) return;
                            warnLog('Welcome pack send failed (mailbox replay still covers them):', welcomeErr?.message);
                        }
                    })();
                };
                peer.dc.onclose = () => {
                    if (!isCurrentChannel()) return;
                    setMbRoster(prev => (prev[uid] ? { ...prev, [uid]: { ...prev[uid], rtc: false } } : prev));
                };
            };
            await pc.setRemoteDescription(v.sdp);
            if (!isCurrentPeer()) return;
            const answer = await pc.createAnswer();
            if (!isCurrentPeer()) return;
            await pc.setLocalDescription(answer);
            if (!isCurrentPeer()) return;
            await _alloWaitIceComplete(pc);
            if (!isCurrentPeer()) return;
            await _alloMailboxCallWithRetry(mbConfig.url, { a: 'send', admin: mbConfig.admin, c: mbLive.code, from: 'teacher', box: 'down', v: { kind: 'rtc', to: uid, ...(typeof v.offerId === 'string' ? { offerId: v.offerId.slice(0, 120) } : {}), sdp: pc.localDescription } });
        } catch (rtcErr) {
            if (cancelled || (peer && mbPeersRef.current[uid] !== peer)) return;
            warnLog('RTC answer failed (student stays on mailbox polling):', rtcErr?.message);
        }
    };
    const poll = async () => {
        if (cancelled) return;
        if (polling) { pollAgain = true; return; }
        polling = true;
        try {
            // Fold the session-doc watch list into the poll we already make
            // (one request, not two); the bridge pump idles while this feeds.
            const pollPayload = { a: 'recv', admin: mbConfig.admin, c: mbLive.code, box: 'up', since: String(mbUpCursorRef.current) };
            const bridgePs = _alloMbRecvDocPs();
            if (bridgePs && bridgePs.length) pollPayload.ps = bridgePs;
            const requestedAt = Date.now();
            const res = await _alloMailboxCall(mbConfig.url, pollPayload);
            if (cancelled) return;
            errorCount = 0;
            setMbNow(res.t || Date.now());
            if (Array.isArray(res.docs)) _alloMbRecvDocsDelivered(res.docs, requestedAt);
            const box = res.b && res.b.up;
            // Self-heal: if the server's sequence counter was evicted and
            // restarted below our cursor, replay from 0 (roster updates are
            // idempotent, resources dedup by rid).
            if (box && typeof box.latest === 'number' && box.latest < mbUpCursorRef.current) {
                mbUpCursorRef.current = 0;
            } else if (box) {
                mbUpCursorRef.current = box.n || mbUpCursorRef.current;
                if (Array.isArray(box.m) && box.m.length) {
                    lastActivity = Date.now();
                    for (const entry of box.m) {
                        if (cancelled) return;
                        const msg = entry && entry[1];
                        const v = msg && msg.v;
                        if (!v) continue;
                        if (v.kind === 'student') applyStudentUpdate(v, msg.t);
                        else if (v.kind === 'hw-evidence') applyHwEvidence(v);
                        else if (v.kind === 'rtc') await answerRtcOffer(v);
                    }
                }
            }
        } catch (e) {
            if (cancelled) return;
            if (String(e?.code || '').includes('no-session')) {
                cancelled = true;
                setMbLive(null);
                try { localStorage.removeItem(ALLO_MB_LIVE_KEY); } catch (_) {}
                setMbStatus((t('mailbox.expired_session') || 'The live session expired or was ended.'));
                return;
            }
            errorCount = Math.min(errorCount + 1, 3);
        } finally {
            polling = false;
        }
        if (!cancelled) {
            const hidden = typeof document !== 'undefined' && document.hidden;
            if (timer) clearTimeout(timer);
            const delay = pollAgain ? 50 : _alloNextPollDelay({ idleMs: Date.now() - lastActivity, errorCount, hidden, hiddenMs: 15000, longIdlePollMs: 15000 });
            timer = setTimeout(poll, Math.max(delay, _alloMbReadDelay()));
            pollAgain = false;
        }
    };
    const requestPoll = (delay) => {
        if (cancelled) return;
        if (polling) { pollAgain = true; return; }
        if (timer) clearTimeout(timer);
        timer = setTimeout(poll, Math.max(delay, _alloMbReadDelay()));
    };
    const onVisible = () => {
        if (typeof document !== 'undefined' && !document.hidden && !cancelled) {
            requestPoll(100);
        }
    };
    try { document.addEventListener('visibilitychange', onVisible); } catch (_) {}
    // Network return / bfcache restore: same instant re-poll as a wake, so
    // the roster and student signals recover without waiting out backoff.
    const onNetBack = () => requestPoll(300);
    const onPageShow = (event) => { if (event && event.persisted) onNetBack(); };
    try { window.addEventListener('online', onNetBack); window.addEventListener('pageshow', onPageShow); } catch (_) {}
    // Bridge nudge fan-out: the teacher's own session-doc writes ping every
    // connected student's channel so their pumps pull immediately.
    _alloMbSetNudgeSender(follow => {
        if (cancelled) return;
        Object.values(mbPeersRef.current || {}).forEach(peer => {
            if (peer.dc && peer.dc.readyState === 'open') {
                try { peer.dc.send(JSON.stringify({ kind: 'sdocv', follow: follow || undefined })); } catch (_) {}
            }
        });
    });
    poll();
    return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
        _alloMbSetNudgeSender(null);
        try { document.removeEventListener('visibilitychange', onVisible); } catch (_) {}
        try { window.removeEventListener('online', onNetBack); window.removeEventListener('pageshow', onPageShow); } catch (_) {}
        _mbCloseTeacherPeers();
    };
  }

  async function applyDownPayload(deps, v) {
    const {
      _alloMbApplyFollow, hydratedHistoryRef, mbReceivedRevisionRef, _alloQuickHash,
      _alloSerializeResourceForStudentPack, _alloMbNudge, addToast, t, setMbStudent,
      _alloStudentSafeResources, mbLive, setHomeworkShelf, warnLog, setPendingQrAssignmentResource,
      _alloMarkRemovedResChunks, mbChunkStoreRef, setReceivedDeliveryResources, setHistory,
      setP2pAdventureBallot, _alloCollectResChunk, _alloDecodeAlloPack, liveAdventureSceneImageRef,
      setAdventureState, _alloFinishResChunk, setMbResourceReceiveError, _alloMbStoreAndFire,
      mbStudentCursorRef,
    } = deps;
    if (!v) return;
    if (v.kind === 'sdocv') {
        if (_alloMbApplyFollow(v.follow, (id, fp) => {
            const resource = hydratedHistoryRef.current.find(item => item?.id === id);
            return resource && (mbReceivedRevisionRef.current.get(resource)
                || _alloQuickHash(JSON.stringify(_alloSerializeResourceForStudentPack(resource)))) === fp;
        })) return;
        // Bridge nudge over the data channel: the teacher just wrote to the
        // session doc store — pull it soon (jittered: the nudge reaches the
        // whole class at once, and simultaneous pulls collide with Apps
        // Script's concurrency ceiling).
        _alloMbNudge();
        return;
    }
    if (v.kind === 'end') {
        const endMsg = tr(t, 'toasts.teacher_ended_live_session', 'The teacher ended this live session.');
        addToast(endMsg, 'info');
        _announceMailboxLiveStatus(endMsg);
        if (typeof deps.onEndedFromSession === 'function') deps.onEndedFromSession();
        else setMbStudent(null);
        return;
    }
    if (v.kind === 'removed_from_session') {
        if (typeof deps.onRemovedFromSession === 'function') {
            deps.onRemovedFromSession();
        } else {
            const removedMsg = tr(t, 'toasts.removed_from_live_session', 'Your teacher removed you from this live session.');
            addToast(removedMsg, 'warning');
            _announceMailboxLiveStatus(removedMsg);
            setMbStudent(null);
        }
        return;
    }
    if (v.kind === 'live_timer') {
        if (typeof deps.setLiveSessionTimer === 'function') {
            deps.setLiveSessionTimer(v.timer || null, { at: v.at, sentAt: v.sentAt, echo: v.echo });
        }
        return;
    }
    if (v.kind === 'attention_pause') {
        if (typeof deps.setLiveAttentionPaused === 'function') deps.setLiveAttentionPaused(!!v.paused);
        return;
    }
    if (v.kind === 'takehome') {
        // Take-Home Pack v1: persist the CURRENT student-safe pack to this device so it
        // survives the session (IndexedDB via storageDB — stable-origin). The pack channel
        // already delivered/self-healed the resources; this message only flips persistence.
        const items = _alloStudentSafeResources(hydratedHistoryRef.current || []);
        if (!items.length) { addToast(t('takehome.empty_pack') || 'Your teacher sent homework, but no resources have arrived yet — stay connected a moment and ask them to resend.', 'info'); return; }
        const shelf = {
            v: 1,
            savedAt: new Date().toISOString(),
            code: (typeof mbLive === 'object' && mbLive) ? (mbLive.code || null) : null,
            title: String(v.title || '').slice(0, 140) || 'Homework',
            note: String(v.note || '').slice(0, 2000),
            resources: items,
        };
        try {
            const ok = await deps.storageDB.set('allo_homework_shelf_v1', shelf);
            if (ok === false) throw new Error('storage unavailable');
            setHomeworkShelf(shelf);
            addToast(tr(t, 'takehome.saved', '📥 {title} saved to THIS device ({count} resources). Open AlloFlow at home to continue — no code needed.', { title: shelf.title || 'saved pack', count: items.length }), 'success');
        } catch (persistErr) {
            // Honest fallback (shared/locked-down devices): storage refused — offer the file.
            warnLog('Take-home persist failed', persistErr);
            setHomeworkShelf(shelf); // in-memory for this visit so the banner's download button works
            addToast(t('takehome.save_failed') || 'This device would not save the homework — use the Download button on the homework banner to keep a file copy.', 'warning');
        }
        return;
    }
    if (v.kind === 'packdone') {
        const packMsg = tr(t, 'mailbox.pack_shared', 'Your teacher shared {count} resources — explore them in your pack.', { count: v.count || 'new' });
        addToast(packMsg, 'success');
        _announceMailboxLiveStatus(packMsg);
        return;
    }
    if (v.kind === 'res-remove' && Array.isArray(v.ids)) {
        setPendingQrAssignmentResource(current => current && v.ids.includes(current.id) ? null : current);
        _alloMarkRemovedResChunks(mbChunkStoreRef.current, v.ids);
        setReceivedDeliveryResources(prev => prev.filter(item => !v.ids.includes(item.id)));
        setHistory(prev => {
            const next = (Array.isArray(prev) ? prev : []).filter(item => item && !v.ids.includes(item.id));
            hydratedHistoryRef.current = next;
            return next;
        });
        return;
    }
    if (v.kind === 'adv_ballot') {
        if (v.open && Array.isArray(v.options) && v.options.length >= 2) {
            setP2pAdventureBallot({
                open: true,
                roundId: String(v.roundId || ''),
                mode: v.mode === 'single' ? 'single' : 'ranked3',
                options: v.options.map(o => String(o || '').trim().slice(0, 280)).filter(Boolean).slice(0, 12),
                timerEndsAt: Number(v.timerEndsAt) || null,
            });
        } else {
            setP2pAdventureBallot(null);
        }
        return;
    }
    if (v.kind === 'adv_img') {
        const store = mbChunkStoreRef.current || (mbChunkStoreRef.current = { parts: {}, applied: new Set() });
        const assembled = _alloCollectResChunk(store, v);
        if (!assembled) return;
        const pending = store.pending[v.rid];
        try {
            const payload = JSON.parse(await _alloDecodeAlloPack(assembled) || 'null');
            const rawUrl = typeof payload?.sceneImage === 'string' ? payload.sceneImage.trim() : '';
            const safeUrl = (/^(?:data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+|https:\/\/\S+)$/i.test(rawUrl) && rawUrl.length <= 1200000) ? rawUrl : null;
            if (!safeUrl) throw new Error('Invalid adventure scene image payload');
            if (mbChunkStoreRef.current !== store || store.pending?.[v.rid] !== pending) return;
            const imgTurn = Math.max(0, Number(payload.turnCount) || 0);
            const imgSceneHash = String(payload.sceneHash || '');
            liveAdventureSceneImageRef.current = { key: imgTurn + '|' + imgSceneHash, dataUrl: safeUrl, turnCount: imgTurn, sceneHash: imgSceneHash };
            setAdventureState(prev => {
                const prevTurn = Math.max(0, Number(prev?.turnCount) || 0);
                const prevHash = _alloQuickHash(String(prev?.currentScene?.text || ''));
                if (prev?.currentScene && imgSceneHash && prevHash && prevHash !== imgSceneHash && prevTurn !== imgTurn) return prev;
                return { ...prev, sceneImage: safeUrl, isImageLoading: false };
            });
            _alloFinishResChunk(store, v.rid, true, pending);
        } catch (_) {
            if (mbChunkStoreRef.current === store && store.pending?.[v.rid] === pending) {
                _alloFinishResChunk(store, v.rid, false, pending);
            }
        }
        return;
    }
    if (v.kind === 'res') {
        const store = mbChunkStoreRef.current || (mbChunkStoreRef.current = { parts: {}, applied: new Set() });
        const assembled = _alloCollectResChunk(store, v);
        if (!assembled) return;
        const pending = store.pending[v.rid];
        try {
            let resource = JSON.parse(await _alloDecodeAlloPack(assembled) || 'null');
            const receivedResourceId = resource && resource.id;
            const receivedFingerprint = resource && _alloQuickHash(JSON.stringify(resource));
            // Pair expansion can prepend an original. Preserve the identity
            // that this message actually delivered and requested to open.
            resource = _alloStudentSafeResources([resource]).find(item => item.id === receivedResourceId);
            if (!resource) throw new Error('The transferred resource is not a valid student resource');
            if (mbChunkStoreRef.current !== store || store.pending?.[v.rid] !== pending) return;
            if (pending.removalOverflow || pending.removedIds?.has(resource.id)) {
                _alloFinishResChunk(store, v.rid, true, pending);
                setMbResourceReceiveError(Object.keys(store.failures || {}).length > 0);
                return;
            }
            // Keep the wire fingerprint, even if the local copy needs a workspace identity.
            if (deps.identifyReceivedResource) resource = deps.identifyReceivedResource(resource);
            mbReceivedRevisionRef.current.set(resource, receivedFingerprint);
            setReceivedDeliveryResources(prev => [...prev.filter(item => item.id !== resource.id), resource]);
            hydratedHistoryRef.current = [...hydratedHistoryRef.current.filter(item => item && item.id !== resource.id), resource];
            setHistory(prev => {
                const rest = (Array.isArray(prev) ? prev : []).filter(item => item && item.id !== resource.id);
                const next = [...rest, resource];
                // The pack IS the mailbox session's resource pool: keep the ref
                // the session-doc consumers read (sync jump, group/individual
                // pushes) pointing at it. Idempotent under double invocation.
                hydratedHistoryRef.current = next;
                return next;
            });
            // open=false delivers quietly into the pack (async-mode share);
            // open=true (default) follows the teacher like sync mode.
            if (v.open !== false) setPendingQrAssignmentResource(resource);
            else {
                // The session instruction can beat the final resource chunk.
                // Retry only this learner's effective target. The router still
                // owns revision checks and consumes each activity just once.
                const bridge = deps._alloMbBridgeState;
                const session = bridge?.docs.get('s');
                const data = session?.d;
                const learner = data?.roster?.[bridge.uid];
                const organizer = data?.interactiveOrganizer;
                const target = organizer?.type && organizer.resourceId
                    || learner?.resourceId
                    || (learner?.groupId && data?.groups?.[learner.groupId]?.resourceId)
                    || (data?.mode === 'sync' && data.currentResourceId);
                if (target && String(target) === String(resource.id)) _alloMbStoreAndFire('s', session);
            }
            _alloFinishResChunk(store, v.rid, true, pending);
            setMbResourceReceiveError(Object.keys(store.failures || {}).length > 0);
            if (!v.quiet) addToast(tr(t, 'toasts.teacher_shared_resource', 'Your teacher shared: {title}', { title: resource.title || resource.type }), 'success');
        } catch (decodeErr) {
            if (mbChunkStoreRef.current !== store || store.pending?.[v.rid] !== pending) return;
            _alloFinishResChunk(store, v.rid, false, pending);
            setMbResourceReceiveError(true);
            if ((store.failures?.[v.rid]?.count || 0) < 3) mbStudentCursorRef.current = 0;
            warnLog('Mailbox resource decode failed', decodeErr);
        }
    }
  }

  function pollStudent(deps) {
    const {
      mbStudent, _alloMbStallTracker, setMbStudentStalled, mbNicknameRef, mbHandRef, mbRtcRef,
      _alloMailboxCallWithRetry, mbAnnounceRef, warnLog, _alloMbSetNudgeSender, mbStudentCursorRef,
      _alloMbRecvDocPs, _alloMailboxCall, _alloMbRecvDocsDelivered, mbStudentConnectedRef, addToast, t,
      applyMbDownPayload, setMbStudent, setMbJoinError, setMbJoinRetryable, _alloMbSetRtcOpen,
      _alloNextPollDelay, ALLO_MB_RTC_POLL_MS, ALLO_MB_POLL_MS, _alloMbReadDelay, mbPollNowRef,
    } = deps;
    let cancelled = false;
    let timer = null;
    let polling = false;
    let pollAgain = false;
    let errorCount = 0;
    let lastActivity = Date.now();
    let lastAnnounce = 0;
    const stall = _alloMbStallTracker();
    const noteStall = (next) => { if (next !== null) setMbStudentStalled(next); };
    const announce = async () => {
        if (cancelled) return;
        lastAnnounce = Date.now();
        const presence = { kind: 'student', uid: mbStudent.uid, name: mbNicknameRef.current, hand: mbHandRef.current };
        const dc = mbRtcRef.current?.dc;
        if (dc && dc.readyState === 'open') {
            try { dc.send(JSON.stringify(presence)); return; } catch (_) {}
        }
        await _alloMailboxCallWithRetry(mbStudent.url, { a: 'send', uid: mbStudent.uid, pt: mbStudent.participant, c: mbStudent.code, from: mbStudent.uid, box: 'up', v: presence });
    };
    mbAnnounceRef.current = () => { announce().catch(e => warnLog('Mailbox announce failed', e)); };
    // Bridge nudge: our own session-doc writes (poll answers, hand signals,
    // roster updates) ping the teacher's channel so their pump pulls now.
    _alloMbSetNudgeSender(() => {
        if (cancelled) return;
        const dc = mbRtcRef.current?.dc;
        if (dc && dc.readyState === 'open') {
            try { dc.send(JSON.stringify({ kind: 'sdocv' })); } catch (_) {}
        }
    });
    const poll = async () => {
        if (cancelled) return;
        if (polling) { pollAgain = true; return; }
        polling = true;
        try {
            // Fold the session-doc watch list into the poll we already make
            // (one request, not two); the bridge pump idles while this feeds.
            const pollPayload = { a: 'recv', uid: mbStudent.uid, pt: mbStudent.participant, c: mbStudent.code, box: 'down', since: String(mbStudentCursorRef.current) };
            const bridgePs = _alloMbRecvDocPs();
            if (bridgePs && bridgePs.length) pollPayload.ps = bridgePs;
             const requestedAt = Date.now();
             const res = await _alloMailboxCall(mbStudent.url, pollPayload);
            if (cancelled) return;
            errorCount = 0;
            noteStall(stall.ok());
             if (Array.isArray(res.docs)) _alloMbRecvDocsDelivered(res.docs, requestedAt);
            if (!mbStudentConnectedRef.current) {
                mbStudentConnectedRef.current = true;
                const connMsg = tr(t, 'mailbox.join_connected', 'Connected to class {code}.', { code: mbStudent.code });
                addToast(connMsg, 'success');
                _announceMailboxLiveStatus(connMsg);
            }
            const box = res.b && res.b.down;
            // Self-heal after server counter eviction (see teacher loop).
            if (box && typeof box.latest === 'number' && box.latest < mbStudentCursorRef.current) {
                mbStudentCursorRef.current = 0;
            } else if (box) {
                mbStudentCursorRef.current = box.n || mbStudentCursorRef.current;
                if (Array.isArray(box.m) && box.m.length) {
                    lastActivity = Date.now();
                    for (const entry of box.m) {
                        if (cancelled) return;
                        const v = entry && entry[1] && entry[1].v;
                        if (!v) continue;
                        if (v.kind === 'rtc') {
                            try { mbRtcRef.current?.onSignal?.(v); } catch (_) {}
                            continue;
                        }
                        await applyMbDownPayload(v);
                        if (v.kind === 'end' || v.kind === 'removed_from_session') {
                            cancelled = true;
                            return;
                        }
                    }
                }
            }
            if (cancelled) return;
            if (Date.now() - lastAnnounce > 60000) announce().catch(e => warnLog('Mailbox heartbeat failed', e));
        } catch (e) {
            if (cancelled) return;
            const code = String(e?.code || '');
            if (code.includes('no-session') || code.includes('denied')) {
                cancelled = true;
                const errMsg = mbStudentConnectedRef.current ? tr(t, 'toasts.live_session_ended', 'This live session has ended.') : tr(t, 'toasts.live_session_not_found', 'Could not find this live session — it may have ended. Ask your teacher for a new QR code.');
                addToast(errMsg, 'error');
                _announceMailboxLiveStatus(errMsg);
                if (typeof deps.onEndedFromSession === 'function') deps.onEndedFromSession();
                else setMbStudent(null);
                setMbJoinError(true);
                setMbJoinRetryable(false);
                return;
            }
            errorCount = Math.min(errorCount + 1, 3);
            noteStall(stall.fail(mbRtcRef.current?.dc?.readyState === 'open'));
        } finally {
            polling = false;
        }
        if (!cancelled) {
            const rtcOpen = mbRtcRef.current?.dc?.readyState === 'open';
            _alloMbSetRtcOpen(rtcOpen);
            const hidden = typeof document !== 'undefined' && document.hidden;
            if (timer) clearTimeout(timer);
             const delay = pollAgain ? 50 : _alloNextPollDelay({ baseMs: rtcOpen ? ALLO_MB_RTC_POLL_MS : ALLO_MB_POLL_MS, idleMs: Date.now() - lastActivity, errorCount, hidden, hiddenMs: 60000, longIdlePollMs: 30000 });
             timer = setTimeout(poll, Math.max(delay, _alloMbReadDelay()));
            pollAgain = false;
        }
    };
    const requestPoll = (delay) => {
        if (cancelled) return;
        if (polling) { pollAgain = true; return; }
        if (timer) clearTimeout(timer);
         timer = setTimeout(poll, Math.max(delay, _alloMbReadDelay()));
    };
    mbPollNowRef.current = () => requestPoll(50);
    const onVisible = () => {
        if (typeof document !== 'undefined' && !document.hidden) mbPollNowRef.current?.();
    };
    try { document.addEventListener('visibilitychange', onVisible); } catch (_) {}
    // Wi-Fi↔LTE flap or bfcache restore: re-poll immediately instead of
    // sitting out the error backoff — that dead window reads as frozen.
    const onNetBack = () => { mbPollNowRef.current?.(); };
    const onPageShow = (event) => { if (event && event.persisted) mbPollNowRef.current?.(); };
    try { window.addEventListener('online', onNetBack); window.addEventListener('pageshow', onPageShow); } catch (_) {}
    announce().catch(e => warnLog('Mailbox join announce failed', e));
    poll();
    return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
        setMbStudentStalled(false);
        mbAnnounceRef.current = null;
        mbPollNowRef.current = null;
        _alloMbSetNudgeSender(null);
        try { document.removeEventListener('visibilitychange', onVisible); } catch (_) {}
        try { window.removeEventListener('online', onNetBack); window.removeEventListener('pageshow', onPageShow); } catch (_) {}
    };
  }

  function connectStudent(deps) {
    const {
      mbStudent, mbRtcRef, _alloMailboxRtcConfig, warnLog, mbNicknameRef, mbHandRef, applyMbDownPayload,
      _alloMbSetRtcOpen, mbPollNowRef, _alloWaitIceComplete, _alloMailboxCallWithRetry,
    } = deps;
    let cancelled = false;
    let retryTimer = null;
    let tries = 0;
    let activeHolder = null;
    const cleanupPeer = () => {
        const current = activeHolder;
        activeHolder = null;
        if (mbRtcRef.current === current) mbRtcRef.current = null;
        if (current) {
            _alloMbSetRtcOpen(false);
            try { current.dc?.close(); } catch (_) {}
            try { current.pc?.close(); } catch (_) {}
        }
    };
    // Retry forever with capped backoff (15s → 30s → 60s): a teacher
    // refresh or a phone sleeping through several windows must not strand
    // the student on polling for the rest of class. dc.onopen resets tries.
    const scheduleRetry = () => {
        if (cancelled) return;
        if (retryTimer) clearTimeout(retryTimer);
        retryTimer = setTimeout(attempt, Math.min(15000 * Math.pow(2, Math.max(0, tries - 1)), 60000));
    };
    // No recurring traffic. Correct clock skew on connection, timer changes
    // and returning to the tab. Replies carry echo and never trigger a probe.
    const requestTimerSample = dc => {
        if (cancelled || dc?.readyState !== 'open') return;
        try { dc.send(JSON.stringify({ kind: 'live_timer_probe', at: Date.now() })); } catch (_) {}
    };
    const onRtcVisible = () => {
        if (typeof document === 'undefined' || document.hidden || cancelled) return;
        const dc = mbRtcRef.current?.dc;
        if (!dc || dc.readyState !== 'open') {
            tries = 0;
            if (retryTimer) clearTimeout(retryTimer);
            retryTimer = setTimeout(attempt, 800);
        } else requestTimerSample(dc);
    };
    try { document.addEventListener('visibilitychange', onRtcVisible); } catch (_) {}
    // Network return / bfcache restore: reset the backoff and re-offer —
    // riding out a 60s retry window after a Wi-Fi flap reads as frozen.
    // 1.2s delay lets the radio settle before the SDP round-trip.
    const onRtcNetBack = () => {
        if (cancelled) return;
        const dc = mbRtcRef.current?.dc;
        if (!dc || dc.readyState !== 'open') {
            tries = 0;
            if (retryTimer) clearTimeout(retryTimer);
            retryTimer = setTimeout(attempt, 1200);
        } else requestTimerSample(dc);
    };
    const onRtcPageShow = (event) => { if (event && event.persisted) onRtcNetBack(); };
    try { window.addEventListener('online', onRtcNetBack); window.addEventListener('pageshow', onRtcPageShow); } catch (_) {}
    const attempt = async () => {
        if (cancelled) return;
        tries += 1;
        cleanupPeer();
        let holder = null;
        const isCurrentPeer = () => !cancelled && activeHolder === holder && mbRtcRef.current === holder;
        try {
            const pc = new RTCPeerConnection(_alloMailboxRtcConfig());
            const dc = pc.createDataChannel('allo');
            holder = {
                pc,
                dc,
                offerId: Date.now().toString(36) + Math.random().toString(36).slice(2),
                onSignal: (v) => {
                    if (!isCurrentPeer() || !v || v.to !== mbStudent.uid || !v.sdp || v.sdp.type !== 'answer') return;
                    if (v.offerId != null && v.offerId !== holder.offerId) return;
                    if (pc.signalingState !== 'have-local-offer') return;
                    pc.setRemoteDescription(v.sdp).catch(err => warnLog('RTC answer apply failed', err?.message));
                },
            };
            activeHolder = holder;
            mbRtcRef.current = holder;
            dc.onopen = () => {
                if (!isCurrentPeer()) return;
                tries = 0;
                _alloMbSetRtcOpen(true);
                requestTimerSample(dc);
                try { dc.send(JSON.stringify({ kind: 'student', uid: mbStudent.uid, name: mbNicknameRef.current, hand: mbHandRef.current })); } catch (_) {}
            };
            dc.onmessage = (ev) => {
                if (!isCurrentPeer()) return;
                try {
                    const v = JSON.parse(ev.data);
                    applyMbDownPayload(v);
                    if (v?.kind === 'live_timer' && v.timer?.endsAt && v.sentAt && !v.echo) requestTimerSample(dc);
                } catch (_) {}
            };
            dc.onclose = () => {
                if (!isCurrentPeer()) return;
                _alloMbSetRtcOpen(false);
                mbPollNowRef.current?.();
                scheduleRetry();
            };
            pc.onconnectionstatechange = () => {
                if (pc.connectionState === 'failed' && isCurrentPeer()) {
                    _alloMbSetRtcOpen(false);
                    mbPollNowRef.current?.();
                    scheduleRetry();
                }
            };
            const offer = await pc.createOffer();
            if (!isCurrentPeer()) return;
            await pc.setLocalDescription(offer);
            if (!isCurrentPeer()) return;
            await _alloWaitIceComplete(pc);
            if (!isCurrentPeer()) return;
            await _alloMailboxCallWithRetry(mbStudent.url, { a: 'send', uid: mbStudent.uid, pt: mbStudent.participant, c: mbStudent.code, from: mbStudent.uid, box: 'up', v: { kind: 'rtc', uid: mbStudent.uid, offerId: holder.offerId, sdp: pc.localDescription } });
        } catch (rtcErr) {
            if (cancelled || (holder && !isCurrentPeer())) return;
            warnLog('RTC upgrade attempt failed (staying on mailbox polling):', rtcErr?.message);
            scheduleRetry();
        }
    };
    attempt();
    return () => {
        cancelled = true;
        if (retryTimer) clearTimeout(retryTimer);
        try { document.removeEventListener('visibilitychange', onRtcVisible); } catch (_) {}
        try { window.removeEventListener('online', onRtcNetBack); window.removeEventListener('pageshow', onRtcPageShow); } catch (_) {}
        cleanupPeer();
    };
  }

  window.AlloModules.MailboxLive = {
    sendImage, broadcastImage, syncPack, pollTeacher, applyDownPayload, pollStudent, connectStudent,
  };
})();
