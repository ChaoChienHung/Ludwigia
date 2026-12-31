# Ludwigia

Ludwigia 是結合個人作品集、知識花園與互動探索空間的靜態網站。知識筆記、長文和視覺內容從 Markdown source 生成，讀者可以透過搜尋、標籤與 Garden 發現內容；Portals、Pensieve 和 Labs 則提供不同的探索方式。網站不需要後端或資料庫，日常內容維護以 Python 和靜態檔案完成。

## Related

- [AGENTS.md](AGENTS.md)：Agent 必要指引與全站不可退化契約。
- [docs/](docs/README.md)：規格、規則、流程、指南與技術筆記；從 `docs/README.md` 進入。
- [skills/](skills/README.md)：可攜任務流程（`skills/*/SKILL.md`）。

## 功能與特色

- **個人作品與經歷**：首頁展示作品、Timeline、Skills 與 Credentials；Projects 頁提供作品入口。Timeline、Skills、Credentials 與 Projects 皆由各自 source JSON 維護。
- **可持續整理的內容**：Notes（知識筆記）、Writing（文章）與 Canvas（視界）以 Markdown 為主要 source，生成可閱讀、可搜尋的靜態頁面；單篇內容支援閱讀模式與 Markdown 複製／下載。
- **多條內容探索路徑**：全站搜尋支援多標籤篩選；section landing 依內容類型瀏覽；tag detail 提供穩定標籤頁；Garden 以花園與 Patch 視角探索同一份索引。
- **互動境域**：Portals 是通往其他境域的通道，可前往站內的 Digital Garden，也能連到其他 repo 部署的網站；啟用 Ludwig 密語模式後可見 2.5D 的 Pensieve（儲思盆）入口，Pensieve 已搬到獨立 repo（[ChaoChienHung/Pensieve](https://github.com/ChaoChienHung/Pensieve)），以 GitHub Pages 發布。
- **實驗與可重用資源**：Labs 收錄 Shooting Mode、Question Bank 等實驗，以及 Toolkit 工具庫；Toolkit 可依 Template、Blueprint、Prompt、Skill 的種類與用途篩選，`Reference` 標明原創或外部來源；Ludwig 密語模式會顯示 Grimoire 文案。
- **個人化介面**：Theme、Palette、語言與 Effects 可在設定中調整；手機使用獨立底部導覽與觸控入口；偏好保存在瀏覽器端。

## 快速開始（Quick start）

用 `file://` 直接開 HTML 可能受限於瀏覽器安全策略（特別是 `fetch`），建議啟動本機靜態伺服器：

```bash
python3 -m http.server 8000
# 或 python3 cli.py serve --port 8000
```

常用本地入口：
- `http://localhost:8000/index.html`（可用 navbar 的 gear icon 打開 settings modal）
- `http://localhost:8000/pages/search.html`
- `http://localhost:8000/portals/index.html`
- `http://localhost:8000/portals/realms/garden/index.html`
- `http://localhost:8000/labs/index.html`

> 驗證 Cloudflare 正式站剛部署的變更（文章列表、`Recommended Posts`、`pages/search.html`、`tag/index.html`）時，請先做 hard refresh（macOS: `Cmd + Shift + R`），避免舊快取造成誤判。

## 專案術語（Terminology）

這裡統一日常討論與 Agent 任務中的用詞；詳細 schema、語法與不可退化契約以對應的 `docs/specs/` 與 `AGENTS.md`（及其分流契約）為準。

- **Source / 單一真相來源（SSOT）**：作者實際維護的內容或資料，例如 `notes/`、`writing/`、`canvas/` 的 `.md`，或 `data/` 的 JSON。由它們生成的 HTML、搜尋索引與 bundle 不是第二份手動資料。
- **Source-driven / 再現性生成**：修改 source 後由工具重建對應輸出；相同 source 與規則應得到相同內容。內容頁用 `cli.py build`，索引用 `cli.py index`，其他子系統用各自 build 命令。
- **內容類型（Notes / Writing / Canvas）**：三種單篇內容：`notes/` 是知識筆記，`writing/` 是長文／文章，`canvas/` 是視覺內容（介面稱「視界」），皆可被全站索引。這裡的 Canvas 是內容分類，非繪圖引擎。
- **Metadata / Core Markdown / Extras**：source `.md` 的 `<meta>` 提供公開欄位；core markdown 是可攜標準正文；`<reviewkit>`、`<information>` 等自訂語法是附加層。不同視圖可退化或忽略 extras，不能把它們當 metadata。
- **搜尋索引 / SearchCore**：`search/indexer.py` 生成 `search/search-index.{json,js}` 供搜尋與瀏覽入口使用；`core/search-core.js` 是共用查詢、篩選與連結邏輯，不是另一份索引資料。
- **Section landing / Tag detail**：`notes/index.html` 等是單一內容類型的列表入口；`tag/index.html` 是可分享的單一 tag 詳情入口，非 Garden 的 Patch 視圖。
- **Garden / Patch**：`portals/realms/garden/` 是以花園方式探索索引內容的 Realm；Patch 是 Garden 同頁的探索／閱讀視角，不負責全站 tag detail 穩定網址。
- **Portals / Realm / 外部傳送門**：Portals 是通往其他境域的通道；Realm 是放在本 repo `portals/realms/` 的獨立境域（例如 Garden）；外部傳送門連到其他 repo 自己部署的網站（例如 Pensieve）。所有傳送門只登錄在 `data/Portals/portals.json`。
- **Labs / Toolkit / Grimoire**：Labs 放實驗原型與可重用資源；Toolkit 是其中資源庫，Ludwig 密語模式才顯示為 Grimoire，兩者讀同一份 `data/Toolkit/toolkit.json`。
- **Site shell / Runtime**：`pages/_shared/` 是共用 navbar、footer 等頁面外框來源；`core/site/` 是主站共用 JS。手寫頁面透過 `cli.py build-pages` 組裝 shell。
- **Blueprint**：可重用功能或架構的藍圖，放在 `blueprints/<name>/`；`DESCRIPTION.md` 寫功能、介面、安全邊界與案例，實作選用。Skill 說明怎麼做事，Blueprint 說明要做出什麼，Template 給現成的骨架來填；怎麼分見 [blueprints/README.md](./blueprints/README.md#blueprint-or-template)。
- **Theme / Palette / Effects**：Theme 管整體表面、氛圍與可讀性；Palette 管 accent 與互動狀態色；Effects 控制可關閉動效；偏好存在瀏覽器端。
- **生成物白名單**：部署直接需要的少數輸出必須進版控（搜尋索引、Portals／Garden 資產），完整清單見 `AGENTS.md`，其餘生成物一律忽略。
- **AGENTS / HANDOFF / TODO / REVIEW**：Agent 指引與工作追蹤文件；各自負責什麼見下方「文件分工」。

## Repository Map（程式庫導覽）

讀者與 Agent 共用的目錄責任地圖；要找特定功能的規格與實作入口，從 [docs/README.md](./docs/README.md) 的「功能導覽」開始。

```text
Ludwigia/
├── notes/                     # 知識筆記（Markdown source 與生成的 HTML 內容頁）
├── writing/                   # 深度長文／文章專題（Markdown source 與生成的 HTML）
├── canvas/                    # 視覺化作品與視界內容
├── pages/                     # 主站手寫頁面與頁面骨架
│   └── _shared/               # 全站 Chrome 唯一真相來源（navbar/footer/runtime partials）
│
├── tag/                       # Tag 標籤詳情頁（跨文章 Concept 聚合檢索）
├── data/                      # 站內結構化資料來源（SSOT JSON）
│   ├── Timeline/              # 經歷與時間軸資料（timeline.json）
│   ├── Skills/                # 技能清單資料（skills.json）
│   ├── Credentials/           # 證照與修課證明（credentials.json）
│   ├── Projects/              # 專案展示資料（projects.json）
│   ├── Toolkit/               # 通用工具庫與 Grimoire 魔導書（toolkit.json、resources/、prompts/）
│   ├── Portals/               # Portals 傳送門登錄檔（portals.json：站內 Realm 與外部 repo）
│   └── Ontology/              # 標籤與詞彙本體知識庫（tags-ontology.json、information-ontology.json）
│
├── skills/                    # 可攜的 Agent Skills；本 repo 專屬流程在 docs/workflows/（入口：skills/README.md）
├── blueprints/                # 可重用功能或架構的規格與選用實作，不綁程式語言（入口：blueprints/README.md）
├── labs/                      # 原型實驗室與 Toolkit（Grimoire）展示入口
├── portals/                   # 境域導覽樞紐（Portals）、Realms 與子系統 AGENTS.md
│   └── realms/garden/         # 數位花園（Digital Garden）境域
│
├── core/                      # 全站核心 Runtime、主題預載（theme-preload.js）與搜尋核心
├── i18n/                      # 全站 UI 文案唯一來源（navbar、各頁標題與元件文字的三語 JSON）
├── assets/                    # 全站靜態資源（CSS Design Tokens、共用 JS、字型與圖片）
├── search/                    # 搜尋索引生成器（indexer.py）與快照（search-index.json/js）
├── tools/                     # Python 建置工具鏈（create_content.py、build_pages.py 等）
├── docs/                      # 專案文件庫（specs/、rules/、workflows/、guide/、templates/、design/、tech/、agents/）
│   └── README.md              # 依功能查閱文件的起點（功能導覽）
│
├── tests/                     # 單元測試與自動化品質守門腳本
├── scripts/                   # 一次性設定腳本（install-git-hooks.sh）
├── .githooks/                 # 版本控管的 pre-commit／pre-push hooks（`cli.py install-hooks` 啟用）
├── .github/workflows/         # GitHub Pages 部署流程
├── cli.py                     # 全站統一命令列入口（build、index、test、build-pages 等）
├── AGENTS.md                  # Agent 根級指引與全站不可退化核心契約
├── HANDOFF.md                 # Agent 當前工作停點交接快照
├── TODO.md                    # 未完成與長期待辦任務清單
├── REVIEW.md                  # 已完成、待作者審驗成果清單
└── README.md                  # 專案首要入口與導覽
```

## 核心理念

- **Single Source of Truth**：metadata 與正文各司其職；可索引 metadata 再現性生成，正文以 `.md` 內可攜核心內容為主，不維護第二份重複內容。
- **Tag-first & Progressive Enhancement**：用 tags 形成知識群聚（找 vs 逛互補）；先確保檢索與聚合一致可用，再疊加 Garden / Portals 等互動層。
- **Layered Scaffolding & Frictionless Progression**：知識傳遞採「底層成群鋪墊、逐層向上堆疊、零跳步、零割裂」，降低讀者心智負荷。

設計脈絡見 [docs/design/README.md](./docs/design/README.md)，系統規格見 [docs/specs/system-spec.md](./docs/specs/system-spec.md)，設計日誌見 [docs/design/design-journal.md](./docs/design/design-journal.md)。

## 文件分工（Documentation ownership）

這是全 repo 唯一完整的文件分工表；其他文件只用一句話指向這裡，不另寫一份。`docs/` 內部的分類與放置規則見 [docs/README.md](./docs/README.md)。

- **專案與文件入口**
  - `README.md`：共用的專案入口，包含術語、地圖、快速開始與常用指令。
  - [docs/README.md](./docs/README.md)：文件分類，以及按任務查找規格、指南與實作資料夾。
  - [skills/README.md](./skills/README.md)：可攜 Skills 的用途與入口；各 skill 的 `SKILL.md` 承載執行流程；本 repo 專屬流程在 `docs/workflows/`。
  - [blueprints/README.md](./blueprints/README.md)：可重用藍圖的用途與目錄；各藍圖的 `DESCRIPTION.md` 是它的唯一規格。

- **Agent 指引與詳細文件**
  - `AGENTS.md`：Agent 必要指引、全站不可退化契約與文件入口。
  - 子系統契約：`docs/rules/content-authoring-rules.md`、`docs/rules/ui-and-data-rules.md` 與 `portals/AGENTS.md`。
  - `docs/agents/`：工具無關的 Agent 工作流、護欄、Provenance 與 Eval 規範。
  - `docs/specs/`、`docs/rules/`、`docs/workflows/`、`docs/guide/`、`docs/templates/`、`docs/design/`、`docs/tech/`：分別承接精確規格、必須遵守的規則、依序執行的流程、判斷用的指南、填寫範本、設計理由與技術現況；分類與放置規則見文件導覽。

- **工作追蹤**
  - `HANDOFF.md`：最近停點。
  - `TODO.md`：未完成與長期待辦。
  - `REVIEW.md`：已完成、待作者驗收的工作。
  - 以上三份不作為網站資產部署。

## 系統連接概覽（Site Map）

- **內容來源與索引**
  - `notes/`、`writing/`、`canvas/` 的單篇頁在 `<head>` 提供 `site:tags`、`site:summary`，以及選填的 `site:tag_concepts`、`site:pinned`、`site:priority`、`site:status` 和日期欄位。
  - `search/indexer.py` 掃描內容並生成 `search/search-index.{json,js}`；JS 版本提供 `window.SITE_SEARCH_INDEX`。

- **列表、搜尋與新鮮度**
  - Notes、Writing、Canvas 列表、`pages/search.html`、`tag/index.html` 與單篇推薦透過 `core/search-core.js` 消費索引。
  - 優先以 `cache: "no-store"` 讀取 `search/search-index.json`，失敗時退回 `search-index.js`。
  - 未指定 cover 時使用 `assets/images/Notes.png` 或 `assets/images/Writing.png` 作為預設縮圖。

- **Tag Detail 與 Ontology**
  - `tag/index.html` 是穩定的 tag 詳情頁，支援 `?concept=...&tag=...` 並相容 `?tag=...`。
  - 篩選與顯示優先依 ontology 的 `concept_id` 對應目前語系 label。

- **Theme / Palette / Settings**
  - Dark、Light、Deep Sea、Galaxy、Sky、Garden 六個 Theme 可搭配多組 Palette。
  - 設定主要透過 navbar gear modal；`pages/settings.html` 是 fallback，偏好保存在 `localStorage`。
  - 詳見 [Theme / Palette 指南](./docs/guide/theme-palette-guide.md)與 [UI 契約](./docs/rules/ui-and-data-rules.md)。

- **Portals 與 Realms**
  - `portals/index.html` 是探索境域的入口，傳送門登錄在 `data/Portals/portals.json`；詳見 [Portals 契約](./portals/AGENTS.md)。
  - Digital Garden（`portals/realms/garden/`）只讀取全站索引。
  - Pensieve 是 2.5D 等軸測記憶空間，已搬到獨立 repo [ChaoChienHung/Pensieve](https://github.com/ChaoChienHung/Pensieve)，Portals 以外部傳送門連過去。

## 日常工作流與 CLI（Everyday workflow）

日常內容與建置請優先走 `cli.py`（自動串聯索引與檢查）：

1. 編輯 source（`notes/`、`writing/`、`canvas/` 的 `.md`，或 `data/` 的 JSON）。
2. 重建輸出：`python3 cli.py build <source.md>`（或整批 `python3 cli.py build-all --content-dir all`）。
3. 驗證品質：`python3 cli.py test`（或針對性跑 `check-tags` / `build-pages --check`）。
4. 本機預覽並確認 Copy/Download Markdown、Reading Mode 與桌機／手機版面。

### 常用 CLI 子命令

```bash
python3 cli.py test                                          # 完整測試與守門
python3 cli.py index                                         # 重建 search-index.{json,js}
python3 cli.py check-tags                                    # 檢查 tags 與三語 ontology 覆蓋率
python3 cli.py scan-information writing/<topic>/<topic>.md   # 掃描可補 <information> 候選詞（可加 --json）
python3 cli.py build notes/<topic>/<topic>.md                # 生成單篇 HTML 並更新索引
python3 cli.py build-all                                     # 批次重生所有內容與索引
python3 cli.py build-pages                                   # 組裝手寫頁面 shell 與靜態 <title>
python3 cli.py build-portals                                 # 重建 Portals 資產
python3 cli.py stamp-assets                                  # 把 ?v= 快取戳記設成檔案內容雜湊
python3 cli.py translate --source notes/<t>/<t>.md --target-lang en --backend gemini-api
python3 cli.py install-hooks                                 # 安裝 pre-commit / pre-push Git hooks
python3 cli.py serve --port 8000                             # 啟動本機預覽伺服器
python3 cli.py clean                                         # 清理本機暫存產物
```

完整的起稿流程、寫作 Workflow、`<meta>` / `<draft>` 範例、`tools/create_content.py` 低階用法、手動 HTML、翻譯憑證與 Git Hooks 細則，請見 **[docs/workflows/content-publishing-workflow.md](./docs/workflows/content-publishing-workflow.md)**。
