University of Southern Maine · Introduction to Information Retrieval (Fall 2022) · AlloFlow Accessible Rebuild (Unsigned Draft)

# Session 15: Learning to Rank

Instructor: Dr. Behrooz Mansouri · Department of Computer Science, University of Southern Maine · 56 Slides

## Contents

1. 1. Machine Learning for Information Retrieval
2. 2. Generative vs. Discriminative Models & Problem Formulation
3. 3. Categorization of Learning-to-Rank Models
4. 4. Pointwise, Pairwise (SVMRank, RankNet, LambdaRank) & Listwise Approaches
5. 5. Unsupervised Fusion Preview

## 1. Machine Learning for Information Retrieval

Traditional IR models relied on a handful of hand-tunable features (term frequency, inverse document frequency, document length). Modern search engines combine over 200 signals (anchor text frequency, PageRank, URL length, page recency, loading speed, and for Stack Exchange projects: question/answer score, comment count, poster reputation, TF-IDF, and BM25). Machine learning automates parameter tuning, combines heterogeneous evidence, and controls overfitting via regularization.

## 2. Generative vs. Discriminative Models & Problem Formulation

- Generative models (Query Likelihood, Binary Independence Model, BM25) estimate relevance via Bayes’ Rule from assumed document-generation distributions; they perform well with small training sets.
- Discriminative models estimate relevance directly from feature vectors in Euclidean space $\mathbb{R}^n$ for $n$ features, excelling when large training sets and complex features are available.

### Ranking as Linear Classification

Given triples $(q, d, r)$ with feature vector $x = (\alpha, \omega)$ (where $\alpha$ is cosine similarity and $\omega$ is minimum query window size), a linear scoring function and threshold classifier are:
Score(d,q)=Score(α,ω)=aα+bω+c,decide relevant if Score(d,q)>θ
**Table 1. Example Query-Document Feature Triples for Binary Classification.**

| Instance | Doc ID | Query | Cosine Sim ($\alpha$) | Min Window ($\omega$) | Label |
| --- | --- | --- | --- | --- | --- |
| 1 | 27 | Southern maine | 0.300 | 4 | relevant |
| 2 | 27 | tf-idf model in Python | 0.150 | 10 | non-relevant |
| 3 | 28 | Southern maine | 0.004 | 2 | non-relevant |

### Formal Learning-to-Rank Problem Definition

Ad hoc IR is better modeled as ordinal regression (ranking) over ordered relevance categories $c_1 < c_2 < \dots < c_J$:

- Input: Query-document feature instances $X = \{x_1, x_2, \dots, x_n\}$ (or feature vectors $\psi_i$ with labels $c_i$).
- Output: Ranked list $Y' = \{x_{r_1}, x_{r_2}, \dots, x_{r_n}\}$ ordered by a learned scoring function.
- Ground Truth: Target ranking $Y = \{x_{y_1}, x_{y_2}, \dots, x_{y_n}\}$, evaluated with NDCG, MAP, or MRR.

**Table 2. Example Learning-to-Rank Training and Test Feature Matrix.**

| Split | Relevance | Doc ID | Query ID | Query Len | Doc Len | Title SIM | Body SIM |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Train | 1 | 1023 | q1 | 2 | 103 | 0.50 | 0.45 |
| Train | 2 | 27 | q1 | 2 | 20 | 0.75 | 0.69 |
| Train | 0 | 1023 | q2 | 5 | 103 | 0.03 | 0.05 |
| Train | 3 | 1532 | q2 | 5 | 89 | 0.90 | 0.88 |
| Train | 0 | 5 | q3 | 1 | 1077 | 0.10 | 0.06 |
| Test | ? | 104 | q1 | 2 | 105 | 0.80 | 0.72 |

## 3. Categorization of Learning-to-Rank Models

**Table 3. Comparison of Pointwise, Pairwise, and Listwise Learning-to-Rank Families.**

| Dimension | Pointwise | Pairwise | Listwise |
| --- | --- | --- | --- |
| Input | Single candidate document $x$ | Pair of candidates $(d_i, d_j)$ | Entire candidate list for a query |
| Objective | Predict relevance score or class label | Predict relative order; minimize inversions | Directly optimize list permutation / IR metric |
| Example Models | Linear/Logistic Regression, Classification, Ordinal Regression | SVMRank, RankNet, LambdaRank | ListNet, AdaRank, LambdaMART |

## 4. Pointwise, Pairwise & Listwise Approaches

### Pointwise Ranking

Pointwise models map each feature vector $x$ to a real score $y = f(x)$, class $y = \text{sign}(f(x))$, or ordinal label $y = \text{thresh}(f(x))$, sorting documents so that if $\text{score}(q, d_1) > \text{score}(q, d_2)$ then $d_1$ ranks above $d_2$. Drawbacks: ignores query grouping, lets queries with many documents dominate, and treats errors at rank 1 and rank 100 equally.

### Pairwise Ranking: SVMRank, RankNet & LambdaRank

SVMRank (Joachims, 2002; see the SVMRank Homepage) learns a weight vector $w$ that maximizes the separation margin in $\mathbb{R}^n$ (using the kernel trick for non-linear boundaries). For each preference pair where $d_i$ should rank above $d_j$, we form the feature difference $\psi_i - \psi_j = \psi(d_i, q) - \psi(d_j, q)$ and solve:
minw,ξ⁡12‖w‖2+C∑i,jξi,jsubject to w⋅(ψi−ψj)≥1−ξi,j,ξi,j≥0
Here $\xi_{i,j}$ are non-negative hinge-loss slack variables and $C$ controls regularization (commonly tuned by grid search, e.g., $C = 1.0$).

RankNet minimizes pairwise inversions using cross-entropy loss and gradient descent over neural networks. LambdaRank (Burges et al., 2006, 2010) observed that training only requires the gradients $\lambda$ pushing documents up or down the ranked list. Pairwise methods remain rank-ignorant (treating a swap between ranks 1 and 2 identically to a swap between ranks 99 and 1000).

### Listwise Ranking

Listwise algorithms treat all documents for a query as one learning instance so rank position is visible to the loss function. AdaRank iteratively updates query weights using IR metrics; LambdaMART combines LambdaRank gradients with Multiple Additive Regression Trees (gradient boosted decision trees). Empirical studies on LETOR show listwise methods outperform pairwise, which in turn outperform pointwise.

## 5. Unsupervised Fusion Preview

When labeled training data is scarce, unsupervised reranking methods combine multiple ranked lists by score, rank, or both (implemented in ranx on GitHub and PyRanker on GitHub), including CombSUM, CombMNZ, and Reciprocal Rank Fusion (covered in detail in Session 16).
