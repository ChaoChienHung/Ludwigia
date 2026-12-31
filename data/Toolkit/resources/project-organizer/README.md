# Project Organizer

> (Template note — remove before saving `project-organizer/README.md`: Replace bracketed placeholders with your project's details. Remove or simplify sections you do not need, but keep the directory boundaries clear so both you and your agents know where each kind of state lives.)

> (Adoption note — remove after setup: Download the Toolkit folder ZIP and extract `project-organizer/` into your repository root (or any workspace folder). This is the **lightweight injectable edition** built for human-agent collaboration inside an existing repo.)

An auditable, agentic, and reusable goal-achievement workspace. Each goal keeps its own tasks, reviews, facts, open questions, and schedule; observations about the user and AI models, reusable playbooks, agent policies, and optional utilities are shared so recurring problem types compound instead of being re-learned from scratch.

## Host-Repo Integration

When injecting `project-organizer/` into an existing repository that already has an `AGENTS.md` or `docs/`, keep engineering guardrails in the host repo and add a short routing line to the host `AGENTS.md`:

```markdown
- **Project Organizer**: For active goals, domain facts, deferred questions, and agent operating policy in this workspace, start from `project-organizer/README.md` and `project-organizer/agent/policy.md`.
```

## Design Principle

Agents work through tools; the user reads and edits on a web page. Both change the same plain Markdown files, so either can also be edited by hand.

## Directory Architecture

| Folder | Purpose | What belongs here | What stays out |
| --- | --- | --- | --- |
| `goals/` | Goals and subgoals | One folder per goal, each with its own problem, schedule, tasks, reviews, facts, and open questions | Raw research notes |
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
    ├── TODO.md           unfinished work, with what will be delivered
    ├── REVIEW.md         finished work waiting for the user
    ├── UNKNOWN.md        open questions for this goal
    ├── facts/
    │   └── index.md       paths to the facts it relies on
    └── subgoals/
        └── signup-flow/
            ├── goal.md
            ├── TODO.md
            ├── REVIEW.md
            ├── UNKNOWN.md
            ├── facts/index.md
            └── subgoals/  split again when needed
```

- **Start a goal**: Copy `goals/goal-template/`. Create `subgoals/` only when you split the goal.
- **When to split**: Split when a part has its own done conditions and dates. Otherwise keep it as a task in `TODO.md`.
- **Schedule**: Every goal and subgoal has its own `start` and `due`. A subgoal's dates fit inside its parent's, and it starts after everything in `depends_on` is due. If they don't fit, change the plan or ask; don't leave the conflict.
- **Dashboard**: `python3 project-organizer/tools/dashboard.py` builds it from these files: what to do now, what waits for the user, the full schedule, open questions, and dates that conflict. Add a goal's id to see only that goal. Add `--write` to save it as `dashboard.md`; that file is output, so never edit it by hand.
- **Finish a parent**: Its subgoals are all done or dropped, and its own done conditions are met.
- **Facts**: Keep a fact in the goal that uses it. When a second goal needs it, move it to the root `facts/` and point both `facts/index.md` files there. Never keep two copies.
- **Tasks**: Write the context, deliverables, and acceptance in `TODO.md` before starting. When done, move the whole entry to `REVIEW.md` and write the actual result after each deliverable, so the user can compare the two in one place. The first task is the goal's next step.
- **Standalone files**: A repository without this organizer can use the Toolkit's single `TODO.md` and `REVIEW.md`, which have the same format. Once the work lives in goals, remove the root files instead of keeping both.
- **Unknowns**: Keep a question in the lowest goal it affects. If it affects several subgoals, keep it in their shared parent.

## Web Page

Orbit finds the `project-organizer/` folder of every project next to it and shows them on one page. There the user can switch projects, edit goals, check finished work from every project, answer questions, and copy a prompt about any selected text. In the Orbit repository:

```bash
npm start
```

If your projects live somewhere else, set `ORBIT_PROJECTS_DIR` to the folder that holds them.

## Core Operating Loop

1. **Orient**: Run `python3 project-organizer/tools/dashboard.py`, then read the active goal's `goal.md`, `TODO.md`, `REVIEW.md`, `UNKNOWN.md`, and `facts/index.md`, `user/observations.md`, `model/observations.md`, and `agent/policy.md`.
2. **Reuse before reinventing**: Check `playbooks/` for an existing approach to the same kind of problem and the root `facts/` for constraints other goals already verified.
3. **Execute & record**: Advance the active goal or subgoal. Move finished tasks to its `REVIEW.md`, and put newly verified facts in its `facts/` and new questions in its `UNKNOWN.md`.
4. **Reflect & distill**: Update each `goal.md` and run the dashboard again to check for conflicts; log recurring patterns in `user/observations.md` or `model/observations.md` and distill reusable solutions into `playbooks/`.

## Ecosystem & Graduation Path

- **Lightweight injectable mode (this template)**: Lives inside any host repo as `project-organizer/`, plain Markdown plus one optional Python script with no packages to install.
- **Standalone Orbit vault**: Orbit's own workspace for goals across projects. It keeps goals, facts, and unknowns in separate flat folders and has no task files, so moving there means converting these nested folders. Opening this folder in Orbit does not need any conversion.
- **Beyond one project**: Verified facts can move to a knowledge base (e.g., **Nexus**), observations to a review system (e.g., **Mentorion**), and playbooks that work across projects to a playbook library (e.g., **Phronesis**).
