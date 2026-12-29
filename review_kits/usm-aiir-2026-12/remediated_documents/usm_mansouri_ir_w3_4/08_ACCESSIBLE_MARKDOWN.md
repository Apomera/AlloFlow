University of Southern Maine · Introduction to Information Retrieval (Fall 2022) · AlloFlow Accessible Rebuild (Unsigned Draft)

# Session 16: Ranking and Ranx

Instructor: Dr. Behrooz Mansouri · Department of Computer Science, University of Southern Maine · 35 Slides

## Contents

1. 1. Pairwise & Listwise Learning to Rank Review
2. 2. Unsupervised Fusion Methods (CombSUM, CombMNZ, RRF)
3. 3. Evaluation, Statistical Testing & Fusion with ranx
4. 4. Summary & Next Session Preview

## 1. Pairwise & Listwise Learning to Rank Review

Continuing from Session 15, pairwise rankers optimize relative document order $f \to \text{partial order} \to \text{order} \to \text{metric}$ to minimize inversions.

- SVMRank (Joachims, 2002): Finds the maximum-margin hyperplane (an $(n-1)$-dimensional flat subset of $\mathbb{R}^n$) separating preference pairs $\psi_i - \psi_j$ with hinge-loss slack variables $\xi_i \ge 0$ and regularization constant $C$ (see the SVMRank Homepage and University of Toronto SVM Handout): minw,ξ⁡12‖w‖2+C∑iξisubject to w⋅(ψ(di,q)−ψ(dj,q))≥1−ξi
- RankNet & LambdaRank: Neural pairwise cross-entropy optimization using gradients $\lambda$ directly (Burges et al., 2006, 2010).
- Listwise (AdaRank & LambdaMART): Directly optimizes top-heavy IR metrics over the entire query list; LambdaMART combines LambdaRank gradients with gradient-boosted regression trees (MART) and consistently leads on LETOR benchmarks.

## 2. Unsupervised Fusion Methods

When labeled training data is unavailable, unsupervised fusion combines multiple ranked retrieval lists by score, rank, or both (supported by ranx on GitHub and PyRanker on GitHub).

**Table 1. Unsupervised Rank and Score Fusion Formulas across $m$ Retrieval Runs.**

| Method | Formula | Key Behavior |
| --- | --- | --- |
| CombSUM | $\text{CombSUM}(d) = \sum_{i=1}^{m} s_i(d)$ | Sums Retrieval Status Values $s_i(d)$ across runs (used by Lucene for multi-field queries; sensitive to score normalization) |
| CombMNZ | $\text{CombMNZ}(d) = \|\mathcal{R}_d\| \sum_{i=1}^{m} s_i(d)$ | Multiplies the sum of normalized scores by the number of runs $\|\mathcal{R}_d\|$ retrieving document $d$; highly competitive with rank-based methods |
| Reciprocal Rank Fusion (RRF) | $\text{RRF}(d) = \sum_{i=1}^{m} \frac{1}{k + r_i(d)}$ | Rank-based fusion weighting each document by inverse rank $r_i(d)$ (with smoothing constant $k$, typically $k = 60$); strongly favors top-ranked hits |

## 3. Evaluation, Statistical Testing & Fusion with ranx

ranx is a Python library for fast ranking evaluation, statistical comparison, and rank fusion powered by Numba vectorization and automatic parallelization. See the ranx Tutorial Notebooks, including the Evaluation Notebook and Fusion Notebook.

### Installation and TREC Evaluation

The first call compiles Numba functions, after which evaluations run rapidly:

```
!pip install ranx

from ranx import Qrels, Run, evaluate
qrels = Qrels.from_file("qrel_arqmath", kind="trec")
run = Run.from_file("Runs/prim_DPRL_task1_auto_both_A.tsv", kind="trec")

print(evaluate(qrels, run, "precision@10"))
temp = evaluate(qrels, run, ["map@100", "mrr@10", "ndcg@10"])
# Per-query breakdown:
per_query = evaluate(qrels, run, ["map@100", "mrr@10", "ndcg@10"], return_mean=False)
```

### Statistical Significance Testing (Paired Student’s t-Test)

When comparing two retrieval models, always report statistical significance (here with threshold $p < 0.05$):

```
from ranx import compare
qrels = Qrels.from_file("qrel_arqmath", kind="trec")
run_1 = Run.from_file("Runs/prim_DPRL_task1_auto_both_A.tsv", kind="trec")
run_2 = Run.from_file("Runs/prim_MathDowsers-task1-alpha05-auto-both-P.tsv", kind="trec")

report = compare(
    qrels=qrels,
    runs=[run_1, run_2],
    metrics=["precision@10", "ndcg@10"],
    max_p=0.05,
    stat_test="student"
)
# Superscripts in the returned report denote statistically significant differences
```

### Fusing Runs with CombMNZ and Min-Max Normalization

```
from ranx import fuse, evaluate
combined_run = fuse(
    runs=[run_1, run_2],
    norm="min-max",  # Default normalization strategy
    method="mnz"
)
print(combined_run.name, evaluate(qrels, combined_run, "ndcg@100"))
combined_run.save("combMNZ.tsv", kind="trec")
```

## 4. Summary & Next Session Preview

- Covered Today: Pointwise, Pairwise, and Listwise Learning to Rank; SVMRank; Unsupervised Fusion Methods (CombSUM, CombMNZ, RRF); Evaluation, Significance Testing, and Fusion with ranx.
- Next Session: Classification and Clustering (Reading: Chapter 15 of Manning, Raghavan, & Schütze; continue Project Part 2).
