---
name: omission-check
description: Check a condensed note against its source for lost or changed information, using one fresh subagent that must quote the source for every finding. Use when a note, summary or merged document is meant to replace its source, or when someone asks whether anything was left out.
---

# Omission Check

Goal: a note short enough to be useful that a reader can trust without opening the source. Shorter and complete pull against each other, so always look at both: copying the source loses nothing and is still a failure.

## When to use

- A note, summary or merged document will be read instead of its source.
- Not for text meant to be selective, such as a teaser or a personal takeaway.

## Workflow

### 1) Set the limits

Before writing or checking, decide:

- **Length**: measure the source and its sections first. For replacement notes, retain at least 60% overall. Allow 70–80% or more for dense material. Flag shorter results for a coverage check. Respect an explicitly requested selective summary.
- **What counts**: definitions, rules, numbers, conditions, exceptions, reasons and open questions. Stories, thanks and rhetorical lines do not count unless the user says so.

### 2) Write the note, if there is none

When Note Builder is available, use its drafting guidance for this step only. Resume here with the completed note and avoid calling this audit recursively. Otherwise use the fallback below.

- **Short source**, about 2,000 characters or less: write it directly.
- **Long source, several sources, or a note that must be provably complete**: first list every point in the source's own order, numbered, removing only filler. Compare the list with the source from top to bottom. Then regroup and merge, and confirm that every number has a place or a stated reason for being dropped.

### 3) Send one checker

Use a fresh subagent. Give it only the source, the note and the prompt below. Do not say how the note was made or what you expect it to find. If no subagent is available, do the check yourself in a separate pass and say that it was not independent.

```text
Read only these two files: SOURCE and NOTE. The note is meant to replace the
source for someone who will never read it. Go through the source from top to
bottom and find where the note
(a) omits a definition, rule, number, condition, exception, reason or open question,
(b) changes the meaning, or
(c) keeps filler or repeats itself.
Dropped stories, thanks and rhetorical lines are not defects, and neither is a
shorter wording with the same meaning.
For each finding give the type, the exact source sentence, what the note says or
"absent", and major or minor. Search the whole note before calling something
absent. Finding nothing is a valid result; do not pad the list. Edit nothing.
```

### 4) Confirm, then fix

- Look up every finding in the source and the note. Fix the confirmed ones and discard the rest.
- When a fix breaks the length limit, shorten wording elsewhere. If points must go, tell the user which ones.
- After a major fix, run one more check with a new subagent. Stop after two rounds and report what is still open.

### 5) Report

State the source and note lengths, how many findings were confirmed, fixed and discarded, and anything dropped on purpose.

## Limits

- "Nothing found" means the checker found nothing, not that nothing is missing. When it matters, delete a few points from a copy of the note and see whether a checker finds them.
- The check compares the note with its source. It does not tell whether the source is true.
- For a full critique with a rubric and scores, use `adversarial-review`.
