// One codec per Mailbox Lite bridge. Key handling and transport stay in the host.
(function () {
  'use strict';
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.MailboxLiteCodec) return;

  function create(box, clean) {
    // Mirrored from session_mailbox/Code.gs. Keep validators identical on the reading devices.
    function validWsMetricNumber(value, max) {
      return typeof value === 'number' && isFinite(value) && value >= 0 && value <= (max || 100000);
    }
    // Word Sounds live-progress / probe-result roster leaves (mirror of the shell
    // validator in AlloFlowANTI.txt — keep both in sync): structured numbers + an
    // activity id from a fixed code-defined set. Every string field is
    // pattern-checked, so no free text can travel on these fields.
    function validWsProgressValue(value) {
      if (value === null) return true;
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      var allowed = { kind: 1, activity: 1, correct: 1, total: 1, goal: 1, done: 1, audioStatus: 1, audioReady: 1, audioTotal: 1, audioRequestAt: 1, audioDeliveryAt: 1, at: 1 };
      var keys = Object.keys(value);
      for (var i = 0; i < keys.length; i++) { if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false; }
      if (value.kind != null && value.kind !== 'practice' && value.kind !== 'probe') return false;
      if (value.activity != null && !(typeof value.activity === 'string' && /^[a-z_]{1,32}$/.test(value.activity))) return false;
      if (value.done != null && typeof value.done !== 'boolean') return false;
      if (value.audioStatus != null && ['ready', 'missing', 'runtime', 'unknown', 'checking', 'unsupported', 'damaged', 'blocked', 'requested', 'resending'].indexOf(value.audioStatus) === -1) return false;
      if (value.audioReady != null && !validWsMetricNumber(value.audioReady)) return false;
      if (value.audioTotal != null && !validWsMetricNumber(value.audioTotal)) return false;
      if (value.audioRequestAt != null && !validWsMetricNumber(value.audioRequestAt, 999999999999999)) return false;
      if (value.audioDeliveryAt != null && !validWsMetricNumber(value.audioDeliveryAt, 999999999999999)) return false;
      if (value.correct != null && !validWsMetricNumber(value.correct)) return false;
      if (value.total != null && !validWsMetricNumber(value.total)) return false;
      if (value.goal != null && !validWsMetricNumber(value.goal)) return false;
      if (value.at != null && !validWsMetricNumber(value.at, 999999999999999)) return false;
      return true;
    }
    function validWsProbeResultValue(value) {
      if (value === null) return true;
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      var allowed = { activity: 1, correct: 1, total: 1, accuracy: 1, itemsPerMin: 1, elapsed: 1, grade: 1, form: 1, at: 1 };
      var keys = Object.keys(value);
      for (var i = 0; i < keys.length; i++) { if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false; }
      if (value.activity != null && !(typeof value.activity === 'string' && /^[a-z_]{1,32}$/.test(value.activity))) return false;
      if (value.grade != null && !(typeof value.grade === 'string' && /^[A-Za-z0-9 -]{1,16}$/.test(value.grade))) return false;
      if (value.form != null && !(typeof value.form === 'string' && /^[A-Za-z0-9-]{1,8}$/.test(value.form))) return false;
      if (value.correct != null && !validWsMetricNumber(value.correct)) return false;
      if (value.total != null && !validWsMetricNumber(value.total)) return false;
      if (value.accuracy != null && !validWsMetricNumber(value.accuracy)) return false;
      if (value.itemsPerMin != null && !validWsMetricNumber(value.itemsPerMin)) return false;
      if (value.elapsed != null && !validWsMetricNumber(value.elapsed)) return false;
      if (value.at != null && !validWsMetricNumber(value.at, 999999999999999)) return false;
      return true;
    }
    function validOrganizerProgressValue(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      var allowed = { activityId: 1, type: 1, gameType: 1, status: 1, score: 1, correct: 1, total: 1, attempts: 1, at: 1 };
      var keys = Object.keys(value);
      if (keys.length !== 9) return false;
      for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;
      var types = ['venn', 'tchart', 'cesort', 'pipeline', 'conceptmap', 'outline', 'fishbone', 'problemsolution', 'frayer', 'seethinkwonder', 'storymap', 'strandchallenge3d', 'conceptrecall3d', 'palacerecall', 'reflection'];
      var gameTypes = ['vennDiagram', 'tchartSort', 'causeEffectSort', 'pipelineBuilder', 'conceptMapSort', 'outlineSort', 'fishboneSort', 'problemSolutionSort', 'frayerSort', 'seeThinkWonderSort', 'storyMapSort', 'strandChallenge3d', 'strandChallenge3dAttempt', 'conceptRecall', 'conceptRecallAttempt', 'palaceRecall', 'palaceRecallAttempt'];
      if (!(typeof value.activityId === 'string' && /^[A-Za-z0-9:_-]{8,160}$/.test(value.activityId))) return false;
      if (types.indexOf(value.type) === -1) return false;
      if (value.gameType !== null && gameTypes.indexOf(value.gameType) === -1) return false;
      if (['loading', 'ready', 'failed', 'working', 'attempted', 'complete'].indexOf(value.status) === -1) return false;
      if (!validWsMetricNumber(value.score) || !validWsMetricNumber(value.correct) || !validWsMetricNumber(value.total)) return false;
      if (!validWsMetricNumber(value.attempts, 10000) || !validWsMetricNumber(value.at, 999999999999999)) return false;
      return true;
    }
    function validActivityProgressValue(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      var allowed = { version: 1, activityId: 1, kind: 1, status: 1, completed: 1, total: 1, at: 1 };
      var keys = Object.keys(value);
      if (keys.length !== 7) return false;
      for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;
      if (value.version !== 1) return false;
      if (!(typeof value.activityId === 'string' && /^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.activityId))) return false;
      if (!(typeof value.kind === 'string' && /^[a-z][a-z0-9_]{0,39}$/.test(value.kind))) return false;
      if (['waiting', 'loading', 'ready', 'working', 'opened', 'attempted', 'submitted', 'revised', 'complete', 'failed', 'paused'].indexOf(value.status) < 0) return false;
      if (!validWsMetricNumber(value.completed) || !validWsMetricNumber(value.total) || value.completed > Math.max(value.total, 0)) return false;
      if (!validWsMetricNumber(value.at, 999999999999999) || value.at <= 0) return false;
      return true;
    }
    function validMailboxImageDeliveryValue(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      var allowed = ['version', 'resourceId', 'status', 'loaded', 'total', 'omitted', 'assignmentAt', 'at'];
      var keys = Object.keys(value);
      if (keys.length !== 8 || keys.some(function(key) { return allowed.indexOf(key) < 0; })) return false;
      if (value.version !== 1 || typeof value.resourceId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:_-]{0,159}$/.test(value.resourceId)) return false;
      if (['loading', 'ready', 'failed'].indexOf(value.status) < 0) return false;
      var validCount = function(n, max) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= 0 && n <= max; };
      if (!validCount(value.total, 100000) || value.total < 1 || !validCount(value.loaded, value.total) || !validCount(value.omitted, value.total - value.loaded)) return false;
      if (value.status === 'ready' && value.loaded !== value.total) return false;
      return validCount(value.assignmentAt, 999999999999999) && validCount(value.at, 999999999999999) && value.at > 0;
    }
    function validParticipantReadingTheme(value) {
      return value === null || ['default', 'warm', 'sepia', 'dark', 'highContrast', 'blue', 'green', 'rose', 'dyslexia', 'dim'].indexOf(value) !== -1;
    }
    function validParticipantReadingFavorites(value) {
      if (value === null) return true;
      if (!Array.isArray(value) || value.length > 10) return false;
      for (var i = 0; i < value.length; i++) {
        if (typeof value[i] !== 'string' || !validParticipantReadingTheme(value[i]) || value.indexOf(value[i]) !== i) return false;
      }
      return true;
    }
    function validParticipantRosterField(field, value, uid) {
      if (value && typeof value === 'object' && value.__op === 'deleteField') return field !== 'uid' && !Array.isArray(value) && Object.keys(value).length === 1;
      if (field === 'uid') return value === uid;
      if (field === 'name') return typeof value === 'string' && value.length <= 40;
      if (field === 'joinedAt') return typeof value === 'string' && value.length <= 40;
      if (field === 'status') return value === 'active';
      if (field === 'xp') return typeof value === 'number' && isFinite(value) && value >= 0 && value <= 10000000;
      if (field === 'signal') return value === null || value === 'stuck' || value === 'slow' || value === 'repeat' || value === 'ready';
      if (field === 'signalAt' || field === 'viewingAt' || field === 'viewingResourceAt' || field === 'lastSeen') return value === null || (typeof value === 'number' && isFinite(value) && value >= 0); // Presence heartbeat (2026-07-16): lastSeen is a ms timestamp, validated like signalAt/viewingAt
      if (field === 'viewingResourceId') return value === null || (typeof value === 'string' && value.length <= 100);
      if (field === 'viewingResourceStatus') return value === null || value === 'loading' || value === 'ready' || value === 'failed';
      if (field === 'wsProgress') return validWsProgressValue(value);
      if (field === 'wsProbeResult') return validWsProbeResultValue(value);
      if (field === 'organizerProgress') return validOrganizerProgressValue(value);
      if (field === 'activityProgress') return validActivityProgressValue(value);
      if (field === 'imageDelivery') return validMailboxImageDeliveryValue(value);
      if (field === 'readingTheme') return validParticipantReadingTheme(value);
      if (field === 'readingThemeFavorites') return validParticipantReadingFavorites(value);
      if (field === 'readingPreferenceAt') return value === null || validWsMetricNumber(value, 999999999999999);
      return false;
    }
    function validQuizResponseReceipt(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      var allowed = { activityId: 1, questionIndex: 1, questionIndexes: 1, submittedAt: 1, flow: 1 };
      var keys = Object.keys(value);
      if (keys.length !== 4 && keys.length !== 5) return false;
      for (var i = 0; i < keys.length; i++) if (!Object.prototype.hasOwnProperty.call(allowed, keys[i])) return false;
      if (!(typeof value.activityId === 'string'
          && value.activityId.length >= 1
          && value.activityId.length <= 120)) return false;
      if (!(typeof value.questionIndex === 'number'
          && isFinite(value.questionIndex)
          && Math.floor(value.questionIndex) === value.questionIndex
          && value.questionIndex >= 0
          && value.questionIndex <= 9999)) return false;
      if (Object.prototype.hasOwnProperty.call(value, 'questionIndexes')) {
        if (!Array.isArray(value.questionIndexes)
            || value.questionIndexes.length < 1
            || value.questionIndexes.length > 128) return false;
        var seen = {};
        for (var q = 0; q < value.questionIndexes.length; q++) {
          var questionIndex = value.questionIndexes[q];
          if (!(typeof questionIndex === 'number'
              && isFinite(questionIndex)
              && Math.floor(questionIndex) === questionIndex
              && questionIndex >= 0
              && questionIndex <= 9999)) return false;
          if (seen[questionIndex]) return false;
          seen[questionIndex] = true;
        }
        if (!seen[value.questionIndex]) return false;
      }
      if (!(typeof value.submittedAt === 'number'
          && isFinite(value.submittedAt)
          && value.submittedAt > 0)) return false;
      return value.flow === 'assessment' || value.flow === 'presentation';
    }
    // End Lite validators.
    const options = new Map();
    // Keep only fields needed for server routing, participant authorization,
    // redaction and state transitions readable. Dotted updates and snapshots
    // bind the same logical path as authenticated additional data.
    function control(path) {
        return /^(participantCount|democracy\.(phase|isActive)|quizState\.teams\.[^.]+|roster\.[^.]+\.(uid|status|lastSeen|joinedAt|signalAt|viewingAt|viewingResourceAt|viewingResourceStatus|readingPreferenceAt))$/.test(path)
            || /^escapeRoomState\.(mode|isActive|isPaused|attemptId|teams\.[^.]+|conceptQuest\.(phase|turnKey|actionSchema))$/.test(path)
            || /^escapeRoomState\.teamProgress\.All\.(questVotes|questVoteTurns|questRoles)\.[^.]+$/.test(path)
            || /^escapeRoomState\.teamProgress\.All\.(questActions|boardActions|connectedActions)\.[^.]+\.(attemptId|requestId|nodeId|kind|turn|turnKey|targetId|abilityId|roleId|supportId|supportTargetUid|submittedAt)$/.test(path)
            || /^escapeRoomState\.teamProgress\.All\.boardRuns\.[^.]+\.(turn|members|steps\.[^.]+\.(retryRound|phase|targetId|result\.(mk|ak)))$/.test(path);
    }
    async function field(doc, path, value, read) {
        if (value == null || (!read && value.__op === 'deleteField')) return value;
        const name = path.join('.');
        if (doc === 's' && control(name)) return value;
        if (doc === 's' && name === 'democracy.activeOptions' && Array.isArray(value)) {
            // Reuse the exact sealed option for a vote so the server can still
            // enforce membership without learning the option text. Evict oldest
            // entries FIFO instead of clearing mid-batch, so current poll options
            // are never dropped if the cache hits its 512-entry bound.
            const pairs = await Promise.all(value.map(async item => [item, await box('poll-option', item, read)]));
            for (const [item, result] of pairs) {
                const key = read ? result : item;
                const val = read ? item : result;
                if (options.has(key)) options.delete(key);
                options.set(key, val);
                while (options.size > 512) options.delete(options.keys().next().value);
            }
            return pairs.map(([, result]) => result);
        }
        if (doc === 's' && /^democracy\.votes\.[^.]+$/.test(name)) {
            if (read) return box('poll-option', value, true);
            if (!options.has(value)) throw Error('Refresh the active poll before voting.');
            return options.get(value);
        }
        if (doc === 's' && /^escapeRoomState\.teamProgress\.All\.boardActions\.[^.]+\.value$/.test(name) && value === '') return '';
        const roster = doc === 's' && /^roster\.[^.]+\.[^.]+$/.test(name);
        const receipt = doc === 's' && /^quizState\.responseReceipts\.[^.]+$/.test(name);
        if (!roster && !receipt && typeof value === 'object' && !Array.isArray(value)) {
            const entries = await Promise.all(Object.entries(value).map(async ([part, child]) => {
                try { return [part, await field(doc, [...path, part], child, read)]; }
                catch (error) {
                    // One malformed participant entry must not stall the class.
                    if (read && doc === 's' && /^(roster|democracy\.votes|quizState\.responseReceipts|bridgeReactions|escapeRoomState\.teamProgress\.All\.(boardActions|connectedActions|questActions))$/.test(name)) return null;
                    throw error;
                }
            }));
            return Object.fromEntries(entries.filter(Boolean));
        }
        const result = await box([doc, ...path], value, read);
        const plain = read ? result : value;
        if (roster && /^(name|xp|signal|viewingResourceId|readingTheme|readingThemeFavorites|wsProgress|wsProbeResult|organizerProgress|activityProgress|imageDelivery)$/.test(path[2])
            && !validParticipantRosterField(path[2], plain, path[1])) throw Error('Invalid Lite roster value.');
        if (receipt && !validQuizResponseReceipt(plain)) throw Error('Invalid Lite quiz receipt.');
        if (/\.questActions\.[^.]+\.answerIndex$/.test(name) && (!Number.isInteger(plain) || plain < 0 || plain > 5)) throw Error('Invalid Lite answer.');
        if (/\.connectedActions\.[^.]+\.value$/.test(name) && !/^[0-9,]{0,40}$/.test(plain)) throw Error('Invalid room action.');
        if (/\.boardActions\.[^.]+\.value$/.test(name) && !/^[0-9,]{1,24}$/.test(plain)) throw Error('Invalid board action.');
        return result;
    }
    const message = (boxName, uid) => ['message', boxName, boxName === 'down' ? 'teacher' : uid];
    return {
        async encode(request) {
            const p = JSON.parse(JSON.stringify(request), clean);
            if (p.a === 'send') p.v = await box(message(p.box, p.uid), p.v, false);
            if (p.a === 'dset') p.d = await field(p.p, [], p.d, false);
            if (p.a === 'dpatch') {
                for (const name of Object.keys(p.u)) p.u[name] = await field(p.p, name.split('.'), p.u[name], false);
            }
            return p;
        },
        async decode(request, response) {
            if (response.d !== undefined) response.d = await field(request.p, [], response.d, true);
            for (const entry of response.docs || []) {
                if (entry.d !== undefined && !String(entry.p).startsWith('c:')) entry.d = await field(entry.p, [], entry.d, true);
            }
            for (const [, msg] of response.b?.[request.box]?.m || []) {
                try {
                    const v = await box(message(request.box, msg.f), msg.v, true);
                    if (request.box === 'down') msg.v = v;
                    else if (v?.kind === 'student') msg.v = { kind: 'student', uid: msg.f, name: String(v.name || 'Student').slice(0, 40), hand: v.hand === true };
                    else if (v?.kind === 'rtc' && v.sdp?.type === 'offer' && typeof v.sdp.sdp === 'string' && v.sdp.sdp.length <= 70000) {
                        msg.v = { kind: 'rtc', uid: msg.f, sdp: { type: 'offer', sdp: v.sdp.sdp } };
                    } else msg.v = null;
                } catch (_) { msg.v = null; } // Discard a corrupt frame without wedging the receive cursor.
            }
            return response;
        }
    };
  }
  window.AlloModules.MailboxLiteCodec = { create };
})();
