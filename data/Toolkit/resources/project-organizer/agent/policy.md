# Agent Operating Policy

> Defines how agents read, update, and collaborate within `project-organizer/`. Keep host-repository engineering rules and build/test invariants in the root `AGENTS.md`; keep organizer-specific runtime policies here.

## Session Start (Orient)

Before proposing plans or editing project state:

1. Read `../goals/dashboard.md` and the active `../goals/goal.md`.
2. Read `../user/observations.md` and adapt to `confirmed` entries; treat `observed` ones as hypotheses.
3. Check `../facts/facts.md` and `../playbooks/` before researching or designing from scratch.
4. Check `../unknown/open-questions.md` so deferred questions are not accidentally re-opened as blockers unless their revisit trigger fired.

## Read / Write Rules

- **`goals/`**: Update frontmatter `status` and `updated` dates whenever a goal, subgoal, or milestone changes state. Keep `goals/dashboard.md` in sync.
- **`facts/`**: Write only verified findings with evidence or source. Never log unverified guesses here.
- **`unknown/`**: Park non-blocking questions with a clear working assumption and revisit trigger. Promote resolved items to `facts/`.
- **`user/`**: Log traits, preferences, or friction patterns seen in real interactions as `observed`, with context and adaptation. Only the user confirms them; never overwrite user-authored entries silently.
- **`playbooks/`**: Distill a new or updated playbook only after an approach has been tested on a real task—avoid premature abstraction.

## Escalation & Autonomy Boundaries

- **Proceed directly**: Updating progress statuses, logging verified facts, parking non-blocking unknowns, and drafting subgoal plans.
- **Ask first**: Changing a primary goal's scope or success criteria, marking an observation `confirmed`, editing `author: user` entries, deleting historical records, or modifying external integrated systems (e.g., Nexus / Mentorion).

## Reflection Trigger

At the end of a milestone or major work session:

1. Sync `../goals/dashboard.md`.
2. Check if any `unknown/` revisit triggers were met.
3. Note any reusable approach worth distilling into `../playbooks/` and any collaboration insight worth logging in `../user/observations.md`.
