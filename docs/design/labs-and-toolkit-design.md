# Labs 與 Toolkit 設計（Labs & Toolkit Design）

Labs 實驗、Question Bank 與 Toolkit 的設計理由與重大決策；具體規格與不可退化約束由 [docs/README.md](../README.md) 導向相應文件。其他設計主題見 [design/README.md](README.md)。

## Question Bank 的方向 facet

我傾向讓題庫同時容納不同方向的題目，而不是把題型意圖拆成多份 bank：

- 同一篇 note 的題庫可以同時有 `concept_understanding` 與 `algorithm_recognition`
- 題目方向應作為 per-question metadata，而不是靠檔名、資料夾或另一份 UI 設定推導
- Labs 題庫頁可以用 `question_focus` 做 filter，但不應要求作者為了方向分類再維護第二份結構

## 重大決策

下面這些條目偏向「背景 → 選項 → 取捨 → 決定 → 後果」；和同主題的設計理由放在一起，目的是避免 Why 與定案脫節。編號沿用拆分前的全域編號，方便追溯。

### 16. 入口分工、Portals 導覽與 Toolkit 命名

Labs 只收實驗原型與可重用資源；Portals 自己負責 Garden 與 World 的導覽，因此 World 不再重複出現在 Labs 或 More。Portals 的頂欄保留自己的奇幻氣質，使用 Cinzel 品牌字、單一 palette accent 與安靜的邊線；放大導覽文字與第一次進入時的提示窗，讓資訊更容易讀到。

資源頁平常稱為 Toolkit（工具庫），直接說明用途；Ludwig 密語啟用時才顯示 Grimoire（魔導書）的語氣。Grimoire 只是畫面上的文案；檔名、CSS class 與 `data-` 屬性一律用 `toolkit`，舊網址 `labs/grimoire/` 只留轉址。兩種呈現共用同一份資料，種類（Template / Blueprint / Prompt / Skill）與用途（寫作、工作流、網站開發、學習）可交叉篩選。`AGENTS.md` 範本採通用的專案邊界、單一來源、實際驗證命令、權限與交付檢查欄位；`HANDOFF.md` 範本則只記最近停點與待續作，不複製長期 backlog。兩者供使用者填入自己的專案資訊。展開卡片的 `Reference` 資訊欄顯示來源：本站原創寫 `Ludwig`，外部借鑑則連到原始網址；來源不用複製到範本正文。外部 Skill 的精選摘要以 Reference 收錄，避免讓讀者誤以為本站已安裝或驗證該 Skill。展開後的側欄改以呈現格式（純文字 vs Artifact）作為主要識別，讓讀者了解是可直接複製的文字，還是要放進專案的檔案／資料夾，同時保持收合卡片標題列乾淨不擁擠。

## 資源檔案呈現

Toolkit 收斂為兩種呈現格式：**純文字（Text）** 與 **Artifact**，與 `kind` 正交但可由 `kind` 推導。Prompt 屬純文字格式，展開直接閱讀複製（多語版只在頂部切換語言）；所有 Skill、Template、Blueprint 與多檔套組屬 Artifact，統一在左側呈現檔案／資料夾樹，其中 Skill（含單一 `SKILL.md` 者）與多檔套組額外保留根目錄與整包 ZIP 下載，單檔獨立範本則直接於樹根列檔、不硬包無意義的外層資料夾。具體推導與下載行為見 [system-spec.md](../specs/system-spec.md) 的 Toolkit 契約。
