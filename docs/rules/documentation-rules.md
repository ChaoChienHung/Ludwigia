# 文件撰寫與維護規則

適用於新增或修改專案文件；內容頁 source 的語法與寫作契約另見 [content-authoring-contracts.md](content-authoring-contracts.md) 和 [writing-guide.md](../guide/writing-guide.md)。新增或移動文件前，先依 [docs/README.md](../README.md) 的「文件分類與放置規則」定位。

- 先閱讀受影響文件的上下文，避免矛盾或重複；以文件的主要維護位置為準，其他入口使用簡短說明與連結。
- 文件中的分類、步驟、條件與並列資訊盡可能使用有層次的條列，讓內容容易掃讀與逐項驗證；設計理由、背景或需要連續推理的內容可保留段落敘述。
- Markdown 從巢狀項目切回父層項目時，兩者之間保留空行，避免不同 renderer 誤判層級。
- `docs/` 內文件使用 kebab-case；spec 以 `-spec.md` 結尾。維持現有文件分類，職責與入口見 [docs/README.md](../README.md)。
- 調整檔名或移動文件時，檢查並更新受影響的引用；依 [文件同步流程](../workflows/documentation-sync-workflow.md) 檢查其他需要同步的文件。
