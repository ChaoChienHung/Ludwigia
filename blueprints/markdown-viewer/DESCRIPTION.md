---
id: markdown-viewer
title: Markdown Viewer
when: A project needs to show Markdown safely on screen, with formulas, tables, code, or diagrams
status: draft
tags: [markdown, viewer, ui]
created: 2026-12-25
updated: 2026-12-31
---

# Markdown Viewer

Turns Markdown into a readable, interactive view. The content may come from users, agents, or external files, so it is always treated as untrusted input.

Several projects each wrote their own version, with different syntax support and safety rules. This blueprint unifies the behavior; each project implements it in its own language and framework.

## Scope

- **Does**: parse Markdown, display it, enlarge diagrams, and provide optional highlighting and editing.
- **Does not**:
  - Handle files, databases, sign-in, or permissions; the host project does.
  - Interpret YAML frontmatter; the project removes it and passes only the body.
  - Provide a WYSIWYG editor.
  - Run code found in the document.

## Features

Every implementation has all Mandatory features. Optional features are off by default, and a project turns on what it needs.

### Mandatory

| ID | Feature | Expected behavior |
| --- | --- | --- |
| M1 | Basic blocks | Headings, paragraphs, quotes, rules, ordered and unordered lists, nested lists, task lists; a paragraph or line the author moved right with two or more spaces stays indented |
| M2 | Inline formats | Bold, italic, strikethrough, inline code, line breaks, escapes, and author highlights written as `==text==` |
| M3 | LaTeX | Inline `$...$` and display `$$...$$`; a broken formula shows its source and does not affect other content |
| M4 | Scrollable tables | Left, center, and right alignment; when too wide, only the table scrolls sideways and the page does not widen; scrollable by keyboard |
| M5 | Code | Syntax colors, language name, line numbers, and a copy button; copied text has no line numbers; unknown languages show as plain text |
| M6 | Images | Scale to the view width and show a caption; show the alt text when loading fails; two or more images in one paragraph stand side by side and move under each other on a narrow screen |
| M7 | SVG | Shown as an image through `![caption](file.svg)` or an `svg preview` code block |
| M8 | HTML diagrams | Shown in an isolated frame through `![caption](file.html)` or an `html preview` code block |
| M9 | Links and URLs | See "How URLs appear" below |
| M10 | Enlarged view | Images, SVG, and HTML diagrams can be enlarged, zoomed, and dragged; close with Esc, the close button, or a click on the background, and focus returns to where it was |
| M11 | Theme and accessibility | Colors come from the project's style variables; clear in dark and light; every interaction works by keyboard |

**What `preview` means**: a code block marked only `html` or `svg` shows its source; adding `preview` shows it as a picture. This keeps HTML examples in tutorials from turning into live content.

**How URLs appear**:

- A link with text, `[text](url)`, shows the text, plus an external-link icon when it leaves the site.
- A bare URL inside a sentence becomes a link showing the domain and a shortened path, with the full URL in the tooltip.
- A bare URL alone in a paragraph becomes a small card with the domain and path.
- The Viewer never contacts the URL to fetch a title or thumbnail. The project can supply these through `resolveLink`.

### Optional

| ID | Feature | Enable when | Expected behavior |
| --- | --- | --- | --- |
| O1 | User highlights | Users reread and review content, as in Mentorion and Nexus | See "Highlighting" below |
| O2 | Editing | Users can change the content | Source and live preview side by side, or in tabs on phones; the Viewer only returns the new content and the project saves it; unsaved changes are clearly marked |
| O3 | Project links | The project has internal links such as `[[note]]` | The project provides `resolveWikiLink` to turn a name into a title and URL; names not found show as marked plain text |
| O4 | Outline | Articles are long enough to jump around in | A handle at the right edge opens the list of headings as a full-height sidebar on hover, tap, or keyboard, marks the current one, and jumps on click; hidden when there are fewer than two headings |
| O5 | Heading numbers | Long articles whose authors do not number every heading | Headings show 1., 1.1., and so on, without changing the text; see "Heading numbers" below |

**Highlighting (O1)**:

1. Select text on desktop, or long-press to select on a phone.
2. A small toolbar appears next to the selection with colors to choose from: at least yellow, green, blue, and pink, each with its name.
3. The toolbar also has a **B** button that makes the text bold. Text can be bold and colored at once; these are two highlights, and the bold one has the color `bold`.
4. Click an existing highlight to change its color, switch bold on or off, or delete it.

Highlights are stored separately and never change the Markdown. Each one records the selected text, a short piece of text before and after it, and its color, so it can be found again after small edits. When it cannot be found, mark it as "lost" and report it to the project; never delete it automatically.

`==text==` (M2) is a highlight the author wrote in the source, which is separate from highlights made by users.

**Heading numbers (O5)**:

- A single top-level heading at the start is the title and gets no number.
- Numbers the author wrote stay. If any heading in a group (same parent) has one, the others in that group get none, so numbers never collide.
- `### 1. Setup` under the second section shows as `2.1. Setup`: only the parent's part is added in front.
- Numbers are drawn, not written into the text: copying, highlights, and links to a heading see only what the author wrote. The outline shows them too.

## Interface

Names may follow language conventions, but their meaning must not change.

| Name | Direction | Required | Meaning |
| --- | --- | --- | --- |
| `source` | in | yes | Markdown body; an empty string shows nothing and is not an error |
| `baseUrl` | in | no | Base for relative paths; defaults to the current page |
| `features` | in | no | Optional features to turn on; all off by default |
| `labels` | in | no | Interface text such as button names; defaults to English, so a project in another language passes its own |
| `allowRemoteImages` | in | no | Whether to load external images directly; defaults to yes. When off, show the domain first and load on click |
| `loadText` | in | no | Project function that reads a file, used for `.html` diagrams; without it, they show as links |
| `resolveLink` | in | no | Supplies data such as titles for URL cards; falls back to domain and path on failure |
| `resolveUrl` | in | no | Turns a relative path into the project's own URL, such as an image API; the result must still pass the URL check |
| `renderMath` | in | no | Project function that renders formulas; without it, the formula source is shown |
| `resolveWikiLink` | in | O3 | Turns an internal name into a title and URL |
| `cornerZoom` | in | no | Puts a small enlarge button on the corner of a picture instead of making the whole picture the button; for content inside the project's own button, such as an answer option. Off by default |
| `joinQuotes` | in | no | Joins quotes that have only blank lines between them into one; off by default, as in standard Markdown |
| `numberHeadings` | in | O5 | Turns on heading numbers |
| `highlights` | in | O1 | Current list of highlights |
| `onHighlightsChange` | out | O1 | The full list after adding, recoloring, or deleting, plus the lost ones |
| `onSourceChange` | out | O2 | The edited Markdown |

**Inside lists and buttons**: a full view does not fit everywhere, so there are two smaller forms.

- `renderInlineMarkdown(source)`: one line of text without a paragraph around it, for labels and short answers.
- `renderSummary(source)`: one line for a list row. Text and formulas stay; a picture, table, or code block becomes a word such as `[Image: caption]`, `[Table]`, or `[Code]`. It contains no links or buttons, so the whole row can be one button.

Highlight data format:

```json
{
  "id": "h1",
  "quote": "selected text",
  "prefix": "a short piece before",
  "suffix": "a short piece after",
  "color": "yellow"
}
```

## Where images live

Each note has its own folder, and its images go in `img/` inside it:

```text
<note>/
├── index.md
└── img/
    └── overview.png
```

- Write `![Overview](img/overview.png)`, relative to `index.md`, so the note also works in any other Markdown tool.
- Moving, copying, or deleting the folder takes the images along, and two notes can both have an `overview.png`.
- The project turns the relative path into its own URL with `resolveUrl`, and serves only known image types from inside that folder.
- To place images side by side, write them on the same line or on consecutive lines, with no blank line between them.

## How it works

1. **Parse**: `source` → syntax tree. This is a pure function that touches no screen, network, or framework.
2. **Check**: every URL in the tree goes through one check function and is marked allowed or rejected.
3. **Display**: syntax tree → screen elements. Always escape text first: either create text nodes or output an HTML string, but all text and attributes must go through one escape function.
4. **Enhance**: syntax colors, formulas, the enlarged view, and highlights come last. If any of them fails, the content is still readable.

Keep parsing and display separate. Changing frameworks then only needs a new display step, and cases can test the syntax tree directly.

Mature packages may parse Markdown, render formulas, and color code, but the result must still meet the safety boundaries and cases below.

## Safety boundaries

- **S1 — Raw HTML never runs**: HTML tags written directly in Markdown show as text.
- **S2 — Only known kinds of URL are allowed**:
  - Links: `http`, `https`, `mailto`, relative paths, and in-page anchors.
  - Images: `http`, `https`, relative paths, and `data:` images in PNG, JPEG, GIF, or WebP.
  - Decide with a standard URL parser, not by checking how the string starts. A rejected link keeps only its text.

- **S3 — SVG loads only as an image**: put it in an image element, never in the page's DOM, so scripts inside it do not run.
- **S4 — HTML diagrams are isolated**:
  - Use an iframe with an empty `sandbox` attribute, which disables scripts, forms, and pop-ups.
  - Put a CSP at the very start of the frame content: `default-src 'none'; style-src 'unsafe-inline'; img-src data:`, so it cannot reach other sites.
  - Only when a project definitely needs scripts may it allow `allow-scripts`, and the CSP must be relaxed with it. Never combine `allow-scripts` with `allow-same-origin`.
  - External HTML is not embedded, only linked.

- **S5 — Formulas cannot use dangerous commands**: turn off the formula package's trust mode, and limit macro expansion and size.
- **S6 — External links leak no page information**: external links that open in a new tab have `noopener noreferrer`.
- **S7 — Hostile content cannot freeze the page**: limit nesting depth and treat anything deeper as plain text; parsing time must grow roughly in proportion to content length.

## Cases

Implementations in every language are accepted against these cases. All Mandatory cases must pass; Optional cases apply only when the feature is on.

### C01 — Returning to the outer list after nesting (M1)

Input:

```markdown
- A
  - B
- C
```

Expected:

- The outer list has two items, A and C.
- B is in a list inside A, not at the same level as A.

### C02 — Task list (M1)

Input:

```markdown
- [x] Done
- [ ] Not done
```

Expected:

- Two checkboxes appear, the first one checked.
- The checkboxes cannot be operated and have readable state names.

### C03 — Inline formats and escapes (M2)

Input:

```markdown
**bold** ~~deleted~~ ==key point== \*not italic\* `**source**`
```

Expected:

- Bold, strikethrough, and highlight each get their format.
- `*not italic*` shows its asterisks.
- The inline code shows `**source**` and does not become bold.

### C04 — Formulas and prices (M3)

Input:

```markdown
The area is $\pi r^2$, and the price is $5 to $10.
```

Expected:

- `\pi r^2` shows as a formula.
- `$5 to $10` shows as plain text.

### C05 — A broken formula (M3)

Input:

```markdown
Before $\frac{1}{$ after

Next paragraph
```

Expected:

- The formula source is shown and marked as an error.
- "Before", "after", and "Next paragraph" all show normally.

### C06 — Wide table (M4)

Input:

```markdown
| Name | A long title for column one | A long title for column two | A long title for column three | Quantity |
| :--- | --- | :---: | --- | ---: |
| A | averyveryverylongvalue | averyveryverylongvalue | averyveryverylongvalue | 12 |
```

Expected:

- At a width of 375px, the table area scrolls sideways and the page does not.
- The table area can take keyboard focus and scroll with the arrow keys.
- "Column two" is centered and "Quantity" is right-aligned.

### C07 — Pipes inside cells and missing cells (M4)

Input:

```markdown
| A | B |
| --- | --- |
| x \| y | **z** |
| only one cell |
```

Expected:

- In the first row, the first cell shows `x | y` and the second a bold z.
- The second row still has two cells, the second one empty.

### C08 — Code stays as written (M5, S1)

Input:

````markdown
```python
# comment
print("<b>**hi**</b>")
```
````

Expected:

- Two lines of code, line numbers, and the language name Python appear.
- `<b>` and `**` show as written.
- Copying gives the original two lines without line numbers.

### C09 — Code block without an end (M5)

Input:

````markdown
```unknown-lang
not finished yet
````

Expected:

- "not finished yet" appears in a code block, with no error.
- The unknown language gets no colors.

### C10 — Image fails to load (M6)

Input:

```markdown
![System architecture](missing.png)
```

Expected:

- "System architecture" and a loading-failed message appear.
- The content before and after does not overlap.

### C11 — Script inside an SVG (M7, S3)

Input:

````markdown
```svg preview
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" onload="window.hacked = true">
  <script>window.hacked = true</script>
  <circle cx="5" cy="5" r="4"/>
</svg>
```
````

Expected:

- The circle appears and can be enlarged.
- `window.hacked` is not set on the page.
- The page's DOM has no `script` from this content.

### C12 — HTML source and HTML diagram (M5, M8)

Input:

````markdown
```html
<p>Source</p>
```

```html preview
<p style="color: green">Rendered</p>
```
````

Expected:

- The first block shows source code.
- The second shows a green "Rendered" in an iframe, with an enlarge button.

### C13 — HTML diagrams cannot reach the page (M8, S4)

Input:

````markdown
```html preview
<script>parent.document.title = "hacked"</script>
<img src="https://example.com/track.png">
<p>Content</p>
```
````

Expected:

- "Content" appears and the page title does not change.
- No request goes to `example.com`.
- The iframe has a `sandbox` attribute, and it is empty.

### C14 — Enlarged view (M10, M11)

Input:

```markdown
![Flowchart](flow.svg)
```

Expected:

- It opens by mouse, touch, and keyboard.
- It can be zoomed and dragged, and shows the caption "Flowchart".
- Focus stays inside while it is open; after closing with Esc, focus returns to the original image.

### C15 — Three ways URLs appear (M9, S6)

Input:

```markdown
See [the docs](https://example.com/docs), or https://example.com/a/very/long/path?x=1.

https://example.com/report
```

Expected:

- "the docs" is an external link.
- The bare URL in the sentence shows the domain and a shortened path, and the period is not part of the URL.
- The last paragraph shows as a card.
- All three links have `noopener noreferrer`, and the Viewer never contacts `example.com`.

### C16 — Dangerous URLs (M9, S2)

Input:

```markdown
[one](javascript:alert(1)) [two](JaVaScRiPt:alert(1)) [three](data:text/html,hi) [four](docs/a.md)
```

Expected:

- The first three show only text and cannot be clicked.
- The fourth becomes a correct link based on `baseUrl`.

### C17 — Raw HTML (S1)

Input:

```markdown
<img src=x onerror="window.hacked = true"> text
```

Expected:

- The whole tag shows as text.
- `window.hacked` is not set, and no image request is sent.

### C18 — Heavy nesting (S7)

Input: 10,000 `>` characters in a row, followed by one word.

Expected:

- The page does not crash or freeze.
- The final word is still visible.

### C19 — Empty content (M1)

Input: an empty string.

Expected:

- Nothing is shown, with no error message.

### C20 — Highlighting and restoring (O1)

Steps:

1. Show `Learn BM25 today, and BM25 again tomorrow.`.
2. Select the second `BM25` and choose yellow.
3. Add `Note: ` at the very beginning and show it again with the same highlights.

Expected:

- `onHighlightsChange` receives one yellow highlight, and `source` is unchanged.
- After showing it again, the mark is still on the second `BM25`, not the first.

### C21 — A lost highlight (O1)

Steps: continue from C20 and replace the text with `Rest today.`.

Expected:

- No mark appears, and no other text is marked.
- The highlight is reported as lost, and its data is not deleted.

### C22 — Editing (O2)

Steps: change `# A` to `# B` without saving.

Expected:

- The preview shows B, and `onSourceChange` receives `# B`.
- The screen marks the change as unsaved.
- With O2 off, no way to edit appears on screen.

### C23 — Internal links (O3)

Input:

```markdown
[[Existing]] [[Missing]]
```

Expected:

- "Existing" shows the title provided by the project and links to the right place.
- "Missing" shows as marked text and cannot be clicked.
- With O3 off, both show as written.

### C24 — Dangerous commands in formulas (M3, S5)

Input:

```markdown
$\href{javascript:alert(1)}{x}$ after
```

Expected:

- No clickable link is produced.
- "after" shows normally.

### C25 — Images side by side (M6)

Input:

```markdown
![Before](img/screen shot 1.png)
![After](img/after.png)

![Alone](img/alone.png)
```

Expected:

- "Before" and "After" stand side by side, each with its caption and its own enlarged view; at 375px they are under each other.
- "Alone" has its own row.
- The space in the file name does not break the image.

### C26 — Quote over several lines (M1)

Input:

```markdown
> one
two

> three

after
```

Expected:

- "two" belongs to the first quote.
- With `joinQuotes`, everything up to "three" is one quote with two paragraphs; without it, there are two quotes.
- "after" is outside the quote.

### C27 — Outline (O4)

Steps: show an article with `##` and `###` headings, then hover over the handle at the right edge.

Expected:

- The list shows the headings, indented by level, with the current one marked.
- Clicking one scrolls to it; leaving the list or pressing Esc closes it.
- It also opens by tap and by keyboard, and does not cover the text while closed on a wide screen.

### C28 — Indents (M1)

Input:

```markdown
one
  two

    three
```

Expected:

- "two" starts on its own line when line breaks are shown, one step further right than "one".
- "three" is a paragraph moved one step to the right, not code.
- Text that belongs to a list item is not moved a second time.

### C29 — Heading numbers (O5)

Input:

```markdown
# Title

## Why

### 1. First

### 2. Second

## How

### Setup
```

Expected:

- "Why" shows `1.`, "How" shows `2.`, "Setup" shows `2.1.`, and the title shows none.
- "1. First" shows as `1.1. First`.
- The text of the headings, as copied or searched, is unchanged.

### C30 — Bold by a reader (O1)

Steps: select a word and choose **B**, then click it and choose yellow, then click it and choose **B** again.

Expected:

- The word is bold, then bold and yellow, then only yellow.
- `source` is unchanged.

### C31 — A picture inside the project's button (M10)

Input:

```markdown
![Flow](flow.svg)
```

Steps: show it with `cornerZoom` inside a button of the project, click the picture, then click the small button in its corner.

Expected:

- The first click only triggers the project's button; the second only opens the enlarged view.
- Without `cornerZoom`, the whole picture opens the enlarged view.

### C32 — One-line summary (M1)

Input:

````markdown
Read **this** $x^2$

![Flow](flow.svg)

| A | B |
| --- | --- |
| 1 | 2 |

```js
let a
```

```svg preview
<svg></svg>
```

$$y$$

[the docs](https://example.com)
````

Expected:

- `renderSummary` gives one line: Read **this** and the formula, `[Image: Flow] [Table] [Code] [Image]`, the second formula, and "the docs" as plain text.
- It contains no picture, table, link, or button.

## Watchouts

- **Clicking a picture in an answer option enlarges it instead of choosing it**: the picture is a button inside the option's button → turn on `cornerZoom`, which leaves only a small corner for enlarging.
- **A list row cut to two lines cuts a picture or table in half** → use `renderSummary` for the closed row and the full view once it is open.
- **Long notes with many formulas open slowly**: each formula is hundreds of elements, all laid out at once → let the host set `content-visibility: auto` on blocks that contain formulas; the Viewer measures them only when they come near the screen, and jumping to a heading is instant, because a smooth scroll would miss while heights change. Leave room for list numbers, which would otherwise be cut off.

- **A table widens the whole page**: the page slides sideways on phones → let the table's wrapper scroll, and allow its parent to shrink.
- **One long formula widens the whole page**: inline formulas cannot wrap → let only the formula that is too wide scroll; keep the formula package's hidden accessibility text inside the scroll area too.
- **SVG shows at zero width**: an SVG with a `viewBox` but no width shrinks with its container → make the container fill the available width. In a line of text there is no such width, so set the image's own width once it has loaded.
- **`\|` in table formulas has two meanings**: an escaped pipe or a norm symbol → treat it as a pipe by default; projects that often write norms change the setting.
- **`x==1` treated as a highlight**: comparison operators look like `==text==` → require the equals signs to touch the text and come in pairs.
- **SVG unreadable in dark themes**: an SVG inside an image cannot read the page's colors → give diagrams a fixed background; do not insert the SVG into the page to recolor it.
- **Wrong height for HTML diagrams**: without scripts, the frame cannot report its content height → use a fixed height with scrolling inside the frame and an enlarge button.
- **Clicking an HTML diagram does nothing**: the iframe takes the click → put the enlarge button outside the iframe.
- **The phone's selection menu covers the highlight toolbar**: the two overlap → keep the system menu and place the toolbar below the selection.
- **Highlight lands in the wrong place**: the same word appears many times → compare the text before and after, not just the first match.
- **Editing stutters**: the whole document is processed on every key → update the preview after a short pause.
- **Safety rules disappear after changing a package**: its defaults may allow raw HTML → rerun C11, C13, C16, and C17 after upgrading or replacing one.

## Implementations

| Language | Location | Optional features | Cases passed |
| --- | --- | --- | --- |
| TypeScript, no framework; the project passes in KaTeX for formulas | [implementations/typescript/](implementations/typescript/render.ts) | O1, O2, O3, O4, O5 | 31 of 32; touch in C14 has not been checked on a real phone |

## Field Notes

- `2027-01-01`: Added `cornerZoom` and `renderSummary`, after pictures in Mentorion's quiz options and question lists. `labels` has three new names (`summaryImage`, `summaryTable`, `summaryCode`); a project that types its labels in full must add them when it copies this version. Nexus has this version too, but uses neither of the two yet.
- `2026-12-31`: Added indents, heading numbers (O5), and bold by readers (O1), after using the Viewer in Mentorion. Nexus uses the indents and heading numbers; it does not use O1.
- `2026-12-28`: Added image rows, the outline, `joinQuotes`, and the `img/` folder layout, after using the Viewer in Mentorion. Mentorion and Nexus both use O3, O4, and `joinQuotes`.
- `2026-12-26`: Default labels changed from Chinese to English. The copies in Mentorion and Nexus still have the Chinese defaults and pass no `labels`; before copying a newer version, pass Chinese `labels` there or their interface text turns English.
- `2026-12-25`: Mentorion and Nexus moved to the TypeScript implementation, each with its own copy in `src/markdown-viewer/`. Both use only Mandatory and O3; O1 and O2 are not connected.
- `2026-12-25`: Showed 10,174 pieces of text from Mentorion with the old and new versions; 10,161 were identical. The rest were formulas and images the old version failed to show, or shortened URLs.
