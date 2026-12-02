# 搜尋與 Garden 設計（Search & Garden Design）

搜尋抽象、tag 呈現與 Garden 探索體驗的設計理由與重大決策；具體規格與不可退化約束由 [docs/README.md](../README.md) 導向相應文件。其他設計主題見 [design/README.md](README.md)。

## Garden 的設計理念

Garden 是內容層之上的探索介面：提供「可逛、可回憶、可漫遊」的視角，而不是替代內容本身的編排。

- Search（search page）偏精準查找
- Garden 偏探索與漫遊（從 tag/patch 的視角開始）
- `tag/index.html` 應是 tag detail 的穩定入口；它比掛在 `garden/` 下面更像一個獨立頁，也比較符合「tag detail 不等於 Garden patch」的心智模型

對我來說，Patch 比較像 Garden 內部的「探索視角」，不是整站所有 tag click 的預設落點。

- tag detail 需要一個穩定、可分享、`file://` / nested path 也不容易壞掉的入口
- 如果 Search 或 section landing 內的 tag 主要責任是 local filter，那就讓它繼續做 filter；但應補一個明確的 `Open tag page` / detail 入口，而不是把 detail route 藏成另一套隱性規則

我也希望 Search page 的結果列表與 Notes/Writing 的 section landing 保持相近的閱讀節奏：

- 搜尋結果不應長成過度裝飾的膠囊 chip 清單
- 更適合的形式是 medium-style 的列表卡：清楚 title、簡短 metadata、保留一小段可掃讀 preview
- 這樣 Search 是「精準查找」，但視覺密度仍與內容入口一致，不會像換了一個完全不同的產品
- 若某篇 writing 需要被優先看見，我偏好用 pinned / priority 這種輕量排序訊號，而不是另外手維護一份 featured list；前提仍是它先符合搜尋或 tag filter

對 Search page 的 sort，我也傾向把它理解成「同一批搜尋結果上的第二層控制」，而不是另一套平行搜尋系統：

- `Default` 可以是 UI 上的名字，但底層應明確代表 relevance / search engine ranking
- 使用者切到 `Published` / `Modified` / `Reading` 時，是在覆寫目前結果集合的排序，不是改變召回邏輯
- 這樣使用者心智才會穩定：先決定「找什麼」，再決定「怎麼排」
- 介面上也不需要一直把目前 sort 寫成長句；打開 menu 能辨識 selected option，trigger 在非 default 時做 highlight 就夠了

對正文裡的術語補充，我也偏好 inline explanation，而不是動不動就把閱讀節奏打斷成獨立 block。像 `<information context="...">term</information>` 或 `<information concept="concept.eda">EDA</information>` 這類語法，應該維持「看起來只是正文的一部分」，只有在使用者想知道更多時才用 hover/focus 顯示補充說明；而且當游標已經移到 tooltip 本體上時，說明不應突然消失，否則讀者反而更難讀完那句補充。

如果術語定義其實是跨文章重複使用的，我更偏好把 definition 收斂進 shared ontology，而不是每篇 HTML 都重複硬貼一次長文字。也就是說，source 仍由作者決定在哪裡標註術語，但內容頁輸出可以只保留 concept placeholder，再由共用 runtime 依語系補上 tooltip。這樣既保留作者對閱讀節奏的控制，也避免 definition 大量重複。

如果作者擔心漏標 `<information>`，比較理想的輔助方式也不是「自動把所有命中 ontology 的詞塞進文章」，而是提供候選詞掃描。像 `cli.py scan-information <source.md>` 這種工具，可以先告訴作者哪些詞已命中 ontology、哪些地方已經標過、哪些第一次出現還沒標，最後還是由作者自己決定要不要加，這樣比較不會破壞正文節奏。

跨文章導讀我也偏好語意化 cross-reference，而不是在正文裡手刻 HTML path。像 `<content-link canonical="k-means-clustering-around-centers">K-Means</content-link>` 這種寫法，作者只需要表達「我要連到哪篇內容」，真正的 `href` 則交給 build 階段依 `CanonicalId` 與語言去 resolve。這樣 source 不會被路徑命名綁死，也比較符合 source-driven content 的維護邏輯。

在視覺上，`content-link` 也不該像另外插進一顆按鈕或 chip。它應該盡量維持正文原本的文字節奏，只用較輕的 underline 提示這是一個可展開的 cross-reference；而 hover / focus 時再顯示 compact preview card，語氣與資訊密度接近 search 裡的小卡片，讓讀者能快速預覽 small cover image、title、tags、summary，再決定要不要跳走。這個 preview 應該明顯比真正 search result card 更小，不應把正文閱讀硬切成半個搜尋頁；而在 touch device 上，若沒有設計穩定的 tap-preview，寧可退回直接導頁，也不要做出半可用的假 hover。

對方法比較，我也偏好直接用表格，而不是把比較硬塞成巢狀清單。像 `K-Means vs. DBSCAN` 這類內容，本來就是在讓讀者快速掃欄對照；若 parser 已經支援標準 markdown table，閱讀節奏會比長串 nested list 自然很多。

對結尾的收束方式，我也更偏好把「作者自己的總結」留在正文段落裡，例如用 `## Summary` 收尾；若還需要額外整理一批 bullet points，再交給 `<takeaways>`。這樣段落總結與條列重點的語意不會混在一起，也比較符合「正文主線優先、extras 補充回收」的節奏。

對文章主題的收斂，我也越來越偏好「一篇文章專心回答一個主問題」。如果一篇稿同時在做：

- 一個技術家族的 overview
- 其中某個方法的完整機制拆解
- 該方法的 limitation / tuning / comparison

那通常代表它已經 overloaded 了。更自然的做法通常是：

- overview 頁只負責建立地圖：這個主題在解什麼問題、主要分支有哪些、差異軸是什麼
- 單一方法頁再各自承接：例如 `K-Means`、`DBSCAN`、`Hierarchical Clustering`、`HDBSCAN`

如果某篇明明定位成 overview，卻花大量篇幅停留在 `K-Means` 的直覺、step-by-step 流程或細部 limitation，我會把它視為 flow 開始偏移。那代表讀者原本想拿到的是一張方法地圖，最後卻被迫先讀完半篇 `K-Means` 教學。這不只會讓主線變鬆，也會讓 overview 很難 scale 到更多相關技術。

`TLDR`、`NarrativeArc`、`Scope` 這類欄位以及整篇文章的章節骨架，對我來說也不是要變成讀者 UI，而更像作者寫作前的 scaffolding。現在我更偏好把它們放在 source 的 `<draft>...</draft>`，而不是混在 `<meta>`；因為它們不是公開 metadata，而是作者自己的 drafting rails。在骨架結構上，我更推薦以「`重點：內容`」（例如 `何謂結果偏誤：結果偏誤是...`）或層級化縮排大綱呈現，讓大綱本身包含有價值的觀點摘要。把它們放在 `<draft>` 的價值在於讓我在還沒正式寫滿之前，就先檢查：

- 這篇真的在講少數幾件事嗎
- 各段落的論點與資訊傳遞重點是否清晰且聚焦
- limitation / comparison 是不是還 stick to the main flow
- 哪些段落其實更適合挪到 follow-up page

如果文章前段真的要有一個可見 block，我現在也更偏好它長成 `TL;DR / Focus`，而不是再開一個 `Guiding Questions` 區塊。因為對我現在的寫作節奏來說，guiding questions 比較像每一段本來就會自然出現的導讀方式；前面那個 block 更應該負責的是把全文主題先釘住，而不是重複一遍分散在段落裡的問題。

## Tags 的呈現策略（增長友善）

tags 會增長，所以我避免讓它常駐佔用版面：

- Search page 用 tag modal 做 multi-select filter
- Section landing（Notes/Writing/Canvas；UI 中文目前為「筆記 / 文章 / 視界」）用 icon 觸發 tag filter panel，維持閱讀入口的簡潔

## Cluster / Patch 隱喻

我偏向用「可控的隱喻」而不是一開始就上 force graph：

- tag = 一個小 garden（花叢/patch）
- note = 一朵花

card/patch 視圖更容易維持可讀性、互動與效能，也更容易逐步演進。

## Garden Markdown 呈現

Garden 既然承擔「漫遊式全文閱讀」的一部分，我不希望它維持一套偏脆弱的手寫 markdown parser。

- preview 可以是較輕量的 markdown subset
- 但全文閱讀視圖應盡量貼近標準 markdown 語意
- 特別是 list hierarchy、table 與 LaTeX，不應因為進到 Garden 就退化

## 重大決策

下面這些條目偏向「背景 → 選項 → 取捨 → 決定 → 後果」；和同主題的設計理由放在一起，目的是避免 Why 與定案脫節。編號沿用拆分前的全域編號，方便追溯。

### 1. Tag 允許空白，但維持精準比對

我選擇「寫起來/讀起來舒服」優先，因此 tag 允許空白（例如 `system design`）。

- 好處：更像在寫詞彙，不像在寫程式
- 成本：URL 會有 `%20`，而且必須維持寫法一致（因為 filter 是精準比對）

硬規則仍以 `AGENTS.md` 為準；這裡只留動機與取捨。

### 2. Search 是抽象，Garden 是 consumer

我不希望任何入口 UI 變成規格來源，所以依賴方向必須反過來：

- 演算法/語意（query/filter/href/related）要抽成可重用能力
- Garden/Search/Section landing 都只是 consumer

因此我們把搜尋核心抽成 SearchCore，避免跨頁規則漂移，也避免「所有東西都叫 garden」造成理解錯覺。
