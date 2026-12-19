# Introduction to Information Retrieval: Session 23, Math Information Retrieval

## 1. Session Overview and Multimodal Information Retrieval (Slides 1–6)

**Previous Class:** Hugging Face Library (Sentence-BERT retrieval and fine-tuning), Project Part 3, and Assignment 5. Grades and comments on all previous assignments and projects are available.

**Today's Session:** (1) Multi-modal Information Retrieval, (2) Math Information Retrieval, and (3) PhD Research.

### Multimodal Information Retrieval

Multimodal retrieval processes queries and collections spanning multiple data modalities (text, images, formulas, video). Two primary architectural approaches are used:

- **Late fusion:** Combining search results from individual search systems for each data type. For example, Pustu-Iren et al. (PatentSemTech 2021) retrieve semantic patent images by extracting text with a RoBERTa sentence transformer and image features with Contrastive Language-Image Pre-training (CLIP), ranking each modality with cosine similarity, and combining scores using average or maximum fusion.
- **Unified framework:** Mapping all modalities into a shared representation space. For example, Rafailidis et al. (Pattern Recognition 2013) represent each multimedia document D sub i via its mono-modal descriptors x sub i to the m-th power (where m designates the modality), learn a weighting scheme for each media type, and map documents into a unified vector space via Laplacian Eigenmaps with the Heat Kernel so similar documents lie closer together.

## 2. Math Information Retrieval Interfaces and Query Log Analysis (Slides 7–15)

### Information Needs and Math Interfaces

Users seeking mathematical information express their needs through ad-hoc keyword queries, formula queries, or full Community Question Answering (CQA) posts. Specialized interfaces help users enter and read mathematical content:

- **ScholarPhi (Head et al., CHI 2021):** A reading tool for technical documents offering Definition Tooltips, Declutter, Equation Diagrams, and a Priming Glossary.
- **MathDeck (Diaz et al., CHI 2021):** An interactive formula editor and search interface combining LaTeX entry, visual structure editing, and summary cards for issued queries.

### Query Log Analysis: Characterizing Math Searches (Mansouri et al., JCDL 2019)

- More than 80 percent sign of math queries appear only once in the query log.
- The average math query is 6.7 words long, nearly twice as long as general web queries.
- Approximately 20 percent sign of unique math queries are natural-language questions (such as "What is the Poisson distribution?"), compared to roughly 2 percent sign of unique general queries.

| Session ID | Query | Issue Time | Search Type | Clicked URL (Site) | Click Time | Session End Time |
| --- | --- | --- | --- | --- | --- | --- |
| `A33C14AC80CD4` | double integral concept | 2016-08-23 10:19:03 | Web | None | None | None |
| `A33C14AC80CD4` | double integral solving methods | 2016-08-23 10:19:28 | Web | fa.wikipedia.org | 2016-08-23 10:19:44 | None |
| `A33C14AC80CD4` | double integral solving | 2016-08-23 10:20:09 | Web | None | None | None |
| `A33C14AC80CD4` | double integral examples | 2016-08-23 10:20:35 | Web | riazisara.ir | 2016-08-23 10:22:09 | 2016-08-23 10:57:14 |
| `A33C14ACB5698` | cauchy schwarz inequality problems pdf | 2017-02-05 16:49:13 | Web | None | None | None |
| `A33C14ACB5698` | cauchy schwarz inequality explained notes | 2017-02-05 16:52:20 | Web | kanoon.ir | 2017-02-05 16:52:39 | None |
| `A33C14ACB5698` | cauchy schwarz inequality | 2017-02-05 16:59:41 | Web | None | None | None |
| `A33C14ACB5698` | Tutorial on cauchy schwarz inequality | 2017-02-05 17:19:43 | Web | None | None | None |
| `A33C14ACB5698` | Tutorial on cauchy schwarz inequality | 2017-02-05 17:19:52 | Video | kelasdars.org | 2017-02-05 17:20:14 | 2017-02-05 18:01:30 |

## 3. Formula Representations: SLT and OPT (Slides 16–21)

***Figure 1.** Symbol Layout Tree (SLT) and Operator Tree (OPT) representations of x minus y squared equals 0, with full and unified node types.*

## 4. MathIR Tasks, Test Collections, and ARQMath (Slides 22–32)

Previous MathIR test collections include NTCIR-10 (Aizawa et al., 2013), NTCIR-11 (Aizawa et al., 2014), and NTCIR-12 (Zanibbi et al., 2016). Our test collections are ARQMath-1 (CLEF 2020), ARQMath-2 (CLEF 2021), and ARQMath-3 (CLEF 2022), each built from a document collection, real-world topics, and human relevance judgments collected via the Turkle annotation interface.

| Dimension | NTCIR | ARQMath |
| --- | --- | --- |
| Main Task(s) | Formula + text search | Answer retrieval for question answering |
| Topics | Lab-generated ad-hoc queries | Real-world queries in natural language |
| Formula Relevance | Structural similarity | Structural and contextual similarity |
| System Ranking Metric | Precision at K | nDCG prime |

- **ARQMath Task 1 (Answer Retrieval):** Example ARQMath-2 Topic A.300 (Math Stack Exchange question), categorized as low complexity, concept question, dependent on both formula and text, with multiple sub-questions.
- **ARQMath Task 2 (Contextual Formula Search):** Example ARQMath-2 Topic B.300 (medium complexity formula query), where surrounding context determines whether structurally similar retrieved formulas are relevant or non-relevant.

| Task | Participating Teams | Submitted Runs | Baselines |
| --- | --- | --- | --- |
| Task 1: Answers | 7 Teams | 33 Runs | 5 Baselines |
| Task 2: Formulas | 5 Teams | 19 Runs | 1 Baseline |
| Task 3: Open-Domain QA | 3 Teams | 13 Runs | 1 Baseline |

Participating teams spanned Canada (Approach0, MathDowsers), Czech Republic (MIRMU, SCM, MSM), Germany (TU_DBS), India (JU-NIST), and the USA (DPRL, XY_PHOC_DPRL).

## 5. Formula Search Models: Tangent-CFT, Tangent-CFTED, and Learning to Rank (Slides 33–41)

Formula search techniques fall into three major paradigms: (1) **Text Token Matching** (LaTeX strings or tuple sequences), (2) **Formula Tree Matching** (SLT and OPT sub-tree, full-tree, and path matching), and (3) **Embeddings** (representing formulas as points in vector space, such as Tangent-CFT and MathAMR).

- **Tangent-CFT:** N-gram embedding model using both SLT and OPT and their unified type representations, linearizing trees into Tangent-S tuples and training fastText n-gram embeddings.
- **Tangent-CFTED:** Re-ranks Tangent-CFT candidates using weighted Tree-Edit Distance (TED) over 3 edit operations (insertion, deletion, substitution), such as converting x squared equals 4 to x minus 4 equals 0.

| Feature Group | Count | Description (All Similarity Measures Normalized to open bracket 0 comma 1 close bracket) |
| --- | --- | --- |
| Sub-tree Matching (Tangent-S) | 10 | Tuple Matching Score, Maximum Sub-tree Similarity (MSS), and Node Matching Score |
| Full Tree Matching (Tangent-CFTED) | 8 | Weighted Tree Edit Distance and Unweighted Tree Edit Distance |
| Embeddings (Tangent-CFT) | 4 | Cosine similarity between candidate and query vectors |
| Other Tree and Symbol Features | 7 | Ratios of matching variables, numbers, and operators; differences in SLT/OPT node counts, OPT depth, and SLT baseline variation |

SVM-Rank with a linear kernel was trained on 29 training queries with relevance judgments yielding 3,909 binary preferences. In ARQMath-2 and ARQMath-3, Tangent-CFT2ED significantly outperformed the baseline and achieved state-of-the-art contextual formula search, though small logical manipulations remain challenging: for query x R y or y R x, retrieved formulas x R y and y R x and x R y long left right double arrow y R x are not relevant.

## 6. Answer Retrieval and MathAMR (Slides 42–49)

Mathematical formulas are commonly written in layout form (SLT / LaTeX) and parsed into Operator Trees (OPT) that capture operation arguments and order. For natural-language text, syntactic parse trees do not directly capture semantic roles ("who is doing what to whom"). **Abstract Meaning Representation (AMR, Banarescu et al., 2013)** uses directed acyclic graphs (DAGs) whose nodes represent core concepts and whose edges represent semantic relationships, providing something akin to operator trees for text (for example, representing "I saw Joe's dog, which was running in the garden").

***Figure 2.** MathAMR tree unification and RoBERTa bi-encoder retrieval architecture (Slides 46–49).*

## 7. PhD Research Summary, Clarifying Questions, and Next Session (Slides 50–58)

### Summary of PhD Program Contributions (Slides 51–52)

- **Information Needs (Query Log Analysis):** Characterizing math queries, clicked pages, and search sessions.
- **Test Collections:** Constructing the ARQMath-1, ARQMath-2, and ARQMath-3 benchmark collections.
- **New Retrieval Models:** Isolated formula retrieval models, MathAMR contextual formula search, two-step answer retrieval, and MathAMR answer retrieval.
- **New Evaluation Protocols:** Contextual formula search and mathematical answer retrieval assessment protocols.
- **Current Research:** Clarifying questions in Math Information Retrieval and criteria for evaluating their usefulness.

### Next Session (Slides 57–58)

- **Last Teaching Session:** Temporal Information Retrieval, guest lecture by Dr. Ricardo Campos (Assistant Professor, Polytechnic Institute of Tomar, Portugal; [Ricardo Campos Faculty Webpage](http://www.ccc.ipt.pt/~ricardo/)).
- **To do:** Assignment 5 and Project Part 3.
