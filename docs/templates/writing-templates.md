# 寫作模板與參考文章

選文章骨架、逆向拆解好文章時查閱。起稿前必讀的原則與 `<draft>` 寫法見 [writing-guide.md](../guide/writing-guide.md)；`<draft>` 的格式契約以 [content-authoring-rules.md](../rules/content-authoring-rules.md) 為準。

## Reverse Engineering 流程

當遇到一篇想學的文章時，優先記以下欄位：

1. 開頭怎麼 hook 讀者？
2. 它先給結論，還是先鋪背景？
3. 主體是按什麼邏輯展開：時間、問題、步驟、比較維度、還是抽象層級？
4. 哪些段落是「必要骨架」，哪些只是作者自己的材料？
5. 結尾做的是總結、升維、CTA，還是留一個更大的問題？

記完後，再把它歸到下列模板之一；若放不進去，就新增一種模板。

## 寫作模板

### 1. 觀點論述型

- 適合：有一個明確主張，想說服讀者接受一個看法或 framing。
  - 範例：個人職涯反思、技術選型哲學、對產業趨勢的獨到見解。
- 讀者狀態：對議題有基本概念，但不知道作者為什麼這樣判斷。
- 典型順序：
  1. 用一個反直覺觀察或 tension 開頭
  2. 先亮主張
  3. 拆 3-5 個 supporting arguments
  4. 插入反例 / 限制條件
  5. 收束成一個更 general 的原則
- 常見失敗：太早講抽象大道理，沒有足夠例子把讀者帶進來。

### 2. 教學拆解型

- 適合：教讀者完成一個流程、理解一個方法、重做一個結果。
  - 範例：手把手搭建 CI/CD 流水線、環境配置指南、新工具 Step-by-Step 實作。
- 讀者狀態：有任務壓力，想快速知道怎麼做。
- 典型順序：
  1. 先講要解的問題與讀完可得到什麼
  2. 前置條件 / prerequisites
  3. 先給最小可行版本
  4. 按步驟遞增複雜度
  5. 補 pitfalls / debugging / edge cases
  6. 結尾給 recap 與延伸方向
- 常見失敗：一上來就貼完整大成品，沒有階段性停靠點。

### 3. 知識型文章 / 方法筆記型

- 適合：整理一個技術主題、演算法、方法論或一組相關概念，讓讀者從「知道名字」走到「理解用途、原理、限制與比較」。
  - 範例：機器學習演算法 (K-Means, DBSCAN)、分散式一致性協議 (Paxos, Raft)、資料探勘核心任務。
- 讀者狀態：對主題可能有初步印象，但需要一篇結構清楚、能快速建立整體心智模型的文章。
- 偏好節奏：先直覺、再抽象、再正式定義。也就是先用生活例子或具體場景把讀者帶進來，再抽象成「這裡真正要定義的是什麼」，最後才落到正式術語、數學目標或演算法假設。
- 典型順序：
  1. Introduction: Why?（背景 / 為什麼值得關心）
  2. Introduction: What?（它是什麼）
  3. Landscape / Branches（如果主題是一個方法家族：有哪些主要路線 / 變體 / 實作分支）
  4. Approach: How?（若本篇主角是單一方法，才在這裡深挖怎麼運作）
  5. Limitation / Trade-offs（單一方法頁優先保留；overview 頁只收斂到家族層級的邊界）
  6. Comparison（例如 `K-Means vs. DBSCAN`；若主題沒有明確對照組，可視情況省略）
  7. Conclusion: Key Takeaways
- 使用建議：
  - 若文章重點是「幫讀者建立一個方法的完整輪廓」，這套結構很穩。
  - 起稿前最好先把 `TLDR / NarrativeArc / Scope` 補出來，確有後續篇目才加 `FollowUps`，再決定這篇是 overview、single-method deep dive，還是 comparison。
  - 若這篇其實在講「方法家族 overview」，正文應優先回答：這類方法在解什麼問題、主要分支有哪些、差異軸是什麼；不要同時把每個方法的 limitation 都展開講完。
  - overview 頁若需要提到代表方法，應該「一筆帶過到足以建立地圖」；不要讓 `K-Means` 或任何單一方法的直覺段落長到吃掉整篇主 flow。
  - 若某個方法的 limitation、tuning、failure mode 已經需要 2-3 個小節，通常代表它值得獨立成一篇。
  - 若文章包含兩個以上方法，`Comparison` 不只是附錄，甚至可以是整篇的核心價值。
  - 若文章只有單一方法、沒有直接對照組，可把 `Comparison` 改寫成 `When to Use / When Not to Use`。
  - 結尾若想雙軌收束：正文可用 `## Summary` 寫一小段段落式總結；條列式重點則另外放進 `<takeaways>`
  - 參考建議規範：主標題採 `## 參考資料（References）`，並視需要分為 `### 學術論文（Academic Literature）` 與 `### 技術文章（Technical Articles）`。學術論文採 APA / IEEE 格式並連至 Abstract 頁面（非 raw PDF），確保專業度與可查證性。
  - 若想在文章前段放導讀 block，優先寫成「TL;DR / Focus / Article Compass」，用來固定主題、scope 與 main flow；不要預設再開一個專門的 `Guiding Questions` block。
  - 若需要插入輔助理解的小元件：`block` 偏摘要卡，適合 quick insight / quick notes；`callout` 偏導讀式補充，適合放直覺、比喻與重要理解方式。
  - 若想先用一個快速 heuristic 判斷：疑問句導向的補充通常更適合 `callout`；重點整理、摘要、結論式的補充通常更適合 `block`。
  - 但要記得：`block` / `callout` 都是正文 flow 之外的 branch，不應喧賓奪主。文章主線本身必須能獨立成立，重要內容應盡量留在主 flow 裡，而不是把關鍵論證都塞進補充元件。
  - 上面這個 heuristic 只是快捷規則，不是硬性分類；真正的最高判準仍然是它是否與主文章 flow 相容。
  - 判斷某一段要留在正文還是抽成 `block` / `callout` 時，優先看它是否與主文章 flow 相容：能推進主線的內容留在正文；有價值但會打斷節奏的內容，再考慮抽成補充元件。
- 常見失敗：
  - `How?` 寫得太細變成 implementation dump，反而失去知識型文章的可讀性。
  - `Limitation` 與 `Comparison` 太晚出現，讓文章看起來像單方面介紹而不是 decision aid。
  - 同一篇既想做 overview，又想完整教完 `K-Means / DBSCAN / Hierarchical Clustering`，結果變成 overloaded survey。
  - 原本想寫 `clustering overview`，最後卻花大量篇幅在 `K-Means` 的直覺與流程，導致文章表面上在講家族，實際上已經偏向單一方法教學。
  - 把單一方法的 limitation 留在 overview 頁，導致節奏從「建立地圖」突然跳成「深入 debug 某個方法」。

### 4. 比較分析型

- 適合：兩種以上選項的 trade-off、策略比較、框架選型。
  - 範例：REST vs. GraphQL vs. gRPC 選型指南、幾何量化 (RQ-Kmeans) vs. 神經量化 (RQ-VAE) 技術比較。
- 讀者狀態：已知道自己要做決策，但不確定判準。
- 典型順序：
  1. 定義比較對象與 decision context
  2. 先給總結表態或判準
  3. 按維度比較，而不是先講完 A 再講完 B
  4. 補適用情境與反例
  5. 最後給 recommendation
- 常見失敗：寫成 feature list，而不是 decision guide。

### 5. 研究 / 讀書摘要型

- 適合：把一堆資料、論文或書籍內容壓成可遷移的 takeaways。
  - 範例：頂會論文研讀導讀、技術書籍精華導讀、產業研究報告整理。
- 讀者狀態：沒空讀原文，但想快速吸收真正值得留下的觀念。
- 典型順序：
  1. 先講這份摘要的篩選口徑
  2. 用 3-6 個主題聚類
  3. 每個主題下固定分成「核心概念 / 泛化應用 / 限制」
  4. 最後總結跨主題共同原則
- 常見失敗：變成逐條抄錄，而沒有抽象出 transferable insight。

### 6. 反思札記型

- 適合：記錄思考轉變、學到什麼、為何改變做法。
  - 範例：專案失敗後的 Post-mortem 檢討、從開發者轉為管理者的心路歷程。
- 讀者狀態：對你的脈絡有興趣，希望看見推理過程，而不只是結論。
- 典型順序：
  1. 先交代觸發事件或原始困惑
  2. 寫原本怎麼想
  3. 寫哪個觀察或經驗讓你改觀
  4. 寫現在的新 framing
  5. 補尚未解決的 open questions
- 常見失敗：只有情緒、沒有可被別人沿用的結論。

### 7. Case Study / How We Built It

- 適合：講一個系統、專案、產品功能是如何被設計與落地。
  - 範例：高併發秒殺系統設計、大規模向量資料庫架構重構。
- 讀者狀態：想知道你怎麼思考與取捨，不只想看成果圖。
- 典型順序：
  1. 問題背景與約束
  2. 為什麼現有做法不夠
  3. 設計原則 / 成功標準
  4. 方案拆解
  5. Trade-offs / 邊界條件
  6. 結果、教訓、後續
- 常見失敗：只講 solution，不講 constraint，所以讀者學不到 decision logic。

### 8. 架構演進與範式重塑型

- 適合：當某個領域正經歷從傳統經典架構向新一代範式轉型，說明為何舊系統觸及工程物理天花板，以及新範式的破局邏輯與核心瓶頸。
  - 範例：從漏斗級聯推薦走向端到端自迴歸生成推薦、從單體架構走向微服務 / Serverless 架構演進。
- 讀者狀態：熟悉經典做法，但想知道舊架構為何撞牆，以及新範式的升維邏輯與優勢。
- 典型順序：
  1. Hook 與經典情境（從極限工程約束切入，交代舊架構歷史紅利）
  2. 舊架構深層痛點（剖析目標錯位、IO 吞噬算力、硬體/GPU 天性不相容等死穴）
  3. 新範式破局之道（說明觀念轉變、統一目標、對齊硬體 Scaling Law）
  4. 核心關鍵瓶頸（點出新範式最大的工程死穴，如海量物品 Token 化）
  5. 技術路線導覽（比較解決瓶頸的兩大/多大技術路線）
  6. 結語與 ReviewKit（總結趨勢，搭配 Key Takeaways 與 References）
- 常見失敗：只講新技術優點，沒把舊架構撞牆的物理/硬體根因講透。

### 9. 演算法與 Tokenizer 階層剖析型

- 適合：深入拆解一個複雜的量化、Tokenizer 或機器學習核心子演算法，說明如何將高維連續空間轉為離散階層 Token，並處理實務落地細節。
  - 範例：RQ-Kmeans 幾何殘差量化、RQ-VAE / VQ-VAE 端到端神經量化、BPE / SentencePiece Tokenizer 機制。
- 讀者狀態：已明白戰略方向，但需要理解演算法的底層幾何/數學原理、梯度傳播與防禦機制。
- 典型順序：
  1. 戰略承接與破題（明確回答演算法需具備的任務：離散化映射 + 階層結構）
  2. 基石鋪陳與直覺陷阱（從生硬網格分桶的維度詛咒切入，引出單層量化 VQ）
  3. 突破單層極限的階層魔法（用地圖縮放/逐層殘差比喻，解釋殘差量化 RQ 的樹狀階層）
  4. 核心幾何/數學與訓練傳播（幾何殘差接力賽或 STE 梯度估算與 Loss 設計）
  5. 深水區：極端挑戰與防禦機制（剖析死碼危機/碼本崩塌 Codebook Collapse 與防禦機制）
  6. 業界落地工作流與架構選型（離線訓練 -> 索引建構 -> 線上推論與務實選型）
  7. 總結與 ReviewKit（收束結論，提供 Key Takeaways 與 References）
- 常見失敗：陷入純數學推導或代碼 dump，忽略了直覺比喻與工業落地的 trade-offs。

### 10. 因果推導型（由約束逼出解法 / Logic Chain）

- 適合：解釋某個設計、損失函數、演算法或系統選擇「為什麼必然長這樣」。
  - 範例：為什麼召回不該直接用 Pointwise BCE、為什麼生成式推薦需要離散 Semantic ID。
- 讀者狀態：知道業界常用某個做法，但不確定背後的不可退讓前提與推導脈絡。
- 典型順序：
  1. 攤開底層事實或資料約束
  2. 指出直覺／傳統假設為何失效
  3. 暴露既有方法與約束的語意或機制衝突
  4. 收斂到真正確信的不變量（Invariant）
  5. 自然導出新目標或解法
  6. 補邊界條件與新引入的代價
- 常見失敗：跳過「假設為何失效」或「不變量是什麼」，直接宣布結論或寫成純工具介紹。
- 呈現方式：正文用完整句子，需要時畫成 SVG，不寫 `->` 箭頭串（見 `docs/guide/writing-guide.md`）。

## 種子參考文章

下面不是「官方標準答案」，而是一批值得逆向拆結構的 seed examples。重點不是模仿文風，而是學它們怎麼安排讀者的理解節奏。

### 觀點論述 / Essay

- Paul Graham essays：很適合學「反直覺 opening → 主張 → 例子 → 升維結論」的節奏。
- 可先看：
  - `How to Get Startup Ideas`
  - `Do Things That Don't Scale`
  - `Maker's Schedule, Manager's Schedule`

### Engineering / Case Study

- Stripe Engineering：很適合學「背景 → 約束 → 系統設計 → trade-off → result」這種產品/工程寫法。
- Cloudflare / GitHub / Figma / Notion 等工程 blog 也常有高質量的 how-we-built-it 結構，可持續補充到這裡。

### Tutorial / 教學拆解

- 優秀 tutorial 的關鍵不是「內容多」，而是有清楚的最小版本、遞增步驟與 pitfalls 區塊。
- 之後若看到一篇真的把複雜主題講得很順的 tutorial，可以直接在這裡補上 URL 與你拆出的節奏。

## 後續擴充方式

- 若某一種模板開始頻繁重複使用，可以再為它新增：
  - 建議標題公式
  - 建議 opening 類型
  - 建議 section heading 節奏
  - 建議結尾方式
- 若未來決定把其中 1-2 種模板產品化成 `tools/create_content.py` scaffold，再回頭從這份文件抽出「最穩定」的骨架，不要反過來讓實作綁死寫作本身。
