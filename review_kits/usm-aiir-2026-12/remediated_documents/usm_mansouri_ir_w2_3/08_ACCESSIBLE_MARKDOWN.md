# Introduction to Information Retrieval: Session 9 - Constructing Test Collections

## 1. Test Collections & ARQMath-3 Tasks (Slides 1-6)

Following the guest talk by [Dr. Michael Ekstrand](https://md.ekstrandom.net/) on building IR test collections and the [TREC 2021 Fair Ranking Track](https://fair-trec.github.io/2021/), this session examines the ARQMath-3 (CLEF) test collection for Mathematical Information Retrieval.

- **Task 1: Answer Retrieval:** Given a Math Stack Exchange question (such as Topic A.348), search prior-year answer posts and return relevant answers. Topics are categorized by complexity (High, Medium, Low), dependency (Text, Formula, Both), type (Proof, Concept, Computation), and multi-part structure.
- **Task 2: Contextualized Formula Retrieval:** Given a formula within a Task 1 question, search prior-year question and answer posts and return relevant formulae.
- **Task 3 (Pilot Task): Open-Domain Question Answering:** Given a Task 1 question, return a single extracted or generated answer.

## 2. Baselines and Submitted Runs (Slides 7-8)

| Task | Baseline Systems | Participation & Runs |
| --- | --- | --- |
| Task 1: Answers | Linked MSE posts (oracle), TF-IDF (Terrier & PyTerrier with SLT LaTeX), Tangent-S (SLT + OPT), TF-IDF (PyTerrier) + Tangent-S | 7 teams, 33 runs + 5 baselines |
| Task 2: Formulas | Tangent-S (path-based SLT and OPT formula search) | 5 teams, 19 runs + 1 baseline |
| Task 3: Open-Domain QA | GPT-3 (few-shot language model baseline) | 3 teams, 13 runs + 1 baseline |

Participating teams spanned 5 countries: Canada (Approach0, MathDowsers), Czech Republic (MIRMU, SCM, MSM), Germany (TU_DBS), India (JU-NIST), and USA (DPRL, XY_PHOC_DPRL). Key baseline references: Ounis et al. (Terrier, ECIR 2005), Macdonald & Tonellotto (PyTerrier, SIGIR 2020), Davila & Zanibbi (Tangent-S, SIGIR 2017), and Brown et al. (GPT-3, NeurIPS 2020).

## 3. Pooling, Assessment & Inter-Annotator Agreement (Slides 9-17)

**Pooling & Assessors (Slides 9-12):** Top-ranked results from primary and alternate runs are pooled for each query to form the assessment set. Eight undergraduate and graduate mathematics and computer science students from RIT (James Hanby, Gursimran Lnu, Gregory Mockler, Jill Conti, Duncan Brickner, Megan Marra, Samson Zhang, and Tolu Olatunbosun) judged relevance using the locally hosted Turkle interface.

**Inter-Annotator Agreement (Slide 13):** Agreement across 6 assessors during three Task 1 training rounds was measured using mean [Cohen's kappa](https://en.wikipedia.org/wiki/Cohen%27s_kappa):

κ

=

p

o

−

p

e

1

−

p

e

where p sub o is observed agreement and p sub e is expected chance agreement.

**Summary & Next Session (Slides 14-17):** Covered IR test collection construction via TREC Fair Ranking and CLEF ARQMath. Next session introduces Probabilistic Models, Binary Independence Model, BM25, and PageRank.
