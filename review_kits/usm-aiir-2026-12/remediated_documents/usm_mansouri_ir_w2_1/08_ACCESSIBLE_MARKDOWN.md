# Introduction to Information Retrieval: Session 6 - Evaluation Measures

## 1. Why Evaluate & the Cranfield Paradigm (Slides 1-13)

### Recap and Experimental Design (Slides 2-5)

In the previous session, we covered inverted indexes, compression, index construction, and query processing. Evaluation answers empirical questions about retrieval quality (such as whether stemming beats an unstemmed baseline, whether phrase search outperforms word search, or whether Boolean retrieval beats count-based inverted indexes) by formulating a hypothesis, designing a controlled comparison against a baseline, and checking whether improvements are reliable and meaningful.

### Cranfield Paradigm & Test Collections (Slides 7-13)

Developed by Cyril Cleverdon in the 1950s and 1960s, the Cranfield paradigm enables repeatable laboratory evaluation ("test early, test often") using four components: a fixed document collection, a fixed set of topics (queries with descriptions of the information need), human relevance judgments for topic-document pairs (binary or multi-level graded relevance), and an effectiveness measure.

***Figure 1.** Example TREC topic with Title, Description, and Narrative fields (Slide 12).*

Good effectiveness measures capture user utility, generalize across queries and collections, are easily replicated, and summarize performance cleanly as a single number.

## 2. Core Effectiveness Measures (Slides 14-29)

### Set-Based Measures: Precision & Recall (Slides 15-16)

**Precision** measures how much of what was retrieved is relevant (key for interactive search), while **Recall** measures how much of what is relevant was found (critical in law, patents, and medicine):

Precision

=

|

Relevant

∩

Retrieved

|

|

Retrieved

|

,

Recall

=

|

Relevant

∩

Retrieved

|

|

Relevant

|

### Rank-Based Measures: P@k, AP, MAP, and MRR (Slides 17-20)

- **Precision at 10 (P at 10):** Fraction of the top 10 retrieved documents that are relevant.
- **Non-interpolated Average Precision (AP):** Average of precision at each retrieved relevant document, with unretrieved relevant documents contributing zero. For a topic with 14 relevant documents where 6 are retrieved at ranks 1, 5, 6, 8, 11, and 16: AP equals 1 over 14 times open paren 1 plus two fifths plus three sixths plus four eighths plus 5 over 11 plus 6 over 16 close paren almost equals 0.23
- **Mean Average Precision (MAP):** Mean of AP across a set of Q queries: MAP equals the fraction with numerator 1 and denominator the absolute value of Q the sum over q is a member of Q of AP of q
- **Mean Reciprocal Rank (MRR):** Used for known-item, navigational, or fact-finding queries with one relevant answer. If the first relevant item appears at ranks 1, 3, and 2 across three queries (RR equals 1 comma 0.33 comma 0.5): MRR equals the fraction with numerator 1 and denominator the absolute value of Q the sum from i equals 1 to the absolute value of Q of the fraction with numerator 1 and denominator rank sub i equals one third times open paren 1 plus 0.33 plus 0.5 close paren almost equals 0.61

### Graded Relevance: DCG and nDCG (Slides 21-22)

Discounted Cumulative Gain (DCG) uses graded relevance (0: not relevant, 1: low, 2: medium, 3: high) and discounts gain at lower ranks. Two standard formulations at rank p are:

DCG

p

=

rel

1

+

∑

i

=

2

p

rel

i

log

2

⁡

(

i

)

or

DCG

p

=

∑

i

=

1

p

2

rel

i

−

1

log

2

⁡

(

i

+

1

)

Normalized DCG divides by the Ideal DCG (IDCG sub p, obtained by sorting all relevant documents in decreasing relevance order) so scores are comparable across queries:

nDCG

p

=

DCG

p

IDCG

p

### Incomplete Judgments: BPref and nDCG' (Slides 23-29)

When retrieved documents lack relevance judgments, systems can treat unjudged documents as non-relevant or use incomplete-judgment measures. **Binary Preference (BPref)** counts how often judged relevant documents are ranked above the first R judged non-relevant documents:

bpref

=

1

R

∑

r

(

1

−

|

{

n

ranked higher than

r

}

|

R

)

In the worked example (Slide 25), ranking two relevant documents (D sub 5 comma D sub 2) above unjudged D sub 3 and non-relevant D sub 4 comma D sub 1 yields bpref equals one half times open paren 1 plus 1 close paren equals 1. **nDCG'** (Sakai, 2007) removes unassessed hits before computing graded nDCG. Additional evaluation considerations include penalizing non-relevant returns when no answer exists, diversity/deduplication, topic weighting, correctness versus relevance, and user studies.

## 3. TREC Evaluation Tool (trec_eval) & Formats (Slides 30-34)

| Component | Format or Command | Purpose |
| --- | --- | --- |
| QREL File | `query-id 0 document-id relevance` | Human relevance judgments per query-document pair |
| Results (Run) File | `query-id Q0 document-id rank score STANDARD` | Top 1,000 ranked documents per topic (ranked by score) |
| Specific Measures | `trec_eval qrel run -m P.10` (or `ndcg_cut.10`, `recip_rank`) | Compute selected effectiveness metric |
| Per-Query & Threshold | `-q` (per-query) and `-l2` (relevance is greater than or equal to 2) | Export per-query TSV for Ski-Jump plots and set binary threshold |

Tool repository: [NIST trec_eval GitHub repository](https://github.com/usnistgov/trec_eval).

## 4. Significance Testing, Shared Tasks & Summary (Slides 35-46)

### Paired Student's t-Test (Slides 35-39)

Statistical significance testing tests the null hypothesis (no difference between baseline System A and new System B) against the alternative hypothesis. Type I errors are false positives (controlled by significance level alpha equals 0.05), and Type II errors are false negatives (reduced by evaluating on more queries N). For paired differences with mean d overline and standard deviation s sub d:

t

=

d

‾

s

d

/

N

In the Slide 39 worked example, a one-tailed paired t-test yields p equals 0.02 is less than 0.05, rejecting the null hypothesis and concluding System B outperforms System A. Reference table: [SJSU Student's t-distribution table](https://www.sjsu.edu/faculty/gerstman/StatPrimer/t-table.pdf).

### Evaluation Forums & Next Session (Slides 40-46)

- Major IR shared-task forums: [TREC](https://trec.nist.gov/), [CLEF](https://www.clef-initiative.eu/), [NTCIR](https://research.nii.ac.jp/ntcir/index-ja.html), [FIRE 2022](http://fire.irsi.res.in/fire/2022/home), [ARQMath Lab at CLEF](https://www.cs.rit.edu/~dprl/ARQMath/), and [TREC 2021 Fair Ranking Track](https://fair-trec.github.io/2021/) (guest speaker [Dr. Michael Ekstrand](https://md.ekstrandom.net/)).
- Next session: Course Project Part 1 overview with USM Librarian [Daniel Lawrence](https://usm.maine.edu/library/daniel-lawrence). Reading: Chapter 8 of Manning and Croft.
