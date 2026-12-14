# AGENTS

Root instructions and **site-wide non-regression invariants** for **Ludwigia** (`12 KiB` UTF-8 limit enforced by `tests/test_handoff.py`; design rationale in `docs/design/documentation/documentation-design.md`). Shared terminology, workflows, and Repository Map live in `README.md`; detailed contracts and task routing live in `docs/README.md`.

## Commands

Run the smallest relevant check first; run the full gate before handoff or cross-module changes (do not confuse example-project `tsc`/`vitest` commands with this repo):

```bash
python3 -m unittest tests.test_toolkit_data   # Adjacent Python unit tests (swap module by change)
python3 tools/create_content.py --self-test   # Content generator self-test
python3 cli.py build-pages --check            # Hand-authored page shell sync check
python3 -m unittest tests.test_page_shell     # Page shell & preload guard
python3 cli.py test                           # Full site-wide verification suite
```

For visual and interactive changes, also verify affected pages on desktop and mobile per `docs/rules/verification-rules.md`.

## Boundaries

### Always

- **Align first**: Read `README.md` (`Terminology`, `Repository Map`, and `文件分工` for which file owns what) and `docs/README.md` (`功能導覽`) to locate entrypoints and scope. When resuming work, read `HANDOFF.md` and reconcile against the user's latest request, `git status --short`, and current source.
- **Read contracts before editing**: Read the matching subsystem contract via `docs/README.md` and adjacent code; keep edits focused and reuse existing components, data flows, and design tokens.
- **Match site writing style**: Before drafting or heavily rewriting `notes/`, `writing/`, or `canvas/`, read `docs/guide/writing-guide.md` (`<draft>` scaffold & authoring principles), consult linked `docs/guide/` and `docs/specs/` contracts via `docs/README.md`, and inspect adjacent published articles' depth and flow—never expand an outline into a bulleted summary.
- **Keep docs coherent**: When editing docs, read surrounding context and the documentation rules via `docs/README.md`; after changes, follow the documentation sync workflow there.
- **Review before handoff**: Confirm diffs only include intended sources, required artifacts, and updated docs; report exact changes, checks run, and unverified areas. Summarize scope and checks in PR titles/descriptions.
- **Maintain handoff snapshot**: Update `HANDOFF.md` on pause, handoff, or substantive status changes (state `None` explicitly when nothing remains). Use short headings with `Background / Status / Open Issues / Next Steps` (+ `Blockers` if external), keeping only verified facts within `<= 2,000` tokens and `<= 6 KiB` UTF-8 (`tests/test_handoff.py`).

### Ask first

- Installing new dependencies, deleting data, pushing, or deploying unless already authorized.
- Ambiguous contracts or fixes crossing subsystem boundaries into broad refactors: report verified facts, concrete examples, and the smallest workable option first.

### Never

- Commit tokens, API keys, credentials, or URLs with sensitive parameters (`secret.txt` must stay in `.gitignore`).
- Commit third-party full-page dumps/embeds with unclear licensing or heavy external dependencies (e.g., bloated HTML exports / iframes).
- Hand-edit generated HTML, search indexes, `<!-- shell:navbar -->` / `<!-- shell:footer -->` blocks, static i18n `<title>` tags, or compiled bundles.
- Treat unassigned items in `TODO.md` or `REVIEW.md` as active work to resume.
- Store generated build outputs (e.g., search indexes) inside `core/`, or introduce parallel state or hard-coded palettes for local fixes.

## Documentation & Skills

This file delegates detail to two folders. No agent loads them automatically, so open them whenever a trigger below applies.

### `docs/`: read before acting in its area

| When | Read |
|---|---|
| Editing any subsystem | Its contract via `docs/README.md` (`功能導覽`) plus adjacent code; for `portals/`, also `portals/AGENTS.md` |
| Running a repo procedure (publish, import, sync, release) | The matching `docs/workflows/*-workflow.md`, step by step |
| Handoff, task tracking, automation, batch jobs, evals | `docs/agents/`: `guardrails.md`, `workflows.md`, `evals.md`, `provenance.md` (past pitfalls) |
| Writing `notes/`, `writing/`, `canvas/` | `docs/guide/writing-guide.md` (see Always) |

Folder roles: contracts (`specs/`, `rules/`), procedures (`workflows/`), judgment (`guide/`), fill-ins (`templates/`), rationale (`design/`), implementation notes (`tech/`), portable agent pack (`agents/`).

### `skills/`: check at the start of every non-trivial task

Skills are portable task procedures (`SKILL.md`, optional `references/`, `scripts/`, `assets/`). Not every agent discovers them, so list their triggers yourself:

```bash
grep -H '^description:' skills/*/SKILL.md
```

When a description's `Use when ...` matches the task, read that `SKILL.md` in full and follow it, opening its `references/` as it directs. Repo-specific procedures never go here; put them in `docs/workflows/` (placement rules in `docs/README.md`).

## Repo-wide non-regression invariants

- **SSOT & search index**: `search/indexer.py` deterministically compiles `notes/`, `writing/`, and `canvas/` into `search/search-index.json` and `search/search-index.js` (`window.SITE_SEARCH_INDEX`). Search and browse entrypoints read only the index (never maintain a second tags/summary/related store); nested content folders (`notes/**/<slug>.html`) and `file://` index loading must continue working.
- **Page shell & load order**:
  - `pages/_shared/` is the sole SSOT for shared site chrome (`tools/content_styles/_shared/` stays limited to content generation partials). Hand-authored pages are assembled via `cli.py build-pages` with static `<title>` derived from `i18n/` `title.en` via `data-i18n-page` (`tests/test_page_shell.py`).
  - First-paint Theme/Palette classes are applied only by `core/theme-preload.js`, loaded via `<script src>` before the first stylesheet—no inline copies (`tests/test_page_shell.py`).
  - Shared runtime scripts load sequentially as classic `<script>` tags (`core/site/NN-*.js`) listed solely in `pages/_shared/runtime.html`; top-level declarations must be defined before use without cross-file hoisting (`tests/js/runtime_smoke.cjs`, `tests/test_page_shell.py`).

- **Entrypoints & preference state**: `Labs` hosts prototypes and reusable resources; `Portals` routes both in-repo realms (`portals/realms/`, e.g. Garden) and portals to other repos (e.g. Pensieve, now its own GitHub Pages site), all registered solely in `data/Portals/portals.json`; FAB reaches Portals/Labs. Toolkit categories live solely in `data/Toolkit/toolkit.json`, and the Ludwig passphrase toggles Grimoire copy and reveals cipher-only portals (Pensieve). Language/Theme/Palette remain client-side (`localStorage`) with backward-compatible legacy aliases.
- **Minimal toolchain & asset layering**: Core workflows (authoring/updating content and indexing) run on Python stdlib without backend/DB dependencies. Cross-page assets live in `assets/`; subsystem build outputs must never couple back into `core/`.
- **Generated artifact whitelist**: Gitignore non-essential build outputs (e.g., `portals/realms/garden/_floral_dist/`). Whitelisted committed artifacts are strictly: `search/search-index.json`, `search/search-index.js`, `portals/realms/garden/floral-assets/`, and `portals/assets/`.
- **Reference examples**: Follow `data/Skills/skills.json` + `assets/js/about-skills.js` for homepage JSON rendering, `pages/_shared/` + `tests/test_page_shell.py` for page shells, and reuse existing API/service clients instead of duplicating fetch logic in UI code.

## Engineering discipline & tracking

- **Turn repeated mistakes into executable constraints**: On recurring regressions or review feedback, isolate the root cause and repro, tighten data flows/APIs/module boundaries, and add automated tests; reserve prose rules in `AGENTS.md` or subsystem contracts for judgments that cannot be checked reliably.
- **Targeted exploration & tech-debt control**: Avoid reading the entire repo unnecessarily; narrow scope via `docs/README.md` and adjacent code, then sync affected docs afterward. Flag overly coupled code (`big ball of mud` / `god object`) with reproducible issues and split proposals.
- **Documentation ownership**: `README.md` (`文件分工`) is the only full map of which file owns what; elsewhere, link to it in one line. Never duplicate file-by-file maps or backlogs; update `docs/README.md` when its routing or documentation responsibilities change and `README.md` Repository Map only when folder responsibility changes.
- **Task lifecycle**: Record agreed tasks in `TODO.md` using checkboxes with scope, expected behavior, and acceptance criteria (`交付條件`); once implemented and ready for review, move to `REVIEW.md` (top-level `[ ]` pending review, completed sub-steps may stay `[x]`, plus summary, verification proof, and review focus); remove after author confirmation and file follow-ups as new `TODO.md` tasks.
