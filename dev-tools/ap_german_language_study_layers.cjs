#!/usr/bin/env node
'use strict';

// Study layers for the AP German Language & Culture Native Learning Library (6 Units, 36 topics 1.1-6.6):
// 6 quickReference cards, 30 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unscored official-format FRQ workshops (Email Reply, Argumentative Essay, Conversation, Cultural Comparison),
// 24 unique flashcards (all back >= 80c), 6 memoryAids, 24 topicDiagnosticRoutes,
// 10 studySessionPlans, 6 spacedReviewPlans, 6 unitReviewRoutes, 3 reviewLadders, 3 45-MCQ practiceForms.

const { GERMAN_UNITS, unitReferences } = require('./ap_german_language_blueprint.cjs');

function chId(unitNum) {
  return `ap-de-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return GERMAN_UNITS[unitNum - 1].id;
}

function buildGermanStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (6 — 1 per Cultural Theme)
  const quickReference = [
    {
      id: 'ap-de-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: DACH Families, Vereinskultur & Formal Register',
      formulas: [
        'Formal Email Greeting & Closing: «Sehr geehrte Frau / Sehr geehrter Herr [Nachname], ... Mit freundlichen Grüßen, [Vor- und Nachname]».',
        'Polite Konjunktiv II Requests: «Könnten Sie mir bitte mitteilen, ob...?» | «Ich wäre Ihnen sehr dankbar, wenn...».',
        'Top False Friends (Falsche Freunde): aktuell = current | bekommen = receive | eventuell = possibly | Gymnasium = college-prep high school | fast = almost.',
        'Key DACH Institutions: Mehrgenerationenhaus, Wohnen für Hilfe, Sportverein (e.V.), Ehrenamt, FSJ/FÖJ, Elternzeit + Partnermonate.',
      ],
      decisionRules: [
        'Keep capitalized Sie / Ihr / Ihnen 100% consistent throughout FRQ 1 (Email Reply) — never slip into du.',
        'Distinguish community Sportvereine (volunteer-run clubs for all ages) from U.S. school varsity teams in Cultural Comparisons.',
        'Check context carefully whenever «bekommen», «aktuell», «eventuell», or «Chef» (boss, not cook) appears in interpretive reading.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-de-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: Pluricentric German, Memory & Komposita Decoding',
      formulas: [
        'Compound Noun Rule (Komposita): Read right-to-left — the FINAL noun (Grundwort) ALWAYS determines grammatical gender and core meaning.',
        'Pluricentric DACH Lexicon: Brötchen (DE) = Semmel (AT) = Brötli (CH) | Fahrrad (DE) = Velo (CH) | Januar (DE) = Jänner (AT) | Abitur (DE) = Matura (AT/CH).',
        'Pseudo-Anglicisms (Scheinanglizismen): Handy = cell phone | Beamer = projector | Oldtimer = vintage car | Public Viewing = outdoor public broadcast.',
        'Modal Particles: mal (friendly softener), doch (reassurance/contrast), halt/eben (resigned acceptance), ja (shared knowledge).',
      ],
      decisionRules: [
        'Recognize Swiss ss (Strasse, gross) and Austrian/Swiss vocabulary as legitimate national standards, never errors.',
        'Anchor historical-identity readings in Erinnerungskultur (Stolpersteine), 1990 Reunification (3. Oktober), and Gastarbeiter-to-plural-Einwanderungsland shifts.',
        'Decode unfamiliar long compounds piece by piece from the right end rather than guessing wildly.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-de-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Bauhaus, Kulturförderung & Konjunktiv I Critique',
      formulas: [
        'Journalistic Konjunktiv I (Indirekte Rede): «Die Autorin betont, das Werk sei / habe / zeige...» = neutral reported speech.',
        'Evaluative Concession Frame: «Zwar überzeugt die Inszenierung visuell, dennoch / allerdings bleibt das Ende blass.»',
        'Key Cultural Institutions: Bauhaus (Weimar/Dessau — Form folgt Funktion), Denkmalschutz, Buchpreisbindung, Stadttheater, Berlinale, Wiener Kaffeehauskultur.',
        'Aesthetic Tone Signals: lobend (praising), differenziert/nuanciert (balanced), ironisch (ironic), skeptisch (skeptical).',
      ],
      decisionRules: [
        'Never confuse neutral journalistic Konjunktiv I («sei») with disbelief or hypothetical Konjunktiv II («wäre»).',
        'When a review uses «Zwar..., aber/dennoch...», identify the tone as balanced/nuanced rather than one-sided.',
        'Connect Buchpreisbindung and Stadttheater funding to the DACH perspective that arts are public Kulturgut, not pure commodities.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-de-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Datenschutz, KI Ethics & Chart Prepositions',
      formulas: [
        'Statistical Preposition Rule: «steigen/sinken AUF X %» = ends AT X% | «steigen/sinken UM Y Prozentpunkte» = changes BY Y points.',
        'High-Frequency Logical Connectors: hingegen / im Gegensatz dazu (contrast) | infolgedessen / daher (consequence) | aufgrund + Genitiv (due to) | trotzdem (nevertheless).',
        'DACH Tech Pillars: Datenschutz (DSGVO / historical surveillance memory), Digitalpakt Schule, ePA, Videosprechstunde, Industrie 4.0 + Weiterbildung.',
        'Mobility & Energy Anchors: Energiewende, Verkehrswende, Deutschlandticket (ÖPNV), Swiss SBB rail, cycling cities (Münster, Freiburg).',
      ],
      decisionRules: [
        'Double-check exact starting vs. ending chart values whenever «um» and «auf» appear together in quantitative items.',
        'Connect German caution about digital tracking directly to constitutional informationelle Selbstbestimmung and twentieth-century history.',
        'In tech-ethics essays, balance efficiency benefits against Datenschutz, human oversight, and worker Weiterbildung.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-de-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Duale Ausbildung, Lebensqualität & V2 Persuasive Syntax',
      formulas: [
        'Verb-Komma-Verb Inversion: «Obwohl die Mieten steigen, bleibt die Stadt attraktiv.» (Subordinate verb at end -> main verb right after comma).',
        'Instrumental «indem»: «Gemeinden fördern Lebensqualität, indem sie Grünflächen schaffen.» (by creating...).',
        'Objective Process Passive: «werden» + Partizip II («Neue Radwege werden ausgebaut»; «In Quelle 1 wird betont, dass...»).',
        'DACH Quality-of-Life Anchors: Duale Ausbildung, Studiengebührenfreiheit + BAföG, Wiener Gemeindebau, Brotkultur, Feierabend, Sonntagsruhe, Krankenkasse.',
      ],
      decisionRules: [
        'Always verify V2 word order after any fronted subordinate clause or adverbial phrase in FRQ 2.',
        'Avoid stereotyping Duale Ausbildung as second-tier; highlight its paid practical training, low youth unemployment, and Meister pathways.',
        'Distinguish paid sick leave (Lohnfortzahlung) from annual vacation (Urlaub) in German labor-law passages.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-de-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Unit 6 Quick Reference: Klimaschutz, Democracy & 3-Source FRQ 2 Synthesis',
      formulas: [
        'AP German Exam Blueprint: Section I MCQ = 50% (65 Qs) | Section II FRQ = 50% (4 tasks x 12.5%: Email Reply, Argumentative Essay, Conversation, Cultural Comparison).',
        'FRQ 2 Attribution Frames: «Laut Quelle 1...», «Wie die Grafik in Quelle 2 verdeutlicht...», «Während Quelle 3 hervorhebt, dass...».',
        'Key Global-Challenge Concepts: Mülltrennung, Pfandsystem (>95%), Kreislaufwirtschaft, Soziale Marktwirtschaft, Fachkräftemangel, Lieferkettengesetz.',
        'Democratic Anchors: Grundgesetz (Art. 1), Föderalismus (16 Bundesländer), Koalitionsregierung, Schweizer Direkte Demokratie (Volksinitiative), Integrationskurs.',
      ],
      decisionRules: [
        'Integrate ALL THREE sources explicitly in FRQ 2 inside idea-driven paragraphs — never leave out the table or audio.',
        'Separate Fachkräftemangel (skilled-labor shortage) sharply from Arbeitslosigkeit (unemployment).',
        'Pair every broad thesis in FRQ 2 with one respectful counterargument («Einige Kritiker wenden ein, dass...; dennoch...»).',
      ],
      references: unitReferences(6),
    },
  ];

  // 2. Glossary (30 terms — 5 per Cultural Theme)
  const glossarySpecs = [
    [1, 'Mehrgenerationenhaus', 'A publicly supported neighborhood center in Germany where children, families, and seniors share meals, tutoring, advice, and intergenerational community life.'],
    [1, 'Vereinskultur', 'The dense network of over 600,000 registered civic, sports, music, and volunteer associations (e.V.) anchoring everyday community participation across DACH regions.'],
    [1, 'Ehrenamt', 'Unpaid voluntary civic service powering sports coaching, volunteer fire brigades (Freiwillige Feuerwehr), youth mentoring, and neighborhood solidarity.'],
    [1, 'Elternzeit & Partnermonate', 'Job-protected parental leave paired with income-linked Elterngeld bonus months that incentivize both mothers and fathers to share infant caregiving.'],
    [1, 'Falsche Freunde', 'Deceptive German-English lookalikes with divergent meanings, such as aktuell (current), bekommen (receive), eventuell (possibly), and Gymnasium (college-prep high school).'],
    [2, 'Pluricentrische Sprache', 'A language with multiple official national standards—for German: Bundesdeutsch (Germany), Österreichisches Deutsch (Austria), and Schweizer Hochdeutsch (Switzerland).'],
    [2, 'Schweizer Diglossie', 'The everyday Swiss language pattern where residents across all social groups speak regional Schweizerdeutsch (Mundart) orally while writing Standard German (with ss instead of ß).'],
    [2, 'Scheinanglizismus', 'A German word built from English roots whose meaning does not match standard English—such as Handy (mobile phone), Beamer (projector), or Oldtimer (vintage car).'],
    [2, 'Erinnerungskultur', 'Germany\'s active, institutionalized practice of confronting Nazi history and honoring victims publicly through memorials, education, and brass Stolpersteine.'],
    [2, 'Kompositum & Grundwort', 'A German compound noun whose final element (Grundwort) strictly determines both core meaning and grammatical article (der, die, or das).'],
    [3, 'Bauhaus (Form folgt Funktion)', 'The pioneering Weimar/Dessau design school (1919–1933) uniting art, craft, and functional industrial design for bright, accessible everyday architecture and objects.'],
    [3, 'Denkmalschutz', 'Statutory historic-preservation rules safeguarding architectural heritage (Fachwerkhäuser, historic centers, landmarks) while guiding sensitive adaptive reuse.'],
    [3, 'Buchpreisbindung', 'Fixed retail book pricing in Germany and Austria protecting independent neighborhood bookshops and diverse publishing from predatory online discounting.'],
    [3, 'Kulturförderung & Stadttheater', 'Public municipal and state arts funding sustaining permanent local theater ensembles, orchestras, and affordable cultural access beyond capital cities.'],
    [3, 'Konjunktiv I (Indirekte Rede)', 'The German subjunctive mood («sei», «habe», «zeige») used in journalism and academic writing to report another speaker\'s statement neutrally and objectively.'],
    [4, 'Datenschutz (DSGVO)', 'Strong personal-data privacy protections grounded in constitutional «informationelle Selbstbestimmung», EU GDPR law, and German historical memory of surveillance.'],
    [4, 'Elektronische Patientenakte (ePA)', 'Germany\'s opt-out digital patient health record uniting prescriptions, lab reports, and diagnoses across doctors under strict medical-privacy rules.'],
    [4, 'Industrie 4.0 & Weiterbildung', 'Networked smart manufacturing and AI integration paired with continuous worker reskilling so skilled employees oversee automated production responsibly.'],
    [4, 'Deutscher Ethikrat', 'Germany\'s independent multidisciplinary ethics council advising parliament and the public on bioethical, medical, and artificial-intelligence boundaries.'],
    [4, 'Energiewende & Verkehrswende', 'The twin ecological transition replacing fossil fuels with renewables and shifting everyday travel toward electric rail, ÖPNV (Deutschlandticket), and cycling.'],
    [5, 'Duale Ausbildung', 'The acclaimed DACH vocational apprenticeship system combining paid hands-on company training (Betrieb) with theoretical vocational schooling (Berufsschule).'],
    [5, 'Wiener Gemeindebau', 'Vienna\'s century-old municipal social-housing model keeping urban apartments broadly affordable and socio-economically mixed across the Austrian capital.'],
    [5, 'Deutsche Brotkultur', 'UNESCO-recognized artisanal baking heritage encompassing more than 3,000 documented regional rye, sourdough, spelt, and whole-grain breads.'],
    [5, 'Feierabend & Sonntagsruhe', 'Protected cultural and statutory boundaries separating work duties from personal evening restoration and quiet retail-free Sundays in Germany and Austria.'],
    [5, 'Vorgangspassiv & V2-Inversion', 'Objective passive voice («werden» + Partizip II) and Verb-Comma-Verb clause order essential for formal AP German argumentative essays.'],
    [6, 'Mülltrennung & Pfandsystem', 'Household waste sorting paired with refundable bottle deposits (€0.25) achieving >95% beverage-container return and circular material recovery.'],
    [6, 'Soziale Marktwirtschaft', 'Germany\'s foundational economic model uniting competitive free enterprise with social insurance, labor co-determination (Mitbestimmung), and consumer safeguards.'],
    [6, 'Fachkräftemangel', 'Acute shortages of qualified workers across healthcare, education, craft trades, and engineering driven primarily by demographic retirement waves.'],
    [6, 'Lieferkettengesetz', 'Germany\'s Supply Chain Due Diligence Act requiring large companies to audit global suppliers for human-rights compliance and environmental protection.'],
    [6, 'Direkte Demokratie (Volksinitiative)', 'Switzerland\'s civic system empowering voters who collect required signatures to trigger binding national referendums and constitutional ballot proposals.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-de-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-de-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Mastering Sie vs. du Consistency & Defeating German-English False Friends',
      targetMisconception: 'Mixing formal Sie with informal du in Email Replies or misreading «aktuell», «bekommen», «eventuell», and «Gymnasium» via English cognates.',
      stages: [
        { stage: 1, title: 'Lock Register Before Drafting', instruction: 'Confirm recipient role first: official/director -> capitalized Sie/Ihr/Ihnen + «Sehr geehrte(r)...» + «Mit freundlichen Grüßen».' },
        { stage: 2, title: 'Audit High-Risk False Friends', instruction: 'Re-check every occurrence of aktuell (current), bekommen (receive), eventuell (possibly), Chef (boss), and fast (almost) against surrounding context.' },
        { stage: 3, title: 'Upgrade Requests with Konjunktiv II', instruction: 'Replace blunt imperatives with «Könnten Sie mir bitte mitteilen...» and verify both prompt questions plus follow-up questions are answered.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-de-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Decoding Long Komposita, Scheinanglizismen & Pluricentric DACH Markers',
      targetMisconception: 'Panicking at 20+ letter German compounds, assigning gender from the first root, or assuming Austrian/Swiss terms are spelling errors.',
      stages: [
        { stage: 1, title: 'Slice Compounds Right-to-Left', instruction: 'Isolate the final Grundwort first to lock core meaning and article (der/die/das), then read preceding modifiers step by step.' },
        { stage: 2, title: 'Spot DACH Geographic Clues', instruction: 'Recognize Jänner/Matura/Paradeiser (Austria) and Velo/Mundart/ss-spelling (Switzerland) as cultural location anchors.' },
        { stage: 3, title: 'Check Modal Particles for Speaker Tone', instruction: 'Read mal, doch, ja, and halt as pragmatic attitude signals (warmth, contrast, resignation) rather than literal adverbs.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-de-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Reading Journalistic Konjunktiv I & Balanced Artistic Critiques Accurately',
      targetMisconception: 'Interpreting journalistic Konjunktiv I («sei», «habe») as reporter skepticism or mistaking «Zwar..., dennoch...» reviews for pure praise.',
      stages: [
        { stage: 1, title: 'Identify Reporting Verbs + Konjunktiv I', instruction: 'Pair «betont», «erklärt», or «berichtet» with «sei/habe/zeige» to recognize neutral indirect attribution of an outside source.' },
        { stage: 2, title: 'Split Concession from Main Verdict', instruction: 'In «Zwar A, aber/dennoch B», treat A as the conceded strength/weakness and B as the critic\'s decisive final evaluation.' },
        { stage: 3, title: 'Link Products to Cultural Perspectives', instruction: 'Connect tangible cultural products (Bauhaus, Buchpreisbindung, Stadttheater) to underlying values (accessibility, functional democracy, Kulturgut).' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-de-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Eliminating Quantitative Chart Errors («auf vs. um») & Causal Connector Mix-Ups',
      targetMisconception: 'Confusing «stieg um 15 %» (change) with «stieg auf 15 %» (ending value) or misreading contrastive «hingegen» as causal.',
      stages: [
        { stage: 1, title: 'Calculate Exact Chart Deltas', instruction: 'Label starting value, ending value («auf»), and percentage-point shift («um») explicitly before reading answer choices.' },
        { stage: 2, title: 'Classify Logical Connectors', instruction: 'Sort contrast (hingegen, jedoch, während), cause (aufgrund, da, infolgedessen), and concession (obwohl, trotzdem) cleanly.' },
        { stage: 3, title: 'Check Absolute Distractor Traps', instruction: 'Reject choices claiming "alle", "nie", or "vollständig" when the table shows partial majorities or demographic gradients.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-de-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Fixing Verb-Second (V2) Inversion & Subordinating Clause Order in FRQ 2',
      targetMisconception: 'Applying English Subject-Verb-Object order inside «weil/obwohl» clauses or after fronted dependent clauses.',
      stages: [
        { stage: 1, title: 'Send Subordinate Verbs Strictly to the End', instruction: 'After weil, obwohl, dass, wenn, während, and indem, place the conjugated verb right before the comma or period.' },
        { stage: 2, title: 'Apply the Verb-Komma-Verb Check', instruction: 'Whenever a subordinate clause opens a sentence, verify the main clause starts immediately with its conjugated verb right after the comma.' },
        { stage: 3, title: 'Deploy Objective Passive & Balanced Framing', instruction: 'Use «In Quelle 1 wird betont, dass...» and «Einerseits..., andererseits...» to sustain polished academic register.' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-de-pb-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Structuring 3-Source Synthesis Essays & Balanced 2-Minute Cultural Comparisons',
      targetMisconception: 'Writing three separate source summaries in FRQ 2 or talking 90% about one\'s own city while neglecting specific DACH examples in FRQ 4.',
      stages: [
        { stage: 1, title: 'Build a 3-Source Claim Matrix', instruction: 'Map Source 1 (print), Source 2 (chart), and Source 3 (audio) under two thematic arguments plus one counterargument before writing.' },
        { stage: 2, title: 'Converse Across Sources Per Paragraph', instruction: 'Cite at least two sources inside the same paragraph using comparative transitions («Während Quelle 1..., belegt Quelle 2...»).' },
        { stage: 3, title: 'Split FRQ 4 Evenly (50% DACH / 50% Home)', instruction: 'Name one specific German-speaking community (e.g., Wien, Freiburg, Zürich) and alternate concrete similarities and differences with your own community.' },
      ],
      references: unitReferences(6),
    },
  ];

  // 4. Four Unscored Official-Format AP German FRQ Workshops (100% unique fields!)
  const constructedResponseWorkshops = [
    {
      id: 'ap-de-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'FRQ 1 Workshop: E-Mail-Antwort (Formal Email Reply — 15 Minutes)',
      taskType: 'Interpersonal Writing: Email Reply (FRQ 1)',
      estimatedMinutes: 15,
      unscored: true,
      prompt: 'Sie erhalten eine formelle E-Mail von Frau Dr. Sabina Lindner, der Leiterin eines deutsch-amerikanischen Jugendaustauschprogramms in Freiburg. Sie bedankt sich für Ihre Bewerbung, fragt nach Ihren Erfahrungen mit ehrenamtlichem Engagement (Ehrenamt) oder Vereinsleben in Ihrer Gemeinde und möchte wissen, wie Sie sich den Alltag in einer deutschen Gastfamilie vorstellen. Antworten Sie förmlich, beantworten Sie beide Fragen ausführlich und stellen Sie eine passende Rückfrage zum Programm.',
      taskParts: [
        'Part A (Formal Opening): Greet Frau Dr. Lindner respectfully («Sehr geehrte Frau Dr. Lindner,») and thank her warmly for her message.',
        'Part B (Answer Both Prompt Questions): Explain your concrete volunteering/club experience AND share a thoughtful reflection on daily life in a German host family (e.g., Abendbrot, Mülltrennung, Fahrrad/ÖPNV).',
        'Part C (Request Details & Formal Closing): Ask one specific, relevant follow-up question using polite Konjunktiv II («Könnten Sie mir bitte mitteilen, ob...?») and close with «Mit freundlichen Grüßen».',
      ],
      planningFrame: [
        'Register Lock: Capitalized Sie / Ihr / Ihnen throughout — zero accidental du slips.',
        'Checklist: (1) Greeting -> (2) Thank-you -> (3) Answer Q1 with detail -> (4) Answer Q2 with cultural awareness -> (5) Ask 1–2 polite questions -> (6) Formal closing.',
        'Language Upgrades: Include one Konjunktiv II request, one subordinating clause with Verb-Komma-Verb, and zero false-friend errors.',
      ],
      successCriteria: [
        'Maintains impeccable formal register (Sie/Ihr/Ihnen, appropriate salutation and closing) from start to finish.',
        'Addresses every single question in the incoming email with specific, culturally grounded details rather than one-line answers.',
        'Asks a meaningful, logically connected follow-up question demonstrating genuine interest in the Freiburg exchange.',
      ],
      sampleOutline: [
        '1. Anrede & Dank: «Sehr geehrte Frau Dr. Lindner, vielen Dank für Ihre freundliche Nachricht und die Möglichkeit, mich für das Austauschprogramm in Freiburg vorzustellen.»',
        '2. Frage 1 (Ehrenamt/Verein): Describe specific weekly tutoring or club activity using clean past/present tenses and connectors («weil», «außerdem»).',
        '3. Frage 2 (Gastfamilie): Reflect warmly on participating in shared meals, cycling culture, and family routines in Freiburg.',
        '4. Rückfrage & Schluss: «Könnten Sie mir eventuell mitteilen, wann genau die Gastfamilien zugeteilt werden? Ich freue mich sehr auf Ihre Antwort. Mit freundlichen Grüßen, [Name]».',
      ],
      commonPitfalls: [
        'Forgetting to ask a follow-up question requesting additional information from the sender.',
        'Switching accidentally from formal «Sie» in paragraph 1 to informal «du» in paragraph 2.',
        'Using casual sign-offs like «Tschüss!» or «Liebe Grüße» instead of «Mit freundlichen Grüßen».',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-de-ws-02',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'FRQ 2 Workshop: Argumentativer Aufsatz (3-Source Argumentative Essay — 55 Minutes)',
      taskType: 'Presentational Writing: Argumentative Essay (FRQ 2)',
      estimatedMinutes: 55,
      unscored: true,
      prompt: 'Verfassen Sie einen strukturierten, sachlichen Aufsatz zu der Frage: «Sollten Städte im deutschsprachigen Raum den öffentlichen Nahverkehr (ÖPNV) vollständig kostenlos anbieten?» Synthetisieren Sie dabei drei fiktive Übungsquellen — Quelle 1 (Zeitungsartikel über Klimaschutz und soziale Teilhabe), Quelle 2 (Tabelle zu Finanzierungskosten und Fahrgastzuwachs in drei Städten) und Quelle 3 (Radiobeitrag einer Verkehrsplanerin über Taktfrequenz und Qualität statt Nulltarif).',
      taskParts: [
        'Part A (Introduction & Nuanced Thesis): Frame the urban-mobility debate briefly and state a clear, defensible position answering the prompt directly.',
        'Part B (Two Idea-Driven Synthesis Body Paragraphs): Integrate ALL THREE sources explicitly («Laut Quelle 1...», «Wie Quelle 2 belegt...», «In Quelle 3 wird hervorgehoben...») in analytical dialogue.',
        'Part C (Counterargument, Rebuttal & Conclusion): Concede a legitimate opposing concern («Zwar..., dennoch...»), refute or qualify it with source evidence, and close crisply.',
      ],
      planningFrame: [
        'Minutes 0–12 (Source Matrix): Extract thesis/data from Source 1 (print), Source 2 (chart), and Source 3 (audio); draft 1-sentence nuanced thesis.',
        'Minutes 12–47 (Drafting): Intro (thesis) -> Body 1 (social & climate benefits: Q1 + Q2) -> Body 2 (service quality & funding trade-offs: Q2 + Q3) -> Counterargument & Conclusion.',
        'Minutes 47–55 (Grammar Audit): Check Verb-Komma-Verb order, noun capitalization, adjective endings, Konjunktiv I attributions, and all 3 sources cited.',
      ],
      successCriteria: [
        'Cites and synthesizes all three sources accurately inside idea-driven paragraphs rather than writing three separate source summaries.',
        'Advances a clear, nuanced stance supported by comparative connectors («während», «hingegen», «infolgedessen», «obwohl»).',
        'Demonstrates formal academic German with accurate verb placement, passive constructions, and noun capitalization.',
      ],
      sampleOutline: [
        '1. Einleitung & These: Introduce the Verkehrswende debate; argue that strongly subsidized passes (like the Deutschlandticket) paired with higher frequency outperform pure zero-fare cuts to service quality.',
        '2. Hauptteil 1 (Klimaschutz & Teilhabe): Synthesize Source 1 (lower emissions, social access) with Source 2 (ridership surge figures).',
        '3. Hauptteil 2 (Finanzierung & Taktfrequenz): Weave Source 2\'s municipal budget costs together with Source 3\'s warning that reliability matters more than €0 tickets.',
        '4. Gegenargument & Schluss: Acknowledge zero-fare simplicity («Zwar spart ein Nulltarif Kontrollkosten, dennoch...») and synthesize a forward-looking policy conclusion.',
      ],
      commonPitfalls: [
        'Omitting one of the three sources (especially the quantitative table in Source 2) or misquoting its exact numbers.',
        'Summarizing Source 1, Source 2, and Source 3 sequentially without linking them to your own thesis.',
        'Forgetting to capitalize German nouns or slipping into English SVO word order after «weil/obwohl».',
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-de-ws-03',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'FRQ 3 Workshop: Gespräch (Simulated Informal Conversation — 5 Turns x 20 Seconds)',
      taskType: 'Interpersonal Speaking: Conversation (FRQ 3)',
      estimatedMinutes: 15,
      unscored: true,
      prompt: 'Üben Sie ein simuliertes Telefongespräch auf du-Basis mit Ihrer österreichischen Austauschpartnerin Hannah aus Salzburg über die Planung eines gemeinsamen Wochenendes (Wahl zwischen einer Bergwanderung, einem Besuch im Kaffeehaus/Museum und dem Abendessen). Reagieren Sie in fünf 20-Sekunden-Zügen natürlich, lebendig und direkt auf jeden Gesprächsschritt.',
      taskParts: [
        'Turn 1 (Warm Greeting & Reaction): Greet Hannah enthusiastically («Hallo Hannah! Wie schön, von dir zu hören!») and react directly to her weekend invitation.',
        'Turns 2–3 (Compare Preferences & Negotiate): Express clear preferences using natural spoken connectors («Eigentlich...», «Auf der einen Seite...») and compromise gracefully when she suggests an alternative.',
        'Turns 4–5 (Ask Logistics Question & Friendly Farewell): Confirm practical details (meeting time, weather gear, transit) and close warmly («Ich freue mich schon riesig! Bis Samstag, tschüss!»).',
      ],
      planningFrame: [
        'Register Check: Warm, authentic informal «du» with natural modal particles («mal», «doch», «ja», «eigentlich»).',
        '20-Second Rhythm: 1 quick natural reaction (3s) + 2 developed detail sentences (13s) + 1 bridge question back to Hannah (4s).',
        'Recovery Strategy: If surprised by a twist (e.g., rain forecast), pivot smoothly («Kein Problem! Wenn es regnet, könnten wir doch...»).',
      ],
      successCriteria: [
        'Responds directly to all five conversational prompts within 20 seconds per turn without awkward long silences.',
        'Maintains natural informal register («du») and conversational idioms («Klingt super!», «Lust auf...?», «Abgemacht!»).',
        'Fulfills every specific communicative instruction on the outline (react, decline politely, propose alternative, ask question, wrap up).',
      ],
      sampleOutline: [
        'Zug 1: «Hi Hannah! Super, dass du anrufst — ich freue mich schon total auf unser Wochenende in Salzburg!»',
        'Zug 2: «Eine Wanderung klingt großartig, weil ich die Alpen liebe; allerdings habe ich gehört, dass es am Sonntag regnen soll.»',
        'Zug 3: «Das ist eine tolle Idee! Dann wandern wir am Samstag bei gutem Wetter und gehen am Sonntag gemütlich ins Museum und danach ins Kaffeehaus.»',
        'Zug 4: «Soll ich feste Wanderschuhe und eine Regenjacke mitbringen? Und wann fährt die S-Bahn ab?»',
        'Zug 5: «Perfekt, abgemacht! Danke fürs Planen — wir sehen uns am Samstag um neun am Hauptbahnhof. Bis dann, tschüss!»',
      ],
      commonPitfalls: [
        'Using overly stiff formal «Sie» with a peer friend or host sibling.',
        'Giving tiny two-word replies («Ja, gut.») leaving 15 seconds of dead air instead of elaborating naturally.',
        'Ignoring a specific conversational twist (like a scheduling conflict or weather change) embedded in the prompt.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-de-ws-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'FRQ 4 Workshop: Kultureller Vergleich (2-Minute Cultural Comparison)',
      taskType: 'Presentational Speaking: Cultural Comparison (FRQ 4)',
      estimatedMinutes: 15,
      unscored: true,
      prompt: 'Bereiten Sie eine zweiminütige mündliche Präsentation (4 Minuten Vorbereitungszeit + 2 Minuten Sprechzeit) zu folgender Frage vor: «Welche Rolle spielen öffentliche Kulturangebote (wie Museen, Stadttheater, Musikfeste oder Bibliotheken) im Alltag der Menschen in einer deutschsprachigen Gemeinschaft im Vergleich zu Ihrer eigenen Gemeinschaft?»',
      taskParts: [
        'Part A (0:00–0:20 Opening & Naming Both Communities): State your clear focus and name BOTH one specific German-speaking community (e.g., Wien oder Freiburg) and your own community explicitly.',
        'Part B (0:20–1:40 Balanced Similarities & Differences): Alternate concrete examples (e.g., Stadttheater/Kulturförderung/Wiener Kaffeehauskultur vs. local civic libraries, school arts, and community festivals) explaining underlying cultural perspectives.',
        'Part C (1:40–2:00 Synthesizing Conclusion): Summarize what both communities value in common despite different funding structures and end cleanly before the 2-minute beep.',
      ],
      planningFrame: [
        '4-Minute Prep T-Chart: Left = Specific DACH community (2 concrete practices + 1 cultural perspective) | Right = Own community (2 concrete practices + 1 comparison).',
        'Comparison Transitions: «Ähnlich wie in...», «Im Gegensatz dazu...», «Während in Wien..., legt man bei uns mehr Wert auf...».',
        'Time Split: 20s Intro -> 40s Similarity -> 40s Contrast + Perspective -> 20s Conclusion (strict 50/50 balance!).',
      ],
      successCriteria: [
        'Compares a specific, accurately described German-speaking community and the speaker\'s own community evenly (not a one-sided monologue).',
        'Moves beyond surface facts to explain cultural perspectives (e.g., arts as publicly funded Kulturgut vs. private/philanthropic sponsorship).',
        'Speaks fluidly for the full two minutes using comparative transitions, self-correcting calmly if needed.',
      ],
      sampleOutline: [
        '1. Einstieg (0:00–0:20): «Heute vergleiche ich die Rolle öffentlicher Kulturangebote in Wien, Österreich, mit meiner Heimatstadt.»',
        '2. Gemeinsamkeit (0:20–1:00): Both communities use public libraries, summer outdoor concerts, and museum youth passes to foster social belonging.',
        '3. Unterschied & Perspektive (1:00–1:40): Contrast Vienna\'s publicly funded Stadttheater/Staatsoper standing-room tickets and UNESCO Kaffeehauskultur with school- and donor-funded arts programs at home.',
        '4. Fazit (1:40–2:00): «Zusammenfassend zeigen beide Gemeinschaften, dass Kunst und Kultur den Alltag bereichern — auch wenn die Finanzierungsmodelle unterschiedlich sind.»',
      ],
      commonPitfalls: [
        'Spending 90 seconds describing only one\'s own town and tossing in one vague sentence about "Germany" at the end.',
        'Relying on outdated stereotypes instead of naming real contemporary cultural institutions and practices.',
        'Stopping at 1:10 or getting cut off mid-sentence before stating a clear concluding synthesis.',
      ],
      references: unitReferences(3),
    },
  ];

  // 5. Flashcards (24 — 4 per Cultural Theme, all unique fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, 'Was ist ein «Mehrgenerationenhaus» in Deutschland?', 'Ein öffentlich gefördertes Nachbarschaftszentrum, in dem Kinder, Familien und Senioren gemeinsam essen, lernen, sich helfen und Einsamkeit abbauen.'],
    [1, 'Welche gesellschaftliche Rolle spielt die «Vereinskultur» (e.V.) im deutschsprachigen Raum?', 'Über 600.000 eingetragene Sport-, Musik-, Kultur- und Hilfsvereine organisieren den Jugendsport und fördern ehrenamtliches Engagement (Ehrenamt) über Generationen.'],
    [1, 'Wie fördern «Elternzeit» und «Partnermonate» die Vereinbarkeit von Familie und Beruf?', 'Bezahltes Elterngeld mit zusätzlichen Partnermonaten schafft einen finanziellen Anreiz dafür, dass sowohl Mütter als auch Väter aktiv Kinderbetreuung übernehmen.'],
    [1, 'Welche vier häufigen «Falschen Freunde» (aktuell, bekommen, eventuell, Gymnasium) sollte man im AP German sicher unterscheiden?', '«Aktuell» bedeutet current, «bekommen» heißt to receive, «eventuell» bedeutet possibly und «Gymnasium» bezeichnet die akademische Oberschule vor dem Abitur.'],
    [2, 'Warum gilt Deutsch als «pluricentrische Sprache»?', 'Deutsch besitzt drei anerkannte nationale Standards — Bundesdeutsch (DE), Österreichisches Deutsch (AT) und Schweizer Hochdeutsch (CH) — mit eigenem anerkanntem Wortschatz.'],
    [2, 'Was versteht man unter der sprachlichen «Diglossie» in der deutschsprachigen Schweiz?', 'Im Alltag sprechen alle Gesellschaftsschichten Schweizerdeutsch (Mundart), während Zeitungen, Schulen und formelle Texte auf Schweizer Hochdeutsch (mit ss statt ß) verfasst werden.'],
    [2, 'Was sind «Scheinanglizismen» wie «Handy» oder «Beamer»?', 'Wörter mit englisch klingender Form, die im Deutschen eine eigenständige Bedeutung tragen: «Handy» bezeichnet ein Mobiltelefon und «Beamer» einen Videoprojektor.'],
    [2, 'Wie entschlüsselt man lange deutsche Komposita (z. B. «das Umweltschutzgesetz»)?', 'Man liest von rechts nach links: Das letzte Substantiv (Grundwort: «das Gesetz») bestimmt immer das grammatische Geschlecht und die Grundbedeutung des ganzen Wortes.'],
    [3, 'Welches Prinzip prägte die Bauhaus-Bewegung in Weimar und Dessau?', '«Form folgt Funktion»: Bauhaus verband bildende Kunst, Handwerk und moderne Industrie, um helle, funktionale und bezahlbare Architektur und Alltagsgegenstände zu gestalten.'],
    [3, 'Warum schützt die gesetzliche «Buchpreisbindung» in Deutschland und Österreich die literarische Kultur?', 'Einheitliche Ladenpreise für neue Bücher verhindern ruinöse Online-Rabattkriege, sichern kleine Buchhandlungen vor Ort und ermöglichen Verlagen vielfältige Literaturprogramme.'],
    [3, 'Was zeichnet öffentlich geförderte «Stadttheater» und die «Wiener Kaffeehauskultur» aus?', 'Stadttheater halten Schauspiel und Oper durch öffentliche Kulturförderung bezahlbar, während Wiener Kaffeehäuser als UNESCO-Kulturerbe offene Orte für Gespräch und Lektüre sind.'],
    [3, 'Welche Aufgabe erfüllt der Konjunktiv I («sei», «habe», «zeige») in deutschen Zeitungsartikeln?', 'Konjunktiv I kennzeichnet neutrale indirekte Rede: Journalisten geben Aussagen Dritter sachlich wieder, ohne deren Wahrheitsgehalt persönlich zu bewerten.'],
    [4, 'Warum genießt «Datenschutz» (DSGVO / informationelle Selbstbestimmung) in Deutschland besonders hohen Stellenwert?', 'Historische Erfahrungen mit staatlicher Überwachung in der NS-Zeit und durch die DDR-Stasi haben ein starkes Grundrechtsbewusstsein für den Schutz persönlicher Daten geprägt.'],
    [4, 'Welchen Zweck verfolgen «elektronische Patientenakte» (ePA) und «Videosprechstunden»?', 'Sie koordinieren Befunde zwischen Fachärzten ohne unnötige Doppeluntersuchungen und erleichtern die medizinische Versorgung in ländlichen Regionen mit Landärztemangel.'],
    [4, 'Wie reagieren «Industrie 4.0», Betriebsräte und der «Deutsche Ethikrat» auf künstliche Intelligenz?', 'Sie verknüpfen technische Innovation mit menschlicher Kontrolle, kontinuierlicher beruflicher Weiterbildung und verbindlichen ethischen Leitplanken gegen Diskriminierung.'],
    [4, 'Worin liegt der genaue Unterschied zwischen «stieg AUF 40 %» und «stieg UM 40 %» in einer Statistik?', '«Auf» nennt den erreichten Endwert (am Schluss 40 %), während «um» die Differenz beziehungsweise den Zuwachs gegenüber dem Ausgangswert angibt.'],
    [5, 'Wie funktioniert die «duale Ausbildung» in Deutschland, Österreich und der Schweiz?', 'Auszubildende kombinieren über zwei bis dreieinhalb Jahre bezahlte Praxisarbeit in einem Betrieb mit theoretischem Fachunterricht in der Berufsschule für anerkannte Berufe.'],
    [5, 'Warum gilt der «Wiener Gemeindebau» international als Vorbild für städtische Lebensqualität?', 'Rund sechzig Prozent der Wiener leben in bezahlbaren kommunalen oder geförderten Wohnungen mit hoher sozialer Durchmischung, Grünflächen und dichtem öffentlichem Nahverkehr.'],
    [5, 'Was bedeuten «Feierabend», «Sonntagsruhe» und «Schrebergärten» für den Alltag im DACH-Raum?', 'Sie verkörpern geschützte Grenzen zwischen Erwerbsarbeit und Erholung: ruhige Abende, geschlossene Geschäfte am Sonntag und kleine städtische Kleingärten als grüne Rückzugsorte.'],
    [5, 'Wie lautet die goldene «Verb-Komma-Verb»-Regel bei vorangestellten Nebensätzen?', 'Steht ein Nebensatz mit «weil», «obwohl» oder «wenn» am Satzanfang, endet er mit seinem konjugierten Verb, und direkt nach dem Komma folgt sofort das konjugierte Verb des Hauptsatzes.'],
    [6, 'Wie tragen «Mülltrennung» und das «Pfandsystem» zur Kreislaufwirtschaft bei?', 'Getrennte Haushaltssammlungen (Bio, Papier, Verpackung, Glas) und rückzahlbare Flaschenpfandbeträge sichern über 95 % Rücklauf und hochwertige Wiederverwertung von Rohstoffen.'],
    [6, 'Was kennzeichnet die «Soziale Marktwirtschaft» im Vergleich zu einer reinen Plan- oder Laissez-faire-Wirtschaft?', 'Sie verbindet freien unternehmerischen Wettbewerb mit verlässlicher sozialer Absicherung, Mitbestimmung der Beschäftigten, Mindestlohn und Kartellaufsicht.'],
    [6, 'Worin unterscheiden sich «Fachkräftemangel» und «Arbeitslosigkeit»?', 'Fachkräftemangel beschreibt einen demografisch bedingten Mangel an qualifizierten Bewerbern für offene Stellen, während Arbeitslosigkeit fehlende Beschäftigung für Arbeitssuchende meint.'],
    [6, 'Welche demokratischen Grundprinzipien prägen das deutsche «Grundgesetz» und die Schweizer «Direkte Demokratie»?', 'Das Grundgesetz schützt Menschenwürde und Föderalismus in sechzehn Bundesländern mit Koalitionsregierungen, während Schweizer Bürger per Volksinitiative direkt über Sachfragen abstimmen.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-de-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (6 — 1 per Cultural Theme)
  const memoryAidSpecs = [
    [1, 'SIEZEN + KONJUNKTIV II + FALSCHE FREUNDE (Unit 1)', 'Formal Email = Sie/Ihr/Ihnen + «Könnten Sie bitte...?» + watch aktuell (current), bekommen (receive), eventuell (possibly), Gymnasium (high school).'],
    [2, 'GRUNDWORT RECHTS + DACH-TRIO (Unit 2)', 'Slice long Komposita from right to left for gender & meaning; recognize DE/AT/CH pairs (Brötchen/Semmel/Brötli, Fahrrad/Velo, Abitur/Matura).'],
    [3, 'KONJUNKTIV I = NEUTRAL + ZWAR/DENNOCH = NUANCE (Unit 3)', 'Journalistic «sei/habe/zeige» reports neutrally; «Zwar..., dennoch...» signals a balanced review weighing strengths and limits.'],
    [4, 'AUF = ENDWERT / UM = DIFFERENZ + DATENSCHUTZ (Unit 4)', 'Always separate «auf» (to) from «um» (by) in charts; connect German Datenschutz culture to twentieth-century surveillance memory.'],
    [5, 'VERB-KOMMA-VERB + DUALE AUSBILDUNG (Unit 5)', 'Fronted «obwohl/weil» clause -> Verb, Verb inversion; cite Duale Ausbildung, Gemeindebau, and Feierabend as high-value Unit 5 anchors.'],
    [6, '3 QUELLEN IM DIALOG + 50/50 VERGLEICH (Unit 6)', 'Weave all 3 sources into idea-driven FRQ 2 paragraphs; split FRQ 4 evenly between one named DACH city and your home community.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-de-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this anchor during ${GERMAN_UNITS[unit - 1].shortLabel} interpretive and presentational tasks.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (24 — 1 per section across all 6 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-de-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the DACH cultural matrices, and complete ${matchingItems.length} aligned AP German items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 6 theme sprints + 4 FRQ/exam sprints)
  const studySessionPlans = [
    ...GERMAN_UNITS.map((u, idx) => ({
      id: `ap-de-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} — ${u.shortLabel} Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 4 sections and ${u.targetItems} authentic German interpretive MCQs.`,
      steps: [
        `Read all 4 sections of ${chapters[idx].title} and review the 4-node cultural concept diagram.`,
        'Complete all 4 inline AP German knowledge checks without peeking at rationales.',
        `Drill ${u.targetItems} unit-aligned comprehension, cultural-perspective, and grammar-in-context items.`,
        'Close with the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-de-session-07',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 7: FRQ 1 Sprint — Formal E-Mail-Antwort & Sie/Konjunktiv II Mastery',
      durationMinutes: 45,
      focus: 'Practice 15-minute formal Email Replies answering all prompt questions with polite Konjunktiv II requests and zero false-friend slips.',
      steps: [
        'Complete FRQ 1 Workshop (Freiburg exchange email reply) under a strict 15-minute timer.',
        'Audit Sie/Ihr capitalization, Verb-Komma-Verb order, and formal closing via Playbook 1.',
        'Review flashcards 1-8.',
      ],
      sectionIds: [chapters[0].sections[3].id, chapters[1].sections[3].id],
    },
    {
      id: 'ap-de-session-08',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 8: FRQ 2 Sprint — 3-Source Argumentativer Aufsatz & V2 Syntax',
      durationMinutes: 65,
      focus: 'Build a 3-source synthesis matrix and write a 55-minute formal essay integrating print, table, and audio perspectives.',
      steps: [
        'Complete FRQ 2 Workshop (kostenloser ÖPNV) integrating Sources 1, 2, and 3 into idea-driven paragraphs.',
        'Run a 5-minute grammar audit checking V2 inversion, noun capitalization, and Konjunktiv I attributions using Playbooks 4 and 5.',
        'Review flashcards 13-24.',
      ],
      sectionIds: [chapters[3].sections[3].id, chapters[4].sections[3].id, chapters[5].sections[3].id],
    },
    {
      id: 'ap-de-session-09',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 9: FRQ 3 & 4 Speaking Sprint — Gespräch & 2-Minuten-Kulturvergleich',
      durationMinutes: 50,
      focus: 'Rehearse spontaneous 20-second informal du conversation turns and balanced 50/50 Cultural Comparisons naming concrete DACH practices.',
      steps: [
        'Complete FRQ 3 Workshop (Salzburg weekend planning) recording five timed 20-second turns.',
        'Complete FRQ 4 Workshop (public cultural offerings in Wien vs. home community) using a 4-minute T-chart.',
        'Review Playbook 6 and flashcards 9-12, 17-20.',
      ],
      sectionIds: [chapters[2].sections[2].id, chapters[4].sections[0].id, chapters[4].sections[2].id],
    },
    {
      id: 'ap-de-session-10',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 10: Full 45-MCQ Timed Simulation & DACH Cross-Theme Review',
      durationMinutes: 60,
      focus: 'Simulate cross-theme interpretive reading, chart interpretation, and idiomatic nuance across all 6 Cultural Themes and 36 CED topics.',
      steps: [
        'Complete Practice Form A (45 balanced items across Units 1-6) under timed conditions.',
        'Review any missed items by routing directly to their linked section and playbook.',
        'Complete a final spaced recall pass through all 24 flashcards.',
      ],
      sectionIds: chapters.map((c) => c.sections[0].id),
    },
  ];

  // 9. Spaced Review Plans (6 — 1 per Cultural Theme)
  const spacedReviewPlans = GERMAN_UNITS.map((u, idx) => ({
    id: `ap-de-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-practice ${u.shortLabel} DACH cultural institutions, false friends, and register/syntax rules at expanding intervals.`,
  }));

  // 10. Unit Review Routes (6 — 1 per Cultural Theme)
  const unitReviewRoutes = GERMAN_UNITS.map((u, idx) => ({
    id: `ap-de-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'ap-de-ladder-01',
      title: 'Tier 1: Community, Pluricentric Identity & Register Foundations (Units 1-2)',
      description: 'Lock in DACH family policies, Vereinskultur, pluricentric German, Erinnerungskultur, Komposita decoding, and Sie/du mastery.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
    {
      id: 'ap-de-ladder-02',
      title: 'Tier 2: Aesthetics, Science, Datenschutz & Data Literacy (Units 3-4)',
      description: 'Master Bauhaus/Kulturförderung, Konjunktiv I indirect speech, Datenschutz ethics, Energiewende mobility, and «auf vs. um» charts.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[3].id],
    },
    {
      id: 'ap-de-ladder-03',
      title: 'Tier 3: Quality of Life, Global Challenges & Full FRQ Synthesis (Units 5-6)',
      description: 'Integrate Duale Ausbildung, Gemeindebau, Pfandsystem, Soziale Marktwirtschaft, V2 persuasion, and 3-source synthesis essays.',
      chapterIds: [chId(5), chId(6)],
      workshopIds: [constructedResponseWorkshops[1].id, constructedResponseWorkshops[2].id],
    },
  ];

  // 12. Practice Forms (3 full-length 45-MCQ simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 45 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 5) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-de-form-a',
      title: 'Practice Form A: Balanced 6-Theme AP German 45-MCQ Simulation',
      description: '45 original UTF-8 German items spanning all 6 CED Cultural Themes and 36 topics (1.1-6.6).',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-de-form-b',
      title: 'Practice Form B: DACH Cultural Perspectives, Quantitative Charts & Tone 45-MCQ',
      description: '45 original items emphasizing Germany/Austria/Switzerland cultural practices, «auf vs. um» tables, and Konjunktiv I nuance.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-de-form-c',
      title: 'Practice Form C: Register, Komposita, Syntax & Multi-Source Synthesis 45-MCQ',
      description: '45 original items emphasizing false friends, compound decoding, V2 inversion, formal email register, and editorial synthesis.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(2),
    },
  ];

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildGermanStudyLayers };
