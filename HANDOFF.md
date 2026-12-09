# Handoff

這是給接手 Agent 的短期工作快照：只記上一個 Agent 剛停在哪裡，以及如何接續。與 `TODO.md`、`REVIEW.md` 的分工見 `README.md`「文件分工」；不把兩者的未指派事項搬進這裡。更新時覆寫過期資訊，不累積逐日紀錄。目標不超過 2,000 tokens；UTF-8 硬上限 6 KiB（`tests/test_handoff.py` 守門；設計理由見 `docs/design/documentation/documentation-design.md`）。

## 快照（Snapshot）

- 更新：2026-12-01。分支 `docs/portable-doc-paradigm`（已推三個 commit：`f820e33`、`a658f67`、`89fddce`）；本輪文件整併與 Toolkit 資料夾樹尚未 commit。
- 停點：作者用餐前要求「都做」：分工表收斂、specs／rules 去重、`site-design.md` 拆分、根文件範本對齊、Toolkit 資料夾樹。皆已完成；`python3 cli.py test` 全過，瀏覽器桌機／手機驗證 Toolkit 頁。
- 工作區：`notes/mtgr/` 改動來源不明、`ludwigia-article-plan.md` 與 `notes/business-recsys-and-generative-retrieval-practice/` 含內部素材，三者都不提交。以 `git status --short` 核對。

## 2026-12-04 Prompt 命名

- Background：作者希望精簡並整合 Toolkit Prompt 庫（涵蓋閱讀、寫作、學習與分析工作流）。
- Status：現有 5 則 Prompt 已調整（`quiz-generator` 納入高難度純單選與逐題互動，`answer-grader` 納入鼓勵／嚴格考試雙模式，`discussion-to-notes` 改為 `Note Extractor`／`筆記萃取`）；新增整合 14 則 Prompt（含 `prose-polish`、`plain-language-explainer`、`paper-analysis`、`first-principles`、`article-reader`、`framework-stress-test`、`code-study`、`algorithm-coach`、`vocabulary-drill`、`field-roadmap`、`data-analysis`、`resume-optimizer`、`advisory-council`、`prompt-architect`），共 19 則。
- Open Issues：無。
- Next Steps：等待作者驗收 `REVIEW.md`。

## 2026-12-04 Toolkit 更新

- Background：新增 IEEE 會議論文資源，將 Guide 類型改為 Reference，從目錄移除原 checklist，並擴充 Project Documentation Framework，涵蓋文件入口、Agent、維護規則及各類文件骨架。
- Status：套組可整包 ZIP 下載；IEEE 已改為 Template，README 與 Word／LaTeX 檔案同放套組目錄（採用通用檔名）；frontmatter、連結與二進位下載已修正。見 `REVIEW.md`。既有工作區文章改動未觸碰。
- Open Issues：範本仍須按目標專案填入契約與命令；所提供的 IEEE `.tex`、圖片與 Word 範本之再散布授權尚未確認，公開部署前須查明。
- Next Steps：等待作者驗收 Toolkit、IEEE 指南與文件套組。

## 2026-12-04 Pensieve 入口

- Background：作者要求 Pensieve 僅在 Ludwig 密語模式啟用後出現在 Portals。
- Status：全景門、快捷按鈕和歡迎文案依既有偏好顯示；重建 Portals 資產，桌機跨頁開關已驗證。
- Open Issues：這是介面可見性，直接連結仍使用原有解鎖畫面。
- Next Steps：等待作者驗收 `REVIEW.md`；375px 手機已驗證切換、密語開關、Pensieve 入口與時段操作。

## 進行中工作（In-progress work）

### 可攜文件範式（Toolkit 範本為源頭，Ludwigia 為實例）

- 背景：作者要一套其他 repo 也能照用的文件分工範式；Toolkit（`data/Toolkit/resources/`）放範本，`docs/` 不部署，所以對外範本不能放 `docs/`。
- 現況：
  - 分類與放置規則在 `docs/README.md`（用途 + 約束力、流程／知識／條件、spec vs rules、workflow vs skill、檔名後綴）。根文件分工只在 `README.md`「文件分工」。
  - `docs/` 依類別加後綴（`tests/test_doc_naming.py`）；範本與實例章節對應涵蓋 AGENTS、README、HANDOFF、TODO、REVIEW、`docs/README.md`、`docs/agents/`（`tests/test_doc_templates.py`）；新增 `docs-readme-template.md` 並登錄 Toolkit。
  - `system-spec.md` 收斂為總覽：翻譯、parser 邊界、Core Markdown、information tooltip、timeline references 的細節搬進專題 spec 後改為連結；白名單只留在 `AGENTS.md`；`<draft>` 格式只留在 `content-authoring-rules.md`。
  - `site-design.md` 依功能拆成 8 份 `*-design.md`，決策保留全域編號，逐行比對確認未遺失內容。
  - Toolkit：多資料夾資源以資料夾樹呈現（手機收合）；skill `files` 補齊並由測試守門；`.assetsignore` 放行 `skills/*/scripts/` 與 `skills/**/*.py`；修正手機卡片被擠成 46px 欄的既有問題。
- 待解問題：`non-regression-rules.md` 與兩份子系統 rules 仍有部分條目重複定義（未逐條收斂）；`tech/refactor-roadmap.md` 歸屬未定；`guide`／`specs` 中寫死的 `file:///Users/...` 連結未處理；跨 Agent 的 skill 發現機制（`.agents/skills/` 與 `.claude/skills/` 轉接）未定。
- 下一步：等作者驗收 `REVIEW.md` 這批並決定是否 commit／push；再依作者選擇處理上列待解問題。

### 2026-11-27 文章寫作與 `<draft>` 骨架

- 背景：19 篇已發布 source 的 `<draft>` 已統一骨架與轉場標記；DCGR 正文已重寫。
- 待解問題：作者尚須 proofread DCGR 的語氣、技術分寸與公開邊界，並抽讀 19 篇骨架；其餘三篇新作待逐篇修訂。對外部署或履歷引用 DCGR 前依既定流程給主管確認。
- 下一步：依作者回饋逐篇調整；未另行 deploy。
