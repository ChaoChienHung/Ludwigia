# AGENTS

## Project Context

[Project name, purpose, primary users and deliverable. Define core concepts and exclusions in two or three sentences.]

> Template note — Remove authoring guidance and replace all placeholders. Target 10 KiB of UTF-8 text, with a 12 KiB ceiling. Suggested allocation in KiB: shared rules 3, context and startup including commands 2, project instructions 3, invariants 2, reserve 2. Adapt to the repository. Omit unused infrastructure. Move detailed procedures to the relevant workflow while retaining critical restrictions here.

## Getting Started

1. Confirm the requested outcome and scope. Read the terminology, repository map and ownership sections of `README.md`. Follow Documentation & Skills before substantive work.
2. Inspect `git status --short` and the relevant source. When resuming, reconcile `HANDOFF.md` with the latest request and current files. Preserve unrelated work.
3. Identify [authoritative input], [expected output] and [observable acceptance criterion]. Confirm the applicable contract before editing.
4. Retrieve before reasoning. For questions or work that depend on existing knowledge, find and read the relevant passages first, starting from `docs/README.md`, then [search command] with several phrasings. Cite `path:line` and state what was not found. Skip this for trivial edits.

## Commands

Run the smallest relevant check first and the full gate before handoff or cross-module changes.

```sh
[targeted test command]
[build or regeneration command]
[documentation and size check]
[full verification command]
```

## Project-Specific Instructions

- **[Primary task]** — [Selection criteria, required inputs, canonical tool and expected result.]
- **[Alternative task]** — [Distinguishing condition, procedure and stopping point.]
- **[Domain decision]** — [Key trade-off, evidence for choosing a path and conditions for escalation.]
- **Reference** — [One verified example and an observable sign of success.]

## Boundaries

### Always

- Reuse established components and clients. Review surrounding documentation for conflicts.
- Keep personal content, preferences, drafts and progress in [private Vault location]. Read its instructions first. If unavailable, use Git-ignored `docs/local/`. Treat uncertain material as private.

### Ask first

- Obtain authorization before installing dependencies, deleting data, pushing or deploying.
- For ambiguous contracts or broad refactors, present verified findings and the smallest viable change before requesting a decision.

### Never

- Commit credentials, secrets or sensitive URL parameters.
- Edit generated files by hand, duplicate authoritative data or bypass [shared service or data layer].
- Resume unassigned items from `TODO.md` or `REVIEW.md`.

## Non-Regression Invariants

- **Data ownership** — [Source, derived artifacts and reproducible build path.]
- **Compatibility** — [Stable interface, runtime constraints and required fallback.]
- **Visibility** — [Private data exclusions and permitted deployment artifacts.]
- **Verification** — [High-risk failure mode and regression check.]

## Documentation & Skills

- Follow `docs/README.md` to the relevant contracts and workflows. Keep task routing there and the ownership map in `README.md`.
- Inspect `grep -H '^description:' skills/*/SKILL.md` when skills exist. Read matching skills in full and follow their references.
- On recurrence, reuse or document the procedure with its trigger, inputs, steps, checks and boundaries. Keep repository workflows in `docs/workflows/` and portable procedures in `skills/`. Turn reproducible regressions into tests.

## Verification & Handoff

- Review diffs and required artifacts. Verify affected interfaces on desktop and mobile. Report completed checks, limitations and outstanding decisions.
- Track agreed work in `TODO.md`, move completed work with evidence to `REVIEW.md`, and remove it after acceptance.
- Update `HANDOFF.md` on status changes. Keep the current state, blockers and next steps within 6 KiB UTF-8. State explicitly when nothing remains.
