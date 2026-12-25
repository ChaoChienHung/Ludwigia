# Handoff

這是給接手 Agent 的短期工作快照：只記上一個 Agent 剛停在哪裡，以及如何接續。與 `TODO.md`、`REVIEW.md` 的分工見 `README.md`「文件分工」；不把兩者的未指派事項搬進這裡。更新時覆寫過期資訊，不累積逐日紀錄。目標不超過 2,000 tokens；UTF-8 硬上限 6 KiB（`tests/test_handoff.py` 守門；設計理由見 `docs/design/documentation/documentation-design.md`）。

## Related

- `TODO.md`：未完成與長期待辦。`REVIEW.md`：待作者驗收。`AGENTS.md`：接手與更新本檔的規則。

## 快照（Snapshot）

- 2026-12-19：AGENTS 與 Toolkit 範本新增重複流程規則；跨 repo 文件同步與 Slurm skill 尚待比較整合。

- 更新：2026-12-15。分支 `main`，已推到 `4bff44f`；12-11 Writing 入口整合（`a2203cb`）與 12-13 站根路徑／快取戳記（`6efa667`）都已提交，等 `REVIEW.md` 驗收。
- 停點：repo 健檢修正（見下節）未 commit。`notes/mtgr/mtgr-zh-tw.html` 混有作者改動與新戳記，commit 時只提交戳記那幾行。
- 工作區：`notes/mtgr/` 改動來源不明、`ludwigia-article-plan.md` 與 `notes/business-recsys-and-generative-retrieval-practice/` 含內部素材，三者都不提交。以 `git status --short` 核對。

## 2026-12-25 Markdown Viewer 藍圖

- Status：`blueprints/`、`DESCRIPTION.md` 範本與 Toolkit 程式碼上色完成，見 `REVIEW.md`。`check_docs.py` 已修正長反引號區塊，其他 repo 的副本尚未更新。
- Open Issues：Viewer 還沒有實作。搜尋藍圖拆法、Script 是否改成 Blueprint、因果鏈寫作規則、Nexus／Mentorion 的 Viewer 與離線搜尋，都待和作者討論。

## 2026-12-15 Skill 讀取、文件檢查、巢狀 TODO

- Status：完成並列入 `REVIEW.md`，均未 commit。其他 repo 只新增 `tools/check_docs.py` 與 `TODO.md` 規則兩行，各自 `git status` 可核對。
- Open Issues：GitHub Pages 修正要 push 後才生效；5 個 repo 的 `check_docs.py` 仍回報失效連結或 HANDOFF 過大。

## 2026-12-14 task-orchestrator 與 repo 健檢

- Status：`skills/task-orchestrator/` 新增、`multithread-conductor` 移除、`AGENTS.md` 直接列 `docs/`／`skills/` 觸發（已 push）。健檢修正：`.gitignore` 加 `secret.txt`、`.env` 並以 `tests/test_repo_hygiene.py` 守門（也禁止 `file://` 連結）；三份 docs 的本機絕對連結改相對；README 地圖補 `i18n/`、`scripts/`、`.githooks/`、`.github/`；Garden 開發入口路徑對齊部署頁；三個 Vite 原型移除未使用的 `GEMINI_API_KEY` 打包；`labs/GalaxyWhale.png` 去掉檔名空白；Projects 輪播 4 個 GIF 以 ffmpeg 轉 H.264 mp4（25.8 MB → 2.4 MB），改用 `<video autoplay muted loop playsinline>`，桌機與 375px 已驗證。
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

## 進行中工作（In-progress work）

### 可攜文件範式（Toolkit 範本為源頭，Ludwigia 為實例）

- 背景：作者要一套其他 repo 也能照用的文件分工範式；Toolkit（`data/Toolkit/resources/`）放範本，`docs/` 不部署，所以對外範本不能放 `docs/`。
- 現況：
  - 分類與放置規則在 `docs/README.md`（用途 + 約束力、流程／知識／條件、spec vs rules、workflow vs skill、檔名後綴）。根文件分工只在 `README.md`「文件分工」。
  - `docs/` 依類別加後綴（`tests/test_doc_naming.py`）；範本與實例章節對應涵蓋 AGENTS、README、HANDOFF、TODO、REVIEW、`docs/README.md`、`docs/agents/`（`tests/test_doc_templates.py`）；新增 `docs-readme-template.md` 並登錄 Toolkit。
  - `system-spec.md` 收斂為總覽：翻譯、parser 邊界、Core Markdown、information tooltip、timeline references 的細節搬進專題 spec 後改為連結；白名單只留在 `AGENTS.md`；`<draft>` 格式只留在 `content-authoring-rules.md`。
  - `site-design.md` 依功能拆成 8 份 `*-design.md`，決策保留全域編號，逐行比對確認未遺失內容。
  - Toolkit：多資料夾資源以資料夾樹呈現（手機收合）；skill `files` 補齊並由測試守門；`.assetsignore` 放行 `skills/*/scripts/` 與 `skills/**/*.py`；修正手機卡片被擠成 46px 欄的既有問題。
- 待解問題：`non-regression-rules.md` 與兩份子系統 rules 仍有部分條目重複定義（未逐條收斂）；`.claude/skills/` 原生轉接未做（`AGENTS.md` 已直接列觸發表）。
- 下一步：等作者驗收 `REVIEW.md` 這批並決定是否 commit／push；再依作者選擇處理上列待解問題。

### 2026-11-27 文章寫作與 `<draft>` 骨架

- 背景：19 篇已發布 source 的 `<draft>` 已統一骨架與轉場標記；DCGR 正文已重寫。
- 待解問題：作者尚須 proofread DCGR 的語氣、技術分寸與公開邊界，並抽讀 19 篇骨架；其餘三篇新作待逐篇修訂。對外部署或履歷引用 DCGR 前依既定流程給主管確認。
- 下一步：依作者回饋逐篇調整；未另行 deploy。
