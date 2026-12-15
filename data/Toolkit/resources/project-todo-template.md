# TODO

> (Template note — remove before saving `TODO.md`: Replace bracketed placeholders with project facts. Keep unfinished work here; move completed work awaiting a human decision to `REVIEW.md`.)

## Related

- `REVIEW.md`: completed work awaiting human review.
- `HANDOFF.md`: the previous agent's stopping point.
- `AGENTS.md`: task lifecycle rules.

## Task rules

- Write one task per checkbox with a clear outcome and acceptance criteria.
- Record scope and dependencies only when they affect implementation.
- Keep long-term ideas here until they are accepted, rejected, or completed.
- A task may be a broad direction with optional sub-items nested two spaces under it (`  - [ ]`). Put acceptance on the parent when the sub-items are steps toward it, or on each sub-item when they ship separately.
- Check a parent only after every sub-item is checked or removed; `python3 tools/check_docs.py` flags a checked item with an unchecked sub-item.

## Task classification

- `P0..P4` describe importance and impact, not implementation cost.
- `Agent-friendly`: clear rules and acceptance; can be delegated with little confirmation.
- `Author-driven`: depends on the owner's judgment, taste, naming, direction, or writing intent.
- Quick test: if the core is "build it", it leans Agent-friendly; if the core is "decide what it should be or say", it leans Author-driven. High priority does not imply Author-driven.

## Agent-friendly

- [ ] [Task title]
  - **Context:** [problem or reason]
  - **Scope:** [affected feature or files]
  - **Acceptance:** [observable result or check]

- [ ] [Broad direction]
  - **Acceptance:** [what is true once every sub-item is done]
  - [ ] [Optional sub-item: one concrete step]
  - [ ] [Optional sub-item: another step]

## Author-driven

- [ ] [Task title requiring a product, writing, or design decision]
  - **Decision needed:** [specific choice]
  - **Acceptance:** [how the result will be judged]

## Discussion

- [Question or option that is not yet an approved task]

> (Template note — remove before saving: Delete unused sections. Do not copy the latest agent stopping point from `HANDOFF.md` into this backlog.)
