# Introduction to Information Retrieval: Session 2 - Python Refresher

## 1. Previous Session Recap and Google Colab (Slides 1-4)

In Session 1, we covered what information retrieval is and how it differs from data retrieval, the history of IR, and core challenges addressed throughout the course.

### Google Colaboratory (Colab) (Slides 3-4)

- An executable notebook document allowing you to write, run, and share Python code on Google Drive or GitHub.
- Composed of code, text, and image cells connected to a cloud-based runtime with no local setup required.
- Supports reusable code snippets that can be inserted directly into notebooks.

## 2. Python Fundamentals and Text Processing Exercises (Slides 5-6)

### Exercise 1: Loops, Functions, Lists, and Dictionaries (Slide 5)

1. Print all odd numbers in the range 0 to 100.
2. Write a function that returns the summation of even numbers in an inclusive range open bracket start comma end close bracket.
3. Define an empty list: add 10 random integers in open bracket 1 comma 100 close bracket, print the maximum and minimum, sort the list, randomly shuffle it, and test "Run the focused cell" on the sort step.
4. Define the dictionary `{'a': 1, 'd': 4, 'b': 2, 'c': 3}`: sort by keys, sort by values in descending order, and insert `{'e': 5}`.

### Exercise 2: String Analysis, Debugging, and NLTK Stopwords (Slide 6)

Copy the first three sentences (above Motivation) from the Wikipedia TF-IDF article. Practice toggling debug mode with `!pdb on` and `!pdb off`:

1. Store the paragraph in a Python string variable.
2. Print the total word count and the total unique word count.
3. Write a program to identify the most frequent word.
4. Read `TFIDF.txt` as a string and confirm you obtain the same results.
5. Use NLTK to remove stop words and determine the most frequent remaining word.

## 3. Pandas, XML Parsing, and Matplotlib Plotting Exercises (Slides 7-11)

### Exercise 3: Reading TSV Data with Pandas (Slide 7)

Read `quotes.tsv` using `pandas` (install via `!pip install pandas`) and answer:

1. How many quotes are from Alexandre Dumas?
2. Who has the longest quote (by word count)?
3. Which author(s) have a quote containing the word "one"?
4. What are the most and least frequent words across all quotes?

### Exercise 4: Parsing StackExchange XML Posts (Slide 8)

Using `Posts_Coffee.xml` (snapshot of [Coffee StackExchange](https://coffee.stackexchange.com/)) and [ARQMath post_parser_record.py on GitHub](https://github.com/ARQMath/ARQMathCode/blob/master/Entity_Parser_Record/post_parser_record.py), determine:

1. Total number of questions and answers posted.
2. Number of questions with accepted answers.
3. Highest and lowest scores given to questions.
4. Average word count in answers.
5. Year with the highest number of posts.

### Exercise 5: Plotting Recall-Precision Curves with NumPy and Matplotlib (Slide 9)

Use NumPy and Matplotlib to plot the Recall (R) and Precision (P) curves for IR System 1 and IR System 2 from Session 1:

| Rank | System 1 Recall | System 1 Precision | System 2 Recall | System 2 Precision |
| --- | --- | --- | --- | --- |
| 1 | 0.00 | 0.00 | 0.25 | 1.00 |
| 2 | 0.00 | 0.00 | 0.25 | 0.50 |
| 3 | 0.00 | 0.00 | 0.25 | 0.33 |
| 4 | 0.25 | 0.25 | 0.50 | 0.50 |
| 5 | 0.50 | 0.40 | 0.50 | 0.40 |
| 6 | 0.50 | 0.33 | 0.75 | 0.50 |
| 7 | 0.50 | 0.29 | 0.75 | 0.43 |
| 8 | 0.75 | 0.38 | 0.75 | 0.38 |
| 9 | 0.75 | 0.33 | 1.00 | 0.44 |
| 10 | 1.00 | 0.40 | 1.00 | 0.40 |

### Next Session Preparation (Slides 10-11)

Next session introduces Boolean Information Retrieval. Read Chapter 1 of Manning et al. and Chapter 1 of Croft et al. before class.
