# Natural Language Processing: Session 9 - Neural Networks

## 1. Artificial Neurons and Activation Functions (Slides 1-10)

An artificial **neural unit** computes a weighted sum of its inputs plus a bias term, then applies a non-linear activation function y equals a equals f of z:

z

=

b

+

∑

i

w

i

x

i

=

𝐰

⋅

𝐱

+

b

A classic non-linear activation is the **sigmoid function**:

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

**Worked Example (Slides 8-9):** Given weight vector `w = [0.2, 0.3, 0.9]`, bias `b = 0.5`, and input `x = [0.5, 0.6, 0.1]`:

z

=

0.2

(

0.5

)

+

0.3

(

0.6

)

+

0.9

(

0.1

)

+

0.5

=

0.87

σ

(

0.87

)

=

1

1

+

e

−

0.87

≈

0.70

| Activation | Formula | Output Range / Note |
| --- | --- | --- |
| Sigmoid | Maps real inputs smoothly into probabilities | (0, 1); used for binary classification outputs |
| Tanh | hyperbolic tangent of z equals the fraction with numerator e to the z-th power minus e raised to the negative z power and denominator e to the z-th power plus e raised to the negative z power | (-1, 1); zero-centered variant of sigmoid |
| ReLU | ReLU z equals max of open paren 0 comma z close paren | [0, infinity); rectified linear unit widely used in hidden layers |

## 2. Perceptrons and the XOR Problem (Slides 11-17)

A **perceptron** outputs a binary value (0 or 1) using a linear decision boundary:

w

1

x

1

+

w

2

x

2

+

b

=

0

⟹

x

2

=

−

w

1

w

2

x

1

−

b

w

2

As Minsky and Papert (1969) demonstrated, a single perceptron can compute linearly separable functions like AND and OR, but **cannot compute XOR** because no single line separates the positive and negative XOR cases. Solving XOR requires a layered network (e.g., two hidden ReLU units `h1, h2` feeding an output unit `y1`), with weights learned automatically via error backpropagation.

| Input x1 | Input x2 | AND | OR | XOR |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 |

## 3. Feedforward Neural Networks / MLPs (Slides 18-25)

A **feedforward neural network** (Multi-Layer Perceptron, MLP) passes activations forward across fully connected layers with no cycles. By convention, the input layer is not counted in layer depth (so binary and multinomial logistic regression are 1-layer networks). Combining all hidden unit weights into a matrix `W` and bias vector `b` yields vectorized layer equations:

𝐡

=

g

(

𝐖

𝐱

+

𝐛

)

𝐳

=

𝐔

𝐡

,

𝐲

ˆ

=

softmax

(

𝐳

)

where **softmax** normalizes output logits into a K-class probability distribution:

softmax

(

z

i

)

=

e

z

i

∑

j

=

1

K

e

z

j

## 4. Feedforward Networks for Classification & Language Modeling (Slides 26-38)

Adding a hidden layer to sentiment classification enables non-linear feature interactions, and replacing hand-engineered features with **pooled word embeddings** unlocks representation learning. For **Neural Language Modeling**, a feedforward network approximates next-word probabilities from the previous `N - 1` context words:

P

(

w

t

|

w

1

:

t

−

1

)

≈

P

(

w

t

|

w

t

−

N

+

1

:

t

−

1

)

***Figure 1.** Summary of the feedforward neural language model forward-inference pipeline (Slides 34-38).*

## 5. Training Neural Networks, Loss, and Gradients (Slides 39-44)

For each training tuple `(x, y)`, training runs a forward pass to predict `y-hat`, computes **cross-entropy loss** (negative log-likelihood of the true class `c`), and propagates error backward to update weights:

L

CE

(

𝐲

ˆ

,

𝐲

)

=

−

∑

k

=

1

K

y

k

log

⁡

y

ˆ

k

=

−

log

⁡

y

ˆ

c

For a single weight layer with softmax output, the gradient with respect to weight `w_{k,i}` is:

∂

L

CE

∂

w

k

,

i

=

−

(

y

k

−

y

ˆ

k

)

x

i

Computing gradients for deeper multi-layer networks with arbitrary activation functions relies on repeated Chain Rule application via computation graphs and backward differentiation (covered in Session 11).

## 6. Summary and Next Sessions (Slides 45-48)

**Key Takeaways:** Artificial Neurons & Activations, the XOR Problem, Feedforward Neural Networks (MLPs), Neural Language Models, and Cross-Entropy Training.

**Next Sessions:** Feb 22 Invited Speaker Liana Ermakova (SimpleText@CLEF 2023); Feb 27 Computation Graphs and PyTorch. Reading: Chapter 7 of Jurafsky & Martin (excluding 7.6.3) and Assignment 2.
