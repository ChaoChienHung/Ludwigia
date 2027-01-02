---
name: pattern-refactor
description: Compare a codebase with the 23 Gang of Four (GoF) design patterns, prove which duplication or coupling causes real trouble, and refactor one confirmed problem at a time without changing behavior. Use when asked to review code for design patterns or SOLID, to check whether code really is a given pattern such as Strategy, or to refactor toward patterns.
---

# Pattern Refactor

Goal: make the next likely change easier. A pattern is one way to do that, never the goal itself. "Nothing needs a pattern" is a valid result.

## When to use

- Reviewing one module or a whole repo for patterns, duplication or coupling.
- Checking a claim such as "this is a Strategy".
- Not for finding bugs, formatting or general cleanup.

## Workflow

### 1) Set the scope

Read the repo's instructions and check for uncommitted work. Decide whether the user wants a report or changes; when unclear, report only. Never edit files someone else is changing.

### 2) Collect evidence

Look for these, and record file and line:

- The same rule written in several places. Compare the copies: have they already drifted apart?
- One kind or type checked in many files. Ask what adding a new kind would touch.
- Callers that know details they should not, such as which provider or database is used.
- Outside dependencies that tests cannot replace.
- Abstractions with one user, or none.

A long file or a count of `if` statements is a place to look, not evidence.

### 3) Decide

Open [references/patterns.md](references/patterns.md) for the 23 GoF patterns and related techniques. Start with the source of change. Check creation, structure and behavior before settling on a candidate. Compare close alternatives against the same concrete edit. For a requested full audit, account for all 23, grouping irrelevant patterns by reason. For a focused refactor, report only plausible alternatives.

For each candidate, answer:

1. What varies, and what stays the same?
2. Which real change, past or planned, does this make hard?
3. What is the smallest fix: delete, move, extract a function, use a table, or apply a pattern? Take the first that works.
4. What gets worse: more files, indirection, or new names to learn?

Without an answer to question 2, drop the candidate or list it under "leave alone".

To check whether code is a given pattern, judge what it separates, not its class names. Say what matches, what does not, and whether the difference causes trouble.

### 4) Report

Order by value. For each item give the evidence, the change it makes hard, the smallest fix, the files touched, and the risk. Also list what you examined and would leave alone, with the reason. Mark guesses as guesses.

### 5) Refactor, when asked

One item at a time:

1. Make sure tests cover the current behavior; if not, add one first.
2. Change the structure only. Report bugs you find and fix them as separate changes.
3. Move every caller, then delete the old path. Two ways of doing one thing is worse than before.
4. Run the relevant tests, then the full suite.

Stop and ask before changing public interfaces, stored data, or dependencies.

### 6) Check the result

Redo the change from question 2 on paper: does it now touch fewer places? If not, revert. Report what changed, what was verified, and what remains.
