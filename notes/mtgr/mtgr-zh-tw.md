<meta>
Title: MTGR：在序列骨幹中保留工業排序的交叉特徵
Summary: 理解美團 MTGR 為何將 HSTU 類序列建模與 DLRM 特徵結合，以及 user-level 聚合、動態 mask 和判別式目標的角色。
Slug: mtgr-zh-tw
Output: notes/mtgr/mtgr-zh-tw.html
CanonicalId: mtgr
Style: default
EstimatedReadingTime: true
Lang: zh-tw
Tags: recommender systems, MTGR, Meituan, ranking, HSTU
Status: drafting
LastModified: 2026-11-27
</meta>

<draft>
- TLDR：MTGR 借用 HSTU 類序列骨幹的擴展能力，同時透過用戶粒度聚合、域內打包 token、異質 GLN 與目標側判別式監督，保留 DLRM 交叉特徵並控制工業精排的遷移與算力成本。
- NarrativeArc：序列與交叉特徵的兩難 → U/S/R/Target 組織 → 動態 mask 與 GLN → user-level 計算效率 → 與 HSTU 的工業落地折衷對照 → MTFM 邊界。
- Scope：原始 MTGR（arXiv:2505.18654）及其相對 Meta HSTU 的工業精排工程取捨；不把 MTFM 多場景特性倒灌。
- FollowUps：作者全盤 proofread；確認生成式命名與判別式 loss 的敘述。
</draft>

# MTGR：在序列骨幹中保留工業排序的交叉特徵

長行為序列能幫模型理解使用者，但工業排序還仰賴大量已驗證有用的特徵，例如「使用者過去對這類候選的點擊率」。若為了改用生成式序列模型而把這些候選相關交叉特徵全部丟掉，擴大模型也未必補得回來。MTGR（Meituan Generative Recommendation）就是美團針對這個落差提出的排序框架。[原論文](https://arxiv.org/abs/2505.18654)

## 1. 資料先分成共用與候選專屬

使用者基本資料與較早的歷史、近期即時行為，大多能讓同一請求的多個候選共用；候選商品特徵與 user–item 交叉特徵則會隨候選而變。MTGR 把這些來源整理為 token 序列，讓 HSTU 類骨幹共同建模，同時保留傳統 <content-link canonical="dlrm">DLRM</content-link> 的豐富候選特徵。[原論文 §3–4](https://arxiv.org/html/2505.18654)

```text
使用者與歷史 ─┐
即時行為 ────┼→ HSTU 類骨幹 → 候選分數
候選＋交叉特徵 ┘
```

這裡名稱中的「Generative」描述它承襲的**序列建模範式與可擴展訓練方式**；本篇論文的候選排序仍使用**判別式 loss 來預測標籤**，不能直接理解成線上逐 token 生成商品 SID。[原論文引言](https://arxiv.org/html/2505.18654)

## 2. Mask 為何需要按時間變化？

一個 user-level 樣本可收納同一使用者在一段時間內的多次曝光，而即時行為可能發生在兩次曝光之間。若較早的候選看見較晚才發生的點擊，就是資料洩漏。MTGR 讓舊的靜態歷史可共用、即時行為依時間因果可見、不同候選彼此隔離。這也是為什麼不能只說「把所有 token 接起來送入 HSTU」。[原論文 §4.2](https://arxiv.org/html/2505.18654)

不同來源的表示分布也不同，作者加入 **Group-Layer Normalization**，分組處理異質 token 的正規化。其目的不是把所有特徵壓成同一種語意，而是讓共用骨幹較穩定地同時處理它們。

## 3. 為何能提高計算量卻控制資源？

關鍵是以使用者為粒度聚合樣本，讓多個候選和曝光共用歷史計算；再配合 embedding 查詢、負載平衡與算子方面的優化。論文報告大型版本單樣本前向 FLOPs 約為基線的 65 倍，但訓練成本相近、線上推理資源較低；這些是其特定系統與基線下的結果，不能把 FLOPs 當成實際延遲的同義詞。[原論文實驗](https://arxiv.org/html/2505.18654)

## 4. 與 Meta HSTU 的工業落地折衷（Trade-offs）

若把 <content-link canonical="hstu">Meta HSTU</content-link> 與美團 MTGR 放在同一條精排演進軸上比較，兩者面對的其實是同一個問題——**如何在推薦系統中吃下序列模型的 Scaling 紅利**——但工程取捨明顯不同：

- **Meta HSTU 偏基礎模型（Foundation Model）路線**：將排序重寫為純序列轉導，以交錯排列的 item token 與 action token 建模超長行為鏈，追求更純粹的自回歸擴展性；代價是序列長度與算力開銷急劇放大，且既有工業排序長期累積的候選側交叉特徵難以直接沿用，整體架構轉型成本高。[HSTU 原論文 §2–3](https://arxiv.org/html/2402.17152)
- **美團 MTGR 偏工業精排平滑升級路線**：針對線上延遲、算力預算與既有 DLRM 資產，做出四項務實折衷：
    1. **用戶粒度樣本壓縮（User-level Aggregation）**：把同一使用者的多筆曝光／候選聚成單一序列，共用昂貴的使用者與歷史編碼，使推理成本對候選數呈次線性成長。[原論文 §4.1](https://arxiv.org/html/2505.18654)
    2. **不拆分獨立 Action Token，改為打包式異質 Token**：相較 HSTU 以 `(item, action)` 交錯展開序列，MTGR 將每筆歷史／即時互動壓成單一 token，並把候選特徵與 user–item 交叉特徵一起打包進 target token，避免序列長度無謂翻倍。[原論文 §4.1](https://arxiv.org/html/2505.18654)
    3. **只在 Target 側施加判別式監督**：歷史 token 只作為上下文參與表示學習，不在歷史位置額外計算自回歸 next-token 預測損失，而是直接對候選 target token 計算判別式排序 loss（常被口語概括為「不對歷史做生成監督」；注意論文並未在反向傳播中凍結歷史編碼器梯度，梯度仍會經由骨幹回傳更新歷史表示）。這讓模型能無縫對接既有精排的 CTR／CVR 多任務標籤。
    4. **引入異質 GLN 與動態遮罩**：以 Group-Layer Normalization 分組對齊不同語意空間的 token 分布，搭配動態遮罩切分靜態共用、即時因果與候選隔離，讓傳統 DLRM 交叉特徵能穩定融入 HSTU 類骨幹。[原論文 §4.2](https://arxiv.org/html/2505.18654)

| 比較維度 | Meta HSTU（純序列轉導路線） | 美團 MTGR（工業混合精排路線） |
| --- | --- | --- |
| 建模哲學 | 基礎模型導向，追求極長序列與純自回歸 Scaling | 務實升級導向，在序列骨幹上相容既有 DLRM 特徵資產 |
| Token 組織 | Item 與 Action Token 交錯排列，序列較長 | `U / S / R / Target` 域內打包，不另拆 Action Token |
| 監督目標 | 序列轉導與自回歸行為預測 | 僅對候選 Target Token 施加判別式排序 Loss |
| 異質特徵處理 | 弱化手工交叉特徵，依賴超長序列端到端學習 | 保留候選側交叉特徵，以 GLN 對齊異質語意空間 |
| 落地代價 | 算力開銷與既有排序體系改造門檻較高 | 性價比高，易於在既有工業精排體系上平滑遷移 |

<content-link canonical="mtfm">MTFM</content-link> 進一步把問題擴展到多個外賣業務場景，並擴大 target token 的表示；它不是 MTGR 的別名。

## 參考資料（References）

1. Han, R., et al. (2025). MTGR: Industrial-Scale Generative Recommendation Framework in Meituan. *Proceedings of the 34th ACM International Conference on Information and Knowledge Management (CIKM 2025)*. [DOI](https://doi.org/10.1145/3746252.3761565)；[arXiv:2505.18654](https://arxiv.org/abs/2505.18654)。
2. Zhai, J., et al. (2024). Actions Speak Louder than Words: Trillion-Parameter Sequential Transducers for Generative Recommendations. *Proceedings of the 41st International Conference on Machine Learning (ICML 2024)*. [arXiv:2402.17152](https://arxiv.org/abs/2402.17152)。

<reviewkit>
<takeaways>
- MTGR 將長行為序列與工業排序的候選、交叉特徵放進同一骨幹。
- 即時行為需依曝光時間遮罩，候選之間也要隔離，避免資訊洩漏。
- 論文的排序目標是判別式預測，不等於生成式召回逐步輸出 SID。
- 相較 HSTU 的純自回歸基礎模型路線，MTGR 以用戶粒度壓縮、打包 token（不拆 Action Token）、目標側判別式監督與異質 GLN，換取工業精排的高性價比與平滑升級。
</takeaways>
<qprompt/>
</reviewkit>
