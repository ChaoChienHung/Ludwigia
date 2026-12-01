# Handoff

這是給接手 Agent 的短期工作快照：只記上一個 Agent 剛停在哪裡，以及如何接續。`TODO.md` 管未完成與長期待辦，`REVIEW.md` 管已完成待作者驗收的工作；不把兩者的未指派事項搬進這裡。更新時覆寫過期資訊，不累積逐日紀錄。目標不超過 2,000 tokens；UTF-8 硬上限 6 KiB（`tests/test_handoff.py` 守門；設計理由見 `docs/design/documentation/documentation-design.md`）。

## 文件分工、分類軸與可攜範式

- 背景：作者要把文件分工整理成可攜範式：Toolkit（`data/Toolkit/resources/`）是框架與範本的源頭，Ludwigia 是第一個實例，其他 repo 之後照同一套範式。
- 現況：`docs/README.md` 已有「文件分類與放置規則」（用途 + 約束力）。`docs/author/` 已拆除：寫作指南／模板、測試指南移到 `guide/`，設計日誌與設計原則移到 `design/`；`docs/agents/` 確定保留為唯一可攜例外。待作者驗收，見 `REVIEW.md`。
- 驗證：`python3 cli.py test` 通過；`git diff --check` 乾淨；相對連結掃描無新斷鏈。
- 已完成（agents）：`docs/agents/` 與 `AGENTS.md`、`rules/non-regression-rules.md` 重複處改為連結；實例標題帶範本英文章節名；新增 `tests/test_doc_templates.py` 檢查範本與實例的章節對應及殘留佔位符（79 項測試通過）；範本補「已有根文件就連結」的說明；provenance 補一列。
- 已完成（workflows／templates）：新增 `docs/workflows/`（內容發布、文件同步、新增語言三份流程，自 `guide/` 移入並改名 `-workflow.md`）與 `docs/templates/`（寫作模板）；`docs/README.md` 補流程／知識／條件與 workflow／skill 判斷。Toolkit 對外範本留在 `data/Toolkit/resources/`，因為 `.assetsignore` 排除 `docs/`。
- 已完成（skills 分界）：分界定為「能否帶到其他 repo 用」。`markdown-to-note`／`-writing` 合併為 `docs/workflows/markdown-import-workflow.md`，`sync-md-from-html` → `html-to-md-sync-workflow.md`，`release-checklist` → `release-workflow.md`（順手修正 Garden 路徑、已廢止的 `<section>` 與 `<reviewkit>` 描述）；刪除 4 個 skill 與 Toolkit 的 `markdown-to-note` 條目（瀏覽器確認 Toolkit 頁正常）。規則寫在 `docs/README.md`，`AGENTS.md`、`README.md`、`skills/README.md` 各一行指向。
- 已完成（命名）：`design/`、`rules/` 改用類別後綴，`tests/test_doc_naming.py` 檢查 docs 各資料夾的後綴；已推到分支 `docs/portable-doc-paradigm`。
- 待解問題：讓非 Claude 的 Agent 也能發現 skills 的作法未定（目前靠 `AGENTS.md` → `skills/README.md`）。Toolkit 缺 `docs/README` 範本，一致性測試只涵蓋 `docs/agents/`。`site-design.md`（43 KB）依功能拆分、`tech/refactor-roadmap.md` 歸屬、`guide`／`specs` 中寫死的 `file:///Users/...` 絕對連結均未處理。
- 下一步：與作者討論跨 Agent 的 skill 發現機制；再補 `docs/README` 等範本，把一致性測試擴到根目錄文件。保留工作區既有文章變更，不自行延伸到其他 repo。

## 2026-11-27 文章寫作與 `<draft>` 骨架

- 背景：作者先前要求逐篇修訂推薦與排序文章、擴寫 DCGR GMV 篇、將 AWS Machine Learning Course 改為 `drafting`；最新要求讓所有明確 `Status: published` 的 `<draft>` 章節標題與轉場標記一致。
- 現況：19 篇已發布 source 的 `<draft>` 保留 `TLDR / NarrativeArc / Scope` 與選填 `FollowUps`，章節標題統一為 `- 段落角色｜核心主張：內容`，移除 `- 1.` 等重複編號；逐篇補開頭、承先、啟後、結尾與適用證據（英文稿用英文標記）。已更新 `docs/guide/writing-guide.md`、內容契約與結構測試；19 篇編譯至暫存輸出、完整測試 77 項通過，`<draft>` 外內容未改。前一輪 DCGR 正文已改成前情提要、介紹、白話原理、自行分析的局限、範式理解與未來展望；AWS 維持 `drafting`，搜尋索引不收錄。
- 待解問題：作者尚須全盤 proofread DCGR 的語氣、技術分寸與公開邊界，並抽讀這輪 19 篇骨架的轉場是否符合自己的論證判斷；其餘三篇新作仍待逐篇修訂。對外部署或履歷引用 DCGR 前依既定流程給主管確認。
- 下一步：依作者對骨架與文章的回饋逐篇調整；DCGR 改稿待作者閱讀；未另行 deploy。

## 工作區既有未提交檔案

- 背景：根目錄 `ludwigia-article-plan.md` 和 `notes/business-recsys-and-generative-retrieval-practice/` 是既有未追蹤內容。
- 現況：規劃稿與新筆記含內部素材，維持既有未提交狀態；本輪不納入提交。
- 待解問題：無。
- 下一步：無。
