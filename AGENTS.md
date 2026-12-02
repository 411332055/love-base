# AGENTS.md

這個專案的 AI 規則寫在 **`GEMINI.md`**（必讀，Antigravity 會自動讀），細節和來龍去脈在 **`HANDOFF.md`**，功能說明在 `README.md`。

最重要的三件事：
1. 用繁體中文跟使用者說話；不能讓舊資料讀不到或不見；暗號絕對不能寫進 repo。
2. 只改 `src/*.js`、`style.css`，改完跑 `node tools/build.mjs`、`node tools/check.js`、`node tools/test/browser-test.mjs`，版本號加 1（`sw.js`、`index.html`、`manifest.webmanifest`）。
3. 開始前和推送前都要 `git pull`。
4. **好維護跟能動一樣重要**：放對檔案、不要複製貼上、拿掉功能要拿乾淨、測試用共用的 `phone()`。細節看 `GEMINI.md`「好維護」。
