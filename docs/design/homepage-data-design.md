# 首頁資料區塊設計（Homepage Data Design）

Timeline、Skills 與 Credentials & Honors 的設計理由與重大決策；具體規格與不可退化約束由 [docs/README.md](../README.md) 導向相應文件。其他設計主題見 [design/README.md](README.md)。

## 重大決策

下面這些條目偏向「背景 → 選項 → 取捨 → 決定 → 後果」；和同主題的設計理由放在一起，目的是避免 Why 與定案脫節。編號沿用拆分前的全域編號，方便追溯。

### 8. Timeline：人生時間線，不只是履歷時間線

我希望未來的 `Timeline`，不只是把學歷與工作經歷照年份列出來，而是用時間順序解釋「現在的我怎麼長出來」。

- `About Me` 偏現在的自我介紹與整體人物感
- `Timeline` 偏時間序列裡的經歷、轉折、環境變化與長期影響，並且應作為首頁上的獨立 section，而不是只當 `About Me` 的附屬區塊
- 因此國小 / 國中這類早期經歷，若它們真的能解釋今天的性格、學習方式或世界觀，就值得放進 timeline，而不該因為不像履歷而被排除

我現在也更確定，timeline 資料不該再直接寫死在前端 JS。原因不是「這樣比較工程化」而已，而是 authoring 體驗會差很多：每次想補一個節點，都得先進 JS 理解 runtime 結構，這會讓內容維護和 UI 邏輯綁死。

所以我更偏好的方向是：

- source of truth 用獨立 timeline data file（例如 `data/Timeline/timeline.json`）
- runtime 只負責 parse / normalize / projection / render
- period event 的 `start / end` 差異由資料欄位表達，不再假設一定共用同一份 description
- 若某段 phase 還在持續，作者應可直接寫 `end: "present"`，而不是為了顯示 ongoing 狀態反覆手改今天日期

但這也代表 Timeline 不能把所有事件一次攤開。真正困難的不是「畫一條時間線」，而是先定義不同 scale 下，哪些事件值得被看見、又要看到多細。

我目前選擇的方向是：

- 第一版不做真正的自由縮放（full zoom）
- 先收斂成 `Macro / Meso / Micro` 這種固定資訊尺度
- 使用者在固定 scale 下沿 timeline 左右移動，而不是先把人生硬切成固定年齡區間

我這樣選，是因為：

- 好處：對手機更友善，不必承擔地圖式縮放的操作成本
- 好處：不需要一開始就替人生定過於僵硬的分水嶺
- 好處：可以把重點放在「不同 scale 該看到哪些事件」而不是執著於視覺縮放本身
- 好處：scale contract 可以直接寫在 data 上，作者心智比 view 層硬編碼的過濾規則清楚很多
- 成本：必須先定一套更清楚的 scale inheritance contract，否則 scale 只會變成視覺切換，而不是資訊層級切換

我目前喜歡的規則是：

- `macro` 事件會出現在 `Macro / Meso / Micro`
- `meso` 事件會出現在 `Meso / Micro`
- `micro` 事件只出現在 `Micro`

另外，ongoing phase 的尾端我也不想讓它們各自長成一排重複的 `Present / 至今`。比較乾淨的做法是：source data 還是各自保留自己的 `period`，runtime 先照原本規則投影成 `period-end`，但在 render 時如果發現有多個 ongoing phase，就把這些尾端收斂成 timeline 最後的一個 `Present / 至今` cluster。這樣既不會破壞時間軸的時間感，也能把「現在同時正在進行哪些事」更清楚地聚在一起。

至於 `Education / Internship / Work` 這種分類，我後來反而不想讓它接管顏色。timeline 現在會跟著 palette 變化，這種乾淨感其實很好；如果再為 category 疊一套固定色彩，兩套語意很容易打架。比較合理的做法是把 category 降成輕量 facet：只在 event meta 右上角放一個小 badge，讓類型可讀，但不破壞整體 palette-driven 的視覺一致性。

Copilot 也是類似的取捨：我不想把功能直接砍掉，但它常駐時的確會讓首頁和閱讀頁顯得更擠。比較好的做法不是「全站強制存在」或「完全移除」，而是讓它變成 settings 裡可控的偏好，先收斂成 `Off / Home only / All pages`。這樣功能還在，但視覺密度的決定權回到使用者手上。

### 13. 首頁 Skills 與 Credentials & Honors 的展示與擴充設計

在首頁「關於我 (About Me)」文字下方、Timeline 上方新增技能與憑證區塊時，主要解決兩個 UI/UX 取捨問題：

- **Skills 的空間膨脹問題**：技能數量若隨時間增加，逐項列出會導致首頁垂直長度失控。因此採用「**主題分類 + 定高視窗 + 左右/頁籤切換**」，讓所有技能類別共用同一區塊視窗，兼顧高度擴充性與畫面精簡度。
- **Achievements 的名實相符與檢視體驗**：單純使用 "Achievements" 容易被誤解為僅限獲獎；故升格為 **Credentials & Honors (榮譽與憑證)**，並設計 `Type`（種類：獎狀、成績單、證書、感謝狀）與 `Domain`（領域：學術、工程、體育、志工）雙維度篩選。搭配主展示視窗、縮圖 Option Bar 與 Modal 放大燈箱，滿足讀者仔細查閱成績單或證書文字的需求。
