# AGENTS

## Project Context

Ludwigia is a multilingual static site for publishing, discovery and reusable tools. Edit authored sources and rebuild derived assets. Personal material belongs outside the public site. Root limit: 12 KiB UTF-8 (`tests/test_handoff.py`).

## Getting Started

- **Enter through the indexes first (unconditional)**: before any non-trivial task, do both steps in Documentation & Skills (`docs/README.md` routes, `skills/` triggers) and read `README.md` (Terminology, Repository Map, Documentation ownership). When resuming work, read `HANDOFF.md` and reconcile it against the user's latest request, `git status --short`, and current source.
- **Read contracts before editing**: Read the matching subsystem contract via `docs/README.md` and adjacent code; keep edits focused and reuse existing components, data flows, and design tokens.
- **Retrieve before reasoning**: before answering a question about this repo or starting work that depends on what it already knows, find and read the relevant passages first per `docs/workflows/knowledge-retrieval-workflow.md` (index, then search in both languages), cite `path:line`, and say what was not found. Skip it for trivial edits or content already read in this conversation.

## Commands

Run the smallest relevant check first; run the full gate before handoff or cross-module changes (do not confuse example-project `tsc`/`vitest` commands with this repo):

```bash
python3 -m unittest tests.test_toolkit_data   # Adjacent Python unit tests (swap module by change)
python3 tools/create_content.py --self-test   # Content generator self-test
python3 cli.py build-pages --check            # Hand-authored page shell sync check
python3 -m unittest tests.test_page_shell     # Page shell & preload guard
python3 tools/check_docs.py                   # Doc links, template leftovers, AGENTS/HANDOFF size, TODO nesting
python3 cli.py test                           # Full site-wide verification suite
```

For visual and interactive changes, also verify affected pages on desktop and mobile per `docs/rules/verification-rules.md`.

## Project-Specific Instructions

- For Labs resources, register the canonical source in `data/Toolkit/toolkit.json`. Verify discovery, preview and download against the source.
- **Match site writing style**: Before drafting or heavily rewriting `notes/`, `writing/`, or `canvas/`, read `docs/guide/writing-guide.md` (`<draft>` scaffold & authoring principles), consult linked `docs/guide/` and `docs/specs/` contracts via `docs/README.md`, and inspect adjacent published articles' depth and flow—never expand an outline into a bulleted summary.

## Boundaries

### Always

- **Keep docs coherent**: When editing docs, read surrounding context and the documentation rules via `docs/README.md`; after changes, follow the documentation sync workflow there.
- **Keep personal content out of public repos**: write to this repo only what any visitor or cloner can see or use. The user's own preferences, drafts, internal material, and progress go to the related project's private Vault (sibling `../<Project>-Vault`, e.g. diary drafts to `../Vellichor-Vault`); with no matching Vault, use the Git-ignored `docs/local/`. When unsure, treat it as personal.

### Ask first

- Installing new dependencies, deleting data, pushing, or deploying unless already authorized.
- Ambiguous contracts or fixes crossing subsystem boundaries into broad refactors: report verified facts, concrete examples, and the smallest workable option first.

### Never

- Commit tokens, API keys, credentials, or URLs with sensitive parameters (`secret.txt` must stay in `.gitignore`).
- Commit third-party full-page dumps/embeds with unclear licensing or heavy external dependencies (e.g., bloated HTML exports / iframes).
- Hand-edit generated HTML, search indexes, `<!-- shell:navbar -->` / `<!-- shell:footer -->` blocks, static i18n `<title>` tags, or compiled bundles.
- Treat unassigned items in `TODO.md` or `REVIEW.md` as active work to resume.
- Store generated build outputs (e.g., search indexes) inside `core/`, or introduce parallel state or hard-coded palettes for local fixes.

## Non-Regression Invariants

- **SSOT & search index**: `search/indexer.py` deterministically compiles `notes/`, `writing/`, and `canvas/` into `search/search-index.json` and `search/search-index.js` (`window.SITE_SEARCH_INDEX`). Search and browse entrypoints read only the index (never maintain a second tags/summary/related store); nested content folders (`notes/**/<slug>.html`) and `file://` index loading must continue working.
- **Page shell & load order**:
  - `pages/_shared/` is the sole SSOT for shared site chrome (`tools/content_styles/_shared/` stays limited to content generation partials). Hand-authored pages are assembled via `cli.py build-pages` with static `<title>` derived from `i18n/` `title.en` via `data-i18n-page` (`tests/test_page_shell.py`).
  - First-paint Theme/Palette classes are applied only by `core/theme-preload.js`, loaded via `<script src>` before the first stylesheet—no inline copies (`tests/test_page_shell.py`).
  - Shared runtime scripts load sequentially as classic `<script>` tags (`core/site/NN-*.js`) listed solely in `pages/_shared/runtime.html`; top-level declarations must be defined before use without cross-file hoisting (`tests/js/runtime_smoke.cjs`, `tests/test_page_shell.py`).

- **Entrypoints & preference state**: `Labs` hosts prototypes and reusable resources; `Portals` routes both in-repo realms (`portals/realms/`, e.g. Garden) and portals to other repos (e.g. Pensieve, now its own GitHub Pages site), all registered solely in `data/Portals/portals.json`; FAB reaches Portals/Labs. Toolkit categories live solely in `data/Toolkit/toolkit.json`, and the Ludwig passphrase toggles Grimoire copy and reveals cipher-only portals (Pensieve). Language/Theme/Palette remain client-side (`localStorage`) with backward-compatible legacy aliases.
- **Minimal toolchain & asset layering**: Core workflows (authoring/updating content and indexing) run on Python stdlib without backend/DB dependencies. Cross-page assets live in `assets/`; subsystem build outputs must never couple back into `core/`.
- **Generated artifact whitelist**: Gitignore non-essential build outputs (e.g., `portals/realms/garden/_floral_dist/`). Whitelisted committed artifacts are strictly: `search/search-index.json`, `search/search-index.js`, `portals/realms/garden/floral-assets/`, and `portals/assets/`.
- **Reference examples**: Follow `data/Skills/skills.json` + `assets/js/about-skills.js` for homepage JSON rendering, `pages/_shared/` + `tests/test_page_shell.py` for page shells, and reuse existing API/service clients instead of duplicating fetch logic in UI code.

## Documentation & Skills

This file holds no task-to-document routes: they live in one place so they can grow without growing this file. No agent loads these folders automatically, so before any non-trivial task:

1. **`docs/`**: read `docs/README.md` and open every document it routes the task to. To add a route, edit `docs/README.md`, not this file.
2. **`skills/`**: list triggers with `grep -H '^description:' skills/*/SKILL.md`; when a description's `Use when ...` matches, read that `SKILL.md` in full and follow it, opening its `references/` as it directs. A new skill needs no route anywhere else.

Repo-specific procedures go in `docs/workflows/`; portable, self-contained ones go in `skills/` (placement rules in `docs/README.md`).

- **Capture repeated procedures**: When a similar procedure is performed a second time, check existing workflows and skills first. Reuse or improve the existing home; otherwise document a repo-specific procedure in `docs/workflows/`, or create a portable, independently triggerable skill in `skills/`. Record its trigger, inputs, steps, verification, and boundaries; route it through the existing index. Keep repo-wide invariants and permission boundaries in `AGENTS.md`, and automate deterministic checks where practical.
- **Ask about repeated corrections**: When the user gives the same correction a second time, or the same habit shows up twice, ask whether to make it a rule. Write it only after they agree, in the narrowest place it applies.

- **Turn repeated mistakes into executable constraints**: On recurring regressions or review feedback, isolate the root cause and repro, tighten data flows/APIs/module boundaries, and add automated tests; reserve prose rules in `AGENTS.md` or subsystem contracts for judgments that cannot be checked reliably.
- **Targeted exploration & tech-debt control**: Avoid reading the entire repo unnecessarily; narrow scope via `docs/README.md` and adjacent code, then sync affected docs afterward. Flag overly coupled code (`big ball of mud` / `god object`) with reproducible issues and split proposals.
- **Documentation ownership**: `README.md` (`文件分工`) is the only full map of which file owns what; elsewhere, link to it in one line. Never duplicate file-by-file maps or backlogs; update `docs/README.md` when its routing or documentation responsibilities change and `README.md` Repository Map only when folder responsibility changes.

## Verification & Handoff

- **Review before handoff**: Confirm diffs only include intended sources, required artifacts, and updated docs; report exact changes, checks run, and unverified areas. Summarize scope and checks in PR titles/descriptions.
- **Maintain handoff snapshot**: Update `HANDOFF.md` on pause, handoff, or substantive status changes (state `None` explicitly when nothing remains). Use short headings with `Background / Status / Open Issues / Next Steps` (+ `Blockers` if external), keeping only verified facts within `<= 2,000` tokens and `<= 6 KiB` UTF-8 (`tests/test_handoff.py`).
- **Task lifecycle**: Record agreed tasks in `TODO.md` as `T-NNN` checkboxes with context, scope, acceptance (`驗收`), and deliverables (`交付內容`) per its header; once implemented and ready for review, move the whole entry to `REVIEW.md` with the same id (top-level `[ ]` pending review, deliverables ticked with what was delivered, plus verification (`驗證`) and review focus (`請確認`)); remove after author confirmation and file follow-ups as new `TODO.md` tasks.
