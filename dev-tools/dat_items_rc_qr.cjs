'use strict';

// 80 Original ADA DAT Reading Comprehension (40) & Quantitative Reasoning (40) Items:
// Unit 4 Reading Comprehension (40): 4.1 (10), 4.2 (10), 4.3 (10), 4.4 (10)
// Unit 5 Quantitative Reasoning (40): 5.1 (10), 5.2 (10), 5.3 (10), 5.4 (10)
// Includes programmatic mathCheck() routines on ALL 40 Quantitative Reasoning items.

const { assertClose, assertEqual } = require('./dat_blueprint.cjs');

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit,
    topicId,
    practiceId,
    difficulty,
    cognitiveProcess,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    mathCheck,
  };
}

const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const comb = (n, r) => fact(n) / (fact(r) * fact(n - r));
const perm = (n, r) => fact(n) / fact(n - r);

// =============================================================================
// UNIT 4: READING COMPREHENSION (40 items — 4.1:10, 4.2:10, 4.3:10, 4.4:10)
// Built around 4 authentic dental/biomedical science mini-passages:
//   P1: Enamel Remineralization & Silver Diamine Fluoride (SDF)
//   P2: Periodontal Biofilms, MMP-8 Biomarkers & Systemic Inflammation
//   P3: Titanium vs. Zirconia Dental Implants & Osseointegration
//   P4: CRISPR Gene Editing of Oral Microbiome & Bacteriophage Therapy
// =============================================================================
const RC_ITEMS = [
  // --- Topic 4.1: Biomedical Scientific Detail Retrieval & Terminology Precision (10) ---
  mk(4, '4.1', 'D3', 'foundational', 'understand',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: According to Passage 1, what is the critical dissolution pH of fluorapatite?',
    'pH 4.5',
    ['pH 5.5', 'pH 3.8', 'pH 7.0'],
    'Paragraph 2 explicitly specifies that fluoride converts hydroxyapatite (critical pH 5.5) into acid-resistant fluorapatite with a lower critical dissolution threshold of pH 4.5.',
    [
      'pH 5.5 is the critical dissolution threshold of untreated hydroxyapatite rather than fluoride-converted fluorapatite',
      'three point eight confuses the 38% SDF solution concentration with a pH dissolution threshold',
      'pH 7.0 represents neutral saliva rather than the acidic demineralization cutoff of fluorapatite',
    ]
  ),
  mk(4, '4.1', 'D3', 'foundational', 'understand',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: According to Paragraph 3, which specific dental tissue turns permanently black after topical 38% SDF application?',
    'Demineralized carious dentin',
    ['Intact sound enamel', 'Healthy attached gingiva', 'Unexposed root cementum'],
    'Paragraph 3 directly states that SDF permanently stains demineralized carious dentin black while leaving sound intact enamel unstained.',
    [
      'Paragraph 3 explicitly notes that sound intact enamel remains unstained following topical SDF application',
      'attached gingival mucosa is not named as permanently stained black by demineralized lesion arrest',
      'unexposed root cementum is never described as turning black in Paragraph 3 of the passage',
    ]
  ),
  mk(4, '4.1', 'D3', 'foundational', 'understand',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: Within the dual-ion mechanism described in Paragraph 2, which specific role is attributed to silver ions (Ag+) rather than fluoride ions?',
    'Disrupting the membranes of cariogenic bacteria inside active lesions',
    [
      'Converting hydroxyapatite directly into acid-resistant fluorapatite crystals',
      'Buffering salivary pH rapidly upward above pH 8.0 after meals',
      'Whitening stained anterior dentin back to natural enamel shade',
    ],
    'Paragraph 2 separates the two ions cleanly: silver ions disrupt cariogenic bacterial membranes, whereas fluoride drives the hydroxyapatite-to-fluorapatite mineral conversion.',
    [
      'converting hydroxyapatite into fluorapatite is explicitly the role of fluoride ions, not silver ions (entity-swap trap)',
      'the passage never describes silver ions buffering saliva above pH 8.0',
      'SDF stains carious dentin black rather than whitening stained anterior dentin',
    ]
  ),
  mk(4, '4.1', 'D3', 'foundational', 'understand',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: By what maximum factor does the EPS matrix reduce antibiotic penetration?',
    'Up to 1,000-fold',
    ['Up to 20-fold', 'Up to 100-fold', 'Up to 8-fold'],
    'Paragraph 1 states directly that extracellular polymeric substances (EPS) shielding subgingival plaque biofilms reduce antibiotic penetration by up to 1,000-fold.',
    [
      'twenty refers to the 20 ng/mL aMMP-8 diagnostic rinse cutoff in Paragraph 3, not antibiotic resistance scaling',
      'one hundred understates the 1,000-fold biofilm antibiotic barrier specified in Paragraph 1 by tenfold',
      'eight is the isoform number of matrix metalloproteinase-8 rather than an antibiotic resistance factor',
    ]
  ),
  mk(4, '4.1', 'D3', 'intermediate', 'understand',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: According to Paragraph 2, which host immune cell secretes active MMP-8 collagenase in response to P. gingivalis?',
    'Host neutrophils',
    ['Enamel ameloblasts', 'Dentin odontoblasts', 'Salivary duct myoepithelial cells'],
    'Paragraph 2 explicitly identifies host neutrophils responding to P. gingivalis as the cellular source releasing collagen-degrading aMMP-8.',
    [
      'ameloblasts form tooth enamel during childhood development and are not immune cells secreting aMMP-8',
      'odontoblasts secrete inner tooth dentin rather than releasing neutrophil collagenase into gingival fluid',
      'salivary myoepithelial cells expel saliva from acini and are never mentioned in Passage 2',
    ]
  ),
  mk(4, '4.1', 'D3', 'foundational', 'understand',
    'Passage 3: Titanium vs. Zirconia Implants.\n(P1) A dental implant succeeds through osseointegration: direct structural and functional bonding between living alveolar bone and the implant surface, with no intervening layer of fibrous scar tissue.\n(P2) Grade-4 titanium remains the benchmark, with ten-year survival above 95%. It has drawbacks in particular situations: where the gingiva over the front teeth is thin, the metal can show through as a grayish shadow, and under acidic biofilm wear the surface can shed trace metallic particles.\n(P3) One-piece implants of yttria-stabilized zirconia address the aesthetic problem. They are tooth-colored and attract less plaque, so for thin anterior gingiva they are often preferred. They are not a universal replacement, however: as a ceramic, zirconia carries a risk of brittle fracture under the heavy bite loads on molars, and because the implant is a single piece, it offers less flexibility to adjust the angle of the restoration.\n\nQuestion: How does Paragraph 1 define osseointegration?',
    'Direct living-bone bonding to an implant surface without intervening fibrous tissue',
    [
      'Cushioning of an implant inside a synthetic elastic periodontal ligament sleeve',
      'Cementation of a metallic crown onto a natural tooth root using zinc phosphate',
      'Formation of a thick fibrous scar capsule isolating metal from alveolar bone',
    ],
    'Paragraph 1 defines osseointegration precisely as direct structural and functional attachment between living alveolar bone and the implant surface lacking any intervening fibrous scar layer.',
    [
      'implants lack a natural or synthetic periodontal ligament cushion—they fuse directly to alveolar bone',
      'cementing a crown onto a natural root describes conventional restorative prosthodontics rather than osseointegration',
      'an intervening fibrous scar capsule represents FAILED fibrointegration rather than successful osseointegration',
    ]
  ),
  mk(4, '4.1', 'D3', 'intermediate', 'understand',
    'Passage 3: Titanium vs. Zirconia Implants.\n(P1) A dental implant succeeds through osseointegration: direct structural and functional bonding between living alveolar bone and the implant surface, with no intervening layer of fibrous scar tissue.\n(P2) Grade-4 titanium remains the benchmark, with ten-year survival above 95%. It has drawbacks in particular situations: where the gingiva over the front teeth is thin, the metal can show through as a grayish shadow, and under acidic biofilm wear the surface can shed trace metallic particles.\n(P3) One-piece implants of yttria-stabilized zirconia address the aesthetic problem. They are tooth-colored and attract less plaque, so for thin anterior gingiva they are often preferred. They are not a universal replacement, however: as a ceramic, zirconia carries a risk of brittle fracture under the heavy bite loads on molars, and because the implant is a single piece, it offers less flexibility to adjust the angle of the restoration.\n\nQuestion: Which two specific clinical limitations of one-piece yttria-stabilized zirconia implants are noted in Paragraph 3?',
    'Brittle fracture risk under heavy molar bite loads and reduced prosthetic angulation flexibility',
    [
      'Grayish discoloration through thin anterior gums and metallic particle shedding',
      'Ten-year survival rates below 50% and universal allergic rejection in bone',
      'High plaque biofilm adhesion and rapid galvanic corrosion in neutral saliva',
    ],
    'Paragraph 3 attributes brittle molar-load fracture risk and reduced prosthetic angulation flexibility to one-piece zirconia, contrasting with titanium\'s grayish show-through and metallic wear.',
    [
      'grayish show-through and metallic particle shedding are limitations of TITANIUM in Paragraph 2, not zirconia',
      'the passage never states zirconia has <50% survival or universal allergic rejection',
      'Paragraph 3 explicitly notes LOWER plaque adhesion on zirconia rather than high plaque adhesion',
    ]
  ),
  mk(4, '4.1', 'D3', 'foundational', 'understand',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: According to Paragraph 1, what unintended systemic side effect is linked to wiping out oral nitrate-reducing commensals?',
    'Occasionally elevating resting blood pressure',
    [
      'Permanently staining anterior tooth enamel bright black',
      'Accelerating brittle fracture of posterior molar implants',
      'Triggering autoimmune destruction of salivary amylase',
    ],
    'Paragraph 1 states directly that killing beneficial oral nitrate-reducing commensal bacteria with broad-spectrum chlorhexidine occasionally elevates resting blood pressure.',
    [
      'permanent black carious staining is an SDF effect from Passage 1, not chlorhexidine in Passage 4',
      'posterior implant fracture belongs to zirconia mechanics in Passage 3 rather than chlorhexidine rinses',
      'autoimmune destruction of salivary amylase is never mentioned anywhere in Passage 4',
    ]
  ),
  mk(4, '4.1', 'D3', 'intermediate', 'understand',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: According to Paragraph 3, how do researchers propose countering rapid bacterial receptor mutations that cause single-phage resistance?',
    'Using multi-phage cocktails targeting three distinct bacterial surface receptors simultaneously',
    [
      'Doubling daily chlorhexidine rinse concentration alongside every phage dose',
      'Eliminating CRISPR-Cas9 payloads so phages infect beneficial commensals equally',
      'Delaying Phase I human safety trials until bacterial evolution stops entirely',
    ],
    'Paragraph 3 specifies multi-phage cocktails targeting three distinct surface receptors at once so a single surface mutation cannot confer resistance to the therapy.',
    [
      'P1 specifically critiques broad-spectrum chlorhexidine for harming beneficial commensals rather than pairing it at double strength',
      'infecting commensals destroys the core precision advantage of S. mutans-targeted CRISPR phages',
      'bacterial evolution never stops entirely; multi-receptor cocktails are the active countermeasure described',
    ]
  ),
  mk(4, '4.1', 'D3', 'intermediate', 'understand',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: What diagnostic advantage does the point-of-care oral-rinse aMMP-8 test (>20 ng/mL) offer over traditional dental radiographs according to Paragraph 3?',
    'It flags active collagen breakdown months before visible bone loss appears on X-rays',
    [
      'It permanently eradicates subgingival P. gingivalis biofilms in one rinse',
      'It replaces all mechanical scaling and root planing with oral antibiotics',
      'It measures dental enamel fluorapatite thickness directly without radiation',
    ],
    'Paragraph 3 highlights that elevated salivary/rinse aMMP-8 detects active biochemical tissue destruction months earlier than structural alveolar bone loss becomes visible radiographically.',
    [
      'the aMMP-8 rinse is a diagnostic biomarker assay, not a bactericidal biofilm eradication treatment',
      'nothing in Passage 2 claims a diagnostic rinse replaces mechanical periodontal therapy with oral antibiotics',
      'aMMP-8 measures collagen-degrading enzyme levels, not enamel fluorapatite thickness',
    ]
  ),

  // --- Topic 4.2: Authorial Purpose, Tone & Experimental Paragraph Function (10) ---
  mk(4, '4.2', 'D3', 'foundational', 'analyze',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: What is the primary purpose of Passage 1?',
    'To explain how SDF arrests tooth decay chemically alongside its main cosmetic limit',
    [
      'To urge dental boards to ban all drill-based composite restorations nationwide',
      'To argue that fluorapatite is weaker against bacterial acid than native hydroxyapatite',
      'To chronicle the nineteenth-century mining history of metallic silver ore',
    ],
    'Passage 1 moves smoothly from enamel chemistry (P1) to SDF\'s dual antibacterial/fluorapatite mechanism (P2) and its black dentin-staining aesthetic trade-off (P3).',
    [
      'nowhere does Passage 1 advocate banning conventional composite restorations',
      'Paragraph 2 explicitly states fluorapatite resists acid down to pH 4.5, making it STRONGER than hydroxyapatite (pH 5.5)',
      'silver ore mining history is completely absent from the passage',
    ]
  ),
  mk(4, '4.2', 'D3', 'intermediate', 'analyze',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: Why does the author emphasize in Paragraph 1 that EPS biofilm matrices reduce antibiotic penetration up to 1,000-fold?',
    'To show why plaque biofilms resist simple antibiotics and drive chronic host collagenase injury',
    [
      'To prove that oral neutrophils are incapable of detecting P. gingivalis inside periodontal pockets',
      'To argue that dental radiographs should never be taken during periodontal exams',
      'To show that extracellular polymeric substances dissolve hydroxyapatite directly',
    ],
    'Establishing the 1,000-fold EPS barrier frames why periodontal biofilms persist chronically, driving sustained neutrophil aMMP-8 release (P2) and motivating early biomarker detection (P3).',
    [
      'Paragraph 2 explicitly shows neutrophils DO respond to P. gingivalis by releasing aMMP-8 collagenase',
      'P3 notes aMMP-8 detects breakdown earlier than X-rays without claiming radiographs should never be taken',
      'EPS shields bacteria from antibiotics rather than directly dissolving tooth enamel hydroxyapatite',
    ]
  ),
  mk(4, '4.2', 'D3', 'intermediate', 'analyze',
    'Passage 3: Titanium vs. Zirconia Implants.\n(P1) A dental implant succeeds through osseointegration: direct structural and functional bonding between living alveolar bone and the implant surface, with no intervening layer of fibrous scar tissue.\n(P2) Grade-4 titanium remains the benchmark, with ten-year survival above 95%. It has drawbacks in particular situations: where the gingiva over the front teeth is thin, the metal can show through as a grayish shadow, and under acidic biofilm wear the surface can shed trace metallic particles.\n(P3) One-piece implants of yttria-stabilized zirconia address the aesthetic problem. They are tooth-colored and attract less plaque, so for thin anterior gingiva they are often preferred. They are not a universal replacement, however: as a ceramic, zirconia carries a risk of brittle fracture under the heavy bite loads on molars, and because the implant is a single piece, it offers less flexibility to adjust the angle of the restoration.\n\nQuestion: Which phrase best characterizes the author’s tone in comparing titanium and zirconia dental implants?',
    'Balanced and clinically analytical',
    [
      'Partisan advocacy dismissing titanium as obsolete',
      'Sarcastic ridicule of aesthetic dental dentistry',
      'Alarmist warning against placing any dental implants',
    ],
    'The author weighs concrete pros and cons for BOTH materials—titanium\'s >95% survival vs. grayish show-through, and zirconia\'s aesthetics/low plaque vs. brittle molar fracture risk.',
    [
      'highlighting titanium\'s >95% ten-year survival alongside zirconia\'s molar fracture risk refutes calling titanium obsolete',
      'no sarcasm or mockery appears anywhere in the clinical material comparison',
      'reporting >95% ten-year implant survival is far from an alarmist warning against implants',
    ]
  ),
  mk(4, '4.2', 'D3', 'foundational', 'analyze',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: What structural function does Paragraph 1 serve in Passage 4?',
    'It sets up the broad-spectrum collateral-damage problem motivating targeted CRISPR phages',
    [
      'It proves that chlorhexidine mouthwash completely prevents Streptococcus mutans cavities',
      'It argues that resting blood pressure is unrelated to oral microbiome composition',
      'It summarizes completed Phase III clinical outcomes of multi-phage cocktails',
    ],
    'Paragraph 1 defines the clinical drawback of non-selective antimicrobials (loss of nitrate-reducing commensals), setting up P2\'s targeted S. mutans-only phage solution.',
    [
      'P1 critiques chlorhexidine\'s collateral damage rather than celebrating total cavity prevention',
      'P1 explicitly links killing oral nitrate-reducing bacteria to occasionally elevated blood pressure',
      'P3 notes phage therapy is still strictly in early Phase I safety trials, not completed Phase III trials',
    ]
  ),
  mk(4, '4.2', 'D3', 'intermediate', 'analyze',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: Which description best matches the author’s attitude toward CRISPR-armed oral bacteriophage therapy in Paragraph 3?',
    'Cautiously interested while highlighting evolutionary resistance and early-trial hurdles',
    [
      'Convinced that single-phage rinses are ready for over-the-counter pharmacy sale today',
      'Certain that bacterial receptor mutations make phage therapy permanently impossible',
      'Indifferent to whether antimicrobial rinses spare beneficial oral commensal flora',
    ],
    'Highlighting precision targeting (P2) while flagging receptor-mutation resistance and early Phase I status (P3) reflects classic cautious scientific appraisal.',
    [
      'noting early Phase I status and single-phage resistance directly contradicts immediate over-the-counter readiness',
      'proposing three-receptor multi-phage cocktails shows the author views resistance as manageable, not permanently impossible',
      'Paragraph 1 specifically opens by stressing the systemic importance of sparing beneficial commensals',
    ]
  ),
  mk(4, '4.2', 'D3', 'intermediate', 'analyze',
    'Passage 3: Titanium vs. Zirconia Implants.\n(P1) A dental implant succeeds through osseointegration: direct structural and functional bonding between living alveolar bone and the implant surface, with no intervening layer of fibrous scar tissue.\n(P2) Grade-4 titanium remains the benchmark, with ten-year survival above 95%. It has drawbacks in particular situations: where the gingiva over the front teeth is thin, the metal can show through as a grayish shadow, and under acidic biofilm wear the surface can shed trace metallic particles.\n(P3) One-piece implants of yttria-stabilized zirconia address the aesthetic problem. They are tooth-colored and attract less plaque, so for thin anterior gingiva they are often preferred. They are not a universal replacement, however: as a ceramic, zirconia carries a risk of brittle fracture under the heavy bite loads on molars, and because the implant is a single piece, it offers less flexibility to adjust the angle of the restoration.\n\nQuestion: Why does Paragraph 2 cite titanium’s >95% ten-year survival rate right before discussing grayish gingival show-through?',
    'To establish titanium\'s proven survival benchmark before noting the aesthetic niche for zirconia',
    [
      'To contradict Paragraph 1\'s definition of direct bone osseointegration',
      'To prove that titanium implants never shed trace metallic wear particles',
      'To argue that aesthetic anterior teeth experience heavier bite forces than posterior molars',
    ],
    'Citing >95% ten-year survival establishes why titanium remains the clinical gold standard, clarifying that zirconia targets specific aesthetic/thin-gingiva niches rather than fixing poor survival.',
    [
      'titanium\'s >95% survival validates rather than contradicts Paragraph 1\'s osseointegration mechanism',
      'Paragraph 2 immediately notes titanium DOES shed trace metallic particles under acidic wear',
      'Paragraph 3 explicitly associates high bite loads with posterior molars rather than anterior teeth',
    ]
  ),
  mk(4, '4.2', 'D3', 'advanced', 'analyze',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: Which title BEST captures the complete scope of Passage 2 from Paragraph 1 through Paragraph 3?',
    'Biofilm Resilience, Host aMMP-8 Breakdown, and Early Periodontal Diagnostics',
    [
      'Why Oral Antibiotics Are the Only Effective Treatment for Dental Plaque',
      'How Radiographic X-Rays Eliminated the Need for Salivary Biomarker Testing',
      'A Complete Taxonomic Catalog of Beneficial Oral Nitrate-Reducing Bacteria',
    ],
    'This title integrates all three paragraphs cleanly: EPS biofilm resilience (P1), neutrophil aMMP-8 collagen breakdown (P2), and early oral-rinse diagnostic detection (P3).',
    [
      'Paragraph 1 explicitly explains that EPS reduces antibiotic penetration up to 1,000-fold, opposite to calling antibiotics the sole cure',
      'Paragraph 3 shows salivary aMMP-8 detects tissue injury MONTHS BEFORE X-rays, rather than X-rays replacing biomarkers',
      'nitrate-reducing commensals appear in Passage 4, not Passage 2',
    ]
  ),
  mk(4, '4.2', 'D3', 'foundational', 'analyze',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: In Paragraph 3, why does the author contrast black-stained carious dentin with unstained sound enamel?',
    'To clarify that SDF blackens demineralized lesions without staining healthy enamel',
    [
      'To prove that healthy enamel contains zero carbonated hydroxyapatite',
      'To claim that anterior cosmetic staining is completely nonexistent with SDF',
      'To demonstrate that silver ions react exclusively with intact enamel rods',
    ],
    'Specifying that sound enamel stays unstained prevents readers from assuming SDF blackens whole teeth, pinpointing the cosmetic issue specifically to open carious dentin.',
    [
      'Paragraph 1 explicitly states healthy enamel is 96% carbonated hydroxyapatite',
      'Paragraph 3 specifically notes black dentin staining DOES limit anterior cosmetic acceptance',
      'silver blackening occurs in demineralized carious dentin, not intact sound enamel',
    ]
  ),
  mk(4, '4.2', 'D3', 'intermediate', 'analyze',
    'This set has four passages. Passage 1 (silver diamine fluoride): enamel dissolves in acid below pH 5.5; SDF’s silver and fluoride ions arrest decay without drilling; SDF stains carious dentin black, limiting its use on front teeth. Passage 2 (periodontal biofilms): EPS-shielded plaque biofilms resist antibiotics and drive chronic neutrophil aMMP-8 collagen breakdown; an oral-rinse aMMP-8 test flags breakdown before X-rays do but does not replace an examination. Passage 3 (implants): osseointegration bonds bone to implant; titanium has >95% ten-year survival but can show gray through thin gums; zirconia is tooth-colored but brittle under molar loads. Passage 4 (phage therapy): chlorhexidine kills beneficial nitrate-reducing bacteria; CRISPR-armed phages target S. mutans alone; resistance and early Phase I trials remain hurdles.\n\nQuestion: Across Passages 1 through 4, which shared organizational structure appears in EVERY passage?',
    'Biological/clinical mechanism -> Targeted innovation -> Practical constraint or clinical trade-off',
    [
      'Biographical sketch of one dentist -> Legal lawsuit -> Legislative tax reform',
      'Unqualified endorsement of one commercial brand -> Attack on rival clinics -> Pricing chart',
      'Purely historical timeline ending in 1950 with zero modern clinical considerations',
    ],
    'Each dental-science passage introduces a baseline clinical challenge, explains a mechanistic biomedical advance, and balances it with concrete clinical limitations or trial caveats.',
    [
      'none of the four passages contain dentist biographies, legal lawsuits, or tax legislation',
      'all four passages maintain objective scientific neutrality with zero brand endorsements or clinic attacks',
      'all four passages evaluate modern clinical dentistry (38% SDF, aMMP-8 rinse, zirconia, Phase I CRISPR-phage)',
    ]
  ),
  mk(4, '4.2', 'D3', 'advanced', 'analyze',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: Why does Paragraph 3 pair "three distinct surface receptors" with "early Phase I" human safety trials in the closing paragraph?',
    'To note that even well-designed cocktails still require rigorous human safety and efficacy trials',
    [
      'To argue that Phase I trials have already proved multi-phage cocktails cure severe periodontitis',
      'To suggest that regulatory agencies should waive human safety trials for engineered viruses',
      'To prove that S. mutans lacks surface proteins capable of mutating under selection pressure',
    ],
    'Pairing the multi-receptor engineering strategy with its early Phase I status balances mechanistic promise against real-world regulatory and translational timelines.',
    [
      'early Phase I trials evaluate initial human safety rather than proving clinical cure of periodontitis',
      'nothing in the passage advocates waiving human safety oversight for engineered bacteriophages',
      'Paragraph 3 explicitly warns that rapid bacterial receptor mutations DO occur unless three receptors are targeted',
    ]
  ),

  // --- Topic 4.3: Clinical Study Inference, Controls & Evidence Generalization (10) ---
  mk(4, '4.3', 'D3', 'foundational', 'analyze',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: Based on Passage 1, for which patient scenario is 38% SDF MOST clinically advantageous?',
    'Arresting deep posterior primary-molar decay in an anxious toddler who cannot tolerate drilling',
    [
      'Bleaching healthy front maxillary incisors for an adult seeking brighter smile aesthetics',
      'Rebuilding a fractured porcelain bridge on a titanium posterior molar implant',
      'Treating a front-tooth cavity in a patient who refuses any visible dark discoloration',
    ],
    'Posterior primary (baby) teeth in a young child who cannot sit for drilling maximize SDF\'s painless non-invasive arrest while minimizing anterior cosmetic staining concerns.',
    [
      'SDF is a caries-arresting agent that leaves sound enamel unstained rather than a cosmetic tooth-whitening bleach',
      'SDF acts chemically on mineralized tooth hydroxyapatite and bacteria, not synthetic porcelain or titanium',
      'SDF permanently stains carious dentin black, directly conflicting with an anterior patient refusing dark discoloration',
    ]
  ),
  mk(4, '4.3', 'D3', 'intermediate', 'analyze',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: Based on Passage 2, what can be inferred about periodontal tissue destruction?',
    'Much of periodontal ligament breakdown is driven indirectly by host inflammatory enzymes',
    [
      'Host neutrophils play zero role in degrading periodontal ligament collagen fibers',
      'Prescribing low-dose systemic antibiotics alone effortlessly eradicates mature EPS biofilms',
      'Patients with normal dental X-rays never experience active collagen degradation',
    ],
    'Paragraph 2 explains that host neutrophils—triggered by P. gingivalis—release collagen-cleaving aMMP-8, meaning host-derived enzymes actively drive periodontal ligament destruction.',
    [
      'Paragraph 2 explicitly identifies host neutrophils as the exact source of collagen-degrading aMMP-8',
      'Paragraph 1 states EPS reduces antibiotic penetration up to 1,000-fold, making solo low-dose antibiotics ineffective',
      'Paragraph 3 states elevated aMMP-8 detects active tissue breakdown months BEFORE radiographic bone loss appears',
    ]
  ),
  mk(4, '4.3', 'D3', 'intermediate', 'analyze',
    'Passage 3: Titanium vs. Zirconia Implants.\n(P1) A dental implant succeeds through osseointegration: direct structural and functional bonding between living alveolar bone and the implant surface, with no intervening layer of fibrous scar tissue.\n(P2) Grade-4 titanium remains the benchmark, with ten-year survival above 95%. It has drawbacks in particular situations: where the gingiva over the front teeth is thin, the metal can show through as a grayish shadow, and under acidic biofilm wear the surface can shed trace metallic particles.\n(P3) One-piece implants of yttria-stabilized zirconia address the aesthetic problem. They are tooth-colored and attract less plaque, so for thin anterior gingiva they are often preferred. They are not a universal replacement, however: as a ceramic, zirconia carries a risk of brittle fracture under the heavy bite loads on molars, and because the implant is a single piece, it offers less flexibility to adjust the angle of the restoration.\n\nQuestion: Based on Passage 3, which implant pairing best aligns with the passage?',
    'Zirconia for a thin-gingiva anterior incisor and titanium for a heavy-load posterior molar',
    [
      'Zirconia strictly for heavy posterior molars and titanium strictly for thin anterior incisors',
      'Neither titanium nor zirconia because neither material osseointegrates with living bone',
      'Two-piece plastic implants because both titanium and zirconia fail within one year',
    ],
    'Matching zirconia\'s aesthetics to thin anterior gums while matching titanium\'s toughness to heavy posterior molar bite forces minimizes each material\'s stated weakness.',
    [
      'placing zirconia under heavy molar loads and titanium under thin anterior gums exposes BOTH materials\' exact documented weaknesses',
      'Passage 3 notes both materials osseointegrate, with titanium achieving >95% ten-year survival',
      'plastic implants are never mentioned, and titanium exceeds 95% ten-year survival rather than failing within one year',
    ]
  ),
  mk(4, '4.3', 'D3', 'advanced', 'analyze',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: Based on Passage 4, which inference is BEST supported?',
    'Preserving beneficial oral commensals carries physiological benefits extending beyond local cavity prevention',
    [
      'Streptococcus mutans is the primary oral bacterium responsible for lowering human blood pressure',
      'Every patient who uses chlorhexidine once develops permanent severe hypertension',
      'Engineered bacteriophages permanently immunize patients against all bacterial infections',
    ],
    'Linking the loss of oral nitrate-reducing commensals to elevated resting blood pressure implies that healthy oral flora contributes directly to systemic vascular homeostasis.',
    [
      'S. mutans is the targeted cariogenic pathogen, whereas beneficial nitrate-reducing commensals support blood-pressure regulation',
      'Paragraph 1 carefully qualifies the effect as "occasionally elevating resting blood pressure," not permanent hypertension after one use',
      'the CRISPR phages target S. mutans virulence genes specifically rather than immunizing against all bacterial infections',
    ]
  ),
  mk(4, '4.3', 'D3', 'intermediate', 'analyze',
    'Suppose a 6-week laboratory study applies a new anti-biofilm gel to extracted bovine enamel discs in vitro and reports 60% less S. mutans adhesion. Which methodological caveat is MOST relevant before recommending it to patients?',
    'Extracted bovine discs lack human saliva buffering, immune enzymes, dietary cycles, and long follow-up',
    [
      'Bovine teeth contain zero calcium phosphate minerals, invalidating every adhesion assay',
      'Six weeks is far too long a duration to evaluate bacterial adhesion in any laboratory',
      'A 60% reduction in bacterial adhesion proves mathematically that cavities will rise in humans',
    ],
    'Laboratory in vitro models on extracted discs omit complex living oral variables (salivary flow, pellicle proteins, host neutrophils, dietary acids, and multi-year wear), requiring human RCTs.',
    [
      'bovine enamel does contain hydroxyapatite, which is why researchers use it as an initial in vitro screening proxy',
      'six weeks is short relative to multi-year clinical caries development rather than too long for lab adhesion',
      'lower pathogen adhesion suggests potential benefit rather than mathematically proving cavities will rise',
    ]
  ),
  mk(4, '4.3', 'D3', 'intermediate', 'analyze',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: If a patient shows normal alveolar bone height on today’s bitewing X-ray YET tests at 45 ng/mL on the point-of-care aMMP-8 rinse (cutoff >20 ng/mL), what does Passage 2 imply?',
    'Active subclinical collagen breakdown is likely underway prior to radiographically visible bone loss',
    [
      'The aMMP-8 test must be broken because collagen cannot degrade before X-rays change',
      'The patient has zero periodontal risk and needs no preventive follow-up for five years',
      'The patient\'s tooth enamel has completely converted into fluorapatite',
    ],
    'Paragraph 3 explicitly explains that elevated aMMP-8 (>20 ng/mL) serves as an early biochemical warning sign months before structural bone loss registers on radiographs.',
    [
      'Paragraph 3 directly establishes that biochemical aMMP-8 elevation precedes visible radiographic bone loss by months',
      '45 ng/mL is more than double the 20 ng/mL warning threshold, indicating elevated active risk rather than zero risk',
      'aMMP-8 measures periodontal collagenase activity rather than enamel fluorapatite conversion',
    ]
  ),
  mk(4, '4.3', 'D3', 'foundational', 'analyze',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: Based on Passage 1, what happens when an acidic sports drink lowers plaque pH to 5.0 around an untreated tooth versus a fluorapatite-treated surface?',
    'Untreated hydroxyapatite begins demineralizing, whereas fluorapatite stays above its pH 4.5 threshold',
    [
      'Both hydroxyapatite and fluorapatite demineralize at identical rapid speeds at pH 5.0',
      'Fluorapatite demineralizes rapidly at pH 5.0 while untreated hydroxyapatite stays completely intact',
      'Neither mineral dissolves at pH 5.0 because both require pH below 3.0 to demineralize',
    ],
    'At pH 5.0, acidity sits strictly BELOW hydroxyapatite\'s critical pH (5.5 -> dissolves) yet strictly ABOVE fluorapatite\'s critical pH (4.5 -> remains stable).',
    [
      'fluorapatite\'s 1.0-unit lower critical pH (4.5 vs. 5.5) specifically prevents rapid demineralization inside the pH 4.5–5.5 window',
      'this completely reverses the critical pH values stated in Paragraphs 1 and 2',
      'Paragraph 1 explicitly sets hydroxyapatite\'s critical pH at 5.5, well above pH 3.0',
    ],
    () => assertEqual(5.0 < 5.5 && 5.0 > 4.5, true, 'rc-4.3-7')
  ),
  mk(4, '4.3', 'D3', 'advanced', 'analyze',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: If a clinical investigator wants to test whether the three-phage CRISPR cocktail lowers 24-month caries incidence better than standard fluoride toothpaste, which control design is MOST rigorous?',
    'A double-blind randomized controlled trial comparing fluoride + active phage cocktail versus fluoride + identical placebo rinse',
    [
      'An unblinded survey asking phage-company employees whether their teeth feel cleaner after two weeks',
      'Comparing phage-treated wealthy adults against untreated low-income pediatric patients with no fluoride',
      'Testing the phage cocktail strictly on sterilized plastic typodont teeth lacking living bacteria',
    ],
    'Random assignment, double blinding, matched standard-of-care fluoride baseline, and an identical placebo rinse eliminate selection bias, observer bias, and ethical withholding of proven fluoride care.',
    [
      'unblinded two-week employee surveys suffer severe observer bias, conflict of interest, and insufficient caries follow-up',
      'comparing unmatched demographics and withholding standard fluoride introduces massive socioeconomic and ethical confounders',
      'sterilized plastic teeth lack both living S. mutans biofilms and human salivary host factors',
    ]
  ),
  mk(4, '4.3', 'D3', 'intermediate', 'analyze',
    'Passage 3: Titanium vs. Zirconia Implants.\n(P1) A dental implant succeeds through osseointegration: direct structural and functional bonding between living alveolar bone and the implant surface, with no intervening layer of fibrous scar tissue.\n(P2) Grade-4 titanium remains the benchmark, with ten-year survival above 95%. It has drawbacks in particular situations: where the gingiva over the front teeth is thin, the metal can show through as a grayish shadow, and under acidic biofilm wear the surface can shed trace metallic particles.\n(P3) One-piece implants of yttria-stabilized zirconia address the aesthetic problem. They are tooth-colored and attract less plaque, so for thin anterior gingiva they are often preferred. They are not a universal replacement, however: as a ceramic, zirconia carries a risk of brittle fracture under the heavy bite loads on molars, and because the implant is a single piece, it offers less flexibility to adjust the angle of the restoration.\n\nQuestion: Based on Passage 3, which preventive step would most directly help preserve long-term peri-implant health around a titanium fixture?',
    'Controlling acidic plaque biofilms around the implant collar via thorough hygiene',
    [
      'Encouraging acidic biofilm buildup to polish the titanium oxide layer smooth',
      'Replacing alveolar bone around the implant with a thick fibrous scar capsule',
      'Substituting a one-piece zirconia crown under heavy bruxism molar grinding loads',
    ],
    'Because acidic biofilm wear drives metallic particle shedding from titanium surfaces, rigorous plaque control directly reduces local corrosion and peri-implant inflammation.',
    [
      'acidic biofilm accelerates metallic particle shedding rather than beneficially polishing the titanium surface',
      'fibrous scar encapsulation represents failure of osseointegration rather than a protective tissue layer',
      'Paragraph 3 warns that zirconia faces brittle fracture risk under heavy molar bite loads',
    ]
  ),
  mk(4, '4.3', 'D3', 'advanced', 'analyze',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: Paragraph 3 notes that single-phage therapy fails rapidly through bacterial surface-receptor mutations. Suppose a bacterial strain mutates one receptor at rate 10^-6 per division; under independent mutations across 3 receptors targeted by a cocktail, why does resistance drop dramatically?',
    'Simultaneous independent mutations across three receptors occur near (10^-6)^3 = 10^-18, far rarer',
    [
      'Adding two extra phages increases the bacterial mutation rate threefold to 3 * 10^-6',
      'Three phages fuse chemically into a broad-spectrum chlorhexidine molecule inside saliva',
      'Targeting three receptors eliminates the need for any CRISPR-Cas9 gene cleavage completely',
    ],
    'Under independent evolutionary events, requiring three simultaneous receptor escapes multiplies probabilities ((10^-6)^3 = 10^-18), explaining quantitatively why 3-phage cocktails thwart resistance.',
    [
      'independent probabilities multiply rather than add, making escape drastically RARER rather than three times more common',
      'bacteriophages are biological viruses rather than chemical precursors of synthetic chlorhexidine',
      'the CRISPR payload specifically targets virulence genes alongside receptor-mediated phage entry',
    ],
    () => assertClose((1e-6) ** 3, 1e-18, 1e-24, 'rc-4.3-10')
  ),

  // --- Topic 4.4: Statement-and-Reason Evaluation & Applied Dental-Science Transfer (10) ---
  mk(4, '4.4', 'D3', 'foundational', 'evaluate',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: Statement-and-Reason: "Topical 38% SDF strengthens enamel against bacterial acid BECAUSE fluoride ions convert carbonated hydroxyapatite into fluorapatite with a lower critical pH of 4.5." Evaluate this compound claim.',
    'Both the SDF acid-resistance statement and fluorapatite pH reason are true and causally related',
    [
      'Both the SDF acid-resistance statement and fluorapatite pH reason are true, yet causally unrelated',
      'The SDF acid-resistance statement is true, while the fluorapatite pH reason is factually false',
      'The SDF acid-resistance statement is false, while the fluorapatite pH reason is factually true',
    ],
    'Clause 1 is true (P2), Clause 2 is true (critical pH drops 5.5 -> 4.5), and lower critical pH directly explains chemically why fluorapatite resists bacterial acid dissolution.',
    [
      'lowering critical dissolution pH from 5.5 to 4.5 is the exact chemical cause of acid resistance, not an unrelated coincidence',
      'Paragraph 2 explicitly verifies that fluorapatite lowers critical pH to 4.5, so the reason is true',
      'Paragraph 2 explicitly confirms SDF increases enamel acid resistance via fluorapatite formation, so the statement is true',
    ]
  ),
  mk(4, '4.4', 'D3', 'intermediate', 'evaluate',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: Statement-and-Reason: "38% SDF permanently stains demineralized carious dentin black BECAUSE intact sound tooth enamel consists of 96% carbonated hydroxyapatite." Evaluate this compound claim.',
    'Both the black-staining statement and 96%-enamel reason are true, yet causally unrelated',
    [
      'Both the black-staining statement and 96%-enamel reason are true and causally related',
      'The black-staining statement is true, while the 96%-enamel reason is factually false',
      'Both the black-staining statement and 96%-enamel reason are factually false',
    ],
    'Both clauses are explicitly stated as true in Passage 1 (P3 and P1), yet enamel\'s 96% mineral composition does NOT cause silver blackening of demineralized carious dentin—classic DAT True/True Unrelated!',
    [
      'two true facts from different paragraphs do not satisfy BECAUSE when enamel mineral percentage does not cause dentin blackening',
      'Paragraph 1 explicitly states enamel is 96% carbonated hydroxyapatite, making the reason factually true',
      'both clauses appear verbatim in Paragraphs 1 and 3, so neither clause is factually false',
    ]
  ),
  mk(4, '4.4', 'D3', 'intermediate', 'evaluate',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: Statement-and-Reason: "Subgingival periodontal biofilms respond rapidly to low-dose oral antibiotics alone BECAUSE extracellular polymeric substances (EPS) increase antibiotic penetration 1,000-fold." Evaluate this compound claim.',
    'Both the rapid-antibiotic statement and EPS-penetration reason are factually false',
    [
      'Both the rapid-antibiotic statement and EPS-penetration reason are true and causally related',
      'The rapid-antibiotic statement is true, while the EPS-penetration reason is factually false',
      'The rapid-antibiotic statement is false, while the EPS-penetration reason is factually true',
    ],
    'Paragraph 1 states EPS REDUCES (not increases!) antibiotic penetration up to 1,000-fold, so biofilms resist simple antibiotic monotherapy—making BOTH Clause 1 and Clause 2 false.',
    [
      'this falls for the directional inversion trap ("increases" instead of "reduces") across both clauses',
      'biofilms resist low-dose oral antibiotics because of EPS shielding, so Clause 1 is false rather than true',
      'EPS reduces rather than increases antibiotic penetration 1,000-fold, making Clause 2 false as well',
    ]
  ),
  mk(4, '4.4', 'D3', 'intermediate', 'evaluate',
    'Passage 2: Periodontal Biofilms and aMMP-8.\n(P1) Subgingival dental plaque is not a loose film of germs but a structured, multispecies biofilm. Its bacteria are embedded in extracellular polymeric substances (EPS) that can reduce antibiotic penetration up to 1,000-fold, one reason established periodontal biofilms resist antibiotics given alone and persist for years.\n(P2) Much of the tissue damage is done by the host. Because the shielded biofilm persists, the immune response becomes chronic: neutrophils responding to Porphyromonas gingivalis release active matrix metalloproteinase-8 (aMMP-8), a collagenase that degrades the collagen of the periodontal ligament. The response meant to contain the infection thus helps destroy the tissue that anchors the tooth.\n(P3) Because this enzyme activity comes before bone loss, it can serve as an early warning. Point-of-care oral-rinse tests that flag aMMP-8 above 20 ng/mL can detect active tissue breakdown months before bone loss appears on radiographs. The test does not replace a periodontal examination, however: a high reading signals active breakdown that a clinician must still locate and confirm.\n\nQuestion: Statement-and-Reason: "Oral-rinse aMMP-8 testing (>20 ng/mL) flags periodontal tissue destruction earlier than dental X-rays BECAUSE host neutrophils release active collagen-degrading MMP-8 before bone loss becomes radiographically visible." Evaluate.',
    'Both the early-detection statement and neutrophil-aMMP-8 reason are true and causally related',
    [
      'Both the early-detection statement and neutrophil-aMMP-8 reason are true, yet causally unrelated',
      'The early-detection statement is true, while the neutrophil-aMMP-8 reason is factually false',
      'The early-detection statement is false, while the neutrophil-aMMP-8 reason is factually true',
    ],
    'Both clauses are explicitly confirmed by Paragraphs 2 and 3, and early biochemical collagenase release by neutrophils directly causes aMMP-8 to rise months before radiographic bone loss appears.',
    [
      'neutrophil release of aMMP-8 prior to X-ray bone loss is the exact mechanistic reason early rinse detection works',
      'Paragraphs 2 and 3 confirm host neutrophils release aMMP-8 ahead of radiographic changes, so the reason is true',
      'Paragraph 3 explicitly verifies earlier detection than radiographs, so the statement is true',
    ]
  ),
  mk(4, '4.4', 'D3', 'advanced', 'evaluate',
    'Passage 3: Titanium vs. Zirconia Implants.\n(P1) A dental implant succeeds through osseointegration: direct structural and functional bonding between living alveolar bone and the implant surface, with no intervening layer of fibrous scar tissue.\n(P2) Grade-4 titanium remains the benchmark, with ten-year survival above 95%. It has drawbacks in particular situations: where the gingiva over the front teeth is thin, the metal can show through as a grayish shadow, and under acidic biofilm wear the surface can shed trace metallic particles.\n(P3) One-piece implants of yttria-stabilized zirconia address the aesthetic problem. They are tooth-colored and attract less plaque, so for thin anterior gingiva they are often preferred. They are not a universal replacement, however: as a ceramic, zirconia carries a risk of brittle fracture under the heavy bite loads on molars, and because the implant is a single piece, it offers less flexibility to adjust the angle of the restoration.\n\nQuestion: Statement-and-Reason: "One-piece yttria-stabilized zirconia implants are preferred over titanium for thin anterior gingiva aesthetics BECAUSE zirconia is tooth-colored and avoids titanium’s grayish soft-tissue show-through." Evaluate.',
    'Both the anterior-zirconia statement and tooth-colored reason are true and causally related',
    [
      'Both the anterior-zirconia statement and tooth-colored reason are true, yet causally unrelated',
      'The anterior-zirconia statement is true, while the tooth-colored reason is factually false',
      'Both the anterior-zirconia statement and tooth-colored reason are factually false',
    ],
    'Paragraphs 2 and 3 confirm both statements directly, and zirconia\'s tooth-colored ceramic appearance directly explains why it solves titanium\'s grayish gingival shadow in anterior sites.',
    [
      'avoiding grayish show-through with a tooth-colored ceramic is directly causal for anterior aesthetic preference',
      'Paragraph 3 explicitly attributes tooth-colored aesthetics to zirconia, making the reason true',
      'both clauses match Paragraphs 2 and 3 accurately, ruling out both-false',
    ]
  ),
  mk(4, '4.4', 'D3', 'intermediate', 'evaluate',
    'Passage 3: Titanium vs. Zirconia Implants.\n(P1) A dental implant succeeds through osseointegration: direct structural and functional bonding between living alveolar bone and the implant surface, with no intervening layer of fibrous scar tissue.\n(P2) Grade-4 titanium remains the benchmark, with ten-year survival above 95%. It has drawbacks in particular situations: where the gingiva over the front teeth is thin, the metal can show through as a grayish shadow, and under acidic biofilm wear the surface can shed trace metallic particles.\n(P3) One-piece implants of yttria-stabilized zirconia address the aesthetic problem. They are tooth-colored and attract less plaque, so for thin anterior gingiva they are often preferred. They are not a universal replacement, however: as a ceramic, zirconia carries a risk of brittle fracture under the heavy bite loads on molars, and because the implant is a single piece, it offers less flexibility to adjust the angle of the restoration.\n\nQuestion: Statement-and-Reason: "Grade-4 titanium implants achieve >95% ten-year clinical survival BECAUSE one-piece zirconia implants carry elevated brittle fracture risk under heavy molar loads." Evaluate.',
    'Both the titanium-survival statement and zirconia-fracture reason are true, yet causally unrelated',
    [
      'Both the titanium-survival statement and zirconia-fracture reason are true and causally related',
      'The titanium-survival statement is false, while the zirconia-fracture reason is factually true',
      'The titanium-survival statement is true, while the zirconia-fracture reason is factually false',
    ],
    'Both facts are true (P2 and P3), yet zirconia\'s molar brittleness does NOT biologically cause titanium to achieve >95% osseointegration survival—classic True/True Unrelated!',
    [
      'titanium\'s high survival stems from its own osseointegration and toughness, not from a flaw in zirconia',
      'Paragraph 2 explicitly states titanium achieves >95% ten-year survival, so the statement is true',
      'Paragraph 3 explicitly notes brittle molar-load fracture risk for zirconia, so the reason is true',
    ]
  ),
  mk(4, '4.4', 'D3', 'foundational', 'evaluate',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: Statement-and-Reason: "Broad-spectrum chlorhexidine mouthwash can occasionally raise resting blood pressure BECAUSE it wipes out beneficial oral nitrate-reducing commensal bacteria alongside pathogens." Evaluate.',
    'Both the chlorhexidine-BP statement and nitrate-commensal reason are true and causally related',
    [
      'Both the chlorhexidine-BP statement and nitrate-commensal reason are true, yet causally unrelated',
      'The chlorhexidine-BP statement is true, while the nitrate-commensal reason is factually false',
      'The chlorhexidine-BP statement is false, while the nitrate-commensal reason is factually true',
    ],
    'Paragraph 1 directly connects chlorhexidine\'s collateral killing of beneficial nitrate-reducing oral bacteria to occasional elevations in resting blood pressure.',
    [
      'Paragraph 1 explicitly presents loss of nitrate-reducing commensals as the cause of the blood-pressure effect',
      'Paragraph 1 confirms chlorhexidine wipes out nitrate-reducing commensals, making the reason true',
      'Paragraph 1 confirms occasional blood-pressure elevation, making the statement true',
    ]
  ),
  mk(4, '4.4', 'D3', 'advanced', 'evaluate',
    'Passage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: Statement-and-Reason: "CRISPR-armed oral bacteriophages are currently prescribed nationwide as first-line cavity rinses BECAUSE multi-phage cocktails target three bacterial surface receptors simultaneously." Evaluate.',
    'The nationwide-prescription statement is factually false, while the three-receptor cocktail reason is factually true',
    [
      'Both the nationwide-prescription statement and three-receptor cocktail reason are true and causally related',
      'The nationwide-prescription statement is true, while the three-receptor cocktail reason is factually false',
      'Both the nationwide-prescription statement and three-receptor cocktail reason are factually false',
    ],
    'Paragraph 3 explicitly states human safety trials remain in EARLY PHASE I (making nationwide first-line prescription FALSE), while confirming three-receptor multi-phage cocktails as the resistance countermeasure (TRUE).',
    [
      'Paragraph 3 directly contradicts nationwide first-line prescribing by noting therapy is still in early Phase I safety trials',
      'this inverts both truth values—Clause 1 is false and Clause 2 is explicitly true in Paragraph 3',
      'Clause 2 accurately states Paragraph 3\'s three-receptor cocktail design, so both-false is wrong',
    ]
  ),
  mk(4, '4.4', 'D3', 'intermediate', 'apply',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nPassage 4: Oral Phage and CRISPR Therapy.\n(P1) Broad-spectrum mouthwashes such as chlorhexidine kill beneficial bacteria along with pathogens. Among the casualties are commensal bacteria that reduce dietary nitrate to nitrite, a step in the body’s production of nitric oxide, which helps blood vessels relax; wiping them out has been linked to occasional rises in resting blood pressure.\n(P2) Researchers are therefore developing narrower tools. Engineered lytic bacteriophages, viruses that infect bacteria, can carry a CRISPR-Cas9 payload programmed to cleave virulence genes strictly inside Streptococcus mutans, a leading cause of tooth decay, while sparing the commensal flora around it.\n(P3) Obstacles remain. Bacteria can rapidly mutate the surface receptor a phage uses to attach, making a single phage useless. Researchers propose multi-phage "cocktails" that target three distinct surface receptors simultaneously, since a bacterium would need to change all three at once. Even so, human safety trials are still in early Phase I.\n\nQuestion: A preventive dentist wants to lower caries risk in an adult with anterior veneers and borderline hypertension without causing black staining OR elevating blood pressure. Which strategy best respects both passages?',
    'Avoid broad-spectrum chlorhexidine and anterior SDF, favoring targeted fluoride enamel protection and mechanical plaque control',
    [
      'Apply 38% SDF liberally onto anterior carious margins and prescribe twice-daily chlorhexidine indefinitely',
      'Replace all oral hygiene with unapproved single-strain bacteriophages outside clinical trials',
      'Encourage acidic pH 4.0 rinses daily to strip away carbonated hydroxyapatite enamel',
    ],
    'Avoiding anterior SDF prevents black cosmetic staining (Passage 1), while avoiding indefinite broad-spectrum chlorhexidine protects nitrate-reducing commensals linked to blood pressure (Passage 4).',
    [
      'anterior SDF risks black staining and indefinite chlorhexidine risks raising blood pressure—violating BOTH patient constraints',
      'single-strain phages face rapid receptor-mutation resistance and remain in early Phase I trials',
      'pH 4.0 acid sits below even fluorapatite\'s critical pH (4.5) and causes rapid erosive enamel loss',
    ]
  ),
  mk(4, '4.4', 'D3', 'intermediate', 'evaluate',
    'Passage 1: Silver Diamine Fluoride and Enamel.\n(P1) Dental enamel is about 96% carbonated hydroxyapatite. When plaque bacteria ferment dietary sugars, the acids they produce can push plaque pH below 5.5, the critical pH at which hydroxyapatite begins to dissolve.\n(P2) A 38% solution of silver diamine fluoride (SDF), brushed onto a cavity, can arrest active carious lesions without drilling. Its two ions do different jobs: silver ions disrupt the membranes of the cariogenic bacteria inside the lesion, while fluoride converts hydroxyapatite into fluorapatite, whose critical pH is lower, about 4.5, so the treated mineral resists acid attack.\n(P3) The treatment has a visible cost. SDF permanently stains demineralized carious dentin black, although it leaves sound enamel unstained. Because the dark spots are conspicuous on front teeth, many patients and parents decline SDF for anterior lesions, which limits its cosmetic acceptance.\n\nQuestion: Statement-and-Reason: "SDF leaves intact sound tooth enamel completely unstained BECAUSE silver ions selectively destroy healthy human gingival fibroblasts on contact." Evaluate.',
    'The unstained-enamel statement is factually true, while the fibroblast-destruction reason is factually false',
    [
      'Both the unstained-enamel statement and fibroblast-destruction reason are true and causally related',
      'Both the unstained-enamel statement and fibroblast-destruction reason are true, yet causally unrelated',
      'Both the unstained-enamel statement and fibroblast-destruction reason are factually false',
    ],
    'Paragraph 3 verifies that sound enamel remains unstained (TRUE), while Paragraph 2 states silver ions disrupt cariogenic BACTERIAL membranes—not healthy gingival fibroblasts (FALSE).',
    [
      'Paragraph 2 states silver ions disrupt bacterial membranes rather than healthy human gingival fibroblasts',
      'Clause 2 is unsupported/false according to the passage, eliminating any Both-True option',
      'Clause 1 is explicitly stated as true in Paragraph 3, eliminating Both-False',
    ]
  ),
];

// =============================================================================
// UNIT 5: QUANTITATIVE REASONING (40 items — 5.1:10, 5.2:10, 5.3:10, 5.4:10)
// =============================================================================
const QR_ITEMS = [
  // --- Topic 5.1: Arithmetic, Percents, Unit Conversions, Rates & Clinic Word Problems (10) ---
  mk(5, '5.1', 'D4', 'foundational', 'apply',
    'A dental autoclave sterilization cycle runs at 135 C. Using F = (9/5)C + 32, what is this sterilization temperature in degrees Fahrenheit?',
    '275 F',
    ['243 F', '267 F', '212 F'],
    'Substituting C = 135 into the Fahrenheit formula yields F = (9/5)(135) + 32 = 9 * 27 + 32 = 243 + 32 = 275 F exactly.',
    [
      'two hundred forty-three forgets to add the +32 Fahrenheit freezing-point offset after computing (9/5)*135',
      'two hundred sixty-seven miscalculates 9 * 27 as 235 instead of 243 before adding 32',
      'two hundred twelve is the boiling point of water (100 C) rather than 135 C',
    ],
    () => assertClose((9 / 5) * 135 + 32, 275, 1e-9, 'qr-5.1-1')
  ),
  mk(5, '5.1', 'D4', 'foundational', 'apply',
    'A dental imaging lab purchases a cone-beam CT scanner for $80,000 financed at 8% annual interest compounded SEMIANNUALLY for 1 full year. What is the exact balance after 1 year?',
    '$86,528',
    ['$86,400', '$83,200', '$93,312'],
    'Semiannual compounding splits 8% into 4% per half-year across 2 periods: $80,000 * (1.04)^2 = $80,000 * 1.0816 = $86,528.',
    [
      'eighty-six thousand four hundred computes simple 8% interest ($6,400) and omits the $128 second-half compounding',
      'eighty-three thousand two hundred compounds for only one 6-month period ($80,000 * 1.04) instead of a full year',
      'ninety-three thousand three hundred twelve forgets to divide the 8% annual rate by 2 (computing 1.08^2)',
    ],
    () => assertClose(80000 * (1.04 ** 2), 86528, 1e-6, 'qr-5.1-2')
  ),
  mk(5, '5.1', 'D4', 'intermediate', 'apply',
    'An orthodontic lab converts a 1.5-cubic-meter impression-plaster storage bin into cubic centimeters (1 m = 100 cm). How many cubic centimeters does the bin hold?',
    '1,500,000 cm^3',
    ['150 cm^3', '15,000 cm^3', '150,000 cm^3'],
    'Cubing the linear conversion factor gives 1 m^3 = (100 cm)^3 = 1,000,000 cm^3, so 1.5 m^3 = 1.5 * 1,000,000 = 1,500,000 cm^3.',
    [
      'one hundred fifty uses the linear factor 100 instead of cubing 100 to 1,000,000 for cubic volume',
      'fifteen thousand uses the squared area factor (100^2 = 10,000) instead of the cubed volume factor',
      'one hundred fifty thousand drops one zero when multiplying 1.5 by 10^6',
    ],
    () => assertEqual(1.5 * (100 ** 3), 1500000, 'qr-5.1-3')
  ),
  mk(5, '5.1', 'D4', 'intermediate', 'apply',
    'Dr. Chen is currently 4 times as old as dental student Leo. Eight years from now, Dr. Chen will be exactly 2.5 times as old as Leo. How old is Dr. Chen today?',
    '32 years old',
    ['24 years old', '40 years old', '28 years old'],
    'Setting 4L + 8 = 2.5(L + 8) gives 4L + 8 = 2.5L + 20 -> 1.5L = 12 -> L = 8 years old today, so Dr. Chen is 4 * 8 = 32 years old today.',
    [
      'twenty-four implies Leo is 6 today, making their ages in 8 years 32 and 14 (ratio 2.29 rather than 2.5)',
      'forty implies Leo is 10 today, making their ages in 8 years 48 and 18 (ratio 2.67 rather than 2.5)',
      'twenty-eight implies Leo is 7 today, making their ages in 8 years 36 and 15 (ratio 2.40 rather than 2.5)',
    ],
    () => {
      const L = (2.5 * 8 - 8) / (4 - 2.5);
      assertClose(4 * L, 32, 1e-9, 'qr-5.1-4');
    }
  ),
  mk(5, '5.1', 'D4', 'foundational', 'apply',
    'A dental hygienist earns $44/hour for the first 40 hours per week and time-and-a-half ($66/hour) for overtime hours. If the hygienist works 46 hours one week, what is gross weekly pay?',
    '$2,156',
    ['$2,024', '$2,288', '$1,980'],
    'Regular 40-hour pay equals 40 * $44 = $1,760; overtime pay for 6 hours equals 6 * $66 = $396; total gross pay = $1,760 + $396 = $2,156.',
    [
      'two thousand twenty-four bills all 46 hours at the regular $44 rate without applying the 1.5x overtime rate',
      'two thousand two hundred eighty-eight computes 8 overtime hours instead of 6 hours above 40',
      'one thousand nine hundred eighty pays only 45 regular hours instead of 40 regular plus 6 overtime hours',
    ],
    () => assertEqual(40 * 44 + 6 * 66, 2156, 'qr-5.1-5')
  ),
  mk(5, '5.1', 'D4', 'intermediate', 'apply',
    'A clinic sterilizer cycles 90 instrument cassettes in 3 hours, while a newer sterilizer cycles 90 cassettes in 2 hours. Working together simultaneously, how many minutes do both sterilizers take to cycle 90 cassettes?',
    '72 minutes',
    ['150 minutes', '90 minutes', '60 minutes'],
    'Combined hourly rate = 1/3 + 1/2 = 5/6 batch per hour, so total time = 6/5 hours = 1.2 hours * 60 min/hr = 72 minutes.',
    [
      'one hundred fifty minutes averages 3 hr and 2 hr into 2.5 hr (150 min) instead of adding reciprocal rates',
      'ninety minutes equals 1.5 hours, miscomputing 5/6 inverted as 1.5 rather than 1.2 hours',
      'sixty minutes underestimates combined duration by rounding 1.2 hours down to 1.0 hour',
    ],
    () => assertClose((1 / (1 / 3 + 1 / 2)) * 60, 72, 1e-9, 'qr-5.1-6')
  ),
  mk(5, '5.1', 'D4', 'intermediate', 'apply',
    'A dental supply invoice of $1,250 receives a 12% bulk discount before an 8% local sales tax is applied to the discounted subtotal. What is the final invoice total?',
    '$1,188',
    ['$1,200', '$1,176', '$1,210'],
    'Applying the 12% discount gives $1,250 * 0.88 = $1,100; adding 8% tax on $1,100 yields $1,100 * 1.08 = $1,188.',
    [
      'one thousand two hundred nets -12% + 8% = -4% linearly ($1,250 * 0.96) instead of multiplying 0.88 * 1.08 = 0.9504',
      'one thousand one hundred seventy-six undercalculates 8% of $1,100 as $76 instead of $88',
      'one thousand two hundred ten applies 8% tax to the undiscounted $1,250 ($100) instead of the discounted $1,100',
    ],
    () => assertClose(1250 * 0.88 * 1.08, 1188, 1e-9, 'qr-5.1-7')
  ),
  mk(5, '5.1', 'D4', 'foundational', 'apply',
    'A lab centrifuge spins samples along a path at 54 km/hour. What is this exact linear rim speed in meters per second?',
    '15 m/s',
    ['18 m/s', '12 m/s', '90 m/s'],
    'Converting kilometers per hour to meters per second via (54 * 1,000 m) / 3,600 s simplifies to 54 / 3.6 = 15 m/s cleanly.',
    [
      'eighteen meters per second divides 54 by 3 instead of the exact 3.6 km/h-to-m/s conversion factor',
      'twelve meters per second corresponds to 43.2 km/h rather than 54 km/h',
      'ninety meters per second divides by 60 seconds instead of 3,600 seconds in an hour',
    ],
    () => assertClose((54 * 1000) / 3600, 15, 1e-9, 'qr-5.1-8')
  ),
  mk(5, '5.1', 'D4', 'advanced', 'apply',
    'A pharmacist mixes 120 mL of 5% topical lidocaine gel with an unknown volume of 1% lidocaine base to create a 2% topical gel. How many mL of the 1% base must be added?',
    '360 mL',
    ['240 mL', '480 mL', '180 mL'],
    'Setting 0.05(120) + 0.01x = 0.02(120 + x) yields 6 + 0.01x = 2.4 + 0.02x -> 3.6 = 0.01x -> x = 360 mL (matching alligation 3:1 ratio).',
    [
      'two hundred forty milliliters yields a 2:1 blend at 2.33% lidocaine, exceeding the exact 2% concentration target',
      'four hundred eighty milliliters reports the final TOTAL mixture volume (120 + 360) instead of the added 1% base volume',
      'one hundred eighty milliliters yields 2.6% lidocaine rather than the desired 2.0% gel',
    ],
    () => assertClose((0.05 * 120 + 0.01 * 360) / (120 + 360), 0.02, 1e-9, 'qr-5.1-9')
  ),
  mk(5, '5.1', 'D4', 'intermediate', 'apply',
    'A dental school admissions pool has 360 applicants in a 5:4 ratio of in-state to out-of-state candidates. If 40 additional out-of-state applicants apply, what is the new ratio of in-state to out-of-state applicants?',
    '1:1',
    ['5:5.5', '4:5', '5:3'],
    'Initially in-state = (5/9)*360 = 200 and out-of-state = (4/9)*360 = 160; adding 40 out-of-state raises them to 200, producing an exact 200:200 = 1:1 ratio.',
    [
      'five to five point five mistakenly adds 40 directly to the ratio count rather than computing exact headcounts first',
      'four to five flips the original ratio even though both groups now hold exactly 200 applicants',
      'five to three subtracts 40 from out-of-state applicants instead of adding 40 new applicants',
    ],
    () => assertClose(200 / (160 + 40), 1, 1e-9, 'qr-5.1-10')
  ),

  // --- Topic 5.2: Algebraic Equations, Inequalities, Exponents & Applied Functions (10) ---
  mk(5, '5.2', 'D4', 'foundational', 'apply',
    'If log_2(5x - 4) = 5, what is the exact value of x?',
    '7.2',
    ['5.8', '6.4', '2.8'],
    'Converting the base-2 logarithm to exponential form yields 5x - 4 = 2^5 = 32, so adding 4 gives 5x = 36 and dividing by 5 gives x = 7.2.',
    [
      'five point eight subtracts 4 from 32 instead of adding 4 to isolate 5x = 36',
      'six point four drops the -4 term entirely and divides 32 directly by 5',
      'two point eight miscomputes 2^5 as 2 * 5 = 10 instead of 32 before solving for x',
    ],
    () => assertClose((2 ** 5 + 4) / 5, 7.2, 1e-9, 'qr-5.2-1')
  ),
  mk(5, '5.2', 'D4', 'intermediate', 'apply',
    'The X-ray beam intensity I varies INVERSELY with the square of distance d from the sensor (I = k / d^2). If intensity is 450 units at d = 2 meters, what is intensity at d = 6 meters?',
    '50 units',
    ['150 units', '75 units', '4,050 units'],
    'Finding constant k = 450 * 2^2 = 1,800 gives I(6) = 1,800 / 6^2 = 1,800 / 36 = 50 units (tripling distance cuts intensity by 3^2 = 9).',
    [
      'one hundred fifty units divides 450 by 3 (linear inverse) instead of dividing by 3^2 = 9 (inverse-square law)',
      'seventy-five units divides 450 by 6 directly instead of scaling by (2/6)^2 = 1/9',
      'four thousand fifty units multiplies by 9 as if intensity varied DIRECTLY with distance squared',
    ],
    () => assertClose(450 * (2 / 6) ** 2, 50, 1e-9, 'qr-5.2-2')
  ),
  mk(5, '5.2', 'D4', 'foundational', 'apply',
    'If f(x) = (4x - 7) / 3, what is the inverse function f^(-1)(x)?',
    '(3x + 7) / 4',
    ['3 / (4x - 7)', '(3x - 7) / 4', '(4x + 7) / 3'],
    'Swapping x and y gives x = (4y - 7)/3 -> 3x = 4y - 7 -> 4y = 3x + 7, so solving for y yields inverse function f^(-1)(x) = (3x + 7) / 4.',
    [
      'three over 4x - 7 takes the multiplicative reciprocal 1/f(x) rather than computing the functional inverse',
      '3x minus 7 over 4 forgets to flip the sign of -7 to +7 when isolating 4y',
      '4x plus 7 over 3 flips only the sign of 7 without inverting multiplication by 4 and division by 3',
    ],
    () => {
      const f = (x) => (4 * x - 7) / 3;
      const finv = (y) => (3 * y + 7) / 4;
      assertClose(finv(f(5)), 5, 1e-9, 'qr-5.2-3');
    }
  ),
  mk(5, '5.2', 'D4', 'intermediate', 'apply',
    'Using logarithm laws, evaluate log_10(250) + log_10(40) without a calculator.',
    '4',
    ['2.9', '5', '10,000'],
    'Applying log(a) + log(b) = log(a*b) combines them cleanly into log_10(250 * 40) = log_10(10,000) = log_10(10^4) = 4.',
    [
      'two point nine adds 250 + 40 = 290 instead of multiplying 250 * 40 inside the logarithm product rule',
      'five miscounts the zeros in 10,000 as 10^5 instead of 10^4',
      'ten thousand reports the combined product 250 * 40 without taking its base-10 logarithm',
    ],
    () => assertClose(Math.log10(250) + Math.log10(40), 4, 1e-9, 'qr-5.2-4')
  ),
  mk(5, '5.2', 'D4', 'intermediate', 'apply',
    'What is the vertex (h, k) of the quadratic profit parabola y = -2x^2 + 12x - 10?',
    '(3, 8)',
    ['(-3, -64)', '(6, -10)', '(3, 26)'],
    'The vertex x-coordinate is h = -b / (2a) = -12 / (2 * -2) = 3; plugging x = 3 yields k = -2(9) + 12(3) - 10 = -18 + 36 - 10 = 8.',
    [
      'negative three omits the minus sign on a = -2 inside -b/(2a), landing at x = -3 instead of +3',
      'six forgets the factor of 2 in the denominator 2a, computing -b/a = 6 instead of -b/(2a) = 3',
      'twenty-six drops the negative sign on -2(3)^2 = -18 and computes +18 + 36 - 28 improperly',
    ],
    () => {
      const h = -12 / (2 * -2);
      const k = -2 * h * h + 12 * h - 10;
      assertEqual(h, 3, 'qr-5.2-5a');
      assertEqual(k, 8, 'qr-5.2-5b');
    }
  ),
  mk(5, '5.2', 'D4', 'foundational', 'apply',
    'Simplify the rational algebraic expression (x^2 - 16) / (x^2 - 8x + 16) for all x != 4.',
    '(x + 4) / (x - 4)',
    ['(x - 4) / (x + 4)', '1 / (-8x)', '-1 / (8x)'],
    'Factoring numerator and denominator gives (x - 4)(x + 4) / (x - 4)^2; canceling one common (x - 4) factor yields (x + 4) / (x - 4).',
    [
      'x minus 4 over x plus 4 inverts numerator and denominator after canceling the shared (x - 4) factor',
      'one over negative 8x illegally cancels x^2 and 16 across addition/subtraction signs without factoring',
      'negative one over 8x similarly cancels additive terms illegally instead of factoring difference of squares',
    ],
    () => {
      const x = 10;
      assertClose((x * x - 16) / (x * x - 8 * x + 16), (x + 4) / (x - 4), 1e-9, 'qr-5.2-6');
    }
  ),
  mk(5, '5.2', 'D4', 'intermediate', 'apply',
    'What is the complete set of real values x excluded from the domain of g(x) = sqrt(x - 2) / (x - 7)?',
    'x < 2 and x = 7',
    ['x <= 2 and x = 7', 'x = 7 only', 'x < 7 only'],
    'The square root requires x - 2 >= 0 (so x >= 2 is ALLOWED and x < 2 is excluded), while the denominator forbids x = 7; thus excluded values are x < 2 and x = 7.',
    [
      'x less than or equal to 2 wrongly excludes x = 2 even though sqrt(2 - 2) / (2 - 7) = 0 / (-5) = 0 is valid',
      'x = 7 only ignores that values below 2 produce a negative radicand inside the real square root',
      'x < 7 only wrongly excludes valid inputs like x = 3 where sqrt(1) / (-4) = -1/4 is completely defined',
    ],
    () => {
      assertClose(Math.sqrt(2 - 2) / (2 - 7), 0, 1e-9, 'qr-5.2-7');
    }
  ),
  mk(5, '5.2', 'D4', 'advanced', 'apply',
    'Solve the exponential growth equation 4^(x + 1) = 8^(x - 2) for x.',
    '8',
    ['4', '5', '-4'],
    'Converting both bases to 2 gives 2^(2x + 2) = 2^(3x - 6); setting exponents equal yields 2x + 2 = 3x - 6 -> x = 8.',
    [
      'four forgets to distribute the factor 2 onto +1 and 3 onto -2 when converting powers of 4 and 8 to base 2',
      'five miscomputes 3(-2) as -3 instead of -6 while solving the linear exponent equation',
      'negative four subtracts 6 from 2 instead of adding 6 to 2 during algebraic rearrangement',
    ],
    () => assertClose(4 ** (8 + 1), 8 ** (8 - 2), 1e-6, 'qr-5.2-8')
  ),
  mk(5, '5.2', 'D4', 'intermediate', 'apply',
    'In an arithmetic progression of weekly study hours with first term a_1 = 6 and common difference d = 3, what is the sum of the first 10 terms?',
    '195',
    ['165', '330', '180'],
    'The 10th term is a_10 = 6 + 9(3) = 33; applying the arithmetic series formula S_n = (n/2)(a_1 + a_n) gives 5 * (6 + 33) = 5 * 39 = 195.',
    [
      'one hundred sixty-five uses a_10 = 27 instead of 6 + 9(3) = 33 inside the arithmetic series formula',
      'three hundred thirty forgets to divide n = 10 by 2 when computing (n/2)(a_1 + a_10)',
      'one hundred eighty uses 10(3) = 30 for the 10th term while dropping a_1 = 6 from the endpoints',
    ],
    () => {
      let s = 0;
      for (let i = 0; i < 10; i += 1) s += 6 + 3 * i;
      assertEqual(s, 195, 'qr-5.2-9');
    }
  ),
  mk(5, '5.2', 'D4', 'advanced', 'apply',
    'If a quadratic equation 2x^2 - 5x + k = 0 has NO real solutions, which inequality MUST constant k satisfy?',
    'k > 25/8 (3.125)',
    ['k < 25/8 (3.125)', 'k > 25/4 (6.25)', 'k < 5/2 (2.5)'],
    'No real roots requires a strictly negative discriminant: b^2 - 4ac = (-5)^2 - 4(2)(k) = 25 - 8k < 0 -> 8k > 25 -> k > 25/8.',
    [
      'k less than 25/8 yields a POSITIVE discriminant giving two distinct real roots rather than zero real roots',
      'k greater than 25/4 drops the coefficient a = 2 inside 4ac, writing 25 - 4k < 0 instead of 25 - 8k < 0',
      'k less than 5/2 misreads the discriminant formula completely instead of evaluating b^2 - 4ac < 0',
    ],
    () => assertEqual(25 - 8 * 3.5 < 0 && 25 - 8 * 3.0 > 0, true, 'qr-5.2-10')
  ),

  // --- Topic 5.3: Probability, Counting, Permutations/Combinations & Descriptive Stats (10) ---
  mk(5, '5.3', 'D4', 'foundational', 'apply',
    'Standardized dental dexterity scores follow a normal distribution with mean 70 and standard deviation 6. Approximately what percentage of examinees score between 64 and 82?',
    '81.5%',
    ['68.0%', '95.0%', '84.0%'],
    '64 is z = -1 (34% below mean) and 82 is z = +2 (47.5% above mean); summing 34.0% + 47.5% gives 81.5% under the 68-95-99.7 rule.',
    [
      'sixty-eight percent covers only -1 SD to +1 SD (64 to 76) and omits the +1 SD to +2 SD slice (76 to 82)',
      'ninety-five percent covers the full symmetric -2 SD to +2 SD span (58 to 82) rather than starting at 64 (-1 SD)',
      'eighty-four percent includes the entire lower tail below -1 SD rather than stopping at 64',
    ],
    () => assertClose(34.0 + 47.5, 81.5, 1e-9, 'qr-5.3-1')
  ),
  mk(5, '5.3', 'D4', 'foundational', 'apply',
    'A clinic purchases a 1-year autoclave repair plan. There is an 85% chance of $0 repair cost, a 10% chance of a $400 repair, and a 5% chance of a $1,600 repair. What is the expected annual repair cost?',
    '$120',
    ['$667', '$200', '$100'],
    'Summing each cost weighted by its probability yields expected value E[X] = 0.85($0) + 0.10($400) + 0.05($1,600) = $0 + $40 + $80 = $120.',
    [
      'six hundred sixty-seven dollars takes the unweighted average ($0 + $400 + $1,600)/3, ignoring outcome probabilities',
      'two hundred dollars computes 10% of $1,600 ($160) plus $40 instead of using 5% for the $1,600 repair',
      'one hundred dollars miscalculates 5% of $1,600 as $60 instead of $80 before adding $40',
    ],
    () => assertClose(0.85 * 0 + 0.10 * 400 + 0.05 * 1600, 120, 1e-9, 'qr-5.3-2')
  ),
  mk(5, '5.3', 'D4', 'intermediate', 'apply',
    'What is the population standard deviation of the five plaque-index scores {4, 6, 6, 6, 8}?',
    'sqrt(1.6) ~ 1.26',
    ['1.60', '2.00', '0.80'],
    'Mean = 30/5 = 6; squared deviations = {4, 0, 0, 0, 4} summing to 8; population variance = 8/5 = 1.6, so SD = sqrt(1.6) ~ 1.265.',
    [
      'one point six zero reports the population VARIANCE (8/5) and forgets to take its square root',
      'two divides 8 by 4 (sample variance = 2.0) and also forgets to take the square root of variance',
      'zero point eight zero computes the mean absolute deviation (4/5 = 0.80) rather than root-mean-square standard deviation',
    ],
    () => {
      const a = [4, 6, 6, 6, 8];
      const m = 6;
      const sd = Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length);
      assertClose(sd, Math.sqrt(1.6), 1e-9, 'qr-5.3-3');
    }
  ),
  mk(5, '5.3', 'D4', 'intermediate', 'apply',
    'A dental tray contains 6 molar forceps and 4 premolar forceps. If an assistant grabs 2 forceps simultaneously at random, what is the probability that BOTH are molar forceps?',
    '1/3',
    ['9/25', '3/5', '2/15'],
    'Without replacement, P(both molar) = (6/10) * (5/9) = 30 / 90 = 1/3 (equivalently C(6,2) / C(10,2) = 15/45 = 1/3).',
    [
      'nine twenty-fifths computes (6/10)^2 with replacement rather than removing the first forceps before the second draw',
      'three-fifths reports only the probability that the first single forceps drawn is a molar forceps',
      'two fifteenths computes the probability that BOTH forceps are premolar forceps (4/10 * 3/9 = 12/90)',
    ],
    () => assertClose(comb(6, 2) / comb(10, 2), 1 / 3, 1e-9, 'qr-5.3-4')
  ),
  mk(5, '5.3', 'D4', 'foundational', 'apply',
    'A dental practice schedules 5 different patient appointments into 5 distinct morning time slots. How many unique morning schedules are possible?',
    '120',
    ['25', '60', '3,125'],
    'Assigning 5 distinct patients into 5 distinct ordered time slots gives 5! = 5 * 4 * 3 * 2 * 1 = 120 schedules.',
    [
      'twenty-five multiplies 5 * 5 instead of taking factorial 5! for ordered one-to-one slot assignments',
      'sixty divides 5! by 2 improperly as if two of the patients were indistinguishable',
      'three thousand one hundred twenty-five equals 5^5, allowing the same patient to book all five slots simultaneously',
    ],
    () => assertEqual(fact(5), 120, 'qr-5.3-5')
  ),
  mk(5, '5.3', 'D4', 'intermediate', 'apply',
    'A clinic screening table shows 100 patients: 30 have gingivitis (24 test positive, 6 negative) and 70 are healthy (14 test positive, 56 negative). Given a patient tests POSITIVE, what is the probability they truly have gingivitis?',
    '24/38 (63.2%)',
    ['24/30 (80.0%)', '24/100 (24.0%)', '14/38 (36.8%)'],
    'Total positive tests = 24 + 14 = 38; restricting the denominator strictly to positive tests gives positive predictive value P(Gingivitis | +) = 24 / 38 = 63.2%.',
    [
      'twenty-four thirtieths (80%) computes test sensitivity P(+ | Gingivitis) instead of conditioning on testing positive',
      'twenty-four percent divides true positives by all 100 patients rather than conditioning on the 38 positive tests',
      'fourteen thirty-eighths (36.8%) reports the false-discovery probability of being healthy given a positive test',
    ],
    () => assertClose(24 / (24 + 14), 24 / 38, 1e-9, 'qr-5.3-6')
  ),
  mk(5, '5.3', 'D4', 'intermediate', 'apply',
    'From 9 pre-dental students, how many different 3-student clinical shadowing groups can be selected (order within the group does not matter)?',
    '84',
    ['504', '27', '126'],
    'Since clinical group membership is unordered, combinations give C(9, 3) = (9 * 8 * 7) / (3 * 2 * 1) = 504 / 6 = 84 distinct groups.',
    [
      'five hundred four computes ordered permutations P(9, 3) instead of dividing by 3! = 6 for unordered groups',
      'twenty-seven multiplies 9 * 3 linearly instead of using combinations C(9, 3)',
      'one hundred twenty-six computes C(9, 4) for 4-student groups rather than 3-student groups',
    ],
    () => assertEqual(comb(9, 3), 84, 'qr-5.3-7')
  ),
  mk(5, '5.3', 'D4', 'advanced', 'apply',
    'A dental school admissions test has mean 410 and standard deviation 40. A student scores 470. What is the student\'s z-score?',
    '+1.50',
    ['+1.25', '+1.75', '-1.50'],
    'Applying the z-score formula z = (x - mean) / SD yields (470 - 410) / 40 = 60 / 40 = +1.50 standard deviations above the mean.',
    [
      'plus one point two five computes 50/40 instead of 60/40 for the gap between 470 and 410',
      'plus one point seven five computes 70/40 instead of 60/40 for the score difference',
      'negative one point five zero reverses (mean - x) instead of (x - mean), assigning a negative z to an above-mean score',
    ],
    () => assertClose((470 - 410) / 40, 1.5, 1e-9, 'qr-5.3-8')
  ),
  mk(5, '5.3', 'D4', 'foundational', 'apply',
    'A fair six-sided die is rolled once. Given that the number rolled is strictly greater than 2, what is the conditional probability that the roll is an odd number?',
    '1/2',
    ['1/3', '2/3', '3/4'],
    'Conditioning on > 2 restricts the sample space to {3, 4, 5, 6} (4 outcomes); exactly two of those four ({3, 5}) are odd, yielding 2 / 4 = 1/2.',
    [
      'one-third divides the 2 qualifying odd rolls {3, 5} by all 6 faces instead of the 4 conditioned faces {3, 4, 5, 6}',
      'two-thirds includes 1 improperly inside the > 2 conditioned set or miscounts odd outcomes in {3, 4, 5, 6}',
      'three-fourths counts 3 outcomes out of 4 instead of the 2 odd outcomes {3, 5}',
    ],
    () => assertClose(2 / 4, 0.5, 1e-9, 'qr-5.3-9')
  ),
  mk(5, '5.3', 'D4', 'intermediate', 'apply',
    'How many distinct 4-digit clinic locker codes can be formed using digits 1 through 6 if NO digit may be repeated?',
    '360',
    ['1,296', '15', '24'],
    'Since digit order matters without repeating any digit, permutations give P(6, 4) = 6 * 5 * 4 * 3 = 360 distinct locker codes.',
    [
      'one thousand two hundred ninety-six equals 6^4, allowing digits to repeat in violation of the no-repeat rule',
      'fifteen computes unordered combinations C(6, 4) as if code 1234 were identical to code 4321',
      'twenty-four equals 4!, arranging only a single fixed set of 4 digits rather than choosing from 6 digits',
    ],
    () => assertEqual(perm(6, 4), 360, 'qr-5.3-10')
  ),

  // --- Topic 5.4: Coordinate Lines, Right-Triangle Trig & Quantitative Comparison (10) ---
  mk(5, '5.4', 'D4', 'foundational', 'apply',
    'What is the equation of the line passing through (6, -1) that is PERPENDICULAR to the line y = (3/2)x + 4?',
    'y = (-2/3)x + 3',
    ['y = (2/3)x - 5', 'y = (-3/2)x + 8', 'y = (-2/3)x - 5'],
    'Perpendicular slope is the negative reciprocal of 3/2, which is -2/3; substituting (6, -1) into -1 = (-2/3)(6) + b gives -1 = -4 + b -> b = 3, so y = (-2/3)x + 3.',
    [
      'positive two-thirds flips the fraction 3/2 while forgetting to negate the slope sign for perpendicularity',
      'negative three-halves negates the slope while forgetting to take the reciprocal of 3/2',
      'y-intercept negative five miscalculates -1 - (-4) as -5 instead of +3 when solving for b',
    ],
    () => assertClose((-2 / 3) * 6 + 3, -1, 1e-9, 'qr-5.4-1')
  ),
  mk(5, '5.4', 'D4', 'foundational', 'apply',
    'What is the straight-line coordinate distance between points P(-3, 2) and Q(5, 17)?',
    '17',
    ['15', '23', '13'],
    'Delta x = 5 - (-3) = 8 and delta y = 17 - 2 = 15; recognizing the 8-15-17 Pythagorean triple gives distance sqrt(8^2 + 15^2) = sqrt(289) = 17 immediately.',
    [
      'fifteen equals only the vertical leg delta y = 15 without combining the horizontal leg delta x = 8',
      'twenty-three adds delta x + delta y (8 + 15) as Manhattan distance instead of Euclidean hypotenuse distance',
      'thirteen confuses the 8-15-17 triple with the 5-12-13 Pythagorean triple',
    ],
    () => assertClose(Math.hypot(5 - (-3), 17 - 2), 17, 1e-9, 'qr-5.4-2')
  ),
  mk(5, '5.4', 'D4', 'intermediate', 'apply',
    'In a 30-60-90 right triangle, the hypotenuse measures 14 cm. What is the exact area of this right triangle?',
    '24.5 * sqrt(3) cm^2',
    ['49 * sqrt(3) cm^2', '49 cm^2', '14 * sqrt(3) cm^2'],
    'By the 1 : sqrt(3) : 2 ratio, the short leg is 7 cm and the long leg is 7*sqrt(3) cm; area = (1/2) * 7 * 7*sqrt(3) = 24.5*sqrt(3) cm^2.',
    [
      'forty-nine root three multiplies both legs (7 * 7*sqrt(3)) and forgets the 1/2 triangle area factor',
      'forty-nine drops the sqrt(3) leg factor as if the triangle were an isosceles 45-45-90 triangle',
      'fourteen root three adds the legs loosely instead of multiplying (1/2) * base * height',
    ],
    () => assertClose(0.5 * 7 * 7 * Math.sqrt(3), 24.5 * Math.sqrt(3), 1e-9, 'qr-5.4-3')
  ),
  mk(5, '5.4', 'D4', 'intermediate', 'apply',
    'If acute angle theta satisfies cos(theta) = 5/13, what is the exact value of sin(theta) + tan(theta)?',
    '216/65',
    ['17/13', '12/5', '181/65'],
    'By the 5-12-13 triple, opposite = 12, so sin(theta) = 12/13 and tan(theta) = 12/5; summing over common denominator 65 gives (60 + 156) / 65 = 216/65.',
    [
      'seventeen thirteenths adds sin(theta) + cos(theta) (12/13 + 5/13) instead of sin(theta) + tan(theta)',
      'twelve-fifths reports tan(theta) alone without adding sin(theta) = 12/13',
      'one hundred eighty-one sixty-fifths swaps cos(theta) = 5/13 for sin(theta) before adding 12/5',
    ],
    () => assertClose(12 / 13 + 12 / 5, 216 / 65, 1e-9, 'qr-5.4-4')
  ),
  mk(5, '5.4', 'D4', 'advanced', 'apply',
    'Which trigonometric expression is algebraically equivalent to (1 - cos^2(x)) / (sin(x) * cos(x)) for all acute angles x?',
    'tan(x)',
    ['cot(x)', 'sec(x)', 'sin(x)'],
    'Substituting the Pythagorean identity 1 - cos^2(x) = sin^2(x) yields sin^2(x) / (sin(x)*cos(x)) = sin(x) / cos(x) = tan(x).',
    [
      'cotangent equals cos(x)/sin(x), inverting the numerator and denominator after canceling sin(x)',
      'secant equals 1/cos(x), dropping the surviving sin(x) factor in the numerator',
      'sine drops the cos(x) denominator completely after simplifying sin^2(x) / sin(x)',
    ],
    () => {
      const x = 0.7;
      assertClose((1 - Math.cos(x) ** 2) / (Math.sin(x) * Math.cos(x)), Math.tan(x), 1e-9, 'qr-5.4-5');
    }
  ),
  mk(5, '5.4', 'D4', 'foundational', 'evaluate',
    'Quantitative Comparison: Given real number x > 0, compare Quantity A = (x + 3)^2 versus Quantity B = x^2 + 9.',
    'Quantity A ((x + 3)^2) is strictly greater than Quantity B (x^2 + 9)',
    [
      'Quantity B (x^2 + 9) is strictly greater than Quantity A ((x + 3)^2)',
      'Quantity A ((x + 3)^2) and Quantity B (x^2 + 9) are always equal',
      'The relationship between (x + 3)^2 and x^2 + 9 cannot be determined',
    ],
    'Expanding Quantity A gives x^2 + 6x + 9; subtracting shared (x^2 + 9) leaves 6x vs. 0, and because x > 0, 6x > 0 guarantees Quantity A > Quantity B ALWAYS.',
    [
      'Quantity B is smaller by 6x for every positive x rather than greater',
      'claiming equality commits the classic freshman-dream error (x + 3)^2 = x^2 + 9 by dropping the +6x cross-term',
      'because the stem restricts x > 0, the difference 6x is strictly positive with zero sign flips',
    ],
    () => { for (const x of [0.1, 1, 5]) assertEqual((x + 3) ** 2 > x * x + 9, true, 'qr-5.4-6'); }
  ),
  mk(5, '5.4', 'D4', 'intermediate', 'evaluate',
    'Quantitative Comparison: For real number t > 0 (not restricted to integers), compare Quantity A = t^3 versus Quantity B = t^2.',
    'The relationship between t^3 and t^2 cannot be determined from t > 0 alone',
    [
      'Quantity A (t^3) is strictly greater than Quantity B (t^2) for all t > 0',
      'Quantity B (t^2) is strictly greater than Quantity A (t^3) for all t > 0',
      'Quantity A (t^3) and Quantity B (t^2) are always equal for all t > 0',
    ],
    'Testing boundary zones: at t = 2, A = 8 > B = 4; at t = 1/2, A = 1/8 < B = 1/4; at t = 1, A = B = 1. Because the order flips, it cannot be determined.',
    [
      'claiming A > B tests only integers > 1 and misses proper fractions like t = 1/2 where 1/8 < 1/4',
      'claiming B > A tests only proper fractions and misses integers > 1 like t = 2 where 8 > 4',
      'A and B equal each other exclusively at t = 1 rather than for all positive real numbers t',
    ],
    () => assertEqual((2 ** 3 > 2 ** 2) && (0.5 ** 3 < 0.5 ** 2), true, 'qr-5.4-7')
  ),
  mk(5, '5.4', 'D4', 'intermediate', 'evaluate',
    'Quantitative Comparison: A dataset of 5 numbers is {10, 12, 14, 16, 18}. Compare Quantity A = the arithmetic mean of the dataset versus Quantity B = the median of the dataset.',
    'Quantity A (dataset mean) and Quantity B (dataset median) are strictly equal (both 14)',
    [
      'Quantity A (dataset mean) is strictly greater than Quantity B (dataset median)',
      'Quantity B (dataset median) is strictly greater than Quantity A (dataset mean)',
      'The relationship between dataset mean and dataset median cannot be determined',
    ],
    'In any symmetric equally spaced arithmetic sequence, mean and median coincide exactly at the middle term: mean = 70 / 5 = 14 and median = 14.',
    [
      'the mean equals 14 exactly—there is no high outlier pulling the mean above the median 14',
      'the median equals 14 exactly—there is no low outlier pulling the mean below the median 14',
      'all five numerical values are explicitly given, so both mean and median are fixed at 14',
    ],
    () => assertEqual((10 + 12 + 14 + 16 + 18) / 5, 14, 'qr-5.4-8')
  ),
  mk(5, '5.4', 'D4', 'advanced', 'evaluate',
    'Quantitative Comparison: Given 0 < p < 1, compare Quantity A = 1 / p versus Quantity B = sqrt(p).',
    'Quantity A (1 / p) is strictly greater than Quantity B (sqrt(p))',
    [
      'Quantity B (sqrt(p)) is strictly greater than Quantity A (1 / p)',
      'Quantity A (1 / p) and Quantity B (sqrt(p)) are always equal',
      'The relationship between 1 / p and sqrt(p) cannot be determined',
    ],
    'For every proper fraction 0 < p < 1, its reciprocal 1/p is STRICTLY GREATER than 1, while sqrt(p) remains STRICTLY LESS than 1 (e.g., p = 1/4 -> 4 > 1/2), forcing A > B always.',
    [
      'taking the square root of a number below 1 never pushes it above 1, whereas 1/p always exceeds 1',
      '1/p equals sqrt(p) only at p = 1, which is strictly excluded by 0 < p < 1',
      'since 1/p > 1 > sqrt(p) across the entire interval (0, 1), zero reversals ever occur',
    ],
    () => { for (const p of [0.01, 0.25, 0.99]) assertEqual(1 / p > Math.sqrt(p), true, 'qr-5.4-9'); }
  ),
  mk(5, '5.4', 'D4', 'foundational', 'apply',
    'A dental clinic wheelchair ramp rises vertically 2 feet over a horizontal run of 24 feet, while a steeper lab conduit rises 9 feet over a horizontal run of 12 feet. What is the hypotenuse length of the 9-by-12 conduit triangle?',
    '15 feet',
    ['21 feet', '10.5 feet', '18 feet'],
    'Recognizing the 3x scaled 3-4-5 Pythagorean triple (3*3 = 9, 3*4 = 12 -> 3*5 = 15) gives hypotenuse sqrt(9^2 + 12^2) = sqrt(225) = 15 feet cleanly.',
    [
      'twenty-one feet adds the two legs 9 + 12 directly rather than computing sqrt(9^2 + 12^2)',
      'ten point five feet takes the simple average of legs 9 and 12 instead of the hypotenuse',
      'eighteen feet doubles the shorter leg 9 loosely rather than applying the 9-12-15 right-triangle triple',
    ],
    () => assertClose(Math.hypot(9, 12), 15, 1e-9, 'qr-5.4-10')
  ),
];

const DAT_ITEMS_RC_QR = [...RC_ITEMS, ...QR_ITEMS];

module.exports = { DAT_ITEMS_RC_QR };
