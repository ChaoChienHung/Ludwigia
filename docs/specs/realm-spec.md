# Realm 境域架構與擴充規範（Realm Architecture & Extension Spec）

本文件詳細規範 Ludwigia 跨維度完成態世界（Realms）的目錄標準、導航契約、專屬測試分離機制，以及將新世界接入 Aetheria Portals 傳送門的標準作業流程（SSOT）。

---

## 1. 核心概念與職責邊界

Ludwigia 將探索性頁面依「成熟度」與「互動型態」清楚劃分為兩大樞紐：

| 樞紐 | 目錄位置 | 狀態定位 | 代表範例 |
| :--- | :--- | :--- | :--- |
| **Portals (Realms)** | `portals/realms/<realm-id>/` | **已完成、穩定、可長期體驗**的沉浸式互動世界 | `garden`（數位花園） |
| **Portals（外部傳送門）** | 其他 repo，自己部署 | 已獨立成 repo 的世界；Ludwigia 只登錄入口 | Pensieve（[ChaoChienHung/Pensieve](https://github.com/ChaoChienHung/Pensieve)，GitHub Pages） |
| **Labs** | `labs/<prototype-id>/` | **實驗中、演化中、輕量驗證**的原型展示 | `shooting-mode`、`massive-multiplayer-laser-tag`、`question-bank` |

每個 Realm 皆為一個獨立、自包含（Self-contained）的子系統，擁有自己的視圖渲染邏輯、資產與專屬測試。

---

## 2. Realm 目錄標準結構

新 Realm 必須放置於 `portals/realms/<realm-id>/` 目錄下，其推薦檔案結構如下：

```
portals/realms/<realm-id>/
├── index.html                   # [必備] 境域靜態入口，支援本機與純靜態伺服器直接開啟
├── tests/                       # [必備] Realm 專屬測試目錄
│   └── test_<realm-id>_data.py  # [必備] 境域專屬資料、契約與元件測試
├── assets/                      # [推薦] 境域專屬靜態資產（CSS、JS、圖片、音效）
├── js/                          # （可選）原生 JS 引擎或模組
├── data/                        # （可選）若採資料驅動（如角色、劇情），放創作真相來源 JSON
└── <source-app>/                # （可選）若採 React/Vite 等現代框架，源碼獨立於子目錄
```

### 關鍵路徑契約（Path & Navigation Contract）
1. **深度為 3 級**：`portals/realms/<realm-id>/` 相對於專案根目錄之深度固定為 3（`../../../`）。
2. **返回導覽契約**：Realm 內部的 Header、HUD 或返回按鈕，其目標網址**必須嚴格指向 `../../index.html`**（即 Aetheria Portals 傳送門大廳），不得指向站點根目錄或 labs。
3. **全站 Design Tokens 繼承**：若需使用全站 11 套主題色盤，應引用 `../../../assets/css/site/palette-tokens.css`。

---

## 3. 專屬測試與動態聚合契約（Test Isolation & Aggregation）

為避免個別世界的專屬測試（如 NPC 台詞檢查、花園元件測試）污染根目錄 `tests/`，Ludwigia 採用**分散維護、自動聚合**架構：

```
tests/test_misc_data.py          (根目錄聚合器：透過 importlib 自動掃描發現)
   │
   └── 掃描 ──> portals/realms/garden/tests/test_garden_data.py
```

### 運作原理
- 每個 Realm 在自己的 `portals/realms/<realm-id>/tests/` 底下撰寫符合標準 `unittest` 規範的 `test_*.py` 測試檔案。
- 根目錄的 [tests/test_misc_data.py](file:///Users/ludwigchao/Desktop/Ludwig/Projects/Ludwigia/tests/test_misc_data.py) 定義了動態 `load_tests` 協議，在執行 `python3 cli.py test`（或 `python3 -m unittest`）時，會自動迭代 `portals/realms/*/tests/` 並動態掛載所有符合 `test_*.py` 的模組。
- **無感註冊**：新增 Realm 時，**完全不需要修改 `tests/test_misc_data.py`**！只要檔案放在對應目錄下，全站 CI / 測試即會自動納入守門。

---

## 4. 傳送門大廳註冊協議（Portals Hub Registration）

Portals 是通往其他境域的通道，目的地有兩種：放在本 repo `portals/realms/` 的 Realm，以及其他 repo 自己部署的網站（外部傳送門）。兩種都登錄在同一份 `data/Portals/portals.json`，元件裡不寫死任何目的地（`tests/test_portals_data.py` 守門）。大廳的互動是「點門 → 約 0.7 秒漩渦轉場（Esc 可取消）→ 直接前往」，沒有資訊面板，所以註冊時只需要提供位置、外觀，以及幾段簡短的多語文字。

### 步驟 4.1：在 `data/Portals/portals.json` 登錄門戶

Portals 在執行期讀這份檔案（和 `data/Toolkit/toolkit.json` 一樣），所以只改資料不用重編 Portals。欄位型別定義在 `portals/src/types/portal.ts`；所有對外文字都是三語（`zh-Hant` / `zh-Hans` / `en` 必填），由 `portals/src/i18n.ts` 依主站語言偏好（`localStorage` 的 `site_lang_v1`）選擇顯示：

```json
{
  "id": "portal-<realm-id>",
  "name": { "zh-Hant": "星霄之門", "zh-Hans": "星霄之门", "en": "Starry Gate" },
  "destination": { "zh-Hant": "星霄秘境", "zh-Hans": "星霄秘境", "en": "Starry Realm" },
  "targetUrl": "./realms/<realm-id>/index.html",
  "previewImage": "./realms/<realm-id>/preview.webp",
  "x": 1600, "yPercent": 35, "width": 280, "height": 280, "rotation": 0,
  "shape": "celestial-circle",
  "colors": {
    "primary": "#06b6d4", "accent": "#7dd3fc", "glow": "rgba(6, 182, 212, 0.5)",
    "vortexGradient": ["#082f49", "#0284c7", "#38bdf8", "#0c4a6e"]
  },
  "signpost": { "material": "floating-stone", "offsetX": 140, "offsetY": -30, "runeSymbol": "ᚱ" },
  "audioPreset": "astral"
}
```

欄位規則：

- **`targetUrl`**：站內 Realm 寫相對於 `portals/index.html` 的路徑；外部傳送門寫對方網站的完整 `https://` 網址。沒有 `targetUrl` 的門就是「封印中」：外觀降低飽和度並凍結動畫，點擊只顯示「尚未開放」提示，`destination` 可以省略。要讓新目的地上線，最省事的做法是接到現有的一座封印門上，全景構圖完全不用改。
- **位置與外觀**：`x` 是 3400px 全景上的水平中心，`yPercent` 是垂直中心百分比；`shape` 為 `organic-oval` / `celestial-circle` / `water-oval` / `crystal-geode` / `spore-dome` / `lunar-arch`，`audioPreset` 為 `wood` / `astral` / `water` / `crystal` / `spore` / `moon`。門的 `colors` 只用在門的美術上，不用在 UI 元件。
- **`cipherOnly`（選填）**：只在 Ludwig 密語模式啟用時顯示（見文末「Portals 密語入口」）。
- **`shortcut`（選填）**：一級目的地可以在 TopBar 加一顆捷徑 chip，提供 `icon`（`sprout` / `globe`）與三語 `label`、`title`。逐門導覽由底部小地圖（手機上是目前門的卡片加圓點）負責，TopBar 不列出每一座門。
- **`previewImage`（選填，限站內 Realm）**：16:9，建議 1600×900，WebP 或 JPG，約 200KB 以內，放在 Realm 自己的目錄。縮圖只在滑鼠停在界標上時才請求；檔案不存在時，界標維持純文字。

### 步驟 4.2：外部傳送門（其他 repo）

已經長大、需要自己的資料、工具與發布節奏的世界，可以搬成獨立 repo（例如 Pensieve）：

- 對方 repo 自包含：程式、資料、建置工具、測試與契約都在它自己的 repo；需要的全站資源（例如 `palette-tokens.css`）複製一份過去，不跨 repo 引用路徑。
- 對方自己部署（例如 GitHub Pages），Ludwigia 只在 `data/Portals/portals.json` 登錄 `https://` 網址。
- 部署在同一個網域時（例如都在 `chaochienhung.github.io` 底下），主題、色盤、語言與密語模式的 `localStorage` 兩邊共用；部署到其他網域就讀不到，對方的預設值要自己就能用。對方的返回鍵連回 Ludwigia 的 Portals。

### 步驟 4.3：改了程式才需要重新編譯

只改 `data/Portals/portals.json` 不用重編。修改 `portals/src/` 的元件、文字或樣式後才需要：

```bash
python3 cli.py build-portals
```

這個指令會在 `portals/` 下用 Vite 編譯，輸出靜態的 `portals/index.html` 並更新 `portals/assets/`（兩者都必須納入版控）。

### 介面文字與視覺 token

- **介面文字不寫死在元件裡**：新增按鈕或提示時，文字一律加在 `portals/src/i18n.ts` 的 `UI` 字典（三語）。
- **視覺使用共用 token**：強調色只用從全站 palette 投影出來的 `--ap-accent`。按鈕、卡片、面板一律使用 `index.css` 的 `.ap-chip` / `.ap-btn-primary` / `.ap-panel` 與四級字級（`.ap-caption` / `.ap-body` / `.ap-title` / `.ap-display`），不要另外加霓虹漸層、毛玻璃或常駐閃爍動畫。

## 5. 新增 Realm 擴充標準檢核表（Extension Checklist）

當需要建立一個新 Realm 時，請依序完成以下檢查：

- [ ] 1. **目錄建立**：建立 `portals/realms/<realm-id>/` 與 `index.html`。
- [ ] 2. **導航契約**：確認內部返回按鈕連結為 `../../index.html`。
- [ ] 3. **測試建立**：建立 `portals/realms/<realm-id>/tests/test_<realm-id>_data.py`，驗證該世界的必要資產、資料與標記結構。
- [ ] 4. **門戶登錄**：在 `data/Portals/portals.json` 註冊門戶（或接上一座封印門），填好三語 `name` / `destination` 與 `targetUrl: "./realms/<realm-id>/index.html"`；可另外附上 `preview.webp` 縮圖。
- [ ] 5. **傳送門編譯（只有改了 `portals/src/` 才需要）**：執行 `python3 cli.py build-portals` 重編大廳產物。
- [ ] 6. **版控白名單（若有）**：若該 Realm 含有需被靜態站直接引用的 build 產物目錄，請在 `AGENTS.md` 的 `Generated artifact whitelist` 中登記（`system-spec.md` 只說明理由並連到該清單）。
- [ ] 7. **全站驗證**：執行 `python3 cli.py test`，確認新測試被自動發現並全數 PASS。
- [ ] 8. **效能檢核**：對照下方 §6 的效能契約，確認新 Realm 或新增的建築、角色沒有引入每幀全量運算、每幀 DOM 寫入或常駐的大型合成圖層。

---

## 6. 效能與可擴展性契約（Performance & Scalability Contract）

Portals 與各 Realm 都是常駐動畫頁面。我們希望之後加入更多 Realm、建築與角色時，每幀成本只跟「畫面上看得到的東西」成正比，而不是跟世界總量成正比。以下規則適用於所有 Realm，Portals 是目前的參考實作（Pensieve 的規則已隨它搬出）。

### 6.1 Pensieve 儲思盆（已搬到獨立 repo）

Pensieve 的 canvas 等軸測引擎效能規則（深度排序、地形分類、視口裁剪、DPR 上限等）已隨程式搬到 [ChaoChienHung/Pensieve](https://github.com/ChaoChienHung/Pensieve) 的 `docs/performance-spec.md`。

### 6.2 Aetheria Portals（React 大廳）

- **鏡頭不經過 React**：`PanoramicStage` 的位置、速度與目標都放在 ref，rAF 迴圈直接寫入軌道、`[data-parallax]` 背景圖層與小地圖指示器的 `transform`；React 只在「目前最接近哪扇門、能否往左右」改變時更新。迴圈按需啟動，收斂後就停止，靜止時沒有每幀工作。
- **以時間為準的物理**：緩動與慣性都依 `dt`（毫秒）計算，`x += (目標 − x)·(1 − e^(−dt/110))`、慣性速度 `v·e^(−dt/280)`；刷新率不同（60 / 120 Hz）手感一致。甩動只用慣性，滑到邊界外才改由緩動拉回，兩者不疊加。
- **拖曳從哪裡開始都行**：在傳送門上按下也能拖曳（超過 6 px 才算拖曳，之後吞掉那次點擊）；拖曳期間根節點帶 `data-dragging`，傳送門不播 hover 音效。觸控板的小幅、連續滾動直接移動鏡頭，滑鼠滾輪的整格滾動才做緩動。
- **只掛載可見的日夜相位**：`ParallaxBackground` 只掛載目前的相位，以及交叉淡出期間（約 1 秒）的上一個相位。以前四個相位的 5600 px 寬圖層會同時常駐（每個都被 `will-change` 升為合成層）。新的相位層以 `animate-phase-in` keyframe 淡入。
- **合成層預算**：不要對透明度為 0 或不可見的元素加 `will-change`。長期存在的超寬圖層只保留真正會隨視差位移的容器。
- **畫面外的傳送門暫停動畫**：`PortalComponent` 以 `IntersectionObserver` 在根節點設定 `data-offscreen`，CSS 據此暫停其無限動畫（漩渦、ping、pulse、dash flow）。元件以 `React.memo` 包裝，鏡頭移動時不會重繪全部傳送門。新增傳送門不會增加畫面外的動畫成本。
- **避免逐幀重繪的 SVG 濾鏡與佈局動畫**：連接各門的路徑是一條靜態的細虛線（`--ap-accent`，不套 `feGaussianBlur`、不跑 dash 動畫）。日夜進度條用 `transform: scaleX()`，不對 `width` 做 transition。
- **`prefers-reduced-motion`**：`index.css` 關閉無限動畫與 transition，孢子 canvas 只畫一幀靜態畫面；孢子數量依視口面積縮放（桌面 24 顆，手機約 10 顆），不畫光暈。
- **常駐動態保持克制**：只保留傳送門漩渦與傳送轉場兩個主要動態；日夜自動輪替預設關閉；門上的 ping / pulse 閃光點、太陽與月亮的旋轉或脈動光環都已移除。進入大廳不跳歡迎卡，環境音在第一次點擊或按鍵後才開始。
- **傳送轉場短而直接**：點門後從點擊位置長出一個門色的圓蓋住畫面（520 ms，減少動態時 120 ms 淡入），結束就 `location.assign`；Esc 或取消鍵可中止。滑過門時先 prefetch（站內）或 preconnect（外部網站）目的地，縮短轉場後的空白。
- **沿用主站外框**：`portals/index.source.html` 列在 `tools/build_pages.py` 的 `HAND_WRITTEN_PAGES`，由 `build-pages` 填入主站 navbar 與 runtime；`--ap-*` token 由主站的 `--bg`、`--text`、`--accent` 推出，淺色主題下大廳預設白天。主站的 CSS、preload 與 runtime 標記 `vite-ignore`，不進 Vite bundle。

### 6.3 量測方式

效能修改要附上前後數據。做法是用 headless Chrome（CDP）在桌面（1440×900、DPR 2）與手機（390×844、DPR 3、CPU 降速 4×）兩種環境量測：

- Portals：量測靜止、箭頭平移與日夜切換三種情境。
- 記錄 `Performance.getMetrics`（主執行緒 script / style / layout 佔比）與 `LayerTree` 的合成層數與面積。

headless Chrome 的合成器不是手機 GPU，即使是優化前的版本，rAF 也幾乎都能維持 60 fps，所以主執行緒佔比、每幀 JS 時間與合成層面積才是主要指標。2026-11-15 的基準數據記錄在 `REVIEW.md` 的 Portals 與 World 效能優化項目。

## Portals 密語入口

標了 `cipherOnly` 的傳送門（目前是 Pensieve）與它的 TopBar 捷徑，只在主站 `ludwig_cipher_mode_v1`（sessionStorage／localStorage）啟用時顯示；未啟用時不顯示，Garden 不受影響。模式跨頁及頁面恢復時同步。這是介面可見性，不是存取控制或資料保護。Pensieve 本身不設密語鎖，進去後只請訪客取名；知道網址的人仍能直接打開。
