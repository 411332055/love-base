# 每一版改了什麼（v316 以後）

更早的整理在 `HANDOFF.md` 的「十、2026-12 加的功能」。最新的在最下面。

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
- 拉滿的畫面回饋（就算關掉震動也看得到明顯回饋）：愛心 ptrPop 啵一下再 ptrBeat、角色 ptrWig 抖一下。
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

### v359（2026-12-02）整理程式（畫面和功能完全不變）
- **app.js 拆成 `src/` 的 25 個檔案**（照功能分，對照表 `src/README.md`）。build 照檔名順序接起來，壓縮出來的 app.min.js 跟拆之前一個字都不差（只有第一行的來源指紋不同）。check.js、remind.mjs、esc-check 都改讀 src/。
- **樣式整理**：刪掉 51 條被後面同一個選擇器蓋掉、根本沒作用的設定，合併 5 組重複的選擇器（只合併中間沒有別的規則動到同類屬性的，順序才不會變）。48 張截圖前後比對一樣。
- **測試工具放進專案**：`tools/test/harness.mjs`（共用的伺服器、假資料、模擬手機；`still:true` 時間停住、亂數固定，截圖比對用）、`audit.mjs`（全站健檢）、`snap.mjs`（改版前後截圖比對）。
- **文件**：HANDOFF.md 只留目前狀態和參考資料，每一版的紀錄移到這份 HISTORY.md。

### v360（2026-12-02）約會行程完整版、拿掉「想一起做的事」
- **拿掉「想一起做的事」清單**（寒冰：只留行程）：約會頁下面的清單、約會卡上「從想做的事挑」那排、「排進約會」都拿掉（`src/17-wishes.js` 只剩約會小工具，改名 `17-swipe-dates.js`）。資料（`store.wishes`）沒刪，以前完成的心願在回顧、月曆、回憶書照樣看得到。
- **徽章**：「第一個心願」「心願收集家」改成「第一段路」（約會一起走完 5 站）、「行程達人」（30 站），算法 `max(走完的站數, 以前心願已達成就給滿)`，已經拿到的不會不見（換裝間「小花」一樣用 wish-1 解鎖）。
- **交通方式**（`st.go`：moto／car／transit／walk，`GO`）：每一站上面「＋ 怎麼去」選，旁邊「路線」開從上一站到這一站的 Google 地圖（`navTo(st, prev)`，帶 `travelmode`，機車是 `two-wheeler`）；整天路線每段都同一種方式時也帶 travelmode。
- **拖曳排序**：每站右邊把手按住上下拖（`dragSort()`，跟區塊順序共用；列高不同也算得準），取代上移／下移。
- **約會當天「下一站」**（`nowBanner(d)`，約會卡和今天頁都有）：第一個還沒按「到了」的那站、倒數（`cdText`，每 30 秒更新）、「導航過去」（不給起點＝從手機現在位置，`dir_action=navigate`）、「到了」（`st.ok` 時間，再按一次取消）；到了的站時間軸變綠點、字劃掉；全部到了顯示「行程都走完了」。
- 測試：browser-test 的約會流程改寫（交通方式、拖曳、當天下一站、刪除復原）；audit 的連按送出改測行程「加入」。

### v361（2026-12-02）「想一起做的事」放回來
- 寒冰：想一起做的事留在原本的地方（v360 誤會成要整塊拿掉）。清單、分類、「＋ 排進約會」、變成回憶時自動完成、還沒結束時改回、兩個心願徽章，全部照 v359 放回來（`src/17-wishes.js`、樣式也照 v359）。
- 約會卡上「從想做的事挑」那排（`.dc-ideas`）照寒冰說的拿掉；要排進約會就從清單按「＋ 排進約會」。
- v360 的行程新功能（交通方式、拖曳、當天下一站）都留著。browser-test 加回想一起做的事的測試。

### v362（2026-12-03）紀念日那天首頁跑版
- 寒冰截圖：第 30 天那天，首頁變成「今天是在一起第 30 / 天紀念日！」斷成兩行，數字跟字對不齊。原因：`.anniv` 是 flex-wrap，長句子被拆成兩個文字塊各自換行。
- 改成跟平常一樣的「在一起第 N 天」，後面加一顆「紀念日」小膠囊（`.anniv-tag`）；很窄的手機（320）膠囊會整顆換到下一行，不會把字拆開。
- 測試 harness：特別日子的慶祝卡片當作已看過（`love-base-party-day`），不然在紀念日跑測試會被擋住。
- 寒冰：照片輪播不會一次出現全部。原因：輪播只用手機已經讀進來的照片（最近 30 張；背景整個讀一次一天最多一次）。改成按下輪播時，雲端還有更早的就先全部讀完（按鈕轉圈圈）再從最早的開始播（`loadAllPhotos()`，`src/08-slideshow.js`）。browser-test 加一項。

### v363（2026-12-03）想一起做的事優化＋「好維護」寫進規則
- 寒冰選了 5 項全部：一行一件（分類圖示｜內容＋小字｜按鈕）；誰寫的改成小頭像；「想去」的有 Google 地圖鈕（`.w-map`）；「不知道做什麼？幫我們挑一件」從還沒排進約會的隨機挑一件、直接問要排進哪次約會（`[data-wpick]`）；還沒排的排前面，排進去的寫「12/6（日）約會」。改字、刪除移到點分類圖示打開的那一排（手機照樣可以往左滑刪除）。
- 修掉一個舊問題：「排進約會」的選單打開後，清單一重畫（資料同步）就會自己收起來。改成記在 `wishDateOpen`，重畫時用 `fillDatePicker` 畫回來（原本的 `openDatePicker`）。
- 樣式直接改原本 `.wish` 那幾條，沒有在檔案最後再蓋一層。
- 寒冰：「好維護」寫進規則。`GEMINI.md` 新增「好維護」一節＋每次修改第 6 步自我檢查；`AGENTS.md` 加一條；新增 `CLAUDE.md`（指向 GEMINI.md）。
- 測試照新規則整理：browser-test 裡兩段自己開瀏覽器、塞假資料的程式改用共用的 `phone()`（新增 `desktop`、`scale` 選項）。新增想一起做的事新排版、挑一件的測試。

### v364（2026-12-03）地圖鈕給想吃的也用、挑一件變小按鈕
- 寒冰：定位不只地點能用，例如「吃鬆餅」。想吃的也有地圖鈕，搜要吃的東西（`mapQuery`：「吃鬆餅」→「鬆餅」，Google 地圖會找附近的店）；還沒分類的看字猜（「吃／喝…」當想吃、「去…」當想去）。想吃的地圖鈕用想吃的橘色。
- 寒冰：「不知道做什麼？幫我們挑一件」整條太佔位 → 改成標題右邊的小按鈕「挑一件」（`#wPick`，寫在 `index.html`），還沒排的有兩件以上才出現。

### v365（2026-12-03）每一件都有地圖、挑一件變右下角圓鈕
- 寒冰：一起做的事也要地點（我上一版只想到吃，沒舉一反三）。地圖鈕每一件都有：想做的搜要做的事（`mapQuery`：「一起拼拼圖」→「拼拼圖」），沒分類的直接搜那句話；按鈕顏色跟分類走。
- 寒冰：挑一件做成小圓鈕放互動右下角 → 紫色骰子圓鈕 `.pick-fab`（`#wPick`，`index.html` 跟想你愛心放一起），只在約會那頁出現，按下去骰子轉一圈。
- 好維護：右下角圓鈕的位置、大小、按下縮小、鍵盤打開時藏起來，從 `.miss-fab` 抽成共用的 `.fab`，兩顆只差顏色。新增 `html[data-sec]`（大分頁裡的哪一頁，`setView` 設），CSS 可以分辨互動裡的抽題和約會。

### v366（2026-12-03）地圖找到地方，回來一鍵排進約會
- 寒冰問點地圖後要怎麼安排行程，選了「從想做的事一路接回來」（連同「貼上地圖」）。他也提到想做成像「去趣」那樣的行程 App，之後可以往那個方向排。
- 想一起做的事按地圖鈕出去（記在 sessionStorage `love-base-map-wish`，30 分鐘內有效），回來那一件下面多一條「找到地方了嗎？在 Google 地圖按「分享」→「複製連結」」＋「貼上」「不用了」。貼上後問要排進哪次約會，那一站寫成「吃鬆餅｜Hazel 鬆餅屋」＋連結（顯示時只看得到字，📍 直接開那間店）；已經排進約會的，直接把那一站換成找到的地方。
- 行程「加一站」旁多一顆「貼上地圖」小圓鈕（`[data-pastemap]`）：把剪貼簿裡的地圖連結和店名放進輸入框，再按加入。
- 共用：`mapFromShare()`（從分享文字抓連結和店名）、`readMapClip()`（讀剪貼簿，失敗時告訴人怎麼做），在 `src/18-dates.js` 最上面地圖那段。`addWishToDate(d, w, text)` 多一個可以指定那一站文字的參數。
- 剪貼簿：Android Chrome 第一次會問要不要允許，iPhone 每次會跳一個小小的「貼上」讓人按（瀏覽器的規定）。
- 測試：browser-test 加一項（假的剪貼簿）；原本按 `.stop-add button` 的測試改按 `[type=submit]`（輸入框旁多了按鈕）。

### v367（2026-12-03）路線用店名
- 寒冰問完整行程有沒有一樣的 Google 地圖規劃。有（整天「路線」、每段「路線」、當天「下一站」導航），但 v366 貼上的那一站是「吃鬆餅｜Hazel 鬆餅屋」，路線會把整句丟給 Google 地圖，常常找不到那間店。新增 `whereOf()`：路線、導航只拿「｜」後面的店名；畫面上照樣顯示整句（`placeOf`）。
- 還做不到：只貼了連結、沒有店名的那一站不會算進整天路線（短網址沒辦法不用金鑰轉成地點），那一站的 📍 還是能直接開那間店。

### v368（2026-12-03）行程時間軸跑版
- 寒冰截圖：「一起吃woosa的鬆餅」被擠成一行幾個字，左邊空一大塊。原因：時間軸左邊固定留 46px 給時間（沒填也留），欄跟欄之間又各空 24～30px，內容只剩一小條。
- 改法（直接改原本 `.tl` 那幾條）：時間欄寬改成變數 `--tc`，整個約會都沒填時間時加 `.no-t` 把時間欄收掉；欄距統一 10px，時間跟圓點的距離改用 `.tl-t` 的 padding；圓點、線的位置都跟著 `--tc` 算。

### v369（2026-12-03）行程一站可以編輯、寫備註
- 寒冰：增加編輯按鈕，有些行程要更詳細。點一站展開後「改內容」改成「✏️ 編輯」，打開 `.stop-editor`：內容＋多行備註（`st.note`，最多 500 字，例：訂位、要帶什麼、預算）。清空備註就把欄位拿掉。
- 備註顯示在那一站下面（`.stop-note`，可以多行、網址可以點），約會當天今天頁「下一站」也會顯示（`.dn-note`）。共用 `noteHtml()`。
- 舊資料沒有 `note` 欄位，照常顯示。原本行程用的 `.tl li .inline-edit` 樣式拿掉，換成 `.stop-editor`。

### v370（2026-12-03）兩個紀念日太近
- 寒冰：12/3 第 30 天才慶祝過，12/4 又是滿 1 個月，兩個紀念日太近。`MILE_DAYS` 拿掉 30（月曆、慶祝卡片、紀念日倒數、推播提醒 `tools/remind.mjs` 都讀同一份）。其他里程碑跟滿月最近也差好幾天，不用動。
- 首頁大字改成跟月曆看同一份規則（`renderAnniv` 用 `specialOf`）：滿月那天寫「在一起滿 N 個月」＋紀念日膠囊（以前滿月那天首頁只寫第幾天）。

### v371（2026-12-03）圓鈕滑動收起、加一站換行、每一站待多久
- 寒冰選 1、2、3（不做預算：「我們不缺錢」）。
- 1：右下角圓鈕（`.fab`，想你愛心和挑一件）往下滑時收起來（`html.fab-away`），停下來 0.7 秒或往上滑再出來；換頁時網站自己捲動不算（`fabQuietUntil`，`src/21-nav.js`）。
- 2：加一站的輸入框自己一行，下面一排是＋時間、貼上地圖、加入（輸入框在 HTML 裡移到最前面）。
- 3：編輯一站多「待多久」（`st.stay` 分鐘，30 分～4 小時）。下一站沒填時間就用上一站時間＋待多久推出來（`stopTimes()`，畫面上淡一點），約會卡標題寫「13:00–19:00」（`dateSpan()`），加到行事曆的結束時間也用待多久（沒填才多算 1 小時），行事曆說明也帶推出來的時間和備註。推出來的時間不存，只算。

### v372（2026-12-03）行程中間的交通、時間自己打、改字排版
- 寒冰：行程中間加交通選項（可選），時間我們自己手動填。點兩站中間的「＋ 怎麼去」：選交通方式，下面「路上要多久（可不填）」自己打「□ 小時 □ 分」（`st.goMin` 分鐘，離開那兩格或按 Enter 才存）。那一段顯示「機車 · 20 分」，只填時間就是「路上 20 分」（`legLabel()`）。編輯一站的「待多久」也改成自己打（`durHtml()`／`readDur()` 共用），原本的固定選項拿掉。
- 推算時間：上一站時間＋待多久＋路上要多久（`stopTimes()`）。選單選完不會馬上收起來（`openLeg`）。
- 寒冰截圖：想一起做的事「改字」時排版全亂（輸入框被塞進一行一件的格子，字變成一個字一行）。改成放在下面那一整行（`.wish-extra`）。另外改字、編輯一站、打路上多久的時候，清單不重畫（以前資料一同步，打到一半的字和鍵盤會不見）。
- 時間軸的圓點改成畫在站名旁邊（`.tl .stop-x::before`），交通選單打開時圓點不會跑到選單旁邊；最後一站的線從站名往上畫。站名 `pointer-events:none`，點站名一樣打開編輯（測試抓到：一開始改完點站名沒反應）。
- 小毛病：彈出卡片關到一半（淡出 0.26 秒）不再擋手指（`.pop-wrap.closing`）；打開後馬上關掉不會卡在「關到一半」。

### v373（2026-12-03）維護與程式整理（畫面和功能完全不變）
- **拆大檔案**：`src/18-dates.js`（原 2,045 行）拆出 `18b-capsules-memories.js`（自訂題庫、時光膠囊、回顧、浮動卡片、月曆工具）；`src/21-nav.js`（原 1,818 行）拆出 `21b-replies-nudges.js`（今天日記、回應、提醒條、禮物點子）；`src/22-apps-script-orig.js`（原 1,504 行）拆出 `22b-book-sync-hug.js`（回憶書、重連、新版吊牌、想你彈窗、週回顧）。同步更新 `src/README.md`、`GEMINI.md`、`HANDOFF.md`（並清掉過時的 `app.js` 敘述）。
- **自動檢查補 2 道防呆**：`tools/check.js` 新增檢查 `news.json` 版本號與 `sw.js` 一致，以及 `style.css` 系統深色與手動深色變數完全同步。
- **樣式整理**：`style.css` 安全合併 20 組重複分散的頂層選擇器（保留有覆蓋順序關聯的規則），前後 48 張截圖比對確認畫面一致。
- **程式碼整理**：把 `face()`、`renderWishes()`、`renderDates()`、`bindPull()` 四個超長函式拆出清楚的輔助函式（`faceDecoSvg`／`faceWearSvg`、`wishRowHtml`／`openWishEdit`／`bindWishEvents`、`dateCardHtml`／`openDateTitleEdit`／`openStopEditor`／`bindStopAddForm`／`bindDateEvents`、`ptrInitDom`／`ptrMeasureUb`／`ptrBurstHearts`）；統一剩下 7 處直接呼叫 `localStorage` 的地方改用 `lsGet`/`lsSet`/`lsDel`/`lsJson`（`lsSet` 改回傳布林值）；集中命名下拉刷新與圓鈕捲動收起的手感常數。

### v374（2026-12-03）修好縮圖名字標籤超出邊界
- 寒冰截圖：月曆下方三欄縮圖上，自己的照片顯示「寒冰（我）」再加說明圖示（💬）太寬，圖示被縮圖右邊切掉一半。原因：三欄縮圖寬度只有約 90～98px、`.wall-grid .nm` 沒設 `max-width`，且 `.wall-grid .nm svg.ic` 漏寫縮小成 12px（吃到了原本 16px）。
- 修法：`photoBtn()` 把「（我）」包進 `.nm-me`（大圖照常顯示，三欄小縮圖 `.wall-grid .nm-me` 隱藏）；`.ph-slot .nm, .wall-grid .nm` 補上 `max-width:calc(100% - 8px);overflow:hidden`，`.wall-grid .nm svg.ic` 統一縮成 12px 並設 `flex:none`。
- 測試：`browser-test.mjs` 的真實資料檢查新增驗證每張 `.wall-grid button .nm` 不能超出縮圖邊界或被裁切。

### v375（2026-12-03）抽題兩個人的回答自動對齊
- 寒冰截圖：今日抽題揭曉時，上面「寒冰（我）」5 個字、下面「夏夏」2 個字，造成兩個人的回答文字開頭沒有對齊（不像下面過關紀錄有對齊）。
- 修法：`src/16-draw.js` 把回答文字包進獨立 `<span>`；`style.css` 的 `.reveal .rev-row>span` 改用兩欄 grid（`5.2em 1fr`，間距 `8px`），讓名字欄固定寬度，兩個人的回答開頭和多行折行都自動對齊。
- 測試：`browser-test.mjs` 新增驗證抽題揭曉後兩列回答的左邊位置差 ≤ 1px。

### v376（2026-12-03）抽題揭曉按表情、設定頁看新版說明與開發工具升級
- **今日抽題揭曉可直接按表情**：`src/16-draw.js` 在揭曉（`over`）後的回答框共用 `ansReacts(a)`，看到對方答案當下就能直接點愛心／笑哭互動，與過關紀錄同步。
- **設定頁版本號點一下看這版改了什麼**：`src/22-apps-script-orig.js` 把 `#appVer` 改成可點擊的 44px 置中按鈕，共用 `whatsNew()` 展開 `.ver-note` 顯示 `news.json` 的新版說明。
- **開發與自動檢查工具**：新增一鍵安全換版工具 `tools/bump.mjs`（無 BOM UTF-8 同步更新 `sw.js`、`index.html`、`manifest.webmanifest`、`news.json`、`GEMINI.md`、`HANDOFF.md`）；`tools/check.js` 排版檢查改為優先使用本機快取、離線也能跑；`.github/workflows/check.yml` 與 `remind.yml` 升級到 `checkout@v5`、`setup-node@v5`、`upload-artifact@v6` 消除 Node 20 棄用警告。
- **程式維護收尾**：把 `renderChart()`、`drawGacha()`、`saveRecapImage()` 拆出輔助函式（`chartPoints`／`bindChartPick`、`gachaPool`、`recapPickImgs`），並把本機暫存檔加進 `.gitignore`。

### v377（2026-12-03）今天頁不重複提醒、心情列淡出、按鈕手感與約會細節
- **今天頁不重複顯示明天紀念日**：`src/11-today-extras.js` 的 `renderCountdown()` 在下面 `#remindNudge` 已經顯示明天紀念日時不再重複出現；點「知道了」時 `renderRemind()` 會順手重算。
- **日記心情列淡出與按鈕手感**：`style.css` 幫 `.mood-chips` 加上右側柔和漸層淡出提示可橫滑；把 `.btn.ghost.small` 補到 `min-height:34px`、`.pal-st` 加高內距與觸控熱區，單手更好點。
- **約會「挑一件」圓鈕自動讓位**：`src/21-nav.js` 新增 `syncFabDodge()`，當「想一起做的事」的「記下來」按鈕剛好在右下角附近時，紫色圓鈕自動縮起避開（`.fab.fab-dodge`）。
- **約會行程細節**：`src/18-dates.js` 的 `dateSpan()` 改為最後一站沒填待多久時也顯示起始～最後一站時間；`style.css` 把展開一站時的「刪除」按鈕改成柔和紅字，避免跟「編輯」誤按。

### v378（2026-12-03）約會一鍵複製行程表、抽題等待小角色劇場
- **約會一鍵複製文字行程表**：`src/18-dates.js` 新增 `dateShareText(d)`，把日期、標題、時間區間、每站時間／交通／待多久／備註／地圖連結與整天路線整理成好讀的純文字；約會卡底部加上「複製行程」鈕（`[data-copydate]`），共用 `copyText()` 一鍵複製貼到 LINE。
- **抽題等對方回答的小角色小劇場**：`src/16-draw.js` 新增 `drawWaitHtml(mine)`，當剛好一個人答完、等另一人揭曉時，顯示兩個小角色加對話氣泡與浮動小點（只動 `transform`/`opacity` 省電），兩人都答完自動收起換成揭曉回答框。
- **測試**：`browser-test.mjs` 新增驗證約會複製行程文字、抽題等待小劇場出現與揭曉後收起。

### v379（2026-12-04）下拉刷新與更新動畫更滑順
- **消除重排與重繪**：`style.css` 把「有新版」吊牌收起動畫（`ubOut`）改成純 GPU 的 `transform`＋`opacity`（不再每格改 `max-height`/`padding`/`margin`），同時拿掉 `src/12-pull-refresh.js` 更新中每格呼叫 `getBoundingClientRect()` 的強制同步重排。
- **表情與愛心純 GPU 合成**：小角色三種表情（`.ptr-p .pm`）改用 `opacity`＋`visibility` 疊放切換（原本用 `display:none/block` 拉過門檻會重排）；愛心由下往上填滿改用雙層反向 `translate3d`（`.hclip`/`.hfill`）取代每格重繪的 `clip-path`。
- **彈回更俐落**：`flyAway()` 彈出距離調緊為 `-90`，並把收尾的 `renderAll()` 放到下一格 `requestAnimationFrame`，不跟動畫尾段搶時間。

### v380（2026-12-04）月曆快跳月份、膠囊進度條、點心情快搜、語音聲波、照片牆回頂端
- **月曆快跳月份**：`index.html` 與 `src/19-calendar.js` 在 `#calTitle` 蓋上透明 `<select id="calMonthSel">`，點中間年月就能直接跳到最早紀錄～未來一年的任意月份。
- **時光膠囊倒數進度條**：`src/18b-capsules-memories.js` 的 `renderCapsules()` 依封存日與解鎖日算出進度百分比，在每顆封存中膠囊底下加上細細的 `.cap-bar` 進度條。
- **點日記心情快搜**：`src/13-presence.js` 的 `diaryDl()` 把心情詞做成 `.mood-tag` 按鈕，`src/14-diary.js` 點擊後自動開全部日記並填入搜尋框篩出相同心情的日子。
- **語音收音聲波動畫**：`index.html` 的 `#dMic` 加入三條 `.mic-wave` 線條，收音中以純 GPU `scaleY` 跳動（含 `prefers-reduced-motion`）。
- **照片牆回頂端圓鈕**：`index.html` 新增 `#phTop`（`.top-fab`），`src/21-nav.js` 在照片牆滑超過 480px 時顯示，點一下滑順回到最上面。
- **測試**：`browser-test.mjs` 新增驗證月曆快速跳月份與封存中膠囊進度條。

### v381（2026-12-04）全站珍藏改為書籤圖示
- **為什麼**：日記標題右側同時有「幸福指數（星星＋分數）」和「珍藏按鈕（星星）」，兩顆星星緊貼著容易看混。
- **改了什麼**：新增線條書籤圖示 `bookmark`（`src/01-core.js`），把日記卡片珍藏按鈕（`src/14-diary.js`）、日記「珍藏」篩選鈕（`index.html`）、照片大圖「珍藏」按鈕（`index.html`、`syncLbFav`）與照片牆珍藏角標（`src/06-photos.js`）全面換成書籤，空狀態提示也同步改為「書籤」；星星專屬於幸福指數分數。

### v382（2026-12-04）日記回頂端、膠囊拆開感想、今天頁回憶卡與全站健檢
- **改了什麼**：
  1. 全部日記（`#diaryMore`）展開並往下滑深後，同樣顯示「回到最上面」小圓鈕（`src/21-nav.js`、`style.css`）。
  2. 拆開後的時光膠囊新增「寫下拆開感想」功能，兩人各可留一句感想並隨時修改，存在膠囊文件的 `notes` 欄位（`src/18b-capsules-memories.js`、`style.css`）。
  3. 今天頁新增「那天的我們」精簡回憶卡（`#otdToday`），支援 1 週前、1 個月前、3 個月前、半年前、歷年的今天，點一下直接展開完整回憶（`index.html`、`src/18b-capsules-memories.js`、`style.css`）。
  4. 補上拆開感想與今天頁回憶卡測試（`tools/test/browser-test.mjs`），並執行全站深度健檢（`tools/test/audit.mjs`），抓出小角色常駐動畫掛在 SVG 內層 `<g>` 與紀念日 `dayGlow`/稱號 `tiGlow` 動到 `filter` 造成閒置每秒 60 次重畫，改為 SVG 外層純 GPU 合成，閒置重畫歸零。

### v383（2026-12-04）語音日記停頓不斷線、約會路線精準帶入交通方式
- **改了什麼**：
  1. 「用說的寫日記」（`src/15-voice.js`）：使用者沒按停止前，瀏覽器若因停頓自動斷掉收音會隔 120ms 自動接續重聽，且連續多次無聲或送出／切到背景會自動停止。
  2. 約會行程 Google 地圖（`src/18-dates.js`、`style.css`）：新增 `mainModeOf()`，即使只填了其中幾段交通方式，整天路線與當天第一站導航都會帶入對應的 `travelmode`；大眾運輸不加 `dir_action=navigate` 避免 Google 地圖忽略大眾運輸；檢視模式下每一段的交通標籤也變成可直接點開該段路線的連結。

### v384（2026-12-04）大圖下拉關閉手感、願望禮物進場彈出與縮圖按壓回饋
- **改了什麼**：
  1. 照片大圖往下拉關閉（`src/07-lightbox.js`、`style.css`）：下拉時黑幕背景依拖曳距離同步淡出透出照片牆、工具列淡出（`.lb-drag-y`），照片同時微微跟隨水平與垂直移動並縮放，放手超過門檻平滑滑出收合、未超過彈性歸位。
  2. 新增願望（`src/17-wishes.js`）與禮物點子（`src/21b-replies-nudges.js`）送出時飄出對應線條小圖示（`popFloat`）並幫新列加上 `.just-in` 進場彈出動畫；書籤珍藏改飄 `✨`（`src/01-core.js`）。
  3. 照片牆、日記照片條與膠囊照片縮圖加上 `:active` 輕微按壓微縮回饋（`style.css`）。

### v385（2026-12-04）修正大圖下拉關閉瞬間閃回與重播縮回動畫
- **原因**：v384 在下拉關閉的 `setTimeout` 裡先執行 `lbResetZoom()` 與移除 `.lb-out`，再呼叫非同步的 `closePhotoByUser()`（`history.back()`），導致照片在關掉前瞬間恢復不透明並重播第二次縮回動畫。
- **修正**：下拉關閉時改設 `lbNoZoom = true` 直接呼叫 `closePhotoByUser()`，延後到 `closePhotoNow()` 隱藏大圖後才清除 `.lb-drag-y` / `.lb-out` 與樣式；並於 `.lb-drag-y` 移除背景模糊讓拖曳更俐落。

### v386（2026-12-04）照片牆、成就頁與大圖彈窗流暢度優化
- **實測**：以 4 倍 CPU 降速逐頁量測切頁、左右滑換頁、捲動、大圖開關／換張／下拉、彈窗開關與左滑刪除，找出照片牆（卡頓 10 格）、成就頁（6 格）與大圖打開的瓶頸。
- **改了什麼**（`style.css`）：
  1. 照片牆每日標題 `.wall-day h3` 移除逐列疊加的 `backdrop-filter`，改為高質感半透明膠囊，大幅減少切頁與捲動時的模糊重繪（4 倍降速切頁掉幀 10→4）。
  2. 成就頁 `.rung` 加上 `content-visibility:auto`、`.badges` 加上 `contain:layout style`（4 倍降速切頁掉幀 6→1）。
  3. 大圖背景模糊由 `blur(16px)` 調整為 `blur(8px)` 並微調不透明度，手機底部滑出彈窗 `.pop-card` 加上 `will-change:transform` 並加快至 `0.34s`，開合更跟手。

### v387（2026-12-05）修好約會 Google 地圖路線、分開地點欄位與直覺介面
- **原因**：Google 地圖網址（`api=1`）官方僅支援 `driving`/`walking`/`bicycling`/`transit`，之前「機車」傳 `two-wheeler` 以及 3 站以上大眾運輸帶 `waypoints` 常讓手機 Google 地圖空白跑不出路線；且活動文字與地點混在一起容易把「吃晚餐」當地址送去導航。
- **改了什麼**（`src/18-dates.js`、`style.css`）：
  1. 機車路線改帶 Google 地圖保證相容的 `driving` 並在選單誠實標註進地圖後可一鍵切機車；多站大眾運輸整天路線不硬帶 `transit` 避免空白，各段單獨點「路線」維持精準 `transit`。
  2. 每站新增獨立選填 `place` 欄位（完全相容沒有 `place` 的舊資料）；明確清空地點的純活動不顯示地圖也不塞進路線。
  3. 加一站表單改為「內容＋時間＋加入」與「地點（選填）＋貼上地圖＋找地點」清楚兩排，編輯表單也同步加上地點欄與「貼上地圖」鈕。

### v388（2026-12-06）修正點心情快搜跳轉、優化日記與中文搜尋流暢度
- **改了什麼**：
  1. 修正點日記卡片裡的「心情」標籤時誤跳到 `diary` 頁的問題，正確切到 `calendar`（回憶 → 全部日記）並展開篩選（`src/14-diary.js`）。
  2. 搜尋日記首批筆數由 30 篇調為 15 篇，減半單次繪製與標亮工作量（`src/14-diary.js`）；所有搜尋框在注音／中文組字中（`isComposing`）先不重複重畫，組完字才篩選（`src/24-boot.js`）。

### v389（2026-12-06）修正未填地點的活動文字送進 Google 地圖導致卡死
- **原因**：從願望加入或舊行程若只寫活動文字（例如「一起吃woosa的鬆餅」「一起看恐怖電影」）卻沒填實際地點，按路線時會被當成起點／終點送進 Google 地圖，造成一直卡在「正在尋找最佳路線…」。
- **改了什麼**（`src/18-dates.js`、`style.css`）：
  1. 新增 `hasConfirmedPlace()`：只有填了地點欄、貼了地圖連結、或從願望找地點帶入 `｜店名` 的站才會送進 Google 地圖路線。
  2. 沒填地點的兩站之間改顯示虛線「先填地點」鈕，點一下直接展開該站並聚焦地點欄、提示填上店名或貼 Google 地圖連結，不再開啟會卡死的地圖。

### v390（2026-12-06）修正活動名稱＋短網址仍被送進路線
- **原因**：舊行程或貼了短網址時，`st.text` 為「活動名稱＋短網址」（例：`一起吃woosa的鬆餅 https://maps.app.goo.gl/...`）。v389 的 `hasConfirmedPlace()` 看到短網址就放行，但 `placeOf()` 把短網址砍掉後只剩活動文字送進 Google 地圖路線，導致還是卡在「正在尋找最佳路線…」。
- **改了什麼**（`src/18-dates.js`、`tools/test/browser-test.mjs`）：
  1. 拆出 `mapLinkOf(st)` 專門拿 📍 單點連結，只有短網址也打得開原本的店；`whereOf(st)` 則嚴格只認 `st.place` 裡的店名／地址或 `｜店名`，不把「活動名稱＋短網址」送進路線。
  2. `mapFromShare()` 補上從完整網址拆解 `/maps/place/店名` 或 `@座標`；貼上地圖只抓到連結沒有店名時，跳出提示請補打一下店名並聚焦地點欄。

### v391（2026-12-06）約會行程把做什麼、店名、地圖連結分成三欄
- **改了什麼**（`src/18-dates.js`、`style.css`、`tools/test/browser-test.mjs`）：
  1. 「加一站」表單與「編輯站」表單全面拆成三個清楚欄位：**做什麼**（`st.text`）、**店名／地址**（`st.place`，算路線與導航用）、**Google 地圖連結**（`st.url`，點 📍 直接開那間店用）。
  2. `mapLinkOf(st)` 優先讀取 `st.url`，舊資料沒 `st.url` 時自動相容 `st.place`／`st.text` 裡的連結；「貼上」按鈕把連結與店名自動填入對應欄位，不再把網址混進文字裡。

### v392（2026-12-06）約會加一站可收合、防長按彈窗與智慧貼上
- **做了什麼**（`src/18-dates.js`、`style.css`、`tools/test/browser-test.mjs`、`tools/test/audit.mjs`）：
  1. **長按地點／路線不再跳出瀏覽器「儲存／下載連結」**：對約會卡、`#dateToday`、月曆行程裡的地圖與路線連結加上 `-webkit-touch-callout:none` 並攔截 `contextmenu`，同時幫單站編輯表單加上 `autocomplete="off"`。
  2. **「加一站」預設收合**：用 `openAdd` 狀態控制，每張約會卡平常只顯示一顆虛線按鈕「＋ 加一站／加第一站」，點了才展開「貼上地圖／去地圖找＋三欄表單」，送出或按「收起」就自動收回來，畫面清爽不擁擠。
  3. **人性化智慧貼上與店名管理**：新增共用 `fillMapShare()`／`applyMapShare()`／`bindSmartPaste()`，無論把 Google 地圖分享文字貼到「做什麼」、「店名／地址」或「地圖連結」哪一格都會自動拆開填好；不填「做什麼」只填店名也能直接加入；單站 `.stop-place` 統一換行對齊、編輯列有店名時多一顆「複製店名」，`dateShareText()` 一鍵複製行程同步帶入 `st.place` 與 `st.url`。

### v393（2026-12-06）全站 10 項人性化操作升級
- **做了什麼**（`index.html`、`style.css`、`src/06-photos.js`、`src/07-lightbox.js`、`src/14-diary.js`、`src/16-draw.js`、`src/17-wishes.js`、`src/18-dates.js`、`src/18b-capsules-memories.js`、`src/20-backup.js`、`src/21b-replies-nudges.js`、`tools/test/browser-test.mjs`）：
  1. 約會「加一站」裡可點「從願望挑」直接挑還沒排進去的心願排入行程。
  2. 「想一起做的事」新增區預設收合（點「＋ 記一件想一起做的事」才展開、記完自動收），貼上 Google 地圖分享文字自動整理成乾淨店名。
  3. 寫日記打字時即時顯示「已自動留著草稿」提示與一鍵「清除草稿」。
  4. 長篇日記在列表頁預設摺疊，點「展開全文」／「收起」可自由切換；搜尋時會自動展開。
  5. 照片牆跨 2 個月以上自動出現月份快速選單（`#wallMonthSel`），選月份平滑捲過去。
  6. 看照片大圖時可直接點上面的日期小按鈕跳去「那一天的回憶」。
  7. 每日抽題自己答完等對方時，小劇場下面多「戳一下對方來答題」，按下去傳送推播提醒對方。
  8. 長按「想你」補上「好想抱抱」、「吃飯了嗎」、「下班見」日常快捷短句。
  9. 時光膠囊「寫一封」預設收合，點「＋ 寫一封時光膠囊」才展開，封存後自動收起（有草稿會自動打開）。
  10. 禮物點子放寬網址長度、貼入網址自動收成「開啟連結」小按鈕，並可順手填寫預算。

### v394（2026-12-06）約會順延、補寫昨天、純淨看圖、搜照片與隨機穿搭
- **做了什麼**（`index.html`、`style.css`、`src/06-photos.js`、`src/07-lightbox.js`、`src/10-wardrobe.js`、`src/14-diary.js`、`src/18-dates.js`、`src/20-backup.js`、`src/24-boot.js`、`tools/test/browser-test.mjs`）：
  1. **約會整組時間「一鍵順延／提前」**：展開約會卡「⋯」選單後提供 `-15分`、`+15分`、`+30分` 快速調整整天各站時間（附「復原」提示按鈕），透過 `shiftDateStops()` 與 `mutateStops()` 交易式存檔。
  2. **寫日記一鍵切換「補寫昨天」**：在「今天的心情」右上角新增 `#dYestBtn` 按鈕，不用展開「多寫一點」即可在今天與昨天之間一鍵切換並同步草稿狀態。
  3. **看大圖輕點切換純淨模式**：在 `#lightbox` 輕點照片（避開雙擊放大與按鈕區域）即以平滑透明度切換 `.lb-clean` 隱藏上下文字與工具列，再點一下或關閉／寫話時自動還原。
  4. **照片牆收合式搜尋框**：在照片牆工具列新增放大鏡按鈕（`#phSearchBtn`），點開輸入關鍵字或日期即時篩選（共用 `bindSearch`），收起時若含關鍵字會一併清空還原。
  5. **換裝間「隨機穿搭」＋「一鍵全脫」**：抽出共用 `saveWear()`，在已解鎖配件時顯示「🎲 隨機穿搭」與「一鍵全脫」，一鍵混搭不同部位或清空恢復素顏。

### v395（2026-12-06）設定頁順手改版與全項功能測試
- **改了什麼**（`index.html`、`style.css`、`src/03-score.js`、`src/19-calendar.js`、`src/21-nav.js`、`src/21b-replies-nudges.js`、`src/22-apps-script-orig.js`、`src/24-boot.js`、`tools/test/browser-test.mjs`）：
  1. **最常用設定置頂**：設定頁最上方獨立放置快速卡片（`.set-quick`），不用展開就能直接切換「外觀顏色」（`#segTheme`）與「字體大小」（`#segFont`）。
  2. **分組清楚＋手風琴展開**：「外觀與版面」拆成「手感與偏好」（`#prefs`）和「版面順序與顯示」（`#layoutBox`）兩列；點擊頂層設定列展開時自動收合前一列（不影響內層設定步驟與既有測試）；關閉震動回饋時自動隱藏 `#hapticExtra`（強度與測試按鈕），切換震動或強度時直接震一下試手感。
  3. **每列右側即時狀態摘要**：補齊 `#prefsState`、`#layoutState`、`#bdayState`、`#installState`、`#bkState`、`#picState`，不展開就能一眼看懂目前狀態；並修正 `#hapticTest` 在 iPhone 上觸發 `iosHaptic()` 卻誤顯示「這個瀏覽器不支援震動」的問題。
  4. **設定頁全項自動化測試**：在 `tools/test/browser-test.mjs` 新增 v395 區塊，實測快速區、手風琴、手感與偏好、版面隱藏與恢復、生日防呆與雙方儲存、主畫面說明、推播晚上提醒、文字／完整備份匯出與檔案補回資料、照片空間掃描、原圖網址驗證、垃圾桶復原與更換暗號驗證。

### v396（2026-12-06）照片圖示、留言編輯復原、約會快選、防誤滑與推播分類直達
- **改了什麼**（`index.html`、`style.css`、`src/02-celebrate.js`、`src/06-photos.js`、`src/07-lightbox.js`、`src/13-presence.js`、`src/14-diary.js`、`src/15-voice.js`、`src/18-dates.js`、`src/21-nav.js`、`src/21b-replies-nudges.js`、`src/22b-book-sync-hug.js`、`src/23-push.js`、`src/25-firebase.js`、`tools/test/browser-test.mjs`）：
  1. **#2 今天的照片線條圖示與點字改說明**（`src/06-photos.js`、`style.css`）：把照片右下角編輯鈕從表情符號換成線條圖示（`pencil`／`message`），並將自己寫的照片說明變成可點擊按鈕（`.ph-note.can-edit`），點字直接開啟編輯。
  2. **#3 日記／照片留言編輯與 5 秒刪除復原**（`src/21b-replies-nudges.js`、`style.css`）：新增 `openReplyEdit()` 與 `restoreReply()`，點自己的留言或鉛筆按鈕即可原地修改並顯示「（已編輯）」，刪除文字留言會彈出 5 秒「復原」提示。
  3. **#5 約會加一站常用時間＋待多久快捷鈕**（`src/18-dates.js`、`style.css`）：新增 `QUICK_TIMES`（`11:00`／`14:00`／`18:00`／`20:00`）與 `QUICK_STAYS`（`30分`／`1小時`／`2小時`）快捷膠囊按鈕，一點即填、再點取消。
  4. **#7 左右滑換頁防誤觸**（`src/21-nav.js`）：提高水平判斷門檻（`SWIPE_LOCK_X`／`SWIPE_RATIO`）並將 `.mood-chips`、`.sa-times`、`.se-stays`、`.stop-add`、`.stop-editor`、`.push-cats` 等納入保護，斜滑捲動或橫滑列不再誤換頁。
  5. **#8 離線暫存筆數、重試連線與同步通知**（`index.html`、`src/02-celebrate.js`、`src/13-presence.js`、`src/22b-book-sync-hug.js`、`style.css`）：`offlineQueued` 追蹤離線期間寫入筆數，橫幅顯示「已暫存 N 筆」＋「重試連線」鈕，連回網路時明確通知暫存資料已同步給對方。
  6. **#9 推播通知類別自訂與點通知直達**（`index.html`、`src/23-push.js`、`src/14-diary.js`、`src/15-voice.js`、`src/07-lightbox.js`、`src/21-nav.js`、`src/25-firebase.js`）：設定頁新增 6 類推播開關（`PUSH_CATS`，存在 `prefs.mute` 並在 `sendPush()` 過濾）；通知連結改帶 `#entry:id`／`#photo:id`，點開通知直接捲動閃亮該篇日記或打開該張照片大圖。

### v397（2026-12-06）修好日記「⋯」選單同步時自動收合
- **原因**：日記卡片「⋯」選單（`.entry-menu`）展開狀態原本只留在畫面上，送出日記或背景同步重畫時會自己縮回去，也導致 iPhone WebKit 自動測試偶爾點不到編輯。
- **改了什麼**（`src/14-diary.js`、`src/21b-replies-nudges.js`、`src/21-nav.js`）：新增 `entryMenuOpen` 記住目前打開「⋯」的那篇日記 id，同步重畫時維持展開；點編輯、刪除或切換分頁時自動清掉。

### v398（2026-12-06）修好備份還原完成訊息不被同步重畫洗掉
- **改了什麼**（`src/19-calendar.js`、`src/20-backup.js`、`tools/test/browser-test.mjs`）：`showLastBackup()` 在背景同步重畫時不覆寫「補回完成」等提示訊息（只在主動匯出備份或原本空著／顯示上次日期時更新），並調整 iPhone WebKit 相容的觸控／離線測試寫法。

### v399（2026-12-07）程式碼重構優化、樣式整理與測試模組化
- **改了什麼**（`src/02-celebrate.js`、`src/06-photos.js`、`src/07-lightbox.js`、`src/10-wardrobe.js`、`src/11-today-extras.js`、`src/12-pull-refresh.js`、`src/17-wishes.js`、`src/18-dates.js`、`src/21-nav.js`、`src/21b-replies-nudges.js`、`src/22-apps-script-orig.js`、`src/23-push.js`、`style.css`、`tools/test/browser-test.mjs`、`tools/test/suites/*`）：
  1. **抽取共用偏好存檔工具 `savePref()`**：整理原本散落於 `saveWear`（`src/10-wardrobe.js`）、`savePalState`（`src/11-today-extras.js`）、`#segEve`（`src/21-nav.js`）、`markBkOwner`（`src/22-apps-script-orig.js`）、`paintPushCats`（`src/23-push.js`）共 5 處的 `x~prefs` 讀寫與樂觀更新／失敗回滾流程。
  2. **拆分 4 個超長函式／區段**：`renderTodayPhotos()` 拆為 `todayPhotosHtml()` + `bindTodayPhotosEvents()`（`src/06-photos.js`）；大圖手勢具名為 `bindLightboxGestures()` 並抽出 `lbClampPan`、`lbDragClose`、`lbSetZoomStyle`、`lbBindMouseZoom`（`src/07-lightbox.js`）；下拉重新整理抽出 `ptrMix()`、`ptrDrawFrame()`、`ptrSpring()`、`ptrBindResume()`（`src/12-pull-refresh.js`）；`bindDateEvents()` 拆為 `bindDateStopEvents()` + `bindDateCardEvents()`（`src/18-dates.js`）。
  3. **抽齊 `flashEl()` 與 `openInlineEdit()`**：將「捲動到指定元素並閃亮 1.6 秒」（4 處）與「就地編輯框建立／存檔／還原」（`openWishEdit`、`openDateTitleEdit`、`openReplyEdit` 共 3 處）統一收進 `src/02-celebrate.js` 共用。
  4. **整併 `style.css` 重複頂層選擇器**：在不改變任何覆蓋順序的前提下合併 18 組重複規則，並以 48 張截圖逐張像素比對驗證畫面零變動。
  5. **瀏覽器測試模組化**：將 `tools/test/browser-test.mjs` 依功能拆分為 `tools/test/suites/01-core-flow.mjs` ～ `04-settings-recent.mjs`，保留原測試指令相容並支援 `node tools/test/browser-test.mjs <關鍵字>` 單跑指定模組。
  6. **減少無謂全站重算**：`bindSeg()` 只在切換幸福指數區間（`hRange`）時重畫折線圖；`openReplyEdit()` 改用局部 `refreshReplyViews()` 重畫留言與通知提示，不再觸發全頁 `renderAll()`。

### v400（2026-12-07）約會與路程規劃 7 項人性化升級
- **改了什麼**（`index.html`、`style.css`、`src/18-dates.js`、`tools/test/suites/04-settings-recent.mjs`）：
  1. **路上時間快捷按鈕＋整趟套用交通工具**：`legHtml()` 的 `.leg-pick` 內新增 `QUICK_GO_MINS`（`10分`～`1小時`）快選膠囊與「整趟都用（機車／開車／大眾運輸／走路）」按鈕（3 站以上顯示），新加入的後續站點也自動沿用目前主要交通工具。
  2. **「去地圖找」自動搜尋與回來主動提示貼上**：`findMapUrl()` 依已填的店名或活動關鍵字直接帶到 Google 地圖搜尋，點出去（加站／編輯站皆有）記住 `dateMapBack()`，切回頁面在 `.stop-add` 亮出「找到地方了嗎？貼上剛找的地點」提示列。
  3. **「路線 (m/n)」缺站提示＋多站大眾運輸分段小卡 `#routePop`**：`routeMeta()`＋`routeBtn()` 清楚標示還差幾站沒填地點並提供「補地點」直達編輯；超過 2 站的大眾運輸路線改開 `#routePop`（`openRoutePop()`／`renderRoutePop()`），每段各自一鍵看轉乘並可直接點選車程分鐘數。
  4. **時間太趕／倒置提醒＋一鍵「順著往後推」**：`stopTimes()` 偵測上一站結束加路上時間超過下一站時間，在站點旁顯示 `.stop-warn` 提醒與 `[data-reflow]`（`reflowStopsFrom()`，可復原）。
  5. **整趟移動總時間統計＋一鍵「反轉順序」**：`dateTravelSummary()` 在卡片標頭顯示移動總時間；卡片「⋯」選單新增 `reverseDateStops()` 反轉站序並同步保留時間槽與對應路段交通（附復原）。
  6. **直接在兩站之間插入一站**：單站展開選單新增「後面插一站」（`[data-insafter]`＋`openAddAfter`），表單直接展開於該站下方（`stopAddFormHtml()`）送出即插在該位置。
  7. **約會當天現場卡片與行事曆升級**：`nowBanner()` 顯示本段交通方式、推算時間倒數、再下一站「接著去」預告與一鍵「延後 15 分」（`[data-shiftnow]`）；`addToCalendar()` 將第一站地點寫入 Google 日曆與 `.ics` 的 `LOCATION`。

### v401（2026-12-07）地圖與交通操作 6 項人性化升級
- **改了什麼**（`index.html`、`style.css`、`src/18-dates.js`、`tools/test/suites/04-settings-recent.mjs`）：
  1. **交通選單展開時按鈕換成「收起」＋點外部自動收起**：`.leg-btn` 展開時改為顯示 `.leg-close`（`▲ 收起`），點擊 `.tl-leg` 外面空白處即自動收起。
  2. **編輯站點點「去地圖找」切回主動提示＋更乾淨的搜尋關鍵字**：`findMapUrl()` 過濾開頭常見動詞與量詞；`setDateMapBack(did, sid)` 與 `mapBackBarHtml()` 同時支援編輯舊站點與新增站點切回貼上。
  3. **支援 Apple 地圖連結＋自動保留連鎖店分店地址**：`MAPS_RE` 與 `mapFromShare()` 新增解析 `maps.apple.com` 及 `?q=`／`?address=`；`fillMapShare()` 偵測簡短店名搭配第二行地址時自動合成帶分店地址的 `place`。
  4. **單站展開直接提供「導航過去」**：`dateCardHtml()` 的 `.tl-edit` 對有地點的站顯示 `[data-navhere]`，隨時都能從現在位置直接導航去那一站。
  5. **混合交通與 10 站以上自動提供「分段路線小卡」**：`routeMeta()`、`routeBtn()` 與 `renderRoutePop()` 支援大眾運輸、混合交通、超過 10 站及 3 站以上分段檢視，每段依各自交通方式開導航。
  6. **單站一鍵「找附近」**：展開單站新增 `[data-nearby]` 與 `.tl-nearby`，一按展開「美食／咖啡廳／停車場」周邊搜尋。

### v402（2026-12-07）修好編輯留言時背景同步打斷輸入框
- **改了什麼**（`src/21b-replies-nudges.js`）：`renderDiaryToday()` 在正在操作 `.reply-edit-form` 時暫緩重畫，`openReplyEdit()` 的 `onSave`／`onCancel` 先移除表單再局部刷新，避免剛送出或同步回來重畫時把編輯中的留言框洗掉。

### v403（2026-12-07）全站搜尋、照片多選、輪播調速、月曆篩選與編輯補齊
- **改了什麼**（`index.html`、`style.css`、`src/06-photos.js`、`src/08-slideshow.js`、`src/18b-capsules-memories.js`、`src/19-calendar.js`、`src/21-nav.js`、`src/21b-replies-nudges.js`、`src/24-boot.js`、`tools/test/suites/04-settings-recent.mjs`）：
  1. **#2 禮物點子與自訂題庫補齊原地修改**（`src/21b-replies-nudges.js`、`src/18b-capsules-memories.js`）：禮物點子加 `[data-giftedit]` 與 `openGiftEdit()`（同步改品名／連結與預算）；自訂題庫加 `[data-cqedit]` 與共用 `openInlineEdit()`。
  2. **#3 全站統一搜尋 `#searchPop`**（`index.html`、`src/18b-capsules-memories.js`、`src/24-boot.js`、`style.css`）：功能表加第 6 格 `#searchAllBtn` 成為 3×2 對稱排版，實作 `gsCollect()`／`renderGlobalSearch()` 同時搜尋日記、照片、約會、願望、已過關抽題與已解封膠囊（嚴格排除未解封膠囊），支援分類篩選與點擊跳轉。
  3. **#4 照片輪播補齊體驗**（`src/08-slideshow.js`、`style.css`）：右上加 `#showSpeed`（慢 7s／中 4.6s／快 2.8s，`love-base-show-speed`），修正 `showToggle()` 暫停後接續同一張播放，下方加 `#showOpenLb`（開大圖）與 `#showOpenDay`（看那天）並透過 `closeShowForAction()` 妥善銜接返回鍵紀錄。
  4. **#5 照片牆多選批次存圖／珍藏**（`src/06-photos.js`、`src/21-nav.js`、`style.css`）：照片牆工具列加 `#phSelBtn` 與底部浮動操作列 `#wallSelBar`（全選／取消、批次珍藏、單張直存或 2 張以上自動打包 `.zip` 下載），切離照片分頁自動 `exitWallSel()`。
  5. **#7 月曆類型篩選**（`index.html`、`src/19-calendar.js`、`style.css`）：`#calLegend` 改為互動篩選按鈕（日記／照片／一起完成／約會／想你），只亮出符合該類的日子並於 `#calFilterStat` 顯示本月天數統計。
  6. **#8 封存中時光膠囊改開啟日期**（`src/18b-capsules-memories.js`、`style.css`）：寫信人可對未解封膠囊點 `[data-capdate]` 改期（附快速膠囊鈕與「必須選明天以後」檢查），不顯示信件內容避免提前劇透。

### v404（2026-12-07）7 項操作流暢度細項優化
- **改了什麼**（`index.html`、`style.css`、`src/06-photos.js`、`src/08-slideshow.js`、`src/18-dates.js`、`src/18b-capsules-memories.js`、`src/19-calendar.js`、`src/21-nav.js`、`src/21b-replies-nudges.js`、`tools/test/suites/04-settings-recent.mjs`）：
  1. **#1 「⋯」選單點外面自動收起＋同時只開一個**（`src/21b-replies-nudges.js`、`src/18-dates.js`）：新增 `closeAllMoreMenus()`，日記卡 `[data-emore]` 與約會卡 `[data-more]` 展開時互斥並於點擊外部空白處自動收起。
  2. **#2 月曆點日期自動帶到明細＋「這一天」卡片前後翻天**（`index.html`、`src/19-calendar.js`、`style.css`）：月曆選日若明細超出螢幕下方會自動 `scrollIntoView`；`#dayPop` 標題兩側新增 `#dayPrev`／`#dayNext`（`stepDayPop()`）可直接前後切換日期。
  3. **#3 照片牆多選模式加「選這天」**（`src/06-photos.js`、`style.css`）：多選進行中時每個 `.wall-day` 標題旁顯示「選這天」（`[data-selday]`），一按勾齊／取消整天照片，並將標題＋按鈕一同設為 sticky，同步呼叫 `syncPhTop()` 避開底部工具列。
  4. **#4 照片輪播右上加「暫停／繼續」按鈕**（`index.html`、`src/08-slideshow.js`、`style.css`）：右上加入 `#showPauseBtn` 與 `syncShowPauseBtn()`，手機點一下即可穩定暫停或接續播放同一張。
  5. **#5 全站搜尋「最近搜過」紀錄**（`src/18b-capsules-memories.js`、`style.css`）：`GS_HIST_KEY` 保存最近 6 筆搜尋關鍵字（`gsHist()`／`gsSaveHist()`），空搜尋框時顯示可一鍵重搜的膠囊列與「清除」鈕（`#gsHistClear`）。
  6. **#6 防誤滑換頁保護**（`src/21-nav.js`）：左右滑換頁排除清單納入 `#wall.selecting`、`#wallSelBar`、`.cal-legend`、`.gs-cats`。
  7. **#7 全站長頁面「回頂部」按鈕＋電腦 `Ctrl+Enter` 送出**（`src/21-nav.js`、`style.css`）：`syncPhTop()` 開放所有非「今天」的長頁面（多選時自動讓位，在約會頁有 `#wPick` 時加 `.above-fab` 上移）；`<textarea>` 內按 `Ctrl+Enter`／`Cmd+Enter` 直接送出所屬表單。
