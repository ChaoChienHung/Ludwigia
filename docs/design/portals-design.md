# Portals 與 World 設計（Portals Design）

Portals、Pensieve World 的對話、色盤、效能與 Portals 外部傳送門的設計理由與重大決策（Pensieve 已搬到獨立 repo，第 14、15 條保留當時的決策脈絡）；具體規格與不可退化約束由 [docs/README.md](../README.md) 導向相應文件。其他設計主題見 [design/README.md](README.md)。

## 重大決策

下面這些條目偏向「背景 → 選項 → 取捨 → 決定 → 後果」；和同主題的設計理由放在一起，目的是避免 Why 與定案脫節。編號沿用拆分前的全域編號，方便追溯。

### 14. World 的對話與色盤責任邊界

玩家點擊、角色自言自語、角色彼此聊天是三種不同情境，因此在 `characters.json` 分別存為 `dialogues.user`、`dialogues.self` 與 `npcDialogues`。環境排程隨機選後兩種，避免角色把對玩家說的歡迎詞當成自言自語。色盤只應有一份基色定義：`palette-tokens.css` 供主站與 World 共用；World 只定義自己的背景 surface 和 accent 映射，避免每增一套 palette 就複製一整排色碼。

### 15. Portals 與 World 的效能：讓成本跟著「看得到的東西」走

Portals 與 World 會卡，主因不是某一個效果特別貴，而是好幾處成本跟著「世界總量」成長：World 每幀對所有可見實體做兩兩比對的深度排序，逐格繪製地形，還在整個地圖周邊畫雲海與崖壁；Portals 的四個日夜相位都常駐 5600 px 寬的合成層，spring 鏡頭靜止時也每幀觸發 React 重繪。這些問題在現在的規模還撐得住，但每多一個 Realm、一棟建築或一個角色，就會再變慢一點。

所以我們沒有用降低畫質的方式處理（例如拿掉角色或降低特效），而是改變成本的結構：

- 排序只比對螢幕上可能重疊的實體（螢幕 x 欄位重疊）。遮擋規則本身不變，所以無閉環深度排序契約仍然成立。實測 2,296 個實體時，排序從 101 ms 降到 3.7 ms。
- 地形分類只在初始化時做一次，之後每幀只走訪視口內的格子，並合併 fill 呼叫。
- 能裁剪的都依視口裁剪，DOM 與 CSS 變數只在值改變時才寫入。
- Portals 只掛載看得見的相位，鏡頭靜止就停止 rAF，畫面外的傳送門暫停動畫。

畫質上只做兩個小取捨，都限定在成本最敏感的情境：觸控裝置的 HUD 改用實色表面（不做 backdrop blur），canvas DPR 上限 1.75。其餘視覺以像素比對驗證：在 10 個固定地點與優化前的版本逐像素比對，只剩時間相關的雪花與水晶脈動不同，另外一處長牆因為改用 footprint 裁剪而不再錯誤消失。完整的規則見 `docs/specs/realm-spec.md` §6。

### 17. Portals 改成通往其他 repo 的通道，Pensieve 搬成獨立 repo

Pensieve 的程式、角色資料、編譯工具與測試越長越大，但它和 Ludwigia 主站只共用一份色盤 token 與幾張 favicon。留在 `portals/realms/` 裡，它的資料編譯與 pre-push 檢查都要跟著主站跑，主站的 Realm 規格也得替它寫一整節 canvas 效能規則。

選項有兩個：繼續把每個世界都放進 `portals/realms/`，或讓 Portals 也能連到其他 repo 自己部署的網站。後者讓每個世界有自己的發布節奏與文件；只要部署在同一個網域（目前 Ludwigia 與 Pensieve 都在 `chaochienhung.github.io`），主題、色盤與語言的 `localStorage` 仍然共用。

決定：Pensieve 搬到 [ChaoChienHung/Pensieve](https://github.com/ChaoChienHung/Pensieve)，用 GitHub Pages 發布；需要的全站資源複製一份過去，不跨 repo 引用路徑。Portals 的傳送門改成只登錄在 `data/Portals/portals.json`（執行期讀取，和 Toolkit 一樣），`targetUrl` 可以是站內 Realm 的相對路徑，也可以是外部網站的 `https://` 網址。Pensieve 不再有自己的密語鎖：要不要讓人看到它，由主站的密語模式決定（開啟後 Portals 才顯示入口），進去後只請訪客取名，返回鍵固定連回 Ludwigia 的 Portals。後果：新增或改接傳送門不用重編 Portals；知道網址的人仍能直接打開 Pensieve，這是介面可見性，不是存取控制。

### 18. Portals 的手感：鏡頭不經過 React，物理照時間算，全螢幕不套主站外框

決策 15 讓鏡頭靜止時不再耗資源，但拖曳、甩動和進門時仍然不順。原因有四個：

- 鏡頭位置存在 React state，拖曳時每幀觸發整個舞台與超寬 SVG 背景重繪。
- 緩動與慣性每幀固定移動一個比例，120 Hz 螢幕上快一倍，掉幀時會頓。
- 放手後慣性與「彈回目標」同時作用，衝過頭再被拉回來。
- 進門是 700 ms 的 modal，結束後才開始載入目的地，換頁前還有一段空白。

我們考慮過改用 CSS scroll snap 或動畫函式庫，但前者無法同時控制視差層與小地圖，後者多一個依賴卻沒解決重繪的問題。

決定：

- 位置、速度與目標都放在 ref，rAF 迴圈直接寫入軌道、`[data-parallax]` 背景圖層與小地圖的 `transform`。React 只在「最接近哪扇門、能否往左右」改變時更新。
- 物理依實際經過的毫秒計算：緩動 `1 − e^(−dt/110)`、慣性 `e^(−dt/280)`。放手後只跑慣性，超出邊界才改由緩動拉回，兩者不疊加。放手速度取最後 100 ms 的平均。
- 從門上也能開始拖曳，超過 6 px 才算拖曳並吞掉那次點擊。觸控板的小幅連續滾動直接跟手，滑鼠滾輪的整格滾動才做緩動。
- 轉場縮成 520 ms：從點擊位置長出一個門色的圓蓋住畫面，結束就換頁；滑過門時先 prefetch 或 preconnect 目的地。歡迎卡與門的 hover／進門音效都拿掉，進場不打斷、互動不吵。
- Portals 曾套用主站 navbar 與 runtime，但主站的環境特效（例如天空主題的雲層）和主題化的按鈕樣式會疊在舞台上，蓋住畫面。所以 Portals 改回全螢幕，不載入 navbar、runtime 與元件樣式，只連結主站的語言／主題 preload 與色彩 token（`palette-tokens.css`、`shared-01-tokens.css`），仍跟著使用者選的主題與色盤。回首頁由工具列最左邊的按鈕負責。

後果：拖曳與轉場在不同刷新率下手感一致，React 每次拖曳只重繪幾次。代價是鏡頭邏輯不再是宣告式的 React 狀態，改動時要記得 `render(x)` 是唯一寫入畫面的地方。Portals 不會自動得到主站 navbar 的新功能，例如搜尋或設定。
