// ═══════════════════════════════════════════════════════════════
// stem_tool_papertrail.js — PaperTrail: official documents, decoded
//
// Teaches a transition-age skill that decides real outcomes and is
// almost never taught directly: reading and completing the official
// documents adult life runs on. Job applications, tax withholding,
// leases, medical intake, permits — and the one most students meet
// first without preparation, their own IEP meeting invitation.
//
// WHY IT LOOKS LIKE THIS
//   1. ★★ NEVER REAL DATA. Every practice field is pre-loaded with a
//      FICTIONAL persona (Sam Rivera). The tool teaches, out loud and
//      early, that you do not type your real Social Security number,
//      bank number, or address into a practice tool — or into any form
//      you have not verified. A practice tool that trains students to
//      type real PII into unknown boxes would be teaching the exact
//      habit that gets them scammed.
//   2. Field-by-field DECODING first. Most form failure is not bad
//      handwriting, it is not knowing what a box is asking. Each field
//      carries a plain-language "what they are actually asking".
//   3. DANGER FIELDS are marked. Some boxes cost you something if you
//      fill them in wrongly or at all: SSN on an unverified form, a
//      signature (which is a contract), an initialed arbitration
//      clause, a blank left for someone else to fill in later.
//   4. ASKING FOR HELP is a taught skill, not a fallback. Scripts for
//      "I need a minute to read this" and "can I take this home?" are
//      part of the curriculum, because the pressure to sign now is
//      itself the risk.
//
//   Complements Life Skills Lab (which has a 3-decision Form Navigator
//   mini-game and a contracts reader) rather than duplicating it: this
//   is the full field-level trainer. Pairs with Parenting Lab M9 and
//   the Education Law Navigator on the IEP-invitation document.
//
// Registered tool ID: "paperTrail"
// ═══════════════════════════════════════════════════════════════

window.StemLab = window.StemLab || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); console.log('[StemLab] Registered tool: ' + id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  getRegisteredTools: function() { var self = this; return this._order.map(function(id) { return self._registry[id]; }).filter(Boolean); },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; try { return tool.render(ctx); } catch(e) { console.error('[StemLab] Error rendering ' + id, e); return null; } }
};

if (!(window.StemLab.isRegistered && window.StemLab.isRegistered('paperTrail'))) {

(function() {
  'use strict';

  // ── The fictional practice identity. Everything a student types over
  // is already fake. Deliberately unmistakable: an obviously invented
  // SSN pattern and a 555 phone number.
  var PERSONA = {
    name: 'Sam Rivera',
    dob: '04/12/2008',
    address: '18 Birch Lane, Apt 2, Anytown, ME 04000',
    phone: '(207) 555-0143',
    email: 'sam.rivera.practice@example.com',
    ssn: '000-00-0000',
    school: 'Anytown High School'
  };

  var DOCS = [
    {
      id: 'jobapp', icon: '💼', title: 'Job application',
      blurb: 'The first document most people meet. Half of it is testing whether you can follow instructions.',
      fields: [
        { id: 'j1', label: 'Position applied for', asking: 'Which specific job. "Anything" reads as "I did not read the posting" — name the job on the ad.', answer: PERSONA.name ? 'Grocery clerk (posted 8/2)' : '', kind: 'normal' },
        { id: 'j2', label: 'Legal name', asking: 'Your name exactly as it appears on your ID and Social Security card. Nicknames go in the "preferred name" box if there is one.', answer: 'Sam Rivera', kind: 'normal' },
        { id: 'j3', label: 'Are you legally authorized to work in the United States?', asking: 'A yes/no question about work authorization. It is NOT asking your citizenship status or where you were born — an employer may not ask that here.', answer: 'Yes', kind: 'watch' },
        { id: 'j4', label: 'Social Security Number', asking: 'Employers do need this eventually for payroll — but usually AFTER an offer, on tax paperwork. On a first application, it is reasonable to write "available upon offer".', answer: 'available upon offer', kind: 'danger' },
        { id: 'j5', label: 'Availability', asking: 'The hours you can actually work every week, not the hours you wish you could. Over-promising here is the most common reason a first job ends badly.', answer: 'Mon-Thu after 4pm; Sat all day', kind: 'normal' },
        { id: 'j6', label: 'May we contact your current employer?', asking: 'Whether they may call your boss — who may not know you are job-hunting. "No" is a normal answer and does not count against you.', answer: 'No', kind: 'watch' },
        { id: 'j7', label: 'Signature', asking: 'You are certifying everything above is true. A signature is a promise, and knowingly false statements are grounds for firing later.', answer: 'Sam Rivera', kind: 'danger' }
      ]
    },
    {
      id: 'w4', icon: '🧾', title: 'W-4 tax withholding',
      blurb: 'Not a bill. It tells your employer how much tax to hold back from each paycheck.',
      fields: [
        { id: 'w1', label: 'Step 1(a): Name and address', asking: 'Matches your Social Security card. A mismatch is the most common reason a first paycheck is delayed.', answer: 'Sam Rivera, 18 Birch Lane, Apt 2, Anytown, ME 04000', kind: 'normal' },
        { id: 'w2', label: 'Step 1(b): Social Security Number', asking: 'Here it IS required and appropriate — this is your employer\'s official tax form after you were hired, not a website. Context is what makes an SSN request normal or not.', answer: PERSONA.ssn, kind: 'watch' },
        { id: 'w3', label: 'Step 1(c): Filing status', asking: 'Usually "Single or married filing separately" for a first job. This changes how much is withheld, not how much tax you ultimately owe.', answer: 'Single or married filing separately', kind: 'normal' },
        { id: 'w4f', label: 'Step 2: Multiple jobs', asking: 'Only if you work more than one job at once. Skipping it when it applies is why some people owe money in April.', answer: 'Not applicable (one job)', kind: 'normal' },
        { id: 'w5', label: 'Step 5: Signature', asking: 'Under penalty of perjury. Fill in the form BEFORE signing — never sign a blank form for someone else to complete.', answer: 'Sam Rivera', kind: 'danger' }
      ]
    },
    {
      id: 'lease', icon: '🔑', title: 'Apartment lease',
      blurb: 'The longest thing most people sign before they are 25, and the one most often signed unread.',
      fields: [
        { id: 'l1', label: 'Term (start and end date)', asking: 'Exactly how long you are committed. "Month to month" and "12-month" are very different promises.', answer: '09/01 through 08/31 (12 months)', kind: 'normal' },
        { id: 'l2', label: 'Rent amount and due date', asking: 'The number AND the day. Also look for the late fee and its grace period, which are usually a few lines below.', answer: '$950, due the 1st', kind: 'normal' },
        { id: 'l3', label: 'Security deposit', asking: 'What you pay up front and, crucially, the conditions for getting it back. State law usually limits both the amount and the return deadline.', answer: '$950, returned within 30 days', kind: 'watch' },
        { id: 'l4', label: 'Who is responsible for utilities?', asking: 'Heat in particular. "Tenant pays heat" can be a larger monthly number than the rent difference that made this apartment look cheaper.', answer: 'Tenant pays heat and electric', kind: 'watch' },
        { id: 'l5', label: 'Blank lines in the document', asking: 'Never sign a lease with blanks. Anything empty can be filled in after you sign. Draw a line through unused blanks or write N/A.', answer: 'N/A written through all blanks', kind: 'danger' },
        { id: 'l6', label: 'Signature', asking: 'You are now responsible for the entire term, not just the months you live there. If you cannot explain a clause out loud, do not sign yet.', answer: 'Sam Rivera', kind: 'danger' }
      ]
    },
    {
      id: 'medical', icon: '🏥', title: 'Medical intake',
      blurb: 'Where honesty matters more than looking healthy — this one is protected information.',
      fields: [
        { id: 'm1', label: 'Reason for visit', asking: 'In your own words. "Stomach pain for 3 days, worse after eating" is more useful to a clinician than "sick".', answer: 'Headaches 3x/week for a month', kind: 'normal' },
        { id: 'm2', label: 'Current medications', asking: 'Everything, including things you might not count: birth control, inhalers, supplements, vitamins. Interactions are the reason they ask.', answer: 'None', kind: 'watch' },
        { id: 'm3', label: 'Allergies', asking: 'Medication allergies especially. This box exists to keep you from being given something dangerous.', answer: 'Penicillin', kind: 'watch' },
        { id: 'm4', label: 'Insurance / policy number', asking: 'From your insurance card. If you do not have one, ask about sliding-scale fees rather than skipping care.', answer: 'From card — ask if unsure', kind: 'normal' },
        { id: 'm5', label: 'Consent to release information', asking: 'WHO may be told about your visit. Read this one: it decides whether results go to a parent, a school, or nobody. At 18 this becomes fully your decision.', answer: 'Read before initialing', kind: 'danger' }
      ]
    },
    {
      id: 'permit', icon: '🚗', title: 'Driver permit application',
      blurb: 'A government form: the identity documents are the hard part, not the questions.',
      fields: [
        { id: 'p1', label: 'Proof of identity', asking: 'Usually a birth certificate or passport — the ORIGINAL or a certified copy. A photocopy is normally refused, which is why people get sent home.', answer: 'Certified birth certificate', kind: 'watch' },
        { id: 'p2', label: 'Proof of residency', asking: 'Two documents with your name and address, often a utility bill and a bank letter. Students without bills in their name can usually use a school residency letter — ask first.', answer: 'School residency letter + parent utility bill', kind: 'watch' },
        { id: 'p3', label: 'Parent/guardian signature (under 18)', asking: 'Required if you are a minor, and the adult usually must be present with their own ID. Check before making the trip.', answer: 'Guardian present with ID', kind: 'normal' },
        { id: 'p4', label: 'Medical/vision disclosure', asking: 'Honest answers here protect you. A condition disclosed is usually accommodated; a condition hidden can void the license later.', answer: 'Corrective lenses: yes', kind: 'watch' },
        { id: 'p5', label: 'Certification signature', asking: 'You are swearing the information is true to a government agency. Different weight than a club form.', answer: 'Sam Rivera', kind: 'danger' }
      ]
    },
    {
      id: 'iep', icon: '🏫', title: 'Your IEP meeting invitation',
      blurb: 'If you have an IEP, this arrives before every meeting — and by your teens the meeting is partly yours to run.',
      fields: [
        { id: 'i1', label: 'Date, time, and place', asking: 'Check it against your own schedule. You may ask for a different time; the team is required to try to find a mutually agreeable one.', answer: 'Note it and say if it does not work', kind: 'normal' },
        { id: 'i2', label: 'Purpose of the meeting', asking: 'Tells you what will be decided — annual review, reevaluation, or transition planning. Knowing which one tells you what to prepare.', answer: 'Annual review + transition planning', kind: 'watch' },
        { id: 'i3', label: 'Who is invited', asking: 'The list of people who will be in the room. If transition is on the agenda, YOU should be on this list — it is your plan for life after school.', answer: 'Student invited: yes', kind: 'watch' },
        { id: 'i4', label: 'You may bring someone', asking: 'You and your family may bring anyone with knowledge or expertise about you — a relative, an advocate, a coach. You do not need permission.', answer: 'Bringing: aunt', kind: 'normal' },
        { id: 'i5', label: 'What do you want to say?', asking: 'The part no form asks for. Your goals, what helps, what does not. Rehearsing two sentences beforehand changes these meetings more than anything else on this page.', answer: 'I want to work with animals after graduation', kind: 'watch' }
      ]
    }
  ];

  // Judgment scenarios: pressure, not paperwork. The right answer is
  // usually "slow down", which is exactly what pressure is designed to prevent.
  // Authored ok:true positions are evenly balanced across indices 0, 1, 2 (3 each)
  // and deterministically shuffled per attempt by PAPERTRAIL_ENGINE.shuffleScenarioChoices.
  var SCENARIOS = [
    { id: 's1', text: 'A manager hands you a job offer packet and says: "Just sign the last page, the rest is standard."',
      options: [
        { id: 'a', text: 'Sign it — he says it is standard.', ok: false, whyNot: '"Standard" does not mean harmless — pay rates, mandatory arbitration, or schedule rules often hide inside standard packets. Taking three minutes to read protects you before your signature locks it in.' },
        { id: 'b', text: '"Can I take a few minutes to read it? I want to understand what I am agreeing to."', ok: true },
        { id: 'c', text: 'Sign it and read it at home later.', ok: false, whyNot: 'Reading after signing flips the order that protects you. Once your signature is on paper, discovering a surprise clause at home usually means you already agreed to it.' }
      ],
      why: 'Reading time is always a reasonable ask, and an employer who refuses it has told you something important. Signing first and reading later reverses the only order that protects you: once signed, your leverage is gone.' },
    { id: 's2', text: 'An online job listing asks for your Social Security number and a photo of your ID before any interview.',
      options: [
        { id: 'a', text: 'Provide them — employers need this eventually.', ok: false, whyNot: 'Timing decides whether an SSN request is normal. Employers need an SSN AFTER hiring on official tax paperwork, not to screen applicants. Sending both SSN and photo ID early hands a scammer a complete identity-theft kit.' },
        { id: 'b', text: 'Send only the SSN, not the ID.', ok: false, whyNot: 'Your SSN alone is enough to open fraudulent credit accounts or file fake tax returns. Sending half of a suspicious pre-interview request still exposes your most sensitive number.' },
        { id: 'c', text: 'Ask why it is needed now and whether it can wait until after an offer.', ok: true }
      ],
      why: 'Legitimate employers collect an SSN on tax paperwork AFTER hiring, not to screen applicants. "Before any interview" is a classic identity-theft pattern. Asking why costs you nothing and a real employer will have an answer.' },
    { id: 's3', text: 'A landlord will not give you a copy of the lease until after you sign it.',
      options: [
        { id: 'a', text: 'Photograph every page before signing and ask for your copy in writing.', ok: true },
        { id: 'b', text: 'Sign — you can request a copy afterward.', ok: false, whyNot: 'Once a landlord holds the only signed copy, you have zero proof of what the page actually said if a fee, deposit condition, or repair rule gets disputed later.' },
        { id: 'c', text: 'Sign and trust the verbal terms you discussed.', ok: false, whyNot: 'Most leases include an "entire agreement" clause saying written terms override spoken promises. Verbal assurances are nearly impossible to enforce against conflicting fine print.' }
      ],
      why: 'You are entitled to know what you signed. Verbal promises are nearly impossible to enforce against a written document that says otherwise, and "I will send it later" too often does not happen.' },
    { id: 's4', text: 'A form has a blank line above the signature that nobody filled in.',
      options: [
        { id: 'a', text: 'Sign — the blank is probably nothing.', ok: false, whyNot: 'An empty line above your signature is an open invitation. Anything added afterward — extra fees, dates, or obligations — appears legally as something you agreed to.' },
        { id: 'b', text: 'Ask what belongs there, then fill it or strike it through before signing.', ok: true },
        { id: 'c', text: 'Fill in something reasonable yourself.', ok: false, whyNot: 'Guessing on an official form can lock in inaccurate or binding terms you did not intend. Always ask what belongs there first, then fill the verified answer or draw a line / write N/A.' }
      ],
      why: 'A blank above a signature can be completed after you sign, and then it is part of what you agreed to. Striking through unused blanks takes five seconds and closes the hole.' },
    { id: 's5', text: 'At your IEP meeting the team hands you a document and asks you to sign at the end.',
      options: [
        { id: 'a', text: 'Sign — everyone is waiting.', ok: false, whyNot: 'Social pressure from a full room is not a legal deadline. You and your family are equal members of the IEP team and have every right to read the full draft before signing.' },
        { id: 'b', text: 'Sign but say you disagree out loud.', ok: false, whyNot: 'Spoken disagreement disappears once the meeting ends, while your signature remains in the official record. If you disagree or want edits, put that in writing before signing.' },
        { id: 'c', text: '"I would like to take this home and read it before I sign."', ok: true }
      ],
      why: 'You may take time to read, and asking is normal — the room waiting is social pressure, not a rule. Saying you disagree while signing anyway leaves a signature on the record and your objection nowhere. If you disagree, that belongs in writing.' },
    { id: 's6', text: 'Your 12-month apartment lease says it automatically renews for another full year unless you send written notice 60 days before the end date. You plan to move out in 70 days.',
      options: [
        { id: 'a', text: 'Send written non-renewal notice right now (email plus dated letter) and save proof that you sent it.', ok: true },
        { id: 'b', text: 'Mention it out loud to the landlord next month when you pay rent.', ok: false, whyNot: 'Verbal notice rarely satisfies a written-notice clause, and waiting until next month misses the 60-day deadline. Without dated written proof, the lease can legally lock you into another full year.' },
        { id: 'c', text: 'Wait until the final week — you only agreed to 12 months.', ok: false, whyNot: 'An auto-renewal clause IS part of what you agreed to when signing. Missing the 60-day notice window can leave you owing months of extra rent or losing your security deposit.' }
      ],
      why: 'Notice deadlines in leases are strict calendars, not casual reminders. Sending dated written notice BEFORE the cutoff and keeping a copy is how you keep control of when your lease actually ends.' },
    { id: 's7', text: 'You just turned 18 and check in at a clinic. The clipboard has a blank "Release Medical Records To" line, and the desk worker says, "Just sign at the bottom so we can call you back faster."',
      options: [
        { id: 'a', text: 'Sign the bottom quickly so you do not lose your appointment slot.', ok: false, whyNot: 'Signing an unread or blank HIPAA release lets the clinic share private health details without you knowing who is authorized. Taking 30 seconds to read it will not cost you your visit.' },
        { id: 'b', text: 'Read the release section, list only the people you choose (or write "None"), and strike through empty lines before signing.', ok: true },
        { id: 'c', text: 'Write every family member on the release line just in case the clinic needs an emergency contact.', ok: false, whyNot: 'Emergency contact and HIPAA medical-record release are different sections. Listing everyone on a release authorizes the clinic to share private visit notes and test results with all of them.' }
      ],
      why: 'At age 18, your medical privacy belongs to you under HIPAA. You decide who—if anyone—receives your health information, and striking through blank release lines keeps that choice yours.' },
    { id: 's8', text: 'You receive a text from an unknown number claiming to be "HR Payroll" for a store where you applied last week, asking you to tap a link and enter your SSN and bank routing number for a "W-4 fast track" before your interview.',
      options: [
        { id: 'a', text: 'Fill out the link right away so they do not give the job to someone else.', ok: false, whyNot: 'Scammers weaponize urgency and fake "HR fast track" links to steal SSNs and bank details. Legitimate W-4 and direct-deposit forms happen AFTER a verified job offer, never by surprise text before an interview.' },
        { id: 'b', text: 'Enter only your bank routing number now and wait to share your SSN in person.', ok: false, whyNot: 'A bank routing and account number alone can be used for unauthorized withdrawals and fraud. Never type ANY financial or identity data into an unverified text link.' },
        { id: 'c', text: 'Do not tap the link — contact the store directly using its official phone number or career portal to verify.', ok: true }
      ],
      why: 'Context and verification protect you from payroll phishing. Real W-4 onboarding happens through verified HR channels AFTER you are hired—and checking through an official number you look up yourself always beats clicking a surprise link.' },
    { id: 's9', text: 'A new job onboarding packet includes a separate sheet titled "Mandatory Arbitration & Jury Waiver" with a small note: "To opt out, email HR within 30 days."',
      options: [
        { id: 'a', text: 'Ask for a copy to review with a trusted adult or advocate so you understand the rights you are waiving and how the 30-day opt-out works.', ok: true },
        { id: 'b', text: 'Initial it without reading — every job forces arbitration anyway.', ok: false, whyNot: 'The 30-day opt-out clause proves it is NOT mandatory without choice. Initialing unread can give up your right to bring wage theft or workplace rights claims in court.' },
        { id: 'c', text: 'Cross out the page silently without telling HR and slip it back into the folder.', ok: false, whyNot: 'Silently crossing out a clause rarely counts as following a written opt-out rule, and HR may reject the packet or treat the opt-out as invalid. Ask openly and follow the documented opt-out method if you choose to opt out.' }
      ],
      why: 'Arbitration clauses and short opt-out windows are easy to miss in onboarding stacks. Taking a copy home to understand your options—and keeping written proof if you opt out—protects your legal rights.' }
  ];

  // ─────────────────────────────────────────────────────────
  // Work rights & disclosure — the transition cliff.
  //
  // IDEA ends at graduation and ADA Title I replaces it, but the two work
  // nothing alike: no team identifies you, no plan follows you, and nothing
  // happens unless you ask. Every citation below is to 29 CFR 1630, which the
  // Law Navigator carries verbatim — this module teaches the shape, the
  // Navigator holds the text.
  //
  // Aaron's scientific-integrity rule applies with force here: disclosure is
  // a genuine tradeoff with no universally right answer, so this content
  // teaches the DECISION, never a recommendation.
  // ─────────────────────────────────────────────────────────
  var WORK_CARDS = [
    {
      id: 'cliff', title: 'The handoff nobody announces', cite: null,
      body: 'In school, a team identified you, wrote a plan, and the plan followed you from class to class. At work, none of that happens automatically. The Americans with Disabilities Act protects qualified workers with disabilities — but it is REQUEST-DRIVEN: an employer generally has no obligation until someone asks for what they need. That single difference catches more people at 18 than any other part of the transition, and it is why the skills in this section are worth practicing before you need them.'
    },
    {
      id: 'accommodation', title: 'What a reasonable accommodation actually is', cite: '29 CFR 1630.9',
      body: 'An adjustment to how a job gets done, so that a qualified person can do it: a written checklist instead of spoken instructions, a modified schedule, noise-cancelling headphones, a job coach during training, more frequent breaks. It is NOT a lowered standard — you still have to do the essential functions of the job. Employers may refuse only if an accommodation causes "undue hardship", a real legal test rather than an inconvenience, and they may pick among effective options rather than granting your exact preference.'
    },
    {
      id: 'timing', title: 'When they may ask, and when they may not', cite: '29 CFR 1630.13, 1630.14',
      body: 'Before a job offer, an employer generally may NOT ask whether you have a disability or require a medical exam. They MAY ask whether you can perform the job functions, and may ask you to describe or demonstrate how you would do them. After a conditional offer, medical questions are allowed if everyone in that job category gets the same questions. Knowing this changes how an application feels: a pre-offer question about your disability is usually not something you are obligated to answer.'
    },
    {
      id: 'decision', title: 'Disclosure is a decision, not a duty', cite: null,
      body: 'You are not required to disclose a disability at all — unless you want an accommodation, in which case someone at the employer has to know enough to provide it. Reasons people disclose: they need an adjustment to interview or work, the disability is visible anyway, or they would rather work somewhere that responds well. Reasons people wait: the protection against discrimination is real but proving discrimination is hard, and first impressions are sticky. Timing options are early (application), at interview, after an offer, or once on the job when a need appears. There is no universally right answer here, which is exactly why it should be YOUR answer rather than a default.'
    },
    {
      id: 'how', title: 'How to ask, in three sentences', cite: '29 CFR 1630.9',
      body: 'You do not need a diagnosis label, a doctor\'s note up front, or the phrase "reasonable accommodation" to start. What works: name the task, name the barrier, propose the adjustment. "I do great with detailed work. Spoken instructions are hard for me to hold onto. Could I get the task list in writing or take a photo of the board?" That is a complete accommodation request. Put it in writing afterward — even a short email — because a paper trail protects both sides.'
    },
    {
      id: 'systems', title: 'The help systems most people never hear about', cite: null,
      body: 'VOCATIONAL REHABILITATION (VR) is a state agency that helps people with disabilities prepare for and keep work — assessment, training, equipment, sometimes tuition. Every transition IEP is supposed to connect you to it, and you can also apply yourself. A JOB COACH is a person who trains alongside you at a real workplace and fades out as you get fluent. SUPPORTED EMPLOYMENT means a competitive, real-wage job with that ongoing support attached. Ask your transition coordinator or your state VR office; these are underused mostly because nobody mentions them.'
    },
    {
      id: 'subminimum', title: 'A wage rule worth knowing about', cite: null,
      body: 'A provision of federal labor law, Section 14(c), has historically let certain employers pay workers with disabilities BELOW the minimum wage under special certificates, often in sheltered settings. It is contested and has been narrowing — a number of states have ended the practice outright and federal rulemaking has moved toward phasing it out, with the details still shifting. Competitive integrated employment at full wage is the goal that transition planning is supposed to aim at. If anyone offers you a job paying less than minimum wage because of a disability, that is a moment to ask questions and call your state VR office — not a normal offer.'
    }
  ];

  // Disclosure scenarios. Deliberately NOT scored right/wrong: each option is
  // a defensible choice with a real consequence, which is what makes it a
  // decision skill instead of a quiz. Only the unlawful-question item has a
  // clear legal answer, and it is flagged as such.
  var WORK_SCENARIOS = [
    { id: 'w1', text: 'An online application asks, before any interview: "Do you have any disabilities or medical conditions?"',
      options: [
        { id: 'a', text: 'Answer honestly and in detail.' },
        { id: 'b', text: 'Leave it blank or select "prefer not to answer".' },
        { id: 'c', text: 'Answer only about ability to do the job.' }
      ],
      why: 'Pre-offer disability questions are generally NOT permitted (29 CFR 1630.13), so B and C are both reasonable and neither is dishonest. One nuance worth knowing: some applications include a SEPARATE voluntary self-identification form used for federal-contractor diversity reporting, which is confidential, kept away from the hiring manager, and genuinely optional. If the question sits in the main application, treating it as optional is well founded.' },
    { id: 'w2', text: 'You need extra time on a timed skills test that is part of the interview.',
      options: [
        { id: 'a', text: 'Ask for the extra time and explain why you need it.' },
        { id: 'b', text: 'Take the test as-is and hope for the best.' },
        { id: 'c', text: 'Ask whether the test can be given a different way.' }
      ],
      why: 'This is the clearest case for asking: an accommodation in the hiring process is explicitly contemplated, and tests must measure the skill rather than the disability (29 CFR 1630.11). Notice that A and C ask for different things — extra time versus a different format — and C is often easier for an employer to say yes to. Taking it as-is is a legitimate choice too, but it is a choice, not the only option.' },
    { id: 'w3', text: 'Three months into a job you are doing well at, a new manager changes the routine and you start struggling.',
      options: [
        { id: 'a', text: 'Say nothing and try to adapt.' },
        { id: 'b', text: 'Ask for the specific adjustment you need, in writing.' },
        { id: 'c', text: 'Disclose the disability and ask for a formal accommodation.' }
      ],
      why: 'There is no deadline on asking — the right to request does not expire because you did not disclose at hiring. B and C differ in how much you share: B names a task-level need, C opens a formal process with documentation. Many people start at B and escalate only if it is refused. Saying nothing is what most people do, and it is why good workers quietly lose jobs they could have kept.' },
    { id: 'w4', text: 'An interviewer asks: "That gap in your school record — was that a medical thing?"',
      options: [
        { id: 'a', text: 'Answer the medical question directly.' },
        { id: 'b', text: 'Redirect to what you can do now.' },
        { id: 'c', text: 'Say you would rather discuss your qualifications.' }
      ],
      why: 'This is the pre-offer line again, and the question is one an employer generally should not be asking. You are not obligated to answer it. A redirect ("I took some time out and I am in a strong place now — can I tell you what I have been doing since?") usually moves the conversation without confrontation, and it is a script worth rehearsing before you are in the chair.' }
  ];

  var HELP_SCRIPTS = [
    'I want to make sure I understand this before I sign. Can I have a few minutes?',
    'Can I take this home and bring it back tomorrow?',
    'What happens if I leave this box blank?',
    'Can you explain what this section means in plain words?',
    'I would like someone to look at this with me first.',
    'Is there a copy I can keep?'
  ];

  var SCRIPT_META = [
    { cat: 'Buy time', tag: 'Urgency shield', when: 'When handed a form and told to sign now' },
    { cat: 'Buy time', tag: 'Take-home ask', when: 'For long leases, offer packets, or IEPs' },
    { cat: 'Clarify blanks', tag: 'Blank-line guard', when: 'Before skipping or signing near empty boxes' },
    { cat: 'Clarify blanks', tag: 'Plain-language ask', when: 'When legal or HR wording feels dense' },
    { cat: 'Bring support', tag: 'Second eyes', when: 'When you want a family member or advocate to review' },
    { cat: 'Keep a record', tag: 'Paper trail', when: 'Before handing back any signed document' }
  ];

  var SCENARIO_TAGS = [
    'Rushed Signature', 'Pre-Interview SSN', 'Withheld Lease', 'Blank Line',
    'IEP Pressure', 'Auto-Renew Lease', 'Age-18 HIPAA', 'Payroll Text Scam', 'Arbitration Opt-Out'
  ];
  var WORK_TIMING_TAGS = ['Pre-Offer Form', 'Interview Test', 'On the Job', 'Interview Question'];

  // Per-field interactive risk-triage misconception feedback & safe-action audit checks.
  // Authored bestId indices are balanced across 0, 1, 2 (11 each across 33 fields)
  // and deterministically shuffled via PAPERTRAIL_ENGINE.shuffleChoices.
  var FIELD_PRACTICE = {
    j1: {
      triageWhy: {
        normal: 'Correct — naming the exact posted role is routine application info with no hidden legal trap.',
        watch: 'Over-flagged: this line is standard identifying info. Marking routine lines as warnings makes it harder to spot real traps like early SSN asks.',
        danger: 'Over-flagged: writing the job title cannot lock you into a contract or expose private identity data. Save High-Stakes for SSNs, blanks, and signatures.'
      },
      actionPrompt: 'What should Sam Rivera write on "Position applied for"?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Name the specific job from the posting ("Grocery clerk (posted 8/2)").', whyNot: '' },
        { id: 'b', text: 'Write "Anything available" to look flexible.', whyNot: '"Anything" signals you did not read the posting and often routes applications to the reject pile.' },
        { id: 'c', text: 'Leave it blank so the manager decides later.', whyNot: 'Leaving the position line blank forces someone else to guess — or skip your application.' }
      ]
    },
    j2: {
      triageWhy: {
        normal: 'Correct — your legal name is standard info required on every real job application.',
        watch: 'Over-flagged: matching your legal name to your ID is good hygiene, not a hidden risk line.',
        danger: 'Over-flagged: sharing your legal name on an application is routine. Refusing it would stop any real hiring process.'
      },
      actionPrompt: 'How should Sam enter "Legal name" on the application?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Use a casual nickname only so payroll stays informal.', whyNot: 'Using only a nickname causes mismatches with ID and payroll checks later. Put nicknames in a "preferred name" box if offered.' },
        { id: 'b', text: 'Write "Sam Rivera" exactly as it appears on official ID.', whyNot: '' },
        { id: 'c', text: 'Add Sam\'s full SSN next to the name to save HR time.', whyNot: 'Never volunteer an SSN where it is not legally required yet — especially before a job offer.' }
      ]
    },
    j3: {
      triageWhy: {
        normal: 'Under-flagged: this line deserves a Watch flag because applicants often overshare citizenship or birthplace details that employers may not ask here.',
        watch: 'Correct — read carefully so you answer only the yes/no work-authorization question without volunteering extra citizenship details.',
        danger: 'Over-flagged: answering Yes/No on work authorization is standard legal hiring language, not a trap — just do not overshare beyond the question.'
      },
      actionPrompt: 'How should Sam answer "Are you legally authorized to work in the United States?"',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Attach a photocopy of a passport and birth certificate to the first application.', whyNot: 'Proof documents belong on Form I-9 AFTER hiring, not attached to an unverified initial application.' },
        { id: 'b', text: 'Write out family immigration history and birthplace.', whyNot: 'Employers may not ask your citizenship status or birthplace here — stick strictly to the yes/no question.' },
        { id: 'c', text: 'Select or write "Yes" without adding extra citizenship details.', whyNot: '' }
      ]
    },
    j4: {
      triageWhy: {
        normal: 'Under-flagged (risky!): treating an SSN box on a first application as routine is how identity theft happens before any interview or offer.',
        watch: 'Close, but under-flagged: giving an SSN before a job offer is High-Stakes because a leaked SSN can never be easily reset.',
        danger: 'Correct — High-Stakes! Context matters: an SSN is needed AFTER hiring on tax forms, not on an initial application.'
      },
      actionPrompt: 'What should Sam write in the Social Security Number box on a first job application?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Write "available upon offer" and wait for verified post-hire tax forms.', whyNot: '' },
        { id: 'b', text: 'Enter the full SSN right away so the application looks complete.', whyNot: 'Handing over an SSN before a job offer exposes you to identity theft if the form is lost, shared, or a fake listing.' },
        { id: 'c', text: 'Invent a fake random SSN so the box is not empty.', whyNot: 'Inventing a fake number creates a false statement on a certified form — writing "available upon offer" is honest and safe.' }
      ]
    },
    j5: {
      triageWhy: {
        normal: 'Correct — availability is standard scheduling info, as long as you stay realistic about your actual hours.',
        watch: 'Slightly over-flagged: while honesty matters here, availability is a routine scheduling box rather than a legal or privacy trap.',
        danger: 'Over-flagged: listing weekly hours does not expose identity data or waive legal rights — just avoid over-promising.'
      },
      actionPrompt: 'How should Sam fill in "Availability" while attending school?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Write "Open 24/7" even though school runs until 3:30pm.', whyNot: 'Over-promising hours you cannot actually work leads directly to missed shifts and losing a first job.' },
        { id: 'b', text: 'List exact reliable windows ("Mon-Thu after 4pm; Sat all day").', whyNot: '' },
        { id: 'c', text: 'Leave it blank and hope they only schedule weekends.', whyNot: 'Unlisted constraints lead to schedule conflicts on day one.' }
      ]
    },
    j6: {
      triageWhy: {
        normal: 'Under-flagged: checking "Yes" without thinking can tip off a current boss before you are ready. Mark it Watch.',
        watch: 'Correct — read carefully! Checking "No" is completely normal and protects your current job while searching.',
        danger: 'Over-flagged: you have full control with a simple "No" — it is a pause-and-check Watch item, not an irreversible contract trap.'
      },
      actionPrompt: 'Sam\'s current supervisor does not know Sam is job-hunting. What should Sam pick?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Check "Yes" because saying "No" looks suspicious.', whyNot: '"No" is standard and expected by hiring managers — checking "Yes" can jeopardize your current job.' },
        { id: 'b', text: 'Erase the current job from the application altogether.', whyNot: 'Hiding valid work experience hurts your application when simply checking "No" solves the privacy issue.' },
        { id: 'c', text: 'Select "No" so the new employer does not call the current boss unannounced.', whyNot: '' }
      ]
    },
    j7: {
      triageWhy: {
        normal: 'Under-flagged (risky!): a signature is never routine — you are certifying everything above is true and accepting legal terms.',
        watch: 'Under-flagged: signatures are ALWAYS High-Stakes because they are the irreversible moment you certify the entire page.',
        danger: 'Correct — High-Stakes! Never sign until you have reviewed every line above and confirmed there are no blanks or falsehoods.'
      },
      actionPrompt: 'Before Sam signs the bottom of the job application, what is the protective step?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Re-read every line above for accuracy and blanks, then sign "Sam Rivera".', whyNot: '' },
        { id: 'b', text: 'Sign first and ask the clerk to fill in dates and availability later.', whyNot: 'Signing above blank boxes lets someone else add statements you certified as true.' },
        { id: 'c', text: 'Skip the signature so you cannot be held to anything.', whyNot: 'An unsigned application is typically discarded — review first, fix blanks, then sign accurately.' }
      ]
    },
    w1: {
      triageWhy: {
        normal: 'Correct — name and address on a W-4 are routine payroll fields (just make sure spelling matches your Social Security card).',
        watch: 'Slightly over-flagged: accuracy avoids paycheck delays, but this is standard identifying info on an official post-hire tax form.',
        danger: 'Over-flagged: on your verified employer\'s W-4 after hiring, your name and address are normal payroll basics.'
      },
      actionPrompt: 'How should Sam complete W-4 Step 1(a) Name and address?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Use a shortened nickname to save writing space.', whyNot: 'Name mismatches against Social Security records are the top cause of delayed first paychecks.' },
        { id: 'b', text: 'Match legal name and full street address exactly ("Sam Rivera, 18 Birch Lane, Apt 2, Anytown, ME 04000").', whyNot: '' },
        { id: 'c', text: 'Leave the address off because HR already saw the resume.', whyNot: 'Tax forms need the full address so your W-2 tax statement reaches you in January.' }
      ]
    },
    w2: {
      triageWhy: {
        normal: 'Under-flagged: even when an SSN request IS legitimate, you should still verify who handed you the W-4 — mark it Watch.',
        watch: 'Correct — Watch! Unlike a first application, an SSN IS legitimately required on a post-hire W-4, once you verify it is truly your employer\'s HR form.',
        danger: 'Nuance check: on an unverified job listing SSN is High-Stakes, but on an official W-4 AFTER hiring it IS required — still pause (Watch) to confirm the form is legitimate.'
      },
      actionPrompt: 'Sam has been officially hired and HR hands over a paper W-4. What is the right move for Step 1(b)?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Refuse to give an SSN on a W-4 under any circumstances.', whyNot: 'Employers are legally required to collect your SSN on a W-4 after hiring so taxes are credited to your name.' },
        { id: 'b', text: 'Text the SSN to an unverified personal phone number instead.', whyNot: 'Always submit tax forms through verified official HR channels, never casual unverified texts.' },
        { id: 'c', text: 'Verify it is the official employer tax form, then enter the SSN (practice value: 000-00-0000).', whyNot: '' }
      ]
    },
    w3: {
      triageWhy: {
        normal: 'Correct — filing status is a standard tax withholding selector (usually Single for a first job).',
        watch: 'Over-flagged: filing status only adjusts paycheck withholding; you can submit an updated W-4 anytime if your life changes.',
        danger: 'Over-flagged: choosing filing status is reversible and routine — not an irreversible High-Stakes trap.'
      },
      actionPrompt: 'Sam is unmarried and starting a first job. Which filing status fits W-4 Step 1(c)?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Check "Single or married filing separately".', whyNot: '' },
        { id: 'b', text: 'Check "Head of household" because it withholds less tax.', whyNot: 'Claiming a status you do not qualify for causes too little tax to be withheld and can leave you owing a surprise tax bill.' },
        { id: 'c', text: 'Check all three boxes so Payroll picks one.', whyNot: 'Checking multiple boxes makes the form invalid and delays payroll processing.' }
      ]
    },
    w4f: {
      triageWhy: {
        normal: 'Correct — Step 2 is a standard check box that only applies when you hold two or more jobs at the same time.',
        watch: 'Slightly over-flagged: good to double-check if you add a second job, but with one job this is a routine N/A step.',
        danger: 'Over-flagged: Step 2 adjusts withholding and can be updated anytime with a new W-4.'
      },
      actionPrompt: 'Sam works one part-time job right now. How should Sam handle W-4 Step 2 (Multiple jobs)?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Guess an extra dollar amount to add just in case.', whyNot: 'Guessing extra withholding shrinks your paycheck needlessly when Step 2 does not apply.' },
        { id: 'b', text: 'Skip Step 2 as not applicable (one job) and update a new W-4 if Sam adds a second job later.', whyNot: '' },
        { id: 'c', text: 'List every summer camp job from three years ago.', whyNot: 'Step 2 is only for multiple jobs worked AT THE SAME TIME, not past jobs.' }
      ]
    },
    w5: {
      triageWhy: {
        normal: 'Under-flagged (risky!): W-4 Step 5 is signed "under penalty of perjury" — never routine.',
        watch: 'Under-flagged: signing a federal tax form under penalty of perjury is always High-Stakes.',
        danger: 'Correct — High-Stakes! Never sign a blank W-4 or let someone else complete Steps 1–4 after your signature.'
      },
      actionPrompt: 'HR says "Just sign Step 5 now and we will finish the boxes above for you." What should Sam do?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Sign Step 5 quickly so payroll finishes faster.', whyNot: 'Signing a blank federal tax form violates the perjury certification and gives up control of your withholding.' },
        { id: 'b', text: 'Write "Exempt" everywhere to get bigger paychecks.', whyNot: 'Falsely claiming exempt under penalty of perjury can trigger IRS penalties and a large April tax bill.' },
        { id: 'c', text: 'Complete and review Steps 1–4 first, verify there are no unintended entries, then sign and date Step 5.', whyNot: '' }
      ]
    },
    l1: {
      triageWhy: {
        normal: 'Correct — start and end dates are standard headline facts on every lease (still read them carefully before committing!).',
        watch: 'Close — dates matter a lot, though the Term box itself is a clear standard line compared to hidden utility or blank-line traps.',
        danger: 'Over-flagged: the term dates are standard upfront info; the High-Stakes moments are blank lines and the final binding signature.'
      },
      actionPrompt: 'What should Sam check on the lease "Term (start and end date)" line?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Confirm exact start/end dates (09/01–08/31) and whether it is 12-month or month-to-month.', whyNot: '' },
        { id: 'b', text: 'Ignore the end date because you can leave anytime you give a week\'s notice.', whyNot: 'A 12-month lease binds you to pay for the entire term unless the lease or state law allows early release.' },
        { id: 'c', text: 'Leave the end date blank for flexibility.', whyNot: 'A blank end date lets someone fill in a longer commitment later.' }
      ]
    },
    l2: {
      triageWhy: {
        normal: 'Correct — rent amount and due date are standard core lease terms (and good practice is checking the late-fee line right below).',
        watch: 'Close — always verify the number matches the ad and check late fees, though rent amount itself is a standard top-line field.',
        danger: 'Over-flagged: verifying the monthly rent figure is standard reading — save High-Stakes for blanks and signing.'
      },
      actionPrompt: 'What should Sam verify on "Rent amount and due date"?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Check only the dollar number and skip the due date and late-fee paragraph.', whyNot: 'Missing the due date or grace period can trigger steep automatic late fees every month.' },
        { id: 'b', text: 'Confirm the exact monthly rent ($950), due day (the 1st), grace period, and late-fee rule.', whyNot: '' },
        { id: 'c', text: 'Assume verbal promises of a discount will apply even if the printed number is higher.', whyNot: 'The printed rent figure on the signed lease overrides casual verbal discounts.' }
      ]
    },
    l3: {
      triageWhy: {
        normal: 'Under-flagged: security deposits are where tenants lose hundreds of dollars if return timelines and move-in damage checklists are skipped.',
        watch: 'Correct — Watch! Know the exact deposit amount, state-law return deadline, and how to document move-in condition.',
        danger: 'Slightly over-flagged: a security deposit is normal in leases, so it is a Watch-closely term rather than an outright red-flag trap.'
      },
      actionPrompt: 'How should Sam protect the $950 security deposit before moving in?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Pay cash with no receipt so the landlord knows you trust them.', whyNot: 'Never pay a deposit without a written receipt showing the amount and purpose.' },
        { id: 'b', text: 'Skip move-in photos because the apartment looks mostly clean.', whyNot: 'Without dated move-in photos, you may be charged at move-out for pre-existing scratches or stains.' },
        { id: 'c', text: 'Confirm the 30-day return rule in writing, get a receipt, and photograph existing wear on move-in day.', whyNot: '' }
      ]
    },
    l4: {
      triageWhy: {
        normal: 'Under-flagged: "Tenant pays heat" in winter can add hundreds per month and erase a lower rent price. Mark it Watch!',
        watch: 'Correct — Watch! Always check who pays heat, water, trash, and electric before comparing two apartments.',
        danger: 'Slightly over-flagged: paying your own utilities is common — it is a crucial budget Watch line, not an illegal trap.'
      },
      actionPrompt: 'The lease says "Tenant pays heat and electric." What should Sam do before signing?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Ask for typical winter heating bills and add them into the monthly budget before agreeing.', whyNot: '' },
        { id: 'b', text: 'Assume heat is cheap because the ad called the apartment affordable.', whyNot: 'Winter heating bills can easily exceed $200/month and break a tight first-apartment budget.' },
        { id: 'c', text: 'Wait until November to find out whether heat is electric, oil, or gas.', whyNot: 'Learning the fuel cost after you are locked into a 12-month lease leaves you with no exit.' }
      ]
    },
    l5: {
      triageWhy: {
        normal: 'Under-flagged (risky!): empty lines in a contract can be filled in AFTER you sign, legally changing your deal.',
        watch: 'Under-flagged: blank lines above a signature are High-Stakes because they leave a contract open to alteration.',
        danger: 'Correct — High-Stakes! Never sign a lease with empty blanks — draw a neat line through unused spaces or write N/A.'
      },
      actionPrompt: 'Sam spots two empty blank lines in the "Additional Fees" section of the lease. What should Sam do?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Leave them blank since the landlord said there are no extra fees.', whyNot: 'Empty lines can be filled in later, turning a verbal "no fees" into a written charge above your signature.' },
        { id: 'b', text: 'Confirm no fees apply, then write "N/A" and draw a line through the blank spaces before signing.', whyNot: '' },
        { id: 'c', text: 'Sign first and email a reminder not to add anything to those lines.', whyNot: 'Striking through blanks BEFORE signing takes five seconds and prevents disputes completely.' }
      ]
    },
    l6: {
      triageWhy: {
        normal: 'Under-flagged (risky!): signing a lease binds you to thousands of dollars across the full term.',
        watch: 'Under-flagged: a lease signature is one of the highest-stakes legal commitments young adults make.',
        danger: 'Correct — High-Stakes! If you cannot explain a clause out loud in plain words, pause and ask before signing.'
      },
      actionPrompt: 'Sam does not understand a lease paragraph right above the signature line. What is the right action?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Sign now so another renter does not grab the apartment.', whyNot: 'Urgency pressure is how renters end up stuck with costly penalty clauses they never understood.' },
        { id: 'b', text: 'Cross out your own name after signing if you later dislike the clause.', whyNot: 'Once signed and delivered, you cannot unilaterally undo a lease.' },
        { id: 'c', text: 'Ask to take a copy home or have the clause explained in plain language before signing.', whyNot: '' }
      ]
    },
    m1: {
      triageWhy: {
        normal: 'Correct — describing why you came in is standard clinical intake info that helps your doctor help you.',
        watch: 'Over-flagged: sharing your symptoms clearly on a clinic intake form is routine and protected by medical privacy.',
        danger: 'Over-flagged: hiding symptoms on a clinic intake hurts your care rather than protecting you.'
      },
      actionPrompt: 'How should Sam write "Reason for visit" on a medical intake form?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Be specific in plain words ("Headaches 3x/week for a month").', whyNot: '' },
        { id: 'b', text: 'Write only "sick" so it stays short.', whyNot: 'Vague words give the clinician almost nothing to start with and slow down getting the right care.' },
        { id: 'c', text: 'Leave it blank so the doctor has to guess.', whyNot: 'Clear intake notes help the nurse and clinician prepare the right questions and checks.' }
      ]
    },
    m2: {
      triageWhy: {
        normal: 'Under-flagged: forgetting inhalers, birth control, or supplements can cause dangerous drug interactions. Mark it Watch!',
        watch: 'Correct — Watch! List every medication, inhaler, and supplement so clinicians catch unsafe interactions.',
        danger: 'Slightly over-flagged: this is a safety-critical Watch box to fill accurately, not a privacy trap to refuse.'
      },
      actionPrompt: 'Sam takes a daily vitamin and an occasional asthma inhaler. What belongs under "Current medications"?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Write "None" because vitamins and rescue inhalers do not count as prescriptions.', whyNot: 'Supplements and inhalers CAN interact with new prescriptions — clinicians need the full list.' },
        { id: 'b', text: 'List everything you take — prescriptions, inhalers, over-the-counter meds, and supplements.', whyNot: '' },
        { id: 'c', text: 'Wait to mention them only if the doctor asks twice.', whyNot: 'Clinicians rely on the intake sheet before choosing safe medications.' }
      ]
    },
    m3: {
      triageWhy: {
        normal: 'Under-flagged: missing a medication allergy like penicillin can lead to a serious reaction. Always flag Allergies as Watch!',
        watch: 'Correct — Watch! Double-check medication and severe food allergies carefully every single visit.',
        danger: 'Slightly over-flagged: it is a vital health-safety Watch box, not an irreversible financial/legal waiver.'
      },
      actionPrompt: 'Sam had a rash from penicillin as a child. What should Sam enter under "Allergies"?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Leave it blank because it happened years ago.', whyNot: 'Past antibiotic reactions can become much more severe on re-exposure.' },
        { id: 'b', text: 'Write "Normal" without naming the medication.', whyNot: 'The clinic needs the exact drug name ("Penicillin") flagged in your chart.' },
        { id: 'c', text: 'Write "Penicillin" (and mention the rash reaction when asked).', whyNot: '' }
      ]
    },
    m4: {
      triageWhy: {
        normal: 'Correct — insurance policy info is standard billing intake (and clinics have sliding-scale options if uninsured).',
        watch: 'Over-flagged: copying your policy ID from your insurance card is standard clinic intake, not a hidden risk.',
        danger: 'Over-flagged: sharing your health insurance card at a verified clinic is routine billing info.'
      },
      actionPrompt: 'Sam is not sure about the insurance policy number at check-in. What is the helpful move?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Show the insurance card (or ask the desk about sliding-scale / assistance if uninsured).', whyNot: '' },
        { id: 'b', text: 'Write Sam\'s Social Security number in the policy box instead.', whyNot: 'Never substitute your SSN when a form asks for an insurance member ID.' },
        { id: 'c', text: 'Walk out and skip medical care.', whyNot: 'Front desks help with coverage lookups and sliding-scale options every day — ask rather than skipping care.' }
      ]
    },
    m5: {
      triageWhy: {
        normal: 'Under-flagged (risky!): a HIPAA release decides who gets to see your private medical records — at 18, that choice is fully yours.',
        watch: 'Under-flagged: waiving medical privacy is High-Stakes because once private health notes are shared, they cannot be un-shared.',
        danger: 'Correct — High-Stakes! Read carefully before initialing so you choose exactly who (if anyone) may receive your health information.'
      },
      actionPrompt: 'On "Consent to release information" at age 18, what should Sam do?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Initial every box quickly so the visit starts sooner.', whyNot: 'Initialing unread can authorize the clinic to send private health results to people you did not intend.' },
        { id: 'b', text: 'Read carefully, name ONLY people you intentionally authorize (or write "None"), and strike empty lines.', whyNot: '' },
        { id: 'c', text: 'Assume clinics automatically have to tell your school or employer anyway.', whyNot: 'Under HIPAA, your clinic generally may NOT share your medical details without your signed authorization.' }
      ]
    },
    p1: {
      triageWhy: {
        normal: 'Under-flagged: bringing a photocopy instead of an original or certified copy is the #1 reason people get turned away at the DMV.',
        watch: 'Correct — Watch! Check whether you need an original passport or a state-certified birth certificate with a raised/official seal.',
        danger: 'Slightly over-flagged: the risk here is a wasted trip, not an irreversible legal trap — so Watch is the right level.'
      },
      actionPrompt: 'Which identity document should Sam bring to the DMV for a driver permit?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'A phone photo of a birth certificate.', whyNot: 'DMV offices reject phone photos and plain photocopies of identity records.' },
        { id: 'b', text: 'A handwritten note from a friend confirming Sam\'s name.', whyNot: 'Government agencies require official primary identity documents.' },
        { id: 'c', text: 'An original passport or certified birth certificate with an official seal.', whyNot: '' }
      ]
    },
    p2: {
      triageWhy: {
        normal: 'Under-flagged: many teens do not have utility bills in their own name and get sent home if they do not prepare a school residency letter.',
        watch: 'Correct — Watch! Plan ahead and check your state\'s list of accepted student residency proofs before making the trip.',
        danger: 'Slightly over-flagged: missing residency proof just delays the appointment — it is a prepare-ahead Watch line.'
      },
      actionPrompt: 'Sam lives at home and has no utility bills in Sam\'s name. How can Sam satisfy "Proof of residency"?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Check state DMV rules ahead and bring accepted alternatives like a school residency letter + parent utility bill.', whyNot: '' },
        { id: 'b', text: 'Write Sam\'s name over a parent\'s bill with a pen.', whyNot: 'Altering a bill is fraudulent and will get the application rejected immediately.' },
        { id: 'c', text: 'Show up with no address documents and explain verbally.', whyNot: 'Clerks cannot waive written residency documentation requirements.' }
      ]
    },
    p3: {
      triageWhy: {
        normal: 'Correct — guardian consent for applicants under 18 is a standard procedural requirement (just confirm they bring ID).',
        watch: 'Slightly over-flagged: good to coordinate schedules, though guardian sign-off for minors is a standard government rule.',
        danger: 'Over-flagged: this is a normal eligibility step for minors rather than a red-flag trap.'
      },
      actionPrompt: 'Sam is 17 and applying for a learner\'s permit. What should Sam plan for the guardian signature?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Sign the parent\'s name yourself to save them a trip.', whyNot: 'Signing someone else\'s name on a government form is forgery and voids the application.' },
        { id: 'b', text: 'Confirm whether the parent/guardian must attend in person with their own photo ID (or have the form notarized).', whyNot: '' },
        { id: 'c', text: 'Skip the line because Sam turns 18 next year.', whyNot: 'While under 18, the form cannot be processed without valid guardian authorization.' }
      ]
    },
    p4: {
      triageWhy: {
        normal: 'Under-flagged: hiding corrective lenses or a medical condition can void your license later. Mark it Watch!',
        watch: 'Correct — Watch! Honest disclosure protects both your safety and your legal coverage — eyeglasses are simply noted, not a ban.',
        danger: 'Slightly over-flagged: answering honestly protects you and is routinely accommodated, making it a careful Watch item.'
      },
      actionPrompt: 'Sam wears glasses to see road signs clearly. How should Sam answer "Medical/vision disclosure"?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Check "No" so there are no notes on the license.', whyNot: 'Hiding required vision correction puts you and others at risk and can invalidate coverage after a crash.' },
        { id: 'b', text: 'Skip the vision question completely.', whyNot: 'Incomplete disclosure lines halt the application.' },
        { id: 'c', text: 'Answer honestly ("Corrective lenses: yes") and bring glasses to the vision screening.', whyNot: '' }
      ]
    },
    p5: {
      triageWhy: {
        normal: 'Under-flagged (risky!): swearing accuracy to a state government agency carries real legal penalties.',
        watch: 'Under-flagged: government certification signatures are always High-Stakes.',
        danger: 'Correct — High-Stakes! Double-check every box above before signing a sworn government certification.'
      },
      actionPrompt: 'Before Sam signs the DMV "Certification signature", what should Sam double-check?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Verify legal name, address, date of birth, and disclosures are 100% truthful with no unintended blanks, then sign.', whyNot: '' },
        { id: 'b', text: 'Sign without checking because the clerk already typed it into the computer.', whyNot: 'Clerks make typos too — your signature certifies that the printed record is accurate.' },
        { id: 'c', text: 'Sign with a playful doodle instead of Sam\'s real signature.', whyNot: 'Your signature goes onto your official state ID and must match your real signing style.' }
      ]
    },
    i1: {
      triageWhy: {
        normal: 'Correct — date, time, and place are routine scheduling details (and you are allowed to ask for a mutually agreeable time!).',
        watch: 'Slightly over-flagged: definitely check your calendar, though scheduling info itself is a standard invitation field.',
        danger: 'Over-flagged: an IEP meeting time can always be rescheduled by request — it is not a binding High-Stakes trap.'
      },
      actionPrompt: 'The IEP meeting is scheduled during a class Sam cannot miss. What can Sam and family do?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Skip the meeting silently because the school already picked the time.', whyNot: 'You have a voice in scheduling — staying silent means missing decisions about your own plan.' },
        { id: 'b', text: 'Reply promptly and ask for a mutually agreeable time that works for you and your family.', whyNot: '' },
        { id: 'c', text: 'Assume the date cannot be changed once printed on the notice.', whyNot: 'Schools are required under IDEA to work toward a mutually agreeable meeting time.' }
      ]
    },
    i2: {
      triageWhy: {
        normal: 'Under-flagged: knowing whether the meeting is an annual review, reevaluation, or transition plan tells you what to prepare!',
        watch: 'Correct — Watch! Reading the meeting purpose ahead lets you bring the right questions and goals.',
        danger: 'Slightly over-flagged: the invitation purpose is informative rather than risky — mark it Watch so you prepare well.'
      },
      actionPrompt: 'The invite lists "Annual review + transition planning." How should Sam use that clue?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Ignore it — transition planning is only for adults to fill out.', whyNot: 'Transition planning is specifically about YOUR post-high-school job, college, and independent living goals.' },
        { id: 'b', text: 'Wait until graduation week to think about life after school.', whyNot: 'Starting transition planning in your teens connects you to Vocational Rehabilitation and job coaching early.' },
        { id: 'c', text: 'Jot down 2–3 goals for work, training, or school after graduation to share with the team.', whyNot: '' }
      ]
    },
    i3: {
      triageWhy: {
        normal: 'Under-flagged: if transition is on the agenda, YOU should be listed as an invited participant — check this box carefully!',
        watch: 'Correct — Watch! Verify who will be in the room and confirm that YOU are invited as a real participant.',
        danger: 'Slightly over-flagged: checking the attendee list is a smart Watch step — if someone is missing, you can ask before the meeting.'
      },
      actionPrompt: 'Sam checks "Who is invited" on a transition IEP invite and does not see Sam\'s own name. What should Sam do?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Speak up (with family or case manager) — when transition is discussed, the student should be invited.', whyNot: '' },
        { id: 'b', text: 'Stay out of the meeting because students are only observers.', whyNot: 'By your teens, your IEP transition plan is YOUR plan for life after school — you belong at the table.' },
        { id: 'c', text: 'Refuse to ever attend any school meeting again.', whyNot: 'Advocating to be included gets your own goals and accommodations written into the plan.' }
      ]
    },
    i4: {
      triageWhy: {
        normal: 'Correct — knowing you may bring a relative, advocate, or coach is a helpful standard right on the invitation.',
        watch: 'Slightly over-flagged: you do not need permission to bring someone with knowledge about you — it is a supportive standard option.',
        danger: 'Over-flagged: bringing a support person is a built-in protection, not a danger box.'
      },
      actionPrompt: 'Sam wants an aunt who knows Sam well to join the IEP meeting. What is true here?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Only lawyers are allowed to attend with families.', whyNot: 'Anyone with knowledge or special expertise about the student — relative, mentor, coach, advocate — may attend.' },
        { id: 'b', text: 'Sam and family may invite Sam\'s aunt without needing the school\'s permission (giving a quick heads-up is polite).', whyNot: '' },
        { id: 'c', text: 'An extra guest is forbidden unless everyone votes yes.', whyNot: 'IDEA gives families and students the right to bring support people with knowledge of the student.' }
      ]
    },
    i5: {
      triageWhy: {
        normal: 'Under-flagged: this is the most impactful part of the meeting — rehearsing even two sentences changes outcomes. Mark it Watch!',
        watch: 'Correct — Watch! Preparing what helps you, what gets in your way, and your post-school goals puts you in the driver\'s seat.',
        danger: 'Slightly over-flagged: speaking up at your IEP is empowering rather than dangerous — mark it Watch so you prepare ahead.'
      },
      actionPrompt: 'How can Sam prepare for "What do you want to say?" before the IEP meeting?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Wait to see if anyone remembers to ask at the last 30 seconds.', whyNot: 'Meetings move quickly — bringing a written note ensures your voice is heard.' },
        { id: 'b', text: 'Memorize a 10-page speech word for word.', whyNot: 'Two honest sentences on an index card or phone note work better than a stressful long speech.' },
        { id: 'c', text: 'Practice two plain sentences (e.g., "I want to work with animals after graduation, and written checklists help me most").', whyNot: '' }
      ]
    }
  };

  // Document-level interactive Blank-Line / Red-Flag Audit Checks (1 per doc; balanced bestId indices 0, 1, 2)
  var DOC_AUDIT_CHECKS = {
    jobapp: {
      id: 'audit_jobapp',
      docId: 'jobapp',
      title: 'Pre-Submit Red-Flag Check: Job Application',
      prompt: 'Sam finishes the paper job application, sees the Social Security Number box is still empty, and notices an unused "Previous Employer #3" section above the signature line. What is the safest check before signing?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Write "available upon offer" in the SSN box, write "N/A" across unused employer boxes, re-read every line, then sign.', whyNot: '' },
        { id: 'b', text: 'Fill in Sam\'s full SSN now and leave the unused employer boxes completely blank.', whyNot: 'Giving an SSN before an offer risks identity theft, and leaving empty boxes above a signature invites later edits.' },
        { id: 'c', text: 'Sign the bottom right now and hand it in with empty boxes so HR can fill in the rest.', whyNot: 'Never sign above empty boxes on a certified form.' }
      ],
      takeaway: 'Defer SSN until after a job offer, mark unused sections "N/A", and verify every line before signing.'
    },
    w4: {
      id: 'audit_w4',
      docId: 'w4',
      title: 'Pre-Submit Red-Flag Check: W-4 Tax Withholding',
      prompt: 'Before signing Step 5 of the W-4 at Sam\'s new job, Sam checks Steps 1–4 and sees Step 4(c) "Extra withholding" has a blank line next to a dollar sign ($___). Sam wants normal standard withholding. What should Sam do?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Write "$500" just to fill the blank space.', whyNot: 'Writing $500 takes an extra $500 out of EVERY paycheck!' },
        { id: 'b', text: 'Confirm Sam wants $0 extra withholding, write "0" or draw a neat line through the blank, check name/SSN accuracy, then sign and keep a copy.', whyNot: '' },
        { id: 'c', text: 'Leave Step 1(a) blank since Payroll already knows Sam\'s first name.', whyNot: 'Missing legal name or address delays paychecks and year-end W-2 delivery.' }
      ],
      takeaway: 'Check dollar boxes carefully ("0" or strike-through when none), verify exact legal name, and keep a photo/copy for your records.'
    },
    lease: {
      id: 'audit_lease',
      docId: 'lease',
      title: 'Blank-Line & Totals Audit: Apartment Lease',
      prompt: 'Sam reads the lease: Rent is $950/mo, Security Deposit is $950, and a "Pet / Parking / Other Monthly Fees: $____" line is left blank right above the signature. The landlord says "Don\'t worry, I\'ll email your copy next week." What must Sam do BEFORE signing?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Sign now — the landlord verbally promised $0 extra fees.', whyNot: 'Verbal promises do not override a blank fee line above your signature.' },
        { id: 'b', text: 'Sign now and ask for a copy after moving in.', whyNot: 'Without a copy or photos of every page at signing, you cannot prove what terms were originally written.' },
        { id: 'c', text: 'Verify total move-in cost ($1,900), write "$0 / N/A" and strike through blank fee lines, and photograph every page / get a signed copy immediately.', whyNot: '' }
      ],
      takeaway: 'Verify totals, close every blank line with "$0 / N/A" + strike-through, and never leave without a copy or photos of every page.'
    },
    medical: {
      id: 'audit_medical',
      docId: 'medical',
      title: 'Privacy & Safety Audit: Medical Intake',
      prompt: 'Sam (now 18) finishes listing medications and penicillin allergy. At the bottom is a blank "Authorized to Receive My Medical Records" box with 3 empty lines. Sam wants records kept private for now. What should Sam do?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Write "None — keep records private to patient only" and draw a diagonal line through the remaining blank lines before signing.', whyNot: '' },
        { id: 'b', text: 'Leave all 3 lines blank and sign at the bottom.', whyNot: 'Blank authorization lines above your signature leave ambiguity about who could be added.' },
        { id: 'c', text: 'Skip the Allergies box to keep the visit private.', whyNot: 'Clinicians need your allergies to keep prescriptions safe; control privacy on the HIPAA release box instead.' }
      ],
      takeaway: 'Be thorough on medications/allergies for your own safety, and explicitly lock down the HIPAA release lines with "None" + strike-through.'
    },
    permit: {
      id: 'audit_permit',
      docId: 'permit',
      title: 'Document Readiness Audit: Driver Permit',
      prompt: 'Before heading to the DMV counter with the permit application, Sam checks the folder and sees: a plain photocopy of a birth certificate, a school residency letter, and an unsigned certification line. What needs fixing BEFORE going?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Sign the certification line at home and still bring the photocopy.', whyNot: 'Photocopies of birth certificates are normally refused, wasting the trip.' },
        { id: 'b', text: 'Swap the photocopy for the certified original birth certificate, confirm the second residency proof + guardian ID if under 18, and verify every answer before signing.', whyNot: '' },
        { id: 'c', text: 'Leave the medical/vision box blank so the clerk checks "No".', whyNot: 'Never leave sworn government disclosures blank or inaccurate.' }
      ],
      takeaway: 'Originals/certified copies beat photocopies at government offices — check every required document and verify entries before signing.'
    },
    iep: {
      id: 'audit_iep',
      docId: 'iep',
      title: 'Participation & Copy Audit: IEP Meeting',
      prompt: 'Sam\'s IEP transition meeting wraps up and the coordinator asks Sam and Sam\'s parent to sign the new 14-page IEP right away so they can file it. Sam noticed one job-coaching accommodation was discussed out loud but might not be typed in yet. What is the right move?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'Sign immediately because everyone remembers talking about job coaching.', whyNot: 'If an accommodation is not written into the IEP document, it is not legally guaranteed to happen.' },
        { id: 'b', text: 'Sign and write a note in your own backpack later.', whyNot: 'A private note does not amend the signed official plan.' },
        { id: 'c', text: 'Ask for a full copy to take home, verify the accommodation is in writing, and request edits before signing.', whyNot: '' }
      ],
      takeaway: 'Ask for a take-home copy and make sure every agreed support is actually written into the plan before signing.'
    }
  };

  // Sam Rivera starter templates for the interactive ADA 3-Sentence Request Builder
  var ADA_TEMPLATES = [
    {
      id: 'written_list',
      label: 'Written task list',
      role: 'Grocery clerk shift',
      task: 'I do strong, accurate work when stocking shelves and setting up displays.',
      barrier: 'When several multi-step instructions are given out loud at once, it is hard for me to hold onto every step in order.',
      adjustment: 'Could I get my shift tasks as a short written checklist or take a photo of the task board?'
    },
    {
      id: 'quiet_focus',
      label: 'Noise reduction',
      role: 'Back-office / inventory',
      task: 'I catch inventory errors quickly when I can focus on count sheets.',
      barrier: 'Loud PA announcements and overlapping conversations near the front counter make it hard to track numbers accurately.',
      adjustment: 'Could I wear noise-reducing headphones during inventory counts or complete count sheets in the quiet back corner?'
    },
    {
      id: 'routine_steps',
      label: 'Step-by-step guide',
      role: 'Register closing',
      task: 'I handle customer checkouts reliably once I know the sequence.',
      barrier: 'Sudden changes to closing routines without a visual reference make it difficult to remember the new order of steps.',
      adjustment: 'Could we keep a laminated step-by-step closing card near the register whenever the routine changes?'
    },
    {
      id: 'paced_breaks',
      label: 'Scheduled short breaks',
      role: 'Warehouse / retail floor',
      task: 'I stay steady and accurate through long shifts when my pacing is clear.',
      barrier: 'Standing continuously for four hours without a short reset causes fatigue that slows down my sorting accuracy.',
      adjustment: 'Could I split my break time into two brief five-minute sit-down resets during long shifts?'
    }
  ];

  // ─────────────────────────────────────────────────────────
  // Pure Deterministic Engine (zero React / DOM)
  // Exposed on window.PaperTrailPure and tool config _engine
  // ─────────────────────────────────────────────────────────
  function _isSafeKey(k) {
    return typeof k === 'string' && k.length > 0 && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  }
  function _hasOwn(obj, k) {
    return !!(obj && typeof obj === 'object' && _isSafeKey(k) && Object.prototype.hasOwnProperty.call(obj, k));
  }
  function _getOwn(obj, k, fallback) {
    return _hasOwn(obj, k) ? obj[k] : fallback;
  }
  function _cloneNullMap(val) {
    var out = Object.create(null);
    if (!val || typeof val !== 'object' || Array.isArray(val)) return out;
    var ks = Object.keys(val);
    for (var i = 0; i < ks.length; i++) {
      var k = ks[i];
      if (!_isSafeKey(k)) continue;
      out[k] = val[k];
    }
    return out;
  }
  function deepFreeze(obj, seen) {
    if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return obj;
    var tracker = seen || (typeof WeakSet === 'function' ? new WeakSet() : []);
    if (typeof tracker.has === 'function') {
      if (tracker.has(obj)) return obj;
      tracker.add(obj);
    } else {
      if (tracker.indexOf(obj) !== -1) return obj;
      tracker.push(obj);
    }
    var keys = Object.getOwnPropertyNames(obj);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (typeof obj === 'function' && (key === 'caller' || key === 'callee' || key === 'arguments')) continue;
      var val;
      try { val = obj[key]; } catch (_) { continue; }
      if (val && (typeof val === 'object' || typeof val === 'function')) {
        deepFreeze(val, tracker);
      }
    }
    try { Object.freeze(obj); } catch (_) {}
    return obj;
  }
  function safeObj(val) {
    return (val && typeof val === 'object' && !Array.isArray(val)) ? val : {};
  }
  function safeMap(val) {
    return _cloneNullMap(val);
  }
  function safeIndex(val, len) {
    var n = typeof val === 'number' && isFinite(val) ? Math.floor(val) : 0;
    if (len <= 0) return 0;
    return Math.max(0, Math.min(len - 1, n));
  }
  function clampNum(val, min, max, fallback) {
    var n = typeof val === 'number' ? val : Number(val);
    if (!isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }
  function round2(n) {
    if (!isFinite(n)) return 0;
    return Math.round(n * 100) / 100;
  }
  function countTruthyKeys(obj) {
    var o = safeMap(obj);
    var c = 0;
    var ks = Object.keys(o);
    for (var i = 0; i < ks.length; i++) if (_getOwn(o, ks[i], false)) c++;
    return c;
  }

  function seededHash(str) {
    var s = String(str == null ? '' : str);
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffleChoices(items, seed) {
    if (!Array.isArray(items)) return [];
    var arr = items.slice();
    if (arr.length <= 1) return arr;
    var state = seededHash(seed || 'papertrail') || 1;
    for (var i = arr.length - 1; i > 0; i--) {
      state = (state + 0x6D2B79F5) >>> 0;
      var z = Math.imul(state ^ (state >>> 15), 1 | state);
      z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
      var rnd = ((z ^ (z >>> 14)) >>> 0) / 4294967296;
      var j = Math.floor(rnd * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function getDocumentById(docId) {
    if (typeof docId !== 'string') return null;
    for (var i = 0; i < DOCS.length; i++) {
      if (DOCS[i].id === docId) return DOCS[i];
    }
    return null;
  }

  function getFieldById(docId, fieldId) {
    var doc = getDocumentById(docId);
    if (!doc || typeof fieldId !== 'string') return null;
    for (var i = 0; i < doc.fields.length; i++) {
      if (doc.fields[i].id === fieldId) return doc.fields[i];
    }
    return null;
  }

  function riskRank(level) {
    if (level === 'normal') return 0;
    if (level === 'watch') return 1;
    if (level === 'danger') return 2;
    return -1;
  }

  function evaluateRiskTriage(docId, fieldId, chosenLevel) {
    var field = getFieldById(docId, fieldId);
    var rankChosen = riskRank(chosenLevel);
    if (!field || rankChosen < 0) {
      return {
        valid: false,
        isCorrect: false,
        expected: field ? field.kind : null,
        chosen: chosenLevel || null,
        direction: 'invalid',
        feedback: 'Select Standard, Watch, or High-Stakes to evaluate this field.',
        whyNot: 'Choose one of the three risk levels before checking.'
      };
    }
    var expected = field.kind;
    var isCorrect = chosenLevel === expected;
    var direction = isCorrect ? 'match' : (rankChosen < riskRank(expected) ? 'under' : 'over');
    var fp = _getOwn(FIELD_PRACTICE, field.id, null);
    var specific = (fp && fp.triageWhy) ? _getOwn(fp.triageWhy, chosenLevel, '') : '';
    var fallback = isCorrect
      ? 'Matched — this field is properly tagged.'
      : (direction === 'under'
        ? 'Under-flagged: missing the risk on "' + field.label + '" can expose private info or lock you into unfair terms.'
        : 'Over-flagged: treating "' + field.label + '" as higher risk than it is can stall routine forms and hide real traps.');
    var msg = specific || fallback;
    return {
      valid: true,
      isCorrect: isCorrect,
      expected: expected,
      chosen: chosenLevel,
      direction: direction,
      fieldLabel: field.label,
      feedback: msg,
      whyNot: isCorrect ? '' : msg
    };
  }

  function getFieldAuditPrompt(docId, fieldId, seedSuffix) {
    var field = getFieldById(docId, fieldId);
    if (!field) return null;
    var fp = _getOwn(FIELD_PRACTICE, field.id, null);
    if (!fp) return null;
    return {
      docId: docId,
      fieldId: field.id,
      fieldLabel: field.label,
      actionPrompt: fp.actionPrompt,
      bestId: fp.bestId,
      choices: shuffleChoices(fp.choices, docId + ':' + field.id + ':' + (seedSuffix || 0))
    };
  }

  function evaluateFieldAction(docId, fieldId, chosenId) {
    var field = getFieldById(docId, fieldId);
    var fp = field ? _getOwn(FIELD_PRACTICE, field.id, null) : null;
    if (!field || !fp || typeof chosenId !== 'string') {
      return { valid: false, isCorrect: false, chosenId: chosenId || null, bestId: fp ? fp.bestId : null, feedback: 'Choose an action for Sam Rivera first.', whyNot: '' };
    }
    var picked = null;
    for (var i = 0; i < fp.choices.length; i++) {
      if (fp.choices[i].id === chosenId) { picked = fp.choices[i]; break; }
    }
    if (!picked) {
      return { valid: false, isCorrect: false, chosenId: chosenId, bestId: fp.bestId, feedback: 'Option not found for this field.', whyNot: '' };
    }
    var isCorrect = picked.id === fp.bestId;
    var whyNot = isCorrect ? '' : (picked.whyNot || 'That move leaves Sam exposed or slows down the form unnecessarily.');
    return {
      valid: true,
      isCorrect: isCorrect,
      chosenId: picked.id,
      bestId: fp.bestId,
      feedback: isCorrect ? ('Protective move! ' + field.asking) : whyNot,
      whyNot: whyNot
    };
  }

  function getDocAuditCheck(docId, seedSuffix) {
    if (!_hasOwn(DOC_AUDIT_CHECKS, docId)) return null;
    var chk = DOC_AUDIT_CHECKS[docId];
    return {
      id: chk.id,
      docId: chk.docId,
      title: chk.title,
      prompt: chk.prompt,
      bestId: chk.bestId,
      takeaway: chk.takeaway,
      choices: shuffleChoices(chk.choices, chk.id + ':' + (seedSuffix || 0))
    };
  }

  function evaluateAuditCheck(checkId, chosenId) {
    var chk = null;
    if (_isSafeKey(checkId)) {
      var ks = Object.keys(DOC_AUDIT_CHECKS);
      for (var i = 0; i < ks.length; i++) {
        var entry = _getOwn(DOC_AUDIT_CHECKS, ks[i], null);
        if (entry && (entry.id === checkId || ks[i] === checkId)) {
          chk = entry;
          break;
        }
      }
    }
    if (!chk || typeof chosenId !== 'string') {
      return { valid: false, isCorrect: false, feedback: 'Select an audit action first.', whyNot: '' };
    }
    var picked = null;
    for (var j = 0; j < chk.choices.length; j++) {
      if (chk.choices[j].id === chosenId) { picked = chk.choices[j]; break; }
    }
    if (!picked) return { valid: false, isCorrect: false, feedback: 'Audit choice not found.', whyNot: '' };
    var isCorrect = picked.id === chk.bestId;
    return {
      valid: true,
      isCorrect: isCorrect,
      checkId: chk.id,
      docId: chk.docId,
      chosenId: picked.id,
      bestId: chk.bestId,
      feedback: isCorrect ? ('Audit passed! ' + chk.takeaway) : (picked.whyNot || 'Re-check for blanks, totals, and copies before signing.'),
      whyNot: isCorrect ? '' : (picked.whyNot || ''),
      takeaway: chk.takeaway
    };
  }

  // Strict PII safety detector: catches real-looking SSN, non-555 phone, non-example email,
  // and bank/routing/card digit patterns while ignoring Sam Rivera's reserved fictional data.
  function detectPII(text) {
    var raw = String(text == null ? '' : text);
    if (!raw.trim()) {
      return { hasPII: false, flags: [], summary: '' };
    }
    var flags = [];
    // Strip known Sam Rivera reserved fictional values before scanning
    var scrubbed = raw
      .replace(/000[-\s]?00[-\s]?0000/g, ' ')
      .replace(/\(207\)\s*555-0143/g, ' ')
      .replace(/\b207[-.\s]?555[-.\s]?0143\b/g, ' ')
      .replace(/sam\.rivera\.practice@example\.com/gi, ' ');

    // 1. Real-looking SSN pattern (3-2-4 digits not starting with 000/666/9xx, not 00 middle, not 0000 end)
    var ssnRe = /\b(?!000|666|9\d\d)\d{3}[-\s](?!00)\d{2}[-\s](?!0000)\d{4}\b/;
    var ssnLabeledRe = /\b(?:ssn|social\s*security(?:\s*number)?)\s*[:#=-]?\s*(?!000[-\s]?00[-\s]?0000)\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/i;
    if (ssnRe.test(scrubbed) || ssnLabeledRe.test(scrubbed)) {
      flags.push({
        flagType: 'ssn',
        label: 'Possible Social Security Number detected',
        advice: 'Remove any real SSN immediately. Use Sam Rivera\'s fictional placeholder (000-00-0000) or leave numbers out.'
      });
    }

    // 2. Real-looking phone number (10-digit US phone not using 555 fiction exchange)
    var phoneRe = /(?:^|[^\d])(?:\+?1[-.\s]?)?(?:\(\d{3}\)\s*|\d{3}[-.\s]+)(?!555\b)\d{3}[-.\s]+\d{4}\b/;
    if (phoneRe.test(scrubbed)) {
      flags.push({
        flagType: 'phone',
        label: 'Real-looking phone number detected',
        advice: 'Keep personal phone numbers out of practice forms. Use Sam Rivera\'s fictional 555 number: (207) 555-0143.'
      });
    }

    // 3. Real-looking email (any email whose domain is NOT example.com/org/net)
    var emailMatches = scrubbed.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g) || [];
    var hasRealEmail = false;
    for (var ei = 0; ei < emailMatches.length; ei++) {
      if (!/@(?:example\.(?:com|org|net)|test\.local)$/i.test(emailMatches[ei])) {
        hasRealEmail = true;
        break;
      }
    }
    if (hasRealEmail) {
      flags.push({
        flagType: 'email',
        label: 'Real-looking email address detected',
        advice: 'Keep real emails out of practice drafts. Use sam.rivera.practice@example.com for practice.'
      });
    }

    // 4. Bank routing / account / card number patterns
    var cardOrAcctRe = /\b(?:\d{4}[-\s]?){3}\d{4}\b|\b(?:routing|account|acct|bank|iban|card)\s*(?:number|no\.?|#|:)?\s*[:#=-]?\s*\d{6,17}\b/i;
    var longDigitsRe = /\b(?!0{9,})\d{9,17}\b/;
    if (cardOrAcctRe.test(scrubbed) || longDigitsRe.test(scrubbed.replace(/\b(?:000-00-0000|04\/12\/2008)\b/g, ''))) {
      // Avoid double-flagging a 9-digit unlabeled SSN already caught above unless bank keyword or >=10 digits
      var onlyNineDigitSsn = flags.some(function(f) { return f.flagType === 'ssn'; }) && !cardOrAcctRe.test(scrubbed) && !/\b\d{10,17}\b/.test(scrubbed);
      if (!onlyNineDigitSsn) {
        flags.push({
          flagType: 'bank',
          label: 'Possible bank, routing, or card number detected',
          advice: 'Never enter real bank account, routing, or card numbers in practice exercises. Keep all drafts fictional with Sam Rivera.'
        });
      }
    }

    return {
      hasPII: flags.length > 0,
      flags: flags,
      summary: flags.length > 0
        ? 'Practice safety alert: remove real personal details (' + flags.map(function(f) { return f.flagType.toUpperCase(); }).join(', ') + ') and keep practice fictional with Sam Rivera.'
        : ''
    };
  }

  // Deterministic ADA 3-Sentence Request Validator (Task -> Barrier -> Adjustment, 29 CFR 1630.9)
  var DIAGNOSIS_RE = /\b(?:autis(?:m|tic)|asperger(?:'?s)?|adhd|add\b|dyslexi(?:a|c)|dyscalculia|dysgraphia|bipolar|depress(?:ion|ed)|anxiety\s+disorder|ptsd|ocd\b|schizophreni(?:a|c)|epileps(?:y|tic)|diabet(?:es|ic)|tourette(?:'?s)?|cerebral\s+palsy|down\s+syndrome|learning\s+disability|diagnosed\s+with|my\s+diagnosis|medical\s+condition|doctor\s+diagnosed)\b/i;
  var TASK_HINT_RE = /\b(?:work|job|task|shift|stock|register|clean|sort|count|read|write|check|deliver|serve|help|build|desk|team|customer|order|display|pack|computer|email|kitchen|office|warehouse|store|class|project|schedule|great|strong|good|reliable|accurate|handle|manage|do|finish|complete)\b/i;
  var BARRIER_HINT_RE = /\b(?:hard|difficult|challeng|struggle|barrier|overwhelm|distract|loud|noise|noisy|fast|rush|spoken|verbal|out\s+loud|remember|hold\s+onto|forget|bright|light|glare|stand|standing|fatigue|tired|pain|small\s+print|blur|change|shift|sudden|crowd|interrupt|multi-?step|without|slow|confus|trouble|can'?t|cannot|makes?\s+it)\b/i;
  var ADJUSTMENT_HINT_RE = /\b(?:could\s+i|can\s+i|could\s+we|can\s+we|would\s+it|request|ask|written|checklist|list|photo|picture|email|text|headphone|earplug|quiet|corner|break|breaks|rest|sit|stool|chair|timer|reminder|calendar|visual|card|guide|step-by-step|large\s+print|screen\s+reader|zoom|caption|extra\s+time|flexible|schedule|job\s+coach|mentor|adjust|accommodat|swap|move|use|have|get|keep|split)\b/i;

  function wordCount(str) {
    var s = String(str || '').trim();
    if (!s) return 0;
    return s.split(/\s+/).filter(Boolean).length;
  }

  function ensurePeriod(str, endMark) {
    var s = String(str || '').trim();
    if (!s) return '';
    if (/[.!?]$/.test(s)) return s;
    return s + (endMark || '.');
  }

  function evaluateAccommodationRequest(task, barrier, adjustment) {
    var tStr = String(task == null ? '' : task).trim();
    var bStr = String(barrier == null ? '' : barrier).trim();
    var aStr = String(adjustment == null ? '' : adjustment).trim();
    var combined = [tStr, bStr, aStr].filter(Boolean).join(' ');

    var pii = detectPII(combined);
    var hasDiagnosis = DIAGNOSIS_RE.test(combined);

    var taskPassed = tStr.length >= 12 && wordCount(tStr) >= 3 && TASK_HINT_RE.test(tStr);
    var barrierPassed = bStr.length >= 12 && wordCount(bStr) >= 3 && BARRIER_HINT_RE.test(bStr);
    var adjustmentPassed = aStr.length >= 12 && wordCount(aStr) >= 3 && ADJUSTMENT_HINT_RE.test(aStr);

    var taskTip = taskPassed
      ? 'Clear work task or strength named.'
      : (tStr.length === 0
        ? 'Sentence 1: Name the job task or strength (e.g., "I do accurate work stocking shelves").'
        : 'Add a concrete job task or role detail so the manager sees what you are doing well.');
    var barrierTip = barrierPassed
      ? 'Concrete workplace barrier described clearly.'
      : (bStr.length === 0
        ? 'Sentence 2: Name the work barrier (e.g., "Spoken multi-step directions are hard for me to hold onto").'
        : 'Describe the specific work condition that gets in the way (noise, spoken instructions, standing, fast routine shifts).');
    var adjustmentTip = adjustmentPassed
      ? 'Actionable, specific workplace adjustment proposed.'
      : (aStr.length === 0
        ? 'Sentence 3: Propose a practical adjustment (e.g., "Could I get a written checklist or photo of the board?").'
        : 'Propose a specific tool, format, or routine change you are asking to try (checklist, quiet spot, headphones, brief break).');
    var privacyTip = !hasDiagnosis
      ? 'No unprompted medical diagnosis shared — focused cleanly on job task, barrier, and adjustment.'
      : 'Privacy reminder: you included a medical/diagnosis term. Under 29 CFR 1630.9 you do NOT need to share a diagnosis to request an adjustment — focusing only on the work barrier keeps medical details private unless you choose to disclose.';
    var piiTip = !pii.hasPII
      ? 'PII safety check clear — no real SSN, phone, email, or bank numbers detected.'
      : pii.summary;

    var coreScore = (taskPassed ? 1 : 0) + (barrierPassed ? 1 : 0) + (adjustmentPassed ? 1 : 0);
    var allThreeParts = taskPassed && barrierPassed && adjustmentPassed;
    var readyToSend = allThreeParts && !pii.hasPII;
    var cleanPrivacyReady = readyToSend && !hasDiagnosis;

    var composedScript = [
      tStr ? ensurePeriod(tStr, '.') : '',
      bStr ? ensurePeriod(bStr, '.') : '',
      aStr ? ensurePeriod(aStr, '?') : ''
    ].filter(Boolean).join(' ');

    var emailTemplate = composedScript
      ? 'Subject: Quick request to support my work on shift\n\nHi [Supervisor Name],\n\n' + composedScript + '\n\nThank you — I am glad to talk briefly about what works best for the team.\n\nBest,\n' + PERSONA.name
      : '';

    var feedback = pii.hasPII
      ? pii.summary
      : (cleanPrivacyReady
        ? 'Strong 3-sentence ADA request! All three parts (Task, Barrier, Adjustment) are clear, practical, and keep your medical privacy protected.'
        : (readyToSend
          ? 'All 3 parts are complete and PII-safe! Note: you mentioned a diagnosis — remember you can edit it to describe only the work barrier if you prefer to keep your diagnosis private.'
          : 'Complete all three parts (Task, Barrier, Adjustment) to build a ready-to-use request.'));

    return {
      checks: {
        task: { passed: taskPassed, tip: taskTip },
        barrier: { passed: barrierPassed, tip: barrierTip },
        adjustment: { passed: adjustmentPassed, tip: adjustmentTip },
        privacyNoDiagnosis: { passed: !hasDiagnosis, tip: privacyTip },
        piiSafe: { passed: !pii.hasPII, flags: pii.flags, tip: piiTip }
      },
      pii: pii,
      hasDiagnosis: hasDiagnosis,
      score: coreScore,
      maxScore: 3,
      allThreeParts: allThreeParts,
      readyToSend: readyToSend,
      cleanPrivacyReady: cleanPrivacyReady,
      composedScript: composedScript,
      emailTemplate: emailTemplate,
      feedback: feedback
    };
  }

  // ─────────────────────────────────────────────────────────
  // Clean Local 4-Layer Crisis Screening (988 / 741741 / 911)
  // ─────────────────────────────────────────────────────────
  var CRISIS_RESOURCES = [
    '988 Suicide & Crisis Lifeline: call or text 988 (free, confidential, 24/7)',
    'Crisis Text Line: text HOME to 741741',
    'Immediate danger: call 911 or tell a trusted adult right away'
  ];

  var CRISIS_LOCAL_RE = /\b(?:(?:kill(?:s|ed|ing)?|hurt(?:s|ing)?|harm(?:s|ed|ing)?|cut(?:s|ting)?)\s+(?:my\s*self|myself)|suicid(?:e|al)?|end(?:s|ing)?\s+(?:my\s+life|it\s+all)|want(?:s|ing)?\s+to\s+die|wanna\s+die|(?:don'?t|do\s+not)\s+want\s+to\s+live|not\s+worth\s+living|better\s+off\s+dead|self[-\s]?harm|overdos(?:e|ed|es|ing)|shoot\s+up\s+(?:the\s+)?(?:school|work|place)|kill\s+(?:someone|them|everyone)|hurt(?:ing)?\s+someone\s+at\s+(?:school|work)|hitting\s+me\s+at\s+home|abuse\s+at\s+home)\b/i;

  function normalizeSafetyText(text) {
    return String(text == null ? '' : text)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/[\r\n\t]/g, ' ')
      .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '')
      .replace(/[\u2018\u2019\u201B\u2032]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function _matchesSafetyPayload(item) {
    if (!item) return false;
    if (item === true) return true;
    if (typeof item === 'string') {
      return /(critical|high|crisis|self[_-]?harm|suicid|violence|block)/i.test(item);
    }
    if (Array.isArray(item)) {
      for (var i = 0; i < item.length; i++) {
        if (_matchesSafetyPayload(item[i])) return true;
      }
      return false;
    }
    if (typeof item !== 'object') return false;
    if (item.triggered === true || item.hasCrisis === true || item.flagged === true || item.blocked === true || item.safe === false || item.action === 'block') return true;
    if (typeof item.tier === 'number' && isFinite(item.tier) && item.tier >= 3) return true;
    var tag = String(item.severity || item.level || item.category || item.type || '').toLowerCase();
    if (/crisis|self[_-]?harm|suicid|violence|critical|high/.test(tag)) return true;
    return false;
  }

  function screenSafetyText(text, extraOpts) {
    var norm = normalizeSafetyText(text);
    if (!norm) {
      return { flagged: false, layer: 0, triggerKey: '', normalized: '', message: '', resources: CRISIS_RESOURCES };
    }
    var opts = safeObj(extraOpts);
    var w = (typeof window !== 'undefined') ? window : null;
    // Layer 1: SelHub.safeRehearseCheck / window.safeRehearseCheck / host safeRehearseCheck / AlloSafeRehearse.check
    var layer1Fns = [];
    if (w && w.SelHub && typeof w.SelHub.safeRehearseCheck === 'function') layer1Fns.push(w.SelHub.safeRehearseCheck);
    if (w && typeof w.safeRehearseCheck === 'function' && layer1Fns.indexOf(w.safeRehearseCheck) === -1) layer1Fns.push(w.safeRehearseCheck);
    if (typeof opts.safeRehearseCheck === 'function' && layer1Fns.indexOf(opts.safeRehearseCheck) === -1) layer1Fns.push(opts.safeRehearseCheck);
    if (w && w.AlloSafeRehearse && typeof w.AlloSafeRehearse.check === 'function' && layer1Fns.indexOf(w.AlloSafeRehearse.check) === -1) layer1Fns.push(w.AlloSafeRehearse.check);
    for (var l1 = 0; l1 < layer1Fns.length; l1++) {
      try {
        var cbFired = false;
        var r1 = layer1Fns[l1](norm, {
          toolId: 'paperTrail',
          onSafetyFlag: function() { cbFired = true; }
        });
        if (cbFired || r1 === false || _matchesSafetyPayload(r1)) {
          return {
            flagged: true, layer: 1, triggerKey: 'L1', normalized: norm,
            message: 'You do not have to carry heavy feelings alone. Free, confidential support is available right now.',
            resources: CRISIS_RESOURCES
          };
        }
      } catch (_) {}
    }
    // Layer 2: window.SelHub.scanForCrisis
    if (w && w.SelHub && typeof w.SelHub.scanForCrisis === 'function') {
      try {
        var r2 = w.SelHub.scanForCrisis(norm);
        if (_matchesSafetyPayload(r2)) {
          return {
            flagged: true, layer: 2, triggerKey: 'L2', normalized: norm,
            message: 'You do not have to carry heavy feelings alone. Free, confidential support is available right now.',
            resources: CRISIS_RESOURCES
          };
        }
      } catch (_) {}
    }
    // Layer 3: window.__alloShared.SafetyContentChecker or window.SafetyContentChecker
    var checker = (w && w.__alloShared && w.__alloShared.SafetyContentChecker) || (w && w.SafetyContentChecker) || null;
    if (checker) {
      try {
        var fn = typeof checker === 'function'
          ? checker
          : (typeof checker.check === 'function'
            ? checker.check.bind(checker)
            : (typeof checker.scan === 'function'
              ? checker.scan.bind(checker)
              : (typeof checker.screen === 'function'
                ? checker.screen.bind(checker)
                : (typeof checker.checkText === 'function' ? checker.checkText.bind(checker) : null))));
        if (fn) {
          var r3 = fn(norm);
          if (_matchesSafetyPayload(r3)) {
            return {
              flagged: true, layer: 3, triggerKey: 'L3', normalized: norm,
              message: 'You do not have to carry heavy feelings alone. Free, confidential support is available right now.',
              resources: CRISIS_RESOURCES
            };
          }
        }
      } catch (_) {}
    }
    // Layer 4: Deterministic offline local crisis phrase detector
    if (CRISIS_LOCAL_RE.test(norm)) {
      return {
        flagged: true, layer: 4, triggerKey: 'L4', normalized: norm,
        message: 'It sounds like you may be going through something really hard. Support is free, confidential, and here 24/7.',
        resources: CRISIS_RESOURCES
      };
    }
    return { flagged: false, layer: 0, triggerKey: '', normalized: norm, message: '', resources: CRISIS_RESOURCES };
  }

  // ─────────────────────────────────────────────────────────
  // Wave 23 Pure Financial Literacy Models (Offline, Frozen)
  //   1. Compound Interest & Debt Payoff Comparator (Avalanche vs Snowball)
  //   2. Marginal Tax Bracket & Emergency-Shock Budget Stress-Tester
  //   3. Deterministic Offline Financial Literacy Coach
  // ─────────────────────────────────────────────────────────
  var DEBT_PROFILES = [
    {
      id: 'dp_starter',
      title: 'First-Apartment Starter Mix',
      subtitle: 'Three everyday starter balances: store card, auto repair card, and college payment plan.',
      defaultExtra: 100,
      debts: [
        { id: 'd_store', name: 'Store Credit Card', balance: 850, apr: 26.9, minPayment: 28 },
        { id: 'd_auto', name: 'Auto Repair Card', balance: 1600, apr: 21.9, minPayment: 42 },
        { id: 'd_college', name: 'College Loan', balance: 1900, apr: 6.8, minPayment: 45 }
      ]
    },
    {
      id: 'dp_crunch',
      title: 'High-APR Card Crunch',
      subtitle: 'Two high-interest revolving cards stacked beside a moderate used-car loan.',
      defaultExtra: 120,
      debts: [
        { id: 'd_retail', name: 'Retail Promo Card', balance: 650, apr: 28.9, minPayment: 25 },
        { id: 'd_general', name: 'General Credit Card', balance: 2450, apr: 24.4, minPayment: 65 },
        { id: 'd_car', name: 'Used Car Loan', balance: 2800, apr: 8.5, minPayment: 90 }
      ]
    },
    {
      id: 'dp_trap',
      title: 'Biggest Balance vs Highest APR',
      subtitle: 'A $4,000 low-APR student loan next to a smaller $2,200 credit card at 27.9% APR and a 0% clinic plan.',
      defaultExtra: 110,
      debts: [
        { id: 'd_clinic', name: 'Clinic Payment Plan', balance: 500, apr: 0.0, minPayment: 25 },
        { id: 'd_emerg', name: 'Emergency Credit Card', balance: 2200, apr: 27.9, minPayment: 60 },
        { id: 'd_student', name: 'Federal Student Loan', balance: 4000, apr: 5.5, minPayment: 55 }
      ]
    }
  ];

  // Forecast-Before-Simulate misconception checks (bestId balanced across a, b, c)
  var DEBT_FORECAST_PROMPTS = {
    dp_starter: {
      profileId: 'dp_starter',
      prompt: 'Before running the payoff curves: Sam Rivera adds $100/month extra on top of minimum payments. How will Debt Avalanche (highest APR first) compare to paying only the minimums?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'Minimum-only drags on for years with far more compounding interest, while Avalanche targets 26.9% APR first and slashes total interest.', whyNot: '' },
        { id: 'b', text: 'Paying the minimum clears debt quickly and costs almost the same as adding $100/month.', whyNot: 'Misconception: paying the minimum does NOT clear high-APR debt quickly — at 22%–27% APR, interest eats most of each minimum payment every month, stretching a few thousand dollars across years.' },
        { id: 'c', text: 'Paying the largest balance ($1,900 college loan at 6.8%) first saves the most interest because $1,900 is the biggest number.', whyNot: 'Misconception: highest balance does not always cost the most! A $1,600 card at 21.9% APR accrues nearly 3× more monthly interest than a $1,900 loan at 6.8% APR.' }
      ],
      takeaway: 'High APR compounds every month: putting extra dollars toward the highest APR (Avalanche) cuts total interest the fastest, while Snowball clears small balances early for momentum.'
    },
    dp_crunch: {
      profileId: 'dp_crunch',
      prompt: 'Before simulating: With $120/month extra, both Debt Avalanche (highest APR first) and Debt Snowball (smallest balance first) roll freed minimums forward. What actually happens here?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Minimum-only finishes in under two years because three minimum payments add up to $180/month.', whyNot: 'Misconception: paying only minimums stretches high-APR balances well past 4 years because 24%–29% APR eats a huge slice of each payment before principal drops.' },
        { id: 'b', text: 'Both Avalanche and Snowball cut years and hundreds in interest versus minimum-only, with Avalanche minimizing total interest paid.', whyNot: '' },
        { id: 'c', text: 'The $2,800 used car loan at 8.5% APR costs more monthly interest than the $2,450 card at 24.4% APR.', whyNot: 'Check APR × balance: $2,450 × 24.4% / 12 ≈ $50/mo in interest, more than double the $2,800 × 8.5% / 12 ≈ $20/mo on the car loan!' }
      ],
      takeaway: 'Rolling freed minimums plus even $120/month extra breaks the minimum-payment treadmill; targeting highest APR minimizes total dollars lost to interest.'
    },
    dp_trap: {
      profileId: 'dp_trap',
      prompt: 'Before simulating: In this mix ($500 at 0% APR, $2,200 at 27.9% APR, $4,000 at 5.5% APR), which strategy saves the MOST interest — and which single debt is costing the most interest per month?',
      bestId: 'c',
      choices: [
        { id: 'a', text: 'The $4,000 student loan costs the most interest every month because highest balance always costs most.', whyNot: 'Misconception: highest balance does NOT always cost most! $4,000 at 5.5% APR costs ~$18.33/mo in interest, whereas $2,200 at 27.9% APR costs ~$51.15/mo — nearly 3× as much!' },
        { id: 'b', text: 'Snowball (paying the 0% clinic plan first) mathematically saves more interest than Avalanche.', whyNot: 'Paying extra on a 0% APR balance saves $0 in interest while the 27.9% APR credit card keeps compounding every month. Snowball gives a quick account-closure win, not the lowest interest cost.' },
        { id: 'c', text: 'The $2,200 card at 27.9% APR costs the most monthly interest, so Avalanche (targeting 27.9% first) saves the most total interest.', whyNot: '' }
      ],
      takeaway: 'Interest drag depends on Balance × APR, not balance alone. Avalanche beats Snowball on total interest whenever a high-APR debt is not the smallest balance.'
    }
  };

  function getDebtProfileById(profileId) {
    if (!_isSafeKey(profileId)) return null;
    for (var i = 0; i < DEBT_PROFILES.length; i++) {
      if (DEBT_PROFILES[i].id === profileId) return DEBT_PROFILES[i];
    }
    return null;
  }

  function simulateDebtStrategy(debtsInput, extraMonthly, strategy, maxMonths) {
    var mode = (strategy === 'avalanche' || strategy === 'snowball') ? strategy : 'minimum';
    var cap = clampNum(maxMonths, 12, 600, 360);
    var extra = mode === 'minimum' ? 0 : clampNum(extraMonthly, 0, 10000, 0);
    var rawDebts = Array.isArray(debtsInput) ? debtsInput : [];
    var items = [];
    var startingBalance = 0;
    var totalBaseMin = 0;
    for (var i = 0; i < rawDebts.length; i++) {
      var dItem = safeObj(rawDebts[i]);
      var bal = clampNum(dItem.balance, 0, 1000000, 0);
      var apr = clampNum(dItem.apr, 0, 100, 0);
      var minP = clampNum(dItem.minPayment, 1, 100000, 25);
      if (bal <= 0) continue;
      startingBalance += bal;
      totalBaseMin += minP;
      items.push({ id: String(dItem.id || ('d' + i)), name: String(dItem.name || ('Debt ' + (i + 1))), balance: bal, apr: apr, minPayment: minP, paidMonth: null });
    }
    var series = [{ month: 0, totalBalance: round2(startingBalance), cumulativeInterest: 0 }];
    var totalInterest = 0;
    var totalPaid = 0;
    var months = 0;
    var firstPayoffMonth = null;
    var debtPayoffOrder = [];

    while (months < cap) {
      var activeCount = 0;
      for (var a = 0; a < items.length; a++) if (items[a].balance > 0.005) activeCount++;
      if (activeCount === 0) break;
      months++;
      // Step 1: accrue monthly compounding interest
      for (var b = 0; b < items.length; b++) {
        if (items[b].balance <= 0.005) continue;
        var mInt = items[b].balance * (items[b].apr / 100 / 12);
        items[b].balance += mInt;
        totalInterest += mInt;
      }
      // Step 2: pay minimums on every active debt
      var paidThisMonth = 0;
      for (var m = 0; m < items.length; m++) {
        if (items[m].balance <= 0.005) continue;
        var payMin = Math.min(items[m].balance, items[m].minPayment);
        items[m].balance -= payMin;
        paidThisMonth += payMin;
        totalPaid += payMin;
        if (items[m].balance <= 0.005) {
          items[m].balance = 0;
          if (items[m].paidMonth === null) {
            items[m].paidMonth = months;
            if (firstPayoffMonth === null) firstPayoffMonth = months;
            debtPayoffOrder.push(items[m].name);
          }
        }
      }
      // Step 3: apply rollover minimums + extra payment for Avalanche or Snowball
      if (mode !== 'minimum') {
        var budget = totalBaseMin + extra;
        var pool = Math.max(0, budget - paidThisMonth);
        if (pool > 0.005) {
          var remaining = items.filter(function(it) { return it.balance > 0.005; });
          remaining.sort(function(x, y) {
            if (mode === 'avalanche') {
              if (y.apr !== x.apr) return y.apr - x.apr;
              return x.balance - y.balance;
            }
            if (x.balance !== y.balance) return x.balance - y.balance;
            return y.apr - x.apr;
          });
          for (var r = 0; r < remaining.length && pool > 0.005; r++) {
            var target = remaining[r];
            var extraPay = Math.min(target.balance, pool);
            target.balance -= extraPay;
            pool -= extraPay;
            totalPaid += extraPay;
            if (target.balance <= 0.005) {
              target.balance = 0;
              if (target.paidMonth === null) {
                target.paidMonth = months;
                if (firstPayoffMonth === null) firstPayoffMonth = months;
                debtPayoffOrder.push(target.name);
              }
            }
          }
        }
      }
      var endBal = 0;
      for (var e = 0; e < items.length; e++) endBal += items[e].balance;
      series.push({ month: months, totalBalance: round2(endBal), cumulativeInterest: round2(totalInterest) });
      if (endBal <= 0.005) break;
    }

    var finalBal = 0;
    for (var f = 0; f < items.length; f++) finalBal += items[f].balance;
    var paidOff = finalBal <= 0.01;
    return {
      strategy: mode,
      startingBalance: round2(startingBalance),
      extraMonthly: round2(extra),
      months: months,
      years: round2(months / 12),
      totalInterest: round2(totalInterest),
      totalPaid: round2(totalPaid),
      endingBalance: round2(finalBal),
      paidOff: paidOff,
      hitCap: !paidOff && months >= cap,
      firstPayoffMonth: firstPayoffMonth,
      debtPayoffOrder: debtPayoffOrder,
      series: series
    };
  }

  function compareDebtStrategies(profileOrDebts, extraMonthly) {
    var profile = typeof profileOrDebts === 'string'
      ? (getDebtProfileById(profileOrDebts) || DEBT_PROFILES[0])
      : (Array.isArray(profileOrDebts) ? { id: 'custom', debts: profileOrDebts, defaultExtra: 100 } : (safeObj(profileOrDebts).debts ? profileOrDebts : DEBT_PROFILES[0]));
    var extra = clampNum(extraMonthly, 0, 10000, profile.defaultExtra || 100);
    var minimum = simulateDebtStrategy(profile.debts, 0, 'minimum', 360);
    var avalanche = simulateDebtStrategy(profile.debts, extra, 'avalanche', 360);
    var snowball = simulateDebtStrategy(profile.debts, extra, 'snowball', 360);
    return {
      profileId: profile.id,
      startingBalance: minimum.startingBalance,
      extraMonthly: round2(extra),
      minimum: minimum,
      avalanche: avalanche,
      snowball: snowball,
      avalancheInterestSavedVsMin: round2(Math.max(0, minimum.totalInterest - avalanche.totalInterest)),
      snowballInterestSavedVsMin: round2(Math.max(0, minimum.totalInterest - snowball.totalInterest)),
      avalancheInterestSavedVsSnowball: round2(Math.max(0, snowball.totalInterest - avalanche.totalInterest)),
      monthsSavedVsMin: Math.max(0, minimum.months - avalanche.months),
      fastWinDiffMonths: (avalanche.firstPayoffMonth != null && snowball.firstPayoffMonth != null)
        ? (avalanche.firstPayoffMonth - snowball.firstPayoffMonth)
        : 0
    };
  }

  function getDebtForecastPrompt(profileId, seedSuffix) {
    var entry = _getOwn(DEBT_FORECAST_PROMPTS, profileId, null);
    if (!entry) return null;
    return {
      profileId: entry.profileId,
      prompt: entry.prompt,
      bestId: entry.bestId,
      takeaway: entry.takeaway,
      choices: shuffleChoices(entry.choices, 'debt:' + entry.profileId + ':' + (seedSuffix || 0))
    };
  }

  function evaluateDebtForecast(profileId, choiceId) {
    var entry = _getOwn(DEBT_FORECAST_PROMPTS, profileId, null);
    if (!entry || typeof choiceId !== 'string') {
      return { valid: false, isCorrect: false, feedback: 'Choose a forecast before running the payoff curves.', whyNot: '' };
    }
    var picked = null;
    for (var i = 0; i < entry.choices.length; i++) {
      if (entry.choices[i].id === choiceId) { picked = entry.choices[i]; break; }
    }
    if (!picked) return { valid: false, isCorrect: false, feedback: 'Forecast choice not found.', whyNot: '' };
    var isCorrect = picked.id === entry.bestId;
    return {
      valid: true,
      isCorrect: isCorrect,
      profileId: entry.profileId,
      chosenId: picked.id,
      bestId: entry.bestId,
      feedback: isCorrect ? ('Strong forecast! ' + entry.takeaway) : (picked.whyNot || entry.takeaway),
      whyNot: isCorrect ? '' : (picked.whyNot || ''),
      takeaway: entry.takeaway
    };
  }

  // 2025 IRS Single Filer Federal Progressive Brackets (illustrative educational schedule)
  var STANDARD_DEDUCTION_SINGLE = 15000;
  var FICA_SS_RATE = 0.062;
  var FICA_SS_CAP = 176100;
  var FICA_MEDICARE_RATE = 0.0145;
  var FEDERAL_BRACKETS_SINGLE = [
    { rate: 0.10, cap: 11925, label: '10%' },
    { rate: 0.12, cap: 48475, label: '12%' },
    { rate: 0.22, cap: 103350, label: '22%' },
    { rate: 0.24, cap: 197300, label: '24%' },
    { rate: 0.32, cap: 250525, label: '32%' },
    { rate: 0.35, cap: 626350, label: '35%' },
    { rate: 0.37, cap: Infinity, label: '37%' }
  ];

  var EMERGENCY_SHOCKS = [
    {
      id: 'sh_brake',
      title: '$650 Sudden Brake Repair',
      shockType: 'expense',
      fixedCost: 650,
      summary: 'Your car brakes grind on the commute to work — unsafe to drive until repaired today.'
    },
    {
      id: 'sh_urgent',
      title: '$900 Urgent Care & X-Ray',
      shockType: 'expense',
      fixedCost: 900,
      summary: 'Weekend ankle injury and prescription before your annual health deductible is met.'
    },
    {
      id: 'sh_leave',
      title: '2-Week Unpaid Leave',
      shockType: 'lost_pay',
      weeksLost: 2,
      summary: 'Two weeks off without paid sick leave while rent, groceries, and utilities still come due.'
    }
  ];

  // Tax & Emergency-Shock misconception checks (bestId balanced across a, b, c)
  var TAX_MYTH_CHECKS = {
    tm_bracket: {
      id: 'tm_bracket',
      title: 'The #1 Paycheck Raise Myth',
      prompt: 'Sam Rivera earns $62,000/yr (top federal bracket: 12%). Sam gets a $5,000 raise to $67,000/yr, crossing into the 22% federal bracket (which starts above $63,475 gross after the $15,000 standard deduction). What happens to Sam\'s total take-home pay?',
      bestId: 'b',
      choices: [
        { id: 'a', text: 'Sam\'s total take-home pay drops because all $67,000 is now taxed at 22% instead of 12%.', whyNot: 'Myth busted! A raise into a higher tax bracket NEVER makes your total take-home pay drop. Progressive brackets tax ONLY the dollars above the threshold ($3,525 here) at 22%; every earlier dollar stays at 0%, 10%, and 12%.' },
        { id: 'b', text: 'Sam\'s take-home pay goes UP — only the dollars above the 22% threshold are taxed at 22%, while earlier dollars stay in the 0%, 10%, and 12% brackets.', whyNot: '' },
        { id: 'c', text: 'Sam\'s federal tax does not change at all because FICA replaces federal tax after a raise.', whyNot: 'FICA (7.65% for Social Security & Medicare) is separate from federal income tax — both apply to new wages, and net take-home still increases cleanly.' }
      ],
      takeaway: 'Marginal rate applies ONLY to your next dollar, never your whole paycheck. Your effective (average) tax rate is always lower than your top marginal bracket.'
    },
    tm_buffer: {
      id: 'tm_buffer',
      title: 'Emergency Shock & Debt Spiral Check',
      prompt: 'Sam faces a $900 urgent care bill or 2 weeks of unpaid leave. Why does a 3-month emergency buffer change the true cost of that shock so dramatically compared to a 0-month buffer?',
      bestId: 'a',
      choices: [
        { id: 'a', text: 'With 0 months saved, the shock lands on a ~24% APR credit card or causes late fees, multiplying the bill; a 3-month buffer absorbs the shock at $0 extra interest.', whyNot: '' },
        { id: 'b', text: 'Both buffers cost the exact same total dollars over the year because you still pay the $900 bill either way.', whyNot: 'Financing a $900 shock on a 24%–28% APR card (or paying bounced-rent late fees) adds hundreds in compounding interest and penalties on top of the original shock.' },
        { id: 'c', text: 'An emergency buffer is only useful after all student loans are paid down to $0.', whyNot: 'Without even a starter emergency buffer, a single $650 brake repair pushes you right back onto high-APR credit cards while you are trying to pay down debt.' }
      ],
      takeaway: 'An emergency buffer is a shock absorber: even building from 0 months toward 1–3 months of essentials stops one bad week from turning into high-APR debt.'
    }
  };

  function getShockById(shockId) {
    if (!_isSafeKey(shockId)) return null;
    for (var i = 0; i < EMERGENCY_SHOCKS.length; i++) {
      if (EMERGENCY_SHOCKS[i].id === shockId) return EMERGENCY_SHOCKS[i];
    }
    return null;
  }

  function computePaycheckBreakdown(annualGross, payPeriodsPerYear) {
    var gross = clampNum(annualGross, 0, 500000, 48000);
    var periods = (payPeriodsPerYear === 12 || payPeriodsPerYear === 26 || payPeriodsPerYear === 24 || payPeriodsPerYear === 52) ? payPeriodsPerYear : 26;
    var stdDed = Math.min(gross, STANDARD_DEDUCTION_SINGLE);
    var taxable = Math.max(0, gross - stdDed);
    var slices = [{
      label: '0% (Std Deduction)',
      rate: 0,
      from: 0,
      to: round2(stdDed),
      taxedDollars: round2(stdDed),
      taxOwed: 0
    }];
    var prevCap = 0;
    var federalTax = 0;
    var marginalRate = taxable > 0 ? FEDERAL_BRACKETS_SINGLE[0].rate : 0;
    for (var i = 0; i < FEDERAL_BRACKETS_SINGLE.length; i++) {
      var br = FEDERAL_BRACKETS_SINGLE[i];
      if (taxable <= prevCap) break;
      var upper = br.cap === Infinity ? taxable : Math.min(taxable, br.cap);
      var span = Math.max(0, upper - prevCap);
      var taxInSlice = span * br.rate;
      federalTax += taxInSlice;
      marginalRate = br.rate;
      slices.push({
        label: br.label + ' bracket',
        rate: br.rate,
        from: round2(stdDed + prevCap),
        to: round2(stdDed + upper),
        taxedDollars: round2(span),
        taxOwed: round2(taxInSlice)
      });
      prevCap = br.cap;
    }
    var ssTax = Math.min(gross, FICA_SS_CAP) * FICA_SS_RATE;
    var medicareTax = gross * FICA_MEDICARE_RATE;
    var ficaTax = ssTax + medicareTax;
    var totalTax = federalTax + ficaTax;
    var annualNet = Math.max(0, gross - totalTax);
    return {
      annualGross: round2(gross),
      standardDeduction: round2(stdDed),
      taxableIncome: round2(taxable),
      slices: slices,
      federalTax: round2(federalTax),
      socialSecurityTax: round2(ssTax),
      medicareTax: round2(medicareTax),
      ficaTax: round2(ficaTax),
      totalTax: round2(totalTax),
      annualNet: round2(annualNet),
      monthlyGross: round2(gross / 12),
      monthlyNet: round2(annualNet / 12),
      payPeriodsPerYear: periods,
      perPaycheckGross: round2(gross / periods),
      perPaycheckNet: round2(annualNet / periods),
      marginalRate: marginalRate,
      marginalRatePct: round2(marginalRate * 100),
      effectiveFederalRatePct: gross > 0 ? round2((federalTax / gross) * 100) : 0,
      effectiveTotalRatePct: gross > 0 ? round2((totalTax / gross) * 100) : 0
    };
  }

  function compareRaiseAcrossBracket(baseGross, raiseAmount) {
    var base = clampNum(baseGross, 0, 450000, 62000);
    var raise = clampNum(raiseAmount, 0, 100000, 5000);
    var before = computePaycheckBreakdown(base, 26);
    var after = computePaycheckBreakdown(base + raise, 26);
    var extraFedTax = round2(after.federalTax - before.federalTax);
    var extraFicaTax = round2(after.ficaTax - before.ficaTax);
    var extraTotalTax = round2(after.totalTax - before.totalTax);
    var netGain = round2(after.annualNet - before.annualNet);
    return {
      baseGross: before.annualGross,
      newGross: after.annualGross,
      raiseAmount: round2(raise),
      beforeMarginalPct: before.marginalRatePct,
      afterMarginalPct: after.marginalRatePct,
      crossedBracket: after.marginalRatePct > before.marginalRatePct,
      extraFedTax: extraFedTax,
      extraFicaTax: extraFicaTax,
      extraTotalTax: extraTotalTax,
      netGainAnnual: netGain,
      netGainMonthly: round2(netGain / 12),
      takeHomeIncreased: netGain > 0
    };
  }

  function _evalBufferScenario(monthlyNet, monthlyEssentials, shockCost, monthsSaved) {
    var mSaved = clampNum(monthsSaved, 0, 12, 0);
    var bufferDollars = round2(monthlyEssentials * mSaved);
    var monthlySurplus = round2(monthlyNet - monthlyEssentials);
    var cashRemaining = round2(Math.max(0, bufferDollars - shockCost));
    var creditCardGap = round2(Math.max(0, shockCost - bufferDollars));
    // If shortfall sits on a typical 24.9% APR card paid off over 12 months
    var cardInterestEst = creditCardGap > 0 ? round2(creditCardGap * 0.249 * 0.55) : 0;
    var monthsToRecover = creditCardGap > 0
      ? (monthlySurplus > 25 ? Math.ceil((creditCardGap + cardInterestEst) / monthlySurplus) : null)
      : (monthlySurplus > 25 ? Math.ceil(Math.min(bufferDollars, shockCost) / monthlySurplus) : null);
    var risk = creditCardGap > 0 ? (monthlySurplus <= 100 ? 'high' : 'moderate') : 'low';
    return {
      monthsSaved: mSaved,
      bufferDollars: bufferDollars,
      shockCost: round2(shockCost),
      cashRemaining: cashRemaining,
      creditCardGap: creditCardGap,
      cardInterestEst: cardInterestEst,
      monthsToRecover: monthsToRecover,
      coveredInCash: creditCardGap <= 0,
      debtSpiralRisk: risk
    };
  }

  function stressTestBudgetShock(annualGross, monthlyEssentials, shockId, emergencyMonths) {
    var pay = computePaycheckBreakdown(annualGross, 26);
    var essentials = clampNum(monthlyEssentials, 300, 25000, 2400);
    var shock = getShockById(shockId) || EMERGENCY_SHOCKS[0];
    var shockCost = shock.shockType === 'lost_pay'
      ? round2((pay.annualNet / 52) * (shock.weeksLost || 2))
      : round2(shock.fixedCost || 650);
    var monthlySurplus = round2(pay.monthlyNet - essentials);
    return {
      paycheck: pay,
      shock: shock,
      monthlyEssentials: round2(essentials),
      monthlySurplus: monthlySurplus,
      shockCost: shockCost,
      zeroBuffer: _evalBufferScenario(pay.monthlyNet, essentials, shockCost, 0),
      threeMonthBuffer: _evalBufferScenario(pay.monthlyNet, essentials, shockCost, 3),
      currentBuffer: _evalBufferScenario(pay.monthlyNet, essentials, shockCost, clampNum(emergencyMonths, 0, 6, 0))
    };
  }

  function getTaxMythCheck(checkId, seedSuffix) {
    var entry = _getOwn(TAX_MYTH_CHECKS, checkId, null);
    if (!entry) return null;
    return {
      id: entry.id,
      title: entry.title,
      prompt: entry.prompt,
      bestId: entry.bestId,
      takeaway: entry.takeaway,
      choices: shuffleChoices(entry.choices, 'tax:' + entry.id + ':' + (seedSuffix || 0))
    };
  }

  function evaluateTaxMythCheck(checkId, choiceId) {
    var entry = _getOwn(TAX_MYTH_CHECKS, checkId, null);
    if (!entry || typeof choiceId !== 'string') {
      return { valid: false, isCorrect: false, feedback: 'Select an answer to check your tax intuition.', whyNot: '' };
    }
    var picked = null;
    for (var i = 0; i < entry.choices.length; i++) {
      if (entry.choices[i].id === choiceId) { picked = entry.choices[i]; break; }
    }
    if (!picked) return { valid: false, isCorrect: false, feedback: 'Choice not found.', whyNot: '' };
    var isCorrect = picked.id === entry.bestId;
    return {
      valid: true,
      isCorrect: isCorrect,
      checkId: entry.id,
      chosenId: picked.id,
      bestId: entry.bestId,
      feedback: isCorrect ? ('Spot on! ' + entry.takeaway) : (picked.whyNot || entry.takeaway),
      whyNot: isCorrect ? '' : (picked.whyNot || ''),
      takeaway: entry.takeaway
    };
  }

  // Deterministic Offline Financial Literacy Coach (0 AI calls, pure quantitative Socratic engine)
  function analyzeFinancialProfile(rawInputs) {
    var inp = safeObj(rawInputs);
    var annualGross = clampNum(inp.annualGross, 0, 500000, 48000);
    var monthlyEssentials = clampNum(inp.monthlyEssentials, 300, 25000, 2400);
    var profile = typeof inp.debtProfileId === 'string'
      ? (getDebtProfileById(inp.debtProfileId) || DEBT_PROFILES[0])
      : DEBT_PROFILES[0];
    var debts = Array.isArray(inp.debts) ? inp.debts : profile.debts;
    var extraMonthly = clampNum(inp.extraMonthly, 0, 10000, profile.defaultExtra || 100);
    var emergencyMonths = clampNum(inp.emergencyMonths, 0, 6, 0);
    var shockId = _isSafeKey(inp.shockId) ? inp.shockId : 'sh_brake';

    var pay = computePaycheckBreakdown(annualGross, 26);
    var shockRes = stressTestBudgetShock(annualGross, monthlyEssentials, shockId, emergencyMonths);
    var debtCmp = compareDebtStrategies(debts, extraMonthly);

    var totalDebt = 0;
    var totalMin = 0;
    var highestApr = 0;
    var weightedAprNum = 0;
    var annualInterestDrag = 0;
    for (var i = 0; i < debts.length; i++) {
      var dItem = safeObj(debts[i]);
      var bal = clampNum(dItem.balance, 0, 1000000, 0);
      var apr = clampNum(dItem.apr, 0, 100, 0);
      var minP = clampNum(dItem.minPayment, 0, 100000, 0);
      totalDebt += bal;
      totalMin += minP;
      if (apr > highestApr) highestApr = apr;
      weightedAprNum += bal * apr;
      annualInterestDrag += bal * (apr / 100);
    }
    var weightedApr = totalDebt > 0 ? round2(weightedAprNum / totalDebt) : 0;
    var plannedDebtPayment = round2(totalMin + extraMonthly);
    var debtToIncomePct = pay.monthlyGross > 0 ? round2((plannedDebtPayment / pay.monthlyGross) * 100) : 0;
    var minDtiPct = pay.monthlyGross > 0 ? round2((totalMin / pay.monthlyGross) * 100) : 0;
    var bracketGapPct = round2(Math.max(0, pay.marginalRatePct - pay.effectiveFederalRatePct));
    var freeCashAfterDebt = round2(pay.monthlyNet - monthlyEssentials - plannedDebtPayment);

    var score = 100;
    if (emergencyMonths < 1) score -= 28;
    else if (emergencyMonths < 3) score -= 12;
    if (highestApr >= 24) score -= 22;
    else if (highestApr >= 15) score -= 12;
    if (minDtiPct > 25) score -= 20;
    else if (minDtiPct > 15) score -= 10;
    if (freeCashAfterDebt < 0) score -= 20;
    else if (freeCashAfterDebt < 150) score -= 8;
    if (extraMonthly <= 0 && totalDebt > 0) score -= 10;
    score = Math.max(10, Math.min(100, Math.round(score)));
    var statusBand = score >= 75 ? 'strong' : (score >= 48 ? 'building' : 'fragile');

    var socraticSteps = [];
    if (!shockRes.currentBuffer.coveredInCash) {
      socraticSteps.push({
        topic: 'Emergency Runway',
        question: 'Right now a ' + shockRes.shock.title + ' leaves a $' + Math.round(shockRes.currentBuffer.creditCardGap) + ' cash shortfall (buffer: $' + Math.round(shockRes.currentBuffer.bufferDollars) + ' vs impact: $' + Math.round(shockRes.shockCost) + '). What happens if you route part of your monthly surplus into a stronger emergency shield before throwing every extra dollar at low-APR loans?',
        nextStep: 'Grow your emergency buffer toward ' + Math.max(1, Math.ceil(shockRes.shockCost / Math.max(1, monthlyEssentials))) + ' months of essentials ($' + Math.round(Math.max(monthlyEssentials, shockRes.shockCost)) + ') so one unexpected bill or unpaid leave does not bounce onto a 24%+ APR card.'
      });
    } else {
      socraticSteps.push({
        topic: 'Emergency Runway',
        question: 'Your ' + emergencyMonths + '-month buffer ($' + Math.round(shockRes.currentBuffer.bufferDollars) + ') covers ' + shockRes.shock.title + ' in cash. How quickly would you refill the $' + Math.round(shockRes.shockCost) + ' withdrawn?',
        nextStep: 'Keep emergency cash in a separate no-fee savings account and auto-refill after any unexpected bill.'
      });
    }
    if (highestApr >= 20) {
      socraticSteps.push({
        topic: 'APR Interest Drag',
        question: 'Your highest debt sits at ' + highestApr.toFixed(1) + '% APR (~$' + Math.round(annualInterestDrag) + '/yr interest drag across active balances). Why does Avalanche save $' + Math.round(debtCmp.avalancheInterestSavedVsMin) + ' versus paying only minimums?',
        nextStep: 'Attack the ' + highestApr.toFixed(1) + '% APR balance first with extra payments (Avalanche) while paying every other minimum on time.'
      });
    } else {
      socraticSteps.push({
        topic: 'Debt Payoff Pace',
        question: 'Your weighted APR is ' + weightedApr.toFixed(1) + '% with ' + debtToIncomePct.toFixed(1) + '% of gross income going toward debt. How many months does adding $50 more per month shave off payoff?',
        nextStep: 'Keep automatic minimum payments on every account so you protect credit history while chipping away at principal.'
      });
    }
    socraticSteps.push({
      topic: 'Marginal vs Effective Tax',
      question: 'Your top federal bracket is ' + pay.marginalRatePct.toFixed(0) + '%, yet your effective federal rate is only ' + pay.effectiveFederalRatePct.toFixed(1) + '% (' + bracketGapPct.toFixed(1) + ' percentage points lower). Why is turning down a raise or overtime to "stay in a lower bracket" always a losing trade?',
      nextStep: 'Verify W-4 withholding whenever you start a second job or get a raise so you keep steady paychecks without an April surprise.'
    });
    if (freeCashAfterDebt < 0) {
      socraticSteps.push({
        topic: 'Cash-Flow Alert',
        question: 'Essentials ($' + Math.round(monthlyEssentials) + ') plus planned debt payments ($' + Math.round(plannedDebtPayment) + ') exceed monthly net pay ($' + Math.round(pay.monthlyNet) + ') by $' + Math.round(Math.abs(freeCashAfterDebt)) + '/mo. Which commitment can be adjusted so the plan stays sustainable?',
        nextStep: 'Lower extra debt payments temporarily until monthly net pay covers essentials + minimums with breathing room.'
      });
    }

    return {
      healthScore: score,
      statusBand: statusBand,
      monthlyGross: pay.monthlyGross,
      monthlyNet: pay.monthlyNet,
      monthlyEssentials: round2(monthlyEssentials),
      totalDebt: round2(totalDebt),
      totalMinDebtPayments: round2(totalMin),
      plannedDebtPayment: plannedDebtPayment,
      freeCashAfterDebt: freeCashAfterDebt,
      debtToIncomePct: debtToIncomePct,
      minDtiPct: minDtiPct,
      highestApr: round2(highestApr),
      weightedApr: weightedApr,
      annualInterestDrag: round2(annualInterestDrag),
      marginalRatePct: pay.marginalRatePct,
      effectiveFederalRatePct: pay.effectiveFederalRatePct,
      effectiveTotalRatePct: pay.effectiveTotalRatePct,
      bracketGapPct: bracketGapPct,
      emergencyRunwayMonths: emergencyMonths,
      shockCovered: shockRes.currentBuffer.coveredInCash,
      socraticSteps: socraticSteps
    };
  }

  function getDocumentMastery(docId, fieldTriage, fieldAction, auditDone) {
    var doc = getDocumentById(docId);
    if (!doc) return { totalFields: 0, triagedCount: 0, actionCount: 0, verifiedCount: 0, auditPassed: false, pct: 0, mastered: false };
    var ft = safeMap(fieldTriage);
    var fa = safeMap(fieldAction);
    var ad = safeMap(auditDone);
    var triagedCount = 0;
    var actionCount = 0;
    var verifiedCount = 0;
    for (var i = 0; i < doc.fields.length; i++) {
      var key = doc.id + ':' + doc.fields[i].id;
      var tRec = safeObj(_getOwn(ft, key, null));
      var aRec = safeObj(_getOwn(fa, key, null));
      if (tRec.isCorrect === true) triagedCount++;
      if (aRec.isCorrect === true) actionCount++;
      if (tRec.isCorrect === true && aRec.isCorrect === true) verifiedCount++;
    }
    var auditRec = safeObj(_getOwn(ad, doc.id, null));
    var auditPassed = auditRec.isCorrect === true;
    var totalUnits = doc.fields.length + 1;
    var doneUnits = verifiedCount + (auditPassed ? 1 : 0);
    var pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
    return {
      totalFields: doc.fields.length,
      triagedCount: triagedCount,
      actionCount: actionCount,
      verifiedCount: verifiedCount,
      auditPassed: auditPassed,
      pct: pct,
      mastered: verifiedCount === doc.fields.length && auditPassed
    };
  }

  function sanitizeState(raw) {
    var d = safeObj(raw);
    var rawView = typeof d.view === 'string' ? d.view : 'home';
    var view = (rawView === 'home' || rawView === 'doc' || rawView === 'scenarios' || rawView === 'scripts' || rawView === 'work' || rawView === 'finance')
      ? rawView
      : ((rawView === 'debt' || rawView === 'tax') ? 'finance' : 'home');
    var finTab = d.finTab === 'tax' || rawView === 'tax' ? 'tax' : 'debt';
    var doc = getDocumentById(d.docId) || DOCS[0];
    var docMode = d.docMode === 'practice' ? 'practice' : 'decode';
    var docFilter = d.docFilter === 'flagged' ? 'flagged' : 'all';
    var rawAda = safeObj(d.adaDraft);
    var debtProfile = getDebtProfileById(d.debtProfileId) || DEBT_PROFILES[0];
    var shock = getShockById(d.shockId) || EMERGENCY_SHOCKS[0];
    return {
      view: view,
      finTab: finTab,
      docId: doc.id,
      docMode: docMode,
      docFilter: docFilter,
      activeFieldId: typeof d.activeFieldId === 'string' ? d.activeFieldId : '',
      seenDocs: safeMap(d.seenDocs),
      revealed: safeMap(d.revealed),
      fieldTriage: safeMap(d.fieldTriage),
      fieldAction: safeMap(d.fieldAction),
      auditDone: safeMap(d.auditDone),
      scenCurrent: safeIndex(d.scenCurrent, SCENARIOS.length),
      scenDone: safeMap(d.scenDone),
      scenRetry: safeMap(d.scenRetry),
      workCurrent: safeIndex(d.workCurrent, WORK_SCENARIOS.length),
      workDone: safeMap(d.workDone),
      workOpen: safeMap(d.workOpen),
      rehearsed: safeMap(d.rehearsed),
      copiedIdx: typeof d.copiedIdx === 'number' && isFinite(d.copiedIdx) ? Math.floor(d.copiedIdx) : -1,
      adaDraft: {
        task: typeof rawAda.task === 'string' ? rawAda.task : '',
        barrier: typeof rawAda.barrier === 'string' ? rawAda.barrier : '',
        adjustment: typeof rawAda.adjustment === 'string' ? rawAda.adjustment : '',
        previewMode: rawAda.previewMode === 'email' ? 'email' : 'spoken',
        verified: !!rawAda.verified
      },
      debtProfileId: debtProfile.id,
      debtExtra: clampNum(d.debtExtra, 0, 1500, debtProfile.defaultExtra),
      debtForecast: safeMap(d.debtForecast),
      taxGross: clampNum(d.taxGross, 15000, 250000, 48000),
      taxEssentials: clampNum(d.taxEssentials, 500, 15000, 2400),
      taxPayPeriods: d.taxPayPeriods === 12 ? 12 : 26,
      shockId: shock.id,
      emergencyMonths: clampNum(d.emergencyMonths, 0, 6, 0),
      taxMythDone: safeMap(d.taxMythDone),
      finNote: typeof d.finNote === 'string' ? d.finNote.slice(0, 1000) : '',
      _xpFields: safeMap(d._xpFields),
      _xpDocMastered: safeMap(d._xpDocMastered),
      _xpScen: safeMap(d._xpScen),
      _xpWork: safeMap(d._xpWork),
      _xpAda: !!d._xpAda,
      _xpFinance: safeMap(d._xpFinance)
    };
  }

  function computeReadiness(rawState) {
    var st = sanitizeState(rawState);
    var totalFields = 0;
    var revealedCount = 0;
    var auditedFieldsCount = 0;
    var docsExplored = 0;
    var docsMastered = 0;
    for (var i = 0; i < DOCS.length; i++) {
      var doc = DOCS[i];
      if (_getOwn(st.seenDocs, doc.id, false)) docsExplored++;
      var m = getDocumentMastery(doc.id, st.fieldTriage, st.fieldAction, st.auditDone);
      totalFields += doc.fields.length;
      auditedFieldsCount += m.verifiedCount;
      if (m.mastered) docsMastered++;
      for (var j = 0; j < doc.fields.length; j++) {
        if (_getOwn(st.revealed, doc.id + ':' + doc.fields[j].id, false)) revealedCount++;
      }
    }
    var scenSolved = 0;
    var scenAttempted = 0;
    var scenMissed = 0;
    for (var si = 0; si < SCENARIOS.length; si++) {
      var rec = _getOwn(st.scenDone, SCENARIOS[si].id, null);
      if (rec && typeof rec === 'object' && !Array.isArray(rec)) {
        scenAttempted++;
        if (rec.ok) scenSolved++;
        else scenMissed++;
      }
    }
    var workConsidered = 0;
    for (var wi = 0; wi < WORK_SCENARIOS.length; wi++) {
      if (_getOwn(st.workDone, WORK_SCENARIOS[wi].id, null)) workConsidered++;
    }
    var adaEval = evaluateAccommodationRequest(st.adaDraft.task, st.adaDraft.barrier, st.adaDraft.adjustment);
    var adaComplete = !!(st.adaDraft.verified || st._xpAda || adaEval.readyToSend);
    var overallPct = Math.round((
      (DOCS.length ? (docsExplored / DOCS.length) : 0) +
      (totalFields ? (Math.max(revealedCount, auditedFieldsCount) / totalFields) : 0) +
      (SCENARIOS.length ? (scenSolved / SCENARIOS.length) : 0) +
      (WORK_SCENARIOS.length ? (workConsidered / WORK_SCENARIOS.length) : 0)
    ) / 4 * 100);
    return {
      totalDocs: DOCS.length,
      docsExplored: docsExplored,
      docsMastered: docsMastered,
      totalFields: totalFields,
      revealedCount: revealedCount,
      auditedFieldsCount: auditedFieldsCount,
      totalScenarios: SCENARIOS.length,
      scenAttempted: scenAttempted,
      scenSolved: scenSolved,
      scenMissed: scenMissed,
      totalWorkCases: WORK_SCENARIOS.length,
      workConsidered: workConsidered,
      adaComplete: adaComplete,
      overallPct: overallPct
    };
  }

  deepFreeze(PERSONA);
  deepFreeze(DOCS);
  deepFreeze(SCENARIOS);
  deepFreeze(WORK_CARDS);
  deepFreeze(WORK_SCENARIOS);
  deepFreeze(HELP_SCRIPTS);
  deepFreeze(SCRIPT_META);
  deepFreeze(SCENARIO_TAGS);
  deepFreeze(WORK_TIMING_TAGS);
  deepFreeze(FIELD_PRACTICE);
  deepFreeze(DOC_AUDIT_CHECKS);
  deepFreeze(ADA_TEMPLATES);
  deepFreeze(CRISIS_RESOURCES);
  deepFreeze(DEBT_PROFILES);
  deepFreeze(DEBT_FORECAST_PROMPTS);
  deepFreeze(FEDERAL_BRACKETS_SINGLE);
  deepFreeze(EMERGENCY_SHOCKS);
  deepFreeze(TAX_MYTH_CHECKS);

  var PAPERTRAIL_ENGINE = deepFreeze({
    PERSONA: PERSONA,
    RISK_LEVELS: ['normal', 'watch', 'danger'],
    DOCS_COUNT: DOCS.length,
    SCENARIOS_COUNT: SCENARIOS.length,
    ADA_TEMPLATES: ADA_TEMPLATES,
    DEBT_PROFILES: DEBT_PROFILES,
    FEDERAL_BRACKETS_SINGLE: FEDERAL_BRACKETS_SINGLE,
    STANDARD_DEDUCTION_SINGLE: STANDARD_DEDUCTION_SINGLE,
    EMERGENCY_SHOCKS: EMERGENCY_SHOCKS,
    _isSafeKey: _isSafeKey,
    deepFreeze: deepFreeze,
    seededHash: seededHash,
    shuffleChoices: shuffleChoices,
    shuffleScenarioChoices: shuffleChoices,
    getDocumentById: getDocumentById,
    getFieldById: getFieldById,
    evaluateRiskTriage: evaluateRiskTriage,
    getFieldAuditPrompt: getFieldAuditPrompt,
    evaluateFieldAction: evaluateFieldAction,
    getDocAuditCheck: getDocAuditCheck,
    evaluateAuditCheck: evaluateAuditCheck,
    detectPII: detectPII,
    normalizeSafetyText: normalizeSafetyText,
    screenSafetyText: screenSafetyText,
    evaluateAccommodationRequest: evaluateAccommodationRequest,
    getDebtProfileById: getDebtProfileById,
    simulateDebtStrategy: simulateDebtStrategy,
    compareDebtStrategies: compareDebtStrategies,
    getDebtForecastPrompt: getDebtForecastPrompt,
    evaluateDebtForecast: evaluateDebtForecast,
    getShockById: getShockById,
    computePaycheckBreakdown: computePaycheckBreakdown,
    compareRaiseAcrossBracket: compareRaiseAcrossBracket,
    stressTestBudgetShock: stressTestBudgetShock,
    getTaxMythCheck: getTaxMythCheck,
    evaluateTaxMythCheck: evaluateTaxMythCheck,
    analyzeFinancialProfile: analyzeFinancialProfile,
    getDocumentMastery: getDocumentMastery,
    computeReadiness: computeReadiness,
    sanitizeState: sanitizeState
  });

  if (typeof window !== 'undefined') {
    window.PaperTrailPure = PAPERTRAIL_ENGINE;
  }

  // Scoped styling for focus rings, GPU-composited SVG live motion, reduced motion, responsive grids, .theme-dark slate, and .theme-contrast parity
  (function injectPaperTrailStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-papertrail-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-papertrail-css';
    st.textContent = [
      '@keyframes alloPtChainFlow{from{stroke-dashoffset:0}to{stroke-dashoffset:-24}}',
      '@keyframes alloPtNodeBeacon{0%,100%{opacity:0.16;transform:scale(0.88)}50%{opacity:0.46;transform:scale(1.24)}}',
      '@keyframes alloPtLoupeGlint{0%,100%{opacity:0.35;transform:rotate(-5deg) scale(0.96)}50%{opacity:0.96;transform:rotate(6deg) scale(1.05)}}',
      '@keyframes alloPtBarSheen{0%{transform:translateX(-90px);opacity:0}18%{opacity:0.44}82%{opacity:0.44}100%{transform:translateX(330px);opacity:0}}',
      '@keyframes alloPtAuraBreathe{0%,100%{opacity:0.14}50%{opacity:0.32}}',
      '.allo-pt-shell{box-sizing:border-box;min-width:0;overflow-wrap:anywhere;}',
      '.allo-pt-shell *,.allo-pt-shell *::before,.allo-pt-shell *::after{box-sizing:border-box;}',
      '.allo-pt-shell .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}',
      '.allo-pt-shell button:focus-visible,.allo-pt-shell textarea:focus-visible,.allo-pt-shell input:focus-visible,.allo-pt-shell select:focus-visible,.allo-pt-shell [tabindex]:focus-visible{outline:3px solid #d97706;outline-offset:2px;}',
      '.allo-pt-textarea{width:100%;min-height:68px;resize:vertical;border-radius:10px;padding:9px 11px;font-family:inherit;font-size:13.5px;line-height:1.45;}',
      '.allo-pt-card{transition:transform .16s ease,box-shadow .16s ease,border-color .16s ease;}',
      '.allo-pt-card:hover{transform:translateY(-1px);}',
      '.allo-pt-tab[aria-selected="true"]{font-weight:900;}',
      '.allo-pt-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}',
      '.allo-pt-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;}',
      '.allo-pt-shell .allo-pt-chain-flow{animation:alloPtChainFlow 2.6s linear infinite;will-change:stroke-dashoffset;}',
      '.allo-pt-shell .allo-pt-beacon{transform-box:fill-box;transform-origin:center;animation:alloPtNodeBeacon 3.0s ease-in-out infinite;will-change:transform,opacity;}',
      '.allo-pt-shell .allo-pt-loupe-glint{transform-box:fill-box;transform-origin:center;animation:alloPtLoupeGlint 4.2s ease-in-out infinite;will-change:transform,opacity;}',
      '.allo-pt-shell .allo-pt-bar-sheen{animation:alloPtBarSheen 5.2s cubic-bezier(0.4,0,0.2,1) infinite;will-change:transform,opacity;}',
      '.allo-pt-shell .allo-pt-aura{animation:alloPtAuraBreathe 3.8s ease-in-out infinite;will-change:opacity;}',
      '@media(max-width:700px){.allo-pt-grid-2,.allo-pt-grid-3{grid-template-columns:minmax(0,1fr);}}',
      '@media(prefers-reduced-motion:reduce){.allo-pt-card,.allo-pt-shell *{transition:none!important;animation:none!important;transform:none!important;}.allo-pt-shell .allo-pt-bar-sheen{display:none!important;}}',
      '@media screen {',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell{background:#0b1120!important;color:#f1f5f9!important;border-color:rgba(148,163,184,0.34)!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell button:focus-visible,.theme-dark:not(.theme-contrast) .allo-pt-shell textarea:focus-visible,.theme-dark:not(.theme-contrast) .allo-pt-shell input:focus-visible,.theme-dark:not(.theme-contrast) .allo-pt-shell select:focus-visible{outline:3px solid #fbbf24!important;outline-offset:2px;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-surface{background:#151e31!important;border-color:rgba(148,163,184,0.34)!important;color:#f1f5f9!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell header.allo-pt-surface{background:linear-gradient(135deg,#172033 0%,#0f172a 62%,#1e293b 100%)!important;border-color:rgba(251,191,36,0.36)!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="background: rgb(255, 255, 255)"],.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="background: rgb(248, 245, 238)"],.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="background: rgb(255, 251, 235)"]{background:#1e293b!important;border-color:rgba(148,163,184,0.32)!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="background: rgb(254, 243, 199)"]{background:#2d2412!important;border-color:rgba(251,191,36,0.48)!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="background: rgb(255, 241, 242)"]{background:#341320!important;border-color:rgba(251,113,133,0.52)!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="background: rgb(236, 253, 245)"]{background:#0b2d23!important;border-color:rgba(52,211,153,0.50)!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="background: rgb(226, 232, 240)"]{background:#334155!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell :is(h1,h2,h3,h4,p,div,span,strong,li,label,button):not(.allo-pt-btn-primary):not([data-study-stage]):not([data-study-stage] *){color:#f1f5f9!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="color: rgb(71, 85, 105)"]{color:#cbd5e1!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="color: rgb(146, 64, 14)"]{color:#fcd34d!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="color: rgb(159, 18, 57)"]{color:#fda4af!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell [style*="color: rgb(6, 95, 70)"]{color:#6ee7b7!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-btn-primary{background:#b45309!important;color:#ffffff!important;border-color:#fbbf24!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-btn-primary span{color:#ffffff!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-textarea{background:#0f172a!important;border:1px solid rgba(251,191,36,0.45)!important;color:#f8fafc!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell svg rect[fill^="url(#pt-ready-bg)"],.theme-dark:not(.theme-contrast) .allo-pt-shell svg rect[fill^="url(#pt-emblem-plaque)"]{fill:#0f172a!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell svg path[fill^="url(#pt-emblem-sheet)"]{fill:#1e293b!important;stroke:#f8fafc!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell svg rect[fill^="url(#pt-ready-well)"]{fill:#334155!important;}',
      '.theme-dark:not(.theme-contrast) .allo-pt-shell svg text{fill:#f8fafc!important;}',
      '}',
      '.theme-contrast .allo-pt-shell{background:#000000!important;color:#ffff00!important;border-color:#ffff00!important;}',
      '.theme-contrast .allo-pt-shell button:focus-visible,.theme-contrast .allo-pt-shell textarea:focus-visible,.theme-contrast .allo-pt-shell input:focus-visible,.theme-contrast .allo-pt-shell select:focus-visible{outline:3px solid #ffffff!important;outline-offset:2px;}',
      '.theme-contrast .allo-pt-surface{background:#000000!important;border-color:#ffff00!important;color:#ffff00!important;}',
      '.theme-contrast .allo-pt-textarea{background:#000000!important;border:2px solid #ffff00!important;color:#ffffff!important;}',
      '.theme-contrast .allo-pt-btn-primary{background:#ffff00!important;color:#000000!important;border:2px solid #ffff00!important;}',
      '.theme-contrast .allo-pt-btn-primary *,.theme-contrast .allo-pt-tab[aria-selected="true"] *{color:#000000!important;-webkit-text-fill-color:#000000!important;}',
      '.theme-contrast .allo-pt-shell .allo-pt-bar-sheen,.theme-contrast .allo-pt-shell .allo-pt-loupe-glint,.theme-contrast .allo-pt-shell .allo-pt-aura{display:none!important;animation:none!important;}',
      '.theme-contrast .allo-pt-shell .allo-pt-chain-flow,.theme-contrast .allo-pt-shell .allo-pt-beacon{animation:none!important;}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  // ── Windows High Contrast / forced-colors parity (WCAG 1.4.11 / 2.4.7) ──
  (function() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('allo-papertrail-forced-colors-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-papertrail-forced-colors-css';
    var scopes = ['[data-stem-tool-shell="paperTrail"]', '.allo-pt-shell'];
    var S = function(sub) { return scopes.map(function(sc) { return sub ? (sc + ' ' + sub) : sc; }).join(', '); };
    var focusSel = scopes.map(function(sc) {
      return sc + ' :is(button,input,select,textarea,summary,a[href],[role="tab"],[role="button"],[role="slider"],[tabindex]:not([tabindex="-1"])):focus-visible, ' + sc + ':focus-visible';
    }).join(', ');
    var activeSel = scopes.map(function(sc) {
      return sc + ' :is(button[aria-pressed="true"],[role="button"][aria-pressed="true"],[role="tab"][aria-selected="true"],[aria-selected="true"],[aria-current="page"],[aria-current="true"],[aria-checked="true"],[data-active="true"])';
    }).join(', ');
    st.textContent = [
      '@media (forced-colors: active) {',
      '  ' + S('') + ' { forced-color-adjust: auto; background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; }',
      '  ' + S(':is(h1,h2,h3,h4)') + ' { color: CanvasText !important; -webkit-text-fill-color: CanvasText !important; }',
      '  ' + S(':is(section,article,details,[role="region"],[role="dialog"],[role="tabpanel"],[role="alert"],[role="status"],table,th,td,.allo-pt-card,.allo-pt-surface)') + ' { forced-color-adjust: auto; border: 1px solid CanvasText !important; background: Canvas !important; color: CanvasText !important; box-shadow: none !important; }',
      '  ' + S(':is(button,[role="button"],[role="tab"],summary,a[href],.allo-pt-tab)') + ' { forced-color-adjust: auto; border: 1px solid ButtonText !important; background: ButtonFace !important; color: ButtonText !important; box-shadow: none !important; }',
      '  ' + S(':is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea,.allo-pt-textarea)') + ' { forced-color-adjust: auto; border: 1px solid ButtonText !important; background: Field !important; color: FieldText !important; }',
      '  ' + S(':is(input[type="checkbox"],input[type="radio"],input[type="range"])') + ' { forced-color-adjust: auto; accent-color: Highlight; }',
      '  ' + S(':is(button:disabled,input:disabled,select:disabled,textarea:disabled,[aria-disabled="true"])') + ' { border-color: GrayText !important; color: GrayText !important; }',
      '  ' + S(':is(canvas,svg:not([aria-hidden="true"]))') + ' { forced-color-adjust: auto; border: 1px solid CanvasText !important; }',
      '  ' + focusSel + ' { outline: 3px solid Highlight !important; outline-offset: 2px !important; box-shadow: none !important; }',
      '  ' + activeSel + ' { forced-color-adjust: none !important; background: Highlight !important; color: HighlightText !important; border: 2px solid Highlight !important; outline: 2px solid Highlight !important; outline-offset: 1px !important; }',
      '  ' + activeSel + ' * { forced-color-adjust: none !important; color: HighlightText !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  var PT_READY_STUDY_CFG = {
    attr: 'data-papertrail-3d', rot: { x: 24, y: -18 }, fov: 33, fitSlack: 1.2,
    lights: function (T, sc) { window.StemLab.studyLights(T, sc, 0.74); },
    build: function (T, S, m) {
      var hc = !!m.hc;
      var shade = window.StemLab.studyBackdrop(T, S, hc ? 0 : 0x16110a, hc ? 0 : 0x2c2114);
      shade(0, -0.5, 0, 5.8, 3.6, 0.5);
      // Warm archival desk slab
      var desk = new T.Mesh(new T.BoxGeometry(4.6, 0.14, 2.5), new T.MeshStandardMaterial({ color: hc ? 0x000000 : 0x1f1912, roughness: 0.88 }));
      desk.position.set(0, -0.07, 0); S.model.add(desk);
      var mkLbl = window.StemLab.makeStudyLabel;
      var bars = Array.isArray(m.bars) ? m.bars : [];
      var palette = hc ? [0x00ffff, 0xffff00, 0x00ff00, 0xff4dff] : [0xd97706, 0xf59e0b, 0x10b981, 0xf43f5e];
      var borderHex = hc ? ['#00ffff', '#ffff00', '#00ff00', '#ff4dff'] : ['#d97706', '#f59e0b', '#10b981', '#f43f5e'];
      var trackLen = 3.2;
      bars.forEach(function (b, i) {
        var z = (i - (bars.length - 1) / 2) * 0.54;
        var col = palette[i % palette.length];
        var pct = Math.max(0, Math.min(1, Number(b.pct) || 0));
        // Frosted trough shell
        var trough = new T.Mesh(new T.BoxGeometry(trackLen, 0.24, 0.30), new T.MeshStandardMaterial({ color: hc ? 0x111111 : 0x3b3124, transparent: true, opacity: hc ? 0.5 : 0.42, roughness: 0.7 }));
        trough.position.set(0.25, 0.12, z); S.model.add(trough);
        // Illuminated progress bar
        var fw = Math.max(pct > 0 ? 0.14 : 0.04, trackLen * pct);
        var fill = new T.Mesh(new T.BoxGeometry(fw, 0.28 + pct * 0.22, 0.26), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: pct > 0 ? (hc ? 0.38 : 0.24) : 0.06, roughness: 0.3 }));
        fill.position.set(0.25 - trackLen / 2 + fw / 2, (0.28 + pct * 0.22) / 2, z); S.model.add(fill);
        if (mkLbl) {
          var shortLbl = String(b.label || '').split(' ')[0];
          var lb = mkLbl(T, shortLbl + ' ' + String(b.val || ''), { pos: [-1.88, 0.36, z], color: '#fef3c7', border: borderHex[i % borderHex.length], height: 0.15, hc: hc });
          if (lb) S.model.add(lb);
        }
      });
      // Brass tick rails at 25/50/75/100%
      [0.25, 0.5, 0.75, 1].forEach(function (f) {
        var gx = 0.25 - trackLen / 2 + trackLen * f;
        var tk = new T.Mesh(new T.BoxGeometry(0.018, 0.05, 2.25), new T.MeshStandardMaterial({ color: hc ? 0xffff00 : 0xd6c3a3, emissive: hc ? 0xffff00 : 0x92400e, emissiveIntensity: 0.2 }));
        tk.position.set(gx, 0.03, 0); S.model.add(tk);
      });
      S.target.set(-0.22, 0.25, 0);
      S.fitPts = [
        new T.Vector3(-2.78, -0.22, -1.45),
        new T.Vector3(2.22, -0.22, 1.45),
        new T.Vector3(-2.78, 0.92, 1.45),
        new T.Vector3(2.22, 0.92, -1.45)
      ];
    }
  };

  // ── Pure Form Readiness, Privacy-Timing Risk & 30% Rent Affordability Engine ──
  function _ptClampedDpr() {
    var raw = (typeof window !== 'undefined' && Number(window.devicePixelRatio)) || 1;
    if (!isFinite(raw) || raw <= 0) raw = 1;
    return Math.max(1, Math.min(2.5, raw));
  }

  function _ptIsReducedMotion(propRM) {
    if (propRM) return true;
    try {
      if (typeof document !== 'undefined') {
        if (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('reduce-motion')) return true;
        if (document.body && document.body.classList && document.body.classList.contains('reduce-motion')) return true;
      }
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      }
    } catch (_) {}
    return false;
  }

  function _ptStemPalette(isDark, isContrast) {
    var themeName = isContrast ? 'contrast' : (isDark ? 'dark' : 'light');
    var p = (typeof window !== 'undefined' && window.AlloStemTheme && typeof window.AlloStemTheme.palette === 'function')
      ? window.AlloStemTheme.palette(themeName)
      : null;
    if (isContrast) {
      return {
        panel: (p && p.panel) || '#000000',
        canvas: (p && p.canvas) || '#000000',
        ink: (p && p.ink) || '#ffffff',
        muted: (p && p.muted) || '#fde047',
        border: (p && p.border) || '#ffff00',
        buttonBg: (p && p.buttonBg) || '#000000',
        buttonText: (p && p.buttonText) || '#ffff00',
        activeBg: '#ffff00',
        activeText: '#000000',
        safeCol: '#00ff66',
        warnCol: '#ffff00',
        riskCol: '#ff6680',
        taxCol: '#00ffff',
        track: '#333333'
      };
    }
    if (isDark) {
      return {
        panel: (p && p.panel) || '#111827',
        canvas: (p && p.canvas) || '#020617',
        ink: (p && p.ink) || '#f8fafc',
        muted: (p && p.muted) || '#cbd5e1',
        border: (p && p.border) || '#334155',
        buttonBg: (p && p.buttonBg) || '#1e293b',
        buttonText: (p && p.buttonText) || '#f8fafc',
        activeBg: '#d97706',
        activeText: '#ffffff',
        safeCol: '#34d399',
        warnCol: '#fbbf24',
        riskCol: '#fb7185',
        taxCol: '#38bdf8',
        track: '#1e293b'
      };
    }
    return {
      panel: (p && p.panel) || '#ffffff',
      canvas: (p && p.canvas) || '#fdfbf6',
      ink: (p && p.ink) || '#0f172a',
      muted: (p && p.muted) || '#475569',
      border: (p && p.border) || '#cbd5e1',
      buttonBg: (p && p.buttonBg) || '#f8f5ee',
      buttonText: (p && p.buttonText) || '#0f172a',
      activeBg: '#b45309',
      activeText: '#ffffff',
      safeCol: '#047857',
      warnCol: '#b45309',
      riskCol: '#be123c',
      taxCol: '#0369a1',
      track: '#e2e8f0'
    };
  }

  var PAPERTRAIL_STAGE_PRESETS = [
    { id: 'pre-offer', label: 'Pre-Offer Application', formType: 'jobapp', sensitiveFieldStage: 'pre-offer' },
    { id: 'conditional-offer', label: 'Conditional Offer', formType: 'jobapp', sensitiveFieldStage: 'conditional-offer' },
    { id: 'post-hire-onboarding', label: 'Post-Hire W-4 / Payroll', formType: 'w4', sensitiveFieldStage: 'post-hire-onboarding' },
    { id: 'verified-lease', label: 'Verified Lease Screening', formType: 'lease', sensitiveFieldStage: 'verified-lease' }
  ];

  function analyzeFormDocumentReadiness(input) {
    var opts = (input && typeof input === 'object') ? input : {};
    var validForms = ['jobapp', 'w4', 'lease', 'medical', 'permit', 'iep'];
    var rawForm = String(opts.formType || 'jobapp').toLowerCase().trim();
    var formType = validForms.indexOf(rawForm) !== -1 ? rawForm : 'jobapp';

    var rawTotal = Number(opts.totalFields);
    var totalFields = isFinite(rawTotal) ? Math.max(1, Math.min(100, Math.round(rawTotal))) : 10;
    var rawDone = Number(opts.fieldsCompleted);
    var fieldsCompleted = isFinite(rawDone) ? Math.max(0, Math.min(totalFields, Math.round(rawDone))) : Math.min(totalFields, 7);

    var rawStage = String(opts.sensitiveFieldStage || 'pre-offer').toLowerCase().trim();
    var stage = 'pre-offer';
    if (rawStage === 'pre-offer' || rawStage === 'pre_offer' || rawStage === 'application' || rawStage === 'interview' || rawStage === 'unverified-link') {
      stage = 'pre-offer';
    } else if (rawStage === 'conditional-offer' || rawStage === 'conditional_offer' || rawStage === 'offer') {
      stage = 'conditional-offer';
    } else if (rawStage === 'post-hire-onboarding' || rawStage === 'post_hire_onboarding' || rawStage === 'post-offer' || rawStage === 'post_hire' || rawStage === 'hired' || rawStage === 'onboarding') {
      stage = 'post-hire-onboarding';
    } else if (rawStage === 'verified-lease' || rawStage === 'verified_lease') {
      stage = 'verified-lease';
    } else if (rawStage === 'none') {
      stage = 'none';
    }

    var rawHourly = Number(opts.grossHourly);
    var grossHourly = isFinite(rawHourly) ? Math.max(0, Math.min(500, rawHourly)) : 18.5;
    var rawHours = Number(opts.hoursPerWeek);
    var hoursPerWeek = isFinite(rawHours) ? Math.max(0, Math.min(80, rawHours)) : 35;
    var rawRent = Number(opts.monthlyRent);
    var monthlyRent = isFinite(rawRent) ? Math.max(0, Math.min(20000, rawRent)) : 950;

    // 1. Completion readiness & blank-line risk
    var remainingFields = totalFields - fieldsCompleted;
    var completionRatio = fieldsCompleted / totalFields;
    var completionPct = Math.round(completionRatio * 1000) / 10;
    var blankSignatureRisk = remainingFields > 0;

    // 2. Pre-offer SSN / bank-info privacy risk detector
    var preOfferRedFlag = stage === 'pre-offer';
    var privacyLevel = 'none';
    var privacyScore = 0;
    var ssnSafeToShare = false;
    var bankInfoSafeToShare = false;
    var privacyAction = 'No sensitive SSN or bank fields requested at this stage.';
    if (stage === 'pre-offer') {
      privacyLevel = 'high';
      privacyScore = 92;
      ssnSafeToShare = false;
      bankInfoSafeToShare = false;
      privacyAction = 'Pre-offer privacy red flag: defer SSN and bank routing numbers ("available upon offer") until after a verified offer.';
    } else if (stage === 'conditional-offer') {
      privacyLevel = 'moderate';
      privacyScore = 48;
      ssnSafeToShare = false;
      bankInfoSafeToShare = false;
      privacyAction = 'Verify written offer details and confirm official HR channel before sharing tax or banking details.';
    } else if (stage === 'post-hire-onboarding') {
      privacyLevel = 'low';
      privacyScore = 15;
      ssnSafeToShare = true;
      bankInfoSafeToShare = true;
      privacyAction = 'Expected stage for official W-4 / I-9 / direct-deposit onboarding; confirm verified HR portal and keep copies.';
    } else if (stage === 'verified-lease') {
      privacyLevel = formType === 'lease' ? 'low' : 'moderate';
      privacyScore = formType === 'lease' ? 22 : 55;
      ssnSafeToShare = formType === 'lease';
      bankInfoSafeToShare = false;
      privacyAction = formType === 'lease'
        ? 'Confirm verified landlord / screening agency and written lease terms; avoid sharing blank bank login credentials.'
        : 'Confirm why screening details are requested for this document type before sharing.';
    }

    // 3. Illustrative gross & estimated-net paycheck breakdown (reuses progressive federal + FICA engine)
    var weeklyGross = grossHourly * hoursPerWeek;
    var annualGross = weeklyGross * 52;
    var monthlyGross = annualGross / 12;
    var biweeklyGross = annualGross / 26;
    var paycheck = computePaycheckBreakdown(annualGross, 26);
    var monthlyFederalTax = paycheck.federalTax / 12;
    var monthlyFicaTax = paycheck.ficaTax / 12;
    var monthlyEstNet = paycheck.annualNet / 12;
    var biweeklyEstNet = paycheck.perPaycheckNet;

    // 4. 30% rent-to-gross-income affordability ratio (HUD standard: >30% cost-burdened, >50% severely cost-burdened)
    var rentToGrossRatio = monthlyGross > 0 ? (monthlyRent / monthlyGross) : (monthlyRent > 0 ? Infinity : 0);
    var rentToGrossPct = isFinite(rentToGrossRatio) ? (Math.round(rentToGrossRatio * 1000) / 10) : 100;
    var rentToNetRatio = monthlyEstNet > 0 ? (monthlyRent / monthlyEstNet) : (monthlyRent > 0 ? Infinity : 0);
    var rentToNetPct = isFinite(rentToNetRatio) ? (Math.round(rentToNetRatio * 1000) / 10) : 100;
    var maxRecommendedRent30Pct = monthlyGross * 0.30;
    var exceeds30PctRule = rentToGrossRatio > 0.30 + 1e-9;
    var severelyCostBurdened = rentToGrossRatio > 0.50 + 1e-9;
    var affordabilityBand = severelyCostBurdened
      ? 'severely-cost-burdened'
      : (exceeds30PctRule ? 'cost-burdened' : 'affordable');
    var monthlyAfterRentNet = monthlyEstNet - monthlyRent;

    return {
      educationalIllustrativeOnly: true,
      formType: formType,
      readiness: {
        fieldsCompleted: fieldsCompleted,
        totalFields: totalFields,
        remainingFields: remainingFields,
        completionRatio: Number(completionRatio.toFixed(4)),
        completionPct: completionPct,
        blankSignatureRisk: blankSignatureRisk
      },
      privacyRisk: {
        stage: stage,
        level: privacyLevel,
        riskScore: privacyScore,
        preOfferRedFlag: preOfferRedFlag,
        ssnSafeToShare: ssnSafeToShare,
        bankInfoSafeToShare: bankInfoSafeToShare,
        action: privacyAction
      },
      paycheck: {
        illustrative: true,
        grossHourly: round2(grossHourly),
        hoursPerWeek: round2(hoursPerWeek),
        weeklyGross: round2(weeklyGross),
        biweeklyGross: round2(biweeklyGross),
        monthlyGross: round2(monthlyGross),
        annualGross: round2(annualGross),
        monthlyFederalTax: round2(monthlyFederalTax),
        monthlyFicaTax: round2(monthlyFicaTax),
        monthlyEstNet: round2(monthlyEstNet),
        biweeklyEstNet: round2(biweeklyEstNet),
        annualEstNet: round2(paycheck.annualNet),
        effectiveFederalRatePct: paycheck.effectiveFederalRatePct,
        marginalRatePct: paycheck.marginalRatePct
      },
      affordability: {
        monthlyRent: round2(monthlyRent),
        rentToGrossRatio: isFinite(rentToGrossRatio) ? Number(rentToGrossRatio.toFixed(4)) : Infinity,
        rentToGrossPct: rentToGrossPct,
        rentToNetPct: rentToNetPct,
        maxRecommendedRent30Pct: round2(maxRecommendedRent30Pct),
        exceeds30PctRule: exceeds30PctRule,
        severelyCostBurdened: severelyCostBurdened,
        affordabilityBand: affordabilityBand,
        monthlyAfterRentNet: round2(monthlyAfterRentNet)
      }
    };
  }

  function PaperTrailBudgetRiskCanvas(props) {
    var React = (props && props.React) || (typeof window !== 'undefined' && window.React);
    if (!React) return null;
    var h = React.createElement;
    var __alloT = function (k, fb) { var v; try { v = (props && typeof props.t === 'function') ? props.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
    var isContrast = !!(props && props.isContrast);
    var isDark = !isContrast && !!(props && props.isDark);
    var propRM = !!(props && props.reduceMotion);
    var pal = _ptStemPalette(isDark, isContrast);

    var stStage = React.useState('pre-offer'), stage = stStage[0], setStage = stStage[1];
    var stForm = React.useState('jobapp'), formType = stForm[0], setFormType = stForm[1];
    var stWage = React.useState(18.5), grossHourly = stWage[0], setGrossHourly = stWage[1];
    var stHours = React.useState(35), hoursPerWeek = stHours[0], setHoursPerWeek = stHours[1];
    var stRent = React.useState(950), monthlyRent = stRent[0], setMonthlyRent = stRent[1];
    var stDone = React.useState(7), fieldsCompleted = stDone[0], setFieldsCompleted = stDone[1];
    var stWidth = React.useState(560), boxW = stWidth[0], setBoxW = stWidth[1];
    var stDesc = React.useState(''), gaDesc = stDesc[0], setGaDesc = stDesc[1];
    var stStep = React.useState(0), stepIdx = stStep[0], setStepIdx = stStep[1];
    var stPlay = React.useState(false), isSonifying = stPlay[0], setIsSonifying = stPlay[1];
    var stSweep = React.useState(1), sweepT = stSweep[0], setSweepT = stSweep[1];
    var stAnim = React.useState(false), animating = stAnim[0], setAnimating = stAnim[1];

    var wrapRef = React.useRef(null);
    var canvasRef = React.useRef(null);

    var analysis = analyzeFormDocumentReadiness({
      formType: formType,
      fieldsCompleted: fieldsCompleted,
      totalFields: 10,
      sensitiveFieldStage: stage,
      grossHourly: grossHourly,
      hoursPerWeek: hoursPerWeek,
      monthlyRent: monthlyRent
    });

    var gaSamples = [
      { x: 0, y: analysis.paycheck.monthlyGross, label: 'Monthly Gross ($' + Math.round(analysis.paycheck.monthlyGross) + ')' },
      { x: 1, y: analysis.paycheck.monthlyEstNet, label: 'Est. Monthly Net ($' + Math.round(analysis.paycheck.monthlyEstNet) + ')' },
      { x: 2, y: analysis.affordability.monthlyRent, label: 'Monthly Rent ($' + Math.round(analysis.affordability.monthlyRent) + ', ' + analysis.affordability.rentToGrossPct + '% gross)' },
      { x: 3, y: Math.max(0, analysis.affordability.monthlyAfterRentNet), label: 'After-Rent Net ($' + Math.round(analysis.affordability.monthlyAfterRentNet) + ')' },
      { x: 4, y: analysis.privacyRisk.riskScore, label: 'Privacy Timing Risk (' + analysis.privacyRisk.level + ', ' + analysis.privacyRisk.riskScore + '/100)' }
    ];

    React.useEffect(function() {
      var el = wrapRef.current;
      if (!el) return undefined;
      var measure = function() {
        var w = el.clientWidth || 560;
        setBoxW(Math.max(280, Math.min(840, Math.round(w))));
      };
      measure();
      var ro = (typeof ResizeObserver === 'function')
        ? new ResizeObserver(measure)
        : ((typeof window !== 'undefined' && typeof window.ResizeObserver === 'function') ? new window.ResizeObserver(measure) : null);
      if (ro) {
        ro.observe(el);
        return function() { ro.disconnect(); };
      }
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', measure);
        return function() { window.removeEventListener('resize', measure); };
      }
      return undefined;
    }, []);

    React.useEffect(function() {
      if (!animating) return undefined;
      if (_ptIsReducedMotion(propRM) || (typeof document !== 'undefined' && document.hidden)) {
        setSweepT(1);
        setAnimating(false);
        return undefined;
      }
      var rafId = null;
      var t0 = null;
      var tick = function(now) {
        if (_ptIsReducedMotion(propRM) || (typeof document !== 'undefined' && document.hidden)) {
          setSweepT(1);
          setAnimating(false);
          return;
        }
        if (t0 === null) t0 = now;
        var prog = Math.min(1, (now - t0) / 950);
        setSweepT(prog);
        if (prog < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setAnimating(false);
        }
      };
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setSweepT(1);
        setAnimating(false);
      }
      return function() {
        if (rafId != null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(rafId);
        }
      };
    }, [animating, propRM]);

    React.useEffect(function() {
      var canvas = canvasRef.current;
      if (!canvas) return;
      var cssW = Math.max(280, boxW);
      var cssH = 250;
      var dpr = _ptClampedDpr();
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      canvas.setAttribute('data-hidpi-dpr', String(dpr));
      canvas.setAttribute('data-papertrail-budget-dpr', String(dpr));
      var ctx2 = canvas.getContext && canvas.getContext('2d');
      if (!ctx2 || typeof ctx2.fillRect !== 'function' || typeof ctx2.beginPath !== 'function' || typeof ctx2.stroke !== 'function' || typeof ctx2.arc !== 'function') return;
      if (typeof ctx2.setTransform === 'function') ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx2.fillStyle = pal.canvas;
      ctx2.fillRect(0, 0, cssW, cssH);

      var pad = 18;
      var barW = Math.max(160, cssW - pad * 2);
      var gross = Math.max(1, analysis.paycheck.monthlyGross);
      var taxTotal = analysis.paycheck.monthlyFederalTax + analysis.paycheck.monthlyFicaTax;
      var rentVal = analysis.affordability.monthlyRent;
      var afterRent = Math.max(0, analysis.affordability.monthlyAfterRentNet);
      var tMix = Math.max(0.1, Math.min(1, sweepT));

      // Top section: Monthly Gross Paycheck & 30% Rent Rule Bar
      if (typeof ctx2.fillText === 'function') {
        ctx2.fillStyle = pal.ink;
        ctx2.font = 'bold 11.5px system-ui, sans-serif';
        ctx2.fillText(
          'Illustrative Monthly Paycheck ($' + Math.round(gross) + ' gross) & Rent Ratio (' + analysis.affordability.rentToGrossPct + '%)',
          pad,
          22
        );
      }

      var barY = 34;
      var barH = 28;
      ctx2.fillStyle = pal.track;
      ctx2.fillRect(pad, barY, barW, barH);

      var rentFrac = Math.min(1, rentVal / gross);
      var taxFrac = Math.min(1 - rentFrac, taxTotal / gross);
      var netLeftFrac = Math.max(0, Math.min(1 - rentFrac - taxFrac, afterRent / gross));

      var rentPx = Math.round(barW * rentFrac * tMix);
      var taxPx = Math.round(barW * taxFrac * tMix);
      var netPx = Math.round(barW * netLeftFrac * tMix);

      var rentCol = analysis.affordability.severelyCostBurdened
        ? pal.riskCol
        : (analysis.affordability.exceeds30PctRule ? pal.warnCol : pal.safeCol);
      ctx2.fillStyle = rentCol;
      ctx2.fillRect(pad, barY, rentPx, barH);
      ctx2.fillStyle = pal.taxCol;
      ctx2.fillRect(pad + rentPx, barY, taxPx, barH);
      ctx2.fillStyle = pal.activeBg;
      ctx2.fillRect(pad + rentPx + taxPx, barY, netPx, barH);

      // 30% Rent Guideline & 50% Severe Burden Vertical Markers
      var x30 = pad + Math.round(barW * 0.30);
      var x50 = pad + Math.round(barW * 0.50);
      if (typeof ctx2.save === 'function') ctx2.save();
      if (typeof ctx2.setLineDash === 'function') ctx2.setLineDash([4, 3]);
      ctx2.strokeStyle = pal.ink;
      ctx2.lineWidth = 1.6;
      ctx2.beginPath();
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(x30, barY - 4);
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(x30, barY + barH + 10);
      ctx2.stroke();
      ctx2.strokeStyle = pal.riskCol;
      ctx2.beginPath();
      if (typeof ctx2.moveTo === 'function') ctx2.moveTo(x50, barY - 4);
      if (typeof ctx2.lineTo === 'function') ctx2.lineTo(x50, barY + barH + 10);
      ctx2.stroke();
      if (typeof ctx2.restore === 'function') ctx2.restore();

      if (typeof ctx2.fillText === 'function') {
        ctx2.fillStyle = pal.ink;
        ctx2.font = 'bold 10px system-ui, sans-serif';
        ctx2.fillText('30% cap ($' + Math.round(analysis.affordability.maxRecommendedRent30Pct) + ')', Math.max(pad, x30 - 30), barY + barH + 22);
        ctx2.fillStyle = pal.riskCol;
        ctx2.fillText('50% severe', Math.min(cssW - 68, x50 - 16), barY + barH + 22);
      }

      // Bottom left: Privacy-Timing Risk Semicircular Gauge
      var gaugeCx = Math.round(cssW * 0.28);
      var gaugeCy = 186;
      var gaugeR = 52;
      ctx2.strokeStyle = pal.track;
      ctx2.lineWidth = 12;
      ctx2.beginPath();
      ctx2.arc(gaugeCx, gaugeCy, gaugeR, Math.PI, Math.PI * 2);
      ctx2.stroke();

      var riskAngle = Math.PI + Math.PI * (analysis.privacyRisk.riskScore / 100) * tMix;
      var riskGaugeCol = analysis.privacyRisk.preOfferRedFlag
        ? pal.riskCol
        : (analysis.privacyRisk.level === 'moderate' ? pal.warnCol : pal.safeCol);
      ctx2.strokeStyle = riskGaugeCol;
      ctx2.lineWidth = 12;
      ctx2.beginPath();
      ctx2.arc(gaugeCx, gaugeCy, gaugeR, Math.PI, riskAngle);
      ctx2.stroke();

      // Gauge needle dot
      var nx = gaugeCx + Math.cos(riskAngle) * gaugeR;
      var ny = gaugeCy + Math.sin(riskAngle) * gaugeR;
      ctx2.fillStyle = pal.ink;
      ctx2.beginPath();
      ctx2.arc(nx, ny, 5, 0, Math.PI * 2);
      if (typeof ctx2.fill === 'function') ctx2.fill();

      if (typeof ctx2.fillText === 'function') {
        ctx2.fillStyle = pal.ink;
        ctx2.font = 'bold 11px system-ui, sans-serif';
        ctx2.fillText('Privacy-Timing Risk', gaugeCx - 54, 122);
        ctx2.fillStyle = riskGaugeCol;
        ctx2.font = 'bold 13px system-ui, sans-serif';
        ctx2.fillText(analysis.privacyRisk.level.toUpperCase() + ' (' + analysis.privacyRisk.riskScore + ')', gaugeCx - 38, gaugeCy - 8);
        ctx2.fillStyle = pal.muted;
        ctx2.font = '10px system-ui, sans-serif';
        ctx2.fillText(
          analysis.privacyRisk.preOfferRedFlag ? 'SSN / Bank: DO NOT SHARE YET' : (analysis.privacyRisk.ssnSafeToShare ? 'Verified stage for SSN' : 'Verify before sharing'),
          Math.max(10, gaugeCx - 74),
          gaugeCy + 20
        );
      }

      // Bottom right: Form Completion Readiness Ring
      var ringCx = Math.round(cssW * 0.74);
      var ringCy = 172;
      var ringR = 40;
      ctx2.strokeStyle = pal.track;
      ctx2.lineWidth = 10;
      ctx2.beginPath();
      ctx2.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
      ctx2.stroke();

      var compEnd = -Math.PI / 2 + Math.PI * 2 * analysis.readiness.completionRatio * tMix;
      ctx2.strokeStyle = analysis.readiness.blankSignatureRisk ? pal.warnCol : pal.safeCol;
      ctx2.lineWidth = 10;
      ctx2.beginPath();
      ctx2.arc(ringCx, ringCy, ringR, -Math.PI / 2, compEnd);
      ctx2.stroke();

      if (typeof ctx2.fillText === 'function') {
        ctx2.fillStyle = pal.ink;
        ctx2.font = 'bold 11px system-ui, sans-serif';
        ctx2.fillText('Form Completion', ringCx - 46, 122);
        ctx2.font = 'bold 14px system-ui, sans-serif';
        ctx2.fillText(Math.round(analysis.readiness.completionPct) + '%', ringCx - 16, ringCy + 5);
        ctx2.fillStyle = pal.muted;
        ctx2.font = '10px system-ui, sans-serif';
        ctx2.fillText(
          analysis.readiness.blankSignatureRisk ? (analysis.readiness.remainingFields + ' blank line(s) \u2014 strike N/A') : 'No unresolved blanks',
          Math.max(cssW * 0.5, ringCx - 66),
          ringCy + 56
        );
      }

      // Stepper selection marker
      var activeMetric = stepIdx % gaSamples.length;
      if (typeof ctx2.fillText === 'function') {
        ctx2.fillStyle = pal.muted;
        ctx2.font = '10px system-ui, sans-serif';
        ctx2.fillText('Focus: ' + gaSamples[activeMetric].label + ' \u00B7 Fictional practice estimate only', pad, cssH - 8);
      }
    }, [boxW, stage, formType, grossHourly, hoursPerWeek, monthlyRent, fieldsCompleted, sweepT, stepIdx, isDark, isContrast]);

    var getGA = function() {
      return (typeof window !== 'undefined' && ((window.StemLab && window.StemLab._graphAccess) || window.__alloGraphAccess)) || null;
    };

    var handleDescribe = function() {
      var ga = getGA();
      var summary = 'PaperTrail readiness: ' + analysis.readiness.completionPct + '% complete (' + analysis.readiness.remainingFields + ' blanks). '
        + 'Privacy timing (' + analysis.privacyRisk.stage + '): ' + analysis.privacyRisk.level + ' risk. '
        + 'Illustrative monthly gross $' + Math.round(analysis.paycheck.monthlyGross)
        + ' \u2192 est. net $' + Math.round(analysis.paycheck.monthlyEstNet)
        + '; rent $' + Math.round(analysis.affordability.monthlyRent) + ' is ' + analysis.affordability.rentToGrossPct
        + '% of gross (' + analysis.affordability.affordabilityBand + ').';
      if (ga && typeof ga.describeGraph === 'function') {
        var dRes = ga.describeGraph(gaSamples, { name: 'Paycheck Affordability & Privacy Risk Meter', xLabel: 'Metric', yLabel: 'Value' });
        if (dRes && dRes.text) summary = dRes.text + ' ' + summary;
      }
      setGaDesc(summary);
      if (ga && typeof ga.announceNow === 'function') ga.announceNow(summary, props && props.announceToSR);
      else if (props && typeof props.announceToSR === 'function') props.announceToSR(summary);
    };

    var handleSonify = function() {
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
      var plan = ga.sonifyPlan(gaSamples, { name: 'Paycheck & privacy risk metrics' });
      ga.playPlan(plan, { key: 'papertrail-budget-risk' });
      setIsSonifying(true);
    };

    var handleStepKeyDown = function(e) {
      var ga = getGA();
      if (ga && typeof ga.stepperKeyDown === 'function') {
        ga.stepperKeyDown(e, {
          points: gaSamples,
          index: stepIdx,
          onMove: function(nextIdx) {
            setStepIdx(nextIdx);
            var item = gaSamples[nextIdx];
            var msg = item ? item.label : ('Metric ' + (nextIdx + 1));
            setGaDesc(msg);
            if (typeof ga.announceNow === 'function') ga.announceNow(msg, props && props.announceToSR);
          }
        });
      }
    };

    var btnStyle = function(active) {
      return {
        minHeight: 44,
        padding: '8px 12px',
        borderRadius: 10,
        border: '1px solid ' + (active ? pal.activeBg : pal.border),
        background: active ? pal.activeBg : pal.buttonBg,
        color: active ? pal.activeText : pal.buttonText,
        fontWeight: 700,
        fontSize: 12,
        cursor: 'pointer'
      };
    };

    return h('section', {
      'data-papertrail-budget-risk-lab': 'true',
      'aria-labelledby': 'pt-budget-risk-heading',
      className: 'allo-pt-surface',
      style: {
        background: pal.panel,
        color: pal.ink,
        border: '1px solid ' + pal.border,
        borderRadius: 14,
        padding: 14,
        marginTop: 16
      }
    },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 } },
        h('div', { style: { minWidth: 0, flex: '1 1 220px' } },
          h('h3', { id: 'pt-budget-risk-heading', style: { margin: 0, fontSize: 15, fontWeight: 900, color: pal.ink } },
            'Paycheck, 30% Rent Affordability & Privacy-Timing Risk Meter'),
          h('p', { id: 'pt-budget-risk-caption', style: { margin: '3px 0 0', fontSize: 12, color: pal.muted } },
            'Est. $' + Math.round(analysis.paycheck.monthlyGross) + '/mo gross \u2192 $' + Math.round(analysis.paycheck.monthlyEstNet) + '/mo net \u00B7 Rent ' + analysis.affordability.rentToGrossPct + '% gross (' + analysis.affordability.affordabilityBand + ') \u00B7 Privacy risk: ' + analysis.privacyRisk.level)
        ),
        h('button', { type: 'button', 'data-pt-budget-animate': 'true', style: btnStyle(animating), onClick: function() { setSweepT(0); setAnimating(true); } }, 'Sweep Meters')
      ),
      h('div', { ref: wrapRef, style: { width: '100%', overflow: 'hidden', borderRadius: 12, border: '1px solid ' + pal.border, background: pal.canvas } },
        h('canvas', {
          ref: canvasRef,
          role: 'img',
          'aria-label': __alloT('stem.papertrail.tax_svg_aria', 'Annual paycheck tax breakdown'),
          'aria-labelledby': 'pt-budget-risk-heading',
          'aria-describedby': 'pt-budget-risk-caption',
          'data-papertrail-budget-risk-canvas': 'true',
          style: { display: 'block', width: '100%', height: 250 }
        })
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 } },
        PAPERTRAIL_STAGE_PRESETS.map(function(pr) {
          var active = stage === pr.sensitiveFieldStage;
          return h('button', {
            key: pr.id,
            type: 'button',
            'data-pt-stage': pr.sensitiveFieldStage,
            'aria-pressed': active ? 'true' : 'false',
            style: btnStyle(active),
            onClick: function() { setStage(pr.sensitiveFieldStage); setFormType(pr.formType); }
          }, pr.label);
        })
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 10, marginTop: 10 } },
        h('div', null,
          h('label', { htmlFor: 'pt-br-wage', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } },
            'Hourly Wage: $' + grossHourly.toFixed(2) + '/hr'),
          h('input', { id: 'pt-br-wage', type: 'range', min: 7.5, max: 50, step: 0.5, value: grossHourly, style: { width: '100%' }, onChange: function(e) { setGrossHourly(Number(e.target.value)); } })
        ),
        h('div', null,
          h('label', { htmlFor: 'pt-br-hours', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } },
            'Hours / Week: ' + hoursPerWeek + ' hr'),
          h('input', { id: 'pt-br-hours', type: 'range', min: 10, max: 50, step: 1, value: hoursPerWeek, style: { width: '100%' }, onChange: function(e) { setHoursPerWeek(Number(e.target.value)); } })
        ),
        h('div', null,
          h('label', { htmlFor: 'pt-br-rent', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } },
            'Monthly Rent: $' + Math.round(monthlyRent)),
          h('input', { id: 'pt-br-rent', type: 'range', min: 300, max: 3000, step: 50, value: monthlyRent, style: { width: '100%' }, onChange: function(e) { setMonthlyRent(Number(e.target.value)); } })
        ),
        h('div', null,
          h('label', { htmlFor: 'pt-br-fields', style: { display: 'block', fontSize: 12, fontWeight: 700, color: pal.ink, marginBottom: 4 } },
            'Fields Completed: ' + fieldsCompleted + '/10'),
          h('input', { id: 'pt-br-fields', type: 'range', min: 0, max: 10, step: 1, value: fieldsCompleted, style: { width: '100%' }, onChange: function(e) { setFieldsCompleted(Number(e.target.value)); } })
        )
      ),
      h('p', { style: { margin: '10px 0 0', fontSize: 12, color: analysis.privacyRisk.preOfferRedFlag ? pal.riskCol : pal.ink, fontWeight: 700 } },
        analysis.privacyRisk.action),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 } },
        h('button', { type: 'button', 'data-pt-ga-describe': 'true', style: btnStyle(false), onClick: handleDescribe }, 'Describe Budget & Risk'),
        h('button', { type: 'button', 'data-pt-ga-sonify': 'true', 'aria-pressed': isSonifying ? 'true' : 'false', style: btnStyle(isSonifying), onClick: handleSonify }, isSonifying ? 'Stop Audio' : 'Sonify Breakdown'),
        h('button', {
          type: 'button',
          'data-pt-ga-step': 'true',
          style: btnStyle(false),
          onKeyDown: handleStepKeyDown,
          onClick: function() {
            var next = (stepIdx + 1) % gaSamples.length;
            setStepIdx(next);
            setGaDesc(gaSamples[next].label);
          }
        }, 'Step Metrics (Arrows)')
      ),
      gaDesc ? h('p', { 'data-pt-ga-description': 'true', role: 'status', 'aria-live': 'polite', style: { margin: '8px 0 0', fontSize: 12, color: pal.ink } }, gaDesc) : null
    );
  }

  var _PAPERTRAIL_PURE_EXPORT = Object.freeze({
    analyzeFormDocumentReadiness: analyzeFormDocumentReadiness,
    PaperTrailBudgetRiskCanvas: PaperTrailBudgetRiskCanvas,
    STAGE_PRESETS: PAPERTRAIL_STAGE_PRESETS
  });
  if (typeof window !== 'undefined') {
    window.__alloPaperTrailPure = _PAPERTRAIL_PURE_EXPORT;
  }

  function PaperTrailSheetExportBar(p) {
    var R = p.React;
    var st = R.useState(false);
    var mounted = st[0];
    var setMounted = st[1];
    R.useEffect(function() { setMounted(true); }, []);
    if (!mounted) return null;
    var btnStyle = p.isContrast
      ? { background: '#000000', color: '#ffff00', border: '2px solid #ffff00', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 800, fontSize: 12.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }
      : (p.isDark
        ? { background: '#451a03', color: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }
        : { background: '#fffbeb', color: '#92400e', border: '1px solid #d97706', borderRadius: 10, minHeight: 44, padding: '8px 14px', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 });
    return R.createElement('div', {
      'data-papertrail-sheet-bar': '1',
      style: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, paddingTop: 10, marginTop: 10, borderTop: '1px solid ' + p.borderSoft, flexWrap: 'wrap' }
    },
      R.createElement('button', {
        type: 'button',
        'data-print-sheet': '1',
        'data-papertrail-export': 'sheet',
        onClick: p.onExport,
        'aria-label': p.ariaLabel,
        title: p.ariaLabel,
        style: btnStyle
      }, p.label)
    );
  }

  window.StemLab.registerTool('paperTrail', {
    themeMode: 'native',
    icon: '\uD83D\uDDC4\uFE0F',
    label: 'PaperTrail: Official Documents',
    desc: 'Practice reading and completing the documents adult life runs on — job applications, W-4s, leases, medical intake, permits, and your own IEP meeting invitation. Every field is decoded in plain language, the boxes that can cost you are flagged, and all practice uses a fictional identity because you should never type real personal information into a practice tool.',
    color: 'amber',
    category: 'applied',
    _engine: PAPERTRAIL_ENGINE,
    questHooks: [
      { id: 'pt_decode', label: 'Decode fields across two different documents', icon: '📄', check: function(d) { return d && d.seenDocs && typeof d.seenDocs === 'object' && !Array.isArray(d.seenDocs) && Object.keys(d.seenDocs).length >= 2; }, progress: function(d) { return ((d && d.seenDocs && typeof d.seenDocs === 'object' && !Array.isArray(d.seenDocs) && Object.keys(d.seenDocs).length) || 0) + '/2 documents'; } },
      { id: 'pt_judgment', label: 'Work through 4 pressure scenarios', icon: '🛡️', check: function(d) { return d && d.scenDone && typeof d.scenDone === 'object' && !Array.isArray(d.scenDone) && Object.keys(d.scenDone).length >= 4; }, progress: function(d) { return ((d && d.scenDone && typeof d.scenDone === 'object' && !Array.isArray(d.scenDone) && Object.keys(d.scenDone).length) || 0) + '/4 scenarios'; } },
      { id: 'pt_work', label: 'Think through the disclosure decisions', icon: '⚖️', check: function(d) { return d && d.workDone && typeof d.workDone === 'object' && !Array.isArray(d.workDone) && Object.keys(d.workDone).length >= 3; }, progress: function(d) { return ((d && d.workDone && typeof d.workDone === 'object' && !Array.isArray(d.workDone) && Object.keys(d.workDone).length) || 0) + '/3 decisions'; } }
    ],
    render: function(ctx) {
      var __alloT = function (k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null) ? (fb != null ? fb : k) : v; };
      var t = (ctx.t && function(k, fb) { var v; try { v = (typeof ctx.t === 'function') ? ctx.t(k, fb) : null; } catch (e) { v = null; } return (v == null || v === k) ? (fb != null ? fb : k) : v; }) || function(k, fb) { return fb != null ? fb : k; };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = safeObj(ctx.toolData);
      var setLabToolData = typeof ctx.setToolData === 'function' ? ctx.setToolData : function() {};
      var setStemLabTool = ctx.setStemLabTool;
      var announceToSR = typeof ctx.announceToSR === 'function' ? ctx.announceToSR : function() {};
      var awardXP = function(n, why) { if (ctx.awardXP) ctx.awardXP('paperTrail', n, why); };

      var activeProfileId = (typeof ctx.activeProfileId === 'string' && ctx.activeProfileId) ? ctx.activeProfileId : '_default';
      var st = PAPERTRAIL_ENGINE.sanitizeState(labToolData.paperTrail);
      var view = st.view;

      // Default `home` SSR stays identical under theme:'dark' (pinned by tests/paper_trail.test.js:61);
      // real browser dark sessions style `home` via .theme-dark:not(.theme-contrast) CSS rules,
      // while all non-default views/labs use the full JS isDark slate palette directly.
      var isContrast = !!(ctx.isContrast || ctx.theme === 'contrast');
      var isDark = !isContrast && view !== 'home' && !!(ctx.isDark || ctx.theme === 'dark');
      var isEmbedded = !!ctx.embedded;
      var reduceMotion = !!ctx.reduceMotion || isContrast;

      function _makeXpBuckets(pid) {
        return {
          profileId: pid,
          fields: Object.create(null),
          docMastered: Object.create(null),
          scen: Object.create(null),
          work: Object.create(null),
          finance: Object.create(null),
          ada: false
        };
      }
      var xpSentRef = React.useRef(_makeXpBuckets(activeProfileId));
      var xpCreditedRef = React.useRef(_makeXpBuckets(activeProfileId));
      var safetyFiredRef = React.useRef({ profileId: activeProfileId, activeSources: Object.create(null) });
      var ttsSpokeRef = React.useRef(false);
      var stopTtsRef = React.useRef(null);
      stopTtsRef.current = typeof ctx.stopTTS === 'function' ? ctx.stopTTS : null;
      var hostSafeRehearse = _getOwn(ctx, 'safeRehearseCheck', null);
      var copyTimerRef = React.useRef(null);
      var adaCopyTimerRef = React.useRef(null);
      var aliveRef = React.useRef(true);
      var adaCopiedState = React.useState(false);
      var adaCopied = adaCopiedState[0];
      var setAdaCopied = adaCopiedState[1];

      function _syncProfileRefs() {
        if (xpCreditedRef.current.profileId !== activeProfileId) {
          xpCreditedRef.current = _makeXpBuckets(activeProfileId);
          xpSentRef.current = _makeXpBuckets(activeProfileId);
        }
        if (safetyFiredRef.current.profileId !== activeProfileId) {
          safetyFiredRef.current = { profileId: activeProfileId, activeSources: Object.create(null) };
        }
      }

      function hasCreditedXp(bucket, key) {
        _syncProfileRefs();
        if (bucket === 'ada') return !!(xpCreditedRef.current.ada || xpSentRef.current.ada);
        if (!_isSafeKey(key)) return true;
        return !!(_getOwn(xpCreditedRef.current[bucket], key, false) || _getOwn(xpSentRef.current[bucket], key, false));
      }

      function markCreditedXp(bucket, key) {
        _syncProfileRefs();
        if (bucket === 'ada') {
          xpCreditedRef.current.ada = true;
          xpSentRef.current.ada = true;
          return;
        }
        if (!_isSafeKey(key)) return;
        xpCreditedRef.current[bucket][key] = true;
        xpSentRef.current[bucket][key] = true;
      }

      function notifySafetyOnce(text, sourceTag) {
        var srcKey = _isSafeKey(sourceTag) ? sourceTag : 'reflection';
        var res = PAPERTRAIL_ENGINE.screenSafetyText(text, { safeRehearseCheck: hostSafeRehearse });
        _syncProfileRefs();
        if (!res.flagged) {
          safetyFiredRef.current.activeSources[srcKey] = false;
          return res;
        }
        if (!_getOwn(safetyFiredRef.current.activeSources, srcKey, false)) {
          safetyFiredRef.current.activeSources[srcKey] = true;
          if (typeof ctx.onSafetyFlag === 'function') {
            try {
              ctx.onSafetyFlag({
                tool: 'paperTrail',
                source: srcKey,
                layer: res.layer,
                severity: 'high',
                message: res.message
              });
            } catch (_) {}
          }
          announceToSR(t('stem.papertrail.crisis_sr', 'Support resources shown: call or text 988, text HOME to 741741, or call 911 in immediate danger.'));
        }
        return res;
      }

      React.useEffect(function() {
        aliveRef.current = true;
        return function() {
          aliveRef.current = false;
          if (copyTimerRef.current) { clearTimeout(copyTimerRef.current); copyTimerRef.current = null; }
          if (adaCopyTimerRef.current) { clearTimeout(adaCopyTimerRef.current); adaCopyTimerRef.current = null; }
          if (ttsSpokeRef.current) {
            ttsSpokeRef.current = false;
            if (typeof stopTtsRef.current === 'function') {
              try { stopTtsRef.current(); } catch (_) {}
            }
          }
        };
      }, []);

      function setPT(patch) {
        setLabToolData(function(prev) {
          var prevSafe = safeObj(prev);
          var rawPrior = safeObj(_getOwn(prevSafe, 'paperTrail', null));
          var cleanPrior = {};
          var prKeys = Object.keys(rawPrior);
          for (var ri = 0; ri < prKeys.length; ri++) {
            var rk = prKeys[ri];
            if (!_isSafeKey(rk)) continue;
            cleanPrior[rk] = rawPrior[rk];
          }
          var nextPatch = typeof patch === 'function' ? patch(cleanPrior) : patch;
          if (!nextPatch || typeof nextPatch !== 'object' || Array.isArray(nextPatch)) return prevSafe;
          var cleanPatch = {};
          var pKeys = Object.keys(nextPatch);
          for (var pi = 0; pi < pKeys.length; pi++) {
            var pk = pKeys[pi];
            if (!_isSafeKey(pk)) continue;
            cleanPatch[pk] = nextPatch[pk];
          }
          var nextPrev = {};
          var prevKeys = Object.keys(prevSafe);
          for (var vi = 0; vi < prevKeys.length; vi++) {
            var vk = prevKeys[vi];
            if (!_isSafeKey(vk)) continue;
            nextPrev[vk] = prevSafe[vk];
          }
          nextPrev.paperTrail = Object.assign({}, cleanPrior, cleanPatch);
          return nextPrev;
        });
      }

      function isGlobalAudioMuted() {
        if (typeof window === 'undefined') return false;
        var fnMuted = false;
        try {
          if (typeof window.__alloIsGlobalMuted === 'function') {
            fnMuted = !!window.__alloIsGlobalMuted();
          }
        } catch (_) {
          fnMuted = false;
        }
        var flagMuted = false;
        try {
          flagMuted = !!(window._alloGlobalMute || window.__alloGlobalMuted === true);
        } catch (_) {
          flagMuted = false;
        }
        return fnMuted || flagMuted;
      }

      function speakText(text) {
        var clean = String(text || '').trim();
        if (!clean) return;
        if (isGlobalAudioMuted()) {
          return;
        }
        if (typeof ctx.callTTS === 'function') {
          try {
            ttsSpokeRef.current = true;
            ctx.callTTS(clean, undefined, undefined, { force: true });
          } catch (_) {}
        } else {
          announceToSR(clean);
        }
      }

      function fallbackCopy(text) {
        try {
          if (typeof document === 'undefined' || !document.body) return false;
          var prevFocus = document.activeElement;
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', 'true');
          ta.setAttribute('aria-label', t('stem.papertrail.copy_buffer_aria', 'Temporary text area for copying to clipboard'));
          ta.setAttribute('aria-hidden', 'true');
          ta.tabIndex = -1;
          ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
          var copiedOk = false;
          try {
            document.body.appendChild(ta);
            ta.select();
            copiedOk = !!document.execCommand('copy');
          } catch (_) { copiedOk = false; } finally {
            if (ta.parentNode) { try { ta.parentNode.removeChild(ta); } catch (_) {} }
            if (prevFocus && typeof prevFocus.focus === 'function') { try { prevFocus.focus(); } catch (_) {} }
          }
          return copiedOk;
        } catch (_) { return false; }
      }

      function copyTextValue(text, onSuccess, onFailure) {
        try {
          if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
            Promise.resolve(window.alloCopyText(text)).then(function(res) {
              if (res !== false) onSuccess();
              else if (fallbackCopy(text)) onSuccess();
              else onFailure();
            }).catch(function() {
              if (fallbackCopy(text)) onSuccess();
              else onFailure();
            });
            return;
          }
          if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text).then(function() {
              onSuccess();
            }).catch(function() {
              if (fallbackCopy(text)) onSuccess();
              else onFailure();
            });
            return;
          }
        } catch (_) {}
        if (fallbackCopy(text)) onSuccess();
        else onFailure();
      }

      var seenDocs = st.seenDocs;
      var revealed = st.revealed;
      var fieldTriage = st.fieldTriage;
      var fieldAction = st.fieldAction;
      var auditDone = st.auditDone;
      var scenDone = st.scenDone;
      var scenRetry = st.scenRetry;
      var workDone = st.workDone;
      var workOpen = st.workOpen;
      var rehearsed = st.rehearsed;
      var docMode = st.docMode;
      var docFilter = st.docFilter;
      var copiedIdx = st.copiedIdx;
      var adaDraft = st.adaDraft;
      var finDoneCount = (countTruthyKeys(st.debtForecast) > 0 ? 1 : 0) + (countTruthyKeys(st.taxMythDone) > 0 ? 1 : 0);

      var readiness = PAPERTRAIL_ENGINE.computeReadiness(st);
      var totalFields = readiness.totalFields;
      var decodedDocsCount = readiness.docsExplored;
      var revealedCount = readiness.revealedCount;
      var auditedFieldsCount = readiness.auditedFieldsCount;
      var scenDoneCount = readiness.scenAttempted;
      var scenGoodCount = readiness.scenSolved;
      var scenMissedCount = readiness.scenMissed;
      var workDoneCount = readiness.workConsidered;

      // Honest mastery XP: opening a document records seenDocs for quest/UI exploration
      // without granting free click-to-open XP. XP is earned by verified field audits,
      // solved pressure scenarios, disclosure reflection, validated ADA requests, and finance checks.
      function openDoc(docId) {
        var preferredMode = arguments.length > 1 ? arguments[1] : null;
        var target = PAPERTRAIL_ENGINE.getDocumentById(docId) || DOCS[0];
        if (!target) return;
        setPT(function(prior) {
          var prevSeen = safeMap(prior.seenDocs);
          var nextSeen = _getOwn(prevSeen, target.id, false) ? prevSeen : _cloneNullMap(prevSeen);
          nextSeen[target.id] = true;
          var patch = { view: 'doc', docId: target.id, seenDocs: nextSeen, copiedIdx: -1 };
          if (preferredMode === 'practice' || preferredMode === 'decode') patch.docMode = preferredMode;
          return patch;
        });
      }

      React.useEffect(function() {
        if (view !== 'doc') return;
        var target = PAPERTRAIL_ENGINE.getDocumentById(st.docId) || DOCS[0];
        if (!target || _getOwn(seenDocs, target.id, false)) return;
        setPT(function(prior) {
          var prevSeen = safeMap(prior.seenDocs);
          if (_getOwn(prevSeen, target.id, false)) return null;
          var nextSeen = _cloneNullMap(prevSeen);
          nextSeen[target.id] = true;
          return { seenDocs: nextSeen };
        });
      }, [view, st.docId]);

      // Full Light / Dark / High-Contrast WCAG 2.2 AA palette
      var pal = isContrast ? {
        canvas: '#000000',
        heroBg: '#000000',
        panel: '#000000',
        panelAlt: '#000000',
        card: '#000000',
        border: '#ffff00',
        borderSoft: '#ffff00',
        text: '#ffff00',
        textStrong: '#ffffff',
        muted: '#ffff00',
        accent: '#ffff00',
        accentBg: '#000000',
        btnBg: '#ffff00',
        btnText: '#000000',
        watchText: '#ffff00',
        watchBg: '#000000',
        watchBorder: '#ffff00',
        dangerText: '#ffff00',
        dangerBg: '#000000',
        dangerBorder: '#ffff00',
        safeText: '#ffff00',
        safeBg: '#000000',
        safeBorder: '#ffff00',
        svgBg: '#000000',
        svgPaper: '#000000',
        svgInk: '#ffff00',
        svgMuted: '#ffffff',
        svgTrack: '#333333',
        shadow: 'none'
      } : isDark ? {
        canvas: '#0b1120',
        heroBg: 'linear-gradient(135deg, #172033 0%, #0f172a 62%, #1c1917 100%)',
        panel: '#151e31',
        panelAlt: '#0f172a',
        card: '#1e293b',
        border: 'rgba(251,191,36,0.40)',
        borderSoft: 'rgba(148,163,184,0.34)',
        text: '#f1f5f9',
        textStrong: '#ffffff',
        muted: '#cbd5e1',
        accent: '#fbbf24',
        accentBg: '#2d2412',
        btnBg: '#b45309',
        btnText: '#ffffff',
        watchText: '#fcd34d',
        watchBg: '#2c2311',
        watchBorder: 'rgba(251,191,36,0.52)',
        dangerText: '#fda4af',
        dangerBg: '#341320',
        dangerBorder: 'rgba(251,113,133,0.55)',
        safeText: '#6ee7b7',
        safeBg: '#0b2d23',
        safeBorder: 'rgba(52,211,153,0.55)',
        svgBg: '#0f172a',
        svgPaper: '#1e293b',
        svgInk: '#f8fafc',
        svgMuted: '#cbd5e1',
        svgTrack: '#334155',
        shadow: '0 8px 24px rgba(2,6,23,0.42)'
      } : {
        canvas: '#fbf8f2',
        heroBg: 'linear-gradient(135deg, #ffffff 0%, #fef9ee 65%, #fdf2dc 100%)',
        panel: '#ffffff',
        panelAlt: '#f8f5ee',
        card: '#fffbeb',
        border: '#d6c3a3',
        borderSoft: '#e5dac7',
        text: '#1e293b',
        textStrong: '#0f172a',
        muted: '#475569',
        accent: '#92400e',
        accentBg: '#fef3c7',
        btnBg: '#92400e',
        btnText: '#ffffff',
        watchText: '#92400e',
        watchBg: '#fef3c7',
        watchBorder: '#d97706',
        dangerText: '#9f1239',
        dangerBg: '#fff1f2',
        dangerBorder: '#e11d48',
        safeText: '#065f46',
        safeBg: '#ecfdf5',
        safeBorder: '#059669',
        svgBg: '#f8f5ee',
        svgPaper: '#ffffff',
        svgInk: '#0f172a',
        svgMuted: '#475569',
        svgTrack: '#e2e8f0',
        shadow: '0 4px 16px rgba(15,23,42,0.06)'
      };

      var KIND = {
        normal: {
          label: __alloT('stem.paperTrail.kind_normal', 'Standard'),
          short: __alloT('stem.paperTrail.kind_normal_short', 'Standard'),
          color: pal.muted,
          bg: 'transparent',
          border: pal.borderSoft,
          bar: isContrast ? '#ffffff' : (isDark ? '#64748b' : '#94a3b8')
        },
        watch: {
          label: __alloT('stem.paperTrail.kind_watch', 'Read carefully'),
          short: __alloT('stem.paperTrail.kind_watch_short', 'Watch'),
          color: pal.watchText,
          bg: pal.watchBg,
          border: pal.watchBorder,
          bar: isContrast ? '#ffff00' : (isDark ? '#fbbf24' : '#d97706')
        },
        danger: {
          label: __alloT('stem.paperTrail.kind_danger', 'This one can cost you'),
          short: __alloT('stem.paperTrail.kind_danger_short', 'High-stakes'),
          color: pal.dangerText,
          bg: pal.dangerBg,
          border: pal.dangerBorder,
          bar: isContrast ? '#ffff00' : (isDark ? '#fb7185' : '#e11d48')
        }
      };

      function backBtn(target, label) {
        return h('button', {
          type: 'button',
          onClick: function() { if (target === null) { if (typeof setStemLabTool === 'function') setStemLabTool(null); } else setPT({ view: target }); },
          className: 'allo-pt-surface',
          style: {
            display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 10,
            padding: '7px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer', minHeight: 34,
            background: pal.panel, border: '1px solid ' + pal.border, color: pal.textStrong
          }
        }, '← ' + label);
      }

      function renderSpeakBtn(text, ariaText) {
        return h('button', {
          type: 'button',
          onClick: function() { speakText(text); },
          'aria-label': ariaText || t('stem.papertrail.read_aloud_aria', 'Read this section aloud'),
          className: 'allo-pt-surface',
          style: {
            display: 'inline-flex', alignItems: 'center', gap: 5, borderRadius: 8,
            padding: '5px 10px', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', minHeight: 30,
            background: pal.panel, border: '1px solid ' + pal.border, color: pal.textStrong
          }
        }, h('span', { 'aria-hidden': 'true' }, '🔊'), t('stem.papertrail.read_aloud', 'Read aloud'));
      }

      function renderCrisisBanner(safetyRes) {
        if (!safetyRes || !safetyRes.flagged) return null;
        return h('div', {
          role: 'alert',
          className: 'allo-pt-surface',
          style: {
            borderRadius: 12, padding: '12px 14px', marginBottom: 12,
            background: pal.dangerBg, border: '2px solid ' + pal.dangerBorder, color: pal.textStrong
          }
        },
          h('strong', { style: { display: 'block', color: pal.dangerText, fontSize: 13.5, marginBottom: 4 } },
            '💛 ' + t('stem.papertrail.crisis_head', 'Support Is Available Right Now')),
          h('p', { style: { margin: '0 0 8px', fontSize: 12.5, lineHeight: 1.5, color: pal.textStrong } },
            t('stem.papertrail.crisis_body', 'If you or someone you care about is struggling or in crisis, you do not have to handle it alone. Free, confidential help is available 24/7:')),
          h('ul', { style: { margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.55, color: pal.textStrong } },
            h('li', null, h('strong', null, '988'), ' — ' + t('stem.papertrail.crisis_988', 'Suicide & Crisis Lifeline (call or text 988, 24/7)')),
            h('li', null, h('strong', null, '741741'), ' — ' + t('stem.papertrail.crisis_741741', 'Crisis Text Line (text HOME to 741741)')),
            h('li', null, h('strong', null, '911'), ' — ' + t('stem.papertrail.crisis_911', 'Immediate emergency danger — call 911 or tell a trusted adult right away'))
          )
        );
      }

      // Bespoke inline SVG emblem: Warm archival dossier sheet + risk ribbons + brass magnifying lens
      function renderHeroEmblem() {
        return h('svg', {
          width: 48, height: 48, viewBox: '0 0 48 48', role: 'img',
          'aria-label': __alloT('stem.paperTrail.emblem_alt', 'PaperTrail official document decoder emblem'),
          style: { flexShrink: 0, display: 'block' }
        },
          h('defs', null,
            h('linearGradient', { id: 'pt-emblem-plaque', x1: '0', y1: '0', x2: '1', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : (isDark ? '#1e293b' : '#fffbeb') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : (isDark ? '#0f172a' : '#fde68a') })
            ),
            h('linearGradient', { id: 'pt-emblem-sheet', x1: '0', y1: '0', x2: '0', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : (isDark ? '#1e293b' : '#ffffff') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : (isDark ? '#0f172a' : '#f8f5ee') })
            ),
            h('linearGradient', { id: 'pt-emblem-brass', x1: '0', y1: '0', x2: '1', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#ffff00' : (isDark ? '#fbbf24' : '#d97706') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#ffff00' : (isDark ? '#d97706' : '#78350f') })
            )
          ),
          h('rect', { x: 2, y: 2, width: 44, height: 44, rx: 12, fill: 'url(#pt-emblem-plaque)', stroke: pal.border, strokeWidth: 1.5 }),
          !isContrast && h('path', { d: 'M13 11h15l7 7v23a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2z', fill: isDark ? '#020617' : '#78350f', opacity: isDark ? 0.35 : 0.12 }),
          h('path', { d: 'M11.5 8.5h15.5l7 7v23.5a2 2 0 0 1-2 2H11.5a2 2 0 0 1-2-2V10.5a2 2 0 0 1 2-2z', fill: 'url(#pt-emblem-sheet)', stroke: pal.svgInk, strokeWidth: 1.5 }),
          h('path', { d: 'M27 8.5v7h7', fill: isContrast ? '#000000' : (isDark ? '#334155' : '#f3ead8'), stroke: pal.svgInk, strokeWidth: 1.4, strokeLinejoin: 'round' }),
          // Left provenance chain dots + field risk ribbons
          h('circle', { cx: 13.5, cy: 18.2, r: 1.3, fill: pal.svgMuted }),
          h('rect', { x: 16.5, y: 17, width: 10.5, height: 2.4, rx: 1.2, fill: pal.svgMuted }),
          h('circle', { cx: 13.5, cy: 23.8, r: 1.4, fill: KIND.watch.bar }),
          h('rect', { x: 16.5, y: 22.3, width: 13.5, height: 3, rx: 1.4, fill: KIND.watch.bar }),
          h('circle', { cx: 13.5, cy: 29.8, r: 1.4, fill: KIND.danger.bar }),
          h('rect', { x: 16.5, y: 28.3, width: 11.5, height: 3, rx: 1.4, fill: KIND.danger.bar }),
          h('line', { x1: 13, y1: 35.5, x2: 24, y2: 35.5, stroke: pal.svgInk, strokeWidth: 1.3, strokeDasharray: '2 2', className: reduceMotion ? undefined : 'allo-pt-chain-flow' }),
          // Sculpted brass inspection loupe with active halo & animated archival specular glint
          !reduceMotion && h('circle', { cx: 33, cy: 32, r: 8.8, fill: '#f59e0b', opacity: 0.22, className: 'allo-pt-beacon' }),
          h('circle', { cx: 33, cy: 32, r: 6.8, fill: pal.svgPaper, stroke: 'url(#pt-emblem-brass)', strokeWidth: 2.3 }),
          !reduceMotion && h('path', { d: 'M29.4 28.5 A4.5 4.5 0 0 1 34.5 27.6', fill: 'none', stroke: '#ffffff', strokeWidth: 1.35, strokeLinecap: 'round', opacity: 0.88, className: 'allo-pt-loupe-glint' }),
          !reduceMotion && h('circle', { cx: 35.4, cy: 28.6, r: 1.05, fill: '#fef3c7', opacity: 0.85, className: 'allo-pt-loupe-glint' }),
          h('line', { x1: 38, y1: 37, x2: 42.4, y2: 41.4, stroke: 'url(#pt-emblem-brass)', strokeWidth: 2.8, strokeLinecap: 'round' }),
          h('path', { d: 'M30.5 32.1l1.8 1.8 3.3-3.5', fill: 'none', stroke: pal.safeText, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' })
        );
      }

      // Unified Hero Workbench Header + WAI-ARIA tablist across views
      function renderWorkbenchHeader(activeTab, subBack) {
        var tabs = [
          { id: 'home', label: __alloT('stem.paperTrail.tab_docs', 'Documents'), badge: decodedDocsCount + '/' + DOCS.length },
          { id: 'scenarios', label: __alloT('stem.paperTrail.tab_scenarios', 'Pressure'), badge: scenGoodCount + '/' + SCENARIOS.length },
          { id: 'scripts', label: __alloT('stem.paperTrail.tab_scripts', 'Scripts'), badge: HELP_SCRIPTS.length },
          { id: 'work', label: __alloT('stem.paperTrail.tab_work', 'Work Rights'), badge: workDoneCount + '/' + WORK_SCENARIOS.length }
        ];
        if (activeTab !== 'home') {
          tabs.push({ id: 'finance', label: t('stem.papertrail.tab_finance', 'Finance Lab'), badge: finDoneCount + '/2' });
        }
        return h('header', {
          className: 'allo-pt-surface',
          style: {
            background: pal.heroBg, border: '1px solid ' + pal.border, borderRadius: 16,
            padding: '14px 16px', marginBottom: 14, boxShadow: pal.shadow
          }
        },
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 10 } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', minWidth: 0 } },
              subBack ? subBack : (!isEmbedded ? backBtn(null, __alloT('stem.paperTrail.tools', 'Tools')) : null),
              h('span', {
                style: {
                  display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px',
                  borderRadius: 999, fontSize: 11, fontWeight: 800, letterSpacing: '0.03em',
                  background: pal.accentBg, color: pal.accent, border: '1px solid ' + pal.border
                }
              }, __alloT('stem.paperTrail.subject_badge', 'Civic & Adult Life · Document Studio'))
            ),
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
              h('span', {
                style: {
                  fontSize: 11, fontWeight: 800, padding: '4px 9px', borderRadius: 999,
                  background: pal.panel, border: '1px solid ' + pal.borderSoft, color: pal.text
                }
              }, __alloT('stem.paperTrail.pill_docs', 'Docs') + ': ' + decodedDocsCount + '/' + DOCS.length),
              h('span', {
                style: {
                  fontSize: 11, fontWeight: 800, padding: '4px 9px', borderRadius: 999,
                  background: pal.panel, border: '1px solid ' + pal.borderSoft, color: pal.text
                }
              }, t('stem.papertrail.pill_audited', 'Audited') + ': ' + auditedFieldsCount + '/' + totalFields),
              h('span', {
                style: {
                  fontSize: 11, fontWeight: 800, padding: '4px 9px', borderRadius: 999,
                  background: pal.panel, border: '1px solid ' + pal.borderSoft, color: pal.text
                }
              }, __alloT('stem.paperTrail.pill_shield', 'Shield') + ': ' + scenGoodCount + '/' + SCENARIOS.length)
            )
          ),
          !isEmbedded ? h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 } },
            renderHeroEmblem(),
            h('div', { style: { flex: '1 1 240px', minWidth: 0 } },
              h('h2', { style: { margin: 0, fontSize: 20, fontWeight: 900, lineHeight: 1.2, color: pal.textStrong } },
                __alloT('stem.paperTrail.title', 'PaperTrail: Official Documents')),
              h('p', { style: { margin: '4px 0 0', fontSize: 13, lineHeight: 1.45, color: pal.muted } },
                __alloT('stem.paperTrail.intro', 'Adult life runs on documents nobody teaches you to read. Pick one and go field by field: what each box is really asking, which ones can cost you, and what to say when someone wants you to sign right now.'))
            )
          ) : null,
          h('div', {
            role: 'tablist',
            'aria-label': __alloT('stem.paperTrail.nav_label', 'PaperTrail sections'),
            style: { display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 10, borderTop: '1px solid ' + pal.borderSoft },
            onKeyDown: function(e) {
              var key = e && e.key;
              if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
              var curIdx = tabs.findIndex(function(tItem) { return activeTab === tItem.id || (activeTab === 'doc' && tItem.id === 'home'); });
              if (curIdx < 0) curIdx = 0;
              var nextIdx = key === 'Home' ? 0 : key === 'End' ? tabs.length - 1 : (curIdx + (key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
              e.preventDefault();
              var nextTab = tabs[nextIdx];
              setPT({ view: nextTab.id, copiedIdx: -1 });
              try {
                var el = document.getElementById('allo-pt-tab-' + nextTab.id);
                if (el && typeof el.focus === 'function') el.focus();
              } catch (_) {}
            }
          },
            tabs.map(function(tb) {
              var selected = activeTab === tb.id || (activeTab === 'doc' && tb.id === 'home');
              return h('button', {
                key: tb.id,
                id: 'allo-pt-tab-' + tb.id,
                type: 'button',
                role: 'tab',
                'aria-selected': selected,
                'aria-controls': 'allo-pt-panel',
                tabIndex: selected ? 0 : -1,
                className: 'allo-pt-tab' + (selected ? ' allo-pt-btn-primary' : ' allo-pt-surface'),
                onClick: function() { setPT({ view: tb.id, copiedIdx: -1 }); },
                style: {
                  display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 36,
                  padding: '7px 12px', borderRadius: 10, fontSize: 12, fontWeight: selected ? 900 : 700,
                  cursor: 'pointer',
                  background: selected ? pal.btnBg : pal.panel,
                  color: selected ? pal.btnText : pal.textStrong,
                  border: '1px solid ' + (selected ? pal.btnBg : pal.borderSoft)
                }
              },
                h('span', null, tb.label),
                h('span', {
                  style: {
                    fontSize: 11, fontWeight: 800, padding: '1px 6px', borderRadius: 999,
                    background: selected ? (isContrast ? '#000000' : 'rgba(0,0,0,0.24)') : pal.panelAlt,
                    color: selected ? (isContrast ? '#ffff00' : '#ffffff') : pal.muted,
                    border: isContrast ? '1px solid #ffff00' : 'none'
                  }
                }, String(tb.badge))
              );
            })
          ),
          h(PaperTrailSheetExportBar, {
            React: React,
            isDark: isDark,
            isContrast: isContrast,
            borderSoft: pal.borderSoft,
            onExport: function() {
              var esc = function(s) {
                return String(s == null ? '' : s)
                  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
              };
              var metaRows = [
                ['Active Section', String(activeTab || 'home')],
                ['Documents Decoded', String(decodedDocsCount) + ' / ' + String(DOCS.length)],
                ['Fields Audited', String(auditedFieldsCount) + ' / ' + String(totalFields)],
                ['Pressure Scenarios Practiced', String(scenGoodCount) + ' / ' + String(SCENARIOS.length)],
                ['Work Rights Decisions', String(workDoneCount) + ' / ' + String(WORK_SCENARIOS.length)],
                ['Overall Readiness', String(readiness && readiness.overallPct != null ? readiness.overallPct : 0) + '%']
              ].map(function(r) {
                return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
              }).join('');
              var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
                '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
                '<meta name="referrer" content="no-referrer"><title>PaperTrail Official Documents Lab Sheet</title>' +
                '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.5;}h1{color:#92400e;margin:0 0 6px;}h2{color:#b45309;margin:18px 0 6px;font-size:16px;}.idbar{display:flex;flex-wrap:wrap;gap:14px;border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin:12px 0;font-size:13px;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top;}th{background:#fffbeb;}.box{border:1.5px solid #d97706;border-radius:8px;padding:12px;background:#fffbeb;margin-top:14px;}@media print{body{margin:0;}}@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important;}}@media (forced-colors: active){.box,.idbar,th,td{border-color:CanvasText;}}</style></head><body><main>' +
                '<h1>AlloFlow PaperTrail: Official Documents Lab Sheet</h1>' +
                '<p>Zero-PII printable offline civic &amp; life-skills lab sheet \u00B7 Decoding official forms, spotting high-stakes clauses, and practicing protective boundaries (never write real SSNs, account numbers, or private IDs on practice sheets).</p>' +
                '<div class="idbar"><span><strong>Name:</strong> ________________________</span><span><strong>Date:</strong> ______________</span><span><strong>Class:</strong> ______________</span></div>' +
                '<table><tbody>' + metaRows + '</tbody></table>' +
                '<h2>Before-You-Sign Checklist</h2><table><thead><tr><th>Check</th><th>Protective Action</th></tr></thead><tbody>' +
                '<tr><td><strong>Pause Before Signing</strong></td><td>Ask for a copy to review overnight; legitimate employers and landlords allow time to read.</td></tr>' +
                '<tr><td><strong>IDEA \u2192 ADA Transition</strong></td><td>After high school, workplace accommodations are request-driven (Task \u2192 Barrier \u2192 Adjustment); disclosure is your choice.</td></tr>' +
                '</tbody></table>' +
                '<div class="box"><strong>Student Document-Literacy Reflection</strong>' +
                '<p>1. Name one high-stakes field on a lease, W-4, or job application that you should double-check before signing:<br>________________________________________________________________________</p>' +
                '<p>2. Write one respectful sentence you can use if someone pressures you to sign a form on the spot:<br>________________________________________________________________________</p></div>' +
                '</main></body></html>';
              try {
                var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = 'alloflow-papertrail-lab-sheet.html';
                a.rel = 'noopener noreferrer';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(function() { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
                announceToSR(t('stem.papertrail.sr_sheet_exported', 'Exported printable zero-PII PaperTrail Lab Sheet (.html).'));
                if (typeof ctx.addToast === 'function') ctx.addToast(t('stem.papertrail.toast_sheet_exported', 'PaperTrail Lab Sheet (.html) downloaded'), 'success');
              } catch (_) {}
            },
            ariaLabel: t('stem.papertrail.export_lab_sheet_aria', 'Export printable zero-PII PaperTrail Lab Sheet HTML'),
            label: '\uD83D\uDDA8\uFE0F ' + t('stem.papertrail.export_lab_sheet', 'Lab Sheet (.html)')
          })
        );
      }

      // The safety rule, stated wherever a student might be about to type or read forms.
      var safetyNote = h('div', {
        role: 'note',
        className: 'allo-pt-surface',
        style: {
          borderRadius: 12, padding: '10px 12px', marginBottom: 14,
          background: pal.dangerBg, border: '1px solid ' + pal.dangerBorder,
          color: pal.textStrong, fontSize: 12, lineHeight: 1.45,
          display: 'flex', alignItems: 'flex-start', gap: 8
        }
      },
        h('span', { 'aria-hidden': 'true', style: { fontSize: 15, lineHeight: 1.2, flexShrink: 0 } }, '🔒'),
        h('div', { style: { minWidth: 0 } },
          h('strong', { style: { color: pal.dangerText, marginRight: 6 } }, __alloT('stem.paperTrail.safety_head', 'Practice Identity Only:')),
          __alloT('stem.paperTrail.safety', 'Practice only. Every example here is filled in for a made-up person, Sam Rivera. Never type your real Social Security number, bank details, or passwords into a practice tool — including this one.')
        )
      );

      // Visual SVG: Warm Archival Readiness & Provenance Progress Dashboard
      function renderReadinessVisual() {
        var W = 540, H = 120;
        var docPct = DOCS.length ? (decodedDocsCount / DOCS.length) : 0;
        var fieldDone = Math.max(revealedCount, auditedFieldsCount);
        var fieldPct = totalFields ? (fieldDone / totalFields) : 0;
        var scenPct = SCENARIOS.length ? (scenGoodCount / SCENARIOS.length) : 0;
        var workPct = WORK_SCENARIOS.length ? (workDoneCount / WORK_SCENARIOS.length) : 0;
        var bars = [
          { id: 'doc', label: __alloT('stem.paperTrail.meter_docs', 'Documents Explored'), val: decodedDocsCount + '/' + DOCS.length, pct: docPct, color: pal.accent, hi: isContrast ? '#ffff00' : '#b45309' },
          { id: 'fld', label: __alloT('stem.paperTrail.meter_fields', 'Fields Decoded'), val: fieldDone + '/' + totalFields, pct: fieldPct, color: KIND.watch.bar, hi: isContrast ? '#ffff00' : '#f59e0b' },
          { id: 'scn', label: __alloT('stem.paperTrail.meter_pressure', 'Pressure Shields'), val: scenGoodCount + '/' + SCENARIOS.length, pct: scenPct, color: pal.safeText, hi: isContrast ? '#ffff00' : '#10b981' },
          { id: 'wrk', label: __alloT('stem.paperTrail.meter_work', 'Work Rights Cases'), val: workDoneCount + '/' + WORK_SCENARIOS.length, pct: workPct, color: KIND.danger.bar, hi: isContrast ? '#ffff00' : '#f43f5e' }
        ];
        var trackX = 152, trackW = 304;
        var ptReady2d = h('svg', {
          viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img',
          'aria-label': __alloT('stem.paperTrail.readiness_aria', 'PaperTrail readiness progress across documents, decoded fields, pressure scenarios, and work rights'),
          style: { display: 'block', maxWidth: 680, height: 'auto' }
        },
          h('defs', null,
            h('linearGradient', { id: 'pt-ready-bg', x1: '0', y1: '0', x2: '1', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : '#fdfbf6' }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : '#f4efe3' })
            ),
            h('linearGradient', { id: 'pt-ready-well', x1: '0', y1: '0', x2: '0', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#111111' : '#dfd7c6' }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#222222' : '#ece6d9' })
            ),
            h('linearGradient', { id: 'pt-bar-sheen', x1: '0', y1: '0', x2: '1', y2: '0' },
              h('stop', { offset: '0%', stopColor: '#ffffff', stopOpacity: 0 }),
              h('stop', { offset: '50%', stopColor: '#ffffff', stopOpacity: 0.62 }),
              h('stop', { offset: '100%', stopColor: '#ffffff', stopOpacity: 0 })
            ),
            bars.map(function (b, bIdx) {
              var bY = 17 + bIdx * 25;
              var bW = Math.max(b.pct > 0 ? 12 : 0, Math.round(trackW * b.pct));
              return h('g', { key: b.id },
                h('linearGradient', { id: 'pt-bar-' + b.id, x1: '0', y1: '0', x2: '1', y2: '0' },
                  h('stop', { offset: '0%', stopColor: b.color }),
                  h('stop', { offset: '100%', stopColor: b.hi })
                ),
                bW > 0 && h('clipPath', { id: 'pt-bar-clip-' + b.id },
                  h('rect', { x: trackX, y: bY, width: bW, height: 13, rx: 6.5 })
                )
              );
            })
          ),
          h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 11, fill: 'url(#pt-ready-bg)', stroke: pal.borderSoft, strokeWidth: 1.2 }),
          // Archival ledger gridlines at 25% / 50% / 75% / 100%
          [0.25, 0.5, 0.75, 1].map(function (f) {
            var gx = trackX + Math.round(trackW * f);
            return h('line', { key: 'g' + f, x1: gx, y1: 12, x2: gx, y2: H - 12, stroke: isContrast ? '#555500' : '#d6c3a3', strokeOpacity: isContrast ? 0.65 : 0.4, strokeWidth: 1, strokeDasharray: f === 1 ? 'none' : '2 3' });
          }),
          bars.map(function(b, idx) {
            var y = 17 + idx * 25;
            var fillW = Math.max(b.pct > 0 ? 12 : 0, Math.round(trackW * b.pct));
            var tipX = trackX + fillW;
            var dly = (idx * 0.55).toFixed(2) + 's';
            return h('g', { key: b.id },
              h('circle', { cx: 14, cy: y + 6.5, r: 3.2, fill: b.pct > 0 ? b.color : 'none', stroke: b.color, strokeWidth: 1.4 }),
              h('text', { x: 24, y: y + 10.5, fontSize: 11, fontWeight: 700, fill: pal.svgInk }, b.label),
              h('rect', { x: trackX, y: y, width: trackW, height: 13, rx: 6.5, fill: 'url(#pt-ready-well)', stroke: isContrast ? '#ffff00' : '#d6c3a3', strokeOpacity: isContrast ? 0.85 : 0.55, strokeWidth: 0.8 }),
              fillW > 0 ? h('g', null,
                !reduceMotion && h('rect', { x: trackX, y: y - 1, width: fillW, height: 15, rx: 7.5, fill: b.hi, opacity: 0.18, className: 'allo-pt-aura', style: { animationDelay: dly } }),
                h('rect', { x: trackX, y: y, width: fillW, height: 13, rx: 6.5, fill: 'url(#pt-bar-' + b.id + ')' }),
                !isContrast && h('rect', { x: trackX + 3, y: y + 1.5, width: Math.max(0, fillW - 6), height: 3.2, rx: 1.6, fill: '#ffffff', opacity: 0.28 }),
                !reduceMotion && fillW > 14 && h('g', { clipPath: 'url(#pt-bar-clip-' + b.id + ')' },
                  h('rect', { x: trackX, y: y, width: 64, height: 13, fill: 'url(#pt-bar-sheen)', className: 'allo-pt-bar-sheen', style: { animationDelay: dly } })
                ),
                !reduceMotion && h('circle', { cx: tipX - 5, cy: y + 6.5, r: 5.8, fill: b.hi, opacity: 0.3, className: 'allo-pt-beacon', style: { animationDelay: dly } }),
                h('circle', { cx: tipX - 5, cy: y + 6.5, r: 2.8, fill: isContrast ? '#000000' : '#ffffff', stroke: b.color, strokeWidth: 1.4 })
              ) : null,
              h('text', { x: W - 14, y: y + 10.5, textAnchor: 'end', fontSize: 11, fontWeight: 800, fill: pal.svgInk }, b.val)
            );
          })
        );
        if (!(window.StemLab && window.StemLab.StudyStage)) return ptReady2d;
        var ptModel = {
          sig: [bars.map(function (b) { return b.val; }).join('|'), isContrast ? 1 : 0].join('~'),
          hc: isContrast,
          bars: bars.map(function (b) { return { label: b.label, val: b.val, pct: b.pct }; })
        };
        var ptCap = '3D archival readiness deck across documents, decoded fields, pressure shields, and work rights (drag to orbit).';
        var ptLeg = [
          { color: isContrast ? '#00ffff' : '#d97706', label: __alloT('stem.paperTrail.study_leg_docs', 'Documents & fields') },
          { color: isContrast ? '#00ff00' : '#10b981', label: __alloT('stem.paperTrail.study_leg_shield', 'Pressure shields') },
          { color: isContrast ? '#ff4dff' : '#f43f5e', label: __alloT('stem.paperTrail.study_leg_work', 'Work rights') }
        ];
        return h('div', { style: { width: '100%', minWidth: 0 } },
          h(window.StemLab.StudyStage, {
            React: React, t: __alloT, name: 'papertrail', compareColumns: 420,
            cfg: PT_READY_STUDY_CFG, height: 'clamp(220px,28vw,310px)', contrast: isContrast,
            editorLabel: __alloT('stem.paperTrail.study_2d', '2D meters'),
            title: __alloT('stem.paperTrail.study_views', 'Readiness views'),
            views: [
              { label: __alloT('stem.paperTrail.study_3d', '3D readiness deck'), description: ptCap, caption: ptCap, legend: ptLeg, model: ptModel },
              { label: __alloT('stem.paperTrail.study_compare', 'Compare'), paired: true, description: ptCap, caption: ptCap, legend: ptLeg, model: ptModel }
            ]
          }, ptReady2d));
      }

      // Visual SVG: Decorative Archival Document Provenance Blueprint for `doc` view
      // (Kept aria-hidden="true" and paired with accessible interactive field controls below;
      // in practice mode, un-triaged fields hide their true risk badge so answers never leak.)
      function renderDocBlueprintSvg(doc, mode) {
        var fields = doc.fields;
        var rowH = 28;
        var headerH = 46;
        var footH = 26;
        var W = 540;
        var H = headerH + fields.length * rowH + footH;
        var chainX = 19;
        var firstY = headerH + (rowH - 6) / 2;
        var lastY = headerH + (fields.length - 1) * rowH + (rowH - 6) / 2;
        var isPractice = mode === 'practice';
        return h('svg', {
          viewBox: '0 0 ' + W + ' ' + H, width: '100%', 'aria-hidden': 'true', focusable: 'false',
          style: { display: 'block', height: 'auto' }
        },
          h('defs', null,
            h('linearGradient', { id: 'pt-doc-stage', x1: '0', y1: '0', x2: '0', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : (isDark ? '#151e31' : '#ffffff') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : (isDark ? '#0f172a' : '#faf6ed') })
            ),
            h('linearGradient', { id: 'pt-doc-header', x1: '0', y1: '0', x2: '1', y2: '0' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : (isDark ? '#1e293b' : '#fef3c7') }),
              h('stop', { offset: '65%', stopColor: isContrast ? '#000000' : (isDark ? '#172033' : '#fdf6e4') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : (isDark ? '#1e293b' : '#faecc8') })
            )
          ),
          h('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 12, fill: 'url(#pt-doc-stage)', stroke: pal.border, strokeWidth: 1.5 }),
          h('path', { d: 'M14 2 H' + (W - 14) + ' Q' + (W - 2) + ' 2 ' + (W - 2) + ' 14 V38 H2 V14 Q2 2 14 2 Z', fill: 'url(#pt-doc-header)' }),
          h('line', { x1: 2, y1: 38, x2: W - 2, y2: 38, stroke: pal.border, strokeWidth: 1.2 }),
          !reduceMotion && h('circle', { cx: 20, cy: 20, r: 10, fill: pal.accent, opacity: 0.16, className: 'allo-pt-beacon' }),
          h('circle', { cx: 20, cy: 20, r: 7.5, fill: isContrast ? '#000000' : (isDark ? '#0f172a' : '#ffffff'), stroke: pal.accent, strokeWidth: 1.4 }),
          h('circle', { cx: 20, cy: 20, r: 4, fill: pal.accent }),
          h('text', { x: 34, y: 24, fontSize: 12, fontWeight: 900, fill: pal.svgInk }, doc.title.toUpperCase() + ' — ' + (isPractice ? t('stem.papertrail.blueprint_audit_tag', 'AUDIT MAP') : __alloT('stem.paperTrail.blueprint_tag', 'RISK MAP'))),
          h('rect', { x: W - 154, y: 10, width: 140, height: 20, rx: 10, fill: isContrast ? '#000000' : (isDark ? '#0f172a' : '#ffffff'), stroke: pal.border, strokeWidth: 1 }),
          h('text', { x: W - 84, y: 23.5, textAnchor: 'middle', fontSize: 10, fontWeight: 800, fill: pal.svgMuted }, __alloT('stem.paperTrail.sample_stamp', 'SAMPLE: SAM RIVERA')),
          fields.length > 1 && !reduceMotion && h('line', { x1: chainX, y1: firstY, x2: chainX, y2: lastY, stroke: '#d97706', strokeOpacity: 0.22, strokeWidth: 5, strokeLinecap: 'round', className: 'allo-pt-aura' }),
          fields.length > 1 && h('line', { x1: chainX, y1: firstY, x2: chainX, y2: lastY, stroke: isContrast ? '#ffff00' : (isDark ? '#fbbf24' : '#b45309'), strokeOpacity: isContrast ? 1 : 0.72, strokeWidth: 1.7, strokeDasharray: '5 3', className: reduceMotion ? undefined : 'allo-pt-chain-flow' }),
          fields.map(function(f, idx) {
            var y = headerH + idx * rowH;
            var cy = y + (rowH - 6) / 2;
            var fKey = doc.id + ':' + f.id;
            var triRec = safeObj(_getOwn(fieldTriage, fKey, null));
            var actRec = safeObj(_getOwn(fieldAction, fKey, null));
            var triSolved = triRec.isCorrect === true;
            var verified = triSolved && actRec.isCorrect === true;
            var hideRisk = isPractice && !triSolved;
            var k = hideRisk ? KIND.normal : _getOwn(KIND, f.kind, KIND.normal);
            var open = isPractice ? verified : !!_getOwn(revealed, fKey, false);
            var lbl = f.label.length > 34 ? f.label.slice(0, 33) + '…' : f.label;
            var pillText = hideRisk ? t('stem.papertrail.untagged_short', 'FLAG IT') : k.short.toUpperCase();
            var statusText = isPractice
              ? (verified ? ('✓ ' + t('stem.papertrail.verified_short', 'DONE')) : (triSolved ? t('stem.papertrail.step2_short', 'STEP 2') : t('stem.papertrail.step1_short', 'STEP 1')))
              : (open ? ('✓ ' + __alloT('stem.paperTrail.open_short', 'OPEN')) : __alloT('stem.paperTrail.tap_short', 'TAP'));
            return h('g', { key: f.id },
              open && !reduceMotion && h('circle', { cx: chainX, cy: cy, r: 8, fill: k.bar, opacity: 0.26, className: 'allo-pt-beacon', style: { animationDelay: (idx * 0.35).toFixed(2) + 's' } }),
              h('circle', { cx: chainX, cy: cy, r: open ? 4.4 : 3.4, fill: open ? k.bar : pal.svgPaper, stroke: k.bar, strokeWidth: 1.6 }),
              open && !isContrast && h('rect', { x: 30, y: y - 1, width: W - 44, height: rowH - 4, rx: 7, fill: pal.accent, opacity: 0.12 }),
              h('rect', {
                x: 31, y: y, width: W - 46, height: rowH - 6, rx: 6.5,
                fill: open ? pal.accentBg : pal.svgBg,
                stroke: open ? pal.accent : ((hideRisk || f.kind === 'normal') ? pal.borderSoft : k.bar),
                strokeWidth: open ? 1.8 : 1.1
              }),
              h('rect', { x: 31, y: y, width: 6.5, height: rowH - 6, rx: 3.2, fill: k.bar }),
              h('text', { x: 45, y: y + 14.5, fontSize: 11, fontWeight: open ? 800 : 600, fill: pal.svgInk }, (idx + 1) + '. ' + lbl),
              h('rect', { x: W - 154, y: y + 3, width: 72, height: rowH - 12, rx: 8, fill: isContrast ? '#000000' : ((hideRisk || f.kind === 'normal') ? (isDark ? '#1e293b' : '#ffffff') : k.bg), stroke: (hideRisk || f.kind === 'normal') ? pal.borderSoft : k.bar, strokeWidth: 0.9 }),
              h('text', { x: W - 118, y: y + 14, textAnchor: 'middle', fontSize: 9.2, fontWeight: 800, fill: k.color }, pillText),
              h('text', { x: W - 24, y: y + 14.5, textAnchor: 'end', fontSize: 10.5, fontWeight: 800, fill: open ? pal.safeText : pal.svgMuted }, statusText)
            );
          }),
          h('text', { x: 16, y: H - 8, fontSize: 10, fontWeight: 600, fill: pal.svgMuted },
            isPractice
              ? t('stem.papertrail.blueprint_hint_practice', 'Visual audit map — use the interactive field selector or cards below to tag risk and choose Sam\'s safe move.')
              : t('stem.papertrail.blueprint_hint_rows', 'Visual risk map — use the interactive field selector buttons or rows below to decode what each box is asking.'))
        );
      }

      // Visual SVG: 4-Step Pressure Shield Protocol with Dual-Pass Luminous Chain Connectors
      function renderPressureProtocolSvg() {
        var W = 540, H = 104;
        var steps = [
          { n: '1', label: __alloT('stem.paperTrail.proto_1', 'PAUSE'), sub: __alloT('stem.paperTrail.proto_1s', 'Notice urgency'), col: isContrast ? '#ffff00' : (isDark ? '#fbbf24' : '#d97706') },
          { n: '2', label: __alloT('stem.paperTrail.proto_2', 'READ'), sub: __alloT('stem.paperTrail.proto_2s', 'Check blanks'), col: isContrast ? '#ffff00' : (isDark ? '#fcd34d' : '#b45309') },
          { n: '3', label: __alloT('stem.paperTrail.proto_3', 'ASK'), sub: __alloT('stem.paperTrail.proto_3s', 'Buy time / copy'), col: isContrast ? '#ffff00' : (isDark ? '#2dd4bf' : '#0f766e') },
          { n: '4', label: __alloT('stem.paperTrail.proto_4', 'DECIDE'), sub: __alloT('stem.paperTrail.proto_4s', 'Sign only ready'), col: isContrast ? '#ffff00' : (isDark ? '#6ee7b7' : '#059669') }
        ];
        return h('svg', {
          viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img',
          'aria-label': __alloT('stem.paperTrail.proto_aria', 'Four-step document defense protocol: Pause, Read, Ask, Decide'),
          style: { display: 'block', height: 'auto' }
        },
          h('defs', null,
            h('linearGradient', { id: 'pt-proto-bg', x1: '0', y1: '0', x2: '1', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : (isDark ? '#0f172a' : '#fdfbf6') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : (isDark ? '#151e31' : '#f3ede0') })
            ),
            h('linearGradient', { id: 'pt-proto-card', x1: '0', y1: '0', x2: '0', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : (isDark ? '#1e293b' : '#ffffff') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : (isDark ? '#151e31' : '#faf6ec') })
            )
          ),
          h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 12, fill: 'url(#pt-proto-bg)', stroke: pal.borderSoft, strokeWidth: 1.2 }),
          h('text', { x: 16, y: 21, fontSize: 10.8, fontWeight: 900, letterSpacing: '0.04em', fill: pal.accent }, __alloT('stem.paperTrail.proto_head', '4-STEP PRESSURE SHIELD PROTOCOL')),
          steps.map(function(stepItem, i) {
            var bx = 14 + i * 130;
            var dly = (i * 0.45).toFixed(2) + 's';
            return h('g', { key: stepItem.n },
              i > 0 ? h('g', null,
                !reduceMotion && h('path', { d: 'M' + (bx - 16) + ' 59 Q' + (bx - 8) + ' 51 ' + (bx - 3) + ' 59', fill: 'none', stroke: '#f59e0b', strokeOpacity: 0.32, strokeWidth: 5.5, strokeLinecap: 'round', className: 'allo-pt-aura', style: { animationDelay: dly } }),
                h('path', { d: 'M' + (bx - 16) + ' 59 Q' + (bx - 8) + ' 51 ' + (bx - 4) + ' 59', fill: 'none', stroke: pal.accent, strokeWidth: 1.9, strokeDasharray: isContrast ? undefined : '4 3', strokeLinecap: 'round', className: reduceMotion ? undefined : 'allo-pt-chain-flow' }),
                h('polygon', { points: (bx - 5) + ',55.5 ' + (bx - 0.5) + ',59 ' + (bx - 5) + ',62.5', fill: pal.accent })
              ) : null,
              !isContrast && h('rect', { x: bx + 1.5, y: 34.5, width: 114, height: 55, rx: 9, fill: isDark ? '#020617' : '#78350f', opacity: isDark ? 0.35 : 0.08 }),
              h('rect', { x: bx, y: 32, width: 114, height: 55, rx: 9, fill: 'url(#pt-proto-card)', stroke: pal.border, strokeWidth: 1.3 }),
              h('rect', { x: bx + 10, y: 32.8, width: 94, height: 2.8, rx: 1.4, fill: stepItem.col, opacity: isContrast ? 1 : 0.85 }),
              !reduceMotion && h('circle', { cx: bx + 19, cy: 52, r: 12.8, fill: stepItem.col, opacity: 0.18, className: 'allo-pt-beacon', style: { animationDelay: dly } }),
              h('circle', { cx: bx + 19, cy: 52, r: 9.8, fill: pal.accentBg, stroke: stepItem.col, strokeWidth: 1.5 }),
              h('text', { x: bx + 19, y: 55.8, textAnchor: 'middle', fontSize: 11, fontWeight: 900, fill: stepItem.col }, stepItem.n),
              h('text', { x: bx + 35, y: 55, fontSize: 11.2, fontWeight: 900, fill: pal.svgInk }, stepItem.label),
              h('text', { x: bx + 11, y: 76, fontSize: 9.8, fontWeight: 600, fill: pal.svgMuted }, stepItem.sub)
            );
          })
        );
      }

      // Visual SVG: IDEA -> ADA Transition Cliff Provenance Arc Diagram for `work` view
      function renderTransitionCliffSvg() {
        var W = 540, H = 142;
        return h('svg', {
          viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img',
          'aria-label': __alloT('stem.paperTrail.cliff_aria', 'Comparison of School IDEA protections versus Workplace ADA Title I protections'),
          style: { display: 'block', height: 'auto' }
        },
          h('defs', null,
            h('linearGradient', { id: 'pt-cliff-bg', x1: '0', y1: '0', x2: '1', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : (isDark ? '#0f172a' : '#fdfbf6') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : (isDark ? '#151e31' : '#f3ede0') })
            ),
            h('linearGradient', { id: 'pt-cliff-card', x1: '0', y1: '0', x2: '0', y2: '1' },
              h('stop', { offset: '0%', stopColor: isContrast ? '#000000' : (isDark ? '#1e293b' : '#ffffff') }),
              h('stop', { offset: '100%', stopColor: isContrast ? '#000000' : (isDark ? '#151e31' : '#faf6ec') })
            )
          ),
          h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 12, fill: 'url(#pt-cliff-bg)', stroke: pal.borderSoft, strokeWidth: 1.2 }),
          !isContrast && h('rect', { x: 16, y: 17, width: 218, height: 110, rx: 11, fill: isDark ? '#020617' : '#78350f', opacity: isDark ? 0.35 : 0.08 }),
          h('rect', { x: 14, y: 15, width: 218, height: 110, rx: 11, fill: 'url(#pt-cliff-card)', stroke: pal.border, strokeWidth: 1.3 }),
          h('path', { d: 'M24 15 H222 Q232 15 232 25 V40 H14 V25 Q14 15 24 15 Z', fill: isContrast ? '#000000' : (isDark ? '#0f172a' : '#f4efe3') }),
          h('line', { x1: 14, y1: 40, x2: 232, y2: 40, stroke: pal.borderSoft, strokeWidth: 1 }),
          h('circle', { cx: 26, cy: 27.5, r: 4, fill: pal.svgMuted }),
          h('text', { x: 36, y: 31.5, fontSize: 11.5, fontWeight: 900, fill: pal.svgInk }, __alloT('stem.paperTrail.cliff_school', 'SCHOOL · IDEA / IEP')),
          h('text', { x: 26, y: 58, fontSize: 11, fill: pal.svgMuted }, '• ' + __alloT('stem.paperTrail.cliff_s1', 'School team identifies needs')),
          h('text', { x: 26, y: 76, fontSize: 11, fill: pal.svgMuted }, '• ' + __alloT('stem.paperTrail.cliff_s2', 'Written plan follows you')),
          h('text', { x: 26, y: 94, fontSize: 11, fill: pal.svgMuted }, '• ' + __alloT('stem.paperTrail.cliff_s3', 'Automatic class-to-class')),
          h('text', { x: 26, y: 114, fontSize: 10, fontWeight: 800, fill: pal.accent }, __alloT('stem.paperTrail.cliff_s4', 'ENDS AT GRADUATION')),
          !reduceMotion && h('path', { d: 'M234 72 Q269 44 298 72', fill: 'none', stroke: '#f59e0b', strokeOpacity: 0.28, strokeWidth: 7, strokeLinecap: 'round', className: 'allo-pt-aura' }),
          h('path', { d: 'M234 72 Q269 44 297 72', fill: 'none', stroke: pal.accent, strokeWidth: 2.3, strokeDasharray: '5 3', strokeLinecap: 'round', className: reduceMotion ? undefined : 'allo-pt-chain-flow' }),
          h('polygon', { points: '295,66.5 305,72 295,77.5', fill: pal.accent }),
          !reduceMotion && h('circle', { cx: 269, cy: 56, r: 17, fill: '#f59e0b', opacity: 0.18, className: 'allo-pt-beacon' }),
          h('rect', { x: 245, y: 46, width: 48, height: 19, rx: 9.5, fill: pal.accentBg, stroke: pal.accent, strokeWidth: 1.3 }),
          h('text', { x: 269, y: 59, textAnchor: 'middle', fontSize: 9.5, fontWeight: 900, fill: pal.accent }, __alloT('stem.paperTrail.cliff_mid', 'AGE 18')),
          !isContrast && h('rect', { x: 310, y: 17, width: 216, height: 110, rx: 11, fill: '#92400e', opacity: 0.1 }),
          h('rect', { x: 308, y: 15, width: 216, height: 110, rx: 11, fill: 'url(#pt-cliff-card)', stroke: pal.accent, strokeWidth: 1.7 }),
          h('path', { d: 'M318 15 H514 Q524 15 524 25 V40 H308 V25 Q308 15 318 15 Z', fill: pal.accentBg }),
          h('line', { x1: 308, y1: 40, x2: 524, y2: 40, stroke: pal.border, strokeWidth: 1 }),
          !reduceMotion && h('circle', { cx: 320, cy: 27.5, r: 6.8, fill: pal.accent, opacity: 0.22, className: 'allo-pt-beacon', style: { animationDelay: '0.6s' } }),
          h('circle', { cx: 320, cy: 27.5, r: 4, fill: pal.accent }),
          h('text', { x: 330, y: 31.5, fontSize: 11.5, fontWeight: 900, fill: pal.accent }, __alloT('stem.paperTrail.cliff_work', 'WORK · ADA TITLE I')),
          h('text', { x: 320, y: 58, fontSize: 11, fill: pal.svgInk }, '• ' + __alloT('stem.paperTrail.cliff_w1', 'Request-driven (you ask)')),
          h('text', { x: 320, y: 76, fontSize: 11, fill: pal.svgInk }, '• ' + __alloT('stem.paperTrail.cliff_w2', 'Disclosure is YOUR choice')),
          h('text', { x: 320, y: 94, fontSize: 11, fill: pal.svgInk }, '• ' + __alloT('stem.paperTrail.cliff_w3', '29 CFR 1630 protections')),
          h('text', { x: 320, y: 114, fontSize: 10, fontWeight: 800, fill: pal.safeText }, __alloT('stem.paperTrail.cliff_w4', 'TASK → BARRIER → ADJUSTMENT'))
        );
      }

      var shellStyle = {
        color: pal.text,
        background: pal.canvas,
        borderRadius: 16,
        border: '1px solid ' + pal.borderSoft,
        padding: 16,
        maxWidth: 920,
        margin: '0 auto'
      };

      // ─────────── HOME ───────────
      if (view === 'home') {
        var starters = [
          { label: __alloT('stem.paperTrail.starter_job', 'First Job (Application)'), action: function() { openDoc('jobapp', 'decode'); } },
          { label: t('stem.papertrail.starter_audit_lease', 'Inspect & Flag Lease (Practice)'), action: function() { openDoc('lease', 'practice'); } },
          { label: __alloT('stem.paperTrail.starter_iep', 'My IEP Invitation'), action: function() { openDoc('iep', 'decode'); } },
          { label: __alloT('stem.paperTrail.starter_pressure', 'Practice Saying No to Pressure'), action: function() { setPT({ view: 'scenarios', copiedIdx: -1 }); } },
          { label: t('stem.papertrail.starter_ada_builder', 'Build ADA 3-Sentence Request'), action: function() { setPT({ view: 'work', copiedIdx: -1 }); } }
        ];
        return h('div', { className: 'allo-pt-shell animate-in fade-in duration-200', style: shellStyle },
          renderWorkbenchHeader('home'),
          h('div', { id: 'allo-pt-panel', role: 'tabpanel', 'aria-labelledby': 'allo-pt-tab-home' },
          safetyNote,

          // Visual Stage: Readiness Meter + Fictional Persona Dossier
          h('section', {
            'aria-label': __alloT('stem.paperTrail.overview_aria', 'Practice persona and progress overview'),
            className: 'allo-pt-grid-2',
            style: { marginBottom: 14 }
          },
            h('div', {
              className: 'allo-pt-surface',
              style: { background: pal.panel, border: '1px solid ' + pal.borderSoft, borderRadius: 14, padding: 14, boxShadow: pal.shadow, minWidth: 0 }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8, flexWrap: 'wrap' } },
                h('h3', { style: { margin: 0, fontSize: 13, fontWeight: 900, color: pal.textStrong } }, '📊 ' + __alloT('stem.paperTrail.readiness_title', 'PaperTrail Readiness')),
                h('span', { style: { fontSize: 11, fontWeight: 700, color: pal.muted } }, readiness.overallPct + '% ' + __alloT('stem.paperTrail.overall', 'overall'))
              ),
              renderReadinessVisual()
            ),
            h('div', {
              className: 'allo-pt-surface',
              style: { background: pal.panel, border: '1px solid ' + pal.borderSoft, borderRadius: 14, padding: 14, boxShadow: pal.shadow, minWidth: 0 }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8, flexWrap: 'wrap' } },
                h('h3', { style: { margin: 0, fontSize: 13, fontWeight: 900, color: pal.textStrong } }, '🪪 ' + __alloT('stem.paperTrail.persona_title', 'Fictional Practice Identity')),
                h('span', { style: { fontSize: 10, fontWeight: 900, padding: '2px 7px', borderRadius: 999, background: pal.accentBg, color: pal.accent, border: '1px solid ' + pal.border } }, __alloT('stem.paperTrail.persona_fake', 'FAKE DATA'))
              ),
              h('div', { style: { fontSize: 12, lineHeight: 1.55, color: pal.text } },
                h('div', null, h('strong', null, __alloT('stem.paperTrail.p_name', 'Name: ')), PERSONA.name + ' · DOB ' + PERSONA.dob),
                h('div', null, h('strong', null, __alloT('stem.paperTrail.p_addr', 'Address: ')), PERSONA.address),
                h('div', null, h('strong', null, __alloT('stem.paperTrail.p_contact', 'Phone / SSN: ')), PERSONA.phone + ' · ' + PERSONA.ssn)
              ),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10, paddingTop: 8, borderTop: '1px solid ' + pal.borderSoft } },
                h('span', { style: { fontSize: 11, fontWeight: 800, color: KIND.normal.color } }, '● ' + KIND.normal.short),
                h('span', { style: { fontSize: 11, fontWeight: 800, color: KIND.watch.color } }, '▲ ' + KIND.watch.label),
                h('span', { style: { fontSize: 11, fontWeight: 800, color: KIND.danger.color } }, '◆ ' + KIND.danger.label)
              )
            )
          ),

          // Quick-Start Guided Chips (progressive disclosure)
          h('details', {
            'data-papertrail-quick-start': 'true',
            className: 'allo-pt-surface',
            style: {
              padding: '10px 12px', borderRadius: 12, marginBottom: 14,
              background: pal.panelAlt, border: '1px solid ' + pal.borderSoft
            }
          },
            h('summary', {
              style: { cursor: 'pointer', listStyle: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em', color: pal.accent }
            },
              h('span', null, '⚡ ' + __alloT('stem.paperTrail.quick_start', 'Quick Start') + ' (' + starters.length + ' guided paths)'),
              h('span', { style: { fontWeight: 700, textTransform: 'none', color: pal.muted } }, '▾')
            ),
            h('div', {
              style: {
                display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
                marginTop: 8, paddingTop: 8, borderTop: '1px solid ' + pal.borderSoft
              }
            },
              starters.map(function(starter, i) {
                return h('button', {
                  key: i, type: 'button', onClick: starter.action,
                  className: 'allo-pt-surface',
                  style: {
                    fontSize: 12, fontWeight: 700, padding: '6px 10px', borderRadius: 999, minHeight: 32,
                    background: pal.panel, border: '1px solid ' + pal.border, color: pal.textStrong, cursor: 'pointer'
                  }
                }, starter.label + ' →');
              })
            )
          ),

          // Document Library Cards
          h('h3', { style: { margin: '0 0 8px', fontSize: 13, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em', color: pal.muted } },
            __alloT('stem.paperTrail.library_heading', '6 Real-World Document Decoders')),
          h('div', { className: 'allo-pt-grid-2', style: { marginBottom: 16 } },
            DOCS.map(function(doc) {
              var done = !!seenDocs[doc.id];
              var docMastery = PAPERTRAIL_ENGINE.getDocumentMastery(doc.id, fieldTriage, fieldAction, auditDone);
              var openCount = doc.fields.filter(function(f) { return !!revealed[doc.id + ':' + f.id]; }).length;
              var dangerCount = doc.fields.filter(function(f) { return f.kind === 'danger'; }).length;
              var watchCount = doc.fields.filter(function(f) { return f.kind === 'watch'; }).length;
              var progressCount = Math.max(openCount, docMastery.verifiedCount);
              var pct = doc.fields.length ? Math.round((progressCount / doc.fields.length) * 100) : 0;
              return h('button', {
                key: doc.id, type: 'button',
                onClick: function() { openDoc(doc.id); },
                className: 'allo-pt-card allo-pt-surface',
                style: {
                  textAlign: 'left', borderRadius: 14, padding: 14, cursor: 'pointer',
                  background: pal.panel, border: '1px solid ' + (docMastery.mastered ? pal.safeBorder : (done ? pal.accent : pal.border)),
                  color: pal.text, boxShadow: pal.shadow, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0
                }
              },
                h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, width: '100%' } },
                  h('div', { style: { fontWeight: 900, fontSize: 15, color: pal.textStrong } }, doc.icon + ' ' + doc.title),
                  docMastery.mastered ? h('span', {
                    style: { fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: pal.safeBg, color: pal.safeText, border: '1px solid ' + pal.safeBorder, flexShrink: 0 }
                  }, '★ ' + t('stem.papertrail.mastered_badge', 'Mastered')) : (done ? h('span', {
                    style: { fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: pal.safeBg, color: pal.safeText, border: '1px solid ' + pal.safeBorder, flexShrink: 0 }
                  }, '✓ ' + __alloT('stem.paperTrail.opened_badge', 'Opened')) : null)
                ),
                h('div', { style: { fontSize: 12, lineHeight: 1.45, color: pal.muted } }, doc.blurb),
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
                  h('span', { style: { fontSize: 11, fontWeight: 800, color: pal.accent } }, doc.fields.length + ' ' + __alloT('stem.paperTrail.fields', 'fields')),
                  dangerCount > 0 ? h('span', { style: { fontSize: 11, fontWeight: 800, padding: '1px 7px', borderRadius: 999, background: pal.dangerBg, color: pal.dangerText, border: '1px solid ' + pal.dangerBorder } }, dangerCount + ' ' + __alloT('stem.paperTrail.danger_short', 'high-stakes')) : null,
                  watchCount > 0 ? h('span', { style: { fontSize: 11, fontWeight: 800, padding: '1px 7px', borderRadius: 999, background: pal.watchBg, color: pal.watchText, border: '1px solid ' + pal.watchBorder } }, watchCount + ' ' + __alloT('stem.paperTrail.watch_short', 'watch')) : null
                ),
                h('div', { style: { width: '100%', marginTop: 'auto' } },
                  h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: pal.muted, marginBottom: 4 } },
                    h('span', null, docMastery.verifiedCount > 0
                      ? (t('stem.papertrail.audited_count', 'Audited') + ': ' + docMastery.verifiedCount + '/' + doc.fields.length)
                      : (__alloT('stem.paperTrail.decoded_count', 'Decoded') + ': ' + openCount + '/' + doc.fields.length)),
                    h('span', null, pct + '%')
                  ),
                  h('div', { style: { height: 6, borderRadius: 999, background: pal.svgTrack, overflow: 'hidden' } },
                    h('div', { style: { width: pct + '%', height: 6, borderRadius: 999, background: docMastery.mastered ? pal.safeText : pal.accent } })
                  )
                )
              );
            })
          ),

          // Action Studio Cards (Pressure Scenarios, Scripts, Work Rights)
          h('h3', { style: { margin: '0 0 8px', fontSize: 13, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em', color: pal.muted } },
            __alloT('stem.paperTrail.skills_heading', 'Defense, Scripts & Workplace Rights')),
          h('div', { className: 'allo-pt-grid-3' },
            h('button', {
              type: 'button', onClick: function() { setPT({ view: 'scenarios' }); },
              className: 'allo-pt-card allo-pt-surface',
              style: { textAlign: 'left', borderRadius: 14, padding: 14, background: pal.card, border: '1px solid ' + pal.border, color: pal.text, cursor: 'pointer', boxShadow: pal.shadow }
            },
              h('div', { style: { fontWeight: 900, fontSize: 14, color: pal.textStrong, marginBottom: 4 } }, '🛡️ ' + __alloT('stem.paperTrail.pressure', 'Pressure scenarios')),
              h('div', { style: { fontSize: 12, lineHeight: 1.45, color: pal.muted, marginBottom: 8 } }, __alloT('stem.paperTrail.pressure_sub', 'What to do when someone wants you to sign now.')),
              h('div', { style: { fontSize: 11, fontWeight: 800, color: pal.accent } }, scenGoodCount + '/' + SCENARIOS.length + ' ' + __alloT('stem.paperTrail.completed', 'completed'))
            ),
            h('button', {
              type: 'button', onClick: function() { setPT({ view: 'scripts' }); },
              className: 'allo-pt-card allo-pt-surface',
              style: { textAlign: 'left', borderRadius: 14, padding: 14, background: pal.card, border: '1px solid ' + pal.border, color: pal.text, cursor: 'pointer', boxShadow: pal.shadow }
            },
              h('div', { style: { fontWeight: 900, fontSize: 14, color: pal.textStrong, marginBottom: 4 } }, '💬 ' + __alloT('stem.paperTrail.scripts', 'What to say')),
              h('div', { style: { fontSize: 12, lineHeight: 1.45, color: pal.muted, marginBottom: 8 } }, __alloT('stem.paperTrail.scripts_sub', 'Six sentences that buy you time. Asking is a skill.')),
              h('div', { style: { fontSize: 11, fontWeight: 800, color: pal.accent } }, countTruthyKeys(rehearsed) + '/' + HELP_SCRIPTS.length + ' ' + __alloT('stem.paperTrail.rehearsed_word', 'rehearsed'))
            ),
            h('button', {
              type: 'button', onClick: function() { setPT({ view: 'work' }); },
              className: 'allo-pt-card allo-pt-surface',
              style: { textAlign: 'left', borderRadius: 14, padding: 14, background: pal.card, border: '1px solid ' + pal.border, color: pal.text, cursor: 'pointer', boxShadow: pal.shadow }
            },
              h('div', { style: { fontWeight: 900, fontSize: 14, color: pal.textStrong, marginBottom: 4 } }, '⚖️ ' + __alloT('stem.paperTrail.work_title', 'Work rights & disclosure')),
              h('div', { style: { fontSize: 12, lineHeight: 1.45, color: pal.muted, marginBottom: 8 } }, __alloT('stem.paperTrail.work_sub', 'What replaces your school plan after graduation, how to ask for what you need, and whether to disclose at all.')),
              h('div', { style: { fontSize: 11, fontWeight: 800, color: pal.accent } }, workDoneCount + '/' + WORK_SCENARIOS.length + ' ' + __alloT('stem.paperTrail.cases_considered', 'cases considered'))
            )
          ),
          h(PaperTrailBudgetRiskCanvas, {
            React: React,
            t: ctx.t,
            isDark: isDark,
            isContrast: isContrast,
            reduceMotion: reduceMotion,
            announceToSR: announceToSR
          })
          )
        );
      }

      // ─────────── DOC (field decoder + Inspect & Flag First Practice Mode) ───────────
      if (view === 'doc') {
        var doc = PAPERTRAIL_ENGINE.getDocumentById(st.docId) || DOCS[0];
        var isPractice = docMode === 'practice';
        var docMastery = PAPERTRAIL_ENGINE.getDocumentMastery(doc.id, fieldTriage, fieldAction, auditDone);
        var visibleFields = (!isPractice && docFilter === 'flagged')
          ? doc.fields.filter(function(f) { return f.kind !== 'normal'; })
          : doc.fields;
        var docAuditRec = safeObj(_getOwn(auditDone, doc.id, null));
        var docAuditRetry = typeof docAuditRec.retries === 'number' && isFinite(docAuditRec.retries) ? docAuditRec.retries : 0;
        var docAuditPrompt = PAPERTRAIL_ENGINE.getDocAuditCheck(doc.id, docAuditRetry);

        function setAllFields(openVal) {
          setPT(function(prior) {
            var nx = _cloneNullMap(safeMap(prior.revealed));
            doc.fields.forEach(function(f) { nx[doc.id + ':' + f.id] = openVal; });
            return { revealed: nx };
          });
        }

        function checkDocMasteryBonus(nextTriage, nextAction, nextAudit) {
          if (_getOwn(st._xpDocMastered, doc.id, false) || hasCreditedXp('docMastered', doc.id)) return false;
          var m = PAPERTRAIL_ENGINE.getDocumentMastery(doc.id, nextTriage, nextAction, nextAudit);
          if (!m.mastered) return false;
          markCreditedXp('docMastered', doc.id);
          return true;
        }

        function handleTriageChoice(f, lvl) {
          var fKey = doc.id + ':' + f.id;
          var res = PAPERTRAIL_ENGINE.evaluateRiskTriage(doc.id, f.id, lvl);
          setPT(function(prior) {
            var nextT = _cloneNullMap(safeMap(prior.fieldTriage));
            nextT[fKey] = {
              chosen: lvl,
              isCorrect: res.isCorrect,
              direction: res.direction,
              feedback: res.feedback
            };
            return { fieldTriage: nextT, activeFieldId: f.id };
          });
          announceToSR(res.isCorrect
            ? (t('stem.papertrail.triage_correct_sr', 'Risk level matched.') + ' ' + res.feedback)
            : (t('stem.papertrail.triage_retry_sr', 'Check that risk level again.') + ' ' + res.feedback));
        }

        function handleFieldActionChoice(f, choiceId) {
          var fKey = doc.id + ':' + f.id;
          var res = PAPERTRAIL_ENGINE.evaluateFieldAction(doc.id, f.id, choiceId);
          var awardFieldXp = res.isCorrect && !_getOwn(st._xpFields, fKey, false) && !hasCreditedXp('fields', fKey);
          if (awardFieldXp) markCreditedXp('fields', fKey);
          var nextActionPreview = _cloneNullMap(fieldAction);
          nextActionPreview[fKey] = { chosenId: choiceId, isCorrect: res.isCorrect, feedback: res.feedback, retries: safeObj(_getOwn(fieldAction, fKey, null)).retries || 0 };
          var awardDocBonus = res.isCorrect && checkDocMasteryBonus(fieldTriage, nextActionPreview, auditDone);

          setPT(function(prior) {
            var prevA = safeMap(prior.fieldAction);
            var prevRec = safeObj(_getOwn(prevA, fKey, null));
            var nextA = _cloneNullMap(prevA);
            nextA[fKey] = {
              chosenId: choiceId,
              isCorrect: res.isCorrect,
              feedback: res.feedback,
              retries: typeof prevRec.retries === 'number' ? prevRec.retries : 0
            };
            var patch = { fieldAction: nextA, activeFieldId: f.id };
            if (res.isCorrect) {
              var nextRev = _cloneNullMap(safeMap(prior.revealed));
              nextRev[fKey] = true;
              patch.revealed = nextRev;
            }
            if (awardFieldXp) {
              var nextXpF = _cloneNullMap(safeMap(prior._xpFields));
              nextXpF[fKey] = true;
              patch._xpFields = nextXpF;
            }
            if (awardDocBonus) {
              var nextXpD = _cloneNullMap(safeMap(prior._xpDocMastered));
              nextXpD[doc.id] = true;
              patch._xpDocMastered = nextXpD;
            }
            return patch;
          });
          if (awardFieldXp) awardXP(4, 'Verified field audit: ' + f.label);
          if (awardDocBonus) awardXP(10, 'Mastered document audit: ' + doc.title);
          announceToSR(res.isCorrect
            ? (t('stem.papertrail.action_correct_sr', 'Safe move verified. Plain-language decode unlocked.') + ' ' + f.asking)
            : (t('stem.papertrail.action_retry_sr', 'Watch out — try another safe move.') + ' ' + res.feedback));
        }

        function handleDocAuditChoice(chkId, choiceId) {
          var res = PAPERTRAIL_ENGINE.evaluateAuditCheck(chkId, choiceId);
          var nextAuditPreview = _cloneNullMap(auditDone);
          nextAuditPreview[doc.id] = { chosenId: choiceId, isCorrect: res.isCorrect, feedback: res.feedback, retries: docAuditRetry };
          var awardDocBonus = res.isCorrect && checkDocMasteryBonus(fieldTriage, fieldAction, nextAuditPreview);
          var awardCheckXp = res.isCorrect && !_getOwn(st._xpFields, 'audit:' + doc.id, false) && !hasCreditedXp('fields', 'audit:' + doc.id);
          if (awardCheckXp) markCreditedXp('fields', 'audit:' + doc.id);

          setPT(function(prior) {
            var prevAud = safeMap(prior.auditDone);
            var prevR = safeObj(_getOwn(prevAud, doc.id, null));
            var nextAud = _cloneNullMap(prevAud);
            nextAud[doc.id] = {
              chosenId: choiceId,
              isCorrect: res.isCorrect,
              feedback: res.feedback,
              retries: typeof prevR.retries === 'number' ? prevR.retries : 0
            };
            var patch = { auditDone: nextAud };
            if (awardCheckXp) {
              var nxF = _cloneNullMap(safeMap(prior._xpFields));
              nxF['audit:' + doc.id] = true;
              patch._xpFields = nxF;
            }
            if (awardDocBonus) {
              var nxD = _cloneNullMap(safeMap(prior._xpDocMastered));
              nxD[doc.id] = true;
              patch._xpDocMastered = nxD;
            }
            return patch;
          });
          if (awardCheckXp) awardXP(5, 'Document red-flag audit: ' + doc.title);
          if (awardDocBonus) awardXP(10, 'Mastered document audit: ' + doc.title);
          announceToSR(res.feedback);
        }

        function jumpToField(f) {
          var fKey = doc.id + ':' + f.id;
          if (!isPractice) {
            setPT(function(prior) {
              var nx = _cloneNullMap(safeMap(prior.revealed));
              nx[fKey] = true;
              return { revealed: nx, activeFieldId: f.id };
            });
          } else {
            setPT({ activeFieldId: f.id });
          }
          try {
            var el = document.getElementById('allo-pt-field-' + doc.id + '-' + f.id);
            if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
            if (el && typeof el.focus === 'function') el.focus();
          } catch (_) {}
        }

        return h('div', { className: 'allo-pt-shell animate-in fade-in duration-200', style: shellStyle },
          renderWorkbenchHeader('doc', backBtn('home', __alloT('stem.paperTrail.documents', 'Documents'))),
          h('div', { id: 'allo-pt-panel', role: 'tabpanel', 'aria-labelledby': 'allo-pt-tab-home' },
          safetyNote,

          // Document Switcher Strip
          h('div', {
            style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 12 },
            role: 'group', 'aria-label': __alloT('stem.paperTrail.switch_doc', 'Switch document')
          },
            DOCS.map(function(item) {
              var active = item.id === doc.id;
              return h('button', {
                key: item.id, type: 'button',
                'aria-pressed': active,
                className: active ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                onClick: function() { openDoc(item.id); },
                style: {
                  fontSize: 12, fontWeight: active ? 900 : 700, padding: '6px 10px', borderRadius: 999, cursor: 'pointer', minHeight: 34,
                  background: active ? pal.btnBg : pal.panel,
                  color: active ? pal.btnText : pal.text,
                  border: '1px solid ' + (active ? pal.btnBg : pal.borderSoft)
                }
              }, item.icon + ' ' + item.title);
            })
          ),

          // Annotated Document Visual Stage + Mode Switcher + Accessible Field Quick-Jump Bar
          h('section', {
            className: 'allo-pt-surface',
            style: { background: pal.panel, border: '1px solid ' + pal.border, borderRadius: 14, padding: 14, marginBottom: 14, boxShadow: pal.shadow }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 10 } },
              h('div', { style: { minWidth: 0, flex: '1 1 240px' } },
                h('h3', { style: { margin: 0, fontSize: 17, fontWeight: 900, color: pal.textStrong } }, doc.icon + ' ' + doc.title),
                h('p', { style: { margin: '2px 0 0', fontSize: 12, color: pal.muted } }, doc.blurb)
              ),
              // Practice vs Browse/Decode Mode Switcher
              h('div', {
                role: 'group',
                'aria-label': t('stem.papertrail.doc_mode_aria', 'Document study mode'),
                style: { display: 'flex', gap: 6, flexWrap: 'wrap' }
              },
                h('button', {
                  type: 'button', 'aria-pressed': !isPractice,
                  onClick: function() { setPT({ docMode: 'decode' }); },
                  className: !isPractice ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                  style: {
                    fontSize: 12, fontWeight: 800, padding: '6px 11px', borderRadius: 9, cursor: 'pointer', minHeight: 34,
                    background: !isPractice ? pal.btnBg : pal.panelAlt,
                    color: !isPractice ? pal.btnText : pal.textStrong,
                    border: '1px solid ' + (!isPractice ? pal.btnBg : pal.border)
                  }
                }, '📖 ' + t('stem.papertrail.mode_decode', 'Browse & Decode')),
                h('button', {
                  type: 'button', 'aria-pressed': isPractice,
                  onClick: function() { setPT({ docMode: 'practice' }); },
                  className: isPractice ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                  style: {
                    fontSize: 12, fontWeight: 800, padding: '6px 11px', borderRadius: 9, cursor: 'pointer', minHeight: 34,
                    background: isPractice ? pal.btnBg : pal.panelAlt,
                    color: isPractice ? pal.btnText : pal.textStrong,
                    border: '1px solid ' + (isPractice ? pal.btnBg : pal.border)
                  }
                }, '🔍 ' + t('stem.papertrail.mode_practice', 'Inspect & Flag First'))
              )
            ),

            // Mode-specific controls & live progress bar
            isPractice
              ? h('div', {
                className: 'allo-pt-surface',
                style: {
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
                  padding: '9px 12px', borderRadius: 10, marginBottom: 10,
                  background: pal.card, border: '1px solid ' + pal.border
                }
              },
                h('div', { style: { fontSize: 12.5, fontWeight: 700, color: pal.textStrong } },
                  '🎯 ' + t('stem.papertrail.practice_progress', 'Audit Mastery') + ': ' + docMastery.verifiedCount + '/' + doc.fields.length + ' ' + t('stem.papertrail.fields_verified', 'fields verified') + (docMastery.auditPassed ? ' · ✓ ' + t('stem.papertrail.presubmit_done', 'Pre-submit check passed') : '')),
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                  h('span', { style: { fontSize: 12, fontWeight: 900, color: docMastery.mastered ? pal.safeText : pal.accent } }, docMastery.pct + '%'),
                  h('div', { style: { width: 96, height: 8, borderRadius: 999, background: pal.svgTrack, overflow: 'hidden' } },
                    h('div', { style: { width: docMastery.pct + '%', height: 8, borderRadius: 999, background: docMastery.mastered ? pal.safeText : pal.accent } })
                  )
                )
              )
              : h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 } },
                h('button', {
                  type: 'button', 'aria-pressed': docFilter === 'all',
                  onClick: function() { setPT({ docFilter: 'all' }); },
                  className: docFilter === 'all' ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                  style: { fontSize: 11, fontWeight: 800, padding: '5px 9px', borderRadius: 8, cursor: 'pointer', minHeight: 30, background: docFilter === 'all' ? pal.btnBg : pal.panelAlt, color: docFilter === 'all' ? pal.btnText : pal.text, border: '1px solid ' + pal.borderSoft }
                }, __alloT('stem.paperTrail.filter_all', 'All') + ' (' + doc.fields.length + ')'),
                h('button', {
                  type: 'button', 'aria-pressed': docFilter === 'flagged',
                  onClick: function() { setPT({ docFilter: 'flagged' }); },
                  className: docFilter === 'flagged' ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                  style: { fontSize: 11, fontWeight: 800, padding: '5px 9px', borderRadius: 8, cursor: 'pointer', minHeight: 30, background: docFilter === 'flagged' ? pal.btnBg : pal.panelAlt, color: docFilter === 'flagged' ? pal.btnText : pal.text, border: '1px solid ' + pal.borderSoft }
                }, __alloT('stem.paperTrail.filter_flagged', 'Flagged only')),
                h('button', {
                  type: 'button', onClick: function() { setAllFields(true); },
                  className: 'allo-pt-surface',
                  style: { fontSize: 11, fontWeight: 800, padding: '5px 9px', borderRadius: 8, cursor: 'pointer', minHeight: 30, background: pal.panelAlt, color: pal.text, border: '1px solid ' + pal.borderSoft }
                }, __alloT('stem.paperTrail.expand_all', 'Expand all')),
                h('button', {
                  type: 'button', onClick: function() { setAllFields(false); },
                  className: 'allo-pt-surface',
                  style: { fontSize: 11, fontWeight: 800, padding: '5px 9px', borderRadius: 8, cursor: 'pointer', minHeight: 30, background: pal.panelAlt, color: pal.text, border: '1px solid ' + pal.borderSoft }
                }, __alloT('stem.paperTrail.collapse_all', 'Collapse'))
              ),

            renderDocBlueprintSvg(doc, docMode),

            // Accessible Interactive Field Selector Pills mirroring the visual blueprint strips
            h('div', {
              role: 'group',
              'aria-label': t('stem.papertrail.field_jump_aria', 'Select a document field to inspect'),
              style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10, paddingTop: 10, borderTop: '1px solid ' + pal.borderSoft }
            },
              doc.fields.map(function(f, fi) {
                var fKey = doc.id + ':' + f.id;
                var triRec = safeObj(_getOwn(fieldTriage, fKey, null));
                var actRec = safeObj(_getOwn(fieldAction, fKey, null));
                var verified = triRec.isCorrect === true && actRec.isCorrect === true;
                var isSelected = st.activeFieldId === f.id || (!isPractice && !!_getOwn(revealed, fKey, false));
                return h('button', {
                  key: f.id,
                  type: 'button',
                  onClick: function() { jumpToField(f); },
                  'aria-label': t('stem.papertrail.jump_field_prefix', 'Inspect field') + ' ' + (fi + 1) + ': ' + f.label,
                  className: 'allo-pt-surface',
                  style: {
                    fontSize: 11.5, fontWeight: isSelected ? 800 : 700, padding: '5px 9px', borderRadius: 8, cursor: 'pointer', minHeight: 30,
                    background: verified ? pal.safeBg : (isSelected ? pal.accentBg : pal.panelAlt),
                    color: verified ? pal.safeText : pal.textStrong,
                    border: '1px solid ' + (verified ? pal.safeBorder : (isSelected ? pal.accent : pal.borderSoft))
                  }
                }, (verified ? '✓ ' : ((fi + 1) + '. ')) + (f.label.length > 26 ? f.label.slice(0, 25) + '…' : f.label));
              })
            )
          ),

          h('p', { style: { fontSize: 12.5, color: pal.muted, margin: '0 0 10px', lineHeight: 1.45 } },
            isPractice
              ? t('stem.papertrail.practice_sub', 'Inspect & Flag First: classify each field as Standard, Watch, or High-Stakes, then pick Sam Rivera\'s safe next move to unlock the plain-language decode and earn mastery XP.')
              : __alloT('stem.paperTrail.doc_sub', 'Each row is a field on the real document. Open one to see what it is actually asking and how Sam filled it in.')),

          // Field Rows (Practice Predict-Before-Reveal OR Browse & Decode Accordion)
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
            visibleFields.map(function(f, fi) {
              var fKey = doc.id + ':' + f.id;
              var k = _getOwn(KIND, f.kind, KIND.normal);

              if (isPractice) {
                var triRec = safeObj(_getOwn(fieldTriage, fKey, null));
                var actRec = safeObj(_getOwn(fieldAction, fKey, null));
                var triSolved = triRec.isCorrect === true;
                var actSolved = actRec.isCorrect === true;
                var verified = triSolved && actSolved;
                var actPrompt = PAPERTRAIL_ENGINE.getFieldAuditPrompt(doc.id, f.id, typeof actRec.retries === 'number' ? actRec.retries : 0);
                var borderAccent = verified ? pal.safeBorder : (triSolved ? k.bar : pal.border);

                return h('section', {
                  key: f.id,
                  id: 'allo-pt-field-' + doc.id + '-' + f.id,
                  tabIndex: -1,
                  className: 'allo-pt-surface',
                  style: {
                    borderRadius: 12, padding: 14, background: pal.panel,
                    border: '1px solid ' + borderAccent, borderLeft: '4px solid ' + borderAccent
                  }
                },
                  h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 10 } },
                    h('div', { style: { fontWeight: 900, fontSize: 14.5, color: pal.textStrong } }, (fi + 1) + '. ' + f.label),
                    verified
                      ? h('span', { style: { fontSize: 11, fontWeight: 900, padding: '2px 8px', borderRadius: 999, background: pal.safeBg, color: pal.safeText, border: '1px solid ' + pal.safeBorder } }, '✓ ' + t('stem.papertrail.field_verified_badge', 'Verified') + ' · ' + k.short)
                      : (triSolved
                        ? h('span', { style: { fontSize: 11, fontWeight: 900, padding: '2px 8px', borderRadius: 999, background: k.bg === 'transparent' ? pal.panelAlt : k.bg, color: k.color, border: '1px solid ' + k.border } }, '✓ ' + k.label)
                        : h('span', { style: { fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: pal.panelAlt, color: pal.muted, border: '1px solid ' + pal.borderSoft } }, t('stem.papertrail.step1_tag', 'Step 1: Tag Risk')))
                  ),

                  // Step 1: Risk-Triage Selector
                  h('div', { style: { marginBottom: triSolved ? 12 : 4 } },
                    h('div', { style: { fontSize: 12, fontWeight: 800, color: pal.accent, marginBottom: 6 } },
                      t('stem.papertrail.triage_prompt', 'How risky is this line for Sam Rivera?')),
                    h('div', {
                      role: 'group',
                      'aria-label': t('stem.papertrail.triage_group_aria', 'Select risk level for field') + ': ' + f.label,
                      style: { display: 'flex', gap: 6, flexWrap: 'wrap' }
                    },
                      PAPERTRAIL_ENGINE.RISK_LEVELS.map(function(lvl) {
                        var lk = _getOwn(KIND, lvl, KIND.normal);
                        var isPicked = triRec.chosen === lvl;
                        var isGood = triSolved && lvl === f.kind;
                        return h('button', {
                          key: lvl,
                          type: 'button',
                          disabled: triSolved,
                          'aria-pressed': isPicked,
                          onClick: function() { handleTriageChoice(f, lvl); },
                          className: isGood ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                          style: {
                            fontSize: 12, fontWeight: 800, padding: '7px 12px', borderRadius: 9, minHeight: 34,
                            cursor: triSolved ? 'default' : 'pointer',
                            background: isGood ? pal.safeBg : (isPicked && !triSolved ? pal.dangerBg : pal.panelAlt),
                            color: isGood ? pal.safeText : (isPicked && !triSolved ? pal.dangerText : pal.textStrong),
                            border: '2px solid ' + (isGood ? pal.safeBorder : (isPicked && !triSolved ? pal.dangerBorder : pal.borderSoft))
                          }
                        }, (isGood ? '✓ ' : (isPicked && !triSolved ? '✗ ' : '')) + (lk.short === lk.label ? lk.short : (lk.short + ' (' + lk.label + ')')));
                      })
                    ),
                    triRec.feedback ? h('div', {
                      'aria-live': 'polite',
                      className: 'allo-pt-surface',
                      style: {
                        marginTop: 8, padding: '8px 10px', borderRadius: 9, fontSize: 12.5, lineHeight: 1.45,
                        background: triSolved ? pal.safeBg : pal.card,
                        border: '1px solid ' + (triSolved ? pal.safeBorder : pal.watchBorder),
                        color: pal.textStrong
                      }
                    }, triRec.feedback) : null
                  ),

                  // Step 2: Safe Action Check (unlocked once Step 1 matches)
                  triSolved && actPrompt ? h('div', { style: { marginTop: 10, paddingTop: 10, borderTop: '1px solid ' + pal.borderSoft } },
                    h('div', { style: { fontSize: 12, fontWeight: 800, color: pal.accent, marginBottom: 6 } },
                      t('stem.papertrail.step2_prompt', 'Step 2: Choose Sam\'s safe next action') + ' — ' + actPrompt.actionPrompt),
                    h('div', {
                      role: 'group',
                      'aria-label': t('stem.papertrail.action_group_aria', 'Choose Sam Rivera\'s action for field') + ': ' + f.label,
                      style: { display: 'flex', flexDirection: 'column', gap: 6 }
                    },
                      actPrompt.choices.map(function(ch, ci) {
                        var isPicked = actRec.chosenId === ch.id;
                        var isRight = actSolved && ch.id === actPrompt.bestId;
                        return h('button', {
                          key: ch.id,
                          type: 'button',
                          disabled: actSolved,
                          onClick: function() { handleFieldActionChoice(f, ch.id); },
                          className: 'allo-pt-surface',
                          style: {
                            textAlign: 'left', fontSize: 12.5, fontWeight: 600, padding: '9px 12px', borderRadius: 10, lineHeight: 1.4, minHeight: 36,
                            cursor: actSolved ? 'default' : 'pointer',
                            background: isRight ? pal.safeBg : (isPicked && !actSolved ? pal.dangerBg : pal.panel),
                            color: pal.textStrong,
                            border: '2px solid ' + (isRight ? pal.safeBorder : (isPicked && !actSolved ? pal.dangerBorder : pal.borderSoft))
                          }
                        }, (isRight ? '✓ ' : (isPicked && !actSolved ? '✗ ' : (String.fromCharCode(65 + ci) + '. '))) + ch.text);
                      })
                    ),
                    actRec.feedback && !actSolved ? h('div', {
                      'aria-live': 'polite',
                      className: 'allo-pt-surface',
                      style: {
                        marginTop: 8, padding: '8px 10px', borderRadius: 9, fontSize: 12.5, lineHeight: 1.45,
                        background: pal.dangerBg, border: '1px solid ' + pal.dangerBorder, color: pal.textStrong
                      }
                    }, h('strong', { style: { color: pal.dangerText, marginRight: 4 } }, t('stem.papertrail.why_not_head', 'Why that hurts:')), actRec.feedback) : null
                  ) : null,

                  // Revealed Decode after verification
                  verified ? h('div', {
                    'aria-live': 'polite',
                    style: { marginTop: 10, paddingTop: 10, borderTop: '1px solid ' + pal.borderSoft }
                  },
                    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 4 } },
                      h('p', { style: { margin: 0, fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em', color: pal.safeText } },
                        '✓ ' + __alloT('stem.paperTrail.asking', 'What they are actually asking')),
                      renderSpeakBtn(f.label + '. ' + f.asking + ' Sam wrote: ' + f.answer, t('stem.papertrail.read_field_aria', 'Read field explanation aloud') + ': ' + f.label)
                    ),
                    h('p', { style: { margin: '0 0 8px', fontSize: 13.5, lineHeight: 1.55, color: pal.text } }, f.asking),
                    h('div', {
                      className: 'allo-pt-surface',
                      style: {
                        borderRadius: 10, padding: '9px 12px', fontSize: 12.5,
                        background: pal.card, border: '1px dashed ' + pal.border, color: pal.textStrong
                      }
                    },
                      h('strong', { style: { color: pal.accent } }, __alloT('stem.paperTrail.sam_wrote', 'Sam wrote: ')),
                      f.answer
                    )
                  ) : null
                );
              }

              // Standard Browse & Decode Accordion Row
              var open = !!_getOwn(revealed, fKey, false);
              return h('div', {
                key: f.id,
                id: 'allo-pt-field-' + doc.id + '-' + f.id,
                className: 'allo-pt-surface',
                style: {
                  borderRadius: 12, overflow: 'hidden', background: pal.panel,
                  border: '1px solid ' + (f.kind === 'normal' ? pal.borderSoft : k.border),
                  borderLeft: '4px solid ' + k.bar
                }
              },
                h('button', {
                  type: 'button',
                  onClick: function() {
                    var nx = _cloneNullMap(revealed); nx[fKey] = !open;
                    setPT({ revealed: nx, activeFieldId: f.id });
                    if (!open) announceToSR(f.label + '. ' + f.asking);
                  },
                  'aria-expanded': open,
                  style: {
                    width: '100%', textAlign: 'left', padding: '11px 14px', minHeight: 44,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
                    color: pal.textStrong, background: f.kind === 'normal' ? 'transparent' : k.bg,
                    border: 'none', cursor: 'pointer'
                  }
                },
                  h('span', { style: { fontWeight: 800, fontSize: 14 } }, (open ? '▾ ' : '▸ ') + f.label),
                  f.kind !== 'normal' ? h('span', {
                    style: {
                      fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em',
                      color: k.color, padding: '2px 8px', borderRadius: 999,
                      border: '1px solid ' + k.border, background: pal.panel
                    }
                  }, k.label) : h('span', { style: { fontSize: 11, fontWeight: 700, color: pal.muted } }, k.label)
                ),
                open ? h('div', { style: { padding: '10px 14px 14px', borderTop: '1px solid ' + pal.borderSoft } },
                  h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 } },
                    h('p', { style: { margin: 0, fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em', color: pal.accent } },
                      __alloT('stem.paperTrail.asking', 'What they are actually asking')),
                    h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                      renderSpeakBtn(f.label + '. ' + f.asking + ' Sam wrote: ' + f.answer, t('stem.papertrail.read_field_aria', 'Read field explanation aloud') + ': ' + f.label),
                      h('button', {
                        type: 'button',
                        onClick: function() { setPT({ docMode: 'practice', activeFieldId: f.id }); },
                        className: 'allo-pt-surface',
                        style: {
                          fontSize: 11.5, fontWeight: 800, padding: '5px 9px', borderRadius: 8, cursor: 'pointer', minHeight: 30,
                          background: pal.accentBg, color: pal.accent, border: '1px solid ' + pal.border
                        }
                      }, '🔍 ' + t('stem.papertrail.try_flag_btn', 'Practice flagging'))
                    )
                  ),
                  h('p', { style: { margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.55, color: pal.text } }, f.asking),
                  h('div', {
                    className: 'allo-pt-surface',
                    style: {
                      borderRadius: 10, padding: '9px 12px', fontSize: 12.5,
                      background: pal.card, border: '1px dashed ' + pal.border, color: pal.textStrong
                    }
                  },
                    h('strong', { style: { color: pal.accent } }, __alloT('stem.paperTrail.sam_wrote', 'Sam wrote: ')),
                    f.answer
                  )
                ) : null
              );
            })
          ),

          // Document Blank-Line & Red-Flag Pre-Submit Audit Check
          docAuditPrompt ? h('section', {
            className: 'allo-pt-surface',
            style: {
              marginTop: 16, borderRadius: 14, padding: 15,
              background: pal.card, border: '2px solid ' + (docAuditRec.isCorrect ? pal.safeBorder : pal.border),
              boxShadow: pal.shadow
            }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 } },
              h('h4', { style: { margin: 0, fontSize: 14.5, fontWeight: 900, color: pal.textStrong } }, '✍️ ' + docAuditPrompt.title),
              renderSpeakBtn(docAuditPrompt.title + '. ' + docAuditPrompt.prompt, t('stem.papertrail.read_audit_aria', 'Read document audit check aloud'))
            ),
            h('p', { style: { margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.5, color: pal.text } }, docAuditPrompt.prompt),
            h('div', {
              role: 'group',
              'aria-label': t('stem.papertrail.audit_choices_aria', 'Choose the safest pre-submit document check'),
              style: { display: 'flex', flexDirection: 'column', gap: 7 }
            },
              docAuditPrompt.choices.map(function(ch, ci) {
                var picked = docAuditRec.chosenId === ch.id;
                var passed = docAuditRec.isCorrect === true && ch.id === docAuditPrompt.bestId;
                return h('button', {
                  key: ch.id,
                  type: 'button',
                  disabled: docAuditRec.isCorrect === true,
                  onClick: function() { handleDocAuditChoice(docAuditPrompt.id, ch.id); },
                  className: 'allo-pt-surface',
                  style: {
                    textAlign: 'left', fontSize: 13, fontWeight: 600, padding: '10px 12px', borderRadius: 10, lineHeight: 1.45, minHeight: 40,
                    cursor: docAuditRec.isCorrect === true ? 'default' : 'pointer',
                    background: passed ? pal.safeBg : (picked && !docAuditRec.isCorrect ? pal.dangerBg : pal.panel),
                    color: pal.textStrong,
                    border: '2px solid ' + (passed ? pal.safeBorder : (picked && !docAuditRec.isCorrect ? pal.dangerBorder : pal.borderSoft))
                  }
                }, (passed ? '✓ ' : (picked && !docAuditRec.isCorrect ? '✗ ' : (String.fromCharCode(65 + ci) + '. '))) + ch.text);
              })
            ),
            docAuditRec.feedback ? h('div', {
              'aria-live': 'polite',
              className: 'allo-pt-surface',
              style: {
                marginTop: 10, padding: '10px 12px', borderRadius: 10, fontSize: 13, lineHeight: 1.5,
                background: docAuditRec.isCorrect ? pal.safeBg : pal.dangerBg,
                border: '1px solid ' + (docAuditRec.isCorrect ? pal.safeBorder : pal.dangerBorder),
                color: pal.textStrong
              }
            },
              h('strong', { style: { display: 'block', marginBottom: 3, color: docAuditRec.isCorrect ? pal.safeText : pal.dangerText } },
                docAuditRec.isCorrect
                  ? ('✓ ' + t('stem.papertrail.audit_passed_head', 'Pre-Submit Audit Passed'))
                  : ('⚠ ' + t('stem.papertrail.audit_missed_head', 'Red Flag Missed — Try Again'))),
              docAuditRec.feedback
            ) : null
          ) : null,

          // Contextual Financial Literacy Lab launch card on non-default document view
          h('div', {
            className: 'allo-pt-surface',
            style: {
              marginTop: 14, borderRadius: 12, padding: '11px 14px',
              background: pal.panelAlt, border: '1px solid ' + pal.border,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap'
            }
          },
            h('div', { style: { minWidth: 0, flex: '1 1 220px' } },
              h('div', { style: { fontSize: 12.5, fontWeight: 900, color: pal.textStrong } },
                '📊 ' + t('stem.papertrail.doc_fin_callout_head', 'Go Deeper: Paycheck Tax, Emergency Shock & Debt Lab')),
              h('div', { style: { fontSize: 12, color: pal.muted, lineHeight: 1.4 } },
                t('stem.papertrail.doc_fin_callout_sub', 'Simulate Avalanche vs Snowball debt payoff, see how progressive tax brackets really work on your W-4 paycheck, and stress-test sudden bills.'))
            ),
            h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
              h('button', {
                type: 'button',
                onClick: function() { setPT({ view: 'finance', finTab: 'debt', copiedIdx: -1 }); },
                className: 'allo-pt-btn-primary',
                style: { fontSize: 12, fontWeight: 800, padding: '7px 11px', borderRadius: 9, cursor: 'pointer', minHeight: 34, background: pal.btnBg, color: pal.btnText, border: 'none' }
              }, t('stem.papertrail.open_debt_lab_btn', 'Debt Payoff Lab →')),
              h('button', {
                type: 'button',
                onClick: function() { setPT({ view: 'finance', finTab: 'tax', copiedIdx: -1 }); },
                className: 'allo-pt-surface',
                style: { fontSize: 12, fontWeight: 800, padding: '7px 11px', borderRadius: 9, cursor: 'pointer', minHeight: 34, background: pal.panel, color: pal.textStrong, border: '1px solid ' + pal.border }
              }, t('stem.papertrail.open_tax_lab_btn', 'Tax & Shock Lab →'))
            )
          ),

          h('p', { style: { fontSize: 12, marginTop: 12, marginBottom: 0, color: pal.muted } },
            __alloT('stem.paperTrail.doc_foot', 'Real versions of these documents differ by employer, landlord, and state. The questions they ask are remarkably consistent.'))
          )
        );
      }

      // ─────────── SCENARIOS (9 cases, seeded shuffle, per-option whyNot, retry missed loop) ───────────
      if (view === 'scenarios') {
        var idx = st.scenCurrent;
        var sc = SCENARIOS[idx];
        var rawDone = sc ? _getOwn(scenDone, sc.id, null) : null;
        var done = (rawDone && typeof rawDone === 'object' && !Array.isArray(rawDone)) ? rawDone : null;
        var rawRetryVal = sc ? _getOwn(scenRetry, sc.id, 0) : 0;
        var retryCount = (typeof rawRetryVal === 'number' && isFinite(rawRetryVal)) ? Math.max(0, Math.floor(rawRetryVal)) : 0;
        var shuffledOptions = sc ? PAPERTRAIL_ENGINE.shuffleScenarioChoices(sc.options, sc.id + ':r' + retryCount) : [];
        var pickedOpt = (done && sc) ? sc.options.find(function(o) { return o.id === done.pick; }) : null;

        function pick(optId) {
          if (!sc || done) return;
          var opt = sc.options.find(function(o) { return o.id === optId; });
          if (!opt) return;
          var isProtective = Boolean(opt.ok);
          var willAward = isProtective && !_getOwn(st._xpScen, sc.id, false) && !hasCreditedXp('scen', sc.id);
          if (willAward) markCreditedXp('scen', sc.id);
          setPT(function(prior) {
            var priorScen = safeMap(prior.scenDone);
            var nx = _cloneNullMap(priorScen);
            nx[sc.id] = { pick: optId, ok: isProtective, attempts: retryCount + 1 };
            var patch = { scenDone: nx };
            if (willAward) {
              var nxXp = _cloneNullMap(safeMap(prior._xpScen));
              nxXp[sc.id] = true;
              patch._xpScen = nxXp;
            }
            return patch;
          });
          if (willAward) awardXP(6, 'Pressure scenario: ' + sc.id);
          announceToSR(isProtective
            ? __alloT('stem.paperTrail.good_sr', 'That is the protective choice. Explanation below.')
            : __alloT('stem.paperTrail.risky_sr', 'That one carries risk. Explanation below.'));
        }

        function retryScenario(targetId, targetIdx) {
          if (!_isSafeKey(targetId)) return;
          setPT(function(prior) {
            var nextDone = _cloneNullMap(safeMap(prior.scenDone));
            delete nextDone[targetId];
            var nextRetry = _cloneNullMap(safeMap(prior.scenRetry));
            var curVal = _getOwn(nextRetry, targetId, 0);
            var cur = typeof curVal === 'number' && isFinite(curVal) ? curVal : 0;
            nextRetry[targetId] = cur + 1;
            var patch = { scenDone: nextDone, scenRetry: nextRetry };
            if (typeof targetIdx === 'number') patch.scenCurrent = targetIdx;
            return patch;
          });
          announceToSR(t('stem.papertrail.scen_retry_sr', 'Scenario reset with shuffled choices. Try picking the protective move.'));
        }

        function jumpToNextMissed() {
          for (var mi = 0; mi < SCENARIOS.length; mi++) {
            var mRec = _getOwn(scenDone, SCENARIOS[mi].id, null);
            if (mRec && typeof mRec === 'object' && !mRec.ok) {
              retryScenario(SCENARIOS[mi].id, mi);
              return;
            }
          }
        }

        return h('div', { className: 'allo-pt-shell animate-in fade-in duration-200', style: shellStyle },
          renderWorkbenchHeader('scenarios', backBtn('home', __alloT('stem.paperTrail.back_home', 'PaperTrail'))),
          h('div', { id: 'allo-pt-panel', role: 'tabpanel', 'aria-labelledby': 'allo-pt-tab-scenarios' },

          // Visual Protocol Diagram
          h('div', { style: { marginBottom: 14 } }, renderPressureProtocolSvg()),

          // Mastery Summary & Retry Missed Banner
          scenMissedCount > 0 ? h('div', {
            className: 'allo-pt-surface',
            style: {
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
              padding: '9px 12px', borderRadius: 12, marginBottom: 12,
              background: pal.watchBg, border: '1px solid ' + pal.watchBorder, color: pal.textStrong
            }
          },
            h('span', { style: { fontSize: 12.5, fontWeight: 800 } },
              '🔁 ' + t('stem.papertrail.missed_summary', 'You caught traps on') + ' ' + scenGoodCount + '/' + SCENARIOS.length + ' · ' + scenMissedCount + ' ' + t('stem.papertrail.missed_ready', 'ready to retry for mastery')),
            h('button', {
              type: 'button',
              onClick: jumpToNextMissed,
              className: 'allo-pt-btn-primary',
              style: {
                fontSize: 12, fontWeight: 900, padding: '6px 12px', borderRadius: 9, cursor: 'pointer', minHeight: 32,
                background: pal.btnBg, color: pal.btnText, border: 'none'
              }
            }, '↻ ' + t('stem.papertrail.retry_missed_btn', 'Retry missed scenario'))
          ) : null,

          // Clickable Scenario Step Pills
          h('div', {
            style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 },
            role: 'group', 'aria-label': __alloT('stem.paperTrail.scenario_picker', 'Choose scenario')
          },
            SCENARIOS.map(function(item, i) {
              var rawSRec = _getOwn(scenDone, item.id, null);
              var sRec = (rawSRec && typeof rawSRec === 'object' && !Array.isArray(rawSRec)) ? rawSRec : null;
              var active = i === idx;
              var mark = sRec ? (sRec.ok ? '✓ ' : '! ') : ((i + 1) + '. ');
              return h('button', {
                key: item.id, type: 'button', 'aria-pressed': active,
                onClick: function() { setPT({ scenCurrent: i }); },
                className: active ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                style: {
                  fontSize: 12, fontWeight: active ? 900 : 700, padding: '6px 10px', borderRadius: 10, cursor: 'pointer', minHeight: 34,
                  background: active ? pal.btnBg : (sRec ? (sRec.ok ? pal.safeBg : pal.dangerBg) : pal.panel),
                  color: active ? pal.btnText : (sRec ? (sRec.ok ? pal.safeText : pal.dangerText) : pal.text),
                  border: '1px solid ' + (active ? pal.btnBg : (sRec ? (sRec.ok ? pal.safeBorder : pal.dangerBorder) : pal.borderSoft))
                }
              }, mark + (SCENARIO_TAGS[i] || ('Case ' + (i + 1))));
            })
          ),

          sc ? h('section', {
            className: 'allo-pt-surface',
            style: { background: pal.panel, border: '1px solid ' + pal.border, borderRadius: 14, padding: 16, boxShadow: pal.shadow }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 10 } },
              h('span', { style: { fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em', color: pal.accent } },
                '🛡️ ' + __alloT('stem.paperTrail.pressure', 'Pressure scenarios') + ' · ' + (SCENARIO_TAGS[idx] || '')),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                renderSpeakBtn(sc.text + ' ' + shuffledOptions.map(function(o, oi) { return 'Option ' + String.fromCharCode(65 + oi) + ': ' + o.text; }).join(' '), t('stem.papertrail.read_scenario_aria', 'Read scenario and choices aloud')),
                h('span', { style: { fontSize: 12, fontWeight: 800, color: pal.muted } }, (idx + 1) + ' / ' + SCENARIOS.length)
              )
            ),
            h('div', {
              className: 'allo-pt-surface',
              style: { borderRadius: 12, padding: 14, marginBottom: 14, fontSize: 15, fontWeight: 700, lineHeight: 1.5, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft, color: pal.textStrong }
            }, sc.text),
            h('div', { role: 'group', 'aria-label': __alloT('stem.paperTrail.choose', 'Choose a response'), style: { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 } },
              shuffledOptions.map(function(o, oi) {
                var picked = done && done.pick === o.id;
                var showRight = done && done.ok && o.ok;
                var stObj = done
                  ? (showRight
                    ? { background: pal.safeBg, borderColor: pal.safeBorder, color: pal.textStrong }
                    : (picked ? { background: pal.dangerBg, borderColor: pal.dangerBorder, color: pal.textStrong } : { background: pal.panel, borderColor: pal.borderSoft, color: pal.muted }))
                  : { background: pal.panel, borderColor: pal.border, color: pal.textStrong };
                return h('button', {
                  key: o.id, type: 'button', disabled: !!done,
                  onClick: function() { pick(o.id); },
                  className: 'allo-pt-surface',
                  style: Object.assign({
                    textAlign: 'left', borderRadius: 12, padding: '11px 14px', fontSize: 13.5, fontWeight: 600, minHeight: 44,
                    borderWidth: 2, borderStyle: 'solid', cursor: done ? 'default' : 'pointer', lineHeight: 1.45
                  }, stObj)
                }, (showRight ? '✓ ' : (done && picked && !done.ok ? '✗ ' : (String.fromCharCode(65 + oi) + '. '))) + o.text);
              })
            ),
            done ? h('div', { 'aria-live': 'polite' },
              h('div', {
                className: 'allo-pt-surface',
                style: {
                  borderRadius: 12, padding: 13, fontSize: 13, lineHeight: 1.55, marginBottom: 12,
                  background: done.ok ? pal.safeBg : pal.card,
                  border: '1px solid ' + (done.ok ? pal.safeBorder : pal.dangerBorder),
                  color: pal.textStrong
                }
              },
                h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 } },
                  h('strong', { style: { color: done.ok ? pal.safeText : pal.dangerText } },
                    done.ok ? __alloT('stem.paperTrail.protective_head', '✓ Protective Move') : __alloT('stem.paperTrail.risky_head', '⚠ Watch Out for the Pressure Trap')),
                  renderSpeakBtn((!done.ok && pickedOpt && pickedOpt.whyNot ? pickedOpt.whyNot + ' ' : '') + sc.why, t('stem.papertrail.read_feedback_aria', 'Read scenario explanation aloud'))
                ),
                !done.ok && pickedOpt && pickedOpt.whyNot ? h('p', {
                  style: { margin: '0 0 8px', padding: '8px 10px', borderRadius: 8, background: pal.dangerBg, border: '1px solid ' + pal.dangerBorder, color: pal.textStrong, fontWeight: 600 }
                }, h('strong', { style: { color: pal.dangerText, marginRight: 5 } }, t('stem.papertrail.why_option_risky', 'Why that choice backfires:')), pickedOpt.whyNot) : null,
                h('p', { style: { margin: 0 } }, sc.why)
              ),
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' } },
                h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
                  idx > 0 ? h('button', {
                    type: 'button', onClick: function() { setPT({ scenCurrent: idx - 1 }); },
                    className: 'allo-pt-surface',
                    style: { borderRadius: 10, padding: '8px 14px', fontSize: 12, fontWeight: 800, minHeight: 36, background: pal.panelAlt, color: pal.textStrong, border: '1px solid ' + pal.border, cursor: 'pointer' }
                  }, '← ' + __alloT('stem.paperTrail.prev', 'Previous')) : null,
                  !done.ok ? h('button', {
                    type: 'button', onClick: function() { retryScenario(sc.id, idx); },
                    className: 'allo-pt-btn-primary',
                    style: { borderRadius: 10, padding: '8px 14px', fontSize: 12, fontWeight: 900, minHeight: 36, background: pal.btnBg, color: pal.btnText, border: 'none', cursor: 'pointer' }
                  }, '↻ ' + t('stem.papertrail.try_again_shuffled', 'Try again (shuffled choices)')) : null
                ),
                idx < SCENARIOS.length - 1
                  ? h('button', {
                    type: 'button', onClick: function() { setPT({ scenCurrent: idx + 1 }); },
                    className: done.ok ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                    style: {
                      borderRadius: 10, padding: '9px 16px', fontSize: 12, fontWeight: 900, minHeight: 36, cursor: 'pointer',
                      background: done.ok ? pal.btnBg : pal.panelAlt,
                      color: done.ok ? pal.btnText : pal.textStrong,
                      border: done.ok ? 'none' : ('1px solid ' + pal.border)
                    }
                  }, __alloT('stem.paperTrail.next', 'Next scenario →'))
                  : h('p', { style: { margin: 0, fontSize: 12, fontWeight: 800, color: pal.accent } },
                    scenGoodCount === SCENARIOS.length
                      ? __alloT('stem.paperTrail.scen_done', 'All scenarios done. The pattern: the pressure to decide now is itself the warning sign, and asking for time is always allowed.')
                      : (t('stem.papertrail.scen_end_retry', 'Last scenario reached. Retry any missed case above to lock in all') + ' ' + SCENARIOS.length + ' ' + t('stem.papertrail.shields_word', 'shields.')))
              )
            ) : null
          ) : null
          )
        );
      }

      // ─────────── WORK RIGHTS & DISCLOSURE + ADA 3-SENTENCE BUILDER ───────────
      if (view === 'work') {
        var wIdx = st.workCurrent;
        var ws = WORK_SCENARIOS[wIdx];
        var rawWsPicked = ws ? _getOwn(workDone, ws.id, null) : null;
        var wsPicked = (rawWsPicked && typeof rawWsPicked === 'object' && !Array.isArray(rawWsPicked)) ? rawWsPicked : null;
        var adaEval = PAPERTRAIL_ENGINE.evaluateAccommodationRequest(adaDraft.task, adaDraft.barrier, adaDraft.adjustment);
        var adaSafety = PAPERTRAIL_ENGINE.screenSafetyText([adaDraft.task, adaDraft.barrier, adaDraft.adjustment].filter(Boolean).join(' '), { safeRehearseCheck: hostSafeRehearse });
        var adaPreviewText = adaDraft.previewMode === 'email' ? adaEval.emailTemplate : adaEval.composedScript;

        function updateAdaField(fieldName, val) {
          if (fieldName !== 'task' && fieldName !== 'barrier' && fieldName !== 'adjustment' && fieldName !== 'previewMode') return;
          var cleanVal = String(val == null ? '' : val);
          if (fieldName !== 'previewMode') {
            var nextJoined = [
              fieldName === 'task' ? cleanVal : adaDraft.task,
              fieldName === 'barrier' ? cleanVal : adaDraft.barrier,
              fieldName === 'adjustment' ? cleanVal : adaDraft.adjustment
            ].filter(Boolean).join(' ');
            notifySafetyOnce(nextJoined, 'ada_builder');
          }
          setPT(function(prior) {
            var cur = safeObj(prior.adaDraft);
            var nextAda = Object.assign({ task: '', barrier: '', adjustment: '', previewMode: 'spoken', verified: false }, cur);
            nextAda[fieldName] = cleanVal;
            return { adaDraft: nextAda };
          });
        }

        function applyAdaTemplate(tpl) {
          setPT(function(prior) {
            var cur = safeObj(prior.adaDraft);
            return {
              adaDraft: {
                task: tpl.task,
                barrier: tpl.barrier,
                adjustment: tpl.adjustment,
                previewMode: cur.previewMode === 'email' ? 'email' : 'spoken',
                verified: !!cur.verified
              }
            };
          });
          announceToSR(t('stem.papertrail.ada_template_sr', 'Loaded Sam Rivera practice template. Customize any sentence below.'));
        }

        function verifyAdaDraft() {
          if (!adaEval.readyToSend) {
            announceToSR(adaEval.feedback);
            return;
          }
          var willAward = !st._xpAda && !hasCreditedXp('ada');
          if (willAward) markCreditedXp('ada');
          setPT(function(prior) {
            var cur = safeObj(prior.adaDraft);
            var nextAda = Object.assign({ task: '', barrier: '', adjustment: '', previewMode: 'spoken' }, cur, { verified: true });
            var patch = { adaDraft: nextAda };
            if (willAward) patch._xpAda = true;
            return patch;
          });
          if (willAward) awardXP(10, 'Validated ADA 3-sentence request');
          announceToSR(t('stem.papertrail.ada_verified_sr', 'ADA three-sentence request verified and saved for practice.'));
        }

        function copyAdaDraft() {
          if (!adaPreviewText || adaEval.pii.hasPII) {
            announceToSR(t('stem.papertrail.ada_copy_blocked_sr', 'Complete all parts and remove real personal details before copying.'));
            return;
          }
          copyTextValue(adaPreviewText, function() {
            if (!aliveRef.current) return;
            setAdaCopied(true);
            announceToSR(t('stem.papertrail.ada_copied_sr', 'Accommodation draft copied to clipboard.'));
            if (adaCopyTimerRef.current) clearTimeout(adaCopyTimerRef.current);
            adaCopyTimerRef.current = setTimeout(function() {
              adaCopyTimerRef.current = null;
              if (aliveRef.current) setAdaCopied(false);
            }, 2500);
          }, function() {
            if (aliveRef.current) announceToSR(__alloT('stem.paperTrail.copy_failed_sr', 'Could not copy automatically. Select the phrase text to copy.'));
          });
        }

        return h('div', { className: 'allo-pt-shell animate-in fade-in duration-200', style: shellStyle },
          renderWorkbenchHeader('work', backBtn('home', __alloT('stem.paperTrail.back_home', 'PaperTrail'))),
          h('div', { id: 'allo-pt-panel', role: 'tabpanel', 'aria-labelledby': 'allo-pt-tab-work' },

          // Visual Stage: IDEA -> ADA Transition Cliff SVG
          h('div', { style: { marginBottom: 14 } }, renderTransitionCliffSvg()),

          h('p', { style: { fontSize: 13.5, lineHeight: 1.5, margin: '0 0 12px', color: pal.muted } },
            __alloT('stem.paperTrail.work_intro', 'School protections do not follow you to work. What replaces them is request-driven, which means knowing what to ask for is the whole skill.')),

          // Knowledge Cards (with Read Aloud buttons)
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 } },
            WORK_CARDS.map(function(c) {
              var open = !!_getOwn(workOpen, c.id, false);
              return h('div', {
                key: c.id, className: 'allo-pt-surface',
                style: { borderRadius: 12, overflow: 'hidden', background: pal.panel, border: '1px solid ' + (open ? pal.border : pal.borderSoft) }
              },
                h('button', {
                  type: 'button',
                  onClick: function() { var nx = _cloneNullMap(workOpen); nx[c.id] = !open; setPT({ workOpen: nx }); },
                  'aria-expanded': open,
                  style: {
                    width: '100%', textAlign: 'left', padding: '11px 14px', minHeight: 44,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap',
                    color: pal.textStrong, background: open ? pal.panelAlt : 'transparent', border: 'none', cursor: 'pointer'
                  }
                },
                  h('span', { style: { fontWeight: 800, fontSize: 14 } }, (open ? '▾ ' : '▸ ') + c.title),
                  c.cite ? h('span', {
                    style: { fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em', color: pal.accent, padding: '2px 8px', borderRadius: 999, background: pal.accentBg, border: '1px solid ' + pal.border }
                  }, c.cite) : null
                ),
                open ? h('div', { style: { padding: '10px 14px 14px', borderTop: '1px solid ' + pal.borderSoft } },
                  h('div', { style: { display: 'flex', justifyContent: 'flex-end', marginBottom: 6 } },
                    renderSpeakBtn(c.title + '. ' + c.body, t('stem.papertrail.read_card_aria', 'Read work rights card aloud') + ': ' + c.title)
                  ),
                  h('p', { style: { margin: 0, fontSize: 13.5, lineHeight: 1.6, color: pal.text } }, c.body),
                  c.cite ? h('p', { style: { fontSize: 12, marginTop: 8, marginBottom: 0, color: pal.muted, fontStyle: 'italic' } },
                    __alloT('stem.paperTrail.read_law', 'Read the actual text of ') + c.cite + __alloT('stem.paperTrail.read_law2', ' in the Education Law Navigator — nothing there is paraphrased.')) : null
                ) : null
              );
            })
          ),

          // Interactive ADA 3-Sentence Request Builder (Task -> Barrier -> Adjustment)
          h('section', {
            className: 'allo-pt-surface',
            'aria-label': t('stem.papertrail.ada_builder_aria', 'Interactive ADA three-sentence accommodation request builder'),
            style: { borderRadius: 16, padding: 16, marginBottom: 18, background: pal.panel, border: '2px solid ' + pal.accent, boxShadow: pal.shadow }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 } },
              h('h3', { style: { margin: 0, fontSize: 15.5, fontWeight: 900, color: pal.textStrong } },
                '✍️ ' + t('stem.papertrail.ada_builder_title', 'ADA 3-Sentence Request Builder (Task → Barrier → Adjustment)')),
              h('span', {
                style: {
                  fontSize: 11, fontWeight: 900, padding: '3px 9px', borderRadius: 999,
                  background: adaEval.readyToSend ? pal.safeBg : pal.accentBg,
                  color: adaEval.readyToSend ? pal.safeText : pal.accent,
                  border: '1px solid ' + (adaEval.readyToSend ? pal.safeBorder : pal.border)
                }
              }, adaEval.score + '/3 ' + t('stem.papertrail.parts_ready', 'parts ready'))
            ),
            h('p', { style: { fontSize: 12.5, lineHeight: 1.5, margin: '0 0 10px', color: pal.muted } },
              t('stem.papertrail.ada_builder_sub', 'Practice writing a clear workplace accommodation request using Sam Rivera\'s fictional identity. You do not need a medical diagnosis or legal jargon to ask (29 CFR 1630.9). Never type real SSNs, phone numbers, emails, or bank info.')),

            // Sam Rivera Starter Template Chips
            h('div', {
              role: 'group',
              'aria-label': t('stem.papertrail.ada_templates_aria', 'Sam Rivera starter templates'),
              style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 12 }
            },
              h('span', { style: { fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em', color: pal.accent } },
                t('stem.papertrail.sam_starters', 'Sam Rivera starters:')),
              ADA_TEMPLATES.map(function(tpl) {
                return h('button', {
                  key: tpl.id, type: 'button',
                  onClick: function() { applyAdaTemplate(tpl); },
                  className: 'allo-pt-surface',
                  style: {
                    fontSize: 11.5, fontWeight: 700, padding: '5px 10px', borderRadius: 999, cursor: 'pointer', minHeight: 30,
                    background: pal.panelAlt, color: pal.textStrong, border: '1px solid ' + pal.border
                  }
                }, tpl.label);
              }),
              h('button', {
                type: 'button',
                onClick: function() { setPT({ adaDraft: { task: '', barrier: '', adjustment: '', previewMode: adaDraft.previewMode, verified: false } }); },
                className: 'allo-pt-surface',
                style: {
                  fontSize: 11.5, fontWeight: 700, padding: '5px 9px', borderRadius: 999, cursor: 'pointer', minHeight: 30,
                  background: pal.panel, color: pal.muted, border: '1px solid ' + pal.borderSoft
                }
              }, t('stem.papertrail.clear_draft', 'Clear'))
            ),

            // Guided 3-part inputs
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 } },
              h('div', null,
                h('label', { htmlFor: 'allo-pt-ada-task', style: { display: 'block', fontSize: 12.5, fontWeight: 800, color: pal.textStrong, marginBottom: 4 } },
                  '1. ' + t('stem.papertrail.ada_label_task', 'Task — What job duty or strength are you talking about?')),
                h('textarea', {
                  id: 'allo-pt-ada-task',
                  className: 'allo-pt-textarea',
                  value: adaDraft.task,
                  onChange: function(e) { updateAdaField('task', e && e.target ? e.target.value : ''); },
                  placeholder: t('stem.papertrail.ada_ph_task', 'Example: I do accurate work stocking shelves and organizing displays on shift.'),
                  style: { background: pal.panelAlt, border: '1px solid ' + (adaEval.checks.task.passed ? pal.safeBorder : pal.border), color: pal.textStrong }
                })
              ),
              h('div', null,
                h('label', { htmlFor: 'allo-pt-ada-barrier', style: { display: 'block', fontSize: 12.5, fontWeight: 800, color: pal.textStrong, marginBottom: 4 } },
                  '2. ' + t('stem.papertrail.ada_label_barrier', 'Barrier — What work condition gets in the way (no diagnosis needed)?')),
                h('textarea', {
                  id: 'allo-pt-ada-barrier',
                  className: 'allo-pt-textarea',
                  value: adaDraft.barrier,
                  onChange: function(e) { updateAdaField('barrier', e && e.target ? e.target.value : ''); },
                  placeholder: t('stem.papertrail.ada_ph_barrier', 'Example: Spoken multi-step instructions given all at once are hard for me to hold onto.'),
                  style: { background: pal.panelAlt, border: '1px solid ' + (adaEval.checks.barrier.passed ? pal.safeBorder : pal.border), color: pal.textStrong }
                })
              ),
              h('div', null,
                h('label', { htmlFor: 'allo-pt-ada-adjustment', style: { display: 'block', fontSize: 12.5, fontWeight: 800, color: pal.textStrong, marginBottom: 4 } },
                  '3. ' + t('stem.papertrail.ada_label_adjustment', 'Adjustment — What practical change would help you do the job?')),
                h('textarea', {
                  id: 'allo-pt-ada-adjustment',
                  className: 'allo-pt-textarea',
                  value: adaDraft.adjustment,
                  onChange: function(e) { updateAdaField('adjustment', e && e.target ? e.target.value : ''); },
                  placeholder: t('stem.papertrail.ada_ph_adjustment', 'Example: Could I get my task list in writing or take a photo of the shift board?'),
                  style: { background: pal.panelAlt, border: '1px solid ' + (adaEval.checks.adjustment.passed ? pal.safeBorder : pal.border), color: pal.textStrong }
                })
              )
            ),

            // Crisis Support Alert Banner (4-layer local safety screening)
            renderCrisisBanner(adaSafety),

            // Strict PII Alert Banner (whenever real-looking SSN/phone/email/bank detected)
            adaEval.pii.hasPII ? h('div', {
              role: 'alert',
              className: 'allo-pt-surface',
              style: {
                borderRadius: 11, padding: '10px 12px', marginBottom: 12,
                background: pal.dangerBg, border: '2px solid ' + pal.dangerBorder, color: pal.textStrong
              }
            },
              h('strong', { style: { display: 'block', color: pal.dangerText, fontSize: 13, marginBottom: 4 } },
                '🛑 ' + t('stem.papertrail.pii_alert_head', 'Personal Data Safety Alert — Keep Practice Fictional')),
              h('ul', { style: { margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.45 } },
                adaEval.pii.flags.map(function(flg, fi) {
                  return h('li', { key: flg.flagType + '_' + fi }, h('strong', null, flg.label + ': '), flg.advice);
                })
              )
            ) : null,

            // Live 5-Part Deterministic Rubric Checklist
            h('div', {
              'aria-live': 'polite',
              className: 'allo-pt-surface',
              style: { borderRadius: 12, padding: 12, marginBottom: 12, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft }
            },
              h('div', { style: { fontSize: 11.5, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em', color: pal.accent, marginBottom: 6 } },
                t('stem.papertrail.ada_checklist_head', 'Live 3-Sentence Request Checklist')),
              h('ul', { style: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5 } },
                [
                  { id: 'task', label: t('stem.papertrail.chk_task', 'Task'), rec: adaEval.checks.task, warnOnly: false },
                  { id: 'barrier', label: t('stem.papertrail.chk_barrier', 'Barrier'), rec: adaEval.checks.barrier, warnOnly: false },
                  { id: 'adjustment', label: t('stem.papertrail.chk_adjustment', 'Adjustment'), rec: adaEval.checks.adjustment, warnOnly: false },
                  { id: 'privacy', label: t('stem.papertrail.chk_privacy', 'Privacy (No diagnosis required)'), rec: adaEval.checks.privacyNoDiagnosis, warnOnly: true },
                  { id: 'pii', label: t('stem.papertrail.chk_pii', 'PII Safety Guard'), rec: adaEval.checks.piiSafe, warnOnly: false }
                ].map(function(row) {
                  var icon = row.rec.passed ? '✓' : (row.warnOnly ? 'ℹ' : '○');
                  var col = row.rec.passed ? pal.safeText : (row.id === 'pii' ? pal.dangerText : (row.warnOnly ? pal.watchText : pal.muted));
                  return h('li', { key: row.id, style: { display: 'flex', alignItems: 'flex-start', gap: 7, lineHeight: 1.4 } },
                    h('span', { style: { fontWeight: 900, color: col, flexShrink: 0 } }, icon),
                    h('span', { style: { color: pal.text } }, h('strong', { style: { color: pal.textStrong } }, row.label + ': '), row.rec.tip)
                  );
                })
              )
            ),

            // Live Composed Preview (Spoken Script vs Follow-Up Email) + Read Aloud / Copy / Verify XP
            h('div', {
              className: 'allo-pt-surface',
              style: { borderRadius: 12, padding: 12, background: pal.card, border: '1px dashed ' + pal.border }
            },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 } },
                h('div', {
                  role: 'group',
                  'aria-label': t('stem.papertrail.ada_format_aria', 'Preview format'),
                  style: { display: 'flex', gap: 6 }
                },
                  h('button', {
                    type: 'button', 'aria-pressed': adaDraft.previewMode !== 'email',
                    onClick: function() { updateAdaField('previewMode', 'spoken'); },
                    className: adaDraft.previewMode !== 'email' ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                    style: { fontSize: 11.5, fontWeight: 800, padding: '5px 10px', borderRadius: 8, cursor: 'pointer', minHeight: 30, background: adaDraft.previewMode !== 'email' ? pal.btnBg : pal.panel, color: adaDraft.previewMode !== 'email' ? pal.btnText : pal.textStrong, border: '1px solid ' + pal.border }
                  }, t('stem.papertrail.format_spoken', 'Spoken script')),
                  h('button', {
                    type: 'button', 'aria-pressed': adaDraft.previewMode === 'email',
                    onClick: function() { updateAdaField('previewMode', 'email'); },
                    className: adaDraft.previewMode === 'email' ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                    style: { fontSize: 11.5, fontWeight: 800, padding: '5px 10px', borderRadius: 8, cursor: 'pointer', minHeight: 30, background: adaDraft.previewMode === 'email' ? pal.btnBg : pal.panel, color: adaDraft.previewMode === 'email' ? pal.btnText : pal.textStrong, border: '1px solid ' + pal.border }
                  }, t('stem.papertrail.format_email', 'Follow-up email'))
                ),
                h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                  adaPreviewText ? renderSpeakBtn(adaPreviewText, t('stem.papertrail.read_ada_aria', 'Read accommodation request draft aloud')) : null,
                  h('button', {
                    type: 'button',
                    disabled: !adaPreviewText || adaEval.pii.hasPII,
                    onClick: copyAdaDraft,
                    className: 'allo-pt-surface',
                    style: {
                      fontSize: 11.5, fontWeight: 800, padding: '5px 10px', borderRadius: 8, minHeight: 30,
                      cursor: (!adaPreviewText || adaEval.pii.hasPII) ? 'not-allowed' : 'pointer',
                      opacity: (!adaPreviewText || adaEval.pii.hasPII) ? 0.55 : 1,
                      background: pal.panel, color: pal.textStrong, border: '1px solid ' + pal.border
                    }
                  }, adaCopied ? ('✓ ' + __alloT('stem.paperTrail.copied', 'Copied')) : ('📋 ' + t('stem.papertrail.copy_draft', 'Copy draft'))),
                  h('button', {
                    type: 'button',
                    disabled: !adaEval.readyToSend,
                    onClick: verifyAdaDraft,
                    className: adaEval.readyToSend ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                    style: {
                      fontSize: 11.5, fontWeight: 900, padding: '5px 11px', borderRadius: 8, minHeight: 30,
                      cursor: adaEval.readyToSend ? 'pointer' : 'not-allowed',
                      opacity: adaEval.readyToSend ? 1 : 0.6,
                      background: adaEval.readyToSend ? pal.btnBg : pal.panelAlt,
                      color: adaEval.readyToSend ? pal.btnText : pal.muted,
                      border: '1px solid ' + (adaEval.readyToSend ? pal.btnBg : pal.borderSoft)
                    }
                  }, (adaDraft.verified || st._xpAda) ? ('✓ ' + t('stem.papertrail.ada_saved_btn', 'Request Verified')) : ('✓ ' + t('stem.papertrail.ada_verify_btn', 'Verify Practice Request')))
                )
              ),
              h('div', {
                style: {
                  whiteSpace: 'pre-wrap', fontSize: 13.5, lineHeight: 1.55,
                  color: adaPreviewText ? pal.textStrong : pal.muted,
                  fontStyle: adaPreviewText ? 'normal' : 'italic'
                }
              }, adaPreviewText || t('stem.papertrail.ada_empty_preview', 'Pick a Sam Rivera starter above or type your three sentences to preview your spoken script and follow-up email.'))
            )
          ),

          // Disclosure Decisions Interactive Panel (unscored — scientific-integrity rule)
          h('section', {
            className: 'allo-pt-surface',
            style: { borderRadius: 16, padding: 16, background: pal.card, border: '2px solid ' + pal.border, boxShadow: pal.shadow }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 } },
              h('h3', { style: { margin: 0, fontSize: 15, fontWeight: 900, color: pal.textStrong } }, '⚖️ ' + __alloT('stem.paperTrail.disclosure_title', 'Disclosure decisions')),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                ws ? renderSpeakBtn(ws.text + (wsPicked ? (' ' + ws.why) : ''), t('stem.papertrail.read_disclosure_aria', 'Read disclosure situation aloud')) : null,
                h('span', { style: { fontSize: 12, fontWeight: 800, color: pal.muted } }, (wIdx + 1) + ' / ' + WORK_SCENARIOS.length)
              )
            ),
            h('p', { style: { fontSize: 12.5, lineHeight: 1.5, margin: '0 0 12px', color: pal.muted } },
              __alloT('stem.paperTrail.disclosure_sub', 'These are not scored. Every option below is a real choice someone might make, with a real consequence — pick the one you would actually make, then read what follows from it.')),
            // Case switcher pills
            h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }, role: 'group', 'aria-label': __alloT('stem.paperTrail.work_cases_aria', 'Select disclosure situation') },
              WORK_SCENARIOS.map(function(item, i) {
                var active = i === wIdx;
                var doneItem = !!_getOwn(workDone, item.id, null);
                return h('button', {
                  key: item.id, type: 'button', 'aria-pressed': active,
                  onClick: function() { setPT({ workCurrent: i }); },
                  className: active ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                  style: {
                    fontSize: 11.5, fontWeight: active ? 900 : 700, padding: '5px 10px', borderRadius: 999, cursor: 'pointer', minHeight: 32,
                    background: active ? pal.btnBg : (doneItem ? pal.safeBg : pal.panel),
                    color: active ? pal.btnText : (doneItem ? pal.safeText : pal.text),
                    border: '1px solid ' + (active ? pal.btnBg : (doneItem ? pal.safeBorder : pal.borderSoft))
                  }
                }, (doneItem ? '✓ ' : ((i + 1) + '. ')) + (WORK_TIMING_TAGS[i] || ('Case ' + (i + 1))));
              })
            ),
            ws ? h('div', {
              className: 'allo-pt-surface',
              style: { borderRadius: 12, padding: 13, marginBottom: 12, fontSize: 14, fontWeight: 700, lineHeight: 1.5, background: pal.panel, border: '1px solid ' + pal.border, color: pal.textStrong }
            }, ws.text) : null,
            ws ? h('div', { role: 'group', 'aria-label': __alloT('stem.paperTrail.choose', 'Choose a response'), style: { display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 } },
              ws.options.map(function(o) {
                var picked = wsPicked && wsPicked.pick === o.id;
                return h('button', {
                  key: o.id, type: 'button', disabled: !!wsPicked,
                  onClick: function() {
                    if (wsPicked) return;
                    var willAward = !_getOwn(st._xpWork, ws.id, false) && !hasCreditedXp('work', ws.id);
                    if (willAward) markCreditedXp('work', ws.id);
                    setPT(function(prior) {
                      var priorWork = safeMap(prior.workDone);
                      if (_getOwn(priorWork, ws.id, null)) return null;
                      var nx = _cloneNullMap(priorWork);
                      nx[ws.id] = { pick: o.id };
                      var patch = { workDone: nx };
                      if (willAward) {
                        var nxXpW = _cloneNullMap(safeMap(prior._xpWork));
                        nxXpW[ws.id] = true;
                        patch._xpWork = nxXpW;
                      }
                      return patch;
                    });
                    if (willAward) awardXP(4, 'Disclosure decision considered');
                    announceToSR(__alloT('stem.paperTrail.considered_sr', 'Choice recorded. What follows from it is shown below.'));
                  },
                  className: 'allo-pt-surface',
                  style: picked
                    ? { textAlign: 'left', borderRadius: 12, padding: '10px 14px', fontSize: 13.5, fontWeight: 700, minHeight: 42, background: pal.accentBg, border: '2px solid ' + pal.accent, color: pal.textStrong, cursor: 'default' }
                    : { textAlign: 'left', borderRadius: 12, padding: '10px 14px', fontSize: 13.5, fontWeight: 600, minHeight: 42, background: pal.panel, border: '2px solid ' + pal.borderSoft, color: wsPicked ? pal.muted : pal.textStrong, cursor: wsPicked ? 'default' : 'pointer' }
                }, (picked ? '● ' : '') + o.text);
              })
            ) : null,
            ws && wsPicked ? h('div', { 'aria-live': 'polite' },
              h('div', {
                className: 'allo-pt-surface',
                style: { borderRadius: 12, padding: 12, fontSize: 13, lineHeight: 1.55, marginBottom: 12, background: pal.panel, border: '1px solid ' + pal.border, color: pal.text }
              }, ws.why),
              wIdx < WORK_SCENARIOS.length - 1
                ? h('button', {
                  type: 'button', onClick: function() { setPT({ workCurrent: wIdx + 1 }); },
                  className: 'allo-pt-btn-primary',
                  style: { borderRadius: 10, padding: '9px 16px', fontSize: 12, fontWeight: 900, minHeight: 36, background: pal.btnBg, color: pal.btnText, border: 'none', cursor: 'pointer' }
                }, __alloT('stem.paperTrail.next_case', 'Next situation →'))
                : h('p', { style: { margin: 0, fontSize: 12.5, fontWeight: 800, color: pal.accent } },
                  __alloT('stem.paperTrail.work_done', 'All four considered. The through-line: nothing is automatic after school, and asking early is usually cheaper than recovering later.'))
            ) : null
          )
          )
        );
      }

      // ─────────── SCRIPTS (with Read Aloud on every card) ───────────
      if (view === 'scripts') {
        function markCopied(i) {
          if (!aliveRef.current) return;
          setPT({ copiedIdx: i });
          announceToSR(__alloT('stem.paperTrail.copied_sr', 'Phrase copied for practice.'));
          if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
          copyTimerRef.current = setTimeout(function() {
            copyTimerRef.current = null;
            if (aliveRef.current) setPT({ copiedIdx: -1 });
          }, 2500);
        }
        function copyPhrase(text, i) {
          copyTextValue(text, function() {
            markCopied(i);
          }, function() {
            if (aliveRef.current) announceToSR(__alloT('stem.paperTrail.copy_failed_sr', 'Could not copy automatically. Select the phrase text to copy.'));
          });
        }
        return h('div', { className: 'allo-pt-shell animate-in fade-in duration-200', style: shellStyle },
          renderWorkbenchHeader('scripts', backBtn('home', __alloT('stem.paperTrail.back_home', 'PaperTrail'))),
          h('div', { id: 'allo-pt-panel', role: 'tabpanel', 'aria-labelledby': 'allo-pt-tab-scripts' },
          h('p', { style: { fontSize: 13.5, lineHeight: 1.5, margin: '0 0 14px', color: pal.muted } },
            __alloT('stem.paperTrail.scripts_intro', 'Asking for time is a skill, not an admission that you cannot read. These six sentences work in almost every room. Say them plainly; you do not need to apologize.')),
          h('ul', { className: 'allo-pt-grid-2', style: { listStyle: 'none', padding: 0, margin: 0 } },
            HELP_SCRIPTS.map(function(s, i) {
              var meta = SCRIPT_META[i] || { cat: 'Boundary', tag: 'Phrase', when: '' };
              var practiced = !!_getOwn(rehearsed, String(i), false);
              return h('li', {
                key: i, className: 'allo-pt-surface',
                style: {
                  borderRadius: 14, padding: 14, background: pal.panel,
                  border: '1px solid ' + (practiced ? pal.safeBorder : pal.border),
                  display: 'flex', flexDirection: 'column', gap: 8, boxShadow: pal.shadow
                }
              },
                h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' } },
                  h('span', { style: { fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em', color: pal.accent } }, meta.cat + ' · ' + meta.tag),
                  practiced ? h('span', { style: { fontSize: 11, fontWeight: 800, color: pal.safeText } }, '✓ ' + __alloT('stem.paperTrail.rehearsed_tag', 'Rehearsed')) : null
                ),
                h('div', { style: { fontSize: 15, fontWeight: 800, lineHeight: 1.45, color: pal.textStrong } }, '“' + s + '”'),
                meta.when ? h('div', { style: { fontSize: 12, color: pal.muted } }, meta.when) : null,
                h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto', paddingTop: 6 } },
                  renderSpeakBtn(s, t('stem.papertrail.read_script_aria', 'Read script phrase aloud') + ' ' + (i + 1)),
                  h('button', {
                    type: 'button', 'aria-pressed': practiced,
                    onClick: function() {
                      var nx = _cloneNullMap(rehearsed);
                      nx[String(i)] = !practiced;
                      setPT({ rehearsed: nx });
                    },
                    className: practiced ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                    style: {
                      fontSize: 11.5, fontWeight: 800, padding: '6px 10px', borderRadius: 8, cursor: 'pointer', minHeight: 30,
                      background: practiced ? pal.btnBg : pal.panelAlt,
                      color: practiced ? pal.btnText : pal.textStrong,
                      border: '1px solid ' + (practiced ? pal.btnBg : pal.borderSoft)
                    }
                  }, practiced ? '✓ ' + __alloT('stem.paperTrail.practiced_btn', 'Practiced') : __alloT('stem.paperTrail.mark_practiced', 'Mark rehearsed')),
                  h('button', {
                    type: 'button', onClick: function() { copyPhrase(s, i); },
                    className: 'allo-pt-surface',
                    style: {
                      fontSize: 11.5, fontWeight: 700, padding: '6px 10px', borderRadius: 8, cursor: 'pointer', minHeight: 30,
                      background: pal.panel, color: pal.text, border: '1px solid ' + pal.borderSoft
                    }
                  }, copiedIdx === i ? '✓ ' + __alloT('stem.paperTrail.copied', 'Copied') : __alloT('stem.paperTrail.copy', 'Copy phrase'))
                )
              );
            })
          ),
          h('p', { style: { fontSize: 12.5, marginTop: 14, marginBottom: 0, lineHeight: 1.5, color: pal.muted } },
            __alloT('stem.paperTrail.scripts_foot', 'If someone refuses all six, that refusal is information about them, not about you.'))
          )
        );
      }

      // ─────────── FINANCE LAB (Non-Default: Debt Payoff Comparator + Marginal Tax & Shock Stress-Tester + Offline Coach) ───────────
      if (view === 'finance') {
        var finTab = st.finTab === 'tax' ? 'tax' : 'debt';
        var debtProfile = PAPERTRAIL_ENGINE.getDebtProfileById(st.debtProfileId) || DEBT_PROFILES[0];
        var debtExtra = st.debtExtra;
        var debtCmp = PAPERTRAIL_ENGINE.compareDebtStrategies(debtProfile, debtExtra);
        var debtForecastRec = safeObj(_getOwn(st.debtForecast, debtProfile.id, null));
        var debtForecastCommitted = typeof debtForecastRec.chosenId === 'string' && debtForecastRec.chosenId.length > 0;
        var debtForecastPrompt = PAPERTRAIL_ENGINE.getDebtForecastPrompt(debtProfile.id, 0);

        var taxGross = st.taxGross;
        var taxEssentials = st.taxEssentials;
        var taxPayPeriods = st.taxPayPeriods;
        var shockId = st.shockId;
        var emergencyMonths = st.emergencyMonths;
        var stressRes = PAPERTRAIL_ENGINE.stressTestBudgetShock(taxGross, taxEssentials, shockId, emergencyMonths);
        var paycheck = PAPERTRAIL_ENGINE.computePaycheckBreakdown(taxGross, taxPayPeriods);
        var raiseProof = PAPERTRAIL_ENGINE.compareRaiseAcrossBracket(62000, 5000);
        var bracketMythPrompt = PAPERTRAIL_ENGINE.getTaxMythCheck('tm_bracket', 0);
        var bufferMythPrompt = PAPERTRAIL_ENGINE.getTaxMythCheck('tm_buffer', 0);
        var bracketMythRec = safeObj(_getOwn(st.taxMythDone, 'tm_bracket', null));
        var bufferMythRec = safeObj(_getOwn(st.taxMythDone, 'tm_buffer', null));

        var coachReport = PAPERTRAIL_ENGINE.analyzeFinancialProfile({
          annualGross: taxGross,
          monthlyEssentials: taxEssentials,
          debtProfileId: debtProfile.id,
          extraMonthly: debtExtra,
          emergencyMonths: emergencyMonths,
          shockId: shockId
        });
        var finNotePii = PAPERTRAIL_ENGINE.detectPII(st.finNote);
        var finNoteSafety = PAPERTRAIL_ENGINE.screenSafetyText(st.finNote, { safeRehearseCheck: hostSafeRehearse });

        function fmtUsd(n) {
          var v = Math.round(typeof n === 'number' && isFinite(n) ? n : 0);
          var sign = v < 0 ? '-' : '';
          return sign + '$' + Math.abs(v).toLocaleString('en-US');
        }

        function handleDebtForecast(choiceId) {
          var res = PAPERTRAIL_ENGINE.evaluateDebtForecast(debtProfile.id, choiceId);
          var xpKey = 'debt:' + debtProfile.id;
          var willAward = res.isCorrect && !_getOwn(st._xpFinance, xpKey, false) && !hasCreditedXp('finance', xpKey);
          if (willAward) markCreditedXp('finance', xpKey);
          setPT(function(prior) {
            var nextF = _cloneNullMap(safeMap(prior.debtForecast));
            nextF[debtProfile.id] = {
              chosenId: choiceId,
              isCorrect: res.isCorrect,
              feedback: res.feedback,
              whyNot: res.whyNot
            };
            var patch = { debtForecast: nextF };
            if (willAward) {
              var nxXp = _cloneNullMap(safeMap(prior._xpFinance));
              nxXp[xpKey] = true;
              patch._xpFinance = nxXp;
            }
            return patch;
          });
          if (willAward) awardXP(8, 'Debt payoff forecast & comparison: ' + debtProfile.id);
          announceToSR(res.feedback);
        }

        function handleTaxMythChoice(checkId, choiceId) {
          var res = PAPERTRAIL_ENGINE.evaluateTaxMythCheck(checkId, choiceId);
          var xpKey = 'tax:' + checkId;
          var willAward = res.isCorrect && !_getOwn(st._xpFinance, xpKey, false) && !hasCreditedXp('finance', xpKey);
          if (willAward) markCreditedXp('finance', xpKey);
          setPT(function(prior) {
            var nextM = _cloneNullMap(safeMap(prior.taxMythDone));
            nextM[checkId] = {
              chosenId: choiceId,
              isCorrect: res.isCorrect,
              feedback: res.feedback,
              whyNot: res.whyNot
            };
            var patch = { taxMythDone: nextM };
            if (willAward) {
              var nxXp = _cloneNullMap(safeMap(prior._xpFinance));
              nxXp[xpKey] = true;
              patch._xpFinance = nxXp;
            }
            return patch;
          });
          if (willAward) awardXP(8, 'Marginal tax & shock stress-test: ' + checkId);
          announceToSR(res.feedback);
        }

        function updateFinNote(val) {
          var cleanVal = String(val == null ? '' : val).slice(0, 1000);
          notifySafetyOnce(cleanVal, 'finance_coach_note');
          setPT({ finNote: cleanVal });
        }

        // Accessible SVG: Balance-over-time curve comparing Minimum-Only vs Snowball vs Avalanche
        function renderDebtCurveSvg() {
          var W = 540, H = 200;
          var padL = 54, padR = 20, padT = 24, padB = 34;
          var plotW = W - padL - padR;
          var plotH = H - padT - padB;
          var maxM = Math.max(12, debtCmp.minimum.months, debtCmp.snowball.months, debtCmp.avalanche.months);
          var maxB = Math.max(100, debtCmp.startingBalance);

          function toPoints(series) {
            if (!Array.isArray(series) || series.length === 0) return '';
            var step = Math.max(1, Math.floor(series.length / 48));
            var pts = [];
            for (var i = 0; i < series.length; i += step) {
              var pt = series[i];
              var px = padL + (pt.month / maxM) * plotW;
              var py = padT + plotH - (Math.min(maxB, pt.totalBalance) / maxB) * plotH;
              pts.push(px.toFixed(1) + ',' + py.toFixed(1));
            }
            var last = series[series.length - 1];
            var lx = padL + (last.month / maxM) * plotW;
            var ly = padT + plotH - (Math.min(maxB, last.totalBalance) / maxB) * plotH;
            pts.push(lx.toFixed(1) + ',' + ly.toFixed(1));
            return pts.join(' ');
          }

          var minCol = isContrast ? '#ffff00' : (isDark ? '#fb7185' : '#be123c');
          var snowCol = isContrast ? '#ffffff' : (isDark ? '#fbbf24' : '#b45309');
          var avaCol = isContrast ? '#00ffff' : (isDark ? '#34d399' : '#047857');
          var curveAria = t('stem.papertrail.debt_svg_aria', 'Debt payoff balance-over-time comparison chart')
            + ': ' + t('stem.papertrail.strat_min', 'Minimum only') + ' ' + debtCmp.minimum.months + ' mo (' + fmtUsd(debtCmp.minimum.totalInterest) + ' interest), '
            + t('stem.papertrail.strat_snow', 'Snowball') + ' ' + debtCmp.snowball.months + ' mo (' + fmtUsd(debtCmp.snowball.totalInterest) + ' interest), '
            + t('stem.papertrail.strat_ava', 'Avalanche') + ' ' + debtCmp.avalanche.months + ' mo (' + fmtUsd(debtCmp.avalanche.totalInterest) + ' interest).';

          return h('div', null,
            h('svg', {
              viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img',
              'aria-label': curveAria,
              style: { display: 'block', height: 'auto' }
            },
              h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 12, fill: pal.svgBg, stroke: pal.borderSoft, strokeWidth: 1.2 }),
              // Grid lines at 0%, 50%, 100%
              [0, 0.5, 1].map(function(frac) {
                var gy = padT + plotH * (1 - frac);
                var labelUsd = fmtUsd(Math.round(maxB * frac));
                return h('g', { key: 'y' + frac },
                  h('line', { x1: padL, y1: gy, x2: W - padR, y2: gy, stroke: pal.borderSoft, strokeDasharray: frac === 0 ? undefined : '3 3', strokeWidth: 1 }),
                  h('text', { x: padL - 6, y: gy + 3.5, textAnchor: 'end', fontSize: 9.5, fontWeight: 700, fill: pal.svgMuted }, labelUsd)
                );
              }),
              // X-axis labels
              [0, 0.5, 1].map(function(frac) {
                var gx = padL + plotW * frac;
                var mo = Math.round(maxM * frac);
                return h('text', { key: 'x' + frac, x: gx, y: H - 10, textAnchor: frac === 0 ? 'start' : (frac === 1 ? 'end' : 'middle'), fontSize: 9.5, fontWeight: 700, fill: pal.svgMuted }, mo + ' mo');
              }),
              // Balance curves (distinct color + dash patterns for color-vision accessibility)
              h('polyline', { fill: 'none', stroke: minCol, strokeWidth: 2.5, strokeDasharray: '6 4', points: toPoints(debtCmp.minimum.series) }),
              h('polyline', { fill: 'none', stroke: snowCol, strokeWidth: 2.5, strokeDasharray: '2 3', points: toPoints(debtCmp.snowball.series) }),
              h('polyline', { fill: 'none', stroke: avaCol, strokeWidth: 3, points: toPoints(debtCmp.avalanche.series) }),
              // Legend bar
              h('g', null,
                h('line', { x1: padL, y1: 12, x2: padL + 16, y2: 12, stroke: minCol, strokeWidth: 2.5, strokeDasharray: '6 4' }),
                h('text', { x: padL + 20, y: 15.5, fontSize: 10, fontWeight: 800, fill: pal.svgInk }, t('stem.papertrail.leg_min', 'Minimum only')),
                h('line', { x1: padL + 128, y1: 12, x2: padL + 144, y2: 12, stroke: snowCol, strokeWidth: 2.5, strokeDasharray: '2 3' }),
                h('text', { x: padL + 148, y: 15.5, fontSize: 10, fontWeight: 800, fill: pal.svgInk }, t('stem.papertrail.leg_snow', 'Snowball')),
                h('line', { x1: padL + 236, y1: 12, x2: padL + 252, y2: 12, stroke: avaCol, strokeWidth: 3 }),
                h('text', { x: padL + 256, y: 15.5, fontSize: 10, fontWeight: 800, fill: pal.svgInk }, t('stem.papertrail.leg_ava', 'Avalanche'))
              )
            ),
            // Accessible screen-reader data table wrapped in <div className="sr-only"> for 375px reflow safety
            h('div', { className: 'sr-only' },
              h('table', null,
                h('caption', null, t('stem.papertrail.debt_table_cap', 'Debt payoff strategy comparison table')),
                h('thead', null,
                  h('tr', null,
                    h('th', { scope: 'col' }, t('stem.papertrail.col_strategy', 'Strategy')),
                    h('th', { scope: 'col' }, t('stem.papertrail.col_months', 'Months to Payoff')),
                    h('th', { scope: 'col' }, t('stem.papertrail.col_interest', 'Total Interest Paid')),
                    h('th', { scope: 'col' }, t('stem.papertrail.col_saved', 'Interest Saved vs Minimum'))
                  )
                ),
                h('tbody', null,
                  [
                    { name: t('stem.papertrail.strat_min', 'Minimum only'), rec: debtCmp.minimum, saved: 0 },
                    { name: t('stem.papertrail.strat_snow', 'Debt Snowball'), rec: debtCmp.snowball, saved: debtCmp.snowballInterestSavedVsMin },
                    { name: t('stem.papertrail.strat_ava', 'Debt Avalanche'), rec: debtCmp.avalanche, saved: debtCmp.avalancheInterestSavedVsMin }
                  ].map(function(row) {
                    return h('tr', { key: row.name },
                      h('th', { scope: 'row' }, row.name),
                      h('td', null, row.rec.months + (row.rec.hitCap ? '+' : '')),
                      h('td', null, fmtUsd(row.rec.totalInterest)),
                      h('td', null, fmtUsd(row.saved))
                    );
                  })
                )
              )
            )
          );
        }

        // Accessible SVG: Progressive Paycheck Tax Slices & 0-mo vs 3-mo Shock Resilience
        function renderTaxWaterfallSvg() {
          var W = 540, H = 134;
          var barX = 16, barW = W - 32, barY = 30, barH = 26;
          var gross = Math.max(1, paycheck.annualGross);
          var netW = Math.max(2, Math.round((paycheck.annualNet / gross) * barW));
          var fedW = Math.max(paycheck.federalTax > 0 ? 2 : 0, Math.round((paycheck.federalTax / gross) * barW));
          var ficaW = Math.max(2, barW - netW - fedW);
          var netCol = isContrast ? '#00ffff' : (isDark ? '#10b981' : '#059669');
          var fedCol = isContrast ? '#ffff00' : (isDark ? '#fbbf24' : '#d97706');
          var ficaCol = isContrast ? '#ffffff' : (isDark ? '#38bdf8' : '#0369a1');
          var ariaTxt = t('stem.papertrail.tax_svg_aria', 'Annual paycheck tax breakdown')
            + ': ' + fmtUsd(paycheck.annualGross) + ' gross, ' + fmtUsd(paycheck.annualNet) + ' net take-home, '
            + fmtUsd(paycheck.federalTax) + ' federal tax (' + paycheck.effectiveFederalRatePct + '% effective, ' + paycheck.marginalRatePct + '% marginal), '
            + fmtUsd(paycheck.ficaTax) + ' FICA.';

          return h('div', null,
            h('svg', {
              viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img',
              'aria-label': ariaTxt,
              style: { display: 'block', height: 'auto' }
            },
              h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 12, fill: pal.svgBg, stroke: pal.borderSoft, strokeWidth: 1.2 }),
              h('text', { x: barX, y: 20, fontSize: 11, fontWeight: 900, fill: pal.svgInk },
                t('stem.papertrail.paycheck_bar_head', 'ANNUAL PAYCHECK SPLIT') + ' · ' + fmtUsd(paycheck.annualGross) + ' ' + t('stem.papertrail.gross_word', 'gross')),
              h('rect', { x: barX, y: barY, width: netW, height: barH, rx: 4, fill: netCol }),
              fedW > 0 && h('rect', { x: barX + netW, y: barY, width: fedW, height: barH, fill: fedCol }),
              h('rect', { x: barX + netW + fedW, y: barY, width: Math.max(0, ficaW), height: barH, rx: 4, fill: ficaCol }),
              // Legend row
              h('circle', { cx: barX + 6, cy: 76, r: 4.5, fill: netCol }),
              h('text', { x: barX + 16, y: 80, fontSize: 10.5, fontWeight: 800, fill: pal.svgInk }, t('stem.papertrail.net_word', 'Net take-home') + ': ' + fmtUsd(paycheck.annualNet)),
              h('circle', { cx: barX + 196, cy: 76, r: 4.5, fill: fedCol }),
              h('text', { x: barX + 206, y: 80, fontSize: 10.5, fontWeight: 800, fill: pal.svgInk }, t('stem.papertrail.fed_word', 'Federal') + ': ' + fmtUsd(paycheck.federalTax) + ' (' + paycheck.effectiveFederalRatePct + '%)'),
              h('circle', { cx: barX + 382, cy: 76, r: 4.5, fill: ficaCol }),
              h('text', { x: barX + 392, y: 80, fontSize: 10.5, fontWeight: 800, fill: pal.svgInk }, 'FICA: ' + fmtUsd(paycheck.ficaTax)),
              h('text', { x: barX, y: 104, fontSize: 10.5, fontWeight: 700, fill: pal.svgMuted },
                t('stem.papertrail.marginal_vs_eff', 'Top marginal bracket') + ': ' + paycheck.marginalRatePct + '% · '
                + t('stem.papertrail.eff_fed_label', 'Effective federal rate') + ': ' + paycheck.effectiveFederalRatePct + '% · '
                + t('stem.papertrail.per_check_label', 'Est. per paycheck') + ': ' + fmtUsd(paycheck.perPaycheckNet)),
              h('text', { x: barX, y: 121, fontSize: 9.2, fontWeight: 600, fill: pal.svgMuted },
                t('stem.papertrail.std_ded_note', 'First $15,000 is taxed at 0% (2025 standard deduction); higher rates only apply above each cutoff.'))
            ),
            h('div', { className: 'sr-only' },
              h('table', null,
                h('caption', null, t('stem.papertrail.tax_table_cap', 'Progressive federal tax bracket slices and paycheck totals')),
                h('thead', null,
                  h('tr', null,
                    h('th', { scope: 'col' }, t('stem.papertrail.col_bracket', 'Bracket Slice')),
                    h('th', { scope: 'col' }, t('stem.papertrail.col_dollars', 'Dollars in Slice')),
                    h('th', { scope: 'col' }, t('stem.papertrail.col_tax', 'Tax Owed'))
                  )
                ),
                h('tbody', null,
                  paycheck.slices.map(function(sl) {
                    return h('tr', { key: sl.label },
                      h('th', { scope: 'row' }, sl.label),
                      h('td', null, fmtUsd(sl.taxedDollars)),
                      h('td', null, fmtUsd(sl.taxOwed))
                    );
                  })
                )
              )
            )
          );
        }

        function renderTaxMythCard(promptObj, recObj) {
          if (!promptObj) return null;
          var solved = recObj.isCorrect === true;
          return h('div', {
            className: 'allo-pt-surface',
            style: { borderRadius: 12, padding: 13, marginTop: 12, background: pal.card, border: '1px solid ' + (solved ? pal.safeBorder : pal.border) }
          },
            h('div', { style: { fontWeight: 900, fontSize: 13.5, color: pal.textStrong, marginBottom: 4 } }, '💡 ' + promptObj.title),
            h('p', { style: { margin: '0 0 9px', fontSize: 12.5, lineHeight: 1.5, color: pal.text } }, promptObj.prompt),
            h('div', {
              role: 'group',
              'aria-label': t('stem.papertrail.tax_myth_aria', 'Select answer for financial misconception check') + ': ' + promptObj.title,
              style: { display: 'flex', flexDirection: 'column', gap: 6 }
            },
              promptObj.choices.map(function(ch, ci) {
                var picked = recObj.chosenId === ch.id;
                var right = solved && ch.id === promptObj.bestId;
                return h('button', {
                  key: ch.id,
                  type: 'button',
                  disabled: solved,
                  onClick: function() { handleTaxMythChoice(promptObj.id, ch.id); },
                  className: 'allo-pt-surface',
                  style: {
                    textAlign: 'left', fontSize: 12.5, fontWeight: 600, padding: '9px 11px', borderRadius: 9, lineHeight: 1.45, minHeight: 38,
                    cursor: solved ? 'default' : 'pointer',
                    background: right ? pal.safeBg : (picked && !solved ? pal.dangerBg : pal.panel),
                    color: pal.textStrong,
                    border: '2px solid ' + (right ? pal.safeBorder : (picked && !solved ? pal.dangerBorder : pal.borderSoft))
                  }
                }, (right ? '✓ ' : (picked && !solved ? '✗ ' : (String.fromCharCode(65 + ci) + '. '))) + ch.text);
              })
            ),
            recObj.feedback ? h('div', {
              'aria-live': 'polite',
              className: 'allo-pt-surface',
              style: {
                marginTop: 8, padding: '9px 11px', borderRadius: 9, fontSize: 12.5, lineHeight: 1.45,
                background: solved ? pal.safeBg : pal.dangerBg,
                border: '1px solid ' + (solved ? pal.safeBorder : pal.dangerBorder),
                color: pal.textStrong
              }
            }, recObj.feedback) : null
          );
        }

        return h('div', { className: 'allo-pt-shell animate-in fade-in duration-200', style: shellStyle },
          renderWorkbenchHeader('finance', backBtn('home', __alloT('stem.paperTrail.back_home', 'PaperTrail'))),
          h('div', { id: 'allo-pt-panel', role: 'tabpanel', 'aria-labelledby': 'allo-pt-tab-finance' },
          safetyNote,

          // Finance Lab Sub-Navigation
          h('div', {
            role: 'group',
            'aria-label': t('stem.papertrail.fin_sub_aria', 'Choose financial literacy simulator'),
            style: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }
          },
            h('button', {
              type: 'button',
              'aria-pressed': finTab === 'debt',
              onClick: function() { setPT({ finTab: 'debt' }); },
              className: finTab === 'debt' ? 'allo-pt-btn-primary' : 'allo-pt-surface',
              style: {
                fontSize: 12.5, fontWeight: 800, padding: '8px 13px', borderRadius: 10, cursor: 'pointer', minHeight: 38,
                background: finTab === 'debt' ? pal.btnBg : pal.panel,
                color: finTab === 'debt' ? pal.btnText : pal.textStrong,
                border: '1px solid ' + (finTab === 'debt' ? pal.btnBg : pal.border)
              }
            }, '📉 ' + t('stem.papertrail.fin_tab_debt', 'Compound Interest & Debt Payoff (Avalanche vs Snowball)')),
            h('button', {
              type: 'button',
              'aria-pressed': finTab === 'tax',
              onClick: function() { setPT({ finTab: 'tax' }); },
              className: finTab === 'tax' ? 'allo-pt-btn-primary' : 'allo-pt-surface',
              style: {
                fontSize: 12.5, fontWeight: 800, padding: '8px 13px', borderRadius: 10, cursor: 'pointer', minHeight: 38,
                background: finTab === 'tax' ? pal.btnBg : pal.panel,
                color: finTab === 'tax' ? pal.btnText : pal.textStrong,
                border: '1px solid ' + (finTab === 'tax' ? pal.btnBg : pal.border)
              }
            }, '🧾 ' + t('stem.papertrail.fin_tab_tax', 'Marginal Tax Bracket & Emergency-Shock Stress-Tester'))
          ),

          // ── SUB-LAB 1: DEBT PAYOFF COMPARATOR ──
          finTab === 'debt' ? h('section', {
            className: 'allo-pt-surface',
            'aria-label': t('stem.papertrail.debt_section_aria', 'Compound interest and debt payoff comparator'),
            style: { borderRadius: 14, padding: 15, marginBottom: 16, background: pal.panel, border: '1px solid ' + pal.border, boxShadow: pal.shadow }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 } },
              h('h3', { style: { margin: 0, fontSize: 16, fontWeight: 900, color: pal.textStrong } },
                '📉 ' + t('stem.papertrail.debt_title', 'Compound Interest & Debt Payoff Comparator')),
              renderSpeakBtn(
                debtProfile.title + '. Starting balance ' + fmtUsd(debtCmp.startingBalance) + '. ' + debtProfile.subtitle,
                t('stem.papertrail.read_debt_aria', 'Read debt payoff summary aloud')
              )
            ),
            h('p', { style: { margin: '0 0 12px', fontSize: 12.5, lineHeight: 1.5, color: pal.muted } },
              t('stem.papertrail.debt_sub', 'Compare Minimum-Only vs Debt Avalanche (highest APR first) vs Debt Snowball (smallest balance first) on Sam Rivera\'s fictional starter balances.')),

            // Profile selector
            h('div', {
              role: 'group',
              'aria-label': t('stem.papertrail.debt_profile_aria', 'Select debt profile'),
              style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }
            },
              DEBT_PROFILES.map(function(prof) {
                var active = prof.id === debtProfile.id;
                return h('button', {
                  key: prof.id,
                  type: 'button',
                  'aria-pressed': active,
                  onClick: function() { setPT({ debtProfileId: prof.id, debtExtra: prof.defaultExtra }); },
                  className: active ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                  style: {
                    fontSize: 12, fontWeight: active ? 900 : 700, padding: '6px 11px', borderRadius: 9, cursor: 'pointer', minHeight: 34,
                    background: active ? pal.btnBg : pal.panelAlt,
                    color: active ? pal.btnText : pal.textStrong,
                    border: '1px solid ' + (active ? pal.btnBg : pal.borderSoft)
                  }
                }, prof.title);
              })
            ),

            // Multi-debt profile cards
            h('div', { className: 'allo-pt-grid-3', style: { marginBottom: 12 } },
              debtProfile.debts.map(function(dRow) {
                var moInt = round2(dRow.balance * (dRow.apr / 100 / 12));
                return h('div', {
                  key: dRow.id,
                  className: 'allo-pt-surface',
                  style: { borderRadius: 10, padding: 10, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft }
                },
                  h('div', { style: { fontWeight: 900, fontSize: 13, color: pal.textStrong } }, dRow.name),
                  h('div', { style: { fontSize: 12, color: pal.text, marginTop: 3 } },
                    fmtUsd(dRow.balance) + ' · ' + dRow.apr.toFixed(1) + '% APR'),
                  h('div', { style: { fontSize: 11.5, color: pal.muted, marginTop: 2 } },
                    t('stem.papertrail.min_pay_lbl', 'Min') + ': ' + fmtUsd(dRow.minPayment) + '/mo · ~' + fmtUsd(moInt) + '/mo ' + t('stem.papertrail.interest_lbl', 'interest'))
                );
              })
            ),

            // Extra Monthly Payment slider + presets
            h('div', {
              className: 'allo-pt-surface',
              style: { borderRadius: 10, padding: 11, marginBottom: 12, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft }
            },
              h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 } },
                h('label', { htmlFor: 'allo-pt-debt-extra', style: { fontSize: 12.5, fontWeight: 800, color: pal.textStrong } },
                  t('stem.papertrail.extra_pay_lbl', 'Extra Monthly Payment (above minimums):') + ' ' + fmtUsd(debtExtra) + '/mo'),
                h('div', { style: { display: 'flex', gap: 5, flexWrap: 'wrap' } },
                  [0, 50, 100, 200, 350].map(function(amt) {
                    var on = debtExtra === amt;
                    return h('button', {
                      key: amt, type: 'button', 'aria-pressed': on,
                      onClick: function() { setPT({ debtExtra: amt }); },
                      className: on ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                      style: {
                        fontSize: 11, fontWeight: 800, padding: '4px 8px', borderRadius: 7, cursor: 'pointer', minHeight: 28,
                        background: on ? pal.btnBg : pal.panel, color: on ? pal.btnText : pal.textStrong, border: '1px solid ' + pal.borderSoft
                      }
                    }, '+$' + amt);
                  })
                )
              ),
              h('input', {
                id: 'allo-pt-debt-extra',
                type: 'range',
                min: 0,
                max: 500,
                step: 10,
                value: Math.min(500, debtExtra),
                onChange: function(e) { setPT({ debtExtra: clampNum(e && e.target ? e.target.value : 0, 0, 1500, 100) }); },
                style: { width: '100%' }
              })
            ),

            // Forecast-Before-Simulate Misconception Check
            debtForecastPrompt ? h('div', {
              className: 'allo-pt-surface',
              style: { borderRadius: 12, padding: 13, marginBottom: 14, background: pal.card, border: '2px solid ' + (debtForecastRec.isCorrect ? pal.safeBorder : pal.border) }
            },
              h('div', { style: { fontSize: 12, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.04em', color: pal.accent, marginBottom: 4 } },
                '🧭 ' + t('stem.papertrail.forecast_head', 'Forecast Before You Simulate')),
              h('p', { style: { margin: '0 0 9px', fontSize: 13, lineHeight: 1.5, color: pal.textStrong, fontWeight: 600 } }, debtForecastPrompt.prompt),
              h('div', {
                role: 'group',
                'aria-label': t('stem.papertrail.forecast_group_aria', 'Choose your debt payoff forecast before simulating'),
                style: { display: 'flex', flexDirection: 'column', gap: 6 }
              },
                debtForecastPrompt.choices.map(function(ch, ci) {
                  var picked = debtForecastRec.chosenId === ch.id;
                  var right = debtForecastRec.isCorrect === true && ch.id === debtForecastPrompt.bestId;
                  return h('button', {
                    key: ch.id,
                    type: 'button',
                    disabled: debtForecastRec.isCorrect === true,
                    onClick: function() { handleDebtForecast(ch.id); },
                    className: 'allo-pt-surface',
                    style: {
                      textAlign: 'left', fontSize: 12.5, fontWeight: 600, padding: '9px 11px', borderRadius: 9, lineHeight: 1.45, minHeight: 38,
                      cursor: debtForecastRec.isCorrect === true ? 'default' : 'pointer',
                      background: right ? pal.safeBg : (picked && !debtForecastRec.isCorrect ? pal.dangerBg : pal.panel),
                      color: pal.textStrong,
                      border: '2px solid ' + (right ? pal.safeBorder : (picked && !debtForecastRec.isCorrect ? pal.dangerBorder : pal.borderSoft))
                    }
                  }, (right ? '✓ ' : (picked && !debtForecastRec.isCorrect ? '✗ ' : (String.fromCharCode(65 + ci) + '. '))) + ch.text);
                })
              ),
              debtForecastRec.feedback ? h('div', {
                'aria-live': 'polite',
                className: 'allo-pt-surface',
                style: {
                  marginTop: 8, padding: '9px 11px', borderRadius: 9, fontSize: 12.5, lineHeight: 1.45,
                  background: debtForecastRec.isCorrect ? pal.safeBg : pal.dangerBg,
                  border: '1px solid ' + (debtForecastRec.isCorrect ? pal.safeBorder : pal.dangerBorder),
                  color: pal.textStrong
                }
              }, debtForecastRec.feedback) : null
            ) : null,

            // Live Payoff Curve & Strategy Comparison (unlocked once learner commits a forecast!)
            debtForecastCommitted ? h('div', { 'aria-live': 'polite' },
              renderDebtCurveSvg(),
              h('div', { className: 'allo-pt-grid-3', style: { marginTop: 12 } },
                [
                  { id: 'min', title: t('stem.papertrail.strat_min', 'Minimum only'), rec: debtCmp.minimum, accent: pal.dangerText, bg: pal.dangerBg, border: pal.dangerBorder, note: t('stem.papertrail.min_note', 'Baseline — slowest payoff') },
                  { id: 'snow', title: t('stem.papertrail.strat_snow', 'Debt Snowball'), rec: debtCmp.snowball, accent: pal.watchText, bg: pal.watchBg, border: pal.watchBorder, note: t('stem.papertrail.saves_lbl', 'Saves') + ' ' + fmtUsd(debtCmp.snowballInterestSavedVsMin) + ' · ' + t('stem.papertrail.first_win', '1st debt gone mo ') + (debtCmp.snowball.firstPayoffMonth || '-') },
                  { id: 'ava', title: t('stem.papertrail.strat_ava', 'Debt Avalanche'), rec: debtCmp.avalanche, accent: pal.safeText, bg: pal.safeBg, border: pal.safeBorder, note: t('stem.papertrail.saves_lbl', 'Saves') + ' ' + fmtUsd(debtCmp.avalancheInterestSavedVsMin) + ' (' + fmtUsd(debtCmp.avalancheInterestSavedVsSnowball) + ' ' + t('stem.papertrail.vs_snow', 'over Snowball') + ')' }
                ].map(function(card) {
                  return h('div', {
                    key: card.id,
                    className: 'allo-pt-surface',
                    style: { borderRadius: 11, padding: 11, background: card.bg, border: '1px solid ' + card.border }
                  },
                    h('div', { style: { fontSize: 11.5, fontWeight: 900, textTransform: 'uppercase', color: card.accent } }, card.title),
                    h('div', { style: { fontSize: 18, fontWeight: 900, color: pal.textStrong, marginTop: 3 } },
                      card.rec.months + (card.rec.hitCap ? '+ mo' : ' mo')),
                    h('div', { style: { fontSize: 12, fontWeight: 700, color: pal.text, marginTop: 2 } },
                      t('stem.papertrail.total_int_lbl', 'Interest') + ': ' + fmtUsd(card.rec.totalInterest)),
                    h('div', { style: { fontSize: 11.5, color: pal.muted, marginTop: 3 } }, card.note)
                  );
                })
              )
            ) : h('div', {
              className: 'allo-pt-surface',
              style: { borderRadius: 10, padding: 12, textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: pal.muted, background: pal.panelAlt, border: '1px dashed ' + pal.border }
            }, t('stem.papertrail.commit_to_sim', 'Commit your forecast above to run the month-by-month compound-interest curves and reveal exact savings.'))
          ) : null,

          // ── SUB-LAB 2: MARGINAL TAX BRACKET & EMERGENCY-SHOCK BUDGET STRESS-TESTER ──
          finTab === 'tax' ? h('section', {
            className: 'allo-pt-surface',
            'aria-label': t('stem.papertrail.tax_section_aria', 'Marginal tax bracket and emergency shock budget stress tester'),
            style: { borderRadius: 14, padding: 15, marginBottom: 16, background: pal.panel, border: '1px solid ' + pal.border, boxShadow: pal.shadow }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 } },
              h('h3', { style: { margin: 0, fontSize: 16, fontWeight: 900, color: pal.textStrong } },
                '🧾 ' + t('stem.papertrail.tax_title', 'Marginal Tax Bracket & Emergency-Shock Stress-Tester')),
              renderSpeakBtn(
                'At ' + fmtUsd(paycheck.annualGross) + ' annual gross pay, estimated net take-home is ' + fmtUsd(paycheck.annualNet) + ' per year. Top federal marginal bracket is ' + paycheck.marginalRatePct + ' percent, while effective federal rate is ' + paycheck.effectiveFederalRatePct + ' percent.',
                t('stem.papertrail.read_tax_aria', 'Read paycheck tax and shock summary aloud')
              )
            ),
            h('p', { style: { margin: '0 0 12px', fontSize: 12.5, lineHeight: 1.5, color: pal.muted } },
              t('stem.papertrail.tax_sub', 'See how gross pay flows through the $15,000 standard deduction, progressive federal brackets, and FICA — then test how 0-month vs 3-month savings absorb real life shocks.')),

            // Interactive Paycheck & Buffer Controls
            h('div', { className: 'allo-pt-grid-2', style: { marginBottom: 12 } },
              h('div', { className: 'allo-pt-surface', style: { borderRadius: 10, padding: 11, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft } },
                h('label', { htmlFor: 'allo-pt-tax-gross', style: { display: 'block', fontSize: 12.5, fontWeight: 800, color: pal.textStrong, marginBottom: 4 } },
                  t('stem.papertrail.gross_lbl', 'Annual Gross Pay (Single):') + ' ' + fmtUsd(taxGross)),
                h('input', {
                  id: 'allo-pt-tax-gross',
                  type: 'range', min: 20000, max: 140000, step: 1000, value: Math.min(140000, Math.max(20000, taxGross)),
                  onChange: function(e) { setPT({ taxGross: clampNum(e && e.target ? e.target.value : 48000, 15000, 250000, 48000) }); },
                  style: { width: '100%' }
                }),
                h('div', { style: { display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 } },
                  [28000, 48000, 62000, 67000, 85000].map(function(gVal) {
                    var on = taxGross === gVal;
                    return h('button', {
                      key: gVal, type: 'button', 'aria-pressed': on,
                      onClick: function() { setPT({ taxGross: gVal }); },
                      className: on ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                      style: { fontSize: 11, fontWeight: 800, padding: '4px 8px', borderRadius: 7, cursor: 'pointer', minHeight: 28, background: on ? pal.btnBg : pal.panel, color: on ? pal.btnText : pal.textStrong, border: '1px solid ' + pal.borderSoft }
                    }, '$' + (gVal / 1000) + 'k');
                  })
                )
              ),
              h('div', { className: 'allo-pt-surface', style: { borderRadius: 10, padding: 11, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft } },
                h('label', { htmlFor: 'allo-pt-tax-ess', style: { display: 'block', fontSize: 12.5, fontWeight: 800, color: pal.textStrong, marginBottom: 4 } },
                  t('stem.papertrail.ess_lbl', 'Monthly Essential Bills (rent, food, utilities):') + ' ' + fmtUsd(taxEssentials) + '/mo'),
                h('input', {
                  id: 'allo-pt-tax-ess',
                  type: 'range', min: 1000, max: 5000, step: 100, value: Math.min(5000, Math.max(1000, taxEssentials)),
                  onChange: function(e) { setPT({ taxEssentials: clampNum(e && e.target ? e.target.value : 2400, 500, 15000, 2400) }); },
                  style: { width: '100%' }
                }),
                h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6, alignItems: 'center' } },
                  h('span', { style: { fontSize: 11.5, fontWeight: 800, color: pal.muted } }, t('stem.papertrail.buffer_lbl', 'Buffer:')),
                  [0, 1, 3, 6].map(function(mo) {
                    var on = emergencyMonths === mo;
                    return h('button', {
                      key: mo, type: 'button', 'aria-pressed': on,
                      onClick: function() { setPT({ emergencyMonths: mo }); },
                      className: on ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                      style: { fontSize: 11, fontWeight: 800, padding: '4px 8px', borderRadius: 7, cursor: 'pointer', minHeight: 28, background: on ? pal.btnBg : pal.panel, color: on ? pal.btnText : pal.textStrong, border: '1px solid ' + pal.borderSoft }
                    }, mo + ' mo');
                  })
                )
              )
            ),

            renderTaxWaterfallSvg(),

            // Bracket-by-bracket Raise Proof Card (busts #1 tax myth quantitatively)
            h('div', {
              className: 'allo-pt-surface',
              style: { marginTop: 12, borderRadius: 11, padding: 11, background: pal.safeBg, border: '1px solid ' + pal.safeBorder, color: pal.textStrong }
            },
              h('div', { style: { fontSize: 12, fontWeight: 900, color: pal.safeText, marginBottom: 3 } },
                '✓ ' + t('stem.papertrail.raise_proof_head', 'Bracket-Crossing Raise Proof ($62,000 → $67,000)')),
              h('div', { style: { fontSize: 12.5, lineHeight: 1.45 } },
                t('stem.papertrail.raise_proof_body', 'Crossing from the 12% bracket into 22% with a $5,000 raise adds') + ' '
                + fmtUsd(raiseProof.extraTotalTax) + ' ' + t('stem.papertrail.in_tax_and', 'in federal + FICA tax and INCREASES your annual take-home pay by') + ' ',
                h('strong', null, '+' + fmtUsd(raiseProof.netGainAnnual) + '/yr (+' + fmtUsd(raiseProof.netGainMonthly) + '/mo)'),
                '.')
            ),

            // Sudden Emergency-Shock Stress-Test Picker & 0-mo vs 3-mo Side-by-Side
            h('div', { style: { marginTop: 14 } },
              h('div', { style: { fontSize: 12.5, fontWeight: 900, color: pal.textStrong, marginBottom: 6 } },
                '⚡ ' + t('stem.papertrail.shock_head', 'Stress-Test a Sudden Life Shock (0-Month vs 3-Month Emergency Buffer)')),
              h('div', {
                role: 'group',
                'aria-label': t('stem.papertrail.shock_picker_aria', 'Choose emergency shock scenario'),
                style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }
              },
                EMERGENCY_SHOCKS.map(function(sh) {
                  var on = sh.id === shockId;
                  return h('button', {
                    key: sh.id, type: 'button', 'aria-pressed': on,
                    onClick: function() { setPT({ shockId: sh.id }); },
                    className: on ? 'allo-pt-btn-primary' : 'allo-pt-surface',
                    style: { fontSize: 12, fontWeight: on ? 900 : 700, padding: '6px 10px', borderRadius: 9, cursor: 'pointer', minHeight: 34, background: on ? pal.btnBg : pal.panelAlt, color: on ? pal.btnText : pal.textStrong, border: '1px solid ' + (on ? pal.btnBg : pal.borderSoft) }
                  }, sh.title);
                })
              ),
              h('p', { style: { margin: '0 0 10px', fontSize: 12.5, color: pal.muted } },
                stressRes.shock.summary + ' (' + t('stem.papertrail.est_impact', 'Estimated cash impact') + ': ' + fmtUsd(stressRes.shockCost) + ')'),
              h('div', { className: 'allo-pt-grid-2' },
                h('div', { className: 'allo-pt-surface', style: { borderRadius: 11, padding: 11, background: pal.dangerBg, border: '1px solid ' + pal.dangerBorder } },
                  h('div', { style: { fontSize: 11.5, fontWeight: 900, color: pal.dangerText, textTransform: 'uppercase' } }, t('stem.papertrail.buf_zero', '0-Month Emergency Buffer ($0 saved)')),
                  h('div', { style: { fontSize: 16, fontWeight: 900, color: pal.textStrong, marginTop: 4 } },
                    t('stem.papertrail.card_gap', 'Credit card shortfall') + ': ' + fmtUsd(stressRes.zeroBuffer.creditCardGap)),
                  h('div', { style: { fontSize: 12, color: pal.text, marginTop: 3 } },
                    t('stem.papertrail.extra_card_int', 'Est. 24.9% APR interest if financed') + ': +' + fmtUsd(stressRes.zeroBuffer.cardInterestEst))
                ),
                h('div', {
                  className: 'allo-pt-surface',
                  style: {
                    borderRadius: 11, padding: 11,
                    background: stressRes.threeMonthBuffer.coveredInCash ? pal.safeBg : pal.watchBg,
                    border: '1px solid ' + (stressRes.threeMonthBuffer.coveredInCash ? pal.safeBorder : pal.watchBorder)
                  }
                },
                  h('div', { style: { fontSize: 11.5, fontWeight: 900, color: stressRes.threeMonthBuffer.coveredInCash ? pal.safeText : pal.watchText, textTransform: 'uppercase' } }, t('stem.papertrail.buf_three', '3-Month Emergency Buffer') + ' (' + fmtUsd(stressRes.threeMonthBuffer.bufferDollars) + ')'),
                  h('div', { style: { fontSize: 16, fontWeight: 900, color: pal.textStrong, marginTop: 4 } },
                    stressRes.threeMonthBuffer.coveredInCash
                      ? (t('stem.papertrail.cash_left', 'Cash still remaining') + ': ' + fmtUsd(stressRes.threeMonthBuffer.cashRemaining))
                      : (t('stem.papertrail.card_gap', 'Credit card shortfall') + ': ' + fmtUsd(stressRes.threeMonthBuffer.creditCardGap))),
                  h('div', { style: { fontSize: 12, color: pal.text, marginTop: 3 } },
                    stressRes.threeMonthBuffer.coveredInCash
                      ? t('stem.papertrail.zero_debt_msg', '$0 credit card debt · $0 late fees · absorbed in cash')
                      : (t('stem.papertrail.extra_card_int', 'Est. 24.9% APR interest if financed') + ': +' + fmtUsd(stressRes.threeMonthBuffer.cardInterestEst)))
                )
              )
            ),

            renderTaxMythCard(bracketMythPrompt, bracketMythRec),
            renderTaxMythCard(bufferMythPrompt, bufferMythRec)
          ) : null,

          // ── SUB-LAB 3: DETERMINISTIC OFFLINE FINANCIAL LITERACY COACH ──
          h('section', {
            className: 'allo-pt-surface',
            'aria-label': t('stem.papertrail.coach_aria', 'Offline financial literacy coach analysis'),
            style: { borderRadius: 14, padding: 15, background: pal.panel, border: '2px solid ' + pal.accent, boxShadow: pal.shadow }
          },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 8 } },
              h('h3', { style: { margin: 0, fontSize: 15.5, fontWeight: 900, color: pal.textStrong } },
                '🧠 ' + t('stem.papertrail.coach_title', 'Offline Financial Literacy Coach (Deterministic Socratic Review)')),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
                h('span', {
                  style: {
                    fontSize: 11, fontWeight: 900, padding: '3px 9px', borderRadius: 999,
                    background: coachReport.statusBand === 'strong' ? pal.safeBg : (coachReport.statusBand === 'building' ? pal.watchBg : pal.dangerBg),
                    color: coachReport.statusBand === 'strong' ? pal.safeText : (coachReport.statusBand === 'building' ? pal.watchText : pal.dangerText),
                    border: '1px solid ' + (coachReport.statusBand === 'strong' ? pal.safeBorder : (coachReport.statusBand === 'building' ? pal.watchBorder : pal.dangerBorder))
                  }
                }, t('stem.papertrail.resilience_lbl', 'Resilience') + ': ' + coachReport.healthScore + '/100'),
                renderSpeakBtn(
                  'Offline Financial Coach. Resilience score ' + coachReport.healthScore + ' out of 100. Debt to income ' + coachReport.debtToIncomePct + ' percent. ' + (coachReport.socraticSteps[0] ? coachReport.socraticSteps[0].nextStep : ''),
                  t('stem.papertrail.read_coach_aria', 'Read offline financial coach feedback aloud')
                )
              )
            ),

            // 4 quantitative telemetry cards
            h('div', { className: 'allo-pt-grid-2', style: { marginBottom: 12 } },
              h('div', { className: 'allo-pt-surface', style: { borderRadius: 10, padding: 10, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft } },
                h('div', { style: { fontSize: 11, fontWeight: 800, color: pal.muted } }, t('stem.papertrail.metric_dti', 'Planned Debt-to-Income (Gross)')),
                h('div', { style: { fontSize: 15, fontWeight: 900, color: pal.textStrong } }, coachReport.debtToIncomePct.toFixed(1) + '% (' + fmtUsd(coachReport.plannedDebtPayment) + '/mo)')
              ),
              h('div', { className: 'allo-pt-surface', style: { borderRadius: 10, padding: 10, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft } },
                h('div', { style: { fontSize: 11, fontWeight: 800, color: pal.muted } }, t('stem.papertrail.metric_drag', 'Active APR Interest Drag')),
                h('div', { style: { fontSize: 15, fontWeight: 900, color: pal.textStrong } }, fmtUsd(coachReport.annualInterestDrag) + '/yr · ' + t('stem.papertrail.top_apr', 'Peak') + ' ' + coachReport.highestApr.toFixed(1) + '%')
              ),
              h('div', { className: 'allo-pt-surface', style: { borderRadius: 10, padding: 10, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft } },
                h('div', { style: { fontSize: 11, fontWeight: 800, color: pal.muted } }, t('stem.papertrail.metric_tax', 'Effective vs Marginal Federal Rate')),
                h('div', { style: { fontSize: 15, fontWeight: 900, color: pal.textStrong } }, coachReport.effectiveFederalRatePct.toFixed(1) + '% vs ' + coachReport.marginalRatePct.toFixed(0) + '% (' + coachReport.bracketGapPct.toFixed(1) + ' pt gap)')
              ),
              h('div', { className: 'allo-pt-surface', style: { borderRadius: 10, padding: 10, background: pal.panelAlt, border: '1px solid ' + pal.borderSoft } },
                h('div', { style: { fontSize: 11, fontWeight: 800, color: pal.muted } }, t('stem.papertrail.metric_runway', 'Emergency Runway')),
                h('div', { style: { fontSize: 15, fontWeight: 900, color: pal.textStrong } }, coachReport.emergencyRunwayMonths + ' mo · ' + (coachReport.shockCovered ? t('stem.papertrail.shock_ok', 'Shock covered') : t('stem.papertrail.shock_gap', 'Gap exposed')))
              )
            ),

            // Tailored Socratic Next Steps
            h('ul', { style: { listStyle: 'none', padding: 0, margin: '0 0 12px', display: 'flex', flexDirection: 'column', gap: 8 } },
              coachReport.socraticSteps.map(function(step, si) {
                return h('li', {
                  key: step.topic + '_' + si,
                  className: 'allo-pt-surface',
                  style: { borderRadius: 10, padding: 10, background: pal.card, border: '1px solid ' + pal.borderSoft }
                },
                  h('div', { style: { fontSize: 11.5, fontWeight: 900, textTransform: 'uppercase', color: pal.accent, marginBottom: 3 } }, step.topic),
                  h('div', { style: { fontSize: 12.5, fontWeight: 700, color: pal.textStrong, lineHeight: 1.45, marginBottom: 4 } }, step.question),
                  h('div', { style: { fontSize: 12, color: pal.muted, lineHeight: 1.45 } }, h('strong', { style: { color: pal.textStrong } }, t('stem.papertrail.next_step_lbl', 'Concrete next step: ')), step.nextStep)
                );
              })
            ),

            // Fictional Action-Plan Reflection Note (PII-guarded + 4-layer Crisis Screened)
            h('div', { style: { marginTop: 10, marginBottom: 8 } },
              h('label', { htmlFor: 'allo-pt-fin-note', style: { display: 'block', fontSize: 12.5, fontWeight: 800, color: pal.textStrong, marginBottom: 4 } },
                t('stem.papertrail.fin_note_lbl', 'Sam Rivera Financial Next-Step Note (practice only — no real account numbers)')),
              h('textarea', {
                id: 'allo-pt-fin-note',
                className: 'allo-pt-textarea',
                value: st.finNote,
                onChange: function(e) { updateFinNote(e && e.target ? e.target.value : ''); },
                placeholder: t('stem.papertrail.fin_note_ph', 'Example: Build a 1-month emergency buffer first, then send $100/mo extra toward the highest-APR credit card.'),
                style: { background: pal.panelAlt, border: '1px solid ' + pal.border, color: pal.textStrong }
              })
            ),
            renderCrisisBanner(finNoteSafety),
            finNotePii.hasPII ? h('div', {
              role: 'alert',
              className: 'allo-pt-surface',
              style: { marginTop: 8, borderRadius: 10, padding: '9px 11px', background: pal.dangerBg, border: '2px solid ' + pal.dangerBorder, color: pal.textStrong, fontSize: 12.5 }
            }, h('strong', { style: { color: pal.dangerText } }, '🛑 ' + finNotePii.summary)) : null
          )
          )
        );
      }

      return null;
    }
  });

})();

}
