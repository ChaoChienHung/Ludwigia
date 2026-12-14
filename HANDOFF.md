# Handoff

這是給接手 Agent 的短期工作快照：只記上一個 Agent 剛停在哪裡，以及如何接續。與 `TODO.md`、`REVIEW.md` 的分工見 `README.md`「文件分工」；不把兩者的未指派事項搬進這裡。更新時覆寫過期資訊，不累積逐日紀錄。目標不超過 2,000 tokens；UTF-8 硬上限 6 KiB（`tests/test_handoff.py` 守門；設計理由見 `docs/design/documentation/documentation-design.md`）。

## 快照（Snapshot）

- 更新：2026-12-11。分支 `main`（前次 `9edd185`）；本輪工作區將 `Notes` 與 `Writing` 整合為單一 `Writing` 閱讀入口，並置頂 4 篇招牌文章，待作者確認後提交。
- 停點：已更新導覽列 SSOT、`core/search-core.js`（支援 `writing,notes` 與跨區 `pinned`）、`writing/` 與 `notes/` 入口、Portfolio 卡片、4 篇精選文章 `Pinned: true`（`Priority` 10/9/8/7）與搜尋索引；待確認是否 commit/push。
- 工作區：`notes/mtgr/` 改動來源不明、`ludwigia-article-plan.md` 與 `notes/business-recsys-and-generative-retrieval-practice/` 含內部素材，三者都不提交。以 `git status --short` 核對。

## 2026-12-14 task-orchestrator 與移除 multithread-conductor

- Status：新增原創 skill `skills/task-orchestrator/`（SKILL.md + `references/brief-template.md`、`decomposition.md`），登錄 `skills/README.md` 與 `toolkit.json`；刪除 `skills/multithread-conductor/` 及其 toolkit 項目，`session-orchestrator` 內兩處引用改掉。`cli.py test` 通過，已 push。
- Open Issues：無。

## 2026-12-13 Labs 語言切換

- Status：Labs 首頁與 5 個子頁補上 `core/i18n.js`、`data-i18n-page` 與 preload，文案在 `i18n/labs.json`；`tag/index.html` 也補上 `core/i18n.js`，`tag-page.js` 補簡中並修正首次載入時標籤名未在地化。桌機與 375px 已驗證並已 push。
- Open Issues：無。

## 2026-12-04 Prompt 命名

- Background：作者希望精簡並整合 Toolkit Prompt 庫（涵蓋閱讀、寫作、學習與分析工作流）。
- Status：共 19 則 Prompt；`discussion-to-notes`（Note Extractor）與 `knowledge-scaffolding-review` 已納入因果邏輯鏈（`->`）規則。
- Open Issues：無。
- Next Steps：等待作者驗收 `REVIEW.md`。

## 2026-12-04 Toolkit 更新

- Background：新增 IEEE 會議論文資源，將 Guide 類型改為 Reference，從目錄移除原 checklist，並擴充 Project Documentation Framework，涵蓋文件入口、Agent、維護規則及各類文件骨架。
- Status：套組可整包 ZIP 下載；IEEE 已改為 Template，README 與 Word／LaTeX 檔案同放套組目錄（採用通用檔名）；frontmatter、連結與二進位下載已修正。見 `REVIEW.md`。既有工作區文章改動未觸碰。
- Open Issues：範本仍須按目標專案填入契約與命令；所提供的 IEEE `.tex`、圖片與 Word 範本之再散布授權尚未確認，公開部署前須查明。
- Next Steps：等待作者驗收 Toolkit、IEEE 指南與文件套組。

## 2026-12-13 站根路徑與快取戳記

- Background：作者同意處理兩項技術債：根目錄判斷有四份依資料夾名稱猜的副本；`?v=` 是手打日期，沒人更新，瀏覽器跑舊程式。
- Status：根目錄改由 `core/site/01-bootstrap.js` 自身網址推出（`window.LudwigSite`），其餘副本改為呼叫它；`?v=` 改為內容雜湊（`tools/asset_versions.py`、`cli.py stamp-assets`，生成器與 build-pages 自動蓋）；順修搜尋頁 `search-index.json` 404。理由見 site-design 決策 19、20。`cli.py test` 通過，瀏覽器確認 7 種頁面無 404。未 commit。
- Open Issues：`notes/mtgr/` 有作者未提交的修改，commit 時只能提交其戳記變更。
- Next Steps：作者確認後 commit 並 push。

## 進行中工作（In-progress work）

### 可攜文件範式（Toolkit 範本為源頭，Ludwigia 為實例）

- 背景：作者要一套其他 repo 也能照用的文件分工範式；Toolkit（`data/Toolkit/resources/`）放範本，`docs/` 不部署，所以對外範本不能放 `docs/`。
- 現況：
  - 分類與放置規則在 `docs/README.md`（用途 + 約束力、流程／知識／條件、spec vs rules、workflow vs skill、檔名後綴）。根文件分工只在 `README.md`「文件分工」。
  - `docs/` 依類別加後綴（`tests/test_doc_naming.py`）；範本與實例章節對應涵蓋 AGENTS、README、HANDOFF、TODO、REVIEW、`docs/README.md`、`docs/agents/`（`tests/test_doc_templates.py`）；新增 `docs-readme-template.md` 並登錄 Toolkit。
  - `system-spec.md` 收斂為總覽：翻譯、parser 邊界、Core Markdown、information tooltip、timeline references 的細節搬進專題 spec 後改為連結；白名單只留在 `AGENTS.md`；`<draft>` 格式只留在 `content-authoring-rules.md`。
  - `site-design.md` 依功能拆成 8 份 `*-design.md`，決策保留全域編號，逐行比對確認未遺失內容。
  - Toolkit：多資料夾資源以資料夾樹呈現（手機收合）；skill `files` 補齊並由測試守門；`.assetsignore` 放行 `skills/*/scripts/` 與 `skills/**/*.py`；修正手機卡片被擠成 46px 欄的既有問題。
- 待解問題：`non-regression-rules.md` 與兩份子系統 rules 仍有部分條目重複定義（未逐條收斂）；`tech/refactor-roadmap.md` 歸屬未定；`guide`／`specs` 中寫死的 `file:///Users/...` 連結未處理；skill 發現改由 `AGENTS.md` 直接列觸發表與 grep 指令；`.claude/skills/` 原生轉接未做。
- 下一步：等作者驗收 `REVIEW.md` 這批並決定是否 commit／push；再依作者選擇處理上列待解問題。

### 2026-11-27 文章寫作與 `<draft>` 骨架

- 背景：19 篇已發布 source 的 `<draft>` 已統一骨架與轉場標記；DCGR 正文已重寫。
- 待解問題：作者尚須 proofread DCGR 的語氣、技術分寸與公開邊界，並抽讀 19 篇骨架；其餘三篇新作待逐篇修訂。對外部署或履歷引用 DCGR 前依既定流程給主管確認。
- 下一步：依作者回饋逐篇調整；未另行 deploy。
