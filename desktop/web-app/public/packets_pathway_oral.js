// Connected text reserved for an adult-observed read or retell. Never used in
// placement, Story Check, a worked example, a timed choice or an automatic route.
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlloPathwayOral = api;
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';
  var RULE = 'oral-reading/2';
  var uses = {
    first: 'First reading without word help',
    reread: 'Reread for practice',
    untimed: 'Independent reading without timing',
    supported: 'Shared reading or help with words',
    listen: 'An adult reads and the learner listens'
  };
  var phrasing = { unrated: 'Not observed', words: 'One word at a time', groups: 'Some groups of words', meaning: 'Phrases follow the meaning' };
  var expression = { unrated: 'Not observed', steady: 'Little change in voice', some: 'Some changes at punctuation', meaning: 'Voice reflects the meaning' };
  var retell = { unrated: 'Not observed', prompted: 'Needed a cue', partial: 'Gave part of the idea', clear: 'Explained the idea with details' };
  var own = function (obj, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(obj, k); };
  var forms = {};
  // Each row contains a focus, a teacher note and two independent texts. The
  // last two strings per text are the question and guidance for the adult.
  function pair(step, focus, note, a, b) {
    [a, b].forEach(function (row, i) {
      var letter = i ? 'B' : 'A';
      var id = 'oral-v1-' + step + '-' + letter;
      forms[id] = Object.freeze({
        id: id, step: step, letter: letter, focus: focus, note: note, title: row[0], text: row[1],
        count: row[1].split(/\s+/).length, question: row[2], key: row[3]
      });
    });
  }
  pair(1, "Listen for a rhyme",
    "Read the story aloud. Have the reader say, sign or point out two ending sounds that match. Leave timing off.",
    ["The Tiny Bell",
      "On the way to the field, Nita heard a little bell. Her dog, Nell, ran up the hill. Every time Nell took a step, the bell rang. Nell sat down to rest. At last it was quiet.",
      "Why did the sound stop? Which name rhymes with bell?",
      "Nell stopped moving when she sat down. Nell rhymes with bell."],
    ["Down by the Bay",
      "A gray boat went out on the bay. Two gulls landed on the boat. They stayed for a short ride. When a dog barked on the dock, both gulls flew away. The little boat rocked from side to side.",
      "What made the gulls leave? Find a word that rhymes with gray.",
      "The dog barked. Bay rhymes with gray. Away also ends in the same sound."]);
  pair(2, "Blend and separate sounds",
    "Read aloud. Say the target sounds without displaying letters. Use counters, gestures or a spoken response. Leave timing off.",
    ["A Job for Lee",
      "Lee put a mat by the door. The floor was wet next to the sink. Lee moved the mat to the sink. Now a drop could fall on the mat instead of the floor. Lee pressed a towel on the wet spot.",
      "Why did Lee move the mat? What word do the sounds /m/ /ă/ /t/ make?",
      "To catch drips near the sink. Blend the sounds into mat. Accept the local vowel sound."],
    ["A Tin in the Garden",
      "Jo found a tin in the garden. There was a small hole in the bottom. Jo filled the tin with water and held it over a plant. A thin stream came out. No water splashed on the leaves.",
      "How did the hole help Jo? Show each sound in tin.",
      "The water came out a little at a time. Use three counters or the sounds /t/ /ĭ/ /n/."]);
  pair(3, "Short vowels",
    "Check single consonants, short vowels and the words a and the. The title is for the adult.",
    ["A Run for Pip",
      "Pip the pup sat in a big tub. Sam had a red cap. Sam ran. Pip ran at Sam. The cap hit the mud. Pip got the cap. Sam had a wet cap. Pip had mud on a leg. Sam got the tub. Pip ran!",
      "Why might Sam get the tub at the end?",
      "The cap and the pup are muddy. Sam can use the tub to wash them."],
    ["A Bug on a Log",
      "Meg had a red cup. A bug sat on a log. Meg set the cup on the log. The bug ran up the cup. A cat ran at the log. The bug hid in the cup. The cat sat on the log.",
      "Where did the bug hide? What might have made it hide?",
      "It hid in the cup when a cat ran up."]);
  pair(4, "Consonant teams",
    "Check sh, ch, th, ck and doubled final consonants. Check a, the, to, of and his separately.",
    ["A Dish for Dash",
      "Beth got a dish. The dish had a nick in the rim. Beth set the dish on a rock. A bit of the rim fell off. Beth put the dish in a sack. Then Beth got a big tin pan. Dash the pup had his fish in the pan.",
      "Why did Beth use the pan for the pup?",
      "Part of the dish broke off. The pan could hold the food."],
    ["A Path for Gus",
      "A hen sat on the path. Gus the pup ran to the hen. The hen did not run. Gus sat on the path. A chick ran up to the hen. Then the hen led the chick to a shed. Gus ran on.",
      "Why might the hen have waited on the path?",
      "A chick came to join the hen. The hen may have been waiting for it."]);
  pair(5, "Consonant blends",
    "Check st, fl, sl, br, tr, ck, double consonants and final blends. Check the words a, the, to, of and he separately.",
    ["The Lost Flag",
      "A gust of wind hit the tent. The red flag fell flat. Stan ran to the tent. A flap at the back hid the flag. Stan bent to lift the flap. He got the flag and held it up. Then he set the flag in a slit in a stump.",
      "What hid the flag? What did Stan do to keep it up?",
      "A tent flap hid it. Stan set it in a slit in a stump."],
    ["On the Track",
      "Brad and Kim ran on the track. Kim ran fast at the bell. Then a strap on the bag got stuck in a crack. Kim had to stop. Brad ran back and held the bag. Kim got the strap off. Brad and Kim ran the last lap.",
      "How did Brad help Kim finish?",
      "Brad went back and held the bag so Kim could free its strap."]);
  pair(6, "Silent e",
    "Check long vowels with final e, short vowels, blends and familiar high-frequency words. Read other patterns together if needed.",
    ["A Wide Path",
      "At the gate, Rose had to pick a path. The path by the lake was wide and flat. The path up the hill had a big step. Rose had a cart with a box of ripe plums in it. The hill path was fast, but the cart might tip. Rose went by the lake. Not a plum fell out.",
      "Why did Rose take the path by the lake?",
      "It was flat. The step on the hill could tip the cart and spill the plums."],
    ["The Kite Line",
      "Mike made a kite with a long red line. In a gust, the line got stuck on a pine. Mike did not tug it. He let the line go slack. A bit of the line slid off the pine. Mike went close to the pine, then gave the line a soft shake. The kite rose up and up.",
      "What did Mike try instead of pulling hard?",
      "He loosened the line, went closer and gave it a soft shake."]);
  pair(7, "Vowel teams and r-controlled vowels",
    "Check common vowel teams and r-controlled vowels. Review names and locally taught exception words separately.",
    ["The Porch Rail",
      "Rain fell on the porch all night. By morning the boards were wet, but the seat by the door was dry. Mark held a strip of paper near the rail. A breeze blew it toward the street. He moved the strip back under the roof. It hung still. Mark set a box of seed by the seat and pulled the lid tight.",
      "Why put the seed near the seat?",
      "The area stayed dry and the paper there did not move in the wind."],
    ["A Clear View",
      "A team of painters came to the park to paint the far wall. They drew a dark green tree, a road and a train. From the path, the thin gray rails looked like part of the road. One painter stepped back to see the wall from the gate. She added short black bars across the rails. Now the tracks stood out.",
      "Why did a painter walk back to the gate?",
      "She wanted to see how the picture looked from a distance before changing it."]);
  pair(8, "Complex spellings",
    "Check vowel glides, soft c and g, and silent consonants. Use a shared reading for any unfamiliar patterns.",
    ["Room on the Sled",
      "Snow had covered the street with a bright white blanket. Before the race, Grace gave each sled a number. One sled had a loose piece of wood near its front edge. Its rider could feel a slight bounce on every bump. Grace tied a bright cloth to the handle and put the sled by the fence. An adult would need to fix it before it went down the hill.",
      "What purpose might the bright cloth serve?",
      "It helps someone spot the sled that needs repair and keep it out of the race."],
    ["The Quiet Corner",
      "Each voice in the gym seemed twice as loud near the stage. The chess club had trouble hearing the clock. A coach tried closing a door, but the noise came from inside the gym. Two players carried a folding screen to the edge of the court. Behind it, the players could hear the clock. They moved the tables there for the final round.",
      "What showed that closing the door was unlikely to solve the problem?",
      "The noise came from the gym itself. The screen helped block that sound."]);
  pair(9, "Two-syllable words",
    "Check the division of two-syllable words. Ask for a natural rereading of a phrase only after the first timing.",
    ["A Mark on the Map",
      "The hikers reached the wooden shelter just as the rain began. On the map, a narrow dotted line went from the shelter to a picnic area. Luis thought it showed a walking trail. His partner studied the key in the bottom corner. The line was a boundary between two parts of the park. They found the trail on the map at last. It went around a pond and over a bridge before turning toward the picnic tables.",
      "What kept the hikers from following the wrong line?",
      "The map key identified the dotted line as a boundary. The real trail took a different route."],
    ["A Second Ticket",
      "A paper ticket fell out of a jacket in the costume basket. On the front was a picture of a castle. On the back someone had written a row number in pencil. Older students remembered using the same castle for a play last winter. Mina checked a poster in the hallway. This season the tickets had a picture of a forest. Mina put the old ticket in a display about the history of the drama club.",
      "How did Mina know the ticket belonged in the display?",
      "The picture matched an earlier performance. Current tickets showed a forest."]);
  pair(10, "Longer words and meaningful parts",
    "Check prefixes, suffixes and the base words they attach to. Accept pronunciations consistent with the reader’s dialect.",
    ["The Repair Bench",
      "A community workshop had a table for broken equipment. A volunteer put each repair request in a folder. After a month she noticed that people kept bringing the same kind of lamp. Most of the lamps worked when she replaced a small switch. She drew a simple diagram and held a demonstration at the repair bench. Visitors learned which jobs they could complete safely and which required a trained electrician. By the next month, several neighbors had returned to help teach the workshop.",
      "How did the repeated requests change the workshop?",
      "The volunteer saw a recurring problem and added a demonstration. Some visitors later became helpers."],
    ["The Unmarked Box",
      "When the library closed for repairs, students packed a collection of local newspapers. Each box carried a label with the earliest and latest dates inside. One label came loose during the move. Instead of opening every bundle, Hana compared the dates on the other boxes with the list of missing issues. The gap covered just three months. She opened the unmarked box to confirm her prediction. Then she made a new label and put a second copy inside the lid.",
      "Why put a second label inside the box?",
      "A second label can still identify the contents if the outside label comes off again."]);
  pair(11, "Reading Bridge I",
    "Notice how prefixes and suffixes change familiar words. Ask for evidence after the first retell.",
    ["A Workable Route",
      "The robotics team had twenty minutes to move its display from the shop to the gym. The shortest route included a staircase. The longest route followed a level hallway but crossed the crowded cafeteria. Two teammates walked both routes with an empty cart. On the stairs they had to lift the cart, and the loose wheels swung from side to side. At the cafeteria, a worker showed them a side door that opened onto the same hallway. The team loaded the display and took the longer route. They arrived with enough time to test every moving part.",
      "What did the team learn by trying both routes?",
      "The staircase required lifting an unstable cart. A side door made the level route practical."],
    ["The Spare Part",
      "After the final rehearsal, a wheel broke on the moving stage. The stage rolled along a pair of narrow tracks, so a wheel of the wrong size could cause trouble. The crew found three spare wheels in a storage room. Two were taller than the broken wheel. The third matched its height but had a wider rim. Delia set a short piece of track on a table and tried that wheel. It rubbed against both sides. Instead of forcing it onto the stage, she called the crew at a nearby theater to borrow a matching part.",
      "Why did Delia keep looking after finding a wheel of the right height?",
      "The wide rim rubbed against the track. The wheel needed to fit in more than one way."]);
  pair(12, "Reading Bridge II",
    "Listen for word parts in longer words and where the reader groups subjects and verbs across phrases.",
    ["A Portable Shelter",
      "Every spring the neighborhood market rents a large tent. Each vendor carries crates under the canvas, and a group of volunteers puts up the signs. This year the space next to the entrance had to stay clear for construction. The manager suggested replacing the tent with several portable shelters. A crew tested one shelter on the paved lot. It took less time to put up than the large tent, but its legs needed extra weight to keep them in place. The manager added the cost of transporting those weights to the estimate. The smaller shelters still cost less, although the difference was smaller than anyone expected.",
      "Why did the manager change the estimate?",
      "The trial revealed the need for weights. Transporting them cost extra."],
    ["The Early Bus",
      "A route across town serves two training centers and a hospital. The first bus reaches the hospital at seven, just as the night shift ends. A new schedule would move that arrival fifteen minutes earlier. At a public meeting, a group of riders asked the transit office to reconsider. They described how long it takes to hand over equipment and walk to the stop. An earlier arrival would leave many workers waiting for the next bus. The planner kept the original arrival time and added a short trip for the students who needed to reach their classes by seven.",
      "Why could moving the bus earlier make a trip take longer?",
      "Workers would still be finishing their shift. They could miss the bus and have to wait for another."]);
  pair(13, "Reading Builder I",
    "Attend to Greek combining forms and the roles of dependent clauses. Encourage an inference supported by the passage.",
    ["The Missing Hour",
      "A student team kept a photographic record of a tide pool. A camera took a picture every hour while the water rose and fell. When the students assembled the images in chronological order, two pictures appeared to show the same hour. Although the labels matched, the water in one image covered a ridge of stone that was dry in the other. The team checked the camera settings. During the night, the clock had moved back an hour. The students kept both images and added a note to the chart. They also saved the original file numbers so another group could reconstruct the order even if the time labels were lost.",
      "Why keep both photographs even though the times matched?",
      "The water levels differed. The clock had moved backward, giving two distinct moments the same label."],
    ["A Map of Empty Spaces",
      "The biology club made a map of wildflowers along a river trail. Several bright clusters appeared near the trail entrances, while a long stretch in the middle remained blank. At first the club planned to plant more flowers in the empty stretch. Then a member compared the map with the routes that volunteers had walked. Most volunteers had started at an entrance, counted plants for twenty minutes and turned back. Very few had reached the middle. Before buying seeds, the club organized a second survey. This time several volunteers rode their bikes to the middle of the trail and began counting there.",
      "What was another possible explanation for the blank part of the map?",
      "Few people had looked there. A lack of reports could reflect where volunteers walked rather than where plants grew."]);
  pair(14, "Reading Builder II",
    "Listen for transitions and changes in tone. Ask what the writer wants the reader to consider.",
    ["An Invitation to Wait",
      "A notice on the station wall invited passengers to try a new waiting area. The notice described a quiet room with comfortable seats and a clear view of arriving trains. In fact, the room did offer all three. It also sat at the end of a long corridor, far from the only elevator. During a visit, I watched three travelers with luggage turn back when they saw the distance. A sign near the elevator could tell people how far they will need to walk. Better still, a few seats beside the elevator would give travelers a genuine choice. A comfortable seat is most useful when the person who needs it can reach it.",
      "How does the writer make the criticism more specific?",
      "The writer acknowledges the room’s benefits, describes travelers turning back and suggests practical ways to improve access."],
    ["Who Gets to Speak",
      "Our school invited everyone to comment on plans for the courtyard. The meeting began at four in the afternoon, just after the last activity bus left. Anyone who stayed needed another way home. Under those conditions, the handful of students in the room offered a narrow view of what the school wanted. The organizers did post a summary online the next morning. That gave everyone a chance to learn what had been said. It gave nobody a chance to add a missing idea before the vote. Next time, a brief survey during lunch could reach students who have to catch that bus.",
      "Why does the writer distinguish a summary from a survey?",
      "A summary informs people after the discussion. A survey before the vote could include their ideas in the decision."]);
  pair(15, "Reading Stretch I",
    "Listen for phrasing in longer sentences. Distinguish the claim from the evidence and consider another explanation.",
    ["The Second Shift",
      "A distribution center changed the layout of its packing tables. Workers on the second shift tested the new arrangement for a month. They packed more boxes per hour, made fewer labeling errors and reported less strain at the end of the day. Those findings persuaded the manager to recommend the layout to every department. The shift supervisor agreed that the arrangement was promising. She also noted that the trial coincided with a temporary change in orders. For most of that month, the team had shipped smaller boxes with fewer items inside. The supervisor proposed alternating between the two layouts on days when the orders were similar. Workers could then compare the time spent reaching for supplies as well as the number of boxes they finished.",
      "Why compare layouts on days with similar orders?",
      "Smaller, simpler orders could account for some improvements. Matching the workload makes the layout comparison easier to interpret."],
    ["A Successful Campaign",
      "The city mailed colorful recycling guides to every household on a collection route. Six weeks later, the weight of material collected there had almost doubled. In a celebration at city hall, the project director praised the persuasive design of the guide. A local reporter asked how much of that material the sorting center could actually use. Staff at the center explained that a recent delivery had included soaked cardboard, broken furniture and several bags of ordinary trash. A heavy load could still yield very little usable material. To evaluate the campaign, the reporter asked for records of the weight accepted after sorting, the number of households participating and any changes in the collection schedule during the same period.",
      "What is the limit of the director’s evidence?",
      "Collected weight alone cannot show how much was usable or whether the guide caused a change. The sorting records could test one part of the claim."]);
  pair(16, "Reading Stretch II",
    "Listen for changes of perspective across accounts. Ask the reader to identify what the sources establish together and what they leave open.",
    ["Two Accounts of a Crossing",
      "The city report describes a new crossing near a busy park. During two mornings in May, an observer counted twice as many people using the marked crossing as an observer had counted the previous October. The report concludes that more people now walk to the park. A neighborhood newsletter offers a different observation. A temporary fence went up along the park boundary in April, closing an informal entrance farther down the street. Several residents who once used that entrance now follow the fence to the marked crossing. Both accounts could describe an increase at the same point on the street. To find out whether walking increased across the neighborhood, a new count would have to include each entrance, cover similar days and account for the seasonal change in park use.",
      "Which narrow claim can both accounts support? What remains unclear?",
      "The marked crossing may have more users. People could have changed routes, so a rise in the total number of walkers remains uncertain."],
    ["How Long Is the Line",
      "A museum announced that its new reservation system had shortened the wait for admission. According to the ticket office, visitors who arrived with a reservation now spent an average of six minutes in the entrance line. A visitor survey told a more complicated story. Some families spent several evenings checking the website for an available time. Others arrived early because they were unsure how strictly the museum would enforce the arrival window. The survey included only people who eventually got inside. It could say little about those who gave up trying to book a visit. The ticket office and the survey measured different parts of the experience. A shorter line at the entrance could coexist with a longer wait to obtain a ticket.",
      "What did the ticket office measure, and who was missing from the survey?",
      "The office timed the entrance line for visitors with reservations. People who abandoned the booking process were left out of the visitor survey."]);

  function get(step, letter) {
    var id = 'oral-v1-' + step + '-' + letter;
    return own(forms, id) ? forms[id] : null;
  }

  // Mark exposure when the passage appears. Stopping or changing devices
  // cannot make the same text fresh again in the same progress file.
  var open = new WeakMap();
  function shown(profile, id) {
    return (Array.isArray(profile.oralShown) && profile.oralShown.indexOf(id) >= 0) ||
      (profile.oralChecks || []).some(function (r) { return r.passageId === id; });
  }
  function allowed(profile, form, use) {
    if (!profile || !form || !own(uses, use) || (profile.untimedMode && timed(use))) return false;
    if (form.step < 3 && use !== 'listen') return false;
    return use !== 'first' || (!profile.untimedMode && !shown(profile, form.id));
  }
  function begin(profile, step, letter, use) {
    var form = get(step, letter);
    if (!allowed(profile, form, use)) return null;
    if (!Array.isArray(profile.oralShown)) profile.oralShown = [];
    if (!profile.oralShown.includes(form.id)) profile.oralShown.push(form.id);
    var ticket = Object.freeze({ form: form, use: use });
    open.set(profile, ticket);
    return ticket;
  }
  function cancel(profile, ticket) {
    if (profile && open.get(profile) === ticket) open.delete(profile);
  }
  function timed(use) { return use === 'first' || use === 'reread'; }
  function inRange(n, lo, hi) { return Number.isInteger(n) && n >= lo && n <= hi; }
  function counts(words, errors, seconds, limit) {
    if (!inRange(words, 1, limit) || !inRange(errors, 0, words)) return null;
    var correct = words - errors;
    var row = { wordsRead: words, errors: errors, wordsCorrect: correct,
      accuracyPct: Math.round(100 * correct / words) };
    if (seconds != null) {
      if (!inRange(seconds, 1, 60)) return null;
      row.seconds = seconds;
      row.wcpm = Math.round(60 * correct / seconds);
      if (row.wcpm > 600) return null;
    }
    return row;
  }

  function observation(form, entry) {
    var use = entry.use;
    if (!form || !own(uses, use) || (form.step < 3 && use !== 'listen') || entry.confirmed !== true) return null;
    var row = { oralRule: RULE, step: form.step, passageId: form.id, passageTitle: form.title, wordCount: form.count,
      use: use, confirmed: true, phrasing: entry.phrasing || 'unrated', expression: entry.expression || 'unrated',
      retell: entry.retell || 'unrated', timing: 'none', untimed: !timed(use) };
    if (!own(phrasing, row.phrasing) || !own(expression, row.expression) || !own(retell, row.retell)) return null;
    if (timed(use)) {
      if ((entry.timing !== 'timer' && entry.timing !== 'watch') || !inRange(entry.seconds, 1, 60)) return null;
      row.timing = entry.timing;
    }
    if (use === 'listen') {
      row.phrasing = row.expression = 'unrated';
      if (row.retell === 'unrated') return null;
    } else {
      var value = counts(entry.wordsRead, entry.errors, timed(use) ? entry.seconds : null, form.count);
      if (!value) return null;
      var sc = entry.selfCorrections == null ? 0 : entry.selfCorrections;
      if (!inRange(sc, 0, value.wordsCorrect)) return null;
      row.selfCorrections = sc;
      Object.assign(row, value);
      if (form.id) {
        var positions = new Set();
        for (var k of ['errorIndices', 'scIndices']) {
          if (entry[k] == null) continue;
          if (!Array.isArray(entry[k]) || entry[k].length !== (k === 'errorIndices' ? row.errors : sc)) return null;
          if (entry[k].some(function (i) {
            if (!inRange(i, 0, row.wordsRead - 1) || positions.has(i)) return true;
            positions.add(i);
            return false;
          })) return null;
          row[k] = entry[k].slice();
        }
      }
    }
    return row;
  }

  function finish(profile, entry) {
    var ticket = entry && entry.ticket;
    if (!ticket || open.get(profile) !== ticket) return null;
    if (entry.use === 'first' && ticket.use !== 'first') return null;
    if (timed(entry.use) && (!timed(ticket.use) || profile.untimedMode)) return null;
    if (ticket.use === 'listen' && entry.use !== 'listen') return null;
    if (entry.use === 'untimed' && ticket.use === 'supported') return null;
    var row = observation(ticket.form, entry);
    if (row) cancel(profile, ticket);
    return row;
  }

  // The programmatic scorer is also used for paper records. A caller supplying
  // word counts without a valid interval can keep accuracy, never a rate.
  function external(profile, entry, step) {
    if (entry.passageId || entry.ticket || !inRange(step, 3, 16) || !inRange(entry.wordsRead, 1, 2000)) return null;
    var measured = !profile.untimedMode && !entry.untimed && inRange(entry.seconds, 1, 60);
    var use = entry.use || (measured ? 'first' : 'untimed');
    if (timed(use) && !measured) return null;
    var form = { id: '', step: step, count: entry.wordsRead, title: String(entry.passageTitle || 'Teacher passage').slice(0, 100) };
    return observation(form, Object.assign({}, entry, { use: use, timing: 'watch',
      confirmed: entry.confirmed !== false, errors: entry.errors === undefined ? 0 : entry.errors }));
  }

  function previous(r) {
    if (!r || !inRange(r.step, 1, 16)) return null;
    var oldRate = r.earlierWcpm != null ? r.earlierWcpm : r.wcpm;
    if (!Number.isFinite(oldRate) && !Number.isFinite(r.accuracyPct)) return null;
    var out = { step: r.step, passageTitle: String(r.passageTitle || 'Earlier passage').slice(0, 100),
      use: 'earlier', untimed: !!r.untimed };
    if (Number.isFinite(oldRate) && oldRate >= 0) out.earlierWcpm = oldRate;
    if (own(forms, r.passageId)) out.passageId = r.passageId;
    ['wordsRead', 'errors', 'seconds', 'wordsCorrect', 'selfCorrections', 'accuracyPct'].forEach(function (k) {
      if (Number.isFinite(r[k]) && r[k] >= 0) out[k] = r[k];
    });
    return out;
  }
  function checked(r) {
    if (!r || r.oralRule !== RULE || !inRange(r.step, 1, 16) || typeof r.recordedAt !== 'string' ||
        !Number.isFinite(Date.parse(r.recordedAt))) return null;
    var form = own(forms, r.passageId) ? forms[r.passageId] : null;
    if (!form && r.passageId === '' && inRange(r.wordCount, 1, 2000) && typeof r.passageTitle === 'string') {
      form = { id: '', step: r.step, title: r.passageTitle.slice(0, 100), count: r.wordCount };
    }
    var row = observation(form, r);
    if (!row || row.untimed !== r.untimed || r.step !== form.step || r.wordCount !== form.count ||
        r.passageTitle !== form.title || row.wcpm !== r.wcpm ||
        row.wordsCorrect !== r.wordsCorrect || row.accuracyPct !== r.accuracyPct) return null;
    return row;
  }
  function restore(profile, raw) {
    var seen = new Set(), rows = [];
    (Array.isArray(raw.oralChecks) ? raw.oralChecks : []).forEach(function (r) {
      var row = checked(r) || previous(r);
      if (!row || !profile.milestones[row.step]) return;
      if (row.use === 'first' && row.passageId && seen.has(row.passageId)) row.use = 'reread';
      if (row.passageId) seen.add(row.passageId);
      if (typeof r.recordedAt === 'string') row.recordedAt = r.recordedAt.slice(0, 40);
      if (Number.isSafeInteger(r.seq) && r.seq > 0) row.seq = r.seq;
      if (Number.isFinite(r.activeSecondsAt) && r.activeSecondsAt >= 0) row.activeSecondsAt = r.activeSecondsAt;
      rows.push(row);
    });
    (Array.isArray(raw.oralShown) ? raw.oralShown : []).forEach(function (id) { if (own(forms, id)) seen.add(id); });
    profile.oralShown = Array.from(seen);
    profile.oralChecks = rows;
  }
  function current(row) {
    return !!(row && row.use === 'first' && checked(row) && Date.parse(row.recordedAt) <= Date.now());
  }
  function latest(profile) {
    var result = null;
    (profile && profile.oralChecks || []).forEach(function (r) {
      if (current(r) && (!result || Date.parse(r.recordedAt) >= Date.parse(result.recordedAt))) result = r;
    });
    return result;
  }
  function label(row) {
    return row && own(uses, row.use) && checked(row) ? uses[row.use] : 'Earlier check · verify time and stopping point';
  }
  function item(row) {
    var verified = checked(row);
    var out = {
      itemId: 'oral_step_' + row.step + '_' + (row.seq || 0),
      activity: 'pathway_oral_wcpm', target: 'step_' + row.step + ':oral_wcpm',
      word: row.passageTitle, sound: 'oral_wcpm', correct: false, firstTry: false,
      practice: true, scored: false, done: true, attempts: 1,
      help_mode: 'standard', help_level: 0, steps_seen: 1, missed_sound: '', teach_kind: '', taught_from: 'fluency',
      oral_use: verified ? row.use : 'earlier', recordedAt: row.recordedAt || '',
      untimed: !verified || row.untimed, supports: {}
    };
    if (verified) {
      Object.assign(out, { oral_rule: RULE, oral_form: row.passageId, oral_confirmed: true, oral_timing: row.timing,
        passage_words: row.wordCount, oral_phrasing: row.phrasing, oral_expression: row.expression, oral_retell: row.retell });
      if (row.use !== 'listen') {
        Object.assign(out, { words_read: row.wordsRead, oral_errors: row.errors, self_corrections: row.selfCorrections,
          accuracy_pct: row.accuracyPct });
        out.supports.oral_acc = row.accuracyPct;
        out.supports.sc = row.selfCorrections;
      }
      if (timed(row.use)) out.oral_seconds = row.seconds;
      if (row.use === 'reread') out.practice_wcpm = row.wcpm;
      if (row.untimed) out.supports.untimed = 1;
      // Older hubs may take any nonzero wcpm as the latest measured rate.
      if (current(row)) out.wcpm = row.wcpm;
    } else {
      if (row.earlierWcpm != null) out.earlier_wcpm = row.earlierWcpm;
      if (row.accuracyPct != null) out.accuracy_pct = row.accuracyPct;
    }
    return out;
  }
  // Older full backpacks can contain recordings. Keep them available to
  // the owner, separately from results, tab saves and background delivery.
  function clip(raw) {
    if (!raw || !inRange(raw.step, 1, 16) || !inRange(raw.durationSec, 1, 45) ||
        typeof raw.dataUrl !== 'string' || raw.dataUrl.length > 368640) return null;
    var header = /^data:(audio\/(?:webm|ogg|mp4|mpeg|wav|x-m4a)(?:;codecs=[\w.-]+)?);base64,[a-z0-9+/]+={0,2}$/i.exec(raw.dataUrl);
    if (!header) return null;
    var text = String(raw.text || '').slice(0, 2400);
    var words = Array.isArray(raw.words) ? raw.words : text.split(/\s+/);
    return {
      id: typeof raw.id === 'string' && /^[a-zA-Z0-9_.:-]{4,64}$/.test(raw.id) ? raw.id :
        'read-' + raw.step + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
      step: raw.step, title: String(raw.title || 'Read aloud').slice(0, 100),
      source: raw.source === 'minibook' ? 'minibook' : 'oral_check',
      text: text, words: words.slice(0, 350).map(function (w) { return String(w).slice(0, 50); }),
      durationSec: raw.durationSec, dataUrl: raw.dataUrl, mime: header[1],
      byteLength: inRange(raw.byteLength, 1, 276480) ? raw.byteLength : 0,
      recordedAt: typeof raw.recordedAt === 'string' ? raw.recordedAt.slice(0, 40) : new Date().toISOString(),
    };
  }

  function keep(profile, raw) {
    if (!profile || !Array.isArray(profile.oralClips) || profile.oralClips.length >= 3) return null;
    var value = clip(raw);
    if (!value || profile.oralClips.some(function (c) { return c.id === value.id; })) return null;
    profile.oralClips.push(value);
    return value;
  }

  return {
    clip: clip, keep: keep,
    RULE: RULE, uses: uses, phrasing: phrasing, expression: expression, retell: retell,
    get: get, shown: shown, allowed: allowed, begin: begin, cancel: cancel, timed: timed, counts: counts,
    finish: finish, external: external, restore: restore, checked: checked, latest: latest, label: label, item: item
  };
});
