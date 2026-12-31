// AlloFlow — 30-Week Scripted Advisory Scope & Sequence + 12-Language Family Connection Letters
// Zero AI, zero accounts, zero network (connect-src 'none'), strictly non-scored and non-clinical.
// Designed for universal Tier 1 K-12 advisory/homeroom routines with UDL participation choices
// and PPRA-aligned privacy guardrails (students may always use fictional examples, draw, listen, or pass).
(function (root) {
  'use strict';

  var VERSION = 2;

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

  var ELEMENTARY_SUBBANDS = [
    {
      id: 'K-2',
      label: 'Grades K-2 (Primary)',
      durationMin: 10,
      cadence: '10-minute Picture-First Morning Circle',
      focus: 'Visual and movement cues, picture-first prompts, and shorter 10-minute circles'
    },
    {
      id: '3-5',
      label: 'Grades 3-5 (Upper Elementary)',
      durationMin: 15,
      cadence: '15-minute Peer Community Circle',
      focus: 'Peer problem-solving, perspective-taking, and structured reflection stems'
    }
  ];

  var ALL_GRADE_BANDS = [
    ELEMENTARY_SUBBANDS[0],
    ELEMENTARY_SUBBANDS[1],
    GRADE_BANDS[0],
    GRADE_BANDS[1],
    GRADE_BANDS[2]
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

  // Developmentally differentiated Elementary sub-band overrides (K-2 Primary 10-min picture/movement circles
  // and 3-5 Upper Elementary 15-min peer problem-solving, perspective-taking & reflection stems) for all 30 weeks.
  var ELEMENTARY_SUBBAND_OVERRIDES = {
    1: {
      'K-2': {
        warmUp: 'Hold up 4 picture weather cards (sun, breeze, raindrop, cloud). Students point or wiggle fingers to show which picture fits a puppy starting school.',
        scriptedPrompt: 'Read aloud: "Bodies can feel slow, steady, or bouncy like weather. Every energy level gives us a clue about what helps us get ready."',
        practiceActivity: 'Movement match (4 min): Show 3 classroom pictures (line up, story rug, noisy hall). Kids pose like a slow turtle, steady tree, or bouncy frog, then try one quiet hand squeeze.',
        closingReflection: 'Show 1 finger (ready), 2 fingers (need a stretch), or hands in lap (pass).',
        familyAtHomePrompt: 'Draw or point to a weather picture together at dinner to show your energy after school.'
      },
      '3-5': {
        warmUp: 'Partner prompt: "Two fictional 4th graders walk in from recess—one feels wired and one feels drained. What clues might a classmate notice?"',
        scriptedPrompt: 'Read aloud: "Naming our readiness zone neutrally helps us pick a reset before starting classwork. Use the stem: When my energy feels ___, one reset that helps is ___."',
        practiceActivity: 'Peer sort: Pairs match 6 upper-elementary transitions (after PE, before math quiz, noisy lunch) to low/steady/high readiness and agree on one 60-second classroom reset.',
        closingReflection: 'Complete silently or share with a partner: "My favorite steady-energy cue before independent work is ___." (Pass always welcome.)',
        familyAtHomePrompt: 'Ask together: "Which school transition takes the most energy to reset from, and what quick habit helps?"'
      }
    },
    2: {
      'K-2': {
        warmUp: 'Show 4 simple face picture cards (curious, proud, nervous, disappointed). Kids make a gentle face or point to match a bear trying a big slide.',
        scriptedPrompt: 'Read aloud: "More feeling words help friends and grown-ups know how to help us. Nervous feels different from tired."',
        practiceActivity: 'Picture-and-pose match (4 min): Read 3 tiny stories about a toy fox; students hold up or point to the matching feeling card and give one thumbs-up helper idea.',
        closingReflection: 'Tap your nose if you learned a new feeling word today, or rest hands quietly to pass.',
        familyAtHomePrompt: 'Point to a character in a picture book tonight and guess two feeling words that fit their face.'
      },
      '3-5': {
        warmUp: 'Perspective check: "Why might two 5th graders both say I am mad when one is actually embarrassed and the other is stuck on directions?"',
        scriptedPrompt: 'Read aloud: "Specific feeling words point straight to what support fits. Reflection stem: Under the surface, the character might feel ___ because ___."',
        practiceActivity: 'Peer rewrite: Partners take 4 vague fictional quotes ("This is dumb") and translate them into a specific feeling word plus one clear help request.',
        closingReflection: 'Jot or share one reflection stem: "A clearer word than fine or mad I can use is ___."',
        familyAtHomePrompt: 'While watching a show or game, pause once to name a specific emotion word beyond happy or mad.'
      }
    },
    3: {
      'K-2': {
        warmUp: 'Show picture cards of 4 helpers (builder, listener, cleaner, kind greeter). Ask kids to pretend-act one helper move for 5 seconds.',
        scriptedPrompt: 'Read aloud: "Everyone has helper strengths—like sharing crayons, listening closely, or trying again. Different strengths make our class strong."',
        practiceActivity: 'Picture strength circle (4 min): Students pick or draw 1 helper picture for a fictional classroom bear and show the motion to a neighbor.',
        closingReflection: 'Give yourself a quiet pat on the shoulder for one helper strength, or pass.',
        familyAtHomePrompt: 'Tell your child one picture-clear helper strength you saw them use at home today.'
      },
      '3-5': {
        warmUp: 'Peer brainstorm: "What happens when a 4th-grade science group has four different strengths—organizer, question-asker, encourager, and sketcher?"',
        scriptedPrompt: 'Read aloud: "Spotting strengths in ourselves and peers builds fairer teams. Stem: One strength a teammate brought to this scenario is ___."',
        practiceActivity: 'Peer problem-solving: Small groups read 3 fictional classroom projects and assign each character a role matching their strength, explaining why.',
        closingReflection: 'Private stem: "One everyday strength I can bring to group work this week is ___."',
        familyAtHomePrompt: 'Take turns naming one quiet strength each family member brings to the household.'
      }
    },
    4: {
      'K-2': {
        warmUp: 'Point to 3 big icon posters: Kind Heart, Fair Turn, Curious Magnifier. Kids make a heart shape, pass an imaginary ball, or peek through pretend glasses.',
        scriptedPrompt: 'Read aloud: "Values are our class promises—like taking fair turns and using kind hands—even when a grown-up is busy."',
        practiceActivity: 'Move-to-the-picture (4 min): Hear 3 short puppet stories and point toward the Kind, Fair, or Curious icon card.',
        closingReflection: 'Hold up 1, 2, or 3 fingers for the promise you want to practice at recess, or pass.',
        familyAtHomePrompt: 'Pick one family word (Kind, Fair, or Helpful) and notice one moment it shows up before bedtime.'
      },
      '3-5': {
        warmUp: 'Perspective dilemma: "One student wants to finish a game fast; another wants to explain the rules to a new classmate. Which value is each protecting?"',
        scriptedPrompt: 'Read aloud: "Values guide tough choices when rules do not cover every detail. Stem: If we choose ___, we protect the value of ___."',
        practiceActivity: 'Peer consensus: Trios rank 6 value cards for a fictional 5th-grade class charter and explain how their top 2 solve a playground dispute.',
        closingReflection: 'Reflection stem: "One value I want classmates to notice in my actions today is ___."',
        familyAtHomePrompt: 'Ask: "Which value helps our family make fair choices when two people want different things?"'
      }
    },
    5: {
      'K-2': {
        warmUp: 'I-Spy picture scan: Eyes open, quietly spot 2 round shapes and 1 green object in the room, then put hands on knees.',
        scriptedPrompt: 'Read aloud: "When thoughts hop like frogs, our eyes and ears can help us land gently. You can join in or just sit quietly."',
        practiceActivity: 'Guided sensory game (4 min): Slowly trace a rainbow arch in the air, listen for 2 room sounds, and rest hands on desk (passing always okay).',
        closingReflection: 'Give a quiet nod if looking at shapes or listening to sounds felt calmer, or pass.',
        familyAtHomePrompt: 'Play a 30-second "2 shapes and 2 sounds" calm spotting game while walking or waiting together.'
      },
      '3-5': {
        warmUp: 'Discuss with a partner: "Why does forcing yourself not to think about a noisy hallway usually make it even harder to focus?"',
        scriptedPrompt: 'Read aloud: "Attention naturally wanders—gently noticing and picking a reset anchor is the skill. Stem: When my focus drifts, I can reset by ___."',
        practiceActivity: 'Peer comparison: Pairs test 3 silent desk anchors (5-4-3-2-1 visual scan, tracing desk corner, silent count to 10) and advise a fictional classmate on which fits test time.',
        closingReflection: 'Private reflection stem: "Before reading or math today, one quiet anchor I could try is ___."',
        familyAtHomePrompt: 'Compare what quiet focus reset works best for each person when starting homework or chores.'
      }
    },
    6: {
      'K-2': {
        warmUp: 'Hold up a pretend bright toy box. Ask: "Why do commercials use sparkly stars and big music? Do real toys always fly by themselves?"',
        scriptedPrompt: 'Read aloud: "Ads use bright tricks to make us want things. Real people and real bodies are wonderful just as they are."',
        practiceActivity: 'Fact-or-Trick thumbs (4 min): Hear 4 silly toy ad claims; kids give thumbs-up for a real fact (it is blue) and wiggle fingers for an ad trick (it makes you the coolest kid ever).',
        closingReflection: 'Point to something your body helps you do today (jump, draw, hug, read), or pass.',
        familyAtHomePrompt: 'Next time a cereal box or ad pops up, ask: "What sparkly trick is this ad using?"'
      },
      '3-5': {
        warmUp: 'Perspective check: "Why might a video creator show only their 10th perfect trick shot and cut out the 9 misses?"',
        scriptedPrompt: 'Read aloud: "Media highlights are edited to grab clicks, not to show ordinary life. Stem: One detail missing from this ad or post is ___."',
        practiceActivity: 'Peer ad detective: Partners inspect 3 fictional sneaker/game ads, separate real facts from hype, and draft an honest 1-sentence review.',
        closingReflection: 'Reflection stem: "A smart question I can ask before believing an online clip or ad is ___."',
        familyAtHomePrompt: 'Look at one package or commercial together and spot both a real fact and a persuasion trick.'
      }
    },
    7: {
      'K-2': {
        warmUp: 'Show 3 picture cards: sip of water, wall push, finger-trace star. Ask: "Should we practice calm moves when calm or when already super upset?"',
        scriptedPrompt: 'Read aloud: "Practicing calm choices while we feel steady helps our bodies remember them later. You pick what fits you."',
        practiceActivity: 'Try-and-pick (4 min): Kids gently try wall pushes, tracing a desk square, and slow star-finger tracing, then point to their favorite 1 or 2.',
        closingReflection: 'Hold up 1 or 2 fingers to show how many calm moves you picked for your menu, or pass.',
        familyAtHomePrompt: 'Practice one 30-second calm move together tonight while everyone is already relaxed.'
      },
      '3-5': {
        warmUp: 'Peer discussion: "Why might deep breathing calm one 4th grader while a quiet stretch or water break works better for another?"',
        scriptedPrompt: 'Read aloud: "A personal reset menu gives you real options before frustration boils over. Stem: In a loud or tricky moment, my Plan A is ___ and Plan B is ___."',
        practiceActivity: 'Peer problem-solving: Partners build a 3-choice classroom reset menu for a fictional student facing a tricky math problem and a noisy cafeteria.',
        closingReflection: 'Private stem: "Two quiet resets I can use at my desk without disrupting neighbors are ___ and ___."',
        familyAtHomePrompt: 'Share your top two calm-down resets with each other and post a mini menu on the fridge.'
      }
    },
    8: {
      'K-2': {
        warmUp: 'Pretend to wear a tiny backpack and drop in 3 imaginary pebbles (lost crayon, loud bell, bumped elbow). Kids act out how heavy it gets.',
        scriptedPrompt: 'Read aloud: "Little bumps can pile up like pebbles in a backpack. Taking a tiny break or asking a helper lets pebbles out."',
        practiceActivity: 'Lighten-the-bag game (4 min): For each pretend pebble, kids choose a picture release card (drink of water, ask teacher, stretch arms, first-then card).',
        closingReflection: 'Shake out your hands gently like shaking out pebbles, or rest hands in lap to pass.',
        familyAtHomePrompt: 'Ask gently at bedtime: "Did any tiny pebbles land in your backpack today, and what helped let them out?"'
      },
      '3-5': {
        warmUp: 'Perspective check: "If a fictional 5th grader snaps when their pencil breaks, what earlier pebbles might already be in their bucket?"',
        scriptedPrompt: 'Read aloud: "Stress stacks up quietly unless we notice early and use release valves. Stem: Before my bucket overflows, one early clue I notice is ___."',
        practiceActivity: 'Peer triage: Small groups sort 6 fictional school stressors into "Shrink it now," "Ask for help," or "Take a 2-min reset."',
        closingReflection: 'Reflection stem: "One helpful release valve I can use early in the afternoon is ___."',
        familyAtHomePrompt: 'Ask together: "What is one busy part of our week we could make lighter together?"'
      }
    },
    9: {
      'K-2': {
        warmUp: 'Hold up a picture of a sleepy battery at 1 bar vs. full green bars. Ask: "How do kids recharge their brains overnight?"',
        scriptedPrompt: 'Read aloud: "Sleep helps our brains grow strong and patient. Calm steps before bed tell our bodies it is rest time."',
        practiceActivity: 'First-Then bedtime sequence (4 min): Kids order 3 big picture cards for a sleepy puppy (brush teeth, cozy story, dim light) and act out a stretch-and-yawn.',
        closingReflection: 'Point to one calm bedtime step you like (story, quiet song, cozy blanket), or pass.',
        familyAtHomePrompt: 'Ask your child which calm bedtime step helps their body switch to rest mode best.'
      },
      '3-5': {
        warmUp: 'Partner chat: "What happens to patience, memory, and reading focus when a fictional student stays up late watching bright screens?"',
        scriptedPrompt: 'Read aloud: "Steady evening wind-downs protect morning focus and mood. Stem: One realistic wind-down tweak for our fictional character is ___."',
        practiceActivity: 'Peer troubleshooting: Pairs solve 3 fictional bedtime snags (late homework, exciting game, noisy sibling) with a 15-minute shutdown checklist.',
        closingReflection: 'Private stem: "One calm step I can try 15 minutes before sleep this week is ___."',
        familyAtHomePrompt: 'Talk together about one small screen-off or quiet reading habit the whole household can try.'
      }
    },
    10: {
      'K-2': {
        warmUp: 'Cup hands over ears, then open wide. Ask: "Do your ears like super loud rooms or calm cozy spots when reading?"',
        scriptedPrompt: 'Read aloud: "Everyone’s eyes and ears like slightly different learning spaces. Tools like headphones or a clear desk help us feel steady."',
        practiceActivity: 'Classroom tool safari (4 min): Point to 3 real classroom comfort spots/tools (headphones, quiet rug, clear desk) and match each to a picture animal.',
        closingReflection: 'Point to your ears or eyes to show which sense likes calm space most, or pass.',
        familyAtHomePrompt: 'Look at your reading spot at home together and ask: "What makes this spot feel comfy?"'
      },
      '3-5': {
        warmUp: 'Perspective check: "Why might one classmate concentrate best with noise-reducing headphones while another prefers sitting near the front with a checklist?"',
        scriptedPrompt: 'Read aloud: "Noticing sensory preferences helps us design classrooms where everyone learns well. Stem: My workspace helps me focus best when ___."',
        practiceActivity: 'Peer classroom redesign: Small groups map 3 study zones (quiet focus, partner table, stand-and-stretch spot) for a fictional noisy classroom.',
        closingReflection: 'Private stem: "One respectful workspace adjustment I can ask for during independent work is ___."',
        familyAtHomePrompt: 'Check lighting, noise, and table clutter in your homework spot and pick one small upgrade.'
      }
    },
    11: {
      'K-2': {
        warmUp: 'Point to a picture of a huge pile of blocks vs. 3 red blocks. Ask: "Which job feels easier to start right now?"',
        scriptedPrompt: 'Read aloud: "Big jobs get tiny when we pick Step 1 first. Starting Step 1 makes Step 2 easier."',
        practiceActivity: '3-Step Picture Plan (4 min): Break a pretend bear’s art clean-up into 3 quick moves (1. Caps on, 2. Paper in bin, 3. Push in chair) and mime them together.',
        closingReflection: 'Hold up 1 finger and whisper "Step 1 first!" or nod quietly to pass.',
        familyAtHomePrompt: 'Pick one tiny chore at home and break it into 3 mini-steps, cheering after Step 1.'
      },
      '3-5': {
        warmUp: 'Partner prompt: "Why does looking at a 20-question page make a student freeze, while doing just #1–#3 feels doable?"',
        scriptedPrompt: 'Read aloud: "Chunking turns big assignments into bite-size milestones. Stem: When a task feels huge, my 2-minute Step 1 can be ___."',
        practiceActivity: 'Peer chunking lab: Pairs slice a fictional 4th-grade science poster into 4 timed steps (3–5 min each) with a short check-in between chunks.',
        closingReflection: 'Private stem: "One big assignment or chore I can break into a small Step 1 today is ___."',
        familyAtHomePrompt: 'Ask together: "What is the smallest 3-minute starter step for one homework task or chore tonight?"'
      }
    },
    12: {
      'K-2': {
        warmUp: 'Ask kids to wobble on one foot like learning to ride a bike, then steady themselves. "Do we get it perfect on try one?"',
        scriptedPrompt: 'Read aloud: "Mistakes are brain helpers! Saying I cannot do it YET reminds us we are still growing."',
        practiceActivity: 'Magic YET echo (4 min): Hear 3 stuck puppet lines ("I cannot tie this!") and turn them into picture-supported YET lines ("I cannot tie it yet—I can ask for a demo!").',
        closingReflection: 'Show a thumbs-up for the word YET, or keep hands folded to pass.',
        familyAtHomePrompt: 'Share a tiny mistake you fixed today and celebrate one thing your child is practicing.'
      },
      '3-5': {
        warmUp: 'Peer check: "If a strategy fails twice on a math problem, what is the difference between giving up and switching strategies?"',
        scriptedPrompt: 'Read aloud: "Persistence means pairing effort with strategy shifts. Stem: Try 1 showed me ___, so next I will try ___."',
        practiceActivity: 'Peer coaching: Pairs read 3 fictional assignment setbacks (confusing paragraph, broken bridge model, tricky spelling) and suggest 2 fresh strategy pivots.',
        closingReflection: 'Reflection stem: "When I hit a snag this week, one new strategy I can pivot to is ___."',
        familyAtHomePrompt: 'Ask: "What strategy shift helped you turn a tricky school moment into progress this week?"'
      }
    },
    13: {
      'K-2': {
        warmUp: 'Hold a picture book upright between teacher and class—front cover faces kids, back faces teacher. Ask: "Why do we see two different pictures?"',
        scriptedPrompt: 'Read aloud: "Two friends can look at the exact same moment and see different things. Asking a kind question helps us understand."',
        practiceActivity: 'Two-Lenses story (4 min): Act out a puppet playground mix-up (one grabbed a ball thinking recess ended). Kids name how Puppet A felt and how Puppet B felt.',
        closingReflection: 'Practice saying or signing "Did you think...?" or give a quiet nod to pass.',
        familyAtHomePrompt: 'During story time tonight, ask: "What did the other character see from their side of the page?"'
      },
      '3-5': {
        warmUp: 'Perspective check: "Two classmates disagree about whether a kickball bounced in or out. Why might both genuinely believe they are right?"',
        scriptedPrompt: 'Read aloud: "Perspective-taking starts with curiosity instead of mind-reading. Stem: From their point of view, they might have noticed ___."',
        practiceActivity: 'Peer lens switch: Pairs read 3 fictional hallway/group mix-ups, describe both viewpoints fairly, and write 1 calm clarifying question.',
        closingReflection: 'Reflection stem: "Before jumping to a conclusion with a peer, I can ask: ___."',
        familyAtHomePrompt: 'Talk about a funny everyday misunderstanding where hearing the other viewpoint cleared it right up.'
      }
    },
    14: {
      'K-2': {
        warmUp: 'Wave hello in two ways (big smile wave or quiet finger wave). Ask: "What helps a brand-new friend feel happy walking into our room?"',
        scriptedPrompt: 'Read aloud: "Belonging means every kid—every voice, every language—has a welcome spot in our circle."',
        practiceActivity: 'Welcome-Buddy rehearsal (4 min): Practice 3 picture welcome moves for a puppet new student (wave, point to cubbies, invite to blocks—with passing allowed).',
        closingReflection: 'Show your favorite friendly wave, or rest hands in lap to pass.',
        familyAtHomePrompt: 'Ask your child how your family helps visitors or new neighbors feel warmly welcomed.'
      },
      '3-5': {
        warmUp: 'Peer discussion: "What is the difference between being allowed near a group and actually feeling welcomed into it?"',
        scriptedPrompt: 'Read aloud: "Small everyday moves—making room at lunch, explaining game rules, learning names carefully—build real belonging. Stem: One welcoming move we can offer is ___."',
        practiceActivity: 'Peer problem-solving: Groups read 3 fictional exclusion moments (recess game, group table, new multilingual student) and design a 3-step Welcome Crew action plan.',
        closingReflection: 'Private stem: "One concrete welcoming move I can try in our classroom or cafeteria this week is ___."',
        familyAtHomePrompt: 'Ask together: "What makes a team, club, or neighborhood gathering feel truly welcoming to everyone?"'
      }
    },
    15: {
      'K-2': {
        warmUp: 'Show a picture of a sidewalk ramp and a book with audio headphones. Ask: "Who can use a ramp? Wheelchairs, strollers, rolling bags, bikes!"',
        scriptedPrompt: 'Read aloud: "Fair means everyone gets the tools that help them learn and play—not everyone getting the exact same tool."',
        practiceActivity: 'Tool-match game (4 min): Match 4 picture access tools (ramp, captions, big letters, audio headphones) to pretend classmates who benefit from them.',
        closingReflection: 'Point to one classroom helper tool you like (picture cards, checklist, read-aloud), or pass.',
        familyAtHomePrompt: 'Spot a sidewalk ramp, crosswalk chime, or TV captions together and name who it helps.'
      },
      '3-5': {
        warmUp: 'Perspective check: "Why do closed captions on a video help deaf viewers, multilingual learners, AND anyone in a noisy room?"',
        scriptedPrompt: 'Read aloud: "Universal Design removes barriers from the environment so every learner can participate with dignity. Stem: Adding ___ removes the barrier of ___."',
        practiceActivity: 'Peer design challenge: Pairs upgrade a fictional 5th-grade field trip or board game with 3 Universal Design choices (visual steps, audio/captions, movement options).',
        closingReflection: 'Reflection stem: "One learning tool that makes school clearer for me or my classmates is ___."',
        familyAtHomePrompt: 'Talk about an everyday tool (checklists, captions, ramps, read-aloud) that makes life smoother for many people.'
      }
    },
    16: {
      'K-2': {
        warmUp: 'Say hello in 3 classroom languages (Hello, Hola, Bonjour, Salam) with a gentle hand wave for each.',
        scriptedPrompt: 'Read aloud: "Every family has special names, languages, foods, and stories. Saying each friend’s name carefully shows big respect."',
        practiceActivity: 'Name-care practice (4 min): Puppet introduces a tricky new name; class practices asking kindly "Could you say your name one more time?" and repeating it with care.',
        closingReflection: 'Wave hello in any language you know, or give a quiet smile to pass.',
        familyAtHomePrompt: 'Share the story of a favorite family name, greeting, or food from your heritage tonight.'
      },
      '3-5': {
        warmUp: 'Perspective prompt: "How does it feel when someone takes the time to pronounce your name accurately instead of shortening it without asking?"',
        scriptedPrompt: 'Read aloud: "Honoring names, languages, and traditions starts with respectful curiosity—never teasing or putting classmates on the spot. Stem: A respectful way to check a name is ___."',
        practiceActivity: 'Peer practice: Partners compare respectful curiosity questions vs. stereotyping guesses across 4 fictional hallway scenarios and craft a multilingual class welcome norm.',
        closingReflection: 'Reflection stem: "One norm that helps everyone’s language and heritage feel respected here is ___."',
        familyAtHomePrompt: 'Ask together: "What family story, saying, or tradition are we proud to pass along?"'
      }
    },
    17: {
      'K-2': {
        warmUp: 'Show 4 school helper icons (bus driver, cafeteria cook, custodian, crossing guard). Kids act out one helpful motion for each.',
        scriptedPrompt: 'Read aloud: "So many helpers work together to keep our school safe, clean, and warm. Saying thank you brightens their day."',
        practiceActivity: 'Class thank-you picture (4 min): Each student adds a thumbs-up, word, or quick doodle to a class thank-you card for one school support team.',
        closingReflection: 'Tap your heart or point to a helper icon you appreciate, or pass.',
        familyAtHomePrompt: 'Name one school or neighborhood helper together and plan a friendly wave or thank-you note.'
      },
      '3-5': {
        warmUp: 'Partner chat: "Why does saying Thank you for sweeping our hallway after the rain feel stronger than just saying Thanks?"',
        scriptedPrompt: 'Read aloud: "Specific gratitude notices the real care that keeps a school running. Stem: I appreciate how ___ helped our community by ___."',
        practiceActivity: 'Peer gratitude draft: Pairs trace 4 behind-the-scenes roles that make lunch or library time happen and draft a specific 2-sentence appreciation card.',
        closingReflection: 'Private stem: "One everyday helper at school or home I want to thank specifically this week is ___."',
        familyAtHomePrompt: 'Go around the table naming one specific helpful thing someone did for you today.'
      }
    },
    18: {
      'K-2': {
        warmUp: 'Show two pictures of an art table: messy caps off vs. neat tray ready. Ask: "Which table feels happier for the next class?"',
        scriptedPrompt: 'Read aloud: "Caring for shared spaces means leaving crayons, books, and playgrounds ready for the next friend."',
        practiceActivity: '2-Minute Tidy-Team rehearsal (4 min): Practice a 3-step picture tidy song/checklist (1. Caps click, 2. Supplies home, 3. Check the floor).',
        closingReflection: 'Show a sparkle-hands wiggle for keeping shared spaces neat, or pass.',
        familyAtHomePrompt: 'Pick one shared spot at home (shoes, table, or toys) and try a 1-minute "Leave It Ready" reset together.'
      },
      '3-5': {
        warmUp: 'Perspective check: "What happens to a shared hallway, park, or supply bin when everyone thinks someone else will clean it up?"',
        scriptedPrompt: 'Read aloud: "Stewardship is noticing what our shared space needs without waiting to be asked. Stem: One small habit that keeps our shared space welcoming is ___."',
        practiceActivity: 'Peer stewardship plan: Groups design a fair 4-role closing routine (including seated/accessible roles) for a fictional shared classroom or playground.',
        closingReflection: 'Reflection stem: "One shared school or neighborhood place I can help care for this week is ___."',
        familyAtHomePrompt: 'Talk about a favorite local park, library, or trail and one small way our family protects it.'
      }
    },
    19: {
      'K-2': {
        warmUp: 'Puppet skit: Puppet A interrupts while Puppet B talks, then tries again by waiting and saying "You like dogs!" Kids vote which felt kinder.',
        scriptedPrompt: 'Read aloud: "Good listeners can hold a fidget or look at their hands—listening means waiting our turn and noticing what our friend shared."',
        practiceActivity: 'Echo-buddy round (4 min): Partner A names a favorite food or animal (or points to a picture); Partner B echoes "I heard ___!" and switches (passing always okay).',
        closingReflection: 'Cup one hand by your ear if you practiced waiting your turn, or pass.',
        familyAtHomePrompt: 'Try a 1-minute "I heard you say..." echo game at snack time or bedtime.'
      },
      '3-5': {
        warmUp: 'Partner prompt: "How can you tell when someone is truly listening versus waiting for a breath so they can talk about themselves?"',
        scriptedPrompt: 'Read aloud: "Active listening uses paraphrasing and curious follow-ups—while honoring that listeners focus in different ways. Stem: So you are saying ___; what happened next?"',
        practiceActivity: 'Peer listening lab: Pairs run 60-second turns on a light topic (favorite game or book); listener paraphrases one detail and asks one open question.',
        closingReflection: 'Reflection stem: "One listening move that helps classmates feel heard is ___."',
        familyAtHomePrompt: 'Ask at home: "When you share a story, do you like follow-up questions or just a calm nod?"'
      }
    },
    20: {
      'K-2': {
        warmUp: 'Show 3 job badges with icons: Block Builder, Supply Helper, Checker. Ask: "What happens if all 3 kids grab the tape at once?"',
        scriptedPrompt: 'Read aloud: "Sharing clear team jobs helps every friend take a turn and feel proud of the group."',
        practiceActivity: 'Mini team build (4 min): Trios wear or point to 3 icon job cards to plan an imaginary bridge in 3 quick turns, switching who goes first.',
        closingReflection: 'Hold up 1, 2, or 3 fingers for your favorite team job, or pass.',
        familyAtHomePrompt: 'Try fun helper jobs (Table Setter, Music Picker, Napkin Helper) for one meal this week.'
      },
      '3-5': {
        warmUp: 'Peer problem-solving: "What are two common reasons upper-elementary group projects get unfair—and how do rotating roles prevent them?"',
        scriptedPrompt: 'Read aloud: "Clear roles and turn-taking make teamwork fair for quiet and outgoing classmates alike. Stem: Our team agrees to rotate ___ so everyone contributes."',
        practiceActivity: 'Peer charter: Groups of 3–4 design a 4-role plan (Ideas, Materials, Time, Checker) for a fictional science model, including a written option for quieter voices.',
        closingReflection: 'Reflection stem: "A team role I feel confident in is ___, and one I want to try next is ___."',
        familyAtHomePrompt: 'Share a time dividing roles clearly made a family chore or project go much smoother.'
      }
    },
    21: {
      'K-2': {
        warmUp: 'Puppet story: Two puppets grab the same green crayon. Ask kids to show a calm stop-hand and suggest 1 fair trade.',
        scriptedPrompt: 'Read aloud: "Small mix-ups happen! We use calm voices and fair trades—like taking turns or a timer. If anyone feels unsafe, we tell a grown-up right away."',
        practiceActivity: 'Peace-Step pictures (4 min): Walk through 3 picture cards (1. Calm breath, 2. Say need, 3. Pick a trade/turn) for two fictional toy mix-ups.',
        closingReflection: 'Name or point to 1 fair trade (timer, take turns, share), or pass.',
        familyAtHomePrompt: 'Practice a calm "May I have a turn when the timer beeps?" phrase during playtime.'
      },
      '3-5': {
        warmUp: 'Compare two openers: "You always hog the ball!" vs. "I have not had a turn yet—can we split the next 5 minutes?" Which invites cooperation?',
        scriptedPrompt: 'Read aloud: "Solving everyday disagreements uses neutral facts and two-way trades—while bullying or unsafe behavior always goes straight to a trusted adult. Stem: I noticed ___; could we try ___?"',
        practiceActivity: 'Peer mediation practice: Pairs rewrite 3 blaming fictional quotes into neutral need + fair-trade proposals.',
        closingReflection: 'Reflection stem: "One calm phrase that keeps a small disagreement from turning into a big argument is ___."',
        familyAtHomePrompt: 'Talk about one cool-down or fair-trade habit that helps repair everyday family mix-ups.'
      }
    },
    22: {
      'K-2': {
        warmUp: 'Compare a tiny mouse whisper, a loud lion roar, and a steady friendly voice asking "May I borrow a pencil?"',
        scriptedPrompt: 'Read aloud: "A clear, respectful ask—using words, pointing, or a help card—tells people exactly how to help."',
        practiceActivity: 'Ask-Card rehearsal (4 min): Students practice 3 simple classroom asks (borrow crayon, repeat direction, quiet break card) with a partner or puppet.',
        closingReflection: 'Try saying or pointing to "Could you please...?" or give a quiet thumbs-up to pass.',
        familyAtHomePrompt: 'Cheer your child on when they practice one clear, polite ask at home or at the library.'
      },
      '3-5': {
        warmUp: 'Perspective check: "Why do hints like It is super loud in here sometimes get ignored, while clear kind asks work better?"',
        scriptedPrompt: 'Read aloud: "Assertive asks sit right between staying silent and snapping. Stem: Right now ___, so could we please ___?"',
        practiceActivity: 'Peer scripting: Partners turn 3 vague complaints into clear, respectful 1-sentence requests for a teacher, teammate, or friend.',
        closingReflection: 'Private stem: "One respectful request sentence I can use when I need help in class is ___."',
        familyAtHomePrompt: 'Practice turning one hint into a clear, respectful request together at home.'
      }
    },
    23: {
      'K-2': {
        warmUp: 'Hold up a soft classroom talking piece (like a plush or beanbag). Ask: "How does a talking piece help quiet friends get a turn?"',
        scriptedPrompt: 'Read aloud: "In our circle, one friend shares at a time, everyone listens, and saying Pass is always respected."',
        practiceActivity: 'Quick pass-the-piece round (4 min): Share one favorite recess game or snack in 3 words—or smile and say "Pass" to practice zero-pressure belonging.',
        closingReflection: 'Give a quiet thumbs-up if everyone had room to share or pass, or rest hands in lap.',
        familyAtHomePrompt: 'Pass a spoon or napkin at dinner for a 2-minute "favorite part of today" round (passing allowed!).'
      },
      '3-5': {
        warmUp: 'Peer discussion: "What happens in a class discussion when 3 fast talkers answer every question, and how does 20 seconds of think-time help?"',
        scriptedPrompt: 'Read aloud: "Fair group protocols—silent jot first, Step Up / Step Back, and polite pass—bring every thinker into the room. Stem: One norm that helps quieter voices is ___."',
        practiceActivity: 'Peer protocol test: Groups try a 30-second silent jot followed by a 20-second round on a light topic (dream field trip) and debrief what made sharing easier.',
        closingReflection: 'Reflection stem: "I share my best ideas when a group gives us ___ (think time / partners / write first)."',
        familyAtHomePrompt: 'Ask: "How can we make sure every voice in our home gets a fair turn when picking weekend plans?"'
      }
    },
    24: {
      'K-2': {
        warmUp: 'Stretch arms into an invisible bubble around yourself. Ask: "Should we ask before borrowing a drawing or giving a hug?"',
        scriptedPrompt: 'Read aloud: "Everyone has an invisible comfort bubble. Good friends ask first and say Okay! when someone says No or Not right now."',
        practiceActivity: 'Green-Check or Try-Again (4 min): Hear 4 short puppet friendship moments; kids give a green thumbs-up for asking first/accepting no and a gentle pause hand for pushing.',
        closingReflection: 'Practice saying a friendly "Okay, maybe later!" or nod quietly to pass.',
        familyAtHomePrompt: 'Practice knocking before entering or asking before borrowing at home and praising respectful responses.'
      },
      '3-5': {
        warmUp: 'Perspective check: "Why is asking before taking a friend’s photo or sharing a classmate’s drawing an important boundary?"',
        scriptedPrompt: 'Read aloud: "Healthy friendships respect personal and digital boundaries—and honor a polite no without guilt or pressure. Stem: A healthy friend respects boundaries by ___."',
        practiceActivity: 'Peer sort: Pairs review 4 fictional friendship and tablet/photo scenarios to identify green flags, clear boundary statements, and when to loop in a trusted adult.',
        closingReflection: 'Private stem: "One friendship boundary I want to both respect and expect is ___."',
        familyAtHomePrompt: 'Agree together on a simple family photo-permission rule before sharing pictures online or by text.'
      }
    },
    25: {
      'K-2': {
        warmUp: 'Red-light / Green-light freeze! "A cartoon rabbit sees a shiny button labeled DO NOT TOUCH. Freeze—what should it do first?"',
        scriptedPrompt: 'Read aloud: "A 3-second pause gives our thinking brain time to pick a safe choice instead of a zoom-fast choice."',
        practiceActivity: 'Stop-Think-Pick (4 min): Practice a 3-step hand cue (Stop hand, tap temple for 2 choices, thumbs-up safe pick) on 2 fictional hallway/recess stories.',
        closingReflection: 'Show our quiet Stop-and-Think hand signal, or keep hands folded to pass.',
        familyAtHomePrompt: 'Celebrate one moment your child paused for 3 seconds before making a choice today.'
      },
      '3-5': {
        warmUp: 'Peer check: "Why is it harder to pause and think when friends are laughing or rushing you in the hallway?"',
        scriptedPrompt: 'Read aloud: "Buying even 5 seconds puts your planner brain back in charge. Stem: If I pause first, two options I see are ___ and ___."',
        practiceActivity: 'Peer problem-solving: Groups brainstorm 4 calm, face-saving pause lines ("Give me a sec," "I am sitting this one out") for fictional peer-pressure moments.',
        closingReflection: 'Reflection stem: "One pause line that sounds natural in my own voice is ___."',
        familyAtHomePrompt: 'Talk about a helpful family pause phrase or code word anyone can use when feeling rushed.'
      }
    },
    26: {
      'K-2': {
        warmUp: 'Show 1 sticker now vs. 3 stickers tomorrow. Ask: "What is fun about right now, and what is fun about waiting for later?"',
        scriptedPrompt: 'Read aloud: "Choices have a Right-Now part and a Later part. Checking both helps us feel glad later too."',
        practiceActivity: 'Now-and-Later picture sort (4 min): Compare 2 puppet choices (put coat away now vs. search for it at recess) using smiling Now and Later cards.',
        closingReflection: 'Point forward to show thinking about "Later," or nod quietly to pass.',
        familyAtHomePrompt: 'Let your child help weigh one small Now-vs-Later choice at home (like tidying before a game).'
      },
      '3-5': {
        warmUp: 'Perspective prompt: "If a fictional 5th grader plays video games all afternoon and rushes homework at 9 PM, what was the Now benefit and what was the Later trade-off?"',
        scriptedPrompt: 'Read aloud: "Weighing short-term and long-term trade-offs helps us spot smart third options. Stem: Choice A helps now by ___, while Choice B helps later by ___."',
        practiceActivity: 'Peer trade-off grid: Pairs chart Now vs. Later for 2 fictional dilemmas (rushing a group poster vs. dividing work early) and invent a balanced compromise.',
        closingReflection: 'Reflection stem: "Before saying yes to a plan this week, one Later effect I can check is ___."',
        familyAtHomePrompt: 'Talk out loud through a simple family schedule trade-off so your child sees how you weigh options.'
      }
    },
    27: {
      'K-2': {
        warmUp: 'Puppet story: A bear bumps a friend’s block tower when nobody is looking. Ask: "What is the honest helper move?"',
        scriptedPrompt: 'Read aloud: "Honesty and fairness mean doing the kind, true thing even when nobody sees—and helping fix small mistakes."',
        practiceActivity: 'Honest-Repair rehearsal (4 min): Act out 3 tiny repair moves (returning a found eraser, wiping a spill, saying "Oops, I can help rebuild!").',
        closingReflection: 'Give a quiet thumbs-up for one honest repair move, or pass.',
        familyAtHomePrompt: 'Notice and praise a moment of honesty or fixing a small mistake at home this week.'
      },
      '3-5': {
        warmUp: 'Peer discussion: "When someone is being teased or left out, why do small upstander moves (inviting them over, telling a trusted adult) matter so much?"',
        scriptedPrompt: 'Read aloud: "Integrity is matching actions to values even when it takes courage. Stem: A fair, realistic action in this moment is ___."',
        practiceActivity: 'Peer upstander lab: Small groups match 4 fictional playground/online scenarios to safe upstander moves (Direct, Distract, Tell an Adult, Check In Later).',
        closingReflection: 'Private stem: "One realistic upstander or honest-repair move I feel ready to use is ___."',
        familyAtHomePrompt: 'Ask: "What are calm, safe ways to stand up for fairness without escalating a situation?"'
      }
    },
    28: {
      'K-2': {
        warmUp: 'Hold up a picture help card ("Show me one?"). Ask: "If a puzzle feels confusing, is it smart to freeze quietly or show a help card?"',
        scriptedPrompt: 'Read aloud: "Asking for what helps you learn is smart and brave. Grown-ups love knowing how to make directions clear."',
        practiceActivity: 'Help-Signal practice (4 min): Practice pointing to or saying 3 tiny help asks ("One example please," "Read it again?", "Quiet spot please").',
        closingReflection: 'Hold up a quiet hand or point to a help ask you feel comfy using, or pass.',
        familyAtHomePrompt: 'Ask your child: "Do you like seeing an example, hearing steps out loud, or using pictures best?"'
      },
      '3-5': {
        warmUp: 'Perspective check: "Compare saying I do not get it at all vs. Could you show me Step 2 one more time? Why does the second get faster help?"',
        scriptedPrompt: 'Read aloud: "Self-advocacy means naming the exact snag and one support that helps. Stem: I understand ___, and I need help with ___."',
        practiceActivity: 'Peer script upgrade: Pairs rewrite 3 vague stuck statements into specific 1-sentence advocacy questions for math, reading, or group work.',
        closingReflection: 'Private stem: "One learning support (example, checklist, read-aloud, quiet spot) that helps me most is ___."',
        familyAtHomePrompt: 'Rehearse one short question your child could ask a teacher when an assignment feels confusing.'
      }
    },
    29: {
      'K-2': {
        warmUp: 'Show 4 community worker icons (baker, marine biologist, builder, musician). Kids act out a 3-second motion for one job.',
        scriptedPrompt: 'Read aloud: "Kids do not need to pick one grown-up job! Staying curious—drawing, counting, caring, building—opens lots of paths."',
        practiceActivity: 'Curiosity match (4 min): Match 4 everyday kid likes (animals, Lego, music, plants) to fun neighborhood helpers and jobs.',
        closingReflection: 'Point to one helper or hobby you feel curious about, or pass.',
        familyAtHomePrompt: 'Tell your child about two interesting jobs or skills people in your family or neighborhood do.'
      },
      '3-5': {
        warmUp: 'Partner brainstorm: "How many different real-world jobs use drawing, sports, cooking, or solving puzzles?"',
        scriptedPrompt: 'Read aloud: "Exploring interests builds transferable skills—curiosity, teamwork, and persistence—that fit many future paths. Stem: Someone who enjoys ___ could explore ___."',
        practiceActivity: 'Peer interview prep: Pairs choose 2 fictional community careers and draft 3 curious questions they would ask someone in that role.',
        closingReflection: 'Private stem: "One skill, club, or community role I would enjoy learning more about is ___."',
        familyAtHomePrompt: 'Ask together: "Who in our neighborhood or extended family has a cool trade or job we could ask about?"'
      }
    },
    30: {
      'K-2': {
        warmUp: 'Stretch arms up tall like a growing sunflower! Ask: "What felt tricky in September that feels easier now?"',
        scriptedPrompt: 'Read aloud: "Look how much our circle grew in calm tools, kind listening, and fair turns. You carry these tools into next year!"',
        practiceActivity: 'Growth Backpack sketch (4 min): Draw or point to 2 things for an imaginary backpack: 1 favorite calm tool and 1 proud skill you grew.',
        closingReflection: 'Share a quiet finger-clap celebration for our whole class, or smile to pass.',
        familyAtHomePrompt: 'Celebrate one big way your child grew in kindness, patience, or independence this school year.'
      },
      '3-5': {
        warmUp: 'Partner prompt: "If you could write one helpful tip card for incoming students starting your grade next fall, what would you share?"',
        scriptedPrompt: 'Read aloud: "Naming the skills, routines, and helpers that carried us through the year builds resilience for what comes next. Stem: One habit I am proud of building is ___."',
        practiceActivity: 'Peer reflection cards: Students create an optional 2-sentence "Advice for Next Year’s Class" card plus a private list of 2 strengths they are taking into summer.',
        closingReflection: 'Optional 1-word celebration checkout—or quiet thumbs-up to pass.',
        familyAtHomePrompt: 'Celebrate a favorite growth moment from this year and pick one fun routine to carry into summer.'
      }
    }
  };

  function normalizeBand(band) {
    var b = String(band || '6-8').trim();
    var low = b.toLowerCase().replace(/[–—]/g, '-');
    if (low === 'k-2' || low === 'k2' || low === 'primary') return 'K-2';
    if (low === '3-5' || low === '35' || low === 'upper-elementary' || low === 'upper_elementary') return '3-5';
    if (low === 'k-5' || low === 'k5' || low === 'elementary') return 'K-5';
    if (low === '9-12' || low === 'high') return '9-12';
    return '6-8';
  }

  function getBandInfo(band) {
    var b = normalizeBand(band);
    for (var i = 0; i < ALL_GRADE_BANDS.length; i++) {
      if (ALL_GRADE_BANDS[i].id === b) return ALL_GRADE_BANDS[i];
    }
    return GRADE_BANDS[1];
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
    var bandInfo = getBandInfo(band);
    var subMap = ELEMENTARY_SUBBAND_OVERRIDES[w] || null;
    var diff = (band === 'K-2' || band === '3-5')
      ? ((subMap && subMap[band]) || bp.bands['K-5'])
      : (bp.bands[band] || bp.bands['6-8']);
    var udlOptions = band === 'K-2'
      ? [
          'Show a picture card, hand gesture, or movement cue.',
          'Point, draw a quick symbol, or use AAC/communication board.',
          'Listen quietly or give a calm pass with full belonging.'
        ]
      : band === '3-5'
        ? [
            'Share with a partner or circle using the reflection stem.',
            'Write a short note, sketch, or point to an AAC/visual card kept privately.',
            'Observe quietly or pass politely with full belonging.'
          ]
        : [
            'Spoken or partner share using the sentence stem.',
            'Written note, sketch, or symbol/AAC selection kept privately.',
            'Quiet observation or polite pass with full belonging.'
          ];
    var lesson = {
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
      udlOptions: udlOptions,
      familyTopic: bp.familyTopic,
      familyAtHomePrompt: diff.familyAtHomePrompt
    };
    if (band === 'K-5' && subMap) {
      lesson.combinedOf = ['K-2', '3-5'];
      lesson.subBands = { 'K-2': subMap['K-2'], '3-5': subMap['3-5'] };
    }
    return lesson;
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
    var tier = opts && opts.sequence === 'regulation';
    var lesson = tier ? regulationLesson(weekNum, gradeBand) : getLesson(weekNum, gradeBand);
    if (!lesson) throw new Error('Invalid week or grade band');
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var schoolName = String(o.schoolName || '').trim();
    var headerSub = schoolName ? (escHtml(schoolName) + ' · ') : '';

    var phaseMins = lesson.durationMin <= 10 ? [2, 2, 4, 2] : [3, 4, lesson.durationMin - 9, 2];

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
      '<p class="meta"><span class="badge">Week ' + lesson.week + ' of ' + (tier ? 12 : 30) + '</span><span class="badge">' + escHtml(lesson.competencyName) + '</span><span class="badge">' + escHtml(lesson.gradeBandLabel) + '</span><span class="badge">' + lesson.durationMin + ' min</span></p>\n' +
      '<h1>' + escHtml(lesson.title) + '</h1>\n' +
      '<p class="meta">' + headerSub + '<strong>Theme:</strong> ' + escHtml(lesson.theme) + ' · <strong>AlloFlow Tool:</strong> ' + escHtml(lesson.linkedToolName) + ' (<code>#' + escHtml(lesson.linkedToolId) + '</code>)</p>\n' +
      '<div class="guard"><strong>Privacy &amp; Non-Scored Practice Guardrail:</strong> ' + escHtml(lesson.ppraGuardrail) + '</div>\n' +
      '<h2>1. Warm-Up Opener (' + phaseMins[0] + ' minutes)</h2>\n<p>' + escHtml(lesson.warmUp) + '</p>\n' +
      '<h2>2. Scripted Read-Aloud Framing (' + phaseMins[1] + ' minutes)</h2>\n<div class="box">' + escHtml(lesson.scriptedPrompt) + '</div>\n' +
      '<h2>3. Guided Practice Activity (' + phaseMins[2] + ' minutes)</h2>\n<p>' + escHtml(lesson.practiceActivity) + '</p>\n' +
      '<h2>4. Closing Reflection (' + phaseMins[3] + ' minutes)</h2>\n<p>' + escHtml(lesson.closingReflection) + '</p>\n' +
      '<h2>UDL Participation Choices (Offer All Three)</h2>\n<ul>' +
      lesson.udlOptions.map(function (u) { return '<li>' + escHtml(u) + '</li>'; }).join('') +
      '</ul>\n' +
      '<div class="box"><strong>' + (tier ? 'Staff guidance' : 'Family connection') + '</strong> · ' + escHtml(tier ? lesson.staff : lesson.familyAtHomePrompt) + '</div>\n' +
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
    var tier = opts && opts.sequence === 'regulation';
    var weeks = tier ? REGULATION.map(function (r, i) { return regulationLesson(i + 1, band); }) : listWeeks(band);
    var title = tier ? '12-Week Breathe · Regulation &amp; Coping' : '30-Week Scripted Advisory Scope &amp; Sequence';
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var bandInfo = getBandInfo(band);

    var rowsHtml = weeks.map(function (l) {
      return '<tr><td><strong>W' + l.week + '</strong></td><td>' + escHtml(tier ? l.warmUp : l.competencyName) + '</td><td><strong>' + escHtml(l.title) + '</strong><br><span class="sub">' + escHtml(tier ? l.practiceActivity : l.theme) + '</span></td><td>' + escHtml(l.linkedToolName) + '</td><td>' + escHtml(tier ? l.staff : l.familyAtHomePrompt) + '</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + title + ' (' + escHtml(bandInfo.label) + ')</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:12mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:14px auto;max-width:960px;line-height:1.4;font-size:12px}' +
      'h1{font-size:1.3rem;margin:0 0 4px}.meta{color:#334155;margin:0 0 10px}.sub{color:#475569;font-size:.88em}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #334155;padding:5px 7px;text-align:left;vertical-align:top}th{background:#eef3f8}tr{break-inside:avoid}' +
      '@media print{body{margin:0}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + title + ' — ' + escHtml(bandInfo.label) + '</h1>\n' +
      '<p class="meta">' + (tier ? 'Tier 3 · 15 minutes with a support adult each week. ' + escHtml(REGULATION_GUARD) : escHtml(bandInfo.cadence) + ' · All 5 CASEL Competencies (6 weeks each) · Non-scored Tier 1 routines · 12-language family letters.') + '</p>\n' +
      '<table><thead><tr><th>Wk</th><th>' + (tier ? 'Example' : 'CASEL area') + '</th><th>Lesson</th><th>AlloFlow tool</th><th>' + (tier ? 'Staff guidance' : 'Family conversation prompt') + '</th></tr></thead><tbody>\n' +
      rowsHtml +
      '\n</tbody></table>\n</body>\n</html>\n';
  }

  // Staff can map a practice to a tool without showing a protected workspace to the class.
  var TOOLS = {
    windowOfTolerance: 'Window of Tolerance', tipp: 'TIPP', somaticReset: 'Body & Breath Reset',
    thoughtRecord: 'CBT Thought Record', bigFeelings: 'Big Feelings', safety: 'Safety & Boundaries',
    behaviorLens: 'Behavior Lens (staff only)'
  };
  var REGULATION_GUARD = 'Use a fictional character with a familiar adult. Offer a pass, AAC and a quiet exit. Follow the learner’s existing support and safety plans. Never collect disclosures, require a body exercise or score feelings. If there is a safety concern, stop and follow school procedures.';
  // Weekly examples vary in context by band. Each step can be repeated or skipped with the support team.
  var REGULATION = [
    {
      title: 'A signal for help', tool: 'safety',
      scenes: ['A class puppet cannot find its group after lunch.', 'A new student cannot find the next classroom.', 'An intern misses the directions at a new work site.'],
      frame: 'It is okay to pause. We can ask a familiar adult for help by pointing, signing, showing a card or speaking.',
      practice: 'Choose a signal for “Please stay with me.” Take turns playing the helper. The helper can say, “I’m here. Would you like space or help with the next step?”',
      close: 'Show one way the character could reach a second helper if the first one is busy.',
      staff: 'Model where a trusted adult can be found. Arrange a backup helper and agree how adults will respond to the signal.'
    },
    {
      title: 'Notice a change in energy', tool: 'windowOfTolerance',
      scenes: ['A bear rushes in from the playground and drops three crayons.', 'A student comes straight from a loud assembly to quiet reading.', 'A student arrives from a busy shift and stares at a blank page.'],
      frame: 'Sometimes energy feels fast, slow or just right for the task. People can look alike on the outside and need different things.',
      practice: 'Imagine two ways the character might feel. Match each possibility to a choice. Try a quiet pause, a gentle stretch or asking for a smaller step.',
      close: 'What could a helper ask before guessing how the character feels?',
      staff: 'Sketch three energy levels. Avoid assigning a level from behavior alone. Agree on one optional support for each level.'
    },
    {
      title: 'Find a steady point', tool: 'somaticReset',
      scenes: ['A fox waits for a very loud bell to stop.', 'The lunchroom is busy and a student wants a quiet minute.', 'An announcement interrupts a student preparing to give a talk.'],
      frame: 'A steady sound, shape or surface can give our attention a place to rest. We can choose what feels comfortable and stop at any time.',
      practice: 'Pick a word to describe a nearby color, texture or sound. Imagine the character doing the same. Would they stay here, change places or ask for support?',
      close: 'Name or point to one steady thing the character could notice in a different room.',
      staff: 'Offer visual, tactile and sound options. Keep eyes open and movement optional. Model a change of setting if noticing becomes uncomfortable.'
    },
    {
      title: 'Make room for a pause', tool: 'tipp',
      scenes: ['A rabbit knocks over a tower just before show and tell.', 'A group has one minute left and the model breaks.', 'A deadline is close and a file will not open.'],
      frame: 'We can slow the moment down before choosing what to do. A pause can be as simple as looking at a line or letting a hand rest.',
      practice: 'Imagine tracing a small hill, up and down. If comfortable, let the breath move naturally. A character can also look at the hill or ask someone to wait.',
      close: 'Finish the sentence “Give me a moment so I can …” or choose a quiet pause.',
      staff: 'Use only a comfortable, optional pacing cue from TIPP. No breath holds, forced pacing, cold exposure or exertion. Model honoring a request to stop.'
    },
    {
      title: 'Choose a reset that fits', tool: 'somaticReset',
      scenes: ['A turtle curls up when the game changes.', 'A student feels stuck between two group tasks.', 'A student wants a moment before answering a difficult question.'],
      frame: 'A reset is a choice. The character might want more space, company or a smaller first step. The first choice can change.',
      practice: 'Pretend one option did not help. Play the helper and offer two other choices, then wait. Try a version that uses only pointing or a communication device.',
      close: 'Choose a signal for “something else, please.”',
      staff: 'Build a two-choice menu with an accessible stop or switch option. Make sure the options are actually available in this setting.'
    },
    {
      title: 'Separate a feeling from an action', tool: 'bigFeelings',
      scenes: ['Two friends both want the last blue pencil.', 'Two classmates both want to be the group leader.', 'A project partner changes a shared slide without asking.'],
      frame: 'A strong feeling can tell us that something matters. Even when a feeling is big, there can be more than one safe next move.',
      practice: 'Try two endings. The character can ask for a turn, wait with help or request a change. Which ending protects everyone’s space? What can the helper do?',
      close: 'Draw, say or sign one sentence the character could use to set a boundary.',
      staff: 'Model acknowledging the feeling before problem solving. Accept a break without requiring an explanation or immediate repair.'
    },
    {
      title: 'Check a first thought', tool: 'thoughtRecord',
      scenes: ['A puppy waves. Its friend walks past the window.', 'A student says hello but a classmate keeps walking.', 'A message about a group assignment has no reply yet.'],
      frame: 'We know what happened. We might have a guess about why. A guess can feel true even when some information is missing.',
      practice: 'Say one thing a camera could record. Then give two possible explanations. Ask a kind question that would help the character learn more.',
      close: 'Complete “I know … and I wonder …” for the character.',
      staff: 'Use a pretend example only. Keep real thought records private. Do not reinterpret a report of harm as a thinking error.'
    },
    {
      title: 'Change the setting', tool: 'behaviorLens',
      scenes: ['A puppet leaves the table when all the paints come out.', 'A group gets louder and one student leaves the table.', 'A student stops work when several instructions appear at once.'],
      frame: 'We can describe what happened without guessing a reason. A different setup may make the next step easier.',
      practice: 'Tell the story in order. What came first? What could someone see or hear? What happened next? Change one part of the setting and try the story again.',
      close: 'Choose a change the helper could offer. How would the helper check whether it helped?',
      staff: 'Behavior Lens is for authorized staff, off the projector. Rehearse an observable before, action and after sequence with this fiction only. Avoid inferring intent or entering a learner record.'
    },
    {
      title: 'Make a return plan', tool: 'windowOfTolerance',
      scenes: ['A mouse wants to rejoin a puzzle after a quiet break.', 'A student is ready to return to a group after a noisy transition.', 'A learner wants to return to a lab after taking a break.'],
      frame: 'A return can be small. We can ask what has changed, choose one manageable step and check again.',
      practice: 'Build a two-step return for the character. Start by asking what is next. Choose one job to try with a partner or on their own. Include a way to pause again.',
      close: 'Pick a phrase a helper could use to welcome the character back without asking why they left.',
      staff: 'Agree on a return cue adults can honor consistently. Model a smaller step and a second pause when returning is too much.'
    },
    {
      title: 'Ask for a repair', tool: 'bigFeelings',
      scenes: ['A puppet spills water on a friend’s picture.', 'Two teammates talk over each other and miss the instructions.', 'A team member submits an older version of a shared project.'],
      frame: 'A repair can help after a mistake. We can ask what would help, offer one action and respect the other person’s answer.',
      practice: 'Give the character two ways to help. Practice “Would it help if I …?” and a response that accepts “no” or “later.”',
      close: 'What is one kind thing the character can do while waiting?',
      staff: 'Keep contact and apologies voluntary. Allow a separate adult-supported response. Check that both people have space to decline.'
    },
    {
      title: 'Practice a backup plan', tool: 'safety',
      scenes: ['The quiet corner is in use during story time.', 'The usual check-in adult is away during a schedule change.', 'A student’s usual quiet workspace is closed during exams.'],
      frame: 'Plans sometimes change. A backup plan tells us who can help, what we can ask for and what we can do while we wait.',
      practice: 'Pick an available helper and rehearse one short request. Now imagine that helper is busy. Choose another adult or an agreed place to wait with support.',
      close: 'Point to, sketch or name the first step of plan B.',
      staff: 'Confirm the actual backup location and supervising adult before relying on them. Keep personal safety-plan details off the group display.'
    },
    {
      title: 'Carry a useful strategy forward', tool: 'thoughtRecord',
      scenes: ['A puppet joins a new class game.', 'A student starts a new club with an unfamiliar routine.', 'A learner tries a new course or work placement.'],
      frame: 'A skill can travel with us. We can notice a clue, try a choice, check how it went and ask for more support.',
      practice: 'Tell the story twice. First let the character use a familiar reset. Then change the setting and choose a backup. Let the character decide what to keep.',
      close: 'Finish “One thing to try next time is …” or silently choose a strategy to remember.',
      staff: 'Review which supports the learner chose with the team in private. Agree on one setting to practice in and one time to revisit the plan. Keep adult support available.'
    }
  ];

  function regulationLesson(week, band) {
    var r = REGULATION[Number(week) - 1];
    if (!r) throw new RangeError('Choose a week from 1 to 12.');
    var b = normalizeBand(band);
    var bandInfo = getBandInfo(b);
    var example = r.scenes[(b === 'K-5' || b === 'K-2' || b === '3-5') ? 0 : b === '9-12' ? 2 : 1];
    var duration = b === 'K-2' ? 10 : 15;
    var warmUpText = b === 'K-2'
      ? ('Picture cue: ' + example + ' Point or show a gentle signal for what might help.')
      : b === '3-5'
        ? ('Peer scenario: ' + example + ' Talk with a partner: what calm reset or adult support might help?')
        : (example + ' What might help in this moment?');
    return {
      week: Number(week), gradeBand: b, gradeBandLabel: bandInfo ? bandInfo.label : ('Grades ' + b), durationMin: duration,
      title: r.title, theme: 'Regulation and coping', competencyName: 'Tier 3 · Breathe',
      linkedToolId: r.tool, linkedToolName: TOOLS[r.tool], ppraGuardrail: REGULATION_GUARD,
      warmUp: warmUpText, scriptedPrompt: r.frame,
      practiceActivity: r.practice, closingReflection: r.close, staff: r.staff,
      udlOptions: ['Use a character or puppet.', 'Point, draw, sign or use AAC.', 'Observe quietly, pass or request a break.']
    };
  }

  // No props, cards or advance preparation. Each case stands on its own on the board.
  var CASES = [
    ['A student hurries into a quiet room after a noisy hallway. What might their energy feel like?', 'Imagine a fast, a low and a steady energy level. Match each to a helpful next step. Would the same step work for everyone?'],
    ['A character is about to try something new. Could they feel excited and worried at the same time?', 'Try three words for how the character might feel after a first try. Which word gives the most useful clue about what to offer?'],
    ['One teammate notices details. Another brings people together. Which strengths might a team need?', 'Imagine planning a welcome event. Give two characters different jobs that use their strengths. Explain your choices.'],
    ['A team wants to finish fast and also hear everyone. What matters to each person?', 'Find a plan that makes room for both speed and fairness. What might change if the group has more time?'],
    ['What is one steady thing a character might notice in a busy room?', 'Choose a shape, sound or texture to notice for a moment. You can also imagine a quiet place. How might a character return to a task?'],
    ['A bright ad promises “New shoes, instant friends!” What is it trying to make someone feel?', 'Separate a fact about the shoes from a promise about feelings. Design a more honest message for the same shoes.'],
    ['Two people finish a noisy game. One wants quiet. The other wants to move. What might each choose?', 'Offer a menu with three choices. Think about a quiet spot, help from someone or a gentle movement. Include a way to change choices.'],
    ['A character carries a backpack. Each new job adds a stone. What happens when the bag gets heavy?', 'Put three jobs in the bag. Decide which one could wait, which could be shared and which could start with one small step.'],
    ['A character wants an easier start tomorrow. What could be ready the night before?', 'Build a three-step plan that leaves room for rest. Now imagine the character shares a room. Which step might change?'],
    ['One person likes a little sound while reading. Another needs quiet. What could work for both?', 'Design two places to work in one room. Choose one change for sound, light or seating. How can people ask to switch?'],
    ['A student has a whole project to finish and a blank page. What is the smallest first step?', 'Plan a poster in three steps. Shrink the first step until someone could start it in one minute. Try saying it as a helpful direction.'],
    ['Someone says, “I can’t do this” after a first try. What could a teammate say?', 'Turn “It didn’t work” into a clue. Imagine two ways to try again and one question to ask for help.'],
    ['A teammate walks past without saying hello. What are two possible reasons?', 'Tell the moment from both points of view. Which details do you know? Write or say a question that could clear up the mix-up.'],
    ['There is an open seat, but the group keeps talking. Does the new person know they are welcome?', 'Make a welcome plan with an invitation, a choice of roles and a way to join later. Try the invitation with a partner or silently.'],
    ['Who might use captions on a video besides someone who cannot hear the sound?', 'Choose a busy hallway, a video or a game. Find one barrier and redesign it so more people can take part.'],
    ['A new teammate says their name. Someone is unsure how to pronounce it. What could they ask?', 'Practice asking how to say a name, listening and trying again. Think of a respectful way to respond to a correction.'],
    ['How many people might help one book reach a classroom shelf?', 'Trace three helpers along the way. Choose one and draft a thank-you that explains what they did and why it mattered.'],
    ['A shared table is covered with supplies. What would the next group need?', 'Create three steps to leave the table ready. Divide the work fairly and include a role someone could do while seated.'],
    ['A friend says, “I tried so hard and the model fell apart.” What could show you heard them?', 'Try a reply that repeats the main idea in your own words. Then ask an open question. How might that feel different from giving advice?'],
    ['Four people all want to lead the same project. What other jobs would help?', 'Plan a team challenge. Assign jobs for ideas, materials, time and sharing. Show how the roles could rotate.'],
    ['Two people reach for the last marker. What does each person need?', 'Give each character a chance to explain a need. Suggest two fair solutions and choose one both could try.'],
    ['A student cannot see the board. What would make a request clear and respectful?', 'Try a request that names a need and asks for one specific change. Create another way to make the same request without speaking.'],
    ['What happens when only the quickest speakers get a turn?', 'Plan a short conversation with thinking time, an option to write or point and a way to pass. Try the plan with a made-up topic.'],
    ['A friend wants to share a photo of a group. Whose permission matters?', 'Practice asking first. Give the friend two possible answers, including “no.” What can the friend do next that respects either answer?'],
    ['A classmate wants an answer right now. What might a short pause make possible?', 'Walk through a quick choice about joining a game. Pause, think of two options and choose a response that keeps everyone safe.'],
    ['A team can use all its supplies today or save some for tomorrow. What could happen next?', 'Compare each choice now and later. Find a third option that takes care of a need today and a need tomorrow.'],
    ['A character finds something valuable that belongs to someone else. What might make honesty hard?', 'Give the character two ways to return it safely. Rehearse what they could say to an adult if they feel unsure.'],
    ['A direction sounds confusing. What could a student ask for besides hearing it again?', 'Practice asking for a worked example, a picture or one step at a time. Choose a way to check that the new direction makes sense.'],
    ['Think of someone who likes drawing. How many different ways could they use that interest?', 'Choose an interest for a character. Connect it to a school task, a community role and one small thing to try next.'],
    ['A learner can do something now that once took a lot of help. What might have made the difference?', 'Pack an imaginary bag for the next challenge. Include one skill, one helpful person and one strategy worth trying again.']
  ];

  var STYLES = `/* Generated from packets_sel_scope_sequence.js for the strict Packets style policy. */
.af-advisory{display:grid;gap:.8rem;font-family:system-ui,sans-serif;line-height:1.5;text-align:start;padding-block:.8rem}
.af-advisory [hidden],.af-board [hidden]{display:none!important}
.af-advisory .af-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:.8rem}
.af-advisory label{display:grid;gap:.25rem;font-size:.92rem;font-weight:650;min-width:0}
.af-advisory select,.af-advisory button,.af-board button,.af-board a{font:inherit;padding:.58em .86em;border-radius:.55rem;min-height:44px;color:inherit;background:transparent;border:1px solid currentColor;cursor:pointer;max-width:100%;white-space:normal}
.af-advisory select{color:var(--ink,#132138);background:var(--surface,#fff);width:100%}
.af-advisory .af-actions,.af-board .af-controls{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}
.af-advisory .af-start,.af-board .af-next{background:#115e59;color:white;border-color:#115e59;font-weight:750}
.af-advisory .af-lesson{border-inline-start:4px solid #0d9488;padding:.65rem 1rem;background:rgba(13,148,136,.09);border-radius:0 .6rem .6rem 0}
.af-advisory p{margin:.25rem 0}
.af-advisory .af-staff{font-size:.94em}
.af-advisory button:hover,.af-board :is(button,a):hover{text-decoration:underline;text-underline-offset:.25em}
.af-board{--sea:#115e59;font:500 1rem/1.4 system-ui,sans-serif;background:#fbfaf4;color:#142b3b;display:flex;flex-direction:column;justify-content:space-between;gap:clamp(1rem,3vh,3rem);padding:clamp(1.1rem,4vmin,4rem) clamp(1rem,6vw,8rem);text-align:start;box-sizing:border-box;overflow-wrap:anywhere;isolation:isolate}
.af-board.af-live{position:fixed;inset:0;z-index:2147483647;width:100%;height:100%;overflow:auto;overscroll-behavior:contain}
.af-board .af-slide{display:flex;flex:1;flex-direction:column;gap:1.1rem}
.af-board.af-paper{min-height:100vh;min-height:100dvh;scroll-snap-align:start}
.af-board .af-topline,.af-board .af-bottom{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem}
.af-board .af-topline{font-size:clamp(1rem,1.85vw,2rem);font-weight:700;line-height:1.25;color:#315263}
.af-board .af-progress{display:flex;align-items:center;gap:.4rem;font-variant-numeric:tabular-nums;white-space:nowrap}
.af-board .af-tick{width:clamp(1.1rem,3vw,3rem);height:.45rem;border-radius:2rem;background:#c6d9d5}
.af-board .af-tick.af-done{background:var(--sea)}
.af-board .af-body{margin:auto 0;max-width:96rem}
.af-board .af-label{font-size:clamp(1.05rem,2.15vw,2.25rem);font-weight:780;color:var(--sea);margin:0 0 .8em;text-transform:uppercase;letter-spacing:.07em}
.af-board .af-prompt{font-size:clamp(1.55rem,min(4.1vw,6.4vh),5rem);font-weight:630;line-height:1.25;letter-spacing:-.024em;max-width:37ch;margin:0;text-wrap:pretty}
.af-board .af-long{font-size:clamp(1.4rem,min(3.4vw,5.6vh),4.25rem);max-width:46ch}
.af-board .af-bottom{padding-top:1.1rem;border-top:2px solid #b7d3ce;font-size:clamp(1rem,1.4vw,1.45rem)}
.af-board .af-foot{max-width:54ch;margin:0}
.af-board .af-controls{font-size:1rem;font-weight:720}
.af-board button[aria-disabled="true"]{color:#5a6672;border-style:dashed;cursor:default}
.af-advisory :focus-visible,.af-board :focus-visible{outline:3px solid #a16207;outline-offset:4px}
@media(forced-colors:active){.af-board .af-tick{border:1px solid CanvasText}.af-board .af-tick.af-done{border:4px solid Highlight}.af-board :focus-visible,.af-advisory :focus-visible{outline-color:Highlight}}
@media(prefers-reduced-motion:reduce){html{scroll-snap-type:none}*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
@media print{.af-board.af-paper{padding:4mm;min-height:0;height:165mm;gap:5mm;break-after:page;background:white;color:black}.af-board.af-paper:last-child{break-after:auto}.af-board .af-prompt,.af-board .af-long{font-size:24pt}.af-board .af-controls{display:none}.af-board .af-label,.af-board .af-topline{font-size:15pt}.af-board .af-bottom{font-size:12pt}}
`;
  var CLOSINGS = [
    'Which clue might tell the character to take a pause?', 'Which feeling word would help a listener understand?',
    'Which strength would you like to see on a team?', 'Which value did your plan protect?',
    'Choose a quiet way to bring attention back.', 'What question could you ask about the next ad you see?',
    'Pick one reset the character could use in a different place.', 'Which job would you help the character make smaller?',
    'Choose one step that might make tomorrow easier.', 'Which change would you offer first?',
    'Say the first tiny step in five words or fewer.', 'Finish “The next thing to try could be …”',
    'What could the character ask before making a guess?', 'Choose a welcoming phrase to remember.',
    'What is one change that could help several people?', 'Choose a kind way to ask how to say a name.',
    'Think of a helper and one detail you would thank them for.', 'Which small job makes a big difference?',
    'Choose one way to show you heard someone.', 'Which team role would you like to try?',
    'Choose a sentence that might help both people feel heard.', 'How could the character make the request without speaking?',
    'Which choice makes it easier for someone to join in?', 'Show a respectful way to accept a “no.”',
    'Pick one sentence that gives a person time to think.', 'Which question would help the team think about tomorrow?',
    'Who could the character ask for help?', 'Choose one way to check a confusing direction.',
    'What is one new use for the character’s interest?', 'Choose one thing from the imaginary bag to carry forward.'
  ];
  function slides(lesson) {
    var useDifferentiated = !!(lesson.staff || lesson.gradeBand === 'K-2' || lesson.gradeBand === '3-5');
    var pair = useDifferentiated ? [lesson.warmUp, lesson.practiceActivity] : CASES[lesson.week - 1];
    var frame = lesson.scriptedPrompt.replace(/^Read aloud:\s*/i, '').replace(/^"(.*)"$/, '$1');
    var close = useDifferentiated ? lesson.closingReflection : CLOSINGS[lesson.week - 1];
    var mins = lesson.durationMin <= 10 ? [2, 2, 4, 2] : [3, 4, lesson.durationMin - 9, 2];
    return [
      ['Warm-up', pair[0], mins[0]],
      ['Read-aloud frame', frame, mins[1]],
      ['Practice activity', pair[1], mins[2]],
      ['Closing choice', close, mins[3]]
    ].map(function (s) { return { phase: s[0], text: s[1], minutes: s[2] }; });
  }

  function slideBody(lesson, slide, index) {
    var marks = [0, 1, 2, 3].map(function (n) {
      return '<span aria-hidden="true" class="af-tick' + (n <= index ? ' af-done' : '') + '"></span>';
    }).join('');
    return '<div class="af-topline"><span>' + escHtml(lesson.title) +
      '</span><span class="af-progress">' + marks + ' &nbsp;' + (index + 1) + ' of 4</span></div>' +
      '<div class="af-body"><h2 class="af-label">' + slide.phase + ' · ' + slide.minutes + ' min</h2>' +
      '<p class="af-prompt' + (slide.text.length > 145 ? ' af-long' : '') + '">' + escHtml(slide.text) + '</p></div>';
  }
  var CHOICE = '<p class="af-foot">Use a made-up example. Speak, draw, point, listen or pass.</p>';

  function deckHtml(lesson) {
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">' +
      '<title>' + escHtml(lesson.title) + ' · Advisory</title><style>html{scroll-snap-type:y proximity}body{margin:0}@page{size:landscape;margin:12mm}' +
      STYLES + '</style></head><body><main>' + slides(lesson).map(function (slide, index) {
        return '<section class="af-board af-paper" tabindex="-1" id="slide-' + (index + 1) + '">' +
          slideBody(lesson, slide, index) + '<div class="af-bottom">' + CHOICE + '<nav class="af-controls" aria-label="Slides">' +
          (index ? '<a href="#slide-' + index + '">Back</a>' : '') +
          (index < 3 ? '<a class="af-next" href="#slide-' + (index + 2) + '">Next</a>' : '<a href="#slide-1">Start again</a>') +
          '</nav></div></section>';
      }).join('') + '</main></body></html>';
  }
  function selDom(doc, tag, attrs, children) {
    var node = doc.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'className') node.className = String(v);
        else if (k === 'textContent') node.textContent = String(v);
        else if (k === 'value') node.value = String(v);
        else if (k === 'checked') node.checked = !!v;
        else if (k === 'selected') node.selected = !!v;
        else if (k === 'multiple') node.multiple = !!v;
        else if (v === true) node.setAttribute(k, '');
        else node.setAttribute(k, String(v));
      });
    }
    if (children != null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (c) {
        if (c == null || c === false) return;
        if (typeof c === 'string' || typeof c === 'number') node.appendChild(doc.createTextNode(String(c)));
        else node.appendChild(c);
      });
    }
    return node;
  }
  function selSvg(doc, tag, attrs, text) {
    var node = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v != null) node.setAttribute(k, String(v));
      });
    }
    if (text != null) node.textContent = String(text);
    return node;
  }
  function renderSlideBodyDom(doc, target, lesson, slide, index) {
    var progress = selDom(doc, 'span', { className: 'af-progress' });
    [0, 1, 2, 3].forEach(function (n) {
      progress.appendChild(selDom(doc, 'span', {
        'aria-hidden': 'true',
        className: 'af-tick' + (n <= index ? ' af-done' : '')
      }));
    });
    progress.appendChild(doc.createTextNode(' \u00a0' + (index + 1) + ' of 4'));
    var topline = selDom(doc, 'div', { className: 'af-topline' }, [
      selDom(doc, 'span', { textContent: lesson.title }),
      progress
    ]);
    var bodyWrap = selDom(doc, 'div', { className: 'af-body' }, [
      selDom(doc, 'h2', { className: 'af-label', textContent: slide.phase + ' · ' + slide.minutes + ' min' }),
      selDom(doc, 'p', {
        className: 'af-prompt' + (slide.text.length > 145 ? ' af-long' : ''),
        textContent: slide.text
      })
    ]);
    target.replaceChildren(topline, bodyWrap);
  }
  function present(lesson, trigger) {
    var doc = trigger.ownerDocument, board = doc.createElement('section'), pages = slides(lesson);
    var index = 0, ended = false, wasFull = false;
    var before = doc.fullscreenElement;
    var parent = before || doc.body;
    board.className = 'af-board af-live';
    board.setAttribute('role', 'dialog');
    board.setAttribute('aria-modal', 'true');
    board.setAttribute('aria-label', 'Advisory slides. Use left and right arrows to move. Escape closes the slides.');
    board.tabIndex = -1;
    var body = selDom(doc, 'div', { className: 'af-slide', 'aria-live': 'polite', 'aria-atomic': 'true' });
    var backBtn = selDom(doc, 'button', { type: 'button', 'aria-keyshortcuts': 'ArrowLeft PageUp', textContent: 'Back' });
    var nextBtn = selDom(doc, 'button', { type: 'button', className: 'af-next', 'aria-keyshortcuts': 'ArrowRight PageDown', textContent: 'Next' });
    var exitBtn = selDom(doc, 'button', { type: 'button', 'aria-keyshortcuts': 'Escape', textContent: 'Exit' });
    var bottom = selDom(doc, 'div', { className: 'af-bottom' }, [
      selDom(doc, 'p', { className: 'af-foot', textContent: 'Use a made-up example. Speak, draw, point, listen or pass.' }),
      selDom(doc, 'div', { className: 'af-controls' }, [backBtn, nextBtn, exitBtn])
    ]);
    board.appendChild(body);
    board.appendChild(bottom);
    var buttons = board.querySelectorAll('button');
    var covered = Array.from(parent.children).filter(function (el) { return !el.hasAttribute('inert'); });
    covered.forEach(function (el) { el.setAttribute('inert', ''); });
    parent.appendChild(board);

    function show(n) {
      index = Math.max(0, Math.min(3, n));
      renderSlideBodyDom(doc, body, lesson, pages[index], index);
      buttons[0].setAttribute('aria-disabled', String(!index));
      buttons[1].textContent = index === 3 ? 'Finish' : 'Next';
      board.scrollTop = 0;
    }
    function close() {
      if (ended) return;
      ended = true;
      doc.removeEventListener('fullscreenchange', change);
      doc.removeEventListener('keydown', keys, true);
      if (doc.fullscreenElement === board && doc.exitFullscreen) {
        try { Promise.resolve(doc.exitFullscreen()).catch(function () {}); } catch (_) {}
      }
      board.remove();
      covered.forEach(function (el) { el.removeAttribute('inert'); });
      if (trigger.isConnected) trigger.focus();
    }
    function change() {
      if (doc.fullscreenElement === board) wasFull = true;
      else if (wasFull) close();
    }
    function keys(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      switch (e.key) {
        case 'ArrowRight': case 'PageDown': show(index + 1); break;
        case 'ArrowLeft': case 'PageUp': show(index - 1); break;
        case ' ': if (e.target && e.target.tagName === 'BUTTON') return; show(index + 1); break;
        case 'Home': show(0); break;
        case 'End': show(3); break;
        case 'Escape': close(); break;
        case 'Tab':
          var i = Array.prototype.indexOf.call(buttons, doc.activeElement);
          buttons[(i < 0 ? (e.shiftKey ? 2 : 0) : (i + (e.shiftKey ? 2 : 1)) % 3)].focus(); break;
        default: return;
      }
      e.preventDefault(); e.stopPropagation();
    }
    buttons[0].onclick = function () { show(index - 1); };
    buttons[1].onclick = function () { if (index === 3) close(); else show(index + 1); };
    buttons[2].onclick = close;
    doc.addEventListener('keydown', keys, true);
    doc.addEventListener('fullscreenchange', change);
    show(0);
    board.focus();
    // The same viewport-sized board works when embedded browsers deny full screen.
    if (!before && board.requestFullscreen) {
      try { Promise.resolve(board.requestFullscreen()).catch(function () {}); } catch (_) {}
    }
    return close;
  }

  function mount(node, openTool) {
    if (!node) return;
    var doc = node.ownerDocument, win = doc.defaultView;
    var prefix = openTool ? 'sel-hub-scope-' : 'sel-scope-';
    function makeSelect(key, label) {
      return selDom(doc, 'label', null, [label, selDom(doc, 'select', { id: prefix + key })]);
    }
    function makeButton(key, label, cls) {
      return selDom(doc, 'button', { type: 'button', className: cls || '', id: prefix + key, textContent: label });
    }
    function el(key) { return node.querySelector('#' + prefix + key); }
    function option(key, value, label) { el(key).appendChild(new win.Option(label, value)); }
    node.replaceChildren(
      selDom(doc, 'div', { className: 'af-advisory' }, [
        selDom(doc, 'div', { className: 'af-choices' }, [
          makeSelect('sequence', 'Sequence'),
          makeSelect('band', 'Grade band')
        ]),
        makeSelect('week', 'Week'),
        selDom(doc, 'div', { className: 'af-lesson' }, [
          selDom(doc, 'strong', { id: prefix + 'title' }),
          selDom(doc, 'p', { id: prefix + 'preview' }),
          selDom(doc, 'p', { className: 'af-staff', id: prefix + 'guidance' })
        ]),
        selDom(doc, 'div', { className: 'af-actions' }, [
          makeButton('present', 'Present', 'af-start'),
          makeButton('slides', 'Download four slides'),
          makeButton('dl-script', 'Teacher script'),
          makeButton('dl-pacing', 'Pacing guide'),
          makeButton('dl-ics', 'Download .ics calendar'),
          makeButton('tool', 'Open linked tool')
        ]),
        selDom(doc, 'p', { textContent: 'Use \u2190 and \u2192 to change slides and Esc to exit. Downloaded slides work offline with links and print one slide per page.' }),
        selDom(doc, 'div', { className: 'af-actions', id: prefix + 'family' }, [
          makeSelect('lang', 'Family letter language'),
          makeButton('dl-family', 'Download family letter')
        ]),
        selDom(doc, 'p', { role: 'status', id: prefix + 'status' })
      ])
    );

    option('sequence', 'advisory', 'Advisory · 30 weeks');
    option('sequence', 'regulation', 'Breathe · Tier 3 · 12 weeks');
    ALL_GRADE_BANDS.forEach(function (b) { option('band', b.id, b.label + ' · ' + b.durationMin + ' min'); });
    el('band').value = '6-8';
    listLanguages().forEach(function (l) { option('lang', l.code, l.nativeName + (l.code === 'en' ? '' : ' + English')); });
    var lesson, closeDeck;
    function tier() { return el('sequence').value === 'regulation'; }
    function current(w) { return (tier() ? regulationLesson : getLesson)(w, el('band').value); }
    function preview() {
      lesson = current(+el('week').value);
      el('title').textContent = lesson.title + ' · ' + lesson.durationMin + ' min';
      el('preview').textContent = slides(lesson)[0].text;
      el('guidance').textContent = 'Staff · ' + lesson.linkedToolName + '. ' + (lesson.staff || 'Sharing is optional. Use fictional examples and keep reflections private.');
      el('family').hidden = tier();
      el('tool').hidden = !openTool || lesson.linkedToolId === 'behaviorLens';
      el('tool').textContent = 'Open ' + lesson.linkedToolName;
      el('status').textContent = '';
    }
    function fillWeeks() {
      el('week').textContent = '';
      for (var i = 1; i <= (tier() ? REGULATION.length : WEEKLY_BLUEPRINTS.length); i++) {
        option('week', String(i), i + ' · ' + current(i).title);
      }
      preview();
    }
    el('sequence').onchange = fillWeeks;
    el('band').onchange = el('week').onchange = preview;
    fillWeeks();
    el('present').onclick = function () { closeDeck = present(lesson, this); };
    el('tool').onclick = function () {
      if (openTool && lesson.linkedToolId !== 'behaviorLens') openTool(lesson.linkedToolId, lesson.linkedToolName);
    };
    function save(key, make) {
      el(key).onclick = function () {
        var name = (tier() ? 'regulation-' : 'advisory-') + lesson.gradeBand + '-w' + lesson.week + '-' + key + (key === 'dl-family' ? '-' + el('lang').value : '') + '.html';
        var url, a;
        try {
          var html = make({ sequence: el('sequence').value });
          url = win.URL.createObjectURL(new win.Blob([html], { type: 'text/html;charset=utf-8' }));
          a = doc.createElement('a'); a.href = url; a.download = name;
          doc.body.appendChild(a); a.click();
          el('status').textContent = 'Download prepared. Open the HTML file in a browser to view or print it.';
        } catch (_) { el('status').textContent = 'The file could not be saved. Check browser downloads and try again.'; }
        finally {
          if (a) a.remove();
          if (url) win.setTimeout(function () { win.URL.revokeObjectURL(url); }, 30000);
        }
      };
    }
    save('slides', function () { return deckHtml(lesson); });
    save('dl-script', function (o) { return buildScriptedLessonGuideHtml(lesson.week, lesson.gradeBand, o); });
    save('dl-pacing', function (o) { return buildFullYearScopeTableHtml(lesson.gradeBand, o); });
    save('dl-family', function () { return buildFamilyLetterHtml(lesson.week, lesson.gradeBand, el('lang').value); });
    if (el('dl-ics')) {
      el('dl-ics').onclick = function () {
        var url, a;
        try {
          var ics = buildSchoolYearPacingIcs(el('band').value);
          var fname = 'alloflow-sel-pacing-' + normalizeBand(el('band').value).toLowerCase() + '.ics';
          url = win.URL.createObjectURL(new win.Blob([ics], { type: 'text/calendar;charset=utf-8' }));
          a = doc.createElement('a'); a.href = url; a.download = fname;
          doc.body.appendChild(a); a.click();
          el('status').textContent = 'Downloaded school-year SEL pacing calendar (' + fname + ').';
        } catch (_) {
          el('status').textContent = 'The calendar file could not be saved. Check browser downloads and try again.';
        } finally {
          if (a) a.remove();
          if (url) win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 30000);
        }
      };
    }
    return function () { if (closeDeck) closeDeck(); node.textContent = ''; };
  }

  // ── Tier 3 Daily Check-In / Check-Out (CICO) & Re-Entry Plan Companion ──────────
  // Strictly educational & behavioral routine support (zero PII, pseudonym/code only,
  // zero external network fetches, zero AI, non-clinical PPRA-aligned guardrails).
  var CICO_STORE_KEY = 'alloflow-sel-cico-draft/1';
  var CICO_PPRA_GUARDRAIL = 'Teacher & support-staff instructional and behavioral routine aid only — never a clinical, medical, or psychological diagnostic screener. Use a student pseudonym or code only (zero PII). Nothing leaves this device.';

  var CICO_GOAL_PRESETS = [
    { id: 'safe-body', label: 'Safe Body / Regulation Break', description: 'Uses safe space, calming tool, or agreed break signal before escalating.' },
    { id: 'respectful-comm', label: 'Respectful Communication', description: 'Uses calm words, AAC, pointing, or a break card to express needs.' },
    { id: 'on-task-start', label: 'On-Task Start', description: 'Starts classroom task within 2 minutes using checklist or adult check-in.' },
    { id: 'transition-calmly', label: 'Transition Calmly', description: 'Moves between activities or rooms safely with a visual cue or countdown.' },
    { id: 'ask-for-help', label: 'Ask for Help Early', description: 'Signals a trusted adult when stuck instead of shutting down or leaving.' },
    { id: 'follow-routine', label: 'Follow Classroom Routine', description: 'Follows First-Then steps and Check-In / Check-Out expectations.' },
    { id: 'kind-space', label: 'Respect Space & Materials', description: 'Keeps hands, feet, and classroom supplies safe for self and peers.' },
    { id: 'repair-return', label: 'Return & Repair Calmly', description: 'Rejoins class after a break and accepts a small re-entry step.' }
  ];

  var CICO_DEFAULT_PERIODS = [
    'Morning Check-In',
    'Period 1 · ELA',
    'Period 2 · Math',
    'Lunch / Recess',
    'Period 3 · Content',
    'Afternoon Check-Out'
  ];

  var CICO_SCALE = [
    { score: 0, label: '0 — Needed reset / frequent prompts' },
    { score: 1, label: '1 — Met with brief reminder' },
    { score: 2, label: '2 — Met independently' }
  ];

  var BREATHE_STRATEGIES = [
    { id: 'windowOfTolerance', name: 'Window of Tolerance', hash: '#windowOfTolerance', summary: 'Notice fast, low, or steady energy levels and choose a matching classroom support.' },
    { id: 'tipp', name: 'TIPP (Paced Calm-Down)', hash: '#tipp', summary: 'Optional gentle pacing and a brief structured pause to steady intensity before talking.' },
    { id: 'somaticReset', name: 'Somatic Reset', hash: '#somaticReset', summary: 'Ground attention using an optional visual anchor, tactile object, stretch, or natural breath.' },
    { id: 'safety', name: 'Safe Spot', hash: '#safety', summary: 'Move to an agreed quiet Safe Spot or signal a backup support adult for a short timed reset.' }
  ];

  var CICO_FAMILY_NOTES = {
    en: {
      dir: 'ltr', heading: 'Daily Check-In / Check-Out & Re-Entry Family Note',
      intro: 'Our team uses Check-In / Check-Out (CICO) as a positive daily encouragement routine—not a punishment or clinical evaluation. Each morning we review positive goals together, celebrate effort across the day, and end with a quick check-out.',
      goalsLabel: 'Daily Positive Goals', progressLabel: 'Daily Progress & Trend',
      reentryLabel: 'School Calm-Down & Re-Entry Plan',
      homePrompt: 'At home: Celebrate one bright spot from today and ask which calm reset tool felt most helpful.',
      privacyNote: 'Educational & behavioral routine support only (pseudonym/code used; never a clinical or psychological screener).'
    },
    es: {
      dir: 'ltr', heading: 'Nota Familiar Diaria de Check-In / Check-Out y Reingreso',
      intro: 'Nuestro equipo usa Check-In / Check-Out (CICO) como una rutina diaria positiva de apoyo—no como castigo ni evaluación clínica. Cada mañana repasamos metas positivas y celebramos el esfuerzo durante el día.',
      goalsLabel: 'Metas Positivas Diarias', progressLabel: 'Progreso Diario y Tendencia',
      reentryLabel: 'Plan de Calma y Reingreso en la Escuela',
      homePrompt: 'En casa: Celebre un logro positivo de hoy y pregunte qué herramienta de calma le ayudó más.',
      privacyNote: 'Solo apoyo educativo y de rutina escolar (se usa código/seudónimo; nunca es una evaluación clínica).'
    },
    fr: {
      dir: 'ltr', heading: 'Note Familiale Quotidienne Check-In / Check-Out et Retour en Classe',
      intro: 'Notre équipe utilise Check-In / Check-Out (CICO) comme routine positive d’encouragement—jamais comme punition ni évaluation clinique. Chaque matin, nous revoyons des objectifs positifs et célébrons les efforts.',
      goalsLabel: 'Objectifs Positifs du Jour', progressLabel: 'Progrès Quotidien et Tendance',
      reentryLabel: 'Plan d’Apaisement et de Retour en Classe',
      homePrompt: 'À la maison : Célébrez une réussite d’aujourd’hui et demandez quel outil de calme a été le plus utile.',
      privacyNote: 'Soutien éducatif et comportemental uniquement (code/pseudonyme utilisé ; jamais un dépistage clinique).'
    },
    pt: {
      dir: 'ltr', heading: 'Nota Familiar Diária de Check-In / Check-Out e Retorno',
      intro: 'Nossa equipe usa o Check-In / Check-Out (CICO) como uma rotina diária positiva de apoio—não como punição nem avaliação clínica. Todas as manhãs revisamos metas positivas e celebramos o esforço.',
      goalsLabel: 'Metas Positivas Diárias', progressLabel: 'Progresso Diário e Tendência',
      reentryLabel: 'Plano de Calma e Retorno na Escola',
      homePrompt: 'Em casa: Celebre um ponto positivo de hoje e pergunte qual ferramenta de calma ajudou mais.',
      privacyNote: 'Apenas apoio educacional e de rotina escolar (usa código/pseudônimo; nunca é triagem clínica).'
    },
    ar: {
      dir: 'rtl', heading: 'رسالة يومية للأسرة حول متابعة الصباح والمساء وخطة العودة الهادئة',
      intro: 'يستخدم فريقنا روتين المتابعة اليومية الإيجابية (CICO) لتشجيع الطالب ودعمه—وليس كعقاب أو تقييم طبي. نراجع كل صباح أهدافاً إيجابية ونحتفل بالجهد المبذول خلال اليوم.',
      goalsLabel: 'الأهداف الإيجابية اليومية', progressLabel: 'التقدم اليومي والاتجاه العام',
      reentryLabel: 'خطة التهدئة والعودة الهادئة في المدرسة',
      homePrompt: 'في المنزل: احتفل بنقطة إيجابية من اليوم واسأل عن أداة التهدئة التي كانت الأكثر فائدة.',
      privacyNote: 'دعم تعليمي وسلوكي مدرسي فقط (يُستخدم رمز تعريفي دون بيانات شخصية؛ وليس فحصاً سريرياً أبداً).'
    },
    so: {
      dir: 'ltr', heading: 'Warqadda Qoyska ee Check-In / Check-Out & Qorshaha Ku-soo-noqoshada',
      intro: 'Kooxdeennu waxay u isticmaashaa Check-In / Check-Out (CICO) hab maalinle ah oo dhiirrigelin wanaagsan ah—ma aha ciqaab ama baaritaan caafimaad. Subax kasta waxaan dib u eegnaa yoolal togan waxaana u dabbaaldeggaa dadaalka.',
      goalsLabel: 'Yoolalka Togan ee Maalinlaha', progressLabel: 'Horumarka Maalinlaha & Isbeddelka',
      reentryLabel: 'Qorshaha Xasilloonida & Ku-soo-noqoshada Iskuulka',
      homePrompt: 'Guriga: U dabbaaldeg hal guul oo maanta ah oo weydii qalabka nasashada ee ugu caawinta badnaa.',
      privacyNote: 'Taageero waxbarasho iyo caado dugsi oo keliya (koodh/naanays ayaa la adeegsadaa; marnaba ma aha baaritaan caafimaad).'
    },
    sw: {
      dir: 'ltr', heading: 'Ujumbe wa Kila Siku kwa Familia kuhusu CICO na Mpango wa Kurudi Darasani',
      intro: 'Timu yetu hutumia Check-In / Check-Out (CICO) kama utaratibu chanya wa kila siku wa kutia moyo—si adhabu wala tathmini ya kitabibu. Kila asubuhi tunapitia malengo chanya na kusherehekea juhudi.',
      goalsLabel: 'Malengo Chanya ya Kila Siku', progressLabel: 'Maendeleo ya Kila Siku na Mwenendo',
      reentryLabel: 'Mpango wa Utulivu na Kurudi Darasani',
      homePrompt: 'Nyumbani: Sherehekea jambo moja zuri la leo na uulize ni mbinu gani ya utulivu iliyosaidia zaidi.',
      privacyNote: 'Msaada wa kielimu na utaratibu wa shule pekee (msimbo hutumika; si uchunguzi wa kitabibu kamwe).'
    },
    ht: {
      dir: 'ltr', heading: 'Nòt Chak Jou pou Fanmi sou Check-In / Check-Out ak Plan Retounen',
      intro: 'Ekip nou an itilize Check-In / Check-Out (CICO) kòm yon woutin pozitif chak jou pou ankouraje elèv la—pa kòm pinisyon ni evalyasyon medikal. Chak maten nou revize objektif pozitif epi selebre efò.',
      goalsLabel: 'Objektif Pozitif Chak Jou', progressLabel: 'Pwogrè Chak Jou ak Tandans',
      reentryLabel: 'Plan Kalm ak Retounen nan Klas',
      homePrompt: 'Lakay: Selebre yon bon moman jodi a epi mande ki zouti kalm ki te pi itil.',
      privacyNote: 'Sipò edikatif ak woutin lekòl sèlman (yo itilize yon kòd; se pa janm yon egzamen klinik).'
    },
    vi: {
      dir: 'ltr', heading: 'Thông Báo Gia Đình Hằng Ngày Về CICO & Kế Hoạch Trở Lại Lớp',
      intro: 'Nhóm hỗ trợ sử dụng Check-In / Check-Out (CICO) như một thói quen khích lệ tích cực hằng ngày—không phải hình phạt hay đánh giá lâm sàng. Mỗi sáng chúng tôi cùng xem mục tiêu tích cực và ghi nhận nỗ lực.',
      goalsLabel: 'Mục Tiêu Tích Cực Hằng Ngày', progressLabel: 'Tiến Bộ Hằng Ngày & Xu Hướng',
      reentryLabel: 'Kế Hoạch Bình Tĩnh & Trở Lại Lớp',
      homePrompt: 'Tại nhà: Hãy chúc mừng một điểm sáng hôm nay và hỏi xem công cụ thư giãn nào hữu ích nhất.',
      privacyNote: 'Chỉ là hỗ trợ giáo dục và thói quen học đường (chỉ dùng mã định danh; không phải sàng lọc lâm sàng).'
    },
    zh: {
      dir: 'ltr', heading: '每日签到签退 (CICO) 与重返课堂计划家校沟通单',
      intro: '我们团队使用每日签到签退 (CICO) 作为正向鼓励的校园常规支持——绝非惩罚或临床评估。每天早晨我们共同回顾正向目标，并在一天中肯定学生的努力。',
      goalsLabel: '每日正向目标', progressLabel: '每日进展与趋势',
      reentryLabel: '校园平静调节与重返课堂计划',
      homePrompt: '家庭互动：肯定今天的一个闪光点，并温和询问哪种平静小工具最有帮助。',
      privacyNote: '仅限教育与校园常规支持（仅使用代号/代码，绝非临床或心理诊断筛查）。'
    },
    ln: {
      dir: 'ltr', heading: 'Mokanda ya Mokolo na Mokolo mpo na Mabota (CICO & Kozonga na Kelasi)',
      intro: 'Ekipi na biso esalelaka Check-In / Check-Out (CICO) lokola momesano ya kolendisa mokolo na mokolo—ezali etumbu te mpe ekizamɛ ya monganga te. Ntɔngɔ nyonso totalaka mikano ya malamu mpe tosepelaka na milende.',
      goalsLabel: 'Mikano ya Malamu ya Mokolo', progressLabel: 'Bokoli ya Mokolo na Mokolo',
      reentryLabel: 'Mwango ya Kimya mpe Kozonga na Kelasi',
      homePrompt: 'Na ndako: Sepelá na likambo moko ya malamu ya lelo mpe tuná esaleli nini ya kimya esalisaki mingi.',
      privacyNote: 'Lisungi ya kelasi mpe momesano kaka (kombo ya kode esalelami; ezali ekizamɛ ya monganga te).'
    },
    rw: {
      dir: 'ltr', heading: 'Ubutumwa bwa Buri Munsi ku Muryango kuri CICO & Gahunda yo Kugaruka mu Ishuri',
      intro: 'Itsinda ryacu rikoresha Check-In / Check-Out (CICO) nk’uburyo bwiza bwo gutera imbaraga buri munsi—atari igihano cyangwa isuzuma ry’ubuvuzi. Buri gitondo dusubiramo intego nziza kandi tugashimira imbaraga.',
      goalsLabel: 'Intego Nziza za Buri Munsi', progressLabel: 'Iterambere rya Buri Munsi',
      reentryLabel: 'Gahunda yo Gutuza no Kugaruka mu Ishuri',
      homePrompt: 'Mu rugo: Ishimire ikintu kimwe cyiza cy’uyu munsi kandi ubaze igikoresho cyo gutuza cyafashije cyane.',
      privacyNote: 'Ubufasha bw’uburezi n’imigenzereze yo ku ishuri gusa (hakoreshwa kode; si isuzuma ry’ubuvuzi na rimwe).'
    },
    fa: {
      dir: 'rtl', heading: 'یادداشت روزانه خانواده درباره بررسی صبح و عصر (CICO) و برنامه بازگشت آرام',
      intro: 'تیم مدرسه ما از برنامه روزانه بررسی صبح و عصر (CICO) به عنوان یک روش مثبت و تشویقی استفاده می‌کند—نه تنبیه و نه ارزیابی پزشکی. هر صبح هدف‌های مثبت را مرور می‌کنیم و در طول روز تلاش دانش‌آموز را تحسین می‌کنیم.',
      goalsLabel: 'هدف‌های مثبت روزانه', progressLabel: 'پیشرفت روزانه و روند',
      reentryLabel: 'برنامه آرام‌سازی و بازگشت آرام در مدرسه',
      homePrompt: 'در خانه: یک نکته مثبت امروز را تحسین کنید و بپرسید کدام ابزار آرام‌سازی بیشتر کمک کرد.',
      privacyNote: 'فقط حمایت آموزشی و روال مدرسه است (تنها از کد استفاده می‌شود؛ هرگز ارزیابی بالینی نیست).'
    },
    rn: {
      dir: 'ltr', heading: 'Ubutumwa bwa Buri Munsi ku Muryango kuri CICO & Gahunda yo Kugaruka mw’Ishure',
      intro: 'Umugwi wacu ukoresha Check-In / Check-Out (CICO) nk’uburyo bwiza bwo kuremesha umwana buri munsi—si igihano canke isuzuma ry’ubuvuzi. Buri gitondo dusubiramwo intumbero nziza kandi tukashima umwete.',
      goalsLabel: 'Intumbero Nziza za Buri Munsi', progressLabel: 'Iterambere rya Buri Munsi',
      reentryLabel: 'Gahunda yo Gutuza no Kugaruka mw’Ishure',
      homePrompt: 'Muhira: Shimira ikintu kimwe ciza c’uyu munsi kandi ubaze igikoresho co gutuza cafashije cane.',
      privacyNote: 'Imfashanyo y’ivyigwa n’ingendo yo mw’ishure gusa (hakoreshwa ikode; si isuzuma ry’ubuvuzi na rimwe).'
    },
    ps: {
      dir: 'rtl', heading: 'د سهار او مازدیګر کتنې (CICO) او ارام بېرته راستنېدو ورځنۍ کورنۍ یادونه',
      intro: 'زموږ د ښوونځي ډله د ورځنۍ کتنې (CICO) مثبت هڅوونکی معمول کاروي—دا نه سزا ده او نه طبي ارزونه. هر سهار مثبت هدفونه مرور کوو او د ورځې په اوږدو کې هڅه ستایو.',
      goalsLabel: 'ورځني مثبت هدفونه', progressLabel: 'ورځنی پرمختګ او بهیر',
      reentryLabel: 'په ښوونځي کې د ارامېدو او بېرته راستنېدو پلان',
      homePrompt: 'په کور کې: د نن ورځې یوه مثبته بریا وستایئ او وپوښتئ چې د ارامېدو کومه وسیله تر ټولو ګټوره وه.',
      privacyNote: 'یوازې ښوونیز او د ښوونځي د معمول ملاتړ دی (کوډ کارول کېږي؛ هېڅکله طبي یا کلینیکي معاینه نه ده).'
    },
    uk: {
      dir: 'ltr', heading: 'Щоденна пам’ятка для родини: Check-In / Check-Out (CICO) і план спокійного повернення',
      intro: 'Наша шкільна команда використовує Check-In / Check-Out (CICO) як позитивну щоденну рутину підтримки—не покарання і не клінічну оцінку. Щоранку ми разом переглядаємо позитивні цілі й відзначаємо старання протягом дня.',
      goalsLabel: 'Щоденні позитивні цілі', progressLabel: 'Щоденний прогрес і динаміка',
      reentryLabel: 'Шкільний план заспокоєння та повернення до класу',
      homePrompt: 'Удома: похваліть за один світлий момент дня і запитайте, який інструмент заспокоєння допоміг найбільше.',
      privacyNote: 'Лише освітня та шкільна підтримка рутини (використовується код; ніколи не є клінічним скринінгом).'
    },
    ru: {
      dir: 'ltr', heading: 'Ежедневная памятка для семьи: Check-In / Check-Out (CICO) и план спокойного возвращения',
      intro: 'Наша школьная команда использует Check-In / Check-Out (CICO) как позитивную ежедневную рутину поддержки—не наказание и не клиническую оценку. Каждое утро мы вместе просматриваем позитивные цели и отмечаем старание в течение дня.',
      goalsLabel: 'Ежедневные позитивные цели', progressLabel: 'Ежедневный прогресс и динамика',
      reentryLabel: 'Школьный план успокоения и возвращения в класс',
      homePrompt: 'Дома: отметьте один положительный момент сегодняшнего дня и спросите, какой способ успокоения помог больше всего.',
      privacyNote: 'Только образовательная и школьная поддержка рутины (используется код; никогда не является клиническим скринингом).'
    },
    hi: {
      dir: 'ltr', heading: 'दैनिक चेक-इन / चेक-आउट (CICO) और शांत वापसी पारिवारिक सूचना',
      intro: 'हमारी स्कूल टीम Check-In / Check-Out (CICO) को एक सकारात्मक दैनिक प्रोत्साहन दिनचर्या के रूप में उपयोग करती है—यह कोई सज़ा या चिकित्सीय मूल्यांकन नहीं है। हर सुबह हम सकारात्मक लक्ष्य देखते हैं और दिन भर के प्रयास की सराहना करते हैं।',
      goalsLabel: 'दैनिक सकारात्मक लक्ष्य', progressLabel: 'दैनिक प्रगति और रुझान',
      reentryLabel: 'स्कूल शांत होने और कक्षा में वापसी की योजना',
      homePrompt: 'घर पर: आज के किसी एक अच्छे पल की सराहना करें और पूछें कि शांत होने का कौन-सा तरीका सबसे उपयोगी रहा।',
      privacyNote: 'केवल शैक्षिक और विद्यालयीन दिनचर्या सहायता (कोड का उपयोग होता है; यह कभी चिकित्सीय जांच नहीं है)।'
    },
    bn: {
      dir: 'ltr', heading: 'দৈনিক চেক-ইন / চেক-আউট (CICO) ও শান্তভাবে ফিরে আসার পারিবারিক বার্তা',
      intro: 'আমাদের স্কুল দল Check-In / Check-Out (CICO)-কে ইতিবাচক দৈনিক উৎসাহমূলক রুটিন হিসেবে ব্যবহার করে—এটি কোনো শাস্তি বা চিকিৎসাবিষয়ক মূল্যায়ন নয়। প্রতিদিন সকালে আমরা ইতিবাচক লক্ষ্য দেখি এবং সারাদিনের প্রচেষ্টার প্রশংসা করি।',
      goalsLabel: 'দৈনিক ইতিবাচক লক্ষ্য', progressLabel: 'দৈনিক অগ্রগতি ও ধারা',
      reentryLabel: 'স্কুলে শান্ত হওয়া ও শ্রেণিকক্ষে ফেরার পরিকল্পনা',
      homePrompt: 'বাড়িতে: আজকের একটি ভালো দিকের প্রশংসা করুন এবং জিজ্ঞেস করুন শান্ত হওয়ার কোন উপায়টি সবচেয়ে বেশি সাহায্য করেছে।',
      privacyNote: 'শুধু শিক্ষামূলক ও স্কুল রুটিন সহায়তা (কোড ব্যবহৃত হয়; কখনোই চিকিৎসাবিষয়ক পরীক্ষা নয়)।'
    },
    ur: {
      dir: 'rtl', heading: 'روزانہ چیک اِن / چیک آؤٹ (CICO) اور پُرسکون واپسی کا خاندانی نوٹ',
      intro: 'ہماری اسکول ٹیم Check-In / Check-Out (CICO) کو ایک مثبت روزانہ حوصلہ افزائی معمول کے طور پر استعمال کرتی ہے—یہ کوئی سزا یا طبی جانچ نہیں ہے۔ ہر صبح ہم مثبت اہداف کا جائزہ لیتے ہیں اور دن بھر کی کوشش کو سراہتے ہیں۔',
      goalsLabel: 'روزانہ مثبت اہداف', progressLabel: 'روزانہ پیش رفت اور رجحان',
      reentryLabel: 'اسکول میں پُرسکون ہونے اور کلاس میں واپسی کا منصوبہ',
      homePrompt: 'گھر پر: آج کے کسی ایک مثبت پہلو کی تعریف کریں اور پوچھیں کہ پُرسکون ہونے کا کون سا طریقہ سب سے زیادہ مددگار رہا۔',
      privacyNote: 'صرف تعلیمی اور اسکول کے معمول کی معاونت (کوڈ استعمال ہوتا ہے؛ یہ کبھی طبی یا کلینیکل اسکریننگ نہیں ہے)۔'
    },
    ne: {
      dir: 'ltr', heading: 'दैनिक चेक-इन / चेक-आउट (CICO) र शान्त पुनरागमन पारिवारिक सूचना',
      intro: 'हाम्रो विद्यालय टोलीले Check-In / Check-Out (CICO) लाई सकारात्मक दैनिक प्रोत्साहन अभ्यासका रूपमा प्रयोग गर्छ—यो सजाय वा चिकित्सकीय मूल्याङ्कन होइन। हरेक बिहान हामी सकारात्मक लक्ष्य हेर्छौँ र दिनभरिको प्रयासको प्रशंसा गर्छौँ।',
      goalsLabel: 'दैनिक सकारात्मक लक्ष्यहरू', progressLabel: 'दैनिक प्रगति र प्रवृत्ति',
      reentryLabel: 'विद्यालयमा शान्त हुने र कक्षामा फर्कने योजना',
      homePrompt: 'घरमा: आजको एउटा सकारात्मक पक्षको प्रशंसा गर्नुहोस् र शान्त हुने कुन तरिका सबैभन्दा उपयोगी भयो भनी सोध्नुहोस्।',
      privacyNote: 'शैक्षिक तथा विद्यालय दैनिकी सहयोग मात्र (कोड प्रयोग गरिन्छ; यो कहिल्यै चिकित्सकीय परीक्षण होइन)।'
    },
    ko: {
      dir: 'ltr', heading: '매일 체크인/체크아웃(CICO) 및 차분한 복귀 가정 안내',
      intro: '우리 학교 팀은 Check-In / Check-Out(CICO)을 긍정적인 매일의 격려 루틴으로 활용합니다. 이는 처벌이나 임상 평가가 아닙니다. 매일 아침 긍정적 목표를 함께 확인하고 하루 동안의 노력을 격려합니다.',
      goalsLabel: '매일 긍정적 목표', progressLabel: '일일 진행 상황 및 추이',
      reentryLabel: '학교 진정 및 수업 복귀 계획',
      homePrompt: '가정에서: 오늘의 긍정적인 순간 하나를 칭찬해 주시고 어떤 진정 도구가 가장 도움이 되었는지 물어봐 주세요.',
      privacyNote: '교육 및 학교 생활 루틴 지원 전용입니다(코드명만 사용하며 임상·심리 선별검사가 아닙니다).'
    },
    tl: {
      dir: 'ltr', heading: 'Pang-araw-araw na Tala sa Pamilya para sa CICO at Plano ng Pagbabalik sa Klase',
      intro: 'Ginagamit ng aming pangkat ang Check-In / Check-Out (CICO) bilang positibong pang-araw-araw na suporta—hindi parusa o klinikal na pagsusuri. Tuwing umaga, binabalikan namin ang positibong layunin at pinupuri ang pagsisikap.',
      goalsLabel: 'Positibong Layunin sa Araw-araw', progressLabel: 'Pang-araw-araw na Pag-unlad',
      reentryLabel: 'Plano sa Pagpapakalma at Pagbabalik sa Klase',
      homePrompt: 'Sa bahay: Purihin ang isang magandang nangyari ngayon at itanong kung aling paraan ng pagpapakalma ang pinakakatulong.',
      privacyNote: 'Suportang pang-edukasyon at gawi sa paaralan lamang (code lamang ang gamit; hindi kailanman klinikal na pagsusuri).'
    }
  };

  var CICO_LANGUAGES = [
    { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
    { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr' },
    { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr' },
    { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl' },
    { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr' },
    { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr' },
    { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr' },
    { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr' },
    { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr' },
    { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr' },
    { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr' },
    { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl' },
    { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr' },
    { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl' },
    { code: 'uk', name: 'Ukrainian', nativeName: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', dir: 'ltr' },
    { code: 'ru', name: 'Russian', nativeName: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439', dir: 'ltr' },
    { code: 'hi', name: 'Hindi', nativeName: '\u0939\u093f\u0928\u094d\u0926\u0940', dir: 'ltr' },
    { code: 'bn', name: 'Bengali', nativeName: '\u09ac\u09be\u0982\u09b2\u09be', dir: 'ltr' },
    { code: 'ur', name: 'Urdu', nativeName: '\u0627\u0631\u062f\u0648', dir: 'rtl' },
    { code: 'ne', name: 'Nepali', nativeName: '\u0928\u0947\u092a\u093e\u0932\u0940', dir: 'ltr' },
    { code: 'ko', name: 'Korean', nativeName: '\ud55c\uad6d\uc5b4', dir: 'ltr' },
    { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog', dir: 'ltr' }
  ];

  function listCicoLanguages() {
    return CICO_LANGUAGES.map(function (l) {
      return { code: l.code, name: l.name, nativeName: l.nativeName, dir: l.dir };
    });
  }

  function getCicoLanguage(code) {
    var c = String(code || 'en').trim().toLowerCase();
    for (var i = 0; i < CICO_LANGUAGES.length; i++) {
      if (CICO_LANGUAGES[i].code === c) return CICO_LANGUAGES[i];
    }
    return CICO_LANGUAGES[0];
  }

  function sanitizeCicoCode(raw) {
    var s = String(raw == null ? '' : raw)
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '')
      .replace(/\b\d{3}[-.\s]?\d{2,3}[-.\s]?\d{4}\b/g, '')
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 32);
    return s || 'Student-A';
  }

  function todayIsoDate() {
    try {
      var d = new Date();
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    } catch (_) {
      return '2026-01-01';
    }
  }

  function defaultCicoState() {
    var goals = CICO_GOAL_PRESETS.slice(0, 4).map(function (g) {
      return { id: g.id, label: g.label, description: g.description };
    });
    var periods = CICO_DEFAULT_PERIODS.slice();
    var ratings = periods.map(function () {
      return goals.map(function () { return 2; });
    });
    return {
      studentCode: 'Cedar-4',
      date: todayIsoDate(),
      targetPct: 80,
      goals: goals,
      periods: periods,
      ratings: ratings,
      history: [
        { date: 'Day 1', label: 'Day 1', earned: 32, possible: 48, pct: 67, goalMet: false, goalBreakdown: 'Safe Body 75%; Respectful Comm 67%; On-Task 58%; Transition 67%' },
        { date: 'Day 2', label: 'Day 2', earned: 36, possible: 48, pct: 75, goalMet: false, goalBreakdown: 'Safe Body 83%; Respectful Comm 75%; On-Task 67%; Transition 75%' },
        { date: 'Day 3', label: 'Day 3', earned: 40, possible: 48, pct: 83, goalMet: true, goalBreakdown: 'Safe Body 92%; Respectful Comm 83%; On-Task 75%; Transition 83%' },
        { date: 'Day 4', label: 'Day 4', earned: 42, possible: 48, pct: 88, goalMet: true, goalBreakdown: 'Safe Body 92%; Respectful Comm 92%; On-Task 83%; Transition 83%' }
      ],
      reEntryPlan: {
        earlyCues: 'Pacing, covering ears, head down on desk, or pausing before transitions',
        strategies: ['windowOfTolerance', 'somaticReset', 'safety'],
        adultRole: 'Check-In Advisor / Paraprofessional',
        breakSignal: 'Flip green/blue desk card or tap Break symbol on AAC board',
        safeSpot: 'Classroom Quiet Corner (or Room 104 Reset Table)',
        resetMinutes: 4,
        reEntrySteps: [
          'Adult offers a calm, private greeting without asking for a public explanation.',
          'Student points to current energy level and picks a 1-step starter task.',
          'Confirm next check-in time and celebrate smooth re-entry.'
        ],
        familyLang: 'en'
      }
    };
  }

  function normalizeCicoConfig(input) {
    var def = defaultCicoState();
    var src = input && typeof input === 'object' ? input : {};
    var studentCode = sanitizeCicoCode(src.studentCode || def.studentCode);
    var targetPct = Math.max(50, Math.min(100, Math.round(Number(src.targetPct) || 80)));
    var date = String(src.date || def.date).trim().slice(0, 20) || def.date;

    var rawGoals = Array.isArray(src.goals) && src.goals.length ? src.goals : def.goals;
    var goals = rawGoals.slice(0, 4).map(function (g, idx) {
      if (typeof g === 'string') {
        var found = CICO_GOAL_PRESETS.filter(function (p) { return p.id === g || p.label === g; })[0];
        return found
          ? { id: found.id, label: found.label, description: found.description }
          : { id: 'goal-' + (idx + 1), label: g.trim().slice(0, 64) || ('Goal ' + (idx + 1)), description: '' };
      }
      return {
        id: String((g && g.id) || ('goal-' + (idx + 1))).slice(0, 40),
        label: String((g && g.label) || ('Goal ' + (idx + 1))).trim().slice(0, 64),
        description: String((g && g.description) || '').trim().slice(0, 140)
      };
    }).filter(function (g) { return !!g.label; });
    while (goals.length < 3) {
      var fallbackGoal = CICO_GOAL_PRESETS[goals.length];
      goals.push({ id: fallbackGoal.id, label: fallbackGoal.label, description: fallbackGoal.description });
    }

    var rawPeriods = Array.isArray(src.periods) && src.periods.length ? src.periods : def.periods;
    var periods = rawPeriods.slice(0, 8).map(function (p, idx) {
      return String(p || ('Period ' + (idx + 1))).trim().slice(0, 40) || ('Period ' + (idx + 1));
    });
    if (periods.length < 1) periods = def.periods.slice();

    var rawRatings = Array.isArray(src.ratings) ? src.ratings : [];
    var ratings = periods.map(function (_p, pi) {
      var row = Array.isArray(rawRatings[pi]) ? rawRatings[pi] : [];
      return goals.map(function (_g, gi) {
        var v = Number(row[gi]);
        if (v === 0 || v === 1 || v === 2) return v;
        return 2;
      });
    });

    var history = Array.isArray(src.history)
      ? src.history.slice(-14).map(function (h, idx) {
          var earned = Math.max(0, Math.round(Number(h && h.earned) || 0));
          var possible = Math.max(1, Math.round(Number(h && h.possible) || (periods.length * goals.length * 2)));
          var pct = (h && h.pct != null && !isNaN(Number(h.pct)))
            ? Math.max(0, Math.min(100, Math.round(Number(h.pct))))
            : Math.round((earned / possible) * 100);
          return {
            date: String((h && h.date) || ('Day ' + (idx + 1))).trim().slice(0, 20),
            label: String((h && h.label) || (h && h.date) || ('Day ' + (idx + 1))).trim().slice(0, 20),
            earned: earned,
            possible: possible,
            pct: pct,
            goalMet: pct >= targetPct,
            goalBreakdown: String((h && h.goalBreakdown) || '').trim().slice(0, 240)
          };
        })
      : [];

    var rp = src.reEntryPlan && typeof src.reEntryPlan === 'object' ? src.reEntryPlan : {};
    var validStratIds = BREATHE_STRATEGIES.map(function (s) { return s.id; });
    var chosenStrats = Array.isArray(rp.strategies)
      ? rp.strategies.filter(function (id) { return validStratIds.indexOf(id) >= 0; })
      : def.reEntryPlan.strategies.slice();
    if (!chosenStrats.length) chosenStrats = ['windowOfTolerance', 'safety'];

    var steps = Array.isArray(rp.reEntrySteps)
      ? rp.reEntrySteps.map(function (st) { return String(st || '').trim().slice(0, 160); }).filter(Boolean).slice(0, 5)
      : def.reEntryPlan.reEntrySteps.slice();
    if (!steps.length) steps = def.reEntryPlan.reEntrySteps.slice();

    var langCode = String(rp.familyLang || 'en').trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(CICO_FAMILY_NOTES, langCode)) langCode = 'en';

    return {
      studentCode: studentCode,
      date: date,
      targetPct: targetPct,
      goals: goals,
      periods: periods,
      ratings: ratings,
      history: history,
      reEntryPlan: {
        earlyCues: String(rp.earlyCues || def.reEntryPlan.earlyCues).trim().slice(0, 240),
        strategies: chosenStrats,
        adultRole: String(rp.adultRole || def.reEntryPlan.adultRole).trim().slice(0, 80),
        breakSignal: String(rp.breakSignal || def.reEntryPlan.breakSignal).trim().slice(0, 160),
        safeSpot: String(rp.safeSpot || def.reEntryPlan.safeSpot).trim().slice(0, 120),
        resetMinutes: Math.max(1, Math.min(15, Math.round(Number(rp.resetMinutes) || def.reEntryPlan.resetMinutes))),
        reEntrySteps: steps,
        familyLang: langCode
      }
    };
  }

  function computeCicoDailyStats(config) {
    var cfg = normalizeCicoConfig(config);
    var earned = 0;
    var possible = cfg.periods.length * cfg.goals.length * 2;
    var goalEarned = cfg.goals.map(function () { return 0; });
    var goalPossible = cfg.periods.length * 2;
    var perPeriod = cfg.periods.map(function (pLabel, pi) {
      var pEarned = 0;
      var pPossible = cfg.goals.length * 2;
      cfg.goals.forEach(function (_g, gi) {
        var score = cfg.ratings[pi] ? Number(cfg.ratings[pi][gi]) || 0 : 0;
        pEarned += score;
        goalEarned[gi] += score;
        earned += score;
      });
      return {
        label: pLabel,
        earned: pEarned,
        possible: pPossible,
        pct: pPossible > 0 ? Math.round((pEarned / pPossible) * 100) : 0
      };
    });
    var perGoal = cfg.goals.map(function (g, gi) {
      return {
        id: g.id,
        label: g.label,
        earned: goalEarned[gi],
        possible: goalPossible,
        pct: goalPossible > 0 ? Math.round((goalEarned[gi] / goalPossible) * 100) : 0
      };
    });
    var pct = possible > 0 ? Math.round((earned / possible) * 100) : 0;
    return {
      earned: earned,
      possible: possible,
      pct: pct,
      targetPct: cfg.targetPct,
      goalMet: pct >= cfg.targetPct,
      perGoal: perGoal,
      perPeriod: perPeriod,
      goalBreakdown: perGoal.map(function (g) { return g.label + ' ' + g.pct + '%'; }).join('; ')
    };
  }

  function computeCicoTrend(config) {
    var cfg = normalizeCicoConfig(config);
    var daily = computeCicoDailyStats(cfg);
    var pts = cfg.history.map(function (h) {
      return {
        date: h.date,
        label: h.label || h.date,
        earned: h.earned,
        possible: h.possible,
        pct: h.pct,
        goalMet: h.pct >= cfg.targetPct,
        goalBreakdown: h.goalBreakdown || ''
      };
    });
    var hasToday = pts.some(function (p) { return p.date === cfg.date; });
    if (!hasToday) {
      pts.push({
        date: cfg.date,
        label: 'Today',
        earned: daily.earned,
        possible: daily.possible,
        pct: daily.pct,
        goalMet: daily.goalMet,
        goalBreakdown: daily.goalBreakdown
      });
    }
    var sum = pts.reduce(function (acc, p) { return acc + p.pct; }, 0);
    var avg = pts.length ? Math.round(sum / pts.length) : 0;
    var daysMet = pts.filter(function (p) { return p.goalMet; }).length;
    var direction = 'steady';
    if (pts.length >= 2) {
      var delta = pts[pts.length - 1].pct - pts[0].pct;
      if (delta >= 5) direction = 'improving';
      else if (delta <= -5) direction = 'needs-support';
    }
    return {
      points: pts,
      averagePct: avg,
      daysMet: daysMet,
      totalDays: pts.length,
      direction: direction
    };
  }

  function buildCicoTrendSvg(points, targetPct) {
    var pts = Array.isArray(points) && points.length ? points.slice(-10) : [{ label: 'Today', pct: 0, goalMet: false }];
    var target = Math.max(50, Math.min(100, Math.round(Number(targetPct) || 80)));
    var W = 440;
    var H = 156;
    var padL = 36;
    var padR = 16;
    var padT = 18;
    var padB = 30;
    var chartW = W - padL - padR;
    var chartH = H - padT - padB;
    var yFor = function (pct) { return Math.round(padT + chartH - (Math.max(0, Math.min(100, pct)) / 100) * chartH); };
    var targetY = yFor(target);
    var slotW = chartW / Math.max(1, pts.length);
    var barW = Math.max(14, Math.min(34, Math.floor(slotW * 0.56)));

    var bars = [];
    var lineCoords = [];
    var dots = [];
    var labels = [];

    pts.forEach(function (p, i) {
      var pct = Math.max(0, Math.min(100, Math.round(Number(p.pct) || 0)));
      var cx = Math.round(padL + slotW * i + slotW / 2);
      var bx = Math.round(cx - barW / 2);
      var by = yFor(pct);
      var bh = Math.max(2, (padT + chartH) - by);
      var met = pct >= target;
      var fill = met ? '#0f766e' : '#b45309';
      bars.push('<rect x="' + bx + '" y="' + by + '" width="' + barW + '" height="' + bh + '" rx="3" fill="' + fill + '" fill-opacity="0.28" stroke="' + fill + '" stroke-width="1.5"/>');
      lineCoords.push(cx + ',' + by);
      dots.push('<circle cx="' + cx + '" cy="' + by + '" r="4" fill="' + fill + '" stroke="#ffffff" stroke-width="1.5"/>');
      labels.push('<text x="' + cx + '" y="' + Math.max(12, by - 6) + '" text-anchor="middle" font-size="10" font-weight="700" font-family="system-ui,sans-serif" fill="#1e293b">' + pct + '%</text>');
      labels.push('<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" font-family="system-ui,sans-serif" fill="#334155">' + escHtml(String(p.label || ('D' + (i + 1))).slice(0, 10)) + '</text>');
    });

    var gridLines = [0, 50, 100].map(function (g) {
      var gy = yFor(g);
      return '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="#cbd5e1" stroke-width="1"/>' +
        '<text x="' + (padL - 5) + '" y="' + (gy + 3) + '" text-anchor="end" font-size="9" font-family="system-ui,sans-serif" fill="#475569">' + g + '%</text>';
    }).join('');

    var targetLine = '<line x1="' + padL + '" y1="' + targetY + '" x2="' + (W - padR) + '" y2="' + targetY + '" stroke="#1e3a5f" stroke-width="1.5" stroke-dasharray="5,4"/>' +
      '<text x="' + (W - padR) + '" y="' + Math.max(11, targetY - 4) + '" text-anchor="end" font-size="9.5" font-weight="700" font-family="system-ui,sans-serif" fill="#1e3a5f">Goal ' + target + '%</text>';

    var poly = pts.length >= 2
      ? '<polyline fill="none" stroke="#1e3a5f" stroke-width="2" points="' + lineCoords.join(' ') + '"/>'
      : '';

    var ariaDesc = 'Multi-day CICO trend: ' + pts.map(function (p) { return (p.label || p.date) + ' ' + p.pct + '%'; }).join(', ') + '. Target ' + target + '%.';

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="156" role="img" focusable="false" aria-label="' + escHtml(ariaDesc) + '">' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>' +
      gridLines + targetLine + bars.join('') + poly + dots.join('') + labels.join('') +
      '</svg>';
  }

  function buildCicoTrendSvgDom(doc, points, targetPct) {
    var pts = Array.isArray(points) && points.length ? points.slice(-10) : [{ label: 'Today', pct: 0, goalMet: false }];
    var target = Math.max(50, Math.min(100, Math.round(Number(targetPct) || 80)));
    var W = 440, H = 156, padL = 36, padR = 16, padT = 18, padB = 30;
    var chartW = W - padL - padR, chartH = H - padT - padB;
    var yFor = function (pct) { return Math.round(padT + chartH - (Math.max(0, Math.min(100, pct)) / 100) * chartH); };
    var targetY = yFor(target);
    var slotW = chartW / Math.max(1, pts.length);
    var barW = Math.max(14, Math.min(34, Math.floor(slotW * 0.56)));
    var ariaDesc = 'Multi-day CICO trend: ' + pts.map(function (p) { return (p.label || p.date) + ' ' + p.pct + '%'; }).join(', ') + '. Target ' + target + '%.';
    var svg = selSvg(doc, 'svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      width: '100%',
      height: '156',
      role: 'img',
      focusable: 'false',
      'aria-label': ariaDesc
    });
    svg.appendChild(selSvg(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 1 }));
    [0, 50, 100].forEach(function (g) {
      var gy = yFor(g);
      svg.appendChild(selSvg(doc, 'line', { x1: padL, y1: gy, x2: W - padR, y2: gy, stroke: '#cbd5e1', 'stroke-width': 1 }));
      svg.appendChild(selSvg(doc, 'text', { x: padL - 5, y: gy + 3, 'text-anchor': 'end', 'font-size': 9, 'font-family': 'system-ui,sans-serif', fill: '#475569' }, g + '%'));
    });
    svg.appendChild(selSvg(doc, 'line', { x1: padL, y1: targetY, x2: W - padR, y2: targetY, stroke: '#1e3a5f', 'stroke-width': 1.5, 'stroke-dasharray': '5,4' }));
    svg.appendChild(selSvg(doc, 'text', { x: W - padR, y: Math.max(11, targetY - 4), 'text-anchor': 'end', 'font-size': 9.5, 'font-weight': 700, 'font-family': 'system-ui,sans-serif', fill: '#1e3a5f' }, 'Goal ' + target + '%'));
    var lineCoords = [];
    var dotNodes = [];
    var labelNodes = [];
    pts.forEach(function (p, i) {
      var pct = Math.max(0, Math.min(100, Math.round(Number(p.pct) || 0)));
      var cx = Math.round(padL + slotW * i + slotW / 2);
      var bx = Math.round(cx - barW / 2);
      var by = yFor(pct);
      var bh = Math.max(2, (padT + chartH) - by);
      var fill = pct >= target ? '#0f766e' : '#b45309';
      svg.appendChild(selSvg(doc, 'rect', { x: bx, y: by, width: barW, height: bh, rx: 3, fill: fill, 'fill-opacity': 0.28, stroke: fill, 'stroke-width': 1.5 }));
      lineCoords.push(cx + ',' + by);
      dotNodes.push(selSvg(doc, 'circle', { cx: cx, cy: by, r: 4, fill: fill, stroke: '#ffffff', 'stroke-width': 1.5 }));
      labelNodes.push(selSvg(doc, 'text', { x: cx, y: Math.max(12, by - 6), 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, 'font-family': 'system-ui,sans-serif', fill: '#1e293b' }, pct + '%'));
      labelNodes.push(selSvg(doc, 'text', { x: cx, y: H - 10, 'text-anchor': 'middle', 'font-size': 10, 'font-family': 'system-ui,sans-serif', fill: '#334155' }, String(p.label || ('D' + (i + 1))).slice(0, 10)));
    });
    if (pts.length >= 2) {
      svg.appendChild(selSvg(doc, 'polyline', { fill: 'none', stroke: '#1e3a5f', 'stroke-width': 2, points: lineCoords.join(' ') }));
    }
    dotNodes.forEach(function (n) { svg.appendChild(n); });
    labelNodes.forEach(function (n) { svg.appendChild(n); });
    return svg;
  }

  function csvFormulaGuard(value) {
    var raw = String(value == null ? '' : value);
    var needsGuard = /^[=+\-@\t\r]/.test(raw) || /^[\s]*[=+\-@]/.test(raw);
    var s = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (needsGuard) {
      s = "'" + s;
    }
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function buildCicoTrendCsv(config) {
    var cfg = normalizeCicoConfig(config);
    var trend = computeCicoTrend(cfg);
    var stratNames = cfg.reEntryPlan.strategies.map(function (id) {
      var found = BREATHE_STRATEGIES.filter(function (s) { return s.id === id; })[0];
      return found ? found.name : id;
    }).join('; ');

    var header = ['StudentCode', 'DayLabel', 'Date', 'TargetPct', 'EarnedPoints', 'PossiblePoints', 'DailyPct', 'GoalMet', 'GoalBreakdown', 'BreatheStrategies'];
    var rows = [header.map(csvFormulaGuard).join(',')];
    trend.points.forEach(function (p) {
      rows.push([
        cfg.studentCode,
        p.label,
        p.date,
        String(cfg.targetPct),
        String(p.earned),
        String(p.possible),
        String(p.pct),
        p.goalMet ? 'Yes' : 'No',
        p.goalBreakdown || '',
        stratNames
      ].map(csvFormulaGuard).join(','));
    });
    return rows.join('\r\n') + '\r\n';
  }

  function buildCicoBaselineSummary(config) {
    var cfg = normalizeCicoConfig(config);
    var daily = computeCicoDailyStats(cfg);
    var trend = computeCicoTrend(cfg);
    var sortedGoals = daily.perGoal.slice().sort(function (a, b) { return b.pct - a.pct; });
    var topGoal = sortedGoals[0];
    var growthGoal = sortedGoals[sortedGoals.length - 1];
    var stratNames = cfg.reEntryPlan.strategies.map(function (id) {
      var found = BREATHE_STRATEGIES.filter(function (s) { return s.id === id; })[0];
      return found ? found.name : id;
    });

    var lines = [
      'TIER 3 CICO & RE-ENTRY BEHAVIORAL ROUTINE BASELINE (PSEUDONYM-ONLY · READY FOR BEHAVIOR LENS / PLAAFP)',
      'Student Code: ' + cfg.studentCode + ' | Date: ' + cfg.date + ' | Daily Goal Target: ' + cfg.targetPct + '%',
      'Current Day Performance: ' + daily.earned + ' / ' + daily.possible + ' points (' + daily.pct + '%) — ' + (daily.goalMet ? 'Met daily target' : 'Approaching target'),
      'Multi-Day Trend (' + trend.totalDays + ' days tracked): Average ' + trend.averagePct + '% | Target met on ' + trend.daysMet + ' of ' + trend.totalDays + ' days | Trend: ' + trend.direction,
      'Goal-by-Goal Breakdown: ' + daily.perGoal.map(function (g) { return g.label + ' (' + g.earned + '/' + g.possible + ', ' + g.pct + '%)'; }).join('; '),
      'Observed Strength: ' + (topGoal ? (topGoal.label + ' at ' + topGoal.pct + '%') : 'Consistent participation') + ' | Priority Support Area: ' + (growthGoal ? (growthGoal.label + ' at ' + growthGoal.pct + '%') : 'Transition pacing'),
      'Breathe Regulation Supports: ' + stratNames.join(', '),
      'Structured Re-Entry Plan: Early observable cues (' + cfg.reEntryPlan.earlyCues + '); Signal (' + cfg.reEntryPlan.breakSignal + '); Safe Spot (' + cfg.reEntryPlan.safeSpot + ', ~' + cfg.reEntryPlan.resetMinutes + ' min); Check-In Adult Role (' + cfg.reEntryPlan.adultRole + ').',
      'Re-Entry Steps: ' + cfg.reEntryPlan.reEntrySteps.map(function (st, idx) { return (idx + 1) + ') ' + st; }).join(' '),
      'Guardrail Note: ' + CICO_PPRA_GUARDRAIL
    ];
    return lines.join('\n');
  }

  function buildCicoPrintableHtml(config, opts) {
    var cfg = normalizeCicoConfig(config);
    var daily = computeCicoDailyStats(cfg);
    var trend = computeCicoTrend(cfg);
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var schoolName = String(o.schoolName || '').trim();
    var svgTrend = buildCicoTrendSvg(trend.points, cfg.targetPct);
    var langNote = CICO_FAMILY_NOTES[cfg.reEntryPlan.familyLang] || CICO_FAMILY_NOTES.en;
    var enNote = CICO_FAMILY_NOTES.en;
    var bilingual = cfg.reEntryPlan.familyLang !== 'en';
    var langMeta = getCicoLanguage(cfg.reEntryPlan.familyLang);

    var stratItemsHtml = cfg.reEntryPlan.strategies.map(function (id) {
      var st = BREATHE_STRATEGIES.filter(function (b) { return b.id === id; })[0];
      if (!st) return '';
      return '<li><strong>' + escHtml(st.name) + '</strong> (<code>' + escHtml(st.hash) + '</code>): ' + escHtml(st.summary) + '</li>';
    }).filter(Boolean).join('');

    var goalHeaders = cfg.goals.map(function (g) {
      return '<th>' + escHtml(g.label) + '</th>';
    }).join('');

    var matrixRows = cfg.periods.map(function (pLabel, pi) {
      var cells = cfg.goals.map(function (_g, gi) {
        var score = cfg.ratings[pi] ? cfg.ratings[pi][gi] : 2;
        var chips = [0, 1, 2].map(function (n) {
          return '<span class="sc' + (score === n ? ' on' : '') + '">' + n + '</span>';
        }).join(' ');
        return '<td class="c">' + chips + '</td>';
      }).join('');
      var pStat = daily.perPeriod[pi];
      return '<tr><td><strong>' + escHtml(pLabel) + '</strong></td>' + cells + '<td class="c"><strong>' + pStat.earned + '/' + pStat.possible + '</strong></td></tr>';
    }).join('');

    var goalFooter = daily.perGoal.map(function (g) {
      return '<td class="c"><strong>' + g.earned + '/' + g.possible + ' (' + g.pct + '%)</strong></td>';
    }).join('');

    function renderFamilyBox(note, code, includeEnglishDetails) {
      return '<section class="fam-col" lang="' + escHtml(code) + '" dir="' + escHtml(note.dir || 'ltr') + '">' +
        '<h3>' + escHtml(note.heading) + '</h3>' +
        '<p>' + escHtml(note.intro) + '</p>' +
        '<p><strong>' + escHtml(note.goalsLabel) + ':</strong> ' + escHtml(cfg.goals.map(function (g) { return g.label; }).join(' · ')) + '</p>' +
        '<p><strong>' + escHtml(note.progressLabel) + ':</strong> ' + daily.earned + '/' + daily.possible + ' (' + daily.pct + '% — ' + (daily.goalMet ? 'Goal Met' : ('Target ' + cfg.targetPct + '%')) + ')</p>' +
        '<p><strong>' + escHtml(note.reentryLabel) + ':</strong> ' + escHtml(cfg.reEntryPlan.safeSpot) + ' (' + cfg.reEntryPlan.resetMinutes + ' min) · ' + escHtml(cfg.reEntryPlan.breakSignal) + '</p>' +
        '<p class="prompt">' + escHtml(note.homePrompt) + '</p>' +
        (includeEnglishDetails ? '' : '<p dir="ltr" class="sub"><em>Language: ' + escHtml(langMeta.name) + ' (' + escHtml(langMeta.nativeName) + ')</em></p>') +
        '<p class="sub">' + escHtml(note.privacyNote) + '</p>' +
        '</section>';
    }

    var familySection = bilingual
      ? ('<div class="bilingual-grid">' + renderFamilyBox(langNote, cfg.reEntryPlan.familyLang, false) + renderFamilyBox(enNote, 'en', true) + '</div>')
      : renderFamilyBox(enNote, 'en', true);

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Tier 3 Daily CICO Point Sheet &amp; Re-Entry Plan — ' + escHtml(cfg.studentCode) + '</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:11mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:12px auto;max-width:860px;line-height:1.42;font-size:12.5px}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1rem;margin:12px 0 6px;color:#1e3a5f;border-bottom:1.5px solid #1e3a5f;padding-bottom:2px}h3{font-size:.95rem;margin:0 0 5px;color:#1e3a5f}' +
      '.meta{font-size:.86rem;color:#334155;margin:0 0 8px}.badge{display:inline-block;border:1px solid #1e3a5f;border-radius:4px;padding:1px 7px;font-weight:700;font-size:.8rem;margin-right:6px}' +
      '.met{background:#ecfdf5;border-color:#0f766e;color:#0f766e}.guard{border-left:4px solid #0f766e;background:#f0fdfa;padding:7px 10px;margin:8px 0;font-size:.82rem}' +
      'table{width:100%;border-collapse:collapse;margin:6px 0}th,td{border:1px solid #334155;padding:5px 6px;text-align:left;vertical-align:middle}th{background:#eef3f8}.c{text-align:center}' +
      '.sc{display:inline-block;width:20px;height:20px;line-height:18px;border:1px solid #64748b;border-radius:50%;font-size:.78rem;margin:0 1px}.sc.on{background:#1e3a5f;color:#fff;border-color:#1e3a5f;font-weight:700}' +
      '.box{border:1px solid #94a3b8;background:#f8fafc;border-radius:6px;padding:8px 11px;margin:8px 0}.checkin-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}' +
      '.bilingual-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.fam-col{border:1px solid #94a3b8;border-radius:6px;padding:9px 11px;background:#fff}' +
      '.prompt{font-weight:600;color:#0f766e}.sub{font-size:.8rem;color:#475569}ul,ol{margin:4px 0;padding-left:18px}li{margin:2px 0}' +
      '@media print{body{margin:0}.box,.fam-col{break-inside:avoid}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>Tier 3 Daily Check-In / Check-Out (CICO) &amp; Re-Entry Plan</h1>\n' +
      '<p class="meta">' + (schoolName ? (escHtml(schoolName) + ' · ') : '') +
      '<span class="badge">Code: ' + escHtml(cfg.studentCode) + '</span>' +
      '<span class="badge">Date: ' + escHtml(cfg.date) + '</span>' +
      '<span class="badge">Daily Target: ' + cfg.targetPct + '%</span>' +
      '<span class="badge' + (daily.goalMet ? ' met' : '') + '">Today: ' + daily.earned + '/' + daily.possible + ' (' + daily.pct + '% ' + (daily.goalMet ? '✓ Goal Met' : 'In Progress') + ')</span></p>\n' +
      '<div class="guard"><strong>Educational Routine &amp; Privacy Guardrail:</strong> ' + escHtml(CICO_PPRA_GUARDRAIL) + '</div>\n' +
      '<div class="checkin-row"><div class="box"><strong>Morning Check-In</strong><br>Adult Role: ' + escHtml(cfg.reEntryPlan.adultRole) + '<br>Ready / Materials / Plan Reviewed: ☐ Yes &nbsp; Initials: ______</div>' +
      '<div class="box"><strong>Afternoon Check-Out</strong><br>Total Points: ' + daily.earned + ' / ' + daily.possible + ' (' + daily.pct + '%) &nbsp; Target Met: ' + (daily.goalMet ? '☑ Yes ☐ Almost' : '☐ Yes ☐ Almost') + '<br>Celebration / Home Note Sent: ☐ Yes &nbsp; Initials: ______</div></div>\n' +
      '<h2>1. Daily CICO Point Sheet (Scale: 0 = Reset/Frequent Prompts · 1 = Met with Reminder · 2 = Met Independently)</h2>\n' +
      '<table><thead><tr><th>Period / Routine</th>' + goalHeaders + '<th class="c">Period Total</th></tr></thead><tbody>' +
      matrixRows +
      '</tbody><tfoot><tr><th>Goal Total</th>' + goalFooter + '<th class="c">' + daily.earned + '/' + daily.possible + ' (' + daily.pct + '%)</th></tr></tfoot></table>\n' +
      '<h2>2. Multi-Day CICO Progress Trend (' + trend.daysMet + ' of ' + trend.totalDays + ' Days Met · Avg ' + trend.averagePct + '%)</h2>\n' +
      '<div class="box">' + svgTrend + '</div>\n' +
      '<h2>3. Structured Re-Entry &amp; AlloFlow Breathe Regulation Plan</h2>\n' +
      '<div class="box">' +
      '<p><strong>Early Observable Cues:</strong> ' + escHtml(cfg.reEntryPlan.earlyCues) + '</p>' +
      '<p><strong>Agreed Break Signal:</strong> ' + escHtml(cfg.reEntryPlan.breakSignal) + ' &nbsp;|&nbsp; <strong>Safe Spot:</strong> ' + escHtml(cfg.reEntryPlan.safeSpot) + ' (~' + cfg.reEntryPlan.resetMinutes + ' min)</p>' +
      '<p><strong>Linked AlloFlow Breathe Strategies:</strong></p><ul>' + stratItemsHtml + '</ul>' +
      '<p><strong>Warm Re-Entry Steps:</strong></p><ol>' + cfg.reEntryPlan.reEntrySteps.map(function (st) { return '<li>' + escHtml(st) + '</li>'; }).join('') + '</ol>' +
      '</div>\n' +
      '<h2>4. Family Partnership Communication Note (' + escHtml(langMeta.name) + ')</h2>\n' +
      familySection + '\n' +
      '</body>\n</html>\n';
  }

  function mountCico(node) {
    if (!node) return null;
    var doc = node.ownerDocument;
    var win = doc.defaultView;
    var state;

    function loadDraft() {
      var def = defaultCicoState();
      try {
        var raw = win && win.localStorage ? win.localStorage.getItem(CICO_STORE_KEY) : null;
        if (!raw) return def;
        var parsed = JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        return normalizeCicoConfig(parsed);
      } catch (_) {
        return def;
      }
    }

    function saveDraft() {
      try {
        if (!win || !win.localStorage) return;
        var safeCopy = Object.assign({}, state, { studentCode: 'Cedar-4' });
        win.localStorage.setItem(CICO_STORE_KEY, JSON.stringify(safeCopy));
      } catch (_) {}
    }

    state = loadDraft();

    function downloadText(content, filename, mime) {
      var url, a;
      try {
        url = win.URL.createObjectURL(new win.Blob([content], { type: mime }));
        a = doc.createElement('a');
        a.href = url;
        a.download = filename;
        doc.body.appendChild(a);
        a.click();
        return true;
      } catch (_) {
        return false;
      } finally {
        if (a) a.remove();
        if (url) win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 30000);
      }
    }

    function setStatus(msg) {
      var elStatus = node.querySelector('#cico-status');
      if (elStatus) elStatus.textContent = msg;
    }

    function render() {
      state = normalizeCicoConfig(state);
      var daily = computeCicoDailyStats(state);
      var trend = computeCicoTrend(state);
      var selectedGoalIds = state.goals.map(function (g) { return g.id; });

      var goalPills = selDom(doc, 'div', { className: 'pill-list', id: 'cico-goal-pills' }, CICO_GOAL_PRESETS.map(function (g) {
        var checked = selectedGoalIds.indexOf(g.id) >= 0;
        return selDom(doc, 'label', { className: 'pill' }, [
          selDom(doc, 'input', { type: 'checkbox', 'data-cico-goal': g.id, checked: checked }),
          ' ',
          selDom(doc, 'span', { className: 'pill-name', textContent: g.label })
        ]);
      }));

      var ratingGrid = selDom(doc, 'div', { id: 'cico-rating-grid' }, state.periods.map(function (pLabel, pi) {
        var pStat = daily.perPeriod[pi];
        var rowChildren = [selDom(doc, 'strong', { textContent: pLabel + ' (' + pStat.earned + '/' + pStat.possible + ')' })];
        state.goals.forEach(function (g, gi) {
          var val = state.ratings[pi] ? state.ratings[pi][gi] : 2;
          var rateSel = selDom(doc, 'select', { 'data-cico-rate-p': pi, 'data-cico-rate-g': gi }, [
            selDom(doc, 'option', { value: '0', selected: val === 0, textContent: '0 · Reset' }),
            selDom(doc, 'option', { value: '1', selected: val === 1, textContent: '1 · Reminder' }),
            selDom(doc, 'option', { value: '2', selected: val === 2, textContent: '2 · Independent' })
          ]);
          rateSel.value = String(val);
          rowChildren.push(selDom(doc, 'label', null, [g.label, rateSel]));
        });
        return selDom(doc, 'div', { className: 'af-choices', 'data-cico-period-row': pi }, rowChildren);
      }));

      var stratPills = selDom(doc, 'div', { className: 'pill-list', id: 'cico-strat-pills' }, BREATHE_STRATEGIES.map(function (st) {
        var on = state.reEntryPlan.strategies.indexOf(st.id) >= 0;
        return selDom(doc, 'label', { className: 'pill' }, [
          selDom(doc, 'input', { type: 'checkbox', 'data-cico-strat': st.id, checked: on }),
          ' ',
          selDom(doc, 'span', { className: 'pill-name', textContent: st.name })
        ]);
      }));

      var langSelect = selDom(doc, 'select', { id: 'cico-lang' }, listCicoLanguages().map(function (l) {
        return selDom(doc, 'option', {
          value: l.code,
          selected: state.reEntryPlan.familyLang === l.code,
          textContent: l.nativeName + (l.code === 'en' ? '' : ' + English')
        });
      }));
      langSelect.value = state.reEntryPlan.familyLang;

      var stepsArea = selDom(doc, 'textarea', { id: 'cico-steps', rows: '3', textContent: state.reEntryPlan.reEntrySteps.join('\n') });
      stepsArea.value = state.reEntryPlan.reEntrySteps.join('\n');

      node.replaceChildren(
        selDom(doc, 'div', { className: 'af-advisory', 'data-cico-companion': 'true' }, [
          selDom(doc, 'div', { className: 'af-lesson' }, [
            selDom(doc, 'strong', { textContent: 'Educational & Behavioral Routine Aid (Non-Clinical)' }),
            selDom(doc, 'p', { className: 'af-staff', textContent: CICO_PPRA_GUARDRAIL })
          ]),
          selDom(doc, 'div', { className: 'af-choices' }, [
            selDom(doc, 'label', null, ['Student Pseudonym / Code Only (zero PII)', selDom(doc, 'input', { type: 'text', id: 'cico-code', maxlength: '32', autocomplete: 'off', value: state.studentCode })]),
            selDom(doc, 'label', null, ['Daily Goal Target (%)', selDom(doc, 'input', { type: 'number', id: 'cico-target', min: '50', max: '100', step: '5', value: String(state.targetPct) })]),
            selDom(doc, 'label', null, ['Tracking Date', selDom(doc, 'input', { type: 'date', id: 'cico-date', value: state.date })])
          ]),
          selDom(doc, 'fieldset', { className: 'pill-group' }, [
            selDom(doc, 'legend', { textContent: 'Select 3\u20134 Positive Schoolwide / Breathe Goals' }),
            goalPills
          ]),
          selDom(doc, 'div', { className: 'paper-sel-card' }, [
            selDom(doc, 'h3', { className: 'paper-sel-card-title', textContent: 'Daily CICO Rating Grid (0 = Reset · 1 = Reminder · 2 = Independent)' }),
            selDom(doc, 'p', { className: 'paper-sel-meta', id: 'cico-daily-summary' }, [
              'Today: ',
              selDom(doc, 'strong', { textContent: daily.earned + ' / ' + daily.possible + ' pts (' + daily.pct + '%)' }),
              ' \u2014 ' + (daily.goalMet ? 'Goal Met (' + state.targetPct + '%+)' : 'Target: ' + state.targetPct + '%')
            ]),
            ratingGrid,
            selDom(doc, 'div', { className: 'af-actions' }, [
              selDom(doc, 'button', { type: 'button', id: 'cico-log-day', textContent: 'Log Day to Multi-Day Trend' }),
              selDom(doc, 'button', { type: 'button', id: 'cico-reset-trend', textContent: 'Reset Sample Trend' })
            ])
          ]),
          selDom(doc, 'div', { className: 'paper-sel-card' }, [
            selDom(doc, 'h3', { className: 'paper-sel-card-title', textContent: 'Multi-Day CICO Trend (' + trend.daysMet + '/' + trend.totalDays + ' Days Met · Avg ' + trend.averagePct + '%)' }),
            selDom(doc, 'div', { id: 'cico-trend-svg' }, [buildCicoTrendSvgDom(doc, trend.points, state.targetPct)])
          ]),
          selDom(doc, 'div', { className: 'paper-sel-card' }, [
            selDom(doc, 'h3', { className: 'paper-sel-card-title', textContent: 'Structured Re-Entry & AlloFlow Breathe Regulation Plan' }),
            selDom(doc, 'fieldset', { className: 'pill-group' }, [
              selDom(doc, 'legend', { textContent: 'Linked AlloFlow Breathe Strategies' }),
              stratPills
            ]),
            selDom(doc, 'div', { className: 'af-choices' }, [
              selDom(doc, 'label', null, ['Early Observable Cues', selDom(doc, 'input', { type: 'text', id: 'cico-cues', maxlength: '240', value: state.reEntryPlan.earlyCues })]),
              selDom(doc, 'label', null, ['Trusted Check-In Adult Role (no PII)', selDom(doc, 'input', { type: 'text', id: 'cico-adult', maxlength: '80', value: state.reEntryPlan.adultRole })]),
              selDom(doc, 'label', null, ['Agreed Break Signal', selDom(doc, 'input', { type: 'text', id: 'cico-signal', maxlength: '160', value: state.reEntryPlan.breakSignal })]),
              selDom(doc, 'label', null, ['Safe Spot Location', selDom(doc, 'input', { type: 'text', id: 'cico-spot', maxlength: '120', value: state.reEntryPlan.safeSpot })]),
              selDom(doc, 'label', null, ['Reset Duration (min)', selDom(doc, 'input', { type: 'number', id: 'cico-mins', min: '1', max: '15', value: String(state.reEntryPlan.resetMinutes) })]),
              selDom(doc, 'label', null, ['12-Language Family Note', langSelect])
            ]),
            selDom(doc, 'label', null, ['Structured Re-Entry Steps (one per line)', stepsArea])
          ]),
          selDom(doc, 'div', { className: 'af-actions' }, [
            selDom(doc, 'button', { type: 'button', className: 'af-start', id: 'cico-dl-html', textContent: 'Download Printable CICO & Re-Entry Sheet (.html)' }),
            selDom(doc, 'button', { type: 'button', id: 'cico-copy-summary', textContent: 'Copy Baseline Summary (Behavior Lens / PLAAFP)' }),
            selDom(doc, 'button', { type: 'button', id: 'cico-dl-csv', textContent: 'Download CICO Trend (.csv)' })
          ]),
          selDom(doc, 'p', { role: 'status', id: 'cico-status' })
        ])
      );

      node.querySelector('#cico-code').onchange = function (e) { state.studentCode = sanitizeCicoCode(e.target.value); e.target.value = state.studentCode; };
      node.querySelector('#cico-target').onchange = function (e) { state.targetPct = Math.max(50, Math.min(100, Math.round(Number(e.target.value) || 80))); saveDraft(); render(); };
      node.querySelector('#cico-date').onchange = function (e) { state.date = e.target.value || todayIsoDate(); saveDraft(); render(); };

      var goalInputs = node.querySelectorAll('input[data-cico-goal]');
      for (var gi = 0; gi < goalInputs.length; gi++) {
        goalInputs[gi].onchange = function () {
          var checkedIds = [];
          for (var k = 0; k < goalInputs.length; k++) {
            if (goalInputs[k].checked) checkedIds.push(goalInputs[k].getAttribute('data-cico-goal'));
          }
          if (checkedIds.length < 3) {
            this.checked = true;
            setStatus('Keep at least 3 positive CICO goals selected.');
            return;
          }
          if (checkedIds.length > 4) {
            this.checked = false;
            setStatus('Select at most 4 positive CICO goals for a focused daily sheet.');
            return;
          }
          state.goals = checkedIds.map(function (id) {
            var p = CICO_GOAL_PRESETS.filter(function (x) { return x.id === id; })[0];
            return { id: p.id, label: p.label, description: p.description };
          });
          state.ratings = state.periods.map(function (_p, pi) {
            return state.goals.map(function (_g, idx) {
              var old = state.ratings[pi] && state.ratings[pi][idx];
              return (old === 0 || old === 1 || old === 2) ? old : 2;
            });
          });
          saveDraft();
          render();
        };
      }

      var rateSelects = node.querySelectorAll('select[data-cico-rate-p]');
      for (var ri = 0; ri < rateSelects.length; ri++) {
        rateSelects[ri].onchange = function () {
          var pIdx = Number(this.getAttribute('data-cico-rate-p'));
          var gIdx = Number(this.getAttribute('data-cico-rate-g'));
          var val = Number(this.value);
          if (state.ratings[pIdx] && (val === 0 || val === 1 || val === 2)) {
            state.ratings[pIdx][gIdx] = val;
            saveDraft();
            render();
          }
        };
      }

      var stratInputs = node.querySelectorAll('input[data-cico-strat]');
      for (var si = 0; si < stratInputs.length; si++) {
        stratInputs[si].onchange = function () {
          var picked = [];
          for (var k = 0; k < stratInputs.length; k++) {
            if (stratInputs[k].checked) picked.push(stratInputs[k].getAttribute('data-cico-strat'));
          }
          if (!picked.length) {
            this.checked = true;
            setStatus('Keep at least 1 Breathe regulation strategy selected.');
            return;
          }
          state.reEntryPlan.strategies = picked;
          saveDraft();
        };
      }

      node.querySelector('#cico-cues').onchange = function (e) { state.reEntryPlan.earlyCues = e.target.value; saveDraft(); };
      node.querySelector('#cico-adult').onchange = function (e) { state.reEntryPlan.adultRole = e.target.value; saveDraft(); };
      node.querySelector('#cico-signal').onchange = function (e) { state.reEntryPlan.breakSignal = e.target.value; saveDraft(); };
      node.querySelector('#cico-spot').onchange = function (e) { state.reEntryPlan.safeSpot = e.target.value; saveDraft(); };
      node.querySelector('#cico-mins').onchange = function (e) { state.reEntryPlan.resetMinutes = Math.max(1, Math.min(15, Math.round(Number(e.target.value) || 4))); saveDraft(); };
      node.querySelector('#cico-lang').onchange = function (e) { state.reEntryPlan.familyLang = e.target.value; saveDraft(); };
      node.querySelector('#cico-steps').onchange = function (e) {
        var nextSteps = String(e.target.value || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 5);
        if (nextSteps.length) state.reEntryPlan.reEntrySteps = nextSteps;
        saveDraft();
      };

      node.querySelector('#cico-log-day').onclick = function () {
        var stats = computeCicoDailyStats(state);
        var entry = {
          date: state.date,
          label: state.date.slice(5) || ('Day ' + (state.history.length + 1)),
          earned: stats.earned,
          possible: stats.possible,
          pct: stats.pct,
          goalMet: stats.goalMet,
          goalBreakdown: stats.goalBreakdown
        };
        var idx = -1;
        for (var i = 0; i < state.history.length; i++) {
          if (state.history[i].date === state.date) { idx = i; break; }
        }
        if (idx >= 0) state.history[idx] = entry;
        else state.history.push(entry);
        saveDraft();
        render();
        setStatus('Logged ' + state.date + ' (' + stats.pct + '%) to multi-day CICO trend.');
      };

      node.querySelector('#cico-reset-trend').onclick = function () {
        state.history = [];
        saveDraft();
        render();
        setStatus('Cleared prior trend days. Rate periods and log new days as needed.');
      };

      node.querySelector('#cico-dl-html').onclick = function () {
        var html = buildCicoPrintableHtml(state);
        var fname = 'cico-reentry-' + sanitizeCicoCode(state.studentCode).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + state.date + '.html';
        var ok = downloadText(html, fname, 'text/html;charset=utf-8');
        setStatus(ok ? 'Downloaded zero-script printable CICO & Re-Entry sheet (' + fname + ').' : 'Could not save file in this browser.');
      };

      node.querySelector('#cico-copy-summary').onclick = function () {
        var text = buildCicoBaselineSummary(state);
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(text).then(function () {
            setStatus('Copied pseudonym-only behavioral baseline summary for Behavior Lens / PLAAFP.');
          }, function () {
            setStatus('Summary ready: ' + text.slice(0, 140) + '…');
          });
        } else {
          setStatus('Summary generated (' + text.length + ' chars) — ready for Behavior Lens / PLAAFP.');
        }
      };

      node.querySelector('#cico-dl-csv').onclick = function () {
        var csv = buildCicoTrendCsv(state);
        var fname = 'cico-trend-' + sanitizeCicoCode(state.studentCode).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.csv';
        var ok = downloadText(csv, fname, 'text/csv;charset=utf-8');
        setStatus(ok ? 'Downloaded formula-guarded CICO Trend CSV (' + fname + ').' : 'Could not save CSV in this browser.');
      };
    }

    render();
    return {
      getState: function () { return normalizeCicoConfig(state); },
      reset: function () {
        try { if (win && win.localStorage) win.localStorage.removeItem(CICO_STORE_KEY); } catch (_) {}
        state = defaultCicoState();
        render();
      },
      destroy: function () { node.textContent = ''; }
    };
  }

  var CICO = {
    STORE_KEY: CICO_STORE_KEY,
    PPRA_GUARDRAIL: CICO_PPRA_GUARDRAIL,
    GOAL_PRESETS: CICO_GOAL_PRESETS,
    DEFAULT_PERIODS: CICO_DEFAULT_PERIODS,
    SCALE: CICO_SCALE,
    BREATHE_STRATEGIES: BREATHE_STRATEGIES,
    FAMILY_NOTES: CICO_FAMILY_NOTES,
    LANGUAGES: CICO_LANGUAGES,
    listLanguages: listCicoLanguages,
    sanitizeCode: sanitizeCicoCode,
    defaultState: defaultCicoState,
    normalizeConfig: normalizeCicoConfig,
    computeDailyStats: computeCicoDailyStats,
    computeTrend: computeCicoTrend,
    buildTrendSvg: buildCicoTrendSvg,
    csvFormulaGuard: csvFormulaGuard,
    buildTrendCsv: buildCicoTrendCsv,
    buildBaselineSummary: buildCicoBaselineSummary,
    buildPrintableHtml: buildCicoPrintableHtml,
    mount: mountCico
  };

  // ── Counselor MTSS Tier 1–2–3 Aggregate Fidelity & CICO Rollup (Zero-PII) ─────
  var MTSS_FLAG_THRESHOLDS = { greenMin: 80, yellowMin: 60 };
  var MTSS_PPRA_GUARDRAIL = 'Zero-PII schoolwide educational fidelity rollup — use pseudonymous student or classroom codes only (never legal names, emails, or clinical labels). All CSV parsing and exports run strictly on this device with zero network access.';

  function classifyMtssFlag(pct) {
    var val = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    if (val >= MTSS_FLAG_THRESHOLDS.greenMin) {
      return { level: 'green', label: 'Green (≥80%)', status: 'On Track', cssClass: 'mtss-flag-green' };
    }
    if (val >= MTSS_FLAG_THRESHOLDS.yellowMin) {
      return { level: 'yellow', label: 'Yellow (60–79%)', status: 'Monitor / Adjust', cssClass: 'mtss-flag-yellow' };
    }
    return { level: 'red', label: 'Red (<60%)', status: 'Intensive Support', cssClass: 'mtss-flag-red' };
  }

  function parseCsvRows(csvText) {
    var text = String(csvText == null ? '' : csvText).replace(/^\uFEFF/, '');
    var rows = [];
    var row = [];
    var field = '';
    var inQuotes = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < text.length && text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (i + 1 < text.length && text[i + 1] === '\n') i++;
        row.push(field);
        if (row.some(function (c) { return String(c).trim() !== ''; })) rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        if (row.some(function (c) { return String(c).trim() !== ''; })) rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    row.push(field);
    if (row.some(function (c) { return String(c).trim() !== ''; })) rows.push(row);
    return rows;
  }

  function stripCsvFormulaPrefix(v) {
    var s = String(v == null ? '' : v).trim();
    if (s.length > 1 && s[0] === "'" && /^[=+\-@\t\r]/.test(s.slice(1))) {
      return s.slice(1);
    }
    return s;
  }

  function parseBoolYes(v) {
    var s = stripCsvFormulaPrefix(v).toLowerCase();
    return s === 'yes' || s === 'true' || s === '1' || s === 'y' || s === 'met' || s === 'completed' || s === 'delivered' || s === 'present';
  }

  function normalizeMtssTier(raw, fallback) {
    var s = stripCsvFormulaPrefix(raw).toLowerCase();
    if (/tier\s*1|^t?1$|advisory|universal/.test(s)) return 1;
    if (/tier\s*2|^t?2$|small[\s-]*group|check[\s-]*in/.test(s)) return 2;
    if (/tier\s*3|^t?3$|cico|intensive|re[\s-]*entry/.test(s)) return 3;
    return fallback || 3;
  }

  function parseImportedCsvText(csvText, fileName) {
    var rows = parseCsvRows(csvText);
    if (rows.length < 2) return [];
    var headers = rows[0].map(function (h) {
      return stripCsvFormulaPrefix(h).toLowerCase().replace(/[^a-z0-9]+/g, '');
    });
    function idxOf(names) {
      for (var n = 0; n < names.length; n++) {
        var ix = headers.indexOf(names[n]);
        if (ix >= 0) return ix;
      }
      return -1;
    }
    var iCode = idxOf(['studentcode', 'code', 'pseudonym', 'studentid', 'classroom', 'advisory', 'group', 'cohort']);
    var iTier = idxOf(['tier', 'mtsstier', 'level', 'supporttier']);
    var iBand = idxOf(['gradeband', 'band', 'grade']);
    var iDate = idxOf(['date', 'daylabel', 'week', 'sessiondate']);
    var iPct = idxOf(['dailypct', 'pct', 'percent', 'ratepct', 'fidelitypct', 'scorepct']);
    var iEarned = idxOf(['earnedpoints', 'earned', 'delivered', 'completed', 'sessionscompleted', 'checkinscompleted']);
    var iPossible = idxOf(['possiblepoints', 'possible', 'planned', 'scheduled', 'sessionsplanned', 'checkinsscheduled']);
    var iTarget = idxOf(['targetpct', 'target', 'goalpct']);
    var iMet = idxOf(['goalmet', 'checkinmet', 'fidelitymet', 'met', 'attended']);

    var looksLikeCico = iPct >= 0 || (iEarned >= 0 && iPossible >= 0 && idxOf(['breathestrategies', 'goalbreakdown', 'targetpct']) >= 0);
    var defaultTier = looksLikeCico ? 3 : 1;
    var records = [];

    for (var r = 1; r < rows.length; r++) {
      var cols = rows[r];
      if (!cols || !cols.length) continue;
      var rawCode = iCode >= 0 ? stripCsvFormulaPrefix(cols[iCode]) : ('ROW-' + r);
      if (/^SUMMARY-/i.test(rawCode)) continue;
      var code = sanitizeCicoCode(rawCode);
      var tier = iTier >= 0 ? normalizeMtssTier(cols[iTier], defaultTier) : defaultTier;
      var band = iBand >= 0 && stripCsvFormulaPrefix(cols[iBand]) ? normalizeBand(stripCsvFormulaPrefix(cols[iBand])) : '6-8';
      var date = iDate >= 0 && stripCsvFormulaPrefix(cols[iDate]) ? stripCsvFormulaPrefix(cols[iDate]).slice(0, 24) : ('Entry ' + r);
      var targetPct = iTarget >= 0 && !isNaN(Number(stripCsvFormulaPrefix(cols[iTarget]))) && Number(stripCsvFormulaPrefix(cols[iTarget])) > 0
        ? Math.max(50, Math.min(100, Math.round(Number(stripCsvFormulaPrefix(cols[iTarget])))))
        : 80;
      var earned = iEarned >= 0 ? Number(stripCsvFormulaPrefix(cols[iEarned])) : NaN;
      var possible = iPossible >= 0 ? Number(stripCsvFormulaPrefix(cols[iPossible])) : NaN;
      var pct = iPct >= 0 && stripCsvFormulaPrefix(cols[iPct]) !== '' ? Number(stripCsvFormulaPrefix(cols[iPct]).replace(/%$/, '')) : NaN;
      var metRaw = iMet >= 0 ? cols[iMet] : '';
      var hasMetCol = iMet >= 0 && stripCsvFormulaPrefix(metRaw) !== '';

      if (isNaN(pct)) {
        if (!isNaN(earned) && !isNaN(possible) && possible > 0) {
          pct = Math.round((earned / possible) * 100);
        } else if (hasMetCol) {
          pct = parseBoolYes(metRaw) ? 100 : 0;
        } else {
          pct = 0;
        }
      }
      pct = Math.max(0, Math.min(100, Math.round(pct)));
      var goalMet = hasMetCol ? parseBoolYes(metRaw) : (pct >= targetPct);
      var delivered = !isNaN(earned) && !isNaN(possible) && possible > 0 ? Math.max(0, earned) : (goalMet ? 1 : 0);
      var planned = !isNaN(earned) && !isNaN(possible) && possible > 0 ? Math.max(1, possible) : 1;

      records.push({
        sourceFile: String(fileName || 'imported.csv').slice(0, 80),
        studentCode: code,
        tier: tier,
        gradeBand: band,
        date: date,
        delivered: delivered,
        planned: planned,
        pct: pct,
        targetPct: targetPct,
        goalMet: goalMet
      });
    }
    return records;
  }

  function createSyntheticCohort12() {
    // 12 pseudonymous students (STU-01..STU-12, zero real PII) covering K-2, 3-5, 6-8, and 9-12
    // across Tier 1 Advisory Fidelity, Tier 2 Small-Group Check-Ins, and Tier 3 CICO Goal-Met Rates
    // with Green (>=80%), Yellow (60-79%), and Red (<60%) intervention flags.
    var cohort = [
      // Tier 1 Universal Advisory (12 students)
      { code: 'STU-01', tier: 1, band: 'K-2', delivered: 10, planned: 10, pct: 100, met: true },
      { code: 'STU-02', tier: 1, band: 'K-2', delivered: 9, planned: 10, pct: 90, met: true },
      { code: 'STU-03', tier: 1, band: 'K-2', delivered: 9, planned: 10, pct: 90, met: true },
      { code: 'STU-04', tier: 1, band: '3-5', delivered: 9, planned: 10, pct: 90, met: true },
      { code: 'STU-05', tier: 1, band: '3-5', delivered: 8, planned: 10, pct: 80, met: true },
      { code: 'STU-06', tier: 1, band: '3-5', delivered: 8, planned: 10, pct: 80, met: true },
      { code: 'STU-07', tier: 1, band: '6-8', delivered: 9, planned: 10, pct: 90, met: true },
      { code: 'STU-08', tier: 1, band: '6-8', delivered: 7, planned: 10, pct: 70, met: false },
      { code: 'STU-09', tier: 1, band: '6-8', delivered: 8, planned: 10, pct: 80, met: true },
      { code: 'STU-10', tier: 1, band: '9-12', delivered: 9, planned: 10, pct: 90, met: true },
      { code: 'STU-11', tier: 1, band: '9-12', delivered: 7, planned: 10, pct: 70, met: false },
      { code: 'STU-12', tier: 1, band: '9-12', delivered: 9, planned: 10, pct: 90, met: true },
      // Tier 2 Small-Group Check-Ins (6 students: STU-05..STU-10)
      { code: 'STU-05', tier: 2, band: '3-5', delivered: 5, planned: 6, pct: 83, met: true },
      { code: 'STU-06', tier: 2, band: '3-5', delivered: 4, planned: 6, pct: 67, met: false },
      { code: 'STU-07', tier: 2, band: '6-8', delivered: 5, planned: 6, pct: 83, met: true },
      { code: 'STU-08', tier: 2, band: '6-8', delivered: 4, planned: 6, pct: 67, met: false },
      { code: 'STU-09', tier: 2, band: '6-8', delivered: 5, planned: 6, pct: 83, met: true },
      { code: 'STU-10', tier: 2, band: '9-12', delivered: 3, planned: 6, pct: 50, met: false },
      // Tier 3 Daily CICO Multi-Day Logs (4 students: STU-09 Green, STU-10 Yellow, STU-11 Yellow, STU-12 Red)
      { code: 'STU-09', tier: 3, band: '6-8', date: 'Day 1', delivered: 40, planned: 48, pct: 83, met: true },
      { code: 'STU-09', tier: 3, band: '6-8', date: 'Day 2', delivered: 42, planned: 48, pct: 88, met: true },
      { code: 'STU-09', tier: 3, band: '6-8', date: 'Day 3', delivered: 44, planned: 48, pct: 92, met: true },
      { code: 'STU-09', tier: 3, band: '6-8', date: 'Day 4', delivered: 41, planned: 48, pct: 85, met: true },
      { code: 'STU-10', tier: 3, band: '9-12', date: 'Day 1', delivered: 36, planned: 48, pct: 75, met: false },
      { code: 'STU-10', tier: 3, band: '9-12', date: 'Day 2', delivered: 39, planned: 48, pct: 81, met: true },
      { code: 'STU-10', tier: 3, band: '9-12', date: 'Day 3', delivered: 38, planned: 48, pct: 79, met: false },
      { code: 'STU-10', tier: 3, band: '9-12', date: 'Day 4', delivered: 40, planned: 48, pct: 83, met: true },
      { code: 'STU-11', tier: 3, band: '9-12', date: 'Day 1', delivered: 34, planned: 48, pct: 71, met: false },
      { code: 'STU-11', tier: 3, band: '9-12', date: 'Day 2', delivered: 38, planned: 48, pct: 79, met: false },
      { code: 'STU-11', tier: 3, band: '9-12', date: 'Day 3', delivered: 40, planned: 48, pct: 83, met: true },
      { code: 'STU-11', tier: 3, band: '9-12', date: 'Day 4', delivered: 39, planned: 48, pct: 81, met: true },
      { code: 'STU-12', tier: 3, band: '9-12', date: 'Day 1', delivered: 24, planned: 48, pct: 50, met: false },
      { code: 'STU-12', tier: 3, band: '9-12', date: 'Day 2', delivered: 26, planned: 48, pct: 54, met: false },
      { code: 'STU-12', tier: 3, band: '9-12', date: 'Day 3', delivered: 28, planned: 48, pct: 58, met: false },
      { code: 'STU-12', tier: 3, band: '9-12', date: 'Day 4', delivered: 27, planned: 48, pct: 56, met: false }
    ];
    return cohort.map(function (row, idx) {
      return {
        sourceFile: 'synthetic-12-student-cohort.csv',
        studentCode: row.code,
        tier: row.tier,
        gradeBand: row.band,
        date: row.date || ('Wk ' + ((idx % 10) + 1)),
        delivered: row.delivered,
        planned: row.planned,
        pct: row.pct,
        targetPct: 80,
        goalMet: row.met
      };
    });
  }

  function computeMtssRollup(records, opts) {
    var list = Array.isArray(records) ? records : [];
    var o = opts || {};
    var t1Delivered = 0, t1Planned = 0, t1Sessions = 0;
    var t2Completed = 0, t2Scheduled = 0, t2StudentSet = Object.create(null);
    var t3DaysMet = 0, t3TotalDays = 0, t3PctSum = 0, t3StudentSet = Object.create(null);
    var byStudent = Object.create(null);
    var fileSet = Object.create(null);

    list.forEach(function (rec) {
      if (!rec || typeof rec !== 'object') return;
      var code = sanitizeCicoCode(rec.studentCode);
      var tier = normalizeMtssTier(rec.tier, 3);
      var band = normalizeBand(rec.gradeBand || '6-8');
      var delivered = Math.max(0, Number(rec.delivered) || 0);
      var planned = Math.max(1, Number(rec.planned) || 1);
      var pct = Math.max(0, Math.min(100, Math.round(Number(rec.pct) || 0)));
      var goalMet = !!rec.goalMet;
      if (rec.sourceFile) fileSet[String(rec.sourceFile)] = true;

      if (!byStudent[code]) {
        byStudent[code] = {
          studentCode: code,
          gradeBand: band,
          highestTier: tier,
          tiers: {},
          t1Del: 0, t1Plan: 0,
          t2Del: 0, t2Plan: 0,
          t3PctSum: 0, t3Days: 0, t3Met: 0,
          sessions: 0
        };
      }
      var st = byStudent[code];
      if (tier > st.highestTier) st.highestTier = tier;
      st.tiers[tier] = true;
      st.sessions += 1;

      if (tier === 1) {
        t1Delivered += delivered;
        t1Planned += planned;
        t1Sessions += 1;
        st.t1Del += delivered;
        st.t1Plan += planned;
      } else if (tier === 2) {
        t2Completed += delivered;
        t2Scheduled += planned;
        t2StudentSet[code] = true;
        st.t2Del += delivered;
        st.t2Plan += planned;
      } else {
        t3TotalDays += 1;
        t3PctSum += pct;
        if (goalMet) t3DaysMet += 1;
        t3StudentSet[code] = true;
        st.t3Days += 1;
        st.t3PctSum += pct;
        if (goalMet) st.t3Met += 1;
      }
    });

    var t1Pct = t1Planned > 0 ? Math.round((t1Delivered / t1Planned) * 100) : 0;
    var t2Pct = t2Scheduled > 0 ? Math.round((t2Completed / t2Scheduled) * 100) : 0;
    var t3GoalMetPct = t3TotalDays > 0 ? Math.round((t3DaysMet / t3TotalDays) * 100) : 0;
    var t3AvgDailyPct = t3TotalDays > 0 ? Math.round(t3PctSum / t3TotalDays) : 0;

    var studentRows = Object.keys(byStudent).sort().map(function (code) {
      var s = byStudent[code];
      var t1Rate = s.t1Plan > 0 ? Math.round((s.t1Del / s.t1Plan) * 100) : null;
      var t2Rate = s.t2Plan > 0 ? Math.round((s.t2Del / s.t2Plan) * 100) : null;
      var t3Rate = s.t3Days > 0 ? Math.round(s.t3PctSum / s.t3Days) : null;
      var t3GoalRate = s.t3Days > 0 ? Math.round((s.t3Met / s.t3Days) * 100) : null;
      var primaryRate = s.highestTier === 3 ? t3Rate : (s.highestTier === 2 ? t2Rate : t1Rate);
      if (primaryRate == null) primaryRate = 0;
      return {
        studentCode: s.studentCode,
        gradeBand: s.gradeBand,
        highestTier: s.highestTier,
        tiers: Object.keys(s.tiers).map(Number).sort(),
        sessions: s.sessions,
        tier1Pct: t1Rate,
        tier2Pct: t2Rate,
        tier3AvgPct: t3Rate,
        tier3GoalMetPct: t3GoalRate,
        ratePct: primaryRate,
        flag: classifyMtssFlag(primaryRate)
      };
    });

    var flagCounts = { green: 0, yellow: 0, red: 0 };
    studentRows.forEach(function (r) {
      if (flagCounts[r.flag.level] != null) flagCounts[r.flag.level] += 1;
    });

    return {
      generatedDate: String(o.date || todayIsoDate()),
      schoolName: String(o.schoolName || '').trim(),
      totalRecords: list.length,
      totalStudents: studentRows.length,
      importedFiles: Object.keys(fileSet),
      tier1: {
        fidelityPct: t1Pct,
        delivered: t1Delivered,
        planned: t1Planned,
        sessions: t1Sessions,
        flag: classifyMtssFlag(t1Pct)
      },
      tier2: {
        checkInRatePct: t2Pct,
        completed: t2Completed,
        scheduled: t2Scheduled,
        students: Object.keys(t2StudentSet).length,
        flag: classifyMtssFlag(t2Pct)
      },
      tier3: {
        goalMetRatePct: t3GoalMetPct,
        avgDailyPct: t3AvgDailyPct,
        daysMet: t3DaysMet,
        totalDays: t3TotalDays,
        students: Object.keys(t3StudentSet).length,
        flag: classifyMtssFlag(t3GoalMetPct)
      },
      studentRows: studentRows,
      flagCounts: flagCounts
    };
  }

  function buildMtssRollupCsv(rollup) {
    var data = rollup && Array.isArray(rollup.studentRows) ? rollup : computeMtssRollup(rollup);
    var header = [
      'RecordType', 'StudentCode', 'GradeBand', 'HighestTier', 'Tier1AdvisoryPct',
      'Tier2CheckInPct', 'Tier3CicoAvgPct', 'Tier3GoalMetPct', 'PrimaryRatePct',
      'InterventionFlag', 'RecommendedAction'
    ];
    var rows = [header.map(csvFormulaGuard).join(',')];

    rows.push([
      'SUMMARY', 'SUMMARY-TIER1', 'K-12', 'Tier 1', String(data.tier1.fidelityPct) + '%',
      '', '', '', String(data.tier1.fidelityPct) + '%',
      data.tier1.flag.label, data.tier1.flag.status
    ].map(csvFormulaGuard).join(','));

    rows.push([
      'SUMMARY', 'SUMMARY-TIER2', 'K-12', 'Tier 2', '',
      String(data.tier2.checkInRatePct) + '%', '', '', String(data.tier2.checkInRatePct) + '%',
      data.tier2.flag.label, data.tier2.flag.status
    ].map(csvFormulaGuard).join(','));

    rows.push([
      'SUMMARY', 'SUMMARY-TIER3', 'K-12', 'Tier 3', '',
      '', String(data.tier3.avgDailyPct) + '%', String(data.tier3.goalMetRatePct) + '%', String(data.tier3.goalMetRatePct) + '%',
      data.tier3.flag.label, data.tier3.flag.status
    ].map(csvFormulaGuard).join(','));

    data.studentRows.forEach(function (st) {
      rows.push([
        'COHORT',
        st.studentCode,
        st.gradeBand,
        'Tier ' + st.highestTier,
        st.tier1Pct == null ? '' : (st.tier1Pct + '%'),
        st.tier2Pct == null ? '' : (st.tier2Pct + '%'),
        st.tier3AvgPct == null ? '' : (st.tier3AvgPct + '%'),
        st.tier3GoalMetPct == null ? '' : (st.tier3GoalMetPct + '%'),
        st.ratePct + '%',
        st.flag.label,
        st.flag.status
      ].map(csvFormulaGuard).join(','));
    });

    return rows.join('\r\n') + '\r\n';
  }

  function buildMtssPrintableHtml(rollup, opts) {
    var data = rollup && Array.isArray(rollup.studentRows) ? rollup : computeMtssRollup(rollup, opts);
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var schoolName = String(o.schoolName || data.schoolName || '').trim();
    var flagBadge = function (flag) {
      var cls = flag.level === 'green' ? 'flg-g' : (flag.level === 'yellow' ? 'flg-y' : 'flg-r');
      return '<span class="flg ' + cls + '">' + escHtml(flag.label) + ' · ' + escHtml(flag.status) + '</span>';
    };

    var rowsHtml = data.studentRows.length
      ? data.studentRows.map(function (st) {
          return '<tr><td><strong>' + escHtml(st.studentCode) + '</strong></td>' +
            '<td>' + escHtml(st.gradeBand) + '</td>' +
            '<td>Tier ' + st.highestTier + '</td>' +
            '<td class="c">' + (st.tier1Pct == null ? '—' : (st.tier1Pct + '%')) + '</td>' +
            '<td class="c">' + (st.tier2Pct == null ? '—' : (st.tier2Pct + '%')) + '</td>' +
            '<td class="c">' + (st.tier3AvgPct == null ? '—' : (st.tier3AvgPct + '% (' + st.tier3GoalMetPct + '% met)')) + '</td>' +
            '<td>' + flagBadge(st.flag) + '</td></tr>';
        }).join('\n')
      : '<tr><td colspan="7" class="c">No cohort records loaded yet.</td></tr>';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Counselor MTSS Tier 1–2–3 Fidelity Summary (Zero-PII)</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:12mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:14px auto;max-width:920px;line-height:1.42;font-size:12.5px}' +
      'h1{font-size:1.35rem;margin:0 0 4px}h2{font-size:1rem;margin:14px 0 6px;color:#1e3a5f;border-bottom:1.5px solid #1e3a5f;padding-bottom:2px}' +
      '.meta{font-size:.86rem;color:#334155;margin:0 0 10px}.guard{border-left:4px solid #0f766e;background:#f0fdfa;padding:8px 11px;margin:8px 0;font-size:.84rem}' +
      '.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}.kpi{border:1px solid #94a3b8;border-radius:6px;padding:10px;background:#f8fafc}' +
      '.kpi-num{font-size:1.45rem;font-weight:800;color:#1e3a5f;margin:4px 0}.kpi-sub{font-size:.8rem;color:#475569;margin:0 0 6px}' +
      '.flg{display:inline-block;padding:2px 7px;border-radius:999px;font-size:.76rem;font-weight:700;border:1px solid currentColor}' +
      '.flg-g{background:#ecfdf5;color:#065f46;border-color:#059669}.flg-y{background:#fffbeb;color:#92400e;border-color:#d97706}.flg-r{background:#fef2f2;color:#991b1b;border-color:#dc2626}' +
      'table{width:100%;border-collapse:collapse;margin-top:6px}th,td{border:1px solid #334155;padding:5px 7px;text-align:left;vertical-align:middle}th{background:#eef3f8}.c{text-align:center}' +
      '@media print{body{margin:0}.kpi,tr{break-inside:avoid}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>Counselor MTSS Tier 1–2–3 Aggregate Fidelity &amp; CICO Rollup</h1>\n' +
      '<p class="meta">' + (schoolName ? (escHtml(schoolName) + ' · ') : '') + 'Date: ' + escHtml(data.generatedDate) + ' · Pseudonymous Students: ' + data.totalStudents + ' · Records: ' + data.totalRecords + ' · Flags: ' + data.flagCounts.green + ' Green, ' + data.flagCounts.yellow + ' Yellow, ' + data.flagCounts.red + ' Red</p>\n' +
      '<div class="guard"><strong>Zero-PII &amp; Non-Clinical Guardrail:</strong> ' + escHtml(MTSS_PPRA_GUARDRAIL) + '</div>\n' +
      '<div class="kpis">' +
        '<div class="kpi"><strong>Tier 1 · Advisory Fidelity</strong><div class="kpi-num">' + data.tier1.fidelityPct + '%</div><p class="kpi-sub">' + data.tier1.delivered + ' / ' + data.tier1.planned + ' planned lessons delivered (' + data.tier1.sessions + ' logs)</p>' + flagBadge(data.tier1.flag) + '</div>' +
        '<div class="kpi"><strong>Tier 2 · Small-Group Check-In</strong><div class="kpi-num">' + data.tier2.checkInRatePct + '%</div><p class="kpi-sub">' + data.tier2.completed + ' / ' + data.tier2.scheduled + ' check-ins (' + data.tier2.students + ' students)</p>' + flagBadge(data.tier2.flag) + '</div>' +
        '<div class="kpi"><strong>Tier 3 · CICO Goal-Met Rate</strong><div class="kpi-num">' + data.tier3.goalMetRatePct + '%</div><p class="kpi-sub">' + data.tier3.daysMet + ' / ' + data.tier3.totalDays + ' CICO days met · Avg ' + data.tier3.avgDailyPct + '% (' + data.tier3.students + ' students)</p>' + flagBadge(data.tier3.flag) + '</div>' +
      '</div>\n' +
      '<h2>Pseudonymous Cohort Intervention Flags (Green ≥80% · Yellow 60–79% · Red &lt;60%)</h2>\n' +
      '<table><thead><tr><th>Student Code</th><th>Band</th><th>Support Tier</th><th class="c">Tier 1 Advisory</th><th class="c">Tier 2 Check-In</th><th class="c">Tier 3 CICO</th><th>Intervention Flag</th></tr></thead><tbody>\n' +
      rowsHtml + '\n</tbody></table>\n</body>\n</html>\n';
  }

  function mountMtss(node) {
    if (!node) return null;
    var doc = node.ownerDocument;
    var win = doc.defaultView;
    var records = [];
    var schoolName = '';
    var statusText = 'Import Tier 3 CICO or Tier 1/2 session CSVs, or load the synthetic 12-student demo cohort.';

    function downloadText(content, filename, mime) {
      var url, a;
      try {
        url = win.URL.createObjectURL(new win.Blob([content], { type: mime }));
        a = doc.createElement('a');
        a.href = url;
        a.download = filename;
        doc.body.appendChild(a);
        a.click();
        return true;
      } catch (_) {
        return false;
      } finally {
        if (a) a.remove();
        if (url) win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 30000);
      }
    }

    function render() {
      var rollup = computeMtssRollup(records, { schoolName: schoolName });
      var bodyRows = rollup.studentRows.length
        ? rollup.studentRows.map(function (st) {
            return selDom(doc, 'tr', null, [
              selDom(doc, 'td', null, [selDom(doc, 'strong', { textContent: st.studentCode })]),
              selDom(doc, 'td', { textContent: st.gradeBand }),
              selDom(doc, 'td', { textContent: 'Tier ' + st.highestTier }),
              selDom(doc, 'td', { textContent: st.tier1Pct == null ? '\u2014' : (st.tier1Pct + '%') }),
              selDom(doc, 'td', { textContent: st.tier2Pct == null ? '\u2014' : (st.tier2Pct + '%') }),
              selDom(doc, 'td', { textContent: st.tier3AvgPct == null ? '\u2014' : (st.tier3AvgPct + '% (' + st.tier3GoalMetPct + '% met)') }),
              selDom(doc, 'td', null, [selDom(doc, 'span', { className: 'mtss-flag ' + st.flag.cssClass, textContent: st.flag.label })])
            ]);
          })
        : [selDom(doc, 'tr', null, [selDom(doc, 'td', { colspan: '7', textContent: 'No CSV records loaded yet. Click "Load Synthetic 12-Student School Cohort" or import CSV files above.' })])];

      node.replaceChildren(
        selDom(doc, 'div', { className: 'af-advisory', 'data-mtss-rollup': 'true' }, [
          selDom(doc, 'div', { className: 'af-lesson' }, [
            selDom(doc, 'strong', { textContent: 'Zero-PII Counselor MTSS Tier 1\u20132\u20133 Rollup Dashboard' }),
            selDom(doc, 'p', { className: 'af-staff', textContent: MTSS_PPRA_GUARDRAIL })
          ]),
          selDom(doc, 'div', { className: 'af-choices' }, [
            selDom(doc, 'label', null, ['School / Site Label (optional, no PII)', selDom(doc, 'input', { type: 'text', id: 'mtss-school', maxlength: '80', autocomplete: 'off', value: schoolName, placeholder: 'e.g. Lincoln K-8' })]),
            selDom(doc, 'label', null, ['Import Tier 3 CICO & Tier 1/2 Session CSVs (multi-file)', selDom(doc, 'input', { type: 'file', id: 'mtss-csv-input', accept: '.csv,text/csv', multiple: true })])
          ]),
          selDom(doc, 'div', { className: 'af-actions' }, [
            selDom(doc, 'button', { type: 'button', className: 'af-start', id: 'mtss-load-demo', textContent: 'Load Synthetic 12-Student School Cohort' }),
            selDom(doc, 'button', { type: 'button', id: 'mtss-dl-csv', textContent: 'Download MTSS Rollup (.csv)' }),
            selDom(doc, 'button', { type: 'button', id: 'mtss-dl-html', textContent: 'Download Printable Fidelity Summary (.html)' }),
            selDom(doc, 'button', { type: 'button', id: 'mtss-clear', textContent: 'Clear Rollup' })
          ]),
          selDom(doc, 'div', { className: 'mtss-kpi-grid' }, [
            selDom(doc, 'div', { className: 'mtss-kpi-card', 'data-mtss-kpi': 'tier1' }, [
              selDom(doc, 'span', { className: 'mtss-kpi-label', textContent: 'Tier 1 · Advisory Fidelity' }),
              selDom(doc, 'strong', { className: 'mtss-kpi-val', id: 'mtss-kpi-t1', textContent: rollup.tier1.fidelityPct + '%' }),
              selDom(doc, 'span', { className: 'mtss-kpi-sub', textContent: rollup.tier1.delivered + '/' + rollup.tier1.planned + ' lessons delivered' }),
              selDom(doc, 'span', { className: 'mtss-flag ' + rollup.tier1.flag.cssClass, textContent: rollup.tier1.flag.label })
            ]),
            selDom(doc, 'div', { className: 'mtss-kpi-card', 'data-mtss-kpi': 'tier2' }, [
              selDom(doc, 'span', { className: 'mtss-kpi-label', textContent: 'Tier 2 · Small-Group Check-In Rate' }),
              selDom(doc, 'strong', { className: 'mtss-kpi-val', id: 'mtss-kpi-t2', textContent: rollup.tier2.checkInRatePct + '%' }),
              selDom(doc, 'span', { className: 'mtss-kpi-sub', textContent: rollup.tier2.completed + '/' + rollup.tier2.scheduled + ' check-ins (' + rollup.tier2.students + ' students)' }),
              selDom(doc, 'span', { className: 'mtss-flag ' + rollup.tier2.flag.cssClass, textContent: rollup.tier2.flag.label })
            ]),
            selDom(doc, 'div', { className: 'mtss-kpi-card', 'data-mtss-kpi': 'tier3' }, [
              selDom(doc, 'span', { className: 'mtss-kpi-label', textContent: 'Tier 3 · CICO Goal-Met Rate' }),
              selDom(doc, 'strong', { className: 'mtss-kpi-val', id: 'mtss-kpi-t3', textContent: rollup.tier3.goalMetRatePct + '%' }),
              selDom(doc, 'span', { className: 'mtss-kpi-sub', textContent: rollup.tier3.daysMet + '/' + rollup.tier3.totalDays + ' days met · Avg ' + rollup.tier3.avgDailyPct + '%' }),
              selDom(doc, 'span', { className: 'mtss-flag ' + rollup.tier3.flag.cssClass, textContent: rollup.tier3.flag.label })
            ])
          ]),
          selDom(doc, 'p', { className: 'paper-sel-meta', id: 'mtss-flag-summary' }, [
            'Cohort Summary: ',
            selDom(doc, 'strong', { textContent: String(rollup.totalStudents) }),
            ' pseudonymous students · ',
            selDom(doc, 'span', { className: 'mtss-flag mtss-flag-green', textContent: 'Green: ' + rollup.flagCounts.green }),
            ' ',
            selDom(doc, 'span', { className: 'mtss-flag mtss-flag-yellow', textContent: 'Yellow: ' + rollup.flagCounts.yellow }),
            ' ',
            selDom(doc, 'span', { className: 'mtss-flag mtss-flag-red', textContent: 'Red: ' + rollup.flagCounts.red })
          ]),
          selDom(doc, 'div', { className: 'mtss-table-wrap' }, [
            selDom(doc, 'table', { className: 'mtss-table' }, [
              selDom(doc, 'thead', null, [
                selDom(doc, 'tr', null, ['Code', 'Band', 'Tier', 'Tier 1', 'Tier 2', 'Tier 3 CICO', 'Flag'].map(function (h) {
                  return selDom(doc, 'th', { textContent: h });
                }))
              ]),
              selDom(doc, 'tbody', { id: 'mtss-cohort-body' }, bodyRows)
            ])
          ]),
          selDom(doc, 'p', { role: 'status', id: 'mtss-status', textContent: statusText })
        ])
      );

      var schoolInput = node.querySelector('#mtss-school');
      if (schoolInput) {
        schoolInput.onchange = function (e) { schoolName = String(e.target.value || '').trim().slice(0, 80); };
      }

      var fileInput = node.querySelector('#mtss-csv-input');
      if (fileInput) {
        fileInput.onchange = function (e) {
          var files = Array.prototype.slice.call((e.target && e.target.files) || []);
          if (!files.length) return;
          var remaining = files.length;
          var added = 0;
          files.forEach(function (file) {
            var reader = new win.FileReader();
            reader.onload = function () {
              var parsed = parseImportedCsvText(String(reader.result || ''), file.name);
              records = records.concat(parsed);
              added += parsed.length;
              remaining -= 1;
              if (remaining === 0) {
                statusText = 'Imported ' + added + ' zero-PII record(s) from ' + files.length + ' CSV file(s).';
                render();
              }
            };
            reader.onerror = function () {
              remaining -= 1;
              if (remaining === 0) {
                statusText = 'Finished reading CSV files (' + added + ' record(s) imported).';
                render();
              }
            };
            reader.readAsText(file);
          });
          e.target.value = '';
        };
      }

      node.querySelector('#mtss-load-demo').onclick = function () {
        records = createSyntheticCohort12();
        statusText = 'Loaded synthetic 12-student school cohort (STU-01..STU-12, zero PII) with Tier 1, Tier 2, and Tier 3 CICO data.';
        render();
      };

      node.querySelector('#mtss-clear').onclick = function () {
        records = [];
        statusText = 'Cleared MTSS rollup records from memory.';
        render();
      };

      node.querySelector('#mtss-dl-csv').onclick = function () {
        var csv = buildMtssRollupCsv(computeMtssRollup(records, { schoolName: schoolName }));
        var fname = 'alloflow-mtss-fidelity-rollup-' + todayIsoDate() + '.csv';
        var ok = downloadText(csv, fname, 'text/csv;charset=utf-8');
        statusText = ok ? ('Downloaded formula-guarded MTSS Rollup CSV (' + fname + ').') : 'Could not save CSV in this browser.';
        var stEl = node.querySelector('#mtss-status');
        if (stEl) stEl.textContent = statusText;
      };

      node.querySelector('#mtss-dl-html').onclick = function () {
        var html = buildMtssPrintableHtml(computeMtssRollup(records, { schoolName: schoolName }), { schoolName: schoolName });
        var fname = 'alloflow-mtss-fidelity-summary-' + todayIsoDate() + '.html';
        var ok = downloadText(html, fname, 'text/html;charset=utf-8');
        statusText = ok ? ('Downloaded zero-script Printable MTSS Fidelity Summary (' + fname + ').') : 'Could not save HTML in this browser.';
        var stEl = node.querySelector('#mtss-status');
        if (stEl) stEl.textContent = statusText;
      };
    }

    render();
    return {
      getRollup: function () { return computeMtssRollup(records, { schoolName: schoolName }); },
      loadSyntheticCohort: function () { records = createSyntheticCohort12(); statusText = 'Loaded synthetic 12-student school cohort (STU-01..STU-12).'; render(); },
      importCsvText: function (csvText, name) {
        var parsed = parseImportedCsvText(csvText, name || 'import.csv');
        records = records.concat(parsed);
        statusText = 'Imported ' + parsed.length + ' record(s).';
        render();
        return parsed.length;
      },
      reset: function () { records = []; schoolName = ''; statusText = 'Cleared MTSS rollup records.'; render(); },
      destroy: function () { node.textContent = ''; }
    };
  }

  // ── Printable PPRA Parent/Caregiver Opt-In / Opt-Out Notice Kit (12 PPS Vital-Document Languages) ──
  var PPRA_STATUTE = '20 U.S.C. § 1232h';
  var PPRA_LANGUAGES = [
    {
      code: 'en', name: 'English', nativeName: 'English', dir: 'ltr',
      title: 'Annual Parent & Caregiver Notice: SEL Advisory Routines & PPRA Rights',
      statuteLine: 'Protection of Pupil Rights Amendment (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Dear Parent or Caregiver,',
      overview: 'Our school offers brief, universal, non-scored classroom advisory routines focused on calm focus habits, teamwork, respectful listening, and study organization. These routines use fictional scenarios, never diagnose or score student feelings, and keep student notes private.',
      rightsHeading: 'Your Rights Under Federal Law (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Right to Inspect Materials: You may review all 30 weekly SEL advisory lessons, slides, and student prompts before they are used in class.',
        'Right to Request Alternative Activities: You may request a quiet, non-SEL alternative reading or study activity for your student at any time with zero academic penalty.',
        'Right to Opt In or Opt Out: You may submit your signed participation preference below at any time during the school year.'
      ],
      prefHeading: 'Caregiver Participation Preference (Sign & Return Only If Recording or Changing Preference)',
      optInLabel: 'OPT IN — My student may participate in universal, non-scored SEL advisory lessons (right to pass always applies).',
      optOutLabel: 'OPT OUT / ALTERNATIVE ACTIVITY — Please provide my student an alternative quiet reading or independent study activity during SEL advisory at no penalty.',
      inspectLabel: 'REQUEST TO INSPECT — Please share a printed or offline copy of upcoming SEL advisory lessons for caregiver review.',
      studentCodeLabel: 'Student Code / Initials & Grade',
      caregiverNameLabel: 'Parent / Caregiver Printed Name',
      signatureLabel: 'Parent / Caregiver Signature',
      dateLabel: 'Date',
      privacyFoot: 'AlloFlow SEL routines run offline with zero AI, zero student accounts, zero tracking, and zero clinical or diagnostic screening.'
    },
    {
      code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr',
      title: 'Aviso Anual para Padres y Cuidadores: Rutinas de Orientación SEL y Derechos PPRA',
      statuteLine: 'Enmienda de Protección de los Derechos del Estudiante (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Estimado padre, madre o cuidador:',
      overview: 'Nuestra escuela ofrece breves rutinas universales y sin calificación en el aula sobre enfoque tranquilo, trabajo en equipo, escucha respetuosa y organización. Usan escenarios ficticios, nunca diagnostican ni califican emociones y mantienen privadas las notas.',
      rightsHeading: 'Sus Derechos Bajo la Ley Federal (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Derecho a Inspeccionar Materiales: Puede revisar con anticipación las 30 lecciones semanales de orientación SEL, diapositivas y actividades.',
        'Derecho a Solicitar Actividades Alternativas: Puede pedir una actividad tranquila de lectura o estudio alternativo sin ninguna penalización académica.',
        'Derecho a Autorizar o Excluir (Opt-In / Opt-Out): Puede entregar su preferencia firmada en cualquier momento del año escolar.'
      ],
      prefHeading: 'Preferencia de Participación Familiar (Firme y Devuelva para Registrar su Elección)',
      optInLabel: 'PARTICIPAR (OPT IN) — Mi estudiante puede participar en las lecciones universales y sin calificación de SEL (siempre puede pasar turno).',
      optOutLabel: 'NO PARTICIPAR / ACTIVIDAD ALTERNATIVA (OPT OUT) — Solicito una actividad alternativa de lectura o estudio tranquilo sin penalización.',
      inspectLabel: 'SOLICITUD DE REVISIÓN — Deseo revisar una copia impresa o sin conexión de las lecciones semanales de SEL.',
      studentCodeLabel: 'Código / Iniciales del Estudiante y Grado',
      caregiverNameLabel: 'Nombre Impreso del Padre/Cuidador',
      signatureLabel: 'Firma del Padre/Cuidador',
      dateLabel: 'Fecha',
      privacyFoot: 'Las rutinas SEL de AlloFlow funcionan sin conexión, sin IA, sin cuentas estudiantiles y sin evaluaciones clínicas.'
    },
    {
      code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr',
      title: 'Avis Annuel aux Parents et Responsables : Routines SEL et Droits PPRA',
      statuteLine: 'Protection of Pupil Rights Amendment (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Cher parent ou responsable légal,',
      overview: 'Notre école propose de courtes routines de classe universelles et non notées portant sur le calme, la concentration, la coopération et l’écoute respectueuse. Elles utilisent des situations fictives, ne posent aucun diagnostic et gardent les notes privées.',
      rightsHeading: 'Vos Droits Selon la Loi Fédérale (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Droit d’Inspection des Supports : Vous pouvez consulter à l’avance les 30 leçons hebdomadaires, diapositives et consignes SEL.',
        'Droit à une Activité Alternative : Vous pouvez demander une activité calme de lecture ou d’étude indépendante sans aucune pénalité scolaire.',
        'Droit d’Acceptation ou de Refus (Opt-In / Opt-Out) : Vous pouvez remettre votre choix signé à tout moment de l’année.'
      ],
      prefHeading: 'Préférence de Participation Familiale',
      optInLabel: 'ACCEPTER (OPT IN) — Mon enfant peut participer aux routines SEL universelles et non notées (droit de passer toujours garanti).',
      optOutLabel: 'REFUSER / ACTIVITÉ ALTERNATIVE (OPT OUT) — Veuillez proposer une activité calme de lecture ou d’étude sans pénalité.',
      inspectLabel: 'DEMANDE DE CONSULTATION — Je souhaite consulter une copie imprimée ou hors ligne des prochaines leçons SEL.',
      studentCodeLabel: 'Code / Initiales de l’Élève et Niveau',
      caregiverNameLabel: 'Nom en Lettres Moulées du Responsable',
      signatureLabel: 'Signature du Responsable',
      dateLabel: 'Date',
      privacyFoot: 'Les outils SEL AlloFlow fonctionnent hors ligne, sans IA, sans compte élève et sans dépistage clinique.'
    },
    {
      code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr',
      title: 'Aviso Anual às Famílias e Responsáveis: Rotinas SEL e Direitos PPRA',
      statuteLine: 'Protection of Pupil Rights Amendment (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Prezado(a) pai, mãe ou responsável,',
      overview: 'Nossa escola oferece breves rotinas universais e sem nota em sala de aula sobre foco calmo, trabalho em equipe, escuta respeitosa e organização. Utilizam situações fictícias, nunca fazem diagnóstico clínico e mantêm as anotações privadas.',
      rightsHeading: 'Seus Direitos Segundo a Lei Federal (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Direito de Inspecionar Materiais: Você pode revisar previamente todas as 30 lições semanais de SEL, slides e atividades.',
        'Direito a Atividades Alternativas: Você pode solicitar uma atividade tranquila de leitura ou estudo alternativo sem prejuízo acadêmico.',
        'Direito de Opt-In / Opt-Out: Você pode enviar sua preferência assinada abaixo a qualquer momento do ano letivo.'
      ],
      prefHeading: 'Preferência de Participação do Responsável',
      optInLabel: 'AUTORIZAR (OPT IN) — Meu/minha estudante pode participar das rotinas universais e sem nota de SEL (direito de passar sempre garantido).',
      optOutLabel: 'NÃO PARTICIPAR / ATIVIDADE ALTERNATIVA (OPT OUT) — Solicito uma atividade tranquila de leitura ou estudo independente sem penalidade.',
      inspectLabel: 'SOLICITAR REVISÃO — Gostaria de inspecionar uma cópia impressa ou offline das próximas lições SEL.',
      studentCodeLabel: 'Código / Iniciais do Estudante e Série',
      caregiverNameLabel: 'Nome Completo do Responsável',
      signatureLabel: 'Assinatura do Responsável',
      dateLabel: 'Data',
      privacyFoot: 'As rotinas SEL do AlloFlow funcionam offline, sem IA, sem contas estudantis e sem triagem clínica.'
    },
    {
      code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl',
      title: 'إشعار سنوي لأولياء الأمور ومقدمي الرعاية: أنشطة التوجيه الصفي وحقوق قانون PPRA',
      statuteLine: 'تعديل حماية حقوق الطلاب الفيدرالي (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'ولي الأمر ومقدم الرعاية الكريم،',
      overview: 'تقدم مدرستنا أنشطة صفية قصيرة وشاملة وغير مقيمة بالدرجات للتركيز الهادئ والعمل الجماعي والاستماع المحترم وتنظيم الدراسة. تعتمد على أمثلة خيالية، ولا تشخص المشاعر أبداً، وتحفظ ملاحظات الطالب بخصوصية تامة.',
      rightsHeading: 'حقوقكم بموجب القانون الفيدرالي (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'حق الاطلاع على المواد: يحق لكم مراجعة جميع دروس التوجيه الأسبوعية الثلاثين والشرائح والأنشطة قبل تقديمها في الصف.',
        'حق طلب نشاط بديل: يحق لكم طلب نشاط قراءة أو دراسة هادئة بديلة لطالبكم في أي وقت دون أي تأثير على الدرجات.',
        'حق الموافقة أو الإعفاء (Opt-In / Opt-Out): يمكنكم تقديم اختياركم الموقع أدناه في أي وقت خلال العام الدراسي.'
      ],
      prefHeading: 'اختيار ولي الأمر للمشاركة (يرجى التوقيع والإعادة لتسجيل اختياركم)',
      optInLabel: 'موافقة على المشاركة (OPT IN) — يمكن لطالبي المشاركة في أنشطة التوجيه الصفي غير المقيمة بالدرجات (مع حق التخطي دائماً).',
      optOutLabel: 'عدم المشاركة / نشاط بديل (OPT OUT) — أرجو توفير نشاط قراءة أو دراسة هادئة بديلة لطالبي دون أي عقوبة أكاديمية.',
      inspectLabel: 'طلب الاطلاع على الدروس — أرغب في مراجعة نسخة مطبوعة أو غير متصلة بالإنترنت من دروس التوجيه القادمة.',
      studentCodeLabel: 'رمز الطالب / الأحرف الأولى والصف',
      caregiverNameLabel: 'اسم ولي الأمر مطبوعاً',
      signatureLabel: 'توقيع ولي الأمر',
      dateLabel: 'التاريخ',
      privacyFoot: 'تعمل أنشطة AlloFlow دون إنترنت ودون ذكاء اصطناعي ودون حسابات طلابية وليست فحصاً سريرياً أبداً.'
    },
    {
      code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr',
      title: 'Ogeysiiska Sannadlaha ee Waalidiinta: Kulammada SEL iyo Xuquuqda PPRA',
      statuteLine: 'Sharciga Ilaalinta Xuquuqda Ardayda (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Waalidka iyo Mas’uulka Sharafta leh,',
      overview: 'Dugsigeennu wuxuu bixiyaa kulamo gaaban oo fasalka ah oo aan dhibco lahayn oo ku saabsan degenaansho, wadashaqeyn, dhageysi xushmad leh iyo qorsheyn. Waxay isticmaalaan sheekooyin male-awaal ah mana aha baaritaan caafimaad.',
      rightsHeading: 'Xuquuqdaada Sharciga Federaalka (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Xuquuqda Kormeerka Agabka: Waad dib u eegi kartaa dhammaan 30-ka cashar ee toddobaadlaha ah iyo slaydhyada ka hor inta aan la barin.',
        'Xuquuqda Codsashada Hawl Beddel ah: Waad codsan kartaa akhris deggan ama waxbarasho gaar ah oo beddel ah adigoon wax dhibco ah lumin.',
        'Xuquuqda Ka-qaybgalka ama Ka-bixidda (Opt-In / Opt-Out): Waad soo gudbin kartaa doorashadaada saxeexan wakhti kasta.'
      ],
      prefHeading: 'Doorashada Ka-qaybgalka ee Waalidka',
      optInLabel: 'KA-QAYBGAL (OPT IN) — Ardaygaygu wuu ka qaybgeli karaa casharrada SEL ee aan dhibcaha lahayn (xaqa dhaafidda had iyo jeer waa furan yahay).',
      optOutLabel: 'KA-BIXID / HAWL BEDDEL AH (OPT OUT) — Fadlan sii ardaygayga hawl akhris ama waxbarasho deggan oo beddel ah iyadoo aan wax ciqaab ah jirin.',
      inspectLabel: 'CODSI EEGIS — Waxaan jeclaan lahaa inaan eego nuqul daabacan oo ah casharrada SEL ee soo socda.',
      studentCodeLabel: 'Koodhka / Xarfaha Ardayga iyo Fasalka',
      caregiverNameLabel: 'Magaca Waalidka / Mas’uulka',
      signatureLabel: 'Saxeexa Waalidka / Mas’uulka',
      dateLabel: 'Taariikhda',
      privacyFoot: 'Hawlaha AlloFlow SEL waxay u shaqeeyaan internet la’aan, AI la’aan, akoon la’aan, mana aha baaritaan caafimaad.'
    },
    {
      code: 'ln', name: 'Lingala', nativeName: 'Lingála', dir: 'ltr',
      title: 'Liyebo ya Mobu mpo na Baboti: Boyekoli ya SEL mpe Makoki ya PPRA',
      statuteLine: 'Protection of Pupil Rights Amendment (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Moboti to Mobateli ya bolingo,',
      overview: 'Eteyelo na biso ezali na ngonga mokuse ya kelasi kozanga bapwɛ mpo na koyekola kimya, kosala elongo, koyoka na limemia mpe kobongisa mosala. Basalelaka masolo ya makanisi mpamba, ezali ekizamɛ ya monganga te.',
      rightsHeading: 'Makoki na Yo na Mibeko ya Ekolo (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Likoki ya Kotala Mikanda: Okoki kotala liboso mateya nyonso 30 ya pɔsɔ na pɔsɔ mpe ba-slide ya SEL.',
        'Likoki ya Kosɛnga Mosala Mosusu: Okoki kosɛnga mosala ya kotánga na kimya mpo na mwana na yo kozanga kokitisa bapwɛ.',
        'Likoki ya Kondima to Koboya (Opt-In / Opt-Out): Okoki kotinda liponi na yo oyo etiaki sinyatire ntango nyonso ya mobu.'
      ],
      prefHeading: 'Liponi ya Moboti mpo na Kosangana',
      optInLabel: 'KONDIMA (OPT IN) — Mwana na ngai akoki kosangana na mateya ya SEL kozanga bapwɛ (likoki ya koleka ezali ntango nyonso).',
      optOutLabel: 'KOBOYA / MOSALA MOSUSU (OPT OUT) — Nasɛngi bópesa mwana na ngai mosala ya kotánga na kimya kozanga etumbu.',
      inspectLabel: 'KOSƐNGA KOTALA — Nalingi kotala kopi ya papye ya mateya ya SEL oyo ekoya.',
      studentCodeLabel: 'Kode / Balɛtɛlɛ ya Mwana mpe Kelasi',
      caregiverNameLabel: 'Kombo ya Moboti / Mobateli',
      signatureLabel: 'Sinyatire ya Moboti / Mobateli',
      dateLabel: 'Mokolo',
      privacyFoot: 'Bisaleli ya AlloFlow SEL esalaka kozanga internet, kozanga IA, kozanga kɔnti ya mwana mpe ezali ekizamɛ ya monganga te.'
    },
    {
      code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr',
      title: 'Itangazo rya Buri Mwaka ku Babyeyi: Amasomo ya SEL n’Uburenganzira bwa PPRA',
      statuteLine: 'Protection of Pupil Rights Amendment (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Mubyeyi cyangwa Murera dukunda,',
      overview: 'Ishuri ryacu ritanga imyitozo migufi yo mu ishuri itagira amanota yibanda ku gutuza, gukorera hamwe, gutega amatwi mu cyubahiro no gutegura imirimo. Hakoreshwa ingero zihimbano kandi si isuzuma ry’ubuvuzi.',
      rightsHeading: 'Uburenganzira Bwawe mu Mategeko (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Uburenganzira bwo Gusuzuma Ibikoresho: Ushobora gusoma mbere amasomo yose 30 ya buri cyumweru ya SEL n’ibiganiro byayo.',
        'Uburenganzira bwo Gusaba Igikorwa Gisimbura: Ushobora gusaba igikorwa gituje cyo gusoma cyangwa kwiga ku giti cye nta ngaruka ku manota.',
        'Uburenganzira bwo Kwemera cyangwa Guhakana (Opt-In / Opt-Out): Ushobora gutanga amahitamo yawe asinywe igihe icyo ari cyo cyose.'
      ],
      prefHeading: 'Amahitamo y’Umubyeyi ku Kwigira Hamwe',
      optInLabel: 'KWEMERA (OPT IN) — Umwana wanjye ashobora kwitabira amasomo ya SEL atagira amanota (uburenganzira bwo gusimbuka buhoraho).',
      optOutLabel: 'GUHAKANA / IGIKORWA GISIMBURA (OPT OUT) — Musabwe guha umwana wanjye igikorwa gituje cyo gusoma nta gihano cy’amanota.',
      inspectLabel: 'GUSABA GUSOMA — Nifuza kubona kopi icapye y’amasomo ya SEL ataha kugira ngo nyasuzume.',
      studentCodeLabel: 'Kode / Inyuguti z’Umunyeshuri n’Ishuri',
      caregiverNameLabel: 'Amazina y’Umubyeyi / Umurera',
      signatureLabel: 'Umukono w’Umubyeyi / Umurera',
      dateLabel: 'Itariki',
      privacyFoot: 'Ibikoresho bya AlloFlow SEL bikora nta murandasi, nta AI, nta konti y’umunyeshuri kandi si isuzuma ry’ubuvuzi.'
    },
    {
      code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr',
      title: 'Thông Báo Thường Niên Cho Phụ Huynh: Hoạt Động SEL & Quyền Theo Luật PPRA',
      statuteLine: 'Đạo Luật Bảo Vệ Quyền Học Sinh (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Kính gửi Quý Phụ huynh và Người giám hộ,',
      overview: 'Trường chúng tôi tổ chức các hoạt động sinh hoạt lớp ngắn gọn, không chấm điểm về thói quen tập trung bình tĩnh, làm việc nhóm, lắng nghe tôn trọng và sắp xếp bài vở. Các bài học dùng tình huống giả định, không chẩn đoán lâm sàng và giữ kín ghi chú cá nhân.',
      rightsHeading: 'Quyền Của Quý Vị Theo Luật Liên Bang (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Quyền Kiểm Tra Tài Liệu: Quý vị có quyền xem trước toàn bộ 30 bài học sinh hoạt SEL hằng tuần, trang trình chiếu và câu hỏi gợi ý.',
        'Quyền Yêu Cầu Hoạt Động Thay Thế: Quý vị có thể yêu cầu hoạt động đọc sách hoặc tự học yên tĩnh thay thế bất kỳ lúc nào mà không bị trừ điểm.',
        'Quyền Chọn Tham Gia Hoặc Không Tham Gia (Opt-In / Opt-Out): Quý vị có thể ký và gửi lựa chọn bên dưới bất kỳ lúc nào trong năm học.'
      ],
      prefHeading: 'Lựa Chọn Tham Gia Của Phụ Huynh',
      optInLabel: 'THAM GIA (OPT IN) — Con tôi có thể tham gia các bài sinh hoạt SEL không chấm điểm (luôn có quyền bỏ qua lượt).',
      optOutLabel: 'KHÔNG THAM GIA / HOẠT ĐỘNG THAY THẾ (OPT OUT) — Vui lòng sắp xếp hoạt động đọc sách hoặc tự học yên tĩnh thay thế không ảnh hưởng điểm số.',
      inspectLabel: 'YÊU CẦU XEM TÀI LIỆU — Tôi muốn xem trước bản in hoặc bản ngoại tuyến của các bài học SEL sắp tới.',
      studentCodeLabel: 'Mã Học Sinh / Chữ Cái Đầu & Lớp',
      caregiverNameLabel: 'Họ Tên Phụ Huynh / Người Giám Hộ',
      signatureLabel: 'Chữ Ký Phụ Huynh / Người Giám Hộ',
      dateLabel: 'Ngày',
      privacyFoot: 'Công cụ SEL AlloFlow chạy ngoại tuyến, không dùng AI, không tạo tài khoản học sinh và không sàng lọc lâm sàng.'
    },
    {
      code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', dir: 'ltr',
      title: '家长与监护人年度通知：SEL 班级辅导常规与 PPRA 法定权利',
      statuteLine: '联邦《学生权利保护修正案》(PPRA — 20 U.S.C. § 1232h)',
      greeting: '尊敬的家长或监护人：',
      overview: '我校开展简短、面向全班且不计分的课堂辅导常规活动，聚焦平静专注、团队合作、尊重倾听与学习规划。活动均采用虚构情景，绝不进行临床诊断或情绪打分，且个人笔记严格保密。',
      rightsHeading: '您在联邦法律下的权利 (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        '提前审阅材料权：您有权提前查阅全部 30 周 SEL 辅导教案、演示幻灯片和学生活动提示。',
        '申请替代活动权：您可随时为孩子申请安静的自主阅读或学科自习替代活动，绝不影响学业成绩。',
        '选择参与或退出权 (Opt-In / Opt-Out)：您可在学年内随时签署并提交下方参与意愿。'
      ],
      prefHeading: '家长参与意愿表（请签字交回以登记或更改选择）',
      optInLabel: '同意参与 (OPT IN) — 我的孩子可以参与不计分的通用 SEL 辅导课程（始终保留跳过发言权）。',
      optOutLabel: '选择退出 / 替代活动 (OPT OUT) — 请在 SEL 辅导时段为我的孩子安排安静的替代阅读或自习活动，且不计扣分。',
      inspectLabel: '申请查阅材料 — 请向我提供即将开展的 SEL 辅导课程打印版或离线副本以便审阅。',
      studentCodeLabel: '学生代码 / 姓名缩写与年级',
      caregiverNameLabel: '家长 / 监护人正楷姓名',
      signatureLabel: '家长 / 监护人签名',
      dateLabel: '日期',
      privacyFoot: 'AlloFlow SEL 活动全程离线运行，零人工智能、零学生账号、零网络追踪，绝非临床评估。'
    },
    {
      code: 'km', name: 'Khmer', nativeName: 'ភាសាខ្មែរ', dir: 'ltr',
      title: 'សេចក្តីជូនដំណឹងប្រចាំឆ្នាំសម្រាប់មាតាបិតា និងអ្នកថែទាំ៖ សកម្មភាព SEL និងសិទ្ធិ PPRA',
      statuteLine: 'ច្បាប់ការពារសិទ្ធិសិស្សសហព័ន្ធ (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'គោរពជូនមាតាបិតា និងអ្នកថែទាំជាទីគោរព,',
      overview: 'សាលារៀនរបស់យើងផ្តល់សកម្មភាពថ្នាក់រៀនខ្លីៗ និងមិនដាក់ពិន្ទុអំពីការផ្តោតអារម្មណ៍ស្ងប់ស្ងាត់ ការធ្វើការជាក្រុម ការស្តាប់ដោយគោរព និងការរៀបចំការសិក្សា។ កម្មវិធីនេះប្រើឧទាហរណ៍ប្រឌិត មិនវិនិច្ឆ័យសុខភាពផ្លូវចិត្ត និងរក្សាឯកជនភាពរបស់សិស្ស។',
      rightsHeading: 'សិទ្ធិរបស់លោកអ្នកក្រោមច្បាប់សហព័ន្ធ (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'សិទ្ធិពិនិត្យមើលឯកសារ៖ លោកអ្នកអាចពិនិត្យមើលមេរៀន SEL ទាំង ៣០ សប្តាហ៍ ស្លាយ និងសំណួរទាំងអស់ជាមុនបាន។',
        'សិទ្ធិស្នើសុំសកម្មភាពជំនួស៖ លោកអ្នកអាចស្នើសុំសកម្មភាពអាន ឬសិក្សាស្ងប់ស្ងាត់ជំនួសនៅពេលណាក៏បាន ដោយគ្មានការកាត់ពិន្ទុឡើយ។',
        'សិទ្ធិជ្រើសរើសចូលរួម ឬមិនចូលរួម (Opt-In / Opt-Out)៖ លោកអ្នកអាចចុះហត្ថលេខាលើជម្រើសខាងក្រោមនៅពេលណាក៏បានក្នុងឆ្នាំសិក្សា។'
      ],
      prefHeading: 'ជម្រើសការចូលរួមរបស់មាតាបិតា ឬអ្នកថែទាំ',
      optInLabel: 'ចូលរួម (OPT IN) — កូនរបស់ខ្ញុំអាចចូលរួមក្នុងសកម្មភាព SEL មិនដាក់ពិន្ទុ (សិទ្ធិសុំរំលងតែងតែមានជានិច្ច)។',
      optOutLabel: 'មិនចូលរួម / សកម្មភាពជំនួស (OPT OUT) — សូមផ្តល់សកម្មភាពអាន ឬសិក្សាស្ងប់ស្ងាត់ជំនួសដោយគ្មានការពិន័យពិន្ទុ។',
      inspectLabel: 'ស្នើសុំពិនិត្យឯកសារ — ខ្ញុំសូមពិនិត្យច្បាប់ចម្លងបោះពុម្ពនៃមេរៀន SEL ខាងមុខ។',
      studentCodeLabel: 'កូដសិស្ស / អក្សរកាត់ និងថ្នាក់',
      caregiverNameLabel: 'ឈ្មោះមាតាបិតា / អ្នកថែទាំ',
      signatureLabel: 'ហត្ថលេខាមាតាបិតា / អ្នកថែទាំ',
      dateLabel: 'កាលបរិច្ឆេទ',
      privacyFoot: 'កម្មវិធី AlloFlow SEL ដំណើរការក្រៅបណ្តាញ ដោយគ្មាន AI គ្មានគណនីសិស្ស និងមិនមែនជាការពិនិត្យវេជ្ជសាស្ត្រឡើយ។'
    },
    {
      code: 'uk', name: 'Ukrainian', nativeName: 'Українська', dir: 'ltr',
      title: 'Щорічне повідомлення для батьків і опікунів: Заняття SEL та права за PPRA',
      statuteLine: 'Поправка про захист прав учнів (PPRA — 20 U.S.C. § 1232h)',
      greeting: 'Шановні батьки та опікуни,',
      overview: 'Наша школа проводить короткі універсальні заняття без оцінювання, присвячені спокійній концентрації, командній роботі, уважному слуханню та організації навчання. Використовуються вигадані приклади; заняття не є клінічною діагностикою, а нотатки учнів залишаються приватними.',
      rightsHeading: 'Ваші права за федеральним законом (PPRA — 20 U.S.C. § 1232h)',
      rights: [
        'Право ознайомитися з матеріалами: Ви можете заздалегідь переглянути всі 30 тижневих занять SEL, слайди та завдання.',
        'Право на альтернативну діяльність: Ви можете в будь-який час попросити про спокійне альтернативне читання чи самостійне навчання без жодного зниження оцінок.',
        'Право на згоду або відмову (Opt-In / Opt-Out): Ви можете подати підписаний вибір нижче в будь-який момент навчального року.'
      ],
      prefHeading: 'Вибір участі від батьків або опікунів',
      optInLabel: 'ПОГОДЖУЮСЬ (OPT IN) — Моя дитина може брати участь в універсальних заняттях SEL без оцінок (право пропустити хід діє завжди).',
      optOutLabel: 'ВІДМОВЛЯЮСЬ / АЛЬТЕРНАТИВНЕ ЗАВДАННЯ (OPT OUT) — Прошу надати альтернативне спокійне читання або самостійну роботу без штрафних оцінок.',
      inspectLabel: 'ЗАПИТ НА ОЗНАЙОМЛЕННЯ — Прошу надати друковану або офлайн-копію наступних занять SEL для ознайомлення.',
      studentCodeLabel: 'Код / Ініціали учня та клас',
      caregiverNameLabel: 'Прізвище та ім’я батька / опікуна',
      signatureLabel: 'Підпис батька / опікуна',
      dateLabel: 'Дата',
      privacyFoot: 'Інструменти AlloFlow SEL працюють офлайн без ШІ, без облікових записів учнів і без клінічного скринінгу.'
    }
  ];

  function listPpraLanguages() {
    return PPRA_LANGUAGES.map(function (l) {
      return { code: l.code, name: l.name, nativeName: l.nativeName, dir: l.dir };
    });
  }

  function getPpraLanguage(code) {
    var c = String(code || 'en').trim().toLowerCase();
    for (var i = 0; i < PPRA_LANGUAGES.length; i++) {
      if (PPRA_LANGUAGES[i].code === c) return PPRA_LANGUAGES[i];
    }
    return PPRA_LANGUAGES[0];
  }

  function renderPpraNoticeSection(pack, opts) {
    var o = opts || {};
    var schoolName = String(o.schoolName || '').trim();
    var districtName = String(o.districtName || '').trim();
    var schoolYear = String(o.schoolYear || '2026–2027').trim();
    var contactRole = String(o.contactRole || 'School Counseling / Main Office').trim();
    var metaBits = [];
    if (districtName) metaBits.push(escHtml(districtName));
    if (schoolName) metaBits.push(escHtml(schoolName));
    metaBits.push(escHtml(schoolYear));
    metaBits.push(escHtml(contactRole));

    return '<section class="ppra-col" lang="' + escHtml(pack.code) + '" dir="' + escHtml(pack.dir) + '">' +
      '<p class="ppra-banner">' + escHtml(pack.title) + '</p>' +
      '<p class="ppra-statute"><strong>' + escHtml(pack.statuteLine) + '</strong></p>' +
      '<p class="ppra-meta">' + metaBits.join(' · ') + '</p>' +
      '<p>' + escHtml(pack.greeting) + '</p>' +
      '<p>' + escHtml(pack.overview) + '</p>' +
      '<h2>' + escHtml(pack.rightsHeading) + '</h2>' +
      '<ul>' + pack.rights.map(function (r) { return '<li>' + escHtml(r) + '</li>'; }).join('') + '</ul>' +
      '<div class="ppra-form">' +
        '<h3>' + escHtml(pack.prefHeading) + '</h3>' +
        '<p class="chk">☐ ' + escHtml(pack.optInLabel) + '</p>' +
        '<p class="chk">☐ ' + escHtml(pack.optOutLabel) + '</p>' +
        '<p class="chk">☐ ' + escHtml(pack.inspectLabel) + '</p>' +
        '<div class="sig-grid">' +
          '<div><strong>' + escHtml(pack.studentCodeLabel) + ':</strong><span class="line"></span></div>' +
          '<div><strong>' + escHtml(pack.caregiverNameLabel) + ':</strong><span class="line"></span></div>' +
          '<div><strong>' + escHtml(pack.signatureLabel) + ':</strong><span class="line"></span></div>' +
          '<div><strong>' + escHtml(pack.dateLabel) + ':</strong><span class="line"></span></div>' +
        '</div>' +
      '</div>' +
      '<p class="ppra-foot">' + escHtml(pack.privacyFoot) + '</p>' +
    '</section>';
  }

  var PPRA_PRINT_CSS = 'body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:12px auto;max-width:920px;line-height:1.42;font-size:12px}' +
    '.bilingual-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}@media (max-width:680px){.bilingual-grid{grid-template-columns:1fr}}' +
    '.ppra-col{border:1.5px solid #334155;border-radius:8px;padding:12px 14px;background:#fff}' +
    '.ppra-banner{font-size:1.05rem;font-weight:800;color:#1e3a5f;margin:0 0 4px;border-bottom:2px solid #1e3a5f;padding-bottom:4px}' +
    '.ppra-statute{font-size:.82rem;color:#0f766e;margin:0 0 4px}.ppra-meta{font-size:.8rem;color:#475569;margin:0 0 8px}' +
    'h2{font-size:.94rem;color:#1e3a5f;margin:10px 0 4px}h3{font-size:.9rem;color:#1e3a5f;margin:0 0 6px}ul{margin:4px 0 8px;padding-inline-start:18px}li{margin:3px 0}' +
    '.ppra-form{border:1px solid #64748b;background:#f8fafc;border-radius:6px;padding:9px 11px;margin:8px 0}.chk{margin:5px 0;font-size:.86rem}' +
    '.sig-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;margin-top:8px;font-size:.82rem}' +
    '.line{display:block;border-bottom:1.5px solid #334155;height:18px;margin-top:2px}' +
    '.ppra-foot{border-left:3px solid #0f766e;background:#f0fdfa;padding:6px 9px;font-size:.78rem;margin:8px 0 0}' +
    '.kit-page{margin-bottom:16px;page-break-after:always;break-after:page}.kit-page:last-child{page-break-after:auto;break-after:auto}' +
    '@media print{body{margin:0}.ppra-col{break-inside:avoid}}';

  function buildPpraNoticeHtml(langCode, opts) {
    var pack = getPpraLanguage(langCode);
    var en = PPRA_LANGUAGES[0];
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var bilingual = pack.code !== 'en';
    var bodyInner = bilingual
      ? ('<div class="bilingual-grid">\n' + renderPpraNoticeSection(pack, o) + '\n' + renderPpraNoticeSection(en, o) + '\n</div>\n')
      : renderPpraNoticeSection(en, o);

    return '<!doctype html>\n<html lang="' + escHtml(pack.code) + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>PPRA Parent/Caregiver Opt-In / Opt-Out Notice (' + escHtml(pack.name) + ' · ' + PPRA_STATUTE + ')</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:11mm}' + PPRA_PRINT_CSS + '</style>\n' +
      '</head>\n<body>\n' + bodyInner + '</body>\n</html>\n';
  }

  function buildPpraAllLanguagesKitHtml(opts) {
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var en = PPRA_LANGUAGES[0];
    var pages = PPRA_LANGUAGES.map(function (pack) {
      var inner = pack.code === 'en'
        ? renderPpraNoticeSection(en, o)
        : ('<div class="bilingual-grid">' + renderPpraNoticeSection(pack, o) + renderPpraNoticeSection(en, o) + '</div>');
      return '<div class="kit-page" data-ppra-lang="' + escHtml(pack.code) + '">' + inner + '</div>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>PPRA Parent/Caregiver Opt-In / Opt-Out Notice Kit — All 12 PPS Languages (' + PPRA_STATUTE + ')</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:11mm}' + PPRA_PRINT_CSS + '</style>\n' +
      '</head>\n<body>\n' + pages + '\n</body>\n</html>\n';
  }

  // ── School-Year Monthly Pacing Calendar (.ics RFC 5545) ───────────────────────
  var MONTHLY_PACING_THEMES = [
    { monthOffset: 0, monthLabel: 'September', competencyId: 'self-awareness', weeks: [1, 2, 3], focus: 'Launch routines, energy readiness, feeling vocabulary, and everyday strengths.' },
    { monthOffset: 1, monthLabel: 'October', competencyId: 'self-awareness', weeks: [4, 5, 6], focus: 'Values compass, optional grounding anchors, and critical media self-respect.' },
    { monthOffset: 2, monthLabel: 'November', competencyId: 'self-management', weeks: [7, 8, 9], focus: 'Personal calm reset menus, managing stress load early, and rest routines.' },
    { monthOffset: 3, monthLabel: 'December', competencyId: 'self-management', weeks: [10, 11, 12], focus: 'Sensory workspace tuning, chunking tasks into Step 1, and growth persistence.' },
    { monthOffset: 4, monthLabel: 'January', competencyId: 'social-awareness', weeks: [13, 14, 15], focus: 'Two-lens perspective-taking, welcoming belonging, and Universal Design access.' },
    { monthOffset: 5, monthLabel: 'February', competencyId: 'social-awareness', weeks: [16, 17, 18], focus: 'Honoring names and languages, gratitude for helpers, and shared-space stewardship.' },
    { monthOffset: 6, monthLabel: 'March', competencyId: 'relationship-skills', weeks: [19, 20, 21], focus: 'Active listening, fair teamwork roles, and calm everyday conflict repair.' },
    { monthOffset: 7, monthLabel: 'April', competencyId: 'relationship-skills', weeks: [22, 23, 24], focus: 'Clear assertive requests, inclusive circle protocols, and healthy boundaries.' },
    { monthOffset: 8, monthLabel: 'May', competencyId: 'responsible-decision-making', weeks: [25, 26, 27], focus: 'Pause-think-choose habits, weighing Now vs. Later trade-offs, and integrity.' },
    { monthOffset: 9, monthLabel: 'June', competencyId: 'responsible-decision-making', weeks: [28, 29, 30], focus: 'Self-advocacy for learning supports, pathway curiosity, and year-end celebration.' }
  ];

  function icsEscape(text) {
    return String(text == null ? '' : text)
      .replace(/\\/g, '\\\\')
      .replace(/\r\n|\r|\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  function foldIcsLine(line) {
    var str = String(line || '');
    if (str.length <= 75) return str;
    var out = [];
    var pos = 0;
    while (pos < str.length) {
      var chunkLen = pos === 0 ? 75 : 74;
      out.push((pos === 0 ? '' : ' ') + str.slice(pos, pos + chunkLen));
      pos += chunkLen;
    }
    return out.join('\r\n');
  }

  function formatIcsDateUtc(dateObj) {
    var y = dateObj.getUTCFullYear();
    var m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
    var d = String(dateObj.getUTCDate()).padStart(2, '0');
    return '' + y + m + d;
  }

  function addUtcDays(dateObj, days) {
    return new Date(Date.UTC(dateObj.getUTCFullYear(), dateObj.getUTCMonth(), dateObj.getUTCDate() + days));
  }

  function buildSchoolYearPacingIcs(gradeBand, opts) {
    var band = normalizeBand(gradeBand || 'K-5');
    var bandInfo = getBandInfo(band);
    var o = opts || {};
    var startYear = Math.max(2024, Math.min(2040, Math.round(Number(o.startYear) || 2026)));
    var schoolName = String(o.schoolName || '').trim();
    var stamp = startYear + '0901T080000Z';
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AlloFlow//SEL Advisory Pacing Calendar//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      foldIcsLine('X-WR-CALNAME:' + icsEscape('AlloFlow SEL Pacing (' + bandInfo.label + ' · ' + startYear + '-' + (startYear + 1) + ')'))
    ];

    // 10 Monthly CASEL Theme Milestone VEVENTs (Sept–June)
    MONTHLY_PACING_THEMES.forEach(function (m, idx) {
      var monthZero = 8 + m.monthOffset; // 8 = Sept
      var y = startYear + Math.floor(monthZero / 12);
      var mo = monthZero % 12;
      var start = new Date(Date.UTC(y, mo, 1));
      var end = addUtcDays(start, 1);
      var comp = getCompetency(m.competencyId);
      var summary = m.monthLabel + ' CASEL Theme: ' + comp.name + ' (Weeks ' + m.weeks[0] + '-' + m.weeks[m.weeks.length - 1] + ')';
      var desc = (schoolName ? (schoolName + ' — ') : '') + bandInfo.label + ' (' + bandInfo.durationMin + ' min). ' + m.focus + ' Non-scored Tier 1 SEL advisory; PPRA-aligned right to pass.';
      lines.push(
        'BEGIN:VEVENT',
        foldIcsLine('UID:alloflow-sel-month-' + band.toLowerCase() + '-' + startYear + '-' + (idx + 1) + '@alloflow.local'),
        'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + formatIcsDateUtc(start),
        'DTEND;VALUE=DATE:' + formatIcsDateUtc(end),
        foldIcsLine('SUMMARY:' + icsEscape(summary)),
        foldIcsLine('DESCRIPTION:' + icsEscape(desc)),
        foldIcsLine('CATEGORIES:' + icsEscape('SEL,CASEL,' + comp.name + ',' + band)),
        'END:VEVENT'
      );
    });

    // 30 Weekly Advisory VEVENTs starting the first Monday on/after Sept 7
    var firstMon = new Date(Date.UTC(startYear, 8, 7));
    while (firstMon.getUTCDay() !== 1) firstMon = addUtcDays(firstMon, 1);

    var weeks = listWeeks(band);
    weeks.forEach(function (lesson, idx) {
      var weekDate = addUtcDays(firstMon, idx * 7);
      var nextDay = addUtcDays(weekDate, 1);
      var summary = 'SEL Week ' + lesson.week + ' (' + band + '): ' + lesson.title;
      var desc = 'CASEL: ' + lesson.competencyName + ' | Theme: ' + lesson.theme + ' | Duration: ' + lesson.durationMin + ' min | Tool: ' + lesson.linkedToolName + ' | Family prompt: ' + lesson.familyAtHomePrompt;
      lines.push(
        'BEGIN:VEVENT',
        foldIcsLine('UID:alloflow-sel-week-' + band.toLowerCase() + '-' + startYear + '-w' + lesson.week + '@alloflow.local'),
        'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + formatIcsDateUtc(weekDate),
        'DTEND;VALUE=DATE:' + formatIcsDateUtc(nextDay),
        foldIcsLine('SUMMARY:' + icsEscape(summary)),
        foldIcsLine('DESCRIPTION:' + icsEscape(desc)),
        foldIcsLine('CATEGORIES:' + icsEscape('SEL Advisory,' + lesson.competencyName + ',' + band)),
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  // ── Standalone Restorative & Community Circle Prompt Bank (18 Prompts: 6 K-2, 6 Gr 3-5, 6 Gr 6-12) ──
  var CIRCLE_CATEGORIES = [
    'Opening Check-In',
    'Repairing Harm',
    'Re-Entry After Conflict',
    'Gratitude & Strengths'
  ];

  var RESTORATIVE_CIRCLE_PROMPTS = [
    // 6 K–2 Prompts (Primary: picture/movement cues, shorter 10-min circles)
    {
      id: 'rc-k2-1', band: 'K-2', bandLabel: 'Grades K-2 (Primary)', category: 'Opening Check-In', durationMin: 10,
      title: 'Weather-Hand Morning Check-In',
      prompt: 'Show with your hands which weather matches your energy right now: sunny circle (calm), breezy wiggle (fast), gentle raindrop (tired), or hands folded in lap (pass).',
      stem: 'Today my morning weather feels like ___ (or quiet gesture / pass).',
      facilitatorTip: 'Keep eyes open and movement optional; honor any silent gesture or polite pass immediately.'
    },
    {
      id: 'rc-k2-2', band: 'K-2', bandLabel: 'Grades K-2 (Primary)', category: 'Opening Check-In', durationMin: 10,
      title: 'Animal Helper Greeting Circle',
      prompt: 'Hold the talking piece and share (or act out!) one friendly animal move—like a calm turtle or a cheerful dolphin—to say hello to our circle.',
      stem: 'Hello circle! My friendly animal today is ___.',
      facilitatorTip: 'Offer picture animal cards or AAC symbols so non-speaking learners participate equally.'
    },
    {
      id: 'rc-k2-3', band: 'K-2', bandLabel: 'Grades K-2 (Primary)', category: 'Repairing Harm', durationMin: 10,
      title: 'Oops & Fix-It Block Tower',
      prompt: 'When a fictional puppet accidentally bumps a friend’s drawing or blocks, what is one kind "Oops + Helper" move that helps fix the moment?',
      stem: 'Oops! I can help fix it by ___ (or ask: Would it help if I ___?).',
      facilitatorTip: 'Keep apologies voluntary and concrete; practice asking "Would it help if I...?" instead of forcing scripted sorrys.'
    },
    {
      id: 'rc-k2-4', band: 'K-2', bandLabel: 'Grades K-2 (Primary)', category: 'Repairing Harm', durationMin: 10,
      title: 'Fair-Trade Turn Circle',
      prompt: 'Two fictional friends both wanted the same red paint cup and feelings got bumpy. Name one fair-trade idea (timer, share tray, take turns) that helps both friends feel safe.',
      stem: 'A fair trade both friends could try is ___.',
      facilitatorTip: 'Remind children that if anyone feels hurt or unsafe, getting a trusted grown-up is always the first step.'
    },
    {
      id: 'rc-k2-5', band: 'K-2', bandLabel: 'Grades K-2 (Primary)', category: 'Re-Entry After Conflict', durationMin: 10,
      title: 'Welcome-Back Wave After a Reset',
      prompt: 'After a classmate takes a quiet break in the calming corner, what warm, low-pressure gesture helps them rejoin our rug or table without feeling embarrassed?',
      stem: 'A calm way to welcome a friend back is ___ (smile, point to page, or make room).',
      facilitatorTip: 'Model welcoming back without asking "Why did you leave?" so re-entry stays dignified.'
    },
    {
      id: 'rc-k2-6', band: 'K-2', bandLabel: 'Grades K-2 (Primary)', category: 'Gratitude & Strengths', durationMin: 10,
      title: 'Sparkle-Helper Appreciation Round',
      prompt: 'Name or point to one helper move you noticed in our classroom today—like holding a door, sharing crayons, or listening with calm hands.',
      stem: 'Thank you to a helper who ___!',
      facilitatorTip: 'Allow thanking a fictional helper, a school staff role, or passing quietly.'
    },

    // 6 Gr 3–5 Prompts (Upper Elementary: peer problem-solving, perspective-taking, reflection stems)
    {
      id: 'rc-35-1', band: '3-5', bandLabel: 'Grades 3-5 (Upper Elementary)', category: 'Opening Check-In', durationMin: 15,
      title: 'Battery-Bar & Support Check-In',
      prompt: 'Imagine your focus battery from 1 to 5 bars today. Without sharing anything private, share what number fits—or one small classroom tool that helps you start strong.',
      stem: 'My focus battery is around ___/5 today, and one tool that helps is ___.',
      facilitatorTip: 'Normalize passing and remind students that low-battery days simply call for chunking and steady pacing.'
    },
    {
      id: 'rc-35-2', band: '3-5', bandLabel: 'Grades 3-5 (Upper Elementary)', category: 'Repairing Harm', durationMin: 15,
      title: 'Two-Lenses Mistake Repair',
      prompt: 'When a fictional playground or group-project disagreement leaves someone feeling left out, what does each person need to feel heard before jumping to a solution?',
      stem: 'From their perspective, they might need ___; one respectful repair step could be ___.',
      facilitatorTip: 'Use fictional cases in whole-group circles; handle real peer harm privately with adult support.'
    },
    {
      id: 'rc-35-3', band: '3-5', bandLabel: 'Grades 3-5 (Upper Elementary)', category: 'Repairing Harm', durationMin: 15,
      title: 'Accountability Without Blame',
      prompt: 'Compare saying "You ruined our poster!" versus "Part of the chart got smudged—how can we fix it together?" Which phrasing builds trust and solves the problem faster?',
      stem: 'A problem-solving phrase that fixes harm without name-calling is: ___.',
      facilitatorTip: 'Reinforce the boundary: peer circles handle everyday mix-ups; bullying or threats always require adult intervention.'
    },
    {
      id: 'rc-35-4', band: '3-5', bandLabel: 'Grades 3-5 (Upper Elementary)', category: 'Re-Entry After Conflict', durationMin: 15,
      title: 'Clean-Slate Agreement Check',
      prompt: 'After two fictional teammates cool down from a disagreement, what simple 2-step agreement helps them work together again comfortably tomorrow?',
      stem: 'To reset our teamwork tomorrow, we can agree to ___ and check in by ___.',
      facilitatorTip: 'Emphasize that re-entry works best when both students agree on one concrete next step—not a long lecture.'
    },
    {
      id: 'rc-35-5', band: '3-5', bandLabel: 'Grades 3-5 (Upper Elementary)', category: 'Re-Entry After Conflict', durationMin: 15,
      title: 'Low-Drama Return Signals',
      prompt: 'When a student returns to class after stepping out to regulate or meet with a counselor, what can classmates do so the return feels calm and respectful?',
      stem: 'A respectful classmate move during re-entry is ___ (e.g., quietly sharing the page number).',
      facilitatorTip: 'Coach students on privacy—never interrogate a returning classmate about where they were.'
    },
    {
      id: 'rc-35-6', band: '3-5', bandLabel: 'Grades 3-5 (Upper Elementary)', category: 'Gratitude & Strengths', durationMin: 15,
      title: 'Specific Shout-Out & Team Strength',
      prompt: 'Share one specific strength you noticed in our class community this week—such as patience during partner reading, welcoming a classmate, or keeping shared supplies neat.',
      stem: 'I appreciate how our class showed the strength of ___ when ___.',
      facilitatorTip: 'Invite written slip or quiet thumbs-up options so shy students can offer gratitude without speaking aloud.'
    },

    // 6 Gr 6–12 Prompts (Secondary: authentic restorative dialogue, accountability, community strengths)
    {
      id: 'rc-612-1', band: '6-12', bandLabel: 'Grades 6-12 (Middle & High)', category: 'Opening Check-In', durationMin: 15,
      title: 'One-Word Bandwidth & Anchor Check',
      prompt: 'Offer one neutral word for your current bandwidth (steady, stretched, curious, recharging) and optionally name one practical anchor helping you navigate this week.',
      stem: 'Bandwidth word: ___; one practical anchor this week is ___ (or Pass).',
      facilitatorTip: 'Keep the round brisk and strictly non-evaluative; passing is always treated as full participation.'
    },
    {
      id: 'rc-612-2', band: '6-12', bandLabel: 'Grades 6-12 (Middle & High)', category: 'Repairing Harm', durationMin: 20,
      title: 'Impact vs. Intent Restorative Frame',
      prompt: 'In a fictional group chat or lab miscommunication, someone says "I was only joking" while another feels humiliated. How do we separate good intentions from real impact and offer meaningful repair?',
      stem: 'Even when intent was ___, acknowledging the impact of ___ opens the door to repair by ___.',
      facilitatorTip: 'Remind students that coercive, harassing, or unsafe behavior requires confidential adult support rather than peer mediation.'
    },
    {
      id: 'rc-612-3', band: '6-12', bandLabel: 'Grades 6-12 (Middle & High)', category: 'Re-Entry After Conflict', durationMin: 20,
      title: 'Restoring Trust After a Difficult Week',
      prompt: 'When a fictional student returns to advisory or a team after an absence or conflict, what makes re-entry genuinely welcoming rather than awkward or performative?',
      stem: 'Dignified re-entry looks like ___ and avoids ___.',
      facilitatorTip: 'Focus on actionable norms (sharing notes, offering a low-stakes partner role, respecting privacy).'
    },
    {
      id: 'rc-612-4', band: '6-12', bandLabel: 'Grades 6-12 (Middle & High)', category: 'Re-Entry After Conflict', durationMin: 20,
      title: 'Resetting Shared Group Norms',
      prompt: 'When a class or club drifts away from its agreed discussion norms (interrupting, phone distractions, side talk), how can the group reset expectations collaboratively without shaming?',
      stem: 'One norm worth refreshing for our shared space is ___, and a low-friction cue for it is ___.',
      facilitatorTip: 'Collect anonymous sticky notes first so quieter voices shape the norm reset equally.'
    },
    {
      id: 'rc-612-5', band: '6-12', bandLabel: 'Grades 6-12 (Middle & High)', category: 'Gratitude & Strengths', durationMin: 15,
      title: 'Unsung Community Contributions',
      prompt: 'Name one behind-the-scenes role or small action in our school or neighborhood that keeps daily life running smoothly but rarely gets acknowledged.',
      stem: 'One unsung contribution I noticed this week is ___, and it matters because ___.',
      facilitatorTip: 'Encourage concrete, observable details rather than popularity shout-outs.'
    },
    {
      id: 'rc-612-6', band: '6-12', bandLabel: 'Grades 6-12 (Middle & High)', category: 'Gratitude & Strengths', durationMin: 15,
      title: 'Strengths We Carry Into Next Week',
      prompt: 'Name one transferable strength—like calm troubleshooting, humor under pressure, organized planning, or careful listening—that helps communities steady themselves during busy weeks.',
      stem: 'A strength that steadies our community during busy weeks is ___ (or Pass).',
      facilitatorTip: 'Close by affirming every student’s right to keep personal reflections private.'
    }
  ];

  function listCirclePrompts(filters) {
    var f = filters || {};
    var band = String(f.band || 'all').trim();
    var cat = String(f.category || 'all').trim();
    return RESTORATIVE_CIRCLE_PROMPTS.filter(function (p) {
      if (band && band !== 'all' && p.band.toLowerCase() !== band.toLowerCase()) return false;
      if (cat && cat !== 'all' && p.category.toLowerCase() !== cat.toLowerCase()) return false;
      return true;
    }).map(function (p) { return Object.assign({}, p); });
  }

  function buildCircleCardsPrintableHtml(opts) {
    var o = opts || {};
    var pageSize = o.pageSize === 'a4' ? 'A4' : 'letter';
    var schoolName = String(o.schoolName || '').trim();
    var cards = listCirclePrompts({ band: o.band || 'all', category: o.category || 'all' });

    var cardsHtml = cards.map(function (c, idx) {
      return '<article class="card">' +
        '<div class="top"><span class="badge">' + escHtml(c.bandLabel) + '</span><span class="badge cat">' + escHtml(c.category) + '</span><span class="badge">' + c.durationMin + ' min</span></div>' +
        '<h2>' + (idx + 1) + '. ' + escHtml(c.title) + '</h2>' +
        '<p class="prompt">' + escHtml(c.prompt) + '</p>' +
        '<p class="stem"><strong>Optional Stem:</strong> ' + escHtml(c.stem) + '</p>' +
        '<p class="tip"><strong>Facilitator Note:</strong> ' + escHtml(c.facilitatorTip) + '</p>' +
        '<p class="norm">Circle Norm: Talking piece or turn cue · Speak, point/AAC, draw, listen quietly, or pass.</p>' +
      '</article>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + ZERO_SCRIPT_CSP + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Restorative &amp; Community Circle Prompt Cards (' + cards.length + ' Cards)</title>\n' +
      '<style>@page{size:' + pageSize + ';margin:10mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:12px auto;max-width:960px;line-height:1.4;font-size:12px}' +
      'h1{font-size:1.3rem;margin:0 0 4px}.meta{font-size:.84rem;color:#334155;margin:0 0 10px}' +
      '.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}@media (max-width:640px){.grid{grid-template-columns:1fr}}' +
      '.card{border:1.5px dashed #334155;border-radius:8px;padding:10px 12px;background:#fff;break-inside:avoid}' +
      '.top{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:5px}.badge{display:inline-block;padding:1px 6px;border:1px solid #1e3a5f;border-radius:4px;font-size:.74rem;font-weight:700;color:#1e3a5f}' +
      '.badge.cat{background:#f0fdfa;border-color:#0f766e;color:#0f766e}h2{font-size:.98rem;margin:0 0 5px;color:#1e3a5f}' +
      '.prompt{margin:0 0 6px;font-size:.88rem}.stem{margin:0 0 5px;background:#f8fafc;border-left:3px solid #1e3a5f;padding:4px 7px;font-size:.82rem}' +
      '.tip{margin:0 0 4px;font-size:.78rem;color:#334155}.norm{margin:0;font-size:.74rem;color:#0f766e;font-weight:600}' +
      '@media print{body{margin:0}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>Restorative &amp; Community Circle Prompt Cards</h1>\n' +
      '<p class="meta">' + (schoolName ? (escHtml(schoolName) + ' · ') : '') + cards.length + ' Cut-Out Circle Cards · Non-scored Tier 1/2 community dialogue · Right to pass always respected.</p>\n' +
      '<div class="grid">\n' + cardsHtml + '\n</div>\n</body>\n</html>\n';
  }

  function mountPpraAndCircles(node) {
    if (!node) return null;
    var doc = node.ownerDocument;
    var win = doc.defaultView;
    var ui = {
      ppraLang: 'en',
      schoolName: '',
      schoolYear: '2026–2027',
      icsBand: 'K-2',
      icsYear: 2026,
      circleBand: 'all',
      circleCategory: 'all',
      status: ''
    };

    function downloadText(content, filename, mime) {
      var url, a;
      try {
        url = win.URL.createObjectURL(new win.Blob([content], { type: mime }));
        a = doc.createElement('a');
        a.href = url;
        a.download = filename;
        doc.body.appendChild(a);
        a.click();
        return true;
      } catch (_) {
        return false;
      } finally {
        if (a) a.remove();
        if (url) win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 30000);
      }
    }

    function render() {
      var filteredCircles = listCirclePrompts({ band: ui.circleBand, category: ui.circleCategory });
      var ppraLangSel = selDom(doc, 'select', { id: 'ppra-lang' }, PPRA_LANGUAGES.map(function (l) {
        return selDom(doc, 'option', {
          value: l.code,
          selected: ui.ppraLang === l.code,
          textContent: l.name + ' (' + l.nativeName + ')' + (l.dir === 'rtl' ? ' · RTL' : '')
        });
      }));
      ppraLangSel.value = ui.ppraLang;

      var icsBandSel = selDom(doc, 'select', { id: 'ics-band' }, ALL_GRADE_BANDS.map(function (b) {
        return selDom(doc, 'option', {
          value: b.id,
          selected: ui.icsBand === b.id,
          textContent: b.label + ' · ' + b.durationMin + ' min'
        });
      }));
      icsBandSel.value = ui.icsBand;

      var circleBandSel = selDom(doc, 'select', { id: 'circle-band' }, [
        ['all', 'All Bands (18 prompts)'],
        ['K-2', 'Grades K-2 Primary (6 prompts)'],
        ['3-5', 'Grades 3-5 Upper Elementary (6 prompts)'],
        ['6-12', 'Grades 6-12 Secondary (6 prompts)']
      ].map(function (pair) {
        return selDom(doc, 'option', { value: pair[0], selected: ui.circleBand === pair[0], textContent: pair[1] });
      }));
      circleBandSel.value = ui.circleBand;

      var circleCatSel = selDom(doc, 'select', { id: 'circle-cat' },
        [selDom(doc, 'option', { value: 'all', selected: ui.circleCategory === 'all', textContent: 'All Purposes' })].concat(
          CIRCLE_CATEGORIES.map(function (cat) {
            return selDom(doc, 'option', { value: cat, selected: ui.circleCategory === cat, textContent: cat });
          })
        )
      );
      circleCatSel.value = ui.circleCategory;

      var circleCards = filteredCircles.map(function (c) {
        return selDom(doc, 'article', { className: 'circle-card', 'data-circle-id': c.id }, [
          selDom(doc, 'div', { className: 'circle-card-meta' }, [
            selDom(doc, 'span', { className: 'circle-badge', textContent: c.band }),
            selDom(doc, 'span', { className: 'circle-badge', textContent: c.category }),
            selDom(doc, 'span', { className: 'circle-badge', textContent: c.durationMin + ' min' })
          ]),
          selDom(doc, 'h4', { textContent: c.title }),
          selDom(doc, 'p', { textContent: c.prompt }),
          selDom(doc, 'p', { className: 'paper-sel-meta' }, [
            selDom(doc, 'strong', { textContent: 'Stem:' }),
            ' ' + c.stem
          ])
        ]);
      });

      node.replaceChildren(
        selDom(doc, 'div', { className: 'af-advisory', 'data-ppra-circles-panel': 'true' }, [
          selDom(doc, 'div', { className: 'paper-sel-card' }, [
            selDom(doc, 'h3', { className: 'paper-sel-card-title', textContent: '1. PPRA Parent/Caregiver Opt-In / Opt-Out Notice Kit (12 PPS Languages · ' + PPRA_STATUTE + ')' }),
            selDom(doc, 'p', { className: 'paper-sel-meta', textContent: 'Zero-script printable caregiver notice citing ' + PPRA_STATUTE + ' (right to inspect SEL lessons, request alternative activities, and sign opt-in/opt-out preferences; RTL Arabic supported).' }),
            selDom(doc, 'div', { className: 'af-choices' }, [
              selDom(doc, 'label', null, ['Language (12 PPS Vital-Document Languages)', ppraLangSel]),
              selDom(doc, 'label', null, ['School / District Name (optional)', selDom(doc, 'input', { type: 'text', id: 'ppra-school', maxlength: '80', autocomplete: 'off', value: ui.schoolName, placeholder: 'e.g. Portland Public Schools' })]),
              selDom(doc, 'label', null, ['School Year', selDom(doc, 'input', { type: 'text', id: 'ppra-year', maxlength: '20', autocomplete: 'off', value: ui.schoolYear })])
            ]),
            selDom(doc, 'div', { className: 'af-actions' }, [
              selDom(doc, 'button', { type: 'button', className: 'af-start', id: 'ppra-dl-single', textContent: 'Download Printable PPRA Notice (.html)' }),
              selDom(doc, 'button', { type: 'button', id: 'ppra-dl-all12', textContent: 'Download All 12 Languages Kit (.html)' })
            ])
          ]),
          selDom(doc, 'div', { className: 'paper-sel-card' }, [
            selDom(doc, 'h3', { className: 'paper-sel-card-title', textContent: '2. School-Year Monthly Pacing Calendar (.ics iCalendar Download)' }),
            selDom(doc, 'p', { className: 'paper-sel-meta', textContent: 'Valid RFC 5545 .ics calendar containing 10 monthly CASEL theme milestones (Sept\u2013June) plus all 30 weekly advisory lessons. Zero network; imports into Google Calendar, Outlook, or Apple Calendar.' }),
            selDom(doc, 'div', { className: 'af-choices' }, [
              selDom(doc, 'label', null, ['Grade Band', icsBandSel]),
              selDom(doc, 'label', null, ['School Year Start', selDom(doc, 'input', { type: 'number', id: 'ics-start-year', min: '2024', max: '2040', value: String(ui.icsYear) })])
            ]),
            selDom(doc, 'div', { className: 'af-actions' }, [
              selDom(doc, 'button', { type: 'button', className: 'af-start', id: 'ics-dl-btn', textContent: 'Download School-Year Pacing Calendar (.ics)' })
            ])
          ]),
          selDom(doc, 'div', { className: 'paper-sel-card' }, [
            selDom(doc, 'h3', { className: 'paper-sel-card-title', textContent: '3. Standalone Restorative & Community Circle Prompt Bank (' + RESTORATIVE_CIRCLE_PROMPTS.length + ' Prompts)' }),
            selDom(doc, 'p', { className: 'paper-sel-meta', textContent: '6 K\u20132 Primary, 6 Gr 3\u20135 Upper Elementary, and 6 Gr 6\u201312 Secondary prompts across Opening Check-In, Repairing Harm, Re-Entry After Conflict, and Gratitude & Strengths.' }),
            selDom(doc, 'div', { className: 'af-choices' }, [
              selDom(doc, 'label', null, ['Filter by Grade Band', circleBandSel]),
              selDom(doc, 'label', null, ['Filter by Circle Purpose', circleCatSel])
            ]),
            selDom(doc, 'div', { className: 'af-actions' }, [
              selDom(doc, 'button', { type: 'button', className: 'af-start', id: 'circle-dl-cards', textContent: 'Download Printable Circle Cards (' + filteredCircles.length + ' cards .html)' })
            ]),
            selDom(doc, 'div', { className: 'circle-grid', id: 'circle-cards-preview' }, circleCards)
          ]),
          selDom(doc, 'p', { role: 'status', id: 'ppra-circles-status', textContent: ui.status })
        ])
      );

      node.querySelector('#ppra-lang').onchange = function (e) { ui.ppraLang = e.target.value; };
      node.querySelector('#ppra-school').onchange = function (e) { ui.schoolName = String(e.target.value || '').trim().slice(0, 80); };
      node.querySelector('#ppra-year').onchange = function (e) { ui.schoolYear = String(e.target.value || '').trim().slice(0, 20) || '2026–2027'; };
      node.querySelector('#ics-band').onchange = function (e) { ui.icsBand = e.target.value; };
      node.querySelector('#ics-start-year').onchange = function (e) { ui.icsYear = Math.max(2024, Math.min(2040, Math.round(Number(e.target.value) || 2026))); };
      node.querySelector('#circle-band').onchange = function (e) { ui.circleBand = e.target.value; render(); };
      node.querySelector('#circle-cat').onchange = function (e) { ui.circleCategory = e.target.value; render(); };

      function setStatus(msg) {
        ui.status = msg;
        var stEl = node.querySelector('#ppra-circles-status');
        if (stEl) stEl.textContent = msg;
      }

      node.querySelector('#ppra-dl-single').onclick = function () {
        var html = buildPpraNoticeHtml(ui.ppraLang, { schoolName: ui.schoolName, schoolYear: ui.schoolYear });
        var fname = 'ppra-caregiver-notice-' + ui.ppraLang + '.html';
        var ok = downloadText(html, fname, 'text/html;charset=utf-8');
        setStatus(ok ? ('Downloaded zero-script PPRA caregiver notice (' + fname + ').') : 'Could not save file in this browser.');
      };

      node.querySelector('#ppra-dl-all12').onclick = function () {
        var html = buildPpraAllLanguagesKitHtml({ schoolName: ui.schoolName, schoolYear: ui.schoolYear });
        var fname = 'ppra-caregiver-notice-kit-12-languages.html';
        var ok = downloadText(html, fname, 'text/html;charset=utf-8');
        setStatus(ok ? ('Downloaded 12-language PPRA Caregiver Notice Kit (' + fname + ').') : 'Could not save file in this browser.');
      };

      node.querySelector('#ics-dl-btn').onclick = function () {
        var ics = buildSchoolYearPacingIcs(ui.icsBand, { startYear: ui.icsYear, schoolName: ui.schoolName });
        var fname = 'alloflow-sel-pacing-' + normalizeBand(ui.icsBand).toLowerCase() + '-' + ui.icsYear + '.ics';
        var ok = downloadText(ics, fname, 'text/calendar;charset=utf-8');
        setStatus(ok ? ('Downloaded RFC 5545 school-year pacing calendar (' + fname + ').') : 'Could not save .ics calendar in this browser.');
      };

      node.querySelector('#circle-dl-cards').onclick = function () {
        var html = buildCircleCardsPrintableHtml({ band: ui.circleBand, category: ui.circleCategory, schoolName: ui.schoolName });
        var fname = 'restorative-circle-cards-' + String(ui.circleBand || 'all').toLowerCase() + '.html';
        var ok = downloadText(html, fname, 'text/html;charset=utf-8');
        setStatus(ok ? ('Downloaded zero-script printable Restorative Circle Cards (' + fname + ').') : 'Could not save file in this browser.');
      };
    }

    render();
    return {
      getFilters: function () { return Object.assign({}, ui); },
      destroy: function () { node.textContent = ''; }
    };
  }

  var MTSS = {
    FLAG_THRESHOLDS: MTSS_FLAG_THRESHOLDS,
    PPRA_GUARDRAIL: MTSS_PPRA_GUARDRAIL,
    classifyFlag: classifyMtssFlag,
    parseCsvRows: parseCsvRows,
    parseImportedCsvText: parseImportedCsvText,
    createSyntheticCohort12: createSyntheticCohort12,
    computeRollup: computeMtssRollup,
    csvFormulaGuard: csvFormulaGuard,
    buildRollupCsv: buildMtssRollupCsv,
    buildPrintableHtml: buildMtssPrintableHtml,
    mount: mountMtss
  };

  var PPRA = {
    STATUTE: PPRA_STATUTE,
    LANGUAGES: PPRA_LANGUAGES,
    listLanguages: listPpraLanguages,
    getLanguage: getPpraLanguage,
    buildNoticeHtml: buildPpraNoticeHtml,
    buildAllLanguagesKitHtml: buildPpraAllLanguagesKitHtml
  };

  var CALENDAR = {
    MONTHLY_THEMES: MONTHLY_PACING_THEMES,
    icsEscape: icsEscape,
    foldIcsLine: foldIcsLine,
    buildSchoolYearPacingIcs: buildSchoolYearPacingIcs
  };

  var CIRCLES = {
    CATEGORIES: CIRCLE_CATEGORIES,
    PROMPTS: RESTORATIVE_CIRCLE_PROMPTS,
    listPrompts: listCirclePrompts,
    buildPrintableCardsHtml: buildCircleCardsPrintableHtml
  };

  var api = {
    VERSION: VERSION,
    mount: mount,
    mountCico: mountCico,
    mountMtss: mountMtss,
    mountPpraAndCircles: mountPpraAndCircles,
    CICO: CICO,
    MTSS: MTSS,
    PPRA: PPRA,
    CALENDAR: CALENDAR,
    CIRCLES: CIRCLES,
    styles: STYLES,
    regulationLesson: regulationLesson,
    slides: slides,
    deckHtml: deckHtml,
    GRADE_BANDS: GRADE_BANDS,
    ELEMENTARY_SUBBANDS: ELEMENTARY_SUBBANDS,
    ALL_GRADE_BANDS: ALL_GRADE_BANDS,
    normalizeBand: normalizeBand,
    COMPETENCIES: COMPETENCIES,
    FAMILY_LANGUAGES: FAMILY_LANGUAGES,
    PPRA_LANGUAGES: PPRA_LANGUAGES,
    PPRA_GUARDRAIL: PPRA_GUARDRAIL,
    getLesson: getLesson,
    listWeeks: listWeeks,
    listLanguages: listLanguages,
    listPpraLanguages: listPpraLanguages,
    buildScriptedLessonGuideHtml: buildScriptedLessonGuideHtml,
    buildFamilyLetterHtml: buildFamilyLetterHtml,
    buildFullYearScopeTableHtml: buildFullYearScopeTableHtml,
    buildPpraNoticeHtml: buildPpraNoticeHtml,
    buildPpraAllLanguagesKitHtml: buildPpraAllLanguagesKitHtml,
    buildSchoolYearPacingIcs: buildSchoolYearPacingIcs,
    buildCircleCardsPrintableHtml: buildCircleCardsPrintableHtml
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloSelScopeSequence30Wk = api;
  if (root.document) {
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.Advisory = api;
    mount(root.document.getElementById('sel-advisory'));
    api._cicoInstance = mountCico(root.document.getElementById('sel-cico-companion'));
    api._mtssInstance = mountMtss(root.document.getElementById('sel-mtss-rollup'));
    api._ppraCirclesInstance = mountPpraAndCircles(root.document.getElementById('sel-ppra-circles'));
    if (root.dispatchEvent) root.dispatchEvent(new root.Event('alloflow:advisory-ready'));
  }
})(typeof window !== 'undefined' ? window : globalThis);
