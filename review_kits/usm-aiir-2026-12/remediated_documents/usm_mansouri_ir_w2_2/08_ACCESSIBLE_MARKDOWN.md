# Introduction to Information Retrieval: (Optional) Huffman Coding

## 1. Data Compression, Fixed-Length & Prefix-Free Codes (Slides 1-12)

Lossless data compression reduces storage size and transmission time (such as distributing ARQMath XML collections as ZIP archives) while requiring: (1) a unique binary codeword per symbol, (2) lossless reconstruction, and (3) unique decodability.

Fixed-length codes such as ASCII (8 bits, 256 characters) and 16-bit Unicode (65,536 characters) require the log base 2 of m bits for m symbols, ignoring that some symbols occur far more frequently than others. Variable-length codes assign shorter bit strings to frequent symbols, but arbitrary assignments cause ambiguity (for example, with `a=0, b=1, c=00, d=01, e=10, f=11`, the bit string `011` could decode as `af`, `abb`, or `db`).

**Prefix-free codes** solve this by ensuring no codeword is a prefix of any other codeword, which corresponds to placing encoded symbols exclusively at the leaves of a binary tree.

| Character | Code 1 | Code 2 | Code 3 (Prefix-Free) | Code 4 |
| --- | --- | --- | --- | --- |
| A | `0` | `0` | `1` | `1` |
| B | `100` | `1` | `01` | `11` |
| C | `10` | `00` | `001` | `10` |
| D | `11` | `11` | `0001` | `01` |

## 2. Shannon Entropy & Shannon-Fano Coding (Slides 13-27)

Shannon entropy H of X bounds the minimum average number of bits per symbol achievable by any lossless prefix-free code (Shannon's Source Coding Theorem):

H

(

X

)

=

−

∑

x

P

(

x

)

log

2

⁡

P

(

x

)

,

L

=

∑

x

P

(

x

)

L

(

x

)

≥

H

(

X

)

For a 4-symbol code (`A=1, B=01, C=000, D=001`): under uniform probabilities (0.25 each), average length is L equals 2.25 bits; under skewed probabilities (0.5 comma 0.25 comma 0.125 comma 0.125), average length drops to L equals 1.75 bits.

### Shannon-Fano Coding Walkthrough: "Casco Bay" (Slides 16-27)

Shannon-Fano coding sorts symbols by decreasing frequency, recursively splits them near the frequency midpoint (left = 0, right = 1), and assigns bit paths. For "Casco Bay" (ignoring space: C:2, A:2, S:1, O:1, B:1, Y:1; total 8 characters), Shannon-Fano yields codewords `C=000, A=001, S=01, O=100, B=101, Y=11` with average length:

L

SF

=

0.25

(

3

)

+

0.25

(

3

)

+

0.125

(

2

)

+

0.125

(

3

)

+

0.125

(

3

)

+

0.125

(

2

)

=

2.75

bits/symbol

Decoding binary string `10010111` via the Shannon-Fano tree produces `100` (O), `101` (B), `11` (Y), yielding **OBY**.

## 3. Huffman Coding Algorithm & Optimality (Slides 28-40)

Invented by David Huffman in 1951 (for Robert Fano's MIT information theory class), Huffman coding is a greedy bottom-up algorithm guaranteed to produce an optimal prefix-free binary code:

1. Insert all symbol nodes into a min-priority queue ordered by frequency.
2. While more than one node remains: dequeue the two lowest-frequency nodes, create a parent node with the sum of their frequencies (left edge = 0, right edge = 1), and reinsert the parent into the queue.

| Symbol | Frequency | Probability | Shannon-Fano Code | Huffman Code |
| --- | --- | --- | --- | --- |
| C | 2 | 0.25 | `000` | `00` |
| A | 2 | 0.25 | `001` | `01` |
| S | 1 | 0.125 | `01` | `100` |
| O | 1 | 0.125 | `100` | `101` |
| B | 1 | 0.125 | `101` | `110` |
| Y | 1 | 0.125 | `11` | `111` |

Huffman coding reduces the average length per symbol on "Casco Bay" from 2.75 bits to 2.5 bits:

L

Huffman

=

0.25

(

2

)

+

0.25

(

2

)

+

4

×

0.125

(

3

)

=

2.5

bits

<

2.75

bits

Decoding `00101110100` yields `00` (C), `101` (O), `110` (B), `100` (S), spelling **COBS**. Using a binary min-heap, each of the O of n merge iterations takes O of log n time, giving overall time complexity O of open paren n log n close paren.

## 4. Assignment, Practice Exercise & Summary (Slides 41-48)

- **Assignment:** Implement Huffman encoding and decoding on an English text file; compare Morse code with Huffman coding (referencing E. N. Gilbert, 1969); and prove the optimality assumption (see [MIT 18.310 Huffman coding proof notes](https://math.mit.edu/~shor/18.310/huffman.pdf)).
- **In-Class Exercise (Slides 44-48):** Build the Huffman tree for the string `"Shannon-Fano"` with sorted character frequencies: S (1), H (1), F (1), hyphen (1), A (2), O (2), N (4).
