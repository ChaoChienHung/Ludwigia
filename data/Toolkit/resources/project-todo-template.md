# TODO

> (Template note — remove before saving `TODO.md`: Replace bracketed placeholders with project facts. Keep unfinished work here; move completed work awaiting a human decision to `REVIEW.md`.)

## Related

- `REVIEW.md`: completed work awaiting human review.
- `HANDOFF.md`: the previous agent's stopping point.
- `AGENTS.md`: task lifecycle rules.

## Task rules

- Write one task per checkbox. Before starting, write its context, deliverables, and acceptance, so that anyone can tell why it matters and what they will get.
- Give each task the next free `T-001` number and keep it when the task moves to `REVIEW.md`. The two files share one sequence.
- Record scope and dependencies (`Depends on`) only when they affect implementation.
- When the work is done, move the whole entry to `REVIEW.md` and fill in what was actually delivered. Do not rewrite what was promised.
- Keep long-term ideas here until they are accepted, rejected, or completed.
- A task may be a broad direction with optional sub-items nested two spaces under it (`  - [ ]`). Put acceptance on the parent when the sub-items are steps toward it, or on each sub-item when they ship separately.
- Check a parent only after every sub-item is checked or removed; `python3 tools/check_docs.py` flags a checked item with an unchecked sub-item.

## Task classification

- `P0..P4` describe importance and impact, not implementation cost.
- `Agent-friendly`: clear rules and acceptance; can be delegated with little confirmation.
- `Author-driven`: depends on the owner's judgment, taste, naming, direction, or writing intent.
- Quick test: if the core is "build it", it leans Agent-friendly; if the core is "decide what it should be or say", it leans Author-driven. High priority does not imply Author-driven.

## Agent-friendly

- [ ] T-001 [P0–P4] [Task title]
  - **Goal:** [goal-id. Leave out if there is no `project-organizer/`.]
  - **Context:** [What problem this solves, and why it matters now.]
  - **Scope:** [Affected feature or files. Leave out if obvious.]
  - **Acceptance:** [How to tell that it works.]
  - **Deliverables:**
    - [ ] [Something the reader can open, run, or see when this is done.]
    - [ ] [Another one.]

- [ ] T-002 [Broad direction]
  - **Acceptance:** [what is true once every sub-item is done]
  - [ ] [Optional sub-item: one concrete step]
  - [ ] [Optional sub-item: another step]

## Author-driven

- [ ] T-003 [P0–P4] [Task that needs your decision]
  - **Context:** [Why this decision is needed now.]
  - **Decision needed:** [The specific choice, with your recommended option.]
  - **Acceptance:** [How the result will be judged.]

## Discussion

- [Question or option that is not yet an approved task]

> (Template note — remove before saving: Delete unused sections. Do not copy the latest agent stopping point from `HANDOFF.md` into this backlog.)
