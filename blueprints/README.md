# Blueprints

Reusable feature blueprints. Each one describes what to build, independent of any programming language, and may include implementations in one or more languages.

## Related

- [../README.md](../README.md): project terminology, Repository Map, and file ownership.
- [../skills/README.md](../skills/README.md): procedures that teach an agent how to get something done.
- [DESCRIPTION.md template](../data/Toolkit/resources/description-template.md): start here when adding a Blueprint.

## Where things go

- Describes a feature to build that several projects can use → `blueprints/`.
- Describes how to get something done → `skills/`.
- A spec that only makes sense in Ludwigia → `docs/specs/`.

## Structure

```text
blueprints/<name>/
├── DESCRIPTION.md        the only spec: features, interface, safety boundaries, cases, watchouts
└── implementations/      optional; one folder per language
    └── <language>/
```

- `DESCRIPTION.md` is the source of truth. When an implementation disagrees with it, decide which one is right, then fix both together.
- Features are either Mandatory (every implementation has them) or Optional (off by default; a project turns on what it needs).
- Cases live in `DESCRIPTION.md`, and implementations in every language are accepted against the same cases.
- Frontmatter, Watchouts, and Field Notes follow the Orbit Playbook format, so the two can reference each other.
- Write everything in English, including code comments and default messages, so there is one language to maintain and the layout stays consistent. Keep other languages only as data the feature needs, such as stopwords or test input. In Markdown, put that data in code formatting; a test checks this.

## Index

- **Display**
  - [markdown-viewer](markdown-viewer/DESCRIPTION.md): shows Markdown, LaTeX, tables, code, images, SVG, and HTML, with optional highlighting and editing. Includes a TypeScript implementation.

- **Search** (same input, output, and tokenizer, so they are interchangeable; to choose, see [bm25-search](bm25-search/DESCRIPTION.md#which-one-to-choose))
  - [bm25-search](bm25-search/DESCRIPTION.md): finds the most relevant sections by keyword. Includes a Python implementation.
  - [tfidf-search](tfidf-search/DESCRIPTION.md): compares how similar two pieces of content are. Includes a Python implementation.
  - [hybrid-search](hybrid-search/DESCRIPTION.md): combines BM25 with semantic vectors. Includes a Python implementation; the project supplies the embedding model.

- **AI**
  - [three-track-ai](three-track-ai/DESCRIPTION.md): runs one AI feature by copied prompt, local model, or cloud API. Spec only.

- **Passwords** (same rules and safety core; to choose, see [login](login/DESCRIPTION.md#which-one-to-choose))
  - [login](login/DESCRIPTION.md): several accounts, each with a name and a password. Includes a Python server part and a TypeScript page.
  - [unlock](unlock/DESCRIPTION.md): one password opens an app with a single owner. Includes a Python server part and a TypeScript page.

- **Checks**
  - [docs-checker](docs-checker/DESCRIPTION.md): checks documentation links, template leftovers, sizes, and task lists. Includes a Python implementation.

After adding or removing files, update the file list in `data/Toolkit/toolkit.json`; every Blueprint appears in the Toolkit.

The three search blueprints each carry an identical `search_text.py`, so any folder can be copied and used alone. Change all copies together; a test checks that they match.

Login and unlock share `auth_core.py`, `auth_http.py`, `aes_gcm.py`, `core_cases.py`, `page.ts`, and `page.css` in the same way.
