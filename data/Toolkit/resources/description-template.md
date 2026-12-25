---
id: "[blueprint-name]" # kebab-case; must match the folder name
title: "[Blueprint title]"
when: "[One sentence: the situation in which to reach for this blueprint]"
status: draft # draft | active
tags: []
created: YYYY-MM-DD
updated: YYYY-MM-DD
---

# [Blueprint title]

> (Template note — remove before saving `DESCRIPTION.md`: Use one folder per blueprint and treat it as a small repo: this file is the language-neutral source of truth, and `implementations/<language>/` holds the code. Describe behavior here, never code that only makes sense in one language. `id`, `title`, `when`, `status`, `tags`, and the dates mean the same as in an Orbit playbook, and so do Watchouts and Field Notes.)

[Two or three sentences: what this builds, who uses it, and the problem it removes.]

## Scope

- **Does**: [What a finished implementation covers.]
- **Does not**: [Nearby work that belongs to the host project or to another blueprint.]

## Features

Every implementation provides all Mandatory features. Optional features are off by default, and a project turns on only what its users need.

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | [Feature] | [What the user sees or gets.] |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | [Feature] | [Kind of project that needs it.] | [What the user sees or gets.] |

## Interface

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `[name]` | [in / out] | [yes / no] | [Meaning, default, and what happens when it is missing.] |

## How it works

1. [Stage 1: input → output.]
2. [Stage 2: input → output.]

[Add pseudocode only for a step that is hard to describe in words.]

## Safety boundaries

- **S1 — [Boundary]**: [What must never happen, and how the design prevents it.]

## Cases

Cases are the acceptance test for any language. Each one names the feature or boundary it covers, gives an exact input, and states a result that can be checked.

### C01 — [Case title] (M1)

Input:

```text
[Exact input]
```

Expected:

- [Checkable result]

## Watchouts

- **[Pitfall]**: [Early signal] → [Response]

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| [Language] | `implementations/[language]/` | [IDs or none] | [n / total] |

## Field Notes

- `YYYY-MM-DD`: [What happened when a project used this. Move repeated notes into the sections above.]
