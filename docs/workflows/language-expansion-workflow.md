# Ludwigia 多語言 (i18n) 新增與擴充指南

本指南詳細說明 Ludwigia 網站的多語言 (i18n) 架構設計，以及未來若要新增一門全新語系（例如日文 `ja`、德文 `de` 或法文 `fr`）時的完整操作步驟與注意事項。

---

## 1. 架構設計與 SSOT 單一真相來源

Ludwigia 採用 **資料驅動 (Data-Driven)** 與 **Key-Based** 的可擴充多語言架構：

1. **SSOT 翻譯字典檔**：
   - 全站 UI 標籤、導覽列、頁面標題與動態組件文案統一存放在根目錄 [i18n/](file:///Users/ludwigchao/Desktop/Ludwig/Projects/Ludwigia/i18n) 下的模組化 JSON 檔（如 `i18n/navbar.json`, `i18n/index.json`, `i18n/skills.json`, `i18n/credentials.json` 等）。
   - 手寫頁面的頁面標題只維護在該頁 bundle 的 `title`（例如 `i18n/index.json`、`i18n/landings.json` 的 `notesLanding`）：`core/i18n.js` 執行期依語系套用，`cli.py build-pages` 則把 `title.en` 寫進 HTML 的靜態 `<title>`，供搜尋引擎與連結預覽讀取；不要直接改 HTML 的 `<title>`。Labs 首頁與子頁共用 `i18n/labs.json`，以 `labs`、`labsToolkit` 等頁面 key 分組；Toolkit 的標題與內文由 `assets/js/grimoire-labs.js` 自行處理。
   - 每個手寫頁面都要在 runtime 之後載入 `core/i18n.js`，否則共用的導覽列與頁尾不會切換語言；文案與標題由頁面 bundle 提供時，`<body>` 要宣告對應的 `data-i18n-page`（`tag/index.html` 的文案與標題由 `assets/js/tag-page.js` 處理，所以不宣告）。`tests/test_page_shell.py` 守門。
   - 技能與憑證的內容資料條目則分別存放在 [data/Skills/skills.json](file:///Users/ludwigchao/Desktop/Ludwig/Projects/Ludwigia/data/Skills/skills.json) 與 [data/Credentials/credentials.json](file:///Users/ludwigchao/Desktop/Ludwig/Projects/Ludwigia/data/Credentials/credentials.json)。

2. **聲明式 HTML 佔位符 (`data-i18n-key`)**：
   - HTML 中的元素可加上 `data-i18n-key="nav.skills"` 或 `data-i18n-attr="placeholder"`。
   - 由 [core/i18n.js](file:///Users/ludwigchao/Desktop/Ludwig/Projects/Ludwigia/core/i18n.js) 負責載入字典並進行全自動 DOM 替換。

3. **統一前端 JS API (`window.LudwigI18n`)**：
   - 全站動態模組（如 `about-skills.js`, `about-credentials.js`, `copilot.js`）統一呼叫 `LudwigI18n.t('key.path', fallback)`。
   - 支援即時語系切換監聽 (`window.addEventListener('ludwig-language-changed')`)，無刷新動態重繪。

---

## 2. 新增一門新語言的 4 大步驟（以日文 `ja` 為例）

當你需要新增一門新的語言（例如日文 `ja`）時，請依序執行以下 4 個步驟：

### 步驟一：更新根目錄 `i18n/*.json`

在對應的 `i18n/` 模組檔中（如 `i18n/navbar.json`, `i18n/skills.json`, `i18n/credentials.json`）為新語系補上對應 key 的翻譯文案：

```json
{
  "skills": { 
    "en": "Skills", 
    "zh-Hant": "技能樹", 
    "zh-Hans": "技能树", 
    "ja": "スキル" 
  }
}
```

### 步驟二：更新資料檔多語欄位 (`skills.json` & `credentials.json`)

在 `data/Skills/skills.json` 與 `data/Credentials/credentials.json` 的每個 `title`、`issuer`、`summary` 或 `label` 物件中補上 `"ja": "..."` 翻譯：

```json
{
  "id": "nus-deans-list-ay2526-sem2",
  "title": {
    "en": "NUS Dean's List (AY2025/2026 Semester 2)",
    "zh-Hant": "國立新加坡大學院長嘉許名單 (AY2025/2026 第二學期)",
    "zh-Hans": "国立新加坡大学院长嘉许名单 (AY2025/2026 第二学期)",
    "ja": "シンガポール国立大学ディーンリスト (AY2025/2026 第2学期)"
  }
}
```

### 步驟三：在 `core/site/02-language.js` 與語系切換選單中加入新語系

1. 在 `core/site/02-language.js` 的 `normalizeLang` 與 `getLanguageLabel` 函式中補上新語系正規化邏輯：

```javascript
const normalizeLang = (value) => {
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "ja" || raw.startsWith("ja-")) return "ja";
  // ...
};

const getLanguageLabel = (lang) => {
  if (lang === "ja") return "日本語";
  // ...
};
```

2. 在頂部導覽列與設定 Modal 的語言切換選項中加上對應的 `<a href="#" data-lang="ja">日本語</a>` 選項。

### 步驟四：執行自動化測試驗證 (`cli.py test`)

執行 Python 測試套件，確保資料 Schema 正確且未破壞既有契約：

```bash
python3 cli.py test
```

---

## 3. 注意事項與 Fallback 機制 (Best Practices)

1. **強固的 Fallback 鏈**：
   - 當新語系 (`ja`) 的某個 Key 尚未翻譯時，系統會自動退回 `zh-Hant`（繁體中文），若仍無則退回 `en`（英文）或原作者預設文字，確保**永遠不會顯示為空白或遺失**。

2. **保留 Markdown 與結構標籤**：
   - 在翻譯自然語言時，請勿改寫 Key 名稱、`Status` 狀態碼（如 `published` / `drafting`）、內部 HTML/Markdown 結構標籤或 URL 網址。

3. **Ontology Concept Tag 對齊**：
   - 若新增標籤 (Tags)，請同時檢查 `data/Ontology/` 內的 Concept Label，確保各語系皆有齊備的名稱定義。

4. **World 角色台詞**：
   - `labs/world/data/characters.json` 的 `dialogues.user`、`dialogues.self` 與頂層 `npcDialogues` 各自維護 `zh-TW` / `en`；互聊的 `speaker` 是角色 ID，不翻譯。缺少當前語系時由 runtime 退回繁體中文。
