# Natural Language Processing: Session 7 - Logistic Regression

## 1. Recap, Context, and Generative vs. Discriminative Classifiers (Slides 1-10)

### Previous Session & Industry Context (Slides 2-3)

In the previous session, we covered text classification, the Naive Bayes classifier, and evaluation with significance testing. In current NLP news (Spring 2023), Google announced Bard as its transformer-based conversational response to OpenAI's ChatGPT, and Microsoft announced chat integration into Bing.

### Generative vs. Discriminative Classifiers (Slides 4-7)

- **Generative classifier (such as Naive Bayes):** Models how features of each class are generated (for example, modeling what makes an image look like a cat vs. a dog) using a likelihood term expressing how to generate document features given class c, then comparing which class model fits a new input best.
- **Discriminative classifier (such as Logistic Regression):** Focuses directly on distinguishing between classes by directly estimating P of open paren c divides d close paren. It learns high weights for document features that improve class discrimination, even without being able to generate examples of a class.

### Four Components of a Probabilistic Classifier (Slides 8-10)

Given a training corpus of labeled input/output pairs open paren x comma y close paren, a probabilistic machine learning classifier consists of four components:

1. **Feature representation:** Each input observation x is represented as a feature vector open bracket x sub 1 comma x sub 2 comma dot dot dot comma x sub n close bracket.
2. **Classification function:** Computes the estimated class y ˆ via P of open paren y divides x close paren, using the sigmoid function in binary logistic regression.
3. **Objective (loss) function:** Measures error on training examples; logistic regression uses cross-entropy loss.
4. **Optimization algorithm:** Iteratively minimizes the objective function; logistic regression uses stochastic gradient descent (SGD).

**Two phases:** During *training*, we learn weights w and bias b using SGD and cross-entropy loss. During *testing*, given a new example x, we compute P of open paren y divides x close paren with learned w and b and return whichever label (y equals 1 or y equals 0) has higher probability.

## 2. Logistic Regression & the Sigmoid Function (Slides 11-18)

### Linear Evidence and Probabilistic Output (Slides 11-13)

For each observation x raised to the i power with feature vector open bracket x sub 1 comma x sub 2 comma dot dot dot comma x sub n close bracket and feature weights w equals open bracket w sub 1 comma w sub 2 comma dot dot dot comma w sub n close bracket (sometimes written collectively with bias b as theta), we compute the weighted sum of evidence:

z

=

w

⋅

x

+

b

=

∑

i

=

1

n

w

i

x

i

+

b

Because z ranges from negative infinity to positive infinity, it is not directly a probability. We want a principled probabilistic model that outputs P of open paren y equals 1 divides x semicolon theta close paren and P of open paren y equals 0 divides x semicolon theta close paren.

### The Sigmoid (Logistic) Function & Decision Boundary (Slides 14-15)

The sigmoid function sigma of z maps any real-valued number into the interval open bracket 0 comma 1 close bracket and squashes extreme outlier values toward 0 or 1:

σ

(

z

)

=

1

1

+

e

−

z

Using the sigmoid function, binary logistic regression defines class probabilities as:

P

(

y

=

1

|

x

)

=

σ

(

w

⋅

x

+

b

)

=

1

1

+

e

−

(

w

⋅

x

+

b

)

P

(

y

=

0

|

x

)

=

1

−

P

(

y

=

1

|

x

)

=

e

−

(

w

⋅

x

+

b

)

1

+

e

−

(

w

⋅

x

+

b

)

To turn probability into a binary decision, we apply a decision boundary at 0.5:

y

ˆ

=

{

1

if

P

(

y

=

1

|

x

)

>

0.5

0

otherwise

### Sentiment Classification Example (Slides 16-18)

***Figure 1.** Sentiment classification feature-to-probability walkthrough (Slides 16-18, adapted from Jurafsky and Martin Chapter 5).*

## 3. Learning Weights & Cross-Entropy Loss (Slides 19-26)

In supervised classification, we know the gold label y is a member of the set 0 comma 1 for each training observation x and want to learn parameters open paren w comma b close paren so that the predicted probability y ˆ is as close as possible to y. Using conditional maximum likelihood estimation, we choose parameters maximizing the probability of the true labels:

P

(

y

|

x

)

=

y

ˆ

y

(

1

−

y

ˆ

)

1

−

y

Taking the logarithm (which preserves the maximizer) gives:

log

⁡

P

(

y

|

x

)

=

y

log

⁡

y

ˆ

+

(

1

−

y

)

log

⁡

(

1

−

y

ˆ

)

Flipping the sign produces the negative log-likelihood, known as the **cross-entropy loss**, which we minimize:

L

CE

(

y

ˆ

,

y

)

=

−

log

⁡

P

(

y

|

x

)

=

−

[

y

log

⁡

y

ˆ

+

(

1

−

y

)

log

⁡

(

1

−

y

ˆ

)

]

Substituting y ˆ equals sigma times open paren w times x plus b close paren:

L

CE

(

w

,

b

)

=

−

[

y

log

⁡

σ

(

w

⋅

x

+

b

)

+

(

1

−

y

)

log

⁡

(

1

−

σ

(

w

⋅

x

+

b

)

)

]

A perfect classifier assigns probability 1 to the true outcome (loss = 0) and probability 0 to the incorrect outcome. Slides 25-26 evaluate this loss on the sentiment review when y equals 1 versus when y equals 0: predicting a high probability yields low loss when y equals 1, and high loss when y equals 0.

## 4. Stochastic Gradient Descent & Worked Update Step (Slides 27-38)

### Convexity and Gradients (Slides 27-34)

We seek optimal parameters theta ˆ minimizing the average loss over m training examples:

θ

ˆ

=

arg

⁡

min

θ

⁡

1

m

∑

i

=

1

m

L

CE

(

f

(

x

(

i

)

;

θ

)

,

y

(

i

)

)

Crucially, the cross-entropy loss function for logistic regression is **convex**: it has a single global minimum and no local minima, so gradient descent from any starting point is guaranteed to reach the global minimum.

For a parameter vector theta in N-dimensional space, the gradient nabla sub theta L is the vector of partial derivatives pointing in the direction of steepest ascent. Moving in the opposite direction weighted by learning rate eta yields the update rule:

θ

t

+

1

=

θ

t

−

η

∇

θ

L

(

f

(

x

;

θ

)

,

y

)

The cross-entropy loss for logistic regression has an especially clean partial derivative with respect to each weight w sub j:

∂

L

CE

(

w

,

b

)

∂

w

j

=

(

σ

(

w

⋅

x

+

b

)

−

y

)

x

j

=

(

y

ˆ

−

y

)

x

j

The learning rate eta is a key hyperparameter: if it is too high, updates overshoot the minimum; if it is too low, convergence takes too long.

### Worked Single SGD Step for Sentiment Analysis (Slides 36-37)

Consider a single positive review (y equals 1) with two features: x sub 1 equals 3 (positive lexicon count) and x sub 2 equals 2 (negative lexicon count), initial parameters w sub 1 equals w sub 2 equals b equals 0, and learning rate eta equals 0.1. At step 0, y ˆ equals sigma of 0 equals 0.5, so y ˆ minus y equals 0.5 minus 1 equals negative 0.5:

| Parameter | Initial Value (theta to the 0 power) | Gradient Component | Updated Value (theta to the first power) |
| --- | --- | --- | --- |
| w sub 1 | 0 | -1.5 | 0.15 |
| w sub 2 | 0 | -1.0 | 0.10 |
| b | 0 | -0.5 | 0.05 |

**Mini-batch Training (Slide 38):** Computing the gradient on one random example at a time (pure SGD) can produce choppy updates. In practice, gradients are usually averaged over mini-batches of m examples (such as 512 or 1,024), balancing the smoothness of full-batch training with the speed of stochastic updates.

## 5. Overfitting, L2 Regularization, Summary & Next Session (Slides 39-46)

### Overfitting & Regularization (Slides 39-42)

A model that fits the training data perfectly can overfit to noise: a random word occurring in only one training class can receive a very large weight, hurting generalization to unseen test data. To prevent overfitting, we add a regularization term R of theta weighted by hyperparameter alpha (or lamda) that penalizes large weights:

θ

ˆ

=

arg

⁡

max

θ

⁡

∑

i

=

1

m

log

⁡

P

(

y

(

i

)

|

x

(

i

)

)

−

α

R

(

θ

)

**L sub 2 Regularization:** Penalizes the squared L sub 2 norm (sum of squared weights):

R

(

θ

)

=

‖

θ

‖

2

2

=

∑

j

=

1

n

θ

j

2

Combining cross-entropy likelihood with L sub 2 regularization gives the L sub 2-regularized objective:

θ

ˆ

=

arg

⁡

max

θ

⁡

[

∑

i

=

1

m

log

⁡

P

(

y

(

i

)

|

x

(

i

)

)

]

−

α

∑

j

=

1

n

θ

j

2

### Session Summary & Next Session (Slides 43-46)

- **Summary:** Covered Logistic Regression, Stochastic Gradient Descent, and Overfitting with L sub 2 Regularization.
- **Next Session (Vector Semantics and Embeddings):** Lexical semantics, vector semantics, words and vectors, cosine similarity, TF-IDF, and Pointwise Mutual Information (PMI).
- **To do:** Read Chapter 5 of Jurafsky and Martin (*Speech and Language Processing*) and review the Softmax function for multinomial logistic regression.
