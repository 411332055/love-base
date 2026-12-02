# 專案交接文件

這份文件把「我們的戀愛遊戲基地」的來龍去脈、資料結構和程式位置整理給接手的 AI 助手。
規則看 `GEMINI.md`，使用方式看 `README.md`，這份補的是那兩份沒寫的背景。

**暗號不在這份文件裡，也不可以寫進這個 repo 的任何檔案。** 這個 repo 是公開的，暗號是資料唯一的門鎖。

## 零、目前狀態（2026-12-02，v330；接手先看這段）

**一句話**：兩個人（寒冰 Android、夏夏 iPhone）都把網站加到主畫面當 App 用，每天寫日記、傳照片、抽題、排約會、互相「想你」；資料在 Firestore，網站在 GitHub Pages。最近幾十版都在磨「美術」和「流暢度」。

**最近建好、還在用的大系統（細節在最後面各版本的段落）**：

| 系統 | 在哪裡 | 重點 |
|---|---|---|
| 往下拉重新整理＋更新動畫 | `bindPull()`（裡面的 `startHold`／`flyAway`／`run`／`updateNow`）、`syncNow()`、`showUpdateBar()` | 只在加到主畫面時有（`isStandalone()`，測試用 `window.__ptrForce=1`）。兩個小角色吊在虛線彈力繩上，整個 `.wrap` 跟著往下；拉滿放開→吊著晃（＝更新中，真的跟雲端重新連線、等雲端回話，0.7～8 秒）→愛心炸開、彈上去、`renderAll`。有新版本時上面吊一塊牌子（`#updateBar`），按「更新」或下拉都走同一段動畫：吊著→`sessionStorage love-base-upd`→重新載入→新頁面一打開就是吊著的位置（`index.html` 開頭加 `ptr-resume`）→等 `dataReady` 才彈上去。v316～v330 |
| 效能架構 | `style.css` 的 `html::before`、`.wrap>section:not(.current)`、`prerenderIdle()`、`shownNow()` | 背景光暈在 `html::before` 自己一層；沒在看的分頁用 `content-visibility:hidden` 藏著並在空檔先排版；判斷「在畫面上」用 `shownNow`。v317、v329 |
| 加到行事曆 | `addToCalendar()`、`#calPop` | 手機一律下載 `.ics`（含前 2 小時提醒），再從底部滑出步驟說明（三星／iPhone 各自的步驟），可改存 Google 日曆；電腦開 Google 日曆網頁。v320～v329 |
| 約會日期圖示 | `dayBlock()`、`.dc-day` | iPhone 日曆圖示風：上面星期（週末粉紅）、中間大日期、下面月份。v322 |
| 小角色 | `face(名字, {mood, deco, wear})` | 表情 normal／happy／sleepy／love／tired／sad／grumpy／excited；節日裝扮 deco；換裝間配件 wear（逗號隔開，`WEAR_SLOT` 分部位）。到處都用它 |
| 按壓回饋 | `haptic()`→`pressPop()` | 會震動的地方，剛按的按鈕會縮一下再彈（iPhone 舊機、關震動也看得到）；導覽列等滑塊不彈。v329 |
| 上傳中 | `upHtml(prog)`、`.carry` | 兩個小角色扛著照片走路＋進度。v329 |

**使用者正在用的設定**：寒冰的手機加到主畫面（Samsung Chrome），夏夏 iPhone 加到主畫面。三個 Apps Script 專案（見第二節）。GitHub Actions：`check.yml`（每次推送）、`remind.yml`（由 Apps Script 準時呼叫）。

## 一、使用者

- 使用者是「寒冰」，和女朋友「夏夏」一起用這個網站。兩個人都不是工程師。
- 用繁體中文、白話說明（做事過程中的說明也要中文）。他會問「還有什麼可以優化」，回答用**編號清單**讓他挑（他回「1 3」「全部」「都要」），挑了就直接做；做完**詳細回報**改了什麼、怎麼測、手機要等哪一版。看得到的改動要附截圖（深色、淺色）。
- 他最在意**美術**（自己畫的線條圖示、兩個小角色、活潑的動畫）和**流暢度**（手機上不能卡）。回報問題常附截圖或螢幕錄影，要先看清楚。
- 做不到的（瀏覽器限制）要老實說、給替代做法。
- 寒冰用 **Android（Samsung）的 Chrome**，網站有加到主畫面當 App 用。夏夏用 **iPhone（iOS）**，iPhone Safari 和 Android Chrome 都要能用。電腦是 Windows。
- 使用者在電腦的 `C:\Users\icebo\love-base` 有一份 repo，用 Antigravity 修改（2026-12 起主要用它；之前很多版是 Claude 改的）。
- 另一個 AI 助手（Claude）也可能直接推送到 GitHub，所以**每次開始前都要先 `git pull`**，推送前也要再 pull 一次。

## 二、放在哪裡

| 項目 | 位置 |
|---|---|
| 程式碼 | GitHub `411332055/love-base`（公開），`main` 分支 |
| 網站 | GitHub Pages：https://411332055.github.io/love-base/ ，推送到 `main` 後約 1～2 分鐘上線 |
| 資料 | Firebase 專案 `love-base-eec24` 的 Firestore，免費的 Spark 方案 |
| 規則 | `firestore.rules`。改了之後使用者要自己到 Firebase 主控台貼上並發布 |
| Apps Script「戀愛基地 通知」 | 使用者的 Google 帳號。`tools/gas/midnight.gs`＋推播郵差：每天 00:00、09:00、21～23 點呼叫 `remind.yml`，也轉發手機推播 |
| Apps Script「Google 雲端每月自動備份」 | `tools/gas/backup.gs` 的 `runMonthlyBackup`；專案裡有一行 `ROOM_CODE`（暗號），更新程式時保留那一行、不要讀出來 |
| Apps Script「戀愛基地 原圖」 | 存照片原圖到雲端硬碟「戀愛基地原圖」 |
| GitHub Secrets | `GH_TOKEN` 等，使用者自己管理，不要動 |

沒有登入系統，沒有後端程式。兩個人輸入同一組暗號，資料路徑就是 `rooms/{暗號}/...`，規則只檢查暗號長度至少 8、集合名稱在允許清單內、一份文件最多 12 個欄位。

## 三、資料結構

四個集合，全部在 `rooms/{暗號}/` 底下。

### `diary`：日記（文件 id 由 Firestore 自動產生）

`date`（日記是哪一天，`YYYY-MM-DD`）、`by`（寒冰或夏夏）、`at`（寫的時間，ISO 字串）、`mood`、`food`、`funny`、`say`、`s1`、`s2`（今日小結的兩格）、`happy`（1～10 或 null）、`edited`、`trashed`。
已經 12 個欄位，**不能再加欄位**；日記相關的新資料要另外存（回應就是存在 `done`）。

### `photos`：縮圖和說明；`pics`：同一個 id 的原圖

- `photos`：`date`、`by`、`th`（縮圖 data URL）、`cap`（一句話）、`at`、`entry`（屬於哪篇日記，每日照片沒有這欄）、`trashed`、`replaced`（被「換一張」換掉時，原本的 id）。
- `pics`：`img`（原圖 data URL，最長邊 1280、壓到約 300 KB，常數 `PHOTO_MAX`）、`date`、`by`。
- id 格式：每日第一張 `日期_名字`；其他每日照片和日記照片 `日期_名字_亂數`；被換掉進垃圾桶的 `原id~亂數`。
- 一天每人最多 9 張每日照片，一篇日記最多 9 張。上傳一律走 `savePhoto()`。

### `done`：其他所有資料

- 文件 id 是 `x~種類~id`，程式用 `xRef(種類, id)` 取得位置，讀進來後放在 `store[種類]`。
- 不是 `x~` 開頭的舊文件：日期格式的 id 是早期的每日任務紀錄，現在不再寫入，讀取時要能略過（早期抽題狀態 `draw-state` 已在 2026-12-01 刪掉）。
- `x~arch~YYYY-MM` 是每月封存（見第十節），讀進來時攤回各種類，不是一個種類。

| 種類 | 內容 | 主要欄位 |
|---|---|---|
| `wishes` | 想一起做的事（以前叫願望，種類名稱沒改） | `text`、`cat`（`eat` 想吃／`go` 想去／`do` 想做；沒有或其他值＝未分類）、`done`、`doneDate`、`doneBy`（是哪一次約會完成的）、`by`、`at`；舊資料可能有 `plan`（約定日期），打開網站時會被搬進約會 |
| `dates` | 約會 | `date`、`title`、`stops`（`[{id, t 時間, text, wish 想做的事 id}]`）、`done`（變成回憶了）、`doneAt`、`by`、`at`；舊約定日期搬過來的 id 是 `w日期` |
| `orig` | 照片原圖設定 | `cfg`：Apps Script 網址 `url` |
| `rounds` | 抽到的題目 | `q`、`day`、`by`、`at` |
| `answers` | 抽題的回答 | `round`、`text`、`by`、`at` |
| `custom` | 自訂題目 | `kind:"q"`、`text`、`by`、`at` |
| `capsules` | 時光膠囊 | `text`、`openDate`、`by`、`at` |
| `replies` | 回應（文字留言與表情貼圖）：日記、照片、抽題回答共用 | `entry`（日記／照片／回答的 id）、`kind`（`"text"` 或 `"emo"`）、`text`、`by`、`at` |
| `prefs` | 每個人的設定（id＝名字） | `eve`：晚上提醒時間 `off`／`21`／`22`／`23`（沒設定＝21） |
| `hugs` | 想你（以前叫討抱抱） | `text`、`by`、`at`、`n`（同一次說了幾次想你）、`days`（{日期: 次數}）、`sup`（超級想你幾次）、`backBy`／`backAt`（抱回去）、`ack` |
| `gifts` | 禮物點子（只顯示自己寫的） | `text`、`by`、`at`、`done` |
| `reviews` | 星期日的這週回顧 | id 是 `日期_名字` |
| `wrote` | 「這天這個人寫過日記」的永久紀錄 | id `日期_名字`，`date`、`by`、`at` |
| `bonus` | 「這天這個人傳過照片」的永久紀錄 | id `日期_名字`，`date`、`xp`、`by`、`at` |
| `passed` | 「這題抽題過關」的永久紀錄 | id 是題目 id，`day`、`xp`、`by`、`at` |
| `fixes` | 補簽卡用掉的紀錄 | `day`、`by`、`at` |
| `birthdays` | 生日 | id 是名字，`m`、`d` |
| `backups` | 做過備份的紀錄 | `full`、`by`、`at` |
| `remind` | 自動提醒已發過推播的紀錄（不重複發） | id：`日期`（網站推的明天紀念日）、`plan-日期`（網站推的明天約會）、`day-日期`／`planday-日期`／`draw-日期`（00:00 推的今天紀念日／約會／抽題）、`otd-日期`（09:00 那年的今天）、`eve-名字-日期`（晚上還沒寫日記）、`cap-膠囊id`、`space-YYYY-MM`；欄位 `date`、`by`、`at`。40 天前的每天 00:00 自動刪掉（`cap-` 留著） |
| `push` | 手機推播設定與裝置訂閱 | `cfg` 存 VAPID 金鑰與 Google Apps Script 轉發網址（`url`、`pub`、`x`、`y`、`d`、`at`）；`s_亂數` 存各台裝置的 Web Push 訂閱（`by`、`ep`、`p256dh`、`auth`、`dev`、`pub`、`at`） |

`wrote`、`bonus` 和 `passed` 是 XP 不倒扣的關鍵（60 天前的會被打包進每月封存，但還是在）：日記、照片或抽題刪掉後，這些紀錄還在，分數就不會少。不要刪它們，也不要改成只從 `diary`、`photos`、`answers` 即時計算。

### 刪除

刪除是在文件上加 `trashed: {at, by}`，30 天後 `purgeExpired()` 才真的刪。讀資料時都要濾掉 `trashed`。

### 存在手機裡的設定（localStorage）

`love-base-room`（暗號）、`love-base-name`（名字）、`love-base-theme`、`love-base-font`、`love-base-haptic`（震動開關 on/off）、`love-base-haptic-level`（震動強度 light/mid/strong）、`love-base-layout`、`love-base-draft`（日記草稿）、`love-base-diary-saving`（正在背景存檔的日記，存失敗時用來放回表單）、`love-base-ans-draft`（抽題草稿）、`love-base-rev-draft`（每週回顧草稿）、`love-base-cap-draft`（時光膠囊草稿）、`love-base-seen`、`love-base-cap-seen`（已看過到期提醒的膠囊）、`love-base-last-backup`、`love-base-backup-snooze`、`love-base-last-pic-scan`、`love-base-pic-snooze`、`love-base-side`、`love-base-remind-seen`（看過的「明天是…」提醒）、`love-base-ios-snooze`（iPhone 加到主畫面提醒的延後時間），`love-base-new-seen`（看過的對方新日記）、`love-base-ph-seen`（看過的對方新照片）、`love-base-plan-seen`（關掉的約會提醒）、`love-base-splash`（今天播過開場動畫了）、`love-base-splash-mode`（開場動畫：`always` 每次打開都播，也包含從背景回來；沒設定就是一天一次）、`love-base-orig-pre`（先下載對方原圖的範圍 off／7／14）、`love-base-cal-mode`（月曆顯示 rec／happy）、`love-base-badges`（看過的徽章）、`love-base-cap-unwrap`（拆過的膠囊）、`love-base-hug-rain`／`love-base-miss-seen`（愛心雨看過了）、`love-base-stk-cheer`（今天的連續天數慶祝播過了）、`love-base-gift-seen`（關掉的禮物點子提醒）、`love-base-title-seen`、`love-base-party-day`、`love-base-bdays`（給開場動畫用的生日），以及沒連伺服器時的整份資料 `love-base-v1`。

## 四、程式在哪裡（`app.js`，用函式名稱搜尋）

| 功能 | 函式 |
|---|---|
| XP、稱號、連續天數、補簽卡 | `dayRecords`、`totalXP`、`streakBonus`、`renderStreak`、`renderHUD`，常數 `TITLES`、`DIARY_XP`、`DIARY_XP_END`、`PHOTO_BONUS`、`DRAW_XP`、`STREAK_STEP` |
| 紀念日、生日倒數 | `renderAnniv`、`renderBdays`、`saveBday`，交往日 `LOVE_START` |
| 每日照片、照片牆 | `renderTodayPhotos`、`renderWall`、`myPhotos`、`subPhotos` |
| 今天的照片 | `renderTodayPhotos`：兩個人的照片都先畫好（`data-pane`），大圖先放縮圖、背景載 `pics` 的清楚版本換上（`sharpenToday`、`phSharp`），切換只改 `#todayPhotos[data-showing]` 不重畫；一次看一個人（`phWho`，預設對方），左上角浮著「對方／我」切換鈕（粉紅膠囊可以用手指拖，`phSegI` 記上次位置）；照片在 `.ph-big` 裡左右滑，「＋ 再加照片」放在照片下面（沒有換照片按鈕，要換就點開大圖刪掉再傳）；編輯說明或上傳中會自動切到「我」；看對方時我還沒傳，下面有上傳按鈕；多張時下面有小圓點（`.ph-dots`）；停在「我」時對方傳新照片，切換鈕亮紅點（`PH_SEEN_KEY`）；在照片上左右滑到盡頭再滑會換人（`.ph-stage` 不觸發換頁） |
| 長按存照片 | 任何 `[data-open]` 照片長按 550ms 用 `photoFile(id)` 抓原圖下載，之後那次 click 不會打開大圖；照片上的瀏覽器長按選單關掉 |
| 照片上傳、壓縮 | `savePhoto`、`settlePhotos`（背景確認有沒有存到）、`shrinkFull`、`shrinkThumb`、`loadImg`、`uploadQueue`（日記照片排隊上傳） |
| 照片大圖（雙指與雙擊縮放、左右滑、存到手機、寫一句話） | `openPhoto`、`lbStep`、`closePhoto`、`lbResetZoom` |
| 寫日記、編輯、草稿 | `renderDiaryToday`、`diaryCard`、`diaryDl`、`diaryQuote`、`startEdit`、`endEdit`、`resetDiaryFields`、`saveDraft`、`restoreDraft` |
| 全部日記、搜尋（含留言與照片說明） | `renderEntries`（只畫打開的月份，搜尋一次顯示 30 篇） |
| 日記回應與表情貼圖 | `entryExtras`、`bindEntryActs`、`attachReply`、`popFloat`（每種表情飄法不同，`FLOAT_KIND`）；表情資料照舊存表情符號（`replies` 的 `text`），畫面用 `REACT_IC` 換成線條圖示（愛心、笑哭、哭哭，按了變那個表情的顏色），`REACT_ALIAS` 把舊表情併到相近的（🥺→哭哭）；`REACTS` 主要三個（愛心、笑哭、哭哭）、`MORE_REACTS` 在「＋」裡（好喜歡、抱抱、拍手、好棒、滿分，圖示是 `r-love` 等）；按過的按鈕：有人按＝`.has`、自己按＝`.on` |
| 抽題 | `monthBank`、`turnOf`、`todayRound`、`shownRound`、`drawQ`、`renderDraw`、`renderLog` |
| 約會（「互動」→「約會」，section id 還是 `wishes`） | `renderDates`、`dateMemory`（變成回憶：排進去的想做的事自動完成，`doneBy`＝約會 id；按「還沒結束」會改回去）、`insertStop`（有時間的照時間插、沒時間的留原位）、`openStop`（點一站才展開改時間／上移／下移／刪除）、`showDateNew`（「＋ 新約會」展開表單）、`migrateWishPlans`（舊的約定日期搬進約會）、`renderDateToday`（今天頁的行程）、`renderPlanNudge`（明天要約會、過期沒變成回憶的提醒）、`datesOn`、`upcomingDates`；內容沒變就不重畫（`datesSig`），重畫時保留正在打的下一站 |
| 加到行事曆 | `addToCalendar`：手機（Android、iPhone）下載 .ics（提前 2 小時提醒），接著 `openPop("calPop")` 顯示步驟（`#calPopTitle`、`#calSteps`，三星／iPhone 各自的步驟）和「改存到 Google 日曆」（`#calGoogle`）；電腦直接開 Google 日曆新增畫面（網址帶 `ctz=Asia/Taipei`）。`calTimes` 有填時間就從第一站到最後一站多 1 小時，都沒填就是整天。試過 Android intent 直接開三星日曆，Chrome 不准，已放棄 |
| Google 地圖 | `mapOf`（每站 📍：文字裡有 Google 地圖分享連結就用它，否則用站名搜尋）、`routeOf`（整天路線 `maps/dir/?api=1`，最多 10 站）、`stopName`（顯示時藏起地圖連結只留店名）；不用 API 金鑰 |
| 想一起做的事 | `renderWishes`、分類 `WCAT`／`catOf`／`catIco`、`renderWCatPick`（清單上方的分類篩選）、`catOpen`（點左邊圖示展開分類選擇 `.cat-pick`）、`wishDates`（排進了哪幾次約會）、`openDatePicker`（「＋ 排進約會」）；不能直接打勾，只能靠約會「變成回憶」完成 |
| 月曆、回顧、回憶書 | `renderCalendar`、`renderCalDetail`（月曆下面那一天，內容由 `dayDetailHtml` 畫）、`renderMemories`（回顧頁只剩 `renderChart` 幸福指數曲線〔7 天／30 天／90 天／全部，超過 60 天改每週平均〕和 `renderMonth` 月度回顧）、`renderBook`、`renderBookShell` |
| 浮動卡片（今天頁功能表） | `openPop`／`closePop`（返回鍵只關卡片）、功能表 `#menuPop`；一週前的今天 `onThisDayHits`／`renderOnThisDay`／`renderTodayFlashback`；抽一個回憶 `drawGacha`；時光膠囊 `openCapsule`／`renderCapsules`／`renderCapNudge`；看這一天 `openDay`／`renderDayPop` |
| 每週回顧（月曆頁） | `renderSundayReview`（星期日寫這週回顧，`#todayBox`）、`renderWeekRecap`（這週的你們）、`renderReviewsPast`（以前的回顧） |
| 垃圾桶、二次確認 | `confirmTap`、`armDelete`、`renderTrash`、`restoreItem`、`archivePhoto`、`restoreReplaced`、`hardDelete`、`purgeExpired` |
| 備份、補回、更換暗號 | `exportBackup`、`backupHtml`、`prepRestore`、`applyRestore`、`moveRoomBtn`；整月照片壓縮檔 `fillZipMonths`、`makeZip`（瀏覽器裡打包不壓縮的 zip，檔名 UTF-8） |
| 選單、區塊順序、外觀 | `CATS`、`SEC_META`（區塊名稱）、`SEC_IC`（設定裡區塊順序的圖示）、`renderNav`、`applyLayout`、`setView` |
| 換頁與捲動位置 | `setView` 換頁時依前後順序設 `data-dir`（f／b），新頁從右或左滑進來；把舊頁的捲動位置存進 `scrollPos`，`restoreScroll` 切回來時捲回去；`openFor("calendar:日期")` 會捲到那天的日記並閃一下（`#calDetail.flash`，通知連結用）；網站裡的「看這一天」都用 `openDay` 浮出卡片，不跳頁 |
| 開場與打開網站 | `index.html` 開頭的小程式：開場動畫（`#splash`＋`boot-in`）一天只播一次（`love-base-splash` 記日期，設定選「每次打開」就每次播）；開場流程（從畫面出現起算）：0～0.7 秒卡片彈出、兩顆愛心一筆畫出；0.6 秒起兩顆愛心往中間靠、碰在一起跳一下；0.25～1.1 秒「在一起第 N 天」的數字從 1 跳到 N 再彈一下；1.3 秒卡片縮小飛到首頁的 `#anniv .num`（還沒畫出來就飛到首頁卡片上方，`--fx/--fy`），背景淡掉，1.85 秒收掉。特別的日子（index.html 第二段小程式判斷，生日讀 `love-base-bdays`，由 `renderBdays` 存）：生日 `sp-cake` 換成蛋糕、週年／整百天／紀念日／滿月／跨年／元旦 `sp-fw` 放煙火、12 月 `sp-snow` 飄雪（`#splashSky`，平安夜和聖誕節多一句）、情人節／白色情人節／520／七夕（七夕日期寫死到 2032）`sp-hrain` 下愛心雨，有今天的事時加 `sp-day`、下面那排字換成今天的事；平常日子那排字依時段換問候語。兩個小頭像（`.sn1`／`.sn2`）從左右滑進來、1.12 秒碰一下頭。app.js 的 `splashNews()`：飛走前對方有新動態（還沒抱回去的想你、抱回來、新日記、新照片、回應，以 `love-base-seen` 為準）就把那排字換成「夏夏在想你」等（`.news`），多停 1.3 秒；`sp-day` 的日子不換。點開場畫面任何地方就跳過（`sp.onclick`，數字直接跳到今天）。開場和今天頁「今天：」那排用小角色 `face(名字,{mood,deco})`（其他地方的小頭像還是 `avatar()`）：mood＝normal／happy（今天完成了，偶爾跳一下）／sleepy（還沒完成，打瞌睡飄 z）／love（對方在想你、你還沒抱回去，愛心眼）；deco 由 `avDeco()` 決定（壽星派對帽＞跨年元旦派對眼鏡＞情人節等捧愛心＞12 月聖誕帽＋圍巾）。點小角色（document 的 capture click）：冰塊抖一下掉冰屑、小芽葉子轉一圈冒葉子（`avBits`），2.5 秒內連點 5 下＝彩蛋全部轉圈；送想你時 `missFly()` 從自己的小角色丟愛心到對方、對方臉紅。開場小劇場 `splashAct()`：資料到了、卡片飛走前演一段（`st-miss` 對方愛心眼跑過來蹭、`st-both` 昨天兩人都完成一起跳、`st-apart` 三天以上都沒寫日記先背對背再轉回來），有演就多停 1.5 秒；app.js 跑完時 `splashFaces()` 先換上有裝扮的小角色。開場的 `sp-go` 由 app.js 跑完時呼叫 `window.__spGo()` 才加（最多等 4 秒），慢的手機在載程式時動畫才不會卡住、數字一口氣跳完；飛到首頁用 CSS 動畫 `spFly`（不要用 transition，卡片的進場動畫還掛著時 transition 會直接跳到結果），背景放在 `.splash::before` 另外淡出，飛的時候就拿掉 `boot-in` 讓首頁直接顯示；飛完 0.56 秒才收掉，首頁資料還沒到最多多等 1.5 秒。舊說明：開場和卡片進場動畫先暫停，等畫面真的出現（兩次 requestAnimationFrame 後加 `sp-go`）才開始播，`app.js` 從 `sp-go` 起算 1.35 秒收掉，慢的手機才不會在畫面出來前就播掉；網址有 `#區塊` 時加 `no-anchor`（CSS 把 scroll-margin 拉很大），擋住瀏覽器打開時自己跳到那個區塊，`load` 後或 `openFor` 要捲到中間區塊時拿掉 |
| 對方新東西提醒 | 今天頁 `#newNudge`（`renderNewNudge`）：對方今天的日記（`NEW_SEEN_KEY`）或照片（`PH_SEEN_KEY`）我還沒看過就提醒；進日記頁（`setView`）或停在日記頁時對方寫新的（`renderDiaryToday`）算看過 |
| 照片原圖 | 網站上存壓小的版本（`pics`，最長邊 1280）；設定「照片原圖」後（`x~orig~cfg` 存 Apps Script 網址），`savePhoto` 會 `origEnqueue` 把原圖放進 IndexedDB（`love-base-orig`），`origFlush` 在背景 POST 到 Apps Script（`GAS_BACKUP_CODE` 的 `doPost`，用暗號 SHA-256 驗證）存進雲端硬碟「戀愛基地原圖」，成功後照片紀錄加 `orig`（檔案 id）；下載／長按／打包用 `origFetch` 拿原圖，失敗就用壓小的版本；Apps Script 沒填暗號時，第一次 ping 會記住暗號的 SHA-256（Script Properties `ROOM_HASH`），之後只認它 |
| 寫完日記的回饋 | 送出時記下 `justIn`，新卡片畫出來時（`diaryCard`／`renderDiaryToday`）加 `.just-in` 彈一下、`popFloat` 飄出線條愛心，只播一次；提示訊息看對方今天寫了沒 |
| 左右滑換頁 | 搜尋「左右滑換分類頁」：頁面跟著手指走（touchmove 非 passive，判斷是左右滑才 preventDefault），放開時超過 22% 寬或滑得快就換頁，不然彈回；兩端沒有下一頁時像橡皮筋；`inHScroll`、`typing`、`.ph-stage` 不換頁，從照片上開始滑要更水平、更長；拿掉拖曳樣式後加 `.settled` 避免進場動畫重播 |
| 震動回饋 | `haptic`（Android 用 `navigator.vibrate`，iPhone 用 `iosHaptic` 點隱藏的 iOS 18 開關元件）、`HAPTIC_LV`、`dragEndTick`、設定頁的「測試震動」 |
| 手機推播通知 | `renderPush`、`notifyPartner`、`sendPush`、`ensurePushCfg`、`vapidAuth`、`encryptPushBody`（瀏覽器端用 Web Crypto API 簽署 VAPID 與 `aes128gcm` 加密，透過 Google Apps Script 轉發） |
| 登入畫面、連線、資料同步 | `showGate`，以及檔案最後面的啟動程式（`onSnapshot` 都在那裡） |
| 月曆特別日子、明天提醒 | `specialOf`（不論是否到了）、`calSpecial`（月曆用，未來的日子不顯示）、`isQixi`、`renderRemind`、`renderIosNudge` |
| 長按日記表情 | 搜尋「長按日記卡片」，常數 `MORE_REACTS` |
| 下拉重新整理、新版本提示 | `bindPull()`（只在加到主畫面時；`.ptr2`、`.ptr-r` 繩子、`.ptr-p` 角色、`.ptr-h` 愛心）、`syncNow()`、`showUpdateBar()`、`#updateBar`；看「零、目前狀態」和 v316～v330 |
| 重畫畫面 | `renderAll`（下一個畫面格才重畫，只畫打開的區塊） |
| 存資料 | `addDoc`、`updDoc`、`delDoc`、`bindForm`、`commit`、`saveToast`；刪除後的「復原」提示 `trashedToast`（呼叫 `restoreItem`） |
| 共用小工具 | `lsGet`、`lsSet`、`lsDel`（localStorage）、`downloadBlob`（下載檔案）、`esc`（轉義）、`escLink`（轉義並把網址變成連結）、`toast(文字, 毫秒, {label, fn})`（可帶一個按鈕，文字裡的表情符號會自動換成線條圖示） |
| 圖示 | `ICONS`（所有線條圖示的路徑）、`ico(名稱)`、`emoIco(html)`（把表情符號換成對應的線條圖示，對照表 `EMO_IC`）、`avatar(名字)`（自己畫的小頭像：寒冰＝有表情的冰塊 `av-ice`、夏夏＝頭上長小芽的臉 `av-leaf`）；徽章用進化圖示（`b-flame1`→`flame`→`b-flame3` 等），還沒拿到的外圈畫進度環（`--p`），拿到的點一下會動（`badgeAnim`／`badgeTap`）；分頁列和側邊選單每個分頁有線條版 `.tab-o` 和實心版 `.tab-f`（選到時換實心、彈一下，`.k` 是挖空的細節，顏色 `--tab-k`）；線條粗細用 `--sw-s`（16px 以下）／`--sw-m`／`--sw-l`（30px 以上）、`titleBadge(稱號)`；詳見下面「介面設計規則」 |

**存資料的方式：先更新畫面，再在背景存檔。** `addDoc`、`updDoc`、`delDoc`、寫日記、上傳照片都是先把資料放進畫面（使用者按下去馬上看到結果），再用 `commit()` 寫進 Firestore。`commit()` 最多等 2.5 秒（照片 5 秒），沒等到就先放行，資料留在本機佇列繼續同步，並提示「已先存在手機」。真的被伺服器拒絕時，會把剛加的東西從畫面拿掉、把使用者打的字放回表單，並提示沒存到。

## 五、做過的決定和原因

- **只用四個集合、其他塞進 `done`**：每開一個新集合，使用者就要自己去 Firebase 改規則，他不熟，所以盡量不改規則。
- **XP 要兩個人都完成才加，而且不倒扣**：使用者要的是「一起做」，不是比賽。
- **抽題每天輪流、每月換主題**：隔天輪流是用日期算的（`turnOf`），不存資料。題庫在 `questions.json`，寫到 2028 年 10 月，每月題數不少於當月天數。
- **照片存成 Firestore 文件裡的 data URL**：這樣不用另外開通和設定 Firebase Storage。代價是一份文件最多 1 MB，所以上傳前一定壓縮。
- **換照片不直接蓋掉**：舊的複製到垃圾桶（`archivePhoto`），復原時跟現在那張對調。
- **程式拆成 `index.html`、`style.css`、`app.js` 三個檔（＋回憶冊 `book.js`）**，`app.js` 用 Prettier（寬度 120）排版。不要再拆。唯一的建置是 `tools/build.mjs` 用 esbuild 壓縮成 `app.min.js`、`style.min.css`（網站載入的是壓縮版），不要再加其他建置工具或框架。
- **Gemini CLI 已經不能用個人帳號登入**，所以改用 Antigravity CLI。
- **震動**：網頁只能控制震多久，不能控制力道，所以「強度」是震動長短。Samsung 在**靜音模式**下會擋掉所有震動，網站沒辦法繞過；使用者說沒震動時，先請他按設定裡的「測試震動」看診斷文字。iPhone 的 Safari 不支援 `navigator.vibrate`，只能用 iOS 18 的開關元件，而且只在點擊或手指放開的當下有效。
- **寫日記的表單不放照片欄位**（使用者要求精簡），照片是寫完後在那篇日記按「加照片」。
- **想做的事不能自己打勾**：使用者要「先約會，願望才能實現」，所以只有約會「變成回憶」時才會完成。
- **想做的事記下來時不用選分類**：之後在清單上慢慢點；分類只有想吃、想去、想做三種（「其他」使用者覺得不需要）。

- 縮圖一律切照片正中間（`object-fit:cover`），不自動找重點：試過依顏色找主角，但使用者說他們拍照都把重點放在中間，切正中間最好預測、兩支手機一樣。（真正的問題是今天的照片大卡片沒有切正中間，已修。）
- 網站載入壓縮版 `app.min.js`／`style.min.css`，原始檔才是要改的（見第十節）。
- 推播的時間（00:00、09:00、21～23 點）都由 Apps Script 觸發，不用 GitHub 的 schedule。

## 六、已知的限制和還沒做的事

- **推播郵差只能轉發到推播服務**：手機推播透過免費的 Google Apps Script（專案「戀愛基地 通知」）轉發，iPhone 要先加到主畫面才收得到。`GAS_PUSH_CODE` 裡的 `PUSH_HOSTS` 白名單只允許 Google（FCM）、Apple、Mozilla、Microsoft 的推播網址，因為郵差網址公開在 GitHub 上，沒有白名單別人可以拿它當免費轉發站。改了 `GAS_PUSH_CODE` 之後，使用者要自己到 Apps Script 重新部署「新版本」才會生效。
- `diary` 和 `done` 每次都整包載入。靠 Firestore 的離線快取所以不慢（用兩年份的假資料測過，切換頁面仍很順），更多年之後可能要分批。
- 照片存在 Firestore 文件裡，免費方案總共 1 GB，估計 2029 年左右用滿；每月 1 號會自動檢查並在超過 700 MB 時推播。
- 名字 `寒冰`、`夏夏` 是寫死的（`NAMES`），不支援第三個人。
- **網頁做不到的（使用者問過）**：自動打開下載的檔案（行事曆 .ics 要自己點）、從網頁直接開三星日曆的新增畫面、iPhone 的 `navigator.vibrate`（只能用 iOS 18 開關元件的小震動）、桌面小工具（要做真的 App，試做過，使用者覺得太麻煩取消）。
- 下拉重新整理只在「加到主畫面」打開時有；一般瀏覽器分頁裡用瀏覽器自己的下拉。
- 第一次切到「日記」「更多」仍會有一點點排版成本（4 倍降速約 60～75ms，v329 已經從 180ms 降下來）。

## 七、自動化（GitHub Actions）

### 每次推送：`.github/workflows/check.yml`

- `tools/check.js`：`app.js` 語法、`questions.json` 格式和題數、版本號一致、排版、`index.html` 的 id 沒有重複，還有下面三項把關：
  - **暗號不能進 repo**：掃 repo 裡每個檔案，像真暗號（8～64 個英數、- 或 _）又不是 `test-` 開頭的寫法就擋（`love-base-room`、`ROOM`、`rooms/…/`、Apps Script 的 `ROOM_CODE`、工作流程裡寫死、印到紀錄裡）。在 GitHub 上跑時還會拿 Secret `ROOM_CODE` 的真暗號逐檔比對，只列檔名。測試請用 `test-` 開頭的假暗號。
  - **使用者的字要先 `esc()`**（`tools/esc-check.js`）：會變成 HTML 的樣板字串裡，`x.cap`、`x.say`、`x.text`、`x.by`… 沒包在 `esc()`／`escLink()`／`byChip()` 裡就擋；只拿來判斷的（`x.cap ? …`、`x.by === me`）不算。確定安全但被誤判：那一行加 `// esc-ok: 原因`。`nameOf()` 不會 esc，要自己包。
  - **沒在用的樣式和函式**：`style.css` 的 class 在 `app.js`／`index.html` 找不到、`app.js` 最外層的函式／變數只出現一次就擋。程式組出來的 class（`"d-" + x`、`` `d-${x}` ``）會自動認前綴。被擋時通常是真的該刪；如果是新寫法組 class，用上面那種「前綴-」寫法就認得到。
- `tools/test/browser-test.mjs`：用 `tools/test/fake-firebase.js`（假的 Firestore，資料只在記憶體）在模擬手機上跑網站：11 頁在深色 390px、淺色 390px、淺色 360px 都不能有程式錯誤或左右超出；寫日記、記下想做的事並之後分類、開約會（「＋ 新約會」展開、從想做的事排進去、照時間排、點一站才出現編輯、Google 地圖 📍 和路線、月曆、今天頁、變成回憶、還沒結束）、刪除復原、月曆今天的格子、幸福指數曲線、下載一個月的照片壓縮檔；每一頁的介面文字不能有表情符號或 ✓✕‹›↑↓ 這種字型符號（回應和使用者寫的內容除外），也不能把圖示的程式碼當字顯示出來；開場動畫一天一次、用 #today 打開不亂跳、對方新東西提醒、今天的照片切換不重畫、寫完日記的回饋、左右滑換頁跟手；最後用 `tools/test/fixtures/` 的真實大小照片（420 縮圖、1280 大圖）加上很長的網址和沒空格的字，在 3 倍密度的 412px／360px 手機上把每一頁看一遍：照片不能糊（圖的像素至少要有顯示大小×螢幕密度的 60%，大圖也算）、字不能跑出框、看得到的東西和文字都不能超出螢幕右邊（html 有 `overflow-x:clip`，撐寬的內容會被直接切掉而不是出現捲軸，所以要逐個量元素和文字的位置；不要改回量 `body.scrollWidth`，WebKit 會把已經切掉的部分和動畫中的舊寬度算進去，在 iPhone 測試上誤報）。暗號用 `test-only-123`，不會碰到真的資料。
- 同一套測試跑兩次：Chromium（`browser-test`，跟 Android Chrome 一樣）和 WebKit（`browser-test-iphone`，跟 iPhone Safari 一樣，`BROWSER=webkit`）。WebKit 不能模擬觸控，左右滑那項會自動略過。
- GitHub 上那筆提交出現紅色叉叉就是沒過，點進去看是哪一項。

### 每天 00:00：`.github/workflows/remind.yml`

- 台灣時間 00:00:20 由 Google Apps Script 準時觸發（見下面兩點；GitHub 自己的排程太不準已經拿掉，`remind.yml` 只剩 `workflow_dispatch`；每種提醒都有 `x~remind~…` 記號，同一則不會發兩次）跑 `tools/remind.mjs`，用執行當下的台灣日期當「今天」，直接推播給 `done` 裡的 `x~push~s_*` 裝置（用 `x~push~cfg` 的 VAPID 金鑰，不經過 Apps Script）：
  - 今天是週年、里程碑、生日、七夕或每月紀念日 → 兩個人，記錄 `x~remind~day-日期`。（前一天打開網站時，網站自己會推「明天是…」，那則記錄是 `x~remind~日期`，兩則不衝突。）
  - 今天有約會（`x~dates~` 還沒變成回憶的）→ 兩個人，內容是名稱和前幾站行程，記錄 `x~remind~planday-日期`（網站前一天的「明天要約會」是 `plan-日期`）。舊資料的願望約定日期也還認得。
  - 今天輪到誰抽題（跟 `app.js` 的 `turnOf()` 一樣隔天輪）而且還沒抽（`x~rounds~` 裡沒有今天的）→ **只推給輪到的那個人**的裝置（看 `x~push~` 的 `by`），記錄 `x~remind~draw-日期`。
  - 到期的時光膠囊 → 兩個人，記錄 `x~remind~cap-膠囊id`。
- **早上 09:00（`slot=morning`）**：跟網站「那年的今天」同規則（一年前以上的同一天、一個月前的同一天），有日記或照片就推給兩個人，標題「📷 一個月前的今天（11/1）」，點了開 `#otd`（`openFor("otd")` 打開那年的今天浮動卡片），記錄 `x~remind~otd-日期`。
- **晚上 21:00／22:00／23:00（`slot=eve21/eve22/eve23`）**：今天還沒寫日記（只傳了照片也照樣提醒，內容改成「照片傳了，再寫幾句日記吧」；12/1～24 多一句聖誕樹），而且設定的時間是這個時段的人，只推給他自己（對方已經寫了就說「換你囉」），記錄 `x~remind~eve-名字-日期`。每個人在設定 →「手機推播通知」裡選「晚上提醒我寫日記」：不要／21:00／22:00／23:00，存在 `x~prefs~名字` 的 `eve`（沒設定＝21）。
- 時段由 `workflow_dispatch` 的 `inputs.slot` 傳進來（環境變數 `SLOT`，預設 midnight）；`remind.mjs` 開頭不是 midnight 就只做那個時段然後結束。這兩個時段會另外讀 `diary`、`photos` 兩個集合（只拿 date/by/trashed 和幾個文字欄位）。
- 每天 00:00 那次最後會刪掉 40 天前的 `x~remind~` 記號（`cap-膠囊id` 永遠保留，不然到期提醒會重發），並在紀錄印出 `done` 的筆數和各種類幾筆，可以從 Actions 的紀錄看資料有沒有長太快（網站每次打開都要讀整個 `done`，筆數越多越慢、越吃 Firebase 每天 5 萬次讀取的免費額度）。
- 每月 1 號同一支程式會讀完 `pics` 的原圖算空間（REST 加 `mask.fieldPaths=img`），超過 `WARN_MB`（從 `app.js` 的備份程式碼讀，現在是 700）就推播，並寫一筆 `x~remind~space-YYYY-MM`。讀原圖一次最多約 1 GB 流量，所以一個月只做一次；本機測試可設 `FORCE_SPACE=1`。
- 暗號放在 GitHub 的 **Secret `ROOM_CODE`**（Settings → Secrets and variables → Actions），沒設定時會直接略過。不能寫進程式或印到紀錄。
- 判斷規則要和 `app.js` 的 `specialOf()` 一致；`LOVE_START`、`MILE_DAYS`、`NAMES` 是直接從 `app.js` 讀的。改了 `specialOf()` 的規則，`remind.mjs` 也要一起改。
- 要手動測試：GitHub 的 Actions 頁籤 →「每天 00:00 提醒」→ Run workflow（已經發過的不會重發）。
- **唯一的觸發來源是 Google Apps Script**：GitHub 自己的排程常晚好幾個小時（2026-11-30 那次 06:56 才跑），所以「戀愛基地 通知」專案裡另外有 `midnight.gs`（程式碼備份在 `tools/gas/midnight.gs`）：每天台灣時間 00:00:20、09:00、21:00、22:00、23:00（`SLOTS`：`kickRemind`／`kickMorning`／`kickEve21`／`kickEve22`／`kickEve23`）各用一次性的時間觸發器呼叫 GitHub API 的 `workflow_dispatch` 跑 `remind.yml`（帶 `inputs.slot`），跑完再排下一天；另有每天中午的 `ensureNext` 檢查哪個時段沒排好就補排。**改了 `midnight.gs` 之後要把整份貼到 Apps Script、再執行一次 `setup`** 才會生效。GitHub 原本的 cron 已經拿掉（使用者覺得不靠譜），不要加回去。Apps Script 沒跑時當天就不會有 00:00 提醒，網站前一天自己推的「明天是…」不受影響。
- GitHub 金鑰（fine-grained token，只開 `love-base` 的 Actions 讀寫、不會過期）放在 Apps Script 的「專案設定 → 指令碼屬性」`GH_TOKEN`，不能寫進程式或 repo。金鑰失效時：GitHub 重新產生一把同樣權限的，貼回 `GH_TOKEN` 即可。要測試：Apps Script 選 `kickRemind` 按執行，記錄出現「GitHub 回應 204」就是成功。

## 八、怎麼測試

- 直接用瀏覽器打開 `index.html`，**用測試暗號**（例如 `test-only-123`），不要用真的暗號。
- 自動手機測試在本機跑：`npm i --no-save playwright && npx playwright install chromium && node tools/test/browser-test.mjs`。
- 改到資料讀寫時，可以在 `fake-firebase.js` 的 `set` 裡加延遲或丟出錯誤，模擬網路慢和伺服器拒絕，確認畫面先更新、失敗時會還原。
- 推送前至少確認：`node tools/build.mjs`、`node tools/check.js`、`node tools/test/browser-test.mjs` 全部通過。
- 測下拉／滑動這種手勢：Playwright 開 CDP session，`Input.dispatchTouchEvent`（touchStart → 多個 touchMove → touchEnd）模擬手指，每一步之間等 16ms；手指要一直往同一個方向移動，倒回去頁面會捲動、下拉會被取消。下拉要先 `window.__ptrForce=1`（不然只在加到主畫面時才有）；新版本提示可以呼叫 `window.__showUpdate()`，`window.__noReload=1` 讓它不要真的重新載入。
- 卡頓要量「每格間隔」：在頁面裡用 `requestAnimationFrame` 記每格時間，數超過 34ms 的格數；CPU 降速 4 倍。量不出原因時用 CDP `Tracing`（`devtools.timeline`）看是 `RasterTask`（重畫）、`UpdateLayoutTree`（樣式）還是 `Layout` 變多，再一個一個關掉嫌疑犯比較（v317 就是這樣找到背景光暈）。數字每次會飄，要跑兩三次比平均。
- 效能：用 Playwright 開 CDP 的 `Emulation.setCPUThrottlingRate`（4 倍，模擬中階手機）量切分頁和打開網站；閒置耗電用 `browser.startTracing` 錄 3 秒，數 `Paint` 次數，每一頁閒置時應該是 0（v238 量過：切分頁都在 60ms 內、閒置 0 次重畫、來回切頁和開關浮動卡片 28 輪記憶體不會增加）。
- 自己寫的亂點測試會回報「被擋住點不到」：如果按鈕在收起來的 `<details>` 裡，或是清單往左滑才出現的按鈕（`.swipe` 後面），那是正常的；回憶書的「列印」會開系統列印畫面，測試環境看不到反應也是正常的。
- 每月回顧、一週前的今天、扭蛋機、時光膠囊、禮物點子都在功能表（`#menuBtn`）裡，測試要先開功能表再點 `#monthRecapBtn`／`#otdBtn`／`#gachaBtn`／`#capBtn`／`#giftBtn`；「想你」是今天頁右下角的 `#missBtn`（按住 0.5 秒才打開 `#hugPop`）；照片燈箱要從照片牆點進去才有左右切換（直接呼叫 `openPhoto(id)` 沒給清單時只有一張）。

## 九、介面設計規則（使用者一路調出來的，新功能照這些做）

### 圖示

- **介面上的圖示一律用自己的線條圖示**（Tabler Icons 的路徑，MIT），不要直接寫表情符號，也不要拿 ✓ ✕ ‹ › ↑ ↓ 這種字型符號當圖示。程式裡用 `ico("名稱")`，名稱在 `ICONS`；新圖示從 Tabler 複製路徑加進 `ICONS`。每個圖示的線條只放一次（頁面上隱藏的 `<symbol id="i-名稱">`），`ico()` 用 `<use>` 指過去。
- 放了 `ico()` 的地方要用 `innerHTML`，用 `textContent` 會把圖示的程式碼當成字顯示出來（測試會擋）。
- `toast()`、提醒卡 `setNudge()`、待辦、你不在時清單會自動用 `emoIco()` 把文字裡的表情符號換成線條圖示，所以那些地方寫表情符號也可以；其他地方請直接用 `ico()`。
- 可以展開的區塊和待辦右邊的箭頭是 CSS mask 畫的線條箭頭。上方同步狀態的圓點是 `.sync-dot`。
- **標題、可展開區塊的名稱、欄位名稱只放文字**（使用者說分類不用圖示）。例外：「想一起做的事」標題前面的燈泡是使用者指定的；「在一起第幾天」前面不放圖示，讓數字最顯眼。
- 保留表情符號的地方：手機推播通知的文字（手機通知只能顯示文字，`sw.js` 的 `pushLook` 會把標題頭尾的表情符號拿掉並依類型選通知圖示 `icons/n-*.png`，所以送推播時照舊在標題前寫表情符號）、使用者自己寫的內容、稱號以外的備份檔和備份信。
- 設定頁每一列前面是 iOS 設定那種彩色小方塊＋白色圖示（`.set-ic`，`--ic` 指定顏色，用 `<i>` 不要用 `<span>`，summary 裡的 span 會被推到右邊）。
- 底部選單和電腦版側邊選單（`#tabBar`、`#sideNav`，兩份都要改）是線條圖示，選中時變主色、線條變粗。
- 稱號：`TITLES` 每項 `[XP, 名稱, 圖示名, 顏色]`，`titleBadge()` 畫彩色方塊；解鎖的每個圖示有自己的小動畫（`.ti-圖示名`）再加一道光掃過，沒解鎖的是同色淡底、只把字變淡。
- 一直重複的動畫（`infinite`）只能動 `transform`、`opacity`、`filter`：這三種交給 GPU，閒置時畫面不用重畫；直接動 `stroke`、`color`、`background` 會讓整頁每秒重畫上百次、很耗電（v238 冰塊和葉子頭像的變色就是這樣改成 `filter` 的）。
- 兩個人的身分圖示 `avatar()`：寒冰是冰藍色冰塊（浮起、反光動畫），夏夏是綠色葉子（夏夏喜歡流動感：搖擺、顏色流動）。反光和顏色流動用 `filter`（`brightness`、`hue-rotate`）做，不要改回直接動線條顏色。
- App 圖示是使用者選的 B 款：粉紅漸層底＋兩顆白色線條愛心（`tools/make-icons.mjs` 的 `app()`）。manifest 的 `background_color`／`theme_color` 是深色 `#0d0811`：這個顏色只在 Android 從桌面打開時的系統開屏用到（iPhone 不用），而且只能設一個顏色，不能分深淺色；用 Android 的寒冰手機是深色模式，所以用深色，打開時才不會先閃一下淺粉。
- App 圖示、通知圖示、狀態列小圖示都是圖片，用 `node tools/make-icons.mjs`（要 playwright）重新產生。Android 開 App 時的開屏是系統用 manifest 圖示加背景色畫的。

### 字型

- 使用者要字型圓潤。大數字（在一起天數、XP、連續天數、膠囊倒數）用 `.num`：Fredoka 600，從 Google Fonts 只下載數字和 `XP+/%` 這幾個字（`text=` 參數），等寬數字。
- 內文 `--f-body` 第一個是 `ui-rounded`：iPhone／Mac 的 Safari 會用 SF Pro Rounded，英文和數字變圓；Android 不支援就照下一個字型。中文用 jf 粉圓（Google Fonts 的 `Huninn`，排在 `ui-rounded` 後面：iPhone 英數字是 SF Pro Rounded、中文是粉圓；Android 英數字和中文都是粉圓）。Google Fonts 把字切成 111 份，手機只下載畫面上用到的（今天頁第一次約 450KB），存在 `love-base-fonts-1` 快取。粉圓只有一種粗細，標題和按鈕的粗體是瀏覽器模擬的，看起來沒問題；載入前先顯示系統字型（`display=swap`）。
- 小數字（月曆生日列的天數、待辦的 0/2、稱號清單的 XP）不用 Fredoka，縮小後太粗太擠；改用內文字型、粗細 800。
- 測試環境連不到 Google Fonts，截圖裡的數字會是別的字型；要看真的效果，先把 Fredoka 的 woff2 用 `page.route` 接上。

### 深色和淺色

- 顏色都用 CSS 變數。主題有三個區塊：淺色 `:root`、系統深色 `@media (prefers-color-scheme: dark)`、手動深色 `:root[data-theme="dark"]`，**改顏色變數三個都要改**。
- 有顏色的圖示也有深淺兩套：`--ice`、`--leaf`、`--cat-eat`、`--cat-go`、`--cat-do`（淺色深一點、飽和一點才看得清楚，深色亮一點），`--ic-tint`、`--lock-k`（沒解鎖稱號的淡底和線條深淺），`--badge-depth`、`--badge-k`（色塊在深色發自己顏色的光、淺色是柔和陰影）。
- 每次改外觀都要在深色和淺色各看一次。
- 使用者喜歡淺色的乾淨感，深色也照這個方向：卡片是均勻、接近不透明的深梅色（`--glass-bg`），反光邊很淡（`--glass-rim`），外框淡（`--line`），沒有粉紅光暈。不要把深色調回很透明、很亮的玻璃感。

### 動畫

- 動畫要輕，不要搶注意力；手機開「減少動態效果」時全部停（全站規則加上各動畫自己的 `prefers-reduced-motion`）。
- 量版面的測試會先把動畫關掉再量，WebKit 在動畫中回報的寬度不準。

### 版面

- 日期不要直接顯示 `2026-12-01` 這種格式：畫面上用 `shortDate()`（今年寫「12/1」，其他年寫「2026/12/1」），要星期的用「12/1（二）」；回憶書的日期範圍用 `fullDate()`（一律寫年份，印出來以後也看得懂）；只有下載的備份檔保留完整格式。
- 連續簽到 0 天時數字和火焰是淡灰色（`.stk-n.zero`），不要用亮色強調斷掉了。
- 中文換行：短提示（`.nudge-t`）和空白狀態（`.empty`）用 `text-wrap:balance` 加 `word-break:keep-all`，只在標點和空格換行，不會剩一個字掉到下一行，也不會把「日記」拆成兩半。
- 360 寬的手機（三星多數是這個寬度）也要一排放得下：月度回顧維持四格（330 以下才兩格）、想做的事的分類按鈕在 380 以下縮小內距。
- 照片下載／分享：`photoFile()` 會把最近 4 張的檔案記著（`photoFiles`），先下載再分享不用重抓；抓和存 Google 雲端原圖都在背景執行緒做（`origGetBg`／`origPutBg`，同一個 Web Worker `ORIG_WORKER`），畫面不會卡；按鈕忙的時候用 `busyBtn()` 把圖示換成轉圈（文字不變，換字會讓按鈕變寬、整排跳位置）。打開網站、回到網站、打開大圖時 `origWarm()` 先 ping 叫醒 Google 的程式（4 分鐘一次）；停在同一張大圖 0.6 秒，`scheduleOrigPrefetch()` 就在背景先抓原圖（省數據或行動網路不先抓；雲端沒抓到原圖就不記著壓小版）。iPhone 按下去太久才叫分享選單會被擋（NotAllowedError），這時跳出提示附「分享」按鈕再點一次。
- 對方新傳的原圖：打開網站或回到網站 8 秒後，`prefetchPartnerOrigs()` 在背景把對方最近 7 天、最多 6 張的原圖抓到手機裡（一張一張抓、在背景執行緒，10 分鐘最多一次；省數據、確定是行動網路、網站在背景時不抓），點開對方照片按下載就是馬上好。背景抓和按下載同一張時共用 `origInflight` 的請求；看大圖或自己在下載時背景先停（關掉大圖後接著抓）；自己按的下載最多等 45 秒，雲端沒回就先給網站上的版本（不記著，下次再試原圖）。
- 下載過的原圖、自己上傳成功的原圖都存在 `love-base-orig-1` 快取（最多 30 張，`origKept`／`origKeep`），同一張再下載或分享不用再跟雲端要；自己的照片因為上傳時就存了，下載是馬上好。
- Google Fonts 的字型放在 Service Worker 的 `love-base-fonts-1` 快取。Service Worker 更新時只清 `love-base-v數字` 這種舊程式快取，字型和原圖快取都保留。
- 慶祝畫面 `celebrate({icon, title, sub, btn, act, tone, color})`：全螢幕撒彩帶（`confettiBurst`）＋中間卡片彈出，好幾個會排隊，開場動畫還在播時會等。用在：升到新稱號（`checkTitleUp`，`love-base-title-seen` 記這台手機看過的最高稱號，第一次打開只記下不慶祝）、特別的日子（`maybeDayParty`，用月曆的 `specialOf()` 判斷週年／生日／紀念日／滿月／七夕，`love-base-party-day` 一天一次，那天首頁卡片 `.party-day` 會發光）。
- 週年回顧（`openRecap(第幾年)`，`#recap`）：像限時動態一頁一頁滑，`recapData()` 算資料、`recapPages()` 組每一頁（封面、數字、最幸福的一天、最常吃的、最常按的表情和心情、最好笑的一刻和一題抽題、完成的心願、照片拼貼），沒資料的頁自動跳過。每頁 6.5 秒，點右邊下一頁、左邊上一頁、按住暫停、往下滑或返回鍵結束。入口：回憶書年度總結封面下的「播放這一年的回顧」、週年那天的慶祝畫面。「最常吃的」同一天兩個人都寫同一樣只算一次。
- 沒網路也能看最近的照片：最近 40 張的大圖存在 `love-base-pics-1` 快取（`picKeep`／`picKept`／`picKeepTrim`），看過的順便存，打開網站 20 秒後在背景補齊（省數據、行動網路不補）；沒網路時 `fetchPicImg` 先從這裡拿。
- 照片牆上面有篩選（`phFilter`：全部／我的／對方的／有一句話）和輪播按鈕 `#phPlay`。輪播（`startShow`／`showGo`／`stopShow`，`#slideshow`）照篩選從最舊播到最新，每張 4.6 秒淡入淡出加慢慢放大，按 ▷ 時照篩選列上「畫面亮的那一個」播（手指滑動切換篩選時，亮起來比真正切換早一點）；操作跟 IG 限時動態一樣：點右邊下一張、點左邊三分之一上一張、按住暫停放開繼續、左右滑換張、往下滑或返回鍵結束（`pushState({show:1})`），切到背景會自動暫停；照片放在上下兩條字中間，說明不疊在照片上。
- 今天的心情下面一排快速選（`MOODS`、`#moodChips`）：點了用「、」接進輸入框，再點拿掉；程式改輸入框的值之後要呼叫 `syncMoodChips()`。
- 約會提醒（`renderPlanNudge`）三種：明天有約會、今天有約會且傍晚 6 點後（提醒傳照片、變成回憶）、過了日期還沒變成回憶；點了捲到那張約會卡（`scrollToDate`）。
- 照片牆往下滑快到底（800px 內）就自動載入更早的 30 張（`loadMorePhotos`，IntersectionObserver 看 `#wallMore`）；載完內容還不夠長時會接著再載。`#wallMore` 按鈕留著當備用。照片牆一天一組比對（`wallDayHtml`，每組有 `data-day`）：沒變的日期整組留著，只重畫新的或有變動的那天，載入更多時前面的照片不會重新解碼。
- 鍵盤相關有兩個 class：`kb-open` 是點到輸入框就加（電腦也會，只拿來藏底部選單）；`kb-up` 是真的偵測到鍵盤（高度 > 60px）才加，移版面（浮動卡片、大圖、暗號畫面）一律用 `kb-up`，電腦上點輸入框版面才不會跳。
- 手機鍵盤是蓋在畫面上的（網頁本身不變矮）：`visualViewport` 算出鍵盤高度放進 `--kb`，手機版浮動卡片 `padding-bottom:var(--kb)` 停在鍵盤上面、跟著變矮；在卡片裡點輸入框，350ms 後把卡片捲到看得到這一格和送出按鈕（兩個放不下時只顧輸入框）。照片大圖（`.lightbox`）也一樣用 `--kb` 往上縮，「寫一句話」的輸入框不會被鍵盤蓋住；輸入暗號的畫面（`.gate`）也是，鍵盤跳出時縮到鍵盤上面、可以捲。
- 提示訊息（`#toast`）的 z-index 是 55，要比浮動卡片（35）、照片大圖（40）都高，不然在卡片裡跳出的「復原」「再試一次」會被蓋住按不到。
- 提示訊息（`#toast`）寬度跟著內容（`width:max-content`）：用 left:50% 置中時瀏覽器只給半個螢幕寬，不加的話短訊息也會換行、圖示掉到下一行。
- 離線時標題下的狀態只寫「離線中」，說明交給最上面的黃色離線橫條。
- 日記裡的連結只顯示「網站/開頭…」（`linkLabel()`，最多 30 字），點下去還是完整網址。
- 摘要（每週回顧的「這週的你們」、回憶書的引言）裡的文字先過 `briefText()`：網址換成「instagram.com 的連結」，不然一長串網址會撐成好幾行。
- 今天的照片上傳是 `uploadDayPhotos(files, date)`；伺服器沒存成功時 `settlePhotos(items, errMsg, retry)` 會在提示上放「再試一次」，用同一批檔案（`item._file`）重傳，不用重新選照片（權限不對時不給重試）。
- 提示訊息的按鈕可以帶圖示：`toast(文字, 毫秒, { label, icon, fn })`，例如刪除後的「復原」用 `undo` 圖示。

- 數字（`.num`、XP、在一起第幾天、開場）用 Fredoka 600 圓體（`--f-display`，兩支手機一樣），從 Google Fonts 只下載數字和 XP 幾個字。不要改回 Android 系統字或 Nunito（使用者覺得很醜，是從對照圖挑的 Fredoka）。
- 開場動畫（`#splash`）：兩顆霓虹線條愛心（跟 App 圖示一樣）先一筆畫出來再一起跳一下，整段約 1.2 秒（`splashOut`），`boot-in` 的卡片進場延遲配合往後挪；`app.js` 在 1.55 秒拿掉開場。
- 進度條（`.bar`，XP 那條）是 iOS 風格：6px 細、圓頭、淡淡的底、單一主色，不要漸層和反光。

- body 有 `overflow-wrap:anywhere`：長網址、一串表情符號或沒空格的字一律可以換行，新卡片不用自己設，不要拿掉。
- 約會卡：左上 `.dc-day` 日曆頁（透明的日期選擇器蓋在上面），行程是 `.tl` 時間軸，刪除約會收在 ⋯（`.dc-menu`），想做的事是可橫滑的膠囊 `.dc-ideas`。
- 時間、日期膠囊都用「透明的選擇器蓋在膠囊上」，點膠囊就跳出手機原生的選擇器（不用 `showPicker`，舊 iPhone 也能用）。
- 清單的刪除照 iPhone：手機往左滑露出紅色「刪除」（`bindSwipeRows`、`.swipe`／`.swipe-del`，左右滑換頁會跳過 `.swipe`）；電腦（`hover:hover and pointer:fine`）沒有滑動手勢，滑鼠移到那一筆上才出現垃圾桶圖示（`.wish-del`）。刪掉的都進垃圾桶可以復原，所以滑開後按一次就刪。
- 分段切換鈕（`.filter`）的滑鼠拖曳要等真的拖動超過 4px 才 `setPointerCapture`，一按下就抓住的話電腦上點按鈕會沒反應（測試第 12 項會抓）。
- 「看這一天／看那天」一律不跳到月曆，用 `openDay(日期)` 在畫面正中間跳出那一天（`dayDetailHtml` 跟月曆下面共用）。今天頁只有一顆「功能表」（`#menuPop`，2×2 彩色圖示格子：每月回顧、一週前的今天、抽一個回憶、時光膠囊；「想你」在右下角的圓按鈕），點一格就關掉功能表再打開那個功能；後三個也都是浮動卡片（`.pop-wrap`／`openPop`／`closePop`，點外面、✕、Esc 關掉；`openFor` 換頁時會先全部關掉；z-index 在照片大圖之下，卡片裡點照片看大圖、關掉會回到卡片）。通知連結（`#calendar:日期`、`#capsule`）照舊可以用。
- 浮動卡片在手機（寬 ≤ 720px）是從底部滑上來的卡片，上面有小把手，卡片捲到最上面時往下拉夠遠（或拉得快）就關掉；電腦維持在正中間。打開時會 `pushState({pop:1})`，所以 Android 返回鍵只會關卡片；從功能表換到另一張卡片不會多記一筆。照片大圖按「看這一天」要等大圖那一筆退掉之後才打開那一天。
- 資料還沒到之前（`<html>` 還沒有 `.ready`）各清單顯示發亮的灰色佔位卡，不顯示「還沒有照片／日記」，稱號和 XP 也先藏起來；資料到了、連不上 10 秒、沒設定伺服器、要輸入暗號時都會加上 `.ready`。
- 空白狀態（`.empty`）依所在的區塊配一張 64×64 的線條插圖（CSS `mask`，在 style.css 最後面），新的清單要配圖就把容器 id 加進那幾條規則。
- 載入完成閒下來時會先在背景把日記頁畫好（`prerenderIdle`），第一次切過去不會頓。
- 量過：app.js 編譯只要約 12ms（CPU 降速 4 倍），啟動慢在畫畫面而不是檔案大小，所以沒有拆檔；要拆的話效益很小、風險高。
- 每頁頂端不放說明文字（使用者覺得擠）；標題下直接是內容。
- 日記卡的編輯／刪除收在右上角「⋯」（`data-emore`，展開 `.entry-menu`），卡片最下面只有「加照片」時才有那一行；「⋯」不要用超過 3px 的負邊距（測試會當成字跑出框）。
- 連續天數卡：左邊「連續 N 天」大數字、右邊這週一到週日的小圓點（還沒到的日子淡淡的）（兩個人都打卡＝填滿、今天只有一個人＝半滿），其他資訊小字放下面。
- 週年和生日倒數是同一行的三顆小膠囊（「週年 339 天」「我 104 天」「夏夏 214 天」，完整說法放 title／aria-label），字和留白用 clamp 跟著螢幕縮，360px 也要排在同一行。
- 幸福指數的分數放在「今天的幸福指數」右邊（還沒打是淡淡的「— / 10」）；統計格子是 0 的會調淡（`.stat.zero`）。
- 寫日記表單只先顯示心情、想記下的事、星星；日期和吃了什麼收在「多寫一點」（`#dMore`，`syncDiaryMore` 在編輯舊日記、日期不是今天或已填吃了什麼時自動展開）。
- 今天頁的連續天數和「今天還差什麼」在同一張 `.day-card` 裡。
- 今天頁的提醒（`setNudge`）一則一整行，點整行前往；「之後再說」往左滑（共用 `bindSwipeRows`，卡片用 `.swipe-card`），電腦上滑鼠移過去才出現 ✕。
- 表情圖示在按鈕上只有 21px：元素之間要留空隙（眼淚放臉的外側、星光離開星星），按過的狀態不要再加粗線條；改了就用全部表情的對照圖在 20px 檢查有沒有黏在一起。

## 十、2026-12 加的功能（依功能整理；每一次改了什麼看 `git log`，版本號看 `sw.js` 第 2 行）

### 建置
- **網站用壓縮版**：`index.html`、`sw.js` 載入 `app.min.js`、`style.min.css`，由 `node tools/build.mjs`（esbuild）從 `app.js`、`style.css` 產生。**改完原始檔一定要執行 `node tools/build.mjs`**；`tools/check.js` 比對壓縮版開頭的 `src:指紋`，忘了就不會過。不要直接改 .min 檔。
- App 圖示、通知圖示、捷徑圖示（`icons/s-*.png`）、Android 主題單色圖示（`icon-mono.png`）、iPhone 啟動畫面（`splash/寬x高@倍率(-d).jpg`，淺色深色各 12 個尺寸，跟開場動畫同背景）都由 `tools/make-icons.mjs` 產生，它也會印出 `<link rel="apple-touch-startup-image">`。

### 今天頁
- 功能表五格都是浮動卡片：每月回顧（`#monthRecapBtn`）、一週前的今天（`renderOnThisDay`）、抽一個回憶（`drawGacha`）、時光膠囊（`renderCapsules`）、禮物點子（`#giftBtn`）。
- **想你**（資料是 `hugs`）：右下角圓按鈕 `.miss-fab#missBtn`，只在今天頁、鍵盤和開場動畫時不出現。按一下 `sendMiss` 送出（1.5 秒內連按只飄愛心）；還沒被抱回來再按就是同一筆 `n` +1、`days[日期]` +1；0.9 秒內連按 3 下＝超級想你（`sendSuper`，`sup` +1）；按住 0.5 秒打開 `#hugPop` 多寫一句。對方在想你時按鈕變藍（`.incoming`），點了就是 `hugBack`。已經說了、等對方時外面一圈光（`.waiting`）、次數 `#missN`。對方打開時 `missFloat` 飄小愛心，`sup` 變多就滿版大愛心雨；被抱回來時 `heartRain`。一次性的動畫都用 `whenFree(fn)` 等開場動畫、慶祝卡片結束。
- 想你紀錄：`missDays()`／`missCount(從, 到)`；月曆的「想你」點點（`.d-miss`）和那天的「夏夏想寒冰 2 次」、想你卡片下的這個月次數、回顧的「N 次 某某說想你」、「你不在時」的「想了你 N 次」。
- 今天兩個人都完成：火焰跳、數字從昨天數到今天、彩帶（一天一次）；連續天數卡片內容沒變就不重畫，慶祝不會被洗掉。
- 點「在一起第 N 天」：`annivTap()` 輪流說小知識。
- 「你不在時」（`renderAway`）也列照片回應和想你次數。
- 禮物點子：`x~gifts~`，**網站只顯示自己寫的，但資料在共用資料庫、備份檔裡也有，不是加密**。刪除不進垃圾桶（垃圾桶兩個人都看得到），用 `giftDel` 直接刪、可復原。對方生日或週年前 7 天、有還沒送的點子時出現 `giftNudge`（點了打開卡片，要 `stopPropagation`，不然換頁的連結處理會把卡片關掉）。

### 照片
- 今天的照片大卡片：照片 `position:absolute;inset:0` 鋪滿才會真的切正中間（卡片高度是 `aspect-ratio` 算的，`height:100%` 對它沒效）；直的照片（高比寬多 10%）卡片改 4:5（`.tall`，記在 `phTall`）。
- 照片牆日期標題黏在上面（sticky 膠囊）；縮圖右上角回應數（`.ph-rc`，`photoReplies(id)`）。
- 大圖：左右滑時旁邊那張 `.peek` 跟著手指；打開時左右兩張原圖在背景先抓；`fetchPicImg` 先拿手機裡存的（`love-base-pics-1`），照片換過（`dropPicCache`）標記 `picStale` 並刪掉存的舊圖。大圖下面 `#lbTalk`（`renderLbTalk`）可以按表情、回一句話（`replies`，entry＝照片 id）。
- 設定「在 Wi-Fi 時先下載對方最近的原圖」：`origPreDays()`。

### 日記、抽題、膠囊
- 自己的回應往左滑刪除（`replyHtml`、`.reply-sw`；`bindSwipeRow` 第一次被摸到才綁）；電腦用滑鼠才有小 ✕。
- 沒網路時寫的日記標「還沒上傳」小雲朵（日記快照的 `hasPendingWrites` → `diaryPending`）。
- 過關紀錄的回答可以按表情（`ansReacts`；自己的回答不放 ＋）。
- 時光膠囊到期還沒拆的放最上面是信封（`#capNew`），點了拆開（LS `love-base-cap-unwrap`）。

### 月曆、約會
- 可以點未來的日子（最多翻到一年後）→「在這天排約會」。
- 「紀錄／幸福指數」切換（`#calMode`、`calHappy()`）：幸福模式依兩個人日記幸福指數的平均上色（`--hp`；淺色模式用深一點的粉 `--hp-c:#c22d63` 讓白字看得清楚），點一天最上面 `.cal-hp` 寫兩個人的分數。
- 約會回憶卡 `#memPop`（`openMemCard`／`renderMemCard`）：變成回憶後自動打開；「變成回憶的約會」每張有「回憶卡」按鈕。

### 回顧、徽章、存成圖片
- 每月回顧：`openRecap(year, month)`（`loveMonthStart`、`monthsDone`）；每月紀念日的慶祝卡片可以直接播；回憶書月份頁也能播。每月回顧的「最幸福的一天」看對方的日記（`bestWho`），年度回顧看兩個人的。
- 回顧最後一頁不會自動結束，有「存成圖片」（`saveRecapImage`）；約會回憶卡也有（`saveMemImage`）。都是 1080×1920 的 canvas，`shareOrSave` 能分享就叫分享選單，不行就下載。
- 徽章 `BADGES`（18 個），在「成就」頁 `#badgeGrid`，新拿到跳慶祝卡片（LS `love-base-badges`，第一次只記下來）。**測試程式要預先把徽章設成看過**，不然慶祝卡片會擋住按鈕。

### 開場動畫
- 選「每次打開」時，從背景回來也重播：離開時先蓋上並暫停（`.sp-wait`），回來從頭播（`splashCount`、`splashFly`）。離開前 1.2 秒內有點網站裡的東西（選照片、分享、下載）就不播。

### 資料量（每月封存）
- 網站每次打開都要讀整個 `done`。每天 00:00 的 `tools/remind.mjs` 把**往前推 60 天那個月以前的整月**的 `wrote`、`bonus`、`passed`、`rounds`、`answers` 打包成一筆 `x~arch~YYYY-MM`（`{ month, items: { "種類~id": 原本的欄位 } }`，欄位用 REST 原本的格式搬），**先寫封存、讀回來確認每一筆都在，才刪原本的**；失敗就什麼都不刪；超過 800 KB 先不打包。
- 網站讀到 `x~arch~` 用 `unpackArch` 攤回 `store`（同一筆兩邊都有用一般的；原本那筆被刪的即時通知如果封存裡有就不拿掉，`archIdx`）；備份檔（`backupHtml`）和 Apps Script 每月備份都會攤開再排版。
- **不要封存會再被改的東西**（日記、照片、回應、想你、願望、約會、膠囊、提醒記號等）。
- 00:00 也會刪 40 天前的提醒記號，並在 Actions 紀錄印出 `done` 筆數和各種類幾筆（看資料有沒有長太快）。

### 備份＝回憶冊（`book.js`）
- 備份的版面在 `book.js` 的 `memoryBook(data, o)`：封面（照片、標題、在一起第幾天）、數字（日記、照片、兩個人都完成、想你、約會）、最幸福的一天、（完整備份才有）月份目錄，然後每天一張卡片：約會行程、照片、兩個人的日記（寒冰藍、夏夏綠）、回應、抽題問答、打開的膠囊、做到的事。跟著手機深淺色，字型是粉圓。照片用縮圖（`th`），檔案才不會太大。
- **自己完整、不能用網站的其他東西**（名字、開始日期都從 `o` 傳進來），因為同一份程式也要貼到 Apps Script。`tools/build.mjs` 把它接在 `app.js` 前面一起壓縮成 `app.min.js`，也產生 `tools/gas/backup.gs`（`GAS_BACKUP_CODE`＋`book.js`，暗號留 `__ROOM_CODE__`）；網站的「複製程式碼」用 `gasCode(code)`（＝`GAS_BACKUP_CODE` 換上暗號＋`String(memoryBook)`）。`tools/check.js` 的指紋算的是 `book.js`＋`app.js`。
- 網站：設定 → 資料備份 → 選月份或整年 →「看回憶冊」（`openBook`，從下面滑上來的 `#bookPop`，iframe 放 blob 網址）；裡面「下載」（`bookName`）和「PDF」（`printBook`：把回憶冊放進 `#printBook`、樣式用 `scopeCss` 加前綴，列印時只印它，一律淺色）。整年＝`memoryBook(..., {year})`：每個月一張精華卡（最多 6 張照片、最幸福的一天、兩人各一句「想對你說」），封面湊滿四個月就拼四張；「備份文字和縮圖／完整備份」也是同一個版面（`backupHtml`），最後藏著還原用的資料（`BK_TAG`）。
- Apps Script 每月 1 號（`runMonthlyBackup`）：完整備份 `戀愛基地備份/戀愛基地備份_日期_完整.html`，**只留最新兩份**（更舊的丟到雲端硬碟垃圾桶）；另外做上個月的回憶冊 `戀愛基地備份/每月回憶冊/戀愛基地回憶冊_YYYY-MM.html`（每個月都留著）；1 月 1 號另外做去年的 `戀愛基地年度回憶冊_YYYY.html`。成功時寫 `x~backups~auto_時間`；`remind.mjs` 每月 1～3 號 morning 時段沒看到這個月的紀錄就推播（只推給 `x~prefs~名字.bk`＝在網站按過「複製程式碼」的人，沒人標記就兩人都推；`x~remind~bkmiss-YYYY-MM` 只發一次）。設定裡「設定 Google 雲端每月自動備份」旁顯示上次自動備份日期（`#bkAutoSt`）。手機的雲端硬碟 App 打不開太大的 HTML（11 月 9 MB 打得開、12 月 24 MB 變白），所以回憶冊只放那個月、照片用縮圖。
- **改了 `book.js` 或 `GAS_BACKUP_CODE`，Apps Script 的程式不會自己變**：要把 `tools/gas/backup.gs` 貼進「戀愛基地 原圖」專案（保留原本那行 `ROOM_CODE`），存檔就好（每月備份跑的是存檔的程式；原圖的網頁應用程式沒改到就不用重新部署）。

### 文字對比
- 淺色、深色模式都用「截圖比對有字／沒字」算出字後面真正的背景量過，標準 4.5（大字 3）。淺色模式的 `--pink` 是 `#bd2659`、`--muted` 是 `#78526a`（為了對比調深過）；深色模式選到的分頁、今天還差幾項的粉字淡一點；實心白字按鈕與滑塊使用 `--pink-fill`（深色 `#cf2d66`），手動切淺色時 `:root` 有 `color-scheme:light` 統一原生日期／時間選單。

### v288 效能、同步與日常順手度
- **離線／弱網秒開**：`ready()` 收到本機快取雙快照（離線或快取已有資料）即解除骨架與啟動初始化（`finishBoot`）；雲端維護工作維持等 `!fromCache` 才跑。`sw.js` 首頁網路逾時縮短至 400ms，並預快取推播圖示。
- **回憶冊**：`buildBook` 改複用記憶體中的 `store`/`entries`，只對選取月份或年份範圍查詢 `photos`（離線也能看）；關閉 `#bookPop` 與列印 PDF 結束（`afterprint`）時釋放 iframe／Blob／`#printBook` 記憶體；年度回憶冊「最幸福的一天」連結指向對應月份 `#mYYYY-MM`。
- **照片牆**：即時 `onSnapshot` 固定最新 30 張，更早的照片改以游標分頁 `.startAfter(photoCursor).limit(30).get()` 往下追加（`photoLive`/`photoOlder`/`mergePhotos`）。
- **約會與想做的事**：可編輯約會名稱（`⋯` →「改名稱」）、站點內容（「改內容」）、想一起做的事（分類展開列 →「改字」）；約會行程異動改用 `mutateStops`（連線時 `runTransaction`，離線自動退回 `updDoc`）避免雙人同時排行程互蓋。
- **冷啟動通知捲動**：`openFor("calendar:日期")` 在資料未到前先記 `pendingCalTarget`，`finishBoot` 完成後呼叫 `focusCalTarget` 捲動並閃爍提醒。
- **省電與手感**：移除 `svg.who` 常駐 `will-change`，列表與表情區停用無限動畫；`prefers-reduced-motion` 涵蓋偽元素；補齊 `.dc-more`/`.gift-chk`/`.ph-edit`/`.stop-map` 的點擊熱區；`.stk-top` 允許換行。
- **自動提醒與封存**：`tools/remind.mjs` 修正只有照片時「那年的今天」文案、自動刪除 HTTP 404/410 失效推播訂閱、封存改用 UTF-8 位元組上限與台灣時間月份、照片空間檢查改為每月 1～3 號補查一次；`tools/gas/midnight.gs` 加上呼叫 GitHub 失敗重試（最多 3 次）與失敗寄信通知擁有者；`tools/check.js` 補檢 `book.js`/`tools/remind.mjs` 語法與內建題庫重複。

### 美術（v295）
- App 圖示：`tools/make-icons.mjs` 的 `pair()`（長按圖示的捷徑也是可愛版 `CUTE`：小冰塊＋筆記本、小芽臉＋骰子、愛心日曆＋兩個人、小冰塊＋相機） 畫兩個小角色（白色小冰塊、頭上長小芽的白色小臉）＋小愛心，改完跑 `node tools/make-icons.mjs` 重新產生 icon-*.png、apple-touch-icon.png（登入畫面也用 icon-192）。
- 照片頁的照片牆（只有 `#wall`）是拍立得風：白邊、底下寫名字、`--tilt` 每張歪一點點、每 5 張貼一條紙膠帶（`::before`）。
- 幸福曲線：一筆畫出來（`pathLength=1`＋`hLine`）、10 分的點上面放小愛心（`.peak`）。
- 月度回顧：`statCount()` 捲到畫面上時數字從 0 數上去；這個月還是 0 的格子換成 `STAT_HINT` 的一句小字（以前的月份照樣顯示 0）。
- 載入中的骨架：`:root:not(.ready)` 時，空的列表（只有 `.empty` 或完全空）先放一閃一閃的卡片形狀。
- 12 月節日主題：index.html 開頭在 12/1～12/26 加 `season-xmas`（背景紅綠暖光、連續天數／今天還差什麼／徽章卡片角落一小片雪花），過完自動恢復。

- 放大看照片（`#lightbox`）：像 iPhone 相簿，右上角 ✕（`.lb-x`，就是 `#lbClose`）、下面一排「圖示＋小字」的工具列（`.lb-act`，刪除的垃圾桶圖示用 `::before` 畫，因為 `confirmTap` 會換掉按鈕文字）；`.stage` 用 `flex:1 1 0` 吃掉剩下的高度、照片 `max-height:min(100%,72vh)`，直的照片不會把下面擠在一起。
- 小角色到處出現（v298）：空白畫面用彩色的小角色插畫（style.css 最後「空白畫面的小角色插畫」，蓋過原本的單色 `--ill`）；慶祝卡片兩邊 `partyPal()` 一左一右跳；`toast()` 提到誰就在前面放那個人的小頭像；`bootPals()`：離線提示條換成兩個打瞌睡的小角色＋「網路休息中，資料先存在手機」，每一頁真的往下捲到最底時兩個小角色從選單後面探頭揮手（`.pal-peek`，2.6 秒後縮回，往上離開底部 160px 才會再出現；注意不要叫 `.peek`，那是放大照片時旁邊那張的 class）。
- v299：
  - 年度回顧「我們的 2026」：`recapData(year, month, cal)` 的 cal＝日曆年，`openRecap(0,0,cal)`；回顧頁月度回顧下面 `#yrRecap` 放按鈕（今年和去年有日記才出現），12/31 打開網站 `maybeDayParty` 跳慶祝卡直接播。
  - 第一個月（或包含在一起那年的年度回顧）多一頁「我們的第一次」（`firstsOf()`，只算 11/4 之後），故事開頭結尾有小角色（`recapPal`）。
  - 換裝間 `renderWardrobe()`（成就頁徽章上面）：`WEAR` 配件靠徽章解鎖，選的存在 `x~prefs~名字.wear`，`face()` 會自動戴上（`avWear`），同一個位置自己選的配件優先於節日裝扮。
  - 小角色新表情 tired／sad／grumpy／excited；今天頁那排依今天日記的心情（`diaryMood`）。
  - 12 月聖誕倒數樹 `renderXmas()`（放在每日任務同一張卡片 `.day-card` 的最下面；12/1～24 每日任務多一項「寫日記，幫聖誕樹掛裝飾」，12/1～12/25；平常收成一條 `.xm-bar`，點了才展開大樹 `.xm-body`，不搶每日任務的注意力；橫條寫今天自己掛了沒，12/1～24 那天第一篇日記存好時提示多一句、橫條閃一下 `.flash`）：12/1～12/24 每天每人寫日記就掛一顆裝飾（`XMAS_SPOTS` 48 個固定位置）。
  - 聖誕節過後（12/26 起）今天頁的聖誕樹收起來，成就頁徽章下面 `#xmasKeep`（`renderXmasKeep`）放每一年的聖誕樹紀念（`xmasTree(年)` 畫那年 12/1～24 掛上的裝飾，有掛到才放）。
- v304：
  - `wearUnlocked()` 同一次畫面（`renderVer`）只算一次（之前每畫一個小角色就把徽章進度全算一遍）；換裝間、聖誕樹紀念改成 `requestIdleCallback` 再畫。
  - 照片牆拍立得的陰影改輕（捲動比較不會頓）。
  - 今天頁點小角色冒對話泡泡 `avSay()`（今天日記的想對你說＞心情，還沒寫就說還沒寫）。
  - 背景跟著時間換顏色：index.html 開頭和 `bootPals()` 每 10 分鐘設 `html[data-tod]`（morning／day／dusk／night），CSS 的 `--tod` 疊在 body 背景最上面一層。
  - 往下拉重新整理 `bindPull()`：在頁面最上面往下拉，兩個小角色（`.ptr`）被拉長，拉夠放開就重畫畫面、檢查網站新版。
- v305：
  - 大掃除：100 輪切換頁面後記憶體、元件數、事件監聽都沒有累積；拿掉沒用到的圖示 `pause`、`cube`。
  - 紀念日倒數 `renderCountdown()`（每日任務卡片最下面 `#cdBar`）：接下來 7 天內最近的特別日子（`specialOf` 的週年、整百天／`MILE_DAYS`、生日、七夕；滿月只提前 3 天）＋ `CD_DAYS`（跨年、情人節、白色情人節、520）。
  - 季節限定配件 `SEASON_WEAR`（毛帽／花圈／太陽眼鏡／楓葉髮夾）：那一季自己寫滿 `SEASON_NEED`（15）篇日記就永久解鎖（`seasonUnlocked`，冬天＝12～2 月算 12 月那年），換裝間下面「季節限定」顯示這一季的進度。
- v306：`prerenderIdle()` 打開網站後趁手機有空，一頁一頁先把 `PRE_VIEWS`（日記、想做的事、互動、回顧、成就、照片、月曆、回憶書）畫好（每次空檔只畫一頁，空檔不到 12 毫秒就等下一次），第一次切過去比較不會頓。量測：連續切換每頁 0.06～0.08 秒（CPU 慢 4 倍），毛玻璃、陰影、動畫關掉都沒有明顯差別，不是瓶頸。
- v308：今天頁想你卡片下面「這個月：你想了…」那行拿掉（`#hugN` 刪了），改成回顧頁月度回顧多一格「想你」（`bookSummaryData`，從 `missDays()` 加總），9 格時 `.stats` 排成 3×3。
- v309：回憶書不放進 `PRE_VIEWS`（`renderBook` 沒打開就直接 return，先畫會被記成畫過而第一次打開空白）；月度回顧最好笑的日期改用 `shortDate`；換裝間季節限定一排 4 格。
- v310：換裝間可以同時戴好幾件：`wear` 存成逗號隔開的字串，`WEAR_SLOT` 分帽子／髮飾／眼鏡／脖子，同位置只能一件（戴新的會換掉舊的，再點一次拿下）。`face()` 的配件和節日裝扮放進 `.bd` 裡跟著臉一起動（之前在外面，臉在搖、跳時眼鏡會跟眼睛錯開）。
- v311：配件位置重排（`face()` 的「自己選的配件」那段）：先畫帽子→眼鏡→圍巾→最後髮飾；夏夏的皇冠戴在頭頂、小芽從中間長出來，毛帽包住頭頂沒有毛球，花圈貼著頭，圍巾繞下巴；髮飾 `clipAt`：沒戴帽子在頭頂側邊、戴了帽子移到臉的側邊（兩人都是），不會被帽子蓋住；夏夏的眼鏡縮小一點不會擠在一起。
- v312：換裝間小舞台（`.wd-stage` 聚光燈＋腳下影子，戴上新配件 `wdDebut` 轉一圈登場）；月曆兩人都完成的日子 `.tg` 整格粉紅＋右上小愛心（不再畫「一起完成」那顆點）；深色模式卡片稍亮、外框 1px 比較分得清楚；剛拿到的徽章第一次在成就頁看到時光掃過 `badgeShine`（`love-base-badge-shine`）；提醒區「對方寫了日記」前面放對方小頭像 `nudgePal`、紀念日提醒字縮短。
- v313：月曆一起完成 `.tg` 的愛心改成跟「今天」一樣，淡淡的大愛心藏在數字後面（原本在右上角，選到時擠到外框）；今天的照片同一排直橫混著時 `.ph-big.mixed` 整排用直的高度、橫的照片 contain 完整放進去；慶祝卡片兩邊的小角色跟中間圖示垂直置中。全站對齊檢查（同一排的格子高度、文字高低、圖示大小）只剩這一處，已修。
- v314：月曆格子裡的愛心全部拿掉（包含今天那格），兩個人都完成只用整格填色＋綠點表示。
- v315：月曆未來的日子只有數字（data-later 無底色）；幸福指數卡兩個小角色頂分數＋長條（.hp-pal）；照片名字標籤小頭像＋半透明；月曆「想你」改成卡片＋小頭像；上方 .subnav 改成文字頁籤＋粉紅底線。

## v316 往下拉重新整理改成「彈力繩」
- 舊的 IIFE 下拉（玻璃膠囊＋文字）跟 bindPull 兩套同時在跑、class 都叫 .ptr → 刪掉舊的，只留 bindPull，class 改 .ptr2/.ptr-*。
- 只在加到主畫面（isStandalone）時啟用；整個 .wrap 跟著手指往下（--ptr），兩個角色吊在虛線彈力繩上，越拉越緊（指數阻尼），左右晃會盪。
- 拉過一半：興奮臉、互相靠近；愛心依進度從下往上填滿。拉滿：愛心眼、愛心發光跳動、輕震。
- 放開：沒拉滿用彈簧（requestAnimationFrame）彈幾下縮回；拉滿愛心炸開、兩人被彈上去後 location.reload()。
- 測試可設 window.__ptrForce=1（不 reload，改設 __ptrDone）。

## v317 下拉卡頓修正
- 真正元兇：body 的背景光暈（--tod + --bg-glow 多層漸層）。整個 .wrap 用 transform 移動時，瀏覽器每一格都重新點陣化整片背景（RasterTask 從 79ms → 2300ms）。
- 改成 html::before（absolute inset:0、z-index:-1、will-change）單獨一層畫背景，body 只留底色；逐像素比對外觀一樣。CPU 降速 4 倍下拉：>34ms 的卡幀從 62 → 0；一般捲動也 0。
- 另外：觸控事件改成一個畫面只畫一次（requestAnimationFrame）、.wrap 直接設 transform（不改根元素變數，避免整頁重算樣式）、角色旋轉不再加 drop-shadow、愛心發光改成漸層圓（不動畫 filter）、主畫面模式 overscroll-behavior-y:none（不跟 Android 的拉伸效果打架）。
- 量測腳本概念：Playwright + CDP Input.dispatchTouchEvent 模擬下拉＋左右晃，requestAnimationFrame 記每格間隔。

## v318 下拉原地更新＋效能盤點
- 下拉拉滿放開：不再 location.reload()；角色彈上去、動畫跑完才 renderVer++ → renderAll() → prerenderIdle() → swReg.update()，toast「都是最新的了」。有新版本走原本的 updateBar 流程。
- 拉滿的畫面回饋（iPhone 不能震動）：愛心 ptrPop 啵一下再 ptrBeat、角色 ptrWig 抖一下。
- 效能盤點（CPU 4 倍降速，>34ms 卡幀）：換分頁只有第一次進「日記」「更多」各卡一次（瀏覽器第一次排版，之後 0）；彈窗 2、燈箱 2、左滑刪除 0、下拉 0。
- 常駐無限動畫全部只動 transform/opacity，沒有一直重畫 filter/陰影的；飄愛心是一次性（4.8 秒移除），不用改。只有特殊日的 dayGlow／稱號 tiGlow 會動 filter，面積小先不動。
- 量測腳本：/home/claude/work/perfall.cjs（ONLY=tab,pop,lb,swipe,pull）。

## v319 加到行事曆（Android → 三星日曆）
- Android 改用 intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event（S.title / S.description / l.beginTime / l.endTime / B.allDay），打開手機預設日曆 App（三星日曆）新增畫面；S.browser_fallback_url 退回 Google 日曆網頁。整天行程用 UTC 半夜（Android 規定），有時間用手機當地時間。
- iPhone 照舊 .ics；電腦照舊 Google 日曆網頁。測試用 window.__calHook 攔截。

## v320 行事曆改回 .ics（Android 也用）
- v319 的 intent 不行：Chrome 從網頁開 intent 會強制加 BROWSABLE 類別，日曆 App 的 INSERT 畫面沒有宣告，只會走 fallback（Google 日曆網頁）。已移除。
- 現在 iPhone、Android 都下載 .ics（含 2 小時前提醒）；Android 跳 toast「下載好了，點開檔案選「三星日曆」就加進去了」。電腦照舊 Google 日曆網頁。

## v321 約會日期改成撕頁日曆
- dayBlock：上方 --plan 色帶寫「12月」＋兩個小孔、中間大日期、下面「週六」（週末粉紅）。字色用 var(--bg) 讓深淺色都清楚；已完成的約會色帶變灰。

## v322 日期改 iPhone 日曆圖示風＋下載後步驟彈窗
- dayBlock：上「週六」粉紅、中大日期（--fg）、下「12 月」灰；拿掉色帶和小孔。已完成的星期變灰。
- Android 下載 .ics 後開 #calPop：三步驟（下載好了／滑下通知列點檔案／選三星日曆）＋「改存到 Google 日曆」。網頁沒辦法自動打開下載的檔案（瀏覽器規定）。

## v323 下拉再順一點
- 繩子改成 200px 虛線 div 用 transform（rotate+scaleY）拉長，不再每格改 SVG path；虛線跟著被拉長像鬆緊帶。角色旋轉中心 transform-origin:50% 15px＝繩子接點，斜了也接得住。
- 三種表情先畫好用 data-st 切換（不在拉的途中重畫角色）；愛心填滿改 clip-path inset；同樣的值不重設（set 快取）；innerWidth 只在 touchstart 讀。
- 拉的時候 .wrap.ptr-go：will-change＋只暫停真的在動的（svg、g、.has::after、.title-ic::after）。原本把 class 加在 :root 又配 * 選擇器，一開始拉會整頁 859 個元素重算一次（4 倍降速約 30ms）→ 沒了。
- 4 倍降速主執行緒：約 1660 → 1350ms；JS 250 → 103ms。

## v324 下拉配合真正更新完成
- 拉滿放開：停在 HOLD=74（頁面留空隙），兩人左右盪（sin）、興奮臉、愛心滿格一直跳（.ptr2.loading）＝更新中。
- 同時 syncNow()：disableNetwork→enableNetwork→done 集合 limit(1).get({source:"server"}) 回來才算完成（再等 250ms 讓新資料畫上去），最多 8 秒；正在上傳就不斷線（等 0.6 秒）。也順便 swReg.update()。最少 0.7 秒。
- 完成：愛心炸開、愛心眼、彈上去 → renderAll＋prerenderIdle＋「都是最新的了」。沒網路：難過臉縮回去＋「沒有網路，等等再拉一次」（不等 0.7 秒）。
- 測試：__ptrDone 1＝成功、-1＝沒網路。

## v325 新版本提示配合下拉動畫
- #updateBar 改成兩條虛線繩子吊下來的牌子（ubDrop 掉下來彈兩下），左邊兩個興奮的小人、「基地有新版了／點一下或往下拉」、「更新」。showUpdateBar() 設 window.__updReady。
- bindPull 拆成 startHold / flyAway / run，window.__ptrRun 給「更新」按鈕用。有新版（且沒在上傳）：吊著晃 0.9 秒 → sessionStorage love-base-upd → reload；新頁面 bindPull 看到旗子就從 HOLD 開始吊著，load 後 0.7 秒愛心炸開彈上去＋「更新好了，現在是新版」。下拉時剛好抓到新版也直接換。

## v326
- 新版牌子只在真的要換版本（updateNow）時才收起來；正在上傳時下拉只一般刷新、牌子留著。

## v327 桌面小工具（已取消）
- 做過三星 App＋iPhone Scriptable 小工具，使用者覺得太麻煩，已整個移除（android/、widget/、android.yml、Releases 的 android）。要找回看 git 歷史 commit a62e025 起。

## v329 五項優化
- 沒在看的分頁：支援 content-visibility 的瀏覽器改成 absolute＋visibility:hidden＋content-visibility:hidden（@supports，舊 iPhone 照舊 display:none）；prerenderIdle 畫完順便排版一次。第一次切「日記」180→59ms、「更多」108→75ms（4 倍降速）。判斷「在畫面上」改用 shownNow(el)（照片牆載入更多、文字框）。
- 按壓回饋：haptic() 後 pressPop()，剛 pointerdown 的按鈕縮一下再彈（composite:add，不蓋掉原本 transform）；導覽列、分段、幸福指數、側欄不彈。
- 上傳中：upHtml(prog) 兩個小人扛照片走路（.carry），今天照片大格子裡放大。
- 空白頁插圖：原本 18 個 .empty 早就有 --ill 插圖，不另外加（試做後移除）。
- 加到行事曆：iPhone 也跳 #calPop 步驟（標題 #calPopTitle）。

## v330 更新動畫同步
- 下拉或按「更新」時，新版牌子加 .ub-pull（自己的兩條繩子淡掉，畫面只留小人的兩條）；要換版本時 .ub-out 慢慢縮掉再 hidden。
- index.html 開頭的小腳本：sessionStorage 有 love-base-upd 就先加 ptr-resume（.wrap 先往下 74px），換版本前後位置接得上；新頁面等 dataReady 才彈上去（最多 6 秒）。

## v331 健檢修正
- 回憶冊彈窗按返回會先變白：iframe 改 src 會多一筆上一頁紀錄，返回先退 iframe。改用 frameGo(f,url)（contentWindow.location.replace）。打開、關掉都不再增加紀錄（測過舊版第二次返回停在白頁）。
- 今天頁閒置一直重畫（每秒約 17 次）：提醒列（.nudge-row）小頭像在 svg 裡跳，改成不動；現在 11 頁閒置都 0 次重畫。
- 很窄的手機（320 寬）：照片牆篩選「有一句話」被切、季節限定配件字被切 → 篩選窄螢幕縮字距；季節配件改兩行（季節／進度或「限定」）。
- 手指好按：幸福指數天數鈕 25→31px、月曆紀錄／幸福指數 30→36px（這兩組有 overflow:hidden，不能用 ::before 擴大）；想做的事分類圖示、回答「＋」往前一層。
- 健檢腳本做法：每頁找超出畫面／字被切、閒置 3 秒用 Tracing 數 Paint、按鈕中心上下 20px 用 elementFromPoint 看點不點得到（靠近分頁列的會誤報）。

## v332 回憶冊關閉時閃白
- 手機上關回憶冊、卡片往下滑時 iframe 一瞬間變白（桌機重現不出來）。三個處理：回憶冊頁面宣告 color-scheme:light dark（外層深色、iframe 沒宣告時 Chrome 會墊白底）、html 也上背景色（手機來不及重畫時補的是這個顏色）、#bookPop.closing 時 iframe visibility:hidden，卡片用自己的深色滑下去。

## v333 全站檢查
- Chromium（Android 和 iPhone 身分）每頁、每個按鈕（190 個，跳過刪除／登出／暗號／下載備份等）點一遍：沒有程式錯誤、沒有缺檔。
- 唯一的問題：打開網站還沒碰過畫面時（開場、慶祝、抱抱愛心雨）就呼叫震動，瀏覽器擋下並報錯 → haptic() 開頭看 navigator.userActivation.hasBeenActive，還沒碰過就不震。
- 10 個浮動卡片（功能表、想你、那年的今天、禮物點子、時光膠囊、扭蛋機、加到行事曆、回憶冊、約會回憶卡、看這一天）深淺色截圖、溢出檢查、按一次返回就關：全部正常。
- 測試小提醒：history.length 會包含「下一頁」的紀錄，按返回後不會變小；要看有沒有多餘紀錄，要看再按一次返回會不會回到上一頁。

## v334 珍藏、時光膠囊附照片、小角色狀態與約會日互動
- **珍藏日記與照片**：存在 `done` 的 `x~favs~d_日記id`／`p_照片id`（`store.favs`、`isFav`、`toggleFav`、`syncLbFav`），不改日記欄位數也不改規則。日記卡片右上角與照片大圖工具列加星號珍藏鈕，照片牆縮圖左上角顯示金星標記，全部日記與照片牆（含輪播）支援「珍藏」篩選（照片牆篩選「有一句話」縮短為「有寫字」避免 5 顆按鈕被截斷）。
- **時光膠囊附照片**：封存表單可附最多 3 張照片並預覽刪除，存進既有 `photos`/`pics`（`entry: "cap_" + capId`，膠囊記 `hasPh`）。`mergePhotos`/`savePhoto`/`loadCalPhotos` 透過 `isCapPhoto` 將膠囊照片分流進 `capPhotos`，避免未到期前漏到照片牆、月曆或回顧；拆開後由 `loadCapPhotos` 載入縮圖並支援點開大圖（`findPhoto`）。
- **小角色即時狀態**：存在 `store.prefs` 的 `st`/`stAt`（當天有效，隔天自動清空）。今天頁 `.stk-who` 自己名字旁有狀態膠囊，點開 `#statePop` 可選 6 種預設表情或自訂 16 字；對方即時看到狀態膠囊與小角色對應表情，點小角色對話泡泡（`avSay`）也會帶出狀態。
- **約會日小角色互動**：今天有未完成約會時，`renderDateToday` 最上方顯示 `.date-pals` 兩隻興奮小角色＋「今天一起出門」（進場播一次不閒置重畫，點一下跳起來飄愛心），今天頁小角色列也會加上中間小愛心。
- `tools/test/browser-test.mjs` 新增第 13 組測試涵蓋以上 4 項功能。
## v336 八項優化（v335 是緊急修復：v334 合併衝突標記被提交，先回到 420a514）
1. **打開更快**：量開站（CPU 4 倍降速）最花時間的是 `bindPull` 先畫好六個角色表情（118ms）→ 改成 `fillPals()` 等手機有空（requestIdleCallback）再畫，要下拉前沒畫好就當場畫。程式執行 338→226ms、資料畫好 1.66→1.27 秒。拆回憶冊程式量過幾乎沒差（瓶頸不在下載），沒做。
2. **出錯自動記錄**：`reportErr(msg, where, err)`。`window` 的 error／unhandledrejection（掛在 `let db` 後面，最早就開始聽）和 `safeRun` 抓到的錯都記到 `done/x~errs~日期_代號`（msg、where、stack、day、ver、dev、by、at）；同一天同一個訊息只一筆、一次打開最多 8 種；網路不通、沒連線、權限這類不記。設定頁版本號下面 `#errLog`（`renderErrLog`）：最近兩週沒錯就一行打勾，有錯列最多 5 筆＋「清除紀錄」（使用者自己按才刪）。`store.errs`。
3. **照片從縮圖長出來**：點 `[data-open]` 時記 `lbOriginEl`，`openPhoto` 打開燈箱後 `lbZoomIn`：`lbZoomAnim` 用 transform＋clip-path 從縮圖的位置和形狀長大（.34 秒）；`closePhoto` 找現在這張的縮圖（`lbThumbFor`，左右滑換過也找得到）縮回去（.26 秒）再 `closePhotoNow`。往下滑關、刪照片、看這一天（`lbNoZoom`）直接關。
4. **拍立得顯影**：照片牆 `#wall` 的照片第一次載好時（document 的 load／error capture → `phDevMark`）從糊、灰、亮變清楚；顯影過的 id 記在 `phDev`，重畫直接 `class="dev"`，不會一直閃。
5. **換頁卡片一張接一張浮出來**：`.wrap>section.current:not(.settled)>*` 的 `cardIn`（錯開最多 .12 秒）；`setView` 換頁後 650ms 加 `settled`（之後重畫不重播），剛打開網站的那頁直接 settled（開場已經有動畫）。
6. **對方在線上**：`x~presence~名字`（by、at、away）。`presenceStart()`（資料到了才開始）每 60 秒存一次、切到背景存 away、每 20 秒檢查一次；對方 95 秒內有更新而且不是 away → 今天頁最上面卡片右上角 `#onlineChip`「夏夏也在」（小角色揮手兩下、綠點呼吸，都只動 transform／opacity）。窄手機（≤380）改排在標題下面。只有 presence 變的快照不 `renderAll`，只 `renderPresence`；`pendingSync.done` 不算 presence（不然「正在傳上雲端」會一直閃）。每月封存不會打包它（remind.mjs 只封存固定種類）。
7. **今天頁照時間排**：`todSlot()` 早上（5～11）先抱抱、白天（11～18）先傳照片、晚上（18～5）先寫日記；做完的沉到下面。晚上還沒做完：`#today.todo-first` 把 `.day-card` 排到最上面。`bootPals` 每 10 分鐘的計時器順便 `renderTodo`。
8. **用說的寫日記**：「今天想記下的事」旁 `#dMic`（只有支援 SpeechRecognition 的手機才出現），zh-TW、即時打進 `#dSay`，插在離開輸入框前的游標位置（`lastAt`），會觸發 input（草稿照存）；不准用麥克風或服務不能用就提示並藏起按鈕。iPhone 加到主畫面時能不能用要實測。
- `haptic()`：還沒碰過畫面（`navigator.userActivation.hasBeenActive`）不震（v333）。

## v337 看大圖的工具列和換張
- 工具列：只有自己的照片才有的「寫一句話」(#lbCapEdit) 放最左、「刪除」(#lbDel) 放最右（CSS order），不適用時 [hidden] 改成 visibility:hidden 留位置；「看這一天」也一樣。中間珍藏／看這一天／下載／分享不管看誰的照片位置都一樣，左右滑換張不再跳。
- 手機（hover:none、pointer:coarse）不顯示左右箭頭（會蓋住照片兩邊），電腦照樣有。
- 換張時 #lbCap、#lbTalk 用 WAAPI 淡進來（.22 秒）。

## v338 照片分頁不閃、看大圖左右滑不上下跳
- 點「照片」分頁會閃兩次：v336 加的「換頁卡片浮出」從透明開始（整頁先暗一下）＋「拍立得顯影」（沒在看的分頁照片沒先載，一進去全部從透明顯影）。→ cardIn 只往上浮不從透明開始；拍立得顯影整個拿掉（phDev 刪除）。
- 看大圖左右滑照片上下跳：.lightbox 原本 justify-content:center，下面一句話／回應字多字少會把照片推上推下（量過差 24px）。→ 從上面排（flex-start）、.stage 固定高 max(140px,min(54dvh,100dvh-鍵盤-330px))、.lb-talk 字多自己捲、.lb-act margin-top:auto 貼底。量過 8 張照片中心差 0px。

## v339 看大圖：打開不跳、不閃，表情和輸入框不會滑
- 打開後大圖變大一下：縮圖只有 420 像素，用原本大小顯示比照片區小，換成清楚的才撐滿。→ lbFit() 依照片比例和照片區大小算出寬高（img 的 load、resize、打開時都算），縮圖和清楚的一樣大。
- 打開後暗一下：直接換 src，手機解碼大圖那一下空白。→ lbSwap(src,id) 先 new Image().decode() 再換。
- 換張時下面整片暗一下：v337 加的 #lbCap／#lbTalk 淡入，拿掉。
- 點輸入框時表情、輸入框往上滑：v338 讓整個 .lb-talk 可以捲，手機上剛好超出幾像素就變成可以滑。→ .lb-talk 不捲，只有 .replies（最高 96px）自己捲；照片區改 min(52dvh, 100dvh-鍵盤-360px) 多留空間。
- 驗證：每一格記大圖大小（只有放大動畫最後幾格在變）、沒有沒畫出來的格、換 8 張中心差 0、工具列在畫面內。

### v340（2026-12-02）點開照片會閃一下
- 原因：大圖放大動畫結束時把 `lb-zoom` class 拿掉，`.lightbox .stage` 原本的淡入動畫（lbStage，從透明開始）就重播一次 → 照片長完又閃一下。
- 修法：`lb-zoom` 一直留到關大圖（`closePhotoNow` 才拿掉）。用每格記錄透明度的測試確認打開後不再變暗。

### v341（2026-12-02）更新動畫一整段接起來
- 有「有新版」牌子時往下拉：小人改吊在牌子自己的兩條繩子上（`measureUb()` 量牌子繩子位置，`ub`/`m` 控制），繩子從同一個點往下拉長，跟牌子的繩子同一格換手（`.ptr2.ubm` 不淡入淡出）。
- 放開換版本：牌子縮掉、繩子 0.5 秒內滑回中間、搖晃停下（`calm`），內容淡出；重新載入前把小人那一格存到 sessionStorage `love-base-ptr`。
- 新頁面：index.html 一開始就把那一格小人畫出來（不會消失一下），`.wrap` 先藏著（`ptr-resume` 有 opacity:0，8 秒保險），資料好了內容淡入、小人彈上去。看不到灰色讀取格子。

### v342（2026-12-02）照片改存 WebP、出錯小紅點
- `canvasToDataUrl`：先試 WebP（同畫質小約兩成），瀏覽器存不了（iPhone Safari 會變 PNG）就記住 `webpOk=false` 改存 JPEG。舊照片不動。下載／分享／打包 zip 的副檔名改看實際格式（`imgExt()`）。
- `renderErrDot()`：最近兩週有沒看過的錯誤 →「更多」分頁和「設定」右上角紅點；只有 NAMES[0]（寒冰）看得到；打開設定頁就記為看過（localStorage `love-base-err-seen`）。
- 檢查過但沒改：iPhone 震動（iosHaptic 早就有）、左右滑換分頁（早就有）、動畫曲線（已經統一成三組）、啟動速度（4 倍慢的手機約 1 秒就好）、淺色模式 10 頁（正常）、離線日記標示（早就有）。

### v343（2026-12-02）更新動畫的繩子修正
- 有牌子時繩子改兩段：r1/r2 上段吊到小人頭上，r3/r4 下段從小人腳下接到牌子上緣；線不會從小人身上穿過去。
- 換版本時牌子收起來：`ubLive` 每格重新量牌子位置，`lowK` 讓下段繩子 280ms 內收回小人腳下，不會垂在半空中蓋到卡片。

### v344（2026-12-02）拉到一半往上滑時繩子跟著頁面
- 拉到一半又往上滑、頁面捲動：以前小人和繩子留在原地，繩子穿過牌子和卡片。現在 draw() 扣掉捲動量（`scroll0`／`ub.sy0`），小人、繩子跟著牌子一起往上；吊在牌子上時 scroll 事件也立刻重畫。

### v345（2026-12-02）只換版本號
- 讓寒冰的手機跳出「有新版」牌子，測試 v344 的更新動畫（繩子跟著捲動）。功能沒變。

### v346（2026-12-02）更新完會告訴你這次改了什麼
- 新檔 `news.json`：`{"v":版本號,"text":"一句話"}`。「有新版」牌子的小字改成「新：這句」（`whatsNew()` 不走快取抓最新的），換好新版小人彈上去後提示「更新好了：這句」。
- **以後每次換版本號都要順便改 news.json**（GEMINI.md 已寫進步驟）。

### v347（2026-12-02）滑照片不閃、「更新好了」吊牌
- 大圖左右滑放開後：以前 lbStep 換圖後馬上拿掉預覽，新圖還沒解碼好那一格會露出上一張（手機上大圖解碼慢才看得到，電腦模擬抓不到）。現在 lbImg 先 visibility:hidden，`im.decode()` 好了才在同一格顯示並拿掉預覽（500ms 保險）。
- 更新完：原本的提示會被右下角愛心按鈕擋住、內容也看不懂。改成同一塊吊牌再掉下來寫「更新好了／新：news.json 那句」，6 秒自己收、按「好」也收（`showUpdatedBar`、`hideUpdatedBar`、`ubReset`）。
- news.json 的那句要寫這版真正改了什麼（v346 寫成「更新完會告訴你這次改了什麼」，寒冰以為沒講）。

### v348（2026-12-02）照片滑很快不會閃出別張
- 原因：放開後 240ms 換張動畫期間又開始滑，paint() 的 setPeek 把還蓋在中間的預覽換成「再下一張」→ 中間閃出別張；而且換張時 openPhoto 的 lbResetZoom 會把新手勢清掉。
- 修法：`switching` 期間 paint 不動預覽；這期間放開的那一下記在 `queued`，換好馬上接著換；`lbKeepTouch` 讓換張時不清掉手指正在做的手勢，換好後跟上手指位置。
- 測試：大張不同照片、每次放開 120ms 後就滑下一次，舊版閃 2 次還會亂跳，新版 0 次、6 次都有換到。

### v349（2026-12-02）大圖滑到底自動載入更早的照片、更新通知只講一次
- 照片牆只先載最新 30 張，以前從大圖滑只能滑這 30 張（篩選「我的」只剩 19 張）。現在從照片牆打開的大圖（`lbFrom` 是 #wall），滑到剩 5 張內、雲端還有更早的（`photoHasMore`），就 `lbExtend()` 呼叫 loadMorePhotos，載好後從照片牆重抓清單接在後面，更新「n / 總數」；這批剛好沒有符合篩選的就再載下一批。
- 「有新版」吊牌不再寫新內容，只在換好後的「更新好了」吊牌講一次（寒冰覺得同一句出現兩次）。「更新好了」吊牌還掛著時往下拉：先收起來，小人不吊在它上面。

### v350（2026-12-02）回話改成按按鈕、照片總數一開始就完整、背景讀完所有照片
- 大圖下面不再一直擺打字框。工具列第一格同一個按鈕：自己的照片還沒寫字 →「寫一句話」；其他 →「回一句話」。按了才在同一個位置（#lbCapForm，`dataset.mode` cap/reply）出現打字框，送出就收起。自己寫過的那句話（`.cap.can-edit`）點它可以改。`sendLbReply()` 送回話。
- `bgLoadPhotos()`：資料好了以後在背景一次 30 張慢慢讀完所有更早的照片（`phServer` 確認拿到雲端版本才開始；沒網路／省數據就等；看大圖時暫停）。讀完把各篩選的張數記在 localStorage `love-base-ph-count`，下次一打開，大圖右上角就用完整總數（`lbTotal()`、`lbCountText()`）。
- `phPass(p, f)`：照片牆篩選條件抽出來共用。`loadMorePhotos(quiet)` 改看 `photoHasMore`（照片頁沒打開過也能在背景讀）。
- 順帶：成就的照片張數、月曆以前只算載入的照片，現在會是完整的。

### v351（2026-12-02）背景讀照片在真手機上沒啟動
- 原因：真的 Firestore 先給手機快取的照片（fromCache），雲端確認時照片沒變就只送一次「狀態變了」的通知，subPhotos 在 `!docChanges().length` 就 return 了，`phServer` 永遠沒設成 true → 背景讀照片一直在等。假 Firebase 每次都是 fromCache:false，所以測不到。
- 修法：`phServer = true` 移到那個 return 前面。測試改成模擬「先快取、再雲端確認且沒變」：v350 讀不動（30 張），v351 讀完 61 張。
- 還沒記過總數時大圖寫「1 / 30+」。

### v352（2026-12-02）照片整個重讀一天最多一次、假 Firebase 改得跟真的一樣
- v350 的背景讀照片每次打開都把全部照片讀一次，照片多了會吃掉 Firestore 免費額度（一天 5 萬次讀取）。現在 `bgLoadPhotos()` 20 小時內讀過就不讀（`PH_FULL_EVERY`）；張數用 `phCountNow(f)`＝上次記下的張數＋之後新傳的（`love-base-ph-count` 多記 `at`、`newest`）。成就的照片張數也用它（取較大的）。
- `tools/test/fake-firebase.js` 的 onSnapshot 改成跟真的 Firestore 一樣：先給 fromCache:true，120ms 後再給一次 fromCache:false、`docChanges()` 是空的（v351 那種只在真手機出現的問題以後測得到）。整套測試在這個模式下全部通過。

### v353（2026-12-02）大圖按鈕排整齊
- 對方的照片沒有「刪除」：以前留一個看不見的空位，按鈕全擠在左邊。現在刪除藏起來就直接拿掉，剩下的平均排開（只有中間的「看這一天」藏起來時留空位）。
- 按「回一句話／寫一句話」後按鈕不再消失（旁邊的按鈕會跟著移），改成留在原位亮粉紅色（`.on`），再按一次收起打字框（`lbCloseText()`）。

### 測試：大圖按鈕排列＋兩種系統的截圖（2026-12-02，網站本身沒改，不用換版本號）
- browser-test.mjs 最後加一段：量大圖下面按鈕（自己／對方的照片）是不是平均排開、置中，按「回一句話」後按鈕不移位、再按一次收起來。Android（Chromium）和 iPhone（WebKit）兩套都會跑。
- 有設環境變數 `SHOTS=資料夾` 就把照片牆、大圖、今天、日記、互動、月曆、成就存成圖。GitHub 自動檢查會打包成「截圖-android」「截圖-iphone」，在那次檢查頁面最下面 Artifacts 下載（留 7 天）。Claude 的環境下載不了附件：設了 `SHOTS_LOG=1` 截圖會以 `SHOT|名字|位置|base64` 印在記錄裡，用 `gh run view <id> --log` 拼回來。

### v354（2026-12-02）自己的照片也能回留言、大圖張數讀完馬上更新
- 自己的照片沒寫字、但對方留過言：按鈕改成「回一句話」，照片下面多一行「✏️ 點這裡幫照片寫一句話」（`.cap-add`，點照片下面的字＝寫／改說明）。
- `lbSyncList()`：照片牆多載了照片就更新大圖清單和張數。背景讀照片看大圖時不再暫停，每批讀完同步（更新後第一次看：1 / 30+ → 1 / 60+ → 1 / 61）。

### v355（2026-12-02）換裝間配件＋節日裝扮用到整個網站
- `face()` 沒給 deco 就自動用 `avDeco(n)`（12 月聖誕帽圍巾、生日帽、跨年眼鏡、情人節愛心），以前很多地方寫 `deco: ""` 拿掉了：下拉刷新、上傳中扛照片、對方也在、月曆幸福指數、想你、更新吊牌…。只有換裝間的配件預覽格子還是 `deco: ""`（看清楚那一件）。
- `avatar()`（日記署名、表情回應、回顧的小頭像）從線條圖示改成小角色 `.av.av-mini`：戴著換裝間配件和節日裝扮，不動（`animation:none`）、不能點。

### v356（2026-12-02）區塊順序用拖的、月曆左右滑換月、小按鈕放大
- 設定的區塊順序：拿掉「往前／往後」小按鈕（25px 高），改成每列左邊有把手（`.lay-grip`，44px），按住上下拖（pointer 事件，`layDrag()`），其他列滑開讓位，放開才存；把手聚焦時鍵盤上下鍵也能移。
- 月曆格子 `#calGrid` 左右滑換月（月曆跟手指走、放開滑出去再從另一邊滑進來）；已經到最早／最晚的月份就只拉一點彈回。換頁手勢不搶 `#calGrid`。touchmove／end 聽在整個頁面上（滑到一半格子重畫也不會斷）。
- 小按鈕：心願分類 36px、幸福指數「7 天…」36px、回答的「＋表情」34px，看不見的可按範圍再往外擴。
- browser-test 加：拖曳排序（兩種核心都測，用滑鼠的 pointer 事件）、月曆滑動（只有 Chromium 能模擬手指）。

### v357（2026-12-02）全站壓力測試＋小螢幕修正
- 壓力測試（work/stress.cjs）：大圖開關 40 次、分頁快速切 80 次、彈窗開關 30 次，畫面元素數、記憶體、事件監聽都沒有越長越多；日記、心願連按三次送出只存一筆；沒有程式錯誤。
- 無障礙檢查（axe-core，深色＋淺色 10 頁）：只有今天頁「今天還差什麼」標題層級跳級（h3 前面沒有 h2，影響很小，沒改）；文字對比全部通過。
- 320px 寬（最小的 iPhone SE）：照片牆右邊那張超出畫面 7px。v357 以為是膠帶、改錯了；v358 才找到真正原因：格子是 `repeat(3,1fr)`，照片卡片的內容比格子寬時格子會被撐開 → 改成 `minmax(0,1fr)`。
