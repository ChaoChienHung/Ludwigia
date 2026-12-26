---
id: tfidf-search
title: TF-IDF Search
when: You need to compare how similar two pieces of text are, or find related articles offline
status: draft
tags: [search, tf-idf, similarity]
created: 2026-12-25
updated: 2026-12-26
---

# TF-IDF Search

Turns each section into a set of word weights, then compares how closely two sections point in the same direction. Besides searching, it can directly find the content most similar to a given section.

Section splitting, tokenizing, interface, output, and command line are the same as in [BM25 Search](../bm25-search/DESCRIPTION.md), which also explains how to choose between them. This file covers only the differences.

## Scope

- **Does**: TF-IDF ranking and similarity between sections.
- **Does not**: understand content with the same meaning but different words; use [Hybrid Search](../hybrid-search/DESCRIPTION.md) for that.

## Features

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | Shared rules | Meets M1, M2, M4, M5, and M6 of BM25 Search |
| M2 | Cosine similarity | Scores are between 0 and 1; identical content scores close to 1, and sections with no shared words are not listed |
| M3 | Similar sections | Given a section, returns a ranking of the other sections, without itself |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | Default search scope | The same folders are searched every time | Same as O1 of BM25 Search |

## Interface

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `search(query)` | in and out | yes | Same as BM25 Search |
| `similar(section_id)` | in and out | yes | Takes a section `id` and returns `{id, score}` from high to low; an unknown section is an error |

## How it works

1. Get the word counts of each section with the shared rules.
2. Compute the weight of each word, then scale the whole section to length 1.

   ```text
   idf    = ln((sections + 1) / (sections with the word + 1)) + 1
   weight = (1 + ln(count)) × idf
   ```

3. Convert the question with the same `idf`. Words that never appear in the documents are ignored.
4. The score is the dot product of the two sets of weights.

## Safety boundaries

- **S1 — Same as BM25 Search**: read-only, offline, and stays within the given scope.

## Cases

### C01 — Command line and shared rules (M1, O1, S1)

Input: same as C06 and C07 of BM25 Search.

Expected:

- Result fields, error messages, and the files read are the same.

### C02 — Score range (M2)

Input: three sections: one identical to the question, one sharing some words, and one sharing none.

Expected:

- The identical section ranks first with a score close to 1.
- The partly matching section scores between 0 and 1.
- The section with no shared words is not in the results.

### C03 — Finding similar sections (M3)

Input: two sections about "negative sampling" and one about "databases"; find sections similar to the first.

Expected:

- The second section ranks first.
- The results do not contain the first section itself.

## Watchouts

- **Very short sections rank too high**: one shared word is enough for a high score → prefer BM25 for document search, or exclude very short sections first.
- **Scores change after adding documents**: `idf` depends on the whole set → do not store scores to compare across runs, and do not detect duplicates with a fixed score.

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| Python 3.9+, standard library only | [implementations/python/](implementations/python/tfidf_search.py) | O1 | 3 / 3 |

## Field Notes

None yet.
