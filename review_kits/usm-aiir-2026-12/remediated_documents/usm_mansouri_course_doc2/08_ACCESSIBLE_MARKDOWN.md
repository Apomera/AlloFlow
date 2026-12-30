# COS 285 Data Structures: Lecture 2, Efficiency of Data Structures and Algorithms

## 1. Lecture Objectives and Java Execution Timing (Slides 1–6)

By the end of this lecture, students will be able to:

1. Discuss Big-O notation.
2. Analyze the performance of an algorithm.
3. Compare algorithms (such as search) in terms of performance.

### What Happens When You Run a Java Program?

1. The operating system first loads the Java Virtual Machine (JVM).
2. The JVM then loads the `.class` file for `MyProgram`.
3. It loads other `.class` files that `MyProgram` references.
4. Your program executes.

- Most of the time it takes to run your program is occupied with the first two steps.
- If you run your program a second time immediately after the first, it may seem to take less time due to cache memory.
- Therefore, it is difficult to get a precise measure of the performance of an algorithm using raw wall-clock seconds (efficiency/performance vs. effectiveness).
- **Question:** Why not simply calculate time in seconds? Because runtime depends on hardware, JVM startup overhead, and caching.
- **Solution:** Approximate the effect of a change in the number of data items, n, that an algorithm processes.

## 2. Moore's Law and Scaling of Models and Data (Slides 7–8)

**Moore's Law (Gordon Moore, 1965):** The number of transistors in a dense integrated circuit (IC) doubles about every two years.

**Models and Data Growth too:** Even though hardware speed has grown exponentially, dataset sizes and machine learning model sizes have also grown dramatically, making algorithmic efficiency essential.

## 3. Big-O Notation and Formal Definition (Slides 9–22)

Computer scientists have developed a useful terminology and notation for investigating and describing the relationship between input size and execution time. Of primary consideration when estimating an algorithm's performance is the number of basic operations required by the algorithm to process an input of a certain size.

- **Input Size:** Often the number of inputs processed (for example, finding an element in an array of size n has input size n).
- **Basic Operation:** Time to complete does not depend on the particular values of its operands; primitive operations take constant time to execute (for example, adding or comparing two integer variables).
- **Linear Scan Example:** When scanning an array to locate an item, consider which scenario requires the lowest number of comparisons (best case, first element) and which requires the highest number of comparisons (worst case, last element or absent). Computer scientists use the notation O of n to represent this linear algorithm.
- A simple way to determine the Big-O of an algorithm or program is to look at the loops and see whether the loops are nested.

**Class Check-In (Slides 14–15):** Consider an array `x` of size n and an array `y` of size m. Choose the Big-O complexity from: (a) O of m n, (b) O times open paren m plus n close paren, (c) O of n, (d) O of m. Nested loops over m and n give O of m n; sequential loops give O times open paren m plus n close paren.

### Dominating Terms and Formal Notation

Suppose a program's processing time as a function of n is given by:

T

(

n

)

=

n

2

+

5

n

+

25

As n becomes large, the n squared term dominates both the linear term 5 n and the constant term 25, so we write T of n equals O of open paren n squared close paren.

| Symbol | Meaning |
| --- | --- |
| T of n | The time that a method or program takes as a function of the number of inputs, n. We may not be able to measure or determine this exactly. |
| f of n | A simpler function than T of n, for example n squared rather than 1.5 n squared minus 1.5 n. |
| O of f of n | Order of magnitude: the set of functions that grow no faster than f of n. We say T of n equals O of f of n to indicate that the growth of T of n is bounded above by the growth of f of n. |

**Formal Mathematical Definition (Slide 18):**

O

(

f

(

n

)

)

=

{

g

(

n

)

:

∃

c

>

0

,

n

0

>

0

such that

0

≤

g

(

n

)

≤

c

⋅

f

(

n

)

for all

n

≥

n

0

}

Here f of n describes the upper bound on the growth rate, and g of n is the actual function describing the number of operations performed by the algorithm. Knowing that something is in O of f of n states only how bad things can be; in practice we define the running time with the tightest (lowest) possible upper bound by identifying the term(s) that grow the fastest as n increases.

**Practice Question and Answer (Slides 21–22):**

- Is N squared in O of open paren N cubed close paren? **Yes**, because N squared grows no faster than N cubed.
- Is N cubed in O of open paren N squared close paren? **No**, because N cubed grows strictly faster than N squared.

## 4. Common Growth Rates and Search Algorithms (Slides 23–31)

***Figure 1.** Common asymptotic growth rates and their practical scaling effects (Slides 23–25).*

### Sequential Search (Slides 26–27)

- Execution time depends upon the input, so we analyze the **worst case**.
- Counting every primitive instruction is tedious, so we focus on a **key operation** (element comparison).
- Worst-case sequential search inspects all n elements, giving O of n. Can we use a more efficient algorithm when the array is sorted?

### Binary Search Complexity Derivation (Slides 28–31)

When searching a sorted array of size n, binary search halves the remaining search space on each iteration:

| Iteration | Remaining Elements |
| --- | --- |
| Iteration 1 | n |
| Iteration 2 | n divided by 2 |
| Iteration 3 | open paren n divided by 2 close paren divided by 2 equals n divided by 2 squared |
| Iteration k | n divided by 2 to the k-th power |

Repeating k times gives O of k. To solve for k, set the remaining search space to 1 element:

n

2

k

=

1

⟹

n

=

2

k

⟹

log

2

⁡

n

=

log

2

⁡

2

k

=

k

Therefore, binary search runs in O of the log base 2 of n worst-case time.

## 5. Estimating Big-O for Loops and Array Uniqueness (Slides 32–35)

### All Elements Unique in Array (Slides 32–33)

Checking whether all elements in an array of length n are unique by comparing each element with every subsequent element performs open paren n minus 1 close paren plus open paren n minus 2 close paren plus dot dot dot plus 1 equals n times open paren n minus 1 close paren over 2 comparisons, which is O of open paren N squared close paren.

### Estimating Big-O from Java Loop Patterns (Slides 34–35)

| Complexity | Java Loop Pattern |
| --- | --- |
| O of 1 | `for (int i = 0; i < 100; i++) { /* constant-time code */ }` |
| O of n | `for (int i = 0; i < n; i++) { /* constant-time code */ }` |
| O of log n | `while (n > 1) { /* constant-time code */ n /= 2; }` |
| O of open paren n log n close paren | `for (int i = 0; i < n; i++) { m = n; while (m > 1) { m /= 2; /* constant-time code */ } }` |
| O of open paren n squared close paren (full) | `for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) { /* constant-time code */ }` |
| O of open paren n squared close paren (triangular) | `for (int i = 0; i < n; i++) for (int j = i; j < n; j++) { /* constant-time code */ }` |

**Important Note (Slide 35):** Order of complexity is always expressed in terms of the input size n. For example, if input items of size n are divided into k lists, the order must be expressed in terms of n, not k, by defining k in terms of n.

## 6. Sieve of Eratosthenes Complexity Analysis (Slides 36–38)

The Sieve of Eratosthenes is an ancient algorithm for finding all prime numbers up to any given limit n.

```
public static void sieve(int a[]) {
    int n = a.length;
    for (int i = 2; i < n; i++)           // all except 0 & 1
        a[i] = 1;                         // are possible primes
    for (int f = 2; f < n; f++)           // all factors f from 2 to n-1
        for (int m = 2 * f; m < n; m += f) // knock out
            a[m] = 0;                     // all multiples: 2*f, 3*f, ...
}
```

**Activity:** Analyze the Big-O execution time of this method.

**Summation Proof (Slide 38):** The initialization loop runs N minus 2 times. In the nested loop, for each factor f equals 2 comma 3 comma dot dot dot comma N minus 1, the inner loop marks N over f minus 2 multiples. Summing across all factors gives:

N

(

1

+

1

2

+

1

3

+

⋯

+

1

N

−

1

)

−

2

(

N

−

1

)

Because the harmonic series 1 plus one half plus one third plus dot dot dot plus the fraction with numerator 1 and denominator N minus 1 grows as O of l n N, the total work simplifies to:

N

⋅

O

(

ln

⁡

N

)

−

2

(

N

−

1

)

=

O

(

N

ln

⁡

N

)

−

2

N

+

2

=

O

(

N

ln

⁡

N

)

## 7. Home Activity: Selection Sort and Next Lecture (Slides 39–42)

### Home Activity: Selection Sort

- The selection sort algorithm sorts an array by repeatedly finding the minimum element.
- The algorithm maintains two subarrays in a given array: the subarray that is already sorted and the remaining unsorted subarray.
- In every iteration of selection sort, the minimum element (for ascending order) from the unsorted subarray is picked and moved to the sorted subarray.
- **Trace Example (Slide 40):** Starting with `[3, 7, 2, 5]`, pass 1 swaps `2` with `3` to obtain `[2, 7, 3, 5]`; pass 2 swaps `3` with `7` to obtain `[2, 3, 7, 5]`; pass 3 swaps `5` with `7` to obtain the sorted array `[2, 3, 5, 7]`.
- **Question:** Find the Big-O order of this algorithm (O of open paren n squared close paren comparisons).

### Next Lecture: Sorting (Slides 41–42)

- Topics: Simple Sorts, Generics, `Comparable`, `Comparator`, and Lambda expressions.
- **To do:** Reading Section 2.1 (2 hours) and Assignment 1 (5 hours).
