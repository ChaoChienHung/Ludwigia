# AGENTS — Portals & Realms

本文件承接根目錄 `AGENTS.md` 在 `portals/` 子系統（Portals 樞紐與 Digital Garden）的專屬契約與驗證指令（依 `docs/design/documentation/documentation-design.md` 無損分流原則獨立維護，避免膨脹根目錄上限）。修改此目錄下的程式、樣式或資料前，請先遵守本文件與根目錄 `AGENTS.md`。

## 常用指令

- 重建 Portals 資產：`python3 cli.py build-portals`
- 完整測試守門：`python3 cli.py test`

## 入口邊界與生成物白名單

- **Portals 職責**：`portals/index.html` 是通往其他境域的通道，目的地分兩種：
  - **站內 Realm**：放在 `portals/realms/<realm-id>/`，例如 Garden。
  - **外部 repo**：自己部署的獨立網站，例如 Pensieve（[ChaoChienHung/Pensieve](https://github.com/ChaoChienHung/Pensieve)，GitHub Pages）。外部 repo 的程式、資料與契約都留在它自己的 repo，Ludwigia 只登錄入口。
  - 所有傳送門只登錄在 `data/Portals/portals.json`（執行期讀取，改資料不用重編 Portals）；不在元件裡寫死目的地。FAB 僅直達 Portals / Labs。
- **Digital Garden（`portals/realms/garden/`）**：
  - `portals/realms/garden/index.html` 承擔 Garden landing + Patch view（同頁），資料只讀全站索引 `window.SITE_SEARCH_INDEX`，不維護第二份 tags/summary/related。
  - `tag/index.html` 是穩定的 tag detail 入口；Garden 保留給探索視角，不承擔 tag detail page。
  - Garden 屬獨立 UI / extension surface，可保留自己的 theme 與 runtime，不因主站 theme contract 而被迫同步套用同一套 ambient effect；若未來接上主站 theme，必須是顯式整合契約。
- **部署必需生成物白名單（必須 commit）**：
  - `portals/assets/`
  - `portals/realms/garden/floral-assets/`
- **必須 `.gitignore` 的本機生成物**：例如 `portals/realms/garden/_floral_dist/`。

## 跨 Realm 共用契約：可見內容成本（Visible-Cost Scaling）

Portals 與各 Realm 的每幀成本必須跟著「畫面可見內容」成長，不得跟著世界總量成長（細則與量測方式見 `docs/specs/realm-spec.md` §6）：

- 地形、貼花、崖壁、粒子與靜態實體一律依 `viewRect` 裁剪。
- 主迴圈不得每幀無條件寫 DOM 或 CSS 變數。
- 不可見或透明度為 0 的元素不得常駐 `will-change` 合成層。
- 必須遵守 `prefers-reduced-motion`。

## 延伸閱讀

- Realm 通用規格與效能基準：`docs/specs/realm-spec.md`
- Pensieve（外部 repo）的引擎、資料與效能契約：見 Pensieve repo 的 `AGENTS.md`
- 效能排查現況：`docs/tech/portals-world-performance.md`
