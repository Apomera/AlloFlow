// ═══════════════════════════════════════════════════════════════
// sel_tool_careercompass.js — Career Compass
// An interest-exploration tool built on Holland's RIASEC framework
// (Realistic, Investigative, Artistic, Social, Enterprising,
// Conventional). 36-item self-check → top-three Holland code →
// career browsing by code, plus the 16 federal Career Clusters as
// an alternative entry. Cross-links to VIA Strengths and Values &
// Committed Action. Points to the authoritative O*NET Interest
// Profiler (US Department of Labor) for the validated version.
// Registered tool ID: "careerCompass"
// Category: self-direction
// ═══════════════════════════════════════════════════════════════

window.SelHub = window.SelHub || {
  _registry: {}, _order: [],
  registerTool: function(id, config) { config.id = id; config.ready = config.ready !== false; this._registry[id] = config; if (this._order.indexOf(id) === -1) this._order.push(id); },
  isRegistered: function(id) { return !!this._registry[id]; },
  renderTool: function(id, ctx) { var tool = this._registry[id]; if (!tool || !tool.render) return null; return tool.render(ctx); }
};

if (!(window.SelHub.isRegistered && window.SelHub.isRegistered('careerCompass'))) {
(function() {
  'use strict';

  (function() {
    if (document.getElementById('allo-live-careercompass')) return;
    var liveRegion = document.createElement('div');
    liveRegion.id = 'allo-live-careercompass';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.setAttribute('role', 'status');
    liveRegion.className = 'sr-only';
    liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
    document.body.appendChild(liveRegion);
  })();

  // The six RIASEC types
  var TYPES = {
    R: { id: 'R', label: 'Realistic',     icon: '🔧', color: '#d97706', shortName: 'Doers',
         summary: 'People who like working with their hands, tools, machines, animals, or the outdoors. Practical and hands-on.',
         atWork: 'You like to BUILD, FIX, or PHYSICALLY ENGAGE with the world. You\'d rather show me than tell me. Concrete results matter more to you than abstract theory.',
         careers: ['Electrician', 'Auto mechanic', 'Carpenter / construction', 'Farmer or rancher', 'Firefighter / EMT', 'Athlete or coach', 'Pilot or flight crew', 'Forest ranger or conservation', 'Machinist or welder', 'Veterinary tech', 'Plumber', 'HVAC technician', 'Police officer', 'Military', 'Chef'] },
    I: { id: 'I', label: 'Investigative', icon: '🔬', color: '#0ea5e9', shortName: 'Thinkers',
         summary: 'People who like exploring ideas, conducting research, solving puzzles, and understanding how things work.',
         atWork: 'You like to UNDERSTAND why something is the way it is. You\'re curious about systems, data, theories. You enjoy figuring out things that nobody has fully figured out yet.',
         careers: ['Doctor or physician', 'Software engineer / developer', 'Data analyst or scientist', 'Research scientist (any field)', 'Pharmacist', 'Lab technician', 'Mathematician', 'Anthropologist or sociologist', 'Psychologist', 'Engineer (mechanical, civil, etc.)', 'Astronomer', 'Geologist', 'Marine biologist', 'Epidemiologist', 'Forensic scientist'] },
    A: { id: 'A', label: 'Artistic',      icon: '🎨', color: '#a855f7', shortName: 'Creators',
         summary: 'People who like creative expression, making things, and working with imagination and aesthetics.',
         atWork: 'You like to MAKE things that didn\'t exist before. You think in images, sounds, stories, or design. You want freedom to bring your imagination into form.',
         careers: ['Graphic designer', 'Musician or composer', 'Writer / journalist / poet', 'Actor or filmmaker', 'Photographer or videographer', 'Architect', 'Interior or fashion designer', 'Animator or game designer', 'Chef', 'Art teacher', 'Tattoo artist', 'Dancer or choreographer', 'Hairstylist or makeup artist', 'UX / UI designer', 'Curator or art historian'] },
    S: { id: 'S', label: 'Social',        icon: '🤝', color: '#22c55e', shortName: 'Helpers',
         summary: 'People who like helping, teaching, healing, and working closely with others.',
         atWork: 'You\'re drawn to work where you are WITH people. You read other humans well; you can hold someone\'s hard moment. You want to leave people better than you found them.',
         careers: ['Teacher (any level / subject)', 'Nurse', 'School counselor', 'Social worker', 'Therapist or psychologist', 'Coach (sport or life)', 'Physical or occupational therapist', 'Speech-language pathologist', 'Child care provider', 'Healthcare aide', 'Librarian', 'Religious leader', 'Community organizer', 'Special education teacher', 'Hospice or palliative care'] },
    E: { id: 'E', label: 'Enterprising',  icon: '💼', color: '#ef4444', shortName: 'Persuaders',
         summary: 'People who like leading, persuading, starting things, and influencing others.',
         atWork: 'You like to GO FIRST. You see what could exist and want to bring people along. You\'re comfortable making decisions, taking risks, and selling an idea.',
         careers: ['Entrepreneur / founder', 'Lawyer or paralegal', 'Manager or director', 'Sales representative', 'Real estate agent', 'Politician or campaign staff', 'School principal or admin', 'Restaurant or shop owner', 'Event planner', 'Marketing or advertising', 'Stockbroker / financial advisor', 'Journalist (investigative)', 'Public relations', 'Hotel manager', 'Recruiter'] },
    C: { id: 'C', label: 'Conventional',  icon: '📋', color: '#6366f1', shortName: 'Organizers',
         summary: 'People who like working with details, organizing, following procedures, and bringing order to information.',
         atWork: 'You like things in their place. You can spot a typo, a missing detail, a system that\'s out of whack. You\'re reliable; people trust you to handle the things that have to be done RIGHT.',
         careers: ['Accountant or bookkeeper', 'Administrative assistant', 'Paralegal', 'Bank teller or banker', 'Medical records specialist', 'Tax preparer', 'Logistics coordinator', 'Computer programmer (with C)', 'Librarian (with S)', 'Quality control inspector', 'Editor or proofreader', 'Insurance underwriter', 'Court reporter', 'Office manager', 'Data entry / records management'] }
  };

  // 36 interest items (6 per RIASEC type)
  var ITEMS = [
    // R - Realistic
    { id: 'r1', type: 'R', text: 'Build, fix, or repair something with my hands.' },
    { id: 'r2', type: 'R', text: 'Work outdoors, in different weather.' },
    { id: 'r3', type: 'R', text: 'Operate machines, vehicles, or tools.' },
    { id: 'r4', type: 'R', text: 'Take apart electronics or engines to see how they work.' },
    { id: 'r5', type: 'R', text: 'Work with animals: train, care for, or work alongside them.' },
    { id: 'r6', type: 'R', text: 'Use physical strength or coordination as a regular part of work.' },

    // I - Investigative
    { id: 'i1', type: 'I', text: 'Solve a tough math, science, or logic problem.' },
    { id: 'i2', type: 'I', text: 'Conduct an experiment to find out what really happens.' },
    { id: 'i3', type: 'I', text: 'Read or watch in-depth content about science, history, or how things work.' },
    { id: 'i4', type: 'I', text: 'Analyze data to find patterns nobody else has noticed.' },
    { id: 'i5', type: 'I', text: 'Think deeply about why people do what they do.' },
    { id: 'i6', type: 'I', text: 'Investigate a mystery or unanswered question over a long time.' },

    // A - Artistic
    { id: 'a1', type: 'A', text: 'Create art, music, writing, or video as a serious practice.' },
    { id: 'a2', type: 'A', text: 'Decorate, arrange, or design a physical space.' },
    { id: 'a3', type: 'A', text: 'Perform in front of an audience.' },
    { id: 'a4', type: 'A', text: 'Come up with original ideas that nobody else has thought of yet.' },
    { id: 'a5', type: 'A', text: 'Tell stories — through words, images, sound, or movement.' },
    { id: 'a6', type: 'A', text: 'Express my emotions through a creative form rather than talking about them.' },

    // S - Social
    { id: 's1', type: 'S', text: 'Help someone learn something new.' },
    { id: 's2', type: 'S', text: 'Listen to a friend going through something hard.' },
    { id: 's3', type: 'S', text: 'Volunteer in my community on a regular basis.' },
    { id: 's4', type: 'S', text: 'Take care of someone who is sick, hurt, or struggling.' },
    { id: 's5', type: 'S', text: 'Teach children, including the patience that takes.' },
    { id: 's6', type: 'S', text: 'Help two people work through a conflict between them.' },

    // E - Enterprising
    { id: 'e1', type: 'E', text: 'Lead a team or project from start to finish.' },
    { id: 'e2', type: 'E', text: 'Convince other people of an idea or sell them something.' },
    { id: 'e3', type: 'E', text: 'Start a business, club, or organization of my own.' },
    { id: 'e4', type: 'E', text: 'Speak in front of a group, even when nervous.' },
    { id: 'e5', type: 'E', text: 'Set big goals and work toward them with other people.' },
    { id: 'e6', type: 'E', text: 'Take charge when nobody else is stepping up.' },

    // C - Conventional
    { id: 'c1', type: 'C', text: 'Keep records, lists, or files organized and up to date.' },
    { id: 'c2', type: 'C', text: 'Follow detailed instructions carefully and precisely.' },
    { id: 'c3', type: 'C', text: 'Work with numbers, budgets, or schedules.' },
    { id: 'c4', type: 'C', text: 'Notice when something is out of place, inaccurate, or wrong.' },
    { id: 'c5', type: 'C', text: 'Plan and organize an event step-by-step until everything is in order.' },
    { id: 'c6', type: 'C', text: 'Keep track of inventory, supplies, or data over time.' }
  ];

  // The 16 federal Career Clusters
  var CLUSTERS = [
    { id: 'agriculture',    label: 'Agriculture, Food & Natural Resources', icon: '🌾', codes: ['R', 'I'], blurb: 'Working with land, food production, animals, and natural systems.' },
    { id: 'architecture',   label: 'Architecture & Construction', icon: '🏗️', codes: ['R', 'A', 'C'], blurb: 'Designing, building, and maintaining the built environment.' },
    { id: 'arts',           label: 'Arts, A/V Technology & Communications', icon: '🎬', codes: ['A', 'E'], blurb: 'Visual arts, performing arts, media, journalism, broadcasting.' },
    { id: 'business',       label: 'Business Management & Administration', icon: '📊', codes: ['E', 'C'], blurb: 'Running organizations: management, operations, HR, admin.' },
    { id: 'education',      label: 'Education & Training', icon: '🎓', codes: ['S', 'A'], blurb: 'Teaching, coaching, training across all levels.' },
    { id: 'finance',        label: 'Finance', icon: '💰', codes: ['C', 'E'], blurb: 'Banking, investing, insurance, accounting, financial planning.' },
    { id: 'government',     label: 'Government & Public Administration', icon: '🏛️', codes: ['E', 'C', 'S'], blurb: 'Public service in government roles at any level.' },
    { id: 'health',         label: 'Health Science', icon: '⚕️', codes: ['S', 'I', 'R'], blurb: 'Medicine, nursing, allied health, public health, dental, biomedical.' },
    { id: 'hospitality',    label: 'Hospitality & Tourism', icon: '🏨', codes: ['E', 'S', 'C'], blurb: 'Restaurants, hotels, travel, recreation, food service.' },
    { id: 'humanservices',  label: 'Human Services', icon: '🫂', codes: ['S'], blurb: 'Counseling, social work, family services, community work.' },
    { id: 'it',             label: 'Information Technology', icon: '💻', codes: ['I', 'R', 'C'], blurb: 'Software, networks, cybersecurity, data, IT support.' },
    { id: 'law',            label: 'Law, Public Safety & Security', icon: '⚖️', codes: ['E', 'S', 'R'], blurb: 'Law enforcement, fire/EMS, military, corrections, legal services.' },
    { id: 'manufacturing',  label: 'Manufacturing', icon: '🏭', codes: ['R', 'C'], blurb: 'Making physical goods: production, assembly, quality control.' },
    { id: 'marketing',      label: 'Marketing', icon: '📢', codes: ['E', 'A', 'C'], blurb: 'Advertising, sales, market research, branding, digital marketing.' },
    { id: 'stem',           label: 'Science, Technology, Engineering & Math (STEM)', icon: '🔬', codes: ['I', 'R'], blurb: 'Research, engineering, applied math, technical R&D.' },
    { id: 'transportation', label: 'Transportation & Logistics', icon: '🚚', codes: ['R', 'C'], blurb: 'Moving people and goods: drivers, pilots, logistics, supply chain.' }
  ];

  // Quick 6-item RIASEC interest check (zero-PII local scoring for 1-minute exploration)
  var QUICK_ITEMS = [
    { id: 'qr', type: 'R', prompt: 'Building, fixing, wiring, cooking, or working hands-on with tools, machines, or the outdoors.' },
    { id: 'qi', type: 'I', prompt: 'Solving tough puzzles, running lab tests, writing code, or figuring out how systems work.' },
    { id: 'qa', type: 'A', prompt: 'Designing, drawing, making music, filming video, writing stories, or creating original work.' },
    { id: 'qs', type: 'S', prompt: 'Teaching, nursing, coaching, interpreting, counseling, or helping people thrive.' },
    { id: 'qe', type: 'E', prompt: 'Leading a team, launching a project or small business, speaking up, or persuading others.' },
    { id: 'qc', type: 'C', prompt: 'Organizing schedules, tracking budgets, managing records, or making complex plans run smoothly.' }
  ];

  var MAINE_GRAD_REQUIREMENTS = [
    { id: 'ela', label: 'English / ELA', minCredits: 4 },
    { id: 'math', label: 'Mathematics', minCredits: 3 },
    { id: 'science', label: 'Science & Lab', minCredits: 3 },
    { id: 'social', label: 'Social Studies (US/Maine & Civics)', minCredits: 3 },
    { id: 'arts', label: 'Visual & Performing Arts', minCredits: 1 },
    { id: 'healthpe', label: 'Health & Physical Education', minCredits: 1 },
    { id: 'cte', label: 'PATHS CTE / Electives / World Languages', minCredits: 5 }
  ];

  var MAINE_PLAN_TEMPLATES = {
    'maine-paths-trades': {
      id: 'maine-paths-trades',
      label: 'PATHS CTE & Skilled Trades / Apprenticeship',
      summary: 'Balances Maine graduation credits with half-day PATHS CTE blocks in Grades 11–12 leading to OSHA-10, trade credentials, or Registered Maine Apprenticeships.',
      grades: {
        9: {
          courses: [
            { id: 'p9-1', title: 'English 9', subject: 'ela', credits: 1 },
            { id: 'p9-2', title: 'Algebra 1 / Applied Math', subject: 'math', credits: 1 },
            { id: 'p9-3', title: 'Earth & Physical Science', subject: 'science', credits: 1 },
            { id: 'p9-4', title: 'World History & Geography', subject: 'social', credits: 1 },
            { id: 'p9-5', title: 'Health & PE 9', subject: 'healthpe', credits: 1 },
            { id: 'p9-6', title: 'Intro to Design / Tech Foundations', subject: 'arts', credits: 1 }
          ],
          milestones: [
            { id: 'm9-1', text: 'Complete RIASEC interest check & explore clubs or shop electives', done: false },
            { id: 'm9-2', text: 'Meet school counselor to confirm Maine 20+ credit graduation roadmap', done: false }
          ]
        },
        10: {
          courses: [
            { id: 'p10-1', title: 'English 10', subject: 'ela', credits: 1 },
            { id: 'p10-2', title: 'Geometry / Technical Math', subject: 'math', credits: 1 },
            { id: 'p10-3', title: 'Biology', subject: 'science', credits: 1 },
            { id: 'p10-4', title: 'US History & Maine Civics', subject: 'social', credits: 1 },
            { id: 'p10-5', title: 'World Language or Applied Computer Elective', subject: 'cte', credits: 1 }
          ],
          milestones: [
            { id: 'm10-1', text: 'Tour Portland Arts & Technology High School (PATHS) CTE programs', done: false },
            { id: 'm10-2', text: 'Apply for Grade 11 PATHS CTE program seat with school counselor', done: false }
          ]
        },
        11: {
          courses: [
            { id: 'p11-1', title: 'English 11', subject: 'ela', credits: 1 },
            { id: 'p11-2', title: 'Algebra 2 / Quantitative Reasoning', subject: 'math', credits: 1 },
            { id: 'p11-3', title: 'Applied Physics or Chemistry', subject: 'science', credits: 1 },
            { id: 'p11-4', title: 'PATHS CTE Program Year 1 (e.g., Carpentry, Welding, Auto, Marine, or CNA)', subject: 'cte', credits: 3 }
          ],
          milestones: [
            { id: 'm11-1', text: 'Earn OSHA-10 / safety certification or industry micro-credential at PATHS', done: false },
            { id: 'm11-2', text: 'Explore Maine Apprenticeship Program sponsors or SMCC dual-credit options', done: false }
          ]
        },
        12: {
          courses: [
            { id: 'p12-1', title: 'English 12 / Technical Communication', subject: 'ela', credits: 1 },
            { id: 'p12-2', title: 'Civics, Economics & Personal Finance', subject: 'social', credits: 1 },
            { id: 'p12-3', title: 'PATHS CTE Year 2 / Capstone Work-Based Learning', subject: 'cte', credits: 3 },
            { id: 'p12-4', title: 'SMCC Early College Trade or Elective Credit', subject: 'cte', credits: 1 }
          ],
          milestones: [
            { id: 'm12-1', text: 'Complete FAFSA / FAME aid check & Maine Free Community College eligibility check', done: false },
            { id: 'm12-2', text: 'Submit apprenticeship, trade school, or SMCC application with counselor transcript check', done: false }
          ]
        }
      }
    },
    'maine-free-cc': {
      id: 'maine-free-cc',
      label: 'Maine Free Community College (SMCC) & Dual Enrollment',
      summary: 'Maximizes free Maine Early College credits in Grades 11–12 and aligns with SMCC certificates, Associate degrees, and UMaine System Transfer Advantage.',
      grades: {
        9: {
          courses: [
            { id: 'c9-1', title: 'English 9', subject: 'ela', credits: 1 },
            { id: 'c9-2', title: 'Algebra 1', subject: 'math', credits: 1 },
            { id: 'c9-3', title: 'Earth / Physical Science', subject: 'science', credits: 1 },
            { id: 'c9-4', title: 'World History', subject: 'social', credits: 1 },
            { id: 'c9-5', title: 'Visual or Performing Art', subject: 'arts', credits: 1 },
            { id: 'c9-6', title: 'Health & PE', subject: 'healthpe', credits: 1 }
          ],
          milestones: [
            { id: 'cm9-1', text: 'Build strong attendance & GPA habits for Early College eligibility', done: false },
            { id: 'cm9-2', text: 'Take Career Compass RIASEC check to shortlist SMCC degree areas', done: false }
          ]
        },
        10: {
          courses: [
            { id: 'c10-1', title: 'English 10', subject: 'ela', credits: 1 },
            { id: 'c10-2', title: 'Geometry', subject: 'math', credits: 1 },
            { id: 'c10-3', title: 'Biology', subject: 'science', credits: 1 },
            { id: 'c10-4', title: 'US History', subject: 'social', credits: 1 },
            { id: 'c10-5', title: 'World Language or Career Elective', subject: 'cte', credits: 1 }
          ],
          milestones: [
            { id: 'cm10-1', text: 'Attend SMCC South Portland campus tour or info night', done: false },
            { id: 'cm10-2', text: 'Ask counselor about Maine Early College (ExplorEC) free college credits', done: false }
          ]
        },
        11: {
          courses: [
            { id: 'c11-1', title: 'English 11', subject: 'ela', credits: 1 },
            { id: 'c11-2', title: 'Algebra 2 / Statistics', subject: 'math', credits: 1 },
            { id: 'c11-3', title: 'Chemistry or Environmental Science', subject: 'science', credits: 1 },
            { id: 'c11-4', title: 'Civics & Economics', subject: 'social', credits: 1 },
            { id: 'c11-5', title: 'Early College Dual Enrollment Course (SMCC / USM)', subject: 'cte', credits: 2 }
          ],
          milestones: [
            { id: 'cm11-1', text: 'Complete 1–2 dual enrollment courses via ExplorEC', done: false },
            { id: 'cm11-2', text: 'Check SMCC Transfer Advantage pathways to USM or UMaine', done: false }
          ]
        },
        12: {
          courses: [
            { id: 'c12-1', title: 'English 12 / College Composition', subject: 'ela', credits: 1 },
            { id: 'c12-2', title: 'College Math / Personal Finance', subject: 'math', credits: 1 },
            { id: 'c12-3', title: 'Early College Career Concentration (2 courses)', subject: 'cte', credits: 2 },
            { id: 'c12-4', title: 'Capstone Internship or Elective', subject: 'cte', credits: 1 }
          ],
          milestones: [
            { id: 'cm12-1', text: 'Submit FAFSA & verify current Maine Free Community College scholarship rules', done: false },
            { id: 'cm12-2', text: 'Confirm official high school transcript delivery via school counselor', done: false }
          ]
        }
      }
    },
    'maine-university': {
      id: 'maine-university',
      label: 'UMaine System / USM 4-Year University Track',
      summary: 'Covers full Maine college-prep sequence including 4 years of Math/Science, World Language, AP/Honors/Early College rigor, and scholarship readiness.',
      grades: {
        9: {
          courses: [
            { id: 'u9-1', title: 'English 9 Honors', subject: 'ela', credits: 1 },
            { id: 'u9-2', title: 'Algebra 1 or Geometry', subject: 'math', credits: 1 },
            { id: 'u9-3', title: 'Biology / Earth Science', subject: 'science', credits: 1 },
            { id: 'u9-4', title: 'World History', subject: 'social', credits: 1 },
            { id: 'u9-5', title: 'World Language I', subject: 'cte', credits: 1 },
            { id: 'u9-6', title: 'Health & PE', subject: 'healthpe', credits: 1 }
          ],
          milestones: [
            { id: 'um9-1', text: 'Join 1–2 clubs, sports, arts, or community organizations', done: false },
            { id: 'um9-2', text: 'Explore multilingual Seal of Biliteracy options with counselor', done: false }
          ]
        },
        10: {
          courses: [
            { id: 'u10-1', title: 'English 10', subject: 'ela', credits: 1 },
            { id: 'u10-2', title: 'Geometry or Algebra 2', subject: 'math', credits: 1 },
            { id: 'u10-3', title: 'Chemistry (Lab)', subject: 'science', credits: 1 },
            { id: 'u10-4', title: 'US History', subject: 'social', credits: 1 },
            { id: 'u10-5', title: 'World Language II', subject: 'cte', credits: 1 },
            { id: 'u10-6', title: 'Fine Arts Elective', subject: 'arts', credits: 1 }
          ],
          milestones: [
            { id: 'um10-1', text: 'Take PSAT/PreACT practice and review academic goals with counselor', done: false },
            { id: 'um10-2', text: 'Research USM, UMaine, UMF, and Maine scholarship requirements', done: false }
          ]
        },
        11: {
          courses: [
            { id: 'u11-1', title: 'English 11 / AP Language', subject: 'ela', credits: 1 },
            { id: 'u11-2', title: 'Pre-Calculus or Statistics', subject: 'math', credits: 1 },
            { id: 'u11-3', title: 'Physics or AP Bio/Chem', subject: 'science', credits: 1 },
            { id: 'u11-4', title: 'Civics & Modern World / AP US History', subject: 'social', credits: 1 },
            { id: 'u11-5', title: 'World Language III / USM Early College', subject: 'cte', credits: 2 }
          ],
          milestones: [
            { id: 'um11-1', text: 'Visit USM / UMaine campuses or attend Maine College Fair', done: false },
            { id: 'um11-2', text: 'Ask 2 teachers for college recommendations before summer break', done: false }
          ]
        },
        12: {
          courses: [
            { id: 'u12-1', title: 'English 12 / AP Literature', subject: 'ela', credits: 1 },
            { id: 'u12-2', title: 'Calculus or College Statistics', subject: 'math', credits: 1 },
            { id: 'u12-3', title: 'Senior Lab Science / Research Elective', subject: 'science', credits: 1 },
            { id: 'u12-4', title: 'Early College / Capstone Elective', subject: 'cte', credits: 2 }
          ],
          milestones: [
            { id: 'um12-1', text: 'File FAFSA + FAME Maine State Grant + local Portland scholarships', done: false },
            { id: 'um12-2', text: 'Submit Common App / UMaine System apps & coordinate official transcripts with counselor', done: false }
          ]
        }
      }
    },
    'maine-health-bio': {
      id: 'maine-health-bio',
      label: 'Maine Healthcare, CNA & Biotech Pathway',
      summary: 'Combines biology/chemistry, PATHS Health Science (CNA), and SMCC/USM allied health & nursing pipelines in Greater Portland.',
      grades: {
        9: {
          courses: [
            { id: 'h9-1', title: 'English 9', subject: 'ela', credits: 1 },
            { id: 'h9-2', title: 'Algebra 1', subject: 'math', credits: 1 },
            { id: 'h9-3', title: 'Biology', subject: 'science', credits: 1 },
            { id: 'h9-4', title: 'World History', subject: 'social', credits: 1 },
            { id: 'h9-5', title: 'Health & PE', subject: 'healthpe', credits: 1 },
            { id: 'h9-6', title: 'Art / Visual Communication', subject: 'arts', credits: 1 }
          ],
          milestones: [
            { id: 'hm9-1', text: 'Explore healthcare roles (RN, CNA, EMT, PT, lab tech, medical interpreter)', done: false }
          ]
        },
        10: {
          courses: [
            { id: 'h10-1', title: 'English 10', subject: 'ela', credits: 1 },
            { id: 'h10-2', title: 'Geometry', subject: 'math', credits: 1 },
            { id: 'h10-3', title: 'Chemistry', subject: 'science', credits: 1 },
            { id: 'h10-4', title: 'US History', subject: 'social', credits: 1 },
            { id: 'h10-5', title: 'World Language / Medical Vocabulary', subject: 'cte', credits: 1 }
          ],
          milestones: [
            { id: 'hm10-1', text: 'Tour PATHS Health Science / CNA & EMT programs', done: false },
            { id: 'hm10-2', text: 'Earn CPR / First Aid certification if offered at school', done: false }
          ]
        },
        11: {
          courses: [
            { id: 'h11-1', title: 'English 11', subject: 'ela', credits: 1 },
            { id: 'h11-2', title: 'Algebra 2 / Statistics', subject: 'math', credits: 1 },
            { id: 'h11-3', title: 'Anatomy & Physiology', subject: 'science', credits: 1 },
            { id: 'h11-4', title: 'PATHS Health Science / CNA Program', subject: 'cte', credits: 3 }
          ],
          milestones: [
            { id: 'hm11-1', text: 'Complete clinical observation hours and sit for Maine CNA exam', done: false }
          ]
        },
        12: {
          courses: [
            { id: 'h12-1', title: 'English 12', subject: 'ela', credits: 1 },
            { id: 'h12-2', title: 'Civics & Psychology', subject: 'social', credits: 1 },
            { id: 'h12-3', title: 'SMCC / USM Early College Health or Bio Course', subject: 'cte', credits: 2 },
            { id: 'h12-4', title: 'Healthcare Work-Based Learning / Apprenticeship', subject: 'cte', credits: 2 }
          ],
          milestones: [
            { id: 'hm12-1', text: 'Apply to SMCC Nursing/Allied Health, USM Nursing, or MaineHealth entry roles', done: false },
            { id: 'hm12-2', text: 'Complete FAFSA & Maine Healthcare loan/scholarship planning with FAME', done: false }
          ]
        }
      }
    }
  };

  var MAINE_PATHWAY_CATEGORIES = [
    { id: 'cc-smcc', label: 'Maine Free Community College / SMCC' },
    { id: 'usm', label: 'USM (University of Southern Maine)' },
    { id: 'umaine', label: 'UMaine System & Maine Maritime' },
    { id: 'paths-cte', label: 'PATHS CTE Programs' },
    { id: 'apprenticeships', label: 'Registered Maine Apprenticeships' },
    { id: 'maine-trades', label: 'Maine Trades, Marine, Health & Clean Energy' },
    { id: 'workforce-military', label: 'Workforce, Service & Military' }
  ];

  // Offline curated general planning guidance (no live external scraping)
  var MAINE_PATHWAYS = [
    {
      id: 'smcc-free-cc',
      category: 'cc-smcc',
      title: 'Southern Maine Community College (SMCC) & Maine Free College',
      location: 'South Portland & Midcoast (Brunswick)',
      duration: '1-year Certificates · 2-year Associate Degrees',
      costGuidance: 'General guidance: Maine Community College System has offered Free College Scholarship support for eligible recent Maine HS graduates after FAFSA/Pell; verify current legislative funding & cohort eligibility with SMCC Admissions.',
      credentials: ['Associate in Science / Applied Science', 'Nursing (ADN)', 'Paramedicine', 'Cybersecurity', 'Marine Science', 'Culinary Arts', 'Precision Machining'],
      codes: ['R', 'I', 'S', 'C'],
      summary: 'Over 40 degree and certificate options right across Casco Bay from Portland, plus Transfer Advantage guarantees into UMaine System campuses and tuition-free Early College for Maine high schoolers.',
      nextAction: 'Ask your counselor about ExplorEC Early College classes or attend an SMCC South Portland open house.'
    },
    {
      id: 'mccs-statewide',
      category: 'cc-smcc',
      title: 'Maine Community College System (CMCC, YCCC, EMCC, KVCC, NMCC, WCCC)',
      location: 'Statewide Maine (Auburn, Wells, Bangor, Fairfield, Presque Isle, Calais)',
      duration: 'Short-term Workforce Training · 1–2 Year Degrees',
      costGuidance: 'General guidance: Low in-state community college tuition plus Maine Free College and short-term workforce grants; confirm current aid deadlines with FAME & college financial aid offices.',
      credentials: ['Electrical & Automation', 'Dental Assisting', 'Veterinary Tech', 'Building Construction', 'Diesel & Heavy Equipment', 'Information Technology'],
      codes: ['R', 'C', 'I'],
      summary: 'Seven community colleges across Maine offering hands-on technical credentials, workforce short-term training, and seamless credit transfer to four-year universities.',
      nextAction: 'Compare programs across all 7 Maine community colleges and check transfer pathways with your counselor.'
    },
    {
      id: 'usm-portland-gorham',
      category: 'usm',
      title: 'University of Southern Maine (USM) — Portland, Gorham & Lewiston-Auburn',
      location: 'Portland, Gorham & Lewiston-Auburn, ME',
      duration: '4-Year Bachelor\'s · Accelerated Master\'s · Early College',
      costGuidance: 'General guidance: Public in-state tuition with merit scholarships, FAME Maine State Grant, and USM Promise Scholar support for eligible Maine students; confirm current requirements with USM Financial Aid.',
      credentials: ['BSN Nursing', 'Teacher Education', 'Computer Science & Cybersecurity', 'Mechanical/Electrical Engineering', 'Music & Arts', 'Business & Accounting', 'Social Work'],
      codes: ['S', 'I', 'A', 'E'],
      summary: 'Greater Portland\'s public university with strong commuter and residential options, clinical healthcare partnerships with MaineHealth, renowned Music & Teacher Education schools, and robust multilingual student support.',
      nextAction: 'Explore USM Early College in Grade 11–12 and schedule a Portland or Gorham campus tour.'
    },
    {
      id: 'usm-early-college',
      category: 'usm',
      title: 'Maine Public Early College (ExplorEC — USM, UMaine & MCCS)',
      location: 'Online & Local Maine Campuses (Grades 10–12)',
      duration: '1 Semester per course (up to ~12 tuition-free credits/yr)',
      costGuidance: 'General guidance: Eligible Maine public high school students can typically take tuition-free college credits through Maine DOE & UMS/MCCS partnerships; verify current credit caps & book fees with your counselor.',
      credentials: ['Transferable College Credits', 'Career Exploration Badges'],
      codes: ['I', 'S', 'C', 'E'],
      summary: 'Lets Maine high school students earn real college credit before graduation—saving thousands on tuition and building confidence in college-level writing, STEM, or business.',
      nextAction: 'Meet your school counselor before semester registration opens to pick an ExplorEC class.'
    },
    {
      id: 'umaine-orono',
      category: 'umaine',
      title: 'University of Maine (UMaine Orono — Land & Sea Grant Flagship)',
      location: 'Orono, ME',
      duration: '4-Year Bachelor\'s · Graduate & Research',
      costGuidance: 'General guidance: Public in-state tuition, Flagship Match / merit awards, and FAME aid; check current Net Price Calculator and FAFSA priority deadlines directly with UMaine.',
      credentials: ['Civil/Mechanical/Electrical/Biomedical Engineering', 'Marine Sciences', 'Forestry & Wildlife Ecology', 'Business', 'Computer Science', 'Education'],
      codes: ['I', 'R', 'E'],
      summary: 'Maine\'s public research university known for offshore wind & composites engineering, climate & marine science, forestry, and Division I campus life.',
      nextAction: 'Review math/lab-science prerequisites by Grade 10 if aiming for UMaine Engineering or STEM.'
    },
    {
      id: 'umaine-regional',
      category: 'umaine',
      title: 'UMaine Regional Campuses (UMF, UMA, UMFK, UMPI) & Maine Maritime Academy',
      location: 'Farmington, Augusta, Fort Kent, Presque Isle & Castine, ME',
      duration: '2-Year & 4-Year Degrees (Campus & Flexible Online)',
      costGuidance: 'General guidance: Accessible public tuition across UMS campuses; Maine Maritime Academy offers specialized maritime engineering & licensing with strong graduate placement; verify current tuition directly.',
      credentials: ['UMF Early Childhood & Special Ed', 'UMA Architecture/Aviation/Cybersecurity', 'UMPI Competency-Based Degrees', 'USCG Merchant Mariner License (MMA)'],
      codes: ['S', 'I', 'R', 'A'],
      summary: 'Smaller supportive Maine public campuses—from UMF\'s acclaimed teacher-prep community to UMA\'s flexible adult/commuter options and Maine Maritime Academy\'s seafaring engineering.',
      nextAction: 'Compare campus sizes and degree programs that match your Holland code and preferred learning style.'
    },
    {
      id: 'paths-trades',
      category: 'paths-cte',
      title: 'PATHS CTE — Skilled Trades (Carpentry, Welding, Automotive, Manufacturing)',
      location: 'Portland Arts & Technology High School (196 Allen Ave, Portland)',
      duration: 'Grades 11–12 (Half-day blocks · 1–2 years)',
      costGuidance: 'General guidance: Public high school CTE program (no tuition for sending district students); students earn HS graduation credits plus recognized safety/trade credentials.',
      credentials: ['OSHA-10 Safety', 'NCCER Construction / Carpentry', 'AWS Welding Foundations', 'ASE Entry-Level Automotive', 'Precision Machining'],
      codes: ['R', 'C'],
      summary: 'Hands-on shop training for Greater Portland students with direct pipelines into Maine skilled-trades apprenticeships, SMCC technical degrees, and immediate high-demand employment.',
      nextAction: 'Sign up for a Grade 10 PATHS tour through your high school counseling office.'
    },
    {
      id: 'paths-health-culinary',
      category: 'paths-cte',
      title: 'PATHS CTE — Health Science (CNA), Culinary Arts & Early Childhood',
      location: 'Portland Arts & Technology High School (Portland, ME)',
      duration: 'Grades 11–12 (Half-day blocks · 1–2 years)',
      costGuidance: 'General guidance: Tuition-free public CTE pathway; clinical/licensing exam details and age/health requirements are coordinated with PATHS instructors.',
      credentials: ['Maine Certified Nursing Assistant (CNA)', 'CPR / First Aid', 'ServSafe Food Protection', 'Early Childhood Foundations'],
      codes: ['S', 'R', 'E'],
      summary: 'Prepares students for immediate Portland healthcare, hospitality, and early education careers—or provides paid work experience while attending SMCC or USM.',
      nextAction: 'Ask your school counselor about Grade 11 seat applications for PATHS Health Science or Culinary.'
    },
    {
      id: 'paths-media-marine-cyber',
      category: 'paths-cte',
      title: 'PATHS CTE — Marine Systems, New Media/Commercial Art, Music & Landscaping',
      location: 'Portland Arts & Technology High School (Portland, ME)',
      duration: 'Grades 11–12 (Half-day blocks · 1–2 years)',
      costGuidance: 'General guidance: Tuition-free public CTE pathway with portfolio, studio, and field experiences connected to Greater Portland employers.',
      credentials: ['Marine Electrical/Engine Basics', 'Adobe Creative / Design Portfolio', 'Horticulture & Landscape Skills', 'Music & Dance Production'],
      codes: ['A', 'R', 'I'],
      summary: 'Connects creative and technical learners to Portland\'s working waterfront, design studios, music venues, and sustainable landscaping careers.',
      nextAction: 'Review PATHS program videos and tour options during Grade 10 course selection.'
    },
    {
      id: 'maine-apprenticeship-trades',
      category: 'apprenticeships',
      title: 'Maine Apprenticeship Program (Maine DOL) — Electrical, Plumbing, HVAC & Carpentry',
      location: 'Statewide Maine Employers & Joint Apprenticeship Training Centers (JATCs)',
      duration: '2–4 Years Paid On-the-Job Training + Related Classroom Instruction',
      costGuidance: 'General guidance: Earn a paycheck from Day 1 with scheduled wage raises as skills grow; classroom instruction is often employer-sponsored or grant-supported—verify current openings with Maine DOL.',
      credentials: ['Maine Journeyman Electrician License', 'Master/Journeyman Plumber', 'HVAC/R EPA 608', 'USDOL Certificate of Completion'],
      codes: ['R', 'C', 'I'],
      summary: 'Structured "earn while you learn" career routes combining ~2,000 paid work hours/year with ~144 hours of technical classes—leading to debt-free licensed trade careers across Maine.',
      nextAction: 'Ask a Maine CareerCenter youth specialist or PATHS teacher about pre-apprenticeships and local union/employer JATCs.'
    },
    {
      id: 'maine-apprenticeship-health-it',
      category: 'apprenticeships',
      title: 'Registered Maine Apprenticeships — Healthcare, IT, Early Ed & Hospitality',
      location: 'Portland, Lewiston, Bangor & Statewide Maine Sponsors',
      duration: '1–2 Years Paid Apprenticeship',
      costGuidance: 'General guidance: Apprentices earn wages while completing employer-backed coursework and credentials; confirm current cohort openings directly with Maine DOL Apprenticeship Program.',
      credentials: ['Medical Assistant (CMA)', 'Pharmacy Technician', 'IT Support / Cybersecurity Tech', 'Early Childhood Educator Credential'],
      codes: ['S', 'I', 'C'],
      summary: 'Apprenticeships are no longer only in construction—Maine hospitals, childcare centers, tech teams, and hospitality groups sponsor paid pathways into high-need careers.',
      nextAction: 'List bilingual and community skills on your Student Resume—Maine healthcare and education sponsors strongly value multilingual candidates.'
    },
    {
      id: 'maine-marine-biw',
      category: 'maine-trades',
      title: 'Maine Marine Trades, Shipbuilding (BIW) & Boatbuilding',
      location: 'Portland Working Waterfront, Bath (BIW), Arundel (Landing School), Midcoast',
      duration: 'Pre-Employment Training · Apprenticeships · 1-Year Diploma',
      costGuidance: 'General guidance: Employers such as Bath Iron Works offer paid trades training & apprenticeships; Maine Marine Trades Association and The Landing School also offer scholarships—verify current terms directly.',
      credentials: ['Marine Electrician / Pipefitter / Welder', 'Composite Boatbuilding', 'ABYC Marine Systems', 'Aquaculture Operations'],
      codes: ['R', 'I', 'A'],
      summary: 'Maine\'s maritime economy spans commercial fishing, sustainable kelp/oyster aquaculture, composite boatbuilding, marine electronics, and large-scale shipbuilding.',
      nextAction: 'Connect PATHS Welding/Marine Systems or SMCC Marine Science with summer waterfront internships.'
    },
    {
      id: 'maine-healthcare-allied',
      category: 'maine-trades',
      title: 'Maine Healthcare & Emergency Medicine (CNA, EMT, Paramedic, Allied Health)',
      location: 'MaineHealth (Portland), Northern Light, Regional EMS & Clinics',
      duration: '8-Week Certificates to 2-Year Associate Degrees',
      costGuidance: 'General guidance: Several Maine health systems offer paid CNA/MA training cohorts or tuition assistance for employees advancing to RN/Allied Health; check current employer programs directly.',
      credentials: ['CNA', 'EMT-Basic / Paramedic', 'Medical Interpreter Certificate', 'Radiologic / Respiratory / Surgical Tech'],
      codes: ['S', 'I', 'R'],
      summary: 'Healthcare is Maine\'s largest employment sector, with urgent demand for patient-care staff, EMTs, lab technicians, and bilingual medical interpreters across Greater Portland.',
      nextAction: 'Pair PATHS Health Science or SMCC certificates with volunteer/shadow hours at a local clinic.'
    },
    {
      id: 'maine-clean-energy',
      category: 'maine-trades',
      title: 'Maine Clean Energy, Heat Pumps, Solar & Building Weatherization',
      location: 'Statewide Maine (Efficiency Maine & Clean Energy Employers)',
      duration: 'Short-Term Certifications · Apprenticeships · 2-Year Tech Degrees',
      costGuidance: 'General guidance: Maine clean-energy workforce grants and community college partnerships regularly fund entry training for heat pump, solar, and weatherization techs; verify current funding.',
      credentials: ['Heat Pump Installation Tech', 'BPI Building Weatherization', 'NABCEP Solar PV Associate', 'Electrical Grid / EV Technician'],
      codes: ['R', 'I', 'E'],
      summary: 'One of Maine\'s fastest-growing sectors: installing cold-climate heat pumps, solar arrays, EV chargers, and energy-efficient retrofits that lower heating costs and carbon emissions.',
      nextAction: 'Explore SMCC/MCCS HVAC, Electrical, or Clean Energy short-term certificates and Efficiency Maine career resources.'
    },
    {
      id: 'maine-biotech-it',
      category: 'maine-trades',
      title: 'Maine Life Sciences, Biotech & Tech Innovation',
      location: 'Greater Portland (Roux Institute / IDEXX), Bar Harbor (JAX), Midcoast',
      duration: '2-Year Lab Tech · 4-Year STEM · Internships',
      costGuidance: 'General guidance: Entry lab-tech and IT roles accept 2-year SMCC/MCCS biotechnology or CS degrees; verify internship eligibility with schools and Maine bioscience organizations.',
      credentials: ['Biotechnology Lab Technician', 'Data Analytics / IT Support', 'Software & QA Testing'],
      codes: ['I', 'C', 'R'],
      summary: 'Maine\'s growing bioscience, veterinary diagnostics, and software sector connects high school STEM/coding learners to internships and high-wage local careers.',
      nextAction: 'Take Biology, Chemistry, Statistics, or Computer Science electives and build a small project portfolio.'
    },
    {
      id: 'maine-workforce-careercenter',
      category: 'workforce-military',
      title: 'Direct Workforce Entry & Maine CareerCenters (Youth Services)',
      location: 'Portland CareerCenter & 12 Statewide Locations',
      duration: 'Immediate Employment · Short-Term Credentials',
      costGuidance: 'General guidance: Maine CareerCenters are free public employment & training centers (WIOA Youth services may assist eligible young adults with training, work clothes, or exams—verify locally).',
      credentials: ['Resume & Interview Coaching', 'Paid Work Experience', 'CDL / Forklift / Customer Service Credentials'],
      codes: ['E', 'C', 'R', 'S'],
      summary: 'Free local job coaching, resume workshops, hiring fairs, and multilingual workforce navigation for students entering full-time work right after high school.',
      nextAction: 'Bring your printed Student Resume & 4-Year Plan to a counselor or Maine CareerCenter youth advisor.'
    },
    {
      id: 'maine-americorps-conservation',
      category: 'workforce-military',
      title: 'Maine Conservation Corps, AmeriCorps & Gap-Year Service',
      location: 'Maine State Parks, Schools, Nonprofits & National Sites',
      duration: '3–11 Months (Living Stipend + Education Award)',
      costGuidance: 'General guidance: AmeriCorps members receive a modest living allowance and earn a Segal Education Award usable toward college or trade tuition; confirm current award amounts directly.',
      credentials: ['Trail & Conservation Crew Leadership', 'Wilderness First Aid', 'Tutoring / Youth Mentoring Experience'],
      codes: ['S', 'R', 'A'],
      summary: 'Build leadership, outdoor stewardship, or classroom tutoring experience during a structured service year while earning money toward future college or trade training.',
      nextAction: 'Check Maine Conservation Corps summer youth crews (ages 16–18) as an early step.'
    },
    {
      id: 'maine-coastguard-military',
      category: 'workforce-military',
      title: 'U.S. Coast Guard (South Portland Sector), Maine National Guard & Military Pathways',
      location: 'South Portland, Bangor & Nationwide',
      duration: 'Active Duty (4+ yrs) · Guard/Reserve (Part-time + College Benefits)',
      costGuidance: 'General guidance: Military service offers paid technical training, housing/healthcare, and GI Bill / Maine National Guard tuition benefits; talk with family and a school counselor before signing any enlistment contract.',
      credentials: ['Maritime Search & Rescue', 'Aviation / Electronics / Cyber Maintenance', 'GI Bill Education Benefits'],
      codes: ['R', 'E', 'C', 'I'],
      summary: 'Paid technical careers—including Coast Guard maritime safety right in South Portland—or part-time Maine Army/Air National Guard service paired with college.',
      nextAction: 'Compare enlistment obligations, ASVAB practice, and civilian career equivalents carefully with a trusted adult.'
    }
  ];

  var READINESS_ITEMS = [
    // FAFSA & Financial Aid
    { id: 'fafsa-fsaid', group: 'aid', label: 'Create FSA ID accounts (student + parent/contributor if applicable) before FAFSA opens.' },
    { id: 'fafsa-docs', group: 'aid', label: 'Gather household tax/income info—or ask counselor about Maine/institutional aid options for all family situations.' },
    { id: 'fafsa-fame', group: 'aid', label: 'Explore FAME (Finance Authority of Maine) Maine State Grant & state scholarship deadlines.' },
    { id: 'fafsa-freecc', group: 'aid', label: 'Check current Maine Free Community College eligibility & enrollment steps with SMCC / MCCS.' },
    { id: 'fafsa-local', group: 'aid', label: 'Build a list of 3–5 local Portland / Maine scholarships (school counseling list, Maine Community Foundation).' },
    { id: 'fafsa-compare', group: 'aid', label: 'Compare financial aid offer letters side-by-side (grants & scholarships vs. loans) before deciding.' },
    // Applications, Trades & Counseling Coordination
    { id: 'app-transcript', group: 'apps', label: 'Review official graduation credits & transcript with your school counselor (Infinite Campus).' },
    { id: 'app-cte-dual', group: 'apps', label: 'Confirm PATHS CTE seat or Maine Early College (ExplorEC) registration deadlines.' },
    { id: 'app-recs', group: 'apps', label: 'Ask 2 teachers, coaches, or employers for recommendation letters at least 3 weeks ahead.' },
    { id: 'app-essay', group: 'apps', label: 'Draft a personal statement, apprenticeship cover letter, or trade-school interest response.' },
    { id: 'app-visit', group: 'apps', label: 'Complete at least 1 campus tour, PATHS shop visit, job shadow, or informational interview.' },
    { id: 'app-resume', group: 'apps', label: 'Finalize your zero-PII Student Resume & 4-Year Plan export to share with your counselor.' }
  ];

  function cloneTemplateGrades(templateId) {
    var tpl = MAINE_PLAN_TEMPLATES[templateId] || MAINE_PLAN_TEMPLATES['maine-paths-trades'];
    var out = {};
    [9, 10, 11, 12].forEach(function(g) {
      var src = tpl.grades[g] || { courses: [], milestones: [] };
      out[g] = {
        courses: (src.courses || []).map(function(c) { return Object.assign({}, c); }),
        milestones: (src.milestones || []).map(function(m) { return Object.assign({}, m); })
      };
    });
    return out;
  }

  function defaultFourYearPlan() {
    return {
      templateId: 'maine-paths-trades',
      grades: cloneTemplateGrades('maine-paths-trades')
    };
  }

  function defaultResume() {
    return {
      displayName: '',
      gradYear: '2028',
      targetGoal: '',
      languages: '',
      education: 'Portland Public Schools High School (Maine)',
      experience: '',
      skills: '',
      activities: ''
    };
  }

  function defaultState() {
    return {
      view: 'home',
      ratings: {},          // itemId -> -1 | 0 | 1 (36-item screener)
      quickRatings: {},     // qr..qc -> 0 | 1 | 2 (Quick 6-item check)
      screenerMode: 'quick', // 'quick' | 'full'
      fourYearPlan: defaultFourYearPlan(),
      savedPathways: [],
      readinessChecks: {},
      resume: defaultResume(),
      lastUpdated: null
    };
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }

  function computeScores(ratings) {
    var scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    var rated = ratings || {};
    ITEMS.forEach(function(item) {
      var r = rated[item.id];
      if (r !== undefined && r !== null) scores[item.type] += r;
    });
    return scores;
  }

  function computeQuickScores(quickRatings) {
    var scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    var rated = quickRatings || {};
    QUICK_ITEMS.forEach(function(item) {
      var v = rated[item.id];
      if (typeof v === 'number' && isFinite(v)) scores[item.type] = v;
    });
    return scores;
  }

  function isQuickComplete(quickRatings) {
    var rated = quickRatings || {};
    return QUICK_ITEMS.every(function(item) {
      return rated[item.id] !== undefined && rated[item.id] !== null;
    });
  }

  function rankTypes(scores) {
    return ['R', 'I', 'A', 'S', 'E', 'C'].slice().sort(function(a, b) {
      return scores[b] - scores[a];
    });
  }

  function isComplete(ratings) {
    var rated = ratings || {};
    return ITEMS.every(function(item) { return rated[item.id] !== undefined && rated[item.id] !== null; });
  }

  function summarizeFourYearCredits(plan) {
    var grades = (plan && plan.grades) || {};
    var bySubject = { ela: 0, math: 0, science: 0, social: 0, arts: 0, healthpe: 0, cte: 0 };
    var byGrade = { 9: 0, 10: 0, 11: 0, 12: 0 };
    var total = 0;
    [9, 10, 11, 12].forEach(function(g) {
      var list = (grades[g] && Array.isArray(grades[g].courses)) ? grades[g].courses : [];
      list.forEach(function(c) {
        var cr = Number(c && c.credits) || 0;
        var subj = (c && Object.prototype.hasOwnProperty.call(bySubject, c.subject)) ? c.subject : 'cte';
        bySubject[subj] = Math.round((bySubject[subj] + cr) * 100) / 100;
        byGrade[g] = Math.round((byGrade[g] + cr) * 100) / 100;
        total = Math.round((total + cr) * 100) / 100;
      });
    });
    var requirements = MAINE_GRAD_REQUIREMENTS.map(function(req) {
      var earned = bySubject[req.id] || 0;
      return {
        id: req.id,
        label: req.label,
        minCredits: req.minCredits,
        plannedCredits: earned,
        met: earned >= req.minCredits
      };
    });
    return { total: total, bySubject: bySubject, byGrade: byGrade, requirements: requirements };
  }

  function filterMainePathways(opts) {
    var category = (opts && opts.category) ? String(opts.category) : '';
    var codes = (opts && Array.isArray(opts.codes)) ? opts.codes : [];
    var query = (opts && opts.query) ? String(opts.query).trim().toLowerCase() : '';
    return MAINE_PATHWAYS.filter(function(p) {
      if (category && p.category !== category) return false;
      if (codes.length && !p.codes.some(function(c) { return codes.indexOf(c) !== -1; })) return false;
      if (query) {
        var hay = [p.title, p.location, p.duration, p.summary, p.costGuidance, p.nextAction, (p.credentials || []).join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });
  }

  function matchPathwaysForCodes(codes) {
    var arr = Array.isArray(codes) ? codes : [];
    if (!arr.length) return MAINE_PATHWAYS.slice();
    return MAINE_PATHWAYS.slice().sort(function(a, b) {
      var scoreA = a.codes.reduce(function(acc, c) { var idx = arr.indexOf(c); return acc + (idx === 0 ? 3 : idx === 1 ? 2 : idx === 2 ? 1 : 0); }, 0);
      var scoreB = b.codes.reduce(function(acc, c) { var idx = arr.indexOf(c); return acc + (idx === 0 ? 3 : idx === 1 ? 2 : idx === 2 ? 1 : 0); }, 0);
      return scoreB - scoreA;
    });
  }

  function _ccEscHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildMainePlanAndResumeHtml(state, opts) {
    var st = Object.assign(defaultState(), state || {});
    var resume = Object.assign(defaultResume(), st.resume || {});
    var plan = st.fourYearPlan || defaultFourYearPlan();
    var creditSummary = summarizeFourYearCredits(plan);
    var fullDone = isComplete(st.ratings);
    var quickDone = isQuickComplete(st.quickRatings);
    var activeScores = fullDone ? computeScores(st.ratings) : (quickDone ? computeQuickScores(st.quickRatings) : null);
    var activeTop3 = activeScores ? rankTypes(activeScores).slice(0, 3) : [];
    var savedIds = Array.isArray(st.savedPathways) ? st.savedPathways : [];
    var savedList = MAINE_PATHWAYS.filter(function(p) { return savedIds.indexOf(p.id) !== -1; });
    var checks = st.readinessChecks || {};
    var doneCount = READINESS_ITEMS.filter(function(it) { return !!checks[it.id]; }).length;
    var dateStr = (opts && opts.date) ? String(opts.date) : (st.lastUpdated || todayISO());

    var gradeTables = [9, 10, 11, 12].map(function(g) {
      var gData = (plan.grades && plan.grades[g]) || { courses: [], milestones: [] };
      var courseRows = (gData.courses || []).map(function(c) {
        return '<tr><td>' + _ccEscHtml(c.title) + '</td><td>' + _ccEscHtml(c.subject.toUpperCase()) + '</td><td>' + _ccEscHtml(String(c.credits)) + '</td></tr>';
      }).join('') || '<tr><td colspan="3"><em>No courses entered yet.</em></td></tr>';
      var milestoneRows = (gData.milestones || []).map(function(m) {
        return '<li>' + (m.done ? '[Done] ' : '[ ] ') + _ccEscHtml(m.text) + '</li>';
      }).join('') || '<li><em>No milestones listed.</em></li>';
      return '<div class="grade-card"><h3>Grade ' + g + ' (' + _ccEscHtml(String(creditSummary.byGrade[g] || 0)) + ' credits)</h3>' +
        '<table><thead><tr><th>Course / PATHS CTE / Dual Enrollment</th><th>Area</th><th>Credits</th></tr></thead><tbody>' + courseRows + '</tbody></table>' +
        '<div class="ms-title">Milestones</div><ul>' + milestoneRows + '</ul></div>';
    }).join('');

    var reqRows = creditSummary.requirements.map(function(r) {
      return '<tr><td>' + _ccEscHtml(r.label) + '</td><td>' + _ccEscHtml(String(r.plannedCredits)) + '</td><td>' + _ccEscHtml(String(r.minCredits)) + '+</td><td>' + (r.met ? 'On track' : 'In progress') + '</td></tr>';
    }).join('');

    var savedHtml = savedList.length
      ? savedList.map(function(p) {
          return '<div class="path-item"><strong>' + _ccEscHtml(p.title) + '</strong> (' + _ccEscHtml(p.location) + ' · ' + _ccEscHtml(p.duration) + ')<br>' +
            '<span>' + _ccEscHtml(p.summary) + '</span><br><em>Next step: ' + _ccEscHtml(p.nextAction) + '</em></div>';
        }).join('')
      : '<p><em>No Maine pathways bookmarked yet. Explore the Maine Pathways tab to bookmark SMCC, USM, UMaine, PATHS CTE, or Apprenticeship options.</em></p>';

    var readinessRows = READINESS_ITEMS.map(function(it) {
      return '<li>' + (checks[it.id] ? '[Done] ' : '[ ] ') + _ccEscHtml(it.label) + '</li>';
    }).join('');

    var riasecHtml = activeTop3.length
      ? '<p><strong>Holland Code (' + (fullDone ? '36-Item Screener' : 'Quick 6-Item Check') + '): ' + _ccEscHtml(activeTop3.join('')) + '</strong> — ' +
        activeTop3.map(function(c) { return _ccEscHtml(TYPES[c].label + ' (' + TYPES[c].shortName + ')'); }).join(', ') + '</p>'
      : '<p><em>Interest check not yet completed.</em></p>';

    return '<!doctype html>\n' +
      '<html lang="en" dir="ltr">\n' +
      '<head>\n' +
      '<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; script-src \'none\'; connect-src \'none\'; frame-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\';">\n' +
      '<title>Maine 4-Year High School Plan &amp; Student Resume</title>\n' +
      '<style>' +
      '*{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#ffffff;margin:0;padding:24px;line-height:1.5}' +
      '.doc{max-width:860px;margin:0 auto;border:1px solid #cbd5e1;border-radius:12px;padding:28px}' +
      'header{border-bottom:3px solid #4338ca;padding-bottom:14px;margin-bottom:18px}' +
      'h1{margin:0;font-size:24px;color:#0f172a}.meta{font-size:13px;color:#475569;margin-top:4px}' +
      'h2{font-size:16px;color:#3730a3;margin:20px 0 8px;border-bottom:1px solid #e2e8f0;padding-bottom:4px}' +
      'h3{font-size:14px;color:#0f172a;margin:0 0 6px}' +
      '.notice{background:#fef3c7;border-left:4px solid #b45309;padding:10px 14px;border-radius:6px;font-size:12.5px;color:#78350f;margin-bottom:16px}' +
      '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.grade-card{border:1px solid #cbd5e1;border-radius:8px;padding:10px;page-break-inside:avoid}' +
      'table{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0}th,td{border:1px solid #cbd5e1;padding:5px 7px;text-align:left}th{background:#f8fafc;color:#334155}' +
      '.ms-title{font-size:11px;font-weight:700;text-transform:uppercase;color:#475569;margin-top:8px}ul{margin:4px 0 8px;padding-left:18px;font-size:12.5px}li{margin-bottom:4px}' +
      '.resume-box{background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:14px}.r-row{margin-bottom:8px;font-size:13px}' +
      '.path-item{border-left:3px solid #0f766e;background:#f0fdfa;padding:8px 12px;border-radius:6px;margin-bottom:8px;font-size:12.5px}' +
      'footer{margin-top:22px;padding-top:12px;border-top:1px solid #cbd5e1;font-size:11px;color:#475569}' +
      '@media print{body{padding:0}.doc{border:none;padding:0}.grid{grid-template-columns:1fr 1fr}@page{margin:0.5in}}' +
      '</style>\n' +
      '</head>\n' +
      '<body>\n' +
      '<main class="doc">\n' +
      '<header>' +
      '<h1>' + _ccEscHtml(resume.displayName || 'Student') + ' — Maine 4-Year Plan &amp; Student Resume</h1>' +
      '<div class="meta">Class of ' + _ccEscHtml(resume.gradYear || 'TBD') + ' · Updated ' + _ccEscHtml(dateStr) + ' · AlloFlow Career Compass &amp; Maine Postsecondary Planner</div>' +
      '</header>\n' +
      '<div class="notice"><strong>Counseling &amp; Privacy Notice:</strong> This is a student-owned offline planning document (zero PII required). Official college applications (Common App), official transcripts, school profiles, and counselor eDocs remain managed by your school counseling office and Infinite Campus. Maine college, PATHS CTE, and apprenticeship notes are general planning guidance—always confirm current deadlines and eligibility with each institution.</div>\n' +
      '<section><h2>1. Student Resume Summary</h2><div class="resume-box">' +
      '<div class="r-row"><strong>Postsecondary / Career Goal:</strong> ' + _ccEscHtml(resume.targetGoal || 'Exploring Maine college, PATHS CTE, trade, or apprenticeship routes') + '</div>' +
      '<div class="r-row"><strong>Education &amp; Coursework:</strong> ' + _ccEscHtml(resume.education || 'Maine High School') + '</div>' +
      '<div class="r-row"><strong>Languages Spoken:</strong> ' + _ccEscHtml(resume.languages || 'Not listed') + '</div>' +
      '<div class="r-row"><strong>Experience, Volunteering &amp; Community Roles:</strong> ' + _ccEscHtml(resume.experience || 'Not listed') + '</div>' +
      '<div class="r-row"><strong>Skills &amp; Industry Credentials:</strong> ' + _ccEscHtml(resume.skills || 'Not listed') + '</div>' +
      '<div class="r-row"><strong>Activities, Athletics, Arts &amp; Honors:</strong> ' + _ccEscHtml(resume.activities || 'Not listed') + '</div>' +
      '</div></section>\n' +
      '<section><h2>2. Career Interest Profile (Holland RIASEC)</h2>' + riasecHtml + '</section>\n' +
      '<section><h2>3. Interactive 4-Year High School Plan (Total Planned: ' + _ccEscHtml(String(creditSummary.total)) + ' Credits)</h2>' +
      '<table><thead><tr><th>Maine Graduation Area</th><th>Planned</th><th>Baseline</th><th>Status</th></tr></thead><tbody>' + reqRows + '</tbody></table>' +
      '<div class="grid">' + gradeTables + '</div></section>\n' +
      '<section><h2>4. Bookmarked Maine Postsecondary &amp; Trade Pathways</h2>' + savedHtml + '</section>\n' +
      '<section><h2>5. FAFSA, Scholarship &amp; Application Readiness (' + doneCount + ' / ' + READINESS_ITEMS.length + ' Complete)</h2><ul>' + readinessRows + '</ul></section>\n' +
      '<footer>Created offline with AlloFlow Career Compass &amp; Maine Postsecondary, Trade &amp; Apprenticeship Planner. No personal data transmitted. Verify official graduation &amp; application records with your school counselor and Infinite Campus.</footer>\n' +
      '</main>\n' +
      '</body>\n' +
      '</html>';
  }

  window.SelHub._careerCompassApi = {
    TYPES: TYPES,
    ITEMS: ITEMS,
    QUICK_ITEMS: QUICK_ITEMS,
    CLUSTERS: CLUSTERS,
    MAINE_GRAD_REQUIREMENTS: MAINE_GRAD_REQUIREMENTS,
    MAINE_PLAN_TEMPLATES: MAINE_PLAN_TEMPLATES,
    MAINE_PATHWAY_CATEGORIES: MAINE_PATHWAY_CATEGORIES,
    MAINE_PATHWAYS: MAINE_PATHWAYS,
    READINESS_ITEMS: READINESS_ITEMS,
    defaultState: defaultState,
    defaultFourYearPlan: defaultFourYearPlan,
    defaultResume: defaultResume,
    cloneTemplateGrades: cloneTemplateGrades,
    computeScores: computeScores,
    computeQuickScores: computeQuickScores,
    isQuickComplete: isQuickComplete,
    rankTypes: rankTypes,
    isComplete: isComplete,
    summarizeFourYearCredits: summarizeFourYearCredits,
    filterMainePathways: filterMainePathways,
    matchPathwaysForCodes: matchPathwaysForCodes,
    buildMainePlanAndResumeHtml: buildMainePlanAndResumeHtml
  };

  window.SelHub.registerTool('careerCompass', {
    icon: '🧭',
    label: 'Career Compass & Maine Planner',
    desc: 'Explore careers through Holland\'s RIASEC framework (Quick 6-item check or 36-item screener), build an interactive Maine 4-Year High School Plan (Grades 9–12 + PATHS CTE), browse Maine Postsecondary, Trade & Apprenticeship pathways (SMCC Free College, USM, UMaine, PATHS, Registered Apprenticeships), track FAFSA/scholarship readiness, and export a zero-script printable Resume & 4-Year Plan.',
    color: 'indigo',
    category: 'self-direction',
    render: function(ctx) {
      var __alloT = function (key, fb) { var v = null; try { v = typeof ctx.t === 'function' ? ctx.t(key) : null; } catch (e) { v = null; } return (typeof v === 'string' && v && v !== key) ? v : fb; };
      // ── Host theme remap (INVERSE: dark-base) — dark = identity, +light/high-contrast ──
      var _carT = (ctx && ctx.theme) || {};
      var _carHC = !!_carT.isContrast, _carL = !_carHC && !_carT.isDark;
      var _car_BGL = {'#0f172a':'#f8fafc','#1e293b':'#ffffff'}, _car_BGH = {'#0f172a':'#000000','#1e293b':'#000000','#fff':'#000000','#f8fafc':'#000000'};
      var _car_FGL = {'#cbd5e1':'#334155','#a5b4fc':'#3730a3','#94a3b8':'#475569','#64748b':'#475569','#e0e7ff':'#3730a3','#bfdbfe':'#1e40af','#e2e8f0':'#1e293b','#fde68a':'#92400e','#818cf8':'#4338ca','#fecaca':'#b91c1c','#bbf7d0':'#166534','#86efac':'#166534','#fcd34d':'#78350f','#22c55e':'#15803d','#ef4444':'#b91c1c'}, _car_FGH = {'#cbd5e1':'#ffff00','#a5b4fc':'#ffff00','#94a3b8':'#ffff00','#e0e7ff':'#ffff00','#bfdbfe':'#ffff00','#e2e8f0':'#ffff00','#22c55e':'#ffff00','#ef4444':'#ffff00','#fff':'#ffff00','#fde68a':'#ffff00','#818cf8':'#ffff00','#fecaca':'#ffff00','#bbf7d0':'#ffff00','#86efac':'#ffff00','#0f172a':'#ffff00','#64748b':'#ffff00','#475569':'#ffff00','#fcd34d':'#ffff00'};
      var _car_BDL = {'#334155':'#cbd5e1','#1e293b':'#e2e8f0','#475569':'#cbd5e1'}, _car_BDH = {'#334155':'#ffff00','#818cf8':'#ffff00','#1e293b':'#ffff00','#475569':'#ffff00','#f59e0b':'#ffff00','#ef4444':'#ffff00','#22c55e':'#ffff00','#cbd5e1':'#ffff00','#4f46e5':'#ffff00'};
      var _carBg = function(h){ return _carHC ? (_car_BGH[h]||h) : (_carL ? (_car_BGL[h]||h) : h); };
      var _carFg = function(h){ return _carHC ? (_car_FGH[h]||h) : (_carL ? (_car_FGL[h]||h) : h); };
      var _carBd = function(h){ return _carHC ? (_car_BDH[h]||'#ffff00') : (_carL ? (_car_BDL[h]||h) : h); };
      // accent text needs AA contrast in Dark, Light, and High Contrast (WCAG 1.4.3)
      var _carInk = function(c){
        if (_carHC) return '#ffff00';
        var lc = String(c).toLowerCase();
        if (_carL) return {'#0ea5e9':'#0369a1','#a855f7':'#7e22ce','#22c55e':'#15803d','#f59e0b':'#b45309','#d97706':'#b45309','#ef4444':'#b91c1c','#6366f1':'#4338ca','#3b82f6':'#1d4ed8','#818cf8':'#4338ca'}[lc] || c;
        return {'#6366f1':'#818cf8','#4f46e5':'#818cf8','#a855f7':'#c084fc','#9333ea':'#c084fc','#7c3aed':'#a78bfa','#8b5cf6':'#a78bfa','#3b82f6':'#60a5fa','#2563eb':'#60a5fa','#ef4444':'#f87171','#dc2626':'#f87171','#059669':'#34d399','#10b981':'#34d399','#16a34a':'#4ade80','#0891b2':'#22d3ee','#0284c7':'#38bdf8','#0d9488':'#2dd4bf','#ec4899':'#f472b6','#db2777':'#f472b6','#64748b':'#94a3b8','#475569':'#94a3b8','#a16207':'#fbbf24','#b45309':'#fbbf24','#d97706':'#fbbf24'}[lc] || c;
      };
      var React = ctx.React;
      var h = React.createElement;
      var labToolData = ctx.toolData || {};
      var setLabToolData = ctx.setToolData;
      var setSelHubTool = ctx.setSelHubTool;
      var addToast = ctx.addToast;
      var announceToSR = ctx.announceToSR;
      var _carReduceMotion = false;
      try { _carReduceMotion = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) {}
      function isImeComposing(e) {
        return !!(e && (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || (e.nativeEvent && e.nativeEvent.keyCode === 229)));
      }
      function announceCC(msg) {
        if (typeof announceToSR === 'function') { try { announceToSR(msg); } catch (_) {} }
        try {
          var lr = document.getElementById('allo-live-careercompass');
          if (!lr) return;
          lr.textContent = '';
          setTimeout(function() { lr.textContent = String(msg || ''); }, 30);
        } catch (_) {}
      }

      var d = Object.assign(defaultState(), labToolData.careerCompass || {});
      if (!d.fourYearPlan || !d.fourYearPlan.grades) d.fourYearPlan = defaultFourYearPlan();
      if (!d.resume) d.resume = defaultResume();
      if (!Array.isArray(d.savedPathways)) d.savedPathways = [];
      if (!d.readinessChecks || typeof d.readinessChecks !== 'object') d.readinessChecks = {};
      if (!d.quickRatings || typeof d.quickRatings !== 'object') d.quickRatings = {};

      var courseDraft = Object.assign({ grade: 9, title: '', subject: 'cte', credits: 1 }, d._courseDraft || {});
      var setCourseDraft = function(nextDraft) { setCC({ _courseDraft: nextDraft }); };
      var msDraft = Object.assign({ grade: 9, text: '' }, d._msDraft || {});
      var setMsDraft = function(nextDraft) { setCC({ _msDraft: nextDraft }); };
      var pathFilter = Object.assign({ category: '', query: '', matchCode: false }, d._pathFilter || {});
      var setPathFilter = function(nextFilter) { setCC({ _pathFilter: nextFilter }); };

      function setCC(patch) {
        setLabToolData(function(prev) {
          var prior = Object.assign(defaultState(), (prev && prev.careerCompass) || {});
          var next = Object.assign({}, prior, patch);
          if (patch.ratings || patch.quickRatings || patch.fourYearPlan || patch.resume || patch.savedPathways || patch.readinessChecks) {
            next.lastUpdated = todayISO();
          }
          return Object.assign({}, prev, { careerCompass: next });
        });
      }
      var VALID_VIEWS = ['home', 'screener', 'results', 'plan4yr', 'pathways', 'readiness', 'careers', 'clusters', 'nextsteps', 'print', 'about'];
      var view = VALID_VIEWS.indexOf(d.view) !== -1 ? d.view : 'home';
      function goto(v) { setCC({ view: VALID_VIEWS.indexOf(v) !== -1 ? v : 'home' }); }
      function printNow() { try { (window.SelHub && typeof window.SelHub.printCurrentPage === "function" ? window.SelHub.printCurrentPage() : window.print()); } catch (e) {} }

      function downloadPlanResumeHtml() {
        try {
          var html = buildMainePlanAndResumeHtml(d);
          var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'alloflow-maine-4yr-plan-resume.html';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function() { try { URL.revokeObjectURL(url); } catch (_) {} }, 1000);
          if (addToast) addToast('Printable Student Resume & 4-Year Plan exported (zero-script HTML).', 'success');
          announceCC('Printable Student Resume and 4-Year Plan HTML exported.');
        } catch (_) {
          if (addToast) addToast('Could not download the HTML export right now.', 'error');
        }
      }

      var fullComplete = isComplete(d.ratings);
      var quickDone = isQuickComplete(d.quickRatings);
      var scores = fullComplete ? computeScores(d.ratings) : (quickDone ? computeQuickScores(d.quickRatings) : computeScores(d.ratings));
      var ranking = rankTypes(scores);
      var topThree = ranking.slice(0, 3);
      var complete = fullComplete || quickDone;
      var creditSummary = summarizeFourYearCredits(d.fourYearPlan);

      function header() {
        return h('div', { className: 'no-print', style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: 260 } },
            h('h2', { style: { margin: 0, color: _carFg('#a5b4fc'), fontSize: 22, fontWeight: 900 } }, '🧭 Career Compass & Maine Planner'),
            h('div', { style: { fontSize: 12, color: _carFg('#94a3b8'), marginTop: 4, lineHeight: 1.5 } }, 'RIASEC career exploration, Maine 4-Year HS Plan, PATHS CTE, SMCC/USM/UMaine & Registered Apprenticeships.')
          )
        );
      }

      function navTabs() {
        var tabs = [
          { id: 'home', label: 'Overview', icon: '🧭' },
          { id: 'screener', label: complete ? 'Interest Check' : 'Self-check', icon: '✏️' },
          { id: 'results', label: 'My code', icon: '⭐' },
          { id: 'plan4yr', label: '4-Yr Plan', icon: '📅' },
          { id: 'pathways', label: 'Maine Pathways', icon: '🏔️' },
          { id: 'readiness', label: 'FAFSA & Resume', icon: '📋' },
          { id: 'careers', label: 'Careers', icon: '💼' },
          { id: 'clusters', label: 'Clusters', icon: '🗂️' },
          { id: 'nextsteps', label: 'Next steps', icon: '🚶' },
          { id: 'print', label: 'Print / Export', icon: '🖨' },
          { id: 'about', label: 'About', icon: 'ℹ' }
        ];
        return h('div', { className: 'no-print', role: 'tablist', 'aria-label': __alloT('sel.careercompass.a11y_career_compass_sections', "Career Compass sections"),
          style: { display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' } },
          tabs.map(function(t, idx) {
            var active = view === t.id;
            return h('button', { key: t.id, type: 'button', id: 'cc-tab-' + t.id, onClick: function() { goto(t.id); },
              onKeyDown: function(ev) {
                if (isImeComposing(ev)) return;
                var nextIdx = idx;
                if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') nextIdx = (idx + 1) % tabs.length;
                else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') nextIdx = (idx - 1 + tabs.length) % tabs.length;
                else if (ev.key === 'Home') nextIdx = 0;
                else if (ev.key === 'End') nextIdx = tabs.length - 1;
                else return;
                ev.preventDefault();
                goto(tabs[nextIdx].id);
                setTimeout(function() {
                  var nextBtn = document.getElementById('cc-tab-' + tabs[nextIdx].id);
                  if (nextBtn) nextBtn.focus();
                }, 0);
              },
              role: 'tab', 'aria-selected': active, 'aria-controls': 'cc-panel-' + t.id, tabIndex: active ? 0 : -1,
              style: { padding: '10px 14px', minHeight: 44, borderRadius: 8, border: (_carHC ? '2px' : '1px') + ' solid ' + _carBd(active ? '#818cf8' : '#334155'),
                background: active ? (_carHC ? '#000000' : (_carL ? '#e0e7ff' : 'rgba(129,140,248,0.18)')) : _carBg('#1e293b'),
                color: active ? _carFg('#e0e7ff') : _carFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } },
              t.icon + ' ' + t.label);
          })
        );
      }

      function authoritativeBanner() {
        return h('div', { className: 'no-print', style: { padding: 12, borderRadius: 10, background: _carHC ? '#000000' : (_carL ? '#eef2ff' : 'rgba(129,140,248,0.10)'), borderTop: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.4)'), borderRight: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.4)'), borderBottom: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.4)'), borderLeft: '3px solid ' + _carBd('#818cf8'), marginBottom: 12, fontSize: 12.5, color: _carFg('#e0e7ff'), lineHeight: 1.65 } },
          h('strong', null, '🔗 The authoritative version: '),
          'the US Department of Labor\'s O*NET Interest Profiler at ',
          h('a', { href: 'https://www.mynextmove.org/explore/ip', target: '_blank', rel: 'noopener noreferrer',
            style: { color: _carFg('#bfdbfe'), textDecoration: 'underline', fontWeight: 800 } }, 'mynextmove.org/explore/ip ↗'),
          ' is free, public-domain, and connected to live career data on ~1000 careers. This tool is a brief screener built on the same Holland RIASEC framework; take O*NET\'s version for depth.'
        );
      }

      function softPointer() {
        return h('div', { className: 'no-print',
          style: { marginTop: 16, padding: '8px 12px', borderRadius: 8, background: _carHC ? '#000000' : (_carL ? '#f8fafc' : 'rgba(15,23,42,0.5)'), border: '1px solid ' + _carBd('#334155'), fontSize: 11, color: _carFg('#94a3b8'), lineHeight: 1.5, fontStyle: 'italic' }
        },
          'A Holland code is a starting point, not a prediction. Many people thrive in careers that do not match their dominant type. If career conversations are stirring family pressure, financial worry, or identity questions, that is worth a counselor session. Crisis Text Line: text HOME to 741741.'
        );
      }

      // ═══════════════════════════════════════════════════════════
      // HOME — roadmap + summary
      // ═══════════════════════════════════════════════════════════
      function renderHome() {
        var ratingsMap = d.ratings || {};
        var rated = ITEMS.filter(function(item) { return Object.prototype.hasOwnProperty.call(ratingsMap, item.id) && ratingsMap[item.id] !== null && ratingsMap[item.id] !== undefined; }).length;

        return h('div', null,
          h('div', { style: { padding: 18, borderRadius: 14, background: _carHC ? '#000000' : (_carL ? '#eef2ff' : 'linear-gradient(135deg, rgba(129,140,248,0.16) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.4)'), marginBottom: 14 } },
            h('div', { style: { fontSize: 22, fontWeight: 900, color: _carFg('#e0e7ff'), marginBottom: 4 } }, 'What kind of work fits me?'),
            h('p', { style: { margin: 0, color: _carFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.65 } },
              'Career exploration starts with interests, not job titles. The Holland RIASEC framework asks "what activities would I enjoy?" rather than "what should I be?" Most people are a blend of three of the six types; that combination points toward careers where they thrive.'
            )
          ),

          authoritativeBanner(),

          // Roadmap
          stepCard(1, '✏️ Take the RIASEC Interest Check (1-min Quick or 36-item Full)', 'Zero-PII local scoring maps your interests to Maine careers, PATHS CTE programs, and training routes.', complete ? ('✓ ' + topThree.join('')) : (rated + ' / 36 rated'), function() { goto('screener'); }, '#0ea5e9'),
          stepCard(2, '📅 Build your Maine 4-Year High School Plan (Grades 9–12)', 'Plan Maine graduation credits, PATHS CTE half-day blocks, Early College dual enrollment, and grade-level milestones.', creditSummary.total + ' credits planned', function() { goto('plan4yr'); }, '#22c55e'),
          stepCard(3, '🏔️ Explore Maine Postsecondary, Trade & Apprenticeship Pathways', 'Offline curated guide: Maine Free Community College (SMCC), USM, UMaine System, PATHS CTE, Registered Apprenticeships, Marine/Healthcare/Clean Energy & Workforce.', d.savedPathways.length + ' saved', function() { goto('pathways'); }, '#f59e0b'),
          stepCard(4, '📋 FAFSA, Scholarship Readiness & Printable Student Resume', 'Track financial aid & application readiness, build a zero-PII student resume, and export a printable zero-script HTML plan.', READINESS_ITEMS.filter(function(it) { return !!d.readinessChecks[it.id]; }).length + ' / ' + READINESS_ITEMS.length + ' ready', function() { goto('readiness'); }, '#a855f7'),
          stepCard(5, '💼 Browse Careers, 16 Career Clusters & Next Steps', 'Explore careers by Holland code, federal CTE clusters, shadow days, and informational interviews.', complete ? 'Explore' : 'Browse', function() { goto('careers'); }, '#ef4444'),

          softPointer()
        );
      }

      function stepCard(stepNum, title, blurb, status, onClick, color) {
        return h('button', { type: 'button', onClick: onClick, 'aria-label': 'Step ' + stepNum + ': ' + title,
          style: { width: '100%', minHeight: 44, textAlign: 'left', padding: 14, borderRadius: 10, borderTop: '1px solid ' + _carBd('#1e293b'), borderRight: '1px solid ' + _carBd('#1e293b'), borderBottom: '1px solid ' + _carBd('#1e293b'), borderLeft: '4px solid ' + _carBd(color), background: _carBg('#0f172a'), cursor: 'pointer', marginBottom: 8, color: _carFg('#e2e8f0') } },
          h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4, flexWrap: 'wrap' } },
            h('span', { style: { fontSize: 14, fontWeight: 800, color: _carInk(color), flex: 1 } }, title),
            h('span', { style: { fontSize: 11, color: _carInk(color), fontWeight: 700 } }, status)
          ),
          h('div', { style: { fontSize: 12, color: _carFg('#94a3b8'), lineHeight: 1.55 } }, blurb)
        );
      }

      // ═══════════════════════════════════════════════════════════
      // SCREENER — Quick 6-Item Check OR Full 36-Item Screener
      // ═══════════════════════════════════════════════════════════
      function renderScreener() {
        var mode = d.screenerMode === 'full' ? 'full' : 'quick';
        function setQuickRating(itemId, val) {
          var nextQuick = Object.assign({}, d.quickRatings || {});
          nextQuick[itemId] = val;
          setCC({ quickRatings: nextQuick });
          if (isQuickComplete(nextQuick)) {
            var qCode = rankTypes(computeQuickScores(nextQuick)).slice(0, 3).join('');
            announceCC('Quick RIASEC check complete. Your top Holland code is ' + qCode + '.');
          }
        }
        function setRating(itemId, val) {
          var wasComplete = isComplete(d.ratings);
          var nextRatings = Object.assign({}, d.ratings || {});
          nextRatings[itemId] = val;
          setLabToolData(function(prev) {
            var prior = Object.assign(defaultState(), (prev && prev.careerCompass) || {});
            var r = Object.assign({}, prior.ratings || {});
            r[itemId] = val;
            return Object.assign({}, prev, { careerCompass: Object.assign({}, prior, { ratings: r, lastUpdated: todayISO() }) });
          });
          if (!wasComplete && isComplete(nextRatings)) {
            announceCC('All 36 items rated. Your Holland code is ready.');
          }
        }
        function clearAll() {
          setCC({ ratings: {}, quickRatings: {} });
          if (addToast) addToast('Cleared. Start fresh.', 'info');
          announceCC('All ratings cleared.');
        }

        var ratingsMap = d.ratings || {};
        var ratedCount = ITEMS.filter(function(item) { return Object.prototype.hasOwnProperty.call(ratingsMap, item.id) && ratingsMap[item.id] !== null && ratingsMap[item.id] !== undefined; }).length;
        var pct = Math.round((ratedCount / ITEMS.length) * 100);
        var quickRatedCount = QUICK_ITEMS.filter(function(item) { return d.quickRatings && d.quickRatings[item.id] !== undefined && d.quickRatings[item.id] !== null; }).length;

        // Group items by type for cleaner display
        var typed = {};
        ITEMS.forEach(function(item) {
          typed[item.type] = typed[item.type] || [];
          typed[item.type].push(item);
        });

        var radioVals = [-1, 0, 1];
        var modeToggle = h('div', { style: { display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }, role: 'group', 'aria-label': 'Choose Quick or Full RIASEC check' },
          h('button', {
            type: 'button', 'data-testid': 'cc-mode-quick',
            'aria-pressed': mode === 'quick',
            onClick: function() { setCC({ screenerMode: 'quick' }); },
            style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: (_carHC ? '2px' : '1px') + ' solid ' + _carBd(mode === 'quick' ? '#818cf8' : '#334155'),
              background: mode === 'quick' ? (_carHC ? '#000000' : (_carL ? '#e0e7ff' : '#312e81')) : _carBg('#1e293b'),
              color: mode === 'quick' ? (_carHC ? '#ffff00' : (_carL ? '#3730a3' : '#ffffff')) : _carFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }
          }, '⚡ Quick RIASEC Check (6 items · 1 min)'),
          h('button', {
            type: 'button', 'data-testid': 'cc-mode-full',
            'aria-pressed': mode === 'full',
            onClick: function() { setCC({ screenerMode: 'full' }); },
            style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: (_carHC ? '2px' : '1px') + ' solid ' + _carBd(mode === 'full' ? '#818cf8' : '#334155'),
              background: mode === 'full' ? (_carHC ? '#000000' : (_carL ? '#e0e7ff' : '#312e81')) : _carBg('#1e293b'),
              color: mode === 'full' ? (_carHC ? '#ffff00' : (_carL ? '#3730a3' : '#ffffff')) : _carFg('#cbd5e1'), cursor: 'pointer', fontSize: 12.5, fontWeight: 700 }
          }, '📋 Full Screener (36 items · 5 min)')
        );

        if (mode === 'quick') {
          var qScores = computeQuickScores(d.quickRatings);
          var qTop = rankTypes(qScores).slice(0, 3);
          var matchedMaine = quickDone ? matchPathwaysForCodes(qTop).slice(0, 3) : [];
          return h('div', { 'data-testid': 'cc-quick-screener' },
            modeToggle,
            h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid ' + _carBd('#334155'), borderRight: '1px solid ' + _carBd('#334155'), borderBottom: '1px solid ' + _carBd('#334155'), borderLeft: '3px solid ' + _carBd('#818cf8'), marginBottom: 14, fontSize: 12.5, color: _carFg('#e0e7ff'), lineHeight: 1.6 } },
              h('strong', null, '⚡ Quick RIASEC Interest Check (Zero-PII Local Scoring): '),
              'Rate each work style from 0 (Not for me) to 2 (Really interests me). Everything scores locally on your device and immediately highlights matching Maine careers, PATHS CTE tracks, and training routes.'
            ),
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 8, flexWrap: 'wrap' } },
              h('span', { style: { fontSize: 12, color: _carFg('#94a3b8'), fontWeight: 700 } }, quickRatedCount + ' of ' + QUICK_ITEMS.length + ' rated'),
              quickRatedCount > 0 ? h('button', { type: 'button', onClick: clearAll, 'aria-label': 'Clear quick check ratings',
                style: { minHeight: 44, background: 'transparent', border: '1px solid ' + _carBd('#475569'), color: _carFg('#cbd5e1'), borderRadius: 6, padding: '8px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 700 } }, 'Clear') : null
            ),
            QUICK_ITEMS.map(function(item) {
              var type = TYPES[item.type];
              var current = (d.quickRatings || {})[item.id];
              return h('div', { key: item.id, style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid ' + _carBd('#1e293b'), borderRight: '1px solid ' + _carBd('#1e293b'), borderBottom: '1px solid ' + _carBd('#1e293b'), borderLeft: '4px solid ' + _carBd(type.color), marginBottom: 8 } },
                h('div', { style: { fontSize: 12, fontWeight: 800, color: _carInk(type.color), marginBottom: 4 } }, type.icon + ' ' + type.label + ' (' + type.id + ') — ' + type.shortName),
                h('div', { style: { fontSize: 13, color: _carFg('#e2e8f0'), lineHeight: 1.5, marginBottom: 8 } }, item.prompt),
                h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' }, role: 'radiogroup', 'aria-label': 'Quick interest rating for ' + type.label },
                  [{ v: 0, label: '0 · Not for me' }, { v: 1, label: '1 · Maybe' }, { v: 2, label: '2 · Strong interest' }].map(function(opt) {
                    var sel = current === opt.v;
                    return h('button', {
                      key: item.id + '-' + opt.v, type: 'button', role: 'radio', 'aria-checked': sel,
                      'data-testid': 'cc-quick-' + item.id + '-' + opt.v,
                      onClick: function() { setQuickRating(item.id, opt.v); },
                      style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: (_carHC ? '2px' : '1px') + ' solid ' + (sel ? (_carHC ? '#ffff00' : '#4f46e5') : _carBd('#475569')),
                        background: sel ? (_carHC ? '#ffff00' : '#4338ca') : _carBg('#1e293b'),
                        color: sel ? (_carHC ? '#000000' : '#ffffff') : _carFg('#e2e8f0'), cursor: 'pointer', fontSize: 12, fontWeight: 700 }
                    }, opt.label);
                  })
                )
              );
            }),
            quickDone ? h('div', { 'data-testid': 'cc-quick-results-banner', style: { padding: 14, borderRadius: 12, background: _carBg('#0f172a'), border: '2px solid ' + _carBd('#818cf8'), marginTop: 12 } },
              h('div', { style: { fontSize: 15, fontWeight: 900, color: _carFg('#e0e7ff'), marginBottom: 6 } }, '⭐ Quick Holland Code: ' + qTop.join('') + ' (' + qTop.map(function(c) { return TYPES[c].label; }).join(' · ') + ')'),
              h('div', { style: { fontSize: 12, color: _carFg('#cbd5e1'), marginBottom: 8 } }, 'Top matching Maine pathways for your interests:'),
              h('ul', { style: { margin: '0 0 10px', padding: '0 0 0 18px', color: _carFg('#e2e8f0'), fontSize: 12.5, lineHeight: 1.6 } },
                matchedMaine.map(function(p) { return h('li', { key: 'qm-' + p.id }, h('strong', null, p.title), ' — ' + p.location); })
              ),
              h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
                h('button', { type: 'button', onClick: function() { goto('pathways'); },
                  style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: _carHC ? '2px solid #ffff00' : 'none', background: _carHC ? '#000000' : '#4338ca', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, cursor: 'pointer', fontSize: 13 } }, '🏔️ Explore Matching Maine Pathways'),
                h('button', { type: 'button', onClick: function() { goto('results'); },
                  style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: '1px solid ' + _carBd('#475569'), background: _carBg('#1e293b'), color: _carFg('#e2e8f0'), fontWeight: 700, cursor: 'pointer', fontSize: 13 } }, '⭐ View Full Code Details')
              )
            ) : null,
            softPointer()
          );
        }

        return h('div', null,
          modeToggle,
          h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid ' + _carBd('#334155'), borderRight: '1px solid ' + _carBd('#334155'), borderBottom: '1px solid ' + _carBd('#334155'), borderLeft: '3px solid ' + _carBd('#818cf8'), marginBottom: 14, fontSize: 12.5, color: _carFg('#e0e7ff'), lineHeight: 1.65 } },
            h('strong', null, '✏️ How to do this: '),
            'For each statement, mark how you feel about doing the activity for work, not just trying it once. ',
            h('span', { style: { color: _carFg('#22c55e'), fontWeight: 700 } }, 'Like'), ', ',
            h('span', { style: { color: _carFg('#94a3b8'), fontWeight: 700 } }, 'Not sure'), ', or ',
            h('span', { style: { color: _carInk(_carFg('#ef4444')), fontWeight: 700 } }, 'Don\'t like'),
            '. Honest answers give a more useful result than answers based on what you "should" want.'
          ),

          // Progress
          h('div', { style: { marginBottom: 14 } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' } },
              h('span', { style: { fontSize: 12, color: _carFg('#94a3b8') } }, ratedCount + ' of ' + ITEMS.length + ' rated'),
              ratedCount > 0 ? h('button', { type: 'button', onClick: clearAll, 'aria-label': __alloT('sel.careercompass.a11y_clear_all_ratings', "Clear all ratings"),
                style: { marginLeft: 'auto', minHeight: 44, background: 'transparent', border: '1px solid #475569', color: _carFg('#94a3b8'), borderRadius: 6, padding: '8px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 700 } }, 'Clear all') : null
            ),
            h('div', { style: { height: 6, borderRadius: 3, background: _carBg('#1e293b'), overflow: 'hidden' }, role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-valuetext': ratedCount + ' of ' + ITEMS.length + ' items rated (' + pct + '%)', 'aria-label': __alloT('sel.careercompass.a11y_self_check_progress', "Self-check progress") },
              h('div', { style: { height: '100%', width: pct + '%', background: 'linear-gradient(90deg, #4f46e5, #818cf8)', transition: _carReduceMotion ? 'none' : 'width 240ms ease' } })
            )
          ),

          // The items, grouped by type
          ['R', 'I', 'A', 'S', 'E', 'C'].map(function(typeId) {
            var type = TYPES[typeId];
            var items = typed[typeId] || [];
            return h('div', { key: typeId, style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid ' + type.color, marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 18 } }, type.icon),
                h('span', { style: { fontSize: 11, color: _carInk(type.color), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 } }, type.label + ' · ' + type.shortName)
              ),
              items.map(function(item) {
                var current = (d.ratings || {})[item.id];
                var onRadioKeyDown = function(rIdx, ev) {
                  if (isImeComposing(ev)) return;
                  var nextR = rIdx;
                  if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') nextR = (rIdx + 1) % radioVals.length;
                  else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') nextR = (rIdx - 1 + radioVals.length) % radioVals.length;
                  else return;
                  ev.preventDefault();
                  var nextVal = radioVals[nextR];
                  setRating(item.id, nextVal);
                  setTimeout(function() {
                    var el = document.getElementById('cc-rate-' + item.id + '-' + nextVal);
                    if (el) el.focus();
                  }, 0);
                };
                return h('div', { key: item.id, style: { padding: 8, borderRadius: 6, background: _carBg('#1e293b'), marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
                  h('div', { style: { flex: 1, minWidth: 200, fontSize: 13, color: _carFg('#e2e8f0'), lineHeight: 1.5 } }, item.text),
                  h('div', { style: { display: 'flex', gap: 6 }, role: 'radiogroup', 'aria-label': 'Rate: ' + item.text },
                    h('button', { type: 'button', id: 'cc-rate-' + item.id + '--1', onClick: function() { setRating(item.id, -1); }, onKeyDown: function(ev) { onRadioKeyDown(0, ev); }, role: 'radio', 'aria-checked': current === -1, tabIndex: (current === -1 || current === undefined || current === null) ? 0 : -1, 'aria-label': __alloT('sel.careercompass.a11y_don_t_like', "Don't like"),
                      style: { minWidth: 44, minHeight: 44, padding: '8px 12px', borderRadius: 6, border: (_carHC ? '2px' : '1px') + ' solid ' + (current === -1 ? (_carHC ? '#ffff00' : '#dc2626') : _carBd('#475569')), background: current === -1 ? (_carHC ? '#ffff00' : '#dc2626') : 'transparent', color: current === -1 ? (_carHC ? '#000000' : '#ffffff') : _carInk('#ef4444'), cursor: 'pointer', fontSize: 13, fontWeight: 700 } }, '✕'),
                    h('button', { type: 'button', id: 'cc-rate-' + item.id + '-0', onClick: function() { setRating(item.id, 0); }, onKeyDown: function(ev) { onRadioKeyDown(1, ev); }, role: 'radio', 'aria-checked': current === 0, tabIndex: current === 0 ? 0 : -1, 'aria-label': __alloT('sel.careercompass.a11y_not_sure', "Not sure"),
                      style: { minWidth: 44, minHeight: 44, padding: '8px 12px', borderRadius: 6, border: (_carHC ? '2px' : '1px') + ' solid ' + (current === 0 ? (_carHC ? '#ffff00' : '#94a3b8') : _carBd('#475569')), background: current === 0 ? (_carHC ? '#ffff00' : '#475569') : 'transparent', color: current === 0 ? (_carHC ? '#000000' : '#ffffff') : _carFg('#cbd5e1'), cursor: 'pointer', fontSize: 13, fontWeight: 700 } }, '?'),
                    h('button', { type: 'button', id: 'cc-rate-' + item.id + '-1', onClick: function() { setRating(item.id, 1); }, onKeyDown: function(ev) { onRadioKeyDown(2, ev); }, role: 'radio', 'aria-checked': current === 1, tabIndex: current === 1 ? 0 : -1, 'aria-label': __alloT('sel.careercompass.a11y_like', "Like"),
                      style: { minWidth: 44, minHeight: 44, padding: '8px 12px', borderRadius: 6, border: (_carHC ? '2px' : '1px') + ' solid ' + (current === 1 ? (_carHC ? '#ffff00' : '#15803d') : _carBd('#475569')), background: current === 1 ? (_carHC ? '#ffff00' : '#15803d') : 'transparent', color: current === 1 ? (_carHC ? '#000000' : '#ffffff') : _carInk('#22c55e'), cursor: 'pointer', fontSize: 13, fontWeight: 700 } }, '✓')
                  )
                );
              })
            );
          }),

          // See results button when complete
          complete ? h('div', { style: { display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('results'); }, 'aria-label': __alloT('sel.careercompass.a11y_see_my_holland_code', "See my Holland code"),
              style: { minHeight: 44, padding: '12px 24px', borderRadius: 10, border: _carHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _carHC ? '#000000' : 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, fontSize: 14 } },
              '⭐ See my Holland code')
          ) : null,

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // RESULTS — top 3 Holland code
      // ═══════════════════════════════════════════════════════════
      function renderResults() {
        if (!complete) {
          return h('div', null,
            h('div', { style: { padding: 20, borderRadius: 12, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#1e293b'), textAlign: 'center' } },
              h('div', { 'aria-hidden': 'true', style: { fontSize: 36, marginBottom: 8 } }, '✏️'),
              h('div', { style: { color: _carFg('#cbd5e1'), fontSize: 14, marginBottom: 4 } }, 'Take the self-check first'),
              h('div', { style: { color: _carFg('#94a3b8'), fontSize: 12, marginBottom: 12 } }, 'Rate all 36 items to see your Holland code.'),
              h('button', { type: 'button', onClick: function() { goto('screener'); }, style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: '1px solid ' + _carBd('#818cf8'), background: _carHC ? '#000000' : (_carL ? '#e0e7ff' : 'rgba(129,140,248,0.18)'), color: _carFg('#e0e7ff'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '→ Take the self-check')
            )
          );
        }

        var codeString = topThree.join('');

        return h('div', null,
          // The code
          h('div', { style: { padding: 24, borderRadius: 14, background: _carHC ? '#000000' : (_carL ? '#eef2ff' : 'linear-gradient(135deg, rgba(129,140,248,0.20) 0%, rgba(15,23,42,0.4) 60%)'), border: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.4)'), textAlign: 'center', marginBottom: 14 } },
            h('div', { style: { fontSize: 12, color: _carFg('#94a3b8'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 6 } }, 'Your Holland code'),
            h('div', { style: { display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' } },
              topThree.map(function(t, i) {
                var type = TYPES[t];
                return h('div', { key: t, style: { padding: 14, borderRadius: 12, background: _carHC ? '#000000' : type.color + '22', border: '2px solid ' + _carBd(type.color), minWidth: 100 } },
                  h('div', { style: { fontSize: 10, color: _carFg('#94a3b8'), fontWeight: 700, marginBottom: 2 } }, '#' + (i + 1)),
                  h('div', { 'aria-hidden': 'true', style: { fontSize: 36, marginBottom: 2 } }, type.icon),
                  h('div', { style: { fontSize: 24, fontWeight: 900, color: _carInk(type.color), fontFamily: 'ui-monospace, monospace' } }, t),
                  h('div', { style: { fontSize: 11, color: _carFg('#e2e8f0'), fontWeight: 700 } }, type.label),
                  h('div', { style: { fontSize: 10, color: _carFg('#94a3b8') } }, type.shortName)
                );
              })
            ),
            h('div', { style: { fontSize: 32, fontWeight: 900, color: _carFg('#e0e7ff'), fontFamily: 'ui-monospace, monospace', letterSpacing: 4 } }, codeString),
            h('div', { style: { fontSize: 12, color: _carFg('#94a3b8'), marginTop: 6 } }, 'Read this on O*NET as: ',
              h('a', { href: 'https://www.mynextmove.org/explore/ip', target: '_blank', rel: 'noopener noreferrer', style: { color: _carFg('#bfdbfe'), textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44 } }, codeString + ' on My Next Move ↗')
            )
          ),

          // Per-type descriptions
          topThree.map(function(t, i) {
            var type = TYPES[t];
            return h('div', { key: t, style: { padding: 14, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid ' + _carBd('#1e293b'), borderRight: '1px solid ' + _carBd('#1e293b'), borderBottom: '1px solid ' + _carBd('#1e293b'), borderLeft: '4px solid ' + _carBd(type.color), marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 30 } }, type.icon),
                h('div', null,
                  h('div', { style: { fontSize: 10, color: _carFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 } }, '#' + (i + 1) + ' · ' + t),
                  h('div', { style: { fontSize: 18, fontWeight: 800, color: _carInk(type.color) } }, type.label + ' — ' + type.shortName)
                )
              ),
              h('p', { style: { margin: '0 0 8px', color: _carFg('#cbd5e1'), fontSize: 13, lineHeight: 1.65 } }, type.summary),
              h('p', { style: { margin: 0, color: _carFg('#e2e8f0'), fontSize: 13, lineHeight: 1.65, fontStyle: 'italic' } }, type.atWork)
            );
          }),

          // All 6 scores (so the student can see the full picture)
          h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#1e293b'), marginBottom: 10 } },
            h('div', { style: { fontSize: 11, color: _carFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 } }, 'All six types, ranked'),
            ranking.map(function(t, i) {
              var type = TYPES[t];
              var s = scores[t];
              var pct = Math.round(((s + 6) / 12) * 100);  // map -6..+6 to 0..100
              return h('div', { key: t, style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 } },
                h('span', { style: { fontSize: 14, fontWeight: 800, color: _carInk(type.color), fontFamily: 'ui-monospace, monospace', minWidth: 20 } }, t),
                h('span', { style: { fontSize: 12, color: _carFg('#cbd5e1'), minWidth: 100 } }, type.label),
                h('div', { style: { flex: 1, height: 8, borderRadius: 4, background: _carBg('#1e293b'), border: _carHC ? '1px solid #ffff00' : 'none', overflow: 'hidden' }, role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-valuetext': type.label + ' ' + (s > 0 ? '+' : '') + s + ' (' + pct + '%)', 'aria-label': type.label + ' score' },
                  h('div', { style: { height: '100%', width: pct + '%', background: _carHC ? '#ffff00' : type.color } })
                ),
                h('span', { style: { fontSize: 11, color: _carFg('#94a3b8'), minWidth: 30, textAlign: 'right' } }, (s > 0 ? '+' : '') + s)
              );
            })
          ),

          h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
            h('button', { type: 'button', onClick: function() { goto('careers'); }, 'aria-label': __alloT('sel.careercompass.a11y_browse_careers', "Browse careers"),
              style: { minHeight: 44, padding: '10px 20px', borderRadius: 10, border: _carHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _carHC ? '#000000' : 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, fontSize: 14 } },
              '💼 Browse careers'),
            h('button', { type: 'button', onClick: function() { goto('nextsteps'); }, 'aria-label': __alloT('sel.careercompass.a11y_next_steps', "Next steps"),
              style: { minHeight: 44, padding: '10px 20px', borderRadius: 10, border: '1px solid ' + _carBd('#475569'), background: _carBg('#1e293b'), color: _carFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '🚶 Next steps'),
            h('button', { type: 'button', onClick: function() { goto('print'); }, 'aria-label': __alloT('sel.careercompass.a11y_print', "Print"),
              style: { minHeight: 44, padding: '10px 20px', borderRadius: 10, border: '1px solid ' + _carBd('#475569'), background: _carBg('#1e293b'), color: _carFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 14 } }, '🖨 Print')
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // CAREERS — careers by Holland code
      // ═══════════════════════════════════════════════════════════
      function renderCareers() {
        // Show all six types but feature the user's top three
        var orderedTypes = complete ? topThree.concat(ranking.slice(3)) : ['R', 'I', 'A', 'S', 'E', 'C'];

        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: _carHC ? '#000000' : (_carL ? '#eef2ff' : 'rgba(129,140,248,0.10)'), borderTop: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderRight: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderBottom: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.3)'), borderLeft: '3px solid ' + _carBd('#818cf8'), marginBottom: 14, fontSize: 12.5, color: _carFg('#e0e7ff'), lineHeight: 1.65 } },
            h('strong', null, '💼 Careers by Holland type. '),
            complete ? 'Your top three are listed first. ' : '',
            'These are sample careers, not complete lists. For depth + salary + education paths, check the linked O*NET pages for each.'
          ),

          orderedTypes.map(function(t, idx) {
            var type = TYPES[t];
            var isTop = complete && topThree.indexOf(t) !== -1;
            var cardBorder = '1px solid ' + _carBd(isTop ? type.color : '#1e293b');
            return h('div', { key: t, style: { padding: 14, borderRadius: 10, background: _carBg('#0f172a'), borderTop: cardBorder, borderRight: cardBorder, borderBottom: cardBorder, borderLeft: '4px solid ' + _carBd(type.color), marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' } },
                h('span', { 'aria-hidden': 'true', style: { fontSize: 22 } }, type.icon),
                h('span', { style: { fontSize: 15, fontWeight: 800, color: _carInk(type.color), flex: 1 } }, type.label + ' (' + t + ') — ' + type.shortName),
                isTop ? h('span', { style: { fontSize: 10, padding: '2px 8px', borderRadius: 4, background: _carHC ? '#000000' : '#312e81', border: '1px solid ' + _carBd(type.color), color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, letterSpacing: 0.5 } }, '★ YOUR CODE') : null,
                h('a', { href: 'https://www.onetonline.org/find/quick?s=' + t, target: '_blank', rel: 'noopener noreferrer',
                  style: { fontSize: 12, color: _carInk(type.color), textDecoration: 'underline', fontWeight: 700, display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 6px' } }, 'O*NET careers ↗')
              ),
              h('div', { style: { fontSize: 11, color: _carFg('#94a3b8'), marginBottom: 8, fontStyle: 'italic', lineHeight: 1.55 } }, type.summary),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                type.careers.map(function(c, ci) {
                  return h('a', { key: ci,
                    href: 'https://www.onetonline.org/find/quick?s=' + encodeURIComponent(c),
                    target: '_blank', rel: 'noopener noreferrer',
                    'aria-label': 'Look up ' + c + ' on O*NET',
                    style: { display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '8px 12px', borderRadius: 22, border: '1px solid ' + (_carHC ? '#ffff00' : type.color + '66'), background: _carBg('#0f172a'), color: _carFg('#cbd5e1'), textDecoration: 'none', fontSize: 12 } }, c + ' ↗');
                })
              )
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // CLUSTERS — 16 Career Clusters
      // ═══════════════════════════════════════════════════════════
      function renderClusters() {
        return h('div', null,
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(245,158,11,0.10)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 14, fontSize: 12.5, color: _carFg('#fde68a'), lineHeight: 1.65 } },
            h('strong', null, '🗂️ The 16 Career Clusters '),
            'are a federal framework from the US Department of Education. They group careers by industry rather than by personality type, and they connect directly to Career and Technical Education (CTE) pathways. Many high schools organize their CTE programs around these clusters.'
          ),

          // Filter clusters that match top Holland types
          complete ? h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #818cf8', marginBottom: 14 } },
            h('div', { style: { fontSize: 12, color: _carFg('#e0e7ff'), fontWeight: 800, marginBottom: 8 } }, '⭐ Clusters that connect to your Holland code (' + topThree.join('') + ')'),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
              CLUSTERS.filter(function(c) {
                return c.codes.some(function(code) { return topThree.indexOf(code) !== -1; });
              }).map(function(c) {
                return h('span', { key: c.id, style: { padding: '4px 10px', borderRadius: 14, background: 'rgba(129,140,248,0.18)', color: _carFg('#e0e7ff'), fontSize: 11.5, fontWeight: 700 } }, c.icon + ' ' + c.label);
              })
            )
          ) : null,

          h('div', { style: { fontSize: 11, color: _carFg('#94a3b8'), fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 } }, 'All 16 clusters'),

          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 8 } },
            CLUSTERS.map(function(c) {
              var matchesTop = complete && c.codes.some(function(code) { return topThree.indexOf(code) !== -1; });
              return h('div', { key: c.id, style: { padding: 12, borderRadius: 8, background: _carBg('#0f172a'), border: '1px solid ' + (matchesTop ? _carFg('#818cf8') : _carBg('#1e293b')) } },
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 } },
                  h('span', { style: { fontSize: 20 } }, c.icon),
                  h('span', { style: { fontSize: 13, fontWeight: 700, color: matchesTop ? _carFg('#e0e7ff') : _carFg('#e2e8f0'), flex: 1 } }, c.label),
                  matchesTop ? h('span', { style: { fontSize: 9, color: _carFg('#818cf8'), fontWeight: 800 } }, '★') : null
                ),
                h('div', { style: { fontSize: 11, color: _carFg('#94a3b8'), lineHeight: 1.55, marginBottom: 6 } }, c.blurb),
                h('div', { style: { display: 'flex', gap: 4, flexWrap: 'wrap' } },
                  c.codes.map(function(code) {
                    var type = TYPES[code];
                    return h('span', { key: code, style: { padding: '2px 6px', borderRadius: 4, background: _carHC ? '#000000' : type.color + '22', border: _carHC ? '1px solid #ffff00' : 'none', color: _carInk(type.color), fontSize: 10, fontWeight: 800, fontFamily: 'ui-monospace, monospace' } }, code);
                  })
                )
              );
            })
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // NEXT STEPS — concrete moves
      // ═══════════════════════════════════════════════════════════
      function renderNextSteps() {
        return h('div', null,
          h('div', { style: { padding: 14, borderRadius: 10, background: 'rgba(239,68,68,0.10)', borderTop: '1px solid rgba(239,68,68,0.3)', borderRight: '1px solid rgba(239,68,68,0.3)', borderBottom: '1px solid rgba(239,68,68,0.3)', borderLeft: '3px solid #ef4444', marginBottom: 14, fontSize: 13, color: _carFg('#fecaca'), lineHeight: 1.65 } },
            h('strong', null, '🚶 Small moves beat a perfect plan. '),
            'You do not need to pick a career today. You need ONE small move that gets you closer to knowing.'
          ),

          stepGroup('Within the next 2 weeks (no money needed)', _carFg('#22c55e'), [
            'Search "[a career you are curious about]" + day in the life on YouTube. Watch one video.',
            'Ask one adult what they do all day at work. Just listen.',
            'Look up the career on O*NET (onetonline.org) and write down two things that surprised you.',
            'Take the official O*NET Interest Profiler at mynextmove.org/explore/ip.',
            'Ask your school counselor what CTE / dual enrollment options your school has.'
          ]),

          stepGroup('Within the next 1-2 months', '#3b82f6', [
            'Schedule a 15-minute informational interview with someone in a career you are curious about.',
            'Job-shadow for a half day. Ask your counselor or family to help connect you.',
            'Try a free online course in a field you are curious about (Khan Academy, Coursera, edX have free options).',
            'Volunteer somewhere that does work you might enjoy.',
            'Talk to a senior at your high school who is going into the field.'
          ]),

          stepGroup('This year (if you are in high school or planning ahead)', '#a855f7', [
            'Look at the CTE programs at your school or your district\'s regional CTE center. Many start in 10th or 11th grade.',
            'Look at apprenticeships in your state. The US Department of Labor lists them at apprenticeship.gov.',
            'Look at certifications you could earn before graduation (medical assistant, IT, welding, EMT-Basic, etc.).',
            'Take a class outside your usual track if your schedule allows.',
            'Get a summer job in a field you might enjoy, even if it is entry-level.'
          ]),

          // Maine-specific note (Aaron is in Portland ME)
          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(34,197,94,0.10)', borderTop: '1px solid rgba(34,197,94,0.3)', borderRight: '1px solid rgba(34,197,94,0.3)', borderBottom: '1px solid rgba(34,197,94,0.3)', borderLeft: '3px solid #22c55e', marginBottom: 12, fontSize: 12.5, color: _carFg('#bbf7d0'), lineHeight: 1.65 } },
            h('strong', null, '🏔 If you are in Maine: '),
            'check out ',
            h('a', { href: 'https://www.maine.gov/doe/cte', target: '_blank', rel: 'noopener noreferrer', style: { color: _carFg('#86efac'), textDecoration: 'underline', fontWeight: 700 } }, 'Maine DOE Career and Technical Education ↗'),
            ' for the 27 CTE regional centers and high school programs across the state, including Portland Arts and Technology High School (PATHS) for the Greater Portland area. Maine has strong apprenticeship pipelines in skilled trades, healthcare, and IT.'
          ),

          // Cross-links to other AlloFlow tools
          h('div', { style: { padding: 14, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid #1e293b', borderRight: '1px solid #1e293b', borderBottom: '1px solid #1e293b', borderLeft: '3px solid #818cf8', marginBottom: 10 } },
            h('div', { style: { fontSize: 13, fontWeight: 800, color: _carFg('#e0e7ff'), marginBottom: 8 } }, '🔗 Pair this with other SEL Hub tools'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _carFg('#cbd5e1'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, h('strong', null, 'VIA Strengths'), ' — your signature character strengths point toward careers where you would thrive (a Social-type with the strength of "Honesty" might be drawn to teaching ethics; with "Bravery", firefighting or social work).'),
              h('li', null, h('strong', null, 'Values & Committed Action'), ' — values and interests are different. You can be Investigative AND value family closeness, which shapes which Investigative careers fit your life.'),
              h('li', null, h('strong', null, 'PATH'), ' — once you have a career direction, PATH walks you backward from the North Star to first steps.'),
              h('li', null, h('strong', null, 'One-Page Profile'), ' — bring your Holland code + a job-shadow reflection to your next IEP or family conversation about your future.')
            )
          ),

          softPointer()
        );
      }

      function stepGroup(title, color, items) {
        return h('div', { style: { padding: 14, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid ' + _carBd('#1e293b'), borderRight: '1px solid ' + _carBd('#1e293b'), borderBottom: '1px solid ' + _carBd('#1e293b'), borderLeft: '3px solid ' + _carBd(color), marginBottom: 10 } },
          h('div', { style: { fontSize: 13, fontWeight: 800, color: _carInk(color), marginBottom: 8 } }, title),
          h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _carFg('#e2e8f0'), fontSize: 13, lineHeight: 1.7 } },
            items.map(function(it, i) { return h('li', { key: i, style: { marginBottom: 4 } }, it); })
          )
        );
      }

      // ═══════════════════════════════════════════════════════════
      // 4-YEAR HIGH SCHOOL PLAN BUILDER (Grades 9–12 · Maine & PATHS)
      // ═══════════════════════════════════════════════════════════
      function renderFourYearPlan() {
        var plan = d.fourYearPlan || defaultFourYearPlan();
        var grades = plan.grades || cloneTemplateGrades('maine-paths-trades');

        function applyTemplate(tplId) {
          setCC({ fourYearPlan: { templateId: tplId, grades: cloneTemplateGrades(tplId) } });
          if (addToast) addToast('Loaded template: ' + MAINE_PLAN_TEMPLATES[tplId].label, 'success');
          announceCC('Loaded 4-year plan template ' + MAINE_PLAN_TEMPLATES[tplId].label);
        }

        function addCourse() {
          var title = String(courseDraft.title || '').trim();
          if (!title) return;
          var g = Number(courseDraft.grade) || 9;
          var nextGrades = Object.assign({}, grades);
          var gObj = nextGrades[g] || { courses: [], milestones: [] };
          var nextCourses = (gObj.courses || []).concat([{
            id: 'c-' + g + '-' + Date.now(),
            title: title,
            subject: courseDraft.subject || 'cte',
            credits: Number(courseDraft.credits) || 1
          }]);
          nextGrades[g] = Object.assign({}, gObj, { courses: nextCourses });
          setCC({
            fourYearPlan: Object.assign({}, plan, { grades: nextGrades }),
            _courseDraft: Object.assign({}, courseDraft, { title: '' })
          });
          announceCC('Added course ' + title + ' to Grade ' + g + '.');
        }

        function removeCourse(g, cid) {
          var nextGrades = Object.assign({}, grades);
          var gObj = nextGrades[g] || { courses: [], milestones: [] };
          nextGrades[g] = Object.assign({}, gObj, { courses: (gObj.courses || []).filter(function(c) { return c.id !== cid; }) });
          setCC({ fourYearPlan: Object.assign({}, plan, { grades: nextGrades }) });
        }

        function toggleMilestone(g, mid) {
          var nextGrades = Object.assign({}, grades);
          var gObj = nextGrades[g] || { courses: [], milestones: [] };
          nextGrades[g] = Object.assign({}, gObj, {
            milestones: (gObj.milestones || []).map(function(m) { return m.id === mid ? Object.assign({}, m, { done: !m.done }) : m; })
          });
          setCC({ fourYearPlan: Object.assign({}, plan, { grades: nextGrades }) });
        }

        function addMilestone() {
          var txt = String(msDraft.text || '').trim();
          if (!txt) return;
          var g = Number(msDraft.grade) || 9;
          var nextGrades = Object.assign({}, grades);
          var gObj = nextGrades[g] || { courses: [], milestones: [] };
          nextGrades[g] = Object.assign({}, gObj, {
            milestones: (gObj.milestones || []).concat([{ id: 'ms-' + g + '-' + Date.now(), text: txt, done: false }])
          });
          setCC({
            fourYearPlan: Object.assign({}, plan, { grades: nextGrades }),
            _msDraft: Object.assign({}, msDraft, { text: '' })
          });
        }

        var inputStyle = { minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + _carBd('#475569'), background: _carBg('#1e293b'), color: _carFg('#e2e8f0'), fontSize: 13 };

        return h('div', { 'data-testid': 'cc-4yr-plan' },
          h('div', { style: { padding: 14, borderRadius: 12, background: _carBg('#0f172a'), borderTop: '1px solid ' + _carBd('#334155'), borderRight: '1px solid ' + _carBd('#334155'), borderBottom: '1px solid ' + _carBd('#334155'), borderLeft: '4px solid ' + _carBd('#22c55e'), marginBottom: 14 } },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' } },
              h('div', { style: { flex: 1, minWidth: 220 } },
                h('h3', { style: { margin: '0 0 4px', fontSize: 17, fontWeight: 900, color: _carFg('#e0e7ff') } }, '📅 Maine 4-Year High School Plan Builder (Grades 9–12)'),
                h('div', { style: { fontSize: 12.5, color: _carFg('#cbd5e1'), lineHeight: 1.55 } }, 'Aligned to Maine graduation baselines (20+ credits) and PATHS CTE / Early College pathways. Always confirm exact school-specific requirements with your school counselor.')
              ),
              h('button', { type: 'button', 'data-testid': 'cc-export-plan-btn', onClick: downloadPlanResumeHtml,
                style: { minHeight: 44, padding: '10px 14px', borderRadius: 8, border: _carHC ? '2px solid #ffff00' : 'none', background: _carHC ? '#000000' : '#4338ca', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' } }, '🖨 Export Printable Plan (.html)')
            )
          ),

          // Starter pathway templates
          h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#334155'), marginBottom: 12 } },
            h('div', { style: { fontSize: 12, fontWeight: 800, color: _carFg('#a5b4fc'), marginBottom: 8 } }, 'Start from a Maine Pathway Template (optional — replaces draft courses):'),
            h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
              Object.keys(MAINE_PLAN_TEMPLATES).map(function(tid) {
                var tpl = MAINE_PLAN_TEMPLATES[tid];
                var active = plan.templateId === tid;
                return h('button', {
                  key: tid, type: 'button', 'data-testid': 'cc-template-' + tid,
                  'aria-pressed': active,
                  onClick: function() { applyTemplate(tid); },
                  style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: (_carHC ? '2px' : '1px') + ' solid ' + _carBd(active ? '#818cf8' : '#475569'),
                    background: active ? (_carHC ? '#000000' : (_carL ? '#e0e7ff' : '#312e81')) : _carBg('#1e293b'),
                    color: active ? (_carHC ? '#ffff00' : (_carL ? '#3730a3' : '#ffffff')) : _carFg('#cbd5e1'), fontSize: 12, fontWeight: 700, cursor: 'pointer' }
                }, tpl.label);
              })
            )
          ),

          // Credit progress tracker
          h('div', { 'data-testid': 'cc-credit-summary', style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#334155'), marginBottom: 14 } },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 } },
              h('span', { style: { fontSize: 13, fontWeight: 800, color: _carFg('#e0e7ff') } }, 'Maine Graduation Credit Check'),
              h('span', { 'data-testid': 'cc-total-credits', style: { fontSize: 13, fontWeight: 900, color: _carInk(creditSummary.total >= 20 ? '#22c55e' : '#f59e0b') } }, creditSummary.total + ' / 20+ Credits Planned')
            ),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 6 } },
              creditSummary.requirements.map(function(r) {
                return h('div', { key: r.id, style: { padding: 8, borderRadius: 8, background: _carBg('#1e293b'), border: '1px solid ' + _carBd(r.met ? '#22c55e' : '#334155') } },
                  h('div', { style: { fontSize: 11.5, fontWeight: 700, color: _carFg('#e2e8f0') } }, r.label),
                  h('div', { style: { fontSize: 12, fontWeight: 800, color: _carInk(r.met ? '#22c55e' : '#f59e0b'), marginTop: 2 } }, r.plannedCredits + ' / ' + r.minCredits + (r.met ? ' ✓ On track' : ' planned'))
                );
              })
            )
          ),

          // Add Course Bar
          h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#334155'), marginBottom: 14 } },
            h('div', { style: { fontSize: 12.5, fontWeight: 800, color: _carFg('#a5b4fc'), marginBottom: 8 } }, '＋ Add a Course, PATHS CTE Block, or Early College Class'),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' } },
              h('select', { 'aria-label': 'Select grade for new course', 'data-testid': 'cc-add-course-grade', value: String(courseDraft.grade),
                onChange: function(ev) { setCourseDraft(Object.assign({}, courseDraft, { grade: Number(ev.target.value) })); }, style: inputStyle },
                [9, 10, 11, 12].map(function(g) { return h('option', { key: 'cg-' + g, value: String(g) }, 'Grade ' + g); })
              ),
              h('input', { type: 'text', 'aria-label': 'Course title', 'data-testid': 'cc-add-course-title', placeholder: 'e.g., PATHS Welding, AP Bio, SMCC Intro to Psych…',
                value: courseDraft.title, onChange: function(ev) { setCourseDraft(Object.assign({}, courseDraft, { title: ev.target.value })); },
                style: Object.assign({ flex: 1, minWidth: 200 }, inputStyle) }),
              h('select', { 'aria-label': 'Subject area', 'data-testid': 'cc-add-course-subject', value: courseDraft.subject,
                onChange: function(ev) { setCourseDraft(Object.assign({}, courseDraft, { subject: ev.target.value })); }, style: inputStyle },
                MAINE_GRAD_REQUIREMENTS.map(function(r) { return h('option', { key: 'cs-' + r.id, value: r.id }, r.label); })
              ),
              h('select', { 'aria-label': 'Credits', 'data-testid': 'cc-add-course-credits', value: String(courseDraft.credits),
                onChange: function(ev) { setCourseDraft(Object.assign({}, courseDraft, { credits: Number(ev.target.value) })); }, style: inputStyle },
                [0.5, 1, 2, 3, 4].map(function(cr) { return h('option', { key: 'ccr-' + cr, value: String(cr) }, cr + ' cr'); })
              ),
              h('button', { type: 'button', 'data-testid': 'cc-add-course-submit', onClick: addCourse,
                style: { minHeight: 44, padding: '8px 16px', borderRadius: 8, border: _carHC ? '2px solid #ffff00' : 'none', background: _carHC ? '#000000' : '#15803d', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, fontSize: 13, cursor: 'pointer' } }, 'Add Course')
            )
          ),

          // 4 Grade Columns
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 12, marginBottom: 14 } },
            [9, 10, 11, 12].map(function(g) {
              var gObj = grades[g] || { courses: [], milestones: [] };
              return h('div', { key: 'grade-col-' + g, 'data-testid': 'cc-grade-' + g, style: { padding: 14, borderRadius: 12, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#334155') } },
                h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 } },
                  h('h4', { style: { margin: 0, fontSize: 15, fontWeight: 900, color: _carFg('#e0e7ff') } }, 'Grade ' + g),
                  h('span', { style: { fontSize: 12, fontWeight: 800, color: _carFg('#a5b4fc') } }, (creditSummary.byGrade[g] || 0) + ' credits')
                ),
                (gObj.courses || []).map(function(c) {
                  return h('div', { key: c.id, style: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, background: _carBg('#1e293b'), border: '1px solid ' + _carBd('#334155'), marginBottom: 6 } },
                    h('div', { style: { flex: 1, minWidth: 0 } },
                      h('div', { style: { fontSize: 12.5, fontWeight: 700, color: _carFg('#e2e8f0') } }, c.title),
                      h('div', { style: { fontSize: 11, color: _carFg('#94a3b8') } }, String(c.subject || 'cte').toUpperCase() + ' · ' + c.credits + ' cr')
                    ),
                    h('button', { type: 'button', onClick: function() { removeCourse(g, c.id); }, 'aria-label': 'Remove ' + c.title + ' from Grade ' + g,
                      style: { minWidth: 36, minHeight: 36, borderRadius: 6, border: '1px solid ' + _carBd('#475569'), background: 'transparent', color: _carFg('#cbd5e1'), cursor: 'pointer', fontSize: 12, fontWeight: 700 } }, '✕')
                  );
                }),
                h('div', { style: { fontSize: 11, fontWeight: 800, color: _carFg('#94a3b8'), textTransform: 'uppercase', marginTop: 10, marginBottom: 6 } }, 'Grade ' + g + ' Milestones'),
                (gObj.milestones || []).map(function(m) {
                  return h('button', {
                    key: m.id, type: 'button', role: 'checkbox', 'aria-checked': !!m.done,
                    onClick: function() { toggleMilestone(g, m.id); },
                    style: { width: '100%', textAlign: 'left', minHeight: 40, padding: '6px 8px', borderRadius: 6, border: '1px solid ' + _carBd(m.done ? '#22c55e' : '#334155'),
                      background: _carBg('#1e293b'), color: _carFg('#e2e8f0'), cursor: 'pointer', fontSize: 12, marginBottom: 4, display: 'flex', gap: 6, alignItems: 'flex-start' }
                  },
                    h('span', { 'aria-hidden': 'true', style: { fontWeight: 900, color: _carInk(m.done ? '#22c55e' : '#94a3b8') } }, m.done ? '☑' : '☐'),
                    h('span', { style: { textDecoration: m.done ? 'line-through' : 'none' } }, m.text)
                  );
                })
              );
            })
          ),

          // Add custom milestone
          h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#334155'), marginBottom: 12 } },
            h('div', { style: { fontSize: 12, fontWeight: 800, color: _carFg('#a5b4fc'), marginBottom: 6 } }, '＋ Add a Personal Grade Milestone'),
            h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              h('select', { 'aria-label': 'Grade for new milestone', value: String(msDraft.grade),
                onChange: function(ev) { setMsDraft(Object.assign({}, msDraft, { grade: Number(ev.target.value) })); }, style: inputStyle },
                [9, 10, 11, 12].map(function(g) { return h('option', { key: 'mg-' + g, value: String(g) }, 'Grade ' + g); })
              ),
              h('input', { type: 'text', 'aria-label': 'Milestone description', placeholder: 'e.g., Shadow a marine electrician in Portland…',
                value: msDraft.text, onChange: function(ev) { setMsDraft(Object.assign({}, msDraft, { text: ev.target.value })); },
                style: Object.assign({ flex: 1, minWidth: 200 }, inputStyle) }),
              h('button', { type: 'button', onClick: addMilestone,
                style: { minHeight: 44, padding: '8px 14px', borderRadius: 8, border: _carHC ? '2px solid #ffff00' : 'none', background: _carHC ? '#000000' : '#4338ca', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' } }, 'Add Milestone')
            )
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // MAINE POSTSECONDARY, TRADE & APPRENTICESHIP PATHWAYS DIRECTORY
      // ═══════════════════════════════════════════════════════════
      function renderMainePathways() {
        function toggleSavedPathway(id) {
          var current = Array.isArray(d.savedPathways) ? d.savedPathways : [];
          var exists = current.indexOf(id) !== -1;
          var next = exists ? current.filter(function(x) { return x !== id; }) : current.concat([id]);
          setCC({ savedPathways: next });
          announceCC(exists ? 'Removed pathway from saved plan.' : 'Bookmarked pathway to your plan.');
        }

        var list = filterMainePathways({
          category: pathFilter.category,
          query: pathFilter.query,
          codes: (pathFilter.matchCode && complete) ? topThree : []
        });
        if (complete) {
          var rankedIds = matchPathwaysForCodes(topThree).map(function(p) { return p.id; });
          list = list.slice().sort(function(a, b) { return rankedIds.indexOf(a.id) - rankedIds.indexOf(b.id); });
        }

        var inputStyle = { minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + _carBd('#475569'), background: _carBg('#1e293b'), color: _carFg('#e2e8f0'), fontSize: 13 };

        return h('div', { 'data-testid': 'cc-maine-pathways' },
          h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid ' + _carBd('#334155'), borderRight: '1px solid ' + _carBd('#334155'), borderBottom: '1px solid ' + _carBd('#334155'), borderLeft: '4px solid ' + _carBd('#f59e0b'), marginBottom: 12, fontSize: 12.5, color: _carFg('#fde68a'), lineHeight: 1.6 } },
            h('strong', null, '🏔️ General Planning Guidance (Offline Directory — No Live External Scraping): '),
            'Explore Maine Free Community College (SMCC & MCCS), USM, UMaine System, PATHS CTE, Registered Maine Apprenticeships, Maine Trades/Marine/Healthcare/Clean Energy, and Workforce/Military routes. Always confirm current tuition, deadlines, and admission rules directly with each program or your school counselor.'
          ),

          h('div', { style: { display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' } },
            h('input', { type: 'search', 'aria-label': 'Search Maine pathways', 'data-testid': 'cc-pathway-search',
              placeholder: 'Search SMCC, PATHS, welding, nursing, clean energy…',
              value: pathFilter.query,
              onChange: function(ev) { setPathFilter(Object.assign({}, pathFilter, { query: ev.target.value })); },
              style: Object.assign({ flex: 1, minWidth: 200 }, inputStyle) }),
            h('select', { 'aria-label': 'Filter Maine pathways by category', 'data-testid': 'cc-pathway-category',
              value: pathFilter.category,
              onChange: function(ev) { setPathFilter(Object.assign({}, pathFilter, { category: ev.target.value })); },
              style: inputStyle },
              h('option', { value: '' }, 'All Maine Pathways (' + MAINE_PATHWAYS.length + ')'),
              MAINE_PATHWAY_CATEGORIES.map(function(cat) {
                return h('option', { key: cat.id, value: cat.id }, cat.label);
              })
            ),
            complete ? h('button', {
              type: 'button', 'data-testid': 'cc-pathway-match-toggle', 'aria-pressed': pathFilter.matchCode,
              onClick: function() { setPathFilter(Object.assign({}, pathFilter, { matchCode: !pathFilter.matchCode })); },
              style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: (_carHC ? '2px' : '1px') + ' solid ' + _carBd(pathFilter.matchCode ? '#818cf8' : '#475569'),
                background: pathFilter.matchCode ? (_carHC ? '#000000' : '#4338ca') : _carBg('#1e293b'),
                color: pathFilter.matchCode ? (_carHC ? '#ffff00' : '#ffffff') : _carFg('#e2e8f0'), fontSize: 12, fontWeight: 700, cursor: 'pointer' }
            }, '★ Match my ' + topThree.join('') + ' code') : null
          ),

          h('div', { style: { fontSize: 12, color: _carFg('#94a3b8'), marginBottom: 10 }, role: 'status', 'aria-live': 'polite' },
            'Showing ' + list.length + ' of ' + MAINE_PATHWAYS.length + ' Maine pathways · ' + d.savedPathways.length + ' bookmarked to your plan'
          ),

          list.map(function(p) {
            var isSaved = d.savedPathways.indexOf(p.id) !== -1;
            var matchesUser = complete && p.codes.some(function(c) { return topThree.indexOf(c) !== -1; });
            return h('div', { key: p.id, 'data-testid': 'cc-pathway-card-' + p.id,
              style: { padding: 14, borderRadius: 12, background: _carBg('#0f172a'), border: '1px solid ' + _carBd(isSaved ? '#22c55e' : (matchesUser ? '#818cf8' : '#334155')), marginBottom: 10 } },
              h('div', { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 6 } },
                h('div', { style: { flex: 1, minWidth: 220 } },
                  h('div', { style: { fontSize: 15, fontWeight: 900, color: _carFg('#e0e7ff') } }, p.title),
                  h('div', { style: { fontSize: 12, color: _carFg('#a5b4fc'), marginTop: 2 } }, '📍 ' + p.location + ' · ⏱ ' + p.duration)
                ),
                h('button', {
                  type: 'button', 'data-testid': 'cc-bookmark-' + p.id, 'aria-pressed': isSaved,
                  onClick: function() { toggleSavedPathway(p.id); },
                  style: { minHeight: 44, padding: '8px 12px', borderRadius: 8, border: (_carHC ? '2px' : '1px') + ' solid ' + _carBd(isSaved ? '#22c55e' : '#475569'),
                    background: isSaved ? (_carHC ? '#ffff00' : '#15803d') : _carBg('#1e293b'),
                    color: isSaved ? (_carHC ? '#000000' : '#ffffff') : _carFg('#e2e8f0'), fontSize: 12, fontWeight: 800, cursor: 'pointer' }
                }, isSaved ? '★ Saved to Plan' : '☆ Save to Plan')
              ),
              h('p', { style: { margin: '0 0 8px', fontSize: 13, color: _carFg('#e2e8f0'), lineHeight: 1.55 } }, p.summary),
              h('div', { style: { fontSize: 12, color: _carFg('#cbd5e1'), marginBottom: 6, lineHeight: 1.5 } },
                h('strong', null, 'Cost & Aid Note: '), p.costGuidance
              ),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 } },
                p.codes.map(function(code) {
                  return h('span', { key: p.id + '-code-' + code, style: { padding: '2px 7px', borderRadius: 4, background: _carBg('#1e293b'), border: '1px solid ' + _carBd(TYPES[code].color), color: _carInk(TYPES[code].color), fontSize: 11, fontWeight: 800 } }, code + ' · ' + TYPES[code].label);
                }),
                (p.credentials || []).slice(0, 4).map(function(cr) {
                  return h('span', { key: p.id + '-cr-' + cr, style: { padding: '2px 8px', borderRadius: 12, background: _carBg('#1e293b'), border: '1px solid ' + _carBd('#334155'), color: _carFg('#cbd5e1'), fontSize: 11 } }, cr);
                })
              ),
              h('div', { style: { fontSize: 12, color: _carFg('#bbf7d0'), fontWeight: 700 } }, '→ Next step: ' + p.nextAction)
            );
          }),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // FAFSA / SCHOLARSHIP / APPLICATION READINESS + STUDENT RESUME
      // ═══════════════════════════════════════════════════════════
      function renderReadinessAndResume() {
        var checks = d.readinessChecks || {};
        var resume = Object.assign(defaultResume(), d.resume || {});
        var doneCount = READINESS_ITEMS.filter(function(it) { return !!checks[it.id]; }).length;
        var pct = Math.round((doneCount / READINESS_ITEMS.length) * 100);

        function toggleReadiness(id) {
          var next = Object.assign({}, checks);
          next[id] = !next[id];
          setCC({ readinessChecks: next });
        }
        function setResumeField(field, val) {
          var next = Object.assign({}, resume);
          next[field] = val;
          setCC({ resume: next });
        }

        var inputStyle = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + _carBd('#475569'), background: _carBg('#1e293b'), color: _carFg('#e2e8f0'), fontSize: 13 };
        var areaStyle = { width: '100%', minHeight: 68, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + _carBd('#475569'), background: _carBg('#1e293b'), color: _carFg('#e2e8f0'), fontSize: 13, fontFamily: 'inherit' };

        function checklistGroup(title, groupKey) {
          return h('div', { style: { padding: 14, borderRadius: 12, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#334155'), marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', fontSize: 15, fontWeight: 900, color: _carFg('#e0e7ff') } }, title),
            READINESS_ITEMS.filter(function(it) { return it.group === groupKey; }).map(function(it) {
              var checked = !!checks[it.id];
              return h('button', {
                key: it.id, type: 'button', role: 'checkbox', 'aria-checked': checked, 'data-testid': 'cc-check-' + it.id,
                onClick: function() { toggleReadiness(it.id); },
                style: { width: '100%', textAlign: 'left', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + _carBd(checked ? '#22c55e' : '#334155'),
                  background: _carBg('#1e293b'), color: _carFg('#e2e8f0'), cursor: 'pointer', fontSize: 12.5, marginBottom: 6, display: 'flex', gap: 8, alignItems: 'flex-start' }
              },
                h('span', { 'aria-hidden': 'true', style: { fontWeight: 900, color: _carInk(checked ? '#22c55e' : '#94a3b8') } }, checked ? '☑' : '☐'),
                h('span', { style: { textDecoration: checked ? 'line-through' : 'none', lineHeight: 1.5 } }, it.label)
              );
            })
          );
        }

        return h('div', { 'data-testid': 'cc-readiness-resume' },
          h('div', { 'data-testid': 'cc-counselor-boundary-note', style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), borderTop: '1px solid ' + _carBd('#334155'), borderRight: '1px solid ' + _carBd('#334155'), borderBottom: '1px solid ' + _carBd('#334155'), borderLeft: '4px solid ' + _carBd('#f59e0b'), marginBottom: 14, fontSize: 12.5, color: _carFg('#fde68a'), lineHeight: 1.6 } },
            h('strong', null, '📌 Honest Planning Scope: '),
            'Use this checklist and resume builder to prepare locally at your own pace. Official college applications (Common App), official transcripts, school profiles, and counselor eDocs remain managed by your school counselors and Infinite Campus.'
          ),

          // Progress bar
          h('div', { style: { padding: 12, borderRadius: 10, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#334155'), marginBottom: 12 } },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 } },
              h('span', { style: { fontSize: 13, fontWeight: 800, color: _carFg('#e0e7ff') } }, 'Readiness Progress'),
              h('span', { 'data-testid': 'cc-readiness-count', style: { fontSize: 12.5, fontWeight: 800, color: _carFg('#a5b4fc') } }, doneCount + ' / ' + READINESS_ITEMS.length + ' (' + pct + '%)')
            ),
            h('div', { style: { height: 8, borderRadius: 4, background: _carBg('#1e293b'), overflow: 'hidden' }, role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-label': 'FAFSA and application readiness progress' },
              h('div', { style: { height: '100%', width: pct + '%', background: _carHC ? '#ffff00' : '#4f46e5' } })
            )
          ),

          checklistGroup('💰 FAFSA & Financial Aid Readiness (Maine & FAME)', 'aid'),
          checklistGroup('📝 Applications, PATHS CTE & Transition Readiness', 'apps'),

          // Student Resume Builder
          h('div', { style: { padding: 16, borderRadius: 12, background: _carBg('#0f172a'), border: '1px solid ' + _carBd('#334155'), marginBottom: 14 } },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 } },
              h('h3', { style: { margin: 0, fontSize: 16, fontWeight: 900, color: _carFg('#e0e7ff') } }, '📄 Student Resume Builder (Zero-PII Local Draft)'),
              h('button', { type: 'button', 'data-testid': 'cc-export-resume-btn', onClick: downloadPlanResumeHtml,
                style: { minHeight: 44, padding: '10px 14px', borderRadius: 8, border: _carHC ? '2px solid #ffff00' : 'none', background: _carHC ? '#000000' : '#4338ca', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' } }, '🖨 Download Zero-Script Resume & Plan (.html)')
            ),
            h('div', { style: { fontSize: 12, color: _carFg('#94a3b8'), marginBottom: 12 } }, 'Privacy reminder: Do not type Social Security numbers, home street addresses, or private ID numbers. Everything stays locally in your browser until you export.'),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10, marginBottom: 10 } },
              h('div', null,
                h('label', { htmlFor: 'cc-res-name', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _carFg('#cbd5e1'), marginBottom: 4 } }, 'Display Name or Initials (optional)'),
                h('input', { id: 'cc-res-name', 'data-testid': 'cc-res-name', type: 'text', value: resume.displayName, placeholder: 'e.g., A. M. or Student Name',
                  onChange: function(ev) { setResumeField('displayName', ev.target.value); }, style: inputStyle })
              ),
              h('div', null,
                h('label', { htmlFor: 'cc-res-grad', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _carFg('#cbd5e1'), marginBottom: 4 } }, 'Expected Graduation Year'),
                h('input', { id: 'cc-res-grad', type: 'text', value: resume.gradYear, placeholder: 'e.g., 2028',
                  onChange: function(ev) { setResumeField('gradYear', ev.target.value); }, style: inputStyle })
              )
            ),
            h('div', { style: { marginBottom: 10 } },
              h('label', { htmlFor: 'cc-res-goal', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _carFg('#cbd5e1'), marginBottom: 4 } }, 'Postsecondary / Career Goal'),
              h('input', { id: 'cc-res-goal', 'data-testid': 'cc-res-goal', type: 'text', value: resume.targetGoal, placeholder: 'e.g., Registered Electrical Apprenticeship or SMCC Nursing -> USM BSN',
                onChange: function(ev) { setResumeField('targetGoal', ev.target.value); }, style: inputStyle })
            ),
            h('div', { style: { marginBottom: 10 } },
              h('label', { htmlFor: 'cc-res-langs', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _carFg('#cbd5e1'), marginBottom: 4 } }, 'Languages Spoken (Multilingual Strength!)'),
              h('input', { id: 'cc-res-langs', type: 'text', value: resume.languages, placeholder: 'e.g., English, Somali, Arabic / Portuguese / French / Spanish…',
                onChange: function(ev) { setResumeField('languages', ev.target.value); }, style: inputStyle })
            ),
            h('div', { style: { marginBottom: 10 } },
              h('label', { htmlFor: 'cc-res-edu', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _carFg('#cbd5e1'), marginBottom: 4 } }, 'Education, PATHS CTE & Dual Enrollment'),
              h('textarea', { id: 'cc-res-edu', value: resume.education, onChange: function(ev) { setResumeField('education', ev.target.value); }, style: areaStyle })
            ),
            h('div', { style: { marginBottom: 10 } },
              h('label', { htmlFor: 'cc-res-exp', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _carFg('#cbd5e1'), marginBottom: 4 } }, 'Work, Volunteering & Family/Community Responsibilities'),
              h('textarea', { id: 'cc-res-exp', value: resume.experience, placeholder: 'Jobs, summer camps, helping translate for community events, tutoring, youth sports…',
                onChange: function(ev) { setResumeField('experience', ev.target.value); }, style: areaStyle })
            ),
            h('div', { style: { marginBottom: 10 } },
              h('label', { htmlFor: 'cc-res-skills', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _carFg('#cbd5e1'), marginBottom: 4 } }, 'Skills & Industry Certifications'),
              h('textarea', { id: 'cc-res-skills', value: resume.skills, placeholder: 'e.g., OSHA-10, CPR/First Aid, CNA, ServSafe, CAD, Python, Customer Service…',
                onChange: function(ev) { setResumeField('skills', ev.target.value); }, style: areaStyle })
            ),
            h('div', null,
              h('label', { htmlFor: 'cc-res-act', style: { display: 'block', fontSize: 12, fontWeight: 700, color: _carFg('#cbd5e1'), marginBottom: 4 } }, 'Clubs, Athletics, Arts & Honors'),
              h('textarea', { id: 'cc-res-act', value: resume.activities, placeholder: 'Robotics, Soccer, Band/Choir, Multilingual Student Union, Honor Roll…',
                onChange: function(ev) { setResumeField('activities', ev.target.value); }, style: areaStyle })
            )
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // PRINT
      // ═══════════════════════════════════════════════════════════
      function renderPrintView() {
        return h('div', null,
          h('div', { className: 'no-print', style: { display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: 12, background: _carHC ? '#000000' : (_carL ? '#eef2ff' : 'rgba(129,140,248,0.10)'), borderRadius: 8, border: '1px solid ' + (_carHC ? '#ffff00' : 'rgba(129,140,248,0.3)') } },
            h('div', { style: { flex: 1, minWidth: 200, fontSize: 12.5, color: _carFg('#e0e7ff'), lineHeight: 1.55 } },
              h('strong', null, '🖨 Print & Zero-Script HTML Export. '),
              'Print this page or download a standalone zero-script HTML Student Resume & 4-Year Plan to share with your family or counselor.'),
            h('button', { type: 'button', 'data-testid': 'cc-print-export-html', onClick: downloadPlanResumeHtml, style: { minHeight: 44, padding: '10px 16px', borderRadius: 8, border: _carHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _carHC ? '#000000' : '#15803d', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, fontSize: 13 } }, '⇩ Export Zero-Script Resume & 4-Yr Plan (.html)'),
            h('button', { type: 'button', onClick: printNow, style: { minHeight: 44, padding: '10px 18px', borderRadius: 8, border: _carHC ? '2px solid #ffff00' : 'none', cursor: 'pointer', background: _carHC ? '#000000' : 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)', color: _carHC ? '#ffff00' : '#ffffff', fontWeight: 800, fontSize: 13 } }, '🖨 Print / Save as PDF'),
            h('button', { type: 'button', onClick: function() { goto('home'); }, 'aria-label': __alloT('sel.careercompass.a11y_back', "Back"),
              style: { minHeight: 44, padding: '10px 18px', borderRadius: 8, border: '1px solid ' + _carBd('#475569'), background: _carBg('#1e293b'), color: _carFg('#cbd5e1'), cursor: 'pointer', fontWeight: 700, fontSize: 13 } }, '← Back')
          ),

          h('div', {
            id: 'cc-print-region',
            style: { maxWidth: 760, margin: '0 auto', padding: 32, background: _carBg('#fff'), color: _carFg('#0f172a'), borderRadius: 8, border: '1px solid ' + _carBd('#cbd5e1'), fontFamily: '"Helvetica Neue", Arial, sans-serif' }
          },
            h('style', null,
              '@media print { body * { visibility: hidden !important; } ' +
              '#cc-print-region, #cc-print-region * { visibility: visible !important; background: #fff !important; color: #0f172a !important; border-color: #cbd5e1 !important; } ' +
              '#cc-print-region { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; border: none !important; padding: 0 !important; } ' +
              '.no-print { display: none !important; } ' +
              '@page { margin: 0.5in; } }'
            ),

            h('div', { style: { paddingBottom: 14, marginBottom: 20, borderBottom: '3px solid #4f46e5' } },
              h('div', { style: { fontSize: 10, color: _carFg('#64748b'), textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, marginBottom: 2 } }, 'Career Compass · Holland RIASEC'),
              h('h1', { style: { margin: 0, fontSize: 26, fontWeight: 900 } }, complete ? 'My Holland code: ' + topThree.join('') : 'My Career Compass'),
              d.lastUpdated ? h('div', { style: { fontSize: 12, color: _carFg('#475569'), marginTop: 4 } }, 'Updated ' + d.lastUpdated) : null
            ),

            complete ? h('div', null,
              // Top 3 with descriptions
              h('div', { style: { marginBottom: 18 } },
                h('div', { style: { fontSize: 10, color: _carFg('#64748b'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 800, marginBottom: 6 } }, 'My top three Holland types'),
                topThree.map(function(t, i) {
                  var type = TYPES[t];
                  return h('div', { key: t, style: { marginBottom: 10, padding: 10, borderLeft: '3px solid ' + type.color, background: _carBg('#f8fafc') } },
                    h('div', { style: { fontSize: 13, fontWeight: 800, color: _carFg('#0f172a'), marginBottom: 4 } }, '#' + (i + 1) + '  ' + type.label + ' (' + t + ') — ' + type.shortName),
                    h('div', { style: { fontSize: 12, color: _carFg('#0f172a'), lineHeight: 1.6, marginBottom: 4 } }, type.summary),
                    h('div', { style: { fontSize: 12, color: _carFg('#475569'), lineHeight: 1.6, fontStyle: 'italic' } }, type.atWork)
                  );
                })
              ),

              // Sample careers
              h('div', { style: { marginBottom: 18, pageBreakInside: 'avoid' } },
                h('div', { style: { fontSize: 10, color: _carFg('#64748b'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 800, marginBottom: 6 } }, 'Sample careers in my top three types'),
                topThree.map(function(t) {
                  var type = TYPES[t];
                  return h('div', { key: t, style: { marginBottom: 10 } },
                    h('div', { style: { fontSize: 12, fontWeight: 800, color: type.color, marginBottom: 4 } }, type.label + ' (' + t + ')'),
                    h('div', { style: { fontSize: 12, color: _carFg('#0f172a'), lineHeight: 1.7 } }, type.careers.slice(0, 10).join('  ·  '))
                  );
                })
              ),

              // All six scores
              h('div', { style: { marginBottom: 18 } },
                h('div', { style: { fontSize: 10, color: _carFg('#64748b'), textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 800, marginBottom: 6 } }, 'All six type scores'),
                h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _carFg('#0f172a'), fontSize: 13, lineHeight: 1.7 } },
                  ranking.map(function(t) {
                    var type = TYPES[t];
                    return h('li', { key: t },
                      h('strong', null, type.label + ' (' + t + ')'),
                      ': ' + (scores[t] > 0 ? '+' : '') + scores[t]
                    );
                  })
                )
              )
            ) : h('div', { style: { padding: 14, fontSize: 12, color: _carFg('#475569'), fontStyle: 'italic' } }, 'Self-check not complete yet.'),

            h('div', { style: { marginTop: 20, paddingTop: 12, borderTop: '1px solid #cbd5e1', fontSize: 10, color: _carFg('#475569'), textAlign: 'center', lineHeight: 1.5 } },
              'Holland\'s RIASEC framework + Maine 4-Year Plan (' + creditSummary.total + ' credits planned, ' + d.savedPathways.length + ' saved pathways). Official Common App applications and official transcripts remain managed by school counselors and Infinite Campus. ',
              'Created with AlloFlow SEL Hub.'
            )
          ),

          softPointer()
        );
      }

      // ═══════════════════════════════════════════════════════════
      // ABOUT
      // ═══════════════════════════════════════════════════════════
      function renderAbout() {
        return h('div', null,
          (window.SelHubStandards && window.SelHubStandards.render ? window.SelHubStandards.render('careerCompass', h, ctx) : null),

          // Authoritative pointer
          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(129,140,248,0.10)', borderTop: '1px solid rgba(129,140,248,0.4)', borderRight: '1px solid rgba(129,140,248,0.4)', borderBottom: '1px solid rgba(129,140,248,0.4)', borderLeft: '4px solid #818cf8', marginBottom: 14 } },
            h('h3', { style: { margin: '0 0 8px', color: _carFg('#e0e7ff'), fontSize: 16 } }, '🔗 The authoritative version'),
            h('p', { style: { margin: 0, color: _carFg('#cbd5e1'), fontSize: 13.5, lineHeight: 1.7 } },
              'The US Department of Labor publishes the ',
              h('a', { href: 'https://www.mynextmove.org/explore/ip', target: '_blank', rel: 'noopener noreferrer',
                style: { color: _carFg('#bfdbfe'), textDecoration: 'underline', fontWeight: 800 } }, 'O*NET Interest Profiler at mynextmove.org ↗'),
              ', a validated 60-item Holland RIASEC assessment connected to the O*NET database of ~1000 careers (with education paths, salary, and growth projections). It is free, public-domain, and the gold standard. This Career Compass tool is a 36-item screener built on the same Holland framework as an entry point; for depth, go to O*NET.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _carBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _carFg('#a5b4fc'), fontSize: 16 } }, 'What this tool is'),
            h('p', { style: { margin: '0 0 10px', color: _carFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'Career Compass uses Holland\'s RIASEC framework: a system that organizes work interests into six types (Realistic, Investigative, Artistic, Social, Enterprising, Conventional). The 36-item self-check gives you a top-three Holland code, the standard format for matching to careers in the O*NET database and most US career-counseling practice.'
            ),
            h('p', { style: { margin: 0, color: _carFg('#e2e8f0'), fontSize: 13.5, lineHeight: 1.7 } },
              'The premise: career exploration starts with what activities you would enjoy, not with job titles. Two people with the same Holland code can end up in very different careers, but they tend to share something about HOW they like to work.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _carBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _carFg('#a5b4fc'), fontSize: 16 } }, 'Where Holland\'s framework comes from'),
            h('p', { style: { margin: 0, color: _carFg('#cbd5e1'), fontSize: 13, lineHeight: 1.7 } },
              'John L. Holland was a psychologist who had worked as a US Army classification interviewer and who, between the 1950s and 1990s, developed what became the most widely used vocational interest framework in the world. His core claim: people are happier and more successful in work environments that match their interests, and both people and work environments can be described using the same six types. The framework has been studied for decades with millions of people taking interest inventories. It fits best in the US, where it was built, and less neatly in some other cultures. It is the basis of nearly every modern career-interest assessment, including the US Department of Labor\'s official O*NET Interest Profiler.'
            )
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: _carBg('#0f172a'), border: '1px solid #1e293b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _carFg('#a5b4fc'), fontSize: 16 } }, '📚 Sources and learn more'),
            h('div', { style: { fontSize: 12, color: _carFg('#94a3b8'), marginBottom: 10, lineHeight: 1.55 } }, 'Authoritative resources for career exploration.'),
            sourceCard('O*NET Online (US Department of Labor)', 'onetonline.org', 'The definitive US career database. ~1000 careers, all linked to Holland codes, education paths, salary, growth. Public domain.', 'https://www.onetonline.org/'),
            sourceCard('My Next Move (O*NET Interest Profiler)', 'mynextmove.org/explore/ip', 'The free, validated 60-item Interest Profiler. Take this for your authoritative Holland code.', 'https://www.mynextmove.org/explore/ip'),
            sourceCard('Holland, J. L. (1997)', 'Making Vocational Choices: A Theory of Vocational Personalities and Work Environments (3rd ed.), Psychological Assessment Resources', 'The standard text on Holland\'s framework. Foundational.', null),
            sourceCard('CareerOneStop (US Department of Labor)', 'careeronestop.org', 'Free portal to careers, training programs, and apprenticeships. Spanish + English.', 'https://www.careeronestop.org/'),
            sourceCard('BLS Occupational Outlook Handbook', 'bls.gov/ooh', 'US Bureau of Labor Statistics handbook. Each career with detailed pay, growth, education, day-in-the-life. Public domain.', 'https://www.bls.gov/ooh/'),
            sourceCard('Advance CTE — Career Clusters', 'careertech.org/career-clusters', 'The 16 federal Career Clusters framework. Public domain.', 'https://careertech.org/career-clusters/'),
            sourceCard('Apprenticeship.gov (US DOL)', 'apprenticeship.gov', 'Find registered apprenticeships across the US. Free public resource.', 'https://www.apprenticeship.gov/')
          ),

          h('div', { style: { padding: 16, borderRadius: 12, background: 'rgba(245,158,11,0.08)', borderTop: '1px solid rgba(245,158,11,0.3)', borderRight: '1px solid rgba(245,158,11,0.3)', borderBottom: '1px solid rgba(245,158,11,0.3)', borderLeft: '3px solid #f59e0b', marginBottom: 12 } },
            h('h3', { style: { margin: '0 0 10px', color: _carFg('#fcd34d'), fontSize: 15 } }, '⚖️ Honest limits'),
            h('ul', { style: { margin: 0, padding: '0 0 0 20px', color: _carFg('#fde68a'), fontSize: 13, lineHeight: 1.75 } },
              h('li', null, 'A Holland code is a starting point, not a destiny. Many people thrive in careers outside their top three types; many switch careers in their 20s, 30s, and beyond.'),
              h('li', null, 'Interests are one input. Other huge factors: access to education, family financial situation, the local job market, family expectations, identity-based discrimination, energy and health. Career outcomes are shaped by structures, not just interests.'),
              h('li', null, 'The RIASEC framework was developed in mid-20th-century US labor market. Some categories (Conventional in particular) have shifted with technology; some careers do not map cleanly onto any single type.'),
              h('li', null, 'A 36-item screener (this tool) is briefer than the validated 60-item O*NET Profiler and briefer still than longer instruments like the Strong Interest Inventory. Use it for orientation, not for high-stakes decisions.'),
              h('li', null, 'For students with disabilities, the framework should be paired with accommodations and supports planning, not used to narrow options. A "Realistic" student who uses a wheelchair can still be in skilled-trades or outdoor work; a "Social" autistic student can still be a great teacher. Match the work environment to the person, including accommodations.'),
              h('li', null, 'Interest inventories can be subtly biased by what students have been exposed to. A student who has never seen a Black female astronaut may not endorse "Investigative" items the same way as one who has. Cultural exposure matters.'),
              h('li', null, 'Career exploration that turns into pressure ("you have to pick something NOW") is the wrong use. Pace this work; college, gap years, working a few entry-level jobs, and switching are all valid paths.')
            )
          ),

          h('div', { style: { padding: 12, borderRadius: 10, background: 'rgba(129,140,248,0.10)', borderTop: '1px solid rgba(129,140,248,0.3)', borderRight: '1px solid rgba(129,140,248,0.3)', borderBottom: '1px solid rgba(129,140,248,0.3)', borderLeft: '3px solid #818cf8', fontSize: 12.5, color: _carFg('#e0e7ff'), lineHeight: 1.6 } },
            h('strong', null, '📝 Notes for educators: '),
            'Career Compass works well as a Crew-time or advisory activity over 1-2 sessions: students take the screener individually, then pair-share their Holland code and one career they want to learn more about. Pair with the official O*NET Interest Profiler for students who want depth. For high school, connect to your CTE counselor and dual-enrollment options. For middle school, the goal is exposure, not commitment.'
          ),

          softPointer()
        );
      }

      function sourceCard(authorYear, title, blurb, url) {
        return h('div', { style: { padding: 10, borderRadius: 8, background: _carBg('#1e293b'), border: '1px solid #334155', marginBottom: 8 } },
          h('div', { style: { fontSize: 11, color: _carFg('#a5b4fc'), fontWeight: 700, marginBottom: 2 } }, authorYear),
          url
            ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer',
                style: { fontSize: 13, color: _carFg('#e0e7ff'), fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', minHeight: 44, marginBottom: 4 } }, title + ' ↗')
            : h('div', { style: { fontSize: 13, color: _carFg('#e0e7ff'), fontWeight: 700, marginBottom: 4 } }, title),
          h('div', { style: { fontSize: 12, color: _carFg('#cbd5e1'), lineHeight: 1.55 } }, blurb)
        );
      }

      var body;
      if (view === 'screener') body = renderScreener();
      else if (view === 'results') body = renderResults();
      else if (view === 'plan4yr') body = renderFourYearPlan();
      else if (view === 'pathways') body = renderMainePathways();
      else if (view === 'readiness') body = renderReadinessAndResume();
      else if (view === 'careers') body = renderCareers();
      else if (view === 'clusters') body = renderClusters();
      else if (view === 'nextsteps') body = renderNextSteps();
      else if (view === 'print') body = renderPrintView();
      else if (view === 'about') body = renderAbout();
      else body = renderHome();

      return h('div', { style: { maxWidth: 880, margin: '0 auto', padding: 16 }, role: 'region', 'aria-label': __alloT('sel.careercompass.a11y_career_compass', "Career Compass") },
        header(),
        navTabs(),
        h('div', { role: 'tabpanel', id: 'cc-panel-' + view, 'aria-labelledby': 'cc-tab-' + view }, body)
      );
    }
  });

})();
}
