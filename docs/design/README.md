# 設計文件導覽

依設計對象與問題查找理念、取捨和決策；具體規格與執行規則仍由 [docs/README.md](../README.md) 導向相應文件。

- [文件體系設計](documentation/documentation-design.md)：共同術語、文件分工、分類與上下文預算。
- Agent 工程設計：
  - [環境與驗證](agent-engineering/agent-environment-verification-design.md)：環境工程與驗證的參考觀點。
  - [編排與可複用元件](agent-engineering/agent-orchestration-design.md)：多 Agent 系統設計的參考觀點。
  - 兩篇保留原有來源與論述；參考案例不是 Ludwigia 的執行契約。實際護欄與流程見 [docs/agents/](../agents/guardrails.md)。

- 網站設計，依功能導覽拆分；重大決策沿用拆分前的全域編號：
  - [網站整體設計](site-design.md)：跨專案一致性、可執行驗證、assets 與 `core/` 邊界（決策 3、4、19、20）。
  - [導覽與介面設計](navigation-and-ui-design.md)：入口分層、手機導覽與互動、Settings、Typography、Theme／Palette、Image Viewer（決策 11）。
  - [多語言設計](i18n-design.md)：i18n UX、多語文章提示、tag 語言、語言切換（決策 7、9、10）。
  - [內容設計](content-design.md)：Draft、ReviewKit、日期、心智鷹架、Notes Extras、Reading Mode、Standard Page（決策 5、6、12）。
  - [搜尋與 Garden 設計](search-and-garden-design.md)：Garden 理念、tag 呈現、Cluster／Patch、Garden Markdown（決策 1、2）。
  - [首頁資料區塊設計](homepage-data-design.md)：Timeline、Skills、Credentials（決策 8、13）。
  - [Portals 與 World 設計](portals-design.md)：對話與色盤邊界、效能、外部傳送門與 Pensieve 搬出（決策 14、15、17、18）。
  - [Labs 與 Toolkit 設計](labs-and-toolkit-design.md)：Question Bank facet、入口分工與 Toolkit 命名（決策 16）。

- [重構路線圖](refactor-roadmap-design.md)：技術債盤點與分階段重構計畫（目前各階段均已完成）；新階段的步驟寫成 `TODO.md` 的巢狀任務，這裡只留方向與取捨。

- [設計原則](design-principles.md)：反覆出現、值得保留的工程結論，是設計日誌的濃縮版。
- [設計日誌](design-journal.md)：作者第一視角的設計動機、取捨與演進紀錄，包括寫作偏好的形成脈絡。
- 寫作要求本身是指南，見 [寫作指南](../guide/writing-guide.md) 與 [寫作模板](../templates/writing-templates.md)。

分類會依實際問題逐步擴充；不為了補齊目錄而建立空文件。
