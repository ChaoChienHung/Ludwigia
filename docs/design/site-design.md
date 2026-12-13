# 網站整體設計（Site Design）

跨專案一致性、可執行驗證與整體架構邊界的設計理由與重大決策；具體規格與不可退化約束由 [docs/README.md](../README.md) 導向相應文件。其他設計主題見 [design/README.md](README.md)。

拆分前，這份文件收斂 Ludwigia 全部的設計理由與重大決策脈絡（偏「為什麼」與「最後怎麼定」），不放操作教學與不可退化契約。

- 使用教學：`README.md`（repo root）
- 不可退化契約：`AGENTS.md`（repo root）
- 系統規格/架構：`docs/specs/system-spec.md`
- 這裡保留的是：設計理念、取捨理由、重大決策與後果

跨子系統的名稱與資料夾責任在 `README.md` 維護，讓作者與 Agent 從同一張 Repository Map 出發；`docs/README.md` 依功能連到起始文件與實作區域。本文件保留命名和分層背後的理由，不再平行維護逐檔索引。導覽只在責任邊界改變時更新，日常增檔不增加索引維護成本。

## 跨專案一致性與可遷移性

我希望可以跨專案重用的設計，優先採用一致的概念、名稱、入口與操作模式，讓使用者和 Agent 在不同專案之間能帶著既有經驗繼續工作，減少重複學習。例如文件入口與任務流程可以遵循共同職責，再依專案實際需要決定內容與結構；適用條件、依賴與專案特有的限制也要說清楚，才知道哪些設計真的能遷移。

一致性是設計方向，不要求所有專案長成同一個模板：當產品、使用者或資料邊界不同時，保留合理差異，避免為了共用而引入不必要的耦合。

## 可執行的驗證

Agent 規則保持精簡，因為文字提醒需要執行者主動記得並正確判斷。對能可靠判定的要求，優先將正確路徑做進資料流、API 或模組邊界，並用程式、測試或檢查驗證，讓結果可重複且不依賴 Agent 每次記得執行文字判斷。當同類錯誤反覆出現，先找出根因與重現方式，再補上適當的自動守門。

自動檢查不能取代所有判斷：設計取捨、內容品質與需要人實際體驗的部分仍由人或 Agent 按情境審視；檢查範圍也要與風險相稱，避免為形式一致而增加脆弱測試。需要取捨的大型重構則帶著案例與影響請作者決定。

`HANDOFF.md` 只服務下一個 Agent 的即時續作，因此保持短、可覆寫，寫清停點與未完工作；未完成與長期方向由 `TODO.md` 管理，已完成待我驗收的工作則放 `REVIEW.md`。這避免每個接手 Agent 都從完整 backlog 猜「上一個人剛做到哪裡」，也讓我能單獨查看驗收清單。

## 重大決策

下面這些條目偏向「背景 → 選項 → 取捨 → 決定 → 後果」；和同主題的設計理由放在一起，目的是避免 Why 與定案脫節。編號沿用拆分前的全域編號，方便追溯。

### 3. Assets / Subsystems：能共用的集中，其餘子系統自帶

我希望「共用」的東西越清楚越好，這樣未來要改規則或抽象，才不會變 big ball of mud。

- 共用（core contract）進共用區（例如 Theme/Palette、SearchCore）
- 標準內容頁的 compile-time template / renderer 進 `tools/content_styles/`，runtime CSS 進 `assets/css/content-page/`
- 像 Garden 這種子系統可以自帶資產與 build 產物，但不應反向影響 core

### 4. `core/` 的目標邊界

我希望未來把「可重用、跨入口依賴」的東西收斂到 `core/`，但它必須有清楚邊界：

- `core/` 放：跨入口共用、應該穩定的 contract
  - SearchCore（query/filter/href/related 的語意層）
  - 共用 schema/type（例如 index item 的最小語意欄位）
  - Theme/Palette 的 token 與偏好狀態
  - Theme effect 的最小行為約定
  - 跨頁共用的小工具（例如路徑解析、render helper、shared UI primitives）
- `core/` 不放：
  - 任何生成物（例如 `search/search-index.*`）
  - 任何子系統的 build output（例如 `garden/floral-assets/*`）
  - 只服務單一入口頁的 UI

我希望它是一個「可被多個入口依賴」的薄層，而不是把所有東西都塞進去的萬能資料夾。

### 19. 站根路徑由 runtime 自己的網址推出，不靠資料夾名稱

每支共用程式都要知道網站根目錄在哪，才能組出 `pages/search.html`、`assets/...` 這類路徑。原本 `core/site/08-page-context.js`、`assets/js/copilot-base.js`、`assets/js/note-tags.js`、`core/search-core.js` 各有一份判斷，做法都是在網址裡找 `/notes/`、`/pages/`、`/labs/` 這類已知資料夾，取它前面那一段當根目錄。

這個做法每新增一個頂層資料夾就會壞一次：Portals 移到 `/portals/` 後，清單裡沒有它，頭像載入路徑被算成 `/portals/assets/...`，一直 404；修的時候得改兩個檔案。另一個選項是在每頁寫死相對深度，但內容頁可以任意巢狀，深度不固定。

決定：根目錄由 `core/site/01-bootstrap.js` 自己的網址推出。它永遠位在 `<root>/core/site/`，所以 `new URL("../../", document.currentScript.src)` 在任何深度、任何部署前綴（例如 GitHub Pages 的 `/Ludwigia/`）下都正確。`resolveProjectPath` 只在這裡定義一次，並以 `window.LudwigSite.{rootUrl, resolve}` 提供給 runtime 之外的檔案；`core/search-core.js` 可能比 runtime 早載入，所以用同樣的規則從自己的網址推。

後果：新增資料夾或 Realm 不必改任何路徑程式。`tests/test_page_shell.py` 在 Node 裡模擬巢狀頁面與 `/Ludwigia/` 前綴，確認解出的根目錄正確，並且禁止 `core/`、`assets/js/` 再出現依資料夾名稱猜根目錄的寫法（對舊程式跑，四份副本都會被抓到）。`resolveProjectPath` 回傳的是絕對網址，不再是只有路徑的字串。

### 20. `?v=` 快取戳記改成檔案內容的雜湊

頁面以 `core/site/08-page-context.js?v=...` 載入共用檔，`?v=` 用來讓瀏覽器在檔案更新後重新下載。原本它是手打的日期，而且十二支 runtime 檔共用同一個值 `2026-11-17-1`，散在 117 篇文章頁，共 1,586 處。只改一支檔就得重新產生上百頁，實務上沒人會改，結果瀏覽器一直跑舊程式：Portals 的路徑修正明明上線了，頁面卻還在用舊的 `08-page-context.js`。

我們考慮過兩個替代方案：用一支 loader 在執行期拼版本號，或乾脆拿掉 `?v=`。前者讓每頁多一次請求，也打破「頁面是純靜態 HTML」的原則；後者則把更新完全交給 CDN 的快取時間。

決定：`?v=` 是目標檔案 SHA-256 的前 10 個十六進位字元，由 `tools/asset_versions.py` 計算。它只處理已經帶 `?v=` 的本地參照（HTML 的 `src` / `href`、CSS 的 `url(...)`），相對路徑以參照它的檔案為準，`{{REPO_PREFIX}}` 代表 repo 根目錄；外部網址與找不到的路徑不動。CSS 會 `@import` 其他 CSS，所以先反覆處理樣式表直到穩定，再處理 HTML。`build-pages`、內容生成器與 `build-portals` 輸出時都會蓋戳記；`python3 cli.py stamp-assets` 可以手動重蓋全站。

後果：改哪個檔，只有引用它的頁面的戳記會變，而且一定會變。改 runtime 仍會讓上百頁出現一行差異，但這是自動產生的，不需要人記得。`tests/test_asset_versions.py` 檢查全站戳記都與檔案相符，`cli.py test` 與 pre-push 都會跑。執行期才組出來的網址（例如 `04-assistants.js` 裡 Copilot 的版本常數）不在範圍內，仍要手動更新。
