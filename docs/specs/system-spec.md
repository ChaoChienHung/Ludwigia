# System Spec

這份文件整理 Ludwigia 的系統設計與可驗證 spec（system architecture / data flow / schema / runtime spec）。

- 不可退化的「硬契約」與 Agent 執行指引集中在 `AGENTS.md`（repo root）；子系統的實際版本和建置命令見 `docs/tech/tech-stack.md` 與各自的 `package.json`
- 專案術語、資料夾責任與日常用法看 `README.md`；按功能找本文件及其他 spec 的入口看 `docs/README.md`
- 這裡放的是：當我們要擴功能或重構時，可用來對齊的系統分層、資料流、schema、runtime 與生成物策略
- 偏守門 / authoring / UI 行為固定規則，請看 `docs/rules/non-regression-rules.md`
- 專案名稱與相近概念的日常用語以 `README.md` 的「專案術語（Terminology）」為入口；精確 schema 與 runtime 行為仍以本文件及各專題 spec 為準。
- Agent 遇到重複回歸時的處理次序以 `AGENTS.md` 為準：先找根因與可重現案例，再改資料流／API／模組邊界，最後補相鄰的可執行檢查；文字規則承接無法機械判定的判斷。

## 系統分層（抽象）

- Content layer：`notes/` / `writing/` / `canvas/` 內的靜態 HTML（內容本體）
- Index layer：`search/` 內的 indexer + index 生成物（全站唯一的索引資料）
- Search layer：SearchCore（共用的 index/query/filter/href/related 能力），不依賴任何 UI
- UI layer：Search page / Section landing / Garden 是不同入口，但依賴同一份 index 與同一套搜尋語意

## Data Flow（Single Source of Truth）

目前可索引 metadata 的穩定來源在內容頁 `<head>`：

- `<title>`
- `<meta name="site:tags" content="...">`
- `<meta name="site:tag_concepts" content="...">`（若 tag 命中 ontology；需與 `site:tags` 逐項對齊）
- `<meta name="site:summary" content="...">`
- `<meta name="site:lang" content="zh-Hant|en|...">`
- `<meta name="site:status" content="published|drafting">`（若啟用）
- `<meta name="site:pinned" content="1|true">`（若作者希望某篇 writing 在命中時優先置頂）
- `<meta name="site:priority" content="number">`（若作者希望 pinned writing 之間再細分順序）
- `<meta name="site:canonical_id" content="...">`（若該篇內容屬於一組多語言版本）
- `<meta name="site:published_at" content="YYYY-MM-DD">`（若作者提供）
- `<meta name="site:last_modified_at" content="YYYY-MM-DD">`（若作者提供或系統有穩定 fallback）
- `<meta name="site:cover" content="...">`（若作者提供；僅代表單一 card / preview cover image，不代表正文所有插圖）

`garden:*` 是舊前綴：生成器與手寫頁一律輸出 `site:*`（`tests/test_page_shell.py` 守門），indexer 與前端 runtime 只把 `garden:*` 當作舊頁面的 fallback 讀取。

然後由 indexer 再現性生成全站索引：

- `search/indexer.py` 掃描 `notes/`、`writing/`、`canvas/`
- 產出 `search/search-index.json`（可讀/可檢查）
- 同時產出 `search/search-index.js`（可用 `<script>` 載入）
- `search/search-index.js` 必須定義 `window.SITE_SEARCH_INDEX`

所有入口頁面只能讀索引，不要求維護第二份資料（tags/summary/related 等）。

除了內容頁與 search index，repo 也允許少數「page-scoped source data」存在於獨立資料檔。

- 典型例子：首頁上的獨立 `Timeline` section、`Skills` section 與 `Credentials` section
- 這類資料不屬於 `search/search-index.{json,js}`，也不應硬寫死在前端 JS 常數裡
- source of truth 應是獨立 data file（例如 `data/Timeline/timeline.json`、`data/Skills/skills.json` 與 `data/Credentials/credentials.json`）
- runtime 的責任是 load / validate / normalize / project / render，而不是要求作者同時維護 data 與 projection 後的 JS 陣列
- 若靜態站需要兼容 `file://`，可提供 JS preload / inline preload fallback；但 fallback 不是新的真相來源

目前某些 view 直接從 `.md` source 再現性生成，採三層模型：

- metadata layer：由獨立 parser 讀 `<meta>`，取得 title / tags / summary / output 等必要欄位
- core markdown layer：由 markdown extractor 只讀純 markdown 正文
- extras layer：其餘自訂 block（`<qquiz>` / `<reviewkit>` / `<qprompt>` / `<callout>` / `<block>` / `<takeaways>` / `<image>` / `<rawhtml>`）與 inline enhancement 語法（`<information context="...">...</information>` / `<information concept="concept.xxx">...</information>` / `<content-link canonical="...">...</content-link>`）都視為附加層；markdown table 則屬於 core markdown

其中 Reading Mode / Garden 這類「正文視圖」，應優先依賴「必要 metadata + core markdown」，而不是要求 markdown extractor 完整理解 extras layer。

更細的分工：

- metadata 欄位與 head/index mapping：看 `docs/specs/content-metadata-spec.md`
- parser / markdown subset / extras syntax：看 `docs/specs/parser-spec.md`
- inline enhancement shared contract：看 `docs/specs/inline-enhancement-spec.md`
- translation source contract：看 `docs/specs/translation-spec.md`

extras layer 的穩定降級規則：

- `<information>`：在一般內容頁可作為 inline enhancement / tooltip；但在 copy/download markdown、Garden/Search surfaces 與 Reading Mode 一律退化成純文字
- `<content-link>`：在一般內容頁可依 target `CanonicalId` resolve 成站內連結；但在 copy/download markdown、Garden/Search surfaces 與 Reading Mode 一律退化成純文字
- `<image>`：只屬於一般內容頁的補充 block，不屬於 core content；在 copy/download markdown、Garden/Search surfaces 與 Reading Mode 一律排除
- Card imagery 必須來自 `<meta>.Cover` / `site:cover`，而不是從正文 `<image>` 推導；原因是 `Cover` 只承擔單一 card / preview image，而正文可以合法包含多張不同用途的 `<image>`
- Search result、section landing 與 `content-link` preview card 應共用同一個 default cover fallback contract：target 有 `Cover` 用自己的，沒有則依內容類型退回 shared default cover（`notes` 預設退回 `assets/images/Notes.png`，`writing` 預設退回 `assets/images/Writing.png`）

## Index Schema（穩定視圖）

索引 item 的核心欄位（語意層）：

- `title`：文章標題
- `tags`：目前內容語言下的 tag label list（字串陣列）
- `tag_concepts`：與 `tags` 同順序的 concept id list；未命中 ontology 時可為空字串
- `tag_labels`：concept id -> localized labels map；供 runtime 依目前 UI 語系重建顯示 label
- `summary`：一句話摘要
- `reading_time_minutes`：供 preview / 卡片顯示的估讀時間（分鐘；若內容未啟用則為 `0`）
- `lang`：內容語言
- `canonical_id`：同一篇內容跨語言版本共享的分組 ID
- `status`：內容可見性（目前規劃 `published` / `drafting`）
- `pinned`：是否屬於 pinned writing（目前排序 boost 只在 writing 的 search / section landing 生效）
- `priority`：pinned writing 之間的次排序鍵（數字越大越前）
- `published_at`：內容公開日期（若有）
- `last_modified_at`：內容最近更新日期（若有）
- `content`：用於搜尋與摘要/preview 的文字內容

- `content_markdown`：給 Garden 全文閱讀視圖用的 core markdown 正文
- `preview_markdown`：給 Garden / search preview 用的 core markdown 摘要；若入口卡片已有 `summary`，應優先使用 `summary`，`preview_markdown` 僅作 fallback
- `url`：以 Garden 入口為 context 的相對連結（維持可用）
- `path`：以 repo root 為基準的相對路徑（跨入口連結解析的共用基準）
- `section`：`notes` / `writing` / `canvas` / `page`
- `related`：related candidate list（由 indexer 生成的 base 相似度）

## Query / Filter 語意（搜尋層）

目前的共用搜尋語意（由 SearchCore 實作）：

- Tokenization：英文/數字用字串 token；CJK 用單字元 token
- Query：TF‑IDF + inverted index 做 ranking，並保留 substring fallback（容錯）
- Tag filter：AND 語意（多 tag = 交集）；若 tag 命中 ontology，應優先以 `concept_id` 比對；未命中 ontology 時才退回 trim + case-insensitive 的字串精準比對
- Tag naming：對外顯示優先讀 `data/Ontology/tags-ontology.json` 的 `labels.{lang}`；未命中的 tag 保留 source authoring，不強制統一英文
- Tag detail route：可點擊的 tag detail 預設收斂到 `tag/index.html`；runtime 可帶 `?concept=...&tag=...`，並向後相容既有 `?tag=...`
- Pinned writing：只在結果已命中 query/tag filter 後做排序 boost；不繞過 filter，也不把未命中的內容硬塞進結果
- Related：indexer 先算 base 相似度；UI 可以再用行為信號做輕量 rerank
- Search page 的預設排序語意應明確為 `relevance`，而不是模糊的 `default`：代表 search engine ranking（TF‑IDF + pinned / priority + canonical collapse；空 query 時可再加 recent signal）；UI 可以把這個模式顯示成 `Default`，但底層語意不可漂移
- Search page 的手動 sort（`published` / `modified` / `reading time`）屬於使用者對目前結果集合的顯式重排；UI 必須保留切回 `relevance` 的可見入口，避免把預設智能排序與手動排序混成同一個概念

## Tag Ontology（MVP）

目前先提供一版最小 ontology 映射檔：`data/Ontology/tags-ontology.json`。

- 單一節點用 `concept_id` 當穩定識別（不是拿顯示字串當唯一真相）
- `labels` 放各語言顯示字串（例如 `en` / `zh-Hant`）
- `aliases` 放可接受的舊寫法與同義詞（含大小寫差異）
- `concept_id` 與對外顯示 label 必須分離；`concept_id` 只承擔穩定識別，`labels.{lang}` 才是對外文字
- 生成層應依內容 `Lang` 輸出對應語系的 `site:tags` label；索引層則同步輸出 `tag_concepts` / `tag_labels`，讓 runtime 可依 UI 語系重建顯示
- 生成層與索引層都應優先用 ontology 做 alias 正規化；避免 source / HTML / search index 各自長出不同 concept 判斷規則

### i18n-aware Search（規劃中的搜尋契約）

若站點引入多語言內容，搜尋層不能再把所有語言版本視為完全等價的文件集合；否則關鍵字相關度容易被跨語言重複訊號扭曲。

- index item 應預留語言相關欄位（至少包含 `lang`；若未來需要再加 `canonical_id` / `available_langs`）
- Search 與 related/recommendation 應優先同語言；同語言結果不足時，才考慮跨語言補充
- 不應直接把不同語言版本做無差別單一 ranking，特別是當中文內容常混用英文術語時（例如 `TF-IDF`、`GPU`、`SQL`）
- 若同一篇內容存在多語言版本，搜尋結果需避免因共享 token 而在 ranking 中互相放大、造成重複取重

這裡的重點不是「永遠不能跨語言搜尋」，而是：

- 預設同語言優先
- 跨語言是補充，而不是一開始就與同語言結果完全混排

## 多語言內容策略（規劃中的內容契約）

多語言策略採分層處理，而不是要求所有頁面、所有文章都預設雙語：

- 基礎 page（例如 `Home` / `About` / `Projects` / section landing）可以支援多語言
- `notes/` / `writing/` 預設單語；只有少數文章可 opt-in 提供多語言版本
- 單篇文章是否支援多語言，應由該篇內容自己的 metadata/index 欄位表達，而不是假設全站所有文章都共享同一組語言
- 目前第一輪實作採混合策略：
  - 基礎 page 用 runtime i18n（依全站語言偏好切換文案）
  - 文章多語言用「每種語言各自一份 HTML」；再由 `canonical_id` 把它們連回同一組內容

這個分工的契約是：

- runtime i18n 只負責基礎 page 的 UI 文案，不負責整篇文章正文的翻譯
- 文章若支援多語言，不在同一份 HTML 內切整篇內容；而是直接跳到另一份對應語言的 HTML
- linking 不應靠手拼 URL 規則，而應透過 `canonical_id` / index 內的多語言分組資訊尋找對應版本
- 同一篇文章的不同語言版本，建議放在同一個資料夾內，並在檔名直接帶語言 suffix（例如 `foo-zh-tw.md` / `foo-en.md`）
- 即使目前只有單語內容，也建議提早採用 suffix 命名，避免未來再做一輪全面遷移
- metadata 的真相來源仍是 `Lang` + `canonical_id`；檔名 suffix 是可讀性與維護慣例，不是唯一識別來源
- 若決定做 repo-wide 命名重整，可直接採完整 refactor，不保留舊無 suffix URL；但必須同步更新站內引用、索引與相關文件

若文章提供多語言版本，系統層至少需要支援這幾件事：

- 在列表與單篇頁辨識該篇是否支援多語言
- 能查出實際可用語言列表
- 語言切換只在有對應內容時出現
- 搜尋與 section landing 預設只顯示每個 `canonical_id` 的首選語言版本，避免同一篇內容重複出現多次

## `file://` 與載入策略

在 `file://` 受限場景，`fetch()` 容易被瀏覽器擋掉，所以索引需要提供 JS 版本：

- 優先用 `<script src="search/search-index.js">` 載入 `window.SITE_SEARCH_INDEX`
- 如果環境允許，才用 `fetch("search/search-index.json")` 作為 fallback

開發時仍建議用 `python3 -m http.server` 起本機靜態站，避免 file 協議差異導致的誤判。

站根路徑與快取戳記：

- 共用程式一律用 `resolveProjectPath(rel)`（runtime 內）或 `window.LudwigSite.resolve(rel)`（runtime 之外）組出站內網址。根目錄由 `core/site/01-bootstrap.js` 自己的網址推出；不要再依 `/notes/`、`/labs/` 這類資料夾名稱猜根目錄（`tests/test_page_shell.py` 守門）。理由見 `docs/design/site-design.md` 決策 19。
- 本地資源的 `?v=` 是檔案內容雜湊，由 `tools/asset_versions.py` 產生，不要手打日期。改了共用檔之後跑 `python3 cli.py stamp-assets`（`build-pages` 與內容生成器也會自動處理）；`tests/test_asset_versions.py` 守門。理由見決策 20。

## Standard Generators（內容頁生成邊界）

`tools/create_content.py` 是全站唯一的標準內容頁生成器；不同 section 透過 `--content-dir` 與 source/output 路徑區分。

- 生成器的責任是輸出穩定、theme-aware、可被索引的標準內容頁
- 允許少量不同排版 style，但 style 屬於排版層，不應反向逼 parser 為了 presentation 擴充過多 gadget
- compile-time template / renderer 應放在 `tools/content_styles/`；瀏覽器實際載入的內容頁 CSS 應放在 `assets/css/content-page/`，避免把全站內容頁殼層誤收進 `garden/`
- site-level shared chrome 與 content generator shared partial 應分層：`pages/_shared/` 負責 page shell SSOT（例如 navbar），`tools/content_styles/_shared/` 只負責內容頁生成流程的 shared partial；內容頁若需要 navbar，應在生成階段讀 `pages/_shared/navbar.html`
- 若需求主要是特殊視覺、特殊互動或高度客製 layout，應走 custom page / custom style，而不是污染標準生成器契約
- parser 應優先支援有語意價值的 component；例如插圖應優先走 `<image>`，而不是鼓勵 raw `<img>`
- Timeline runtime 若同時存在多個 ongoing `period`，可在視覺層把尾端 `period-end` 收斂成單一 `Present / 至今` cluster；但 cluster 只屬於 projection / render，source data 仍維持逐筆 event
- Timeline 若支援 `category` facet，應只作為 badge / filter 等輕量語意來源；theme / palette 仍負責主色彩系統，不讓 category 再長出第二套固定色碼契約
- Copilot 可見性若支援 settings 偏好，應由共用 settings runtime 管理單一 localStorage 值（`off / home / all`），並由 `copilot.js` 依頁面類型解讀；`pages/settings.html` 仍是 settings page surface，不屬於 `_shared` partial

日常工作流可透過 `cli.py` 包裝批次重生 source-driven 內容：

- `python3 cli.py build <source.md>`：重生單篇 HTML，並更新 search index
- `python3 cli.py build-all --content-dir notes|writing|canvas`：重生單一 section
- `python3 cli.py build-all --content-dir all`：重生整個 repo 下的 source-driven content，完成後統一更新 search index
- `python3 cli.py translate --source ... --target-lang ...`：產生另一語言版本 source（`.md`）

## Translation Workflow Contract（source-driven）

翻譯走 source-driven：`tools/translate_content.py`（`cli.py translate` 為上層包裝）只翻 `<meta>` 的 `Title` / `Summary` 與正文自然語言，不改 `Tags`、`Slug`、`Output`、`Status`、`CanonicalId` 與自訂 block 骨架；`secret.txt` 必須排除在版本控制外。入口、可翻欄位、credential、backend、model store、輸出命名與 dry-run 的完整契約見 [translation-spec.md](translation-spec.md)。

只要 source `.md` 的 `<meta>` 已提供必要欄位（至少 `Title` / `Tags` / `Summary`，以及可選的 `Output` / `Style` / `Status` / 日期欄位），標準內容頁就應能被再現性重生，不需要手動維護第二份 HTML metadata。parser 的穩定邊界（Markdown 子集、結構化 block、inline explanation、`<rawhtml>` 逃生門、已移除的 `<section>` 語法）見 [parser-spec.md](parser-spec.md)。

## Page-scoped Source Data（非內容型 source contract）

某些不是內容頁本體、但又不適合硬寫在 JS 裡的 surface，可以有獨立的 source-driven data contract。

目前先收斂成：

- 資料檔放在 `assets/data/`
- authoring 應維持明確 schema，而不是自由 JSON
- runtime 可以 parse 並投影成 UI 需要的 shape，但 projection 不應回寫成新的手動維護資料
- 若同一份資料存在多個資訊尺度，應由 source metadata 表達 visibility contract，而不是靠 view 層硬編碼過濾規則

Timeline 是第一個明確採這條路的 page-scoped source data：source of truth 為 `data/Timeline/timeline.json`，`point` / `period` 事件、`scale` 可見性、`period` 投影、`end = "present"` 與 `references` 解析見 [timeline-design-spec.md](timeline-design-spec.md)。

Labs Toolkit 工具庫（`labs/toolkit/index.html`，密語模式顯示 Grimoire 魔導書）也採同一條路：

- source of truth：`data/Toolkit/toolkit.json`（`version`、`stale_after_days`、`categories`、`items`）
- item 欄位：`id`（kebab-case）、`kind = template | blueprint | prompt | skill`（種類）、`category`（用途）、可選 `format = text | artifact`（覆寫預設展示格式）、三語 `title` / `summary`、`source`、`reference`、`verified_with`、`verified_at`（`YYYY-MM-DD` 或 null，兩者需同時設定或同時為 null）、`status = active | deprecated`、`replaced_by`。種類和用途是互不依賴的篩選維度；`reference` 對本站原創資源寫 `Ludwig`，外部引用／借鑑資源寫原始 HTTPS 網址，展開項目的資訊欄固定顯示 `Reference`
- `kind = skill` 的 `source` 若為本站自建實作直接指向 `skills/<name>/SKILL.md`，不得複製第二份；外部或精選 Skill 的摘要/實體亦可收錄於 `skills/` 或 `data/Toolkit/`；`kind = blueprint` 的 `source` 是 `blueprints/<name>/DESCRIPTION.md`，`blueprints/` 裡每份藍圖都要上架；Prompt 本體在 `data/Toolkit/prompts/`，通用範本與指南在 `data/Toolkit/resources/`，僅提煉可公開重用的內容
- 可選 `files` 宣告檔案（字串或 `{ path, label, lang }`）；`path` 預設相對 `source` 所在資料夾，`skills/`、`data/` 開頭則相對 repo root；`label` 控制顯示名稱，未設定時使用 `path`。未提供 `files` 時只顯示 `source`。
- 呈現格式統一收斂為兩種（`text` 與 `artifact`），可由項目顯式指定 `format`，否則依規則推導：多檔且全部標記 `lang` 為語言版本，維持 `text` 並於頂部提供語言切換分頁（預選站點語言，繁簡中文可互相 fallback）；單檔 Prompt 亦為 `text`，展開直接顯示正文。所有 `skill`、`template`、`blueprint` 以及無 `lang` 的多檔套組則為 `artifact`，展開統一以左側檔案／資料夾樹呈現。其中所有 `skill`（含只有單一 `SKILL.md` 者）與多檔／巢狀套組均帶 `root_folder` 根目錄與「下載資料夾（.zip）」，單檔獨立 `template`（如 `AGENTS.md`）則直接於樹根列出該檔案、不額外包資料夾也不顯示 ZIP 下載。語言版本與資料夾套組仍不應混於同一條目。
- 資料夾樹可收合，手機版由「檔案」按鈕展開；`.md` 以 Markdown 渲染，開頭 YAML frontmatter 保留原始換行及分隔線，連結相對目前 source 檔案解析；其他文字檔以原始碼顯示，附行號，並對 Python、JavaScript／TypeScript、JSON、YAML 與 TeX 上色（`assets/js/code-highlight.js`，顏色由 Palette accent 推導）；行號由 CSS 產生，選取與複製都不含行號。Word、圖片、PDF 與 ZIP 二進位檔提示下載、不可複製文字，單檔與整包下載均保留原始位元組。整包 ZIP 包含 `root_folder`／各檔顯示路徑與原始位元組；全部檔案載入成功才開始下載。`root_folder` 可選，預設使用 `source` 的父資料夾名，須是單一安全路徑段；套組檔案顯示路徑須是相對、安全且互不重複的路徑。`kind = skill` 或 `blueprint` 的 `files` 必須列出該資料夾內所有檔案（`tests/test_toolkit_data.py` 守門），且 `.assetsignore` 對 `skills/*/scripts/`、`skills/**/*.py` 、`blueprints/` 與 `data/Toolkit/resources/` 整個資料夾例外放行，GitHub Pages 也不經 Jekyll 部署（否則 `SKILL.md` 會被轉成 `.html`），確保正式站讀得到原始檔。
- Prompt 內的 `{{...}}` 是可替換欄位，頁面會高亮顯示：使用者貼入的輸入寫成 `{{在這裡貼上文章}}`；有預設值的參數（題數、題型、難度配比、讀者輪廓等）寫成 `{{名稱：預設值}}` / `{{name: default}}`，讓使用者知道可以直接改；前面已經有「名稱：」標籤時，欄位只寫預設值（`模式：{{混合題型}}`、`Identity: {{...}}`），否則頁面會把名稱顯示兩次（`tests/test_toolkit_data.py` 守門）
- 卡片標題列保持精簡，不重複掛載格式或驗證狀態徽章（僅已停用條目顯示 `已封存 / Archived`）；展開後右側欄固定顯示 `格式 / Format`（說明為 `純文字 / Text` 或 `Artifact`，`verified_at` / `verified_with` 若有填寫仍於側欄記錄最後驗證資訊）；密語模式只改呈現文案，不改資料來源、格式推導或篩選語意
- 外部 Skill 收錄為 Toolkit 的 Skill 條目，`reference` 指向原始 Skill 網址，保留可公開重用的流程與規範；本地名稱以資料夾為準：`SKILL.md` 的 `name`、標題、呼叫名稱與 Skill 間互相引用都使用本地名稱，上游名稱只留在 `reference` 與 `skills/README.md` 的來源連結
- 清單每頁 12 項，頁碼寫在 `?page=`；搜尋框與種類、用途同在篩選卡片內（用途標籤下方、撐滿寬度），項數留在清單上方；搜尋比對所有語言的 `title` 與 `summary`（以空白分隔的字詞須全部出現），與種類、用途篩選疊加，結果跨頁計算。改變搜尋或篩選會回到第 1 頁並收合展開的條目。分頁與文字比對由 `assets/js/list-view.js` 提供，與文章列表（`section-landing.js`）共用
- `skill`、`template`、`blueprint` 另有「複製 Prompt」（主要按鈕，已封存的條目不顯示）：把檔案內容接在一段說明後面，貼到任何 AI 就能直接做、直接照做或直接填寫，不必下載。說明文字與介面同語言，由 `assets/js/toolkit-prompt.js` 依種類產生，條目不另外寫 Prompt。藍圖只附 `DESCRIPTION.md`，不附實作；二進位檔與超過 12 萬字元上限的檔案不附內容，改在 Prompt 裡列出檔名，並提示要另外下載
- 守門測試：`tests/test_toolkit_data.py`、`tests/test_list_view.py`、`tests/test_toolkit_prompt.py`
- `agent-rules-template` 是 `data/Toolkit/resources/agent-rules-template.md` 內可替換的通用範本；目錄文案由 `toolkit.json` 維護，不能另寫一份卡片摘要
- `agent-handoff-template` 是 `data/Toolkit/resources/agent-handoff-template.md` 內可替換的短期交接範本；根目錄 `HANDOFF.md` 只記 Agent 最近停點，不承接 `TODO.md` 的總體與長期待辦，並由 `.assetsignore` 排除於網站資產之外
- `description-template` 是 `blueprints/<name>/DESCRIPTION.md` 的範本；藍圖須保留範本的章節，每項功能與安全邊界都有案例，附帶的實作也會執行自己的案例（`tests/test_blueprints.py`）
- `project-todo-template` 與 `project-review-template` 分別提供未完成任務與已完成待作者驗收的範本；兩者用同一套欄位（背景、驗收、交付內容），做完時整筆移過去並補上實際成果。使用 Project Organizer 時，兩份檔案仍留在根目錄，用選填的 `Goal` 連到目標（守門：`tests/test_organizer_dashboard.py`）；根目錄 `TODO.md` 與 `REVIEW.md` 各守職責，`REVIEW.md` 由 `.assetsignore` 排除於網站資產之外
- `experiment-log-template` 與 `insight-template` 是一組研究紀錄範本，兩者放在所屬模型或元件旁，而非一律放在 repo root：`Experiment-log.md` 是依日期累積、最新一天置頂的實驗日誌（Motivation / Details / Settings / Expectation / Key Metrics / Results / Conclusion，預期在執行前寫定）；`INSIGHT.md` 收斂跨 run 仍成立的 Insights、Facts、Limitations 與編號 Hypothesis，並註明出自哪筆實驗。後續工作仍回到 `TODO.md`，兩者都不承接 backlog
- `experiments-template` 與 `app-template`（Experiment Framework／實驗框架、App Framework／應用框架）是兩個可執行、可單獨使用的範本，分別解壓成 `experiments/` 與 `app/`。`experiments/` 採 Kuriyo 的排法（模組 → 家族 → 變體；模組可以前後相接，也可以平行後再合併，由 `pipeline.json` 決定，`Pipeline/` 比照同一套，功能 → 候選鏈路，run 版面也相同）；`app/<功能>/` 直接放一份選定的 `pipeline.json` 與它的 `nodes/<名稱>/`，不分家族與變體，因為 app 只放選定的做法；權重集中在 `app/models/<名稱>/` 供各功能共用，其他共用程式放 `app/core/`。範例一律用 `Feature`、`ModuleA`、`Family` 等通用名稱，不綁特定任務。執行 DAG 的 `runner.py` 只維護 `app/core/` 一份，實驗範本以檔案路徑引用它；兩個資料夾並排時，實驗端改用 `app/` 的那份。`.gitignore` 的來源檔叫 `gitignore.txt`，以免影響本 repo。`tests/test_project_templates.py` 依下載後的檔名重建資料夾，檢查單獨使用、並排使用與採用流程。

## Core Markdown Extraction（給 Reading Mode / Garden）

Reading Mode / Garden 直接讀 `.md` source 時，不需要理解整份 extended markdown：metadata parser 必要時另讀 `<meta>`，markdown extractor 只讀 core markdown 正文；標準 pipe table 屬於 core markdown。Core Markdown Subset 與 Markdown Table 的語法與邊界見 [parser-spec.md](parser-spec.md)。

## Image Viewer Contract（Canvas / Notes / Writing）

- 圖片放大互動採全站共用 runtime，避免各入口各自維護 lightbox
- 基本互動：點擊圖片開啟放大檢視、`Esc` 關閉、手機可直接點擊背景關閉
- 連結優先規則：
  - 若圖片包在 `<a>` 裡，預設優先放大（不直接跳轉）
  - 使用者按住 modifier key（`Cmd/Ctrl/Shift/Alt`）點擊時，保留原本連結行為
  - 若 `<a data-image-viewer="link-only">`，強制以連結跳轉為優先
- 互動需維持 `file://` 可用，不依賴後端

### Information Tooltip（inline explanation）

讓作者對特定詞彙或片語補一段短說明，而不必把正文打斷成額外 block。source 語法、ontology、`scan-information` helper、文案順序與 UI 行為見 [inline-enhancement-spec.md](inline-enhancement-spec.md) 的 Information Contract。

### Garden Markdown Rendering

- Garden React renderer 使用標準 markdown pipeline：`react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex`
- 目標是讓 list / table / inline math / block math 走同一套正式語意，而不是在 UI 層維護另一份手寫 markdown parser
- Search page 與 section landing 的 preview 仍可用較輕量的 preview renderer，但 Garden 的全文閱讀視圖應以標準 markdown renderer 為準

## Notes Extras（可選增強）

原則：Extras 不改動 index schema，也不影響基本搜尋/導覽；它們是單篇內容的 UI enhancement。

- 互動 / authoring semantics 的長期規則已收進 `docs/rules/non-regression-rules.md`
- 這裡只保留與 parser / runtime / 跨 view 降級策略有關的 spec

目前可視為 notes / writing / canvas 單篇頁的可選增強：

- Related posts
- Meta sidebar 的 `Copy Markdown` / `Download Markdown`
- Quick quiz
- QA generator prompt

規則：

- 這些 extras 不應成為 indexer / Search / Garden 可用性的前提
- 即使單篇頁完全不掛這些 enhancement，只要 `<head>` metadata contract 成立，索引與基本導覽仍應可運作
- 若內容頁是由 source `.md` 再現性生成，Meta sidebar 應固定提供 `Copy Markdown` / `Download Markdown`

## Repo Topology（Core / Subsystems）

我們用「core contract vs subsystems」來降低耦合、降低理解成本：

- Core（共用區）：放所有入口都可能依賴的能力與 token（例如 Theme/Palette、SearchCore、共用 UI/工具）
- Subsystem（額外子系統）：像 Garden 這種入口可以自帶資產與 build 產物，但不應反向定義 core contract

`core/`（規劃中的目標邊界）：

- 可以放：SearchCore、共用 schema/type 定義、共用 UI utilities、Theme/Palette token（若之後想抽出）
- 不放：生成物（search-index.*）、任何 subsystem 的 build output、以及只服務單一入口頁的 UI

`search/`（資料與生成層）：

- 放 indexer 與生成物（`search-index.{json,js}`）
- 不放 UI 與 theme/palette（避免把資料層變成大雜燴）

`portals/`（子系統與已完成世界統合區）：

- 放 Aetheria Portals 傳送門專用 UI、原始碼（`portals/src/`），以及 build output（`portals/index.html` 與 `portals/assets/`）
- 作為通往其他境域的通道：站內 Realm（`portals/realms/garden/`，Digital Garden）與其他 repo 自己部署的網站（外部傳送門，例如 Pensieve），全部登錄在 `data/Portals/portals.json`
- 採純前端 Web Audio API 與 Canvas 繪製，無外部伺服器依賴，靜態開箱即用

`portals/realms/garden/`（子系統）：

- 放 Garden 專用 UI、資產、以及 build output（例如 `portals/realms/garden/floral-assets/`）
- 但仍只讀 `window.SITE_SEARCH_INDEX`，不自己產生第二份索引
- `portals/realms/garden/index.html` 的 floral runtime 與主站 `core/site/`（原 `core/script.js`）的 theme runtime 屬不同責任邊界；預設允許各自演進，不強制共享 ambient effect 實作

Pensieve（儲思盆）2.5D 等軸測記憶空間已搬到獨立 repo [ChaoChienHung/Pensieve](https://github.com/ChaoChienHung/Pensieve)，以 GitHub Pages 發布；引擎、角色資料與編譯工具都在那裡，Ludwigia 只保留 Portals 的外部傳送門。

## 生成物策略（Deploy Artifacts Whitelist）

目標：靜態站要能被「直接打開」與「被部署」；因此少數生成物屬於部署必需品，必須納入版本控制；其餘一律視為本機或 CI 生成物，必須進 `.gitignore`。

### 為什麼 `search/search-index.{json,js}` 必須進版控

- 它是全站搜尋/瀏覽的資料來源（`window.SITE_SEARCH_INDEX` 的唯一來源）
- 靜態站沒有後端，入口頁必須能直接讀到索引（含 `file://` 場景）
- 若 schema/內容影響索引，必須同步更新並納入版本控制，避免「改內容忘記更新 index」

### 為什麼 `portals/realms/garden/floral-assets/` 與 `portals/assets/` 必須進版控

- `portals/realms/garden/index.html` 與 `portals/index.html` 直接引用這兩個資料夾的 build 產物
- 不提交會導致 Garden 與 Portals 入口在別人的機器或純靜態 Pages 上不可用（除非他自己 build）

### 目前白名單

必須 commit 的生成物完整清單只維護在 `AGENTS.md` 的 `Generated artifact whitelist`；其餘生成物（例如 `portals/realms/garden/_floral_dist/`）必須 ignore。

## 響應式分層架構與 i18n 作用域契約（Responsive & i18n Architecture）

行動端與桌面端的資訊密度分流、無損雙態標籤（Dual-Span）、SSOT 不分裂，以及 i18n 選擇器的容器作用域與微觀子節點更新，屬於不可退化約束，見 [ui-and-data-rules.md](../rules/ui-and-data-rules.md) 的「小螢幕導覽、響應式標籤與 i18n 隔離」。

## CI / Guardrails（合併前自動擋壞）

核心方向：

- 只要改了內容或 indexer/schema，就必須重生並提交 `search/search-index.{json,js}`
- 用自動化檢查去擋「改了 notes 忘記更新 index」與「入口頁壞掉」
- 透過 `tests/test_skills_credentials_data.py` 自動化守門：確保所有 `i18n/navbar.json` 選擇器皆具備容器作用域，以及行動端雙態多語鍵值之完整性。

若要改動這些守門規則，先確認 `AGENTS.md` 的不可退化原則仍成立。
