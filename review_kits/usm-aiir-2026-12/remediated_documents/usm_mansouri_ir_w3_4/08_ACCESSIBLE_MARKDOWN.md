# Introduction to Information Retrieval: Session 16 - Ranking and Ranx (Fall 2022)

## 1. Pairwise & Listwise Learning to Rank Review

Continuing from Session 15, pairwise rankers optimize relative document order f \to \text{partial order} \to \text{order} \to \text{metric ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: …to \text{metric} to minimize inversions.

- **SVMRank (Joachims, 2002):** Finds the maximum-margin hyperplane (an open paren n minus 1 close paren-dimensional flat subset of r-n) separating preference pairs psi sub i minus psi sub j with hinge-loss slack variables xi sub i is greater than or equal to 0 and regularization constant C (see the [SVMRank Homepage](https://www.cs.cornell.edu/people/tj/svm_light/svm_rank.html) and [University of Toronto SVM Handout](http://www.cs.toronto.edu/~mbrubake/teaching/C11/Handouts/SupportVectorMachines.pdf)): min over w comma xi of one half the metric of w squared plus C the sum over i of xi sub i subject to w times open paren psi of open paren d sub i comma q close paren minus psi of open paren d sub j comma q close paren close paren is greater than or equal to 1 minus xi sub i
- **RankNet & LambdaRank:** Neural pairwise cross-entropy optimization using gradients lamda directly (Burges et al., 2006, 2010).
- **Listwise (AdaRank & LambdaMART):** Directly optimizes top-heavy IR metrics over the entire query list; LambdaMART combines LambdaRank gradients with gradient-boosted regression trees (MART) and consistently leads on LETOR benchmarks.

## 2. Unsupervised Fusion Methods

When labeled training data is unavailable, unsupervised fusion combines multiple ranked retrieval lists by score, rank, or both (supported by [ranx on GitHub](https://github.com/AmenRa/ranx) and [PyRanker on GitHub](https://github.com/diegoches/PyRanker)).

| Method | Formula | Key Behavior |
| --- | --- | --- |
| CombSUM | CombSUM d equals the sum from i equals 1 to m of s sub i of d | Sums Retrieval Status Values s sub i of d across runs (used by Lucene for multi-field queries; sensitive to score normalization) |
| CombMNZ | CombMNZ d equals the absolute value of script R sub d times the sum from i equals 1 to m of s sub i of d | Multiplies the sum of normalized scores by the number of runs the absolute value of script R sub d retrieving document d; highly competitive with rank-based methods |
| Reciprocal Rank Fusion (RRF) | \text{RRF}(d) = \sum_{i=1}^{m} \frac{1}{k + r_i(d) ParseError: Unexpected end of input in a macro argument, expected '}' at end of input: …c{1}{k + r_i(d)} | Rank-based fusion weighting each document by inverse rank r sub i of d (with smoothing constant k, typically k equals 60); strongly favors top-ranked hits |

## 3. Evaluation, Statistical Testing & Fusion with ranx

**ranx** is a Python library for fast ranking evaluation, statistical comparison, and rank fusion powered by Numba vectorization and automatic parallelization. See the [ranx Tutorial Notebooks](https://github.com/AmenRa/ranx/tree/master/notebooks), including the [Evaluation Notebook](https://github.com/AmenRa/ranx/blob/master/notebooks/3_evaluation.ipynb) and [Fusion Notebook](https://github.com/AmenRa/ranx/blob/master/notebooks/5_fusion.ipynb).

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

When comparing two retrieval models, always report statistical significance (here with threshold p is less than 0.05):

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

- **Covered Today:** Pointwise, Pairwise, and Listwise Learning to Rank; SVMRank; Unsupervised Fusion Methods (CombSUM, CombMNZ, RRF); Evaluation, Significance Testing, and Fusion with `ranx`.
- **Next Session:** Classification and Clustering (Reading: Chapter 15 of Manning, Raghavan, & Schütze; continue Project Part 2).
