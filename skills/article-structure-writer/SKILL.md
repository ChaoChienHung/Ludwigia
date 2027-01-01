---
name: article-structure-writer
description: Turn a given article structure, per-section details, and raw notes into a readable article instead of bullet notes, optionally as Ludwigia pseudo-markdown. Use when the user already has an outline and material and asks to write it up as a full article.
---

# Article Structure Writer

Goal: when the user provides an article structure, details for each section, and raw material, turn them into an article people can actually read, not a set of bullet notes.

Write in the language the user asks for; otherwise use the language of the request.

## When to use

- The user already has a clear skeleton and wants a full article
- The user has bullets, notes, method comparisons, or paper takeaways and wants a knowledge article
- The user says something like "write this up as an article based on this structure"

## Input

- Article structure (for example `Why -> What -> How -> Limitation -> Comparison -> Key Takeaways`)
- Details for each section
- Raw material (notes, paragraphs, bullets, or drafts in any language)
- Optional: tone (personal site / tutorial / formal / conversational / essay / technical notes)
- Optional: output target (text only / Ludwigia pseudo-markdown)

## Output

- A complete article draft
- If the user explicitly asks, write it directly to:
  - `notes/<slug>/<slug>.md`
  - `writing/<slug>/<slug>.md`
- When already working in the Ludwigia repo, also regenerate the `.html` with `tools/create_content.py`

## Workflow

### 1) Confirm what the article is for

Clarify at least:

- Does it teach, persuade, or organize?
- Who is the target reader?
- Is the structure fixed, or can it be adjusted?

### 2) Map the material to sections

For each section, answer:

- Which content is background?
- Which is definition?
- Which is the method itself?
- Which is limitation, comparison, or conclusion?

If the material is out of order, rearrange it first; do not paste it as is.

### 3) Write an article that flows between sections

While writing:

- Do not turn sections into disconnected bullet dumps
- Use natural transitions so the reader knows why the next section comes now
- Keep the structure visible, with narrative flow between paragraphs

### 4) Keep the structure, not the bullet style

The goal is not longer bullets, but:

- Paragraphs with a subject and a point
- Pacing that connects to what comes before and after
- A readable knowledge article

### 5) Add supporting elements when useful

If the topic suits, add:

- A mini-summary
- `<block>` for a quick insight or quick notes
- A comparison table or list
- `Key Takeaways`

### 6) Review the wording after the structure holds

Use Humanizer when available. For each suspect phrase, identify the cost to the reader and try the smallest change. Keep purposeful pauses and real contrasts. Compare the result with the source for changes in attribution, certainty or meaning before handing it to the author to read aloud. Keep review notes out of draft-only output.

## Style principles

- Keep the user's original ideas; do not invent opinions for the author
- Match the tone to the purpose: tutorials are clear, essays have rhythm, technical writing is precise
- For a knowledge article, put clear structure ahead of fancy sentences

## Suggested output formats

### A. Article draft only

- Output the complete article directly

### B. Ludwigia pseudo-markdown

- Add `<meta>`
- Use `# Title`, `## Section`, and `<block>` where needed
- When needed, regenerate the `.html` with `tools/create_content.py --source ... --force`

## Common failures

- Joining bullets into long sentences without really organizing them
- Every section reads like a summary, with no sense of what matters most
- `Comparison` and `Limitation` come too late, so the first half reads like a one-sided introduction
- Polishing sentences while neglecting technical correctness

## Example

### User request

```text
Write a knowledge article based on this structure and the material below.
```

### Ideal output

- A complete article
- Inside Ludwigia, optionally also `notes/**.md` or `writing/**.md`

## Related skills

- To work out a template from a good article, use `article-structure-extractor`
- Use this skill only when the structure and material already exist and need to become an article
