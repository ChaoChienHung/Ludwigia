# 一般 Markdown 轉成 Note／Writing 的流程

把一篇「一般 Markdown 文章」（Markdown、純文字或大綱）整理成符合 Ludwigia rulebook 的 pseudo-markdown，並用 `tools/create_content.py` 生成可被索引的 HTML 頁面。本流程原為 `markdown-to-note` 與 `markdown-to-writing` 兩個 skill；兩者只差輸出資料夾與驗證入口，合併於此。下文以 `<section>` 代表 `notes` 或 `writing`。

完整的發布步驟見 [content-publishing-workflow.md](content-publishing-workflow.md)；欄位與語法契約見 [content-authoring-contracts.md](../rules/content-authoring-contracts.md)、[content-metadata-spec.md](../specs/content-metadata-spec.md) 與 [parser-spec.md](../specs/parser-spec.md)。

## 目標

- 文章語意與結構留在 `.md`
- 不在 `.md` 內寫 CSS class（除非用 `<rawhtml>` 逃生門且允許）
- 生成出的 `.html` 可被索引（`<title>` / `site:tags` / `site:summary`）

## 輸入與輸出

- 輸入：一篇文章；可選目標 tags、summary、slug、是否需要 quiz / prompt / callout / images。
- 輸出：
  - `<section>/<slug>/<slug>.md`（pseudo-markdown，含 `<meta>`）
  - `<section>/<slug>/<slug>.html`（由 `tools/create_content.py` 生成）

## 編撰步驟（Rulebook）

### 0) 先寫 `<draft>`

依 [寫作指南](../guide/writing-guide.md) 的「統一的 `<draft>` 骨架」補 `TLDR`、`NarrativeArc`、`Scope` 與章節骨架；這是每篇必備的步驟。

### 1) 補齊 `<meta>`

最少要有（`Output` 依 section 改成 `notes/...` 或 `writing/...`）：

```text
<meta>
Title: ...
Tags: Tag1, Tag2
Summary: ...
Slug: ...
Output: <section>/{titleslug}/{titleslug}.html
Style: default
EstimatedReadingTime: true
Lang: zh-Hant
TitleSuffix: true
</meta>
```

### 2) 結構化文章（建議章節骨架）

以 `# Title` 開頭（若與 `Title:` 相同，生成時會避免重複顯示）。建議常見骨架（可視內容刪減）：

- `## <Core Topic 1>`
- `## <Core Topic 2>`
- `## Summary & Key Takeaways`
- 參考資料：
  - Note：`## 參考資料（References）`，依內容屬性分為 `### 學術論文（Academic Literature）`、`### 課程與教材（Course Materials）`、`### 技術文章（Technical Articles）` 與 `### 開源專案與代碼（Open Source Code）`；學術論文採 APA / IEEE 格式（`作者 (年份). 題目. *刊碼*. [arXiv:xxx](URL)`），論文連結指向 Abstract 頁面而非 raw PDF。引用規則以 [citation-spec.md](../specs/citation-spec.md) 為準。
  - Writing：`## References`。

- `## Summary Quiz`（用 `<reviewkit>`）
- `<qprompt>`（提供 Quiz Generator Prompt 的 SSOT）

### 3) 用 tags 表達語意元件（避免 raw HTML）

- 需要帶 icon 的資訊框：用 `<callout>`
- 需要無 icon 區塊：用 `<block>`
- 需要 quiz：用 `<qquiz>` 或 `<reviewkit>`
- 需要 QA Generator Prompt：優先用 `<qprompt count=20 type=["mcq"]>...</qprompt>` 這類 shorthand，讓系統自動接上共用 prompt + core markdown 正文
- 需要插圖或 placeholder：用 `<image>`
- 需要控制 anchor/TOC：用 `<anchors>`

### 4) LaTeX

- 直接在文字裡使用 `$...$` / `$$...$$`
- 不要把公式放進 `` `code` `` 或 ```code fence```，KaTeX auto-render 會跳過 `code/pre`

### 5) Anchors 與 TOC（可選但推薦）

當你需要讓生成結果「對齊既有 hand-written HTML」或希望 TOC 的文字/順序可控，補 `<anchors>`：

```text
<anchors>
h2: Types of Attributes -> attributes-types
toc1: attributes-types -> Types of Attributes
callout: Guiding Questions -> guiding
toc2: guiding -> Guiding Questions
</anchors>
```

## 生成與比對

### 1) 生成（會覆蓋 Output 指定的 html）

```bash
python3 tools/create_content.py --source <section>/<slug>/<slug>.md --force
```

### 2) 不覆蓋原檔的比對生成（推薦在對齊 ground truth 時使用）

```bash
python3 tools/create_content.py \
  --source <section>/<slug>/<slug>.md \
  --force --no-index \
  --output-root <section>/_generated
```

## 驗證（必做）

- `python3 tools/create_content.py --self-test`
- `python3 -m unittest`
- 確認新頁面可被索引且 summary/tags 正確：Note 開 `portals/realms/garden/index.html` 搜尋／過濾 tags；Writing 開 `pages/search.html`。

## 安全限制

- `<rawhtml>` 預設禁用，只有 `AllowRawHtml: true` 才能使用
- links/src 會做白名單限制（避免 `javascript:` 等）
