# 內容設計（Content Design）

單篇內容的狀態、附加元件、日期、閱讀視圖與知識推進方式的設計理由與重大決策；具體規格與不可退化約束由 [docs/README.md](../README.md) 導向相應文件。其他設計主題見 [design/README.md](README.md)。

## Draft 不應意外出現在公開入口

我希望草稿可以很容易被保留、被繼續寫、被本機預覽，但不希望它們因為「檔案已存在」就自動出現在公開入口。

- 作者工作流需要保留 drafting 狀態
- 讀者入口則應只看到準備好公開的內容

所以我比較偏好的體驗是：

- `drafting` 內容不出現在 search、section landing 與公開列表
- 作者仍可直接開啟檔案或本機預覽
- 等內容準備好，再把 status 切成 `published`

## ReviewKit 應該是容器，不是硬綁的固定組合

我比較偏好把 `reviewkit` 視為一個「把附加學習元件收在一起」的 parent container，而不是預設就硬等於 `Quick Quiz + Quiz Generator Prompt`。

- 如果裡面同時有 `qquiz` 與 `qprompt`，tabs 很合理
- 如果裡面還有 `<takeaways>`，更自然的做法是讓它和 `Quick Quiz` / `Quiz Generator Prompt` 一樣成為同層 pane，而不是再切成上下兩個半區
- 如果只有其中一個，就只顯示那一個，不要做出空 tab 或假結構
- `qprompt` 若被獨立放在正文後，也應該能直接存在，而不是只能等某個固定的 summary 區塊去接它

## 日期資訊應該是上下文，不是噪音

我希望內容頁的日期資訊能幫助讀者理解內容的新舊，但不該搶走正文焦點。

- 比較適合放在 Meta sidebar，和 reading time / tags 同層
- `Published` 幫讀者理解這篇內容大概是什麼時期的產物
- `LastModified` 幫讀者快速判斷內容是否近期有整理過
- sidebar 預設只露一個主日期 `Updated`，避免首屏堆兩個幾乎同層級的日期
- 若讀者想看完整脈絡，再由 `Updated` 展開 `Last Modified` + `Published`
- 如果作者沒提供 `Published`，寧可不顯示，也不要硬造一個不可靠的日期

## 知識邏輯與心智鷹架設計（Hierarchical Knowledge Progression & Mental Scaffolding）

文章的「可讀性」不只取決於排版、字體與行距等視覺層面，更深層的本質在於**「知識傳遞的階層架構與讀者心智摩擦力的最小化」**。

很多讀者在閱讀技術筆記時產生的「割裂感」或「讀不下去」，根源在於作者陷入了知識的詛咒（Curse of Knowledge），在沒有為讀者打牢地基前，就直接進行跳躍式推論。

Ludwigia 內容體系將知識傳遞嚴格定義為「階層鷹架模型」：

1. **底層成群鋪墊（Clustered Foundation）**：
   - 任何高階架構或抽象理論，都必然脫胎於具體的物理約束、生活場景或業務痛點。
   - 底層的直覺與約束必須成批完整交代，形成讀者心中的第一塊實體基石，絕不在半空中憑空架設概念。
2. **逐層向上堆疊（Hierarchical Upward Stacking）**：
   - 知識如同砌磚，中階機制必須能精確指向底層痛點（「為了解決 Constraint A，所以引入了 Mechanism B」）；頂層架構與邊界防禦再穩穩咬合於中階機制之上。
   - 每一層的概念推進都擁有下層的堅實承托，層層相扣。
3. **根除割裂與認知斷崖（Eliminating Whiplash & Fracture）**：
   - 杜絕段落間無因果關係的拼貼；
   - 杜絕用更複雜的符號解釋簡單直覺的「概念倒置」；
   - 讓讀者的理解過程如同水到渠成、順流而下的心流體驗（Cognitive Flow）。

## Notes Extras：把「附加」收斂成一個區塊

我希望內容頁永遠忠於原文，互動與輔助資訊只能是 optional enhancement：

- Summary / Key Takeaways / Quick Quiz / Quiz Generator Prompt 都屬於「附加」，可以不存在
- 附加區塊缺席時，不該讓版面出現空洞、或讓讀者覺得「少了什麼才不完整」
- Key Takeaways 是「讀完後的重點條列」，不一定是原文段落，因此更適合收斂在附加區塊，而不是混進正文
- 如果它們被收進同一個 `reviewkit`，更好的心智模型是把它視為一個 `Review Kit`，裡面不同 pane 對應不同複習方式，而不是把其中一種附加內容視為主體、其餘當下層附屬

## Reading Mode = 正文視圖

我希望 Reading Mode 做的事很單純：把雜訊拿掉，讓正文成為唯一主角。

- 它關心的是正文與必要 metadata，不關心附加互動
- 如果某段內容不靠 extras 仍然成立，它就應該在 Reading Mode 存活
- 如果某段內容只有在 `<qquiz>` / `<reviewkit>` / `<qprompt>` 這類 block 裡才存在，那它就不應被視為正文主體
- 這也是為什麼 Reading Mode 一旦站到 `.md` source 這層，應優先讀 core markdown，而不是完整理解所有自訂 block

## Standard Page First

我希望 `tools/create_content.py` 生成的頁面，首先是一個穩定、可讀、吃全站 theme 的標準內容頁，而不是萬用 page builder。

- style 可以擴，但 parser 不應為了 presentation 無限制膨脹
- 旅遊寫作、essay、一般 note 若需要不同排版，優先用不同 style 解，而不是加一堆 styling gadget
- 真正高度客製的頁面可以自定義；標準生成器不需要承擔所有視覺實驗

## 重大決策

下面這些條目偏向「背景 → 選項 → 取捨 → 決定 → 後果」；和同主題的設計理由放在一起，目的是避免 Why 與定案脫節。編號沿用拆分前的全域編號，方便追溯。

### 5. `articles/blogs` 收斂成 `writing/canvas`

我決定把原本語意模糊的 `articles/` / `blogs/` 收斂成更直接的兩類：

- `writing/`：文字內容入口，裝完整文章、反思、review、ideas 與長文
- `canvas/`：視覺內容入口，裝照片、畫作、視覺實驗，以及「一張圖 + 可選 caption + tags + date」這類 item

我不再把 `blog` 當成主分類，因為它更像 genre 或時間流 view，不值得變成底層 section。

- 好處：`writing` 比 `article/blog` 更少分類焦慮，`canvas` 也明確對應不同媒介與瀏覽方式
- 好處：這個命名更符合「底層要簡單，表層再長出複雜 view」的原則
- 成本：需要一次性更新路徑、index section、landing page、生成腳本與文件

Canvas 目前的最小單位先定成：

- `item = 一張圖 + 可選 caption + tags + date`

之後若內容長出系列關係，再往上加：

- `gallery set`：一組圖片的集合
- 同一張圖可以被多個 gallery set 重用

### 6. Reading Mode / Garden：讀正文，不讀 extras

我後來把 `.md` 的心智模型想得更清楚了：Ludwigia 的 `.md` 其實是 extended markdown，但這不代表每個 view 都需要理解整份 extended markdown。

- `Full page`：可以讀完整 extended markdown，包含 `<meta>` 與各種自訂 block
- `Reading Mode` / `Garden`：只需要必要 metadata + core markdown

我這裡說的 `core markdown`，是指去掉自訂 block 後仍然存在的純 markdown 正文（heading / paragraph / list / quote / code 等）。

我選擇這個方向，是因為：

- 好處：把「真正有價值的內容」壓回正文本身，而不是散落在 extras
- 好處：Reading Mode 的定義更清楚，就是正文視圖 / 去雜訊模式
- 好處：Garden 若未來直接讀 `.md`，也不必學會整套自訂 tag parser
- 成本：作者不能把關鍵內容只寫在 `<qquiz>` / `<reviewkit>` / `<qprompt>` 等 extras 裡，否則它不會出現在正文視圖

我仍然保留一個例外：

- `<meta>` 仍有價值，但由另一層 metadata parser 處理；markdown extractor 本身不必順便理解 `<meta>`

所以真正的規則不是「忽略所有自訂 tag」，而是：

- 讀必要 metadata
- 讀 core markdown
- 其餘 extras 一律視為可忽略附加層

### 12. Content Status：用 `drafting` / `published` 分開草稿與公開內容

我希望草稿可以很容易被保留、被繼續寫、被本機預覽，但不希望它們因為「檔案已存在」就自動出現在公開入口。

- 作者工作流需要保留 drafting 狀態
- 讀者入口則應只看到準備好公開的內容

所以我比較偏好的體驗是：
