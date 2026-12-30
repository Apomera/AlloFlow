# COS 160: Structured Problem Solving (Java) - Lecture 4: Integer Overflow, Booleans, Logic Gates, Relational Operators, and Characters

## 1. Lecture Overview & Key Mathematical / Symbolic Expressions

| Topic Area | Summary |
| --- | --- |
| Integer Overflow | Wrap-around behavior when values exceed 32-bit signed int limits |
| Boolean & Logic | boolean true/false, AND, OR, NOT logic gates, and relational comparisons |
| Character Type | 16-bit Unicode char literals in single quotes and ASCII/Unicode codes |

### Key Expressions (Rendered with Local Temml + SRE ClearSpeak MathML)

- **32-bit signed integer range:** negative 2 to the 31st power is less than or equal to x is less than or equal to 2 to the 31st power minus 1
- **Boolean inequality comparison:** a is less than b or a is greater than or equal to b
- **Logical negation:** not sign p

## 2. Complete Slide-by-Slide Content (Slides 1 to 39)

### Slide 1: Solution

Solution

rangeStart and rangeEnd both the same number!

Fixing this later!

Rename these two

variables:

rangeStartTemp,

rangeEndTemp

### Slide 2: Issue

Issue

rangeStart and rangeEnd both the same number!

Fixing this later!

Dividing a nonzero floating-point number by zero is undefined in regular arithmetic

Many programming languages produce an error when performing floating-point

division by 0, but Java does not

Java handles this operation by producing infinity or -infinity, depending on the signs of

the operands

If the dividend and divisor in floating-point division are both 0, the division results in a

"not a number". Not a number (NaN)

For integer division, the second operand of / or % must never be 0, because division by

0 is mathematically undefined: runtime error

### Slide 3: Integer Overflow

Integer Overflow

An integer variable cannot store a number larger than the maximum supported by the

variable's data type

An overflow occurs when the value being assigned to a variable is greater than the

maximum value the variable can store (or lower than the minimum value)

Data Type Size Description

```
int 4 bytes Stores whole numbers from -2,147,483,648 to 2,147,483,647
```

long 8 bytes Stores whole numbers from -9,223,372,036,854,775,808 to

9,223,372,036,854,775,807

### Slide 4: Boolean in Java

Boolean in Java

### Slide 5: Boolean and Character

Boolean and Character

Data Type Size Description

byte 1 byte Stores whole numbers from -128 to 127

short 2 bytes Stores whole numbers from -32,768 to 32,767

```
int 4 bytes Stores whole numbers from -2,147,483,648 to 2,147,483,647
```

long 8 bytes Stores whole numbers from -9,223,372,036,854,775,808 to

9,223,372,036,854,775,807

float 4 bytes Stores fractional numbers. Sufficient for storing 6 to 7 decimal

digits

```
double 8 bytes Stores fractional numbers. Sufficient for storing 15 decimal digits
boolean 1 bit true/false
char 2 bytes Any character
```

### Slide 6: Example

Example

### Slide 7: Example

Example

Simple Boolean Operators

### Slide 8: Logic Gates

Logic Gates

### Slide 9: Relational Operators

Relational Operators

Operator Description

= = equal to

! = not equal to

> greater than

> = greater than or equal to

< less than

< = less than or equal to

### Slide 10: Java Char

Java Char

- The data type char comes under the

characters group that represents symbols i.e.

alphabets and numbers in a character set.

- The Size of a Java char is 16-bit and the range

is between 0 to 65,536. Also, the standard

ASCII characters range from 0 to 127.

[Java documentation website](https://www.ssec.wisc.edu/~tomw/java/unicode.html)

### Slide 11: Java Char

Java Char

- Using single quote
- char c = ‘A’
- char newline = ‘\n’
- Character are stored as numbers in an standatd encoding

known as Unicode

- For backward compatibility, the first 128 Unicode characters

point to ASCII characters

### Slide 12: Declaring a char

Declaring a char

single quote

### Slide 13: Declaring a char

Declaring a char

### Slide 14: Declaring a char

Declaring a char

### Slide 15: Declaring a char

Declaring a char

### Slide 16: Character Class

Character Class

Method Description

isLetter() Determines whether the specified char value is a letter

isDigit() Determines whether the specified char value is a digit

isWhitespace() Determines whether the specified char value is white space

isUpperCase() Determines whether the specified char value is uppercase

isLowerCase() Determines whether the specified char value is lowercase

### Slide 17: Java String Class

Java String Class

- What is class?
- Think of it as a datatype
- Has set of attribute (Variable)
- Has methods (behavior)
- Let introduce a simple class Square!
- Attribute:
- Double width;
- Methods (behavior)
- Draw()
- Area()
- Circumference()
- Defining objects of class Square:
- Square mySquare;
- Square blueSuare;

### Slide 18: Java String Class

Java String Class

- Strings, which are widely used in Java

programming, are a sequence of characters

- In Java programming language, strings are treated as

objects

- String greeting = "Hello world!";

greeting is called an object

of String, not a variable!

### Slide 19: String Methods

```
String Methods
```

- Define a String object and name it stringObject
- Type stringObject and press dot button
- You see a list of methods with their descriptions
- Let’s try some of them!

### Slide 20: String Methods

```
String Methods
```

- Define String objects as above
- Now type string5.
- You can see a list of methods;
- type is
- Your editor suggests two methods:
- isBlank()
- isEmpty()
- Click on these methods and read their descriptions
- Try to find out what they do

### Slide 21: String Methods

```
String Methods
• string5.isBlank();
```

- Returns true if the string is empty or contains only

white space codepoints, otherwise false.

- System.out.println(string5.isBlank());
- This line is equal to System.out.println(true);
- You can also save the result in a boolean variable
- boolean isString5Blank = string5.isBlank();

### Slide 22: String Methods

```
String Methods
```

What are the outputs?

### Slide 23: String Methods

```
String Methods
```

false

portland maine

COS 160

PORTLAND

MAINE

### Slide 24: String Methods

```
String Methods
```

IMPLEMENTED

JAVA CODE

Input 1

The string itself

Other Input(s)

Result

A value of a type

It can also be nothing

Hold the ctrl button and click

on the method named isEmpty

To see the code

### Slide 25: String Methods

```
String Methods
```

isEmpty

Input 1

The string itself

true/false

### Slide 26: Concatenation

Concatenation

Concatenates the specified string to the end of this string

Input always a string

### Slide 27: Concatenation

Concatenation

Concatenates the specified string to the end of this string

Other approaches

### Slide 28: Concatenation

Concatenation

Concatenates the specified string to the end of this string

Other approaches

Does this look

familiar?

### Slide 29: Concatenation

Concatenation

Concatenates the specified string to the end of this string

Implicit casting of other types to String

Other approaches

### Slide 30: Concatenation

Concatenation

Writing a string in multiple lines

For Readability

### Slide 31: Replace

Replace

returns a string replacing all the old char or String to new char or String

### Slide 32: Class Activity (1)

Class Activity (1)

Write a programthatreadsa stringand remove

all the vowels from it (print the result)

### Slide 33: Class Activity

Class Activity

There is no empty character in Java

### Slide 34: String as list/array/sequence of Chars

```
String as list/array/sequence of Chars
String myString = “portland”;
```

p o r t l a n d

Each character has an index (int) that we can use to refer to it

The index starts from 0 not 1!

p o r t l a n d

0 1 2 3 4 5 6 7

```
char one    = myString.charAt(0);   // ‘p’
char seven = myString.charAt(7);   // ‘d’
```

### Slide 35: Reading char and String as Input

Reading char and String as Input

Token-based input.

Read a sequence of character

separated by whitespace

(tabs, spaces, newlines)

### Slide 36: Reading char and String as Input

Reading char and String as Input

### Slide 37: Reading char and String as Input

Reading char and String as Input

Line-based input

- Scanner reads input till seeing a new line only

### Slide 38: Class Activity (2)

Class Activity (2)

Write a programthatreadsa stringand an

integer index, and then it prints the character

at that index

### Slide 39: Class Activity (2)

Class Activity (2)

Write a programthatreadsa stringand an

integer index, and then it prints the character

at that index

Check what will happen if index is bigger than

length
