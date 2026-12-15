# REVIEW

已完成、等待作者驗收的工作集中在此。頂層 `[ ]` 表示尚待審閱；項目內的 `[x]` 仍表示已完成的實作步驟。驗收後移除該項；若發現新工作，另立 `TODO.md` task。只記可核對的成果與 Review 重點，不把未開始的待辦搬進來。

## Related

- `TODO.md`：後續與未完成的工作。
- `HANDOFF.md`：上一位 Agent 的停點。
- `AGENTS.md`：任務生命週期規則。

## 待作者驗收（Awaiting review）

- [ ] 2026-12-15 Toolkit skill 讀取失敗、跨 repo 文件檢查工具、巢狀 TODO
    - 已完成：
        - [x] Skill 讀取失敗：線上 GitHub Pages 16 個 `SKILL.md` 全部 404，因 `actions/jekyll-build-pages` 把帶 frontmatter 的 `.md` 轉成 `.html`（`.nojekyll` 對此 action 無效）。workflow 改為 `.github/workflows/pages.yml` 原樣上傳；`tests/test_repo_hygiene.py` 禁止 Jekyll 回流；tech-stack、system-spec、refactor-roadmap、provenance 同步。
        - [x] 文件檢查：新增 stdlib `tools/check_docs.py`（相對連結、範本殘留、`AGENTS.md` 12 KiB／`HANDOFF.md` 6 KiB、父項已勾但子項未勾），`--self-test` 內建；Toolkit 以 `check-docs-tool` 提供同一份（`tests/test_check_docs.py` 守住兩份一致且本 repo 零問題，`.assetsignore` 放行 `data/Toolkit/resources/*.py`）；`AGENTS.md` Commands、guardrails、evals 同步。
        - [x] 複製到 `../` 下 26 個 git repo 與 EtfPortfolioAgent、Gemma4Agent 的 `tools/`（未 commit）；Aletheia 9、Karen 28、Kuriyo 2、Nexus-Vault 9、Vellichor 1 個問題仍待各 repo 處理，其餘為零。
        - [x] 巢狀 TODO：本 repo 與 24 個 repo 的 `TODO.md` 規則段補上「大方向＋選填子項、子項完成才勾父項」（缺規則段者新增）；Toolkit TODO／REVIEW 範本加巢狀範例，AGENTS 範本 Commands 加 `check_docs.py`。本 repo `TODO.md` 的 Garden 背景特效父項因子項未完改回 `[ ]`。
    - 驗證：`python3 cli.py test`（103 tests OK）、`build-pages --check`、`check_docs.py --self-test` 於每個 repo；本機預覽確認 Toolkit 全部 skill 可讀與渲染、`check_docs.py` 條目可開啟。線上修正須 push 後於 GitHub Pages 確認。
    - Review 重點：是否保留 GitHub Pages（roadmap 寫已收斂到 Cloudflare，但 workflow 仍在發布）；placeholder 規則的誤報門檻；其他 repo 的改動是否逐一 commit。

- [ ] 2026-12-14 task-orchestrator skill、AGENTS 觸發表與 repo 健檢
    - 已完成：
        - [x] 新增可攜 skill `skills/task-orchestrator/`（合約 → 依賴圖 → 派工 → 親自驗收證據 → 整合；附 brief 範本與拆解判準），登錄 `skills/README.md` 與 `toolkit.json`；移除 `skills/multithread-conductor/`（`4bff44f`）。
        - [x] `AGENTS.md` 與 Toolkit AGENTS 範本的 Documentation & Skills 改為直接列 `docs/` 觸發表與 `grep -H '^description:' skills/*/SKILL.md`，不再只靠 README 轉介（`4bff44f`）。
        - [x] 健檢：`.gitignore` 加 `secret.txt`、`.env`；新增 `tests/test_repo_hygiene.py`（秘密檔必須被忽略、追蹤的 md/html 不得有 `file://` 連結）；三份 docs 的本機絕對連結改相對；README 地圖補 `i18n/`、`scripts/`、`.githooks/`、`.github/`；Garden 開發入口的 search index 路徑、標題與 favicon 對齊部署頁；三個 Vite 原型移除未使用的 `GEMINI_API_KEY` 打包與說明；`labs/GalaxyWhale .png` 改名去空白；Projects 輪播 4 個 GIF 轉 H.264 mp4（25.8 MB → 2.4 MB，`brew install ffmpeg`），CSS 與 `tests/test_projects_data.py` 同步；CSS 變動讓 `stamp-assets` 重蓋全站戳記。
    - 驗證：`python3 cli.py test`、`build-pages --check`、`stamp-assets --check`、相對連結掃描；瀏覽器桌機與 375px 檢查 Projects 輪播影片播放、無 console 錯誤與橫向溢出。
    - Review 重點：task-orchestrator 的硬規則與拆解粒度是否合用；AGENTS 觸發表是否涵蓋常見任務；輪播影片畫質（CRF 26）。
