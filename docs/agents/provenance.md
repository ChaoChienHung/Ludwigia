# 實驗與踩坑紀錄（Provenance & Failure Log）

持續追加的紀錄檔：每次把重複錯誤轉成自動化測試或調整 Agent 工作流邊界時，記錄「原本怎麼做、哪裡踩坑、最後確立什麼護欄」，讓不同模型或新對話接手時都能快速理解規範由來。

| 日期（Date） | 工作流／改動（Workflow / Change） | 發生過的問題或漂移（What was tried / failed） | 解法／確立的護欄（Durable fix / Guardrail） |
| --- | --- | --- | --- |
| 2026-12-15 | GitHub Pages 與 Toolkit skill | `jekyll-gh-pages.yml` 用 `actions/jekyll-build-pages` 建置，把帶 frontmatter 的 `SKILL.md` 轉成 `.html`，Toolkit 每個 skill 都顯示「無法讀取」；`ab735f3` 加的 `.nojekyll` 對這個 action 無效。 | 改為 `.github/workflows/pages.yml` 直接上傳靜態檔，`tests/test_repo_hygiene.py` 禁止 workflow 再出現 Jekyll。 |
| 2026-12-15 | 跨 repo 文件檢查 | 各 repo 只靠文字規則維持文件連結、範本殘留、`AGENTS.md`／`HANDOFF.md` 大小與 TODO 勾選一致。 | 可攜的 `tools/check_docs.py`（Toolkit 同步提供，`tests/test_check_docs.py` 守住兩份一致並要求本 repo 零問題）放進每個 repo 的 `tools/`；TODO 允許巢狀子項，父項須在子項完成後才勾。 |
| 2026-12-01 | Toolkit 多檔 skill 與部署 | `toolkit.json` 的 `files` 手動列舉，漏掉 `agents/`、多數 `scripts/`；`.assetsignore` 排除所有 `scripts/` 與 `*.py`，已列出的 skill 腳本在正式站 404。 | `tests/test_toolkit_data.py` 要求 skill 條目列出資料夾內全部檔案；`.assetsignore` 只對 `skills/*/scripts/` 與 `skills/**/*.py` 例外放行（以 `git check-ignore` 驗證 repo 層級的 `scripts/`、`tools/`、`tests/` 仍排除）。 |
| 2026-12-01 | `docs/agents/` 與 Toolkit 範本 | repo 內的 `docs/agents/` 與 `data/Toolkit/resources/docs-agents/` 各自修改，章節與內容分歧；實例也重複抄寫 `AGENTS.md` 的命令與不可退化條件。 | 範本為源頭；實例標題保留範本的英文章節名，由 `tests/test_doc_templates.py` 檢查章節對應、範本註記與未填佔位符；重複內容改為連結。 |
| 2026-11-27 | `AGENTS.md` 規模控制與分流 | 根目錄 `AGENTS.md` 若持續累積細則，容易超過工具讀取上限而遭截斷。 | 透過 `tests/test_handoff.py` 強制限制根目錄 `AGENTS.md <= 12 KiB`、`HANDOFF.md <= 6 KiB`，詳細契約分流至 `docs/rules/`、`portals/AGENTS.md` 與 `docs/agents/`。 |
| 2026-11-27 | `Toolkit` 多語與欄位契約 | `data/Toolkit/toolkit.json` 若漏掉三語欄位、對應檔案或 `verified_at`/`verified_with` 成對設定，前台篩選與下載會靜默壞掉。 | 由 `tests/test_toolkit_data.py` 在測試階段直接檢查 schema、檔案存在與 `{{...}}` slot 格式。 |

<!-- 後續有新的踩坑與護欄調整，請依格式往上追加。 -->
