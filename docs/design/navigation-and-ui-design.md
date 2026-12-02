# 導覽與介面設計（Navigation & UI Design）

入口分層、手機導覽與互動、Settings、Typography、Theme／Palette 與共用互動的設計理由與重大決策；具體規格與不可退化約束由 [docs/README.md](../README.md) 導向相應文件。其他設計主題見 [design/README.md](README.md)。

## 入口分層：Core vs Additional

我的目標是讓主站看起來乾淨、專業、可長期維護，但同時保留「實驗性入口」的成長空間：

- Core navigation：只保留少數穩定入口（例如 Home / Projects / Notes / Writing / Search / Settings）
- Additional surface：把實驗性、會持續增加、或風格較強烈的入口放在 FAB（避免 navbar 隨時間膨脹）

Garden 就是典型的 Additional surface：它是探索介面，不應反過來定義主站的結構。

## 小螢幕的 Additional 入口：單一角落、單一主入口

我不希望手機上的附加功能各自長一顆漂浮按鈕，再靠微調位置硬避開彼此。那種做法短期看起來像有解，長期只會讓使用者記很多顆小圓鈕各自代表什麼。

- 首頁 / section landing 的 misc 行為，與 note / writing 單篇頁的附加入口，本質上都屬於「附加入口」
- 首頁 / section landing 仍優先收斂到同一個右下角主入口，再用 action sheet / menu 分流
- 內容單篇頁的 `Outline` / `Metadata` 若屬於高頻閱讀控制，直接放進頂部 navbar 左右兩側會比再長一條工具列更乾淨
- 桌機仍可保留 hover zone / sidebar 這類較寬螢幕專屬 affordance；真正要避免的是手機上同時出現多顆互搶角落的 FAB

這樣比較好，因為：

- 使用者只要先理解「site-level 的附加功能從右下角進；內容頁的閱讀控制從頂部左右鍵進」
- metadata 不會再和 misc/FAB 搶同一個注意力層級
- 未來如果 note / writing 還有額外 page-level action，也能沿著同一個 page-level 入口心智模型擴充

## 手機導覽：獨立 IA，不是縮小版 desktop navbar

我現在更傾向把手機導覽視為一套獨立的資訊架構，而不是把 desktop navbar 縮小、塞成 hamburger 或 dropdown 後繼續使用。

- 頂部保留品牌 `Ludwig`，把它當成返回首頁的穩定中心點
- 內容單篇頁可在頂部左右兩側放 page-level sidebar button，讓閱讀控制停留在 thumb-friendly 的第一層
- 真正的一級功能收斂到底部導覽
- `Home` 不必強行佔一個 tab；更值得給高頻入口的是 `Portfolio`、`Search`、`More`
- `Portfolio` 與 `More` 不只是打開一個臨時 menu，而是進入各自的 hub page，讓第二層導覽有穩定落點

這樣比較好，因為：

- 手機上操作底部高頻入口比頂部 dropdown 穩定很多
- 首頁在 Ludwigia 裡不是高頻工具面板，不值得搶一個 tab
- `Search` 是高頻能力，應該保留一級入口；`Settings` / `Garden` / `Labs` 則更適合歸到 `More`

## 手機互動：Tap-first，不能假設 hover

我也不想在手機上延續「靠 hover 才自然」的互動。mobile 的基本前提應該是 tap-first：

- hover sidebar 要改成可點的 toolbar / button + drawer
- desktop dropdown 不應直接搬到手機；要依內容量改成 drawer / sheet / menu / inline expand
- 如果一個互動在手機上沒有明確 affordance，只能靠猜，那它就還沒完成 mobile 設計

## Settings：更像控制面板，不像獨立頁

我現在更傾向把 settings 做成一個隨時可打開的輕量介面，而不是獨立頁。

- 使用者改 language / theme / palette 時，通常不是在做一個「需要離開當前內容」的任務
- 特別是在 note / writing 閱讀途中，若還要先跳去 settings 再跳回來，體驗很容易斷掉

所以我偏向：

- settings 應該是 modal / popup / drawer 類型的控制面板
- 關閉後留在原頁，變更即時生效
- navbar 的 gear icon 直接開 modal；`pages/settings.html` 只保留給 fallback / direct-link，不再是主要心智模型
- 雖然 settings 裡有 sidebar tabs 與右側 pills 兩種控制外觀，但它們的顏色特效（selected / hover / focus）應統一由目前 palette 驅動，避免使用者切 palette 卻看到一半元件沒跟著變

## Typography 與 Responsiveness

我把可讀性當作第一優先：font size 不是絕對值，而是相對於裝置與觀看距離的比例。

- Typography 與 spacing 需要隨 breakpoint 調整
- Layout 要先定 slot 與容器，再讓 widget 對齊

共用 responsive layout（breakpoints/container/grid）規範見 `docs/specs/layout-spec.md`。

## Theme vs Palette（氛圍 vs Accent）

我把視覺偏好拆成兩層：

- Theme：背景/文字/對比與整體情緒（Dark / Light / Deep Sea / Galaxy / Sky / Garden）
- Palette：accent（連結、tag active、重點色）
  - 例：default / galaxy / garden / red / yellow / ash
-  - Deep Sea 的背景泡泡與魚群屬於 theme effect（氣氛向），不應干擾內容閱讀（魚群以 SVG 生成，可用 CSS 變數調整透明度/配色，並在 Reading Mode 停止）
-  - Sky / Garden 的雲層與自然氛圍也屬於 theme effect；核心內容容器要維持可讀、可點擊、層級清楚
-  - 這套主站 theme effect 的預設責任邊界只落在主站頁面與標準內容頁；像 `garden/index.html` 這類獨立 extension / prototype surface，不必被動繼承同一套 runtime

對 theme 擴充來說，我現在更偏好先把底層 variable pipeline 建好，而不是看到局部色差就立刻補一條 override。像 note 頁的 `callout`、`block`、`takeaways`，目前可以先用同一套 theme 顏色，但三者仍應各自有明確的 variables。這樣之後若要把其中一個元件做得更亮、或更沈穩，不需要回頭在整份 CSS 裡考古 scattered override。

所以 override 不是完全不能用，而是應該保持少量且能說清楚的例外；一旦出現 override 疊 override 才能修的情況，通常代表真正該整理的是底層 token、selector 分層或主元件責任邊界。即使那代表要做比較大範圍的 refactor，我也傾向先把底層邏輯拉直，避免每次 expand theme 都再長一層技術債。

這樣 Garden 或其他 extension surface 未來就算有自己的視覺語言，也不會把整站 token 綁死；反過來，主站 theme contract 也不會誤傷這些獨立子系統。

## 可讀性優先：Theme 效果必須可被關閉/限定

像 Galaxy 的流星/星空屬於「氣氛向」效果，但內容可讀性更重要：

- 視覺效果必須可關閉/限制（尊重使用者偏好）
- 必要時在內容卡片、toolbar、title block 增加遮罩/底色，避免動畫干擾閱讀
- Theme 動效應走同一個開關（`Effects`），而不是每個 theme 各長一個獨立控制
- 但進入 Reading Mode 時，主站共用 theme effect 應直接視為 hard-off；Reading Mode 的責任是降低干擾，不再優先尊重先前的動效設定

## Image Viewer（一致互動）

我不希望 `canvas` / `notes` / `writing` 的圖片放大各做一套。對讀者來說，圖片點了就應該有一致預期。

- 單張圖片放大是預設核心能力，先求輕量、穩定
- 若圖片外層本身是連結，預設先放大，避免誤觸跳頁打斷閱讀
- 真要跳轉時可用 modifier key，或顯式標註 `link-only`

## 重大決策

下面這些條目偏向「背景 → 選項 → 取捨 → 決定 → 後果」；和同主題的設計理由放在一起，目的是避免 Why 與定案脫節。編號沿用拆分前的全域編號，方便追溯。

### 11. Settings：做成 modal，不做獨立頁

我現在更傾向把 settings 視為一個「隨時打開的小控制面板」，而不是一個必須跳轉過去的完整頁面。

- 讀文章途中若要改 language / theme / palette，不應打斷閱讀 flow
- 關掉 settings 後應該留在原頁，而不是讓使用者再自己找回剛剛看的內容

我選 modal / popup / drawer 類型的解法，是因為：

- 好處：更符合一般網站的偏好設定心智模型
- 好處：讓 theme / palette / language 這些偏好變成「隨手可調整」而不是「切頁任務」
- 成本：需要處理任何頁面都可喚起、focus / escape / overlay 等互動細節
