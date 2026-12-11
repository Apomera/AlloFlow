// updateTraffic and updateCyclists exactly as they were in stem_lab/stem_tool_roadready.js
// at 459f98bdf7 (2026-10-29), before the rider safety rounds. The roadready_*rider* tests
// compare unaffected motion with this code. Not loaded by the app.
        var updateTraffic = function(dt) {
          var traffic = trafficRef.current;
          var signals = signalsRef.current;
          var peds = pedsRef.current || [];
          var emergency = emergencyRef.current;
          var scn = currentScenario;
          // Main-road controls are authored by station, while a vehicle's world
          // Y drifts whenever it occupies a lateral lane on a bend. Keep all
          // approach/turn gates on the same local frame used for lane recovery.
          var roadStationFor = function(actor) {
            if (!actor) return 0;
            if (infiniteWorldRef.current && infiniteWorldRef.current.spline && !actor.crossStreet) {
              return typeof actor._roadStation === 'number'
                ? actor._roadStation
                : mainRoadLocalPoint(infiniteWorldRef.current, actor.x, actor.y).longitudinal;
            }
            return Number(actor.y) || 0;
          };
          var signalStationFor = function(signal) {
            if (!signal) return 0;
            if (infiniteWorldRef.current && infiniteWorldRef.current.spline) {
              return mainRoadLocalPoint(infiniteWorldRef.current, signal.x, signal.y).longitudinal;
            }
            return Number(signal.y) || 0;
          };
          // Each AI car may be in a different chunk than the player. Look up the
          // posted limit at the car's own y-position rather than reusing the
          // single scn.speedLimit (which only tracks the player's biome). Free
          // Explore: chunk biome → mph map. Scenario mode: scn.speedLimit. School
          // zones: 15 mph regardless of biome (Maine school-zone law).
          var getTrafficProfileAt = function(worldY) {
            if (infiniteWorldRef.current && typeof infiniteWorldRef.current.getChunk === 'function') {
              return infiniteWorldRef.current.getChunk(Math.floor(worldY / CHUNK_SIZE)) ||
                infiniteWorldRef.current.profile || {};
            }
            return getContinuousScenarioProfile(scn && scn.id) || {};
          };
          var getPostedLimitMphAt = function(worldY) {
            if (infiniteWorldRef.current) {
              var worldForLimit = infiniteWorldRef.current;
              var ci = Math.floor(worldY / CHUNK_SIZE);
              var ch = worldForLimit.getChunk(ci);
              if (ch && ch.biome) return worldPostedLimitMph(worldForLimit, ch, 25, worldY);
            }
            if (scn && scn.id === 'school_zone') return 15;
            if (scn && typeof scn.speedLimit === 'number' && isFinite(scn.speedLimit)) return scn.speedLimit;
            return 30;
          };
          traffic.forEach(function(t, idx) {
            // Default personality for legacy/cross-street cars that didn't get one.
            var pers = t.personality || { speedBias: 0.98, followMult: 1.0, aggro: 0.35, rollsStops: 0 };
            if (t._roundaboutState) {
              updateRoundaboutTrafficVehicle(t, dt, traffic.concat(cyclistsRef.current.filter(function(rider) { return !rider._hit; }),
                emergency ? [emergency] : []),
                carRef.current, currentVehicle.id, pedsRef.current);
              return;
            }
            var pedestrianPreviousPose = { x: t.x, y: t.y, heading: t.heading,
              _roadStation: t._roadStation, _turnProgress: t._turnProgress };
            // ── School bus stop-arm cycle ──
            // Periodically a school bus stops to pick up/drop off kids, extending its stop arm
            // and flashing red lights. Surrounding traffic must stop (enforced in the yield block
            // below). Cycle: 22–40s rolling, then 10s stopped (real stops average 10–20s; we
            // shaved that for game pacing while keeping it long enough to practice a real stop).
            // Deterministic stagger per-bus via traffic index.
            var busServiceStopAllowed = schoolBusServiceStopAllowed(
              getContinuousScenarioProfile(scn.id) || {});
            if (t.type === 'schoolbus' && !t.crossStreet && busServiceStopAllowed) {
              if (t._busCycleTimer === undefined) {
                // Stagger by index so all buses don't stop at the same moment
                t._busCycleTimer = 22 + (idx * 7) % 18;
                t._stopArmActive = false;
              }
              t._busCycleTimer -= dt;
              if (t._busCycleTimer <= 0) {
                t._stopArmActive = !t._stopArmActive;
                t._busCycleTimer = t._stopArmActive ? 10 : (22 + Math.random() * 18);
                // Reset per-cycle compliance + child-spawn flags so the next stop-arm
                // cycle is treated as a fresh event (not the same one being re-armed).
                if (t._stopArmActive) {
                  t._busCompArmed = false;
                  t._busCompLogged = null;
                  t._childSpawned = false;
                  t._childSpawnTimer = null;
                }
              }
              // While stop arm is active, override speed → 0 and set hard slowFor later.
            } else if (t.type === 'schoolbus' && !busServiceStopAllowed) {
              // Never carry an old stop cycle into a limited-access highway.
              t._stopArmActive = false;
              t._busCycleTimer = undefined;
              t._busCompArmed = false;
              t._busCompLogged = null;
            }
            // ── Direction-aware forward-vector helper ──
            // Cars travel along either Y (heading = ±π/2) or X (heading = 0 or π).
            // "ahead" of a car depends on which axis it travels along.
            // travelsY: flagged directly by crossStreet. On curved roads the heading can
            // swing up to ~0.55 rad off pure ±π/2, so heading-based inference would
            // incorrectly flip the car to "cross-street" on sharp curves.
            var travelsY = !t.crossStreet;
            var forwardSign = travelsY ? (t.heading > 0 ? 1 : -1)
              : (t._crossDirection || (Math.cos(t.heading) >= 0 ? 1 : -1));
            var forwardX = Math.cos(t.heading), forwardY = Math.sin(t.heading);
            var aheadOf = function(targetX, targetY) {
              var dxAhead = targetX - t.x, dyAhead = targetY - t.y;
              return { ahead: dxAhead * forwardX + dyAhead * forwardY,
                lat: -dxAhead * forwardY + dyAhead * forwardX };
            };
            // Look for nearest signal ahead. Signals ARE positioned on the main road —
            // main-road cars detect directly; cross-street cars treat the same signal as
            // controlling their perpendicular approach: main-road green = cross-street red.
            var slowFor = 0; // 0=clear, 1=slow, 2=stop
            // Detection range scales with speed: a fast car needs more distance to brake
            // smoothly to a stop. Stopping distance grows with v² so adding a v-proportional
            // term keeps fast traffic from overshooting the stop line.
            var aiSpeed = Math.abs(t.speed || 0);
            var signalDetectRange = metersToWorldUnits(Math.max(14, aiSpeed * 1.2 + (aiSpeed * aiSpeed) / (2 * 3.5)));
            // Track the signal currently controlling us (used below for stop-sign resume).
            var activeStopSign = null;
            var activeStopDist = Infinity;
            var activeControl = null;
            var activeControlDist = Infinity;
            var activeBumpDist = Infinity;
            signals.forEach(function(s) {
              if (!t.crossStreet) {
                // Main-road car: signal is on the main road ahead. On curves, raw `rel.lat`
                // (world X diff) can exceed 3 even for an in-path signal because the spline
                // bends. Use forward-distance gate only, but verify the signal is for our
                // road by checking spline center alignment at the signal's Y.
                var signalStation = signalStationFor(s);
                var controlY = s.type === 'flagger'
                  ? workZoneStopLineForDirection(s, forwardSign)
                  : intersectionStopLineCoordinate(signalStation, forwardSign);
                var rel = aheadOf(s.x, controlY);
                var splineAtSignal = (infiniteWorldRef.current && infiniteWorldRef.current.spline)
                  ? infiniteWorldRef.current.spline.centerAt(signalStation) : s.x;
                var signalLatFromSpline = Math.abs(s.x - splineAtSignal);
                if (rel.ahead > 0 && rel.ahead < signalDetectRange && signalLatFromSpline < 3) {
                  var mainMovementIndication = s.type === 'light'
                    ? trafficSignalMovementIndication(s, 'main', t._turnIntent || 'straight')
                    : null;
                  var controlledStop = s.type === 'flagger'
                    ? flaggerStopsDirection(s.state, forwardSign)
                    : (s.type === 'stop' || mainMovementIndication === 'red');
                  var mainMovement = intersectionMovementPath(
                    'main', forwardSign, t._turnIntent || 'straight');
                  if (!intersectionExitClear(infiniteWorldRef.current, s, mainMovement,
                      traffic, t.id, 6)) {
                    controlledStop = true;
                  }
                  if (controlledStop) {
                    // Stop signs are mandatory for every simulated driver.
                    // Personality affects approach style, never compliance.
                    slowFor = Math.max(slowFor, 2);
                    if (rel.ahead < activeControlDist) {
                      activeControl = s; activeControlDist = rel.ahead;
                    }
                    if (s.type === 'stop' && rel.ahead < activeStopDist) {
                      activeStopSign = s; activeStopDist = rel.ahead;
                    }
                  } else if (mainMovementIndication === 'yellow') {
                    // Stop for yellow whenever a comfortable stop remains possible.
                    // Continue only from the true dilemma zone.
                    var yellowFront = vehicleFootprint(t.type).length * 0.5 + 0.25;
                    var yellowStopNeed = yellowFront + 0.4 + (aiSpeed * aiSpeed) / (2 * 3.5);
                    if (rel.ahead > yellowStopNeed) {
                      slowFor = Math.max(slowFor, 2);
                      if (rel.ahead < activeControlDist) {
                        activeControl = s; activeControlDist = rel.ahead;
                      }
                    }
                  }
                }
              } else {
                // Cross-street car: project the painted stop line through the same
                // rotated local frame as the road, rather than assuming a world-X approach.
                if (t._chunk != null && s._chunk !== t._chunk) return;
                var crossSignalStation = signalStationFor(s);
                var crossSignalCenter = infiniteWorldRef.current && infiniteWorldRef.current.spline
                  ? mainRoadWorldPoint(infiniteWorldRef.current, crossSignalStation, 0) : s;
                var crossSignalPose = t._crossPose || crossStreetPose(crossSignalCenter.x, crossSignalCenter.y,
                  infiniteWorldRef.current && infiniteWorldRef.current.spline
                    ? infiniteWorldRef.current.spline.headingAt(crossSignalStation) : 0, 6.5, CROSS_STREET_LENGTH);
                var crossControlPoint = crossStreetWorldPoint(crossSignalPose,
                  intersectionStopLineCoordinate(0, forwardSign), t.laneOffset || 0);
                var distToCross = aheadOf(crossControlPoint.x, crossControlPoint.y).ahead;
                if (distToCross > 0 && distToCross < signalDetectRange) {
                  if (s.type === 'stop') {
                    // Cross-street traffic follows the same mandatory full-stop rule.
                    slowFor = Math.max(slowFor, 2);
                    if (distToCross < activeControlDist) { activeControl = s; activeControlDist = distToCross; }
                    if (distToCross < activeStopDist) { activeStopSign = s; activeStopDist = distToCross; }
                  } else {
                    var crossIndication = trafficSignalMovementIndication(
                      s, 'cross', t._turnIntent || 'straight');
                    var crossMovement = intersectionMovementPath(
                      'cross', forwardSign, t._turnIntent || 'straight');
                    var crossExitClear = intersectionExitClear(
                      infiniteWorldRef.current, s, crossMovement, traffic, t.id, 6);
                    if ((crossIndication !== 'green' &&
                         crossIndication !== 'green_arrow' &&
                         crossIndication !== 'flashing_yellow') || !crossExitClear) {
                      slowFor = Math.max(slowFor, 2);
                      if (distToCross < activeControlDist) { activeControl = s; activeControlDist = distToCross; }
                    }
                  }
                }
              }
            });
            // Active railroad crossings participate in the same distance-aware AI
            // braking model as red lights. The stop bar is selected on the car's
            // approach side of the track and projected through the curved-road frame.
            var rrControls = infiniteWorldRef.current && infiniteWorldRef.current._railroadCrossings;
            if (!t.crossStreet && rrControls) rrControls.forEach(function(rrControl) {
              var rrControlState = railroadCrossingControlState(timeRef.current, rrControl);
              var rrTanX = Math.sin(rrControl.heading || 0), rrTanY = Math.cos(rrControl.heading || 0);
              var rrLong = (t.x - rrControl.centerX) * rrTanX + (t.y - rrControl.centerY) * rrTanY;
              var rrApproachSign = rrLong < 0 ? -1 : 1;
              var rrStopX = rrControl.centerX + rrApproachSign * 2.2 * rrTanX;
              var rrStopY = rrControl.centerY + rrApproachSign * 2.2 * rrTanY;
              var rrAhead = aheadOf(rrStopX, rrStopY).ahead;
              if (!(rrAhead > 0 && rrAhead < signalDetectRange)) return;
              var rrPassiveKey = 'rr_' + rrControl.chunkIdx + '_' + rrApproachSign;
              var rrMandatoryStop = railroadRequiresFullStop(t.type, rrControl);
              t._railroadStops = t._railroadStops || {};
              var rrStopRecord = t._railroadStops[rrPassiveKey] ||
                (t._railroadStops[rrPassiveKey] = { timer: 0, complete: false });
              if (rrMandatoryStop && !rrStopRecord.complete) {
                slowFor = Math.max(slowFor, 2);
                if (Math.abs(t.speed) < 0.2 && rrAhead < 1.2) {
                  rrStopRecord.timer += dt;
                  if (rrStopRecord.timer >= 0.8) rrStopRecord.complete = true;
                } else if (rrAhead < 2.5) {
                  rrStopRecord.timer = 0;
                }
              } else if (rrControlState.stopRequired) {
                slowFor = Math.max(slowFor, 2);
              } else if (rrControl.activeControl === false && rrAhead < 12) {
                slowFor = Math.max(slowFor, 1); // slow, look, and listen at passive crossbucks
              }
              if (slowFor === 2 && rrAhead < activeControlDist) {
                activeControl = rrControl; activeControlDist = rrAhead;
              }
           });
            // AI anticipates the same finite, rotated speed-bump features used by
            // player contact instead of discovering them only after impact.
            var aiBumps = infiniteWorldRef.current && infiniteWorldRef.current._speedBumps;
            if (!t.crossStreet && aiBumps) aiBumps.forEach(function(aiBump) {
              var bumpTanX = Math.sin(aiBump.heading || 0), bumpTanY = Math.cos(aiBump.heading || 0);
              var bumpPerpX = Math.cos(aiBump.heading || 0), bumpPerpY = -Math.sin(aiBump.heading || 0);
              var bumpDx = aiBump.centerX - t.x, bumpDy = aiBump.centerY - t.y;
              var bumpAhead = bumpDx * forwardX + bumpDy * forwardY;
              var bumpLateral = Math.abs(bumpDx * bumpPerpX + bumpDy * bumpPerpY);
              if (bumpAhead > 0 && bumpAhead < 18 && bumpLateral <= aiBump.halfWidth + 1) {
                activeBumpDist = Math.min(activeBumpDist, bumpAhead);
              }
            });
            // Left-turners wait behind the stop bar for a safe opposing gap even
            // on green. This prevents the prior corner-cutting conflict where AI
            // immediately crossed an oncoming vehicle's path.
            if (!t.crossStreet && t._turnIntent === 'left' && t._turnSignal) {
              var leftStopY = intersectionStopLineCoordinate(
                signalStationFor(t._turnSignal), forwardSign);
              var leftStopRel = aheadOf(t._turnSignal.x, leftStopY);
              if (leftStopRel.ahead > 0 && leftStopRel.ahead < signalDetectRange) {
                var leftGap = leftTurnGapState(traffic, t, t._turnSignal, carRef.current,
                  infiniteWorldRef.current);
                var protectedLeft = trafficSignalMovementIndication(
                  t._turnSignal, 'main', 'left') === 'green_arrow';
                if (!protectedLeft && !leftGap.clear) {
                  slowFor = Math.max(slowFor, 2);
                  if (leftStopRel.ahead < activeControlDist) {
                    activeControl = t._turnSignal;
                    activeControlDist = leftStopRel.ahead;
                  }
                }
              }
            }
           // ── Stop-sign resume logic (prevents 4-way deadlock) ──
            // If we've been stopped at a stop sign for long enough, scan for cross-traffic
            // (and the player). If the intersection is clear, proceed. Otherwise stay put.
            // Each vehicle gets its own random wait (1.2–3.2s) + small per-vehicle jitter
            // to break ties so two AIs at a 4-way don't both move on the same frame.
            if (activeStopSign && slowFor === 2 && Math.abs(t.speed) < 0.4) {
              var stopKey = (activeStopSign.x | 0) + '_' + (activeStopSign.y | 0);
              if (!t._stopArrivedAt) {
                t._stopArrivedAt = timeRef.current;
                // Enqueue ourselves at this sign so the first car to arrive gets
                // priority. Without this, two cars at a 4-way could each defer
                // to the other forever.
                var arrivalQ = stopSignQueueRef.current[stopKey];
                if (!arrivalQ) arrivalQ = stopSignQueueRef.current[stopKey] = [];
                var alreadyQ = false;
                for (var aqi = 0; aqi < arrivalQ.length; aqi++) {
                  if (arrivalQ[aqi].vehicleId === t.id) { alreadyQ = true; break; }
                }
                if (!alreadyQ) arrivalQ.push({ vehicleId: t.id, arrivedAt: timeRef.current });
              }
              if (t._stopWaitTarget == null) t._stopWaitTarget = 1.2 + Math.random() * 2.0 + (idx % 7) * 0.08;
              var waitedFor = timeRef.current - t._stopArrivedAt;
              if (waitedFor >= t._stopWaitTarget) {
                // Right-of-way gate: are we the front of the arrival queue?
                // Prune stale entries (>10s) before checking — covers the case
                // where a queued car got recycled or teleported off.
                // Also drop entries whose owning car no longer has _stopArrivedAt
                // set (they respawned or moved past the stop), otherwise the
                // next car at this sign would yield to a "ghost" queue head for
                // up to 10 seconds — visible as a stopped car idling for no
                // reason at a 4-way stop.
                var arrivalQ2 = stopSignQueueRef.current[stopKey] || [];
                while (arrivalQ2.length) {
                  var headEntry = arrivalQ2[0];
                  var headCar = null;
                  for (var hci = 0; hci < traffic.length; hci++) {
                    if (traffic[hci] && traffic[hci].id === headEntry.vehicleId) { headCar = traffic[hci]; break; }
                  }
                  var headStale = (timeRef.current - headEntry.arrivedAt > 10) ||
                                  !headCar || !headCar._stopArrivedAt;
                  if (!headStale) break;
                  arrivalQ2.shift();
                }
                if (arrivalQ2.length > 0 && arrivalQ2[0].vehicleId !== t.id) {
                  // Someone arrived first — yield and re-check soon.
                  t._stopWaitTarget = waitedFor + 0.4;
                  return;
                }
                // Wait satisfied — look both ways before going.
                var intersectionClear = true;
                var iX = activeStopSign.x, iY = activeStopSign.y;
                // Cross-axis AI traffic inside the intersection box (4 cells)
                traffic.forEach(function(other, oi) {
                  if (!intersectionClear || oi === idx) return;
                  // Direct flag, curve-safe (heading-based inference misfires on bent roads).
                  var oYaxis = !other.crossStreet;
                  if (oYaxis === travelsY) {
                    // Same axis: only a concern if another car is immediately in front of us at the same stop
                    var rel2 = aheadOf(other.x, other.y);
                    if (rel2.ahead > 0 && rel2.ahead < 3 && Math.abs(rel2.lat) < 2) intersectionClear = false;
                    return;
                  }
                  // Cross-axis: a car inside or entering the intersection?
                  if (Math.hypot(other.x - iX, other.y - iY) < 4 && Math.abs(other.speed) > 0.5) {
                    intersectionClear = false;
                  }
                });
                // Player check — if the player is in or entering the intersection, yield.
                if (intersectionClear) {
                  var playerCar = carRef.current;
                  if (playerCar && Math.hypot(playerCar.x - iX, playerCar.y - iY) < 5 && Math.abs(playerCar.speed) > 0.3) {
                    intersectionClear = false;
                  }
                }
                if (intersectionClear) {
                  var exitMovement = intersectionMovementPath(
                    t.crossStreet ? 'cross' : 'main',
                    t.crossStreet ? (t._crossDirection || forwardSign) : forwardSign,
                    t._turnIntent || 'straight');
                  intersectionClear = intersectionExitClear(
                    infiniteWorldRef.current, activeStopSign, exitMovement,
                    traffic, t.id, 6);
                }
                if (intersectionClear) {
                  var reservationApproach = t.crossStreet ? 'cross' : 'main';
                  var reservationDirection = t.crossStreet
                    ? (t._crossDirection || forwardSign) : forwardSign;
                  var reservationMovement = intersectionMovementPath(
                    reservationApproach, reservationDirection, t._turnIntent || 'straight');
                  intersectionClear = requestIntersectionReservation(
                    intersectionReservationRef.current, stopKey, t.id,
                    reservationMovement, timeRef.current, 2.8);
                }
                if (intersectionClear) {
                  // Release — downgrade slowFor so target speed returns to normal
                  slowFor = 0;
                  t._stopReleasedAt = timeRef.current;
                  t._stopArrivedAt = 0;
                  t._stopWaitTarget = null;
                  // Pop ourselves off the arrival queue so the next car gets priority.
                  var releaseQ = stopSignQueueRef.current[stopKey];
                  if (releaseQ) {
                    for (var rqi = releaseQ.length - 1; rqi >= 0; rqi--) {
                      if (releaseQ[rqi].vehicleId === t.id) releaseQ.splice(rqi, 1);
                    }
                  }
                } else {
                  // Not clear — extend the wait by 0.6s and try again
                  t._stopWaitTarget = waitedFor + 0.6;
                }
              }
            } else if (!activeStopSign) {
              // No stop sign controlling us anymore — clear the arrival state.
              // Don't bother removing ourselves from any queue here; stale entries
              // get pruned by the >10s check above.
              t._stopArrivedAt = 0;
              t._stopWaitTarget = null;
            }
            // Within 1.5s of a release, keep slowFor low so we actually accelerate away
            // even if we cross the sign's detection range again on the next frame.
            if (t._stopReleasedAt && timeRef.current - t._stopReleasedAt < 1.5) {
              slowFor = Math.min(slowFor, 1);
            }
            // ── Yield to cyclists when passing close ──
            (cyclistsRef.current || []).forEach(function(cy) {
              if (!cy) return;
              var crel = aheadOf(cy.x, cy.y);
              // If cyclist is directly ahead and we haven't passed them, slow to give room.
              if (crel.ahead > 0 && crel.ahead < 4 && Math.abs(crel.lat) < 2) {
                slowFor = Math.max(slowFor, 1);
              }
            });
            // ── Intersection safety: check cross-traffic before entering ──
            // Real drivers look both ways even on green because red-light-runners exist.
            // If we're approaching an intersection (any signal within ~8 cells) AND any
            // cross-axis vehicle (or the player) is dangerously close to the same
            // intersection, slow more.
            signals.forEach(function(s) {
              // Now scans BOTH lights and stop signs (was lights-only).
              if (!s || (s.type !== 'light' && s.type !== 'stop' && s.type !== 'flagger')) return;
              var rel = aheadOf(s.x, s.y);
              if (rel.ahead < 0 || rel.ahead > 9) return;
              // We're approaching this intersection. Scan for a car on the cross axis
              // that might cross our path. "crossingCar" = car whose axis of travel is
              // perpendicular to ours AND close to the intersection point (s.x, s.y).
              traffic.forEach(function(other, oi) {
                if (oi === idx) return;
                // Direct flag check (curve-safe). Heading-based inference would misfire
                // on bent main-road cars whose heading deviates >0.3 rad from pure ±π/2.
                var otherTravelsY = !other.crossStreet;
                var sameAxis = (otherTravelsY && travelsY) || (!otherTravelsY && !travelsY);
                if (sameAxis) return; // only concerned with cross-axis traffic
                var odx = other.x - s.x, ody = other.y - s.y;
                var odist = Math.hypot(odx, ody);
                // Cross-traffic within 4 cells of intersection + actually moving = potential red-light runner
                // (was `speed > 3` — lowered to `> 1` so slow-rolling stop-sign-runners also trigger caution)
                if (odist < 4 && Math.abs(other.speed) > 1) {
                  // Extra caution — slow from target
                  slowFor = Math.max(slowFor, 1);
                }
              });
              // ── Also watch for the PLAYER in the intersection ──
              // Previously the scan only covered AI traffic; AI approaching a green light
              // wouldn't slow for a player who just ran the red. Now it does.
              var playerCar = carRef.current;
              if (playerCar) {
                var pYaxis = Math.abs(Math.abs(playerCar.heading) - Math.PI / 2) < 0.3;
                var pSameAxis = (pYaxis && travelsY) || (!pYaxis && !travelsY);
                if (!pSameAxis) {
                  var pdx = playerCar.x - s.x, pdy = playerCar.y - s.y;
                  var pdist = Math.hypot(pdx, pdy);
                  if (pdist < 5 && Math.abs(playerCar.speed) > 1) {
                    // Player is crossing our path — be more cautious than for AI (player
                    // is harder to predict and more prone to mistakes).
                    slowFor = Math.max(slowFor, 2);
                  }
                }
              }
            });
            // ── Yield to emergency vehicles: pull right + slow ──
            // When an emergency vehicle is active, every traffic car slows dramatically
            // and shifts its lane offset toward the right shoulder (outer edge).
            if (emergency && !emergency.responded) {
              var erel = aheadOf(emergency.x, emergency.y);
              // Curve-safe "on the same road" check: both AI and emergency project onto
              // the spline; their perpendicular offsets should be within ~road width.
              var emRoadCheck = true;
              if (!t.crossStreet) {
                var emiwSp = infiniteWorldRef.current && infiniteWorldRef.current.spline;
                if (emiwSp) {
                  var aiRoadFrame = mainRoadLocalPoint(infiniteWorldRef.current, t.x, t.y);
                  var emRoadFrame = mainRoadLocalPoint(infiniteWorldRef.current,
                    emergency.x, emergency.y);
                  emRoadCheck = Math.abs(aiRoadFrame.lateral - emRoadFrame.lateral) < 6;
                } else {
                  emRoadCheck = Math.abs(erel.lat) < 8;
                }
              } else {
                emRoadCheck = Math.abs(erel.lat) < 8;
              }
              // Within 20 cells in any direction AND on the same road — react.
              if (Math.abs(erel.ahead) < 20 && emRoadCheck) {
                slowFor = Math.max(slowFor, 1);
                // Shift toward the outer edge — direction-dependent.
                if (!t.crossStreet && t.laneOffset !== undefined) {
                  var emergencyTravelSign = t.heading > 0 ? 1 : -1;
                  var emergencyProfile = getTrafficProfileAt(roadStationFor(t));
                  var pullOver = trafficRightShoulderOffset(
                    emergencyProfile, emergencyTravelSign);
                  if (!t._emergencyPullOver) {
                    t._emergencyHomeLaneOffset = nearestAuthoredTrafficLaneOffset(
                      emergencyProfile, emergencyTravelSign, t.laneOffset);
                  }
                  t._emergencyPullOver = true;
                  // Cancel any in-flight lane change so it doesn't overwrite the pullover.
                  if (t._pendingLaneOffset !== undefined && t._pendingLaneOffset !== null) {
                    t._pendingLaneOffset = null;
                    t._pendingLaneTimer = 0;
                    t._blinkerCancelTimer = 0;
                    t.blinker = 1; // right signal — pulling right
                  }
                  // Gradual pull-over (not instant snap)
                  t.laneOffset += (pullOver - t.laneOffset) * Math.min(1, dt * 1.5);
                }
              } else if (t._emergencyPullOver) {
                // The emergency vehicle has passed. Return to the exact authored
                // lane this car occupied before pulling over.
                var returnTravelSign = t.heading > 0 ? 1 : -1;
                var returnProfile = getTrafficProfileAt(roadStationFor(t));
                var returnLane = isFinite(t._emergencyHomeLaneOffset)
                  ? t._emergencyHomeLaneOffset
                  : nearestAuthoredTrafficLaneOffset(returnProfile, returnTravelSign, t.laneOffset);
                t.laneOffset += (returnLane - t.laneOffset) * Math.min(1, dt * 1.5);
                if (Math.abs(t.laneOffset - returnLane) < 0.1) {
                  t.laneOffset = returnLane;
                  t._emergencyPullOver = false;
                  t._emergencyHomeLaneOffset = null;
                }
              }
            } else if (t._emergencyPullOver) {
              // Emergency is gone or has been acknowledged; finish the same
              // lane-preserving recovery even without an active responder.
              var returnTravelSignPost = t.heading > 0 ? 1 : -1;
              var returnProfilePost = getTrafficProfileAt(roadStationFor(t));
              var returnLanePost = isFinite(t._emergencyHomeLaneOffset)
                ? t._emergencyHomeLaneOffset
                : nearestAuthoredTrafficLaneOffset(
                    returnProfilePost, returnTravelSignPost, t.laneOffset);
              t.laneOffset += (returnLanePost - t.laneOffset) * Math.min(1, dt * 1.5);
              if (Math.abs(t.laneOffset - returnLanePost) < 0.1) {
                t.laneOffset = returnLanePost;
                t._emergencyPullOver = false;
                t._emergencyHomeLaneOffset = null;
              }
            }
            // ── Defensive-driver awareness: erratic player expansion ──
            // If the player's safety score is dropping or their recent actions are chaotic,
            // nearby AI cars silently extend their follow distance. Real defensive drivers do this.
            var pSafety = statsRef.current.safetyScore;
            var erraticMult = 1.0;
            if (pSafety < 70) erraticMult = 1.35;
            else if (pSafety < 50) erraticMult = 1.6;
            // Also expand if we've seen many hard brakes recently
            if (statsRef.current.hardBrakes >= 3) erraticMult = Math.max(erraticMult, 1.3);
            // Follow car ahead — distance scaled by personality.followMult + erraticMult (direction-aware).
            var followFar = metersToWorldUnits(recommendedFollowingMeters(Math.abs(t.speed), scn.weather, pers.followMult * erraticMult));
            var followNear = Math.max(6, followFar * 0.5);
            traffic.forEach(function(other, j) {
              if (j === idx) return;
              // Same-lane detection must be curve-safe: use laneOffset proximity, not world X.
              // Also require same-direction (otherwise oncoming traffic would trigger braking).
              if (!t.crossStreet && !other.crossStreet) {
                // Use road station rather than raw world Y. Raw Y compresses
                // distance on bends and can reverse ordering on a tight curve,
                // which made AI brake late and stack into a leader.
                var aiFollowState = followingVehicleRoadState(
                  infiniteWorldRef.current, t, other, 1.0);
                if (!aiFollowState.eligible || !aiFollowState.sameLane) return;
                if (!(aiFollowState.ahead > 0)) return;
                var otherAhead = followingCenterDistance(infiniteWorldRef.current, t, other, aiFollowState);
                if (otherAhead > 0 && otherAhead < followNear) slowFor = Math.max(slowFor, 2);
                else if (otherAhead > 0 && otherAhead < followFar) slowFor = Math.max(slowFor, 1);
                // ── AI-vs-AI emergency brake ──
                // When VERY close behind another car in the same lane (< 3m, closing speed
                // > 2 m/s), apply a hard decel burst — the soft 0.5s speed lerp alone
                // wasn't enough to prevent rear-ends in heavy traffic. Mirrors the player-
                // vs-AI AEB logic so AI cars don't stack into each other.
                if (otherAhead > 0 && otherAhead < 3 && t.speed - other.speed > 2) {
                  t.speed = Math.max(0, t.speed - 8 * dt); // ~0.8g hard decel
                  t._aeb = true;
                }
                return;
              }
              // Cross-street or mixed: fall back to aheadOf (axis-aware).
              var otherRel = aheadOf(other.x, other.y);
              if (Math.abs(otherRel.lat) > 2) return;
              if (otherRel.ahead > 0 && otherRel.ahead < followNear) slowFor = Math.max(slowFor, 2);
              else if (otherRel.ahead > 0 && otherRel.ahead < followFar) slowFor = Math.max(slowFor, 1);
            });
            var pedestrianControl = trafficPedestrianControl(
              infiniteWorldRef.current, t, peds, signals, dt);
            t._pedestrianYielding = pedestrianControl.required;
            // If THIS vehicle is a school bus with active stop-arm, it must be stopped.
            if (t.type === 'schoolbus' && t._stopArmActive) slowFor = 2;
            // ── Yield to school buses with red flashers (stop-arm extended) ──
            // Use the shared legal road-frame model. This catches opposite outer
            // lanes on wide undivided roads and exempts traffic across a physical
            // median barrier. Only vehicles still approaching the bus should stop.
            traffic.forEach(function(other4, j4) {
              if (j4 === idx || other4.type !== 'schoolbus' ||
                  !other4._stopArmActive) return;
              var busRequirement = schoolBusStopRequirement(
                infiniteWorldRef.current, getTrafficProfileAt(roadStationFor(t)), t, other4);
              if (!busRequirement.required || busRequirement.ahead <= 0) return;
              var busPlanDistance = schoolBusApproachDistanceWorld(
                t.speed, scn.weather);
              if (busRequirement.ahead < busPlanDistance) {
                slowFor = Math.max(slowFor, 2);
              }
            });
            // React to PLAYER car — slow down, honk, or AEB (emergency brake).
            // Use spline-perpendicular lateral distance so we don't false-positive on bends.
            // Cross-street cars are skipped entirely: they're on a perpendicular street
            // and shouldn't AEB-brake for a main-road player who happens to share a
            // raw-X coordinate while transiting the intersection.
            var playerCar = carRef.current;
            var playerTrafficSize = vehicleFootprint(currentVehicle && currentVehicle.id);
            var followerTrafficSize = vehicleFootprint(t.type);
            var playerFollowLaneTolerance =
              (playerTrafficSize.width + followerTrafficSize.width) * 0.5 + 0.25;
            var playerFollowState = !t.crossStreet
              ? followingVehicleRoadState(infiniteWorldRef.current, t, playerCar,
                playerFollowLaneTolerance)
              : null;
            var playerSameLane = !!(playerFollowState && playerFollowState.eligible &&
              playerFollowState.sameLane);
            var playerAhead = playerSameLane
              ? followingCenterDistance(infiniteWorldRef.current, t, playerCar, playerFollowState) : Infinity;
            if (playerSameLane && !t.crossStreet) {
              if (playerAhead > 0 && playerAhead < 3) {
                // Very close behind player — EMERGENCY AUTOMATIC BRAKING (AEB-style).
                // Real modern cars brake at up to 1g when a collision is imminent.
                // We set the AI's target speed to 0 AND apply an extra decel burst.
                slowFor = Math.max(slowFor, 2);
                t._aeb = true;
                t.speed = Math.max(0, t.speed - 8 * dt); // hard ~0.8g deceleration burst
                // If the emergency brake wasn't enough → crash. Attribute fault correctly.
                if (t.speed > 2 && playerAhead < 1.2) {
                  if (!t._rearEndCooldown || timeRef.current - t._rearEndCooldown > 8) {
                    t._rearEndCooldown = timeRef.current;
                    // Set the generic collision cooldown too — without this, the
                    // AI-vs-player collision check at ~line 8307 would fire on the
                    // same frame and double-charge the crash + safety penalty.
                    t._hitCooldown = timeRef.current;
                    statsRef.current.crashes++;
                    statsRef.current._lastCrashAt = timeRef.current;
                    // ── FAULT DETERMINATION ──
                    // Normally a rear-end = rear car's fault (following too close). BUT if the
                    // player brake-checked (they just decelerated hard from speed to near-stop),
                    // it's the player's fault. Detect via lastStateRef for player.
                    // Detect a brake-check over the last ~1s of black-box history.
                    // (Two prior versions were unreachable: reading lastStateRef
                    // .speed compared the current speed to itself, and even a true
                    // one-frame delta can't clear a 40 m/s² bar when max braking
                    // is ~7 m/s². A 1-second window catches a real slam: >8 m/s
                    // down to <2 m/s at ≥0.6g sustained.)
                    var bbArr = blackBoxRef.current || [];
                    var plPrevSpd = 0;
                    for (var bbi = bbArr.length - 1; bbi >= 0; bbi--) {
                      if (timeRef.current - bbArr[bbi].t >= 1.0) { plPrevSpd = Math.abs(bbArr[bbi].speed); break; }
                    }
                    var speedLost = plPrevSpd - Math.abs(playerCar.speed); // m/s shed over ~1s
                    var brakeCheck = plPrevSpd > 8 && Math.abs(playerCar.speed) < 2 && speedLost > 6;
                    if (brakeCheck) {
                      // Player's fault: brake-check. Counted in `crashes` and
                      // NOT in aiCausedCrashes, so it reads as learner fault.
                      statsRef.current.crashes = (statsRef.current.crashes || 0) + 1;
                      statsRef.current.safetyScore -= 15;
                      addToast('💥 You brake-checked — the car behind couldn\'t stop. -15 YOUR FAULT');
                      eventToastRef.current = { msg: '💥 Brake-check rear-end. Slow gradually; check your mirrors first.', until: timeRef.current + 5 };
                      speak('You were rear-ended after a sudden brake. Slow gradually next time.');
                    } else {
                      // AI's fault: following too close. Both counters move.
                      // aiCausedCrashes is subtracted FROM crashes by the two
                      // graders, so incrementing it alone made every AI
                      // rear-end cancel a real at-fault crash: two of these
                      // erased two genuine learner crashes and the road test
                      // reported PASSED. Bumping both keeps the difference
                      // equal to the learner's own count.
                      statsRef.current.crashes = (statsRef.current.crashes || 0) + 1;
                      if (!statsRef.current.aiCausedCrashes) statsRef.current.aiCausedCrashes = 0;
                      statsRef.current.aiCausedCrashes++;
                      // No penalty to safety (or a tiny -2 for not being defensive enough)
                      statsRef.current.safetyScore -= 2;
                      addToast('💥 Rear-ended! The car behind was following too close. -2 (mostly not your fault)');
                      eventToastRef.current = { msg: '⚠️ AI at fault — they tailgated. In reality you\'d collect their insurance.', until: timeRef.current + 5 };
                      speak('You were rear-ended. The driver behind was following too closely.');
                    }
                    t.speed *= 0.3;
                    playerCar.speed += t.speed * 0.2; // push player forward
                  }
                }
              } else if (playerAhead > 0 && playerAhead < 6) {
                // Approaching player in our lane — slow down defensively.
                // Emergency: if we're fast and closing hard, engage AEB mode.
                var closingSpeed = t.speed - Math.abs(playerCar.speed);
                if (closingSpeed > 6 && playerAhead < 4.5) {
                  t._aeb = true;
                  t.speed = Math.max(0, t.speed - 5 * dt); // hard brake
                }
                // Approaching player — slow down
                slowFor = Math.max(slowFor, 1);
                // Honk if player is noticeably slower than the limit (below ~50%).
                // The old 30% threshold meant honks only triggered at near-stall speeds —
                // a real driver behind you starts honking once you're well below traffic flow.
                if (Math.abs(playerCar.speed) < scn.speedLimit * MPH_TO_MS * 0.5 && Math.abs(playerCar.speed) > 0.5) {
                  if (!t._honkCooldown || timeRef.current - t._honkCooldown > 10) {
                    t._honkCooldown = timeRef.current;
                    addToast('📢 Car behind you is honking — you\'re going too slow!');
                    // Play honk sound
                    try {
                      var ac = audioRef.current.ctx;
                      if (ac) {
                        var honk = ac.createOscillator();
                        var hg = ac.createGain();
                        honk.type = 'square'; honk.frequency.value = 350;
                        hg.gain.value = 0.04;
                        honk.connect(hg); hg.connect(ac.destination);
                        honk.start();
                        hg.gain.setTargetAtTime(0, ac.currentTime + 0.4, 0.08);
                        honk.stop(ac.currentTime + 0.5);
                      }
                    } catch(e) {}
                  }
                }
              } else if (playerAhead > 0 && playerAhead < 10) {
                // Far behind player — just match speed if player is slower
                if (Math.abs(playerCar.speed) < t.speed * 0.7) slowFor = Math.max(slowFor, 1);
              }
            }
            // Adjust speed. Look up the posted limit at this car's own y so AI
            // cars react to the biome / school zone they're actually in, not just
            // wherever the player happens to be. Personality.speedBias drifts each
            // driver back toward their own +/- bias around the limit (was: only
            // applied at spawn, then immediately lerped away).
            var speedLimitMph = getPostedLimitMphAt(roadStationFor(t));
            var targetSpeed;
            if (slowFor === 2) {
              // Distance-aware deceleration for every active stop control: target
              // speed is sized so the vehicle's front comes to rest BEFORE the
              // painted stop bar, not somewhere arbitrary inside the crosswalk. Real drivers
              // stop at the line; the previous flat targetSpeed=0 + speed-lerp let
              // fast approachers overshoot. Uses kinematic v² = 2·a·d so the
              // deceleration profile is smooth and physically grounded.
              if (activeControl && activeControlDist > 0 && activeControlDist < signalDetectRange) {
                var aiFrontOverhang = vehicleFootprint(t.type).length * 0.5 + 0.25;
                var stopLineDist = Math.max(0, activeControlDist - aiFrontOverhang);
                if (stopLineDist > 0.3) {
                  var brakeA = 3.5; // m/s² — comfortable, well under panic stop
                  targetSpeed = Math.sqrt(2 * brakeA * stopLineDist);
                } else {
                  targetSpeed = 0; // at or past the stop bar: full stop
                }
              } else {
                targetSpeed = 0;
              }
            }
            else if (slowFor === 1) targetSpeed = speedLimitMph * 0.4 * MPH_TO_MS;
            else {
              var desiredCruiseMph = (speedLimitMph - 3 + (idx % 4) * 0.8) *
                Math.min(1, Math.max(0.75, Number(pers.speedBias) || 1));
              targetSpeed = Math.min(speedLimitMph, Math.max(5, desiredCruiseMph)) * MPH_TO_MS;
            }
            if (activeBumpDist < Infinity) {
              var bumpTargetMph = 5 + Math.min(7, activeBumpDist * 0.55);
              targetSpeed = Math.min(targetSpeed, bumpTargetMph * MPH_TO_MS);
            }
            // Cap target speed when approaching or executing a turn so the car
            // doesn't barrel through the corner. ~12 mph through the turn,
            // ramping up smoothly with distance from the signal.
            if (t._turnIntent && t._turnSignal && !t._turning) {
              var dirSignTSp = Math.sin(t.heading) > 0 ? 1 : -1;
              var dyTSp = (signalStationFor(t._turnSignal) - roadStationFor(t)) * dirSignTSp;
              if (dyTSp > 0 && dyTSp < 8) {
                var turnApproachSpeed = (12 + dyTSp * 0.8) * MPH_TO_MS;
                targetSpeed = Math.min(targetSpeed, turnApproachSpeed);
              }
            }
            if (t._turning) {
              targetSpeed = Math.min(targetSpeed, 12 * MPH_TO_MS);
            }
            var playerFollowControl = null;
            if (playerSameLane && !t.crossStreet && playerAhead > 0) {
              var playerHeadingAlignment = Math.cos(
                (Number(playerCar.heading) || 0) - (Number(t.heading) || 0));
              var playerForwardSpeed = Math.max(0,
                (Number(playerCar.speed) || 0) * playerHeadingAlignment);
              playerFollowControl = trafficFollowingControl(
                playerAhead, playerFollowState.lateral, playerForwardSpeed,
                Math.max(Number(t.speed) || 0, targetSpeed),
                playerTrafficSize.length, followerTrafficSize.length,
                playerTrafficSize.width, followerTrafficSize.width, dt);
              targetSpeed = Math.min(targetSpeed, playerFollowControl.targetSpeed);
              if (playerFollowControl.braking) t._aeb = true;
            }
            // A pedestrian stop forms a queue. Its followers must protect the
            // lead vehicle's body too; otherwise the later overlap resolver can
            // push that safely stopped vehicle into the crossing.
            var pedestrianQueueSpeed = Infinity;
            if (peds.length) traffic.forEach(function(leader) {
              if (leader === t || !!leader.crossStreet !== !!t.crossStreet ||
                  (!pedestrianControl.required && !leader._pedestrianYielding)) return;
              var leadSize = vehicleFootprint(leader.type);
              var relation = !t.crossStreet ? followingVehicleRoadState(infiniteWorldRef.current, t, leader,
                (leadSize.width + followerTrafficSize.width) / 2 + 0.25) : null;
              if ((relation && (!relation.eligible || !relation.sameLane || relation.ahead <= 0)) ||
                  Math.cos(leader.heading - t.heading) < 0.5) return;
              var rel = relation ? { ahead: followingCenterDistance(infiniteWorldRef.current, t, leader, relation),
                lat: relation.lateral } : aheadOf(leader.x, leader.y);
              if (rel.ahead <= 0) return;
              var control = trafficFollowingControl(rel.ahead, rel.lat,
                Math.max(0, leader.speed * Math.cos(leader.heading - t.heading)),
                Math.max(t.speed, targetSpeed), leadSize.length, followerTrafficSize.length,
                leadSize.width, followerTrafficSize.width, dt);
              if (control.following) pedestrianQueueSpeed = Math.min(pedestrianQueueSpeed, control.targetSpeed);
            });
            // Frame-rate-independent approach: exp-based smoothing with a 0.5 s time
            // constant. `Math.min(1, dt * 2)` was biased toward low frame rates (AI cars
            // accelerated faster at 30 fps than 60 fps); this form converges at the same
            // rate regardless of fps.
            var speedLerp = 1 - Math.exp(-dt / 0.5);
            targetSpeed = Math.min(targetSpeed, pedestrianControl.targetSpeed, pedestrianQueueSpeed);
            t.speed += (targetSpeed - t.speed) * speedLerp;
            if (pedestrianControl.required) {
              t.speed = Math.min(t.speed, pedestrianControl.targetSpeed);
              slowFor = Math.max(slowFor, pedestrianControl.targetSpeed < 0.1 ? 2 : 1);
            }
            t.speed = Math.min(t.speed, pedestrianQueueSpeed);
            if (playerFollowControl && t.speed > playerFollowControl.targetSpeed) {
              // Smoothing is comfortable during ordinary changes, but cannot be
              // allowed to consume the remaining physical clearance.
              t.speed = playerFollowControl.targetSpeed;
            }
            // Expose slowFor to the renderer so brake lights match the AI's braking state.
            t._slowFor = slowFor;
            // Turn signal on AI vehicles — blink when slowing for a signal, BUT do not
            // clobber a pending-lane-change blinker or its cancel-drift.
            if (!t._pendingLaneOffset && !t._blinkerCancelTimer) {
              t.blinker = slowFor >= 1 ? ((idx % 3 === 0) ? -1 : (idx % 3 === 1) ? 1 : 0) : 0;
            }
            // ── Lane discipline: compute target X from spline center + laneOffset ──
            // Traffic now follows the road curve. t.laneOffset is the signed distance
            // from road centerline (positive = +X side). Cars gently steer toward their
            // target lane position instead of drifting freely.
            var centerXt = Math.floor(MAP_SIZE / 2);
            if (t.laneOffset === undefined) {
              // A lane offset on a bend changes the vehicle's raw world Y.
              // Resolve the authored chunk from road station so lane layout
              // does not briefly borrow the neighboring biome at a curve.
              var trafficStation = roadStationFor(t);
              var trafficChunk = infiniteWorldRef.current && infiniteWorldRef.current.getChunk
                ? infiniteWorldRef.current.getChunk(Math.floor(trafficStation / CHUNK_SIZE)) : null;
              var trafficLayout = roadLayoutFor(trafficChunk || getContinuousScenarioProfile(scn.id) || {});
              var trafficOneWay = oneWayRoadLayoutFor(trafficChunk || getContinuousScenarioProfile(scn.id) || {});
              var initialLaneMag = trafficLayout.laneCenters[trafficLayout.laneCenters.length - 1];
              t.laneOffset = trafficOneWay.enabled
                ? trafficOneWay.laneCenters[idx % trafficOneWay.laneCenters.length]
                : (t.heading > 0 ? -initialLaneMag : initialLaneMag);
            }
              // Construction traffic detours around the work-zone taper while
              // staying in its own direction of travel.
              if (!t.crossStreet && scn.id === 'construction' && infiniteWorldRef.current) {
                var wzTrafficStation = roadStationFor(t);
                var wzTrafficChunkIndex = Math.floor(wzTrafficStation / CHUNK_SIZE);
                var wzTrafficChunk = infiniteWorldRef.current.getChunk(wzTrafficChunkIndex);
                var wzLaneMag = scenarioRoadLayout('construction').laneCenters[0];
                var wzBounds = workZoneBoundsForChunk(wzTrafficChunkIndex);
                var southbound = t.heading > 0;
                var approachingOrInside = southbound && wzTrafficChunk.workZone &&
                  wzTrafficStation >= wzBounds.startY - 7 && wzTrafficStation <= wzBounds.endY + 1;
                if (approachingOrInside) {
                  t._workZoneDetour = true;
                  t.laneOffset += (wzLaneMag - t.laneOffset) * (1 - Math.exp(-dt / 0.65));
                  t.blinker = -1;
                } else if (t._workZoneDetour) {
                  var normalSouthboundLane = -wzLaneMag;
                  t.laneOffset += (normalSouthboundLane - t.laneOffset) * (1 - Math.exp(-dt / 0.8));
                  t.blinker = 1;
                  if (Math.abs(t.laneOffset - normalSouthboundLane) < 0.15) {
                    t.laneOffset = normalSouthboundLane;
                    t._workZoneDetour = false;
                    t.blinker = 0;
                  }
                }
              }
            if (!t.crossStreet && !t._laneChangeCooldown) t._laneChangeCooldown = 0;
            // Disable lane changes in no-pass zones: rural (solid double yellow), snow/fog/night,
            // and when within ~10 cells of an intersection (approach zone = no passing).
            var noPassZone = scn.id === 'rural' || scn.id === 'snow' || scn.id === 'fog' || scn.id === 'dawn';
            if (!noPassZone && infiniteWorldRef.current) {
              // In Free Explore, check the chunk biome for rural
              var trafficStationForRules = roadStationFor(t);
              var tCi = Math.floor(trafficStationForRules / CHUNK_SIZE);
              var tChunk = infiniteWorldRef.current.chunks && infiniteWorldRef.current.chunks[tCi];
              if (tChunk && tChunk.biome === 'rural') noPassZone = true;
              // Approaching an intersection in this or next chunk: also no-pass
              if (tChunk && tChunk.hasIntersection) {
                var intersectionWorldY = tCi * CHUNK_SIZE + tChunk.intersectionY;
                if (Math.abs(trafficStationForRules - intersectionWorldY) < 10) noPassZone = true;
              }
            }
            if (noPassZone) { t._laneChangeCooldown = Math.max(t._laneChangeCooldown || 0, 2); }
            // Lane-change decisions require the car to actually be moving — a stopped
            // car at a red light shouldn't randomly slide sideways into the next lane.
            var laneChangeProfile = getTrafficProfileAt(roadStationFor(t));
            var laneChangeLayout = roadLayoutFor(laneChangeProfile);
            var isMultiLaneHighway = !!(laneChangeProfile.highway || laneChangeProfile.isHighway ||
              scn.id === 'highway') && laneChangeLayout.lanesPerDirection > 1;
            if (!t.crossStreet && isMultiLaneHighway &&
                t._laneChangeCooldown <= 0 && Math.abs(t.speed) > 1.5) {
              // Driver-relative geometry.
              //   myDirSign: +1 southbound (heading ~+π/2), -1 northbound (~−π/2).
              //   innerSign: +laneOffset delta that means "toward centerline" for THIS driver.
              //     SB default = -1.5, moving toward centerline (+laneOffset) is +delta → +1.
              //     NB default = +1.5, moving toward centerline (-laneOffset) is -delta → -1.
              //   "Inner" = toward centerline = driver's LEFT. "Outer" = toward shoulder = driver's RIGHT.
              var myDirSign = t.heading > 0 ? 1 : -1;
              var innerSign = myDirSign; // SB: +1 means "going more-positive-offset = toward centerline"; NB: -1
              var wantOvertake = false;
              var blockedInner = false, blockedOuter = false;
              traffic.forEach(function(other2, j2) {
                if (j2 === idx) return;
                if (other2.crossStreet) return;
                var otherDirSign = other2.heading > 0 ? 1 : -1;
                if (otherDirSign !== myDirSign) return; // ignore oncoming
                var roadRel = trafficRelativeRoadPosition(
                  infiniteWorldRef.current, t, other2);
                if (!roadRel.sameCorridor || !roadRel.sameDirection) return;
                var laneDelta = roadRel.lateral;
                if (Math.abs(laneDelta) > 2.0) return;
                // Curve-safe forward station distance along the shared corridor.
                var ah = roadRel.ahead;
                // Same lane, slower, 3–10m ahead → reason to overtake
                if (Math.abs(laneDelta) < 0.7 && ah > 3 && ah < 10 && other2.speed < t.speed * 0.85) wantOvertake = true;
                // Adjacent lane blocked? laneDelta * innerSign > 0 means "other is inner (to my left)".
                if (Math.abs(ah) < 5) {
                  var sideSignedDelta = laneDelta * innerSign;
                  if (sideSignedDelta > 0.5) blockedInner = true;   // to my left
                  if (sideSignedDelta < -0.5) blockedOuter = true;  // to my right
                }
              });
              // Overtake toward the authored inner lane. Both this target and
              // the return target come from the same layout as lane paint/spawn.
              var highwayLaneOffsets = authoredTrafficLaneOffsets(
                laneChangeProfile, myDirSign);
              var innerOffset = highwayLaneOffsets[0];
              if (wantOvertake && pers.aggro > 0.4 && Math.random() < pers.aggro * 0.015 && !t._pendingLaneOffset) {
                // Going inner — checked blockedInner.
                if (!blockedInner && Math.abs(t.laneOffset - innerOffset) > 0.5) {
                  t._pendingLaneOffset = innerOffset;
                  t._pendingLaneTimer = 1.2;
                  // Blinker: inner = left (for right-side traffic)
                  t.blinker = -1;
                }
              } else if (!wantOvertake && t._laneChangeCooldown <= 0 && !t._pendingLaneOffset && Math.random() < 0.0008) {
                // Return to the authored outer lane (toward the shoulder).
                var defaultOffset = highwayLaneOffsets[highwayLaneOffsets.length - 1];
                if (Math.abs(t.laneOffset - defaultOffset) > 0.3 && !blockedOuter) {
                  t._pendingLaneOffset = defaultOffset;
                  t._pendingLaneTimer = 1.0;
                  t.blinker = 1; // right signal — returning outer
                }
              }
            }
            // Pending lane change: count down, then commit. If the adjacent lane becomes
            // blocked during the signal phase, cancel cleanly and cancel the blinker.
            if (t._pendingLaneOffset !== undefined && t._pendingLaneOffset !== null) {
              t._pendingLaneTimer -= dt;
              // Re-check blockage using LANE-OFFSET comparison (curve-safe).
              var stillBlocked = false;
              var pOff = t._pendingLaneOffset;
              var pendingDirSign = t.heading > 0 ? 1 : -1;
              traffic.forEach(function(other3, j3) {
                if (j3 === idx) return;
                if (other3.crossStreet) return;
                var otherSign3 = other3.heading > 0 ? 1 : -1;
                if (otherSign3 !== pendingDirSign) return;
                var pendingRel = trafficRelativeRoadPosition(
                  infiniteWorldRef.current, t, other3);
                if (!pendingRel.sameCorridor || !pendingRel.sameDirection) return;
                // Is other in the target lane? Use its authored road-local lateral.
                if (!pendingRel.to || Math.abs(pendingRel.to.lateral - pOff) > 1.0) return;
                // Within ±5m ahead/behind along the curved road station?
                if (Math.abs(pendingRel.ahead) < 5) stillBlocked = true;
              });
              if (stillBlocked) {
                t._pendingLaneOffset = null;
                t._pendingLaneTimer = 0;
                t.blinker = 0;
                t._laneChangeCooldown = 3; // cooldown before retry
              } else if (t._pendingLaneTimer <= 0) {
                // Commit the lane change
                t.laneOffset = t._pendingLaneOffset;
                t._pendingLaneOffset = null;
                t._laneChangeCooldown = 10;
                // Blinker stays on briefly post-change (realism), then cancels
                t._blinkerCancelTimer = 2.5;
              }
            }
            // Cancel blinker after lane change completes
            if (t._blinkerCancelTimer > 0) {
              t._blinkerCancelTimer -= dt;
              if (t._blinkerCancelTimer <= 0) t.blinker = 0;
            }
            if (t._laneChangeCooldown > 0) t._laneChangeCooldown -= dt;
            // ── Turn intent: probabilistically decide to turn at upcoming intersection ──
            // Only main-road cars; once committed, holds until the turn completes or the
            // signal is left behind. Sets a blinker so the player can read intent.
            // The roll is gated by `_turnSignalSeen` so each car decides ONCE per signal
            // encounter (was rolling every frame the signal was in the planning window,
            // which made effectively every car turn at every intersection).
            if (!t.crossStreet && !t._turning && !t._turnIntent && infiniteWorldRef.current) {
              var dirSignAi = Math.sin(t.heading) > 0 ? 1 : -1;
              var nearestTurnSig = null, nearestTurnDist = Infinity;
              signals.forEach(function(s) {
                if (!s || (s.type !== 'light' && s.type !== 'stop' && s.type !== 'flagger')) return;
                var dyT = (signalStationFor(s) - roadStationFor(t)) * dirSignAi;
                // Only consider the next intersection ahead within a planning window.
                if (dyT > 5 && dyT < 14 && dyT < nearestTurnDist) {
                  nearestTurnSig = s; nearestTurnDist = dyT;
                }
              });
              // First time seeing this signal: roll once. Mark seen regardless of
              // outcome so we don't keep rolling on subsequent frames. Bias toward
              // right turns (~70/30) since the sim doesn't model left-turn gap
              // acceptance — heavy left-turn rates would visibly conflict with
              // oncoming traffic.
              if (nearestTurnSig && t._turnSignalSeen !== nearestTurnSig) {
                t._turnSignalSeen = nearestTurnSig;
                if (Math.random() < 0.25) {
                  var turnChunkForIntent = infiniteWorldRef.current.getChunk(nearestTurnSig._chunk);
                  var requiredCrossDir = turnChunkForIntent.crossStreetOneWayDirection;
                  if (requiredCrossDir) {
                    // Choose the only legal turn onto this alternating one-way
                    // cross street. For +Y travel, +X is right; for -Y travel,
                    // +X is left.
                    var rightTurnReachesRequiredDir = (dirSignAi > 0) === (requiredCrossDir > 0);
                    t._turnIntent = rightTurnReachesRequiredDir ? 'right' : 'left';
                  } else {
                    var lanePermissions = intersectionLaneTurnPermissions(
                      getContinuousScenarioProfile(scn.id), 'main', dirSignAi,
                      trafficRoadCoordinates(infiniteWorldRef.current, t).lateral);
                    var permittedTurns = lanePermissions.filter(function(intent) {
                      return intent !== 'straight';
                    });
                    if (!permittedTurns.length) return;
                    t._turnIntent = permittedTurns[
                      Math.floor(Math.random() * permittedTurns.length)];
                  }
                  t._turnSignal = nearestTurnSig;
                  t.blinker = t._turnIntent === 'left' ? -1 : 1;
                  t._blinkerCancelTimer = 0;
                }
              }
            }
            // Native cross-street traffic can also join the main corridor. This
            // completes circulation through the network instead of making every
            // cross-street actor travel straight forever.
            if (t.crossStreet && !t._turnedFromMain && !t._turning &&
                !t._turnIntent && t._crossPose) {
              var crossLocalIntent = crossStreetLocalPoint(t._crossPose, t.x, t.y);
              var crossDirIntent = t._crossDirection ||
                crossStreetTravelDirection(t._crossPose, t.heading || 0) || 1;
              var crossAheadIntent = -crossLocalIntent.longitudinal * crossDirIntent;
              var crossIntentSignal = null;
              signals.forEach(function(s) {
                if (s && s._chunk === t._chunk) crossIntentSignal = s;
              });
              if (crossIntentSignal && crossAheadIntent > 5 && crossAheadIntent < 14 &&
                  t._turnSignalSeen !== crossIntentSignal) {
                t._turnSignalSeen = crossIntentSignal;
                if (Math.random() < 0.22) {
                  var mainOneWay = oneWayRoadLayoutFor(
                    getContinuousScenarioProfile(scn.id));
                  if (mainOneWay.enabled) {
                    var rightJoinsLegalMain = ((crossDirIntent > 0) ===
                      (mainOneWay.direction > 0));
                    t._turnIntent = rightJoinsLegalMain ? 'right' : 'left';
                  } else {
                    t._turnIntent = Math.random() < 0.5 ? 'left' : 'right';
                  }
                  t._turnSignal = crossIntentSignal;
                  t.blinker = t._turnIntent === 'left' ? -1 : 1;
                }
              }
            }
            // Defensive: if a chunk unload removed our turn-target signal from the
            // active list, drop the dangling reference and any in-flight intent.
            // The signal object itself stays in memory because we're holding it,
            // but it's no longer a real intersection in the world.
            if (t._turnSignal && signals.indexOf(t._turnSignal) < 0) {
              t._turnIntent = null;
              t._turnSignal = null;
              t._turnSignalSeen = null;
              if (t._turning) {
                // Mid-turn rescue: complete the turn in place rather than abort.
                t._turning = false;
                t.crossStreet = true;
                var rescueCrossDir = t._turnCrossDirection || (Math.cos(t._turnTarget || 0) >= 0 ? 1 : -1);
                t.laneOffset = rescueCrossDir > 0 ? 1.5 : -1.5;
                t._crossDirection = rescueCrossDir;
                t._crossPose = t._turnCrossPose || t._crossPose;
                t._turnedFromMain = true;
              }
              t.blinker = 0;
            }
            // Reset turn intent if we somehow drifted past the intersection without turning
            // (e.g., a turn was deferred and the car cleared the intersection going straight).
            if (t._turnIntent && t._turnSignal) {
              var dyClear;
              if (t.crossStreet && t._crossPose) {
                var clearLocal = crossStreetLocalPoint(t._crossPose, t.x, t.y);
                dyClear = -clearLocal.longitudinal *
                  (t._crossDirection || crossStreetTravelDirection(
                    t._crossPose, t.heading || 0) || 1);
              } else {
                var dirSignTI = Math.sin(t.heading) > 0 ? 1 : -1;
                dyClear = (signalStationFor(t._turnSignal) - roadStationFor(t)) * dirSignTI;
              }
              if (dyClear < -3) {
                t._turnIntent = null;
                t._turnSignal = null;
                t.blinker = 0;
              }
            }
            // While committed to a turn AND approaching the signal, target a slower
            // turn-speed (~12 mph) so the car doesn't barrel through the corner.
            // ── Spline-aware heading + lane tracking ──
            // Previously the car's heading was fixed at ±π/2 and only t.x got corrected to
            // track the spline center. On curved roads that caused the car to drift across
            // the centerline into oncoming (the X-only lerp couldn't catch up with the curve).
            // Fix: align heading to the spline tangent + lateral offset, and apply the lane
            // offset PERPENDICULAR to the spline direction (not purely along world X).
            if (!t.crossStreet) {
              // ── Active turn ── Lerp heading toward the turn-target while integrating
              // position freely (no lateral spline-correction). When the heading lands,
              // flip to crossStreet so the existing cross-street physics owns the car.
              if (t._turning) {
                if (!t._turnPath && t._turnCrossPose) {
                  t._turnPath = createIntersectionTurnPath(t.x, t.y, t.heading,
                    t._turnCrossPose, t._turnCrossDirection, t._turnIntent);
                  t._turnProgress = 0;
                }
                var pathSpeed = Math.max(pedestrianControl.required ? 0 : 2, Math.abs(t.speed || 0));
                t._turnProgress = Math.min(1, (t._turnProgress || 0) +
                  pathSpeed * dt / Math.max(1, t._turnPath ? t._turnPath.length : 1));
                var turnPoint = t._turnPath
                  ? intersectionTurnPoint(t._turnPath, t._turnProgress)
                  : { x: t.x, y: t.y, heading: t._turnTarget, progress: 1 };
                t.x = turnPoint.x;
                t.y = turnPoint.y;
                t.heading = turnPoint.heading;
                if (!guardTrafficPedestrianMotion(t, pedestrianPreviousPose, peds)) return;
                if (turnPoint.progress >= 1) {
                  t.heading = t._turnTarget;
                  t._turning = false;
                  t.crossStreet = true;
                  t._turnIntent = null;
                  t._turnedFromMain = true;  // skip the cross-street wrap so we don't loop forever
                  t.blinker = 0;
                  // Snap to the correct right-side lane in intersection-local
                  // coordinates; on a bend this lane is not parallel to world X.
                  var completedCrossDir = t._turnCrossDirection || (Math.cos(t._turnTarget) >= 0 ? 1 : -1);
                  var completedCrossPose = t._turnCrossPose;
                  t.laneOffset = completedCrossDir > 0 ? 1.5 : -1.5;
                  if (completedCrossPose) {
                    var completedLocal = crossStreetLocalPoint(completedCrossPose, t.x, t.y);
                    var completedWorld = crossStreetWorldPoint(completedCrossPose,
                      completedLocal.longitudinal, t.laneOffset);
                    t.x = completedWorld.x;
                    t.y = completedWorld.y;
                    t._crossPose = completedCrossPose;
                    t._crossDirection = completedCrossDir;
                  }
                  if (t._turnSignal) t._chunk = t._turnSignal._chunk;
                  t._turnSignal = null;
                  t._turnTarget = null;
                  t._turnCrossPose = null;
                  t._turnCrossDirection = null;
                  t._turnPath = null;
                  t._turnProgress = 0;
                  // Reset spline-related per-event state since we're no longer on the main road.
                  t._pendingLaneOffset = null;
                  t._pendingLaneTimer = 0;
                  t._stopArrivedAt = 0;
                  t._stopWaitTarget = null;
                }
                return;
              }
              // Trigger the turn when we cross into the intersection box and we
              // have an intent + we're moving (the stop-sign / red-light logic
              // already handles stopping; this fires once the car is released
              // and rolling through the intersection).
              if (t._turnIntent && t._turnSignal && Math.abs(t.speed) > 1) {
                var dirSignTrig = Math.sin(t.heading) > 0 ? 1 : -1;
                var dyTrig = (signalStationFor(t._turnSignal) - roadStationFor(t)) * dirSignTrig;
                if (dyTrig < 1.0 && dyTrig > -2.0) {
                  var mainTurnMovement = intersectionMovementPath(
                    'main', dirSignTrig, t._turnIntent);
                  var mainTurnKey = (t._turnSignal.x | 0) + '_' +
                    (t._turnSignal.y | 0);
                  var mainTurnCanEnter = (t._turnIntent !== 'left' ||
                    opposingApproachClear(infiniteWorldRef.current, traffic, t,
                      t._turnSignal, carRef.current)) && intersectionExitClear(
                    infiniteWorldRef.current, t._turnSignal, mainTurnMovement,
                    traffic, t.id, 6) && requestIntersectionReservation(
                      intersectionReservationRef.current, mainTurnKey, t.id,
                      mainTurnMovement, timeRef.current, 4.5);
                  if (!mainTurnCanEnter) {
                    t.speed *= 0.75;
                  } else {
                  t._turning = true;
                  var sb = Math.sin(t.heading) > 0;        // southbound (heading ≈ +π/2)
                  var rt = t._turnIntent === 'right';
                  // Determine the legal local cross-street direction first, then
                  // rotate that direction by the main road's heading at the junction.
                  t._turnCrossDirection = (sb === rt) ? 1 : -1;
                  var turnSignalStation = signalStationFor(t._turnSignal);
                  var turnSignalCenter = infiniteWorldRef.current && infiniteWorldRef.current.spline
                    ? mainRoadWorldPoint(infiniteWorldRef.current, turnSignalStation, 0)
                    : t._turnSignal;
                  var turnMainHeading = infiniteWorldRef.current && infiniteWorldRef.current.spline
                    ? infiniteWorldRef.current.spline.headingAt(turnSignalStation) : 0;
                  t._turnCrossPose = crossStreetPose(turnSignalCenter.x, turnSignalCenter.y,
                    turnMainHeading, 6.5, CROSS_STREET_LENGTH);
                  t._turnTarget = crossStreetTravelHeading(t._turnCrossPose, t._turnCrossDirection);
                  t._turnPath = createIntersectionTurnPath(t.x, t.y, t.heading,
                    t._turnCrossPose, t._turnCrossDirection, t._turnIntent);
                  t._turnProgress = 0;
                  }
                }
              }
              var iwTraf = infiniteWorldRef.current;
              var splineHeading = 0;
              var splineCenter = centerXt;
              var trafficStation = iwTraf && iwTraf.spline
                ? (typeof t._roadStation === 'number'
                  ? t._roadStation
                  : mainRoadLocalPoint(iwTraf, t.x, t.y).longitudinal)
                : t.y;
              if (iwTraf && iwTraf.spline) {
                splineHeading = iwTraf.spline.headingAt(trafficStation);
                splineCenter = iwTraf.spline.centerAt(trafficStation);
              }
              // Target heading: direction of travel relative to spline.
              // Spline convention (line ~693): heading=0 ⇒ road goes +Y; positive heading bends +X.
              // Spline direction vector = (sin θ, cos θ). Southbound (moving +Y) travels along +direction.
              // Game heading convention: (cos h, sin h) = direction of motion.
              //   Southbound: (cos h, sin h) = (sin θ, cos θ) ⇒ h = π/2 − θ
              //   Northbound: (cos h, sin h) = (−sin θ, −cos θ) ⇒ h = −π/2 − θ
              // direction flag preserved by initial heading sign.
              var isSouthbound = Math.sin(t.heading) > 0; // sin(heading) > 0 ⇔ heading in (0, π)
              var targetHeading = isSouthbound ? (Math.PI / 2 - splineHeading) : (-Math.PI / 2 - splineHeading);
              // Lerp heading smoothly — tight 0.15s time constant so the car turns to
              // match the spline tangent quickly. With slower lerp (0.3s) the heading
              // lagged the spline by ~30° at peak curvature; forward motion then had a
              // big perpendicular component that outran the lateral correction, drifting
              // the car across the centerline. Tighter heading lerp keeps motion aligned
              // with the spline so the lateral correction has less to fight.
              var dh = targetHeading - t.heading;
              while (dh > Math.PI) dh -= 2 * Math.PI;
              while (dh < -Math.PI) dh += 2 * Math.PI;
              t.heading += dh * (1 - Math.exp(-dt / 0.15));
              // Forward motion in the car's current direction
              t.y += Math.sin(t.heading) * t.speed * dt;
              t.x += Math.cos(t.heading) * t.speed * dt;
              // ── Pull toward target lane position in the authored road frame ──
              // The visible ribbon uses a tangent/perpendicular basis. Project the
              // post-motion position back to its nearest road station, then place the
              // vehicle at the signed lane offset in that same basis. This keeps both
              // world axes coherent on bends instead of correcting X only.
              var laneRoadPoint = null;
              if (iwTraf && iwTraf.spline) {
                trafficStation = mainRoadLocalPoint(iwTraf, t.x, t.y).longitudinal;
                t._roadStation = trafficStation;
                laneRoadPoint = mainRoadWorldPoint(iwTraf, trafficStation, t.laneOffset);
              }
              var targetX = laneRoadPoint ? laneRoadPoint.x : splineCenter + t.laneOffset;
              var targetY = laneRoadPoint ? laneRoadPoint.y : t.y;
              var xErr = t.x - targetX;
              var yErr = t.y - targetY;
              // Aggressive lerp (0.08s time constant — tightened from 0.12s) so the X
              // correction outruns the perpendicular drift introduced by spline-aligned
              // forward motion on bends. Tighter lerp keeps cars visibly anchored to
              // their lane on curves, addressing the "cars don't stay in their correct
              // lane" complaint.
              var laneChangeTau = t._blinkerCancelTimer > 0 ? 1.0 : 0.08;
              var xLerp = 1 - Math.exp(-dt / laneChangeTau);
              t.x -= xErr * xLerp;
              t.y -= yErr * xLerp;
              // ── Defensive lane-discipline guard ──
              // Legal lane offsets in play range from −2.4 to +2.4 (the
              // emergency-vehicle pull-over at line 5627 is the widest at
              // ±2.4; default lanes are ±1.5; overtake inner lane ±0.5).
              // Measure drift FROM TARGET (not from spline center) so the
              // guard scales properly with legal lane offsets. Tightened from
              // 5.0 (vs spline center) → 1.5 (vs target lane): catches drift
              // before any same-direction lane crossing without spuriously
              // snapping legal emergency pullovers. The soft 0.08s lerp above
              // handles normal cornering; this guard only fires on real
              // off-lane drift.
              var laneDriftDist = Math.hypot(t.x - targetX, t.y - targetY);
              if (laneDriftDist > 1.5 && !(t._blinkerCancelTimer > 0)) {
                t.x = targetX;
                t.y = targetY;
                t._pendingLaneOffset = null;
                t._pendingLaneTimer = 0;
                t.blinker = 0;
                if (iwTraf && iwTraf.spline) {
                  var snapHd = laneRoadPoint ? laneRoadPoint.heading : iwTraf.spline.headingAt(trafficStation);
                  var snapIsSouth = t.heading > 0;
                  t.heading = snapIsSouth ? (Math.PI / 2 - snapHd) : (-Math.PI / 2 - snapHd);
                }
              }
            } else {
              // Cross-street turns use the same cubic lane-to-lane path model
              // and finish in the authored outer/right main-road lane.
              if (t._turning && t._turnPath && t._turnPath.destinationRoad === 'main') {
                var crossPathSpeed = Math.max(pedestrianControl.required ? 0 : 2, Math.abs(t.speed || 0));
                t._turnProgress = Math.min(1, (t._turnProgress || 0) +
                  crossPathSpeed * dt / Math.max(1, t._turnPath.length));
                var crossTurnPoint = intersectionTurnPoint(t._turnPath, t._turnProgress);
                t.x = crossTurnPoint.x;
                t.y = crossTurnPoint.y;
                t.heading = crossTurnPoint.heading;
                if (!guardTrafficPedestrianMotion(t, pedestrianPreviousPose, peds)) return;
                if (crossTurnPoint.progress >= 1) {
                  t.heading = t._turnPath.endHeading;
                  t.laneOffset = t._turnPath.laneOffset;
                  t.crossStreet = false;
                  t._turnedFromMain = false;
                  t._crossPose = null;
                  t._crossDirection = null;
                  t._turning = false;
                  t._turnIntent = null;
                  t._turnSignal = null;
                  t._turnPath = null;
                  t._turnProgress = 0;
                  t.blinker = 0;
                }
                return;
              }
              if (t._turnIntent && t._turnSignal && t._crossPose &&
                  Math.abs(t.speed) > 1) {
                var crossTriggerLocal = crossStreetLocalPoint(
                  t._crossPose, t.x, t.y);
                var crossTriggerDir = t._crossDirection ||
                  crossStreetTravelDirection(t._crossPose, t.heading || 0) || 1;
                var crossTriggerAhead = -crossTriggerLocal.longitudinal * crossTriggerDir;
                if (crossTriggerAhead < 1.0 && crossTriggerAhead > -2.0) {
                  var crossTurnMovement = intersectionMovementPath(
                    'cross', crossTriggerDir, t._turnIntent);
                  var crossTurnKey = (t._turnSignal.x | 0) + '_' +
                    (t._turnSignal.y | 0);
                  var crossTurnCanEnter = (t._turnIntent !== 'left' ||
                    opposingApproachClear(infiniteWorldRef.current, traffic, t,
                      t._turnSignal, carRef.current)) &&
                    intersectionExitClear(
                    infiniteWorldRef.current, t._turnSignal, crossTurnMovement,
                    traffic, t.id, 6) && requestIntersectionReservation(
                      intersectionReservationRef.current, crossTurnKey, t.id,
                      crossTurnMovement, timeRef.current, 4.5);
                  if (crossTurnCanEnter) {
                    t._turnPath = createCrossToMainTurnPath(
                      infiniteWorldRef.current, t._turnSignal, t, t._turnIntent);
                    if (t._turnPath) {
                      t._turning = true;
                      t._turnProgress = 0;
                      return;
                    }
                  } else {
                    t.speed *= 0.75;
                  }
                }
              }
              // Cross-street through movement follows its rotated branch.
              t.y += Math.sin(t.heading) * t.speed * dt;
              t.x += Math.cos(t.heading) * t.speed * dt;
            }
            guardTrafficPedestrianMotion(t, pedestrianPreviousPose, peds);
            // Wrap / respawn traffic relative to player position. Native cross-street
            // cars (spawned by the intersection) wrap around the X axis to keep cross-
            // traffic flowing. Cars that turned off the main road instead drive off
            // the edge and get cleaned up by chunk unload — wrapping them would make
            // the same car visibly loop back through the intersection.
            var playerY = carRef.current.y;
            if (t.crossStreet) {
              if (t._crossPose) {
                var crossWrapLocal = crossStreetLocalPoint(t._crossPose, t.x, t.y);
                var crossHalfLength = t._crossPose.length * 0.5 + 2;
                if (t._turnedFromMain) {
                  // A completed turn follows the branch offscreen, then rejoins
                  // the connected main corridor instead of driving onto grass or
                  // visibly teleporting through the same junction.
                  recycleBranchVehicleToMain(infiniteWorldRef.current, t, playerY,
                    getContinuousScenarioProfile(scn.id));
                } else {
                  if (crossWrapLocal.longitudinal < -crossHalfLength) crossWrapLocal.longitudinal = crossHalfLength;
                  if (crossWrapLocal.longitudinal > crossHalfLength) crossWrapLocal.longitudinal = -crossHalfLength;
                  var crossWrapWorld = crossStreetWorldPoint(t._crossPose,
                    crossWrapLocal.longitudinal, t.laneOffset || crossWrapLocal.lateral);
                  t.x = crossWrapWorld.x;
                  t.y = crossWrapWorld.y;
                }
              } else if (!t._turnedFromMain) {
                if (t.x < -2) t.x = MAP_SIZE + 2;
                if (t.x > MAP_SIZE + 2) t.x = -2;
              }
            } else if (infiniteWorldRef.current && !t._turning) {
              // Infinite world: respawn traffic that gets too far from player
              if (Math.abs(t.y - playerY) > MAP_SIZE * 0.6) {
                // Position in the closest authored lane on the new chunk's
                // spline. Preserve inner/outer lane identity across recycling.
                var respawnSpline = infiniteWorldRef.current.spline;
                var respawnTravelSign = t.heading > 0 ? 1 : -1;
                var previousLaneOffset = t.laneOffset;
                var respawnDir = Math.random() < 0.5 ? 1 : -1;
                var respawnY = playerY + respawnDir * (10 + Math.random() * MAP_SIZE * 0.4);
                var respawnProfile = getTrafficProfileAt(respawnY);
                t.laneOffset = nearestAuthoredTrafficLaneOffset(
                  respawnProfile, respawnTravelSign, previousLaneOffset);
                var respawnPoint = respawnSpline
                  ? mainRoadWorldPoint(infiniteWorldRef.current, respawnY, t.laneOffset)
                  : { x: Math.floor(MAP_SIZE / 2) + t.laneOffset, y: respawnY, heading: 0 };
                var respawnX = respawnPoint.x;
                var respawnClear = false;
                for (var respawnTry = 0; respawnTry < 30; respawnTry++) {
                  var candidatePose = { x: respawnPoint.x, y: respawnPoint.y,
                    heading: (respawnTravelSign > 0 ? Math.PI / 2 : -Math.PI / 2) - respawnPoint.heading };
                  respawnClear = hasTrafficGap(traffic, respawnX, respawnPoint.y, idx, RR_MIN_TRAFFIC_SPAWN_GAP, 'main') &&
                    peds.every(function(ped) { return !ped || ped._hit || !pointOverlapsVehicle(candidatePose, vehicleFootprint(t.type), ped, 0.53); });
                  if (respawnClear) break;
                  respawnDir = Math.random() < 0.5 ? 1 : -1;
                  respawnY = playerY + respawnDir * (10 + Math.random() * MAP_SIZE * 0.4);
                  respawnProfile = getTrafficProfileAt(respawnY);
                  t.laneOffset = nearestAuthoredTrafficLaneOffset(
                    respawnProfile, respawnTravelSign, previousLaneOffset);
                  respawnPoint = respawnSpline
                    ? mainRoadWorldPoint(infiniteWorldRef.current, respawnY, t.laneOffset)
                    : { x: Math.floor(MAP_SIZE / 2) + t.laneOffset, y: respawnY, heading: 0 };
                  respawnX = respawnPoint.x;
                }
                if (!respawnClear) { t.laneOffset = previousLaneOffset; t.speed = 0; return; }
                t.x = respawnPoint.x;
                t.y = respawnPoint.y;
                t._roadStation = respawnY;
                t.id = 'respawn_' + idx + '_' + Math.floor(timeRef.current * 1000);
                var respawnHeadingSp = respawnPoint.heading || 0;
                // Reset heading to match the new direction + local spline bend
                var respIsSouth = t.heading > 0;
                t.heading = respIsSouth ? (Math.PI / 2 - respawnHeadingSp) : (-Math.PI / 2 - respawnHeadingSp);
                // Clear any in-flight per-event state so the fresh spawn behaves like
                // a brand-new car. Without these resets, a respawned car could:
                //  • commit a lane-change toward a lane that doesn't exist at its new Y
                //  • be flagged as "already waited at the stop sign" and roll through
                //  • inherit a stale "pulled over for emergency" lane-offset target
                //  • remain immune to player collision for 5s due to old _hitCooldown
                t._pendingLaneOffset = null;
                t._pendingLaneTimer = 0;
                t._blinkerCancelTimer = 0;
                t.blinker = 0;
                t._stopArrivedAt = 0;
                t._stopWaitTarget = null;
                t._stopReleasedAt = 0;
                t._emergencyPullOver = false;
                t._emergencyHomeLaneOffset = null;
                t._hitCooldown = 0;
                t._rearEndCooldown = 0;
                t._aeb = false;
                t._honkCooldown = 0;
                t._laneChangeCooldown = 0;
                // Reset bus stop-arm cycle on respawn so a stopped bus doesn't teleport
                // with its arm still extended somewhere unexpected.
                if (t.type === 'schoolbus') {
                  t._busCycleTimer = 25 + Math.random() * 20;
                  t._stopArmActive = false;
                  t._busCompArmed = false;
                  t._busCompLogged = null;
                  t._childSpawned = false;
                  t._childSpawnTimer = null;
                }
                var respSpeedLimit = getPostedLimitMphAt(roadStationFor(t));
                var respawnCruiseMph = Math.min(respSpeedLimit,
                  (respSpeedLimit - 3 + (idx % 4) * 0.8) *
                    Math.min(1, Math.max(0.75, Number(pers.speedBias) || 1)));
                t.speed = Math.max(5, respawnCruiseMph) * MPH_TO_MS;
              }
            } else {
              if (t.y < -2) t.y = MAP_SIZE + 2;
              if (t.y > MAP_SIZE + 2) t.y = -2;
            }
          });

          // Snapshot after driving and recycling: separation nudges below are
          // physical motion, whereas a recycle jump must never be swept through
          // the intervening map as if the vehicle drove that route.
          var pedestrianSeparationPoses = peds.length ? traffic.map(function(actor) {
            return { x: actor.x, y: actor.y, heading: actor.heading,
              _roadStation: actor._roadStation, _turnProgress: actor._turnProgress };
          }) : null;
          // ── AABB COLLISION RESOLUTION (Phase 2 "suspenders") ──
          // The lane-projection above ("belt") forces cars toward the correct
          // lateral position; the follow-distance + AEB logic earlier prevents
          // most rear-ends. But lateral overlaps during lane changes, low
          // closing-speed nudges, and respawn-induced overlaps slip through —
          // cars end up clipping through each other. This pass runs AFTER all
          // per-car position updates: for every overlapping pair, push them
          // apart along the smaller-penetration axis and clamp the trailing
          // car's speed so it cannot keep closing on the leader. Cross-street
          // cars are skipped against main-road cars (different coordinate
          // axes; main road's Y vs cross-street's X don't compare cleanly).
          function _carBox(c) {
            // Conservative axis-aligned bounds around each real-size vehicle.
            var dims = vehicleFootprint(c.type);
            var cosH = Math.abs(Math.cos(c.heading || 0));
            var sinH = Math.abs(Math.sin(c.heading || 0));
            return {
              halfX: cosH * dims.length * 0.5 + sinH * dims.width * 0.5,
              halfY: sinH * dims.length * 0.5 + cosH * dims.width * 0.5
            };
          }
          // Collision resolution runs after lane projection. Keep its small
          // separation nudges in the same road-local frame, otherwise a bend
          // turns a harmless Y/X push into a visible diagonal lane snap.
          var _collisionWorld = infiniteWorldRef.current;
          var _mainRoadCollisionFrame = function(actor) {
            if (!_collisionWorld || !_collisionWorld.spline || !actor ||
                actor.crossStreet || actor._turning) return null;
            var local = mainRoadLocalPoint(_collisionWorld, actor.x, actor.y);
            return { station: local.longitudinal, lateral: local.lateral };
          };
          var _mainRoadCollisionState = function(actor) {
            if (!_collisionWorld || !_collisionWorld.spline || !actor ||
                actor.crossStreet || actor._turning) return null;
            return trafficRoadCoordinates(_collisionWorld, actor);
          };
          var _shiftMainRoadCollisionActor = function(actor, stationDelta, lateralDelta) {
            var frame = _mainRoadCollisionFrame(actor);
            if (!frame) return false;
            var target = mainRoadWorldPoint(_collisionWorld,
              frame.station + (Number(stationDelta) || 0),
              frame.lateral + (Number(lateralDelta) || 0));
            actor.x = target.x;
            actor.y = target.y;
            actor._roadStation = target.station;
            return true;
          };
          for (var ci = 0; ci < traffic.length; ci++) {
            var ca = traffic[ci];
            if (ca._turning) continue; // mid-turn cars use a separate motion model
            var bxA = _carBox(ca);
            for (var cj = ci + 1; cj < traffic.length; cj++) {
              var cb = traffic[cj];
              if (cb._turning) continue;
              // Skip pairs where one is on the main road and the other is on a
              // cross street — their world positions live in different frames
              // and the AABB check would be meaningless. The intersection-
              // entry yield logic handles those interactions.
              if (ca.crossStreet !== cb.crossStreet) continue;
              var bxB = _carBox(cb);
              var dx = cb.x - ca.x;
              var dy = cb.y - ca.y;
              var minDX = bxA.halfX + bxB.halfX;
              var minDY = bxA.halfY + bxB.halfY;
              var aDX = Math.abs(dx);
              var aDY = Math.abs(dy);
              if (aDX >= minDX || aDY >= minDY) continue;
              var penX = minDX - aDX;
              var penY = minDY - aDY;
              if (penY <= penX) {
                // Longitudinal overlap — push apart along Y (or whichever
                // axis is "long" for these cars). Half each so neither car
                // teleports a full penetration.
                var caFrame = _mainRoadCollisionFrame(ca);
                var cbFrame = _mainRoadCollisionFrame(cb);
                var stationDelta = caFrame && cbFrame ? cbFrame.station - caFrame.station : dy;
                var signY = stationDelta >= 0 ? 1 : -1;
                var shiftedAlongRoad = _shiftMainRoadCollisionActor(ca, -signY * penY * 0.5, 0) &&
                  _shiftMainRoadCollisionActor(cb, signY * penY * 0.5, 0);
                if (!shiftedAlongRoad) {
                  ca.y -= signY * penY * 0.5;
                  cb.y += signY * penY * 0.5;
                }
                // Identify the trailing car in the authored road frame. Raw world Y
                // reverses ordering on a bend and used to brake the wrong vehicle.
                var caRoadState = _mainRoadCollisionState(ca);
                var cbRoadState = _mainRoadCollisionState(cb);
                var sameRoadDirection = caRoadState && cbRoadState &&
                  caRoadState.corridorKey === cbRoadState.corridorKey &&
                  caRoadState.direction === cbRoadState.direction;
                if (sameRoadDirection) {
                  var caIsAhead = (caRoadState.station - cbRoadState.station) *
                    caRoadState.direction > 0;
                  if (caIsAhead) cb.speed = Math.min(cb.speed, ca.speed * 0.95);
                  else ca.speed = Math.min(ca.speed, cb.speed * 0.95);
                } else if (ca.crossStreet && cb.crossStreet) {
                  // Preserve the rotated cross-street fallback when no main-road
                  // spline frame is available.
                  var caDirX = Math.cos(ca.heading) >= 0 ? 1 : -1;
                  var caIsAheadX = (ca.x - cb.x) * caDirX > 0;
                  if (caIsAheadX) cb.speed = Math.min(cb.speed, ca.speed * 0.95);
                  else ca.speed = Math.min(ca.speed, cb.speed * 0.95);
                }
              } else {
                // Lateral overlap — push apart along X (lane-change collision).
                // The lane-snap pass on next frame will pull both back toward
                // their target laneOffsets; this just resolves the immediate
                // physical overlap so they don't render through each other.
                var caSideFrame = _mainRoadCollisionFrame(ca);
                var cbSideFrame = _mainRoadCollisionFrame(cb);
                var lateralDelta = caSideFrame && cbSideFrame
                  ? cbSideFrame.lateral - caSideFrame.lateral : dx;
                var signX = lateralDelta >= 0 ? 1 : -1;
                var shiftedAcrossRoad = _shiftMainRoadCollisionActor(ca, 0, -signX * penX * 0.5) &&
                  _shiftMainRoadCollisionActor(cb, 0, signX * penX * 0.5);
                if (!shiftedAcrossRoad) {
                  ca.x -= signX * penX * 0.5;
                  cb.x += signX * penX * 0.5;
                }
              }
            }
          }
          var minGapSq = RR_MIN_AI_CENTER_GAP * RR_MIN_AI_CENTER_GAP;
          for (var gi2 = 0; gi2 < traffic.length; gi2++) {
            var ga = traffic[gi2];
            if (!ga || ga._turning) continue;
            for (var gj2 = gi2 + 1; gj2 < traffic.length; gj2++) {
              var gb = traffic[gj2];
              if (!gb || gb._turning) continue;
              if (ga.crossStreet !== gb.crossStreet) continue;
              var gapDx = gb.x - ga.x;
              var gapDy = gb.y - ga.y;
              var gaFrame = !ga.crossStreet ? _mainRoadCollisionFrame(ga) : null;
              var gbFrame = !gb.crossStreet ? _mainRoadCollisionFrame(gb) : null;
              var gapStationDelta = gaFrame && gbFrame ? gbFrame.station - gaFrame.station : gapDy;
              var gapLateralDelta = gaFrame && gbFrame ? gbFrame.lateral - gaFrame.lateral : gapDx;
              var gapSq = gaFrame && gbFrame
                ? gapStationDelta * gapStationDelta + gapLateralDelta * gapLateralDelta
                : gapDx * gapDx + gapDy * gapDy;
              if (gapSq >= minGapSq) continue;
              if (!ga.crossStreet) {
                var gaRoadState = _mainRoadCollisionState(ga);
                var gbRoadState = _mainRoadCollisionState(gb);
                var sameMainDir = gaRoadState && gbRoadState
                  ? gaRoadState.corridorKey === gbRoadState.corridorKey &&
                    gaRoadState.direction === gbRoadState.direction
                  : Math.sign(Math.sin(ga.heading)) === Math.sign(Math.sin(gb.heading));
                if (sameMainDir) {
                  var mainStationDelta = gapStationDelta;
                  var mainLateralDelta = gapLateralDelta;
                  var neededAlong = Math.sqrt(Math.max(0,
                    minGapSq - mainLateralDelta * mainLateralDelta)) + 0.05;
                  var haveAlong = Math.abs(mainStationDelta);
                  var pushAlong = neededAlong - haveAlong;
                  if (pushAlong > 0) {
                    var gapSignAlong = mainStationDelta >= 0 ? 1 : -1;
                    var shiftedGapAlongRoad = _shiftMainRoadCollisionActor(
                      ga, -gapSignAlong * pushAlong * 0.5, 0) &&
                      _shiftMainRoadCollisionActor(
                        gb, gapSignAlong * pushAlong * 0.5, 0);
                    if (!shiftedGapAlongRoad) {
                      ga.y -= gapSignAlong * pushAlong * 0.5;
                      gb.y += gapSignAlong * pushAlong * 0.5;
                    }
                    if (gaRoadState && gbRoadState) {
                      var gaAhead = (gaRoadState.station - gbRoadState.station) *
                        gaRoadState.direction > 0;
                      if (gaAhead) gb.speed = Math.min(gb.speed, ga.speed * 0.9);
                      else ga.speed = Math.min(ga.speed, gb.speed * 0.9);
                    } else {
                      var gapDirY = Math.sin(ga.heading) > 0 ? 1 : -1;
                      var gaAheadFallback = (ga.y - gb.y) * gapDirY > 0;
                      if (gaAheadFallback) gb.speed = Math.min(gb.speed, ga.speed * 0.9);
                      else ga.speed = Math.min(ga.speed, gb.speed * 0.9);
                    }
                  }
                } else {
                  var oppositeStationDelta = gapStationDelta;
                  var oppositeLateralDelta = gapLateralDelta;
                  var neededAcross = Math.sqrt(Math.max(0,
                    minGapSq - oppositeStationDelta * oppositeStationDelta)) + 0.05;
                  var haveAcross = Math.abs(oppositeLateralDelta);
                  var pushAcross = neededAcross - haveAcross;
                  if (pushAcross > 0) {
                    var sideSignAcross = oppositeLateralDelta >= 0 ? 1 : -1;
                    var shiftedGapAcrossRoad = _shiftMainRoadCollisionActor(
                      ga, 0, -sideSignAcross * pushAcross * 0.5) &&
                      _shiftMainRoadCollisionActor(
                        gb, 0, sideSignAcross * pushAcross * 0.5);
                    if (!shiftedGapAcrossRoad) {
                      ga.x -= sideSignAcross * pushAcross * 0.5;
                      gb.x += sideSignAcross * pushAcross * 0.5;
                    }
                  }
                }
              } else {
                var sameCrossDir = Math.sign(Math.cos(ga.heading)) === Math.sign(Math.cos(gb.heading));
                if (sameCrossDir) {
                  var neededX = Math.sqrt(Math.max(0, minGapSq - gapDy * gapDy)) + 0.05;
                  var haveX = Math.abs(gapDx);
                  var pushX = neededX - haveX;
                  if (pushX > 0) {
                    var gapSignX = gapDx >= 0 ? 1 : -1;
                    ga.x -= gapSignX * pushX * 0.5;
                    gb.x += gapSignX * pushX * 0.5;
                    var gapDirX = Math.cos(ga.heading) >= 0 ? 1 : -1;
                    var gaAheadX = (ga.x - gb.x) * gapDirX > 0;
                    if (gaAheadX) gb.speed = Math.min(gb.speed, ga.speed * 0.9);
                    else ga.speed = Math.min(ga.speed, gb.speed * 0.9);
                  }
                } else {
                  var neededSideY = Math.sqrt(Math.max(0, minGapSq - gapDx * gapDx)) + 0.05;
                  var haveSideY = Math.abs(gapDy);
                  var pushSideY = neededSideY - haveSideY;
                  if (pushSideY > 0) {
                    var sideSignY = gapDy >= 0 ? 1 : -1;
                    ga.y -= sideSignY * pushSideY * 0.5;
                    gb.y += sideSignY * pushSideY * 0.5;
                  }
                }
              }
            }
          }
          if (pedestrianSeparationPoses) traffic.forEach(function(actor, index) {
            guardTrafficPedestrianMotion(actor, pedestrianSeparationPoses[index], peds);
          });
        };

        var updateWildlife = function(dt)
        var updateCyclists = function(dt) {
          var cySpline = infiniteWorldRef.current && infiniteWorldRef.current.spline;
          var cyPlayer = carRef.current;
          var cyPlayerSize = vehicleFootprint(currentVehicle && currentVehicle.id);
          var applyRiderFollowingControl = function(cy) {
            if (!cy || !cyPlayer) return;
            if (!(typeof cy._cruiseSpeed === 'number' && isFinite(cy._cruiseSpeed) &&
                cy._cruiseSpeed > 0)) {
              cy._cruiseSpeed = Math.max(0, Number(cy.speed) || 0);
            }
            var cyPlayerRelation = roadAwareRelativePosition(
              infiniteWorldRef.current, cy, cyPlayer);
            var cyHeadingAlignment = Math.cos(
              (Number(cyPlayer.heading) || 0) - (Number(cy.heading) || 0));
            var cySize = vulnerableRoadUserFootprint(cy);
            var cyFollow = vulnerableRoadUserFollowingControl(
              cyPlayerRelation.ahead, cyPlayerRelation.lat, cyPlayer.speed,
              cyHeadingAlignment, cy._cruiseSpeed, cyPlayerSize.length,
              cySize.length, cyPlayerSize.width, cySize.width, cy.type, dt);
            cy._followingPlayer = cyFollow.following;
            cy._brakingForPlayer = cyFollow.braking;
            var cyAcceleration = cy.type === 'motorcycle' ? 2.8 : 1.4;
            if (Number(cy.speed) > cyFollow.targetSpeed) {
              // Apply the safe cap immediately. Easing deceleration can consume
              // the last body-clearance gap during a long integration frame.
              cy.speed = cyFollow.targetSpeed;
            } else {
              cy.speed = Math.min(cyFollow.targetSpeed,
                Math.max(0, Number(cy.speed) || 0) + cyAcceleration * dt);
            }
          };
          cyclistsRef.current.forEach(function(cy) {
            // Keep an impacted rider visible and stationary at the separated
            // roadside position; do not snap them back onto the bike lane.
            if (cy._hit) return;
            if (cy._roundaboutState) {
              updateRoundaboutTrafficVehicle(cy, dt,
                trafficRef.current.concat(cyclistsRef.current.filter(function(rider) { return !rider._hit; }),
                  emergencyRef.current ? [emergencyRef.current] : []),
                cyPlayer, currentVehicle && currentVehicle.id, pedsRef.current);
              return;
            }
            // Spline-aware heading + lateral hold so cyclists stay on the bike lane
            // edge through curves instead of drifting into trees / oncoming traffic.
            if (cySpline && !cy.crossStreet) {
              var cyStation = typeof cy._roadStation === 'number'
                ? cy._roadStation
                : mainRoadLocalPoint(infiniteWorldRef.current, cy.x, cy.y).longitudinal;
              var cyTheta = cySpline.headingAt(cyStation);
              // Bike lane offset matches the PAINTED bike lane center (roadHalfW − 0.7 ≈ 2.8m).
              // Previously was 2.3 which placed cyclists slightly inside the painted lane —
              // they'd ride on the inner edge instead of in the center of the bike lane.
              var cyDirSign = Math.sin(cy.heading) >= 0 ? 1 : -1;
              var cyProfile = roadProfileAt(infiniteWorldRef.current, cyStation, null);
              var cyCurrentLateral = mainRoadLocalPoint(
                infiniteWorldRef.current, cy.x, cy.y).lateral;
              var riderLaneOff = vulnerableRoadUserLaneOffset(
                cyProfile, cy.type, cyDirSign,
                typeof cy._bikeLane === 'number' ? cy._bikeLane : cyCurrentLateral);
              if (cy._bikeLane === undefined) cy._bikeLane = riderLaneOff;
              else cy._bikeLane += (riderLaneOff - cy._bikeLane) *
                (1 - Math.exp(-dt / 0.8));
              // Target heading aligned with spline tangent ± π/2
              var cyTargetHeading = (cyDirSign === 1) ? (Math.PI / 2 - cyTheta) : (-Math.PI / 2 - cyTheta);
              var cyDh = cyTargetHeading - cy.heading;
              while (cyDh > Math.PI) cyDh -= 2 * Math.PI;
              while (cyDh < -Math.PI) cyDh += 2 * Math.PI;
              cy.heading += cyDh * (1 - Math.exp(-dt / 0.4));
              applyRiderFollowingControl(cy);
              cy.y += Math.sin(cy.heading) * cy.speed * dt;
              cy.x += Math.cos(cy.heading) * cy.speed * dt;
              // Lateral correction uses the same tangent/perpendicular frame as
              // the painted bike lane, so cyclists stay planted on bends.
              cyStation = mainRoadLocalPoint(infiniteWorldRef.current, cy.x, cy.y).longitudinal;
              cy._roadStation = cyStation;
              var cyTargetPoint = mainRoadWorldPoint(infiniteWorldRef.current, cyStation, cy._bikeLane);
              var cyLerp = 1 - Math.exp(-dt / 0.18);
              cy.x -= (cy.x - cyTargetPoint.x) * cyLerp;
              cy.y -= (cy.y - cyTargetPoint.y) * cyLerp;
            } else {
              applyRiderFollowingControl(cy);
              cy.y += Math.sin(cy.heading) * cy.speed * dt;
              cy.x += Math.cos(cy.heading) * cy.speed * dt;
            }
            if (cySpline && !cy.crossStreet) {
              var cyPlayerFrame = mainRoadLocalPoint(
                infiniteWorldRef.current, carRef.current.x, carRef.current.y);
              var cyPlayerStation = cyPlayerFrame.longitudinal;
              var cyCurrentStation = typeof cy._roadStation === 'number'
                ? cy._roadStation
                : mainRoadLocalPoint(infiniteWorldRef.current, cy.x, cy.y).longitudinal;
              if (Math.abs(cyCurrentStation - cyPlayerStation) > MAP_SIZE * 0.6) {
                var cyRespawnSide = Math.random() < 0.5 ? -1 : 1;
                var cyRespawnDir = Math.sin(cy.heading) >= 0 ? 1 : -1;
                var cyRespawnMax = MAP_SIZE * 0.6 - 6;
                var cyRespawnMin = 18;
                if (cyRespawnSide * cyRespawnDir < 0) {
                  cyRespawnMin = vulnerableRoadUserClosingRespawnMin(
                    cy, currentVehicle && currentVehicle.id, cyRespawnMax);
                }
                var cyRespawnDistance = cyRespawnMin +
                  Math.random() * Math.max(0, cyRespawnMax - cyRespawnMin);
                cy._roadStation = cyPlayerStation + cyRespawnSide * cyRespawnDistance;
                cy._bikeLane = vulnerableRoadUserLaneOffset(
                  roadProfileAt(infiniteWorldRef.current, cy._roadStation, null),
                  cy.type, cyRespawnDir, cy._bikeLane);
                var cyRespawnPoint = mainRoadWorldPoint(infiniteWorldRef.current, cy._roadStation, cy._bikeLane);
                cy.x = cyRespawnPoint.x;
                cy.y = cyRespawnPoint.y;
                var cyRespawnTheta = cyRespawnPoint.heading;
                cy.heading = cyRespawnDir === 1 ? (Math.PI / 2 - cyRespawnTheta) : (-Math.PI / 2 - cyRespawnTheta);
                cy._followingPlayer = false;
                cy._brakingForPlayer = false;
                if (cy._cruiseSpeed > 0) cy.speed = cy._cruiseSpeed;
              }
            } else {
              if (cy.y < -2) cy.y = MAP_SIZE + 2;
              if (cy.y > MAP_SIZE + 2) cy.y = -2;
            }
            // Small wobble for cyclists (keep — adds life)
            if (cy.type === 'cyclist') cy.x += Math.sin(timeRef.current * 3 + cy.y) * 0.002;
          });
        };

        // ── Bus stop-arm compliance
