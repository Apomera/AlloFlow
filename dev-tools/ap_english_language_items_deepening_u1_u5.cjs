#!/usr/bin/env node
'use strict';

// Deepening Wave 1 — 87 brand-new original AP English Language & Composition items:
// Unit 1 (16: 1.1=4, 1.2=4, 1.3=4, 1.4=4)
// Unit 2 (18: 2.1=4, 2.2=4, 2.3=5, 2.4=5)
// Unit 3 (18: 3.1=4, 3.2=4, 3.3=5, 3.4=5)
// Unit 4 (18: 4.1=4, 4.2=4, 4.3=5, 4.4=5)
// Unit 5 (17: 5.1=4, 5.2=4, 5.3=4, 5.4=5)
// Total = 87 items (appended cleanly after existing 240 items to preserve all prior IDs).

const APEL_ITEMS_DEEPENING_U1_U5 = [
  // ================= UNIT 1 DEEPENING (16 items: 1.1=4, 1.2=4, 1.3=4, 1.4=4) =================
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'A coastal biologist publishes an essay the morning after a record king tide floods two elementary-school parking lots, arguing for restored salt marshes. How does the timing clarify the essay\'s exigence?',
    answer: 'The fresh flood makes marsh restoration feel urgent rather than merely theoretical.',
    distractors: [
      'The timing proves the biologist ignored tidal records collected earlier in the season.',
      'Publishing after a storm signals that the author prefers narrative fiction over public policy.',
      'The morning release indicates the essay was intended solely for private academic journals.',
    ],
    rationale: 'Anchoring an environmental argument to yesterday\'s flooded school lots converts an abstract coastal issue into an unmistakable, immediate exigence compelling local attention right now.',
    wrongReasons: [
      'responding immediately to a record tide highlights timely urgency rather than suggesting neglected scientific data.',
      'grounding a policy plea in a real flood strengthens civic nonfiction rather than turning it into fiction.',
      'highlighting flooded elementary parking lots points directly toward a local public audience, not an insular journal.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '2.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student is drafting a speech urging county commissioners to fund rural mobile dental clinics after two clinics closed within sixty miles. Which opening best establishes purpose and context together?',
    answer: 'With two rural clinics closed this year, families now drive two hours for routine care.',
    distractors: [
      'Human teeth have been studied by anatomists and medical historians across many centuries.',
      'Today I plan to read aloud a short speech covering several points about rural healthcare.',
      'Our county covers four hundred square miles of rolling farmland and two interstate exits.',
    ],
    rationale: 'Naming the recent closure of two clinics and the resulting two-hour drive immediately frames both the regional context and the pressing gap the speech urges commissioners to fix.',
    wrongReasons: [
      'broad historical trivia about human anatomy delays the urgent county healthcare gap entirely.',
      'a mechanical announcement of speech plans weakens opening momentum and omits concrete local stakes.',
      'reciting county mileage and highway exits supplies flat geography without exposing the dental-care crisis.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In an open letter to theater patrons, a stage director notes that declining weekday ticket sales threaten the apprenticeship program before asking subscribers to attend midweek matinees. What is the letter\'s primary purpose?',
    answer: 'To persuade existing subscribers to shift attendance habits and sustain apprenticeships.',
    distractors: [
      'To scold theater apprentices for failing to market weekday shows across local schools.',
      'To catalog every architectural renovation completed inside the lobby during the past decade.',
      'To entertain casual readers with humorous backstage anecdotes from opening-night rehearsals.',
    ],
    rationale: 'Connecting slipping weekday revenue directly to the apprenticeship program motivates loyal subscribers to take a concrete action—attending midweek matinees to protect emerging artists.',
    wrongReasons: [
      'the letter appeals constructively to loyal patrons rather than blaming apprentices for ticket trends.',
      'nothing in the letter focuses on physical lobby construction or architectural renovations.',
      'warning about an endangered training program establishes serious persuasive stakes, not light backstage humor.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: '1.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why might a 1936 federal conservation pamphlet praising shelterbelt tree planting read differently to a Dust Bowl farmer than to a twenty-first-century urban reader?',
    answer: 'Lived economic crisis gave 1936 readers immediate personal urgency absent from modern distance.',
    distractors: [
      'Twenty-first-century urban readers cannot comprehend standard English agricultural vocabulary.',
      'Dust Bowl farmers had no firsthand experience with wind erosion or topsoil depletion.',
      'Federal conservation pamphlets in the 1930s were written purely as fictional allegories.',
    ],
    rationale: 'Rhetorical context shapes reception profoundly: for farmers watching topsoil blow off fields in 1936, shelterbelt planting addressed daily survival, whereas modern readers encounter it with historical distance.',
    wrongReasons: [
      'modern readers easily understand agricultural terms; the shift lies in lived urgency and historical context.',
      'Dust Bowl farmers suffered extreme topsoil erosion firsthand, making conservation acutely personal.',
      'New Deal conservation pamphlets were practical civic persuasion rather than literary allegories.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '1.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'A veteran wildfire dispatcher begins a town-hall column by noting, "For twenty summers I have mapped ridge winds from this radio desk, and I have never seen brush dry this early." How does this persona move aid the argument?',
    answer: 'It establishes earned firsthand ethos before advancing fire-prevention recommendations.',
    distractors: [
      'It shifts attention away from wildfire preparedness toward personal retirement nostalgia.',
      'It proves that statistical weather satellites are unnecessary for regional fire planning.',
      'It intimidates skeptical residents into abandoning public questions during town hearings.',
    ],
    rationale: 'Highlighting twenty years at the local radio desk grounds the speaker\'s warning in verifiable regional expertise, giving subsequent fire-prevention measures strong credibility.',
    wrongReasons: [
      'citing twenty summers of wind mapping serves urgent warning rather than sentimental retirement reminiscence.',
      'sharing firsthand radio-desk experience complements meteorological data instead of dismissing satellites.',
      'calm professional testimony builds neighborly trust rather than intimidating civic participation.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '1.B', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Addressing a chamber of commerce about extending library evening hours, a librarian emphasizes quiet Wi-Fi workspaces for remote contractors and small-business grant databases. What audience awareness does this reflect?',
    answer: 'Framing library access around business productivity aligns with chamber members\' priorities.',
    distractors: [
      'The librarian assumes business owners dislike literature and refuse to borrow printed novels.',
      'Highlighting databases reveals that the library no longer lends children\'s picture books.',
      'Focusing on contractors proves the librarian forgot the library serves public high schools.',
    ],
    rationale: 'Strategic audience adaptation selects genuine benefits that resonate with listeners\' core values—here showing local commerce leaders how extended hours strengthen small-business output.',
    wrongReasons: [
      'tailoring examples to entrepreneurs\' professional needs does not imply disdain for literary reading.',
      'spotlighting business databases alongside evening hours never implies ending children\'s collections.',
      'emphasizing commerce benefits before a chamber audience reflects rhetorical focus, not forgetfulness.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '2.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student writing to neighborhood retirees about installing brighter crosswalk beacons wants to strengthen speaker ethos without sounding patronizing. Which revision fits best?',
    answer: 'Partner with neighborhood crossing guards and cite residents\' own evening walking routes.',
    distractors: [
      'Remind retirees repeatedly that younger drivers understand modern traffic signals much better.',
      'Use dense municipal traffic-engineering acronyms without explaining what any terms mean.',
      'Open by criticizing older residents for walking outdoors after dusk along commercial avenues.',
    ],
    rationale: 'Collaborating with trusted crossing guards and honoring residents\' daily walking patterns signals respectful community partnership rather than top-down lecturing.',
    wrongReasons: [
      'claiming younger drivers know signals better sounds condescending and alienates the target audience.',
      'unexplained engineering jargon distances everyday residents instead of clarifying shared safety goals.',
      'blaming pedestrians for evening walks shifts responsibility unfairly and undermines neighborly goodwill.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: '1.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'In an essay critiquing fast-fashion waste, a designer admits, "I once chased four seasonal drops a year myself until a landfill visit changed how I cut cloth." Why is this candid persona effective?',
    answer: 'Admitting past complicity prevents self-righteousness and invites readers to reconsider habits.',
    distractors: [
      'Confessing earlier work destroys all technical credibility regarding textile manufacturing.',
      'Mentioning seasonal collections proves the essay actually promotes higher garment consumption.',
      'Sharing personal change shows the author refuses to cite any external industry evidence.',
    ],
    rationale: 'Acknowledging former participation lowers audience defensiveness: rather than lecturing from moral superiority, the speaker models thoughtful change from insider knowledge.',
    wrongReasons: [
      'insider design experience actually reinforces textile authority while humanizing the speaker\'s ethos.',
      'describing a past habit as a turning point critiques rather than endorses rapid seasonal overproduction.',
      'personal candor opens an honest ethos frame that pairs smoothly with industry waste data.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.A', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'Read two sentences from a student draft: (1) "Oakridge High\'s library circulated 14,200 print books last year." (2) "Because print circulation remains vibrant, cutting shelf space for lounge seating would shortchange active readers." How do they differ?',
    answer: 'Sentence 1 supplies verifiable data; Sentence 2 advances a debatable claim built on it.',
    distractors: [
      'Sentence 1 expresses an emotional opinion; Sentence 2 merely repeats the same circulation total.',
      'Both sentences are undisputed facts requiring zero supporting commentary or explanation.',
      'Sentence 1 states a counterargument; Sentence 2 abandons the library topic altogether.',
    ],
    rationale: 'Distinguishing evidence from claim is foundational: the circulation figure is an objective datum, whereas asserting that cutting shelves would "shortchange active readers" is an arguable judgment.',
    wrongReasons: [
      'a recorded circulation count is verifiable fact rather than emotional opinion, and Sentence 2 builds a new policy claim.',
      'whether trading shelves for seating harms readers is an evaluative policy judgment, not an undisputed fact.',
      'Sentence 1 provides supportive numerical evidence rather than a counterargument, and Sentence 2 stays squarely on topic.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An editorial claims urban tree canopies lower summer utility costs, then cites a municipal study showing shaded blocks used 16% less afternoon air-conditioning electricity. Why does this evidence work well?',
    answer: 'It directly measures the cooling-cost mechanism named in the editorial\'s central claim.',
    distractors: [
      'It proves every shaded neighborhood enjoys identical winter heating reductions year-round.',
      'It replaces the need for any explanation of tree planting or maintenance budgets.',
      'It appeals strictly to nostalgic childhood memories of climbing backyard oak trees.',
    ],
    rationale: 'Strong evidence aligns directly with the claim\'s causal mechanism: a 16% drop in afternoon cooling electricity substantiates lower summer utility costs far better than vague praise for greenery.',
    wrongReasons: [
      'summer air-conditioning data supports summer cooling claims without proving winter heating patterns.',
      'relevant evidence strengthens one claim while leaving planting costs open for fuller policy discussion.',
      'municipal kilowatt-hour measurements provide empirical logos rather than nostalgic childhood sentiment.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A writer argues that community seed libraries preserve regional crop diversity, yet supports the claim only with a list of popular supermarket tomato prices. What evidentiary flaw weakens the paragraph?',
    answer: 'Supermarket prices fail to demonstrate genetic preservation or seed-saving participation.',
    distractors: [
      'Supermarket tomato prices are impossible for agricultural economists to verify accurately.',
      'Community seed libraries are legally prohibited from storing heirloom vegetable varieties.',
      'Listing food prices automatically turns a prose essay into a mathematical equation.',
    ],
    rationale: 'Evidence must prove the exact proposition asserted: retail grocery pricing does not show how seed lending preserves heirloom varieties or regional biodiversity.',
    wrongReasons: [
      'retail prices are easily verified, yet they remain irrelevant to proving crop-diversity preservation.',
      'seed libraries commonly focus on heirloom vegetable preservation without such a blanket legal ban.',
      'citing numerical prices is acceptable when relevant; the defect here is logical mismatch, not numbers.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: '3.B', cognitiveProcess: 'analyze', difficulty: 'challenging',
    prompt: 'Read this thesis: "Although automated essay-scoring software returns instant grammar feedback, districts should keep human readers central because algorithms miss irony, audience nuance, and authentic voice." What organizational map does it signal?',
    answer: 'A brief concession to speed followed by three analytical criteria favoring human readers.',
    distractors: [
      'A chronological biography tracing computer inventors from 1950 through modern smartphones.',
      'An unqualified rejection claiming automated tools fail even basic spelling checks.',
      'A neutral textbook overview refusing to take any position on classroom grading.',
    ],
    rationale: 'The "Although X, Y because A, B, and C" architecture explicitly previews an opening concession to instant feedback followed by body sections examining irony, audience nuance, and voice.',
    wrongReasons: [
      'the thesis previews conceptual criteria for essay evaluation rather than a historical timeline of computers.',
      'the opening "Although" clause explicitly credits instant grammar feedback rather than rejecting all automation.',
      'advocating that districts "keep human readers central" takes a clear, defensible policy stance.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '4.A', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'In a paragraph arguing that student-run repair cafes cut campus electronic waste, which sentence should a writer DELETE to preserve tight paragraph unity?',
    answer: 'Our student union also recently painted its west stairwell pale mint green.',
    distractors: [
      'Last semester volunteers restored forty-two laptops that otherwise faced landfill disposal.',
      'Replacing swollen batteries and loose charging ports extended each device\'s useful life.',
      'Students who watched repairs often returned later to mentor younger peers on soldering.',
    ],
    rationale: 'True facts still derail paragraph focus when unrelated to the topic claim; repainting a stairwell contributes nothing to proving how repair cafes curb electronic waste.',
    wrongReasons: [
      'documenting forty-two rescued laptops supplies concrete numerical proof directly supporting the claim.',
      'explaining battery and port replacements illustrates exactly how repairs prevent premature disposal.',
      'noting peer mentoring shows how repair cafes multiply waste-reduction impact across campus.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '4.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student draft states: "Public ferries ease bridge congestion. Last June, the harbor ferry carried 48,000 commuters." Which sentence best supplies missing analytical commentary connecting the datum to the claim?',
    answer: 'Moving those 48,000 riders by water removed thousands of single-occupancy cars from peak lanes.',
    distractors: [
      'Many commuters enjoy watching seagulls glide across the harbor during pleasant summer mornings.',
      'The harbor ferry fleet was painted bright navy blue with crisp white safety stripes.',
      'Forty-eight thousand is a fairly large number that proves my ferry point automatically.',
    ],
    rationale: 'Effective commentary explicitly translates raw evidence into causal proof—showing how 48,000 waterborne trips directly translate into fewer cars jamming peak bridge lanes.',
    wrongReasons: [
      'scenic details about seagulls add atmosphere without proving congestion relief on the bridge.',
      'vessel paint colors are descriptive trivia unrelated to commuter traffic volume.',
      'declaring that a number "proves my point automatically" asserts significance without explaining the mechanism.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '4.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A writer revising a body paragraph notices the evidence is strong, yet the opening sentence merely reads, "Another interesting thing about apprenticeship programs is wages." Which topic sentence best sharpens the paragraph?',
    answer: 'Paid apprenticeships widen career access by letting trainees earn income while mastering skills.',
    distractors: [
      'Wages are a financial topic that many labor scholars write long chapters about.',
      'In this next paragraph I will talk about apprenticeship wages and some other details.',
      'Some people like paid apprenticeships while other people prefer unpaid summer internships.',
    ],
    rationale: 'A strong topic sentence asserts a focused, arguable sub-claim—linking paid training directly to expanded access—so every subsequent statistic and comment serves one clear point.',
    wrongReasons: [
      'noting that scholars study wages states an empty truism without making an arguable claim.',
      'metadiscourse ("In this next paragraph I will") announces intent rather than advancing reasoning.',
      'stating that some people prefer one option over another lacks a directional stance for the paragraph.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: '4.B', cognitiveProcess: 'apply', difficulty: 'challenging',
    prompt: 'Which draft sentence works best as a defensible thesis statement for an argument essay on municipal noise ordinances?',
    answer: 'Cities should curb overnight leaf-blower noise with tiered decibel limits rather than flat bans.',
    distractors: [
      'Municipal noise ordinances regulate lawn equipment and construction hours across many suburbs.',
      'Loud yard equipment is annoying, and cities should probably look into doing something soon.',
      'This essay will examine two interesting viewpoints about leaf blowers and neighborhood quiet.',
    ],
    rationale: 'Advocating tiered decibel limits over flat bans makes a specific, debatable claim that passes the Disagree Test while forecasting a reasoned comparison of policy mechanisms.',
    wrongReasons: [
      'reporting that ordinances regulate hours states an undisputed fact rather than an arguable position.',
      'vague wording ("look into doing something soon") lacks concrete policy direction and analytical bite.',
      'promising to examine two viewpoints announces a topic instead of committing to a defensible thesis.',
    ],
  },

  // ================= UNIT 2 DEEPENING (18 items: 2.1=4, 2.2=4, 2.3=5, 2.4=5) =================
  {
    unit: 2, topicId: '2.1', practiceId: '1.B', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Addressing fiscal conservatives about funding preschool vision screenings, a pediatrician highlights how catching amblyopia at age four avoids far pricier special-education remediation later. Which audience value is activated?',
    answer: 'Long-term fiscal prudence through modest preventive investment.',
    distractors: [
      'Nostalgia for mid-century elementary school architecture.',
      'Opposition to all clinical ophthalmology testing in schools.',
      'Indifference toward municipal budget constraints and taxes.',
    ],
    rationale: 'Connecting early vision care to avoided downstream public expenses translates a medical benefit directly into fiscal stewardship—the core priority of cost-conscious decision-makers.',
    wrongReasons: [
      'the pediatrician cites downstream remediation budgets rather than architectural nostalgia.',
      'the speaker actively advocates early vision screenings rather than opposing clinical testing.',
      'framing care around taxpayer savings explicitly respects rather than ignores budget concerns.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '1.B', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A software engineer writing to non-technical hospital nurses about a new patient-chart interface avoids server architecture jargon and walks through a three-click bedside medication check. What does this reveal about audience analysis?',
    answer: 'She prioritizes nurses\' time-pressured clinical workflow over backend engineering details.',
    distractors: [
      'She believes nurses cannot understand technical terms related to medical care.',
      'She lacks technical knowledge of how hospital databases store encrypted records.',
      'She wants to conceal software bugs by refusing to show how charts load.',
    ],
    rationale: 'Effective audience analysis matches technical depth to reader needs: bedside clinicians care whether an interface saves seconds safely during shifts, not how backend servers route queries.',
    wrongReasons: [
      'tailoring explanations to workflow relevance respects nurses\' specialized role rather than underestimating them.',
      'omitting irrelevant server diagrams shows rhetorical discipline, not technical ignorance.',
      'demonstrating an actual three-click medication check increases transparency rather than hiding flaws.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '1.B', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why does a commencement speaker addressing graduating trades apprentices open by celebrating their calloused hands, early-morning job-site discipline, and blueprint fluency before discussing lifelong civic leadership?',
    answer: 'Affirming listeners\' earned pride builds rapport before expanding expectations to civic life.',
    distractors: [
      'Flattering apprentices distracts them from noticing that trade work requires little skill.',
      'Focusing on morning shifts proves the speaker disapproves of community volunteerism.',
      'Mentioning blueprints restricts civic leadership strictly to licensed civil engineers.',
    ],
    rationale: 'Recognizing the specific craft and discipline an audience values establishes genuine mutual respect, making listeners far more receptive when the speaker challenges them to lead civically.',
    wrongReasons: [
      'praising blueprint fluency and discipline explicitly affirms high technical skill rather than minimizing it.',
      'connecting craft pride to civic leadership elevates public service rather than discouraging it.',
      'referencing blueprints connects directly to the graduates\' lived trade experience without excluding anyone.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: '1.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'An essay advocating neighborhood dark-sky streetlights appears in an astronomy magazine rather than a municipal police journal. Which shift in appeals would be most expected if rewritten for the police journal?',
    answer: 'Greater focus on reduced glare improving nighttime visibility and officer safety over stargazing.',
    distractors: [
      'Longer poetic descriptions of Milky Way constellations visible during summer camping.',
      'Eliminating every reference to street lighting fixtures and downward shielding angles.',
      'Using playful astronomical puns to lighten discussions of intersection visibility.',
    ],
    rationale: 'Different audiences act on distinct operational priorities: while astronomers prize star visibility, law-enforcement readers weigh downward-shielded fixtures chiefly by glare reduction and clear shadow visibility.',
    wrongReasons: [
      'poetic constellation imagery appeals to stargazers rather than addressing police patrol safety.',
      'shielded fixture mechanics remain essential evidence for proving glare reduction on dark streets.',
      'playful stargazing puns would undercut professional seriousness in a law-enforcement publication.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '2.B', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'A student urges restaurant owners to join a food-composting co-op. Which appeal best balances ethos and logos for profit-conscious restaurateurs?',
    answer: 'Show how two local bistros cut weekly dumpster-hauling fees by 28% after joining.',
    distractors: [
      'Accuse restaurant owners of sabotaging future generations whenever they toss vegetable peels.',
      'Quote abstract nineteenth-century nature poetry praising autumn leaves in quiet forests.',
      'Promise vaguely that composting will probably make every diner feel happier about salads.',
    ],
    rationale: 'Citing verifiable hauling-fee savings from peer local bistros pairs practical logos with fair-minded ethos—speaking directly to restaurant operating margins without alienating guilt-tripping.',
    wrongReasons: [
      'accusatory shaming triggers defensiveness and erodes speaker ethos with business owners.',
      'nineteenth-century nature poetry fails to address commercial kitchen logistics or waste fees.',
      'vague guesses about diner moods lack concrete operational credibility for restaurateurs.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '2.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Writing to parents who worry that later high school start times will disrupt morning carpools, which rhetorical adjustment best demonstrates audience empathy?',
    answer: 'Acknowledge commute logistics directly and outline staggered bus routes used by peer districts.',
    distractors: [
      'Dismiss carpool worries as selfish compared with adolescent circadian biology studies.',
      'Omit any mention of transportation so readers focus exclusively on sleep charts.',
      'Open with a sarcastic joke mocking parents who drink coffee during morning traffic.',
    ],
    rationale: 'Addressing parents\' genuine schedule stress upfront with concrete staggered-route solutions shows respectful problem-solving rather than brushing aside real household constraints.',
    wrongReasons: [
      'labeling working parents\' commute fears selfish alienates the exact audience needed for support.',
      'ignoring an obvious objection leaves skeptical readers unconvinced that the plan is workable.',
      'sarcasm aimed at audience members undercuts speaker ethos before evidence is even weighed.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '2.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student drafting a proposal to the school cafeteria manager for a "tasting table" of regional vegetables wants to avoid sounding naïve. Which detail best strengthens practical ethos?',
    answer: 'Include a sample budget using seasonal surplus produce and volunteer culinary-club prep.',
    distractors: [
      'Demand that the cafeteria immediately replace every staple lunch item with gourmet dishes.',
      'Explain that vegetables contain vitamins without checking kitchen staffing or costs.',
      'Cite a celebrity chef\'s luxury restaurant menu priced at sixty dollars per entree.',
    ],
    rationale: 'Accounting for seasonal produce pricing and volunteer labor proves the writer understands cafeteria budget and staffing realities, earning serious consideration from the manager.',
    wrongReasons: [
      'demanding an abrupt menu overhaul ignores institutional procurement rules and sounds unrealistic.',
      'stating basic nutrition facts overlooks the manager\'s actual constraints of budget and prep labor.',
      'luxury restaurant pricing mismatches public school cafeteria reimbursement limits completely.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: '2.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why does pairing a single vivid story of one commuter stranded in freezing rain with five-year transit-reliability data persuade a skeptical city council better than either alone?',
    answer: 'The anecdote humanizes daily stakes while multi-year data proves the issue is systemic.',
    distractors: [
      'The story replaces statistical accuracy so councilors ignore five-year trend lines.',
      'Combining narrative and numbers violates formal civic testimony conventions.',
      'Five-year data proves the single commuter\'s freezing wait never actually occurred.',
    ],
    rationale: 'Pathos and logos reinforce each other: an individual account makes the human cost tangible, while five-year reliability statistics demonstrate a structural pattern worthy of funding.',
    wrongReasons: [
      'effective pairing lets narrative illuminate data rather than replacing statistical rigor.',
      'civic testimony routinely combines human impact stories with empirical agency records.',
      'systemic data contextualizes the individual incident as representative rather than contradicting it.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '3.A', cognitiveProcess: 'evaluate', difficulty: 'foundational',
    prompt: 'A blogger interviews three friends at one coffee shop who dislike e-books, then concludes, "Nationwide readers are abandoning digital books permanently." Which evidentiary defect undermines this conclusion?',
    answer: 'A tiny, unrepresentative convenience sample cannot justify a sweeping national claim.',
    distractors: [
      'Coffee-shop patrons are legally barred from discussing reading habits in blogs.',
      'Personal interviews can never appear anywhere inside persuasive nonfiction essays.',
      'The blogger failed to list the exact roast temperature of the coffee served.',
    ],
    rationale: 'Evidence breadth must match claim scope: generalizing from three acquaintances in one cafe to the entire nation commits a classic hasty generalization.',
    wrongReasons: [
      'readers may freely discuss book preferences; the flaw is sample size and representativeness.',
      'interviews work well as illustrative examples when not stretched into universal statistical claims.',
      'coffee details are irrelevant trivia unrelated to the logical leap from three people to a nation.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'To support a claim that protected bike lanes boost nearby retail sales, which piece of evidence is BOTH most relevant and most sufficient?',
    answer: 'Three-year sales-tax receipts comparing five corridors before and after protected lanes opened.',
    distractors: [
      'A single enthusiastic tweet from a cyclist who bought a pastry near a park trail.',
      'A national bicycle manufacturer\'s press release predicting higher helmet sales next spring.',
      'A photograph showing twenty parked bicycles outside a Saturday farmers market.',
    ],
    rationale: 'Multi-year before-and-after sales-tax receipts across five corridors directly measure retail revenue over time, matching the exact economic claim with rigorous scope.',
    wrongReasons: [
      'one pastry purchase is a tiny anecdote unable to prove corridor-wide retail growth.',
      'a manufacturer\'s helmet forecast carries commercial bias and measures gear, not local store sales.',
      'a single weekend photo captures bike presence without proving sustained merchant revenue.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '3.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An editorial cites a 1998 survey on dial-up internet speeds to argue that rural students today cannot complete cloud-based homework. What makes this evidence weak?',
    answer: 'Outdated 1998 telecom metrics no longer reflect current rural broadband infrastructure.',
    distractors: [
      'Historical telecom surveys are always fabricated and mathematically inaccurate.',
      'Rural students never had dial-up modems anywhere in the late 1990s.',
      'Cloud homework platforms depend strictly on printed textbooks rather than internet speeds.',
    ],
    rationale: 'Currency is essential for technological and policy claims: 1998 dial-up figures cannot diagnose present-day rural broadband gaps, which require recent coverage and speed data.',
    wrongReasons: [
      'a 1998 survey may have been accurate for 1998, yet it is obsolete for contemporary broadband policy.',
      'many rural households did use dial-up in 1998; the defect is applying decades-old data to today.',
      'cloud platforms clearly depend on modern internet bandwidth, making current speed audits essential.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '3.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'A nutrition columnist argues that a branded energy bar improves marathon times, relying exclusively on an unpublished testimonial brochure printed by the bar\'s manufacturer. What double weakness mars the evidence?',
    answer: 'Commercial conflict of interest paired with lack of independent, verifiable trial data.',
    distractors: [
      'Excessive reliance on peer-reviewed sports-physiology journals and blind control groups.',
      'Failure to describe the graphic font used on the energy bar\'s foil wrapper.',
      'Inclusion of too many competing nutrition studies from public university labs.',
    ],
    rationale: 'Self-published promotional testimonials carry clear financial bias and lack controlled experimental verification, making them inadequate proof for athletic performance claims.',
    wrongReasons: [
      'peer-reviewed blind control trials are precisely what this promotional brochure lacks.',
      'packaging typography is irrelevant to verifying physiological endurance outcomes.',
      'the columnist omitted independent university trials rather than including too many.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: '4.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student claims that bilingual signage improves hospital emergency triage, then cites only a general quote praising language learning in high school. What revision best repairs the paragraph?',
    answer: 'Replace the school quote with emergency-room intake studies showing faster triage with clear signage.',
    distractors: [
      'Add two more inspirational quotations about traveling abroad after college graduation.',
      'Repeat the general claim twice in bold italics so readers accept it without hospital proof.',
      'Delete the thesis claim and write the essay entirely about high school language clubs.',
    ],
    rationale: 'Relevant evidence must operate in the same domain as the claim: clinical intake timing or miscommunication data directly validates hospital signage, whereas general language quotes do not.',
    wrongReasons: [
      'adding travel quotations drifts even further from emergency clinical triage efficiency.',
      'typographic emphasis cannot substitute for relevant domain-specific evidence.',
      'abandoning the hospital topic discards the essay\'s original purpose instead of repairing evidence.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '3.B', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'Which sentence functions as a defensible overarching thesis rather than a simple topic announcement?',
    answer: 'Public museums should drop general admission fees because free access broadens civic participation.',
    distractors: [
      'This paper will discuss museum admission prices and several visitor attendance charts.',
      'Many major art museums in large cities charge between fifteen and thirty dollars.',
      'Museum funding is a complicated subject with strong opinions on multiple different sides.',
    ],
    rationale: 'A defensible thesis asserts an arguable claim plus a guiding rationale ("drop admission fees because free access broadens civic participation"), inviting proof and reasoned debate.',
    wrongReasons: [
      'announcing what "this paper will discuss" names a subject without staking an arguable position.',
      'reporting typical ticket prices states an undisputed background fact rather than a thesis.',
      'calling a topic "complicated with strong opinions" stays fence-sitting without advancing a claim.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '4.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student\'s early thesis reads: "Homework is bad for everyone." Which revision makes the thesis far more defensible and structured for an AP Argument essay?',
    answer: 'When nightly homework exceeds ninety minutes without feedback, it erodes sleep more than it builds mastery.',
    distractors: [
      'Homework has existed in classrooms for centuries and students often complain about it.',
      'Every single homework assignment in every grade should be outlawed immediately forever.',
      'I strongly dislike homework because it takes away time from relaxing after school.',
    ],
    rationale: 'Specifying conditions (exceeding ninety minutes without feedback) and measurable tension (sleep versus mastery) transforms a brittle absolute into a nuanced, provable argument.',
    wrongReasons: [
      'noting that homework has existed for centuries states an obvious truism with no arguable stance.',
      'expanding the claim to outlaw every assignment forever makes it even easier to refute.',
      'basing a public policy claim strictly on personal dislike weakens formal argumentative ethos.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '4.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Before drafting an argument essay favoring regional passenger rail, a student selects three evidence clusters: highway congestion data, commuter emissions per mile, and startup track costs. How should these be ordered for strongest momentum?',
    answer: 'Establish congestion and emissions benefits first, then address startup costs via phased funding.',
    distractors: [
      'List all three topics in random bullet notes without connecting costs to benefits.',
      'Omit startup track costs completely so skeptical taxpayers never think about budgets.',
      'Spend three pages attacking highway commuters personally before mentioning rail routes.',
    ],
    rationale: 'Building the affirmative case (congestion and climate gains) before engaging and resolving the chief fiscal objection (phased funding for startup costs) creates logical progression and credibility.',
    wrongReasons: [
      'unconnected bullet lists break line of reasoning and leave readers to invent relationships themselves.',
      'ignoring obvious infrastructure costs weakens ethos when writing for budget-minded readers.',
      'attacking drivers personally alienates potential rail riders and substitutes hostility for reasoning.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '3.B', cognitiveProcess: 'analyze', difficulty: 'challenging',
    prompt: 'An essay thesis asserts: "Although smartphone bans during lectures reduce passive distraction, schools achieve lasting habits only when pairing classroom limits with explicit digital-attention coaching." What claim-evidence plan matches this thesis?',
    answer: 'Credit distraction drops under bans, show limits of compliance alone, and evidence habit coaching.',
    distractors: [
      'Prove that classroom phone bans never reduce distraction under any circumstance.',
      'Summarize smartphone battery engineering without mentioning student study habits.',
      'Argue that teachers should encourage unrestricted social-media scrolling during exams.',
    ],
    rationale: 'Every clause in a nuanced thesis commits the writer to matching evidence: honoring short-term distraction gains, showing why rules alone fade outside class, and demonstrating attention coaching.',
    wrongReasons: [
      'denying distraction drops contradicts the thesis\'s own opening concession ("Although bans reduce distraction").',
      'battery hardware trivia completely misses the thesis\'s focus on classroom limits and attention habits.',
      'promoting scrolling during exams caricatures the thesis, which explicitly preserves classroom limits.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: '4.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why is testing a draft thesis against the "so what?" and "disagree" checks during outlining more efficient than waiting until the essay is completely drafted?',
    answer: 'A sharp, arguable thesis guides evidence selection and prevents rewriting entire body paragraphs.',
    distractors: [
      'Once a thesis is drafted early, writers are strictly forbidden from refining it later.',
      'Checking a thesis early eliminates the need to write commentary inside body paragraphs.',
      'Outlining guarantees that no counterarguments can possibly exist against the claim.',
    ],
    rationale: 'Verifying early that a thesis is debatable and significant anchors every paragraph\'s evidence and commentary, saving heavy structural rework while still allowing organic refinement.',
    wrongReasons: [
      'effective writers routinely sharpen their thesis as evidence complicates their thinking during drafting.',
      'a clear thesis directs commentary but never replaces explaining how evidence supports claims.',
      'every genuinely arguable thesis invites reasonable counterarguments worth engaging thoughtfully.',
    ],
  },

  // ================= UNIT 3 DEEPENING (18 items: 3.1=4, 3.2=4, 3.3=5, 3.4=5) =================
  {
    unit: 3, topicId: '3.1', practiceId: '5.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'In an essay arguing for later municipal trash pickup on icy mornings, Paragraph 1 documents driver injuries before dawn, Paragraph 2 links pre-dawn dark ice to visibility limits, and Paragraph 3 shows shifting start times by ninety minutes cut collisions 40%. What describes this line of reasoning?',
    answer: 'Problem documentation -> causal mechanism -> evidence-backed operational solution.',
    distractors: [
      'Unrelated trivia -> personal confession -> sarcastic refusal to propose any change.',
      'Chronological biography -> literary metaphor -> abrupt pivot to recycling plastics.',
      'Unsupported assertion -> repeated slogan -> dismissal of municipal safety records.',
    ],
    rationale: 'Each paragraph builds logically on the previous step—establishing injury harm, explaining why pre-dawn dark ice causes it, and verifying that a ninety-minute shift solves the hazard.',
    wrongReasons: [
      'the sequence progresses systematically from documented harm to a concrete, data-backed policy fix.',
      'the argument relies on causal safety reasoning rather than biography or unrelated recycling topics.',
      'the writer grounds every step in verifiable injury and collision records rather than bare slogans.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '5.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Where does the line of reasoning break in this argument: "Community orchards grow free pears (1). Fruit trees need occasional pruning (2). Therefore, the city must abolish all public basketball courts (3)"?',
    answer: 'The conclusion leaps to abolishing basketball courts without any premise showing land conflict.',
    distractors: [
      'Premise 1 fails because pears cannot grow in temperate community orchards.',
      'Premise 2 weakens the essay because mentioning pruning adds factual accuracy.',
      'The argument is logically airtight because both orchards and courts exist outdoors.',
    ],
    rationale: 'A sound line of reasoning requires an explicit bridge linking premises to conclusions; nothing in the first two claims establishes that planting trees requires removing basketball courts.',
    wrongReasons: [
      'pears readily grow in community orchards, so the breakdown is logical inference rather than botany.',
      'noting pruning maintenance is accurate and does not create the abrupt leap against basketball courts.',
      'sharing an outdoor setting never proves that expanding one public amenity requires destroying another.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '5.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Read a writer\'s reasoning: "Library story hours build early vocabulary; early vocabulary predicts third-grade reading fluency; third-grade fluency correlates strongly with high school graduation." How does this causal chain strengthen the thesis?',
    answer: 'It links a modest early program step by step to high-stakes long-term civic outcomes.',
    distractors: [
      'It proves that high school teenagers must attend toddler picture-book story hours.',
      'It hides the absence of any relationship between vocabulary and reading fluency.',
      'It argues that elementary teachers contribute nothing to third-grade literacy.',
    ],
    rationale: 'Laying out transparent intermediate links (story hour -> vocabulary -> third-grade fluency -> graduation) makes the long-term payoff of early library funding clear and testable.',
    wrongReasons: [
      'tracing developmental milestones over time never implies teenagers should sit in toddler story hours.',
      'the chain explicitly names vocabulary-to-fluency evidence rather than concealing logical gaps.',
      'highlighting early library support complements classroom instruction without dismissing teachers.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: '5.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why does placing a paragraph on "practical funding safeguards" AFTER two paragraphs proving "urgent bridge wear" create stronger coherence than reversing the order?',
    answer: 'Readers need to grasp why repair is urgent before caring how funding safeguards operate.',
    distractors: [
      'Funding details are strictly prohibited from appearing in the second half of essays.',
      'Bridge-wear statistics become mathematically smaller when moved to later paragraphs.',
      'Putting urgent problems first prevents readers from asking any questions about budgets.',
    ],
    rationale: 'Problem-before-solution ordering mirrors natural decision logic: once readers accept the urgency of structural wear, they read funding safeguards with active interest rather than impatience.',
    wrongReasons: [
      'practical implementation and funding sections commonly anchor the latter half of policy arguments.',
      'paragraph placement affects reader comprehension and persuasiveness, not numerical magnitudes.',
      'ordering urgency first prepares readers to evaluate funding thoughtfully rather than silencing questions.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '6.A', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'A draft paragraph quotes an architect saying, "Daylight classrooms lift student focus," and immediately ends the paragraph. What revision most strengthens the line of reasoning?',
    answer: 'Add commentary explaining how natural light reduces eye fatigue and sustains classroom attention.',
    distractors: [
      'Stack two more unanalyzed quotations right behind the first one to fill page space.',
      'Delete the architect\'s name so the quotation appears completely anonymous.',
      'Change the verb "lift" inside the quotation to a louder exclamation mark.',
    ],
    rationale: 'Ending a paragraph on an isolated quotation leaves the reader to do the analytical work; explicit commentary unpacks how the architect\'s insight proves the paragraph\'s claim.',
    wrongReasons: [
      'piling up back-to-back quotes without explanation creates "quote dumping" rather than reasoning.',
      'stripping attribution weakens source credibility instead of building analytical commentary.',
      'altering a source\'s wording or punctuation violates quotation accuracy without adding explanation.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '6.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student argues that municipal tool libraries aid renters, citing that 62% of borrowers live in apartments under 750 square feet. Which commentary sentence best links this evidence to the thesis?',
    answer: 'Without garage storage, apartment residents gain affordable home-repair capacity by borrowing tools.',
    distractors: [
      'Sixty-two percent is over half of the total borrowers recorded on the spreadsheet.',
      'Renters in apartments also frequently commute to work on municipal bus lines.',
      'Many homeowners own large toolboxes filled with hammers, drills, and tape measures.',
    ],
    rationale: 'Translating small-apartment living into the concrete storage barrier explains exactly WHY tool-lending libraries empower renters who cannot house seldom-used power tools.',
    wrongReasons: [
      'restating that 62% is more than half merely repeats arithmetic without explaining significance.',
      'introducing commuter bus lines drifts away from the paragraph\'s focus on home-repair tools.',
      'noting that homeowners own toolboxes describes a separate group without explaining renters\' gains.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '6.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'During peer review, a classmate writes in the margin: "Your evidence is solid, but each paragraph feels like a separate mini-essay." Which revision best repairs this line-of-reasoning gap?',
    answer: 'Add explicit commentary at paragraph hinges showing how each sub-claim advances the main thesis.',
    distractors: [
      'Combine all five body paragraphs into one giant two-page block without line breaks.',
      'Insert "First," "Second," and "Third" while leaving the disconnected reasoning unchanged.',
      'Cut half the evidence so each paragraph contains only one short opinion sentence.',
    ],
    rationale: 'Cohesive reasoning connects every sub-claim back to the overarching thesis and forward to the next step, turning isolated points into a cumulative argument.',
    wrongReasons: [
      'merging everything into one massive block ruins readability without creating logical bridges.',
      'numbering paragraphs mechanically masks disconnected ideas rather than forging conceptual links.',
      'cutting solid evidence strips proof instead of weaving the paragraphs into one line of reasoning.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: '6.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Which student sentence shows authentic analytical commentary rather than mere summary of an author\'s quote?',
    answer: 'By calling neglected sidewalks "silent curfews," Chen recasts cracked pavement as a barrier to civic mobility.',
    distractors: [
      'Chen uses the two words "silent curfews" in the third paragraph of her local newspaper article.',
      'This quote is really powerful and clearly proves Chen has a strong point about city sidewalks.',
      'Sidewalks are paved walkways built beside streets so pedestrians can walk around neighborhoods.',
    ],
    rationale: 'Authentic commentary decodes HOW a specific rhetorical choice ("silent curfews") operates conceptually—revealing how Chen reframes maintenance neglect as exclusion from public life.',
    wrongReasons: [
      'merely locating the phrase in paragraph three summarizes surface placement without analyzing effect.',
      'generic praise ("really powerful," "strong point") asserts quality without explaining rhetorical mechanics.',
      'defining what a sidewalk is wastes space on obvious vocabulary instead of analyzing Chen\'s metaphor.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '5.C', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'An investigative journalist opens a long report on rural pharmacy closures by following one retired teacher\'s ninety-minute drive to refill an insulin prescription. What is the primary function of this narration?',
    answer: 'It grounds abstract healthcare statistics in concrete human urgency before wider analysis.',
    distractors: [
      'It proves that retired teachers are the only rural residents affected by clinic closures.',
      'It replaces all economic and demographic data across the remainder of the report.',
      'It signals that the investigation is an invented short story rather than journalism.',
    ],
    rationale: 'Strategic opening narration translates systemic policy data into lived human consequence, drawing readers emotionally and intellectually into the broader structural investigation.',
    wrongReasons: [
      'highlighting one representative resident illustrates broader impact without limiting it to teachers.',
      'narrative openings introduce rather than eliminate the economic and regional data that follows.',
      'narrative nonfiction routinely uses verified individual scenes to frame empirical reporting.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '5.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A columnist notes: "Two weeks after our school installed blue hallway signs, varsity track scores rose—proving blue paint makes teenagers run faster." Which causal reasoning fallacy occurs here?',
    answer: 'Post hoc ergo propter hoc, mistaking simple sequence for proven causation.',
    distractors: [
      'Fair concession, crediting competing coaching methods before arguing.',
      'Deductive syllogism grounded in verified sports-physiology experiments.',
      'Balanced qualification limiting the claim to specific indoor sprint events.',
    ],
    rationale: 'Assuming that because Event B (higher track scores) followed Event A (blue signs), A must have caused B commits the classic post hoc fallacy while ignoring training and weather.',
    wrongReasons: [
      'the statement makes an unsupported causal leap rather than conceding rival explanations.',
      'no controlled physiological evidence links hallway paint hue to athletic sprint velocity.',
      'claiming blue paint makes teenagers run faster is an unqualified leap, not a careful limit.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '5.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In an essay on coastal kelp farming, the author traces a multi-step cause-and-effect chain: kelp absorbs excess nitrogen -> local water acidity eases -> shellfish hatcheries record higher larval survival. Why is this development method effective?',
    answer: 'Each linked ecological step demonstrates clearly how farming yields downstream hatchery gains.',
    distractors: [
      'Skipping ecological mechanisms keeps readers pleasantly surprised by the ending.',
      'Listing unrelated marine species shows breadth without explaining water chemistry.',
      'Cause-and-effect reasoning works strictly for historical wars, not marine ecology.',
    ],
    rationale: 'Explicit cause-and-effect development demystifies complex systems: connecting nitrogen uptake to lower acidity and larval survival makes the economic payoff logically transparent.',
    wrongReasons: [
      'the author carefully maps—rather than skips—the chemical and biological steps linking cause to effect.',
      'the steps trace one tight causal chain rather than listing disconnected marine species.',
      'cause-and-effect analysis is a central method of development in science and environmental essays.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '6.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student arguing that quiet public reading rooms improve community well-being wants to integrate brief narration effectively. Which approach best serves the argument?',
    answer: 'Sketch a concise scene of diverse neighbors studying silently together, then link it to civic trust.',
    distractors: [
      'Spend three full pages recounting every book the student checked out during fourth grade.',
      'Invent a dramatic fictional car chase outside the library to capture reader excitement.',
      'Insert a brief scene and then move directly to the bibliography without commentary.',
    ],
    rationale: 'Effective argumentative narration stays concise, authentic, and tightly harnessed to the thesis—using a brief vivid scene as a springboard into analytical claims about civic trust.',
    wrongReasons: [
      'a three-page childhood book list overwhelms the argument with unfocused personal digression.',
      'fabricating an unrelated car chase violates nonfiction credibility and distracts from quiet spaces.',
      'dropping an unanalyzed scene without commentary fails to connect narration to the claim.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: '5.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'When evaluating a writer\'s cause-and-effect claim that a single policy caused a steep drop in youth smoking, what critical question best tests the reasoning\'s rigor?',
    answer: 'Did the writer account for confounding factors like price taxes, peer campaigns, or enforcement?',
    distractors: [
      'Did the writer include at least four poetic similes about mountain air?',
      'Were all sentences in the paragraph written at the exact same twelve-word length?',
      'Did the essay avoid citing any public-health statistics from state agencies?',
    ],
    rationale: 'Complex social outcomes rarely stem from one isolated cause; strong causal reasoning distinguishes primary drivers from confounding variables such as taxes, culture, and enforcement.',
    wrongReasons: [
      'decorative similes do not test whether a causal inference holds up logically.',
      'mechanical twelve-word sentences hurt stylistic flow and have nothing to do with causal validity.',
      'public-health agency data strengthens causal verification rather than weakening it.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '5.C', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'An architectural critic compares two regional train stations side by side on three parallel criteria: natural light, wayfinding clarity, and bench comfort. Why does point-by-point comparison outperform two separate loosely related sketches?',
    answer: 'Aligning shared criteria directly sharpens trade-offs so readers weigh both designs cleanly.',
    distractors: [
      'Point-by-point comparison forbids noting any positive features of the weaker station.',
      'Using shared criteria hides architectural details behind vague emotional praise.',
      'Separate unrelated sketches are prohibited in all published architecture journals.',
    ],
    rationale: 'Comparing subjects along explicit, parallel criteria (light, wayfinding, seating) prevents apples-to-oranges drift and lets readers see decisive differences immediately.',
    wrongReasons: [
      'parallel criteria highlight both strengths and flaws fairly across each station.',
      'specific functional dimensions like wayfinding and seating replace vague praise with concrete analysis.',
      'whole-to-whole essays exist too, yet point-by-point excels when weighing sharp parallel criteria.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '5.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Before arguing that neighborhood parks deserve protection as "civic infrastructure," an essayist spends a short paragraph defining infrastructure beyond concrete highways to include flood-absorbing soil and cooling shade. What rhetorical work does this definition perform?',
    answer: 'It widens a familiar term\'s boundaries so funding parks reads as essential maintenance, not luxury.',
    distractors: [
      'It proves that highways and bridges no longer belong inside municipal engineering budgets.',
      'It copies an abridged dictionary entry verbatim to fill opening word count.',
      'It concedes that public parks provide zero measurable flood or climate benefits.',
    ],
    rationale: 'Strategic persuasive definition reframes how an audience categorizes an issue: once parks count as flood and heat infrastructure, cutting park upkeep looks as reckless as neglecting roads.',
    wrongReasons: [
      'expanding "infrastructure" to include green systems adds parks alongside roads rather than rejecting roads.',
      'crafting a purposeful functional definition is far stronger than pasting a generic dictionary blurb.',
      'citing flood-absorbing soil and shade explicitly emphasizes measurable public utility.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '6.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student draft compares solar microgrids with diesel backup generators by praising solar\'s quiet operation while mentioning only diesel\'s shipping weight. What revision creates a fair, rigorous comparison-contrast?',
    answer: 'Evaluate both systems across matching criteria: noise, reliability in storms, fuel supply, and cost.',
    distractors: [
      'Delete every reference to diesel generators so no comparison remains in the essay.',
      'Add sarcastic jokes about diesel mechanics while skipping solar battery storage costs.',
      'Switch the comparison to contrasting solar panels with nineteenth-century sailboats.',
    ],
    rationale: 'Parallel criteria keep comparison-contrast honest and persuasive: testing both options on noise, storm resilience, fuel logistics, and cost earns reader trust.',
    wrongReasons: [
      'removing the alternative erases the comparative lens needed to justify choosing solar microgrids.',
      'sarcasm and one-sided omissions weaken ethos and leave obvious reliability questions unanswered.',
      'comparing modern backup power to historical sailboats introduces an irrelevant mismatch.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '6.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'In an essay advocating "restorative discipline" in middle schools, which opening definition move best avoids cliché while clarifying the argument\'s terms?',
    answer: 'Define restorative discipline via structured mediation and accountability, contrasting it with suspension.',
    distractors: [
      'Open with "Webster\'s Dictionary defines discipline as training that corrects behavior."',
      'Leave the phrase undefined and assume every reader shares one identical mental picture.',
      'Define the term vaguely as "being nice to students whenever rules get broken."',
    ],
    rationale: 'Operational definition grounded in concrete practices (mediation, accountability) plus contrast (suspension) immediately dispels misconceptions and frames the debate crisply.',
    wrongReasons: [
      'cliché dictionary openings waste momentum and fail to define the specific restorative approach.',
      'leaving a contested educational term undefined invites readers to project stereotypes onto it.',
      'calling restorative work "being nice" caricatures the approach and omits structured accountability.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: '6.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'A draft argues that public broadband should be managed like municipal water rather than luxury cable television. Why does pairing definition with comparison-contrast elevate this claim?',
    answer: 'Clarifying "essential utility" and contrasting water with cable reframes broadband as civic necessity.',
    distractors: [
      'Comparing water pipes to fiber-optic cables proves both carry physical drinking water.',
      'Combining two development methods violates essay unity and confuses every reader.',
      'Defining utility standards prevents the writer from citing regional affordability statistics.',
    ],
    rationale: 'Definition establishes the governing standard (essential utility), and comparison-contrast maps broadband onto water rather than entertainment cable, aligning logic and intuition seamlessly.',
    wrongReasons: [
      'the comparison highlights shared public-utility status rather than literal physical equivalence.',
      'skilled nonfiction writers routinely combine definition with comparison-contrast to reinforce a thesis.',
      'conceptual framing actually sets up regional access and affordability statistics more powerfully.',
    ],
  },

  // ================= UNIT 4 DEEPENING (18 items: 4.1=4, 4.2=4, 4.3=5, 4.4=5) =================
  {
    unit: 4, topicId: '4.1', practiceId: '2.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'An essay on disappearing regional dialects opens with three vivid local idioms overheard at a harbor fish market before posing its thesis. What rhetorical function does this hook serve?',
    answer: 'It immerses readers in living linguistic color so the impending loss feels tangible.',
    distractors: [
      'It tests whether readers can translate obscure maritime legal contracts accurately.',
      'It proves that regional idioms occur exclusively inside coastal seafood markets.',
      'It replaces the need for a clear thesis anywhere in the opening section.',
    ],
    rationale: 'Letting readers hear actual regional idioms right away creates immediate sensory stakes, making subsequent linguistic analysis of dialect erosion feel concrete and worth protecting.',
    wrongReasons: [
      'everyday spoken idioms convey cultural warmth rather than legal contract terminology.',
      'an illustrative fish-market scene samples living speech without claiming idioms exist nowhere else.',
      'an engaging hook leads smoothly into—rather than replacing—the essay\'s defensible thesis.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '2.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student\'s introduction to an essay on urban heat islands begins: "Since the dawn of human civilization, weather has always been an important part of life." Which revision creates a far sharper opening?',
    answer: 'On July afternoons, treeless asphalt plazas register twelve degrees hotter than shaded blocks nearby.',
    distractors: [
      'Throughout all of recorded history, cities have been places where many citizens live and work.',
      'Heat is defined by dictionaries as thermal energy transferred between warm and cool objects.',
      'In this essay I will write about urban heat islands and why they are a very hot issue.',
    ],
    rationale: 'Replacing a cosmic "dawn of time" generality with a concrete twelve-degree temperature gap immediately establishes exigence, spatial context, and analytical focus.',
    wrongReasons: [
      'noting that citizens live in cities throughout history repeats the exact same unfocused cliché.',
      'reciting a physics dictionary definition of heat misses the civic urban-planning focus.',
      'mechanical self-announcement and a weak pun ("very hot issue") undercut serious analytical tone.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '1.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why might an investigative essay about textbook pricing open with a surprising counterintuitive fact—that campus bookstore markups outpaced medical inflation over twenty years—rather than a bland topic summary?',
    answer: 'A startling benchmark disrupts complacency and focuses reader curiosity on systemic causes.',
    distractors: [
      'Comparing textbook costs to medical inflation proves hospitals secretly publish college textbooks.',
      'Opening with economic data prevents the writer from including student interviews later.',
      'Surprising statistics work only in concluding paragraphs, never in essay introductions.',
    ],
    rationale: 'A vivid, verifiable comparison instantly alerts readers to the scale of the problem, creating intellectual momentum that pulls them into the writer\'s causal argument.',
    wrongReasons: [
      'comparing two inflation rates benchmarks price growth without claiming hospitals print textbooks.',
      'quantitative hooks pair naturally with student voices and publisher analysis in body paragraphs.',
      'startling, credible facts are among the strongest introductory hooks in analytical nonfiction.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: '2.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'A student wrote a vivid opening anecdote about a neighborhood bakery closing, yet the rest of the essay argues strictly for upgrading municipal broadband cables with zero mention of small shops. What introductory flaw needs fixing?',
    answer: 'The hook is disconnected from the thesis and must either link broadband to local shops or be replaced.',
    distractors: [
      'An anecdote can never exceed two sentences inside a formal argumentative introduction.',
      'Municipal broadband arguments are forbidden from mentioning neighborhood commerce.',
      'Keeping an unrelated bakery story adds desirable mystery across unrelated body paragraphs.',
    ],
    rationale: 'An introduction must bridge organically into the thesis: either connect how reliable broadband sustains small merchants like the bakery or swap in a hook directly tied to digital access.',
    wrongReasons: [
      'hook length is flexible when relevant; the defect here is conceptual disconnection from the thesis.',
      'linking broadband infrastructure to neighborhood businesses actually makes a strong civic bridge.',
      'confusing readers with an abandoned opening story fractures unity rather than building intrigue.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'An essay about preserving community darkrooms ends by returning to its opening image of a student watching a silver print emerge under amber safelight—now framed as patience resisting instant-scroll culture. What makes this conclusion effective?',
    answer: 'Echoing and deepening the opening image provides resonant closure and widens thematic stakes.',
    distractors: [
      'Repeating the opening sentence word-for-word proves the writer ran out of new ideas.',
      'Introducing a brand-new unrelated claim about smartphone batteries keeps readers guessing.',
      'Summarizing every previous topic sentence mechanically guarantees an unforgettable ending.',
    ],
    rationale: 'A bookend (echo) conclusion revisits an opening motif with transformed significance, rewarding readers with structural unity while elevating the argument\'s broader cultural meaning.',
    wrongReasons: [
      'the writer reframes the image through the essay\'s argument rather than copying it verbatim.',
      'introducing unrelated new topics in a conclusion diffuses focus instead of delivering closure.',
      'mechanical sentence-by-sentence repetition feels flat compared with synthesizing wider stakes.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A draft conclusion reads: "In conclusion, I have proven that public swimming pools teach water safety, cool neighborhoods, and build friendships." Which revision extends exigence more effectively?',
    answer: 'As summer heat waves intensify, keeping public pools open and free is vital civic infrastructure.',
    distractors: [
      'To sum up everything said above, pools are great for safety, cooling, and friendships.',
      'Another completely different issue worth debating next week is winter ice-skating rink lighting.',
      'Thank you for reading my five-paragraph essay about why municipal pools are really neat.',
    ],
    rationale: 'Connecting the essay\'s case to intensifying summer heat waves looks forward—showing why the decision carries urgent civic stakes rather than merely reciting a past checklist.',
    wrongReasons: [
      'repeating the same three-item summary with "To sum up" produces flat, redundant closure.',
      'pivoting to winter ice rinks introduces an unargued new subject at the final moment.',
      'thanking the reader and calling pools "really neat" collapses into informal classroom filler.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'In an editorial urging state lawmakers to modernize public-records portals, which concluding move best fits the rhetorical situation?',
    answer: 'Close with an open-format legislative call while linking it to democratic visibility.',
    distractors: [
      'Apologize that the argument might be flawed and suggest lawmakers ignore the proposal.',
      'Drop three dense tables of unanalyzed 2011 software procurement codes into the last lines.',
      'Repeat the opening paragraph verbatim so the essay feels completely symmetrical.',
    ],
    rationale: 'For civic policy persuasion, pairing an actionable legislative step with the broader democratic principle at stake leaves both lawmakers and citizens with clear momentum.',
    wrongReasons: [
      'apologizing and undercutting your own case destroys persuasive authority right at the finish.',
      'dumping raw unanalyzed procurement tables in the conclusion overwhelms readers instead of synthesizing.',
      'copying the introduction verbatim wastes the conclusion\'s chance to elevate stakes after proof.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: '2.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why do experienced rhetoricians warn against ending a nuanced, carefully qualified argument with a sudden sweeping prophecy such as "Otherwise, civilization itself will vanish overnight"?',
    answer: 'Hyperbolic melodrama breaks the calibrated ethos built earlier and invites easy dismissal.',
    distractors: [
      'Conclusions are strictly forbidden from discussing future consequences of policy choices.',
      'Sweeping prophecies always make essays too short to satisfy standard paragraph rules.',
      'Nuanced arguments must end on an unresolved question with zero clear stance.',
    ],
    rationale: 'Tone and claim calibration must hold through the final sentence: shifting abruptly from measured evidence to apocalyptic exaggeration shatters hard-won credibility.',
    wrongReasons: [
      'conclusions often project realistic future stakes; the flaw here is wild hyperbolic overstatement.',
      'the problem is tonal credibility and proportional claim scope, not sentence count.',
      'measured conclusions can express firm conviction without resorting to melodramatic doom.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '4.B', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'A student\'s rough thesis states: "Libraries are good because they help people." Which revised thesis previews a clear, defensible line of reasoning?',
    answer: 'By pairing free broadband with job-training workshops, public libraries function as vital economic engines.',
    distractors: [
      'Libraries are very helpful places that contain books, chairs, computers, and quiet desks.',
      'Public libraries have existed in American towns since Benjamin Franklin started lending clubs.',
      'In this essay I will prove that public libraries are good for many different kinds of people.',
    ],
    rationale: 'Naming two concrete mechanisms (free broadband and job-training workshops) tied to a fresh evaluative claim ("vital economic engines") gives the essay both arguability and structural direction.',
    wrongReasons: [
      'listing ordinary furniture and equipment stays purely descriptive without an arguable thesis.',
      'citing Franklin\'s lending clubs provides historical trivia rather than a contemporary claim.',
      'promising to prove libraries are "good for many people" remains vague and unpreviewed.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.B', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Read this thesis: "While wearable fitness trackers motivate beginners through daily step streaks, overreliance on algorithmic scores can turn joyful movement into anxious self-surveillance." Which body sequence best fulfills this thesis?',
    answer: 'Credit beginner streak gains -> analyze metric-driven anxiety -> propose balanced, mindful use.',
    distractors: [
      'Trace smartwatch battery factories -> praise algorithmic scores -> deny any user anxiety.',
      'Attack all athletic exercise -> praise sedentary habits -> review vintage stopwatches.',
      'List twelve competing watch brands -> compare strap colors -> end without taking a stand.',
    ],
    rationale: 'The "While X, Y" thesis explicitly sets up an opening concession on beginner motivation followed by deeper critique of anxious self-surveillance and a constructive resolution.',
    wrongReasons: [
      'praising scores while denying anxiety directly contradicts the thesis\'s central critical claim.',
      'attacking exercise misreads the thesis, which explicitly defends "joyful movement."',
      'a shopping catalog of watch brands and strap colors ignores the psychological argument entirely.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '4.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'After drafting two strong body paragraphs, a student realizes their actual argument is narrower and sharper than their original thesis. What is the strongest revision move?',
    answer: 'Revise the thesis so it accurately previews the sharper claims and tensions proven in the body.',
    distractors: [
      'Keep the outdated broad thesis untouched so the opening never has to be edited.',
      'Delete the sharper body paragraphs to match the vaguer first-draft thesis.',
      'Remove the thesis sentence completely so readers decide the main claim themselves.',
    ],
    rationale: 'Writing is discovery: updating an early thesis to mirror the stronger, better-evidenced reasoning developed in the body aligns the entire essay into tight structural unity.',
    wrongReasons: [
      'leaving a mismatched broad thesis forces readers to wonder why the body shifted focus.',
      'downgrading sharp analytical body paragraphs to fit a weak draft thesis harms overall quality.',
      'eliminating the thesis altogether deprives the argument of its central organizing anchor.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '3.B', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How does an "open" thesis ("Unchecked stadium subsidies drain civic priorities") differ strategically from a "closed" thesis listing three explicit sub-points?',
    answer: 'An open thesis grants flexible room for organic progression; a closed thesis maps exact sections upfront.',
    distractors: [
      'An open thesis avoids taking any arguable stance; a closed thesis always uses passive voice.',
      'Open theses are allowed only in fiction; closed theses are required in all journalism.',
      'Closed theses prohibit using counterarguments or concessions anywhere in the essay.',
    ],
    rationale: 'Both forms are defensible: closed theses provide explicit structural signposting for complex timed essays, while open theses let skilled writers unfold nuanced sections naturally.',
    wrongReasons: [
      '"Unchecked stadium subsidies drain civic priorities" takes a decisive arguable stance without passive voice.',
      'both open and closed theses appear widely across published essays, journalism, and academic writing.',
      'closed theses routinely incorporate concession clauses ("Although X, Y because A and B").',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: '4.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Which revision transforms a mechanical three-prong thesis ("Year-round school is better for retention, teachers, and buildings") into a more cohesive, conceptually integrated thesis?',
    answer: 'Balanced year-round breaks curb summer learning loss while easing burnout and building strain.',
    distractors: [
      'Year-round school is better because of retention, teachers, buildings, and also buses.',
      'Schools operate on calendars that differ slightly across several states and districts.',
      'I will argue three main reasons why year-round school is better for everyone involved.',
    ],
    rationale: 'Naming the causal mechanism ("replacing long summer gaps with balanced breaks") fuses three isolated nouns into a unified conceptual claim showing HOW the calendar shift works.',
    wrongReasons: [
      'tacking a fourth noun ("buses") onto a bare list worsens mechanical formula rather than integrating ideas.',
      'stating that school calendars vary across districts removes the arguable stance completely.',
      'adding "I will argue three main reasons" remains vague and formulaic.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '5.C', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'In an essay on acoustic design, an author illustrates noise fatigue through three distinct cases: an echoing cafeteria, an open-plan office, and a crowded hospital ward. How does this exemplification strengthen the claim?',
    answer: 'Spanning schools, workplaces, and clinics shows acoustic fatigue is widespread, not niche.',
    distractors: [
      'Naming three settings proves that cafeterias and hospital wards serve identical functions.',
      'Multiple examples eliminate the need to explain how echo affects concentration or recovery.',
      'Varied settings confuse readers by abandoning the central topic of sound design.',
    ],
    rationale: 'Selecting deliberately varied examples across education, work, and healthcare demonstrates broad applicability—proving the phenomenon transcends one isolated building type.',
    wrongReasons: [
      'diverse examples highlight one shared acoustic principle without equating institutional missions.',
      'examples still pair with analytical commentary explaining how reverberation stresses human listeners.',
      'every example stays tightly unified around architectural acoustics and noise fatigue.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '5.C', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A consumer-policy writer classifies online subscription traps into three clear categories: hidden auto-renewals, maze-like cancellation menus, and unannounced tier price jumps. What analytical advantage does classification provide?',
    answer: 'Sorting scattered complaints into crisp categories lets regulators target each tactic precisely.',
    distractors: [
      'Grouping tactics proves that all online subscriptions are fraudulent and illegal.',
      'Classification hides specific examples so readers never learn how cancellation menus work.',
      'Creating three categories guarantees that no fourth billing tactic can ever emerge.',
    ],
    rationale: 'Classification brings intellectual order to messy real-world phenomena: naming distinct mechanisms helps readers diagnose problems clearly and equips policymakers with tailored remedies.',
    wrongReasons: [
      'isolating specific deceptive practices targets abuses rather than condemning legitimate subscriptions.',
      'effective classification pairs cleanly with concrete illustrations inside each category.',
      'analytical categories clarify current patterns without claiming future practices cannot evolve.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '6.C', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student arguing that public art revitalizes neglected corridors uses three examples—all three are murals painted on the same single downtown block. How should the student revise this exemplification?',
    answer: 'Broaden examples across distinct neighborhoods and formats, such as transit mosaics and bridge lighting.',
    distractors: [
      'Add a fourth mural from the exact same street corner to prove broader citywide impact.',
      'Delete all specific examples and write solely that "art makes places look much nicer."',
      'Replace the murals with examples of private living-room oil paintings in distant suburbs.',
    ],
    rationale: 'Expanding beyond one block and one format (mosaics, lighting, sculpture across neighborhoods) makes citywide revitalization claims far more representative and persuasive.',
    wrongReasons: [
      'a fourth mural on the same corner still limits proof to one narrow micro-location.',
      'stripping concrete examples leaves an abstract, unsupported generalization.',
      'private living-room paintings fall outside the claim\'s focus on public civic corridors.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '5.C', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'When a writer classifies public-transit riders into "daily commuters," "occasional visitors," and "people who hate parking," what logical flaw weakens the classification scheme?',
    answer: 'The categories overlap inconsistently instead of applying one clean organizing principle.',
    distractors: [
      'Every valid classification in nonfiction must contain strictly five separate categories.',
      'Mentioning commuters proves the writer dislikes municipal parking garages.',
      'Classification paragraphs may never appear inside essays about urban transportation.',
    ],
    rationale: 'Sound classification applies a single consistent sorting criterion (such as trip frequency: daily, weekly, occasional); mixing trip frequency with emotional dislike of parking creates messy overlap.',
    wrongReasons: [
      'classification needs clean, mutually exclusive categories rather than a mandatory five-category quota.',
      'identifying transit riders does not establish hostility toward parking facilities.',
      'classification is frequently used in transit planning to tailor fare and service tiers.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: '6.C', cognitiveProcess: 'apply', difficulty: 'challenging',
    prompt: 'To prove that citizen-science projects generate credible ecological data, which blend of exemplification and commentary is strongest?',
    answer: 'Cite audited bird-count and stream-monitoring datasets, then explain how verification protocols ensure accuracy.',
    distractors: [
      'List twelve hobbyists\' first names without explaining what measurements they recorded.',
      'Quote one blog comment claiming volunteers are "always more accurate than trained scientists."',
      'Describe the history of binoculars without connecting volunteers to peer-reviewed datasets.',
    ],
    rationale: 'Pairing concrete, audited multi-domain examples (avian counts and water-quality monitoring) with explanation of quality-control protocols directly answers skepticism about data reliability.',
    wrongReasons: [
      'listing volunteer names without data or verification methods fails to substantiate scientific credibility.',
      'an unverified absolute blog boast undermines ethos instead of demonstrating real rigor.',
      'optical history drifts off topic rather than verifying volunteer data accuracy.',
    ],
  },

  // ================= UNIT 5 DEEPENING (17 items: 5.1=4, 5.2=4, 5.3=4, 5.4=5) =================
  {
    unit: 5, topicId: '5.1', practiceId: '5.B', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'An essay maintains steady coherence across five paragraphs by repeating key conceptual anchors ("preventive upkeep," "deferred repair") and threading backward references into each new topic sentence. What does this achieve?',
    answer: 'Readers follow the evolving line of reasoning smoothly without losing sight of the core claim.',
    distractors: [
      'Repeating central concepts tricks readers into thinking the essay is twice as long.',
      'Conceptual echo forces every paragraph to state the exact same unvaried idea.',
      'Backward references prevent the writer from introducing new evidence in later sections.',
    ],
    rationale: 'Intentional lexical cohesion (echoing key concepts while advancing fresh sub-claims) binds paragraphs into one unified argument rather than a string of disconnected observations.',
    wrongReasons: [
      'purposeful conceptual threading enhances clarity rather than artificially padding essay length.',
      'echoing an anchor term links new analytical turns back to the thesis without repeating ideas.',
      'bridging backward sets up fresh evidence more smoothly rather than restricting new proof.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '5.B', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In an essay evaluating school garden programs, Paragraph 2 analyzes science-lab outcomes, Paragraph 3 abruptly switches to cafeteria dishwashing machines, and Paragraph 4 returns to botanical experiments. What structural fix restores unity?',
    answer: 'Remove the unrelated dishwashing digression or tie kitchen composting directly into the garden cycle.',
    distractors: [
      'Add a cheerful exclamation mark at the end of Paragraph 3 to make the shift feel lively.',
      'Move Paragraph 3 into the essay title so readers expect kitchen machinery throughout.',
      'Delete Paragraphs 2 and 4 so the entire school-garden essay focuses on dishwashers.',
    ],
    rationale: 'Coherence breaks when a middle paragraph detours outside the conceptual arc; excising off-topic machinery or explicitly integrating cafeteria food scraps into garden compost restores logical flow.',
    wrongReasons: [
      'punctuation changes cannot mend an abrupt topical detour between related science paragraphs.',
      'advertising an unrelated dishwasher tangent in the title fails to fix the broken essay focus.',
      'cutting the actual botanical paragraphs abandons the essay\'s stated subject completely.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '6.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Paragraph 2 demonstrates that free youth transit passes increase after-school tutoring attendance. Which opening sentence for Paragraph 3 creates the smoothest backward-forward conceptual bridge?',
    answer: 'Beyond boosting tutoring turnout, free passes also widen teenagers\' access to part-time jobs.',
    distractors: [
      'Second, part-time jobs are another topic I want to discuss about teenagers now.',
      'Furthermore, buses have rubber tires and run on scheduled neighborhood streets.',
      'In contrast, tutoring attendance fell dramatically once free passes were distributed.',
    ],
    rationale: 'The "Beyond [previous point], [new point]" hinge honors Paragraph 2\'s tutoring gain while pivoting smoothly into economic opportunity—showing cumulative weight without clunky numbering.',
    wrongReasons: [
      'mechanical numbering plus metadiscourse ("another topic I want to discuss") breaks analytical flow.',
      'obvious trivia about bus tires adds zero argumentative connection to youth employment.',
      '"In contrast" plus a false claim about falling attendance contradicts Paragraph 2\'s premise.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: '5.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why is using the "old-to-new information" sentence pattern (opening a sentence with a known idea before introducing a fresh claim at the end) a hallmark of coherent prose?',
    answer: 'Anchoring each sentence in familiar context lets readers absorb unfamiliar claims effortlessly.',
    distractors: [
      'Starting with old ideas requires writers to repeat every prior sentence word for word.',
      'Placing new ideas at sentence ends violates formal English grammar conventions.',
      'Old-to-new progression works solely in technical manuals, never in persuasive essays.',
    ],
    rationale: 'Linking sentence openings to preceding concepts ("that cost gap," "such seasonal swings") creates seamless forward momentum and places emphatic stress naturally on new insights.',
    wrongReasons: [
      'briefly echoing a prior concept via a concise phrase builds flow without verbatim repetition.',
      'end-focus is one of English syntax\'s strongest natural tools for emphasis and clarity.',
      'persuasive nonfiction and rhetorical essays rely heavily on old-to-new cohesion across paragraphs.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '6.B', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Read two draft sentences: "The coastal bridge passed structural inspection in May. Heavy salt corrosion still requires repainting before winter." Which transition best clarifies the logical relationship?',
    answer: 'Nevertheless, heavy salt corrosion still requires repainting before winter.',
    distractors: [
      'Consequently, heavy salt corrosion still requires repainting before winter.',
      'Similarly, heavy salt corrosion still requires repainting before winter.',
      'For example, heavy salt corrosion still requires repainting before winter.',
    ],
    rationale: 'Passing inspection sets up a reassuring expectation that the urgent repainting need complicates; a concessive contrast marker ("Nevertheless") signals that pivot accurately.',
    wrongReasons: [
      '"Consequently" falsely implies that passing inspection somehow caused salt corrosion.',
      '"Similarly" suggests parallel agreement rather than the unexpected maintenance caveat.',
      '"For example" treats an urgent maintenance exception as an illustration of passing inspection.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '6.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Read two draft sentences: "Three regional hospitals consolidated billing offices into one shared hub. Administrative overhead fell 11% within eighteen months." Which transition accurately marks the causal link?',
    answer: 'As a result, administrative overhead fell 11% within eighteen months.',
    distractors: [
      'On the other hand, administrative overhead fell 11% within eighteen months.',
      'Instead, administrative overhead fell 11% within eighteen months.',
      'Granted, administrative overhead fell 11% within eighteen months.',
    ],
    rationale: 'Consolidating duplicate billing offices directly drove the 11% overhead drop; "As a result" captures that cause-and-effect relationship cleanly.',
    wrongReasons: [
      '"On the other hand" signals contrast or opposition rather than an expected cost reduction.',
      '"Instead" marks replacement of an alternative action rather than a direct outcome.',
      '"Granted" introduces a concession to an opponent rather than a favorable result.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '6.B', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A draft sentence reads: "Solar water heaters cut monthly utility bills; however, they also lower household carbon emissions." Why must "however" be revised here?',
    answer: 'Both clauses support the same side, so an additive transition like "moreover" fits instead.',
    distractors: [
      '"However" can never appear immediately after a semicolon in standard English.',
      'Lowering carbon emissions directly contradicts saving money on monthly utility bills.',
      'Adding "however" makes the sentence too brief to qualify as a complete thought.',
    ],
    rationale: 'Transitional adverbs must match underlying logic: because lower carbon emissions reinforce rather than oppose utility savings, using a contrast word ("however") misleads readers.',
    wrongReasons: [
      'conjunctive adverbs like "however" are grammatically proper after semicolons when true contrast exists.',
      'financial savings and emissions cuts reinforce one another as complementary benefits.',
      'the error is logical mismatch between transition and meaning, not sentence length.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: '5.B', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Midway through a speech praising industrial automation, a speaker pauses and says, "Yet productivity charts do not measure what disappears when a town\'s apprenticeship shop goes dark." What organizational shift does this sentence execute?',
    answer: 'It pivots from economic efficiency metrics to the human and civic cost of skill loss.',
    distractors: [
      'It summarizes the statistical formula used to calculate factory output per hour.',
      'It signals the speaker is abandoning the topic of automation for urban lighting repair.',
      'It proves that the earlier praise of productivity gains was factually fabricated.',
    ],
    rationale: 'Anchored by "Yet," this fulcrum sentence turns the speech from macroeconomic efficiency toward community and craft consequences—broadening the lens without erasing earlier facts.',
    wrongReasons: [
      'the sentence critiques the limits of productivity charts rather than explaining their math.',
      '"goes dark" is a figurative expression for shop closure, not a detour into streetlight maintenance.',
      'acknowledging unmeasured community costs qualifies productivity metrics without calling them fake.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Compare two descriptions of the same city rezoning proposal: (A) "Developers plan to revitalize vacant lots." (B) "Speculators aim to overrun quiet blocks." How does connotation shape reader reaction?',
    answer: 'Version A frames growth as constructive renewal; Version B frames it as aggressive intrusion.',
    distractors: [
      'Both versions carry identical neutral connotations typical of census tables.',
      'Version A attacks real-estate investment harshly while Version B celebrates rapid construction.',
      'Connotation affects strictly fictional poetry and never alters civic nonfiction.',
    ],
    rationale: 'Loaded verbs and nouns carry implicit judgment: "developers" + "revitalize" invites optimism, whereas "speculators" + "overrun" evokes greed and neighborhood threat.',
    wrongReasons: [
      'both phrases are clearly value-laden rather than neutral census terminology.',
      'the emotional charges are reversed: Version A favors redevelopment while Version B warns against it.',
      'word choice and connotation shape persuasion continuously across editorials, speeches, and policy.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In a museum essay about restoring damaged nineteenth-century quilts, the curator repeatedly uses verbs like "mend," "cradle," "listen," and "preserve." What tone does this diction cultivate?',
    answer: 'Reverent, attentive stewardship honoring domestic craft.',
    distractors: [
      'Detached, sarcastic mockery of historical textile makers.',
      'Aggressive commercial urgency pushing rapid factory production.',
      'Bitter outrage blaming museum visitors for fabric aging.',
    ],
    rationale: 'Gentle, tactile verbs ("mend," "cradle," "listen") imbue conservation with quiet tenderness and respect, framing historical textiles as living human heritage.',
    wrongReasons: [
      'warm caretaking verbs express admiration and humility rather than sarcastic mockery.',
      'patient preservation imagery contrasts sharply with commercial factory urgency.',
      'the diction focuses on gentle restoration rather than blaming visitors.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '7.A', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An economics columnist refers to a company\'s abrupt layoffs not as "restructuring" but as "severing 400 paychecks six weeks before winter." Why does she reject the corporate euphemism?',
    answer: 'Concrete diction strips away sanitized jargon to expose direct household harm.',
    distractors: [
      'She misunderstands what corporate human-resources departments mean by restructuring.',
      'Using concrete household language hides how many workers lost their jobs.',
      'Corporate euphemisms are always more emotionally vivid than plain English nouns.',
    ],
    rationale: 'Replacing abstract euphemisms ("restructuring") with tangible human imagery ("severing 400 paychecks before winter") sharpens pathos and forces readers to confront lived impact.',
    wrongReasons: [
      'deliberately piercing corporate phrasing demonstrates sharp rhetorical awareness, not confusion.',
      'naming "400 paychecks" makes the scale concrete rather than concealing layoff totals.',
      'euphemisms deliberately soften harsh realities, whereas plain concrete nouns heighten clarity.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: '7.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'A science writer discussing invasive zebra mussels shifts from clinical biological terms ("filter-feeding bivalves") in Paragraph 1 to military metaphors ("encrusted pipelines under siege") in Paragraph 3. What rhetorical purpose does this diction shift serve?',
    answer: 'Moving from neutral biology to siege imagery escalates urgency for infrastructure action.',
    distractors: [
      'It proves the writer forgot scientific taxonomy partway through drafting the article.',
      'It suggests municipalities should deploy actual naval warships inside drinking reservoirs.',
      'It weakens credibility because science essays may never use figurative comparisons.',
    ],
    rationale: 'Establishing objective scientific footing first earns authority, making the shift to urgent infrastructure-threat diction far more compelling when pivoting toward public funding.',
    wrongReasons: [
      'deliberately adjusting register as purpose shifts from explanation to warning reflects craft, not forgetfulness.',
      'metaphoric "siege" imagery conveys urgent mechanical clogging rather than literal military combat.',
      'accessible science journalism regularly blends precise terminology with apt figurative framing.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '8.A', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'A student\'s formal policy draft states: "City hall totally blew off residents\' awesome ideas about the park." Which revision best aligns diction with an authoritative civic register?',
    answer: 'City officials largely overlooked residents\' practical proposals for the neighborhood park.',
    distractors: [
      'Municipal governance apparatuses completely negated citizenry ideation vis-a-vis green spaces.',
      'City hall like basically ignored super cool park stuff everyone wanted badly.',
      'Parks exist inside municipalities where people walk dogs on sunny weekends.',
    ],
    rationale: 'Crisp, measured wording ("largely overlooked," "practical proposals") preserves the critical point while replacing casual slang ("totally blew off," "awesome") with credible civic prose.',
    wrongReasons: [
      'bloated pseudo-academic jargon ("governance apparatuses," "citizenry ideation") obscures meaning awkwardly.',
      'keeping casual filler ("like basically," "super cool") leaves the slang problem unfixed.',
      'generic park description erases the original critique of municipal responsiveness entirely.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '8.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Which revision replaces weak nominalizations and wordiness ("The utilization of permeable pavement results in the reduction of runoff") with crisp active diction?',
    answer: 'Permeable pavement reduces storm runoff directly.',
    distractors: [
      'The implementation of the utilization of permeable surfaces yields runoff mitigation.',
      'Runoff is something whose reduction is caused by permeable pavement utilization.',
      'Permeable pavement is a material utilized for the purpose of decreasing runoff amounts.',
    ],
    rationale: 'Turning heavy abstract nouns ("utilization," "reduction") back into an active verb ("reduces") cuts clutter by more than half while sharpening force and readability.',
    wrongReasons: [
      'piling on even heavier nominalizations ("implementation," "mitigation") worsens bureaucratic fog.',
      'tangling the clause in passive voice ("whose reduction is caused by") slows comprehension.',
      '"for the purpose of decreasing runoff amounts" adds needless padding without new meaning.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '8.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'In an editorial advocating stricter hospital cybersecurity, a draft calls a ransomware breach "a mildly inconvenient computer hiccup." Which word-choice revision best matches the essay\'s urgent stakes?',
    answer: 'A dangerous operational shutdown that delays emergency patient care.',
    distractors: [
      'A slightly annoying technical glitch that slows office email briefly.',
      'A totally crazy digital nightmare that literally destroys every machine on Earth.',
      'An expected software update scheduled regularly on Sunday nights.',
    ],
    rationale: 'Replacing minimizing understatement ("hiccup") with accurate, concrete gravity ("dangerous operational shutdown that delays emergency care") aligns diction proportionally with clinical stakes.',
    wrongReasons: [
      '"slightly annoying glitch" retains the same mismatching understatement for a hospital breach.',
      'melodramatic slang ("totally crazy," "every machine on Earth") swings into uncalibrated hyperbole.',
      'calling a ransomware attack a routine scheduled update misstates reality completely.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '8.A', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A student writing about coastal wetlands replaces the vague verb "makes" in "Coastal marshes make storms weaker" with a more precise verb. Which revision adds exact visual and scientific force?',
    answer: 'Coastal marshes absorb storm surge and dampen incoming wave energy.',
    distractors: [
      'Coastal marshes do things that make storms somewhat less strong overall.',
      'Coastal marshes are locations where storm strength gets made smaller.',
      'Coastal marshes politely ask hurricanes to slow down near shorelines.',
    ],
    rationale: 'Specific physical verbs ("absorb," "dampen") convey exact ecological mechanics concisely, elevating both clarity and stylistic polish.',
    wrongReasons: [
      '"do things that make... less strong" remains vague and wordy rather than precise.',
      'clumsy passive phrasing ("gets made smaller") weakens rhythm and precision.',
      'cutesy personification ("politely ask") clashes with serious scientific explanation.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: '8.A', cognitiveProcess: 'evaluate', difficulty: 'challenging',
    prompt: 'Why does substituting pretentious thesaurus words ("perambulate" for "walk," "commence" for "begin") often weaken rather than elevate a student\'s AP English Language essay?',
    answer: 'Stilted diction disrupts natural rhythm and signals artificiality instead of precision.',
    distractors: [
      'Formal college essays must use strictly single-syllable words in every sentence.',
      'Standard dictionaries prohibit using Latin-derived verbs in persuasive arguments.',
      'Clear, idiomatic English words are incapable of expressing complex nuances.',
    ],
    rationale: 'Strong style prizes exactness and natural cadence: choosing a simpler word that fits context cleanly always outperforms stiff synonyms plugged in merely to sound impressive.',
    wrongReasons: [
      'effective prose mixes multisyllabic and crisp short words naturally according to exact meaning.',
      'Latinate terms work well when exact ("mitigate," "corroborate"), but fail when forced awkwardly.',
      'plain, precise English regularly communicates profound subtlety in classic and modern rhetoric.',
    ],
  },
];

module.exports = { APEL_ITEMS_DEEPENING_U1_U5 };
