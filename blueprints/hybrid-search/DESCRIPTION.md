---
id: hybrid-search
title: Hybrid Search
when: Keyword search often misses content with the same meaning but different words, and the project already has an embedding model
status: draft
tags: [search, bm25, embeddings]
created: 2026-12-25
updated: 2026-12-26
---

# Hybrid Search

Finds matching words with BM25 and similar meanings with semantic vectors, then merges the two rankings.

Section splitting, tokenizing, output, and command line are the same as in [BM25 Search](../bm25-search/DESCRIPTION.md), which also explains how to choose between them. This file covers only the differences.

## Scope

- **Does**: semantic ranking, merging the two rankings, and checking that vectors are valid.
- **Does not**:
  - Choose, download, or run an embedding model; the project provides a function.
  - Store vectors; the project adds a cache when there is a lot of data.

## Features

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | Shared rules | Meets M1, M2, M4, M5, and M6 of BM25 Search |
| M2 | Semantic ranking | Compares the question and section vectors by cosine similarity |
| M3 | Merged ranking | Takes the top 50 of each ranking and merges them with Reciprocal Rank Fusion; a section found by only one method still appears |
| M4 | Bring your own model | The project provides `embed`; no model or service is built in |

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | Default search scope | The same folders are searched every time | Same as O1 of BM25 Search |

## Interface

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `embed(texts, kind)` | in | yes | Returns one vector per text; `kind` is `query` or `passage`, because some models need different prefixes |
| `search(query)` | in and out | yes | Same as BM25 Search |

## How it works

1. Join each section's document title, heading, and body into one text, pass it to `embed`, and scale the vector to length 1.
2. Send the question to both BM25 and the semantic ranking.
3. Take the top 50 of each ranking; a section's score is the sum of `1 / (60 + rank)`.

Merging uses only ranks, because BM25 scores and cosine similarity have different units and cannot be added.

## Safety boundaries

- **S1 — The search itself stays offline**: same as BM25 Search. If `embed` calls an external service, document content leaves the computer, so the project must get the user's consent first.
- **S2 — Broken vectors never reach the results**: a wrong count, mismatched lengths, and empty or invalid vectors all stop with an explanation; never fall back silently to keywords only.

## Cases

The `embed` used for testing can be a fixed lookup; no real model is needed.

### C01 — Command line and shared rules (M1, O1, S1)

Input: same as C06 and C07 of BM25 Search, with a test `embed`.

Expected:

- Result fields, error messages, and the files read are the same.

### C02 — Found despite different words (M2, M3)

Input: one section says "graphics card capacity exceeded", and another contains "memory" but is about another topic; `embed` places the question "not enough memory" closest to the first section.

Expected:

- BM25 alone does not find the first section.
- Hybrid returns both sections.

### C03 — Questions and passages are told apart (M4)

Input: an `embed` that records its arguments.

Expected:

- Sections use `passage` and questions use `query`.
- Section vectors are computed once and not again on the next search.

### C04 — Invalid vectors (S2)

Input: `embed` returns too few vectors, vectors of different lengths, empty vectors, and vectors containing `NaN`.

Expected:

- Each one stops and explains why.

## Watchouts

- **Vectors added but nothing improved**: keywords were already enough → compare BM25 and Hybrid on real questions first, and adopt Hybrid only if it does better.
- **Every search is slow**: all section vectors are recomputed each time → cache vectors, keyed by model name plus section content.
- **The second half of long sections is never found**: the model reads only the beginning → check the model's length limit and split long sections if needed.
- **There is always a result**: semantic ranking scores every question → do not treat "has results" as "has an answer".

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| Python 3.9+, standard library only | [implementations/python/](implementations/python/hybrid_search.py) | O1 | 4 / 4 |

## Field Notes

None yet.
