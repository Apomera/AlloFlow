#!/usr/bin/env node
'use strict';

// Admissions Deepening Wave 2: 50 original text-accessible GRE General Verbal Reasoning items
// - Domain 1 (verbal-text-completion):      +18 [V1.1:+5, V1.2:+5, V1.3:+4, V1.4:+4] -> 58 total
// - Domain 2 (verbal-sentence-equivalence): +14 [V2.1:+4, V2.2:+4, V2.3:+3, V2.4:+3] -> 44 total
// - Domain 3 (verbal-reading-comprehension):+18 [V3.1:+5, V3.2:+5, V3.3:+4, V3.4:+4] -> 58 total
// Zero copyrighted ETS content; zero overlaps with GMAT/LSAT/SAT/ACT/PSAT/MCAT/DAT/AP peers.

const it = (unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons) => ({
  unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons,
});

const GRE_ITEMS_VERBAL_WAVE2 = [
  // ================= DOMAIN 1: TEXT COMPLETION (+18) =================
  // V1.1 Single-Blank Context Signals and Precision (+5)
  it(1, 'V1.1', 'GRE1', 'foundational', 'analyze',
    'Because the seismologist\'s early tremor warnings rested solely on uncalibrated backyard tiltmeters, peer reviewers dismissed the forecast as methodologically _____.',
    'tenuous',
    ['irrefutable', 'scrupulous', 'munificent'],
    'The causal signal "Because ... rested solely on uncalibrated backyard tiltmeters" directly supports a word meaning weak or poorly substantiated, making "tenuous" the exact academic fit.',
    [
      'irrefutable means impossible to disprove, directly contradicting uncalibrated homemade instruments.',
      'scrupulous means painstakingly rigorous and careful, which clashes with uncalibrated measurement tools.',
      'munificent describes lavish generosity rather than the evidentiary strength of a scientific forecast.',
    ]
  ),
  it(1, 'V1.1', 'GRE1', 'moderate', 'analyze',
    'The biographer noted that the retired diplomat\'s memoirs were surprisingly _____: every sensitive border negotiation was condensed into two bland, noncommittal sentences.',
    'reticent',
    ['garrulous', 'bellicose', 'vituperative'],
    'The colon defines the blank through "condensed into two bland, noncommittal sentences," pointing squarely to reserved restraint—captured accurately by "reticent" (inclined to hold back details).',
    [
      'garrulous means excessively talkative, contradicting two terse, noncommittal sentences.',
      'bellicose means eager to fight or aggressive, clashing with bland diplomatic restraint.',
      'vituperative denotes bitter verbal abuse, which contradicts bland, noncommittal phrasing.',
    ]
  ),
  it(1, 'V1.1', 'GRE1', 'moderate', 'analyze',
    'Once a fixture of nearly every coastal shipping ledger, the archaic weight unit fell into complete _____ after international container standards took effect.',
    'desuetude',
    ['ascendancy', 'probity', 'ebullience'],
    'Moving from "once a fixture" to disappearing after container standardization signals a state of disuse, which "desuetude" (discontinuance from practice or use) names precisely.',
    [
      'ascendancy means rising dominance or supremacy, reversing the unit\'s complete disappearance.',
      'probity refers to upright moral honesty rather than whether a measurement unit remains in use.',
      'ebullience describes overflowing cheerfulness, which cannot apply to an abandoned weight unit.',
    ]
  ),
  it(1, 'V1.1', 'GRE1', 'challenging', 'analyze',
    'Archivists marveled that the medieval monastery\'s dye recipes remained _____ even to modern chemists, because the scribes encoded mineral names in local dialect puns.',
    'opaque',
    ['limpid', 'quotidian', 'conciliatory'],
    'Encoding mineral ingredients inside obscure local dialect puns prevents modern chemists from understanding the text easily, making "opaque" (impenetrable or hard to comprehend) the exact fit.',
    [
      'limpid means effortlessly clear and transparent, directly reversing encoded dialect riddles.',
      'quotidian means ordinary and everyday, which does not express baffling linguistic obscurity.',
      'conciliatory means intended to soothe hostility rather than describing illegible archival recipes.',
    ]
  ),
  it(1, 'V1.1', 'GRE1', 'challenging', 'analyze',
    'Far from offering an impartial survey of nineteenth-century tariffs, the pamphlet reads as a thinly veiled _____ aimed squarely at maritime customs commissioners.',
    'polemic',
    ['eulogy', 'compendium', 'panacea'],
    'The contrast phrase "Far from offering an impartial survey" paired with "aimed squarely at" signals a sharp partisan attack, which "polemic" (a strongly disputatious critique) expresses cleanly.',
    [
      'eulogy is a formal speech of high praise, reversing a partisan attack on customs officials.',
      'compendium denotes a concise neutral collection of facts rather than an aggressive ideological assault.',
      'panacea means a universal cure-all remedy rather than a hostile political pamphlet.',
    ]
  ),

  // V1.2 Contrast, Concession, and Irony Pivots (+5)
  it(1, 'V1.2', 'GRE1', 'foundational', 'analyze',
    'Although the botanist\'s public lectures seemed spontaneously conversational, her marginal notes reveal how _____ she rehearsed every pause and transition.',
    'assiduously',
    ['haphazardly', 'nonchalantly', 'furtively'],
    'The concession marker "Although ... seemed spontaneously conversational" requires a sharp contrast showing disciplined, painstaking preparation—precisely conveyed by "assiduously."',
    [
      'haphazardly means carelessly and without order, failing to contrast with spontaneous casualness.',
      'nonchalantly means in a relaxed, unconcerned manner, reinforcing rather than contrasting with spontaneity.',
      'furtively means secretly or slyly, which misses the contrast between effortless appearance and hard rehearsal.',
    ]
  ),
  it(1, 'V1.2', 'GRE1', 'moderate', 'analyze',
    'While rival galleries rushed to commission oversized kinetic sculptures that dominated every atrium, curator Mei-Ling Zhou favored _____ ceramic vessels whose quiet restraint rewarded unhurried inspection.',
    'understated',
    ['ostentatious', 'cacophonous', 'mercurial'],
    '"While" contrasts "oversized kinetic sculptures" with Zhou\'s preference for "quiet restraint," requiring "understated" (presented with subtle, modest simplicity).',
    [
      'ostentatious means showily extravagant, matching the rival galleries instead of Zhou\'s quiet restraint.',
      'cacophonous refers to harsh clashing noise rather than quiet visual craftsmanship in ceramics.',
      'mercurial describes sudden mood shifts rather than calm, restrained ceramic design.',
    ]
  ),
  it(1, 'V1.2', 'GRE1', 'moderate', 'analyze',
    'Despite his reputation for _____ courtroom cross-examinations, the appellate judge surprised law clerks with his gentle, patient mentorship during chambers discussions.',
    'acerbic',
    ['amiable', 'indolent', 'credulous'],
    '"Despite" sets up a direct contrast with "gentle, patient mentorship," calling for a sharp, biting courtroom style—accurately captured by "acerbic" (harshly cutting in tone).',
    [
      'amiable means warm and friendly, which agrees with gentle mentorship instead of contrasting with it.',
      'indolent means habitually lazy, failing to contrast directly with patient, gentle kindness.',
      'credulous means overly quick to believe claims, which does not oppose gentle mentorship.',
    ]
  ),
  it(1, 'V1.2', 'GRE1', 'challenging', 'analyze',
    'Ironically, the committee\'s campaign to simplify municipal grant forms produced a forty-page compliance appendix so _____ that neighborhood nonprofits hired consultants just to decipher its footnotes.',
    'labyrinthine',
    ['perspicuous', 'ephemeral', 'salutary'],
    'The irony pivot contrasts the goal ("simplify") with a 40-page appendix requiring paid consultants to decipher, pointing directly to "labyrinthine" (intricately tangled and confusing).',
    [
      'perspicuous means lucid and easy to follow, destroying the stated irony of failed simplification.',
      'ephemeral means brief or short-lived, missing the bureaucratic complexity needing consultants.',
      'salutary means beneficial or healthy, contradicting a burdensome compliance obstacle.',
    ]
  ),
  it(1, 'V1.2', 'GRE1', 'challenging', 'analyze',
    'Even though early reviews praised the economist\'s model as _____, subsequent recessions revealed rigid assumptions that failed whenever credit markets froze.',
    'prescient',
    ['anachronistic', 'pernicious', 'derivative'],
    '"Even though" contrasts initial acclaim with later failure during actual recessions, signaling that reviewers mistakenly credited the model with foresight—precisely expressed by "prescient."',
    [
      'anachronistic means chronologically out of place, which would never serve as early critical praise.',
      'pernicious means deeply harmful, contradicting positive early reviews of the forecasting model.',
      'derivative means unoriginally copied, clashing with enthusiastic early praise for the economist.',
    ]
  ),

  // V1.3 Double-Blank Interdependent Clause Logic (+4)
  it(1, 'V1.3', 'GRE1', 'moderate', 'analyze',
    'In a dual-blank sentence: "Rather than (i) _____ the long-standing dispute over harbor dredging, the port authority\'s sudden announcement merely (ii) _____ suspicions among coastal fishers." Which ordered pair completes both blanks most logically?',
    '(i) allaying ... (ii) inflamed',
    ['(i) provoking ... (ii) dispelled', '(i) ignoring ... (ii) vindicated', '(i) resolving ... (ii) placated'],
    '"Rather than" demands opposite effects across the two blanks: instead of calming ("allaying") the dispute, the sudden announcement worsened ("inflamed") fishers\' suspicions cleanly.',
    [
      'provoking followed by dispelled reverses the negative cue "merely ... suspicions" in the second clause.',
      'ignoring paired with vindicated breaks logical opposition because ignoring a dispute does not contrast cleanly with vindicating.',
      'resolving and placated are synonyms in the same calming direction, violating the contrast pivot "Rather than."',
    ]
  ),
  it(1, 'V1.3', 'GRE1', 'moderate', 'analyze',
    'In a dual-blank sentence: "Because the astronomer\'s notebooks combined (i) _____ observational logs with fiercely (ii) _____ margin critiques of rival theories, historians value them both as data archives and as intellectual drama." Which ordered pair fits best?',
    '(i) meticulous ... (ii) trenchant',
    ['(i) careless ... (ii) bland', '(i) erratic ... (ii) obsequious', '(i) scanty ... (ii) deferential'],
    'Valuing the notebooks as "data archives" requires precise, thorough logs ("meticulous"), while "fiercely ... critiques" yielding "intellectual drama" requires sharp, incisive analysis ("trenchant").',
    [
      'careless logs undermine archive value, and bland critiques contradict "fiercely" and "intellectual drama."',
      'erratic records cannot serve as prized data archives, and obsequious flattery contradicts fierce critique.',
      'scanty logs lack archival depth, and deferential politeness clashes with fierce critiques of rivals.',
    ]
  ),
  it(1, 'V1.3', 'GRE1', 'challenging', 'analyze',
    'In a dual-blank sentence: "Critics who dismiss early silent comedies as purely (i) _____ overlook how directors embedded (ii) _____ social commentary on factory automation beneath slapstick pratfalls." Which ordered pair completes both blanks?',
    '(i) frivolous ... (ii) incisive',
    ['(i) profound ... (ii) trivial', '(i) somber ... (ii) incoherent', '(i) didactic ... (ii) playful'],
    '"Dismiss ... as purely" signals a belittling label ("frivolous"), while "overlook how ... beneath slapstick" contrasts that dismissal with sharp, penetrating social critique ("incisive").',
    [
      'profound contradicts being dismissed, and trivial commentary undermines what critics wrongly overlooked.',
      'somber mischaracterizes slapstick comedies, and incoherent commentary would not reward closer critical attention.',
      'didactic means overly preachy rather than dismissed as light slapstick, weakening the contrast structure.',
    ]
  ),
  it(1, 'V1.3', 'GRE1', 'challenging', 'analyze',
    'In a dual-blank sentence: "Although the chemist\'s lecture was initially greeted with (i) _____ by senior faculty, the reproducibility of her catalytic reaction soon turned skeptics into (ii) _____ supporters." Which ordered pair best completes the sentence?',
    '(i) skepticism ... (ii) ardent',
    ['(i) acclaim ... (ii) reluctant', '(i) apathy ... (ii) hostile', '(i) reverence ... (ii) lukewarm'],
    'The word "skeptics" in the second clause confirms initial doubt ("skepticism"), and "Although ... soon turned" signals complete reversal into enthusiastic ("ardent") backing after reproducibility succeeded.',
    [
      'acclaim contradicts calling senior faculty "skeptics," and reluctant clashes with strong reproducibility proof.',
      'hostile supporters is an internal contradiction and fails to reflect positive conversion from reproducible results.',
      'reverence contradicts initial skepticism, and lukewarm undercuts the turnaround triggered by clean replication.',
    ]
  ),

  // V1.4 Triple-Blank Paragraph Cohesion and Scope (+4)
  it(1, 'V1.4', 'GRE1', 'moderate', 'analyze',
    'In a three-blank paragraph: "Early cartographers often filled uncharted ocean margins with (i) _____ sea monsters; yet modern scholars argue these drawings were not merely (ii) _____ whimsy, but rather (iii) _____ warnings marking genuine reefs and treacherous currents." Which ordered triple fits all three blanks?',
    '(i) fanciful ... (ii) gratuitous ... (iii) pragmatic',
    ['(i) accurate ... (ii) necessary ... (iii) ornamental', '(i) mundane ... (ii) stern ... (iii) deceptive', '(i) austere ... (ii) scholarly ... (iii) arbitrary'],
    'Uncharted sea monsters are imaginative ("fanciful"), yet "not merely ... whimsy" rejects pointless decoration ("gratuitous") in favor of practical ("pragmatic") navigational warnings about real hazards.',
    [
      'accurate misdescribes mythical sea monsters, and ornamental reverses the practical reef-warning argument.',
      'mundane contradicts exotic sea monsters, and deceptive clashes with warnings about genuine reefs.',
      'austere means bare and unadorned, contradicting illustrated sea monsters, while arbitrary misses real hazards.',
    ]
  ),
  it(1, 'V1.4', 'GRE1', 'moderate', 'analyze',
    'In a three-blank paragraph: "To avoid the (i) _____ that often plagues multi-university clinical trials, the lead epidemiologist drafted a (ii) _____ data-entry protocol so every clinic could record symptoms with (iii) _____ consistency." Which ordered triple fits best?',
    '(i) fragmentation ... (ii) standardized ... (iii) uniform',
    ['(i) harmony ... (ii) improvised ... (iii) erratic', '(i) clarity ... (ii) ambiguous ... (iii) sporadic', '(i) precision ... (ii) convoluted ... (iii) uneven'],
    'Multi-site trials risk splintered incompatibility ("fragmentation"); preventing it requires a common ("standardized") protocol so clinics log symptoms with identical ("uniform") consistency.',
    [
      'avoiding harmony makes no operational sense, and improvised rules produce erratic rather than consistent records.',
      'avoiding clarity contradicts scientific goals, and ambiguous protocols cannot produce reliable clinical logs.',
      'avoiding precision contradicts trial rigor, and convoluted rules hinder consistent multi-clinic reporting.',
    ]
  ),
  it(1, 'V1.4', 'GRE1', 'challenging', 'analyze',
    'In a three-blank paragraph: "While nineteenth-century travelogues often portrayed alpine villages as (i) _____ backwaters untouched by trade, parish tax rolls reveal a (ii) _____ network of seasonal artisans whose earnings (iii) _____ local agricultural income." Which ordered triple fits best?',
    '(i) insular ... (ii) brisk ... (iii) supplemented',
    ['(i) cosmopolitan ... (ii) dormant ... (iii) eradicated', '(i) prosperous ... (ii) stagnant ... (iii) mimicked', '(i) bustling ... (ii) isolated ... (iii) outlawed'],
    '"Untouched by trade" defines "insular" (isolated); "While" pivots to archival tax rolls showing an active ("brisk") artisan network whose seasonal wages added to ("supplemented") farm earnings.',
    [
      'cosmopolitan contradicts "untouched by trade," and a dormant network could not eradicate farm income.',
      'prosperous clashes with "backwaters," and stagnant fails to contrast with the isolated stereotype.',
      'bustling contradicts "backwaters untouched by trade," and earnings cannot outlaw agricultural income.',
    ]
  ),
  it(1, 'V1.4', 'GRE1', 'challenging', 'analyze',
    'In a three-blank paragraph: "Because urban soil samples retain trace metals for decades, remediation teams cannot rely on (i) _____ surface sweeps; only (ii) _____ subsurface testing can prevent (iii) _____ claims that a former industrial lot is safe for gardening." Which ordered triple completes the passage?',
    '(i) perfunctory ... (ii) exhaustive ... (iii) premature',
    ['(i) thorough ... (ii) hasty ... (iii) belated', '(i) rigorous ... (ii) casual ... (iii) cautious', '(i) painstaking ... (ii) superficial ... (iii) verified'],
    'Persistent trace metals render quick, careless ("perfunctory") sweeps inadequate; only comprehensive ("exhaustive") subsurface testing prevents hasty, overly early ("premature") declarations of safety.',
    [
      'rejecting thorough sweeps in favor of hasty subsurface tests reverses sound environmental engineering completely.',
      'rejecting rigorous checks for casual testing makes no sense, and testing prevents reckless rather than cautious claims.',
      'painstaking sweeps are not what teams reject, and superficial testing cannot protect against unsafe garden lots.',
    ]
  ),

  // ================= DOMAIN 2: SENTENCE EQUIVALENCE (+14) =================
  // V2.1 Synonymous Meaning and Exact Register (+4)
  it(2, 'V2.1', 'GRE2', 'foundational', 'analyze',
    'Sentence Equivalence (identify the synonymous pair yielding equivalent meaning): "Because the orchestra\'s budget shortfall proved _____, the board postponed roof repairs for only a single quarter before resuming full operations." Which pair fits both logic and exact equivalence?',
    'transient / fleeting',
    ['perennial / chronic', 'catastrophic / lucrative', 'abstruse / lucid'],
    'Postponing repairs for "only a single quarter" shows the shortfall was brief and temporary; "transient" and "fleeting" are true academic synonyms conveying identical short duration.',
    [
      'perennial and chronic both describe long-lasting recurring conditions, contradicting a one-quarter delay.',
      'catastrophic and lucrative are neither synonyms nor compatible with a brief manageable budget dip.',
      'abstruse (obscure) and lucid (clear) are direct antonyms unrelated to the duration of a shortfall.',
    ]
  ),
  it(2, 'V2.1', 'GRE2', 'moderate', 'analyze',
    'Sentence Equivalence (select the exact synonymous pair): "Rather than delivering a fiery manifesto, the urban planner offered a _____ assessment weighing transit costs alongside neighborhood accessibility." Which pair preserves identical meaning?',
    'measured / temperate',
    ['strident / vehement', 'flippant / meticulous', 'clandestine / overt'],
    'Contrasting with "a fiery manifesto" and emphasizing balanced cost-benefit weighing cues calm restraint; "measured" and "temperate" yield identically balanced scholarly sentences.',
    [
      'strident and vehement both signal loud, intense passion, echoing rather than contrasting with a fiery manifesto.',
      'flippant (disrespectfully casual) and meticulous (careful) are mismatched and fail synonymy.',
      'clandestine (secret) and overt (open) are opposite meanings unrelated to balanced analytical tone.',
    ]
  ),
  it(2, 'V2.1', 'GRE2', 'moderate', 'analyze',
    'Sentence Equivalence (select the exact synonymous pair): "Because the paleontologist\'s monograph synthesized scattered excavation bulletins into a coherent chronology, colleagues hailed it as a _____ reference." Which pair creates equivalent sentences?',
    'seminal / foundational',
    ['derivative / trite', 'ephemeral / enduring', 'querulous / affable'],
    'Synthesizing scattered bulletins into a landmark coherent chronology cues influential groundwork; "seminal" and "foundational" both denote an original work shaping future scholarship.',
    [
      'derivative and trite are negative labels for unoriginal work, contradicting colleagues\' high praise.',
      'ephemeral (short-lived) and enduring (lasting) are antonyms that produce opposite sentence meanings.',
      'querulous (complaining) and affable (friendly) describe personal disposition rather than scholarly authority.',
    ]
  ),
  it(2, 'V2.1', 'GRE2', 'challenging', 'analyze',
    'Sentence Equivalence (select the exact synonymous pair): "The witness\'s account grew increasingly _____ under cross-examination, shifting dates and omitting names until jurors struggled to follow the timeline." Which pair yields equivalent meaning?',
    'incoherent / disjointed',
    ['cogent / persuasive', 'laconic / verbose', 'immutable / steadfast'],
    'Shifting dates and missing names that leave jurors unable to follow the timeline point directly to muddled, disconnected testimony—matched identically by "incoherent" and "disjointed."',
    [
      'cogent and persuasive mean clear and convincing, reversing jurors\' confusion over shifting dates.',
      'laconic (brief) and verbose (wordy) are antonyms that produce contradictory descriptions of testimony.',
      'immutable and steadfast mean unchanging, directly contradicting a witness who kept shifting dates.',
    ]
  ),

  // V2.2 Contrast and Qualification Equivalence Cues (+4)
  it(2, 'V2.2', 'GRE2', 'moderate', 'analyze',
    'Sentence Equivalence: "Although the composer\'s early quartets struck Parisian critics as _____, later musicologists recognized strict contrapuntal discipline beneath the abrupt harmonic shifts." Which synonymous pair completes the contrast?',
    'capricious / erratic',
    ['methodical / systematic', 'melancholic / jubilant', 'didactic / pedantic'],
    '"Although" contrasts early impressions with "strict contrapuntal discipline," signaling apparent unpredictability or whimsy—captured equivalently by "capricious" and "erratic."',
    [
      'methodical and systematic agree with strict discipline rather than contrasting against it.',
      'melancholic (sad) and jubilant (joyful) are antonyms and miss the discipline-versus-unpredictability contrast.',
      'didactic and pedantic mean overly instructional, which does not contrast cleanly with abrupt harmonic shifts.',
    ]
  ),
  it(2, 'V2.2', 'GRE2', 'moderate', 'analyze',
    'Sentence Equivalence: "Far from being a _____ bystander during the municipal water crisis, the hydrologist drafted emergency conservation ordinances adopted within a week." Which synonymous pair preserves the exact contrast?',
    'passive / quiescent',
    ['zealous / tireless', 'audacious / timid', 'candor / reticent'],
    '"Far from" opposes drafting emergency ordinances adopted within a week, requiring inaction or dormancy—rendered equivalently by "passive" and "quiescent."',
    [
      'zealous and tireless describe intense energy, which describes the hydrologist\'s actions rather than what she was far from being.',
      'audacious (bold) and timid (shy) are direct antonyms, failing the synonymy requirement completely.',
      'candor is a noun rather than an adjective and does not pair synonymously with reticent.',
    ]
  ),
  it(2, 'V2.2', 'GRE2', 'challenging', 'analyze',
    'Sentence Equivalence: "Whereas the governor\'s inaugural speech had been notably _____, her mid-term budget briefing offered stark, unvarnished projections of looming shortfalls." Which synonymous pair fits the contrast?',
    'sanguine / buoyant',
    ['bleak / lugubrious', 'concise / terse', 'impartial / detached'],
    '"Whereas" contrasts "stark, unvarnished projections of looming shortfalls" with upbeat optimism in the inaugural address; "sanguine" and "buoyant" both mean cheerfully optimistic.',
    [
      'bleak and lugubrious echo gloomy shortfalls instead of contrasting against stark budget warnings.',
      'concise and terse describe brevity rather than contrasting optimism with stark financial warnings.',
      'impartial and detached describe neutrality, failing to create a clear contrast with unvarnished projections.',
    ]
  ),
  it(2, 'V2.2', 'GRE2', 'challenging', 'analyze',
    'Sentence Equivalence: "Though the linguist\'s hypothesis initially met with _____ dismissal from department elders, newly digitized dialect recordings compelled them to reconsider." Which synonymous pair fits best?',
    'peremptory / summary',
    ['gradual / tentative', 'enthusiastic / cordial', 'meticulous / thorough'],
    '"Though ... dismissal" paired with later forced reconsideration calls for abrupt, high-handed rejection without fair hearing; "peremptory" and "summary" (in its formal sense of immediate/brusque) match identically.',
    [
      'gradual and tentative describe cautious hesitation rather than brusque immediate dismissal.',
      'enthusiastic and cordial clash directly with the negative noun "dismissal."',
      'meticulous and thorough imply careful review, contradicting a snap rejection later overturned by data.',
    ]
  ),

  // V2.3 Secondary Academic Meanings in Context (+3)
  it(2, 'V2.3', 'GRE2', 'moderate', 'analyze',
    'Sentence Equivalence (secondary academic sense): "To ensure the statistical survey remained free of leading phrasing, the methods committee asked an outside editor to _____ every draft question for subtle bias." Which synonymous pair fits this context?',
    'vet / scrutinize',
    ['fabricate / invent', 'endorse / sanction', 'belittle / disparage'],
    'Checking draft survey items closely to catch subtle leading bias calls for rigorous inspection; "vet" (examine critically for approval) and "scrutinize" deliver identical editorial meaning.',
    [
      'fabricate and invent mean make up falsely, contradicting unbiased review of draft questions.',
      'endorse and sanction mean approve beforehand rather than critically checking for bias.',
      'belittle and disparage mean mock or demean rather than perform objective quality review.',
    ]
  ),
  it(2, 'V2.3', 'GRE2', 'challenging', 'analyze',
    'Sentence Equivalence (secondary academic sense): "The constitutional scholar refused to _____ the committee\'s broad reading of executive privilege, arguing that historical precedents narrowed the clause considerably." Which synonymous pair fits?',
    'countenance / endorse',
    ['impugn / challenge', 'circumvent / evade', 'elucidate / clarify'],
    'In formal academic prose, "countenance" as a verb means to approve or tolerate, pairing cleanly with "endorse" after "refused to" to show rejection of the broad reading.',
    [
      'impugn and challenge mean dispute, which would mean she refused to question the reading—reversing her argument.',
      'circumvent and evade mean bypass slyly, failing to match a formal scholarly refusal to approve.',
      'elucidate and clarify mean explain clearly, which clashes with arguing against the committee\'s broad reading.',
    ]
  ),
  it(2, 'V2.3', 'GRE2', 'challenging', 'analyze',
    'Sentence Equivalence (secondary academic sense): "Although the playwright\'s dialogue sounded effortlessly _____, archival drafts show she pared away pages of ornate rhetoric to reach that spare rhythm." Which synonymous pair fits?',
    'artless / unstudied',
    ['contrived / stilted', 'verbose / prolix', 'acrimonious / caustic'],
    'In literary criticism, "artless" and "unstudied" share the non-pejorative secondary sense of natural, unaffected simplicity—contrasting sharply with the painstaking excision of ornate rhetoric.',
    [
      'contrived and stilted mean forced and artificial, directly contradicting effortless natural dialogue.',
      'verbose and prolix mean overly wordy, reversing a "spare rhythm" achieved by cutting ornate pages.',
      'acrimonious and caustic mean bitterly sharp, unrelated to natural simplicity versus ornate rhetoric.',
    ]
  ),

  // V2.4 Eliminating Near-Synonyms and Tone Traps (+3)
  it(2, 'V2.4', 'GRE2', 'moderate', 'analyze',
    'Sentence Equivalence (avoiding tone traps): "Rather than praising the architect\'s bold glass facade unconditionally, the preservation board issued a _____ endorsement contingent on lowering nighttime glare." Which exact pair preserves neutral qualification?',
    'qualified / tempered',
    ['scathing / venomous', 'effusive / gushing', 'unanimous / complete'],
    '"Rather than ... unconditionally" and "contingent on lowering nighttime glare" require a measured, conditional approval; "qualified" and "tempered" capture limited endorsement without hostility.',
    [
      'scathing and venomous signal fierce attack, clashing directly with the positive noun "endorsement."',
      'effusive and gushing mean overflowing with praise, contradicting "rather than unconditionally."',
      'unanimous and complete contradict the explicit condition attached to the preservation board\'s approval.',
    ]
  ),
  it(2, 'V2.4', 'GRE2', 'challenging', 'analyze',
    'Sentence Equivalence (eliminating mismatched near-synonyms): "Despite decades of archival research, the motive behind the merchant guild\'s abrupt 1642 dissolution remains _____, leaving historians to weigh competing conjectures." Which pair creates identical meaning?',
    'elusive / obscure',
    ['notorious / infamous', 'transparent / patent', 'mundane / ordinary'],
    '"Competing conjectures" despite decades of research points to a motive that resists clear discovery; "elusive" and "obscure" match that exact epistemic uncertainty without adding moral blame.',
    [
      'notorious and infamous mean famously bad, which presupposes known wrongdoing rather than an unknown motive.',
      'transparent and patent mean completely obvious, contradicting decades of unresolved conjectures.',
      'mundane and ordinary describe dullness rather than historical mystery resisting archival discovery.',
    ]
  ),
  it(2, 'V2.4', 'GRE2', 'challenging', 'analyze',
    'Sentence Equivalence (register and precision check): "Even seasoned geologists were startled by how rapidly the coastal headland eroded once winter swells breached the protective basalt shelf, turning a gradual process into a _____ collapse." Which pair fits identically?',
    'precipitous / abrupt',
    ['glacial / protracted', 'negligible / trifling', 'reversible / cyclical'],
    'Contrasting "gradual process" with rapid breach-driven erosion cues sudden steep acceleration; "precipitous" (headlong, sudden) and "abrupt" match both speed and geological precision.',
    [
      'glacial and protracted both mean extremely slow, contradicting rapid erosion that startled geologists.',
      'negligible and trifling mean too small to matter, clashing directly with a dramatic headland collapse.',
      'reversible and cyclical imply restoration, unsupported by the permanent breaching of a basalt shelf.',
    ]
  ),

  // ================= DOMAIN 3: READING COMPREHENSION & ARGUMENTS (+18) =================
  // V3.1 Main Idea, Primary Purpose, and Organization (+5)
  it(3, 'V3.1', 'GRE3', 'foundational', 'analyze',
    'Passage: Until the 1990s, soil ecologists largely treated underground mycorrhizal fungi as passive nutrient conduits serving individual forest trees. Isotope-tracing experiments subsequently demonstrated that fungal filaments link neighboring roots across different tree species, routing carbon toward shaded seedlings during spring canopy closure. Yet recent meta-analyses caution against romanticizing forests as uniformly altruistic: fungal networks also reallocate resources to maximize their own phosphorus trade returns, sometimes favoring vigorous canopy dominants over stressed saplings. What is the primary purpose of the passage?',
    'To trace how ecological views of mycorrhizal networks evolved from passive conduits to nuanced exchange systems',
    [
      'To prove that forest trees never exchange carbon through underground fungal connections',
      'To advocate replacing isotope-tracing experiments with purely observational forestry surveys',
      'To argue that shaded seedlings consistently outperform vigorous canopy dominants in spring',
    ],
    'The passage moves chronologically across three interpretive stages: passive conduits (pre-1990s), carbon-sharing links (isotope tracing), and self-interested fungal trade dynamics (recent meta-analyses).',
    [
      'The passage confirms isotope tracing documented carbon transfer rather than denying it altogether.',
      'Isotope tracing is presented as a key evidentiary advance rather than a method to be abandoned.',
      'Recent meta-analyses note networks sometimes favor vigorous canopy dominants over stressed saplings.',
    ]
  ),
  it(3, 'V3.1', 'GRE3', 'moderate', 'analyze',
    'Passage: Historians of print culture frequently credit fifteenth-century movable metal type with abruptly ending scribal manuscript production across Europe. Surviving monastery inventories, however, show that luxury illuminated manuscripts and specialized legal commentaries continued to be copied by hand well into the 1530s. Rather than instantaneously displacing scribes, early printing presses initially coexisted with manuscript workshops in a segmented market where print served high-volume textbooks while scribes served bespoke patrons. How is the passage organized?',
    'It cites a common historical generalization, offers archival counterevidence, and proposes a refined model',
    [
      'It compares two rival printing-press designs and calculates which lowered paper costs faster',
      'It chronicles the biography of a single monastery scribe across six decades of European travel',
      'It argues that fifteenth-century legal scholars refused to read any printed textbooks',
    ],
    'Sentence 1 states a standard generalization ("abruptly ending"), Sentence 2 introduces monastery inventory counterevidence, and Sentence 3 offers a refined market-segmentation synthesis.',
    [
      'No mechanical press comparisons or paper-cost calculations appear anywhere in the passage.',
      'The passage discusses broad institutional inventories and markets rather than one individual\'s biography.',
      'The text notes print served high-volume textbooks alongside bespoke legal manuscripts, not a boycott.',
    ]
  ),
  it(3, 'V3.1', 'GRE3', 'moderate', 'analyze',
    'Passage: Architectural acoustic models developed in the 1960s prioritized reverberation time as the single headline predictor of concert-hall excellence. When several halls built to ideal reverberation targets sounded strangely flat to orchestral players, acousticians widened their lens to early lateral sound reflections—the brief sideways echoes reaching listeners\' ears within 80 milliseconds. Halls with narrow shoebox geometry naturally supply strong lateral reflections, explaining why nineteenth-century rooms often outshine wider fan-shaped halls with identical reverberation times. Which statement best expresses the main idea?',
    'Early lateral reflections, shaped by hall geometry, help explain concert-hall acoustics beyond reverberation time',
    [
      'Reverberation time has zero measurable effect on orchestral sound inside modern concert halls',
      'Wide fan-shaped halls always outperform narrow shoebox halls in orchestral clarity',
      'Nineteenth-century architects used 1960s computer acoustic software to design shoebox rooms',
    ],
    'The passage explains why reverberation time alone proved insufficient and highlights early lateral reflections—favored by narrow shoebox geometry—as a decisive complementary acoustic factor.',
    [
      'Acousticians widened their lens beyond reverberation time rather than claiming it has zero effect.',
      'The final sentence states narrow shoebox halls often outshine wider fan-shaped halls, not the reverse.',
      'Nineteenth-century halls naturally achieved strong lateral reflections through geometry, not 1960s software.',
    ]
  ),
  it(3, 'V3.1', 'GRE3', 'challenging', 'analyze',
    'Passage: Behavioral economists studying charitable giving observed a puzzling pattern: adding a small $5 thank-you gift sometimes lowered total donations compared with an unadorned appeal. Field trials revealed that material trinkets shifted donors from an intrinsic civic mindset into a transactional market frame, prompting them to mentally price the gift rather than the cause. Removing the trinket—or replacing it with public recognition of collective impact—restored prior contribution levels. What is the central function of the passage?',
    'To report an unexpected charitable-giving drop, explain its framing mechanism, and note remedies',
    [
      'To prove that nonprofits should never communicate collective impact to prospective donors',
      'To argue that charitable donors act solely to acquire inexpensive promotional merchandise',
      'To criticize behavioral economists for conducting field trials outside university laboratories',
    ],
    'The three sentences follow a classic puzzle-mechanism-resolution arc: unexpected drop from $5 gifts, psychological shift to market framing, and restoration via removing gifts or highlighting collective impact.',
    [
      'The closing sentence identifies highlighting collective impact as a successful remedy, not something to avoid.',
      'The finding proves the opposite: promotional trinkets actually dampened intrinsic civic generosity.',
      'Field trials are presented neutrally as the empirical source of the psychological insight.',
    ]
  ),
  it(3, 'V3.1', 'GRE3', 'challenging', 'analyze',
    'Passage: Early planetary geologists assumed Mercury\'s shrunken radius resulted from a single rapid cooling pulse shortly after planetary formation. High-resolution lobate-scarp mapping by orbital spacecraft later uncovered crisp, uncratered thrust faults cutting across comparatively young impact basins. Because heavily cratered surfaces are ancient whereas fresh faults overlying young craters indicate ongoing contraction, geologists now infer Mercury\'s core continued cooling and contracting over billions of years. What is the primary purpose of the passage?',
    'To show how spacecraft fault-mapping overturned a rapid-cooling model of Mercury in favor of prolonged contraction',
    [
      'To explain why orbital spacecraft cannot photograph impact basins on planets close to the Sun',
      'To argue that Mercury\'s surface contains fewer ancient craters than Earth\'s ocean floors',
      'To compare Mercury\'s core iron content with the atmospheric composition of outer gas giants',
    ],
    'The passage contrasts an earlier single-pulse assumption with orbital scarp-mapping evidence showing young thrust faults, supporting a revised timeline of multi-billion-year contraction.',
    [
      'High-resolution orbital mapping directly succeeded in imaging both basins and fresh thrust faults.',
      'No comparison with Earth\'s ocean floors appears anywhere in the passage.',
      'Outer gas giants and atmospheric chemistry are never mentioned in the text.',
    ]
  ),

  // V3.2 Explicit Details, Evidence, and Sentence Function (+5)
  it(3, 'V3.2', 'GRE3', 'foundational', 'analyze',
    'Passage: Freshwater mussels filter up to forty liters of river water per day, removing suspended algae and stabilizing gravel beds with their buried shells. Because their larvae must briefly attach to the gills of specific host fish species before settling onto riverbeds, constructing impassable low-head dams can decimate upstream mussel colonies even when water chemistry stays spotless. According to the passage, why can a dam harm upstream mussels despite clean water?',
    'It blocks host fish needed for the mussels\' larval attachment stage from reaching upstream habitats',
    [
      'It eliminates all suspended algae needed for adult mussels to survive in gravel beds',
      'It chemically dissolves the shells of buried adult mussels within forty-eight hours',
      'It forces adult mussels to migrate into saltwater estuaries to complete reproduction',
    ],
    'The second sentence explicitly links impassable dams to mussel decline through the larvae\'s biological dependence on attaching to specific host fish gills, even when water chemistry stays spotless.',
    [
      'The passage states mussels filter algae, never claiming dams eliminate algae to starve adults.',
      'The passage explicitly stipulates water chemistry remains spotless, ruling out chemical shell dissolution.',
      'Freshwater mussels rely on river host fish rather than migrating to saltwater estuaries.',
    ]
  ),
  it(3, 'V3.2', 'GRE3', 'moderate', 'analyze',
    'Passage: In seventeenth-century Delft, guild regulations required master ceramicists to register distinct workshop marks on the underside of tin-glazed earthenware. While collectors today treat those marks primarily as badges of artistic prestige, economic historians note they originally functioned as quality-liability stamps: inspectors could trace cracked glazes back to a specific kiln and levy fines. What role does the second sentence play?',
    'It contrasts a modern collector perception of guild marks with their original regulatory accountability function',
    [
      'It denies that seventeenth-century Delft ceramicists ever stamped the undersides of earthenware',
      'It explains the chemical temperature required to fuse tin glaze onto clay vessels',
      'It argues that modern museum collectors pay lower prices for unmarked earthenware',
    ],
    'The second sentence uses "While ... originally functioned" to contrast contemporary prestige perceptions with the historical quality-control enforcement mechanism of tracing defective glazes.',
    [
      'Both sentences explicitly confirm guild masters registered workshop marks on earthenware undersides.',
      'No kiln temperatures or glaze chemistry details appear anywhere in the two sentences.',
      'Collector auction pricing for unmarked pieces is never discussed in the passage.',
    ]
  ),
  it(3, 'V3.2', 'GRE3', 'moderate', 'analyze',
    'Passage: Paleobotanists reconstructing ancient Arctic climates rely heavily on fossilized leaf margins: smooth-edged leaves dominate warm tropical forests, whereas toothed margins prevail in cooler temperate regions. Yet wetlands complicate this thermometer, because modern marsh shrubs frequently grow toothed leaves even in mild latitudes. Analysts therefore separate fossil swamp beds from dry upland strata before estimating ancient temperatures. Why do paleobotanists separate fossil swamp beds from upland strata?',
    'Because wetland plants often develop toothed leaves even in mild climates, which could skew temperature estimates',
    [
      'Because dry upland soils never preserve fossilized leaves over geological timescales',
      'Because tropical wetland trees produce exclusively smooth-edged leaves regardless of moisture',
      'Because fossilized marsh roots destroy surrounding rock strata during excavation',
    ],
    'The second and third sentences directly connect the methodological step to the confounding wetland bias: marsh shrubs grow toothed leaves even in mild latitudes, which would falsely indicate colder temperatures.',
    [
      'Analysts explicitly study upland strata for temperature estimates, confirming they preserve fossil leaves.',
      'The passage states the opposite—wetland shrubs frequently grow toothed leaves even in mild climates.',
      'The issue is ecological confounding in leaf-margin shape, not physical rock destruction during digging.',
    ]
  ),
  it(3, 'V3.2', 'GRE3', 'challenging', 'analyze',
    'Passage: When municipal planners converted a four-lane arterial street in Minneapolis into a two-lane road with a center turn lane and protected bike lanes, commuters feared severe rush-hour gridlock. Traffic counters recorded a 42 percent drop in rear-end collisions and virtually unchanged peak travel times, largely because left-turning vehicles no longer stalled straight-through lanes. Which specific mechanism in the passage explains why peak travel times stayed stable?',
    'Moving left-turning cars into a dedicated center lane stopped them from blocking straight-through traffic',
    [
      'Banning all commuter automobiles from entering the Minneapolis corridor during rush hours',
      'Raising the posted arterial speed limit by twenty miles per hour along the remaining lanes',
      'Diverting all bicyclists onto elevated pedestrian bridges far above the roadway surface',
    ],
    'The final clause explicitly attributes stable peak travel times to the dedicated center turn lane preventing left-turning vehicles from stalling straight-through lanes.',
    [
      'Cars continued using the two-lane arterial corridor with stable travel times rather than being banned.',
      'No speed-limit increase is mentioned anywhere in the passage.',
      'Protected bike lanes were installed directly on the street rather than on elevated bridges.',
    ]
  ),
  it(3, 'V3.2', 'GRE3', 'challenging', 'analyze',
    'Passage: Economists studying remote-work productivity frequently cite call-center trials showing a 13 percent gain in calls handled per shift. Organizational sociologists warn, however, that call-center scripts require minimal cross-team coordination; in software and research divisions where junior staff learn through impromptu desk-side troubleshooting, fully remote schedules slowed onboarding by nearly a third. What is the function of mentioning call-center scripts?',
    'To identify a structural difference that limits how broadly call-center productivity gains generalize',
    [
      'To prove that remote call-center agents actually handled 13 percent fewer calls per shift',
      'To argue that software engineers should adopt standardized call-center customer scripts',
      'To show that organizational sociologists endorse eliminating all in-person mentorship',
    ],
    'Noting that call-center scripts require minimal cross-team coordination establishes a boundary condition explaining why those gains do not automatically transfer to collaborative research or software teams.',
    [
      'The passage accepts the 13 percent call-center gain as an empirical premise rather than disputing it.',
      'Software work is contrasted with scripted call-center tasks rather than advised to imitate them.',
      'Sociologists highlight the value of impromptu desk-side onboarding rather than eliminating mentorship.',
    ]
  ),

  // V3.3 Logical Inference, Author Tone, and Application (+4)
  it(3, 'V3.3', 'GRE3', 'moderate', 'evaluate',
    'Passage: Deep-ocean polymetallic nodules grow at roughly two to ten millimeters per million years, forming hard substrates on otherwise muddy abyssal plains. Surveys of proposed mining tracts reveal sponge and coral communities anchored exclusively to these nodules. Even if sediment plumes settle quickly after harvesting, biologists note the hard surfaces themselves cannot regenerate on human timescales. Which inference is most strongly supported?',
    'Harvesting nodules would likely prevent nodule-dependent sponges and corals from recolonizing for millennia',
    [
      'Abyssal sponges and corals can readily reattach to soft seafloor mud immediately after sediment plumes settle',
      'Polymetallic abyssal nodules naturally regrow to full harvesting diameter within fifty years of seafloor mining',
      'Deep-ocean nodule harvesting eliminates seafloor sediment plumes completely across muddy abyssal plains',
    ],
    'If sponges and corals anchor exclusively to nodules that grow only millimeters per million years, harvesting removes their essential substrate for geological—not human—timescales even after silt settles.',
    [
      'The passage explicitly states those sponge and coral communities anchor exclusively to hard nodules, not mud.',
      'Growth rates of 2–10 millimeters per million years directly contradict 50-year regeneration.',
      'The passage says "Even if sediment plumes settle quickly," indicating plumes occur rather than disappearing.',
    ]
  ),
  it(3, 'V3.3', 'GRE3', 'moderate', 'evaluate',
    'Passage: Literary critic Rosa Delgado praises translation anthologies that pair two competing English versions of the same classical poem side by side. While purists sometimes fret that dual translations dilute a poem\'s singular voice, Delgado maintains that witnessing divergent lexical choices reminds readers that every translation is an interpretive lens rather than an invisible glass pane. Which attitude best describes Delgado\'s view of side-by-side translations?',
    'Appreciative of their ability to make interpretive trade-offs visible to readers',
    [
      'Hostile toward any translator who departs from literal word-for-word glosses',
      'Convinced that classical poems should never be translated into modern English',
      'Indifferent to whether readers recognize translation as an interpretive act',
    ],
    'Delgado "praises" dual anthologies specifically because comparing divergent word choices illuminates the translator\'s interpretive role, reflecting warm analytical appreciation.',
    [
      'Delgado welcomes seeing divergent lexical choices rather than demanding rigid word-for-word glosses.',
      'She actively champions English translation anthologies rather than opposing translation.',
      'Her entire point centers on helping readers recognize translation as an interpretive lens.',
    ]
  ),
  it(3, 'V3.3', 'GRE3', 'challenging', 'evaluate',
    'Passage: Epidemiologists comparing hospital hand-hygiene compliance found that placing alcohol-gel dispensers directly along the sightline of patient bedrails raised clinician use by 28 percent, whereas posting reminder posters in break rooms yielded a 2 percent shift. Which scenario best exemplifies the same underlying behavioral principle?',
    'Placing recycling bins beside every classroom exit rather than emailing semester-start recycling reminders',
    [
      'Requiring students to memorize municipal landfill ordinances before enrolling in biology',
      'Increasing fines on city haulers without changing how residents sort household waste',
      'Publishing a quarterly brochure praising national recycling rates in neighboring states',
    ],
    'The passage shows point-of-action environmental placement dramatically outperforms distant informational reminders; placing recycling bins directly at exits applies the exact same choice-architecture principle.',
    [
      'Memorizing ordinances relies on abstract information away from the disposal point, like break-room posters.',
      'Fining haulers uses upstream penalties rather than lowering point-of-action friction for residents.',
      'A quarterly brochure is a distant informational prompt rather than a point-of-action environmental cue.',
    ]
  ),
  it(3, 'V3.3', 'GRE3', 'challenging', 'evaluate',
    'Passage: In archival astronomy, glass photographic plates exposed between 1890 and 1950 are routinely dismissed as superseded by modern charge-coupled device (CCD) sensors. Yet because CCD arrays have operated for only a few decades, astronomers searching for century-scale brightness drifts in distant stars depend on digitizing those brittle emulsions—provided plate shrinkage and chemical fogging are carefully calibrated. What can be inferred about modern CCD sensors from the passage?',
    'Their superior modern sensitivity cannot substitute for a century-long historical baseline of observations',
    [
      'They suffer from worse chemical fogging and physical glass shrinkage than 1890 plates',
      'They are incapable of measuring brightness changes in stars over a five-year interval',
      'Astronomers plan to replace all digital CCD telescopes with glass emulsion plates',
    ],
    'Because CCDs have operated for only a few decades, they simply lack 100-year historical coverage, forcing century-scale brightness studies to rely on calibrated glass plates.',
    [
      'Shrinkage and chemical fogging are explicitly attributed to the historical glass photographic emulsions.',
      'CCDs have operated for decades, so five-year intervals lie comfortably inside their operational span.',
      'Astronomers digitize legacy plates to extend historical time depth, not to abandon modern CCDs.',
    ]
  ),

  // V3.4 Argument Assumptions, Strengthen, Weaken, and Paradox (+4)
  it(3, 'V3.4', 'GRE3', 'moderate', 'evaluate',
    'Argument: A regional ferry operator notes that after installing free onboard Wi-Fi on its morning commuter boats, quarterly ridership rose 14 percent. Management concludes that onboard Wi-Fi attracted substantial numbers of new car commuters onto the ferries. Which finding would most seriously WEAKEN management\'s conclusion?',
    'A parallel highway bridge underwent major lane closures for structural repairs during the exact same quarter',
    [
      'Several ferry passengers used the onboard Wi-Fi to read morning newspapers rather than work email',
      'The ferry operator repainted its ticketing kiosks blue two years prior to installing Wi-Fi',
      'Weekend tourist ferries that lacked Wi-Fi retained identical schedules throughout the year',
    ],
    'Simultaneous lane closures on the parallel commuter bridge introduce a compelling alternative cause for car drivers switching to ferries, directly undermining management\'s causal attribution to Wi-Fi.',
    [
      'How passengers used the Wi-Fi once aboard does not undercut whether Wi-Fi attracted them to the ferry.',
      'Repainting kiosks two years earlier cannot account for a sudden quarterly ridership spike this quarter.',
      'Unchanged weekend tourist schedules do not challenge why weekday morning commuters rode more often.',
    ]
  ),
  it(3, 'V3.4', 'GRE3', 'moderate', 'evaluate',
    'Argument: City archivists propose digitizing all fragile nineteenth-century city directories so researchers can search names online without handling crumbling paper. Critics counter that digitization costs $180,000, whereas keeping the volumes in climate-controlled vaults costs almost nothing annually. Which consideration most strongly STRENGTHENS the archivists\' proposal?',
    'Ongoing physical handling is accelerating binding damage that will soon cost over $250,000 to conserve',
    [
      'Several nineteenth-century municipal directories list neighborhood businesses that closed before 1910',
      'The city public library recently purchased three additional microfilm readers for its basement archive',
      'Climate-controlled municipal archive vaults maintain a steady relative humidity level of forty percent',
    ],
    'Demonstrating that continued physical handling will soon trigger over $250,000 in conservation repairs refutes the critics\' cost objection and shows digitization saves both money and fragile heritage.',
    [
      'Historic businesses closing before 1910 is expected for nineteenth-century directories and adds no budget leverage.',
      'Buying microfilm readers for a basement neither reduces directory handling nor justifies a $180,000 scan.',
      'Noting vault humidity supports storage stability rather than strengthening the case for paying to digitize.',
    ]
  ),
  it(3, 'V3.4', 'GRE3', 'challenging', 'evaluate',
    'Paradox: After a metropolitan hospital upgraded its emergency-room triage software to flag sepsis cases 40 minutes faster, the hospital\'s recorded monthly count of sepsis admissions increased by 18 percent—even though community infection rates remained completely flat. Which statement best resolves this paradox?',
    'Faster flagging caught genuine early sepsis cases that were previously logged under generic fever codes',
    [
      'Emergency patients from nearby suburbs stopped visiting the hospital once the upgraded triage software launched',
      'The newly upgraded emergency triage software frequently crashed during busy overnight shifts on weekends',
      'Hospital intake nurses significantly reduced how often they measured patient temperatures during triage visits',
    ],
    'Higher recorded sepsis counts alongside flat true community infection rates are cleanly explained by improved detection reclassifying previously missed or generically coded sepsis cases accurately.',
    [
      'Fewer emergency-room patients would reduce recorded admissions rather than raising them by 18 percent.',
      'Software crashes would hinder sepsis flagging rather than increasing detected sepsis admissions.',
      'Checking temperatures less often would miss fever clues instead of raising sepsis diagnoses.',
    ]
  ),
  it(3, 'V3.4', 'GRE3', 'challenging', 'evaluate',
    'Argument: Nutritionist A argues that because towns with higher per-capita olive-oil consumption exhibit lower rates of heart disease, switching households from butter to olive oil will cut heart-disease incidence in northern industrial towns by half. Which unstated assumption is REQUIRED for Nutritionist A\'s argument to hold?',
    'Other lifestyle factors correlated with olive-oil intake do not explain the entire heart-disease gap',
    [
      'Mediterranean olive groves can be cultivated commercially inside northern industrial towns year-round',
      'No household in any northern industrial town currently purchases olive oil at neighborhood grocery stores',
      'Household butter consumption increases average life expectancy only inside tropical coastal communities',
    ],
    'Inferring a 50% causal benefit solely from observational town-level correlation requires assuming that confounding lifestyle factors (produce intake, walking, healthcare) do not explain away the entire observed gap.',
    [
      'Households can buy imported olive oil without cultivating olive groves locally in northern climates.',
      'A population-level switch can lower disease rates even if some residents already use olive oil.',
      'Nothing in the argument claims butter increases longevity in tropical regions.',
    ]
  ),
];

module.exports = { GRE_ITEMS_VERBAL_WAVE2 };
