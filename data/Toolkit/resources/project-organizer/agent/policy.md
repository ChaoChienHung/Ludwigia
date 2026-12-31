# Agent Operating Policy

> Defines how agents read, update, and collaborate within `project-organizer/`. Keep host-repository engineering rules and build/test invariants in the root `AGENTS.md`; keep organizer-specific runtime policies here.

## Session Start (Orient)

Before proposing plans or editing project state:

1. Run `python3 project-organizer/tools/dashboard.py`, then read the repository's root `TODO.md` and `REVIEW.md`, and the active goal's `goal.md`, `UNKNOWN.md`, and `facts/index.md`. For a subgoal, read each parent's `goal.md` too.
2. Read `../user/observations.md` and adapt to `confirmed` entries; treat `observed` ones as hypotheses. Read `../model/observations.md` the same way before choosing a model or handing work to one.
3. Check the shared `../facts/` and `../playbooks/` before researching or designing from scratch.
4. Leave a question alone while its `Progress` says it is deferred.

## Read / Write Rules

- **`goals/`**: Change status and dates in `goal.md`, then run the dashboard and fix anything it lists under "Fix in the files". Never edit a generated `dashboard.md`; run the tool with `--write` again.
- **`facts/`**: Write only verified findings with a source, in the goal that uses them. Move a fact to the root `facts/` when a second goal needs it, and update every `facts/index.md` that points to it.
- **`TODO.md`** (repository root): Write the context, deliverables, and acceptance before starting a task. Do not start an entry under "Author-driven" or "Discussion" until the user decides.
- **`REVIEW.md`** (repository root): Move a finished task here whole. Tick only the deliverables you made, and write after each one what the user got and where to see it; leave the others unticked with the reason. Never change what was promised to fit the result. Never tick the top checkbox: only the user accepts work. Remove an entry the user ticked. When it has `Feedback`, fix it, then remove that line; if the fix is a task of its own, move the entry back to `TODO.md`.
- **`UNKNOWN.md`**: Look up "Needs research" yourself and note the source. For "Needs clarification", prepare the question and hand it to the user; never guess the answer. For "Needs validation", propose the smallest test. When an entry has an `Answer`, check it and act on it. Once settled, move a verified answer the goal relies on into `facts/` and remove the entry.
- **`user/`**: Log traits, preferences, or friction patterns seen in real interactions as `observed`, with context and adaptation. Only the user confirms them; never overwrite user-authored entries silently.
- **`model/`**: Log what a model did on a real task as `observed`, with its exact model ID and evidence. Only the user confirms an entry.
- **`.orbit/sessions/`** (repository root): Add a node to this conversation's record after a decision, a finished piece of work, a blocker, or before handing off. Format: `../README.md`, Conversation Records.
- **`playbooks/`**: Distill a new or updated playbook only after an approach has been tested on a real task—avoid premature abstraction.

## Escalation & Autonomy Boundaries

- **Proceed directly**: Updating progress statuses, logging verified facts, adding open questions, and drafting subgoal plans.
- **Ask first**: Changing a goal's scope, done conditions, or `due`, marking an observation `confirmed`, editing `author: user` entries, deleting historical records, or modifying external integrated systems (e.g., Nexus / Mentorion).

## Reflection Trigger

When a goal or subgoal is done, or at the end of a major work session:

1. Run the dashboard and show the user what needs a decision.
2. Check whether any deferred question is due.
3. Note any reusable approach worth distilling into `../playbooks/` and anything worth logging in `../user/observations.md` or `../model/observations.md`.
