# COS 285: Introduction to GitHub

**Deck Overview:** Slide deck introducing Git version control, GitHub repositories, branching, commits, pull requests, and cloning workflows for USM COS 285 Data Structures. All 19 slides are linearized below with semantic headings and lists for screen-reader navigation.

## Slide 1: Data Structure

GitHub Instructor: Behrooz Mansouri Fall 2023, University of Southern Maine

## Slide 2: What is Git?

Git is distributed version control software Being distributed means that every developer working with a Git repository has a copy of that entire repository - every commit, every branch, every file Version control is a way to save changes over time without overwriting previous versions GitHub get started: [GitHub: Get Started](https://docs.github.com/en/get-started) Note: paths used in the next slides are just samples and you need to change them

## Slide 3: Git with Eclipse

Perspective allows you to have different tools and views Window → Perspective → Customize Perspective → check Git You will probably get a message: “Make Item Visible”

- Close the message window
- Choose the third tab “Action Set Availability” Make sure to check
- Check Git, Git Navigation Actions, Git Search Window → Show View → Other → Git
- Go back to the first tab Repository
- Git and its items should be checked To see the buttons related to Git
- Click Apply and Close Under your Package Explorer, now you have Git Repositories
- Sometimes this would not work, and you have to redo it (check revisibility)

## Slide 4: Git with Eclipse

- Similarly, you can right-click anywhere in Project Explorer
- Select ShowIn
- Choose GitRepositories Window → Show View → Other → Git Staging These can be drag and dropped

## Slide 5: Setting up GitHub Account

Sign up for a github account if you do not have one and then apply for a github student account (use your University email address) Now that you have a github account, follow and perform the steps in the Github HelloWorld Guide

## Slide 6: Git Concepts

- Consider your HelloWorld GitHub Repository This should be the Personal
- Choose “Clone a Git Repository” access tokens that you will create, explained here: URI [GitHub: En](https://docs.github.com/en/) (sample address, authentication/keeping-you use yours!) r-account-and-data-secure/ creating-a-personal-access -token Make sure to save the token You might Increase expiration date You might store password in Eclipse

## Slide 7: Git with Eclipse

Where to save

## Slide 8: Project in Git Repositories not Project Explorer

Right-click on the project and select Import Projects

## Slide 9: Check Out Branch

Choose this icon Only one branch To switch branch Note that we selected master as our current branch, therefore in the next menu the source is “master”

## Slide 10: Check Out Branch

Now add a sentence to the ReadME file “Add a new line” Note that your README file will have a * next to it showing that they are unsaved changes. Save your file.

## Slide 11: Changes After Adding a New Line

We can drag and drop Unstaged changes are in Git but not marked for commit. Staged changes are in Git and marked for commit. The Git commit command captures a snapshot of the project's currently staged changes.

## Slide 12: Commit

Drag and Drop Unstaged Changes to Staged Changes. In the Commit Message write the message: Use the imperative mood in the subject line Click Commit

## Slide 13: Push

So far: Clone → new branch → modify README → Commit (locally) → Push Click on this You will see this window

## Slide 14: Open Pull Request

Click on this to view changes

## Slide 15: Checking the Changes

Scroll down to see the changes If changes are fine, click pull request

## Slide 16: Merging Pull Request

In a pull request, you propose that changes you've made on a head branch should be merged into a base branch.

## Slide 17: Checking the main Branch

Visual slide content (Slide 17: Checking the main Branch).

## Slide 18: Back to Eclipse

Red Circle from the top: 1. Click on Branch icon 2. Choose the main branch 3. Check out When you check README, the changes are not there yet! We need to pull the changes Click on pull (blue circle) The window below show the changes

## Slide 19: Additional Resources

- [Article (vogella.com)](https://www.vogella.com/tutorials/EclipseGit/article).html
- [Watch?V=XuuzSaelUzo (youtube.com)](https://www.youtube.com/watch?v=XuuzSaelUzo) (Strongly Recommended)
