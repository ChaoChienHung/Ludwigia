# Toolkit 資源編輯指南

Toolkit 的種類、資料欄位與檔案呈現契約見 [system-spec.md](../specs/system-spec.md)；以下說明如何登錄與使用資源。

## 單檔與平鋪版本

1. 在 `data/Toolkit/toolkit.json` 新增條目，設定 `kind`、用途、三語標題及摘要、來源與其他必要欄位。
2. 單檔資源只需 `source`。同一內容的多語版本使用 `files` 逐檔設定 `path`、無資料夾層級的 `label` 和 `lang`；同一條目顯示分頁，預選目前網站語言。沒有層級的其他替代檔案也使用平鋪分頁。
3. 使用者展開項目後可選擇版本、複製或下載目前檔案；單檔 Prompt 直接顯示正文。

## 有資料夾結構的套組

1. 在 `files` 列出套組所有檔案。`path` 指向實際來源，`label` 寫成相對於套組根目錄的目標路徑，例如 `README.md`、`agents/guardrails.md`。至少一個顯示路徑須含 `/` 才會呈現資料夾樹。
2. 設定可選 `root_folder` 作為呈現及 ZIP 內的根資料夾名；未設定時使用 `source` 的父資料夾名。例如文件架構設定為 `docs`，解壓後得到 `docs/README.md` 和 `docs/agents/guardrails.md`。根名稱須是單一資料夾名，各顯示路徑須安全且不重複。
3. 使用者可在樹中選檔，下載目前檔案，或按「下載資料夾」取得包含根目錄與全部檔案的 ZIP。下載失敗時檢查資源是否可由網站讀取；ZIP 不會包含未列出的檔案。
4. Skill 的 `files` 要列出目錄內所有檔案，並確認部署規則允許它們；文件架構套組只列出要提供的範本。新增後執行 `python3 -m unittest tests.test_toolkit_data tests.test_toolkit_archive`，再依變更範圍跑完整驗證。

`files` 的實際 `path` 和呈現用 `label` 可以不同；語言版本不要與資料夾套組混在同一條目。編輯完成後，檢查桌機與手機的展開、選檔和下載行為。
