# Project Organizer

> (Template note — remove before saving `project-organizer/README.md`: Replace bracketed placeholders with your project's details. Remove or simplify sections you do not need, but keep the directory boundaries clear so both you and your agents know where each kind of state lives.)

> (Adoption note — remove after setup: Download the Toolkit folder ZIP and copy everything inside `project-framework/` (`TODO.md`, `REVIEW.md`, `HANDOFF.md`, and `project-organizer/`) into your repository root. If one of these files already exists, don't overwrite it; merge the template's sections into yours. This is the **lightweight injectable edition** built for human-agent collaboration inside an existing repo.)

An auditable, agentic, and reusable goal-achievement workspace. Each goal keeps its own facts, open questions, and schedule, while tasks stay in the repository's root `TODO.md` and `REVIEW.md`; observations about the user and AI models, reusable playbooks, agent policies, and optional utilities are shared so recurring problem types compound instead of being re-learned from scratch.

## Host-Repo Integration

Keep engineering guardrails in the host repository's own `AGENTS.md` and `docs/`, and add these short lines to that `AGENTS.md`:

```markdown
- **Tasks and handoff**: Unfinished work is in `TODO.md`, and finished work waiting for the user is in `REVIEW.md`. Read `HANDOFF.md` when resuming, and update it when you stop with work unfinished. Follow the rules at the top of each file.
- **Project Organizer**: For active goals, domain facts, deferred questions, and agent operating policy in this workspace, start from `project-organizer/README.md` and `project-organizer/agent/policy.md`.
- **Conversation record**: After a decision, a finished piece of work, a blocker, or before handing off, add a node to `.orbit/sessions/<session-id>.md`. Format: `project-organizer/README.md`, Conversation Records.
```

## Design Principle

Agents work through tools; the user reads and edits on a web page. Both change the same plain Markdown files, so either can also be edited by hand.

## Directory Architecture

| Folder | Purpose | What belongs here | What stays out |
| --- | --- | --- | --- |
| `goals/` | Goals and subgoals | One folder per goal, each with its own problem, schedule, facts, and open questions | Tasks (keep in the root `TODO.md`), raw research notes |
| `facts/` | Shared facts | Verified facts that two or more goals rely on, one file each | Facts used by one goal, guesses, or open questions |
| `user/` | Observations about the user | Abilities, habits, and preferences, each with the context it was observed in (optionally synced with Mentorion) | Project-specific technical specs |
| `model/` | Observations about AI models | What each model does well, where it fails, and how to work with it, each with evidence | Benchmarks or claims nobody here has checked |
| `playbooks/` | Reusable problem-solving approaches | Good-enough approaches distilled from solved problems, in the Phronesis playbook format | One-off checklists tied to a single task |
| `agent/` | Agent runtime configuration | Operating policies, read/write loop, escalation rules, and role/workflow instructions for this organizer | Host-repo code invariants (keep in root `AGENTS.md`) |
| `tools/` | Utilities & automation specs | `dashboard.py`, plus any scripts you add for validation or external sync | Ad-hoc scratch output |

## Goal Folders

A goal and a subgoal have the same shape, so a subgoal can be split again as many times as needed:

```text
goals/
└── launch-beta/
    ├── goal.md            problem, done conditions, schedule, decisions
    ├── UNKNOWN.md        open questions for this goal
    ├── facts/
    │   └── index.md       paths to the facts it relies on
    └── subgoals/
        └── signup-flow/
            ├── goal.md
            ├── UNKNOWN.md
            ├── facts/index.md
            └── subgoals/  split again when needed
```

- **Start a goal**: Copy `goals/goal-template/`. Create `subgoals/` only when you split the goal.
- **When to split**: Split when a part has its own done conditions and dates. Otherwise keep it as a task in the root `TODO.md`.
- **Schedule**: Every goal and subgoal has its own `start` and `due`. A subgoal's dates fit inside its parent's, and it starts after everything in `depends_on` is due. If they don't fit, change the plan or ask; don't leave the conflict.
- **Dashboard**: `python3 project-organizer/tools/dashboard.py` builds it from these files: what to do now, what waits for the user, the full schedule, open questions, and dates that conflict. Add a goal's id to see only that goal. Add `--write` to save it as `dashboard.md`; that file is output, so never edit it by hand.
- **Finish a parent**: Its subgoals are all done or dropped, and its own done conditions are met.
- **Facts**: Keep a fact in the goal that uses it. When a second goal needs it, move it to the root `facts/` and point both `facts/index.md` files there. Never keep two copies.
- **Tasks**: They live in the repository root, where any agent looks for them, not in the goal folder. They come with this framework. Add `- **Goal:** launch-beta` to a task that belongs to a goal. Write the context, deliverables, and acceptance in `TODO.md` before starting. When done, move the whole entry to `REVIEW.md` and write the actual result after each deliverable, so the user can compare the two in one place. The first task with a goal's id is that goal's next step.
- **Unknowns**: Keep a question in the lowest goal it affects. If it affects several subgoals, keep it in their shared parent.

## Conversation Records

Several agent conversations may work on the same repository. Each one writes short nodes about where it stands, so the user and the next agent can pick it up without reading the whole conversation. Add a node only after a decision that affects later work, a finished piece of work, a blocker, or before handing off; not every turn.

One file per conversation, `.orbit/sessions/<session-id>.md` in the repository root, newest node last:

```markdown
---
session: 0b8f-example
agent: claude-code
title: Signup flow
---

## C-001 Use email links instead of passwords

- Time: 2026-12-31 21:40
- Context: Users forget passwords, and support has to reset them.
- Decided: Send a sign-in link. No password is stored.
- Done: The link works in `src/login.ts`; tests pass.
- Open: Not tried on a phone yet.
- Next: Try it on a phone.
```

- Leave out a line that has nothing to say. Add `- Parent: C-001` only when a node does not follow the one before it.
- Write for someone who has not seen the conversation: one or two sentences a line, with links to files. No transcripts, passwords, or keys.
- Before the first record, create `.orbit/.gitignore` containing `*`, so records never enter Git. Decisions that must last still go in the repository's own docs.
- Do not write whether the conversation is running or waiting; Orbit detects that.
- With Orbit on the same computer, `python3 <Orbit>/cli.py note "Title" decided="…" next="…"` does all of this.

## Web Page

Orbit finds every repository next to it and shows its tasks, handoff, conversations, and `project-organizer/` on one page. There the user can switch projects, edit goals, check finished work from every project, answer questions, and copy a prompt about any selected text. In the Orbit repository:

```bash
npm start
```

If your projects live somewhere else, set `ORBIT_PROJECTS_DIR` to the folder that holds them.

## Core Operating Loop

1. **Orient**: Run `python3 project-organizer/tools/dashboard.py`, then read the root `HANDOFF.md`, `TODO.md`, and `REVIEW.md`, the active goal's `goal.md`, `UNKNOWN.md`, and `facts/index.md`, `user/observations.md`, `model/observations.md`, and `agent/policy.md`.
2. **Reuse before reinventing**: Check `playbooks/` for an existing approach to the same kind of problem and the root `facts/` for constraints other goals already verified.
3. **Execute & record**: Advance the active goal or subgoal. Move finished tasks to the root `REVIEW.md`, and put newly verified facts in the goal's `facts/` and new questions in its `UNKNOWN.md`.
4. **Reflect & distill**: Update each `goal.md` and run the dashboard again to check for conflicts; log recurring patterns in `user/observations.md` or `model/observations.md` and distill reusable solutions into `playbooks/`.

## Ecosystem & Graduation Path

- **Lightweight injectable mode (this template)**: Lives inside any host repo as three root files and `project-organizer/`, plain Markdown plus one optional Python script with no packages to install.
- **Standalone Orbit vault**: Orbit's own workspace for goals across projects. It keeps goals, facts, and unknowns in separate flat folders, so moving there means converting these nested folders. Opening this folder in Orbit does not need any conversion.
- **Beyond one project**: Verified facts can move to a knowledge base (e.g., **Nexus**), observations to a review system (e.g., **Mentorion**), and playbooks that work across projects to a playbook library (e.g., **Phronesis**).
