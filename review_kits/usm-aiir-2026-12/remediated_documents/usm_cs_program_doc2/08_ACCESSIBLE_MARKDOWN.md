# USM Department of Computer Science: COS 374/574 Scientific Computing Syllabus (Spring 2024)

## 1. Course Description, Topics & Learning Outcomes

### Course Description

A study of the theory and application of computational algorithms for interpolation, equation solving, matrix methods, integration, and error analysis. Prerequisites: grades of C or better in COS 160, MAT 252, and MAT 295, or permission of instructor.

### Course Topics[Footnote 1]

- Julia Programming Language
- Linear algebra review
- Understanding error
- Computer arithmetic and floating-point system(s)
- Direct methods
- Iterative refinement
- Least-squares approximations
- Indirect methods

### Learning Outcomes

By the end of this course, students will be able to:

- Define the basic terminology of numerical analysis, including round-off error, iterative refinement, and indirect solution methods.
- Explain the potential impact of round-off error on numerical solutions.
- Discuss computer floating-point arithmetic and its implications.
- Implement matrix operations, Gaussian elimination, and least squares solutions in Julia.
- Use indirect methods like Jacobi and Gauss-Seidel to solve systems of equations.
- Compare direct and indirect solution methods for systems of equations.
- Examine the convergence behavior of iterative methods.
- Assess iterative techniques for solving problems based on properties like convergence rate.
- Determine appropriate solution methods for different problem types.
- Develop Julia functions and programs for matrix computations and numerical solutions.

## 2. Software & Computational Tools

This course uses **The Julia Programming Language** (Julia). Julia can be installed at the terminal (Linux/Mac) with the command:

```
curl -fsSL https://install.julialang.org | sh
```

Downloading **Octave** is also recommended. If you prefer not to download and install either locally, both can be used in the cloud at [Cocalc.com](https://cocalc.com).

A collection of mathematical software, papers, and databases maintained by Oak Ridge National Laboratory can be downloaded from the Netlib Repository, particularly LAPACK, LINPACK, and BLAS (Basic Linear Algebra Subprograms) packages and libraries.

## 3. Course Evaluation & Grading Policies

### Attendance and Participation (10%)

Regular attendance and fully engaged participation is expected of all students. Complete all assigned readings before each class session.

### Explorations and Exercises (50%)

Exploration exercises and end-of-chapter exercises will be collected regularly through Brightspace. Prepare assignments in LaTeX (`.tex`) or Markdown (`.md`) and submit them through Brightspace under the associated assignment. You may use the LaTeX template at [COS 280 LaTeX Template (.txt)](https://cs.usm.maine.edu/~james.quinlan/cos280/latex/LaTeX-template.txt). Submit code in plain text (`.txt`), or include code via the `verbatim` environment. For example:

```
for i = 1:10
    println(i)
end
```

### Surveys, Suggestions, Summaries, & Lists (30%)

During the semester, students must respond to surveys and submit suggestions and other items, including topic summaries and lists.

### Exams (10%)

Final exam with an emphasis on material covered during the semester.

### Weighted Assessment Summary

| Assessment Item | Percentage Weight |
| --- | --- |
| Attendance / Participation | 10% |
| Assignments (Explorations and Exercises) | 50% |
| Surveys, Suggestions, Summaries, & Lists | 30% |
| Final Exam | 10% |
| Total | **100%** |

### Grade Ranges

Letter grades are assigned based on the final percentage using the following interval values:

| Grade | Percentage Bound |
| --- | --- |
| A | 93 to 100 |
| A- | 90 to 92.9 |
| B+ | 87 to 89.9 |
| B | 83 to 86.9 |
| B- | 80 to 82.9 |
| C+ | 77 to 79.9 |
| C | 73 to 76.9 |
| C- | 70 to 72.9 |
| D | 60 to 69.9 |
| F | is less than 60 |

The grade "I" (incomplete) can be given ONLY when a student who is doing otherwise acceptable work (passing grade) is unable to complete a part of the work (such as the final exam) because of documented illness or other conditions beyond the student's control. In that case, the student must discuss the situation with the instructor and complete an application form from the department before the work is due or as soon as the circumstances are known.

## 4. Student Success Tips & Support Services

### Student Success Tips

- Attend all class meetings.
- Read the material before coming to class.
- Complete assignments by the due dates specified.
- Create a study and/or assignment schedule to stay on track.
- Read announcements.
- Communicate regularly with your instructor and peers.
- Read and respond to course email messages as needed.
- Access USM Online Student Resources.

### USM Support Services

- **Request disability accommodations:** [(207) 780-4706](tel:+12077804706) | [dsc-usm@maine.edu](mailto:dsc-usm@maine.edu)
- **Report interpersonal violence:** [(207) 780-5767](tel:+12077805767) | [usm.titleix@maine.edu](mailto:usm.titleix@maine.edu)
- **Report on-campus emergencies and safety concerns:** [(207) 780-5211](tel:+12077805211) or your local police agency.
- **Get academic help:** [USM Learning Commons](https://mycampus.maine.edu/group/usm/learning-commons)
- **Get technology help:** [USM Computing Helpdesk](https://usm.maine.edu/computing/helpdesk)
- **Meet with an academic advisor:** [USM Academic Advising](https://usm.maine.edu/advising)

***Figure 1.** USM Student Services and Policies Hub link (replaces untagged QR code graphic in original PDF page 4).*

## 5. Disclaimer & Footnotes

**Disclaimer:** The syllabus is a statement of intent and serves as an implicit agreement between the instructor and the student. Every effort will be made to avoid changing the course schedule, but the possibility exists that unforeseen events will make syllabus changes necessary. Remember to check the Brightspace site often.

### Footnotes

1. Subject to change (see Disclaimer above). ↑
