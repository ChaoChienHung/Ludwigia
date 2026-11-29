# AGENTS

Root instructions and **site-wide non-regression invariants** for **Ludwigia** (`12 KiB` UTF-8 limit enforced by `tests/test_handoff.py`; design rationale in `docs/design/design.md` §17). Subsystem rules live in the delegated contracts below; shared terminology, workflows, and Repository Map live in `README.md`; feature routing lives in `docs/README.md`.

## Commands

Run the smallest relevant check first; run the full gate before handoff or cross-module changes (do not confuse example-project `tsc`/`vitest` commands with this repo):

```bash
python3 -m unittest tests.test_toolkit_data   # Adjacent Python unit tests (swap module by change)
python3 tools/create_content.py --self-test   # Content generator self-test
python3 cli.py build-pages --check            # Hand-authored page shell sync check
python3 -m unittest tests.test_page_shell     # Page shell & preload guard
python3 cli.py build-pensieve --check         # Pensieve character cache sync check
python3 cli.py test                           # Full site-wide verification suite
```

For visual and interactive changes, also verify affected pages on desktop and mobile per `docs/rules/checklist.md`.

## Boundaries

### Always

- **Align first**: Read `README.md` (`Terminology` and `Repository Map`) and `docs/README.md` (`功能導覽`) to locate entrypoints and scope. When resuming work, read `HANDOFF.md` and reconcile against the user's latest request, `git status --short`, and current source.
- **Read contracts before editing**: Read the matching subsystem contract below and adjacent code; keep edits focused and reuse existing components, data flows, and design tokens.
- **Match site writing style**: Before drafting or heavily rewriting `notes/`, `writing/`, or `canvas/`, read `docs/author/writing-notes.md` (`<draft>` scaffold & authoring principles), consult linked `docs/guide/` and `docs/specs/` contracts via `docs/README.md`, and inspect adjacent published articles' depth and flow—never expand an outline into a bulleted summary.
- **Keep docs coherent**: When editing any doc (`README.md`, `AGENTS.md`, `HANDOFF.md`, specs), read surrounding context to avoid contradictions, duplication, or local-attach patches.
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

## On-demand subsystem contracts

Read the matching contract before editing files in that area rather than duplicating subsystem rules here:

| Subsystem | Scope | Contract |
| --- | --- | --- |
| Content & Search | `notes/`, `writing/`, `canvas/`, `tools/create_content.py`, `tools/translate_content.py`, `search/indexer.py` (metadata, tags, syntax, scaffolds, Markdown) | `docs/rules/content-authoring-contracts.md` |
| UI, Data & i18n | `data/` (Timeline, Skills, Credentials), `assets/css/`, `i18n/`, themes, palettes, reading mode, settings, responsive & mobile IA | `docs/rules/ui-and-data-contracts.md` |
| Portals | `portals/` (Portals hub, Digital Garden, Pensieve 2.5D geometry, perf & character data) | `portals/AGENTS.md` |
| Agent Engineering | Tool-agnostic guardrails, provenance logs, evals & workflows | `docs/agents/` (`guardrails.md`, `provenance.md`, `evals.md`, `workflows.md`) |
| Feature Navigation | All other feature specs, design rationale & implementation scopes | `docs/README.md` |

## Site-wide non-regression invariants

- **SSOT & search index**: `search/indexer.py` deterministically compiles `notes/`, `writing/`, and `canvas/` into `search/search-index.json` and `search/search-index.js` (`window.SITE_SEARCH_INDEX`). Search and browse entrypoints read only the index (never maintain a second tags/summary/related store); nested content folders (`notes/**/<slug>.html`) and `file://` index loading must continue working.
- **Page shell & load order**:
  - `pages/_shared/` is the sole SSOT for shared site chrome (`tools/content_styles/_shared/` stays limited to content generation partials). Hand-authored pages are assembled via `cli.py build-pages` with static `<title>` derived from `i18n/` `title.en` via `data-i18n-page` (`tests/test_page_shell.py`).
  - First-paint Theme/Palette classes are applied only by `core/theme-preload.js`, loaded via `<script src>` before the first stylesheet—no inline copies (`tests/test_page_shell.py`).
  - Shared runtime scripts load sequentially as classic `<script>` tags (`core/site/NN-*.js`) listed solely in `pages/_shared/runtime.html`; top-level declarations must be defined before use without cross-file hoisting (`tests/js/runtime_smoke.cjs`, `tests/test_page_shell.py`).
- **Entrypoints & preference state**: `Labs` hosts prototypes and reusable resources; `Portals` routes Garden/Pensieve realms; FAB reaches Portals/Labs. Toolkit categories live solely in `data/Toolkit/toolkit.json`, and the Ludwig passphrase only toggles Grimoire copy. Language/Theme/Palette remain client-side (`localStorage`) with backward-compatible legacy aliases.
- **Minimal toolchain & asset layering**: Core workflows (authoring/updating content and indexing) run on Python stdlib without backend/DB dependencies. Cross-page assets live in `assets/`; subsystem build outputs must never couple back into `core/`.
- **Generated artifact whitelist**: Gitignore non-essential build outputs (e.g., `portals/realms/garden/_floral_dist/`). Whitelisted committed artifacts are strictly: `search/search-index.json`, `search/search-index.js`, `portals/realms/garden/floral-assets/`, `portals/assets/`, and `portals/realms/pensieve/data/characters.json`.
- **Reference examples**: Follow `data/Skills/skills.json` + `assets/js/about-skills.js` for homepage JSON rendering, `pages/_shared/` + `tests/test_page_shell.py` for page shells, and reuse existing API/service clients instead of duplicating fetch logic in UI code.

## Engineering discipline & tracking

- **Turn repeated mistakes into executable constraints**: On recurring regressions or review feedback, isolate the root cause and repro, tighten data flows/APIs/module boundaries, and add automated tests; reserve prose rules in `AGENTS.md` or subsystem contracts for judgments that cannot be checked reliably.
- **Targeted exploration & tech-debt control**: Avoid reading the entire repo unnecessarily; narrow scope via `docs/README.md` and adjacent code, then sync affected docs afterward. Flag overly coupled code (`big ball of mud` / `god object`) with reproducible issues and split proposals.
- **Documentation ownership**: `README.md` (terminology, map, workflows), `docs/README.md` (feature navigation), `AGENTS.md` + delegated contracts (hard invariants), `HANDOFF.md` (stopping point), `TODO.md` (backlog), `REVIEW.md` (awaiting sign-off). Never duplicate file-by-file maps or backlogs; update `docs/README.md` only when feature ownership changes and `README.md` Repository Map only when folder responsibility changes.
- **Task lifecycle**: Record agreed tasks in `TODO.md` using checkboxes with scope, expected behavior, and acceptance criteria (`交付條件`); once implemented and ready for review, move to `REVIEW.md` (top-level `[ ]` pending review, completed sub-steps may stay `[x]`, plus summary, verification proof, and review focus); remove after author confirmation and file follow-ups as new `TODO.md` tasks.
