# COS 160: Structured Problem Solving (Java) - Lecture 1: Java, Eclipse, Compilers, and Hello World

## 1. Lecture Overview & Key Mathematical / Symbolic Expressions

| Topic Area | Summary |
| --- | --- |
| Course Environment | Java Development Kit (JDK), Java Runtime Environment (JRE), Eclipse IDE |
| Compilation Pipeline | Java source code (.java) compiled to bytecode (.class) and executed on JVM |
| First Program | Hello World class structure, main method, and console output |

### Key Expressions (Rendered with Local Temml + SRE ClearSpeak MathML)

- **Program execution flow:** Source open paren period java close paren right arrow Compiler right arrow Bytecode open paren period class close paren

## 2. Complete Slide-by-Slide Content (Slides 1 to 29)

### Slide 1: Visual Slide

***Figure (Slide 1).** Visual slide content from the original lecture deck.*

### Slide 2: Way forward

Way forward

- Course Structured for Learning:
- Reading, practice and video at home,
- doing in lecture and Lab,
- and doing assignments (Q&A in class).
- Need all, previous courses :
- no reading … almost always an F !
- Half assignments: C-F
- …

### Slide 3: Ambitious Goal

Ambitious Goal

- Learn the syntax of the language in addition to

problem solving with algorithms.

- Important to keep up with reading, labs, and

homework

- I will help in lecture : the last ½ hour of lecture

is available for Q&A on labs, assignments !

### Slide 4: Questions from Reading

Questions from Reading

- Please put them in the Slack Channel

reading_questions

### Slide 5: Java and Eclipse

Java and Eclipse

- JDK: Java Development Kit
- JRE: Java Run Environment
- JVM: Java Virtual Machine

### Slide 6: Java and Eclipse

Java and Eclipse

- JDK: is a Kit that provides the environment to

develop and execute(run) the Java program

- JRE: is an installation package that provides an

environment to only run(not develop) the java

program

- JVM: Whatever Java program you run using JRE

or JDK goes into JVM and JVM is responsible for

executing the java program line by line, hence it is

also known as an interpreter

### Slide 7: Java and Eclipse

Java and Eclipse

### Slide 8: Compiler

Compiler

A compiler in Java is a computer program that

is used for compiling Java programs. It is

platform-independent. It converts (translates)

source code (.java file) into bytecode (.class

file)

In other words, the compiler (javac.exe)

generates bytecode during the compilation

process.

### Slide 9: Reviewing Problems in the Book

Reviewing Problems in the Book

- Programming
- Programming basics
- Comments and whitespace
- Errors and warnings
- Why whitespace matters
- Computers and programs

### Slide 10: Reviewing Problems in the Book

Reviewing Problems in the Book

- Programming
- Computational thinking Ex. Draw a 200 by 100

rectangle

- Programming basics
- Comments and whitespace
- Errors and warnings
- Why whitespace matters
- Computers and programs

### Slide 11: Reviewing Problems in the Book

Reviewing Problems in the Book

- Programming
- Programming basics
- Comments and whitespace
- Errors and warnings
- Why whitespace matters
- Computers and programs

### Slide 12: Hello World!

Hello World!

### Slide 13: Printing Salary

Printing Salary

### Slide 14: Scanner

Scanner

### Slide 15: Comments and Whitespaces

Comments and Whitespaces

### Slide 16: Commenting

Commenting

- Using // for single line comment
- Anything after // is just a comment and not a

executable java code

- Using /* … */
- Any characters including new line between them

is considered as a comment

### Slide 17: Quiz

Quiz

- We will do this first one together !

### Slide 18: Trial run Activity (Form Groups of 3)

Trial run Activity (Form Groups of 3)

Write a program that prints a table of your names

on the screen as:

F.Name L.Name

- ----------------------------

John McClane

Hans Gruber

Harry Ellis

### Slide 19: Note

Note

Remember the trade off between clarity and

compile time;

```
System.out.println("A\t\tB")
System.out.println("C\t\tD")
System.out.println("E\t\tF")
```

vs.

```
System.out.println("A\t\tB\nC\t\tD\nE\t\tF")
```

### Slide 20: Class Activity

Class Activity

- Write a program that prints a house exactly like

the one below :

+

/ \

/ \

+-------+

| “-” |

| | | |

+-+-+-+-

### Slide 21: Class Activity

Class Activity

- Process:
- Start by Introducing yourselves.
- Choose a reporter
- Solve problem together … one person upload the

screenshot of the code in Slack in-class-activities

channel

- Problem :
- Write a program that reads two integers and displays

the sum and average of the two numbers.

- Algorithm ?

### Slide 22: Class Activity

Class Activity

- Write a program that reads a number and

displays the square, cube, and fourth power.

- Algorithm ?

### Slide 23: Flowchart

Flowchart

A picture is

worth a

thousand words

### Slide 24: Start

Start

End

Do you have

a problem

in life?

Can you do

something

about it?

Then Don’t Worry!

YES

YES

NO

NO

Flowchart with

conditions

### Slide 25: Class Activity

Class Activity

Draw a flowchart for a program that takes in

number n and prints all the numbers from [1, n]

(1 and n included)

### Slide 26: Start

Start

End

Read number counter=1

counter<=number

counter = counter + 1

YES

Flowchart

Print counter

NO

### Slide 27: Class Activity

Class Activity

- We need a program that takes in number n

and prints the summation of even numbers

from [0, n] (0 and n included)

- Draw the flowchart
- Write the Algorithm

### Slide 28: Start

Start

End

NO

Read number summation=0 counter=0

counter<=number

counter mod 2 = 0

counter = counter + 1

YES

summation =

summation + counter

YES

NO

Print

summation

Flowchart

### Slide 29: Algorithm

Algorithm

- Read Number
- summation ← 0, counter ← 0
- if counter <= number
- Yes: if counter mod 2 = 0
- Yes: summation ← summation + counter
- No: do nothing
- counter ← counter + 1
- No: print summation
