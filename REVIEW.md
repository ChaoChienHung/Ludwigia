# REVIEW

已完成、等待作者驗收的工作集中在此。格式照 Toolkit 範本 [project-review-template.md](data/Toolkit/resources/project-review-template.md)：整筆從 `TODO.md` 移過來，編號不變；保留 `背景與動機`、`驗收`，逐項勾選 `交付內容` 並補上實際成果（沒做的不勾，寫原因），再寫 `驗證`（含沒驗證的部分）與 `請確認`。頂層 `[ ]` 表示尚待審閱，只有作者能勾；驗收後移除該項，有 `意見` 就先處理。若發現新工作，另立 `TODO.md` task。只記可核對的成果與 Review 重點，不把未開始的待辦搬進來。

## Related

- `TODO.md`：後續與未完成的工作。
- `HANDOFF.md`：上一位 Agent 的停點。
- `AGENTS.md`：任務生命週期規則。

## 待作者驗收（Awaiting review）

- [ ] T-053 專案組織框架包含 `TODO.md`、`REVIEW.md`、`HANDOFF.md`（2027-01-01）
  - **背景與動機：** 框架會用到根目錄的待辦、驗收和交接，但三份範本要分開下載，別人拿到的不是完整的一套。
  - **驗收：** 下載一個 ZIP、放進 repo 根目錄就能用；範本仍然只有一份。
  - **交付內容：**
    - [x] ZIP 解開是 `project-framework/`，裡面有三份範本和 `project-organizer/`
    - [x] `project-organizer/README.md` — 安裝方式、已有同名檔案時不要覆蓋、要加進 `AGENTS.md` 的規則
  - **驗證：** 見 `tests/test_toolkit_archive.py`；把 ZIP 放進空的 repo，`dashboard.py` 可以執行。
  - **請確認：** 套件名稱要不要從「專案組織框架（Project Organizer）」改成 Project Framework。

- [ ] T-052 Agent 對話追蹤藍圖（2027-01-01）
  - **背景與動機：** Orbit 已經能列出各個 Agent 的對話，作者希望其他專案也能做出同樣的能力。
  - **驗收：** 沒看過 Orbit 程式的人，照這份就能做出來；每個功能和安全邊界都有案例。
  - **交付內容：**
    - [x] `blueprints/agent-session-tracker/DESCRIPTION.md` — 規格、各 Agent 的清單存在哪裡、10 個案例；草稿，不附程式
    - [x] 加入 Toolkit 和 `blueprints/README.md`
  - **驗證：** 完整測試；在瀏覽器打開 Toolkit 的條目。儲存位置是 2027 年 1 月在 macOS 上查的。未驗證：還沒有人照這份從頭做過；Windows 和 Linux 的位置沒查。
  - **請確認：** 名稱；要不要附上實作。

- [ ] T-038 新增 `omission-check`：檢查筆記有沒有漏掉原文（2026-12-31）
  - **背景與動機：** 整理筆記要同時做到精簡和不漏，單看其中一個都會失準；`adversarial-review` 對這件事太重。
  - **驗收：** 給原文和筆記，能指出漏掉或改變意思的地方並附上原句，也會看篇幅。
  - **交付內容：**
    - [x] Skill — `skills/omission-check/SKILL.md`，並登錄到 Toolkit 與 `skills/README.md`
  - **驗證：** 一篇 2,208 字的虛構文章。動過八處的筆記，檢查者八處都找到；完整的筆記沒有誤報，但漏看一句多餘的話。未驗證：檢查用的提示和 skill 裡的幾乎相同，但還沒照 skill 從頭走過一次。長文章也還沒試；短文章一步和兩步整理的結果幾乎一樣，所以「長文先列編號清單」目前只是推論。
  - **請確認：** 「大約四成篇幅」和「兩千字以內直接寫」是否合適。

- [ ] T-039 回答前先檢索（2026-12-31）
  - **背景與動機：** 搜尋工具已經有了，但規則沒有要求 Agent 使用，回答常常只靠當下想到的內容。
  - **驗收：** Agent 回答這個 repo 的問題時，先讀相關段落並附上出處；簡單的修改不受影響。
  - **交付內容：**
    - [x] 一條規則 — `AGENTS.md` 的 Getting Started
    - [x] 完整步驟 — `docs/workflows/knowledge-retrieval-workflow.md`，用現有的 BM25 藍圖
    - [x] 範本也加上 — `data/Toolkit/resources/agent-rules-template.md`
  - **驗證：** 用四個真實問題試搜 `docs/`，三個在前五筆找到相關文件；「為什麼不做 plan 資料夾」沒有找到，所以流程先看索引。未驗證：還沒觀察 Agent 是否每次都照做；其他 repo 沒有動。
  - **請確認：** 「要」和「不用」的界線是否合適。

- [ ] T-040 精簡 skills：評審合成一個，移除 draft-refiner（2026-12-31）
  - **背景與動機：** 匯入的 skill 有幾個互相重疊；評審流程一定要三家公司的模型，在沒有那些工具的電腦上跑不完。
  - **驗收：** 只靠 subagents 就能走完整個評審流程；Toolkit 和說明裡沒有指向已移除 skill 的連結。
  - **交付內容：**
    - [x] `ship-ready` 併入 `council-review` — `skills/council-review/SKILL.md`，三個全新的 subagents 分別看正確性、受眾和風險，最多兩輪
    - [x] 移除 `draft-refiner` 和 `ship-ready` — 目錄與互相引用已更新
  - **驗證：** `python3 cli.py test`。未驗證：還沒用新的 `council-review` 實際評審過一份成果。
  - **請確認：** 三個角度是否合用；改成只給「可以出去／要修改」而不打分數是否合適。

- [ ] T-041 TODO.md、REVIEW.md 範本改成可以逐項對照，並能連到目標（2026-12-31）
  - **背景與動機：** 驗收時看不到原本說好要交付什麼，也不知道為什麼要做，得翻好幾份檔案。
  - **驗收：** 先在 `TODO.md` 寫好背景、交付內容和驗收；做完整筆移到 `REVIEW.md`，在同一筆就能對照承諾與成果。
  - **交付內容：**
    - [x] 獨立的 `TODO.md`、`REVIEW.md` 範本 — `data/Toolkit/resources/project-todo-template.md`、`project-review-template.md`
    - [x] 待辦與驗收留在 repo 根目錄，用選填的 `Goal` 連到目標 — 原本放進每個目標，但其他 Agent 會找不到，所以改回來；`goal.md` 不再另寫下一步
    - [x] 對話紀錄的格式與規則 — `project-organizer/README.md` 的 Conversation Records，Orbit 會讀取
    - [x] dashboard 工具列出等你確認和要你決定的工作 — `project-organizer/tools/dashboard.py`
    - [x] 應用框架只留「執行選定的做法」 — 評測與挑選的說明移到實驗框架
  - **驗證：** `tests.test_organizer_dashboard`、`tests.test_toolkit_data`、`tests.test_doc_templates`、`tests.test_project_templates`。未驗證：對話紀錄還沒在真實工作中用過；只有 Orbit 換成新格式，其他專案的 `TODO.md` 與 `REVIEW.md` 沒有動。
  - **請確認：** 欄位會不會太多；應用框架與實驗框架的界線是否清楚。

- [ ] T-042 Toolkit Project Organizer 改為每個目標一個資料夾（2026-12-31）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] 目標和子目標共用 `goals/goal-template/`，各有 `goal.md`（含開始日、期限、前置目標）、`UNKNOWN.md` 與 `facts/index.md`，子目標可以再往下拆。兩個以上目標會用到的事實移到最上層 `facts/`，由各目標的 `index.md` 指過去。
    - [x] 里程碑併入 `goal.md`，移除 `goals/milestones/` 與最上層 `unknown/`。
    - [x] 不放手寫的 dashboard，改由 `tools/dashboard.py` 從各目標整理出來，預設只顯示，加 `--write` 才輸出 `dashboard.md`（不覆蓋手寫的檔案），也依三個分類列出未知，並指出互相衝突的日期。
    - [x] 另加 `model/observations.md`，讓不同 Agent 共用對各模型能力、習慣和偏好的觀察，格式與 `user/` 一致。
    - [x] 2026-12-31 補充：Orbit 會找出各專案裡的這個資料夾，在同一個網頁切換和編輯；`UNKNOWN.md` 多了選填的 `Answer`／`回答`，`dashboard.py` 把答過但還沒處理的問題另外列出。
  - **驗證：** `tests.test_organizer_dashboard`、Toolkit 資料、下載與文件檢查；瀏覽器檢查範本的檔案樹。未驗證：還沒有用這份範本實際跑過一個專案。
  - **請確認：** 資料夾層數是否好用；`model/` 的紀錄是否好填。

- [ ] T-043 「三軌 AI」藍圖（2026-12-31）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] `blueprints/three-track-ai/`，說明同一個 AI 功能怎麼用複製 Prompt、本機模型和雲端 API 三種方式執行，並已加入 Toolkit。
  - **驗證：** 藍圖與 Toolkit 資料測試。只有規格和案例，沒有附程式。
  - **請確認：** 案例是否涵蓋常用情況；之後要不要從 Nexus 抽出一份實作。

- [ ] T-044 Toolkit AGENTS.md 首次使用指引（2026-12-29）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] 英文章節先交代定位、啟動與指令，另列專案判斷、權限、不可退化條件及交接。
    - [x] 根指引同步，保留 12 KiB 硬上限，平時以 10 KiB 為目標。
  - **驗證：** 模板與實例的章節順序、佔位符、大小及文件套組測試。
  - **請確認：** 初次接手能否找到輸入、預期成果及驗證方式，並保留專案特有約束。

- [ ] T-045 Toolkit 新增 UNKNOWN.md（2026-12-29）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] Templates／Learning 同卡提供英文與繁中。只留未解問題，解開後按用途整理並移除。
    - [x] 2026-12-30 改為每筆寫成一個疑問句（先寫已知，再直接點名要問的是定義、意思、原因、條件、步驟或標準），取代情境、已知、未知三個欄位，不加類型前綴，也不記暫時答案。另附六組「原本的想法 → 記下來的樣子」範例，供 Agent 照著轉寫。
    - [x] 2026-12-31 改依答案的取得方式分成待查證、待釐清、待驗證，每題有編號與固定欄位（影響、查找範圍、確認對象、已查資料、驗證方法、判斷標準）；暫定假設和進度選填，暫緩改寫在進度。
  - **驗證：** Toolkit 資料與下載測試 12 項通過。本機 Chromium 1366px、375px 搜尋、展開、切換語言、複製與下載均通過，兩版下載檔名同為 UNKNOWN.md，內容與各自原檔一致。改疑問句後重跑 Toolkit 資料測試與文件檢查通過，未重做瀏覽器檢查。
  - **請確認：** 用生詞、語境與決策各試一筆，確認一個疑問句就能說清楚缺什麼；還問不出問題的能先放「暫記」；三個分類是否分得清楚，欄位會不會太多。

- [ ] T-046 Toolkit 分頁與搜尋框（2026-12-29）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] 每頁 12 項，頁碼寫在 `?page=`；搜尋框跨頁比對三語名稱與摘要，可與種類、用途篩選疊加。
    - [x] 文章列表原有的分頁抽成 `assets/js/list-view.js`，兩邊共用。
  - **驗證：** `tests.test_list_view`、完整測試；瀏覽器檢查 Toolkit（桌機、375px）的換頁、搜尋、空結果、篩選重設，以及文章列表換頁。未驗證：真的手機觸控；淺色 Theme 與密語模式的畫面。
  - **請確認：** 每頁 12 項是否合適；搜尋框移到篩選卡片底部（用途標籤下方）後是否順手。

- [ ] T-047 Toolkit「推理小遊戲」Prompt（2026-12-26）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] 新增 `data/Toolkit/prompts/reasoning-games.*.md`（英文、繁中）並登錄 `toolkit.json`：黑盒子、數列、分類規則、幾 A 幾 B 共用同一套出題、封存、計分與檢討規則。
  - **驗證：** `tests.test_toolkit_data`、`tests.test_toolkit_archive`、完整測試；瀏覽器檢查條目在桌機與手機的呈現。未驗證：還沒有把 prompt 貼進其他模型實際玩一局。
  - **請確認：** 沒有工具的模型能不能正確寫出 ROT13 封存、逐步算對輸出；難度是否合適。

- [ ] T-048 Viewer 實作、三份搜尋藍圖、Script 併入 Blueprint（2026-12-25）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] `blueprints/markdown-viewer/implementations/typescript/`：Mandatory 與三項 Optional 都有實作；Mentorion 與 Nexus 已採用。
    - [x] `bm25-search`、`tfidf-search`、`hybrid-search` 三份藍圖與 Python 實作；輸入、輸出與斷詞相同。
    - [x] Toolkit 種類 `script` 改為 `blueprint`；文件檢查器移到 `blueprints/docs-checker/`。
    - [x] 因果鏈寫作規則：`->` 只用在對作者說明，文章用完整句子或 SVG；寫入寫作指南、`docs/agents/persona.md` 與 Toolkit 範本。
  - **驗證：** 各藍圖案例由 `tests.test_blueprints` 執行；完整測試；瀏覽器檢查示範頁（桌機、375px、深淺色）。未驗證：真的手機觸控；Hybrid 只用測試用的向量函式，沒有接真的模型。
  - **請確認：** Toolkit 的 Blueprint 條目是否好用；`persona.md` 只更新了 Ludwigia、Nexus、Nexus-Vault、Mentorion。

- [ ] T-049 Markdown Viewer 藍圖、DESCRIPTION.md 範本與 Toolkit 程式碼上色（2026-12-25）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] 新增 `blueprints/` 與 `blueprints/markdown-viewer/DESCRIPTION.md`：功能分 Mandatory／Optional，並寫明介面、安全邊界、案例與注意事項。
    - [x] Toolkit 新增 `DESCRIPTION.md` 範本，共用欄位、Watchouts 與 Field Notes 沿用 Orbit Playbook 的寫法；Orbit 沒有改動。
    - [x] Toolkit 的程式檔加上語法上色與行號。
    - [x] `check_docs.py` 正確處理四個以上反引號的程式碼區塊，區塊裡的範例連結不再被誤報。
  - **驗證：** `tests.test_blueprints`、`tests.test_code_highlight`、完整測試；瀏覽器檢查桌機與手機。
  - **請確認：** Mandatory 與 Optional 的分界；使用者畫的重點和原文分開儲存；HTML 圖預設停用腳本；連結卡片預設不抓外站資料。

- [ ] T-050 Toolkit「實驗框架」與「應用框架」（2026-12-23）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] 原本的「實驗與應用專案範本」拆成 `data/Toolkit/resources/experiments/` 與 `data/Toolkit/resources/app/`，各自上架、可單獨使用；推薦系統的名稱全部換成 `Feature`、`ModuleA`、`Family`。
    - [x] `experiments/` 採 Kuriyo 的排法（模組 → 家族 → 變體；功能 → 候選鏈路），`app/<功能>/` 直接放選定的 `pipeline.json` 與 `nodes/<名稱>/`（不分家族與變體），權重集中在 `app/models/<名稱>/`；執行程式叫 `runner.py`。
    - [x] `.assetsignore` 放行整個 `data/Toolkit/resources/`；先前 `project-organizer/tools/README.md` 也因 `tools/` 規則在 Cloudflare 部署中被排除，一併修正。
    - [x] `tests/test_project_templates.py` 涵蓋單獨使用、並排使用與採用流程，並同步 `docs/specs/system-spec.md`。
    - [x] 階段（Stage）改稱模組（Module），避免誤以為只能串行；範例改成兩個平行模組再合併。
  - **驗證：** 範本測試、完整測試、瀏覽器檢查兩個條目。
  - **請確認：** 通用名稱與兩份 README 是否好懂；結構已套用到 Kuriyo、Aletheia、Karen、Baymax、Latent、Scriba、Mneme 七個 repo，它們保留自己的實際名稱。

- [ ] T-051 task-orchestrator skill、AGENTS 觸發表與 repo 健檢（2026-12-14）
  - **背景與動機：** 未記錄。
  - **驗收：** 未記錄。
  - **交付內容：**
    - [x] 新增可攜 skill `skills/task-orchestrator/`（合約 → 依賴圖 → 派工 → 親自驗收證據 → 整合；附 brief 範本與拆解判準），登錄 `skills/README.md` 與 `toolkit.json`；移除 `skills/multithread-conductor/`（`4bff44f`）。
    - [x] `AGENTS.md` 與 Toolkit AGENTS 範本的 Documentation & Skills 改為直接列 `docs/` 觸發表與 `grep -H '^description:' skills/*/SKILL.md`，不再只靠 README 轉介（`4bff44f`）。
    - [x] 健檢：`.gitignore` 加 `secret.txt`、`.env`；新增 `tests/test_repo_hygiene.py`（秘密檔必須被忽略、追蹤的 md/html 不得有 `file://` 連結）；三份 docs 的本機絕對連結改相對；README 地圖補 `i18n/`、`scripts/`、`.githooks/`、`.github/`；Garden 開發入口的 search index 路徑、標題與 favicon 對齊部署頁；三個 Vite 原型移除未使用的 `GEMINI_API_KEY` 打包與說明；`labs/GalaxyWhale .png` 改名去空白；Projects 輪播 4 個 GIF 轉 H.264 mp4（25.8 MB → 2.4 MB，`brew install ffmpeg`），CSS 與 `tests/test_projects_data.py` 同步；CSS 變動讓 `stamp-assets` 重蓋全站戳記。
  - **驗證：** `python3 cli.py test`、`build-pages --check`、`stamp-assets --check`、相對連結掃描；瀏覽器桌機與 375px 檢查 Projects 輪播影片播放、無 console 錯誤與橫向溢出。
  - **請確認：** task-orchestrator 的硬規則與拆解粒度是否合用；AGENTS 觸發表是否涵蓋常見任務；輪播影片畫質（CRF 26）。
