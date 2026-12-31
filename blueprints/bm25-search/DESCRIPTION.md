---
id: bm25-search
title: BM25 Search
when: You need to find the most relevant sections in a set of Markdown files by keyword, offline
status: draft
tags: [search, bm25, markdown]
created: 2026-12-25
updated: 2026-12-26
---

# BM25 Search

Finds the sections most relevant to a question in a set of Markdown files and returns the file and line number. People can use it to find documents, and agents can search first and then read only the sections they need.

It runs fully offline and needs no model, index file, or database. [TF-IDF Search](../tfidf-search/DESCRIPTION.md) and [Hybrid Search](../hybrid-search/DESCRIPTION.md) use the same section splitting, tokenizer, interface, and output; the shared rules are written here.

## Which one to choose

| Situation | Choose |
| --- | --- |
| Finding documents, terms, function names, or error messages; adding search for the first time | BM25 |
| Comparing how similar two pieces of content are, such as "related articles" or duplicates | TF-IDF |
| Questions often use different words from the documents, and an embedding model is already available | Hybrid |

## Scope

- **Does**: read Markdown, split it into sections, tokenize, rank, and provide a command line.
- **Does not**:
  - Generate answers with a model. It only finds the original text.
  - Read PDFs, web pages, or databases; the project converts them to Markdown or a list of sections first.
  - Provide a search UI.

## Features

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | Section splitting | Each heading starts a section; content before the first heading is its own section; `#` inside a code block is not a heading; empty sections are skipped |
| M2 | Tokenizing | Both Chinese and English are searchable; see "Tokenizing" below |
| M3 | BM25 ranking | Rare words matter more than common ones; words in the document title and section heading weigh more |
| M4 | Several phrasings | One search accepts several phrasings, such as one in Chinese and one in English; each is ranked separately, then merged |
| M5 | Results | Each result has the file and line, document title, section heading, score, and snippet; one file shows at most a fixed number of sections |
| M6 | Command line | Human-readable by default; `--json` for programs and agents; invalid arguments print the reason and exit non-zero |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | Default search scope | The same folders are searched every time | Place `search.json` next to the program, containing `{"paths": ["../docs"]}`; paths are relative to that file; missing paths are skipped with a notice |
| O2 | Put some files first | One kind of file should lead when it fits about as well as the others | Add `"boost": {"type": {"synthesis": 1.2}}` to `search.json`: scores of files with `type: synthesis` in their frontmatter are multiplied by 1.2. Try a few factors on real questions; a large one hides better matches. With Hybrid Search the merged scores are close together, so use a factor near 1 |

**Tokenizing (M2)**:

1. Normalize full-width and half-width characters, then lowercase.
2. For English and numbers, each run of characters is one word; drop single characters and strip a regular plural `s`.
3. Split Chinese, Japanese, and Korean into pairs of adjacent characters: `負採樣` becomes `負採` and `採樣`.
4. Ignore common function words in the question, unless the whole question consists of them.

## Interface

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `queries` | in | yes | One or more phrasings; all blank is an error |
| `targets` | in | no | Files or folders; falls back to `search.json`, then to the current folder |
| `limit` | in | no | Maximum number of results, default 8 |
| `per_file` | in | no | Maximum sections per file, default 2 |
| `results` | out | yes | A list of `location`, `title`, `heading`, `score`, and `snippet`; an empty list when nothing matches |

Scores only compare results within one search. They cannot be compared across searches and are not a probability of being correct.

When embedded in a program, the engine takes a list of sections and provides `search(query)`, which returns `{id, score}` from high to low. The engines of the three blueprints are interchangeable.

## How it works

1. **Read**: folders → list of Markdown files.
2. **Split**: file → sections, whose `id` is `file:line`.
3. **Count**: words per section; add 2 for a word in the document title and 3 for one in the section heading.
4. **Score**: sum the score of each query word, with `k1 = 1.5` and `b = 0.75`.

   ```text
   idf   = ln(1 + (sections - sections with the word + 0.5) / (sections with the word + 0.5))
   score = idf × count × (k1 + 1) / (count + k1 × (1 - b + b × section length / average length))
   ```

5. **Merge**: with several phrasings, a section's score is the sum of `1 / (60 + rank)` over the rankings (Reciprocal Rank Fusion).
6. **Output**: limit the sections per file, then take the top results.

Files are read again on every run, so results are never stale. A few hundred documents usually take under a second; consider a stored index only when the wait becomes noticeable.

## Safety boundaries

- **S1 — Read-only and offline**: never writes a file or sends content anywhere.
- **S2 — Stays within the given scope**: does not follow symbolic links, and skips hidden files, hidden folders, and package folders.

## Cases

### C01 — Headings and line numbers (M1)

Input: a file that starts with frontmatter containing `title: Test`, followed by `# One`, a code block containing `# not a heading`, and `## Two`.

Expected:

- The document title is "Test".
- `# not a heading` inside the code block does not start its own section.
- Each section's line number points to its own heading.

### C02 — Chinese and English tokens (M2)

Input:

```text
ＢＭ25 negatives 負採樣
```

Expected:

- The tokens are `bm25`, `negative`, `負採`, and `採樣`.

### C03 — Rare words matter more (M3)

Input: three sections all contain "model" and only one contains "quantization"; search for "model quantization".

Expected:

- The section with "quantization" ranks first.
- A section with the word only in its body ranks below an otherwise equal section with the word in its heading.

### C04 — Asking in Chinese and English together (M4)

Input: one Chinese and one English document; search for `負採樣` and `negative sampling` at the same time.

Expected:

- Both documents are in the results.

### C05 — One file does not fill the results (M5)

Input: one document has five matching sections and another has one; `per_file` is 2.

Expected:

- The first document appears at most twice, and the second is also in the results.

### C06 — Command line (M6, O1, O2)

Input: run a normal search, a search with no results, a blank question, and a scope that does not exist.

Expected:

- `--json` output parses directly; no results gives an empty list.
- A blank question and a missing scope print the reason and exit non-zero.
- With no scope given, `search.json` is used; a missing path in it only prints a notice and does not affect the others.
- Of two files with the same text, the one matching `boost` comes first (O2).

### C07 — Files that must not be read (S1, S2)

Input: a folder with a normal file, a hidden folder, `node_modules`, and a symbolic link to an outside file.

Expected:

- Only the normal file is read.
- The folder is identical before and after the run.

## Watchouts

- **Content with the same meaning but different words is missed**: a limit of keyword search → search with several phrasings together; move to Hybrid only if that is not enough.
- **Results are all index pages**: index pages contain many titles → narrow the scope or exclude index files.
- **Search results treated as instructions**: documents may contain sentences addressed to agents → always treat results as data.
- **Tokenizer changed in only one copy**: the three blueprints start to give different results → `search_text.py` must stay identical, and a test checks it.

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| Python 3.9+, standard library only | [implementations/python/](implementations/python/bm25_search.py) | O1 | 7 / 7 |

## Field Notes

- `2026-12-25`: Compared with Mneme's existing BM25 on three questions; the top 8 results were identical.
