# Natural Language Processing: Session 2, Python Refresher

## 1. Session Recap and Google Colaboratory (Slides 1–4)

Session 1 introduced what NLP is, why natural language ambiguity makes NLP challenging, and core NLP tasks. Session 2 refreshes Python programming in **Google Colaboratory (Colab)**:

- Executable notebook documents stored in Google Drive or GitHub, composed of code, text, and image cells.
- Connects directly to a cloud-based Python runtime with no local setup required, supporting built-in code snippets and interactive debugging.

## 2. Hands-On Python and Data Processing Exercises (Slides 5–8)

### Exercise 1: Core Python Control Flow, Lists, and Dictionaries

1. Print all odd integers in the range open bracket 0 comma 100 close bracket.
2. Write a function returning the summation of even numbers in an inclusive range `(start, end)`.
3. Create an empty list, append 10 random integers in open bracket 1 comma 100 close bracket, print the maximum and minimum values, sort the list, randomly shuffle it, and test running the sort step with "Run the focused cell".
4. Given dictionary `{'a': 1, 'd': 4, 'b': 2, 'c': 3}`, sort by keys, sort by values in descending order, and add `{'e': 5}`.

### Exercise 2: String Analysis, File I/O, and NLTK Stopwords

Copy the first three sentences from the TF-IDF Wikipedia article, test toggling debugger mode with `!pdb on` and `!pdb off`, count total words and unique words, find the most frequent word, verify identical results reading from `TFIDF.txt`, and remove stopwords using NLTK to observe the new most frequent word.

### Exercise 3: Tabular Data with pandas

Install pandas (`!pip install pandas`), load `quotes.tsv`, and compute: (a) number of quotes by Alexandre Dumas, (b) author with the longest quote by word count, (c) authors whose quotes contain the word "one", and (d) most and least frequent words across all quotes.

### Exercise 4: XML Parsing with Stack Exchange Posts

Load `Posts_Coffee.xml` (a snapshot of [Coffee Stack Exchange](https://coffee.stackexchange.com/)) using the [ARQMathCode Post Parser Record script on GitHub](https://github.com/ARQMath/ARQMathCode/blob/master/Entity_Parser_Record/post_parser_record.py). Compute: (a) total questions and answers, (b) questions with accepted answers, (c) highest and lowest question scores, (d) average answer word count, and (e) year with the highest post volume.

## 3. Web Crawling, Internet Archive, and Stack Exchange (Slides 9–13)

**Web Crawling (Web Scraping):** Automated collection of web data for research, price comparison, news aggregation, or search engine indexing. Command-line tools include `wget`, `curl`, and `scrapy` on Linux and Windows; Python libraries include `BeautifulSoup`, `Scrapy`, and `Selenium`.

- **The Internet Archive (founded 1996):** Offers the Wayback Machine, Digital Library, Audio Archive (over 4 million recordings), Video Archive, and Software Collection.
- **Stack Exchange Network:** Community Q&A sites spanning programming (Stack Overflow), mathematics, physics, and languages. Browse the [Stack Exchange Sites Directory](https://stackexchange.com/sites) and download public XML dumps from the [Internet Archive Stack Exchange Data Dump](https://archive.org/download/stackexchange).

**Next Session:** Regular Expressions and Finite State Automata (read Chapter 2 of Jurafsky and Martin).
