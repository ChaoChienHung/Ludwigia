---
id: docs-checker
title: Docs Checker
when: A repo has documents read by people or agents, and you want to catch broken links, unfilled templates, and oversized files automatically
status: active
tags: [documentation, agents, checks]
created: 2026-12-25
updated: 2026-12-26
---

# Docs Checker

Checks the documents in a repo and lists the files and lines that need fixing. Run it by hand, or add it to tests or a pre-commit check.

It handles only problems with a definite answer. Whether a document is correct or readable is still for a person or agent to judge.

## Scope

- **Does**: check links, template leftovers, file sizes, and task lists.
- **Does not**:
  - Edit documents.
  - Check whether external URLs still open.
  - Check grammar or content.

## Features

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | Relative links | Files and folders that Markdown links and images point to must exist; external URLs, in-page anchors, and examples inside code are skipped |
| M2 | Template leftovers | Root documents and `docs/` must not contain template notes, double-brace fields, or square-bracket fields |
| M3 | File size | By default, `AGENTS.md` is at most 12 KiB and `HANDOFF.md` at most 6 KiB |
| M4 | Task lists | In `TODO.md` and `REVIEW.md`, a checked item must not have unchecked sub-items |
| M5 | Report | One line per problem, as `file:line: message`; exits with 1 when there are problems and 0 when there are none |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | Custom size limits | The repo has its own limits | Set bytes or estimated tokens in `tools/check_docs.json` |

## Interface

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `--root` | in | no | The repo to check; defaults to the folder above the program, so place it in `tools/` |
| `--skip` | in | no | Path prefix to skip, repeatable; template folders are skipped by default |
| `--self-test` | in | no | Runs the built-in cases in a temporary folder |

## How it works

1. List Markdown files with Git; walk the folder when it is not a Git repo.
2. Remove code blocks and inline code, so examples are not mistaken for content.
3. Check links, template leftovers, and task lists line by line, then check file sizes.

## Safety boundaries

- **S1 — Read-only and offline**: does not edit documents or open external URLs.

## Cases

All of these cases are in the program's `--self-test`.

### C01 — Links and code examples (M1, M5, S1)

Input: a document with a valid link, a broken link, an external URL, and fake links inside code blocks; one of the blocks uses four backticks to wrap three.

Expected:

- Only the broken link and its line number are reported.
- The document is identical before and after the run.

### C02 — Unfilled template (M2)

Input: `HANDOFF.md` still has a template note, a double-brace field, and a square-bracket field.

Expected:

- The three problems are listed separately.

### C03 — Files that are too large (M3, O1)

Input: `AGENTS.md` is one byte over 12 KiB; `HANDOFF.md` exceeds the token limit set in `tools/check_docs.json`.

Expected:

- Both files are reported with their current size and limit.

### C04 — Parent checked too early (M4)

Input:

```markdown
- [x] Parent
  - [x] Done
  - [ ] Not done
```

Expected:

- The parent's line number is reported.

## Watchouts

- **Tutorials keep getting false reports**: example links are written in normal paragraphs → put them in code blocks, or exclude the whole template folder with `--skip`.
- **Copies edited separately**: checks start to differ between repos → change this blueprint first, then copy the program over unchanged.
- **Placed in the wrong folder**: the default scope is wrong → put it in the repo's `tools/`, or pass `--root`.

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| Python 3.8+, standard library only | [implementations/python/](implementations/python/check_docs.py) | O1 | 4 / 4 |

## Field Notes

- `2026-12-25`: A Ludwigia spec that wrapped examples in four backticks was reported by mistake; fixed by comparing the number of backticks, and added to C01.
