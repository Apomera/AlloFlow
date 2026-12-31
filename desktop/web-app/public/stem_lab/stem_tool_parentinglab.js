// ═══════════════════════════════════════════════════════════════
// stem_tool_parentinglab.js — Science of Parenting Lab
//
// Completes the behavioral set: BehaviorLab teaches the operant
// science, SchoolBehaviorToolkit teaches K-12 school practice,
// LearningLab teaches how learning works — this tool teaches what
// the PARENTING literature actually says, and (the differentiator)
// how to tell its strongest claims from its weakest.
//
// Every content card carries one of four strength-of-evidence
// badges. The badge system IS the product: the tool's job is not
// covering parenting but teaching readers to distinguish the RCT
// core (PCIT / IY / PMT) from correlational findings (styles,
// attachment stability) from lifestyle brands (attachment
// parenting ≠ attachment theory).
//
// House rules (PARENTING_LAB_SPEC.md):
//  - Strengths-based, never diagnostic. A student may open this.
//    Nothing here scores or judges the reader's own family.
//  - Non-clinical: psychoeducation only.
//  - CONTENT REVIEW GATE: modules ship only after Aaron's (SME)
//    markup of the spec. This build: shell + badge system + M1.
//    M2-M9 render as locked previews on purpose.
//
// Registered tool ID: "parentingLab"
// Category: Learning & Behavioral Science (applied chip)
// ═══════════════════════════════════════════════════════════════

window.StemLab = window.StemLab || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); console.log('[StemLab] Registered tool: ' + id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  getRegisteredTools: function() { var self = this; return this._order.map(function(id) { return self._registry[id]; }).filter(Boolean); },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; try { return tool.render(ctx); } catch(e) { console.error('[StemLab] Error rendering ' + id, e); return null; } }
};

if (!(window.StemLab.isRegistered && window.StemLab.isRegistered('parentingLab'))) {

(function() {
  'use strict';
  (function(){if(typeof document==='undefined'||!document.head||document.getElementById('allo-parentinglab-mob200-css'))return;var _m=document.createElement('style');_m.id='allo-parentinglab-mob200-css';_m.textContent="@media screen and (max-width:480px){:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]),:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) :is(main,section,article,div,label,form,fieldset,nav,header,aside,ul,ol,li,[role=\"note\"]){box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere;word-break:break-word}:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) .flex,:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) [style*=\"display: flex\"],:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) [style*=\"display:flex\"]{flex-wrap:wrap}:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) .grid,:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) ul.grid,:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) [style*=\"grid-template-columns\"]{grid-template-columns:minmax(0,1fr)!important}:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) [style*=\"min-width\"]{min-width:0!important}:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) [role=\"note\"]{overflow-x:hidden;white-space:normal}:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) :is(select,input,textarea){box-sizing:border-box;max-width:100%;min-width:0}:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) :is(h1,h2,h3,h4,th,td,p,span,button,a,[role=\"tab\"],summary,details,li){max-width:100%;min-width:0;overflow-wrap:anywhere;word-break:break-word}:is([data-stem-tool-shell=\"parentingLab\"],[data-stem-tool-surface=\"parentingLab\"]) :is(button,a){white-space:normal}}";document.head.appendChild(_m);})();
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-parentinglab-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-parentinglab-a11y-css';
    st.textContent = '[data-stem-tool-shell="parentingLab"] :is(button,input,select,summary){touch-action:manipulation}[data-stem-tool-shell="parentingLab"] :is(button,input,select,summary,[tabindex]):focus-visible{outline:3px solid #0ea5e9;outline-offset:2px}@media (forced-colors:active){[data-stem-tool-shell="parentingLab"] :is(button,input,select,summary,[tabindex]):focus-visible{outline:3px solid Highlight!important;outline-offset:2px}}@media (prefers-reduced-motion:reduce){[data-stem-tool-shell="parentingLab"] *{animation-duration:0.01ms!important;transition-duration:0.01ms!important}}';
    document.head.appendChild(st);
  })();

  // ─────────────────────────────────────────────────────────
  // Evidence badges — the four tiers, used on every card.
  // ─────────────────────────────────────────────────────────
  var BADGES = {
    rct:      { key: 'rct',      label: 'RCT-supported',            short: 'RCT',      color: '#047857', colorDark: '#34d399', bg: 'rgba(5,150,105,0.12)',  border: 'rgba(5,150,105,0.45)',
                meaning: 'Randomized controlled trials, replicated. The strongest tier this literature has.' },
    meta:     { key: 'meta',     label: 'Meta-analytic association', short: 'Assoc.',  color: '#1d4ed8', colorDark: '#60a5fa', bg: 'rgba(37,99,235,0.12)',  border: 'rgba(37,99,235,0.45)',
                meaning: 'Robust correlations across many studies. Causation is genuinely contested — children shape parenting too, and genes travel with both.' },
    cultural: { key: 'cultural', label: 'Culturally moderated',      short: 'Cultural', color: '#92400e', colorDark: '#fbbf24', bg: 'rgba(180,83,9,0.12)',  border: 'rgba(180,83,9,0.45)',
                meaning: 'The direction or size of the effect changes across cultural contexts. A finding from one population is not a law of nature.' },
    popular:  { key: 'popular',  label: 'Popular, not supported',    short: 'Myth-ish', color: '#9f1239', colorDark: '#fb7185', bg: 'rgba(190,18,60,0.12)', border: 'rgba(190,18,60,0.45)',
                meaning: 'Widely believed; the literature says otherwise, or says much less than the claim.' }
  };

  // ─────────────────────────────────────────────────────────
  // EVIDENCE — the claims register. Every card cites into this
  // table so the audit trail survives in code. Sources were
  // drafted by the spec and reviewed per module before shipping
  // (PARENTING_LAB_SPEC.md review protocol).
  // ─────────────────────────────────────────────────────────
  var EVIDENCE = {
    dims: { source: 'Baumrind (1966); Maccoby & Martin (1983)', badge: 'meta',
      note: 'Warmth (responsiveness) and structure (demandingness) as separable dimensions; the familiar styles are one way of cutting them.' },
    stylesOutcomes: { source: 'Meta-analytic tradition on styles and child outcomes', badge: 'meta',
      note: 'Authoritative patterns correlate with better average outcomes. Effect sizes are modest; these are group averages, not verdicts on any family.' },
    childEffects: { source: 'Bell (1968) reinterpretation; twin/adoption designs (behavior genetics)', badge: 'meta',
      note: 'Parenting is partly a RESPONSE to the child, and genetic confounds shrink the causal share of style-outcome correlations.' },
    guan: { source: 'Chao (1994)', badge: 'cultural',
      note: 'The "authoritarian" label mismeasures Chinese-American guan (training/devotion) parenting; outcome patterns differ across cultural contexts.' },
    crossCultural: { source: 'Multi-country parenting research (e.g., Lansford and colleagues)', badge: 'cultural',
      note: 'How a practice lands depends on what it means in context — the same behavior reads as care in one setting and as harshness in another.' },
    // ── M2: attachment ──
    attachTheory: { source: 'Bowlby (1969); Ainsworth et al. (1978)', badge: 'meta',
      note: 'Attachment as an evolved system: the child uses a familiar caregiver as a secure base for exploring and a safe haven under threat.' },
    strangeSituation: { source: 'Ainsworth et al. (1978), the Strange Situation procedure', badge: 'meta',
      note: 'A structured LAB method for classifying reunion behavior. A research instrument — not a home test, and not a verdict on a family.' },
    serveReturn: { source: 'Responsive-caregiving literature; Harvard Center on the Developing Child framing', badge: 'meta',
      note: 'Back-and-forth responsive interaction as the everyday engine of security. Coaching programs built on responsiveness have randomized-trial support.' },
    notDestiny: { source: 'Longitudinal attachment research (van IJzendoorn and colleagues)', badge: 'meta',
      note: 'Classifications are moderately stable and shift with life circumstances. Predictions to later outcomes are probabilistic and modest — a start, not a sentence.' },
    apBrand: { source: 'Definitional: Sears "attachment parenting" vs. the attachment literature', badge: 'popular',
      note: 'Co-sleeping, babywearing, and extended nursing are lifestyle choices — fine if chosen, but not what attachment security is made of.' },
    // ── M3: the RCT core ──
    programs: { source: 'PCIT, Incredible Years, and Parent Management Training trial literatures; Triple P (see dissemination note)', badge: 'rct',
      note: 'Parent-focused programs tested in randomized trials, replicated across teams. Triple P is the most widely disseminated and has drawn publication-bias critiques from independent reviewers — the honest read is "supported, with a wider error bar."' },
    sharedSkills: { source: 'Common components across the program trial literature', badge: 'rct',
      note: 'Child-led attending time, specific labeled praise, planned ignoring of minor misbehavior, clear one-step instructions, calm consistent follow-through.' },
    timeoutEv: { source: 'Component analyses within program trials; AAP guidance', badge: 'rct',
      note: 'A component of many trial-supported programs and AAP-endorsed — while heavily contested in popular parenting culture. "Done right" means brief, boring, age-appropriate, and ending in reconnection.' },
    // ── M4: PRIDE ──
    pride: { source: 'PCIT child-directed interaction (Eyberg tradition)', badge: 'rct',
      note: 'The PRIDE skills are the coached core of PCIT\'s first phase, and close cousins appear across the trial-supported programs.' },
    specialTime: { source: 'Common component across PCIT / Incredible Years / PMT trials', badge: 'rct',
      note: 'A short daily dose of child-led play with the skills on and the "avoids" off. The dose is small on purpose: five minutes a day that actually happen beat an hour that does not.' },
    // ── M5: ABC at home ──
    abcFrame: { source: 'Applied behavior-analytic literature (antecedent-behavior-consequence)', badge: 'meta',
      note: 'A framework with deep applied roots: behavior does a job, and consequences teach. The parent-training skills derived from it carry randomized-trial support (see the RCT core).' },
    functionsHome: { source: 'Functional assessment literature (attention / escape / tangible / sensory)', badge: 'meta',
      note: 'The four common jobs a behavior can be doing. Knowing the job predicts what will and will not work — and a function is a description, never by itself a mandate to intervene.' },
    burst: { source: 'Extinction literature, laboratory and applied; clinical prevalence reviews (Lerman & Iwata)', badge: 'popular',
      note: 'The popular version says a behavior ALWAYS gets louder before it fades. Clinical case reviews found bursts in a minority of cases, and less often when extinction was combined with other supports. Common enough to plan for, but not guaranteed — and giving in during a burst does teach the louder version.' },
    coercion: { source: 'Patterson, coercive family process', badge: 'meta',
      note: 'An escalation loop that trains BOTH sides: the child learns that escalating works, the parent learns that giving in ends the noise. The exit is warmth plus boring consistency, not bigger consequences.' },
    // ── M6: discipline ──
    spanking: { source: 'Gershoff & Grogan-Kaylor (2016) meta-analysis; AAP (2018); APA (2019)', badge: 'meta',
      note: 'Across dozens of studies: significant associations with 13 of the 17 outcomes examined, every one in the harmful direction, and none with a benefit. Causal inference has limits — and the professional consensus does not: every major pediatric and psychological body advises against it.' },
    discCulture: { source: 'Cross-cultural discipline research (incl. normativeness moderation, e.g., Lansford)', badge: 'cultural',
      note: 'Where physical discipline is culturally normative, some associated harms attenuate — they do not disappear. Outcomes research is about practices, never a judgment of parents or communities.' },
    alternatives: { source: 'Program trial literature (time-out, planned ignoring, response cost)', badge: 'rct',
      note: 'The trial-supported reduction tools: brief boring time-out, planned ignoring for minor behavior, briefly losing a privilege. Calm, small, predictable — teaching without modeling aggression.' },
    tokens: { source: 'Token-economy and reward-chart applied literature', badge: 'rct',
      note: 'Deep applied evidence when rewards are immediate, specific, achievable, and faded over time. One honest caveat: for behaviors a child already loves, added rewards can backfire; use them for behaviors a child avoids.' },
    ratio: { source: 'Coaching heuristic across parent-training programs', badge: 'rct',
      note: 'Programs commonly coach several warm interactions for every correction, and those programs carry randomized-trial support. The badge covers that direction only: the specific numbers (4:1, 5:1) are untested rules of thumb, not laws.' },
    natConsequences: { source: 'Popular framework (Dreikurs tradition); limited direct trials', badge: 'popular',
      note: 'A sensible-sounding framework with thinner direct evidence than its reputation. What demonstrably makes any consequence work: immediacy, consistency, and calm — not size or cleverness.' },
    // ── M7: myths ──
    processPraise: { source: 'Process-praise research (Dweck tradition), WITH replication qualifiers', badge: 'meta',
      note: 'Praise the effort, strategy, or specific behavior rather than "you\'re so smart." The lab effects are real but smaller and less universal than the bestseller version; labeled praise carries its own trial support regardless.' },
    screens: { source: 'Large-sample association studies (Orben & Przybylski 2019)', badge: 'meta',
      note: 'Screen-time associations with wellbeing are small. Quality and context beat minutes: what is watched, with whom, and whether anyone talks about it afterward.' },
    selfEsteem: { source: 'Self-esteem movement literature and its reappraisals', badge: 'popular',
      note: 'A plausible idea that outran its evidence: raising self-esteem directly does not cause achievement; competence tends to come first.' },
    birthOrder: { source: 'Rohrer et al. (2015), large-sample analyses', badge: 'popular',
      note: 'Large studies find essentially no reliable birth-order effects on personality. A very sticky myth.' },
    // ── M8: adolescents ──
    disclosure: { source: 'Stattin & Kerr (2000) and the monitoring-reinterpretation literature', badge: 'meta',
      note: 'What looked like "monitoring works" is largely "teens who feel close TELL their parents things." Knowledge flows from the relationship; surveillance without relationship produces evasion, not information.' },
    autonomy: { source: 'Self-determination theory research on autonomy support', badge: 'meta',
      note: 'Autonomy support — real choices, rationales for rules, acknowledging the teen\'s view — associates with better adjustment than either control or disengagement.' },
    // ── M9: help + school ──
    therapyNames: { source: 'Child-therapy trial literatures (PCIT, PMT, CBT)', badge: 'rct',
      note: 'The names on the door that carry randomized-trial support for common child and family concerns.' }
  };

  // ─────────────────────────────────────────────────────────
  // M1 — Warmth & Structure: the two dials
  // ─────────────────────────────────────────────────────────
  var M1_CARDS = [
    {
      id: 'two-dials',
      title: 'Two dials, not four boxes',
      evidence: 'dims',
      body: 'Most of what the styles literature measures comes down to two separable dials: WARMTH (responsiveness — noticing, accepting, and responding to your child) and STRUCTURE (demandingness — expectations, follow-through, and limits). The famous four styles are just the corners you get when you set each dial high or low. Thinking in dials beats thinking in boxes: real parenting moves around the space, and the dials are things you can actually adjust.'
    },
    {
      id: 'four-corners',
      title: 'The four corners (and what they are not)',
      evidence: 'stylesOutcomes',
      body: 'High warmth + high structure is usually called authoritative; high structure + low warmth, authoritarian; high warmth + low structure, permissive; low + low, uninvolved. On average, across many studies, the authoritative corner correlates with better outcomes. Three honest qualifiers: the effects are modest, they are averages over thousands of families, and a style label describes a pattern — it is not a diagnosis of a parent or a prediction about a child.'
    },
    {
      id: 'causation',
      title: 'Why "correlates with" is doing heavy lifting',
      evidence: 'childEffects',
      body: 'Style-outcome links are correlational. Two big reasons to hold the causal story loosely: children shape parenting (an easygoing child makes calm consistency easier; a struggling child pulls for control — the arrow points both ways), and genes travel with both parenting and outcomes, so twin and adoption designs consistently shrink the share of the correlation that parenting style itself explains. The takeaway is not "parenting does not matter" — it is that the SPECIFIC SKILLS with trial evidence (see the RCT core module) are a better bet than chasing a style label.'
    },
    {
      id: 'culture',
      title: 'The dials mean different things in different places',
      evidence: 'guan',
      body: 'The styles framework grew out of research on mostly white, middle-class American families. Chao (1994) showed that what the "authoritarian" scale picks up in many Chinese-American families is guan — a tradition of training and devoted involvement — and that the outcome patterns do not transfer. Cross-cultural work keeps finding versions of this: the same practice can mean protection in one context and harshness in another. A style score without cultural context is a number without units.'
    },
    {
      id: 'so-what',
      title: 'So what do I do with this?',
      evidence: 'stylesOutcomes',
      body: 'Use the dials as a reflection tool, not a report card. Warmth and structure are both skills with learnable components — specific praise, predictable routines, calm follow-through — and those components (not the labels) are where the strongest evidence lives. The RCT core module picks up exactly there.'
    }
  ];

  // The Two Dials interactive: rate each vignette on BOTH dials
  // separately. The point is dimensional thinking — the same scene
  // can be high-warmth AND high-structure at once.
  var M1_VIGNETTES = [
    {
      id: 'v1',
      text: 'Bedtime. Dad sits on the bed: "Two more pages, then lights out — same as every night. Which two pages?"',
      warmth: 'high', structure: 'high',
      why: 'Connection (sitting close, offering a real choice) AND a held limit (two pages, same routine nightly). High on both dials at once — this is the combination the styles literature keeps associating with good average outcomes.'
    },
    {
      id: 'v2',
      text: 'Homework meltdown. Mom: "It is done when I say it is done. Go back to the table." No discussion, no acknowledgment of the frustration.',
      warmth: 'low', structure: 'high',
      why: 'The limit is clear and enforced (high structure) but the child\'s state is not acknowledged (low warmth as displayed here). One scene is not a style — but this PATTERN, repeated, is what the authoritarian corner describes.'
    },
    {
      id: 'v3',
      text: 'Checkout line. Child grabs candy; parent sighs, "Fine, just this once" — the fourth "just this once" this week.',
      warmth: 'high', structure: 'low',
      why: 'Warm and responsive in the moment, but the stated limit does not hold (low structure). The ABC module shows exactly what the fourth "just this once" teaches — and why it makes the fifth one louder.'
    },
    {
      id: 'v4',
      text: 'A teen mentions a bad day. Parent, without looking up: "Mm. Did you take the trash out?"',
      warmth: 'low', structure: 'low',
      why: 'A missed serve-and-return (low warmth in this moment) and the only engagement is a chore reminder without follow-through (low structure). Everyone has moments like this; the dials describe patterns, not moments.'
    },
    {
      id: 'v5',
      text: 'New rule after a rough week: phone parks in the kitchen at 9pm. Parent to teen: "I know you hate this. Tell me what feels unfair about it and we will look at it together in two weeks — but for two weeks, it parks."',
      warmth: 'high', structure: 'high',
      why: 'Acknowledges the teen\'s view and offers a real review point (warmth, autonomy support) while the limit actually holds for the trial period (structure). Note this is not a negotiation of the limit — it is warmth ABOUT the limit.'
    },
    {
      id: 'v6',
      text: 'Grandmother insists the toddler finish every bite, spoon-feeding him herself at age four, and sleeps beside him every night.',
      warmth: 'depends', structure: 'depends',
      why: 'Deliberately unratable without context. In some cultural frames this is devoted, expected care; in the styles framework\'s home culture it might get scored as intrusive. This is the Chao point: the dials are read through culture, and a score without context is a number without units.'
    }
  ];

  // ─────────────────────────────────────────────────────────
  // M2 — Attachment: the theory vs. the brand
  // ─────────────────────────────────────────────────────────
  var M2_CARDS = [
    {
      id: 'secure-base',
      title: 'A secure base, not a personality type',
      evidence: 'attachTheory',
      body: 'Attachment is an evolved system, not a parenting philosophy. A young child uses a familiar caregiver as a SECURE BASE to explore from and a SAFE HAVEN to return to when the world gets scary. Security is not about how much a child needs you — every child does — it is about whether, in this relationship, the child has learned that reaching out works. That learning comes from ordinary, repeated experiences, not from any single practice or product.'
    },
    {
      id: 'strange-situation',
      title: 'What the Strange Situation actually is',
      evidence: 'strangeSituation',
      body: 'The famous secure/insecure classifications come from a twenty-minute structured LAB procedure: separations and reunions with a stranger present, coded by trained observers, mostly around twelve months of age. It is a research instrument that made attachment measurable — and it was never designed as a home test, a checklist, or a way to score a family. If an article implies you can classify your own child from everyday behavior, it has left the science behind.'
    },
    {
      id: 'serve-return',
      title: 'Serve and return: the everyday engine',
      evidence: 'serveReturn',
      body: 'The practical core of the responsiveness literature fits in one loop: a child SERVES (a look, a babble, a "watch this!", a question), and the caregiver RETURNS it — noticing, responding, and building on it. Misses happen constantly in every family, and that is fine; the research points at patterns, not perfection. Repair — coming back after a miss — is itself part of the pattern. Programs that coach exactly this loop have randomized-trial support.'
    },
    {
      id: 'not-destiny',
      title: 'Not destiny',
      evidence: 'notDestiny',
      body: 'Early classifications are moderately stable, and they shift when life circumstances shift — for better and for worse. Links from infant attachment to later outcomes are real but probabilistic and modest. Two honest conclusions follow: early relationships matter, and no early classification is a sentence. A rough first year is a reason for support, not a verdict on a child or a parent.'
    },
    {
      id: 'the-brand',
      title: 'The brand that borrowed the name',
      evidence: 'apBrand',
      body: '"Attachment parenting" (the Sears brand) prescribes practices: co-sleeping, babywearing, extended nursing, constant physical closeness. Those are lifestyle choices families are free to make — but they are not what attachment security is made of, and the attachment literature does not require any of them. Secure attachment is built from responsive patterns, which exist on every continent, on every work schedule, in every feeding method. The brand borrowed the theory\'s name; do not let it borrow the theory\'s evidence.'
    }
  ];

  // Serve & Return interactive: each item is a child's serve plus three
  // possible responses; exactly one is a genuine return. Misses are framed
  // gently — the module's own content says misses are universal.
  var M2_SERVES = [
    {
      id: 's1',
      serve: 'Toddler points out the window: "Da! Da!" (a dog is passing)',
      options: [
        { id: 'a', text: '"Yes — a dog! A big brown dog. Where did he go?"', kind: 'return' },
        { id: 'b', text: 'Keep pushing the stroller a little faster; there is a schedule.', kind: 'miss' },
        { id: 'c', text: '"Say DOG. D-O-G. Can you say dog properly?"', kind: 'redirect' }
      ],
      why: 'The return notices the serve, names what the child is excited about, and builds on it with a turn the child can take. The drill response redirects the child\'s serve into the adult\'s agenda — well-meant, but it ends the rally instead of extending it.'
    },
    {
      id: 's2',
      serve: 'Eight-year-old, at pickup: "Nobody would let me join the game at recess."',
      options: [
        { id: 'a', text: '"Well, did you ask nicely? You have to ask nicely."', kind: 'redirect' },
        { id: 'b', text: '"That sounds lonely. What happened?"', kind: 'return' },
        { id: 'c', text: '"You are fine. Get in the car, we are late for practice."', kind: 'miss' }
      ],
      why: 'The return receives the feeling first and invites more. Jumping straight to advice or blame ("did you ask nicely?") answers a question the child did not ask — and teaches them to stop serving hard things.'
    },
    {
      id: 's3',
      serve: 'Baby drops the spoon off the high chair. Again. While looking right at you.',
      options: [
        { id: 'a', text: 'Take the spoon away without a word.', kind: 'miss' },
        { id: 'b', text: 'Sigh loudly and check your phone.', kind: 'miss' },
        { id: 'c', text: 'Pick it up, hand it back with raised eyebrows: "Oh no! Where did it GO?"', kind: 'return' }
      ],
      why: 'The drop-and-look IS the serve — a turn-taking game and an early physics experiment at once. Returning it a few times costs little and is exactly the loop the literature keeps pointing at. (And yes, you are allowed to end the game eventually.)'
    },
    {
      id: 's4',
      serve: 'Teen, from the doorway, at 10:40pm: "Did you ever mess up a friendship really badly?"',
      options: [
        { id: 'a', text: 'Put the phone down: "Yeah. More than once. Want the worst one?"', kind: 'return' },
        { id: 'b', text: '"It is almost eleven. We can talk tomorrow."', kind: 'miss' },
        { id: 'c', text: '"Who did you fight with? Was it Maya? What did you do?"', kind: 'redirect' }
      ],
      why: 'Teen serves often come sideways, late, and disguised as small questions. The return accepts the serve on the teen\'s terms — a story, not an interrogation. The interrogation response turns a door-opener into a door-closer. (Module 8 is entirely about this.)'
    },
    {
      id: 's5',
      serve: 'You snapped at your six-year-old this morning and you both know it.',
      options: [
        { id: 'a', text: 'Act extra cheerful and pretend it did not happen.', kind: 'miss' },
        { id: 'b', text: '"I would not have yelled if you had been ready on time."', kind: 'redirect' },
        { id: 'c', text: '"I was grumpy this morning and I was unfair to you. I am sorry. Fresh start?"', kind: 'return' }
      ],
      why: 'Repair is a return served late — and the literature treats it as part of a secure pattern, not an admission of failure. The blame version teaches that reaching out after a rupture gets you a second rupture.'
    }
  ];

  // ─────────────────────────────────────────────────────────
  // M3 — The RCT core
  // ─────────────────────────────────────────────────────────
  var M3_CARDS = [
    {
      id: 'where-evidence',
      title: 'Where the strongest evidence lives',
      evidence: 'programs',
      body: 'The strongest tier of this whole literature is a family of parent-coaching programs tested in randomized trials: Parent-Child Interaction Therapy (PCIT), Incredible Years, and parent management training in the Kazdin tradition, among others. Triple P deserves both halves of its sentence: widely disseminated and trial-supported, AND critiqued by independent reviewers for publication bias in its evidence base — so read it as "supported, with a wider error bar." None of these are styles. All of them are skills.'
    },
    {
      id: 'shared-skills',
      title: 'The five skills they all share',
      evidence: 'sharedSkills',
      body: 'Strip the branding and the trial-supported programs teach overlapping cores: (1) child-led attending time — a few minutes daily where the child leads and you narrate; (2) SPECIFIC labeled praise — "you put every block back in the bin" beats "good job"; (3) planned ignoring of minor attention-seeking misbehavior — paired with warm attention the moment behavior turns; (4) clear, one-step, tell-not-ask instructions; (5) calm, consistent, boring follow-through. Small skills, learnable by anyone, carrying most of the freight.'
    },
    {
      id: 'timeout-honest',
      title: 'Time-out, said honestly',
      evidence: 'timeoutEv',
      body: 'Time-out is a component of many of the trial-supported programs and is endorsed by the American Academy of Pediatrics — and it is one of the most attacked techniques in popular parenting culture. Both facts belong in the same paragraph. What the evidence supports is specific: brief (minutes, not moods), boring rather than frightening, used for a small set of pre-named behaviors, and always followed by reconnection. "Time-in" — connecting during calm — is not a rival; the programs teach both. What the evidence does not support is time-out as exile, humiliation, or surprise.'
    },
    {
      id: 'skills-beat-styles',
      title: 'Skills beat styles',
      evidence: 'programs',
      body: 'Module 1 ended with a promise: the specific skills with trial evidence are a better bet than chasing a style label. This is that bet, cashed out. You cannot practice "being authoritative" on Tuesday afternoon — but you can practice one labeled praise, one clear instruction, and five minutes of child-led time, and those are the components the trials actually moved. If the styles literature describes the weather, these skills are what you can do with your hands.'
    }
  ];

  // Tag the Skill interactive: concrete parent moves; which shared skill is it?
  var M3_SKILLS = [
    { id: 'attend', label: 'Child-led attending' },
    { id: 'praise', label: 'Specific labeled praise' },
    { id: 'ignore', label: 'Planned ignoring' },
    { id: 'instruct', label: 'Clear one-step instruction' },
    { id: 'follow', label: 'Consistent follow-through' }
  ];
  var M3_MOVES = [
    { id: 'k1', text: '"You carried your plate to the sink without being asked — that is being responsible."', skill: 'praise',
      why: 'Labeled praise names the exact behavior. "Good job" praises the child in general; this praises the move, which is what makes the move more likely tomorrow.' },
    { id: 'k2', text: 'Child whines theatrically for a cookie. Parent keeps unloading the dishwasher, face neutral — then turns warmly the moment the whining stops: "You asked in a calm voice. Yes, after dinner."', skill: 'ignore',
      why: 'Planned ignoring only works as a PAIR: no reaction for the minor bid, warm attention the instant behavior turns. Alone it is just coldness; paired, it is teaching.' },
    { id: 'k3', text: '"Shoes on, please." (Not: "Okay, are we ready to maybe think about shoes?")', skill: 'instruct',
      why: 'One step, told not asked, phrased so compliance is possible and visible. Question-shaped commands invite "no" — and then punish the child for answering the question you asked.' },
    { id: 'k4', text: 'Ten minutes of blocks. The child builds; the parent narrates like a sportscaster: "A red one on top... it is getting so tall..." No questions, no fixes.', skill: 'attend',
      why: 'Child-led attending is the daily deposit the programs all start with. Narration without questions or takeovers tells the child: what you choose to do is worth my full attention.' },
    { id: 'k5', text: 'Screen time ends at the timer. Today the child protests; the tablet still goes on the shelf — same shelf, same calm voice as yesterday.', skill: 'follow',
      why: 'Consistency is the skill that makes every other skill believable. The calm, boring, predictable follow-through is doing more work than any consequence\'s size.' },
    { id: 'k6', text: '"You used your brave voice with the dentist — you told her which tooth hurt."', skill: 'praise',
      why: 'Labeled praise again, on purpose: it is the highest-frequency skill in the trial programs, and the easiest one to start today.' }
  ];

  // ─────────────────────────────────────────────────────────
  // M4 — PRIDE Skills Studio
  // ─────────────────────────────────────────────────────────
  var M4_CARDS = [
    {
      id: 'pride-what',
      title: 'Five minutes where the child is the boss',
      evidence: 'specialTime',
      body: 'The trial-supported programs mostly begin in the same surprising place: not with discipline, but with a short daily block of child-led play — often called special time. The child picks the activity (hands-on play works best; screens and competitive games fight the format), the parent follows, and for those minutes the parent\'s only job is a set of five skills. The dose is small on purpose. Five minutes that actually happen every day beat the ambitious hour that never does.'
    },
    {
      id: 'pride-skills',
      title: 'The PRIDE skills',
      evidence: 'pride',
      body: 'PRAISE — labeled and specific: "you shared your blocks with me" rather than "good job." REFLECT — say back what the child says, slightly expanded: "Yeah, the truck crashed!" IMITATE — do what they are doing; parallel play is a compliment. DESCRIBE — sportscast their actions: "you are putting the red one on top." ENJOY — warmth out loud; let your face and voice show that being with them is good. Every skill hands the lead back to the child, which is the whole design.'
    },
    {
      id: 'pride-avoids',
      title: 'The three habits to park at the door',
      evidence: 'pride',
      body: 'During special time, three very normal parent moves are deliberately switched off. QUESTIONS ("what color is that?") take over the agenda and turn play into a quiz. COMMANDS ("put it over here") take the lead away outright. CRITICISM ("that is not how it goes") teaches that playing near you costs something. None of these are bad parenting in general — they are just the opposite of this exercise, which is practicing pure following. The quiz habit is the sneakiest: it feels educational while it takes the wheel.'
    },
    {
      id: 'pride-reallife',
      title: 'When special time goes sideways',
      evidence: 'specialTime',
      body: 'The programs plan for reality: if minor misbehavior shows up during special time, the coached response is to withdraw attention briefly — look away, go quiet — and return warmly the instant play resumes. If behavior gets unsafe, special time simply ends, calmly, and tomorrow is a fresh start. No lectures inside the five minutes. The skills you are practicing here are the same attending and planned-ignoring muscles from the RCT core module, in their natural habitat.'
    }
  ];

  // Utterance labeler: a play-session transcript; label each parent line.
  var M4_LABELS = [
    { id: 'praise', label: 'Labeled praise' },
    { id: 'reflect', label: 'Reflection' },
    { id: 'imitate', label: 'Imitate' },
    { id: 'describe', label: 'Describe' },
    { id: 'question', label: 'Question (avoid)' },
    { id: 'command', label: 'Command (avoid)' },
    { id: 'criticism', label: 'Criticism (avoid)' }
  ];
  var M4_UTTERANCES = [
    { id: 'u1', child: 'Child starts stacking blocks into a wobbly tower.', parent: '"You are building it so tall — three blocks already."', answer: 'describe',
      why: 'Sportscasting the child\'s action, no steering. Describe is the workhorse skill: easy to say, keeps the child leading, and shows you are actually watching.' },
    { id: 'u2', child: '"The dragon lives in the tower!"', parent: '"The dragon lives in the TOWER — right at the top!"', answer: 'reflect',
      why: 'A reflection: the child\'s own words, returned slightly expanded. It tells the child their words steer the play.' },
    { id: 'u3', child: 'Child carefully balances the last block.', parent: '"What shape is that block?"', answer: 'question',
      why: 'The quiz habit. It feels educational, but it yanks the agenda from castle-building to shape-naming. In special time, park it — there are 23.9 other hours for shapes.' },
    { id: 'u4', child: 'Child hands the parent a block.', parent: '"Thank you for handing me a block — that was helpful."', answer: 'praise',
      why: 'Labeled praise: it names the exact behavior. Compare "good job", which spends the same breath teaching nothing in particular.' },
    { id: 'u5', child: 'The tower leans badly to the left.', parent: '"Turn that one flat or it will fall."', answer: 'command',
      why: 'A command — it takes the lead, even though it is engineering-correct. In special time the tower is allowed to fall; watching you NOT take over is part of what the child learns.' },
    { id: 'u6', child: 'The tower falls. Child laughs and starts again.', parent: '"You are starting again right away — that is sticking with it."', answer: 'praise',
      why: 'Labeled praise aimed at persistence — catching a behavior worth growing at the exact moment it happens.' },
    { id: 'u7', child: 'Child lines the blocks up in a long row instead.', parent: '"Rows are not really how blocks work, sweetie."', answer: 'criticism',
      why: 'Gentle words, critical function: it tells the child their way of playing is wrong. Rows are exactly how blocks work, if the child says so — that is the special-time contract.' },
    { id: 'u8', child: 'Child pushes a block-car along the rug, making engine noises.', parent: 'Parent picks up a block, pushes it alongside, matching the engine noise.', answer: 'imitate',
      why: 'Imitation — joining the game on the child\'s terms. Parallel play is a compliment the child can feel.' }
  ];

  // ─────────────────────────────────────────────────────────
  // M5 — ABC at Home
  // ─────────────────────────────────────────────────────────
  var M5_CARDS = [
    {
      id: 'abc-frame',
      title: 'Behavior does a job',
      evidence: 'abcFrame',
      body: 'The most useful lens in the applied literature fits on an index card: ANTECEDENT (what set the stage), BEHAVIOR (what the child did), CONSEQUENCE (what happened next — especially what the behavior earned). Consequences teach, whether or not anyone intended a lesson. The checkout-line candy from Module 1 is the classic: the fourth "just this once" is not a lapse, it is a lesson plan — and the lesson is "whining works on the fourth try."'
    },
    {
      id: 'abc-functions',
      title: 'The four jobs',
      evidence: 'functionsHome',
      body: 'Most behavior that worries parents is doing one of four jobs: getting ATTENTION (even scolding is attention), ESCAPING something hard or boring, getting a TANGIBLE thing (the candy, the tablet, five more minutes), or meeting a SENSORY need (movement, sound, pressure — behavior that feels good from the inside). The job predicts the fix: attention-maintained behavior starves without an audience but grows under lectures; escape-maintained behavior grows every time the demand disappears. Same behavior, different job, opposite fix — which is why "what works" advice without a function attached is a coin flip.'
    },
    {
      id: 'abc-burst',
      title: 'It may get worse before it gets better',
      evidence: 'burst',
      body: 'When a behavior that used to pay suddenly stops paying, it sometimes gets louder before it fades. Parents are often told this always happens; clinical studies found the extinction burst in a minority of cases, so it is common but not guaranteed. It is still the trap worth planning for, because a burst arrives exactly when a tired parent concludes "this is not working" and gives in — thereby paying out at the new, louder rate. Two practical rules follow: only stop paying a behavior you can outlast, and decide in advance that a louder stretch does not mean the plan has failed. Pick battles you can hold.'
    },
    {
      id: 'abc-coercion',
      title: 'The escalation trap trains everyone',
      evidence: 'coercion',
      body: 'Patterson\'s coercion research mapped a loop many exhausted families will recognize: parent asks, child protests louder, parent escalates, child escalates further — until one side gives in. Whoever folds, both sides learn: the child learns escalation eventually works, the parent learns that giving in (or exploding) ends the noise. Nobody in the loop is bad; the loop itself is the problem. The exit is unglamorous: calmer asks, smaller demands you can actually hold, warmth banked outside the conflict — the special-time deposit from the PRIDE module is exactly that bank.'
    },
    {
      id: 'abc-limits',
      title: 'A function is not a verdict',
      evidence: 'functionsHome',
      body: 'Two honest limits. First: knowing a behavior\'s function does not mean the behavior needs fixing. A child who rocks or flaps when excited is often meeting a sensory need that costs no one anything — understanding it beats extinguishing it, and that judgment matters especially for neurodivergent kids. Second: home ABC-watching is a lens for everyday friction, not a clinical tool. If a behavior is dangerous, escalating, or driving the whole family\'s life, that is what the school team and clinicians are for — Module 9 covers how to ask. BehaviorLab teaches this science with full rigor; the School Behavior Toolkit shows the school side of the same triangle.'
    }
  ];

  var M5_FUNCTIONS = [
    { id: 'attention', label: 'Attention' },
    { id: 'escape', label: 'Escape' },
    { id: 'tangible', label: 'Tangible' },
    { id: 'sensory', label: 'Sensory' }
  ];
  var M5_SCENES = [
    { id: 'f1', text: 'Checkout line. Child whines for candy; last three trips, whining eventually produced candy. A = candy in sight, B = whining, C = ?',
      answer: 'tangible',
      why: 'The behavior earns a THING. Note what the fix is not: a lecture (that adds attention to a tangible-maintained behavior — paying in a second currency). The fix is the boring one: candy stops following whining, with a plan to outlast a possible burst on the first few trips.' },
    { id: 'f2', text: 'Every night, twenty minutes into homework, a meltdown — and homework gets shelved "until things calm down."',
      answer: 'escape',
      why: 'The meltdown\'s job is making the hard thing disappear, and it works nightly. Escape-maintained behavior grows every time the demand evaporates — the counter-move is shrinking the demand (five problems, then a real break) so staying beats escaping.' },
    { id: 'f3', text: 'The moment a parent starts a phone call, the six-year-old suddenly needs help, has an emergency, or plays the drum solo. The call keeps pausing.',
      answer: 'attention',
      why: 'A parent on the phone is an attention drought; the behavior reliably ends it. The paired fix from the RCT core: attention BEFORE the call ("two minutes, then I talk to Grandma"), boring non-response during, warm attention for waiting.' },
    { id: 'f4', text: 'During long car rides, a nine-year-old hums the same three notes and drums on the window. Nobody reacts either way; she does it alone in her room too.',
      answer: 'sensory',
      why: 'No audience, no escape, no payout — the behavior feels good from the inside. And per the fifth card: this may need no fix at all. Headphones for the rest of the car, maybe. A function is a description, not a verdict.' },
    { id: 'f5', text: 'Toothbrushing time. The four-year-old goes boneless and giggles; the parent chases, negotiates, narrates — a nightly ten-minute show ending in one distracted minute of brushing.',
      answer: 'attention',
      why: 'The chase IS the payoff — ten minutes of undivided, entertaining parent. The coached move flips the schedule: big engagement for steps toward the bathroom, flat minimal response to the boneless act. Same total attention, opposite timing.' }
  ];

  // ─────────────────────────────────────────────────────────
  // M6 — Discipline: what the evidence says
  // ─────────────────────────────────────────────────────────
  var M6_CARDS = [
    {
      id: 'disc-consensus',
      title: 'The consensus on spanking is: don\'t',
      evidence: 'spanking',
      body: 'Here the honest read and the firm read are the same read. The largest meta-analysis (Gershoff & Grogan-Kaylor, 2016) found spanking significantly associated with 13 of the 17 outcomes it examined — behavior, mental health, the parent-child relationship among them — every one in the harmful direction, and none with a benefit, including the compliance it is meant to buy. Causal inference from correlational data has limits, and this literature says so. The professional consensus does not hesitate: the American Academy of Pediatrics (2018) and the American Psychological Association (2019) both advise against physical discipline. This lab\'s one directive sentence: there are better tools, and they are the ones with trial evidence.'
    },
    {
      id: 'disc-culture',
      title: 'Culture, history, and zero contempt',
      evidence: 'discCulture',
      body: 'Physical discipline is normative in many communities, used by loving parents raising children they would do anything for — and outcomes research is about practices, never a verdict on parents or cultures. Two honest notes belong here. The cross-cultural literature finds that where a practice is normative, some associated harms attenuate, though they do not reverse. And some scholars trace the prevalence of corporal punishment in certain communities to histories of colonization and slavery rather than to older indigenous traditions — an argument worth knowing, held here as scholarship rather than settled fact. Every culture also carries rich non-physical discipline traditions to build from.'
    },
    {
      id: 'disc-instead',
      title: 'What to use instead — and why it works better',
      evidence: 'alternatives',
      body: 'The trial-supported reduction tools are unglamorous: a brief, boring time-out (M3 covers "done right"); planned ignoring for minor attention-seeking; response cost — briefly losing a privilege, announced in advance, executed calmly. Why do these outperform harsher options? They carry information instead of fear: the child learns exactly which behavior stopped paying, nothing about the parent being dangerous. They do not model aggression as a problem-solving tool. They leave the relationship bank — the warmth that makes every other tool work — undrained. And because they are small, a parent can actually deliver them EVERY time, and consistency is the ingredient doing most of the work.'
    },
    {
      id: 'disc-tokens',
      title: 'Reward charts, done so they work',
      evidence: 'tokens',
      body: 'Sticker charts and token systems have deep applied evidence — when built right. Working versions: the reward is immediate (tokens now, cash-in soon), the target is specific ("shoes on by 7:40," not "be good"), the bar starts where the child can actually reach it, and the system fades once the habit stands on its own. Failing versions: vague targets, delayed payoffs, moving goalposts, and charts that quietly become punishment ledgers. One honest caveat from the research: for things a child already loves doing, adding rewards can dampen the joy — spend charts on behaviors a child avoids, not ones they own.'
    },
    {
      id: 'disc-ratio',
      title: 'The ratio is the strategy',
      evidence: 'ratio',
      body: 'The parent-training programs coach a simple audit: for every correction, several warm interactions — labeled praise, interest, special time. Programs often say four- or five-to-one; treat the numbers as rules of thumb and the direction as the finding. The logic is mechanical, not sentimental: corrections only carry information when they are rare events against a warm background. A child corrected constantly stops hearing corrections; a child praised specifically knows exactly what to do more of. If discipline feels like it is failing, the coached first move is not a bigger consequence — it is checking the ratio.'
    },
    {
      id: 'disc-natural',
      title: '"Natural consequences" — reputation vs. receipts',
      evidence: 'natConsequences',
      body: 'The natural-and-logical-consequences framework sounds airtight: let the missed jacket teach the cold walk. As a whole framework it carries thinner direct trial evidence than its reputation suggests — it is a philosophy that borrowed the confidence of the research next door. What IS demonstrated, across the applied literature: any consequence teaches best when it is immediate, consistent, and delivered calmly, and consequence SIZE matters far less than parents expect. So use natural consequences when they are safe and immediate — they are conveniently pre-built — but the magic ingredient was never the naturalness. It was the consistency.'
    }
  ];

  // M6 interactive: the badge system in action — tier the claims yourself.
  var M6_BADGE_OPTIONS = [
    { id: 'rct', label: 'RCT-supported' },
    { id: 'meta', label: 'Meta-analytic association' },
    { id: 'cultural', label: 'Culturally moderated' },
    { id: 'popular', label: 'Popular, not supported' }
  ];
  var M6_CLAIMS = [
    { id: 'c1', text: '"Spanking improves children\'s long-term behavior."', answer: 'popular',
      why: 'The meta-analytic literature finds no evidence of benefits — not even short-term compliance holds up — and associations with worse outcomes on most measures examined (13 of 17 in the largest meta-analysis). Professional bodies advise against it.' },
    { id: 'c2', text: '"A brief, calm, boring time-out reduces problem behavior in young children."', answer: 'rct',
      why: 'A component of multiple trial-supported programs, endorsed by the AAP. The adjectives are load-bearing: brief, calm, boring, reconnected afterward.' },
    { id: 'c3', text: '"How physical discipline relates to outcomes depends partly on how normative it is in the surrounding culture."', answer: 'cultural',
      why: 'The normativeness-moderation finding: where a practice is common and expected, some associated harms attenuate. Attenuate — not vanish, not reverse.' },
    { id: 'c4', text: '"Token charts can build new habits when rewards are immediate and specific."', answer: 'rct',
      why: 'Token economies are among the oldest well-evidenced tools in the applied literature — with the design details (immediate, specific, achievable, faded) carrying the effect.' },
    { id: 'c5', text: '"Bigger consequences teach faster than small ones."', answer: 'popular',
      why: 'Size matters far less than immediacy and consistency — and large consequences are harder to deliver every time, which quietly destroys the consistency that was doing the work.' },
    { id: 'c6', text: '"Children in warmer households respond better to correction."', answer: 'meta',
      why: 'Robust association, causally entangled in both directions — and entirely consistent with the ratio logic: correction carries information best against a warm background.' }
  ];

  // ─────────────────────────────────────────────────────────
  // M7 — Myths vs. literature
  // ─────────────────────────────────────────────────────────
  var M7_CARDS = [
    {
      id: 'myth-praise',
      title: 'Praise: the useful version of the mindset story',
      evidence: 'processPraise',
      body: 'The famous studies compared praising the child ("you\'re so smart") with praising the process ("you found a strategy that worked"), and found person-praise made children play it safe while process-praise kept them trying. The honest footnote: replications find the effects smaller and less universal than the bestseller version implied. The practical rule survives the footnote comfortably, because it converges with the trial-supported skill from the RCT core: praise the effort, the strategy, or the specific behavior — not the trait. "You checked your work twice" beats "you\'re a genius" on every tier of the evidence.'
    },
    {
      id: 'myth-screens',
      title: 'Screens: quality beats quantity',
      evidence: 'screens',
      body: 'The moral panic says screen time is driving an epidemic. The large-sample association studies find links to wellbeing that are real but small — in one famous analysis, comparable to the association with eating potatoes. What the literature keeps pointing at instead: WHAT is watched matters more than how long, WITH WHOM matters more than what, and TALKING ABOUT IT afterward matters most of all. Co-viewing, asking what happened in the show, connecting it to the child\'s world — the research word is "active mediation," the plain word is conversation. Worry less about the clock; sit down more often.'
    },
    {
      id: 'myth-selfesteem',
      title: 'The self-esteem detour',
      evidence: 'selfEsteem',
      body: 'For a generation, schools and parenting advice treated self-esteem as the master cause: raise it, and grades, behavior, and happiness follow. The reappraisals found the arrow mostly points the other way — competence builds esteem far more reliably than esteem builds competence, and untethered praise built neither. The rehabilitated version is quieter and better supported: children feel good about themselves when they can DO things, so build skills and let esteem arrive as the receipt, not the down payment.'
    },
    {
      id: 'myth-birthorder',
      title: 'Birth order: astrology with siblings',
      evidence: 'birthOrder',
      body: 'The responsible firstborn, the rebel middle, the charming baby — irresistible, and essentially unsupported. Large-sample analyses (hundreds of thousands of people) find no reliable birth-order effects on personality; a small first-born edge on IQ measures is real but tiny. Why does the myth feel so true at home? Because within a family, birth order is confounded with age: the "responsible firstborn" is mostly just older. This one earns its badge as a calibration exercise — a belief can be vivid, universal, and wrong.'
    }
  ];
  var M7_CLAIMS = [
    { id: 'y1', text: '"Praising children makes them dependent on praise."', answer: 'popular',
      why: 'Labeled, specific praise is a core skill of the trial-supported programs. The kernel of truth: empty person-praise ("so smart!") has real downsides — which is an argument for better praise, not less.' },
    { id: 'y2', text: '"Praising effort and strategy beats praising traits."', answer: 'meta',
      why: 'Supported direction with honest replication qualifiers on size — and it converges with labeled praise, which carries trial support on its own.' },
    { id: 'y3', text: '"Screen time is the main driver of teen mental-health problems."', answer: 'popular',
      why: 'The associations are small — far too small for "main driver." The evidence-supported lever is quality and conversation, not the clock.' },
    { id: 'y4', text: '"Watching a show WITH your child and discussing it changes what the child takes from it."', answer: 'meta',
      why: 'The active-mediation literature: co-viewing plus conversation is where the real leverage lives.' },
    { id: 'y5', text: '"Raising a child\'s self-esteem directly will raise their achievement."', answer: 'popular',
      why: 'The reappraisal literature found the arrow mostly runs from competence to esteem. Build the skill; the feeling follows.' },
    { id: 'y6', text: '"Birth order shapes personality."', answer: 'popular',
      why: 'Large-sample analyses: essentially null for personality. The firstborn in your house is not more responsible because of birth order; they are mostly just older.' },
    { id: 'y7', text: '"A short daily block of child-led play improves behavior over weeks."', answer: 'rct',
      why: 'This one is not a myth — special time is a coached component of the trial-supported programs. Planted here on purpose: the badge skill includes recognizing when a claim is BETTER than it sounds.' },
    { id: 'y8', text: '"Whether teens experience strict rules as caring or controlling differs across cultural contexts."', answer: 'cultural',
      why: 'The cultural-moderation literature again: the meaning a practice carries in its context shapes how it lands. Same rule, different message, different outcome.' }
  ];

  // ─────────────────────────────────────────────────────────
  // M8 — Adolescents
  // ─────────────────────────────────────────────────────────
  var M8_CARDS = [
    {
      id: 'teen-disclosure',
      title: 'The monitoring plot twist',
      evidence: 'disclosure',
      body: 'For decades, "parental monitoring" predicted good outcomes, and the advice wrote itself: track your teen. Then Stattin and Kerr looked at where parents\' knowledge actually came from — and most of it was the TEEN\'S OWN DISCLOSURE. Teens who feel close, respected, and un-pounced-on tell their parents things; teens under surveillance without relationship get better at hiding. The "monitoring effect" was substantially a relationship effect wearing a supervision costume. The practical inversion: the goal is not more tracking, it is being the kind of listener a teen voluntarily talks to. Every serve-and-return deposit from Module 2 is this, ten years later.'
    },
    {
      id: 'teen-autonomy',
      title: 'Autonomy support is not letting go of the wheel',
      evidence: 'autonomy',
      body: 'The self-determination research distinguishes three stances. CONTROL: rules without reasons, decisions without input, love that feels contingent on compliance. ABDICATION: no rules, no interest, "they\'re old enough." AUTONOMY SUPPORT: real choices inside real limits, rationales for the rules that exist, and the teen\'s perspective acknowledged out loud even when the answer is still no. The third stance associates with better adjustment than either extreme. The phone-parks-at-9pm scene from Module 1 was autonomy support wearing work clothes: the limit held, AND the teen\'s objection got a hearing and a review date.'
    },
    {
      id: 'teen-warmth',
      title: 'Conflict is the feature, coldness is the bug',
      evidence: 'autonomy',
      body: 'Adolescent conflict rises in nearly every family — it is developmentally on schedule, the sound of an autonomy system coming online. The literature\'s reassurance: ordinary bickering about chores, curfews, and tone predicts little, as long as the warmth underneath holds. What predicts trouble is the warmth dropping out — fewer meals, fewer laughs, the relationship going cold while everyone tells themselves it is a phase. And the repair skill from Module 2 does not retire: a parent who can say "I handled that badly last night" is teaching the exact skill they most want the teen to have at 25.'
    },
    {
      id: 'teen-safety',
      title: 'When privacy loses the tiebreak',
      evidence: 'disclosure',
      body: 'Honesty requires the exception: the disclosure research describes ordinary life, not emergencies. Signals like talk of self-harm, disappearing money, sudden social collapse, or substances change the calculation — safety outranks privacy, and checking becomes the loving move even at a relationship cost you should expect and repair afterward. The teachable frame is transparency: "I read your messages because I was scared for you" preserves more trust than surveillance discovered by accident. Module 9 covers where to take what you find.'
    }
  ];
  var M8_STANCES = [
    { id: 'support', label: 'Autonomy support' },
    { id: 'control', label: 'Control' },
    { id: 'abdicate', label: 'Abdication' }
  ];
  var M8_SCENES = [
    { id: 't1', text: 'Sixteen-year-old wants to quit piano after eight years. Parent: "Walk me through it. If you still feel this way after the recital, we\'ll end on your terms — what would you want to do with the practice hours?"',
      answer: 'support',
      why: 'A real choice inside a real process: the teen\'s reasoning is heard, the decision genuinely theirs, and the parent stays interested in what comes next rather than defending sunk costs.' },
    { id: 't2', text: '"Because I said so, and while you live under my roof you\'ll play piano. This discussion is over."',
      answer: 'control',
      why: 'A rule without a rationale and a perspective unacknowledged. It may win the evening; the disclosure research says it quietly closes the channel that mattered.' },
    { id: 't3', text: '"Whatever, quit, it\'s your life." Parent goes back to their phone.',
      answer: 'abdicate',
      why: 'Reads as freedom, lands as indifference. Autonomy support requires staying IN the conversation — interest is the part that makes the freedom feel like respect.' },
    { id: 't4', text: 'Curfew broken by an hour, no text. Next morning: "You\'re later than we agreed and I was scared. What happened? ... Okay. The curfew stands, and next time a text buys you flexibility. Fair?"',
      answer: 'support',
      why: 'The limit holds AND the teen\'s account got a genuine hearing, with a workable path offered. Note the parent led with the feeling, not the verdict.' },
    { id: 't5', text: 'Parent installs a hidden tracker after the broken curfew, says nothing, and brings up locations "casually" for weeks.',
      answer: 'control',
      why: 'Covert surveillance is the move the disclosure literature warns about: it produces better hiding, not better information — and its discovery spends trust you cannot easily rebuy. (Safety emergencies change this calculus — openly.)' }
  ];

  // ─────────────────────────────────────────────────────────
  // M9 — When to seek help + partnering with school
  // ─────────────────────────────────────────────────────────
  var M9_CARDS = [
    {
      id: 'help-when',
      title: 'When to ask for help',
      evidence: null,
      body: 'The honest heuristic is not about any single behavior — nearly every behavior in this lab is normal at some age. Clinicians look at four dials: DURATION (weeks and months, not days), INTENSITY (beyond what peers show), SETTINGS (showing up at home AND school AND with friends), and IMPAIRMENT (it is costing the child friendships, learning, sleep, joy). When those dials climb together, asking for help early is the strong move, not the last resort — and asking is assessment, not commitment. Start with the pediatrician or the school; both are doors to everything else.'
    },
    {
      id: 'help-names',
      title: 'Therapy names, decoded',
      evidence: 'therapyNames',
      body: 'Three names carry the deepest trial support for common child and family concerns. PCIT (Parent-Child Interaction Therapy): a coach literally in your ear during play with your young child — the PRIDE module is its opening phase. PMT (parent management training, Kazdin tradition): the ABC module, taught systematically, for defiance and meltdowns. CBT (cognitive behavioral therapy): for anxiety, low mood, and worry loops in school-age kids and teens, with exposure-based versions for anxiety carrying particularly strong support. A fair question for any provider: "what approach do you use, and what is the evidence for it with kids like mine?" Good providers enjoy that question.'
    },
    {
      id: 'help-school',
      title: 'The school side: IEPs, 504s, and how to ask',
      evidence: null,
      body: 'Plain-English version, from the school-psych side of the table. Section 504 is a civil-rights law. When an impairment substantially limits a major life activity, a knowledgeable school group may determine that a student needs regular or special education and related aids or services; these are often documented in a 504 plan and can include more than classroom accommodations. An IEP is under IDEA and provides special education and related services when a student meets IDEA\'s educational disability definition and, by reason of it, needs special education. You can request an evaluation AT ANY TIME, in writing, to the principal or special-education office; the district must respond within a legally defined timeline (the exact clock varies by state — ask for yours in the same letter). You are a full member of the team, you may invite a person with knowledge or special expertise regarding your child, and you may ask for anything to be explained again in plain language. In Parent Mode, AlloFlow\'s chat assistant will also explain IEP goals in plain English — paste a goal and ask. Procedures vary by state and district; this is orientation, not legal advice.'
    },
    {
      id: 'help-rights',
      title: 'The rights nobody mentions until you ask',
      evidence: null,
      body: [
        'These are the load-bearing rights parents most often learn late. Same disclaimer as above: orientation, not legal advice, and details vary by state.',
        'IT IS ALL FREE. Evaluations, the IEP, the services on it — provided at no cost to you. This is the meaning of FAPE: a free appropriate public education. Never let cost fear stop a request.',
        'NOTHING STARTS WITHOUT YOUR CONSENT. The district needs your informed written consent to evaluate and again to begin services — and consent is yours to revoke.',
        'THE DUTY RUNS TOWARD YOUR CHILD. Under Child Find, districts must actively identify children who may have disabilities. You are not asking a favor; you are triggering an obligation.',
        'SUPPORT PROGRAMS CANNOT STALL AN EVALUATION. Response-to-intervention or MTSS tiers are good practice, but they cannot be used to delay or deny an evaluation you have requested.',
        'GET EVERY NO IN WRITING. If the district refuses to evaluate or to provide a service, it owes you PRIOR WRITTEN NOTICE — the decision and its reasons, on paper. A written no is the beginning of a process, not the end of one.',
        'YOU CAN GET A SECOND OPINION. If you disagree with the district\'s evaluation, you may request an INDEPENDENT EDUCATIONAL EVALUATION (IEE), generally at public expense.',
        'DISAGREEMENT HAS A LADDER. You must be given a procedural-safeguards document explaining your options — asking for another meeting, mediation, a state complaint, a due-process hearing. Most disagreements resolve on the bottom rungs.',
        'THE PAPER TRAIL IS YOURS. You have the right to inspect your child\'s education records and to request corrections.',
        'IT IS NEVER SET IN STONE. The IEP is reviewed at least annually, your child is reevaluated at least every three years, and you can request an IEP meeting at any time in between. A 504 plan carries its own protections and grievance path.',
        'DISCIPLINE HAS A GUARDRAIL. If a child with an IEP or 504 faces removal beyond ten school days, the team must hold a MANIFESTATION DETERMINATION: was the behavior substantially caused by the disability, or by the plan not being implemented? If yes, the child generally returns, and the team\'s job becomes fixing the plan — often with a functional behavior assessment — not extending the punishment.',
        'THE IEP MUST LOOK PAST GRADUATION. By age 16 — earlier in many states — the IEP must include TRANSITION PLANNING: measurable goals for life after school (work, training, independent living) and the services to get there, built around the student\'s own stated interests. The student should be invited to these meetings; it is their future being planned.',
        'WANT TO READ THE ACTUAL RULE? Every right above comes from a written regulation you are allowed to read yourself. The Education Law Navigator in STEAM Lab shows the verbatim text of IDEA Part B and Section 504 — searchable, date-stamped, with federal and state rules side by side. Nothing in it is paraphrased.'
      ]
    },
    {
      id: 'help-readlaw',
      title: 'Read the actual regulation',
      evidence: null,
      body: 'Every right on the card above is written down somewhere public, and you are allowed to read it. AlloFlow\'s Education Law Navigator carries the full published text of IDEA Part B and Section 504, pulled from the federal eCFR and stamped with the date it was retrieved — evaluations at § 300.301, prior written notice at § 300.503, independent evaluations at § 300.502, discipline and manifestation at § 300.530. Nothing there is paraphrased. When a meeting turns on what the rule says, reading the sentence together is often faster than arguing about it.'
    },
    {
      id: 'help-meeting',
      title: 'Walking into the meeting',
      evidence: null,
      body: 'The parents who leave IEP and 504 meetings satisfied tend to arrive the same way: with a one-page picture of their child (strengths first, then concerns, then what helps at home), two or three specific questions written down, and the understanding that the first meeting is a conversation, not a verdict. Use the checklist below to build your own prep list — it saves with this tool, and you can rebuild it before every meeting.'
    },
    {
      id: 'help-crisis',
      title: 'If it is a crisis',
      evidence: null,
      body: 'For thoughts of self-harm or suicide: call or text 988 (Suicide & Crisis Lifeline) — available 24/7. For concerns about abuse: Childhelp National Child Abuse Hotline, 1-800-422-4453. To find state and local services of every kind — food, housing, counseling, respite — dial 211 or visit 211.org; it is the national router to what exists where you live. AlloFlow\'s SEL Hub carries these same crisis lines inside its student-facing activities, on purpose: safety information bears repeating. None of this replaces emergency services — for immediate danger, call 911.'
    }
  ];
  // Meeting-prep checklist: check items off; persists with the tool state.
  var M9_CHECKLIST = [
    { id: 'p1', text: 'One-page snapshot of my child: strengths FIRST, then concerns, then what helps at home' },
    { id: 'p2', text: 'My top 2-3 questions, written down (it is easy to blank in the room)' },
    { id: 'p3', text: 'Copies of anything relevant: report cards, outside evaluations, work samples' },
    { id: 'p4', text: 'My request history: when I asked for what, in writing, and any responses' },
    { id: 'p5', text: 'Asked who will BE at the meeting, and invited anyone I want with me' },
    { id: 'p6', text: 'Decided what a good outcome looks like to me before walking in' },
    { id: 'p7', text: 'Reminder to self: I can ask for plain language, and I can ask for time to think before signing' },
    { id: 'p8', text: 'I have the procedural-safeguards document (or asked for it) and know my disagreement options' }
  ];

  function srAnnounce(msg) {
    try {
      var lr = document.getElementById('allo-live-parentinglab');
      if (lr) { lr.textContent = ''; lr.textContent = msg; }
    } catch (_) {}
  }

  // ── Pure Developmental Effect-Size & Evidence Precision Engine ──
  function _plErf(x) {
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * ax);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return sign * y;
  }
  function normalCdf(z) {
    var v = Number(z);
    if (!isFinite(v)) return v > 0 ? 1 : 0;
    return 0.5 * (1 + _plErf(v / Math.SQRT2));
  }
  function normalPdf(z) {
    var v = Number(z);
    if (!isFinite(v)) return 0;
    return Math.exp(-0.5 * v * v) / Math.sqrt(2 * Math.PI);
  }

  var PL_EVIDENCE_PRESETS = [
    { id: 'null_myth', label: 'No Effect (d=0.00)', cohenD: 0.0, sampleN: 240, evidenceTier: 'popular' },
    { id: 'small_meta', label: 'Small Assoc. (d=0.20)', cohenD: 0.2, sampleN: 600, evidenceTier: 'meta' },
    { id: 'mod_rct', label: 'PCIT / PMT (d=0.50)', cohenD: 0.5, sampleN: 160, evidenceTier: 'rct' },
    { id: 'large_rct', label: 'Targeted RCT (d=0.80)', cohenD: 0.8, sampleN: 120, evidenceTier: 'rct' }
  ];

  function computeEffectSizeOverlap(opts) {
    opts = (opts && typeof opts === 'object') ? opts : {};
    var rawD = Number(opts.cohenD);
    var d = isFinite(rawD) ? Math.max(-3, Math.min(3, rawD)) : 0.5;
    var rawN = Number(opts.sampleN);
    var sampleN = (isFinite(rawN) && rawN >= 4) ? Math.round(rawN) : 120;
    var tierKey = String(opts.evidenceTier || 'rct').toLowerCase();
    if (!BADGES[tierKey]) tierKey = 'rct';
    var tierMeta = BADGES[tierKey];

    // Exact distributional identities
    var u3 = normalCdf(d);
    var cles = normalCdf(d / Math.SQRT2);
    var overlap = 2 * normalCdf(-Math.abs(d) / 2);
    var nonOverlap = Math.max(0, 1 - overlap);

    // Hedges-Olkin SE(d) for balanced two-group design n1 = n2 = N/2:
    // SE(d) = sqrt((4 + d^2 / 2) / N) — scales strictly as 1 / sqrt(N).
    var se = Math.sqrt((4 + (d * d) / 2) / sampleN);
    var z95 = 1.959963984540054;
    var ci95HalfWidth = z95 * se;
    var ci95Width = 2 * ci95HalfWidth;
    var ci95Low = d - ci95HalfWidth;
    var ci95High = d + ci95HalfWidth;
    var spansZero = ci95Low <= 0 && ci95High >= 0;

    var magnitude = Math.abs(d) < 0.1 ? 'negligible' : (Math.abs(d) < 0.35 ? 'small' : (Math.abs(d) < 0.65 ? 'moderate' : 'large'));
    var minX = Math.min(-3.5, d - 3.5);
    var maxX = Math.max(3.5, d + 3.5);
    var steps = 60;
    var controlCurve = [];
    var treatmentCurve = [];
    for (var i = 0; i <= steps; i++) {
      var x = minX + (maxX - minX) * (i / steps);
      controlCurve.push({ x: x, y: normalPdf(x) });
      treatmentCurve.push({ x: x, y: normalPdf(x - d) });
    }

    return {
      cohenD: d,
      sampleN: sampleN,
      evidenceTier: tierKey,
      evidenceLabel: tierMeta.label,
      evidenceMeaning: tierMeta.meaning,
      u3: u3,
      u3Pct: u3 * 100,
      cles: cles,
      clesPct: cles * 100,
      overlap: overlap,
      overlapPct: overlap * 100,
      nonOverlap: nonOverlap,
      nonOverlapPct: nonOverlap * 100,
      standardError: se,
      ci95HalfWidth: ci95HalfWidth,
      ci95Width: ci95Width,
      ci95Low: ci95Low,
      ci95High: ci95High,
      spansZero: spansZero,
      magnitude: magnitude,
      xRange: [minX, maxX],
      controlCurve: controlCurve,
      treatmentCurve: treatmentCurve
    };
  }

  function _plClampedDpr() {
    var raw = (typeof window !== 'undefined' && typeof window.devicePixelRatio === 'number' && isFinite(window.devicePixelRatio))
      ? window.devicePixelRatio : 1;
    return Math.max(1, Math.min(2.5, raw));
  }

  function _plIsReducedMotion(propRM) {
    if (propRM === true) return true;
    try {
      if (typeof document !== 'undefined') {
        if (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('reduce-motion')) return true;
        if (document.body && document.body.classList && document.body.classList.contains('reduce-motion')) return true;
        if (typeof document.querySelector === 'function' && document.querySelector('.reduce-motion')) return true;
      }
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq && mq.matches) return true;
      }
    } catch (_) {}
    return false;
  }

  function _plStemPalette(isDark, isContrast) {
    var themeName = isContrast ? 'contrast' : (isDark ? 'dark' : 'light');
    var p = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
      ? window.AlloStemTheme.palette(themeName) : null;
    if (isContrast) {
      return {
        panel: (p && p.panel) || '#000000',
        canvas: (p && p.canvas) || '#000000',
        ink: (p && p.ink) || '#ffffff',
        muted: (p && p.muted) || '#fde047',
        border: (p && p.border) || '#ffff00',
        buttonBg: (p && p.buttonBg) || '#000000',
        buttonText: (p && p.buttonText) || '#00ff00',
        ctrl: '#00ffff', treat: '#ffff00', overlapFill: 'rgba(0,255,0,0.28)', ciCol: '#00ff00', grid: '#333333'
      };
    }
    if (isDark) {
      return {
        panel: (p && p.panel) || '#0f172a',
        canvas: (p && p.canvas) || '#020617',
        ink: (p && p.ink) || '#f8fafc',
        muted: (p && p.muted) || '#94a3b8',
        border: (p && p.border) || '#334155',
        buttonBg: (p && p.buttonBg) || '#1e293b',
        buttonText: (p && p.buttonText) || '#f8fafc',
        ctrl: '#38bdf8', treat: '#fb7185', overlapFill: 'rgba(167,139,250,0.28)', ciCol: '#34d399', grid: '#1e293b'
      };
    }
    return {
      panel: (p && p.panel) || '#f8fafc',
      canvas: (p && p.canvas) || '#ffffff',
      ink: (p && p.ink) || '#0f172a',
      muted: (p && p.muted) || '#475569',
      border: (p && p.border) || '#cbd5e1',
      buttonBg: (p && p.buttonBg) || '#f1f5f9',
      buttonText: (p && p.buttonText) || '#0f172a',
      ctrl: '#0284c7', treat: '#be123c', overlapFill: 'rgba(124,58,237,0.20)', ciCol: '#047857', grid: '#e2e8f0'
    };
  }

  function ParentingEvidenceCanvas(props) {
    var React = (props && props.React) || (typeof window !== 'undefined' && window.React);
    if (!React) return null;
    var h = React.createElement;
    var isContrast = !!(props && props.isContrast);
    var isDark = !isContrast && !!(props && props.isDark);
    var propRM = !!(props && props.reduceMotion);
    var pal = _plStemPalette(isDark, isContrast);

    var stD = React.useState(0.5); var cohenD = stD[0], setCohenD = stD[1];
    var stN = React.useState(160); var sampleN = stN[0], setSampleN = stN[1];
    var stTier = React.useState('rct'); var tier = stTier[0], setTier = stTier[1];
    var stBoxW = React.useState(520); var boxW = stBoxW[0], setBoxW = stBoxW[1];
    var stDesc = React.useState(''); var gaDesc = stDesc[0], setGaDesc = stDesc[1];
    var stStep = React.useState(0); var stepIdx = stStep[0], setStepIdx = stStep[1];
    var stPlay = React.useState(false); var isSonifying = stPlay[0], setIsSonifying = stPlay[1];
    var stAnim = React.useState(false); var animating = stAnim[0], setAnimating = stAnim[1];
    var stMorph = React.useState(1); var morphT = stMorph[0], setMorphT = stMorph[1];

    var wrapRef = React.useRef(null);
    var canvasRef = React.useRef(null);

    var stats = computeEffectSizeOverlap({ cohenD: cohenD, sampleN: sampleN, evidenceTier: tier });
    var gaSamples = stats.treatmentCurve.filter(function (_, idx) { return idx % 3 === 0; }).map(function (pt, idx) {
      return { x: Number(pt.x.toFixed(2)), y: Number(pt.y.toFixed(3)), label: 'z=' + pt.x.toFixed(1) };
    });

    React.useEffect(function () {
      var el = wrapRef.current;
      if (!el) return undefined;
      var measure = function () {
        var w = el.clientWidth || 520;
        setBoxW(Math.max(260, Math.min(820, Math.round(w))));
      };
      measure();
      var RO = (typeof ResizeObserver === 'function')
        ? ResizeObserver
        : ((typeof window !== 'undefined' && typeof window.ResizeObserver === 'function') ? window.ResizeObserver : null);
      if (RO) {
        var ro = new RO(measure);
        ro.observe(el);
        return function () { ro.disconnect(); };
      }
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', measure);
        return function () { window.removeEventListener('resize', measure); };
      }
      return undefined;
    }, []);

    React.useEffect(function () {
      if (!animating) return undefined;
      if (_plIsReducedMotion(propRM) || (typeof document !== 'undefined' && document.hidden)) {
        setMorphT(1);
        setAnimating(false);
        return undefined;
      }
      var rafId = null;
      var t0 = null;
      var tick = function (now) {
        if (_plIsReducedMotion(propRM) || (typeof document !== 'undefined' && document.hidden)) {
          setMorphT(1);
          setAnimating(false);
          return;
        }
        if (t0 === null) t0 = now;
        var prog = Math.min(1, (now - t0) / 1100);
        setMorphT(prog);
        if (prog < 1) rafId = window.requestAnimationFrame(tick);
        else setAnimating(false);
      };
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setMorphT(1);
        setAnimating(false);
      }
      return function () {
        if (rafId != null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(rafId);
        }
      };
    }, [animating, propRM]);

    React.useEffect(function () {
      var canvas = canvasRef.current;
      if (!canvas) return;
      var cssW = Math.max(260, boxW);
      var cssH = 248;
      var dpr = _plClampedDpr();
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      canvas.setAttribute('data-hidpi-dpr', String(dpr));
      var ctx2 = canvas.getContext && canvas.getContext('2d');
      if (!ctx2 || typeof ctx2.fillRect !== 'function' || typeof ctx2.beginPath !== 'function' || typeof ctx2.stroke !== 'function' || typeof ctx2.arc !== 'function') return;
      if (typeof ctx2.setTransform === 'function') ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx2.fillStyle = pal.canvas;
      ctx2.fillRect(0, 0, cssW, cssH);

      var effD = cohenD * Math.max(0, Math.min(1, morphT));
      var cur = computeEffectSizeOverlap({ cohenD: effD, sampleN: sampleN, evidenceTier: tier });
      var padL = 28, padR = 20, baseY = 176, topY = 26;
      var plotW = cssW - padL - padR;
      var xMin = cur.xRange[0], xMax = cur.xRange[1];
      var toX = function (x) { return padL + ((x - xMin) / Math.max(0.1, xMax - xMin)) * plotW; };
      var toY = function (y) { return baseY - (y / 0.42) * (baseY - topY); };

      // Grid & baseline
      ctx2.strokeStyle = pal.grid;
      ctx2.lineWidth = 1;
      for (var gx = Math.ceil(xMin); gx <= Math.floor(xMax); gx++) {
        var px = toX(gx);
        ctx2.beginPath();
        if (typeof ctx2.moveTo === 'function') ctx2.moveTo(px, topY);
        if (typeof ctx2.lineTo === 'function') ctx2.lineTo(px, baseY);
        ctx2.stroke();
      }
      ctx2.strokeStyle = pal.muted;
      ctx2.lineWidth = 1.4;
      ctx2.beginPath();
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(padL, baseY);
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(cssW - padR, baseY);
      ctx2.stroke();

      // Overlap area fill: min(pdf(x), pdf(x - d))
      ctx2.fillStyle = pal.overlapFill;
      ctx2.beginPath();
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(toX(cur.controlCurve[0].x), baseY);
      for (var oi = 0; oi < cur.controlCurve.length; oi++) {
        var ox = cur.controlCurve[oi].x;
        var oy = Math.min(cur.controlCurve[oi].y, cur.treatmentCurve[oi].y);
        if (typeof ctx2.lineTo === 'function') ctx2.lineTo(toX(ox), toY(oy));
      }
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(toX(cur.controlCurve[cur.controlCurve.length - 1].x), baseY);
      if (typeof ctx2.closePath === 'function') ctx2.closePath();
      if (typeof ctx2.fill === 'function') ctx2.fill();

      // Control curve N(0,1)
      ctx2.strokeStyle = pal.ctrl;
      ctx2.lineWidth = 2.4;
      ctx2.beginPath();
      cur.controlCurve.forEach(function (pt, idx) {
        if (idx === 0 && typeof ctx2.moveTo === 'function') ctx2.moveTo(toX(pt.x), toY(pt.y));
        else if (typeof ctx2.lineTo === 'function') ctx2.lineTo(toX(pt.x), toY(pt.y));
      });
      ctx2.stroke();

      // Treatment/Comparison curve N(d,1)
      ctx2.strokeStyle = pal.treat;
      ctx2.lineWidth = 2.6;
      ctx2.beginPath();
      cur.treatmentCurve.forEach(function (pt, idx) {
        if (idx === 0 && typeof ctx2.moveTo === 'function') ctx2.moveTo(toX(pt.x), toY(pt.y));
        else if (typeof ctx2.lineTo === 'function') ctx2.lineTo(toX(pt.x), toY(pt.y));
      });
      ctx2.stroke();

      // Mean markers
      if (typeof ctx2.save === 'function') ctx2.save();
      if (typeof ctx2.setLineDash === 'function') ctx2.setLineDash([4, 3]);
      ctx2.strokeStyle = pal.ctrl;
      ctx2.beginPath();
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(toX(0), topY);
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(toX(0), baseY);
      ctx2.stroke();
      ctx2.strokeStyle = pal.treat;
      ctx2.beginPath();
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(toX(effD), topY);
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(toX(effD), baseY);
      ctx2.stroke();
      if (typeof ctx2.restore === 'function') ctx2.restore();

      // 95% CI precision bar under axis (width ~ 1 / sqrt(N))
      var ciY = 214;
      var ciLeft = toX(cur.ci95Low);
      var ciRight = toX(cur.ci95High);
      ctx2.strokeStyle = pal.ciCol;
      ctx2.lineWidth = 3;
      ctx2.beginPath();
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(ciLeft, ciY);
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(ciRight, ciY);
      ctx2.stroke();
      ctx2.beginPath();
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(ciLeft, ciY - 6);
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(ciLeft, ciY + 6);
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(ciRight, ciY - 6);
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(ciRight, ciY + 6);
      ctx2.stroke();
      ctx2.fillStyle = pal.treat;
      ctx2.beginPath();
      ctx2.arc(toX(effD), ciY, 4.5, 0, Math.PI * 2);
      if (typeof ctx2.fill === 'function') ctx2.fill();

      // Stepped sample indicator
      if (gaSamples.length > 0) {
        var sp = gaSamples[stepIdx % gaSamples.length];
        ctx2.strokeStyle = pal.ink;
        ctx2.lineWidth = 2;
        ctx2.beginPath();
        ctx2.arc(toX(sp.x), toY(sp.y), 6, 0, Math.PI * 2);
        ctx2.stroke();
      }

      if (typeof ctx2.fillText === 'function') {
        ctx2.fillStyle = pal.ink;
        ctx2.font = 'bold 11px system-ui, sans-serif';
        ctx2.fillText('Overlap ' + cur.overlapPct.toFixed(1) + '% \u00B7 U\u2083 ' + cur.u3Pct.toFixed(1) + '% \u00B7 CLES ' + cur.clesPct.toFixed(1) + '%', padL, 16);
        ctx2.fillStyle = pal.muted;
        ctx2.font = '11px system-ui, sans-serif';
        ctx2.fillText('95% CI [' + cur.ci95Low.toFixed(2) + ', ' + cur.ci95High.toFixed(2) + '] (N=' + sampleN + ', width=' + cur.ci95Width.toFixed(2) + ')', padL, 238);
      }
    }, [boxW, cohenD, sampleN, tier, morphT, stepIdx, isDark, isContrast]);

    var getGA = function () {
      return (typeof window !== 'undefined' && ((window.StemLab && window.StemLab._graphAccess) || window.__alloGraphAccess)) || null;
    };
    var handleDescribe = function () {
      var ga = getGA();
      var summary = 'Cohen d = ' + stats.cohenD.toFixed(2) + ' (' + stats.evidenceLabel + '), U3 = ' + stats.u3Pct.toFixed(1) + '%, CLES = ' + stats.clesPct.toFixed(1) + '%, overlap = ' + stats.overlapPct.toFixed(1) + '%, 95% CI width = ' + stats.ci95Width.toFixed(2) + ' at N = ' + stats.sampleN + '.';
      if (ga && typeof ga.describeGraph === 'function') {
        var r = ga.describeGraph(gaSamples, { name: 'Effect-size overlap curve', xLabel: 'z-score', yLabel: 'density' });
        if (r && r.text) summary = r.text + ' ' + summary;
      }
      setGaDesc(summary);
      if (ga && typeof ga.announceNow === 'function') ga.announceNow(summary, props && props.announceToSR);
      else if (props && typeof props.announceToSR === 'function') props.announceToSR(summary);
    };
    var handleSonify = function () {
      var ga = getGA();
      if (!ga || typeof ga.sonifyPlan !== 'function' || typeof ga.playPlan !== 'function') {
        setGaDesc('Audio sonification helper unavailable in this environment.');
        return;
      }
      if (isSonifying && typeof ga.stop === 'function') {
        ga.stop();
        setIsSonifying(false);
        return;
      }
      var plan = ga.sonifyPlan(gaSamples, { name: 'Effect-size distribution' });
      ga.playPlan(plan, { key: 'parenting-effect-overlap' });
      setIsSonifying(true);
    };
    var handleStepKeyDown = function (e) {
      var ga = getGA();
      if (ga && typeof ga.stepperKeyDown === 'function') {
        ga.stepperKeyDown(e, {
          points: gaSamples,
          index: stepIdx,
          onMove: function (nextIdx) {
            setStepIdx(nextIdx);
            var pt = gaSamples[nextIdx];
            var msg = pt && typeof ga.pointText === 'function' ? ga.pointText(pt) : ('Point ' + (nextIdx + 1));
            setGaDesc(msg);
            if (typeof ga.announceNow === 'function') ga.announceNow(msg, props && props.announceToSR);
          }
        });
      }
    };

    var btnStyle = function (active) {
      return {
        minHeight: 44,
        padding: '8px 12px',
        borderRadius: 8,
        border: '1px solid ' + (active ? pal.treat : pal.border),
        background: active ? pal.overlapFill : pal.buttonBg,
        color: pal.buttonText,
        fontWeight: 700,
        fontSize: 12,
        cursor: 'pointer'
      };
    };

    return h('section', {
      'data-pl-evidence-lab': 'true',
      'aria-labelledby': 'pl-evidence-lab-heading',
      style: {
        background: pal.panel,
        color: pal.ink,
        border: '1px solid ' + pal.border,
        borderRadius: 14,
        padding: 14,
        marginBottom: 16
      }
    },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 } },
        h('div', null,
          h('h3', { id: 'pl-evidence-lab-heading', style: { margin: 0, fontSize: 15, fontWeight: 800, color: pal.ink } },
            'Effect-Size Overlap & Evidence Precision Explorer'),
          h('p', { id: 'pl-evidence-lab-caption', style: { margin: '2px 0 0', fontSize: 12, color: pal.muted } },
            'Group-average distributions (never a family score): d = ' + stats.cohenD.toFixed(2) + ' \u00B7 Overlap ' + stats.overlapPct.toFixed(1) + '% \u00B7 U\u2083 ' + stats.u3Pct.toFixed(1) + '% \u00B7 CLES ' + stats.clesPct.toFixed(1) + '%')
        ),
        h('button', {
          type: 'button',
          'data-pl-evidence-animate': 'true',
          style: btnStyle(animating),
          onClick: function () { setMorphT(0); setAnimating(true); }
        }, 'Animate Shift 0 \u2192 d')
      ),
      h('div', { ref: wrapRef, style: { width: '100%', overflow: 'hidden', borderRadius: 10, border: '1px solid ' + pal.border, background: pal.canvas } },
        h('canvas', {
          ref: canvasRef,
          role: 'img',
          'aria-labelledby': 'pl-evidence-lab-heading',
          'aria-describedby': 'pl-evidence-lab-caption',
          'data-pl-evidence-canvas': 'true',
          style: { display: 'block', width: '100%', height: 248 }
        })
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 } },
        PL_EVIDENCE_PRESETS.map(function (p) {
          var active = Math.abs(cohenD - p.cohenD) < 0.01 && sampleN === p.sampleN && tier === p.evidenceTier;
          return h('button', {
            key: p.id,
            type: 'button',
            'data-pl-evidence-preset': p.id,
            'aria-pressed': active ? 'true' : 'false',
            style: btnStyle(active),
            onClick: function () { setCohenD(p.cohenD); setSampleN(p.sampleN); setTier(p.evidenceTier); setMorphT(1); setAnimating(false); }
          }, p.label);
        })
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginTop: 10 } },
        h('div', null,
          h('label', { htmlFor: 'pl-cohen-d', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } },
            'Effect Size Cohen\u2019s d = ' + cohenD.toFixed(2)),
          h('input', {
            id: 'pl-cohen-d', type: 'range', min: -1.2, max: 1.5, step: 0.05, value: cohenD,
            style: { width: '100%' },
            onChange: function (e) { setCohenD(Number(e.target.value)); setMorphT(1); }
          })
        ),
        h('div', null,
          h('label', { htmlFor: 'pl-sample-n', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } },
            'Sample Size N = ' + sampleN + ' (95% CI width ' + stats.ci95Width.toFixed(2) + ')'),
          h('input', {
            id: 'pl-sample-n', type: 'range', min: 20, max: 2000, step: 20, value: sampleN,
            style: { width: '100%' },
            onChange: function (e) { setSampleN(Number(e.target.value)); }
          })
        )
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 } },
        Object.keys(BADGES).map(function (tk) {
          return h('button', {
            key: tk,
            type: 'button',
            'aria-pressed': tier === tk ? 'true' : 'false',
            style: btnStyle(tier === tk),
            onClick: function () { setTier(tk); }
          }, BADGES[tk].short);
        })
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 } },
        h('button', { type: 'button', 'data-pl-ga-describe': 'true', style: btnStyle(false), onClick: handleDescribe }, 'Describe Graph'),
        h('button', { type: 'button', 'data-pl-ga-sonify': 'true', 'aria-pressed': isSonifying ? 'true' : 'false', style: btnStyle(isSonifying), onClick: handleSonify }, isSonifying ? 'Stop Audio' : 'Sonify Curves'),
        h('button', {
          type: 'button',
          'data-pl-ga-step': 'true',
          style: btnStyle(false),
          onKeyDown: handleStepKeyDown,
          onClick: function () {
            var next = (stepIdx + 1) % Math.max(1, gaSamples.length);
            setStepIdx(next);
            var pt = gaSamples[next];
            if (pt) setGaDesc('Stepped to ' + pt.label + ': density ' + pt.y.toFixed(3));
          }
        }, 'Step Curve (Arrows)')
      ),
      gaDesc ? h('p', { 'data-pl-ga-description': 'true', role: 'status', 'aria-live': 'polite', style: { margin: '8px 0 0', fontSize: 12, color: pal.ink } }, gaDesc) : null
    );
  }

  var _PARENTING_LAB_PURE = Object.freeze({
    computeEffectSizeOverlap: computeEffectSizeOverlap,
    normalCdf: normalCdf,
    normalPdf: normalPdf,
    ParentingEvidenceCanvas: ParentingEvidenceCanvas,
    EVIDENCE_PRESETS: PL_EVIDENCE_PRESETS
  });
  try { window.__alloParentingLabPure = _PARENTING_LAB_PURE; } catch (_) {}

  (function() {
    if (typeof document === 'undefined' || document.getElementById('allo-live-parentinglab')) return;
    var lr = document.createElement('div');
    lr.id = 'allo-live-parentinglab';
    lr.setAttribute('aria-live', 'polite');
    lr.setAttribute('aria-atomic', 'true');
    lr.setAttribute('role', 'status');
    lr.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(lr);
  })();

  window.StemLab.registerTool('parentingLab', {
    themeMode: 'native',
    _engine: _PARENTING_LAB_PURE,
    icon: '🫂',
    label: 'Science of Parenting Lab',
    desc: 'What the parenting literature actually says — and how to tell its strongest claims from its weakest. Warmth and structure as two dials (not four boxes), with a strength-of-evidence badge on every claim: RCT-supported, meta-analytic association, culturally moderated, or popular-but-not-supported. Strengths-based and non-diagnostic. Sister tool to BehaviorLab and Learning Lab.',
    color: 'rose',
    category: 'science',
    questHooks: [
      { id: 'pl_read_m1', label: 'Read all five Warmth & Structure cards', icon: '📖', check: function(d) { var m = (d && d.readCards) || {}; return ['two-dials', 'four-corners', 'causation', 'culture', 'so-what'].every(function(id) { return m[id]; }); }, progress: function(d) { var m = (d && d.readCards) || {}; return ['two-dials', 'four-corners', 'causation', 'culture', 'so-what'].filter(function(id) { return m[id]; }).length + '/5 cards'; } },
      { id: 'pl_dials', label: 'Rate 4 vignettes on both dials', icon: '🎛️', check: function(d) { var m = (d && d.dialsDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].correct === true; }).length >= 4; }, progress: function(d) { var m = (d && d.dialsDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].correct === true; }).length + '/4 vignettes'; } },
      { id: 'pl_serves', label: 'Return 4 serves in the Serve & Return studio', icon: '🤝', check: function(d) { var m = (d && d.servesDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].kind === 'return'; }).length >= 4; }, progress: function(d) { var m = (d && d.servesDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].kind === 'return'; }).length + '/4 serves'; } },
      { id: 'pl_skills', label: 'Tag 5 moves with the right shared skill', icon: '🧪', check: function(d) { var m = (d && d.movesDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].correct === true; }).length >= 5; }, progress: function(d) { var m = (d && d.movesDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].correct === true; }).length + '/5 moves'; } },
      { id: 'pl_pride', label: 'Label 6 lines of the play-session transcript', icon: '🗣️', check: function(d) { var m = (d && d.prideDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].correct === true; }).length >= 6; }, progress: function(d) { var m = (d && d.prideDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].correct === true; }).length + '/6 lines'; } },
      { id: 'pl_abc', label: 'Tag the function in 4 home scenes', icon: '🔁', check: function(d) { var m = (d && d.abcDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].correct === true; }).length >= 4; }, progress: function(d) { var m = (d && d.abcDone) || {}; return Object.keys(m).filter(function(k) { return m[k] && m[k].correct === true; }).length + '/4 scenes'; } }
    ],
    render: function(ctx) {
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData || {};
      var setLabToolData = ctx.setToolData;
      var setStemLabTool = ctx.setStemLabTool;
      var announceToSR = (typeof ctx.announceToSR === 'function') ? ctx.announceToSR : srAnnounce;
      var awardXP = function(n, why) { if (ctx.awardXP) ctx.awardXP('parentingLab', n, why); };
      var isContrast = !!(ctx.isContrast || ctx.theme === 'contrast');
      var isDark = !isContrast && !!(ctx.isDark || ctx.theme === 'dark');
      var astPal = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
        ? window.AlloStemTheme.palette(isContrast ? 'contrast' : (isDark ? 'dark' : 'light')) : null;

      var d = labToolData.parentingLab || {};
      function setPL(patch) {
        if (typeof setLabToolData !== 'function') return;
        setLabToolData(function(prev) {
          var prior = (prev && prev.parentingLab) || {};
          return Object.assign({}, prev, { parentingLab: Object.assign({}, prior, patch) });
        });
      }

      function stopPLSpeech() {
        try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
        try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
      }
      function speakPLCard(cardId, text) {
        var isStopping = d.speakingCardId === cardId;
        stopPLSpeech();
        if (isStopping) {
          setPL({ speakingCardId: null });
          announceToSR(__alloT('stem.parentingLab.speech_stopped_sr', 'Read aloud stopped.'));
          return;
        }
        if (typeof window !== 'undefined' && (window.__alloGlobalMuted || window._alloGlobalMute)) {
          setPL({ speakingCardId: null });
          announceToSR(__alloT('stem.parentingLab.audio_muted_sr', 'Audio is muted.'));
          return;
        }
        var clear = function() {
          if (typeof setLabToolData !== 'function') return;
          setLabToolData(function(prev) {
            var prior = (prev && prev.parentingLab) || {};
            if (prior.speakingCardId !== cardId) return prev;
            return Object.assign({}, prev, { parentingLab: Object.assign({}, prior, { speakingCardId: null }) });
          });
        };
        setPL({ speakingCardId: cardId });
        try {
          if (typeof ctx.handleSpeak === 'function') {
            var r = ctx.handleSpeak(text, 'pl:' + cardId);
            if (r && typeof r.then === 'function') r.then(clear, clear);
            return;
          }
          if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
            var p = window.AlloSpeechPlayer.speak(text, { onEnd: clear });
            if (p && typeof p.then === 'function') p.then(clear, clear);
            return;
          }
          if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
            var utt = new window.SpeechSynthesisUtterance(text);
            utt.onend = clear;
            utt.onerror = clear;
            window.speechSynthesis.speak(utt);
            return;
          }
        } catch (_) {}
        announceToSR(text);
        clear();
      }

      var view = d.view || 'menu';           // 'menu' | 'm1' | 'm2' | 'm3'
      var readCards = d.readCards || {};      // cardId -> true (all modules share the map; ids are unique)
      var dialsDone = d.dialsDone || {};      // vignetteId -> { warmth, structure, correct }
      var dialsCurrent = d.dialsCurrent || 0; // index into M1_VIGNETTES
      var dialsPick = d.dialsPick || {};      // in-progress { warmth, structure }
      var servesDone = d.servesDone || {};    // serveId -> { pick, kind }
      var servesCurrent = d.servesCurrent || 0;
      var movesDone = d.movesDone || {};      // moveId -> { pick, correct }
      var movesCurrent = d.movesCurrent || 0;

      // Palette — calm, warm; readable in light, dark, and high-contrast hosts.
      var pal = isContrast
        ? { text: (astPal && astPal.ink) || '#ffffff', muted: (astPal && astPal.muted) || '#e5e7eb', card: '#000000', border: (astPal && astPal.border) || '#ffff00', panel: (astPal && astPal.panel) || '#000000', accent: '#ffff00', btn: '#ffff00', btnText: '#000000' }
        : isDark
          ? { text: (astPal && astPal.ink) || '#f1f5f9', muted: (astPal && astPal.muted) || '#94a3b8', card: 'rgba(244,63,94,0.07)', border: 'rgba(244,63,94,0.25)', panel: (astPal && astPal.panel) || 'rgba(15,23,42,0.6)', accent: '#fb7185', btn: '#be123c', btnText: '#ffffff' }
          : { text: (astPal && astPal.ink) || '#1e293b', muted: (astPal && astPal.muted) || '#475569', card: 'rgba(244,63,94,0.05)', border: 'rgba(244,63,94,0.25)', panel: (astPal && astPal.surface) || '#ffffff', accent: '#be123c', btn: '#be123c', btnText: '#ffffff' };

      function badgeChip(key, size) {
        var b = BADGES[key]; if (!b) return null;
        return h('span', {
          className: 'inline-flex items-center gap-1 rounded-full font-bold',
          style: { color: isDark ? (b.colorDark || b.color) : b.color, background: b.bg, border: '1px solid ' + b.border, padding: size === 'sm' ? '2px 8px' : '3px 10px', fontSize: '12px' },
          title: b.meaning
        }, b.label);
      }

      // ── Review-gate banner: visible until the SME pass clears it ──
      var reviewBanner = h('div', {
        role: 'note',
        className: 'rounded-xl px-4 py-2.5 mb-4 text-xs font-bold',
        style: { background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.4)', color: isDark ? '#fcd34d' : '#92400e' }
      }, __alloT('stem.parentingLab.review_banner', 'All nine modules drafted; expert content review in progress (PARENTING_LAB_SPEC.md). The IEP/504 section in Module 9 awaits its final line-edit.'));

      var backBtn = h('button', { type: 'button',
        onClick: function() {
          if (view === 'menu') { if (typeof setStemLabTool === 'function') setStemLabTool(null); }
          else { setPL({ view: 'menu' }); announceToSR(__alloT('stem.parentingLab.back_menu_sr', 'Back to the Parenting Lab menu.')); }
        },
        className: 'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold border transition-colors motion-reduce:transition-none',
        style: { background: pal.panel, borderColor: pal.border, color: pal.text },
        'aria-label': view === 'menu' ? __alloT('stem.parentingLab.back_tools', 'Back to STEAM Lab tools') : __alloT('stem.parentingLab.back_menu', 'Back to Parenting Lab menu')
      }, view === 'menu' ? '← ' + __alloT('stem.parentingLab.tools', 'Tools') : '← ' + __alloT('stem.parentingLab.menu', 'Menu'));

      // ── The badge legend — teachable on its own ──
      function badgeLegend() {
        return h('details', { 'data-parentinglab-badge-legend': 'true', className: 'rounded-2xl p-4 mb-4', style: { background: pal.card, border: '1px solid ' + pal.border } },
          h('summary', { className: 'cursor-pointer select-none text-sm font-black', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined, listStylePosition: 'inside' } }, __alloT('stem.parentingLab.legend_title', 'How to read the badges')),
          h('div', { className: 'mt-2' },
            h('p', { className: 'text-xs mb-3', style: { color: pal.muted } }, __alloT('stem.parentingLab.legend_sub', 'Every claim in this lab carries one. Parenting advice rarely tells you which tier it comes from — that is the skill this tool teaches.')),
            h('div', { className: 'grid gap-2 sm:grid-cols-2' },
              Object.keys(BADGES).map(function(k) {
                var b = BADGES[k];
                return h('div', { key: k, className: 'flex flex-col gap-1 rounded-xl p-3', style: { background: pal.panel, border: '1px solid ' + pal.border } },
                  badgeChip(k),
                  h('span', { className: 'text-[0.6875rem] leading-snug', style: { color: pal.muted } }, b.meaning)
                );
              })
            )
          )
        );
      }

      // Shared card list — same details/summary markup for every module.
      var xpGiven = d.xpGiven || {};
      function markCardReadIn(cards, cardId, xpLabel) {
        if (readCards[cardId]) return;
        var next = Object.assign({}, readCards); next[cardId] = true;
        var all = cards.every(function(c) { return next[c.id]; });
        var xpKey = 'cards:' + xpLabel;
        if (all && !xpGiven[xpKey]) {
          var nextXp = Object.assign({}, xpGiven); nextXp[xpKey] = true;
          setPL({ readCards: next, xpGiven: nextXp });
          awardXP(10, xpLabel);
          announceToSR(__alloT('stem.parentingLab.cards_done_generic_sr', 'All cards in this module read.'));
        } else {
          setPL({ readCards: next });
        }
      }
      function contentCardList(cards, xpLabel) {
        return h('div', { className: 'space-y-3 mb-6' },
          cards.map(function(c) {
            var open = !!readCards[c.id];
            var ev = EVIDENCE[c.evidence] || {};
            return h('details', {
              key: c.id,
              open: open || undefined,
              className: 'rounded-2xl overflow-hidden',
              style: { background: pal.panel, border: '1px solid ' + pal.border },
              onToggle: function(e) { if (e.target.open) markCardReadIn(cards, c.id, xpLabel); }
            },
              h('summary', { className: 'cursor-pointer px-4 py-3 flex items-center justify-between gap-2 flex-wrap font-bold text-sm', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
                h('span', null, (open ? '✓ ' : '') + c.title),
                ev.badge ? badgeChip(ev.badge, 'sm') : null
              ),
              h('div', { className: 'px-4 pb-4' },
                // body may be a string or an array of paragraphs (rights lists
                // and other enumerations read badly as one wall of text).
                (Array.isArray(c.body) ? c.body : [c.body]).map(function(par, pi) {
                  return h('p', { key: pi, className: 'text-sm leading-relaxed' + (pi > 0 ? ' mt-2' : ''), style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } }, par);
                }),
                // Guidance cards (practical how-to, e.g., meeting prep) carry no
                // evidence entry on purpose — a source line would imply one study
                // "proves" what is really synthesized practice guidance.
                ev.source ? h('p', { className: 'text-[0.6875rem] mt-2 font-semibold', style: { color: pal.muted } }, __alloT('stem.parentingLab.source', 'Source') + ': ' + ev.source + ' — ' + ev.note) : null,
                h('div', { className: 'mt-3 flex justify-end' },
                  h('button', {
                    type: 'button',
                    'data-pl-speak': c.id,
                    'aria-pressed': d.speakingCardId === c.id,
                    style: d.speakingCardId === c.id
                      ? { background: pal.btn, color: pal.btnText, borderColor: pal.btn, minHeight: 44 }
                      : { background: pal.card, color: pal.text, borderColor: pal.border, minHeight: 44 },
                    onClick: function() {
                      var bodyText = Array.isArray(c.body) ? c.body.join(' ') : String(c.body || '');
                      speakPLCard(c.id, c.title + '. ' + bodyText);
                    },
                    className: 'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none'
                  }, d.speakingCardId === c.id ? ('⏹ ' + __alloT('stem.parentingLab.stop_btn', 'Stop')) : ('🔊 ' + __alloT('stem.parentingLab.listen_btn', 'Listen')))
                )
              )
            );
          })
        );
      }
      function moduleHeader(title) {
        return h('div', { className: 'flex items-center gap-3 flex-wrap mb-3' }, backBtn, h('h2', { className: 'text-lg font-black' }, title));
      }
      function cardsRead(cards) { return cards.filter(function(c) { return readCards[c.id]; }).length; }

      // ─────────────── MENU ───────────────
      if (view === 'menu') {
        var m1Done = cardsRead(M1_CARDS) >= M1_CARDS.length && Object.keys(dialsDone).length >= 4;
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          h('div', { className: 'flex items-center gap-3 flex-wrap mb-3' },
            backBtn,
            h('h2', { className: 'text-xl font-black' }, '🫂 ' + __alloT('stem.parentingLab.title', 'Science of Parenting Lab')),
            m1Done && h('span', { className: 'text-[0.6875rem] font-bold rounded-full px-2 py-0.5', style: { background: 'rgba(5,150,105,0.15)', color: '#059669', border: '1px solid rgba(5,150,105,0.4)' } }, __alloT('stem.parentingLab.m1_done', 'Module 1 complete'))
          ),
          h('p', { className: 'text-sm mb-4', style: { color: pal.muted } },
            __alloT('stem.parentingLab.intro', 'What the parenting literature actually says, with the strength of each claim labeled honestly. Built to be strengths-based: nothing here diagnoses or scores your family — education, not clinical or legal advice.')),
          h('div', {
            role: 'note',
            'data-parentinglab-audience': 'true',
            className: 'rounded-xl px-4 py-3 mb-4 text-sm',
            style: { background: pal.card, border: '1px solid ' + pal.border, color: pal.text }
          },
            h('p', { className: 'font-bold mb-1' }, __alloT('stem.parentingLab.audience_title', 'For parents, caregivers and students')),
            h('p', { className: 'mb-1' }, __alloT('stem.parentingLab.audience_parents', 'Parents and caregivers: the modules speak to you directly ("your child").')),
            h('p', null, __alloT('stem.parentingLab.audience_students', 'Students: read "your child" as "a child". This is the research on how children grow and what helps them, useful for babysitting, helping with siblings, psychology or child-development class, understanding your own family, and someday your own kids. The IEP and 504 module explains rights you have too.'))
          ),
          reviewBanner,
          badgeLegend(),
          h(ParentingEvidenceCanvas, { React: React, isDark: isDark, isContrast: isContrast, reduceMotion: !!ctx.reduceMotion, announceToSR: announceToSR }),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm1' }); announceToSR(__alloT('stem.parentingLab.m1_open_sr', 'Opened module one: warmth and structure.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '🎛️ ' + __alloT('stem.parentingLab.m1_title', 'M1 — Warmth & Structure: the two dials')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M1_CARDS) + '/' + M1_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(dialsDone).length + '/' + M1_VIGNETTES.length + ' ' + __alloT('stem.parentingLab.vignettes', 'vignettes'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m1_teaser', 'The two dimensions under the famous four styles — and why "correlates with" is doing heavy lifting.'))
          ),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm2' }); announceToSR(__alloT('stem.parentingLab.m2_open_sr', 'Opened module two: attachment.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '🤝 ' + __alloT('stem.parentingLab.m2_title', 'M2 — Attachment: the theory vs. the brand')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M2_CARDS) + '/' + M2_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(servesDone).length + '/' + M2_SERVES.length + ' ' + __alloT('stem.parentingLab.serves', 'serves'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m2_teaser', 'Bowlby and Ainsworth vs. the lifestyle brand that borrowed their name — plus the Serve & Return studio.'))
          ),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm3' }); announceToSR(__alloT('stem.parentingLab.m3_open_sr', 'Opened module three: the R C T core.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '🧪 ' + __alloT('stem.parentingLab.m3_title', 'M3 — The RCT core')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M3_CARDS) + '/' + M3_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(movesDone).length + '/' + M3_MOVES.length + ' ' + __alloT('stem.parentingLab.moves', 'moves'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m3_teaser', 'PCIT, Incredible Years, PMT — the five skills they all share, and time-out said honestly.'))
          ),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm4' }); announceToSR(__alloT('stem.parentingLab.m4_open_sr', 'Opened module four: PRIDE skills studio.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '🗣️ ' + __alloT('stem.parentingLab.m4_title', 'M4 — PRIDE Skills Studio')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M4_CARDS) + '/' + M4_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(d.prideDone || {}).length + '/' + M4_UTTERANCES.length + ' ' + __alloT('stem.parentingLab.lines', 'lines'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m4_teaser', 'Five minutes where the child is the boss — label a play session line by line.'))
          ),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm5' }); announceToSR(__alloT('stem.parentingLab.m5_open_sr', 'Opened module five: A B C at home.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '🔁 ' + __alloT('stem.parentingLab.m5_title', 'M5 — ABC at Home')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M5_CARDS) + '/' + M5_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(d.abcDone || {}).length + '/' + M5_SCENES.length + ' ' + __alloT('stem.parentingLab.scenes', 'scenes'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m5_teaser', 'The checkout-line tantrum analyzed, the extinction burst, and the escalation trap that trains everyone.'))
          ),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm6' }); announceToSR(__alloT('stem.parentingLab.m6_open_sr', 'Opened module six: discipline evidence.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '⚖️ ' + __alloT('stem.parentingLab.m6_title', 'M6 — Discipline: what the evidence says')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M6_CARDS) + '/' + M6_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(d.claimsDone || {}).length + '/' + M6_CLAIMS.length + ' ' + __alloT('stem.parentingLab.claims', 'claims'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m6_teaser', 'The spanking consensus, what to use instead, reward charts done right, and the ratio.'))
          ),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm7' }); announceToSR(__alloT('stem.parentingLab.m7_open_sr', 'Opened module seven: myths versus literature.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '🔍 ' + __alloT('stem.parentingLab.m7_title', 'M7 — Myths vs. literature')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M7_CARDS) + '/' + M7_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(d.mythsDone || {}).length + '/' + M7_CLAIMS.length + ' ' + __alloT('stem.parentingLab.claims', 'claims'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m7_teaser', 'Praise junkies, screen-time panic, self-esteem, birth order — badge the claims yourself.'))
          ),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm8' }); announceToSR(__alloT('stem.parentingLab.m8_open_sr', 'Opened module eight: adolescents.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '🧭 ' + __alloT('stem.parentingLab.m8_title', 'M8 — Adolescents: autonomy and staying in the room')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M8_CARDS) + '/' + M8_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(d.stanceDone || {}).length + '/' + M8_SCENES.length + ' ' + __alloT('stem.parentingLab.scenes', 'scenes'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m8_teaser', 'The monitoring plot twist: knowledge flows from relationship, not surveillance.'))
          ),
          h('button', { type: 'button',
            onClick: function() { setPL({ view: 'm9' }); announceToSR(__alloT('stem.parentingLab.m9_open_sr', 'Opened module nine: getting help and partnering with school.')); },
            className: 'w-full text-left rounded-2xl p-4 mb-3 transition-all motion-reduce:transition-none hover:shadow-md',
            style: { background: pal.panel, border: '2px solid ' + pal.border, color: pal.text }
          },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap' },
              h('span', { className: 'font-black text-base' }, '🤲 ' + __alloT('stem.parentingLab.m9_title', 'M9 — When to seek help + partnering with school')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.accent } },
                cardsRead(M9_CARDS) + '/' + M9_CARDS.length + ' ' + __alloT('stem.parentingLab.cards', 'cards') + ' · ' + Object.keys(d.prepDone || {}).length + '/' + M9_CHECKLIST.length + ' ' + __alloT('stem.parentingLab.prep', 'prep items'))
            ),
            h('p', { className: 'text-xs mt-1', style: { color: pal.muted } },
              __alloT('stem.parentingLab.m9_teaser', 'Red flags as four dials, therapy names decoded, IEP/504 in plain English, and the meeting-prep checklist.'))
          )
        );
      }

      // ─────────────── M2 — Attachment ───────────────
      if (view === 'm2') {
        var sv = M2_SERVES[servesCurrent];
        var svDone = sv && servesDone[sv.id];
        function pickServe(optId) {
          if (!sv || svDone) return;
          var opt = null;
          for (var i = 0; i < sv.options.length; i++) if (sv.options[i].id === optId) opt = sv.options[i];
          if (!opt) return;
          var next = Object.assign({}, servesDone);
          next[sv.id] = { pick: optId, kind: opt.kind };
          setPL({ servesDone: next });
          if (opt.kind === 'return') awardXP(5, 'Serve returned');
          announceToSR(opt.kind === 'return'
            ? __alloT('stem.parentingLab.serve_return_sr', 'That is a return. Explanation shown below.')
            : __alloT('stem.parentingLab.serve_miss_sr', 'That one ends the rally. Explanation shown below.'));
        }
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          moduleHeader('🤝 ' + __alloT('stem.parentingLab.m2_title', 'M2 — Attachment: the theory vs. the brand')),
          reviewBanner,
          contentCardList(M2_CARDS, 'All attachment cards read'),
          h('div', { className: 'rounded-2xl p-4', style: { background: pal.card, border: '2px solid ' + pal.border } },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap mb-2' },
              h('h3', { className: 'text-sm font-black', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } }, '🤝 ' + __alloT('stem.parentingLab.serves_title', 'Serve & Return studio')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.muted } }, (servesCurrent + 1) + ' / ' + M2_SERVES.length)
            ),
            h('p', { className: 'text-xs mb-3', style: { color: pal.muted } },
              __alloT('stem.parentingLab.serves_sub', 'Each scene is a serve. Pick the response that returns it. Misses are universal in every family — this is practice, not scoring.')),
            sv && h('div', { className: 'rounded-xl p-3 mb-3 text-sm leading-relaxed font-semibold', style: { background: pal.panel, border: '1px solid ' + pal.border, color: pal.text } }, sv.serve),
            sv && h('div', { className: 'flex flex-col gap-2 mb-3' },
              sv.options.map(function(o) {
                var picked = svDone && svDone.pick === o.id;
                var isReturn = o.kind === 'return';
                var revealStyle = svDone
                  ? (isReturn
                    ? { background: 'rgba(5,150,105,0.1)', borderColor: 'rgba(5,150,105,0.5)', color: pal.text }
                    : (picked ? { background: 'rgba(245,158,11,0.1)', borderColor: 'rgba(245,158,11,0.5)', color: pal.text } : { background: pal.panel, borderColor: pal.border, color: pal.muted }))
                  : { background: pal.panel, borderColor: pal.border, color: pal.text };
                return h('button', {
                  key: o.id, type: 'button',
                  disabled: !!svDone,
                  onClick: function() { pickServe(o.id); },
                  className: 'text-left rounded-xl px-3 py-2 text-sm border-2 transition-colors motion-reduce:transition-none disabled:cursor-default',
                  style: revealStyle
                }, (svDone && isReturn ? '✓ ' : '') + o.text);
              })
            ),
            sv && svDone && h('div', null,
              h('div', { className: 'rounded-xl p-3 text-xs leading-relaxed mb-3', style: { background: pal.panel, border: '1px solid ' + pal.border, color: pal.text } }, sv.why),
              servesCurrent < M2_SERVES.length - 1
                ? h('button', { type: 'button', onClick: function() { setPL({ servesCurrent: servesCurrent + 1 }); }, className: 'rounded-lg px-4 py-2 text-xs font-black text-white', style: { background: pal.btn } }, __alloT('stem.parentingLab.serves_next', 'Next serve →'))
                : h('p', { className: 'text-xs font-bold', style: { color: pal.accent } }, __alloT('stem.parentingLab.serves_done', 'All serves played. Repair counts as a return served late — and the RCT core module turns this loop into daily skills.'))
            )
          )
        );
      }

      // Generic tag-quiz panel — one mechanic serving M3 (skills), M4 (PRIDE
      // labeler) and M5 (function analyzer): a scene, option chips, reveal, next.
      // cfg: { icon, title, sub, groupLabel, items:[{id, prompt, answer, why}],
      //        options:[{id,label}], doneKey, curKey, nextText, doneText, xpLabel,
      //        cards (the module's card list, cleared by "Reset this module") }
      // XP is paid once per item (xpGiven), so retries and restarts cannot farm it.
      function tagQuiz(cfg) {
        var doneMap = d[cfg.doneKey] || {};
        var cur = d[cfg.curKey] || 0;
        var it = cfg.items[cur];
        var itDone = it && doneMap[it.id];
        var xpGiven = d.xpGiven || {};
        function pickOpt(optId) {
          if (!it || itDone) return;
          var correct = it.answer === optId;
          var next = Object.assign({}, doneMap);
          next[it.id] = { pick: optId, correct: correct };
          var patch = {}; patch[cfg.doneKey] = next;
          var xpKey = cfg.doneKey + ':' + it.id;
          var payXP = correct && !xpGiven[xpKey];
          if (payXP) { var xg = Object.assign({}, xpGiven); xg[xpKey] = true; patch.xpGiven = xg; }
          setPL(patch);
          if (payXP) awardXP(5, cfg.xpLabel);
          announceToSR(correct
            ? __alloT('stem.parentingLab.tag_hit_sr', 'Correct tag. Explanation shown below.')
            : __alloT('stem.parentingLab.tag_miss_sr', 'Different tag than intended. Explanation shown below.'));
        }
        function nextItem() { var patch = {}; patch[cfg.curKey] = cur + 1; setPL(patch); }
        function retryItem() {
          if (!it) return;
          var next = Object.assign({}, doneMap); delete next[it.id];
          var patch = {}; patch[cfg.doneKey] = next;
          setPL(patch);
          announceToSR(__alloT('stem.parentingLab.tag_retry_sr', 'Answer cleared. Choose again.'));
        }
        function restartQuiz() {
          var patch = {}; patch[cfg.doneKey] = {}; patch[cfg.curKey] = 0;
          setPL(patch);
          announceToSR(__alloT('stem.parentingLab.quiz_restart_sr', 'Quiz restarted from the first item.'));
        }
        function resetModule() {
          var rc = Object.assign({}, readCards);
          (cfg.cards || []).forEach(function(c) { delete rc[c.id]; });
          var patch = { readCards: rc }; patch[cfg.doneKey] = {}; patch[cfg.curKey] = 0;
          setPL(patch);
          announceToSR(__alloT('stem.parentingLab.module_reset_sr', 'Module reset. Cards closed and quiz cleared.'));
        }
        var hasProgress = Object.keys(doneMap).length > 0 || cur > 0 || (cfg.cards || []).some(function(c) { return readCards[c.id]; });
        var secondaryBtn = { background: pal.panel, border: '1px solid ' + pal.border, color: pal.text };
        return h('div', { className: 'rounded-2xl p-4', style: { background: pal.card, border: '2px solid ' + pal.border } },
          h('div', { className: 'flex items-center justify-between gap-2 flex-wrap mb-2' },
            h('h3', { className: 'text-sm font-black', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } }, cfg.icon + ' ' + cfg.title),
            h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.muted } }, (cur + 1) + ' / ' + cfg.items.length)
          ),
          h('p', { className: 'text-xs mb-3', style: { color: pal.muted } }, cfg.sub),
          it && h('div', { className: 'rounded-xl p-3 mb-3 text-sm leading-relaxed', style: { background: pal.panel, border: '1px solid ' + pal.border, color: pal.text } }, it.prompt),
          it && h('div', { role: 'group', 'aria-label': cfg.groupLabel, className: 'flex flex-wrap gap-2 mb-3' },
            cfg.options.map(function(s) {
              var picked = itDone && itDone.pick === s.id;
              var isAnswer = it.answer === s.id;
              var style = itDone
                ? (isAnswer
                  ? { background: 'rgba(5,150,105,0.15)', borderColor: 'rgba(5,150,105,0.55)', color: pal.text }
                  : (picked ? { background: 'rgba(245,158,11,0.12)', borderColor: 'rgba(245,158,11,0.5)', color: pal.text } : { background: pal.panel, borderColor: pal.border, color: pal.muted }))
                : { background: pal.panel, borderColor: pal.border, color: pal.text };
              return h('button', {
                key: s.id, type: 'button',
                disabled: !!itDone,
                onClick: function() { pickOpt(s.id); },
                className: 'rounded-lg px-3 py-1.5 text-xs font-bold border-2 transition-colors motion-reduce:transition-none disabled:cursor-default',
                style: style
              }, (itDone && isAnswer ? '✓ ' : '') + s.label);
            })
          ),
          it && itDone && h('div', null,
            h('div', { className: 'rounded-xl p-3 text-xs leading-relaxed mb-3', style: { background: pal.panel, border: '1px solid ' + pal.border, color: pal.text } }, it.why),
            h('div', { className: 'flex flex-wrap items-center gap-2' },
              cur < cfg.items.length - 1
                ? h('button', { type: 'button', onClick: nextItem, className: 'rounded-lg px-4 py-2 text-xs font-black text-white', style: { background: pal.btn } }, cfg.nextText)
                : h('p', { className: 'text-xs font-bold', style: { color: pal.accent } }, cfg.doneText),
              !itDone.correct && h('button', { type: 'button', onClick: retryItem, className: 'rounded-lg px-4 py-2 text-xs font-black border', style: secondaryBtn }, '↺ ' + __alloT('stem.parentingLab.try_again', 'Try again')),
              cur >= cfg.items.length - 1 && h('button', { type: 'button', onClick: restartQuiz, className: 'rounded-lg px-4 py-2 text-xs font-black border', style: secondaryBtn }, '↺ ' + __alloT('stem.parentingLab.restart_quiz', 'Restart quiz'))
            )
          ),
          hasProgress && h('div', { className: 'mt-3 pt-3', style: { borderTop: '1px solid ' + pal.border } },
            h('button', { type: 'button', onClick: resetModule, className: 'rounded-lg px-3 py-1.5 text-xs font-bold border', style: { background: 'transparent', borderColor: pal.border, color: pal.muted } }, __alloT('stem.parentingLab.reset_module', 'Reset this module (cards and quiz)'))
          )
        );
      }

      // ─────────────── M3 — The RCT core ───────────────
      if (view === 'm3') {
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          moduleHeader('🧪 ' + __alloT('stem.parentingLab.m3_title', 'M3 — The RCT core')),
          reviewBanner,
          contentCardList(M3_CARDS, 'All RCT core cards read'),
          tagQuiz({
            icon: '🏷️', title: __alloT('stem.parentingLab.moves_title', 'Tag the skill'),
            sub: __alloT('stem.parentingLab.moves_sub', 'Each scene shows one concrete parent move from the trial-supported programs. Which shared skill is it?'),
            groupLabel: __alloT('stem.parentingLab.moves_group', 'Choose the skill'),
            items: M3_MOVES.map(function(m) { return { id: m.id, prompt: m.text, answer: m.skill, why: m.why }; }),
            options: M3_SKILLS, cards: M3_CARDS, doneKey: 'movesDone', curKey: 'movesCurrent', xpLabel: 'Skill tagged',
            nextText: __alloT('stem.parentingLab.moves_next', 'Next move →'),
            doneText: __alloT('stem.parentingLab.moves_done', 'All moves tagged. These five skills are the trial-supported core — small, practicable, and learnable by anyone.')
          })
        );
      }

      // ─────────────── M4 — PRIDE Skills Studio ───────────────
      if (view === 'm4') {
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          moduleHeader('🗣️ ' + __alloT('stem.parentingLab.m4_title', 'M4 — PRIDE Skills Studio')),
          reviewBanner,
          contentCardList(M4_CARDS, 'All PRIDE cards read'),
          tagQuiz({
            icon: '🎬', title: __alloT('stem.parentingLab.pride_title', 'Label the play session'),
            sub: __alloT('stem.parentingLab.pride_sub', 'A five-minute block session, one parent line at a time. Tag each line as a PRIDE skill or one of the three avoids. The avoids are normal parenting everywhere else — special time just practices switching them off.'),
            groupLabel: __alloT('stem.parentingLab.pride_group', 'Choose the label'),
            items: M4_UTTERANCES.map(function(u) {
              return { id: u.id, answer: u.answer, why: u.why,
                prompt: h('span', null, h('em', { style: { color: pal.muted } }, u.child + ' '), h('strong', null, u.parent)) };
            }),
            options: M4_LABELS, cards: M4_CARDS, doneKey: 'prideDone', curKey: 'prideCurrent', xpLabel: 'Utterance labeled',
            nextText: __alloT('stem.parentingLab.pride_next', 'Next line →'),
            doneText: __alloT('stem.parentingLab.pride_done', 'Transcript labeled. Five minutes of this daily is the opening move of the trial-supported programs — and the deposit the ABC module spends.')
          })
        );
      }

      // ─────────────── M5 — ABC at Home ───────────────
      if (view === 'm5') {
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          moduleHeader('🔁 ' + __alloT('stem.parentingLab.m5_title', 'M5 — ABC at Home')),
          reviewBanner,
          contentCardList(M5_CARDS, 'All ABC cards read'),
          tagQuiz({
            icon: '🔎', title: __alloT('stem.parentingLab.abc_title', 'What job is the behavior doing?'),
            sub: __alloT('stem.parentingLab.abc_sub', 'Read each scene as an ABC: what sets the stage, what the child does, what the behavior earns. Then tag the job. Remember the fifth card: a function is a description, not a verdict.'),
            groupLabel: __alloT('stem.parentingLab.abc_group', 'Choose the function'),
            items: M5_SCENES.map(function(s) { return { id: s.id, prompt: s.text, answer: s.answer, why: s.why }; }),
            options: M5_FUNCTIONS, cards: M5_CARDS, doneKey: 'abcDone', curKey: 'abcCurrent', xpLabel: 'Function tagged',
            nextText: __alloT('stem.parentingLab.abc_next', 'Next scene →'),
            doneText: __alloT('stem.parentingLab.abc_done', 'All scenes analyzed. BehaviorLab teaches this science with full rigor; the School Behavior Toolkit shows the school side of the same triangle.')
          })
        );
      }

      // ─────────────── M6 — Discipline ───────────────
      if (view === 'm6') {
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          moduleHeader('⚖️ ' + __alloT('stem.parentingLab.m6_title', 'M6 — Discipline: what the evidence says')),
          reviewBanner,
          contentCardList(M6_CARDS, 'All discipline cards read'),
          tagQuiz({
            icon: '🏅', title: __alloT('stem.parentingLab.claims_title', 'Tier the claims yourself'),
            sub: __alloT('stem.parentingLab.claims_sub', 'This module IS the badge system in action. Place each claim on the evidence tier it deserves.'),
            groupLabel: __alloT('stem.parentingLab.claims_group', 'Choose the evidence tier'),
            items: M6_CLAIMS.map(function(c) { return { id: c.id, prompt: c.text, answer: c.answer, why: c.why }; }),
            options: M6_BADGE_OPTIONS, cards: M6_CARDS, doneKey: 'claimsDone', curKey: 'claimsCurrent', xpLabel: 'Claim tiered',
            nextText: __alloT('stem.parentingLab.claims_next', 'Next claim →'),
            doneText: __alloT('stem.parentingLab.claims_done', 'All claims tiered. That skill — asking "which tier is this?" before "should I do this?" — is the one this lab most wants to send home.')
          })
        );
      }

      // ─────────────── M7 — Myths vs. literature ───────────────
      if (view === 'm7') {
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          moduleHeader('🔍 ' + __alloT('stem.parentingLab.m7_title', 'M7 — Myths vs. literature')),
          reviewBanner,
          contentCardList(M7_CARDS, 'All myth cards read'),
          tagQuiz({
            icon: '🃏', title: __alloT('stem.parentingLab.myths_title', 'Badge the claim'),
            sub: __alloT('stem.parentingLab.myths_sub', 'Headlines never carry evidence badges. Practice adding them yourself.'),
            groupLabel: __alloT('stem.parentingLab.myths_group', 'Choose the evidence tier'),
            items: M7_CLAIMS.map(function(c) { return { id: c.id, prompt: c.text, answer: c.answer, why: c.why }; }),
            options: M6_BADGE_OPTIONS, cards: M7_CARDS, doneKey: 'mythsDone', curKey: 'mythsCurrent', xpLabel: 'Myth badged',
            nextText: __alloT('stem.parentingLab.myths_next', 'Next claim →'),
            doneText: __alloT('stem.parentingLab.myths_done', 'All claims badged. The pattern to keep: vivid and universal is not the same as true.')
          })
        );
      }

      // ─────────────── M8 — Adolescents ───────────────
      if (view === 'm8') {
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          moduleHeader('🧭 ' + __alloT('stem.parentingLab.m8_title', 'M8 — Adolescents: autonomy and staying in the room')),
          reviewBanner,
          contentCardList(M8_CARDS, 'All adolescent cards read'),
          tagQuiz({
            icon: '🚪', title: __alloT('stem.parentingLab.stance_title', 'Support, control, or abdication?'),
            sub: __alloT('stem.parentingLab.stance_sub', 'Tag each response with the stance it embodies. Autonomy support keeps both the limit AND the relationship.'),
            groupLabel: __alloT('stem.parentingLab.stance_group', 'Choose the stance'),
            items: M8_SCENES.map(function(s) { return { id: s.id, prompt: s.text, answer: s.answer, why: s.why }; }),
            options: M8_STANCES, cards: M8_CARDS, doneKey: 'stanceDone', curKey: 'stanceCurrent', xpLabel: 'Stance tagged',
            nextText: __alloT('stem.parentingLab.stance_next', 'Next scene →'),
            doneText: __alloT('stem.parentingLab.stance_done', 'All scenes tagged. The through-line since Module 2: the relationship is the channel everything else travels on.')
          })
        );
      }

      // ─────────────── M9 — Help + school ───────────────
      if (view === 'm9') {
        var prepDone = d.prepDone || {};
        function togglePrep(itemId) {
          var next = Object.assign({}, prepDone);
          if (next[itemId]) delete next[itemId]; else next[itemId] = true;
          var count = Object.keys(next).length;
          if (count === M9_CHECKLIST.length && !xpGiven['m9:prep']) {
            var nextXp = Object.assign({}, xpGiven); nextXp['m9:prep'] = true;
            setPL({ prepDone: next, xpGiven: nextXp });
            awardXP(10, 'Meeting prep complete');
            announceToSR(__alloT('stem.parentingLab.prep_done_sr', 'Every prep item checked. You are ready for the meeting.'));
          } else {
            setPL({ prepDone: next });
          }
        }
        return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
          moduleHeader('🤲 ' + __alloT('stem.parentingLab.m9_title', 'M9 — When to seek help + partnering with school')),
          reviewBanner,
          contentCardList(M9_CARDS, 'All help-and-school cards read'),
          h('div', { className: 'rounded-2xl p-4', style: { background: pal.card, border: '2px solid ' + pal.border } },
            h('div', { className: 'flex items-center justify-between gap-2 flex-wrap mb-2' },
              h('h3', { className: 'text-sm font-black', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } }, '📋 ' + __alloT('stem.parentingLab.prep_title', 'Meeting-prep checklist')),
              h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.muted } }, Object.keys(prepDone).length + ' / ' + M9_CHECKLIST.length)
            ),
            h('p', { className: 'text-xs mb-3', style: { color: pal.muted } },
              __alloT('stem.parentingLab.prep_sub', 'Check items as you prepare. This list saves with the tool — reset it before each new meeting by unchecking.')),
            // Citations saved from the Law Navigator. Stored in a NEUTRAL
            // shared slice (_alloCitations) rather than inside either tool's
            // own state, so neither tool owns the other's data.
            (function() {
              var cites = (labToolData && Array.isArray(labToolData._alloCitations)) ? labToolData._alloCitations.filter(function(c) { return c && typeof c === 'object'; }) : [];
              if (!cites.length) return null;
              return h('div', { className: 'rounded-xl p-3 mb-3', style: { background: pal.panel, border: '1px solid ' + pal.border } },
                h('div', { className: 'text-xs font-black mb-1', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
                  '📌 ' + __alloT('stem.parentingLab.saved_rules', 'Rules I want to ask about')),
                h('p', { className: 'text-[0.6875rem] mb-2', style: { color: pal.muted } },
                  __alloT('stem.parentingLab.saved_rules_sub', 'Saved from the Education Law Navigator. Bring the citation, not a paraphrase.')),
                cites.map(function(c, i) {
                  return h('div', { key: i, className: 'text-[0.75rem] mb-1', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
                    h('strong', null, c.citation || (c.short + ' § ' + c.section)),
                    c.heading ? h('span', { style: { color: pal.muted } }, ' — ' + String(c.heading).replace(/^§\s*[\d.]+\s*/, '').slice(0, 70)) : null);
                })
              );
            })(),
            h('div', { className: 'flex flex-col gap-1.5' },
              M9_CHECKLIST.map(function(item) {
                var on = !!prepDone[item.id];
                return h('button', {
                  key: item.id, type: 'button',
                  role: 'checkbox', 'aria-checked': on,
                  onClick: function() { togglePrep(item.id); },
                  onKeyDown: function(e) { if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePrep(item.id); } },
                  className: 'text-left rounded-xl px-3 py-2 text-sm border-2 transition-colors motion-reduce:transition-none flex items-start gap-2',
                  style: on
                    ? { background: 'rgba(5,150,105,0.1)', borderColor: 'rgba(5,150,105,0.45)', color: pal.text }
                    : { background: pal.panel, borderColor: pal.border, color: pal.text }
                },
                  h('span', { 'aria-hidden': 'true', className: 'font-black', style: { color: on ? '#059669' : pal.muted } }, on ? '☑' : '☐'),
                  h('span', null, item.text)
                );
              })
            ),
            (function() {
              function buildPrepSheet() {
                var cites = (labToolData && Array.isArray(labToolData._alloCitations)) ? labToolData._alloCitations.filter(function(c) { return c && typeof c === 'object'; }) : [];
                var lines = [
                  'School Meeting Prep Checklist (Science of Parenting Lab)',
                  '========================================================',
                  'Completed: ' + Object.keys(prepDone).length + ' / ' + M9_CHECKLIST.length,
                  ''
                ];
                M9_CHECKLIST.forEach(function(item) {
                  lines.push((prepDone[item.id] ? '[x] ' : '[ ] ') + item.text);
                });
                if (cites.length) {
                  lines.push('', 'Saved Citations from Education Law Navigator:');
                  cites.forEach(function(c) {
                    lines.push('- ' + (c.citation || ((c.short || '') + ' § ' + (c.section || ''))) + (c.heading ? (' — ' + String(c.heading).replace(/^§\s*[\d.]+\s*/, '')) : ''));
                  });
                }
                lines.push('', 'Note: Practical meeting-prep checklist for orientation only — not clinical or legal advice.');
                return lines.join('\n');
              }
              return h('div', { className: 'mt-3 pt-3 flex flex-wrap items-center gap-2', style: { borderTop: '1px solid ' + pal.border } },
                h('button', {
                  type: 'button', 'data-pl-prep-export': 'copy',
                  style: { background: pal.panel, borderColor: pal.border, color: pal.text, minHeight: 44 },
                  onClick: function() {
                    var txt = buildPrepSheet();
                    var ok = function() {
                      var msg = __alloT('stem.parentingLab.prep_copied_sr', 'Meeting-prep checklist copied.');
                      setPL({ prepExportNotice: msg });
                      announceToSR(msg);
                    };
                    var fail = function() {
                      var msg = __alloT('stem.parentingLab.prep_copy_fail_sr', 'Clipboard unavailable. Use Download .txt instead.');
                      setPL({ prepExportNotice: msg });
                      announceToSR(msg);
                    };
                    try {
                      var p = (window.StemLab && window.StemLab.writeClipboard || function (value) { return navigator.clipboard.writeText(value); })(txt);
                      if (p && typeof p.then === 'function') p.then(ok, fail);
                      else ok();
                      return;
                    } catch (_) {}
                    fail();
                  },
                  className: 'rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none'
                }, '📋 ' + __alloT('stem.parentingLab.copy_prep', 'Copy prep sheet')),
                h('button', {
                  type: 'button', 'data-pl-prep-export': 'download',
                  style: { background: pal.panel, borderColor: pal.border, color: pal.text, minHeight: 44 },
                  onClick: function() {
                    var txt = buildPrepSheet();
                    try {
                      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof document !== 'undefined') {
                        var blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
                        var url = URL.createObjectURL(blob);
                        var a = document.createElement('a');
                        a.href = url;
                        a.download = 'school-meeting-prep-checklist.txt';
                        var okD = false;
                        try {
                          document.body.appendChild(a);
                          a.click();
                          okD = true;
                        } finally {
                          if (a.parentNode) a.parentNode.removeChild(a);
                          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 1500 : 0);
                        }
                        var msg = __alloT('stem.parentingLab.prep_downloaded_sr', 'Meeting-prep checklist downloaded (.txt).');
                        setPL({ prepExportNotice: msg });
                        announceToSR(msg);
                        return;
                      }
                    } catch (_) {}
                    var failMsg = __alloT('stem.parentingLab.prep_download_fail_sr', 'Download unavailable in this environment.');
                    setPL({ prepExportNotice: failMsg });
                    announceToSR(failMsg);
                  },
                  className: 'rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none'
                }, '⬇ ' + __alloT('stem.parentingLab.download_prep', 'Download .txt')),
                Object.keys(prepDone).length > 0 && h('button', {
                  type: 'button',
                  style: { background: 'transparent', borderColor: pal.border, color: pal.muted, minHeight: 44 },
                  onClick: function() {
                    var msg = __alloT('stem.parentingLab.prep_reset_sr', 'Checklist cleared for your next meeting.');
                    setPL({ prepDone: {}, prepExportNotice: msg });
                    announceToSR(msg);
                  },
                  className: 'rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none'
                }, '↺ ' + __alloT('stem.parentingLab.reset_prep', 'Reset checklist')),
                typeof d.prepExportNotice === 'string' && d.prepExportNotice && h('span', { role: 'status', 'aria-live': 'polite', className: 'text-xs font-bold', style: { color: pal.accent } }, d.prepExportNotice)
              );
            })()
          )
        );
      }

      // ─────────────── M1 ───────────────
      function pickDial(dial, value) {
        var next = Object.assign({}, dialsPick); next[dial] = value;
        setPL({ dialsPick: next });
      }

      function submitVignette() {
        var v = M1_VIGNETTES[dialsCurrent]; if (!v) return;
        if (!dialsPick.warmth || !dialsPick.structure) return;
        var correct = (v.warmth === 'depends')
          ? (dialsPick.warmth === 'depends' && dialsPick.structure === 'depends')
          : (dialsPick.warmth === v.warmth && dialsPick.structure === v.structure);
        var next = Object.assign({}, dialsDone);
        next[v.id] = { warmth: dialsPick.warmth, structure: dialsPick.structure, correct: correct };
        setPL({ dialsDone: next, dialsRevealed: true });
        if (correct) awardXP(5, 'Two Dials vignette');
        announceToSR(correct
          ? __alloT('stem.parentingLab.dials_match_sr', 'Your ratings match the intended reading. Explanation shown below.')
          : __alloT('stem.parentingLab.dials_differ_sr', 'Your ratings differ from the intended reading. Explanation shown below.'));
      }

      function nextVignette() {
        setPL({ dialsCurrent: Math.min(dialsCurrent + 1, M1_VIGNETTES.length - 1), dialsPick: {}, dialsRevealed: false });
      }

      function dialPicker(dialKey, dialLabel) {
        var options = [
          { v: 'high', label: __alloT('stem.parentingLab.dial_high', 'High') },
          { v: 'low', label: __alloT('stem.parentingLab.dial_low', 'Low') },
          { v: 'depends', label: __alloT('stem.parentingLab.dial_depends', 'Depends on context') }
        ];
        return h('div', { role: 'radiogroup', 'aria-label': dialLabel, className: 'flex flex-col gap-1.5' },
          h('div', { className: 'text-xs font-black uppercase tracking-wider', style: { color: pal.accent } }, dialLabel),
          h('div', { className: 'flex gap-1.5 flex-wrap' },
            options.map(function(o) {
              var on = dialsPick[dialKey] === o.v;
              return h('button', {
                key: o.v, type: 'button',
                role: 'radio', 'aria-checked': on,
                onClick: function() { pickDial(dialKey, o.v); },
                onKeyDown: function(e) { if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickDial(dialKey, o.v); } },
                className: 'rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors motion-reduce:transition-none',
                style: on
                  ? { background: pal.btn, color: '#fff', borderColor: pal.btn }
                  : { background: pal.panel, color: pal.text, borderColor: pal.border }
              }, o.label);
            })
          )
        );
      }

      var v = M1_VIGNETTES[dialsCurrent];
      var vDone = v && dialsDone[v.id];
      var revealed = !!d.dialsRevealed && vDone;

      return h('div', { className: 'max-w-3xl mx-auto p-4 animate-in fade-in duration-200', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } },
        h('div', { className: 'flex items-center gap-3 flex-wrap mb-3' },
          backBtn,
          h('h2', { className: 'text-lg font-black' }, '🎛️ ' + __alloT('stem.parentingLab.m1_title', 'M1 — Warmth & Structure: the two dials'))
        ),
        reviewBanner,

        // Content cards
        contentCardList(M1_CARDS, 'All Warmth & Structure cards read'),

        // Two Dials interactive
        h('div', { className: 'rounded-2xl p-4', style: { background: pal.card, border: '2px solid ' + pal.border } },
          h('div', { className: 'flex items-center justify-between gap-2 flex-wrap mb-2' },
            h('h3', { className: 'text-sm font-black', style: { color: pal.text, background: isDark ? '#0f172a' : undefined, borderRadius: isDark ? 12 : undefined } }, '🎛️ ' + __alloT('stem.parentingLab.dials_title', 'The Two Dials — rate each scene')),
            h('span', { className: 'text-[0.6875rem] font-bold', style: { color: pal.muted } }, (dialsCurrent + 1) + ' / ' + M1_VIGNETTES.length)
          ),
          h('p', { className: 'text-xs mb-3', style: { color: pal.muted } },
            __alloT('stem.parentingLab.dials_sub', 'Rate warmth and structure separately. The same scene can be high on both — that is the whole point of dials over boxes. One scene is a moment, not a style.')),
          v && h('div', { className: 'rounded-xl p-3 mb-3 text-sm leading-relaxed', style: { background: pal.panel, border: '1px solid ' + pal.border, color: pal.text } }, v.text),
          v && !revealed && h('div', { className: 'flex flex-col gap-3' },
            dialPicker('warmth', __alloT('stem.parentingLab.dial_warmth', 'Warmth (responsiveness)')),
            dialPicker('structure', __alloT('stem.parentingLab.dial_structure', 'Structure (demandingness)')),
            h('button', { type: 'button',
              onClick: submitVignette,
              disabled: !dialsPick.warmth || !dialsPick.structure,
              className: 'self-start rounded-lg px-4 py-2 text-xs font-black text-white disabled:opacity-50',
              style: { background: pal.btn }
            }, __alloT('stem.parentingLab.dials_check', 'Check my reading'))
          ),
          v && revealed && h('div', null,
            h('div', { className: 'rounded-xl p-3 text-xs leading-relaxed mb-3', style: { background: vDone.correct ? 'rgba(5,150,105,0.1)' : 'rgba(245,158,11,0.1)', border: '1px solid ' + (vDone.correct ? 'rgba(5,150,105,0.4)' : 'rgba(245,158,11,0.4)'), color: pal.text } },
              h('div', { className: 'font-black mb-1' }, vDone.correct
                ? __alloT('stem.parentingLab.dials_match', 'Your reading matches the intended one.')
                : __alloT('stem.parentingLab.dials_differ', 'A different reading — which is fine. Here is the intended one:')),
              v.why
            ),
            dialsCurrent < M1_VIGNETTES.length - 1
              ? h('button', { type: 'button', onClick: nextVignette, className: 'rounded-lg px-4 py-2 text-xs font-black text-white', style: { background: pal.btn } }, __alloT('stem.parentingLab.dials_next', 'Next scene →'))
              : h('p', { className: 'text-xs font-bold', style: { color: pal.accent } }, __alloT('stem.parentingLab.dials_done', 'All scenes rated. The RCT core module (in expert review) picks up where the dials leave off: the specific skills with trial evidence.'))
          )
        )
      );
    }
  });

  // Scoped WCAG 1.4.10 / 1.4.12 narrow-viewport reflow guard (<=420px)
  (function () {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-parentingLab-reflow-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-parentingLab-reflow-css';
    st.textContent = '[data-stem-tool-shell="parentingLab"]{overflow-x:clip;max-width:100%}' +
      '@media(max-width:420px){[data-stem-tool-shell="parentingLab"] *{box-sizing:border-box;min-width:0!important;max-width:100%!important;flex-wrap:wrap!important}' +
      '[data-stem-tool-shell="parentingLab"] > *{overflow-x:clip!important}' +
      '[data-stem-tool-shell="parentingLab"] :is(.whitespace-nowrap,button,a,label,span,strong,h1,h2,h3,h4,p,legend,li,summary,div){white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important}' +
      '[data-stem-tool-shell="parentingLab"] :is(.shrink-0,.flex-shrink-0){flex-shrink:1!important}' +
      '[data-stem-tool-shell="parentingLab"] :is(.grid,[style*="grid-template-columns"]){grid-template-columns:minmax(0,1fr)!important}' +
      '[data-stem-tool-shell="parentingLab"] :is(select,input:not([type="checkbox"]):not([type="radio"]),textarea,fieldset){width:100%!important;max-width:100%!important;min-width:0!important}}';
    document.head.appendChild(st);
  })();

})();

}
