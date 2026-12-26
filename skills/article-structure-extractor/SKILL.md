---
name: article-structure-extractor
description: Reverse-engineer a well-written article into its skeleton, the purpose and details of each section, its transitions, and a reusable template. Use when asked to analyze how an article is written or to turn a good article into a template rather than a summary.
---

# Article Structure Extractor

Goal: when the user provides an article they think is well written, work backwards to its skeleton, the purpose and details of each section, its transitions, and a reusable template, ready to be saved in `docs/templates/writing-templates.md` or applied directly later.

Answer in the user's language.

## When to use

- The user says something like "analyze how this article is written"
- The user wants to know how a good article is structured, what each section does, and why it reads smoothly
- The user wants a reusable template from an article, not just a summary

## Input

- An article (full text, excerpt, Markdown, HTML, or text fetched from a URL)
- Optional: article type (tutorial / opinion / comparison / paper note / system design / case study)
- Optional: level of detail (outline only / details per section / transition analysis)

## Output

- A structured analysis with at least:
  - Article positioning
  - Overall skeleton
  - Purpose of each section
  - Details of each section
  - Transitions and pacing
  - Reusable template
- When it fits, also add the template to `docs/templates/writing-templates.md`

## Standard output format

### 1) Article positioning

- Which type it mainly is: opinion, tutorial, comparison, research summary, reflection, case study, or knowledge article / method notes
- Who the target reader is
- What the author wants the reader to take away

### 2) Overall skeleton

- Summarize the overall order in 5-8 sections
- Mark a clear opener, comparison, or conclusion if there is one

### 3) Purpose and details of each section

For each section, answer at least:

- What task does this section accomplish?
- What recurring details does it contain?
- Does it give background, a definition, a method, limitations, a comparison, or a conclusion?

### 4) Transitions and pacing

- How does the author lead naturally from one section to the next?
- Does the conclusion come first and then the explanation, or the background first and then the answer?
- Where does the reader feel steadily guided?

### 5) Reusable template

End with a template that can be used again, for example:

```text
1. Introduction: Why?
2. Introduction: What?
3. Approach: How?
4. Limitation
5. Comparison (Optional)
6. Conclusion: Key Takeaways
```

And add:

- Which topics the template suits
- When a section can be dropped
- Common ways it fails

## Rules

- Do not mistake a summary for a structural analysis
- Do not just list headings; explain what each section does
- When an article has clearly writer-specific material, separate the reusable skeleton from the author's personal material
- If the article deserves a lasting template, suggest adding it to `docs/templates/writing-templates.md` first

## Example

### User request

```text
Analyze the structure of this article and explain why it reads smoothly.
```

### Ideal output

- `Article positioning`
- `Overall skeleton`
- `Purpose of each section`
- `Transitions`
- `Reusable template`

## Related skills

- To turn an existing structure and material into an article, use `article-structure-writer`
- To build a template library from the analysis, suggest updating `docs/templates/writing-templates.md` at the end
