# Docs

> (Template note — remove before saving `docs/README.md`: Replace bracketed placeholders with project facts. Keep the classification table and placement rules unless the project deliberately differs; fill the feature navigation with real folders and starting documents. Root files and their responsibilities are mapped only in the root `README.md` (Documentation ownership); link there instead of repeating them.)

> (Adoption note — remove after setup: Download the Toolkit folder ZIP and extract its `docs/` directory into the project, or save selected files individually using the displayed paths. The root `README.md` and `AGENTS.md` are separate Toolkit templates or existing project files; adapt them first. Fill in project facts, commands and contracts, and remove or replace links to files your project does not use. Rename or omit example skeletons as appropriate. Verify links and run your project's checks before adopting the result.)

This page maps `docs/` by purpose and routes each feature to its starting documents. Terminology, folder responsibilities, and what each root file owns live in the root `README.md`. This page is not a file-by-file index.

## Related

- `../README.md`: terminology, repository map, and the full documentation-ownership map.
- `../AGENTS.md`: agent instructions and repo-wide non-regression invariants.
- `../skills/`: portable task procedures, if the project maintains any.

## Find by task

- Before editing project docs: read `rules/documentation-rules.md` and the surrounding context of affected docs.
- After a change that affects behavior, interfaces, data, workflows, or docs: follow `workflows/documentation-sync-workflow.md`.
- Before changing a feature or subsystem: read its contract via the feature navigation below.
- For repo procedures, check `workflows/`; if this project maintains portable skills, link to its skill entry point here.
- For handoff, task tracking, automation, batch jobs, and evals: read `agents/` (`guardrails.md`, `workflows.md`, `evals.md`, `provenance.md`).

> (Template note — remove before saving: This list is the project's only task-to-document routing. `AGENTS.md` sends every agent here instead of keeping its own table, so add one line here whenever a new document needs a trigger.)

## Feature navigation

| Feature / scope | Main folders | Start reading |
| --- | --- | --- |
| [Feature A] | `[folder/]` | `[specs/feature-a-spec.md]`, `[rules/feature-a-rules.md]` |
| [Feature B] | `[folder/]` | `[workflows/feature-b-workflow.md]`, `[guide/feature-b-guide.md]` |

## Classification & placement rules

`docs/` is classified by the question a document answers and whether readers must follow it, never by author or audience.

| Folder | Answers | Binding | Examples |
| --- | --- | --- | --- |
| `specs/` | How the system works exactly: architecture, schema, data flow, behavior | Descriptive; authoritative | parser, metadata, layout specs |
| `rules/` | What must not regress; what to verify before delivery | Must follow | subsystem contracts, non-regression rules, verification rules, documentation rules |
| `workflows/` | How to do one repo task end to end, in order | Follow the steps | publishing, sync, release |
| `guide/` | Knowledge for judgment: principles, impact maps, maintenance and troubleshooting notes | Apply with judgment | writing, testing, theming guides |
| `templates/` | Fill-in templates used inside this repo | Optional; results still follow contracts | article templates |
| `design/` | Why it was designed this way: principles, trade-offs, decisions, evolution | Explains; not binding | per-feature design docs, design principles, design journal |
| `tech/` | Which technologies are used and how they are implemented now | Descriptive | tech stack, performance records |
| `agents/` | Portable agent guardrails, Evals, workflows, failure log | Per file | the one exception folder; see below |
| `miscellaneous/` | Current reference material that fits no folder above yet | Not binding | asset source lists; add a route in this index |
| `local/` | Private or machine-only notes and drafts | Not binding; ignored by Git, and committed docs never link here | — |

Placement rules:

- **Procedure vs knowledge vs condition**: a fixed end-to-end sequence goes to `workflows/`; judgment principles and impact maps go to `guide/`; conditions the result must satisfy go to `specs/` or `rules/`. Workflows and guides link to specs instead of copying schemas.
- **Spec vs rules**: definitions live only in `specs/` (one topic spec per topic; an umbrella system spec only gives the overview and links). Each rule states what must not regress and links to the spec section for details.
- **Workflow vs skill**: decided by portability, not by attachments. Portable, independently triggerable tasks may go to the project’s skills directory if it has one; repo-only procedures go to `workflows/`. One procedure has one home.
- **No `plan/` or `archive/`**: a large initiative gets one design document (`design/`, roadmaps included) for its direction and trade-offs, while its steps live in `TODO.md` as a parent item with nested sub-items that links back to it; no parallel backlog. Delete outdated documents and rely on git history, recording decisions worth keeping in `design/`; kept-but-stale files show up in searches and get mistaken for current rules. Current content with no category yet goes to `miscellaneous/` with a route added here.
- **Requirement vs origin**: the requirement lives in `rules/` or `guide/`; how it came about lives in `design/`, linked both ways.
- **Templates**: `templates/` holds this repo's own templates only. Templates distributed to other repos live in [the distribution location], outside `docs/` if `docs/` is not deployed.
- **`local/` stays out of Git**: private notes, internal material, and unsettled plans go here, with `/docs/local/` in the root `.gitignore`. It is missing from clones and new worktrees and has no Git backup, so anything the project or its agents rely on belongs in another folder. Committed docs never link to it.
- **`agents/` exception**: it mirrors a portable template pack whose content is reusable across repos, so it stays a separate folder; each file still maps to a purpose (guardrails = rules, workflows = workflow, evals = acceptance, provenance = record). Link to `AGENTS.md` and `rules/` instead of repeating them.

## Maintenance

- Update only documents actually affected; do not maintain a file-by-file index.
- Update this page when routing or classification changes; update the root `README.md` Repository Map only when a folder's responsibility changes.
- Use kebab-case. File names carry their category suffix (`README.md` excepted): `-spec.md`, `-rules.md`, `-workflow.md`, `-guide.md`, `-templates.md`, `-design.md`; cross-topic design docs may start with `design-` instead. `tech/` has no suffix; `agents/` names follow the template pack.
