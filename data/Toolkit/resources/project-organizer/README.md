# Project Organizer

> (Template note — remove before saving `project-organizer/README.md`: Replace bracketed placeholders with your project's details. Remove or simplify sections you do not need, but keep the directory boundaries clear so both you and your agents know where each kind of state lives.)

> (Adoption note — remove after setup: Download the Toolkit folder ZIP and extract `project-organizer/` into your repository root (or any workspace folder). This is the **lightweight injectable edition** built for human-agent collaboration inside an existing repo; if you later outgrow a single-repo folder, the same seven-directory structure maps 1-to-1 to a standalone **Orbit** project-management repository.)

An auditable, agentic, and reusable goal-achievement workspace. It separates goals, verified facts, deferred unknowns, user mental models, reusable frameworks, agent runtime policies, and optional utilities so recurring problem types compound instead of being re-learned from scratch.

## Host-Repo Integration

When injecting `project-organizer/` into an existing repository that already has an `AGENTS.md` or `docs/`, keep engineering guardrails in the host repo and add a short routing line to the host `AGENTS.md`:

```markdown
- **Project Organizer**: For active goals, domain facts, deferred questions, and agent operating policy in this workspace, start from `project-organizer/README.md` and `project-organizer/agent/policy.md`.
```

## Directory Architecture

| Folder | Purpose | What belongs here | What stays out |
| --- | --- | --- | --- |
| `goals/` | Hierarchical goal tracking | `goal.md`, `dashboard.md`, `subgoals/`, `milestones/` with YAML frontmatter | Unverified brainstorms or raw research notes |
| `facts/` | Grounded domain knowledge | Verified clues, constraints, empirical findings, and insights (optionally linked to an external knowledge base such as Nexus) | Speculation or unresolved questions |
| `unknown/` | Cognitive boundaries | Non-blocking open questions intentionally set aside, blind spots, future research directions | Blocking tasks that belong in `goals/` |
| `model/` | User mental model & context | Working preferences, decision heuristics, communication patterns, and review notes (optionally synced with Mentorion) | Project-specific technical specs |
| `frameworks/` | Reusable problem-solving mechanisms | Generalizable core mechanisms distilled along problem spectra for rapid fine-tuning | One-off checklists tied to a single task |
| `agent/` | Agent runtime configuration | Operating policies, read/write loop, escalation rules, and role/workflow instructions for this organizer | Host-repo code invariants (keep in root `AGENTS.md`) |
| `tools/` | Utilities & automation specs | Scripts or specs for dashboard generation, validation, and external sync beyond standalone agent runs | Ad-hoc scratch output |

## Core Operating Loop

1. **Orient**: Read `goals/dashboard.md`, the active `goals/goal.md`, `model/user-context.md`, and `agent/policy.md`.
2. **Reuse before reinventing**: Check `frameworks/` for an existing mechanism along the same problem spectrum and `facts/` for already-verified constraints.
3. **Execute & record**: Advance the active subgoal or milestone. Log newly verified clues to `facts/` and park non-blocking tangents in `unknown/open-questions.md`.
4. **Reflect & distill**: Update `goals/` frontmatter and `goals/dashboard.md`; capture recurring user patterns in `model/user-context.md` and promote reusable solutions into `frameworks/`.

## Ecosystem & Graduation Path

- **Lightweight injectable mode (this template)**: Lives inside any host repo as `project-organizer/`, pure Markdown by default, zero runtime dependencies.
- **Standalone Orbit mode**: Dedicated repository using the same seven directories for cross-project management, automated dashboards, and deeper integration with external knowledge bases (e.g., **Nexus**) and personal review systems (e.g., **Mentorion**).
