# Docs（功能與文件導覽）

這裡按功能指出「先讀什麼」與「實作大致在哪裡」。術語、資料夾責任與各份根文件（`AGENTS.md`、`HANDOFF.md`、`TODO.md`、`REVIEW.md` 等）負責什麼，見根目錄 `README.md` 的「專案術語」「Repository Map」與「文件分工」。本頁只管 `docs/` 內部的分類與功能導覽，不是逐檔清單。

## Related

- [../README.md](../README.md)：術語、Repository Map 與唯一完整的文件分工表。
- [../AGENTS.md](../AGENTS.md)：Agent 必要指引與全站不可退化契約。
- [../skills/](../skills/README.md)：可攜任務流程。

## 依任務查找（Find by task）

- 回答和本 repo 有關的問題，或不確定該讀哪份文件：依 [workflows/knowledge-retrieval-workflow.md](workflows/knowledge-retrieval-workflow.md) 先檢索再回答。
- 修改專案文件前：讀 [rules/documentation-rules.md](rules/documentation-rules.md)，並閱讀受影響文件的上下文。
- 完成涉及行為、介面、資料、工作流程或文件的變更時：依 [workflows/documentation-sync-workflow.md](workflows/documentation-sync-workflow.md) 檢查需要同步的文件。
- 修改功能或子系統前：依下方功能導覽閱讀對應契約；修改 `portals/` 時另讀 `portals/AGENTS.md`。
- 尋找本 repo 的操作流程：查 `docs/workflows/`；尋找可攜的 skill：查 [skills/README.md](../skills/README.md)。
- 執行本 repo 的固定流程（發布、匯入、同步、發版）：讀對應的 `workflows/*-workflow.md`，逐步照做。
- 撰寫或大幅改寫 `notes/`、`writing/`、`canvas/`：讀 [guide/writing-guide.md](guide/writing-guide.md)。
- 交接、任務追蹤、自動化、批次工作與驗收：讀 `agents/`（[guardrails.md](agents/guardrails.md)、[workflows.md](agents/workflows.md)、[evals.md](agents/evals.md)、[provenance.md](agents/provenance.md)：過去踩過的坑）。

## 功能導覽（Feature navigation）

先依功能找到相關資料夾與起始文件，再沿文件中的引用讀精確契約。表內列主要入口，不代表該功能只會修改這些位置。
「主要資料夾」沿用根目錄 README 的 Repository Map 名稱；只有功能邊界確實落在子系統時才補到下一層目錄。

| 功能／工作範圍 | 主要資料夾 | 從這裡開始讀 |
| --- | --- | --- |
| 內容撰寫、生成、翻譯與引用 | `notes/`、`writing/`、`canvas/`、`tools/`、`search/` | [workflows/content-publishing-workflow.md](workflows/content-publishing-workflow.md)、[rules/content-authoring-rules.md](rules/content-authoring-rules.md)、[specs/parser-spec.md](specs/parser-spec.md)、[specs/content-metadata-spec.md](specs/content-metadata-spec.md)；寫作前必讀 [guide/writing-guide.md](guide/writing-guide.md)，模板見 [templates/writing-templates.md](templates/writing-templates.md)。 |
| 搜尋、tag 與 Garden 探索 | `search/`、`core/`、`pages/`、`tag/`、`portals/realms/garden/` | [tech/search-and-recommendation.md](tech/search-and-recommendation.md)、[specs/system-spec.md](specs/system-spec.md)。 |
| 首頁 Timeline、Skills、Credentials 與 Projects | `data/`、`assets/`、`pages/` | [guide/data-authoring-guide.md](guide/data-authoring-guide.md)、[rules/ui-and-data-rules.md](rules/ui-and-data-rules.md)；契約見 [specs/timeline-design-spec.md](specs/timeline-design-spec.md)、[specs/skills-credentials-spec.md](specs/skills-credentials-spec.md)。 |
| 主站外觀、設定、導覽與助手 | `core/`、`assets/`、`i18n/`、`pages/` | [rules/ui-and-data-rules.md](rules/ui-and-data-rules.md)、[guide/theme-palette-guide.md](guide/theme-palette-guide.md)、[specs/layout-spec.md](specs/layout-spec.md)；助手入口見 [specs/copilot-entry-spec.md](specs/copilot-entry-spec.md)。 |
| Portals 與 Realms | `portals/`、`data/Portals/` | `portals/AGENTS.md`、[specs/realm-spec.md](specs/realm-spec.md)；Pensieve 已搬到獨立 repo（[ChaoChienHung/Pensieve](https://github.com/ChaoChienHung/Pensieve)），引擎與資料文件在那裡；效能現況見 [tech/portals-world-performance.md](tech/portals-world-performance.md)。 |
| Labs、Toolkit 與可重用 Skills | `labs/`、`data/Toolkit/`、`skills/` | [specs/system-spec.md](specs/system-spec.md) 的 Toolkit 契約、[guide/toolkit-authoring-guide.md](guide/toolkit-authoring-guide.md) 的資源登錄方式、[design/labs-and-toolkit-design.md](design/labs-and-toolkit-design.md) 的入口分工與 [skills/README.md](../skills/README.md)。 |
| 可重用功能或架構的藍圖（Markdown Viewer、三軌 AI 等） | `blueprints/` | [blueprints/README.md](../blueprints/README.md) 的放置規則與目錄，再讀該藍圖的 `DESCRIPTION.md`；新增時使用 [DESCRIPTION.md 範本](../data/Toolkit/resources/description-template.md)。 |
| 建置、測試與交付 | `tools/`、`tests/`、各子系統 source | [tech/tech-stack.md](tech/tech-stack.md)、[rules/verification-rules.md](rules/verification-rules.md)、[rules/non-regression-rules.md](rules/non-regression-rules.md)。 |
| Agent 工作交接、任務追蹤與自動化規範 | repo root、`docs/agents/`、`data/Toolkit/` | 根文件分工見 `README.md`「文件分工」；`docs/agents/`（[guardrails.md](agents/guardrails.md)、[provenance.md](agents/provenance.md)、[evals.md](agents/evals.md)、[workflows.md](agents/workflows.md)）管工具無關的護欄、踩坑紀錄、Eval 與工作流。Toolkit 範本在 `data/Toolkit/resources/`。 |

## 文件分類與放置規則（Classification & placement rules）

`docs/` 依「這份文件回答什麼問題」與「讀者是否必須遵守」分類，不依作者或讀者身分分類。新增、移動或拆分文件前，先用下表定位。

| 資料夾 | 回答的問題 | 約束力 | 例子 |
| --- | --- | --- | --- |
| `docs/specs/` | 系統精確怎麼運作：架構、schema、資料流與行為 | 描述，以它為準 | parser、metadata、layout spec |
| `docs/rules/` | 什麼不能退化、交付前要檢查什麼 | 必須遵守 | 子系統契約、guardrails、checklist、文件規則 |
| `docs/workflows/` | 本 repo 的一件事從頭到尾依序怎麼做 | 照步驟執行 | 內容發布、Markdown 轉 note／writing、HTML 回寫、提交前、文件同步、新增語言 |
| `docs/guide/` | 做判斷需要的知識：原則、影響範圍、維護與排查要點 | 照原則判斷 | 寫作指南、測試指南、Theme／Palette impact map、ontology 維護 |
| `docs/templates/` | 本專案起稿或建立文件時套用的填寫範本 | 選用，填寫後的結果仍須符合契約 | 文章模板與參考文章 |
| `docs/design/` | 為什麼這樣設計：理念、取捨、決策與演進 | 解釋，不直接約束 | 設計決策、設計原則、設計日誌、文件體系設計；入口見 [design/README.md](design/README.md) |
| `docs/tech/` | 用了什麼技術、目前怎麼實作 | 描述現況 | 技術棧、搜推實作、效能紀錄 |
| `docs/agents/` | 跨專案可攜的 Agent 護欄、驗收、工作流與踩坑紀錄 | 依各檔用途 | 唯一例外目錄，見下方說明 |
| `docs/miscellaneous/` | 暫時不屬於以上類別的參考資料 | 不約束 | 視覺素材來源 |
| `docs/local/` | 只留在這台電腦的私人筆記與草稿 | 不約束；不進 Git，正式文件不連到這裡 | — |

放置判斷：

- **流程 vs 知識 vs 條件**：
  - 主體是一件事從開始到驗收的固定順序（例如發布一篇內容、新增一門語言）→ `workflows/`。
  - 主體是判斷原則、影響範圍或維護要點，步驟只是其中一部分（例如新增 Theme 要檢查哪些地方）→ `guide/`。
  - 結果必須符合的條件（schema、token、格式）→ `specs/` 或 `rules/`。workflow 和 guide 連到 spec，不抄寫 schema。

- **spec vs rules**：定義（schema、欄位、資料流、行為）只寫在 `specs/`，各主題以專題 spec 為家，`system-spec.md` 只做架構總覽與連結；`rules/` 每條寫「什麼不能退化」，需要細節時連到 spec 的章節，不重寫定義。
- **workflow vs skill**：分界看「能不能帶到其他 repo 用」，不看有沒有附件。
  - 可攜、可單獨觸發執行的任務 → `skills/`（只有 `SKILL.md` 也算）；Toolkit 只展示這一類。
  - 只在本 repo 有意義的流程（例如 Markdown 轉 note／writing、HTML 回寫 `.md`、提交前流程）→ `docs/workflows/`。
  - 同一個流程只有一個家；其他文件用連結指過去。

- **排查**：症狀、原因與處理要點屬於判斷知識，放 `guide/`；`tech/` 只描述技術棧與現行實作。
- **寫作**：
  - 可被測試或必須一致的格式（例如 `<draft>` 欄位與章節格式）放 [rules/content-authoring-rules.md](rules/content-authoring-rules.md)。
  - 每篇必備的 `<draft>` 寫法與寫作原則放 [guide/writing-guide.md](guide/writing-guide.md)，起稿前必讀。
  - 文章模板、逆向拆解流程與種子參考文章放 [templates/writing-templates.md](templates/writing-templates.md)。

- **範本放哪**：`docs/templates/` 只放本專案自己用的範本。Toolkit 對外提供的可攜範本（`AGENTS.md`、`README.md`、專案文件架構範本等）留在 `data/Toolkit/resources/`，因為 Toolkit 頁面在執行時讀取檔案，而 `.assetsignore` 會把整個 `docs/` 排除在部署之外。

- **`docs/local/` 不進 Git**：放私人筆記、內部素材和還沒定案的計畫，由 `.gitignore` 忽略。clone 和新的 worktree 裡不會有，Git 也沒有備份，所以專案或 Agent 需要依賴的內容要放其他資料夾；正式文件不連到這裡。

- **不設 `plan/` 與 `archive/`**：一個大方向的整體計畫，方向與取捨寫成 `design/` 的設計文件（例如 `design/refactor-roadmap-design.md`），要做的步驟寫成 `TODO.md` 的父項加巢狀子項並連回該文件，不另開一份平行待辦。過時的文件直接刪除、靠 git 歷史保留，值得記住的決策寫進 `design/design-journal.md` 或 `agents/provenance.md`；留著的舊文件會被搜尋找到並誤當成現行規則。暫時找不到類別、但仍是現行內容的文件放 `miscellaneous/`，並在這份索引補路由。
- **要求 vs 由來**：要求本身留在 `rules/` 或 `guide/`；它的由來與思考演進放 `design/`，並以連結互指，不各寫一份要求。
- **第一人稱**：作者的設計思考依用途放 `design/`；作者對寫作的要求放 `guide/`。
- **`docs/agents/` 例外**：它對應 Toolkit 的 `docs/` 範本套組中的 `agents/`（`data/Toolkit/resources/docs-agents/`），內容本身跨專案通用、要能整包帶到其他 repo，所以保留為獨立目錄。`agents/` 各檔仍各自對應用途：`guardrails.md` 屬規則、`workflows.md` 屬指南、`evals.md` 屬驗收標準、`provenance.md` 屬紀錄；與 `AGENTS.md`、`rules/` 重複的內容以連結代替。

## 維護方式（Maintenance）

- 新增或修改一般檔案時，只更新實際受影響的文件；不維護完整逐檔索引。
- 文件責任、任務入口或功能的主要歸屬改變時，更新本頁相應導覽；資料夾責任改變時，同步更新根目錄 `README.md` 的 Repository Map。
- `docs/` 內文件使用 kebab-case，檔名後綴標明所屬類別（`README.md` 除外，由 `tests/test_doc_naming.py` 檢查）：`specs/` 用 `-spec.md`、`rules/` 用 `-rules.md`、`workflows/` 用 `-workflow.md`、`guide/` 用 `-guide.md`、`templates/` 用 `-templates.md`、`design/` 用 `-design.md`。`design/` 裡跨主題的原則與日誌以 `design-` 開頭（`design-principles.md`、`design-journal.md`）。`tech/`、`miscellaneous/` 不設後綴；`agents/` 的檔名跟隨 Toolkit 範本。
