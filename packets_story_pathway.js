// Guided Pathway links, including bookmarks issued before the pathway and step
// fields existed. Keep these small practice sets local so Story Trail also works
// on its own, without loading the Pathway engines or accessing a learner profile.
(function (root) {
  'use strict';

  var reading = {
    1: ['Listening & Rhyme', 'sun, cake, bug, basket, umbrella, pancake, moon, tiger, apple, quiet'],
    2: ['Sounds & Letters', 'map, sit, bug, dog, fan, peg, log, mud, van, hat'],
    3: ['Short Vowel Words', 'hop, pin, cub, web, bed, big red van, nap, log, wet, dim'],
    4: ['Digraphs & Doubled Endings', 'ship, path, duck, ring, bell, whip, fish, dishes, dock, chop'],
    5: ['Consonant Blends', 'frog, lamp, plant, strap, bench, crisp wind, slip, stump, swift'],
    6: ['Silent-e Long Vowels', 'cape, kite, hope, cube, stone, making, mane, glide, shade'],
    7: ['Vowel Teams & R-Controlled', 'rain, leaf, boat, star, horn, fern, near the shore, gleam, storm, oak'],
    8: ['Complex Patterns & Soft C/G', 'cloud, coin, light, bridge, knot, city, hawk, cautious'],
    9: ['Two-Syllable Words', 'rabbit, tiger, candle, cabin, sunrise, garden, magnet, shelter, maple'],
    10: ['Multisyllabic Words & Affixes', 'replay, disagree, careless, invention, unhelpful, important, transport, conserve, reusable, sidewalks'],
    11: ['Reading Bridge I', [
      'reconstruct | build again from pieces | Mina used the torn pieces to ___ the map.',
      'disrupt | interrupt the usual order of things | A storm could ___ the ferry schedule.',
      'collects | gathers things together | At the gate, a deckhand ___ the tickets.',
      'although | even though | The cabin felt warm ___ a cold wind blew outside.',
      'insulation | material that slows the transfer of heat | The ___ inside the cabin walls helped keep the heat in.',
      'conserve | use something carefully so it lasts | Mina turned off the flashlight to ___ its battery.'
    ]],
    12: ['Reading Bridge II', [
      'extract | take something out | Mina used tweezers to ___ a splinter from the rope.',
      'export | send goods to another country for sale | The island farms ___ fruit to markets overseas.',
      'shows | makes something visible or clear | The dotted line ___ the route across the bay.',
      'however | a word that signals a contrast | The water was calm. The wind, ___, was picking up.',
      'evidence | details that support a claim | Fresh wet footprints were ___ that someone had crossed the deck.',
      'feasible | possible with the time and tools available | With an hour to spare, a ten-minute walk was ___.'
    ]],
    13: ['Reading Builder I', [
      'chronological | arranged in the order events happened | Mina sorted the log entries by time to put them in ___ order.',
      'biodegradable | able to break down naturally with the help of living things | Tiny organisms break down ___ scraps like apple peels.',
      'because | a word that introduces a reason | We took the ferry ___ the bridge was closed.',
      'walking | traveling on foot | Mina reached the pier by ___ along the beach.',
      'inference | a conclusion drawn from clues | From the dripping umbrellas, Mina made an ___ that it had rained.',
      'resilient | able to recover after trouble | The ___ harbor town rebuilt quickly after the storm.'
    ]],
    14: ['Reading Builder II', [
      'clarification | an explanation that makes something clearer | Two docks had the same name, so Mina asked for ___.',
      'significant | important enough to make a difference | The broken gate caused a ___ delay of three hours.',
      'nevertheless | in spite of what was just mentioned | The bag was heavy. Mina carried it the whole way ___.',
      'analyzing | studying parts of something to understand it | Mina was ___ the tide chart to find a pattern.',
      'objective | based on facts without personal opinions | For an ___ report, Mina recorded the times without judging the crew.',
      'interpret | explain what something means | Use the map key to ___ the symbols along the coast.'
    ]],
    15: ['Reading Stretch I', [
      'unprecedented | never seen or recorded before | With no higher tide in the records, the water level was ___.',
      'corroborate | support a claim with more evidence | The ticket times ___ the claim that Mina boarded at noon.',
      'consequently | as a result | The crossing took longer than planned. We ___ missed our bus.',
      'concise | brief while still including the main point | Mina cut the extra words to make her radio message ___.',
      'empirical | based on observation or measurement | The crew gathered ___ data by measuring the water depth each hour.'
    ]],
    16: ['Reading Stretch II', [
      'synthesis | a new understanding formed by combining ideas | The report was a ___ of tide records and interviews with sailors.',
      'implication | a possible effect or meaning that follows from something | One ___ of a later ferry is a shorter visit to the island.',
      'principle | a basic rule that guides decisions | The crew followed one clear ___ when deciding who boarded first.',
      'suggest | point to a possible conclusion | The tracks in the sand ___ that a cart passed this way.',
      'criteria | standards used to judge or choose something | Cost and travel time were our two ___ for choosing a route.'
    ]]
  };

  // Phrases get a whole-phrase activity. Passing them to a spelling parser
  // would turn "crisp wind" into a nonexistent word.
  var phrases = {
    3: ['big red van', 'Mina rode to the dock in a ___.', ['wet tin pot', 'big red van', 'sad mud bug'], 'Look for a vehicle. Read each short vowel.'],
    5: ['crisp wind', 'A cool, ___ bent the tall grass.', ['crisp wind', 'crisp chip', 'brisk walk'], 'Look for air that moves. Blend the c and r in crisp.'],
    7: ['near the shore', 'The boat was close to land. It floated ___.', ['past the moon', 'far out at sea', 'near the shore'], 'The shore is where land meets water. Look for a phrase that means close to land.'],
    16: ['one clear principle', 'Count every passenger twice. That was the crew’s ___.', ['first port of call', 'one clear principle', 'final destination'], 'Look for a rule the crew follows.']
  };

  var readingLegacy = {
    1: ['sun, cake, bug, basket, umbrella, pancake, moon, tiger, apple, tall'],
    7: ['rain, leaf, boat, star, horn, fern, near the shore, gleam, shore, oak', 'rain, leaf, boat, star, horn, fern, neartheshore, gleam, shore, oak'],
    9: ['rabbit, tiger, candle, cabin, cupcake, garden, magnet, shelter, maple'],
    10: ['replay, disagree, careless, invention, unhelpful, important, transport, conserve, discover']
  };

  var studios = {
    blocks: ['packets-place-value-teach.html', 'Place value and regrouping'],
    jumps: ['packets-number-line-teach.html', 'Open number lines'],
    area: ['packets-area-model-teach.html', 'Area models and partial products'],
    strips: ['packets-fraction-teach.html', 'Fraction bars and number lines'],
    sums: ['packets-math-routines.html#routine=unlike-denominators', 'Add fractions with equal strips'],
    clock: ['packets-time-teach.html', 'Clocks and elapsed time'],
    balance: ['packets-balance-teach.html', 'Balance-scale equations'],
    ratio: ['packets-ratio-teach.html', 'Ratios and double number lines'],
    coord: ['packets-coord-teach.html', 'Coordinate planes and linear slope'],
    geom: ['packets-geom-teach.html', 'Geometry, angles and volume'],
    data: ['packets-data-teach.html', 'Data, statistics and probability'],
    secondary: ['packets-math-secondary.html', 'Secondary math practice studio']
  };

  // Every Guided Math Pathway step maps to a playable Story Trail math set AND keeps
  // its companion visual Teach Studio link visible so learners are never hard-blocked.
  var math = {
    1: ['Make-10 & Early Number Jumps', '4 + 6, 7 + 6', 'Practice the jumps to and past ten here. Use the blocks to build 16 and 24.', ['blocks']],
    2: ['Tens, Ones & Place-Value Trading', '20 + 14, 50 + 3, 35 - 7, 40 + 21', 'Practice composing and regrouping tens and ones here. Open the place value lesson to trade ten ones for a ten.', ['blocks']],
    3: ['Open Number-Line Addition & Subtraction', '14 + 18, 42 - 17, 23 + 25, 36 - 17', 'Practice the sums and differences here. Trace each jump on the number line.', ['jumps']],
    4: ['Three-Digit Place Value & Hundreds Trading', '200 + 40, 305 + 10, 420 - 100, 150 + 50', 'Practice hundreds and tens combinations here. Use the place value lesson to trade ten tens for a hundred.', ['blocks']],
    5: ['Multiplication Arrays & Equal Groups', '3 × 5, 4 × 6, 6 × 4, 6 × 7', 'Practice the products here. Use an area model to compare four rows of six with six rows of four.', ['area']],
    6: ['Partial Products & Area Models', '14 × 6, 23 × 4, 35 × 7, 12 × 14', 'Practice the products here. Open the area model to split the factors into tens and ones.', ['area']],
    7: ['Unit Fractions & Equivalent Fraction Bars', '1/2, 1/3, 1/4, 2/3, 3/4, 2/4, 3/6, 4/6, 6/8', 'Look for bars with the same shaded length, even when the pieces are different sizes.', ['strips']],
    8: ['Comparing & Adding Fractions Visually', '1/2, 2/3, 3/4, 3/6, 2/4, 4/8, 3/8, 4/6', 'Compare and match benchmark fractions on equal-whole bars here, or open the visual strips to add unlike fractions.', ['strips', 'sums']],
    9: ['Analog Clocks, Elapsed Time & Fraction Lines', '15 + 20, 45 + 15, 30 + 15, 60 - 15, 60 - 25', 'Practice minute bridges to the next hour here. Open the clock lesson for analog hands and elapsed time.', ['clock', 'strips']],
    10: ['Balance-Scale 1- & 2-Step Equations', '9 - 4, 10 - 2, 8 ÷ 2, 12 ÷ 3, 7 + 3', 'Practice the inverse operations that isolate x here. Open the balance scale to keep both pans equal.', ['balance']],
    11: ['Bridge: Signed Integers on the Number Line', '10 - 4, 7 - 4, 12 - 5, 8 - 3, 15 - 7', 'Practice integer distance jumps here, or open the number line and choose Signed Integers Crossing 0.', ['jumps']],
    12: ['Bridge: Two-Digit Area Models & Rational Comparisons', '14 × 23, 25 × 16', 'Practice the products here. Use the area model to split each factor and the fraction bars to compare fractions.', ['area', 'strips']],
    13: ['Bridge: Multi-Step Equations & Inverse Operations', '15 - 3, 12 ÷ 3, 18 - 6, 12 ÷ 4, 20 - 8', 'Practice undoing constants and coefficients step by step here, or open the balance scale to model both sides.', ['balance']],
    14: ['Ratios, Unit Rates & Double Number Lines', '3 × 4, 18 ÷ 3, 20 ÷ 4, 2 × 6', 'Practice unit rates and ratio scaling here, or open the ratio studio to build double number lines.', ['ratio']],
    15: ['Coordinate Plane, Graphing & Slope', '12 ÷ 3, 11 - 3, 10 + 2, 8 ÷ 2', 'Practice slope and coordinate calculations here, or open the coordinate plane studio to graph lines.', ['coord']],
    16: ['Geometry — Area, Angles, Volume & Pythagorean', '12 × 15, 24 × 5', 'Practice rectangle area and prism volume products here, or open the geometry studio for angles and right triangles.', ['geom']],
    17: ['Data & Statistics — Dot Plots, Mean, Median & IQR', '14 + 25, 32 - 18', 'Practice range and spread calculations here, or open the data and statistics studio for dot plots, mean, median, IQR and probability.', ['data']]
  };

  function normalizeMathFacts(text) {
    return String(text || '')
      .replace(/[×xX]/g, '×')
      .replace(/[−–—]/g, '-')
      .split(',')
      .map(function (part) {
        return part.replace(/\s+/g, ' ').replace(/\s*([+\-×÷])\s*/g, ' $1 ').trim();
      })
      .filter(Boolean)
      .join(', ');
  }

  function invalid(pathway) {
    var link = pathway === 'math' ? ['packets-math-pathway.html', 'Guided Math Pathway']
      : ['packets-pathway.html', 'Guided Reading Pathway'];
    return {
      blocked: true, title: 'Check this practice link',
      note: 'The lesson and practice list do not match a known step. Ask for a new link or open the lesson tool.',
      links: [link], phrases: []
    };
  }

  function resolve(source) {
    if (!source) return null;
    var title = String(source.title || '');
    var old = /^Step ([1-9]\d?): (.+)$/.exec(title);
    var pathway = source.pathway || (source.subject === 'math' ? 'math' : 'reading');
    var number = String(source.step || (old && old[1]) || '');
    var step = /^[1-9]\d?$/.test(number) ? Number(number) : 0;
    var isMath = pathway === 'math';
    var lesson = isMath ? math[step] : reading[step];
    var subject = isMath ? 'math' : (step <= 10 ? 'phonics' : 'vocab');
    var skill = isMath && (step === 7 || step === 8) ? 'equivalent-fractions' : '';
    var matchesTitle = old && lesson && old[1] === number &&
      (old[2] === lesson[0] || old[2] === (isMath ? 'Math Story Trail' : 'Reading Trail') ||
        (!isMath && old[2].replace(/^PowerUp /, 'Reading ') === lesson[0]));
    // An ordinary teacher trail may also have a title beginning with "Step".
    // Only repair the exact old Pathway signatures, or an explicit new link.
    if (!source.pathway && (!matchesTitle || source.subject !== subject)) return null;
    if ((!isMath && pathway !== 'reading') || !lesson || (title && !matchesTitle) ||
        (source.subject && source.subject !== subject) || (source.skill && source.skill !== skill)) {
      return invalid(pathway);
    }

    var activity = !isMath && phrases[step];
    var words = lesson[1];
    var targets = words;
    var legacy = '';
    if (subject === 'vocab') {
      targets = words.map(function (row) {
        var term = row.split(' | ')[0];
        return term === 'principle' ? 'one clear principle' : term;
      }).join(', ');
      words = words.join('\n');
    } else if (subject === 'phonics' && activity) {
      // A previous version removed spaces inside phrases before sharing.
      legacy = targets.replace(activity[0], activity[0].replace(/ /g, ''));
      words = targets.split(', ').filter(function (word) { return word !== activity[0]; }).join(', ');
    }
    var supplied = String(source.words || '').trim();
    var extraLegacy = !isMath && readingLegacy[step] ? readingLegacy[step] : [];
    var mathNormalizedMatch = isMath && supplied && normalizeMathFacts(supplied) === normalizeMathFacts(targets);
    if (supplied && supplied !== targets && supplied !== words && supplied !== legacy && !mathNormalizedMatch && extraLegacy.indexOf(supplied) < 0) {
      return source.pathway ? invalid(pathway) : null;
    }

    var result = {
      blocked: !words,
      title: 'Step ' + step + ': ' + lesson[0],
      note: isMath ? lesson[2] : (step > 10
        ? 'Practice word meanings here. Return to Guided Reading for the full reading and grammar lesson.'
        : 'Practice words here. Return to Guided Reading to finish this step.'),
      links: isMath
        ? lesson[3].map(function (key) { return studios[key]; }).concat([['packets-math-pathway.html#step=' + step, 'Back to Guided Math Step ' + step]])
        : [['packets-pathway.html#step=' + step, 'Guided Reading Step ' + step]],
      phrases: activity ? [activity[0]] : []
    };
    if (words) {
      result.params = Object.assign(Object.create(null), source, {
        pathway: pathway, step: number, subject: subject, title: result.title, words: words, phrases: result.phrases,
        seed: source.seed || (pathway + '-step-' + number)
      });
      if (skill) result.params.skill = skill;
    }
    return result;
  }

  function append(parent, tag, text, className) {
    var child = parent.ownerDocument.createElement(tag);
    if (text) child.textContent = text;
    if (className) child.className = className;
    parent.appendChild(child);
    return child;
  }

  function addPhrasePractice(parent, activity) {
    var panel = append(parent, 'details');
    append(panel, 'summary', 'Try a phrase from this step');
    append(panel, 'p', activity[1]);
    var choices = append(panel, 'div', '', 'btn-row st-pathway-actions');
    var feedback = append(panel, 'p');
    feedback.setAttribute('role', 'status');
    activity[2].forEach(function (phrase) {
      var button = append(choices, 'button', phrase, 'btn btn-small');
      button.type = 'button';
      button.addEventListener('click', function () {
        feedback.textContent = phrase === activity[0]
          ? 'That fits! ' + activity[1].replace('___', phrase)
          : activity[3] + ' Try again.';
      });
    });
  }

  function present(mount, result) {
    if (!mount || !mount.parentNode) return;
    var doc = mount.ownerDocument;
    var previous = doc.getElementById('st-pathway-notice');
    if (previous) previous.remove();
    if (mount.hasAttribute('data-pathway-blocked')) {
      mount.removeAttribute('data-pathway-blocked');
      mount.hidden = false;
    }
    if (!result) return;
    if (result.blocked && !mount.hidden) {
      mount.hidden = true;
      mount.setAttribute('data-pathway-blocked', '1');
    }
    var notice = doc.createElement('section');
    notice.id = 'st-pathway-notice';
    notice.className = result.blocked ? 'note note-problem' : 'note';
    notice.setAttribute('aria-labelledby', 'st-pathway-label');
    append(notice, result.blocked ? 'h2' : 'strong', result.title).id = 'st-pathway-label';
    append(notice, 'p', result.note);
    if (result.phrases.length) addPhrasePractice(notice, phrases[result.params.step]);
    if (result.links.length) {
      var actions = append(notice, 'div', '', 'btn-row st-pathway-actions');
      result.links.forEach(function (link) {
        var anchor = append(actions, 'a', link[1], 'btn btn-small');
        anchor.href = link[0];
      });
    }
    mount.parentNode.insertBefore(notice, mount);
  }

  var api = { resolve: resolve, present: present };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AlloStoryPathway = api;
}(typeof window !== 'undefined' ? window : globalThis));
