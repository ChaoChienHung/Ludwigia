# Agent 護欄規範（Agent Guardrails）

本文件補充根目錄 [AGENTS.md](../../AGENTS.md)，說明跨工具通用（Antigravity、Claude Code、Codex、Cursor 皆適用）的軟硬護欄分層。它與 [docs/rules/non-regression-rules.md](../rules/non-regression-rules.md) 的分工：`rules/non-regression-rules.md` 聚焦**產品、UI 與資料的不可退化清單**；本文件聚焦 **Agent 協作與自動化的軟硬護欄邊界**。

本目錄是 Toolkit `docs/` 範本套組中的 `agents/`（`data/Toolkit/resources/docs-agents/`）在 Ludwigia 的實例；章節以範本為準，由 `tests/test_doc_templates.py` 檢查。

## 軟規則 vs. 硬護欄（Soft Rules vs. Hard Guardrails）

能可靠判定的要求寫成確定性檢查；只有需要判斷的偏好才留在文字規範。

| 層級 | 適用內容 | 在 Ludwigia 的落點 |
| --- | --- | --- |
| **軟規則（文字規範）** | 寫作視角與篇幅對齊、探索節奏、取捨與溝通風格 | `AGENTS.md`、`docs/guide/writing-guide.md`、`docs/rules/verification-rules.md` |
| **硬護欄（確定性檢查）** | 頁面 shell 同步、Toolkit JSON 契約、`AGENTS.md`/`HANDOFF.md` 大小上限、文件範本一致性、文件連結／範本殘留／TODO 巢狀勾選、Git hooks 與全站回歸測試 | `python3 cli.py test`、`tests/test_page_shell.py`、`tests/test_toolkit_data.py`、`tests/test_handoff.py`、`tests/test_doc_templates.py`、`python3 tools/check_docs.py`、`python3 cli.py build-pages --check`、`python3 cli.py install-hooks` |

## 不可退化邊界（Non-Negotiable Boundaries）

本節不另寫一份清單，以免與根文件分歧：

- 全站不可退化條件與工程紀律（SSOT 與生成物分離、把重複錯誤變成可執行檢查等）：見 [AGENTS.md](../../AGENTS.md) 的 `Repo-wide non-regression invariants` 與 `Engineering discipline & tracking`。
- 產品、UI 與資料的逐項守門：見 [docs/rules/non-regression-rules.md](../rules/non-regression-rules.md)。
- 子系統契約：見 [docs/README.md](../README.md) 的功能導覽。
