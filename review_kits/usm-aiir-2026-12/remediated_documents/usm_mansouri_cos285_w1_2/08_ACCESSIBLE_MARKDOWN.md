# Database Systems: Session 1 - Introduction

**Deck Overview:** Introductory lecture covering database applications, limitations of file-processing systems, data abstraction levels (physical, logical, view), relational model, SQL, and database architecture. All 35 slides are linearized below with semantic headings and lists for screen-reader navigation.

## Slide 1: Database Systems

Session 1: Introduction Instructor: Behrooz Mansouri Fall 2023, University of Southern Maine

## Slide 2: In this Session

- What is database and database management system
- Applications of database management systems
- Terminologies in database systems
- History of database systems

## Slide 3: Welcome to Database System Course!

What is a database?

## Slide 4: Welcome to Database System Course!

What is a database? A database is a collection of structured data A database captures an abstract representation of the domain of an application

- Typically organized as “records” (traditionally, large numbers, on disk)
- And relationships between records This course is about database management systems (DBMS)
- Systems for creating, manipulating, accessing a database A DBMS is a (usually complex) piece of software that sits in front of a collection of data, and mediates applications accesses to the data, guaranteeing many properties about the data and the accesses

## Slide 5: Applications of Database

Enterprise Data

- Sales: customers, products, purchases
- Accounting: payments, receipts, assets
- Human Resources: data about employees, salaries, payroll taxes Manufacturing: management of production, inventory, orders, supply chain Banking and finance
- Customer data, accounts, loans, and banking transactions
- Credit card transactions
- Finance: sales and purchases of financial instruments (e.g., stocks and bonds; storing real-time market data Universities: students, registration, grades, classrooms

## Slide 6: Applications of Database

Airlines: reservations, schedules Telecommunication: records of calls, texts, and data usage, generating monthly bills, maintaining balances on prepaid calling cards Web-based services

- Social-media
- Online advertisements Document databases: for maintaining collections of new articles, patents, published research papers Navigation systems: for maintaining the locations of various places of interest along with the exact routes of roads, train systems, buses

## Slide 7: Why do we need a Database System?

In the early days, database applications were built directly on top of file-processing systems, which leads to:

- Data redundancy and inconsistency: data is stored in multiple file formats, resulting in duplication of data in different files
- Difficulty in accessing data
- Need to write a new program to carry out each new task
- Integrity problems
- Integrity/consistency constraints (e.g., account balance > 0) become “buried” in program code rather than being stated explicitly
- Hard to add new constraints or change existing ones

## Slide 8: Why do we need a Database System?

- Atomicity of updates
- Failures may leave database in an inconsistent state, with partial updates carried out
- Example: Transfer of funds from one account to another should either complete or not happen at all
- Concurrent access by multiple users
- Concurrent access needed for performance
- Uncontrolled concurrent accesses can lead to inconsistencies
- Example: Two people reading a balance (say 100) and updating it by withdrawing money (say 50 each) at the same time
- Security problems
- Hard to provide user access to some, but not all, data

## Slide 9: What do we mean by Data?

- Data Raw representation, symbols/signs
- Information Processed data that is useful to answer questions (meaning of data in context) - Linked data
- Knowledge Organized information that can be acted upon
- Wisdom Applied knowledge DIKW Pyramid

## Slide 10: What do we mean by Data?

- Data
- 100%, 85%, 70% ...
- Information
- Course grade: 100%, 85%, 70%, ...
- Knowledge
- If you have a grade above 93%, you will get A
- Wisdom
- Spend enough time on the course to get A!

DIKW Pyramid

## Slide 11: Database Management Systems: Terminologies

Schemas and Instances: similar to types and variables in programming languages

- Schema: The description of a database, which is specified during database design and is not expected to change frequently
- Logical Schema - the overall logical structure of the database
- Physical schema - the overall physical structure of the database
- Instance: the actual content of the database at a particular point in time
- Similar to the value of a variable

## Slide 12: Database Management Systems: Terminologies

The Three-Schema Architecture: Separating the user applications from the physical database 1. The internal/physical level has an internal schema, which describes the physical storage structure of the database 2. The conceptual/logical level has a conceptual schema, which describes the structure of the whole database for a community of users 3. The external/view level includes a number of external schemas or user views

## Slide 13: Database Management Systems: Terminologies

Data Dependence: the capacity to change the schema at one level of a database system without having to change the schema at the next higher level

- Logical data independence is the capacity to change the conceptual schema without having to change external schemas or application programs
- Physical data independence is the capacity to change the internal schema without having to change the conceptual schema

## Slide 14: Database Management Systems: Terminologies

Data Definition Language (DDL): Specification notation for defining the database schema e.g., (The SQL Data-Definition Language) create table instructor (ID char(5), name varchar(20), dept_name varchar(20), salary numeric(8,2)) The DBMS will have a DDL compiler whose function is to process DDL statements in order to identify descriptions of the schema constructs and to store the schema description in the DBMS catalog (data dictionary) The output of the DDL is placed in the data dictionary, which contains metadata

## Slide 15: Database Management Systems: Terminologies

Data Manipulation Language (DML): Language for accessing and updating the data organized by the appropriate data model - AKA query language There are basically two types of data-manipulation language

- Procedural DML: require a user to specify what data are needed and how to get those data
- Users to specify a series of actions to be taken on a database. These actions are often executed in a specific order, or “procedure”
- Declarative DML: require a user to specify what data are needed without specifying how to get those data
- Declarative DMLs are also referred to as non-procedural DMLs
- Standard Query Language (SQL) is nonprocedural. A query takes as input several tables (possibly only one) and always returns a single table

## Slide 16: Database Engine

A database system is partitioned into modules that deal with each of the responsibilities of the overall system The functional components of a database system can be divided into

- The storage manager
- The query processor component
- The transaction management component

## Slide 17: (1) Storage Manager

A program module that provides the interface between the low-level data stored in the database and the application programs and queries submitted to the system The storage manager is responsible for the following tasks:

- Interaction with the OS file manager
- Efficient storing, retrieving and updating of data The storage manager components include:
- Authorization and integrity manager
- Transaction manager
- File manager
- Buffer manager

## Slide 18: (1) Storage Manager

The storage manager implements several data structures as part of the physical system implementation:

- Data files: store the database itself
- Data dictionary: stores metadata about the structure of the database, in particular the schema of the database
- Indices: can provide fast access to data items
- A database index provides pointers to those data items that hold a particular value

## Slide 19: (2) Query Processor

The query processor components include:

- DDL interpreter: interprets DDL statements and records the definitions in the data dictionary
- DML compiler: translates DML statements in a query language into an evaluation plan consisting of low-level instructions that the query evaluation engine understands The DML compiler performs query optimization; that is, it picks the lowest • cost evaluation plan from among the various alternatives
- Query evaluation engine: executes low-level instructions generated by the DML compiler

## Slide 20: (3) Transaction Management

A transaction is a collection of operations that performs a single logical function in a database application Transaction-management component ensures that the database remains in a consistent (correct) state despite system failures (e.g., power failures and operating system crashes) and transaction failures Concurrency-control manager controls the interaction among the concurrent transactions, to ensure the consistency of the database

## Slide 21: Database Applications

Database applications are usually partitioned into two or three parts

- Two-tier architecture: the application resides at the client machine, where it invokes database system functionality at the server machine
- Three-tier architecture: the client machine acts as a front end and does not contain any direct database calls
- The client end communicates with an application server, usually through a forms interface
- The application server in turn communicates with a database system to access data

## Slide 22: Database Users

There are three different types of database-system users:

- Naïve users: unsophisticated users who interact with the system by invoking one of the application programs that have been written previously
- Application programmers: are computer professionals who write application programs
- Sophisticated users: interact with the system without writing programs using a database query language • using tools such as data analysis software •

## Slide 23: Database Administrator

A person who has central control over the system is called a database administrator (DBA), whose functions are:

- Schema definition
- Storage structure and access-method definition
- Schema and physical-organization modification
- Granting of authorization for data access
- Routine maintenance Periodically backing up the database • Ensuring that enough free disk space is available for normal operations, and • upgrading disk space as required Monitoring jobs running on the database and ensuring that performance is • not degraded by very expensive tasks submitted by some users

## Slide 24: Early Database Management Systems

1950s and early 1960s:

- Data processing using magnetic tapes for storage
- Punched cards for input Late 1960s and 1970s:
- Hard disks allowed direct access to data
- Network and hierarchical data models in widespread use
- Edgar Frank "Ted" Codd defines the relational data model
- Would win the ACM Turing Award for this work
- Life and Work of Ted Codd

## Slide 25: Early Database Management Systems

1980s:

- Research relational prototypes evolve into commercial systems
- SQL becomes industrial standard
- Parallel and distributed database systems 1990s:
- Large decision support and data-mining applications
- Large multi-terabyte data warehouses
- Emergence of Web commerce 2000s
- Big data storage systems
- Google BigTable, Yahoo PNuts, Amazon
- NoSQL systems
- Big data analysis: beyond SQL (Map reduce)

## Slide 26: Database Management Systems Today

2010s:

- Map Reduce systems
- Massively parallel database systems
- Multi-core main-memory databases Now:
- Cloud DBMS
- Elasticsearch A NoSQL, document-oriented database management system having a • full-text search engine at its heart

## Slide 27: About the Course

Visual slide content (Slide 27: About the Course).

## Slide 28: Course Description

This course broadly introduces database systems, including:

- the relational data model, query languages
- database design
- index and file structures
- query processing and optimization
- concurrency and recovery
- transaction management Students acquire hands-on experience in working with database systems and in building web-accessible database applications This is a 3-credit course; you are expected to spend 9 hours per week on this course

## Slide 29: Course Learning Outcomes

- Describe the reasons and purpose of using a database
- Apply queries in relational algebra to retrieve data
- Explain the conceptual foundation of the relational model for databases
- Apply queries in SQL to create, read, update and delete data in a database
- Apply the concepts of entity integrity constraint and referential integrity constraint
- Describe the normal forms (1NF, 2NF, 3NF, BCNF, and 4NF) of a relation

## Slide 30: Course Organization

The course has midterm and final exam; There is one project broken into three sections There are 5 assignments - Students can worked in fixed teams (up to 3) All the assignments and projects should be coded in Python Final 15% Projects 10-10-15% (35%) Assignments Each 6% (30%) Midterm 15% Class Activity 5% Student hours: Office: Room 224 Science Bldg. W 10:00 - 11:00 and Tu 11:00 - 12:00 Meeting other times: [Schedule Office Hours (Calendly)](https://calendly.com/behrooz-mansouri) Email me with Subject: DB-MainMessage e.g., DB-Question About Assignment 1 Emailing the instructor:

- Emails are responded mostly to during the students hours
- Emails after 4 PM are replied to the earliest by the next day
- Emails after Friday noon are replied to earliest by Monday
- Emails should not be longer than two paragraphs - keep it short and to the point

## Slide 31: Date Topic Readings Assignment Due

08/28 Introduction Chapter 1 08/30 Physical Storage Systems Chapter 12 Assignment 1 09/04 Labor Day 09/06 Conceptual Modeling (1) Chapter 6 09/11 Conceptual Modeling (2) Chapter 6 Project - Part I 09/13 Conceptual Modeling (3) - Class Activity Assignment 2 Assignment 1 09/18 Relational Model Chapter 2 Project Topics 09/20 Introduction to SQL (1) Chapter 3 09/25 Introduction to SQL (2) Chapter 3 Assignment 2 09/27 SQLite - Class Activity Assignment 3 10/02 Intermediate SQL (1) Chapter 4 10/05 Intermediate SQL (2) Chapter 4 Project - Part II 10/09 Fall Break 10/11 Advanced SQL - Class Activity Chapter 5 Assignment 3 10/16 Project Part I - Presentations Project - Part I 10/18 Midterm

## Slide 32: Course Textbooks

Main Textbooks

- Database System Concepts
- Seventh edition
- Abraham Silberschatz, Henry Korth, S. Sudarshan
- Fundamentals of Database Systems
- Seventh edition
- Ramez Elmasri, Shamkant N. Navathe Additional Textbooks
- DATABASE SYSTEMS The Complete Book
- Second edition
- Hector Garcia-Molina, Jeffrey D. Ullman, Jennifer Widom
- Database Management Systems
- Third edition
- Ramakrishnan, Gehrke Other related research papers will be announced and available through course.maine.edu

## Slide 33: Class Policies

- More than 3 absences will lead to elimination from the class - “L” as the grade
- Late submission policy (48 hours): 20% off
- Assignment and project grade can be disputed within one week after the graded work is handed back
- No late arrivals; late arrival = absence
- No phone, no laptops at no time; Being on phone or laptop = absence
- Plagiarism will result in F and will be dealt with according to the University of Southern Maine policies
- Announcement will be made through Brightspace
- Slack channel available only for students’ communication:
- [Zt 221ssj4z5 LdoWgJIkvpwGl8eU~EX (join.slack.com)](https://join.slack.com/t/slack-tae9592/shared_invite/zt-221ssj4z5-ldoWgJIkvpwGl8eU~EXSMQ)

## Slide 34: Next Session

Visual slide content (Slide 34: Next Session).

## Slide 35: File Management

In the next session, we will learn about Physical Storage Systems

- Storage hierarchy
- RAID To do:
- Reading Chapter 1 of Database System Concepts book
