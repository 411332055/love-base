# src：網站的程式

整個網站的程式拆成下面這些檔案，**照檔名順序接起來就是一整份**（`node tools/build.mjs` 會接起來壓縮成 `app.min.js`，網頁載入的是那一份）。
每個檔案裡的東西大家都看得到（不是模組，沒有 import/export），所以：

- 要改哪個功能，先看下面的表找檔案；找不到就全部搜尋（例如在 VS Code／Antigravity 用 `Ctrl+Shift+F` 搜函式名稱）。
- **新增的程式放進最相關的那個檔案**；真的是全新的大功能，可以開新檔，檔名用兩位數字開頭排在適合的位置。
- 有些程式要用到後面檔案才定義的東西（例如函式），沒關係：函式在整份程式裡哪裡都叫得到。但最外層的 `const`／`let` 要先定義才能用，順序不要亂換。
- 改完一定要 `node tools/build.mjs`，再跑 `node tools/check.js`、`node tools/test/browser-test.mjs`。

| 檔案 | 內容 |
|---|---|
| 01-core.js | 內建題庫、稱號表、圖示、`$`、`esc` 這類小工具、提示泡泡、震動、按下去縮一下 |
| 02-celebrate.js | 慶祝畫面（解鎖稱號、生日、週年）、每月封存 |
| 03-score.js | 計分、XP、稱號、連續天數、紀念日 |
| 04-recap.js | 週年／每月回顧（像 IG 限時動態） |
| 05-badges.js | 徽章 |
| 06-photos.js | 照片牆、上傳壓縮（WebP／JPEG）、背景讀照片、沒網路也能看照片 |
| 07-lightbox.js | 照片大圖：打開、左右滑、縮放、寫一句話／回話、下載、分享、從縮圖長出來的動畫 |
| 08-slideshow.js | 照片輪播 |
| 09-characters.js | 兩個小角色 `face()`、小頭像 `avatar()` |
| 10-wardrobe.js | 換裝間 |
| 11-today-extras.js | 12 月聖誕樹、紀念日倒數 |
| 12-pull-refresh.js | 下拉重新整理（彈力繩）、更新版本動畫、離線提示條 |
| 13-presence.js | 「對方也在」 |
| 14-diary.js | 日記卡片、列表、表單 |
| 15-voice.js | 用說的寫日記 |
| 16-draw.js | 每日抽題 |
| 17-wishes.js | 想一起做的事（一行一件、分類、記下來、「幫我們挑一件」、想去的地圖鈕）、約會用的小工具（`upcomingDates`、`mdw`）、清單左滑刪除 |
| 18-dates.js | 約會行程（「排進約會」`fillDatePicker`、交通方式 `GO`、導航 `navTo`、當天下一站 `nowBanner`、拖曳排序）、加到行事曆、回憶卡、今天頁行程 |
| 18b-capsules-memories.js | 自訂題庫、時光膠囊、一週前的今天、幸福指數曲線、月度回顧、浮動卡片 `openPop`／`closePop`、抽回憶、月曆照片與特別日子 |
| 19-calendar.js | 回憶月曆（含左右滑換月）、幸福指數 |
| 20-backup.js | 備份、還原、空間管理、回憶書 |
| 21-nav.js | 外觀設定、選單、分頁、版面排序、拖曳排序 `dragSort()`（區塊順序和行程共用）、換頁手勢 |
| 21b-replies-nudges.js | 今天日記與照片佇列、日記留言與表情回應、今天頁各種提醒 `setNudge`、禮物點子 |
| 22-apps-script-orig.js | 貼到 Google Apps Script 的程式（備份、原圖）、照片原圖存雲端與背景預抓 |
| 22b-book-sync-hug.js | 回憶書、離線與重新連線同步、「有新版」／「更新好了」吊牌、想你彈窗、XP 永久紀錄補寫、這週回顧 |
| 23-push.js | 手機推播通知 |
| 24-boot.js | 畫面重繪 `renderAll()`、出錯紀錄、啟動 |
| 25-firebase.js | 連到 Firebase、即時同步 |
