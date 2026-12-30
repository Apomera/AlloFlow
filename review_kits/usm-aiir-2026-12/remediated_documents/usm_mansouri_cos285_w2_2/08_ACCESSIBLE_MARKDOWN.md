# COS 160: Structured Problem Solving (Java) - Lecture 2: Algorithms, Basic Java Applications, and Example Programs

## 1. Lecture Overview & Key Mathematical / Symbolic Expressions

| Topic Area | Summary |
| --- | --- |
| Core Concept | Algorithms as finite step-by-step problem-solving procedures |
| Java Syntax | Comments, blocks, System.out.println, and escape sequences |
| Build Workflow | Compiling HelloWorld.java into HelloWorld.class |

### Key Expressions (Rendered with Local Temml + SRE ClearSpeak MathML)

- **Algorithm step count:** T of n is greater than or equal to 1

## 2. Complete Slide-by-Slide Content (Slides 1 to 29)

### Slide 1: Algorithms &

Algorithms &

Example Programs !

### Slide 2: Quiz

Quiz

### Slide 3: Quiz

Quiz

### Slide 4: Quiz

Quiz

### Slide 5: Quiz

Quiz

### Slide 6: Grading

Grading

- The next quizzes will be taken in the class
- Class Activities should be submitted (within a

given time) through Slack with team members

names (only team leader submits)

- Zybooks pre-class reading, and activities

account for 25% of your grade

### Slide 7: The Basic Java Application

The Basic Java Application

- Program: A sequence of instructions that a computer

execute for some task

- Programming Languages: Programs are written in a

programming language that has a set of rules (syntax)

- The basic process:

1. getting the program text into the computer,

2. compiling the program, and

3. running the compiled program.

### Slide 8: First Example

First Example

Multi-line

comment

statement

Single-line

comment

### Slide 9: First Example

First Example

Block 1

Block 2

Block 1 is the definition of the program

Block 2 is a part of the definition which is called the main() method

curly brackets

### Slide 10: First Example

First Example

Print the string and going to next line

Name of

program

### Slide 11: First Example

First Example

Special Characters Display

\' Single quotation mark

\" Double quotation mark

\\ Backslash

\t Tab

\n Newline

### Slide 12: What happens?

What happens?

HelloWorld.java HelloWorld.class

interpretercompiler

### Slide 13: Second Example

Second Example

Import

from Library

scrn will be

used to read

inputs

### Slide 14: Second Example

Second Example

declaring

two variables

with type int

whatever the input number is save it in

variable named ‘number’

### Slide 15: Arithmetic Operations in Java

Arithmetic Operations in Java

### Slide 16: Example:

Example:

What is the output of this program?

### Slide 17: FlowCharts

FlowCharts

### Slide 18: Class Activity (1)

Class Activity (1)

Draw a flowchart and then code

Program:

- takes in a number 0/1

(user will insert one of these number)

- If number is 0, print 1
- If number is 1, print 0

### Slide 19: Start

Start

End

Read number

number = 1 - number

Solution

Print number

### Slide 20: Class Activity (2)

Class Activity (2)

Draw a flowchart and then code

Program:

- takes in a number
- If number is even print 1
- Else print 0

### Slide 21: Start

Start

End

Read number

remainder = number%2

Solution

Print 1-remainder

### Slide 22: Class Activity (3)

Class Activity (3)

Draw a flowchart

Program:

- Takes in a number n
- Print summation of numbers from [1,n]

### Slide 23: Start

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

Print

summation

Flowchart

### Slide 24: Class Activity (4)

Class Activity (4)

Draw a flowchart

Program:

- Takes in a number If the number is prime print

“Prime”

- Else print “Not Prime”
- Note: Prime number is a natural number that is

not a product of two smaller natural number

### Slide 25: Start

Start

End

Read number counter =2

Solution

Print Primecounter<number

number%counter=0

Print Not Prime

counter++

YES

YES

NO

NO

### Slide 26: Class Activity (5)

Class Activity (5)

- We need a program that takes in number n

and prints the summation of even numbers

from [0, n] (0 and n included)

- Draw the flowchart

### Slide 27: Start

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

### Slide 28: Class Activity (6)

Class Activity (6)

- We need a program that takes in two numbers

a and b and prints a^b (b>1)

- Draw the flowchart

### Slide 29: Start

Start

End

NO

Read a

Read b result=a counter=1

counter<b

counter mod 2 = 0

counter = counter + 1

YES

summation = summation * a

Print

summation

Flowchart
