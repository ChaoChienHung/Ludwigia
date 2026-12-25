# Blueprints

這裡放可以重複使用的功能藍圖。每份 Blueprint 說明「要做出什麼」，內容不綁程式語言，再視需要附上一種或多種語言的實作。

## Related

- [../README.md](../README.md)：專案術語、Repository Map 與文件分工。
- [../skills/README.md](../skills/README.md)：教 Agent 怎麼完成一件事的流程。
- [DESCRIPTION.md 範本](../data/Toolkit/resources/description-template.md)：新增 Blueprint 時從這份開始。

## 該放哪裡

- 說明要做出什麼功能，而且多個專案都用得到 → `blueprints/`。
- 說明怎麼完成一件事 → `skills/`。
- 只在 Ludwigia 有意義的規格 → `docs/specs/`。

## 結構

```text
blueprints/<name>/
├── DESCRIPTION.md        唯一規格：功能、介面、安全邊界、案例與注意事項
└── implementations/      選用；一種語言一個資料夾
    └── <language>/
```

- `DESCRIPTION.md` 是準則。實作和它不一致時，先確認哪邊才對，再一起修正。
- 功能分成 Mandatory（每個實作都要有）和 Optional（預設關閉，專案需要才打開）。
- 案例直接寫在 `DESCRIPTION.md`，任何語言的實作都用同一組案例驗收。
- Frontmatter、Watchouts 與 Field Notes 沿用 Orbit Playbook 的寫法，兩邊的內容可以互相參考。

## 目錄

- [markdown-viewer](markdown-viewer/DESCRIPTION.md)：顯示 Markdown、LaTeX、表格、程式碼、圖片、SVG 與 HTML；可選用畫重點和編輯。目前只有規格，還沒有實作。
