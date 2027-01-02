# Skills

Operating procedures (Skills) for people and AI assistants. Each Skill describes one repeatable workflow so that inputs and outputs stay consistent and reliable. **Portable skills only**: usable in other repos and triggered on their own. Procedures that only make sense in Ludwigia go in `docs/workflows/` (see the placement rules in [docs/README.md](../docs/README.md)). Having `references/`, `scripts/`, or `assets/` does not change where a skill belongs. The Labs Toolkit reads these `SKILL.md` files directly; its catalog text and source credits live in `data/Toolkit/toolkit.json`, so do not keep a second copy here. Pick the skill that fits below, then read its `SKILL.md`; for content contracts and project docs, start from [docs/README.md](../docs/README.md).

## Folder standard

Each Skill is its own folder and follows the Agent Skills standard:

- Entry point: always `SKILL.md` in capitals, starting with YAML frontmatter:
    - `name`: kebab-case, the same as the folder name.
    - `description`: one passage that says what the skill does, then when to trigger it with `Use when ...`.
- Body: one `# Title` after the frontmatter, then an opening paragraph stating the goal; organize the remaining sections as the workflow needs.
- Language: write everything in English, including references, so there is one language to maintain and the layout stays consistent. Skills still answer in the user's language. In Markdown, put any text that must stay in another language in code formatting; a test checks this.
- Optional resources: `scripts/` (validation or automation), `references/` (rubrics, lookup tables, detailed specs), `assets/` (templates), `examples/` (worked examples), `agents/openai.yaml` (Codex interface settings).

## Ludwigia Skills

Original to this site. `core/search-core.js` (SearchCore) defines search and filter semantics; for the content data flow (Notes/Writing/Canvas → indexer → Search/Garden), see the root `README.md`.

- [article-structure-extractor](./article-structure-extractor/SKILL.md): reverse-engineers a good article into its skeleton, the purpose and details of each section, and a reusable template.
- [article-structure-writer](./article-structure-writer/SKILL.md): turns a given structure, per-section details, and material into a full article.
- [humanizer](./humanizer/SKILL.md): reviews a finished draft for formulaic wording while protecting evidence, voice and the pauses readers need.
- [nus-soc-slurm](./nus-soc-slurm/SKILL.md): submits, monitors, and troubleshoots GPU jobs on the NUS SoC Slurm cluster, including node failures, exchanging logs through Git, and running several jobs at once.
- [note-builder](./note-builder/SKILL.md): turns sources into study notes, uses Humanizer for wording and checks the result against the originals.
- [omission-check](./omission-check/SKILL.md): has a fresh subagent compare a condensed note with its source and quote what was lost or changed.
- [pattern-refactor](./pattern-refactor/SKILL.md): compares code with all 23 Gang of Four design patterns, proves which problems are real, and refactors one at a time.
- [task-orchestrator](./task-orchestrator/SKILL.md): orchestrates within one session: sets a contract, splits a large task into a dependency graph, dispatches subagents in parallel, and integrates after checking the evidence itself.

## Imported Skills

Imported from [lennoxsaint/Skills](https://github.com/lennoxsaint/Skills), with the body text kept as upstream unless noted. Names were changed throughout to match their purpose: folders, `name`, titles, the invocation name in `agents/openai.yaml`, cross-references between skills, and the scripts' state folders and environment variables. The upstream name and source link are in parentheses. Upstream is under the MIT License; see [NOTICE-lennoxsaint-skills.md](./NOTICE-lennoxsaint-skills.md) for the copyright notice.

- [adversarial-review](./adversarial-review/SKILL.md): independent red-team review (upstream: [adversarial-review](https://github.com/lennoxsaint/Skills/tree/main/adversarial-review)).
- [benchmark-climb](./benchmark-climb/SKILL.md): builds a locked question set from real data and climbs the score (upstream: [hill-climb](https://github.com/lennoxsaint/Skills/tree/main/hill-climb)).
- [bounded-goal-planner](./bounded-goal-planner/SKILL.md): turns a plan into a bounded goal for autonomous work (upstream: [goal](https://github.com/lennoxsaint/Skills/tree/main/goal)).
- [council-review](./council-review/SKILL.md): three fresh subagents review the same version from different angles, and can prepare it to one step before it goes out. Rewritten here from two upstream skills ([council](https://github.com/lennoxsaint/Skills/tree/main/council) and [ship-ready](https://github.com/lennoxsaint/Skills/tree/main/ship-ready)).
- [cost-audit](./cost-audit/SKILL.md): audits subscriptions and cloud usage (upstream: [save-10-percent](https://github.com/lennoxsaint/Skills/tree/main/save-10-percent)).
- [email-triage](./email-triage/SKILL.md): sorts email safely and drafts replies (upstream: [email-triage-pro](https://github.com/lennoxsaint/Skills/tree/main/email-triage-pro)).
- [high-stakes-task](./high-stakes-task/SKILL.md): drives high-effort tasks, accepted by outside reviewers (upstream: [ambitious](https://github.com/lennoxsaint/Skills/tree/main/ambitious)).
- [session-orchestrator](./session-orchestrator/SKILL.md): coordinates existing Claude Code sessions until they finish (upstream: [claude-conductor](https://github.com/lennoxsaint/Skills/tree/main/claude-conductor)).
- [strategy-evaluator](./strategy-evaluator/SKILL.md): compares options and challenges blind spots (upstream: [strategy-prompt](https://github.com/lennoxsaint/Skills/tree/main/strategy-prompt)).
- [verify-and-complete](./verify-and-complete/SKILL.md): task acceptance and proof of delivery (upstream: [finish-work](https://github.com/lennoxsaint/Skills/tree/main/finish-work)).
