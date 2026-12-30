# COS 285: Data Structures - Lecture 1 Introduction (Fall 2023)

University of Southern Maine · Department of Computer Science · AlloFlow Accessible Rebuild (Unsigned Draft for Practitioner Review)

# COS 285: Data Structures – Lecture 1: Introduction (Fall 2023)

**Instructor:** Dr. Behrooz Mansouri

**Email:** [behrooz.mansouri@maine.edu](mailto:behrooz.mansouri@maine.edu)

**Instructor Website:** [cs.usm.maine.edu/~behrooz.mansouri/](https://cs.usm.maine.edu/~behrooz.mansouri/)

**Course Website:** [cs.usm.maine.edu/~behrooz.mansouri/courses/DS2023.html](https://cs.usm.maine.edu/~behrooz.mansouri/courses/DS2023.html)

**Office & Student Hours:** Room 224 Science Building · Tue 10:00-11:00, Wed 16:15-17:15

**Additional Appointments:** [calendly.com/behrooz-mansouri](https://calendly.com/behrooz-mansouri)

## 1. Introduction to Data Structures & the DIKW Hierarchy (Slides 2 to 5)

### Data Structure in Life (Slide 2)

> **[Accessible Figure Description]:** Slide 2 visual summary: Everyday analogies for data structures such as organized shelves, queues, and hierarchies
> **Slide 2 Visual Summary:** Introductory title slide illustrating everyday real-world examples of how items are organized for fast access and management (data structures in daily life).
> **Figure 1 (Slide 2).** Real-world motivation for organizing data efficiently.

### What is a Data Structure? (Slide 3)

1. A data structure is a means of grouping a number of variables of different data types together into a single unit.
2. A data structure is any data representation and its associated operations.
3. A data structure is a storage that is used to store and organize data. It is a way of arranging data on a computer so that it can be accessed and updated efficiently.

**Class Question:** What is the simplest data structure you know?

### What is Data? The DIKW Pyramid (Slides 4 to 5)

> **[Accessible Figure Description]:** Slide 4 diagram summary: The DIKW Pyramid ascending from Data at the base to Information, Knowledge, and Wisdom at the apex
> **Diagram Summary (DIKW Pyramid):** A four-tier hierarchy rising from raw Data at the base, through Information and Knowledge, to Wisdom at the top. Each tier adds context, organization, and actionable insight.
> **Figure 2 (Slide 4).** The Data, Information, Knowledge, Wisdom (DIKW) Pyramid.

- **Data:** Raw representation, symbols, or signs. *Course Example:* 100%, 85%, 70%, ...
- **Information:** Processed data that is useful to answer questions (meaning of data in context; linked data). *Course Example:* Course grade: 100%, 85%, 70%, ...
- **Knowledge:** Organized information that can be acted upon. *Course Example:* If you have a grade above $93\%$, you will get an A.
- **Wisdom:** Applied knowledge. *Course Example:* Spend enough time on the course to get an A.

## 2. Data Types, Abstract Data Types, and Java OOP Foundations (Slides 6 to 17)

### Data Type (DT) (Slide 6)

A **type** is a collection of values:

- For example, the Boolean type consists of the values `true` and `false`.
- The integers also form a type. An integer is a *simple type* because its values contain no subparts.
- A bank account record will typically contain several pieces of data such as name, address, account number, and account balance. Such a record is an example of an *aggregate type* or *composite type*.

A **data type** is a type together with a collection of operations to manipulate the type. For example, an integer variable is a member of the Integer data type, and addition is an example of an operation on the Integer data type.

### Abstract Data Type (ADT) (Slide 7)

- One way to make code reusable is to encapsulate the data elements together with the methods that operate on that data.
- The encapsulated data together with its methods is called an **abstract data type (ADT)**.
- The data values stored in the ADT are hidden inside the circular wall.
- A **data structure** is the implementation for an ADT.

> **[Accessible Figure Description]:** Slide 7 diagram summary: Abstract Data Type encapsulation wall showing hidden internal data values accessed only through public methods
> **Diagram Summary (ADT Encapsulation):** Conceptual diagram depicting private data values enclosed inside a circular encapsulation barrier, with public methods forming the only permitted interface between external application code and the hidden internal state.
> **Figure 3 (Slide 7).** Encapsulation of data and methods inside an Abstract Data Type (ADT).

### Interfaces (Slide 8)

- A Java `interface` is a way to specify or describe an ADT to an application programmer.
- A `class` provides one way to implement an ADT.
- An interface is like a contract that tells the application programmer precisely what methods are available and describes the operations they perform.
- To make use of these methods, someone else must have written a class that implements the interface by providing the code for these methods.
- The interface tells the coder precisely what methods must be written, but it does not provide a detailed algorithm or prescription for how to write them.

### Class Activity: Design the ATM Interface (Slides 9 to 10)

An automated teller machine (ATM) enables a user to perform certain banking operations from a remote location. It must support the following operations:

1. Verify a user's Personal Identification Number (PIN).
2. Allow the user to choose a particular account.
3. Withdraw a specified amount of money.
4. Display the result of an operation.
5. Display an account balance.

**Note (Slide 10):** Because only the method headings are shown in the interface specification, they are considered *abstract methods*.

### Declaring a Variable of an Interface Type (Slides 11 to 12)

- **Can we instantiate an interface?** No.
- **Can we declare a variable that has an interface type?** Yes. This is permitted if the variable references an object of a class type that implements the interface.

```
ATM ATM1 = new ATMbankAmerica(); // valid statement
ATM ATM2 = new ATMforAllBanks(); // valid statement
```

After these statements are executed, variable `ATM1` references an `ATMbankAmerica` object, and variable `ATM2` references an `ATMforAllBanks` object, while both `ATM1` and `ATM2` have declared type `ATM`.

### Superclass vs. Subclass (Slide 13)

A **subclass** is a class derived from a **superclass**:

- It inherits the properties of the superclass and also contains attributes of its own.
- To inherit from a class in Java, use the `extends` keyword.
- Data fields inherited from a superclass such as `Computer` with `private` visibility can be accessed only within class `Computer`.
- Because it is common for a subclass method to reference data fields declared in its superclass, Java provides a less restrictive visibility called `protected`.
- A data field or method with `protected` visibility can be accessed in the class defining it, in any subclass of that class, or in any class in the same package.

### Is-a vs. Has-a Relationships (Slide 14)

- **Is-a relationship:** Means that one class is a subclass of the other class. Achieved by extending a class (inheritance).
- **Has-a relationship:** Means that one class has the second class as an attribute. Achieved by declaring a data field in the class (composition).

### Polymorphism (Slide 15)

- **Polymorphism** means "many forms" or "many shapes." It enables the JVM to determine at runtime which class in a hierarchy is referenced by a superclass variable or parameter.
- **Method overloading:** Creating a different method with the same name in the same class, with a different parameter list. Implements *compile-time polymorphism* and occurs between methods in the same class.
- **Method overriding:** Redefining a method in a subclass that already exists in the superclass. Implements *runtime polymorphism* and occurs between superclass and subclass.

### Abstract Classes (Slides 16 to 17)

An **abstract class** differs from an actual class (sometimes called a concrete class) in two respects:

- An abstract class cannot be instantiated.
- An abstract class may declare abstract methods.

Just as in an interface, an abstract method is declared through a method heading in the abstract class definition.

## 3. Course Overview, Data Structures Catalog, and Schedule (Slides 18 to 23)

### Course Information (Slides 19 to 20)

**Course Description:** Basic abstract data types and their representations, fundamental algorithms, and algorithm analysis. Consideration is given to applications. Specific topics include linked structures, trees, searching and sorting, priority queues, graphs, and hashing. Course requirements include substantial programming.

**Course Outcomes:** In this course, students will learn and demonstrate:

- An understanding of the operation and implementation of many important data structures and algorithms;
- Use of mathematics to analyze and compare the performance of these data structures and algorithms; and
- An understanding of the efficiency tradeoffs of these data structures and their most appropriate applications.

**Prerequisites:**

- MAT 145 Discrete Mathematics I or MAT 152 Calculus A
- COS 161 Algorithms in Programming (second course in Java programming)

**Textbook:** *Data Structures: Abstraction and Design Using Java*, Fourth Edition, by Elliot B. Koffman and Paul A. T. Wolfgang.

### Logical Data Collections vs. Physical Data Structures (Slides 21 to 22)

****Table 1 (Slide 22).** Logical Data Collections and Physical Data Structures Covered in COS 285.**

| Category | Structures & Implementations |
| --- | --- |
| Logical Data Collections (ADTs) | List, Stack, Queue, Double Ended Queue, Set, Map (Dictionary), Priority Queue, Graph |
| Physical Data Structures (Linear & Linked) | Array, Resizable Array, Deque, Ring Buffer, Linked List, Skip List |
| Physical Data Structures (Trees & Heaps) | Binary Tree, AVL Tree, Red-Black Tree, AA Tree, Splay Tree, 2-3-4 Tree, B-Tree, Binary Heap, Binomial Heap, Fibonacci Heap, Leftist Tree |
| Physical Data Structures (Hashing & Graphs) | Hash Table, Graph Adjacency Matrix, Graph Adjacency List |

### Course Syllabus Schedule (Slide 23)

****Table 2 (Slide 23).** COS 285 Fall 2023 First-Half Schedule (August 28 through October 18).**

| Date | Topic | Readings | Quiz | Assignment Released | Due |
| --- | --- | --- | --- | --- | --- |
| 08/28 | Introduction | Review Chapter 1 | None | None | None |
| 08/30 | Efficiency | Section 2.1 | Quiz 1 | Assignment 1 | None |
| 09/04 | Labor Day (No Class) | None | None | None | None |
| 09/06 | Simple Sorts, Comparable, Comparator (Lab 0) | Sec 8.1 to 8.4 | None | None | None |
| 09/11 | Array Lists | Sec 2.2 to 2.4 | None | Assignment 2 | Assignment 1 |
| 09/13 | Linked Lists (Lab 1) | Sec 2.5 to 2.6 | None | None | None |
| 09/18 | Iterators | Sec 2.7 to 2.10 | None | Assignment 3 | Assignment 2 |
| 09/20 | Stacks (Lab 2) | Sec 4.1 to 4.4 | None | None | None |
| 09/25 | Queues | Sec 4.5 to 4.8 | None | Assignment 4 | Assignment 3 |
| 09/27 | Binary Trees Terminology & Properties (Lab 3) | Sec 6.1 | Quiz 2 | None | None |
| 10/02 | Binary Tree Traversals, Recursion | Sec 6.2 to 6.3 | None | None | Assignment 4 |
| 10/05 | Binary Search Trees (Lab 4) | Sec 6.4 to 6.5 | None | Assignment 5 | None |
| 10/09 | Fall Break (No Class) | None | None | None | None |
| 10/11 | Tree Iterators (Lab 5) | None | None | None | None |
| 10/16 | Review | None | None | None | Assignment 5 |
| 10/18 | Midterm | None | None | None | None |

## 4. Evaluation, Lab Grading, and Class Policies (Slides 24 to 27)

### Course Evaluation (Slide 24)

- Assignments may be done in teams of two students. Students are not allowed to change teammates.
- Class activities are done in groups of 3 with one submission per group.
- Class activities are done only in class; missing class means a missing grade for that class activity.
- This is a 4-credit course; 12 hours of studying per week is expected.

****Table 3 (Slide 24).** COS 285 Course Grade Weights.**

| Component | Weight |
| --- | --- |
| Class Activities | 5% |
| Quizzes | 5% |
| Assignments | 20% |
| Labs | 20% |
| Midterm | 20% |
| Final | 30% |
| Total | **100%** |

### Lab Grading (Slide 25)

- The main goal of the course lab is to practice teamwork.
- Students are individually graded based on their contribution to the project; each member is responsible only for their assigned task.
- All labs are designed to be finished in lab time; however, for a few labs, students can submit their code by the end of the day.
- Missing a lab results in a missing grade; students are not allowed to switch lab sections.
- Use of any online resources is prohibited in the labs; using them will result in a plagiarism penalty.

### Class Policies (Slides 26 to 27)

- More than 3 absences will lead to elimination from the class (grade of "L").
- Late submission policy (within 48 hours): 20% deduction.
- All labs are completed in person and in groups; missing a lab results in a 0 for that lab.
- No late arrivals (especially for labs); a late arrival counts as an absence.
- No phones and no laptops at any time during lecture.
- Plagiarism results in a grade of F and will be handled according to University of Southern Maine policies.

**Policy Note (Slide 27):** Class policies are not negotiable.

## 5. Contacting the Instructor, Classmates, and CS Computer Lab (Slides 28 to 30)

### Contacting the Instructor (Slide 28)

- **Instructor:** Behrooz Mansouri ([behrooz.mansouri@maine.edu](mailto:behrooz.mansouri@maine.edu))
- **Faculty Website:** [https://cs.usm.maine.edu/~behrooz.mansouri/](https://cs.usm.maine.edu/~behrooz.mansouri/)
- **Course Website:** [https://cs.usm.maine.edu/~behrooz.mansouri/courses/DS2023.html](https://cs.usm.maine.edu/~behrooz.mansouri/courses/DS2023.html)
- **Student Meeting Hours:** Tuesday 10:00 to 11:00 and Wednesday 16:15 to 17:15, Room 224 Science Building
- **Meeting at Other Times:** [https://calendly.com/behrooz-mansouri](https://calendly.com/behrooz-mansouri)
- **Email Subject Format:** `DS-MainMessage` (for example, `DS-Question About Assignment 1`)
- **Email Response Guidelines:** Emails are answered primarily during student hours. Emails sent after 4:00 PM are answered by the next day at the earliest; emails sent after Friday noon are answered by Monday at the earliest. Keep emails to two paragraphs or fewer.

### Contacting Classmates (Slide 29)

A course Slack channel is provided for student communication (invite link listed in original slide 29).

### Computer Science Computer Lab (Slide 30)

Quick Guide to the Computer Science Computer Lab in 103 Science Building:

- Linux, Windows, and Mac computers available.
- Shared networked file storage.
- Accounts are maintained as long as you remain a student.
- Your login ID (username) and password match your normal USM Gmail login and password (use the portion before `@maine.edu`).

## 6. Discussion Question & Next Lecture Preview (Slides 31 to 33)

### Discussion Question: Building an Online Ordered Collection (Slide 31)

Starting with an initially empty collection, add $N$ items while maintaining the collection in sorted order as each item is added.

- Which data structure would be faster for this problem: an array list or a linked list?
- How much faster?
- Why?

### Next Lecture: Efficiency of Data Structures and Algorithms (Slides 32 to 33)

- **Topic:** How can we measure efficiency of algorithms? Big-O Notation (for example, $O(n)$ and $O(n^2)$).
- **Quiz:** Chapter 1 (first 10 minutes of next class).
- **To Do:** Reading Chapter 1 (3 hours); search and learn about GitHub (3 hours).
