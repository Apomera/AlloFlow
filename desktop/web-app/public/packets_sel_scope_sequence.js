// AlloFlow — 30-Week Scripted Advisory Scope & Sequence + 12-Language Family Connection Letters
// Zero AI, zero accounts, zero network (connect-src 'none'), strictly non-scored and non-clinical.
// Designed for universal Tier 1 K-12 advisory/homeroom routines with UDL participation choices
// and PPRA-aligned privacy guardrails (students may always use fictional examples, draw, listen, or pass).
(function (root) {
  'use strict';

  var VERSION = 1;

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var GRADE_BANDS = [
    { id: 'K-5', label: 'Grades K-5 (Elementary)', durationMin: 15, cadence: '15-minute Morning Meeting / Advisory' },
    { id: '6-8', label: 'Grades 6-8 (Middle School)', durationMin: 20, cadence: '20-minute Crew / Advisory' },
    { id: '9-12', label: 'Grades 9-12 (High School)', durationMin: 20, cadence: '20-minute Advisory / Homeroom' }
  ];

  var COMPETENCIES = [
    { id: 'self-awareness', name: 'Self-Awareness', weeks: '1-6', summary: 'Noticing feelings, personal strengths, learning preferences, and signals of readiness.' },
    { id: 'self-management', name: 'Self-Management', weeks: '7-12', summary: 'Practicing calm routines, chunking tasks, managing stress, and setting step-by-step goals.' },
    { id: 'social-awareness', name: 'Social Awareness', weeks: '13-18', summary: 'Listening across perspectives, noticing community strengths, and valuing inclusion and belonging.' },
    { id: 'relationship-skills', name: 'Relationship Skills', weeks: '19-24', summary: 'Communicating clearly, working in teams, navigating everyday disagreements, and respecting boundaries.' },
    { id: 'responsible-decision-making', name: 'Responsible Decision-Making', weeks: '25-30', summary: 'Weighing options, speaking up for learning needs, planning next steps, and supporting community wellbeing.' }
  ];

  var PPRA_GUARDRAIL = 'Non-scored classroom practice. Keep student notes private unless a student explicitly chooses to share. Use fictional scenarios; invite learners to speak, write, draw, listen quietly, or pass. Never diagnose or score personal feelings.';

  // 30 balanced weekly themes (6 per CASEL competency) with grade-band differentiation (K-5, 6-8, 9-12)
  var WEEKLY_BLUEPRINTS = [
    // ── WEEKS 1-6: SELF-AWARENESS ──
    {
      week: 1, competencyId: 'self-awareness', theme: 'Energy & Readiness Zones',
      linkedToolId: 'zones', linkedToolName: 'Emotion Zones', linkedPacketStarterId: 'sel_calm_reset_cards',
      title: 'Noticing Energy & Readiness Levels',
      familyTopic: 'noticing energy levels (calm, wiggly, tired, or frustrated) without judging them as good or bad',
      bands: {
        'K-5': {
          warmUp: 'Show four weather cards (sunny calm, breezy wiggly, rainy tired, stormy frustrated). Ask: "Which weather fits a character getting ready for a brand-new school day?"',
          scriptedPrompt: 'Read aloud: "Every feeling gives us useful clues about what our bodies and brains need right now. No feeling is bad. Today we practice naming energy levels so we can pick a helpful next step."',
          practiceActivity: 'Pairs sort 6 fictional classroom moments (e.g., waiting in line, starting a puzzle, loud hallway) into low, steady, or high energy and choose one quiet reset option.',
          closingReflection: 'Students hold up 1 finger (ready), 2 fingers (need a stretch), or keep hands down (pass).',
          familyAtHomePrompt: 'Ask at dinner or bedtime: "What weather matched your energy after lunch today, and what helped you feel steady?"'
        },
        '6-8': {
          warmUp: 'Quick fictional scenario: "A student walks into 3rd period after a rushed hallway transition. What clues might show their energy level?"',
          scriptedPrompt: 'Read aloud: "Energy and focus shift across a school day. Naming your state neutrally—steady, drained, wired, or overwhelmed—helps you choose an intentional reset before class starts."',
          practiceActivity: 'Small groups map a fictional middle school schedule and annotate which transitions raise energy and one realistic 60-second reset for each.',
          closingReflection: 'Write or sketch one personal cue that signals "time to pause" on a private index card (kept by student, never collected).',
          familyAtHomePrompt: 'Ask together: "Which part of our weekday feels most rushed, and what one small transition habit could help?"'
        },
        '9-12': {
          warmUp: 'Prompt on board: "What is the difference between describing your internal state objectively versus judging yourself for having it?"',
          scriptedPrompt: 'Read aloud: "High schoolers juggle classes, jobs, activities, and home responsibilities. Noticing bandwidth early—high focus, low battery, or overload—lets you pace effort sustainably."',
          practiceActivity: 'Students map a fictional week of deadlines and practice matching three bandwidth states to concrete study adjustments (chunking, break timer, asking clarifying questions).',
          closingReflection: 'Private 1-minute note: pick one low-friction check-in cue to try before an afternoon class (student keeps card).',
          familyAtHomePrompt: 'Share as a family: "How do each of us recognize when our mental battery is running low during a busy week?"'
        }
      }
    },
    {
      week: 2, competencyId: 'self-awareness', theme: 'Emotion Vocabulary',
      linkedToolId: 'emotions', linkedToolName: 'Emotion Explorer', linkedPacketStarterId: 'sel_calm_reset_cards',
      title: 'Building Clear Feeling Words',
      familyTopic: 'using specific feeling words beyond just good or bad',
      bands: {
        'K-5': {
          warmUp: 'Play a 2-minute story-charades game using a storybook character who feels curious, proud, nervous, or disappointed.',
          scriptedPrompt: 'Read aloud: "When we only say fine or mad, people cannot always guess how to help. Adding specific words like nervous, stuck, or excited helps us explain what we need."',
          practiceActivity: 'Class matches 6 short fictional story cards to specific feeling words and acts out or draws one clue for each.',
          closingReflection: 'Each learner chooses one favorite new word from the board or gives a quiet thumbs-up.',
          familyAtHomePrompt: 'Try naming two specific feeling words from a book, show, or sports game you watch together this week.'
        },
        '6-8': {
          warmUp: 'Compare three words on the board: annoyed, embarrassed, and exhausted. Ask: "Why might all three look like silence in class?"',
          scriptedPrompt: 'Read aloud: "Granular emotion language helps separate what happened from what support actually fits. Tired needs rest or chunking; confused needs an example."',
          practiceActivity: 'Partners rewrite 4 vague fictional statements ("I hate this project") into specific descriptions of the barrier plus the feeling word.',
          closingReflection: 'Private reflection: circle one emotion word on your personal sheet that often gets mislabeled as anger.',
          familyAtHomePrompt: 'Ask: "When someone says they are stressed, what more specific word might explain what is actually going on?"'
        },
        '9-12': {
          warmUp: 'Discuss: "Why do two people facing the same exam or audition often experience completely different emotions?"',
          scriptedPrompt: 'Read aloud: "Naming mixed emotions—like feeling both excited and uneasy about a new role—reduces friction and clarifies which part needs preparation."',
          practiceActivity: 'Pairs examine 3 realistic scenarios (group project imbalance, job interview, schedule conflict) and identify two co-occurring emotions and one practical question.',
          closingReflection: 'Silent 60-second wrap: note one phrase that helps describe mixed emotions clearly.',
          familyAtHomePrompt: 'Discuss together: "Can you think of a recent milestone where you felt two different emotions at the same time?"'
        }
      }
    },
    {
      week: 3, competencyId: 'self-awareness', theme: 'Personal Strengths',
      linkedToolId: 'strengths', linkedToolName: 'Strengths Spotting', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Spotting Everyday Strengths',
      familyTopic: 'noticing everyday strengths like curiosity, patience, humor, and helping others',
      bands: {
        'K-5': {
          warmUp: 'Ask: "What makes a team of animals or classmates work well together—everyone doing the exact same thing, or different strengths?"',
          scriptedPrompt: 'Read aloud: "Strengths are not only grades or trophies. Being a careful listener, a creative builder, a kind greeter, or a patient helper are all real strengths."',
          practiceActivity: 'Students draw or list two strengths a fictional helper character uses at school and at home.',
          closingReflection: 'Share one strength you noticed in a storybook character or pass quietly.',
          familyAtHomePrompt: 'Tell your child one specific everyday strength you noticed them using at home this week.'
        },
        '6-8': {
          warmUp: 'Brainstorm 10 non-academic strengths (e.g., noticing details, diffusing tension, organizing gear, explaining steps clearly).',
          scriptedPrompt: 'Read aloud: "Recognizing what already comes naturally gives you a bridge when tackling unfamiliar or difficult assignments."',
          practiceActivity: 'In pairs, match 4 fictional school challenges (starting a lab report, welcoming a new classmate, planning an event) to different strengths.',
          closingReflection: 'Private card: write one strength you used in the past month and where else it could apply.',
          familyAtHomePrompt: 'Ask each other: "What is one quiet strength someone in our home brings that we do not always mention out loud?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How can a strength like persistence or humor help in one context and need balance in another?"',
          scriptedPrompt: 'Read aloud: "Understanding your top strengths helps you pick effective team roles, study strategies, and future pathways without comparing yourself to a single mold."',
          practiceActivity: 'Students review 6 sample strength profiles and draft a 2-sentence introduction a fictional applicant could use for a club, internship, or scholarship.',
          closingReflection: 'Private prompt: underline two strengths you want to bring into a current class or project.',
          familyAtHomePrompt: 'Talk about a strength an adult in the family uses at work or in the community that they started building as a teenager.'
        }
      }
    },
    {
      week: 4, competencyId: 'self-awareness', theme: 'Character & Values',
      linkedToolId: 'viaStrengths', linkedToolName: 'Character Strengths', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'What Matters Most to Us',
      familyTopic: 'identifying core values like fairness, curiosity, kindness, and responsibility',
      bands: {
        'K-5': {
          warmUp: 'Display 4 words with simple icons: Kindness, Fairness, Curiosity, Teamwork. Ask what each looks like on the playground.',
          scriptedPrompt: 'Read aloud: "Values are the compass ideas that guide how we treat people and take care of our classroom even when nobody is watching."',
          practiceActivity: 'Class hears 3 short fictional stories and votes (by holding up cards or fingers) which value the character practiced.',
          closingReflection: 'Pick one value word to practice during recess or group work today.',
          familyAtHomePrompt: 'Ask together: "Which family value—like kindness, honesty, or helping out—showed up in our home this week?"'
        },
        '6-8': {
          warmUp: 'Prompt: "When two people disagree about a rule, what underlying value might each person be trying to protect?"',
          scriptedPrompt: 'Read aloud: "Values act like a filter for everyday choices. Naming your top three values makes tough moments easier to navigate."',
          practiceActivity: 'Small groups sort 12 value cards into a top-3 compass for a fictional student council deciding how to spend an activity budget.',
          closingReflection: 'Private note: write two values you appreciate seeing in friends or teammates.',
          familyAtHomePrompt: 'Share a story of a time your family made a choice guided by an important family or cultural value.'
        },
        '9-12': {
          warmUp: 'Board question: "Where do our daily habits match our stated values, and where do schedules pull them apart?"',
          scriptedPrompt: 'Read aloud: "Values are actions we practice, not just posters on a wall. Checking alignment between priorities and weekly time reduces burnout."',
          practiceActivity: 'Students evaluate 3 fictional dilemmas (choosing between extra work shifts, study time, and team commitments) through different value lenses.',
          closingReflection: 'Private 1-minute reflection: name one small weekly action that reflects a value you care about.',
          familyAtHomePrompt: 'Ask: "What value from our family or community heritage feels especially meaningful to carry into adulthood?"'
        }
      }
    },
    {
      week: 5, competencyId: 'self-awareness', theme: 'Noticing Focus & Present Moment',
      linkedToolId: 'mindfulness', linkedToolName: 'Mindful Pause', linkedPacketStarterId: 'sel_focus_break_blocks',
      title: 'Anchoring Attention Without Pressure',
      familyTopic: 'practicing brief, optional grounding cues (like noticing 5 sounds or objects) to reset attention',
      bands: {
        'K-5': {
          warmUp: 'Ask students to look around the room and spot 3 blue objects quietly (no eyes-closed requirement).',
          scriptedPrompt: 'Read aloud: "Sometimes our thoughts bounce around like popcorn. Using our five senses—looking at one calm spot or listening to room sounds—can help our brains land."',
          practiceActivity: 'Guide a 60-second opt-in sensory notice (3 things you see, 2 sounds you hear, 1 texture on your desk). Students who prefer may simply rest quietly.',
          closingReflection: 'Rate privately with a nod or pass: did looking at objects or listening to sounds feel easier?',
          familyAtHomePrompt: 'Try a 30-second "3 sights and 2 sounds" game together while waiting in line or riding the bus.'
        },
        '6-8': {
          warmUp: 'Ask: "Why does telling yourself DO NOT get distracted usually make distractions louder?"',
          scriptedPrompt: 'Read aloud: "Attention naturally wanders—noticing the drift and gently returning to an anchor is the skill. Not every grounding tool fits every person, so choice matters."',
          practiceActivity: 'Compare 3 optional 1-minute focus resets (visual 5-4-3-2-1, rhythmic tapping on desk, counting objects of one shape) and rate which fits classroom transitions.',
          closingReflection: 'Circle one quiet reset you might test before a quiz or reading block (private sheet).',
          familyAtHomePrompt: 'Ask: "What helps each of us reset focus when our minds feel cluttered after a long day?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How does constant phone notifications and multitasking affect working memory during homework?"',
          scriptedPrompt: 'Read aloud: "Brief attentional resets—even 45 seconds of single-tasking or stepping away from screens—restore cognitive clarity without requiring formal meditation."',
          practiceActivity: 'Students design a realistic 2-minute pre-study reset protocol for a fictional student juggling noisy spaces and phone alerts.',
          closingReflection: 'Private choice: identify one frictionless reset you can use between afternoon commitments.',
          familyAtHomePrompt: 'Try a short screen-free transition ritual together for 10 minutes after school or work this week.'
        }
      }
    },
    {
      week: 6, competencyId: 'self-awareness', theme: 'Media Messages & Self-Respect',
      linkedToolId: 'bodyStory', linkedToolName: 'Body & Media Story', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Reading Media Messages Critically',
      familyTopic: 'spotting how ads and social feeds edit reality so young people can respect themselves and others',
      bands: {
        'K-5': {
          warmUp: 'Ask: "Why do toy commercials use bright lights and fast music? Does the toy always look the same in real life?"',
          scriptedPrompt: 'Read aloud: "Pictures and ads are made to grab attention, not to show real everyday life. Every person deserves respect just as they are."',
          practiceActivity: 'Class examines a fictional cereal or sneaker ad description and separates facts from persuasion tricks.',
          closingReflection: 'Name one thing our bodies help us do (laugh, read, draw, play, rest) or pass.',
          familyAtHomePrompt: 'Next time an ad comes on, ask together: "What trick is this ad using to get our attention?"'
        },
        '6-8': {
          warmUp: 'Prompt: "How do filters, algorithms, and highlight reels change what we assume is normal?"',
          scriptedPrompt: 'Read aloud: "Commercial feeds profit when viewers compare themselves to edited snapshots. Media literacy protects self-respect and helps us curate healthier feeds."',
          practiceActivity: 'Pairs analyze 3 fictional social-media posts to spot sponsorships, photo editing, and missing context, then rewrite an honest caption.',
          closingReflection: 'Private card: list one account or topic that leaves you feeling curious or inspired rather than drained.',
          familyAtHomePrompt: 'Talk together: "How can we tell when an online video or post is trying to sell us something?"'
        },
        '9-12': {
          warmUp: 'Discuss: "Why do recommendation feeds amplify comparison and outrage over ordinary balanced stories?"',
          scriptedPrompt: 'Read aloud: "Critical media habits—checking incentives, muting comparison triggers, and valuing inclusion—protect both time and self-respect."',
          practiceActivity: 'Small groups audit a fictional teen feed scenario and create a 3-point media-hygiene checklist.',
          closingReflection: 'Private reflection: pick one notification setting or feed boundary worth testing this week.',
          familyAtHomePrompt: 'Share as a household: "What online or media habits help our family feel informed without feeling overwhelmed?"'
        }
      }
    },

    // ── WEEKS 7-12: SELF-MANAGEMENT ──
    {
      week: 7, competencyId: 'self-management', theme: 'Personal Coping Menu',
      linkedToolId: 'coping', linkedToolName: 'Coping Toolbox', linkedPacketStarterId: 'sel_calm_reset_cards',
      title: 'Building a Personal Reset Menu',
      familyTopic: 'choosing calm-down strategies ahead of time when already calm',
      bands: {
        'K-5': {
          warmUp: 'Ask: "Is it easier to learn how to tie your shoes when you are calm or when the bus is already honking?"',
          scriptedPrompt: 'Read aloud: "We practice calm-down choices when we feel steady so our brains remember them later. Different tools fit different kids—you get to pick what fits you."',
          practiceActivity: 'Students test 3 gentle options (wall push-ups, sipping water, tracing a square on the desk) and circle two favorites for a desk strip.',
          closingReflection: 'Show on fingers whether you picked 1, 2, or 3 favorite tools (or pass).',
          familyAtHomePrompt: 'Practice one 1-minute calm reset together when everyone is already in a relaxed mood.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why does a strategy that calms one student (like deep breathing) sometimes feel annoying to another?"',
          scriptedPrompt: 'Read aloud: "No single coping tool works for everyone or every situation. Building a 3-option menu—quiet desk reset, movement reset, and support request—gives real choice."',
          practiceActivity: 'Students build a 3-slot reset menu for a fictional character facing a tough test, a loud cafeteria, and a frustrating mistake.',
          closingReflection: 'Private card: jot down two classroom-friendly resets you can use without drawing attention.',
          familyAtHomePrompt: 'Ask: "What is one quick reset that helps you cool down after a frustrating moment at school or work?"'
        },
        '9-12': {
          warmUp: 'Discuss: "What is the difference between a restorative break (which refills energy) and an avoidance loop (which adds stress)?"',
          scriptedPrompt: 'Read aloud: "Short, bounded resets—a 5-minute walk, hydration, music, or shifting tasks—help you re-engage instead of spiraling into late-night cramming."',
          practiceActivity: 'Pairs sort 8 common break habits into "restorative under 10 minutes" versus "easy to lose an hour" and suggest guardrails.',
          closingReflection: 'Private note: pick one bounded 5-minute reset to pair with a homework timer this week.',
          familyAtHomePrompt: 'Compare notes at home: "Which short breaks actually recharge us, and which ones leave us more tired?"'
        }
      }
    },
    {
      week: 8, competencyId: 'self-management', theme: 'Understanding Stress Load',
      linkedToolId: 'stressBucket', linkedToolName: 'Stress Bucket', linkedPacketStarterId: 'sel_task_chunks_routine',
      title: 'Managing Daily Load Before Overflow',
      familyTopic: 'recognizing small stressors that pile up and using simple release valves early',
      bands: {
        'K-5': {
          warmUp: 'Hold up an imaginary backpack. Ask: "What happens if we keep adding tiny pebbles all morning without taking any out?"',
          scriptedPrompt: 'Read aloud: "Little hard moments—a lost pencil, noisy hallway, tricky math problem—add up like pebbles in a backpack. Asking for help or taking a tiny break lets pebbles out."',
          practiceActivity: 'Class maps fictional "pebbles" going into a backpack and brainstorms 4 "release valves" (stretch, checklist, partner check, drink of water).',
          closingReflection: 'Name one helpful "release valve" a classmate could use during morning work.',
          familyAtHomePrompt: 'Ask: "Did any small pebbles pile up today, and what helped lighten your backpack?"'
        },
        '6-8': {
          warmUp: 'Ask: "Why do people sometimes snap over something tiny like a broken pencil lead?"',
          scriptedPrompt: 'Read aloud: "The stress bucket model shows that overflow rarely comes from one event—it comes from stacked demands without enough release taps."',
          practiceActivity: 'Small groups fill a fictional student stress bucket (deadlines, lack of sleep, friend miscommunication) and identify which stressors can be shrunk, shared, or scheduled.',
          closingReflection: 'Private card: write one small task you can cross off or break into two steps today.',
          familyAtHomePrompt: 'Check in together: "What is one thing on our family schedule this week we could simplify or share?"'
        },
        '9-12': {
          warmUp: 'Prompt: "Which stressors are inside your direct control, which can you influence, and which are outside your control?"',
          scriptedPrompt: 'Read aloud: "Separating controllable actions from uncontrollable noise prevents mental exhaustion and directs effort where it actually moves the needle."',
          practiceActivity: 'Students triage a fictional senior-year week into three columns (Act Now, Ask/Delegate, Let Go for Today) and set a realistic daily cap.',
          closingReflection: 'Private note: pick one demand this week where asking for clarification early would lower stress.',
          familyAtHomePrompt: 'Discuss: "When life gets busy, how do we tell each other we need extra support before we feel overwhelmed?"'
        }
      }
    },
    {
      week: 9, competencyId: 'self-management', theme: 'Rest & Energy Routines',
      linkedToolId: 'sleep', linkedToolName: 'Rest & Sleep Routine', linkedPacketStarterId: 'sel_first_then_routine',
      title: 'Protecting Rest & Morning Readiness',
      familyTopic: 'building simple wind-down habits that support focus and mood the next day',
      bands: {
        'K-5': {
          warmUp: 'Ask: "What happens to a tablet or robot toy if you forget to plug it in overnight?"',
          scriptedPrompt: 'Read aloud: "Sleep is how our brains grow, store what we learned, and recharge our patience. Calm bedtime steps help our brains switch from play mode to rest mode."',
          practiceActivity: 'Class builds a 3-step First-Then bedtime card for a fictional puppy character (brush teeth, read/listen to a story, dim lights).',
          closingReflection: 'Share one calm activity people do before bed or pass.',
          familyAtHomePrompt: 'Ask your child: "Which part of our bedtime routine helps you settle in most comfortably?"'
        },
        '6-8': {
          warmUp: 'Quiz question: "How does late-night bright screen scrolling affect the brain signal that starts sleep?"',
          scriptedPrompt: 'Read aloud: "Middle school brains undergo rapid growth and need steady rest. Even shifting one small habit—like charging a phone across the room—improves morning focus."',
          practiceActivity: 'Pairs troubleshoot 3 fictional wind-down obstacles (late homework, group chat alerts, racing thoughts) and propose one doable tweak for each.',
          closingReflection: 'Private note: circle one realistic 15-minute wind-down habit worth trying once this week.',
          familyAtHomePrompt: 'Talk together: "Could our household try a shared device charging spot or quiet wind-down window on school nights?"'
        },
        '9-12': {
          warmUp: 'Discuss: "Why does sacrificing 2 hours of sleep to study often backfire on memory recall the next morning?"',
          scriptedPrompt: 'Read aloud: "Sleep consolidates memory and steadies decision-making. When schedules are packed with work or activities, consistent wake anchors and brief wind-downs matter most."',
          practiceActivity: 'Students design a realistic school-night shutdown plan for a fictional student with evening work or sports practice.',
          closingReflection: 'Private 60-second note: pick one small adjustment to protect an extra 20 minutes of rest this week.',
          familyAtHomePrompt: 'Ask: "What evening schedules or routines help everyone in our home get enough rest during busy weeks?"'
        }
      }
    },
    {
      week: 10, competencyId: 'self-management', theme: 'Sensory Comfort & Environment',
      linkedToolId: 'sensoryRegulation', linkedToolName: 'Sensory Comfort', linkedPacketStarterId: 'sel_calm_reset_cards',
      title: 'Tuning Your Workspace for Focus',
      familyTopic: 'noticing how noise, lighting, movement, and visual clutter affect learning comfort',
      bands: {
        'K-5': {
          warmUp: 'Ask: "Do you read better when a room is super loud or when it has calm quiet spaces?"',
          scriptedPrompt: 'Read aloud: "Our senses notice light, sound, and movement differently. Knowing what helps our ears, eyes, and bodies feel comfortable helps everyone learn."',
          practiceActivity: 'Class tours or maps 4 classroom comfort tools (headphones, seat cushion, quiet corner, clear desk) and matches each to a fictional learner.',
          closingReflection: 'Show 1-2 fingers for whether quiet space or gentle background hum helps you focus (or pass).',
          familyAtHomePrompt: 'Ask together: "What makes our homework or reading spot at home feel calm and easy to use?"'
        },
        '6-8': {
          warmUp: 'Prompt: "Why might one student concentrate best with headphones while another needs a clean visual checklist?"',
          scriptedPrompt: 'Read aloud: "Sensory preferences are normal human variation, not weaknesses. Adjusting lighting, desk clutter, or movement breaks supports executive function."',
          practiceActivity: 'Small groups redesign a fictional noisy study hall into 3 accessible zones (quiet focus, partner table, standing/movement strip).',
          closingReflection: 'Private card: list one environmental adjustment that helps you stay focused during independent work.',
          familyAtHomePrompt: 'Ask: "Are there small changes to lighting, noise, or table space at home that make studying easier?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How does physical workspace setup affect procrastination before you even read question one?"',
          scriptedPrompt: 'Read aloud: "Reducing sensory friction—clearing tabs, muting pings, adjusting lighting, or using text-to-speech—lowers activation energy for challenging tasks."',
          practiceActivity: 'Students audit a fictional study environment and list 4 low-cost sensory and digital adjustments.',
          closingReflection: 'Private note: pick one workspace tweak to set up before your next study session.',
          familyAtHomePrompt: 'Share tips at home: "What kind of workspace helps each of us concentrate best on tricky tasks?"'
        }
      }
    },
    {
      week: 11, competencyId: 'self-management', theme: 'Chunking & Starting Small',
      linkedToolId: 'goals', linkedToolName: 'Step-by-Step Goals', linkedPacketStarterId: 'sel_task_chunks_routine',
      title: 'Breaking Big Tasks Into First Steps',
      familyTopic: 'turning overwhelming assignments or chores into small 5-minute first steps',
      bands: {
        'K-5': {
          warmUp: 'Ask: "If you had to clean up 50 scattered blocks, would it feel easier to say clean everything or put away the red blocks first?"',
          scriptedPrompt: 'Read aloud: "Big jobs feel smaller when we slice them into tiny steps. Finishing step one builds momentum for step two."',
          practiceActivity: 'Class takes a big fictional job (making a science poster) and breaks it into 4 bite-size steps on a First-Then checklist.',
          closingReflection: 'Pick one tiny first step you can use when starting your next activity.',
          familyAtHomePrompt: 'Try breaking one household chore into three mini-steps together and celebrating step one.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why is staring at a blank document often the hardest 3 minutes of an entire assignment?"',
          scriptedPrompt: 'Read aloud: "Task paralysis usually happens when step one is too vague. Naming a concrete 3-minute starter action—like writing a title and three bullet words—breaks the freeze."',
          practiceActivity: 'Pairs break 3 intimidating fictional assignments (history essay, lab report, room cleanup) into 4 timed 5-minute chunks.',
          closingReflection: 'Private card: write one 3-minute starter step for an assignment due this week.',
          familyAtHomePrompt: 'Ask: "When a big project feels stuck, what is the smallest 5-minute starter step that could get it moving?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How does working backward from a deadline change how manageable a multi-week project feels?"',
          scriptedPrompt: 'Read aloud: "Backward planning turns vague goals into visible milestones with buffer time built in for questions and revisions."',
          practiceActivity: 'Students reverse-engineer a fictional 2-week research paper or college/job application into 5 dated milestones.',
          closingReflection: 'Private note: map the first two milestones for one upcoming deadline.',
          familyAtHomePrompt: 'Share a project you are working on and talk about how breaking it into milestones helps reduce last-minute rush.'
        }
      }
    },
    {
      week: 12, competencyId: 'self-management', theme: 'Habits of Work & Persistence',
      linkedToolId: 'howlTracker', linkedToolName: 'Habits of Work Reflection', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Treating Mistakes as Feedback',
      familyTopic: 'reflecting on effort, strategies, and revision rather than expecting perfection on try one',
      bands: {
        'K-5': {
          warmUp: 'Ask: "How many times does a kid usually wobble before riding a bike or tying a bow?"',
          scriptedPrompt: 'Read aloud: "Mistakes tell our brains what to try next. Adding the word YET—I have not figured it out yet—reminds us we are still growing."',
          practiceActivity: 'Class rewrites 4 fictional stuck thoughts ("I cannot read this word") into strategy thoughts ("I can sound out the chunks or ask for a hint").',
          closingReflection: 'Practice saying one "not yet" phrase together or nod quietly.',
          familyAtHomePrompt: 'Share a mistake you learned from recently and ask: "What is something you are getting better at with practice?"'
        },
        '6-8': {
          warmUp: 'Prompt: "When a strategy fails, what is the difference between quitting, repeating the exact same move, and pivoting to a new strategy?"',
          scriptedPrompt: 'Read aloud: "Persistence works best when paired with strategy shifts. Reflecting on what worked and what to adjust turns setbacks into usable data."',
          practiceActivity: 'Small groups inspect 3 fictional quiz/project setbacks and propose two specific strategy adjustments for each.',
          closingReflection: 'Private reflection: check one Habit of Work (preparation, revision, asking for help) you want to strengthen next week.',
          familyAtHomePrompt: 'Ask: "What strategy helped you most when something felt tough at school this week?"'
        },
        '9-12': {
          warmUp: 'Discuss: "What separates productive struggle from unproductive frustration?"',
          scriptedPrompt: 'Read aloud: "High performers treat drafts and feedback cycles as standard process. Knowing when to troubleshoot solo versus seek office hours is an adult life skill."',
          practiceActivity: 'Students draft a short fictional "revision memo" showing how a student uses teacher feedback to improve a lab or essay.',
          closingReflection: 'Private note: identify one class where a 10-minute strategy tweak could improve outcomes.',
          familyAtHomePrompt: 'Talk about a skill in work or life that required several drafts or retries before clicking.'
        }
      }
    },

    // ── WEEKS 13-18: SOCIAL AWARENESS ──
    {
      week: 13, competencyId: 'social-awareness', theme: 'Perspective-Taking',
      linkedToolId: 'perspective', linkedToolName: 'Perspective Lens', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Looking Through Two Lenses',
      familyTopic: 'pausing to wonder what another person might see, feel, or need in a situation',
      bands: {
        'K-5': {
          warmUp: 'Hold up a book cover facing the teacher while the back faces students. Ask: "Why are we seeing two different pictures of the same book?"',
          scriptedPrompt: 'Read aloud: "Two people can be in the exact same moment and notice different things. Asking curious questions helps us understand each other."',
          practiceActivity: 'Class hears a fictional playground mix-up (one kid grabs a ball thinking the game ended) and names how each character saw the moment.',
          closingReflection: 'Share one curious question ("Did you mean...?") we can ask before guessing.',
          familyAtHomePrompt: 'While reading a story or watching a show, ask: "How might the other character be seeing this moment?"'
        },
        '6-8': {
          warmUp: 'Prompt: "Why do text messages cause more misunderstandings than face-to-face conversations?"',
          scriptedPrompt: 'Read aloud: "Without tone or context, our brains often fill in the worst assumption. Checking perspective first prevents unnecessary drama."',
          practiceActivity: 'Pairs read 3 ambiguous fictional text messages and generate two benign explanations alongside one clarifying question.',
          closingReflection: 'Private card: write one go-to question for clarifying a misunderstanding calmly.',
          familyAtHomePrompt: 'Discuss: "Have we ever misread a short text message and laughed once we heard the full story?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How does steel-manning (stating another viewpoint accurately before replying) change a debate?"',
          scriptedPrompt: 'Read aloud: "Perspective-taking does not mean agreeing with everyone—it means understanding their reasoning accurately before responding or negotiating."',
          practiceActivity: 'Small groups examine a fictional school policy proposal from three angles (students, teachers, families) and identify shared goals.',
          closingReflection: 'Private note: recall one discussion where listening first surfaced an unexpected solution.',
          familyAtHomePrompt: 'Ask over a meal: "What is a local or community topic where different neighbors have understandable but different viewpoints?"'
        }
      }
    },
    {
      week: 14, competencyId: 'social-awareness', theme: 'Belonging & Welcoming Community',
      linkedToolId: 'community', linkedToolName: 'Community Belonging', linkedPacketStarterId: 'sel_first_then_routine',
      title: 'Noticing Who Is Included',
      familyTopic: 'making sure classmates and neighbors from all backgrounds and languages feel welcomed',
      bands: {
        'K-5': {
          warmUp: 'Ask: "What does a welcoming classroom sound like and look like when a brand-new student walks in?"',
          scriptedPrompt: 'Read aloud: "Belonging means everyone feels glad to be here without having to hide who they are or what language their family speaks."',
          practiceActivity: 'Class creates a 4-item "Welcome Crew" checklist for a fictional new student joining mid-year.',
          closingReflection: 'Pick one welcoming gesture (smile, wave, show where supplies go) to try this week.',
          familyAtHomePrompt: 'Ask your child: "How do people in our neighborhood or family help guests feel truly welcome?"'
        },
        '6-8': {
          warmUp: 'Prompt: "What is the difference between fitting in (changing yourself) and belonging (being respected as yourself)?"',
          scriptedPrompt: 'Read aloud: "Everyday micro-actions—pronouncing names carefully, making room at a table, sharing notes—build classrooms where everyone can focus on learning."',
          practiceActivity: 'Groups read 3 fictional school scenarios (lunch table, group lab, hallway club sign-up) and identify one low-pressure inclusive move.',
          closingReflection: 'Private card: jot down one small welcoming habit that makes advisory feel steady.',
          familyAtHomePrompt: 'Talk together: "What makes a group, team, or neighborhood space feel welcoming to newcomers?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How can unspoken norms or insider jargon accidentally exclude new students or multilingual peers?"',
          scriptedPrompt: 'Read aloud: "Inclusive communities actively check whose voices are missing and design clear, welcoming entry points for participation."',
          practiceActivity: 'Students audit a fictional club flyer and first-meeting agenda to remove barriers and add multilingual/accessible welcome steps.',
          closingReflection: 'Private note: name one way a student leader can widen belonging in a team or class.',
          familyAtHomePrompt: 'Discuss: "What traditions or hospitality practices in our family help people feel like they belong?"'
        }
      }
    },
    {
      week: 15, competencyId: 'social-awareness', theme: 'Universal Access & Inclusion',
      linkedToolId: 'disabilityVoices', linkedToolName: 'Accessibility & Inclusion', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Designing Spaces That Work for Everyone',
      familyTopic: 'understanding how curb cuts, captions, and learning supports benefit everyone',
      bands: {
        'K-5': {
          warmUp: 'Ask: "Who uses a sidewalk ramp besides someone in a wheelchair? (Strollers, bikes, rolling backpacks, delivery carts.)"',
          scriptedPrompt: 'Read aloud: "Fair does not mean everyone gets the exact same thing—fair means everyone gets what helps them learn and participate."',
          practiceActivity: 'Class matches 4 everyday access tools (captions, large print, audio books, ramps) to all the different people they help.',
          closingReflection: 'Share one tool that helps people learn in different ways, or pass.',
          familyAtHomePrompt: 'Spot one helpful access feature in your neighborhood (like sidewalk ramps, crosswalk chimes, or TV captions) and talk about how it helps many people.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why do millions of people without hearing loss turn on closed captions when watching videos?"',
          scriptedPrompt: 'Read aloud: "Universal Design recognizes that barriers live in poorly designed environments—not in people. Adding options like audio, visual outlines, and flexible timing lifts everyone."',
          practiceActivity: 'Pairs redesign a fictional school assembly or field trip plan using 4 Universal Design features so every classmate can participate fully.',
          closingReflection: 'Private note: circle one UDL learning support (captions, read-aloud, graphic organizer, checklist) that helps you most.',
          familyAtHomePrompt: 'Ask: "What tools or habits—like lists, reminders, or captions—make everyday tasks smoother for our family?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How does shifting from fixing individuals to removing environmental barriers change workplace and school design?"',
          scriptedPrompt: 'Read aloud: "Accessibility is a core design standard in engineering, civic life, and education. Listening directly to disabled voices leads to smarter solutions for all."',
          practiceActivity: 'Small groups evaluate a fictional community website or event space and propose 4 concrete accessibility upgrades.',
          closingReflection: 'Private reflection: note one accessibility practice you can carry into group presentations (high contrast, clear fonts, verbalizing visuals).',
          familyAtHomePrompt: 'Discuss together: "Where have we seen thoughtful accessible design make a public place easier for everyone to enjoy?"'
        }
      }
    },
    {
      week: 16, competencyId: 'social-awareness', theme: 'Culture, Language & Identity Respect',
      linkedToolId: 'identitySupport', linkedToolName: 'Respecting Identity & Heritage', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Honoring Names, Languages & Stories',
      familyTopic: 'showing pride in family heritage and respecting every classmate’s name and background',
      bands: {
        'K-5': {
          warmUp: 'Ask: "How does it feel when someone takes time to say your name carefully and accurately?"',
          scriptedPrompt: 'Read aloud: "Every family carries rich stories, languages, foods, and traditions. Learning to pronounce names accurately and listen with respect honors each person."',
          practiceActivity: 'Students decorate a fictional "Welcome Sign" greeting card using multiple classroom languages (hello, hola, bonjour, salam, jumbo) and practice respectful curiosity.',
          closingReflection: 'Share a greeting word in any language you know or give a silent wave.',
          familyAtHomePrompt: 'Share the story behind a family name, favorite dish, or greeting from your family’s heritage.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why is assuming one person speaks for an entire culture or group unhelpful?"',
          scriptedPrompt: 'Read aloud: "Respecting identity means recognizing that every person is multifaceted—never reducing anyone to a stereotype or forcing them to explain their background on demand."',
          practiceActivity: 'Pairs compare respectful curiosity questions versus stereotyping assumptions across 4 fictional hallway scenarios.',
          closingReflection: 'Private note: write one norm that helps our advisory respect every background.',
          familyAtHomePrompt: 'Ask together: "What is one family tradition or multilingual skill we are proud of?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How does multilingualism and diverse lived experience strengthen collaborative problem-solving in a city or workplace?"',
          scriptedPrompt: 'Read aloud: "Cultural humility is a lifelong habit: staying curious, checking assumptions, learning accurately, and honoring self-identification without putting classmates on the spot."',
          practiceActivity: 'Students draft 3 inclusive dialogue norms for a fictional civic forum bringing together multilingual neighbors.',
          closingReflection: 'Private 1-minute reflection: note one strength your own background or community gives you.',
          familyAtHomePrompt: 'Talk about an elder, neighbor, or community story that shaped how your family views respect and resilience.'
        }
      }
    },
    {
      week: 17, competencyId: 'social-awareness', theme: 'Noticing Helpers & Community Care',
      linkedToolId: 'careConstellations', linkedToolName: 'Circles of Care', linkedPacketStarterId: 'sel_first_then_routine',
      title: 'Recognizing Everyday Helpers & Gratitude',
      familyTopic: 'noticing the many adults and peers who keep school and home running smoothly',
      bands: {
        'K-5': {
          warmUp: 'Ask: "How many people helped get lunch onto our cafeteria trays or keep our school clean and warm today?"',
          scriptedPrompt: 'Read aloud: "Community care works like a web—bus drivers, custodians, cooks, crossing guards, teachers, and classmates all help each other every day."',
          practiceActivity: 'Class writes or draws a collective thank-you note to one school support team (custodial, kitchen, bus, library, or office staff).',
          closingReflection: 'Name one helper role at school you appreciate, or pass.',
          familyAtHomePrompt: 'Pick one helper in your neighborhood or school and brainstorm a simple thank-you gesture together.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why do specific thank-yous ("Thanks for explaining step 3 patiently") land differently than generic thanks?"',
          scriptedPrompt: 'Read aloud: "Gratitude and mutual care are not scores to keep—they are ways we notice interdependence and ask about capacity before offering or asking for help."',
          practiceActivity: 'Students draft a specific 2-sentence appreciation message to a fictional mentor, coach, or peer who helped out.',
          closingReflection: 'Private note: think of one person who made your week smoother.',
          familyAtHomePrompt: 'Go around the table and name one specific helpful thing someone did for you this week.'
        },
        '9-12': {
          warmUp: 'Discuss: "How does checking in on capacity ("Do you have bandwidth right now?") improve mutual support among friends and coworkers?"',
          scriptedPrompt: 'Read aloud: "Sustainable community care balances giving and receiving without burnout. Knowing who to reach out to for academic, practical, or supportive-adult help is vital."',
          practiceActivity: 'Students map a fictional support network by role (academic advisor, peer study partner, counselor, community resource) without listing private personal names.',
          closingReflection: 'Private card: identify one school resource (counselor, library, tutoring, advisor) you know how to reach.',
          familyAtHomePrompt: 'Discuss: "Who are the helpful community resources, neighbors, or extended family members we lean on and support?"'
        }
      }
    },
    {
      week: 18, competencyId: 'social-awareness', theme: 'Stewardship of Shared Spaces',
      linkedToolId: 'landPlace', linkedToolName: 'Land, Place & Stewardship', linkedPacketStarterId: 'sel_first_then_routine',
      title: 'Caring for Shared Classrooms & Neighborhoods',
      familyTopic: 'practicing care for shared spaces, local parks, water, and school supplies',
      bands: {
        'K-5': {
          warmUp: 'Ask: "What happens to our classroom markers and books if everyone puts back just one extra item?"',
          scriptedPrompt: 'Read aloud: "Stewardship means leaving a room, playground, or park even better than we found it so the next group can enjoy it too."',
          practiceActivity: 'Class designs a 3-step "Leave It Ready" closing ritual for shared supplies and tests it in a 2-minute rehearsal.',
          closingReflection: 'Give a quiet thumbs-up for one shared space you help look after.',
          familyAtHomePrompt: 'Talk about a favorite local park, beach, library, or trail and one small way our family helps keep it clean.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why do shared spaces like hallways and cafeterias degrade quickly when everyone assumes someone else will pick up?"',
          scriptedPrompt: 'Read aloud: "Shared spaces reflect collective habits. Small, visible acts of stewardship build pride across a whole school and city."',
          practiceActivity: 'Small groups design a practical 1-week stewardship micro-project for a fictional middle school courtyard or hallway.',
          closingReflection: 'Private card: note one small shared-space habit you can model this week.',
          familyAtHomePrompt: 'Ask: "What is one local place in our city or town that we love and want to protect?"'
        },
        '9-12': {
          warmUp: 'Discuss: "What does it take to turn a shared public resource (park, transit, library) into a thriving community asset?"',
          scriptedPrompt: 'Read aloud: "Civic stewardship connects everyday choices—reducing waste, respecting public spaces, and participating in local planning—to long-term community health."',
          practiceActivity: 'Groups analyze a fictional neighborhood park or waterfront challenge and outline two youth-led stewardship proposals.',
          closingReflection: 'Private reflection: jot down one local environmental or civic issue you feel curious to learn more about.',
          familyAtHomePrompt: 'Discuss a local place in our region that has changed over time and what keeps neighborhoods healthy.'
        }
      }
    },

    // ── WEEKS 19-24: RELATIONSHIP SKILLS ──
    {
      week: 19, competencyId: 'relationship-skills', theme: 'Active Listening',
      linkedToolId: 'social', linkedToolName: 'Conversation Practice', linkedPacketStarterId: 'sel_first_then_routine',
      title: 'Listening to Understand, Not Just Reply',
      familyTopic: 'showing someone you heard them by paraphrasing or asking a follow-up question',
      bands: {
        'K-5': {
          warmUp: 'Model two short skits with a puppet or volunteer: looking away and interrupting versus nodding and repeating one word you heard.',
          scriptedPrompt: 'Read aloud: "Good listening does not require staring—some people listen best while doodling or holding a fidget. Listening shows when we wait our turn and respond to what was shared."',
          practiceActivity: 'In pairs, Partner A shares a favorite animal or hobby for 30 seconds; Partner B says "I heard you like..." and asks one follow-up question, then swap (passing allowed).',
          closingReflection: 'Name one way a listener showed they heard you today.',
          familyAtHomePrompt: 'Try a 2-minute family "echo game" where each person summarizes one thing the last person shared before adding their own story.'
        },
        '6-8': {
          warmUp: 'Prompt: "How can you tell when someone is actually listening versus just waiting for a pause to talk about themselves?"',
          scriptedPrompt: 'Read aloud: "Paraphrasing ("So the tricky part was...") and asking open follow-ups build trust quickly—and recognize that neurodivergent listeners may show focus in different ways."',
          practiceActivity: 'Pairs practice 2-minute listening rounds on a low-stakes topic (favorite meal, movie, or sport) using one paraphrase and one open question.',
          closingReflection: 'Private card: circle which listening move feels most natural—paraphrasing or asking a follow-up.',
          familyAtHomePrompt: 'Ask: "When you have had a rough day, do you usually want someone just to listen or to jump in with advice?"'
        },
        '9-12': {
          warmUp: 'Discuss: "Why is asking Do you want brainstorming or just a listening ear one of the most useful relationship questions?"',
          scriptedPrompt: 'Read aloud: "Reflective listening de-escalates tension in friendships, workplaces, and families by verifying understanding before jumping to solutions."',
          practiceActivity: 'Small groups practice transforming 3 premature "fix-it" responses into validating reflective stems.',
          closingReflection: 'Private note: pick one reflective listening stem to test in a conversation this week.',
          familyAtHomePrompt: 'Practice asking each other this week: "Do you want help troubleshooting this, or do you just want me to listen?"'
        }
      }
    },
    {
      week: 20, competencyId: 'relationship-skills', theme: 'Effective Teamwork',
      linkedToolId: 'teamwork', linkedToolName: 'Teamwork Roles', linkedPacketStarterId: 'sel_task_chunks_routine',
      title: 'Sharing Roles Fairly in Groups',
      familyTopic: 'dividing team tasks clearly so one person does not get stuck doing everything',
      bands: {
        'K-5': {
          warmUp: 'Ask: "What happens if all four kids on a building team try to hold the tape dispenser at the same time?"',
          scriptedPrompt: 'Read aloud: "Clear team jobs—like Materials Helper, Time Checker, Idea Recorder, and Checker—help every kid contribute and feel proud."',
          practiceActivity: 'Groups of 3-4 assign roles for a 5-minute fictional tower-planning card and practice rotating who speaks first.',
          closingReflection: 'Hold up fingers to show which role you enjoyed most (or pass).',
          familyAtHomePrompt: 'Try assigning fun team roles (like Chef, Table Setter, DJ, Clean-Up Captain) for one family meal this week.'
        },
        '6-8': {
          warmUp: 'Prompt: "What are the top two reasons middle school group projects go off the rails—and how do clear roles prevent them?"',
          scriptedPrompt: 'Read aloud: "Strong teams spend 3 minutes upfront agreeing on roles, deadlines, and how to speak up early if someone gets stuck."',
          practiceActivity: 'Small groups draft a 4-line "Team Charter" for a fictional 3-day science presentation, including how quiet members can contribute in writing.',
          closingReflection: 'Private card: write one role you do well and one role you want to practice next.',
          familyAtHomePrompt: 'Talk about a time working as a team—at home, work, or sports—went smoothly because roles were clear.'
        },
        '9-12': {
          warmUp: 'Discuss: "How do real engineering, healthcare, and creative teams handle uneven workloads professionally?"',
          scriptedPrompt: 'Read aloud: "Clear deliverables, visible check-in dates, and direct low-drama communication keep group work equitable without resentment."',
          practiceActivity: 'Groups role-read a fictional project snag (one teammate missed a draft deadline) and script a constructive check-in message.',
          closingReflection: 'Private note: write one check-in question you can use midway through your next group project.',
          familyAtHomePrompt: 'Share how teamwork and dividing responsibilities work in a job or community group you have been part of.'
        }
      }
    },
    {
      week: 21, competencyId: 'relationship-skills', theme: 'Low-Stakes Conflict Repair',
      linkedToolId: 'conflict', linkedToolName: 'Conflict Practice', linkedPacketStarterId: 'sel_calm_reset_cards',
      title: 'Solving Everyday Disagreements Calmly',
      familyTopic: 'using neutral descriptions and two-way compromises for everyday mix-ups (and getting adults for unsafe behavior)',
      bands: {
        'K-5': {
          warmUp: 'Fictional story: two kids reach for the same green marker at the exact same second. Ask: "What are two calm ways to solve this?"',
          scriptedPrompt: 'Read aloud: "Everyday disagreements happen when two people want different things. We use calm voices, describe the problem without name-calling, and try a fair trade. And if anyone feels unsafe or bullied, we get a supportive adult right away."',
          practiceActivity: 'Class practices the 3-part Peace Path (1. State need calmly, 2. Listen, 3. Pick a trade/turn) on 3 fictional classroom mix-ups.',
          closingReflection: 'Name one fair trade idea (take turns, timer, share) or pass.',
          familyAtHomePrompt: 'Practice a calm "I need... / Could we try..." phrase during a small sibling or family game disagreement.'
        },
        '6-8': {
          warmUp: 'Compare two openers: "You ALWAYS hog the lab gear" versus "I have not had a turn with the microscope yet—can we split the last 10 minutes?"',
          scriptedPrompt: 'Read aloud: "Neutral descriptions focus on the observable problem rather than attacking character. Note the boundary: peer negotiation is for everyday mix-ups—bullying, threats, or coercion always call for adult support."',
          practiceActivity: 'Pairs rewrite 3 blaming fictional statements into neutral observation + concrete proposal statements.',
          closingReflection: 'Private card: circle one phrase that lowers defensiveness during a disagreement.',
          familyAtHomePrompt: 'Talk together: "What helps our family cool down and repair after an everyday disagreement?"'
        },
        '9-12': {
          warmUp: 'Discuss: "Why does focusing on shared interests instead of rigid positions unlock compromise?"',
          scriptedPrompt: 'Read aloud: "Constructive conflict repair separates the person from the problem, clarifies both sides’ core needs, and checks whether an agreement actually holds for both parties."',
          practiceActivity: 'Small groups mediate a fictional club-space scheduling conflict using interest-based questions and draft a fair trial agreement.',
          closingReflection: 'Private reflection: note one de-escalation question worth remembering.',
          familyAtHomePrompt: 'Discuss how negotiating schedules or shared spaces works fairly in families and workplaces.'
        }
      }
    },
    {
      week: 22, competencyId: 'relationship-skills', theme: 'Clear Assertive Requests',
      linkedToolId: 'dearMan', linkedToolName: 'Clear Requests (DEAR MAN)', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Asking Clearly While Staying Respectful',
      familyTopic: 'practicing polite, direct ways to ask for help, space, or a fair adjustment',
      bands: {
        'K-5': {
          warmUp: 'Compare a whisper nobody hears, shouting, and a steady clear voice asking "May I have a turn when the timer beeps?"',
          scriptedPrompt: 'Read aloud: "Asking clearly means naming what happened and what would help, using words, gestures, or a communication card, while keeping respect for yourself and others."',
          practiceActivity: 'Students practice 3 fictional classroom requests (borrowing a pencil, asking to repeat directions, asking for quieter partner voice).',
          closingReflection: 'Try saying or pointing to one clear request starter ("Could you please...").',
          familyAtHomePrompt: 'Invite your child to practice one clear, respectful request at home or at a store/library this week.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why do people sometimes swing between staying totally silent (passive) and snapping later (aggressive)?"',
          scriptedPrompt: 'Read aloud: "Assertive communication sits in the calm middle: Describe the fact, Express the impact briefly, Ask specifically, and stay open to negotiation."',
          practiceActivity: 'Pairs script 3 short fictional requests (asking a teacher for a worked example, asking a friend to pause teasing, asking for quiet study time).',
          closingReflection: 'Private card: write one 1-sentence request template you could use in class.',
          familyAtHomePrompt: 'Practice turning a hint ("It is really loud in here") into a clear, kind request ("Could we turn the volume down for 20 minutes?").'
        },
        '9-12': {
          warmUp: 'Discuss: "How does a clear 3-sentence email or conversation save time with teachers, coaches, or supervisors?"',
          scriptedPrompt: 'Read aloud: "Structured assertive requests—context, specific ask, proposed next step—communicate maturity while respecting the other person’s boundaries too."',
          practiceActivity: 'Students draft a short fictional email asking for a deadline check-in, schedule adjustment, or recommendation letter.',
          closingReflection: 'Private note: review one upcoming ask you want to make clearly and respectfully.',
          familyAtHomePrompt: 'Share an example of a time making a clear, polite request opened a helpful door.'
        }
      }
    },
    {
      week: 23, competencyId: 'relationship-skills', theme: 'Inclusive Group Protocols',
      linkedToolId: 'crewProtocols', linkedToolName: 'Advisory & Crew Protocols', linkedPacketStarterId: 'sel_first_then_routine',
      title: 'Running Conversations Where Every Voice Fits',
      familyTopic: 'using simple turn-taking norms and the right to pass so quiet and talkative people both feel heard',
      bands: {
        'K-5': {
          warmUp: 'Ask: "How does a talking piece or raised-thumb circle help quieter friends get a turn without getting talked over?"',
          scriptedPrompt: 'Read aloud: "Great circles give everyone a turn and always allow a polite pass so nobody feels put on the spot."',
          practiceActivity: 'Run a 5-minute low-stakes appreciation round ("One thing I like about autumn/spring/recess is...") modeling listening and passing with zero pressure.',
          closingReflection: 'Show thumbs-up if everyone got space to participate or pass comfortably.',
          familyAtHomePrompt: 'Try a 3-minute "rose and bud" (one highlight and one thing to look forward to) round at dinner with passing allowed.'
        },
        '6-8': {
          warmUp: 'Prompt: "What happens in a discussion when two people speak 80% of the time—and how does a simple protocol balance the room?"',
          scriptedPrompt: 'Read aloud: "Group protocols like Step Up / Step Back, silent write-first time, and optional pass make discussions smarter by bringing in quieter thinkers."',
          practiceActivity: 'Small groups test a "1-minute silent jot, then 30-second round" on a light question (best school lunch upgrade) and debrief how it felt.',
          closingReflection: 'Private note: check which discussion mode helps you share best (write first, pairs, or whole group).',
          familyAtHomePrompt: 'Ask: "How do we make sure quieter voices in our family get room to share ideas when making weekend plans?"'
        },
        '9-12': {
          warmUp: 'Discuss: "What facilitation habits make a meeting or seminar productive rather than awkward or dominated?"',
          scriptedPrompt: 'Read aloud: "Strong facilitators build structure—clear purpose, wait time, multiple ways to contribute, and timekeeping—so every participant’s perspective improves the outcome."',
          practiceActivity: 'Students co-design a 10-minute advisory discussion agenda with built-in wait time and written/spoken options.',
          closingReflection: 'Private reflection: pick one facilitation move (summarizing, inviting a quiet peer, keeping time) you can try.',
          familyAtHomePrompt: 'Talk about what makes family meetings or planning conversations feel fair and heard by everyone.'
        }
      }
    },
    {
      week: 24, competencyId: 'relationship-skills', theme: 'Healthy Boundaries & Consent',
      linkedToolId: 'healthyRelationships', linkedToolName: 'Healthy Relationships & Boundaries', linkedPacketStarterId: 'sel_calm_reset_cards',
      title: 'Respecting Boundaries & Digital Space',
      familyTopic: 'respecting personal boundaries, asking before posting photos, and recognizing healthy friendships',
      bands: {
        'K-5': {
          warmUp: 'Ask: "Should we ask before borrowing a friend’s drawing or giving a big hug?"',
          scriptedPrompt: 'Read aloud: "A boundary is an invisible bubble that says what feels comfortable. Healthy friends ask first and respect a polite no without pouting or pushing."',
          practiceActivity: 'Class sorts 6 fictional friendship moments into "Respects Boundaries" (asking before borrowing, accepting "I want quiet right now") versus "Try Again".',
          closingReflection: 'Practice a friendly way to respond when someone says no ("Okay, maybe later").',
          familyAtHomePrompt: 'Practice respecting everyday boundaries at home—like knocking before entering a room or asking before borrowing something.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why should friends ask before taking or posting a photo or forwarding a private screenshot?"',
          scriptedPrompt: 'Read aloud: "Healthy friendships include trust, mutual respect, space for other friends, and honoring boundaries both in person and online. Control, pressure, or humiliation are red flags—reach out to a supportive adult."',
          practiceActivity: 'Pairs examine 4 fictional digital/friendship scenarios and identify green flags, boundary lines, and supportive responses.',
          closingReflection: 'Private card: write one green flag you value in healthy friendships.',
          familyAtHomePrompt: 'Talk together about family photo-sharing and privacy norms ("Let us always check before posting pictures of each other").'
        },
        '9-12': {
          warmUp: 'Discuss: "What distinguishes healthy accountability in a close friendship or relationship from controlling behavior?"',
          scriptedPrompt: 'Read aloud: "Healthy relationships—friends, teammates, coworkers, or partners—protect autonomy, honest communication, consent, and freedom from coercion. If pressure or harm occurs, supportive adults and local resources help."',
          practiceActivity: 'Small groups compare green-flag versus warning-sign patterns in fictional teen scenarios and map where to seek confidential adult support.',
          closingReflection: 'Private reflection: name two non-negotiable green flags in healthy friendships or teams.',
          familyAtHomePrompt: 'Discuss: "What qualities make a friendship or partnership genuinely supportive and respectful over time?"'
        }
      }
    },

    // ── WEEKS 25-30: RESPONSIBLE DECISION-MAKING ──
    {
      week: 25, competencyId: 'responsible-decision-making', theme: 'Pause-Think-Choose',
      linkedToolId: 'decisions', linkedToolName: 'Decision Navigator', linkedPacketStarterId: 'sel_task_chunks_routine',
      title: 'Pausing Before Big or Impulse Choices',
      familyTopic: 'using a quick Pause-Options-Consequences check before acting on impulse',
      bands: {
        'K-5': {
          warmUp: 'Play 30 seconds of red-light / green-light thinking: "A character sees a neat shiny button labeled DO NOT PRESS. What should they do first?"',
          scriptedPrompt: 'Read aloud: "Our brains have a fast reaction button and a thoughtful planner button. Pausing for 3 seconds lets us check two options before choosing."',
          practiceActivity: 'Class walks through 3 fictional school choices using Stop -> Think of 2 Choices -> Check Who It Affects.',
          closingReflection: 'Show a quiet pause hand signal we can use before deciding.',
          familyAtHomePrompt: 'Ask: "Can you tell me about a smart pause-and-think choice you made today?"'
        },
        '6-8': {
          warmUp: 'Prompt: "Why do decisions made in front of a laughing crowd often look different 10 minutes later?"',
          scriptedPrompt: 'Read aloud: "Peer pressure speeds up decisions. Buying even 10 seconds ("Let me think" or "I am sitting this one out") puts your planner brain back in charge."',
          practiceActivity: 'Small groups brainstorm 4 realistic, face-saving exit lines for fictional peer-pressure moments (skipping class, risky dare, mean group chat).',
          closingReflection: 'Private card: circle one natural exit line that fits your own voice.',
          familyAtHomePrompt: 'Create a simple family "bail-out code word" your child can text or use anytime they want a low-drama pickup from an uncomfortable situation.'
        },
        '9-12': {
          warmUp: 'Discuss: "How does the 10-10-10 rule (how will this look in 10 minutes, 10 weeks, and 10 months?) clarify tough choices?"',
          scriptedPrompt: 'Read aloud: "High-stakes decisions rarely need snap answers. Checking short-term relief against long-term goals and community impact prevents avoidable regret."',
          practiceActivity: 'Students apply the 10-10-10 lens to 3 fictional dilemmas (academic shortcut temptation, driving/ride choices, digital posting).',
          closingReflection: 'Private note: write one question you want to ask yourself before major decisions.',
          familyAtHomePrompt: 'Share a decision you took extra time on and how pausing changed the outcome.'
        }
      }
    },
    {
      week: 26, competencyId: 'responsible-decision-making', theme: 'Weighing Trade-Offs',
      linkedToolId: 'costBenefit', linkedToolName: 'Options & Trade-Offs', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Comparing Short-Term & Long-Term Trade-Offs',
      familyTopic: 'weighing pros, cons, and missing information before committing to a plan',
      bands: {
        'K-5': {
          warmUp: 'Fictional choice: spend your whole sticker allowance today or save half for a bigger book next week. What are the trade-offs?',
          scriptedPrompt: 'Read aloud: "Every choice has a now part and a later part. Thinking about both helps us pick plans we feel glad about tomorrow."',
          practiceActivity: 'Class builds a 2-column Now vs. Later chart for two fictional weekend choices (finishing reading early vs. rushing Sunday night).',
          closingReflection: 'Share one "later benefit" you spotted in our chart, or pass.',
          familyAtHomePrompt: 'Involve your child in one small everyday trade-off this week (such as picking a family meal or weekend activity).'
        },
        '6-8': {
          warmUp: 'Prompt: "Why is counting more pros than cons not always enough if one single con is really huge?"',
          scriptedPrompt: 'Read aloud: "Thoughtful trade-off analysis weighs impact and uncertainty, not just list length—and asks what missing information could clarify the choice."',
          practiceActivity: 'Pairs fill a short/long-term matrix for a fictional 7th grader choosing between joining two overlapping after-school clubs.',
          closingReflection: 'Private note: name one fact you would want to check before making a schedule commitment.',
          familyAtHomePrompt: 'Talk through a real household trade-off (time, budget, or weekend plans) out loud so your student hears how adults weigh options.'
        },
        '9-12': {
          warmUp: 'Discuss: "What is opportunity cost—what you say no to whenever you say yes to a commitment?"',
          scriptedPrompt: 'Read aloud: "Evaluating trade-offs across time, energy, finances, and wellbeing prevents over-committing and surfaces creative third options."',
          practiceActivity: 'Groups weigh 3 realistic post-high-school or course-selection scenarios and identify hidden opportunity costs plus one creative compromise.',
          closingReflection: 'Private reflection: note one upcoming decision where writing out a quick trade-off grid would help.',
          familyAtHomePrompt: 'Discuss how our family weighs big commitments like work hours, classes, and rest.'
        }
      }
    },
    {
      week: 27, competencyId: 'responsible-decision-making', theme: 'Integrity & Values in Action',
      linkedToolId: 'valuesCommittedAction', linkedToolName: 'Values & Committed Action', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Doing What Is Fair When It Is Hard',
      familyTopic: 'choosing honest, fair actions and standing by classmates respectfully',
      bands: {
        'K-5': {
          warmUp: 'Story prompt: "A fictional kid accidentally knocks over a block tower when nobody sees. What is the honest repair move?"',
          scriptedPrompt: 'Read aloud: "Integrity means matching our actions to our values even when nobody is looking—and repairing a mistake honestly builds trust."',
          practiceActivity: 'Class role-reads 3 honest-repair moments (returning a found item, admitting a spill, inviting someone left out).',
          closingReflection: 'Give a quiet thumbs-up for one honest repair move we practiced.',
          familyAtHomePrompt: 'Notice and praise a moment of honesty or owning up to a small mistake at home this week.'
        },
        '6-8': {
          warmUp: 'Prompt: "What makes speaking up as an upstander easier—acting alone dramatically, or using small practical moves like checking on the targeted peer?"',
          scriptedPrompt: 'Read aloud: "Integrity rarely requires grand speeches. Quiet practical actions—not forwarding rumors, sitting beside someone left out, or alerting a supportive adult—protect community trust."',
          practiceActivity: 'Small groups match 4 fictional bystander scenarios to 4 realistic upstander moves (Direct, Distract, Delegate to adult, Check in later).',
          closingReflection: 'Private card: circle which of the 4 moves feels most doable for you.',
          familyAtHomePrompt: 'Ask: "What are calm, realistic ways to stand up for fairness without escalating a situation?"'
        },
        '9-12': {
          warmUp: 'Discuss: "Why does academic honesty—crediting sources and doing your own thinking—matter even when shortcuts are easy?"',
          scriptedPrompt: 'Read aloud: "Ethical habits compound over years. Choosing honest work, fair attribution, and accountable repair builds a reputation you can actually stand on."',
          practiceActivity: 'Groups analyze 3 fictional ethics cases (AI shortcut temptation, workplace mistake, club budget transparency) and script an integrity-first action.',
          closingReflection: 'Private note: identify one everyday standard of integrity you want to keep consistent.',
          familyAtHomePrompt: 'Talk about a time doing the fair or honest thing took extra effort and why it mattered in the long run.'
        }
      }
    },
    {
      week: 28, competencyId: 'responsible-decision-making', theme: 'Self-Advocacy for Learning',
      linkedToolId: 'selfAdvocacy', linkedToolName: 'Self-Advocacy Studio', linkedPacketStarterId: 'sel_udl_goal_check',
      title: 'Speaking Up for Learning Supports',
      familyTopic: 'naming what helps a learner succeed (like examples, extra quiet, or instructions read aloud) and asking early',
      bands: {
        'K-5': {
          warmUp: 'Ask: "If a puzzle instruction sounds confusing, is it smarter to sit silently or raise a hand/show a help card?"',
          scriptedPrompt: 'Read aloud: "Asking for what helps you learn is smart, not a weakness. Teachers want to know what makes directions clearer."',
          practiceActivity: 'Students practice 3 quick learning-advocacy phrases ("Could you show one example?", "Could I read this with a partner?", "Could I move to a quieter spot?").',
          closingReflection: 'Choose one classroom help phrase you feel comfortable using or pointing to.',
          familyAtHomePrompt: 'Ask your child: "What helps you understand a tricky lesson best—seeing an example, hearing it out loud, or drawing it?"'
        },
        '6-8': {
          warmUp: 'Prompt: "Why is asking for clarification on Tuesday so much less stressful than waiting until Friday morning?"',
          scriptedPrompt: 'Read aloud: "Self-advocacy means naming the exact snag, stating one support that helps, and checking in with the right person—while remembering that access is a shared responsibility."',
          practiceActivity: 'Pairs transform 3 vague help requests ("I do not get math") into specific advocacy scripts ("Step 2 of the fraction model confused me; could we check one example?").',
          closingReflection: 'Private card: write one specific learning support that helps you do your best work.',
          familyAtHomePrompt: 'Help your student rehearse a 2-sentence question they could ask a teacher or counselor when stuck.'
        },
        '9-12': {
          warmUp: 'Discuss: "How does self-advocacy shift when moving from high school into college, apprenticeships, or jobs?"',
          scriptedPrompt: 'Read aloud: "In adulthood, accommodations, mentorship, and schedule adjustments start with clear self-advocacy. Knowing your learning profile and articulating needs is a superpower."',
          practiceActivity: 'Students craft a short fictional 1-paragraph learning-profile introduction a student could share with a new instructor or supervisor.',
          closingReflection: 'Private note: list two learning tools or strategies you plan to keep using after this semester.',
          familyAtHomePrompt: 'Talk together about how adults advocate respectfully for clear expectations or tools in the workplace.'
        }
      }
    },
    {
      week: 29, competencyId: 'responsible-decision-making', theme: 'Curiosity About Futures & Pathways',
      linkedToolId: 'careerCompass', linkedToolName: 'Future & Pathway Explorer', linkedPacketStarterId: 'sel_task_chunks_routine',
      title: 'Exploring Interests, Skills & Future Paths',
      familyTopic: 'connecting everyday curiosities to real-world community roles and lifelong learning',
      bands: {
        'K-5': {
          warmUp: 'Ask: "What are five completely different jobs that happen right here in our city—from harbor boats and hospitals to bakeries and robotics?"',
          scriptedPrompt: 'Read aloud: "Kids do not have to pick one grown-up job today. Exploring curiosities—building, caring, cooking, coding, storytelling—keeps lots of doors open."',
          practiceActivity: 'Class pairs 5 everyday interests (animals, drawing, numbers, music, nature) with 2 surprising community careers each.',
          closingReflection: 'Name one job or hobby you would love to ask questions about someday (or pass).',
          familyAtHomePrompt: 'Tell your child about two different jobs or skills you have learned in your life and what surprised you about them.'
        },
        '6-8': {
          warmUp: 'Prompt: "Why do most adults learn skills across several roles rather than following one straight line from 7th grade?"',
          scriptedPrompt: 'Read aloud: "Exploring pathways means testing curiosities, asking informational questions, and building transferable skills—communication, numeracy, teamwork, and persistence."',
          practiceActivity: 'Pairs pick two fictional interest areas and write 3 interview questions they would ask someone working in that field.',
          closingReflection: 'Private card: jot down one topic, trade, or club you would like to explore next year.',
          familyAtHomePrompt: 'Ask together: "Who in our neighborhood or extended family has an interesting trade or job we could ask about?"'
        },
        '9-12': {
          warmUp: 'Discuss: "How many pathways exist after high school—trades, apprenticeships, community college, 4-year degrees, military, entrepreneurship, arts?"',
          scriptedPrompt: 'Read aloud: "Informed future planning tests assumptions through real conversations, shadowing, dual enrollment, or internships rather than guessing from stereotypes."',
          practiceActivity: 'Students compare two realistic fictional post-secondary pathways (e.g., licensed electrician apprenticeship vs. associate nursing degree) across timeline, cost, skills, and daily work.',
          closingReflection: 'Private note: name one next exploratory step (career fair, counselor chat, resume draft, or job shadow).',
          familyAtHomePrompt: 'Discuss the variety of training, trade, college, and career pathways available right here in our region.'
        }
      }
    },
    {
      week: 30, competencyId: 'responsible-decision-making', theme: 'Resilience, Hope & Year-End Celebration',
      linkedToolId: 'sourcesOfStrength', linkedToolName: 'Sources of Strength & Hope', linkedPacketStarterId: 'sel_daily_toolkit_mix',
      title: 'Celebrating Growth & Carrying Strengths Forward',
      familyTopic: 'celebrating growth over the school year and naming the people and habits that keep us grounded',
      bands: {
        'K-5': {
          warmUp: 'Ask: "What is one thing that felt tricky back in September that feels much easier now?"',
          scriptedPrompt: 'Read aloud: "All year we practiced noticing feelings, calming our bodies, listening to friends, and making fair choices. Every tool stays in your backpack for next year too."',
          practiceActivity: 'Students draw or write a 3-item "My Growth Backpack" card (1 skill I grew, 1 favorite reset tool, 1 thing I look forward to).',
          closingReflection: 'Celebrate together with a quiet clap or finger-snaps for a full year of learning.',
          familyAtHomePrompt: 'Celebrate one way your child grew in kindness, patience, or independence this school year.'
        },
        '6-8': {
          warmUp: 'Prompt: "If you could send a 2-sentence tip card back to an incoming student starting this grade next fall, what would you tell them?"',
          scriptedPrompt: 'Read aloud: "Resilience grows from multiple anchors—reliable mentors, healthy routines, generous friends, curiosity, and humor. Naming your anchors strengthens them."',
          practiceActivity: 'Students write an anonymous, encouraging 2-sentence "Advice for Next Year’s Crew" card (completely optional to share on a welcome board).',
          closingReflection: 'Private reflection: list 3 anchors (activities, routines, or roles) you are carrying into summer.',
          familyAtHomePrompt: 'Ask together: "What was one proud growth moment from this school year, and what healthy routine do we want to keep over the summer?"'
        },
        '9-12': {
          warmUp: 'Discuss: "What habits from this year do you want to keep—and what unhelpful patterns are you ready to leave behind?"',
          scriptedPrompt: 'Read aloud: "Closing a year with intentional reflection consolidates what you learned about managing stress, collaborating well, and navigating transitions with support."',
          practiceActivity: 'Students draft a private "Letter to Next Semester’s Self" highlighting 3 workable routines and 2 support contacts to remember (kept strictly by student).',
          closingReflection: 'Optional 1-word checkout celebrating one shared moment of community from advisory this year.',
          familyAtHomePrompt: 'Celebrate a milestone from this year together and talk about one hope or goal for the season ahead.'
        }
      }
    }
  ];

  // 12 Multilingual Family Connection Letter Packs tailored to Portland Public Schools & Maine districts
  var FAMILY_LANGUAGES = [
    {
      code: 'en', name: 'English', nativeName: 'English', dir: 'ltr',
      banner: 'Weekly Family Connection Letter',
      weekLabel: 'Week',
      competencyLabel: 'Focus Area',
      greeting: 'Dear Families and Caregivers,',
      introPrefix: 'This week in our short classroom advisory routine, students are practicing',
      promptHeading: 'At-Home Conversation Prompt',
      tipHeading: 'Easy Family Practice Tip',
      tipBody: 'There is no homework to turn in. Pick a relaxed moment—walking, cooking, or driving—and keep conversation light. Anyone in the family may listen or pass.',
      privacyHeading: 'Student Privacy & Non-Scored Practice',
      privacyBody: 'Classroom advisory routines are ungraded, non-clinical skill practice. Students use fictional scenarios and keep any personal notes strictly private on their own page unless they choose to share.',
      closing: 'Thank you for partnering with our school community.',
      competencies: {
        'self-awareness': 'Self-Awareness (noticing feelings, strengths, and readiness)',
        'self-management': 'Self-Management (calm resets, breaking tasks into steps, and rest)',
        'social-awareness': 'Social Awareness (perspective-taking, belonging, and inclusion)',
        'relationship-skills': 'Relationship Skills (listening, teamwork, and respectful boundaries)',
        'responsible-decision-making': 'Responsible Decision-Making (pausing, weighing trade-offs, and speaking up)'
      }
    },
    {
      code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr',
      banner: 'Carta Semanal de Conexión Familiar',
      weekLabel: 'Semana',
      competencyLabel: 'Área de Enfoque',
      greeting: 'Estimadas familias y cuidadores:',
      introPrefix: 'Esta semana, en nuestra breve rutina de orientación en clase, los estudiantes están practicando',
      promptHeading: 'Idea para Conversar en Casa',
      tipHeading: 'Consejo Sencillo para la Familia',
      tipBody: 'No hay tarea que entregar. Elijan un momento tranquilo —al caminar, cocinar o viajar— y mantengan la charla relajada. Cualquier persona de la familia puede escuchar o pasar su turno.',
      privacyHeading: 'Privacidad del Estudiante y Práctica Sin Calificación',
      privacyBody: 'Estas rutinas son práctica educativa sin calificación y no son evaluaciones clínicas. Los estudiantes usan ejemplos ficticios y mantienen sus notas personales en privado a menos que decidan compartirlas.',
      closing: 'Gracias por colaborar con nuestra comunidad escolar.',
      competencies: {
        'self-awareness': 'Autoconciencia (reconocer emociones, fortalezas y preparación)',
        'self-management': 'Autogestión (estrategias de calma, dividir tareas y descansar)',
        'social-awareness': 'Conciencia Social (ponerse en el lugar de otros, pertenencia e inclusión)',
        'relationship-skills': 'Habilidades de Relación (escuchar, trabajar en equipo y respetar límites)',
        'responsible-decision-making': 'Toma de Decisiones Responsable (hacer una pausa, evaluar opciones y pedir apoyo)'
      }
    },
    {
      code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr',
      banner: 'Lettre Hebdomadaire de Lien Familial',
      weekLabel: 'Semaine',
      competencyLabel: 'Domaine',
      greeting: 'Chères familles et personnes responsables,',
      introPrefix: 'Cette semaine, lors de notre courte routine de classe, les élèves exercent',
      promptHeading: 'Question pour Discuter à la Maison',
      tipHeading: 'Astuce Simple en Famille',
      tipBody: 'Il n’y a aucun devoir à rendre. Choisissez un moment détendu — en marchant, en cuisinant ou en voiture — et gardez l’échange léger. Chacun peut écouter ou passer son tour.',
      privacyHeading: 'Confidentialité des Élèves et Pratique Non Notée',
      privacyBody: 'Ces routines de classe ne sont ni notées ni cliniques. Les élèves travaillent sur des situations fictives et gardent leurs notes personnelles privées, sauf s’ils choisissent de les partager.',
      closing: 'Merci pour votre partenariat avec notre communauté scolaire.',
      competencies: {
        'self-awareness': 'Conscience de soi (repérer ses émotions, ses forces et son niveau d’énergie)',
        'self-management': 'Gestion de soi (pauses calmes, découper les tâches et repos)',
        'social-awareness': 'Conscience sociale (comprendre d’autres points de vue, accueil et inclusion)',
        'relationship-skills': 'Compétences relationnelles (écoute active, travail d’équipe et respect des limites)',
        'responsible-decision-making': 'Prise de décision responsable (faire une pause, peser les choix et demander de l’aide)'
      }
    },
    {
      code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr',
      banner: 'Carta Semanal de Conexão com a Família',
      weekLabel: 'Semana',
      competencyLabel: 'Área de Foco',
      greeting: 'Prezadas famílias e responsáveis,',
      introPrefix: 'Nesta semana, em nossa breve rotina de orientação em sala de aula, os estudantes estão praticando',
      promptHeading: 'Sugestão de Conversa em Casa',
      tipHeading: 'Dica Simples para a Família',
      tipBody: 'Não há tarefa para entregar. Escolha um momento tranquilo — caminhando, cozinhando ou no trajeto — e mantenha a conversa leve. Qualquer pessoa da família pode apenas ouvir ou passar a vez.',
      privacyHeading: 'Privacidade do Estudante e Prática Sem Nota',
      privacyBody: 'Estas rotinas são práticas educativas sem nota e não são avaliações clínicas. Os estudantes usam exemplos fictícios e mantêm suas anotações pessoais em sigilo, a menos que escolham compartilhar.',
      closing: 'Obrigado por caminhar junto com a nossa comunidade escolar.',
      competencies: {
        'self-awareness': 'Autoconhecimento (perceber sentimentos, pontos fortes e nível de energia)',
        'self-management': 'Autogestão (pausas calmas, dividir tarefas em etapas e descanso)',
        'social-awareness': 'Consciência Social (entender outras perspectivas, pertencimento e inclusão)',
        'relationship-skills': 'Habilidades de Relacionamento (escuta, trabalho em equipe e limites saudáveis)',
        'responsible-decision-making': 'Tomada de Decisão Responsável (fazer pausas, avaliar opções e pedir apoio)'
      }
    },
    {
      code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl',
      banner: 'رسالة التواصل الأسري الأسبوعية',
      weekLabel: 'الأسبوع',
      competencyLabel: 'مجال التركيز',
      greeting: 'أولياء الأمور والأسر الكرام،',
      introPrefix: 'في هذا الأسبوع، خلال نشاطنا الصفي القصير، يتدرب الطلاب على',
      promptHeading: 'سؤال للحوار في المنزل',
      tipHeading: 'نصيحة أسرية بسيطة',
      tipBody: 'لا يوجد واجب منزلي لتسليمه. اختاروا وقتاً هادئاً مثل المشي أو تحضير الطعام واجعلوا الحديث مريحاً. يمكن لأي فرد من الأسرة الاكتفاء بالاستماع أو تخطي الدور.',
      privacyHeading: 'خصوصية الطالب والتدريب غير المقيم بالدرجات',
      privacyBody: 'هذه الأنشطة الصفية تدريبية غير مقيمة بالدرجات وليست تشخيصاً طبياً. يستخدم الطلاب أمثلة خيالية وتبقى ملاحظاتهم الشخصية خاصة بهم ما لم يختاروا مشاركتها.',
      closing: 'شكراً لشراكتكم المستمرة مع مجتمعنا المدرسي.',
      competencies: {
        'self-awareness': 'الوعي بالذات (ملاحظة المشاعر ونقاط القوة ومستوى الاستعداد)',
        'self-management': 'إدارة الذات (استراتيجيات الهدوء وتقسيم المهام والراحة)',
        'social-awareness': 'الوعي الاجتماعي (فهم وجهات النظر والانتماء والشمول)',
        'relationship-skills': 'مهارات العلاقات (الاستماع والعمل الجماعي واحترام الحدود)',
        'responsible-decision-making': 'اتخاذ القرارات المسؤولة (التوقف للتفكير والموازنة وطلب الدعم)'
      }
    },
    {
      code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr',
      banner: 'Warqadda Todobaadlaha ee Xiriirka Qoyska',
      weekLabel: 'Todobaadka',
      competencyLabel: 'Mawduuca',
      greeting: 'Qoysaska iyo Waalidiinta Sharafta leh,',
      introPrefix: 'Todobaadkan, inta lagu jiro kulanka gaaban ee fasalka, ardaydu waxay ku tababaranayaan',
      promptHeading: 'Su’aal Wada-Sheekeysi oo Guriga ah',
      tipHeading: 'Talo Fudud oo Qoyska ah',
      tipBody: 'Ma jiro shaqo-guri la soo celinayo. Dooro waqti deggan — sida socodka ama cunto karinta — oo wada-sheekeysiga ka dhig mid fudud. Qof kasta oo qoyska ka mid ah wuu dhageysan karaa ama wuu dhaafi karaa.',
      privacyHeading: 'Asturnaanta Ardayga iyo Tababar Aan Dhibco Lahayn',
      privacyBody: 'Hawlahan fasalka waa tababar xirfadeed oo aan dhibco lahayn mana aha baaritaan caafimaad. Ardaydu waxay adeegsadaan sheekooyin male-awaal ah, qoraalladooduna waxay ku ekaadaan iyaga ilaa ay iyagu doortaan inay wadaagaan.',
      closing: 'Waad ku mahadsan tihiin wada-shaqeynta bulshada dugsigeenna.',
      competencies: {
        'self-awareness': 'Is-ogaansho (garashada dareenka, awoodaha iyo diyaargarowga)',
        'self-management': 'Is-maamul (degenaansho, u kala qaadidda hawlaha iyo nasasho)',
        'social-awareness': 'Wacyiga Bulshada (fahamka aragtiyaha kale, soo dhaweynta iyo ka mid ahaanshaha)',
        'relationship-skills': 'Xirfadaha Xiriirka (dhageysiga, wadashaqeynta iyo xushmadda xuduudaha)',
        'responsible-decision-making': 'Go’aan Qaadashada Mas’uulka ah (hakad, miisaamidda doorashooyinka iyo weydiinta caawimo)'
      }
    },
    {
      code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr',
      banner: 'Barua ya Kila Wiki ya Ushirikiano wa Familia',
      weekLabel: 'Wiki',
      competencyLabel: 'Eneo la Mafunzo',
      greeting: 'Wapendwa Familia na Walezi,',
      introPrefix: 'Wiki hii katika ratiba yetu fupi ya darasani, wanafunzi wanafanya mazoezi ya',
      promptHeading: 'Swali la Mazungumzo Nyumbani',
      tipHeading: 'Kidokezo Rahisi cha Familia',
      tipBody: 'Hakuna kazi ya nyumbani ya kurudisha shuleni. Chagua wakati tulivu — mnapotembea, kupika, au kusafiri — na uweke mazungumzo mepesi. Yeyote katika familia anaweza kusikiliza tu au kupitisha zamu.',
      privacyHeading: 'Faragha ya Mwanafunzi na Mazoezi Yasiyo na Alama',
      privacyBody: 'Ratiba hizi za darasani hazina alama za mtihani na si tathmini za kitabibu. Wanafunzi hutumia mifano ya kubuni na maelezo yao binafsi hubaki kuwa siri isipokuwa wakichagua kushiriki.',
      closing: 'Asante kwa kushirikiana na jumuiya yetu ya shule.',
      competencies: {
        'self-awareness': 'Kujitambua (kutambua hisia, uwezo na utayari)',
        'self-management': 'Kujidhibiti (mbinu za kutulia, kugawa kazi hatua kwa hatua na kupumzika)',
        'social-awareness': 'Uelewa wa Kijamii (kuheshimu mitazamo mingine, kukubalika na ujumuishaji)',
        'relationship-skills': 'Ujuzi wa Mahusiano (kusikiliza, ushirikiano na kuheshimu mipaka)',
        'responsible-decision-making': 'Kufanya Maamuzi Yenye Uwajibikaji (kusimama kufikiri, kupima chaguo na kuomba msaada)'
      }
    },
    {
      code: 'ht', name: 'Haitian Creole', nativeName: 'Kreyòl Ayisyen', dir: 'ltr',
      banner: 'Lèt Koneksyon Fanmi Chak Semèn',
      weekLabel: 'Semèn',
      competencyLabel: 'Domèn Konsantrasyon',
      greeting: 'Chè Fanmi ak Moun ki Okipe Timoun yo,',
      introPrefix: 'Semèn sa a nan ti woutin klas nou an, elèv yo ap pratike',
      promptHeading: 'Kesyon pou Pale Lakay',
      tipHeading: 'Ti Konsèy Fasil pou Fanmi an',
      tipBody: 'Pa gen okenn devwa pou remèt. Chwazi yon moman kalm — pandan n ap mache, fè manje, oswa nan wout — epi kenbe konvèsasyon an lejè. Nenpòt moun nan fanmi an ka jis koute oswa pase tou li.',
      privacyHeading: 'Konfidansyalite Elèv ak Pratik San Nòt',
      privacyBody: 'Woutin sa yo nan klas la se pratik ladrès san nòt epi yo pa tès medikal. Elèv yo itilize egzanp imajinè epi nòt pèsonèl yo rete prive sof si yo chwazi pataje yo.',
      closing: 'Mèsi paske w ap travay ansanm ak kominote lekòl nou an.',
      competencies: {
        'self-awareness': 'Konsyans de tèt ou (remake santiman, fòs pèsonèl ak nivo enèji)',
        'self-management': 'Jesyon tèt ou (ti poz kalm, koupe gwo travay an ti etap ak repo)',
        'social-awareness': 'Konsyans Sosyal (konprann lòt pwen de vi, akèy ak enklizyon)',
        'relationship-skills': 'Konpetans Relasyon (koute ak atansyon, travay ann ekip ak respekte limit)',
        'responsible-decision-making': 'Pran Desizyon Responsab (fè yon poz, peze chwa yo epi mande sipò)'
      }
    },
    {
      code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr',
      banner: 'Thư Kết Nối Gia Đình Hàng Tuần',
      weekLabel: 'Tuần',
      competencyLabel: 'Trọng Tâm',
      greeting: 'Kính gửi Quý Phụ huynh và Gia đình,',
      introPrefix: 'Tuần này trong hoạt động sinh hoạt lớp ngắn gọn, học sinh đang thực hành',
      promptHeading: 'Gợi Ý Trò Chuyện Tại Nhà',
      tipHeading: 'Mẹo Thực Hành Đơn Giản Cho Gia Đình',
      tipBody: 'Không có bài tập phải nộp lại. Hãy chọn một lúc thoải mái — khi đi dạo, nấu ăn hoặc di chuyển — để trò chuyện nhẹ nhàng. Mọi thành viên đều có thể chỉ lắng nghe hoặc bỏ qua lượt.',
      privacyHeading: 'Quyền Riêng Tư Của Học Sinh & Thực Hành Không Chấm Điểm',
      privacyBody: 'Các hoạt động lớp học này không chấm điểm và không phải là đánh giá y tế. Học sinh dùng các tình huống giả định và mọi ghi chú cá nhân đều được giữ riêng tư trừ khi các em tự nguyện chia sẻ.',
      closing: 'Cảm ơn quý gia đình đã đồng hành cùng cộng đồng trường học của chúng tôi.',
      competencies: {
        'self-awareness': 'Tự Nhận Thức (nhận biết cảm xúc, điểm mạnh và mức độ sẵn sàng)',
        'self-management': 'Tự Quản Lý (thư giãn bình tĩnh, chia nhỏ nhiệm vụ và nghỉ ngơi)',
        'social-awareness': 'Nhận Thức Xã Hội (hiểu góc nhìn khác, gắn kết và hòa nhập)',
        'relationship-skills': 'Kỹ Năng Giao Tiếp (lắng nghe, làm việc nhóm và tôn trọng ranh giới)',
        'responsible-decision-making': 'Ra Quyết Định Có Trách Nhiệm (dừng lại suy nghĩ, cân nhắc lựa chọn và tìm hỗ trợ)'
      }
    },
    {
      code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', dir: 'ltr',
      banner: '每周家校联系信',
      weekLabel: '第',
      weekSuffix: '周',
      competencyLabel: '本周重点',
      greeting: '尊敬的各位家长和监护人：',
      introPrefix: '本周在简短的班级晨会/辅导活动中，学生们正在练习',
      promptHeading: '家庭交流小话题',
      tipHeading: '轻松家庭互动建议',
      tipBody: '本活动没有任何需要上交的作业。可以在散步、做饭或乘车等轻松时刻自然聊一聊。家庭成员也可以只安静倾听或选择跳过。',
      privacyHeading: '学生隐私保护与非评分练习',
      privacyBody: '此类课堂活动不打分，也不属于临床或心理诊断。学生均使用虚构情景进行练习，个人笔记完全保密，除非学生主动选择分享。',
      closing: '感谢您与我们学校社区的携手合作。',
      competencies: {
        'self-awareness': '自我认知（觉察情绪、个人优势和专注状态）',
        'self-management': '自我管理（平静调节、拆解任务步骤与合理休息）',
        'social-awareness': '社会意识（换位思考、归属感与多元包容）',
        'relationship-skills': '人际技能（倾听、团队协作与尊重边界）',
        'responsible-decision-making': '负责任的决策（先停顿思考、权衡利弊并主动求助）'
      }
    },
    {
      code: 'ln', name: 'Lingala', nativeName: 'Lingála', dir: 'ltr',
      banner: 'Mokanda ya Pɔsɔ na Pɔsɔ mpo na Mabota',
      weekLabel: 'Pɔsɔ',
      competencyLabel: 'Etando ya Boyekoli',
      greeting: 'Mabota mpe Baboti ya bolingo,',
      introPrefix: 'Pɔsɔ oyo na ngonga mokuse ya kelasi, bana-kelasi bazali komeka',
      promptHeading: 'Motuna mpo na Kosolola na Ndako',
      tipHeading: 'Toli ya Pɛtɛɛ mpo na Libota',
      tipBody: 'Devuare ya kozongisa na kelasi ezali te. Pona ntango ya kimya — na nzela to na kolamba — mpe bosolola na boboto. Moto nyonso na libota akoki koyoka kaka to koleka.',
      privacyHeading: 'Kobomba Makambo ya Mwana mpe Komeka Kozanga Bapwɛ',
      privacyBody: 'Momekano oyo ezali na bapwɛ te mpe ezali ekizamɛ ya monganga te. Bana-kelasi basalelaka masolo ya makanisi mpamba, mpe makomi na bango ezali ya bango moko soki baponi kokabola te.',
      closing: 'Matɔndi mingi mpo na boyokani na bino na eteyelo na biso.',
      competencies: {
        'self-awareness': 'Koyeba bomoi na yo moko (koyeba mayoki, makasi mpe komibongisa)',
        'self-management': 'Komikamba (kopema na kimya, kokabola mosala mpe kopema)',
        'social-awareness': 'Koyeba basusu (koyoka makanisi ya basusu, koyamba bato nyonso)',
        'relationship-skills': 'Boyokani na basusu (koyoka malamu, kosala elongo mpe kotosa ndelo)',
        'responsible-decision-making': 'Kozwa mikano ya mayele (kotɛlɛma moke, kotala malamu mpe kosɛnga lisungi)'
      }
    },
    {
      code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr',
      banner: 'Ibaruwa ya Buri Cyumweru Ihuriza Hamwe Umuryango',
      weekLabel: 'Icyumweru',
      competencyLabel: 'Icyibandwaho',
      greeting: 'Babyeyi n’Imiryango dukunda,',
      introPrefix: 'Muri iki cyumweru mu mwanya muto w’ishuri, abanyeshuri barimo kwitoza',
      promptHeading: 'Ikibazo cyo Kuganiraho mu Rugo',
      tipHeading: 'Inama Yoroshye ku Muryango',
      tipBody: 'Nta mukoro ugomba gusubizwa ku ishuri. Hitamo umwanya utuje — mugenda, muteka, cyangwa muri mu rugendo — muganire mu ituze. Buri wese mu muryango ashobora kumva gusa cyangwa agasimbuka.',
      privacyHeading: 'Ibanga ry’Umunyeshuri n’Imyitozo Itagira Amanota',
      privacyBody: 'Iyi myitozo yo mu ishuri nta manota ihabwa kandi si isuzuma ry’ubuvuzi. Abanyeshuri bakoresha ingero zihimbano kandi ibyo bandika biguma ari ibanga ryabo keretse bahisemo kubisangiza abandi.',
      closing: 'Murakoze cyane ku bufatanye bwanyu n’umuryango w’ishuri ryacu.',
      competencies: {
        'self-awareness': 'Kwimenya (kumenya amarangamutima, ubushobozi n’uburyo witeguye)',
        'self-management': 'Kwiyobora (gutuza, kugabanya ibikorwa mu ntambwe no kuruhuka)',
        'social-awareness': 'Kumenya abandi (kumva ibitekerezo by’abandi, kwakirana no kudaheza)',
        'relationship-skills': 'Ubuhanga mu mibanire (gutega amatwi, gukorera hamwe no kubaha imipaka)',
        'responsible-decision-making': 'Gufata ibyemezo bifite akamaro (gutekereza mbere, gupima amahitamo no gusaba ubufasha)'
      }
    }
  ];

  function normalizeBand(band) {
    var b = String(band || '6-8').trim();
    if (b === 'K-5' || b === 'k-5' || b === 'elementary') return 'K-5';
    if (b === '9-12' || b === 'high') return '9-12';
    return '6-8';
  }

  function getCompetency(id) {
    for (var i = 0; i < COMPETENCIES.length; i++) {
      if (COMPETENCIES[i].id === id) return COMPETENCIES[i];
    }
    return COMPETENCIES[0];
  }

  function getLanguage(code) {
    var c = String(code || 'en').trim().toLowerCase();
    for (var i = 0; i < FAMILY_LANGUAGES.length; i++) {
      if (FAMILY_LANGUAGES[i].code === c) return FAMILY_LANGUAGES[i];
    }
    return FAMILY_LANGUAGES[0];
  }

  function getLesson(weekNum, gradeBand) {
    var w = Math.max(1, Math.min(30, Math.round(Number(weekNum) || 1)));
    var band = normalizeBand(gradeBand);
    var bp = WEEKLY_BLUEPRINTS[w - 1];
    if (!bp) return null;
    var comp = getCompetency(bp.competencyId);
    var bandInfo = GRADE_BANDS.filter(function (g) { return g.id === band; })[0] || GRADE_BANDS[1];
    var diff = bp.bands[band] || bp.bands['6-8'];
    return {
      week: bp.week,
      gradeBand: band,
      gradeBandLabel: bandInfo.label,
      durationMin: bandInfo.durationMin,
      cadence: bandInfo.cadence,
      competencyId: bp.competencyId,
      competencyName: comp.name,
      theme: bp.theme,
      title: bp.title,
      linkedToolId: bp.linkedToolId,
      linkedToolName: bp.linkedToolName,
      linkedPacketStarterId: bp.linkedPacketStarterId,
      ppraGuardrail: PPRA_GUARDRAIL,
      warmUp: diff.warmUp,
      scriptedPrompt: diff.scriptedPrompt,
      practiceActivity: diff.practiceActivity,
      closingReflection: diff.closingReflection,
      udlOptions: [
        'Spoken or partner share using the sentence stem.',
        'Written note, sketch, or symbol/AAC selection kept privately.',
        'Quiet observation or polite pass with full belonging.'
      ],
      familyTopic: bp.familyTopic,
      familyAtHomePrompt: diff.familyAtHomePrompt
    };
  }

  function listWeeks(gradeBand, competencyId) {
    var band = normalizeBand(gradeBand);
    var out = [];
    for (var w = 1; w <= WEEKLY_BLUEPRINTS.length; w++) {
      var lesson = getLesson(w, band);
      if (competencyId && competencyId !== 'all' && lesson.competencyId !== competencyId) continue;
      out.push(lesson);
    }
    return out;
  }

  function listLanguages() {
    return FAMILY_LANGUAGES.map(function (l) {
      return { code: l.code, name: l.name, nativeName: l.nativeName, dir: l.dir };
    });
  }

  var ZERO_SCRIPT_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";

  function buildScriptedLessonGuideHtml(weekNum, gradeBand, opts) {
    var lesson = getLesson(weekNum, gradeBand);
    if (!lesson) throw new Error('Invalid week or grade band');
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var schoolName = String(o.schoolName || '').trim();
    var headerSub = schoolName ? (escHtml(schoolName) + ' · ') : '';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Week ' + lesson.week + ' Advisory Script — ' + escHtml(lesson.title) + ' (' + escHtml(lesson.gradeBand) + ')</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:14mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:16px auto;max-width:760px;line-height:1.5;font-size:13.5px}' +
      'h1{font-size:1.35rem;margin:0 0 4px}h2{font-size:1.05rem;margin:14px 0 6px;color:#1e3a5f;border-bottom:1.5px solid #1e3a5f;padding-bottom:2px}' +
      '.meta{font-size:.88rem;color:#334155;margin:0 0 10px}.badge{display:inline-block;border:1px solid #1e3a5f;border-radius:4px;padding:1px 7px;font-weight:700;font-size:.8rem;margin-right:6px}' +
      '.box{border:1px solid #94a3b8;background:#f8fafc;border-radius:6px;padding:10px 12px;margin:10px 0}.guard{border-left:4px solid #0f766e;background:#f0fdfa;padding:9px 12px;margin:10px 0;font-size:.88rem}' +
      'ul{margin:6px 0;padding-left:20px}li{margin:4px 0}@media print{body{margin:0}}</style>\n' +
      '</head>\n<body>\n' +
      '<p class="meta"><span class="badge">Week ' + lesson.week + ' of 30</span><span class="badge">' + escHtml(lesson.competencyName) + '</span><span class="badge">' + escHtml(lesson.gradeBandLabel) + '</span><span class="badge">' + lesson.durationMin + ' min</span></p>\n' +
      '<h1>' + escHtml(lesson.title) + '</h1>\n' +
      '<p class="meta">' + headerSub + '<strong>Theme:</strong> ' + escHtml(lesson.theme) + ' · <strong>AlloFlow Tool:</strong> ' + escHtml(lesson.linkedToolName) + ' (<code>#' + escHtml(lesson.linkedToolId) + '</code>)</p>\n' +
      '<div class="guard"><strong>Privacy &amp; Non-Scored Practice Guardrail:</strong> ' + escHtml(lesson.ppraGuardrail) + '</div>\n' +
      '<h2>1. Warm-Up Opener (3 minutes)</h2>\n<p>' + escHtml(lesson.warmUp) + '</p>\n' +
      '<h2>2. Scripted Read-Aloud Framing (4 minutes)</h2>\n<div class="box">' + escHtml(lesson.scriptedPrompt) + '</div>\n' +
      '<h2>3. Guided Practice Activity (' + (lesson.durationMin - 9) + ' minutes)</h2>\n<p>' + escHtml(lesson.practiceActivity) + '</p>\n' +
      '<h2>4. Closing Reflection (2 minutes)</h2>\n<p>' + escHtml(lesson.closingReflection) + '</p>\n' +
      '<h2>UDL Participation Choices (Offer All Three)</h2>\n<ul>' +
      lesson.udlOptions.map(function (u) { return '<li>' + escHtml(u) + '</li>'; }).join('') +
      '</ul>\n' +
      '<div class="box"><strong>Family Connection Bridge:</strong> ' + escHtml(lesson.familyAtHomePrompt) + '</div>\n' +
      '</body>\n</html>\n';
  }

  function buildFamilyLetterHtml(weekNum, gradeBand, langCode, opts) {
    var lesson = getLesson(weekNum, gradeBand);
    if (!lesson) throw new Error('Invalid week or grade band');
    var lang = getLanguage(langCode);
    var en = FAMILY_LANGUAGES[0];
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var schoolName = String(o.schoolName || '').trim();
    var teacherName = String(o.teacherName || '').trim();
    var bilingual = lang.code !== 'en';

    function renderColumn(L, includeEnglishPrompt) {
      var weekText = L.weekSuffix
        ? (L.weekLabel + ' ' + lesson.week + ' ' + L.weekSuffix)
        : (L.weekLabel + ' ' + lesson.week + ' / 30');
      var compDesc = (L.competencies && L.competencies[lesson.competencyId]) || lesson.competencyName;
      var promptBlock = includeEnglishPrompt
        ? '<p>' + escHtml(lesson.familyAtHomePrompt) + '</p>'
        : '<p dir="ltr"><em>(English prompt for shared reading with your student):</em> ' + escHtml(lesson.familyAtHomePrompt) + '</p>';
      return '<section class="col" lang="' + escHtml(L.code) + '" dir="' + escHtml(L.dir) + '">\n' +
        '<p class="banner">' + escHtml(L.banner) + '</p>\n' +
        '<p class="meta"><strong>' + escHtml(weekText) + '</strong> · ' + escHtml(L.competencyLabel) + ': ' + escHtml(compDesc) + '</p>\n' +
        '<p>' + escHtml(L.greeting) + '</p>\n' +
        '<p>' + escHtml(L.introPrefix) + ': <strong>' + escHtml(compDesc) + '</strong> (' + escHtml(lesson.title) + ').</p>\n' +
        '<div class="box"><h2>' + escHtml(L.promptHeading) + '</h2>' + promptBlock + '</div>\n' +
        '<h2>' + escHtml(L.tipHeading) + '</h2>\n<p>' + escHtml(L.tipBody) + '</p>\n' +
        '<div class="privacy"><strong>' + escHtml(L.privacyHeading) + ':</strong> ' + escHtml(L.privacyBody) + '</div>\n' +
        '<p class="sign">' + escHtml(L.closing) + (teacherName ? '<br><strong>' + escHtml(teacherName) + '</strong>' : '') + (schoolName ? '<br>' + escHtml(schoolName) : '') + '</p>\n' +
        '</section>';
    }

    var bodyInner = bilingual
      ? ('<div class="bilingual-grid">\n' + renderColumn(lang, false) + '\n' + renderColumn(en, true) + '\n</div>\n')
      : renderColumn(en, true);

    return '<!doctype html>\n<html lang="' + escHtml(lang.code) + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Week ' + lesson.week + ' Family Connection Letter (' + escHtml(lang.name) + ')</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:12mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:14px auto;max-width:860px;line-height:1.48;font-size:13px}' +
      '.bilingual-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start}@media (max-width:680px){.bilingual-grid{grid-template-columns:1fr}}' +
      '.col{border:1px solid #cbd5e1;border-radius:8px;padding:14px 16px}.banner{font-size:1.08rem;font-weight:800;color:#1e3a5f;margin:0 0 6px;border-bottom:2px solid #1e3a5f;padding-bottom:4px}' +
      'h2{font-size:.96rem;margin:10px 0 4px;color:#1e3a5f}.meta{font-size:.84rem;color:#334155;margin:0 0 8px}' +
      '.box{border:1px solid #94a3b8;background:#f8fafc;border-radius:6px;padding:8px 10px;margin:8px 0}' +
      '.privacy{border-left:3px solid #0f766e;background:#f0fdfa;padding:8px 10px;font-size:.83rem;margin:8px 0}.sign{margin-top:12px;font-size:.88rem}' +
      '@media print{body{margin:0}.col{break-inside:avoid}}</style>\n' +
      '</head>\n<body>\n' +
      bodyInner +
      '</body>\n</html>\n';
  }

  function buildFullYearScopeTableHtml(gradeBand, opts) {
    var band = normalizeBand(gradeBand);
    var weeks = listWeeks(band);
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var bandInfo = GRADE_BANDS.filter(function (g) { return g.id === band; })[0] || GRADE_BANDS[1];

    var rowsHtml = weeks.map(function (l) {
      return '<tr><td><strong>W' + l.week + '</strong></td><td>' + escHtml(l.competencyName) + '</td><td><strong>' + escHtml(l.title) + '</strong><br><span class="sub">' + escHtml(l.theme) + '</span></td><td>' + escHtml(l.linkedToolName) + '</td><td>' + escHtml(l.familyAtHomePrompt) + '</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>30-Week Scripted Advisory Scope &amp; Sequence (' + escHtml(bandInfo.label) + ')</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:12mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:14px auto;max-width:960px;line-height:1.4;font-size:12px}' +
      'h1{font-size:1.3rem;margin:0 0 4px}.meta{color:#334155;margin:0 0 10px}.sub{color:#475569;font-size:.88em}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #334155;padding:5px 7px;text-align:left;vertical-align:top}th{background:#eef3f8}tr{break-inside:avoid}' +
      '@media print{body{margin:0}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>30-Week Scripted Advisory Scope &amp; Sequence — ' + escHtml(bandInfo.label) + '</h1>\n' +
      '<p class="meta">' + escHtml(bandInfo.cadence) + ' · All 5 CASEL Competencies (6 weeks each) · Non-scored, non-clinical Tier 1 routines · 12-language printable Family Connection Letters.</p>\n' +
      '<table><thead><tr><th>Wk</th><th>CASEL Area</th><th>Lesson Title &amp; Theme</th><th>AlloFlow Tool</th><th>Family Conversation Prompt</th></tr></thead><tbody>\n' +
      rowsHtml +
      '\n</tbody></table>\n</body>\n</html>\n';
  }

  var api = {
    VERSION: VERSION,
    GRADE_BANDS: GRADE_BANDS,
    COMPETENCIES: COMPETENCIES,
    FAMILY_LANGUAGES: FAMILY_LANGUAGES,
    PPRA_GUARDRAIL: PPRA_GUARDRAIL,
    getLesson: getLesson,
    listWeeks: listWeeks,
    listLanguages: listLanguages,
    buildScriptedLessonGuideHtml: buildScriptedLessonGuideHtml,
    buildFamilyLetterHtml: buildFamilyLetterHtml,
    buildFullYearScopeTableHtml: buildFullYearScopeTableHtml
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloSelScopeSequence30Wk = api;
})(typeof window !== 'undefined' ? window : globalThis);
