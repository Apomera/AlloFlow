// Shared by Firestore and Mailbox sessions. The host owns subscription
// lifetime, current-session checks and writes to the active session.
(function () {
  'use strict';
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.LiveSessionRouting) return;

  async function routeStudent(deps) {
    const {
      data, lastResourcesStringRef, hydrationCoordinator, activeSessionAppId, activeSessionCode,
      hydrateSessionAssets, setLiveResourceLoadState, isCurrentSnapshot, liveResourceHydrationAttemptsRef,
      lastPackRefRef, hydratedHistoryRef, setHistory, setReceivedDeliveryResources,
      liveResourceHydrationRetryTimerRef, _alloSessionSyncTrace, warnLog, scheduleHydrationRetry,
      _alloMbBridgeActive, _alloFetchMailboxPackParts, _alloMailboxCall, _alloDecodeAlloPack,
      _alloStudentSafeResources, clearHydrationRetry, BRIDGE_MESSAGE_FRESH_MS, lastBridgeTimestampRef, user,
      debugLog, callGemini, setBridgeChatMessages, setBridgeChatOpen, _alloDeclareAiSupport,
      callGeminiImageEdit, setBridgeMessage, addToast, t, _alloReadLiveAacPayload, setVisualSupportsPayload,
      visualSupportsDismissedIdsRef, visualSupportsLastTimestampRef, getLiveOrganizerResourceRevision,
      lastOrganizerPushKeyRef, currentGenContentIdRef, currentGenContentRevisionRef, setGeneratedContent,
      setActiveView, hydrateWordSoundsFromSync, audioRef, setIsPlaying, getDefaultTitle,
      setAdventureDifficulty, setAdventureInputMode, setAdventureLanguageMode, setAdventureChanceMode,
      setAdventureFreeResponseEnabled, setAdventureRigorConfig, setAdventureTypingPaceEnabled,
      setAdventureFluencyEnabled, setAdventureConsistentCharacters, setAdventureProtagonistAge,
      setIsAdventureStoryMode, setIsSocialStoryMode, setSocialStoryFocus, setAdventureArtStyle,
      setAdventureCustomArtStyle, setUseLowQualityVisuals, setEnableFactionResources, setFactionResourceMode,
      appId, lastAdventureSyncRevisionRef, setAdventureState, _alloQuickHash, liveAdventureSceneImageRef,
      _maybeOpenReadingBookSync, lastIndividualPushKeyRef, lastGroupPushKeyRef,
    } = deps;
    let resourcesToRender = [];
    if (data.resources && Array.isArray(data.resources)) {
        const currentResStr = JSON.stringify(data.resources);
        if (currentResStr !== lastResourcesStringRef.current) {
            const download = hydrationCoordinator.load('firebase:' + JSON.stringify([activeSessionAppId, activeSessionCode, currentResStr]), () => hydrateSessionAssets(activeSessionAppId, data.resources));
            const attempt = download.attempt;
            if (!download.exhausted) setLiveResourceLoadState({ status: 'loading', attempt });
            try {
                const hydrated = await download.promise;
                if (!isCurrentSnapshot()) return;
                liveResourceHydrationAttemptsRef.current = { signature: '', count: 0 };
                lastResourcesStringRef.current = currentResStr;
                lastPackRefRef.current = null;
                hydratedHistoryRef.current = hydrated;
                resourcesToRender = hydrated;
                setHistory(hydrated);
                setReceivedDeliveryResources(hydrated);
                if (liveResourceHydrationRetryTimerRef.current) clearTimeout(liveResourceHydrationRetryTimerRef.current);
                liveResourceHydrationRetryTimerRef.current = null;
                setLiveResourceLoadState({ status: 'ready', attempt });
                _alloSessionSyncTrace('sync:resources-hydrated', { count: hydrated.length, attempt });
            } catch (e) {
                if (!isCurrentSnapshot() || e?.name === 'AbortError') return;
                lastResourcesStringRef.current = null;
                warnLog("Asset hydration failed:", e);
                resourcesToRender = hydratedHistoryRef.current;
                setLiveResourceLoadState({ status: 'failed', attempt });
                _alloSessionSyncTrace('sync:resources-hydrate-failed', { attempt, code: String(e?.code || 'unavailable').slice(0, 80) });
                scheduleHydrationRetry(attempt);
            }
        } else {
            resourcesToRender = hydratedHistoryRef.current;
        }
    } else if (data.packRef && data.packRef.id && _alloMbBridgeActive()) {
        // Durable self-heal (mailbox): the teacher hosts the whole
        // student-safe pack to Drive and advertises a tiny packRef
        // here. Re-derive the COMPLETE set whenever packRef.t
        // changes — the mailbox analogue of Firebase re-hydrating
        // from data.resources, so a history wipe, a late join, or a
        // polling-only student that missed ring messages recovers on
        // the next snapshot.
        const packSig = JSON.stringify([activeSessionAppId, activeSessionCode, data.packRef.id, data.packRef.k, data.packRef.t]);
        if (packSig !== lastPackRefRef.current) {
            const download = hydrationCoordinator.load('mailbox:' + packSig, async assertCurrentSource => {
                const { assembled } = await _alloFetchMailboxPackParts(
                    params => _alloMailboxCall(deps._alloMbBridgeState.url, params),
                    { a: 'getpack', id: data.packRef.id, k: data.packRef.k },
                    { assertOk: assertCurrentSource }
                );
                const packet = JSON.parse(await _alloDecodeAlloPack(assembled) || 'null', (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
                assertCurrentSource();
                if (!packet || packet.kind !== 'assignment' || !Array.isArray(packet.resources)) throw new Error('Mailbox pack was not a valid assignment');
                return _alloStudentSafeResources(packet.resources);
            });
            const attempt = download.attempt;
            if (!download.exhausted) setLiveResourceLoadState({ status: 'loading', attempt });
            try {
                const merged = await download.promise;
                if (!isCurrentSnapshot()) return;
                liveResourceHydrationAttemptsRef.current = { signature: '', count: 0 };
                lastPackRefRef.current = packSig;
                lastResourcesStringRef.current = null;
                hydratedHistoryRef.current = merged;
                resourcesToRender = merged;
                setHistory(merged);
                setReceivedDeliveryResources(merged);
                clearHydrationRetry();
                setLiveResourceLoadState({ status: 'ready', attempt });
                _alloSessionSyncTrace('sync:mailbox-pack-hydrated', { count: merged.length, attempt });
            } catch (packErr) {
                if (!isCurrentSnapshot() || packErr?.name === 'AbortError') return;
                lastPackRefRef.current = null;
                warnLog('Mailbox packRef hydrate failed:', packErr?.message);
                resourcesToRender = hydratedHistoryRef.current;
                setLiveResourceLoadState({ status: 'failed', attempt });
                _alloSessionSyncTrace('sync:mailbox-pack-hydrate-failed', { code: 'unavailable', attempt });
                scheduleHydrationRetry(attempt);
            }
        } else {
            resourcesToRender = hydratedHistoryRef.current;
        }
    } else if (_alloMbBridgeActive() && Array.isArray(hydratedHistoryRef.current) && hydratedHistoryRef.current.length) {
        // Mailbox sessions: the session doc deliberately carries NO
        // resources (85KB ceiling) — content arrives over the chunked
        // pack channel, which maintains this same pool. Using it here
        // keeps sync jumps and group/individual pushes working
        // unchanged over the mailbox.
        resourcesToRender = hydratedHistoryRef.current;
    }
    if (!isCurrentSnapshot()) return;
    if (data.bridgePayload && data.bridgePayload.timestamp) {
      const payloadTs = data.bridgePayload.timestamp;
      // Both conditions matter: NEWER than the last one seen (so a
      // re-render never replays it) and RECENT in absolute terms (so
      // a fresh page load never resurrects an old one).
      const bridgeIsFresh = (Date.now() - payloadTs) <= BRIDGE_MESSAGE_FRESH_MS;
      if (payloadTs > lastBridgeTimestampRef.current && bridgeIsFresh) {
        lastBridgeTimestampRef.current = payloadTs;
        const bp = data.bridgePayload;
        const myGroupId = data.roster?.[user?.uid]?.groupId;
        const isTargeted = bp.targetGroup === 'all' || bp.targetGroup === myGroupId;
        if (isTargeted) {
          debugLog('Bridge: Received payload, generating locally...', bp.text);
      if (data.bridgeChat && data.bridgeChat.active && data.bridgeChat.lastMessage) {
        const chatMsg = data.bridgeChat.lastMessage;
        const chatTs = chatMsg.timestamp || 0;
        // Same reasoning as the payload branch above.
        if (chatTs > (window.__lastBridgeChatTs || 0)
            && (Date.now() - chatTs) <= BRIDGE_MESSAGE_FRESH_MS) {
          window.__lastBridgeChatTs = chatTs;
          const myGroupId2 = data.roster?.[user?.uid]?.groupId;
          const myProfile2 = myGroupId2 && data.groups?.[myGroupId2]?.profile
            ? data.groups[myGroupId2].profile
            : { gradeLevel: '5th Grade', leveledTextLanguage: 'English' };
          const myLang = myProfile2.leveledTextLanguage || 'English';
          if (chatMsg.sender === 'teacher' && myLang !== 'English') {
            (async () => {
              try {
                const translated = await callGemini(
                  `Translate the following to ${myLang}. Return ONLY the translation:\n\n${chatMsg.text}`,
                  false, false, 0.3
                );
                if (!hydrationCoordinator.isActive()) return;
                setBridgeChatMessages(prev => [...prev, {
                  ...chatMsg,
                  translatedText: translated,
                  language: 'English'
                }]);
              } catch(e) {
                if (!hydrationCoordinator.isActive()) return;
                setBridgeChatMessages(prev => [...prev, { ...chatMsg, language: 'English' }]);
              }
              setBridgeChatOpen(true);
            })();
          } else {
            setBridgeChatMessages(prev => [...prev, chatMsg]);
            setBridgeChatOpen(true);
          }
        }
      }
          const myProfile = myGroupId && data.groups?.[myGroupId]?.profile
            ? data.groups[myGroupId].profile
            : { gradeLevel: '5th Grade', leveledTextLanguage: 'English' };
          // When the teacher sent with "Override group settings" on, the payload
          // carries an explicit language/grade that applies to every student;
          // otherwise each device uses its own group's configured profile.
          const targetLang = bp.overrideLang || myProfile.leveledTextLanguage || 'English';
          const gradeLevel = bp.overrideGrade || myProfile.gradeLevel || '5th Grade';
          // Flag/endonym overrides for languages where the display name benefits from a flag or native script.
          // The fallback ('🌐 ' + targetLang) handles every language in the manifest — this dict is just for known popular ones.
          const langNames = { 'English': '🇺🇸 English', 'Turkish': '🇹🇷 Türkçe', 'Gujarati': '🇮🇳 ગુજરાતી', 'Marathi': '🇮🇳 मराठी', 'Malayalam': '🇮🇳 മലയാളം', 'Dutch': '🇳🇱 Nederlands', 'Kannada': '🇮🇳 ಕನ್ನಡ', 'Esperanto': '🟢 Esperanto', 'Spanish': '🇪🇸 Español', 'Spanish (Latin America)': '🇪🇸 Español', 'Spanish (Castilian)': '🇪🇸 Español', 'French': '🇫🇷 Français', 'French (Canadian)': '🇨🇦 Français', 'Arabic': '🇸🇦 العربية', 'Somali': '🇸🇴 Soomaali', 'Vietnamese': '🇻🇳 Tiếng Việt', 'Portuguese': '🇧🇷 Português', 'Portuguese (Brazil)': '🇧🇷 Português', 'Portuguese (Angola)': '🇦🇴 Português', 'Mandarin': '🇨🇳 中文', 'Chinese (Simplified)': '🇨🇳 中文', 'Chinese (Traditional)': '🇹🇼 中文', 'Korean': '🇰🇷 한국어', 'Tagalog': '🇵🇭 Tagalog', 'Russian': '🇷🇺 Русский', 'Japanese': '🇯🇵 日本語', 'German': '🇩🇪 Deutsch', 'Italian': '🇮🇹 Italiano', 'Polish': '🇵🇱 Polski', 'Ukrainian': '🇺🇦 Українська', 'Hindi': '🇮🇳 हिन्दी', 'Bengali': '🇧🇩 বাংলা', 'Punjabi': '🇮🇳 ਪੰਜਾਬੀ', 'Tamil': '🇮🇳 தமிழ்', 'Urdu': '🇵🇰 اردو', 'Farsi': '🇮🇷 فارسی', 'Pashto': '🇦🇫 پښتو', 'Dari': '🇦🇫 دری', 'Hebrew': '🇮🇱 עברית', 'Greek': '🇬🇷 Ελληνικά', 'Latin': '🏛 Latīna', 'Indonesian': '🇮🇩 Indonesia', 'Malay': '🇲🇾 Melayu', 'Thai': '🇹🇭 ไทย', 'Lao': '🇱🇦 ລາວ', 'Khmer': '🇰🇭 ខ្មែរ', 'Burmese': '🇲🇲 မြန်မာ', 'Nepali': '🇳🇵 नेपाली', 'Swahili': '🇰🇪 Kiswahili', 'Hausa': '🇳🇬 Hausa', 'Yoruba': '🇳🇬 Yorùbá', 'Igbo': '🇳🇬 Igbo', 'Amharic': '🇪🇹 አማርኛ', 'Tigrinya': '🇪🇷 ትግርኛ', 'Haitian Creole': '🇭🇹 Kreyòl', 'Lingala': '🇨🇩 Lingála', 'Kinyarwanda': '🇷🇼 Kinyarwanda', 'Kirundi': '🇧🇮 Kirundi', 'Acholi': '🇺🇬 Acholi', 'Karen': '🇲🇲 Karen', 'Chin (Hakha)': '🇲🇲 Hakha', 'Chin (Falam)': '🇲🇲 Falam', 'Hmong': '🇱🇦 Hmoob', 'Mongolian': '🇲🇳 Монгол', 'Maay Maay': '🇸🇴 Af-Maay', 'Marshallese': '🇲🇭 Kajin M̧ajeļ' };
          (async () => {
            try {
              const prompt = bp.mode === 'translate'
                ? `Translate the following text to ${targetLang}. Keep it at ${gradeLevel} reading level. Return ONLY the translation, nothing else:\n\n${bp.text}`
                : `Explain the following concept at ${gradeLevel} reading level. Also provide a translation in ${targetLang}. Format your response as JSON: {"english": "explanation in English", "translated": "explanation in ${targetLang}", "terms": ["key", "vocabulary", "terms"]}\n\nConcept: ${bp.text}`;
              // Named so a translation is recorded as the access
              // support it is, not as generic 'AI help'.
              _alloDeclareAiSupport(bp.mode === 'translate' ? 'translate' : 'explain_content', 'none');
              const response = await callGemini(prompt, false, false, 0.3);
              if (!hydrationCoordinator.isActive()) return;
              let parsed;
              try {
                const jsonMatch = response.match(/\{[\s\S]*\}/);
                parsed = jsonMatch ? JSON.parse(jsonMatch[0], (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v) : null;
              } catch(e) { parsed = null; }
              if (bp.mode === 'translate' && !parsed) {
                parsed = { english: bp.text, translated: response.trim(), terms: [] };
              }
              if (!parsed) {
                parsed = { english: response.trim(), translated: '', terms: [] };
              }
              let imageUrl = null;
              if (bp.mode === 'visual') {
                try {
                  imageUrl = await callGeminiImageEdit(`Educational illustration: ${bp.text}. Clear, simple, child-friendly diagram suitable for ${gradeLevel} students.`);
                } catch(e) { warnLog('Bridge visual generation failed on student device', e); }
              }
              if (!hydrationCoordinator.isActive()) return;
              setBridgeMessage({
                // Coerce to string at the boundary: a non-string english/translated
                // from the model would crash the receive modal's .split() rendering.
                english: (typeof parsed.english === 'string' ? parsed.english : '') || bp.text,
                translated: typeof parsed.translated === 'string' ? parsed.translated : '',
                language: targetLang,
                languageName: langNames[targetLang] || ('🌐 ' + targetLang),
                imageUrl: imageUrl,
                teacherImageUrl: bp.imageUrl || null,
                autoplay: bp.autoplay === true,
                terms: parsed.terms || [],
                senderName: bp.senderName || 'Teacher',
                timestamp: payloadTs
              });
              debugLog('Bridge: Local generation complete, panel displayed');
            } catch(err) {
              if (!hydrationCoordinator.isActive()) return;
              warnLog('Bridge: Generation failed on student device', err);
              try { addToast(t('toasts.bridge_translation_failed') || 'Live translation unavailable — showing original.', 'warning'); } catch(_) {}
              setBridgeMessage({
                english: bp.text,
                translated: '',
                language: targetLang,
                languageName: langNames[targetLang] || ('🌐 ' + targetLang),
                imageUrl: null,
                teacherImageUrl: bp.imageUrl || null,
                autoplay: bp.autoplay === true,
                terms: [],
                senderName: bp.senderName || 'Teacher',
                timestamp: payloadTs
              });
            }
          })();
        }
      }
    }
    if (data.visualSupportsPayload) {
      const incomingAacPayload = _alloReadLiveAacPayload(data.visualSupportsPayload, Date.now());
      if (!incomingAacPayload) {
        setVisualSupportsPayload(null);
      } else if (
        !visualSupportsDismissedIdsRef.current.has(incomingAacPayload.payloadId)
        && incomingAacPayload.timestamp >= visualSupportsLastTimestampRef.current
      ) {
        visualSupportsLastTimestampRef.current = incomingAacPayload.timestamp;
        setVisualSupportsPayload((current) => current && current.payloadId === incomingAacPayload.payloadId ? current : incomingAacPayload);
      }
    } else {
      setVisualSupportsPayload(null);
    }
    // A late or revised passage can fill a blank reader without changing
    // the resource ID. Only refresh a reading the student still has open.
    const refreshOpenReading = item => item?.type === 'simplified' && currentGenContentIdRef.current === item.id
        && typeof item.data === 'string' && item.data.trim().length > 0 && currentGenContentRevisionRef.current !== item.data;
    const organizerResourceId = String(data.interactiveOrganizer?.resourceId || '');
    const organizerResource = organizerResourceId
        ? resourcesToRender.find(resource => resource && String(resource.id) === organizerResourceId)
        : null;
    const expectedOrganizerRevision = String(data.interactiveOrganizer?.resourceRevision || '');
    const organizerResourceRevision = getLiveOrganizerResourceRevision(organizerResource);
    const organizerResourceIsCurrent = !!organizerResource
        && (!expectedOrganizerRevision || organizerResourceRevision === expectedOrganizerRevision);
    if (organizerResourceId && data.interactiveOrganizer?.type) {
        // A teacher-armed organizer outranks pacing for the life of
        // that activity. This also routes student-paced learners to
        // the exact revision before the remote game flag is armed.
        // If the latest revision has not arrived, stay put instead
        // of opening a stale same-id copy or applying pacing beneath it.
        // Consume-once, like the group and individual pushes above.
        // The key is the ARM EVENT (activityId + armedAt + revision),
        // not the resource id, so a teacher re-arming or editing the
        // organizer still reaches the student, while a student who
        // navigates away during one armed activity stays where they
        // went.
        const organizerPushKey = [
            String(data.interactiveOrganizer?.activityId || ''),
            String(data.interactiveOrganizer?.armedAt || ''),
            organizerResourceRevision,
            data.interactiveOrganizer?.retryUids?.includes(user.uid) ? String(data.interactiveOrganizer?.retryAt || '') : '',
        ].join('|');
        const isNewOrganizerPush = organizerResourceIsCurrent && lastOrganizerPushKeyRef.current !== organizerPushKey;
        // Consume delivery even if this exact diagram was already open.
        // Otherwise the next roster update pulls a learner back after they leave.
        if (isNewOrganizerPush) lastOrganizerPushKeyRef.current = organizerPushKey;
        if (isNewOrganizerPush
            && (
            currentGenContentIdRef.current !== organizerResourceId
            || currentGenContentRevisionRef.current !== organizerResourceRevision
        )) {
            setGeneratedContent({ ...organizerResource });
            setActiveView(organizerResource.type);
            hydrateWordSoundsFromSync(organizerResource);
            if (audioRef.current) {
                audioRef.current.pause();
                setIsPlaying(false);
            }
            addToast(t('toasts.live_activity_started', { title: organizerResource.title || getDefaultTitle(organizerResource.type) }) || `Live activity: ${organizerResource.title || getDefaultTitle(organizerResource.type)}`, 'info');
        }
    }
    else if (data.mode === 'sync' && data.currentResourceId) {
        let targetResourceId = data.currentResourceId;
        if (data.roster && data.roster[user.uid] && data.roster[user.uid].groupId) {
            const userGroupId = data.roster[user.uid].groupId;
            if (data.groups && data.groups[userGroupId] && data.groups[userGroupId].resourceId) {
                debugLog(`Differentiation: Overriding to group resource ${data.groups[userGroupId].resourceId}`);
                targetResourceId = data.groups[userGroupId].resourceId;
            }
        }
        // Per-student send outranks group and class targets. In sync
        // mode it inherits the locked-follow semantics of the branch.
        if (data.roster && data.roster[user.uid] && data.roster[user.uid].resourceId) {
            debugLog(`Differentiation: Overriding to individual resource ${data.roster[user.uid].resourceId}`);
            targetResourceId = data.roster[user.uid].resourceId;
        }
        if (targetResourceId === 'adventure-sync') {
            if (data.activeAdventureConfig) {
                const config = data.activeAdventureConfig;
                if (config.difficulty) setAdventureDifficulty(config.difficulty);
                if (config.inputMode) setAdventureInputMode(config.inputMode);
                if (config.languageMode) setAdventureLanguageMode(config.languageMode);
                if (config.chanceMode !== undefined) setAdventureChanceMode(!!config.chanceMode);
                if (config.freeResponse !== undefined) setAdventureFreeResponseEnabled(!!config.freeResponse);
                if (config.rigorConfig && typeof config.rigorConfig === 'object') setAdventureRigorConfig(config.rigorConfig);
                if (config.typingPace !== undefined) setAdventureTypingPaceEnabled(!!config.typingPace);
                if (config.sceneReadingPractice !== undefined) setAdventureFluencyEnabled(!!config.sceneReadingPractice);
                if (config.consistentCharacters !== undefined) setAdventureConsistentCharacters(!!config.consistentCharacters);
                if (config.protagonistAge !== undefined) setAdventureProtagonistAge(String(config.protagonistAge || 'auto'));
                if (config.storyMode !== undefined) setIsAdventureStoryMode(!!config.storyMode);
                if (config.socialStoryMode !== undefined) setIsSocialStoryMode(!!config.socialStoryMode);
                if (config.socialStoryFocus !== undefined) setSocialStoryFocus(config.socialStoryFocus || '');
                if (config.artStyle) setAdventureArtStyle(config.artStyle);
                if (config.customArtStyle !== undefined) setAdventureCustomArtStyle(config.customArtStyle || '');
                if (config.lowQualityVisuals !== undefined) setUseLowQualityVisuals(!!config.lowQualityVisuals);
                if (config.enableFactionResources !== undefined) setEnableFactionResources(!!config.enableFactionResources);
                if (config.factionResourceMode) setFactionResourceMode(config.factionResourceMode);
            }
            if (data.activeAdventureState) {
                const adventureSessionKey = String(activeSessionAppId || appId) + '|' + String(activeSessionCode || '');
                const incomingRevision = Math.max(0, Number(data.activeAdventureRevision || data.activeAdventureState.revision) || 0);
                const priorAdventureSync = lastAdventureSyncRevisionRef.current || { sessionKey: '', revision: 0 };
                const revisionIsFresh = priorAdventureSync.sessionKey !== adventureSessionKey
                    || (incomingRevision > 0
                        ? incomingRevision > priorAdventureSync.revision
                        : priorAdventureSync.revision === 0);
                if (revisionIsFresh && incomingRevision > 0) {
                    lastAdventureSyncRevisionRef.current = { sessionKey: adventureSessionKey, revision: incomingRevision };
                }
                setAdventureState(prev => {
                    if (!revisionIsFresh) return prev;
                    if (incomingRevision === 0
                        && prev.currentScene?.text === data.activeAdventureState.currentScene?.text
                        && prev.sceneImage === data.activeAdventureState.sceneImage
                        && Number(prev.turnCount || 0) === Number(data.activeAdventureState.turnCount || 0)) {
                        return prev;
                    }
                    const incomingSceneHash = _alloQuickHash(String(data.activeAdventureState.currentScene?.text || ''));
                    const incomingTurn = Math.max(0, Number(data.activeAdventureState.turnCount) || 0);
                    const cachedP2pImg = liveAdventureSceneImageRef.current;
                    const p2pMatchedImage = (!data.activeAdventureState.sceneImage && cachedP2pImg?.dataUrl
                        && ((cachedP2pImg.sceneHash && cachedP2pImg.sceneHash === incomingSceneHash) || cachedP2pImg.turnCount === incomingTurn))
                        ? cachedP2pImg.dataUrl
                        : (!data.activeAdventureState.sceneImage && prev.sceneImage
                            && prev.currentScene?.text === data.activeAdventureState.currentScene?.text
                            && Number(prev.turnCount || 0) === incomingTurn
                            ? prev.sceneImage : null);
                    return {
                        ...prev,
                        ...data.activeAdventureState,
                        sceneImage: data.activeAdventureState.sceneImage || p2pMatchedImage || null,
                        isLoading: false,
                        history: [],
                        isGameOver: data.activeAdventureState.isGameOver !== undefined
                            ? !!data.activeAdventureState.isGameOver
                            : (!data.activeAdventureConfig?.freeResponse && data.activeAdventureState.currentScene?.options?.length === 0)
                    };
                });
            }
            else if (data.activeAdventureScene) {
                setAdventureState(prev => {
                    if (prev.currentScene?.text === data.activeAdventureScene.text) return prev;
                    return {
                        ...prev,
                        currentScene: data.activeAdventureScene,
                        isLoading: false,
                        history: [],
                        isGameOver: data.activeAdventureScene.options?.length === 0
                    };
                });
            }
            setActiveView('adventure');
            setGeneratedContent({ type: 'adventure', id: 'adventure-sync', data: {} });
        }
        else {
            const target = resourcesToRender.find(r => r.id === targetResourceId);
            if (target) {
                if (currentGenContentIdRef.current !== targetResourceId || refreshOpenReading(target)) {
                    if (_maybeOpenReadingBookSync(target, targetResourceId)) {
                        addToast(t('toasts.synced_resource', { title: target.title || getDefaultTitle(target.type) }) || `Synced: ${target.title || getDefaultTitle(target.type)}`, "info");
                    } else {
                    setGeneratedContent({ ...target });
                    setActiveView(target.type);
                    hydrateWordSoundsFromSync(target);
                    if (audioRef.current) {
                        audioRef.current.pause();
                        setIsPlaying(false);
                    }
                    addToast(t('toasts.synced_resource', { title: target.title || getDefaultTitle(target.type) }) || `Synced: ${target.title || getDefaultTitle(target.type)}`, "info");
                    }
                }
            }
        }
    }
    else if (data.roster && data.roster[user.uid] && data.roster[user.uid].resourceId) {
        // Student-paced mode, per-student send: consume each push ONCE
        // (same nonce pattern as group pushes below), then let the
        // student navigate freely.
        const myEntry = data.roster[user.uid];
        const individualPushKey = myEntry.resourceId + '|' + (myEntry.resourceAt || 0);
        const target = resourcesToRender.find(r => r.id === myEntry.resourceId);
        const individualAlreadyOpen = currentGenContentIdRef.current === myEntry.resourceId;
        if (target && individualAlreadyOpen) lastIndividualPushKeyRef.current = individualPushKey;
        if (target && (refreshOpenReading(target)
            || (!individualAlreadyOpen && lastIndividualPushKeyRef.current !== individualPushKey))) {
            lastIndividualPushKeyRef.current = individualPushKey;
            debugLog(`Individual Differentiation: Showing per-student resource ${myEntry.resourceId}`);
            if (_maybeOpenReadingBookSync(target, myEntry.resourceId)) {
                addToast(t('toasts.individual_resource', { title: target.title || getDefaultTitle(target.type) }) || `For you: ${target.title || getDefaultTitle(target.type)}`, "info");
            } else {
            setGeneratedContent({ ...target });
            setActiveView(target.type);
            hydrateWordSoundsFromSync(target);
            if (audioRef.current) {
                audioRef.current.pause();
                setIsPlaying(false);
            }
            addToast(t('toasts.individual_resource', { title: target.title || getDefaultTitle(target.type) }) || `For you: ${target.title || getDefaultTitle(target.type)}`, "info");
            }
        }
    }
    else if (data.roster && data.roster[user.uid] && data.roster[user.uid].groupId) {
        const userGroupId = data.roster[user.uid].groupId;
        if (data.groups && data.groups[userGroupId] && data.groups[userGroupId].resourceId) {
            const groupResourceId = data.groups[userGroupId].resourceId;
            // Student-paced mode: consume each group push ONCE, then let the
            // student navigate freely. resourceAt (set by handleSetGroupResource)
            // lets the teacher re-push the same resource to yank again; legacy
            // pushes without it still dedupe on group+resource.
            const groupPushKey = userGroupId + '|' + groupResourceId + '|' + (data.groups[userGroupId].resourceAt || 0);
            const target = resourcesToRender.find(r => r.id === groupResourceId);
            const groupAlreadyOpen = currentGenContentIdRef.current === groupResourceId;
            if (target && groupAlreadyOpen) lastGroupPushKeyRef.current = groupPushKey;
            if (target && (refreshOpenReading(target)
                || (!groupAlreadyOpen && lastGroupPushKeyRef.current !== groupPushKey))) {
                lastGroupPushKeyRef.current = groupPushKey;
                debugLog(`Group Differentiation: Showing group-specific resource ${groupResourceId}`);
                if (_maybeOpenReadingBookSync(target, groupResourceId)) {
                    addToast(t('toasts.group_resource', { title: target.title || getDefaultTitle(target.type) }) || `Group Resource: ${target.title || getDefaultTitle(target.type)}`, "info");
                } else {
                setGeneratedContent({ ...target });
                setActiveView(target.type);
                hydrateWordSoundsFromSync(target);
                if (audioRef.current) {
                    audioRef.current.pause();
                    setIsPlaying(false);
                }
                addToast(t('toasts.group_resource', { title: target.title || getDefaultTitle(target.type) }) || `Group Resource: ${target.title || getDefaultTitle(target.type)}`, "info");
                }
            }
        }
    }
  }

  function routeQuiz({ question, rules, qIdx, quizMergedAllResponses, quizMergedSessionData,
    generatedContent, routedQuizRef, publish }) {
    const options = (question && Array.isArray(question.options)) ? question.options : [];
    // Local predicate matcher — mirrors live_polling_module.js's matchesPredicate.
    // Used to find the matched rule's full `then` block so we can write both
    // `roster.{uid}.groupId` (the original Phase-2 behavior) AND
    // `roster.{uid}.hiddenResourceIds` (the new conditional-visibility behavior).
    const _matchPred = (when, response) => {
        if (!when || typeof when !== 'object') return false;
        const op = when.op || when.predicate || 'eq';
        const v = when.value;
        switch (op) {
            case 'eq':  return v === response;
            case 'neq': return v !== response;
            case 'gte': return typeof v === 'number' && typeof response === 'number' && response >= v;
            case 'gt':  return typeof v === 'number' && typeof response === 'number' && response > v;
            case 'lte': return typeof v === 'number' && typeof response === 'number' && response <= v;
            case 'lt':  return typeof v === 'number' && typeof response === 'number' && response < v;
            case 'between':
                return Array.isArray(v) && v.length === 2 && typeof v[0] === 'number' && typeof v[1] === 'number'
                    && typeof response === 'number' && response >= v[0] && response <= v[1];
            case 'in': return Array.isArray(v) && v.indexOf(response) !== -1;
            default: return false;
        }
    };
    // Phase B (poll subtype): aggregation primitive. Rules can target multiple
    // questions via when.acrossQuestions and aggregate the responses with
    // when.aggregate before the predicate fires. The pedagogical motivation
    // is scientific-integrity discipline — single-item Likert ticks are not
    // measurement-reliable enough to drive routing; aggregation across >=2
    // items raises the reliability floor. The rule editor in
    // teacher_source.jsx structurally refuses single-Likert routing rules.
    // Aggregates: 'avg' (mean of responses), 'min', 'max'. Each returns a
    // number; the predicate then compares it to when.value as usual. ALL
    // questions in acrossQuestions must be answered by the student — partial
    // sets do not fire (the rule waits until the aggregation set is
    // complete).
    const _aggregateResponse = (when, uid) => {
        if (!when || !Array.isArray(when.acrossQuestions) || when.acrossQuestions.length === 0) return null;
        if (!when.aggregate) return null;
        // Phase E scientific-integrity floor: refuse single-item aggregation.
        // The whole point of aggregation rules on Likert is to raise the
        // measurement-reliability floor by averaging across >=2 items. Letting
        // a length-1 acrossQuestions slip through would defeat the floor.
        if (when.acrossQuestions.length < 2) return null;
        const allByUidLocal = quizMergedAllResponses || {};
        const uidEntry = allByUidLocal[uid];
        if (!uidEntry) return null;
        const allQuestions = (generatedContent && generatedContent.data && Array.isArray(generatedContent.data.questions)) ? generatedContent.data.questions : [];
        const values = [];
        const liveAggregators = window.AlloModules && window.AlloModules.QuizLiveAggregators;
        for (let i = 0; i < when.acrossQuestions.length; i++) {
            const targetIdx = when.acrossQuestions[i];
            const entry = uidEntry[targetIdx];
            if (!entry || typeof entry.answer === 'undefined' || entry.answer === null) return null; // partial set — wait
            const targetQuestion = allQuestions[targetIdx];
            if (liveAggregators && typeof liveAggregators.extractLikertNumericValue === 'function') {
                const sharedValue = liveAggregators.extractLikertNumericValue(targetQuestion, entry);
                if (sharedValue == null) return null;
                values.push(sharedValue);
                continue;
            }

            // Likert items store the 0-based option index but the rule
            // semantics are numeric ticks (1..N). Convert via the target
            // question's options[] (synthesized to ['1','2',...,'N'] for
            // Likert items by handleQuizChange), parseFloat to a number.
            let raw = entry.answer;
            const tq = allQuestions[targetIdx];
            const tqType = String(tq?.itemType || tq?.type || '').trim().toLowerCase();
            if (tqType !== 'likert') return null;
            if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
                if (Number.isInteger(raw.optionIdx)) raw = raw.optionIdx;
                else if (raw.value != null) raw = raw.value;
            }

            if (tq && Array.isArray(tq.options) && typeof raw === 'number' && tq.options[raw] !== undefined) {
                const parsed = parseFloat(tq.options[raw]);
                raw = isNaN(parsed) ? raw : parsed;
            } else if (typeof raw === 'string') {
                const parsed = parseFloat(raw);
                raw = isNaN(parsed) ? raw : parsed;
            }
            if (typeof raw !== 'number') return null; // can't aggregate non-numeric
            values.push(raw);
        }
        if (values.length === 0) return null;
        switch (when.aggregate) {
            case 'avg': return values.reduce((s, v) => s + v, 0) / values.length;
            case 'min': return Math.min.apply(null, values);
            case 'max': return Math.max.apply(null, values);
            default: return null;
        }
    };
    // Confidence-pattern rules (screening heuristics, NOT measurements —
    // see spec roadmap #9). Patterns over the student's graded structured
    // answers across when.acrossQuestions (same >=2 integrity floor as
    // Likert aggregation; additionally >=2 items must MATCH the pattern):
    //   'fragile'         correct + 'guessed'  → consolidation support
    //   'confident-wrong' incorrect + 'knew'   → misconception unteaching
    //   'calibrated'      correct + 'knew'     → earned extension
    // Items without a confidence report or without a gradable structured
    // correctAnswer are skipped; if fewer than 2 usable items exist yet,
    // the rule waits (returns no match) rather than firing early.
    const _confidencePatternMatch = (when, uid) => {
        if (!when || !when.confidencePattern || !Array.isArray(when.acrossQuestions)) return false;
        if (when.acrossQuestions.length < 2) return false;
        const uidEntry = (quizMergedAllResponses || {})[uid];
        if (!uidEntry) return false;
        const allQuestions = (generatedContent && generatedContent.data && Array.isArray(generatedContent.data.questions)) ? generatedContent.data.questions : [];
        let usable = 0, matched = 0;
        const liveAggregators = window.AlloModules && window.AlloModules.QuizLiveAggregators;
        const sharedConfidenceClassifier = liveAggregators && liveAggregators.classifyPresentationConfidence;
        for (let i = 0; i < when.acrossQuestions.length; i++) {
            const tIdx = when.acrossQuestions[i];
            const entry = uidEntry[tIdx];
            const tq = allQuestions[tIdx];
            if (!entry || entry.answer == null || !entry.confidence || !tq) continue;
            if (typeof sharedConfidenceClassifier === 'function') {
                const classification = sharedConfidenceClassifier(
                    entry,
                    tq,
                    generatedContent?.data?.scoringPolicy
                );
                if (!classification || classification === 'awaiting-review') continue;
                usable++;
                if (classification === when.confidencePattern) matched++;
                continue;
            }

            let answerText = entry.answer;
            if (tq.correctAnswer == null) continue;
            if (answerText && typeof answerText === 'object' && !Array.isArray(answerText) && Number.isInteger(answerText.optionIdx)) answerText = answerText.optionIdx;
            if (typeof answerText === 'number' && Array.isArray(tq.options) && tq.options[answerText] !== undefined) answerText = tq.options[answerText];
            if (typeof answerText === 'object') continue; // match/sequence payloads — not gradable here
            const correct = String(answerText).trim().toLowerCase() === String(tq.correctAnswer).trim().toLowerCase();
            usable++;
            if (when.confidencePattern === 'fragile' && correct && entry.confidence === 'guessed') matched++;
            else if (when.confidencePattern === 'confident-wrong' && !correct && entry.confidence === 'knew') matched++;
            else if (when.confidencePattern === 'calibrated' && correct && entry.confidence === 'knew') matched++;
        }
        return usable >= 2 && matched >= 2;
    };
    const _findMatchedThen = (response, uid) => {
        for (let i = 0; i < rules.length; i++) {
            const r = rules[i];
            if (!r || !r.when || !r.then) continue;
            // Confidence-pattern rules: evaluated across questions; the
            // single-response argument is ignored.
            if (r.when.confidencePattern && Array.isArray(r.when.acrossQuestions)) {
                if (_confidencePatternMatch(r.when, uid)) return r.then;
                continue;
            }
            // Aggregation rules ignore the single-response argument and pull
            // the student's responses across acrossQuestions instead.
            if (r.when.aggregate && Array.isArray(r.when.acrossQuestions)) {
                const agg = _aggregateResponse(r.when, uid);
                if (agg == null) continue;
                if (_matchPred(r.when, agg)) return r.then;
                continue;
            }
            // Legacy single-response path (existing behavior preserved).
            if (_matchPred(r.when, response)) return r.then;
        }
        return null;
    };
    const _applyMatch = (uid, responseValue) => {
        const then = _findMatchedThen(responseValue, uid);
        if (!then) return;
        const patch = {};
        if (then.groupId) patch[`roster.${uid}.groupId`] = then.groupId;
        if (Array.isArray(then.hiddenResourceIds) && then.hiddenResourceIds.length > 0) {
            // Sanitize to plain strings + dedupe; never write Tier-2 leaves through this path.
            const ids = Array.from(new Set(then.hiddenResourceIds.filter(x => typeof x === 'string' && x.length > 0)));
            if (ids.length > 0) patch[`roster.${uid}.hiddenResourceIds`] = ids;
        }
        if (Object.keys(patch).length === 0) return;
        publish(patch);
        already[uid] = then.groupId || '__hide-only__';
    };
    const _unwrapOptionIdx = (val) => {
        if (typeof val === 'number') return val;
        if (val && typeof val === 'object' && !Array.isArray(val)) {
            if (Number.isInteger(val.optionIdx)) return val.optionIdx;
            if (val.answer && typeof val.answer === 'object' && Number.isInteger(val.answer.optionIdx)) return val.answer.optionIdx;
        }
        return null;
    };
    const already = routedQuizRef.current[qIdx] || {};
    const responsesMap = (quizMergedSessionData && quizMergedSessionData.quizState && quizMergedSessionData.quizState.responses) || {};
    Object.keys(responsesMap).forEach(uid => {
        if (already[uid]) return;
        const raw = responsesMap[uid];
        // raw is option index or confidence-wrapped optionIdx for StudentQuizOverlay; convert to text for rule eval
        const optIdx = _unwrapOptionIdx(raw);
        const responseValue = (optIdx !== null && options[optIdx] !== undefined) ? options[optIdx] : raw;
        _applyMatch(uid, responseValue);
    });
    // allResponses is keyed { uid: { answer, itemType, ... } }, not { questionIdx: { uid: ... } }.
    // Iterate the outer (uid) keys and only act on responses for the current
    // questionIdx. Reads the MERGED view (peer-to-peer channel + Firestore
    // fallback) so routing rules fire regardless of transport.
    const allByUid = quizMergedAllResponses || {};
    Object.keys(allByUid).forEach(uid => {
        if (already[uid]) return;
        const entry = allByUid[uid] && allByUid[uid][qIdx];
        if (!entry || typeof entry.answer === 'undefined') return;
        const optIdx = _unwrapOptionIdx(entry.answer);
        const responseValue = (optIdx !== null && options[optIdx] !== undefined) ? options[optIdx] : entry.answer;
        _applyMatch(uid, responseValue);
    });
    routedQuizRef.current[qIdx] = already;
  }

  window.AlloModules.LiveSessionRouting = Object.freeze({ routeStudent, routeQuiz });
})();
