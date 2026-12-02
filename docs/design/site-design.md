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
