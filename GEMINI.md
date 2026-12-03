# 給 AI 助手的修改須知（Antigravity 每次都會讀這份）

這是寒冰和夏夏兩個人在用的網站「我們的戀愛遊戲基地」，裡面有真實的日記和照片。
修改時，**最重要的是不能讓舊資料讀不到、不見或被覆蓋**。

- 功能和使用方式：`README.md`
- 來龍去脈、每一種資料的欄位、每個功能的程式位置、介面設計規則、每一版改了什麼：`HANDOFF.md`（動手前先讀最上面的「零、目前狀態」，再查需要的段落）
- 目前版本：看 `sw.js` 第 2 行（2026-12-03 是 v373）

## 怎麼跟使用者合作（寒冰一路調出來的習慣）

- **一律用繁體中文**，包括做事過程中的說明；白話，不要工程術語。使用者不是工程師。
- 給建議時用**編號清單**（1. 2. 3.），每項一兩句說清楚好處；他會回「1 3」「全部」「都要」挑。做完的項目就不要再列。
- 做完要**詳細回報**：改了什麼、為什麼、怎麼測的、手機上要等哪一版才看得到、需不需要他自己做什麼。看得到的改動附截圖（深色、淺色都看）。
- 他很在意**美術和流暢度**：iOS 風格、置中、不擁擠、自己畫的線條圖示（不用表情符號）、特別的事要有活潑的動畫、文字精簡、浮動卡片從底部滑上來、清單往左滑刪除、整站排版要「合理」「完美」。細節在 `HANDOFF.md`「九、介面設計規則」。
- 他回報問題常附**截圖或螢幕錄影**，先看清楚再改；改完自己截圖確認，不要只說「應該好了」。
- 做不到的事（瀏覽器限制等）要老實說，並給替代做法；不要先做一個不會動的版本。
- 一次只做他要的；有更好的想法就列出來讓他選，不要自己加大範圍。

## 架構

- 靜態網站，沒有框架、沒有後端。原始碼是 `index.html`（畫面結構和 `FIREBASE_CONFIG`）、`style.css`、`src/*.js`（所有程式，依功能拆成 28 個檔案，**照檔名順序接起來就是一整份**，對照表在 `src/README.md`），`book.js`（回憶冊）。不要改成 module（沒有 import/export，大家共用同一個範圍）。
- **網站載入的是壓縮版 `app.min.js`、`style.min.css`**（由 `node tools/build.mjs` 用 esbuild 產生）。只改 `src/*.js`、`style.css`，改完一定要跑 build，壓縮版要一起提交（自動檢查會擋忘記的）。
- 由 GitHub Pages 發布：推送到 `main` 分支後，大約一兩分鐘上線。repo 是**公開**的。
- Firebase 從 gstatic 用 `<script>` 載入 **compat 版 10.12.2**（`firebase.firestore()`、`db.collection(...).doc(...)`）。不要改成 v9 modular 寫法。
- 資料路徑：`rooms/{暗號}/{集合}/{文件}`。`db` 變數已經指向 `rooms/{暗號}`，程式裡寫 `db.collection("diary")`。沒有登入系統，暗號就是門鎖。
- 是 PWA：`sw.js` 快取、`manifest.webmanifest`。寒冰用 **Android（Samsung）Chrome 加到主畫面**，夏夏用 **iPhone**（加到主畫面）。電腦是 Windows。

## 不能動的東西（改了舊資料就會出問題）

1. **集合名稱只能用 `done`、`diary`、`photos`、`pics`。** `firestore.rules` 只允許這四個。
   - 新功能的資料放在 `done`，文件 id 用 `x~種類~id`，並把新種類加進 `src/` 裡的 `const store={...}`（`src/01-core.js`）。
   - `done` 裡不是 `x~` 開頭的是早期舊資料，讀取時略過就好，**不要刪**。
2. **不要改已經存在的欄位名稱或 id 格式**（日記的 `date`、`by`、`at`；每日照片 id `日期_名字`；日記照片 `日期_名字_亂數`＋`entry`）。要加欄位可以，但要能處理舊資料沒有那個欄位。
3. **一份文件最多 12 個欄位**（規則限制），整份不能超過 1 MB。日記已經 12 個欄位，不能再加。
4. **不要改 `FIREBASE_CONFIG`、暗號和暱稱的存法**（`localStorage` 的 `love-base-room`、`love-base-name`）。
5. 名字固定 `寒冰`、`夏夏`（`NAMES`），用 `by` 欄位記錄是誰。
6. XP：兩個人都完成才加分，**完成過就不扣分**。
7. **暗號不能寫進 repo 的任何檔案，AI 也不要去讀或處理真的暗號。** 測試一律用 `test-only-123`。Apps Script 裡有 `ROOM_CODE` 那一行時，貼新程式要保留原本那一行，不要把它讀出來或印出來。
8. **會自動刪掉雲端資料的改動，推送前先問使用者。**

## 寫程式的規則

- `src/*.js` 用 Prettier 排版（`.prettierrc`，寬度 120），一行一個敘述。
- 共用小工具直接用：`addDoc`／`updDoc`／`delDoc`（先更新畫面再背景存檔，失敗自動還原）、`bindForm()`、`savePhoto()`＋`settlePhotos()`、`commit()`、`lsGet`／`lsSet`（回傳布林值）／`lsDel`／`lsJson`、`downloadBlob`、`esc()`／`escLink()`、`toast(文字, 毫秒, {label, fn})`、`celebrate({...})`、`openPop`／`closePop`、`haptic()`、`face(名字, {mood, deco})`（兩個小角色）、`ico("名稱")`（線條圖示）。
- 讀寫手機本機暫存一律用 `lsGet`／`lsSet`／`lsDel`／`lsJson`，不要在 `src/01-core.js` 以外直接寫 `localStorage.*`（避免無痕模式或空間滿時當機）。
- 使用者打的字放進 HTML 一律 `esc()`。刻意不跳脫的 `innerHTML` 那一行要加註解 `// esc-ok: 原因`（自動檢查會擋）。
- 顏色都用 CSS 變數；淺色、系統深色、手動深色三個區塊都要改（`check.js` 會檢查系統深色和手動深色兩套變數是否完全一致）；深淺色各看一次。
- 輸入框字體至少 16px（iPhone 會自動放大）；按鈕不要放在 `<label>` 裡；小按鈕可點範圍至少約 44px。
- 全螢幕的東西都要 `pushState`，讓手機返回鍵能關掉。
- **效能（這幾輪量出來的教訓）**：
  - 一直重複的動畫只動 `transform`、`opacity`，不要動 `filter`、陰影、`stroke`、`color`、`background`。
  - 跟著手指每一格更新的東西：用 `requestAnimationFrame` 一格只畫一次；直接改那個元素的 `style.transform`，**不要每格改根元素（`:root`）的 CSS 變數**（整頁 900 個元素都會重算樣式）。
  - 背景光暈畫在 `html::before` 自己一層，不要放回 `body` 的 background（不然頁面一移動就整片重畫）。
  - 沒在看的分頁用 `content-visibility:hidden` 藏著（`@supports`，舊瀏覽器照舊 `display:none`）。要判斷東西是不是真的在畫面上，用 `shownNow(el)`，不要只看 `offsetParent`。
  - 量效能：Playwright＋CDP `Emulation.setCPUThrottlingRate` 4 倍、用 `Input.dispatchTouchEvent` 模擬手指，`requestAnimationFrame` 記每格間隔，數超過 34ms 的格數。

## 好維護（寒冰定的規則：每次改都要顧到，跟「能動」一樣重要）

改完不只要會動，**下一個接手的人（或 AI）要一看就懂、改一個地方不會壞別的地方**。

- **放對地方、文件跟著程式走**：先看 `src/README.md` 對照表，程式放進那個功能的檔案。新功能夠大就開新檔（照編號插進去）；一個檔超過約 2000 行就提出要不要拆。拆檔或改結構時同步更新 `src/README.md` 和 `HANDOFF.md`，不要留著過時的舊說法。
- **長函式切小塊**：單一函式超過約 150～200 行就把「算資料、畫畫面、綁事件」拆成獨立小函式（同一個檔案內），不要把整大段邏輯塞在一起。
- **不要複製貼上**：動手前先找有沒有現成的共用工具（上面「寫程式的規則」那串，還有 `dragSort`、`fillDatePicker` 這類）。同一段邏輯要寫第二次，就抽成一個函式兩邊共用。
- **拿掉功能要拿乾淨**：程式、樣式、測試、文件一起清（`check.js` 會擋沒在用的樣式和函式）。
- **改原本那條，不要再蓋一條**：CSS 改既有樣式就直接改原本那一行；新樣式放在同功能的區塊，不要一直加在檔案最後；同一個選擇器不要寫兩次，改到既有區塊若看到重複選擇器且不影響覆蓋順序就順手合併。JS 也一樣，不要在後面再包一層去「修正」前面的結果。
- **名字看得懂**：同一個功能用同一個開頭（大圖 `lb…`、輪播 `show…`、心願 `wish…`、約會 `date…`）；手感與時間微調數字（長按秒數、滑動門檻、等待毫秒等）取名字放該檔案開頭當常數（例如 `PH_FULL_EVERY`、`PTR_FULL`），不要到處寫看不懂的數字。
- **寫一行為什麼**：每段功能開頭一行中文註解說它做什麼；繞過瀏覽器怪問題、看起來多此一舉的地方，寫清楚原因和哪一版、哪支手機遇到的，免得被下一個人「整理」掉。
- **測試共用一套**：新測試一律用 `tools/test/harness.mjs` 的 `phone()`（手機、電腦 `desktop:true`、高密度 `scale:3` 都有），不要自己再寫一套開瀏覽器、塞假資料（v362 就是兩份各寫一套，其中一份漏了跳過慶祝卡片，紀念日那天測試卡住）。每個新功能、每個修過的問題都加一項測試。
- **回報要講**：如果為了趕時間留下不好維護的地方，回報時老實說，並列進建議讓寒冰決定要不要整理。

## 每次修改都要做

1. 開始前先 `git pull`（Claude 也會推送），推送前再 pull 一次。**pull 出現衝突（CONFLICT）就停下來處理，絕對不要直接 commit**：檔案裡會留下 `<<<<<<<`／`=======`／`>>>>>>>`，推上去網站整個壞掉（v334 發生過，v335 緊急修回）。`app.min.js`、`style.min.css` 的衝突不用手動解，原始檔解完重新 `node tools/build.mjs` 就好；版本號衝突取比較大的再加 1。
2. **改了 `index.html`、`style.css`、`src/*.js`、`manifest.webmanifest` 或圖示時，版本號要加 1**：`sw.js` 的 `CACHE`（`love-base-v373` → `love-base-v374`），以及 `index.html`、`manifest.webmanifest` 裡所有 `?v=373`，全部一樣。請用 Node.js 無 BOM UTF-8 替換（不要用 Windows PowerShell 5.1 的 `Get-Content`／`Set-Content -Encoding utf8`，會把 `sw.js` 的表情符號讀壞並加 BOM 弄壞 `manifest.webmanifest`）：
   ```powershell
   node -e 'const fs=require("fs"),o=373,n=o+1; for(const [f,a,b] of [["sw.js",`love-base-v${o}`,`love-base-v${n}`],["index.html",`?v=${o}`,`?v=${n}`],["manifest.webmanifest",`?v=${o}`,`?v=${n}`]]) fs.writeFileSync(f,fs.readFileSync(f,"utf8").replaceAll(a,b),"utf8")'
   ```
   **同時改 `news.json`**：`{"v":新版本號,"text":"這版改了什麼"}`，一句話、15 個字以內、用寒冰看得懂的話（`check.js` 會檢查版本號有沒有同步）。手機跳出「有新版」牌子時小字會寫這句，更新完也會說「更新好了：這句」。
3. 跑建置和檢查（第一次要先裝工具，見下面「本機環境」）：
   ```
   node tools/build.mjs
   node tools/check.js
   node tools/test/browser-test.mjs
   ```
   三個都要「全部通過」才推送。新功能可以在 `tools/test/browser-test.mjs` 加一項測試。
   大改（整理程式、動到很多頁的樣式）之後再跑兩個：
   ```
   node tools/test/audit.mjs          # 全站健檢：閒置耗電、按鈕全點、彈窗返回鍵、壓力、連按送出、各種螢幕寬度超出畫面（約 2 分鐘）
   node tools/test/snap.mjs before    # 改之前先截圖
   node tools/test/snap.mjs after     # 改完再截，跟 before 逐張比對，列出畫面有變的
   ```
4. 提交訊息用中文，寫清楚改了什麼和版本號，例如「下拉刷新配合真正更新完成（v324）」。推送後到 GitHub 看「自動檢查」（Chromium＋iPhone WebKit 兩種手機測試）有沒有綠勾；紅叉要馬上修。iPhone 那項偶爾會卡在安裝 WebKit，重跑就好。
5. 在 `HISTORY.md` 最後加一段「### v版本（日期）標題」，用幾行寫改了什麼、為什麼、哪些函式。大系統的改變也更新 `HANDOFF.md` 的「零、目前狀態」。
6. 推送前照「好維護」那段自己檢查一遍（有沒有重複的程式、沒用到的東西、放錯檔案、少了測試）。
7. 改完照上面「怎麼跟使用者合作」回報。

## 本機環境（Windows，`C:\Users\icebo\love-base`）

- 需要 Node.js 20 以上和 Git。repo 沒有 `package.json`，工具臨時裝、不要提交 `node_modules`：
  ```
  npm i --no-save --no-package-lock esbuild playwright@1.63.0
  npx playwright install chromium
  ```
  （要測 iPhone：`npx playwright install webkit`，再用 `$env:BROWSER="webkit"; node tools/test/browser-test.mjs`。）
- `tools/check.js` 會用 `npx --yes prettier@3 --check src/*.js` 檢查排版；排版不對就 `npx prettier@3 --write src/*.js`。
- 自己開網站看：在 repo 資料夾 `npx --yes http-server -p 8765`，瀏覽器開 `http://localhost:8765`，**用測試暗號 `test-only-123`**。測試腳本用的假資料庫是 `tools/test/fake-firebase.js`。

## 外面的東西（不在這個 repo 裡跑的）

- **Google Apps Script**（使用者的 Google 帳號，程式原稿在 `tools/gas/`）：
  - 「戀愛基地 通知」：`midnight.gs`＋推播郵差（`GAS_PUSH_CODE`）。每天 00:00、09:00、21／22／23 點準時呼叫 GitHub 的 `remind.yml`（帶 `slot`）。**不要把 GitHub 自己的 `schedule` 排程加回去**（使用者覺得不準）。
  - 「Google 雲端每月自動備份」：`backup.gs`（`runMonthlyBackup`），保留它原本的 `ROOM_CODE` 那行。
  - 「戀愛基地 原圖」：只存照片原圖。
  - 改了 `tools/gas/` 的程式，要請使用者自己貼到 Apps Script 並部署新版本。**不要按「測試並儲存」**。
- **GitHub Secrets**：`GH_TOKEN` 等由使用者管理，不要動、不要印出來。AI 不輸入任何密碼或金鑰。
- 要改 `firestore.rules` 時，先跟使用者說清楚：還要他自己到 Firebase 主控台的 Firestore「規則」頁貼上並發布。能用 `done` + `x~種類~id` 解決就不要改規則。

## 試過但放棄的（不要再做一次）

- 桌面小工具（三星 App＋iPhone Scriptable）：使用者覺得太麻煩，v328 整個移除。
- 「加到行事曆」用 Android intent 直接開三星日曆：Chrome 不准網頁開日曆 App 的新增畫面，只會退回網頁。現在手機都下載 `.ics`，再跳 `#calPop` 步驟說明。網頁沒辦法自動打開下載的檔案。
- 音效：使用者不要。
- 月曆上的愛心標記：位置一直歪，使用者決定整個拿掉。
- 送配件給對方（換裝間）：使用者說沒用。
