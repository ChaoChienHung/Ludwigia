---
id: goal-template # same as the folder name; unique across all goals and subgoals
title: "[Goal Title]"
status: planned # planned | active | blocked | done | dropped
priority: medium # low | medium | high
start: YYYY-MM-DD
due: YYYY-MM-DD
depends_on: [] # ids that must be done before this one starts
playbooks: [] # playbook ids, e.g. ["reading-a-paper"]
---

# [Goal Title]

> Copy the whole `goal-template/` folder, rename it to the new id, and remove this note. A subgoal uses the same folder, placed in its parent's `subgoals/`.

## Problem

- **What is stuck now**: [The situation that needs to change, and who it affects.]
- **What solved looks like**: [The outcome, and why it matters now.]

## Scope

- **In scope**: [What this goal covers.]
- **Out of scope**: [What it leaves out.]

## Done When

- [ ] [A result someone else could check.]
- [ ] [Another one.]

## Schedule

`start`, `due`, and `depends_on` above are the schedule. List checkpoints here only if you need them between those two dates.

| Date | Checkpoint | How to check it |
| --- | --- | --- |
| `YYYY-MM-DD` | [What is true by then] | [Evidence] |

## Next Step

- [ ] [The next concrete action. If this goal has subgoals, name the one to work on.]

## Decision Log

- `YYYY-MM-DD`: [What was decided, why, and what was rejected.]
