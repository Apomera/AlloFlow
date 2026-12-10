#!/usr/bin/env node
/**
 * Pilot: promote Open Textbook Library cards for openly licensed Pressbooks
 * textbooks to text-only, credited in-app books. Each promoted book keeps its
 * card's slug and file, so reading sets and links keep working.
 *
 * Rights checks (all must pass; see OTL_PRESSBOOKS_RIGHTS.md):
 *   - the book's own license (schema.org JSON-LD on its home page) is CC BY,
 *     CC BY-SA, or CC0, and agrees with the Open Textbook Library record;
 *   - every chapter's own license (JSON-LD on the chapter page) is CC BY,
 *     CC BY-SA, or CC0;
 *   - a chapter whose remaining text marks any part as NonCommercial,
 *     NoDerivatives, all rights reserved, or used with permission is left out.
 * Images, videos, interactive (H5P) activities, and image-credit lists are
 * left out: each can carry its own license.
 *
 * Polite access: only pages robots.txt allows (Pressbooks disallows its
 * /wp-json/ API and /open/ exports, so neither is used), one request every
 * 3 seconds, and a cache so reruns do not fetch again.
 *
 * Usage:
 *   node reading_library/import_pressbooks_full_texts.js --survey --cache-dir <dir> [--report <file>] [--only 269,359]
 *   node reading_library/import_pressbooks_full_texts.js --fetch --cache-dir <dir> [--only ...] [--dry-run]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync, spawnSync } = require('child_process');
const wikibooks = require('./import_wikibooks_full_texts.js');
const { latexToText, latexInText, mathmlToText, raiseScripts } = require('./plain_math.js');
const { plainBreaks, wrapLooseText, plainTables } = require('./plain_blocks.js');

const ROOT = __dirname;
const CARD_INDEX_PATH = path.join(ROOT, 'index_cards.json');
const INDEX_PATH = path.join(ROOT, 'index.json');
const USER_AGENT = 'Mozilla/5.0 (educational reader import; low volume)';
const PAUSE_MS = 3000;
const ALLOWED_LICENSE = /^https?:\/\/creativecommons\.org\/(licenses\/(by|by-sa)\/\d\.\d|publicdomain\/zero\/1\.0)\/?$/;
const OTHER_TERMS = /\bCC[ -]BY[ -](NC|ND)\b|\bNon-?Commercial\b|\bNo-?Derivatives?\b|all rights reserved|(used|reprinted|reproduced) (here )?with (the )?permission/i;
// A bare "non-commercial" or "no derivatives" counts only in a paragraph that also
// reads like a license or permission note (prose about fair use does not).
const BARE_TERM = /^(non-?commercial|no-?derivatives?)$/i;
const LICENSE_CONTEXT = /creative commons|licen[cs]|\bCC\b|attribution|permission|reprint|©|all rights reserved|(for|only)\b[^.]{0,30}non-?commercial|non-?commercial (use|purposes?) only/i;
const FRONT_MATTER_KEEP = /^(introduction|preface|foreword|to the student|to students|how to use this book)/i;

// otlId -> book home page, subjects, and the catalog text written for it.
const BOOKS = {
  269: { url: 'https://opentextbc.ca/geology/', subjects: ['Earth science', 'Geology'], description: 'An introductory geology textbook: minerals and rocks, plate tectonics, earthquakes, volcanoes, glaciers, streams, coasts, and Earth history.' },
  732: { url: 'https://rwu.pressbooks.pub/webboceanography/', subjects: ['Earth science', 'Oceans'], description: 'An introductory oceanography textbook: the ocean floor, seawater, currents, waves, tides, coasts, and marine life.' },
  687: { url: 'https://openoregon.pressbooks.pub/envirobiology/', subjects: ['Biology', 'Environment', 'Ecology'], description: 'An environmental biology textbook: ecosystems, populations, biodiversity, pollution, climate, and sustainability.' },
  1683: { url: 'https://pressbooks.uwf.edu/envrioscience/', subjects: ['Environment', 'Earth science', 'Sustainability'], description: 'An introduction to environmental science and sustainability: Earth systems, ecology, resources, pollution, and solutions.' },
  976: { url: 'https://openoregon.pressbooks.pub/mhccbiology101/', subjects: ['Biology', 'Life science'], description: 'An introductory biology textbook on cells: the chemistry of life, cell structure, metabolism, photosynthesis, and cell division.' },
  569: { url: 'https://ohiostate.pressbooks.pub/key2mideast/', subjects: ['History', 'World history', 'Geography'], description: 'An introduction to the modern Middle East: its peoples, religions, history, and politics.' },
  389: { url: 'https://opentextbc.ca/mediastudies101/', subjects: ['Media literacy', 'Social studies'], description: 'An introduction to media studies: how media are made, owned, and regulated, and how they shape culture and society.' },
  787: { url: 'https://pressbooks.bccampus.ca/thescienceofhumanpotential/', subjects: ['Psychology', 'Social science'], description: 'An introductory psychology textbook: research methods, the brain, sensation, learning, memory, development, personality, and mental health.' },
  1406: { url: 'https://pressbooks.palni.org/theexcitingdynamicsofstateandlocalgovernment/', subjects: ['Civics', 'Government', 'U.S. government'], description: 'An introduction to U.S. state and local government: constitutions, legislatures, governors, courts, cities, and elections.' },
  359: { url: 'https://openoregon.pressbooks.pub/aboutwriting/', subjects: ['Writing', 'English language arts'], description: 'A short guide to writing: writing styles, the writing process, paragraphs, essays, and research.' },
  333: { url: 'https://ohiostate.pressbooks.pub/choosingsources/', subjects: ['Research skills', 'Information literacy'], description: 'A guide to academic research: finding, evaluating, and using sources, and citing them ethically.' },
  413: { url: 'https://openoregon.pressbooks.pub/collegereading/', subjects: ['Study skills', 'Reading'], description: 'A guide to learning and reading strategies: how memory works, active reading, note-taking, and studying for tests.' },
  1190: { url: 'https://minnstate.pressbooks.pub/ctar/', subjects: ['Critical thinking', 'Research skills'], description: 'A guide to critical thinking in research: questions, evidence, sources, arguments, and bias.' },
  1343: { url: 'https://louis.pressbooks.pub/musicappreciation/', subjects: ['Music', 'Arts', 'History'], description: 'A music appreciation textbook: musical elements and the history of Western music from the Middle Ages to today.' },
  // Second batch, surveyed 2026-12-08.
  999: { url: 'https://openoregon.pressbooks.pub/achristmascarol/', subjects: ['Literature', 'English language learners', 'Reading'], description: 'Charles Dickens\'s A Christmas Carol, lightly abridged for advanced English learners, with comprehension checks and discussion questions.', originalAuthors: ['Charles Dickens'] },
  888: { url: 'https://openoregon.pressbooks.pub/oregonhistory/', subjects: ['History', 'U.S. history', 'State history'], description: 'A social and cultural history of Oregon: Indigenous peoples, the fur trade, westward expansion, statehood and its exclusion laws, civil rights, the world wars, and recent decades.' },
  491: { url: 'https://wisconsin.pressbooks.pub/logicfundamentals/', subjects: ['Logic', 'Critical thinking', 'Philosophy'], description: 'An introduction to logic and critical reasoning: analyzing arguments, informal fallacies, Aristotelian and sentential logic, analogy, causal reasoning, and probability.' },
  1404: { url: 'https://pressbooks.palni.org/publicspeakinganddemocraticparticipation/', subjects: ['Public speaking', 'Civics', 'Rhetoric'], description: 'A public speaking textbook for civic life: rhetoric and democracy, the ethics of speaking and listening, research, audiences, organizing and outlining, style, and delivery.' },
  977: { url: 'https://openoregon.pressbooks.pub/mhccbiology102/', subjects: ['Biology', 'Genetics', 'Life science'], description: 'An introductory biology textbook on science skills and genetics: credible sources and scientific inquiry, then DNA, genes, protein synthesis, mutations, and genetic disorders.' },
  // Third batch, surveyed 2026-12-08 (Aaron approved more titles beyond the pilot's 20).
  547: { url: 'https://opentextbc.ca/abealf6/', subjects: ['Reading', 'English language arts', 'Adult literacy'], description: 'An adult literacy reading course at about a grade 7.5 to 9 level, built around digital storytelling: finding your story and message, setting the tone, writing a script, and making and sharing a digital story.' },
  548: { url: 'https://opentextbc.ca/abealf5/', subjects: ['Reading', 'English language arts', 'Adult literacy'], description: 'An adult literacy reading course at about a grade 6 to 7.5 level about the brain: genius, ways of knowing, memory, tests, intuition, personality, and happiness.' },
  1808: { url: 'https://nic.pressbooks.pub/messagesthatmatter/', subjects: ['Public speaking', 'Communication'], description: 'A public speaking textbook: what communication is, handling speaking anxiety, choosing a topic, analyzing the audience, research, organizing and framing a message, delivery, listening, visual aids, and persuasion.' },
  1804: { url: 'https://open.lib.umn.edu/commpractice/', subjects: ['Communication', 'Media literacy'], description: 'An introductory communication textbook built around everyday scenarios: what communication is and how it is studied, ethics and lying, audiences, emotions, the power of words, and storytelling.' },
  671: { url: 'https://opentextbc.ca/postconfederation2e/', subjects: ['History', 'Canadian history'], description: 'A history of Canada since Confederation in 1867: how the provinces joined, the West and the First Nations, the 1885 rebellion, industrialization, immigration, social reform, modernism, and the Cold War.' },
  1316: { url: 'https://uen.pressbooks.pub/knowledgeforhumans/', subjects: ['Philosophy', 'Critical thinking'], description: 'An introduction to the philosophy of knowledge: truth, skepticism, how science knows things, fallacies in everyday thinking, arguing fairly, miracles and evidence, knowing through the internet, and conspiracy theories.' },
  905: { url: 'https://kpu.pressbooks.pub/doingresearch/', subjects: ['Research skills', 'Information literacy'], description: 'A short guide to doing research: narrowing a topic, background reading, types of sources, peer review, search strategies, and evaluating what you find.' },
  1210: { url: 'https://iastate.pressbooks.pub/teachingearlyliteracy/', subjects: ['Education', 'Early literacy', 'Reading'], description: 'A textbook for future teachers on teaching reading and writing from preschool to grade 3: what literacy is, phonological awareness, phonics, vocabulary, fluency and comprehension, writing, and literacy for diverse learners.' },
  1142: { url: 'https://fhsu.pressbooks.pub/ecumath/', subjects: ['Education', 'Early childhood', 'Mathematics'], description: 'A textbook for future preschool and early grades teachers on teaching math: milestones, standards, problem solving, number sense, place value, computation, early fractions, geometry and measurement, algebraic thinking, and data.' },
  1722: { url: 'https://iastate.pressbooks.pub/teachingpronunciation/', subjects: ['Education', 'English language learners', 'Pronunciation'], description: 'A guide for teachers of English learners on teaching pronunciation: vowels, consonants, -ed and -s endings, word stress, rhythm, prominence, intonation, connected speech, and diagnostic tasks.' },
  414: { url: 'https://opentextbc.ca/caregivers/', subjects: ['Disability support', 'Mental health'], skipParts: ['Audio Compendium'], description: 'A practical guide for caregivers who support people with both an intellectual disability and a mental illness: support work basics, respectful language, mental illness, physical health, pain, behavior that hurts, and sexuality.' },
  867: { url: 'https://pressbooks.library.torontomu.ca/docs/', subjects: ['Accessibility', 'Digital literacy'], description: 'A how-to guide for making accessible documents in Word, Excel, PowerPoint, Google Docs, Sheets and Slides, Apple Pages, Numbers and Keynote, OpenOffice, InDesign and Acrobat, covering many versions back to 2007.' },
  692: { url: 'https://kpu.pressbooks.pub/learningtolearnonline/', subjects: ['Study skills', 'Online learning'], description: 'A student guide to learning online: managing information, self-directed learning, teamwork, working with instructors, schedules, online forums and feedback, assignment planning, and reading with the SQ3R method.' },
  492: { url: 'https://pressbooks.bccampus.ca/greeklatinroots2/', subjects: ['Vocabulary', 'Word roots', 'English language arts'], description: 'Part II of a course on English words that come from Greek: the Greek alphabet and pronunciation, how Greek words entered English, common combining forms, prefixes and suffixes, number words, and exercises.' },
  1220: { url: 'https://uta.pressbooks.pub/microbiomeshealthandtheenvironment/', subjects: ['Biology', 'Health'], description: 'A college biology text about microbiomes, the communities of microbes in and around us: how they are studied, the gut, mouth, skin and lung microbiomes, mental health, oceans, soil, plants, pollution cleanup, forensics, and case studies.' },
  903: { url: 'https://pressbooks.bccampus.ca/studystrategizesucceed/', subjects: ['Study skills', 'Student success'], description: 'A student guide to succeeding in college: planning and goals, schedules, beating procrastination, reading textbooks with SQ3R, note-taking, memory, questioning, writing assignments, exam preparation, and a growth mindset.' },
  1307: { url: 'https://theatreappreciation.pressbooks.sunycreate.cloud/', subjects: ['Theater', 'Arts'], description: 'An introduction to theater: why theater matters, theater spaces, reading a play, genres, the people who make a production, theater history, musical theater, and global theater.' },
  // Batch 5 (2026-12-09): surveyed before promotion; descriptions written from each table of contents.
  1327: { url: 'https://kpu.pressbooks.pub/introcrim2e/', subjects: ['Criminology', 'Sociology'], description: 'A college introduction to criminology from Canada: what crime is, patterns of crime, media and crime, race and crime, counting crime, biological, psychological and sociological theories, critical, feminist, cultural and green criminology, victims, crimes of the powerful, organised crime, and restorative justice.' },
  1508: { url: 'https://uark.pressbooks.pub/ethnohistoricapproachestonativeamericanlanguages/', subjects: ['History', 'Native American languages'], description: 'A history of how French colonists and Native peoples of the Mississippi valley communicated: gestures and body language, art and objects, ceremony and oratory, maps and landmarks, interpreters, misunderstanding and deception, and spoken and written words.' },
  1839: { url: 'https://restoryingeducation.pressbooks.sunycreate.cloud/', subjects: ['Education', 'Public education'], description: 'A textbook for future teachers about public education in the United States: teachers\' cultural stories, philosophy of education, curriculum, the history and policies of public schools, assessment, language diversity, the school-to-prison pipeline, advocacy, ethics for educators, and lessons from Finland.' },
  950: { url: 'https://pressbooks.openeducationalberta.ca/educationaltechnologyethics/', subjects: ['Education', 'Educational technology', 'Ethics'], description: 'Essays by graduate students in education on the ethics of classroom technology: artificial intelligence, teachers on social networking sites, 3D printing, resource sharing, adaptive learning systems, STEM standards, assistive technology, admissions, and fake news.' },
  1881: { url: 'https://wtcs.pressbooks.pub/communications/', subjects: ['Communication', 'Interpersonal communication'], description: 'A college communication textbook: communication situations, nonverbal communication, listening, leadership and teamwork, managing conflict, perception, self-concept, communicating across cultures, and preparing a speech.' },
  // Batch 6 (2026-12-09): surveyed before promotion; descriptions written from each table of contents.
  238: { url: 'https://open.lib.umn.edu/infostrategies/', subjects: ['Media literacy', 'Research skills', 'Journalism'], description: 'A college guide to finding and using information for news, advertising and public relations messages: analyzing an assignment, the audience and the topic, ethics and law, searching, interviewing, evaluating and managing information, and using publications, public records, data, statistics and polls.' },
  433: { url: 'https://opentextbc.ca/ethicsinlawenforcement/', subjects: ['Ethics', 'Law enforcement'], description: 'A college textbook on ethics in policing from British Columbia: ethical systems, values and solving ethical dilemmas, power and authority, gratuities and the use of force, accountability and investigations, noble cause corruption, discretion, loyalty and leadership, and police culture.' },
  438: { url: 'https://opentextbc.ca/introtourism2e/', subjects: ['Tourism', 'Business'], description: 'An introduction to tourism and hospitality in British Columbia: the history of tourism, transportation, accommodation, food and beverage, recreation, events, culture and heritage, travel services, marketing, customer service, environmental stewardship, risk management, Indigenous tourism, and careers.' },
  615: { url: 'https://pressbooks.oer.hawaii.edu/messageprocessing/', subjects: ['Communication', 'Media literacy'], description: 'A short college textbook on how people create understanding through communication: foundational ideas, codes and sign systems, the traditional models of human communication, and the inferential model.' },
  667: { url: 'https://open.lib.umn.edu/designequity/', subjects: ['Design', 'Equity', 'Social science'], description: 'An introduction to design equity: why the history of planning and housing matters, health equity and the built environment, transportation equity, information equity, design thinking, and equity in professional design processes.' },
  685: { url: 'https://openoregon.pressbooks.pub/socialprovisioning/', subjects: ['Economics', 'Microeconomics'], description: 'A principles of microeconomics textbook that compares several schools of economic thought: scarcity and choice, supply and demand, labor and financial markets, elasticity, consumer choice, costs and competition, monopoly, big business and antitrust, externalities and public goods, poverty and inequality, labor issues, insurance, finance, and international trade.' },
  1288: { url: 'https://pressbooks.palni.org/writingfordigitalmedia/', subjects: ['Writing', 'Digital media'], description: 'A college textbook on writing for digital media: myths about technology, screens and perception, surveillance capitalism, privileged spaces, rhetoric in digital spaces, multimodality, best practices for web writing and its genres, design basics, branding and search, accessibility, and remix culture and copyright.' },
  1958: { url: 'https://ecampusontario.pressbooks.pub/animalphysiology/', subjects: ['Biology', 'Animal physiology'], description: 'A college introduction to animal physiology: homeostasis, gas exchange and transport, circulation, ion and water balance, digestion and energy, muscles and locomotion, nerve signals, the senses, and hormones and internal balance.' },
  1799: { url: 'https://wsu.pressbooks.pub/call/', subjects: ['Education', 'Language teaching', 'Educational technology'], description: 'A guide for teachers on using computers in language teaching: principles of computer-assisted language learning, reading and writing, listening and speaking, communication and collaboration, creativity, inquiry and problem solving, content-based teaching, assessment, limitations, and teacher development.' },
  2019: { url: 'https://pressbooks.openedmb.ca/management/', subjects: ['Business', 'Management'], description: 'A college management textbook that compares profit-focused, triple-bottom-line, and social and ecological approaches: the history of management, entrepreneurship, decision making, strategy, organizing and organization design, human resources, change, motivation, leadership, teams, communication, and control.' },
  // Batch 7 (2026-12-09): surveyed before promotion; descriptions written from each table of contents.
  123: { url: 'https://opentextbc.ca/electroniccommerce/', subjects: ['Business', 'E-commerce'], description: 'A business textbook on electronic commerce from the early web era: e-commerce technology, attracting and keeping website visitors, integrated web promotion, measuring effectiveness, distribution, service, pricing, and the web\'s effects on society.' },
  344: { url: 'https://opentextbc.ca/graphicdesign/', subjects: ['Graphic design', 'Arts'], description: 'An introduction to graphic design and print production: design history, the design process, design elements and principles, colour management, pre-press, imaging, and web-to-print.' },
  496: { url: 'https://uw.pressbooks.pub/financialstrategy/', subjects: ['Public finance', 'Business'], description: 'A textbook on financial strategy for public and nonprofit managers: how the public sector is paid for, financial statements and their analysis, accrual accounting, cost analysis, and budget strategy, with case studies of cities, schools, and nonprofits.' },
  505: { url: 'https://pressbooks.bccampus.ca/healthcasestudies/', subjects: ['Health', 'Nursing'], description: 'Nursing case studies that follow eight patients through their hospital care, told as dialogue: chronic lung disease, pneumonia, unstable angina, heart failure, a car crash, sepsis, colon cancer, and deep vein thrombosis.' },
  652: { url: 'https://boisestate.pressbooks.pub/oer-field-guide/', subjects: ['Libraries', 'Open education'], description: 'Essays by academic librarians on open educational resources: why they matter and what the research says, open teaching, accessibility, course material choices, partnerships and advocacy, student voices, and library programs that help faculty adopt and create open materials.' },
  892: { url: 'https://uta.pressbooks.pub/industrialengineeringintro/', subjects: ['Engineering', 'Industrial engineering'], description: 'A short introduction to industrial engineering: teamwork, problem solving, big ideas in the field, using models, Deming\'s 14 points, people in systems, systems thinking, lean operations, organizational missions and values, and lifelong learning.' },
  989: { url: 'https://openoregon.pressbooks.pub/mhccmajorsbio/', subjects: ['Biology', 'Life science'], description: 'A college biology textbook for science majors: the process of science, chemistry for biology, cells and their membranes, energy and photosynthesis, cell division, DNA, genes and inheritance, biotechnology, evolution, and ecology and conservation.' },
  1019: { url: 'https://pressbooks.palni.org/thebibleandmusic/', subjects: ['Music', 'Religion', 'History'], description: 'A history of music inspired by the Bible: ancient music, chanting in synagogues and churches, psalms, spirituals and contemporary Christian music, biblical stories and figures in music, and composers from Hildegard of Bingen and Bach to Arvo Pärt.' },
  1348: { url: 'https://uen.pressbooks.pub/behavioraleconomics/', subjects: ['Economics', 'Behavioral economics'], description: 'A college textbook on behavioral economics: biases and fallacies in how people decide, the rational "Homo economicus" compared with real people in laboratory experiments, behavioral game theory, and field studies and experiments.' },
  1408: { url: 'https://pressbooks.palni.org/comparativevertebrateandhumananatomy/', subjects: ['Biology', 'Anatomy'], description: 'A college textbook on comparative vertebrate and human anatomy in an evolutionary frame: vertebrate origins, embryology, skin, bones and the skull, muscles, the digestive, respiratory, circulatory and urogenital systems, the nervous system and senses, and hormones.' },
  1793: { url: 'https://viva.pressbooks.pub/communityhealthnursing/', subjects: ['Public health', 'Nursing'], description: 'A nursing textbook on community and public health: health policy, health disparities and equity, social determinants of health, epidemiology, population health, community health assessment, violence prevention, emergency preparedness, trauma-informed care, and mental health.' },
  // Batch 8 (2026-12-09): surveyed before promotion; descriptions written from each table of contents.
  354: { url: 'https://opentextbc.ca/dbdesign01/', subjects: ['Computer science', 'Databases'], description: 'A college textbook on database design: why databases replaced file systems, data models, the relational model, entity relationship modelling, integrity rules, functional dependencies, normalization, the database development process, and SQL for defining and changing data.' },
  367: { url: 'https://opentextbc.ca/clinicalskills/', subjects: ['Health', 'Nursing'], description: 'A nursing skills textbook on clinical procedures: infection prevention and sterile technique, vital signs and patient assessment, moving and positioning patients safely, wound care, oxygen therapy, and giving medications safely.' },
  460: { url: 'https://openoregon.pressbooks.pub/forestmeasurements/', subjects: ['Forestry', 'Natural resources'], description: 'A field guide to forest measurements: measuring slope, tree height, diameter and age, crown classes and live crown ratio, stand development, and site index, with field technique tips and practice questions.' },
  612: { url: 'https://pressbooks.oer.hawaii.edu/buildingmaint/', subjects: ['Trades', 'Construction'], description: 'A trades textbook on building maintenance: protective equipment and shop safety, hand and power tools, the math of electricity, plumbing (piping, drains, valves, fixtures, water heaters), electrical work (testing, wiring, breakers), and the work order process.' },
  775: { url: 'https://iastate.pressbooks.pub/quantitativenaturalresources/', subjects: ['Mathematics', 'Natural resources'], description: 'A textbook on quantitative problem solving for natural resource students: problem solving as a process, quantities and units, working with numbers and data, geometry and triangles, relationships between variables, and models of growth and decay.' },
  847: { url: 'https://ecampusontario.pressbooks.pub/immunizations/', subjects: ['Health', 'Public health'], description: 'A Canadian textbook on vaccine practice for health professionals: how vaccines and community immunity work, immunization schedules, giving and storing vaccines, vaccine safety, responding to vaccine hesitancy, and misinformation about immunizations.' },
  848: { url: 'https://ecampusontario.pressbooks.pub/healthassessment/', subjects: ['Health', 'Nursing'], description: 'A Canadian nursing textbook on the complete subjective health assessment: interviewing a client about their health needs, current and past health, mental, functional, family and cultural health, the PQRSTU symptom assessment, cultural safety, and summarizing a health history.' },
  974: { url: 'https://usq.pressbooks.pub/anatomy/', subjects: ['Biology', 'Anatomy'], description: 'An Australian college textbook on human anatomy and physiology: cells and tissues, then each body system, from the skin, blood, heart and immune system to the lungs, muscles, bones, digestion, nerves, hormones, reproduction, pregnancy, and the urinary system.' },
  1017: { url: 'https://pressbooks.palni.org/anopenguidetodatastructuresandalgorithms/', subjects: ['Computer science', 'Algorithms'], description: 'A college textbook on data structures and algorithms: Big-O and complexity, recursion, sorting and searching, linked lists, stacks and queues, hash tables, search trees, priority queues, dynamic programming, graphs, and hard problems, with pseudocode.' },
  1035: { url: 'https://pressbooks.lib.vt.edu/aerodynamics/', subjects: ['Engineering', 'Aerospace'], description: 'An engineering textbook on aerodynamics and aircraft performance: the standard atmosphere, lift and drag, propulsion, straight and level flight, climb and glide, range and endurance, takeoff and landing, turns, and how performance shapes aircraft design.' },
  1147: { url: 'https://pressbooks.uwf.edu/medicalterminology/', subjects: ['Health', 'Medical terminology'], description: 'A textbook of medical terminology for health care professions: word parts, prefixes and suffixes, then the terms for each body system, from the senses, skin and skeleton to the heart, lungs, digestion, hormones, kidneys, reproduction, and obstetrics.' },
  1167: { url: 'https://pressbooks.lib.jmu.edu/programmingpatterns/', subjects: ['Computer science', 'Programming'], description: 'A textbook of programming patterns for beginning programmers: small, reusable solutions such as updating, swapping, digit manipulation, rounding, indicators, accumulators, lookup and segmented arrays, delimiting strings, and checklists, each with its motivation and code examples.' },
  1191: { url: 'https://usq.pressbooks.pub/statisticsforresearchstudents/', subjects: ['Statistics', 'Research skills'], skipChapters: [/Self-Test$/], description: 'A textbook on statistics for research students: exploring data, p values, confidence intervals and effect sizes, t-tests, correlation, regression, ANOVA, moderation and mediation, factor analysis and scale reliability, and nonparametric tests, with how to interpret and write up each.' },
  1289: { url: 'https://pressbooks.palni.org/ultrasoundphysicsanditsapplicationinmedicine/', subjects: ['Physics', 'Medicine'], description: 'A textbook on ultrasound physics and its uses in medicine: how ultrasound works, the instruments, 2D, 3D and 4D imaging, safety, and ultrasound of pregnancy, muscles and joints, the heart, lungs, abdomen, blood vessels, and trauma.' },
  1403: { url: 'https://pressbooks.uwf.edu/nursingleadership/', subjects: ['Nursing', 'Leadership'], description: 'A nursing textbook on leading change in health systems, for RN-BSN students: leadership styles and emotional intelligence, organizational structure and mission, teamwork and interprofessional communication, evidence-informed decisions, change and conflict, quality improvement, and person-centered care.' },
  1409: { url: 'https://pressbooks.palni.org/leveragingdatavisualizationtocommunicateeffectively/', subjects: ['Data visualization', 'Communication'], description: 'A textbook on communicating with data visualization: presenting results to an audience, what data visualization is, showing trends and insights, interactive dashboards, visualizing data with purpose, business intelligence, and communicating across gaps.' },
  1441: { url: 'https://sheffield.pressbooks.pub/introducingmathematicalbiology/', subjects: ['Mathematics', 'Biology'], description: 'A textbook introducing mathematical biology: models of populations, competition and predators, epidemics, evolution, within-host models of Covid-19 and HIV, cancer, gene networks, and drug doses, and the tools of phase portraits, stability analysis, and bifurcations, with Python code.' },
  // Batch 9 (2026-12-09): surveyed before promotion; descriptions written from each table of contents.
  432: { url: 'https://opentextbc.ca/introductorybusinessstatistics/', subjects: ['Statistics', 'Business'], description: 'A Canadian college textbook on business statistics: describing data, the normal and t-distributions, estimates, hypothesis testing, the t-test, the F-test and one-way ANOVA, non-parametric tests, and regression.' },
  851: { url: 'https://uta.pressbooks.pub/appliedfluidmechanics/', subjects: ['Engineering', 'Fluid mechanics'], description: 'A college lab manual for applied fluid mechanics: ten experiments on hydrostatic pressure, Bernoulli\'s theorem, energy loss in pipes and fittings, impact of a jet, orifice flow, Reynolds\' experiment, vortices, flow over weirs, and pumps, each with theory, procedure, and report questions.' },
  904: { url: 'https://kpu.pressbooks.pub/plant-identification/', subjects: ['Trades', 'Horticulture'], skipChapters: [/Nomenclature Review$/], description: 'A Canadian trades textbook on identifying landscape plants: taxonomy and plant names, growth and life cycles, dichotomous keys, the shapes of leaves, flowers, fruit and conifers, plant families, habitats, uses, weeds, hardiness, and what plants need.' },
  961: { url: 'https://iastate.pressbooks.pub/curehumanphysiology/', subjects: ['Biology', 'Physiology', 'Research skills'], description: 'A college lab textbook on human physiology: scientific method and research with human subjects, vital signs, blood as a buffer, body temperature, reflexes, nerve conduction, hearing and vision, muscle activity, heart and lung function, and recordings of the eyes and brain.' },
  1254: { url: 'https://viva.pressbooks.pub/openmusictheory/', subjects: ['Music', 'Music theory'], skipChapters: [/\[crosslist\]$/, /Anthology$/, /Workbook$/, /^Hypermeter \(new version\)$/, /^Examples for Sight-counting/], skipWhy: 'are links to other pages, lists of pieces, worksheets, exercises in music notation, or a draft', description: 'A college textbook on music theory: notation, scales, intervals and chords, counterpoint, harmony and modulation, form, chromaticism, jazz, popular music, twentieth-century and twelve-tone techniques, orchestration, and rhythm and meter.' },
  1421: { url: 'https://viva.pressbooks.pub/anatomyandphysiologylaboratorymanualfornursing/', subjects: ['Biology', 'Anatomy'], description: 'A college lab manual on anatomy and physiology for nursing and allied health: the chemistry, cells and tissues of the body, then each body system, from the skin, bones and muscles to the nerves, hormones, heart, lungs, digestion, kidneys, and reproduction, with a neurological exam.' },
  1446: { url: 'https://uen.pressbooks.pub/auralskills/', subjects: ['Music', 'Music theory'], description: 'A college textbook on listening to and performing music by ear: attention, meter, solfège, timbre, musical memory, inner hearing and tuning, rhythm, improvisation, transcription, sight reading, playing in ensembles, dictation, and hearing chords.' },
  1679: { url: 'https://pressbooks.palni.org/gatewaytobusinessanalytics/', subjects: ['Business', 'Data analysis'], description: 'A first college textbook on business analytics using Excel: optimization with Solver, Monte Carlo simulation, growth, unemployment, the yield curve, national income, demographics, and an introduction to programming with VBA.' },
  1696: { url: 'https://iastate.pressbooks.pub/isudp-2024-153/', subjects: ['Libraries', 'Metadata', 'Equity'], description: 'A handbook for librarians on diversity, equity and inclusion in metadata: describing people and groups in inclusive language, names and name authority, classification, subject headings, and accessibility.' },
  1777: { url: 'https://pressbooks.lib.vt.edu/significantstatistics', subjects: ['Statistics', 'Mathematics'], description: 'A college textbook on statistics: data and study design, graphs and summaries, relationships between variables, probability, the normal distribution, confidence intervals and hypothesis tests for means and proportions, and comparing groups.' },
  1778: { url: 'https://pressbooks.lib.vt.edu/micropharmimmuno/', subjects: ['Medicine', 'Microbiology', 'Pharmacology'], description: 'A medical textbook on microbiology, pharmacology and immunology for pre-clinical students: basic microbiology, infections of the skin, mouth and gut, lungs, blood and lymph, urinary and nervous systems, and how infections are treated.' },
};

// Surveyed 2026-12-08 and NOT promoted, with the reason (they stay cards).
const NOT_PROMOTED = {
  622: 'Human Nutrition: 115 of 132 chapters are licensed CC BY-NC-SA on the book site.',
  648: 'American Environmental History: the book site says CC BY-NC-SA; the catalog says CC BY-SA.',
  1924: 'Sociology in Everyday Life: 42 of 89 chapters include All Rights Reserved or NC-licensed material.',
  1925: 'Understanding Human Development: 17 of 119 chapters include NC-licensed or All Rights Reserved material.',
  966: 'Fish, Fishing, and Conservation: 14 of 16 chapters mark other terms, such as "used with permission" figure credits.',
  979: 'American Literature I: 144 chapters are only marked Public Domain by the editor (not accepted on that alone) and 9 are CC BY-NC-SA.',
  1344: 'Exploring the Arts: 4 of 22 chapters mark other terms (over the 10% limit).',
  429: 'Canadian History: Pre-Confederation: 32 of 135 chapters mark other terms (over the 10% limit).',
  436: 'Introduction to Sociology (2nd Canadian ed.): 9 of 23 chapters mark other terms (over the 10% limit).',
  565: 'Modern Blueprint for College and Career Success: the site refused the request (HTTP 403); not retried.',
  774: 'English Composition: 7 of 21 chapters mark other terms (over the 10% limit).',
  1026: 'Writing for Change: the book site says CC BY-NC-SA; the catalog says CC BY.',
  1231: 'Where Does Art Come From?: 16 of 23 chapters mark other terms (over the 10% limit).',
  1419: 'Reading and Writing Successfully in College: 11 of 47 chapters mark other terms (over the 10% limit).',
  1688: 'Green Tea Intermediate English Communication OER: built around video and audio; without them the text is mostly instructions ("Watch the video and take notes").',
  1757: 'Huma 207: Exploring the Arts and Culture of the World: 19 of 50 chapters mark other terms (over the 10% limit).',
  1760: 'Beyond Cook: 3 of 19 chapters mark other terms (over the 10% limit).',
  1859: 'Inequality and Interdependence: 61 of 94 chapters mark other terms (over the 10% limit).',
  503: 'In the Community: an interactive English-learner workbook; most activities are drag-and-drop scales, tables and listening tasks.',
  570: 'Mathematics for Elementary Teachers: its formulas are math markup that does not survive as text, leaving sentences such as "Jenny was asked to compute . She wrote:".',
  682: 'No Limits: written for one university\'s first-year seminar (its history, offices and policies).',
  936: 'Trauma Informed Behaviour Support: 6 of 31 chapters mark other terms (over the 10% limit).',
  1105: 'A Possession Forever: 1 of 8 chapters marks other terms (over the 10% limit).',
  1487: 'Lost Without It (GPS): a university surveying course; several chapters depend on formulas that do not survive as text.',
  1640: 'Introduction to Health: the site refused a chapter request (HTTP 403); not retried.',
  1735: 'Environmental Justice: 8 of 17 chapters mark other terms (over the 10% limit).',
  1964: 'Chemistry and the Environment: marked "Revisions in Progress", and 1,350 formulas would not survive as text.',
  678: 'Web Accessibility for Developers: the book site says CC BY-SA; the catalog says CC BY.',
  681: 'Write Here, Right Now: built from 220 short activity pages ("Your Turn!", "Watch This!") that depend on video and do not read as a book.',
  2112: 'Politics, Power, and Purpose: no card for it in the catalog snapshot.',
  // Batch 5 (2026-12-09)
  526: 'The Meaning of Love: the book\'s web address no longer resolves (checked 2026-12-09).',
  688: 'Introduction to the American Criminal Justice System: chapters are licensed CC BY-NC-SA on the book site (63 of 113); the catalog says CC BY.',
  930: 'Contemporary Families: An Equity Lens: 64 of 104 chapters are under other terms.',
  1062: 'Library 160: written for one university\'s library tools (its search system, Net-ID and Get it@ISU links).',
  1079: 'Advanced Public Speaking: the book site says CC BY-NC 4.0.',
  1185: 'Dress, Appearance, and Diversity in U.S. Society: built as one university\'s course (learning-outcome codes, Canvas assignments, 52 embedded videos in 13 chapters).',
  1245: 'American Literatures Prior to 1865: 60 of 127 chapters are under other terms (NC licenses or rights-reserved works).',
  1334: 'American Literatures After 1865: 37 of 95 chapters are under other terms.',
  1345: 'Writing Rhetorically: 9 of 39 chapters are under other terms.',
  1633: 'Making Open Educational Resources with and for PreK12: 5 of 18 chapters are under other terms.',
  1857: 'Introduction to Human Services: An Equity Lens: 22 of 67 chapters are under other terms.',
  1860: 'Sociology of Gender: An Equity Lens: 19 of 34 chapters are under other terms.',
  1894: 'Economics for the Greater Good: the site refused the request (HTTP 403); not retried.',
  1923: 'Changing Society: 53 of 88 chapters are under other terms.',
  1956: 'Research and the Information Landscape: written as one university\'s weekly course (week overviews, its instructors, libraries and consortium).',
  // Batch 6 (2026-12-09)
  267: 'The Changing Story: its copyright page excludes all poetry, art, photography, video and music in the book from the Creative Commons license (used with permission), and the chapters quote poems and song lyrics.',
  437: 'British Columbia in a Global Context: 9 of 73 chapters are under other terms (over the 10% limit).',
  450: 'A Different Road To College: 2 of 14 chapters are under other terms (over the 10% limit).',
  456: 'Project Management: 12 of 21 chapters are under other terms.',
  696: 'Oregon Writes Open Writing Text: 22 of 23 chapters are under other terms.',
  763: 'Tools for Podcasting: the site refused the request (HTTP 403); not retried.',
  991: 'Technical Writing for Technicians: written for one college\'s courses (LBCC WD4 and IN4), following the course\'s weekly to-do list on Moodle.',
  1207: 'Individual and Family Development, Health, and Well-being: 31 of 67 chapters are under other terms.',
  1519: 'Peer Review: A Critical Primer and Practical Course: a short self-paced course built from activities ("Do: Free Write", "Watch: ...").',
  2033: 'Technical Writing Essentials: 5 of 44 chapters are under other terms (over the 10% limit).',
  // Batch 7 (2026-12-09)
  679: 'Digital Accessibility as a Business Practice: 12 of 72 chapters are under other terms (over the 10% limit).',
  680: 'Professional Web Accessibility Auditing Made Easy: 10 of 82 chapters are under other terms (over the 10% limit).',
  877: 'Fundamentals of Business Law: the book\'s web address no longer resolves (checked twice on 2026-12-09).',
  988: 'Radiation Safety: one college\'s industrial radiography course (flash cards to show the instructor for credit, unit quizzes, lists of video links).',
  1274: 'The Path to Funding: the site refused a chapter request (HTTP 403); not retried.',
  1481: 'Technology Tools for Leaders: 1 of 8 chapters is under other terms (over the 10% limit).',
  1627: 'Unlocking the Digital Age: The Musician\'s Guide to Research: the site refused the request (HTTP 403); not retried.',
  1950: 'Race, Crime and Injustice: 29 of 68 chapters are under other terms.',
  2002: 'Becoming a Change Facilitator: the book\'s contents page lists no chapters (only downloads, which robots.txt does not allow).',
  // Batch 8 (2026-12-09)
  1221: 'Introduction to Financial Analysis: the book\'s web address does not resolve (checked twice on 2026-12-09).',
  1861: 'Introduction to Criminology: An Equity Lens: 20 of 63 chapters are under other terms (over the 10% limit).',
  1865: 'Open Education Down UndOER: Australasian Case Studies: 6 of 30 chapters are under other terms (over the 10% limit).',
  // Batch 9 (2026-12-09)
  827: 'Informal Calculus with Applications to Biological and Environmental Sciences: the book\'s web address is gone (HTTP 410 on 2026-12-09).',
  1016: 'Linear Transformations on Vector Spaces: each page only links to a chapter file to download.',
  1201: 'Anatomy and Physiology 2 Lab Manual: about half its pages are lists of structures to find on pictures and models; 1421 covers the same subject in full.',
  1250: 'Building Information Modeling using Revit: click-by-click steps that depend on 681 screenshots.',
  1311: 'Plan para el éxito en la universidad: the book is in Spanish (this importer copies English books).',
  1410: 'Curriculum Development for Christian Ministry: 1 of 9 chapters is under other terms (over the 10% limit).',
  1480: 'General Inpatient Management of Pediatric Diabetes Mellitus: one hospital\'s own inpatient protocol, for its staff.',
  1646: 'Dublin Core quick start: the site\'s robots.txt blocks one of its chapter addresses.',
  1750: 'Music Composition & Theory: the lessons walk through scores that are pictures (222 of them).',
};
// A book is promoted only if at least this share of its text chapters pass.
const MIN_CLEAR_SHARE = 0.9;
// "More than 10%" in whole chapters: 1 - 0.9 is 0.0999..., so exactly 10% must not fail.
function tooMuchLeftOut(leftOut, total) {
  return leftOut * 100 > total * Math.round((1 - MIN_CLEAR_SHARE) * 100);
}

function valueAfter(flag) {
  const index = process.argv.indexOf(flag);
  return index === -1 ? null : process.argv[index + 1];
}
function sha256(value) { return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest('hex'); }
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function clean(value) {
  return String(value || '').replace(/­|​|‌|‍|﻿/g, '').replace(/ /g, ' ')
    .replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
function words(value) { return clean(value).split(/\s+/).filter(Boolean).length; }

// ---- polite fetching -------------------------------------------------------
let lastFetchAt = 0;
let networkCalls = 0;
function fetchText(url, cacheDir) {
  const cacheFile = path.join(cacheDir, 'pb-' + sha256(url).slice(0, 40) + '.html');
  if (fs.existsSync(cacheFile)) {
    newestPageAt = Math.max(newestPageAt, fs.statSync(cacheFile).mtimeMs);
    return fs.readFileSync(cacheFile, 'utf8');
  }
  if (!robotsAllow(url, cacheDir)) throw new Error('robots.txt disallows ' + url);
  const body = rawFetch(url, cacheFile);
  newestPageAt = Date.now();
  return body;
}
// When the newest page of the book being gathered was fetched; the source note's copy date.
let newestPageAt = 0;
function rawFetch(url, cacheFile) {
  const tmp = path.join(require('os').tmpdir(), 'pb_import_' + process.pid);
  for (let attempt = 0; attempt < 5; attempt++) {
    const wait = lastFetchAt + PAUSE_MS - Date.now();
    if (wait > 0) sleepSync(wait);
    lastFetchAt = Date.now();
    networkCalls++;
    const status = execFileSync('curl', ['-sSL', '--compressed', '-m', '60', '-A', USER_AGENT, '-o', tmp, '-w', '%{http_code}', url],
      { encoding: 'utf8' }).trim();
    if (status === '429' || status === '503') { sleepSync(60000 * (attempt + 1)); continue; }
    if (status !== '200') throw new Error('HTTP ' + status + ' for ' + url);
    const body = fs.readFileSync(tmp, 'utf8');
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
    fs.writeFileSync(cacheFile, body);
    return body;
  }
  throw new Error('Kept getting 429/503 for ' + url);
}
const robotsRules = new Map();
function robotsAllow(url, cacheDir) {
  const u = new URL(url);
  if (!robotsRules.has(u.host)) {
    const robotsUrl = u.origin + '/robots.txt';
    const cacheFile = path.join(cacheDir, 'pb-robots-' + u.host + '.txt');
    let text = '';
    try { text = fs.existsSync(cacheFile) ? fs.readFileSync(cacheFile, 'utf8') : rawFetch(robotsUrl, cacheFile); } catch (err) { text = ''; }
    robotsRules.set(u.host, parseRobots(text));
  }
  const rules = robotsRules.get(u.host);
  const target = u.pathname + u.search;
  let best = null;
  for (const rule of rules) {
    const re = new RegExp('^' + rule.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$'));
    if (re.test(target) && (!best || rule.path.length > best.path.length)) best = rule;
  }
  return !best || best.allow;
}
function parseRobots(text) {
  const rules = [];
  let applies = false;
  let lastWasAgent = false;
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === 'user-agent') {
      if (!lastWasAgent) applies = false;
      if (m[2].trim() === '*') applies = true;
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (applies && (key === 'allow' || key === 'disallow') && m[2].trim()) rules.push({ allow: key === 'allow', path: m[2].trim() });
  }
  return rules;
}

// ---- parsing ----------------------------------------------------------------
function ldJson(doc) {
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try { return JSON.parse(script.textContent); } catch (err) { /* next */ }
  }
  return null;
}
function licenseUrlOf(doc) {
  const ld = ldJson(doc);
  const fromLd = ld && ld.license && (typeof ld.license === 'string' ? ld.license : ld.license.url);
  const link = doc.querySelector('.license-attribution a[rel="license"]');
  return { ld, url: fromLd || (link && link.getAttribute('href')) || '' };
}
function decodeEntities(value, doc) {
  const box = doc.createElement('textarea');
  box.innerHTML = String(value || '');
  return box.value;
}
function names(list) {
  return (Array.isArray(list) ? list : list ? [list] : []).map((p) => clean(p && (p.name || p))).filter(Boolean);
}

// Section links (#...) point into a chapter page already listed: drop the fragment.
function pageUrl(href, base) {
  const u = new URL(href, base);
  u.hash = '';
  return u.href;
}

function readToc(doc, base) {
  const items = [];
  let part = '';
  for (const li of doc.querySelectorAll('ol.toc > li, ul.toc > li, #toc > ol > li, #toc > ul > li')) {
    const cls = String(li.className || '');
    const anchor = li.querySelector('a[href]');
    const title = clean((li.querySelector('.toc__title, .toc__title a') || anchor || li).textContent).replace(/\s+/g, ' ');
    if (/toc__part|\bpart\b/.test(cls)) {
      // The part's own heading, not the first chapter's title inside it.
      const head = Array.from(li.children).find((c) => /toc__title__container/.test(String(c.className || '')));
      part = head ? clean(head.textContent).replace(/\s+/g, ' ').trim() : '';
      for (const child of li.querySelectorAll('li')) {
        const a = child.querySelector('a[href]');
        if (a && /\/chapter\//.test(a.getAttribute('href'))) items.push({ kind: 'chapter', part, title: clean((child.querySelector('.toc__title') || a).textContent).replace(/\s+/g, ' '), url: pageUrl(a.getAttribute('href'), base) });
      }
      continue;
    }
    if (!anchor) continue;
    const href = pageUrl(anchor.getAttribute('href'), base);
    if (/\/chapter\//.test(href)) items.push({ kind: 'chapter', part, title, url: href });
    else if (/\/front-matter\//.test(href) && FRONT_MATTER_KEEP.test(title)) items.push({ kind: 'front', part: '', title, url: href });
  }
  const seen = new Set();
  return items.filter((item) => !seen.has(item.url) && seen.add(item.url));
}

// Sections a site lists out of their own numbering ("2.3, 2.1, 2.4, 2.2", in its menu and its next/previous links)
// are read in number order. Only a run in one part, under one chapter number, with no number twice.
function numberOrder(toc) {
  const num = (item) => /^(\d+)\.(\d+)(?![.\d])/.exec(item.title);
  const out = toc.slice();
  for (let i = 0; i < out.length;) {
    const first = num(out[i]);
    let j = i + 1;
    while (first && j < out.length && num(out[j]) && num(out[j])[1] === first[1] && out[j].part === out[i].part) j++;
    const run = out.slice(i, j);
    const keys = run.map((item) => Number(num(item) ? num(item)[2] : NaN));
    if (run.length > 1 && new Set(keys).size === keys.length && keys.some((k, x) => x && k < keys[x - 1])) {
      out.splice(i, run.length, ...run.map((item, x) => [keys[x], item]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1]));
    }
    i = j;
  }
  return out;
}

const DROP_SELECTORS = [
  'header', 'script', 'style', 'noscript', 'nav', 'figure', 'figcaption', '.wp-caption', '.wp-caption-text', 'img', 'picture',
  'svg', 'video', 'audio', 'iframe', 'object', 'embed', '.h5p-iframe-wrapper', '.h5p-placeholder', '[class*="h5p"]',
  '.media-attributions', '.pb-media-attributions', '.interactive-content', '.screen-reader-text', '.sr-only', '.hidden',
  'button', '.nav-reading', '.block-reading-meta', '.license-attribution', '.ctabox', '.wp-video', '.mejs-container',
  '.embed-youtube', '.wp-block-embed', '.wp-block-image', '.wp-block-video', '.textbox--sidebar .wp-caption',
].join(',');

// True when one paragraph marks terms other than the allowed licenses.
function marksOtherTerms(value) {
  const terms = String(value).match(new RegExp(OTHER_TERMS.source, 'gi')) || [];
  return terms.some((term) => !BARE_TERM.test(term) || LICENSE_CONTEXT.test(value));
}

// A credit for an image, video or audio file (never copied). Credits for adapted
// text have no media link or media label, so they stay.
const MEDIA_HOST = /commons\.wikimedia\.org\/wiki\/(File|Image):|upload\.wikimedia\.org|\.(jpe?g|png|gif|svg|webp|tiff?)([?#]|$)|pixabay\.com|unsplash\.com|pexels\.com|flickr\.com|staticflickr\.com|youtube\.com|youtu\.be|vimeo\.com|openclipart\.org|rawpixel\.com/i;
const MEDIA_LABEL = /^(images?|photos?|photographs?|pictures?|figures?\s*\d[\d.]*|fig\.\s*\d[\d.]*|videos?|audio|illustrations?|maps?|diagrams?|icons?|graphics?|infographics?|clip ?art)\b/i;
const CREDIT_WORDS = /\blicen[cs]e|\bCC[ -]?(BY|0)\b|creative commons|public domain|used with permission|courtesy of|\bby\s+\S/i;
function creditKey(text) {
  return clean(String(text || '')).replace(/\s+/g, ' ').trim();
}
function isMediaCredit(node) {
  const text = creditKey(node.textContent);
  if (!text || text.length > 400 || !CREDIT_WORDS.test(text)) return false;
  if (!/\blicen[cs]|\bCC[ -]?(BY|0)\b|public domain|permission|courtesy|©|\(c\)/i.test(text)) return false;
  const links = Array.from(node.querySelectorAll('a[href]')).map((a) => a.getAttribute('href'));
  return links.some((href) => MEDIA_HOST.test(href)) || MEDIA_LABEL.test(text);
}
// A credits heading whose paragraphs were all media credits.
function dropEmptyCreditHeadings(blocks) {
  return blocks.filter((block, i) => !(block.kind === 'heading' && /^(media |image |photo )?(attributions?|credits?)$/i.test(creditKey(block.text)) &&
    (i === blocks.length - 1 || blocks[i + 1].kind === 'heading')));
}

// Dots printed to lead the eye across a line ("Vine ......... 12").
const LEADER_DOTS = / *…[ .]*…[ .…]*| *[.]{6,} */g;
function extractChapter(html, JSDOM) {
  const dom = new JSDOM(html);
  try {
    const doc = dom.window.document;
    const { url: licenseUrl, ld } = licenseUrlOf(doc);
    const section = doc.querySelector('#content section[data-type], #content article, section[data-type="chapter"], .entry-content');
    if (!section) return { error: 'no chapter content element' };
    const title = clean((section.querySelector('.entry-title, h1') || doc.querySelector('h1.entry-title') || {}).textContent || '');
    const images = section.querySelectorAll('img').length;
    const media = section.querySelectorAll('iframe, video, audio, [class*="h5p"]').length;
    const math = section.querySelectorAll('.MathJax, mjx-container, math, script[type^="math/tex"], .ql-img-inline-formula, img.latex').length +
      (section.innerHTML.match(/\\\(|\\\[|\$\$|\[latex\]/g) || []).length;
    const code = section.querySelectorAll('pre, code').length;
    // A formula image keeps its LaTeX source in alt: copy that as text before images are dropped.
    section.querySelectorAll('img.ql-img-inline-formula, img.latex').forEach((img) => {
      const alt = img.getAttribute('alt') || '';
      img.replaceWith(doc.createTextNode(latexToText(alt)));
    });
    // MathML likewise, spaced from words it touches.
    section.querySelectorAll('math').forEach((math) => {
      const edge = (node, last) => (node ? node.textContent.charAt(last ? node.textContent.length - 1 : 0) : '');
      const pad = (ch) => (/[\p{L}\p{N}]/u.test(ch) ? ' ' : '');
      math.replaceWith(doc.createTextNode(pad(edge(math.previousSibling, true)) + mathmlToText(math) + pad(edge(math.nextSibling, false))));
    });
    raiseScripts(section, doc);
    section.querySelectorAll(DROP_SELECTORS).forEach((node) => node.remove());
    plainBreaks(section, doc);
    // jsdom's :scope selector breaks on class names such as "margin-bottom:1em"; nothing below reads the page's own.
    section.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
    section.querySelectorAll('[class]').forEach((node) => node.removeAttribute('class'));
    wrapLooseText(section, doc);
    plainTables(section, doc, { collect: wikibooks.collectBlocks, isCredit: isMediaCredit });
    const mediaCredits = new Set(Array.from(section.querySelectorAll('p, li'))
      .filter(isMediaCredit).map((node) => creditKey(node.textContent)));
    const blocks = wikibooks.collectBlocks(section, []).filter((block) => block.text && clean(block.text) !== title)
      .map((block) => (/\[latex\]|\\\(/.test(block.text) ? Object.assign({}, block, { text: latexInText(block.text) }) : block))
      .map((block) => (block.kind === 'pre' ? block : Object.assign({}, block, { text: block.text.replace(LEADER_DOTS, ' … ').trim() })));
    const text = blocks.map((block) => block.text).join('\n');
    const shareAlikeSource = /\bCC[ -]BY[ -]SA\b|Attribution-?ShareAlike/i.test(text);
    const flagged = blocks.filter((block) => marksOtherTerms(block.text))
      .map((block) => clean(block.text).replace(/\s+/g, ' ').slice(0, 180)).slice(0, 3);
    // The checks above read every credit; the copy leaves out credits for media it does not copy.
    const kept = dropEmptyCreditHeadings(blocks.filter((block) => block.kind === 'heading' || !mediaCredits.has(creditKey(block.text))));
    return {
      title, licenseUrl, chapterAuthors: names(ld && ld.author), blocks: kept, flagged, shareAlikeSource,
      mediaCreditsLeftOut: blocks.filter((block) => !kept.includes(block)).map((block) => block.text),
      stats: { words: kept.reduce((sum, b) => sum + words(b.text), 0), images, media, math, code },
    };
  } finally {
    dom.window.close();
  }
}

function otlCards() {
  const cards = JSON.parse(fs.readFileSync(CARD_INDEX_PATH, 'utf8')).books;
  return (id) => cards.find((b) => b.slug.startsWith('otl-' + id + '-'));
}

function gatherBook(id, cacheDir, JSDOM) {
  const conf = BOOKS[id];
  const indexed = otlCards()(id);
  if (!indexed) throw new Error('No OTL card for ' + id);
  // On a re-run the index holds the promoted book; read the catalog card it saved.
  let card = indexed;
  if (indexed.contentType === 'open-textbook-full-text') {
    const saved = JSON.parse(fs.readFileSync(path.join(ROOT, indexed.file), 'utf8')).mirror || {};
    if (!saved.catalogCard) throw new Error('Promoted book ' + indexed.slug + ' has no saved catalog card');
    card = Object.assign({}, saved.catalogCard, { slug: indexed.slug, file: indexed.file });
  }
  newestPageAt = 0;
  const homeDom = new JSDOM(fetchText(conf.url, cacheDir));
  let book;
  let toc;
  let skipped = [];
  try {
    const doc = homeDom.window.document;
    const ld = ldJson(doc) || {};
    const licenseUrl = licenseUrlOf(doc).url;
    book = {
      name: clean(decodeEntities(ld.name || (doc.querySelector('h1') || {}).textContent || card.title, doc)),
      authors: (() => {
        const authorNames = names(ld.author);
        return authorNames.concat(names(ld.editor).filter((n) => !authorNames.includes(n)).map((n) => n + ' (editor)')).map((n) => decodeEntities(n, doc));
      })(),
      publisher: clean(decodeEntities(ld.publisher && ld.publisher.name, doc)),
      licenseUrl, licenseName: clean(ld.license && ld.license.name),
      inLanguage: ld.inLanguage || '',
    };
    toc = readToc(doc, conf.url);
    // A part the book's config names (an audio companion that repeats the chapters) is not copied, nor a page whose
    // title matches skipChapters (a quiz page that keeps only "This section presents a Self-Test").
    const skip = (item) => (conf.skipParts || []).includes(item.part) || (conf.skipChapters || []).some((re) => re.test(item.title));
    skipped = toc.filter(skip).map((item) => ({ title: item.title, url: item.url, part: item.part }));
    toc = toc.filter((item) => !skip(item));
    for (const name of conf.skipParts || []) if (!skipped.some((s) => s.part === name)) throw new Error(id + ': no part named ' + name);
    for (const re of conf.skipChapters || []) if (!skipped.some((s) => re.test(s.title))) throw new Error(id + ': no chapter matches ' + re);
    const ordered = numberOrder(toc);
    if (ordered.some((item, i) => item !== toc[i])) process.stdout.write('  (' + id + ': sections put in number order)\n');
    toc = ordered;
  } finally {
    homeDom.window.close();
  }
  const problems = [];
  if (!ALLOWED_LICENSE.test(book.licenseUrl)) problems.push('book license is not CC BY / BY-SA / CC0: ' + book.licenseUrl);
  const catalogLicense = String(card.license || '').split('linked title: ')[1] || '';
  const sa = /by-sa/.test(book.licenseUrl);
  if (catalogLicense && (/ShareAlike/.test(catalogLicense) !== sa)) problems.push('site license (' + book.licenseUrl + ') does not match the catalog (' + catalogLicense + ')');
  if (book.inLanguage && !/^en/i.test(book.inLanguage)) problems.push('language ' + book.inLanguage);
  if (!toc.length) problems.push('no table of contents found');
  const chapters = [];
  const left = [];
  if (!problems.length) {
    for (const item of toc) {
      const extracted = extractChapter(fetchText(item.url, cacheDir), JSDOM);
      if (extracted.error) { left.push({ title: item.title, url: item.url, reason: extracted.error }); continue; }
      if (!ALLOWED_LICENSE.test(extracted.licenseUrl)) { left.push({ title: item.title, url: item.url, reason: 'chapter license ' + (extracted.licenseUrl || 'missing') }); continue; }
      if (extracted.flagged.length) { left.push({ title: item.title, url: item.url, reason: 'marks other terms: ' + extracted.flagged.join(' / ') }); continue; }
      if (!extracted.stats.words) { left.push({ title: item.title, url: item.url, reason: 'no text' }); continue; }
      if (/by-sa/.test(extracted.licenseUrl) || extracted.shareAlikeSource) book.anyShareAlike = true;
      chapters.push(Object.assign({ item }, extracted));
    }
  }
  const underOtherTerms = left.filter((l) => l.reason !== 'no text').length;
  if (chapters.length && tooMuchLeftOut(underOtherTerms, chapters.length + underOtherTerms)) {
    problems.push(underOtherTerms + ' of ' + (chapters.length + underOtherTerms) + ' chapters are under other terms (limit ' +
      Math.round((1 - MIN_CLEAR_SHARE) * 100) + '%)');
  }
  const totals = chapters.reduce((t, c) => {
    for (const k of Object.keys(c.stats)) t[k] = (t[k] || 0) + c.stats[k];
    return t;
  }, {});
  return { id, conf, card, book, toc, skipped, chapters, left, problems, copiedAt: newestPageAt || Date.now(), survey: Object.assign({ id, title: book.name, license: book.licenseUrl, catalogLicense, chapters: chapters.length, tocItems: toc.length, leftOut: left.length, problems, networkCalls }, totals) };
}

function licenseLabel(url) {
  const m = /licenses\/(by(?:-sa)?)\/(\d\.\d)/.exec(url);
  if (m) return 'CC ' + m[1].toUpperCase() + ' ' + m[2];
  return /publicdomain\/zero/.test(url) ? 'CC0 1.0' : url;
}

// First line of each chapter. The reader's chapter menu only lists lines that
// start "Chapter|Section|Part|Book <number>" (or are a bare Preface/Introduction).
// A book that numbers its own chapters keeps its numbers ("1.1 Rocks" becomes
// "Section 1.1: Rocks"). Its unnumbered pages stay in the chapter before them,
// unless the title names a chapter ("Case Study Chapter 2" is listed as chapter 2).
// Other books are numbered in order.
const OWN_NUMBER = /^(\d{1,3}(?:\.\d{1,3})+)\.?\s+(\S.*)$|^(\d{1,3})\.\s+(\S.*)$|^§\s?(\d{1,4})\.?\s+(\S.*)$/;
const OWN_CHAPTER = /^(chapter|section|part|book)\s+(\d+|[ivxlcdm]+)\b/i;
const NAMES_CHAPTER = /\bchapter\s+(\d{1,3})\b/i;
// Numbered case studies ("Case 3.1: Pineville Hearing") keep their number as a section.
const OWN_CASE = /^(case(?: study)?)\s+(\d{1,3}(?:\.\d{1,3})*)\s*[.:]?\s+(\S.*)$/i;
function chapterLabels(titles) {
  const numbered = titles.filter((t) => OWN_NUMBER.test(t) || OWN_CHAPTER.test(t) || OWN_CASE.test(t)).length;
  if (numbered * 2 < titles.length) return titles.map((t, i) => 'Chapter ' + (i + 1) + ': ' + t);
  return titles.map((t) => {
    const m = OWN_NUMBER.exec(t);
    if (m) return m[1] ? 'Section ' + m[1] + ': ' + m[2] : m[3] ? 'Chapter ' + m[3] + ': ' + m[4] : 'Section ' + m[5] + ': ' + m[6];
    const c = OWN_CASE.exec(t);
    if (c) return 'Section ' + c[2] + ': ' + c[1].charAt(0).toUpperCase() + c[1].slice(1).toLowerCase() + ': ' + c[3];
    const named = NAMES_CHAPTER.exec(t);
    return named && !OWN_CHAPTER.test(t) ? 'Chapter ' + named[1] + ': ' + t : t;
  });
}

// The reader's menu test (reading_library_module.js firstSectionHeading): a line of at
// most 90 characters that starts "Chapter|Section|Part|Book <number>", or a bare word.
const MENU_LINE = /^(chapter|section|part|book)\s+([ivxlcdm]+|\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i;
const MENU_WORD = /^(preface|introduction|prologue|epilogue|appendix|contents)$/i;
const MENU_MAX = 90;
// The reader shortens a long line itself when a title in capitals follows "Chapter 5:" (it lists
// "Chapter 5: Laboratory Experiments: The Rationality of …"), so that line stays whole.
const MENU_LABEL = /^(chapter|section|part|book)\s+([ivxlcdm]+|\d+(\.\d+)*|one|two|three|four|five|six|seven|eight|nine|ten)\s*[.:—–-]/i;
// Any other longer menu line is split at a colon or dash (or a space) so its first line fits.
function fitMenuLine(label) {
  if (label.length <= MENU_MAX || !MENU_LINE.test(label)) return [label];
  const named = MENU_LABEL.exec(label);
  if (named && !/^\s*[a-z]/.test(label.slice(named[0].length))) return [label];
  const head = label.slice(0, MENU_MAX);
  const colon = head.lastIndexOf(': ');
  const dash = Math.max(head.lastIndexOf(' -- '), head.lastIndexOf(' - '));
  if (Math.max(colon, dash) > 15) {
    const end = colon > dash ? colon + 1 : dash;
    return [label.slice(0, end).trim(), label.slice(end).replace(/^\s*(--|-)?\s*/, '').trim()];
  }
  const space = head.lastIndexOf(' ', MENU_MAX - 2);
  return [label.slice(0, space) + '…', label.slice(space + 1)];
}
// A long book whose pages sit in its own parts gets one menu entry per part: the part's
// first page opens with a part line, and each page title follows as a plain heading.
function groupsByPart(items) {
  const parts = new Set(items.map((item) => item.part).filter(Boolean));
  const inPart = items.filter((item) => item.part).length;
  return parts.size >= 3 && items.length >= 25 && inPart >= 0.9 * items.length && items.length >= 3 * parts.size;
}
function partLabel(part, ordinal) {
  const title = part.replace(/^[IVXLCDM]+\.\s+/, '').trim();
  if (MENU_LINE.test(title) || MENU_WORD.test(title)) return title;
  const own = /^(\d{1,3})\s*[-.:]\s*(\S.*)$/.exec(title);
  return own ? 'Part ' + own[1] + ': ' + own[2] : 'Part ' + ordinal + ': ' + title;
}
// A part longer than this keeps a menu entry for each of its pages too, so the reader's
// "current chapter" (read-aloud, AI tools) stays a manageable size.
const PART_MAX_WORDS = 15000;
function menuLines(items) {
  const labels = chapterLabels(items.map((item) => item.title)).map(fitMenuLine);
  if (!groupsByPart(items)) return labels;
  const order = [...new Set(items.map((item) => item.part).filter(Boolean))];
  const partWords = new Map();
  for (const item of items) if (item.part) partWords.set(item.part, (partWords.get(item.part) || 0) + (item.words || 0));
  const opened = new Set();
  return items.map((item, i) => {
    const big = partWords.get(item.part) > PART_MAX_WORDS;
    const own = big ? labels[i] : [item.title];
    if (!item.part || opened.has(item.part)) return item.part ? own : [item.title];
    opened.add(item.part);
    return fitMenuLine(partLabel(item.part, order.indexOf(item.part) + 1)).concat(own);
  });
}

function makeBook(g) {
  if (!g.conf.description || g.conf.description === 'TBD') throw new Error(g.id + ': write a description from the table of contents first');
  const now = new Date();
  const mirroredAt = now.toISOString();
  // Local calendar date the pages were fetched (a cached re-run keeps it), not the UTC one.
  const copied = new Date(g.copiedAt || now);
  const auditedAt = [copied.getFullYear(), copied.getMonth() + 1, copied.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const shareAlike = /by-sa/.test(g.book.licenseUrl) || !!g.book.anyShareAlike;
  const partsShareAlike = shareAlike && !/by-sa/.test(g.book.licenseUrl);
  const shareAlikeNote = partsShareAlike ? ' Some chapters include CC BY-SA material; if you adapt those parts, share your version under CC BY-SA.' : '';
  const license = licenseLabel(g.book.licenseUrl);
  const authors = g.book.authors.length ? g.book.authors : g.card.authors;
  // A book that adapts an older work credits that work's author first.
  const original = g.conf.originalAuthors || [];
  const pages = [];
  const urls = [null];
  const lines = menuLines(g.chapters.map((chapter) => ({ title: chapter.item.title || chapter.title, part: chapter.item.part || '', words: chapter.stats.words })));
  g.chapters.forEach((chapter, i) => {
    const [first, ...more] = lines[i];
    const blocks = more.map((text) => ({ kind: 'heading', text })).concat(chapter.blocks);
    for (const text of wikibooks.chapterPages(first, blocks)) { pages.push(text); urls.push(chapter.item.url); }
  });
  const t = g.survey;
  const note = [
    'Source note: this is a text-only copy of "' + g.book.name + '" by ' + (original.length ? original.join(', ') + ', adapted by ' : '') + authors.join(', ') +
      (g.book.publisher ? ' (' + g.book.publisher + ')' : '') + ', an open textbook listed in the Open Textbook Library.',
    'It was copied on ' + auditedAt + ' from ' + g.chapters.length + ' chapter pages of the book\'s website and is licensed under ' + license + '.',
    'Images, videos, interactive activities, and their credit lines were left out because they can have their own licenses. Use Open original to see them.',
    g.left.length ? g.left.length + (g.left.length === 1 ? ' chapter was' : ' chapters were') + ' left out because ' + (g.left.length === 1 ? 'it marks' : 'they mark') + ' parts as under other terms or could not be read.' : '',
    (g.conf.skipParts || []).length ? 'The "' + g.conf.skipParts.join('", "') + '" part was not copied because it repeats the chapters for listening.' : '',
    (() => {
      const quiz = g.skipped.filter((s) => !(g.conf.skipParts || []).includes(s.part)).length;
      return quiz ? quiz + (quiz === 1 ? ' page was' : ' pages were') + ' not copied because on the book\'s website ' + (g.conf.skipWhy ? 'they ' + g.conf.skipWhy + '.' : (quiz === 1 ? 'it holds' : 'they hold') + ' only an interactive quiz.') : '';
    })(),
    t.math ? 'Formulas may not display correctly as plain text.' : '',
    'If you adapt this text, credit the authors and the license' + (shareAlike && !partsShareAlike ? ', and share your version under the same license.' : '.') + shareAlikeNote,
  ].filter(Boolean).join(' ');
  const allPages = [note].concat(pages);
  const level = wikibooks.readingLevel(allPages);
  const homeUrl = g.conf.url;
  const book = {
    schema: 'allo-reading-book@1',
    slug: g.card.slug,
    title: g.book.name || g.card.title,
    description: g.conf.description + ' Text-only copy; images are at the original.',
    language: 'English',
    langCode: 'en',
    isRtl: false,
    level: level.level,
    orientation: 'portrait',
    sourceId: 'open-textbook-library',
    contentType: 'open-textbook-full-text',
    subjects: g.conf.subjects,
    authors,
    illustrators: [],
    originalAuthors: original,
    publisher: g.book.publisher || g.card.publisher,
    license,
    licenseUrl: g.book.licenseUrl,
    source: {
      id: 'open-textbook-library',
      name: g.book.publisher || 'Open Textbook Library',
      url: homeUrl,
      catalogUrl: g.card.source && g.card.source.url,
      attributionUrl: homeUrl,
      host: new URL(homeUrl).host,
    },
    usagePolicy: {
      access: 'mirrored',
      mirror: true,
      adapt: true,
      ai: true,
      commercial: true,
      attributionRequired: true,
      shareAlike,
      auditedAt,
      auditSource: homeUrl,
      reason: 'The book and every copied chapter are licensed ' + license + ' on the book\'s own website (checked chapter by chapter). Media and chapters marked as under other terms are left out. Credit the authors and keep the license' + (shareAlike && !partsShareAlike ? '; adaptations must be shared under the same license.' : '.') + shareAlikeNote,
    },
    mirror: {
      mirroredAt,
      importer: 'reading_library/import_pressbooks_full_texts.js',
      otlId: Number(g.id),
      catalogCard: { title: g.card.title, authors: g.card.authors, publisher: g.card.publisher, license: g.card.license,
        licenseUrl: g.card.licenseUrl, contentType: g.card.contentType, source: g.card.source, cover: g.card.cover || null },
      chapters: g.chapters.map((c) => ({ title: c.item.title, url: c.item.url, license: c.licenseUrl })),
      leftOut: g.left,
      ...(g.skipped.length ? { skippedParts: g.skipped } : {}),
      mediaCreditsLeftOut: g.chapters.reduce((n, c) => n + c.mediaCreditsLeftOut.length, 0),
      omitted: { images: t.images || 0, media: t.media || 0, formulas: t.math || 0 },
      contentDigest: 'sha256:' + sha256(pages.join('\n\n')),
    },
    externalRecordId: String(g.id),
    readingGrade: level.grade,
    cover: g.card.cover || null,
    audio: null,
  };
  book.pages = allPages.map((text, i) => ({ n: i + 1, img: null, text, sourceUrl: urls[i] || homeUrl }));
  book.stats = { pages: book.pages.length, words: book.pages.reduce((sum, p) => sum + words(p.text), 0) };
  return book;
}

// ---- driver: one short-lived process per book (jsdom keeps parsed documents
// alive; see import_wikibooks_full_texts.js) ----------------------------------
function main() {
  const survey = process.argv.includes('--survey');
  const fetch = process.argv.includes('--fetch');
  const dryRun = process.argv.includes('--dry-run');
  const cacheDir = valueAfter('--cache-dir');
  if (!survey && !fetch) throw new Error('Use --survey or --fetch.');
  if (!cacheDir) throw new Error('--cache-dir <dir> is required.');
  const ids = valueAfter('--only') ? valueAfter('--only').split(',').map(Number) : Object.keys(BOOKS).map(Number);
  const staging = fs.mkdtempSync(path.join(require('os').tmpdir(), 'pb-import-'));
  const report = [];
  const written = [];
  try {
    for (const id of ids) {
      process.stdout.write(id + ' ... ');
      const out = path.join(staging, id + '.json');
      const child = spawnSync(process.execPath, ['--max-old-space-size=4096', __filename, '--worker', String(id), '--cache-dir', cacheDir, '--out', out]
        .concat(fetch ? ['--fetch'] : []), { stdio: ['ignore', 'inherit', 'inherit'] });
      const result = child.status === 0 && fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : { error: 'worker exited ' + child.status };
      if (result.error || (result.survey && result.survey.problems.length)) {
        const message = result.error || result.survey.problems.join('; ');
        report.push(Object.assign({ id, error: message }, result.survey || {}));
        process.stdout.write('FAILED: ' + message + '\n');
        if (fetch && !process.argv.includes('--skip-failed')) throw new Error(id + ': ' + message);
        continue;
      }
      const s = result.survey;
      report.push(Object.assign({}, s, { left: result.left }));
      process.stdout.write(s.title + ': ' + s.chapters + '/' + s.tocItems + ' chapters, ' + s.words + ' words, ' + s.images + ' images, ' +
        s.media + ' media, ' + s.math + ' math, ' + s.code + ' code, ' + s.leftOut + ' left out (' + s.networkCalls + ' requests)\n');
      if (fetch) written.push(result.book);
    }
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
  const reportFile = valueAfter('--report');
  if (reportFile) fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n');
  if (!fetch || dryRun || !written.length) return console.log((fetch ? 'Would write ' + written.length : 'Surveyed ' + report.length) + ' books.');
  const raw = fs.readFileSync(CARD_INDEX_PATH, 'utf8');
  const cardIndex = JSON.parse(raw);
  if (raw !== JSON.stringify(cardIndex)) throw new Error('index_cards.json is not compact JSON; refusing to rewrite its format.');
  const coreRaw = fs.readFileSync(INDEX_PATH, 'utf8');
  const coreIndex = JSON.parse(coreRaw);
  if (coreRaw !== JSON.stringify(coreIndex)) throw new Error('index.json is not compact JSON; refusing to rewrite its format.');
  for (const book of written) fs.writeFileSync(path.join(ROOT, 'books', book.slug + '.json'), JSON.stringify(book, null, 1) + '\n');
  const bySlug = new Map(written.map((book) => [book.slug, wikibooks.indexEntryFromBook(book, 'books/' + book.slug + '.json')]));
  let replaced = 0;
  // Cards were "Not specified"; the books are English, so move them in the language counts.
  const shift = new Map();
  const move = (name, by) => shift.set(name, (shift.get(name) || 0) + by);
  cardIndex.books = cardIndex.books.map((entry) => {
    if (!bySlug.has(entry.slug)) return entry;
    replaced++;
    const next = bySlug.get(entry.slug);
    if (entry.language !== next.language) { move(entry.language, -1); move(next.language, 1); }
    return next;
  });
  if (replaced !== written.length) throw new Error('Only ' + replaced + ' of ' + written.length + ' index entries found.');
  for (const [name, by] of shift) {
    if (!by) continue;
    const row = coreIndex.languages.find((l) => l.name === name);
    if (!row || row.count + by < 0) throw new Error('No language count to adjust for ' + name);
    row.count += by;
  }
  fs.writeFileSync(CARD_INDEX_PATH, JSON.stringify(cardIndex));
  if (shift.size) fs.writeFileSync(INDEX_PATH, JSON.stringify(coreIndex));
  console.log('Wrote ' + written.length + ' books.');
}

function worker() {
  const id = Number(valueAfter('--worker'));
  const out = valueAfter('--out');
  try {
    const g = gatherBook(id, valueAfter('--cache-dir'), wikibooks.loadJsdom());
    const result = { survey: g.survey, left: g.left };
    if (process.argv.includes('--fetch') && !g.problems.length) result.book = makeBook(g);
    fs.writeFileSync(out, JSON.stringify(result));
  } catch (err) {
    fs.writeFileSync(out, JSON.stringify({ error: err.message }));
  }
}

if (require.main === module) {
  if (process.argv.includes('--worker')) worker();
  else main();
}

module.exports = { BOOKS, NOT_PROMOTED, MIN_CLEAR_SHARE, tooMuchLeftOut, ALLOWED_LICENSE, OTHER_TERMS, chapterLabels, menuLines, extractChapter, latexToText, mathmlToText, marksOtherTerms, numberOrder, licenseLabel, parseRobots, readToc, robotsAllow };
